import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { RoomView } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Hand, Mail } from "lucide-react";
import { useState } from "react";
import { GameHud } from "./GameHud";
import { mt } from "./gameCopy";

/**
 * S14 — Oferta de reclutamiento (al objetivo honrado). Carta sellada → girar → invitación →
 * aceptar/rechazar → respondRecruitment({accept}). No revela quién ofrece ni cuántos buitres quedan.
 */
export function Recruitment({
  room,
  onRespond,
  pending,
}: {
  room: RoomView;
  onRespond: (accept: boolean) => void;
  pending: boolean;
}) {
  const reduce = useReducedMotion();
  const [flipped, setFlipped] = useState(false);

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole showBoard={false} />

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
          {mt("Una propuesta", "A proposition")}
        </p>

        <button
          type="button"
          onClick={() => setFlipped(true)}
          aria-label={mt("La invitación, toca para abrir", "The invitation, tap to open")}
          className="relative h-72 w-56 [perspective:1200px]"
        >
          <motion.div
            className="relative h-full w-full [transform-style:preserve-3d]"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="absolute inset-0 grid place-items-center gap-3 rounded-2xl border border-stash/30 bg-gradient-to-br from-card to-background shadow-glow-sm [backface-visibility:hidden]">
              <Mail className="h-12 w-12 text-stash" strokeWidth={1.4} aria-hidden />
              <span className="absolute bottom-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {mt("toca para abrir", "tap to open")}
              </span>
            </div>
            <div className="absolute inset-0 grid place-items-center gap-3 rounded-2xl border border-stash/40 bg-card p-5 text-center shadow-glow-sm [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <Hand className="h-12 w-12 text-stash" strokeWidth={1.4} aria-hidden />
              <p className="text-balance text-sm text-muted-foreground">
                {mt(
                  "«Alguien de la banda te quiere dentro. Únete… o atente a lo que venga.»",
                  "«Someone in the crew wants you in. Join… or take what comes.»",
                )}
              </p>
            </div>
          </motion.div>
        </button>

        <AnimatePresence>
          {flipped && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex w-full flex-col gap-3"
            >
              <Consequence
                tone="good"
                title={mt("Si aceptas", "If you accept")}
                lines={[
                  mt(
                    "Te vuelves BUITRE (conclave, picoteas, cobras como buitre).",
                    "You become a VULTURE (roost, you skim, you're paid as one).",
                  ),
                  mt("Esta noche no cae nadie.", "No one falls tonight."),
                ]}
              />
              <Consequence
                tone="bad"
                title={mt("Si rechazas", "If you refuse")}
                lines={[
                  mt(
                    "Te delatan (salvo que tengas coartada esta noche).",
                    "You get tipped off (unless you hold an alibi tonight).",
                  ),
                  mt(
                    "Sigues cobrando tu parte si ganan los honrados.",
                    "You still earn your share if the loyal win.",
                  ),
                ]}
              />
              <p className="text-center text-xs text-muted-foreground">
                {mt(
                  "Tienes hasta el amanecer para decidir. (sin respuesta = rechazas)",
                  "You have until dawn to decide. (no reply = you refuse)",
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {flipped && (
        <div className="flex items-center gap-3">
          <Button className="flex-1" size="lg" disabled={pending} onClick={() => onRespond(true)}>
            {mt("Aceptar — unirme", "Accept — join")}
          </Button>
          <Button variant="ghost" disabled={pending} onClick={() => onRespond(false)}>
            {mt("Rechazar", "Refuse")}
          </Button>
        </div>
      )}
    </Screen>
  );
}

function Consequence({
  tone,
  title,
  lines,
}: {
  tone: "good" | "bad";
  title: string;
  lines: string[];
}) {
  return (
    <div
      className={
        tone === "good"
          ? "rounded-xl border border-stash/30 bg-stash/5 p-4"
          : "rounded-xl border border-destructive/30 bg-destructive/5 p-4"
      }
    >
      <p
        className={
          tone === "good"
            ? "mb-1 text-sm font-semibold text-stash"
            : "mb-1 text-sm font-semibold text-destructive"
        }
      >
        {title}
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
        {lines.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}
