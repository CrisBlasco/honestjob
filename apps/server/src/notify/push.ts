// Web Push desde Cloudflare Workers SIN librerías: cifrado del cuerpo (RFC 8291, `aes128gcm`) y
// autenticación con el push service (VAPID, RFC 8292). Todo con WebCrypto (disponible en workerd).
//
// REGLA DE ORO: el cuerpo (payloadBytes) lo construye el llamante y NUNCA contiene secretos del juego
// (ver notify/index.ts · buildNotification). Aquí solo ciframos y firmamos bytes opacos.
//
// Formato del cuerpo cifrado (RFC 8291 §4 + RFC 8188 "aes128gcm"):
//   cabecera binaria: salt(16) | rs(4, big-endian = 4096) | idlen(1 = 65) | serverPublicKey(65) | ciphertext
// El `ciphertext` es AES-128-GCM del plaintext con un byte de padding-delimiter 0x02 añadido al final
// (último registro), con la CEK y el nonce derivados por HKDF-SHA256 (RFC 8291 §3.4) a partir del
// secreto ECDH, el `auth` del cliente y las dos claves públicas.

export interface PushSubscriptionKeys {
  /** Endpoint del push service (URL a la que se hace POST). */
  endpoint: string;
  /** Clave pública P-256 del cliente, base64url (el `p256dh` de la suscripción). */
  p256dh: string;
  /** Secreto de autenticación del cliente, base64url (el `auth` de la suscripción, 16 bytes). */
  auth: string;
}

export interface VapidKeys {
  /** Clave pública VAPID, base64url (punto P-256 sin comprimir, 65 bytes). */
  publicKey: string;
  /** Clave privada VAPID, base64url (escalar de 32 bytes). */
  privateKey: string;
  /** `mailto:` o URL de contacto del remitente (RFC 8292 `sub`). */
  subject: string;
}

const RECORD_SIZE = 4096;
const CONTENT_ENCODING_HEADER = "Content-Encoding: aes128gcm";

// --- base64url <-> bytes ---

export function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

// --- HKDF-SHA256 (RFC 5869), usado por RFC 8291 ---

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

// --- ECDH P-256 ---

/** Importa un punto público P-256 sin comprimir (65 bytes, 0x04||X||Y) como clave ECDH. */
function importPublicKey(rawPoint: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", rawPoint, { name: "ECDH", namedCurve: "P-256" }, true, []);
}

/** El secreto ECDH (coordenada X, 32 bytes) entre una privada local y una pública remota. */
async function deriveSharedSecret(
  privateKey: CryptoKey,
  remotePublicKey: CryptoKey,
): Promise<Uint8Array> {
  // En runtime workerd exige la propiedad estándar `public`; los tipos de workers la nombran `$public`,
  // así que pasamos `public` y silenciamos el tipo con un cast a la forma que esperan los tipos.
  const algorithm = { name: "ECDH", public: remotePublicKey } as unknown as {
    name: string;
    $public: CryptoKey;
  };
  const bits = await crypto.subtle.deriveBits(algorithm, privateKey, 256);
  return new Uint8Array(bits);
}

/**
 * Cifra `plaintext` para una suscripción siguiendo RFC 8291 (aes128gcm). Expuesta aparte del envío de red
 * para poder validarla con un round-trip en los tests (cifrar aquí → descifrar con la privada del cliente).
 *
 * `serverKeyPair` es opcional para los tests deterministas; en producción se genera uno efímero por envío.
 */
export async function encryptPayload(
  subscription: Pick<PushSubscriptionKeys, "p256dh" | "auth">,
  plaintext: Uint8Array,
  options?: { salt?: Uint8Array; serverKeyPair?: CryptoKeyPair },
): Promise<Uint8Array> {
  const clientPublicRaw = base64UrlToBytes(subscription.p256dh);
  const authSecret = base64UrlToBytes(subscription.auth);

  const salt = options?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const serverKeyPair =
    options?.serverKeyPair ??
    ((await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
      "deriveBits",
    ])) as CryptoKeyPair);

  // `exportKey("raw", ...)` devuelve ArrayBuffer (no JWK para "raw"); el tipo es la unión, de ahí el cast.
  const serverPublicRaw = new Uint8Array(
    (await crypto.subtle.exportKey("raw", serverKeyPair.publicKey)) as ArrayBuffer,
  );
  const clientPublicKey = await importPublicKey(clientPublicRaw);
  const sharedSecret = await deriveSharedSecret(serverKeyPair.privateKey, clientPublicKey);

  // RFC 8291 §3.3: PRK_key = HKDF(auth, ecdh_secret, "WebPush: info"||client_pub||server_pub, 32)
  const keyInfo = concatBytes(
    new TextEncoder().encode("WebPush: info\0"),
    clientPublicRaw,
    serverPublicRaw,
  );
  const ikm = await hkdf(authSecret, sharedSecret, keyInfo, 32);

  // RFC 8188 §2.2: CEK = HKDF(salt, IKM, "Content-Encoding: aes128gcm\0", 16); NONCE = HKDF(..., 12)
  const cek = await hkdf(salt, ikm, new TextEncoder().encode(`${CONTENT_ENCODING_HEADER}\0`), 16);
  const nonce = await hkdf(salt, ikm, new TextEncoder().encode("Content-Encoding: nonce\0"), 12);

  // Un solo registro: plaintext + delimitador 0x02 (último registro), cifrado AES-128-GCM.
  const record = concatBytes(plaintext, new Uint8Array([0x02]));
  const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, tagLength: 128 }, aesKey, record),
  );

  // Cabecera aes128gcm: salt(16) | rs(4, BE) | idlen(1) | keyid(=server pub, 65) | ciphertext
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, RECORD_SIZE, false);
  const idlen = new Uint8Array([serverPublicRaw.length]); // 65
  return concatBytes(salt, rs, idlen, serverPublicRaw, ciphertext);
}

