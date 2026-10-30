import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

let n = 0;
const uniqueEmail = () => `recon${Date.now()}_${n++}@example.com`;
const uniqueCode = () => `N${Date.now().toString(36).toUpperCase().slice(-5)}${n++}`;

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
  const reg = (await (
    await post("/auth/register", { email, nickname, consentTerms: true, ageOk: true })
  ).json()) as { devLink: string };
  const token = new URL(reg.devLink).searchParams.get("token") as string;
  return cookieFrom(await SELF.fetch(`https://example.com/auth/verify?token=${token}`));
}

interface ReconView {
  phase: string;
  step: string | null;
  players: Array<{ id: string; status: string }>;
  self: {
    id: string;
    role: "loyal" | "vulture";
    informantProbability: number;
    recon?: { questions: Array<{ id: string; options: string[] }>; submitted: boolean };
    vault?: { cutMax: number; cut: number | null };
  };
  vulture?: { allyIds: string[]; canRecruit: boolean };
}

/** Crea una sala con `n` jugadores autenticados y la arranca. Devuelve code + cookies. */
async function startedRoom(n: number): Promise<{ code: string; cookies: string[] }> {
  const code = uniqueCode();
  const host = await authenticate("Host");
  await post(`/room/${code}`, { op: "create" }, host);
  const cookies = [host];
  for (let i = 0; i < n - 1; i++) {
    const c = await authenticate(`Jugador${i}`);
    await post(`/room/${code}`, { op: "join" }, c);
    cookies.push(c);
  }
  await post(`/room/${code}`, { op: "start" }, host);
  return { code, cookies };
}

const view = async (code: string, cookie: string): Promise<ReconView> =>
  (await (await post(`/room/${code}`, { op: "view" }, cookie)).json()) as ReconView;

describe("flujo del recon (Capa 3 · PR1)", () => {
  it("al empezar, la sala está en night/recon y cada jugador ve SU tanda (sin la respuesta)", async () => {
    const { code, cookies } = await startedRoom(5);
    const v = await view(code, cookies[0] as string);
    expect(v.phase).toBe("night");
    expect(v.step).toBe("recon");
    expect(v.self.recon?.questions.length).toBe(5);
    // No se filtra la verdad en los bytes.
    expect(JSON.stringify(v)).not.toContain("correctIndex");
    expect(JSON.stringify(v)).not.toContain("especial");
  });

  it("tras enviar el recon, la noche sigue abierta (UNA ventana, step `recon`) hasta que los buitres cierran", async () => {
    const { code, cookies } = await startedRoom(5);
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      const answers = (v.self.recon?.questions ?? []).map((q) => ({
        questionId: q.id,
        optionIndex: 0,
      }));
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "submitRecon", answers } },
        cookie,
      );
    }
    const after = await view(code, cookies[0] as string);
    expect(after.phase).toBe("night");
    expect(after.step).toBe("recon"); // no avanza hasta que los buitres fijen tajada y delaten
    expect(after.self.recon?.submitted).toBe(true);
  });

  it("marca `submitted` tras enviar; reenviar se RECHAZA (anti-trampa RECON-01)", async () => {
    const { code, cookies } = await startedRoom(5);
    const cookie = cookies[0] as string;
    const v = await view(code, cookie);
    const answers = (v.self.recon?.questions ?? []).map((q) => ({
      questionId: q.id,
      optionIndex: 0,
    }));
    await post(`/room/${code}`, { op: "action", action: { type: "submitRecon", answers } }, cookie);
    // El segundo envío se rechaza (tras enviar, la vista revela la correcta → no se puede corregir).
    const second = await post(
      `/room/${code}`,
      { op: "action", action: { type: "submitRecon", answers } },
      cookie,
    );
    expect(second.status).toBe(400);
    expect((await view(code, cookie)).self.recon?.submitted).toBe(true);
  });

  it("rechaza una acción malformada (zod) con 400", async () => {
    const { code, cookies } = await startedRoom(5);
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "submitRecon", answers: [] } }, // answers vacío viola el mínimo
      cookies[0] as string,
    );
    expect(res.status).toBe(400);
  });

  it("rechaza una acción de OTRA ventana (p. ej. castVote del día) durante la noche → 400", async () => {
    const { code, cookies } = await startedRoom(5);
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "castVote", targetPlayerId: "x" } },
      cookies[0] as string,
    );
    expect(res.status).toBe(400);
  });

  it("un no-Vigía que intenta vigilar recibe 400", async () => {
    const { code, cookies } = await startedRoom(5); // 5 jugadores → Vigía prohibido, nadie es Vigía
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "chooseWatchTarget", targetPlayerId: "x" } },
      cookies[1] as string,
    );
    expect(res.status).toBe(400);
  });
});

