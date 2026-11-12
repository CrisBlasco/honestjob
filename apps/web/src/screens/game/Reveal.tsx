import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { RoomView } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { nickOf } from "./gameCopy";
import { mt } from "./gameCopy";
import { roleBrief } from "./phaseGuide";

/** Clave del flag local que recuerda que este jugador ya vio su reveal en esta sala. */
export function revealFlagKey(code: string, selfId: string): string {
  return `ahj.reveal.${code}.${selfId}`;
}

export function hasSeenReveal(code: string, selfId: string): boolean {
  try {
    return localStorage.getItem(revealFlagKey(code, selfId)) === "1";
  } catch {
    return false;
  }
}

function markRevealSeen(code: string, selfId: string): void {
  try {
    localStorage.setItem(revealFlagKey(code, selfId), "1");
  } catch {
    /* localStorage no disponible: el gate se mostrará otra vez, inofensivo */
  }
}

/**
 * S8 — Reveal de rol. Gate SOLO-CLIENTE (el backend nunca entrega un step `reveal`): si estamos en la
 * 1ª noche y no hay flag local, mostramos la carta con el rol real; al pulsar "Entendido" fijamos el
 * flag y el router continúa a la pantalla del paso. No revisitable (el rol vive luego en el HUD).
 */
export function Reveal({ room, onDone }: { room: RoomView; onDone: () => void }) {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [beat, setBeat] = useState(1);
  // REVEAL-02: al terminar el giro, dispara el "impacto" (efecto por bando). Gateado por reduced-motion.
  const [impact, setImpact] = useState(false);

  const isVulture = room.self.role === "vulture";
  const isLookout = room.self.isLookout;
  const allyIds = room.vulture?.allyIds ?? [];
  // REVEAL-01: el segundo tiempo (presentar a los cómplices) SOLO existe si hay otros buitres. En
  // solitario el reveal es de un único paso (el tagline ya dice que trabajas sin cómplices). El Vigía y el
  // honrado también van en una sola carta.
  const hasSecondBeat = isVulture && allyIds.length > 0;
  const atLastBeat = !hasSecondBeat || beat === 2;

  function onCardTap() {
    if (!flipped) {
      setFlipped(true);
      return;
    }
    if (hasSecondBeat && beat === 1) setBeat(2);
  }

  function confirm() {
    markRevealSeen(room.code, room.self.id);
    onDone();
  }

  return (
    <Screen className="justify-between">
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-muted-foreground">
          {mt("El Perista reparte", "The Fence deals")}
        </p>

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

        <AnimatePresence mode="wait">
          {flipped && hasSecondBeat && beat === 2 ? (
            <AlliesPanel key="allies" room={room} allyIds={allyIds} reduce={reduce ?? false} />
          ) : (
            flipped && (
              <motion.p
                key={`${room.self.role}-${beat}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="min-h-[3.5rem] max-w-xs text-balance text-center text-muted-foreground"
              >
                {beatCopy(isVulture, isLookout, beat, room, allyIds)}
              </motion.p>
            )
          )}
        </AnimatePresence>

        {/* Lo imprescindible del rol en tres líneas (diseno/Explicar-El-Juego.md §5.6): objetivo, qué haces
            cada noche y qué cobras. Solo tras girar la carta y en el último tiempo. */}
        {flipped && atLastBeat && (
          <motion.ul
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : 0.3 }}
            aria-label={mt("Tu papel", "Your part")}
            className="flex w-full max-w-xs flex-col gap-1.5 rounded-xl border border-border bg-card/70 p-3 text-left text-sm text-foreground"
          >
            {roleBrief(isVulture, isLookout).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </motion.ul>
        )}
      </div>

      {/* REVEAL-05: con cómplices, el CTA del 1.er tiempo es "Ver a mis cómplices" (no un "Entendido"
          desactivado que no explica por qué) → nadie se salta el 2.º tiempo. */}
      {flipped && hasSecondBeat && beat === 1 ? (
        <Button size="lg" onClick={() => setBeat(2)}>
          <Feather aria-hidden />
          {mt("Ver a mis cómplices", "See my accomplices")}
        </Button>
      ) : (
        <Button size="lg" disabled={!flipped || !atLastBeat} onClick={confirm}>
          {mt("Entendido", "Got it")}
        </Button>
      )}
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

  // Vigía: UNA sola carta donde destaca el ojo (emblema intel) con sello de honrado.
  if (isLookout) {
    return (
      <div className="grid h-full w-full place-items-center gap-3 rounded-2xl border border-intel/40 bg-card shadow-glow-sm">
        <div className="relative">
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

function beatCopy(
  isVulture: boolean,
  isLookout: boolean,
  beat: number,
  room: RoomView,
  allyIds: string[],
): string {
  if (!isVulture) {
    if (isLookout)
      return mt(
        "Eres honrado — y además, el Vigía. Das el golpe y cobras tu parte; y cada noche miras a uno para saber si picoteó.",
        "You're loyal — and the Lookout. Pull the job and take your cut; and each night you watch one to learn if they skimmed.",
      );
    return mt(
      "Eres honrado. Das el golpe, cobras tu parte… y encuentras al que mete el pico.",
      "You're loyal. Pull the job, take your cut… and find whoever's skimming.",
    );
  }
  if (beat === 1) {
    const base = mt(
      "Eres BUITRE. Picotea del botín, delata, y que no te huelan.",
      "You're a VULTURE. Skim the haul, tip off, and don't get smelled out.",
    );
    // REVEAL-01: en solitario, el reveal es de un paso y el tagline cambia a "sin cómplices".
    if (allyIds.length === 0) {
      return `${base} ${mt("En este golpe trabajas sin cómplices.", "On this job you work without accomplices.")}`;
    }
    // REVEAL-05: con cómplices se anuncia ya en el 1.er tiempo (feedback de playtest: pasaba desapercibido).
    return `${base} ${mt("Y no vuelas solo.", "And you don't fly alone.")}`;
  }
  // 2º beat: solo existe con cómplices reales (REVEAL-01).
  const allyNames = allyIds.map((id) => nickOf(room.players, id)).join(" · ");
  return mt(
    `No vuelas solo: ${allyNames}. Fíate lo justo — el botín también es suyo.`,
    `You don't fly alone: ${allyNames}. Trust just enough — the haul's theirs too.`,
  );
}

/**
 * REVEAL-05 — 2.º tiempo del buitre con cómplices: recuadro destacado con los NOMBRES en grande (antes, una
 * línea de texto que se leía de pasada). Solo se pinta a buitres: `allyIds` solo se serializa a ellos.
 */
function AlliesPanel({
  room,
  allyIds,
  reduce,
}: {
  room: RoomView;
  allyIds: string[];
  reduce: boolean;
}) {
  return (
    <motion.section
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      aria-labelledby="allies-title"
      className="w-full max-w-xs rounded-2xl border border-stash/50 bg-stash/10 p-4 text-center shadow-glow-sm"
    >
      <h2
        id="allies-title"
        className="font-display text-lg font-extrabold uppercase tracking-wide text-stash"
      >
        {mt("Tus cómplices", "Your accomplices")}
      </h2>
      <p className="text-xs text-muted-foreground">
        {mt(
          `Sois ${allyIds.length + 1} buitres en la mesa.`,
          `There are ${allyIds.length + 1} vultures at the table.`,
        )}
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {allyIds.map((id) => (
          <li
            key={id}
            className="flex items-center justify-center gap-2 rounded-xl border border-stash/40 bg-card px-3 py-2"
          >
            <Feather className="h-5 w-5 text-stash" aria-hidden />
            <span className="font-display text-xl font-bold text-foreground">
              {nickOf(room.players, id)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-balance text-sm text-muted-foreground">
        {mt(
          "Fíate lo justo — el botín también es suyo. Os veis en el conclave.",
          "Trust just enough — the haul's theirs too. You'll meet in the roost.",
        )}
      </p>
    </motion.section>
  );
}
