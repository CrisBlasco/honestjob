// Tipos de VISTA: lo que el servidor devuelve a un jugador vía serializeFor(player).
// REGLA DE ORO (Traidores-Online-Diseno §6.6): los campos 🙈 no se serializan — no están en los bytes.
// Separamos lo público (cualquiera), lo privado (solo su dueño) y los extras de buitre (solo buitres vivos).

import type { Phase, PlayerStatus, ReconMinigame, Role, Step } from "./phases";

/** 🌐 Lo que CUALQUIERA ve de un jugador. */
export interface PublicPlayer {
  id: string;
  nickname: string;
  status: PlayerStatus;
  /** El bando solo se revela cuando el jugador cae (regla "toda eliminación revela el bando"). */
  revealedRole?: Role;
  /** Ronda en la que cayó (presente solo si ya no está vivo). Público: el amanecer cuenta las caídas de esa noche. */
  fallenRound?: number;
}

/** 🔒 Informe del Vigía: lo recibe en el amanecer, sobre a quién vigiló esa noche. */
export interface LookoutReport {
  watchedPlayerId: string;
  skimmed: boolean;
}

/** 🌐 Una pregunta del recon tal como la ve el cliente: SIN la respuesta correcta ni el flag especial. */
export interface ReconQuestionView {
  id: string;
  text: string;
  /** Opciones ya barajadas; `submitRecon` referencia la posición elegida (`optionIndex`). */
  options: string[];
}

/**
 * 🌐 Un empleado del dossier (El Plano) tal como lo ve el cliente. Verdad COMPARTIDA: todos leen el
 * mismo Plano (Recon §1 "gana quien lo procesa, no quien sabe cultura general"). No hay secreto aquí:
 * los únicos campos 🙈 (correctIndex/especial) viven en la pregunta, no en el empleado.
 */
export interface ReconEmployeeView {
  id: string;
  name: string;
  lastName: string;
  department: string;
  entryTime: string;
  exitTime: string;
  floor: number;
  size: string;
  clave: string;
  carModel: string;
  carColor: string;
  plate: string;
  accessLevel: number;
  seniority: number;
  familiar?: { kind: string; name: string };
  managerId?: string;
}

/** 🌐 El Plano de la ronda (dossier compartido): el briefing que el cliente estudia para responder. */
export interface ReconDossierView {
  /** Etiqueta del puesto/departamento según el pack (oficina = "departamento", casino = "puesto"…). */
  roleLabel: string;
  /** Etiqueta del eje vertical según el pack (oficina = "planta", banco = "nivel", hotel = "piso"…). */
  floorLabel: string;
  /** El objetivo del golpe de esta noche (qué se busca), para el reveal del golpe antes de estudiar. */
  heistTarget: string;
  employees: ReconEmployeeView[];
  rooms: Array<{ name: string; floor: number }>;
}

/**
 * 🔒→ Resultado por pregunta del PROPIO jugador, revelado SOLO tras enviar (RECON-01). La respuesta
 * correcta (`correctIndex`) nunca viaja antes de enviar (regla de oro: evitar trampa); al enviar, el test
 * queda cerrado y mostrar la correcta ya no permite copiar. Alimenta el repaso ✅/❌ del cliente.
 */
export interface ReconResultView {
  questionId: string;
  /** Índice de la opción correcta (revelado solo post-envío). */
  correctIndex: number;
  /** Lo que eligió este jugador (o `null` si no respondió / se agotó el tiempo). */
  chosenIndex: number | null;
}

/** 🔒 La tanda de recon del propio jugador (por usuario; defensa anti-copia). */
export interface ReconSelfView {
  questions: ReconQuestionView[];
  /** El Plano (dossier compartido) que se estudia durante el recon; visible mientras se responde (S10). */
  dossier: ReconDossierView;
  timerSeconds: number;
  /** `true` cuando este jugador ya envió sus respuestas esta ronda. */
  submitted: boolean;
  /** Resultado por pregunta (acierto/fallo), presente SOLO tras enviar (RECON-01); ausente antes. */
  results?: ReconResultView[];
}

/**
 * Feedback de UNA posición de un intento de La Combinación:
 * `exact` = dígito y posición correctos · `present` = el dígito está en la combinación, pero en otra
 * posición · `absent` = el dígito no está en la combinación.
 */
export type CodeLockMark = "exact" | "present" | "absent";

/** Un intento ya corregido (el intento es del propio jugador → no es secreto). `marks[i]` ↔ `guess[i]`. */
export interface CodeLockGuess {
  guess: number[];
  marks: CodeLockMark[];
}

