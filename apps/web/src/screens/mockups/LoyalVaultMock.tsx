import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { HowToPlay } from "../game/HowToPlay";
import { ownReconFeedback } from "../game/gameCopy";
import { MockTopBar } from "./MockShell";
import { HEIST_PITCH, mockHelpRoom, mt } from "./mock";

const SHARE = 500; // tu parte esperada

// VAULT-01: recon PROPIO del honrado (4/5 aciertos → recon bueno; tono honrado vía `ownReconFeedback`).
const MOCK_RECON_RESULTS = [
  { chosenIndex: 0, correctIndex: 0 },
  { chosenIndex: 1, correctIndex: 1 },
  { chosenIndex: 2, correctIndex: 2 },
  { chosenIndex: 1, correctIndex: 1 },
  { chosenIndex: 3, correctIndex: 0 },
];

/**
 * S11 — La Bóveda del HONRADO: solo "aporta tu parte". Sin dial, sin alijo, sin olfato,
 * sin conclave (ese panel no existe en el cliente del honrado; §B.5).
 */
export function LoyalVaultMock() {
  const [confirmed, setConfirmed] = useState(false);
  const ownRecon = ownReconFeedback(MOCK_RECON_RESULTS, false);

  return (
    <Screen className="justify-between">
      <MockTopBar title={mt("Bóveda · honrado · S11", "The Vault · loyal · S11")} steps="vault" />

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
      </header>

      {/* TIP-01: chip plegable "¿Cómo se juega?" (variante honrado). */}
      <HowToPlay screen="vault" room={mockHelpRoom("loyal")} />

      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <ShieldCheck className="h-14 w-14 text-loyal" strokeWidth={1.4} aria-hidden />
        <div>
          <p className="text-muted-foreground">
            {mt("Aportas tu parte entera", "You hand in your full share")}
          </p>
          <p className="tabular font-display text-5xl font-extrabold text-gold">{SHARE}</p>
        </div>
        <p className="max-w-xs text-balance text-sm text-muted-foreground">
          {mt(
            "Esta noche no decides nada más. Mañana tocará señalar a quien metió el pico.",
            "Nothing else to decide tonight. Tomorrow you point at whoever skimmed.",
          )}
        </p>
        {/* VAULT-01: feedback del recon PROPIO (tono honrado). */}
        {ownRecon && (
          <p className="max-w-xs text-balance rounded-lg border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
            {ownRecon}
          </p>
        )}
      </div>

      <Button size="lg" onClick={() => setConfirmed(true)} disabled={confirmed}>
        {confirmed
          ? mt("Parte aportada — vuelve al amanecer", "Share handed in — see you at dawn")
          : mt("Aportar mi parte", "Hand in my share")}
      </Button>
    </Screen>
  );
}
