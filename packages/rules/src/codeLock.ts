// La Combinación — minijuego de recon tipo Mastermind (alterna con El Plano). Funciones PURAS.
// "Descifrar el código de la alarma": cada jugador tiene SU combinación (anti-copia por chat, como las
// tandas de trivia por usuario); cada intento se corrige en el servidor y solo viaja el feedback por posición.
// La salida de `gradeCodeLock` tiene el MISMO shape que `gradeRecon`; `resolveRecon` elige uno u otro.

import type { CodeLockGuess, CodeLockMark, CodeLockSelfView } from "@repo/contract";
import {
  CODE_LOCK_CODE_ALLOWS_REPEATS,
  CODE_LOCK_LENGTH,
  CODE_LOCK_MAX_GUESSES,
  CODE_LOCK_SCORE_BY_GUESSES,
  CODE_LOCK_SYMBOLS,
  CODE_LOCK_TIMER_SECONDS,
  RECON_QUESTIONS_PER_PLAYER,
} from "./dials";
import type { ReconMerit } from "./recon";
import { createRng, shuffle } from "./roles";

export interface CodeLockConfig {
  length: number;
  /** Nº de símbolos: dígitos 0..symbols-1 (10 = teclado de alarma 0–9). */
  symbols: number;
  /** Solo afecta a la COMBINACIÓN; los intentos siempre pueden repetir (tantear con «1122» es estrategia). */
  codeAllowsRepeats: boolean;
  maxGuesses: number;
  /** Intentos → aciertos/papeletas (índice = intentos usados). */
  scoreByGuesses: readonly number[];
  /** Sobre cuánto se expresan los aciertos (= preguntas por jugador de la trivia). */
  asked: number;
  timerSeconds: number;
}

/** Configuración de arranque, montada desde los diales. */
export const CODE_LOCK_CONFIG: CodeLockConfig = {
  length: CODE_LOCK_LENGTH,
  symbols: CODE_LOCK_SYMBOLS,
  codeAllowsRepeats: CODE_LOCK_CODE_ALLOWS_REPEATS,
  maxGuesses: CODE_LOCK_MAX_GUESSES,
  scoreByGuesses: CODE_LOCK_SCORE_BY_GUESSES,
  asked: RECON_QUESTIONS_PER_PLAYER,
  timerSeconds: CODE_LOCK_TIMER_SECONDS,
};

/** 🙈 La verdad de un jugador: su combinación. NUNCA se serializa. */
export interface CodeLockPuzzle {
  code: number[];
}

// ----------------------------------------------------------------------------
// Generación
// ----------------------------------------------------------------------------

/** Una combinación por jugador, reproducible por semilla. */
export function generateCodeLock(args: {
  config: CodeLockConfig;
  players: Array<{ id: string }>;
  seed: number;
}): { puzzleByPlayer: Record<string, CodeLockPuzzle> } {
  const { config, players, seed } = args;
  if (!config.codeAllowsRepeats && config.length > config.symbols) {
    throw new Error("CODELOCK-CONFIG: sin repetición, la longitud no puede superar los símbolos");
  }
  const rng = createRng(seed);
  const symbols = Array.from({ length: config.symbols }, (_, i) => i);
  const puzzleByPlayer: Record<string, CodeLockPuzzle> = {};
  for (const { id } of players) {
    const code = config.codeAllowsRepeats
      ? Array.from({ length: config.length }, () => Math.floor(rng() * config.symbols))
      : shuffle(symbols, rng).slice(0, config.length);
    puzzleByPlayer[id] = { code };
  }
  return { puzzleByPlayer };
}

// ----------------------------------------------------------------------------
// Corrección de un intento
// ----------------------------------------------------------------------------

/**
 * Feedback POR POSICIÓN (decidido 2026-11-08, sustituye a los totales del Mastermind clásico, que
 * confundían): cada dígito del intento es `exact` (bien colocado), `present` (está en la combinación,
 * en otra posición) o `absent` (no está). Un dígito repetido en el intento se marca en cada posición por
 * separado: con combinación 5123, el intento 5545 da exact · present · absent · present.
 */
export function scoreGuess(code: readonly number[], guess: readonly number[]): CodeLockMark[] {
  return guess.map((g, i) => (code[i] === g ? "exact" : code.includes(g) ? "present" : "absent"));
}

/** `true` si todas las posiciones del intento son `exact`. */
export function isSolvedGuess(guess: CodeLockGuess): boolean {
  return guess.marks.every((m) => m === "exact");
}

export function isSolved(history: readonly CodeLockGuess[]): boolean {
  return history.some(isSolvedGuess);
}

export function isFinished(history: readonly CodeLockGuess[], config: CodeLockConfig): boolean {
  return isSolved(history) || history.length >= config.maxGuesses;
}

