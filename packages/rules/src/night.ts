// La Noche — orquestación PURA de los pasos de la ventana nocturna (sin I/O; el DO aporta la semilla).
// Capa 3 · PR1 (recon) + PR2 (vault/bóveda). `conclave` sigue de pass-through (lo completa PR4).
// Orden de la noche (diseño): recon → vault → conclave → día. Cada paso se resuelve cuando todos sus
// participantes han actuado (o al vencer el reloj, vía el DO); `advanceNightStep` resuelve UNO y avanza.

import { UNIVERSAL_POOLS } from "./content/pack-vantor";
import { pickPack } from "./content/packs";
import {
  CONFISCATED_FRACTION,
  CUT_MAX_PER_NIGHT,
  DEFAULT_RECON_SKELETON,
  HEAT_RETAINED_WHEN_IDLE,
  LOOT_PER_ALIVE_PLAYER,
  RECON_LOOT_FRACTION,
  RECON_NUM_EMPLOYEES,
  RECON_OPTIONS_PER_QUESTION,
  RECON_QUESTIONS_PER_PLAYER,
  SKIM_VISIBILITY_MULTIPLIER,
  VULTURE_BASE_WIN_PROB,
  WINNING_SHARE,
} from "./dials";
import { informantProbability, lootPerRound, roundLoot } from "./loot";
import { advance } from "./machine";
import { type ReconConfig, generateRecon, gradeRecon, isVaultBlind } from "./recon";
import { createRng } from "./roles";
import type { HeistState, PlayerState, RoomState } from "./state";

const RECON_CONFIG: ReconConfig = {
  numEmployees: RECON_NUM_EMPLOYEES,
  questionsPerPlayer: RECON_QUESTIONS_PER_PLAYER,
  optionsPerQuestion: RECON_OPTIONS_PER_QUESTION,
  skeleton: DEFAULT_RECON_SKELETON,
};

const alivePlayers = (state: RoomState): PlayerState[] =>
  state.players.filter((p) => p.status === "alive");

const aliveVultures = (state: RoomState): PlayerState[] =>
  state.players.filter((p) => p.status === "alive" && p.role === "vulture");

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
    cutByVulture: {},
    skimmedTotal: null,
    informantCaughtId: null,
    informantWarnedIds: [],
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

function requireVault(state: RoomState): HeistState {
  if (state.phase !== "night" || state.step !== "vault" || !state.heist) {
    throw new Error("no es el momento de la bóveda");
  }
  return state.heist;
}

