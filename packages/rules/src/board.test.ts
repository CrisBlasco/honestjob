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
});

describe("serializeBoard — vista pública del tablón", () => {
  it("expone el roster (bando revelado solo de los caídos) + el historial", () => {
    const s = base({
      players: [mk("V", "vulture", { status: "expelled" }), mk("L1", "loyal")],
      board: {
        timeline: [{ round: 1, phase: "day", type: "expulsion", summary: "…", timestamp: 1 }],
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
