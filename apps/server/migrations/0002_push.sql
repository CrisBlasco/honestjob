-- Migración D1: suscripciones Web Push (Convenciones §5: migraciones versionadas por Wrangler).
-- Avisos "te toca" en el juego asíncrono. El CONTENIDO de la notificación NUNCA lleva secretos
-- (ni roles, ni tajadas, ni alijo, ni respuestas del recon): solo mensajes genéricos + roomCode + ronda.
-- Ver tecnico/Notificaciones.md.

-- Suscripción Web Push de un navegador/dispositivo de un usuario (RFC 8291: p256dh + auth del cliente).
-- `endpoint` es la PK: el push service la emite única por suscripción; re-suscribir actualiza las claves.
CREATE TABLE PushSubscription (
  userId    TEXT NOT NULL,          -- dueño de la suscripción (User.id)
  endpoint  TEXT PRIMARY KEY,       -- URL del push service (única por suscripción)
  p256dh    TEXT NOT NULL,          -- clave pública P-256 del cliente (base64url), para el cifrado
  auth      TEXT NOT NULL,          -- secreto de autenticación del cliente (base64url)
  createdAt INTEGER NOT NULL        -- epoch ms
);

-- Buscar todas las suscripciones de un usuario (para avisarle en todos sus dispositivos).
CREATE INDEX idx_pushsubscription_userId ON PushSubscription(userId);
