import { describe, expect, it } from "vitest";
import { ADVANCED, FIGHTERS, QUESTERS } from "@/game/lib/fighters";
import { formsOf, FORMS, PERFECTED_FLAME } from "@/game/lib/forms";
import { newGame, nextForm, pursueAirCombo, step } from "@/game/lib/arena-engine";
import { HOLLOW, HOLLOW_PHASES } from "@/game/lib/hollow-sovereign";

function fight() {
  const g = newGame(["pyro", "cryo"]);
  const f = g.fighters[0], target = g.fighters[1];
  if (!f || !target) throw new Error("Missing fighters");
  g.intro = null;
  g.t = 12;
  f.x = 200; target.x = 600;
  for (const m of f.def.moves) f.cds[m.id] = 0;
  return { g, f, target };
}

describe("Main fighter transformations", () => {
  it("adds exactly two forms to Pyro while preserving his first two", () => {
    expect(formsOf("pyro")).toHaveLength(4);
    expect(formsOf("pyro").slice(0, 2)).toEqual([FORMS.pyro, PERFECTED_FLAME]);
  });
  it.each(FIGHTERS.filter((f) => f.id !== "pyro"))("adds three forms to $name", (fighter) => {
    const chain = formsOf(fighter.id);
    expect(chain).toHaveLength(4);
    expect(chain[0]).toBe(FORMS[fighter.id]);
    expect(new Set(chain.map((f) => f.title)).size).toBe(4);
    expect(chain.slice(1).every((f) => f.moves.some((m) => m.kind === "melee" && (m.lift ?? 0) <= -600))).toBe(true);
  });
  it("can transform at full health after reading a prolonged fight", () => {
    const { g, f } = fight();
    expect(nextForm(f, g)).toBe(FORMS.pyro);
    step(g, 1 / 60);
    expect(f.form).toBe(FORMS.pyro);
    expect(g.cut?.key).toBe(f.key);
  });
  it("learns from sustained pressure before the health threshold", () => {
    const { g, f } = fight();
    g.t = 9;
    expect(nextForm(f, g)).toBeNull();
    f.battlePressure = 3;
    expect(nextForm(f, g)).toBe(FORMS.pyro);
  });
  it("does not use low health to trigger a transformation", () => {
    const { g, f } = fight();
    g.t = 9;
    for (const hp of [100, 34, 17, 1]) {
      f.hp = hp;
      expect(nextForm(f, g)).toBeNull();
    }
  });
  it("does not override a tactical threat because health is critical", () => {
    const { g, f, target } = fight();
    const move = target.def.moves[0];
    if (!move) throw new Error("Missing enemy move");
    target.act = { id: 1000, move, power: target.def.id, t: 0, fired: false, target: f.key, hits: [], label: move.name, landed: false };
    f.hp = 1;
    expect(nextForm(f, g)).toBeNull();
    target.act = null;
    expect(nextForm(f, g)).toBe(FORMS.pyro);
  });
  it.each([...FIGHTERS, ...QUESTERS, ...ADVANCED])("lets $name reach every form at full health", (def) => {
    const g = newGame([def, "pyro"]);
    const f = g.fighters[0], target = g.fighters[1];
    if (!f || !target) throw new Error("Missing fighters");
    f.x = 200; target.x = 600;
    for (const [i, form] of formsOf(def.id).entries()) {
      g.t = 12 + i * 12;
      f.hp = f.maxHp;
      expect(nextForm(f, g)).toBe(form);
      f.form = form; f.formChangedAt = g.t;
    }
  });
  it("does not interrupt its own air combo to transform", () => {
    const { g, f } = fight();
    f.comboT = 0.8;
    expect(nextForm(f, g)).toBeNull();
    f.comboT = 0; f.onGround = false;
    expect(nextForm(f, g)).toBeNull();
  });
  it("waits between transformations and progresses in order", () => {
    const { g, f } = fight();
    for (const [i, form] of formsOf("pyro").entries()) {
      g.t = 12 + i * 12;
      expect(nextForm(f, g)).toBe(form);
      f.form = form; f.formChangedAt = g.t;
      expect(nextForm(f, g)).toBeNull();
    }
    g.t = 80;
    expect(nextForm(f, g)).toBeNull();
  });
  it("preserves boss health-only phase progression", () => {
    const g = newGame([HOLLOW, "pyro"]);
    const f = g.fighters[0];
    if (!f) throw new Error("Missing Hollow");
    g.t = 200; f.battlePressure = 100;
    expect(nextForm(f, g)).toBeNull();
    for (const phase of HOLLOW_PHASES) {
      f.hp = f.maxHp * phase.at - 1;
      expect(nextForm(f, g)).toBe(phase);
      f.form = phase;
    }
  });
});

describe("Autonomous aerial pursuit", () => {
  it("lands an aerial strike and keeps both fighters up for the next hit", () => {
    const { g, f, target } = fight();
    g.player = target.key;
    g.t = 2;
    f.onGround = false; target.onGround = false;
    f.y = 360; target.y = 360; target.x = f.x + 35;
    target.iframeT = 0; target.guardT = 0;
    const move = f.def.moves.find((m) => m.kind === "melee");
    if (!move) throw new Error("Missing melee strike");
    f.facing = 1;
    f.act = { id: 999, move, power: f.def.id, t: move.wind, fired: false, target: target.key, hits: [], label: move.name, landed: false };
    const hp = target.hp;
    step(g, 1 / 60);
    expect(target.hp).toBeLessThan(hp);
    expect(f.airHits).toBe(1);
    expect(f.comboT).toBeGreaterThan(0);
    expect(target.vy).toBeLessThan(0);
    expect(f.vy).toBeLessThan(0);
  });
  it("jumps after an airborne opponent with a ready strike", () => {
    const { g, f, target } = fight();
    target.x = f.x + 100; target.onGround = false; target.y = f.y - 100;
    expect(pursueAirCombo(g, f, target)).toBe(true);
    expect(f.onGround).toBe(false);
    expect(f.vy).toBeLessThan(0);
    expect(f.comboT).toBe(0.9);
  });
  it("air dashes toward the opponent without allowing a second dash", () => {
    const { g, f, target } = fight();
    f.onGround = false; target.onGround = false;
    target.x = f.x + 140; target.y = f.y; f.dashCd = 0;
    expect(pursueAirCombo(g, f, target)).toBe(true);
    expect(f.airDashed).toBe(true);
    expect(f.dashDir).toBe(1);
    f.dashT = 0; f.dashCd = 0;
    expect(pursueAirCombo(g, f, target)).toBe(false);
  });
});