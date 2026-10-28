// serializeFor: proyecta la VERDAD (RoomState) a la VISTA de UN jugador (RoomView).
// REGLA DE ORO: los secretos no se "ocultan", directamente NO se incluyen en la vista.
//  - el `role` de los demás solo aparece como `revealedRole` cuando el jugador ha caído;
//  - `isLookout` (sub-rol Vigía) nunca se revela aquí (solo en el Expediente);
//  - los extras de buitre (aliados) solo se incluyen si quien mira es buitre y sigue vivo.

import type { PublicPlayer, RoomView, SelfView, VultureExtras } from "@repo/contract";
import { stepFor } from "./machine";
import type { RoomState } from "./state";

export function serializeFor(state: RoomState, playerId: string): RoomView {
  const me = state.players.find((p) => p.id === playerId);
  if (!me) throw new Error("el jugador no está en la sala");

  const self: SelfView = {
    id: me.id,
    role: me.role,
    isLookout: me.isLookout,
    stashTotal: me.stashTotal,
    heatTotal: me.heatTotal,
    informantProbability: 0, // se calcula en una capa posterior
  };

  const players: PublicPlayer[] = state.players.map((p) => {
    const pub: PublicPlayer = { id: p.id, nickname: p.nickname, status: p.status };
    // El bando solo se revela cuando el jugador ha caído (nunca el de un vivo).
    if (p.status !== "alive") pub.revealedRole = p.role;
    return pub;
  });

  const view: RoomView = {
    code: state.code,
    phase: state.phase,
    step: stepFor(state.phase, state.round),
    round: state.round,
    deadline: state.deadline,
    config: {
      vulturesCount: state.config.vulturesCount,
      phaseDurationMinutes: state.config.phaseDurationMinutes,
      crewsEnabled: state.config.crewsEnabled,
      lookoutEnabled: state.config.lookoutEnabled,
    },
    loot: state.loot,
    self,
    players,
    heist: null, // sin golpe en curso todavía (capa 1)
    votes: [],
  };

  // Extras SOLO para buitres vivos (jamás un honrado).
  if (me.role === "vulture" && me.status === "alive") {
    const vulture: VultureExtras = {
      allyIds: state.players.filter((p) => p.role === "vulture" && p.id !== me.id).map((p) => p.id),
      canRecruit: false, // capa posterior
    };
    view.vulture = vulture;
  }

  return view;
}
