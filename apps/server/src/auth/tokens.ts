// Tokens de auth: opacos y aleatorios; en D1 se guardan SIEMPRE hasheados (SHA-256), nunca en claro.
// Caducidades decididas (PENDIENTES §6.5): magic link de un solo uso = 24 h; sesión ≈ 2 semanas.

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export const MAGIC_LINK_TTL_MS = DAY_MS; // 24 h
export const SESSION_TTL_MS = 14 * DAY_MS; // ~2 semanas

/** Token opaco: 32 bytes aleatorios en base64url (sin relleno). Imposible de adivinar. */
export function generateToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Hash SHA-256 (hex) de un token. Lo que se persiste; así una fuga de D1 no entrega tokens usables. */
export async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** `true` si `expiresAt` (epoch ms) ya pasó respecto a `now`. */
export function isExpired(now: number, expiresAt: number): boolean {
  return now >= expiresAt;
}
