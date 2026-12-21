import { VERT238, camp294, env238, topOf238, colsAt238, supportH238, seatTop247 } from './vert238.js';
import { siteOk243, LAND243, clear243 } from './rope243.js';
import { ROPE247 } from './rope247.js';
const ENV = env238;
const fin = Number.isFinite;
export function probe247(x, z, hFn) {
  const h = hFn ? hFn(x, z) : 0;
  let g = fin(h) ? h : 0;
  const arr = colsAt238(x, z);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i], dx = x - c.x, dz = z - c.z;
    if (dx * dx + dz * dz > c.r * c.r) continue;
    if (c.post243 || c.limbTree247) continue;
    let t = topOf238(c, hFn);
    if (!fin(t)) return Infinity;
    if (c.cone244 && c.r > c.cone244.r0) { const d = Math.sqrt(dx * dx + dz * dz); if (d > c.cone244.r0) t -= c.cone244.h * (d - c.cone244.r0) / (c.r - c.cone244.r0); }
    if (t > g) g = t;
  }
  return ENV.seats247 && !ENV.hooks249 ? seatTop247(x, z, g, Infinity, 0) : g;
}
export const LAND247 = { top: NaN, open: '', pushed: 0, limb: false };
function openTop247(top, lx, lz, hFn, ax, az) {
  const C = ROPE247;
  for (let i = 0; i < C.tops.length; i++) {
    const t = C.tops[i];
    const dl = Math.hypot(lx - t.x, lz - t.z), da = Math.hypot(ax - t.x, az - t.z);
    if (!(dl <= t.r) && !(da <= t.r)) continue;
    for (let k = 0; k < 2; k++) {
      let x = lx, z = lz;
      if (k === 1) { if (!(da > 1e-3)) break; const m = Math.min(da, C.topIn); x = ax + (t.x - ax) * m / da; z = az + (t.z - az) * m / da; }
      if (!(Math.hypot(x - t.x, z - t.z) <= t.r)) continue;
      const h = supportH238(x, z, top + C.topDy, hFn);
      if (!fin(h) || Math.abs(h - top) > C.topDy) continue;
      let level = true;
      for (let a = 0; a < 4 && level; a++) { const q = supportH238(x + (a === 0 ? C.topLevel : a === 1 ? -C.topLevel : 0), z + (a === 2 ? C.topLevel : a === 3 ? -C.topLevel : 0), top + C.topDy, hFn); level = fin(q) && Math.abs(q - top) <= C.topDy; }
      if (!level) continue;
      if (ENV.inBounds && !ENV.inBounds(x, z)) continue;
      if (!clear243(x, z, Math.max(h, top), hFn)) continue;
      LAND243.ok = true; LAND243.why = ''; LAND243.lx = x; LAND243.lz = z; LAND243.body = null;
      LAND247.top = Math.max(h, top); LAND247.open = t.id;
      return true;
    }
  }
  return false;
}
export function site247(top, lx, lz, hFn, ax, az) {
  LAND247.top = top; LAND247.open = ''; LAND247.pushed = 0; LAND247.limb = false;
  const S = ROPE247.on && !ENV.hooks249 ? ENV.seats247 : null;
  if (S && fin(top + lx + lz)) for (let i = 0; i < S.length; i++) {
    const s = S[i];
    if (Math.abs(s.top - top) > 0.45) continue;
    if (!(Math.hypot(lx - s.x, lz - s.z) <= s.r + 0.35) && !(fin(ax + az) && Math.hypot(ax - s.x, az - s.z) <= s.r + 0.2)) continue;
    LAND243.ok = true; LAND243.why = ''; LAND243.lx = s.x; LAND243.lz = s.z; LAND243.body = s;
    LAND247.top = s.top; LAND247.limb = true;
    return true;
  }
  if (siteOk243(top, lx, lz, hFn, ax, az)) return true;
  if (!ROPE247.on || LAND243.why !== 'wall' || !fin(top + lx + lz + ax + az) || !hFn) return false;
  if (camp294(lx, lz)) return false;
  if (openTop247(top, lx, lz, hFn, ax, az)) { ROPE247.n.open++; return true; }
  const C = ROPE247, ex = lx - ax, ez = lz - az, d = Math.hypot(ex, ez);
  if (!(d > 1e-3)) { LAND243.ok = false; LAND243.why = 'wall'; return false; }
  for (let i = 0; i < C.push.length; i++) {
    const px = lx + ex / d * C.push[i], pz = lz + ez / d * C.push[i], h = hFn(px, pz);
    if (!fin(h) || h < top - 0.3 || h - top > C.pushDy) continue;
    if (!siteOk243(h, px, pz, hFn, px, pz)) continue;
    if (LAND243.body) continue;
    LAND247.top = Math.max(top, h); LAND247.pushed = C.push[i]; C.n.pushed++;
    return true;
  }
  LAND243.ok = false; LAND243.why = 'wall';
  return false;
}
export function dropOpen247(x, z, Y, vx, vz, hFn, R) {
  if (!hFn || !R || !fin(x + z + Y + vx + vz)) return false;
  for (let s = 0.25; s <= R.edge + 1.0 + 1e-6; s += 0.25) {
    const px = x + vx * s, pz = z + vz * s, v = probe247(px, pz, hFn);
    if (!fin(v)) return false;
    if (v < Y - R.drop) {
      if (ENV.inBounds && !ENV.inBounds(px, pz)) return false;
      if (ENV.blocked && ENV.blocked(x, z, px, pz)) return false;
      const rh = ENV.reach ? ENV.reach(px, pz) : Infinity;
      if (!(hFn(px, pz) <= rh + 0.35)) return false;
      for (let t = 0.25; t <= 0.75 + 1e-6; t += 0.25) if (!fin(probe247(px + vx * t, pz + vz * t, hFn))) return false;
      return true;
    }
  }
  return false;
}
export function roofAhead247(x, z, vx, vz, hFn, far = 14) {
  if (!fin(x + z + vx + vz)) return false;
  for (let s = 1; s <= far; s += 0.5) {
    const px = x + vx * s, pz = z + vz * s, arr = colsAt238(px, pz);
    if (ENV.roof247 && ENV.roof247(px, pz)) return true;
    for (let i = 0; i < arr.length; i++) {
      const c = arr[i];
      if (c.thin || c.line || c.npc || c.low || c.rock || c.tree233 || c.tree247 || c.log || c.crag245 || c.post243 || c.fill236 || !(c.r >= 0.35)) continue;
      const dx = px - c.x, dz = pz - c.z, R = c.r + 0.3;
      if (dx * dx + dz * dz > R * R) continue;
      if (!fin(topOf238(c, hFn))) return true;
    }
  }
  return false;
}
export function why247(why, x, z, Y, vx, vz, fx, fz, A, hFn, R) {
  if (!ROPE247.on) return why;
  const N = ROPE247.n;
  if (vx > 0 && ENV.rock247 && ROPE247.lookoutExit && (why === 'none' || why === 'wall' || why === 'edge')) {
    const exit = ROPE247.lookoutExit(x, z, Y, hFn);
    if (exit) return exit;
  }
  if (why === 'lowdrop' && !dropOpen247(x, z, Y, vx, vz, hFn, R) && !dropOpen247(x, z, Y, fx, fz, hFn, R)) { N.lowdropNo++; why = A && A.low ? 'low' : A && A.small ? 'small' : 'none'; }
  if (why === 'wall' && ENV.rock247) {
    for (let s = 0.5; s <= 8; s += 0.5) if (ENV.rock247(x + vx * s, z + vz * s)) { N.crag++; return 'crag'; }
  }
  if (why === 'none' && roofAhead247(x, z, vx, vz, hFn)) { N.roof++; return 'roof'; }
  return why;
}
