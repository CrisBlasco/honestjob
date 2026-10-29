import { setLocale } from "@/lib/i18n";
import { LEGAL_PLACEHOLDERS } from "@/lib/legalContent";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Privacy } from "./Privacy";
import { Terms } from "./Terms";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => vi.fn() };
});
// Sin sesion: el footer omite el enlace de cuenta.
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => ({ user: null }) }));

beforeEach(() => setLocale("es"));

describe("Politica de Privacidad", () => {
  it("renderiza el contenido RGPD especifico del proyecto (es)", () => {
    renderWithProviders(<Privacy />, { route: "/privacidad" });
    expect(screen.getByRole("heading", { name: "Política de Privacidad" })).toBeInTheDocument();
    expect(screen.getByText("1. Responsable del tratamiento")).toBeInTheDocument();
    // Subprocesadores concretos y residencia UE.
    expect(screen.getByText(/Cloudflare/)).toBeInTheDocument();
    expect(screen.getByText(/Resend/)).toBeInTheDocument();
    // Age gate 14.
    expect(screen.getByText(/14 años/)).toBeInTheDocument();
    // Aviso de plantilla visible.
    expect(screen.getByRole("note")).toHaveTextContent(/plantilla a revisar por un profesional/i);
    // Placeholder del responsable visible (sin rellenar).
    expect(
      screen.getByText(new RegExp(LEGAL_PLACEHOLDERS.controllerName.slice(2, 10))),
    ).toBeTruthy();
  });

  it("renderiza en ingles cuando el locale es en", () => {
    setLocale("en");
    renderWithProviders(<Privacy />, { route: "/privacy" });
    expect(screen.getByRole("heading", { name: "Privacy Policy" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Data processors and data residency/i }),
    ).toBeInTheDocument();
  });
});

describe("Terminos de Uso", () => {
  it("renderiza terminos con IP propia y sin dinero real (es)", () => {
    renderWithProviders(<Terms />, { route: "/terminos" });
    expect(screen.getByRole("heading", { name: "Términos de Uso" })).toBeInTheDocument();
    expect(screen.getByText(/No está afiliado.*The Traitors/)).toBeInTheDocument();
    expect(screen.getByText(/no hay dinero real ni apuestas/)).toBeInTheDocument();
  });

  it("renderiza en ingles cuando el locale es en", () => {
    setLocale("en");
    renderWithProviders(<Terms />, { route: "/terms" });
    expect(screen.getByRole("heading", { name: "Terms of Use" })).toBeInTheDocument();
  });
});
