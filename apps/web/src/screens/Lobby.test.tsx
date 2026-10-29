import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { PublicPlayer, RoomView } from "@repo/contract";
import { screen } from "@testing-library/react";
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
vi.mock("@/hooks/useRoom", () => ({
  useRoom: () => ({ data: roomData, isLoading: false, isError: false, error: null }),
  useStartGame: () => ({ mutateAsync: startMutate, isPending: false }),
  useSeedBots: () => ({ mutate: seedMutate, isPending: false }),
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
