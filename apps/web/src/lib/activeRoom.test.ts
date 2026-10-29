import { afterEach, describe, expect, it } from "vitest";
import { clearActiveRoom, getActiveRoom, saveActiveRoom } from "./activeRoom";

afterEach(() => clearActiveRoom());

describe("activeRoom — sala activa recordada para la re-entrada", () => {
  it("guarda y recupera el código", () => {
    saveActiveRoom("ABCD");
    expect(getActiveRoom()).toBe("ABCD");
  });

  it("ignora un código vacío", () => {
    saveActiveRoom("");
    expect(getActiveRoom()).toBeNull();
  });

  it("clear olvida la sala (no rebota desde la landing)", () => {
    saveActiveRoom("ABCD");
    clearActiveRoom();
    expect(getActiveRoom()).toBeNull();
  });
});
