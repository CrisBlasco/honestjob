import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ReconDossierView, ReconQuestionView, ReconSelfView, RoomView } from "@repo/contract";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronUp, Eye, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { mt, nickOf } from "./gameCopy";

type LocalPhase = "reveal" | "study" | "test" | "submitting";

// BUG-04: persistencia del progreso del test en localStorage, para que una recarga NO reinicie el
// reconocimiento. Se guarda por sala+jugador; la ronda va dentro (progreso de otra ronda se ignora). El
// reloj se guarda como DEADLINE absoluto → al volver, el tiempo restante es coherente (no se resetea).
interface ReconProgress {
  round: number;
  phase: LocalPhase;
  idx: number;
  answers: { questionId: string; optionIndex: number }[];
  deadlineAt: number | null;
}

function reconProgressKey(code: string, selfId: string): string {
  return `ahj.recon.${code}.${selfId}`;
}

function loadReconProgress(code: string, selfId: string, round: number): ReconProgress | null {
  try {
    const raw = localStorage.getItem(reconProgressKey(code, selfId));
    if (!raw) return null;
    const p = JSON.parse(raw) as ReconProgress;
    // Solo vale si es de ESTA ronda (una nueva ronda empieza limpia).
    return p.round === round && p.phase !== "submitting" ? p : null;
  } catch {
    return null;
  }
}

function saveReconProgress(code: string, selfId: string, p: ReconProgress): void {
  try {
    localStorage.setItem(reconProgressKey(code, selfId), JSON.stringify(p));
  } catch {
    /* localStorage no disponible: el progreso no se retiene, inofensivo */
  }
}

function clearReconProgress(code: string, selfId: string): void {
  try {
    localStorage.removeItem(reconProgressKey(code, selfId));
  } catch {
    /* noop */
  }
}

/**
 * S10 — El Plano (recon). Estudio del dossier → test de preguntas (10 s c/u, cronómetro cliente).
 * SEGURIDAD: el cliente NO recibe `correctIndex` → sin feedback de acierto/fallo; solo registra la
 * elección y avanza (el resultado se ve al amanecer). Al terminar (o al deadline interno) → submitRecon.
 */
