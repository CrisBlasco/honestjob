import type { PublicPlayer, RoomView } from "@repo/contract";
import { useState } from "react";
import { Dawn } from "../game/Dawn";
import { makePlayers, makeRoomView } from "../game/testFixtures";
import { Segmented } from "./BoardMock";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Night = "clear" | "blind" | "quiet" | "informant";

/** Partida de ejemplo en el amanecer de la ronda 3, según lo que pasó esa noche. */
function room(night: Night, lookout: boolean): RoomView {
  const players = makePlayers(8);
  // Caída de un día anterior: NO debe salir en el bloque «¿Quién cayó?» de esta noche.
  players[4] = {
    ...(players[4] as PublicPlayer),
    nickname: "La Sombra",
    status: "expelled",
    revealedRole: "loyal",
    fallenRound: 2,
  };
  if (night === "clear" || night === "blind") {
    players[2] = {
      ...(players[2] as PublicPlayer),
      nickname: "El Fontanero",
      status: "detained",
      revealedRole: "loyal",
      fallenRound: 3,
    };
  }
  if (night === "informant") {
    players[3] = {
      ...(players[3] as PublicPlayer),
      nickname: "El Chófer",
      status: "detained",
      revealedRole: "vulture",
      fallenRound: 3,
    };
  }
  const blind = night === "blind";
  const base = makeRoomView();
  return makeRoomView({
    code: "MOCK16",
    phase: "day",
    step: "amanecer",
    round: 3,
    deadline: Date.now() + 3 * 60 * 60 * 1000,
    loot: 3300,
    players,
    heist: {
      reconTeamScore: blind ? 0.33 : 0.82,
      vaultBlind: blind,
      potentialLoot: 1200,
      crews: [],
      totalDeficit: blind ? null : night === "quiet" ? 0 : 240,
    },
    self: {
      ...base.self,
      isLookout: lookout,
      dawnAcked: false,
      reckoningToday: night !== "informant",
      lookoutReport: lookout ? { watchedPlayerId: "u2", skimmed: true } : null,
    },
  });
}

/**
 * S16 — Amanecer. Monta el componente REAL (`game/Dawn`) con su HUD: botín y déficit (dinero perdido, no
 * pista), las caídas DE ESTA NOCHE con su causa y si hoy se vota. Variantes de noche + Vigía.
 */
export function DawnMock() {
  const [night, setNight] = useState<Night>("clear");
  const [lookout, setLookout] = useState(false);
  return (
    <>
      <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-6 pt-6">
        <MockTopBar title={mt("Amanecer · S16", "Dawn · S16")} />
        <Segmented
          items={[
            { id: "clear", label: mt("Delación · nítida", "Tip-off · clear") },
            { id: "blind", label: mt("A ciegas", "Blind") },
            { id: "quiet", label: mt("Sin caídas", "No falls") },
            { id: "informant", label: mt("Confidente", "Informant") },
          ]}
          active={night}
          onChange={(id) => setNight(id as Night)}
        />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" checked={lookout} onChange={(e) => setLookout(e.target.checked)} />
          {mt("Ver como Vigía (informe privado)", "View as Lookout (private report)")}
        </label>
      </div>
      <Dawn
        key={`${night}-${lookout}`}
        room={room(night, lookout)}
        pending={false}
        onAcknowledge={() => {}}
      />
    </>
  );
}
