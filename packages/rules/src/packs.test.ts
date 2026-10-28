import { describe, expect, it } from "vitest";
import { UNIVERSAL_POOLS } from "./content/pack-vantor";
import { RECON_PACKS, pickPack } from "./content/packs";
import {
  DEFAULT_RECON_SKELETON,
  RECON_NUM_EMPLOYEES,
  RECON_OPTIONS_PER_QUESTION,
  RECON_QUESTIONS_PER_PLAYER,
} from "./dials";
import { type ReconConfig, generateRecon } from "./recon";

const config: ReconConfig = {
  numEmployees: RECON_NUM_EMPLOYEES,
  questionsPerPlayer: RECON_QUESTIONS_PER_PLAYER,
  optionsPerQuestion: RECON_OPTIONS_PER_QUESTION,
  skeleton: DEFAULT_RECON_SKELETON,
};

const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}` }));

describe("RECON_PACKS — todos generan tandas válidas", () => {
  it("cada pack produce un dossier con sus etiquetas y tandas completas de 5", () => {
    for (const pack of RECON_PACKS) {
      for (let seed = 1; seed <= 20; seed++) {
        const { dossier, questionsByPlayer } = generateRecon({
          pack,
          pools: UNIVERSAL_POOLS,
          config,
          players: players(4),
          seed,
        });
        expect(dossier.pack).toBe(pack.id);
        expect(dossier.roleLabel).toBe(pack.roleLabel);
        expect(dossier.floorLabel).toBe(pack.floorLabel);
        for (const qs of Object.values(questionsByPlayer)) {
          expect(qs).toHaveLength(RECON_QUESTIONS_PER_PLAYER);
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length);
            expect(q.correctIndex).toBeGreaterThanOrEqual(0);
            expect(q.correctIndex).toBeLessThan(q.options.length);
          }
        }
      }
    }
  });

  it("el texto de las preguntas usa las etiquetas del pack (roleLabel/floorLabel)", () => {
    const banco = RECON_PACKS.find((p) => p.id === "banco");
    if (!banco) throw new Error("falta el pack banco");
    const texts: string[] = [];
    for (let seed = 1; seed <= 200; seed++) {
      const { questionsByPlayer } = generateRecon({
        pack: banco,
        pools: UNIVERSAL_POOLS,
        config,
        players: players(4),
        seed,
      });
      for (const qs of Object.values(questionsByPlayer)) {
        for (const q of qs) {
          if (q.attribute === "department" || q.attribute === "floor") texts.push(q.text);
        }
      }
    }
    expect(texts.some((t) => t.includes("¿En qué puesto trabaja"))).toBe(true); // roleLabel = "puesto"
    expect(texts.some((t) => t.includes("¿En qué nivel está"))).toBe(true); // floorLabel = "nivel"
  });
});

describe("pickPack — selección determinista por semilla", () => {
  it("es estable y cubre todo el catálogo", () => {
    expect(pickPack(0)).toBe(RECON_PACKS[0]);
    expect(pickPack(5)).toBe(pickPack(5));
    const ids = new Set(Array.from({ length: 100 }, (_, i) => pickPack(i).id));
    expect(ids.size).toBe(RECON_PACKS.length);
  });
});
