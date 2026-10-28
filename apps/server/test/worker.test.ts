import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

// El camino feliz de `start` (que programa una DO Alarm futura) NO se prueba aquí: el pool de
// Workers no puede cerrar el storage aislado del test con una alarma pendiente. La transición
// roleAssignment→night la cubren los tests puros de @repo/rules. Aquí: raíz + auth gate.

describe("honor-server", () => {
  it("responde ok en la raíz", async () => {
    const res = await SELF.fetch("https://example.com/");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("honor-server: ok");
  });

  it("las rutas de sala exigen sesión (401 sin cookie)", async () => {
    const res = await SELF.fetch("https://example.com/room/ABCD", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ op: "view" }),
    });
    expect(res.status).toBe(401);
  });

  it("una ruta de auth desconocida responde 404", async () => {
    const res = await SELF.fetch("https://example.com/auth/nope");
    expect(res.status).toBe(404);
  });
});
