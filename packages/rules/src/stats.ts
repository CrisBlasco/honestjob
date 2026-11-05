// Derivación de los resultados de partida para el ranking persistente — función PURA.
// Toma un RoomState TERMINADO y produce una fila por jugador (income, stash, rol, victoria, recon),
// reutilizando el reparto ya calculado por computeDossier (misma verdad que el Expediente).
// NO filtra bots: emite TODOS los jugadores; el filtrado de usuarios reales vive en la capa D1
// (stats/repository.ts), que es la única que puede consultar la tabla User. Ver Decisiones.md §1.

import type { Role } from "@repo/contract";
import { computeDossier } from "./dossier";
import type { RoomState } from "./state";

/** Resultado de UN jugador en UNA partida, listo para persistir (hecho append-only). */
export interface GameResultRow {
  roomCode: string;
  userId: string;
  role: Role;
  /** Su bando ganó la partida. */
  won: boolean;
  /** Ingresos de la partida (`stash + payout`). */
  income: number;
  /** Alijo picoteado que se quedó (relevante si `role === "vulture"`). */
  stash: number;
  reconHits: number;
  reconAsked: number;
  finishedAt: number;
}

/**
 * Deriva las filas de resultado de una partida terminada. `finishedAt` lo aporta el orquestador (el DO),
 * porque el estado no guarda la marca de tiempo del cierre. Puro: mismo estado → mismas filas.
 */
export function deriveGameResults(state: RoomState, finishedAt: number): GameResultRow[] {
  const dossier = computeDossier(state);
  const playerById = new Map(state.players.map((p) => [p.id, p]));

  return dossier.payouts.map((payout) => {
    const player = playerById.get(payout.playerId);
    const merit = state.meritByPlayer[payout.playerId];
    const won = dossier.winner === "loyals" ? payout.role === "loyal" : payout.role === "vulture";
    return {
      roomCode: state.code,
      // El `userId` real vive en PlayerState; si faltara (no debería), cae al playerId.
      userId: player?.userId ?? payout.playerId,
      role: payout.role,
      won,
      income: payout.total,
      stash: payout.stash,
      reconHits: merit?.reconHits ?? 0,
      reconAsked: merit?.reconAsked ?? 0,
      finishedAt,
    };
  });
}
