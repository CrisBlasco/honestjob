-- Migración D1: resultados de partida + agregados para ranking y estadísticas.
-- (Convenciones §5: migraciones versionadas por Wrangler.) Ver Decisiones.md §1 "Ranking general".
-- Arquitectura híbrida: GameResult (hecho append-only, fuente de verdad auditable y base para recomputar
-- o abrir temporadas) + PlayerStats (agregado por usuario, UPSERT incremental; sirve el ranking SIN login
-- en una sola lectura). Visibilidad: todo lo expuesto es 🌐 (nickname + cifras de ingresos ya públicas en
-- el Expediente). Los BOTS no se persisten: solo se insertan userId que existan en User.
-- El nickname NO se duplica: se resuelve por JOIN User → al borrar la cuenta, el ranking deja de mostrarla.

-- Temporada. Centinela "histórico acumulado": mientras no haya temporadas reales, TODO vive aquí.
-- Activar temporadas luego = empezar a escribir con otro seasonId, sin tocar este esquema.
CREATE TABLE Season (
  id        TEXT PRIMARY KEY,        -- "all-time" (centinela); futuros: "2026-q1", etc.
  label     TEXT NOT NULL,           -- etiqueta pública ("Histórico")
  startsAt  INTEGER,                 -- epoch ms; NULL para el centinela all-time
  endsAt    INTEGER                  -- epoch ms; NULL = abierta/sin cierre
);
INSERT INTO Season (id, label, startsAt, endsAt) VALUES ('all-time', 'Histórico', NULL, NULL);

-- HECHO: el resultado de UN jugador real en UNA partida (append-only; auditable; base para recomputar).
-- Idempotencia: PK compuesta (roomCode, userId, seasonId) → un INSERT OR IGNORE al terminar no duplica si
-- finishGame se reintenta (doble alarma, reintento de acción). seasonId ya en la PK para que la futura
-- doble escritura por temporada (histórico + temporada activa) no exija migrar el esquema.
CREATE TABLE GameResult (
  roomCode    TEXT NOT NULL,            -- código de la sala (identifica la partida)
  userId      TEXT NOT NULL,            -- jugador REAL (existe en User); los bots no se insertan
  seasonId    TEXT NOT NULL DEFAULT 'all-time',
  role        TEXT NOT NULL,            -- "loyal" | "vulture" (rol final)
  won         INTEGER NOT NULL,         -- 0/1: su bando ganó
  income      INTEGER NOT NULL,         -- DossierPayout.total (stash + payout) = ingresos de la partida
  stash       INTEGER NOT NULL,         -- DossierPayout.stash (picoteado); relevante si role='vulture'
  reconHits   INTEGER NOT NULL DEFAULT 0, -- aciertos de recon del jugador
  reconAsked  INTEGER NOT NULL DEFAULT 0, -- preguntas de recon puestas mientras estuvo vivo
  finishedAt  INTEGER NOT NULL,         -- epoch ms de fin de partida
  PRIMARY KEY (roomCode, userId, seasonId)
);
CREATE INDEX idx_gameresult_userId ON GameResult(userId);
CREATE INDEX idx_gameresult_season ON GameResult(seasonId);

-- AGREGADO por usuario y temporada (una fila por (userId, seasonId)). Lo sirve el ranking sin login.
-- Mantenido por UPSERT incremental al terminar cada partida. Reconstruible desde GameResult.
CREATE TABLE PlayerStats (
  userId        TEXT NOT NULL,
  seasonId      TEXT NOT NULL DEFAULT 'all-time',
  gamesPlayed   INTEGER NOT NULL DEFAULT 0,
  income        INTEGER NOT NULL DEFAULT 0,  -- Σ income (ingresos acumulados) → clave del ranking
  loyalGames    INTEGER NOT NULL DEFAULT 0,  -- partidas jugadas como loyal
  loyalWins     INTEGER NOT NULL DEFAULT 0,  -- victorias siendo loyal
  vultureGames  INTEGER NOT NULL DEFAULT 0,  -- partidas jugadas como vulture
  vultureWins   INTEGER NOT NULL DEFAULT 0,  -- victorias siendo vulture
  vultureStash  INTEGER NOT NULL DEFAULT 0,  -- Σ stash en partidas como vulture (para % picoteado)
  reconHits     INTEGER NOT NULL DEFAULT 0,  -- Σ reconHits
  reconAsked    INTEGER NOT NULL DEFAULT 0,  -- Σ reconAsked
  lastPlayedAt  INTEGER NOT NULL DEFAULT 0,  -- epoch ms de la última partida (desempate de orden)
  PRIMARY KEY (userId, seasonId)
);
-- Índice que cubre el ranking: top por ingresos (con el umbral de partidas) dentro de una temporada.
CREATE INDEX idx_playerstats_rank ON PlayerStats(seasonId, income DESC, gamesPlayed);
