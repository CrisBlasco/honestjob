import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { CodeLockGuess } from "@repo/contract";
import {
  CODE_LOCK_CONFIG,
  type CodeLockConfig,
  type CodeLockPuzzle,
  codeLockHits,
  createRng,
  drawAlibi,
  generateCodeLock,
  isSolvedGuess,
  recordGuess,
  simulateLogicalPlayer,
  toCodeLockSelfView,
} from "@repo/rules";
import { RotateCcw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { CodeLock } from "../game/CodeLock";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

// PoC de La Combinación (sin pantalla viva todavía). El "servidor" es un ADAPTADOR LOCAL: guarda la
// combinación en memoria y corrige con `recordGuess` de @repo/rules. Al integrar, solo cambia este
// adaptador por `useGameAction` + `submitCodeLockGuess`; `<CodeLock>` se reutiliza tal cual.

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/** Bot "jugador lógico" (siempre prueba una combinación compatible) para simular la sala. */
function botGuesses(config: CodeLockConfig, seed: number): CodeLockGuess[] {
  const { puzzleByPlayer } = generateCodeLock({ config, players: [{ id: "bot" }], seed });
  return simulateLogicalPlayer(puzzleByPlayer.bot as CodeLockPuzzle, config, createRng(seed));
}

export function CodeLockPoc() {
  const [config, setConfig] = useState<CodeLockConfig>(CODE_LOCK_CONFIG);
  const [seed, setSeed] = useState(newSeed);
  const [history, setHistory] = useState<CodeLockGuess[]>([]);
  const [deadlineAt, setDeadlineAt] = useState(
    () => Date.now() + CODE_LOCK_CONFIG.timerSeconds * 1000,
  );
  const [expired, setExpired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revealCode, setRevealCode] = useState(false);

  // 🙈 La verdad vive SOLO en el adaptador (en el juego real, en el Durable Object).
  const puzzle = useMemo(
    () =>
      generateCodeLock({ config, players: [{ id: "me" }], seed }).puzzleByPlayer.me as {
        code: number[];
      },
    [config, seed],
  );
  const view = toCodeLockSelfView(history, config);
  const done = view.finished || expired;

  function restart(next: CodeLockConfig = config) {
    setConfig(next);
    setSeed(newSeed());
    setHistory([]);
    setExpired(false);
    setError(null);
    setRevealCode(false);
    setDeadlineAt(Date.now() + next.timerSeconds * 1000);
  }

  const onGuess = useCallback(
    (guess: number[]) => {
      try {
        setHistory((h) => recordGuess(puzzle, h, guess, config));
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [puzzle, config],
  );
  const onTimeout = useCallback(() => setExpired(true), []);

  return (
    <Screen>
      <MockTopBar title="PoC" steps="recon" context={{ minigame: "codeLock" }} />

      <CodeLock
        view={view}
        onGuess={onGuess}
        submitting={false}
        deadlineAt={deadlineAt}
        onTimeout={onTimeout}
      />
      {error && <p className="text-sm text-destructive">{error}</p>}

      {done && (
        <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border p-3 text-sm">
          <p className="font-mono text-xs uppercase text-muted-foreground">
            {mt("Lo que calcularía el juego", "What the game would compute")}
          </p>
          <p>
            {mt("Aciertos", "Hits")}: {view.result?.hits ?? 0}/{config.asked} ·{" "}
            {mt("Papeletas", "Tickets")}: {view.result?.tickets ?? 0}
            {expired && !view.finished && mt(" (tiempo agotado)", " (timed out)")}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setRevealCode(true)}>
            {revealCode ? puzzle.code.join("") : mt("Ver la combinación", "Show the code")}
          </Button>
        </div>
      )}

      <Button variant="outline" onClick={() => restart()}>
        <RotateCcw aria-hidden />
        {mt("Nueva partida", "New game")}
      </Button>

      <DialsPanel config={config} onApply={restart} />
      <RoomSimulation config={config} myTickets={done ? (view.result?.tickets ?? 0) : null} />
    </Screen>
  );
}

/** Diales editables de la PoC (al cambiarlos, empieza partida nueva). */
function DialsPanel({
  config,
  onApply,
}: { config: CodeLockConfig; onApply: (c: CodeLockConfig) => void }) {
  const [draft, setDraft] = useState(config);
  const num = (key: "length" | "symbols" | "maxGuesses" | "timerSeconds", label: string) => (
    <label className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <input
        type="number"
        className="w-20 rounded border border-input bg-background px-2 py-1 text-right font-mono"
        value={draft[key]}
        onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
      />
    </label>
  );
  const invalid = !draft.codeAllowsRepeats && draft.length > draft.symbols;
  return (
    <details className="rounded-lg border border-border p-3 text-sm">
      <summary className="cursor-pointer font-mono text-xs uppercase text-muted-foreground">
        {mt("Diales", "Dials")}
      </summary>
      <div className="mt-3 flex flex-col gap-2">
        {num("length", mt("Posiciones", "Positions"))}
        {num("symbols", mt("Símbolos", "Symbols"))}
        {num("maxGuesses", mt("Tope de intentos", "Max tries"))}
        {num("timerSeconds", mt("Reloj (s)", "Timer (s)"))}
        <label className="flex items-center justify-between gap-2">
          <span>{mt("Combinación con repetidos", "Code may repeat digits")}</span>
          <input
            type="checkbox"
            checked={draft.codeAllowsRepeats}
            onChange={(e) => setDraft({ ...draft, codeAllowsRepeats: e.target.checked })}
          />
        </label>
        <p className="text-xs text-muted-foreground">
          {mt("Tabla intentos → papeletas", "Tries → tickets table")}:{" "}
          {draft.scoreByGuesses
            .slice(1)
            .map((s, i) => `${i + 1}→${s}`)
            .join(" · ")}
        </p>
        <Button size="sm" disabled={invalid} onClick={() => onApply(draft)}>
          {mt("Aplicar y empezar", "Apply and start")}
        </Button>
      </div>
    </details>
  );
}

/** Simula una sala de bots "lógicos" + tú, y el sorteo ponderado de la coartada (`drawAlibi`). */
function RoomSimulation({
  config,
  myTickets,
}: { config: CodeLockConfig; myTickets: number | null }) {
  const [bots, setBots] = useState<Array<{ id: string; tries: number; tickets: number }> | null>(
    null,
  );

  function run() {
    const out = Array.from({ length: 7 }, (_, i) => {
      const h = botGuesses(config, newSeed());
      const solvedAt = h.findIndex(isSolvedGuess);
      return { id: `bot${i + 1}`, tries: solvedAt + 1, tickets: codeLockHits(h, config) };
    });
    setBots(out);
  }

  const tickets: Record<string, number> = Object.fromEntries(
    (bots ?? []).map((b) => [b.id, b.tickets]),
  );
  if (myTickets != null) tickets.tú = myTickets;
  const total = Object.values(tickets).reduce((a, b) => a + b, 0);
  const winner = bots ? drawAlibi(tickets, createRng(newSeed())) : null;

  return (
    <details className="rounded-lg border border-border p-3 text-sm">
      <summary className="cursor-pointer font-mono text-xs uppercase text-muted-foreground">
        {mt("Simular sala y sorteo de coartada", "Simulate room and alibi draw")}
      </summary>
      <div className="mt-3 flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          {mt(
            "7 bots que juegan perfecto (un humano tardará más) + tú si ya has terminado.",
            "7 bots playing perfectly (a human will take longer) + you if you've finished.",
          )}
        </p>
        <Button size="sm" variant="secondary" onClick={run}>
          {mt("Simular", "Simulate")}
        </Button>
        {bots && (
          <ul className="flex flex-col gap-1 font-mono text-xs">
            {Object.entries(tickets).map(([id, t]) => (
              <li key={id} className="flex justify-between">
                <span>
                  {id}
                  {id !== "tú" &&
                    ` · ${bots.find((b) => b.id === id)?.tries || "—"} ${mt("intentos", "tries")}`}
                </span>
                <span>
                  {t} 🎟 · {total ? Math.round((100 * t) / total) : 0}%
                </span>
              </li>
            ))}
            <li className="pt-1 text-primary">
              {mt("Coartada para", "Alibi goes to")}: {winner ?? mt("nadie", "nobody")}
            </li>
          </ul>
        )}
      </div>
    </details>
  );
}
