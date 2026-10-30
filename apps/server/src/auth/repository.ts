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
 * Mira (sin consumir) un magic link VÁLIDO (sin usar y no caducado). Para decidir en `verify` si el email
 * ya tiene cuenta ANTES de consumir el enlace (los usuarios nuevos lo consumen al completar el perfil). El
 * `userId` puede apuntar a una cuenta aún inexistente (prospectiva, pre-generada en `request-link`).
 */
export async function findMagicLink(
  db: D1Database,
  tokenHash: string,
  now: number,
): Promise<MagicLinkRow | null> {
  return db
    .prepare(
      "SELECT * FROM MagicLinkToken WHERE tokenHash = ? AND usedAt IS NULL AND expiresAt > ?",
    )
    .bind(tokenHash, now)
    .first<MagicLinkRow>();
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

// --- Borrado de cuenta (RGPD art. 17 — supresión). Borrado REAL, no marcado. ---
// La cuenta y todo lo personal ligado a ella se eliminan de D1 en cascada (manual: D1 no fuerza FKs
// entre estas tablas). El estado de juego vivo en los Durable Objects es efímero y se purga al
// terminar/expirar la sala (ver tecnico/Privacidad-y-Datos.md), fuera del alcance de D1.

/** Borra la fila `User`. Hacerlo DESPUÉS de las tablas dependientes para no dejar huérfanos a medias. */
export async function deleteUser(db: D1Database, userId: string): Promise<void> {
  await db.prepare("DELETE FROM User WHERE id = ?").bind(userId).run();
}

/** Borra TODAS las sesiones del usuario (invalida el acceso en todos sus dispositivos). */
export async function deleteSessionsByUser(db: D1Database, userId: string): Promise<void> {
  await db.prepare("DELETE FROM Session WHERE userId = ?").bind(userId).run();
}

/** Borra los magic links pendientes del usuario (ningún enlace de acceso sobrevive al borrado). */
export async function deleteMagicLinksByUser(db: D1Database, userId: string): Promise<void> {
  await db.prepare("DELETE FROM MagicLinkToken WHERE userId = ?").bind(userId).run();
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

// --- Suscripciones Web Push (RFC 8291) ---
// El contenido de los avisos NUNCA lleva secretos; aquí solo se guardan las claves del cliente.

export interface PushSubscriptionRow {
  userId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  createdAt: number;
}

/** Alta o actualización por `endpoint` (re-suscribir refresca las claves y el dueño). */
export async function upsertPushSubscription(
  db: D1Database,
  row: PushSubscriptionRow,
): Promise<void> {
  await db
    .prepare(
      "INSERT OR REPLACE INTO PushSubscription (userId, endpoint, p256dh, auth, createdAt) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(row.userId, row.endpoint, row.p256dh, row.auth, row.createdAt)
    .run();
}

/** Baja de una suscripción concreta (el usuario desactiva el push en ese dispositivo). */
export async function deletePushSubscription(db: D1Database, endpoint: string): Promise<void> {
  await db.prepare("DELETE FROM PushSubscription WHERE endpoint = ?").bind(endpoint).run();
}

/** Todas las suscripciones de un usuario (para avisarle en todos sus dispositivos). */
export function listPushSubscriptionsByUser(
  db: D1Database,
  userId: string,
): Promise<{ results: PushSubscriptionRow[] }> {
  return db
    .prepare("SELECT * FROM PushSubscription WHERE userId = ?")
    .bind(userId)
    .all<PushSubscriptionRow>();
}

/** Purga una suscripción obsoleta (el push service respondió 404/410 → endpoint muerto). */
export async function deletePushSubscriptionsByEndpoint(
  db: D1Database,
  endpoint: string,
): Promise<void> {
  await db.prepare("DELETE FROM PushSubscription WHERE endpoint = ?").bind(endpoint).run();
}

/** Borra TODAS las suscripciones push del usuario (parte del borrado de cuenta RGPD). */
export async function deletePushSubscriptionsByUser(db: D1Database, userId: string): Promise<void> {
  await db.prepare("DELETE FROM PushSubscription WHERE userId = ?").bind(userId).run();
}
