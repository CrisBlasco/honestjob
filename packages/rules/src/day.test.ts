import { describe, expect, it } from "vitest";
import {
  dawnComplete,
  reckoningComplete,
  recordDawnAck,
  recordVote,
  resolveReckoning,
} from "./day";
import { advanceStep, stepComplete } from "./night";
import { serializeFor } from "./serialize";
import type { HeistState, PlayerState, RoomState } from "./state";

const EMPTY_HEIST: HeistState = {
  seed: 1,
  dossier: {
    pack: "x",
    roleLabel: "d",
    floorLabel: "p",
    heistTarget: "la caja",
    employees: [],
    rooms: [],
  },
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
  tipOffByVulture: {},
  recruitment: null,
  alibiHolderId: null,
  tipOffDetainedId: null,
  tipOffFailedTargetId: null,
  recruitedId: null,
};

const mk = (
  id: string,
  role: "vulture" | "loyal",
  over: Partial<PlayerState> = {},
): PlayerState => ({
  id,
  userId: id,
  nickname: id,
  role,
  isLookout: false,
  status: "alive",
  stashTotal: 0,
  heatTotal: 0,
  ...over,
});

/** Sala en el DÍA con roster {V (buitre), L1, L2, L3 (honrados)} y overrides de paso/día/heist. */
function dayRoom(over?: {
  step?: "amanecer" | "reckoning";
  votes?: Record<string, string>;
  heist?: Partial<HeistState>;
  players?: PlayerState[];
}): RoomState {
  return {
    code: "X",
    hostUserId: "h",
    phase: "day",
    step: over?.step ?? "amanecer",
    round: 2,
    deadline: 1,
    loot: 0,
    seed: 7,
    config: {
      vulturesCount: 1,
      lookoutEnabled: false,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
    },
    players: over?.players ?? [
      mk("V", "vulture"),
      mk("L1", "loyal"),
      mk("L2", "loyal"),
      mk("L3", "loyal"),
    ],
    heist: { ...EMPTY_HEIST, ...over?.heist },
    day: { dawnAckBy: [], votesByVoter: over?.votes ?? {}, expelledId: null },
    meritByPlayer: {},
    recruitmentSpent: false,
    recruitmentHappened: false,
    board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
    chronicle: [],
  };
}

describe("amanecer — reconocer para avanzar", () => {
  it("no está completo hasta que todos los vivos reconocen", () => {
    let s = dayRoom();
    expect(dawnComplete(s)).toBe(false);
    for (const p of s.players) s = recordDawnAck(s, p.id);
    expect(dawnComplete(s)).toBe(true);
  });

  it("rechaza reconocer a un jugador que no está vivo o no existe", () => {
    expect(() => recordDawnAck(dayRoom(), "fantasma")).toThrow();
  });
});

describe("informe del Vigía en el amanecer", () => {
  it("el Vigía ve si su vigilado picoteó (serialize.self.lookoutReport)", () => {
    const players = [
      mk("V", "vulture"),
      mk("W", "loyal", { isLookout: true }),
      mk("L2", "loyal"),
      mk("L3", "loyal"),
    ];
    const s = dayRoom({
      players,
      heist: { watchTargetByLookout: { W: "V" }, cutByVulture: { V: 500 } },
    });
    const report = serializeFor(s, "W").self.lookoutReport;
    expect(report).toEqual({ watchedPlayerId: "V", skimmed: true });
    // Un honrado normal NO recibe informe de Vigía.
    expect(serializeFor(s, "L2").self.lookoutReport).toBeUndefined();
  });

  it("si la partida acabó en la noche, el último amanecer también lleva el informe (FIN-01)", () => {
    const players = [mk("V", "vulture"), mk("W", "loyal", { isLookout: true }), mk("L2", "loyal")];
    const day = dayRoom({
      players,
      heist: { watchTargetByLookout: { W: "V" }, cutByVulture: { V: 0 } },
    });
    const endedAtNight = { ...day, phase: "finished" as const, step: null, endedInNight: true };
    expect(serializeFor(endedAtNight, "W").self.lookoutReport).toEqual({
      watchedPlayerId: "V",
      skimmed: false,
    });
    // Acabada por votación (de día) no hay amanecer que mostrar: sin informe.
    const endedByVote = { ...endedAtNight, endedInNight: false };
    expect(serializeFor(endedByVote, "W").self.lookoutReport).toBeUndefined();
  });
});

