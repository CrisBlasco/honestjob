// Datos del ranking y de las estadísticas por jugador (TanStack Query). Lecturas públicas, sin polling:
// el ranking cambia despacio, así que basta con refrescar al volver a la pestaña.

import { ApiError, api } from "@/lib/api";
import type { PlayerStatsView, RankingView } from "@repo/contract";
import { useQuery } from "@tanstack/react-query";

/** Ranking general: top 10 + (si hay sesión) la línea del propio jugador. */
export function useRanking() {
  return useQuery<RankingView>({
    queryKey: ["ranking"],
    queryFn: () => api.ranking(),
    refetchOnWindowFocus: true,
  });
}

/**
 * Estadísticas públicas de un jugador. Devuelve `null` (no error) si aún no tiene ficha (404),
 * para distinguir "sin antecedentes" de un fallo de red.
 */
export function usePlayerStats(userId: string | undefined) {
  return useQuery<PlayerStatsView | null>({
    queryKey: ["playerStats", userId ?? ""],
    enabled: Boolean(userId),
    queryFn: async () => {
      try {
        return await api.playerStats(userId as string);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }
    },
  });
}
