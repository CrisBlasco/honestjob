import { cn } from "@/lib/utils";
import type { GetawayInput, GetawayTrack } from "@repo/contract";
import {
  GETAWAY_COUNTDOWN_MS,
  type GetawayOutcome,
  distanceAt,
  laneAt,
  runGetaway,
} from "@repo/rules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { mt } from "./gameCopy";

/** Cuenta atrás antes de la salida (ms; dial de @repo/rules). El padre fija `startAt = ahora + COUNTDOWN`. */
export { GETAWAY_COUNTDOWN_MS };
/** Duración de la animación visual del cambio de carril (la simulación es instantánea). */
const LANE_ANIM_MS = 90;

type Phase = "countdown" | "running" | "done";

/**
 * La Huida (recon). Pinta la carrera en un canvas con la MISMA simulación que re-ejecuta el
 * servidor (`runGetaway` de @repo/rules): esta pantalla solo registra los toques (`{t, dir}`) y, al
 * terminar (choque o meta), los entrega con `onFinish`. No se puede pausar: el tiempo es el del reloj.
 * Si se remonta (recarga) con `initialInputs` y el mismo `startAt`, la carrera sigue donde va el reloj.
 */
export function Getaway({
  track,
  startAt,
  initialInputs = [],
  onSteer,
  onFinish,
  doneAction,
  now = Date.now,
}: {
  track: GetawayTrack;
  /** ms epoch de la salida (tras la cuenta atrás). */
  startAt: number;
  /** Toques ya hechos antes de remontar (recarga a mitad de carrera). */
  initialInputs?: readonly GetawayInput[];
  /** Tras cada toque, con todos los toques hasta ahora (para guardarlos). */
  onSteer?: (inputs: GetawayInput[]) => void;
  onFinish: (inputs: GetawayInput[], outcome: GetawayOutcome) => void;
  /** Lo que se pinta bajo el resultado (p. ej. "Continuar"). */
  doneAction?: ReactNode;
  now?: () => number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputsRef = useRef<GetawayInput[]>([...initialInputs]);
  const outcomeRef = useRef<GetawayOutcome>(runGetaway(track, initialInputs));
  const resumeLane = laneAt(track, initialInputs, Number.POSITIVE_INFINITY);
  const laneAnimRef = useRef({ from: resumeLane, to: resumeLane, at: 0 });
  const finishedRef = useRef(false);
  const [phase, setPhase] = useState<Phase>("countdown");
  const [countdown, setCountdown] = useState(Math.ceil(GETAWAY_COUNTDOWN_MS / 1000));
  const [passed, setPassed] = useState(0);
  const [outcome, setOutcome] = useState<GetawayOutcome | null>(null);

  const steer = useCallback(
    (dir: -1 | 1) => {
      if (finishedRef.current) return;
      const t = now() - startAt;
      if (t < 0) return; // durante la cuenta atrás no se mueve
      const inputs = inputsRef.current;
      const from = laneAt(track, inputs, Number.POSITIVE_INFINITY);
      inputs.push({ t, dir });
      const to = laneAt(track, inputs, Number.POSITIVE_INFINITY);
      laneAnimRef.current = { from, to, at: t };
      outcomeRef.current = runGetaway(track, inputs);
      onSteer?.([...inputs]);
      if (navigator.vibrate) navigator.vibrate(8);
    },
    [now, startAt, track, onSteer],
  );

  // Bucle de dibujo + fin de carrera. El estado React solo cambia en los saltos (control, fin).
  useEffect(() => {
    const colors = readColors();
    let frame = 0;
    const tick = () => {
      const t = now() - startAt;
      if (t < 0) {
        setCountdown(Math.ceil(-t / 1000));
      } else {
        setPhase((p) => (p === "countdown" ? "running" : p));
      }
      const result = outcomeRef.current;
      const clamped = Math.min(Math.max(0, t), result.endMs);
      const d = distanceAt(track, clamped);
      setPassed(track.checkpoints.filter((c) => c <= d).length);
      const anim = laneAnimRef.current;
      const k = Math.min(1, (clamped - anim.at) / LANE_ANIM_MS);
      const visualLane = anim.from + (anim.to - anim.from) * k;
      const crashed = result.crashedAtMs != null && t >= result.crashedAtMs;
      const canvas = canvasRef.current;
      if (canvas) drawScene(canvas, track, d, visualLane, crashed, colors);
      if (t >= result.endMs && !finishedRef.current) {
        finishedRef.current = true;
        if (crashed && navigator.vibrate) navigator.vibrate([60, 40, 120]);
        setOutcome(result);
        setPhase("done");
        onFinish([...inputsRef.current], result);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [now, startAt, track, onFinish]);

  // Teclado (escritorio): flechas izquierda/derecha.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") steer(-1);
      if (e.key === "ArrowRight") steer(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steer]);

  const total = track.checkpoints.length;

  return (
    <div className="flex flex-col gap-3">
      {/* Puntos de control */}
      <div className="flex items-center justify-between gap-3">
        <ol className="flex gap-1.5" aria-label={mt("Puntos de control", "Checkpoints")}>
          {track.checkpoints.map((c, i) => (
            <li
              key={c}
              className={cn(
                "h-3 w-7 rounded-full border",
                i < passed ? "border-primary bg-primary" : "border-border bg-card",
              )}
            />
          ))}
        </ol>
        <span
          className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
          aria-live="polite"
        >
          {mt(`Control ${passed}/${total}`, `Checkpoint ${passed}/${total}`)}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-background">
        <canvas
          ref={canvasRef}
          className="block aspect-[4/5] max-h-[58vh] w-full"
          aria-label={mt("Carretera de la huida", "Getaway road")}
          role="img"
        />
        {phase === "countdown" && (
          <div className="absolute inset-0 grid place-items-center bg-background/40">
            <span className="font-display text-7xl font-extrabold text-gold" aria-live="assertive">
              {countdown}
            </span>
          </div>
        )}
        {phase === "done" && outcome && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 px-6 text-center">
            <p className="font-display text-2xl font-extrabold uppercase tracking-wide text-foreground">
              {outcome.crashedAtMs == null
                ? mt("¡Ruta despejada!", "Route clear!")
                : mt("¡Te han cortado el paso!", "They cut you off!")}
            </p>
            <p className="text-muted-foreground">
              {mt(
                `Has pasado ${outcome.checkpoints} de ${total} controles.`,
                `You passed ${outcome.checkpoints} of ${total} checkpoints.`,
              )}
            </p>
            {doneAction}
          </div>
        )}
      </div>

      {/* Mandos: dos botones grandes. pointerdown para respuesta inmediata en móvil. */}
      <div className="grid grid-cols-2 gap-3">
        <SteerButton dir={-1} onSteer={steer} disabled={phase === "done"} />
        <SteerButton dir={1} onSteer={steer} disabled={phase === "done"} />
      </div>
    </div>
  );
}

function SteerButton({
  dir,
  onSteer,
  disabled,
}: {
  dir: -1 | 1;
  onSteer: (dir: -1 | 1) => void;
  disabled: boolean;
}) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={
        dir < 0 ? mt("Carril a la izquierda", "Lane left") : mt("Carril a la derecha", "Lane right")
      }
      onPointerDown={(e) => {
        e.preventDefault();
        onSteer(dir);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSteer(dir);
        }
      }}
      className="grid h-20 touch-manipulation select-none place-items-center rounded-2xl border border-primary/40 bg-card text-primary transition-colors active:bg-primary/20 disabled:opacity-40"
    >
      <Icon className="h-10 w-10" aria-hidden />
    </button>
  );
}

