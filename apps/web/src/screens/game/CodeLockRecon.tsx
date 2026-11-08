import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/button";
import type { RoomView } from "@repo/contract";
import { motion } from "framer-motion";
import { useCallback, useRef } from "react";
import { CodeLock } from "./CodeLock";
import { GameHud } from "./GameHud";
import { HowToPlay } from "./HowToPlay";
import { WatchPicker } from "./Recon";
import { mt } from "./gameCopy";

/**
 * S10b — El recon de una noche de La Combinación: reveal del golpe → teclado (reloj del SERVIDOR, que
 * arranca con `startCodeLock`) → resultado. Hermana de `Recon` (El Plano): mismo hueco en el router y el
 * mismo cierre (`onRecapDone`). La combinación nunca llega al cliente; solo `room.self.codeLock`.
 */
export function CodeLockRecon({
  room,
  pending,
  onStart,
  onGuess,
  onFinish,
  onChooseWatch,
  onRecapDone,
}: {
  room: RoomView;
  pending: boolean;
  onStart: () => void;
  onGuess: (guess: number[]) => void;
  onFinish: () => void;
  onChooseWatch: (targetPlayerId: string) => void;
  onRecapDone: () => void;
}) {
  const view = room.self.codeLock;
  // El aviso de fin de tiempo se manda UNA vez (el efecto del reloj puede repetirse mientras llega).
  const finishSent = useRef(false);
  const handleTimeout = useCallback(() => {
    if (finishSent.current) return;
    finishSent.current = true;
    onFinish();
  }, [onFinish]);

  if (!view) return null;

  // Reveal del golpe (antes de abrir el teclado: el reloj aún no corre).
  if (!view.started) {
    return (
      <Screen className="justify-between">
        <GameHud room={room} showRole />
        <HowToPlay screen="codeLock" room={room} />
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
            🔐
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
              `Esta noche no hay plano: hay que reventar la alarma. En cuanto abras el teclado tendrás ${view.timerSeconds} segundos.`,
              `No blueprint tonight: you have to crack the alarm. Once you open the keypad you'll have ${view.timerSeconds} seconds.`,
            )}
          </p>
        </motion.div>
        {room.self.isLookout && <WatchPicker room={room} onChoose={onChooseWatch} />}
        <Button size="lg" disabled={pending} onClick={onStart}>
          {mt("Abrir el teclado", "Open the keypad")}
        </Button>
      </Screen>
    );
  }

  return (
    <Screen>
      <GameHud room={room} showRole showBoard={false} />
      <CodeLock
        view={view}
        onGuess={onGuess}
        submitting={pending}
        deadlineAt={view.deadlineAt}
        onTimeout={handleTimeout}
      />
      {view.finished && (
        <Button size="lg" onClick={onRecapDone}>
          {mt("Continuar", "Continue")}
        </Button>
      )}
    </Screen>
  );
}
