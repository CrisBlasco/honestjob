import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { PLAYERS, mt } from "./mock";

const SELF_ID = "p2"; // El Relojero es el Vigía en la banda de ejemplo

/** S15 — El Vigía elige a quién vigilar (se abre desde el estudio del recon; 🔒 solo el Vigía). */
export function LookoutMock() {
  const watchables = PLAYERS.filter((p) => p.status === "alive" && p.id !== SELF_ID);
  const [target, setTarget] = useState<string | null>(null);
  const targetNick = watchables.find((w) => w.id === target)?.nick;

  return (
    <Screen className="justify-between">
      <MockTopBar title={mt("Vigía · S15", "The Lookout · S15")} />

      <div className="flex flex-1 flex-col items-center justify-center gap-7 text-center">
        <WatcherEmblem />

        <div className="flex flex-col items-center gap-2">
          <p className="font-display text-2xl font-extrabold uppercase tracking-wide text-intel">
            {mt("Elegir a quién vigilar", "Choose who to watch")}
          </p>
          <p className="max-w-xs text-balance text-sm text-muted-foreground">
            {mt(
              "Esta noche, ¿a quién no le quitas ojo? Mañana sabrás si picoteó.",
              "Tonight, who do you keep an eye on? At dawn you'll know if they skimmed.",
            )}
          </p>
        </div>

        {/* Dropdown (consistente con la votación; escala a 20 jugadores). */}
        <Select value={target ?? undefined} onValueChange={setTarget}>
          <SelectTrigger
            className="h-12 w-full border-intel/30 text-base"
            aria-label={mt("A quién vigilar", "Who to watch")}
          >
            <SelectValue placeholder={mt("Elegir jugador…", "Choose a player…")} />
          </SelectTrigger>
          <SelectContent>
            {watchables.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.nick}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Button size="lg" disabled={!target}>
          {mt(`Vigilar a ${targetNick ?? "…"}`, `Watch ${targetNick ?? "…"}`)}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {mt("Nadie sabe a quién vigilas.", "No one knows who you're watching.")}
        </p>
      </div>
    </Screen>
  );
}

/**
 * Emblema de vigilancia: el ojo dentro de una mira/retícula con anillos — guiño al isotipo de
 * marca (bóveda + mira de reconocimiento). Da peso al momento del Vigía y llena la pantalla.
 */
function WatcherEmblem() {
  return (
    <div className="relative grid h-44 w-44 place-items-center" aria-hidden>
      <div className="absolute inset-0 rounded-full bg-intel/15 blur-2xl" />
      <div className="absolute inset-0 rounded-full border border-intel/20" />
      <div className="absolute inset-4 rounded-full border border-intel/30 motion-safe:animate-pulse-glow" />
      <div className="absolute inset-9 rounded-full border border-intel/40" />
      {/* marcas de mira (N · S · E · O) */}
      <span className="absolute left-1/2 top-1 h-4 w-px -translate-x-1/2 bg-intel/50" />
      <span className="absolute bottom-1 left-1/2 h-4 w-px -translate-x-1/2 bg-intel/50" />
      <span className="absolute left-1 top-1/2 h-px w-4 -translate-y-1/2 bg-intel/50" />
      <span className="absolute right-1 top-1/2 h-px w-4 -translate-y-1/2 bg-intel/50" />
      <Eye className="relative h-16 w-16 text-intel" strokeWidth={1.4} />
    </div>
  );
}
