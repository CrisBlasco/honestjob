import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { PublicPlayer, RoomView } from "@repo/contract";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Lobby } from "./Lobby";

const navigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => navigate, useParams: () => ({ code: "AB9Z4Q" }) };
});

let currentUser: { userId: string; nickname: string } | null = null;
vi.mock("@/providers/AuthProvider", () => ({
  useAuth: () => ({ user: currentUser }),
}));

let roomData: RoomView | undefined;
const startMutate = vi.fn();
const seedMutate = vi.fn();
const leaveMutate = vi.fn();
const closeMutate = vi.fn();
vi.mock("@/hooks/useRoom", () => ({
  useRoom: () => ({ data: roomData, isLoading: false, isError: false, error: null }),
  useStartGame: () => ({ mutateAsync: startMutate, isPending: false }),
  useSeedBots: () => ({ mutate: seedMutate, isPending: false }),
  useLeaveRoom: () => ({ mutateAsync: leaveMutate, isPending: false }),
  useCloseRoom: () => ({ mutateAsync: closeMutate, isPending: false }),
}));

function makeRoom(players: PublicPlayer[], overrides?: Partial<RoomView>): RoomView {
  return {
    code: "AB9Z4Q",
    phase: "lobby",
    step: null,
    round: 0,
    deadline: null,
    config: {
      vulturesCount: 0,
      phaseDurationMinutes: 480,
      crewsEnabled: false,
      lookoutEnabled: false,
      reconMinigame: "trivia",
      minPlayers: 5,
    },
    loot: 0,
    self: {
      id: players[0]?.id ?? "x",
      role: "loyal",
      isLookout: false,
      stashTotal: 0,
      heatTotal: 0,
      informantProbability: 0,
    },
    players,
    heist: null,
    votes: [],
    dossier: null,
    ...overrides,
  };
}

function players(n: number): PublicPlayer[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `u${i + 1}`,
    nickname: `Jugador ${i + 1}`,
    status: "alive" as const,
  }));
}

beforeEach(() => {
  setLocale("es");
  // La intro se abre sola al entrar: los tests de lobby parten de «No volver a mostrar» (ver su describe).
  localStorage.setItem("ahj.gameIntro.hidden", "1");
  navigate.mockReset();
  startMutate.mockReset();
  roomData = undefined;
  currentUser = null;
});

afterEach(() => vi.clearAllMocks());

describe("Lobby — gating del boton Empezar", () => {
  it("el host NO ve Empezar habilitado con menos de 5 jugadores", () => {
    currentUser = { userId: "u1", nickname: "Jugador 1" }; // host = primer jugador
    roomData = makeRoom(players(3));
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    const btn = screen.getByRole("button", { name: "Empezar partida" });
    expect(btn).toBeDisabled();
    expect(screen.getByText(/Faltan jugadores para empezar/)).toBeInTheDocument();
  });

  it("el host ve Empezar habilitado con 5+ jugadores", () => {
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = makeRoom(players(5));
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    expect(screen.getByRole("button", { name: "Empezar partida" })).toBeEnabled();
  });

  it("un jugador que NO es host no ve el boton Empezar", () => {
    currentUser = { userId: "u3", nickname: "Jugador 3" }; // no es players[0]
    roomData = makeRoom(players(5));
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    expect(screen.queryByRole("button", { name: "Empezar partida" })).not.toBeInTheDocument();
  });

  it("muestra la config read-only (duracion + Vigia) y NUNCA el nº de buitres", () => {
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = makeRoom(players(5), {
      config: {
        vulturesCount: 2,
        phaseDurationMinutes: 480,
        crewsEnabled: false,
        lookoutEnabled: true,
        reconMinigame: "trivia",
        minPlayers: 5,
      },
    });
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    expect(screen.getByText("8 h")).toBeInTheDocument();
    expect(screen.getByText("Vigía: sí")).toBeInTheDocument();
    // El nº de buitres (2) no debe aparecer en ningun sitio.
    expect(screen.queryByText("2")).not.toBeInTheDocument();
    expect(screen.getByText("La banda tendrá buitres.")).toBeInTheDocument();
  });

  it("navega a /play cuando la sala sale de lobby", () => {
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = makeRoom(players(5), { phase: "night", step: "reveal", round: 1 });
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    expect(navigate).toHaveBeenCalledWith("/room/AB9Z4Q/play", { replace: true });
  });
});

