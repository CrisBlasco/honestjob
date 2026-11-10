// Tests de INTEGRACIÓN del chat en vivo sobre WebSockets REALES en el pool de workerd.
// Verifica la regla de oro de extremo a extremo: un honrado NO recibe el conclave; un buitre vivo SÍ;
// y el rate-limit corta. Si abrir WS en el pool resultara inviable, los permisos quedan cubiertos por
// chat-permissions.test.ts (lógica pura); estos tests son la red de seguridad de integración.

import { SELF } from "cloudflare:test";
import type { ServerChatEvent } from "@repo/contract";
import { describe, expect, it } from "vitest";

let n = 0;
const uniqueEmail = () => `chatws${Date.now()}_${n++}@example.com`;
const uniqueCode = () => `C${Date.now().toString(36).toUpperCase().slice(-5)}${n++}`;

function post(path: string, body: unknown, cookie?: string): Promise<Response> {
  return SELF.fetch(`https://example.com${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  });
}

function cookieFrom(res: Response): string {
  const match = (res.headers.get("Set-Cookie") ?? "").match(/hsid=([^;]+)/);
  if (!match) throw new Error("sin cookie");
  return `hsid=${match[1]}`;
}

async function authenticate(nickname: string): Promise<string> {
  const email = uniqueEmail();
  const reg = (await (await post("/auth/request-link", { email })).json()) as { devLink: string };
  const token = new URL(reg.devLink).searchParams.get("token") as string;
  return cookieFrom(await post("/auth/complete-profile", { token, nickname, consentTerms: true }));
}

interface View {
  phase: string;
  step: string | null;
  players: Array<{ id: string; status: string }>;
  self: { id: string; role: "loyal" | "vulture"; recon?: { questions: Array<{ id: string }> } };
  vulture?: { allyIds: string[] };
}

const view = async (code: string, cookie: string): Promise<View> =>
  (await (await post(`/room/${code}`, { op: "view" }, cookie)).json()) as View;

async function startedRoom(count: number): Promise<{ code: string; cookies: string[] }> {
  const code = uniqueCode();
  const host = await authenticate("Host");
  await post(`/room/${code}`, { op: "create", reconMinigame: "trivia" }, host);
  const cookies = [host];
  for (let i = 0; i < count - 1; i++) {
    const c = await authenticate(`J${i}`);
    await post(`/room/${code}`, { op: "join" }, c);
    cookies.push(c);
  }
  await post(`/room/${code}`, { op: "start" }, host);
  return { code, cookies };
}

/** Lleva la sala a night/conclave (todos envían recon, buitres fijan tajada 0). */
async function reachConclave(): Promise<{
  code: string;
  cookies: string[];
  vultureCookies: string[];
}> {
  const { code, cookies } = await startedRoom(5);
  for (const cookie of cookies) {
    const v = await view(code, cookie);
    const answers = (v.self.recon?.questions ?? []).map((q) => ({
      questionId: q.id,
      optionIndex: 0,
    }));
    await post(`/room/${code}`, { op: "action", action: { type: "submitRecon", answers } }, cookie);
  }
  const vultureCookies: string[] = [];
  for (const cookie of cookies) {
    const v = await view(code, cookie);
    if (v.self.role === "vulture") {
      vultureCookies.push(cookie);
      await post(`/room/${code}`, { op: "action", action: { type: "setCut", amount: 0 } }, cookie);
    }
  }
  return { code, cookies, vultureCookies };
}

/** Abre un WS al chat de la sala con la cookie dada. */
async function openWs(code: string, cookie: string): Promise<WebSocket> {
  const res = await SELF.fetch(`https://example.com/room/${code}/ws`, {
    headers: { Upgrade: "websocket", Cookie: cookie },
  });
  const ws = res.webSocket;
  if (!ws) throw new Error(`sin webSocket en la respuesta (status ${res.status})`);
  ws.accept();
  return ws;
}

