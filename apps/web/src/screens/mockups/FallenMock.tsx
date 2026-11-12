import type { PublicPlayer, RoomView } from "@repo/contract";
import { useState } from "react";
import { Fallen } from "../game/Fallen";
import { makePlayers, makeRoomView } from "../game/testFixtures";
import { Segmented } from "./BoardMock";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Variant = "loyalTipOff" | "loyalVote" | "vultureVote" | "vultureInformant";

/** Jugador propio caído según la variante (rol revelado + estado → causa). */
function me(variant: Variant): Partial<PublicPlayer> {
  switch (variant) {
    case "loyalTipOff":
      return { status: "detained", revealedRole: "loyal", fallenRound: 3 };
    case "loyalVote":
      return { status: "expelled", revealedRole: "loyal", fallenRound: 2 };
    case "vultureVote":
      return { status: "expelled", revealedRole: "vulture", fallenRound: 2 };
    case "vultureInformant":
      return { status: "detained", revealedRole: "vulture", fallenRound: 3 };
  }
}

function room(variant: Variant): RoomView {
  const mine = me(variant);
  const others = makePlayers(7).slice(1);
  // Otra caída de esta noche para el bloque «Lo que pasó anoche».
  others[2] = {
    ...(others[2] as PublicPlayer),
    nickname: "El Fontanero",
    status: "detained",
    revealedRole: "loyal",
    fallenRound: 3,
  };
  const base = makeRoomView();
  return makeRoomView({
    code: "MOCK22",
    phase: "day",
    step: "amanecer",
    round: 3,
    deadline: Date.now() + 3 * 60 * 60 * 1000,
    self: { ...base.self, role: mine.revealedRole ?? "loyal" },
    players: [{ id: "u1", nickname: "Jugador 1", status: "alive", ...mine }, ...others],
  });
}

/**
 * S22 — Pantalla del jugador caído. Monta el componente REAL (`game/Fallen`) en sus cuatro variantes (rol ×
 * causa): qué se le dice de por qué cayó y qué cobra (el buitre caído nunca cobra botín).
 */
export function FallenMock() {
  const [variant, setVariant] = useState<Variant>("loyalTipOff");
  return (
    <>
      <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-6 pt-6">
        <MockTopBar title={mt("El caído · S22", "The fallen · S22")} />
        <Segmented
          items={[
            { id: "loyalTipOff", label: mt("Honrado · delación", "Loyal · tip-off") },
            { id: "loyalVote", label: mt("Honrado · voto", "Loyal · vote") },
            { id: "vultureVote", label: mt("Buitre · voto", "Vulture · vote") },
            { id: "vultureInformant", label: mt("Buitre · Confidente", "Vulture · Informant") },
          ]}
          active={variant}
          onChange={(id) => setVariant(id as Variant)}
        />
      </div>
      <Fallen key={variant} room={room(variant)} />
    </>
  );
}
