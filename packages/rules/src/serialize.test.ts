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
  config: { vulturesCount: 2, lookoutEnabled: true, crewsEnabled: false, phaseDurationMinutes: 60 },
  players: [
    player({ id: "p1", role: "vulture", heatTotal: 30, stashTotal: 80 }),
    player({ id: "p2", role: "vulture" }),
    player({ id: "p3", role: "loyal", isLookout: true }),
    player({ id: "p4", role: "loyal", status: "detained" }), // caído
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
