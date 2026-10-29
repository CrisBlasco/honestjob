import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { insertMagicLink } from "../src/auth/repository";
import { hashToken } from "../src/auth/tokens";

let n = 0;
const uniqueEmail = () => `user${Date.now()}_${n++}@example.com`;

function post(path: string, body: unknown, cookie?: string): Promise<Response> {
  return SELF.fetch(`https://example.com${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  });
}

function get(path: string, cookie?: string): Promise<Response> {
  return SELF.fetch(`https://example.com${path}`, cookie ? { headers: { Cookie: cookie } } : {});
}

function cookieFrom(res: Response): string {
  const setCookie = res.headers.get("Set-Cookie") ?? "";
  const match = setCookie.match(/hsid=([^;]+)/);
  if (!match) throw new Error("sin cookie de sesión");
  return `hsid=${match[1]}`;
}

function tokenFromLink(link: string): string {
  return new URL(link).searchParams.get("token") as string;
}

describe("registro + magic link + sesión", () => {
  it("register → verify → sesión → /auth/me", async () => {
    const email = uniqueEmail();
    const reg = (await (
      await post("/auth/register", { email, nickname: "LaViuda", consentTerms: true, ageOk: true })
    ).json()) as { ok: boolean; devLink?: string };
    expect(reg.ok).toBe(true);
    expect(reg.devLink).toBeTruthy(); // en test no hay Resend → el enlace vuelve para poder abrirlo

    const verifyRes = await get(`/auth/verify?token=${tokenFromLink(reg.devLink as string)}`);
    expect(verifyRes.status).toBe(200);
    const verified = (await verifyRes.json()) as { userId: string; nickname: string };
    expect(verified.nickname).toBe("LaViuda");

    const cookie = cookieFrom(verifyRes);
    const me = (await (await get("/auth/me", cookie)).json()) as {
      userId: string;
      nickname: string;
    };
    expect(me.userId).toBe(verified.userId);
    expect(me.nickname).toBe("LaViuda");
  });

  it("el magic link es de UN SOLO USO", async () => {
    const email = uniqueEmail();
    const reg = (await (
      await post("/auth/register", {
        email,
        nickname: "ElCerebro",
        consentTerms: true,
        ageOk: true,
      })
    ).json()) as { devLink: string };
    const token = tokenFromLink(reg.devLink);

    expect((await get(`/auth/verify?token=${token}`)).status).toBe(200);
    expect((await get(`/auth/verify?token=${token}`)).status).toBe(400); // segundo intento falla
  });

  it("rechaza el alta sin aceptar los términos (RGPD)", async () => {
    const res = await post("/auth/register", {
      email: uniqueEmail(),
      nickname: "SinConsentir",
      consentTerms: false,
      ageOk: true,
    });
    expect(res.status).toBe(400);
  });

  it("rechaza el alta sin confirmar la edad mínima (age gate 14+)", async () => {
    const res = await post("/auth/register", {
      email: uniqueEmail(),
      nickname: "SinEdad",
      consentTerms: true,
      // ageOk ausente → debe fallar el age gate (LOPDGDD España, art. 7).
    });
    expect(res.status).toBe(400);
  });

  it("un token caducado no verifica", async () => {
    const email = uniqueEmail();
    // Alta para tener userId, pero insertamos a mano un token ya caducado.
    await post("/auth/register", { email, nickname: "Tarde", consentTerms: true, ageOk: true });
    const expiredToken = "token-caducado-de-prueba";
    await insertMagicLink(env.DB, {
      tokenHash: await hashToken(expiredToken),
      userId: crypto.randomUUID(),
      email,
      roomCode: null,
      expiresAt: Date.now() - 1,
    });
    expect((await get(`/auth/verify?token=${expiredToken}`)).status).toBe(400);
  });

  it("logout invalida la sesión", async () => {
    const email = uniqueEmail();
    const reg = (await (
      await post("/auth/register", { email, nickname: "Fugaz", consentTerms: true, ageOk: true })
    ).json()) as { devLink: string };
    const cookie = cookieFrom(await get(`/auth/verify?token=${tokenFromLink(reg.devLink)}`));

    expect((await get("/auth/me", cookie)).status).toBe(200);
    await post("/auth/logout", {}, cookie);
    expect((await get("/auth/me", cookie)).status).toBe(401); // sesión borrada
  });

  it("no filtra secretos: la respuesta de verify no trae el token ni el hash en el cuerpo", async () => {
    const email = uniqueEmail();
    const reg = (await (
      await post("/auth/register", { email, nickname: "Discreta", consentTerms: true, ageOk: true })
    ).json()) as { devLink: string };
    const token = tokenFromLink(reg.devLink);
    const verifyRes = await get(`/auth/verify?token=${token}`);
    const rawBody = await verifyRes.text();
    expect(rawBody).not.toContain("tokenHash");
    expect(rawBody).not.toContain(token); // el token de sesión va en Set-Cookie, nunca en el cuerpo
  });
});
