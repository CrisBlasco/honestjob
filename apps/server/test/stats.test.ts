// Ranking persistente + estadísticas por jugador (D1 real sobre Miniflare).
// Cubre: idempotencia exactly-once, agregación, filtro de bots, umbral de partidas, posición/“falta para
// subir”, ratios de la página de stats (sin fuga de email) y la cascada de borrado RGPD.
// La base D1 es COMPARTIDA (singleWorker): cada caso usa ids/roomCodes/seasonId únicos para no colisionar.
import { SELF, env } from "cloudflare:test";
import { ALL_TIME_SEASON } from "@repo/contract";
import type { GameResultRow } from "@repo/rules";
import { describe, expect, it } from "vitest";
import {
  deleteGameResultsByUser,
  deletePlayerStatsByUser,
  getPlayerStats,
  getRanking,
  getRankingSelfLine,
  persistGameResults,
} from "../src/stats/repository";

let n = 0;
const uid = (tag: string) => `u_${tag}_${Date.now()}_${n++}`;

async function insertUser(id: string, nickname = `nick-${id}`): Promise<void> {
  await env.DB.prepare(
    "INSERT INTO User (id, email, emailVerified, nickname, createdAt, emailOptIn) VALUES (?, ?, 1, ?, ?, 0)",
  )
    .bind(id, `${id}@example.com`, nickname, Date.now())
    .run();
}

const row = (over: Partial<GameResultRow>): GameResultRow => ({
  roomCode: `R_${n++}`,
  userId: "u",
  role: "loyal",
  won: false,
  income: 0,
  stash: 0,
  reconHits: 0,
  reconAsked: 0,
  finishedAt: Date.now(),
  ...over,
});

const countGameResults = async (userId: string): Promise<number> =>
  (
    await env.DB.prepare("SELECT COUNT(*) AS c FROM GameResult WHERE userId = ?")
      .bind(userId)
      .first<{ c: number }>()
  )?.c ?? 0;

describe("persistGameResults — idempotencia y agregación", () => {
  it("escribe hecho + agregado y NO dobla al reintentar la misma partida", async () => {
    const id = uid("idem");
    await insertUser(id);
    const rooms = [
      row({ roomCode: "IDEM1", userId: id, role: "vulture", won: true, income: 500, stash: 200 }),
    ];

    await persistGameResults(env.DB, rooms);
    await persistGameResults(env.DB, rooms); // reintento / doble alarma

    expect(await countGameResults(id)).toBe(1);
    const stats = await getPlayerStats(env.DB, ALL_TIME_SEASON, id);
    expect(stats).toMatchObject({
      gamesPlayed: 1,
      income: 500,
      vultureGames: 1,
      vultureWins: 1,
      vultureStash: 200,
      loyalGames: 0,
    });
  });

  it("acumula varias partidas del mismo usuario", async () => {
    const id = uid("agg");
    await insertUser(id);
    await persistGameResults(env.DB, [
      row({
        roomCode: "AGG1",
        userId: id,
        role: "loyal",
        won: true,
        income: 300,
        reconHits: 7,
        reconAsked: 10,
      }),
    ]);
    await persistGameResults(env.DB, [
      row({
        roomCode: "AGG2",
        userId: id,
        role: "vulture",
        won: false,
        income: 150,
        stash: 150,
        reconHits: 2,
        reconAsked: 5,
      }),
    ]);

    expect(await getPlayerStats(env.DB, ALL_TIME_SEASON, id)).toMatchObject({
      gamesPlayed: 2,
      income: 450,
      loyalGames: 1,
      loyalWins: 1,
      vultureGames: 1,
      vultureWins: 0,
      vultureStash: 150,
      reconHits: 9,
      reconAsked: 15,
    });
  });

  it("NO persiste bots (userId que no existe en User)", async () => {
    const bot = uid("bot"); // nunca se inserta en User
    await persistGameResults(env.DB, [row({ roomCode: "BOT1", userId: bot, income: 999 })]);
    expect(await countGameResults(bot)).toBe(0);
    expect(await getPlayerStats(env.DB, ALL_TIME_SEASON, bot)).toBeNull();
  });
});

