import { describe, expect, it } from "vitest";
import { createRoom, startGame } from "./machine";
import {
  DEV_MIN_PLAYERS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  assignRoles,
  createRng,
  minPlayersFor,
  rolePresetFor,
  validateRoleSetup,
  vultureCountFor,
} from "./roles";
import type { RoomConfig, RoomState } from "./state";

const baseConfig: RoomConfig = {
  vulturesCount: 0,
  lookoutEnabled: false,
  crewsEnabled: false,
  phaseDurationMinutes: 60,
};

/** Sala en `roleAssignment` con `playerCount` jugadores, lista para `assignRoles`. */
function roomReadyToAssign(
  playerCount: number,
  lookoutEnabled: boolean,
  devSmallGame = false,
): RoomState {
  let state = createRoom({
    code: "ABCD",
    hostUserId: "u0",
    config: { ...baseConfig, lookoutEnabled, devSmallGame },
  });
  for (let i = 0; i < playerCount; i++) {
    state = {
      ...state,
      players: [
        ...state.players,
        {
          id: `p${i}`,
          userId: `u${i}`,
          nickname: `nick${i}`,
          role: "loyal",
          isLookout: false,
          status: "alive",
          stashTotal: 0,
          heatTotal: 0,
        },
      ],
    };
  }
  return startGame(state); // valida y pasa a roleAssignment
}

describe("dev small game (devSmallGame) — mínimo 4 SOLO en dev", () => {
  it("minPlayersFor: 5 en producción, 4 en dev", () => {
    expect(minPlayersFor(false)).toBe(MIN_PLAYERS);
    expect(minPlayersFor(true)).toBe(DEV_MIN_PLAYERS);
    expect(DEV_MIN_PLAYERS).toBe(4);
  });

  it("rolePresetFor(4) lanza sin dev; en dev da 1 buitre y Vigía prohibido", () => {
    expect(() => rolePresetFor(4)).toThrow();
    const preset = rolePresetFor(4, true);
    expect(preset.baseVultures).toBe(1);
    expect(preset.vulturesWithLookout).toBeNull();
    expect(vultureCountFor(4, false, true)).toBe(1);
    expect(() => validateRoleSetup(4, true, true)).toThrow(); // el Vigía sigue prohibido con 4
  });

  it("assignRoles reparte exactamente 1 buitre con 4 jugadores en una sala dev", () => {
    const state = roomReadyToAssign(4, false, true);
    const assigned = assignRoles(state, { seed: 1 });
    expect(assigned.players.filter((p) => p.role === "vulture")).toHaveLength(1);
  });
});

describe("rolePresetFor / vultureCountFor (tabla — bordes)", () => {
  it("límites del rango MVP derivados de la tabla", () => {
    expect(MIN_PLAYERS).toBe(5);
    expect(MAX_PLAYERS).toBe(20);
  });

  it("buitres sin Vigía por tramo", () => {
    expect(vultureCountFor(5, false)).toBe(1);
    expect(vultureCountFor(7, false)).toBe(1);
    expect(vultureCountFor(8, false)).toBe(1);
    expect(vultureCountFor(12, false)).toBe(2);
    expect(vultureCountFor(20, false)).toBe(4);
  });

  it("con Vigía se suma +1 buitre (desde N≥8)", () => {
    expect(vultureCountFor(8, true)).toBe(2);
    expect(vultureCountFor(12, true)).toBe(3);
    expect(vultureCountFor(20, true)).toBe(5);
  });

  it("lanza si se pide el nº de buitres con Vigía donde está prohibido (5–7)", () => {
    expect(() => vultureCountFor(5, true)).toThrow();
    expect(() => vultureCountFor(7, true)).toThrow();
  });

  it("la política del Vigía es forbidden en 5–7", () => {
    expect(rolePresetFor(5).lookoutPolicy).toBe("forbidden");
    expect(rolePresetFor(7).lookoutPolicy).toBe("forbidden");
    expect(rolePresetFor(8).lookoutPolicy).toBe("optional");
    expect(rolePresetFor(12).lookoutPolicy).toBe("recommended");
  });
});

describe("validateRoleSetup", () => {
  it("lanza fuera del rango 5–20", () => {
    expect(() => validateRoleSetup(4, false)).toThrow();
    expect(() => validateRoleSetup(21, false)).toThrow();
  });

  it("lanza si el Vigía está activo donde está prohibido (5–7)", () => {
    expect(() => validateRoleSetup(5, true)).toThrow();
    expect(() => validateRoleSetup(7, true)).toThrow();
  });

  it("acepta configuraciones válidas", () => {
    expect(() => validateRoleSetup(5, false)).not.toThrow();
    expect(() => validateRoleSetup(8, true)).not.toThrow();
  });
});

describe("createRng", () => {
  it("es determinista: misma semilla → misma secuencia", () => {
    const a = createRng(123);
    const b = createRng(123);
    const seqA = [a(), a(), a()];
    const seqB = [b(), b(), b()];
    expect(seqA).toEqual(seqB);
    for (const n of seqA) {
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  it("semillas distintas → secuencias distintas", () => {
    expect(createRng(1)()).not.toBe(createRng(2)());
  });
});

describe("assignRoles", () => {
  it("exige la fase roleAssignment", () => {
    const lobby = createRoom({ code: "ABCD", hostUserId: "u0", config: baseConfig });
    expect(() => assignRoles(lobby, { seed: 1 })).toThrow();
  });

  it("asigna el nº de buitres de la tabla y guarda la semilla", () => {
    const s = assignRoles(roomReadyToAssign(9, false), { seed: 42 });
    expect(s.seed).toBe(42);
    expect(s.config.vulturesCount).toBe(2);
    expect(s.players.filter((p) => p.role === "vulture")).toHaveLength(2);
    expect(s.players.filter((p) => p.isLookout)).toHaveLength(0);
  });

  it("con Vigía: +1 buitre y EXACTAMENTE un Vigía, siempre honrado", () => {
    const s = assignRoles(roomReadyToAssign(9, true), { seed: 42 });
    expect(s.config.vulturesCount).toBe(3);
    expect(s.players.filter((p) => p.role === "vulture")).toHaveLength(3);
    const lookouts = s.players.filter((p) => p.isLookout);
    expect(lookouts).toHaveLength(1);
    expect(lookouts[0]?.role).toBe("loyal"); // el Vigía NUNCA es buitre
  });

  it("es determinista: misma semilla → mismo reparto exacto", () => {
    const a = assignRoles(roomReadyToAssign(12, true), { seed: 777 });
    const b = assignRoles(roomReadyToAssign(12, true), { seed: 777 });
    expect(a.players.map((p) => [p.id, p.role, p.isLookout])).toEqual(
      b.players.map((p) => [p.id, p.role, p.isLookout]),
    );
  });

  it("no muta el estado de entrada", () => {
    const input = roomReadyToAssign(8, false);
    const snapshot = JSON.stringify(input);
    assignRoles(input, { seed: 5 });
    expect(JSON.stringify(input)).toBe(snapshot);
  });
});
