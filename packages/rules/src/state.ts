// La VERDAD de la sala (solo servidor). Vive en el Durable Object y NUNCA sale tal cual:
// al cliente solo va la VISTA filtrada por `serializeFor` (ver serialize.ts).
// Contiene campos 🙈/🔒 (roles, alijo, calor…) que la vista oculta según rol+fase.

import type {
  BoardEvent,
  BoardRoundVotes,
  CodeLockGuess,
  GetawayInput,
  GetawayTrack,
  Phase,
  PlayerStatus,
  ReconKind,
  ReconMinigame,
  ReconRoundResult,
  Role,
  Step,
} from "@repo/contract";
import type { CodeLockPuzzle } from "./codeLock";
import type { Dossier, ReconMerit, ReconQuestion } from "./recon";

export interface PlayerState {
  id: string;
  userId: string;
  nickname: string;
  role: Role; // asignado en roleAssignment (capa 2); por defecto "loyal"
  isLookout: boolean;
  status: PlayerStatus;
  stashTotal: number;
  heatTotal: number;
  /** Ronda en la que cayó (detenido o expulsado); ausente mientras sigue vivo. Público: explica el amanecer. */
  fallenRound?: number;
}

export interface RoomConfig {
  /** DERIVADO de la tabla (N + Vigía), no lo elige el host; `0` hasta que `assignRoles` lo rellena. */
  vulturesCount: number;
  lookoutEnabled: boolean;
  crewsEnabled: boolean;
  phaseDurationMinutes: number;
  /**
   * Solo DEV (nunca en producción): rebaja el mínimo de jugadores a `DEV_MIN_PLAYERS` (4) para poder
   * probar el flujo con menos gente. Lo activa el servidor al crear la sala cuando NO hay `RESEND_API_KEY`
   * (misma señal de dev que los bots). Ausente/`false` en producción → mínimo normal (`MIN_PLAYERS` = 5).
   */
  devSmallGame?: boolean;
  /**
   * Minijuegos de recon de la sala (opción del anfitrión). Las salas nuevas nacen en `mixed` (se sortea
   * cada noche); AUSENTE = `trivia` (salas creadas antes de La Combinación, y fixtures de tests).
   */
  reconMinigame?: ReconMinigame;
}

/**
 * La VERDAD del golpe en curso (🙈). Vive dentro del DO; el dossier, las respuestas correctas y los
 * elegibles a coartada NUNCA se serializan (serialize.ts proyecta solo lo que cada jugador puede ver).
 * Capas siguientes añaden aquí los campos de bóveda (tajadas) y conclave.
 */
export interface HeistState {
  /** Semilla de generación de la ronda (auditable, regenera el dossier). */
  seed: number;
  dossier: Dossier;
  /** Tanda de cada jugador (con `correctIndex`/`especial` 🙈). */
  questionsByPlayer: Record<string, ReconQuestion[]>;
  /** Respuestas recibidas: jugador → (idPregunta → opción elegida). */
  reconAnswers: Record<string, Record<string, number>>;
  /** Jugadores que ya terminaron su recon esta ronda (tanda enviada, o Combinación cerrada). */
  reconSubmitted: string[];
  /** Vigía → a quién vigila esta noche. */
  watchTargetByLookout: Record<string, string>;
  // --- Minijuego del recon de esta noche (AUSENTE = `trivia`: estados anteriores a La Combinación) ---
  reconKind?: ReconKind;
  /** 🙈 La Combinación de cada jugador (solo en noches `codeLock`). */
  codeLockByPlayer?: Record<string, CodeLockPuzzle>;
  /** Intentos ya corregidos de cada jugador (son suyos → se le muestran). */
  codeLockHistory?: Record<string, CodeLockGuess[]>;
  /** Cuándo abrió cada jugador el teclado (ms): el reloj lo lleva el SERVIDOR (anti-trampa). */
  codeLockStartedAt?: Record<string, number>;
  /** La Huida: la pista de cada jugador (solo en noches `getaway`; no es secreta, pero es suya). */
  getawayByPlayer?: Record<string, GetawayTrack>;
  /** Toques entregados al terminar la carrera (el resultado sale de re-simularlos). */
  getawayInputs?: Record<string, GetawayInput[]>;
  /** Cuándo pulsó cada jugador «Arrancar» (ms, reloj del SERVIDOR): acota los toques posibles. */
  getawayStartedAt?: Record<string, number>;
  // --- Resultado del recon (null hasta resolverlo) ---
  reconTeamScore: number | null;
  vaultBlind: boolean | null;
  reconMeritByPlayer: Record<string, ReconMerit> | null;
  alibiEligibleIds: string[] | null;
  // --- Bóveda: tajada de cada buitre esta noche (0 = no picoteó) ---
  cutByVulture: Record<string, number>;
  /** Suma de tajadas de la ronda (= déficit); `null` hasta resolver la bóveda. */
  skimmedTotal: number | null;
  // --- Confidente: resultado de la tirada (null/[] hasta resolver la bóveda) ---
  /** Buitre cazado por el confidente esta ronda (máx. 1); `null` si no cayó nadie. */
  informantCaughtId: string | null;
  /** Buitres que "saltaron" la tirada pero se salvaron (aviso privado 🔒). */
  informantWarnedIds: string[];
  // --- Conclave: propuestas de los buitres ---
  /** Buitre → a quién propone delatar (se resuelve por mayoría). */
  tipOffByVulture: Record<string, string>;
  /** Oferta de reclutamiento de esta noche (solo con 1 buitre vivo); `null` si no la hubo. */
  recruitment: { targetId: string; response: "pending" | "accepted" | "rejected" } | null;
  // --- Conclave: resultado (null hasta resolverlo) ---
  /** Quién tiene la coartada esta noche (protege de delación); `null` si nadie la sacó. */
  alibiHolderId: string | null;
  /** Honrado detenido por delación esta ronda; `null` si no cayó nadie por delación. */
  tipOffDetainedId: string | null;
  /** Objetivo cuya delación FALLÓ por coartada (se le avisa 🔒); `null` si no aplica. */
  tipOffFailedTargetId: string | null;
  /** Honrado que aceptó el reclutamiento y pasó a buitre; `null` si no hubo. */
  recruitedId: string | null;
}

