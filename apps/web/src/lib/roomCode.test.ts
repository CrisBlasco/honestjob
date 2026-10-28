import { describe, expect, it, vi } from "vitest";
import { ApiError } from "./api";
import {
  createRoomWithRetry,
  generateRoomCode,
  isValidRoomCode,
  normalizeRoomCode,
} from "./roomCode";

describe("generateRoomCode", () => {
  it("genera un codigo de 6 caracteres [A-Z0-9] por defecto", () => {
    for (let i = 0; i < 50; i++) {
      const code = generateRoomCode();
      expect(code).toHaveLength(6);
      expect(code).toMatch(/^[A-Z0-9]{6}$/);
    }
  });

  it("respeta la longitud pedida", () => {
    expect(generateRoomCode(4)).toHaveLength(4);
    expect(generateRoomCode(8)).toHaveLength(8);
  });

  it("evita caracteres ambiguos (0/O/1/I)", () => {
    for (let i = 0; i < 50; i++) {
      expect(generateRoomCode()).not.toMatch(/[01OI]/);
    }
  });
});

describe("normalizeRoomCode", () => {
  it("pasa a mayusculas y elimina espacios", () => {
    expect(normalizeRoomCode(" ab cd ")).toBe("ABCD");
    expect(normalizeRoomCode("x9z2")).toBe("X9Z2");
  });
});

describe("isValidRoomCode", () => {
  it("acepta 4-8 caracteres en mayusculas/digitos", () => {
    expect(isValidRoomCode("ABCD")).toBe(true);
    expect(isValidRoomCode("AB9Z4Q")).toBe(true);
    expect(isValidRoomCode("ABCDEFGH")).toBe(true);
  });

  it("rechaza formatos invalidos", () => {
    expect(isValidRoomCode("ABC")).toBe(false); // corto
    expect(isValidRoomCode("ABCDEFGHI")).toBe(false); // largo
    expect(isValidRoomCode("abcd")).toBe(false); // minusculas
    expect(isValidRoomCode("AB-CD")).toBe(false); // simbolo
  });
});

describe("createRoomWithRetry", () => {
  it("devuelve el codigo a la primera cuando no hay colision", async () => {
    const createFn = vi.fn().mockResolvedValue(undefined);
    const code = await createRoomWithRetry(createFn);
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
    expect(createFn).toHaveBeenCalledTimes(1);
  });

  it("reintenta con otro codigo ante 409 (sala ya existe)", async () => {
    const createFn = vi
      .fn()
      .mockRejectedValueOnce(new ApiError("la sala ya existe", 409))
      .mockRejectedValueOnce(new ApiError("la sala ya existe", 409))
      .mockResolvedValueOnce(undefined);
    const code = await createRoomWithRetry(createFn);
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
    expect(createFn).toHaveBeenCalledTimes(3);
  });

  it("no reintenta ante un error que no sea 409 y lo propaga", async () => {
    const createFn = vi.fn().mockRejectedValue(new ApiError("no autenticado", 401));
    await expect(createRoomWithRetry(createFn)).rejects.toThrow("no autenticado");
    expect(createFn).toHaveBeenCalledTimes(1);
  });

  it("se rinde tras agotar los intentos y lanza el ultimo 409", async () => {
    const createFn = vi.fn().mockRejectedValue(new ApiError("la sala ya existe", 409));
    await expect(createRoomWithRetry(createFn, 3)).rejects.toBeInstanceOf(ApiError);
    expect(createFn).toHaveBeenCalledTimes(3);
  });
});
