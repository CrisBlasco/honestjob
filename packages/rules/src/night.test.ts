import { describe, expect, it } from "vitest";
import { LOOT_PER_ALIVE_PLAYER, RECON_LOOT_FRACTION } from "./dials";
import { lootPerRound, roundLoot } from "./loot";
import { addPlayer, advance, createRoom, startGame } from "./machine";
import {
  advanceNightStep,
  openRecon,
  recordCut,
  recordRecon,
  recordWatchTarget,
  resolveInformant,
  resolveRecon,
  resolveVault,
  stepComplete,
} from "./night";
import { assignRoles } from "./roles";
import { serializeFor } from "./serialize";
import type { PlayerState, RoomState } from "./state";

function nightRoom(n: number, lookout = false): RoomState {
  let s = createRoom({
    code: "ABCD",
    hostUserId: "u0",
    config: {
      vulturesCount: 0,
      lookoutEnabled: lookout,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
    },
  });
  for (let i = 0; i < n; i++) s = addPlayer(s, { id: `p${i}`, userId: `u${i}`, nickname: `n${i}` });
  s = advance(assignRoles(startGame(s), { seed: 42 }), 1000);
  return openRecon(s, 7);
}

const aliveVultures = (s: RoomState) =>
  s.players.filter((p) => p.role === "vulture" && p.status === "alive");

function answersFor(state: RoomState, playerId: string) {
  const qs = state.heist?.questionsByPlayer[playerId] ?? [];
  return qs.map((q) => ({ questionId: q.id, optionIndex: 0 }));
}

function submitAll(state: RoomState): RoomState {
  let s = state;
  for (const p of s.players) s = recordRecon(s, p.id, answersFor(s, p.id));
  return s;
}

/** Imita al DO: resuelve en bucle los pasos de noche que estén completos. */
function drive(state: RoomState): RoomState {
  let s = state;
  let guard = 0;
  while (s.phase === "night" && stepComplete(s) && guard++ < 20) s = advanceNightStep(s, 2000);
  return s;
}

describe("openRecon — abre la noche en el paso recon con dossier", () => {
  const s = nightRoom(5);
  it("deja la sala en night/recon con un golpe en curso sin resolver", () => {
    expect(s.phase).toBe("night");
    expect(s.step).toBe("recon");
    expect(s.heist?.reconTeamScore).toBeNull();
  });
});

describe("recordRecon / stepComplete (recon)", () => {
  it("el paso recon no está completo hasta que todos los vivos envían", () => {
    let s = nightRoom(5);
    expect(stepComplete(s)).toBe(false);
    s = recordRecon(s, "p0", answersFor(s, "p0"));
    expect(s.heist?.reconSubmitted).toContain("p0");
    expect(stepComplete(s)).toBe(false);
    s = submitAll(s);
    expect(stepComplete(s)).toBe(true);
  });

  it("rechaza registrar recon fuera de la noche y a un jugador que no está", () => {
    const lobby = createRoom({
      code: "ABCD",
      hostUserId: "u0",
      config: {
        vulturesCount: 0,
        lookoutEnabled: false,
        crewsEnabled: false,
        phaseDurationMinutes: 60,
      },
    });
    expect(() => recordRecon(lobby, "p0", [])).toThrow();
    expect(() => recordRecon(nightRoom(5), "fantasma", [])).toThrow();
  });
});

describe("recordWatchTarget — solo el Vigía", () => {
  it("un no-Vigía no puede vigilar; el Vigía vivo fija su objetivo", () => {
    const s5 = nightRoom(5);
    const notLookout = s5.players.find((p) => !p.isLookout)?.id as string;
    expect(() => recordWatchTarget(s5, notLookout, "p0")).toThrow();

    const s8 = nightRoom(8, true);
    const lookout = s8.players.find((p) => p.isLookout)?.id as string;
    expect(recordWatchTarget(s8, lookout, "p0").heist?.watchTargetByLookout[lookout]).toBe("p0");
  });
});

