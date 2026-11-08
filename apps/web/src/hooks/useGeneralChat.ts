// Chat GENERAL accesible toda la partida (decidido 2026-11-05). Transporte según el momento, para respetar
// el anti-objetivo "WebSocket solo en ajuste/conclave" y el escala-a-cero:
//   - DÍA con el panel abierto → WebSocket en vivo (el mismo `useChat` del ajuste de cuentas);
//   - el resto → POLLING en frío por REST (`chatHistory`): rápido con el panel abierto, lento cerrado (solo
//     para el contador de no leídos).
// Devuelve el mismo shape que `useChat` para que `ChatPanel` no distinga de dónde vienen los mensajes.

import { ApiError, api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { RoomView, ServerChatMessage } from "@repo/contract";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { type UseChatResult, useChat } from "./useChat";

/** Cada cuánto se consulta el general por REST con el panel ABIERTO / CERRADO (ms). */
export const CHAT_POLL_OPEN_MS = 3_000;
export const CHAT_POLL_CLOSED_MS = 15_000;

export const chatQueryKey = (code: string) => ["room", code, "chat", "general"] as const;

/** ¿La partida está en curso? Fuera de ella (lobby / terminada) no hay chat general. */
export function chatAvailable(room: RoomView): boolean {
  return room.phase === "roleAssignment" || room.phase === "night" || room.phase === "day";
}

export function useGeneralChat(room: RoomView, open: boolean): UseChatResult {
  const code = room.code;
  const available = chatAvailable(room);
  const live = available && open && room.phase === "day";
  const ws = useChat(code, "general", live);

  const queryClient = useQueryClient();
  const [sendError, setSendError] = useState<string | null>(null);
  const history = useQuery({
    queryKey: chatQueryKey(code),
    queryFn: async () => (await api.chatHistory(code)).messages,
    enabled: available && !live,
    refetchInterval: open ? CHAT_POLL_OPEN_MS : CHAT_POLL_CLOSED_MS,
  });
  const sendMutation = useMutation({
    mutationFn: (text: string) => api.chatSend(code, text),
    onSuccess: ({ message }) => {
      setSendError(null);
      // Reflejo inmediato: añadimos el mensaje propio sin esperar al siguiente poll.
      queryClient.setQueryData<ServerChatMessage[]>(chatQueryKey(code), (prev) =>
        prev?.some((m) => m.id === message.id) ? prev : [...(prev ?? []), message],
      );
    },
    onError: (err) => {
      setSendError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
    },
  });

  const send = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (trimmed.length < 1 || trimmed.length > 500) return false;
      sendMutation.mutate(trimmed);
      return true;
    },
    [sendMutation],
  );

  if (live) return ws;
  return {
    messages: history.data ?? [],
    status: history.isLoading ? "connecting" : "open",
    error: sendError,
    send,
  };
}
