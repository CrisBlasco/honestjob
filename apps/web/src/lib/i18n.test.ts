import { afterEach, describe, expect, it } from "vitest";
import { copy, formatPhaseDuration, resolveLocale, setLocale, t } from "./i18n";

afterEach(() => {
  setLocale("es");
});

describe("resolveLocale", () => {
  it("devuelve es para cualquier variante de espanol", () => {
    expect(resolveLocale("es")).toBe("es");
    expect(resolveLocale("es-ES")).toBe("es");
    expect(resolveLocale("ES-419")).toBe("es");
    expect(resolveLocale("es-MX")).toBe("es");
  });

  it("devuelve en para cualquier otro valor (fallback)", () => {
    expect(resolveLocale("en")).toBe("en");
    expect(resolveLocale("fr-FR")).toBe("en");
    expect(resolveLocale("")).toBe("en");
    expect(resolveLocale(undefined)).toBe("en");
  });
});

describe("t (UI strings)", () => {
  it("traduce segun el locale fijado", () => {
    setLocale("es");
    expect(t("ui.landing.btnCrear")).toBe("Crear partida");
    setLocale("en");
    expect(t("ui.landing.btnCrear")).toBe("Create game");
  });

  it("interpola placeholders", () => {
    setLocale("es");
    expect(t("ui.lobby.esperando", { n: 3, total: 5 })).toBe("Esperando banda (3/5)");
    setLocale("en");
    expect(t("ui.lobby.esperando", { n: 3, total: 5 })).toBe("Waiting for crew (3/5)");
  });

  it("devuelve la key cuando no existe (fallo visible, no silencioso)", () => {
    expect(t("ui.no.existe")).toBe("ui.no.existe");
  });

  it("las keys nuevas de Fase 1 existen en ES y EN (no caen al fallback)", () => {
    const keys = [
      "ui.chat.errorRateLimited",
      "ui.chat.errorNotAllowed",
      "ui.chat.errorBadMessage",
      "ui.chat.errorGeneric",
      "ui.error.entradaInvalida",
      "ui.error.salaNoCreada",
      "ui.lobby.btnRellenarBots",
    ];
    for (const locale of ["es", "en"] as const) {
      setLocale(locale);
      for (const k of keys) expect(t(k), `${k} (${locale})`).not.toBe(k);
    }
  });
});

describe("copy (banco de El Perista, rotable)", () => {
  it("es determinista con seed", () => {
    setLocale("es");
    expect(copy("sala-esperando", { n: 2, total: 5 }, 0)).toBe(
      "Faltan manos — 2/5. La paciencia también es del oficio.",
    );
  });

  it("rota entre variantes segun la seed", () => {
    setLocale("es");
    const a = copy("sala-completa-host", undefined, 0);
    const b = copy("sala-completa-host", undefined, 1);
    expect(a).not.toBe(b);
  });

  it("devuelve la key cuando no existe", () => {
    expect(copy("no-existe", undefined, 0)).toBe("no-existe");
  });
});

describe("formatPhaseDuration", () => {
  it("formatea minutos, horas y dias", () => {
    setLocale("es");
    expect(formatPhaseDuration(15)).toBe("15 min");
    expect(formatPhaseDuration(60)).toBe("1 h");
    expect(formatPhaseDuration(240)).toBe("4 h");
    expect(formatPhaseDuration(1440)).toBe("1 día");
    expect(formatPhaseDuration(2880)).toBe("2 días");
  });
});
