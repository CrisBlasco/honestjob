import { setLocale } from "@/lib/i18n";
import type { ServerChatEvent, ServerChatMessage } from "@repo/contract";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useChat } from "./useChat";

// --- Fake WebSocket: clase mínima controlable desde los tests ---
class FakeWebSocket {
  static OPEN = 1;
  static CLOSED = 3;
  static instances: FakeWebSocket[] = [];

  readyState = 0;
  url: string;
  sent: string[] = [];
  onopen: ((ev?: unknown) => void) | null = null;
  onmessage: ((ev: { data: unknown }) => void) | null = null;
  onclose: ((ev?: unknown) => void) | null = null;
  onerror: ((ev?: unknown) => void) | null = null;

  constructor(url: string) {
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  send(data: string) {
    this.sent.push(data);
  }

  close() {
    this.readyState = FakeWebSocket.CLOSED;
    this.onclose?.();
  }

  // Helpers de test:
  open() {
    this.readyState = FakeWebSocket.OPEN;
    this.onopen?.();
  }
  emit(event: ServerChatEvent) {
    this.onmessage?.({ data: JSON.stringify(event) });
  }
  emitRaw(data: unknown) {
    this.onmessage?.({ data });
  }
}

function makeMessage(over: Partial<ServerChatMessage> & { id: string }): ServerChatMessage {
  return {
    channel: "general",
    senderId: "u2",
    senderNickname: "La Gata",
    text: "hola",
    timestamp: 1000,
    ...over,
  };
}

beforeEach(() => {
  setLocale("es"); // el error del chat ahora pasa por t(): fijamos locale para asertar el texto ES
  FakeWebSocket.instances = [];
  vi.stubGlobal("WebSocket", FakeWebSocket as unknown as typeof WebSocket);
  // URL estable para chatSocketUrl.
  vi.stubGlobal("location", {
    host: "localhost:5173",
    protocol: "http:",
    origin: "http://localhost:5173",
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function lastSocket() {
  return FakeWebSocket.instances.at(-1) as FakeWebSocket;
}

describe("useChat", () => {
  it("no abre el socket si enabled=false", () => {
    renderHook(() => useChat("AB9Z4Q", "general", false));
    expect(FakeWebSocket.instances).toHaveLength(0);
  });

  it("abre el socket con la URL correcta y pasa a open", async () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "general", true));
    expect(result.current.status).toBe("connecting");
    const sock = lastSocket();
    expect(sock.url).toBe("ws://localhost:5173/room/AB9Z4Q/ws");
    act(() => sock.open());
    await waitFor(() => expect(result.current.status).toBe("open"));
  });

  it("aplica el history inicial (solo del canal pedido)", async () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "general", true));
    const sock = lastSocket();
    act(() => sock.open());
    act(() =>
      sock.emit({
        type: "history",
        channel: "general",
        messages: [
          makeMessage({ id: "m1", timestamp: 1 }),
          makeMessage({ id: "m2", timestamp: 2 }),
        ],
      }),
    );
    await waitFor(() => expect(result.current.messages).toHaveLength(2));
    expect(result.current.messages.map((m) => m.id)).toEqual(["m1", "m2"]);
  });

  it("añade chat entrantes, deduplica por id y ordena por timestamp", async () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "general", true));
    const sock = lastSocket();
    act(() => sock.open());
    act(() => sock.emit({ type: "chat", message: makeMessage({ id: "b", timestamp: 20 }) }));
    act(() => sock.emit({ type: "chat", message: makeMessage({ id: "a", timestamp: 10 }) }));
    // Duplicado por id: no debe aparecer dos veces.
    act(() =>
      sock.emit({ type: "chat", message: makeMessage({ id: "a", timestamp: 10, text: "dup" }) }),
    );
    await waitFor(() => expect(result.current.messages).toHaveLength(2));
    expect(result.current.messages.map((m) => m.id)).toEqual(["a", "b"]);
  });

  it("send serializa el frame {type:chat,channel,text} recortado", async () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "conclave", true));
    const sock = lastSocket();
    act(() => sock.open());
    let ok = false;
    act(() => {
      ok = result.current.send("  hola buitres  ");
    });
    expect(ok).toBe(true);
    expect(JSON.parse(sock.sent.at(-1) as string)).toEqual({
      type: "chat",
      channel: "conclave",
      text: "hola buitres",
    });
  });

  it("send rechaza texto vacío o >500 y si el socket no está abierto", () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "general", true));
    // socket aún no abierto
    expect(result.current.send("hola")).toBe(false);
    act(() => lastSocket().open());
    expect(result.current.send("   ")).toBe(false);
    expect(result.current.send("x".repeat(501))).toBe(false);
  });

  it("refleja el error del servidor (rate_limited → copy legible)", async () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "general", true));
    const sock = lastSocket();
    act(() => sock.open());
    act(() => sock.emit({ type: "error", code: "rate_limited", message: "slow down" }));
    await waitFor(() => expect(result.current.error).toBe("Vas muy rápido"));
  });

  it("ignora frames que no parsean y el pong", async () => {
    const { result } = renderHook(() => useChat("AB9Z4Q", "general", true));
    const sock = lastSocket();
    act(() => sock.open());
    act(() => sock.emitRaw("no-json{"));
    act(() => sock.emitRaw(123));
    act(() => sock.emit({ type: "pong" }));
    await waitFor(() => expect(result.current.status).toBe("open"));
    expect(result.current.messages).toHaveLength(0);
    expect(result.current.error).toBeNull();
  });

  it("cierra el socket al desmontar", () => {
    const { unmount } = renderHook(() => useChat("AB9Z4Q", "general", true));
    const sock = lastSocket();
    act(() => sock.open());
    unmount();
    expect(sock.readyState).toBe(FakeWebSocket.CLOSED);
  });
});
