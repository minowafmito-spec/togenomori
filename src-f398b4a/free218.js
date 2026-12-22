import { AREA227 } from './area227-data.js';
import { WIDE281, passKeep281, backKeep281, rimDes281, desertOpen281, inDesert281, desertBounds281 } from './wide281.js';
import { DESERT291, rimDes291, desertOpen291, desertBounds291, rock291 } from './desert291.js';
import { VRC238 } from './vert238.js';
import { OUT297, outerBlocked297 } from './land297-run.js';
import { fan360, line360 } from './cliff360.js';
import { cornerS361, CORNER361_Z } from './coast361.js';
import { SOUTH361, inSouth361, passCut361, passW361, brink361, southBounds361 } from './south361.js';
import { WAY386, wayBounds386 } from './way386.js';
import { northZ373, ridgeOpen373 } from './ridge373.js';
import { SEA329, inSea329, inBay329, bankKeep329, seaBlocked329, seaBounds329 } from './sea329.js';
const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const Q218 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FREE218 = {
  on: !(Q218 && Q218.get('free218') === '0'),
  walk: { minX: -56, maxX: 56, minZ: -23.5, maxZ: 92 },
  ridge: { x: 56, south: -23.5, north: 101, gap: [-31, 39], gapW: 3, h: 4.6, w: 4.2, jit: 1.3, crest: 0.15, fall: [105.2, 107.9] },
  clamp: { minX: -67, maxX: 67, minZ: -31, gorge: [-70, 48], maxZ: AREA227.on ? AREA227.maxZ : 296, offMaxZ: 104 },
  slopeBlock: 0.95, slopeTol: 0.012, rimCap: 0.9,
  closures: [[-32.6, 104.0, 118.6], [40.6, 104.0, 118.6]],
  n: { blocked: 0, slid: 0, stayed: 0 },
};
export const LAKE218 = {
  on: FREE218.on,
  x: -40, z: 48, r: 12.5,
  lobes: [[2, 0.06, 0.9], [3, 0.07, 2.4], [5, 0.04, 4.1], [7, 0.022, 1.3]],
  depth: 1.65, shelf: 0.42, shelfU: [0.74, 0.97], deepU: [0.3, 0.72],
  drop: 0.3, bank: 0.32, bankFar: 4, soft: 0.25,
  block: 0.78, wade: 0.62, wadeD: [0.04, 0.45],
  W: NaN, rMax: 0,
  spur: { pts: [[1.1, 34.6], [-5.5, 36.6], [-12, 38.8], [-18.5, 41.0], [-24, 42.9], [-29.5, 44.6]], w: 0.75, grass: 1.7 },
};
LAKE218.rMax = LAKE218.r * (1 + LAKE218.lobes.reduce((a, l) => a + Math.abs(l[1]), 0));
const jit = (t, s) => 0.5 + 0.5 * (0.6 * Math.sin(t * 0.13 + s) + 0.4 * Math.sin(t * 0.31 + s * 2.1));
export const LAND218 = { on: FREE218.on, gully: 1.5, footKeep: [0.5, 3.6], w: 4.5, wVar: 0.3, knob: 0.16 };
const faceD = (d, t, s) => {
  if (!LAND218.on || !(d > LAND218.footKeep[0])) return d;
  const g = 0.62 * Math.sin(t * 0.24 + s * 1.7) + 0.38 * Math.sin(t * 0.57 + s * 4.3);
  return d - LAND218.gully * Math.max(0, g) * sstep(LAND218.footKeep[0], LAND218.footKeep[1], d);
};
const faceW = (t, s) => LAND218.on ? LAND218.w * (1 + LAND218.wVar * (0.5 + 0.5 * Math.sin(t * 0.083 + s * 2.9))) : FREE218.ridge.w;
const faceK = (d, t, s) => sstep(0, faceW(t, s), faceD(d, t, s));
export function rimRise218(x, z, old = false) {
  const F = FREE218, R = F.ridge;
  if (!F.on || !Number.isFinite(x + z)) return 0;
  if (!old && (inBay329(x, z) || inSouth361(x, z))) return 0;
  const sx = x > 0 ? 1.1 : 2.7;
  const side = Math.abs(x) - (R.x + R.jit * jit(z, sx));
  const south = R.south - R.jit * jit(x, 0.4) - z;
  const gapD = Math.max(R.gap[0] - x, x - R.gap[1]);
  const north = z - (R.north + R.jit * jit(x, 3.3));
  let k = Math.max(faceK(side, z, sx) * (x > 0 ? passKeep281(z) : 1), faceK(south, x, 0.4), gapD > 0 ? faceK(north, x, 3.3) * sstep(0, R.gapW, gapD) : 0);
  const des = WIDE281.on && x > 0 ? rimDes291(x, z, false, old) + (old ? 0 : fan360(x, z)) : 0;
  if (WIDE281.on && x > 0) k *= backKeep281(x);
  if (!old && x < -50) k *= bankKeep329(x, z);
  if (!old && z < -18 && x > 0 && x < 30) k = passCut361(k, x, z, R.h);
  if (!(k > 0)) return des;
  const crest = 1 + R.crest * Math.sin(x * 0.21 + z * 0.17) * Math.sin(z * 0.29 - x * 0.11 + 1.3);
  const knob = LAND218.on ? LAND218.knob * 4 * k * (1 - k) * Math.sin(x * 0.71 + z * 0.37 + 0.6) * Math.sin(z * 0.83 - x * 0.29 + 2.1) : 0;
  const v = (R.h * k * crest + knob) * (1 - sstep(R.fall[0], R.fall[1], z));
  return Number.isFinite(v) ? Math.max(0, v) + des : des;
}
export function rimSlope218(x, z) {
  if (!FREE218.on || !Number.isFinite(x + z)) return 0;
  const e = 0.4, gx = rimRise218(x + e, z) - rimRise218(x - e, z), gz = rimRise218(x, z + e) - rimRise218(x, z - e);
  const g = Math.hypot(gx, gz) / (2 * e);
  return Number.isFinite(g) ? g : 0;
}
export function lakeShoreR218(a) {
  let k = 1;
  for (const [n, amp, ph] of LAKE218.lobes) k += amp * Math.sin(n * a + ph);
  return LAKE218.r * k;
}
export function lakeU218(x, z) {
  const L = LAKE218;
  if (!L.on) return 9;
  const dx = x - L.x, dz = z - L.z, d2 = dx * dx + dz * dz;
  if (!(d2 < (L.rMax + 1) * (L.rMax + 1))) return 9;
  const u = Math.sqrt(d2) / lakeShoreR218(Math.atan2(dz, dx));
  return Number.isFinite(u) ? u : 9;
}
export function lakeDepthU218(u) {
  const L = LAKE218;
  if (!(u < 1)) return 0;
  return L.shelf * (1 - sstep(L.shelfU[0], L.shelfU[1], u)) + (L.depth - L.shelf) * (1 - sstep(L.deepU[0], L.deepU[1], u));
}
export function lakeSetLevel218(h0) {
  const L = LAKE218;
  let lo = Infinity;
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2, R = lakeShoreR218(a);
    const h = h0(L.x + Math.cos(a) * R, L.z + Math.sin(a) * R);
    if (Number.isFinite(h)) lo = Math.min(lo, h);
  }
  L.W = Number.isFinite(lo) ? lo - L.drop : 0;
  return L.W;
}
export function lakeCarve218(x, z, h) {
  const L = LAKE218;
  if (!L.on) return h;
  const dx = x - L.x, dz = z - L.z, d2 = dx * dx + dz * dz, reach = L.rMax + 9;
  if (!(d2 < reach * reach) || !Number.isFinite(L.W)) return h;
  const d = Math.sqrt(d2), R = lakeShoreR218(Math.atan2(dz, dx)), u = d / R;
  const out = d - R;
  const c = u < 1 ? L.W - lakeDepthU218(u) : L.W + L.bank * out + 0.5 * Math.max(0, out - L.bankFar) ** 2;
  if (!Number.isFinite(c) || c > h + L.soft) return h;
  const k = L.soft, s = Math.max(k - Math.abs(h - c), 0) / k;
  return Math.min(h, c) - s * s * k * 0.25;
}
export function lakeDepth218(x, z, hFn) {
  const L = LAKE218;
  if (!L.on || !Number.isFinite(L.W) || !(lakeU218(x, z) < 1.05)) return -9;
  const v = L.W - hFn(x, z);
  return Number.isFinite(v) ? v : -9;
}
export function lakeWadeK218(depth) {
  const L = LAKE218;
  if (!(depth > L.wadeD[0])) return 1;
  return 1 - (1 - L.wade) * sstep(L.wadeD[0], L.wadeD[1], depth);
}
export function lakePush218(pos, radius = 0) {
  const L = LAKE218;
  if (!L.on || !Number.isFinite(pos.x + pos.z + radius)) return false;
  const dx = pos.x - L.x, dz = pos.z - L.z, d = Math.hypot(dx, dz);
  if (!(d < L.rMax)) return false;
  const R = lakeShoreR218(Math.atan2(dz, dx)), ub = blockU218();
  const lim = R * ub + radius;
  if (!(d < lim)) return false;
  const k = d > 1e-4 ? lim / d : 0;
  if (k === 0) { pos.x = L.x + lim; return true; }
  pos.x = L.x + dx * k; pos.z = L.z + dz * k;
  return true;
}
let UB = NaN;
export function blockU218() {
  if (Number.isFinite(UB)) return UB;
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (lakeDepthU218(m) > LAKE218.block) lo = m; else hi = m; }
  UB = (lo + hi) / 2;
  return UB;
}
export function spurD218(x, z) {
  const P = LAKE218.spur.pts;
  if (!LAKE218.on) return 99;
  let best = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const [ax, az] = P[i], [bx, bz] = P[i + 1], vx = bx - ax, vz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
    const d = Math.hypot(x - ax - vx * t, z - az - vz * t);
    if (d < best) best = d;
  }
  return best;
}
export function free218Blocked(ax, az, bx, bz, hFn, swim = false) {
  if (!FREE218.on) return false;
  const d = Math.hypot(bx - ax, bz - az);
  if (!(d > 1e-5) || !Number.isFinite(d)) return false;
  if (inSea329(bx, bz) || inSea329(ax, az)) {
    let ha = hFn(ax, az);
    if (VRC238.own && VRC238.feetY > ha) ha = VRC238.feetY;
    return seaBlocked329(ax, az, bx, bz, ha, hFn(bx, bz), d, VRC238.grade > 0 ? VRC238.grade : FREE218.slopeBlock, FREE218.slopeTol * Math.min(1, d / 0.08), swim, hFn, OUT297.ride);
  }
  const bay = SOUTH361.on && bz < CORNER361_Z && bx > 53.9, rb = rimRise218(bx, bz) * (bay ? 1 - cornerS361(bx, bz) : 1), ra = rimRise218(ax, az) * (bay ? 1 - cornerS361(ax, az) : 1);
  if (rb > 1e-3 || ra > 1e-3) {
    if (OUT297.ride.on && SOUTH361.on && bz < -22 && bz > -440 && ax > 52) {
      const lb = brink361(bz);
      if (bx > lb - 1) { if (ax <= brink361(az) - 1) return true; }
      else if (bx > lb - 3.2) { const hb = hFn(bx, bz); return hb < hFn(lb - 3.2, bz) - 0.6 && hb < hFn(ax, az); }
    }
    if (rb > FREE218.rimCap && rb > ra && !VRC238.own && !(OUT297.ride.on && (passW361(bx, bz) > 0.84 || (SOUTH361.on && bz < -22 && bz > -440 && bx > 52 && bx < brink361(bz) + 0.5) || (WAY386.on && ridgeOpen373(bx, bz))))) return true;
    let ha = hFn(ax, az); const hb = hFn(bx, bz);
    if (VRC238.own && VRC238.feetY > ha) ha = VRC238.feetY;
    if (hb - ha > (VRC238.grade > 0 ? VRC238.grade : FREE218.slopeBlock) * d + FREE218.slopeTol * Math.min(1, d / 0.08)) return true;
  }
  if (DESERT291.on && !(rb > 1e-3 || ra > 1e-3) && (rock291(bx, bz) || rock291(ax, az))) {
    if (hFn(bx, bz) - hFn(ax, az) > (VRC238.grade > 0 ? VRC238.grade : FREE218.slopeBlock) * d + FREE218.slopeTol * Math.min(1, d / 0.08)) return true;
  }
  if (OUT297.on && (bx > OUT297.ridge || ax > OUT297.ridge)) {
    let ha = hFn(ax, az);
    if (VRC238.own && VRC238.feetY > ha) ha = VRC238.feetY;
    if (outerBlocked297(ax, az, bx, bz, ha, hFn(bx, bz), d, VRC238.grade > 0 ? VRC238.grade : FREE218.slopeBlock, FREE218.slopeTol * Math.min(1, d / 0.08), swim, hFn)) return true;
  }
  if (LAKE218.on && !swim && lakeU218(bx, bz) < 1) {
    const db = lakeDepth218(bx, bz, hFn);
    if (db > LAKE218.block && db > lakeDepth218(ax, az, hFn)) return true;
  }
  return false;
}
export function free218Step(pos, lx, lz, hFn, swim = false) {
  if (!FREE218.on || !Number.isFinite(pos.x + pos.z + lx + lz)) return 0;
  const dx = pos.x - lx, dz = pos.z - lz;
  if (!(dx * dx + dz * dz < 2.25)) return 0;
  if (!free218Blocked(lx, lz, pos.x, pos.z, hFn, swim)) return 0;
  FREE218.n.blocked++;
  const e = 0.3, gx = hFn(lx + e, lz) - hFn(lx - e, lz), gz = hFn(lx, lz + e) - hFn(lx, lz - e), gl = Math.hypot(gx, gz);
  if (gl > 1e-4 && Number.isFinite(gl)) {
    const tx = -gz / gl, tz = gx / gl, along = dx * tx + dz * tz, sx = lx + tx * along, sz = lz + tz * along;
    if (!free218Blocked(lx, lz, sx, sz, hFn, swim)) { pos.x = sx; pos.z = sz; FREE218.n.slid++; return 1; }
  }
  if (!free218Blocked(lx, lz, pos.x, lz, hFn, swim)) { pos.z = lz; FREE218.n.slid++; return 1; }
  if (!free218Blocked(lx, lz, lx, pos.z, hFn, swim)) { pos.x = lx; FREE218.n.slid++; return 1; }
  pos.x = lx; pos.z = lz; FREE218.n.stayed++;
  return 2;
}
export function free218Bounds(z, out, valleyOff = false, x = NaN) {
  if (SOUTH361.on && z < -27 && x > 46 && x < line360(z) - 0.2) { out.maxX = 72; out.maxZ = 296; return southBounds361(out, x, z); }
  if (inDesert281(x)) return desertBounds291(out, x, z);
  const C = FREE218.clamp;
  const gorge = !valleyOff && z > 108;
  out.minX = gorge ? C.gorge[0] : C.minX;
  out.maxX = gorge ? C.gorge[1] : C.maxX;
  out.minZ = C.minZ;
  out.maxZ = valleyOff ? C.offMaxZ : C.maxZ;
  if (gorge && WAY386.on) wayBounds386(out, x, z, northZ373, C.maxX);
  if (SOUTH361.on && z < -27 && (x >= SOUTH361.x0 || z < SOUTH361.bay)) return southBounds361(out, x, z);
  if (SEA329.on && x < -50) seaBounds329(out, x, z);
  return out;
}
export function free218Open(x, z, pad = 0) {
  if (!FREE218.on) return false;
  if (SOUTH361.on && z < SOUTH361.z1 && x > SOUTH361.x0 && x < SOUTH361.x1 && z > SOUTH361.bounds.z0 + 16 - pad) return true;
  if (WIDE281.on && x > 0 && desertOpen291(x, z, pad)) return true;
  const R = FREE218.ridge;
  if (Math.abs(x) > R.x + 1.5 + pad || z < R.south - 1.5 - pad) return false;
  if (z < R.north + 1.5 + pad) return true;
  return x > R.gap[0] - 2 - pad && x < R.gap[1] + 2 + pad && z < 120;
}
