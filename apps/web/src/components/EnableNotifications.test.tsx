import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EnableNotifications } from "./EnableNotifications";

// Mock de la capa de push: controlamos disponibilidad y el resultado de la suscripcion.
const pushSupported = vi.fn();
const getVapidPublicKey = vi.fn();
const getPushPermissionState = vi.fn();
const subscribeToPush = vi.fn();
vi.mock("@/lib/push", () => ({
  pushSupported: () => pushSupported(),
  getVapidPublicKey: () => getVapidPublicKey(),
  getPushPermissionState: () => getPushPermissionState(),
  subscribeToPush: () => subscribeToPush(),
}));

beforeEach(() => {
  setLocale("es");
  pushSupported.mockReset();
  getVapidPublicKey.mockReset();
  getPushPermissionState.mockReset();
  subscribeToPush.mockReset();
  getPushPermissionState.mockResolvedValue({
    supported: true,
    permission: "default",
    subscribed: false,
  });
});

afterEach(() => vi.clearAllMocks());

describe("EnableNotifications — visibilidad", () => {
  it("no muestra nada si el push no esta soportado", async () => {
    pushSupported.mockReturnValue(false);
    const { container } = renderWithProviders(<EnableNotifications />);
    // Tiempo para que resuelva la query; nunca debe aparecer el boton.
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Activar avisos" })).not.toBeInTheDocument();
    });
    expect(container).toBeEmptyDOMElement();
  });

  it("no muestra nada si el server no tiene clave VAPID (publicKey null)", async () => {
    pushSupported.mockReturnValue(true);
    getVapidPublicKey.mockResolvedValue(null);
    renderWithProviders(<EnableNotifications />);
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Activar avisos" })).not.toBeInTheDocument();
    });
  });

  it("no muestra nada si el jugador ya esta suscrito", async () => {
    pushSupported.mockReturnValue(true);
    getVapidPublicKey.mockResolvedValue("AQID");
    getPushPermissionState.mockResolvedValue({
      supported: true,
      permission: "granted",
      subscribed: true,
    });
    renderWithProviders(<EnableNotifications />);
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Activar avisos" })).not.toBeInTheDocument();
    });
  });

  it("muestra el boton si se puede activar", async () => {
    pushSupported.mockReturnValue(true);
    getVapidPublicKey.mockResolvedValue("AQID");
    renderWithProviders(<EnableNotifications />);
    expect(await screen.findByRole("button", { name: "Activar avisos" })).toBeInTheDocument();
  });

  it("al activar correctamente, llama a subscribeToPush y la tarjeta desaparece", async () => {
    pushSupported.mockReturnValue(true);
    getVapidPublicKey.mockResolvedValue("AQID");
    subscribeToPush.mockResolvedValue(true);
    renderWithProviders(<EnableNotifications />);

    const btn = await screen.findByRole("button", { name: "Activar avisos" });
    await userEvent.click(btn);

    expect(subscribeToPush).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /Activar avisos|Activando/ }),
      ).not.toBeInTheDocument();
    });
  });
});
