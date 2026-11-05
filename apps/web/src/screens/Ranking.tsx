import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { usePlayerStats, useRanking } from "@/hooks/useStats";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { RankingEntry, RankingSelfLine } from "@repo/contract";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

/** Medalla y título del hampa para los tres primeros puestos (oro → plata → bronce). */
const PODIUM = [
  { medal: "🥇", titleKey: "ui.ranking.title.legend" },
  { medal: "🥈", titleKey: "ui.ranking.title.oldFox" },
  { medal: "🥉", titleKey: "ui.ranking.title.rookie" },
] as const;

const fmt = (n: number) => Math.round(n).toLocaleString();

/**
 * Clasificación general: TOP 10 por ingresos acumulados (pública, sin login). Debajo, la "línea del
 * jugador" con sesión: su puesto e ingresos y cuánto le falta para subir (o cuántas partidas para entrar).
 */
export function Ranking() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useRanking();

  // Solo si el jugador NO alcanza el umbral (self === null) necesitamos su nº de partidas para el mensaje.
  const needsGameCount = Boolean(user) && data != null && data.self === null;
  const { data: myStats } = usePlayerStats(needsGameCount ? user?.userId : undefined);

  return (
    <Screen>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => navigate("/")}>
        {t("ui.common.btnVolver")}
      </Button>

      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl font-bold uppercase tracking-tight">
          {t("ui.ranking.titulo")}
        </h1>
        <p className="text-sm text-muted-foreground">{t("ui.ranking.subtitulo")}</p>
      </header>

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

      {data && data.top.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("ui.ranking.vacio")}</p>
      )}

      {data && data.top.length > 0 && (
        <ol className="flex flex-col gap-2">
          {data.top.map((entry) => (
            <RankingRow
              key={entry.userId}
              entry={entry}
              isSelf={entry.userId === user?.userId}
              onOpen={() => navigate(`/players/${entry.userId}`)}
            />
          ))}
        </ol>
      )}

      {data && user && (
        <SelfLine
          self={data.self}
          minGames={data.minGames}
          gamesPlayed={myStats?.gamesPlayed ?? 0}
        />
      )}
    </Screen>
  );
}

function RankingRow({
  entry,
  isSelf,
  onOpen,
}: {
  entry: RankingEntry;
  isSelf: boolean;
  onOpen: () => void;
}) {
  const podium = entry.position >= 1 && entry.position <= 3 ? PODIUM[entry.position - 1] : null;
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors hover:bg-muted/50",
          isSelf ? "border-primary/60 bg-primary/5" : "border-border",
        )}
      >
        <span className="w-8 shrink-0 text-center text-lg font-semibold tabular-nums">
          {podium ? podium.medal : entry.position}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium">{entry.nickname}</span>
          {podium && (
            <span className="truncate text-xs uppercase tracking-wide text-amber-500">
              {t(podium.titleKey)}
            </span>
          )}
        </span>
        <span className="shrink-0 font-display tabular-nums">{fmt(entry.income)}</span>
      </button>
    </li>
  );
}

/** La línea del jugador con sesión: su puesto, o cuántas partidas le faltan para entrar. */
function SelfLine({
  self,
  minGames,
  gamesPlayed,
}: {
  self: RankingSelfLine | null;
  minGames: number;
  gamesPlayed: number;
}) {
  return (
    <Card className="border-primary/40 bg-primary/5">
      <CardContent className="flex items-center gap-3 py-3">
        {self ? (
          <>
            <span className="w-8 shrink-0 text-center text-lg font-semibold tabular-nums">
              {self.position}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {t("ui.ranking.tuPuesto")}
              </span>
              <span className="truncate text-sm">
                {self.toNextRank <= 0
                  ? t("ui.ranking.lideras")
                  : t("ui.ranking.faltaIngresos", { amount: fmt(self.toNextRank) })}
              </span>
            </span>
            <span className="shrink-0 font-display tabular-nums">{fmt(self.income)}</span>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("ui.ranking.faltanPartidas", {
              remaining: Math.max(minGames - gamesPlayed, 1),
              min: minGames,
            })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
