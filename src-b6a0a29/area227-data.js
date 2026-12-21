import { A228, relief228, hummock228, poolTerrace228, shore228, surface228, padW228 } from './area228-data.js';
const Q227 = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (hash2(i, j) * (1 - ux) + hash2(i + 1, j) * ux) * (1 - uz) + (hash2(i, j + 1) * (1 - ux) + hash2(i + 1, j + 1) * ux) * uz;
};
export const AREA227 = {
  on: !/[?&]area227=0\b/.test(Q227),
  name: '湯の沢',
  seam: 302,
  carveZ: 272,
  maxZ: 432,
  grid: { x0: -72, x1: 52, z0: 302, z1: 440, step: 0.5 },
  ravine: { pts: [[-15, 283], [-16, 292], [-16.5, 300], [-15, 310], [-10, 322], [-4, 332], [2, 341]], hw: 3.6, run: 2.6, h0: -3.9, h1: 3.0 },
  bowl: { c: [8, 378], rx: 32, rz: 40, floor: 3.0, rim: 13.5, run: 0.16 },
  pools: [
    { id: 'duck', x: -8, z: 366, r: 7, d: 0.55, warm: 0.35 },
    { id: 'vent', x: 17, z: 354, r: 3.2, d: 0.45, warm: 1 },
    { id: 'east', x: 27, z: 371, r: 3.6, d: 0.5, warm: 1 },
    { id: 'west', x: -15, z: 392, r: 3, d: 0.4, warm: 1 },
    { id: 'lair', x: 9, z: 406, r: 8, d: 0.9, warm: 1 },
  ],
  water: -0.03,
  vents: [[13, 362], [-2, 384], [20, 388], [31, 362], [-19, 378]],
  path: [[2, 341], [0, 346], [-3, 351], [-2, 358], [2, 366], [4, 374], [6, 382], [8, 388]],
  lair: { c: [8, 392], r: 15 },
  hut: { at: [-9.2, 352.2], yaw: Math.PI / 2 + 0.1, r: 2.15 },
  shrine: { at: [21.6, 345.4], face: [4, 342] },
  entry: [2, 341],
};
const RV = (() => {
  const P = AREA227.ravine.pts, segs = [];
  let s = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], az = P[i][1], ex = P[i + 1][0] - ax, ez = P[i + 1][1] - az, l = Math.hypot(ex, ez);
    segs.push({ ax, az, ex, ez, l, s0: s, il2: 1 / Math.max(1e-9, l * l) });
    s += l;
  }
  return { segs, len: s };
})();
export const RAVINE_LEN227 = RV.len;
const RQ = { d: 0, s: 0 };
export function ravineAt227(x, z, out = RQ) {
  let bd = 1e18, bs = 0;
  for (let i = 0; i < RV.segs.length; i++) {
    const g = RV.segs[i], t = clamp(((x - g.ax) * g.ex + (z - g.az) * g.ez) * g.il2, 0, 1);
    const dx = x - g.ax - g.ex * t, dz = z - g.az - g.ez * t, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; bs = g.s0 + g.l * t; }
  }
  out.d = Math.sqrt(bd); out.s = bs;
  return out;
}
export const ravineFloor227 = (s) => { const R = AREA227.ravine; return R.h0 + (R.h1 - R.h0) * clamp(fin(s) / RV.len, 0, 1); };
export const bowlQ227 = (x, z) => { const B = AREA227.bowl; return Math.hypot((x - B.c[0]) / B.rx, (z - B.c[1]) / B.rz); };
export function polyDist227(pts, x, z) {
  let bd = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], ex = pts[i + 1][0] - ax, ez = pts[i + 1][1] - az;
    const t = clamp(((x - ax) * ex + (z - az) * ez) / Math.max(1e-9, ex * ex + ez * ez), 0, 1);
    bd = Math.min(bd, Math.hypot(x - ax - ex * t, z - az - ez * t));
  }
  return bd;
}
export function poolAt227(x, z) {
  const L = AREA227.pools;
  for (let i = 0; i < L.length; i++) { const p = L[i], dp = Math.hypot(x - p.x, z - p.z) / p.r; if (dp < 1) return p; }
  return null;
}
export function poolDepth227(x, z) {
  const p = poolAt227(x, z);
  if (!p) return 0;
  const dp = Math.hypot(x - p.x, z - p.z) / p.r;
  return Math.max(0, p.d * (1 - dp * dp) + AREA227.water);
}
export const CQ = { sul: 0, wet: 0, path: 0, bowl: 0, stain: 0, mat: 0 };
const SQ228 = { sul: 0, stain: 0, mat: 0, wet: 0 };
export function area227Carve(x, z, TQ) {
  CQ.sul = 0; CQ.wet = 0; CQ.path = 0; CQ.bowl = 0; CQ.stain = 0; CQ.mat = 0;
  if (!AREA227.on || !TQ || !(z > AREA227.carveZ)) return TQ;
  const base = fin(TQ.h);
  const n1 = vnoise(x * 0.07 + 11, z * 0.07 + 5) - 0.5, n2 = vnoise(x * 0.23 + 3, z * 0.23 + 17) - 0.5, n3 = vnoise(x * 0.6 + 7, z * 0.6 + 1) - 0.5;
  const B = AREA227.bowl, R = AREA227.ravine;
  const kOut = sstep(300, 318, z);
  const top = B.rim + 2.4 * n1 + 0.9 * n2 + Math.max(0, z - 405) * 0.18;
  let h = base + (top - base) * kOut;
  let rock = fin(TQ.rock) * (1 - kOut);
  const bx = (x - B.c[0]) / B.rx, bz = (z - B.c[1]) / B.rz, q = Math.hypot(bx, bz) + 0.045 * n1 + 0.02 * n3;
  if (q < 1.45) {
    const run = B.run * (0.75 + 0.6 * vnoise(Math.atan2(bz, bx) * 2.2 + 5, 3.1));
    let kb = 1 - sstep(1, 1 + run, q);
    if (A228.on) {
      const Wl = A228.wall, wa = Math.atan2(bz, bx), qq = q + Wl.butt * (vnoise(Math.cos(wa) * Wl.lobes / 4 + 17 + 0.3 * n1, Math.sin(wa) * Wl.lobes / 4 + 3) - 0.5) * 2;
      kb = 1 - (Wl.bench * sstep(Wl.benchQ[0], Wl.benchQ[1], qq) + (1 - Wl.bench) * sstep(Wl.topQ[0], Wl.topQ[1], qq));
    }
    let flat = 1, fl = B.floor, wet = 0, sul = 0, pt = 0;
    const L = AREA227.pools;
    for (let i = 0; i < L.length; i++) {
      const p = L[i], dp0 = Math.hypot(x - p.x, z - p.z) / p.r;
      if (dp0 > 3) continue;
      const dp = A228.on ? shore228(p, x, z, dp0) : dp0;
      if (A228.on) pt = Math.max(pt, poolTerrace228(p, (dp0 - 1) * p.r, x, z));
      flat = Math.min(flat, sstep(1.0, 1.9, dp));
      if (dp < 1) fl -= p.d * (1 - dp * dp);
      if (p.warm > 0.5) { const dm = (dp - 1) * p.r; fl += 0.1 * Math.exp(-(((dm - 0.4) / 0.45) ** 2)); sul = Math.max(sul, Math.exp(-(((dm - 0.5) / 1.1) ** 2)) * (0.65 + 0.7 * (vnoise(x * 0.9, z * 0.9) - 0.2))); }
      wet = Math.max(wet, 1 - sstep(1.0, 1.7 + 0.6 * p.warm, dp));
    }
    const V = AREA227.vents;
    for (let i = 0; i < V.length; i++) {
      const dv = Math.hypot(x - V[i][0], z - V[i][1]);
      if (dv > 5) continue;
      fl += 0.35 * Math.exp(-((dv / 1.6) ** 2));
      sul = Math.max(sul, (1 - sstep(0.8, 2.6, dv)) * (0.7 + 0.5 * (vnoise(x * 1.1 + 4, z * 1.1) - 0.2)));
    }
    const flatP = flat;
    const La = AREA227.lair, dl = Math.hypot(x - La.c[0], z - La.c[1]);
    flat = Math.min(flat, 0.25 + 0.75 * sstep(La.r * 0.7, La.r + 2, dl));
    fl += (0.55 * n2 + 0.22 * n3) * flat;
    wet = Math.max(wet, sstep(0.05, 0.22, -n2) * 0.75 * flat);
    if (A228.on) {
      surface228(x, z, AREA227, kb, SQ228);
      wet = Math.max(sstep(0.05, 0.22, -n2) * 0.75 * flat, SQ228.wet); sul = SQ228.sul;
      fl += relief228(x, z, AREA227, q) * flatP + (pt + hummock228(x, z, wet, AREA227)) * (1 - padW228(x, z));
    }
    const pd = polyDist227(AREA227.path, x, z), path = 1 - sstep(0.75, 1.5, pd + 0.4 * n3);
    h += (fl - h) * kb;
    CQ.wet = clamp(wet * (1 - path * 0.8), 0, 1) * kb; CQ.sul = clamp(sul, 0, 1) * kb; CQ.path = path * kb; CQ.bowl = kb;
    if (A228.on) { CQ.sul *= 1 - path * 0.85; CQ.stain = SQ228.stain * (1 - path * 0.85); CQ.mat = SQ228.mat * (1 - path); }
  }
  const rv = ravineAt227(x, z), hw = R.hw + 0.7 * n2, kr = 1 - sstep(hw, hw + R.run, rv.d);
  if (kr > 0) {
    const hr = h + (ravineFloor227(rv.s) + 0.12 * n3 - h) * kr;
    if (hr < h) {
      h = hr;
      rock *= 1 - kr;
      TQ.gravel = Math.max(fin(TQ.gravel), kr);
      CQ.path = Math.max(CQ.path, kr * (1 - sstep(0.4, 0.9, rv.d / hw)) * 0.6);
    }
  }
  TQ.h = Number.isFinite(h) ? h : base;
  TQ.rock = clamp(rock, 0, 1);
  return TQ;
}
let GRID227 = null;
export function area227Grid(terrainFn) {
  if (GRID227) return GRID227;
  const G = AREA227.grid, nx = Math.round((G.x1 - G.x0) / G.step) + 1, nz = Math.round((G.z1 - G.z0) / G.step) + 1;
  const h = new Float32Array(nx * nz), sul = new Uint8Array(nx * nz), wet = new Uint8Array(nx * nz), path = new Uint8Array(nx * nz), rock = new Uint8Array(nx * nz);
  const stain = new Uint8Array(nx * nz), mat = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, t = terrainFn(G.x0 + i * G.step, G.z0 + j * G.step);
    h[k] = fin(t && t.h, AREA227.bowl.rim);
    sul[k] = Math.round(CQ.sul * 255); wet[k] = Math.round(CQ.wet * 255); path[k] = Math.round(CQ.path * 255);
    stain[k] = Math.round(fin(CQ.stain) * 255); mat[k] = Math.round(fin(CQ.mat) * 255);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, l = i > 1 ? k - 2 : k, r = i < nx - 2 ? k + 2 : k, dn = j > 1 ? k - 2 * nx : k, up = j < nz - 2 ? k + 2 * nx : k;
    const gx = (h[r] - h[l]) / Math.max(G.step, ((r - l) / 1) * G.step), gz = (h[up] - h[dn]) / Math.max(G.step, ((up - dn) / nx) * G.step);
    rock[k] = Math.round(sstep(0.55, 1.05, Math.hypot(gx, gz)) * 255);
  }
  GRID227 = { nx, nz, h, sul, wet, path, rock, stain, mat, x0: G.x0, z0: G.z0, step: G.step, reach: null };
  return GRID227;
}
export const area227Built = () => !!GRID227;
function sample227(arr, x, z) {
  const g = GRID227;
  const fx = clamp((x - g.x0) / g.step, 0, g.nx - 1.001), fz = clamp((z - g.z0) / g.step, 0, g.nz - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * g.nx + i;
  return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + g.nx] * (1 - u) + arr[k + g.nx + 1] * u) * v;
}
export function area227Height(x, z, terrainFn) {
  if (!GRID227) area227Grid(terrainFn);
  return sample227(GRID227.h, x, z);
}
export function area227Surface(x, z, out) {
  const o = out || { sul: 0, wet: 0, path: 0, rock: 0 };
  if (!GRID227) { o.sul = o.wet = o.path = o.rock = 0; return o; }
  o.sul = sample227(GRID227.sul, x, z) / 255; o.wet = sample227(GRID227.wet, x, z) / 255; o.path = sample227(GRID227.path, x, z) / 255; o.rock = sample227(GRID227.rock, x, z) / 255;
  if (A228.on) { o.stain = sample227(GRID227.stain, x, z) / 255; o.mat = sample227(GRID227.mat, x, z) / 255; }
  return o;
}
export function area227Reach() {
  const g = GRID227;
  if (!g) return null;
  if (g.reach) return g.reach;
  const n = g.nx * g.nz, r = new Uint8Array(n), stack = [];
  for (let i = 0; i < g.nx; i++) {
    const x = g.x0 + i * g.step, rv = ravineAt227(x, g.z0);
    if (rv.d < AREA227.ravine.hw - 0.6) { r[i] = 1; stack.push(i); }
  }
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (stack.length) {
    const k = stack.pop(), i = k % g.nx, j = (k - i) / g.nx;
    for (const [di, dj] of D) {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= g.nx || b >= g.nz) continue;
      const q = b * g.nx + a;
      if (r[q]) continue;
      const z = g.z0 + b * g.step;
      if (z > AREA227.maxZ) continue;
      const d = g.step * (di && dj ? Math.SQRT2 : 1);
      if (Math.abs(g.h[q] - g.h[k]) > 0.95 * d + 0.03) continue;
      r[q] = 1; stack.push(q);
    }
  }
  g.reach = r;
  return r;
}
export function area227ReachAt(x, z) {
  const g = GRID227, r = area227Reach();
  if (!g || !r) return -1;
  const i = Math.round((x - g.x0) / g.step), j = Math.round((z - g.z0) / g.step);
  if (i < 0 || j < 0 || i >= g.nx || j >= g.nz) return -1;
  return r[j * g.nx + i];
}
export function area227ReachNear(x, z, pad = 0) {
  if (area227ReachAt(x, z) === 1) return true;
  if (pad > 0) for (let a = 0; a < 8; a++) { const c = Math.cos(a * 0.7854), s = Math.sin(a * 0.7854); if (area227ReachAt(x + c * pad, z + s * pad) === 1 || area227ReachAt(x + c * pad * 0.5, z + s * pad * 0.5) === 1) return true; }
  return false;
}
export function area227WalkAt(x, z) {
  let s = 0;
  for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2) s += area227ReachAt(x + a * 0.4, z + b * 0.4) === 1 ? 1 : 0;
  return s / 2 - 1;
}
export const area227WetAt = (x, z) => (poolAt227(x, z) ? poolDepth227(x, z) : -1);
export const GAMA227 = {
  on: AREA227.on,
  name: '大蝦蟇',
  hp: 2100,
  home: [9, 400], face: Math.PI,
  wakeR: 16,
  watchR: 26,
  leash: 27,
  giveUpT: 5,
  bar: 42, camR: 30, lockR: 40,
  rageAt: 0.45,
  rage: { tell: 0.72, rec: 0.75, dmg: 1.2, speed: 1.25 },
  hop: { dist: 3.0, t: 0.55, h: 0.9 },
  turnRate: 2.4,
  tongue: { tell: 0.95, lock: 0.25, out: 0.16, len: 11, w: 0.8, dmg: 20, hold: 1.15, back: 0.5, min: 3.5, max: 11, pull: 5 },
  leap: { tell: 1.05, lock: 0.35, air: 0.8, h: 4.5, r: 3.9, dmg: 28, stuck: 2.0, min: 6, max: 17 },
  breath: { tell: 1.25, dur: 1.5, len: 7.5, half: 0.62, tick: 0.35, dmg: 6, pop: 0.5, pant: 1.4, max: 7.5, every: 6 },
  kick: { tell: 0.55, dur: 0.3, r: 4.4, dmg: 16, push: 6, rec: 0.7, behind: 1.9 },
  flinch: 1.1, popped: 2.4,
  staggerAt: 340,
  mul: { body: 1, head: 1.0, throat: 1.5, tongue: 1.6, leg: 0.9 },
  keepHurt: 0.2,
  drop: { r: [1.8, 3.4], spread: 0.55 },
  signs: { slime: [[3.5, 371], [5, 376], [6.5, 381], [7.2, 386]], croak: { every: [11, 19], r: 75 } },
};
export const GAMA_RIG227 = {
  body: [0, 1.45, -0.3], head: [0, 2.25, 0.7], throat: [0, 1.65, 1.95],
  front: [0.95, 1.2, 1.25], hind: [1.15, 1.0, -1.0],
  mouth: [0, 2.5, 2.8],
};
export function gamaWeights227(x, y, z, out) {
  const ax = Math.abs(x);
  const dT = Math.hypot(x / 1.15, (y - 1.65) / 0.62, (z - 2.0) / 0.72);
  const wT = 1 - sstep(0.55, 1.0, dT);
  const wH = sstep(1.85, 2.45, y) * sstep(0.05, 0.85, z) * (1 - wT);
  const wF = sstep(0.5, 1.0, ax) * sstep(0.7, 1.35, z) * (1 - sstep(1.05, 1.55, y)) * (1 - wT);
  const wB = sstep(0.75, 1.3, ax) * (1 - sstep(-0.35, 0.3, z)) * (1 - sstep(1.25, 1.9, y));
  let a = 0, wa = 0, b = 0, wb = 0;
  const pick = (bone, w) => { if (w > wa) { b = a; wb = wa; a = bone; wa = w; } else if (w > wb) { b = bone; wb = w; } };
  pick(2, wT); pick(1, wH); pick(x >= 0 ? 3 : 4, wF); pick(x >= 0 ? 5 : 6, wB);
  let s = wa + wb;
  if (s > 1) { wa /= s; wb /= s; s = 1; }
  out[0] = 0; out[1] = 1 - s; out[2] = a; out[3] = wa; out[4] = b; out[5] = wb;
  return out;
}
export function tongueHit227(ox, oz, dx, dz, len, w, px, pz, pr = 0.35) {
  if (!Number.isFinite(ox + oz + dx + dz + len + w + px + pz)) return -1;
  const rx = px - ox, rz = pz - oz, al = rx * dx + rz * dz;
  if (al < -pr || al > len + pr) return -1;
  const lat = Math.abs(rx * dz - rz * dx);
  return lat < w * 0.5 + pr ? Math.max(0, al) : -1;
}
export function inCone227(ox, oz, f, len, half, px, pz) {
  const dx = px - ox, dz = pz - oz, d = Math.hypot(dx, dz);
  if (!Number.isFinite(d) || d > len) return false;
  if (d < 1.2) return true;
  const a = Math.atan2(dx, dz) - f, w = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(w) <= half;
}
export const leapArc227 = (u, h) => { const v = clamp(fin(u), 0, 1); return 4 * h * v * (1 - v); };
export function leapTarget227(fx, fz, hx, hz, max = GAMA227.leap.max, out = { x: 0, z: 0 }) {
  const L = AREA227.lair;
  let tx = hx, tz = hz;
  const dx = tx - fx, dz = tz - fz, d = Math.hypot(dx, dz);
  if (d > max && d > 1e-6) { tx = fx + dx / d * max; tz = fz + dz / d * max; }
  const cx = tx - L.c[0], cz = tz - L.c[1], cd = Math.hypot(cx, cz), lim = L.r + 4;
  if (cd > lim && cd > 1e-6) { tx = L.c[0] + cx / cd * lim; tz = L.c[1] + cz / cd * lim; }
  out.x = Number.isFinite(tx) ? tx : fx; out.z = Number.isFinite(tz) ? tz : fz;
  return out;
}
export const GAMA_IDS = ['gamaWart', 'gamaGland', 'gamaTongue'];
export const WILD227_IDS = ['tenPelt', 'mamushiSkin'];
export const AREA227_IDS = GAMA_IDS.concat(WILD227_IDS);
export const AREA227_BLADE = 'kasumi';
export const AREA227_ITEMS = {
  gamaWart: { name: '大蝦蟇の疣皮', short: '疣皮', model: 'Hide', tint: 0x5a4e34, scale: 1.25 },
  gamaGland: { name: '大蝦蟇の油袋', short: '油袋', model: 'Spine', tint: 0xc8a848, scale: 0.9 },
  gamaTongue: { name: '大蝦蟇の舌', short: '舌', model: 'Hide', tint: 0xa8504a, scale: 0.85 },
  tenPelt: { name: 'テンの毛皮', short: 'テン皮', model: 'Hide', tint: 0xc89a3c, scale: 0.7 },
  mamushiSkin: { name: '蝮の皮', short: '蝮皮', model: 'Hide', tint: 0x5c5040, scale: 0.6 },
};
export const AREA227_WEAPONS = {
  kasumi: {
    name: '蟇鉈「霞」', short: '霞', model: 'GamaBlade', file: 'gama227w', stand: 'OriBlade', scale: 1, power: 47, reach: 2.75, chargeTime: 0.8,
    recipe: { gamaWart: 3, gamaGland: 2, gamaTongue: 1, mamushiSkin: 1, tenPelt: 1 },
    trait: { name: '油', beast: 'すべての獲物', note: '蝦蟇の油が刃から手に移る。手にしていると、3秒傷を受けなければ傷が少しずつふさがる（1秒に1）', oil: { after: 3, rate: 1, cap: 1 } },
  },
};
export const hiddenArea227 = (id) => !AREA227.on && (id === AREA227_BLADE || AREA227_IDS.includes(id));
export function rollGamaDrops(first, opt = {}, rand = Math.random) {
  const out = first ? ['gamaWart', 'gamaWart', 'gamaWart', 'gamaGland', 'gamaGland', 'gamaTongue'] : ['gamaWart', 'gamaWart', 'gamaGland'];
  if (!first && rand() < 0.5) out.push('gamaWart');
  if (!first && rand() < 0.35) out.push('gamaTongue');
  if (opt && opt.cut) out.push('gamaTongue');
  return out;
}
export const AREA227_SOURCE = {
  gamaWart: '湯の沢の奥の湯溜まりに棲む大蝦蟇を倒すと落とす',
  gamaGland: '湯の沢の大蝦蟇を倒すと落とす',
  gamaTongue: '湯の沢の大蝦蟇を倒すと落とす（伸びた舌を溜め斬りで斬ってから仕留めるともう一枚）',
  tenPelt: '湯の沢の岩場のテンを仕留める。逃げ足が速い',
  mamushiSkin: '湯の沢の葦の中のマムシを仕留める。鎌首をもたげたら一歩引く',
};
export const AREA227_ICONS = {
  gamaWart: '<svg viewBox="0 0 40 40"><path d="M6 30 Q6 12 20 9 Q34 12 34 30 Q20 35 6 30 Z" fill="#5a4e34" stroke="#221c10" stroke-width="2"/><circle cx="14" cy="20" r="3" fill="#7a6a44" stroke="#2a2214"/><circle cx="23" cy="16" r="2.4" fill="#7a6a44" stroke="#2a2214"/><circle cx="26" cy="25" r="3.2" fill="#7a6a44" stroke="#2a2214"/><circle cx="17" cy="28" r="2" fill="#7a6a44" stroke="#2a2214"/></svg>',
  gamaGland: '<svg viewBox="0 0 40 40"><path d="M20 5 Q31 12 31 23 Q31 34 20 35 Q9 34 9 23 Q9 12 20 5 Z" fill="#c8a848" stroke="#4a3a10" stroke-width="2"/><path d="M15 16 Q20 12 25 16" fill="none" stroke="#f2e2a0" stroke-width="2"/><path d="M13 26 Q20 31 27 26" fill="none" stroke="#8a7020" stroke-width="1.4"/></svg>',
  gamaTongue: '<svg viewBox="0 0 40 40"><path d="M8 8 Q20 6 24 16 Q28 26 34 30 Q30 36 22 32 Q14 26 12 18 Q10 12 8 8 Z" fill="#a8504a" stroke="#3a1210" stroke-width="2"/><path d="M12 11 Q19 12 21 19 Q24 26 30 30" fill="none" stroke="#e0908a" stroke-width="1.3"/></svg>',
  tenPelt: '<svg viewBox="0 0 40 40"><path d="M5 22 Q8 14 18 15 Q28 13 33 18 Q38 22 35 26 Q28 30 18 28 Q8 30 5 22 Z" fill="#c89a3c" stroke="#3a2a0c" stroke-width="2"/><path d="M33 18 Q38 14 37 10" fill="none" stroke="#3a2a0c" stroke-width="2"/><path d="M9 21 Q18 19 30 21" fill="none" stroke="#e8c070" stroke-width="1.2"/></svg>',
  mamushiSkin: '<svg viewBox="0 0 40 40"><path d="M6 32 Q10 22 20 24 Q30 26 32 16 Q33 8 26 6 Q34 6 36 14 Q36 30 22 30 Q12 30 10 34 Z" fill="#5c5040" stroke="#1c160e" stroke-width="2"/><path d="M12 28 L15 26 M18 25 L21 26 M25 25 L28 22 M31 17 L33 13" stroke="#2a2218" stroke-width="2.4"/></svg>',
};
export const oilState227 = () => ({ last: NaN, since: 0, acc: 0, healed: 0 });
export function oilTick227(st, dt, hp, maxHp, def) {
  if (!st || !def) return 0;
  const d = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || hp <= 0) { st.last = hp; st.since = 0; st.acc = 0; return 0; }
  if (Number.isFinite(st.last) && hp < st.last) { st.since = 0; st.acc = 0; }
  st.last = hp;
  st.since += d;
  if (st.since < def.after || hp >= maxHp * (def.cap ?? 1)) { st.acc = 0; return 0; }
  st.acc += d * def.rate;
  const n = Math.floor(st.acc);
  if (n <= 0) return 0;
  st.acc -= n;
  const give = Math.min(n, Math.max(0, maxHp * (def.cap ?? 1) - hp));
  st.last = hp + give; st.healed += give;
  return give;
}
export const WILD227 = {
  ten: { name: 'テン', hp: 30, notice: 11, flee: 7.5, speed: 5.4, walk: 0.9, look: [1.2, 2.4], hide: 40, drops: ['tenPelt'],
    homes: [[30, 386], [-20, 371], [33, 352]] },
  mamushi: { name: 'マムシ', hp: 14, warn: 4.6, strike: 2.6, reach: 1.25, tell: 0.75, dmg: 9, rec: 0.9, calm: 6, drops: ['mamushiSkin'],
    homes: [[24.6, 367.4], [-12.4, 389.6], [-13.2, 321.4], [12.4, 351.2]] },
  oshidori: { name: 'オシドリ', wary: 11, fly: 6, back: 45, pond: 'duck', n: 2 },
};
export const AREA227_PAGES = [
  { id: 'gama', name: '大蝦蟇', shape: 'toad', boss: true, kill: 'gama', home: [9, 400], sign: 'gama', area227: true,
    desc: '牛より大きな年経た蝦蟇。疣だらけの背に湯の花をこびりつかせ、湯の沢の奥の湯溜まりに半身を沈めて動かない。',
    where: '淵の北東の裂け目を上った湯の沢。いちばん奥の湯気の濃い湯溜まり。',
    drops: ['gamaWart', 'gamaGland', 'gamaTongue'],
    tells: [['tongueTell', '口の端が上がり、喉がカッカッと鳴ったら舌が一直線に伸びる。正面から横へ。伸びた舌が地に落ちている間は斬りどき'],
      ['leapTell', '低く伏せて後ろ脚を震わせたら跳びかかり。地面に浮かぶ輪の外へ。着地のあとは泥に脚を取られて動けない'],
      ['breathTell', '喉の袋を黄色くふくらませたら毒の湯気を吐く。前に立たない。ふくらんだ喉を溜め斬りで斬れば破裂する'],
      ['kickTell', '背後や脇に回ると、片方の後ろ脚を引き上げて蹴る。唸ったら下がる'],
      ['pant', '湯気を吐き終えると喉をしぼませてあえぐ。頭を斬る好機']],
    alias: { tongueRec: 'tongueTell', leapRec: 'leapTell', popped: 'breathTell', kickRec: 'kickTell' } },
  { id: 'ten', name: 'テン', shape: 'fox', kill: 'ten', drops: ['tenPelt'], area227: true,
    desc: '黄金色の毛のすばしこい獣。岩場を跳ねまわり、気づくと後ろ脚で立って鳴き、たちまち岩の間へ逃げこむ。立ち止まって振り返る癖がある。', where: '湯の沢の縁の岩場。' },
  { id: 'mamushi', name: 'マムシ', shape: 'snake', kill: 'mamushi', drops: ['mamushiSkin'], area227: true,
    desc: '銭形の模様の毒蛇。葦の根元にとぐろを巻いている。近づくと鎌首をもたげてシュッと鳴き、なお寄ると飛びかかる。噛んだあとは動きが鈍い。', where: '湯の沢の湯溜まりの葦の中、裂け目の道の岩陰。' },
  { id: 'oshidori', name: 'オシドリ', shape: 'duck', drops: [], area227: true,
    desc: '橙色の飾り羽をもつ鴨。ぬるい湯の池につがいで浮かんでいる。近づくと泳いで離れ、さらに寄ると水を蹴って飛び立つ。', where: '湯の沢の入口の、ぬるい池。' },
];
export const AREA227_PAGE_IDS = AREA227_PAGES.map((p) => p.id);
export const AREA227_MARKS = {
  'gama:slime': { page: 'gama', label: '太い粘液の跡', text: '湯溜まりから池へ、人の胴ほどの幅の粘液の跡が続いていた。' },
  'gama:lair': { page: 'gama', label: '湯気の濃い湯溜まり', text: '湯の沢のいちばん奥。湯の花の積もった岸に、大きな腹の跡がある。' },
};
export const AREA227_NEAR_MARKS = [['gama:slime', 5.5, 378, 9], ['gama:lair', 9, 400, 24]];
export const AREA227_PLACES = [
  { id: 'ravine227', name: '湯の沢の裂け目', at: [-15, 312], text: '淵の北東の岩壁の裂け目。砂利の細道が湯の沢へ上っていく。' },
  { id: 'yunosawa', name: '湯の沢', at: [6, 362], text: '湯気の立つ池と葦の谷あい。湯守の小屋と祠がある。' },
  { id: 'gamalair', name: '大蝦蟇の湯溜まり', at: [9, 410], text: '湯の沢のいちばん奥、湯気の濃い湯溜まり。' },
];
export const AREA227_RESTS = [{ id: 'yunosawa', name: '湯小屋', at: [-5.6, 350.2], spot: [-4.3, 350.9], face: [2, 366] }];
export const AREA227_FORGES = [{ id: 'yunosawa', name: '湯小屋の野鍛冶', at: [-6.4, 356.6], forge: [-7.9, 357.4], face: [2, 366] }];
export const AREA227_NPC = { id: 'yumori', node: 'Yumori227', name: '湯守の婆', pos: [-6.6, 348.4], face: [1, 344], tint: [0.9, 0.85, 0.8], make: null, group: null,
  lines: ['おや、こんな山奥まで。ここは湯の沢。湯守のばばが一人で番をしとる。', 'そこの焚き火で休んでいきな。野鍛冶も使ってよい。'] };
