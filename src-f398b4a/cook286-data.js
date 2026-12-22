const Q286 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const fin = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const r1 = (v) => Math.round(v * 10) / 10;
import { SPRING302 } from './spring302.js';
import { SEAFIN335 } from './seafin335-data.js';
export const COOK286 = {
  on: !(Q286 && Q286.get('cook286') === '0'),
  drop: { boar: 2, suna: 1 },
  roast: { done: 6, burnt: 9, max: 16, reach: 2.0, spit: 1.0, side: 1.05, size: 0.9, lean: 0.42, up: 0.72 },
  rack: { max: 4, dry: 300, reach: 2.3 },
  pouch: 3,
  eat: { dur: 1.35, biteT: 0.78 },
  life: { raw: 600, roast: 1200 },
  dim: 0.75,
  st: { base: 24, roast: 38, delay: 0.3 },
  scent: { range: 0.5, trap: 0.35 },
  heat: { on: 60, off: 36, regen: 0.7 },
  dtMax: 0.25,
};
export const COOK286_ITEMS = {
  boarMeat286: { name: '猪肉', short: '猪肉', model: 'Hide', tint: 0xc4443a, scale: 0.66 },
  sunaMeat286: { name: '砂潜りの肉', short: '砂肉', model: 'Hide', tint: 0xecd6c6, scale: 0.5 },
  spoiled286: { name: '傷んだ肉', short: '傷肉', model: 'Hide', tint: 0x6e6a48, scale: 0.6 },
  shioMeat335: { name: '大潮招きの身', short: '蟹身', model: 'Hide', tint: 0xf2d2c4, scale: 0.56 },
};
export const COOK286_IDS = Object.keys(COOK286_ITEMS);
export const RAW286 = ['boarMeat286', 'sunaMeat286', 'shioMeat335'];
const cut = (fill, fat, edge) => `<svg viewBox="0 0 40 40"><path d="M7 24 Q5 13 16 10 Q29 7 34 17 Q36 27 26 31 Q13 34 7 24 Z" fill="${fill}" stroke="${edge}" stroke-width="2"/><path d="M9 21 Q9 14 17 12 Q27 10 31 16" fill="none" stroke="${fat}" stroke-width="3" stroke-linecap="round"/><circle cx="23" cy="22" r="2.6" fill="${fat}" stroke="${edge}" stroke-width="1"/></svg>`;
export const COOK286_ICONS = {
  boarMeat286: cut('#b8483e', '#f0e2cc', '#4a1c18'),
  sunaMeat286: cut('#e6cdb8', '#f6eee0', '#6a5040'),
  spoiled286: cut('#6e6a48', '#9a9670', '#2e2c1c'),
  aburi286: cut('#7a4424', '#d8a860', '#2e170a'),
  shiro286: cut('#d8c09a', '#f2e6c8', '#5a4428'),
  ibushi286: '<svg viewBox="0 0 40 40"><path d="M9 8 Q13 20 10 33 Q15 35 18 32 Q21 20 17 8 Z" fill="#5a2a1a" stroke="#22100a" stroke-width="2"/><path d="M23 8 Q27 20 24 33 Q29 35 32 32 Q35 20 31 8 Z" fill="#6a3320" stroke="#22100a" stroke-width="2"/><path d="M6 8 H35" stroke="#8a6a44" stroke-width="2.4" stroke-linecap="round"/></svg>',
  koge286: cut('#24201c', '#4a4038', '#0c0a08'),
  shioMeat335: cut('#f6e6dc', '#e2643c', '#7a2e1a'),
  hamayaki335: '<svg viewBox="0 0 40 40"><path d="M5 22 Q6 9 20 8 Q34 9 35 22 Q28 32 20 32 Q12 32 5 22 Z" fill="#c24a26" stroke="#4a180a" stroke-width="2"/><path d="M9.5 21 Q11 13.5 20 13 Q29 13.5 30.5 21 Q26 26.5 20 26.5 Q14 26.5 9.5 21 Z" fill="#f0d2ac" stroke="#8a4422" stroke-width="1.2"/><path d="M13.5 20 L17 16.5 M18 22.5 L23.5 16.5 M23.5 23 L27 19" stroke="#6a2c10" stroke-width="1.8" stroke-linecap="round"/></svg>',
};
export const DISH286 = {
  aburi286: { name: '炙り肉', short: '炙り肉', from: 'boarMeat286', heal: 20, life: COOK286.life.roast,
    desc: '火で炙った猪の腿。脂が滴るうちに火から下ろした一切れ。', fx: { kind: 'st', t: 150, note: '息がすぐ戻る' } },
  shiro286: { name: '砂潜りの白焼き', short: '白焼き', from: 'sunaMeat286', heal: 15, life: COOK286.life.roast,
    desc: '砂潜りの白い身を塩もせずに焼いたもの。水気が多く、噛むと喉が潤う。', fx: { kind: 'cool', t: 240, note: '砂の上でも渇かない' } },
  ibushi286: { name: '燻し干し肉', short: '燻し肉', from: 'boarMeat286', heal: 10, life: Infinity,
    desc: '煙で燻して干した猪肉。煙の匂いが人の匂いを包む。傷まない。', fx: { kind: 'scent', t: 240, note: '匂いが届きにくい' } },
  koge286: { name: '焦げ肉', short: '焦げ肉', from: null, heal: 5, life: COOK286.life.roast,
    desc: '火に置きすぎて炭になりかけた肉。腹の足しにはなる。', fx: null },
  hamayaki335: { name: '潮招きの浜焼き', short: '浜焼き', from: 'shioMeat335', heal: 18, life: COOK286.life.roast,
    desc: '大潮招きの白い身を、浜の焚き火で殻ごと焼いたもの。潮の香りが立ち、噛むと甘い。', fx: { kind: 'breath', t: 240, note: `潜ったときの息が${SEAFIN335.breath}秒長く続く` } },
};
export const DISH286_IDS = Object.keys(DISH286);
export const FX286_LABEL = { st: '炙り肉', scent: '燻し干し肉', cool: '白焼き', breath: '浜焼き' };
export function stage286(t) {
  const R = COOK286.roast, s = fin(t);
  return s < R.done ? 'raw' : s <= R.burnt ? 'done' : 'burnt';
}
export function look286(t) {
  const R = COOK286.roast, s = Math.max(0, fin(t)), a = R.done - 0.4, b = R.done + 0.5;
  if (s < a) return 0.3 * Math.pow(s / a, 1.3);
  if (s < R.done) return 0.3 + 0.1 * (s - a) / (R.done - a);
  if (s < b) { const u = (s - R.done) / (b - R.done); return 0.4 + 0.55 * u * (2 - u); }
  if (s <= R.burnt) return 0.95 + 0.15 * (s - b) / (R.burnt - b);
  return Math.min(2, 1.1 + 0.9 * (s - R.burnt) / 1.6);
}
export const LOOK286 = {
  boarMeat286: { raw: [0.9, 0.03, 0.035], done: [0.62, 0.3, 0.05], char: [0.012, 0.011, 0.01] },
  sunaMeat286: { raw: [1.1, 0.9, 0.9], done: [0.95, 0.58, 0.14], char: [0.012, 0.011, 0.01] },
  shioMeat335: { raw: [1.08, 0.8, 0.74], done: [1.0, 0.42, 0.16], char: [0.012, 0.011, 0.01] },
  rack: { raw: [0.9, 0.05, 0.05], done: [0.25, 0.09, 0.045] },
};
export function colour286(id, k, out = [0, 0, 0]) {
  const L = LOOK286[id] || LOOK286.boarMeat286, q = clamp(fin(k), 0, 2);
  const a = q <= 1 ? L.raw : L.done, b = q <= 1 ? L.done : (L.char || L.done), u = q <= 1 ? q : q - 1;
  for (let i = 0; i < 3; i++) out[i] = a[i] + (b[i] - a[i]) * u;
  return out;
}
export function roastOf286(rawId, t) {
  const st = stage286(t);
  if (st === 'raw') return null;
  if (st === 'burnt') return 'koge286';
  return rawId === 'sunaMeat286' ? 'shiro286' : rawId === 'boarMeat286' ? 'aburi286' : rawId === 'shioMeat335' ? 'hamayaki335' : null;
}
export function cook286State(src) {
  const s = { clock: 0, raw: Object.fromEntries(RAW286.map((id) => [id, []])), pouch: [], rack: [], fx: null, heat: 0, sel: '', made: {}, ate: 0 };
  if (!src || typeof src !== 'object' || Array.isArray(src)) return s;
  s.clock = clamp(fin(src.clock), 0, 1e9);
  const born = (v) => clamp(fin(v, s.clock), 0, s.clock);
  if (src.raw && typeof src.raw === 'object') for (const id of RAW286) if (Array.isArray(src.raw[id])) s.raw[id] = src.raw[id].slice(0, 99).map(born).sort((a, b) => a - b);
  if (Array.isArray(src.pouch)) for (const p of src.pouch) { if (s.pouch.length >= COOK286.pouch) break; if (p && typeof p === 'object' && Object.hasOwn(DISH286, p.id)) s.pouch.push({ id: p.id, born: born(p.born) }); }
  if (Array.isArray(src.rack)) s.rack = src.rack.slice(0, COOK286.rack.max).map(born);
  if (src.fx && typeof src.fx === 'object' && Object.hasOwn(DISH286, src.fx.id) && DISH286[src.fx.id].fx) {
    const t = Math.min(fin(src.fx.t), DISH286[src.fx.id].fx.t);
    if (t > 0) s.fx = { id: src.fx.id, t };
  }
  s.heat = clamp(fin(src.heat), 0, 9999);
  s.sel = RAW286.includes(src.sel) || src.sel === 'fish' ? src.sel : '';
  if (src.made && typeof src.made === 'object') for (const id of DISH286_IDS) { const n = Math.floor(clamp(fin(src.made[id]), 0, 9999)); if (n > 0) s.made[id] = n; }
  s.ate = Math.floor(clamp(fin(src.ate), 0, 9999));
  return s;
}
export function cleanCook286(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const s = cook286State(src);
  const any = RAW286.some((id) => s.raw[id].length) || s.pouch.length || s.rack.length || s.fx || Object.keys(s.made).length || s.ate > 0;
  if (!any) return null;
  const out = { clock: s.clock };
  const raw = {}; for (const id of RAW286) if (s.raw[id].length) raw[id] = s.raw[id];
  if (Object.keys(raw).length) out.raw = raw;
  if (s.pouch.length) out.pouch = s.pouch;
  if (s.rack.length) out.rack = s.rack;
  if (s.fx) out.fx = s.fx;
  if (s.heat > 0) out.heat = s.heat;
  if (s.sel) out.sel = s.sel;
  if (Object.keys(s.made).length) out.made = s.made;
  if (s.ate > 0) out.ate = s.ate;
  return out;
}
export function freshK286(life, age) {
  if (!(life > 0) || life === Infinity) return 0;
  return clamp(fin(age) / life, 0, 1);
}
export function fresh286(life, age) {
  const k = freshK286(life, age);
  return k >= 1 ? 'spoiled' : k >= COOK286.dim ? 'dim' : 'fresh';
}
export const dishFresh286 = (s, p) => fresh286(DISH286[p.id].life, s.clock - p.born);
export const dishK286 = (s, p) => freshK286(DISH286[p.id].life, s.clock - p.born);
export function fxTime286(id, fresh) {
  const D = DISH286[id];
  if (!D || !D.fx || fresh === 'spoiled') return 0;
  return fresh === 'dim' ? D.fx.t / 2 : D.fx.t;
}
export function clockStep286(s, dt, paused = false) {
  if (paused || !Number.isFinite(dt) || !(dt > 0)) return 0;
  const d = Math.min(dt, COOK286.dtMax);
  s.clock += d;
  if (s.fx) { s.fx.t -= d; if (!(s.fx.t > 0)) s.fx = null; }
  return d;
}
export function syncRaw286(s, inv) {
  let spoiled = 0;
  for (const id of RAW286) {
    const a = s.raw[id], n = Math.max(0, Math.floor(fin(inv[id])));
    while (a.length < n) a.push(s.clock);
    while (a.length > n) a.shift();
    while (a.length && s.clock - a[0] >= COOK286.life.raw) { a.shift(); inv[id] = Math.max(0, fin(inv[id]) - 1); inv.spoiled286 = fin(inv.spoiled286) + 1; spoiled++; }
  }
  return spoiled;
}
export function takeRaw286(s, inv, id) {
  if (!RAW286.includes(id) || !(fin(inv[id]) > 0)) return null;
  inv[id] = fin(inv[id]) - 1;
  const b = s.raw[id].length ? s.raw[id].shift() : s.clock;
  return b;
}
export function giveRaw286(s, inv, id, born) {
  inv[id] = fin(inv[id]) + 1;
  s.raw[id].push(clamp(fin(born, s.clock), 0, s.clock)); s.raw[id].sort((a, b) => a - b);
}
export const rawFresh286 = (s, id, i = 0) => fresh286(COOK286.life.raw, s.clock - fin(s.raw[id][i], s.clock));
export const pouchFull286 = (s) => s.pouch.length >= COOK286.pouch;
export function pouchAdd286(s, id) {
  if (!Object.hasOwn(DISH286, id) || pouchFull286(s)) return false;
  s.pouch.push({ id, born: r1(s.clock) });
  s.made[id] = (s.made[id] || 0) + 1;
  return true;
}
export function eatWhy286(s, i) {
  const p = s.pouch[i];
  if (!p) return '携行食がない';
  if (dishFresh286(s, p) === 'spoiled') return '傷んでいて食べられない';
  return '';
}
export function eat286(s, i) {
  if (eatWhy286(s, i)) return null;
  const p = s.pouch[i], D = DISH286[p.id], f = dishFresh286(s, p), t = fxTime286(p.id, f);
  s.pouch.splice(i, 1);
  s.ate = (s.ate || 0) + 1;
  let replaced = '';
  if (t > 0) { replaced = s.fx ? s.fx.id : ''; s.fx = { id: p.id, t }; }
  return { id: p.id, heal: D.heal, fx: t > 0 ? { kind: D.fx.kind, t } : null, replaced, fresh: f };
}
export function discard286(s, i) { return s.pouch[i] ? s.pouch.splice(i, 1)[0] : null; }
export const fxKind286 = (s) => (s && s.fx && s.fx.t > 0 && DISH286[s.fx.id] && DISH286[s.fx.id].fx ? DISH286[s.fx.id].fx.kind : '');
export const rackReady286 = (s, i) => s.clock - fin(s.rack[i], s.clock) >= COOK286.rack.dry;
export const rackLeft286 = (s, i) => Math.max(0, COOK286.rack.dry - (s.clock - fin(s.rack[i], s.clock)));
export function rackHang286(s) {
  if (s.rack.length >= COOK286.rack.max) return false;
  s.rack.push(r1(s.clock));
  return true;
}
export function rackTake286(s) {
  if (!s.rack.length) return 'none';
  const i = s.rack.findIndex((_, k) => rackReady286(s, k));
  if (i < 0) return 'wet';
  if (pouchFull286(s)) return 'full';
  s.rack.splice(i, 1);
  pouchAdd286(s, 'ibushi286');
  return 'ok';
}
export const LIVE286 = { s: null };
export function scentK286(kind = 'range', s = LIVE286.s) {
  if (!COOK286.on || fxKind286(s) !== 'scent') return 1;
  return kind === 'trap' ? COOK286.scent.trap : COOK286.scent.range;
}
export function heatStep286(heat, dt, { sand = false, day = true, mounted = false, rest = false, cool = false, shade = false, pace = 1 } = {}) {
  const h = Math.max(0, fin(heat));
  if (!sand || !day || rest || cool) return 0;
  if (!Number.isFinite(dt) || !(dt > 0)) return h;
  if (shade) return Math.max(0, h - SPRING302.shade.ebb * dt);
  return mounted ? Math.max(0, h - dt) : Math.min(9999, h + dt * pace);
}
export const thirsty286 = (heat, was = false) => fin(heat) >= (was && SPRING302.on ? COOK286.heat.off : COOK286.heat.on);
export function stExtra286(gain, dt, { roast = false, thirsty = false } = {}) {
  if (!(gain > 0) || !(dt > 0)) return 0;
  const S = COOK286.st, base = gain + (roast ? (S.roast - S.base) * dt : 0);
  return base * (thirsty ? COOK286.heat.regen : 1) - gain;
}
