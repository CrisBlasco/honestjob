// Correctitud real del cifrado Web Push (RFC 8291) y de la firma VAPID (RFC 8292), sin push service real:
//  - round-trip: ciframos con `encryptPayload` y DESCIFRAMOS con la privada de la "suscripción" → debe coincidir.
//  - VAPID: el JWT tiene 3 partes base64url, header/claims correctos y firma verificable con la pública.
//  - buildNotification nunca incluye secretos del juego.

import { describe, expect, it } from "vitest";
import { buildNotification } from "../src/notify/index";
import {
  base64UrlToBytes,
  buildVapidJwt,
  bytesToBase64Url,
  encryptPayload,
  endpointAudience,
} from "../src/notify/push";

// --- Utilidades de descifrado (lado cliente) para validar el round-trip ---

function b64urlToBytes(s: string): Uint8Array {
  return base64UrlToBytes(s);
}

async function hkdf(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  length: number,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info },
    key,
    length * 8,
  );
  return new Uint8Array(bits);
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

/** Genera una "suscripción" cliente: par ECDH P-256 + secreto `auth` de 16 bytes. */
async function makeSubscription(): Promise<{
  p256dh: string;
  auth: string;
  privateKey: CryptoKey;
  publicRaw: Uint8Array;
}> {
  const pair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ])) as CryptoKeyPair;
  const publicRaw = new Uint8Array(
    (await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer,
  );
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return {
    p256dh: bytesToBase64Url(publicRaw),
    auth: bytesToBase64Url(auth),
    privateKey: pair.privateKey,
    publicRaw,
  };
}

/** Descifra un cuerpo aes128gcm (RFC 8188 + 8291) con la privada del cliente. Devuelve el plaintext. */
async function decryptBody(
  body: Uint8Array,
  clientPrivateKey: CryptoKey,
  clientPublicRaw: Uint8Array,
  authSecret: Uint8Array,
): Promise<Uint8Array> {
  const salt = body.slice(0, 16);
  const idlen = body[20] as number;
  const serverPublicRaw = body.slice(21, 21 + idlen);
  const ciphertext = body.slice(21 + idlen);

  const serverPublicKey = await crypto.subtle.importKey(
    "raw",
    serverPublicRaw,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    [],
  );
  const ecdhAlgo = { name: "ECDH", public: serverPublicKey } as unknown as {
    name: string;
    $public: CryptoKey;
  };
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits(ecdhAlgo, clientPrivateKey, 256),
  );

  const keyInfo = concat(
    new TextEncoder().encode("WebPush: info\0"),
    clientPublicRaw,
    serverPublicRaw,
  );
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32);
  const cek = await hkdf(salt, ikm, new TextEncoder().encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, new TextEncoder().encode("Content-Encoding: nonce\0"), 12);

  const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["decrypt"]);
  const record = new Uint8Array(
    await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce, tagLength: 128 }, aesKey, ciphertext),
  );
  // Último registro: el plaintext termina en el delimitador 0x02 → se elimina.
  return record.slice(0, record.length - 1);
}

describe("cifrado Web Push (RFC 8291) — round-trip", () => {
  it("lo cifrado con encryptPayload se descifra con la privada de la suscripción", async () => {
    const sub = await makeSubscription();
    const message = JSON.stringify({
      title: "Amanece",
      body: "Entra a la sala",
      url: "https://x/room/AB/play",
    });
    const plaintext = new TextEncoder().encode(message);

    const body = await encryptPayload({ p256dh: sub.p256dh, auth: sub.auth }, plaintext);

    // Cabecera: salt(16) + rs(4=4096) + idlen(1=65) + serverPublicKey(65) + ciphertext.
    expect(body[20]).toBe(65);
    const rs = new DataView(body.buffer, body.byteOffset + 16, 4).getUint32(0, false);
    expect(rs).toBe(4096);

    const decrypted = await decryptBody(
      body,
      sub.privateKey,
      sub.publicRaw,
      b64urlToBytes(sub.auth),
    );
    expect(new TextDecoder().decode(decrypted)).toBe(message);
  });

  it("un payload distinto da un texto distinto tras el round-trip", async () => {
    const sub = await makeSubscription();
    const msg = "otro mensaje cualquiera";
    const body = await encryptPayload(
      { p256dh: sub.p256dh, auth: sub.auth },
      new TextEncoder().encode(msg),
    );
    const decrypted = await decryptBody(
      body,
      sub.privateKey,
      sub.publicRaw,
      b64urlToBytes(sub.auth),
    );
    expect(new TextDecoder().decode(decrypted)).toBe(msg);
  });
});

