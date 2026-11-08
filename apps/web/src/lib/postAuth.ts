import type { NavigateFunction } from "react-router-dom";
import { api } from "./api";
import { clearPendingRoom, loadPendingRoom } from "./pendingRoom";

/**
 * Encaminado común tras autenticarse (cuenta existente) o crear la cuenta nueva (completar perfil):
 * - host con sala pendiente → crea la sala con su config → /room/:code
 * - invitado con roomCode   → join → /room/:code
 * - si no                   → landing
 * Reutilizado por Verify (existente) y ProfileSetup (alta).
 */
export async function routeAfterAuth(navigate: NavigateFunction, roomCode?: string): Promise<void> {
  const pending = loadPendingRoom();
  if (pending) {
    clearPendingRoom();
    await api.createRoom(pending.code, {
      phaseDurationMinutes: pending.phaseDurationMinutes,
      lookoutEnabled: pending.lookoutEnabled,
      reconMinigame: pending.reconMinigame,
    });
    navigate(`/room/${pending.code}`, { replace: true });
    return;
  }
  if (roomCode) {
    const code = roomCode.toUpperCase();
    try {
      await api.joinRoom(code);
    } catch {
      // Si no se pudo unir (llena/empezada), igual mostramos la sala; la ruta lo deriva.
    }
    navigate(`/room/${code}`, { replace: true });
    return;
  }
  navigate("/", { replace: true });
}
