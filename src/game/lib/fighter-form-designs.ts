import type { Power } from './fighters';

/** Canvas-only form art: no browser globals at module load, so roster SSR remains safe. */
export type FormDesign = {
  motif: 'flame' | 'ice' | 'bolt' | 'stone' | 'wind' | 'water' | 'moon' | 'sun' | 'orbit' | 'portal' | 'leaf' | 'venom' | 'clock' | 'magnet' | 'eye' | 'claw' | 'star';
  tier: number;
  accent: string;
  wings?: string;
};
type Profile = { motif: FormDesign['motif']; hue: number; description: string; effect: 'beam' | 'dash' | 'zone' | 'rain' | 'blink' | 'burst' | 'eruption' | 'pull' };
export const MAIN_FORM_PROFILES: Partial<Record<Power, Profile>> = {
  pyro: { motif: 'flame', hue: 22, description: 'living flame plumes', effect: 'burst' },
  cryo: { motif: 'ice', hue: 194, description: 'crystalline frost spires', effect: 'eruption' },
  electro: { motif: 'bolt', hue: 52, description: 'branching lightning arcs', effect: 'beam' },
  terra: { motif: 'stone', hue: 28, description: 'floating tectonic armor plates', effect: 'eruption' },
  aero: { motif: 'wind', hue: 156, description: 'spiraling storm feathers', effect: 'dash' },
  hydro: { motif: 'water', hue: 206, description: 'flowing tidal ribbons', effect: 'zone' },
  umbra: { motif: 'moon', hue: 279, description: 'crescent shadows and an eclipse veil', effect: 'blink' },
  lux: { motif: 'sun', hue: 44, description: 'radiant sun rays', effect: 'beam' },
  gravi: { motif: 'orbit', hue: 260, description: 'warped gravitational orbits', effect: 'pull' },
  tele: { motif: 'portal', hue: 309, description: 'nested dimensional gates', effect: 'blink' },
  vita: { motif: 'leaf', hue: 128, description: 'living vines and blooming leaves', effect: 'zone' },
  toxi: { motif: 'venom', hue: 85, description: 'dripping venom sacs', effect: 'zone' },
  chrono: { motif: 'clock', hue: 181, description: 'turning clockwork rings', effect: 'blink' },
  magneto: { motif: 'magnet', hue: 348, description: 'opposing magnetic poles and metal shards', effect: 'pull' },
  psy: { motif: 'eye', hue: 316, description: 'watchful psionic eyes', effect: 'beam' },
  shift: { motif: 'claw', hue: 151, description: 'chimeric spines and claws', effect: 'dash' },
  nova: { motif: 'star', hue: 327, description: 'stellar constellations', effect: 'rain' },
};
export const FORM_INK = 'hsl(240 20% 5%)';
export const WHITE_INFERNO_BODY = 'hsl(0 0% 100%)';

export function formAppearance(power: Power, tier: number) {
  const p = MAIN_FORM_PROFILES[power];
  if (!p) return null;
  const hue = (p.hue + (tier - 1) * 13) % 360;
  const body = `hsl(${hue} ${65 + tier * 5}% ${25 + tier * 12}%)`;
  const a = `hsl(${hue} 95% ${45 + tier * 6}%)`;
  const b = `hsl(${(hue + 30) % 360} 100% ${76 + tier * 3}%)`;
  const look: FormDesign = { motif: p.motif, tier, accent: tier === 3 ? FORM_INK : a };
  if (power === 'pyro' && tier === 3) look.wings = FORM_INK;
  const pyroPaint = power !== 'pyro' ? {} : tier === 1
    ? { body: 'hsl(218 88% 56%)', a: 'hsl(222 100% 58%)', b: 'hsl(190 100% 80%)', glow: 'hsl(195 100% 74%)' }
    : tier === 2 ? { body: 'hsl(350 85% 52%)', a: 'hsl(2 95% 54%)', b: 'hsl(214 100% 62%)', glow: WHITE_INFERNO_BODY }
    : tier === 3 ? { body: WHITE_INFERNO_BODY, a: WHITE_INFERNO_BODY, b: 'hsl(210 100% 94%)', glow: WHITE_INFERNO_BODY } : {};
  return { body, a, b, glow: b, ...pyroPaint, look,
    description: tier === 3 && power === 'pyro' ? 'A white body with black fallen-angel wings and white fire.' : `${['A flaring mantle of', 'A royal crown of', 'An expanding winged array of', 'A towering avatar surrounded by'][tier - 1]} ${p.description}.` };
}

