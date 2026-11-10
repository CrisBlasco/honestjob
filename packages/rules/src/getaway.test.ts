import type { GetawayInput, GetawayTrack } from "@repo/contract";
import { describe, expect, it } from "vitest";
import {
  AVERAGE_DRIVER,
  FAST_DRIVER,
  GETAWAY_CONFIG,
  distanceAt,
  generateGetaway,
  generateGetawayTrack,
  gradeGetaway,
  laneAt,
  runGetaway,
  simulateDriver,
  speedAt,
  timeAtDistance,
  toGetawaySelfView,
  validateGetawayInputs,
} from "./getaway";
import { createRng } from "./roles";

const track = (seed = 1) => generateGetawayTrack(GETAWAY_CONFIG, createRng(seed));

/** Pista a mano: 3 carriles, velocidad constante 100 u/s (1 u = 10 ms). */
function flatTrack(rows: GetawayTrack["rows"], checkpoints: number[]): GetawayTrack {
  return {
    lanes: 3,
    startLane: 1,
    viewDistance: 100,
    startSpeed: 100,
    maxSpeed: 100,
    acceleration: 0,
    rows,
    checkpoints,
  };
}

describe("cinemática", () => {
  it("acelera hasta el tope y luego no acelera más", () => {
    const t = track();
    expect(speedAt(t, 0)).toBeCloseTo(t.startSpeed);
    expect(speedAt(t, GETAWAY_CONFIG.rampSeconds * 1000)).toBeCloseTo(t.maxSpeed);
    expect(speedAt(t, 60_000)).toBe(t.maxSpeed);
  });

  it("el tope respeta el aviso mínimo: nada llega antes de MIN_PREVIEW desde que asoma", () => {
    const t = track();
    expect((t.viewDistance / t.maxSpeed) * 1000).toBeCloseTo(GETAWAY_CONFIG.minPreviewMs);
  });

  it("timeAtDistance es la inversa de distanceAt (antes y después del tope)", () => {
    const t = track();
    for (const ms of [0, 500, 7_000, 24_000, 33_333]) {
      expect(timeAtDistance(t, distanceAt(t, ms))).toBeCloseTo(ms, 3);
    }
  });
});

describe("generación", () => {
  it("misma semilla → misma pista; jugadores distintos → pistas distintas", () => {
    const players = [{ id: "a" }, { id: "b" }];
    const one = generateGetaway({ config: GETAWAY_CONFIG, players, seed: 7 });
    const two = generateGetaway({ config: GETAWAY_CONFIG, players, seed: 7 });
    expect(one).toEqual(two);
    expect(one.trackByPlayer.a?.rows).not.toEqual(one.trackByPlayer.b?.rows);
  });

  it("nunca corta todos los carriles y tiene 5 controles en orden", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const t = track(seed);
      expect(t.checkpoints).toHaveLength(5);
      expect([...t.checkpoints].sort((a, b) => a - b)).toEqual(t.checkpoints);
      for (const row of t.rows) {
        expect(row.blocked.length).toBeGreaterThan(0);
        expect(row.blocked.length).toBeLessThan(t.lanes);
      }
    }
  });

  it("siempre tiene solución con reflejos humanos rápidos (sin despistes)", () => {
    for (let seed = 1; seed <= 500; seed++) {
      const t = track(seed);
      const inputs = simulateDriver(t, FAST_DRIVER, createRng(seed));
      expect(runGetaway(t, inputs).checkpoints).toBe(5);
    }
  });
});

describe("runGetaway", () => {
  // Filas a 1 s (carril 1 cortado) y 2 s (carriles 0 y 1 cortados); controles a 0,5 · 1,5 · 2,5 s.
  const t = flatTrack(
    [
      { at: 100, blocked: [1] },
      { at: 200, blocked: [0, 1] },
    ],
    [50, 150, 250],
  );

  it("sin tocar nada choca en la primera fila y se queda con los controles previos", () => {
    expect(runGetaway(t, [])).toEqual({
      checkpoints: 1,
      crashedAtMs: 1000,
      crashedRow: 0,
      endMs: 1000,
    });
  });

  it("esquivando todo llega a la meta con todos los controles", () => {
    const inputs: GetawayInput[] = [{ t: 500, dir: 1 }];
    const out = runGetaway(t, inputs);
    expect(out.checkpoints).toBe(3);
    expect(out.crashedAtMs).toBeNull();
    expect(out.endMs).toBeCloseTo(2500);
  });

  it("un toque tarde (después de pasar la fila) no salva", () => {
    expect(runGetaway(t, [{ t: 1001, dir: 1 }]).crashedRow).toBe(0);
  });

  it("los carriles no se salen de la carretera", () => {
    const inputs: GetawayInput[] = [
      { t: 10, dir: 1 },
      { t: 20, dir: 1 },
      { t: 30, dir: 1 },
    ];
    expect(laneAt(t, inputs, 100)).toBe(2);
  });
});

