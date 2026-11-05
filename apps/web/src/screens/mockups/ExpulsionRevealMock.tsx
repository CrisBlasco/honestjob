import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

/**
 * REVEAL-04 — Reveal del bando del expulsado por voto, al empezar la noche siguiente (espeja
 * `screens/game/ExpulsionReveal.tsx`). Golpe de efecto POR BANDO: buitre caído → anillo verde (buena
 * noticia); honrado caído → temblor (error caro). Gateado por `prefers-reduced-motion`. Toggle ambos bandos.
 */
export function ExpulsionRevealMock() {
  const reduce = useReducedMotion();
  const [wasVulture, setWasVulture] = useState(true);
  const [impact, setImpact] = useState(false);
  const nick = wasVulture ? "El Chófer" : "El Nene";
  const go = impact && !reduce;

  const copy = wasVulture
    ? mt(
        `Fuera ${nick}. Era BUITRE. Buen ojo: una pluma menos… aunque la mesa todavía huele.`,
        `${nick}'s out. VULTURE. Good eye: one feather fewer… though the table still reeks.`,
      )
    : mt(
        `Os cargasteis a ${nick}. Era HONRADO. Mal día: habéis entregado a uno de los vuestros y la carroña sigue a la mesa, riéndose.`,
        `You handed over ${nick}. LOYAL. Bad day: you gave up one of your own and the scavengers are still at the table, laughing.`,
      );

  function toggle() {
    // Reinicia la animación de impacto al cambiar de bando.
    setImpact(false);
    setWasVulture((v) => !v);
  }

  return (
    <Screen className="justify-between">
      <MockTopBar title={mt("Expulsión · reveal", "Expulsion · reveal")} />

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {mt("Del ajuste de ayer", "From yesterday's reckoning")}
        </p>

        <motion.div
          key={wasVulture ? "vulture" : "loyal"}
          initial={reduce ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          onAnimationComplete={() => setImpact(true)}
          className={cn(
            "relative grid h-56 w-56 place-items-center rounded-2xl border bg-card shadow-glow-sm",
            wasVulture ? "border-loyal/40" : "border-destructive/40",
          )}
        >
          {/* Buitre caído → anillo verde expansivo (buena noticia para la banda). */}
          {go && wasVulture && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-loyal"
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            />
          )}
          {/* Honrado caído → temblor (error que cuesta caro). */}
          <motion.div
            animate={go && !wasVulture ? { x: [0, -4, 4, -2, 0] } : {}}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-3"
          >
            {wasVulture ? (
              <Feather className="h-20 w-20 text-stash" strokeWidth={1.4} aria-hidden />
            ) : (
              <ShieldCheck className="h-20 w-20 text-loyal" strokeWidth={1.4} aria-hidden />
            )}
            <span
              aria-live="polite"
              className={cn(
                "font-display text-3xl font-extrabold uppercase tracking-wide",
                wasVulture ? "text-stash" : "text-loyal",
              )}
            >
              {wasVulture ? mt("Buitre", "Vulture") : mt("Honrado", "Loyal")}
            </span>
          </motion.div>
        </motion.div>

        <p className="max-w-xs text-balance text-center text-muted-foreground">{copy}</p>

        {/* Toggle de variante (solo maqueta): buitre caído ↔ honrado caído. */}
        <button
          type="button"
          onClick={toggle}
          className="self-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {wasVulture
            ? mt("ver variante: cayó un honrado", "preview: a loyal fell")
            : mt("ver variante: cayó un buitre", "preview: a vulture fell")}
        </button>
      </div>

      <Button size="lg">{mt("Continuar", "Continue")}</Button>
    </Screen>
  );
}
