import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { RoomView } from "@repo/contract";
import { Flame, Lock } from "lucide-react";
import { useState } from "react";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { mt, ownReconFeedback } from "./gameCopy";

/**
 * S12 — La Bóveda (interfaz del BUITRE vivo): dial de tajada 0..cutMax → setCut.
 * Único rastro: el olfato del confidente (self.informantProbability). Datos REALES del contrato.
 */
export function Vault({
  room,
  onSetCut,
  pending,
}: {
  room: RoomView;
  onSetCut: (amount: number) => void;
  pending: boolean;
}) {
  const vault = room.self.vault;
  const cutMax = vault?.cutMax ?? 0;
  const confirmedCut = vault?.cut ?? null;
  const [cut, setCut] = useState(confirmedCut ?? 0);
  const confirmed = confirmedCut !== null && confirmedCut === cut;

  const stashAfter = room.self.stashTotal + cut;
  const informantPct = Math.round(room.self.informantProbability * 100);
  const step = Math.max(1, Math.round(cutMax / 100));
  // VAULT-01: feedback del recon PROPIO (según tus aciertos), sin datos de banda (apuestas a ciegas).
  const ownRecon = ownReconFeedback(room.self.recon?.results, true);

  return (
    <Screen>
      <GameHud room={room} showRole />

      <header className="rounded-xl border border-primary/20 bg-card/70 p-4">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
          {mt("La Bóveda", "The Vault")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {mt(
            "El golpe está en marcha. Decide cuánto te llevas por lo bajo.",
            "The job's underway. Decide how much you skim on the side.",
          )}
        </p>
      </header>

      <HowToPlay screen="vault" room={room} />

      {ownRecon && (
        <p className="rounded-xl border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
          {ownRecon}
        </p>
      )}

      {/* Dial de tajada */}
      <section className="rounded-xl border border-stash/30 bg-stash/5 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Lock className="h-4 w-4 text-stash" aria-hidden />
          <span className="font-display text-sm uppercase tracking-wide text-stash">
            {mt("¿Cuánto te llevas?", "How much do you take?")}
          </span>
        </div>
        <Slider
          value={[cut]}
          max={cutMax}
          step={step}
          onValueChange={(v) => setCut(v[0] ?? 0)}
          aria-label={mt("Tajada", "Cut")}
        />
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">
            0 … {cutMax} ({mt("tope", "max")})
          </span>
          <span className="tabular text-right text-sm">
            {mt("te llevas", "you take")}:{" "}
            <span className="text-2xl font-bold text-stash">{cut}</span>
            <br />
            <span className="text-xs text-muted-foreground">
              {mt("alijo", "stash")}: {room.self.stashTotal} → {stashAfter}
            </span>
          </span>
        </div>
      </section>

      {/* Olfato del confidente (único rastro reactivo) */}
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card/60 p-4">
        <div className="flex items-start gap-3">
          <Flame className="mt-0.5 h-4 w-4 text-destructive" aria-hidden />
          <div className="flex-1">
            <p className="flex items-center gap-2 text-sm">
              {mt("Olfato del confidente", "The informant's nose")}
              <Lock className="h-3 w-3 text-stash" aria-hidden />
            </p>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-destructive transition-all"
                  style={{ width: `${informantPct}%` }}
                />
              </div>
              <span className="tabular w-10 text-right text-sm font-semibold text-destructive">
                {informantPct}%
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {mt(
                `Calor acumulado: ${room.self.heatTotal}. Si te agazapas, se enfría.`,
                `Heat so far: ${room.self.heatTotal}. Lay low and it cools.`,
              )}
            </p>
          </div>
        </div>
      </section>

      <Button size="lg" onClick={() => onSetCut(cut)} disabled={pending || confirmed}>
        {confirmed
          ? mt(`Tajada confirmada: ${cut}`, `Cut locked: ${cut}`)
          : mt("Confirmar tajada", "Confirm cut")}
      </Button>
    </Screen>
  );
}