// ----------------------------------------------------------------------------
// Dibujo (canvas 2D, perspectiva falsa). Condiciones fijas en la v1: misma carretera y obstáculos.
// ----------------------------------------------------------------------------

interface Colors {
  sky: string;
  road: string;
  edge: string;
  lane: string;
  barrier: string;
  barrierStripe: string;
  car: string;
  checkpoint: string;
  crash: string;
}

function readColors(): Colors {
  const css = typeof window !== "undefined" ? getComputedStyle(document.documentElement) : null;
  const token = (name: string, fallback: string) => {
    const v = css?.getPropertyValue(name).trim();
    return v ? `hsl(${v})` : fallback;
  };
  return {
    sky: token("--background", "#101414"),
    road: token("--card", "#1a1d1d"),
    edge: token("--border", "#45504c"),
    lane: token("--muted-foreground", "#aab3ad"),
    barrier: token("--destructive", "#f08a7a"),
    barrierStripe: token("--foreground", "#efe8d8"),
    car: token("--primary", "#d9b56f"),
    checkpoint: token("--primary", "#d9b56f"),
    crash: token("--destructive", "#f08a7a"),
  };
}

function drawScene(
  canvas: HTMLCanvasElement,
  track: GetawayTrack,
  distance: number,
  visualLane: number,
  crashed: boolean,
  colors: Colors,
) {
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext("2d");
  } catch {
    ctx = null;
  }
  if (!ctx) return; // sin canvas (tests): la simulación sigue igual
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const horizon = h * 0.18;
  const carY = h * 0.86;
  const cx = w / 2;
  const view = track.viewDistance;
  // Proyección: z (distancia por delante) → factor 1 (coche) … 0 (horizonte).
  const focus = view * 0.2;
  const fView = 1 / (1 + view / focus);
  const depth = (z: number) => (1 / (1 + Math.max(0, z) / focus) - fView) / (1 - fView);
  const yAt = (f: number) => horizon + (carY - horizon) * f;
  const halfAt = (f: number) => w * (0.03 + 0.44 * f);
  const laneX = (lane: number, f: number) =>
    cx + ((lane + 0.5) / track.lanes - 0.5) * 2 * halfAt(f);

  ctx.fillStyle = colors.sky;
  ctx.fillRect(0, 0, w, h);

  // Carretera (trapecio hasta el borde inferior).
  const fBottom = (h - horizon) / (carY - horizon);
  ctx.fillStyle = colors.road;
  ctx.beginPath();
  ctx.moveTo(cx - halfAt(0), horizon);
  ctx.lineTo(cx + halfAt(0), horizon);
  ctx.lineTo(cx + halfAt(fBottom), h);
  ctx.lineTo(cx - halfAt(fBottom), h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = colors.edge;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rayas de los carriles: segmentos fijos en el mundo que "bajan" al avanzar.
  const dash = 6;
  const period = 14;
  ctx.fillStyle = colors.lane;
  ctx.globalAlpha = 0.55;
  for (let z = -(distance % period); z < view; z += period) {
    const f1 = depth(z);
    const f2 = depth(z + dash);
    for (let divider = 1; divider < track.lanes; divider++) {
      const offset = divider / track.lanes - 0.5;
      const x1 = cx + offset * 2 * halfAt(f1);
      const x2 = cx + offset * 2 * halfAt(f2);
      const width1 = Math.max(1, 3 * f1);
      const width2 = Math.max(1, 3 * f2);
      ctx.beginPath();
      ctx.moveTo(x1 - width1, yAt(f1));
      ctx.lineTo(x1 + width1, yAt(f1));
      ctx.lineTo(x2 + width2, yAt(f2));
      ctx.lineTo(x2 - width2, yAt(f2));
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Puntos de control (línea dorada de lado a lado).
  ctx.font = "bold 11px ui-monospace, monospace";
  ctx.textAlign = "center";
  for (const [i, at] of track.checkpoints.entries()) {
    const z = at - distance;
    if (z < -2 || z > view) continue;
    const f = depth(z);
    const y = yAt(f);
    ctx.fillStyle = colors.checkpoint;
    ctx.fillRect(cx - halfAt(f), y - Math.max(1, 4 * f), halfAt(f) * 2, Math.max(2, 8 * f));
    if (f > 0.15) ctx.fillText(mt(`CONTROL ${i + 1}`, `CHECKPOINT ${i + 1}`), cx, y - 10 * f - 4);
  }

  // Vallas: de la más lejana a la más cercana (las cercanas tapan a las lejanas).
  for (let i = track.rows.length - 1; i >= 0; i--) {
    const row = track.rows[i];
    if (!row) continue;
    const z = row.at - distance;
    if (z < -3 || z > view) continue;
    const f = depth(z);
    const laneWidth = (halfAt(f) * 2) / track.lanes;
    const bw = laneWidth * 0.8;
    const bh = Math.max(3, 36 * f);
    const y = yAt(f);
    for (const lane of row.blocked) {
      const x = laneX(lane, f) - bw / 2;
      ctx.fillStyle = colors.barrier;
      ctx.fillRect(x, y - bh, bw, bh);
      // Franjas de valla (blanco/rojo).
      ctx.fillStyle = colors.barrierStripe;
      const stripes = 4;
      for (let s = 0; s < stripes; s += 2) {
        ctx.fillRect(x + (bw / stripes) * s, y - bh * 0.7, bw / stripes, bh * 0.35);
      }
    }
  }

  // Coche (forma simple) en su carril.
  const carW = ((halfAt(1) * 2) / track.lanes) * 0.55;
  const carH = carW * 1.25;
  const carX = cx + ((visualLane + 0.5) / track.lanes - 0.5) * 2 * halfAt(1);
  ctx.fillStyle = crashed ? colors.crash : colors.car;
  roundRect(ctx, carX - carW / 2, carY - carH * 0.6, carW, carH, carW * 0.18);
  ctx.fillStyle = colors.sky;
  roundRect(ctx, carX - carW * 0.32, carY - carH * 0.42, carW * 0.64, carH * 0.28, carW * 0.08);

  if (crashed) {
    ctx.fillStyle = colors.crash;
    ctx.globalAlpha = 0.18;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}