describe("flujo de la bóveda (Capa 3 · PR2)", () => {
  /** Arranca una sala y todos envían su recon; la noche sigue en su ventana (step `recon`). */
  async function reconSubmitted(): Promise<{ code: string; cookies: string[] }> {
    const { code, cookies } = await startedRoom(5);
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      const answers = (v.self.recon?.questions ?? []).map((q) => ({
        questionId: q.id,
        optionIndex: 0,
      }));
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "submitRecon", answers } },
        cookie,
      );
    }
    return { code, cookies };
  }

  it("durante la ventana de la noche el buitre ve su dial de tajada (y el honrado no)", async () => {
    const { code, cookies } = await reconSubmitted();
    let sawVulture = false;
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      expect(v.phase).toBe("night");
      expect(v.step).toBe("recon"); // una ventana
      if (v.self.role === "vulture") {
        sawVulture = true;
        expect(v.self.vault?.cutMax).toBe(10_000);
        expect(v.self.vault?.cut).toBeNull();
      } else {
        expect(v.self.vault).toBeUndefined();
      }
    }
    expect(sawVulture).toBe(true);
  });

  it("un honrado que intenta picotear (setCut) recibe 400", async () => {
    const { code, cookies } = await reconSubmitted();
    const loyal = (
      await Promise.all(cookies.map(async (c) => ({ c, v: await view(code, c) })))
    ).find((x) => x.v.self.role === "loyal");
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "setCut", amount: 500 } },
      loyal?.c as string,
    );
    expect(res.status).toBe(400);
  });

  it("fijar la tajada no cierra la noche por sí solo: falta la delación del conclave", async () => {
    const { code, cookies } = await reconSubmitted();
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      if (v.self.role === "vulture") {
        // tajada 0 → sin calor → el confidente no caza al único buitre (test determinista).
        await post(
          `/room/${code}`,
          { op: "action", action: { type: "setCut", amount: 0 } },
          cookie,
        );
      }
    }
    const after = await view(code, cookies[0] as string);
    expect(after.phase).toBe("night"); // sigue en la noche: el buitre aún no ha delatado
    expect(after.step).toBe("recon");
  });
});

