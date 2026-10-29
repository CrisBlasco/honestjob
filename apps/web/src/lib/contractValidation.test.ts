// Confirma que el front valida con el MISMO zod del contrato (unica fuente de validacion),
// no con reglas duplicadas. Si el contrato cambia, estos tests lo reflejan.
import { loginInput, registerInput } from "@repo/contract";
import { describe, expect, it } from "vitest";

describe("registerInput (alta de cuenta)", () => {
  it("acepta un alta valida", () => {
    const res = registerInput.safeParse({
      email: "ladron@banda.com",
      nickname: "El Cerebro",
      consentTerms: true,
      ageOk: true,
      emailOptIn: false,
    });
    expect(res.success).toBe(true);
  });

  it("exige aceptar los terminos (consentTerms debe ser true)", () => {
    const res = registerInput.safeParse({
      email: "ladron@banda.com",
      nickname: "El Cerebro",
      consentTerms: false,
      ageOk: true,
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0]?.message).toBe("debes aceptar los términos");
    }
  });

  it("exige confirmar la edad minima (age gate 14+)", () => {
    const res = registerInput.safeParse({
      email: "ladron@banda.com",
      nickname: "El Cerebro",
      consentTerms: true,
      // ageOk ausente
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues.some((i) => i.message.includes("14 años"))).toBe(true);
    }
  });

  it("rechaza email invalido", () => {
    const res = registerInput.safeParse({
      email: "no-es-email",
      nickname: "El Cerebro",
      consentTerms: true,
    });
    expect(res.success).toBe(false);
  });

  it("rechaza nick demasiado corto", () => {
    const res = registerInput.safeParse({
      email: "ladron@banda.com",
      nickname: "x",
      consentTerms: true,
    });
    expect(res.success).toBe(false);
  });

  it("normaliza el email a minusculas", () => {
    const res = registerInput.safeParse({
      email: "LADRON@Banda.COM",
      nickname: "El Cerebro",
      consentTerms: true,
      ageOk: true,
    });
    expect(res.success).toBe(true);
    if (res.success) expect(res.data.email).toBe("ladron@banda.com");
  });
});

describe("loginInput (cuenta existente)", () => {
  it("acepta solo email", () => {
    expect(loginInput.safeParse({ email: "a@b.com" }).success).toBe(true);
  });

  it("rechaza email invalido", () => {
    expect(loginInput.safeParse({ email: "nope" }).success).toBe(false);
  });
});
