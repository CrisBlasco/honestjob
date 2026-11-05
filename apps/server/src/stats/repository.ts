// Acceso a D1 para el ranking persistente y las estadísticas por jugador. SQL parametrizado.
// Fuente de verdad: GameResult (hecho append-only). Agregado servido al ranking: PlayerStats (UPSERT).
// Los BOTS no se persisten: persistGameResults filtra a los userId que existan en User.
// Ver Decisiones.md §1 "Ranking general" y tecnico/Traidores-Online-Diseno §6.4.

import type { D1Database } from "@cloudflare/workers-types";
import { ALL_TIME_SEASON, type RankingEntry, type RankingSelfLine } from "@repo/contract";
import type { GameResultRow } from "@repo/rules";

/** Fila cruda del agregado por usuario (+ nickname por JOIN). El endpoint deriva los ratios. */
export interface PlayerStatsRow {
  userId: string;
  nickname: string;
  seasonId: string;
  gamesPlayed: number;
  income: number;
  loyalGames: number;
  loyalWins: number;
  vultureGames: number;
  vultureWins: number;
  vultureStash: number;
  reconHits: number;
  reconAsked: number;
}

/**
 * Persiste el resultado de una partida terminada. Idempotente por `(roomCode, userId, seasonId)`:
 *  1. filtra los jugadores REALES (userId presente en User) → descarta bots;
 *  2. INSERT OR IGNORE en GameResult (hecho) y mira `meta.changes` para saber si la fila es NUEVA;
 *  3. UPSERT incremental en PlayerStats SOLO para las filas nuevas → reintentos/doble alarma no doblan.
 */
