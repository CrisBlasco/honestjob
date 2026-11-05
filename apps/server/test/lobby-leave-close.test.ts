import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

// Lobby: un jugador puede ABANDONAR (la sala sigue) y el anfitrión puede CERRAR (libera a todos).
// Ver Decisiones.md §1 ("Lobby: cerrar sala / abandonar", 2026-11-05).

let n = 0;
const uniqueEmail = () => `leaveclose${Date.now()}_${n++}@example.com`;
const uniqueCode = () => `C${Date.now().toString(36).toUpperCase().slice(-5)}${n++}`;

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

async function authenticate(nickname: string): Promise<string> {
  const email = uniqueEmail();
  const reg = (await (await post("/auth/request-link", { email })).json()) as { devLink: string };
  const token = new URL(reg.devLink).searchParams.get("token") as string;
  return cookieFrom(await post("/auth/complete-profile", { token, nickname, consentTerms: true }));
}

/** Crea una sala (sin Vigía) con host + `count-1` invitados. No la arranca. */
async function room(count: number): Promise<{ code: string; host: string; guests: string[] }> {
  const code = uniqueCode();
  const host = await authenticate("Host");
  await post(`/room/${code}`, { op: "create" }, host);
  const guests: string[] = [];
  for (let i = 0; i < count - 1; i++) {
    const c = await authenticate(`Jugador${i}`);
    await post(`/room/${code}`, { op: "join" }, c);
    guests.push(c);
  }
  return { code, host, guests };
}

describe("op:leave — abandonar el lobby", () => {
  it("un invitado abandona → la sala sigue y el roster baja", async () => {
    const { code, host, guests } = await room(3);
    const res = await post(`/room/${code}`, { op: "leave" }, guests[0]);
    expect(res.status).toBe(200);
    expect((await res.json()) as { ok: boolean }).toEqual({ ok: true });

    // El host sigue viendo la sala, ahora con 2 jugadores (host + el otro invitado).
    const view = (await (await post(`/room/${code}`, { op: "view" }, host)).json()) as {
      players: { nickname: string }[];
    };
    expect(view.players).toHaveLength(2);
  });

  it("el anfitrión NO puede abandonar (cierra la sala)", async () => {
    const { code, host } = await room(2);
    const res = await post(`/room/${code}`, { op: "leave" }, host);
    expect(res.status).toBe(409);
  });
});

describe("op:close — cerrar la sala (host)", () => {
  it("el host cierra → la sala deja de existir y no se puede entrar", async () => {
    const { code, host } = await room(3);
    const res = await post(`/room/${code}`, { op: "close" }, host);
    expect(res.status).toBe(200);
    expect((await res.json()) as { ok: boolean }).toEqual({ ok: true });

    // Ya no se puede ver (estado borrado) ni unirse (índice `closed`).
    expect((await post(`/room/${code}`, { op: "view" }, host)).status).toBe(404);
    const newcomer = await authenticate("Tarde");
    const join = await post(`/room/${code}`, { op: "join" }, newcomer);
    expect(join.status).toBe(404);
    expect(((await join.json()) as { error: string }).error).toMatch(/cerr/);
  });

  it("un invitado NO puede cerrar la sala (403)", async () => {
    const { code, guests } = await room(2);
    const res = await post(`/room/${code}`, { op: "close" }, guests[0]);
    expect(res.status).toBe(403);
  });
});
