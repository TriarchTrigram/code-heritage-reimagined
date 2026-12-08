import { afterEach, describe, expect, it, vi } from "vitest";
import { newGame, react } from "@/game/lib/arena-engine";
import { LUCKY } from "@/game/lib/lucky";

afterEach(() => vi.restoreAllMocks());

function duel(boosted: boolean) {
  const g = newGame([LUCKY, "pyro"]);
  const f = g.fighters[0];
  const enemy = g.fighters[1];
  if (!f || !enemy) throw new Error("Missing duel fighters");
  if (!boosted) f.def = { ...f.def, id: "pyro" };
  f.x = 400;
  enemy.x = 700;
  f.dashCd = 0;
  f.aggro = 1;
  return { g, f, enemy };
}

describe("Lucky combat adjustments", () => {
  it("starts a fight with 2600 current and maximum health", () => {
    const { f } = duel(true);
    expect(f.hp).toBe(2600);
    expect(f.maxHp).toBe(2600);
  });

  it("reads a melee windup earlier than an unboosted fighter", () => {
    for (const boosted of [false, true]) {
      const { g, f, enemy } = duel(boosted);
      const move = enemy.def.moves.find((m) => m.kind === "melee");
      if (!move) throw new Error("Missing melee move");
      const reach = move.range * (move.range < 200 ? enemy.scale : 1);
      enemy.x = f.x + reach + 55 * f.scale;
      enemy.facing = -1;
      enemy.act = { id: 123, move, power: enemy.def.id, t: 0, fired: false, target: f.key, hits: [], label: move.name, landed: false };
      vi.spyOn(Math, "random").mockReturnValue(0.8);
      expect(react(g, f, enemy, 1 / 60)).toBe(boosted);
      expect(f.guardT > 0).toBe(boosted);
      vi.restoreAllMocks();
    }
  });

  it.each([
    { name: "shooting down distant shots", distance: 300, roll: 0.07 },
    { name: "dodging close shots", distance: 100, roll: 0.2 },
  ])("reacts faster when $name without boosting other fighters", ({ distance, roll }) => {
    for (const boosted of [false, true]) {
      const { g, f, enemy } = duel(boosted);
      const move = enemy.def.moves.find((m) => m.kind === "projectile");
      if (!move) throw new Error("Missing projectile move");
      f.cds = Object.fromEntries(f.def.moves.map((m) => [m.id, 0]));
      g.projectiles.push({ x: f.x + distance, y: f.y - 50, vx: -500, vy: 0, r: 10, grav: 0, rot: 0, owner: enemy.key, power: enemy.def.id, move, life: 2, hits: [], shape: "orb" });
      vi.spyOn(Math, "random").mockReturnValue(roll);
      expect(react(g, f, enemy, 1 / 60)).toBe(boosted);
      expect(distance === 300 ? f.act !== null : f.dashT > 0).toBe(boosted);
      vi.restoreAllMocks();
    }
  });

  it("escapes ground eruptions faster without boosting other fighters", () => {
    for (const boosted of [false, true]) {
      const { g, f, enemy } = duel(boosted);
      const move = LUCKY.moves.find((m) => m.kind === "eruption");
      if (!move) throw new Error("Missing eruption move");
      g.eruptions.push({ owner: enemy.key, power: enemy.def.id, move, x: f.x, t: 0, fired: false });
      vi.spyOn(Math, "random").mockReturnValue(0.25);
      expect(react(g, f, enemy, 1 / 60)).toBe(boosted);
      expect(f.dashT > 0).toBe(boosted);
      vi.restoreAllMocks();
    }
  });
});