describe("ranking — umbral, posición y falta para subir", () => {
  // seasonId propio por caso → aislamiento total del estado compartido.
  it("solo entran usuarios con >= 3 partidas; <3 no aparece ni tiene línea", async () => {
    const season = `s_umbral_${Date.now()}`;
    const few = uid("few");
    const many = uid("many");
    await insertUser(few);
    await insertUser(many);
    await env.DB.prepare(
      "INSERT INTO PlayerStats (userId, seasonId, gamesPlayed, income, lastPlayedAt) VALUES (?, ?, 2, 100, 1)",
    )
      .bind(few, season)
      .run();
    await env.DB.prepare(
      "INSERT INTO PlayerStats (userId, seasonId, gamesPlayed, income, lastPlayedAt) VALUES (?, ?, 3, 100, 1)",
    )
      .bind(many, season)
      .run();

    const top = await getRanking(env.DB, season, 3, 10);
    expect(top.map((e) => e.userId)).toContain(many);
    expect(top.map((e) => e.userId)).not.toContain(few);
    expect(await getRankingSelfLine(env.DB, season, 3, few)).toBeNull();
    expect(await getRankingSelfLine(env.DB, season, 3, many)).toMatchObject({
      position: 1,
      toNextRank: 0,
    });
  });

  it("posición y toNextRank: el nº1 tiene 0; el de abajo, la diferencia de ingresos", async () => {
    const season = `s_pos_${Date.now()}`;
    const top1 = uid("top1");
    const top2 = uid("top2");
    await insertUser(top1);
    await insertUser(top2);
    for (const [id, income] of [
      [top1, 1000],
      [top2, 700],
    ] as const) {
      await env.DB.prepare(
        "INSERT INTO PlayerStats (userId, seasonId, gamesPlayed, income, lastPlayedAt) VALUES (?, ?, 5, ?, 1)",
      )
        .bind(id, season, income)
        .run();
    }
    expect(await getRankingSelfLine(env.DB, season, 3, top1)).toMatchObject({
      position: 1,
      toNextRank: 0,
    });
    expect(await getRankingSelfLine(env.DB, season, 3, top2)).toMatchObject({
      position: 2,
      toNextRank: 300,
    });
  });
});

describe("endpoints públicos — forma y no-fuga", () => {
  it("GET /players/:id/stats devuelve ratios normalizados y SIN email", async () => {
    const id = uid("ep");
    await insertUser(id);
    await persistGameResults(env.DB, [
      row({
        roomCode: "EP1",
        userId: id,
        role: "vulture",
        won: true,
        income: 1000,
        stash: 300,
        reconHits: 8,
        reconAsked: 10,
      }),
    ]);
    const res = await SELF.fetch(`https://example.com/players/${id}/stats`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toMatchObject({
      userId: id,
      gamesPlayed: 1,
      income: 1000,
      averageIncome: 1000,
      vultureStashShare: 0.3, // 300 / 1000
      vultureWinRate: 1,
      reconAccuracy: 0.8, // 8 / 10
    });
    // Regla de oro: nada sensible en la vista pública.
    expect(JSON.stringify(body)).not.toContain("@example.com");
    expect(body).not.toHaveProperty("email");
  });

  it("GET /players/:id/stats → 404 si el jugador no tiene estadísticas", async () => {
    expect((await SELF.fetch("https://example.com/players/noexiste/stats")).status).toBe(404);
  });

  it("GET /ranking sin sesión → self null y forma válida", async () => {
    const res = await SELF.fetch("https://example.com/ranking");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { minGames: number; self: unknown; top: unknown[] };
    expect(body.minGames).toBe(3);
    expect(body.self).toBeNull();
    expect(Array.isArray(body.top)).toBe(true);
    expect(JSON.stringify(body)).not.toContain("@example.com");
  });
});

describe("borrado RGPD — el ranking olvida al usuario", () => {
  it("deleteGameResultsByUser + deletePlayerStatsByUser dejan al usuario sin rastro", async () => {
    const id = uid("rgpd");
    await insertUser(id);
    await persistGameResults(env.DB, [row({ roomCode: "RGPD1", userId: id, income: 400 })]);
    expect(await getPlayerStats(env.DB, ALL_TIME_SEASON, id)).not.toBeNull();

    await deleteGameResultsByUser(env.DB, id);
    await deletePlayerStatsByUser(env.DB, id);

    expect(await countGameResults(id)).toBe(0);
    expect(await getPlayerStats(env.DB, ALL_TIME_SEASON, id)).toBeNull();
  });
});
