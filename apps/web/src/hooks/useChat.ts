// Chat EN VIVO por WebSocket (único uso de WS en el front: ajuste de cuentas + conclave secreto).
// El cliente es TONTO: propone `{type:"chat"}` y pinta lo que el servidor difunde. La AUTORIDAD y el
// FILTRADO POR ROL los ejerce el DO (el canal `conclave` se cierra en el servidor, no ocultando en UI).
//
// - Abre el socket cuando `enabled` (y hay `code`); lo cierra al desmontar o al pasar a enabled=false.
// - Mantiene `messages` del canal pedido (aplica `history`, añade `chat`; dedup por id, orden por timestamp).
// - `send(text)` valida 1..500 en cliente (el server revalida) y serializa el frame `{type:"chat",...}`.
// - Reconexión con backoff (1s→2s→5s, con tope) mientras siga `enabled`; keepalive con `{type:"ping"}`.
// - Robusto: ignora frames que no parseen; no rompe si el socket cae.

import { t } from "@/lib/i18n";
import type {
  ChatChannel,
  ClientChatMessage,
  ServerChatEvent,
  ServerChatMessage,
} from "@repo/contract";
import { useCallback, useEffect, useRef, useState } from "react";

export type ChatStatus = "connecting" | "open" | "closed";

export interface UseChatResult {
  messages: ServerChatMessage[];
  status: ChatStatus;
  /** Mensaje de error legible del último `{type:"error"}` del servidor; `null` si no hay. */
  error: string | null;
  /** Envía un mensaje por el canal pedido. Devuelve `true` si llegó a salir por el socket. */
  send: (text: string) => boolean;
}

const TEXT_MIN = 1;
const TEXT_MAX = 500;
const PING_INTERVAL_MS = 25_000;
// Backoff de reconexión (ms): 1s → 2s → 5s y se queda en el tope.
const RECONNECT_BACKOFF_MS = [1_000, 2_000, 5_000];

/** Traduce el código de error del servidor a copy legible (sin filtrar secretos). */
function errorCopyFor(event: Extract<ServerChatEvent, { type: "error" }>): string {
  switch (event.code) {
    case "rate_limited":
      return t("ui.chat.errorRateLimited");
    case "not_allowed":
      return t("ui.chat.errorNotAllowed");
    case "bad_message":
      return t("ui.chat.errorBadMessage");
    default:
      return event.message || t("ui.chat.errorGeneric");
  }
}

/**
 * Construye la URL del WebSocket a partir de `window.location` (mismo origen por defecto) o de
 * `VITE_API_URL` si está definido y es absoluto. Usa `wss:` si la página va por `https:`, si no `ws:`.
 */
export function chatSocketUrl(code: string): string {
  const apiBase = (import.meta.env.VITE_API_URL as string | undefined) ?? "";
  let host = window.location.host;
  let secure = window.location.protocol === "https:";

  if (apiBase) {
    try {
      const base = new URL(apiBase, window.location.origin);
      host = base.host;
      secure = base.protocol === "https:";
    } catch {
      // base relativa o inválida → mismo origen (lo normal en dev con el proxy de Vite).
    }
  }

  const scheme = secure ? "wss:" : "ws:";
  return `${scheme}//${host}/room/${encodeURIComponent(code)}/ws`;
}

/** Parsea con seguridad un frame del servidor; `null` si no es un `ServerChatEvent` válido. */
function parseServerEvent(data: unknown): ServerChatEvent | null {
  if (typeof data !== "string") return null;
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || !("type" in value)) return null;
  const type = (value as { type: unknown }).type;
  if (type === "history" || type === "chat" || type === "pong" || type === "error") {
    return value as ServerChatEvent;
  }
  return null;
}

