import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Globe, Lock, MessageSquare, Send } from "lucide-react";
import { useState } from "react";
import { renderWithMentions } from "./ChatMock";
import { MockTopBar } from "./MockShell";
import { PLAYERS, mt } from "./mock";

type Skin = "conclave" | "reckoning";

interface ChatMsg {
  nick: string;
  /** Etiqueta de estado junto al nick (solo eliminados — escriben pero no votan). */
  statusLabel?: { es: string; en: string };
  text: { es: string; en: string };
}

const CONCLAVE_CHAT: ChatMsg[] = [
  {
    nick: "El Chófer",
    text: {
      es: "El Vigía anda cerca, cuidado con la Gata.",
      en: "The Lookout's sniffing around, watch La Gata.",
    },
  },
  {
    nick: "La Sombra",
    text: {
      es: "El Relojero votó raro… ¿lo quitamos?",
      en: "El Relojero voted odd… do we drop him?",
    },
  },
];

/** S13 — Conclave del buitre (🔒). CONC-01: con 2+ buitres hay chat; con un buitre solitario (sin
 *  cómplices) NO hay chat ni compositor, solo el selector de a quién delatar. La maqueta se puede
 *  previsualizar en ambos casos. */
export function ConclaveMock() {
  const [solo, setSolo] = useState(false);
  return <Deliberation skin="conclave" solo={solo} onToggleSolo={() => setSolo((s) => !s)} />;
}

/** S17 — Ajuste de cuentas (🌐). */
export function ReckoningMock() {
  return <Deliberation skin="reckoning" />;
}

