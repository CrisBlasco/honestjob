import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Role = "loyal" | "lookout" | "vulture";

/** S8 — Reveal de rol: carta boca abajo → tap para girar; buitre en dos tiempos; Vigía 2.º beat. */
export function RevealMock() {
  const reduce = useReducedMotion();
  const [role, setRole] = useState<Role>("vulture");
  const [flipped, setFlipped] = useState(false);
  const [beat, setBeat] = useState(1);

  const hasSecondBeat = role !== "loyal";
  const atLastBeat = !hasSecondBeat || beat === 2;

  function reset(next: Role) {
    setRole(next);
    setFlipped(false);
    setBeat(1);
  }

  function onCardTap() {
    if (!flipped) {
      setFlipped(true);
      return;
    }
    if (hasSecondBeat && beat === 1) setBeat(2);
  }

  return (
    <Screen className="justify-between">
      <MockTopBar title="Reveal · S8" />

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-muted-foreground">
          {mt("El Perista reparte", "The Fence deals")}
        </p>

        {/* Carta con giro 3D */}
        <button
          type="button"
          onClick={onCardTap}
          aria-label={mt("Tu carta, toca para girar", "Your card, tap to flip")}
          className="relative h-80 w-60 [perspective:1200px]"
        >
          <motion.div
            className="relative h-full w-full [transform-style:preserve-3d]"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Dorso */}
            <div className="absolute inset-0 grid place-items-center rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-background shadow-glow-sm [backface-visibility:hidden]">
              <div className="grid h-24 w-24 place-items-center rounded-full border border-primary/40 text-gold">
                <span className="font-display text-3xl font-extrabold">AHJ</span>
              </div>
              <span className="absolute bottom-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {mt("toca para girar", "tap to flip")}
              </span>
            </div>
            {/* Cara */}
            <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
              <RoleFace role={role} beat={beat} />
            </div>
          </motion.div>
        </button>

        {/* Copy del beat actual */}
        <AnimatePresence mode="wait">
          {flipped && (
            <motion.p
              key={`${role}-${beat}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="min-h-[3.5rem] max-w-xs text-balance text-center text-muted-foreground"
            >
              {beatCopy(role, beat)}
              {hasSecondBeat && beat === 1 && (
                <span className="mt-2 block font-mono text-xs uppercase tracking-wide text-primary">
                  {mt("‹ toca otra vez ›", "‹ tap again ›")}
                </span>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-4">
        <Button size="lg" disabled={!flipped || !atLastBeat}>
          {mt("Entendido", "Got it")}
        </Button>

        {/* Selector de variante (solo en la maqueta, para previsualizar los 3 roles) */}
        <div className="flex items-center justify-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            {mt("ver variante:", "preview:")}
          </span>
          {(["loyal", "lookout", "vulture"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => reset(r)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                role === r
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {r === "loyal" ? "Honrado" : r === "lookout" ? "Vigía" : "Buitre"}
            </button>
          ))}
        </div>
      </div>
    </Screen>
  );
}

function RoleFace({ role, beat }: { role: Role; beat: number }) {
  const isVulture = role === "vulture";
  const Icon = isVulture ? Feather : ShieldCheck;
  const tint = isVulture ? "text-stash" : "text-loyal";
  const border = isVulture ? "border-stash/40" : "border-loyal/40";
  return (
    <div
      className={cn(
        "grid h-full w-full place-items-center gap-4 rounded-2xl border bg-card shadow-glow-sm",
        border,
      )}
    >
      <Icon className={cn("h-16 w-16", tint)} aria-hidden strokeWidth={1.4} />
      <span className={cn("font-display text-3xl font-extrabold uppercase tracking-wide", tint)}>
        {isVulture ? "Buitre" : "Honrado"}
      </span>
      {role === "lookout" && beat === 2 && (
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-1 rounded-full border border-intel/50 px-3 py-1 text-xs text-intel"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden /> {mt("y además… Vigía", "…and the Lookout")}
        </motion.span>
      )}
    </div>
  );
}

function beatCopy(role: Role, beat: number): string {
  if (role === "loyal")
    return mt(
      "Eres honrado. Das el golpe, cobras tu parte… y encuentras al que mete el pico.",
      "You're loyal. Pull the job, take your cut… and find whoever's skimming.",
    );
  if (role === "lookout")
    return beat === 1
      ? mt(
          "Eres honrado. Das el golpe, cobras tu parte… y encuentras al que mete el pico.",
          "You're loyal. Pull the job, take your cut… and find whoever's skimming.",
        )
      : mt(
          "…y además eres el Vigía. Cada noche miras a uno y sabrás si picoteó.",
          "…and you're the Lookout. Each night you watch one and learn if they skimmed.",
        );
  // vulture
  return beat === 1
    ? mt(
        "Eres BUITRE. Picotea del botín, delata, y que no te huelan.",
        "You're a VULTURE. Skim the haul, tip off, and don't get smelled out.",
      )
    : mt(
        "No vuelas solo: El Chófer. Fíate lo justo — el botín también es suyo.",
        "You don't fly alone: El Chófer. Trust just enough — the haul's theirs too.",
      );
}
