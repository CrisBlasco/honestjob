// serializeFor: proyecta la VERDAD (RoomState) a la VISTA de UN jugador (RoomView).
// REGLA DE ORO: los secretos no se "ocultan", directamente NO se incluyen en la vista.
//  - el `role` de los demás solo aparece como `revealedRole` cuando el jugador ha caído;
//  - `isLookout` (sub-rol Vigía) nunca se revela aquí (solo en el Expediente);
//  - del recon, cada jugador recibe SOLO sus preguntas (texto+opciones), nunca `correctIndex`;
//  - de La Combinación, solo SUS intentos con su feedback, nunca la combinación (`code`);
//  - los extras de buitre (aliados) solo se incluyen si quien mira es buitre y sigue vivo.

import type {
  CodeLockSelfView,
  GetawaySelfView,
  HeistView,
  PublicPlayer,
  ReconSelfView,
  RoomView,
  SelfView,
  VaultSelfView,
  VoteView,
  VultureExtras,
} from "@repo/contract";
import { CODE_LOCK_CONFIG, toCodeLockSelfView } from "./codeLock";
import {
  CONFISCATED_FRACTION,
  CUT_MAX_PER_NIGHT,
  LOOT_PER_ALIVE_PLAYER,
  RECON_TIMER_SECONDS,
  VULTURE_BASE_WIN_PROB,
  WINNING_SHARE,
} from "./dials";
import { computeDossier } from "./dossier";
import { toGetawaySelfView } from "./getaway";
import { informantProbability, lootPerRound } from "./loot";
import { minPlayersFor } from "./roles";
import type { PlayerState, RoomState } from "./state";

/** La vista del golpe en curso: solo lo público/resuelto (nunca la verdad del dossier). */
function buildHeistView(state: RoomState): HeistView | null {
  const heist = state.heist;
  if (!heist || heist.reconTeamScore == null) return null; // aún no resuelto → no hay golpe que mostrar
  const aliveIds = state.players.filter((p) => p.status === "alive").map((p) => p.id);
  const potentialLoot = lootPerRound(LOOT_PER_ALIVE_PLAYER, aliveIds.length);
  // El déficit (magnitud robada) solo es público si la bóveda quedó CLARA; a ciegas se oculta (`null`).
  const totalDeficit = heist.skimmedTotal == null || heist.vaultBlind ? null : heist.skimmedTotal;
  const contributed = potentialLoot - (heist.skimmedTotal ?? 0);
  return {
    reconTeamScore: heist.reconTeamScore,
    vaultBlind: heist.vaultBlind ?? false,
    potentialLoot,
    // MVP: una sola cuadrilla = toda la banda. `contributed` baja con las tajadas una vez resuelta la bóveda.
    crews: [{ expected: potentialLoot, contributed, memberIds: aliveIds }],
    totalDeficit,
  };
}

/** Tu probabilidad de que te delate el confidente esta noche (solo buitre vivo; si no, 0). */
function informantProbabilityFor(me: PlayerState): number {
  if (me.role !== "vulture" || me.status !== "alive") return 0;
  return informantProbability(
    me.heatTotal,
    VULTURE_BASE_WIN_PROB,
    WINNING_SHARE,
    CONFISCATED_FRACTION,
  );
}

/** Votos del ajuste: SECRETOS hasta que cierra (se resuelve); entonces se destapan todos a la vez. */
function buildVotes(state: RoomState): VoteView[] {
  if (state.phase !== "day" || !state.day || state.day.expelledId == null) return [];
  return Object.entries(state.day.votesByVoter).map(([voterId, targetId]) => ({
    voterId,
    targetId,
  }));
}

/** El dial de tajada del buitre durante la ventana de la noche (solo buitre vivo). */
function buildVaultSelfView(state: RoomState, me: PlayerState): VaultSelfView | undefined {
  // Toda la ventana de la noche (step `recon`): el buitre fija su tajada cuando quiera. NO se expone si la
  // bóveda quedará "a ciegas" (aún sin resolver): el buitre APUESTA; la detección se ve en el amanecer.
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) return undefined;
  if (me.role !== "vulture" || me.status !== "alive") return undefined;
  return { cutMax: CUT_MAX_PER_NIGHT, cut: state.heist.cutByVulture[me.id] ?? null };
}

/** La Combinación del propio jugador (sin la combinación), solo en el paso `recon` de una noche `codeLock`. */
function buildCodeLockSelfView(state: RoomState, playerId: string): CodeLockSelfView | undefined {
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) return undefined;
  const heist = state.heist;
  if (heist.reconKind !== "codeLock" || !heist.codeLockByPlayer?.[playerId]) return undefined;
  return {
    ...toCodeLockSelfView(heist.codeLockHistory?.[playerId] ?? [], CODE_LOCK_CONFIG, {
      startedAt: heist.codeLockStartedAt?.[playerId] ?? null,
      closed: heist.reconSubmitted.includes(playerId),
    }),
    heistTarget: heist.dossier.heistTarget,
  };
}

