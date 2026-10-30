import { setLocale } from "@/lib/i18n";
import type { RoomView } from "@repo/contract";
import { beforeEach, describe, expect, it } from "vitest";
import { helpText } from "./HowToPlay";
import { makeRoomView } from "./testFixtures";

beforeEach(() => setLocale("es"));

function room(role: "loyal" | "vulture", isLookout = false): RoomView {
  return makeRoomView({ self: { ...makeRoomView().self, role, isLookout } });
}

describe("TIP-01 · ayuda por fase (helpText)", () => {
  it("el Tablón no necesita rol (room opcional)", () => {
    expect(helpText("tablon")).toMatch(/muro de pruebas/);
  });

  it("recon HONRADO no menciona tajada/conclave/picotear (no-filtración)", () => {
    const t = helpText("recon", room("loyal")) ?? "";
    expect(t).not.toMatch(/tajada|conclave|picotea/i);
    expect(t).toMatch(/plano/i);
  });

  it("recon BUITRE sí habla de su tajada", () => {
    expect(helpText("recon", room("vulture"))).toMatch(/tajada/i);
  });

  it("el Vigía tiene su propia ayuda en recon (elegir a quién vigilar)", () => {
    expect(helpText("recon", room("loyal", true))).toMatch(/vigilar/i);
  });

  it("ajuste honrado no filtra conclave/tajada", () => {
    const t = helpText("ajuste", room("loyal")) ?? "";
    expect(t).not.toMatch(/tajada|conclave/i);
  });
});
