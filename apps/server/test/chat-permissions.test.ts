// Tests UNITARIOS de la lógica PURA del chat: permisos por canal (rol×estado×fase) y rate-limit.
// Es el nivel crítico de la regla de oro: el conclave jamás es visible para honrados ni caídos.

import type { ServerChatMessage } from "@repo/contract";
import type { PlayerState, RoomState } from "@repo/rules";
import { describe, expect, it } from "vitest";
import {
  canReceiveChannel,
  canSendToChannel,
  isAliveVulture,
  receivableChannels,
} from "../src/chat/permissions";
import { CHAT_RATE_LIMIT_MAX, checkRateLimit } from "../src/chat/rate-limit";
import { CHAT_HISTORY_LIMIT, appendTrimmed } from "../src/chat/room-chat";

function player(overrides: Partial<PlayerState>): PlayerState {
  return {
    id: overrides.userId ?? "p",
    userId: overrides.userId ?? "p",
    nickname: "Nick",
    role: "loyal",
    isLookout: false,
    status: "alive",
    stashTotal: 0,
    heatTotal: 0,
    ...overrides,
  };
}

function room(
  phase: RoomState["phase"],
  step: RoomState["step"],
  players: PlayerState[],
): RoomState {
  return {
    code: "ROOM",
    hostUserId: "host",
    phase,
    step,
    round: 1,
    deadline: null,
    loot: 0,
    seed: 1,
    config: {
      vulturesCount: 1,
      lookoutEnabled: false,
      crewsEnabled: false,
      phaseDurationMinutes: 480,
    },
    players,
    heist: null,
    day: null,
    meritByPlayer: {},
    recruitmentSpent: false,
    recruitmentHappened: false,
    board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
    chronicle: [],
  };
}

const vultureAlive = player({ userId: "v1", role: "vulture", status: "alive" });
const vultureDead = player({ userId: "v2", role: "vulture", status: "detained" });
const loyalAlive = player({ userId: "l1", role: "loyal", status: "alive" });
const loyalDead = player({ userId: "l2", role: "loyal", status: "expelled" });
const roster = [vultureAlive, vultureDead, loyalAlive, loyalDead];

describe("permisos del CONCLAVE (🙈 — solo buitres vivos)", () => {
  const night = room("night", "conclave", roster);

  it("un buitre vivo puede ENVIAR en el conclave durante night/conclave", () => {
    expect(canSendToChannel(night, "v1", "conclave")).toBe(true);
  });

  it("un honrado NUNCA puede enviar al conclave", () => {
    expect(canSendToChannel(night, "l1", "conclave")).toBe(false);
  });

  it("un buitre CAÍDO no puede enviar al conclave", () => {
    expect(canSendToChannel(night, "v2", "conclave")).toBe(false);
  });

  it("un buitre vivo puede enviar al conclave durante la NOCHE (una ventana), pero no en el día", () => {
    const night = room("night", "recon", roster);
    const day = room("day", "amanecer", roster);
    expect(canSendToChannel(night, "v1", "conclave")).toBe(true);
    expect(canSendToChannel(day, "v1", "conclave")).toBe(false);
  });

  it("solo un buitre vivo puede RECIBIR el conclave (honrados y caídos nunca)", () => {
    expect(canReceiveChannel(night, "v1", "conclave")).toBe(true);
    expect(canReceiveChannel(night, "v2", "conclave")).toBe(false); // buitre caído
    expect(canReceiveChannel(night, "l1", "conclave")).toBe(false); // honrado vivo
    expect(canReceiveChannel(night, "l2", "conclave")).toBe(false); // honrado caído
  });

  it("recibir el conclave es independiente de la fase (un honrado nunca lo ve, aun reconectando de día)", () => {
    const day = room("day", "reckoning", roster);
    expect(canReceiveChannel(day, "l1", "conclave")).toBe(false);
    expect(canReceiveChannel(day, "v1", "conclave")).toBe(true);
  });
});

