import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Role = "loyal" | "lookout" | "vulture";
// Variantes previsualizables: el buitre se muestra en sus dos casos (con cómplices y en solitario).
type Variant = "loyal" | "lookout" | "vulture-solo" | "vulture-allies";

/** S8 — Reveal de rol: carta boca abajo → tap para girar; buitre CON cómplices en dos tiempos, buitre
 *  SOLITARIO en un solo paso (REVEAL-01); Vigía en una sola carta (escudo + ojo, texto doble). Iconos
 *  grandes y protagonistas (REVEAL-03) e impacto por bando al revelar (REVEAL-02). */
export function RevealMock() {
  const reduce = useReducedMotion();
  const [variant, setVariant] = useState<Variant>("vulture-allies");
  const [flipped, setFlipped] = useState(false);
  const [beat, setBeat] = useState(1);
  // REVEAL-02: al terminar el giro, dispara el "impacto" (efecto por bando). Gateado por reduced-motion.
  const [impact, setImpact] = useState(false);

  const role: Role = variant === "lookout" ? "lookout" : variant === "loyal" ? "loyal" : "vulture";
  const isVulture = role === "vulture";
  const isLookout = role === "lookout";
  // REVEAL-01: el segundo tiempo (presentar a los cómplices) SOLO existe con otros buitres. En solitario
  // el reveal es de un único paso y el tagline dice que trabajas sin cómplices.
  const hasAllies = variant === "vulture-allies";
  const hasSecondBeat = isVulture && hasAllies;
  const atLastBeat = !hasSecondBeat || beat === 2;

  function reset(next: Variant) {
    setVariant(next);
    setFlipped(false);
    setBeat(1);
    setImpact(false);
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
          className="relative h-[22rem] w-64 [perspective:1200px]"
        >
          <motion.div
            className="relative h-full w-full [transform-style:preserve-3d]"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => {
              if (flipped) setImpact(true);
            }}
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
              <RoleFace
                isVulture={isVulture}
                isLookout={isLookout}
                impact={impact}
                reduce={reduce ?? false}
              />
            </div>
          </motion.div>
        </button>

        {/* Copy del beat actual */}
        <AnimatePresence mode="wait">
          {flipped && (
            <motion.p
              key={`${variant}-${beat}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="min-h-[3.5rem] max-w-xs text-balance text-center text-muted-foreground"
            >
              {beatCopy(role, hasAllies, beat)}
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

        {/* Selector de variante (solo en la maqueta, para previsualizar los casos de reveal) */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            {mt("ver variante:", "preview:")}
          </span>
          {(
            [
              ["loyal", "Honrado"],
              ["lookout", "Vigía"],
              ["vulture-allies", "Buitre + cómplices"],
              ["vulture-solo", "Buitre solo"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => reset(v)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                variant === v
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </Screen>
  );
}

/**
 * La cara de la carta con el rol. REVEAL-03: iconos grandes y protagonistas. REVEAL-02: al revelar
 * (`impact`), cada bando tiene su "golpe de efecto" propio (buitre: temblor + halo malva; honrado: pulso
 * + anillo verde; vigía: parpadeo del ojo + anillo azul). Todo gateado por `reduce` (prefers-reduced-motion):
 * con reduced-motion no hay movimiento, solo el estado estático (el rol se comunica igual).
 */
function RoleFace({
  isVulture,
  isLookout,
  impact,
  reduce,
}: {
  isVulture: boolean;
  isLookout: boolean;
  impact: boolean;
  reduce: boolean;
}) {
  const go = impact && !reduce; // solo animamos el impacto si hay movimiento permitido

  if (isVulture) {
    return (
      <div className="relative grid h-full w-full place-items-center gap-3 rounded-2xl border border-stash/40 bg-card shadow-glow-sm">
        {go && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl"
            initial={{ boxShadow: "0 0 0px hsl(var(--stash)/0)" }}
            animate={{
              boxShadow: [
                "0 0 0px hsl(var(--stash)/0)",
                "0 0 44px hsl(var(--stash)/0.6)",
                "0 0 18px hsl(var(--stash)/0.25)",
              ],
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )}
        <motion.div animate={go ? { x: [0, -6, 6, -4, 4, 0] } : {}} transition={{ duration: 0.4 }}>
          <Feather className="h-28 w-28 text-stash" aria-hidden strokeWidth={1.4} />
        </motion.div>
        <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-stash">
          {mt("Buitre", "Vulture")}
        </span>
      </div>
    );
  }

  // Vigía: UNA sola carta donde DESTACA el ojo que vigila (emblema protagonista, en azul intel),
  // con un sello de honrado que confirma su bando. "VIGÍA" grande, "Honrado" como subtítulo.
  if (isLookout) {
    return (
      <div className="grid h-full w-full place-items-center gap-3 rounded-2xl border border-intel/40 bg-card shadow-glow-sm">
        <div className="relative">
          {/* halo del ojo */}
          <div className="absolute inset-0 rounded-full bg-intel/20 blur-xl" aria-hidden />
          {go && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-intel"
              initial={{ scale: 0.7, opacity: 0.6 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          )}
          <div className="relative grid h-32 w-32 place-items-center rounded-full border border-intel/50 bg-intel/10">
            <motion.div
              animate={go ? { opacity: [1, 0.3, 1], scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Eye className="h-16 w-16 text-intel" aria-hidden strokeWidth={1.5} />
            </motion.div>
          </div>
          {/* sello de honrado */}
          <span className="absolute -bottom-1 -right-1 grid h-11 w-11 place-items-center rounded-full border border-loyal/50 bg-card">
            <ShieldCheck className="h-6 w-6 text-loyal" aria-hidden strokeWidth={1.6} />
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
    <div className="relative grid h-full w-full place-items-center gap-3 rounded-2xl border border-loyal/40 bg-card shadow-glow-sm">
      {go && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-loyal"
          initial={{ scale: 0.6, opacity: 0.6 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      )}
      <motion.div animate={go ? { scale: [1, 1.06, 1] } : {}} transition={{ duration: 0.35 }}>
        <ShieldCheck className="h-28 w-28 text-loyal" aria-hidden strokeWidth={1.4} />
      </motion.div>
      <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-loyal">
        {mt("Honrado", "Loyal")}
      </span>
    </div>
  );
}

function beatCopy(role: Role, hasAllies: boolean, beat: number): string {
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
  if (beat === 1) {
    const base = mt(
      "Eres BUITRE. Picotea del botín, delata, y que no te huelan.",
      "You're a VULTURE. Skim the haul, tip off, and don't get smelled out.",
    );
    // REVEAL-01: en solitario, el reveal es de un paso y el tagline cambia a "sin cómplices".
    if (!hasAllies) {
      return `${base} ${mt("En este golpe trabajas sin cómplices.", "On this job you work without accomplices.")}`;
    }
    return base;
  }
  // 2º beat: solo existe con cómplices reales (REVEAL-01).
  return mt(
    "No vuelas solo: El Chófer. Fíate lo justo — el botín también es suyo.",
    "You don't fly alone: El Chófer. Trust just enough — the haul's theirs too.",
  );
}
