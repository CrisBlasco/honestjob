import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { DossierView, RoomView } from "@repo/contract";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FinaleSequence } from "./FinaleSequence";
import { makeRoomView } from "./testFixtures";

/** Partida que acaba en la noche: los buitres delatan a Firefox y ganan (el caso del playtest). */
function nightEnding(overrides: Partial<DossierView> = {}): RoomView {
  return makeRoomView({
    phase: "finished",
    step: null,
    round: 3,
    loot: 2400,
    players: [
      {
        id: "u1",
        nickname: "Jugador 1",
        status: "detained",
        revealedRole: "loyal",
        fallenRound: 1,
      },
      { id: "movil", nickname: "Movil", status: "alive" },
      {
        id: "firefox",
        nickname: "Firefox",
        status: "detained",
        revealedRole: "loyal",
        fallenRound: 3,
      },
    ],
    heist: {
      reconTeamScore: 0.67,
      vaultBlind: false,
      potentialLoot: 1200,
      crews: [{ expected: 1200, contributed: 600, memberIds: ["movil", "firefox"] }],
      totalDeficit: 600,
    },
    dossier: {
      winner: "vultures",
      endReason: "vulturesOutnumber",
      loot: 2400,
      cleanHeistBonus: 0,
      // Crónica DESCLASIFICADA del Expediente: nunca debe asomar en el último amanecer.
      chronicle: [
        {
          round: 3,
          phase: "night",
          type: "skim",
          summary: "Movil picoteó 600 del botín.",
          summaryEn: "Movil skimmed 600 from the haul.",
          timestamp: 1,
        },
        {
          round: 3,
          phase: "night",
          type: "alibi",
          summary: "Movil tenía coartada esta noche.",
          summaryEn: "Movil had an alibi tonight.",
          timestamp: 2,
        },
      ],
      reconByRound: [],
      endedInNight: true,
      payouts: [
        {
          playerId: "movil",
          nickname: "Movil",
          role: "vulture",
          status: "alive",
          stash: 600,
          payout: 2400,
          total: 3000,
        },
        {
          playerId: "firefox",
          nickname: "Firefox",
          role: "loyal",
          status: "detained",
          stash: 0,
          payout: 0,
          total: 0,
        },
        {
          playerId: "u1",
          nickname: "Jugador 1",
          role: "loyal",
          status: "detained",
          stash: 0,
          payout: 0,
          total: 0,
        },
      ],
      ...overrides,
    },
  });
}

beforeEach(() => {
  setLocale("es");
  localStorage.clear();
});

describe("FinaleSequence — fin en la noche (FIN-01)", () => {
  it("el último amanecer es como cualquier otro: nada del Expediente (quién picoteó, coartada)", async () => {
    const user = userEvent.setup();
    renderWithProviders(<FinaleSequence room={nightEnding()} onDone={vi.fn()} />);
    expect(screen.getByText(/Último recuento/)).toBeInTheDocument();
    // Recorre todos los bloques del amanecer.
    for (let i = 0; i < 4; i++) {
      const tap = screen.queryByRole("button", { name: "Toca para seguir" });
      if (tap) await user.click(tap);
    }
    expect(screen.getByText("600")).toBeInTheDocument(); // déficit público (bóveda clara)
    // Quién cayó ESTA noche y por qué (solo los de la ronda; Jugador 1 cayó en la 1).
    expect(screen.getByText(/Los buitres delataron a Firefox/)).toBeInTheDocument();
    expect(screen.queryByText(/delataron a Jugador 1/)).not.toBeInTheDocument();
    expect(screen.queryByText(/picoteó 600/)).not.toBeInTheDocument();
    expect(screen.queryByText(/coartada/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Ganan los buitres/)).not.toBeInTheDocument();
    expect(screen.queryByText("Movil")).not.toBeInTheDocument();
  });

  it("tras el amanecer: desenlace → ganador y quién era el buitre → Expediente", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    renderWithProviders(<FinaleSequence room={nightEnding()} onDone={onDone} />);
    for (let i = 0; i < 4; i++) {
      const tap = screen.queryByRole("button", { name: "Toca para seguir" });
      if (tap) await user.click(tap);
    }
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    // Llamada entrante: el teléfono suena antes del ganador.
    expect(screen.getByText("Llamada entrante")).toBeInTheDocument();
    expect(
      screen.getByText(/Suena el teléfono\. Alguien ha dado el último nombre/),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/eso solo puede significar una cosa/, undefined, { timeout: 2500 }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Ganan los buitres/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Toca para descolgar" }));
    expect(await screen.findByText(/Ganan los buitres/)).toBeInTheDocument();
    expect(screen.getByText("El buitre era")).toBeInTheDocument();
    expect(screen.getByText("Movil")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Abrir el Expediente/ }));
    expect(onDone).toHaveBeenCalled();
  });

  it("fin por votación: reveal directo del ganador con los buitres", () => {
    renderWithProviders(
      <FinaleSequence
        room={nightEnding({ endedInNight: false, winner: "loyals" })}
        onDone={vi.fn()}
      />,
    );
    expect(screen.getByText(/Ganan los honrados/)).toBeInTheDocument();
    expect(screen.getByText("Movil")).toBeInTheDocument();
  });
});