describe("permisos del canal GENERAL (toda la partida, decidido 2026-11-05)", () => {
  const day = room("day", "reckoning", roster);

  it("un vivo puede ENVIAR en general durante day/reckoning", () => {
    expect(canSendToChannel(day, "l1", "general")).toBe(true);
    expect(canSendToChannel(day, "v1", "general")).toBe(true);
  });

  it("un caído TAMBIÉN puede enviar en general (el veto vive en las acciones, no en el chat)", () => {
    expect(canSendToChannel(day, "l2", "general")).toBe(true);
    expect(canSendToChannel(day, "v2", "general")).toBe(true);
  });

  it("se puede enviar en general de noche (el canal vive toda la partida)", () => {
    const night = room("night", "conclave", roster);
    expect(canSendToChannel(night, "l1", "general")).toBe(true);
    expect(canSendToChannel(night, "l2", "general")).toBe(true);
  });

  it("fuera de la partida (lobby/terminada) o sin estar en la sala, no se envía en general", () => {
    expect(canSendToChannel(room("lobby", null, roster), "l1", "general")).toBe(false);
    expect(canSendToChannel(room("finished", null, roster), "l1", "general")).toBe(false);
    expect(canSendToChannel(day, "desconocido", "general")).toBe(false);
  });

  it("todos los de la sala pueden RECIBIR general (incluidos los caídos como lectores)", () => {
    expect(canReceiveChannel(day, "l1", "general")).toBe(true);
    expect(canReceiveChannel(day, "l2", "general")).toBe(true); // caído: lector
    expect(canReceiveChannel(day, "v2", "general")).toBe(true);
  });

  it("un usuario que no está en la sala no recibe ningún canal", () => {
    expect(canReceiveChannel(day, "desconocido", "general")).toBe(false);
    expect(canReceiveChannel(day, "desconocido", "conclave")).toBe(false);
  });
});

describe("receivableChannels y helpers", () => {
  it("un buitre vivo recibe general y conclave; un honrado solo general", () => {
    const night = room("night", "conclave", roster);
    expect(receivableChannels(night, "v1").sort()).toEqual(["conclave", "general"]);
    expect(receivableChannels(night, "l1")).toEqual(["general"]);
    expect(receivableChannels(night, "l2")).toEqual(["general"]); // caído: lector del general
  });

  it("isAliveVulture distingue bien", () => {
    expect(isAliveVulture(vultureAlive)).toBe(true);
    expect(isAliveVulture(vultureDead)).toBe(false);
    expect(isAliveVulture(loyalAlive)).toBe(false);
    expect(isAliveVulture(null)).toBe(false);
  });
});

describe("rate-limit (ventana deslizante)", () => {
  it("admite hasta el máximo dentro de la ventana", () => {
    let times: number[] = [];
    for (let i = 0; i < CHAT_RATE_LIMIT_MAX; i++) {
      const r = checkRateLimit(times, 1000 + i);
      expect(r.allowed).toBe(true);
      times = r.timestamps;
    }
    // El siguiente, dentro de la misma ventana, se rechaza.
    const over = checkRateLimit(times, 1000 + CHAT_RATE_LIMIT_MAX);
    expect(over.allowed).toBe(false);
  });

  it("vuelve a admitir cuando los timestamps salen de la ventana", () => {
    const full = Array.from({ length: CHAT_RATE_LIMIT_MAX }, (_, i) => i); // t=0..4
    // 20 s después (fuera de la ventana de 10 s): se admite y la ventana se vacía de los viejos.
    const r = checkRateLimit(full, 20_000);
    expect(r.allowed).toBe(true);
    expect(r.timestamps).toEqual([20_000]);
  });

  it("al rechazar no añade el timestamp nuevo (solo mantiene la ventana)", () => {
    const full = [1, 2, 3, 4, 5];
    const r = checkRateLimit(full, 6);
    expect(r.allowed).toBe(false);
    expect(r.timestamps).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("historial del chat (catch-up)", () => {
  const msg = (i: number): ServerChatMessage => ({
    id: `m${i}`,
    channel: "conclave",
    senderId: "v1",
    senderNickname: "Nick",
    text: `t${i}`,
    timestamp: i,
  });

  it("recorta a los últimos CHAT_HISTORY_LIMIT mensajes", () => {
    let history: ServerChatMessage[] = [];
    for (let i = 0; i < CHAT_HISTORY_LIMIT + 10; i++) history = appendTrimmed(history, msg(i));
    expect(history).toHaveLength(CHAT_HISTORY_LIMIT);
    // Conserva los más recientes (el último añadido es el final).
    expect(history[history.length - 1]?.id).toBe(`m${CHAT_HISTORY_LIMIT + 9}`);
    expect(history[0]?.id).toBe(`m${10}`);
  });

  it("por debajo del límite, solo añade", () => {
    const history = appendTrimmed([msg(1), msg(2)], msg(3));
    expect(history.map((m) => m.id)).toEqual(["m1", "m2", "m3"]);
  });
});
