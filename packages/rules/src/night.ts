// La Noche — orquestación PURA de los pasos de la ventana nocturna (sin I/O; el DO aporta la semilla).
// Capa 3 · PR1: solo el paso `recon` está implementado; `vault` y `conclave` son pass-through (los
// completan PR2–PR4). Orden de la noche (diseño): recon → vault → conclave → (resolveNight) → día.

import { UNIVERSAL_POOLS } from "./content/pack-vantor";
import { pickPack } from "./content/packs";
import {
  DEFAULT_RECON_SKELETON,
  RECON_NUM_EMPLOYEES,
  RECON_OPTIONS_PER_QUESTION,
  RECON_QUESTIONS_PER_PLAYER,
  SKIM_VISIBILITY_MULTIPLIER,
} from "./dials";
import { advance } from "./machine";
import { type ReconConfig, generateRecon, gradeRecon, isVaultBlind } from "./recon";
import type { HeistState, PlayerState, RoomState } from "./state";

const RECON_CONFIG: ReconConfig = {
  numEmployees: RECON_NUM_EMPLOYEES,
  questionsPerPlayer: RECON_QUESTIONS_PER_PLAYER,
  optionsPerQuestion: RECON_OPTIONS_PER_QUESTION,
  skeleton: DEFAULT_RECON_SKELETON,
};

const alivePlayers = (state: RoomState): PlayerState[] =>
  state.players.filter((p) => p.status === "alive");

/**
 * Abre el paso `recon`: genera el dossier de la ronda y la tanda de cada jugador vivo (puro con `seed`).
 * Se llama al entrar en la noche (tras el reparto de rol, o al empezar una ronda nueva).
 */
export function openRecon(state: RoomState, seed: number): RoomState {
  if (state.phase !== "night") throw new Error("el recon solo se abre en la noche");
  const { dossier, questionsByPlayer } = generateRecon({
    pack: pickPack(seed), // la semilla de la ronda elige el escenario del golpe (auditable)
    pools: UNIVERSAL_POOLS,
    config: RECON_CONFIG,
    players: alivePlayers(state).map((p) => ({ id: p.id })),
    seed,
  });
  const heist: HeistState = {
    seed,
    dossier,
    questionsByPlayer,
    reconAnswers: {},
    reconSubmitted: [],
    watchTargetByLookout: {},
    reconTeamScore: null,
    vaultBlind: null,
    reconMeritByPlayer: null,
    alibiEligibleIds: null,
  };
  return { ...state, step: "recon", heist };
}

function requireRecon(state: RoomState): HeistState {
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) {
    throw new Error("no es el momento del recon");
  }
  return state.heist;
}

/** Registra las respuestas de recon de un jugador vivo (idempotente: la última envía gana). */
export function recordRecon(
  state: RoomState,
  playerId: string,
  answers: Array<{ questionId: string; optionIndex: number }>,
): RoomState {
  const heist = requireRecon(state);
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.status !== "alive") throw new Error("jugador no válido para el recon");
  if (!heist.questionsByPlayer[playerId]) throw new Error("este jugador no tiene tanda de recon");

  const byId: Record<string, number> = {};
  for (const a of answers) byId[a.questionId] = a.optionIndex;
  const reconSubmitted = heist.reconSubmitted.includes(playerId)
    ? heist.reconSubmitted
    : [...heist.reconSubmitted, playerId];

  return {
    ...state,
    heist: {
      ...heist,
      reconAnswers: { ...heist.reconAnswers, [playerId]: byId },
      reconSubmitted,
    },
  };
}

/** El Vigía fija a quién vigila esta noche (solo él, vivo, durante el recon). */
export function recordWatchTarget(
  state: RoomState,
  lookoutId: string,
  targetId: string,
): RoomState {
  const heist = requireRecon(state);
  const lookout = state.players.find((p) => p.id === lookoutId);
  if (!lookout || lookout.status !== "alive" || !lookout.isLookout) {
    throw new Error("solo el Vigía vivo puede vigilar");
  }
  if (!state.players.some((p) => p.id === targetId)) throw new Error("objetivo inexistente");
  return {
    ...state,
    heist: {
      ...heist,
      watchTargetByLookout: { ...heist.watchTargetByLookout, [lookoutId]: targetId },
    },
  };
}

/** `true` cuando todos los jugadores vivos con tanda han enviado su recon. */
export function reconComplete(state: RoomState): boolean {
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) return false;
  const pending = alivePlayers(state).filter(
    (p) => state.heist?.questionsByPlayer[p.id] && !state.heist.reconSubmitted.includes(p.id),
  );
  return pending.length === 0;
}

/**
 * Corrige el recon y pasa al paso `vault`: calcula `reconTeamScore`, bóveda clara/a ciegas y elegibles a
 * coartada. No responder a tiempo = fallo (las tandas sin respuesta cuentan como ceros).
 */
export function resolveRecon(state: RoomState): RoomState {
  const heist = requireRecon(state);
  const { reconMeritByPlayer, reconTeamScore, alibiEligibleIds } = gradeRecon(
    heist.questionsByPlayer,
    heist.reconAnswers,
  );
  const vaultBlind = isVaultBlind(
    reconTeamScore,
    state.config.vulturesCount,
    alivePlayers(state).length,
    SKIM_VISIBILITY_MULTIPLIER,
  );
  return {
    ...state,
    step: "vault",
    heist: { ...heist, reconTeamScore, vaultBlind, reconMeritByPlayer, alibiEligibleIds },
  };
}

/**
 * Resuelve la noche entera y avanza al día. PR1: solo corrige el recon; `vault` y `conclave` aún no tienen
 * mecánica (PR2–PR4), así que tras el recon se pasa directo al amanecer.
 */
export function resolveNight(state: RoomState, now: number): RoomState {
  const resolved = state.step === "recon" ? resolveRecon(state) : state;
  // (PR2–PR4) aquí irán: déficit → confidente → reclutamiento → delación → heat/stash → vigía.
  return advance(resolved, now); // night → day (step amanecer); conserva el heist corregido.
}
