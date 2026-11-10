import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Feather, Phone, ShieldCheck } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Dawn } from "./Dawn";
import { mt } from "./gameCopy";

/** Flag local: este jugador ya vio la secuencia de fin de esta sala (no repetir al revisitar). */
export function finaleKey(code: string): string {
  return `ahj.finale.${code}`;
}

export function hasSeenFinale(code: string): boolean {
  try {
    return localStorage.getItem(finaleKey(code)) === "1";
  } catch {
    return false;
  }
}

function markSeen(code: string): void {
  try {
    localStorage.setItem(finaleKey(code), "1");
  } catch {
    /* localStorage no disponible: inofensivo */
  }
}

/**
 * S23 — Fin de partida: reveal del bando ganador antes del Expediente. Dos variantes según cómo acabó:
 * - **Noche (FIN-01):** primero el ÚLTIMO AMANECER, igual que cualquier otro (`Dawn final`: solo lo público
 *   y los beats privados de siempre — nunca la crónica desclasificada del Expediente, que destaparía quién
 *   picoteó o tenía coartada); después el desenlace (tap) → ganador + quiénes eran los buitres.
 * - **Día (votación):** el día ya tuvo sus reveals (expulsado + ajuste público), así que el cierre es el
 *   reveal directo del ganador ("Se acabó el golpe." + bando + buitres), sin beats.
 * Reveal por bando con `prefers-reduced-motion`. Al terminar, [Abrir el Expediente] va al Expediente.
 */
export function FinaleSequence({ room, onDone }: { room: RoomView; onDone: () => void }) {
  const reduce = useReducedMotion();
  const dossier = room.dossier;
  const endedInNight = dossier?.endedInNight ?? false;
  const [stage, setStage] = useState<"dawn" | "outcome">(endedInNight ? "dawn" : "outcome");
  // Noche: 0 = desenlace sellado (tap) · 1 = ganador. Día: directo al ganador.
  const [beat, setBeat] = useState(endedInNight ? 0 : 1);
  if (!dossier) {
    onDone();
    return null;
  }
  const loyalsWin = dossier.winner === "loyals";
  const vultures = dossier.payouts.filter((p) => p.role === "vulture").map((p) => p.nickname);

  function confirmEnd() {
    markSeen(room.code);
    onDone();
  }

  if (stage === "dawn") {
    return <Dawn room={room} final pending={false} onAcknowledge={() => setStage("outcome")} />;
  }

  const revealed = beat >= 1;
  return (
    <Screen className="justify-between">
      <div
        className="flex flex-1 flex-col justify-center gap-4"
        onClick={!revealed ? () => setBeat(1) : undefined}
        onKeyDown={
          !revealed
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") setBeat(1);
              }
            : undefined
        }
        role={!revealed ? "button" : undefined}
        tabIndex={!revealed ? 0 : undefined}
        aria-label={
          !revealed
            ? endedInNight
              ? mt("Toca para descolgar", "Tap to pick up")
              : mt("Toca para seguir", "Tap to continue")
            : undefined
        }
      >
        <header className="text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Se acabó el golpe.", "The job is over.")}
          </p>
        </header>

        <AnimatePresence mode="wait">
          {endedInNight && !revealed ? (
            <PhoneCall key="phone" loyalsWin={loyalsWin} reduce={reduce ?? false} />
          ) : (
            revealed && (
              <WinnerReveal
                key="winner"
                loyalsWin={loyalsWin}
                vultures={vultures}
                reduce={reduce ?? false}
              />
            )
          )}
        </AnimatePresence>

        {!revealed && !endedInNight && (
          <p className="text-center font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {mt("‹ toca para seguir ›", "‹ tap to continue ›")}
          </p>
        )}
      </div>

      {revealed && (
        <Button size="lg" onClick={confirmEnd}>
          {mt("Abrir el Expediente", "Open the Dossier")}
        </Button>
      )}
    </Screen>
  );
}

/** Tiempos de la llamada (ms): cuándo entra la 2.ª frase y la invitación a descolgar. */
const PHONE_SECOND_LINE_MS = 1300;
const PHONE_PICKUP_HINT_MS = 2300;

/**
 * FIN-01 — Desenlace de un final NOCTURNO: tarjeta de LLAMADA ENTRANTE. El teléfono vibra a golpes (como un
 * timbre) con ondas que salen de él, y el móvil vibra de verdad si puede; las frases entran por partes y se
 * toca para "descolgar" → ganador. Con `prefers-reduced-motion`: todo visible y quieto.
 */
