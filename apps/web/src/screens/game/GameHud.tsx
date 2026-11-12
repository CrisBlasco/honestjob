import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import {
  ArrowRight,
  Check,
  ClipboardList,
  Clock,
  Eye,
  EyeOff,
  Feather,
  HelpCircle,
  Moon,
  Shield,
  Sun,
  Users,
} from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GeneralChatButton } from "./GeneralChatButton";
import { AutoIntroContext, GuideSheet, StepSheet } from "./GuideSheet";
import { formatCountdown, mt } from "./gameCopy";
import {
  DAY_STEPS,
  NIGHT_STEPS,
  type RoundStep,
  countdownToEnd,
  hasSeenStepIntro,
  isLearningGame,
  markStepIntroSeen,
  stepContextFor,
  stepLabel,
} from "./phaseGuide";

/** Nombre legible de la fase/paso actual (el "dónde estamos" del juego). */
function phaseLabel(room: RoomView): string {
  const { phase } = room;
  if (phase === "finished") return mt("Fin de partida", "Game over");
  if (phase === "roleAssignment") return mt("Repartiendo papeles", "Dealing roles");
  if (phase === "night") {
    // La noche es UNA ventana; el "dónde estás" se deriva del progreso propio (no de un paso global).
    switch (currentStep(room)) {
      case "vault":
        return mt("La Bóveda", "The Vault");
      case "conclave":
        return mt("El Conclave", "The Roost");
      default:
        return mt("Reconocimiento", "Recon");
    }
  }
  if (phase === "day") {
    if (!room.self.dawnAcked) return mt("El amanecer", "Dawn");
    if (room.self.reckoningToday) return mt("Ajuste de cuentas", "The Reckoning");
    return mt("El día", "Day");
  }
  return "";
}

/**
 * Paso EFECTIVO para resaltar en la tira, derivado por JUGADOR (una ventana por fase):
 * - noche: preparación → golpe → (buitre) delación, según lo que ya ha hecho. El honrado, tras la
 *   preparación, se queda en el golpe (no participa en la delación).
 * - día: resultado (amanecer) → votación, según si ya reconoció.
 */
export function currentStep(room: RoomView): RoundStep | null {
  if (room.phase === "night") {
    const { recon, codeLock, getaway, vault } = room.self;
    const prepPending =
      (recon && !recon.submitted) ||
      (codeLock && !codeLock.finished) ||
      (getaway && !getaway.finished);
    if (prepPending) return "recon";
    if (vault) return vault.cut == null ? "vault" : "conclave";
    return recon || codeLock || getaway ? "vault" : "recon";
  }
  if (room.phase === "day") return room.self.dawnAcked ? "reckoning" : "amanecer";
  return null;
}

