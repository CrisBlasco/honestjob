import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PublicPlayer, RoomView } from "@repo/contract";
import { ClipboardList, Lock, Siren } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { GameHud } from "./GameHud";
import { mt } from "./gameCopy";
import { fallLine, fallenCopy, fallenInRound, fallenWhatNow } from "./phaseGuide";

/**
 * Lo último que ha pasado, para quien ya no juega (no ve el amanecer ni vota): de día, las caídas de la
 * noche; de noche, la expulsión del día anterior.
 */
export function recentFalls(room: RoomView): PublicPlayer[] {
  if (room.phase === "day") return fallenInRound(room);
  return fallenInRound(room, room.round - 1).filter((p) => p.status === "expelled");
}

/**
 * Pantalla del jugador CAÍDO (diseno/Explicar-El-Juego.md §3.5/§5.3): por qué ha caído, qué cobra (según su
 * rol y la causa; el buitre caído nunca cobra botín) y qué puede seguir haciendo. Sustituye a la espera
 * genérica. Solo habla de su propio bando, que ya es público al caer.
 */
export function Fallen({ room }: { room: RoomView }) {
  const navigate = useNavigate();
  const me = room.players.find((p) => p.id === room.self.id);
  if (!me) return null;
  const copy = fallenCopy(me);
  const wasVulture = me.revealedRole === "vulture";
  const recent = recentFalls(room);

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole showBoard={false} />
      <div className="flex flex-1 flex-col justify-center gap-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <span
            className={cn(
              "grid h-16 w-16 place-items-center rounded-full border",
              wasVulture
                ? "border-stash/50 bg-stash/10 text-stash"
                : "border-loyal/50 bg-loyal/10 text-loyal",
            )}
          >
            <Lock className="h-8 w-8" strokeWidth={1.5} aria-hidden />
          </span>
          <h2 className="font-display text-xl font-bold uppercase tracking-tight text-foreground">
            {copy.title}
          </h2>
          <p className="max-w-xs text-balance text-sm text-foreground">{copy.why}</p>
        </div>

        <section className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
          <p className="mb-1 font-display text-xs uppercase tracking-wide text-primary">
            {mt("Qué cobras", "What you get")}
          </p>
          <p className="text-foreground">{copy.payout}</p>
        </section>

        {recent.length > 0 && (
          <section className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
            <p className="mb-2 flex items-center gap-2 font-display text-xs uppercase tracking-wide text-muted-foreground">
              <Siren className="h-4 w-4 text-destructive" aria-hidden />
              {room.phase === "day"
                ? mt("Lo que pasó anoche", "What happened last night")
                : mt("Lo que pasó ayer", "What happened yesterday")}
            </p>
            <ul className="flex flex-col gap-1 text-sm">
              {recent.map((p) => (
                <li key={p.id}>{fallLine(p)}</li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-center text-sm text-muted-foreground">{fallenWhatNow()}</p>
      </div>

      <Button variant="outline" size="lg" onClick={() => navigate(`/room/${room.code}/board`)}>
        <ClipboardList aria-hidden />
        {mt("Ver el Tablón", "Open the Board")}
      </Button>
    </Screen>
  );
}
