// Estado de servidor con TanStack Query (polling). WebSocket solo en ajuste/conclave (fuera de este slice).
// useRoom hace op:"view" con refetchInterval ~2500ms -> el lobby refleja players[] casi en vivo.

import { api } from "@/lib/api";
import { createRoomWithRetry } from "@/lib/roomCode";
import type { BoardView, ClientAction, ReconMinigame, RoomView } from "@repo/contract";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const ROOM_POLL_MS = 2500;
const BOARD_POLL_MS = 5000;

export function roomQueryKey(code: string) {
  return ["room", code] as const;
}

export function boardQueryKey(code: string) {
  return ["board", code] as const;
}

/** Vista de la sala por rol (serializeFor). Polling mientras la pantalla esta montada. */
export function useRoom(code: string | undefined, enabled = true) {
  return useQuery<RoomView>({
    queryKey: roomQueryKey(code ?? ""),
    queryFn: () => api.viewRoom(code as string),
    enabled: Boolean(code) && enabled,
    refetchInterval: ROOM_POLL_MS,
    refetchOnWindowFocus: true,
  });
}

/** Crea una sala (genera codigo + reintenta ante colision). Resuelve al codigo creado. */
export function useCreateRoom() {
  return useMutation({
    mutationFn: async (config: {
      phaseDurationMinutes?: number;
      lookoutEnabled?: boolean;
      reconMinigame?: ReconMinigame;
    }) => {
      const code = await createRoomWithRetry((c) => api.createRoom(c, config));
      return code;
    },
  });
}

export function useJoinRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => api.joinRoom(code),
    onSuccess: (view) => {
      queryClient.setQueryData(roomQueryKey(view.code), view);
    },
  });
}

/**
 * Abandono del lobby (jugador no-host). La sala sigue para el resto; a quien se va se le libera la sala
 * activa en la pantalla (Lobby). No vuelca vista: tras salir ya no es miembro.
 */
export function useLeaveRoom(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.leaveRoom(code),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: roomQueryKey(code) });
    },
  });
}

/** Cierre de la sala por el anfitrión (solo en el lobby): libera a todos; el resto lo detecta por polling. */
export function useCloseRoom(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.closeRoom(code),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: roomQueryKey(code) });
    },
  });
}

export function useStartGame(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (opts?: { disableLookout?: boolean }) => api.startGame(code, opts),
    onSuccess: (view) => {
      queryClient.setQueryData(roomQueryKey(code), view);
    },
  });
}

/**
 * Canal de acciones de juego (op:"action"). El cliente es TONTO: solo propone; el DO es la autoridad.
 * onSuccess vuelca la vista nueva en la cache de la sala (reflejo inmediato); el polling de useRoom sigue.
 *
 * BUG-01: antes, si un poll de `useRoom` estaba EN VUELO cuando llegaba la respuesta de la acción, al
 * resolverse ese poll (con un estado anterior al avance) PISABA la vista recién avanzada → la pantalla no
 * cambiaba hasta el siguiente poll o hasta recargar. Cancelamos los polls en vuelo ANTES de volcar la vista
 * nueva, así el avance (p. ej. Amanecer → Ajuste) es inmediato y no lo revierte una respuesta antigua.
 */
export function useGameAction(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: ClientAction) => api.action(code, action),
    onSuccess: async (view) => {
      await queryClient.cancelQueries({ queryKey: roomQueryKey(code) });
      queryClient.setQueryData(roomQueryKey(code), view);
    },
  });
}

/** El Tablón (historial público); polling lento mientras la vista esta montada. */
export function useBoard(code: string | undefined, enabled = true) {
  return useQuery<BoardView>({
    queryKey: boardQueryKey(code ?? ""),
    queryFn: () => api.viewBoard(code as string),
    enabled: Boolean(code) && enabled,
    refetchInterval: BOARD_POLL_MS,
    refetchOnWindowFocus: true,
  });
}

/**
 * Config pública del entorno (`{dev}`): true en local/staging, false en producción. El entorno no cambia
 * durante la sesión → se cachea indefinidamente. La usa el alta para ofrecer la ventana de 2 min (DEV-01).
 */
export function useEnvConfig() {
  return useQuery({
    queryKey: ["env-config"],
    queryFn: () => api.config(),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
}

/** Solo DEV: rellena la sala con bots para testear. onSuccess refresca la lista al instante. */
export function useSeedBots(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (count?: number) => api.seedBots(code, count),
    onSuccess: (view) => {
      queryClient.setQueryData(roomQueryKey(code), view);
    },
  });
}
