import { describe, expect, it } from "vitest";
import { clientAction, roomCode } from "./actions";

describe("roomCode", () => {
  it("acepta un código válido en mayúsculas", () => {
    expect(roomCode.safeParse("ABCD").success).toBe(true);
  });

  it("rechaza minúsculas o longitud fuera de rango", () => {
    expect(roomCode.safeParse("abcd").success).toBe(false);
    expect(roomCode.safeParse("ABC").success).toBe(false);
    expect(roomCode.safeParse("ABCDEFGHI").success).toBe(false);
  });
});

describe("clientAction", () => {
  it("acepta acciones bien formadas", () => {
    expect(clientAction.safeParse({ type: "joinRoom", code: "ABCD" }).success).toBe(true);
    expect(clientAction.safeParse({ type: "castVote", targetPlayerId: "p1" }).success).toBe(true);
    expect(
      clientAction.safeParse({ type: "chooseWatchTarget", targetPlayerId: "p2" }).success,
    ).toBe(true);
    expect(
      clientAction.safeParse({ type: "sendChat", channel: "conclave", text: "hola" }).success,
    ).toBe(true);
  });

  it("rechaza un type desconocido", () => {
    expect(clientAction.safeParse({ type: "nope" }).success).toBe(false);
  });

  it("rechaza una duración de fase fuera de los presets", () => {
    expect(
      clientAction.safeParse({ type: "updateConfig", config: { phaseDurationMinutes: 7 } }).success,
    ).toBe(false);
    expect(
      clientAction.safeParse({ type: "updateConfig", config: { phaseDurationMinutes: 60 } })
        .success,
    ).toBe(true);
  });

  it("rechaza chat vacío o demasiado largo", () => {
    expect(clientAction.safeParse({ type: "sendChat", channel: "general", text: "" }).success).toBe(
      false,
    );
  });
});
