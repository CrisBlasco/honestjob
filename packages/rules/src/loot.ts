// Fórmulas puras de botín y de la bóveda/confidente.

/**
 * Potencial de botín de una ronda.
 * Diseño: lootPerRound = lootPerAlivePlayer * alivePlayers (`V_ronda = c · N_vivos`).
 */
export function lootPerRound(lootPerAlivePlayer: number, alivePlayers: number): number {
  return lootPerAlivePlayer * alivePlayers;
}

/**
 * Botín realizado de la ronda según el recon (Balance §3):
 *   botín_ronda = (1−ρ)·V + ρ·V·R
 * Arranca asegurando `(1−ρ)·V` y el recon completa hasta `ρ·V` proporcional a los aciertos `R ∈ [0,1]`.
 */
export function roundLoot(
  potentialLoot: number,
  reconTeamScore: number,
  reconLootFraction: number,
): number {
  return (
    (1 - reconLootFraction) * potentialLoot + reconLootFraction * potentialLoot * reconTeamScore
  );
}

/**
 * Probabilidad de que el confidente te delate esta noche según tu calor reciente `s` (Mecanica §3):
 *   c(s) = s / (w·W + f·s)
 * Monótona creciente; con `s = 0` es 0, y en `s = W` llega a 1. Se ACOTA a [0, 1]: por encima del tope
 * (calor acumulado de varias noches) la fórmula pasaría de 1 — la caza ya es segura.
 */
export function informantProbability(
  heat: number,
  baseWinProb: number,
  winningShare: number,
  confiscatedFraction: number,
): number {
  if (heat <= 0) return 0;
  return Math.min(1, heat / (baseWinProb * winningShare + confiscatedFraction * heat));
}
