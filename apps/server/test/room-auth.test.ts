import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { getRoomIndex } from "../src/auth/repository";

let n = 0;
const uniqueEmail = () => `room${Date.now()}_${n++}@example.com`;
const uniqueCode = () => `R${Date.now().toString(36).toUpperCase().slice(-5)}${n++}`;

function post(path: string, body: unknown, cookie?: string): Promise<Response> {
  return SELF.fetch(`https://example.com${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  });
}

function cookieFrom(res: Response): string {
  const match = (res.headers.get("Set-Cookie") ?? "").match(/hsid=([^;]+)/);
  if (!match) throw new Error("sin cookie");
  return `hsid=${match[1]}`;
}

/** Alta + verificación → devuelve la cookie de sesión lista para usar. */
async function authenticate(nickname: string): Promise<string> {
  const email = uniqueEmail();
  const reg = (await (
    await post("/auth/register", { email, nickname, consentTerms: true, ageOk: true })
  ).json()) as { devLink: string };
  const token = new URL(reg.devLink).searchParams.get("token") as string;
  return cookieFrom(await SELF.fetch(`https://example.com/auth/verify?token=${token}`));
}

describe("sala con identidad verificada", () => {
  it("rechaza crear/unirse sin sesión (401)", async () => {
    expect((await post(`/room/${uniqueCode()}`, { op: "create" })).status).toBe(401);
    expect((await post(`/room/${uniqueCode()}`, { op: "join" })).status).toBe(401);
  });

  it("crea sala con sesión y registra la fila en RoomIndex", async () => {
    const cookie = await authenticate("ElRelojero");
    const code = uniqueCode();

    const res = await post(`/room/${code}`, { op: "create" }, cookie);
    expect(res.status).toBe(200);
    const view = (await res.json()) as { phase: string; players: unknown[]; self: { id: string } };
    expect(view.phase).toBe("lobby");
    expect(view.players).toHaveLength(1);

    const idx = await getRoomIndex(env.DB, code);
    expect(idx?.status).toBe("lobby");
    expect(idx?.hostUserId).toBe(view.self.id);
  });

  it("el nickname del jugador sale de la cuenta, no del cliente", async () => {
    const cookie = await authenticate("LaFantasma");
    const code = uniqueCode();
    const view = (await (
      await post(`/room/${code}`, { op: "create", nickname: "INTENTO-DE-SUPLANTAR" }, cookie)
    ).json()) as { players: Array<{ nickname: string }> };
    expect(view.players[0]?.nickname).toBe("LaFantasma"); // ignora el nickname del cuerpo
  });

  it("unirse a un código inexistente da error seco (404)", async () => {
    const cookie = await authenticate("ElTopo");
    const res = await post(`/room/${uniqueCode()}`, { op: "join" }, cookie);
    expect(res.status).toBe(404);
  });

  it("dos sesiones distintas se unen a la misma sala", async () => {
    const hostCookie = await authenticate("Host");
    const code = uniqueCode();
    await post(`/room/${code}`, { op: "create" }, hostCookie);

    const guestCookie = await authenticate("Invitado");
    const res = await post(`/room/${code}`, { op: "join" }, guestCookie);
    expect(res.status).toBe(200);
    const view = (await res.json()) as { players: unknown[] };
    expect(view.players).toHaveLength(2);
  });

  it("rechaza empezar con Vigía activo y 5–7 jugadores (tabla), vía el flujo autenticado", async () => {
    // Integración auth → create(lookoutEnabled) → 4 joins → start → 400 (validateRoleSetup, capa 2).
    const hostCookie = await authenticate("Capataz");
    const code = uniqueCode();
    await post(`/room/${code}`, { op: "create", lookoutEnabled: true }, hostCookie);
    for (let i = 0; i < 4; i++) {
      await post(`/room/${code}`, { op: "join" }, await authenticate(`Secuaz${i}`));
    }
    const res = await post(`/room/${code}`, { op: "start" }, hostCookie);
    expect(res.status).toBe(400); // Vigía prohibido en 5–7 → el DO mapea el throw a 400 (sin alarma)
  });
});
