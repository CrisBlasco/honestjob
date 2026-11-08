import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Feather, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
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

// Tiempos del build-up (ms desde que se abre la pantalla): 1ª frase → 2ª frase → tarjeta.
export const RECOUNT_SECOND_LINE_MS = 1400;
export const RECOUNT_CARD_MS = 2900;

/** Tiempos del reveal: recuento (frases) → tarjeta boca abajo con el nombre → volteada con el bando. */
type Beat = "recount" | "card" | "flipped";

/**
 * REVEAL-04 — Reveal del bando del expulsado por voto, al empezar la noche siguiente (momento tenso).
 * Con build-up (decidido 2026-11-08): (1) El Perista anuncia el recuento en dos frases; (2) aparece en
 * fundido la tarjeta con el NOMBRE del expulsado; (3) al tocarla se voltea y revela el bando, con golpe de
 * efecto por bando (buitre caído → anillo verde; honrado caído → temblor). Tocar durante el recuento lo
 * salta. Con `prefers-reduced-motion` se va directo a la tarjeta y el volteo es instantáneo.
 */
export function ExpulsionReveal({ room, onDone }: { room: RoomView; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [beat, setBeat] = useState<Beat>(reduce ? "card" : "recount");
  const [secondLine, setSecondLine] = useState(!!reduce);
  const [impact, setImpact] = useState(false);
  const exp = room.lastExpulsion;

  useEffect(() => {
    if (beat !== "recount") return;
    const line = window.setTimeout(() => setSecondLine(true), RECOUNT_SECOND_LINE_MS);
    const card = window.setTimeout(() => setBeat("card"), RECOUNT_CARD_MS);
    return () => {
      window.clearTimeout(line);
      window.clearTimeout(card);
    };
  }, [beat]);

  if (!exp) {
    // Defensa: no debería renderizarse sin dato; si pasa, no bloqueamos el flujo.
    onDone();
    return null;
  }
  const wasVulture = exp.role === "vulture";
  const isSelf = exp.playerId === room.self.id;
  const nick = nickOf(room.players, exp.playerId);
  const flipped = beat === "flipped";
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

        {/* (1) Recuento: dos frases que entran una tras otra. Tocar salta a la tarjeta. */}
        <button
          type="button"
          onClick={() => beat === "recount" && setBeat("card")}
          disabled={beat !== "recount"}
          aria-live="polite"
          className="flex max-w-xs flex-col items-center gap-2 text-balance text-center disabled:cursor-default"
        >
          <motion.span
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-lg text-muted-foreground"
          >
            {mt("El Perista ha hecho el recuento…", "The Fence has counted the votes…")}
          </motion.span>
          {secondLine && (
            <motion.span
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-xl font-bold text-foreground"
            >
              {isSelf
                ? mt(
                    "…y la banda ha decidido expulsarte a ti.",
                    "…and the crew has decided to throw you out.",
                  )
                : mt("…y habéis decidido expulsar a", "…and you've decided to throw out")}
            </motion.span>
          )}
        </button>

        {/* (2) Tarjeta con el nombre → (3) al tocarla se voltea y revela el bando. */}
        <AnimatePresence>
          {beat !== "recount" && (
            <motion.button
              type="button"
              key="card"
              onClick={() => beat === "card" && setBeat("flipped")}
              disabled={flipped}
              aria-label={
                flipped
                  ? mt(`Tarjeta de ${nick}`, `${nick}'s card`)
                  : mt(
                      `Tarjeta de ${nick}, toca para revelar su bando`,
                      `${nick}'s card, tap to reveal their side`,
                    )
              }
              initial={reduce ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="relative h-72 w-56 [perspective:1200px] disabled:cursor-default"
            >
              <motion.div
                className="relative h-full w-full [transform-style:preserve-3d]"
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                onAnimationComplete={() => {
                  if (flipped) setImpact(true);
                }}
              >
                {/* Dorso: el nombre del expulsado, sin bando. */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-2xl border border-primary/30 bg-gradient-to-br from-card to-background px-4 shadow-glow-sm [backface-visibility:hidden]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                    {mt("Fuera de la banda", "Out of the crew")}
                  </span>
                  <span className="break-words font-display text-3xl font-extrabold text-gold">
                    {nick}
                  </span>
                  {!flipped && (
                    <motion.span
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: reduce ? 0 : 0.9, duration: 0.5 }}
                      className="absolute bottom-6 font-mono text-xs uppercase tracking-widest text-primary"
                    >
                      {mt("‹ toca para ver su bando ›", "‹ tap to see their side ›")}
                    </motion.span>
                  )}
                </div>
                {/* Cara: el bando. Solo se monta al voltear (que no se lea antes de tiempo). */}
                <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]">
                  {flipped && <SideFace nick={nick} wasVulture={wasVulture} go={go} />}
                </div>
              </motion.div>
            </motion.button>
          )}
        </AnimatePresence>

        <div className="min-h-[4.5rem]">
          {flipped && (
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 0.6 }}
              className="max-w-xs text-balance text-center text-muted-foreground"
            >
              {copy}
            </motion.p>
          )}
        </div>
      </div>

      <Button size="lg" disabled={!flipped} onClick={confirm}>
        {mt("Continuar", "Continue")}
      </Button>
    </Screen>
  );
}

/** Cara de la tarjeta: bando del expulsado con su golpe de efecto (gateado por reduced-motion vía `go`). */
function SideFace({ nick, wasVulture, go }: { nick: string; wasVulture: boolean; go: boolean }) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border bg-card px-4 shadow-glow-sm",
        wasVulture ? "border-loyal/40" : "border-destructive/40",
      )}
    >
      {/* Buitre caído → anillo verde expansivo (buena noticia para la banda). */}
      {go && wasVulture && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-loyal"
          initial={{ scale: 0.6, opacity: 0.6 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      )}
      {/* Honrado caído → temblor (error que cuesta caro). */}
      <motion.div
        animate={go && !wasVulture ? { x: [0, -5, 5, -3, 3, 0] } : {}}
        transition={{ duration: 0.45 }}
        className="flex flex-col items-center gap-3"
      >
        {wasVulture ? (
          <Feather className="h-20 w-20 text-stash" strokeWidth={1.4} aria-hidden />
        ) : (
          <ShieldCheck className="h-20 w-20 text-loyal" strokeWidth={1.4} aria-hidden />
        )}
        <span className="break-words text-center font-display text-lg font-bold text-foreground">
          {nick}
        </span>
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
    </div>
  );
}
