import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { slug } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArrowRight, Feather, MessageSquare, Moon, Sun } from "lucide-react";
import { type ReactNode, createContext } from "react";
import { mt } from "./gameCopy";
import {
  DAY_STEPS,
  NIGHT_STEPS,
  type RoundStep,
  type StepContext,
  chatTip,
  fallWays,
  gameInThreeLines,
  lookoutNote,
  spotVultureClues,
  spotVultureIntro,
  stepGuide,
  stepHeistName,
  stepLabel,
  werewolfBridge,
  winConditions,
  windowCloseText,
  windowRules,
} from "./phaseGuide";

/**
 * Si el HUD abre solo la tarjeta de entrada a fase en las primeras partidas. Las maquetas lo apagan
 * (`<AutoIntroContext.Provider value={false}>`) para no gastar las partidas de aprendizaje del dispositivo.
 */
export const AutoIntroContext = createContext(true);

/** Quién mira (para los textos por rol). Sin rol (guía genérica) → se enseñan las dos variantes. */
export interface Viewer {
  isVulture: boolean;
  isLookout: boolean;
}

function stepWindow(step: RoundStep): "night" | "day" {
  return NIGHT_STEPS.includes(step) ? "night" : "day";
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-display text-sm font-semibold uppercase tracking-[0.14em] text-primary">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Tira de la ronda: 🌙 Preparación → Golpe → Delación · ☀️ Resultado → Votación. */
export function RoundStrip({ current }: { current?: RoundStep | null }) {
  const row = (steps: RoundStep[], icon: ReactNode) => (
    <li className="flex flex-wrap items-center gap-1.5">
      {icon}
      {steps.map((s, i) => (
        <span key={s} className="flex items-center gap-1.5">
          {i > 0 && <ArrowRight className="h-3 w-3 text-muted-foreground/60" aria-hidden />}
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5",
              s === "conclave"
                ? cn("text-stash", s === current && "bg-stash/15 font-semibold")
                : s === current
                  ? "bg-primary/15 font-semibold text-primary"
                  : "text-foreground",
            )}
          >
            {s === "conclave" && <Feather className="h-3.5 w-3.5" aria-hidden />}
            {stepLabel(s)}
          </span>
        </span>
      ))}
    </li>
  );
  return (
    <ol className="flex flex-col gap-1.5 text-sm">
      {row(NIGHT_STEPS, <Moon className="h-4 w-4 text-intel" aria-label={mt("Noche", "Night")} />)}
      {row(DAY_STEPS, <Sun className="h-4 w-4 text-primary" aria-label={mt("Día", "Day")} />)}
    </ol>
  );
}

/** Ficha de UN paso: qué pasa, qué haces tú y qué pasa al cierre. */
export function StepCard({
  step,
  viewer,
  context,
}: {
  step: RoundStep;
  viewer: Viewer;
  context?: StepContext;
}) {
  const g = stepGuide(step, viewer, context);
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="text-foreground">{g.what}</p>
      <p>
        <span className="font-semibold text-foreground">{mt("Tú: ", "You: ")}</span>
        <span className="text-muted-foreground">{g.you}</span>
      </p>
      <p className="rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-muted-foreground">
        <span className="font-semibold text-foreground">
          {stepWindow(step) === "night"
            ? mt("Al cerrar la noche: ", "When the night closes: ")
            : mt("Al cerrar el día: ", "When the day closes: ")}
        </span>
        {windowCloseText(stepWindow(step))}
      </p>
    </div>
  );
}

/**
 * La guía CORTA (secciones 1–5 de `diseno/Explicar-El-Juego.md §4`): qué es, cómo se gana, las fases,
 * cómo se cae y cómo se descubre a un buitre (+ usar el chat). Con `viewer` muestra "lo que haces tú" de tu rol; sin él (fuera de partida), las dos variantes.
 */
