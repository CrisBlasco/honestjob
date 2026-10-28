// Máquina de estados de la sala — funciones PURAS (sin I/O ni Cloudflare). El Durable Object solo
// orquesta: lee estado → llama a estas funciones → persiste → serializa.
//
// Ciclo (ver tecnico/Traidores-Online-Diseno §6.3):
//   lobby → roleAssignment → ( night → day )* → finished
// Capa 1 (esqueleto): transiciones + relojes, SIN mecánicas (recon/vault/voto) ni fin de partida.

import type { Phase, Step } from "@repo/contract";
import type { PlayerState, RoomConfig, RoomState } from "./state";

const MINUTE_MS = 60_000;

/** Mínimo de jugadores para empezar (PENDIENTES §1). */
export const MIN_PLAYERS = 5;

export function createRoom(args: {
  code: string;
  hostUserId: string;
  config: RoomConfig;
}): RoomState {
  return {
    code: args.code,
    hostUserId: args.hostUserId,
    phase: "lobby",
    round: 0,
    deadline: null,
    loot: 0,
    config: args.config,
    players: [],
  };
}

/** Une a un jugador (solo en el lobby; idempotente por `userId`). */
export function addPlayer(
  state: RoomState,
  args: { id: string; userId: string; nickname: string },
): RoomState {
  if (state.phase !== "lobby") throw new Error("solo se puede unir en el lobby");
  if (state.players.some((p) => p.userId === args.userId)) return state;
  const player: PlayerState = {
    id: args.id,
    userId: args.userId,
    nickname: args.nickname,
    role: "loyal",
    isLookout: false,
    status: "alive",
    stashTotal: 0,
    heatTotal: 0,
  };
  return { ...state, players: [...state.players, player] };
}

export function canStart(state: RoomState): boolean {
  return state.phase === "lobby" && state.players.length >= MIN_PLAYERS;
}

/** Empieza la partida → roleAssignment (la asignación real de roles llega en la capa 2). */
export function startGame(state: RoomState): RoomState {
  if (!canStart(state)) throw new Error("no se puede empezar la partida");
  return { ...state, phase: "roleAssignment", deadline: null };
}

/**
 * Avanza a la siguiente ventana y programa su reloj.
 * `roleAssignment` es instantánea (sin reloj) → entra directa a la noche de la ronda 1.
 * (Capa 1: el bucle night⇄day no termina aún; el fin de partida llega con las mecánicas.)
 */
export function advance(state: RoomState, now: number): RoomState {
  const durationMs = state.config.phaseDurationMinutes * MINUTE_MS;
  switch (state.phase) {
    case "roleAssignment":
      return { ...state, phase: "night", round: 1, deadline: now + durationMs };
    case "night":
      return { ...state, phase: "day", deadline: now + durationMs };
    case "day":
      return { ...state, phase: "night", round: state.round + 1, deadline: now + durationMs };
    default:
      throw new Error(`no se puede avanzar desde la fase ${state.phase}`);
  }
}

/** Paso inicial de cada ventana (dentro del paso se progresa con las mecánicas, en capas posteriores). */
export function stepFor(phase: Phase): Step | null {
  if (phase === "night") return "recon";
  if (phase === "day") return "amanecer";
  return null;
}
