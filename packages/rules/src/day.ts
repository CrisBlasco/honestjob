// El Día — orquestación PURA de la ventana diurna: amanecer → ajuste de cuentas (Reglas §5).
// El informe del Vigía se entrega en el amanecer (serialize.ts); la caza del confidente SUSTITUYE al
// ajuste ese día (se salta la votación). El fin de partida y el Expediente llegan en el siguiente PR.

import { createRng } from "./roles";
import type { MeritTally, RoomState } from "./state";

const EMPTY_MERIT: MeritTally = { reconHits: 0, reconAsked: 0, voteHits: 0, voteCount: 0 };

const alivePlayers = (state: RoomState) => state.players.filter((p) => p.status === "alive");

/** Abre el día: deja la ventana en el amanecer con un ajuste limpio. */
export function openDay(state: RoomState): RoomState {
  return { ...state, day: { dawnAckBy: [], votesByVoter: {}, expelledId: null } };
}

/**
 * El día es UNA ventana con UN reloj (diseño: una ventana por fase, jugadas por jugador que se resuelven
 * al cierre). Dentro de la ventana cada jugador fluye a su ritmo: ve el amanecer y, si hay ajuste, vota —
 * sin esperar a los demás. Por eso NO validamos un sub-paso global: basta estar en el DÍA.
 */
function requireDay(state: RoomState) {
  if (state.phase !== "day" || !state.day) throw new Error("no es el momento del día");
  return state.day;
}

/** Un jugador vivo reconoce el amanecer (ha visto el recuento; su cliente pasa al ajuste si lo hay). */
export function recordDawnAck(state: RoomState, playerId: string): RoomState {
  const day = requireDay(state);
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.status !== "alive") throw new Error("jugador no válido para el amanecer");
  if (day.dawnAckBy.includes(playerId)) return state;
  return { ...state, day: { ...day, dawnAckBy: [...day.dawnAckBy, playerId] } };
}

/** Un jugador vivo vota a quién expulsar (cambiable hasta cerrar; el objetivo debe estar vivo). */
export function recordVote(state: RoomState, voterId: string, targetId: string): RoomState {
  const day = requireDay(state);
  // Día sin ajuste: el confidente ya cazó a un buitre esta ronda → no se vota.
  if (state.heist?.informantCaughtId) throw new Error("hoy no hay votación (cazó el confidente)");
  const voter = state.players.find((p) => p.id === voterId);
  if (!voter || voter.status !== "alive") throw new Error("solo un jugador vivo puede votar");
  // No autovoto (feedback de testeo VOTO-01): nadie puede entregarse a sí mismo en el ajuste.
  if (voterId === targetId) throw new Error("no puedes votarte a ti mismo");
  const target = state.players.find((p) => p.id === targetId);
  if (!target || target.status !== "alive")
    throw new Error("solo se puede votar a un jugador vivo");
  return { ...state, day: { ...day, votesByVoter: { ...day.votesByVoter, [voterId]: targetId } } };
}

/** `true` cuando todos los jugadores vivos reconocieron el amanecer. */
export function dawnComplete(state: RoomState): boolean {
  if (state.phase !== "day" || !state.day) return false;
  const acked = new Set(state.day.dawnAckBy);
  return alivePlayers(state).every((p) => acked.has(p.id));
}

/** `true` cuando todos los jugadores vivos han votado. */
export function reckoningComplete(state: RoomState): boolean {
  if (state.phase !== "day" || !state.day) return false;
  return alivePlayers(state).every((p) => state.day?.votesByVoter[p.id] != null);
}

/**
 * Resuelve el ajuste de cuentas (Reglas §5.2): expulsa al más votado; empate → al azar entre los
 * empatados; sin votos → al azar entre los vivos ("siempre cae alguien"). Acumula el mérito de voto de
 * cada participante (acierto si votó a un buitre). PURO (RNG de `seed`). No revela aún el bando aquí —
 * eso lo hace la vista cuando el jugador ya está fuera.
 */
export function resolveReckoning(state: RoomState, seed: number): RoomState {
  const day = state.day;
  if (!day) return state;
  const alive = alivePlayers(state);
  const rng = createRng((seed ^ 0xabcd_dcba) >>> 0);

  const counts = new Map<string, number>();
  for (const target of Object.values(day.votesByVoter)) {
    counts.set(target, (counts.get(target) ?? 0) + 1);
  }
  let expelledId: string;
  if (counts.size === 0) {
    const ids = alive.map((p) => p.id).sort();
    expelledId = ids[Math.floor(rng() * ids.length)] as string;
  } else {
    let max = 0;
    for (const c of counts.values()) max = Math.max(max, c);
    const tied = [...counts.entries()]
      .filter(([, c]) => c === max)
      .map(([id]) => id)
      .sort();
    expelledId = tied[Math.floor(rng() * tied.length)] as string;
  }

  // Mérito de voto: cada vivo participó; acierta si votó a un buitre (por rol real).
  const roleById = new Map(state.players.map((p) => [p.id, p.role]));
  const meritByPlayer = { ...state.meritByPlayer };
  for (const p of alive) {
    const m = meritByPlayer[p.id] ?? EMPTY_MERIT;
    const voted = day.votesByVoter[p.id];
    const hit = voted != null && roleById.get(voted) === "vulture";
    meritByPlayer[p.id] = {
      ...m,
      voteCount: m.voteCount + 1,
      voteHits: m.voteHits + (hit ? 1 : 0),
    };
  }

  const players = state.players.map((p) =>
    p.id === expelledId ? { ...p, status: "expelled" as const, fallenRound: state.round } : p,
  );
  // REVEAL-04: recuerda la expulsión para el beat de reveal del bando al empezar la noche siguiente.
  return {
    ...state,
    players,
    meritByPlayer,
    day: { ...day, expelledId },
    lastExpulsion: { round: state.round, playerId: expelledId },
  };
}
