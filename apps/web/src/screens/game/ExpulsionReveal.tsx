import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { motion, useReducedMotion } from "framer-motion";
import { Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { GameHud } from "./GameHud";
import { mt, nickOf } from "./gameCopy";

/** Flag local: este jugador ya vio el reveal del expulsado de la noche `round` en esta sala (no repetir). */
export function expulsionRevealKey(code: string, round: number): string {
  return `ahj.expReveal.${code}.${round}`;
}

export function hasSeenExpulsionReveal(code: string, round: number): boolean {
  try {
    return localStorage.getItem(expulsionRevealKey(code, round)) === "1";
  } catch {
    return false;
  }
}

function markSeen(code: string, round: number): void {
  try {
    localStorage.setItem(expulsionRevealKey(code, round), "1");
  } catch {
    /* localStorage no disponible: se mostrará otra vez, inofensivo */
  }
}

/**
 * REVEAL-04 — Reveal del bando del expulsado por voto, al empezar la noche siguiente (momento tenso).
 * El bando ya es público (toda caída lo revela). Golpe de efecto POR BANDO: un buitre caído es buena
 * noticia (anillo verde), un honrado caído es mala (temblor). Gateado por `prefers-reduced-motion`.
 */
export function ExpulsionReveal({ room, onDone }: { room: RoomView; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [impact, setImpact] = useState(false);
  const exp = room.lastExpulsion;
  if (!exp) {
    // Defensa: no debería renderizarse sin dato; si pasa, no bloqueamos el flujo.
    onDone();
    return null;
  }
  const wasVulture = exp.role === "vulture";
  const nick = nickOf(room.players, exp.playerId);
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

  function confirm() {
    markSeen(room.code, room.round);
    onDone();
  }

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole />

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {mt("Del ajuste de ayer", "From yesterday's reckoning")}
        </p>

        <motion.div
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
      </div>

      <Button size="lg" onClick={confirm}>
        {mt("Continuar", "Continue")}
      </Button>
    </Screen>
  );
}