// --- VAPID: JWT ES256 firmado (RFC 8292) ---

/** El origen (`scheme://host`) del endpoint, que es el `aud` del JWT de VAPID. */
export function endpointAudience(endpoint: string): string {
  return new URL(endpoint).origin;
}

/**
 * Importa la clave privada VAPID (escalar de 32 bytes, base64url) como clave ECDSA P-256 para firmar.
 * Reconstruye el punto público desde `publicKey` para formar el JWK completo (WebCrypto exige X e Y).
 */
async function importVapidPrivateKey(vapid: VapidKeys): Promise<CryptoKey> {
  const d = base64UrlToBytes(vapid.privateKey);
  const pub = base64UrlToBytes(vapid.publicKey); // 0x04 || X(32) || Y(32)
  const x = pub.slice(1, 33);
  const y = pub.slice(33, 65);
  const jwk: JsonWebKey = {
    kty: "EC",
    crv: "P-256",
    d: bytesToBase64Url(d),
    x: bytesToBase64Url(x),
    y: bytesToBase64Url(y),
    ext: true,
  };
  // Overload "jwk" de importKey (los tipos de workers difieren de los de lib.dom en `JsonWebKey`).
  return crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, [
    "sign",
  ]);
}

/** Construye y firma el JWT de VAPID (ES256) para un endpoint. `exp` ≈ 12 h desde `now`. */
export async function buildVapidJwt(
  vapid: VapidKeys,
  audience: string,
  now: number = Date.now(),
): Promise<string> {
  const header = { alg: "ES256", typ: "JWT" };
  const claims = {
    aud: audience,
    exp: Math.floor(now / 1000) + 12 * 60 * 60,
    sub: vapid.subject,
  };
  const enc = (obj: unknown) => bytesToBase64Url(new TextEncoder().encode(JSON.stringify(obj)));
  const signingInput = `${enc(header)}.${enc(claims)}`;

  const key = await importVapidPrivateKey(vapid);
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      key,
      new TextEncoder().encode(signingInput),
    ),
  );
  // WebCrypto ya devuelve la firma ECDSA en formato raw r||s (64 bytes), que es lo que exige JWS.
  return `${signingInput}.${bytesToBase64Url(signature)}`;
}

/**
 * Envía una notificación Web Push a una suscripción. Cifra el cuerpo (RFC 8291) y autentica con VAPID
 * (RFC 8292). Devuelve el status HTTP del push service; el llamante purga la suscripción si es 404/410.
 * `fetchImpl` es inyectable para los tests (por defecto el `fetch` global).
 */
export async function sendWebPush(
  subscription: PushSubscriptionKeys,
  payloadBytes: Uint8Array,
  vapid: VapidKeys,
  options?: { ttlSeconds?: number; fetchImpl?: typeof fetch; now?: number },
): Promise<number> {
  const body = await encryptPayload(subscription, payloadBytes);
  const audience = endpointAudience(subscription.endpoint);
  const jwt = await buildVapidJwt(vapid, audience, options?.now);
  const fetchImpl = options?.fetchImpl ?? fetch;

  const res = await fetchImpl(subscription.endpoint, {
    method: "POST",
    headers: {
      Authorization: `vapid t=${jwt}, k=${vapid.publicKey}`,
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: String(options?.ttlSeconds ?? 24 * 60 * 60),
    },
    body,
  });
  return res.status;
}

/** Lee los secretos VAPID del entorno; `null` si falta alguno (push desactivado → todo cae al email). */
export function readVapidKeys(env: {
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
}): VapidKeys | null {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY || !env.VAPID_SUBJECT) return null;
  return {
    publicKey: env.VAPID_PUBLIC_KEY,
    privateKey: env.VAPID_PRIVATE_KEY,
    subject: env.VAPID_SUBJECT,
  };
}
