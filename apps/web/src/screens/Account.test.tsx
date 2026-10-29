import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Account } from "./Account";

const navigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => navigate };
});

const deleteAccount = vi.fn();
let authState: { user: unknown; deleteAccount: () => Promise<void> } = {
  user: { userId: "u1", nickname: "El Cerebro" },
  deleteAccount,
};
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => authState }));

beforeEach(() => {
  setLocale("es");
  navigate.mockReset();
  deleteAccount.mockReset();
  authState = { user: { userId: "u1", nickname: "El Cerebro" }, deleteAccount };
});

afterEach(() => vi.clearAllMocks());

describe("Account", () => {
  it("muestra el nickname y la seccion de borrado", () => {
    renderWithProviders(<Account />, { route: "/cuenta" });
    expect(screen.getByText(/El Cerebro/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Borrar mi cuenta" })).toBeInTheDocument();
  });

  it("pide confirmacion y, al confirmar, borra y vuelve a la landing", async () => {
    deleteAccount.mockResolvedValue(undefined);
    const user = userEvent.setup();
    renderWithProviders(<Account />, { route: "/cuenta" });

    await user.click(screen.getByRole("button", { name: "Borrar mi cuenta" }));
    // Dialogo de confirmacion.
    const confirm = await screen.findByRole("button", { name: "Sí, borrar mi cuenta" });
    await user.click(confirm);

    await waitFor(() => expect(deleteAccount).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith("/", { replace: true });
  });

  it("muestra error si el borrado falla y NO navega", async () => {
    deleteAccount.mockRejectedValue(new Error("boom"));
    const user = userEvent.setup();
    renderWithProviders(<Account />, { route: "/cuenta" });

    await user.click(screen.getByRole("button", { name: "Borrar mi cuenta" }));
    await user.click(await screen.findByRole("button", { name: "Sí, borrar mi cuenta" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo borrar la cuenta");
    expect(navigate).not.toHaveBeenCalled();
  });
});
