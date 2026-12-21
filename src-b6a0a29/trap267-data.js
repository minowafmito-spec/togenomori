import { TRAP266, rayBlocked266, laneClear266 } from './trap266-data.js';
const Q267 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const TRAP267 = {
  on: TRAP266.on && !/[?&]trap267=0\b/.test(Q267),
  back: { gores: 1, dist: 5.5, speed: 4.4, max: 1.7, offs: [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5], turn: 9 },
  charge: { trail: 0.055, slump: 2, slumpSize: 0.95, dust: 3, dustSize: 1.5, clod: 2, launch: 16, launchSlump: 3, launchClod: 8, trauma: 0.2, traumaR: 18, rake: 2 },
  view: { yaws: [0.3, 0.45, 0.62, 0.8, 1.0], half: 0.5, ease: 5, rate: 2.4, letGo: 0.6, every: 0.2, near: 24, pad: 0.25, pitch: [0.25, 0.85], up: [0.62, 0.78] },
  wire: { r: 0.0125, color: 0xe4e8ec, emissive: 0x2a2e33, rough: 0.3, metal: 0.4, n: 6, len: 1.2, noose: 0.06, nooseUp: 0.05, px: 0.0022, kMax: 2.6 },
  held: { full: 0.99, sag: 0.3 },
};
export function backSpot267(bx, bz, hx, hz, cols, rad) {
  const K = TRAP267.back, dx = bx - hx, dz = bz - hz, d = Math.hypot(dx, dz);
  if (!Number.isFinite(bx + bz + hx + hz)) return null;
  const a0 = d > 1e-3 ? Math.atan2(dx, dz) : 0, run = Math.max(1, K.dist - d);
  for (const o of K.offs) {
    const a = a0 + o, ux = Math.sin(a), uz = Math.cos(a);
    if (laneClear266(bx, bz, ux, uz, run, cols, rad) >= run) return { x: bx + ux * run, z: bz + uz * run };
  }
  return null;
}
export const backs267 = (gores, dist, reach) => fin(gores) >= TRAP267.back.gores && fin(dist, 99) < fin(reach, 0);
export const blowCost267 = (charge, blow) => (fin(charge) >= TRAP267.held.full ? 0 : fin(blow));
export function seen267(h, b, yaw, pitch, dist, cols) {
  const V = TRAP267.view;
  if (!h || !b || !Number.isFinite(h.x + h.z + b.x + b.z + yaw)) return false;
  const p = clamp(fin(pitch, 0.4), V.pitch[0], V.pitch[1]), cp = Math.cos(p), D = fin(dist, 6), hy = fin(h.y) + 1.45;
  const cx = h.x + Math.sin(yaw) * cp * D, cz = h.z + Math.cos(yaw) * cp * D, cy = hy + Math.sin(p) * D;
  const off = Math.abs(wrap(Math.atan2(b.x - cx, b.z - cz) - Math.atan2(h.x - cx, h.z - cz)));
  if (off > V.half) return false;
  const ex = b.x - cx, ez = b.z - cz, l2 = ex * ex + ez * ez;
  if (l2 > 1e-6) {
    const t = ((h.x - cx) * ex + (h.z - cz) * ez) / l2;
    if (t > 0 && t < 1) { const px = cx + ex * t - h.x, pz = cz + ez * t - h.z; if (px * px + pz * pz < 0.45 * 0.45) return false; }
  }
  return !rayBlocked266(cx, cy, cz, b.x, fin(b.y) + 0.45, b.z, cols, V.pad);
}
export function fightView267(h, b, yawNow, pitch, dist, cols, out = { yaw: 0, pitch: 0, seen: 0, need: false }) {
  const V = TRAP267.view, p0 = clamp(fin(pitch, 0.4), V.pitch[0], V.pitch[1]);
  out.yaw = fin(yawNow); out.pitch = p0; out.seen = 0; out.need = false;
  if (!h || !b || !Number.isFinite(h.x + h.z + b.x + b.z)) return out;
  if (seen267(h, b, out.yaw, p0, dist, cols)) { out.seen = 1; return out; }
  out.need = true;
  const base = Math.atan2(h.x - b.x, h.z - b.z);
  let best = -Infinity;
  for (const p of [p0, ...V.up]) {
    if (p < p0 && best > -Infinity) break;
    for (const o of V.yaws) for (const s of [1, -1]) {
      const yaw = base + o * s;
      if (!seen267(h, b, yaw, p, dist, cols)) continue;
      const sc = -Math.abs(wrap(yaw - out.yaw)) - o * 0.4 - Math.abs(p - p0);
      if (sc > best) { best = sc; out.yaw = wrap(yaw); out.pitch = p; out.seen = 1; }
    }
    if (best > -Infinity) break;
  }
  return out;
}export { clamp as clamp267, wrap as wrap267 };