/** 🔒→ Resultado de La Combinación, presente SOLO al terminar (resuelta o agotada). */
export interface CodeLockResultView {
  /** Aciertos equivalentes sobre `asked` (mismo shape que `ReconMerit`). */
  hits: number;
  asked: number;
  /** Papeletas para el sorteo de la coartada (= aciertos). */
  tickets: number;
}

/**
 * 🔒 La Combinación del propio jugador (variante del recon en PoC). NUNCA incluye la combinación
 * (`code` 🙈): el servidor corrige cada intento y solo devuelve el feedback.
 */
export interface CodeLockSelfView {
  length: number;
  /** Nº de símbolos: dígitos 0..symbols-1. */
  symbols: number;
  /** Si la combinación puede repetir dígitos. Los intentos SIEMPRE pueden repetir. */
  codeAllowsRepeats: boolean;
  maxGuesses: number;
  timerSeconds: number;
  history: CodeLockGuess[];
  /** `true` cuando el jugador ya abrió el teclado (`startCodeLock`): el reloj del servidor corre. */
  started: boolean;
  /** Fin del reloj (ms epoch), fijado por el servidor al empezar; `null` si aún no empezó. */
  deadlineAt: number | null;
  solved: boolean;
  /** `true` si se resolvió, se agotaron los intentos o se acabó el tiempo. */
  finished: boolean;
  /** El objetivo del golpe de esta noche (para el reveal antes de empezar), en el juego. */
  heistTarget?: string;
  result?: CodeLockResultView;
}

/** 🌐 Una fila de obstáculos de La Huida: a qué distancia está y qué carriles bloquea (0 = izquierda). */
export interface GetawayRow {
  at: number;
  blocked: number[];
}

/**
 * 🌐 La pista de La Huida de un jugador. NO es secreta (no revela nada de nadie): el cliente la necesita
 * para pintar la carrera. El servidor guarda la misma y re-simula los toques para fijar el resultado.
 */
export interface GetawayTrack {
  lanes: number;
  /** Carril de salida. */
  startLane: number;
  /** Distancia visible por delante del coche (unidades de pista). */
  viewDistance: number;
  /** Velocidad inicial y tope (unidades/s) y aceleración (unidades/s²) hasta el tope. */
  startSpeed: number;
  maxSpeed: number;
  acceleration: number;
  rows: GetawayRow[];
  /** Distancias de los puntos de control, en orden. El último es la meta. */
  checkpoints: number[];
}

/** Un toque de La Huida: `t` ms desde la salida; `dir` −1 = carril a la izquierda, +1 = a la derecha. */
export interface GetawayInput {
  t: number;
  dir: -1 | 1;
}

export interface GetawayResultView {
  /** Puntos de control alcanzados = aciertos sobre `asked` (mismo shape que `ReconMerit`). */
  hits: number;
  asked: number;
  /** Papeletas para el sorteo de la coartada (= puntos de control). */
  tickets: number;
}

/** 🔒 La Huida del propio jugador (variante del recon). */
export interface GetawaySelfView {
  track: GetawayTrack;
  /** `true` cuando el jugador ya arrancó (`startGetaway`): el reloj del servidor corre. */
  started: boolean;
  startedAt: number | null;
  finished: boolean;
  result?: GetawayResultView;
  /** Lo que se busca esta noche (del dossier), para el reveal previo a la carrera. */
  heistTarget?: string;
}

/** 🙈→ El dial de tajada del buitre en el paso `vault` (solo buitres vivos). */
export interface VaultSelfView {
  /** Tope de tajada que puede picotear esta noche. */
  cutMax: number;
  /** Lo que ha fijado picotear esta noche; `null` si aún no ha decidido. */
  cut: number | null;
}

