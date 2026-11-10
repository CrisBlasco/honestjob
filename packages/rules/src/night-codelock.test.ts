import type { ReconMinigame } from "@repo/contract";
import { describe, expect, it } from "vitest";
import { CODE_LOCK_CONFIG } from "./codeLock";
import { CODE_LOCK_GRACE_MS } from "./dials";
import { addPlayer, advance, createRoom, startGame } from "./machine";
import {
  openRecon,
  pickReconKind,
  recordCodeLockFinish,
  recordCodeLockGuess,
  recordCodeLockStart,
  recordRecon,
  resolveRecon,
  stepComplete,
} from "./night";
import { assignRoles } from "./roles";
import { serializeFor } from "./serialize";
import type { RoomState } from "./state";

/** Sala de `n` jugadores en la noche 1, con el minijuego del recon fijado (o ausente = legado). */
function room(n: number, reconMinigame?: ReconMinigame): RoomState {
  let s = createRoom({
    code: "ABCD",
    hostUserId: "u0",
    config: {
      vulturesCount: 0,
      lookoutEnabled: false,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
      ...(reconMinigame ? { reconMinigame } : {}),
    },
  });
  for (let i = 0; i < n; i++) s = addPlayer(s, { id: `p${i}`, userId: `u${i}`, nickname: `n${i}` });
  return advance(assignRoles(startGame(s), { seed: 42 }), 1000);
}

const codeOf = (s: RoomState, id: string) => s.heist?.codeLockByPlayer?.[id]?.code as number[];
const T0 = 10_000;
const timerMs = CODE_LOCK_CONFIG.timerSeconds * 1000;

describe("pickReconKind — qué minijuego toca esta noche", () => {
  it("sin opción (salas anteriores) → El Plano; opción fija → esa", () => {
    expect(pickReconKind(room(5), 1)).toBe("trivia");
    expect(pickReconKind(room(5, "trivia"), 1)).toBe("trivia");
    expect(pickReconKind(room(5, "codeLock"), 1)).toBe("codeLock");
  });

  it("`mixed` sortea con la semilla: reproducible y los tres a partes iguales", () => {
    const s = room(5, "mixed");
    expect(pickReconKind(s, 123)).toBe(pickReconKind(s, 123));
    const count: Record<string, number> = {};
    for (let seed = 0; seed < 3000; seed++) {
      const kind = pickReconKind(s, seed);
      count[kind] = (count[kind] ?? 0) + 1;
    }
    expect(Object.keys(count).sort()).toEqual(["codeLock", "getaway", "trivia"]);
    for (const n of Object.values(count)) expect(n / 3000).toBeGreaterThan(0.29);
  });
});

describe("openRecon — noche de La Combinación", () => {
  const s = openRecon(room(5, "codeLock"), 7);

  it("una combinación por jugador vivo y ninguna tanda de El Plano", () => {
    expect(s.heist?.reconKind).toBe("codeLock");
    expect(Object.keys(s.heist?.codeLockByPlayer ?? {})).toHaveLength(5);
    expect(s.heist?.questionsByPlayer).toEqual({});
  });

  it("la vista lleva el teclado (sin la combinación) y no la tanda de El Plano", () => {
    const v = serializeFor(s, "p0");
    expect(v.self.recon).toBeUndefined();
    expect(v.self.codeLock).toMatchObject({ started: false, deadlineAt: null, finished: false });
    expect(v.self.codeLock?.heistTarget).toBe(s.heist?.dossier.heistTarget);
    expect(Object.keys(v.self.codeLock ?? {})).not.toContain("code");
    expect(JSON.stringify(v)).not.toContain(`[${codeOf(s, "p0").join(",")}]`);
  });

  it("no acepta el test de El Plano", () => {
    expect(() => recordRecon(s, "p0", [{ questionId: "x", optionIndex: 0 }])).toThrow();
  });
});

