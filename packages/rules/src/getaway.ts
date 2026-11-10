// La Huida — minijuego de recon tipo carrera (alterna con El Plano y La Combinación). Funciones PURAS.
// "Ensayar la ruta de escape": el coche corre por 3 carriles que aceleran hasta un TOPE; se esquivan filas
// de obstáculos con ◀ ▶ y cada punto de control alcanzado es un acierto (= papeleta de coartada). El primer
// choque termina la carrera; no se puede pausar.
// La MISMA simulación (`runGetaway`) pinta la carrera en el cliente y la re-ejecuta el servidor con la lista
// de toques: el resultado nunca lo dicta el cliente. `gradeGetaway` tiene el mismo shape que `gradeRecon`.

import type { GetawayInput, GetawayRow, GetawaySelfView, GetawayTrack } from "@repo/contract";
import {
  GETAWAY_CHECKPOINT_SECONDS,
  GETAWAY_DOUBLE_BLOCK_END,
  GETAWAY_DOUBLE_BLOCK_START,
  GETAWAY_FIRST_ROW_MS,
  GETAWAY_LANES,
  GETAWAY_LANE_SHIFT_MS,
  GETAWAY_MAX_INPUTS,
  GETAWAY_MIN_PREVIEW_MS,
  GETAWAY_RAMP_SECONDS,
  GETAWAY_ROW_GAP_END_MS,
  GETAWAY_ROW_GAP_JITTER_MS,
  GETAWAY_ROW_GAP_START_MS,
  GETAWAY_START_PREVIEW_MS,
  GETAWAY_VIEW_DISTANCE,
} from "./dials";
import type { ReconMerit } from "./recon";
import { createRng, shuffle } from "./roles";

export interface GetawayConfig {
  lanes: number;
  viewDistance: number;
  startPreviewMs: number;
  /** Tope de velocidad expresado como tiempo mínimo de aviso (ver dial). */
  minPreviewMs: number;
  rampSeconds: number;
  firstRowMs: number;
  rowGapStartMs: number;
  rowGapEndMs: number;
  rowGapJitterMs: number;
  laneShiftMs: number;
  doubleBlockStart: number;
  doubleBlockEnd: number;
  checkpointSeconds: readonly number[];
  maxInputs: number;
}

/** Configuración de arranque, montada desde los diales. */
export const GETAWAY_CONFIG: GetawayConfig = {
  lanes: GETAWAY_LANES,
  viewDistance: GETAWAY_VIEW_DISTANCE,
  startPreviewMs: GETAWAY_START_PREVIEW_MS,
  minPreviewMs: GETAWAY_MIN_PREVIEW_MS,
  rampSeconds: GETAWAY_RAMP_SECONDS,
  firstRowMs: GETAWAY_FIRST_ROW_MS,
  rowGapStartMs: GETAWAY_ROW_GAP_START_MS,
  rowGapEndMs: GETAWAY_ROW_GAP_END_MS,
  rowGapJitterMs: GETAWAY_ROW_GAP_JITTER_MS,
  laneShiftMs: GETAWAY_LANE_SHIFT_MS,
  doubleBlockStart: GETAWAY_DOUBLE_BLOCK_START,
  doubleBlockEnd: GETAWAY_DOUBLE_BLOCK_END,
  checkpointSeconds: GETAWAY_CHECKPOINT_SECONDS,
  maxInputs: GETAWAY_MAX_INPUTS,
};

type Kinematics = Pick<GetawayTrack, "startSpeed" | "maxSpeed" | "acceleration">;

// ----------------------------------------------------------------------------
// Cinemática: acelera de forma constante hasta el tope y luego va a velocidad fija
// ----------------------------------------------------------------------------

/** Segundos hasta alcanzar el tope de velocidad. */
function secondsToTopSpeed(k: Kinematics): number {
  return k.acceleration > 0 ? (k.maxSpeed - k.startSpeed) / k.acceleration : 0;
}

/** Distancia recorrida a los `ms` de la salida. */
export function distanceAt(k: Kinematics, ms: number): number {
  const t = Math.max(0, ms) / 1000;
  const tTop = secondsToTopSpeed(k);
  if (t <= tTop) return k.startSpeed * t + (k.acceleration * t * t) / 2;
  const sTop = k.startSpeed * tTop + (k.acceleration * tTop * tTop) / 2;
  return sTop + k.maxSpeed * (t - tTop);
}

