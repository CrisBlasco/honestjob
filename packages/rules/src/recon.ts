// Recon "El Plano" — generación procedural del briefing (funciones PURAS, reproducibles por `seed`).
// Contrato de diseño: ideation/Recon-El-Plano-Generacion.md §8 (algoritmo paso a paso).
//
// Dos verdades viven aquí (🙈, nunca se serializan): el `Dossier` (dato de la ronda, compartido) y las
// tandas de preguntas por jugador con su `correctIndex` y el flag `especial`. El cliente solo recibe
// `{ id, text, options }` (ver serialize.ts). Cada operador es una consulta pura con una GUARDA de validez
// que garantiza respuesta única; los distractores salen del mismo atributo (mismo formato → sin "soplo").

import { createRng, shuffle } from "./roles";

// ----------------------------------------------------------------------------
// Contenido (pools) — los datos concretos viven en content/, aquí solo los tipos.
// ----------------------------------------------------------------------------

export interface UniversalPools {
  firstNames: string[];
  lastNames: string[];
  entryTimes: string[];
  exitTimes: string[];
  /** Tallas en orden ordinal (S < M < L < XL). */
  sizes: string[];
  carModels: string[];
  carColors: string[];
  plates: string[];
  accessLevels: number[];
  /** Tipos de relación familiar (hija/hijo/cónyuge → un nombre). */
  relationKinds: string[];
}

export interface ReconPack {
  id: string;
  name: string;
  roleLabel: string;
  floorLabel: string;
  floorRange: [number, number];
  departments: string[];
  rooms: string[];
  heistTarget: string;
}

// ----------------------------------------------------------------------------
// Dossier (verdad de la ronda) 🙈
// ----------------------------------------------------------------------------

export interface Employee {
  id: string;
  name: string; // nombre de pila (único en el dossier → sirve de identificador en el texto)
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

export interface Dossier {
  pack: string;
  /** Etiqueta del "puesto/departamento" según el pack (museo = "departamento", casino = "puesto"…). */
  roleLabel: string;
  /** Etiqueta del eje vertical según el pack (oficina = "planta", banco = "nivel", hotel = "piso"…). */
  floorLabel: string;
  /** El objetivo del golpe de esta noche (del pack): qué se busca. Para el reveal del golpe antes de estudiar. */
  heistTarget: string;
  employees: Employee[];
  rooms: Array<{ name: string; floor: number }>;
}

// ----------------------------------------------------------------------------
// Preguntas (verdad) 🙈 — el cliente solo ve id/text/options (serialize.ts)
// ----------------------------------------------------------------------------

export type ReconOperator = "lookup" | "lookupInverse" | "compare" | "relational";

export interface ReconQuestion {
  id: string;
  operator: ReconOperator;
  attribute: string;
  text: string;
  /** Opciones ya barajadas. */
  options: string[];
  /** 🙈 Índice de la opción correcta (nunca se serializa). */
  correctIndex: number;
  /** 🙈 Pregunta especial de la coartada (nunca se serializa). */
  especial: boolean;
}

export interface ReconConfig {
  numEmployees: number;
  questionsPerPlayer: number;
  optionsPerQuestion: number;
  skeleton: readonly ReconOperator[];
}

/** Orden ordinal de tallas, para el operador `compare`. */
const SIZE_ORDER = ["S", "M", "L", "XL"];

// ----------------------------------------------------------------------------
// Utilidades deterministas (toda la aleatoriedad entra por `rng`)
// ----------------------------------------------------------------------------

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)] as T;
}

/** Quita diacríticos (para claves con formato homogéneo). */
function deburr(s: string): string {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h as number) * 60 + (m as number);
}

/** Distractores: `count` valores DISTINTOS del pool, ninguno igual a la respuesta. `null` si no hay bastantes. */
function distractorsFrom(
  pool: string[],
  answer: string,
  count: number,
  rng: () => number,
): string[] | null {
  const distinct = [...new Set(pool.filter((v) => v !== answer))];
  if (distinct.length < count) return null;
  return shuffle(distinct, rng).slice(0, count);
}

