import { describe, expect, it } from "vitest";
import { recordDayOutcome, recordNightOutcome, serializeBoard } from "./board";
import type { HeistState, PlayerState, RoomState } from "./state";

const mk = (
  id: string,
  role: "vulture" | "loyal",
  over: Partial<PlayerState> = {},
): PlayerState => ({
  id,
  userId: id,
  nickname: `nick-${id}`,
  role,
  isLookout: false,
  status: "alive",
  stashTotal: 0,
  heatTotal: 0,
  ...over,
});

const HEIST = (over: Partial<HeistState>): HeistState => ({
  seed: 1,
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
  tipOffByVulture: {},
  recruitment: null,
  alibiHolderId: null,
  tipOffDetainedId: null,
  tipOffFailedTargetId: null,
  recruitedId: null,
  ...over,
});

function base(over: Partial<RoomState>): RoomState {
  return {
    code: "X",
    hostUserId: "h",
    phase: "night",
    step: "conclave",
    round: 3,
    deadline: 1,
    loot: 0,
    seed: 1,
    config: {
      vulturesCount: 1,
      lookoutEnabled: false,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
    },
    players: [mk("V", "vulture"), mk("L1", "loyal"), mk("L2", "loyal")],
    heist: null,
    day: null,
    meritByPlayer: {},
    recruitmentSpent: false,
    recruitmentHappened: false,
    board: { timeline: [], votesByRound: [], deficitByRound: [] },
    ...over,
  };
}

describe("recordNightOutcome — eventos de la noche en el tablón", () => {
  it("registra la delación y el déficit (bóveda clara)", () => {
    const s = base({
      heist: HEIST({ tipOffDetainedId: "L1", skimmedTotal: 1500, vaultBlind: false }),
    });
    const r = recordNightOutcome(s, 1000);
    expect(r.board.timeline.map((e) => e.type)).toContain("tipOff");
    expect(r.board.deficitByRound).toEqual([{ round: 3, totalDeficit: 1500 }]);
  });

  it("registra la caza del confidente y OCULTA el déficit a ciegas", () => {
    const s = base({
      heist: HEIST({ informantCaughtId: "V", skimmedTotal: 1500, vaultBlind: true }),
    });
    const r = recordNightOutcome(s, 1000);
    const ev = r.board.timeline.find((e) => e.type === "informantCatch");
    expect(ev?.summary).toContain("nick-V");
    expect(r.board.deficitByRound[0]?.totalDeficit).toBeNull();
  });

  it("registra la NOCHE TRANQUILA cuando no cae nadie (antes quedaba invisible)", () => {
    const s = base({ heist: HEIST({}) }); // sin caza, sin delación, sin nada
    const r = recordNightOutcome(s, 1000);
    const types = r.board.timeline.map((e) => e.type);
    expect(types).toContain("quietNight");
    expect(types).not.toContain("tipOff");
    // Bilingüe: todo evento del tablón trae ES + EN (regla "siempre con traducción").
    expect(r.board.timeline.every((e) => e.summary && e.summaryEn)).toBe(true);
  });

  it("si alguien cae, NO marca noche tranquila", () => {
    const s = base({ heist: HEIST({ tipOffDetainedId: "L1" }) });
    const r = recordNightOutcome(s, 1000);
    expect(r.board.timeline.map((e) => e.type)).not.toContain("quietNight");
  });

  // No-filtración: coartada, soplo fallido y reclutamiento son PRIVADOS (Reglas §6.2–6.3) → el tablón
  // público no puede nombrarlos; una coartada o un reclutamiento se ven igual que una noche tranquila.
  it("una COARTADA que bloquea no destapa al objetivo en el tablón", () => {
    const s = base({ heist: HEIST({ tipOffFailedTargetId: "L1" }) });
    const r = recordNightOutcome(s, 1000);
    const types = r.board.timeline.map((e) => e.type);
    expect(types).not.toContain("tipOffFailed");
    expect(types).toContain("quietNight");
    expect(r.board.timeline.every((e) => !e.summary.includes("nick-L1"))).toBe(true);
  });

  it("un RECLUTAMIENTO aceptado no revela al nuevo buitre en el tablón", () => {
    const s = base({ heist: HEIST({ recruitedId: "L2" }) });
    const r = recordNightOutcome(s, 1000);
    const types = r.board.timeline.map((e) => e.type);
    expect(types).not.toContain("recruitment");
    expect(types).toContain("quietNight");
    expect(r.board.timeline.every((e) => !e.summary.includes("nick-L2"))).toBe(true);
  });
});

describe("recordDayOutcome — expulsión y votos en el tablón", () => {
  it("registra la expulsión (con bando) y los votos de la ronda", () => {
    const s = base({
      phase: "day",
      step: "reckoning",
      day: { dawnAckBy: [], votesByVoter: { L1: "V", L2: "V" }, expelledId: "V" },
      players: [mk("V", "vulture", { status: "expelled" }), mk("L1", "loyal"), mk("L2", "loyal")],
    });
    const r = recordDayOutcome(s, 2000);
    const ev = r.board.timeline.find((e) => e.type === "expulsion");
    expect(ev?.summary).toContain("buitre"); // era un buitre
    expect(ev?.summary).toContain("La banda expulsó"); // voto normal, no forzado
    expect(ev?.summaryEn).toContain("voted out");
    expect(r.board.votesByRound).toEqual([
      {
        round: 3,
        votes: [
          { voterId: "L1", targetId: "V" },
          { voterId: "L2", targetId: "V" },
        ],
      },
    ]);
  });

  it("si NADIE votó, narra la caída como forzada por la policía (no como voto de la banda)", () => {
    const s = base({
      phase: "day",
      step: "reckoning",
      day: { dawnAckBy: [], votesByVoter: {}, expelledId: "L1" }, // azar: sin votos
      players: [mk("V", "vulture"), mk("L1", "loyal", { status: "expelled" }), mk("L2", "loyal")],
    });
    const r = recordDayOutcome(s, 2000);
    const ev = r.board.timeline.find((e) => e.type === "expulsion");
    expect(ev?.summary).toContain("Nadie votó a tiempo");
    expect(ev?.summary).not.toContain("La banda expulsó");
    expect(ev?.summary).toContain("honrado"); // revela el bando igualmente
    expect(ev?.summaryEn).toContain("Nobody voted in time");
  });
});

describe("serializeBoard — vista pública del tablón", () => {
  it("expone el roster (bando revelado solo de los caídos) + el historial", () => {
    const s = base({
      players: [mk("V", "vulture", { status: "expelled" }), mk("L1", "loyal")],
      board: {
        timeline: [
          { round: 1, phase: "day", type: "expulsion", summary: "…", summaryEn: "…", timestamp: 1 },
        ],
        votesByRound: [],
        deficitByRound: [{ round: 1, totalDeficit: 900 }],
      },
    });
    const view = serializeBoard(s);
    expect(view.roster.find((p) => p.id === "V")?.revealedRole).toBe("vulture");
    expect(view.roster.find((p) => p.id === "L1")?.revealedRole).toBeUndefined(); // vivo → sin revelar
    expect(view.timeline).toHaveLength(1);
    expect(view.deficitByRound[0]?.totalDeficit).toBe(900);
  });
});
