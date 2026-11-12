import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { AtSign, MessageSquare, Send } from "lucide-react";
import { Fragment, type ReactNode, useState } from "react";
import { MockTopBar } from "./MockShell";
import { PLAYERS, mt } from "./mock";

/**
 * CHAT-01 — Chat GENERAL 🌐 como canal persistente, accesible toda la partida desde la cabecera.
 * Decisión 2026-11-05 (ver `Decisiones.md §1` y `diseno/Wireframes-Pantallas-Clave.md §0.2`):
 *  - se abre como DRAWER desde la derecha (no vista nueva con back) → no saca al jugador de la fase;
 *  - ESCRIBEN todos, vivos Y eliminados (detenidos/expulsados); los eliminados NO votan ni actúan;
 *  - menciones: `@nick` notifica a ese jugador, `@all` a toda la sala (en el MVP solo el host).
 * Es una maqueta: datos de ejemplo, sin notificaciones reales ni backend.
 */

interface ChatLine {
  nick: string;
  /** Etiqueta de estado junto al nick (solo eliminados). */
  statusLabel?: { es: string; en: string };
  /** Mensaje del sistema (El Perista) — se pinta distinto. */
  system?: boolean;
  text: { es: string; en: string };
}

const GENERAL_CHAT: ChatLine[] = [
  {
    nick: "El Cerebro",
    text: {
      es: "No me cuadra @La Gata, falló casi todo el recon.",
      en: "@La Gata doesn't add up, she missed most of the recon.",
    },
  },
  {
    nick: "La Gata",
    text: {
      es: "¡Aporté mi parte entera! Miradlo en el tablón.",
      en: "I handed in my full share! Check the board.",
    },
  },
  {
    nick: "El Fontanero",
    statusLabel: { es: "detenido", en: "detained" },
    text: {
      es: "Desde el talego: yo vi raro a @El Chófer esa noche.",
      en: "From the cell: @El Chófer looked off that night.",
    },
  },
  {
    nick: "El Perista",
    system: true,
    text: {
      es: "Amanece. Alguien ha picoteado del botín.",
      en: "Dawn breaks. Someone has skimmed the haul.",
    },
  },
  {
    nick: "El Nene",
    statusLabel: { es: "fuera", en: "out" },
    text: {
      es: "Me echasteis y era honrado 😤 abrid los ojos.",
      en: "You voted me out and I was loyal 😤 wake up.",
    },
  },
  {
    nick: "El Relojero",
    text: {
      es: "Ojo todos: @all no os fieis del amanecer sin más.",
      en: "Heads up @all: don't trust the dawn blindly.",
    },
  },
];

