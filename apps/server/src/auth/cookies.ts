// Cookie de sesión: HttpOnly + Secure + SameSite=Lax (decidido 2026-10-28).
// El JS del cliente NO puede leerla (inmune a robo por XSS); el navegador la envía sola en cada petición.

export const SESSION_COOKIE = "hsid";

/** `Set-Cookie` que instala la sesión (Max-Age en segundos, derivado del TTL en ms). */
export function buildSessionCookie(token: string, maxAgeMs: number): string {
  const maxAgeSeconds = Math.floor(maxAgeMs / 1000);
  return `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}`;
}

/** `Set-Cookie` que borra la sesión (logout). */
export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

/** Extrae el token de sesión de la cabecera `Cookie`; `null` si no está. */
export function parseSessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) return rest.join("=") || null;
  }
  return null;
}