function PhoneCall({ loyalsWin, reduce }: { loyalsWin: boolean; reduce: boolean }) {
  const [secondLine, setSecondLine] = useState(reduce);
  const [hint, setHint] = useState(reduce);

  useEffect(() => {
    if (!reduce && typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([180, 120, 180, 700, 180, 120, 180]);
    }
    if (reduce) return;
    const line = window.setTimeout(() => setSecondLine(true), PHONE_SECOND_LINE_MS);
    const pickup = window.setTimeout(() => setHint(true), PHONE_PICKUP_HINT_MS);
    return () => {
      window.clearTimeout(line);
      window.clearTimeout(pickup);
    };
  }, [reduce]);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.92, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.08, filter: "blur(4px)" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto flex w-full max-w-xs flex-col items-center gap-5 overflow-hidden rounded-2xl border border-stash/50 bg-gradient-to-b from-card to-background px-6 py-8 text-center shadow-glow"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-stash">
        {mt("Llamada entrante", "Incoming call")}
      </p>

      <div className="relative grid h-32 w-32 place-items-center">
        {/* Ondas del timbre. */}
        {!reduce &&
          [0, 0.5, 1].map((delay) => (
            <motion.span
              key={delay}
              aria-hidden
              className="absolute inset-0 rounded-full border-2 border-stash"
              initial={{ scale: 0.6, opacity: 0.7 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{
                duration: 1.5,
                delay,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeOut",
              }}
            />
          ))}
        <div className="grid h-24 w-24 place-items-center rounded-full border border-stash/60 bg-stash/15">
          {/* Vibración a golpes: ring-ring… pausa… ring-ring. */}
          <motion.div
            animate={reduce ? {} : { rotate: [0, -16, 16, -14, 14, -10, 10, 0, 0] }}
            transition={{
              duration: 1.4,
              times: [0, 0.06, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42, 1],
              repeat: Number.POSITIVE_INFINITY,
            }}
          >
            <Phone className="h-12 w-12 text-stash" strokeWidth={1.6} aria-hidden />
          </motion.div>
        </div>
      </div>

      <div className="flex min-h-[5.5rem] flex-col gap-2" aria-live="polite">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.4, duration: 0.5 }}
          className="font-display text-xl font-bold text-foreground"
        >
          {loyalsWin
            ? mt(
                "Suena el teléfono. El confidente ha cantado el último pico…",
                "The phone rings. The informant sang out the last beak…",
              )
            : mt(
                "Suena el teléfono. Alguien ha dado el último nombre…",
                "The phone rings. Someone gave the last name…",
              )}
        </motion.p>
        {secondLine && (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-balance text-muted-foreground"
          >
            {mt("…y eso solo puede significar una cosa.", "…and that can only mean one thing.")}
          </motion.p>
        )}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: hint ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="font-mono text-xs uppercase tracking-widest text-primary"
      >
        {mt("‹ toca para descolgar ›", "‹ tap to pick up ›")}
      </motion.p>
    </motion.div>
  );
}

/** El gran reveal del equipo ganador (por bando, con reduced-motion) y de quiénes eran los buitres. */
function WinnerReveal({
  loyalsWin,
  vultures,
  reduce,
}: {
  loyalsWin: boolean;
  vultures: string[];
  reduce: boolean;
}) {
  const go = !reduce;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "relative mx-auto grid w-full max-w-xs place-items-center gap-3 rounded-2xl border p-6 text-center shadow-glow",
        loyalsWin ? "border-loyal/50 bg-loyal/5" : "border-stash/50 bg-stash/5",
      )}
    >
      {go && (
        <motion.div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 rounded-2xl border-2",
            loyalsWin ? "border-loyal" : "border-stash",
          )}
          initial={{ scale: 0.7, opacity: 0.6 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      )}
      {loyalsWin ? (
        <ShieldCheck className="h-16 w-16 text-loyal" strokeWidth={1.4} aria-hidden />
      ) : (
        <Feather className="h-16 w-16 text-stash" strokeWidth={1.4} aria-hidden />
      )}
      <span
        aria-live="polite"
        className={cn(
          "font-display text-2xl font-extrabold uppercase tracking-wide",
          loyalsWin ? "text-loyal" : "text-stash",
        )}
      >
        {loyalsWin
          ? mt("Ganan los honrados", "The loyal win")
          : mt("Ganan los buitres", "The vultures win")}
      </span>
      <p className="text-sm text-muted-foreground">
        {loyalsWin
          ? mt("El botín vuelve a manos honradas.", "The haul returns to honest hands.")
          : mt(
              "Se acabó, y el pico sigue en la mesa.",
              "It's over, and the beak's still at the table.",
            )}
      </p>
      {vultures.length > 0 && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 0.8, duration: 0.5 }}
          className="mt-1 w-full border-t border-border/50 pt-3"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {vultures.length === 1
              ? mt("El buitre era", "The vulture was")
              : mt("Los buitres eran", "The vultures were")}
          </p>
          <p className="mt-1 font-display text-lg font-bold text-stash">{vultures.join(" · ")}</p>
        </motion.div>
      )}
    </motion.div>
  );
}
