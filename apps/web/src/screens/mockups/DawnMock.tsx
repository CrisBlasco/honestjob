import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Lock, Siren, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";
import { HowToPlay } from "../game/HowToPlay";
import { bandReconConsequence, reconLootEffect, reconQualityLabel } from "../game/gameCopy";
import { MockTopBar } from "./MockShell";
import { mockHelpRoom, mt } from "./mock";

/** S16 — Amanecer: 3 bloques en secuencia (tap para avanzar); déficit nítido o emborronado. */
export function DawnMock() {
  const [step, setStep] = useState(0); // 0 intro · 1 botín · 2 quién cayó · 3 beats privados
  const [clear, setClear] = useState(false); // bóveda nítida vs a ciegas

  const next = () => setStep((s) => Math.min(s + 1, 3));
  // VAULT-01: nota de banda. `clear` ≈ recon bueno (bóveda visible); si no, recon flojo (a ciegas).
  const teamScore = clear ? 0.82 : 0.33;
  const vaultBlind = !clear;

  return (
    <Screen className="justify-between">
      <MockTopBar title={mt("Amanecer · S16", "Dawn · S16")} steps="amanecer" />

      {/* TIP-01: chip plegable "¿Cómo se juega?" (variante honrado). */}
      <HowToPlay screen="amanecer" room={mockHelpRoom("loyal")} />

      <button
        type="button"
        onClick={() => setClear((c) => !c)}
        className={cn(
          "self-center rounded-full border px-3 py-1 text-xs",
          clear ? "border-intel/50 text-intel" : "border-border text-muted-foreground",
        )}
      >
        {clear
          ? mt("recon bueno (déficit visible)", "good recon (deficit visible)")
          : mt("recon malo (a ciegas)", "bad recon (blind)")}{" "}
        · {mt("alternar", "toggle")}
      </button>

      <div
        className="flex flex-1 flex-col justify-center gap-4"
        onClick={step < 3 ? next : undefined}
        onKeyDown={
          step < 3
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") next();
              }
            : undefined
        }
        role={step < 3 ? "button" : undefined}
        tabIndex={step < 3 ? 0 : undefined}
        aria-label={step < 3 ? mt("Toca para seguir", "Tap to continue") : undefined}
      >
        <header className="text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Amanece · Ronda 3", "Dawn · Round 3")}
          </p>
          <p className="text-muted-foreground">
            {mt("«Amanece. Recuento.»", "«Dawn breaks. Count up.»")}
          </p>
        </header>

        <AnimatePresence>
          {step >= 1 && (
            <Block
              key="b1"
              icon={<Sparkles className="h-5 w-5 text-primary" />}
              label={mt("El botín", "The haul")}
            >
              {clear ? (
                <p className="text-sm">
                  {mt("Faltan ", "Short ")}
                  <span className="tabular font-semibold text-destructive">240</span>
                  {mt(
                    " del botín. Alguien metió el pico — y con este plano, se nota.",
                    " from the haul. Someone skimmed — and with this blueprint, it shows.",
                  )}
                </p>
              ) : (
                <p className="text-sm">
                  {mt("Falta ", "Short ")}
                  <span className="rounded bg-muted px-2 py-0.5 font-mono text-muted-foreground blur-[1.5px]">
                    ¿?
                  </span>
                  {mt(
                    " — con ese plano, cualquiera sabe cuánto.",
                    " — with that blueprint, who knows how much.",
                  )}
                </p>
              )}
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {mt("Botín acumulado", "Haul so far")}: ~3.300
              </p>
              {/* VAULT-01: nota de banda (calidad del plano + efecto en el bote + consecuencia por rol). */}
              <p className="mt-2 border-t border-border/50 pt-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{reconQualityLabel(teamScore)}</span>{" "}
                · {reconLootEffect(teamScore)} {bandReconConsequence(vaultBlind, false)}
              </p>
            </Block>
          )}

          {step >= 2 && (
            <Block
              key="b2"
              icon={<Siren className="h-5 w-5 text-destructive" />}
              label={mt("¿Quién cayó?", "Who fell?")}
              emphasis
            >
              <p className="text-sm">
                {mt("La poli se llevó a ", "The cops took ")}
                <span className="font-semibold">El Fontanero</span>
                {mt(": era ", ": he was ")}
                <span className="font-semibold text-loyal">HONRADO</span>
                {mt(". Alguien habló.", ". Someone talked.")}
              </p>
            </Block>
          )}

          {step >= 3 && (
            <Block
              key="b3"
              icon={<Lock className="h-5 w-5 text-stash" />}
              label={mt("Solo para ti", "For your eyes only")}
              sealed
            >
              <div className="flex items-start gap-2">
                <Eye className="mt-0.5 h-4 w-4 text-intel" aria-hidden />
                <p className="text-sm">
                  {mt("Informe del Vigía: ", "Lookout report: ")}
                  <span className="font-semibold">La Sombra</span>{" "}
                  <span className="text-destructive">{mt("PICOTEÓ", "SKIMMED")}</span>.
                </p>
              </div>
            </Block>
          )}
        </AnimatePresence>

        {step < 3 && (
          <p className="text-center font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {mt("‹ toca para seguir ›", "‹ tap to continue ›")}
          </p>
        )}
      </div>

      {step >= 3 && (
        <div className="flex items-center gap-3">
          <Button variant="outline" className="flex-1">
            {mt("Ir al tablón", "Go to the board")}
          </Button>
          <Button className="flex-1">{mt("Al ajuste", "To the reckoning")}</Button>
        </div>
      )}
    </Screen>
  );
}

function Block({
  icon,
  label,
  children,
  emphasis,
  sealed,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  emphasis?: boolean;
  sealed?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "rounded-xl border p-4",
        sealed
          ? "border-stash/40 bg-stash/5"
          : emphasis
            ? "border-destructive/40 bg-destructive/5"
            : "border-border bg-card",
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <span className="font-display text-sm uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
      </div>
      {children}
    </motion.div>
  );
}
