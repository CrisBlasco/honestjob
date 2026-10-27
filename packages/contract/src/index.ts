// Tipos compartidos entre cliente y servidor.
// REGLA DE ORO: la "verdad" completa vive en el servidor; al cliente solo viaja la "vista" filtrada
// (serializeFor). Por eso separamos lo público de lo privado en los tipos.

/** Las fases del juego (la máquina de estados de la sala). */
export type Phase = "lobby" | "recon" | "vault" | "conclave" | "reckoning" | "dawn" | "finished";

/** Los dos bandos. */
export type Role = "loyal" | "vulture";

/** Lo que CUALQUIERA puede ver de un jugador. */
export interface PlayerPublicView {
  nickname: string;
  alive: boolean;
  /** El bando solo se revela cuando el jugador ha caído (regla "toda eliminación revela el bando"). */
  revealedRole?: Role;
}

/** Lo que el servidor envía a UN jugador concreto: público + su verdad privada. */
export interface RoomView {
  code: string;
  phase: Phase;
  round: number;
  /** timestamp (ms) en que vence la fase actual */
  deadline: number;
  loot: number;
  players: PlayerPublicView[];
  /** La parte privada: la verdad SOLO de quien mira (nunca la de los demás). */
  you: {
    role: Role;
    heat: number;
  };
}
