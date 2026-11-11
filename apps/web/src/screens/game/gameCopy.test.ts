import { setLocale } from "@/lib/i18n";
import { beforeEach, describe, expect, it } from "vitest";
import { bandReconConsequence, ownReconFeedback, reconQualityLabel } from "./gameCopy";

beforeEach(() => setLocale("es"));

describe("VAULT-01 · feedback del Reconocimiento (gameCopy)", () => {
  const good = [
    { chosenIndex: 0, correctIndex: 0 },
    { chosenIndex: 1, correctIndex: 1 },
    { chosenIndex: 2, correctIndex: 2 },
  ];
  const bad = [
    { chosenIndex: 9, correctIndex: 0 },
    { chosenIndex: 9, correctIndex: 1 },
    { chosenIndex: 9, correctIndex: 2 },
  ];

  it("tono INVERTIDO para el buitre: buen recon propio le perjudica, mal recon le conviene", () => {
    expect(ownReconFeedback(good, true)).toMatch(/Mala jugada/);
    expect(ownReconFeedback(bad, true)).toMatch(/te viene bien/);
  });

  it("honrado: buen recon es buena señal", () => {
    expect(ownReconFeedback(good, false)).toMatch(/Lo clavaste: más dinero/);
  });

  it("sin resultados → null (no hay feedback)", () => {
    expect(ownReconFeedback(undefined, false)).toBeNull();
    expect(ownReconFeedback([], true)).toBeNull();
  });

  it("etiqueta de calidad según teamScore", () => {
    expect(reconQualityLabel(0.9)).toMatch(/impecable/);
    expect(reconQualityLabel(0.1)).toMatch(/chapucero/);
  });

  it("consecuencia de banda invertida por rol y visibilidad", () => {
    expect(bandReconConsequence(false, false)).toMatch(/cuánto se robó/); // honrado, bóveda clara
    expect(bandReconConsequence(true, true)).toMatch(/Buena noche/); // buitre, a ciegas → le conviene
  });
});
