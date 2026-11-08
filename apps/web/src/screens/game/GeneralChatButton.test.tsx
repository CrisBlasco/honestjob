import { setLocale } from "@/lib/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
import type { ServerChatMessage } from "@repo/contract";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GeneralChatButton, unreadCount } from "./GeneralChatButton";
import { makeRoomView } from "./testFixtures";

const chatHistory = vi.fn();
const chatSend = vi.fn();
vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return {
    ...actual,
    api: {
      chatHistory: (...a: unknown[]) => chatHistory(...a),
      chatSend: (...a: unknown[]) => chatSend(...a),
    },
  };
});

const msg = (id: string, senderId: string, timestamp: number, text = id): ServerChatMessage => ({
  id,
  channel: "general",
  senderId,
  senderNickname: senderId,
  text,
  timestamp,
});

beforeEach(() => {
  setLocale("es");
  localStorage.clear();
  chatHistory.mockReset();
  chatSend.mockReset();
});

describe("unreadCount", () => {
  it("cuenta solo mensajes de otros posteriores a lo visto", () => {
    const messages = [msg("a", "u2", 10), msg("b", "u1", 20), msg("c", "u3", 30)];
    expect(unreadCount(messages, "u1", 0)).toBe(2);
    expect(unreadCount(messages, "u1", 15)).toBe(1);
    expect(unreadCount(messages, "u1", 30)).toBe(0);
  });
});

describe("GeneralChatButton — chat general en la cabecera", () => {
  it("de noche lee el general por polling y muestra los no leídos", async () => {
    chatHistory.mockResolvedValue({ messages: [msg("a", "u2", 10), msg("b", "u3", 20)] });
    renderWithProviders(<GeneralChatButton room={makeRoomView({ phase: "night" })} />);
    expect(await screen.findByRole("button", { name: /2 sin leer/ })).toBeInTheDocument();
  });

  it("al abrirlo se marcan como leídos y se puede escribir (envío por REST)", async () => {
    const user = userEvent.setup();
    chatHistory.mockResolvedValue({ messages: [msg("a", "u2", 10, "¿quién fue?")] });
    chatSend.mockResolvedValue({ message: msg("z", "u1", 99, "yo no") });
    renderWithProviders(<GeneralChatButton room={makeRoomView({ phase: "night" })} />);
    await user.click(await screen.findByRole("button", { name: /1 sin leer/ }));
    expect(await screen.findByText("¿quién fue?")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "yo no");
    await user.keyboard("{Enter}");
    await waitFor(() => expect(chatSend).toHaveBeenCalledWith("AB9Z4Q", "yo no"));
    expect(await screen.findByText("yo no")).toBeInTheDocument();
  });

  it("fuera de la partida (lobby) no se muestra", () => {
    const { container } = renderWithProviders(
      <GeneralChatButton room={makeRoomView({ phase: "lobby", step: null })} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
