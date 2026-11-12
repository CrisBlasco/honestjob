// La Noche + orquestación del turno — funciones PURAS (sin I/O; el DO aporta la semilla).
// Ciclo: recon → vault → conclave → (día: amanecer → reckoning) → siguiente noche. `advanceStep` resuelve
// UN paso y avanza; `stepComplete` dice si el paso actual (noche o día) está listo. El día vive en day.ts.

import type { GetawayInput, ReconKind } from "@repo/contract";
import { alibiTicketsFromMerit, drawAlibi } from "./alibi";
import {
  recordDayChronicle,
  recordDayOutcome,
  recordNightChronicle,
  recordNightOutcome,
} from "./board";
import {
  CODE_LOCK_CONFIG,
  type CodeLockPuzzle,
  generateCodeLock,
  gradeCodeLock,
  isFinished,
  recordGuess,
} from "./codeLock";
import { UNIVERSAL_POOLS } from "./content/pack-vantor";
import { pickPack } from "./content/packs";
import { dawnComplete, openDay, reckoningComplete, resolveReckoning } from "./day";
import {
  CODE_LOCK_GRACE_MS,
  CONFISCATED_FRACTION,
  CUT_MAX_PER_NIGHT,
  DEFAULT_RECON_SKELETON,
  GETAWAY_COUNTDOWN_MS,
  GETAWAY_GRACE_MS,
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
import { checkEndgame, finishGame } from "./dossier";
import {
  GETAWAY_CONFIG,
  generateGetaway,
  gradeGetaway,
  runGetaway,
  validateGetawayInputs,
} from "./getaway";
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
 * Minijuego del recon de esta noche según la opción de la sala. `mixed` se sortea con la semilla de la
 * ronda (auditable); sin opción (salas anteriores a La Combinación) → `trivia`.
 */
/** Minijuegos que sortea una sala `mixed`, a partes iguales. */
export const MIXED_RECON_KINDS: readonly ReconKind[] = ["trivia", "codeLock", "getaway"];

export function pickReconKind(state: RoomState, seed: number): ReconKind {
  const minigame = state.config.reconMinigame ?? "trivia";
  if (minigame !== "mixed") return minigame;
  // Mezcla: los tres minijuegos con la MISMA probabilidad (decidido 2026-11-10).
  const rng = createRng((seed ^ 0x0c0d_e10c) >>> 0);
  return MIXED_RECON_KINDS[Math.floor(rng() * MIXED_RECON_KINDS.length)] as ReconKind;
}

/**
 * Abre el paso `recon`: genera el dossier de la ronda y, según el minijuego de la noche, la tanda de
 * preguntas (El Plano) o la Combinación (código de la alarma) de cada jugador vivo (puro con `seed`).
 * Se llama al entrar en la noche (tras el reparto de rol, o al empezar una ronda nueva).
 */
export function openRecon(state: RoomState, seed: number): RoomState {
  if (state.phase !== "night") throw new Error("el recon solo se abre en la noche");
  const reconKind = pickReconKind(state, seed);
  const players = alivePlayers(state).map((p) => ({ id: p.id }));
  // El dossier se genera siempre: el reveal del golpe usa su objetivo («lo que buscamos») en ambos modos.
  const { dossier, questionsByPlayer } = generateRecon({
    pack: pickPack(seed), // la semilla de la ronda elige el escenario del golpe (auditable)
    pools: UNIVERSAL_POOLS,
    config: RECON_CONFIG,
    players,
    seed,
  });
  const codeLockByPlayer =
    reconKind === "codeLock"
      ? generateCodeLock({ config: CODE_LOCK_CONFIG, players, seed }).puzzleByPlayer
      : {};
  const getawayByPlayer =
    reconKind === "getaway"
      ? generateGetaway({ config: GETAWAY_CONFIG, players, seed }).trackByPlayer
      : {};
  const heist: HeistState = {
    seed,
    dossier,
    questionsByPlayer: reconKind === "trivia" ? questionsByPlayer : {},
    reconAnswers: {},
    reconSubmitted: [],
    watchTargetByLookout: {},
    reconKind,
    codeLockByPlayer,
    codeLockHistory: {},
    codeLockStartedAt: {},
    getawayByPlayer,
    getawayInputs: {},
    getawayStartedAt: {},
    reconTeamScore: null,
    vaultBlind: null,
    reconMeritByPlayer: null,
    alibiEligibleIds: null,
    cutByVulture: {},
    skimmedTotal: null,
    informantCaughtId: null,
    informantWarnedIds: [],
    tipOffByVulture: {},
    recruitment: null,
    alibiHolderId: null,
    tipOffDetainedId: null,
    tipOffFailedTargetId: null,
    recruitedId: null,
  };
  return { ...state, step: "recon", heist, day: null };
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
  // RECON-01 (anti-trampa): el recon se envía UNA sola vez. Tras enviar, la vista revela las respuestas
  // correctas (para el repaso ✅/❌); si se permitiera reenviar, un cliente podría corregir con esa info.
  if (heist.reconSubmitted.includes(playerId)) throw new Error("ya enviaste el reconocimiento");

  const byId: Record<string, number> = {};
  for (const a of answers) byId[a.questionId] = a.optionIndex;
  const reconSubmitted = [...heist.reconSubmitted, playerId];

  return {
    ...state,
    heist: {
      ...heist,
      reconAnswers: { ...heist.reconAnswers, [playerId]: byId },
      reconSubmitted,
    },
  };
}

// --- La Combinación ---------------------------------------------------------

/** El jugador vivo de una noche `codeLock` con su combinación (lanza si no procede). */
function requireCodeLock(
  state: RoomState,
  playerId: string,
): { heist: HeistState; puzzle: CodeLockPuzzle } {
  const heist = requireRecon(state);
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.status !== "alive") throw new Error("jugador no válido para el recon");
  const puzzle = heist.codeLockByPlayer?.[playerId];
  if (heist.reconKind !== "codeLock" || !puzzle) throw new Error("esta noche no hay Combinación");
  if (heist.reconSubmitted.includes(playerId)) throw new Error("tu Combinación ya está cerrada");
  return { heist, puzzle };
}

