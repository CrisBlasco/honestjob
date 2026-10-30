// Fin de partida + Expediente (el reparto final) — funciones PURAS. Reglas §11, Balance §6–§7.
// Condiciones de victoria: ganan los honrados si no queda ningún buitre; ganan los buitres si sobrevive
// alguno, si no quedan honrados, o al quedar 2 jugadores. El reparto base+mérito solo redistribuye DENTRO
// de los honrados ganadores; los alijos ya están cobrados por quien picoteó.

import type { DossierEndReason, DossierPayout, DossierView } from "@repo/contract";
import {
  CLEAN_HEIST_BONUS_PREMIUM,
  LOOT_PER_ALIVE_PLAYER,
  MERIT_FRACTION,
  MERIT_SMOOTHING,
  RECON_MERIT_WEIGHT,
} from "./dials";
import type { PlayerState, RoomState } from "./state";

const alive = (state: RoomState) => state.players.filter((p) => p.status === "alive");

/** Bando ganador si la partida ha terminado; `null` si sigue (Reglas §11). */
export function checkEndgame(state: RoomState): "loyals" | "vultures" | null {
  const aliveP = alive(state);
  const aliveVultures = aliveP.filter((p) => p.role === "vulture");
  if (aliveVultures.length === 0) return "loyals"; // los cazaron/expulsaron a todos
  if (aliveVultures.length === aliveP.length) return "vultures"; // no queda ningún honrado
  if (aliveP.length <= 2) return "vultures"; // solo quedan dos → al menos uno es buitre
  return null;
}

/** Cierra la partida. El Expediente se calcula bajo demanda en `serialize` (computeDossier). */
export function finishGame(state: RoomState): RoomState {
  // FIN-01: recuerda si acabó en la NOCHE (chivatazo/confidente) para la secuencia de cierre del cliente.
  return {
    ...state,
    endedInNight: state.phase === "night",
    phase: "finished",
    step: null,
    deadline: null,
  };
}

/**
 * Bono de golpe limpio (Balance §7): paga las rondas que la caza rápida se ahorró. Solo cuando ganan los
 * honrados eliminando a todos los buitres. `botínProyectadoRestante = c·(vivos + (vivos−1) + … + 3)`, +1
 * ronda al roster actual si el reclutamiento era posible (≥2 buitres de inicio) y no se usó, por `1+primaFuga`.
 */
function cleanHeistBonus(state: RoomState): number {
  const c = LOOT_PER_ALIVE_PLAYER;
  const aliveCount = alive(state).length;
  let projected = 0;
  for (let k = 3; k <= aliveCount; k++) projected += c * k;
  if (state.config.vulturesCount >= 2 && !state.recruitmentHappened) projected += c * aliveCount;
  return Math.round(projected * (1 + CLEAN_HEIST_BONUS_PREMIUM));
}

const payoutFor = (p: PlayerState, payout: number): DossierPayout => ({
  playerId: p.id,
  nickname: p.nickname,
  role: p.role,
  status: p.status,
  stash: p.stashTotal,
  payout,
  total: p.stashTotal + payout,
});

/**
 * Por qué terminó la partida (Reglas §11; mismo orden de comprobación que `checkEndgame`). Se incluye en
 * el Expediente para explicar el desenlace (EXP-01/BUG-03).
 */
export function endReasonFor(state: RoomState): DossierEndReason {
  const aliveP = alive(state);
  const aliveVultures = aliveP.filter((p) => p.role === "vulture");
  if (aliveVultures.length === 0) return "vulturesEliminated";
  if (aliveVultures.length === aliveP.length) return "loyalsEliminated";
  if (aliveP.length <= 2) return "vulturesOutnumber";
  return "unknown";
}

/** Calcula el Expediente final (reparto del botín común). Puro: se deriva del estado terminado. */
export function computeDossier(state: RoomState): DossierView {
  const winner = alive(state).some((p) => p.role === "vulture") ? "vultures" : "loyals";
  const endReason = endReasonFor(state);
  const chronicle = state.chronicle;
  const reconByRound = state.board.reconByRound; // TAB-01: aciertos/total del recon por ronda en el Expediente
  const endedInNight = state.endedInNight ?? false; // FIN-01: secuencia de cierre si acabó en la noche

  if (winner === "vultures") {
    const survivors = alive(state).filter((p) => p.role === "vulture");
    const share = survivors.length > 0 ? Math.round(state.loot / survivors.length) : 0;
    const payouts = state.players.map((p) =>
      payoutFor(p, p.role === "vulture" && p.status === "alive" ? share : 0),
    );
    return {
      winner,
      endReason,
      loot: state.loot,
      cleanHeistBonus: 0,
      payouts,
      chronicle,
      reconByRound,
      endedInNight,
    };
  }

  // Ganan los honrados: base igual + mérito, sobre el botín + bono de golpe limpio.
  const bonus = cleanHeistBonus(state);
  const total = state.loot + bonus;
  // Honrados que reparten (vivos + detenidos + expulsados; los que abandonaron quedan fuera).
  const loyals = state.players.filter((p) => p.role === "loyal" && p.status !== "abandoned");

  const sum = (f: (id: string) => number) => loyals.reduce((a, p) => a + f(p.id), 0);
  const merit = (id: string) =>
    state.meritByPlayer[id] ?? { reconHits: 0, reconAsked: 0, voteHits: 0, voteCount: 0 };
  const reconMean =
    sum((id) => merit(id).reconAsked) > 0
      ? sum((id) => merit(id).reconHits) / sum((id) => merit(id).reconAsked)
      : 0;
  const voteMean =
    sum((id) => merit(id).voteCount) > 0
      ? sum((id) => merit(id).voteHits) / sum((id) => merit(id).voteCount)
      : 0;
  const k = MERIT_SMOOTHING;
  const noteOf = (id: string) => {
    const m = merit(id);
    const r = (m.reconHits + k * reconMean) / (m.reconAsked + k); // suavizado Laplace
    const v = (m.voteHits + k * voteMean) / (m.voteCount + k);
    return RECON_MERIT_WEIGHT * r + (1 - RECON_MERIT_WEIGHT) * v;
  };

  const notes = loyals.map((p) => ({ p, note: noteOf(p.id) }));
  const sumNotes = notes.reduce((a, x) => a + x.note, 0);
  const baseEach = ((1 - MERIT_FRACTION) * total) / (loyals.length || 1);
  const meritPool = MERIT_FRACTION * total;

  const payouts: DossierPayout[] = [];
  for (const { p, note } of notes) {
    const meritShare = sumNotes > 0 ? meritPool * (note / sumNotes) : meritPool / loyals.length;
    payouts.push(payoutFor(p, Math.round(baseEach + meritShare)));
  }
  // Los buitres (perdedores) no cobran del botín común, pero conservan su alijo.
  for (const p of state.players.filter((p) => p.role === "vulture")) payouts.push(payoutFor(p, 0));

  return {
    winner,
    endReason,
    loot: total,
    cleanHeistBonus: bonus,
    payouts,
    chronicle,
    reconByRound,
    endedInNight,
  };
}
