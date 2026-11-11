import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StepStrip } from "../game/GameHud";
import { StepSheet } from "../game/GuideSheet";
import { MockChatButton } from "./ChatMock";
import { mt } from "./mock";

/** Paso de ventana que se está maquetando (para la tira de pasos). `undefined` = pantalla sin ventana. */
export type MockStep = "recon" | "vault" | "conclave" | "amanecer" | "reckoning";

/**
 * Barra superior de las maquetas: vuelve al índice y rotula la pantalla. Si se pasa `steps`, pinta debajo
 * la MISMA tira de pasos que el `GameHud` real (Preparación → Golpe → Delación / Resultado → Votación) con lo
 * que pasa al cierre — así las maquetas no se desincronizan del juego (regla en mockups/CLAUDE.md).
 */
export function MockTopBar({ title, steps }: { title: string; steps?: MockStep }) {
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
          <MockChatButton />
        </div>
      </div>
      {steps && <MockWindowSteps current={steps} />}
    </div>
  );
}

/**
 * La tira de pasos REAL del `GameHud` (`StepStrip`), en un recuadro como la cabecera del juego: pasos en
 * llano, tocables (abren la ficha real del paso) y la línea «Al cierre». Montar el componente real la
 * mantiene en sync sola (regla en mockups/CLAUDE.md).
 */
function MockWindowSteps({ current }: { current: MockStep }) {
  const [open, setOpen] = useState<MockStep | null>(null);
  const isNight = current === "recon" || current === "vault" || current === "conclave";
  return (
    <div className="rounded-xl border border-border bg-card/95 px-3.5 py-2.5">
      <StepStrip
        phase={isNight ? "night" : "day"}
        current={current}
        deadline={null}
        onOpenStep={setOpen}
      />
      {open && (
        <StepSheet
          step={open}
          open
          onOpenChange={(o) => !o && setOpen(null)}
          viewer={{ isVulture: false, isLookout: false }}
        />
      )}
    </div>
  );
}
