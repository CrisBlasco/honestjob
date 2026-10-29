// Rate-limit del chat: ventana deslizante PURA por socket (Antitrampa §6.5). Sin estado global:
// los timestamps recientes viven en el attachment del socket; esta función decide y devuelve la ventana
// recortada para volver a guardarla. Testeable sin workerd.

/** Máximo de mensajes de chat admitidos dentro de la ventana. */
export const CHAT_RATE_LIMIT_MAX = 5;
/** Tamaño de la ventana deslizante (ms). */
export const CHAT_RATE_LIMIT_WINDOW_MS = 10_000;

export interface RateLimitResult {
  /** `true` si el mensaje se admite; `false` si excede el límite. */
  allowed: boolean;
  /** La ventana de timestamps actualizada (recortada a la ventana; con el nuevo `now` si se admitió). */
  timestamps: number[];
}

/**
 * Decide si un mensaje en el instante `now` está dentro del límite, dados los timestamps recientes.
 * - Descarta los timestamps fuera de la ventana.
 * - Si quedan `< CHAT_RATE_LIMIT_MAX`, admite y añade `now`.
 * - Si no, rechaza (sin añadir `now`: no penaliza más por insistir, solo mantiene la ventana).
 */
export function checkRateLimit(
  recent: readonly number[],
  now: number,
  max: number = CHAT_RATE_LIMIT_MAX,
  windowMs: number = CHAT_RATE_LIMIT_WINDOW_MS,
): RateLimitResult {
  const cutoff = now - windowMs;
  const within = recent.filter((t) => t > cutoff);
  if (within.length >= max) return { allowed: false, timestamps: within };
  return { allowed: true, timestamps: [...within, now] };
}
