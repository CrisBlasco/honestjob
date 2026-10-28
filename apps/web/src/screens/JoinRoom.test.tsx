import { ApiError } from "@/lib/api";
import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { JoinRoom } from "./JoinRoom";

const navigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => navigate };
});

const joinRoom = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, api: { joinRoom: (...a: unknown[]) => joinRoom(...a) } };
});

// Usuario con sesion activa (para probar el camino de join directo).
vi.mock("@/providers/AuthProvider", () => ({
  useAuth: () => ({ user: { userId: "u1", nickname: "La Viuda" } }),
}));

beforeEach(() => {
  setLocale("es");
  navigate.mockReset();
  joinRoom.mockReset();
});

afterEach(() => vi.clearAllMocks());

describe("JoinRoom", () => {
  it("deshabilita el boton con un codigo de formato invalido", async () => {
    const user = userEvent.setup();
    renderWithProviders(<JoinRoom />, { route: "/join" });

    await user.type(screen.getByLabelText("Código de sala"), "AB");
    expect(screen.getByRole("button", { name: "Entrar a la sala" })).toBeDisabled();
  });

  it("une con exito y navega a la sala", async () => {
    joinRoom.mockResolvedValue({ code: "AB9Z4Q" });
    const user = userEvent.setup();
    renderWithProviders(<JoinRoom />, { route: "/join" });

    await user.type(screen.getByLabelText("Código de sala"), "ab9z4q");
    await user.click(screen.getByRole("button", { name: "Entrar a la sala" }));

    expect(joinRoom).toHaveBeenCalledWith("AB9Z4Q");
    expect(navigate).toHaveBeenCalledWith("/room/AB9Z4Q");
  });

  it("muestra copy seco cuando el codigo no existe (404)", async () => {
    joinRoom.mockRejectedValue(new ApiError("el código no existe", 404));
    const user = userEvent.setup();
    renderWithProviders(<JoinRoom />, { route: "/join" });

    await user.type(screen.getByLabelText("Código de sala"), "ABCD");
    await user.click(screen.getByRole("button", { name: "Entrar a la sala" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("El código no existe");
  });

  it("muestra copy seco cuando la partida ya empezo (409)", async () => {
    joinRoom.mockRejectedValue(new ApiError("la partida ya empezó", 409));
    const user = userEvent.setup();
    renderWithProviders(<JoinRoom />, { route: "/join" });

    await user.type(screen.getByLabelText("Código de sala"), "ABCD");
    await user.click(screen.getByRole("button", { name: "Entrar a la sala" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("La partida ya empezó");
  });
});
