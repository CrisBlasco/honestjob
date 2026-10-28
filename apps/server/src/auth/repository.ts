// Acceso a D1 para auth e índice de salas. SQL parametrizado (nunca interpolado).
// Todo lo sensible (tokens) llega ya hasheado desde tokens.ts; aquí no se genera ni loguea nada secreto.

import type { D1Database } from "@cloudflare/workers-types";

export interface UserRow {
  id: string;
  email: string;
  emailVerified: number;
  nickname: string;
  createdAt: number;
  consentedTermsAt: number | null;
  emailOptIn: number;
}

export interface MagicLinkRow {
  tokenHash: string;
  userId: string;
  email: string;
  roomCode: string | null;
  expiresAt: number;
  usedAt: number | null;
}

export interface RoomIndexRow {
  code: string;
  durableObjectId: string;
  hostUserId: string;
  status: string;
  createdAt: number;
}

export function findUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  return db.prepare("SELECT * FROM User WHERE email = ?").bind(email).first<UserRow>();
}

export function findUserById(db: D1Database, id: string): Promise<UserRow | null> {
  return db.prepare("SELECT * FROM User WHERE id = ?").bind(id).first<UserRow>();
}

export async function createUser(
  db: D1Database,
  user: {
    id: string;
    email: string;
    nickname: string;
    createdAt: number;
    consentedTermsAt: number | null;
    emailOptIn: boolean;
  },
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO User (id, email, emailVerified, nickname, createdAt, consentedTermsAt, emailOptIn) VALUES (?, ?, 0, ?, ?, ?, ?)",
    )
    .bind(
      user.id,
      user.email,
      user.nickname,
      user.createdAt,
      user.consentedTermsAt,
      user.emailOptIn ? 1 : 0,
    )
    .run();
}

export async function markEmailVerified(db: D1Database, userId: string): Promise<void> {
  await db.prepare("UPDATE User SET emailVerified = 1 WHERE id = ?").bind(userId).run();
}

// --- Magic link (de un solo uso) ---

export async function insertMagicLink(
  db: D1Database,
  row: {
    tokenHash: string;
    userId: string;
    email: string;
    roomCode: string | null;
    expiresAt: number;
  },
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO MagicLinkToken (tokenHash, userId, email, roomCode, expiresAt, usedAt) VALUES (?, ?, ?, ?, ?, NULL)",
    )
    .bind(row.tokenHash, row.userId, row.email, row.roomCode, row.expiresAt)
    .run();
}

/**
 * Consume el token de forma ATÓMICA: lo marca usado solo si sigue válido (sin usar y no caducado).
 * Devuelve la fila si el consumo tuvo éxito (→ primer y único uso); `null` si ya se usó, no existe o caducó.
 */
export async function consumeMagicLink(
  db: D1Database,
  tokenHash: string,
  now: number,
): Promise<MagicLinkRow | null> {
  const update = await db
    .prepare(
      "UPDATE MagicLinkToken SET usedAt = ? WHERE tokenHash = ? AND usedAt IS NULL AND expiresAt > ?",
    )
    .bind(now, tokenHash, now)
    .run();
  if (update.meta.changes !== 1) return null;
  return db
    .prepare("SELECT * FROM MagicLinkToken WHERE tokenHash = ?")
    .bind(tokenHash)
    .first<MagicLinkRow>();
}

// --- Sesión ---

export async function insertSession(
  db: D1Database,
  row: { tokenHash: string; userId: string; expiresAt: number; createdAt: number },
): Promise<void> {
  await db
    .prepare("INSERT INTO Session (tokenHash, userId, expiresAt, createdAt) VALUES (?, ?, ?, ?)")
    .bind(row.tokenHash, row.userId, row.expiresAt, row.createdAt)
    .run();
}

export async function findValidSessionUserId(
  db: D1Database,
  tokenHash: string,
  now: number,
): Promise<string | null> {
  const row = await db
    .prepare("SELECT userId FROM Session WHERE tokenHash = ? AND expiresAt > ?")
    .bind(tokenHash, now)
    .first<{ userId: string }>();
  return row?.userId ?? null;
}

export async function deleteSession(db: D1Database, tokenHash: string): Promise<void> {
  await db.prepare("DELETE FROM Session WHERE tokenHash = ?").bind(tokenHash).run();
}

// --- Índice de salas ---

export async function insertRoomIndex(db: D1Database, row: RoomIndexRow): Promise<void> {
  await db
    .prepare(
      "INSERT OR REPLACE INTO RoomIndex (code, durableObjectId, hostUserId, status, createdAt) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(row.code, row.durableObjectId, row.hostUserId, row.status, row.createdAt)
    .run();
}

export function getRoomIndex(db: D1Database, code: string): Promise<RoomIndexRow | null> {
  return db.prepare("SELECT * FROM RoomIndex WHERE code = ?").bind(code).first<RoomIndexRow>();
}

export async function setRoomStatus(db: D1Database, code: string, status: string): Promise<void> {
  await db.prepare("UPDATE RoomIndex SET status = ? WHERE code = ?").bind(status, code).run();
}
