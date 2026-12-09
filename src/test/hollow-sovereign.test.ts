import { afterEach, describe, expect, it } from "vitest";
import { HOLLOW, HOLLOW_PHASES, HOLLOW_ROSTER_ID, saysHollow } from "@/game/lib/hollow-sovereign";
import { defOf, rosterIdOf } from "@/game/lib/fighters";
import { newGame, step } from "@/game/lib/arena-engine";
import { HOLLOW_SAVE_KEY, unlockHollow, recordHollowVictory } from "@/game/lib/aegis-unlock";
import { applySave, collectSave } from "@/game/lib/progress-code";

afterEach(() => localStorage.clear());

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
    const game = newGame([HOLLOW, "pyro"]);
    expect(game.fighters[0]?.hp).toBe(2600);
    expect(game.fighters[0]?.maxHp).toBe(2600);
  });

  it("resolves Hollow's roster identity without replacing him with Umbra or Pyro", () => {
    expect(rosterIdOf(HOLLOW)).toBe(HOLLOW_ROSTER_ID);
    expect(defOf(HOLLOW_ROSTER_ID)).toBe(HOLLOW);
  });

  it("accepts Hollow as the secret name but not the existing Hollow King", () => {
    expect(saysHollow("Hollow")).toBe(true);
    expect(saysHollow(" HOLLOW ")).toBe(true);
    expect(saysHollow("Hollow King")).toBe(false);
    expect(saysHollow("Lucky")).toBe(false);
  });

  it("keeps the name unlock when progress is saved and restored", () => {
    expect(unlockHollow()).toBe(true);
    expect(unlockHollow()).toBe(false);
    const save = collectSave();
    expect(save[HOLLOW_SAVE_KEY]).toBe("1");
    localStorage.clear();
    applySave(save);
    expect(localStorage.getItem(HOLLOW_SAVE_KEY)).toBe("1");
  });

  it("does not award a permanent victory unlock for losing or developer battles", () => {
    expect(recordHollowVictory(1, false)).toBe(false);
    expect(recordHollowVictory(0, true)).toBe(false);
    expect(localStorage.getItem(HOLLOW_SAVE_KEY)).toBeNull();
    expect(recordHollowVictory(0, false)).toBe(true);
  });

  it("transforms through all three registered phases while retaining 75 techniques", () => {
    const game = newGame([HOLLOW, "pyro"]);
    const fighter = game.fighters[0];
    if (!fighter) throw new Error("Missing Hollow");
    game.intro = null;
    for (const phase of HOLLOW_PHASES) {
      game.cut = null;
      game.hitstop = 0;
      fighter.hp = fighter.maxHp * phase.at - 1;
      step(game, 1 / 60);
      expect(fighter.form).toBe(phase);
      expect(fighter.def.moves).toHaveLength(75);
      expect(Number.isFinite(fighter.x)).toBe(true);
    }
  });
});