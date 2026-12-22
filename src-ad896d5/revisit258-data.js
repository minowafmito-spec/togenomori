import { REVISIT234_WEAPONS, PICK234 } from './revisit234-data.js';
import './revisit257-data.js';
const Q258 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const REVISIT258 = {
  on: !/[?&]revisit258=0\b/.test(Q258),
};
export const STEEL258 = {
  flat: [0.085, 0.088, 0.095], flatVar: 0.35, scale: [0.03, 0.03, 0.034], scaleAmt: 0.42,
  ham: 0.042, hamDepth: 0.0022, bevel: [0.5, 0.5, 0.48], bevelW: 0.03, apex: [0.86, 0.85, 0.82], apexW: 0.004,
  rough: [0.42, 0.66, 0.2, 0.14], roughVar: 0.16,
};
export const BREAK258 = {
  n: 16, rings: [0.32, 0.66], sink: 0.24, inner: [0.16, 0.06],
  spikes: [[0.05, 0.75], [0.12, 0.45], [0.3, 0.2], [0.55, 0.12], [0.86, 0.32], [0.93, 0.6]],
  skirt: 0.4, rimJag: 0.1,
  col: { ivory: '#d6cdb4', dentine: '#b3a27c', ring: '#8f7c58', pulp: '#3d3124', crack: '#2e261d' },
  rough: 0.72,
};
export function rimHeight258(a, B = BREAK258) {
  const u = ((fin(a) % 1) + 1) % 1;
  let h = 0.04;
  for (const [c, k] of B.spikes) {
    let d = Math.abs(u - c); d = Math.min(d, 1 - d);
    const w = 0.045 + 0.03 * k;
    if (d < w) h = Math.max(h, k * (1 - d / w) ** 1.4);
  }
  return h;
}
export function breakMesh258(rr, seed = 1, B = BREAK258) {
  const r0 = fin(rr, NaN);
  if (!(r0 > 0)) return null;
  const n = B.n, pos = [], uv = [], idx = [];
  const h = (i, k) => { const x = Math.sin((i + 1) * 12.9898 + (k + 1) * 4.1414 + fin(seed, 1) * 78.233) * 43758.5453; return x - Math.floor(x); };
  const put = (x, y, z, u, v) => { pos.push(x, y, z); uv.push(u, v); return pos.length / 3 - 1; };
  const mid = put(0, 0, -B.sink * r0, 0.5, 0.5);
  const rings = [];
  const shares = [...B.rings, 1, 1.02];
  for (let j = 0; j < shares.length; j++) {
    const row = [];
    for (let i = 0; i < n; i++) {
      const a = i / n, th = a * Math.PI * 2;
      let r = shares[j], z;
      if (j < B.rings.length) { r *= 1 + (h(i, j) - 0.5) * 0.25; z = -(B.inner[j] ?? 0) * r0 + (h(i, j + 7) - 0.5) * 0.08 * r0; }
      else if (j === B.rings.length) { r *= 1 + (h(i, 9) - 0.5) * 2 * B.rimJag; z = rimHeight258(a, B) * r0; }
      else { r = 1.0; z = -B.skirt * r0; }
      const R = r * r0, uR = j > B.rings.length ? 0.5 : 0.47 * Math.min(1, r);
      row.push(put(Math.cos(th) * R, Math.sin(th) * R, z, 0.5 + Math.cos(th) * uR, 0.5 + Math.sin(th) * uR));
    }
    rings.push(row);
  }
  for (let i = 0; i < n; i++) { const a = rings[0][i], b = rings[0][(i + 1) % n]; idx.push(mid, a, b); }
  for (let j = 0; j + 1 < rings.length; j++) {
    for (let i = 0; i < n; i++) {
      const a = rings[j][i], b = rings[j][(i + 1) % n], c = rings[j + 1][i], d = rings[j + 1][(i + 1) % n];
      idx.push(a, c, b, b, c, d);
    }
  }
  return { pos, uv, idx };
}
export const MUDBAND258 = { col: [0.06, 0.036, 0.018], colWet: [0.12, 0.08, 0.045], edge: 0.12, alpha: 0.92 };
export const CLOD258 = { n: 3, r: [0.16, 0.13, 0.11], spread: 0.32, dist: [5.6, 6.6, 4.8], flight: [0.52, 0.6, 0.46], splat: 12, col: 0x2e2117, rough: 0.38 };
export function lob258(x0, y0, z0, x1, y1, z1, T, g = 9.8, out = [0, 0, 0]) {
  const t = fin(T, NaN);
  if (!(t > 0.05) || !Number.isFinite(x0 + y0 + z0 + x1 + y1 + z1)) { out[0] = 0; out[1] = 0; out[2] = 0; return out; }
  out[0] = (x1 - x0) / t; out[2] = (z1 - z0) / t; out[1] = (y1 - y0) / t + 0.5 * g * t;
  return out;
}
export const PUNISH258 = { katakiba: 1.5 };
export const STUN258 = { katakiba: { old: 1.2, hihi: 1.0, oni: 1.0 } };
export const REC258 = { katakiba: { cut: 0.35, min: 0.9 } };
export const VS258 = { shigure: { dry: 0.85, heavy: 0.82 } };
export const HEAVY258 = { katakiba: 1.2 };
const own = (o, k) => !!o && typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
export function bladeMul258(weapon, heavy, open, rain, on = REVISIT258.on) {
  if (!on) return 1;
  let m = 1;
  if (open && own(PUNISH258, weapon)) m *= fin(PUNISH258[weapon], 1);
  if (heavy && own(HEAVY258, weapon)) m *= fin(HEAVY258[weapon], 1);
  if (own(VS258, weapon)) {
    const V = VS258[weapon];
    if (rain !== 1) m *= fin(V.dry, 1);
    if (heavy) m *= fin(V.heavy, 1);
  }
  return m > 0 && Number.isFinite(m) ? m : 1;
}
export const stun258 = (weapon, kind, on = REVISIT258.on) => (on && own(STUN258, weapon) && own(STUN258[weapon], kind) ? fin(STUN258[weapon][kind], 0) : 0);
export const recCut258 = (weapon, c, on = REVISIT258.on) => (on && own(REC258, weapon) && fin(c, 0) >= REC258[weapon].min ? REC258[weapon].cut : 0);
export const NOTE258 = {
  katakiba: '古主の折れ牙を背に打ち込んだ重い刃。溜めは遅いが獣をよく怯ませ（怯みの溜まり1.6倍、鬼熊にも）、怯ませた獣は長く崩れる。怯み・転倒・攻撃後の隙に当てる一撃は1.5倍。古主や鬼熊の厚い皮も断ち、一撃1.2倍。満溜めを当てた後は構え直しが速い。自分の体力が半分を切ると、どの一撃も1.35倍',
  shigure: '雨の日に冴える細身の刃。熾と同じく振り抜きに続けて押すと三連の斬り。雨の中では溜めが三割速く、一撃が1.2倍。乾いた日は刃が浅く0.85倍、古主や鬼熊の厚い皮には0.82倍',
};
export const PICK258 = { katakiba: '重く遅い。怯ませて崩し、隙に重い一撃。古主・鬼熊に', shigure: '軽く速い三連。雨の日の刃。晴れや厚い皮には浅い' };
export function applyBlades258(W = REVISIT234_WEAPONS, on = REVISIT258.on, P = PICK234) {
  if (!on || !W || !W.shigure || !W.katakiba) return false;
  if (P) Object.assign(P, PICK258);
  if (W.shigure.trait) W.shigure.trait.note = NOTE258.shigure;
  if (W.katakiba.trait) W.katakiba.trait.note = NOTE258.katakiba;
  return true;
}
applyBlades258();