function Deliberation({
  skin,
  solo = false,
  onToggleSolo,
}: {
  skin: Skin;
  // CONC-01: buitre solitario (sin cómplices) → sin chat del cónclave.
  solo?: boolean;
  onToggleSolo?: () => void;
}) {
  const isConclave = skin === "conclave";
  // El chat solo existe con cómplices (buitre acompañado) o en el ajuste público.
  // El chat del ajuste vive en el panel lateral (burbuja 💬 del HUD); aquí solo el del conclave.
  const hasChat = isConclave && !solo;
  const [chatOpen, setChatOpen] = useState(false);
  // En el conclave solo se señala a honrados vivos; en el ajuste, a cualquier vivo.
  const candidates = PLAYERS.filter(
    (p) => p.status === "alive" && (isConclave ? p.band === "loyal" : true),
  );
  const [target, setTarget] = useState<string | null>(null);
  const chat = CONCLAVE_CHAT;

  const title = isConclave
    ? mt("El Conclave", "The Roost")
    : mt("Ajuste de cuentas", "The Reckoning");
  const targetNick = candidates.find((c) => c.id === target)?.nick;

  return (
    <Screen className="justify-between">
      <MockTopBar
        title={isConclave ? "Conclave · S13" : "Ajuste · S17"}
        steps={isConclave ? "conclave" : "reckoning"}
        viewer={{ isVulture: isConclave, isLookout: false }}
        context={isConclave ? { alone: false } : undefined}
        chatOpen={chatOpen}
        onChatOpenChange={setChatOpen}
      />

      {/* Cabecera */}
      <div
        className={cn(
          "flex items-center justify-between rounded-xl border px-4 py-3",
          isConclave ? "border-stash/30 bg-stash/5" : "border-intel/30 bg-intel/5",
        )}
      >
        <div>
          <p className="font-display text-sm uppercase tracking-[0.2em]">{title}</p>
          <p className="text-xs text-muted-foreground">
            {isConclave
              ? solo
                ? mt("🦅 Vuelas solo, de momento.", "🦅 You fly alone, for now.")
                : mt(
                    "🦅 La Sombra · El Chófer — 2 en la sombra",
                    "🦅 La Sombra · El Chófer — 2 in the dark",
                  )
              : mt("6 vivos · 4/6 han votado", "6 alive · 4/6 voted")}
          </p>
        </div>
        {/* VOTO-02: en el ajuste, chip con el contador de votos "X/Y votos" (como `Reckoning.tsx`). */}
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs",
            isConclave ? "bg-stash/15 text-stash" : "bg-intel/15 text-intel",
          )}
        >
          {isConclave ? <Lock className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
          {isConclave ? (
            <span className="tabular">⏱ 4:12</span>
          ) : (
            <span className="tabular font-semibold">3/5 {mt("votos", "votes")}</span>
          )}
        </span>
      </div>

      {/* Río de chat — CONC-01: el buitre solitario (sin cómplices) no tiene con quién conspirar, no hay chat. */}
      {!isConclave ? (
        // Ajuste: UNA acción (votar) + invitación a debatir en el chat general (panel lateral del HUD).
        <section className="flex flex-col items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
          <MessageSquare className="h-7 w-7 text-primary" strokeWidth={1.5} aria-hidden />
          <p className="text-sm text-foreground">
            {mt(
              "Antes de votar, decidid con la banda en el chat a quién entregar. Si los votos se reparten, se salva el buitre.",
              "Before voting, decide with the crew in the chat who to hand over. If the votes are scattered, the vulture walks.",
            )}
          </p>
          <Button variant="outline" onClick={() => setChatOpen(true)}>
            <MessageSquare aria-hidden />
            {mt("Abrir el chat de la banda", "Open the crew chat")}
          </Button>
        </section>
      ) : hasChat ? (
        <div className="flex flex-1 flex-col justify-end gap-2 overflow-y-auto py-2">
          {chat.map((m) => (
            <div
              key={m.nick}
              className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2"
            >
              <p className="flex items-center gap-1.5 font-mono text-xs">
                <span className="text-primary">{m.nick}</span>
                {m.statusLabel && (
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                    {mt(m.statusLabel.es, m.statusLabel.en)}
                  </span>
                )}
              </p>
              <p className="text-sm">{renderWithMentions(mt(m.text.es, m.text.en))}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-center">
          <p className="text-sm text-muted-foreground">
            {mt("Esta noche decides en silencio.", "Tonight you decide in silence.")}
          </p>
          <p className="font-mono text-xs text-muted-foreground/70">
            {mt(
              "sin cómplices, no hay conclave que susurrar",
              "no accomplices, no roost to whisper in",
            )}
          </p>
        </div>
      )}

      {/* Panel de decisión */}
      <section
        className={cn(
          "flex flex-col gap-3 rounded-xl border p-4",
          isConclave ? "border-stash/30" : "border-intel/30",
        )}
      >
        <p className="font-display text-sm uppercase tracking-wide text-muted-foreground">
          {isConclave
            ? mt("A quién entregamos esta noche", "Who do we hand over tonight")
            : mt(
                "Voto — a quién entregáis (secreto hasta el cierre)",
                "Vote — who to hand over (secret until close)",
              )}
        </p>
        {/* Dropdown (no chips): con hasta 20 jugadores, una lista desplegable escala mejor. */}
        <Select value={target ?? undefined} onValueChange={setTarget}>
          <SelectTrigger
            aria-label={
              isConclave
                ? mt("A quién delatar", "Who to tip off")
                : mt("A quién votar", "Who to vote")
            }
          >
            <SelectValue placeholder={mt("Elegir jugador…", "Choose a player…")} />
          </SelectTrigger>
          <SelectContent>
            {candidates.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.nick}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isConclave ? (
          <p className="text-xs text-muted-foreground">
            ⚠{" "}
            {mt(
              "si tiene coartada, la delación falla (lo sabréis en el amanecer)",
              "if they have an alibi, the tip-off fails (you'll know at dawn)",
            )}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {mt(
              "Han votado 4/6 · a quién → se revela al cerrar",
              "4/6 voted · who → revealed at close",
            )}
            {" · "}
            <span className="text-foreground">{mt("‹ cambiar voto ›", "‹ change vote ›")}</span>
          </p>
        )}

        <Button disabled={!target}>
          {isConclave
            ? mt(`Delatar a ${targetNick ?? "…"}`, `Tip off ${targetNick ?? "…"}`)
            : mt(`Votar a ${targetNick ?? "…"}`, `Vote ${targetNick ?? "…"}`)}
        </Button>
      </section>

      {/* Compositor — sin chat (buitre solitario) no hay nada que escribir. */}
      {hasChat && (
        <div className="flex items-center gap-2">
          <Input
            placeholder={
              isConclave
                ? mt("escribe en la sombra…", "whisper in the dark…")
                : mt("escribe…", "type…")
            }
            aria-label={mt("Mensaje", "Message")}
          />
          <Button size="icon" variant="secondary" aria-label={mt("Enviar", "Send")}>
            <Send className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      )}

      {/* Toggle de variante (solo maqueta del conclave): buitre acompañado ↔ solitario. */}
      {isConclave && onToggleSolo && (
        <button
          type="button"
          onClick={onToggleSolo}
          className="self-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {solo
            ? mt("ver variante: buitre con cómplices", "preview: vulture with accomplices")
            : mt("ver variante: buitre solitario (sin chat)", "preview: lone vulture (no chat)")}
        </button>
      )}
    </Screen>
  );
}
