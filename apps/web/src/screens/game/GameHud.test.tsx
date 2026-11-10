import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameHud, ROLE_REVEAL_MS } from "./GameHud";
import { makeRoomView } from "./testFixtures";

const vultureRoom = makeRoomView({ self: { ...makeRoomView().self, role: "vulture" } });

describe("GameHud — chip de rol oculto", () => {
  beforeEach(() => setLocale("es"));
  afterEach(() => vi.useRealTimers());

  it("por defecto NO muestra el rol (ni el nombre ni el color del bando)", () => {
    renderWithProviders(<GameHud room={vultureRoom} showRole />);
    const chip = screen.getByRole("button", { name: /rol oculto/i });
    expect(chip).toHaveTextContent("******");
    expect(screen.queryByText("Buitre")).not.toBeInTheDocument();
    expect(chip.className).not.toContain("stash");
  });

  it("al pulsar se revela y se vuelve a ocultar solo pasados unos segundos", () => {
    vi.useFakeTimers();
    renderWithProviders(<GameHud room={vultureRoom} showRole />);
    fireEvent.click(screen.getByRole("button", { name: /rol oculto/i }));
    expect(screen.getByText("Buitre")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(ROLE_REVEAL_MS));
    expect(screen.queryByText("Buitre")).not.toBeInTheDocument();
  });

  it("pulsar otra vez lo oculta al momento", () => {
    renderWithProviders(<GameHud room={vultureRoom} showRole />);
    fireEvent.click(screen.getByRole("button", { name: /rol oculto/i }));
    fireEvent.click(screen.getByRole("button", { name: /tu rol: buitre/i }));
    expect(screen.queryByText("Buitre")).not.toBeInTheDocument();
  });

  it("el buitre con cómplices ve con quién vuela al destapar su rol (y no antes)", () => {
    const room = makeRoomView({
      self: { ...makeRoomView().self, role: "vulture" },
      vulture: { allyIds: ["x"], canRecruit: false },
      players: [
        { id: "u1", nickname: "Jugador 1", status: "alive" },
        { id: "x", nickname: "El Chófer", status: "alive" },
      ],
    });
    renderWithProviders(<GameHud room={room} showRole />);
    expect(screen.queryByText(/El Chófer/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /rol oculto/i }));
    expect(screen.getByText(/con El Chófer/)).toBeInTheDocument();
  });
});
