import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePlayerStats } from "@/hooks/useStats";
import { t } from "@/lib/i18n";
import type { PlayerStatsView } from "@repo/contract";
import { Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const fmtInt = (n: number) => Math.round(n).toLocaleString();
const fmtPct = (ratio: number) => `${Math.round(ratio * 100)}%`;

/**
 * Ficha de estadísticas de un jugador (pública por `userId`; también el perfil propio desde la cuenta).
 * Todas las cifras vienen ya agregadas y normalizadas del servidor; el cliente solo formatea.
 */
export function PlayerStats() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const { data, isLoading, isError, refetch } = usePlayerStats(userId);

  return (
    <Screen>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => navigate(-1)}>
        {t("ui.common.btnVolver")}
      </Button>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="animate-spin" aria-hidden />
          {t("ui.common.cargando")}
        </div>
      )}

      {isError && (
        <Button variant="outline" className="self-start" onClick={() => refetch()}>
          {t("ui.common.reintentar")}
        </Button>
      )}

      {/* `data === null` = 404: jugador sin ficha todavía. */}
      {data === null && (
        <p className="text-sm text-muted-foreground">{t("ui.stats.noEncontrado")}</p>
      )}

      {data && <StatsBody stats={data} />}
    </Screen>
  );
}

function StatsBody({ stats }: { stats: PlayerStatsView }) {
  const rows: Array<{ label: string; value: string }> = [
    { label: t("ui.stats.ingresos"), value: fmtInt(stats.income) },
    { label: t("ui.stats.partidas"), value: fmtInt(stats.gamesPlayed) },
    { label: t("ui.stats.mediaIngresos"), value: fmtInt(stats.averageIncome) },
    { label: t("ui.stats.picoteado"), value: fmtPct(stats.vultureStashShare) },
    { label: t("ui.stats.victoriasLeal"), value: fmtPct(stats.loyalWinRate) },
    { label: t("ui.stats.victoriasBuitre"), value: fmtPct(stats.vultureWinRate) },
    { label: t("ui.stats.aciertoRecon"), value: fmtPct(stats.reconAccuracy) },
  ];

  return (
    <>
      <header className="flex flex-col gap-1">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {t("ui.stats.titulo")}
        </p>
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
          {stats.nickname}
        </h1>
      </header>

      <Card>
        <CardContent className="divide-y divide-border p-0">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-sm text-muted-foreground">{row.label}</span>
              <span className="font-display tabular-nums">{row.value}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
