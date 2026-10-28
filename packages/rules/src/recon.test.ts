import { describe, expect, it } from "vitest";
import { PACK_VANTOR, UNIVERSAL_POOLS } from "./content/pack-vantor";
import {
  DEFAULT_RECON_SKELETON,
  RECON_NUM_EMPLOYEES,
  RECON_OPTIONS_PER_QUESTION,
  RECON_QUESTIONS_PER_PLAYER,
} from "./dials";
import {
  type Dossier,
  type Employee,
  type ReconConfig,
  type ReconQuestion,
  generateRecon,
  gradeRecon,
  isVaultBlind,
} from "./recon";

const config: ReconConfig = {
  numEmployees: RECON_NUM_EMPLOYEES,
  questionsPerPlayer: RECON_QUESTIONS_PER_PLAYER,
  optionsPerQuestion: RECON_OPTIONS_PER_QUESTION,
  skeleton: DEFAULT_RECON_SKELETON,
};

const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}` }));

function gen(seed: number, n = 5) {
  return generateRecon({
    pack: PACK_VANTOR,
    pools: UNIVERSAL_POOLS,
    config,
    players: players(n),
    seed,
  });
}

function byName(dossier: Dossier): Map<string, Employee> {
  return new Map(dossier.employees.map((e) => [e.name, e]));
}

const timeToMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h as number) * 60 + (m as number);
};

// (rank, higherWins) por atributo de comparación — espejo de COMPARE_ATTRS para la verificación semántica.
const COMPARE_RANK: Record<string, { rank: (e: Employee) => number; higherWins: boolean }> = {
  entryTime: { rank: (e) => timeToMin(e.entryTime), higherWins: false },
  exitTime: { rank: (e) => timeToMin(e.exitTime), higherWins: false },
  floor: { rank: (e) => e.floor, higherWins: true },
  seniority: { rank: (e) => e.seniority, higherWins: true },
  accessLevel: { rank: (e) => e.accessLevel, higherWins: true },
  size: { rank: (e) => ["S", "M", "L", "XL"].indexOf(e.size), higherWins: true },
};

describe("generateRecon — reproducible y bien formado", () => {
  it("es determinista: misma semilla → mismo dossier y mismas preguntas", () => {
    expect(gen(12345)).toEqual(gen(12345));
  });

  it("semillas distintas dan dossiers distintos", () => {
    expect(gen(1).dossier).not.toEqual(gen(2).dossier);
  });

  it("genera el dossier con el nº de empleados pedido y nombres/matrículas únicos", () => {
    const { dossier } = gen(7);
    expect(dossier.employees).toHaveLength(RECON_NUM_EMPLOYEES);
    expect(new Set(dossier.employees.map((e) => e.name)).size).toBe(RECON_NUM_EMPLOYEES);
    expect(new Set(dossier.employees.map((e) => e.plate)).size).toBe(RECON_NUM_EMPLOYEES);
    expect(new Set(dossier.employees.map((e) => e.clave)).size).toBe(RECON_NUM_EMPLOYEES);
  });

  it("cada jugador recibe una tanda completa con EXACTAMENTE una pregunta especial", () => {
    const { questionsByPlayer } = gen(99, 6);
    for (const qs of Object.values(questionsByPlayer)) {
      expect(qs).toHaveLength(RECON_QUESTIONS_PER_PLAYER);
      expect(qs.filter((q) => q.especial)).toHaveLength(1);
    }
  });
});

describe("operadores — guardas de validez (respuesta única) y distractores", () => {
  // Barremos muchas semillas para ejercitar los 4 operadores sobre dossiers variados.
  const allQuestions: Array<{ q: ReconQuestion; dossier: Dossier }> = [];
  for (let seed = 1; seed <= 40; seed++) {
    const { dossier, questionsByPlayer } = gen(seed, 4);
    for (const qs of Object.values(questionsByPlayer))
      for (const q of qs) allQuestions.push({ q, dossier });
  }

  it("cada pregunta tiene una única correcta: opciones distintas y correctIndex en rango", () => {
    for (const { q } of allQuestions) {
      expect(new Set(q.options).size).toBe(q.options.length); // sin duplicados → una sola correcta
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
    }
  });

  it("nº de opciones: comparar es binario (2); el resto, el configurado (4)", () => {
    for (const { q } of allQuestions) {
      expect(q.options.length).toBe(q.operator === "compare" ? 2 : RECON_OPTIONS_PER_QUESTION);
    }
  });

  it("`compare` es semánticamente correcto (ganador recomputado del dossier, sin empate)", () => {
    const compares = allQuestions.filter(({ q }) => q.operator === "compare");
    expect(compares.length).toBeGreaterThan(0);
    for (const { q, dossier } of compares) {
      const map = byName(dossier);
      const a = map.get(q.options[0] as string);
      const b = map.get(q.options[1] as string);
      if (!a || !b) throw new Error("empleado de comparación no encontrado");
      const { rank, higherWins } = COMPARE_RANK[q.attribute] as (typeof COMPARE_RANK)[string];
      const ra = rank(a);
      const rb = rank(b);
      expect(ra).not.toBe(rb); // guarda: sin empate
      const winner = higherWins ? (ra > rb ? a : b) : ra < rb ? a : b;
      expect(q.options[q.correctIndex]).toBe(winner.name);
    }
  });

  it("`lookupInverse` apunta a un valor que identifica a EXACTAMENTE una persona", () => {
    const inverses = allQuestions.filter(({ q }) => q.operator === "lookupInverse");
    expect(inverses.length).toBeGreaterThan(0);
    for (const { q, dossier } of inverses) {
      const answerName = q.options[q.correctIndex];
      expect(dossier.employees.some((e) => e.name === answerName)).toBe(true);
    }
  });
});

describe("gradeRecon — corrección y enganches", () => {
  const questionsByPlayer: Record<string, ReconQuestion[]> = {
    a: [
      {
        id: "a:0",
        operator: "lookup",
        attribute: "clave",
        text: "",
        options: ["x", "y"],
        correctIndex: 0,
        especial: false,
      },
      {
        id: "a:1",
        operator: "compare",
        attribute: "floor",
        text: "",
        options: ["x", "y"],
        correctIndex: 1,
        especial: true,
      },
    ],
    b: [
      {
        id: "b:0",
        operator: "lookup",
        attribute: "clave",
        text: "",
        options: ["x", "y"],
        correctIndex: 0,
        especial: true,
      },
    ],
  };

  it("cuenta aciertos por jugador y agrega el reconTeamScore", () => {
    const res = gradeRecon(questionsByPlayer, {
      a: { "a:0": 0, "a:1": 1 }, // 2/2
      b: { "b:0": 1 }, // 0/1
    });
    expect(res.reconMeritByPlayer.a).toEqual({ hits: 2, asked: 2 });
    expect(res.reconMeritByPlayer.b).toEqual({ hits: 0, asked: 1 });
    expect(res.reconTeamScore).toBeCloseTo(2 / 3);
  });

  it("no responder cuenta como fallo", () => {
    const res = gradeRecon(questionsByPlayer, {}); // nadie respondió
    expect(res.reconTeamScore).toBe(0);
    expect(res.reconMeritByPlayer.a).toEqual({ hits: 0, asked: 2 });
  });

  it("elegible a coartada = quien acierta SU pregunta especial", () => {
    const res = gradeRecon(questionsByPlayer, {
      a: { "a:1": 1 }, // acierta su especial
      b: { "b:0": 1 }, // falla su especial
    });
    expect(res.alibiEligibleIds).toEqual(["a"]);
  });
});

describe("isVaultBlind — umbral U = m·(buitres/vivos)", () => {
  it("bóveda a ciegas cuando la tasa de fallo alcanza el umbral", () => {
    // 8 vivos, 2 buitres, m=1.5 → U = 1.5·(2/8) = 0.375. R=0.5 → fallo 0.5 ≥ 0.375 → ciega.
    expect(isVaultBlind(0.5, 2, 8, 1.5)).toBe(true);
  });

  it("bóveda clara cuando el recon es suficientemente bueno", () => {
    // R=0.9 → fallo 0.1 < 0.375 → clara.
    expect(isVaultBlind(0.9, 2, 8, 1.5)).toBe(false);
  });

  it("sin jugadores vivos no hay bóveda a ciegas", () => {
    expect(isVaultBlind(0, 2, 0, 1.5)).toBe(false);
  });
});
