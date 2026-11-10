// Protocolo del CHAT EN VIVO (WebSocket + Hibernation API del Durable Object).
//
// Solo hay chat EN VIVO en dos momentos (el resto es polling REST, `op: chatHistory`/`chatSend`):
//   - `conclave`: de noche, SOLO buitres vivos (🙈 — nunca llega a un honrado ni a un caído).
//   - `general`:  canal público de TODA la partida (vivos y caídos escriben); en vivo solo de día.
//
// REGLA DE ORO: el servidor filtra POR CONEXIÓN (sabe qué `userId`/rol/estado hay detrás de cada socket);
// el canal secreto del conclave se cierra por AUTORIZACIÓN DE ROL en el servidor, no ocultando en el cliente.
// Este fichero define solo el CONTRATO (lo que viaja por el socket); la autoridad la ejerce el DO.

import { z } from "zod";
import { chatChannel } from "./actions";

/** El canal de chat (reutiliza el enum ya definido en actions.ts: "general" | "conclave"). */
export { chatChannel };
export type { ChatChannel } from "./actions";

// --- Mensajes del CLIENTE → servidor (por el socket) ---

/** Un mensaje de chat que el cliente envía. El texto se valida 1..500 (igual que `sendChat`). */
export const clientChatMessage = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("chat"),
    channel: chatChannel,
    text: z.string().min(1, "el mensaje no puede estar vacío").max(500, "máximo 500 caracteres"),
  }),
  // Keepalive opcional para mantener viva la conexión (el servidor responde `pong` o lo ignora).
  z.object({ type: z.literal("ping") }),
]);

export type ClientChatMessage = z.infer<typeof clientChatMessage>;

// --- Mensajes del SERVIDOR → cliente (por el socket) ---

/**
 * Un mensaje de chat ya difundido por el servidor. SIN secretos: `senderNickname` es público; no lleva
 * rol ni ningún campo 🙈. El `id` es único por mensaje (para deduplicar/ordenar en el cliente).
 */
export interface ServerChatMessage {
  id: string;
  channel: ChatChannelValue;
  senderId: string;
  senderNickname: string;
  text: string;
  /** Timestamp del servidor (ms). */
  timestamp: number;
}

/** Códigos de error que el servidor puede devolver por el socket (solo a ese socket). */
export type ServerChatErrorCode = "rate_limited" | "not_allowed" | "bad_message";

/** Eventos que el servidor emite por el socket. */
export type ServerChatEvent =
  // Al conectar: el historial reciente del/los canal(es) que ese usuario puede ver.
  | { type: "history"; channel: ChatChannelValue; messages: ServerChatMessage[] }
  // Un mensaje nuevo difundido a los destinatarios elegibles.
  | { type: "chat"; message: ServerChatMessage }
  // Respuesta al keepalive.
  | { type: "pong" }
  // Error dirigido SOLO al socket que lo provocó (nunca filtra secretos).
  | { type: "error"; code: ServerChatErrorCode; message: string };

// Alias local para no re-derivar el tipo del enum en cada interfaz.
type ChatChannelValue = z.infer<typeof chatChannel>;
