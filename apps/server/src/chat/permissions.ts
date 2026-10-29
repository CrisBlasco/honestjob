// Lógica PURA de autorización del chat (sin I/O ni API de Cloudflare → testeable sin workerd).
// La regla de oro vive aquí: QUIÉN puede ENVIAR y QUIÉN puede RECIBIR cada canal, leído del estado vivo.
//
//   - `conclave`: SOLO buitres vivos, y solo con la sala en la NOCHE (una ventana; los buitres coordinan
//     la delación mientras la noche está abierta). Un honrado o un caído NUNCA puede enviar ni recibir el
//     conclave (🙈 — autorización de rol en el servidor).
//   - `general`: enviar solo los VIVOS, con la sala en el DÍA (una ventana; el debate del ajuste). Los
//     CAÍDOS pueden RECIBIRLO (siguen viendo la partida, PENDIENTES §1.12) pero no enviar.

import type { ChatChannel } from "@repo/contract";
import type { PlayerState, RoomState } from "@repo/rules";

/** Busca el jugador por `userId` en el estado vivo, o `null` si no está en la sala. */
export function findPlayer(state: RoomState, userId: string): PlayerState | null {
  return state.players.find((p) => p.userId === userId) ?? null;
}

/** ¿El jugador sigue vivo (no detenido/expulsado/abandonado)? */
export function isAlive(player: PlayerState | null): boolean {
  return player?.status === "alive";
}

/** ¿El jugador es un buitre VIVO (el único que puede entrar al conclave)? */
export function isAliveVulture(player: PlayerState | null): boolean {
  return isAlive(player) && player?.role === "vulture";
}

/** ¿La sala está en la ventana del conclave? La noche es UNA ventana: abierto durante toda la noche. */
export function isConclaveOpen(state: RoomState): boolean {
  return state.phase === "night";
}

/** ¿La sala está en la ventana del ajuste? El día es UNA ventana: el debate está abierto todo el día. */
export function isReckoningOpen(state: RoomState): boolean {
  return state.phase === "day";
}

/**
 * ¿Puede este usuario ENVIAR en este canal AHORA? (fase/step + rol + vivo).
 * El DO comprueba esto en cada mensaje; si es `false` responde `{error:"not_allowed"}` solo a ese socket.
 */
export function canSendToChannel(state: RoomState, userId: string, channel: ChatChannel): boolean {
  const player = findPlayer(state, userId);
  if (channel === "conclave") return isConclaveOpen(state) && isAliveVulture(player);
  // general: solo los vivos envían, y solo durante el ajuste de cuentas.
  return isReckoningOpen(state) && isAlive(player);
}

/**
 * ¿Puede este usuario RECIBIR mensajes de este canal? (filtro de DESTINATARIOS al difundir y al dar historial).
 * Es INDEPENDIENTE de la fase: lo que manda es el rol/estado (un honrado nunca "recibe" el conclave aunque
 * reconecte más tarde). Así el catch-up por historial respeta la regla de oro en el momento de conectar.
 *   - `conclave`: SOLO buitres vivos.
 *   - `general`:  cualquiera que esté en la sala (vivos y caídos leen el canal público).
 */
export function canReceiveChannel(state: RoomState, userId: string, channel: ChatChannel): boolean {
  const player = findPlayer(state, userId);
  if (!player) return false;
  if (channel === "conclave") return isAliveVulture(player);
  return true; // general: público para todos los de la sala (incluidos los caídos, como lectores).
}

/** Los canales de los que este usuario puede recibir historial al conectar (según su rol/estado actuales). */
export function receivableChannels(state: RoomState, userId: string): ChatChannel[] {
  const channels: ChatChannel[] = [];
  if (canReceiveChannel(state, userId, "general")) channels.push("general");
  if (canReceiveChannel(state, userId, "conclave")) channels.push("conclave");
  return channels;
}
