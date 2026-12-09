import { describe, expect, it } from "vitest";
import { HOLLOW, HOLLOW_PHASES } from "@/game/lib/hollow-sovereign";

describe("Hollow phase definitions", () => {
  it.each(HOLLOW_PHASES)("provides usable combat values for phase $step", (phase) => {
    for (const value of [phase.dmg, phase.kb, phase.cd, phase.speed, phase.act]) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThan(0);
    }
    expect(Array.isArray(phase.moves)).toBe(true);
  });

  it("preserves Hollow's 75 techniques throughout every phase", () => {
    expect(HOLLOW.moves).toHaveLength(75);
    for (const phase of HOLLOW_PHASES) {
      const moves = phase.replace ? phase.moves : [...HOLLOW.moves, ...phase.moves];
      expect(moves).toHaveLength(75);
      expect(new Set(moves.map((move) => move.id)).size).toBe(75);
    }
  });

  it("preserves Hollow's 2600 health", () => {
    expect(HOLLOW.hp).toBe(2600);
  });
});