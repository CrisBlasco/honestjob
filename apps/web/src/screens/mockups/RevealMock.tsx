import type { RoomView } from "@repo/contract";
import { useState } from "react";
import { Reveal } from "../game/Reveal";
import { makeRoomView } from "../game/testFixtures";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

// Variantes previsualizables: el buitre se muestra en sus dos casos (con cómplices y en solitario).
type Variant = "loyal" | "lookout" | "vulture-solo" | "vulture-allies";

function roomFor(variant: Variant): RoomView {
  const base = makeRoomView();
  const isVulture = variant === "vulture-solo" || variant === "vulture-allies";
  return makeRoomView({
    players: [
      { id: base.self.id, nickname: "Tú", status: "alive" },
      { id: "viuda", nickname: "La Viuda", status: "alive" },
      { id: "chofer", nickname: "El Chófer", status: "alive" },
      { id: "nene", nickname: "El Nene", status: "alive" },
    ],
    self: {
      ...base.self,
      role: isVulture ? "vulture" : "loyal",
      isLookout: variant === "lookout",
    },
    ...(isVulture
      ? {
          vulture: {
            allyIds: variant === "vulture-allies" ? ["viuda", "chofer"] : [],
            canRecruit: false,
          },
        }
      : {}),
  });
}

/**
 * S8 — Monta el componente REAL `screens/game/Reveal.tsx` (carta boca abajo → tap; buitre con cómplices en
 * dos tiempos con el recuadro de cómplices, REVEAL-05; solitario en un paso; Vigía en una carta). Así la
 * maqueta queda en sync sola. Toggles de variante y "repetir" (remonta).
 */
export function RevealMock() {
  const [variant, setVariant] = useState<Variant>("vulture-allies");
  const [run, setRun] = useState(0);
  const variants: [Variant, string][] = [
    ["vulture-allies", mt("buitre con cómplices", "vulture with accomplices")],
    ["vulture-solo", mt("buitre solo", "lone vulture")],
    ["lookout", mt("vigía", "lookout")],
    ["loyal", mt("honrado", "loyal")],
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-md px-4 pt-4">
        <MockTopBar title={mt("Reparto · reveal", "Deal · reveal")} />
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
      <Reveal
        key={`${variant}-${run}`}
        room={roomFor(variant)}
        onDone={() => setRun((r) => r + 1)}
      />
    </>
  );
}
