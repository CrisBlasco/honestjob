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
import type { ReconDossierView, ReconQuestionView, RoomView } from "@repo/contract";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronUp, Eye } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { GameHud } from "./GameHud";
import { mt, nickOf } from "./gameCopy";

type LocalPhase = "study" | "test" | "submitting";

/**
 * S10 — El Plano (recon). Estudio del dossier → test de preguntas (10 s c/u, cronómetro cliente).
 * SEGURIDAD: el cliente NO recibe `correctIndex` → sin feedback de acierto/fallo; solo registra la
 * elección y avanza (el resultado se ve al amanecer). Al terminar (o al deadline interno) → submitRecon.
 */
export function Recon({
  room,
  onSubmit,
  onChooseWatch,
  submitting,
}: {
  room: RoomView;
  onSubmit: (answers: { questionId: string; optionIndex: number }[]) => void;
  onChooseWatch: (targetPlayerId: string) => void;
  submitting: boolean;
}) {
  const recon = room.self.recon;
  const [phase, setPhase] = useState<LocalPhase>("study");
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: string; optionIndex: number }[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [secs, setSecs] = useState(recon?.timerSeconds ?? 10);

  const perQuestionSeconds = recon?.timerSeconds ?? 10;
  const questions = recon?.questions ?? [];
  const q: ReconQuestionView | undefined = questions[idx];

  const finish = useCallback(
    (collected: { questionId: string; optionIndex: number }[]) => {
      setPhase("submitting");
      onSubmit(collected);
    },
    [onSubmit],
  );

  const advance = useCallback(
    (optionIndex: number) => {
      const current = questions[idx];
      if (!current) return;
      const next = [...answers, { questionId: current.id, optionIndex }];
      setTimeout(() => {
        setPicked(null);
        setSecs(perQuestionSeconds);
        if (idx + 1 >= questions.length) {
          setAnswers(next);
          finish(next);
        } else {
          setAnswers(next);
          setIdx((i) => i + 1);
        }
      }, 350);
    },
    [answers, idx, questions, perQuestionSeconds, finish],
  );

  // Cronómetro por pregunta (solo en test, antes de responder). Al agotarse → opción 0 (no respuesta).
  useEffect(() => {
    if (phase !== "test" || picked !== null) return;
    if (secs <= 0) {
      setPicked(0);
      advance(0);
      return;
    }
    const id = setTimeout(() => setSecs((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, picked, secs, advance]);

  // Si el jugador ya envió esta ronda (recarga, o otros aún responden): estado de espera.
  if (!recon || recon.submitted || phase === "submitting") {
    return (
      <Screen className="justify-center">
        <GameHud room={room} showRole />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <Check className="h-14 w-14 text-success" aria-hidden />
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-gold">
            {mt("Reconocimiento enviado", "Recon sent")}
          </h2>
          <p className="max-w-xs text-balance text-muted-foreground">
            {mt(
              "Tus respuestas están echadas. El resto, al amanecer.",
              "Your answers are in. The rest, at dawn.",
            )}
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

        <DossierList dossier={recon.dossier} />

        {room.self.isLookout && <WatchPicker room={room} onChoose={onChooseWatch} />}

        <Button size="lg" onClick={() => setPhase("test")}>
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

/** Selector del Vigía: a quién vigilar esta noche (jugadores vivos ≠ self). */
function WatchPicker({ room, onChoose }: { room: RoomView; onChoose: (id: string) => void }) {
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
