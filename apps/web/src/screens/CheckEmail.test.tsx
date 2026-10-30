import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CheckEmail } from "./CheckEmail";

let locationState: unknown = { email: "cerebro@banda.com", devLink: null };
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ state: locationState }),
  };
});

const requestLink = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, api: { requestLink: (...a: unknown[]) => requestLink(...a) } };
});

beforeEach(() => {
  setLocale("es");
  requestLink.mockReset();
  locationState = { email: "cerebro@banda.com", devLink: null };
  vi.useRealTimers();
});

afterEach(() => vi.clearAllMocks());

describe("CheckEmail", () => {
  it("enmascara el email", () => {
    renderWithProviders(<CheckEmail />, { route: "/check-email" });
    expect(screen.getByText(/c\*\*\*@banda\.com/)).toBeInTheDocument();
  });

  it("el boton de reenviar arranca en cooldown (deshabilitado)", () => {
    renderWithProviders(<CheckEmail />, { route: "/check-email" });
    expect(screen.getByRole("button", { name: /Reenviar en/ })).toBeDisabled();
  });

  it("muestra el devLink reescrito a ruta relativa (abre la SPA en el origen de la app)", () => {
    // El Worker arma el devLink con su propio origen (:8787); el front lo reescribe a ruta
    // relativa para que abra la pantalla Verify de la SPA y la cookie quede en el origen correcto.
    locationState = {
      email: "cerebro@banda.com",
      devLink: "http://localhost:8787/auth/verify?token=abc",
    };
    renderWithProviders(<CheckEmail />, { route: "/check-email" });
    expect(screen.getByRole("link", { name: /Enlace de desarrollo/ })).toHaveAttribute(
      "href",
      "/auth/verify?token=abc",
    );
  });

  it("reenvia tras agotar el cooldown", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup();
    requestLink.mockResolvedValue({ ok: true, devLink: "http://x/auth/verify?token=z" });
    renderWithProviders(<CheckEmail />, { route: "/check-email" });

    await vi.advanceTimersByTimeAsync(61000);
    const btn = screen.getByRole("button", { name: "Reenviar enlace" });
    await user.click(btn);
    await waitFor(() => expect(requestLink).toHaveBeenCalledWith({ email: "cerebro@banda.com" }));
    vi.useRealTimers();
  });
});