export function Recon({
  room,
  onSubmit,
  onChooseWatch,
  onRecapDone,
  submitting,
}: {
  room: RoomView;
  onSubmit: (answers: { questionId: string; optionIndex: number }[]) => void;
  onChooseWatch: (targetPlayerId: string) => void;
  /** RECON-01: el jugador cierra el repaso ✅/❌ tras enviar → el router avanza a la bóveda/espera. */
  onRecapDone: () => void;
  submitting: boolean;
}) {
  const recon = room.self.recon;
  const code = room.code;
  const selfId = room.self.id;
  const perQuestionSeconds = recon?.timerSeconds ?? 10;
  const questions = useMemo(() => recon?.questions ?? [], [recon]);

  // BUG-04: restaura el progreso guardado de ESTA ronda (misma pregunta, respuestas y reloj coherentes).
  const saved = useMemo(
    () => loadReconProgress(code, selfId, room.round),
    [code, selfId, room.round],
  );
  // Arranca en el REVEAL del golpe (ambiente), salvo que una recarga reanude en estudio/test (BUG-04).
  const [phase, setPhase] = useState<LocalPhase>(saved?.phase ?? "reveal");
  const [idx, setIdx] = useState(saved?.idx ?? 0);
  const [answers, setAnswers] = useState<{ questionId: string; optionIndex: number }[]>(
    saved?.answers ?? [],
  );
  const [picked, setPicked] = useState<number | null>(null);
  // Reloj por DEADLINE absoluto (ms): sobrevive a la recarga con el tiempo restante coherente.
  const [deadlineAt, setDeadlineAt] = useState<number | null>(saved?.deadlineAt ?? null);
  const [now, setNow] = useState(() => Date.now());

  const q: ReconQuestionView | undefined = questions[idx];
  const secs =
    deadlineAt != null ? Math.max(0, Math.ceil((deadlineAt - now) / 1000)) : perQuestionSeconds;

  const finish = useCallback(
    (collected: { questionId: string; optionIndex: number }[]) => {
      clearReconProgress(code, selfId); // test completo → no hay progreso que retener
      setPhase("submitting");
      onSubmit(collected);
    },
    [code, selfId, onSubmit],
  );

  const advance = useCallback(
    (optionIndex: number) => {
      const current = questions[idx];
      if (!current) return;
      const next = [...answers, { questionId: current.id, optionIndex }];
      const lastQuestion = idx + 1 >= questions.length;
      const nextIdx = lastQuestion ? idx : idx + 1;
      const nextDeadline = lastQuestion ? null : Date.now() + perQuestionSeconds * 1000;
      // Persistimos la respuesta YA (antes del breve delay visual): una recarga no la pierde ni la repite.
      if (lastQuestion) {
        clearReconProgress(code, selfId);
      } else {
        saveReconProgress(code, selfId, {
          round: room.round,
          phase: "test",
          idx: nextIdx,
          answers: next,
          deadlineAt: nextDeadline,
        });
      }
      setTimeout(() => {
        setPicked(null);
        setAnswers(next);
        if (lastQuestion) {
          finish(next);
        } else {
          setIdx(nextIdx);
          setDeadlineAt(nextDeadline);
        }
      }, 350);
    },
    [answers, idx, questions, perQuestionSeconds, finish, code, selfId, room.round],
  );

  // Tick del reloj (cada 250ms) mientras se responde; `secs` se deriva del deadline absoluto.
  useEffect(() => {
    if (phase !== "test") return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [phase]);

  // Al agotarse el tiempo (sin respuesta) → opción 0 (no respuesta), igual que antes.
  useEffect(() => {
    if (phase !== "test" || picked !== null || deadlineAt == null) return;
    if (secs <= 0) {
      setPicked(0);
      advance(0);
    }
  }, [phase, picked, deadlineAt, secs, advance]);

  // Ya enviado (o enviando): si el servidor ya devolvió el resultado, mostramos el REPASO ✅/❌ (RECON-01);
  // si aún no (transitorio), un estado de espera. En recarga tras enviar, también cae aquí (results presentes).
  if (!recon || recon.submitted || phase === "submitting") {
    if (recon?.results && recon.results.length > 0) {
      return <ReconRecap room={room} recon={recon} onDone={onRecapDone} />;
    }
    return (
      <Screen className="justify-center">
        <GameHud room={room} showRole />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Check className="h-14 w-14 text-success" aria-hidden />
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-gold">
            {mt("Reconocimiento enviado", "Recon sent")}
          </h2>
          <p className="max-w-xs text-balance text-muted-foreground">
            {mt("Comprobando tus respuestas…", "Checking your answers…")}
          </p>
        </div>
      </Screen>
    );
  }

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    advance(i);
  }

  // Reveal del golpe (ambiente, antes de estudiar): de qué va el golpe de esta noche + qué se busca.
  // Sin dossier ni reloj, nada que memorizar. [Preparar el golpe] → fase de estudio (diseño §F.2).
  if (phase === "reveal") {
    return (
      <Screen className="justify-between">
        <GameHud room={room} showRole />
        <HowToPlay screen="recon" room={room} />
        <motion.div
          className="flex flex-1 flex-col justify-center gap-5 text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt(
              `Ronda ${room.round} · El golpe de esta noche`,
              `Round ${room.round} · Tonight's job`,
            )}
          </p>
          <div className="text-5xl" aria-hidden>
            🌙
          </div>
          <h2 className="text-balance font-display text-xl font-bold tracking-tight text-gold">
            «
            {mt(
              `Lo que buscamos: ${recon.dossier.heistTarget}.`,
              `What we're after: ${recon.dossier.heistTarget}.`,
            )}
            »
          </h2>
          <p className="text-balance text-muted-foreground">
            {mt(
              "Para llegar hay que conocer el terreno — quién entra, cuándo y con qué llave. Eso es lo que vas a estudiar en el Plano.",
              "To get there you need to know the ground — who comes in, when, and with what key. That's what you'll study in the Blueprint.",
            )}
          </p>
          <p className="text-balance text-sm text-muted-foreground/80">
            {mt(
              "La banda entra junta: lo que no sepas, lo paga todo el mundo.",
              "The crew goes in together: whatever you miss, everyone pays for it.",
            )}
          </p>
        </motion.div>
        <Button
          size="lg"
          onClick={() => {
            setPhase("study");
            // Persistimos el paso a estudio (BUG-04): una recarga no re-muestra el reveal.
            saveReconProgress(code, selfId, {
              round: room.round,
              phase: "study",
              idx,
              answers,
              deadlineAt: null,
            });
          }}
        >
          {mt("Preparar el golpe", "Prep the job")}
        </Button>
      </Screen>
    );
  }

  if (phase === "study") {
    return (
      <Screen>
        <GameHud room={room} showRole />
        <header className="flex flex-col gap-1">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt("Reconocimiento", "Recon")}
          </p>
          <p className="text-sm text-muted-foreground">
            {mt(
              "Estudia el dossier. Cuando lo tengas, empieza.",
              "Study the dossier. When ready, begin.",
            )}
          </p>
        </header>

        <HowToPlay screen="recon" room={room} />

        <DossierList dossier={recon.dossier} />

        {room.self.isLookout && <WatchPicker room={room} onChoose={onChooseWatch} />}

        <Button
          size="lg"
          onClick={() => {
            const dl = Date.now() + perQuestionSeconds * 1000;
            setPhase("test");
            setDeadlineAt(dl);
            setNow(Date.now());
            saveReconProgress(code, selfId, {
              round: room.round,
              phase: "test",
              idx,
              answers,
              deadlineAt: dl,
            });
          }}
        >
          {mt("Empezar", "Begin")}
        </Button>
      </Screen>
    );
  }

  // test
  const pct = (secs / perQuestionSeconds) * 100;
  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole showBoard={false} />

      <div className="flex items-center justify-between font-mono text-sm">
        <span className="text-muted-foreground">
          {mt("Pregunta", "Question")} {idx + 1}/{questions.length}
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
            // SIN feedback de color: solo "idle" o "elegido" (no sabemos si acertó).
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
          {questions.map((qq, i) => (
            <span
              key={qq.id}
              className={cn(
                "h-2 w-2 rounded-full",
                i < answers.length ? "bg-primary" : i === idx ? "bg-primary/50" : "bg-secondary",
              )}
            />
          ))}
        </div>
      </div>

      <PlanoDrawer dossier={recon.dossier} />
      {submitting && (
        <p className="text-center font-mono text-xs text-muted-foreground">
          {mt("Enviando…", "Sending…")}
        </p>
      )}
    </Screen>
  );
}