describe("resolveRecon → vault", () => {
  it("corrige el recon y pasa a vault con resultados coherentes", () => {
    const s = resolveRecon(submitAll(nightRoom(5)));
    expect(s.step).toBe("vault");
    expect(s.heist?.reconTeamScore).toBeGreaterThanOrEqual(0);
    expect(s.heist?.reconTeamScore).toBeLessThanOrEqual(1);
    expect(typeof s.heist?.vaultBlind).toBe("boolean");
  });
});

describe("recordCut / resolveVault — la bóveda económica", () => {
  /** Lleva la sala hasta el paso `vault` (recon resuelto). */
  function atVault(n = 5): RoomState {
    return drive(submitAll(nightRoom(n)));
  }

  it("el paso vault se completa cuando todos los buitres vivos fijan su tajada", () => {
    let s = atVault();
    expect(s.step).toBe("vault");
    expect(stepComplete(s)).toBe(false); // ningún buitre ha decidido aún
    for (const v of aliveVultures(s)) s = recordCut(s, v.id, 0);
    expect(stepComplete(s)).toBe(true);
  });

  it("un no-buitre no puede picotear; la tajada se acota a [0, cutMax]", () => {
    const s = atVault();
    const loyal = s.players.find((p) => p.role === "loyal")?.id as string;
    expect(() => recordCut(s, loyal, 100)).toThrow();
    const v = aliveVultures(s)[0]?.id as string;
    expect(recordCut(s, v, 999_999).heist?.cutByVulture[v]).toBe(LOOT_PER_ALIVE_PLAYER); // tope
    expect(recordCut(s, v, -50).heist?.cutByVulture[v]).toBe(0); // suelo
  });

  it("resolveVault: déficit = tajada, alijo y calor suben, y el botín añade botín_ronda − déficit", () => {
    let s = atVault();
    const v = aliveVultures(s)[0] as { id: string };
    const cut = 1200;
    s = recordCut(s, v.id, cut);
    const r = s.heist?.reconTeamScore as number;
    const resolved = resolveVault(s);

    expect(resolved.step).toBe("conclave");
    expect(resolved.heist?.skimmedTotal).toBe(cut);
    const vultureAfter = resolved.players.find((p) => p.id === v.id);
    expect(vultureAfter?.stashTotal).toBe(cut); // alijo (no decae)
    expect(vultureAfter?.heatTotal).toBe(cut); // calor sube con la tajada

    const take = roundLoot(lootPerRound(LOOT_PER_ALIVE_PLAYER, 5), r, RECON_LOOT_FRACTION);
    expect(resolved.loot).toBe(Math.max(0, Math.round(take - cut)));
  });

  it("agazaparse (tajada 0) enfría el calor un 50 %", () => {
    let s = atVault();
    const v = aliveVultures(s)[0] as { id: string };
    // Semilla de calor previo para ver el enfriamiento.
    s = { ...s, players: s.players.map((p) => (p.id === v.id ? { ...p, heatTotal: 4000 } : p)) };
    s = recordCut(s, v.id, 0);
    const resolved = resolveVault(s);
    expect(resolved.players.find((p) => p.id === v.id)?.heatTotal).toBe(2000);
  });

  it("drive completo: recon→vault→conclave→día cuando todos actúan", () => {
    let s = drive(submitAll(nightRoom(5))); // → vault
    expect(s.step).toBe("vault");
    for (const v of aliveVultures(s)) s = recordCut(s, v.id, 500);
    s = drive(s); // vault completo → resolveVault → conclave → día
    expect(s.phase).toBe("day");
    expect(s.step).toBe("amanecer");
  });
});

