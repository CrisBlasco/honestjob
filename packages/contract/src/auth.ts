// Acciones de AUTENTICACIÓN (sin contraseña, magic link). Validación compartida front/worker con zod.
// El flujo es "verificación ANTES de entrar": alta/login → magic link por email → verificar → sesión.

import { z } from "zod";

/** Nickname público (🌐): 2–20 caracteres visibles. */
export const nickname = z.string().trim().min(2, "nick muy corto").max(20, "nick muy largo");

export const email = z.string().trim().toLowerCase().email("email inválido");

/** Alta de cuenta. El consentimiento de términos (RGPD) es OBLIGATORIO; los avisos email, opcionales. */
export const registerInput = z.object({
  email,
  nickname,
  consentTerms: z.literal(true, { errorMap: () => ({ message: "debes aceptar los términos" }) }),
  /**
   * Age gate (LOPDGDD España, art. 7): edad mínima 14 años para consentir el tratamiento.
   * Autoconfirmación obligatoria en el alta; sin verificación documental (proporcionalidad para un
   * juego gratuito sin datos sensibles). Ver tecnico/Privacidad-y-Datos.md.
   */
  ageOk: z.literal(true, {
    errorMap: () => ({ message: "debes confirmar que tienes 14 años o más" }),
  }),
  emailOptIn: z.boolean().optional().default(false),
  /** Código de sala al que volver tras verificar (si el alta viene de un enlace de sala). */
  roomCode: z.string().optional(),
});

/** Login de cuenta existente: solo email → magic link. */
export const loginInput = z.object({
  email,
  roomCode: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerInput>;
export type LoginInput = z.infer<typeof loginInput>;
