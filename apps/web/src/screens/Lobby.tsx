import { EnableNotifications } from "@/components/EnableNotifications";
import { GameIntro, isGameIntroHidden } from "@/components/GameIntro";
import { HelpNote } from "@/components/HelpNote";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCloseRoom, useLeaveRoom, useRoom, useSeedBots, useStartGame } from "@/hooks/useRoom";
import { clearActiveRoom, saveActiveRoom } from "@/lib/activeRoom";
import { ApiError } from "@/lib/api";
import { LOOKOUT_MIN_PLAYERS } from "@/lib/constants";
import { copy, formatPhaseDuration, t } from "@/lib/i18n";
import { reconMinigameLabel } from "@/lib/reconMinigame";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { PublicPlayer, ReconMinigame } from "@repo/contract";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Crown, Eye, HelpCircle, Loader2, LogOut, Share2 } from "lucide-react";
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
  const leaveRoom = useLeaveRoom(code);
  const closeRoom = useCloseRoom(code);

  const [copied, setCopied] = useState<null | "code" | "link">(null);
  const [startError, setStartError] = useState<string | null>(null);
  // Diálogo: Vigía ON pero la banda no llega a LOOKOUT_MIN_PLAYERS → esperar o quitar el Vigía.
  const [lookoutDialogOpen, setLookoutDialogOpen] = useState(false);
  // Diálogo de confirmación del host al cerrar la sala (afecta a toda la banda).
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  // Intro del juego: se abre sola al entrar (tiempo muerto de espera) salvo «No volver a mostrar»;
  // el «?» de la cabecera la reabre siempre.
  const [introOpen, setIntroOpen] = useState(() => !isGameIntroHidden());

  function flashCopied(kind: "code" | "link") {
    setCopied(kind);
    setTimeout(() => setCopied(null), 1600);
  }

  // Re-entrada: recuerda esta sala como la activa en cuanto el jugador está dentro (ver lib/activeRoom).
  useEffect(() => {
    if (code) saveActiveRoom(code);
  }, [code]);

  // Puente: en cuanto la sala sale de `lobby` (el host empezo), todos pasan al juego vivo.
  useEffect(() => {
    if (room && room.phase !== "lobby") {
      navigate(`/room/${code}/play`, { replace: true });
    }
  }, [room, code, navigate]);

  // El host cerró la sala (o ya no existe): el polling devuelve 404 → liberamos la sala activa y a casa.
  useEffect(() => {
    if (isError && error instanceof ApiError && error.status === 404) {
      clearActiveRoom();
      navigate("/", { replace: true });
    }
  }, [isError, error, navigate]);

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
            <Button
              onClick={() => {
                clearActiveRoom(); // sala inaccesible → olvídala para no rebotar aquí desde la landing
                navigate("/");
              }}
            >
              {t("ui.started.btnVolver")}
            </Button>
          </CardContent>
        </Card>
      </Screen>
    );
  }

  const players = room.players;
  // Mínimo EFECTIVO que fija el servidor (5 normal; 4 en salas dev con `devSmallGame`). El servidor es la
  // autoridad; esto solo decide el gating de UI.
  const minPlayers = room.config.minPlayers;
  // GAP de contrato: RoomView no expone `hostUserId` ni `isHost`. El DO añade al host como PRIMER
  // jugador tras `create`, asi que usamos players[0] para el gating de UI. El servidor es la autoridad
  // (op:start revalida); esto solo decide que boton ensenamos. Registrado en el resumen para gobernanza.
  const isHost = user?.userId === players[0]?.id;
  const canStart = isHost && players.length >= minPlayers;
  // El Vigía necesita 8+ manos: si está ON con banda corta, al Empezar preguntamos (esperar o quitarlo)
  // en vez de dejar que el servidor rechace el arranque con un error en rojo.
  const lookoutShort = room.config.lookoutEnabled && players.length < LOOKOUT_MIN_PLAYERS;

  // Pulsar Empezar: si el Vigía está ON pero la banda es corta, abrimos el diálogo; si no, arrancamos.
  function handleStart() {
    setStartError(null);
    if (lookoutShort) {
      setLookoutDialogOpen(true);
      return;
    }
    void doStart();
  }

  async function doStart(opts?: { disableLookout?: boolean }) {
    setStartError(null);
    setLookoutDialogOpen(false);
    try {
      await startGame.mutateAsync(opts);
      // onSuccess actualiza la cache; el efecto redirige a /play.
    } catch (err) {
      setStartError(err instanceof ApiError && err.status !== 0 ? err.message : t("ui.error.red"));
    }
  }

  // Jugador no-host abandona el lobby: la sala sigue para el resto; a él se le libera y vuelve al inicio.
  async function handleLeave() {
    try {
      await leaveRoom.mutateAsync();
    } catch {
      /* si falla (p. ej. la sala ya no está), igualmente lo liberamos abajo */
    }
    clearActiveRoom();
    navigate("/", { replace: true });
  }

  // El anfitrión cierra la sala para toda la banda (confirmado en diálogo).
  async function handleCloseRoom() {
    try {
      await closeRoom.mutateAsync();
    } catch {
      /* idem: si ya no existe, lo tratamos como cerrada */
    }
    setCloseDialogOpen(false);
    clearActiveRoom();
    navigate("/", { replace: true });
  }

  // El chip del código copia SOLO el código (lo intuitivo al tocar el número).
  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(code);
      flashCopied("code");
    } catch {
      /* clipboard no disponible */
    }
  }

  // El botón de compartir usa el share nativo (móvil) con la URL de invitación;
  // en web (sin share nativo) copia la URL completa al portapapeles.
  async function handleShare() {
    const url = `${window.location.origin}/join/${code}`;
    const shareText = copy("compartir-enlace", undefined, 0);
    if (navigator.share) {
      try {
        await navigator.share({ title: "An Honest Job", text: shareText, url });
        return;
      } catch {
        /* usuario canceló el share nativo: caemos a copiar la URL */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flashCopied("link");
    } catch {
      /* clipboard no disponible */
    }
  }

  return (
    <Screen>
      {/* Cabecera: título + «?» (reabre la intro del juego), con el mismo botón que el HUD. */}
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-muted-foreground">
          {t("ui.lobby.titulo")}
        </p>
        <button
          type="button"
          onClick={() => setIntroOpen(true)}
          aria-label={t("ui.lobby.btnIntro")}
          className="grid h-8 w-8 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          <HelpCircle className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <GameIntro open={introOpen} onOpenChange={setIntroOpen} />

      <header className="flex flex-col items-center gap-3">
        {/* Codigo de sala: pieza protagonista, laton sobre carbon con halo tenue. */}
        <button
          type="button"
          onClick={handleCopyCode}
          className="group relative flex items-center gap-3 overflow-hidden rounded-xl border border-primary/30 bg-card/80 px-6 py-4 shadow-glow-sm transition-colors hover:border-primary/60"
          aria-label={t("ui.lobby.copiarCodigo")}
        >
          <span className="tabular text-3xl font-bold tracking-[0.3em] text-gold motion-safe:animate-shimmer">
            {code}
          </span>
          {copied === "code" ? (
            <Check className="h-5 w-5 text-success" aria-hidden />
          ) : (
            <Copy
              className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary"
              aria-hidden
            />
          )}
        </button>
        <AnimatePresence>
          {copied && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs text-success"
            >
              {copied === "code" ? t("ui.lobby.copiado") : t("ui.lobby.enlaceCopiado")}
            </motion.span>
          )}
        </AnimatePresence>

        <Button variant="outline" size="sm" onClick={handleShare}>
          <Share2 aria-hidden />
          {t("ui.lobby.btnCompartir")}
        </Button>
      </header>

      <p className="text-balance text-center text-muted-foreground">
        {copy("sala-esperando", { n: players.length, total: minPlayers }, 0)}
      </p>

      <section aria-label={t("ui.lobby.esperando", { n: players.length, total: minPlayers })}>
        <p className="mb-2 flex items-center gap-2 font-mono text-sm text-muted-foreground">
          <span
            className="inline-block h-2 w-2 rounded-full bg-primary motion-safe:animate-pulse-glow"
            aria-hidden
          />
          {t("ui.lobby.esperando", { n: players.length, total: minPlayers })}
        </p>
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {players.map((p, idx) => (
              <PlayerRow
                key={p.id}
                player={p}
                index={idx}
                isHost={idx === 0}
                isSelf={p.id === user?.userId}
              />
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <RoomRules
        phaseDurationMinutes={room.config.phaseDurationMinutes}
        lookoutEnabled={room.config.lookoutEnabled}
        reconMinigame={room.config.reconMinigame}
      />

      {/* Avisos Web Push: se oculta solo si no procede (no soportado / sin clave / ya suscrito). */}
      <EnableNotifications />

      {/* Atajo de testing: solo en dev (import.meta.env.DEV); se elimina del build de produccion. */}
      {import.meta.env.DEV && isHost && (
        <Button
          variant="secondary"
          size="sm"
          disabled={seedBots.isPending}
          onClick={() => seedBots.mutate(undefined)}
        >
          {seedBots.isPending && <Loader2 className="animate-spin" aria-hidden />}
          {t("ui.lobby.btnRellenarBots")}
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
              {t("ui.lobby.avisoFaltan", { min: minPlayers })}
            </p>
          )}
          {startError && (
            <p role="alert" className="text-center text-sm text-destructive">
              {startError}
            </p>
          )}

          <Dialog open={lookoutDialogOpen} onOpenChange={setLookoutDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-loyal" aria-hidden />
                  {t("ui.lobby.vigiaDialogoTitulo")}
                </DialogTitle>
                <DialogDescription>
                  {t("ui.lobby.vigiaDialogoCuerpo", {
                    min: LOOKOUT_MIN_PLAYERS,
                    n: players.length,
                  })}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  disabled={startGame.isPending}
                  onClick={() => doStart({ disableLookout: true })}
                >
                  {t("ui.lobby.vigiaDialogoQuitar")}
                </Button>
                {/* Opción segura (respeta la intención del host): foco por defecto. */}
                <Button autoFocus onClick={() => setLookoutDialogOpen(false)}>
                  {t("ui.lobby.vigiaDialogoEsperar")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Cerrar la sala: afecta a toda la banda → confirmación. Botón discreto (ghost). */}
          <Button
            variant="ghost"
            size="sm"
            className="self-center text-muted-foreground hover:text-destructive"
            disabled={closeRoom.isPending}
            onClick={() => setCloseDialogOpen(true)}
          >
            {closeRoom.isPending && <Loader2 className="animate-spin" aria-hidden />}
            {t("ui.lobby.btnCerrar")}
          </Button>

          <Dialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("ui.lobby.cerrarDialogoTitulo")}</DialogTitle>
                <DialogDescription>{t("ui.lobby.cerrarDialogoCuerpo")}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                {/* Seguir esperando = opción segura, foco por defecto. */}
                <Button autoFocus variant="outline" onClick={() => setCloseDialogOpen(false)}>
                  {t("ui.lobby.cerrarDialogoCancelar")}
                </Button>
                <Button
                  variant="destructive"
                  disabled={closeRoom.isPending}
                  onClick={handleCloseRoom}
                >
                  {closeRoom.isPending && <Loader2 className="animate-spin" aria-hidden />}
                  {t("ui.lobby.cerrarDialogoConfirmar")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Jugador no-host: puede abandonar el lobby (la sala sigue para el resto). */}
      {!isHost && (
        <Button
          variant="outline"
          size="sm"
          className="self-center"
          disabled={leaveRoom.isPending}
          onClick={handleLeave}
        >
          {leaveRoom.isPending ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <LogOut aria-hidden />
          )}
          {t("ui.lobby.btnSalir")}
        </Button>
      )}

      <HelpNote copyKey="ayuda-lobby-todos" className="self-center" />
    </Screen>
  );
}

function PlayerRow({
  player,
  index,
  isHost,
  isSelf,
}: {
  player: PublicPlayer;
  index: number;
  isHost: boolean;
  isSelf: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      layout
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1], delay: reduce ? 0 : index * 0.04 }}
      className={cn(
        "flex items-center gap-3 rounded-md border bg-card px-4 py-3",
        isSelf ? "border-primary/40" : "border-border",
      )}
    >
      <span
        className="grid h-9 w-9 place-items-center rounded-full border border-border bg-gradient-to-br from-secondary to-muted font-display text-sm uppercase text-foreground"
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
    </motion.li>
  );
}

function RoomRules({
  phaseDurationMinutes,
  lookoutEnabled,
  reconMinigame,
}: {
  phaseDurationMinutes: number;
  lookoutEnabled: boolean;
  reconMinigame: ReconMinigame;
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
      <div className="flex justify-between">
        <dt className="text-muted-foreground">{t("ui.onboarding.campoRecon")}</dt>
        <dd className="font-mono">{reconMinigameLabel(reconMinigame)}</dd>
      </div>
      {/* El nº de buitres NUNCA se muestra (intriga): solo insinuamos que habrá topos. */}
      <p className="pt-1 text-xs italic text-muted-foreground">{t("ui.lobby.reglasTopos")}</p>
    </dl>
  );
}
