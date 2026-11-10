import { useNow } from "@/hooks/useNow";
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { ClipboardList, Clock, Eye, EyeOff, Feather, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GeneralChatButton } from "./GeneralChatButton";
import { formatCountdown, mt } from "./gameCopy";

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
 * - noche: recon → (buitre) bóveda → conclave, según lo que ya ha hecho; honrado se queda en recon.
 * - día: amanecer → ajuste, según si ya reconoció.
 */
function currentStep(room: RoomView): string {
  if (room.phase === "night") {
    if (room.self.recon && !room.self.recon.submitted) return "recon";
    if (room.self.vault) return room.self.vault.cut == null ? "vault" : "conclave";
    return "recon";
  }
  if (room.phase === "day") return room.self.dawnAcked ? "reckoning" : "amanecer";
  return room.step ?? "";
}

/** Pasos de la ventana actual (en orden), para la tira "dónde estamos dentro de esta noche/día". */
function windowSteps(room: RoomView): { step: string; label: string }[] | null {
  if (room.phase === "night") {
    return [
      { step: "recon", label: mt("Reconocimiento", "Recon") },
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
  const current = currentStep(room);
  if (!steps || !steps.some((s) => s.step === current)) return null;
  const closeLabel =
    room.phase === "night"
      ? mt("Cierre de la noche", "Night closes")
      : mt("Cierre del día", "Day closes");
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card/40 px-3 py-2">
      <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs" aria-label={closeLabel}>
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
 * HUD común de las pantallas de juego: código de sala, ronda/fase, countdown, acceso al Tablón
 * y el rol propio (tras el reveal; no revisitable, vive aquí). Móvil-first, AA.
 * `showRole` solo se activa una vez pasado el gate de reveal. El rol va OCULTO hasta pulsarlo (ver `RoleChip`).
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

  const lowTime = countdown != null && /^0:[0-5]?\d$/.test(countdown); // <1 min restante

  return (
    <>
      {/* Fija arriba al hacer scroll (feedback de playtest 2026-11-08): fase, reloj, rol y accesos siempre a
          mano. Fondo casi opaco + blur para que el contenido no se lea por debajo. */}
      <header className="sticky top-2 z-30 flex flex-col gap-2 rounded-xl border border-border bg-card/95 px-3.5 py-2.5 shadow-sm backdrop-blur">
        {/* Fila 1: identidad de fase a ancho completo (el "dónde estamos"). */}
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-display text-[15px] font-semibold uppercase leading-tight tracking-[0.12em] text-primary sm:text-base">
            {phaseLabel(room)}
          </span>
          <span className="truncate font-mono text-xs text-muted-foreground">
            {room.round > 0 && `${mt("Ronda", "Round")} ${room.round} · `}
            {room.code}
          </span>
        </div>

        {/* Fila 2: chips (reloj, rol) + acceso al Tablón empujado a la derecha. */}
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

          {/* CHAT-01: el chat general, accesible en TODA pantalla de juego (drawer desde la derecha). */}
          <span className="ml-auto">
            <GeneralChatButton room={room} />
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
      </header>
      <WindowSteps room={room} />
    </>
  );
}
