import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Signup } from "./Signup";

const navigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => navigate };
});

// Sin sesión: se prueba el primer paso "email primero". El nick + términos se piden DESPUÉS de verificar
// el email (ProfileSetup), solo si la cuenta es nueva.
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => ({ user: null }) }));

const requestLink = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, api: { requestLink: (...args: unknown[]) => requestLink(...args) } };
});

beforeEach(() => {
  setLocale("es");
  navigate.mockReset();
  requestLink.mockReset();
  sessionStorage.clear();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("Signup — email primero", () => {
  it("create: NO pide nick ni términos (eso va tras verificar el email)", () => {
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });
    expect(screen.queryByLabelText("Nickname")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Acepto los términos/)).not.toBeInTheDocument();
  });

  it("rechaza un email inválido con el mensaje del contrato", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });

    await user.type(screen.getByLabelText("Email"), "no-es-email");
    await user.click(screen.getByRole("button", { name: "Enviar enlace de acceso" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("email inválido");
    expect(requestLink).not.toHaveBeenCalled();
  });

  it("create: envía el enlace, guarda la sala pendiente y navega a revisar el correo", async () => {
    requestLink.mockResolvedValue({ ok: true, devLink: "http://x/auth/verify?token=abc" });
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });

    await user.type(screen.getByLabelText("Email"), "cerebro@banda.com");
    await user.click(screen.getByRole("button", { name: "Enviar enlace de acceso" }));

    await waitFor(() => expect(requestLink).toHaveBeenCalledTimes(1));
    // Guarda la sala pendiente (config del host) para crearla al verificar.
    expect(sessionStorage.getItem("honor:pendingRoom")).toContain("phaseDurationMinutes");
    expect(navigate).toHaveBeenCalledWith("/check-email", expect.anything());
  });

  it("login: solo pide email (sin nick ni términos) y llama a requestLink", async () => {
    requestLink.mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="login" />, { route: "/login" });

    expect(screen.queryByLabelText("Nickname")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Email"), "viuda@banda.com");
    await user.click(screen.getByRole("button", { name: "Enviar enlace de acceso" }));

    await waitFor(() => expect(requestLink).toHaveBeenCalledTimes(1));
  });
});
