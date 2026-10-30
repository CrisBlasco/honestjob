import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { RoomView, ServerChatMessage } from "@repo/contract";
import { screen } from "@testing-library/react";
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

describe("Reckoning con chat", () => {
  it("monta el chat general y marca el mensaje propio", () => {
    useChatSpy.mockReturnValue(
      chatResult([
        msg({ id: "r1", senderId: "u1", senderNickname: "Yo", text: "voto a nadie" }),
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
    expect(useChatSpy).toHaveBeenCalledWith("AB9Z4Q", "general", true);
    expect(screen.getByText("voto a nadie")).toBeInTheDocument();
    expect(screen.getByText("sospechosa")).toBeInTheDocument();
    // El mensaje propio se marca con "(tú)" (nick + sufijo en el mismo bloque).
    expect(
      screen.getByText((_content, el) => el?.tagName === "P" && el?.textContent === "Yo (tú)"),
    ).toBeInTheDocument();
  });
});