describe("flujo del conclave (Capa 3 · PR4)", () => {
  async function reachVault(): Promise<{ code: string; cookies: string[] }> {
    const { code, cookies } = await startedRoom(5);
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      const answers = (v.self.recon?.questions ?? []).map((q) => ({
        questionId: q.id,
        optionIndex: 0,
      }));
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "submitRecon", answers } },
        cookie,
      );
    }
    return { code, cookies };
  }

  /** Bóveda: cada buitre fija tajada 0. Devuelve las cookies de los buitres. */
  async function passVault(code: string, cookies: string[]): Promise<string[]> {
    const vultureCookies: string[] = [];
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      if (v.self.role === "vulture") {
        vultureCookies.push(cookie);
        await post(
          `/room/${code}`,
          { op: "action", action: { type: "setCut", amount: 0 } },
          cookie,
        );
      }
    }
    return vultureCookies;
  }

  it("tras la bóveda, los buitres delatan a un honrado y la noche pasa al día", async () => {
    const { code, cookies } = await reachVault();
    const vultureCookies = await passVault(code, cookies);
    const vv = await view(code, vultureCookies[0] as string);
    const notLoyal = new Set([vv.self.id, ...(vv.vulture?.allyIds ?? [])]);
    const target = vv.players.find((p) => !notLoyal.has(p.id) && p.status === "alive")
      ?.id as string;
    for (const cookie of vultureCookies) {
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "proposeTipOff", targetPlayerId: target } },
        cookie,
      );
    }
    expect((await view(code, vultureCookies[0] as string)).phase).toBe("day");
  });

  it("un honrado no puede delatar (proposeTipOff) → 400", async () => {
    const { code, cookies } = await reachVault();
    await passVault(code, cookies);
    const loyal = (
      await Promise.all(cookies.map(async (c) => ({ c, v: await view(code, c) })))
    ).find((x) => x.v.self.role === "loyal");
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "proposeTipOff", targetPlayerId: loyal?.v.self.id } },
      loyal?.c as string,
    );
    expect(res.status).toBe(400);
  });
});

