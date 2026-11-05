import { Screen } from "@/components/Screen";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Feather, Hand, Mail } from "lucide-react";
import { useState } from "react";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type State = "offer" | "accepted" | "rejected";

/** S14 — Oferta de reclutamiento (privada): carta que llega → girar → invitación → aceptar/rechazar. */
export function RecruitmentMock() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<State>("offer");
  const [flipped, setFlipped] = useState(false);

  function replay() {
    setFlipped(false);
    setState("offer");
  }

  if (state === "accepted") {
    return (
      <Screen className="justify-center">
        <MockTopBar title={mt("Reclutamiento · S14", "Recruitment · S14")} steps="conclave" />
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <Reveal>
            <div className="grid h-40 w-32 place-items-center gap-2 rounded-2xl border border-stash/40 bg-card shadow-glow-sm">
              <Feather className="h-12 w-12 text-stash" strokeWidth={1.4} aria-hidden />
              <span className="font-display text-2xl font-extrabold uppercase text-stash">
                Buitre
              </span>
            </div>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="max-w-xs text-balance text-muted-foreground">
              {mt(
                "Ahora eres un buitre. Tu compañero es El Chófer. A partir de esta noche, se pica en equipo.",
                "You're a vulture now. Your partner is El Chófer. From tonight, you skim as a team.",
              )}
            </p>
          </Reveal>
          <Button onClick={replay} variant="outline">
            {mt("Repetir maqueta", "Replay mockup")}
          </Button>
        </div>
      </Screen>
    );
  }

  if (state === "rejected") {
    return (
      <Screen className="justify-center">
        <MockTopBar title={mt("Reclutamiento · S14", "Recruitment · S14")} steps="conclave" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="max-w-xs text-balance text-lg">
            {mt(
              "Has elegido tu bando. Que sea lo que tenga que ser.",
              "You've chosen your side. Let the chips fall.",
            )}
          </p>
          <p className="text-sm text-muted-foreground">
            {mt(
              "La delación se resuelve en el amanecer (salvo coartada).",
              "The tip-off resolves at dawn (unless you have an alibi).",
            )}
          </p>
          <Button onClick={replay} variant="outline">
            {mt("Repetir maqueta", "Replay mockup")}
          </Button>
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="justify-between">
      <MockTopBar title={mt("Reclutamiento · S14", "Recruitment · S14")} steps="conclave" />

      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
          {mt("Una propuesta", "A proposition")}
        </p>

        {/* Carta que llega: tap para girarla y leer la invitación (eco del reveal de rol, §G.2). */}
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
            {/* Dorso: sobre lacrado que llega desde la sombra */}
            <div className="absolute inset-0 grid place-items-center gap-3 rounded-2xl border border-stash/30 bg-gradient-to-br from-card to-background shadow-glow-sm [backface-visibility:hidden]">
              <Mail className="h-12 w-12 text-stash" strokeWidth={1.4} aria-hidden />
              <span className="absolute bottom-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {mt("toca para abrir", "tap to open")}
              </span>
            </div>
            {/* Cara: la invitación (sin revelar quién ofrece ni cuántos quedan) */}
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

        {/* Al abrir: las dos salidas y sus consecuencias */}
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
          <Button className="flex-1" size="lg" onClick={() => setState("accepted")}>
            {mt("Aceptar — unirme", "Accept — join")}
          </Button>
          <Button variant="ghost" onClick={() => setState("rejected")}>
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
