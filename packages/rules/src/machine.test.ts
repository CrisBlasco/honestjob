import { describe, expect, it } from "vitest";
import {
  addPlayer,
  advance,
  canStart,
  createRoom,
  removePlayer,
  startGame,
  stepFor,
} from "./machine";
import { MIN_PLAYERS } from "./roles";
import type { RoomConfig, RoomState } from "./state";

const config: RoomConfig = {
  vulturesCount: 1,
  lookoutEnabled: false,
  crewsEnabled: false,
  phaseDurationMinutes: 60,
};

function roomWith(playerCount: number): RoomState {
  let state = createRoom({ code: "ABCD", hostUserId: "u0", config });
  for (let i = 0; i < playerCount; i++) {
    state = addPlayer(state, { id: `p${i}`, userId: `u${i}`, nickname: `nick${i}` });
  }
  return state;
}

describe("canStart / startGame — dev small game (mínimo 4 solo en dev)", () => {
  function devRoom(playerCount: number): RoomState {
    let state = createRoom({
      code: "DEV4",
      hostUserId: "u0",
      config: { ...config, devSmallGame: true },
    });
    for (let i = 0; i < playerCount; i++) {
      state = addPlayer(state, { id: `p${i}`, userId: `u${i}`, nickname: `nick${i}` });
    }
    return state;
  }

  it("una sala NORMAL no puede empezar con 4 jugadores", () => {
    expect(canStart(roomWith(4))).toBe(false);
    expect(() => startGame(roomWith(4))).toThrow();
  });

  it("una sala DEV sí puede empezar con 4 jugadores", () => {
    expect(canStart(devRoom(4))).toBe(true);
    expect(startGame(devRoom(4)).phase).toBe("roleAssignment");
  });

  it("ni siquiera en dev se puede empezar con 3", () => {
    expect(canStart(devRoom(3))).toBe(false);
    expect(() => startGame(devRoom(3))).toThrow();
  });
});

describe("createRoom", () => {
  it("arranca en lobby, sin ronda, sin reloj y sin jugadores", () => {
    const s = createRoom({ code: "ABCD", hostUserId: "u0", config });
    expect(s).toMatchObject({ phase: "lobby", round: 0, deadline: null, loot: 0, players: [] });
  });
});

describe("addPlayer", () => {
  it("añade jugadores vivos y honrados por defecto", () => {
    const s = roomWith(2);
    expect(s.players).toHaveLength(2);
    expect(s.players[0]).toMatchObject({ role: "loyal", status: "alive", stashTotal: 0 });
  });

  it("es idempotente por userId (no duplica)", () => {
    let s = roomWith(1);
    s = addPlayer(s, { id: "x", userId: "u0", nickname: "otro" });
    expect(s.players).toHaveLength(1);
  });

  it("rechaza unirse fuera del lobby", () => {
    const s = advance(startGame(roomWith(MIN_PLAYERS)), 0); // ya en night
    expect(() => addPlayer(s, { id: "pX", userId: "uX", nickname: "tarde" })).toThrow();
  });
});

describe("removePlayer (abandono del lobby)", () => {
  it("quita al jugador indicado y deja al resto", () => {
    const s = removePlayer(roomWith(3), "u1");
    expect(s.players.map((p) => p.userId)).toEqual(["u0", "u2"]);
  });

  it("es idempotente si el jugador no está", () => {
    const s = roomWith(2);
    expect(removePlayer(s, "nadie").players).toHaveLength(2);
  });

  it("rechaza abandonar fuera del lobby", () => {
    const s = advance(startGame(roomWith(MIN_PLAYERS)), 0); // ya en night
    expect(() => removePlayer(s, "u0")).toThrow();
  });
});

describe("canStart / startGame", () => {
  it("no se puede empezar con menos del mínimo", () => {
    expect(canStart(roomWith(MIN_PLAYERS - 1))).toBe(false);
    expect(() => startGame(roomWith(MIN_PLAYERS - 1))).toThrow();
  });

  it("empieza con el mínimo → roleAssignment sin reloj", () => {
    const s = startGame(roomWith(MIN_PLAYERS));
    expect(s).toMatchObject({ phase: "roleAssignment", deadline: null });
  });

  it("rechaza empezar si el Vigía está activo con 5–7 jugadores (prohibido por la tabla)", () => {
    let s = createRoom({
      code: "ABCD",
      hostUserId: "u0",
      config: { ...config, lookoutEnabled: true },
    });
    for (let i = 0; i < 6; i++) {
      s = addPlayer(s, { id: `p${i}`, userId: `u${i}`, nickname: `nick${i}` });
    }
    expect(() => startGame(s)).toThrow();
  });
});

describe("advance", () => {
  const now = 1_000_000;
  const durationMs = config.phaseDurationMinutes * 60_000;

  it("roleAssignment → night (ronda 1) con reloj", () => {
    const s = advance(startGame(roomWith(MIN_PLAYERS)), now);
    expect(s).toMatchObject({ phase: "night", round: 1, deadline: now + durationMs });
  });

  it("night → day (misma ronda) y day → night (ronda +1)", () => {
    const night = advance(startGame(roomWith(MIN_PLAYERS)), now);
    const day = advance(night, now);
    expect(day).toMatchObject({ phase: "day", round: 1 });
    const night2 = advance(day, now);
    expect(night2).toMatchObject({ phase: "night", round: 2 });
  });

  it("no se puede avanzar desde lobby ni finished", () => {
    expect(() => advance(roomWith(MIN_PLAYERS), now)).toThrow();
    expect(() => advance({ ...roomWith(MIN_PLAYERS), phase: "finished" }, now)).toThrow();
  });
});

describe("stepFor", () => {
  it("mapea ventana → paso inicial", () => {
    expect(stepFor("night", 2)).toBe("recon");
    expect(stepFor("day", 1)).toBe("amanecer");
    expect(stepFor("lobby", 0)).toBeNull();
    expect(stepFor("finished", 3)).toBeNull();
  });

  it("la 1ª noche abre en `reveal` (reparto de rol); las siguientes en `recon`", () => {
    expect(stepFor("night", 1)).toBe("reveal");
    expect(stepFor("night", 2)).toBe("recon");
  });
});
