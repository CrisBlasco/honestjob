// Asignación de roles (capa 2) — funciones PURAS. La tabla de buitres por tamaño de sala es la
// FUENTE DE VERDAD (ideation/Configuracion-Equilibrio-MVP.md §1/§5, PENDIENTES §1):
//
//   N 5–7 → 1 buitre, Vigía PROHIBIDO
//   N 8   → 1 (sin Vigía) / 2 (con Vigía)
//   N 9–11→ 2 / 3        N 12 → 2 / 3
//   N 13–16→ 3 / 4       N 17–20 → 4 / 5
//
// El host NO elige el nº de buitres: se DERIVA de (N + Vigía). Su única palanca de balance es el Vigía
// On/Off (solo permitido desde N≥8). Con Vigía, UN honrado es el Vigía y se suma +1 buitre.

import type { Role } from "@repo/contract";
import type { RoomState } from "./state";

type LookoutPolicy = "forbidden" | "optional" | "recommended";

export interface RolePreset {
  min: number;
  max: number;
  baseVultures: number;
  /** Buitres con Vigía activo (= baseVultures + 1); `null` donde el Vigía está prohibido. */
  vulturesWithLookout: number | null;
  lookoutPolicy: LookoutPolicy;
}

/** La tabla congelada (5–20). Tramos sin solapamiento y contiguos. */
export const ROLE_PRESETS: readonly RolePreset[] = [
  { min: 5, max: 7, baseVultures: 1, vulturesWithLookout: null, lookoutPolicy: "forbidden" },
  { min: 8, max: 8, baseVultures: 1, vulturesWithLookout: 2, lookoutPolicy: "optional" },
  { min: 9, max: 11, baseVultures: 2, vulturesWithLookout: 3, lookoutPolicy: "optional" },
  { min: 12, max: 12, baseVultures: 2, vulturesWithLookout: 3, lookoutPolicy: "recommended" },
  { min: 13, max: 16, baseVultures: 3, vulturesWithLookout: 4, lookoutPolicy: "recommended" },
  { min: 17, max: 20, baseVultures: 4, vulturesWithLookout: 5, lookoutPolicy: "recommended" },
];

/** Rango MVP, derivado de la propia tabla (5–20). */
export const MIN_PLAYERS = Math.min(...ROLE_PRESETS.map((p) => p.min));
export const MAX_PLAYERS = Math.max(...ROLE_PRESETS.map((p) => p.max));

/**
 * Mínimo REBAJADO solo para DEV (`config.devSmallGame`): permite arrancar con 4 para probar el flujo con
 * menos gente. NUNCA en producción. La tabla congelada (`ROLE_PRESETS`) y `MIN_PLAYERS` NO cambian: el 4
 * se sirve con un preset aparte (`DEV_ROLE_PRESET`), solo visible cuando `dev` es true.
 */
export const DEV_MIN_PLAYERS = 4;
const DEV_ROLE_PRESET: RolePreset = {
  min: 4,
  max: 4,
  baseVultures: 1,
  vulturesWithLookout: null,
  lookoutPolicy: "forbidden",
};

/** El mínimo de jugadores EFECTIVO: 4 en dev (`devSmallGame`), 5 en producción. */
export function minPlayersFor(dev: boolean): number {
  return dev ? DEV_MIN_PLAYERS : MIN_PLAYERS;
}

/**
 * La fila de la tabla para `playerCount`. Lanza si está fuera del rango MVP (5–20). En `dev` admite
 * además el preset especial de 4 jugadores (`DEV_ROLE_PRESET`).
 */
export function rolePresetFor(playerCount: number, dev = false): RolePreset {
  if (dev && playerCount === DEV_MIN_PLAYERS) return DEV_ROLE_PRESET;
  const preset = ROLE_PRESETS.find((p) => playerCount >= p.min && playerCount <= p.max);
  if (!preset) {
    throw new Error(
      `nº de jugadores fuera de rango (${MIN_PLAYERS}–${MAX_PLAYERS}): ${playerCount}`,
    );
  }
  return preset;
}

/** Nº de buitres DERIVADO de la tabla según N y si el Vigía está activo. */
export function vultureCountFor(playerCount: number, lookoutEnabled: boolean, dev = false): number {
  const preset = rolePresetFor(playerCount, dev);
  if (!lookoutEnabled) return preset.baseVultures;
  if (preset.vulturesWithLookout == null) {
    throw new Error(`el Vigía no está permitido con ${playerCount} jugadores`);
  }
  return preset.vulturesWithLookout;
}

/** Valida la config de roles (N en rango y política del Vigía). Lanza error explícito si no es válida. */
export function validateRoleSetup(playerCount: number, lookoutEnabled: boolean, dev = false): void {
  const preset = rolePresetFor(playerCount, dev); // lanza si N fuera de rango
  if (lookoutEnabled && preset.lookoutPolicy === "forbidden") {
    throw new Error(`el Vigía no está permitido con ${playerCount} jugadores`);
  }
}

/**
 * PRNG determinista (mulberry32): misma semilla → misma secuencia. Sin dependencias.
 * Devuelve una función que da números en [0, 1). Se usa para que la asignación sea reproducible/auditable.
 */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Baraja (Fisher–Yates) una copia de `items` con el RNG dado. Puro respecto a la semilla. */
export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/**
 * Asigna roles en la fase `roleAssignment`. PURO: misma `seed` + mismo estado → mismo reparto.
 * - Deriva `vulturesCount` de la tabla y lo escribe en `config` (para la vista pública).
 * - Baraja los jugadores y marca los primeros `vulturesCount` como `vulture`.
 * - Si hay Vigía, marca a UN honrado (nunca un buitre) como `isLookout`.
 * - Guarda la `seed` en el estado.
 */
export function assignRoles(state: RoomState, args: { seed: number }): RoomState {
  if (state.phase !== "roleAssignment") {
    throw new Error("solo se asignan roles en la fase roleAssignment");
  }
  const playerCount = state.players.length;
  const dev = state.config.devSmallGame ?? false;
  validateRoleSetup(playerCount, state.config.lookoutEnabled, dev);
  const vulturesCount = vultureCountFor(playerCount, state.config.lookoutEnabled, dev);

  const rng = createRng(args.seed);
  const shuffledIds = shuffle(
    state.players.map((p) => p.id),
    rng,
  );
  const vultureIds = new Set(shuffledIds.slice(0, vulturesCount));
  // El Vigía es el primer honrado del barajado (determinista con la misma semilla).
  const lookoutId = state.config.lookoutEnabled
    ? shuffledIds.find((id) => !vultureIds.has(id))
    : undefined;

  const players = state.players.map((p) => {
    const role: Role = vultureIds.has(p.id) ? "vulture" : "loyal";
    return { ...p, role, isLookout: p.id === lookoutId };
  });

  return {
    ...state,
    seed: args.seed,
    config: { ...state.config, vulturesCount },
    players,
  };
}