describe("resolveInformant — la tirada del confidente", () => {
  /** Sala en el paso `conclave` (post-bóveda) con buitres de calor dado + un honrado. */
  function informantRoom(
    vultures: Array<{ id: string; heat: number; stash?: number }>,
    seed = 123,
  ): RoomState {
    const players: PlayerState[] = [
      ...vultures.map((v) => ({
        id: v.id,
        userId: v.id,
        nickname: v.id,
        role: "vulture" as const,
        isLookout: false,
        status: "alive" as const,
        stashTotal: v.stash ?? 0,
        heatTotal: v.heat,
      })),
      {
        id: "L",
        userId: "L",
        nickname: "L",
        role: "loyal",
        isLookout: false,
        status: "alive",
        stashTotal: 0,
        heatTotal: 0,
      },
    ];
    return {
      code: "X",
      hostUserId: "h",
      phase: "night",
      step: "conclave",
      round: 1,
      deadline: 1,
      loot: 0,
      seed: 1,
      config: {
        vulturesCount: vultures.length,
        lookoutEnabled: false,
        crewsEnabled: false,
        phaseDurationMinutes: 60,
      },
      players,
      heist: {
        seed,
        dossier: { pack: "x", roleLabel: "d", floorLabel: "p", employees: [], rooms: [] },
        questionsByPlayer: {},
        reconAnswers: {},
        reconSubmitted: [],
        watchTargetByLookout: {},
        reconTeamScore: 0.5,
        vaultBlind: false,
        reconMeritByPlayer: {},
        alibiEligibleIds: [],
        cutByVulture: {},
        skimmedTotal: 0,
        informantCaughtId: null,
        informantWarnedIds: [],
      },
    };
  }

  it("con calor 0 no delata a nadie", () => {
    const r = resolveInformant(informantRoom([{ id: "v1", heat: 0 }]));
    expect(r.heist?.informantCaughtId).toBeNull();
    expect(r.players.find((p) => p.id === "v1")?.status).toBe("alive");
  });

  it("con el calor al tope caza y confisca la mitad del alijo", () => {
    const r = resolveInformant(informantRoom([{ id: "v1", heat: 20_000, stash: 4_000 }]));
    expect(r.heist?.informantCaughtId).toBe("v1");
    const caught = r.players.find((p) => p.id === "v1");
    expect(caught?.status).toBe("detained");
    expect(caught?.stashTotal).toBe(2_000); // confisca f = 50 %
  });

  it("máximo 1 cazado por ronda; los demás que saltan la tirada reciben aviso", () => {
    const r = resolveInformant(
      informantRoom([
        { id: "v1", heat: 20_000 },
        { id: "v2", heat: 20_000 },
      ]),
    );
    expect(r.players.filter((p) => p.status === "detained")).toHaveLength(1);
    expect(r.heist?.informantWarnedIds).toHaveLength(1);
    expect(r.heist?.informantWarnedIds[0]).not.toBe(r.heist?.informantCaughtId);
  });

  it("es determinista (misma semilla → mismo resultado)", () => {
    const s = informantRoom([{ id: "v1", heat: 6_000 }], 999);
    expect(resolveInformant(s)).toEqual(resolveInformant(s));
  });

  it("el buitre avisado lo ve en su vista (self.informantWarned)", () => {
    const r = resolveInformant(
      informantRoom([
        { id: "v1", heat: 20_000 },
        { id: "v2", heat: 20_000 },
      ]),
    );
    const warnedId = r.heist?.informantWarnedIds[0] as string;
    expect(serializeFor(r, warnedId).self.informantWarned).toBe(true);
  });
});

describe("serializeFor durante el recon — NO filtra la verdad", () => {
  const s = nightRoom(5);
  const view = serializeFor(s, "p0");

  it("entrega al jugador su tanda, solo con id/text/options", () => {
    expect(view.self.recon?.questions.length).toBe(5);
    for (const q of view.self.recon?.questions ?? []) {
      expect(Object.keys(q).sort()).toEqual(["id", "options", "text"]);
    }
  });

  it("la vista serializada no contiene correctIndex ni el flag especial", () => {
    const json = JSON.stringify(view);
    expect(json).not.toContain("correctIndex");
    expect(json).not.toContain("especial");
  });
});
