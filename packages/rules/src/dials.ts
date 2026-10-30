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
