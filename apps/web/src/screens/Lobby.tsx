import { HelpNote } from "@/components/HelpNote";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRoom, useSeedBots, useStartGame } from "@/hooks/useRoom";
import { ApiError } from "@/lib/api";
import { MIN_PLAYERS } from "@/lib/constants";
import { copy, formatPhaseDuration, t } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { PublicPlayer } from "@repo/contract";
import { Check, Copy, Crown, Loader2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

/** S7 — Sala de espera (lobby): codigo copiable + compartir, lista por polling, config read-only, Empezar. */
export function Lobby() {
  const navigate = useNavigate();
  const { code = "" } = useParams();
  const { user } = useAuth();
  const { data: room, isLoading, isError, error } = useRoom(code);
  const startGame = useStartGame(code);
  const seedBots = useSeedBots(code);

  const [copied, setCopied] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  // Puente: en cuanto la sala sale de `lobby` (el host empezo), todos pasan a la pantalla de arranque.
  useEffect(() => {
    if (room && room.phase !== "lobby") {
      navigate(`/room/${code}/started`, { replace: true });
    }
  }, [room, code, navigate]);

  if (isLoading) {
    return (
      <Screen className="justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden />
          <p>{t("ui.common.cargando")}</p>
        </div>
      </Screen>
    );
  }

  if (isError || !room) {
    const message =
      error instanceof ApiError && error.status !== 0 ? error.message : t("ui.error.red");
    return (
      <Screen className="justify-center">
        <Card>
          <CardContent className="flex flex-col gap-4 pt-6">
            <p role="alert" className="text-destructive">
              {message}
            </p>
            <Button onClick={() => navigate("/")}>{t("ui.started.btnVolver")}</Button>
          </CardContent>
        </Card>
      </Screen>
    );
  }

  const players = room.players;
  // GAP de contrato: RoomView no expone `hostUserId` ni `isHost`. El DO añade al host como PRIMER
  // jugador tras `create`, asi que usamos players[0] para el gating de UI. El servidor es la autoridad
  // (op:start revalida); esto solo decide que boton ensenamos. Registrado en el resumen para gobernanza.
  const isHost = user?.userId === players[0]?.id;
  const canStart = isHost && players.length >= MIN_PLAYERS;

  async function handleStart() {
    setStartError(null);
    try {
      await startGame.mutateAsync();
      // onSuccess actualiza la cache; el efecto redirige a /started.
    } catch (err) {
      // P.ej. Vigia ON con N<8 -> el backend devuelve un error que mostramos tal cual.
      setStartError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
    }
  }

  async function handleShare() {
    const url = `${window.location.origin}/join/${code}`;
    const shareText = copy("compartir-enlace", undefined, 0);
    if (navigator.share) {
      try {
        await navigator.share({ title: "Honor entre Ladrones", text: shareText, url });
        return;
      } catch {
        /* usuario cancelo el share nativo: caemos a copiar */
      }
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard no disponible */
    }
  }

  return (
    <Screen>
      <header className="flex flex-col items-center gap-3">
        <p className="font-display text-sm uppercase tracking-wide text-muted-foreground">
          {t("ui.lobby.titulo")}
        </p>

        <button
          type="button"
          onClick={handleShare}
          className="group flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-3"
          aria-label={t("ui.lobby.btnCompartir")}
        >
          <span className="font-mono text-3xl font-bold tracking-[0.25em] text-primary">
            {code}
          </span>
          {copied ? (
            <Check className="h-5 w-5 text-success" aria-hidden />
          ) : (
            <Copy
              className="h-5 w-5 text-muted-foreground group-hover:text-foreground"
              aria-hidden
            />
          )}
        </button>
        {copied && <span className="text-xs text-success">{t("ui.lobby.copiado")}</span>}

        <Button variant="outline" size="sm" onClick={handleShare}>
          <Share2 aria-hidden />
          {t("ui.lobby.btnCompartir")}
        </Button>
      </header>

      <p className="text-center text-muted-foreground">
        {copy("sala-esperando", { n: players.length, total: MIN_PLAYERS }, 0)}
      </p>

      <section aria-label={t("ui.lobby.esperando", { n: players.length, total: MIN_PLAYERS })}>
        <p className="mb-2 font-mono text-sm text-muted-foreground">
          {t("ui.lobby.esperando", { n: players.length, total: MIN_PLAYERS })}
        </p>
        <ul className="flex flex-col gap-2">
          {players.map((p, idx) => (
            <PlayerRow key={p.id} player={p} isHost={idx === 0} isSelf={p.id === user?.userId} />
          ))}
        </ul>
      </section>

      <RoomRules
        phaseDurationMinutes={room.config.phaseDurationMinutes}
        lookoutEnabled={room.config.lookoutEnabled}
      />

      {/* Atajo de testing: solo en dev (import.meta.env.DEV); se elimina del build de produccion. */}
      {import.meta.env.DEV && isHost && (
        <Button
          variant="secondary"
          size="sm"
          disabled={seedBots.isPending}
          onClick={() => seedBots.mutate(undefined)}
        >
          {seedBots.isPending && <Loader2 className="animate-spin" aria-hidden />}🤖 Rellenar con
          bots (dev)
        </Button>
      )}

      {isHost && (
        <div className="flex flex-col gap-2">
          <Button size="lg" disabled={!canStart || startGame.isPending} onClick={handleStart}>
            {startGame.isPending && <Loader2 className="animate-spin" aria-hidden />}
            {t("ui.lobby.btnEmpezar")}
          </Button>
          {!canStart && (
            <p className="text-center text-sm text-muted-foreground">
              {t("ui.lobby.avisoFaltan", { min: MIN_PLAYERS })}
            </p>
          )}
          {startError && (
            <p role="alert" className="text-center text-sm text-destructive">
              {startError}
            </p>
          )}
        </div>
      )}

      <HelpNote copyKey="ayuda-lobby-todos" className="self-center" />
    </Screen>
  );
}

function PlayerRow({
  player,
  isHost,
  isSelf,
}: {
  player: PublicPlayer;
  isHost: boolean;
  isSelf: boolean;
}) {
  return (
    <li className="flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3">
      <span
        className="grid h-8 w-8 place-items-center rounded-full bg-secondary font-display text-sm uppercase"
        aria-hidden
      >
        {player.nickname.slice(0, 2)}
      </span>
      <span className="flex-1 font-medium">
        {player.nickname}
        {isSelf && (
          <span className="ml-1 text-xs text-muted-foreground">{t("ui.lobby.tuMarca")}</span>
        )}
      </span>
      {isHost && (
        <span className="inline-flex items-center gap-1 text-xs text-primary">
          <Crown className="h-3.5 w-3.5" aria-hidden />
          {t("ui.common.host")}
        </span>
      )}
    </li>
  );
}

function RoomRules({
  phaseDurationMinutes,
  lookoutEnabled,
}: {
  phaseDurationMinutes: number;
  lookoutEnabled: boolean;
}) {
  return (
    <dl className="flex flex-col gap-1 rounded-md border border-border bg-muted/30 px-4 py-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted-foreground">{t("ui.onboarding.campoDuracionFase")}</dt>
        <dd className="font-mono">{formatPhaseDuration(phaseDurationMinutes)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted-foreground">{t("ui.onboarding.campoVigia")}</dt>
        <dd className={cn("font-mono", lookoutEnabled ? "text-loyal" : "text-muted-foreground")}>
          {lookoutEnabled ? t("ui.lobby.reglasVigiaOn") : t("ui.lobby.reglasVigiaOff")}
        </dd>
      </div>
      {/* El nº de buitres NUNCA se muestra (intriga): solo insinuamos que habrá topos. */}
      <p className="pt-1 text-xs italic text-muted-foreground">{t("ui.lobby.reglasTopos")}</p>
    </dl>
  );
}
