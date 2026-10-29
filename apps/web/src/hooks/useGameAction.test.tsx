import type { RoomView } from "@repo/contract";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeRoomView } from "../screens/game/testFixtures";
import { roomQueryKey, useGameAction } from "./useRoom";

const action = vi.fn();
const viewBoard = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    api: {
      action: (...a: unknown[]) => action(...a),
      viewBoard: (...a: unknown[]) => viewBoard(...a),
    },
  };
});

let client: QueryClient;
function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  action.mockReset();
  viewBoard.mockReset();
  client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
});

afterEach(() => vi.clearAllMocks());

describe("useGameAction", () => {
  it("propone la accion y vuelca la vista nueva en la cache de la sala", async () => {
    const newView: RoomView = makeRoomView({ step: "vault" });
    action.mockResolvedValue(newView);

    const { result } = renderHook(() => useGameAction("AB9Z4Q"), { wrapper });
    result.current.mutate({ type: "submitRecon", answers: [{ questionId: "q1", optionIndex: 0 }] });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(action).toHaveBeenCalledWith("AB9Z4Q", {
      type: "submitRecon",
      answers: [{ questionId: "q1", optionIndex: 0 }],
    });
    // La cache de la sala ahora refleja la vista devuelta por el DO.
    expect(client.getQueryData<RoomView>(roomQueryKey("AB9Z4Q"))?.step).toBe("vault");
  });
});
