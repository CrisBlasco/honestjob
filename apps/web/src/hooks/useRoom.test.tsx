import { ApiError } from "@/lib/api";
import { createRoomWithRetry } from "@/lib/roomCode";
import type { PublicPlayer, RoomView } from "@repo/contract";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCreateRoom, useRoom } from "./useRoom";

const viewRoom = vi.fn();
const createRoom = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    api: {
      viewRoom: (...a: unknown[]) => viewRoom(...a),
      createRoom: (...a: unknown[]) => createRoom(...a),
    },
  };
});

function roomWith(players: PublicPlayer[]): RoomView {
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
      id: "u1",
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
  };
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  viewRoom.mockReset();
  createRoom.mockReset();
});

afterEach(() => vi.clearAllMocks());

describe("useRoom (polling)", () => {
  it("refleja los nuevos jugadores de players[] en cada refetch", async () => {
    viewRoom
      .mockResolvedValueOnce(roomWith([{ id: "u1", nickname: "Host", status: "alive" }]))
      .mockResolvedValue(
        roomWith([
          { id: "u1", nickname: "Host", status: "alive" },
          { id: "u2", nickname: "Invitada", status: "alive" },
        ]),
      );

    const { result } = renderHook(() => useRoom("AB9Z4Q"), { wrapper });

    await waitFor(() => expect(result.current.data?.players).toHaveLength(1));

    // Fuerza un refetch (simula el siguiente poll) y comprueba que llega el 2º jugador.
    await result.current.refetch();
    await waitFor(() => expect(result.current.data?.players).toHaveLength(2));
    expect(result.current.data?.players[1]?.nickname).toBe("Invitada");
  });

  it("no consulta si no hay codigo", () => {
    renderHook(() => useRoom(undefined), { wrapper });
    expect(viewRoom).not.toHaveBeenCalled();
  });
});

describe("useCreateRoom", () => {
  it("crea la sala y resuelve al codigo generado", async () => {
    createRoom.mockResolvedValue(roomWith([]));
    const { result } = renderHook(() => useCreateRoom(), { wrapper });

    const code = await result.current.mutateAsync({
      phaseDurationMinutes: 480,
      lookoutEnabled: false,
    });
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
    expect(createRoom).toHaveBeenCalledTimes(1);
  });
});

describe("createRoomWithRetry integra con ApiError", () => {
  it("reintenta ante 409", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new ApiError("la sala ya existe", 409))
      .mockResolvedValueOnce(undefined);
    await expect(createRoomWithRetry(fn)).resolves.toMatch(/^[A-Z0-9]{6}$/);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
