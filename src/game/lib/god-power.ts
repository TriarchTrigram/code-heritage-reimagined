import { useSyncExternalStore } from "react";
import type { Form } from "./forms";
import { BOSS_PHASES } from "./bosses";
import { COSMIC_PHASES } from "./cosmic-duel";

/** The gods that carry a Full Power chain of phases 5-8. */
export const FP_GODS = ["zenith", "carnael", "pentarch", "nihil", "aegis", "dreamweaver", "deceit", "primary", "lucky", "astra"] as const;
export type FpGod = (typeof FP_GODS)[number];
export const isFpGod = (b?: string): b is FpGod => !!b && (FP_GODS as readonly string[]).includes(b);

export const FP_GOD_NAMES: Record<FpGod, string> = {
  zenith: "Zenith", carnael: "Carnael", pentarch: "The Pentarch", nihil: "Nihil", aegis: "Aegis",
  dreamweaver: "Dreamweaver", deceit: "Deceit Emperor", primary: "Primary", lucky: "Lucky", astra: "Astra",
};

const FP_TITLES: Record<Exclude<FpGod, "zenith" | "carnael">, [string, string, string, string]> = {
  pentarch: ["FIVE ENDS UNSEALED", "THE LAST ARMORY", "END OF ENDS", "BEYOND FIVE"],
  nihil: ["RIFT UNBOUND", "THE HUNGERING NOTHING", "ABSOLUTE ZERO", "BEYOND THE RIFT"],
  aegis: ["WARD UNBROKEN", "THE ETERNAL BASTION", "SHIELD OF ALL THINGS", "BEYOND DEFENSE"],
  dreamweaver: ["LOOM UNWOVEN", "THE ENDLESS DREAM", "NIGHTMARE SOVEREIGN", "BEYOND WAKING"],
  deceit: ["CROWN UNMASKED", "THE TRUE LIE", "EMPEROR OF FALSEHOOD", "BEYOND TRUTH"],
  primary: ["THREEFOLD UNBOUND", "THE FIRST FORCE", "PRIME ABSOLUTE", "BEYOND ORIGIN"],
  lucky: ["FORTUNE UNBOUND", "THE JACKPOT", "FATE'S FAVORITE", "BEYOND CHANCE"],
  astra: ["STARS UNBOUND", "THE CELESTIAL MOTHER", "SUPERNOVA CROWN", "BEYOND THE COSMOS"],
};

const AT = [1, 0.7, 0.4, 0.18];
const chains: Partial<Record<FpGod, Form[]>> = {};

/** Phases 5-8 of a god: Zenith and Carnael keep their cosmic duel chain; the others ascend from their final phase. */
export function fpChain(god: FpGod): Form[] {
  if (god === "zenith" || god === "carnael") return COSMIC_PHASES[god];
  const cached = chains[god];
  if (cached) return cached;
  const phases = BOSS_PHASES[god] ?? [];
  const last = phases[phases.length - 1];
  if (!last) return [];
  const titles = FP_TITLES[god];
  const chain = titles.map((title, i): Form => ({
    ...last,
    kind: "phase", step: 5 + i, at: AT[i] ?? 0.18, title, label: i === 0 ? "Full Power" : `Phase ${5 + i}`,
    blurb: i === 0 ? `${FP_GOD_NAMES[god]} breaks every limit and fights at full power.` : last.blurb,
    dmg: Math.max(last.dmg, 1.6) + 0.25 + i * 0.22,
    kb: Math.max(last.kb, 1.3) + 0.12 + i * 0.1,
    cd: Math.max(0.32, Math.min(last.cd, 0.6) - i * 0.05),
    speed: Math.max(last.speed, 1.3) + 0.2 + i * 0.12,
    act: Math.max(last.act, 1.25) + 0.12 + i * 0.1,
    dodge: Math.min(0.35, (last.dodge ?? 0.1) + 0.06 + i * 0.03),
    guard: Math.max(0.55, (last.guard ?? 0.85) - 0.08 - i * 0.04),
    drain: Math.min(0.2, (last.drain ?? 0.06) + 0.04 + i * 0.02),
    moves: i === 0 ? last.moves : [],
  }));
  chains[god] = chain;
  return chain;
}

// ---------- the Normal / Full Power setting, one per god ----------
export type GodMode = "normal" | "fp";
const KEY = "npc-arena-god-modes";
const EVENT = `${KEY}-change`;
let snap = "";
let cache: Partial<Record<FpGod, GodMode>> = {};
function read(): Partial<Record<FpGod, GodMode>> {
  let raw = "";
  try { raw = localStorage.getItem(KEY) ?? ""; } catch { raw = ""; }
  if (raw !== snap) {
    snap = raw;
    try { cache = raw ? JSON.parse(raw) : {}; } catch { cache = {}; }
  }
  return cache;
}
export const godModeOf = (god: FpGod): GodMode => {
  if (typeof window === "undefined") return "normal";
  return read()[god] === "fp" ? "fp" : "normal";
};
export function setGodMode(god: FpGod, mode: GodMode) {
  const next = { ...read(), [god]: mode };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Storage may be blocked. */ }
  window.dispatchEvent(new Event(EVENT));
}
const subscribe = (l: () => void) => {
  window.addEventListener(EVENT, l);
  window.addEventListener("storage", l);
  return () => { window.removeEventListener(EVENT, l); window.removeEventListener("storage", l); };
};
export const useGodModes = () => useSyncExternalStore(subscribe, read, () => cache);
export const GOD_MODE_SAVE_KEY = KEY;
