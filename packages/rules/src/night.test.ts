import { describe, expect, it } from "vitest";
import { recordDawnAck, recordVote } from "./day";
import { LOOT_PER_ALIVE_PLAYER, RECON_LOOT_FRACTION } from "./dials";
import { lootPerRound, roundLoot } from "./loot";
import { addPlayer, advance, createRoom, startGame } from "./machine";
import {
  advanceStep,
  openRecon,
  recordCut,
  recordRecon,
  recordRecruitmentOffer,
  recordRecruitmentResponse,
  recordTipOff,
  recordWatchTarget,
  resolveConclave,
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
  for (const p of s.players) {
    // El recon se envía una sola vez (RECON-01): salta a quien ya envió, para que el helper sea idempotente.
    if (s.heist?.reconSubmitted.includes(p.id)) continue;
    s = recordRecon(s, p.id, answersFor(s, p.id));
  }
  return s;
}

/** Imita al DO: resuelve en bucle los pasos de noche que estén completos. */
function drive(state: RoomState): RoomState {
  let s = state;
  let guard = 0;
  while (s.phase === "night" && stepComplete(s) && guard++ < 20) s = advanceStep(s, 2000, 99);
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

describe("recordRecon / stepComplete (la noche es UNA ventana)", () => {
  it("la noche no cierra hasta que todos han hecho SUS jugadas (recon + bóveda + conclave)", () => {
    let s = nightRoom(5);
    expect(stepComplete(s)).toBe(false);
    s = recordRecon(s, "p0", answersFor(s, "p0"));
    expect(s.heist?.reconSubmitted).toContain("p0");
    s = submitAll(s);
    expect(stepComplete(s)).toBe(false); // recon de todos, pero faltan tajadas/delaciones de los buitres
    for (const v of aliveVultures(s)) s = recordCut(s, v.id, 0);
    expect(stepComplete(s)).toBe(false); // falta el conclave
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    for (const v of aliveVultures(s)) s = recordTipOff(s, v.id, loyal);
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
  // La tajada se recoge DURANTE la ventana de la noche (step `recon`); `resolveVault` resuelve la bóveda en
  // el pipeline de cierre (tras `resolveRecon`, que deja el step en `vault`).
  it("un no-buitre no puede picotear; la tajada se acota a [0, cutMax]", () => {
    const s = submitAll(nightRoom(5));
    const loyal = s.players.find((p) => p.role === "loyal")?.id as string;
    expect(() => recordCut(s, loyal, 100)).toThrow();
    const v = aliveVultures(s)[0]?.id as string;
    expect(recordCut(s, v, 999_999).heist?.cutByVulture[v]).toBe(LOOT_PER_ALIVE_PLAYER); // tope
    expect(recordCut(s, v, -50).heist?.cutByVulture[v]).toBe(0); // suelo
  });

  it("resolveVault: déficit = tajada, alijo y calor suben, y el botín añade botín_ronda − déficit", () => {
    let s = submitAll(nightRoom(5));
    const v = aliveVultures(s)[0] as { id: string };
    const cut = 1200;
    s = recordCut(s, v.id, cut); // tajada en la ventana (step recon)
    s = resolveRecon(s); // pipeline: recon → vault (fija reconTeamScore)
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
    let s = submitAll(nightRoom(5));
    const v = aliveVultures(s)[0] as { id: string };
    s = recordCut(s, v.id, 0);
    s = resolveRecon(s); // → vault
    // Semilla de calor previo para ver el enfriamiento en resolveVault.
    s = { ...s, players: s.players.map((p) => (p.id === v.id ? { ...p, heatTotal: 4000 } : p)) };
    const resolved = resolveVault(s);
    expect(resolved.players.find((p) => p.id === v.id)?.heatTotal).toBe(2000);
  });

  it("drive completo: la noche se resuelve y abre el día cuando TODOS actúan", () => {
    let s = submitAll(nightRoom(5)); // recon de todos (step recon toda la ventana)
    for (const v of aliveVultures(s)) s = recordCut(s, v.id, 500);
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    for (const v of aliveVultures(s)) s = recordTipOff(s, v.id, loyal);
    s = drive(s); // noche completa → pipeline de cierre → día
    expect(s.phase).toBe("day");
    expect(s.step).toBe("amanecer");
  });
});

describe("resolveConclave — delación, coartada y reclutamiento", () => {
  // Noche lista para el conclave: recon enviado y tajadas puestas (step `recon`, la ventana sigue abierta).
  // `recordTipOff`/`recordRecruitment*` actúan aquí; `resolveConclave` lee el golpe directamente (sin step).
  function atConclave(n = 5): RoomState {
    let s = submitAll(nightRoom(n));
    for (const v of aliveVultures(s)) s = recordCut(s, v.id, 0);
    return s;
  }

  it("la delación por mayoría detiene al honrado elegido", () => {
    let s = atConclave();
    s = { ...s, heist: { ...(s.heist as NonNullable<typeof s.heist>), alibiHolderId: null } }; // sin coartada
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    for (const v of aliveVultures(s)) s = recordTipOff(s, v.id, loyal);
    const resolved = resolveConclave(s);
    expect(resolved.heist?.tipOffDetainedId).toBe(loyal);
    expect(resolved.players.find((p) => p.id === loyal)?.status).toBe("detained");
    expect(resolved.players.find((p) => p.id === loyal)?.fallenRound).toBe(s.round);
  });

  it("la coartada bloquea la delación (no cae nadie, se avisa al objetivo)", () => {
    let s = atConclave();
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    // Fuerza que el objetivo tenga la coartada esta noche.
    s = { ...s, heist: { ...(s.heist as NonNullable<typeof s.heist>), alibiHolderId: loyal } };
    for (const v of aliveVultures(s)) s = recordTipOff(s, v.id, loyal);
    const resolved = resolveConclave(s);
    expect(resolved.heist?.tipOffDetainedId).toBeNull();
    expect(resolved.heist?.tipOffFailedTargetId).toBe(loyal);
    expect(resolved.players.find((p) => p.id === loyal)?.status).toBe("alive");
  });

  it("solo se puede delatar a un honrado vivo (no a un buitre)", () => {
    const s = atConclave();
    const vulture = aliveVultures(s)[0]?.id as string;
    expect(() => recordTipOff(s, vulture, vulture)).toThrow();
  });

  /** Noche (ventana `recon`) con 1 buitre vivo pero `vulturesCount=2` (como si uno hubiera caído). */
  function recruitRoom(): RoomState {
    const mk = (id: string, role: "vulture" | "loyal"): PlayerState => ({
      id,
      userId: id,
      nickname: id,
      role,
      isLookout: false,
      status: "alive",
      stashTotal: 0,
      heatTotal: 0,
    });
    return {
      code: "X",
      hostUserId: "h",
      phase: "night",
      step: "recon",
      round: 3,
      deadline: 1,
      loot: 0,
      seed: 5,
      recruitmentSpent: false,
      recruitmentHappened: false,
      day: null,
      meritByPlayer: {},
      board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
      chronicle: [],
      config: {
        vulturesCount: 2,
        lookoutEnabled: false,
        crewsEnabled: false,
        phaseDurationMinutes: 60,
      },
      players: [mk("V", "vulture"), mk("L1", "loyal"), mk("L2", "loyal")],
      heist: {
        seed: 5,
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
      },
    };
  }

  it("con 1 buitre vivo (de ≥2 iniciales) el reclutamiento está disponible y es de un solo uso", () => {
    const s = recruitRoom();
    const offered = recordRecruitmentOffer(s, "V", "L1");
    expect(offered.recruitmentSpent).toBe(true); // gastado al ofrecer
    expect(offered.heist?.recruitment).toEqual({ targetId: "L1", response: "pending" });
  });

  it("si el honrado ACEPTA, pasa a buitre y no cae nadie", () => {
    let s = recordRecruitmentOffer(recruitRoom(), "V", "L1");
    s = recordRecruitmentResponse(s, "L1", true);
    const resolved = resolveConclave(s);
    expect(resolved.heist?.recruitedId).toBe("L1");
    expect(resolved.players.find((p) => p.id === "L1")?.role).toBe("vulture");
    expect(resolved.players.find((p) => p.id === "L1")?.status).toBe("alive");
    expect(resolved.heist?.tipOffDetainedId).toBeNull();
  });

  it("si RECHAZA, es delatado (detenido)", () => {
    let s = recordRecruitmentOffer(recruitRoom(), "V", "L1");
    s = recordRecruitmentResponse(s, "L1", false);
    const resolved = resolveConclave(s);
    expect(resolved.heist?.tipOffDetainedId).toBe("L1");
    expect(resolved.players.find((p) => p.id === "L1")?.status).toBe("detained");
  });

  it("un honrado no puede delatar (solo buitres)", () => {
    const s = recruitRoom();
    expect(() => recordTipOff(s, "L1", "L2")).toThrow();
  });

  it("el reclutamiento NO está disponible con 2 buitres vivos", () => {
    const s = submitAll(nightRoom(9)); // 9 jugadores → 2 buitres vivos (ventana `recon`)
    const vulture = aliveVultures(s)[0]?.id as string;
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    expect(() => recordRecruitmentOffer(s, vulture, loyal)).toThrow();
  });

  it("responder un reclutamiento inexistente lanza", () => {
    expect(() => recordRecruitmentResponse(recruitRoom(), "L1", true)).toThrow();
  });

  it("el honrado ofrecido ve la oferta; el portador de la coartada la ve en su vista", () => {
    const offered = recordRecruitmentOffer(recruitRoom(), "V", "L1");
    expect(serializeFor(offered, "L1").self.recruitmentOffer).toBe(true);
    const withAlibi = {
      ...offered,
      heist: { ...(offered.heist as NonNullable<typeof offered.heist>), alibiHolderId: "L2" },
    };
    expect(serializeFor(withAlibi, "L2").self.hasAlibiTonight).toBe(true);
  });

  it("tras una delación bloqueada por coartada, el objetivo ve el aviso (tipOffSurvived)", () => {
    let s = atConclave();
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    s = { ...s, heist: { ...(s.heist as NonNullable<typeof s.heist>), alibiHolderId: loyal } };
    for (const v of aliveVultures(s)) s = recordTipOff(s, v.id, loyal);
    const resolved = resolveConclave(s);
    expect(serializeFor(resolved, loyal).self.tipOffSurvived).toBe(true);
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
      recruitmentSpent: false,
      recruitmentHappened: false,
      day: null,
      meritByPlayer: {},
      board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
      chronicle: [],
      heist: {
        seed,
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
    expect(caught?.fallenRound).toBe(r.round); // la ronda de la caída (explica el amanecer)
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

describe("ciclo completo del turno (noche → día → noche)", () => {
  function driveAll(state: RoomState): RoomState {
    let s = state;
    let g = 0;
    while ((s.phase === "night" || s.phase === "day") && stepComplete(s) && g++ < 40) {
      s = advanceStep(s, 2000, 99);
    }
    return s;
  }
  /** Juega una noche completa (recon + tajada 0 + delación) → deja la sala en día/amanecer. */
  function toDawn(n: number): RoomState {
    let s = drive(submitAll(nightRoom(n))); // → vault
    for (const v of aliveVultures(s)) s = recordCut(s, v.id, 0); // tajada 0 → el confidente no caza
    s = drive(s); // → conclave
    const loyal = s.players.find((p) => p.role === "loyal" && p.status === "alive")?.id as string;
    for (const v of aliveVultures(s)) s = recordTipOff(s, v.id, loyal);
    return drive(s); // conclave → día/amanecer
  }

  it("recon→vault→conclave→amanecer→ajuste→recon de la ronda 2", () => {
    let s = toDawn(5);
    expect(s.phase).toBe("day");
    expect(s.step).toBe("amanecer");

    // Nuevo modelo: el día es UNA ventana (no hay paso "reckoning" global). Reconocer el amanecer no
    // bloquea; se vota dentro de la misma ventana y la ronda cierra cuando todos los vivos han votado.
    for (const p of s.players.filter((p) => p.status === "alive")) s = recordDawnAck(s, p.id);
    expect(s.step).toBe("amanecer"); // el step del día no cambia

    const alive = s.players.filter((p) => p.status === "alive").map((p) => p.id);
    // Votamos a un HONRADO (expulsar al buitre terminaría la partida, no habría ronda 2).
    const loyalTarget = s.players.find((p) => p.role === "loyal" && p.status === "alive")
      ?.id as string;
    const vultureId = s.players.find((p) => p.role === "vulture" && p.status === "alive")
      ?.id as string;
    // El propio objetivo no puede autovotarse (VOTO-01): vota al buitre; el resto, al honrado objetivo.
    for (const id of alive) s = recordVote(s, id, id === loyalTarget ? vultureId : loyalTarget);
    s = driveAll(s); // todos votaron → día cerrado → noche siguiente
    expect(s.phase).toBe("night");
    expect(s.round).toBe(2);
    expect(s.step).toBe("recon");
    expect(s.day).toBeNull(); // el día se limpió al abrir la noche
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

  it("incluye el objetivo del golpe (heistTarget) para el reveal del golpe", () => {
    expect(view.self.recon?.dossier.heistTarget).toBeTruthy();
  });
});

describe("recon · resultados solo tras enviar (RECON-01) + envío único (anti-trampa)", () => {
  it("results ausente ANTES de enviar y presente DESPUÉS; reenviar lanza", () => {
    const s = nightRoom(5);
    // Antes de enviar: nada de resultados (ni la respuesta correcta) cruza la red.
    expect(serializeFor(s, "p0").self.recon?.results).toBeUndefined();

    const qs = s.heist?.questionsByPlayer.p0 ?? [];
    const answers = qs.map((q) => ({ questionId: q.id, optionIndex: 0 }));
    const sent = recordRecon(s, "p0", answers);

    // Tras enviar: el repaso trae un resultado por pregunta (con la correcta revelada).
    const results = serializeFor(sent, "p0").self.recon?.results;
    expect(results).toHaveLength(qs.length);
    expect(results?.every((r) => typeof r.correctIndex === "number")).toBe(true);

    // No se puede reenviar (si no, se podría corregir usando la correcta ya revelada).
    expect(() => recordRecon(sent, "p0", answers)).toThrow(/ya enviaste/);
  });
});
