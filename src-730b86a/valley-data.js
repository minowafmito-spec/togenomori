import { AREA227, area227Carve, area227Height, area227Surface, area227Built, ravineAt227, ravineFloor227 } from './area227-data.js';
import { A228, grassK228 } from './area228-data.js';
import { A229, ravineKeep229 } from './area229-data.js';
import { SWIM238, swimStepOk238, swimDropOk238 } from './swim238.js';
import { VRC238 } from './vert238.js';
import { HEAD348, headHost348, top348, cover348 } from './head348.js';
import { on349, north349, fall349, northRaw349 } from './north349.js';
import { CLIMB294, CLIMB337 } from './climb294.js';
import { LEDGE387, over387, on387, step387 } from './ledge387.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function curve(pts) {
  const n = pts.length;
  return (z) => {
    if (z <= pts[0][0]) return pts[0][1];
    if (z >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (i < n - 2 && z > pts[i + 1][0]) i++;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const dz = p2[0] - p1[0], t = (z - p1[0]) / dz, t2 = t * t, t3 = t2 * t;
    const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * dz, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * dz;
    return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
  };
}
export const VALLEY = {
  z0: 108,
  grid: { x0: -72, x1: 52, z0: 107, z1: 302, step: 0.5 },
  bounds: { forest: { minX: -36, maxX: 36, maxZ: 296 }, gorge: { minX: -34, maxX: 44, maxZ: AREA227.on ? AREA227.maxZ : 296 }, wideFrom: 112 },
  water: { w0: -3.2, slope: 0.012, from: 150, len: 106, bank: 0.45 },
  wallH: 12,
  drop: 3.6,
  arena: { centre: [0, 272], radius: 22 },
  pool: { centre: [1, 279], radius: 12, depth: 0.95 },
  ledgeH: 6.5,
  wade: { from: 0.05, full: 0.55, lose: 0.5, rollFrom: 0.25, rollK: 0.72, block: 0.78 },
  slopeBlock: 0.95,
};
const RIVER_PTS = [
  [-58, 126, 4.5, 1.3, 0], [-48, 141, 4.5, 1.3, 0], [-30, 150, 4.6, 1.2, 0], [-17, 155, 5.5, 0.7, 0], [-10, 160, 7, 0.42, 0],
  [-4, 166, 8, 0.36, 0], [2, 174, 7, 0.4, 0.2], [6.5, 186, 5, 0.9, 0.5], [8, 205, 4.6, 1.0, 0.5], [7, 225, 4.8, 1.0, 0.5],
  [4, 242, 5.5, 0.7, 0.2], [1, 256, 8, 0.3, 0], [1, 268, 9, 0.45, 0],
];
const westX = curve([[108, -10], [118, -14], [130, -15], [142, -15], [150, -18], [165, -19], [180, -18], [195, -18], [210, -17], [225, -17], [240, -15], [256, -13]]);
const ledgeX = curve([[108, 18], [120, 22], [132, 22], [144, 18], [150, 15], [156, 13.5], [165, 14.5], [180, 15.5], [195, 16], [206, 16.5],
  [218, 16], [230, 16.5], [240, 18.5], [250, 23], [258, 25.5], [263, 24.5], [268, 21], [272, 19]]);
