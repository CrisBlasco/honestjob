// El TABLÓN — historial PÚBLICO de la partida (eventos redactados, votos y déficit por ronda).
// Se registra al cerrar cada ventana (noche/día) con el resultado ya resuelto; solo contiene lo público
// o lo ya revelado (nunca secretos). `serializeBoard` lo sirve tal cual (no necesita filtrado por rol).

import type { BoardEvent, BoardView, PublicPlayer } from "@repo/contract";
import type { RoomState } from "./state";

const nick = (state: RoomState, id: string | null): string =>
  state.players.find((p) => p.id === id)?.nickname ?? "alguien";

/** Registra en el tablón el desenlace de la NOCHE que se acaba de resolver (heist ya resuelto). */
export function recordNightOutcome(state: RoomState, now: number): RoomState {
  const heist = state.heist;
  if (!heist) return state;
  const round = state.round;
  const events: BoardEvent[] = [];
  const ev = (type: string, summary: string) =>
    events.push({ round, phase: "night", type, summary, timestamp: now });

  if (heist.informantCaughtId)
    ev("informantCatch", `El confidente se llevó a ${nick(state, heist.informantCaughtId)}.`);
  if (heist.tipOffDetainedId)
    ev("tipOff", `Los buitres delataron a ${nick(state, heist.tipOffDetainedId)}.`);
  if (heist.tipOffFailedTargetId)
    ev(
      "tipOffFailed",
      `Intentaron delatar a ${nick(state, heist.tipOffFailedTargetId)}, pero tenía coartada.`,
    );
  if (heist.recruitedId) ev("recruitment", `${nick(state, heist.recruitedId)} se unió a la banda.`);

  const deficitByRound = [
    ...state.board.deficitByRound,
    { round, totalDeficit: heist.vaultBlind ? null : (heist.skimmedTotal ?? null) },
  ];
  return {
    ...state,
    board: { ...state.board, timeline: [...state.board.timeline, ...events], deficitByRound },
  };
}

/** Registra en el tablón el desenlace del DÍA que se acaba de resolver (ajuste ya cerrado). */
export function recordDayOutcome(state: RoomState, now: number): RoomState {
  const day = state.day;
  if (!day || day.expelledId == null) return state;
  const expelled = state.players.find((p) => p.id === day.expelledId);
  const band = expelled?.role === "vulture" ? "un buitre" : "un honrado";
  const event: BoardEvent = {
    round: state.round,
    phase: "day",
    type: "expulsion",
    summary: `La banda expulsó a ${nick(state, day.expelledId)} (era ${band}).`,
    timestamp: now,
  };
  const votesByRound = [
    ...state.board.votesByRound,
    {
      round: state.round,
      votes: Object.entries(day.votesByVoter).map(([voterId, targetId]) => ({ voterId, targetId })),
    },
  ];
  return {
    ...state,
    board: { ...state.board, timeline: [...state.board.timeline, event], votesByRound },
  };
}

/** La vista del tablón: roster público + historial. No filtra por rol (ya es todo público). */
export function serializeBoard(state: RoomState): BoardView {
  const roster: PublicPlayer[] = state.players.map((p) => {
    const pub: PublicPlayer = { id: p.id, nickname: p.nickname, status: p.status };
    if (p.status !== "alive") pub.revealedRole = p.role;
    return pub;
  });
  return {
    roster,
    timeline: state.board.timeline,
    votesByRound: state.board.votesByRound,
    deficitByRound: state.board.deficitByRound,
  };
}