describe("VAPID JWT (RFC 8292)", () => {
  async function makeVapid(): Promise<{
    publicKey: string;
    privateKey: string;
    subject: string;
    verifyKey: CryptoKey;
  }> {
    const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
      "sign",
      "verify",
    ])) as CryptoKeyPair;
    const publicRaw = new Uint8Array(
      (await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer,
    );
    const jwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
    return {
      publicKey: bytesToBase64Url(publicRaw),
      privateKey: jwk.d as string,
      subject: "mailto:ops@anhonestjob.com",
      verifyKey: pair.publicKey,
    };
  }

  it("tiene 3 partes base64url, header ES256/JWT y claims aud/exp/sub correctos", async () => {
    const vapid = await makeVapid();
    const now = 1_700_000_000_000;
    const jwt = await buildVapidJwt(vapid, "https://push.example.com", now);

    const parts = jwt.split(".");
    expect(parts).toHaveLength(3);

    const decode = (p: string) =>
      JSON.parse(new TextDecoder().decode(base64UrlToBytes(p))) as Record<string, unknown>;
    expect(decode(parts[0] as string)).toEqual({ alg: "ES256", typ: "JWT" });
    const claims = decode(parts[1] as string);
    expect(claims.aud).toBe("https://push.example.com");
    expect(claims.sub).toBe("mailto:ops@anhonestjob.com");
    expect(claims.exp).toBe(Math.floor(now / 1000) + 12 * 60 * 60);
  });

  it("la firma es verificable con la clave pública VAPID", async () => {
    const vapid = await makeVapid();
    const jwt = await buildVapidJwt(vapid, "https://push.example.com");
    const [h, c, sig] = jwt.split(".");
    const ok = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      vapid.verifyKey,
      base64UrlToBytes(sig as string),
      new TextEncoder().encode(`${h}.${c}`),
    );
    expect(ok).toBe(true);
  });

  it("endpointAudience devuelve el origen del endpoint", () => {
    expect(endpointAudience("https://fcm.googleapis.com/fcm/send/abc123")).toBe(
      "https://fcm.googleapis.com",
    );
  });
});

describe("buildNotification — sin secretos", () => {
  const secrets = [
    "role",
    "vulture",
    "loyal",
    "cut",
    "skim",
    "stash",
    "correctIndex",
    "alibi",
    "heat",
  ];

  it("ningún kind incluye datos ocultos del juego", () => {
    for (const kind of ["night", "day", "recruitment", "finished"] as const) {
      const notif = buildNotification(kind, {
        roomCode: "AB12",
        round: 3,
        appUrl: "https://app.example.com",
      });
      const blob = JSON.stringify(notif).toLowerCase();
      for (const s of secrets) {
        expect(blob).not.toContain(s.toLowerCase());
      }
      expect(notif.url).toBe("https://app.example.com/room/AB12/play");
    }
  });

  it("night y day mencionan la ronda; recruitment es genérico", () => {
    const night = buildNotification("night", {
      roomCode: "AB12",
      round: 5,
      appUrl: "https://app.example.com",
    });
    expect(night.body).toContain("5");
    const recruit = buildNotification("recruitment", {
      roomCode: "AB12",
      round: 5,
      appUrl: "https://app.example.com",
    });
    expect(recruit.title).toBe("Tienes una propuesta");
  });
});
