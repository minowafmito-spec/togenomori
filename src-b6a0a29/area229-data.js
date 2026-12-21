import { AREA227, WILD227, ravineAt227, ravineFloor227, RAVINE_LEN227, bowlQ227, polyDist227, poolAt227 } from './area227-data.js';
import { A228, HOOK228 } from './area228-data.js';
const Q229 = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export const hash229 = (x, z, k = 0) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const A229 = {
  on: A228.on && !/[?&]area229=0\b/.test(Q229),
  low: {
    Sedge: { keep: 0.55, near: 12, far: 26, cut: 64, cell: 32, card: 'Sedge228Far' },
    Sasa: { keep: 0.6, near: 12, far: 26, cut: 64, cell: 32, card: 'Sasa228Far' },
    Reeds: { keep: 0.6, near: 14, cut: 50, cell: 48 },
    Shrub: { keep: 0.6, near: 14, cut: 70, cell: 48, shadow: false },
    Deadfall: { near: 22, cell: 56 },
    Log: { near: 22, cell: 56 },
    Snag: { near: 22, cell: 56, shadow: false },
    Sinter: { near: 18, cell: 56, shadow: false },
    Outcrop: { near: 26, cell: 56 },
    Stones: { near: 14, cut: 50, cell: 48 },
    RimPine: { keep: 0.5, far: 55, cut: 0, cell: 72, card: 'PineFar' },
    RimBirch: { keep: 0.5, far: 55, cut: 0, cell: 72, card: 'BirchFar' },
    RimSapling: { keep: 0.45, cut: 90, cell: 80 },
  },
  high: {},
  rimVar: [0.8, 1.3], rimBack: 0.55,
  row2: { q: [1.3, 1.62], step: 5.2, keep: 0.62, s: [1.15, 1.75], lowKeep: 0.8, z: [303, 440] },
  cards: { q: [1.5, 2.45], step: 4.4, keep: 0.8, s: [1.2, 2.1], lowKeep: 0.75, x: [-70, 50], z: [304, 438] },
  ravine: {
    s: [18, 61],
    scree: { step: 2.3, keep: 0.72, s: [0.55, 1.05] },
    blocks: { step: 7.5, keep: 0.6, s: [0.55, 0.95] },
    ferns: { step: 1.5, keep: 0.62, s: [0.75, 1.3], lowKeep: 0.5 },
    logs: [[27, 1, 0.42, 0.78], [43.5, -1, -0.5, 0.72]],
    trickle: { s0: 53, s1: 1, side: 1, off: 0.72, w: 0.45, damp: 1.5, step: 0.5 },
    seep: { s: 53, side: 1, w: 1.6 },
  },
  lair: { dark: 0.62, rough: 0.97, crust: 4.5 },
  logAway: { c: [9.5, 355.5], r: 4.2, to: [[24.5, 349.5], [-13.5, 383.5], [30.5, 383.5]] },
};
export const LOW229 = A229.low;
export const SOFT229 = ['Sedge', 'Sasa', 'Reeds', 'Shrub'];
export const VIPER229 = { r: 1.9, fade: 2.8 };
export function viperClear229(x, z) {
  if (!A229.on) return 1;
  let k = 1;
  for (const h of WILD227.mamushi.homes) { const d = Math.hypot(x - h[0], z - h[1]); if (d < VIPER229.fade) k = Math.min(k, clamp((d - VIPER229.r) / (VIPER229.fade - VIPER229.r), 0, 1)); }
  return k;
}
export const offViper229 = (x, z) => viperClear229(x, z) >= 1;
if (A229.on) HOOK228.grassClear = viperClear229;
export const keep229 = (x, z, share, k = 0) => (share >= 1 ? true : !(share > 0) ? false : hash229(fin(x), fin(z), k) < share);
export function tune229(name, list, opt, low) {
  if (!A229.on || !Array.isArray(list)) return { list, opt };
  const T = (low ? A229.low : A229.high)[name] || null;
  let L = list;
  if (T && T.keep !== undefined && T.keep < 1) L = list.filter((p) => keep229(p[0], p[2], T.keep, 7));
  if (SOFT229.includes(name)) L = L.filter((p) => offViper229(p[0], p[2]));
  if (/^Rim/.test(name)) {
    const V = A229.rimVar;
    L = L.map((p) => { const q = bowlQ227(p[0], p[2]), k = (V[0] + (V[1] - V[0]) * hash229(p[0], p[2], 3)) * (1 + A229.rimBack * clamp((q - 1.15) / 0.6, 0, 1)); const c = p.slice(); c[4] = fin(p[4] * k, p[4]); return c; });
  }
  const o = { ...(opt || {}) };
  if (T) for (const k of ['near', 'far', 'cut', 'cell', 'shadow', 'card', 'cardTo']) if (T[k] !== undefined) o[k] = T[k];
  return { list: L, opt: o };
}
const RVP = AREA227.ravine.pts;
export function ravinePoint229(s, o = { x: 0, z: 0, tx: 0, tz: 1 }) {
  let acc = 0;
  const ss = clamp(fin(s), 0, RAVINE_LEN227);
  for (let i = 0; i < RVP.length - 1; i++) {
    const ex = RVP[i + 1][0] - RVP[i][0], ez = RVP[i + 1][1] - RVP[i][1], l = Math.hypot(ex, ez);
    if (acc + l >= ss || i === RVP.length - 2) { const u = clamp((ss - acc) / l, 0, 1); o.x = RVP[i][0] + ex * u; o.z = RVP[i][1] + ez * u; o.tx = ex / l; o.tz = ez / l; return o; }
    acc += l;
  }
  return o;
}
const hashN = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (hashN(i, j) * (1 - ux) + hashN(i + 1, j) * ux) * (1 - uz) + (hashN(i, j + 1) * (1 - ux) + hashN(i + 1, j + 1) * ux) * uz;
};
export const ravineHw229 = (x, z) => AREA227.ravine.hw + 0.7 * (vnoise(x * 0.23 + 3, z * 0.23 + 17) - 0.5);
const PT = { x: 0, z: 0, tx: 0, tz: 1 };
export function ravineSide229(s, side, d, o = { x: 0, z: 0 }) {
  ravinePoint229(s, PT);
  o.x = PT.x - PT.tz * side * d; o.z = PT.z + PT.tx * side * d; o.tx = PT.tx; o.tz = PT.tz;
  return o;
}
export function ravineFoot229(s, side) {
  const o = ravineSide229(s, side, AREA227.ravine.hw);
  let d = AREA227.ravine.hw;
  for (let i = 0; i < 3; i++) { d = ravineHw229(o.x, o.z); ravineSide229(s, side, d, o); }
  return fin(d, AREA227.ravine.hw);
}
export function ravineDress229(ground, low = false) {
  const R = A229.ravine, r = rng(22901), o = { x: 0, z: 0 };
  const out = { scree: [], blocks: [], ferns: [], logs: [], cols: [] };
  const gy = (x, z) => fin(ground(x, z), ravineFloor227(ravineAt227(x, z).s));
  const logZone = [];
  for (const [s, side, yo, sc] of R.logs) {
    const foot = ravineFoot229(s, side);
    ravineSide229(s, side, foot - 1.05, o);
    const yaw = Math.atan2(o.tx, o.tz) + yo + Math.PI / 2;
    out.logs.push([o.x, gy(o.x, o.z) - 0.12, o.z, yaw, sc, 0, 0, 1]);
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    for (let k = -1; k <= 1; k++) out.cols.push([o.x + ca * 1.35 * sc * k, o.z - sa * 1.35 * sc * k, 0.42 * sc]);
    logZone.push([o.x, o.z, 2.6 * sc]);
  }
  const clear = (x, z, pad) => logZone.every((l) => Math.hypot(x - l[0], z - l[1]) > l[2] + pad);
  for (let s = R.s[0]; s < R.s[1]; s += R.scree.step) for (const side of [-1, 1]) {
    const a = r(), b = r(), c = r(), e = r();
    if (a > R.scree.keep) continue;
    const foot = ravineFoot229(s + b, side);
    ravineSide229(s + b, side, foot - 0.25 - c * 0.45, o);
    if (!clear(o.x, o.z, 0.4) || !offViper229(o.x, o.z)) continue;
    const sc = R.scree.s[0] + (R.scree.s[1] - R.scree.s[0]) * e;
    out.scree.push([o.x, gy(o.x, o.z) - 0.06, o.z, r() * 6.28, sc, (r() - 0.5) * 0.25, (r() - 0.5) * 0.25, 0.8 + r() * 0.4]);
  }
  for (let s = R.s[0] + 3; s < R.s[1]; s += R.blocks.step) for (const side of [-1, 1]) {
    const a = r(), b = r(), e = r();
    if (a > R.blocks.keep) continue;
    const foot = ravineFoot229(s + b * 3, side);
    ravineSide229(s + b * 3, side, foot - 0.55, o);
    if (!clear(o.x, o.z, 0.8)) continue;
    const sc = R.blocks.s[0] + (R.blocks.s[1] - R.blocks.s[0]) * e;
    out.blocks.push([o.x, gy(o.x, o.z) - 0.25 * sc, o.z, r() * 6.28, sc, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3, 0.7 + r() * 0.3]);
    out.cols.push([o.x, o.z, 0.75 * sc]);
  }
  for (let s = R.s[0]; s < R.s[1]; s += R.ferns.step) for (const side of [-1, 1]) {
    const a = r(), b = r(), c = r(), e = r(), yw = r();
    if (a > R.ferns.keep || (low && !keep229(s, side, R.ferns.lowKeep, 11))) continue;
    const foot = ravineFoot229(s + b, side);
    ravineSide229(s + b, side, foot - 0.35 - c * 0.9, o);
    if (!clear(o.x, o.z, 0.2) || !offViper229(o.x, o.z)) continue;
    out.ferns.push([o.x, gy(o.x, o.z) - 0.04, o.z, yw * 6.28, R.ferns.s[0] + (R.ferns.s[1] - R.ferns.s[0]) * e, (r() - 0.5) * 0.15, (r() - 0.5) * 0.15, 0.85 + r() * 0.3]);
  }
  return out;
}
export function trickle229() {
  const T = A229.ravine.trickle, pts = [], o = { x: 0, z: 0 };
  for (let s = T.s0; s >= T.s1 - 1e-6; s -= T.step) {
    const foot = ravineFoot229(s, T.side), off = clamp(foot - T.off - 0.35 * Math.sin(s * 0.37) - 0.25 * Math.sin(s * 0.91 + 1.3), 0.6, foot - 0.35);
    ravineSide229(s, T.side, off, o);
    const w = T.w * (0.75 + 0.5 * vnoise(s * 0.4, 2.3)) * (s > T.s0 - 2 ? 0.5 + 0.25 * (T.s0 - s) : 1);
    pts.push([o.x, o.z, w, s]);
  }
  return pts;
}
export function rimDepth229(ground, low = false) {
  const out = { row2: [], cards: [] };
  const off = (x, z, pad) => ravineAt227(x, z).d < AREA227.ravine.hw + pad || (z < 306 && x > -36 && x < 12);
  const put = (L, P, kind) => {
    const r = rng(kind === 'row2' ? 22911 : 22912);
    for (let z = P.z ? P.z[0] : 300; z < (P.z ? P.z[1] : 444); z += P.step) for (let x = P.x ? P.x[0] : -70; x < (P.x ? P.x[1] : 52); x += P.step) {
      const jx = x + (r() - 0.5) * P.step * 0.95 + (Math.floor(z / P.step) % 2) * P.step * 0.5, jz = z + (r() - 0.5) * P.step * 0.95, u = r(), sv = r(), yw = r(), sp = r();
      const q = bowlQ227(jx, jz);
      if (q < P.q[0] || q > P.q[1] || u > P.keep || off(jx, jz, 5)) continue;
      if (low && !keep229(jx, jz, P.lowKeep, 13)) continue;
      const back = clamp((q - P.q[0]) / (P.q[1] - P.q[0]), 0, 1), sc = (P.s[0] + (P.s[1] - P.s[0]) * (0.35 * back + 0.65 * sv));
      const h = fin(ground(jx, jz), AREA227.bowl.rim);
      L.push([jx, h - 0.3, jz, yw * 6.28, sc, sp < 0.7 ? 0 : 1]);
    }
  };
  put(out.row2, A229.row2, 'row2');
  put(out.cards, A229.cards, 'cards');
  return out;
}
export const KEEP229 = { up: 0.6, pad: 0.3, ends: [2, 5.5], n: 0 };
const KQ = { d: 0, s: 0 }, KO = { x: 0, z: 0, tx: 0, tz: 1 };
export function ravineKeep229(pos, hFn) {
  if (!A229.on || !pos || !Number.isFinite(pos.x + pos.z)) return false;
  const K = KEEP229, rv = ravineAt227(pos.x, pos.z, KQ);
  if (!(rv.s > K.ends[0] && rv.s < RAVINE_LEN227 - K.ends[1]) || rv.d > AREA227.ravine.hw + AREA227.ravine.run + 3) return false;
  const floor = ravineFloor227(rv.s), h = fin(hFn(pos.x, pos.z), floor);
  if (!(h - floor > K.up)) return false;
  ravinePoint229(rv.s, KO);
  const nx = pos.x - KO.x, nz = pos.z - KO.z, nl = Math.hypot(nx, nz);
  if (!(nl > 1e-4)) return false;
  const side = (nx * -KO.tz + nz * KO.tx) >= 0 ? 1 : -1, edge = Math.max(0.5, ravineFoot229(rv.s, side) - K.pad);
  if (!(nl > edge)) return false;
  const x = KO.x + nx / nl * edge, z = KO.z + nz / nl * edge;
  if (!Number.isFinite(x + z)) return false;
  pos.x = x; pos.z = z; K.n++;
  return true;
}
export function logAway229(x, z, fits) {
  if (!A229.on) return null;
  const L = A229.logAway;
  if (!(Math.hypot(fin(x, 1e9) - L.c[0], fin(z, 1e9) - L.c[1]) < L.r)) return null;
  for (const p of L.to) if (!fits || fits(p[0], p[1])) return p;
  return null;
}
export const pathDist229 = (x, z) => Math.min(polyDist227(AREA227.path, x, z), ravineAt227(x, z).d + (ravineAt227(x, z).s > RAVINE_LEN227 - 0.5 ? 99 : 0));
export const inPool229 = (x, z) => !!poolAt227(x, z);