describe("Lobby — diálogo del Vigía con banda corta (<8)", () => {
  function roomLookoutShort() {
    return makeRoom(players(5), {
      config: {
        vulturesCount: 0,
        phaseDurationMinutes: 480,
        crewsEnabled: false,
        lookoutEnabled: true, // Vigía ON pero solo 5 jugadores (< LOOKOUT_MIN_PLAYERS = 8)
        reconMinigame: "trivia",
        minPlayers: 5,
      },
    });
  }

  it("al Empezar con Vigía ON y <8 → abre el diálogo en vez de arrancar", async () => {
    const user = userEvent.setup();
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = roomLookoutShort();
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("button", { name: "Empezar partida" }));

    expect(screen.getByText("El Vigía necesita más manos")).toBeInTheDocument();
    expect(screen.getByText(/una banda de 8 o más; ahora sois 5/)).toBeInTheDocument();
    expect(startMutate).not.toHaveBeenCalled(); // aún no arranca
  });

  it("«Quitar el Vigía y empezar» → arranca con disableLookout", async () => {
    const user = userEvent.setup();
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = roomLookoutShort();
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("button", { name: "Empezar partida" }));
    await user.click(screen.getByRole("button", { name: "Quitar el Vigía y empezar" }));

    expect(startMutate).toHaveBeenCalledWith({ disableLookout: true });
  });

  it("«Seguir esperando» → cierra el diálogo sin arrancar", async () => {
    const user = userEvent.setup();
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = roomLookoutShort();
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("button", { name: "Empezar partida" }));
    await user.click(screen.getByRole("button", { name: "Seguir esperando" }));

    expect(startMutate).not.toHaveBeenCalled();
    expect(screen.queryByText("El Vigía necesita más manos")).not.toBeInTheDocument();
  });

  it("con Vigía ON y 8 jugadores → arranca directo (sin diálogo)", async () => {
    const user = userEvent.setup();
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = makeRoom(players(8), {
      config: {
        vulturesCount: 0,
        phaseDurationMinutes: 480,
        crewsEnabled: false,
        lookoutEnabled: true,
        reconMinigame: "trivia",
        minPlayers: 5,
      },
    });
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("button", { name: "Empezar partida" }));

    expect(screen.queryByText("El Vigía necesita más manos")).not.toBeInTheDocument();
    expect(startMutate).toHaveBeenCalledWith(undefined);
  });
});

describe("Lobby — cerrar / abandonar (2026-11-05)", () => {
  it("el host ve ‹Cerrar la sala› y NO ‹Salir del lobby›", () => {
    currentUser = { userId: "u1", nickname: "Jugador 1" }; // host = primer jugador
    roomData = makeRoom(players(3));
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    expect(screen.getByRole("button", { name: "Cerrar la sala" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salir del lobby" })).not.toBeInTheDocument();
  });

  it("el host cierra: tras confirmar en el diálogo se llama a closeRoom", async () => {
    const user = userEvent.setup();
    currentUser = { userId: "u1", nickname: "Jugador 1" };
    roomData = makeRoom(players(3));
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("button", { name: "Cerrar la sala" }));
    // En el diálogo, el botón de confirmación (destructivo) dispara el cierre.
    await user.click(screen.getByRole("button", { name: "Sí, cerrar" }));
    expect(closeMutate).toHaveBeenCalled();
  });

  it("un jugador no-host ve ‹Salir del lobby› y al pulsarlo llama a leaveRoom", async () => {
    const user = userEvent.setup();
    currentUser = { userId: "u2", nickname: "Jugador 2" }; // NO es players[0]
    roomData = makeRoom(players(3));
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    expect(screen.queryByRole("button", { name: "Cerrar la sala" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Salir del lobby" }));
    expect(leaveMutate).toHaveBeenCalled();
  });
});

describe("Lobby — intro del juego", () => {
  beforeEach(() => {
    localStorage.removeItem("ahj.gameIntro.hidden");
    currentUser = { userId: "u2", nickname: "Jugador 2" };
    roomData = makeRoom(players(3));
  });

  it("se abre sola al entrar con los 4 puntos y sin revelar el rol", () => {
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    const dialog = screen.getByRole("dialog", { name: "Cómo funciona el juego" });
    expect(dialog).toHaveTextContent("Sois una banda de ladrones.");
    expect(dialog).toHaveTextContent("Entre vosotros hay buitres.");
    expect(dialog).toHaveTextContent("Cada día votáis a quién echar.");
    expect(dialog).toHaveTextContent("Cómo se gana.");
    // Texto neutro: igual para todos, sin el rol del jugador.
    expect(dialog).not.toHaveTextContent(/eres (honrado|buitre)/i);
  });

  it("«No volver a mostrar» la oculta en este dispositivo", async () => {
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("checkbox", { name: "No volver a mostrar" }));
    await user.click(screen.getByRole("button", { name: "Entendido" }));
    expect(localStorage.getItem("ahj.gameIntro.hidden")).toBe("1");
    unmount();

    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("cerrar sin marcar la casilla la vuelve a mostrar la próxima vez", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });

    await user.click(screen.getByRole("button", { name: "Entendido" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(localStorage.getItem("ahj.gameIntro.hidden")).toBeNull();
  });

  it("el «?» de la cabecera la reabre aunque esté oculta, y se puede reactivar", async () => {
    localStorage.setItem("ahj.gameIntro.hidden", "1");
    const user = userEvent.setup();
    renderWithProviders(<Lobby />, { route: "/room/AB9Z4Q" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cómo funciona el juego" }));
    const box = screen.getByRole("checkbox", { name: "No volver a mostrar" });
    expect(box).toBeChecked();
    await user.click(box);
    await user.click(screen.getByRole("button", { name: "Entendido" }));
    expect(localStorage.getItem("ahj.gameIntro.hidden")).toBeNull();
  });
});
