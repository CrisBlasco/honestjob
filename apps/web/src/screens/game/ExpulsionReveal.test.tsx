import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ExpulsionReveal,
  RECOUNT_CARD_MS,
  RECOUNT_SECOND_LINE_MS,
  hasSeenExpulsionReveal,
} from "./ExpulsionReveal";
import { makeRoomView } from "./testFixtures";

function room(role: "vulture" | "loyal", playerId = "x") {
  return makeRoomView({
    round: 2,
    players: [
      { id: "u1", nickname: "Jugador 1", status: "alive" },
      { id: "x", nickname: "Reo", status: "expelled", revealedRole: role },
    ],
    lastExpulsion: { playerId, role, round: 1 },
  });
}

beforeEach(() => {
  setLocale("es");
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe("ExpulsionReveal — build-up del expulsado", () => {
  it("recuento → tarjeta con el nombre → al tocarla revela el bando", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onDone = vi.fn();
    renderWithProviders(<ExpulsionReveal room={room("loyal")} onDone={onDone} />);

    expect(screen.getByText(/ha hecho el recuento/)).toBeInTheDocument();
    expect(screen.queryByText(/habéis decidido expulsar/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /toca para revelar/ })).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(RECOUNT_SECOND_LINE_MS));
    expect(screen.getByText(/habéis decidido expulsar a/)).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(RECOUNT_CARD_MS - RECOUNT_SECOND_LINE_MS));
    const card = screen.getByRole("button", { name: /Tarjeta de Reo, toca para revelar/ });
    expect(screen.queryByText("Honrado")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();

    await user.click(card);
    expect(screen.getByText("Honrado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onDone).toHaveBeenCalled();
    expect(hasSeenExpulsionReveal("AB9Z4Q", 2)).toBe(true);
  });

  it("tocar durante el recuento salta directo a la tarjeta", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ExpulsionReveal room={room("vulture")} onDone={vi.fn()} />);
    await user.click(screen.getByText(/ha hecho el recuento/));
    await user.click(screen.getByRole("button", { name: /toca para revelar/ }));
    expect(screen.getByText("Buitre")).toBeInTheDocument();
  });

  it("si el expulsado soy yo, el recuento me lo dice a mí", () => {
    vi.useFakeTimers();
    renderWithProviders(<ExpulsionReveal room={room("loyal", "u1")} onDone={vi.fn()} />);
    act(() => vi.advanceTimersByTime(RECOUNT_SECOND_LINE_MS));
    expect(screen.getByText(/expulsarte a ti/)).toBeInTheDocument();
  });
});
