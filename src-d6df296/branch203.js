import { emberCoreDrops } from './rules.js';
import { variantDue } from './quests.js';
export const TEMPER203 = {
  name: '熾り立つイノシシ', short: '熾り立つ主', hpMul: 1.15,
  glowFloor: 1.55, glowPulse: 0.35, pulseHz: 0.7, weakK: 0.6,
};
const TEMPER214_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const TEMPER214 = {
  on: TEMPER214_Q && TEMPER214_Q.get('temper214') === '0' ? 0 : 1,
  calmTells: 1,
  dmgMul: 0.8,
};
export function temperDmg(dmg, tempered) {
  const d = num(dmg);
  if (!tempered || !TEMPER214.on || !Number.isFinite(d)) return dmg;
  const k = num(TEMPER214.dmgMul);
  return Number.isFinite(k) && k > 0 ? Math.max(1, Math.round(d * k)) : dmg;
}
export const BOAR_BREAK_TELLS = Object.freeze(['chargeTell', 'feint98', 'sweepTell', 'scoopTell', 'goreTell']);
export const NUSHI_BREAK_TELLS = Object.freeze(['biteTell', 'tailTell', 'lungeTell']);
const clamp01 = (x) => (x > 0 ? (x < 1 ? x : 1) : 0);
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : NaN);
export const temperedDue = (Q, huntNo) => variantDue(Q, 'tempered', huntNo);
export function temperedHp(hp) {
  const h = num(hp);
  return Number.isFinite(h) && h > 0 ? Math.max(1, Math.round(h * TEMPER203.hpMul)) : hp;
}
export function breaksTell(trait, charge, state, tells) {
  const bt = trait && trait.breakTell;
  if (!bt || typeof state !== 'string' || !state || !tells || !tells.includes(state)) return false;
  const c = num(charge), m = num(bt.minCharge);
  return Number.isFinite(c) && Number.isFinite(m) && c >= m;
}
export function dryAdd(trait, charge) {
  const k = trait ? num(trait.dry) : NaN;
  if (!(k > 0)) return 0;
  return k * (0.5 + clamp01(num(charge) || 0));
}
const DRY217_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const DRY217 = {
  on: DRY217_Q && DRY217_Q.get('dry217') === '0' ? 0 : 1,
  shoal: 0.28, deep: 0.55, shallow: 0.15, rewet: 0.2,
  lookFrom: 0.1, lookTo: 0.7,
  hintBelow: 0.35,
};
export function dryBlocked(depth) {
  const d = num(depth);
  if (!Number.isFinite(d)) return false;
  return d > (DRY217.on ? DRY217.deep : DRY217.shoal);
}
export function dryStep(dry, depth, dt, max, wetRate, pace, tired) {
  const d0 = num(dry), d = num(depth), t = num(dt), m = num(max);
  if (!Number.isFinite(d0) || !(t > 0) || !(m > 0)) return Number.isFinite(d0) ? d0 : 0;
  let out = d0;
  if (d > DRY217.deep) out = d0 - (num(wetRate) || 0) * t;
  else if (d > DRY217.shoal) out = DRY217.on ? (tired ? d0 : d0 + t * DRY217.shallow * (num(pace) || 0)) : d0 - DRY217.rewet * t;
  else if (!tired) out = d0 + t * (num(pace) || 0);
  out = out < 0 ? 0 : out > m ? m : out;
  return Number.isFinite(out) ? out : d0;
}
export function waterWetK(wk, dryShare) {
  const w = num(wk);
  if (!Number.isFinite(w)) return 0;
  if (!DRY217.on) return w;
  const s = num(dryShare), a = DRY217.lookFrom, b = DRY217.lookTo;
  const u = Number.isFinite(s) ? clamp01((s - a) / (b - a)) : 0;
  return w * (1 - u * u * (3 - 2 * u));
}
export function toughMul(base, floor) {
  const b = num(base), f = num(floor);
  if (!Number.isFinite(b)) return 1;
  return Number.isFinite(f) && f > b ? Math.min(1, f) : b;
}
export function boarKillInfo(tempered, crashes) {
  const n = Math.floor(num(crashes));
  return { tempered: !!tempered, crashes: n > 0 ? Math.min(99, n) : 0 };
}
export const boarEmberCores = (info) => (info && info.tempered ? emberCoreDrops(info.crashes) : 0);