/** Acumula eventos de un socket; `collect(ms)` espera y devuelve lo recibido hasta ese momento. */
function recorder(ws: WebSocket): {
  events: ServerChatEvent[];
  collect: (ms: number) => Promise<ServerChatEvent[]>;
} {
  const events: ServerChatEvent[] = [];
  ws.addEventListener("message", (ev: MessageEvent) => {
    events.push(JSON.parse(ev.data as string) as ServerChatEvent);
  });
  return {
    events,
    collect: (ms: number) => new Promise((resolve) => setTimeout(() => resolve([...events]), ms)),
  };
}

describe("chat en vivo por WebSocket (filtrado por conexión)", () => {
  it("un buitre vivo recibe el conclave; un honrado NO lo recibe", async () => {
    const { code, cookies, vultureCookies } = await reachConclave();
    const loyalCookie = cookies.find((c) => !vultureCookies.includes(c)) as string;

    const vultureWs = await openWs(code, vultureCookies[0] as string);
    const loyalWs = await openWs(code, loyalCookie);
    const vultureRec = recorder(vultureWs);
    const loyalRec = recorder(loyalWs);

    // El buitre escribe en el conclave.
    vultureWs.send(JSON.stringify({ type: "chat", channel: "conclave", text: "plan secreto" }));

    const vultureEvents = await vultureRec.collect(200);
    const loyalEvents = await loyalRec.collect(200);

    const conclaveForVulture = vultureEvents.filter(
      (e) => e.type === "chat" && e.message.channel === "conclave",
    );
    const conclaveForLoyal = loyalEvents.filter(
      (e) => e.type === "chat" && e.message.channel === "conclave",
    );
    expect(conclaveForVulture.length).toBeGreaterThanOrEqual(1);
    expect(conclaveForLoyal.length).toBe(0);
    // Ni el texto secreto ha llegado al honrado por ningún evento.
    expect(JSON.stringify(loyalEvents)).not.toContain("plan secreto");

    vultureWs.close();
    loyalWs.close();
  });

  it("un honrado que intenta escribir en el conclave recibe not_allowed (nadie lo recibe)", async () => {
    const { code, cookies, vultureCookies } = await reachConclave();
    const loyalCookie = cookies.find((c) => !vultureCookies.includes(c)) as string;

    const loyalWs = await openWs(code, loyalCookie);
    const vultureWs = await openWs(code, vultureCookies[0] as string);
    const loyalRec = recorder(loyalWs);
    const vultureRec = recorder(vultureWs);

    loyalWs.send(JSON.stringify({ type: "chat", channel: "conclave", text: "intruso" }));

    const loyalEvents = await loyalRec.collect(200);
    const vultureEvents = await vultureRec.collect(200);

    expect(loyalEvents.some((e) => e.type === "error" && e.code === "not_allowed")).toBe(true);
    expect(JSON.stringify(vultureEvents)).not.toContain("intruso");

    loyalWs.close();
    vultureWs.close();
  });

  it("el rate-limit corta tras superar el máximo de mensajes", async () => {
    const { code, vultureCookies } = await reachConclave();
    const ws = await openWs(code, vultureCookies[0] as string);
    const rec = recorder(ws);

    // 7 mensajes seguidos (máx. 5 por ventana) → al menos un rate_limited.
    for (let i = 0; i < 7; i++) {
      ws.send(JSON.stringify({ type: "chat", channel: "conclave", text: `m${i}` }));
    }
    const events = await rec.collect(300);
    expect(events.some((e) => e.type === "error" && e.code === "rate_limited")).toBe(true);

    ws.close();
  });

  it("un texto vacío / malformado se rechaza con bad_message", async () => {
    const { code, vultureCookies } = await reachConclave();
    const ws = await openWs(code, vultureCookies[0] as string);
    const rec = recorder(ws);

    ws.send(JSON.stringify({ type: "chat", channel: "conclave", text: "" }));
    const events = await rec.collect(200);
    expect(events.some((e) => e.type === "error" && e.code === "bad_message")).toBe(true);

    ws.close();
  });

  it("responde pong a un ping", async () => {
    const { code, vultureCookies } = await reachConclave();
    const ws = await openWs(code, vultureCookies[0] as string);
    const rec = recorder(ws);
    ws.send(JSON.stringify({ type: "ping" }));
    const events = await rec.collect(200);
    expect(events.some((e) => e.type === "pong")).toBe(true);
    ws.close();
  });

  it("catch-up: al reconectar, el buitre recibe el historial del conclave y el honrado NO", async () => {
    const { code, cookies, vultureCookies } = await reachConclave();
    const loyalCookie = cookies.find((c) => !vultureCookies.includes(c)) as string;

    // Un buitre escribe algo y se desconecta.
    const writer = await openWs(code, vultureCookies[0] as string);
    const writerRec = recorder(writer);
    writer.send(
      JSON.stringify({ type: "chat", channel: "conclave", text: "memoria del conclave" }),
    );
    await writerRec.collect(150);
    writer.close();

    // Un buitre que conecta DESPUÉS recibe el historial del conclave.
    const vultureWs = await openWs(code, (vultureCookies[1] ?? vultureCookies[0]) as string);
    const vultureRec = recorder(vultureWs);
    const vultureEvents = await vultureRec.collect(200);
    const conclaveHistory = vultureEvents.find(
      (e) => e.type === "history" && e.channel === "conclave",
    );
    // Con 1 solo buitre en la sala, el 2º socket es el mismo buitre reconectando; igualmente debe ver su historia.
    expect(conclaveHistory).toBeDefined();
    expect(JSON.stringify(vultureEvents)).toContain("memoria del conclave");

    // Un honrado que conecta NUNCA recibe el historial del conclave.
    const loyalWs = await openWs(code, loyalCookie);
    const loyalRec = recorder(loyalWs);
    const loyalEvents = await loyalRec.collect(200);
    expect(loyalEvents.some((e) => e.type === "history" && e.channel === "conclave")).toBe(false);
    expect(JSON.stringify(loyalEvents)).not.toContain("memoria del conclave");

    vultureWs.close();
    loyalWs.close();
  });

  it("el upgrade sin sesión devuelve 401", async () => {
    const { code } = await reachConclave();
    const res = await SELF.fetch(`https://example.com/room/${code}/ws`, {
      headers: { Upgrade: "websocket" },
    });
    expect(res.status).toBe(401);
  });
});

