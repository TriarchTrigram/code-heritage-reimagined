import { describe, expect, it } from "vitest";
import { ADVANCED, FIGHTERS, FIGHTING_STYLE_NAMES, QUESTERS, fightingStyleOf } from "@/game/lib/fighters";
import { BOSSES } from "@/game/lib/bosses";
import { formsOf, FORMS, PERFECTED_FLAME } from "@/game/lib/forms";
import { newGame, nextForm, pursueAirCombo, step } from "@/game/lib/arena-engine";
import { formAppearance, FORM_INK, WHITE_INFERNO_BODY } from "@/game/lib/fighter-form-designs";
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
  it("assigns a named fighting style to every roster and Story boss fighter", () => {
    const fighters = [...FIGHTERS, ...QUESTERS, ...ADVANCED, ...Object.values(BOSSES)];
    expect(fighters.length).toBeGreaterThan(0);
    for (const fighter of fighters) {
      const style = fightingStyleOf(fighter);
      expect(FIGHTING_STYLE_NAMES[style]).toBeTruthy();
    }
  });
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
  it("never transforms from elapsed time or an opponent's form at full health", () => {
    const { g, f, target } = fight();
    g.t = 999; target.form = formsOf("cryo")[3] ?? null;
    expect(nextForm(f, g)).toBeNull();
    step(g, 1 / 60);
    expect(f.form).toBeNull();
  });
  it.each(FIGHTERS)("gives $name exactly five health-driven stages", (fighter) => {
    const g = newGame([fighter.id, "pyro"]);
    const f = g.fighters[0];
    if (!f) throw new Error("Missing fighter");
    const forms = formsOf(fighter.id);
    expect(forms.map((form) => form.at)).toEqual([.8, .6, .4, .2]);
    expect(nextForm(f, g)).toBeNull();
    for (const form of forms) {
      f.hp = f.maxHp * form.at + .01;
      expect(nextForm(f, g)).toBeNull();
      f.hp = f.maxHp * form.at;
      expect(nextForm(f, g)).toBe(form);
      f.form = form;
    }
    f.hp = 1;
    expect(nextForm(f, g)).toBeNull();
  });
  it("health escalation interrupts combat without requiring an independent decision", () => {
    const { g, f } = fight();
    g.t = 1; f.hp = f.maxHp * .8;
    f.onGround = false; f.comboT = .8;
    expect(nextForm(f, g)).toBe(FORMS.pyro);
    step(g, 1 / 60);
    expect(f.form).toBe(FORMS.pyro);
    expect(g.cut?.key).toBe(f.key);
  });
  it("takes all four forms in order even after a large hit, and never reverts after healing", () => {
    const { g, f } = fight();
    f.hp = f.maxHp * .1;
    for (const form of formsOf("pyro")) {
      expect(nextForm(f, g)).toBe(form);
      f.form = form;
    }
    f.hp = f.maxHp;
    expect(nextForm(f, g)).toBeNull();
    expect(f.form?.title).toBe("ETERNAL FLAME");
  });
  it.each(FIGHTERS)("gives $name a distinct design for each of its four forms", (fighter) => {
    const chain = formsOf(fighter.id);
    expect(new Set(chain.map((form) => JSON.stringify(form.look))).size).toBe(4);
    expect(new Set(chain.map((form) => form.body)).size).toBe(4);
    expect(chain.map((form) => form.look?.tier)).toEqual([1, 2, 3, 4]);
    expect(chain[1]?.regen).toBeGreaterThanOrEqual(1.2);
    expect(chain[2]?.dodge).toBeGreaterThanOrEqual(.12);
    expect(chain[3]?.guard).toBeLessThanOrEqual(.8);
    expect(new Set(chain.slice(1).flatMap((form) => form.moves.map((move) => move.id))).size).toBe(chain.slice(1).flatMap((form) => form.moves).length);
  });
  it("makes White Inferno white with black fallen-angel wings", () => {
    const form = formsOf("pyro")[2];
    expect(form?.title).toBe("WHITE INFERNO");
    expect(form?.body).toBe(WHITE_INFERNO_BODY);
    expect(form?.look?.wings).toBe(FORM_INK);
    expect(formAppearance("pyro", 3)?.look.wings).toBe(FORM_INK);
    expect(formAppearance("pyro", 2)?.look.wings).toBeUndefined();
  });
  it("triples main fighter health without changing Hollow", () => {
    const original = [100, 100, 95, 150, 90, 105, 90, 95, 110, 85, 110, 100, 100, 115, 95, 100, 100];
    expect(FIGHTERS.map((fighter) => fighter.hp)).toEqual(original.map((hp) => hp * 3));
    expect(HOLLOW.hp).toBe(2600);
    const { f } = fight();
    expect(f.hp).toBe(300);
    expect(f.maxHp).toBe(300);
  });
  it("preserves boss health-only phase progression", () => {
    const g = newGame([HOLLOW, "pyro"]);
    const f = g.fighters[0];
    if (!f) throw new Error("Missing Hollow");
    g.t = 200;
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