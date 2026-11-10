// Chat en vivo del Durable Object con la Hibernation API. Este módulo encapsula TODO el chat del DO:
//   - aceptar el WebSocket (upgrade) y enviar el historial que cada usuario puede ver,
//   - manejar los mensajes entrantes (parseo zod, rate-limit, permiso por canal),
//   - difundir SOLO a los sockets elegibles (filtrado POR CONEXIÓN; la regla de oro),
//   - persistir un historial por canal (catch-up al reconectar), recortado a los últimos N,
//   - y el acceso REST (polling) al canal GENERAL fuera del WebSocket: leer historial y enviar. Lo enviado
//     por REST también se difunde a los sockets abiertos (todos ven lo mismo, vengan por donde vengan).
//
// La AUTORIDAD la ejerce leyendo el estado vivo (`RoomState`) en cada decisión; nunca confía en el cliente.
// La lógica de permisos/rate-limit es pura (permissions.ts / rate-limit.ts); aquí solo está la orquestación.

import {
  type ChatChannel,
  type ClientChatMessage,
  type ServerChatEvent,
  type ServerChatMessage,
  clientChatMessage,
} from "@repo/contract";
import type { RoomState } from "@repo/rules";
import { canReceiveChannel, canSendToChannel, receivableChannels } from "./permissions";
import { checkRateLimit } from "./rate-limit";

/** Lo que guardamos en el socket (Hibernation API `serializeAttachment`): identidad + ventana de rate-limit. */
export interface SocketAttachment {
  userId: string;
  nickname: string;
  /** Timestamps recientes de mensajes enviados (ventana deslizante del rate-limit). */
  recentMessageTimes: number[];
}

/** Cuántos mensajes por canal retenemos en storage para el catch-up. */
export const CHAT_HISTORY_LIMIT = 50;

/** Añade un mensaje al historial y lo recorta a los últimos `limit` (puro; testeable sin storage). */
export function appendTrimmed(
  history: readonly ServerChatMessage[],
  message: ServerChatMessage,
  limit: number = CHAT_HISTORY_LIMIT,
): ServerChatMessage[] {
  const next = [...history, message];
  return next.length > limit ? next.slice(next.length - limit) : next;
}

/** Clave de storage del historial de un canal. */
function historyKey(channel: ChatChannel): string {
  return `chat:history:${channel}`;
}

/** Proveedor del estado vivo de la sala (lo inyecta el DO; es su `ctx.storage.get("room")`). */
export type RoomStateReader = () => Promise<RoomState | null>;

/**
 * Gestiona el chat de UNA sala dentro del Durable Object. Recibe el `DurableObjectState` y un lector del
 * estado vivo; no toca el resto del DO.
 */
export class RoomChat {
  constructor(
    private ctx: DurableObjectState,
    private readState: RoomStateReader,
  ) {}

  // --- Conexión (upgrade) ---

  /** Acepta el socket con Hibernation, guarda la identidad y envía el historial visible. Devuelve el 101. */
  async accept(request: Request, userId: string, nickname: string): Promise<Response> {
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    // Hibernation: el runtime puede descargar el DO entre mensajes; el attachment sobrevive.
    this.ctx.acceptWebSocket(server);
    const attachment: SocketAttachment = { userId, nickname, recentMessageTimes: [] };
    server.serializeAttachment(attachment);

    // Historial de arranque: solo de los canales que su rol/estado ACTUALES le permiten ver.
    const state = await this.readState();
    if (state) {
      for (const channel of receivableChannels(state, userId)) {
        const messages = await this.readHistory(channel);
        send(server, { type: "history", channel, messages });
      }
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  // --- Mensajes entrantes (Hibernation handler `webSocketMessage`) ---

  async onMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const attachment = ws.deserializeAttachment() as SocketAttachment | null;
    if (!attachment) return; // socket sin identidad (no debería ocurrir): lo ignoramos.

    let payload: unknown;
    try {
      payload = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw));
    } catch {
      send(ws, { type: "error", code: "bad_message", message: "mensaje no es JSON" });
      return;
    }

    const parsed = clientChatMessage.safeParse(payload);
    if (!parsed.success) {
      send(ws, {
        type: "error",
        code: "bad_message",
        message: parsed.error.issues[0]?.message ?? "mensaje inválido",
      });
      return;
    }
    const message: ClientChatMessage = parsed.data;

    if (message.type === "ping") {
      send(ws, { type: "pong" });
      return;
    }