/** Hora local de cierre de la ventana ("21:00"), o `null` sin reloj. */
function closeClock(deadline: number | null): string | null {
  if (deadline == null) return null;
  try {
    // 24 h en ES; en EN, formato británico (también 24 h) para no mezclar «AM» con el texto.
    return new Intl.DateTimeFormat(mt("es-ES", "en-GB"), {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(deadline));
  } catch {
    return null;
  }
}

/**
 * Tira de pasos DENTRO de la cabecera fija (feedback de playtest 2026-11-11: fuera de ella se perdía al hacer
 * scroll, era pequeña y nadie explicaba qué era cada paso). Pasos en llano y tocables (→ ficha del paso), y
 * una línea con lo que pasará al cierre de la ventana.
 */
export function StepStrip({
  phase,
  current,
  deadline,
  onOpenStep,
}: {
  phase: RoomView["phase"];
  current: RoundStep | null;
  deadline: number | null;
  onOpenStep: (s: RoundStep) => void;
}) {
  if (phase !== "night" && phase !== "day") return null;
  const night = phase === "night";
  const steps = night ? NIGHT_STEPS : DAY_STEPS;
  const clock = closeClock(deadline);
  const WindowIcon = night ? Moon : Sun;
  const NextIcon = night ? Sun : Moon;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2">
      <ol
        className="flex flex-wrap items-center gap-1"
        aria-label={
          night ? mt("Pasos de la noche", "Night steps") : mt("Pasos del día", "Day steps")
        }
      >
        <li aria-hidden>
          <WindowIcon className={cn("h-4 w-4", night ? "text-intel" : "text-primary")} />
        </li>
        {steps.map((s, i) => {
          const isCurrent = s === current;
          const done = current != null && steps.indexOf(current) > i;
          // La delación es cosa SOLO de los buitres: va en su color (y con su pluma, no solo color) para
          // todos. No filtra nada: que los buitres delatan de noche es una regla pública.
          const vultureOnly = s === "conclave";
          return (
            <li key={s} className="flex items-center gap-1">
              {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground/60" aria-hidden />}
              <button
                type="button"
                onClick={() => onOpenStep(s)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={mt(`${stepLabel(s)}: qué es`, `${stepLabel(s)}: what it is`)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-sm",
                  isCurrent
                    ? vultureOnly
                      ? "border-stash/60 bg-stash/15 font-semibold text-stash"
                      : "border-primary/60 bg-primary/15 font-semibold text-primary"
                    : done
                      ? "border-transparent text-muted-foreground line-through decoration-muted-foreground/40"
                      : vultureOnly
                        ? "border-stash/40 bg-stash/5 text-stash/90 hover:text-stash"
                        : "border-border/70 text-muted-foreground hover:text-foreground",
                )}
              >
                {done && <Check className="h-3.5 w-3.5" aria-hidden />}
                {vultureOnly && !done && <Feather className="h-3.5 w-3.5" aria-hidden />}
                {stepLabel(s)}
              </button>
            </li>
          );
        })}
        <li className="flex items-center gap-1 pl-0.5 text-muted-foreground/60" aria-hidden>
          <ArrowRight className="h-3 w-3" />
          <NextIcon className="h-3.5 w-3.5" />
        </li>
      </ol>
      {/* Cuándo acaba la ventana, en una línea (feedback 2026-11-12: «Al cierre: …» era largo). Qué pasa al
          cierre está en la ficha de cada paso. */}
      {clock && (
        <p className="text-xs leading-snug text-muted-foreground">
          {night
            ? mt(
                `La noche termina a las ${clock}, o antes si todos actúan.`,
                `The night ends at ${clock}, or sooner if everyone acts.`,
              )
            : mt(
                `El día termina a las ${clock}, o antes si todos actúan.`,
                `The day ends at ${clock}, or sooner if everyone acts.`,
              )}
        </p>
      )}
    </div>
  );
}

/** Cuánto se ve el rol tras pulsar el chip, antes de ocultarse solo. */
export const ROLE_REVEAL_MS = 4_000;

/**
 * Chip del rol propio, OCULTO por defecto (asteriscos + color neutro: el color del bando también lo
 * delataría) para que nadie lo lea mirando tu móvil. Pulsar lo revela unos segundos; pulsar otra vez,
 * o esperar `ROLE_REVEAL_MS`, lo vuelve a ocultar.
 */
function RoleChip({ room }: { room: RoomView }) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!revealed) return;
    const id = setTimeout(() => setRevealed(false), ROLE_REVEAL_MS);
    return () => clearTimeout(id);
  }, [revealed]);

  const isVulture = room.self.role === "vulture";
  const isLookout = !isVulture && room.self.isLookout;
  const roleName = isVulture
    ? mt("Buitre", "Vulture")
    : isLookout
      ? mt("Vigía", "Lookout")
      : mt("Honrado", "Loyal");
  const RoleIcon = isVulture ? Feather : isLookout ? Eye : Shield;
  // REVEAL-05: el buitre recuerda con quién vuela al destapar su rol (solo buitres reciben `allyIds`).
  const allies = isVulture
    ? (room.vulture?.allyIds ?? []).map(
        (id) => room.players.find((p) => p.id === id)?.nickname ?? id,
      )
    : [];
  const alliesText =
    allies.length > 0 ? mt(` · con ${allies.join(", ")}`, ` · with ${allies.join(", ")}`) : "";
  // Revelado: chip RELLENO (no solo borde) para que cada bando se distinga de un vistazo.
  const roleChip = isVulture
    ? "border-stash/50 bg-stash/15 text-stash"
    : isLookout
      ? "border-intel/50 bg-intel/15 text-intel"
      : "border-loyal/50 bg-loyal/15 text-loyal";

  return (
    <button
      type="button"
      onClick={() => setRevealed((r) => !r)}
      aria-pressed={revealed}
      aria-label={
        revealed
          ? mt(
              `Tu rol: ${roleName}${alliesText}. Pulsa para ocultarlo`,
              `Your role: ${roleName}${alliesText}. Tap to hide it`,
            )
          : mt("Rol oculto. Pulsa para verlo", "Role hidden. Tap to see it")
      }
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold sm:px-2.5 sm:py-1 sm:text-sm",
        revealed ? roleChip : "border-border bg-muted/50 text-muted-foreground",
      )}
    >
      {revealed ? (
        <>
          <RoleIcon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden />
          {roleName}
          {alliesText && (
            <span className="max-w-[9rem] truncate font-normal sm:max-w-[14rem]">{alliesText}</span>
          )}
        </>
      ) : (
        <>
          <EyeOff className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
          <span className="font-mono tracking-widest" aria-hidden>
            ******
          </span>
        </>
      )}
    </button>
  );
}

