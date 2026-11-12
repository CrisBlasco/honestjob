import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { RoomView, ServerChatMessage } from "@repo/contract";
import { fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Conclave } from "./Conclave";
import { Reckoning } from "./Reckoning";
import { makeRoomView } from "./testFixtures";

// Mock del hook de chat: controlamos los mensajes y capturamos los args con que se llama.
const useChatSpy = vi.fn();
vi.mock("@/hooks/useChat", () => ({
  useChat: (...args: unknown[]) => useChatSpy(...args),
}));

function chatResult(messages: ServerChatMessage[]) {
  return { messages, status: "open" as const, error: null, send: vi.fn() };
}

function msg(over: Partial<ServerChatMessage> & { id: string }): ServerChatMessage {
  return {
    channel: "general",
    senderId: "u2",
    senderNickname: "La Gata",
    text: "mensaje de prueba",
    timestamp: 1,
    ...over,
  };
}

beforeEach(() => {
  setLocale("es");
  useChatSpy.mockReset();
});
afterEach(() => vi.restoreAllMocks());

describe("Conclave con chat", () => {
  function vultureRoom(allyIds: string[]): RoomView {
    return makeRoomView({
      // Ventana viva de la noche: el step real es `recon` (conclave solo es transitorio en la resolución).
      // El chat del conclave se habilita por `phase === "night"`, no por el step.
      phase: "night",
      step: "recon",
      self: {
        id: "u1",
        role: "vulture",
        isLookout: false,
        stashTotal: 0,
        heatTotal: 0,
        informantProbability: 0,
      },
      vulture: { canRecruit: false, allyIds },
    });
  }

  it("con cómplices: monta el chat del conclave y pinta mensajes", () => {
    useChatSpy.mockReturnValue(
      chatResult([
        msg({ id: "c1", channel: "conclave", senderNickname: "La Sombra", text: "cuidado" }),
      ]),
    );
    renderWithProviders(
      <Conclave
        room={vultureRoom(["u2"])}
        onTipOff={vi.fn()}
        onOfferRecruitment={vi.fn()}
        pending={false}
      />,
    );
    expect(useChatSpy).toHaveBeenCalledWith("AB9Z4Q", "conclave", true);
    expect(screen.getByText("cuidado")).toBeInTheDocument();
    expect(screen.getByText("La Sombra")).toBeInTheDocument();
  });

  it("CONC-01 · buitre en solitario (sin cómplices): NO se muestra el chat del conclave", () => {
    useChatSpy.mockReturnValue(chatResult([]));
    renderWithProviders(
      <Conclave
        room={vultureRoom([])}
        onTipOff={vi.fn()}
        onOfferRecruitment={vi.fn()}
        pending={false}
      />,
    );
    // El hook se gatea deshabilitado (no abre WebSocket) y el panel de chat no se monta.
    expect(useChatSpy).toHaveBeenCalledWith("AB9Z4Q", "conclave", false);
    // Sí permanece el selector de a quién delatar.
    expect(screen.getByText("A quién entregamos esta noche")).toBeInTheDocument();
  });
});

describe("Reckoning: una sola acción (votar) + invitación al chat lateral", () => {
  it("no pinta el chat en la pantalla; el botón abre el chat general del HUD", () => {
    useChatSpy.mockReturnValue(
      chatResult([
        msg({ id: "r2", senderId: "u2", senderNickname: "La Gata", text: "sospechosa" }),
      ]),
    );
    renderWithProviders(
      <Reckoning
        room={makeRoomView({ phase: "day", step: "amanecer" })}
        onVote={vi.fn()}
        pending={false}
      />,
    );
    // Sin río de chat en la pantalla del voto.
    expect(screen.queryByText("sospechosa")).not.toBeInTheDocument();
    expect(screen.getByText(/decidid con la banda en el chat/)).toBeInTheDocument();
    // El botón de la invitación (con texto visible; la burbuja del HUD solo lleva aria-label).
    const invite = screen.getByText("Abrir el chat de la banda").closest("button");
    if (!invite) throw new Error("falta el botón de la invitación");
    fireEvent.click(invite);
    // Se abre el MISMO panel lateral que la burbuja 💬 del HUD.
    expect(screen.getByRole("dialog", { name: "Chat de la banda" })).toBeInTheDocument();
  });
});