export const YUMORI227 = {
  first: [
    'おや、こんな山奥まで。ここは湯の沢。湯守のばばが一人で番をしとる。',
    '湯に浸かれば傷が癒える……と言いたいところだがの。奥の湯溜まりに大蝦蟇が居ついてしもうた。',
    '喉がカッカッと鳴ったら舌が飛んでくる。身を低くして脚を震わせたら跳ぶ。跳んだあとは泥に脚を取られて動けん。',
    '喉の袋を黄色くふくらませたら毒の湯気じゃ。前に立つでない。ふくらんだ喉を思い切り斬れば、破れるそうな。',
    'あやつの疣皮と油袋、舌を持って帰れば良い鉈が打てる。柄は蝮の皮で巻いて、テンの毛皮を当てるとよい。',
    'そこの焚き火で休んでいきな。野鍛冶も使ってよい。'],
  again: [
    '舌は正面にまっすぐ。伏せたら輪の外へ。喉がふくらんだら前を空けるか、喉を斬れ。',
    '葦の中の蝮に気をつけな。鎌首をもたげたら一歩引くんじゃ。'],
  after: [
    'あの大蝦蟇を……！　湯の沢がまた静かになった。礼を言うよ。',
    'あやつの油を染ませた鉈は、持っているだけで傷がふさがる。蝦蟇の油じゃ。大事にしな。'],
};
export const HINT227 = {
  elder: ['……そうじゃ、淵の北東の岩壁に裂け目がある。湯の匂いがするじゃろう。上は湯の沢じゃ。湯守の婆がおる。'],
  lookout: ['淵の向こう、北東の崖に切れ目が見えるか。あそこを上ると湯の沢だ。湯気が立っているからすぐわかる。'],
};
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export function area227State(src) {
  const s = isObj(src) ? src : {};
  return { met: s.met === 1 || s.met === true ? 1 : 0, told: s.told === 1 || s.told === true ? 1 : 0 };
}
export function cleanArea227(src) {
  const s = area227State(src);
  return s.met || s.told ? s : null;
}
