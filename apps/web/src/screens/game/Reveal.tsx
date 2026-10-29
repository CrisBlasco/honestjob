import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { RoomView } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye, Feather, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { nickOf } from "./gameCopy";
import { mt } from "./gameCopy";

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

  const isVulture = room.self.role === "vulture";
  const isLookout = room.self.isLookout;
  const allyIds = room.vulture?.allyIds ?? [];
  // Solo el buitre tiene segundo tiempo (los cómplices); el Vigía va en una sola carta.
  const hasSecondBeat = isVulture;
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
              <RoleFace isVulture={isVulture} isLookout={isLookout} />
            </div>
          </motion.div>
        </button>

        <AnimatePresence mode="wait">
          {flipped && (
            <motion.p
              key={`${room.self.role}-${beat}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="min-h-[3.5rem] max-w-xs text-balance text-center text-muted-foreground"
            >
              {beatCopy(isVulture, isLookout, beat, room, allyIds)}
              {hasSecondBeat && beat === 1 && (
                <span className="mt-2 block font-mono text-xs uppercase tracking-wide text-primary">
                  {mt("‹ toca otra vez ›", "‹ tap again ›")}
                </span>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <Button size="lg" disabled={!flipped || !atLastBeat} onClick={confirm}>
        {mt("Entendido", "Got it")}
      </Button>
    </Screen>
  );
}

function RoleFace({ isVulture, isLookout }: { isVulture: boolean; isLookout: boolean }) {
  if (isVulture) {
    return (
      <div className="grid h-full w-full place-items-center gap-4 rounded-2xl border border-stash/40 bg-card shadow-glow-sm">
        <Feather className="h-16 w-16 text-stash" aria-hidden strokeWidth={1.4} />
        <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-stash">
          {mt("Buitre", "Vulture")}
        </span>
      </div>
    );
  }

  // Vigía: UNA sola carta donde destaca el ojo (emblema intel) con sello de honrado.
  if (isLookout) {
    return (
      <div className="grid h-full w-full place-items-center gap-4 rounded-2xl border border-intel/40 bg-card shadow-glow-sm">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-intel/20 blur-xl" aria-hidden />
          <div className="relative grid h-24 w-24 place-items-center rounded-full border border-intel/50 bg-intel/10">
            <Eye className="h-12 w-12 text-intel" aria-hidden strokeWidth={1.5} />
          </div>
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
  if (beat === 1)
    return mt(
      "Eres BUITRE. Picotea del botín, delata, y que no te huelan.",
      "You're a VULTURE. Skim the haul, tip off, and don't get smelled out.",
    );
  // 2º beat: cómplices reales (o "esta vez estás solo…").
  if (allyIds.length === 0)
    return mt("Esta vez vuelas solo… de momento.", "This time you fly alone… for now.");
  const allyNames = allyIds.map((id) => nickOf(room.players, id)).join(" · ");
  return mt(
    `No vuelas solo: ${allyNames}. Fíate lo justo — el botín también es suyo.`,
    `You don't fly alone: ${allyNames}. Trust just enough — the haul's theirs too.`,
  );
}
