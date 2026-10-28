// Fórmulas puras de botín.

/**
 * Botín base de una ronda.
 * Diseño: lootPerRound = lootPerAlivePlayer * alivePlayers.
 */
export function lootPerRound(lootPerAlivePlayer: number, alivePlayers: number): number {
  return lootPerAlivePlayer * alivePlayers;
}
