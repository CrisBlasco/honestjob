import { describe, expect, it } from "vitest";
import {
  recordDayChronicle,
  recordDayOutcome,
  recordNightChronicle,
  recordNightOutcome,
  serializeBoard,
} from "./board";
import { resolveConclave } from "./night";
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
    board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
    chronicle: [],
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

describe("TAB-01 — el Tablón publica el resultado del Reconocimiento", () => {
  it("recordNightOutcome registra reconByRound (nota de banda + aciertos/total por jugador)", () => {
    const s = base({
      heist: HEIST({
        reconTeamScore: 0.6,
        reconMeritByPlayer: { V: { hits: 4, asked: 5 }, L1: { hits: 2, asked: 5 } },
      }),
    });
    const r = recordNightOutcome(s, 1000);
    expect(r.board.reconByRound).toHaveLength(1);
    const round = r.board.reconByRound[0];
    expect(round?.round).toBe(3);
    expect(round?.teamScore).toBe(0.6);
    expect(round?.byPlayer).toContainEqual({ playerId: "V", hits: 4, asked: 5 });
    expect(round?.byPlayer).toContainEqual({ playerId: "L1", hits: 2, asked: 5 });
    // No se filtra la respuesta correcta en el tablón público.
    expect(JSON.stringify(r.board.reconByRound)).not.toContain("correctIndex");
  });

  it("serializeBoard expone reconByRound al cliente (vista pública)", () => {
    const s = recordNightOutcome(
      base({
        heist: HEIST({ reconTeamScore: 0.4, reconMeritByPlayer: { V: { hits: 2, asked: 5 } } }),
      }),
      1000,
    );
    expect(serializeBoard(s).reconByRound[0]?.byPlayer[0]).toEqual({
      playerId: "V",
      hits: 2,
      asked: 5,
    });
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
    expect(ev?.summary).toContain("entregó"); // voto normal (TAB-02: "la banda se reunió y entregó…")
    expect(ev?.summaryEn).toContain("handed over");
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
    expect(ev?.summary).toContain("Nadie se mojó a tiempo"); // TAB-02: caída forzada por la policía
    expect(ev?.summary).not.toContain("entregó"); // no se narra como voto de la banda
    expect(ev?.summary).toContain("honrado"); // revela el bando igualmente
    expect(ev?.summaryEn).toContain("Nobody committed in time");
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
        reconByRound: [],
      },
    });
    const view = serializeBoard(s);
    expect(view.roster.find((p) => p.id === "V")?.revealedRole).toBe("vulture");
    expect(view.roster.find((p) => p.id === "L1")?.revealedRole).toBeUndefined(); // vivo → sin revelar
    expect(view.timeline).toHaveLength(1);
    expect(view.deficitByRound[0]?.totalDeficit).toBe(900);
  });
});

