import { Screen } from "@/components/Screen";
import type { RoomView } from "@repo/contract";
import { GameHud } from "../game/GameHud";
import { makeRoomView } from "../game/testFixtures";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

/**
 * Maqueta del HUD de juego (la barra superior real `GameHud`, no la `MockTopBar` de las maquetas) en los
 * TRES roles, para revisar de un vistazo: tamaño/jerarquía del bloque de fase, el reloj de ventana y los
 * chips de rol diferenciados por color (Honrado / Vigía / Buitre). Reutiliza el componente real.
 */
export function HudMock() {
  const base = makeRoomView();
  const deadline = Date.now() + 5 * 60 * 1000; // ~5 min: reloj en estilo normal
  const room = (role: "loyal" | "vulture", isLookout: boolean): RoomView =>
    makeRoomView({
      code: "ABCD12",
      round: 3,
      phase: "night",
      step: "recon",
      deadline,
      self: { ...base.self, role, isLookout },
    });

  return (
    <Screen>
      <MockTopBar title="HUD" />
      <p className="text-sm text-muted-foreground">
        {mt(
          "La barra superior real de las pantallas de juego, en los tres roles: fase, marcador «Quedáis N», reloj, rol (relleno por color), guía «?», y la tira de pasos en llano. Toca un paso para ver su ficha, o «?» para la guía corta (qué es, cómo se gana, las fases, cómo se cae y cómo se descubre a un buitre, con el consejo del chat).",
          "The real top bar of the game screens, in the three roles: phase, «N left» counter, clock, role (filled by color), «?» guide and the plain-language step strip. Tap a step for its card, or «?» for the short guide (what it is, how to win, the phases, how you fall and how to find a vulture, with the chat tip).",
        )}
      </p>

      <Variant label={mt("Honrado", "Loyal")} room={room("loyal", false)} />
      <Variant label={mt("Vigía (honrado)", "Lookout (loyal)")} room={room("loyal", true)} />
      <Variant label={mt("Buitre", "Vulture")} room={room("vulture", false)} />
      <Variant
        label={mt("De día (votación)", "By day (vote)")}
        room={makeRoomView({
          code: "ABCD12",
          round: 3,
          phase: "day",
          step: "amanecer",
          deadline,
          self: { ...base.self, dawnAcked: true, reckoningToday: true },
        })}
      />
    </Screen>
  );
}

function Variant({ label, room }: { label: string; room: RoomView }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground/80">{label}</p>
      <GameHud room={room} showRole />
    </div>
  );
}