describe("chat general por polling (REST, toda la partida)", () => {
  it("de noche se puede escribir en el general por REST y lo lee el resto de la sala", async () => {
    const { code, cookies } = await startedRoom(5);
    const [a, b] = cookies as [string, string];
    const sent = await post(
      `/room/${code}`,
      { op: "chatSend", text: "¿quién ha visto la caja?" },
      a,
    );
    expect(sent.status).toBe(200);
    const history = (await (await post(`/room/${code}`, { op: "chatHistory" }, b)).json()) as {
      messages: Array<{ text: string; senderNickname: string; channel: string }>;
    };
    expect(history.messages.at(-1)).toMatchObject({
      text: "¿quién ha visto la caja?",
      senderNickname: "Host",
      channel: "general",
    });
  });

  it("valida el texto (vacío → 400) y quien no está en la sala no lee ni escribe", async () => {
    const { code, cookies } = await startedRoom(5);
    expect((await post(`/room/${code}`, { op: "chatSend", text: "" }, cookies[0])).status).toBe(
      400,
    );
    const outsider = await authenticate("Fuera");
    expect((await post(`/room/${code}`, { op: "chatHistory" }, outsider)).status).toBe(403);
    expect((await post(`/room/${code}`, { op: "chatSend", text: "hola" }, outsider)).status).toBe(
      403,
    );
  });

  it("rate-limit: más de 5 mensajes en 10 s → 429", async () => {
    const { code, cookies } = await startedRoom(5);
    const c = cookies[0] as string;
    for (let i = 0; i < 5; i++) {
      expect((await post(`/room/${code}`, { op: "chatSend", text: `m${i}` }, c)).status).toBe(200);
    }
    expect((await post(`/room/${code}`, { op: "chatSend", text: "otro" }, c)).status).toBe(429);
  });
});
