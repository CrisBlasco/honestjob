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
import { Globe, Lock, Send } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { PLAYERS, mt } from "./mock";

type Skin = "conclave" | "reckoning";

interface ChatMsg {
  nick: string;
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

const RECKONING_CHAT: ChatMsg[] = [
  {
    nick: "El Relojero",
    text: {
      es: "La Gata falló todo el recon, sospechoso.",
      en: "La Gata missed the whole recon, suspicious.",
    },
  },
  {
    nick: "La Gata",
    text: { es: "¡Yo aporté entera mi parte!", en: "I handed in my full share!" },
  },
];

/** S13 — Conclave del buitre (🔒). */
export function ConclaveMock() {
  return <Deliberation skin="conclave" />;
}

/** S17 — Ajuste de cuentas (🌐). */
export function ReckoningMock() {
  return <Deliberation skin="reckoning" />;
}

function Deliberation({ skin }: { skin: Skin }) {
  const isConclave = skin === "conclave";
  // En el conclave solo se señala a honrados vivos; en el ajuste, a cualquier vivo.
  const candidates = PLAYERS.filter(
    (p) => p.status === "alive" && (isConclave ? p.band === "loyal" : true),
  );
  const [target, setTarget] = useState<string | null>(null);
  const chat = isConclave ? CONCLAVE_CHAT : RECKONING_CHAT;

  const title = isConclave
    ? mt("El Conclave", "The Roost")
    : mt("Ajuste de cuentas", "The Reckoning");
  const targetNick = candidates.find((c) => c.id === target)?.nick;

  return (
    <Screen className="justify-between">
      <MockTopBar
        title={isConclave ? "Conclave · S13" : "Ajuste · S17"}
        steps={isConclave ? "conclave" : "reckoning"}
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
              ? mt(
                  "🦅 La Sombra · El Chófer — 2 en la sombra",
                  "🦅 La Sombra · El Chófer — 2 in the dark",
                )
              : mt("6 vivos · 4/6 han votado", "6 alive · 4/6 voted")}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs",
            isConclave ? "bg-stash/15 text-stash" : "bg-intel/15 text-intel",
          )}
        >
          {isConclave ? <Lock className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
          <span className="tabular">⏱ 4:12</span>
        </span>
      </div>

      {/* Río de chat */}
      <div className="flex flex-1 flex-col justify-end gap-2 overflow-y-auto py-2">
        {chat.map((m) => (
          <div
            key={m.nick}
            className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2"
          >
            <p className="font-mono text-xs text-primary">{m.nick}</p>
            <p className="text-sm">{mt(m.text.es, m.text.en)}</p>
          </div>
        ))}
      </div>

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

      {/* Compositor */}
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
    </Screen>
  );
}
