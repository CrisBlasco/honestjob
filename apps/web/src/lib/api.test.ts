import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, api } from "./api";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});

afterEach(() => vi.unstubAllGlobals());

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("api client", () => {
  it("envia credentials:include y Content-Type json", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ userId: "u1", nickname: "Host" }));
    await api.me();
    const call = fetchMock.mock.calls[0];
    const init = call?.[1] as RequestInit & { headers: Record<string, string> };
    expect(init.credentials).toBe("include");
    expect(init.headers["Content-Type"]).toBe("application/json");
  });

  it("propaga el mensaje seco {error} del Worker con su status", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: "la partida ya empezó" }, 409));
    await expect(api.joinRoom("ABCD")).rejects.toMatchObject({
      message: "la partida ya empezó",
      status: 409,
    });
  });

  it("mapea un fallo de red a ApiError status 0", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(api.me()).rejects.toMatchObject({ status: 0 });
  });

  it("devuelve el body parseado en exito", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ok: true, devLink: "http://x/verify" }));
    const res = await api.register({
      email: "a@b.com",
      nickname: "Nn",
      consentTerms: true,
      ageOk: true,
      emailOptIn: false,
    });
    expect(res).toEqual({ ok: true, devLink: "http://x/verify" });
  });

  it("createRoom manda op:create con la config", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ code: "ABCD" }));
    await api.createRoom("ABCD", { phaseDurationMinutes: 60, lookoutEnabled: true });
    const call = fetchMock.mock.calls[0];
    const url = call?.[0] as string;
    const init = call?.[1] as RequestInit;
    expect(url).toBe("/room/ABCD");
    expect(JSON.parse(init.body as string)).toEqual({
      op: "create",
      phaseDurationMinutes: 60,
      lookoutEnabled: true,
    });
  });

  it("ApiError es una instancia de Error con status", () => {
    const err = new ApiError("x", 401);
    expect(err).toBeInstanceOf(Error);
    expect(err.status).toBe(401);
  });
});
