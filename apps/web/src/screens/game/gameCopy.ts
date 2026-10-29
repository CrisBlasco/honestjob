// Copy local de las pantallas VIVAS del juego (MVP). Como en los mockups (screens/mockups/mock.ts),
// usamos un mini-i18n local `mt(es,en)`; es aceptable para este MVP (no migramos todo a i18n.ts).
// El copy final de El Perista vive en diseno/i18n-Strings.md; se consolidará más adelante.

import { getLocale } from "@/lib/i18n";

/** Mini-i18n local: elige ES/EN por locale sin tocar el diccionario global. */
export function mt(es: string, en: string): string {
  return getLocale() === "es" ? es : en;
}

/**
 * Formatea un `deadline` (ms epoch) como tiempo restante legible: "5 h 12 m", "48 m", "0:45".
 * `null` si no hay deadline o ya venció (el llamante decide qué pintar).
 */
export function formatCountdown(deadline: number | null, now: number): string | null {
  if (deadline == null) return null;
  const remaining = deadline - now;
  if (remaining <= 0) return null;
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours} h ${minutes} m`;
  if (minutes >= 10) return `${minutes} m`;
  // Último tramo: formato mm:ss (la urgencia se nota).
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Nick de un jugador por id (o un guion si no está). */
export function nickOf(players: { id: string; nickname: string }[], id: string | null | undefined) {
  if (!id) return "—";
  return players.find((p) => p.id === id)?.nickname ?? "—";
}