/** 🔒 La verdad privada SOLO de quien mira (nunca la de los demás). */
export interface SelfView {
  id: string;
  role: Role;
  isLookout: boolean;
  stashTotal: number; // alijo acumulado (no decae)
  heatTotal: number; // calor del confidente (decae -50 % por noche sin robar)
  informantProbability: number; // tu probabilidad de ser cazado esta noche
  /** 🔒 "El confidente estuvo a punto de cantar tu nombre…": saltaste la tirada pero te salvaste. */
  informantWarned?: boolean;
  hasAlibiTonight?: boolean; // presente solo cuando aplica (tienes la coartada esta noche)
  /** 🔒 Alguien intentó delatarte esta noche pero tu coartada lo bloqueó (no sabes quién). */
  tipOffSurvived?: boolean;
  /** 🔒 Te han ofrecido unirte a la banda (reclutamiento); responde con `respondRecruitment`. */
  recruitmentOffer?: boolean;
  /** A quién estás vigilando esta noche (Vigía); `null` si aún no has elegido. */
  watchingPlayerId?: string | null;
  /** El informe del Vigía en el amanecer; `null` si no aplica / aún no hay. */
  lookoutReport?: LookoutReport | null;
  /** Tu voto actual en el ajuste (cambiable hasta cerrar); `null` si aún no has votado. */
  myVote?: string | null;
  /** Día: si YA reconociste el amanecer (tu cliente pasa entonces al ajuste, si lo hay). */
  dawnAcked?: boolean;
  /** Día: si hoy hay ajuste/voto (false si el confidente cazó a un buitre → ese día no se vota). */
  reckoningToday?: boolean;
  /** Noche: buitre que ya cerró su conclave (delató o gastó el reclutamiento) → el cliente lo deja en espera. */
  conclaveDone?: boolean;
  /** Tu tanda de recon (El Plano); presente durante la ventana de una noche de trivia. */
  recon?: ReconSelfView;
  /** Tu Combinación; presente durante la ventana de una noche de La Combinación (en vez de `recon`). */
  codeLock?: CodeLockSelfView;
  /** Tu carrera de La Huida; presente en el paso `recon` de una noche `getaway`. */
  getaway?: GetawaySelfView;
  /** Tu dial de tajada; presente durante la ventana de la noche y solo si eres buitre vivo. */
  vault?: VaultSelfView;
}

/** 🌐 Una cuadrilla del golpe. MVP: una sola = toda la banda. Nunca se expone un grupo < 2 personas. */
export interface CrewView {
  expected: number;
  contributed: number;
  memberIds: string[];
}

/** 🌐 El resultado del golpe de la ronda. */
export interface HeistView {
  reconTeamScore: number;
  vaultBlind: boolean;
  potentialLoot: number;
  crews: CrewView[];
  /** Magnitud (suma), nunca por persona. `null` si la bóveda quedó a ciegas (recon malo). */
  totalDeficit: number | null;
}

/** Un voto del ajuste. `targetId` está ausente hasta que la fase DAY cierra (voto secreto → público). */
export interface VoteView {
  voterId: string;
  targetId?: string;
}

/** 🙈→ Extras que SOLO reciben los buitres vivos (jamás un honrado). */
export interface VultureExtras {
  allyIds: string[];
  /** Si queda 1 buitre y se cumplen las condiciones, puede reclutar (de un solo uso). */
  canRecruit: boolean;
}

/** Vista pública mínima de una sala por código (pantalla de "unirse", sin sesión). Sin secretos. */
export interface RoomPreview {
  /** Nick del anfitrión, o `null` si la cuenta ya no existe. */
  hostNickname: string | null;
  /** Estado de la sala en el índice (`lobby` | `active` | …). */
  status: string;
}

/** La parte pública de la configuración de sala. */
export interface PublicRoomConfig {
  vulturesCount: number;
  phaseDurationMinutes: number;
  crewsEnabled: boolean;
  lookoutEnabled: boolean;
  /** Minijuegos de recon de la sala (`mixed` = se sortea cada noche). */
  reconMinigame: ReconMinigame;
  /** Mínimo de jugadores EFECTIVO para empezar (5 normal; 4 solo en salas dev con `devSmallGame`). */
  minPlayers: number;
}

/** La parte de un jugador en el Expediente final (reparto del golpe). */
export interface DossierPayout {
  playerId: string;
  nickname: string;
  role: Role; // al final se revelan todos los bandos
  status: PlayerStatus;
  /** Alijo picoteado que se queda (ya cobrado, gane o pierda su bando). */
  stash: number;
  /** Su parte del botín común (base + mérito si ganan honrados; a partes iguales si ganan buitres). */
  payout: number;
  /** `stash + payout`. */
  total: number;
}

/**
 * Por qué terminó la partida (Reglas §11). Se revela en el Expediente para explicar el desenlace
 * (feedback de testeo EXP-01/BUG-03: el motivo del fin debe quedar escrito).
 */
export type DossierEndReason =
  | "vulturesEliminated" // no queda ningún buitre → ganan los honrados (p. ej. el confidente cazó al último)
  | "loyalsEliminated" // no queda ningún honrado → ganan los buitres
  | "vulturesOutnumber" // quedan 2 jugadores (al menos uno buitre) → ganan los buitres
  | "unknown";