/** Valida y registra un intento. Lanza si no procede (el DO lo convertirá en 400). */
export function recordGuess(
  puzzle: CodeLockPuzzle,
  history: readonly CodeLockGuess[],
  guess: readonly number[],
  config: CodeLockConfig,
): CodeLockGuess[] {
  if (isFinished(history, config)) throw new Error("CODELOCK-01: la combinación ya está cerrada");
  if (guess.length !== config.length) throw new Error("CODELOCK-02: longitud incorrecta");
  if (guess.some((s) => !Number.isInteger(s) || s < 0 || s >= config.symbols)) {
    throw new Error("CODELOCK-03: símbolo fuera de rango");
  }
  return [...history, { guess: [...guess], marks: scoreGuess(puzzle.code, guess) }];
}

// ----------------------------------------------------------------------------
// Puntuación y enganches (mismo shape que gradeRecon)
// ----------------------------------------------------------------------------

/** Aciertos equivalentes (= papeletas) de un historial: 0 si no se resolvió. */
export function codeLockHits(history: readonly CodeLockGuess[], config: CodeLockConfig): number {
  const solvedAt = history.findIndex(isSolvedGuess);
  if (solvedAt < 0) return 0;
  return config.scoreByGuesses[solvedAt + 1] ?? 0;
}

/**
 * Corrige La Combinación de la sala: aciertos por jugador, `reconTeamScore` (aciertos/total) y
 * papeletas de coartada (= aciertos). Quien no jugó cuenta como no resuelta.
 */
export function gradeCodeLock(
  puzzleByPlayer: Record<string, CodeLockPuzzle>,
  historyByPlayer: Record<string, readonly CodeLockGuess[]>,
  config: CodeLockConfig,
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
  for (const playerId of Object.keys(puzzleByPlayer)) {
    const hits = codeLockHits(historyByPlayer[playerId] ?? [], config);
    reconMeritByPlayer[playerId] = { hits, asked: config.asked };
    alibiTicketsByPlayer[playerId] = hits;
    if (hits > 0) alibiEligibleIds.push(playerId);
    totalHits += hits;
    totalAsked += config.asked;
  }
  const reconTeamScore = totalAsked === 0 ? 0 : totalHits / totalAsked;
  return { reconMeritByPlayer, reconTeamScore, alibiEligibleIds, alibiTicketsByPlayer };
}

/**
 * Vista del propio jugador. REGLA DE ORO: `code` no se copia a la vista (ni siquiera al terminar).
 * `startedAt` (cuándo abrió el teclado) fija el reloj del servidor; `closed` = cerrada por tiempo.
 */
export function toCodeLockSelfView(
  history: readonly CodeLockGuess[],
  config: CodeLockConfig,
  timing: { startedAt: number | null; closed?: boolean } = { startedAt: null },
): CodeLockSelfView {
  const solved = isSolved(history);
  const finished = isFinished(history, config) || timing.closed === true;
  const view: CodeLockSelfView = {
    length: config.length,
    symbols: config.symbols,
    codeAllowsRepeats: config.codeAllowsRepeats,
    maxGuesses: config.maxGuesses,
    timerSeconds: config.timerSeconds,
    history: history.map((h) => ({ guess: [...h.guess], marks: [...h.marks] })),
    started: timing.startedAt != null,
    deadlineAt: timing.startedAt != null ? timing.startedAt + config.timerSeconds * 1000 : null,
    solved,
    finished,
  };
  if (finished) {
    const hits = codeLockHits(history, config);
    view.result = { hits, asked: config.asked, tickets: hits };
  }
  return view;
}

// ----------------------------------------------------------------------------
// Calibración: jugador lógico (solo para tests y la simulación de la PoC)
// ----------------------------------------------------------------------------

/** Todas las combinaciones posibles de una config. */
export function allCodes(config: CodeLockConfig): number[][] {
  const out: number[][] = [];
  const walk = (prefix: number[]) => {
    if (prefix.length === config.length) {
      out.push(prefix);
      return;
    }
    for (let s = 0; s < config.symbols; s++) {
      if (config.codeAllowsRepeats || !prefix.includes(s)) walk([...prefix, s]);
    }
  };
  walk([]);
  return out;
}

/**
 * Juega como un "humano ideal": cada intento es una combinación compatible con todo el feedback visto,
 * elegida al azar. Fija el SUELO teórico de intentos; una persona real necesitará más. Para en el tope.
 */
export function simulateLogicalPlayer(
  puzzle: CodeLockPuzzle,
  config: CodeLockConfig,
  rng: () => number,
  candidates: readonly number[][] = allCodes(config),
): CodeLockGuess[] {
  let remaining = candidates;
  let history: CodeLockGuess[] = [];
  while (!isFinished(history, config)) {
    const guess = remaining[Math.floor(rng() * remaining.length)] as number[];
    history = recordGuess(puzzle, history, guess, config);
    const marks = scoreGuess(puzzle.code, guess).join();
    remaining = remaining.filter((c) => scoreGuess(c, guess).join() === marks);
  }
  return history;
}