/** Marca la Combinación del jugador como cerrada (resuelta, agotada o fuera de tiempo). */
function closeCodeLock(heist: HeistState, playerId: string): HeistState {
  if (heist.reconSubmitted.includes(playerId)) return heist;
  return { ...heist, reconSubmitted: [...heist.reconSubmitted, playerId] };
}

/** El jugador abre el teclado: arranca SU reloj en el servidor (idempotente: no se reinicia). */
export function recordCodeLockStart(state: RoomState, playerId: string, now: number): RoomState {
  const { heist } = requireCodeLock(state, playerId);
  const startedAt = heist.codeLockStartedAt ?? {};
  if (startedAt[playerId] != null) return state;
  return { ...state, heist: { ...heist, codeLockStartedAt: { ...startedAt, [playerId]: now } } };
}

/** `true` si el reloj del jugador ya venció (con margen de red). */
function codeLockExpired(heist: HeistState, playerId: string, now: number): boolean {
  const startedAt = heist.codeLockStartedAt?.[playerId];
  if (startedAt == null) return false;
  return now > startedAt + CODE_LOCK_CONFIG.timerSeconds * 1000 + CODE_LOCK_GRACE_MS;
}

/**
 * Registra un intento. Fuera de tiempo NO se corrige: la Combinación se cierra sin ese intento (el reloj
 * manda el servidor, no el cliente). Al resolver o agotar intentos, se cierra sola.
 */
export function recordCodeLockGuess(
  state: RoomState,
  playerId: string,
  guess: number[],
  now: number,
): RoomState {
  const { heist, puzzle } = requireCodeLock(state, playerId);
  if (heist.codeLockStartedAt?.[playerId] == null)
    throw new Error("abre el teclado antes de probar");
  if (codeLockExpired(heist, playerId, now)) {
    return { ...state, heist: closeCodeLock(heist, playerId) };
  }
  const history = recordGuess(
    puzzle,
    heist.codeLockHistory?.[playerId] ?? [],
    guess,
    CODE_LOCK_CONFIG,
  );
  let next: HeistState = {
    ...heist,
    codeLockHistory: { ...heist.codeLockHistory, [playerId]: history },
  };
  if (isFinished(history, CODE_LOCK_CONFIG)) next = closeCodeLock(next, playerId);
  return { ...state, heist: next };
}

