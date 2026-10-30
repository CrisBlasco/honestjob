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
    ev(
      "informantCatch",
      `Chivatazo nocturno: el confidente cantó y la poli se llevó a ${n}. Una pluma menos en la mesa.`,
      `A whisper in the night: the informant sang and the cops took ${n}. One feather fewer at the table.`,
    );
  }
  if (heist.tipOffDetainedId) {
    const n = nick(state, heist.tipOffDetainedId);
    ev(
      "tipOff",
      `Alguien dio un nombre a la policía: ${n} amaneció en comisaría. Sangre fría, esa.`,
      `Someone gave the police a name: ${n} woke up in a cell. Cold blood, that.`,
    );
  }

  // Noche tranquila: nadie cayó. Se REGISTRA (antes quedaba invisible) con una línea DELIBERADAMENTE vaga:
  // cubre por igual la inacción (nadie delató), la coartada que bloqueó y el reclutamiento aceptado, sin
  // que se distingan entre sí (distinguirlos filtraría por eliminación la acción oculta). Esa es la duda
  // que alimenta la deducción: ¿se agazaparon, o alguien bloqueó/fue reclutado?
  const nobodyFell = !heist.informantCaughtId && !heist.tipOffDetainedId;
  if (nobodyFell)
    ev(
      "quietNight",
      "Noche tranquila: nadie faltó al recuento. Demasiado tranquila, diría yo.",
      "A quiet night: nobody missed the count. Too quiet, I'd say.",
    );

  const deficitByRound = [
    ...state.board.deficitByRound,
    { round, totalDeficit: heist.vaultBlind ? null : (heist.skimmedTotal ?? null) },
  ];
  // TAB-01: resultado del Reconocimiento (PÚBLICO al resolver): nota de banda + aciertos/total por jugador.
  // El recon ya no es secreto una vez resuelto; es la pista clave para la deducción (señal ruidosa).
  const reconByRound = [
    ...state.board.reconByRound,
    {
      round,
      teamScore: heist.reconTeamScore ?? 0,
      byPlayer: Object.entries(heist.reconMeritByPlayer ?? {}).map(([playerId, m]) => ({
        playerId,
        hits: m.hits,
        asked: m.asked,
      })),
    },
  ];
  return {
    ...state,
    board: {
      ...state.board,
      timeline: [...state.board.timeline, ...events],
      deficitByRound,
      reconByRound,
    },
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
    ? `Nadie se mojó a tiempo: la policía se cansó de esperar y se llevó a ${n} (${bandEs}). Uno menos; a por el próximo golpe.`
    : `La banda se reunió y entregó a ${n} (${bandEs}). El dedo apuntó, y no hubo vuelta atrás.`;
  const summaryEn = noVotes
    ? `Nobody committed in time: the police tired of waiting and took ${n} (${bandEn}). One fewer; on to the next job.`
    : `The crew gathered and handed over ${n} (${bandEn}). The finger pointed, and there was no turning back.`;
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

// ----------------------------------------------------------------------------
// CRÓNICA COMPLETA (EXP-01) — el relato con los SECRETOS revelados. A diferencia del tablón público
// (que oculta tajadas, coartadas, reclutamiento y la identidad de los vivos), aquí se cuenta TODO: solo
// sale en el Expediente, cuando la partida ha terminado y ya no hay nada que proteger.
// ----------------------------------------------------------------------------

/** Registra en la crónica el desenlace COMPLETO de la noche resuelta (tajadas, confidente, coartada, delación…). */
export function recordNightChronicle(state: RoomState, now: number): RoomState {
  const heist = state.heist;
  if (!heist) return state;
  const round = state.round;
  const events: BoardEvent[] = [];
  const ev = (type: string, summary: string, summaryEn: string) =>
    events.push({ round, phase: "night", type, summary, summaryEn, timestamp: now });

  // Resultado del recon (revelado).
  const pct = Math.round((heist.reconTeamScore ?? 0) * 100);
  ev(
    "reconResult",
    `Reconocimiento: la banda procesó bien el ${pct}% del plano. La bóveda quedó ${heist.vaultBlind ? "a ciegas" : "clara"}.`,
    `Recon: the crew processed ${pct}% of the blueprint right. The vault was ${heist.vaultBlind ? "blind" : "clear"}.`,
  );

  // Tajadas (SECRETO revelado): quién picoteó y cuánto.
  const skimmers = state.players.filter((p) => (heist.cutByVulture[p.id] ?? 0) > 0);
  if (skimmers.length > 0) {
    for (const p of skimmers) {
      const cut = heist.cutByVulture[p.id] as number;
      ev(
        "skim",
        `${p.nickname} picoteó ${cut} del botín.`,
        `${p.nickname} skimmed ${cut} from the haul.`,
      );
    }
  } else {
    ev("noSkim", "Ningún buitre metió el pico esta noche.", "No vulture skimmed tonight.");
  }

  // Confidente (tirada y resultado).
  if (heist.informantCaughtId) {
    const n = nick(state, heist.informantCaughtId);
    ev(
      "informantCatch",
      `El confidente cazó a ${n} (buitre): la policía le confiscó parte del alijo.`,
      `The informant caught ${n} (vulture): the police confiscated part of their stash.`,
    );
  }
  for (const id of heist.informantWarnedIds) {
    const n = nick(state, id);
    ev(
      "informantWarned",
      `${n} estuvo a punto de ser cazado por el confidente.`,
      `${n} nearly got caught by the informant.`,
    );
  }

  // Coartada (quién la tuvo esta noche).
  if (heist.alibiHolderId) {
    const n = nick(state, heist.alibiHolderId);
    ev("alibi", `${n} tenía coartada esta noche.`, `${n} had an alibi tonight.`);
  }

  // Delación y su resultado.
  if (heist.tipOffDetainedId) {
    const n = nick(state, heist.tipOffDetainedId);
    ev("tipOff", `Los buitres delataron a ${n}; cayó.`, `The vultures ratted out ${n}; they fell.`);
  }
  if (heist.tipOffFailedTargetId) {
    const n = nick(state, heist.tipOffFailedTargetId);
    ev(
      "tipOffBlocked",
      `Los buitres intentaron delatar a ${n}, pero su coartada lo bloqueó.`,
      `The vultures tried to rat out ${n}, but their alibi blocked it.`,
    );
  }

  // Reclutamiento.
  if (heist.recruitment) {
    const n = nick(state, heist.recruitment.targetId);
    if (heist.recruitedId) {
      ev("recruit", `${n} aceptó unirse a la banda.`, `${n} accepted joining the crew.`);
    } else if (heist.recruitment.response === "rejected") {
      ev(
        "recruitRejected",
        `Ofrecieron a ${n} unirse a la banda; rechazó.`,
        `${n} was offered to join the crew; refused.`,
      );
    }
  }

  // Beat del AMANECER (EXP-02): el informe del Vigía. 🔒 durante la partida (solo lo veía el Vigía en su
  // vista); en el Expediente se revela — a quién vigiló y si picoteó. Nunca va al tablón público.
  for (const [lookoutId, targetId] of Object.entries(heist.watchTargetByLookout)) {
    const watcher = nick(state, lookoutId);
    const watched = nick(state, targetId);
    const skimmed = (heist.cutByVulture[targetId] ?? 0) > 0;
    ev(
      "lookoutReport",
      skimmed
        ? `El Vigía ${watcher} vigiló a ${watched}: lo pilló picoteando.`
        : `El Vigía ${watcher} vigiló a ${watched}: no le vio meter el pico.`,
      skimmed
        ? `Lookout ${watcher} watched ${watched}: caught them skimming.`
        : `Lookout ${watcher} watched ${watched}: saw no skimming.`,
    );
  }

  return { ...state, chronicle: [...state.chronicle, ...events] };
}

/** Registra en la crónica el desenlace del DÍA (voto completo o "sin voto" por caza del confidente). */
export function recordDayChronicle(state: RoomState, now: number): RoomState {
  const round = state.round;
  const mk = (type: string, summary: string, summaryEn: string): BoardEvent => ({
    round,
    phase: "day",
    type,
    summary,
    summaryEn,
    timestamp: now,
  });

  // Día sin ajuste: el confidente ya se había llevado a un buitre esa ronda → no hubo votación.
  if (state.heist?.informantCaughtId) {
    return {
      ...state,
      chronicle: [
        ...state.chronicle,
        mk(
          "noVote",
          "Ese día no hubo votación: el confidente ya se había llevado a un buitre.",
          "No vote that day: the informant had already taken a vulture.",
        ),
      ],
    };
  }

  const day = state.day;
  if (!day || day.expelledId == null) return state;
  const expelled = state.players.find((p) => p.id === day.expelledId);
  const bandEs = expelled?.role === "vulture" ? "buitre" : "honrado";
  const bandEn = expelled?.role === "vulture" ? "vulture" : "loyal";
  const n = nick(state, day.expelledId);
  const noVotes = Object.keys(day.votesByVoter).length === 0;
  const summary = noVotes
    ? `Nadie votó: la policía se llevó a ${n} (era ${bandEs}).`
    : `El ajuste expulsó a ${n} (era ${bandEs}).`;
  const summaryEn = noVotes
    ? `Nobody voted: the police took ${n} (${bandEn}).`
    : `The reckoning voted out ${n} (${bandEn}).`;
  return { ...state, chronicle: [...state.chronicle, mk("expulsion", summary, summaryEn)] };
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
    reconByRound: state.board.reconByRound,
  };
}
