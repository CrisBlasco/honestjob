import { describe, expect, it } from "vitest";
import { informantProbability, lootPerRound, roundLoot } from "./index";

describe("lootPerRound", () => {
  it("multiplica la pasta por jugador y noche por los jugadores vivos", () => {
    expect(lootPerRound(10_000, 8)).toBe(80_000);
  });

  it("es 0 si no queda nadie vivo", () => {
    expect(lootPerRound(10_000, 0)).toBe(0);
  });
});

describe("roundLoot — el recon completa el quinto del botín", () => {
  const V = 50_000;
  const rho = 0.2;

  it("con recon perfecto (R=1) se cobra el potencial entero", () => {
    expect(roundLoot(V, 1, rho)).toBe(V);
  });

  it("con recon nulo (R=0) solo se asegura (1−ρ)·V", () => {
    expect(roundLoot(V, 0, rho)).toBe(0.8 * V);
  });

  it("es lineal en R (a medio camino, el punto medio)", () => {
    expect(roundLoot(V, 0.5, rho)).toBe(0.9 * V);
  });
});

describe("informantProbability — curva del confidente c(s)=s/(w·W+f·s)", () => {
  const w = 0.5;
  const W = 10_000;
  const f = 0.5;

  it("sin calor, nadie te delata", () => {
    expect(informantProbability(0, w, W, f)).toBe(0);
  });

  it("crece con el calor y en el tope (s=W) ronda el 100 %", () => {
    const low = informantProbability(1_000, w, W, f);
    const mid = informantProbability(5_000, w, W, f);
    const top = informantProbability(10_000, w, W, f);
    expect(low).toBeGreaterThan(0);
    expect(mid).toBeGreaterThan(low);
    expect(top).toBeGreaterThan(mid);
    expect(low).toBeCloseTo(1_000 / 5_500, 5); // s/(5000+0.5s)
    expect(top).toBeCloseTo(1, 5);
  });
});
