import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { motion, useReducedMotion } from "framer-motion";
import { Feather, Phone, ShieldCheck } from "lucide-react";
import { type ReactNode, useState } from "react";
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
        aria-label={!revealed ? mt("Toca para seguir", "Tap to continue") : undefined}
      >
        <header className="text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Se acabó el golpe.", "The job is over.")}
          </p>
        </header>

        {endedInNight && (
          <Block
            icon={<Phone className="h-5 w-5 text-stash" />}
            label={mt("El desenlace", "The ending")}
            sealed
          >
            <p className="text-sm">
              {loyalsWin
                ? mt(
                    "Esa noche cayó el último pico de la mesa… y eso solo puede significar una cosa.",
                    "That night the last beak at the table fell… and that can only mean one thing.",
                  )
                : mt(
                    "Sonó el teléfono y alguien dio el último nombre… y eso solo puede significar una cosa.",
                    "The phone rang and someone gave the last name… and that can only mean one thing.",
                  )}
            </p>
          </Block>
        )}

        {revealed && (
          <WinnerReveal loyalsWin={loyalsWin} vultures={vultures} reduce={reduce ?? false} />
        )}

        {!revealed && (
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