/** Nicks conocidos de la sala (para resaltar @menciones). Orden por longitud desc. para casar el más largo. */
const KNOWN_NICKS = [...PLAYERS.map((p) => p.nick), "all", "todos"].sort(
  (a, b) => b.length - a.length,
);
const MENTION_RE = new RegExp(
  `@(${KNOWN_NICKS.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
  "g",
);

/** Parte el texto y pinta cada @mención reconocida como chip (azul = dirigida; `@all` resaltado). */
export function renderWithMentions(text: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  MENTION_RE.lastIndex = 0;
  let i = 0;
  // biome-ignore lint/suspicious/noAssignInExpressions: patrón estándar de exec en bucle.
  while ((m = MENTION_RE.exec(text)) !== null) {
    if (m.index > last) out.push(<Fragment key={`t${i}`}>{text.slice(last, m.index)}</Fragment>);
    const target = m[1];
    const isAll = target === "all" || target === "todos";
    out.push(
      <span
        key={`m${i}`}
        className={cn(
          "rounded px-1 font-medium",
          isAll ? "bg-primary/20 text-primary" : "bg-intel/20 text-intel",
        )}
      >
        @{target}
      </span>,
    );
    last = m.index + m[0].length;
    i += 1;
  }
  if (last < text.length) out.push(<Fragment key="tend">{text.slice(last)}</Fragment>);
  return out;
}

/** Panel interior del chat (reutilizado por el drawer transversal y por la maqueta autónoma). */
export function ChatPanel() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Río de mensajes */}
      <div className="flex flex-1 flex-col justify-end gap-2 overflow-y-auto py-1">
        {GENERAL_CHAT.map((line, idx) => (
          <div
            key={`${line.nick}-${idx}`}
            className={cn(
              "max-w-[90%] rounded-2xl rounded-bl-sm border px-3 py-2",
              line.system
                ? "self-center border-gold/40 bg-gold/5 text-center"
                : "border-border bg-card",
            )}
          >
            <p className="flex items-center gap-1.5 font-mono text-xs">
              <span className={line.system ? "text-gold" : "text-primary"}>
                {line.nick}
                {line.system ? " 🎙" : ""}
              </span>
              {line.statusLabel && (
                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                  {mt(line.statusLabel.es, line.statusLabel.en)}
                </span>
              )}
            </p>
            <p className="text-sm">{renderWithMentions(mt(line.text.es, line.text.en))}</p>
          </div>
        ))}
      </div>

      {/* Nota de menciones (@all = solo host en el MVP) */}
      <p className="flex items-start gap-1.5 rounded-lg border border-border bg-card/50 px-2.5 py-1.5 text-[11px] leading-snug text-muted-foreground">
        <AtSign className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
        {mt(
          "Escribe @ para mencionar (le llega un aviso). @all avisa a toda la banda — solo el anfitrión.",
          "Type @ to mention (they get a ping). @all pings the whole crew — host only.",
        )}
      </p>

      {/* Compositor */}
      <div className="flex items-center gap-2">
        <Input
          placeholder={mt("escribe…  (@ para mencionar)", "type…  (@ to mention)")}
          aria-label={mt("Mensaje", "Message")}
        />
        <Button size="icon" variant="secondary" aria-label={mt("Enviar", "Send")}>
          <Send className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

/**
 * Botón de chat con badge de no leídos para la cabecera (transversal). Abre el `ChatPanel` como drawer
 * desde la derecha (`Sheet side="right"`). Al abrir, el badge se pone a cero.
 */
export function MockChatButton({
  unread = 3,
  open,
  onOpenChange,
}: {
  unread?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [seen, setSeen] = useState(false);
  const pending = seen || open ? 0 : unread;
  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (o) setSeen(true);
        onOpenChange?.(o);
      }}
    >
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={mt("Abrir el chat de la banda", "Open the crew chat")}
          className="relative grid h-9 w-9 place-items-center rounded-full border border-border bg-card/70 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          <MessageSquare className="h-4 w-4" aria-hidden />
          {pending > 0 && (
            <span
              aria-live="polite"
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
        <div className="mt-2 min-h-0 flex-1">
          <ChatPanel />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Maqueta autónoma (entrada del índice): explica la pieza y muestra el panel abierto en un marco. */
export function ChatMock() {
  return (
    <Screen>
      <MockTopBar title={mt("Chat general · CHAT", "General chat · CHAT")} />
      <p className="text-sm text-muted-foreground">
        {mt(
          "El chat general es un canal persistente, accesible toda la partida desde el 💬 de la cabecera (toca el icono de arriba para verlo como drawer). Aquí se muestra abierto. Escriben vivos y eliminados; los eliminados no votan. @nick avisa a un jugador, @all a toda la banda (solo el anfitrión).",
          "The general chat is a persistent channel, open all game from the 💬 in the header (tap the icon above to see it as a drawer). Shown open here. Alive and eliminated players write; the eliminated don't vote. @nick pings one player, @all the whole crew (host only).",
        )}
      </p>
      <div className="flex min-h-[28rem] flex-1 flex-col rounded-xl border border-border bg-card/40 p-3">
        <p className="mb-2 font-display text-sm uppercase tracking-[0.2em]">
          {mt("Chat de la banda", "Crew chat")} <span className="text-intel">🌐</span>
        </p>
        <div className="min-h-0 flex-1">
          <ChatPanel />
        </div>
      </div>
    </Screen>
  );
}
