import { env238, probeH238, seatTop247 } from './vert238.js';
import { landOk240 } from './reach240.js';
import { clear243 } from './rope243.js';
import { probe247 } from './rope247-land.js';
import { LIMB249, far249, side249, partAt249 } from './limb249.js';
import { FIX252, trunkLine252 } from './fix252.js';
const ENV = env238;
const fin = Number.isFinite;
const SIDE = [0, 0];
export function limbAnchor249(x, z, Y, vx, vz, e0, hFn, out, C) {
  const L = ENV.hooks249;
  if (!LIMB249.on || !L || !L.length || !hFn || !fin(x + z + Y + vx + vz)) return out;
  const P = LIMB249.hook, hy = Y + C.hand, cosF = Math.cos(P.fan), el0 = fin(e0) ? e0 : 0;
  for (let i = 0; i < L.length; i++) {
    const S = L[i], s = S.seat;
    if (Math.abs(s.x - x) > C.range || Math.abs(s.z - z) > C.range) continue;
    if (!(s.top - Y >= P.up)) continue;
    side249(S, x, z, SIDE);
    const ax = SIDE[0], az = SIDE[1], ex = ax - x, ez = az - z, d = Math.hypot(ex, ez), ay = s.top + 0.05;
    if (!(d >= P.d)) continue;
    const dist = Math.hypot(d, ay - hy);
    if (!(dist <= C.range)) continue;
    const dx = ex / d, dz = ez / d, cs = dx * vx + dz * vz, el = Math.atan2(ay - hy, d);
    if (!(cs >= cosF) || Math.abs(el - el0) > P.el) continue;
    const sc = Math.acos(Math.min(1, cs)) + Math.abs(el - el0) * C.score.el + dist * C.score.dist - P.bonus;
    const sx = s.x - x, sz = s.z - z;
    const pastSeat = out.ok && dist < out.dist && Math.abs(sx * vz - sz * vx) <= s.hw;
    if (!(sc < out.score) && !pastSeat) continue;
    if (far249(S, x, z, ax, az)) {
      out.far249 = true; LIMB249.n.far++;
      if (pastSeat) {
        out.ok = false; out.kind = ''; out.pt = out.soft = out.limb = false;
        out.score = sc;
      }
      continue;
    }
    if (!(sc < out.score)) continue;
    if (trunkLine252(L, x, z, ax, az, S)) { out.far249 = true; FIX252.n.trunkNo++; continue; }
    let seen = true;
    for (let t = C.step * 2; t < d - 0.3; t += C.step * 2) {
      const v = probe247(x + dx * t, z + dz * t, hFn);
      if (!(v <= hy + (ay - hy) * (t / d) + P.sight)) { seen = false; break; }
    }
    if (!seen) continue;
    out.ok = true; out.kind = 'up'; out.score = sc; out.ax = ax; out.ay = ay; out.az = az;
    out.lx = s.x; out.lz = s.z; out.top = s.top; out.dx = dx; out.dz = dz; out.sLip = d; out.dist = dist;
    out.pt = false; out.back = 0; out.soft = false; out.limb = true; out.far249 = false;
    LIMB249.n.hooks++;
  }
  return out;
}
export function limbRappel249(x, z, Y, vx, vz, hFn, out, R) {
  if (!LIMB249.on || !ENV.hooks249 || !hFn || !fin(x + z + Y + vx + vz)) return false;
  const p = partAt249(ENV.hooks249, x, Y, z);
  if (!p) return false;
  const S = p.limb249, C = LIMB249.rappel;
  const lat = -(x - p.x) * S.uz + (z - p.z) * S.ux, vl = -vx * S.uz + vz * S.ux, va = vx * S.ux + vz * S.uz;
  const sg = vl >= 0 ? 1 : -1, tipFirst = va > Math.cos(C.tip);
  for (let i = 0; i < 3; i++) {
    const k = tipFirst ? (i + 2) % 3 : i;
    let nx, nz, sLip, sFoot;
    if (k < 2) {
      const g = k === 0 ? sg : -sg;
      nx = -S.uz * g; nz = S.ux * g;
      sLip = Math.max(0, p.hw - lat * g + C.lip); sFoot = sLip + C.foot;
    } else {
      const al = (S.tip.x - x) * S.ux + (S.tip.z - z) * S.uz;
      nx = S.ux; nz = S.uz; sLip = Math.max(0, al + S.tip.r + C.lip); sFoot = sLip + C.foot;
    }
    const fx = x + nx * sFoot, fz = z + nz * sFoot, fy = probeH238(fx, fz, hFn);
    if (!fin(fy)) continue;
    const down = Y - fy;
    if (!(down >= R.min) || !(down <= R.max)) continue;
    if (ENV.inBounds && !ENV.inBounds(fx, fz)) continue;
    if (ENV.reach && !landOk240(NaN, hFn(fx, fz), ENV.reach(fx, fz))) continue;
    if (!clear243(fx, fz, fy, hFn)) continue;
    out.ok = true; out.kind = 'rappel'; out.score = 0; out.ax = x + nx * sLip; out.ay = Y + 0.03; out.az = z + nz * sLip;
    out.lx = fx; out.lz = fz; out.top = fy; out.dx = nx; out.dz = nz; out.sLip = sLip; out.dist = Math.hypot(sFoot - sLip, down);
    out.fx = fx; out.fy = fy; out.fz = fz; out.sFoot = sFoot; out.pt = false; out.back = 0; out.soft = false; out.limb = true;
    LIMB249.n.rappels++;
    if (k === 2) LIMB249.n.tip++;
    return true;
  }
  return false;
}
export function limbFloor249(x, z, g, y) {
  if (!LIMB249.on || !fin(y)) return g;
  return seatTop247(x, z, g, y + 0.12, 0.04);
}