/** El EXPEDIENTE: el "parte del golpe" al terminar — roles revelados, reparto y crónica (Reglas §11). */
export interface DossierView {
  winner: "loyals" | "vultures";
  /** Por qué acabó la partida (motivo del desenlace). */
  endReason: DossierEndReason;
  /** Botín común repartido (incluye el bono de golpe limpio si ganan los honrados). */
  loot: number;
  cleanHeistBonus: number;
  payouts: DossierPayout[];
  /**
   * La CRÓNICA COMPLETA de la partida: todo lo que pasó, con los secretos ya revelados (tajadas de cada
   * buitre, tiradas del confidente y su resultado, coartadas, delaciones, reclutamientos, votos/expulsiones).
   * Al terminar ya no hay nada que ocultar, así que aquí se cuenta la verdad entera (EXP-01). Eventos
   * redactados y bilingües (como el Tablón), ordenados por ronda.
   */
  chronicle: BoardEvent[];
  /** Resultado del Reconocimiento por ronda (aciertos/total por jugador) — TAB-01, también en el Expediente. */
  reconByRound: ReconRoundResult[];
  /** `true` si la partida acabó en la NOCHE (chivatazo/confidente) → el cliente reproduce la secuencia FIN-01. */
  endedInNight: boolean;
}

/** La respuesta de serializeFor(player): público + tu verdad (+ extras si eres buitre). */
export interface RoomView {
  code: string;
  phase: Phase;
  /** Paso actual dentro de la ventana (`null` en lobby/roleAssignment/finished). */
  step: Step | null;
  round: number;
  /** Fin de la ventana actual (timestamp ms); `null` en fases sin reloj. */
  deadline: number | null;
  config: PublicRoomConfig;
  loot: number;
  self: SelfView;
  players: PublicPlayer[];
  /** `null` mientras no hay golpe en curso. */
  heist: HeistView | null;
  /** Vacío hasta que el ajuste (DAY) cierra; entonces se destapan todos los votos. */
  votes: VoteView[];
  /**
   * Progreso del ajuste de cuentas (VOTO-02): cuántos vivos han votado del total — SOLO el conteo, nunca a
   * quién (eso sigue secreto hasta cerrar). Presente solo en el día con ajuste; la fase cierra con lo primero
   * que ocurra (todos votan → `votesCast === voterCount`, o vence el reloj).
   */
  reckoning?: { votesCast: number; voterCount: number };
  /** Presente SOLO si `self.role === "vulture"` y sigue vivo. */
  vulture?: VultureExtras;
  /** El Expediente final; `null` hasta que la partida termina (`phase === "finished"`). */
  dossier: DossierView | null;
  /**
   * Última expulsión por voto (REVEAL-04): a quién entregó la banda en el último ajuste, su bando (ya
   * revelado al caer) y en qué ronda. El cliente lo dramatiza como reveal al empezar la noche siguiente.
   * `null` si aún no ha habido ninguna expulsión por voto.
   */
  lastExpulsion?: { playerId: string; role: Role; round: number } | null;
}

// --- El TABLÓN (lectura siempre disponible salvo en lobby/roleAssignment) ---
// Solo contiene lo público/revelado (🌐); serializeFor lo filtra, así que consultarlo de noche
// no filtra el conclave ni ningún secreto. Se sirve bajo demanda (es una LECTURA, no una acción).

export interface BoardEvent {
  round: number;
  phase: Phase;
  type: string; // "expulsion" | "informantCatch" | "tipOff" | "quietNight" | ...
  summary: string; // texto público ya redactado (ES)
  summaryEn: string; // misma línea en EN; el cliente elige por locale (siempre bilingüe)
  timestamp: number;
}

/** Votos ya destapados de una ronda (matriz votante → objetivo). */
export interface BoardRoundVotes {
  round: number;
  votes: VoteView[];
}

/** 🌐 Resultado del Reconocimiento de un jugador en una ronda (aciertos/total). Público tras resolver. */
export interface ReconPlayerResult {
  playerId: string;
  hits: number;
  asked: number;
}

/**
 * 🌐 Resultado del Reconocimiento de una ronda: nota de banda (0–1) + desglose por jugador. Es PÚBLICO
 * (se publica al resolver la noche) y alimenta la deducción (TAB-01). Señal ruidosa a propósito: los
 * honrados también fallan. Nunca incluye las respuestas concretas ni la pregunta especial (🙈).
 */
export interface ReconRoundResult {
  round: number;
  /** `reconTeamScore` de la ronda (0–1): fracción de aciertos de toda la banda. */
  teamScore: number;
  byPlayer: ReconPlayerResult[];
}

export interface BoardView {
  roster: PublicPlayer[];
  timeline: BoardEvent[];
  votesByRound: BoardRoundVotes[];
  /** Déficit (magnitud) por ronda; `null` las rondas a ciegas. */
  deficitByRound: Array<{ round: number; totalDeficit: number | null }>;
  /** Resultado del Reconocimiento por ronda (aciertos/total por jugador + nota de banda) — TAB-01. */
  reconByRound: ReconRoundResult[];
}
