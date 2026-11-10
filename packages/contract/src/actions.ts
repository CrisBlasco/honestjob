// Acciones que el CLIENTE propone al servidor. El Durable Object es la única autoridad:
// valida SIEMPRE (fase correcta, jugador vivo, rol permitido) antes de aplicar (Convenciones §3/§6).
// Los esquemas zod se comparten entre front y worker: una sola fuente de validación.

import { z } from "zod";

/** Código de sala: 4-8 caracteres en mayúsculas/dígitos. */
export const roomCode = z.string().regex(/^[A-Z0-9]{4,8}$/, "código de sala inválido");

const playerId = z.string().min(1);

/** Presets de duración de fase (minutos). Ver `Decisiones.md §1` ("Presets de duración de fase · v2"). */
export const PHASE_DURATION_PRESETS = [5, 10, 15, 60, 240, 480] as const;

/**
 * Preset EXTRA solo-DEV (feedback de testeo DEV-01): ventana de 2 minutos para probar las fases rápido.
 * NUNCA en producción: la UI solo lo ofrece en entorno dev (`import.meta.env.DEV` o `/auth/config.dev`)
 * y el servidor solo lo acepta cuando no hay `RESEND_API_KEY` (misma señal de dev que los bots/sala de 4).
 */
export const DEV_PHASE_DURATION_PRESET = 2;

export const reconMinigame = z.enum(["mixed", "trivia", "codeLock", "getaway"]);

export const roomConfigPatch = z
  .object({
    phaseDurationMinutes: z
      .number()
      .refine((m) => (PHASE_DURATION_PRESETS as readonly number[]).includes(m), {
        message: "duración de fase no permitida",
      }),
    lookoutEnabled: z.boolean(),
    reconMinigame,
  })
  .partial();

export const chatChannel = z.enum(["general", "conclave"]);

// --- Acciones (unión discriminada por `type`) ---

export const clientAction = z.discriminatedUnion("type", [
  // LOBBY
  z.object({ type: z.literal("joinRoom"), code: roomCode }),
  z.object({ type: z.literal("updateConfig"), config: roomConfigPatch }), // host
  z.object({ type: z.literal("startGame") }), // host

  // NIGHT · paso `recon`
  z.object({
    type: z.literal("submitRecon"),
    answers: z
      .array(z.object({ questionId: z.string().min(1), optionIndex: z.number().int().min(0) }))
      .min(1),
  }),
  // La Combinación (recon alternativo): abrir el teclado (arranca el reloj del servidor), un intento por
  // acción, y cerrar al agotarse el tiempo.
  z.object({ type: z.literal("startCodeLock") }),
  z.object({
    type: z.literal("submitCodeLockGuess"),
    guess: z.array(z.number().int().min(0)).min(1),
  }),
  z.object({ type: z.literal("finishCodeLock") }),
  // La Huida (recon alternativo): arrancar (fija el reloj del servidor) y entregar los toques al terminar.
  // El servidor re-simula la carrera con ellos; el cliente nunca manda el resultado.
  z.object({ type: z.literal("startGetaway") }),
  z.object({
    type: z.literal("finishGetaway"),
    inputs: z
      .array(
        z.object({
          t: z.number().finite().min(0),
          dir: z.union([z.literal(-1), z.literal(1)]),
        }),
      )
      .max(1000),
  }),
  z.object({ type: z.literal("chooseWatchTarget"), targetPlayerId: playerId }), // Vigía

  // NIGHT · paso `vault`
  z.object({ type: z.literal("setCut"), amount: z.number().min(0) }), // buitre: su dial de tajada

  // NIGHT · paso `conclave`
  z.object({ type: z.literal("proposeTipOff"), targetPlayerId: playerId }),
  z.object({ type: z.literal("offerRecruitment"), targetPlayerId: playerId }), // 1 buitre
  z.object({ type: z.literal("respondRecruitment"), accept: z.boolean() }), // objetivo

  // DAY · paso `amanecer`
  z.object({ type: z.literal("acknowledgeDawn") }),

  // DAY · paso `reckoning` (el voto se puede CAMBIAR hasta que cierra la ventana del día)
  z.object({ type: z.literal("castVote"), targetPlayerId: playerId }),

  // Transversal
  z.object({ type: z.literal("sendChat"), channel: chatChannel, text: z.string().min(1).max(500) }),
]);

export type ClientAction = z.infer<typeof clientAction>;
export type RoomConfigPatch = z.infer<typeof roomConfigPatch>;
export type ChatChannel = z.infer<typeof chatChannel>;
