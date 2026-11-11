import { Screen } from "@/components/Screen";
import type { RoomView } from "@repo/contract";
import { ShieldCheck } from "lucide-react";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { mt, ownReconFeedback } from "./gameCopy";

/**
 * S11 — La Bóveda del HONRADO: informativo. El honrado no decide nada en la bóveda; aporta su parte
 * y el golpe sigue. Sin acción (no hay `setCut` para honrados); la vista avanza sola.
 */
export function LoyalVault({ room }: { room: RoomView }) {
  // VAULT-01: feedback del recon PROPIO (según tus aciertos), sin datos de banda.
  const ownRecon = ownReconFeedback(room.self.recon?.results, false);
  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole />

      <header className="rounded-xl border border-primary/20 bg-card/70 p-4">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
          {mt("La Bóveda", "The Vault")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {mt("El golpe está en marcha.", "The job's underway.")}
        </p>
      </header>

      <HowToPlay screen="vault" room={room} />

      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <ShieldCheck className="h-14 w-14 text-loyal" strokeWidth={1.4} aria-hidden />
        <p className="max-w-xs text-balance text-muted-foreground">
          {mt("Aportas tu parte entera.", "You hand in your full share.")}
        </p>
        <p className="max-w-xs text-balance text-sm text-muted-foreground">
          {mt(
            "Esta noche no decides nada más. Mientras, los buitres eligen a quién entregar a la policía: si mañana no estás, ha sido eso (salvo que tengas la coartada).",
            "Nothing else to decide tonight. Meanwhile, the vultures pick who to hand to the cops: if you're gone tomorrow, that's why (unless you hold the alibi).",
          )}
        </p>
        {ownRecon && (
          <p className="max-w-xs text-balance rounded-lg border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
            {ownRecon}
          </p>
        )}
      </div>

      <p className="text-center font-mono text-xs text-muted-foreground">
        {mt(
          "Cuando acaben todos (o se acabe el reloj) amanece y verás qué ha pasado.",
          "When everyone's done (or the clock runs out) dawn breaks and you'll see what happened.",
        )}
      </p>
    </Screen>
  );
}