/** Monta la pregunta barajando opciones y localizando el índice correcto. */
function assemble(
  id: string,
  operator: ReconOperator,
  attribute: string,
  text: string,
  answer: string,
  distractors: string[],
  rng: () => number,
): ReconQuestion {
  const options = shuffle([answer, ...distractors], rng);
  return {
    id,
    operator,
    attribute,
    text,
    options,
    correctIndex: options.indexOf(answer),
    especial: false,
  };
}

// ----------------------------------------------------------------------------
// Paso 1 — Dossier (verdad de la ronda, único y compartido)
// ----------------------------------------------------------------------------

function buildDossier(
  pack: ReconPack,
  pools: UniversalPools,
  numEmployees: number,
  rng: () => number,
): Dossier {
  const names = shuffle(pools.firstNames, rng).slice(0, numEmployees);
  const lastNames = shuffle(pools.lastNames, rng).slice(0, numEmployees);
  const plates = shuffle(pools.plates, rng).slice(0, numEmployees); // matrícula única por persona
  const [floorMin, floorMax] = pack.floorRange;

  const employees: Employee[] = names.map((name, i) => {
    const lastName = lastNames[i] as string;
    return {
      id: `e${i}`,
      name,
      lastName,
      department: pick(pack.departments, rng),
      entryTime: pick(pools.entryTimes, rng),
      exitTime: pick(pools.exitTimes, rng),
      floor: floorMin + Math.floor(rng() * (floorMax - floorMin + 1)),
      size: pick(pools.sizes, rng),
      // Clave con formato homogéneo (apellido + 2 dígitos); única porque los apellidos lo son.
      clave: `${deburr(lastName.toLowerCase())}${10 + Math.floor(rng() * 90)}`,
      carModel: pick(pools.carModels, rng),
      carColor: pick(pools.carColors, rng),
      plate: plates[i] as string,
      accessLevel: pick(pools.accessLevels, rng),
      seniority: 1 + Math.floor(rng() * 20),
    };
  });

  // Relaciones: ~mitad con familiar, ~mitad reportando a un mando (empleado 0) → objetivos para `relational`.
  for (const e of employees) {
    if (rng() < 0.6) {
      e.familiar = { kind: pick(pools.relationKinds, rng), name: pick(pools.firstNames, rng) };
    }
  }
  for (let i = 1; i < employees.length; i++) {
    if (rng() < 0.6) (employees[i] as Employee).managerId = (employees[0] as Employee).id;
  }

  const roomCount = 3 + Math.floor(rng() * 3); // 3–5 salas
  const rooms = shuffle(pack.rooms, rng)
    .slice(0, roomCount)
    .map((roomName) => ({
      name: roomName,
      floor: floorMin + Math.floor(rng() * (floorMax - floorMin + 1)),
    }));

  return {
    pack: pack.id,
    roleLabel: pack.roleLabel,
    floorLabel: pack.floorLabel,
    heistTarget: pack.heistTarget,
    employees,
    rooms,
  };
}

// ----------------------------------------------------------------------------
// Operadores (cada uno con su GUARDA de validez → respuesta única)
// ----------------------------------------------------------------------------

interface LookupAttr {
  key: string;
  display: (e: Employee) => string;
  /** El texto puede usar las etiquetas del pack (roleLabel/floorLabel) del dossier. */
  text: (name: string, d: Dossier) => string;
}

