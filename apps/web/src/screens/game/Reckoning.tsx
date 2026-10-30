import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useChat } from "@/hooks/useChat";
import type { RoomView } from "@repo/contract";
import { Globe } from "lucide-react";
import { useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { mt, nickOf } from "./gameCopy";

/**
 * S17 — Ajuste de cuentas (voto público). El voto es SECRETO hasta el cierre: `votes` llega vacío y no
 * hay recuento en vivo (contrato). Solo mostramos tu voto (cambiable) + "se revela al cerrar".
 * Con chat en vivo del canal `general` (🌐): escriben los vivos; los caídos pueden LEER (el router
 * suele mandar a los caídos a una espera, así que aquí el caso normal es un jugador vivo).
 */
export function Reckoning({
  room,
  onVote,
  pending,
}: {
  room: RoomView;
  onVote: (targetPlayerId: string) => void;
  pending: boolean;
}) {
  const myVote = room.self.myVote ?? null;
  const [target, setTarget] = useState<string | null>(myVote);
  const picked = target ?? myVote;

  // No autovoto (VOTO-01): se puede votar a cualquier vivo MENOS a uno mismo (el DO también lo rechaza).
  const candidates = room.players.filter((p) => p.status === "alive" && p.id !== room.self.id);
  const targetNick = nickOf(room.players, picked);

  // Chat general: habilitado durante el DÍA (una ventana; el step vivo es `amanecer`, no `reckoning`).
  // Gatea por `phase`, igual que el servidor (`isReckoningOpen = phase === "day"`), que revalida el envío
  // (solo vivos envían; los caídos leen en modo solo lectura).
  const selfAlive = room.players.find((p) => p.id === room.self.id)?.status === "alive";
  const chatEnabled = room.phase === "day";
  const chat = useChat(room.code, "general", chatEnabled);

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole />

      <div className="flex items-center justify-between rounded-xl border border-intel/30 bg-intel/5 px-4 py-3">
        <div>
          <p className="font-display text-sm uppercase tracking-[0.2em]">
            {mt("Ajuste de cuentas", "The Reckoning")}
          </p>
          <p className="text-xs text-muted-foreground">
            {myVote
              ? mt(
                  `Tu voto: ${nickOf(room.players, myVote)}`,
                  `Your vote: ${nickOf(room.players, myVote)}`,
                )
              : mt("Aún no has votado.", "You haven't voted yet.")}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-intel/15 px-2.5 py-1 text-xs text-intel">
          <Globe className="h-3.5 w-3.5" aria-hidden />
          {room.reckoning && (
            <span className="tabular font-semibold">
              {room.reckoning.votesCast}/{room.reckoning.voterCount} {mt("votos", "votes")}
            </span>
          )}
        </span>
      </div>

      <HowToPlay screen="ajuste" room={room} />

      <ChatPanel
        skin="reckoning"
        messages={chat.messages}
        selfId={room.self.id}
        status={chat.status}
        error={chat.error}
        send={chat.send}
        readOnly={!selfAlive}
      />

      <div className="flex flex-col gap-3">
        <section className="flex flex-col gap-3 rounded-xl border border-intel/30 p-4">
          <p className="font-display text-sm uppercase tracking-wide text-muted-foreground">
            {mt(
              "A quién entregáis (secreto hasta el cierre)",
              "Who to hand over (secret until close)",
            )}
          </p>
          <Select value={picked ?? undefined} onValueChange={(v) => setTarget(v)}>
            <SelectTrigger aria-label={mt("A quién votar", "Who to vote")}>
              <SelectValue placeholder={mt("Elegir jugador…", "Choose a player…")} />
            </SelectTrigger>
            <SelectContent>
              {candidates.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.nickname}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {mt(
              "Puedes cambiar tu voto hasta que cierre. El recuento se revela al cerrar.",
              "You can change your vote until it closes. The tally is revealed at close.",
            )}
          </p>
        </section>
      </div>

      <Button disabled={!picked || pending} onClick={() => picked && onVote(picked)}>
        {myVote && myVote === target
          ? mt(`Voto confirmado: ${targetNick}`, `Vote locked: ${targetNick}`)
          : mt(`Votar a ${targetNick}`, `Vote ${targetNick}`)}
      </Button>
    </Screen>
  );
}
