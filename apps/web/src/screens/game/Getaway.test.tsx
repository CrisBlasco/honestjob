import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { GetawayTrack } from "@repo/contract";
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Getaway } from "./Getaway";

/** 3 carriles a velocidad constante (100 u/s): fila a 1 s con el carril central cortado; meta a 2,5 s. */
const track: GetawayTrack = {
  lanes: 3,
  startLane: 1,
  viewDistance: 100,
  startSpeed: 100,
  maxSpeed: 100,
  acceleration: 0,
  rows: [{ at: 100, blocked: [1] }],
  checkpoints: [50, 150, 200, 225, 250],
};

let clock = 0;
const now = () => clock;
const frame = (ms: number) =>
  act(() => {
    clock += ms;
    vi.advanceTimersByTime(20);
  });

beforeEach(() => {
  setLocale("es");
  clock = -1500;
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout"] });
});
afterEach(() => vi.useRealTimers());

describe("Getaway — La Huida", () => {
  it("cuenta atrás → esquivar con ▶ → llega a la meta y entrega los toques", () => {
    const onFinish = vi.fn();
    renderWithProviders(<Getaway track={track} startAt={0} onFinish={onFinish} now={now} />);
    frame(0);
    expect(screen.getByText("2")).toBeInTheDocument(); // cuenta atrás

    frame(2000); // t = 500 ms
    fireEvent.pointerDown(screen.getByRole("button", { name: "Carril a la derecha" }));
    frame(1000); // pasa la fila sin chocar
    expect(screen.getByText("Control 2/5")).toBeInTheDocument();

    frame(2000); // meta
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toEqual([{ t: 500, dir: 1 }]);
    expect(onFinish.mock.calls[0]?.[1]).toMatchObject({ checkpoints: 5, crashedAtMs: null });
    expect(screen.getByText("¡Ruta despejada!")).toBeInTheDocument();
  });

  it("sin tocar nada choca en la primera fila y no admite más toques", () => {
    const onFinish = vi.fn();
    renderWithProviders(<Getaway track={track} startAt={0} onFinish={onFinish} now={now} />);
    frame(1500);
    frame(1200);
    expect(onFinish).toHaveBeenCalledWith([], expect.objectContaining({ checkpoints: 1 }));
    expect(screen.getByText("¡Te han cortado el paso!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Carril a la izquierda" })).toBeDisabled();
  });

  it("durante la cuenta atrás los toques no cuentan", () => {
    const onFinish = vi.fn();
    renderWithProviders(<Getaway track={track} startAt={0} onFinish={onFinish} now={now} />);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Carril a la derecha" }));
    frame(1500);
    frame(1200);
    expect(onFinish).toHaveBeenCalledWith([], expect.anything());
  });
});
