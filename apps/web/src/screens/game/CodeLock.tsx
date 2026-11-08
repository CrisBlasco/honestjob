import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CodeLockGuess, CodeLockMark, CodeLockSelfView } from "@repo/contract";
import { motion } from "framer-motion";
import { ArrowLeftRight, Check, Delete, KeyRound, Lock, LockOpen, Timer, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatCountdown, mt } from "./gameCopy";

/**
 * La Combinación (PoC de variante del recon): descifrar el código de la alarma tipo Mastermind.
 * SEGURIDAD: la pantalla NUNCA conoce la combinación; pinta la vista (`CodeLockSelfView`) y envía intentos
 * con `onGuess`. En el juego real `onGuess` será `submitCodeLockGuess` (useGameAction); en la PoC, un
 * adaptador local. El reloj es un DEADLINE absoluto (como `Recon`): al vencer, se llama a `onTimeout`.
 */
export function CodeLock({
  view,
  onGuess,
  submitting,
  deadlineAt,
  onTimeout,
}: {
  view: CodeLockSelfView;
  onGuess: (guess: number[]) => void;
  submitting: boolean;
  deadlineAt?: number | null;
  onTimeout?: () => void;
}) {
  const [draft, setDraft] = useState<number[]>([]);
  const [now, setNow] = useState(() => Date.now());

  const remaining = view.maxGuesses - view.history.length;
  const locked = view.finished || submitting;
  const countdown = formatCountdown(deadlineAt ?? null, now);
  const timedOut = deadlineAt != null && countdown == null;
  const knowledge = useMemo(() => knowledgeBySymbol(view.history), [view.history]);

  // Tick del reloj mientras se juega.
  useEffect(() => {
    if (deadlineAt == null || view.finished) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [deadlineAt, view.finished]);

  useEffect(() => {
    if (timedOut && !view.finished) onTimeout?.();
  }, [timedOut, view.finished, onTimeout]);

  function press(symbol: number) {
    if (locked || timedOut || draft.length >= view.length) return;
    setDraft([...draft, symbol]);
  }

  function submit() {
    if (draft.length !== view.length || locked || timedOut) return;
    onGuess(draft);
    setDraft([]);
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" aria-hidden />
          <h2 className="font-display text-xl font-bold uppercase tracking-tight text-gold">
            {mt("La Combinación", "The Combination")}
          </h2>
        </div>
      </header>

      <p className="text-balance text-sm text-muted-foreground">
        {mt(
          `Descifra el código de la alarma: ${view.length} dígitos del 0 al ${view.symbols - 1}${view.codeAllowsRepeats ? "" : " (la combinación no repite ninguno; tú sí puedes repetir para tantear)"}. Tienes ${view.timerSeconds} segundos o los sistemas de seguridad nos detectarán.`,
          `Crack the alarm code: ${view.length} digits from 0 to ${view.symbols - 1}${view.codeAllowsRepeats ? "" : " (the code has no repeats; you can repeat digits to probe)"}. You have ${view.timerSeconds} seconds before security picks us up.`,
        )}
      </p>

      <Legend />

      <ol className="flex flex-col gap-2" aria-label={mt("Intentos", "Tries")}>
        {view.history.map((h, i) => (
          <GuessRow key={`${i}-${h.guess.join("")}`} index={i + 1} guess={h} />
        ))}
      </ol>

      {view.finished ? (
        <ResultCard view={view} />
      ) : timedOut ? (
        <p className="text-center font-display text-lg uppercase text-destructive">
          {mt("Se acabó el tiempo", "Time's up")}
        </p>
      ) : (
        // El reloj va EN LA FILA de los botones ([reloj][Borrar][Probar]): siempre junto a donde se teclea,
        // sin bloques fijos que muevan el scroll (feedback de playtest 2026-11-08).
        <div className="flex flex-col gap-3" data-testid="codelock-input">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {mt(`Intento ${view.history.length + 1}`, `Try ${view.history.length + 1}`)}
            </span>
            <span>{mt(`Te quedan ${remaining}`, `${remaining} left`)}</span>
          </div>

          <div className="flex justify-center gap-2" aria-live="polite">
            {Array.from({ length: view.length }, (_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: posiciones fijas del código
              <Tile key={i} symbol={draft[i]} />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {keypadOrder(view.symbols).map((symbol, i, keys) => {
              // Teclado con memoria: tiñe cada dígito con lo mejor que ya sabes de él (no lo bloquea:
              // repetir o volver a probar un descartado sigue siendo legítimo para tantear).
              const mark = knowledge.get(symbol);
              return (
                <Button
                  key={symbol}
                  variant="secondary"
                  size="lg"
                  className={cn(
                    "h-14 border-2 border-transparent font-mono text-2xl",
                    mark && MARK_STYLE[mark].key,
                    // El 0 solo en la última fila → centrado, como en un teclado de alarma.
                    i === keys.length - 1 && keys.length % 3 === 1 && "col-start-2",
                  )}
                  disabled={locked || draft.length >= view.length}
                  onClick={() => press(symbol)}
                >
                  {symbol}
                </Button>
              );
            })}
          </div>

          <div className={cn("grid gap-2", deadlineAt != null ? "grid-cols-3" : "grid-cols-2")}>
            {deadlineAt != null && (
              <AlarmTimer
                remainingMs={Math.max(0, deadlineAt - now)}
                totalMs={view.timerSeconds * 1000}
                label={countdown ?? "0:00"}
              />
            )}
            <Button
              variant="outline"
              size="lg"
              className="px-2"
              disabled={locked || draft.length === 0}
              onClick={() => setDraft(draft.slice(0, -1))}
              aria-label={mt("Borrar", "Delete")}
            >
              <Delete aria-hidden />
              {mt("Borrar", "Delete")}
            </Button>
            <Button
              size="lg"
              className="px-2"
              disabled={locked || draft.length !== view.length}
              onClick={submit}
            >
              <Lock aria-hidden />
              {mt("Probar", "Try it")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Orden del teclado como uno de alarma: 1…N-1 y el 0 al final. Si el 0 queda solo en la última fila,
 * va centrado (como en un teclado 0–9).
 */
function keypadOrder(symbols: number): number[] {
  return [...Array.from({ length: symbols - 1 }, (_, i) => i + 1), 0];
}

/** Aspecto de cada marca: color + icono + texto (nunca solo color, por accesibilidad). */
const MARK_STYLE: Record<
  CodeLockMark,
  { tile: string; key: string; Icon: typeof Check; label: () => string }
> = {
  exact: {
    tile: "border-success bg-success/20 text-success",
    key: "border-success bg-success/20 text-success",
    Icon: Check,
    label: () => mt("bien colocado", "right place"),
  },
  present: {
    tile: "border-loot bg-loot/15 text-loot",
    key: "border-loot bg-loot/15 text-loot",
    Icon: ArrowLeftRight,
    label: () => mt("está, en otra posición", "in the code, wrong place"),
  },
  absent: {
    tile: "border-border bg-muted/40 text-muted-foreground",
    key: "opacity-40",
    Icon: X,
    label: () => mt("no está", "not in the code"),
  },
};

/** Lo mejor que se sabe de cada dígito tras el historial (exact > present > absent), para el teclado. */
function knowledgeBySymbol(history: readonly CodeLockGuess[]): Map<number, CodeLockMark> {
  const rank: Record<CodeLockMark, number> = { absent: 0, present: 1, exact: 2 };
  const out = new Map<number, CodeLockMark>();
  for (const h of history) {
    h.guess.forEach((symbol, i) => {
      const mark = h.marks[i] as CodeLockMark;
      const prev = out.get(symbol);
      if (prev == null || rank[mark] > rank[prev]) out.set(symbol, mark);
    });
  }
  return out;
}

/** Una casilla del código: el dígito con su marca (o vacía / en edición si no hay marca). */
function Tile({ symbol, mark }: { symbol?: number; mark?: CodeLockMark }) {
  const style = mark ? MARK_STYLE[mark] : null;
  return (
    <span
      className={cn(
        "relative flex h-14 w-12 items-center justify-center rounded-md border-2 font-mono text-2xl font-bold",
        style
          ? style.tile
          : symbol != null
            ? "border-primary bg-primary/10"
            : "border-border bg-card/60",
      )}
      aria-label={style && symbol != null ? `${symbol}: ${style.label()}` : undefined}
    >
      {symbol ?? ""}
      {style && <style.Icon className="absolute right-0.5 top-0.5 h-3 w-3" aria-hidden />}
    </span>
  );
}

/** Leyenda de las tres marcas. */
function Legend() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {(["exact", "present", "absent"] as const).map((mark) => {
        const { Icon, tile, label } = MARK_STYLE[mark];
        return (
          <li key={mark} className="flex items-center gap-1">
            <span className={cn("flex h-5 w-5 items-center justify-center rounded border", tile)}>
              <Icon className="h-3 w-3" aria-hidden />
            </span>
            {label()}
          </li>
        );
      })}
    </ul>
  );
}

/** Una fila del historial: una casilla por posición con su marca. */
function GuessRow({ index, guess }: { index: number; guess: CodeLockGuess }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center gap-2"
    >
      <span className="w-5 text-right font-mono text-xs text-muted-foreground">{index}</span>
      {guess.guess.map((symbol, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: posiciones fijas del código
        <Tile key={i} symbol={symbol} mark={guess.marks[i]} />
      ))}
      <span className="w-5" aria-hidden />
    </motion.li>
  );
}

/** Últimos segundos: el reloj pasa a alerta (rojo + pulso). */
const ALARM_WARNING_MS = 10_000;

/**
 * Cuenta atrás en la fila de los botones (misma altura): cifra grande + barra fina que se vacía. En los
 * últimos segundos se pone en rojo y late, para que la presión de «los sistemas de seguridad» se note.
 */
function AlarmTimer({
  remainingMs,
  totalMs,
  label,
}: { remainingMs: number; totalMs: number; label: string }) {
  const warning = remainingMs <= ALARM_WARNING_MS;
  const fraction = totalMs > 0 ? Math.min(1, remainingMs / totalMs) : 0;
  return (
    <div
      className={cn(
        "relative flex h-12 items-center justify-center gap-1 overflow-hidden rounded-md border-2",
        warning ? "animate-pulse border-destructive bg-destructive/10" : "border-border bg-card/70",
      )}
      role="timer"
      aria-label={mt(`Tiempo restante: ${label}`, `Time left: ${label}`)}
    >
      <Timer
        className={cn("h-5 w-5 shrink-0", warning ? "text-destructive" : "text-primary")}
        aria-hidden
      />
      <span
        className={cn(
          "font-mono text-2xl font-bold tabular-nums",
          warning ? "text-destructive" : "text-foreground",
        )}
      >
        {label}
      </span>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-muted" aria-hidden>
        <div
          className={cn(
            "h-full transition-[width] duration-200 ease-linear",
            warning ? "bg-destructive" : "bg-primary",
          )}
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
    </div>
  );
}

function ResultCard({ view }: { view: CodeLockSelfView }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-border bg-card/70 p-4 text-center">
      {view.solved ? (
        <LockOpen className="h-10 w-10 text-success" aria-hidden />
      ) : (
        <Lock className="h-10 w-10 text-destructive" aria-hidden />
      )}
      <p className="font-display text-lg font-bold uppercase">
        {view.solved
          ? mt(
              `Abierta en ${view.history.length} intentos`,
              `Cracked in ${view.history.length} tries`,
            )
          : mt("La alarma no cedió", "The alarm held")}
      </p>
      <p className="text-sm text-muted-foreground">
        {mt(
          `Cuenta como ${view.result?.hits ?? 0}/${view.result?.asked ?? 0} aciertos`,
          `Counts as ${view.result?.hits ?? 0}/${view.result?.asked ?? 0} hits`,
        )}
      </p>
    </div>
  );
}
