// Tipos de VISTA: lo que el servidor devuelve a un jugador vía serializeFor(player).
// REGLA DE ORO (Traidores-Online-Diseno §6.6): los campos 🙈 no se serializan — no están en los bytes.
// Separamos lo público (cualquiera), lo privado (solo su dueño) y los extras de buitre (solo buitres vivos).

import type { Phase, PlayerStatus, Role } from "./phases";

/** 🌐 Lo que CUALQUIERA ve de un jugador. */
export interface PublicPlayer {
  id: string;
  nickname: string;
  status: PlayerStatus;
  /** El bando solo se revela cuando el jugador cae (regla "toda eliminación revela el bando"). */
  revealedRole?: Role;
}

/** 🔒 La verdad privada SOLO de quien mira (nunca la de los demás). */
export interface SelfView {
  id: string;
  role: Role;
  isLookout: boolean;
  stashTotal: number; // alijo acumulado (no decae)
  heatTotal: number; // calor del confidente (decae -50 % por noche sin robar)
  informantProbability: number; // tu probabilidad de ser cazado esta noche
  hasAlibiTonight?: boolean; // presente solo cuando aplica
}

/** 🌐 Una cuadrilla del golpe. MVP: una sola = toda la banda. Nunca se expone un grupo < 2 personas. */
export interface CrewView {
  expected: number;
  contributed: number;
  memberIds: string[];
}

/** 🌐 El resultado del golpe de la ronda. */
export interface HeistView {
  reconTeamScore: number;
  vaultBlind: boolean;
  potentialLoot: number;
  crews: CrewView[];
  /** Magnitud (suma), nunca por persona. `null` si la bóveda quedó a ciegas (recon malo). */
  totalDeficit: number | null;
}

/** Un voto del ajuste. `targetId` está ausente hasta que la fase cierra (voto secreto → público). */
export interface VoteView {
  voterId: string;
  targetId?: string;
}

/** 🙈→ Extras que SOLO reciben los buitres vivos (jamás un honrado). */
export interface VultureExtras {
  allyIds: string[];
  /** Si queda 1 buitre y se cumplen las condiciones, puede reclutar (de un solo uso). */
  canRecruit: boolean;
}

/** La parte pública de la configuración de sala (los secretos de balance no hace falta exponerlos todos). */
export interface PublicRoomConfig {
  vulturesCount: number;
  phaseDurationMinutes: number;
  crewsEnabled: boolean;
  lookoutEnabled: boolean;
}

/** La respuesta completa de serializeFor(player): público + tu verdad (+ extras si eres buitre). */
export interface RoomView {
  code: string;
  phase: Phase;
  round: number;
  /** Fin de la fase actual (timestamp ms); `null` en fases sin reloj. */
  deadline: number | null;
  config: PublicRoomConfig;
  loot: number;
  self: SelfView;
  players: PublicPlayer[];
  /** `null` mientras no hay golpe en curso (lobby / asignación de roles). */
  heist: HeistView | null;
  /** Vacío hasta que el ajuste cierra; entonces se destapan todos los votos. */
  votes: VoteView[];
  /** Presente SOLO si `self.role === "vulture"` y sigue vivo. */
  vulture?: VultureExtras;
}
