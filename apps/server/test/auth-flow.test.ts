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
  const match = (res.headers.get("Set-Cookie") ?? "").match(/hsid=([^;]+)/);
  if (!match) throw new Error("sin cookie de sesión");
  return `hsid=${match[1]}`;
}

function tokenFromLink(link: string): string {
  return new URL(link).searchParams.get("token") as string;
}

/** Primer paso: pide el enlace y devuelve el token (en test vuelve en `devLink` porque no hay Resend). */
async function requestLinkToken(email: string): Promise<string> {
  const reg = (await (await post("/auth/request-link", { email })).json()) as {
    ok: boolean;
    devLink?: string;
  };
  expect(reg.ok).toBe(true);
  expect(reg.devLink).toBeTruthy();
  return tokenFromLink(reg.devLink as string);
}

describe("onboarding 'email primero' + magic link + sesión", () => {
  it("email NUEVO: request-link → verify pide perfil (sin cookie) → complete-profile → sesión → /auth/me", async () => {
    const email = uniqueEmail();
    const token = await requestLinkToken(email);

    // Cuenta nueva: verify NO abre sesión ni consume el enlace; pide completar el perfil.
    const verifyRes = await get(`/auth/verify?token=${token}`);
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.headers.get("Set-Cookie")).toBeNull();
    expect(((await verifyRes.json()) as { needsProfile?: boolean }).needsProfile).toBe(true);

    // Completar perfil (nick + términos) crea la cuenta y abre sesión.
    const done = await post("/auth/complete-profile", {
      token,
      nickname: "LaViuda",
      consentTerms: true,
    });
    expect(done.status).toBe(200);
    const profile = (await done.json()) as { userId: string; nickname: string };
    expect(profile.nickname).toBe("LaViuda");

    const me = (await (await get("/auth/me", cookieFrom(done))).json()) as {
      userId: string;
      nickname: string;
    };
    expect(me.userId).toBe(profile.userId);
    expect(me.nickname).toBe("LaViuda");
  });

  it("email EXISTENTE: verify inicia sesión directo (sin needsProfile, sin volver a pedir términos)", async () => {
    const email = uniqueEmail();
    const t1 = await requestLinkToken(email);
    await post("/auth/complete-profile", { token: t1, nickname: "Repetida", consentTerms: true });

    const t2 = await requestLinkToken(email);
    const verifyRes = await get(`/auth/verify?token=${t2}`);
    expect(verifyRes.status).toBe(200);
    const verified = (await verifyRes.json()) as { nickname?: string; needsProfile?: boolean };
    expect(verified.needsProfile).toBeUndefined();
    expect(verified.nickname).toBe("Repetida");
    expect(cookieFrom(verifyRes)).toBeTruthy(); // abre sesión directo
  });

  it("anti-enumeración: request-link responde ok exista o no la cuenta", async () => {
    const nuevo = await post("/auth/request-link", { email: uniqueEmail() });
    const existente = uniqueEmail();
    const t = await requestLinkToken(existente);
    await post("/auth/complete-profile", { token: t, nickname: "Ya", consentTerms: true });
    const otra = await post("/auth/request-link", { email: existente });
    expect(nuevo.status).toBe(200);
    expect(otra.status).toBe(200);
  });

  it("el magic link es de UN SOLO USO (se consume al completar el perfil)", async () => {
    const token = await requestLinkToken(uniqueEmail());
    expect(
      (await post("/auth/complete-profile", { token, nickname: "Unica", consentTerms: true }))
        .status,
    ).toBe(200);
    // Segundo intento con el mismo token: ya consumido.
    expect(
      (await post("/auth/complete-profile", { token, nickname: "Otra", consentTerms: true }))
        .status,
    ).toBe(400);
  });

  it("complete-profile rechaza sin aceptar los términos (RGPD)", async () => {
    const token = await requestLinkToken(uniqueEmail());
    const res = await post("/auth/complete-profile", {
      token,
      nickname: "SinConsentir",
      consentTerms: false,
    });
    expect(res.status).toBe(400);
  });

  it("un token caducado no verifica", async () => {
    const expiredToken = "token-caducado-de-prueba";
    await insertMagicLink(env.DB, {
      tokenHash: await hashToken(expiredToken),
      userId: crypto.randomUUID(),
      email: uniqueEmail(),
      roomCode: null,
      expiresAt: Date.now() - 1,
    });
    expect((await get(`/auth/verify?token=${expiredToken}`)).status).toBe(400);
  });

  it("logout invalida la sesión", async () => {
    const token = await requestLinkToken(uniqueEmail());
    const cookie = cookieFrom(
      await post("/auth/complete-profile", { token, nickname: "Fugaz", consentTerms: true }),
    );
    expect((await get("/auth/me", cookie)).status).toBe(200);
    await post("/auth/logout", {}, cookie);
    expect((await get("/auth/me", cookie)).status).toBe(401);
  });

  it("no filtra secretos: complete-profile no trae el token ni el hash en el cuerpo", async () => {
    const token = await requestLinkToken(uniqueEmail());
    const done = await post("/auth/complete-profile", {
      token,
      nickname: "Discreta",
      consentTerms: true,
    });
    const rawBody = await done.text();
    expect(rawBody).not.toContain("tokenHash");
    expect(rawBody).not.toContain(token);
  });
});
