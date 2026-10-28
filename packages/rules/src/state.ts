// La VERDAD de la sala (solo servidor). Vive en el Durable Object y NUNCA sale tal cual:
// al cliente solo va la VISTA filtrada por `serializeFor` (ver serialize.ts).
// Contiene campos 🙈/🔒 (roles, alijo, calor…) que la vista oculta según rol+fase.

import type { Phase, PlayerStatus, Role } from "@repo/contract";

export interface PlayerState {
  id: string;
  userId: string;
  nickname: string;
  role: Role; // asignado en roleAssignment (capa 2); por defecto "loyal"
  isLookout: boolean;
  status: PlayerStatus;
  stashTotal: number;
  heatTotal: number;
}

export interface RoomConfig {
  /** DERIVADO de la tabla (N + Vigía), no lo elige el host; `0` hasta que `assignRoles` lo rellena. */
  vulturesCount: number;
  lookoutEnabled: boolean;
  crewsEnabled: boolean;
  phaseDurationMinutes: number;
}

export interface RoomState {
  code: string;
  hostUserId: string;
  phase: Phase;
  round: number;
  /** Fin de la ventana actual (timestamp ms); `null` en fases sin reloj. */
  deadline: number | null;
  loot: number;
  /** Semilla del RNG de asignación de roles; `null` hasta `assignRoles` (guardada → partida auditable). */
  seed: number | null;
  config: RoomConfig;
  players: PlayerState[];
}
