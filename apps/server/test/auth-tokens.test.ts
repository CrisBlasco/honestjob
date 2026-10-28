import { describe, expect, it } from "vitest";
import {
  MAGIC_LINK_TTL_MS,
  SESSION_TTL_MS,
  generateToken,
  hashToken,
  isExpired,
} from "../src/auth/tokens";

describe("tokens", () => {
  it("generateToken produce tokens opacos y únicos (base64url)", () => {
    const a = generateToken();
    const b = generateToken();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^[A-Za-z0-9_-]+$/); // base64url, sin relleno
    expect(a.length).toBeGreaterThanOrEqual(42); // 32 bytes → ~43 chars
  });

  it("hashToken es determinista y distinto por token (SHA-256 hex)", async () => {
    const token = generateToken();
    const h1 = await hashToken(token);
    const h2 = await hashToken(token);
    expect(h1).toBe(h2);
    expect(h1).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashToken("otro")).not.toBe(h1);
  });

  it("isExpired compara contra `now`", () => {
    const now = 1_000_000;
    expect(isExpired(now, now - 1)).toBe(true);
    expect(isExpired(now, now + 1)).toBe(false);
  });

  it("las caducidades son las decididas (24 h / ~2 semanas)", () => {
    expect(MAGIC_LINK_TTL_MS).toBe(24 * 60 * 60 * 1000);
    expect(SESSION_TTL_MS).toBe(14 * 24 * 60 * 60 * 1000);
  });
});
