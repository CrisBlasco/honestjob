import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { GetawayInput } from "@repo/contract";
import {
  AVERAGE_DRIVER,
  GETAWAY_CONFIG,
  type GetawayConfig,
  type GetawayOutcome,
  createRng,
  generateGetawayTrack,
  runGetaway,
  simulateDriver,
} from "@repo/rules";
import { RotateCcw } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { GETAWAY_COUNTDOWN_MS, Getaway } from "../game/Getaway";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

// PoC de La Huida (sin pantalla viva todavía). El "servidor" es un ADAPTADOR LOCAL: genera la pista con
// @repo/rules y re-ejecuta `runGetaway` con los toques, igual que hará el Durable Object. Al integrar, solo
// cambia este adaptador por `useGameAction` + `startGetaway`/`finishGetaway`; `<Getaway>` se reutiliza tal cual.

const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function GetawayPoc() {
  const [config, setConfig] = useState<GetawayConfig>(GETAWAY_CONFIG);
  const [seed, setSeed] = useState(newSeed);
  const [startAt, setStartAt] = useState<number | null>(null);
  const [verified, setVerified] = useState<{ client: number; server: number } | null>(null);
  const track = useMemo(() => generateGetawayTrack(config, createRng(seed)), [config, seed]);

  function newRace(next: GetawayConfig = config) {
    setConfig(next);
    setSeed(newSeed());
    setStartAt(null);
    setVerified(null);
  }

  // "Servidor": vuelve a correr la carrera con los toques recibidos (nunca se fía del resultado del cliente).
  const onFinish = useCallback(
    (inputs: GetawayInput[], outcome: GetawayOutcome) =>
      setVerified({ client: outcome.checkpoints, server: runGetaway(track, inputs).checkpoints }),
    [track],
  );

  return (
    <Screen>
      <MockTopBar title="PoC" steps="recon" context={{ minigame: "getaway" }} />

      {startAt == null ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {mt("La Huida", "The Getaway")}
          </p>
          <h2 className="font-display text-2xl font-extrabold">
            {mt("Ensaya la ruta de escape", "Rehearse the escape route")}
          </h2>
          <p className="text-muted-foreground">
            {mt(
              "Antes del golpe hay que conocer la ruta de escape. Esquiva las vallas de la pasma con ◀ ▶ y pasa los 5 controles: cada uno que pases es un camino seguro para esta noche. Un choque y se acabó; aquí no se para.",
              "Before the job you need to know the escape route. Dodge the police barriers with ◀ ▶ and pass the 5 checkpoints: each one you pass is a safe road for tonight. One crash and it's over; there's no stopping here.",
            )}
          </p>
          <Button size="lg" onClick={() => setStartAt(Date.now() + GETAWAY_COUNTDOWN_MS)}>
            {mt("Arrancar", "Start the engine")}
          </Button>
        </div>
      ) : (
        <Getaway
          key={`${seed}-${startAt}`}
          track={track}
          startAt={startAt}
          onFinish={onFinish}
          doneAction={
            <Button onClick={() => newRace()}>
              <RotateCcw aria-hidden />
              {mt("Otra carrera", "Another run")}
            </Button>
          }
        />
      )}

      {verified && (
        <p className="rounded-lg border border-dashed border-border p-3 text-sm">
          {mt(
            "Controles (cliente / re-simulado en «servidor»)",
            "Checkpoints (client / re-simulated on «server»)",
          )}
          :{" "}
          <span className="font-mono">
            {verified.client} / {verified.server}
          </span>{" "}
          · {mt("Papeletas", "Tickets")}: {verified.server}
        </p>
      )}

      <p className="font-mono text-xs text-muted-foreground">
        {mt("Semilla", "Seed")} {seed} · {track.rows.length} {mt("filas", "rows")} ·{" "}
        {mt("tope", "top speed")}{" "}
        {mt(`a los ${config.rampSeconds} s`, `at ${config.rampSeconds} s`)}
      </p>

      <DialsPanel config={config} onApply={newRace} />
    </Screen>
  );
}

type NumericKey =
  | "minPreviewMs"
  | "startPreviewMs"
  | "rampSeconds"
  | "rowGapStartMs"
  | "rowGapEndMs"
  | "laneShiftMs"
  | "doubleBlockEnd";

/** Diales editables + simulación del conductor medio con esos diales (para calibrar jugando). */
function DialsPanel({
  config,
  onApply,
}: { config: GetawayConfig; onApply: (c: GetawayConfig) => void }) {
  const [draft, setDraft] = useState(config);
  const [stats, setStats] = useState<{ counts: number[]; mean: number } | null>(null);
  const num = (key: NumericKey, label: string, step = 1) => (
    <label className="flex items-center justify-between gap-2">
      <span>{label}</span>
      <input
        type="number"
        step={step}
        className="w-24 rounded border border-input bg-background px-2 py-1 text-right font-mono"
        value={draft[key]}
        onChange={(e) => setDraft({ ...draft, [key]: Number(e.target.value) })}
      />
    </label>
  );

  function simulate() {
    const counts = [0, 0, 0, 0, 0, 0];
    const trials = 300;
    for (let i = 0; i < trials; i++) {
      const seed = newSeed();
      const t = generateGetawayTrack(draft, createRng(seed));
      const reached = runGetaway(t, simulateDriver(t, AVERAGE_DRIVER, createRng(seed ^ 0x5eed)));
      counts[reached.checkpoints] = (counts[reached.checkpoints] ?? 0) + 1;
    }
    const mean = counts.reduce((sum, n, k) => sum + n * k, 0) / trials;
    setStats({ counts: counts.map((n) => Math.round((n / trials) * 100)), mean });
  }

  return (
    <details className="rounded-lg border border-border p-3 text-sm">
      <summary className="cursor-pointer font-mono text-xs uppercase text-muted-foreground">
        {mt("Diales", "Dials")}
      </summary>
      <div className="mt-3 flex flex-col gap-2">
        {num("startPreviewMs", mt("Aviso al salir (ms)", "Warning at start (ms)"), 100)}
        {num(
          "minPreviewMs",
          mt("Aviso mínimo = tope de velocidad (ms)", "Min warning = top speed (ms)"),
          100,
        )}
        {num("rampSeconds", mt("Segundos hasta el tope", "Seconds to top speed"))}
        {num("rowGapStartMs", mt("Hueco entre filas al salir (ms)", "Row gap at start (ms)"), 50)}
        {num(
          "rowGapEndMs",
          mt("Hueco entre filas en el tope (ms)", "Row gap at top speed (ms)"),
          50,
        )}
        {num(
          "laneShiftMs",
          mt("Extra por carril a cruzar (ms)", "Extra per lane to cross (ms)"),
          10,
        )}
        {num(
          "doubleBlockEnd",
          mt("Prob. 2 carriles cortados (tope)", "Prob. 2 lanes blocked (top)"),
          0.05,
        )}
        <div className="flex gap-2">
          <Button size="sm" onClick={() => onApply(draft)}>
            {mt("Aplicar y nueva carrera", "Apply and new run")}
          </Button>
          <Button size="sm" variant="outline" onClick={simulate}>
            {mt("Simular conductor medio", "Simulate average driver")}
          </Button>
        </div>
        {stats && (
          <p className="text-xs text-muted-foreground">
            {mt("Controles 0..5 (%)", "Checkpoints 0..5 (%)")}: {stats.counts.join(" · ")} ·{" "}
            {mt("media", "mean")} {stats.mean.toFixed(2)}
          </p>
        )}
      </div>
    </details>
  );
}
