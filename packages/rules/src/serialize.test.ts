import { describe, expect, it } from "vitest";
import { serializeFor } from "./serialize";
import type { PlayerState, RoomState } from "./state";

function player(over: Partial<PlayerState> & { id: string }): PlayerState {
  return {
    userId: `user-${over.id}`,
    nickname: `nick-${over.id}`,
    role: "loyal",
    isLookout: false,
    status: "alive",
    stashTotal: 0,
    heatTotal: 0,
    ...over,
  };
}

const state: RoomState = {
  code: "ABCD",
  hostUserId: "user-p1",
  phase: "night",
  step: "recon",
  round: 2,
  deadline: 123,
  loot: 500,
  seed: 777,
  heist: null,
  day: null,
  meritByPlayer: {},
  recruitmentSpent: false,
  recruitmentHappened: false,
  board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
  chronicle: [],
  config: { vulturesCount: 2, lookoutEnabled: true, crewsEnabled: false, phaseDurationMinutes: 60 },
  players: [
    player({ id: "p1", role: "vulture", heatTotal: 30, stashTotal: 80 }),
    player({ id: "p2", role: "vulture" }),
    player({ id: "p3", role: "loyal", isLookout: true }),
    player({ id: "p4", role: "loyal", status: "detained", fallenRound: 1 }), // caído
  ],
};

describe("serializeFor — la vista del honrado NO filtra secretos", () => {
  const view = serializeFor(state, "p3");

  it("incluye su propia verdad en `self`", () => {
    expect(view.self).toMatchObject({ id: "p3", role: "loyal", isLookout: true });
  });

  it("NO expone el rol de los jugadores vivos", () => {
    const alive = view.players.filter((p) => p.status === "alive");
    for (const p of alive) expect(p.revealedRole).toBeUndefined();
  });

  it("SÍ revela el bando de los caídos", () => {
    const fallen = view.players.find((p) => p.id === "p4");
    expect(fallen?.revealedRole).toBe("loyal");
  });

  it("publica la ronda de la caída solo de los caídos (dato público)", () => {
    expect(view.players.find((p) => p.id === "p4")?.fallenRound).toBe(1);
    for (const p of view.players.filter((p) => p.status === "alive"))
      expect(p.fallenRound).toBeUndefined();
  });

  it("NO incluye extras de buitre para un honrado", () => {
    expect(view.vulture).toBeUndefined();
  });

  it("no filtra `isLookout` de otros en la lista pública", () => {
    // PublicPlayer ni siquiera tiene el campo → imposible filtrarlo
    expect(Object.keys(view.players[0] ?? {})).not.toContain("isLookout");
  });
});

describe("serializeFor — la vista del buitre vivo recibe sus aliados", () => {
  const view = serializeFor(state, "p1");

  it("incluye extras de buitre con los aliados (sin sí mismo)", () => {
    expect(view.vulture?.allyIds).toEqual(["p2"]);
    expect(view.vulture?.canRecruit).toBe(false);
  });

  it("refleja la ventana y el paso (night → recon)", () => {
    expect(view.phase).toBe("night");
    expect(view.step).toBe("recon");
    expect(view.round).toBe(2);
  });
});

describe("serializeFor — reveal de rol (1ª noche)", () => {
  const night1: RoomState = { ...state, round: 1, step: "reveal" };

  it("la 1ª noche abre en el paso `reveal`", () => {
    expect(serializeFor(night1, "p3").step).toBe("reveal");
  });

  it("en el reveal el honrado ve su rol pero NO el de los demás vivos", () => {
    const view = serializeFor(night1, "p3");
    expect(view.self.role).toBe("loyal");
    expect(view.vulture).toBeUndefined();
    for (const p of view.players.filter((p) => p.status === "alive")) {
      expect(p.revealedRole).toBeUndefined();
    }
  });

  it("en el reveal el buitre ya ve a sus aliados", () => {
    expect(serializeFor(night1, "p1").vulture?.allyIds).toEqual(["p2"]);
  });
});

describe("serializeFor — bordes", () => {
  it("un buitre caído NO recibe extras de buitre", () => {
    const fallenVulture: RoomState = {
      ...state,
      players: state.players.map((p) => (p.id === "p1" ? { ...p, status: "expelled" } : p)),
    };
    expect(serializeFor(fallenVulture, "p1").vulture).toBeUndefined();
  });

  it("lanza si el jugador no está en la sala", () => {
    expect(() => serializeFor(state, "nadie")).toThrow();
  });
});

