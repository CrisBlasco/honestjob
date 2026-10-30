import { describe, expect, it } from "vitest";
import { checkEndgame, computeDossier, endReasonFor, finishGame } from "./dossier";
import { advanceStep } from "./night";
import { serializeFor } from "./serialize";
import type { MeritTally, PlayerState, RoomState } from "./state";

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

function base(over: Partial<RoomState>): RoomState {
  return {
    code: "X",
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

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("checkEndgame — condiciones de victoria (Reglas §11)", () => {
  it("ganan los honrados si no queda ningún buitre", () => {
    const s = base({
      players: [
        mk("V", "vulture", { status: "expelled" }),
        mk("L1", "loyal"),
        mk("L2", "loyal"),
        mk("L3", "loyal"),
      ],
    });
    expect(checkEndgame(s)).toBe("loyals");
  });

  it("ganan los buitres si no quedan honrados", () => {
    const s = base({
      players: [
        mk("V1", "vulture"),
        mk("V2", "vulture"),
        mk("L1", "loyal", { status: "detained" }),
      ],
    });
    expect(checkEndgame(s)).toBe("vultures");
  });

  it("ganan los buitres al quedar 2 jugadores", () => {
    const s = base({
      players: [
        mk("V", "vulture"),
        mk("L1", "loyal"),
        mk("L2", "loyal", { status: "detained" }),
        mk("L3", "loyal", { status: "expelled" }),
      ],
    });
    expect(checkEndgame(s)).toBe("vultures"); // 2 vivos (V, L1)
  });

  it("sigue la partida con ≥1 honrado, ≥1 buitre y >2 vivos", () => {
    const s = base({
      players: [mk("V", "vulture"), mk("L1", "loyal"), mk("L2", "loyal"), mk("L3", "loyal")],
    });
    expect(checkEndgame(s)).toBeNull();
  });
});

describe("computeDossier — el reparto", () => {
  it("si ganan los BUITRES, los supervivientes se reparten el botín; los honrados no cobran", () => {
    const s = base({
      loot: 900,
      players: [
        mk("V", "vulture", { stashTotal: 400 }),
        mk("L1", "loyal", { status: "detained" }),
        mk("L2", "loyal"),
      ],
    });
    const d = computeDossier(s);
    expect(d.winner).toBe("vultures");
    expect(d.payouts.find((p) => p.playerId === "V")?.payout).toBe(900);
    expect(d.payouts.find((p) => p.playerId === "V")?.total).toBe(1300); // + alijo 400
    expect(d.payouts.find((p) => p.playerId === "L1")?.payout).toBe(0);
  });

  it("si ganan los HONRADOS, reparten base+mérito (+ bono); el buitre no cobra pero conserva su alijo", () => {
    const merit = (over: Partial<MeritTally>): MeritTally => ({
      reconHits: 0,
      reconAsked: 10,
      voteHits: 0,
      voteCount: 5,
      ...over,
    });
    const s = base({
      loot: 1000,
      players: [
        mk("V", "vulture", { status: "expelled", stashTotal: 700 }),
        mk("L1", "loyal"),
        mk("L2", "loyal"),
        mk("L3", "loyal"),
      ],
      meritByPlayer: {
        L1: merit({ reconHits: 9, voteHits: 4 }), // el mejor detective
        L2: merit({ reconHits: 5, voteHits: 2 }),
        L3: merit({ reconHits: 1, voteHits: 0 }),
      },
    });
    const d = computeDossier(s);
    expect(d.winner).toBe("loyals");
    expect(d.cleanHeistBonus).toBeGreaterThan(0);
    // El botín repartido = loot + bono; la suma de los pagos honrados ≈ ese total.
    const loyalPay = d.payouts.filter((p) => p.role === "loyal").map((p) => p.payout);
    expect(sum(loyalPay)).toBeGreaterThanOrEqual(d.loot - 2); // redondeos
    expect(sum(loyalPay)).toBeLessThanOrEqual(d.loot + 2);
    // El mejor detective cobra más que el peor.
    const pay = (id: string) => d.payouts.find((p) => p.playerId === id)?.payout ?? 0;
    expect(pay("L1")).toBeGreaterThan(pay("L3"));
    // El buitre: 0 del botín, pero conserva su alijo.
    expect(d.payouts.find((p) => p.playerId === "V")).toMatchObject({ payout: 0, total: 700 });
  });

  it("el bono incluye una ronda extra si el reclutamiento era posible y no se usó", () => {
    const twoVultures = base({
      config: {
        vulturesCount: 2,
        lookoutEnabled: false,
        crewsEnabled: false,
        phaseDurationMinutes: 60,
      },
      players: [
        mk("V1", "vulture", { status: "expelled" }),
        mk("V2", "vulture", { status: "detained" }),
        mk("L1", "loyal"),
        mk("L2", "loyal"),
        mk("L3", "loyal"),
      ],
    });
    const noRecruit = computeDossier({
      ...twoVultures,
      recruitmentHappened: false,
    }).cleanHeistBonus;
    const didRecruit = computeDossier({
      ...twoVultures,
      recruitmentHappened: true,
    }).cleanHeistBonus;
    expect(noRecruit).toBeGreaterThan(didRecruit); // la ronda extra solo si NO reclutaron
  });

  it("sin mérito registrado, el botín honrado se reparte por igual", () => {
    const s = base({
      loot: 300,
      players: [mk("V", "vulture", { status: "expelled" }), mk("L1", "loyal"), mk("L2", "loyal")],
      meritByPlayer: {},
    });
    const loyalPay = computeDossier(s)
      .payouts.filter((p) => p.role === "loyal")
      .map((p) => p.payout);
    expect(loyalPay[0]).toBe(loyalPay[1]); // iguales
  });
});

describe("integración — el ajuste que expulsa al último buitre termina la partida", () => {
  it("advanceStep del reckoning → finished + Expediente (ganan los honrados)", () => {
    const s = base({
      phase: "day",
      step: "reckoning",
      deadline: 1,
      players: [mk("V", "vulture"), mk("L1", "loyal"), mk("L2", "loyal")],
      day: { dawnAckBy: [], votesByVoter: { L1: "V", L2: "V", V: "L1" }, expelledId: null },
    });
    const finished = advanceStep(s, 2000, 9);
    expect(finished.phase).toBe("finished");
    expect(finished.players.find((p) => p.id === "V")?.status).toBe("expelled");
    const view = serializeFor(finished, "L1");
    expect(view.dossier?.winner).toBe("loyals");
    expect(view.dossier?.endReason).toBe("vulturesEliminated"); // motivo del fin (EXP-01/BUG-03)
    // El tablón también recogió la expulsión.
    expect(finished.board.timeline.some((e) => e.type === "expulsion")).toBe(true);
    // Y la crónica completa llega al Expediente (EXP-01).
    expect(view.dossier?.chronicle.length ?? 0).toBeGreaterThan(0);
  });
});

describe("FIN-01 — finishGame recuerda si acabó en la noche", () => {
  it("endedInNight true si se cierra desde la noche, false desde el día", () => {
    const night = base({ phase: "night", players: [mk("V", "vulture"), mk("L1", "loyal")] });
    expect(finishGame(night).endedInNight).toBe(true);
    const day = base({ phase: "day", players: [mk("V", "vulture"), mk("L1", "loyal")] });
    expect(finishGame(day).endedInNight).toBe(false);
    // Y el Expediente lo propaga.
    expect(computeDossier(finishGame(night)).endedInNight).toBe(true);
  });
});

describe("endReasonFor — motivo del fin de partida (EXP-01/BUG-03)", () => {
  it("sin buitres vivos → vulturesEliminated (ganan honrados)", () => {
    const s = base({
      players: [mk("V", "vulture", { status: "detained" }), mk("L1", "loyal"), mk("L2", "loyal")],
    });
    expect(endReasonFor(s)).toBe("vulturesEliminated");
    expect(computeDossier(s).winner).toBe("loyals");
  });
  it("solo quedan buitres → loyalsEliminated", () => {
    const s = base({ players: [mk("V", "vulture"), mk("L1", "loyal", { status: "expelled" })] });
    expect(endReasonFor(s)).toBe("loyalsEliminated");
  });
  it("quedan dos (un buitre, un honrado) → vulturesOutnumber", () => {
    const s = base({
      players: [
        mk("V", "vulture"),
        mk("L1", "loyal"),
        mk("L2", "loyal", { status: "expelled" }),
        mk("L3", "loyal", { status: "detained" }),
      ],
    });
    expect(endReasonFor(s)).toBe("vulturesOutnumber");
  });
  it("partida en curso (mezcla, >2 vivos) → unknown", () => {
    const s = base({ players: [mk("V", "vulture"), mk("L1", "loyal"), mk("L2", "loyal")] });
    expect(endReasonFor(s)).toBe("unknown");
  });
  it("computeDossier propaga la crónica y el motivo al Expediente", () => {
    const s = base({
      players: [mk("V", "vulture", { status: "expelled" }), mk("L1", "loyal")],
      chronicle: [
        {
          round: 1,
          phase: "night",
          type: "informantCatch",
          summary: "x",
          summaryEn: "x",
          timestamp: 1,
        },
      ],
    });
    const d = computeDossier(s);
    expect(d.chronicle).toHaveLength(1);
    expect(d.endReason).toBe("vulturesEliminated");
  });
});
