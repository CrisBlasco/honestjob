import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Feather, Phone, ShieldCheck, Siren, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";
import { mt, reconQualityLabel } from "./gameCopy";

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
 * - **Noche (chivatazo/confidente, FIN-01):** build-up paso a paso — último recon → eventos de la noche →
 *   beat del chivatazo → reveal del ganador (tap-to-advance, patrón de `Dawn.tsx`).
 * - **Día (votación):** el día ya tuvo sus reveals (expulsado + ajuste público), así que el cierre es el
 *   reveal directo del ganador ("Se acabó el golpe." + bando), sin beats.
 * Reveal por bando con `prefers-reduced-motion`. Lee la vista ya terminada (pública) → igual para todos. Al
 * terminar, [Abrir el Expediente] va al Expediente.
 */
export function FinaleSequence({ room, onDone }: { room: RoomView; onDone: () => void }) {
  const reduce = useReducedMotion();
  const dossier = room.dossier;
  if (!dossier) {
    onDone();
    return null;
  }
  const loyalsWin = dossier.winner === "loyals";

  function confirmEnd() {
    markSeen(room.code);
    onDone();
  }

  // S23 — fin por VOTACIÓN (día): sin beats nocturnos, reveal directo del bando ganador.
  if (!dossier.endedInNight) {
    return (
      <Screen className="justify-between">
        <div className="flex flex-1 flex-col justify-center gap-4">
          <header className="text-center">
            <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
              {mt("Se acabó el golpe.", "The job is over.")}
            </p>
          </header>
          <WinnerReveal loyalsWin={loyalsWin} reduce={reduce ?? false} />
        </div>
        <Button size="lg" onClick={confirmEnd}>
          {mt("Abrir el Expediente", "Open the Dossier")}
        </Button>
      </Screen>
    );
  }

  const lastRound = room.round;
  // Eventos de la última noche (ya revelados en la crónica del Expediente), de esa ronda.
  const nightEvents = dossier.chronicle.filter((e) => e.round === lastRound && e.phase === "night");
  const lastRecon = [...dossier.reconByRound].reverse().find((r) => r.round === lastRound);

  // Beats: 1) último recon · 2) qué pasó esa noche · 3) el chivatazo · 4) …y ganan… (reveal).
  const totalSteps = 4;
  const [step, setStep] = useState(0);
  const next = () => setStep((s) => Math.min(s + 1, totalSteps));
  const done = step >= totalSteps;

  return (
    <Screen className="justify-between">
      <div
        className="flex flex-1 flex-col justify-center gap-4"
        onClick={!done ? next : undefined}
        onKeyDown={
          !done
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") next();
              }
            : undefined
        }
        role={!done ? "button" : undefined}
        tabIndex={!done ? 0 : undefined}
        aria-label={!done ? mt("Toca para seguir", "Tap to continue") : undefined}
      >
        <header className="text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Amanece. Último recuento.", "Dawn. The final count.")}
          </p>
        </header>

        <AnimatePresence>
          {step >= 1 && (
            <Block
              key="recon"
              icon={<Sparkles className="h-5 w-5 text-primary" />}
              label={mt("El último plano", "The last blueprint")}
            >
              <p className="text-sm text-muted-foreground">
                {lastRecon
                  ? reconQualityLabel(lastRecon.teamScore)
                  : mt("Recon cerrado", "Recon closed")}
                {" — "}
                {room.heist?.vaultBlind
                  ? mt("la bóveda se fue a ciegas.", "the vault went blind.")
                  : mt("la bóveda quedó clara.", "the vault came out clear.")}
              </p>
            </Block>
          )}

          {step >= 2 && (
            <Block
              key="night"
              icon={<Siren className="h-5 w-5 text-destructive" />}
              label={mt("Esa noche", "That night")}
              emphasis
            >
              {nightEvents.length > 0 ? (
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {nightEvents.map((e, i) => (
                    <li key={`${e.type}-${e.timestamp}-${i}`}>{mt(e.summary, e.summaryEn)}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {mt("La noche se cerró en seco.", "The night closed sharp.")}
                </p>
              )}
            </Block>
          )}

          {step >= 3 && (
            <Block
              key="tipoff"
              icon={<Phone className="h-5 w-5 text-stash" />}
              label={mt("El chivatazo", "The tip-off")}
              sealed
            >
              <p className="text-sm">
                {mt(
                  "Sonó el teléfono y alguien dio el último nombre… y eso solo puede significar una cosa.",
                  "The phone rang and someone gave the last name… and that can only mean one thing.",
                )}
              </p>
            </Block>
          )}
        </AnimatePresence>

        {done && <WinnerReveal loyalsWin={loyalsWin} reduce={reduce ?? false} />}

        {!done && (
          <p className="text-center font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {mt("‹ toca para seguir ›", "‹ tap to continue ›")}
          </p>
        )}
      </div>

      {done && (
        <Button size="lg" onClick={confirmEnd}>
          {mt("Abrir el Expediente", "Open the Dossier")}
        </Button>
      )}
    </Screen>
  );
}

/** El gran reveal del equipo ganador (por bando, con reduced-motion). */
function WinnerReveal({ loyalsWin, reduce }: { loyalsWin: boolean; reduce: boolean }) {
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
