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
import { cn } from "@/lib/utils";
import type { RoomView } from "@repo/contract";
import { Lock } from "lucide-react";
import { useState } from "react";
import { ChatPanel } from "./ChatPanel";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { mt, nickOf } from "./gameCopy";

type Mode = "tipOff" | "recruit";

/**
 * S13 — El Conclave (buitre vivo). Decisión: delatar a un honrado (proposeTipOff) o, si `canRecruit`,
 * ofrecer reclutamiento a un honrado (offerRecruitment). Con chat en vivo del canal `conclave` (🙈):
 * solo buitres vivos; el servidor cierra el canal por rol (no ocultamos en UI).
 */
export function Conclave({
  room,
  onTipOff,
  onOfferRecruitment,
  pending,
}: {
  room: RoomView;
  onTipOff: (targetPlayerId: string) => void;
  onOfferRecruitment: (targetPlayerId: string) => void;
  pending: boolean;
}) {
  const canRecruit = room.vulture?.canRecruit ?? false;
  const allyIds = room.vulture?.allyIds ?? [];
  const [mode, setMode] = useState<Mode>("tipOff");
  const [target, setTarget] = useState<string | null>(null);

  // CONC-01: con UN SOLO buitre no hay con quién conspirar → no se muestra el chat del cónclave (ni se
  // abre el WebSocket), solo el selector de a quién delatar. Con 2+ buitres, el chat funciona como siempre.
  const hasAllies = allyIds.length > 0;
  // Chat del conclave: buitre vivo durante la NOCHE (una ventana; el step vivo es `recon`, no `conclave` —
  // ese solo existe transitorio en la resolución). Gatea por `phase`, igual que el servidor
  // (`isConclaveOpen = phase === "night"`), que lo revalida en cada mensaje.
  const selfAlive = room.players.find((p) => p.id === room.self.id)?.status === "alive";
  const chatEnabled =
    room.self.role === "vulture" && selfAlive && room.phase === "night" && hasAllies;
  const chat = useChat(room.code, "conclave", chatEnabled);

  // Candidatos: honrados vivos (en el conclave solo se señala a honrados; los buitres se revelan entre sí).
  const candidates = room.players.filter(
    (p) => p.status === "alive" && p.id !== room.self.id && !allyIds.includes(p.id),
  );
  const targetNick = nickOf(room.players, target);

  function confirm() {
    if (!target) return;
    if (mode === "recruit") onOfferRecruitment(target);
    else onTipOff(target);
  }

  return (
    <Screen className="justify-between">
      <GameHud room={room} showRole />

      <div className="flex items-center justify-between rounded-xl border border-stash/30 bg-stash/5 px-4 py-3">
        <div>
          <p className="font-display text-sm uppercase tracking-[0.2em]">
            {mt("El Conclave", "The Roost")}
          </p>
          <p className="text-xs text-muted-foreground">
            {allyIds.length > 0
              ? mt(
                  `🦅 ${allyIds.map((id) => nickOf(room.players, id)).join(" · ")} — contigo`,
                  `🦅 ${allyIds.map((id) => nickOf(room.players, id)).join(" · ")} — with you`,
                )
              : mt("🦅 Vuelas solo, de momento.", "🦅 You fly alone, for now.")}
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-stash/15 px-2.5 py-1 text-xs text-stash">
          <Lock className="h-3.5 w-3.5" aria-hidden />
        </span>
      </div>

      <HowToPlay screen="conclave" room={room} />

      {hasAllies && (
        <ChatPanel
          skin="conclave"
          messages={chat.messages}
          selfId={room.self.id}
          status={chat.status}
          error={chat.error}
          send={chat.send}
        />
      )}

      <div className="flex flex-col gap-4">
        {canRecruit && (
          <div className="flex gap-1 rounded-lg border border-border bg-muted/30 p-1">
            <ModeTab active={mode === "tipOff"} onClick={() => setMode("tipOff")}>
              {mt("Delatar", "Tip off")}
            </ModeTab>
            <ModeTab active={mode === "recruit"} onClick={() => setMode("recruit")}>
              {mt("Reclutar", "Recruit")}
            </ModeTab>
          </div>
        )}

        <section className="flex flex-col gap-3 rounded-xl border border-stash/30 p-4">
          <p className="font-display text-sm uppercase tracking-wide text-muted-foreground">
            {mode === "recruit"
              ? mt("A quién invitas a la banda", "Who do you invite into the crew")
              : mt("A quién entregamos esta noche", "Who do we hand over tonight")}
          </p>
          <Select value={target ?? undefined} onValueChange={setTarget}>
            <SelectTrigger
              aria-label={
                mode === "recruit"
                  ? mt("A quién reclutar", "Who to recruit")
                  : mt("A quién delatar", "Who to tip off")
              }
            >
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
          {mode === "tipOff" ? (
            <p className="text-xs text-muted-foreground">
              ⚠{" "}
              {mt(
                "si tiene coartada, la delación falla (lo sabréis en el amanecer)",
                "if they have an alibi, the tip-off fails (you'll know at dawn)",
              )}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {mt(
                "Si acepta, se une a la banda y no cae nadie. Si rechaza, se le delata.",
                "If they accept, they join and no one falls. If they refuse, they're tipped off.",
              )}
            </p>
          )}
        </section>
      </div>

      <Button disabled={!target || pending} onClick={confirm}>
        {mode === "recruit"
          ? mt(`Invitar a ${targetNick}`, `Invite ${targetNick}`)
          : mt(`Delatar a ${targetNick}`, `Tip off ${targetNick}`)}
      </Button>
    </Screen>
  );
}

function ModeTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex-1 rounded-md px-3 py-1.5 text-sm transition-colors",
        active ? "bg-stash/20 text-stash" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