describe("serializeFor — recon: El Plano (dossier) sin filtrar secretos", () => {
  const reconState: RoomState = {
    ...state,
    step: "recon",
    heist: {
      seed: 1,
      dossier: {
        pack: "vantor",
        roleLabel: "departamento",
        floorLabel: "planta",
        heistTarget: "la caja fuerte",
        employees: [
          {
            id: "e0",
            name: "Karen",
            lastName: "Cuilla",
            department: "Finanzas",
            entryTime: "06:00",
            exitTime: "14:00",
            floor: 4,
            size: "M",
            clave: "cuilla42",
            carModel: "Seat León",
            carColor: "gris",
            plate: "1234ABC",
            accessLevel: 3,
            seniority: 7,
            familiar: { kind: "hija", name: "Lucía" },
          },
        ],
        rooms: [{ name: "Archivo", floor: 1 }],
      },
      questionsByPlayer: {
        p3: [
          {
            id: "q1",
            operator: "lookup",
            attribute: "carModel",
            text: "¿Qué coche conduce Karen?",
            options: ["Seat León", "Audi A3", "Mini", "Clio"],
            correctIndex: 0,
          },
        ],
      },
      reconAnswers: {},
      reconSubmitted: [],
      watchTargetByLookout: {},
      reconTeamScore: null,
      vaultBlind: null,
      reconMeritByPlayer: null,
      alibiEligibleIds: null,
      cutByVulture: {},
      skimmedTotal: null,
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

  it("entrega El Plano (dossier compartido) para estudiar durante el recon", () => {
    const recon = serializeFor(reconState, "p3").self.recon;
    expect(recon?.dossier.employees[0]?.name).toBe("Karen");
    expect(recon?.dossier.roleLabel).toBe("departamento");
    expect(recon?.questions).toHaveLength(1);
  });

  it("NUNCA serializa `correctIndex` ni `especial` (regla de oro)", () => {
    const recon = serializeFor(reconState, "p3").self.recon;
    expect(Object.keys(recon?.questions[0] ?? {})).toEqual(["id", "text", "options"]);
    const raw = JSON.stringify(serializeFor(reconState, "p3"));
    expect(raw).not.toContain("correctIndex");
    expect(raw).not.toContain("especial");
  });
});

describe("serializeFor — bóveda (vault): dial, confidente y déficit", () => {
  function vaultState(over?: { vaultBlind?: boolean }): RoomState {
    return {
      ...state,
      step: "recon", // la noche es UNA ventana: el dial de tajada se sirve durante el step `recon`
      heist: {
        seed: 1,
        dossier: {
          pack: "x",
          roleLabel: "departamento",
          floorLabel: "planta",
          heistTarget: "la caja fuerte",
          employees: [],
          rooms: [],
        },
        questionsByPlayer: {},
        reconAnswers: {},
        reconSubmitted: [],
        watchTargetByLookout: {},
        reconTeamScore: 0.5,
        vaultBlind: over?.vaultBlind ?? false,
        reconMeritByPlayer: {},
        alibiEligibleIds: [],
        cutByVulture: { p1: 1200 },
        skimmedTotal: 1200,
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

  it("el buitre vivo ve su dial de tajada (cutMax + su tajada) y su probabilidad de confidente", () => {
    const view = serializeFor(vaultState(), "p1");
    expect(view.self.vault).toEqual({ cutMax: 10_000, cut: 1200 });
    expect(view.self.informantProbability).toBeGreaterThan(0); // p1 tiene calor 30
  });

  it("un honrado NO recibe dial de tajada ni probabilidad de confidente", () => {
    const view = serializeFor(vaultState(), "p3");
    expect(view.self.vault).toBeUndefined();
    expect(view.self.informantProbability).toBe(0);
  });

  it("el déficit es público si la bóveda quedó CLARA", () => {
    expect(serializeFor(vaultState({ vaultBlind: false }), "p3").heist?.totalDeficit).toBe(1200);
  });

  it("el déficit se OCULTA si la bóveda quedó a ciegas", () => {
    expect(serializeFor(vaultState({ vaultBlind: true }), "p3").heist?.totalDeficit).toBeNull();
  });
});
