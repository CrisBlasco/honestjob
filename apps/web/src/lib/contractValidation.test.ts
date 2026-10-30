// Confirma que el front valida con el MISMO zod del contrato (unica fuente de validacion),
// no con reglas duplicadas. Si el contrato cambia, estos tests lo reflejan.
import { completeProfileInput, requestLinkInput } from "@repo/contract";
import { describe, expect, it } from "vitest";

describe("requestLinkInput (email primero: crear/unirse/login)", () => {
  it("acepta solo email", () => {
    expect(requestLinkInput.safeParse({ email: "ladron@banda.com" }).success).toBe(true);
  });

  it("acepta email + roomCode", () => {
    expect(
      requestLinkInput.safeParse({ email: "ladron@banda.com", roomCode: "ABCD" }).success,
    ).toBe(true);
  });

  it("rechaza email invalido", () => {
    expect(requestLinkInput.safeParse({ email: "no-es-email" }).success).toBe(false);
  });

  it("normaliza el email a minusculas", () => {
    const res = requestLinkInput.safeParse({ email: "LADRON@Banda.COM" });
    expect(res.success).toBe(true);
    if (res.success) expect(res.data.email).toBe("ladron@banda.com");
  });
});

describe("completeProfileInput (alta de cuenta nueva: nick + terminos)", () => {
  it("acepta nick + consentimiento", () => {
    const res = completeProfileInput.safeParse({ nickname: "El Cerebro", consentTerms: true });
    expect(res.success).toBe(true);
  });

  it("exige aceptar los terminos (consentTerms debe ser true)", () => {
    const res = completeProfileInput.safeParse({ nickname: "El Cerebro", consentTerms: false });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.issues[0]?.message).toBe("debes aceptar los términos");
    }
  });

  it("rechaza nick demasiado corto", () => {
    expect(completeProfileInput.safeParse({ nickname: "x", consentTerms: true }).success).toBe(
      false,
    );
  });
});
