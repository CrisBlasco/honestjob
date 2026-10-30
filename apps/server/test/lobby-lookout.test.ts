import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

// El Vigía requiere 8+ jugadores. El host puede arrancar una banda corta quitando el Vigía
// (`op:start` con `disableLookout`): el servidor apaga el dial en la config antes de validar.

let n = 0;
const uniqueEmail = () => `lookout${Date.now()}_${n++}@example.com`;
const uniqueCode = () => `L${Date.now().toString(36).toUpperCase().slice(-5)}${n++}`;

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

/** Crea una sala con Vigía ON y `count` jugadores (banda corta: < 8). No la arranca. */
async function roomWithLookout(count: number): Promise<{ code: string; host: string }> {
  const code = uniqueCode();
  const host = await authenticate("Host");
  await post(`/room/${code}`, { op: "create", lookoutEnabled: true }, host);
  for (let i = 0; i < count - 1; i++) {
    const c = await authenticate(`Jugador${i}`);
    await post(`/room/${code}`, { op: "join" }, c);
  }
  return { code, host };
}

describe("op:start con el Vigía en banda corta (<8)", () => {
  it("sin disableLookout → el servidor rechaza el arranque (400)", async () => {
    const { code, host } = await roomWithLookout(5);
    const res = await post(`/room/${code}`, { op: "start" }, host);
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error?: string }).error).toMatch(/Vigía/);
  });

  it("con disableLookout → arranca (night) y el Vigía queda desactivado", async () => {
    const { code, host } = await roomWithLookout(5);
    const res = await post(`/room/${code}`, { op: "start", disableLookout: true }, host);
    expect(res.status).toBe(200);
    const view = (await res.json()) as { phase: string; config: { lookoutEnabled: boolean } };
    expect(view.phase).toBe("night");
    expect(view.config.lookoutEnabled).toBe(false);
  });
});