describe("ajuste de cuentas — voto y resolución", () => {
  it("el voto es secreto para los demás; cada uno solo ve el suyo", () => {
    const s = recordVote(dayRoom({ step: "reckoning" }), "L1", "V");
    expect(serializeFor(s, "L1").self.myVote).toBe("V");
    expect(serializeFor(s, "L2").self.myVote).toBeNull();
    expect(serializeFor(s, "L1").votes).toEqual([]); // secreto hasta cerrar
  });

  it("rechaza el autovoto (VOTO-01): nadie puede votarse a sí mismo", () => {
    expect(() => recordVote(dayRoom({ step: "reckoning" }), "L1", "L1")).toThrow(/ti mismo/);
  });

  it("no está completo hasta que todos los vivos votan", () => {
    let s = dayRoom({ step: "reckoning" });
    expect(reckoningComplete(s)).toBe(false);
    // Todos votan a alguien ≠ sí mismos (VOTO-01: no se permite el autovoto): los honrados a V, V a L1.
    for (const p of s.players) s = recordVote(s, p.id, p.id === "V" ? "L1" : "V");
    expect(reckoningComplete(s)).toBe(true);
  });

  it("expulsa al más votado y acumula el mérito de voto (acierto si era buitre)", () => {
    const s = dayRoom({ step: "reckoning", votes: { L1: "V", L2: "V", L3: "L1" } });
    const resolved = resolveReckoning(s, 5);
    expect(resolved.day?.expelledId).toBe("V"); // 2 votos a V, 1 a L1
    expect(resolved.players.find((p) => p.id === "V")?.status).toBe("expelled");
    expect(resolved.players.find((p) => p.id === "V")?.fallenRound).toBe(s.round);
    // L1 y L2 votaron al buitre → acierto; L3 votó a un honrado → no.
    expect(resolved.meritByPlayer.L1?.voteHits).toBe(1);
    expect(resolved.meritByPlayer.L3?.voteHits).toBe(0);
    expect(resolved.meritByPlayer.L3?.voteCount).toBe(1);
  });

  it("sin votos, igualmente cae alguien (el ajuste nunca se bloquea)", () => {
    const resolved = resolveReckoning(dayRoom({ step: "reckoning", votes: {} }), 3);
    expect(resolved.day?.expelledId).not.toBeNull();
    expect(resolved.players.some((p) => p.status === "expelled")).toBe(true);
  });

  it("REVEAL-04 · recuerda la expulsión y serialize expone el bando del expulsado", () => {
    const resolved = resolveReckoning(
      dayRoom({ step: "reckoning", votes: { L1: "V", L2: "V", L3: "V" } }),
      5,
    );
    expect(resolved.lastExpulsion).toEqual({ round: 2, playerId: "V" });
    expect(serializeFor(resolved, "L1").lastExpulsion).toEqual({
      playerId: "V",
      role: "vulture",
      round: 2,
    });
  });
});

describe("VOTO-02 — contador de votos en la vista (sin revelar a quién)", () => {
  it("expone votesCast/voterCount; cuenta solo a los vivos y no destapa objetivos", () => {
    const s = dayRoom({ step: "reckoning", votes: { L1: "V", L2: "V" } });
    const view = serializeFor(s, "L3");
    expect(view.reckoning).toEqual({ votesCast: 2, voterCount: 4 }); // 4 vivos, 2 han votado
    expect(view.votes).toEqual([]); // a quién sigue secreto hasta cerrar
  });

  it("no hay contador el día sin ajuste (el confidente ya cazó a un buitre)", () => {
    const s = dayRoom({ heist: { informantCaughtId: "V" } });
    expect(serializeFor(s, "L1").reckoning).toBeUndefined();
  });
});

describe("la caza del confidente sustituye al ajuste", () => {
  it("si el confidente cazó esta ronda, del amanecer se salta directo a la noche siguiente", () => {
    const players = [
      mk("V", "vulture", { status: "detained" }),
      mk("L1", "loyal"),
      mk("L2", "loyal"),
      mk("L3", "loyal"),
    ];
    let s = dayRoom({ players, heist: { informantCaughtId: "V" } });
    for (const p of s.players.filter((p) => p.status === "alive")) s = recordDawnAck(s, p.id);
    expect(stepComplete(s)).toBe(true);
    s = advanceStep(s, 2000, 9); // amanecer + hubo caza → salta el reckoning
    expect(s.phase).toBe("night"); // NO pasa por el ajuste
    expect(s.step).toBe("recon");
  });
});
