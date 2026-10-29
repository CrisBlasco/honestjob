// Respaldo por email y persistencia de los endpoints de suscripción.
//  - fallback: sin suscripciones → SIEMPRE se envía email (respaldo permanente, no opcional).
//  - endpoints subscribe/unsubscribe persisten/borran en D1.
// El envío push se mockea (nunca red real).

import { SELF, env } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import type { EmailSender } from "../src/auth/email";
import { createUser, listPushSubscriptionsByUser } from "../src/auth/repository";
import { buildNotification, notifyUser } from "../src/notify/index";
import { bytesToBase64Url } from "../src/notify/push";

let n = 0;
const uniqueEmail = () => `notify${Date.now()}_${n++}@example.com`;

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

async function authenticate(nickname: string): Promise<{ cookie: string; userId: string }> {
  const email = uniqueEmail();
  const reg = (await (
    await post("/auth/register", { email, nickname, consentTerms: true, ageOk: true })
  ).json()) as { devLink: string };
  const token = new URL(reg.devLink).searchParams.get("token") as string;
  const verifyRes = await SELF.fetch(`https://example.com/auth/verify?token=${token}`);
  const userId = ((await verifyRes.json()) as { userId: string }).userId;
  return { cookie: cookieFrom(verifyRes), userId };
}

/** Un par de claves de suscripción válidas (p256dh/auth) para poblar D1 en los tests. */
async function sampleKeys(): Promise<{ p256dh: string; auth: string }> {
  const pair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  return {
    p256dh: bytesToBase64Url(raw),
    auth: bytesToBase64Url(crypto.getRandomValues(new Uint8Array(16))),
  };
}

/** Claves VAPID reales (para que `sendWebPush` llegue hasta el `fetchImpl` mockeado). */
async function sampleVapid(): Promise<{ publicKey: string; privateKey: string; subject: string }> {
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const jwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  return {
    publicKey: bytesToBase64Url(raw),
    privateKey: jwk.d as string,
    subject: "mailto:ops@anhonestjob.com",
  };
}

const notif = buildNotification("night", {
  roomCode: "AB12",
  round: 1,
  appUrl: "https://app.example.com",
});

describe("respaldo por email (notifyUser)", () => {
  function stubSender() {
    const sent: Array<{ to: string; title: string }> = [];
    const sender: EmailSender = {
      async sendMagicLink() {},
      async sendNotification({ to, title }) {
        sent.push({ to, title });
      },
    };
    return { sender, sent };
  }

  it("sin suscripciones y emailOptIn=1 → envía email de respaldo", async () => {
    const id = crypto.randomUUID();
    await createUser(env.DB, {
      id,
      email: uniqueEmail(),
      nickname: "OptIn",
      createdAt: Date.now(),
      consentedTermsAt: Date.now(),
      emailOptIn: true,
    });
    const { sender, sent } = stubSender();
    await notifyUser(env, id, notif, { vapid: null, emailSender: sender });
    expect(sent).toHaveLength(1);
    expect(sent[0]?.title).toBe(notif.title);
  });

  it("sin suscripciones → SIEMPRE envía email de respaldo (no es opcional)", async () => {
    const id = crypto.randomUUID();
    await createUser(env.DB, {
      id,
      email: uniqueEmail(),
      nickname: "NoPush",
      createdAt: Date.now(),
      consentedTermsAt: Date.now(),
      emailOptIn: false, // vestigial: el email es respaldo permanente, se envía igual
    });
    const { sender, sent } = stubSender();
    await notifyUser(env, id, notif, { vapid: null, emailSender: sender });
    expect(sent).toHaveLength(1);
  });

  it("un userId inexistente (p. ej. un bot) no envía nada ni rompe", async () => {
    const { sender, sent } = stubSender();
    await notifyUser(env, crypto.randomUUID(), notif, { vapid: null, emailSender: sender });
    expect(sent).toHaveLength(0);
  });

  it("con push entregado (2xx) NO cae al email aunque haya optIn", async () => {
    const id = crypto.randomUUID();
    await createUser(env.DB, {
      id,
      email: uniqueEmail(),
      nickname: "Push",
      createdAt: Date.now(),
      consentedTermsAt: Date.now(),
      emailOptIn: true,
    });
    const keys = await sampleKeys();
    const { upsertPushSubscription } = await import("../src/auth/repository");
    await upsertPushSubscription(env.DB, {
      userId: id,
      endpoint: "https://push.example.com/aaa",
      p256dh: keys.p256dh,
      auth: keys.auth,
      createdAt: Date.now(),
    });
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    const { sender, sent } = stubSender();
    await notifyUser(env, id, notif, {
      vapid: await sampleVapid(),
      fetchImpl: fetchImpl as unknown as typeof fetch,
      emailSender: sender,
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(sent).toHaveLength(0); // push ok → sin respaldo
  });

  it("push 410 → purga la suscripción y cae al email de respaldo", async () => {
    const id = crypto.randomUUID();
    await createUser(env.DB, {
      id,
      email: uniqueEmail(),
      nickname: "Stale",
      createdAt: Date.now(),
      consentedTermsAt: Date.now(),
      emailOptIn: true,
    });
    const keys = await sampleKeys();
    const { upsertPushSubscription } = await import("../src/auth/repository");
    await upsertPushSubscription(env.DB, {
      userId: id,
      endpoint: "https://push.example.com/gone",
      p256dh: keys.p256dh,
      auth: keys.auth,
      createdAt: Date.now(),
    });
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 410 }));
    const { sender, sent } = stubSender();
    await notifyUser(env, id, notif, {
      vapid: await sampleVapid(),
      fetchImpl: fetchImpl as unknown as typeof fetch,
      emailSender: sender,
    });
    // La suscripción obsoleta se purgó.
    expect((await listPushSubscriptionsByUser(env.DB, id)).results).toHaveLength(0);
    // Y, como no se entregó, cayó al email.
    expect(sent).toHaveLength(1);
  });
});

describe("endpoints de suscripción push", () => {
  it("GET /auth/push/key devuelve null si no hay VAPID configurado", async () => {
    const { cookie } = await authenticate("KeyReader");
    const res = await SELF.fetch("https://example.com/auth/push/key", {
      headers: { Cookie: cookie },
    });
    expect(res.status).toBe(200);
    expect(((await res.json()) as { publicKey: string | null }).publicKey).toBeNull();
  });

  it("subscribe persiste en D1 y unsubscribe borra", async () => {
    const { cookie, userId } = await authenticate("Subscriber");
    const keys = await sampleKeys();
    const endpoint = `https://push.example.com/${crypto.randomUUID()}`;

    const subRes = await post(
      "/auth/push/subscribe",
      { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } },
      cookie,
    );
    expect(subRes.status).toBe(200);
    expect((await listPushSubscriptionsByUser(env.DB, userId)).results).toHaveLength(1);

    const unsubRes = await post("/auth/push/unsubscribe", { endpoint }, cookie);
    expect(unsubRes.status).toBe(200);
    expect((await listPushSubscriptionsByUser(env.DB, userId)).results).toHaveLength(0);
  });

  it("subscribe sin sesión → 401", async () => {
    const res = await post("/auth/push/subscribe", {
      endpoint: "https://push.example.com/x",
      keys: { p256dh: "a", auth: "b" },
    });
    expect(res.status).toBe(401);
  });

  it("subscribe con cuerpo malformado → 400", async () => {
    const { cookie } = await authenticate("BadBody");
    const res = await post("/auth/push/subscribe", { endpoint: "not-a-url" }, cookie);
    expect(res.status).toBe(400);
  });
});
