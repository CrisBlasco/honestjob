// Río de chat + compositor para las pantallas VIVAS con WebSocket (conclave y ajuste de cuentas).
// Reutiliza el look del mockup (screens/mockups/DeliberationMock) con "skin" por canal. El cliente es
// TONTO: solo envía `{type:"chat"}` y pinta lo que el servidor difunde (nunca oculta secretos en UI).

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ChatStatus } from "@/hooks/useChat";
import { cn } from "@/lib/utils";
import type { ServerChatMessage } from "@repo/contract";
import { Send } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { mt } from "./gameCopy";

type Skin = "conclave" | "reckoning";

export function ChatPanel({
  skin,
  messages,
  selfId,
  status,
  error,
  send,
  readOnly = false,
}: {
  skin: Skin;
  messages: ServerChatMessage[];
  /** `self.id` para marcar los mensajes propios. */
  selfId: string;
  status: ChatStatus;
  error: string | null;
  /** Envía un mensaje; devuelve `true` si salió por el socket. */
  send: (text: string) => boolean;
  /** Solo lectura (p. ej. un caído en el canal general): oculta el compositor. */
  readOnly?: boolean;
}) {
  const isConclave = skin === "conclave";
  const [text, setText] = useState("");
  // Ante `rate_limited` deshabilitamos el envío un instante (el server ya nos frenó).
  const [cooldown, setCooldown] = useState(false);
  const riverRef = useRef<HTMLDivElement>(null);

  // Autoscroll al último mensaje (respeta prefers-reduced-motion).
  const messageCount = messages.length;
  useEffect(() => {
    const el = riverRef.current;
    if (!el || typeof el.scrollTo !== "function") return;
    const reduce =
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false);
    // `messageCount` en deps: reejecuta al llegar/aplicar mensajes.
    void messageCount;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messageCount]);

  // Un `error` de rate limit activa un breve cooldown del botón de envío.
  useEffect(() => {
    if (!error) return;
    setCooldown(true);
    const t = setTimeout(() => setCooldown(false), 2_000);
    return () => clearTimeout(t);
  }, [error]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || cooldown) return;
    if (send(trimmed)) setText("");
  }

  const connecting = status !== "open";
  const canSend = !readOnly && !cooldown && !connecting && text.trim().length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {/* Río de chat */}
      <div
        ref={riverRef}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto py-2"
        aria-live="polite"
        aria-label={mt("Mensajes del chat", "Chat messages")}
      >
        {messages.length === 0 ? (
          <p className="my-auto text-center text-xs text-muted-foreground">
            {connecting
              ? mt("Conectando al chat…", "Connecting to chat…")
              : isConclave
                ? mt("Nadie ha hablado en la sombra todavía.", "No one has whispered yet.")
                : mt("Aún no hay mensajes.", "No messages yet.")}
          </p>
        ) : (
          messages.map((m) => {
            const mine = m.senderId === selfId;
            return (
              <div
                key={m.id}
                className={cn(
                  "max-w-[85%] rounded-2xl border px-3 py-2",
                  mine
                    ? cn(
                        "self-end rounded-br-sm",
                        isConclave ? "border-stash/40 bg-stash/10" : "border-intel/40 bg-intel/10",
                      )
                    : "rounded-bl-sm border-border bg-card",
                )}
              >
                <p className="font-mono text-xs text-primary">
                  {m.senderNickname}
                  {mine ? mt(" (tú)", " (you)") : ""}
                </p>
                <p className="text-sm">{m.text}</p>
              </div>
            );
          })
        )}
      </div>

      {/* Compositor (oculto en modo solo lectura) */}
      {!readOnly && (
        <form className="flex items-center gap-2" onSubmit={onSubmit}>
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            disabled={connecting}
            placeholder={
              isConclave
                ? mt("escribe en la sombra…", "whisper in the dark…")
                : mt("escribe…", "type…")
            }
            aria-label={mt("Mensaje", "Message")}
          />
          <Button
            type="submit"
            size="icon"
            variant="secondary"
            disabled={!canSend}
            aria-label={mt("Enviar", "Send")}
          >
            <Send className="h-4 w-4" aria-hidden />
          </Button>
        </form>
      )}

      {/* Aviso discreto de error (p. ej. "Vas muy rápido" ante rate_limited). */}
      {error && (
        <p aria-live="polite" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {readOnly && (
        <p className="text-xs text-muted-foreground">
          {mt("Estás fuera: solo puedes leer.", "You're out: read-only.")}
        </p>
      )}
    </div>
  );
}