/** El cliente avisa de que se le acabó el tiempo: se cierra la Combinación tal como esté. */
export function recordCodeLockFinish(state: RoomState, playerId: string): RoomState {
  const { heist } = requireCodeLock(state, playerId);
  if (heist.codeLockStartedAt?.[playerId] == null) throw new Error("la Combinación no ha empezado");
  return { ...state, heist: closeCodeLock(heist, playerId) };
}

// --- La Huida ---------------------------------------------------------------

/** El jugador vivo de una noche `getaway` con su pista (lanza si no procede). */
function requireGetaway(state: RoomState, playerId: string): HeistState {
  const heist = requireRecon(state);
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.status !== "alive") throw new Error("jugador no válido para el recon");
  if (heist.reconKind !== "getaway" || !heist.getawayByPlayer?.[playerId]) {
    throw new Error("esta noche no hay Huida");
  }
  if (heist.reconSubmitted.includes(playerId)) throw new Error("tu carrera ya terminó");
  return heist;
}

/** El jugador pulsa «Arrancar»: fija su salida en el reloj del servidor (idempotente: no se reinicia). */
export function recordGetawayStart(state: RoomState, playerId: string, now: number): RoomState {
  const heist = requireGetaway(state, playerId);
  const startedAt = heist.getawayStartedAt ?? {};
  if (startedAt[playerId] != null) return state;
  return { ...state, heist: { ...heist, getawayStartedAt: { ...startedAt, [playerId]: now } } };
}

/**
 * Entrega los toques al terminar (choque o meta) y cierra la carrera. El servidor no se fía del cliente:
 * los toques deben caber en el tiempo real transcurrido desde «Arrancar» (menos la cuenta atrás, más el
 * margen de red), y la carrera re-simulada tampoco puede haber acabado ANTES de lo posible (GETAWAY-05).
 */
