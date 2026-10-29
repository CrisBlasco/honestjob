import { Screen } from "@/components/Screen";
import type { RoomView } from "@repo/contract";
import { Hourglass } from "lucide-react";
import { GameHud } from "./GameHud";
import { mt } from "./gameCopy";

/**
 * Pantalla de espera genérica: para quien no tiene nada que decidir en el paso actual
 * (honrado en el conclave, jugador caído en la bóveda, "enviado, esperando al resto"…).
 */
export function Waiting({
  room,
  title,
  body,
}: {
  room: RoomView;
  title: string;
  body: string;
}) {
  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole />
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <Hourglass
          className="h-12 w-12 text-muted-foreground motion-safe:animate-pulse-glow"
          strokeWidth={1.4}
          aria-hidden
        />
        <div className="flex flex-col gap-2">
          <h2 className="font-display text-xl font-bold uppercase tracking-tight text-foreground">
            {title}
          </h2>
          <p className="max-w-xs text-balance text-sm text-muted-foreground">{body}</p>
        </div>
      </div>
      <p className="text-center font-mono text-xs text-muted-foreground">
        {mt("La vista se actualiza sola.", "This updates on its own.")}
      </p>
    </Screen>
  );
}
