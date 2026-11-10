import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { RoomView } from "@repo/contract";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Reveal } from "./Reveal";
import { makeRoomView } from "./testFixtures";

const players: RoomView["players"] = [
  { id: "u1", nickname: "Jugador 1", status: "alive" },
  { id: "viuda", nickname: "La Viuda", status: "alive" },
  { id: "chofer", nickname: "El Chófer", status: "alive" },
];
const vulture = (allyIds: string[]) =>
  makeRoomView({
    players,
    self: { ...makeRoomView().self, role: "vulture" },
    vulture: { allyIds, canRecruit: false },
  });

beforeEach(() => {
  setLocale("es");
  localStorage.clear();
});

describe("Reveal — buitre con cómplices (REVEAL-05)", () => {
  it("al voltear ya avisa de que no vuela solo y el botón lleva a ver a los cómplices", async () => {
    const user = userEvent.setup();
    const onDone = vi.fn();
    renderWithProviders(<Reveal room={vulture(["viuda", "chofer"])} onDone={onDone} />);
    await user.click(screen.getByRole("button", { name: /Tu carta/ }));
    expect(screen.getByText(/no vuelas solo/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Entendido" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ver a mis cómplices/ }));
    const panel = await screen.findByRole("region", { name: "Tus cómplices" });
    expect(panel).toHaveTextContent("La Viuda");
    expect(panel).toHaveTextContent("El Chófer");
    expect(panel).toHaveTextContent("Sois 3 buitres en la mesa.");

    await user.click(screen.getByRole("button", { name: "Entendido" }));
    expect(onDone).toHaveBeenCalled();
  });

  it("tocar la carta otra vez también muestra a los cómplices", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Reveal room={vulture(["chofer"])} onDone={vi.fn()} />);
    const card = screen.getByRole("button", { name: /Tu carta/ });
    await user.click(card);
    await user.click(card);
    expect(await screen.findByRole("region", { name: "Tus cómplices" })).toHaveTextContent(
      "El Chófer",
    );
  });

  it("buitre en solitario: un solo paso, sin cómplices", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Reveal room={vulture([])} onDone={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /Tu carta/ }));
    expect(screen.getByText(/sin cómplices/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Ver a mis cómplices/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entendido" })).toBeEnabled();
  });

  it("un honrado nunca ve nada de cómplices", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Reveal room={makeRoomView({ players })} onDone={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: /Tu carta/ }));
    expect(screen.queryByText(/cómplices/)).not.toBeInTheDocument();
  });
});
