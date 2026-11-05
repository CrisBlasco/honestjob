// Ranking general persistente + estadísticas por jugador (vistas públicas).
// Todo lo expuesto aquí es 🌐: cifras de ingresos y nickname que YA son públicos (Expediente).
// Nunca lleva email ni roles identificables de terceros (regla de oro: ver stats/repository.ts).
// Decisión de diseño: ranking por INGRESOS acumulados (honrado + buitre), top 10 público sin login,
// umbral ≥3 partidas; página de stats por jugador. Ver Decisiones.md §1 "Ranking general".

/** Temporada "histórico acumulado": mientras no haya temporadas reales, TODO vive aquí. */
export const ALL_TIME_SEASON = "all-time";

/** Nº mínimo de partidas para aparecer en el TOP público (decidido con la dueña). */
export const RANKING_MIN_GAMES = 3;

/** 🌐 Una fila del TOP del ranking. */
export interface RankingEntry {
  /** Puesto 1..N (RANK: comparte número en empates). */
  position: number;
  userId: string;
  nickname: string;
  /** Ingresos acumulados (Σ de lo ganado en cada partida, honrado + buitre). */
  income: number;
}

/**
 * La "línea del jugador" bajo el top: su sitio en el ranking aunque esté fuera del top 10.
 * `null` si el usuario aún no alcanza el umbral de partidas (el front muestra "te faltan N").
 */
export interface RankingSelfLine {
  position: number;
  income: number;
  /** Diferencia de ingresos con el jugador justo por encima; `0` si es el nº 1. */
  toNextRank: number;
}

/** 🌐 Respuesta del ranking: top + umbral aplicado + (si hay sesión) la línea propia. */
export interface RankingView {
  /** Temporada servida (`"all-time"` por ahora). */
  seasonId: string;
  /** Hasta 10 entradas, solo usuarios con `gamesPlayed >= minGames`. */
  top: RankingEntry[];
  /** Umbral aplicado (el front lo usa en el copy del "te faltan N partidas"). */
  minGames: number;
  /** Sitio del propio usuario; `null` sin sesión o con menos de `minGames` partidas. */
  self: RankingSelfLine | null;
}

/**
 * 🌐 Página de estadísticas de un jugador (pública por `userId`; también la ve su dueño en el perfil).
 * Ratios ya normalizados a 0..1 en el servidor (denominador 0 → 0); el front los formatea a %.
 */
export interface PlayerStatsView {
  userId: string;
  nickname: string;
  seasonId: string;
  gamesPlayed: number;
  income: number;
  /** `income / gamesPlayed` (0 si no ha jugado). */
  averageIncome: number;
  /** `vultureStash / income`: qué parte de TODOS sus ingresos vino de picotear (0..1). */
  vultureStashShare: number;
  /** `loyalWins / loyalGames` (0..1). */
  loyalWinRate: number;
  /** `vultureWins / vultureGames` (0..1). */
  vultureWinRate: number;
  /** `reconHits / reconAsked` (0..1). */
  reconAccuracy: number;
}
