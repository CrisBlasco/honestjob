// Sala activa del jugador, recordada en localStorage para la RE-ENTRADA (MVP: una partida a la vez).
// Al volver a abrir la app, la landing lleva al jugador a su partida en curso. Se guarda al entrar en una
// sala (lobby/juego) y se limpia al terminar, al salir a casa desde un error, y al cerrar sesión / borrar
// cuenta. Mapa a una futura "mis partidas" (post-MVP) en PENDIENTES.

const KEY = "ahj.activeRoom";

/** Guarda el código de la sala activa. Silencioso si localStorage no está disponible (modo privado, SSR). */
export function saveActiveRoom(code: string): void {
  if (!code) return;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* sin persistencia: la re-entrada simplemente no estará disponible */
  }
}

/** Código de la sala activa, o `null` si no hay ninguna recordada. */
export function getActiveRoom(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Olvida la sala activa (partida terminada, salida a casa tras error, logout o borrado de cuenta). */
export function clearActiveRoom(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada que limpiar */
  }
}