describe("crónica completa (EXP-01) — secretos revelados para el Expediente", () => {
  it("noche: recon + tajada (con cantidad) + aviso del confidente + coartada + delación", () => {
    const s = base({
      heist: HEIST({
        reconTeamScore: 0.4,
        vaultBlind: true,
        cutByVulture: { V: 500 },
        informantWarnedIds: ["V"],
        alibiHolderId: "L1",
        tipOffDetainedId: "L2",
      }),
    });
    const out = recordNightChronicle(s, 1000);
    const types = out.chronicle.map((e) => e.type);
    expect(types).toContain("reconResult");
    expect(types).toContain("skim");
    expect(types).toContain("informantWarned");
    expect(types).toContain("alibi");
    expect(types).toContain("tipOff");
    expect(out.chronicle.find((e) => e.type === "skim")?.summary).toContain("500"); // secreto revelado
    expect(out.chronicle.every((e) => e.summaryEn.length > 0)).toBe(true); // bilingüe
  });

  it("noche: sin tajadas (noSkim), confidente que caza y reclutamiento aceptado", () => {
    const s = base({
      heist: HEIST({
        cutByVulture: {},
        informantCaughtId: "V",
        recruitment: { targetId: "L2", response: "accepted" },
        recruitedId: "L2",
      }),
    });
    const types = recordNightChronicle(s, 1).chronicle.map((e) => e.type);
    expect(types).toContain("noSkim");
    expect(types).toContain("informantCatch");
    expect(types).toContain("recruit");
  });

  it("noche: coartada que bloquea la delación y reclutamiento rechazado", () => {
    const s = base({
      heist: HEIST({
        cutByVulture: { V: 100 },
        tipOffFailedTargetId: "L1",
        recruitment: { targetId: "L2", response: "rejected" },
        recruitedId: null,
      }),
    });
    const types = recordNightChronicle(s, 1).chronicle.map((e) => e.type);
    expect(types).toContain("tipOffBlocked");
    expect(types).toContain("recruitRejected");
  });

  it("día: expulsión con el bando revelado", () => {
    const s = base({
      phase: "day",
      step: "amanecer",
      heist: HEIST({ informantCaughtId: null }),
      day: { dawnAckBy: [], votesByVoter: { L1: "V", L2: "V" }, expelledId: "V" },
    });
    expect(
      recordDayChronicle(s, 1).chronicle.find((e) => e.type === "expulsion")?.summary,
    ).toContain("buitre");
  });

  it("día sin votos: caída narrada por la policía", () => {
    const s = base({
      phase: "day",
      step: "amanecer",
      heist: HEIST({ informantCaughtId: null }),
      day: { dawnAckBy: [], votesByVoter: {}, expelledId: "L1" },
    });
    expect(
      recordDayChronicle(s, 1).chronicle.find((e) => e.type === "expulsion")?.summary,
    ).toContain("Nadie votó");
  });

  it("día sin voto por caza del confidente → evento noVote", () => {
    const s = base({
      phase: "day",
      step: "amanecer",
      heist: HEIST({ informantCaughtId: "V" }),
      day: { dawnAckBy: [], votesByVoter: {}, expelledId: null },
    });
    expect(recordDayChronicle(s, 1).chronicle.map((e) => e.type)).toContain("noVote");
  });
});

describe("EXP-02 — la crónica del Expediente incluye el beat del amanecer (informe del Vigía)", () => {
  it("registra el informe del Vigía: a quién vigiló y si le pilló picoteando", () => {
    const s = base({
      players: [mk("V", "vulture"), mk("W", "loyal", { isLookout: true }), mk("L2", "loyal")],
      heist: HEIST({ watchTargetByLookout: { W: "V" }, cutByVulture: { V: 300 } }),
    });
    const ev = recordNightChronicle(s, 1).chronicle.find((e) => e.type === "lookoutReport");
    expect(ev?.summary).toContain("nick-W"); // el Vigía
    expect(ev?.summary).toContain("nick-V"); // el vigilado
    expect(ev?.summary).toContain("picoteando"); // lo pilló (cut > 0)
    expect(ev?.summaryEn).toContain("skimming");
  });

  it("si el vigilado NO picoteó, lo refleja (no le vio meter el pico)", () => {
    const s = base({
      players: [mk("V", "vulture"), mk("W", "loyal", { isLookout: true }), mk("L2", "loyal")],
      heist: HEIST({ watchTargetByLookout: { W: "L2" }, cutByVulture: {} }),
    });
    const ev = recordNightChronicle(s, 1).chronicle.find((e) => e.type === "lookoutReport");
    expect(ev?.summary).toContain("no le vio");
  });
});

describe("BUG-03 — un buitre cazado por el confidente ya no delata", () => {
  it("resolveConclave ignora la delación de un buitre detenido esa misma ronda", () => {
    const s = base({
      players: [mk("V", "vulture", { status: "detained" }), mk("L1", "loyal"), mk("L2", "loyal")],
      heist: HEIST({ informantCaughtId: "V", tipOffByVulture: { V: "L1" }, alibiHolderId: null }),
    });
    const out = resolveConclave(s);
    expect(out.heist?.tipOffDetainedId).toBeNull();
    expect(out.players.find((p) => p.id === "L1")?.status).toBe("alive");
  });
});