describe("La Combinación — reloj del servidor e intentos", () => {
  const base = openRecon(room(5, "codeLock"), 7);

  it("hay que abrir el teclado antes de probar; abrirlo dos veces no reinicia el reloj", () => {
    expect(() => recordCodeLockGuess(base, "p0", [1, 2, 3, 4], T0)).toThrow("abre el teclado");
    const s1 = recordCodeLockStart(base, "p0", T0);
    const s2 = recordCodeLockStart(s1, "p0", T0 + 30_000);
    expect(s2.heist?.codeLockStartedAt?.p0).toBe(T0);
    expect(serializeFor(s2, "p0").self.codeLock?.deadlineAt).toBe(T0 + timerMs);
  });

  it("resolver cierra la Combinación con sus aciertos; un intento fuera de tiempo la cierra sin contar", () => {
    let s = recordCodeLockStart(base, "p0", T0);
    s = recordCodeLockGuess(s, "p0", codeOf(s, "p0"), T0 + 1000);
    expect(s.heist?.reconSubmitted).toContain("p0");
    expect(serializeFor(s, "p0").self.codeLock?.result).toEqual({ hits: 5, asked: 5, tickets: 5 });
    expect(() => recordCodeLockGuess(s, "p0", [1, 2, 3, 4], T0 + 2000)).toThrow("cerrada");

    let late = recordCodeLockStart(base, "p1", T0);
    late = recordCodeLockGuess(
      late,
      "p1",
      codeOf(late, "p1"),
      T0 + timerMs + CODE_LOCK_GRACE_MS + 1,
    );
    expect(late.heist?.codeLockHistory?.p1).toBeUndefined(); // el intento tardío no se corrige
    expect(late.heist?.reconSubmitted).toContain("p1");
    expect(serializeFor(late, "p1").self.codeLock?.result?.hits).toBe(0);
  });

  it("finishCodeLock (tiempo agotado) exige haber empezado y cierra tal como esté", () => {
    expect(() => recordCodeLockFinish(base, "p2")).toThrow("no ha empezado");
    const s = recordCodeLockFinish(recordCodeLockStart(base, "p2", T0), "p2");
    expect(serializeFor(s, "p2").self.codeLock?.finished).toBe(true);
  });

  it("el recon de la noche está completo cuando todos cierran su Combinación", () => {
    let s = base;
    for (const p of s.players) s = recordCodeLockFinish(recordCodeLockStart(s, p.id, T0), p.id);
    // Faltan bóveda/conclave de los buitres: la noche no cierra, pero el recon ya no bloquea.
    expect(s.heist?.reconSubmitted).toHaveLength(5);
    expect(stepComplete(s)).toBe(false);
  });
});

describe("resolveRecon — corrige La Combinación y sortea la coartada por papeletas", () => {
  it("aciertos por intentos → mérito, reconTeamScore y coartada solo entre quien tiene papeletas", () => {
    let s = openRecon(room(5, "codeLock"), 7);
    s = recordCodeLockStart(s, "p0", T0);
    s = recordCodeLockGuess(s, "p0", codeOf(s, "p0"), T0 + 1000); // 1 intento → 5 aciertos
    const resolved = resolveRecon(s);
    expect(resolved.heist?.reconMeritByPlayer?.p0).toEqual({ hits: 5, asked: 5 });
    expect(resolved.heist?.reconMeritByPlayer?.p1).toEqual({ hits: 0, asked: 5 });
    expect(resolved.heist?.reconTeamScore).toBeCloseTo(5 / 25);
    expect(resolved.heist?.alibiHolderId).toBe("p0"); // única con papeletas
    expect(resolved.meritByPlayer.p0?.reconHits).toBe(5);
  });

  it("sin papeletas no hay coartada", () => {
    const resolved = resolveRecon(openRecon(room(5, "codeLock"), 7));
    expect(resolved.heist?.alibiHolderId).toBeNull();
  });
});
