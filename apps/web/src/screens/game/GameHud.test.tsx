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

describe("GameHud — pasos de la ronda y guía", () => {
  beforeEach(() => setLocale("es"));

  it("enseña los pasos en llano, marca el actual y dice cuándo termina la noche", () => {
    const deadline = new Date(2026, 10, 12, 21, 5).getTime();
    renderWithProviders(<GameHud room={makeRoomView({ deadline })} showRole />);
    const current = screen.getByRole("button", { name: /Preparación: qué es/ });
    expect(current).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("button", { name: /Golpe: qué es/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Delación: qué es/ })).toBeInTheDocument();
    expect(
      screen.getByText("La noche termina a las 21:05, o antes si todos actúan."),
    ).toBeInTheDocument();
  });

  it("el marcador dice cuántos quedáis y cuándo acaba (sin nº de buitres)", () => {
    renderWithProviders(<GameHud room={makeRoomView()} showRole />);
    expect(screen.getByText("Quedáis 6 · se acaba al quedar 2")).toBeInTheDocument();
  });

  it("tocar un paso abre su ficha (qué pasa, qué haces tú, al cierre)", () => {
    renderWithProviders(<GameHud room={makeRoomView()} showRole />);
    fireEvent.click(screen.getByRole("button", { name: /Delación: qué es/ }));
    expect(screen.getByText(/Los buitres eligen a quién entregar/)).toBeInTheDocument();
    expect(screen.getByText(/Esta noche puedes caer/)).toBeInTheDocument();
  });

  it("el «?» abre la ficha del paso ACTUAL y desde ella se llega a la guía completa", () => {
    renderWithProviders(<GameHud room={makeRoomView()} showRole />);
    fireEvent.click(screen.getByRole("button", { name: "Qué hago ahora" }));
    expect(screen.getByText(/Hazlo lo mejor que puedas/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ver la guía completa" }));
    expect(screen.getByText("2 · Cómo se gana")).toBeInTheDocument();
    expect(screen.getByText("4 · Cómo se cae")).toBeInTheDocument();
  });

  it("la ficha distingue rol: al buitre en el golpe le habla de robar y del Confidente", () => {
    const room = makeRoomView({
      self: { ...makeRoomView().self, role: "vulture", vault: { cutMax: 100, cut: null } },
      vulture: { allyIds: [], canRecruit: false },
    });
    renderWithProviders(<GameHud room={room} showRole />);
    fireEvent.click(screen.getByRole("button", { name: "Qué hago ahora" }));
    expect(screen.getByText(/Eliges cuánto robar esta noche/)).toBeInTheDocument();
    expect(screen.getByText(/Confidente te delate/)).toBeInTheDocument();
  });

  it("al honrado, en el mismo paso, no le habla de robar", () => {
    const room = makeRoomView({
      self: { ...makeRoomView().self, recon: undefined, codeLock: undefined },
    });
    renderWithProviders(<GameHud room={room} showRole />);
    fireEvent.click(screen.getByRole("button", { name: /Golpe: qué es/ }));
    expect(screen.getByText(/Pones tu parte entera/)).toBeInTheDocument();
    expect(screen.getByText(/los buitres deciden a quién delatar/)).toBeInTheDocument();
    expect(screen.queryByText(/cuánto robar/)).not.toBeInTheDocument();
  });

  it("en una primera partida, la 1.ª vez en un paso abre la tarjeta de entrada", () => {
    localStorage.removeItem("ahj.learning.rooms");
    renderWithProviders(<GameHud room={makeRoomView({ code: "NEW001" })} showRole />);
    expect(screen.getByRole("button", { name: "Entendido" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));
    expect(localStorage.getItem("ahj.intro.NEW001.recon")).toBe("1");
  });

  it("partidas siguientes: sin tarjeta automática", () => {
    renderWithProviders(<GameHud room={makeRoomView({ code: "OLD001" })} showRole />);
    expect(screen.queryByRole("button", { name: "Entendido" })).not.toBeInTheDocument();
  });
});

describe("GameHud — guía corta: descubrir buitres, chat y Vigía", () => {
  beforeEach(() => setLocale("es"));

  it("la guía incluye cómo se descubre a un buitre, el consejo del chat y cuándo hay Vigía", () => {
    renderWithProviders(<GameHud room={makeRoomView()} showRole />);
    fireEvent.click(screen.getByRole("button", { name: /Quedáis 6/ }));
    expect(screen.getByText("5 · Cómo se descubre a un buitre")).toBeInTheDocument();
    expect(screen.getByText(/Usad el chat en todas las fases/)).toBeInTheDocument();
    expect(screen.getByText(/solo en partidas de 8 o más jugadores/)).toBeInTheDocument();
  });
});
