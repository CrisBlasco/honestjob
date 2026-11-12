import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { chatAvailable, useGeneralChat } from "@/hooks/useGeneralChat";
import type { RoomView, ServerChatMessage } from "@repo/contract";
import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { mt } from "./gameCopy";

// Hasta dónde ha leído este jugador el general de esta sala (timestamp del último mensaje visto).
function seenKey(code: string, selfId: string): string {
  return `ahj.chat.seen.${code}.${selfId}`;
}

function loadSeen(code: string, selfId: string): number {
  try {
    return Number(localStorage.getItem(seenKey(code, selfId)) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveSeen(code: string, selfId: string, timestamp: number): void {
  try {
    localStorage.setItem(seenKey(code, selfId), String(timestamp));
  } catch {
    /* localStorage no disponible: el contador se recalcula, inofensivo */
  }
}

/** Mensajes de OTROS posteriores a lo último visto (los propios nunca cuentan como no leídos). */
export function unreadCount(
  messages: readonly ServerChatMessage[],
  selfId: string,
  seenAt: number,
): number {
  return messages.filter((m) => m.senderId !== selfId && m.timestamp > seenAt).length;
}

/**
 * S20 — Chat GENERAL accesible toda la partida (decidido 2026-11-05): botón 💬 de la cabecera con badge de
 * no leídos que abre el canal como drawer desde la derecha, SIN sacar al jugador de la fase en curso.
 * Escriben vivos y caídos (el veto de los caídos está en las acciones). Maqueta: `mockups/ChatMock`.
 */
export function GeneralChatButton({
  room,
  open: controlledOpen,
  onOpenChange,
}: {
  room: RoomView;
  /** Opcional: la pantalla puede abrir el panel (p. ej. el ajuste invita a debatir antes de votar). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const chat = useGeneralChat(room, open);
  const selfId = room.self.id;
  const [seenAt, setSeenAt] = useState(() => loadSeen(room.code, selfId));

  // Con el panel abierto, todo lo que llega queda leído.
  const latest = chat.messages.at(-1)?.timestamp ?? 0;
  useEffect(() => {
    if (!open || latest <= seenAt) return;
    setSeenAt(latest);
    saveSeen(room.code, selfId, latest);
  }, [open, latest, seenAt, room.code, selfId]);

  if (!chatAvailable(room)) return null;
  const pending = open ? 0 : unreadCount(chat.messages, selfId, seenAt);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={
            pending > 0
              ? mt(
                  `Abrir el chat de la banda (${pending} sin leer)`,
                  `Open the crew chat (${pending} unread)`,
                )
              : mt("Abrir el chat de la banda", "Open the crew chat")
          }
          className="relative grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          <MessageSquare className="h-4 w-4" aria-hidden />
          {pending > 0 && (
            <span
              aria-hidden
              className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
            >
              {pending > 9 ? "9+" : pending}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[90%] flex-col sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>{mt("Chat de la banda", "Crew chat")}</SheetTitle>
          <SheetDescription>
            {mt(
              "Canal general 🌐 · abierto toda la partida. Los eliminados escriben, pero no votan.",
              "General channel 🌐 · open all game. The eliminated chat, but don't vote.",
            )}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-2 flex min-h-0 flex-1 flex-col">
          <ChatPanel
            skin="reckoning"
            messages={chat.messages}
            selfId={selfId}
            status={chat.status}
            error={chat.error}
            send={chat.send}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
