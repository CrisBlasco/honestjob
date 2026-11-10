import type { CodeLockGuess } from "@repo/contract";
import { describe, expect, it } from "vitest";
import { alibiTicketsFromMerit, drawAlibi } from "./alibi";
import {
  CODE_LOCK_CONFIG,
  type CodeLockPuzzle,
  allCodes,
  codeLockHits,
  generateCodeLock,
  gradeCodeLock,
  recordGuess,
  scoreGuess,
  simulateLogicalPlayer,
  toCodeLockSelfView,
} from "./codeLock";
import { createRng } from "./roles";

const config = CODE_LOCK_CONFIG;
const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}` }));

/** Juega hasta resolver con `guesses` (sin validar la lógica): historial resuelto en N intentos. */
function solvedIn(puzzle: CodeLockPuzzle, n: number): CodeLockGuess[] {
  const wrong = allCodes(config).filter((c) => c.join() !== puzzle.code.join());
  let history: CodeLockGuess[] = [];
  for (let i = 0; i < n - 1; i++)
    history = recordGuess(puzzle, history, wrong[i] as number[], config);
  return recordGuess(puzzle, history, puzzle.code, config);
}

describe("generateCodeLock — reproducible y bien formado", () => {
  it("misma semilla → mismas combinaciones", () => {
    const a = generateCodeLock({ config, players: players(6), seed: 42 });
    const b = generateCodeLock({ config, players: players(6), seed: 42 });
    expect(a).toEqual(b);
  });

  it("una combinación por jugador, válida para la config", () => {
    const { puzzleByPlayer } = generateCodeLock({ config, players: players(8), seed: 7 });
    expect(Object.keys(puzzleByPlayer)).toHaveLength(8);
    for (const { code } of Object.values(puzzleByPlayer)) {
      expect(code).toHaveLength(config.length);
      expect(new Set(code).size).toBe(config.length); // sin repetición por defecto
      for (const s of code) expect(s >= 0 && s < config.symbols).toBe(true);
    }
    // Anti-copia: no todos comparten combinación.
    const distinct = new Set(Object.values(puzzleByPlayer).map((p) => p.code.join()));
    expect(distinct.size).toBeGreaterThan(1);
  });

  it("con repetición también genera combinaciones en rango", () => {
    const cfg = { ...config, codeAllowsRepeats: true };
    const { puzzleByPlayer } = generateCodeLock({ config: cfg, players: players(20), seed: 3 });
    for (const { code } of Object.values(puzzleByPlayer)) {
      for (const s of code) expect(s >= 0 && s < cfg.symbols).toBe(true);
    }
  });

  it("rechaza una config imposible sin repetición", () => {
    expect(() =>
      generateCodeLock({ config: { ...config, length: 11 }, players: players(1), seed: 1 }),
    ).toThrow("CODELOCK-CONFIG");
  });
});

describe("scoreGuess — feedback POR POSICIÓN", () => {
  const E = "exact";
  const P = "present";
  const A = "absent";
  it.each([
    [
      [1, 2, 3, 4],
      [1, 2, 3, 4],
      [E, E, E, E],
    ],
    [
      [1, 2, 3, 4],
      [4, 3, 2, 1],
      [P, P, P, P],
    ],
    [
      [1, 2, 3, 4],
      [1, 3, 5, 6],
      [E, P, A, A],
    ],
    [
      [1, 2, 3, 4],
      [5, 6, 5, 6],
      [A, A, A, A],
    ],
    // El caso que confundía con los totales: cada dígito repetido se marca en su posición.
    [
      [5, 1, 2, 3],
      [5, 5, 4, 5],
      [E, P, A, P],
    ],
    [
      [5, 4, 1, 2],
      [5, 5, 4, 5],
      [E, P, P, P],
    ],
    [
      [5, 1, 4, 2],
      [5, 5, 4, 5],
      [E, P, E, P],
    ],
    [
      [1, 2, 3, 4],
      [1, 1, 1, 1],
      [E, P, P, P],
    ],
  ])("código %j, intento %j → %j", (code, guess, marks) => {
    expect(scoreGuess(code, guess)).toEqual(marks);
  });
});

describe("recordGuess — validaciones", () => {
  const puzzle: CodeLockPuzzle = { code: [1, 2, 3, 4] };

  it("registra el intento con su feedback", () => {
    const h = recordGuess(puzzle, [], [1, 3, 5, 6], config);
    expect(h).toEqual([{ guess: [1, 3, 5, 6], marks: ["exact", "present", "absent", "absent"] }]);
  });

  it("rechaza longitud y rango", () => {
    expect(() => recordGuess(puzzle, [], [1, 2, 3], config)).toThrow("CODELOCK-02");
    expect(() => recordGuess(puzzle, [], [1, 2, 3, 10], config)).toThrow("CODELOCK-03");
    expect(() => recordGuess(puzzle, [], [-1, 2, 3, 4], config)).toThrow("CODELOCK-03");
    expect(recordGuess(puzzle, [], [0, 9, 3, 4], config)).toHaveLength(1); // 0 y 9 son válidos
  });

  it("los intentos pueden repetir dígitos aunque la combinación no los repita", () => {
    expect(recordGuess(puzzle, [], [1, 1, 2, 2], config)).toEqual([
      { guess: [1, 1, 2, 2], marks: ["exact", "present", "present", "present"] },
    ]);
  });

  it("cierra al resolver y al agotar intentos", () => {
    const solved = recordGuess(puzzle, [], [1, 2, 3, 4], config);
    expect(() => recordGuess(puzzle, solved, [4, 3, 2, 1], config)).toThrow("CODELOCK-01");
    let h: CodeLockGuess[] = [];
    for (let i = 0; i < config.maxGuesses; i++) h = recordGuess(puzzle, h, [4, 3, 2, 1], config);
    expect(() => recordGuess(puzzle, h, [1, 2, 3, 4], config)).toThrow("CODELOCK-01");
  });
});

describe("gradeCodeLock — aciertos y papeletas (mismo shape que gradeRecon)", () => {
  it.each([
    [1, 5],
    [4, 5],
    [5, 4],
    [6, 3],
    [7, 2],
    [8, 1],
  ])("resuelto en %i intentos → %i aciertos/papeletas", (n, hits) => {
    const puzzle: CodeLockPuzzle = { code: [1, 2, 3, 4] };
    expect(codeLockHits(solvedIn(puzzle, n), config)).toBe(hits);
  });

  it("sin resolver o sin jugar → 0; agrega el reconTeamScore de la sala", () => {
    const puzzleByPlayer: Record<string, CodeLockPuzzle> = {
      a: { code: [1, 2, 3, 4] },
      b: { code: [1, 2, 3, 4] },
      c: { code: [1, 2, 3, 4] },
    };
    let failed: CodeLockGuess[] = [];
    for (let i = 0; i < config.maxGuesses; i++) {
      failed = recordGuess(puzzleByPlayer.b as CodeLockPuzzle, failed, [4, 3, 2, 1], config);
    }
    const out = gradeCodeLock(
      puzzleByPlayer,
      { a: solvedIn(puzzleByPlayer.a as CodeLockPuzzle, 6), b: failed },
      config,
    );
    expect(out.reconMeritByPlayer).toEqual({
      a: { hits: 3, asked: 5 },
      b: { hits: 0, asked: 5 },
      c: { hits: 0, asked: 5 },
    });
    expect(out.alibiTicketsByPlayer).toEqual({ a: 3, b: 0, c: 0 });
    expect(out.alibiEligibleIds).toEqual(["a"]);
    expect(out.reconTeamScore).toBeCloseTo(3 / 15);
  });
});

describe("toCodeLockSelfView — filtrado de secretos", () => {
  const puzzle: CodeLockPuzzle = { code: [6, 5, 4, 3] };

  it("nunca incluye la combinación (ni en curso ni al terminar)", () => {
    const inProgress = toCodeLockSelfView(recordGuess(puzzle, [], [1, 2, 3, 4], config), config);
    expect(inProgress.finished).toBe(false);
    expect(inProgress.result).toBeUndefined();
    expect(JSON.stringify(inProgress)).not.toContain('"code"');
    expect(JSON.stringify(inProgress)).not.toContain("6,5,4,3");

    const done = toCodeLockSelfView(solvedIn(puzzle, 5), config);
    expect(done).toMatchObject({ solved: true, finished: true, result: { hits: 4, tickets: 4 } });
    expect(JSON.stringify(done)).not.toContain('"code"');
  });
});

describe("drawAlibi — sorteo ponderado por papeletas", () => {
  it("sin papeletas → nadie; 0 papeletas nunca gana", () => {
    expect(drawAlibi({}, createRng(1))).toBeNull();
    expect(drawAlibi({ a: 0, b: 0 }, createRng(1))).toBeNull();
    for (let seed = 0; seed < 200; seed++) {
      expect(drawAlibi({ a: 0, b: 2 }, createRng(seed))).toBe("b");
    }
  });

  it("reproducible por semilla e independiente del orden de inserción", () => {
    expect(drawAlibi({ a: 1, b: 3, c: 5 }, createRng(9))).toBe(
      drawAlibi({ c: 5, a: 1, b: 3 }, createRng(9)),
    );
  });

  it("frecuencias proporcionales a las papeletas", () => {
    const wins: Record<string, number> = { a: 0, b: 0, c: 0 };
    const rng = createRng(123);
    const draws = 20_000;
    for (let i = 0; i < draws; i++) {
      const w = drawAlibi({ a: 1, b: 2, c: 5 }, rng) as string;
      wins[w] = (wins[w] ?? 0) + 1;
    }
    expect((wins.a ?? 0) / draws).toBeCloseTo(1 / 8, 1);
    expect((wins.b ?? 0) / draws).toBeCloseTo(2 / 8, 1);
    expect((wins.c ?? 0) / draws).toBeCloseTo(5 / 8, 1);
  });

  it("alibiTicketsFromMerit: una papeleta por acierto (vale para la trivia)", () => {
    expect(alibiTicketsFromMerit({ a: { hits: 4, asked: 5 }, b: { hits: 0, asked: 5 } })).toEqual({
      a: 4,
      b: 0,
    });
  });
});

// Simulación (Recon §10): con feedback por posición y 4 de 10, el jugador lógico tiene mediana 4.
const MEDIAN_MIN = 3;
const MEDIAN_MAX = 5;

describe("calibración — jugador lógico (base de la tabla de intentos)", () => {
  // Solver "humano ideal": siempre prueba una combinación compatible con todo el feedback visto.
  // Una persona real necesitará más; esto fija el SUELO teórico (Recon-El-Plano-Generacion §10).
  it("config por defecto: mediana entre MEDIAN_MIN y MEDIAN_MAX, casi siempre dentro del tope", () => {
    const codes = allCodes(config);
    const rng = createRng(2026);
    const counts: number[] = [];
    let unsolved = 0;
    for (let game = 0; game < 300; game++) {
      const puzzle = { code: codes[Math.floor(rng() * codes.length)] as number[] };
      const history = simulateLogicalPlayer(puzzle, config, rng, codes);
      if (codeLockHits(history, config) === 0) unsolved++;
      counts.push(history.length);
    }
    counts.sort((a, b) => a - b);
    const median = counts[Math.floor(counts.length / 2)] as number;
    expect(median).toBeGreaterThanOrEqual(MEDIAN_MIN);
    expect(median).toBeLessThanOrEqual(MEDIAN_MAX);
    expect(unsolved / counts.length).toBeLessThan(0.05);
  });
});
