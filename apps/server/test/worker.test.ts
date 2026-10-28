import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

function op(code: string, body: unknown): Promise<Response> {
  return SELF.fetch(`https://example.com/room/${code}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// Nota: el camino feliz de `start` (que programa una DO Alarm futura) NO se prueba aquí: el pool de
// Workers no puede cerrar el storage aislado del test con una alarma pendiente. La transición
// roleAssignment→night la cubren los tests puros de @repo/rules (advance/startGame, 100 %).

describe("honor-server", () => {
  it("responde ok en la raíz", async () => {
    const res = await SELF.fetch("https://example.com/");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("honor-server: ok");
  });

  it("crea sala, admite jugadores y sirve la vista del lobby", async () => {
    const created = await op("ABCD", { op: "create", userId: "u0", nickname: "Host" });
    expect(created.status).toBe(200);
    expect(await created.json()).toMatchObject({ phase: "lobby", round: 0, self: { id: "u0" } });

    for (let i = 1; i <= 4; i++) {
      await op("ABCD", { op: "join", userId: `u${i}`, nickname: `Jugador ${i}` });
    }

    const view = (await (await op("ABCD", { op: "view", userId: "u0" })).json()) as {
      phase: string;
      players: unknown[];
    };
    expect(view.phase).toBe("lobby");
    expect(view.players).toHaveLength(5);
  });

  it("rechaza unirse a una sala inexistente", async () => {
    const res = await op("NOPE", { op: "join", userId: "x", nickname: "X" });
    expect(res.status).toBe(404);
  });

  it("no deja empezar sin el mínimo de jugadores", async () => {
    await op("WXYZ", { op: "create", userId: "h", nickname: "Host" });
    const res = await op("WXYZ", { op: "start", userId: "h" });
    expect(res.status).toBe(400); // startGame lanza → el DO lo mapea a 400 (sin alarma)
  });

  it("acepta lookoutEnabled al crear y lo rechaza al empezar si es inválido (5–7)", async () => {
    // El Vigía está PROHIBIDO en 5–7: la validación de la tabla salta en `start` (antes de la alarma).
    await op("ROOK", { op: "create", userId: "h", nickname: "Host", lookoutEnabled: true });
    for (let i = 1; i <= 4; i++) {
      await op("ROOK", { op: "join", userId: `u${i}`, nickname: `Jugador ${i}` });
    }
    const res = await op("ROOK", { op: "start", userId: "h" });
    expect(res.status).toBe(400); // validateRoleSetup lanza → 400, sin programar alarma
  });
});
