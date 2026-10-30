// Acciones de AUTENTICACIÓN (sin contraseña, magic link). Validación compartida front/worker con zod.
// El flujo es "verificación ANTES de entrar": alta/login → magic link por email → verificar → sesión.

import { z } from "zod";

/** Nickname público (🌐): 2–20 caracteres visibles. */
export const nickname = z.string().trim().min(2, "nick muy corto").max(20, "nick muy largo");

export const email = z.string().trim().toLowerCase().email("email inválido");

/**
 * Primer paso de TODO el onboarding (crear sala, unirse por código, login): solo el email → magic link.
 * No distingue alta de login (la bifurcación ocurre al volver por el enlace, no aquí) → anti-enumeración.
 */
export const requestLinkInput = z.object({
  email,
  /** Código de sala al que volver tras verificar (si viene de un enlace de sala). */
  roomCode: z.string().optional(),
});

/**
 * Completar el perfil (solo cuentas NUEVAS, tras verificar el email): nick + aceptación de términos. El
 * consentimiento (RGPD) es OBLIGATORIO y la edad mínima (14+, LOPDGDD art. 7) va implícita en los términos
 * (sin casilla aparte; proporcionalidad para un juego gratuito sin datos sensibles). El `token` del enlace y
 * el `roomCode` NO van aquí: el servidor los toma del magic link que consume.
 */
export const completeProfileInput = z.object({
  nickname,
  consentTerms: z.literal(true, { errorMap: () => ({ message: "debes aceptar los términos" }) }),
});

export type RequestLinkInput = z.infer<typeof requestLinkInput>;
export type CompleteProfileInput = z.infer<typeof completeProfileInput>;
