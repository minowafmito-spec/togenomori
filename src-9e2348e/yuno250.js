import { AREA227, ravineAt227, poolAt227 } from './area227-data.js';
import { A230, rimFoot230, profile230, wallTop230, tAt230 } from './area230-data.js';
import { hash229 } from './area229-data.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const YUNO250 = {
  on: A230.on && !/[?&]yuno250=0\b/.test(Q),
  glb: false,
  file: 'assets/models/yuno250.glb',
  mods: [
    { name: 'Wall250A', w: 12.69, h: 12.0, d: 5.0, med: 1.35, lean: 1, share: 0.4, mirror: true, tint: [0.62, 0.6, 0.57] },
    { name: 'Wall250B', w: 14.01, h: 11.48, d: 7.52, med: 2.74, lean: 0.3, share: 0.34, mirror: true, tint: [0.56, 0.545, 0.52] },
    { name: 'Wall250C', w: 10.2, h: 13.0, d: 5.4, med: 1.67, lean: 0.8, share: 0.26, mirror: true, tint: [0.64, 0.62, 0.59] },
  ],
  rim: { cover: 0.6, front: 0.25, sink: 0.9, over: 0.45, minH: 2.4, mouth: 7.0, probe: 0.02 },
  lean: { lo: 0.15, hi: 0.9, k: 0.7, min: 0.06, max: 0.33 },
  jit: { w: 0.14, d: 0.12, yaw: 0.1, roll: 0.035, sy: 0.05 },
  sy: [0.62, 1.3],
  crag: { at: [36.3, 389.6], span: 8.5, x: 3.3, lean: 0.05 },
  stain: { near: 5, far: 15 },
  push: 2.6,
  crag2: { normal: 0.32, rock: 0.19, tint: [0.9, 0.87, 0.8] },
  detail: { rock: 0.19 },
  n: { mods: 0, byVariant: { Wall250A: [0, 0], Wall250B: [0, 0], Wall250C: [0, 0] }, drawsAdded: 0, drawsRemoved: 0, rimHidden: 0, tris: 0, stained: 0, crag: false, cragCliffSkipped: 0, ground: false, low: false, ms: 0 },
};
export function variant250(i, prev = -1) {
  const M = YUNO250.mods, h = hash229(i * 3.7 + 1.3, i * 1.9 + 7.1, 251);
  let a = 0, v = M.length - 1;
  for (let k = 0; k < M.length; k++) { a += M[k].share; if (h < a) { v = k; break; } }
  if (v === prev) v = (v + 1 + (hash229(i, 5, 257) < 0.5 ? 0 : 1)) % M.length;
  if (v === prev) v = (v + 1) % M.length;
  return v;
}
export function stain250(x, z) {
  const S = YUNO250.stain;
  let d = 1e9;
  for (const p of AREA227.pools) if (p.warm >= 0.5) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.r);
  for (const v of AREA227.vents) d = Math.min(d, Math.hypot(x - v[0], z - v[1]) - 0.8);
  const k = 1 - sstep(S.near, S.far, d);
  return fin(k) ? k : 0;
}
function fits(F, hw) {
  const R = YUNO250.rim, ax = -F.nz, az = F.nx;
  for (const s of [-1, 0, 1]) {
    const x = F.x + ax * hw * s, z = F.z + az * hw * s;
    if (ravineAt227(x, z).d < R.mouth) return false;
  }
  return !poolAt227(F.x, F.z);
}
export function rimModules250(ground) {
  const out = [];
  if (!YUNO250.on || !ground) return out;
  const R = YUNO250.rim, J = YUNO250.jit, L = YUNO250.lean, M = YUNO250.mods, B = AREA227.bowl, K = YUNO250.crag;
  const perRad = (th) => Math.hypot(B.rx * Math.sin(th), B.rz * Math.cos(th)) * 1.02;
  let th = 0.11, prev = -1, n = 0, guard = 0;
  const station = (th, force) => {
    const F = rimFoot230(ground, th);
    if (!F) return 0;
    const h = profile230(ground, F.x, F.z, F.nx, F.nz, F.y0), top = wallTop230(h);
    if (!(top >= R.minH)) return 0;
    let v = force ? 2 : variant250(n, prev), k1 = hash229(F.x, F.z, 263), sxW = force ? 0.8 : 1 + (k1 - 0.5) * 2 * J.w;
    if (!fits(F, M[v].w * sxW * 0.5)) {
      v = 2; sxW = 0.8;
      if (!fits(F, M[v].w * sxW * 0.5)) return 0;
    }
    const m = M[v], k0 = hash229(F.x, F.z, 269), k2 = hash229(F.x, F.z, 271), k3 = hash229(F.x, F.z, 277), k4 = hash229(F.x, F.z, 281), k5 = hash229(F.x, F.z, 283);
    const behindCrag = Math.abs(F.z - K.at[1]) < K.span && F.x > K.at[0];
    const run = tAt230(h, top * L.hi) - tAt230(h, top * L.lo), wallLean = Math.atan2(Math.max(0, run), Math.max(0.5, top * (L.hi - L.lo)));
    const lean = behindCrag ? K.lean : clamp(wallLean * L.k * m.lean, L.min, L.max);
    const over = R.over * (1 + (k4 - 0.5) * 2 * J.sy * 4);
    const sy = clamp((top + over + R.sink) / Math.cos(lean) / m.h, YUNO250.sy[0], YUNO250.sy[1]);
    const sz = 1 + (k3 - 0.5) * 2 * J.d;
    let t0 = R.front - Math.tan(lean) * R.sink;
    if (behindCrag) t0 = Math.max(t0, (K.at[0] + K.x - F.x) / Math.max(0.3, F.nx));
    const p = {
      x: F.x + F.nx * t0, y: F.y0 - R.sink, z: F.z + F.nz * t0,
      yaw: Math.atan2(-F.nx, -F.nz) + (k0 - 0.5) * 2 * J.yaw, lean, roll: (k2 - 0.5) * 2 * J.roll,
      sx: sxW, sy, sz, v, mirror: m.mirror && k5 < 0.5, top: F.y0 + top, y0: F.y0, stain: stain250(F.x, F.z), tone: 0.9 + 0.2 * hash229(F.x, F.z, 293), th, behindCrag,
    };
    if (![p.x, p.y, p.z, p.yaw, p.lean, p.roll, p.sx, p.sy, p.sz, p.top, p.stain, p.tone].every(fin)) return 0;
    out.push(p); prev = v; n++;
    return Math.max(2.5, m.w * sxW * R.cover) / perRad(th);
  };
  while (th < Math.PI * 2 + 0.11 - 1e-3 && guard++ < 4000) th += station(th, false) || R.probe;
  const fitsAt = (a) => { const F = rimFoot230(ground, a); return !!F && fits(F, M[2].w * 0.4) ? F : null; };
  let was = fitsAt(0.11);
  for (let a = 0.11 + 0.01; a < Math.PI * 2 + 0.11; a += 0.01) {
    const now = fitsAt(a);
    if (!!now !== !!was) {
      const at = now ? a : a - 0.01, F = now || was;
      let near = 1e9;
      for (const p of out) near = Math.min(near, Math.hypot(p.x - F.x, p.z - F.z));
      if (near > 4.5) station(at, true);
    }
    was = now;
  }
  return out;
}
export function frontDist250(mods, x, z) {
  let best = 1e9;
  for (const p of mods) {
    const m = YUNO250.mods[p.v], hw = m.w * p.sx * 0.5, ax = Math.cos(p.yaw), az = -Math.sin(p.yaw);
    const t = clamp((x - p.x) * ax + (z - p.z) * az, -hw, hw);
    best = Math.min(best, Math.hypot(x - p.x - ax * t, z - p.z - az * t));
  }
  return best;
}
export function readout250() { const n = YUNO250.n; return { on: YUNO250.on, glb: YUNO250.glb, ...n, byVariant: { Wall250A: n.byVariant.Wall250A.slice(), Wall250B: n.byVariant.Wall250B.slice(), Wall250C: n.byVariant.Wall250C.slice() }, draws: n.drawsAdded - n.drawsRemoved }; }
if (typeof window !== 'undefined') window.__yuno250 = { YUNO250, read: readout250 };
