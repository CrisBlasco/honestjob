import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { PublicPlayer } from "@repo/contract";
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Fallen } from "./Fallen";
import { makePlayers, makeRoomView } from "./testFixtures";

beforeEach(() => setLocale("es"));

function roomWithMe(me: Partial<PublicPlayer>, others: PublicPlayer[] = makePlayers(5).slice(1)) {
  const self = { ...makeRoomView().self, role: me.revealedRole ?? "loyal" } as const;
  return makeRoomView({
    phase: "day",
    round: 2,
    self,
    players: [{ id: "u1", nickname: "Jugador 1", status: "alive", ...me }, ...others],
  });
}

describe("Fallen — pantalla del jugador caído", () => {
  it("honrado delatado: por qué ha caído y que cobra si ganan los honrados", () => {
    renderWithProviders(
      <Fallen room={roomWithMe({ status: "detained", revealedRole: "loyal", fallenRound: 2 })} />,
    );
    expect(screen.getByText("Te han delatado")).toBeInTheDocument();
    expect(screen.getByText(/cobras tu parte del botín/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ver el tablón/i })).toBeInTheDocument();
  });

  it("buitre expulsado: se queda su alijo, pero no el botín", () => {
    renderWithProviders(
      <Fallen room={roomWithMe({ status: "expelled", revealedRole: "vulture", fallenRound: 1 })} />,
    );
    expect(screen.getByText("La banda te ha descubierto")).toBeInTheDocument();
    expect(screen.getByText(/el botín ya no es para ti/)).toBeInTheDocument();
  });

  it("de día cuenta lo que pasó anoche (solo las caídas de la ronda)", () => {
    const others = makePlayers(5).slice(1);
    others[0] = {
      ...(others[0] as PublicPlayer),
      status: "expelled",
      revealedRole: "loyal",
      fallenRound: 1,
    };
    renderWithProviders(
      <Fallen
        room={roomWithMe({ status: "detained", revealedRole: "loyal", fallenRound: 2 }, others)}
      />,
    );
    expect(screen.getByText("Lo que pasó anoche")).toBeInTheDocument();
    expect(screen.getByText(/Los buitres delataron a Jugador 1/)).toBeInTheDocument();
    expect(screen.queryByText(/expulsó a Jugador 2/)).not.toBeInTheDocument();
  });
});