const LOOKUP_ATTRS: LookupAttr[] = [
  { key: "clave", display: (e) => e.clave, text: (n) => `¿Cuál es la clave de ${n}?` },
  { key: "entryTime", display: (e) => e.entryTime, text: (n) => `¿A qué hora entra ${n}?` },
  { key: "exitTime", display: (e) => e.exitTime, text: (n) => `¿A qué hora sale ${n}?` },
  { key: "carModel", display: (e) => e.carModel, text: (n) => `¿Qué coche conduce ${n}?` },
  {
    key: "carColor",
    display: (e) => e.carColor,
    text: (n) => `¿De qué color es el coche de ${n}?`,
  },
  {
    key: "department",
    display: (e) => e.department,
    text: (n, d) => `¿En qué ${d.roleLabel} trabaja ${n}?`,
  },
  { key: "size", display: (e) => e.size, text: (n) => `¿Qué talla de uniforme usa ${n}?` },
  {
    key: "floor",
    display: (e) => String(e.floor),
    text: (n, d) => `¿En qué ${d.floorLabel} está ${n}?`,
  },
  {
    key: "seniority",
    display: (e) => String(e.seniority),
    text: (n) => `¿Cuántos años lleva ${n} aquí?`,
  },
];

interface InverseAttr {
  key: string;
  value: (e: Employee) => string;
  text: (value: string) => string;
}

const INVERSE_ATTRS: InverseAttr[] = [
  { key: "clave", value: (e) => e.clave, text: (v) => `¿De quién es la clave ${v}?` },
  { key: "plate", value: (e) => e.plate, text: (v) => `¿De quién es la matrícula …${v}?` },
  {
    key: "car",
    value: (e) => `${e.carModel} ${e.carColor}`,
    text: (v) => `¿Quién conduce el ${v}?`,
  },
  { key: "entryTime", value: (e) => e.entryTime, text: (v) => `¿Quién entra a las ${v}?` },
];

interface CompareAttr {
  key: string;
  rank: (e: Employee) => number;
  higherWins: boolean;
  text: (a: string, b: string) => string;
}

const COMPARE_ATTRS: CompareAttr[] = [
  {
    key: "entryTime",
    rank: (e) => timeToMinutes(e.entryTime),
    higherWins: false,
    text: (a, b) => `¿Quién entra antes, ${a} o ${b}?`,
  },
  {
    key: "exitTime",
    rank: (e) => timeToMinutes(e.exitTime),
    higherWins: false,
    text: (a, b) => `¿Quién sale antes, ${a} o ${b}?`,
  },
  {
    key: "floor",
    rank: (e) => e.floor,
    higherWins: true,
    text: (a, b) => `¿Quién está más arriba, ${a} o ${b}?`,
  },
  {
    key: "seniority",
    rank: (e) => e.seniority,
    higherWins: true,
    text: (a, b) => `¿Quién lleva más tiempo aquí, ${a} o ${b}?`,
  },
  {
    key: "accessLevel",
    rank: (e) => e.accessLevel,
    higherWins: true,
    text: (a, b) => `¿Quién tiene más nivel de acceso, ${a} o ${b}?`,
  },
  {
    key: "size",
    rank: (e) => SIZE_ORDER.indexOf(e.size),
    higherWins: true,
    text: (a, b) => `¿Quién usa una talla más grande, ${a} o ${b}?`,
  },
];

function familiarPhrase(kind: string): string {
  if (kind === "hija") return "la hija";
  if (kind === "hijo") return "el hijo";
  return "el/la cónyuge";
}

type Producer = (
  dossier: Dossier,
  cfg: ReconConfig,
  rng: () => number,
  used: Set<string>,
  id: string,
) => ReconQuestion | null;

const names = (d: Dossier): string[] => d.employees.map((e) => e.name);

const genLookup: Producer = (dossier, cfg, rng, used, id) => {
  const need = cfg.optionsPerQuestion - 1;
  for (const ad of shuffle(LOOKUP_ATTRS, rng)) {
    if (used.has(`lookup:${ad.key}`)) continue;
    const pool = dossier.employees.map(ad.display);
    for (const target of shuffle(dossier.employees, rng)) {
      const answer = ad.display(target);
      const distractors = distractorsFrom(pool, answer, need, rng);
      if (!distractors) continue;
      return assemble(
        id,
        "lookup",
        ad.key,
        ad.text(target.name, dossier),
        answer,
        distractors,
        rng,
      );
    }
  }
  return null;
};

