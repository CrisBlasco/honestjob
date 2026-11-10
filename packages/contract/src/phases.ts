// La máquina de estados de la sala (ver tecnico/Traidores-Online-Diseno §6.3).
//
// Hay DOS ventanas con reloj por ronda (lo que el anfitrión temporiza): NIGHT y DAY.
// Dentro de cada ventana, las mecánicas ("pasos") se completan EN ORDEN antes de que venza el reloj.
//
//   LOBBY → ROLE_ASSIGNMENT → ( NIGHT → DAY )* → FINISHED
//
//   NIGHT = recon → vault → conclave   (plan → golpe → los buitres conspiran)
//   DAY   = amanecer → reckoning        (resultado → voto)
//
// Ronda 1: entra directa a NIGHT (empieza en `recon`; no hay amanecer previo que mostrar).

export type Phase = "lobby" | "roleAssignment" | "night" | "day" | "finished";

/** Pasos (mecánicas en orden) dentro de cada ventana. NO son fases. */
// `reveal` es un PRE-PASO especial de la 1ª noche (reparto de rol, S8); no forma parte del
// orden recurrente `NIGHT_STEPS` (se da solo en `round === 1`, ver `stepFor`).
export type NightStep = "reveal" | "recon" | "vault" | "conclave";
export type DayStep = "amanecer" | "reckoning";
export type Step = NightStep | DayStep;

export const NIGHT_STEPS = ["recon", "vault", "conclave"] as const;
export const DAY_STEPS = ["amanecer", "reckoning"] as const;

export type Role = "loyal" | "vulture";

export type PlayerStatus = "alive" | "detained" | "expelled" | "abandoned";

/** Minijuego del recon de UNA noche: El Plano (trivia) o La Combinación (código de la alarma). */
export type ReconKind = "trivia" | "codeLock" | "getaway";
/** Qué minijuegos de recon usa la sala (opción del anfitrión). `mixed` = se sortea cada noche. */
export type ReconMinigame = "mixed" | ReconKind;