/** Instante (ms desde la salida) en que se alcanza la distancia `s` (inversa de `distanceAt`). */
export function timeAtDistance(k: Kinematics, s: number): number {
  const tTop = secondsToTopSpeed(k);
  const sTop = k.startSpeed * tTop + (k.acceleration * tTop * tTop) / 2;
  if (s <= sTop && k.acceleration > 0) {
    const t =
      (-k.startSpeed + Math.sqrt(k.startSpeed * k.startSpeed + 2 * k.acceleration * s)) /
      k.acceleration;
    return t * 1000;
  }
  return (tTop + (s - sTop) / k.maxSpeed) * 1000;
}

/** Velocidad (unidades/s) a los `ms` de la salida. */
export function speedAt(k: Kinematics, ms: number): number {
  return Math.min(k.maxSpeed, k.startSpeed + (k.acceleration * Math.max(0, ms)) / 1000);
}

// ----------------------------------------------------------------------------
// Generación: una pista por jugador, SIEMPRE con solución
// ----------------------------------------------------------------------------

const lerp = (a: number, b: number, f: number) => a + (b - a) * f;

/**
 * Genera la pista en el dominio del TIEMPO (luego la pasa a distancias): así el hueco entre filas se
 * garantiza en ms aunque la velocidad cambie. Nunca se cortan todos los carriles, y el hueco hasta la fila
 * siguiente incluye `laneShiftMs` por cada carril que haya que cruzar desde el PEOR carril libre de la
 * fila anterior → toda pista tiene solución con reflejos humanos.
 */
export function generateGetawayTrack(config: GetawayConfig, rng: () => number): GetawayTrack {
  const startSpeed = config.viewDistance / (config.startPreviewMs / 1000);
  const maxSpeed = config.viewDistance / (config.minPreviewMs / 1000);
  const acceleration = config.rampSeconds > 0 ? (maxSpeed - startSpeed) / config.rampSeconds : 0;
  const k: Kinematics = { startSpeed, maxSpeed, acceleration };
  const startLane = Math.floor(config.lanes / 2);
  const lanes = Array.from({ length: config.lanes }, (_, i) => i);
  const endMs = (config.checkpointSeconds.at(-1) ?? 0) * 1000;

  const rows: GetawayRow[] = [];
  let prevMs = 0;
  let prevFree = [startLane];
  for (;;) {
    const progress = Math.min(1, prevMs / (config.rampSeconds * 1000));
    const double = rng() < lerp(config.doubleBlockStart, config.doubleBlockEnd, progress);
    const blockedCount = Math.min(config.lanes - 1, double ? 2 : 1);
    const blocked = shuffle(lanes, rng)
      .slice(0, blockedCount)
      .sort((a, b) => a - b);
    const free = lanes.filter((l) => !blocked.includes(l));
    // Peor caso: desde cualquier carril libre anterior, cuántos carriles hay que cruzar hasta un hueco.
    const shift = Math.max(...prevFree.map((f) => Math.min(...free.map((g) => Math.abs(f - g)))));
    const gap =
      rows.length === 0
        ? config.firstRowMs
        : lerp(config.rowGapStartMs, config.rowGapEndMs, progress) + rng() * config.rowGapJitterMs;
    const rowMs = prevMs + gap + shift * config.laneShiftMs;
    if (rowMs >= endMs) break;
    rows.push({ at: distanceAt(k, rowMs), blocked });
    prevMs = rowMs;
    prevFree = free;
  }

  return {
    lanes: config.lanes,
    startLane,
    viewDistance: config.viewDistance,
    startSpeed,
    maxSpeed,
    acceleration,
    rows,
    checkpoints: config.checkpointSeconds.map((s) => distanceAt(k, s * 1000)),
  };
}

/** Una pista distinta por jugador (anti-copia), reproducible por semilla. */
export function generateGetaway(args: {
  config: GetawayConfig;
  players: Array<{ id: string }>;
  seed: number;
}): { trackByPlayer: Record<string, GetawayTrack> } {
  const rng = createRng(args.seed);
  const trackByPlayer: Record<string, GetawayTrack> = {};
  for (const { id } of args.players) trackByPlayer[id] = generateGetawayTrack(args.config, rng);
  return { trackByPlayer };
}

