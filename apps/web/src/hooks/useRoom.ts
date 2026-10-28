// Estado de servidor con TanStack Query (polling). WebSocket solo en ajuste/conclave (fuera de este slice).
// useRoom hace op:"view" con refetchInterval ~2500ms -> el lobby refleja players[] casi en vivo.

import { api } from "@/lib/api";
import { createRoomWithRetry } from "@/lib/roomCode";
import type { RoomView } from "@repo/contract";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const ROOM_POLL_MS = 2500;

export function roomQueryKey(code: string) {
  return ["room", code] as const;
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
    mutationFn: async (config: { phaseDurationMinutes?: number; lookoutEnabled?: boolean }) => {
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

export function useStartGame(code: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.startGame(code),
    onSuccess: (view) => {
      queryClient.setQueryData(roomQueryKey(code), view);
    },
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