const genInverse: Producer = (dossier, cfg, rng, used, id) => {
  const need = cfg.optionsPerQuestion - 1;
  for (const ad of shuffle(INVERSE_ATTRS, rng)) {
    if (used.has(`lookupInverse:${ad.key}`)) continue;
    for (const target of shuffle(dossier.employees, rng)) {
      const value = ad.value(target);
      // Guarda: el valor debe identificar a EXACTAMENTE una persona.
      if (dossier.employees.filter((e) => ad.value(e) === value).length !== 1) continue;
      const distractors = distractorsFrom(names(dossier), target.name, need, rng);
      if (!distractors) continue;
      return assemble(id, "lookupInverse", ad.key, ad.text(value), target.name, distractors, rng);
    }
  }
  return null;
};

const genCompare: Producer = (dossier, _cfg, rng, used, id) => {
  for (const ad of shuffle(COMPARE_ATTRS, rng)) {
    if (used.has(`compare:${ad.key}`)) continue;
    const shuffled = shuffle(dossier.employees, rng);
    for (let i = 0; i < shuffled.length; i++) {
      for (let j = i + 1; j < shuffled.length; j++) {
        const a = shuffled[i] as Employee;
        const b = shuffled[j] as Employee;
        const ra = ad.rank(a);
        const rb = ad.rank(b);
        if (ra === rb) continue; // guarda: sin empate
        const winner = ad.higherWins ? (ra > rb ? a : b) : ra < rb ? a : b;
        const options = shuffle([a.name, b.name], rng); // comparar = binario
        return {
          id,
          operator: "compare",
          attribute: ad.key,
          text: ad.text(a.name, b.name),
          options,
          correctIndex: options.indexOf(winner.name),
          especial: false,
        };
      }
    }
  }
  return null;
};

const genRelational: Producer = (dossier, cfg, rng, used, id) => {
  const need = cfg.optionsPerQuestion - 1;
  if (!used.has("relational:familiar")) {
    for (const e of shuffle(
      dossier.employees.filter((x) => x.familiar),
      rng,
    )) {
      const fam = e.familiar as { kind: string; name: string };
      const distractors = distractorsFrom(names(dossier), fam.name, need, rng);
      if (!distractors) continue;
      return assemble(
        id,
        "relational",
        "familiar",
        `¿Cómo se llama ${familiarPhrase(fam.kind)} de ${e.name}?`,
        fam.name,
        distractors,
        rng,
      );
    }
  }
  if (!used.has("relational:manager")) {
    for (const e of shuffle(
      dossier.employees.filter((x) => x.managerId),
      rng,
    )) {
      const mgr = dossier.employees.find((x) => x.id === e.managerId);
      if (!mgr) continue;
      const distractors = distractorsFrom(
        names(dossier).filter((n) => n !== e.name),
        mgr.name,
        need,
        rng,
      );
      if (!distractors) continue;
      return assemble(
        id,
        "relational",
        "manager",
        `¿Quién es el jefe de ${e.name}?`,
        mgr.name,
        distractors,
        rng,
      );
    }
  }
  return null;
};

const PRODUCERS: Record<ReconOperator, Producer> = {
  lookup: genLookup,
  lookupInverse: genInverse,
  compare: genCompare,
  relational: genRelational,
};

const ALL_OPERATORS: ReconOperator[] = ["lookup", "lookupInverse", "compare", "relational"];

// ----------------------------------------------------------------------------
// Paso 2+3 — Tanda por jugador + pregunta especial
// ----------------------------------------------------------------------------

