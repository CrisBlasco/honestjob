import { Button } from "@/components/ui/button";
import { ChevronLeft, HelpCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StepStrip } from "../game/GameHud";
import { StepSheet, type Viewer } from "../game/GuideSheet";
import type { StepContext } from "../game/phaseGuide";
import { MockChatButton } from "./ChatMock";
import { mt } from "./mock";

/** Paso de ventana que se está maquetando (para la tira de pasos). `undefined` = pantalla sin ventana. */
export type MockStep = "recon" | "vault" | "conclave" | "amanecer" | "reckoning";

/**
 * Barra superior de las maquetas: vuelve al índice y rotula la pantalla. Si se pasa `steps`, pinta debajo
 * la MISMA tira de pasos que el `GameHud` real (Preparación → Golpe → Delación / Resultado → Votación) con lo
 * que pasa al cierre — así las maquetas no se desincronizan del juego (regla en mockups/CLAUDE.md).
 */
export function MockTopBar({
  title,
  steps,
  viewer = { isVulture: false, isLookout: false },
  context,
  chatOpen,
  onChatOpenChange,
}: {
  title: string;
  steps?: MockStep;
  /** Opcional: la maqueta puede abrir el chat (como el ajuste real con su invitación). */
  chatOpen?: boolean;
  onChatOpenChange?: (open: boolean) => void;
  /** Rol de quien mira la maqueta: la ficha del paso cambia por rol (como en el juego). */
  viewer?: Viewer;
  context?: StepContext;
}) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate("/mockups")}>
          <ChevronLeft aria-hidden />
          {mt("Maquetas", "Mockups")}
        </Button>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border bg-card/70 px-3 py-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          {/* CHAT-01: el chat general es accesible desde la cabecera en TODA pantalla (drawer derecho). */}
          <MockChatButton open={chatOpen} onOpenChange={onChatOpenChange} />
        </div>
      </div>
      {steps && <MockWindowSteps current={steps} viewer={viewer} context={context} />}
    </div>
  );
}

/**
 * La tira de pasos REAL del `GameHud` (`StepStrip`), en un recuadro como la cabecera del juego: pasos en
 * llano, tocables (abren la ficha real del paso) y la línea «Al cierre». Montar el componente real la
 * mantiene en sync sola (regla en mockups/CLAUDE.md).
 */
/** Cierre de ejemplo (hoy a las 21:05) para que la línea «La noche termina a las…» se vea como en el juego. */
const MOCK_DEADLINE = new Date().setHours(21, 5, 0, 0);

function MockWindowSteps({
  current,
  viewer,
  context,
}: {
  current: MockStep;
  viewer: Viewer;
  context?: StepContext;
}) {
  const [open, setOpen] = useState<MockStep | null>(null);
  const isNight = current === "recon" || current === "vault" || current === "conclave";
  return (
    <div className="relative rounded-xl border border-border bg-card/95 px-3.5 py-2.5">
      {/* Espejo del «?» del HUD real: abre la ficha del paso actual según el rol (única ayuda). */}
      <button
        type="button"
        onClick={() => setOpen(current)}
        aria-label={mt("Qué hago ahora", "What do I do now")}
        className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
      >
        <HelpCircle className="h-4 w-4" aria-hidden />
      </button>
      <StepStrip
        phase={isNight ? "night" : "day"}
        current={current}
        deadline={MOCK_DEADLINE}
        onOpenStep={setOpen}
      />
      {open && (
        <StepSheet
          step={open}
          open
          onOpenChange={(o) => !o && setOpen(null)}
          viewer={viewer}
          context={context}
        />
      )}
    </div>
  );
}