function motif(ctx: CanvasRenderingContext2D, kind: FormDesign['motif'], r: number, t: number) {
  ctx.beginPath();
  switch (kind) {
    case 'flame': ctx.moveTo(0, r); ctx.quadraticCurveTo(-r, 0, -r * .3, -r); ctx.quadraticCurveTo(r * .3, -r * 1.7, r * .7, 0); ctx.closePath(); break;
    case 'ice': case 'stone': case 'claw':
      ctx.moveTo(0, -r * (kind === 'claw' ? 1.8 : 1)); ctx.lineTo(r * .65, r * .35); ctx.lineTo(0, r); ctx.lineTo(-r * .65, r * .35); ctx.closePath(); break;
    case 'bolt': ctx.moveTo(r * .3, -r); ctx.lineTo(-r * .5, .1 * r); ctx.lineTo(.2 * r, .1 * r); ctx.lineTo(-r * .3, r); ctx.lineTo(r * .5, -.2 * r); ctx.lineTo(-.1 * r, -.2 * r); ctx.closePath(); break;
    case 'wind': ctx.arc(0, 0, r, t, t + Math.PI * 1.6); ctx.stroke(); return;
    case 'water': case 'venom': case 'leaf':
      ctx.moveTo(0, -r); ctx.bezierCurveTo(r * 1.3, r, -r * 1.3, r, 0, -r); break;
    case 'moon': ctx.arc(0, 0, r, .5, 5.8); ctx.arc(r * .4, -r * .15, r * .8, 5.8, .5, true); ctx.closePath(); break;
    case 'sun': case 'star':
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; const k = i % 2 ? r * .4 : r; ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k); } ctx.closePath(); break;
    case 'orbit': ctx.ellipse(0, 0, r * 1.5, r * .45, t, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .3, 0, Math.PI * 2); break;
    case 'portal': ctx.rect(-r, -r, r * 2, r * 2); ctx.rect(-r * .5, -r * .5, r, r); ctx.stroke(); return;
    case 'clock': ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.moveTo(0, -r * .75); ctx.lineTo(0, 0); ctx.lineTo(Math.cos(t) * r * .6, Math.sin(t) * r * .6); ctx.stroke(); return;
    case 'magnet': ctx.arc(0, 0, r, 0, Math.PI); ctx.lineTo(-r, -r * .6); ctx.moveTo(r, 0); ctx.lineTo(r, -r * .6); ctx.stroke(); return;
    case 'eye': ctx.ellipse(0, 0, r * 1.4, r * .65, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .35, 0, Math.PI * 2); break;
  }
  ctx.fill(); ctx.stroke();
}

export function drawFighterFormDesign(ctx: CanvasRenderingContext2D, look: FormDesign, x: number, y: number, s: number, t: number, a: string, b: string) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 1.5; ctx.strokeStyle = b; ctx.fillStyle = a;
  // White Inferno has substantial ragged black feather silhouettes, not tinted flame wings.
  if (look.wings) {
    ctx.fillStyle = look.wings; ctx.strokeStyle = look.wings;
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side, 1);
      for (let i = 0; i < 8; i++) {
        ctx.beginPath(); ctx.moveTo(3, 5); ctx.quadraticCurveTo(35, -44 - Math.sin(t * 3) * 4, 72 - i * 4, -56 + i * 12);
        ctx.lineTo(51 - i * 3, -21 + i * 11); ctx.quadraticCurveTo(23, 20, 3, 5); ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.fillStyle = a; ctx.strokeStyle = b; ctx.shadowColor = b; ctx.shadowBlur = 5;
  const count = 3 + look.tier * 2;
  for (let i = 0; i < count; i++) {
    ctx.save();
    const angle = i / count * Math.PI * 2 + t * (look.tier === 4 ? .4 : .15);
    if (look.tier === 1) ctx.translate(Math.cos(angle) * 22, Math.sin(angle) * 24);
    if (look.tier === 2) ctx.translate((i - (count - 1) / 2) * 9, -38 - Math.sin(i / (count - 1) * Math.PI) * 13);
    if (look.tier === 3) ctx.translate((i % 2 ? 1 : -1) * (22 + Math.floor(i / 2) * 9), -24 + Math.floor(i / 2) * 12);
    if (look.tier === 4) ctx.translate(Math.cos(angle) * 49, Math.sin(angle) * 54 - 5);
    ctx.rotate(Math.sin(t + i) * .3); motif(ctx, look.motif, 5 + look.tier, t + i); ctx.restore();
  }
  // Final avatars gain a second, element-shaped chest sigil and grounded orbit.
  if (look.tier === 4) { ctx.save(); ctx.translate(0, 18); motif(ctx, look.motif, 12, t); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, 60, 38, 9, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
