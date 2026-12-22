import { SEA329, STACKS329, POOL329, seaH329, rockAt329, rocky329, shoreAt329, inSea329 } from './sea329.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LEVEL = -9;
export const hash330 = (a, b, c = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, z, s) { x /= s; z /= s; const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), k = Math.round(s * 10); return (hash330(i, j, k) * (1 - a) + hash330(i + 1, j, k) * a) * (1 - b) + (hash330(i, j + 1, k) * (1 - a) + hash330(i + 1, j + 1, k) * a) * b; }
export const GATE330 = { x: -231.5, z: -47, yaw: 1.27, k: 1.5, clear: 7.6, shrine: [0.3, -6.4], pearl: [0.2, -5.1], boat: [4.9, -2.6] };
export function at330(lx, lz) { const c = Math.cos(GATE330.yaw), s = Math.sin(GATE330.yaw); return [GATE330.x + lx * c + lz * s, GATE330.z - lx * s + lz * c]; }
const AT = at330(GATE330.boat[0], GATE330.boat[1]), AP = at330(GATE330.pearl[0], GATE330.pearl[1]);
export const WRECK330 = { x: AT[0], z: AT[1], yaw: 0.55, roll: 0.5, pitch: 0.1, sink: 0.12 };
export const SOLID330 = [[-1.5 * GATE330.k, 0, 0.42, 2.94 * GATE330.k], [1.5 * GATE330.k, 0, 0.42, 2.94 * GATE330.k], [GATE330.shrine[0], GATE330.shrine[1], 0.8, 2.1]].map(([x, z, r, h]) => { const p = at330(x, z); return [p[0], p[1], r, seaH329(p[0], p[1]) + h]; });
export function out330(p, y, r = 0.3) {
  let hit = false;
  for (const q of SOLID330) { const dx = p.x - q[0], dz = p.z - q[1], d = Math.hypot(dx, dz), R = q[2] + r; if (d < R && y + 0.5 < q[3]) { const k = d > 1e-4 ? R / d : 0; p.x = q[0] + (k ? dx * k : R); p.z = q[1] + dz * k; hit = true; } }
  return hit;
}
const SH = [0, 0, 0];
export function weed330(x, z, out = [0, 0]) {
  out[0] = out[1] = 0;
  if (!inSea329(x, z) || x > -138) return out;
  const d = LEVEL - seaH329(x, z);
  if (!(d > 1.1 && d < 11)) return out;
  let near = 9; for (const s of STACKS329) near = Math.min(near, Math.hypot(x - s.x, z - s.z) - s.r);
  if (near < 0.2 || Math.hypot(x - GATE330.x, z - GATE330.z) < GATE330.clear || Math.hypot(x - WRECK330.x, z - WRECK330.z) < 3.4) return out;
  const rock = Math.max(rockAt329(x, z) ? 1 : 0, 1 - sstep(1.2, 4.6, near)), pool = Math.hypot(-x - POOL329.E, z - POOL329.z) < POOL329.r + 1;
  const reef = rocky329(z, -x) * (1 - sstep(9, 21, shoreAt329(x, z, SH)[0]));
  const n = noise(x, z, 17) * 0.62 + noise(x + 40, z - 70, 6) * 0.38;
  if (!pool) out[0] = (1 - rock) * sstep(1.6, 2.5, d) * (1 - sstep(5.2, 7.4, d)) * sstep(0.46, 0.6, n);
  out[1] = (Math.max(rock * 0.8, 0.6 * reef) + 0.12 * sstep(0.62, 0.72, noise(x - 90, z, 9))) * sstep(1.1, 1.9, d) * (1 - sstep(6.5, 9.5, d)) * sstep(0.3, 0.55, noise(x, z + 33, 5)) * (pool ? 0.5 : 1);
  return out;
}
export const SHOAL330 = [
  [-199, -8, 7, 1.7, 44, 0.27, [1.0, 1.12, 1.3], 0.8], [-206, 56, 8, 2.2, 44, 0.24, [0.95, 1.2, 1.25], 0.9], [-207, -142, 6, 2.4, 34, 0.3, [1.25, 1.1, 0.7], 0.7],
  [-272, 30, 7, 2.6, 44, 0.27, [1.0, 1.12, 1.3], 0.8], [-214, 158, 7, 2.2, 34, 0.3, [1.25, 1.1, 0.7], 0.7], [-139, 181, 4, 3.0, 20, 0.2, [0.8, 1.05, 1.25], 0.45], [-234.4, -47.9, 7, 3.2, 44, 0.25, [0.95, 1.2, 1.25], 0.85],
];
export const GAME330 = [
  [-203, -2, 0.7, 'mebaru'], [-204, -24, 0.8, 'kurodai'], [-203, -123, 0.9, 'kurodai'], [-218, -119, 0.7, 'mebaru'], [-201, -164, 1.0, 'kurodai'], [-277, 6, 0.9, 'kurodai'], [-272, 38, 0.8, 'mebaru'],
  [-216, 141, 0.9, 'kurodai'], [-222, 154, 0.7, 'mebaru'], [-210, 226, 1.0, 'suzuki'], [-133, 178, 1.4, 'mebaru'], [-229, -44, 0.9, 'kurodai'], [-238, -92, 1.6, 'suzuki'], [-206, 72, 0.8, 'mebaru'],
];
export const THRUST330 = { reach: 2.15, cone: 0.72, high: 1.3, back: 95 };
export const alarm330 = (v, fast) => 1.15 + 1.0 * clamp(fin(v) / 1.75, 0, 1.6) + (fast ? 0.6 : 0);
export function struck330(x, y, z, fx, fz, list, T = THRUST330) {
  let best = null, bd = T.reach;
  for (const f of list) {
    if (f.gone > 0) continue;
    const dx = f.x - x, dz = f.z - z, h = Math.hypot(dx, dz), dy = f.y - y, d = Math.hypot(h, dy);
    if (d > bd || Math.abs(dy) > T.high || (h > 0.5 && (dx * fx + dz * fz) / h < T.cone)) continue;
    bd = d; best = f;
  }
  return best;
}
export const PEARL330 = { gain: 3, reach: 1.9, list: [
  [-192.5, -6], [-203, 78], [-197.5, 41], [-209.8, -121.5], [-200.5, -168.5], [AP[0], AP[1]], [-279.5, 20], [-217.8, 153.5], [-211.5, 236], [-134.6, 182.6], [-166, 182.4], [-316, -38],
] };
export const pearls330 = (mask) => { let n = 0; for (let m = fin(mask) & ((1 << PEARL330.list.length) - 1); m; m >>= 1) n += m & 1; return n; };
export const breathMax330 = (mask, base = 45) => base + PEARL330.gain * pearls330(mask);
export function pearlNear330(x, y, z, mask) {
  let best = -1, bd = PEARL330.reach;
  PEARL330.list.forEach(([px, pz], i) => { if (mask >> i & 1) return; const d = Math.hypot(px - x, pz - z, (seaH329(px, pz) - y) * 0.7); if (d < bd) { bd = d; best = i; } });
  return best;
}
export function cleanDive330(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  const p = Math.floor(clamp(fin(Number(s.p)), 0, (1 << PEARL330.list.length) - 1)), n = Math.floor(clamp(fin(Number(s.n)), 0, 99999)), deep = Math.round(clamp(fin(Number(s.deep)), 0, 60) * 10) / 10;
  return p || n || deep ? { p, n, deep } : null;
}
export const seaOn330 = SEA329.on;
