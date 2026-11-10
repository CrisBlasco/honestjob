import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { RoomView } from "@repo/contract";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameRouter } from "./Game";
import { revealFlagKey } from "./Reveal";
import { makeRecon, makeRoomView } from "./testFixtures";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => vi.fn(), useParams: () => ({ code: "AB9Z4Q" }) };
});

const mutate = vi.fn();
/** Stub del objeto que devuelve useGameAction (solo lo que el router usa). */
function fakeAction() {
  return { mutate, isPending: false } as unknown as ReturnType<
    typeof import("@/hooks/useRoom").useGameAction
  >;
}

function renderRouter(room: RoomView, revealDone = true, reconRecapDone = false) {
  return renderWithProviders(
    <GameRouter
      room={room}
      action={fakeAction()}
      revealDone={revealDone}
      onRevealDone={vi.fn()}
      reconRecapDone={reconRecapDone}
      onReconRecapDone={vi.fn()}
      expulsionRevealDone={true}
      onExpulsionRevealDone={vi.fn()}
      finaleDone={true}
      onFinaleDone={vi.fn()}
    />,
    { route: "/room/AB9Z4Q/play" },
  );
}

beforeEach(() => {
  setLocale("es");
  mutate.mockReset();
  try {
    localStorage.clear();
  } catch {
    /* noop */
  }
});

afterEach(() => vi.clearAllMocks());