export async function persistGameResults(db: D1Database, rows: GameResultRow[]): Promise<void> {
  if (rows.length === 0) return;

  // 1) Quédate solo con usuarios reales (los bots tienen un userId que no existe en User).
  const ids = rows.map((r) => r.userId);
  const placeholders = ids.map(() => "?").join(", ");
  const existing = await db
    .prepare(`SELECT id FROM User WHERE id IN (${placeholders})`)
    .bind(...ids)
    .all<{ id: string }>();
  const realIds = new Set(existing.results.map((r) => r.id));
  const realRows = rows.filter((r) => realIds.has(r.userId));
  if (realRows.length === 0) return;

  // 2) Inserta el hecho (idempotente) y detecta cuáles son nuevos.
  const fresh: GameResultRow[] = [];
  for (const r of realRows) {
    const res = await db
      .prepare(
        `INSERT OR IGNORE INTO GameResult
           (roomCode, userId, seasonId, role, won, income, stash, reconHits, reconAsked, finishedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        r.roomCode,
        r.userId,
        ALL_TIME_SEASON,
        r.role,
        r.won ? 1 : 0,
        r.income,
        r.stash,
        r.reconHits,
        r.reconAsked,
        r.finishedAt,
      )
      .run();
    if (res.meta.changes === 1) fresh.push(r);
  }
  if (fresh.length === 0) return;

  // 3) UPSERT del agregado, solo para los hechos nuevos (una sentencia por jugador, en un batch atómico).
  const upserts = fresh.map((r) => {
    const isLoyal = r.role === "loyal";
    const isVulture = r.role === "vulture";
    return db
      .prepare(
        `INSERT INTO PlayerStats
           (userId, seasonId, gamesPlayed, income, loyalGames, loyalWins,
            vultureGames, vultureWins, vultureStash, reconHits, reconAsked, lastPlayedAt)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(userId, seasonId) DO UPDATE SET
           gamesPlayed  = gamesPlayed  + 1,
           income       = income       + excluded.income,
           loyalGames   = loyalGames   + excluded.loyalGames,
           loyalWins    = loyalWins    + excluded.loyalWins,
           vultureGames = vultureGames + excluded.vultureGames,
           vultureWins  = vultureWins  + excluded.vultureWins,
           vultureStash = vultureStash + excluded.vultureStash,
           reconHits    = reconHits    + excluded.reconHits,
           reconAsked   = reconAsked   + excluded.reconAsked,
           lastPlayedAt = MAX(lastPlayedAt, excluded.lastPlayedAt)`,
      )
      .bind(
        r.userId,
        ALL_TIME_SEASON,
        r.income,
        isLoyal ? 1 : 0,
        isLoyal && r.won ? 1 : 0,
        isVulture ? 1 : 0,
        isVulture && r.won ? 1 : 0,
        isVulture ? r.stash : 0,
        r.reconHits,
        r.reconAsked,
        r.finishedAt,
      );
  });
  await db.batch(upserts);
}

/** TOP del ranking por ingresos (solo usuarios con `>= minGames`). `position` vía RANK() (empates comparten). */
export async function getRanking(
  db: D1Database,
  seasonId: string,
  minGames: number,
  limit: number,
): Promise<RankingEntry[]> {
  const res = await db
    .prepare(
      `SELECT ps.userId AS userId, u.nickname AS nickname, ps.income AS income,
              RANK() OVER (ORDER BY ps.income DESC) AS position
         FROM PlayerStats ps
         JOIN User u ON u.id = ps.userId
        WHERE ps.seasonId = ? AND ps.gamesPlayed >= ?
        ORDER BY ps.income DESC, ps.lastPlayedAt ASC
        LIMIT ?`,
    )
    .bind(seasonId, minGames, limit)
    .all<RankingEntry>();
  return res.results;
}

/** La "línea del jugador": su posición e ingresos y cuánto le falta para el puesto de arriba. */
export async function getRankingSelfLine(
  db: D1Database,
  seasonId: string,
  minGames: number,
  userId: string,
): Promise<RankingSelfLine | null> {
  const row = await db
    .prepare(
      `WITH ranked AS (
         SELECT ps.userId AS userId, ps.income AS income,
                RANK() OVER (ORDER BY ps.income DESC) AS position,
                LAG(ps.income) OVER (ORDER BY ps.income DESC) AS incomeAbove
           FROM PlayerStats ps
          WHERE ps.seasonId = ? AND ps.gamesPlayed >= ?
       )
       SELECT position, income, incomeAbove FROM ranked WHERE userId = ?`,
    )
    .bind(seasonId, minGames, userId)
    .first<{ position: number; income: number; incomeAbove: number | null }>();
  if (!row) return null;
  return {
    position: row.position,
    income: row.income,
    toNextRank: row.incomeAbove === null ? 0 : row.incomeAbove - row.income,
  };
}

/** Agregado por usuario + nickname (JOIN User). `null` si el usuario no existe o aún no tiene stats. */
export function getPlayerStats(
  db: D1Database,
  seasonId: string,
  userId: string,
): Promise<PlayerStatsRow | null> {
  return db
    .prepare(
      `SELECT ps.userId AS userId, u.nickname AS nickname, ps.seasonId AS seasonId,
              ps.gamesPlayed AS gamesPlayed, ps.income AS income,
              ps.loyalGames AS loyalGames, ps.loyalWins AS loyalWins,
              ps.vultureGames AS vultureGames, ps.vultureWins AS vultureWins,
              ps.vultureStash AS vultureStash, ps.reconHits AS reconHits, ps.reconAsked AS reconAsked
         FROM PlayerStats ps
         JOIN User u ON u.id = ps.userId
        WHERE ps.userId = ? AND ps.seasonId = ?`,
    )
    .bind(userId, seasonId)
    .first<PlayerStatsRow>();
}

// --- Borrado de cuenta (RGPD art. 17). Ligadas a userId → se borran antes del propio User. ---

/** Borra los hechos de partida del usuario (desaparece del histórico auditable). */
export async function deleteGameResultsByUser(db: D1Database, userId: string): Promise<void> {
  await db.prepare("DELETE FROM GameResult WHERE userId = ?").bind(userId).run();
}

/** Borra el agregado del usuario (desaparece del ranking y de las estadísticas). */
export async function deletePlayerStatsByUser(db: D1Database, userId: string): Promise<void> {
  await db.prepare("DELETE FROM PlayerStats WHERE userId = ?").bind(userId).run();
}
