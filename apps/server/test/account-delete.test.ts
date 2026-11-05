// Borrado de cuenta REAL (RGPD art. 17). Verifica que tras POST /auth/account/delete el usuario y todas
// sus filas asociadas (Session, MagicLinkToken, PushSubscription) DESAPARECEN de D1, y que la sesión
// queda invalidada (la cookie ya no sirve → 401 en /auth/me).
import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { insertMagicLink } from "../src/auth/repository";
import { hashToken } from "../src/auth/tokens";
import { persistGameResults } from "../src/stats/repository";

let n = 0;
const uniqueEmail = () => `del${Date.now()}_${n++}@example.com`;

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

/** Alta → verifica → devuelve { userId, cookie } de una sesión válida. */
async function makeSession(nickname: string): Promise<{ userId: string; cookie: string }> {
  const email = uniqueEmail();
  const reg = (await (await post("/auth/request-link", { email })).json()) as { devLink: string };
  const token = tokenFromLink(reg.devLink);
  const verifyRes = await post("/auth/complete-profile", { token, nickname, consentTerms: true });
  const verified = (await verifyRes.json()) as { userId: string };
  return { userId: verified.userId, cookie: cookieFrom(verifyRes) };
}

describe("borrado de cuenta (RGPD art. 17)", () => {
  it("borra el usuario y todas sus filas asociadas, e invalida la sesión", async () => {
    const { userId, cookie } = await makeSession("ParaBorrar");

    // Dejamos un magic link pendiente y una suscripción push para comprobar la cascada.
    await insertMagicLink(env.DB, {
      tokenHash: await hashToken(`pending-${userId}`),
      userId,
      email: uniqueEmail(),
      roomCode: null,
      expiresAt: Date.now() + 60_000,
    });
    await post(
      "/auth/push/subscribe",
      {
        endpoint: `https://push.example.com/${userId}`,
        keys: { p256dh: "clave-publica", auth: "secreto-auth" },
      },
      cookie,
    );
    // Y un resultado de partida en el ranking (debe borrarse también — RGPD).
    await persistGameResults(env.DB, [
      {
        roomCode: `DELROOM-${userId}`,
        userId,
        role: "loyal",
        won: true,
        income: 250,
        stash: 0,
        reconHits: 3,
        reconAsked: 5,
        finishedAt: Date.now(),
      },
    ]);

    // Pre-condición: todo existe.
    expect(
      (
        await env.DB.prepare("SELECT COUNT(*) AS c FROM User WHERE id = ?").bind(userId).first<{
          c: number;
        }>()
      )?.c,
    ).toBe(1);
    expect(
      (
        await env.DB.prepare("SELECT COUNT(*) AS c FROM Session WHERE userId = ?")
          .bind(userId)
          .first<{ c: number }>()
      )?.c,
    ).toBe(1);
    // Hay al menos 1 magic link (el del alta ya consumido + el que insertamos a mano).
    expect(
      (
        await env.DB.prepare("SELECT COUNT(*) AS c FROM MagicLinkToken WHERE userId = ?")
          .bind(userId)
          .first<{ c: number }>()
      )?.c ?? 0,
    ).toBeGreaterThanOrEqual(1);
    expect(
      (
        await env.DB.prepare("SELECT COUNT(*) AS c FROM PushSubscription WHERE userId = ?")
          .bind(userId)
          .first<{ c: number }>()
      )?.c,
    ).toBe(1);

    const del = await post("/auth/account/delete", {}, cookie);
    expect(del.status).toBe(200);
    expect((await del.json()) as { ok: boolean }).toEqual({ ok: true });

    // Post-condición: NADA personal sobrevive en D1.
    for (const [table, col] of [
      ["User", "id"],
      ["Session", "userId"],
      ["MagicLinkToken", "userId"],
      ["PushSubscription", "userId"],
      ["GameResult", "userId"],
      ["PlayerStats", "userId"],
    ] as const) {
      const row = await env.DB.prepare(`SELECT COUNT(*) AS c FROM ${table} WHERE ${col} = ?`)
        .bind(userId)
        .first<{ c: number }>();
      expect(row?.c, `${table} debe quedar sin filas del usuario`).toBe(0);
    }

    // La sesión queda invalidada: la cookie ya no autentica.
    expect((await get("/auth/me", cookie)).status).toBe(401);
  });

  it("rechaza el borrado sin sesión (401)", async () => {
    expect((await post("/auth/account/delete", {})).status).toBe(401);
  });

  it("no afecta a OTRAS cuentas", async () => {
    const victim = await makeSession("Vecina");
    const survivor = await makeSession("Superviviente");

    expect((await post("/auth/account/delete", {}, victim.cookie)).status).toBe(200);

    // La otra cuenta sigue plenamente operativa.
    expect((await get("/auth/me", survivor.cookie)).status).toBe(200);
    expect(
      (
        await env.DB.prepare("SELECT COUNT(*) AS c FROM User WHERE id = ?")
          .bind(survivor.userId)
          .first<{ c: number }>()
      )?.c,
    ).toBe(1);
  });
});
