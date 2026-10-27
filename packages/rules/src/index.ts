// Motor de reglas: funciones PURAS (misma entrada → misma salida, sin efectos secundarios).
// Esto las hace fáciles de testear y de compartir entre servidor y cliente.
// Ejemplo de arranque; el motor real (bóveda, tajada, reparto…) se añade en el paso 2.

/**
 * Botín base de una ronda.
 * Diseño: lootPerRound = lootPerAlivePlayer * alivePlayers.
 */
export function lootPerRound(lootPerAlivePlayer: number, alivePlayers: number): number {
  return lootPerAlivePlayer * alivePlayers;
}
