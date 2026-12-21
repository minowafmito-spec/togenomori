import { TRAP267 } from './trap267-data.js';
import { laneClear266 } from './trap266-data.js';
const Q268 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const TRAP268 = {
  on: TRAP267.on && !/[?&]trap268=0\b/.test(Q268),
  legs: { off: ['caught', 'stun', 'dead', 'gone', 'off'], tellFree: 'LegFR' },
  step: { sound: 0.7 },
  flash: { gain: 0.035, fade: 6 },
  cut: { y: 0.42 },
  lens: { dist: 3.6, dists: [3.4, 4.2, 5, 5.8], seen: 0.8, pitches: [0.24, 0.36, 0.48, 0.6, 0.74], fov0: 55, d0: 5, per: 3.2, min: 40, ease: 3, half: 0.4, look: 0.45, y: 0.4 },
  lane: { reach: 0.9, min: 4.5, rings: [0, 6.5, 8, 5], angs: [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.2], trot: 8, speed: 3.4, slack: 0.7, pad: 0.3,
    aims: [0, 0.6, -0.6, 1.0, -1.0], aimCost: 1.5, past: 0.6 },
};
export function fov268(d) {
  const L = TRAP268.lens;
  return clamp(L.fov0 - (fin(d, L.d0) - L.d0) * L.per, L.min, L.fov0);
}
function open(x, z, cols, rad) {
  if (!Array.isArray(cols)) return true;
  for (const c of cols) { if (c && c.r > 0 && Math.hypot(c.x - x, c.z - z) < c.r + rad) return false; }
  return true;
}
export function clearSpot268(bx, bz, hx, hz, cols, rad) {
  const L = TRAP268.lane;
  if (!Number.isFinite(bx + bz + hx + hz)) return null;
  const dx = hx - bx, dz = hz - bz, d = Math.hypot(dx, dz);
  if (!(d > 0.5)) return null;
  const need = d - L.reach;
  if (laneClear266(bx, bz, dx / d, dz / d, need, cols, rad) >= need - 1e-6) return null;
  const base = Math.atan2(bx - hx, bz - hz);
  let best = null, bs = -Infinity;
  for (const R0 of L.rings) {
    const R = R0 > 0 ? R0 : d;
    if (R < L.min) continue;
    for (const a of [0, ...L.angs]) for (const s of a ? [1, -1] : [1]) {
      const ang = base + a * s, x = hx + Math.sin(ang) * R, z = hz + Math.cos(ang) * R;
      if (!open(x, z, cols, rad)) continue;
      const tx = x - bx, tz = z - bz, tl = Math.hypot(tx, tz);
      if (tl > L.trot) continue;
      if (tl > 0.05 && laneClear266(bx, bz, tx / tl, tz / tl, tl, cols, rad) < tl - 1e-6) continue;
      const ux = -Math.sin(ang), uz = -Math.cos(ang);
      for (const o of L.aims) {
        const ax = hx + uz * o, az = hz - ux * o, ex = ax - x, ez = az - z, el = Math.hypot(ex, ez);
        if (!(el > 0.5)) continue;
        const run = o ? el + L.past : el - L.reach;
        if (laneClear266(x, z, ex / el, ez / el, run, cols, rad + L.pad) < run - 1e-6) continue;
        const sc = -tl - a * 0.6 - Math.abs(o) * L.aimCost;
        if (sc > bs) { bs = sc; best = { x, z, run, trot: tl, ox: ax - hx, oz: az - hz }; }
      }
    }
  }
  return best;
}
export const trotMax268 = (trot) => fin(trot) / TRAP268.lane.speed + TRAP268.lane.slack;
export function runAt268(bx, bz, hx, hz, cols, rad, ox = 0, oz = 0) {
  const L = TRAP268.lane, side = Math.hypot(fin(ox), fin(oz)) > 1e-3, ax = hx + fin(ox), az = hz + fin(oz);
  const dx = ax - bx, dz = az - bz, d = Math.hypot(dx, dz);
  if (!(d > 0.5) || !Number.isFinite(d)) return 0;
  const want = side ? d + L.past : d - L.reach;
  return Math.min(want, laneClear266(bx, bz, dx / d, dz / d, want + 1, cols, rad));
}
export function legW268(state, leg) {
  if (TRAP268.legs.off.includes(state)) return 0;
  if (state === 'tell' && leg === TRAP268.legs.tellFree) return 0;
  return 1;
}
