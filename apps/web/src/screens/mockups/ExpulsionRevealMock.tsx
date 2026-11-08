import type { RoomView } from "@repo/contract";
import { useState } from "react";
import { ExpulsionReveal } from "../game/ExpulsionReveal";
import { makeRoomView } from "../game/testFixtures";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Variant = "vulture" | "loyal" | "self";

/** Sala de ejemplo: noche 2 tras expulsar en el ajuste de la ronda 1 a un buitre, a un honrado o a ti. */
function roomFor(variant: Variant): RoomView {
  const base = makeRoomView();
  const role = variant === "vulture" ? "vulture" : "loyal";
  const playerId = variant === "self" ? base.self.id : variant === "vulture" ? "chofer" : "nene";
  return makeRoomView({
    round: 2,
    players: [
      { id: base.self.id, nickname: "Tú", status: variant === "self" ? "expelled" : "alive" },
      { id: "chofer", nickname: "El Chófer", status: variant === "vulture" ? "expelled" : "alive" },
      { id: "nene", nickname: "El Nene", status: variant === "loyal" ? "expelled" : "alive" },
    ],
    lastExpulsion: { playerId, role, round: 1 },
  });
}

/**
 * REVEAL-04 — Monta el componente REAL `screens/game/ExpulsionReveal.tsx` (recuento → tarjeta con el nombre
 * → volteo con el bando), así la maqueta queda en sync sola. Toggles de variante y "repetir" (remonta).
 */
export function ExpulsionRevealMock() {
  const [variant, setVariant] = useState<Variant>("vulture");
  const [run, setRun] = useState(0);
  const variants: [Variant, string][] = [
    ["vulture", mt("cayó un buitre", "a vulture fell")],
    ["loyal", mt("cayó un honrado", "a loyal fell")],
    ["self", mt("te expulsan a ti", "you're thrown out")],
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-md px-4 pt-4">
        <MockTopBar title={mt("Expulsión · reveal", "Expulsion · reveal")} />
        {/* Controles de la maqueta (no existen en el juego). */}
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => {
                setVariant(v);
                setRun((r) => r + 1);
              }}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                v === variant
                  ? "border-primary text-foreground"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
          >
            {mt("↻ repetir", "↻ replay")}
          </button>
        </div>
      </div>
      <ExpulsionReveal
        key={`${variant}-${run}`}
        room={roomFor(variant)}
        onDone={() => setRun((r) => r + 1)}
      />
    </>
  );
}
