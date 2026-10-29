import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { ClipboardList, Clock, Feather, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCountdown, mt } from "./gameCopy";

/** Nombre legible de la fase/paso actual (el "dónde estamos" del juego). */
function phaseLabel(room: RoomView): string {
  const { phase, step } = room;
  if (phase === "finished") return mt("Fin de partida", "Game over");
  if (phase === "roleAssignment") return mt("Repartiendo papeles", "Dealing roles");
  if (phase === "night") {
    switch (step) {
      case "reveal":
        return mt("Reparto de rol", "Role reveal");
      case "recon":
        return mt("El Plano", "The Blueprint");
      case "vault":
        return mt("La Bóveda", "The Vault");
      case "conclave":
        return mt("El Conclave", "The Roost");
      default:
        return mt("La noche", "Night");
    }
  }
  if (phase === "day") {
    switch (step) {
      case "amanecer":
        return mt("El amanecer", "Dawn");
      case "reckoning":
        return mt("Ajuste de cuentas", "The Reckoning");
      default:
        return mt("El día", "Day");
    }
  }
  return "";
}

/** Pasos de la ventana actual (en orden), para la tira "dónde estamos dentro de esta noche/día". */
function windowSteps(room: RoomView): { step: string; label: string }[] | null {
  if (room.phase === "night") {
    return [
      { step: "recon", label: mt("Plano", "Blueprint") },
      { step: "vault", label: mt("Golpe", "Heist") },
      { step: "conclave", label: mt("Conclave", "Roost") },
    ];
  }
  if (room.phase === "day") {
    return [
      { step: "amanecer", label: mt("Amanecer", "Dawn") },
      { step: "reckoning", label: mt("Ajuste", "Reckoning") },
    ];
  }
  return null;
}

/**
 * Tira de pasos bajo el HUD: aclara que el reloj cubre TODA la ventana (noche/día), no solo esta pantalla.
 * Resalta el paso actual y recuerda que el reloj es solo el tope (si actúan todos, avanza sola). No se
 * muestra en el gate de reveal (ahí no hay pasos que recorrer).
 */
function WindowSteps({ room }: { room: RoomView }) {
  const steps = windowSteps(room);
  if (!steps || !steps.some((s) => s.step === room.step)) return null;
  const closeLabel =
    room.phase === "night"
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
                s.step === room.step ? "font-semibold text-primary" : "text-muted-foreground/70",
              )}
              aria-current={s.step === room.step ? "step" : undefined}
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

/**
 * HUD común de las pantallas de juego: código de sala, ronda/fase, countdown, acceso al Tablón
 * y el rol propio (tras el reveal; no revisitable, vive aquí). Móvil-first, AA.
 * `showRole` solo se activa una vez pasado el gate de reveal.
 */
export function GameHud({
  room,
  showRole = false,
  showBoard = true,
}: {
  room: RoomView;
  showRole?: boolean;
  showBoard?: boolean;
}) {
  const navigate = useNavigate();
  const hasDeadline = room.deadline != null;
  const now = useNow(hasDeadline);
  const countdown = formatCountdown(room.deadline, now);

  const isVulture = room.self.role === "vulture";
  const roleName = isVulture
    ? mt("Buitre", "Vulture")
    : room.self.isLookout
      ? mt("Vigía", "Lookout")
      : mt("Honrado", "Loyal");

  return (
    <>
      <header className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card/70 px-3 py-2">
        <div className="flex min-w-0 flex-col">
          <span className="font-display text-sm uppercase tracking-[0.15em] text-primary">
            {phaseLabel(room)}
          </span>
          <span className="truncate font-mono text-xs text-muted-foreground">
            {room.round > 0 && `${mt("Ronda", "Round")} ${room.round} · `}
            {room.code}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {countdown && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-1 font-mono text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              <span className="tabular" aria-label={mt("Tiempo restante", "Time left")}>
                {countdown}
              </span>
            </span>
          )}

          {showRole && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs",
                isVulture
                  ? "border-stash/40 text-stash"
                  : room.self.isLookout
                    ? "border-intel/40 text-intel"
                    : "border-loyal/40 text-loyal",
              )}
              aria-label={mt(`Tu rol: ${roleName}`, `Your role: ${roleName}`)}
            >
              {isVulture ? (
                <Feather className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <Shield className="h-3.5 w-3.5" aria-hidden />
              )}
              {roleName}
            </span>
          )}

          {showBoard && (
            <button
              type="button"
              onClick={() => navigate(`/room/${room.code}/board`)}
              className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
              aria-label={mt("Ver el Tablón", "Open the Board")}
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden />
              {mt("Tablón", "Board")}
            </button>
          )}
        </div>
      </header>
      <WindowSteps room={room} />
    </>
  );
}
