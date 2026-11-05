import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MockChatButton } from "./ChatMock";
import { mt } from "./mock";

/** Paso de ventana que se está maquetando (para la tira de pasos). `undefined` = pantalla sin ventana. */
export type MockStep = "recon" | "vault" | "conclave" | "amanecer" | "reckoning";

/**
 * Barra superior de las maquetas: vuelve al índice y rotula la pantalla. Si se pasa `steps`, pinta debajo
 * la MISMA tira de pasos que el `GameHud` real (Plano ▸ Golpe ▸ Conclave / Amanecer ▸ Ajuste) con el reloj
 * de ventana explicado — así las maquetas no se desincronizan del juego (regla en mockups/CLAUDE.md).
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

const NIGHT_STEPS: { step: MockStep; label: string }[] = [
  { step: "recon", label: mt("Reconocimiento", "Recon") },
  { step: "vault", label: mt("Golpe", "Heist") },
  { step: "conclave", label: mt("Conclave", "Roost") },
];
const DAY_STEPS: { step: MockStep; label: string }[] = [
  { step: "amanecer", label: mt("Amanecer", "Dawn") },
  { step: "reckoning", label: mt("Ajuste", "Reckoning") },
];

/** Espejo del `WindowSteps` del `GameHud` real: aclara que el reloj cubre toda la ventana, no la pantalla. */
function MockWindowSteps({ current }: { current: MockStep }) {
  const isNight = current === "recon" || current === "vault" || current === "conclave";
  const steps = isNight ? NIGHT_STEPS : DAY_STEPS;
  const closeLabel = isNight
    ? mt("Cierre de la noche", "Night closes")
    : mt("Cierre del día", "Day closes");
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card/40 px-3 py-2">
      <ol className="flex items-center gap-1.5 font-mono text-xs" aria-label={closeLabel}>
        {steps.map((s, i) => (
          <li key={s.step} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground/50">▸</span>}
            <span
              className={cn(
                s.step === current ? "font-semibold text-primary" : "text-muted-foreground/70",
              )}
              aria-current={s.step === current ? "step" : undefined}
            >
              {s.label}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-[11px] leading-snug text-muted-foreground/70">
        {mt(
          `${closeLabel}: el reloj es solo el tope. Si actuáis todos, avanza sola.`,
          `${closeLabel}: the clock is just the deadline. If everyone acts, it advances on its own.`,
        )}
      </p>
    </div>
  );
}