/** Un buitre vivo fija su tajada de esta noche (0 = no picotea). Se acota a `[0, cutMax]`. */
export function recordCut(state: RoomState, vultureId: string, amount: number): RoomState {
  const heist = requireVault(state);
  const player = state.players.find((p) => p.id === vultureId);
  if (!player || player.status !== "alive" || player.role !== "vulture") {
    throw new Error("solo un buitre vivo puede picotear");
  }
  const cut = Math.max(0, Math.min(CUT_MAX_PER_NIGHT, amount));
  return {
    ...state,
    heist: { ...heist, cutByVulture: { ...heist.cutByVulture, [vultureId]: cut } },
  };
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
 * Resuelve la bóveda y pasa al paso `conclave` (Mecanica §2, Balance §3):
 * - déficit = suma de tajadas (lo que se metió la mano); `skimmedTotal`.
 * - al botín común se añade `botín_ronda − déficit` (botín_ronda escala con el recon).
 * - cada buitre: `stash += tajada`; `heat += tajada` si picoteó, o se enfría (×retención) si se agazapó.
 */
export function resolveVault(state: RoomState): RoomState {
  const heist = requireVault(state);
  const alive = alivePlayers(state);
  const potentialLoot = lootPerRound(LOOT_PER_ALIVE_PLAYER, alive.length);
  const take = roundLoot(potentialLoot, heist.reconTeamScore ?? 0, RECON_LOOT_FRACTION);

  let skimmedTotal = 0;
  const players = state.players.map((p) => {
    if (p.status !== "alive" || p.role !== "vulture") return p;
    const cut = heist.cutByVulture[p.id] ?? 0;
    skimmedTotal += cut;
    const heatTotal = cut > 0 ? p.heatTotal + cut : p.heatTotal * HEAT_RETAINED_WHEN_IDLE;
    return { ...p, stashTotal: p.stashTotal + cut, heatTotal };
  });

  const lootAdded = Math.max(0, Math.round(take - skimmedTotal));
  return {
    ...state,
    step: "conclave",
    loot: state.loot + lootAdded,
    players,
    heist: { ...heist, skimmedTotal },
  };
}

/**
 * La tirada del confidente (Mecanica §2.2), tras actualizar el calor en la bóveda. PURA y auditable:
 * deriva su RNG de `heist.seed` (distinto del stream del dossier). Por cada buitre vivo tira contra su
 * `c(s)`; si varias tiradas aciertan, caza **a UNO al azar** (máx. 1/ronda) y los demás reciben aviso
 * privado. Al cazado se le detiene y la policía le confisca `f` del alijo (no todo, §4).
 */
export function resolveInformant(state: RoomState): RoomState {
  const heist = state.heist;
  if (!heist) return state;
  const rng = createRng((heist.seed ^ 0x9e37_79b9) >>> 0);
  const vultures = aliveVultures(state)
    .slice()
    .sort((a, b) => (a.id < b.id ? -1 : 1)); // orden estable → reproducible

  const succeeded: string[] = [];
  for (const v of vultures) {
    const prob = informantProbability(
      v.heatTotal,
      VULTURE_BASE_WIN_PROB,
      WINNING_SHARE,
      CONFISCATED_FRACTION,
    );
    if (rng() < prob) succeeded.push(v.id);
  }

  let informantCaughtId: string | null = null;
  const informantWarnedIds: string[] = [];
  if (succeeded.length > 0) {
    informantCaughtId = succeeded[Math.floor(rng() * succeeded.length)] as string;
    for (const id of succeeded) if (id !== informantCaughtId) informantWarnedIds.push(id);
  }

  const players = state.players.map((p) =>
    p.id === informantCaughtId
      ? {
          ...p,
          status: "detained" as const,
          stashTotal: Math.round(p.stashTotal * (1 - CONFISCATED_FRACTION)), // confiscación
        }
      : p,
  );
  return { ...state, players, heist: { ...heist, informantCaughtId, informantWarnedIds } };
}

/** `true` cuando el paso ACTUAL de la noche tiene a todos sus participantes listos (o no requiere ninguno). */
export function stepComplete(state: RoomState): boolean {
  if (state.phase !== "night" || !state.heist) return false;
  const heist = state.heist;
  switch (state.step) {
    case "recon":
      return alivePlayers(state).every(
        (p) => !heist.questionsByPlayer[p.id] || heist.reconSubmitted.includes(p.id),
      );
    case "vault":
      return aliveVultures(state).every((p) => heist.cutByVulture[p.id] != null);
    case "conclave":
      return true; // PR2: el conclave aún no pide acciones (lo completa PR4)
    default:
      return false;
  }
}

/**
 * Resuelve el paso de noche ACTUAL y avanza al siguiente (recon→vault→conclave→día). Lo llama el DO: en
 * bucle mientras `stepComplete` (todos listos) o, al vencer el reloj, forzando los pasos pendientes.
 */
export function advanceNightStep(state: RoomState, now: number): RoomState {
  switch (state.step) {
    case "recon":
      return resolveRecon(state); // → vault (misma ventana)
    case "vault":
      // Economía de la bóveda (calor ya actualizado) + tirada del confidente → conclave.
      return resolveInformant(resolveVault(state));
    default:
      // conclave (o cualquier otro): cierra la noche y abre el día (nueva ventana).
      return advance(state, now);
  }
}
