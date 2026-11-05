// El CODIGO DE SALA lo elige el cliente (el DO se direcciona por idFromName(code)).
// Formato valido del contrato (`roomCode`): ^[A-Z0-9]{4,8}$. Generamos 6 caracteres.
// Ante colision (el Worker responde 409 "la sala ya existe") se regenera y reintenta.

import { roomCode as roomCodeSchema } from "@repo/contract";
import { ApiError } from "./api";
import { t } from "./i18n";

// Sin caracteres ambiguos (0/O, 1/I) para que sea facil de dictar.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 6;

/** Genera un codigo aleatorio [A-Z0-9]{6} usando crypto cuando esta disponible. */
export function generateRoomCode(length = CODE_LENGTH): string {
  let code = "";
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj?.getRandomValues) {
    const values = new Uint32Array(length);
    cryptoObj.getRandomValues(values);
    for (let i = 0; i < length; i++) {
      code += ALPHABET[(values[i] ?? 0) % ALPHABET.length];
    }
  } else {
    for (let i = 0; i < length; i++) {
      code += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
  }
  return code;
}

/** Normaliza lo que teclea el usuario: mayusculas y sin espacios. */
export function normalizeRoomCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}

/** Valida el formato con el schema del contrato (unica fuente de validacion). */
export function isValidRoomCode(code: string): boolean {
  return roomCodeSchema.safeParse(code).success;
}

const MAX_CREATE_ATTEMPTS = 5;

/**
 * Crea una sala generando codigos hasta evitar la colision (409). Devuelve el codigo que cuajo.
 * `createFn` es inyectable para test; en runtime se le pasa `api.createRoom(code, config)`.
 */
export async function createRoomWithRetry(
  createFn: (code: string) => Promise<unknown>,
  attempts = MAX_CREATE_ATTEMPTS,
): Promise<string> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    const code = generateRoomCode();
    try {
      await createFn(code);
      return code;
    } catch (err) {
      // Solo reintentamos ante colision de codigo (409); cualquier otro error se propaga.
      if (err instanceof ApiError && err.status === 409) {
        lastError = err;
        continue;
      }
      throw err;
    }
  }
  throw lastError ?? new ApiError(t("ui.error.salaNoCreada"), 409);
}