// ----------------------------------------------------------------------------
// Simulación (la misma en cliente y servidor)
// ----------------------------------------------------------------------------

export interface GetawayOutcome {
  /** Puntos de control alcanzados (0..checkpoints.length). */
  checkpoints: number;
  /** ms desde la salida del choque; `null` si llegó a la meta. */
  crashedAtMs: number | null;
  /** Índice de la fila contra la que chocó. */
  crashedRow: number | null;
  /** ms desde la salida en que termina la carrera (choque o meta). */
  endMs: number;
}

const clampLane = (track: GetawayTrack, lane: number) =>
  Math.max(0, Math.min(track.lanes - 1, lane));

/** Carril tras aplicar los toques con `t < ms` (los toques van ordenados). */
export function laneAt(track: GetawayTrack, inputs: readonly GetawayInput[], ms: number): number {
  let lane = track.startLane;
  for (const input of inputs) {
    if (input.t >= ms) break;
    lane = clampLane(track, lane + input.dir);
  }
  return lane;
}

/**
 * Corre la carrera con unos toques: el coche cambia de carril al instante de cada toque y choca si, al
 * pasar una fila, está en un carril cortado. Puntos de control = los que quedan antes del choque.
 */
export function runGetaway(track: GetawayTrack, inputs: readonly GetawayInput[]): GetawayOutcome {
  let lane = track.startLane;
  let next = 0;
  for (const [index, row] of track.rows.entries()) {
    const rowMs = timeAtDistance(track, row.at);
    while (next < inputs.length && (inputs[next] as GetawayInput).t < rowMs) {
      lane = clampLane(track, lane + (inputs[next] as GetawayInput).dir);
      next++;
    }
    if (row.blocked.includes(lane)) {
      return {
        checkpoints: track.checkpoints.filter((c) => c < row.at).length,
        crashedAtMs: rowMs,
        crashedRow: index,
        endMs: rowMs,
      };
    }
  }
  return {
    checkpoints: track.checkpoints.length,
    crashedAtMs: null,
    crashedRow: null,
    endMs: timeAtDistance(track, track.checkpoints.at(-1) ?? 0),
  };
}

/**
 * Valida los toques que manda el cliente. Lanza si no procede (el DO lo convertirá en 400).
 * `maxElapsedMs` = tiempo transcurrido en el SERVIDOR desde `startGetaway` (+ margen): un toque posterior
 * es imposible.
 */
export function validateGetawayInputs(
  inputs: readonly GetawayInput[],
  config: GetawayConfig,
  maxElapsedMs = Number.POSITIVE_INFINITY,
): void {
  if (inputs.length > config.maxInputs) throw new Error("GETAWAY-01: demasiados toques");
  let last = 0;
  for (const input of inputs) {
    if (!Number.isFinite(input.t) || input.t < 0 || (input.dir !== -1 && input.dir !== 1)) {
      throw new Error("GETAWAY-02: toque inválido");
    }
    if (input.t < last) throw new Error("GETAWAY-03: toques desordenados");
    if (input.t > maxElapsedMs) throw new Error("GETAWAY-04: toque fuera de tiempo");
    last = input.t;
  }
}

// ----------------------------------------------------------------------------
// Puntuación y enganches (mismo shape que gradeRecon / gradeCodeLock)
// ----------------------------------------------------------------------------

/** Puntos de control de una carrera; 0 si el jugador no corrió (`inputs` ausentes). */
export function getawayHits(
  track: GetawayTrack,
  inputs: readonly GetawayInput[] | undefined,
): number {
  return inputs ? runGetaway(track, inputs).checkpoints : 0;
}

/**
 * Corrige La Huida de la sala: aciertos = puntos de control (sobre el total de controles), `reconTeamScore`
 * y papeletas de coartada (= aciertos). Quien no corrió cuenta 0.
 */