describe("validateGetawayInputs", () => {
  it("rechaza toques inválidos, desordenados, de más o fuera de tiempo", () => {
    expect(() => validateGetawayInputs([{ t: -1, dir: 1 }], GETAWAY_CONFIG)).toThrow(/GETAWAY-02/);
    expect(() => validateGetawayInputs([{ t: 5, dir: 2 as unknown as 1 }], GETAWAY_CONFIG)).toThrow(
      /GETAWAY-02/,
    );
    expect(() =>
      validateGetawayInputs(
        [
          { t: 50, dir: 1 },
          { t: 10, dir: -1 },
        ],
        GETAWAY_CONFIG,
      ),
    ).toThrow(/GETAWAY-03/);
    const many = Array.from({ length: GETAWAY_CONFIG.maxInputs + 1 }, (_, i) => ({
      t: i,
      dir: 1 as const,
    }));
    expect(() => validateGetawayInputs(many, GETAWAY_CONFIG)).toThrow(/GETAWAY-01/);
    expect(() => validateGetawayInputs([{ t: 9_000, dir: 1 }], GETAWAY_CONFIG, 5_000)).toThrow(
      /GETAWAY-04/,
    );
    expect(() => validateGetawayInputs([{ t: 10, dir: -1 }], GETAWAY_CONFIG, 5_000)).not.toThrow();
  });
});

describe("gradeGetaway y vista", () => {
  it("aciertos = controles, papeletas = aciertos, quien no corre cuenta 0", () => {
    const t = flatTrack([{ at: 100, blocked: [1] }], [50, 150, 200, 250, 300]);
    const graded = gradeGetaway({ a: t, b: t, c: t }, { a: [{ t: 10, dir: -1 }], b: [] });
    expect(graded.reconMeritByPlayer).toEqual({
      a: { hits: 5, asked: 5 },
      b: { hits: 1, asked: 5 },
      c: { hits: 0, asked: 5 },
    });
    expect(graded.alibiTicketsByPlayer).toEqual({ a: 5, b: 1, c: 0 });
    expect(graded.alibiEligibleIds).toEqual(["a", "b"]);
    expect(graded.reconTeamScore).toBeCloseTo(6 / 15);
  });

  it("la vista lleva la pista y, al terminar, el resultado", () => {
    const t = track();
    expect(toGetawaySelfView(t, undefined).finished).toBe(false);
    const done = toGetawaySelfView(t, [], { startedAt: 1 });
    expect(done.finished).toBe(true);
    expect(done.result?.asked).toBe(5);
  });
});

describe("calibración (conductor medio)", () => {
  it("una persona normal suele pasar varios controles pero no siempre todos", () => {
    const counts = [0, 0, 0, 0, 0, 0];
    const trials = 1000;
    for (let seed = 1; seed <= trials; seed++) {
      const t = track(seed);
      const reached = runGetaway(
        t,
        simulateDriver(t, AVERAGE_DRIVER, createRng(seed * 31)),
      ).checkpoints;
      counts[reached] = (counts[reached] ?? 0) + 1;
    }
    const mean = counts.reduce((sum, n, k) => sum + n * k, 0) / trials;
    const all5 = (counts[5] ?? 0) / trials;
    // Documenta la base (§11): media y % que completa; la ventana fina se calibra en playtest.
    console.info(
      "[getaway] reparto controles 0..5:",
      counts,
      "media",
      mean.toFixed(2),
      "5/5",
      all5,
    );
    // Base 2026-11-10: media ≈ 4,5 y ≈ 73 % completa → ≈ 27 % de fallo honrado (ventana 20–30 %, §9).
    expect(mean).toBeGreaterThan(4);
    expect(all5).toBeGreaterThan(0.6);
    expect(all5).toBeLessThan(0.85);
  });
});
