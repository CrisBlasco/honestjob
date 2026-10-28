import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearPendingRoom, loadPendingRoom, savePendingRoom } from "./pendingRoom";

beforeEach(() => sessionStorage.clear());
afterEach(() => sessionStorage.clear());

describe("pendingRoom", () => {
  it("guarda y recupera la sala pendiente del host", () => {
    savePendingRoom({ code: "AB9Z4Q", phaseDurationMinutes: 480, lookoutEnabled: true });
    expect(loadPendingRoom()).toEqual({
      code: "AB9Z4Q",
      phaseDurationMinutes: 480,
      lookoutEnabled: true,
    });
  });

  it("devuelve null cuando no hay nada guardado", () => {
    expect(loadPendingRoom()).toBeNull();
  });

  it("limpia la sala pendiente", () => {
    savePendingRoom({ code: "AB9Z4Q", phaseDurationMinutes: 60, lookoutEnabled: false });
    clearPendingRoom();
    expect(loadPendingRoom()).toBeNull();
  });
});
