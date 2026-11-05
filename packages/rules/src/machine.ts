// Máquina de estados de la sala — funciones PURAS (sin I/O ni Cloudflare). El Durable Object solo
// orquesta: lee estado → llama a estas funciones → persiste → serializa.
//
// Ciclo (ver tecnico/Traidores-Online-Diseno §6.3):
//   lobby → roleAssignment → ( night → day )* → finished
// Capa 1 (esqueleto): transiciones + relojes, SIN mecánicas (recon/vault/voto) ni fin de partida.

import type { Phase, Step } from "@repo/contract";
import { minPlayersFor, validateRoleSetup } from "./roles";
import type { PlayerState, RoomConfig, RoomState } from "./state";

const MINUTE_MS = 60_000;

export function createRoom(args: {
  code: string;
  hostUserId: string;
  config: RoomConfig;
}): RoomState {
  return {
    code: args.code,
    hostUserId: args.hostUserId,
    phase: "lobby",
    step: null,
    round: 0,
    deadline: null,
    loot: 0,
    seed: null,
    config: args.config,
    players: [],
    heist: null,
    day: null,
    meritByPlayer: {},
    recruitmentSpent: false,
    recruitmentHappened: false,
    board: { timeline: [], votesByRound: [], deficitByRound: [], reconByRound: [] },
    chronicle: [],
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

/**
 * Quita a un jugador del lobby (abandono). Solo en `lobby`; idempotente (si no está, no cambia). La sala
 * sigue existiendo: el resto de la banda continúa. El anfitrión NO se va por aquí (cierra la sala, no la
 * abandona); el orquestador (DO) rechaza el abandono del host antes de llamar. Ver `Decisiones.md §1`
 * ("Lobby: cerrar sala / abandonar").
 */
export function removePlayer(state: RoomState, userId: string): RoomState {
  if (state.phase !== "lobby") throw new Error("solo se puede abandonar en el lobby");
  if (!state.players.some((p) => p.userId === userId)) return state;
  return { ...state, players: state.players.filter((p) => p.userId !== userId) };
}

export function canStart(state: RoomState): boolean {
  return (
    state.phase === "lobby" &&
    state.players.length >= minPlayersFor(state.config.devSmallGame ?? false)
  );
}

/**
 * Empieza la partida → roleAssignment. Valida la config de roles contra la tabla (N en rango, Vigía
 * permitido) ANTES de transicionar: falla rápido aún en el lobby. La asignación real la hace `assignRoles`.
 */
export function startGame(state: RoomState): RoomState {
  if (!canStart(state)) throw new Error("no se puede empezar la partida");
  validateRoleSetup(
    state.players.length,
    state.config.lookoutEnabled,
    state.config.devSmallGame ?? false,
  );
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
      return {
        ...state,
        phase: "night",
        round: 1,
        step: stepFor("night", 1),
        deadline: now + durationMs,
      };
    case "night":
      return {
        ...state,
        phase: "day",
        step: stepFor("day", state.round),
        deadline: now + durationMs,
      };
    case "day": {
      const round = state.round + 1;
      return {
        ...state,
        phase: "night",
        round,
        step: stepFor("night", round),
        deadline: now + durationMs,
      };
    }
    default:
      throw new Error(`no se puede avanzar desde la fase ${state.phase}`);
  }
}

/**
 * Paso inicial de cada ventana (dentro del paso se progresa con las mecánicas, en capas posteriores).
 * Caso especial: la 1ª noche abre en `reveal` (reparto de rol, S8); las siguientes, en `recon`.
 */
export function stepFor(phase: Phase, round: number): Step | null {
  if (phase === "night") return round === 1 ? "reveal" : "recon";
  if (phase === "day") return "amanecer";
  return null;
}