export function GuideContent({ viewer, current }: { viewer?: Viewer; current?: RoundStep | null }) {
  return (
    <div className="flex flex-col gap-6">
      <Section title={mt("1 · Qué es", "1 · What it is")}>
        <p className="text-sm text-foreground">{gameInThreeLines()}</p>
        <p className="text-sm italic text-muted-foreground">{werewolfBridge()}</p>
      </Section>

      <Section title={mt("2 · Cómo se gana", "2 · How to win")}>
        <ul className="flex flex-col gap-3">
          {winConditions().map((w) => (
            <li key={w.side} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
              <p className="font-semibold text-foreground">{w.side}</p>
              <p className="text-foreground">
                <span className="text-muted-foreground">{mt("Ganan si: ", "Win if: ")}</span>
                {w.winsIf}
              </p>
              <p className="mt-1 text-muted-foreground">{w.gets}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={mt("3 · Las fases", "3 · The phases")}>
        <RoundStrip current={current} />
        <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
          {windowRules().map((r) => (
            <li key={r}>· {r}</li>
          ))}
          <li>· {lookoutNote()}</li>
        </ul>
        <ul className="flex flex-col gap-3">
          {[...NIGHT_STEPS, ...DAY_STEPS].map((s) => (
            <li key={s} className="flex flex-col gap-1">
              <p className="text-sm font-semibold text-foreground">
                {stepLabel(s)}{" "}
                <span className="font-normal text-muted-foreground">({stepHeistName(s)})</span>
              </p>
              <p className="text-sm text-foreground">
                {stepGuide(s, { isVulture: false, isLookout: false }).what}
              </p>
              {viewer ? (
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{mt("Tú: ", "You: ")}</span>
                  {stepGuide(s, viewer).you}
                </p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-loyal">{mt("Honrado: ", "Loyal: ")}</span>
                    {stepGuide(s, { isVulture: false, isLookout: false }).you}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-stash">{mt("Buitre: ", "Vulture: ")}</span>
                    {stepGuide(s, { isVulture: true, isLookout: false }).you}
                  </p>
                </>
              )}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">
            {mt("Al cerrar la noche: ", "When the night closes: ")}
          </span>
          {windowCloseText("night")}
        </p>
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">
            {mt("Al cerrar el día: ", "When the day closes: ")}
          </span>
          {windowCloseText("day")}
        </p>
      </Section>

      <Section title={mt("4 · Cómo se cae", "4 · How you fall")}>
        <ul className="flex flex-col gap-3">
          {fallWays().map((w) => (
            <li key={w.cause} className="rounded-lg border border-border bg-card/60 p-3 text-sm">
              <p className="font-semibold text-foreground">
                {w.name} <span className="font-normal text-muted-foreground">· {w.when}</span>
              </p>
              <p className="text-foreground">{w.who}</p>
              <p className="text-muted-foreground">{w.avoid}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          {mt(
            "Toda caída revela el bando de quien cae. Si caes, sigues mirando: el honrado caído cobra si ganan los honrados; el buitre caído se queda su alijo, pero no el botín.",
            "Every fall reveals the fallen player's side. If you fall, you keep watching: a fallen loyal player gets paid if the loyal side wins; a fallen vulture keeps their stash, but not the haul.",
          )}
        </p>
      </Section>

      <Section title={mt("5 · Cómo se descubre a un buitre", "5 · How to find a vulture")}>
        <p className="text-sm text-foreground">{spotVultureIntro()}</p>
        <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          {spotVultureClues().map((c) => (
            <li key={c}>· {c}</li>
          ))}
        </ul>
        <p className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm text-foreground">
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
          {chatTip()}
        </p>
      </Section>

      <a
        href={slug("howToPlay")}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {mt(
          "Guía completa: todas las mecánicas a fondo →",
          "Full guide: every mechanic in depth →",
        )}
      </a>
    </div>
  );
}

/** Hoja con la guía corta (botón «?» del HUD). */
export function GuideSheet({
  open,
  onOpenChange,
  viewer,
  current,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewer?: Viewer;
  current?: RoundStep | null;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{mt("Cómo se juega", "How to play")}</SheetTitle>
          <SheetDescription>
            {mt("Lo imprescindible, en dos minutos.", "The essentials, in two minutes.")}
          </SheetDescription>
        </SheetHeader>
        <div className="mx-auto mt-2 w-full max-w-md">
          <GuideContent viewer={viewer} current={current} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/**
 * Ficha de un paso en una hoja: la ÚNICA ayuda contextual (decisión 2026-11-12). Se abre con el «?» del HUD
 * (paso actual), al tocar un paso, o sola la PRIMERA vez que llegas a él en tus primeras partidas (`intro`).
 * Distingue rol y situación; desde ella se llega a la guía general.
 */
export function StepSheet({
  step,
  open,
  onOpenChange,
  viewer,
  context,
  intro = false,
  onOpenGuide,
}: {
  step: RoundStep;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewer: Viewer;
  /** Situación concreta (minijuego de la noche, buitre solo/reclutar) para afinar la ficha. */
  context?: StepContext;
  intro?: boolean;
  onOpenGuide?: () => void;
}) {
  const night = stepWindow(step) === "night";
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto">
        <div className="mx-auto flex w-full max-w-md flex-col gap-4">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 font-display uppercase tracking-[0.12em]">
              {night ? (
                <Moon className="h-5 w-5 text-intel" aria-hidden />
              ) : (
                <Sun className="h-5 w-5 text-primary" aria-hidden />
              )}
              {stepLabel(step)}
            </SheetTitle>
            <SheetDescription>{stepHeistName(step)}</SheetDescription>
          </SheetHeader>
          <RoundStrip current={step} />
          <StepCard step={step} viewer={viewer} context={context} />
          {intro && (
            <p className="text-xs text-muted-foreground">
              {mt(
                "Puedes volver a verlo cuando quieras con el «?» de la barra de arriba.",
                "You can see this again any time with the «?» in the top bar.",
              )}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {mt("Ver la guía completa", "See the full guide")}
              </button>
            )}
            <Button className="ml-auto" onClick={() => onOpenChange(false)}>
              {intro ? mt("Entendido", "Got it") : mt("Cerrar", "Close")}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
