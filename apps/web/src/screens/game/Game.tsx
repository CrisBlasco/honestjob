import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import { useGameAction, useRoom } from "@/hooks/useRoom";
import { clearActiveRoom, saveActiveRoom } from "@/lib/activeRoom";
import { ApiError } from "@/lib/api";
import type { RoomView } from "@repo/contract";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CodeLockRecon } from "./CodeLockRecon";
import { Conclave } from "./Conclave";
import { Dawn } from "./Dawn";
import { Dossier } from "./Dossier";
import { ExpulsionReveal, hasSeenExpulsionReveal } from "./ExpulsionReveal";
import { FinaleSequence, hasSeenFinale } from "./FinaleSequence";
import { GetawayRecon } from "./GetawayRecon";
import { LoyalVault } from "./LoyalVault";
import { Reckoning } from "./Reckoning";
import { Recon } from "./Recon";
import { Recruitment } from "./Recruitment";
import { Reveal, hasSeenReveal } from "./Reveal";
import { Vault } from "./Vault";
import { Waiting } from "./Waiting";
import { mt } from "./gameCopy";

/**
 * Shell vivo del juego. Hace polling de RoomView (useRoom) y enruta a la pantalla del paso según
 * phase/step/self. El cliente es TONTO: solo propone acciones (useGameAction) y pinta la vista por rol.
 */
export function Game() {
  const navigate = useNavigate();
  const { code = "" } = useParams();
  const { data: room, isLoading, isError, error } = useRoom(code);
  const action = useGameAction(code);
  // El gate de reveal se fuerza re-render al confirmar (fija flag en localStorage).
  const [revealDone, setRevealDone] = useState(false);
  // RECON-01: tras enviar el recon, se muestra el repaso ✅/❌ hasta que el jugador lo cierra. Se recuerda
  // por ronda (0 = ninguna cerrada aún) para no reaparecer en rondas siguientes.
  const [reconRecapRound, setReconRecapRound] = useState(0);
  // REVEAL-04: reveal del bando del expulsado, mostrado una vez al empezar la noche (por ronda).
  const [expulsionRevealRound, setExpulsionRevealRound] = useState(0);
  // FIN-01: secuencia de cierre (si la partida acabó en la noche), mostrada una vez antes del Expediente.
  const [finaleDone, setFinaleDone] = useState(false);

  // Re-entrada: recuerda esta sala como la activa mientras la partida está en curso; al terminar, la olvida
  // (para no rebotar al jugador a una partida ya cerrada). Ver lib/activeRoom + Landing.
  useEffect(() => {
    if (!room) return;
    if (room.phase === "finished") clearActiveRoom();
    else saveActiveRoom(code);
  }, [room, code]);

  if (isLoading) {
    return (
      <Screen className="justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden />
          <p>{mt("Cargando…", "Loading…")}</p>
        </div>
      </Screen>
    );
  }

  if (isError || !room) {
    const message =
      error instanceof ApiError && error.status !== 0
        ? error.message
        : mt("Error de red", "Network error");
    return (
      <Screen className="justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <p role="alert" className="text-destructive">
            {message}
          </p>
          <Button
            onClick={() => {
              clearActiveRoom(); // sala inaccesible → olvídala para no rebotar aquí desde la landing
              navigate("/");
            }}
          >
            {mt("Ir al inicio", "Go to start")}
          </Button>
        </div>
      </Screen>
    );
  }

  // Si el host no ha empezado (todavía en lobby), devolvemos al lobby.
  if (room.phase === "lobby") {
    navigate(`/room/${code}`, { replace: true });
    return null;
  }

  return (
    <GameRouter
      room={room}
      action={action}
      revealDone={revealDone}
      onRevealDone={() => setRevealDone(true)}
      reconRecapDone={reconRecapRound === room.round}
      onReconRecapDone={() => setReconRecapRound(room.round)}
      expulsionRevealDone={expulsionRevealRound === room.round}
      onExpulsionRevealDone={() => setExpulsionRevealRound(room.round)}
      finaleDone={finaleDone}
      onFinaleDone={() => setFinaleDone(true)}
    />
  );
}