describe("flujo del día (Capa 4 · PR6)", () => {
  /** Juega una noche completa (recon + tajada 0 + delación) → deja la sala en día/amanecer. */
  async function reachDawn(): Promise<{ code: string; cookies: string[] }> {
    const { code, cookies } = await startedRoom(5);
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      const answers = (v.self.recon?.questions ?? []).map((q) => ({
        questionId: q.id,
        optionIndex: 0,
      }));
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "submitRecon", answers } },
        cookie,
      );
    }
    const vultureCookies: string[] = [];
    for (const cookie of cookies) {
      const v = await view(code, cookie);
      if (v.self.role === "vulture") {
        vultureCookies.push(cookie);
        await post(
          `/room/${code}`,
          { op: "action", action: { type: "setCut", amount: 0 } },
          cookie,
        );
      }
    }
    const vv = await view(code, vultureCookies[0] as string);
    const notLoyal = new Set([vv.self.id, ...(vv.vulture?.allyIds ?? [])]);
    const target = vv.players.find((p) => !notLoyal.has(p.id) && p.status === "alive")
      ?.id as string;
    for (const cookie of vultureCookies) {
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "proposeTipOff", targetPlayerId: target } },
        cookie,
      );
    }
    return { code, cookies };
  }

  /** Devuelve las cookies cuyos jugadores siguen vivos. */
  async function aliveCookies(code: string, cookies: string[]): Promise<string[]> {
    const checked = await Promise.all(
      cookies.map(async (c) => {
        const v = await view(code, c);
        const me = v.players.find((p) => p.id === v.self.id);
        return { c, alive: me?.status === "alive" };
      }),
    );
    return checked.filter((x) => x.alive).map((x) => x.c);
  }

  it("amanecer → ajuste → noche de la ronda 2", async () => {
    const { code, cookies } = await reachDawn();
    const start = await view(code, cookies[0] as string);
    expect(start.phase).toBe("day");
    expect(start.step).toBe("amanecer");

    // El día es UNA ventana: reconocer el amanecer NO cambia el step global (sigue "amanecer"); cada
    // jugador pasa a votar por su cuenta (self.dawnAcked/reckoningToday). La ronda cierra al votar todos.
    const alive1 = await aliveCookies(code, cookies);
    for (const c of alive1) {
      await post(`/room/${code}`, { op: "action", action: { type: "acknowledgeDawn" } }, c);
    }
    const midDay = await view(code, alive1[0] as string);
    expect(midDay.step).toBe("amanecer");
    expect(midDay.self.dawnAcked).toBe(true);
    expect(midDay.self.reckoningToday).toBe(true);

    // Votar a un HONRADO vivo (expulsar al buitre terminaría la partida, no habría ronda 2).
    const views1 = await Promise.all(alive1.map(async (c) => ({ c, v: await view(code, c) })));
    const loyal = views1.find((x) => x.v.self.role === "loyal");
    const voteTarget = loyal?.v.self.id as string;
    // VOTO-01: el propio objetivo no puede autovotarse → vota a cualquier otro vivo (el resto, al objetivo).
    const otherId = views1.find((x) => x.v.self.id !== voteTarget)?.v.self.id as string;
    for (const { c, v } of views1) {
      const targetPlayerId = v.self.id === voteTarget ? otherId : voteTarget;
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "castVote", targetPlayerId } },
        c,
      );
    }
    const after = await view(code, alive1[0] as string);
    expect(after.phase).toBe("night");
    expect(after.round).toBe(2);
    expect(after.step).toBe("recon");
  });

  it("expulsar al único buitre termina la partida con Expediente (ganan los honrados)", async () => {
    const { code, cookies } = await reachDawn();
    const alive = await aliveCookies(code, cookies);
    for (const c of alive) {
      await post(`/room/${code}`, { op: "action", action: { type: "acknowledgeDawn" } }, c);
    }
    // Identificar al buitre (por su propia vista) y votarlo entre todos.
    const viewsAll = await Promise.all(alive.map(async (c) => ({ c, v: await view(code, c) })));
    const vulture = viewsAll.find((x) => x.v.self.role === "vulture");
    const vultureId = vulture?.v.self.id as string;
    // VOTO-01: el buitre no puede autovotarse → vota a un honrado (los demás, al buitre → cae igual).
    const aLoyalId = viewsAll.find((x) => x.v.self.role === "loyal")?.v.self.id as string;
    for (const { c, v } of viewsAll) {
      const targetPlayerId = v.self.id === vultureId ? aLoyalId : vultureId;
      await post(
        `/room/${code}`,
        { op: "action", action: { type: "castVote", targetPlayerId } },
        c,
      );
    }
    const end = (await (
      await post(`/room/${code}`, { op: "view" }, alive[0] as string)
    ).json()) as {
      phase: string;
      dossier: { winner: string; payouts: unknown[] } | null;
    };
    expect(end.phase).toBe("finished");
    expect(end.dossier?.winner).toBe("loyals");
    expect(end.dossier?.payouts).toHaveLength(5); // todos en el reparto
  });

  it("un jugador caído no puede votar en el ajuste → 400", async () => {
    const { code, cookies } = await reachDawn();
    const alive = await aliveCookies(code, cookies);
    for (const c of alive) {
      await post(`/room/${code}`, { op: "action", action: { type: "acknowledgeDawn" } }, c);
    }
    // Ya en el ajuste: un caído (delatado) intenta votar.
    const aliveSet = new Set(alive);
    const deadCookie = cookies.find((c) => !aliveSet.has(c));
    if (!deadCookie) return; // la coartada salvó al delatado → sin caído que probar
    const me = await view(code, deadCookie);
    const res = await post(
      `/room/${code}`,
      { op: "action", action: { type: "castVote", targetPlayerId: me.self.id } },
      deadCookie,
    );
    expect(res.status).toBe(400);
  });

  it("el tablón (op:board) registra el desenlace de la noche", async () => {
    const { code, cookies } = await reachDawn();
    const board = (await (
      await post(`/room/${code}`, { op: "board" }, cookies[0] as string)
    ).json()) as {
      roster: Array<{ id: string }>;
      timeline: Array<{ type: string; summary: string }>;
      deficitByRound: Array<{ round: number }>;
    };
    expect(board.roster).toHaveLength(5);
    expect(board.deficitByRound).toHaveLength(1); // una noche jugada
    expect(board.timeline.length).toBeGreaterThanOrEqual(1); // la delación (o su bloqueo por coartada)
  });
});
