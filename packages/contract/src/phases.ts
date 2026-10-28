// La máquina de estados de la sala (ver tecnico/Traidores-Online-Diseno §6.3).
// Orden canónico:
//   LOBBY → ROLE_ASSIGNMENT → ( RECON → NIGHT → DAWN → RECKONING )* → FINISHED
// OJO: "vault" (la bóveda) y "conclave" (el cuchicheo de buitres) NO son fases: son mecánicas
// DENTRO de NIGHT. Por eso no aparecen aquí.

export type Phase =
  | "lobby"
  | "roleAssignment"
  | "recon"
  | "night"
  | "dawn"
  | "reckoning"
  | "finished";

/** Orden del bucle de ronda (lo que se repite cada noche). */
export const ROUND_PHASES = ["recon", "night", "dawn", "reckoning"] as const;

export type Role = "loyal" | "vulture";

export type PlayerStatus = "alive" | "detained" | "expelled" | "abandoned";
