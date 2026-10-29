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
  const ev = (type: string, summary: string, summaryEn: string) =>
    events.push({ round, phase: "night", type, summary, summaryEn, timestamp: now });

  // SOLO van al tablón público los desenlaces PÚBLICOS por diseño: una caída (confidente o delación
  // con éxito). Las coartadas, los intentos de soplo fallidos y el reclutamiento son PRIVADOS
  // (Reglas §6.2–6.3: "nada de esto se hace público") → NO se nombran aquí; sus beats van en `serializeFor`
  // (al afectado) y la verdad completa, al Expediente. Filtrarlos en el tablón destaparía quién es buitre.
  if (heist.informantCaughtId) {
    const n = nick(state, heist.informantCaughtId);
    ev("informantCatch", `El confidente se llevó a ${n}.`, `The informant took ${n}.`);
  }
  if (heist.tipOffDetainedId) {
    const n = nick(state, heist.tipOffDetainedId);
    ev("tipOff", `Los buitres delataron a ${n}.`, `The vultures ratted out ${n}.`);
  }

  // Noche tranquila: nadie cayó. Se REGISTRA (antes quedaba invisible) con una línea DELIBERADAMENTE vaga:
  // cubre por igual la inacción (nadie delató), la coartada que bloqueó y el reclutamiento aceptado, sin
  // que se distingan entre sí (distinguirlos filtraría por eliminación la acción oculta). Esa es la duda
  // que alimenta la deducción: ¿se agazaparon, o alguien bloqueó/fue reclutado?
  const nobodyFell = !heist.informantCaughtId && !heist.tipOffDetainedId;
  if (nobodyFell) ev("quietNight", "Noche tranquila: nadie cayó.", "A quiet night: nobody fell.");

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
  const bandEs = expelled?.role === "vulture" ? "un buitre" : "un honrado";
  const bandEn = expelled?.role === "vulture" ? "a vulture" : "loyal";
  const n = nick(state, day.expelledId);
  // "Siempre cae alguien" (Reglas §5.2): si NADIE votó, igualmente cae uno al azar — pero se narra como
  // caída forzada por la policía (no como voto de la banda, que no hubo). Revela el bando como toda caída.
  const noVotes = Object.keys(day.votesByVoter).length === 0;
  const summary = noVotes
    ? `Nadie votó a tiempo: la policía se llevó a ${n} — era ${bandEs}. Uno menos; centrémonos en el próximo golpe.`
    : `La banda expulsó a ${n} (era ${bandEs}).`;
  const summaryEn = noVotes
    ? `Nobody voted in time: the police took ${n} — ${bandEn}. One fewer; let's focus on the next job.`
    : `The crew voted out ${n} (${bandEn}).`;
  const event: BoardEvent = {
    round: state.round,
    phase: "day",
    type: "expulsion",
    summary,
    summaryEn,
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
