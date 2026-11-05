import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Feather, Phone, ShieldCheck, Siren, Sparkles } from "lucide-react";
import { type ReactNode, useState } from "react";
import { reconQualityLabel } from "../game/gameCopy";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

/**
 * FIN-01 — Secuencia de cierre cuando la partida acaba en la NOCHE (chivatazo/confidente). Espeja
 * `screens/game/FinaleSequence.tsx`: build-up paso a paso antes del Expediente (último recon → eventos de la
 * noche → beat del chivatazo → reveal del ganador). Tap-to-advance (patrón de Dawn); reveal por bando con
 * `prefers-reduced-motion`. Toggle del bando ganador y botón para reiniciar la secuencia (solo maqueta).
 */
export function FinaleMock() {
  const reduce = useReducedMotion();
  const [loyalsWin, setLoyalsWin] = useState(true);
  const [step, setStep] = useState(0);

  const totalSteps = 4;
  const next = () => setStep((s) => Math.min(s + 1, totalSteps));
  const done = step >= totalSteps;

  // Eventos mock de la última noche (ya revelados, como la crónica del Expediente).
  const nightEvents = [
    mt("El Chófer picoteó 180 del botín.", "El Chófer skimmed 180 from the haul."),
    mt(
      "El confidente cazó a El Chófer (buitre): la policía le confiscó parte del alijo.",
      "The informant caught El Chófer (vulture): the police confiscated part of their stash.",
    ),
  ];

  return (
    <Screen className="justify-between">
      <MockTopBar title={mt("Fin · secuencia", "Finale · sequence")} />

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
                {reconQualityLabel(0.72)}
                {" — "}
                {mt("la bóveda quedó clara.", "the vault came out clear.")}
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
              <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                {nightEvents.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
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

      {done ? (
        <div className="flex flex-col gap-2">
          <Button size="lg">{mt("Abrir el Expediente", "Open the Dossier")}</Button>
          {/* Controles de maqueta: reiniciar la secuencia y alternar el bando ganador. */}
          <button
            type="button"
            onClick={() => {
              setLoyalsWin((w) => !w);
              setStep(0);
            }}
            className="self-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {loyalsWin
              ? mt("repetir: ganan los buitres", "replay: vultures win")
              : mt("repetir: ganan los honrados", "replay: loyal win")}
          </button>
        </div>
      ) : null}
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