/** Enrutado puro por phase/step/self (separado para testearlo con un RoomView mockeado). */
export function GameRouter({
  room,
  action,
  revealDone,
  onRevealDone,
  reconRecapDone,
  onReconRecapDone,
  expulsionRevealDone,
  onExpulsionRevealDone,
  finaleDone,
  onFinaleDone,
}: {
  room: RoomView;
  action: ReturnType<typeof useGameAction>;
  revealDone: boolean;
  onRevealDone: () => void;
  reconRecapDone: boolean;
  onReconRecapDone: () => void;
  expulsionRevealDone: boolean;
  onExpulsionRevealDone: () => void;
  finaleDone: boolean;
  onFinaleDone: () => void;
}) {
  const alive = room.self
    ? room.players.find((p) => p.id === room.self.id)?.status === "alive"
    : false;

  // Fin de partida (S23). Antes del Expediente se muestra una vez el reveal del bando ganador: si acabó en la
  // NOCHE (chivatazo) es la secuencia de cierre completa (FIN-01); si acabó por VOTACIÓN, el reveal directo.
  if (room.phase === "finished") {
    if (room.dossier && !finaleDone && !hasSeenFinale(room.code)) {
      return <FinaleSequence room={room} onDone={onFinaleDone} />;
    }
    return <Dossier room={room} />;
  }

  // Reparto de papeles: aún no hay nada que hacer.
  if (room.phase === "roleAssignment") {
    return (
      <Waiting
        room={room}
        title={mt("El Perista reparte", "The Fence deals")}
        body={mt("En breve sabrás quién eres.", "You'll know who you are soon.")}
      />
    );
  }

  // Gate LOCAL de reveal (solo cliente): 1ª noche, antes de pintar el paso.
  if (
    room.phase === "night" &&
    room.round === 1 &&
    !revealDone &&
    !hasSeenReveal(room.code, room.self.id)
  ) {
    return <Reveal room={room} onDone={onRevealDone} />;
  }

  // REVEAL-04: al empezar la noche (ronda ≥ 2), reveal del bando del expulsado en el ajuste anterior.
  if (
    room.phase === "night" &&
    room.round >= 2 &&
    room.lastExpulsion != null &&
    room.lastExpulsion.round === room.round - 1 &&
    !expulsionRevealDone &&
    !hasSeenExpulsionReveal(room.code, room.round)
  ) {
    return <ExpulsionReveal room={room} onDone={onExpulsionRevealDone} />;
  }

  if (room.phase === "night") {
    // Caídos: fuera del golpe; miran desde la barrera.
    if (!alive) {
      return (
        <Waiting
          room={room}
          title={mt("Estás fuera del golpe", "You're out of the job")}
          body={mt("Observa cómo se desarrolla la noche.", "Watch the night unfold.")}
        />
      );
    }
    // La noche es UNA ventana y cada jugador fluye a su ritmo (sin esperar al resto); se resuelve al cierre.
    // Oferta de reclutamiento pendiente para mí (honrado): tiene prioridad.
    if (room.self.recruitmentOffer) {
      return (
        <Recruitment
          room={room}
          pending={action.isPending}
          onRespond={(accept) => action.mutate({ type: "respondRecruitment", accept })}
        />
      );
    }
    // 1) Reconocimiento (todos los vivos). Se mantiene montado tras enviar para el repaso ✅/❌ (RECON-01),
    // hasta que el jugador lo cierra (`reconRecapDone`).
    if (room.self.recon && !reconRecapDone) {
      return (
        <Recon
          room={room}
          submitting={action.isPending}
          onSubmit={(answers) => action.mutate({ type: "submitRecon", answers })}
          onChooseWatch={(targetPlayerId) =>
            action.mutate({ type: "chooseWatchTarget", targetPlayerId })
          }
          onRecapDone={onReconRecapDone}
        />
      );
    }
    // 1b) O La Combinación, si esta noche toca (en vez de El Plano). Igual: montada hasta cerrar el resultado.
    if (room.self.codeLock && !reconRecapDone) {
      return (
        <CodeLockRecon
          room={room}
          pending={action.isPending}
          onStart={() => action.mutate({ type: "startCodeLock" })}
          onGuess={(guess) => action.mutate({ type: "submitCodeLockGuess", guess })}
          onFinish={() => action.mutate({ type: "finishCodeLock" })}
          onChooseWatch={(targetPlayerId) =>
            action.mutate({ type: "chooseWatchTarget", targetPlayerId })
          }
          onRecapDone={onReconRecapDone}
        />
      );
    }
    // 1c) O La Huida (carrera), si esta noche toca. Igual: montada hasta cerrar el resultado.
    if (room.self.getaway && !reconRecapDone) {
      return (
        <GetawayRecon
          room={room}
          pending={action.isPending}
          onStart={() => action.mutate({ type: "startGetaway" })}
          onFinish={(inputs) => action.mutate({ type: "finishGetaway", inputs })}
          onChooseWatch={(targetPlayerId) =>
            action.mutate({ type: "chooseWatchTarget", targetPlayerId })
          }
          onRecapDone={onReconRecapDone}
        />
      );
    }
    // 2) Buitres: bóveda (dial de tajada) → 3) conclave (delación / reclutamiento).
    if (room.self.vault) {
      if (room.self.vault.cut == null) {
        return (
          <Vault
            room={room}
            pending={action.isPending}
            onSetCut={(amount) => action.mutate({ type: "setCut", amount })}
          />
        );
      }
      if (!room.self.conclaveDone) {
        return (
          <Conclave
            room={room}
            pending={action.isPending}
            onTipOff={(targetPlayerId) => action.mutate({ type: "proposeTipOff", targetPlayerId })}
            onOfferRecruitment={(targetPlayerId) =>
              action.mutate({ type: "offerRecruitment", targetPlayerId })
            }
          />
        );
      }
      // Buitre que ya cerró su conclave: espera al amanecer.
      return (
        <Waiting
          room={room}
          title={mt("La banda conspira…", "The crew is scheming…")}
          body={mt(
            "Ya has echado tus cartas. El resto, al amanecer.",
            "Your cards are down. The rest, at dawn.",
          )}
        />
      );
    }
    // Honrados (recon hecho): el golpe se da mientras esperas al amanecer (pantalla de la bóveda honrada).
    return <LoyalVault room={room} />;
  }

  if (room.phase === "day") {
    // Caídos: fuera del día, miran desde la barrera (pueden seguir el Tablón).
    if (!alive) {
      return (
        <Waiting
          room={room}
          title={mt("Ya no participas", "You're out")}
          body={mt("Mira el día desde la barrera.", "Watch the day from the sidelines.")}
        />
      );
    }
    // El día es UNA ventana y cada jugador fluye a su ritmo: primero el amanecer (noticias) y, si hoy hay
    // ajuste, el voto — sin esperar a los demás. El reloj cubre toda la ventana; se resuelve al cierre.
    if (!room.self.dawnAcked) {
      return (
        <Dawn
          room={room}
          pending={action.isPending}
          onAcknowledge={() => action.mutate({ type: "acknowledgeDawn" })}
        />
      );
    }
    if (room.self.reckoningToday) {
      return (
        <Reckoning
          room={room}
          pending={action.isPending}
          onVote={(targetPlayerId) => action.mutate({ type: "castVote", targetPlayerId })}
        />
      );
    }
    // Día sin ajuste: el confidente ya se llevó a un buitre; has visto el amanecer y no hay nada que votar.
    return (
      <Waiting
        room={room}
        title={mt("El día se cierra", "The day winds down")}
        body={mt(
          "El confidente ya se llevó a alguien; hoy no hay votación.",
          "The informant already took someone; no vote today.",
        )}
      />
    );
  }

  // Fallback defensivo (paso desconocido): espera genérica.
  return (
    <Waiting
      room={room}
      title={mt("Un momento…", "One moment…")}
      body={mt("La partida avanza.", "The game is moving on.")}
    />
  );
}
