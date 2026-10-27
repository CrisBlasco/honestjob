import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

// SELF = el propio Worker desplegado en el workerd de pruebas (con sus bindings reales).
describe("honor-server", () => {
  it("responde ok en la raíz", async () => {
    const res = await SELF.fetch("https://example.com/");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("honor-server: ok");
  });

  it("enruta a la sala (Durable Object) y devuelve la vista inicial", async () => {
    const res = await SELF.fetch("https://example.com/room/ABCD");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ phase: "lobby", round: 0, loot: 80_000 });
  });

  it("la misma sala siempre va al mismo Durable Object (estado estable)", async () => {
    const a = await (await SELF.fetch("https://example.com/room/ABCD")).json();
    const b = await (await SELF.fetch("https://example.com/room/ABCD")).json();
    expect(a).toEqual(b);
  });
});