function buildBatch(
  dossier: Dossier,
  playerId: string,
  cfg: ReconConfig,
  rng: () => number,
): ReconQuestion[] {
  const used = new Set<string>();
  const questions: ReconQuestion[] = [];

  for (let slot = 0; slot < cfg.questionsPerPlayer; slot++) {
    const wanted = cfg.skeleton[slot % cfg.skeleton.length] as ReconOperator;
    const order = [wanted, ...shuffle(ALL_OPERATORS, rng).filter((op) => op !== wanted)];
    for (const op of order) {
      const q = PRODUCERS[op](dossier, cfg, rng, used, `${playerId}:${slot}`);
      if (q) {
        used.add(`${q.operator}:${q.attribute}`);
        questions.push(q);
        break;
      }
    }
  }

  // Paso 3 — marcar UNA pregunta como especial (al azar uniforme, sin sesgo de dificultad).
  if (questions.length > 0) {
    const idx = Math.floor(rng() * questions.length);
    (questions[idx] as ReconQuestion).especial = true;
  }
  return questions;
}

/** Genera el dossier de la ronda + la tanda de preguntas de cada jugador. Puro (reproducible por `seed`). */
export function generateRecon(args: {
  pack: ReconPack;
  pools: UniversalPools;
  config: ReconConfig;
  players: Array<{ id: string }>;
  seed: number;
}): { dossier: Dossier; questionsByPlayer: Record<string, ReconQuestion[]> } {
  const rng = createRng(args.seed);
  const dossier = buildDossier(args.pack, args.pools, args.config.numEmployees, rng);
  const questionsByPlayer: Record<string, ReconQuestion[]> = {};
  for (const p of args.players) {
    questionsByPlayer[p.id] = buildBatch(dossier, p.id, args.config, rng);
  }
  return { dossier, questionsByPlayer };
}

// ----------------------------------------------------------------------------
// Paso 5 — Corrección y enganches
// ----------------------------------------------------------------------------

export interface ReconMerit {
  hits: number;
  asked: number;
}

/**
 * Corrige el recon: aciertos por jugador, `reconTeamScore` (R = aciertos/preguntas de la sala) y los
 * elegibles a coartada (quien acertó su pregunta especial). No responder a una pregunta = fallo.
 */
export function gradeRecon(
  questionsByPlayer: Record<string, ReconQuestion[]>,
  answersByPlayer: Record<string, Record<string, number>>,
): {
  reconMeritByPlayer: Record<string, ReconMerit>;
  reconTeamScore: number;
  alibiEligibleIds: string[];
} {
  const reconMeritByPlayer: Record<string, ReconMerit> = {};
  const alibiEligibleIds: string[] = [];
  let totalHits = 0;
  let totalAsked = 0;

  for (const [playerId, questions] of Object.entries(questionsByPlayer)) {
    const answers = answersByPlayer[playerId] ?? {};
    let hits = 0;
    for (const q of questions) {
      const correct = answers[q.id] === q.correctIndex;
      if (correct) hits++;
      if (q.especial && correct) alibiEligibleIds.push(playerId);
    }
    reconMeritByPlayer[playerId] = { hits, asked: questions.length };
    totalHits += hits;
    totalAsked += questions.length;
  }

  const reconTeamScore = totalAsked === 0 ? 0 : totalHits / totalAsked;
  return { reconMeritByPlayer, reconTeamScore, alibiEligibleIds };
}

/**
 * Umbral de visibilidad de la tajada: la bóveda queda A CIEGAS si la tasa de fallo del recon alcanza
 * `U = m · (buitres / vivos)` (diseño: Mecanica §2.1, `m = SKIM_VISIBILITY_MULTIPLIER`).
 */
export function isVaultBlind(
  reconTeamScore: number,
  vulturesCount: number,
  alivePlayers: number,
  multiplier: number,
): boolean {
  if (alivePlayers <= 0) return false;
  const failRate = 1 - reconTeamScore;
  const threshold = multiplier * (vulturesCount / alivePlayers);
  return failRate >= threshold;
}
