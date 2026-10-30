import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronUp, Eye, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { HowToPlay } from "../game/HowToPlay";
import { DossierList } from "../game/Recon";
import { MockTopBar } from "./MockShell";
import {
  HEIST_PITCH,
  HEIST_REVEAL,
  RECON_DOSSIER,
  RECON_QUESTIONS,
  mockHelpRoom,
  mt,
} from "./mock";

// RECON-01: tras el test se muestra el REPASO (✅/❌) y, al continuar, el "enviado".
type Phase = "reveal" | "study" | "test" | "recap" | "done";
// RECON-02: el temporizador por pregunta es de 15 s.
const PER_QUESTION_SECONDS = 15;

/** S10 — El Plano: estudio sin reloj → test de 5 preguntas (15 s c/u, RECON-02) → repaso ✅/❌ (RECON-01)
 *  → enviado. Durante el test NO hay feedback de color (como el real); el acierto/fallo se ve en el repaso. */
export function ReconMock() {
  const [phase, setPhase] = useState<Phase>("reveal");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  // Guardamos el índice elegido por pregunta (−1 si se agotó el tiempo sin responder), para el repaso.
  const [chosen, setChosen] = useState<number[]>([]);
  const [secs, setSecs] = useState(PER_QUESTION_SECONDS);
  const [planoOpen, setPlanoOpen] = useState(false);

  const q = RECON_QUESTIONS[idx];

  const advance = useCallback((optionIndex: number) => {
    setChosen((c) => [...c, optionIndex]);
    setTimeout(() => {
      setPicked(null);
      setSecs(PER_QUESTION_SECONDS);
      setIdx((i) => {
        const next = i + 1;
        if (next >= RECON_QUESTIONS.length) setPhase("recap");
        return next;
      });
    }, 350);
  }, []);

  // Cronómetro por pregunta (solo en test, antes de responder).
  useEffect(() => {
    if (phase !== "test" || picked !== null) return;
    if (secs <= 0) {
      advance(-1); // se agotó sin responder → sin elección
      return;
    }
    const id = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, picked, secs, advance]);

  function choose(i: number) {
    if (picked !== null || !q) return;
    setPicked(i);
    advance(i);
  }

  if (phase === "reveal") {
    return (
      <Screen className="justify-center">
        <MockTopBar title="Recon · S10" />
        <motion.div
          className="flex flex-1 flex-col justify-center gap-5 text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Ronda 3 · El golpe de esta noche", "Round 3 · Tonight's job")}
          </p>
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-gold">
            🌙 {mt(HEIST_REVEAL.title.es, HEIST_REVEAL.title.en)}
          </h2>
          <p className="text-balance text-lg text-foreground/90">
            «{mt(HEIST_REVEAL.pitch.es, HEIST_REVEAL.pitch.en)}»
          </p>
          <p className="text-balance text-muted-foreground">
            {mt(HEIST_REVEAL.framing.es, HEIST_REVEAL.framing.en)}
          </p>
          <p className="text-balance text-sm text-muted-foreground/80">
            {mt(HEIST_REVEAL.note.es, HEIST_REVEAL.note.en)}
          </p>
        </motion.div>
        <Button size="lg" onClick={() => setPhase("study")}>
          {mt("Preparar el golpe", "Prep the job")}
        </Button>
      </Screen>
    );
  }

  if (phase === "study") {
    return (
      <Screen>
        <MockTopBar title="Recon · S10" steps="recon" />
        <header className="flex flex-col gap-1">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Reconocimiento · Ronda 3", "Recon · Round 3")}
          </p>
          <p className="text-balance text-muted-foreground">{mt(HEIST_PITCH.es, HEIST_PITCH.en)}</p>
          <p className="text-sm text-muted-foreground">
            {mt(
              "Estudia el dossier. Cuando lo tengas, empieza.",
              "Study the dossier. When ready, begin.",
            )}
          </p>
        </header>

        {/* TIP-01: chip plegable "¿Cómo se juega?" (variante honrado). */}
        <HowToPlay screen="recon" room={mockHelpRoom("loyal")} />

        <DossierList dossier={RECON_DOSSIER} />

        <div className="flex flex-col gap-2">
          <Button variant="outline" className="justify-start gap-2 border-intel/40 text-intel">
            <Eye aria-hidden /> {mt("Elegir a quién vigilar", "Choose who to watch")}
            <span className="ml-auto font-mono text-xs opacity-70">
              {mt("solo Vigía", "Lookout only")}
            </span>
          </Button>
          <Button size="lg" onClick={() => setPhase("test")}>
            {mt("Empezar", "Begin")}
          </Button>
          <p className="text-center font-mono text-xs text-muted-foreground">
            {mt("deadline para empezar: 5 h 12 m", "deadline to begin: 5 h 12 m")}
          </p>
        </div>
      </Screen>
    );
  }

  const hits = chosen.filter((c, i) => c === RECON_QUESTIONS[i]?.correctIndex).length;

  // RECON-01 — Repaso del test: ✅ en la correcta, ❌ en la elegida si falló, marcador y "Continuar".
  if (phase === "recap") {
    return (
      <Screen className="justify-between">
        <MockTopBar title="Recon · S10" steps="recon" />

        <header className="flex flex-col gap-1">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Reconocimiento — repaso", "Recon — review")}
          </p>
          <p className="text-sm text-muted-foreground">
            {mt(
              `Acertaste ${hits} de ${RECON_QUESTIONS.length}.`,
              `You got ${hits} of ${RECON_QUESTIONS.length}.`,
            )}
          </p>
        </header>

        <ul className="flex flex-1 flex-col gap-3 overflow-y-auto">
          {RECON_QUESTIONS.map((question, qi) => {
            const chosenIndex = chosen[qi] ?? -1;
            const correctIndex = question.correctIndex;
            const correct = chosenIndex === correctIndex;
            return (
              <li key={question.text} className="rounded-lg border border-border bg-card/70 p-3">
                <div className="mb-2 flex items-start gap-2">
                  {correct ? (
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
                  ) : (
                    <X className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
                  )}
                  <p className="text-sm font-medium">{question.text}</p>
                  <span className="sr-only">
                    {correct ? mt("Correcto", "Correct") : mt("Incorrecto", "Incorrect")}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {question.options.map((opt, i) => {
                    const isCorrect = i === correctIndex;
                    const isChosenWrong = i === chosenIndex && !correct;
                    return (
                      <div
                        key={opt}
                        className={cn(
                          "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
                          isCorrect
                            ? "border-success/60 bg-success/10 text-foreground"
                            : isChosenWrong
                              ? "border-destructive/60 bg-destructive/10 text-foreground"
                              : "border-border bg-card text-muted-foreground",
                        )}
                      >
                        <span>{opt}</span>
                        {isCorrect && <Check className="h-4 w-4 text-success" aria-hidden />}
                        {isChosenWrong && <X className="h-4 w-4 text-destructive" aria-hidden />}
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>

        <Button size="lg" onClick={() => setPhase("done")}>
          {mt("Continuar", "Continue")}
        </Button>
      </Screen>
    );
  }

  if (phase === "done") {
    return (
      <Screen className="justify-center">
        <MockTopBar title="Recon · S10" steps="recon" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Check className="h-14 w-14 text-success" aria-hidden />
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-gold">
            {mt("Reconocimiento enviado", "Recon sent")}
          </h2>
          <p className="text-muted-foreground">
            {mt(
              `Acertaste ${hits} de ${RECON_QUESTIONS.length}. El resto, al amanecer.`,
              `You got ${hits} of ${RECON_QUESTIONS.length} right. The rest, at dawn.`,
            )}
          </p>
          <Button variant="outline" onClick={() => resetTo(setPhase, setIdx, setChosen, setSecs)}>
            {mt("Repetir maqueta", "Replay mockup")}
          </Button>
        </div>
      </Screen>
    );
  }

  // test
  const pct = (secs / PER_QUESTION_SECONDS) * 100;
  return (
    <Screen className="justify-between">
      <MockTopBar title="Recon · S10" steps="recon" />

      <div className="flex items-center justify-between font-mono text-sm">
        <span className="text-muted-foreground">
          {mt("Pregunta", "Question")} {idx + 1}/{RECON_QUESTIONS.length}
        </span>
        <span className={cn("tabular", secs <= 3 ? "text-destructive" : "text-primary")}>
          ⏱ 0:{String(secs).padStart(2, "0")}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-secondary">
        <motion.div
          className={cn("h-full", secs <= 3 ? "bg-destructive" : "bg-primary")}
          animate={{ width: `${pct}%` }}
          transition={{ ease: "linear", duration: 0.9 }}
        />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-6">
        <h2 className="text-balance text-center text-2xl font-semibold">{q?.text}</h2>
        <div className="flex flex-col gap-3">
          {q?.options.map((opt, i) => {
            // SIN feedback de color: solo "idle" o "elegido" (el acierto/fallo se ve en el repaso).
            const isPicked = picked === i;
            return (
              <button
                key={opt}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-4 py-4 text-left transition-colors",
                  isPicked
                    ? "border-primary bg-primary/10 text-foreground"
                    : picked === null
                      ? "border-border bg-card hover:border-primary/50"
                      : "border-border bg-card opacity-40",
                )}
              >
                <span className="font-medium">{opt}</span>
                {isPicked && <Check className="h-5 w-5 text-primary" aria-hidden />}
              </button>
            );
          })}
        </div>

        <div className="flex justify-center gap-1.5" aria-hidden>
          {RECON_QUESTIONS.map((qq, i) => (
            <span
              key={qq.text}
              className={cn(
                "h-2 w-2 rounded-full",
                i < chosen.length ? "bg-primary" : i === idx ? "bg-primary/50" : "bg-secondary",
              )}
            />
          ))}
        </div>
      </div>

      {/* Cajón del Plano (pull-up) */}
      <button
        type="button"
        onClick={() => setPlanoOpen(true)}
        className="flex items-center justify-center gap-2 rounded-t-xl border border-border bg-card py-3 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
      >
        <ChevronUp className="h-4 w-4" aria-hidden />{" "}
        {mt("tirar para ver el Reconocimiento", "pull up for the Recon")}
      </button>

      <AnimatePresence>
        {planoOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPlanoOpen(false)}
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-50 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-primary/30 bg-background p-6"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
              <p className="mb-3 font-display text-sm uppercase tracking-wider text-primary">
                {mt("Reconocimiento", "Recon")}
              </p>
              <DossierList dossier={RECON_DOSSIER} />
              <Button className="mt-4 w-full" variant="outline" onClick={() => setPlanoOpen(false)}>
                {mt("Cerrar", "Close")}
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Screen>
  );
}

function resetTo(
  setPhase: (p: Phase) => void,
  setIdx: (n: number) => void,
  setChosen: (c: number[]) => void,
  setSecs: (n: number) => void,
) {
  setChosen([]);
  setIdx(0);
  setSecs(PER_QUESTION_SECONDS);
  setPhase("reveal");
}
