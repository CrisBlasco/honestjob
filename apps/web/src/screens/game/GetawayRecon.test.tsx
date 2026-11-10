import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { GetawaySelfView } from "@repo/contract";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GetawayRecon, getawaySessionKey } from "./GetawayRecon";
import { makeRoomView } from "./testFixtures";

const track: GetawaySelfView["track"] = {
  lanes: 3,
  startLane: 1,
  viewDistance: 100,
  startSpeed: 100,
  maxSpeed: 100,
  acceleration: 0,
  rows: [{ at: 100, blocked: [1] }],
  checkpoints: [50, 150, 200, 225, 250],
};
const base: GetawaySelfView = { track, started: false, startedAt: null, finished: false };
const roomWith = (getaway: GetawaySelfView) =>
  makeRoomView({ round: 2, self: { ...makeRoomView().self, getaway } });
const key = getawaySessionKey("AB9Z4Q", 2, makeRoomView().self.id);

function renderRecon(getaway: GetawaySelfView, handlers: Partial<Record<string, () => void>> = {}) {
  return renderWithProviders(
    <GetawayRecon
      room={roomWith(getaway)}
      pending={false}
      onStart={handlers.onStart ?? vi.fn()}
      onFinish={vi.fn()}
      onChooseWatch={vi.fn()}
      onRecapDone={handlers.onRecapDone ?? vi.fn()}
    />,
  );
}

beforeEach(() => {
  setLocale("es");
  localStorage.clear();
});

describe("GetawayRecon — La Huida en el juego", () => {
  it("intro → Arrancar: avisa al servidor, guarda la salida en el móvil y pinta la carretera", async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    renderRecon(base, { onStart });
    expect(screen.getByText(/ruta de escape/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Arrancar" }));
    expect(onStart).toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem(key) ?? "{}")).toMatchObject({ inputs: [] });
    expect(screen.getByRole("img", { name: "Carretera de la huida" })).toBeInTheDocument();
  });

  it("tras recargar a mitad de carrera, sigue la carrera (no vuelve a la intro)", () => {
    localStorage.setItem(key, JSON.stringify({ startAt: Date.now() - 500, inputs: [] }));
    renderRecon({ ...base, started: true, startedAt: Date.now() - 3500 });
    expect(screen.queryByRole("button", { name: "Arrancar" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Carretera de la huida" })).toBeInTheDocument();
  });

  it("ya cerrada en el servidor: resultado re-simulado y Continuar", async () => {
    const user = userEvent.setup();
    const onRecapDone = vi.fn();
    renderRecon(
      {
        ...base,
        started: true,
        startedAt: 1,
        finished: true,
        result: { hits: 3, asked: 5, tickets: 3 },
      },
      { onRecapDone },
    );
    expect(screen.getByText("Pasaste 3 de 5 controles.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onRecapDone).toHaveBeenCalled();
  });
});
