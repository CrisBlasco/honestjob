-- Migración inicial de D1 (Convenciones §5: migraciones versionadas por Wrangler).
-- Datos DURADEROS que sobreviven a la partida (tecnico/Traidores-Online-Diseno §6.4).
-- Visibilidad: email 🔒 (nunca se serializa a otros); nickname 🌐 (público desde el inicio).

-- Cuenta de usuario. Acceso SIN contraseña (magic link, verificación antes de entrar).
CREATE TABLE User (
  id               TEXT PRIMARY KEY,
  email            TEXT NOT NULL UNIQUE,   -- 🔒 login + aviso de respaldo
  emailVerified    INTEGER NOT NULL DEFAULT 0, -- 0/1
  nickname         TEXT NOT NULL,          -- 🌐 nombre público del jugador
  createdAt        INTEGER NOT NULL,       -- epoch ms
  notificationPrefs TEXT,                  -- 🔒 JSON (push/email); null = por defecto
  consentedTermsAt INTEGER,                -- epoch ms del consentimiento RGPD (términos)
  emailOptIn       INTEGER NOT NULL DEFAULT 0 -- 0/1 avisos por email (opcional)
);

-- Índice ligero de salas: encontrar/listar sin despertar el Durable Object.
CREATE TABLE RoomIndex (
  code            TEXT PRIMARY KEY,        -- código de sala (único para unirse)
  durableObjectId TEXT NOT NULL,           -- id del DO que tiene el estado vivo
  hostUserId      TEXT NOT NULL,
  status          TEXT NOT NULL,           -- lobby | active | finished
  createdAt       INTEGER NOT NULL
);

-- Token del magic link: de UN SOLO USO, caducidad 24 h. Se guarda HASHEADO (nunca en claro).
CREATE TABLE MagicLinkToken (
  tokenHash  TEXT PRIMARY KEY,             -- SHA-256 del token opaco
  userId     TEXT NOT NULL,
  email      TEXT NOT NULL,
  roomCode   TEXT,                         -- sala a la que volver tras verificar (opcional)
  expiresAt  INTEGER NOT NULL,             -- epoch ms
  usedAt     INTEGER                       -- epoch ms al consumirlo; null = sin usar
);

-- Sesión: caducidad ~2 semanas. Se guarda HASHEADA; el token va en cookie HttpOnly.
CREATE TABLE Session (
  tokenHash  TEXT PRIMARY KEY,             -- SHA-256 del token de sesión
  userId     TEXT NOT NULL,
  expiresAt  INTEGER NOT NULL,             -- epoch ms
  createdAt  INTEGER NOT NULL
);

CREATE INDEX idx_magiclink_userId ON MagicLinkToken(userId);
CREATE INDEX idx_session_userId ON Session(userId);
