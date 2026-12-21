import { FACE354 } from './face354.js';
import { coast361, cornerRock361 } from './coast361.js';
const Q360 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const CLIFF360 = {
  on: !(Q360 && ['cliff360', 'air359', 'face354', 'desert292', 'desert291', 'wide281', 'free218'].some((k) => Q360.get(k) === '0')),
  foot: 66, end: -24,
  bays: [17, 5.2, 370], nooks: [6.2, 2.1, 361],
  deep: [3.4, 1.7],
  run: [3.1, 5.4],
  round: 8,
  dip: [46, 60],
  back: [34, 47, -33, -56],
  fan: [3.3, 9.5],
  box: [53, 80, -480, -20],
  fine: [-140, -24],
  sink: 4.5, from: 54,
  blocks: { n: 13, scale: [1.5, 3.6], out: [0.6, 7.5], seed: 36001 },
  skin: { ...FACE354, line: [0, 1e-6, 0], amp: [1.6, 5], lean: 4, step: [0.62, 0.55, 0.3, 1.1] },
};
CLIFF360.broad = CLIFF360.on && !!Q360 && Q360.get('south361') === '1' && !(Q360 && ['south361', 'sea329', 'look297', 'outer297', 'desert287', 'desert285', 'desert283', 'climb294', 'vert238', 'reach240'].some((k) => Q360.get(k) === '0'));
if (CLIFF360.broad) CLIFF360.fine[0] = -480;
let FLANK = () => 0;
export const flankHost360 = (f) => { FLANK = typeof f === 'function' ? f : () => 0; };
export const flank360 = (x, z) => (CLIFF360.broad ? FLANK(x, z) : 0);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const h1 = (i, s) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const n1 = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f), a = h1(i, s); return a + (h1(i + 1, s) - a) * u; };
const n2 = (t, s) => { const i = Math.floor(t), a = h1(i, s); return a + (h1(i + 1, s) - a) * sstep(0.34, 0.66, t - i); };
export const bay360 = (z) => sstep(0.22, 0.8, n1(z / CLIFF360.bays[0], CLIFF360.bays[2]));
export const line360 = (z) => { const C = CLIFF360, [a, b] = C.deep, v = C.bays[1] * bay360(z) + C.nooks[1] * n2(z / C.nooks[0], C.nooks[2]); return C.foot - (C.broad && v > a ? a + b * (1 - Math.exp((a - v) / b)) : v); };
export const air360 = (x, z) => (CLIFF360.broad && z < -26 && x > 36 && x < 110 ? x + 18 * sstep(26, 40, -z) * sstep(36, 50, x) * (1 - sstep(70, 110, x)) : x);
export const run360 = (z) => CLIFF360.run[0] + (CLIFF360.run[1] - CLIFF360.run[0]) * bay360(z);
export const in360 = (x, z) => CLIFF360.on && x > CLIFF360.box[0] && x < CLIFF360.box[1] && z < CLIFF360.box[3] && z > CLIFF360.box[2];
export function dist360(x, z) {
  const C = CLIFF360, e = 0.6, sl = (line360(z + e) - line360(z - e)) / (2 * e);
  const a = (line360(z) - x) / Math.sqrt(1 + sl * sl), b = C.end - 1.6 * n1(x / 7, 362) - z, R = C.round;
  return a < R && b < R ? R - Math.hypot(R - a, R - b) : Math.min(a, b);
}
export function rim360(x, z) {
  const d = dist360(x, z);
  return CLIFF360.broad && z < -396 ? Math.min(d, coast361(x, z) * run360(z) / 19) : d;
}
const back360 = (x, z) => { const C = CLIFF360, k = C.broad ? sstep(C.back[2], C.back[3], z) : 0; return sstep(C.dip[0] + (C.back[0] - C.dip[0]) * k, C.dip[1] + (C.back[1] - C.dip[1]) * k, x); };
export function share360(x, z) {
  const C = CLIFF360;
  if (!(x < C.foot) || !(z < C.end)) return 0;
  const d = dist360(x, z);
  if (!(d > 0)) return 0;
  const t = d / run360(z), v = (t < 1 ? 0.68 * t + 0.32 * t * t * (3 - 2 * t) : 1) * back360(x, z);
  return Number.isFinite(v) ? v : 0;
}
export function fan360(x, z) {
  if (!in360(x, z) || z > CLIFF360.end) return 0;
  const [h, out] = CLIFF360.fan, d = dist360(x, z);
  if (!(d > -out)) return 0;
  const v = h * bay360(z) * (d < 0 ? Math.pow(1 + d / out, 1.35) : Math.max(0, 1 - d / 2)) * sstep(CLIFF360.end, CLIFF360.end - 8, z);
  return Number.isFinite(v) ? v : 0;
}
export const face360 = (x, z, pad = 0, back = pad) => { if (!in360(x, z) || !(x > CLIFF360.dip[0])) return false; const d = rim360(x, z); return d > -pad && d < run360(z) + back; };
export const head360 = (z) => (CLIFF360.broad ? sstep(-53, -47, z) : 0);
export const top360 = (x, z) => (CLIFF360.broad && in360(x, z) && dist360(x, z) > 0 ? head360(z) : 0);
export const brink360 = (x, z) => { if (!CLIFF360.broad || !in360(x, z)) return 0; const d = rim360(x, z); return d > 0 ? 1 - sstep(2.6, 3.9, d - run360(z)) : 0; };
export const rock360 = (x, z) => { if (!in360(x, z) || !(x > CLIFF360.from)) return false; const d = rim360(x, z); return d > -1 && (d < run360(z) + 2.4 || head360(z) > 0.99); };
export function sink360(x, z) {
  if (!CLIFF360.on) return 0;
  const fk = CLIFF360.broad && x > 42 && x < 66 && z < -22 ? CLIFF360.sink * sstep(0.1, 0.3, FLANK(x, z)) : 0;
  if (!(x > CLIFF360.from)) return fk;
  let v = 0.14 * sstep(60, 63, x) + 0.5 * sstep(65.6, 67, x);
  if (in360(x, z)) { const d = dist360(x, z), r = run360(z); v = Math.max(v, CLIFF360.sink * sstep(CLIFF360.from + 0.7, CLIFF360.from + 1.9, x) * sstep(-0.8, 0.5, d) * (head360(z) > 0.99 ? 1 : 1 - sstep(r + 0.4, r + 1.5, d))); }
  return Math.max(v, fk);
}
export function blocks360() {
  const B = CLIFF360.blocks, o = [], r = (i, k) => h1(i * 3.7 + k * 11.3, B.seed % 977);
  if (!CLIFF360.on) return o;
  for (let i = 0; i < B.n; i++) {
    const z = CLIFF360.end - 5 - 68 * (i + 0.15 + 0.7 * r(i, 1)) / B.n, k = r(i, 2), out = B.out[0] + (B.out[1] - B.out[0]) * k * k, sc = B.scale[0] + (B.scale[1] - B.scale[0]) * Math.pow(r(i, 3), 1.6) * (1 - 0.35 * k);
    o.push([line360(z) + out + sc * 0.5, z, sc]);
  }
  return o;
}
export const belt360 = (x, z) => CLIFF360.on && x > 44 && z < 112 && (z < -24 || x > 69);
export const beltDrop360 = (x, z, bush = false) => (face360(x, z, 0.8, 2.6) || (CLIFF360.broad && x > 42 && x < 66 && z < -22 && z > -54 && FLANK(x, z) > 0.05) || (CLIFF360.on && x > 66 && z > 60 && z < (bush ? 109 : 104)) ? 60 : 0.06);
export function land360(x, z, out) {
  const d = rim360(x, z), r = run360(z) + (CLIFF360.broad ? 2.7 * sstep(CLIFF360.back[2], CLIFF360.back[3], z) : 0);
  const hd = Math.max(head360(z), CLIFF360.broad && d > 0 && z > -54 ? sstep(0.0, 0.1, FLANK(x, z)) : 0);
  out[0] = d > 0 ? Math.max(1 - sstep(r + 0.9, r + 3.4, d), hd) : 1 - sstep(0.4, 1.9, -d);
  if (CLIFF360.broad && z < -402) out[0] = Math.max(out[0], cornerRock361(x, z));
  out[1] = 0; out[2] = 0;
  out[3] = d > r ? 0.6 * sstep(r + 0.6, r + 2.6, d) * (1 - hd) : d < 0 ? 0.5 * bay360(z) * (1 - sstep(4, 11, -d)) * sstep(0.2, 1.4, -d) : 0;
  return out;
}
export function wall360(x, z, h, lo, H, out) {
  const d = rim360(x, z), r = run360(z), g = 0.4;
  if (CLIFF360.broad && z < -402) { const q = sstep(-402, -428, z); lo += (-9 - lo) * q; H += (34 - H) * q; }
  out[0] = d > 0 ? 0.999 * clamp((h - lo) / Math.max(4, H), 0, 1) : 0;
  if (CLIFF360.broad && d > r) out[0] *= 1 - 0.36 * sstep(r + 0.3, r + 2.4, d);
  out[1] = d > 0 ? 0 : Math.max(0.85 * bay360(z) * (1 - sstep(2.5, 8.5, -d)), 0.75 * (1 - sstep(0.8, 3, -d)));
  out[2] = -4; out[3] = d < 0 ? Math.max(-6, d) : d < r ? 0.1 : Math.min(6, d - r + 0.1);
  if (CLIFF360.broad && d > r && z > -54) { const k = Math.max(sstep(0.0, 0.2, FLANK(x, z)), head360(z)); if (k > 0) out[3] += (0.1 - out[3]) * k; }
  out[4] = x; out[5] = z;
  if (d > -5 && d < r + 4) {
    const gx = (rim360(x + g, z) - rim360(x - g, z)) / (2 * g), gz = (rim360(x, z + g) - rim360(x, z - g)) / (2 * g), g2 = gx * gx + gz * gz;
    if (g2 > (z < -396 ? 0.02 : 0.2)) { out[4] = x - d * gx / g2; out[5] = z - d * gz / g2; }
  }
  return out;
}
