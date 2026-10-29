import { clearActiveRoom } from "@/lib/activeRoom";
import { ApiError, type MeResponse, api } from "@/lib/api";
import { unsubscribeFromPush } from "@/lib/push";
import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from "react";

interface AuthContextValue {
  user: MeResponse | null;
  loading: boolean;
  /** Re-consulta /auth/me (tras verificar un magic link, por ejemplo). */
  refresh: () => Promise<void>;
  /** Fija el usuario en memoria tras verificar (evita un roundtrip extra). */
  setUser: (user: MeResponse | null) => void;
  logout: () => Promise<void>;
  /** Borra la cuenta (RGPD art. 17): purga push, llama al endpoint y limpia la sesión en memoria. */
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const me = await api.me();
      setUser(me);
    } catch (err) {
      // 401 = no hay sesion; cualquier otro error tambien deja al usuario sin sesion aqui.
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    // Best-effort: cancelamos la suscripcion push para no seguir recibiendo avisos tras salir.
    // No debe romper el logout si falla (p. ej. sin SW o permisos).
    try {
      await unsubscribeFromPush();
    } catch {
      /* ignorar: el logout continua igualmente */
    }
    try {
      await api.logout();
    } finally {
      clearActiveRoom(); // al salir, olvida la sala activa (si no, la landing rebotaría a ella)
      setUser(null);
    }
  }, []);

  const deleteAccount = useCallback(async () => {
    // Best-effort: cancelamos la suscripcion push antes de borrar (el server tambien la purga en D1).
    try {
      await unsubscribeFromPush();
    } catch {
      /* ignorar: el borrado continua igualmente */
    }
    try {
      await api.deleteAccount();
    } finally {
      // Tras borrar, la sesion ya no existe en el server (cookie limpiada); reflejamoslo en memoria.
      clearActiveRoom();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <AuthContext.Provider value={{ user, loading, refresh, setUser, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