/** La carrera de La Huida del propio jugador, solo en el paso `recon` de una noche `getaway`. */
function buildGetawaySelfView(state: RoomState, playerId: string): GetawaySelfView | undefined {
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) return undefined;
  const heist = state.heist;
  const track = heist.getawayByPlayer?.[playerId];
  if (heist.reconKind !== "getaway" || !track) return undefined;
  const closed = heist.reconSubmitted.includes(playerId);
  return {
    ...toGetawaySelfView(track, closed ? (heist.getawayInputs?.[playerId] ?? []) : undefined, {
      startedAt: heist.getawayStartedAt?.[playerId] ?? null,
      closed,
    }),
    heistTarget: heist.dossier.heistTarget,
  };
}

/** La tanda de recon del propio jugador (sin la verdad), solo durante el paso `recon` de El Plano. */
function buildReconSelfView(state: RoomState, playerId: string): ReconSelfView | undefined {
  if (state.phase !== "night" || state.step !== "recon" || !state.heist) return undefined;
  if ((state.heist.reconKind ?? "trivia") !== "trivia") return undefined;
  const questions = state.heist.questionsByPlayer[playerId];
  if (!questions) return undefined;
  const d = state.heist.dossier;
  const submitted = state.heist.reconSubmitted.includes(playerId);
  // RECON-01: el resultado (con la respuesta correcta) SOLO se revela tras enviar. Antes de enviar,
  // `correctIndex` nunca cruza la red (regla de oro: nada de trampas); al enviar, el test queda cerrado.
  const answers = state.heist.reconAnswers[playerId] ?? {};
  const results = submitted
    ? questions.map((q) => ({
        questionId: q.id,
        correctIndex: q.correctIndex,
        chosenIndex: q.id in answers ? (answers[q.id] as number) : null,
      }))
    : undefined;
  return {
    // El cliente SOLO recibe {id, text, options}; `correctIndex` nunca se serializa.
    questions: questions.map((q) => ({ id: q.id, text: q.text, options: q.options })),
    // El Plano: verdad compartida (todos leen lo mismo). Se mapea campo a campo (regla de oro:
    // enviar solo lo previsto), aunque el `Employee` no tenga hoy campos 🙈.
    dossier: {
      roleLabel: d.roleLabel,
      floorLabel: d.floorLabel,
      heistTarget: d.heistTarget,
      employees: d.employees.map((e) => ({
        id: e.id,
        name: e.name,
        lastName: e.lastName,
        department: e.department,
        entryTime: e.entryTime,
        exitTime: e.exitTime,
        floor: e.floor,
        size: e.size,
        clave: e.clave,
        carModel: e.carModel,
        carColor: e.carColor,
        plate: e.plate,
        accessLevel: e.accessLevel,
        seniority: e.seniority,
        ...(e.familiar ? { familiar: { kind: e.familiar.kind, name: e.familiar.name } } : {}),
        ...(e.managerId ? { managerId: e.managerId } : {}),
      })),
      rooms: d.rooms.map((r) => ({ name: r.name, floor: r.floor })),
    },
    timerSeconds: RECON_TIMER_SECONDS,
    submitted,
    ...(results ? { results } : {}),
  };
}

