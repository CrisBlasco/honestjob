// Sorteo de la coartada por PAPELETAS (común a todos los minijuegos de recon).
// Diseño (2026-11-07): papeletas = aciertos del recon → quien lo hace mejor tiene más opciones;
// 0 aciertos = 0 papeletas. Sustituye a la "pregunta especial" (se cablea en la integración).

import type { ReconMerit } from "./recon";

/** Papeletas de coartada de cada jugador: una por acierto. */
export function alibiTicketsFromMerit(
  reconMeritByPlayer: Record<string, ReconMerit>,
): Record<string, number> {
  const tickets: Record<string, number> = {};
  for (const [playerId, merit] of Object.entries(reconMeritByPlayer))
    tickets[playerId] = merit.hits;
  return tickets;
}

/**
 * Sorteo ponderado: la probabilidad de cada jugador es proporcional a sus papeletas. PURO respecto al
 * RNG. `null` si nadie tiene papeletas (esa noche no hay coartada).
 */
export function drawAlibi(
  ticketsByPlayer: Record<string, number>,
  rng: () => number,
): string | null {
  // Orden estable por id → misma semilla, mismo ganador, sin depender del orden de inserción.
  const entries = Object.entries(ticketsByPlayer)
    .filter(([, tickets]) => tickets > 0)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const total = entries.reduce((sum, [, tickets]) => sum + tickets, 0);
  if (total === 0) return null;
  let ticket = Math.floor(rng() * total);
  for (const [playerId, tickets] of entries) {
    if (ticket < tickets) return playerId;
    ticket -= tickets;
  }
  return entries[entries.length - 1]?.[0] ?? null;
}