/** Inserta/actualiza mensajes deduplicando por `id` y manteniendo el orden por `timestamp`. */
function mergeMessages(
  prev: ServerChatMessage[],
  incoming: ServerChatMessage[],
  channel: ChatChannel,
): ServerChatMessage[] {
  const byId = new Map<string, ServerChatMessage>();
  for (const m of prev) byId.set(m.id, m);
  for (const m of incoming) {
    if (m.channel !== channel) continue; // nunca mezclamos canales en un mismo hook
    byId.set(m.id, m);
  }
  return Array.from(byId.values()).sort((a, b) => a.timestamp - b.timestamp);
}

export function useChat(code: string, channel: ChatChannel, enabled: boolean): UseChatResult {
  const [messages, setMessages] = useState<ServerChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("closed");
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Flag "montado y habilitado" para no reconectar tras desmontar / deshabilitar.
  const liveRef = useRef(false);

  const send = useCallback(
    (text: string): boolean => {
      const trimmed = text.trim();
      if (trimmed.length < TEXT_MIN || trimmed.length > TEXT_MAX) return false;
      const socket = socketRef.current;
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      const frame: ClientChatMessage = { type: "chat", channel, text: trimmed };
      try {
        socket.send(JSON.stringify(frame));
        return true;
      } catch {
        return false;
      }
    },
    [channel],
  );

  useEffect(() => {
    if (!enabled || !code) {
      return;
    }

    liveRef.current = true;
    // Al re-habilitar (o cambiar de canal/sala) arrancamos limpio.
    setMessages([]);
    setError(null);

    function clearTimers() {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (pingTimerRef.current) {
        clearInterval(pingTimerRef.current);
        pingTimerRef.current = null;
      }
    }

    function scheduleReconnect() {
      if (!liveRef.current) return;
      const idx = Math.min(reconnectAttemptRef.current, RECONNECT_BACKOFF_MS.length - 1);
      const delay = RECONNECT_BACKOFF_MS[idx];
      reconnectAttemptRef.current += 1;
      reconnectTimerRef.current = setTimeout(connect, delay);
    }

    function connect() {
      if (!liveRef.current) return;
      setStatus("connecting");

      let socket: WebSocket;
      try {
        socket = new WebSocket(chatSocketUrl(code));
      } catch {
        scheduleReconnect();
        return;
      }
      socketRef.current = socket;

      socket.onopen = () => {
        if (!liveRef.current) {
          socket.close();
          return;
        }
        reconnectAttemptRef.current = 0;
        setStatus("open");
        // Keepalive: mantiene viva la conexión (el DO responde `pong` o lo ignora).
        pingTimerRef.current = setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            const ping: ClientChatMessage = { type: "ping" };
            try {
              socket.send(JSON.stringify(ping));
            } catch {
              /* el onclose se encargará de reconectar */
            }
          }
        }, PING_INTERVAL_MS);
      };

      socket.onmessage = (ev: MessageEvent) => {
        const event = parseServerEvent(ev.data);
        if (!event) return;
        switch (event.type) {
          case "history":
            if (event.channel === channel) {
              setMessages((prev) => mergeMessages(prev, event.messages, channel));
            }
            break;
          case "chat":
            setMessages((prev) => mergeMessages(prev, [event.message], channel));
            break;
          case "error":
            setError(errorCopyFor(event));
            break;
          case "pong":
            break;
        }
      };

      socket.onclose = () => {
        if (pingTimerRef.current) {
          clearInterval(pingTimerRef.current);
          pingTimerRef.current = null;
        }
        socketRef.current = null;
        if (liveRef.current) {
          setStatus("connecting");
          scheduleReconnect();
        } else {
          setStatus("closed");
        }
      };

      // `onerror` precede siempre a un `onclose`: dejamos que el cierre dispare la reconexión.
      socket.onerror = () => {
        /* noop: lo gestiona onclose */
      };
    }

    connect();

    return () => {
      liveRef.current = false;
      reconnectAttemptRef.current = 0;
      clearTimers();
      const socket = socketRef.current;
      socketRef.current = null;
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onclose = null;
        socket.onerror = null;
        try {
          socket.close();
        } catch {
          /* noop */
        }
      }
      setStatus("closed");
    };
  }, [code, channel, enabled]);

  return { messages, status, error, send };
}
