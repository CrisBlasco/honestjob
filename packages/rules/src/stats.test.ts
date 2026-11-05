import { describe, expect, it } from "vitest";
import type { MeritTally, PlayerState, RoomState } from "./state";
import { deriveGameResults } from "./stats";

const mk = (
  id: string,
  role: "vulture" | "loyal",
  over: Partial<PlayerState> = {},
): PlayerState => ({
  id,
  userId: `user-${id}`,
  nickname: `nick-${id}`,
  role,
  isLookout: false,
  status: "alive",
  stashTotal: 0,
  heatTotal: 0,
  ...over,
});

function base(over: Partial<RoomState>): RoomState {
  return {
    code: "ROOM1",
    hostUserId: "h",
    phase: "finished",
    step: null,
    round: 4,
    deadline: null,
    loot: 1000,
    seed: 1,
    config: {
      vulturesCount: 1,
      lookoutEnabled: false,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
    },
    players: [],
    heist: null,
    day: null,
    meritByPlayer: {},
    recruitmentSpent: false,
    recruitmentHappened: false,
    board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
    chronicle: [],
    ...over,
  };
}

const merit = (over: Partial<MeritTally>): MeritTally => ({
  reconHits: 0,
  reconAsked: 0,
  voteHits: 0,
  voteCount: 0,
  ...over,
});

describe("deriveGameResults — filas por jugador para el ranking", () => {
  it("ganan los BUITRES: won y income/stash correctos por bando", () => {
    const s = base({
      loot: 900,
      players: [
        mk("V", "vulture", { stashTotal: 400 }),
        mk("L1", "loyal", { status: "detained" }),
        mk("L2", "loyal"),
      ],
    });
    const rows = deriveGameResults(s, 12345);

    const v = rows.find((r) => r.userId === "user-V");
    expect(v).toMatchObject({
      roomCode: "ROOM1",
      role: "vulture",
      won: true,
      stash: 400,
      income: 1300, // 900 botín + 400 alijo
      finishedAt: 12345,
    });
    // Los honrados perdieron y no cobran del botín.
    expect(rows.find((r) => r.userId === "user-L1")).toMatchObject({ role: "loyal", won: false });
    expect(rows.find((r) => r.userId === "user-L2")?.income).toBe(0);
  });

  it("ganan los HONRADOS: won=true para loyals, false para el buitre; conserva su alijo", () => {
    const s = base({
      loot: 1000,
      players: [
        mk("V", "vulture", { status: "expelled", stashTotal: 700 }),
        mk("L1", "loyal"),
        mk("L2", "loyal"),
        mk("L3", "loyal"),
      ],
    });
    const rows = deriveGameResults(s, 1);
    expect(rows.find((r) => r.userId === "user-L1")?.won).toBe(true);
    const v = rows.find((r) => r.userId === "user-V");
    expect(v).toMatchObject({ won: false, stash: 700, income: 700 }); // 0 del botín + alijo
  });

  it("mapea reconHits/reconAsked desde meritByPlayer, con 0 por defecto", () => {
    const s = base({
      players: [mk("V", "vulture", { status: "expelled" }), mk("L1", "loyal"), mk("L2", "loyal")],
      meritByPlayer: { L1: merit({ reconHits: 7, reconAsked: 10 }) },
    });
    const rows = deriveGameResults(s, 1);
    expect(rows.find((r) => r.userId === "user-L1")).toMatchObject({
      reconHits: 7,
      reconAsked: 10,
    });
    // Sin entrada de mérito → 0/0 (no rompe el % de acierto luego).
    expect(rows.find((r) => r.userId === "user-L2")).toMatchObject({ reconHits: 0, reconAsked: 0 });
  });

  it("emite el userId REAL del jugador (no el playerId)", () => {
    const s = base({
      players: [mk("V", "vulture"), mk("L1", "loyal", { status: "detained" }), mk("L2", "loyal")],
    });
    const rows = deriveGameResults(s, 1);
    expect(rows.map((r) => r.userId).sort()).toEqual(["user-L1", "user-L2", "user-V"]);
    // El derivador NO filtra: emite una fila por jugador (el filtro de bots vive en la capa D1).
    expect(rows).toHaveLength(3);
  });
});
