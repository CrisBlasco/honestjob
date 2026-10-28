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
