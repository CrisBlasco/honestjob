import { ApiError } from "@/lib/api";
import { setLocale } from "@/lib/i18n";
import { savePendingRoom } from "@/lib/pendingRoom";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Verify } from "./Verify";

const navigate = vi.fn();
let search = "?token=good";
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigate,
    useSearchParams: () => [new URLSearchParams(search)],
  };
});

const verify = vi.fn();
const createRoom = vi.fn();
const joinRoom = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    api: {
      verify: (...a: unknown[]) => verify(...a),
      createRoom: (...a: unknown[]) => createRoom(...a),
      joinRoom: (...a: unknown[]) => joinRoom(...a),
    },
  };
});

const setUser = vi.fn();
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => ({ setUser }) }));

beforeEach(() => {
  setLocale("es");
  search = "?token=good";
  navigate.mockReset();
  verify.mockReset();
  createRoom.mockReset();
  joinRoom.mockReset();
  setUser.mockReset();
  sessionStorage.clear();
});

afterEach(() => vi.clearAllMocks());

describe("Verify", () => {
  it("host con sala pendiente: verifica, crea la sala y va al lobby", async () => {
    verify.mockResolvedValue({ userId: "u1", nickname: "El Cerebro" });
    createRoom.mockResolvedValue({ code: "AB9Z4Q" });
    savePendingRoom({ code: "AB9Z4Q", phaseDurationMinutes: 480, lookoutEnabled: false });

    renderWithProviders(<Verify />, { route: "/auth/verify?token=good" });

    await waitFor(() => expect(createRoom).toHaveBeenCalledWith("AB9Z4Q", expect.anything()));
    expect(navigate).toHaveBeenCalledWith("/room/AB9Z4Q", { replace: true });
    expect(setUser).toHaveBeenCalledWith({ userId: "u1", nickname: "El Cerebro" });
  });

  it("invitado con roomCode: verifica, se une y va al lobby", async () => {
    verify.mockResolvedValue({ userId: "u2", nickname: "El Nene", roomCode: "ab9z4q" });
    joinRoom.mockResolvedValue({ code: "AB9Z4Q" });

    renderWithProviders(<Verify />, { route: "/auth/verify?token=good" });

    await waitFor(() => expect(joinRoom).toHaveBeenCalledWith("AB9Z4Q"));
    expect(navigate).toHaveBeenCalledWith("/room/AB9Z4Q", { replace: true });
  });

  it("sin sala pendiente ni roomCode: va al inicio", async () => {
    verify.mockResolvedValue({ userId: "u3", nickname: "Suelto" });
    renderWithProviders(<Verify />, { route: "/auth/verify?token=good" });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith("/", { replace: true }));
  });

  it("token caducado: muestra el error y ofrece reenviar", async () => {
    verify.mockRejectedValue(new ApiError("enlace caducado o ya usado", 400));
    renderWithProviders(<Verify />, { route: "/auth/verify?token=bad" });
    expect(await screen.findByRole("alert")).toHaveTextContent("enlace caducado");
    expect(screen.getByRole("button", { name: "Enviar uno nuevo" })).toBeInTheDocument();
  });

  it("sin token: muestra error sin llamar a verify", async () => {
    search = "";
    renderWithProviders(<Verify />, { route: "/auth/verify" });
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(verify).not.toHaveBeenCalled();
  });
});
