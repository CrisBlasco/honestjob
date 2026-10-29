import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Role = "loyal" | "lookout" | "vulture";

/** S8 — Reveal de rol: carta boca abajo → tap para girar; buitre en dos tiempos; Vigía en
 *  una sola carta (escudo + ojo, texto doble). */
export function RevealMock() {
  const reduce = useReducedMotion();
  const [role, setRole] = useState<Role>("vulture");
  const [flipped, setFlipped] = useState(false);
  const [beat, setBeat] = useState(1);

  // Solo el buitre tiene segundo tiempo (los cómplices); el Vigía va en una sola carta.
  const hasSecondBeat = role === "vulture";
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
              <RoleFace role={role} />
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

function RoleFace({ role }: { role: Role }) {
  if (role === "vulture") {
    return (
      <div className="grid h-full w-full place-items-center gap-4 rounded-2xl border border-stash/40 bg-card shadow-glow-sm">
        <Feather className="h-16 w-16 text-stash" aria-hidden strokeWidth={1.4} />
        <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-stash">
          Buitre
        </span>
      </div>
    );
  }

  // Vigía: UNA sola carta donde DESTACA el ojo que vigila (emblema protagonista, en azul intel),
  // con un sello de honrado que confirma su bando. "VIGÍA" grande, "Honrado" como subtítulo.
  if (role === "lookout") {
    return (
      <div className="grid h-full w-full place-items-center gap-4 rounded-2xl border border-intel/40 bg-card shadow-glow-sm">
        <div className="relative">
          {/* halo del ojo */}
          <div className="absolute inset-0 rounded-full bg-intel/20 blur-xl" aria-hidden />
          <div className="relative grid h-24 w-24 place-items-center rounded-full border border-intel/50 bg-intel/10">
            <Eye className="h-12 w-12 text-intel" aria-hidden strokeWidth={1.5} />
          </div>
          {/* sello de honrado */}
          <span className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full border border-loyal/50 bg-card">
            <ShieldCheck className="h-5 w-5 text-loyal" aria-hidden strokeWidth={1.6} />
          </span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-intel">
            {mt("Vigía", "Lookout")}
          </span>
          <span className="text-sm font-medium text-loyal">{mt("Honrado", "Loyal")}</span>
        </div>
      </div>
    );
  }

  // Honrado normal
  return (
    <div className="grid h-full w-full place-items-center gap-4 rounded-2xl border border-loyal/40 bg-card shadow-glow-sm">
      <ShieldCheck className="h-16 w-16 text-loyal" aria-hidden strokeWidth={1.4} />
      <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-loyal">
        Honrado
      </span>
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
    return mt(
      "Eres honrado — y además, el Vigía. Das el golpe y cobras tu parte; y cada noche miras a uno para saber si picoteó.",
      "You're loyal — and the Lookout. Pull the job and take your cut; and each night you watch one to learn if they skimmed.",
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
