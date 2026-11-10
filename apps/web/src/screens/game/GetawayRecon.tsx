import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { GetawayInput, RoomView } from "@repo/contract";
import { motion } from "framer-motion";
import { useCallback, useRef, useState } from "react";
import { GameHud } from "./GameHud";
import { GETAWAY_COUNTDOWN_MS, Getaway } from "./Getaway";
import { HowToPlay } from "./HowToPlay";
import { WatchPicker } from "./Recon";
import { mt } from "./gameCopy";

/** Carrera en curso guardada en el móvil: salida (reloj local) + toques. Sobrevive a una recarga. */
interface RaceSession {
  startAt: number;
  inputs: GetawayInput[];
}

export function getawaySessionKey(code: string, round: number, selfId: string): string {
  return `ahj.getaway.${code}.${round}.${selfId}`;
}

function loadSession(key: string): RaceSession | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as RaceSession) : null;
  } catch {
    return null;
  }
}

function saveSession(key: string, session: RaceSession): void {
  try {
    localStorage.setItem(key, JSON.stringify(session));
  } catch {
    /* localStorage no disponible: una recarga perdería los toques (el coche seguiría sin volante) */
  }
}

/**
 * S10c — El recon de una noche de La Huida: reveal del golpe → carrera → resultado. Hermana de
 * `CodeLockRecon`: mismo hueco en el router y mismo cierre (`onRecapDone`). El cliente solo entrega los
 * toques; el resultado lo fija el servidor re-simulando la carrera (`room.self.getaway.result`).
 * Sin pausa: si se recarga a mitad, la carrera sigue donde va el reloj con los toques guardados.
 */
export function GetawayRecon({
  room,
  pending,
  onStart,
  onFinish,
  onChooseWatch,
  onRecapDone,
}: {
  room: RoomView;
  pending: boolean;
  onStart: () => void;
  onFinish: (inputs: GetawayInput[]) => void;
  onChooseWatch: (targetPlayerId: string) => void;
  onRecapDone: () => void;
}) {
  const view = room.self.getaway;
  const key = getawaySessionKey(room.code, room.round, room.self.id);
  const [session, setSession] = useState<RaceSession | null>(() => loadSession(key));
  const finishSent = useRef(false);

  const handleSteer = useCallback(
    (inputs: GetawayInput[]) => {
      if (session) saveSession(key, { ...session, inputs });
    },
    [key, session],
  );
  const handleFinish = useCallback(
    (inputs: GetawayInput[]) => {
      if (session) saveSession(key, { ...session, inputs });
      if (finishSent.current) return;
      finishSent.current = true;
      onFinish(inputs);
    },
    [key, session, onFinish],
  );

  if (!view) return null;

  function start() {
    const next = { startAt: Date.now() + GETAWAY_COUNTDOWN_MS, inputs: [] };
    saveSession(key, next);
    setSession(next);
    onStart();
  }

  // Ya cerrada en el servidor (p. ej. al volver más tarde): solo el resultado.
  if (view.finished) {
    const hits = view.result?.hits ?? 0;
    const asked = view.result?.asked ?? view.track.checkpoints.length;
    return (
      <Screen className="justify-between">
        <GameHud room={room} showRole />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div className="text-5xl" aria-hidden>
            🏁
          </div>
          <p className="font-display text-2xl font-extrabold uppercase tracking-wide">
            {hits === asked
              ? mt("¡Ruta despejada!", "Route clear!")
              : mt("Ruta ensayada", "Route rehearsed")}
          </p>
          <p className="text-muted-foreground">
            {mt(
              `Pasaste ${hits} de ${asked} controles.`,
              `You passed ${hits} of ${asked} checkpoints.`,
            )}
          </p>
        </div>
        <Button size="lg" onClick={onRecapDone}>
          {mt("Continuar", "Continue")}
        </Button>
      </Screen>
    );
  }

  // Reveal del golpe (antes de arrancar: el reloj aún no corre).
  if (!view.started && !session) {
    return (
      <Screen className="justify-between">
        <GameHud room={room} showRole />
        <HowToPlay screen="getaway" room={room} />
        <motion.div
          className="flex flex-1 flex-col justify-center gap-5 text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-display text-sm uppercase tracking-[0.2em] text-primary">
            {mt(
              `Ronda ${room.round} · El golpe de esta noche`,
              `Round ${room.round} · Tonight's job`,
            )}
          </p>
          <div className="text-5xl" aria-hidden>
            🚗
          </div>
          {view.heistTarget && (
            <h2 className="text-balance font-display text-xl font-bold tracking-tight text-gold">
              «
              {mt(
                `Lo que buscamos: ${view.heistTarget}.`,
                `What we're after: ${view.heistTarget}.`,
              )}
              »
            </h2>
          )}
          <p className="text-balance text-muted-foreground">
            {mt(
              `Antes del golpe hay que conocer la ruta de escape. Esquiva las vallas de la pasma con ◀ ▶ y pasa los ${view.track.checkpoints.length} controles. Un choque y se acabó; aquí no se para.`,
              `Before the job you need to know the escape route. Dodge the police barriers with ◀ ▶ and pass the ${view.track.checkpoints.length} checkpoints. One crash and it's over; there's no stopping here.`,
            )}
          </p>
        </motion.div>
        {room.self.isLookout && <WatchPicker room={room} onChoose={onChooseWatch} />}
        <Button size="lg" disabled={pending} onClick={start}>
          {mt("Arrancar", "Start the engine")}
        </Button>
      </Screen>
    );
  }

  // Carrera. Sin sesión local (otro dispositivo / almacenamiento borrado): salida según el servidor.
  const startAt = session?.startAt ?? (view.startedAt ?? Date.now()) + GETAWAY_COUNTDOWN_MS;
  return (
    <Screen>
      <GameHud room={room} showRole showBoard={false} />
      <Getaway
        track={view.track}
        startAt={startAt}
        initialInputs={session?.inputs ?? []}
        onSteer={handleSteer}
        onFinish={handleFinish}
        doneAction={
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {mt("El Perista revisa la ruta…", "The Fence checks the route…")}
          </p>
        }
      />
    </Screen>
  );
}
