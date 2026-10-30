import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileSetup } from "./ProfileSetup";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => vi.fn() };
});

const setUser = vi.fn();
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => ({ setUser }) }));

const completeProfile = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, api: { completeProfile: (...a: unknown[]) => completeProfile(...a) } };
});

const routeAfterAuth = vi.fn();
vi.mock("@/lib/postAuth", () => ({ routeAfterAuth: (...a: unknown[]) => routeAfterAuth(...a) }));

beforeEach(() => {
  setLocale("es");
  vi.clearAllMocks();
});
afterEach(() => vi.clearAllMocks());

describe("ProfileSetup (alta: nick + términos)", () => {
  it("rechaza sin aceptar los términos (no llama a completeProfile)", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProfileSetup token="tok" />, { route: "/auth/verify" });

    await user.type(screen.getByLabelText("Nickname"), "El Cerebro");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("debes aceptar los términos");
    expect(completeProfile).not.toHaveBeenCalled();
  });

  it("con nick + términos → completeProfile(token, {nick, consentTerms}) y encamina", async () => {
    completeProfile.mockResolvedValue({ userId: "u1", nickname: "El Cerebro", roomCode: "ABCD" });
    const user = userEvent.setup();
    renderWithProviders(<ProfileSetup token="tok" roomCode="ABCD" />, { route: "/auth/verify" });

    await user.type(screen.getByLabelText("Nickname"), "El Cerebro");
    await user.click(screen.getByLabelText(/Acepto los términos/));
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() =>
      expect(completeProfile).toHaveBeenCalledWith("tok", {
        nickname: "El Cerebro",
        consentTerms: true,
      }),
    );
    expect(setUser).toHaveBeenCalledWith({ userId: "u1", nickname: "El Cerebro" });
    expect(routeAfterAuth).toHaveBeenCalled();
  });
});