    await this.handleChat(ws, attachment, message.channel, message.text);
  }

  private async handleChat(
    ws: WebSocket,
    attachment: SocketAttachment,
    channel: ChatChannel,
    text: string,
  ): Promise<void> {
    const now = Date.now();

    // 1) Rate-limit por socket (ventana deslizante en el attachment).
    const rate = checkRateLimit(attachment.recentMessageTimes, now);
    // Siempre persistimos la ventana recortada (aunque rechace) para no acumular timestamps viejos.
    ws.serializeAttachment({ ...attachment, recentMessageTimes: rate.timestamps });
    if (!rate.allowed) {
      send(ws, {
        type: "error",
        code: "rate_limited",
        message: "demasiados mensajes, espera un poco",
      });
      return;
    }

    const result = await this.post(attachment.userId, attachment.nickname, channel, text, now);
    if (!result.ok) send(ws, { type: "error", code: result.code, message: result.message });
  }

  /**
   * Publica un mensaje (venga del socket o de REST): permiso contra el ESTADO VIVO (rol/estado/fase reales;
   * nunca confiar en el cliente), nickname autoritativo, historial recortado y difusión a los elegibles.
   */
  private async post(
    userId: string,
    fallbackNickname: string,
    channel: ChatChannel,
    text: string,
    now: number,
  ): Promise<
    { ok: true; message: ServerChatMessage } | { ok: false; code: "not_allowed"; message: string }
  > {
    const state = await this.readState();
    if (!state || !canSendToChannel(state, userId, channel)) {
      return { ok: false, code: "not_allowed", message: "no puedes escribir en este canal ahora" };
    }
    const senderNickname =
      state.players.find((p) => p.userId === userId)?.nickname ?? fallbackNickname;
    const chatMessage: ServerChatMessage = {
      id: crypto.randomUUID(),
      channel,
      senderId: userId,
      senderNickname,
      text,
      timestamp: now,
    };
    await this.appendHistory(channel, chatMessage);
    await this.broadcast(state, channel, chatMessage);
    return { ok: true, message: chatMessage };
  }

  // --- Acceso REST (polling) al canal GENERAL ---

  /** Ventanas de rate-limit de los envíos por REST (en memoria del DO; si se descarga, se reinician). */
  private restRecent = new Map<string, number[]>();

  /** Historial del general para quien pueda recibirlo (lectura por polling). */
  async restHistory(userId: string): Promise<Response> {
    const state = await this.readState();
    if (!state || !canReceiveChannel(state, userId, "general")) {
      return Response.json({ error: "no puedes leer este canal" }, { status: 403 });
    }
    return Response.json({ messages: await this.readHistory("general") });
  }

  /** Envío al general por REST (mismas reglas que el socket: zod, rate-limit, permiso). */
  async restSend(userId: string, nickname: string, text: unknown): Promise<Response> {
    const parsed = clientChatMessage.safeParse({ type: "chat", channel: "general", text });
    if (!parsed.success || parsed.data.type !== "chat") {
      const message = parsed.success ? "mensaje inválido" : parsed.error.issues[0]?.message;
      return Response.json(
        { error: message ?? "mensaje inválido", code: "bad_message" },
        { status: 400 },
      );
    }
    const now = Date.now();
    const rate = checkRateLimit(this.restRecent.get(userId) ?? [], now);
    this.restRecent.set(userId, rate.timestamps);
    if (!rate.allowed) {
      return Response.json(
        { error: "demasiados mensajes, espera un poco", code: "rate_limited" },
        { status: 429 },
      );
    }
    const result = await this.post(userId, nickname, "general", parsed.data.text, now);
    if (!result.ok) {
      return Response.json({ error: result.message, code: result.code }, { status: 403 });
    }
    return Response.json({ message: result.message });
  }

  // --- Difusión filtrada POR CONEXIÓN ---

  /**
   * Difunde a TODOS los sockets de la sala cuyos usuarios puedan RECIBIR ese canal (leído del estado vivo).
   * El conclave jamás se difunde a un honrado ni a un caído: se comprueba socket a socket.
   */
  private async broadcast(
    state: RoomState,
    channel: ChatChannel,
    message: ServerChatMessage,
  ): Promise<void> {
    const event: ServerChatEvent = { type: "chat", message };
    for (const socket of this.ctx.getWebSockets()) {
      const att = socket.deserializeAttachment() as SocketAttachment | null;
      if (!att) continue;
      if (canReceiveChannel(state, att.userId, channel)) send(socket, event);
    }
  }

  // --- Historial persistido (catch-up) ---

  private async readHistory(channel: ChatChannel): Promise<ServerChatMessage[]> {
    return (await this.ctx.storage.get<ServerChatMessage[]>(historyKey(channel))) ?? [];
  }

  private async appendHistory(channel: ChatChannel, message: ServerChatMessage): Promise<void> {
    const history = await this.readHistory(channel);
    // Recorta a los últimos N (evita crecer sin límite en storage).
    await this.ctx.storage.put(historyKey(channel), appendTrimmed(history, message));
  }
}

/** Serializa y envía un evento del servidor por un socket (ignora si el socket ya está cerrado). */
function send(ws: WebSocket, event: ServerChatEvent): void {
  try {
    ws.send(JSON.stringify(event));
  } catch {
    // El socket pudo cerrarse entre la comprobación y el envío; no es fatal.
  }
}
