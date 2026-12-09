// A separate god boss: the original Story Hollow King remains unchanged.
import type { BossAct, BossRig } from "./boss-designs";
import type { FighterDef, Move } from "./fighters";
import type { Form } from "./forms";
import { designLook } from "./move-looks";

const INK = "hsl(160 24% 8%)";
const GOO = "hsl(164 68% 38%)";
const LIGHT = "hsl(158 82% 77%)";
const BONE = "hsl(45 20% 90%)";
const move = (name: string, kind: Move["kind"], extra: Partial<Move> = {}): Move => ({
  id: `hollow-sovereign-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  name, kind, anim: "cast", range: 760, cd: 3.5, dmg: 14, wind: 0.2, act: 0.2, rec: 0.2, ...extra,
});
const cut = (name: string, extra: Partial<Move> = {}) => move(name, "melee", { anim: "spin", range: 185, cd: 1.4, dmg: 19, kb: 380, ...extra });
const blade = (name: string, extra: Partial<Move> = {}) => move(name, "projectile", { shape: "blade", speed: 860, size: 17, pierce: true, ...extra });
const pool = (name: string, extra: Partial<Move> = {}) => move(name, "zone", { anim: "slam", range: 640, radius: 210, dur: 4, cd: 8, dmg: 5, status: "slow", statusDur: 0.7, ...extra });
const tunnel = (name: string, extra: Partial<Move> = {}) => move(name, "blink", { anim: "uppercut", range: 900, minRange: 70, cd: 2.8, dmg: 17, lift: -400, ...extra });

export const HOLLOW_SCYTHE: Move[] = [
  cut("The Reaping Harvest", { dmg: 24, cd: 2, lift: -240 }),
  cut("Crescent Reap"), cut("Gravehook", { anim: "uppercut", lift: -620 }),
  cut("Sovereign's Cleave", { anim: "slam", dmg: 23, kb: 500 }),
  cut("Harvest Thrust", { anim: "thrust", range: 195 }),
  cut("Reaper's Reversal", { status: "stun", statusDur: 0.25 }),
  cut("Black Sickle", { cd: 1, dmg: 16 }), cut("Severing Arc", { kb: 600 }),
  cut("Soul Furrow", { anim: "slam", lift: -350 }),
  cut("Empty Crown Cut", { crit: 0.2 }),
  blade("Flying Harvest", { shape: "disc", size: 28, dmg: 20 }),
  blade("Twin Reaping Moons", { shape: "disc", count: 2, spread: 0.18, dmg: 12 }),
  blade("Scythe Shards", { count: 5, spread: 0.6, dmg: 8 }),
  move("Reaping Horizon", "beam", { anim: "thrust", range: 1040, dmg: 23, kb: 400, cd: 4.5 }),
  move("Harvest Wheel", "burst", { anim: "spin", range: 280, radius: 280, dmg: 19, kb: 500, cd: 5 }),
  move("Reaper's Advance", "dash", { anim: "lunge", range: 700, dist: 680, dmg: 21, kb: 450 }),
  tunnel("Behind the Harvest", { anim: "spin", dmg: 21 }),
  move("Scythefall", "rain", { anim: "raise", radius: 300, count: 8, shape: "blade", dmg: 10, cd: 5.8 }),
  move("Harvest Pillars", "eruption", { anim: "slam", radius: 65, count: 5, lift: -700, cd: 5.5 }),
  move("Hook of the Hollow", "pull", { minRange: 100, range: 940, status: "stun", statusDur: 0.35 }),
  move("Graveyard Spiral", "burst", { anim: "spin", range: 330, radius: 330, dmg: 22, kb: 650, cd: 6.5 }),
  blade("Endless Crescent", { shape: "disc", size: 35, speed: 540, dmg: 23, cd: 5 }),
  move("Reaping Tempest", "rain", { radius: 360, count: 14, shape: "blade", dmg: 7, cd: 7 }),
  tunnel("Execution at Dusk", { dmg: 26, cd: 5, status: "stun", statusDur: 0.3 }),
  move("Final Harvest", "burst", { anim: "raise", range: 2000, radius: 2000, world: true, dmg: 27, kb: 560, lift: -460, cd: 17, wind: 0.65 }),
];

export const HOLLOW_GOO: Move[] = [
  move("Hollow Goo", "projectile", { shape: "orb", speed: 620, size: 24, status: "slow", statusDur: 1.2 }),
  move("Goo Volley", "projectile", { shape: "orb", speed: 740, count: 5, spread: 0.7, dmg: 7 }),
  pool("Living Mire"), pool("Grasping Marsh", { pullIn: 280 }),
  pool("Hollow Prison", { radius: 180, status: "freeze", statusDur: 0.35 }),
  blade("Liquid Blades", { count: 4, spread: 0.35, dmg: 10 }),
  blade("Goo Spear", { size: 26, dmg: 22, speed: 1100 }),
  blade("Sovereign's Daggers", { count: 7, spread: 0.75, dmg: 7 }),
  blade("Mire Halberd", { size: 30, dmg: 24, cd: 4.5 }),
  move("Goo Hammer", "melee", { anim: "slam", range: 175, dmg: 26, kb: 600, lift: -300, cd: 2 }),
  move("Hollow Claws", "melee", { anim: "jab", range: 155, dmg: 17, cd: 1 }),
  move("Liquid Lance", "beam", { anim: "thrust", range: 1000, dmg: 21, status: "slow", statusDur: 0.8 }),
  move("Mire Tentacles", "pull", { minRange: 90, range: 920, status: "stun", statusDur: 0.45 }),
  move("Goo Serpent", "projectile", { shape: "wave", ground: true, speed: 560, size: 32, pierce: true, kb: 380 }),
  move("Construct Swarm", "rain", { count: 12, radius: 330, shape: "blade", dmg: 8, cd: 6 }),
  move("Obsidian Spires", "eruption", { count: 6, radius: 58, lift: -680, cd: 6 }),
  move("Hollow Bloom", "eruption", { count: 1, radius: 150, dmg: 25, lift: -820, cd: 7 }),
  pool("Goo Bastion", { erase: true, radius: 250 }),
  pool("Living Labyrinth", { radius: 310, pullIn: 180, dur: 5, cd: 9 }),
  move("Mire Detonation", "burst", { anim: "slam", range: 300, radius: 300, dmg: 20, kb: 500, status: "slow", statusDur: 1, cd: 6 }),
  move("Liquid Renewal", "heal", { range: 2000, dmg: 0, heal: 85, below: 0.55, cd: 20, wind: 0.5 }),
  blade("Blade Cathedral", { count: 9, spread: 1, dmg: 7, cd: 5 }),
  pool("Drowning Dominion", { radius: 360, pullIn: 350, dmg: 7, cd: 10 }),
  move("Goo Monolith", "eruption", { radius: 170, count: 1, dmg: 27, lift: -900, cd: 8 }),
  move("Hollow Ocean", "burst", { anim: "raise", range: 2000, radius: 2000, world: true, dmg: 23, status: "slow", statusDur: 2, kb: 420, cd: 17, wind: 0.65 }),
];

export const HOLLOW_DEPTHS: Move[] = [
  tunnel("Ground Passage"), tunnel("Mire Dive", { status: "slow", statusDur: 0.8 }),
  tunnel("Buried Reaping", { anim: "spin", dmg: 22 }),
  tunnel("Hollow Step", { anim: "jab", cd: 2.2 }),
  tunnel("Empty-Space Shift", { range: 1050, kb: 400 }),
  tunnel("Underworld Crossing", { lift: -700, cd: 4 }),
  tunnel("Subterranean Ambush", { status: "stun", statusDur: 0.4 }),
  tunnel("Grave Exit", { dmg: 23, lift: -550 }),
  tunnel("Liquid Reflection", { anim: "kick", kb: 500 }),
  tunnel("Sovereign's Arrival", { range: 1100, dmg: 25, cd: 5 }),
  move("Underground Surge", "dash", { anim: "lunge", range: 820, dist: 800, dmg: 20, status: "slow", statusDur: 0.7 }),
  move("Mire Slipstream", "dash", { anim: "lunge", range: 650, dist: 630, dmg: 17, cd: 2.6 }),
  move("Buried Blade Trail", "projectile", { shape: "wave", ground: true, size: 28, speed: 880, pierce: true, dmg: 18 }),
  move("Grave Gate", "eruption", { count: 3, radius: 90, lift: -740, dmg: 17, cd: 5.5 }),
  move("Below All Things", "pull", { range: 1050, minRange: 90, dmg: 18, status: "freeze", statusDur: 0.4, cd: 5 }),
  pool("Passage of No Return", { pullIn: 400, radius: 270, dmg: 7, cd: 9 }),
  move("Reaping from Beneath", "eruption", { shape: "blade", count: 7, radius: 60, lift: -680, cd: 6 }),
  move("Hollow Fault", "eruption", { count: 1, radius: 160, dmg: 26, lift: -900, cd: 7.5 }),
  blade("Rift Daggers", { count: 6, spread: 0.5, speed: 1100, dmg: 9 }),
  move("Harvest Beyond Sight", "beam", { range: 1100, anim: "thrust", dmg: 25, act: 0.45, cd: 5 }),
  move("Depths Unbound", "burst", { anim: "spin", radius: 350, range: 350, dmg: 22, kb: 650, cd: 6.5 }),
  move("Sunken Armory", "rain", { count: 16, radius: 380, shape: "blade", dmg: 7, cd: 7 }),
  pool("The Empty Throne", { erase: true, radius: 340, status: "blind", statusDur: 0.6, dmg: 7, cd: 10 }),
  tunnel("The Sovereign Reaps", { anim: "spin", dmg: 29, cd: 7, status: "stun", statusDur: 0.5 }),
  move("The Hollow Sovereignty", "burst", { anim: "raise", range: 2000, radius: 2000, world: true, dmg: 28, kb: 600, lift: -500, status: "stun", statusDur: 0.6, cd: 18, wind: 0.7 }),
];

export const HOLLOW_ALL_MOVES = [...HOLLOW_SCYTHE, ...HOLLOW_GOO, ...HOLLOW_DEPTHS];
export const HOLLOW_ROSTER_ID = "secret:hollow-sovereign";
export const saysHollow = (typed: string): boolean => typed.toLowerCase().replace(/[^a-z]/g, "") === "hollow";
export const HOLLOW: FighterDef = {
  id: "umbra", boss: "hollowsovereign", name: "Hollow", power: "The Hollow Sovereign", role: "attacker",
  ability: "Wields the scythe The Reaping Harvest and living Hollow Goo. Seventy-five techniques: scythe harvests, liquid blades and constructs, underground passages and teleportation.",
  color: GOO, body: INK, outline: BONE, glow: LIGHT, hp: 2600, speed: 155, moves: HOLLOW_ALL_MOVES,
};
export const HOLLOW_PHASES: Form[] = [
  { kind: "phase", power: "umbra", step: 2, title: "LIVING MIRE", blurb: "Hollow Goo climbs the scythe. The ground becomes a living weapon.", at: 0.75, body: INK, a: GOO, b: LIGHT, glow: LIGHT, dmg: 1.1, kb: 1, cd: 0.85, speed: 1.1, act: 1, moves: [] },
  { kind: "phase", power: "umbra", step: 3, title: "THE SUNKEN ARMORY", blurb: "Liquid blades rise from the depths around the Sovereign.", at: 0.5, body: INK, a: LIGHT, b: BONE, glow: LIGHT, dmg: 1.2, kb: 1, cd: 0.72, speed: 1.18, act: 1, dodge: 0.12, moves: [] },
  { kind: "phase", power: "umbra", step: 4, title: "REAPING SOVEREIGNTY", blurb: "The Reaping Harvest awakens. There is nowhere beyond Hollow's reach.", at: 0.25, body: INK, a: BONE, b: GOO, glow: LIGHT, dmg: 1.34, kb: 1, cd: 0.62, speed: 1.28, act: 1.3, moves: [] },
];

for (const m of HOLLOW_ALL_MOVES) {
  designLook(m.id, GOO, m.kind === "melee" || m.shape === "blade" ? BONE : LIGHT, "shard", {
    kind: m.kind, glyph: "crescent", trail: "ribbon", motion: "wobble", burst: "fountain",
  });
}

export function drawHollowSovereign(ctx: CanvasRenderingContext2D, layer: "back" | "front", p: BossRig, s: number, face: number, t: number, alive: boolean, phase = 1, act?: BossAct) {
  ctx.save();
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (layer === "back") {
    ctx.fillStyle = INK; ctx.strokeStyle = GOO; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(p.neck.x - 10 * s, p.neck.y);
    ctx.bezierCurveTo(p.neck.x - face * 45 * s, p.neck.y + 30 * s, p.hip.x - face * 55 * s, p.hip.y + 35 * s, p.hip.x - 32 * s, p.fF.y);
    for (let i = 0; i <= 6; i++) ctx.lineTo(p.hip.x + (i - 3) * 12 * s, p.fF.y - (i % 2 ? 4 : 14 + Math.sin(t * 3 + i) * 5) * s);
    ctx.lineTo(p.neck.x + 10 * s, p.neck.y); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (alive) {
      ctx.globalAlpha = 0.6; ctx.fillStyle = GOO;
      ctx.beginPath(); ctx.ellipse(p.hip.x, Math.max(p.fF.y, p.fB.y) + 2 * s, (38 + phase * 4) * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < phase + 2; i++) {
        const x = p.hip.x + Math.sin(t + i * 2) * 48 * s;
        ctx.beginPath(); ctx.moveTo(x - 6 * s, p.fF.y); ctx.quadraticCurveTo(x + 8 * s, p.fF.y - (25 + phase * 9) * s, x + 2 * s, p.fF.y - (40 + phase * 10) * s); ctx.lineTo(x + 7 * s, p.fF.y); ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = INK; ctx.strokeStyle = BONE; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(p.head.x, p.head.y - 20 * s); ctx.quadraticCurveTo(p.head.x + 20 * s, p.head.y - 9 * s, p.neck.x + 13 * s, p.neck.y + 5 * s); ctx.lineTo(p.neck.x - 13 * s, p.neck.y + 5 * s); ctx.quadraticCurveTo(p.head.x - 20 * s, p.head.y - 9 * s, p.head.x, p.head.y - 20 * s); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = LIGHT; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.moveTo(p.head.x - 6 * s, p.head.y - 2 * s); ctx.lineTo(p.head.x - 2 * s, p.head.y); ctx.moveTo(p.head.x + 2 * s, p.head.y); ctx.lineTo(p.head.x + 6 * s, p.head.y - 2 * s); ctx.stroke();
    ctx.translate(p.hF.x, p.hF.y); ctx.scale(face, 1);
    const swing = act?.kind === "melee" ? (act.phase === "wind" ? -act.u * 1.1 : act.phase === "strike" ? -1.1 + act.u * 2.4 : 1.3 * (1 - act.u)) : Math.sin(t * 1.5) * 0.05;
    ctx.rotate(-0.25 + swing);
    ctx.strokeStyle = BONE; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 48 * s); ctx.lineTo(0, -68 * s); ctx.stroke();
    ctx.fillStyle = GOO; ctx.strokeStyle = LIGHT; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(0, -68 * s); ctx.bezierCurveTo(22 * s, -92 * s, 66 * s, -76 * s, 70 * s, -32 * s); ctx.bezierCurveTo(50 * s, -61 * s, 24 * s, -58 * s, 0, -58 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = GOO; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-2 * s, 28 * s); ctx.bezierCurveTo(10 * s, 10 * s, -8 * s, -10 * s, 2 * s, -45 * s); ctx.stroke();
  }
  ctx.restore();
}

export const HOLLOW_STRINGS: Record<string, string> = {
  "arena.hollow.eyebrow": "Hollow · The Hollow Sovereign",
  "arena.hollow.call": "Challenge Hollow",
  "arena.hollow.freed": "The Reaping Harvest falls silent. Hollow joins your roster.",
  "arena.hollow.won": "You have overcome The Hollow Sovereign again.",
  "arena.hollow.lost": "Hollow sinks into the mire, awaiting your next challenge.",
  "hollow.silence": "…",
  "hollow.knows": "How do you know that name?",
  "hollow.joined": "The ground ripples with Hollow Goo. Hollow, The Hollow Sovereign, joins your roster.",
  "hollow.fight": "Fight Hollow",
  "hollow.alreadyServes": "Hollow, The Hollow Sovereign, is already with you.",
};