import { ApiError } from "@/lib/api";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthProvider";

const me = vi.fn();
const logout = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, api: { me: () => me(), logout: () => logout() } };
});

function Probe() {
  const { user, loading, logout: doLogout } = useAuth();
  return (
    <div>
      <span>{loading ? "loading" : user ? `user:${user.nickname}` : "anon"}</span>
      <button type="button" onClick={() => void doLogout()}>
        salir
      </button>
    </div>
  );
}

beforeEach(() => {
  me.mockReset();
  logout.mockReset();
});

afterEach(() => vi.clearAllMocks());

describe("AuthProvider", () => {
  it("fija el usuario tras /auth/me con exito", async () => {
    me.mockResolvedValue({ userId: "u1", nickname: "El Cerebro" });
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByText("user:El Cerebro")).toBeInTheDocument());
  });

  it("queda anonimo ante 401", async () => {
    me.mockRejectedValue(new ApiError("no autenticado", 401));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByText("anon")).toBeInTheDocument());
  });

  it("logout limpia el usuario", async () => {
    me.mockResolvedValue({ userId: "u1", nickname: "Host" });
    logout.mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByText("user:Host")).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "salir" }));
    await waitFor(() => expect(screen.getByText("anon")).toBeInTheDocument());
    expect(logout).toHaveBeenCalled();
  });

  it("useAuth fuera del provider lanza", () => {
    // Silenciamos el error de consola esperado de React.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/AuthProvider/);
    spy.mockRestore();
  });
});
