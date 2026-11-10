import type { GetawayInput } from "@repo/contract";
import { describe, expect, it } from "vitest";
import { GETAWAY_COUNTDOWN_MS, GETAWAY_GRACE_MS } from "./dials";
import { FAST_DRIVER, runGetaway, simulateDriver } from "./getaway";
import { addPlayer, advance, createRoom, startGame } from "./machine";
import { openRecon, recordGetawayFinish, recordGetawayStart, resolveRecon } from "./night";
import { assignRoles, createRng } from "./roles";
import { serializeFor } from "./serialize";
import type { RoomState } from "./state";

function room(n: number): RoomState {
  let s = createRoom({
    code: "ABCD",
    hostUserId: "u0",
    config: {
      vulturesCount: 0,
      lookoutEnabled: false,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
      reconMinigame: "getaway",
    },
  });
  for (let i = 0; i < n; i++) s = addPlayer(s, { id: `p${i}`, userId: `u${i}`, nickname: `n${i}` });
  return openRecon(advance(assignRoles(startGame(s), { seed: 42 }), 1000), 7);
}

const T0 = 10_000;
const trackOf = (s: RoomState, id: string) => s.heist?.getawayByPlayer?.[id];
/** Toques de un buen conductor para la pista de `id` (completa los 5 controles). */
const goodRun = (s: RoomState, id: string): GetawayInput[] => {
  const track = trackOf(s, id);
  if (!track) throw new Error("sin pista");
  return simulateDriver(track, FAST_DRIVER, createRng(1));
};
/** Instante del servidor en que ya ha podido terminar la carrera entera. */
const afterRace = (s: RoomState, id: string) =>
  T0 + GETAWAY_COUNTDOWN_MS + runGetaway(trackOf(s, id) as never, goodRun(s, id)).endMs + 100;

describe("openRecon — noche de La Huida", () => {
  const s = room(5);

  it("una pista por jugador vivo y ninguna tanda de El Plano", () => {
    expect(s.heist?.reconKind).toBe("getaway");
    expect(Object.keys(s.heist?.getawayByPlayer ?? {}).sort()).toEqual([
      "p0",
      "p1",
      "p2",
      "p3",
      "p4",
    ]);
    expect(s.heist?.questionsByPlayer).toEqual({});
    expect(trackOf(s, "p0")?.rows).not.toEqual(trackOf(s, "p1")?.rows);
  });

  it("la vista: mi pista y el objetivo; sin tanda ni Combinación; nada de los demás", () => {
    const view = serializeFor(s, "p0");
    expect(view.self.getaway?.track).toEqual(trackOf(s, "p0"));
    expect(view.self.getaway?.started).toBe(false);
    expect(view.self.getaway?.heistTarget).toBeTruthy();
    expect(view.self.recon).toBeUndefined();
    expect(view.self.codeLock).toBeUndefined();
    expect(JSON.stringify(view)).not.toContain(JSON.stringify(trackOf(s, "p1")?.rows));
  });
});

describe("carrera: arrancar → entregar toques → resultado", () => {
  it("re-simula los toques: buen conductor = 5 controles; el paso se completa con todos", () => {
    let s = room(5);
    s = recordGetawayStart(s, "p0", T0);
    s = recordGetawayStart(s, "p0", T0 + 5_000); // idempotente
    expect(s.heist?.getawayStartedAt?.p0).toBe(T0);
    s = recordGetawayFinish(s, "p0", goodRun(s, "p0"), afterRace(s, "p0"));
    expect(serializeFor(s, "p0").self.getaway?.result).toEqual({ hits: 5, asked: 5, tickets: 5 });
    expect(s.heist?.reconSubmitted).toEqual(["p0"]);

    for (const id of ["p1", "p2", "p3", "p4"]) {
      s = recordGetawayStart(s, id, T0);
      s = recordGetawayFinish(s, id, [], T0 + GETAWAY_COUNTDOWN_MS + 30_000); // sin tocar → choca
    }
    // El recon ya no bloquea (bóveda/conclave de los buitres siguen abiertos).
    expect(s.heist?.reconSubmitted).toHaveLength(5);
    const r = resolveRecon(s);
    expect(r.heist?.reconMeritByPlayer?.p0).toEqual({ hits: 5, asked: 5 });
    expect(r.heist?.reconMeritByPlayer?.p1?.hits).toBeLessThan(5);
  });

  it("rechaza entregar antes de arrancar, dos veces, o una carrera imposible de tan rápida", () => {
    let s = room(5);
    expect(() => recordGetawayFinish(s, "p0", [], T0)).toThrow(/no ha empezado/);
    s = recordGetawayStart(s, "p0", T0);
    // Toque más allá del tiempo transcurrido en el servidor.
    expect(() =>
      recordGetawayFinish(s, "p0", [{ t: 20_000, dir: 1 }], T0 + GETAWAY_COUNTDOWN_MS + 1_000),
    ).toThrow(/GETAWAY-04/);
    // Meta "alcanzada" antes de que dé tiempo a recorrerla.
    expect(() =>
      recordGetawayFinish(
        s,
        "p0",
        goodRun(s, "p0"),
        T0 + GETAWAY_COUNTDOWN_MS + 5_000 - GETAWAY_GRACE_MS,
      ),
    ).toThrow(/GETAWAY-0[45]/);
    s = recordGetawayFinish(s, "p0", goodRun(s, "p0"), afterRace(s, "p0"));
    expect(() => recordGetawayFinish(s, "p0", [], afterRace(s, "p0"))).toThrow(/ya terminó/);
  });

  it("quien no entrega su carrera cuenta 0 al resolver", () => {
    const r = resolveRecon(room(5));
    expect(r.heist?.reconMeritByPlayer?.p0).toEqual({ hits: 0, asked: 5 });
  });
});
