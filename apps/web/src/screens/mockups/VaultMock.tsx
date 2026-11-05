import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { Flame, Lock } from "lucide-react";
import { useState } from "react";
import { HowToPlay } from "../game/HowToPlay";
import { ownReconFeedback } from "../game/gameCopy";
import { MockTopBar } from "./MockShell";
import { HEIST_PITCH, mockHelpRoom, mt } from "./mock";

// VAULT-01: resultados mock del recon PROPIO (2/5 aciertos → recon flojo). El tono buitre lo pone
// `ownReconFeedback` (reutilizado del front para no desincronizar el copy).
const MOCK_RECON_RESULTS = [
  { chosenIndex: 0, correctIndex: 0 },
  { chosenIndex: 1, correctIndex: 1 },
  { chosenIndex: 0, correctIndex: 2 },
  { chosenIndex: 3, correctIndex: 1 },
  { chosenIndex: 2, correctIndex: 0 },
];

const SHARE = 500; // tu parte esperada
const CUT_MAX = 300; // tope de tajada
const STASH_BASE = 1240;

/** S12 — La Bóveda (interfaz del BUITRE): dial de tajada + doble rastro (blando/duro) reactivo. */
export function VaultMock() {
  const [cut, setCut] = useState(180);
  const [clear, setClear] = useState(true); // bóveda clara vs a ciegas
  const [confirmed, setConfirmed] = useState(false);

  const gives = SHARE - cut;
  const stashAfter = STASH_BASE + cut;
  const heatTonight = Math.round((cut / (cut + 260)) * 100);
  const heatCalm = 9;
  const coins = Math.min(5, Math.round(cut / 70));
  // VAULT-01: feedback del recon PROPIO (tono buitre; apuesta "a ciegas", sin datos de banda).
  const ownRecon = ownReconFeedback(MOCK_RECON_RESULTS, true);

  return (
    <Screen>
      <MockTopBar title={mt("Bóveda · S12", "The Vault · S12")} steps="vault" />

      <header className="rounded-xl border border-primary/20 bg-card/70 p-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Ronda 3 · La Bóveda", "Round 3 · The Vault")}
          </span>
          <span className="tabular text-sm text-muted-foreground">⏱ 5:48</span>
        </div>
        <p className="text-balance text-sm text-muted-foreground">
          {mt(HEIST_PITCH.es, HEIST_PITCH.en)}
        </p>
        <button
          type="button"
          onClick={() => setClear((c) => !c)}
          className={cn(
            "mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs",
            clear ? "border-intel/50 text-intel" : "border-border text-muted-foreground",
          )}
        >
          🔦{" "}
          {clear
            ? mt("Bóveda CLARA — lo que falte, se verá", "Clear vault — any gap will show")
            : mt("Bóveda A CIEGAS — el hueco se difumina", "Blind vault — the gap blurs")}
          <span className="opacity-60">· {mt("tocar para alternar", "tap to toggle")}</span>
        </button>
      </header>

      {/* TIP-01: chip plegable "¿Cómo se juega?" (variante buitre). */}
      <HowToPlay screen="vault" room={mockHelpRoom("vulture")} />

      {/* VAULT-01: feedback del recon PROPIO (tono por rol). */}
      {ownRecon && (
        <p className="rounded-xl border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
          {ownRecon}
        </p>
      )}

      {/* Tu parte / entregas */}
      <div className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3 text-sm">
        <span className="text-muted-foreground">
          {mt("Tu parte", "Your share")}: {SHARE}
        </span>
        <span className="tabular">
          {mt("entregas", "you hand in")}: <span className="text-foreground">{gives}</span>
        </span>
      </div>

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
          max={CUT_MAX}
          step={10}
          onValueChange={(v) => {
            setCut(v[0] ?? 0);
            setConfirmed(false);
          }}
          aria-label={mt("Tajada", "Cut")}
        />
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">
            0 … {CUT_MAX} ({mt("tope", "max")})
          </span>
          <span className="tabular text-right text-sm">
            {mt("te llevas", "you take")}:{" "}
            <span className="text-2xl font-bold text-stash">{cut}</span>
            <br />
            <span className="text-xs text-muted-foreground">
              {mt("alijo", "stash")}: {STASH_BASE} → {stashAfter}
            </span>
          </span>
        </div>
      </section>

      {/* Rastro que dejas */}
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-card/60 p-4">
        <span className="font-display text-sm uppercase tracking-wide text-muted-foreground">
          {mt("Rastro que dejas", "The trail you leave")}
        </span>

        {/* Olfato del confidente (el único rastro que importa decidir: el déficit ya se da por supuesto) */}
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
                  style={{ width: `${heatTonight}%` }}
                />
              </div>
              <span className="tabular w-10 text-right text-sm font-semibold text-destructive">
                {heatTonight}%
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {cut === 0
                ? mt("Noche tranquila. El rastro se enfría.", "Quiet night. The trail cools.")
                : mt(`si no robas → mañana ${heatCalm}%`, `lay low → tomorrow ${heatCalm}%`)}
            </p>
            <p aria-hidden className="mt-0.5 text-sm">
              {"🪙 ".repeat(coins).trim() || "·"}
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <Button size="lg" onClick={() => setConfirmed(true)} disabled={confirmed}>
          {confirmed
            ? mt(`Tajada confirmada: ${cut}`, `Cut locked: ${cut}`)
            : mt("Confirmar aportación y tajada", "Confirm share and cut")}
        </Button>
        <Button variant="outline">
          {mt("‹ Abrir el conclave ›", "‹ Open the roost ›")}
          <span className="ml-auto font-mono text-xs opacity-70">
            {mt("2 buitres · toca elegir delación", "2 vultures · pick a tip-off")}
          </span>
        </Button>
      </div>
    </Screen>
  );
}
