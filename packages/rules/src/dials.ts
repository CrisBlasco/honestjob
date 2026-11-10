// Valores de arranque de los diales de balance (fuente única en código).
// Diseño: ideation/Diales-Motor-Arranque.md + PENDIENTES §3 (parámetros a CALIBRAR con datos).
// Aquí van los valores; las fórmulas que los usan viven en loot.ts / recon.ts / night.ts.

/** `c` — botín potencial por jugador vivo y noche (incluye el recon). */
export const LOOT_PER_ALIVE_PLAYER = 10_000;

/** `ρ` — fracción del botín de ronda que depende del recon (el resto se asegura). */
export const RECON_LOOT_FRACTION = 0.2;

/** Tope de tajada por noche = una parte de ronda (`c`). */
export const CUT_MAX_PER_NIGHT = LOOT_PER_ALIVE_PLAYER;

/** Fracción de calor que se conserva una noche sin picotear (enfriamiento −50 %). */
export const HEAT_RETAINED_WHEN_IDLE = 0.5;

/** Curva del confidente `c(s) = s / (w·W + f·s)` — parámetros de arranque (Mecanica §3, Diales §2). */
export const VULTURE_BASE_WIN_PROB = 0.5; // `w`
export const WINNING_SHARE = LOOT_PER_ALIVE_PLAYER; // `W` (una parte de ronda)
export const CONFISCATED_FRACTION = 0.5; // `f`

/** Cronómetro interno del recon, por pregunta (segundos). Único punto de ajuste (feedback de testeo: +5 s). */
export const RECON_TIMER_SECONDS = 15;

/** `preguntasPorJugador` — tanda por usuario (defensa anti-copia). */
export const RECON_QUESTIONS_PER_PLAYER = 5;

/** `opcionesPorPregunta` — 4 en general (comparar es binario = 2). */
export const RECON_OPTIONS_PER_QUESTION = 4;

/** `numEmpleados` — tamaño del dossier de la ronda. */
export const RECON_NUM_EMPLOYEES = 8;

/** `m` — multiplicador del umbral de visibilidad de la tajada: `U = m · (buitres / vivos)`. */
export const SKIM_VISIBILITY_MULTIPLIER = 1.5;

// --- La Combinación (PoC de recon tipo Mastermind) — todo A CALIBRAR en playtest ---
/** Posiciones de la combinación. */
export const CODE_LOCK_LENGTH = 4;
/**
 * Símbolos posibles: dígitos 0..N-1. 10 = teclado de alarma 0–9. Con feedback POR POSICIÓN, 6 símbolos
 * eran demasiado fáciles (jugador lógico: mediana 3, siempre ≤4); con 10 la mediana vuelve a ~4.
 */
export const CODE_LOCK_SYMBOLS = 10;
/** La COMBINACIÓN no repite dígitos (5.040 posibles). Los intentos sí pueden repetir. */
export const CODE_LOCK_CODE_ALLOWS_REPEATS = false;
/** Tope de intentos: la tabla de puntuación llega a 8; el fallo honrado (~20–30 %) lo marca el reloj. */
export const CODE_LOCK_MAX_GUESSES = 8;
/** Margen de red (ms) sobre el reloj de La Combinación antes de rechazar un intento por tiempo. */
export const CODE_LOCK_GRACE_MS = 3_000;
/** Reloj de la partida completa (segundos). */
export const CODE_LOCK_TIMER_SECONDS = 60;
/**
 * Intentos usados → aciertos equivalentes (sobre `RECON_QUESTIONS_PER_PLAYER`) = papeletas de coartada.
 * Índice = nº de intentos; más allá del final o sin resolver → 0.
 */
export const CODE_LOCK_SCORE_BY_GUESSES = [0, 5, 5, 5, 5, 4, 3, 2, 1] as const;

// --- Reparto del botín honrado (Balance §6–§7) ---
/** `μ` — fracción del botín que va por mérito (el resto, base igual). */
export const MERIT_FRACTION = 0.5;
/** `β` — dentro del mérito, peso del recon frente al voto. */
export const RECON_MERIT_WEIGHT = 0.5;
/** `k` — suavizado Laplace hacia la media (anti "genio de 2 días"). */
export const MERIT_SMOOTHING = 3;
/** `primaFuga` — prima del bono de golpe limpio (honrados que cazan a todos). */
export const CLEAN_HEIST_BONUS_PREMIUM = 0.3;

/** Esqueleto de operadores por tanda (MVP). Se baraja por jugador. */
export const DEFAULT_RECON_SKELETON = [
  "lookup",
  "lookup",
  "compare",
  "relational",
  "lookupInverse",
] as const;

// --- La Huida (recon tipo carrera: esquivar obstáculos en 3 carriles) — A CALIBRAR en playtest ---
// La dificultad se fija en TIEMPOS HUMANOS, no en velocidades: la velocidad sale de cuánto se ve por delante.
/** Carriles de la carretera (decidido 2026-11-10: 3; con 2 sería acertar uno de dos). */
export const GETAWAY_LANES = 3;
/** Distancia visible por delante del coche (unidades de pista; solo escala la velocidad). */
export const GETAWAY_VIEW_DISTANCE = 100;
/** Al salir, un obstáculo tarda esto en llegar desde que asoma en el horizonte. */
export const GETAWAY_START_PREVIEW_MS = 2_000;
/**
 * TOPE de velocidad: un obstáculo nunca tarda menos que esto en llegar desde que asoma. Por encima del
 * tiempo de reacción de elección de una persona normal (~400–500 ms + toque), así nunca es injugable.
 * 1.200 → 950 (2026-11-10, playtest: «todo el mundo llega a 5 checkpoints fácilmente»).
 */
export const GETAWAY_MIN_PREVIEW_MS = 950;
/** Segundos hasta llegar al tope de velocidad (luego ya no acelera). */
export const GETAWAY_RAMP_SECONDS = 18;
/** La primera fila llega a los… (ms desde la salida). */
export const GETAWAY_FIRST_ROW_MS = 2_000;
/**
 * Hueco base entre filas al salir y al llegar al tope (ms); se interpola con la rampa. Con 420 ms al final,
 * el conductor medio simulado (recalibrado con el playtest) completa ~69 % de carreras (≈ 31 % de fallo).
 */
export const GETAWAY_ROW_GAP_START_MS = 1_150;
export const GETAWAY_ROW_GAP_END_MS = 420;
/** Variación aleatoria extra del hueco (0..N ms) para que el ritmo no sea predecible. */
export const GETAWAY_ROW_GAP_JITTER_MS = 300;
/** Tiempo extra que se garantiza por cada carril que haya que cruzar para llegar al hueco. */
export const GETAWAY_LANE_SHIFT_MS = 180;
/** Probabilidad de fila con 2 carriles cortados (nunca los 3), al salir y en el tope. */
export const GETAWAY_DOUBLE_BLOCK_START = 0.2;
export const GETAWAY_DOUBLE_BLOCK_END = 0.75;
/** Momentos de los 5 puntos de control (s desde la salida); el último es la meta. */
export const GETAWAY_CHECKPOINT_SECONDS = [10, 19, 27, 34, 40] as const;
/** Tope de toques que acepta el servidor en una carrera (anti-basura). */
export const GETAWAY_MAX_INPUTS = 400;
/** Margen de red (ms) al validar que los toques caben en el tiempo transcurrido en el servidor. */
export const GETAWAY_GRACE_MS = 3_000;
/** Cuenta atrás entre pulsar «Arrancar» y la salida (ms): el reloj de la carrera empieza tras ella. */
export const GETAWAY_COUNTDOWN_MS = 3_000;
