import { describe, expect, it } from "vitest";
import { addPlayer, advance, createRoom, startGame } from "./machine";
import {
  openRecon,
  reconComplete,
  recordRecon,
  recordWatchTarget,
  resolveNight,
  resolveRecon,
} from "./night";
import { assignRoles } from "./roles";
import { serializeFor } from "./serialize";
import type { RoomState } from "./state";

function nightRoom(n: number, lookout = false): RoomState {
  let s = createRoom({
    code: "ABCD",
    hostUserId: "u0",
    config: {
      vulturesCount: 0,
      lookoutEnabled: lookout,
      crewsEnabled: false,
      phaseDurationMinutes: 60,
    },
  });
  for (let i = 0; i < n; i++) s = addPlayer(s, { id: `p${i}`, userId: `u${i}`, nickname: `n${i}` });
  s = advance(assignRoles(startGame(s), { seed: 42 }), 1000);
  return openRecon(s, 7);
}

/** Respuestas de un jugador: elige la opción 0 de cada pregunta (suficiente para "enviar"). */
function answersFor(state: RoomState, playerId: string) {
  const qs = state.heist?.questionsByPlayer[playerId] ?? [];
  return qs.map((q) => ({ questionId: q.id, optionIndex: 0 }));
}

function submitAll(state: RoomState): RoomState {
  let s = state;
  for (const p of s.players) s = recordRecon(s, p.id, answersFor(s, p.id));
  return s;
}

describe("openRecon — abre la noche en el paso recon con dossier", () => {
  const s = nightRoom(5);

  it("deja la sala en night/recon con un golpe en curso sin resolver", () => {
    expect(s.phase).toBe("night");
    expect(s.step).toBe("recon");
    expect(s.heist).not.toBeNull();
    expect(s.heist?.reconTeamScore).toBeNull();
  });

  it("genera una tanda para cada jugador vivo", () => {
    expect(Object.keys(s.heist?.questionsByPlayer ?? {})).toHaveLength(5);
  });
});

describe("recordRecon / reconComplete", () => {
  it("no está completo hasta que todos los vivos envían", () => {
    let s = nightRoom(5);
    expect(reconComplete(s)).toBe(false);
    s = recordRecon(s, "p0", answersFor(s, "p0"));
    expect(s.heist?.reconSubmitted).toContain("p0");
    expect(reconComplete(s)).toBe(false);
    s = submitAll(s);
    expect(reconComplete(s)).toBe(true);
  });

  it("rechaza registrar recon fuera de la noche", () => {
    const lobby = createRoom({
      code: "ABCD",
      hostUserId: "u0",
      config: {
        vulturesCount: 0,
        lookoutEnabled: false,
        crewsEnabled: false,
        phaseDurationMinutes: 60,
      },
    });
    expect(() => recordRecon(lobby, "p0", [])).toThrow();
  });

  it("rechaza un jugador que no está en la sala", () => {
    const s = nightRoom(5);
    expect(() => recordRecon(s, "fantasma", [])).toThrow();
  });
});

describe("recordWatchTarget — solo el Vigía", () => {
  it("un no-Vigía no puede vigilar", () => {
    const s = nightRoom(5);
    const notLookout = s.players.find((p) => !p.isLookout)?.id as string;
    expect(() => recordWatchTarget(s, notLookout, "p0")).toThrow();
  });

  it("el Vigía vivo fija su objetivo", () => {
    const s = nightRoom(8, true); // con Vigía permitido desde N≥8
    const lookout = s.players.find((p) => p.isLookout)?.id as string;
    const next = recordWatchTarget(s, lookout, "p0");
    expect(next.heist?.watchTargetByLookout[lookout]).toBe("p0");
  });
});

describe("resolveRecon / resolveNight", () => {
  it("resolveRecon corrige y pasa a vault con resultados coherentes", () => {
    const s = resolveRecon(submitAll(nightRoom(5)));
    expect(s.step).toBe("vault");
    expect(s.heist?.reconTeamScore).toBeGreaterThanOrEqual(0);
    expect(s.heist?.reconTeamScore).toBeLessThanOrEqual(1);
    expect(typeof s.heist?.vaultBlind).toBe("boolean");
    expect(s.heist?.reconMeritByPlayer).not.toBeNull();
  });

  it("resolveNight avanza al día conservando el recon corregido", () => {
    const s = resolveNight(submitAll(nightRoom(5)), 2000);
    expect(s.phase).toBe("day");
    expect(s.step).toBe("amanecer");
    expect(s.heist?.reconTeamScore).not.toBeNull();
  });
});

describe("serializeFor durante el recon — NO filtra la verdad", () => {
  const s = nightRoom(5);
  const view = serializeFor(s, "p0");

  it("entrega al jugador su tanda, solo con id/text/options", () => {
    expect(view.self.recon?.questions.length).toBe(5);
    for (const q of view.self.recon?.questions ?? []) {
      expect(Object.keys(q).sort()).toEqual(["id", "options", "text"]);
    }
  });

  it("la vista serializada no contiene correctIndex ni el flag especial", () => {
    const json = JSON.stringify(view);
    expect(json).not.toContain("correctIndex");
    expect(json).not.toContain("especial");
  });

  it("durante el recon aún no hay HeistView (no resuelto)", () => {
    expect(view.heist).toBeNull();
  });

  it("tras resolver el recon, la HeistView expone reconTeamScore y vaultBlind", () => {
    const resolved = resolveRecon(submitAll(s));
    const v = serializeFor(resolved, "p0");
    expect(v.heist?.reconTeamScore).toBeGreaterThanOrEqual(0);
    expect(typeof v.heist?.vaultBlind).toBe("boolean");
  });
});