export function serializeFor(state: RoomState, playerId: string): RoomView {
  const me = state.players.find((p) => p.id === playerId);
  if (!me) throw new Error("el jugador no está en la sala");

  const self: SelfView = {
    id: me.id,
    role: me.role,
    isLookout: me.isLookout,
    stashTotal: me.stashTotal,
    heatTotal: me.heatTotal,
    informantProbability: informantProbabilityFor(me),
  };
  const recon = buildReconSelfView(state, playerId);
  if (recon) self.recon = recon;
  const codeLock = buildCodeLockSelfView(state, playerId);
  if (codeLock) self.codeLock = codeLock;
  const getaway = buildGetawaySelfView(state, playerId);
  if (getaway) self.getaway = getaway;
  const vault = buildVaultSelfView(state, me);
  if (vault) self.vault = vault;
  // Aviso privado del confidente: saltó la tirada por ti pero te salvaste (solo buitre vivo).
  if (
    me.role === "vulture" &&
    me.status === "alive" &&
    state.heist?.informantWarnedIds.includes(me.id)
  ) {
    self.informantWarned = true;
  }
  // Conclave (privado): coartada, aviso de delación fallida y oferta de reclutamiento.
  if (state.heist && me.status === "alive") {
    const h = state.heist;
    if (h.alibiHolderId === me.id) self.hasAlibiTonight = true;
    if (h.tipOffFailedTargetId === me.id) self.tipOffSurvived = true;
    // Oferta de reclutamiento pendiente para MÍ (honrado), durante la ventana de la noche.
    if (
      state.phase === "night" &&
      h.recruitment?.targetId === me.id &&
      h.recruitment.response === "pending"
    ) {
      self.recruitmentOffer = true;
    }
    // Buitre: si ya cerró su conclave (delató, o gastó el reclutamiento) → el cliente lo deja en espera.
    if (state.phase === "night" && me.role === "vulture") {
      self.conclaveDone = h.tipOffByVulture[me.id] != null || h.recruitment != null;
    }
  }
  // Vigía: a quién vigila (en la noche) y, en el amanecer, su informe (¿picoteó el vigilado?). Si la
  // partida acabó en la noche, el último amanecer (FIN-01) también lleva su informe, como cualquier otro.
  if (me.isLookout && state.heist) {
    const watched = state.heist.watchTargetByLookout[me.id] ?? null;
    self.watchingPlayerId = watched;
    const dawnShown = state.phase === "day" || (state.phase === "finished" && state.endedInNight);
    if (dawnShown && watched) {
      self.lookoutReport = {
        watchedPlayerId: watched,
        skimmed: (state.heist.cutByVulture[watched] ?? 0) > 0,
      };
    }
  }
  // Día (UNA ventana): progreso propio para que el cliente enrute por jugador (amanecer → ajuste), sin
  // esperar al resto. `reckoningToday` es false si el confidente cazó a un buitre (ese día no se vota).
  if (state.phase === "day" && state.day) {
    self.dawnAcked = state.day.dawnAckBy.includes(me.id);
    self.reckoningToday = !state.heist?.informantCaughtId;
    self.myVote = state.day.votesByVoter[me.id] ?? null; // secreto; cada uno solo ve el suyo
  }

  const players: PublicPlayer[] = state.players.map((p) => {
    const pub: PublicPlayer = { id: p.id, nickname: p.nickname, status: p.status };
    // El bando solo se revela cuando el jugador ha caído (nunca el de un vivo).
    if (p.status !== "alive") pub.revealedRole = p.role;
    if (p.fallenRound != null) pub.fallenRound = p.fallenRound;
    return pub;
  });

  const view: RoomView = {
    code: state.code,
    phase: state.phase,
    step: state.step,
    round: state.round,
    deadline: state.deadline,
    config: {
      vulturesCount: state.config.vulturesCount,
      phaseDurationMinutes: state.config.phaseDurationMinutes,
      crewsEnabled: state.config.crewsEnabled,
      lookoutEnabled: state.config.lookoutEnabled,
      reconMinigame: state.config.reconMinigame ?? "trivia",
      minPlayers: minPlayersFor(state.config.devSmallGame ?? false),
    },
    loot: state.loot,
    self,
    players,
    heist: buildHeistView(state),
    votes: buildVotes(state),
    // El Expediente (reparto) se revela al terminar; se calcula a demanda del estado terminado.
    dossier: state.phase === "finished" ? computeDossier(state) : null,
  };

  // Extras SOLO para buitres vivos (jamás un honrado).
  if (me.role === "vulture" && me.status === "alive") {
    const aliveVultures = state.players.filter((p) => p.role === "vulture" && p.status === "alive");
    // Puede reclutar si empezó con ≥2 buitres, es el único vivo y no se ha gastado (durante la noche).
    const canRecruit =
      state.phase === "night" &&
      state.config.vulturesCount >= 2 &&
      aliveVultures.length === 1 &&
      !state.recruitmentSpent;
    const vulture: VultureExtras = {
      allyIds: aliveVultures.filter((p) => p.id !== me.id).map((p) => p.id),
      canRecruit,
    };
    view.vulture = vulture;
  }

  // Progreso del ajuste (VOTO-02): conteo de votos emitidos / vivos (nunca a quién). Solo en el día CON
  // ajuste (si el confidente cazó a un buitre, ese día no se vota). El cliente lo pinta como "X/Y votos".
  if (state.phase === "day" && state.day && !state.heist?.informantCaughtId) {
    const aliveIds = state.players.filter((p) => p.status === "alive").map((p) => p.id);
    const votesCast = aliveIds.filter((id) => state.day?.votesByVoter[id] != null).length;
    view.reckoning = { votesCast, voterCount: aliveIds.length };
  }

  // Última expulsión por voto (REVEAL-04): el bando del expulsado ya es público (cayó). El cliente lo
  // dramatiza al empezar la noche siguiente. El rol es el real (al caer se revela, como todo caído).
  if (state.lastExpulsion) {
    const expelled = state.players.find((p) => p.id === state.lastExpulsion?.playerId);
    if (expelled) {
      view.lastExpulsion = {
        playerId: expelled.id,
        role: expelled.role,
        round: state.lastExpulsion.round,
      };
    }
  }

  return view;
}
