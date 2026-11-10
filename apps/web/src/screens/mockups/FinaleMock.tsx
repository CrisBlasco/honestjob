import type { RoomView } from "@repo/contract";
import { useState } from "react";
import { FinaleSequence } from "../game/FinaleSequence";
import { makeRoomView } from "../game/testFixtures";
import { MockTopBar } from "./MockShell";
import { mt } from "./mock";

type Variant = "nightVultures" | "nightLoyals" | "vote";

/** Sala terminada de ejemplo: acaba en la noche (gana cada bando) o por votación de día. */
function roomFor(variant: Variant): RoomView {
  const loyalsWin = variant !== "nightVultures";
  const base = makeRoomView();
  return makeRoomView({
    phase: "finished",
    step: null,
    round: 3,
    loot: 2400,
    players: [
      { id: base.self.id, nickname: "Tú", status: "alive" },
      {
        id: "chofer",
        nickname: "El Chófer",
        status: loyalsWin ? "detained" : "alive",
        ...(loyalsWin ? { revealedRole: "vulture" as const } : {}),
      },
      { id: "nene", nickname: "El Nene", status: "detained", revealedRole: "loyal" },
      {
        id: "gata",
        nickname: "La Gata",
        status: loyalsWin ? "alive" : "detained",
        ...(loyalsWin ? {} : { revealedRole: "loyal" as const }),
      },
    ],
    heist: {
      reconTeamScore: 0.67,
      vaultBlind: false,
      potentialLoot: 1200,
      crews: [{ expected: 1200, contributed: 1020, memberIds: [base.self.id, "chofer", "gata"] }],
      totalDeficit: 180,
    },
    dossier: {
      winner: loyalsWin ? "loyals" : "vultures",
      endReason: loyalsWin ? "vulturesEliminated" : "vulturesOutnumber",
      loot: 2400,
      cleanHeistBonus: 0,
      // La crónica desclasificada solo es del Expediente: la secuencia NO debe pintarla.
      chronicle: [
        {
          round: 3,
          phase: "night",
          type: "skim",
          summary: "El Chófer picoteó 180 del botín.",
          summaryEn: "El Chófer skimmed 180 from the haul.",
          timestamp: 1,
        },
      ],
      reconByRound: [],
      endedInNight: variant !== "vote",
      payouts: [
        {
          playerId: "chofer",
          nickname: "El Chófer",
          role: "vulture",
          status: "alive",
          stash: 180,
          payout: 0,
          total: 180,
        },
        {
          playerId: "nene",
          nickname: "El Nene",
          role: "loyal",
          status: "detained",
          stash: 0,
          payout: 800,
          total: 800,
        },
        {
          playerId: "gata",
          nickname: "La Gata",
          role: "loyal",
          status: "alive",
          stash: 0,
          payout: 800,
          total: 800,
        },
        {
          playerId: base.self.id,
          nickname: "Tú",
          role: "loyal",
          status: "alive",
          stash: 0,
          payout: 800,
          total: 800,
        },
      ],
    },
  });
}

/**
 * FIN-01 / S23 — Monta el componente REAL `screens/game/FinaleSequence.tsx`: si acaba en la noche, el último
 * amanecer (como cualquier otro, sin nada del Expediente) → llamada entrante (teléfono vibrando, «toca para
 * descolgar») → ganador + quiénes eran los buitres;
 * si acaba por votación, el reveal directo. Toggles de variante y "repetir" (remonta).
 */
export function FinaleMock() {
  const [variant, setVariant] = useState<Variant>("nightVultures");
  const [run, setRun] = useState(0);
  const variants: [Variant, string][] = [
    ["nightVultures", mt("noche · ganan buitres", "night · vultures win")],
    ["nightLoyals", mt("noche · ganan honrados", "night · loyal win")],
    ["vote", mt("por votación", "by vote")],
  ];

  return (
    <>
      <div className="mx-auto w-full max-w-md px-4 pt-4">
        <MockTopBar title={mt("Fin · secuencia", "Finale · sequence")} />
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
      <FinaleSequence
        key={`${variant}-${run}`}
        room={roomFor(variant)}
        onDone={() => setRun((r) => r + 1)}
      />
    </>
  );
}