export function recordGetawayFinish(
  state: RoomState,
  playerId: string,
  inputs: GetawayInput[],
  now: number,
): RoomState {
  const heist = requireGetaway(state, playerId);
  const startedAt = heist.getawayStartedAt?.[playerId];
  if (startedAt == null) throw new Error("la carrera no ha empezado");
  const elapsedMs = now - startedAt - GETAWAY_COUNTDOWN_MS + GETAWAY_GRACE_MS;
  validateGetawayInputs(inputs, GETAWAY_CONFIG, elapsedMs);
  const track = heist.getawayByPlayer?.[playerId];
  if (track && runGetaway(track, inputs).endMs > elapsedMs) {
    throw new Error("GETAWAY-05: la carrera aún no ha podido terminar");
  }
  return {
    ...state,
    heist: {
      ...heist,
      getawayInputs: { ...heist.getawayInputs, [playerId]: inputs },
      reconSubmitted: [...heist.reconSubmitted, playerId],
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

/**
 * La noche es UNA ventana: cada jugador fluye recon → bóveda → conclave a su ritmo durante el step `recon`
 * (RECOGIDA de jugadas), y al cierre se resuelve el pipeline (RESOLUCIÓN), que sí avanza el `step`
 * internamente (recon→vault→conclave). Por eso hay dos guardas:
 *  - `requireNightInput` (step `recon`): recoger recon/tajada/delación mientras la ventana está abierta.
 *  - `requireVault` (step `vault`): solo lo usa `resolveVault` DURANTE la resolución (step ya avanzado).
 */
function requireNightInput(state: RoomState): HeistState {
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) {
    throw new Error("no es el momento de actuar en la noche");
  }
  return state.heist;
}

function requireVault(state: RoomState): HeistState {
  if (state.phase !== "night" || state.step !== "vault" || !state.heist) {
    throw new Error("no es el momento de la bóveda");
  }
  return state.heist;
}

/** Un buitre vivo fija su tajada de esta noche (0 = no picotea). Se acota a `[0, cutMax]`. */
export function recordCut(state: RoomState, vultureId: string, amount: number): RoomState {
  const heist = requireNightInput(state);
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
 * Corrige el recon y pasa al paso `vault`: calcula `reconTeamScore`, bóveda clara/a ciegas y la coartada.
 * No responder a tiempo = fallo (tandas sin respuesta, Combinaciones sin resolver y carreras sin entregar
 * cuentan como ceros). Los tres minijuegos producen lo mismo (`reconMerit` por jugador), así que el resto no distingue.
 */
export function resolveRecon(state: RoomState): RoomState {
  const heist = requireRecon(state);
  const { reconMeritByPlayer, reconTeamScore, alibiEligibleIds } =
    heist.reconKind === "codeLock"
      ? gradeCodeLock(heist.codeLockByPlayer ?? {}, heist.codeLockHistory ?? {}, CODE_LOCK_CONFIG)
      : heist.reconKind === "getaway"
        ? gradeGetaway(heist.getawayByPlayer ?? {}, heist.getawayInputs ?? {})
        : gradeRecon(heist.questionsByPlayer, heist.reconAnswers);
  const vaultBlind = isVaultBlind(
    reconTeamScore,
    state.config.vulturesCount,
    alivePlayers(state).length,
    SKIM_VISIBILITY_MULTIPLIER,
  );
  // Sorteo de la coartada por PAPELETAS = aciertos (Reglas §9, Decisiones 2026-11-07): más aciertos,
  // más opciones; 0 aciertos, ninguna.
  const rng = createRng((heist.seed ^ 0x1234_5678) >>> 0);
  const alibiHolderId = drawAlibi(alibiTicketsFromMerit(reconMeritByPlayer), rng);
  // Acumula el mérito de recon por jugador a lo largo de la partida (para el reparto final, Balance §6).
  const meritByPlayer = { ...state.meritByPlayer };
  for (const [id, m] of Object.entries(reconMeritByPlayer)) {
    const acc = meritByPlayer[id] ?? { reconHits: 0, reconAsked: 0, voteHits: 0, voteCount: 0 };
    meritByPlayer[id] = {
      ...acc,
      reconHits: acc.reconHits + m.hits,
      reconAsked: acc.reconAsked + m.asked,
    };
  }
  return {
    ...state,
    step: "vault",
    meritByPlayer,
    heist: {
      ...heist,
      reconTeamScore,
      vaultBlind,
      reconMeritByPlayer,
      alibiEligibleIds,
      alibiHolderId,
    },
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
          fallenRound: state.round,
          stashTotal: Math.round(p.stashTotal * (1 - CONFISCATED_FRACTION)), // confiscación
        }
      : p,
  );
  return { ...state, players, heist: { ...heist, informantCaughtId, informantWarnedIds } };
}

/** El reclutamiento está disponible si la partida empezó con ≥2 buitres, queda 1 vivo y no se ha gastado. */
export function recruitmentAvailable(state: RoomState): boolean {
  return (
    state.config.vulturesCount >= 2 && aliveVultures(state).length === 1 && !state.recruitmentSpent
  );
}

/** Un buitre vivo propone a qué honrado vivo delatar (se resuelve por mayoría). */
export function recordTipOff(state: RoomState, vultureId: string, targetId: string): RoomState {
  const heist = requireNightInput(state);
  const vulture = state.players.find((p) => p.id === vultureId);
  if (!vulture || vulture.status !== "alive" || vulture.role !== "vulture") {
    throw new Error("solo un buitre vivo puede delatar");
  }
  const target = state.players.find((p) => p.id === targetId);
  if (!target || target.status !== "alive" || target.role !== "loyal") {
    throw new Error("solo se puede delatar a un honrado vivo");
  }
  return {
    ...state,
    heist: { ...heist, tipOffByVulture: { ...heist.tipOffByVulture, [vultureId]: targetId } },
  };
}

/** El único buitre vivo ofrece a un honrado unirse (reclutamiento; de un solo uso, gastado al ofrecer). */
export function recordRecruitmentOffer(
  state: RoomState,
  vultureId: string,
  targetId: string,
): RoomState {
  const heist = requireNightInput(state);
  if (!recruitmentAvailable(state)) throw new Error("el reclutamiento no está disponible");
  const vulture = state.players.find((p) => p.id === vultureId);
  if (!vulture || vulture.status !== "alive" || vulture.role !== "vulture") {
    throw new Error("solo el buitre vivo puede reclutar");
  }
  const target = state.players.find((p) => p.id === targetId);
  if (!target || target.status !== "alive" || target.role !== "loyal") {
    throw new Error("solo se puede reclutar a un honrado vivo");
  }
  return {
    ...state,
    recruitmentSpent: true,
    heist: { ...heist, recruitment: { targetId, response: "pending" } },
  };
}

/** El honrado ofrecido acepta o rechaza el reclutamiento. */
export function recordRecruitmentResponse(
  state: RoomState,
  targetId: string,
  accept: boolean,
): RoomState {
  const heist = requireNightInput(state);
  if (
    !heist.recruitment ||
    heist.recruitment.targetId !== targetId ||
    heist.recruitment.response !== "pending"
  ) {
    throw new Error("no tienes una oferta de reclutamiento pendiente");
  }
  return {
    ...state,
    heist: {
      ...heist,
      recruitment: { ...heist.recruitment, response: accept ? "accepted" : "rejected" },
    },
  };
}

/** Objetivo de delación por mayoría entre los buitres (desempate estable por id); `null` si no hay votos. */
function majorityTipOff(tipOffByVulture: Record<string, string>): string | null {
  const counts = new Map<string, number>();
  for (const target of Object.values(tipOffByVulture)) {
    counts.set(target, (counts.get(target) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [target, count] of [...counts.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (count > bestCount) {
      best = target;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Resuelve el conclave (Reglas §6.2–6.3): sortea la coartada entre los elegibles; si hubo reclutamiento
 * aceptado, el honrado pasa a buitre y no cae nadie; si no, se delata al objetivo (mayoría, o el rechazado
 * del reclutamiento), salvo que tenga coartada (la delación falla y se le avisa). PURA (RNG de `heist.seed`).
 */
export function resolveConclave(state: RoomState): RoomState {
  const heist = state.heist;
  if (!heist) return state;
  const alibiHolderId = heist.alibiHolderId; // ya sorteado en resolveRecon

  let recruitedId: string | null = null;
  let tipOffDetainedId: string | null = null;
  let tipOffFailedTargetId: string | null = null;
  let delationTarget: string | null = null;

  if (heist.recruitment?.response === "accepted") {
    recruitedId = heist.recruitment.targetId; // se une a la banda; nadie cae
  } else if (heist.recruitment) {
    delationTarget = heist.recruitment.targetId; // rechazo / sin respuesta → se le delata
  } else {
    // Solo cuentan las delaciones de buitres AÚN vivos: si el confidente cazó a un buitre esta misma
    // ronda (resolveInformant corre antes), su delación ya no surte efecto (BUG-03: evita que un buitre
    // cazado se lleve además a un honrado; con un único buitre cazado, nadie más cae por delación).
    const aliveVultureIds = new Set(aliveVultures(state).map((p) => p.id));
    const liveTipOffs: Record<string, string> = {};
    for (const [vultureId, targetId] of Object.entries(heist.tipOffByVulture)) {
      if (aliveVultureIds.has(vultureId)) liveTipOffs[vultureId] = targetId;
    }
    delationTarget = majorityTipOff(liveTipOffs);
  }

  if (delationTarget) {
    if (delationTarget === alibiHolderId) {
      tipOffFailedTargetId = delationTarget; // la coartada bloquea → nadie cae, se le avisa
    } else {
      tipOffDetainedId = delationTarget;
    }
  }

  const players = state.players.map((p) => {
    if (p.id === recruitedId) return { ...p, role: "vulture" as const };
    if (p.id === tipOffDetainedId)
      return { ...p, status: "detained" as const, fallenRound: state.round };
    return p;
  });

  return {
    ...state,
    players,
    recruitmentHappened: state.recruitmentHappened || recruitedId != null,
    heist: { ...heist, alibiHolderId, recruitedId, tipOffDetainedId, tipOffFailedTargetId },
  };
}

/** `true` si el jugador tiene recon esta noche (tanda de El Plano, Combinación o carrera de La Huida). */
function hasReconTask(heist: HeistState, playerId: string): boolean {
  if (heist.reconKind === "codeLock") return heist.codeLockByPlayer?.[playerId] != null;
  if (heist.reconKind === "getaway") return heist.getawayByPlayer?.[playerId] != null;
  return heist.questionsByPlayer[playerId] != null;
}

/** `true` cuando el paso ACTUAL (noche o día) tiene a todos sus participantes listos. */
export function stepComplete(state: RoomState): boolean {
  if (state.phase === "day") {
    // El día es UNA ventana: se cierra cuando todos los vivos han VOTADO (o, si el confidente ya cazó a
    // un buitre y no hay ajuste, cuando todos han reconocido el amanecer).
    return state.heist?.informantCaughtId ? dawnComplete(state) : reckoningComplete(state);
  }
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) return false;
  const heist = state.heist;
  // La noche es UNA ventana: se cierra cuando CADA jugador ha terminado SUS jugadas (recon todos; bóveda
  // y conclave los buitres). Conjunción de las tres condiciones; la última jugada del último jugador cierra.
  const reconDone = alivePlayers(state).every(
    (p) => !hasReconTask(heist, p.id) || heist.reconSubmitted.includes(p.id),
  );
  const vaultDone = aliveVultures(state).every((p) => heist.cutByVulture[p.id] != null);
  const conclaveDone = heist.recruitment
    ? heist.recruitment.response !== "pending" // hay oferta → se espera la respuesta del honrado
    : aliveVultures(state).every((v) => heist.tipOffByVulture[v.id] != null);
  return reconDone && vaultDone && conclaveDone;
}

/**
 * Resuelve el paso ACTUAL del turno y avanza al siguiente. Lo llama el DO en bucle mientras `stepComplete`
 * (todos listos) o, al vencer el reloj, forzando los pasos pendientes. El `seed` lo usa el día para el
 * desempate del ajuste y para abrir el recon de la noche siguiente.
 */
export function advanceStep(state: RoomState, now: number, seed: number): RoomState {
  if (state.phase === "day") {
    // El día es UNA ventana; al cerrarse se resuelve de una vez (no hay sub-paso "reckoning").
    // La caza del confidente SUSTITUYE al ajuste: si cazó a un buitre esta ronda, se salta el voto.
    if (state.heist?.informantCaughtId) {
      return openRecon(advance(recordDayChronicle(state, now), now), seed);
    }
    // Ajuste: expulsa (el más votado; sin votos → al azar), registra en el tablón y la crónica, y abre la
    // noche siguiente (o termina la partida). `resolveReckoning` tolera votos parciales (cierre por reloj).
    const resolved = recordDayChronicle(recordDayOutcome(resolveReckoning(state, seed), now), now);
    return checkEndgame(resolved) ? finishGame(resolved) : openRecon(advance(resolved, now), seed);
  }
  // La noche es UNA ventana (step `recon`): al cerrarse se resuelve TODO el pipeline de una vez, en orden
  // (recon → bóveda → confidente → conclave), encadenado por el `step` que cada `resolve*` deja listo para
  // el siguiente. `resolveRecon` tolera recon parcial (no responder = fallo) para el cierre por reloj.
  if (state.phase === "night" && state.step === "recon" && state.heist) {
    let s = resolveRecon(state); // recon → vault (fija reconTeamScore, a-ciegas, coartada)
    s = resolveInformant(resolveVault(s)); // bóveda (economía + calor) → confidente → conclave
    s = resolveConclave(s); // delación/coartada/reclutamiento
    // Tablón (público, con secretos ocultos) + crónica (completa, para el Expediente).
    const resolved = recordNightChronicle(recordNightOutcome(s, now), now);
    return checkEndgame(resolved) ? finishGame(resolved) : openDay(advance(resolved, now));
  }
  return advance(state, now); // transición puntual (p. ej. `reveal` de la ronda 1 antes de abrir el recon)
}
