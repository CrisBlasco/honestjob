import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronUp, Eye, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { MockTopBar } from "./MockShell";
import { HEIST_PITCH, HEIST_REVEAL, RECON_EMPLOYEES, RECON_QUESTIONS, mt } from "./mock";

type Phase = "reveal" | "study" | "test" | "done";
const PER_QUESTION_SECONDS = 10;

/** S10 — El Plano: estudio sin reloj → test de 5 preguntas (10 s c/u) con feedback solo-color + cajón. */
export function ReconMock() {
  const [phase, setPhase] = useState<Phase>("reveal");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [secs, setSecs] = useState(PER_QUESTION_SECONDS);
  const [planoOpen, setPlanoOpen] = useState(false);

  const q = RECON_QUESTIONS[idx];

  const advance = useCallback((correct: boolean) => {
    setResults((r) => [...r, correct]);
    setTimeout(() => {
      setPicked(null);
      setSecs(PER_QUESTION_SECONDS);
      setIdx((i) => {
        const next = i + 1;
        if (next >= RECON_QUESTIONS.length) setPhase("done");
        return next;
      });
    }, 650);
  }, []);

  // Cronómetro por pregunta (solo en test, antes de responder).
  useEffect(() => {
    if (phase !== "test" || picked !== null) return;
    if (secs <= 0) {
      advance(false); // se agotó sin responder → fallo
      return;
    }
    const id = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, picked, secs, advance]);

  function choose(i: number) {
    if (picked !== null || !q) return;
    setPicked(i);
    advance(i === q.correctIndex);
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
            {mt("El Plano · Ronda 3", "The Blueprint · Round 3")}
          </p>
          <p className="text-balance text-muted-foreground">{mt(HEIST_PITCH.es, HEIST_PITCH.en)}</p>
          <p className="text-sm text-muted-foreground">
            {mt(
              "Estudia el dossier. Cuando lo tengas, empieza.",
              "Study the dossier. When ready, begin.",
            )}
          </p>
        </header>

        <DossierList />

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

  if (phase === "done") {
    const hits = results.filter(Boolean).length;
    return (
      <Screen className="justify-center">
        <MockTopBar title="Recon · S10" steps="recon" />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Check className="h-14 w-14 text-success" aria-hidden />
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-gold">
            {mt("Plano enviado", "Blueprint sent")}
          </h2>
          <p className="text-muted-foreground">
            {mt(
              `Acertaste ${hits} de ${RECON_QUESTIONS.length}. El resto, al amanecer.`,
              `You got ${hits} of ${RECON_QUESTIONS.length} right. The rest, at dawn.`,
            )}
          </p>
          <Button variant="outline" onClick={() => resetTo(setPhase, setIdx, setResults, setSecs)}>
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
            const isPicked = picked === i;
            const correct = i === q.correctIndex;
            const state = picked === null ? "idle" : isPicked ? (correct ? "ok" : "bad") : "dim";
            return (
              <button
                key={opt}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-4 py-4 text-left transition-colors",
                  state === "idle" && "border-border bg-card hover:border-primary/50",
                  state === "ok" && "border-success bg-success/10 text-success",
                  state === "bad" && "border-destructive bg-destructive/10 text-destructive",
                  state === "dim" && "border-border bg-card opacity-40",
                )}
              >
                <span className="font-medium">{opt}</span>
                {state === "ok" && <Check className="h-5 w-5" aria-hidden />}
                {state === "bad" && <X className="h-5 w-5" aria-hidden />}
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
                i < results.length ? "bg-primary" : i === idx ? "bg-primary/50" : "bg-secondary",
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
        {mt("tirar para ver El Plano", "pull up for the Blueprint")}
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
                {mt("El Plano", "The Blueprint")}
              </p>
              <DossierList />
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

function DossierList() {
  return (
    <ul className="flex flex-col gap-2">
      {RECON_EMPLOYEES.map((e) => (
        <li key={e.name} className="rounded-lg border border-border bg-card/70 px-4 py-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-medium">👤 {e.name}</span>
            <span className="font-mono text-xs text-muted-foreground">
              {e.dept} · {mt("pl.", "fl.")} {e.floor}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {mt("entra", "in")} {e.entry} · {e.car} · {e.extra}
          </p>
        </li>
      ))}
    </ul>
  );
}

function resetTo(
  setPhase: (p: Phase) => void,
  setIdx: (n: number) => void,
  setResults: (r: boolean[]) => void,
  setSecs: (n: number) => void,
) {
  setResults([]);
  setIdx(0);
  setSecs(PER_QUESTION_SECONDS);
  setPhase("reveal");
}
