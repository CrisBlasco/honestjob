import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

let n = 0;
const uniqueEmail = () => `recon${Date.now()}_${n++}@example.com`;
const uniqueCode = () => `N${Date.now().toString(36).toUpperCase().slice(-5)}${n++}`;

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
  const reg = (await (
    await post("/auth/register", { email, nickname, consentTerms: true })
  ).json()) as { devLink: string };
  const token = new URL(reg.devLink).searchParams.get("token") as string;
  return cookieFrom(await SELF.fetch(`https://example.com/auth/verify?token=${token}`));
}

interface ReconView {
  phase: string;
  step: string | null;
  self: { recon?: { questions: Array<{ id: string; options: string[] }>; submitted: boolean } };
}

/** Crea una sala con `n` jugadores autenticados y la arranca. Devuelve code + cookies. */
async function startedRoom(n: number): Promise<{ code: string; cookies: string[] }> {
  const code = uniqueCode();
  const host = await authenticate("Host");
  await post(`/room/${code}`, { op: "create" }, host);
  const cookies = [host];
  for (let i = 0; i < n - 1; i++) {
    const c = await authenticate(`Jugador${i}`);
    await post(`/room/${code}`, { op: "join" }, c);
    cookies.push(c);
  }
  await post(`/room/${code}`, { op: "start" }, host);
  return { code, cookies };
}

const view = async (code: string, cookie: string): Promise<ReconView> =>
  (await (await post(`/room/${code}`, { op: "view" }, cookie)).json()) as ReconView;

describe("flujo del recon (Capa 3 · PR1)", () => {
  it("al empezar, la sala está en night/recon y cada jugador ve SU tanda (sin la respuesta)", async () => {
    const { code, cookies } = await startedRoom(5);
    const v = await view(code, cookies[0] as string);
    expect(v.phase).toBe("night");
    expect(v.step).toBe("recon");
    expect(v.self.recon?.questions.length).toBe(5);
    // No se filtra la verdad en los bytes.
    expect(JSON.stringify(v)).not.toContain("correctIndex");
    expect(JSON.stringify(v)).not.toContain("especial");
  });

  it("cuando TODOS envían su recon, la noche se resuelve y pasa al día", async () => {
    const { code, cookies } = await startedRoom(5);
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      const answers = (v.self.recon?.questions ?? []).map((q) => ({
        questionId: q.id,
        optionIndex: 0,
      }));
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "submitRecon", answers } },
        cookie,
      );
    }
    const after = await view(code, cookies[0] as string);
    expect(after.phase).toBe("day");
  });

  it("marca `submitted` tras enviar y es idempotente (reenviar no rompe)", async () => {
    const { code, cookies } = await startedRoom(5);
    const cookie = cookies[0] as string;
    const v = await view(code, cookie);
    const answers = (v.self.recon?.questions ?? []).map((q) => ({
      questionId: q.id,
      optionIndex: 0,
    }));
    await post(`/room/${code}`, { op: "action", action: { type: "submitRecon", answers } }, cookie);
    await post(`/room/${code}`, { op: "action", action: { type: "submitRecon", answers } }, cookie);
    expect((await view(code, cookie)).self.recon?.submitted).toBe(true);
  });

  it("rechaza una acción malformada (zod) con 400", async () => {
    const { code, cookies } = await startedRoom(5);
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "submitRecon", answers: [] } }, // answers vacío viola el mínimo
      cookies[0] as string,
    );
    expect(res.status).toBe(400);
  });

  it("rechaza una acción aún no implementada (p. ej. setCut) con 400", async () => {
    const { code, cookies } = await startedRoom(5);
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "setCut", amount: 100 } },
      cookies[0] as string,
    );
    expect(res.status).toBe(400);
  });

  it("un no-Vigía que intenta vigilar recibe 400", async () => {
    const { code, cookies } = await startedRoom(5); // 5 jugadores → Vigía prohibido, nadie es Vigía
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "chooseWatchTarget", targetPlayerId: "x" } },
      cookies[1] as string,
    );
    expect(res.status).toBe(400);
  });
});
