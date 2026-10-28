import { HelpNote } from "@/components/HelpNote";
import { setLocale } from "@/lib/i18n";
import { RequireAuth } from "@/providers/RequireAuth";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameStarted } from "./GameStarted";
import { Landing } from "./Landing";

const navigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigate,
    useParams: () => ({ code: "AB9Z4Q" }),
    Navigate: ({ to }: { to: string }) => <div>redirect:{to}</div>,
  };
});

let authState: { user: unknown; loading: boolean; logout: () => void } = {
  user: null,
  loading: false,
  logout: vi.fn(),
};
vi.mock("@/providers/AuthProvider", () => ({ useAuth: () => authState }));

beforeEach(() => {
  setLocale("es");
  navigate.mockReset();
  authState = { user: null, loading: false, logout: vi.fn() };
});

afterEach(() => vi.clearAllMocks());

describe("Landing", () => {
  it("muestra los CTAs y navega al crear/unirse", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Landing />, { route: "/" });
    await user.click(screen.getByRole("button", { name: /Crear partida/ }));
    expect(navigate).toHaveBeenCalledWith("/signup");
    await user.click(screen.getByRole("button", { name: /Unirme con código/ }));
    expect(navigate).toHaveBeenCalledWith("/join");
  });

  it("saluda al usuario con sesion", () => {
    authState = { user: { userId: "u1", nickname: "El Cerebro" }, loading: false, logout: vi.fn() };
    renderWithProviders(<Landing />, { route: "/" });
    expect(screen.getByText(/El Cerebro/)).toBeInTheDocument();
  });
});

describe("GameStarted", () => {
  it("muestra el mensaje puente y el codigo", () => {
    renderWithProviders(<GameStarted />, { route: "/room/AB9Z4Q/started" });
    expect(screen.getByText("La partida ha empezado")).toBeInTheDocument();
    expect(screen.getByText("AB9Z4Q")).toBeInTheDocument();
  });
});

describe("RequireAuth", () => {
  it("redirige a login sin sesion, arrastrando el codigo de sala", () => {
    authState = { user: null, loading: false, logout: vi.fn() };
    renderWithProviders(
      <RequireAuth>
        <div>contenido protegido</div>
      </RequireAuth>,
      { route: "/room/AB9Z4Q" },
    );
    expect(screen.getByText("redirect:/login?code=AB9Z4Q")).toBeInTheDocument();
  });

  it("muestra el contenido con sesion", () => {
    authState = { user: { userId: "u1", nickname: "x" }, loading: false, logout: vi.fn() };
    renderWithProviders(
      <RequireAuth>
        <div>contenido protegido</div>
      </RequireAuth>,
      { route: "/room/AB9Z4Q" },
    );
    expect(screen.getByText("contenido protegido")).toBeInTheDocument();
  });
});

describe("HelpNote", () => {
  it("despliega la ayuda al pulsar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<HelpNote copyKey="ayuda-lobby-todos" />, { route: "/" });
    expect(screen.queryByText(/La banda se reúne/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Cómo se juega/ }));
    expect(screen.getByText(/La banda se reúne/)).toBeInTheDocument();
  });
});