/**
 * RECON-01 — Repaso del test tras enviar: ✅/❌ por pregunta, resaltando la correcta (verde) y la elegida
 * si falló (rojo). Seguro: el cliente solo recibe `correctIndex` DESPUÉS de enviar (ver serialize.ts).
 */
function ReconRecap({
  room,
  recon,
  onDone,
}: {
  room: RoomView;
  recon: ReconSelfView;
  onDone: () => void;
}) {
  const byQuestion = new Map((recon.results ?? []).map((r) => [r.questionId, r]));
  const total = recon.questions.length;
  const hits = (recon.results ?? []).filter((r) => r.chosenIndex === r.correctIndex).length;

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole />

      <header className="flex flex-col gap-1">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
          {mt("Reconocimiento — repaso", "Recon — review")}
        </p>
        <p className="text-sm text-muted-foreground">
          {mt(`Acertaste ${hits} de ${total}.`, `You got ${hits} of ${total}.`)}
        </p>
      </header>

      <ul className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {recon.questions.map((q) => {
          const res = byQuestion.get(q.id);
          const correctIndex = res?.correctIndex ?? -1;
          const chosenIndex = res?.chosenIndex ?? null;
          const correct = chosenIndex === correctIndex;
          return (
            <li key={q.id} className="rounded-lg border border-border bg-card/70 p-3">
              <div className="mb-2 flex items-start gap-2">
                {correct ? (
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden />
                ) : (
                  <X className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden />
                )}
                <p className="text-sm font-medium">{q.text}</p>
                <span className="sr-only">
                  {correct ? mt("Correcto", "Correct") : mt("Incorrecto", "Incorrect")}
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, i) => {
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

      <Button size="lg" onClick={onDone}>
        {mt("Continuar", "Continue")}
      </Button>
    </Screen>
  );
}

/** Selector del Vigía: a quién vigilar esta noche (jugadores vivos ≠ self). */
export function WatchPicker({
  room,
  onChoose,
}: { room: RoomView; onChoose: (id: string) => void }) {
  const watchables = room.players.filter((p) => p.status === "alive" && p.id !== room.self.id);
  const current = room.self.watchingPlayerId ?? null;
  const [target, setTarget] = useState<string | null>(current);
  const picked = current ?? target;

  return (
    <section className="flex flex-col gap-2 rounded-xl border border-intel/30 bg-intel/5 p-4">
      <p className="flex items-center gap-2 font-display text-sm uppercase tracking-wide text-intel">
        <Eye className="h-4 w-4" aria-hidden />{" "}
        {mt("Elegir a quién vigilar", "Choose who to watch")}
      </p>
      <p className="text-xs text-muted-foreground">
        {mt(
          "Esta noche, ¿a quién no le quitas ojo? Mañana sabrás si picoteó.",
          "Tonight, who do you keep an eye on? At dawn you'll know if they skimmed.",
        )}
      </p>
      <Select
        value={picked ?? undefined}
        onValueChange={(v) => {
          setTarget(v);
          onChoose(v);
        }}
      >
        <SelectTrigger
          className="h-11 w-full border-intel/30"
          aria-label={mt("A quién vigilar", "Who to watch")}
        >
          <SelectValue placeholder={mt("Elegir jugador…", "Choose a player…")} />
        </SelectTrigger>
        <SelectContent>
          {watchables.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.nickname}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {current && (
        <p className="text-xs text-intel">
          {mt(
            `Vigilas a ${nickOf(room.players, current)}.`,
            `Watching ${nickOf(room.players, current)}.`,
          )}
        </p>
      )}
    </section>
  );
}

/** Una fila etiquetada "Campo: valor" del dossier (clave para que se sepa QUÉ es cada dato). */
function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground/80">{label}</dt>
      <dd className="font-mono text-sm text-foreground">{value}</dd>
    </div>
  );
}

/** Primera letra en mayúscula (las etiquetas del pack llegan en minúscula: "departamento", "planta"). */
function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function DossierList({ dossier }: { dossier: ReconDossierView }) {
  // Mapa id→nombre para resolver el "jefe" (managerId) a un nombre legible.
  const nameById = new Map(dossier.employees.map((e) => [e.id, e.name] as const));
  return (
    <ul className="flex flex-col gap-3">
      {dossier.employees.map((e) => {
        const manager = e.managerId ? nameById.get(e.managerId) : undefined;
        return (
          <li key={e.id} className="rounded-lg border border-border bg-card/70 px-4 py-3">
            <p className="mb-2 font-display text-base font-semibold">
              👤 {e.name} {e.lastName}
            </p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
              <Field label={cap(dossier.roleLabel)} value={e.department} />
              <Field label={cap(dossier.floorLabel)} value={String(e.floor)} />
              <Field label={mt("Entrada", "Clock-in")} value={e.entryTime} />
              <Field label={mt("Salida", "Clock-out")} value={e.exitTime} />
              <Field
                label={mt("Coche (modelo y color)", "Car (model & color)")}
                value={`${e.carModel} · ${e.carColor}`}
              />
              <Field label={mt("Matrícula", "Plate")} value={e.plate} />
              <Field label={mt("Clave", "Keycode")} value={e.clave} />
              <Field label={mt("Talla de uniforme", "Uniform size")} value={e.size} />
              <Field label={mt("Nivel de acceso", "Access level")} value={String(e.accessLevel)} />
              <Field
                label={mt("Antigüedad", "Seniority")}
                value={mt(`${e.seniority} años`, `${e.seniority} yrs`)}
              />
              {e.familiar && <Field label={cap(e.familiar.kind)} value={e.familiar.name} />}
              {manager && <Field label={mt("Jefe", "Manager")} value={manager} />}
            </dl>
          </li>
        );
      })}
    </ul>
  );
}

/** Cajón pull-up con El Plano, disponible durante el test. */
function PlanoDrawer({ dossier }: { dossier: ReconDossierView }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center justify-center gap-2 rounded-t-xl border border-border bg-card py-3 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
      >
        <ChevronUp className="h-4 w-4" aria-hidden />{" "}
        {mt("tirar para ver el Reconocimiento", "pull up for the Recon")}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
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
              <DossierList dossier={dossier} />
              <Button className="mt-4 w-full" variant="outline" onClick={() => setOpen(false)}>
                {mt("Cerrar", "Close")}
              </Button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
