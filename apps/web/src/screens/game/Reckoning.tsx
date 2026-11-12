import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RoomView } from "@repo/contract";
import { Globe, MessageSquare } from "lucide-react";
import { useState } from "react";
import { GameHud } from "./GameHud";
import { mt, nickOf } from "./gameCopy";

/**
 * S17 — Ajuste de cuentas (voto público). El voto es SECRETO hasta el cierre: `votes` llega vacío y no
 * hay recuento en vivo (contrato). Solo mostramos tu voto (cambiable) + "se revela al cerrar".
 * La pantalla tiene UNA acción: votar. El debate va en el chat general (el mismo panel lateral de la burbuja
 * 💬 del HUD; decisión 2026-11-12: antes había un chat aquí además del lateral) y una tarjeta invita a abrirlo.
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

  const [chatOpen, setChatOpen] = useState(false);

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole chatOpen={chatOpen} onChatOpenChange={setChatOpen} />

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

      {/* Invitación a debatir: abre el chat general (mismo panel que la burbuja 💬 del HUD). */}
      <section className="flex flex-col items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
        <MessageSquare className="h-7 w-7 text-primary" strokeWidth={1.5} aria-hidden />
        <p className="text-sm text-foreground">
          {mt(
            "Antes de votar, decidid con la banda en el chat a quién entregar. Si los votos se reparten, se salva el buitre.",
            "Before voting, decide with the crew in the chat who to hand over. If the votes are scattered, the vulture walks.",
          )}
        </p>
        <Button variant="outline" onClick={() => setChatOpen(true)}>
          <MessageSquare aria-hidden />
          {mt("Abrir el chat de la banda", "Open the crew chat")}
        </Button>
      </section>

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