describe("GameRouter — enrutado por phase/step/self", () => {
  it("roleAssignment → espera de reparto", () => {
    renderRouter(makeRoomView({ phase: "roleAssignment", step: null, round: 1 }));
    expect(screen.getByText(/El Perista reparte/)).toBeInTheDocument();
  });

  it("night/recon → reveal del golpe → estudio del dossier", async () => {
    const user = userEvent.setup();
    renderRouter(
      makeRoomView({ step: "recon", self: { ...makeRoomView().self, recon: makeRecon() } }),
    );
    // Primero el reveal del golpe (ambiente); luego, al prepararlo, el estudio del dossier.
    expect(screen.getByText(/El golpe de esta noche/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Preparar el golpe" }));
    expect(screen.getByText(/Estudia el dossier/)).toBeInTheDocument();
    expect(screen.getByText(/Karen Cuilla/)).toBeInTheDocument();
  });

  it("night/recon de La Combinación → reveal del golpe → abrir el teclado (startCodeLock)", async () => {
    const user = userEvent.setup();
    const codeLock = {
      length: 4,
      symbols: 10,
      codeAllowsRepeats: false,
      maxGuesses: 8,
      timerSeconds: 60,
      history: [],
      started: false,
      deadlineAt: null,
      solved: false,
      finished: false,
      heistTarget: "la caja del sótano",
    };
    const { rerender } = renderRouter(
      makeRoomView({ step: "recon", self: { ...makeRoomView().self, codeLock } }),
    );
    expect(screen.getByText(/El golpe de esta noche/)).toBeInTheDocument();
    expect(screen.getByText(/la caja del sótano/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Abrir el teclado" }));
    expect(mutate).toHaveBeenCalledWith({ type: "startCodeLock" });
    // Con el teclado abierto (el servidor fija el reloj), se juega en la misma pantalla.
    rerender(
      <GameRouter
        room={makeRoomView({
          step: "recon",
          self: {
            ...makeRoomView().self,
            codeLock: { ...codeLock, started: true, deadlineAt: Date.now() + 60_000 },
          },
        })}
        action={fakeAction()}
        revealDone={true}
        onRevealDone={vi.fn()}
        reconRecapDone={false}
        onReconRecapDone={vi.fn()}
        expulsionRevealDone={true}
        onExpulsionRevealDone={vi.fn()}
        finaleDone={true}
        onFinaleDone={vi.fn()}
      />,
    );
    expect(screen.getByRole("timer")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /probar/i })).toBeInTheDocument();
  });

  it("night/recon de La Huida → reveal del golpe → arrancar (startGetaway) → carretera", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    const getaway = {
      track: {
        lanes: 3,
        startLane: 1,
        viewDistance: 100,
        startSpeed: 40,
        maxSpeed: 80,
        acceleration: 2,
        rows: [{ at: 120, blocked: [1] }],
        checkpoints: [50, 100, 150, 200, 250],
      },
      started: false,
      startedAt: null,
      finished: false,
      heistTarget: "la caja del sótano",
    };
    renderRouter(makeRoomView({ step: "recon", self: { ...makeRoomView().self, getaway } }));
    expect(screen.getByText(/la caja del sótano/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Arrancar" }));
    expect(mutate).toHaveBeenCalledWith({ type: "startGetaway" });
    expect(screen.getByRole("img", { name: "Carretera de la huida" })).toBeInTheDocument();
  });

  it("night/vault con self.vault (buitre) → dial de tajada", () => {
    renderRouter(
      makeRoomView({
        step: "vault",
        self: {
          ...makeRoomView().self,
          role: "vulture",
          vault: { cutMax: 1000, cut: null },
        },
        vulture: { allyIds: [], canRecruit: false },
      }),
    );
    expect(screen.getByText(/¿Cuánto te llevas?/)).toBeInTheDocument();
  });

  it("night/vault honrado vivo → bóveda informativa (sin dial)", () => {
    renderRouter(makeRoomView({ step: "vault" }));
    expect(screen.getByText(/Aportas tu parte entera/)).toBeInTheDocument();
    expect(screen.queryByText(/¿Cuánto te llevas?/)).not.toBeInTheDocument();
  });

  it("night/conclave con recruitmentOffer → pantalla de reclutamiento", () => {
    renderRouter(
      makeRoomView({
        step: "conclave",
        self: { ...makeRoomView().self, recruitmentOffer: true },
      }),
    );
    expect(screen.getByText(/Una propuesta/)).toBeInTheDocument();
  });

  it("night buitre con recon + bóveda hechos → panel de delación (conclave)", () => {
    renderRouter(
      makeRoomView({
        self: {
          ...makeRoomView().self,
          role: "vulture",
          recon: { ...makeRecon(), submitted: true },
          vault: { cutMax: 1000, cut: 0 },
          conclaveDone: false,
        },
        vulture: { allyIds: ["u2"], canRecruit: false },
      }),
      true,
      true, // recon ya enviado y repaso cerrado → el router avanza al conclave
    );
    expect(screen.getByText(/A quién entregamos/)).toBeInTheDocument();
  });

  it("night buitre que ya cerró su conclave → espera 'la banda conspira'", () => {
    renderRouter(
      makeRoomView({
        self: {
          ...makeRoomView().self,
          role: "vulture",
          recon: { ...makeRecon(), submitted: true },
          vault: { cutMax: 1000, cut: 0 },
          conclaveDone: true,
        },
      }),
      true,
      true,
    );
    expect(screen.getByText(/La banda conspira/)).toBeInTheDocument();
  });

  it("night honrado con recon hecho → bóveda informativa (el golpe se da)", () => {
    renderRouter(
      makeRoomView({
        self: { ...makeRoomView().self, recon: { ...makeRecon(), submitted: true } },
      }),
      true,
      true,
    );
    expect(screen.getByText(/Aportas tu parte entera/)).toBeInTheDocument();
  });

  it("day sin reconocer el amanecer → Dawn", () => {
    renderRouter(makeRoomView({ phase: "day", step: "amanecer", round: 2 }));
    expect(screen.getByText(/Recuento/)).toBeInTheDocument();
  });

  it("day tras reconocer el amanecer y con ajuste → votación", () => {
    renderRouter(
      makeRoomView({
        phase: "day",
        step: "amanecer",
        round: 2,
        self: { ...makeRoomView().self, dawnAcked: true, reckoningToday: true },
      }),
    );
    expect(screen.getByText(/secreto hasta el cierre/)).toBeInTheDocument();
  });

  it("day sin ajuste (cazó el confidente), ya reconocido → espera", () => {
    renderRouter(
      makeRoomView({
        phase: "day",
        step: "amanecer",
        round: 2,
        self: { ...makeRoomView().self, dawnAcked: true, reckoningToday: false },
      }),
    );
    expect(screen.getByText(/no hay votación/)).toBeInTheDocument();
  });

  it("finished → Expediente", () => {
    renderRouter(
      makeRoomView({
        phase: "finished",
        step: null,
        round: 3,
        loot: 3300,
        dossier: {
          winner: "loyals",
          endReason: "vulturesEliminated",
          loot: 3300,
          cleanHeistBonus: 0,
          chronicle: [],
          reconByRound: [],
          endedInNight: false,
          payouts: [
            {
              playerId: "u1",
              nickname: "Jugador 1",
              role: "loyal",
              status: "alive",
              stash: 0,
              payout: 600,
              total: 600,
            },
          ],
        },
      }),
    );
    expect(screen.getByText(/Expediente/)).toBeInTheDocument();
    expect(screen.getByText(/Honrados GANAN/)).toBeInTheDocument();
  });
});

describe("Gate de reveal (flag en localStorage)", () => {
  it("1ª noche sin flag → muestra el reveal en vez del paso", () => {
    renderRouter(makeRoomView({ step: "recon", round: 1 }), false);
    expect(screen.getByText(/El Perista reparte/)).toBeInTheDocument();
    // No debería mostrar aún el paso de recon.
    expect(screen.queryByText(/Estudia el dossier/)).not.toBeInTheDocument();
  });

  it("1ª noche con flag en localStorage → salta el reveal y va al paso", () => {
    localStorage.setItem(revealFlagKey("AB9Z4Q", "u1"), "1");
    renderRouter(
      makeRoomView({
        step: "recon",
        round: 1,
        self: { ...makeRoomView().self, recon: makeRecon() },
      }),
      false,
    );
    expect(screen.getByText(/El golpe de esta noche/)).toBeInTheDocument(); // recon empieza en el reveal del golpe
  });

  it("ronda > 1 no muestra el reveal aunque no haya flag", () => {
    renderRouter(
      makeRoomView({
        step: "recon",
        round: 3,
        self: { ...makeRoomView().self, recon: makeRecon() },
      }),
      false,
    );
    expect(screen.getByText(/El golpe de esta noche/)).toBeInTheDocument(); // recon empieza en el reveal del golpe
  });
});

describe("REVEAL-04 — reveal del expulsado al empezar la noche", () => {
  it("noche ≥2 con lastExpulsion del ajuste anterior → muestra el reveal del bando", () => {
    renderWithProviders(
      <GameRouter
        room={makeRoomView({
          step: "recon",
          round: 2,
          self: { ...makeRoomView().self, recon: makeRecon() },
          players: [
            { id: "u1", nickname: "Jugador 1", status: "alive" },
            { id: "x", nickname: "Reo", status: "expelled", revealedRole: "vulture" },
          ],
          lastExpulsion: { playerId: "x", role: "vulture", round: 1 },
        })}
        action={fakeAction()}
        revealDone={true}
        onRevealDone={vi.fn()}
        reconRecapDone={false}
        onReconRecapDone={vi.fn()}
        expulsionRevealDone={false}
        onExpulsionRevealDone={vi.fn()}
        finaleDone={true}
        onFinaleDone={vi.fn()}
      />,
      { route: "/room/AB9Z4Q/play" },
    );
    expect(screen.getByText(/ajuste de ayer/i)).toBeInTheDocument();
    expect(screen.getByText(/ha hecho el recuento/)).toBeInTheDocument();
    // El bando no se ve hasta voltear la tarjeta (build-up).
    expect(screen.queryByText("Buitre")).not.toBeInTheDocument();
  });
});

describe("FIN-01 — secuencia de cierre por chivatazo nocturno", () => {
  it("finished + endedInNight → muestra la secuencia antes del Expediente", () => {
    renderWithProviders(
      <GameRouter
        room={makeRoomView({
          phase: "finished",
          step: null,
          round: 2,
          dossier: {
            winner: "vultures",
            endReason: "loyalsEliminated",
            loot: 0,
            cleanHeistBonus: 0,
            chronicle: [],
            reconByRound: [],
            endedInNight: true,
            payouts: [],
          },
        })}
        action={fakeAction()}
        revealDone={true}
        onRevealDone={vi.fn()}
        reconRecapDone={true}
        onReconRecapDone={vi.fn()}
        expulsionRevealDone={true}
        onExpulsionRevealDone={vi.fn()}
        finaleDone={false}
        onFinaleDone={vi.fn()}
      />,
      { route: "/room/AB9Z4Q/play" },
    );
    expect(screen.getByText(/Último recuento/i)).toBeInTheDocument();
  });

  it("finished por VOTACIÓN (no endedInNight) → reveal del ganador (S23) antes del Expediente", () => {
    renderWithProviders(
      <GameRouter
        room={makeRoomView({
          phase: "finished",
          step: null,
          round: 3,
          dossier: {
            winner: "loyals",
            endReason: "vulturesEliminated",
            loot: 3300,
            cleanHeistBonus: 0,
            chronicle: [],
            reconByRound: [],
            endedInNight: false,
            payouts: [],
          },
        })}
        action={fakeAction()}
        revealDone={true}
        onRevealDone={vi.fn()}
        reconRecapDone={true}
        onReconRecapDone={vi.fn()}
        expulsionRevealDone={true}
        onExpulsionRevealDone={vi.fn()}
        finaleDone={false}
        onFinaleDone={vi.fn()}
      />,
      { route: "/room/AB9Z4Q/play" },
    );
    expect(screen.getByText(/Se acabó el golpe/i)).toBeInTheDocument();
    expect(screen.getByText(/Ganan los honrados/i)).toBeInTheDocument();
    // Aún no es el Expediente: hay que abrirlo con el botón.
    expect(screen.getByRole("button", { name: /Abrir el Expediente/i })).toBeInTheDocument();
    expect(screen.queryByText(/La verdad/)).not.toBeInTheDocument();
  });
});

describe("Recon — envía submitRecon", () => {
  it("responde las preguntas y propone submitRecon", async () => {
    const user = userEvent.setup();
    renderRouter(
      makeRoomView({
        step: "recon",
        round: 3,
        self: { ...makeRoomView().self, recon: makeRecon() },
      }),
    );
    await user.click(screen.getByRole("button", { name: "Preparar el golpe" })); // reveal del golpe → estudio
    await user.click(screen.getByRole("button", { name: "Empezar" }));
    // 2 preguntas en la fixture: respondemos ambas.
    await user.click(screen.getByText("Ana"));
    await screen.findByText("5"); // 2ª pregunta visible
    await user.click(screen.getByText("5"));
    // Tras la última, se envía.
    await vi.waitFor(() =>
      expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ type: "submitRecon" })),
    );
    const call = mutate.mock.calls.at(-1)?.[0];
    expect(call.answers).toEqual([
      { questionId: "q1", optionIndex: 0 },
      { questionId: "q2", optionIndex: 1 },
    ]);
  });

  it("RECON-01 · con recon enviado y results → repaso ✅/❌ y botón Continuar", () => {
    const recon = {
      ...makeRecon(),
      submitted: true,
      results: [
        { questionId: "q1", correctIndex: 0, chosenIndex: 0 }, // acierto
        { questionId: "q2", correctIndex: 0, chosenIndex: 1 }, // fallo
      ],
    };
    renderRouter(
      makeRoomView({ step: "recon", round: 3, self: { ...makeRoomView().self, recon } }),
    );
    expect(screen.getByText(/repaso/i)).toBeInTheDocument();
    expect(screen.getByText(/Acertaste 1 de 2/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continuar" })).toBeInTheDocument();
  });
});