/** El DÍA en curso (🙈 mientras no cierra): amanecer + ajuste de cuentas. `null` fuera del día. */
export interface DayState {
  /** Jugadores vivos que han reconocido el amanecer. */
  dawnAckBy: string[];
  /** Votante → a quién vota en el ajuste (cambiable hasta cerrar; secreto hasta destapar). */
  votesByVoter: Record<string, string>;
  /** Expulsado en el ajuste; `null` hasta resolver (o si el confidente sustituyó el voto ese día). */
  expelledId: string | null;
}

/** Acumulador de mérito por jugador a lo largo de la partida (para el reparto final — Balance §6). */
export interface MeritTally {
  reconHits: number;
  reconAsked: number;
  /** Votos que cayeron en un buitre (por rol real). */
  voteHits: number;
  /** Ajustes en los que participó vivo (voto real, no los que sustituyó el confidente). */
  voteCount: number;
}

/** El historial público del TABLÓN, acumulado a lo largo de la partida. */
export interface BoardState {
  timeline: BoardEvent[];
  votesByRound: BoardRoundVotes[];
  deficitByRound: Array<{ round: number; totalDeficit: number | null }>;
  /** Resultado del Reconocimiento por ronda (público al resolver la noche) — TAB-01. */
  reconByRound: ReconRoundResult[];
}

export interface RoomState {
  code: string;
  hostUserId: string;
  phase: Phase;
  /** Paso actual dentro de la ventana (`null` en lobby/roleAssignment/finished). */
  step: Step | null;
  round: number;
  /** Fin de la ventana actual (timestamp ms); `null` en fases sin reloj. */
  deadline: number | null;
  loot: number;
  /** Semilla del RNG de asignación de roles; `null` hasta `assignRoles` (guardada → partida auditable). */
  seed: number | null;
  config: RoomConfig;
  players: PlayerState[];
  /** El golpe de la ronda en curso; `null` fuera de la noche. */
  heist: HeistState | null;
  /** El día en curso (amanecer/ajuste); `null` fuera del día. */
  day: DayState | null;
  /** Mérito acumulado por jugador (recon + voto), para el Expediente final. */
  meritByPlayer: Record<string, MeritTally>;
  /** El reclutamiento es de UN solo uso por partida; `true` una vez ofrecido (se acepte o no). */
  recruitmentSpent: boolean;
  /** `true` si en algún momento se aceptó un reclutamiento (afecta al bono de golpe limpio). */
  recruitmentHappened: boolean;
  /** El tablón: historial público de la partida. */
  board: BoardState;
  /**
   * Última expulsión por voto (REVEAL-04): quién cayó en el ajuste y en qué ronda. El cliente lo usa para el
   * beat de reveal del bando al empezar la noche siguiente. `null`/ausente hasta la primera expulsión.
   */
  lastExpulsion?: { round: number; playerId: string } | null;
  /** `true` si la partida terminó durante la NOCHE (chivatazo/confidente), no en el ajuste (FIN-01). */
  endedInNight?: boolean;
  /**
   * Crónica COMPLETA (🙈 mientras la partida corre; solo sale en el Expediente al terminar): todos los
   * desenlaces con los secretos revelados (tajadas, confidente, coartada, delación, reclutamiento, voto).
   * Se acumula al cerrar cada ventana, en paralelo al `board` público pero SIN ocultar nada (EXP-01).
   */
  chronicle: BoardEvent[];
}