export function gradeGetaway(
  trackByPlayer: Record<string, GetawayTrack>,
  inputsByPlayer: Record<string, readonly GetawayInput[]>,
): {
  reconMeritByPlayer: Record<string, ReconMerit>;
  reconTeamScore: number;
  alibiEligibleIds: string[];
  alibiTicketsByPlayer: Record<string, number>;
} {
  const reconMeritByPlayer: Record<string, ReconMerit> = {};
  const alibiTicketsByPlayer: Record<string, number> = {};
  const alibiEligibleIds: string[] = [];
  let totalHits = 0;
  let totalAsked = 0;
  for (const [playerId, track] of Object.entries(trackByPlayer)) {
    const hits = getawayHits(track, inputsByPlayer[playerId]);
    const asked = track.checkpoints.length;
    reconMeritByPlayer[playerId] = { hits, asked };
    alibiTicketsByPlayer[playerId] = hits;
    if (hits > 0) alibiEligibleIds.push(playerId);
    totalHits += hits;
    totalAsked += asked;
  }
  const reconTeamScore = totalAsked === 0 ? 0 : totalHits / totalAsked;
  return { reconMeritByPlayer, reconTeamScore, alibiEligibleIds, alibiTicketsByPlayer };
}

/** Vista del propio jugador: la pista (no es secreta), el estado y, al terminar, el resultado. */
export function toGetawaySelfView(
  track: GetawayTrack,
  inputs: readonly GetawayInput[] | undefined,
  timing: { startedAt: number | null; closed?: boolean } = { startedAt: null },
): GetawaySelfView {
  const finished = inputs !== undefined || timing.closed === true;
  const view: GetawaySelfView = {
    track,
    started: timing.startedAt != null,
    startedAt: timing.startedAt,
    finished,
  };
  if (finished) {
    const hits = getawayHits(track, inputs);
    view.result = { hits, asked: track.checkpoints.length, tickets: hits };
  }
  return view;
}

// ----------------------------------------------------------------------------
// Calibración: conductor simulado (solo tests y la PoC)
// ----------------------------------------------------------------------------

export interface DriverProfile {
  /** Tiempo de reacción medio y desviación (ms) desde que puede decidir. */
  reactionMs: number;
  reactionSdMs: number;
  /** Tiempo entre dos toques seguidos (ms). */
  tapMs: number;
  /** Probabilidad por fila de un despiste (reacciona `lapseMs` más tarde). */
  lapseProbability: number;
  lapseMs: number;
}

/**
 * Persona normal jugando en el móvil (reacción de elección + toque). Recalibrado 2026-11-10 con el playtest:
 * con 480 ms el modelo predecía 73 % de carreras completas y en la mesa las completaba casi todo el mundo;
 * con 380 ms reproduce lo observado (~89 % con los diales viejos).
 */
export const AVERAGE_DRIVER: DriverProfile = {
  reactionMs: 380,
  reactionSdMs: 90,
  tapMs: 140,
  lapseProbability: 0.03,
  lapseMs: 400,
};

/** Reflejos rápidos sin despistes: con ellos toda pista debe completarse (garantía de solución). */
export const FAST_DRIVER: DriverProfile = {
  reactionMs: 280,
  reactionSdMs: 0,
  tapMs: 120,
  lapseProbability: 0,
  lapseMs: 0,
};

/** Normal(0,1) por Box-Muller. */
function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/**
 * Conductor simulado: para cada fila decide cuando ya la VE (asoma en el horizonte) y ya pasó la anterior,
 * reacciona tras su tiempo de reacción y toca hacia el hueco más cercano. Devuelve sus toques.
 */
export function simulateDriver(
  track: GetawayTrack,
  driver: DriverProfile,
  rng: () => number,
): GetawayInput[] {
  const inputs: GetawayInput[] = [];
  let lane = track.startLane;
  let prevRowMs = 0;
  for (const row of track.rows) {
    const rowMs = timeAtDistance(track, row.at);
    const visibleMs = timeAtDistance(track, Math.max(0, row.at - track.viewDistance));
    const free = Array.from({ length: track.lanes }, (_, i) => i).filter(
      (l) => !row.blocked.includes(l),
    );
    const target = free.reduce((best, l) =>
      Math.abs(l - lane) < Math.abs(best - lane) ? l : best,
    );
    let reaction = Math.max(150, driver.reactionMs + gaussian(rng) * driver.reactionSdMs);
    if (rng() < driver.lapseProbability) reaction += driver.lapseMs;
    let t = Math.max(visibleMs, prevRowMs + 1) + reaction;
    while (lane !== target) {
      const dir = target > lane ? 1 : -1;
      inputs.push({ t, dir });
      lane += dir;
      t += driver.tapMs;
    }
    prevRowMs = rowMs;
  }
  return inputs;
}