const ledgeE = (z) => VALLEY.ledgeH * sstep(154, 182, z) * (1 - sstep(236, 262, z));
const ledgeEast = (z) => 1.6 + 19 * sstep(194, 203, z) * (1 - sstep(213, 222, z));
const LEDGE_W = 1.6, LEDGE_CLIFF = 1.3;
export const valleyWaterLevel = (z) => VALLEY.water.w0 - VALLEY.water.slope * clamp(z - VALLEY.water.from, 0, VALLEY.water.len);
export const valleyOpen = (z) => sstep(112, 136, z);
export const valleyLedgeX = ledgeX, valleyLedgeH = ledgeE;
export const JOIN385 = { on: !(typeof location !== 'undefined' && /[?&]join385=0\b/.test(location.search)), x: 40, z: [119, 124], drift: 1.5 };
let RISE385 = null;
export function joinHost385(rise) { RISE385 = JOIN385.on && typeof rise === 'function' ? rise : null; GRID = null; WALLD = null; REACH = null; headHost348(valleyHeight, valleyWall238); }
const forestBase = (x, z) => Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09) * 0.8 + Math.sin(x * 0.23 + z * 0.17) * 0.35 + Math.cos(z * 0.05 - x * 0.07) * 0.45 + 0.6;
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (hash2(i, j) * (1 - ux) + hash2(i + 1, j) * ux) * (1 - uz) + (hash2(i, j + 1) * (1 - ux) + hash2(i + 1, j + 1) * ux) * uz;
};
export const LOOK191D = {
  on: !(typeof location !== 'undefined' && (new URLSearchParams(location.search).get('look191') === '0' || new URLSearchParams(location.search).get('look189') === '0')),
  wob: [0.35, 0.37, 0.2, 0.2, 1.13, 1.7], wobZ: [108, 112],
  bite: { z: [184, 190, 228, 236], k: [0.55, 1.4, 0.85, 0, 1.7], f: [0.36, 1.25] },
};
export const valleyPathWob = (x, z) => {
  if (!LOOK191D.on || !(z > LOOK191D.wobZ[0])) return 0;
  const W = LOOK191D.wob, v = W[0] * Math.sin(z * W[1] + x * W[2]) + W[3] * Math.sin(z * W[4] + W[5]);
  return Number.isFinite(v) ? v * sstep(LOOK191D.wobZ[0], LOOK191D.wobZ[1], z) : 0;
};
const bite191 = (z) => {
  const B = LOOK191D.bite, Z = B.z, K = B.k;
  if (!LOOK191D.on || !(z > Z[0] && z < Z[3])) return 0;
  const n = (vnoise(z * B.f[0] + 3.7, 1.9) - 0.5) * 2, m = (vnoise(z * B.f[1] + 8.1, 4.4) - 0.5) * 2;
  return clamp(K[0] + K[1] * n + K[2] * m, K[3], K[4]) * sstep(Z[0], Z[1], z) * (1 - sstep(Z[2], Z[3], z));
};
const RIVER = (() => {
  const out = [], P = RIVER_PTS, n = P.length, SUB = 6;
  const at = (i, t) => {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)], t2 = t * t, t3 = t2 * t;
    return p1.map((_, k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
  };
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < SUB; s++) {
    const a = at(i, s / SUB), b = at(i, (s + 1) / SUB);
    out.push({ ax: a[0], az: a[1], ex: b[0] - a[0], ez: b[1] - a[1], il2: 1 / Math.max(1e-9, (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2), a, b });
  }
  return out;
})();
const RQ = { d: 0, hw: 0, dep: 0, side: 0, fx: 0, fz: 0 };
function riverAt(x, z) {
  let bd = 1e9, bs = null, bt = 0;
  for (const s of RIVER) {
    const t = clamp(((x - s.ax) * s.ex + (z - s.az) * s.ez) * s.il2, 0, 1);
    const dx = x - s.ax - s.ex * t, dz = z - s.az - s.ez * t, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; bs = s; bt = t; }
  }
  const l = Math.hypot(bs.ex, bs.ez) || 1;
  RQ.d = Math.sqrt(bd);
  RQ.hw = bs.a[2] + (bs.b[2] - bs.a[2]) * bt;
  RQ.fx = bs.ex / l; RQ.fz = bs.ez / l;
  RQ.side = Math.sign((x - bs.ax) * bs.ez - (z - bs.az) * bs.ex) || 1;
  const skew = bs.a[4] + (bs.b[4] - bs.a[4]) * bt, u = Math.min(1, RQ.d / RQ.hw);
  RQ.dep = (bs.a[3] + (bs.b[3] - bs.a[3]) * bt) * Math.max(0.2, 1 + skew * RQ.side * u);
  return RQ;
}
const TQ = { h: 0, shore: 0, rock: 0, gravel: 0, fx: 0, fz: 1, wall: 0 };
function terrain(x, z) {
  const V = VALLEY, W = valleyWaterLevel(z), A = V.arena, P = V.pool;
  const r = riverAt(x, z);
  const dPool = Math.hypot(x - P.centre[0], z - P.centre[1]);
  const shore = Math.min(r.d - r.hw, dPool - P.radius);
  let depth = 0;
  if (r.d < r.hw) { const u = r.d / r.hw; depth = r.dep * (1 - u * u); }
  if (dPool < P.radius) { const u = dPool / P.radius; depth = Math.max(depth, P.depth * (1 - u * u)); }
  const bars = 0.5 + 0.5 * Math.sin(x * 0.6 + Math.sin(z * 0.35) * 1.7) * Math.cos(z * 0.5 - x * 0.21);
  const dropZ = V.drop * (1 - sstep(112, 150, z));
  let floor = shore < 0 ? W - depth
    : W + V.water.bank * sstep(0, 3, shore) + dropZ * sstep(0, 8, shore) + 0.18 * bars * sstep(1, 5, shore) + 0.3 * (vnoise(x * 0.13, z * 0.13) - 0.5) * sstep(126, 110, z);
  const lx = ledgeX(z), u = x - lx, e = ledgeE(z);
  const dCorr = Math.max(westX(z) - x, u - ledgeEast(z), z - 256);
  const dDisc = Math.hypot(x - A.centre[0], z - A.centre[1]) - A.radius;
  const dSide = r.d - r.hw - (0.3 + 1.9 * sstep(-30, -20, x));
  const dEnd = Math.max(Math.abs(u) - LEDGE_W, z - 272, 248 - z);
  const dOpen = Math.min(dCorr, dDisc, dSide, dEnd);
  const crag = vnoise(x * 0.45 + 31, z * 0.45 + 7) - 0.5 + 0.5 * (vnoise(x * 1.1, z * 1.1) - 0.5);
  const grow = sstep(116, 118.6, z + crag * 1.6 + 1.2 * (vnoise(x * 0.09 + 5, 3.3) - 0.5));
  const wall = sstep(0, 2.6, dOpen + crag * 1.1 * sstep(0.2, 1.2, dOpen)) * grow;
  const elev = e * sstep(-LEDGE_W - LEDGE_CLIFF, -LEDGE_W, u + crag * 0.35 * sstep(0.5, 2, e) + bite191(z));
  const top = V.wallH + 1.6 * (vnoise(x * 0.08 + 3, z * 0.08) - 0.5) + 0.9 * (vnoise(x * 0.3, z * 0.3 + 11) - 0.5);
  const hv = floor + elev + Math.max(0, top - elev) * wall;
  const seam = sstep(109, 120, z);
  TQ.h = forestBase(x, z) * (1 - seam) + hv * seam;
  if (RISE385 !== null && x > JOIN385.x && z < JOIN385.z[1]) {
    const r5 = RISE385(x, z) * (1 - wall) * (1 - sstep(JOIN385.z[0], JOIN385.z[1], z));
    if (r5 > 0) TQ.h += r5;
  }
  TQ.shore = shore;
  TQ.rock = Math.max(sstep(0, 0.12, wall), sstep(0.3, 1.2, elev));
  TQ.gravel = Math.max(sstep(136, 152, z), 1 - sstep(2, 7, shore)) * seam;
  TQ.fx = r.fx; TQ.fz = r.fz;
  TQ.wall = wall;
  if (z > AREA227.carveZ) area227Carve(x, z, TQ);
  return TQ;
}
export function valleyWall238(x, z) {
  if (!(z > VALLEY.z0) || !Number.isFinite(x + z)) return 0;
  if (z > AREA227.carveZ) return 1;
  const w = terrain(x, z).wall;
  return Number.isFinite(w) ? w : 1;
}
let GRID = null;
function grid() {
  if (GRID) return GRID;
  const G = VALLEY.grid, nx = Math.round((G.x1 - G.x0) / G.step) + 1, nz = Math.round((G.z1 - G.z0) / G.step) + 1;
  const h = new Float32Array(nx * nz), shore = new Float32Array(nx * nz), rock = new Uint8Array(nx * nz), gravel = new Uint8Array(nx * nz);
  const flow = new Float32Array(nx * nz * 2);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const t = terrain(G.x0 + i * G.step, G.z0 + j * G.step), k = j * nx + i;
    h[k] = t.h; shore[k] = clamp(t.shore, -8, 12); rock[k] = Math.round(t.rock * 255); gravel[k] = Math.round(t.gravel * 255);
    flow[k * 2] = t.fx; flow[k * 2 + 1] = t.fz;
  }
  GRID = { nx, nz, h, shore, rock, gravel, flow, x0: G.x0, z0: G.z0, step: G.step };
  return GRID;
}
export const valleyGrid = grid;
function sample(arr, x, z, scale = 1) {
  const g = grid();
  const fx = clamp((x - g.x0) / g.step, 0, g.nx - 1.001), fz = clamp((z - g.z0) / g.step, 0, g.nz - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * g.nx + i;
  return ((arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + g.nx] * (1 - u) + arr[k + g.nx + 1] * u) * v) * scale;
}
const OVER245 = { rise: null, x0: 0, x1: 0, z0: 0, z1: 0 };
export function setOver245(rise, x0, x1, z0, z1) {
  const ok = typeof rise === 'function' && Number.isFinite(x0 + x1 + z0 + z1);
  OVER245.rise = ok ? rise : null; OVER245.x0 = ok ? x0 : 0; OVER245.x1 = ok ? x1 : 0; OVER245.z0 = ok ? z0 : 0; OVER245.z1 = ok ? z1 : 0;
  return ok;
}
const terrainHeight = (x, z) => (z > AREA227.seam && AREA227.on ? area227Height(x, z, terrain) : sample(grid().h, x, z));
export function valleyHeight(x, z) {
  if (z > 432 && on349(x, z)) return z > 440 ? north349(x, z) : fall349(x, z);
  const h = terrainHeight(x, z);
  if (OVER245.rise === null || !(x > OVER245.x0) || !(x < OVER245.x1) || !(z > OVER245.z0) || !(z < OVER245.z1)) return h;
  const r = OVER245.rise(x, z);
  return r > 0 ? h + r : h;
}
export const valleyGround = (x, z, h) => (z > VALLEY.z0 ? valleyHeight(x, z) : h);
export const valleyDepth = (x, z) => (z > 120 ? Math.max(0, valleyWaterLevel(z) - valleyHeight(x, z)) : 0);
export const valleyShore = (x, z) => (z > 120 ? sample(grid().shore, x, z) : 12);
export function valleySurface(x, z) {
  if (!(z > VALLEY.z0)) return '';
  if (valleyDepth(x, z) > 0.04) return 'water';
  if (sample(grid().rock, x, z, 1 / 255) > 0.5) return HEAD348.on && cover348(x, z) > 0.5 ? '' : 'rock';
  return sample(grid().gravel, x, z, 1 / 255) > 0.5 ? 'gravel' : '';
}
const GQ228 = { sul: 0, wet: 0, path: 0, rock: 0, stain: 0, mat: 0 };
export function valleyGrassK(x, z) {
  if (!(z > VALLEY.z0 - 6)) return 1;
  if (z > AREA227.seam && AREA227.on && A228.on && area227Built()) return grassK228(x, z, area227Surface(x, z, GQ228), GQ228.stain);
  const trail = 1 - sstep(0.8, 1.9, polyDist(ROUTE.vale, x, z) - valleyPathWob(x, z));
  if (!(z > VALLEY.z0)) return 1 - trail;
  let k = (1 - sample(grid().gravel, x, z, 1 / 255)) * (1 - sample(grid().rock, x, z, 1 / 255)) * (1 - trail);
  if (RISE385 !== null && x > JOIN385.x && z < JOIN385.z[0]) {
    const G = grid(), gx = sample(G.h, x + 0.7, z) - sample(G.h, x - 0.7, z), gz = sample(G.h, x, z + 0.7) - sample(G.h, x, z - 0.7);
    k *= 1 - sstep(0.4, 0.65, Math.hypot(gx, gz) / 1.4);
  }
  if (!GROUND195D.on || !(z > 156)) return k;
  const tk = GROUND200D.on ? clamp(valleyTerraceK(x, z) * (GROUND200D.stand[0] + GROUND200D.stand[1] * sstep(0.35, 0.7, vnoise(x * 0.42 + 5, z * 0.42 + 1.3))), 0, 1) : valleyTerraceK(x, z);
  const v = Math.max(k, tk, valleyBarTuftK(x, z), GROUND200D.on ? valleyLeeK(x, z) : 0);
  return Number.isFinite(v) ? v : k;
}
export const GROUND195D = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ground195') === '0'),
  terrace: { z: [195.5, 199.5, 216.5, 221.5], u0: 1.9, back: 1.6, road: 1.7, bare: 0.3 },
  bars: { k: 0.8, wall: 5, shore: [2.2, 4], f: 0.5 },
};
export function valleyTerraceK(x, z) {
  const T = GROUND195D.terrace;
  if (!GROUND195D.on || !(z > T.z[0] && z < T.z[3])) return 0;
  const u = x - ledgeX(z), w = ledgeEast(z);
  if (!(u > T.u0 - 1) || !(u < w - T.back + 1)) return 0;
  const zr = sstep(T.z[0], T.z[1], z) * (1 - sstep(T.z[2], T.z[3], z));
  const ur = sstep(T.u0 - 0.6, T.u0 + 0.8, u + (vnoise(x * 0.7 + 3, z * 0.7) - 0.5) * 1.2) * (1 - sstep(w - T.back - 1.2, w - T.back + 0.4, u + (vnoise(x * 0.5, z * 0.5 + 7) - 0.5) * 1.4));
  const rd = sstep(T.road - 0.6, T.road + 0.6, polyDist(ROUTE.ledge, x, z));
  const bare = sstep(0.56, 0.76, vnoise(x * 0.21 + 17, z * 0.21 + 5)) * T.bare * 2.6;
  const v = zr * ur * rd * clamp(1 - bare, 0, 1) * (0.35 + 0.65 * sstep(0.25, 0.75, vnoise(x * 0.38 + 2, z * 0.38 + 11)));
  return Number.isFinite(v) ? clamp(v, 0, 1) : 0;
}
export function valleyBarTuftK(x, z) {
  const B = GROUND195D.bars;
  if (!GROUND195D.on || !(z > 158 && z < 252)) return 0;
  const dw = x - westX(z);
  if (!(dw > 0.3)) return 0;
  const sh = valleyShore(x, z);
  if (!(sh > B.shore[0])) return 0;
  const p = sstep(0.5, 0.74, vnoise(x * B.f + 1.7, z * B.f + 9.2)) * (0.6 + 0.4 * sstep(0.4, 0.8, vnoise(x * 2.1, z * 2.1 + 4)));
  const v = B.k * p * sstep(B.shore[0], B.shore[1], sh) * Math.max((1 - sstep(B.wall - 1.5, B.wall + 1.5, dw)) * sstep(0.3, 0.9, dw), 0.35 * sstep(4.5, 7, sh));
  return Number.isFinite(v) ? clamp(v, 0, 1) : 0;
}
export const GROUND200D = {
  on: GROUND195D.on && !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ground200') === '0'),
  flats: [[-6.2, 189, 3.7, 7.6, 0.1], [-11.6, 208, 3.1, 5.6, -0.3], [-3.6, 222.5, 3.2, 7, 0.08], [-10.2, 236, 3.1, 6, 0.22], [-6.5, 168.5, 2.8, 4.6, 0.5], [-11.5, 250, 2.6, 4.2, 0], [-14.2, 178, 2.2, 4, -0.1]],
  flatEdge: [0.42, 0.42],
  wall: { w: [3.2, 6.4], f: 0.085, edge: 1.1 },
  cobble: { band: [0.4, 4.2], f: [0.28, 0.06], th: [0.6, 0.72] },
  water: [1.2, 2.4],
  grassZ: 254,
  stand: [0.12, 1.25],
};
export const GROUND204D = {
  on: GROUND200D.on && !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ground204') === '0'),
  keepGrass: 1,
  terrace: {
    w: [0.03, 0.3], standF: 0.2, clumpF: 0.7,
    mat: { k: [0.72, 0.28], c: 0.3, h: [0.85, 0.35] },
    litter: { k: [0.42, -0.3], c: 0, h: [1, 0] },
    clear: { k: [0.3, 0.7], c: 0.4, h: [0.8, 0.45] },
    tall: { k: [0.06, 0.95], c: 0.6, h: [0.75, 0.55] },
    clump: { k: [0.03, 0.4], c: 0.7, h: [0.8, 0.35] },
    dress: { k: [0, 0.25], c: 0.8, h: [0.85, 0.3] },
    lair: [27, 208, 9.5], lairEdge: 2.5,
    lairK: { mat: 1, litter: 1, clear: 1, tall: 0.4, clump: 0.15, dress: 0 },
    lairH: { mat: 1, litter: 1, clear: 0.75, tall: 0.55, clump: 0.6, dress: 0.6 },
  },
  rainCrack: 0.9, rainFlat: 0.4,
  clear: [[-15.6, 185.6, -12.2, 173, 1.2]],
};
const T204 = { k: 1, h: 1, w: 0 };
export function valleyTerrace204(x, z, role, o = T204) {
  o.k = 1; o.h = 1; o.w = 0;
  if (!GROUND204D.on || !(z > 190 && z < 226)) return o;
  const T = GROUND204D.terrace, w = sstep(T.w[0], T.w[1], valleyTerraceK(x, z));
  if (!(w > 0)) return o;
  const R = T[role] || T.tall;
  const st = sstep(0.3, 0.72, vnoise(x * T.standF + 3.7, z * T.standF + 8.1));
  const cl = sstep(0.25, 0.75, vnoise(x * T.clumpF + 11.3, z * T.clumpF + 2.9));
  let k = R.k[0] + R.k[1] * st * (1 - R.c + R.c * cl), h = R.h[0] + R.h[1] * st;
  const L = T.lair, lw = 1 - sstep(L[2] - T.lairEdge, L[2] + 0.5, Math.hypot(x - L[0], z - L[1]));
  if (lw > 0) {
    const lk = T.lairK[role] ?? 1, lh = T.lairH[role] ?? 1;
    k *= 1 - lw * (1 - lk); h *= 1 - lw * (1 - lh);
  }
  if (!Number.isFinite(k + h + w)) return o;
  o.k = clamp(k, 0, 1.5); o.h = clamp(h, 0.2, 2); o.w = w;
  return o;
}
export function valleyClear204(x, z, r) {
  if (!GROUND204D.on) return false;
  for (const [ax, az, bx, bz, hw] of GROUND204D.clear) {
    const vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz;
    const t = L2 > 1e-6 ? clamp(((x - ax) * vx + (z - az) * vz) / L2, 0, 1) : 0;
    const d = Math.hypot(x - ax - vx * t, z - az - vz * t);
    if (Number.isFinite(d) && d < hw + r) return true;
  }
  return false;
}
let WALLD = null;
function wallDistGrid() {
  if (WALLD) return WALLD;
  const g = grid(), n = g.nx * g.nz, d = new Float32Array(n), s = g.step, s2 = s * Math.SQRT2;
  for (let k = 0; k < n; k++) d[k] = g.rock[k] > 200 ? 0 : 1e4;
  for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) {
    const k = j * g.nx + i;
    let v = d[k];
    if (i > 0) v = Math.min(v, d[k - 1] + s);
    if (j > 0) { v = Math.min(v, d[k - g.nx] + s); if (i > 0) v = Math.min(v, d[k - g.nx - 1] + s2); if (i < g.nx - 1) v = Math.min(v, d[k - g.nx + 1] + s2); }
    d[k] = v;
  }
  for (let j = g.nz - 1; j >= 0; j--) for (let i = g.nx - 1; i >= 0; i--) {
    const k = j * g.nx + i;
    let v = d[k];
    if (i < g.nx - 1) v = Math.min(v, d[k + 1] + s);
    if (j < g.nz - 1) { v = Math.min(v, d[k + g.nx] + s); if (i < g.nx - 1) v = Math.min(v, d[k + g.nx + 1] + s2); if (i > 0) v = Math.min(v, d[k + g.nx - 1] + s2); }
    d[k] = v;
  }
  WALLD = d;
  return d;
}
export const valleyWallDist = (x, z) => { const v = sample(wallDistGrid(), x, z); return Number.isFinite(v) ? v : 1e4; };
const ZQ = { silt: 0, boulder: 0, cobble: 0, bar: 0, dw: 0, sh: 0 };
export function valleyBarZone(x, z, o = ZQ) {
  o.silt = 0; o.boulder = 0; o.cobble = 0; o.bar = 0; o.dw = 0; o.sh = 0;
  if (!GROUND200D.on || !(z > 150 && z < 266)) return o;
  const gv = sample(grid().gravel, x, z, 1 / 255), rk = sample(grid().rock, x, z, 1 / 255);
  if (!(gv > 0.35) || !(rk < 0.6)) return o;
  const D = GROUND200D, sh = valleyShore(x, z), dw = valleyWallDist(x, z);
  if (!Number.isFinite(sh + dw)) return o;
  o.bar = sstep(0.35, 0.7, gv) * (1 - sstep(0.3, 0.6, rk)) * sstep(-0.6, 0.2, sh) * sstep(142, 152, z);
  o.dw = dw; o.sh = sh;
  const W = D.wall, bw = W.w[0] + (W.w[1] - W.w[0]) * vnoise(z * W.f + x * 0.03 + 5.3, 2.7 + x * 0.02);
  const dwn = dw + (vnoise(x * 0.6 + 1.3, z * 0.6 + 8.1) - 0.5) * 1.3;
  const bo = (1 - sstep(bw - W.edge, bw + W.edge, dwn)) * sstep(D.water[0] - 0.4, D.water[1], sh);
  let si = 0;
  const E = D.flatEdge, en = (vnoise(x * E[0] + 31, z * E[0] + 17) - 0.5) * E[1] + (vnoise(x * 1.7 + 3, z * 1.7 + 9) - 0.5) * 0.1;
  for (const [cx, cz, ax, az, a] of D.flats) {
    const dx = x - cx, dz = z - cz;
    if (Math.abs(dz) > az + 3 || Math.abs(dx) > Math.max(ax, az) + 3) continue;
    const c = Math.cos(a), s = Math.sin(a), u = (c * dx - s * dz) / ax, v = (s * dx + c * dz) / az;
    si = Math.max(si, 1 - sstep(0.82, 1.04, Math.hypot(u, v) + en));
  }
  si = Math.max(si, sstep(0.74, 0.8, vnoise(x * 0.11 + 11, z * 0.05 + 3) + en * 0.4) * sstep(2.5, 4, sh) * sstep(5, 8, dw));
  si *= (1 - bo) * sstep(D.water[0] - 0.6, D.water[0] + 0.4, sh);
  const C = D.cobble, past = dwn - bw;
  const bW = C.band[1] * (0.55 + 0.6 * vnoise(z * 0.07 + 2.2, x * 0.05 + 9.4));
  const band = sstep(C.band[0] - 0.6, C.band[0] + 0.6, past) * (1 - sstep(bW - 1, bW + 1, past)) * sstep(0.25, 0.45, vnoise(z * 0.05 + 6.1, 4.4));
  const streak = sstep(C.th[0], C.th[1], vnoise(x * C.f[0] + 7.7, z * C.f[1] + 1.1) + en * 0.3) * sstep(1.5, 3, sh);
  const co = Math.max(band, streak * 0.9) * (1 - si) * (1 - bo) * sstep(D.water[0] - 0.4, D.water[1], sh);
  o.silt = clamp(si, 0, 1); o.boulder = clamp(bo, 0, 1); o.cobble = clamp(co, 0, 1);
  if (!Number.isFinite(o.silt + o.boulder + o.cobble + o.bar)) { o.silt = 0; o.boulder = 0; o.cobble = 0; o.bar = 0; }
  return o;
}
export const LEE200 = { cells: new Map(), k: 0.85, reach: 1.9 };
export function valleyLeeAdd(x, z, r, lx, lz) {
  if (!Number.isFinite(x + z + r + lx + lz)) return;
  const key = Math.floor(x / 4) * 1000 + Math.floor(z / 4);
  if (!LEE200.cells.has(key)) LEE200.cells.set(key, []);
  LEE200.cells.get(key).push([x, z, r, lx, lz]);
}
export function valleyLeeK(x, z) {
  if (!GROUND200D.on || !LEE200.cells.size) return 0;
  const ci = Math.floor(x / 4), cj = Math.floor(z / 4);
  let v = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    const L = LEE200.cells.get((ci + a) * 1000 + cj + b);
    if (!L) continue;
    for (const [bx, bz, r, lx, lz] of L) {
      const dx = x - bx, dz = z - bz, d = Math.hypot(dx, dz) - r;
      if (!(d > -0.15) || d > LEE200.reach) continue;
      const side = (dx * lx + dz * lz) / Math.max(1e-3, Math.hypot(dx, dz));
      const f = sstep(-0.35, 0.35, side) * (1 - sstep(LEE200.reach * 0.4, LEE200.reach, d)) * (0.55 + 0.45 * vnoise(x * 2.3 + 5, z * 2.3));
      v = Math.max(v, f);
    }
  }
  return Number.isFinite(v) ? clamp(v * LEE200.k, 0, 1) : 0;
}
export const VSTEP = { k: 1, depth: 0, roll: false, blocked: 0, swimClimb: 0 };
const blockedStep = (ax, az, bx, bz, swim = false) => {
  const d = Math.hypot(bx - ax, bz - az);
  if (d < 1e-5) return false;
  const ha = valleyHeight(ax, az), hb = valleyHeight(bx, bz);
  if (swim && LEDGE387.live && VRC238.own) { const k7 = step387(ax, az, bx, bz, VRC238.feetY, ha, hb); if (k7) return k7 < 0 || (k7 > 1 && !VRC238.dropOK); }
  if (swim) {
    const wa = valleyWaterLevel(az), wb = valleyWaterLevel(bz), da = Math.max(0, wa - ha), dbw = Math.max(0, wb - hb);
    if (SWIM238.live && az > 120 && bz > 120 && swimStepOk238(da, wa, hb, dbw)) { if (dbw < 0.05 && hb - ha > VALLEY.slopeBlock * d + 0.03) VSTEP.swimClimb++; return false; }
    if (bz > 120 && swimDropOk238(ha, dbw, wb)) return false;
  }
  if (Math.abs(hb - ha) > (VRC238.grade > 0 ? VRC238.grade : VALLEY.slopeBlock) * d + 0.03 && !(VRC238.dropOK && hb < ha)) return true;
  if (swim) return false;
  const db = valleyWaterLevel(bz) - hb;
  return db > VALLEY.wade.block && db > valleyWaterLevel(az) - ha;
};
export function valleySteep294(ax, az, bx, bz) {
  const d = Math.hypot(bx - ax, bz - az);
  if (d < 1e-5 || (!(bz > VALLEY.z0 + 1) && !(az > VALLEY.z0 + 1))) return false;
  return valleyHeight(bx, bz) - valleyHeight(ax, az) > (VRC238.grade > 0 ? VRC238.grade : VALLEY.slopeBlock) * d + 0.03;
}
const RQ337 = { d: 0, s: 0 };
const high337 = (L) => ((CLIMB337.on && VRC238.hand337) || on387(L.x, L.z, L.y, valleyHeight(L.x, L.z))   || top348(L.x, L.z)) && L.y - ravineFloor227(ravineAt227(L.x, L.z, RQ337).s) > CLIMB337.keep;
export function valleyStep(pos, last) {
  VSTEP.k = 1; VSTEP.depth = 0;
  if (!(pos.z > VALLEY.z0 + 1) && !(last.z > VALLEY.z0 + 1)) return;
  let dx = pos.x - last.x, dz = pos.z - last.z;
  if (!(dx * dx + dz * dz < 2.25)) return;
  const Wd = VALLEY.wade, depth = LEDGE387.live && VRC238.own && VRC238.feetY > valleyWaterLevel(pos.z) + 0.4 ? 0 : valleyDepth(pos.x, pos.z);
  VSTEP.depth = depth;
  if (depth > Wd.from && !SWIM238.live) {
    let k = 1 - Wd.lose * sstep(Wd.from, Wd.full, depth);
    if (VSTEP.roll && depth > Wd.rollFrom) k *= Wd.rollK;
    VSTEP.k = k;
    dx *= k; dz *= k;
    pos.x = last.x + dx; pos.z = last.z + dz;
  }
  if (slideStep(pos, last.x, last.z, SWIM238.on)) VSTEP.blocked++;
  if (A229.on && pos.z > AREA227.carveZ && !high337(last)) ravineKeep229(pos, valleyHeight);
}
const own387 = (x, z, swim) => (swim && LEDGE387.live && VRC238.own ? over387(x, z, valleyHeight(x, z), VRC238.feetY + LEDGE387.tol) : valleyHeight(x, z));
function slideStep(pos, lx, lz, swim = false) {
  if (!blockedStep(lx, lz, pos.x, pos.z, swim)) return 0;
  const dx = pos.x - lx, dz = pos.z - lz;
  const e = 0.3, gx = own387(lx + e, lz, swim) - own387(lx - e, lz, swim), gz = own387(lx, lz + e, swim) - own387(lx, lz - e, swim);
  const gl = Math.hypot(gx, gz);
  if (gl > 1e-4) {
    const tx = -gz / gl, tz = gx / gl, along = dx * tx + dz * tz;
    const sx = lx + tx * along, sz = lz + tz * along;
    if (!blockedStep(lx, lz, sx, sz, swim)) { pos.x = sx; pos.z = sz; return 1; }
  }
  if (!blockedStep(lx, lz, pos.x, lz, swim)) { pos.z = lz; return 1; }
  if (!blockedStep(lx, lz, lx, pos.z, swim)) { pos.x = lx; return 1; }
  pos.x = lx; pos.z = lz;
  return 2;
}
export const BOAR210 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('boar210') === '0'),
  ring: 0.9,
  pushRate: 3.0,
  far: 2.5,
  face: 1.4,
  tiltRise: 0.55,
  n: { steps: 0, slid: 0, stayed: 0, pushed: 0, offFace: 0, wallCrash: 0 },
};
const C8 = [1, 0.7071, 0, -0.7071, -1, -0.7071, 0, 0.7071], S8 = [0, 0.7071, 1, 0.7071, 0, -0.7071, -1, -0.7071];
export function valleyBodyStep(pos, lx, lz, maxPush = 0, ring = BOAR210.ring) {
  if (!(pos.z > VALLEY.z0 + 1) && !(lz > VALLEY.z0 + 1)) return 0;
  if (!Number.isFinite(pos.x + pos.z + lx + lz)) return 0;
  const dx = pos.x - lx, dz = pos.z - lz;
  if (!(dx * dx + dz * dz < BOAR210.far * BOAR210.far)) return 0;
  BOAR210.n.steps++;
  let res = 0;
  const e = 0.3;
  const gx = valleyHeight(lx + e, lz) - valleyHeight(lx - e, lz), gz = valleyHeight(lx, lz + e) - valleyHeight(lx, lz - e);
  const gl = Math.hypot(gx, gz) / (2 * e);
  if (gl > BOAR210.face) {
    const m = Math.max(maxPush * 2, 0.08) / (gl * 2 * e);
    pos.x = lx - gx * m; pos.z = lz - gz * m;
    BOAR210.n.offFace++;
    return 8;
  }
  const r = slideStep(pos, lx, lz);
  if (r === 1) { res |= 1; BOAR210.n.slid++; } else if (r === 2) { res |= 2; BOAR210.n.stayed++; }
  if (ring > 0 && maxPush > 0) {
    const hc = valleyHeight(pos.x, pos.z), lim = VALLEY.slopeBlock * ring + 0.03;
    let px = 0, pz = 0;
    for (let a = 0; a < 8; a++) {
      const dh = Math.abs(valleyHeight(pos.x + C8[a] * ring, pos.z + S8[a] * ring) - hc);
      if (dh > lim) { const w = Math.min(1, (dh - lim) / lim); px -= C8[a] * w; pz -= S8[a] * w; }
    }
    const pl = Math.hypot(px, pz);
    if (pl > 1e-3) {
      const k = Math.min(maxPush, maxPush * pl) / pl, tx = pos.x + px * k, tz = pos.z + pz * k;
      if (Number.isFinite(tx + tz) && !blockedStep(pos.x, pos.z, tx, tz)) { pos.x = tx; pos.z = tz; res |= 4; BOAR210.n.pushed++; }
    }
  }
  return res;
}
export function riseClamp(h, hc, d, k = BOAR210.tiltRise) {
  if (!Number.isFinite(h)) return hc;
  const lim = Math.abs(k * d);
  return h - hc > lim ? hc + lim : h - hc < -lim ? hc - lim : h;
}
export const valleyBounds = (z) => (z > VALLEY.bounds.wideFrom ? VALLEY.bounds.gorge : VALLEY.bounds.forest);
let REACH = null;
export function valleyReach() {
  if (REACH) return REACH;
  const g = grid(), n = g.nx * g.nz, r = new Uint8Array(n), stack = [];
  const cx = (i) => g.x0 + i * g.step, cz = (j) => g.z0 + j * g.step;
  const inB = (i, j) => { const z = cz(j), b = valleyBounds(z), x = cx(i); return x >= b.minX && x <= b.maxX && z <= b.maxZ; };
  const seed = (x, z) => { const i = Math.round((x - g.x0) / g.step), j = Math.round((z - g.z0) / g.step), k = j * g.nx + i; if (!r[k]) { r[k] = 1; stack.push(k); } };
  for (let x = -30; x <= 30; x += 2) seed(x, VALLEY.z0 + 1);
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  while (stack.length) {
    const k = stack.pop(), i = k % g.nx, j = (k - i) / g.nx;
    for (const [di, dj] of D) {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= g.nx || b >= g.nz) continue;
      const q = b * g.nx + a;
      if (r[q] || !inB(a, b)) continue;
      const d = g.step * (di && dj ? Math.SQRT2 : 1), ha = g.h[k], hb = g.h[q];
      if (Math.abs(hb - ha) > VALLEY.slopeBlock * d + 0.03) continue;
      const db = valleyWaterLevel(cz(b)) - hb;
      if (db > VALLEY.wade.block && db > valleyWaterLevel(cz(j)) - ha) continue;
      r[q] = 1; stack.push(q);
    }
  }
  REACH = r;
  return r;
}
export function valleyReachNear(x, z, pad = 0) {
  const g = grid(), r = valleyReach();
  const at = (px, pz) => {
    const i = Math.round((px - g.x0) / g.step), j = Math.round((pz - g.z0) / g.step);
    return i >= 0 && j >= 0 && i < g.nx && j < g.nz && r[j * g.nx + i] === 1;
  };
  if (at(x, z)) return true;
  if (pad > 0) for (let a = 0; a < 8; a++) { const c = Math.cos(a * 0.7854), s = Math.sin(a * 0.7854); if (at(x + c * pad, z + s * pad) || at(x + c * pad * 0.5, z + s * pad * 0.5)) return true; }
  return false;
}
export function polyDist(pts, x, z) {
  let bd = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], ex = pts[i + 1][0] - ax, ez = pts[i + 1][1] - az;
    const t = clamp(((x - ax) * ex + (z - az) * ez) / Math.max(1e-9, ex * ex + ez * ez), 0, 1);
    bd = Math.min(bd, Math.hypot(x - ax - ex * t, z - az - ez * t));
  }
  return bd;
}
const LX = (z, off = 0) => [Math.round((ledgeX(z) + off) * 10) / 10, z];
export const ROUTE = {
  forest: [[1.5, 17], [0.5, 37], [0, 60], [3, 78], [10.5, 87], [9, 97], [7, 108]],
  vale: [[10.5, 87], [9, 97], [7, 108], [5, 118], [3.5, 130], [2.5, 142], [4, 153]],
  ford: [[4, 153], [-3, 162], [-11, 171], [-10, 190], [-7, 205], [-7, 225], [-8, 242], [-8, 254], [-6, 262]],
  ledge: [[4, 153], LX(156), LX(165), LX(180), LX(195), LX(206), LX(218), LX(230), LX(240), LX(250), LX(258), LX(263), LX(268), [17, 270]],
};
export const SIGNPOST = { pos: [8.6, 96], face: [9, 90], title: 'この先 渓谷', text: '浅瀬／高台を経て 淵へ' };
export const ARENA = { centre: VALLEY.arena.centre, radius: VALLEY.arena.radius, pool: VALLEY.pool, entrances: [[-8, 254], [20.5, 268]] };
export const NUSHI_SPAWN = { pos: [1, 280], face: [0, 262] };
export const NUSHI211W = {
  on: !(typeof location !== 'undefined' && /[?&]nushi211=0/.test(location.search)),
  seg: [0, 0, 0, 0], k: [0, 0],
  haze: 0.85,
  web: 1,
  mirror: 0.6,
  soft: [0.45, 0.35],
  safeR: 3.6, youngPad: 3,
};
export const nushiSpawn = NUSHI_SPAWN;
export const OUTCROPS = [
  { id: 'ford', route: 'ford', pos: [-16.6, 188], face: [-10, 189], yield: 2 },
  { id: 'ledge', route: 'ledge', pos: [LX(229, 1.75)[0], 229], face: [LX(229)[0], 229.5], yield: 4 },
];
export const SPAWN_ZONES = [
  { kind: 'wolf', centre: [4, 127], radius: 9, count: 3 },
  { kind: 'piglet', centre: [-9, 68], radius: 8, count: 3 },
  { kind: 'crab', centre: [-9, 176], radius: 8, count: 4 },
  { kind: 'serow', centre: [13, 249.5], radius: 2, count: 2, homeR: 4 },
  { kind: 'juvenile', centre: [-8, 263], radius: 8, count: 3 },
  { kind: 'juvenile', centre: [-4, 240], radius: 8, count: 3 },
];
export const spawnZones = SPAWN_ZONES;
export const BOAR_HOMES = [
  { centre: [0, 60], radius: 17 },
  { centre: [-7, 141], radius: 7, road: true },
  { centre: [-9, 214], radius: 10 },
];
export const boarHomes = BOAR_HOMES;
export const CAIRN = { pos: [14.2, 259.2] };
export const NPCS = [
  { id: 'gatherer', node: 'Gatherer', name: '薬草採り', pos: [3.4, 41], face: [0, 44], tint: [0.8, 0.95, 0.7], lines: [
    'ああ、狩人さん。この道をまっすぐ行くと、イノシシの広場に出るよ。',
    '広場の奥、大きな古木のわきを抜けると道は下りになって、渓谷の川に突き当たる。',
    'そこで道は二つに分かれる。川を渡る浅瀬と、崖をのぼる高台さ。',
    '浅瀬は近いが足を取られる。高台は遠回りだけど濡れずに済む。好きなほうを選びな。'] },
  { id: 'peddler', node: 'Peddler', name: '行商人', pos: [12.5, 91.4], face: [9, 90.5], sit: true, tint: [1.0, 0.82, 0.6], lines: [
    '一服していきな。この先は渓谷だ。蒼鉄鉱（そうてっこう）って青鼠色の鉱石が出る。',
    '川べりの鉱脈は手早く掘れるが量は少ない。高台の鉱脈は遠いぶん、よく出る。',
    '拠点の鍛冶台なら、蒼鉄鉱五つで鉈が打てる。牙の鉈より軽くて、溜めが早い刃になるそうだ。',
    '鉱脈は一度掘ると、しばらくは出ない。拠点に戻って出直せば、また掘れるよ。'] },
  { id: 'ferryman', node: 'Ferryman', name: '渡し場の猟師', pos: [7.2, 154.5], face: [0, 160], tint: [0.7, 0.75, 0.85], lines: [
    'ここが渡し場だ。昔は舟を出していたが、今は浅瀬を歩いて渡るしかない。',
    '川砂利に、腹を引きずった太い跡があるだろう。奥の淵に、でかいのが棲んでいる。',
    '水の中じゃ手がつけられんが、乾いた砂利の上に長くいると息が上がるらしい。',
    '左の浅瀬を渡れば川沿いに淵まで近い。右の崖道は高台を回る。どちらも奥で淵に出る。'] },
  { id: 'angler', node: 'Angler', name: '釣り人', pos: [0.6, 199], face: [6, 200], scale: 0.9, tint: [0.75, 0.9, 1.0], lines: [
    'わっ、びっくりした……。狩人さんか。魚が逃げちゃうから、静かにね。',
    'この辺の砂利には川ガニがいるんだ。はさまれると痛いよ。',
    '奥へ行くと小さいサンショウウオもいる。淵のヌシの子分だって、じいちゃんが言ってた。',
    'あいつら、水をばしゃばしゃ鳴らすと寄ってくるんだ。浅瀬はそっと歩いたほうがいいよ。'],
    hihiLine: { at: 4, line: 'それと、崖の上。大きな狒々が石を投げてくるんだ。川の真ん中に立ってると狙われるよ。' } },
  { id: 'lookout', node: 'Lookout', name: '高台の見張り', pos: [LX(240, 0.9)[0], 240], face: [2, 268], tint: [0.9, 0.85, 0.75], lines: [
    'ここからなら谷がよく見える。川の先、崖に囲まれた丸い淵がわかるか。',
    'あそこがヌシの棲み処だ。南側が広い砂利浜になっている。戦うならあの上だ。',
    'この岩棚の壁ぎわには蒼鉄鉱の太い鉱脈が出ている。川べりのものより、ずっと採れる。',
    'この先で道は淵の西側へ下りる。足を踏み外すなよ。'],
    hihiLine: { at: 2, line: '右手の岩棚の奥に、大狒々が居ついた。高台の道を通るなら、あまり近づくな。' } },
  { id: 'elder', node: 'Elder', name: '古老の狩人', pos: [13, 258], face: [2, 275], tint: [0.85, 0.8, 0.8], lines: [
    '……淵に用か。ならば、ここに手を合わせていけ。',
    '淵ヌシは、この谷がまだ若かった頃からあの水の底にいる。人の背丈の三倍はある大山椒魚じゃ。',
    '水の中では岩のように重く、蛇のように速い。だが陸に上がれば、肌が乾いて鈍くなる。',
    '深みには入るな。砂利浜へ誘い出し、乾くのを待って斬れ。それが昔からの狩り方じゃ。'] },
];
if (CLIMB294.on) NPCS[0].lines.push(CLIMB294.teach.npc);
headHost348(valleyHeight, valleyWall238);
northRaw349(terrainHeight);