/**
 * HUD común de las pantallas de juego, FIJO arriba: fase, ronda, marcador («Quedáis N · se acaba al quedar
 * 2»), reloj, rol propio, chat, Tablón, guía («?») y la tira de pasos de la ventana. Móvil-first, AA.
 * `showRole` solo se activa una vez pasado el gate de reveal. El rol va OCULTO hasta pulsarlo (ver `RoleChip`).
 * En las primeras partidas (`isLearningGame`), la primera vez que el jugador llega a cada paso se abre su
 * ficha como tarjeta de entrada a fase (diseno/Explicar-El-Juego.md §5.2).
 */
export function GameHud({
  room,
  showRole = false,
  showBoard = true,
  chatOpen,
  onChatOpenChange,
}: {
  room: RoomView;
  showRole?: boolean;
  showBoard?: boolean;
  /** Opcional: controla el panel del chat general desde la pantalla (ajuste de cuentas). */
  chatOpen?: boolean;
  onChatOpenChange?: (open: boolean) => void;
}) {
  const autoIntro = useContext(AutoIntroContext);
  const navigate = useNavigate();
  const hasDeadline = room.deadline != null;
  const now = useNow(hasDeadline);
  const countdown = formatCountdown(room.deadline, now);
  const [guideOpen, setGuideOpen] = useState(false);
  const [openStep, setOpenStep] = useState<{ step: RoundStep; intro: boolean } | null>(null);

  const lowTime = countdown != null && /^0:[0-5]?\d$/.test(countdown); // <1 min restante
  const inRound = room.phase === "night" || room.phase === "day";
  const alive = room.players.find((p) => p.id === room.self.id)?.status === "alive";
  const step = currentStep(room);
  const viewer = { isVulture: room.self.role === "vulture", isLookout: room.self.isLookout };

  // Tarjeta de entrada a fase: la 1.ª vez en cada paso, solo vivos y solo en las primeras partidas.
  useEffect(() => {
    if (!autoIntro || !showRole || !alive || !step) return;
    if (hasSeenStepIntro(room.code, step) || !isLearningGame(room.code)) return;
    setOpenStep({ step, intro: true });
  }, [autoIntro, showRole, alive, step, room.code]);

  function closeStep(open: boolean) {
    if (open) return;
    if (openStep?.intro) markStepIntroSeen(room.code, openStep.step);
    setOpenStep(null);
  }

  return (
    <>
      {/* Fija arriba al hacer scroll: fase, reloj, rol, accesos y PASOS siempre a mano (los pasos iban fuera
          de la cabecera y se perdían al hacer scroll — playtest 2026-11-11). Fondo casi opaco + blur. */}
      <header className="sticky top-2 z-30 flex flex-col gap-2 rounded-xl border border-border bg-card/95 px-3.5 py-2.5 shadow-sm backdrop-blur">
        {/* Fila 1: identidad de fase + marcador del objetivo. */}
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-display text-[15px] font-semibold uppercase leading-tight tracking-[0.12em] text-primary sm:text-base">
            {phaseLabel(room)}
          </span>
          <span className="truncate font-mono text-xs text-muted-foreground">
            {room.round > 0 && `${mt("Ronda", "Round")} ${room.round} · `}
            {room.code}
          </span>
          {inRound && (
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex w-fit items-center gap-1 text-xs text-foreground/90 underline decoration-dotted underline-offset-4 hover:text-primary"
              aria-label={mt(
                `${countdownToEnd(room)}. Ver cómo se gana`,
                `${countdownToEnd(room)}. See how to win`,
              )}
            >
              <Users className="h-3.5 w-3.5 text-loyal" aria-hidden />
              {countdownToEnd(room)}
            </button>
          )}
        </div>

        {/* Fila 2: chips (reloj, rol) + accesos (guía, chat, Tablón) empujados a la derecha. */}
        <div className="flex flex-wrap items-center gap-1.5">
          {countdown && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-xs font-semibold tabular sm:px-2.5 sm:py-1 sm:text-sm",
                lowTime
                  ? "border-destructive/50 bg-destructive/15 text-destructive motion-safe:animate-pulse"
                  : "border-border bg-muted/50 text-foreground",
              )}
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
              <span aria-label={mt("Tiempo restante", "Time left")}>{countdown}</span>
            </span>
          )}

          {showRole && <RoleChip room={room} />}

          <span className="ml-auto flex items-center gap-1.5">
            {/* La ÚNICA ayuda contextual: la ficha del paso actual según tu rol (y desde ella, la guía). */}
            <button
              type="button"
              onClick={() =>
                step && inRound ? setOpenStep({ step, intro: false }) : setGuideOpen(true)
              }
              aria-label={mt("Qué hago ahora", "What do I do now")}
              className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <HelpCircle className="h-4 w-4" aria-hidden />
            </button>
            {/* CHAT-01: el chat general, accesible en TODA pantalla de juego (drawer desde la derecha). */}
            <GeneralChatButton room={room} open={chatOpen} onOpenChange={onChatOpenChange} />
          </span>

          {showBoard && (
            <button
              type="button"
              onClick={() => navigate(`/room/${room.code}/board`)}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
              aria-label={mt("Ver el Tablón", "Open the Board")}
            >
              <ClipboardList className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
              {mt("Tablón", "Board")}
            </button>
          )}
        </div>

        {showRole && (
          <StepStrip
            phase={room.phase}
            current={step}
            deadline={room.deadline}
            onOpenStep={(s) => setOpenStep({ step: s, intro: false })}
          />
        )}
      </header>

      <GuideSheet
        open={guideOpen}
        onOpenChange={setGuideOpen}
        viewer={showRole ? viewer : undefined}
        current={step}
      />
      {openStep && (
        <StepSheet
          step={openStep.step}
          open
          onOpenChange={closeStep}
          viewer={viewer}
          context={stepContextFor(room)}
          intro={openStep.intro}
          onOpenGuide={() => {
            closeStep(false);
            setGuideOpen(true);
          }}
        />
      )}
    </>
  );
}
