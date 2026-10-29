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

// Sin sesión: aquí se prueba el flujo de alta (email + nick + consentimiento).
// La creación directa con sesión ya iniciada (authedCreate) es otra ruta del componente.
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => ({ user: null }) }));

const register = vi.fn();
const login = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    api: {
      register: (...args: unknown[]) => register(...args),
      login: (...args: unknown[]) => login(...args),
    },
  };
});

beforeEach(() => {
  setLocale("es");
  navigate.mockReset();
  register.mockReset();
  login.mockReset();
  sessionStorage.clear();
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("Signup (mode=create)", () => {
  it("no envia el alta si no se aceptan los terminos", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });

    await user.type(screen.getByLabelText("Email"), "cerebro@banda.com");
    await user.type(screen.getByLabelText("Nickname"), "El Cerebro");
    await user.click(screen.getByRole("button", { name: "Crear cuenta y verificar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("debes aceptar los términos");
    expect(register).not.toHaveBeenCalled();
  });

  it("rechaza un email invalido con el mensaje del contrato", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });

    await user.type(screen.getByLabelText("Email"), "no-es-email");
    await user.type(screen.getByLabelText("Nickname"), "El Cerebro");
    await user.click(screen.getByLabelText("Acepto los términos y la privacidad"));
    await user.click(screen.getByLabelText("Confirmo que tengo 14 años o más"));
    await user.click(screen.getByRole("button", { name: "Crear cuenta y verificar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("email inválido");
    expect(register).not.toHaveBeenCalled();
  });

  it("no envia el alta si no se confirma la edad minima (age gate 14+)", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });

    await user.type(screen.getByLabelText("Email"), "cerebro@banda.com");
    await user.type(screen.getByLabelText("Nickname"), "El Cerebro");
    await user.click(screen.getByLabelText("Acepto los términos y la privacidad"));
    // NO marcamos la casilla de edad.
    await user.click(screen.getByRole("button", { name: "Crear cuenta y verificar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "debes confirmar que tienes 14 años",
    );
    expect(register).not.toHaveBeenCalled();
  });

  it("envia el alta valida y navega a revisar el correo", async () => {
    register.mockResolvedValue({ ok: true, devLink: "http://x/auth/verify?token=abc" });
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="create" />, { route: "/signup" });

    await user.type(screen.getByLabelText("Email"), "cerebro@banda.com");
    await user.type(screen.getByLabelText("Nickname"), "El Cerebro");
    await user.click(screen.getByLabelText("Acepto los términos y la privacidad"));
    await user.click(screen.getByLabelText("Confirmo que tengo 14 años o más"));
    await user.click(screen.getByRole("button", { name: "Crear cuenta y verificar" }));

    await waitFor(() => expect(register).toHaveBeenCalledTimes(1));
    // Guarda la sala pendiente (config del host) para crearla al verificar.
    expect(sessionStorage.getItem("honor:pendingRoom")).toContain("phaseDurationMinutes");
    expect(navigate).toHaveBeenCalledWith("/check-email", expect.anything());
  });
});

describe("Signup (mode=login)", () => {
  it("solo pide email (sin nick ni terminos) y llama a login", async () => {
    login.mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    renderWithProviders(<Signup mode="login" />, { route: "/login" });

    expect(screen.queryByLabelText("Nickname")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Email"), "viuda@banda.com");
    await user.click(screen.getByRole("button", { name: "Enviar enlace de acceso" }));

    await waitFor(() => expect(login).toHaveBeenCalledTimes(1));
    expect(register).not.toHaveBeenCalled();
  });
});
