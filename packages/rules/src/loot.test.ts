import { describe, expect, it } from "vitest";
import { lootPerRound } from "./index";

describe("lootPerRound", () => {
  it("multiplica la pasta por jugador y noche por los jugadores vivos", () => {
    expect(lootPerRound(10_000, 8)).toBe(80_000);
  });

  it("es 0 si no queda nadie vivo", () => {
    expect(lootPerRound(10_000, 0)).toBe(0);
  });
});
