import { setLocale } from "@/lib/i18n";
import type { CodeLockSelfView } from "@repo/contract";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CodeLock } from "./CodeLock";

function makeView(overrides: Partial<CodeLockSelfView> = {}): CodeLockSelfView {
  return {
    length: 4,
    symbols: 6,
    codeAllowsRepeats: false,
    maxGuesses: 8,
    timerSeconds: 60,
    history: [],
    started: true,
    deadlineAt: null,
    solved: false,
    finished: false,
    ...overrides,
  };
}

describe("CodeLock", () => {
  beforeEach(() => setLocale("es"));

  it("compone un intento con el teclado y lo envía", async () => {
    const onGuess = vi.fn();
    render(<CodeLock view={makeView()} onGuess={onGuess} submitting={false} />);
    const probar = screen.getByRole("button", { name: /probar/i });
    expect(probar).toBeDisabled();
    for (const d of ["3", "1", "4", "2"])
      await userEvent.click(screen.getByRole("button", { name: d }));
    expect(probar).toBeEnabled();
    await userEvent.click(probar);
    expect(onGuess).toHaveBeenCalledWith([3, 1, 4, 2]);
  });

  it("permite repetir dígitos en el intento aunque la combinación no los repita", async () => {
    const onGuess = vi.fn();
    render(<CodeLock view={makeView()} onGuess={onGuess} submitting={false} />);
    for (const d of ["1", "1", "2", "2"])
      await userEvent.click(screen.getByRole("button", { name: d }));
    await userEvent.click(screen.getByRole("button", { name: /probar/i }));
    expect(onGuess).toHaveBeenCalledWith([1, 1, 2, 2]);
  });

  it("pinta el feedback POR POSICIÓN del historial", () => {
    const view = makeView({
      history: [{ guess: [5, 5, 4, 5], marks: ["exact", "present", "absent", "present"] }],
    });
    render(<CodeLock view={view} onGuess={vi.fn()} submitting={false} />);
    expect(screen.getByLabelText("5: bien colocado")).toBeInTheDocument();
    expect(screen.getAllByLabelText("5: está, en otra posición")).toHaveLength(2);
    expect(screen.getByLabelText("4: no está")).toBeInTheDocument();
    expect(screen.getByText(/te quedan 7/i)).toBeInTheDocument();
  });

  it("al terminar bloquea el teclado y muestra los aciertos, sin papeletas", () => {
    const view = makeView({
      history: [{ guess: [1, 2, 3, 4], marks: ["exact", "exact", "exact", "exact"] }],
      solved: true,
      finished: true,
      result: { hits: 5, asked: 5, tickets: 5 },
    });
    render(<CodeLock view={view} onGuess={vi.fn()} submitting={false} />);
    expect(screen.queryByRole("button", { name: /probar/i })).not.toBeInTheDocument();
    expect(screen.getByText(/abierta en 1 intentos/i)).toBeInTheDocument();
    expect(screen.getByText(/cuenta como 5\/5 aciertos/i)).toBeInTheDocument();
    expect(screen.queryByText(/papeleta/i)).not.toBeInTheDocument();
  });

  it("muestra la cuenta atrás grande y entra en alerta en los últimos segundos", () => {
    const { rerender } = render(
      <CodeLock
        view={makeView()}
        onGuess={vi.fn()}
        submitting={false}
        deadlineAt={Date.now() + 45_000}
      />,
    );
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent(/0:4\d/);
    // El reloj va en la fila de los botones ([reloj][Borrar][Probar]), junto a donde se teclea.
    expect(screen.getByTestId("codelock-input")).toContainElement(timer);
    expect(screen.getByTestId("codelock-input")).toContainElement(
      screen.getByRole("button", { name: /probar/i }),
    );
    expect(timer.className).not.toContain("destructive");
    rerender(
      <CodeLock
        view={makeView()}
        onGuess={vi.fn()}
        submitting={false}
        deadlineAt={Date.now() + 5_000}
      />,
    );
    expect(screen.getByRole("timer").className).toContain("border-destructive");
  });
});
