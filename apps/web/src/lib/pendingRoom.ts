// La creacion de la sala (op:create) exige sesion, que solo existe TRAS verificar el magic link.
// Por eso el host, al darse de alta, guarda su config + un codigo pre-generado aqui; cuando vuelve
// verificado (S4), se crea la sala con esa config. Persistimos en sessionStorage para sobrevivir
// al salto al cliente de correo y de vuelta (dev: al seguir el devLink en la misma pestana basta memoria,
// pero en el flujo real el usuario abre el enlace y vuelve).

import type { ReconMinigame } from "@repo/contract";

const KEY = "honor:pendingRoom";

export interface PendingRoom {
  code: string;
  phaseDurationMinutes: number;
  lookoutEnabled: boolean;
  /** Ausente en salas pendientes guardadas antes de esta opción → el servidor usa `mixed`. */
  reconMinigame?: ReconMinigame;
}

export function savePendingRoom(data: PendingRoom): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* sessionStorage no disponible: el flujo degrada a crear sala manual */
  }
}

export function loadPendingRoom(): PendingRoom | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as PendingRoom) : null;
  } catch {
    return null;
  }
}

export function clearPendingRoom(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* no-op */
  }
}
