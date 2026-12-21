import { SEA, MAT } from './outer297.js';
import { gnoise, vnoise, rnd, clamp, lerp, sstep, smax, smin, segDist, ramp } from './outer297-hash.js';
import { SEAFIN334, head334, headMat334, fall334, fallReset334 } from './seafin334.js';
import { HEAD348, pieces348, trail348 } from './head348.js';
import { NORTH349, pieces349 } from './north349.js';
import { SOUTH361, inSouth361, inCorner361, southH361, southMat361, edge361, wayD361, shore361, tideRun361 } from './south361.js';
import { COAST361, air361 } from './coast361.js';
import { SEAFIN335, cape335, capeMat335, fall335, fallReset335 } from './seafin335.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const NO_DIVE = !!Q && Q.get('dive330') === '0';
const fin = Number.isFinite;
const SEED = 329;
export const SEA329 = {
  on: !(Q && ['sea329', 'free218', 'look297', 'outer297', 'desert291', 'desert287', 'desert285', 'desert283', 'wide281'].some((k) => Q.get(k) === '0')),
  name: '潮見の浦',
  x0: -70,
  vx: -72, gz: 108,
  sea: SEA, step: 4 / 3, N: 48, cx: 5, cz: 11,
  bounds: { x0: -390, x1: -70, z0: -208, z1: 496 },
  pass: { z: [-6.5, 12.5], soft: 7, cut: 1.4 },
  back: [63, 79], backZ: [-27, 97],
  spur: { pts: [[1.2, 18.6], [-9, 19.4], [-19, 17.0], [-27.5, 11.9], [-36, 6.4], [-46.2, 2.2], [-58, 2.6], [-70, 3.6], [-84, 5.6], [-98, 5.2], [-112, 6.6]], w: 0.8, grass: 1.8, clear: 2.7 },
  fall: [[70, null], [84, -2.75], [98, -5.6], [112, -7.5]],
  tide: { amp: 0.7, period: 660, first: 0.02 },
  bar: { crest: -9.35, half: 4.2, side: 0.11, pts: [[138, 7], [156, 9], [176, 15.5], [194, 21], [212, 21]] },
  isle: { id: 'shiomi', name: '潮見島', x: -240, z: 22, r: 34, top: 3.4 },
  edge: { e: 352, z0: -178, z1: 440, soft: 10 },
  west: { z0: -31, e0: 73.6, z1: 104, e1: 75.2 },
  far: 620, clim: [58, 84],
  places: [
    { id: 'sea329', name: '潮見の浦', at: [-126, -14], text: '森の東の土手を抜けた先の入り江。潮が引くと、沖の島まで砂州が現れる。' },
    { id: 'isle329', name: '潮見島', at: [-240, 24], text: '浦の沖の小島。砂州が沈んだら、泳いで戻る。沖側は深く、崖から跳び込める。' },
    { id: 'head329', name: '鵜の岬', at: [-158, 146], text: '浦の北の崖。浜の端から草の道が登る。崖は手でも登れる。' },
    { id: 'pool329', name: '青井戸', at: [-139, 186], text: '岬の上に口を開けた竪穴。底は海とつながっている。' },
    { id: 'stack329', name: '飛び岩の鼻', at: [-196, -118], text: '浦の南の岩場。沖の立ち岩まで、岩から岩へ跳んで渡れる。' },
    ...(NO_DIVE ? [] : [{ id: 'gate330', name: '沈んだ門', at: [-231.5, -47], text: '海の底に立つ赤い布の門。深い所で C を押している間もぐれる。' }]),
  ],
  ink: { name: '東 の 海', at: [-318, 112] },
  thorn: { gap: 1.5, r: 1.0 },
  n: { turned: 0 },
};
const S = SEA329, B = S.bounds;
const KZ = [[-230, 30], [-206, 52], [-194, 108], [-176, 158], [-150, 180], [-120, 178], [-96, 162], [-68, 150], [-36, 142], [0, 138], [36, 139], [66, 148], [92, 160], [112, 178], [140, 194], [170, 190], [196, 172], [222, 181], [262, 160], [306, 178], [350, 156], [396, 172], ...(HEAD348.on ? [[424, 148], [438, 96], [443, 74], [456, 50]] : [[432, 150], [454, 108], [468, 62]]), [500, 30]];
function cubic(K, v) {
  const n = K.length;
  if (v <= K[0][0]) return K[0][1];
  if (v >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (i < n - 2 && v >= K[i + 1][0]) i++;
  const [x0, y0] = K[i], [x1, y1] = K[i + 1], h = x1 - x0, t = (v - x0) / h;
  const m0 = i ? (y1 - K[i - 1][1]) / (x1 - K[i - 1][0]) : (y1 - y0) / h, m1 = i < n - 2 ? (K[i + 2][1] - y0) / (K[i + 2][0] - x0) : (y1 - y0) / h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1;
}
export const shoreE329 = (z) => cubic(KZ, z);
const wobZ = (E, z) => (z > 76 && z < 136 ? z + (7.5 * gnoise(SEED, 91, E * 0.036, 3.1) + 2.4 * gnoise(SEED, 92, E * 0.13, 1.7)) * sstep(76, 92, z) * (1 - sstep(116, 136, z)) : z < -56 && z > -124 ? z + (7 * gnoise(SEED, 93, E * 0.036, 8.1) + 2.2 * gnoise(SEED, 94, E * 0.13, 5.7)) * sstep(-56, -72, z) * (1 - sstep(-104, -124, z)) : z);
export const rocky329 = (z, E = NaN) => { const v = E === E ? wobZ(E, z) : z; return Math.max(sstep(98, 114, v), sstep(-80, -100, v)); };
const flat = (z) => sstep(42, 62, z) * (1 - sstep(92, 106, z));
const beachK = (z) => lerp(0.055, 0.027, flat(z));
const tab = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (v - a) / (b - a); } return T[T.length - 1][1]; };
const BED = [[0, 0], [14, 0.75], [26, 1.7], [42, 3.2], [64, 5.1], [94, 6.8], [140, 7.9], [210, 8.8], [320, 9.6]];
const smoothTab = (T, v, w) => (tab(T, v - w) + 2 * tab(T, v) + tab(T, v + w)) / 4;
const HOST = { forest: null, valley: null };
let GRID = null;
export function seaHost329(h) { if (h && h.forest) { HOST.forest = h.forest; HOST.valley = h.valley || null; GRID = null; WAYS_READY = false; S.rev = (S.rev || 0) + 1; fallReset334(); fallReset335(); } }
const wall = (z) => {
  const f = HOST.forest ? HOST.forest(S.x0, z) : 3 * (1 - passK329(z)) + 0.4;
  if (!(z > S.gz)) return f;
  const v = HOST.valley ? HOST.valley(S.vx, z) : 1 + 7.5 * sstep(108, 122, z);
  return lerp(f, v, sstep(S.gz, S.gz + 1.4, z));
};
export function passK329(z) {
  const p = S.pass;
  return S.on ? sstep(p.z[0] - p.soft, p.z[0], z) * (1 - sstep(p.z[1], p.z[1] + p.soft, z)) : 0;
}
export function bankKeep329(x, z) {
  if (!S.on || !(x < 0)) return 1;
  const back = sstep(S.back[0], S.back[1], -x) * sstep(S.backZ[0] - 5, S.backZ[0] + 5, z) * (1 - sstep(S.backZ[1] - 5, S.backZ[1] + 5, z));
  return (1 - passK329(z)) * (1 - back);
}
export function passCut329(x, z) { return S.on && x < -56 ? S.pass.cut * sstep(56, 72, -x) * passK329(z) : 0; }
const SP = [0, 0];
export function spurD329(x, z) {
  if (!S.on) return 99;
  const P = S.spur.pts;
  let best = 1e9;
  for (let i = 0; i < P.length - 1; i++) { segDist(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], SP); if (SP[0] < best) best = SP[0]; }
  return best;
}
function wayH(E, z0) {
  const F = S.fall;
  for (let i = 1; i < F.length; i++) if (E <= F[i][0]) { const a = F[i - 1][1] === null ? z0 : F[i - 1][1]; return lerp(a, F[i][1], (E - F[i - 1][0]) / (F[i][0] - F[i - 1][0])); }
  return F[F.length - 1][1];
}
export const WAYS329 = [
  { id: 'head', w: 1.6, s: 4.4, pts: [[117, 84, null], [108, 96, -4.9], [112, 107, -1.7], [122, 117, 1.6], [134, 125, 4.6], [144, 136, 7.4], [142, 150, 9.6]] },
  { id: 'cape', w: 1.5, s: 4.2, pts: [[113, -70, null], [104, -85, -4.0], [108, -98, -0.6], [120, -106, 2.2], [134, -112, 4.2]] },
];
let WAYS_READY = false;
const wq = [0, 0];
function graded(E, z, h) {
  if (!WAYS_READY) { WAYS_READY = true; for (const W of WAYS329) { const p = W.pts[0]; p[2] = -99; p[2] = bare(p[0], p[1]); } }
  for (const W of WAYS329) {
    let bd = 1e9, bh = 0;
    for (let i = 0; i < W.pts.length - 1; i++) {
      const a = W.pts[i], b = W.pts[i + 1];
      if (Math.min(a[1], b[1]) - 9 > z || Math.max(a[1], b[1]) + 9 < z) continue;
      segDist(E, z, a[0], a[1], b[0], b[1], wq);
      if (wq[0] < bd) { bd = wq[0]; bh = lerp(a[2], b[2], wq[1]); }
    }
    if (bd < W.w + W.s) h = lerp(bh, h, sstep(W.w, W.w + W.s, bd));
  }
  return h;
}
export function wayD329(E, z) {
  let d = 1e9;
  for (const W of WAYS329) for (let i = 0; i < W.pts.length - 1; i++) { segDist(E, z, W.pts[i][0], W.pts[i][1], W.pts[i + 1][0], W.pts[i + 1][1], wq); if (wq[0] < d) d = wq[0]; }
  return d;
}
function isleR(a) { return S.isle.r * (1 + 0.09 * Math.sin(2 * a + 0.7) + 0.06 * Math.sin(3 * a + 2.1) + 0.035 * Math.sin(5 * a + 4.0)); }
function isleU(E, z) { const dx = -(E + S.isle.x), dz = z - S.isle.z; const a = Math.atan2(dz, dx); return [Math.hypot(dx, dz) / isleR(a), a, Math.hypot(dx, dz) - isleR(a)]; }
function isleH(E, z) {
  const [u, a] = isleU(E, z);
  if (!(u < 2.2)) return -99;
  const k = 0.5 + 0.5 * Math.cos(a - 0.15) * sstep(0.04, 0.42, u);
  const gentle = lerp(S.isle.top, SEA, Math.pow(clamp((u - 0.16) / 0.84, 0, 3), 1.05)) - 5.5 * Math.max(0, u - 1);
  const e = u + 0.05 * gnoise(SEED, 31, E * 0.16, z * 0.16) + 0.018 * gnoise(SEED, 32, E * 0.5, z * 0.5);
  const crown = S.isle.top + 0.9 * gnoise(SEED, 33, E * 0.07, z * 0.07) - 2.2 * u * u;
  const step = lerp(crown, -4.2, ramp((e - 0.66) / 0.1));
  const steep = lerp(step, -14, ramp((e - 0.9) / 0.1)) - 2 * Math.max(0, u - 1.05);
  return lerp(steep, gentle, sstep(0.3, 0.86, k));
}
export const POOL329 = { E: 139, z: 181, r: 8.2, bed: -16.5, cleft: [[143, 181], [158, 184], [176, 181], [196, 180]], half: 1.9 };
function poolCut(E, z, h) {
  const P = POOL329;
  if (z < P.z - 24 || z > P.z + 24 || E < P.E - 24) return h;
  const d = Math.hypot(E - P.E, z - P.z) + 0.9 * gnoise(SEED, 41, E * 0.2, z * 0.2);
  let v = lerp(P.bed, 99, ramp((d - P.r) / 2.4));
  for (let i = 0; i < P.cleft.length - 1; i++) {
    const a = P.cleft[i], b = P.cleft[i + 1];
    segDist(E, z, a[0], a[1], b[0], b[1], wq);
    v = Math.min(v, lerp(-13.5, 99, ramp((wq[0] - P.half - 0.35 * gnoise(SEED, 42, E * 0.3, z * 0.3)) / 2.2)));
  }
  return v < h ? v : h;
}
export const STACKS329 = [
  { E: 188.5, z: -128, r: 2.6, top: -7.5 }, { E: 194.2, z: -131.4, r: 2.5, top: -6.8 }, { E: 199.6, z: -127.6, r: 2.7, top: -6.0 }, { E: 206, z: -130.6, r: 2.9, top: -5.0 }, { E: 215.5, z: -127, r: 6.2, top: -0.6 },
  { E: 196, z: -166, r: 4.6, top: -1.5 }, { E: 212, z: 148, r: 5.2, top: 3.5 }, { E: 222, z: 160, r: 3.2, top: -3.5 }, { E: 206, z: 232, r: 5.6, top: 2.2 },
  { E: 282, z: 2, r: 4.2, top: -3.2 }, { E: 290, z: 12, r: 2.8, top: -6.2 }, { E: 262, z: 66, r: 3.4, top: -5.4 }, { E: 308, z: 250, r: 5.4, top: 1.0 }, { E: 246, z: -78, r: 4.4, top: -3.8 },
].map((s) => ({ x: -s.E, z: s.z, r: s.r, top: s.top, id: 'stack329' }));
function inland(E, z) {
  const zw = wobZ(E, z), sK = sstep(-24, -66, zw), nK = sstep(96, 126, zw);
  let t = -1.35 + 0.75 * gnoise(SEED, 1, E * 0.05, z * 0.05) + 0.22 * gnoise(SEED, 2, E * 0.19, z * 0.19);
  if (sK > 0) t = lerp(t, 4.6 + 3.1 * gnoise(SEED, 3, E * 0.023 + 7, z * 0.025) + 0.7 * gnoise(SEED, 4, E * 0.09, z * 0.09) + 2.6 * sstep(110, 76, E), sK);
  if (nK > 0) t = lerp(t, 9.6 + 1.9 * gnoise(SEED, 5, E * 0.02, z * 0.018) + 0.55 * gnoise(SEED, 6, E * 0.08, z * 0.08) + 2.4 * sstep(190, 300, z), nK);
  const e0 = z > S.gz ? 72 : 70, w = sstep(e0, e0 + lerp(16, 20, nK), E);
  return w < 1 ? lerp(wall(z), t, w) : t;
}
export function coastD329(E, z) {
  const e = 1.5, c = shoreE329(z), k = (shoreE329(z + e) - shoreE329(z - e)) / (2 * e);
  return (E - c) / Math.sqrt(1 + k * k);
}
function sandy(E, z, d, land) {
  const K = beachK(z), run = lerp(32, 40, flat(z)), dune = (1.5 + 0.9 * gnoise(SEED, 11, z * 0.06, 3.3)) * (1 - 0.75 * sstep(0.35, 0.7, vnoise(SEED, 12, z * 0.045, 0.5))) * sstep(7, 24, Math.abs(z - 5.5));
  const ridge = land + Math.max(0, dune) * Math.exp(-(((d + run + 17) / 7.5) ** 2));
  const bK = -d * K + 0.46 * Math.max(0, -d - run) + 0.1 * gnoise(SEED, 13, E * 0.07, z * 0.05) * sstep(6, -10, d);
  const beach = SEA + (d < 0 ? bK : -lerp(K / 0.0536, 1, sstep(26, 74, d)) * smoothTab(BED, d, 5));
  return d < 0 ? smin(ridge, beach, 1.6) : beach;
}
function rockyShore(E, z, d0, land) {
  const d = d0 + 3.0 * gnoise(SEED, 21, z * 0.075, E * 0.04) + 1.1 * gnoise(SEED, 22, z * 0.27, E * 0.16) + 0.45 * gnoise(SEED, 23, z * 0.8, E * 0.6);
  const lw = 2.8 * sstep(0.35, 0.75, vnoise(SEED, 24, z * 0.05, 1.5)), lf = 0.34 + 0.3 * vnoise(SEED, 25, z * 0.035, 2.5);
  const sw = 10.5 * sstep(0.46, 0.8, vnoise(SEED, 26, z * 0.04, 4.5)) * (z < 0 ? 1 : 0.8);
  const shelf = -8.75 - 0.3 * vnoise(SEED, 27, E * 0.35, z * 0.35) - 0.04 * Math.max(0, d);
  const bed = -12.4 - 0.9 * gnoise(SEED, 28, E * 0.06, z * 0.06) - 0.052 * clamp(d, 0, 80);
  const foot = sw > 1 ? lerp(shelf, bed, ramp((d - sw) / 2.2)) : bed, hl = lerp(foot, land, lf);
  if (d >= 0) return foot;
  if (d > -1.6) return lerp(hl, foot, ramp((d + 1.6) / 1.6));
  if (d > -1.6 - lw) return hl + 0.12 * (-1.6 - d);
  const top = land - 0.5 * sstep(-9, -3, d + lw);
  return lerp(top, hl, ramp((d + 3.4 + lw) / 1.8));
}
export function ground329(E, z) {
  let h = graded(E, z, bare(E, z));
  if (E < 122 && z > -24 && z < 36) {
    const sd = spurD329(-E, z);
    if (sd < 11) h = lerp(wayH(E, wall(z)), h, sstep(1.6, 10.5, sd) + (1 - sstep(1.6, 10.5, sd)) * sstep(106, 118, E));
  }
  return fin(h) ? h : SEA - 6;
}
function bare(E, z) { return z < -60 ? cape335(E, z, bare0, wayD329) : head334(E, z, bare0, wayD329); }
function bare0(E, z) {
  const land = inland(E, z), d = coastD329(E, z), rk = rocky329(z, E);
  let h;
  if (d < -70) h = land;
  else {
    const a = rk < 1 ? sandy(E, z, d, land) : 0, b = rk > 0 ? rockyShore(E, z, d, land) : 0;
    h = rk <= 0 ? a : rk >= 1 ? b : lerp(a, b, rk);
  }
  if (d > 8) {
    const far = sstep(18, 60, d);
    h += 0.7 * far * gnoise(SEED, 51, E * 0.035, z * 0.035) + 0.18 * far * gnoise(SEED, 52, E * 0.16, z * 0.16);
    const reef = sstep(0.2, 0.55, gnoise(SEED, 53, E * 0.028 + 4, z * 0.028)) * far;
    if (reef > 0) h += reef * (2.2 + 2.0 * gnoise(SEED, 54, E * 0.13, z * 0.13) + 0.9 * gnoise(SEED, 55, E * 0.4, z * 0.4));
    h = Math.min(h, SEA - 2.2 + 12 * (1 - far));
  }
  if (E > 130 && E < 300 && z > -60 && z < 104) {
    const P = S.bar.pts;
    let bd = 1e9; for (let i = 0; i < P.length - 1; i++) { segDist(E, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], wq); if (wq[0] < bd) bd = wq[0]; }
    if (bd < 34) { const m = Math.max(0, bd - S.bar.half); h = smax(h, S.bar.crest + 0.07 * gnoise(SEED, 61, E * 0.1, z * 0.1) - S.bar.side * m - 0.013 * m * m, 0.5); }
    const i = isleH(E, z);
    if (i > h - 1) h = smax(h, i, 0.6);
  }
  return poolCut(E, z, h);
}
export function seaStore329() {
  if (GRID) return GRID;
  const st = S.step, N = S.N, nx = S.cx * N + 1, nz = S.cz * N + 1, n = nx * nz, t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const H = new Float32Array(n), mat = new Uint8Array(n), bio = new Uint8Array(n), fac = new Uint8Array(n), shore = new Float32Array(n);
  for (let j = 0; j < nz; j++) {
    const z = B.z0 + j * st;
    for (let i = 0; i < nx; i++) {
      const E = -(B.x0 + i * st), o = j * nx + i;
      H[o] = z > S.gz && E < -S.vx + 1e-6 && HOST.valley && !(HEAD348.on && z > (NORTH349.on ? NORTH349.corner[0] : S.edge.z1 + 0.5)) ? HOST.valley(-E, z) : ground329(E, z);
      const iu = isleU(E, z);
      shore[o] = Math.min(coastD329(E, z), iu[2]);
    }
  }
  GRID = { N, nx, nz, cx: S.cx, cz: S.cz, H, mat, bio, fac, shore, ms: 0 };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i, E = -(B.x0 + i * st), z = B.z0 + j * st, h = H[o];
    let g = 0;
    if (i && i < nx - 1 && j && j < nz - 1) g = Math.hypot(H[o + 1] - H[o - 1], H[o + nx] - H[o - nx]) / (2 * st);
    mat[o] = matAt(E, z, h, g);
    bio[o] = mat[o] === MAT.grass || mat[o] === MAT.litter ? 4 : 0;
    fac[o] = mat[o] === MAT.litter ? 2 : 0;
  }
  GRID.ms = (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
  return GRID;
}
function matAt(E, z, h, g) {
  const d = coastD329(E, z), rk = rocky329(z, E), n = gnoise(SEED, 71, E * 0.16, z * 0.16), iu = isleU(E, z), isle = iu[0] < 1.5;
  if (SOUTH361.on && z < -60 && E < 137 && wayD361(-E, z) < 1.05 + 0.3 * n) return MAT.trail;
  if (wayD329(E, z) < 1.5 || (E < 110 && spurD329(-E, z) < 1.15) || (HEAD348.on && z > 106 && E < 146 && h > SEA + 6 && trail348(-E, z) < 1.1)) return MAT.trail;
  const f9 = SEAFIN334.on && h > SEA + 0.2 && E > 100 && E < 190 && z > 84 && z < 134 ? headMat334(E, z, bare0, wayD329, n) : 0;
  if (f9 === 1) return g > 1.15 ? MAT.rock : MAT.cobble;
  if (f9 === 2) return g > 0.78 + 0.12 * n ? MAT.rock : MAT.grass;
  const f5 = SEAFIN335.on && h > SEA + 0.2 && E > 105 && E < 172 && z > -112 && z < -74 ? capeMat335(E, z, bare0, wayD329, n) : 0;
  if (f5 === 1) return g > 1.15 ? MAT.rock : MAT.cobble;
  if (f5 === 2) return g > 0.78 + 0.12 * n ? MAT.rock : MAT.grass;
  if (g > 0.78 + 0.12 * n && (rk > 0.2 || isle || h > SEA + 1.5 || h < SEA - 2)) return MAT.rock;
  if (h < SEA - 1.1) return rk > 0.5 && d < 14 ? MAT.cobble : MAT.seabed;
  if (isle) {
    if (h < SEA + 1.5 + 0.5 * n) return Math.cos(iu[1]) > -0.1 ? MAT.sand : MAT.rock;
    return h < SEA + 2.6 + 0.8 * n && Math.cos(iu[1]) > 0 ? MAT.sand : MAT.grass;
  }
  if (rk > 0.5) {
    if (h < SEA + 1.3) return g > 0.3 || h > SEA - 0.2 ? MAT.rock : MAT.cobble;
    if (d > -8 + 2.5 * n) return MAT.rock;
  } else {
    if (z + 7 * n < -55 && d > -30 + 6 * n && h < SEA + 2.2 + n) return MAT.shingle;
    const run = lerp(32, 40, flat(z));
    if (d > -run - 13 + 5 * n) return MAT.sand;
    if (d > -run - 27 + 6 * n) return n > 0.12 ? MAT.sand : MAT.grass;
  }
  return grove329(E, z) > 0.5 || (z < S.gz && E < 79 + 7 * gnoise(SEED, 72, E * 0.21, z * 0.21)) ? MAT.litter : MAT.grass;
}
export function grove329(E, z) {
  const nK = sstep(100, 128, z), sK = sstep(-30, -60, z), d = coastD329(E, z);
  const v = vnoise(SEED, 81, E * 0.042, z * 0.042);
  const inl = 1 - sstep(-64, -50, d) * (1 - Math.max(nK, sK)) - sstep(-16, -6, d) * Math.max(nK, sK);
  const near = 1 - sstep(76, 92, E);
  let k = sstep(0.42, 0.62, v + 0.3 * near + 0.12 * sK) * clamp(inl, 0, 1);
  if (E < 118) { const zc = 3.4 + 0.02 * (E - 58), hw = 7.5 + 0.3 * (E - 58); k *= sstep(hw, hw + 7, Math.abs(z - zc)); }
  return k;
}
const PX = { i: 0, j: 0, u: 0, v: 0 };
function cell(x, z, G) {
  const fi = clamp((x - B.x0) / S.step, 0, G.nx - 1.0001), fj = clamp((z - B.z0) / S.step, 0, G.nz - 1.0001);
  PX.i = Math.floor(fi); PX.j = Math.floor(fj); PX.u = fi - PX.i; PX.v = fj - PX.j;
}
export function seaH329(x, z) {
  if (inSouth361(x, z) || inCorner361(x, z)) return southH361(x, z);
  const G = GRID || seaStore329();
  if (!fin(x + z)) return 0;
  cell(x, z, G);
  const H = G.H, o = PX.j * G.nx + PX.i, u = PX.u, v = PX.v, a = H[o], d = H[o + G.nx + 1];
  return u >= v ? a + u * (H[o + 1] - a) + v * (d - H[o + 1]) : a + u * (d - H[o + G.nx]) + v * (H[o + G.nx] - a);
}
export const inBay329 = (x, z) => S.on && x < (z > S.gz ? S.vx : S.x0);
export const inSea329 = (x, z) => inBay329(x, z) || inSouth361(x, z) || inCorner361(x, z);
export function seaMat329(x, z) {
  if (!inSea329(x, z)) return -1;
  if (x > S.x0 || inSouth361(x, z)) return southMat361(x, z);
  const G = GRID || seaStore329(), i = Math.round((x - B.x0) / S.step), j = Math.round((z - B.z0) / S.step);
  return i >= 0 && j >= 0 && i < G.nx && j < G.nz ? G.mat[j * G.nx + i] : -1;
}
export function shoreAt329(x, z, out) {
  if (inSouth361(x, z) || inCorner361(x, z)) return shore361(x, z, out);
  const G = GRID || seaStore329(), F = G.shore, w = G.nx;
  cell(x, z, G);
  const o = PX.j * w + PX.i, u = PX.u, v = PX.v, a = F[o], b = F[o + 1], c = F[o + w], d = F[o + w + 1];
  out[0] = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  const gx = (b - a) * (1 - v) + (d - c) * v, gz = (c - a) * (1 - u) + (d - b) * u, l = Math.hypot(gx, gz) || 1;
  out[1] = gx / l; out[2] = gz / l;
  return out;
}
export const TIDE329 = { t: 0, level: SEA, rate: 0, wet: SEA + 0.4, seen: false, clock: 0 };
export const tideAt329 = (t) => SEA + S.tide.amp * Math.sin(2 * Math.PI * (0.5 + t / S.tide.period));
export function tideStep329(dt) {
  if (!S.on) return SEA;
  const T = TIDE329;
  if (dt > 0) T.t = (T.t + Math.min(dt, 0.25)) % S.tide.period;
  const L = tideAt329(T.t);
  T.rate = L - T.level; T.level = L;
  T.wet = L > T.wet ? L : Math.max(L, T.wet - Math.min(dt > 0 ? dt : 0, 0.25) * 0.0048);
  return L;
}
export function tideSet329(phase) { const T = TIDE329; T.t = ((phase % 1) + 1) % 1 * S.tide.period; T.level = tideAt329(T.t); T.wet = T.level + 0.3; return T.level; }
export const tideWord329 = () => { const k = (TIDE329.level - SEA) / S.tide.amp; return k < -0.5 ? 'low' : k > 0.5 ? 'high' : TIDE329.t < S.tide.period / 4 || TIDE329.t > S.tide.period * 0.75 ? 'ebb' : 'flood'; };
tideSet329(S.tide.first);
export function seaDepth329(x, z) {
  if (!inSea329(x, z)) return 0;
  const d = TIDE329.level - seaH329(x, z);
  return d > 0 ? d : 0;
}
export const barDry329 = () => S.on && TIDE329.level < S.bar.crest - 0.02;
export const WAVE329 = {
  open: [[0.13, 25, 5.4, 0.96, 0.28], [0.065, 14.5, 4.1, 0.9, -0.43]], openS: [3, 40],
  shore: { gap: 7.5, grow: 0.2, T: 6.2, h: 0.56, from: 66, full: 22, near: [-1.5, 5], front: 0.082, back: 0.19 },
  swash: { up: 0.2, at: 0.6, w: 0.2, S: 6 },
};
export const run329 = (x, z, t) => 0.35 * Math.sin(z * 0.045) + 0.2 * Math.sin(z * 0.11 + 1 + x * 0.05) + 0.07 * Math.sin(z * 0.31 + x * 0.17) + t / WAVE329.shore.T;
export const big329 = (n, x, z) => 0.73 + 0.2 * Math.sin(n * 2.4 + z * 0.034 + x * 0.02) + 0.13 * Math.sin(n * 4.1 + z * 0.13 - x * 0.04);
const sandK329 = (E, z) => 1 / beachK(z) * (1 - rocky329(z));
export function tideRun329(x, z) { if (inSouth361(x, z) || inCorner361(x, z)) return tideRun361(x, z);   const E = -x, i = isleU(E, z); return i[2] < coastD329(E, z) ? 0 : sandK329(E, z); }
export function wave329(x, z, t, SH) {
  const s = SH[0], W = WAVE329, V = W.shore, O = W.open;
  let y = 0;
  const kO = sstep(W.openS[0], W.openS[1], s);
  if (kO > 0) for (const [a, l, T, cx, cz] of O) y += kO * a * Math.sin(2 * Math.PI * ((x * cx + z * cz) / l - t / T));
  if (s < V.from && s > -12) {
    const ph = Math.log(1 + V.grow * Math.max(0, s) / V.gap) / V.grow + run329(x, z, t);
    const n = Math.floor(ph), f = ph - n, big = big329(n, x, z), q = f - 0.5;
    y += V.h * big * Math.exp(-((q / (q < 0 ? V.front : V.back)) ** 2)) * (1 - sstep(V.full, V.from, s)) * sstep(V.near[0], V.near[1], s);
    if (s < W.swash.S) y += W.swash.up * big * Math.exp(-(((f - W.swash.at) / W.swash.w) ** 2)) * (1 - sstep(0, W.swash.S, s));
  }
  return y;
}
const SHQ = [0, 0, 0];
export function surface329(x, z, t) { shoreAt329(x, z, SHQ); SHQ[0] += (TIDE329.level - SEA) * tideRun329(x, z); return TIDE329.level + wave329(x, z, t, SHQ); }
export function surf329(x, z, t) { const ph = run329(x, z, t), n = Math.floor(ph); return [ph - n, big329(n, x, z)]; }
export const rockAt329 = (x, z) => { const m = seaMat329(x, z); return m === MAT.rock || m === MAT.reef || m === MAT.cobble; };
export function waterD329() {
  const G = seaStore329(), n = G.nx * G.nz, D = new Float32Array(n), a = S.step, b = S.step * Math.SQRT2;
  for (let o = 0; o < n; o++) D[o] = G.H[o] > SEA ? 0 : 1e3;
  const t = (o, p, w) => { const v = D[p] + w; if (v < D[o]) D[o] = v; };
  for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const o = j * G.nx + i; if (!D[o]) continue; if (i) t(o, o - 1, a); if (j) { t(o, o - G.nx, a); if (i) t(o, o - G.nx - 1, b); if (i < G.nx - 1) t(o, o - G.nx + 1, b); } }
  for (let j = G.nz - 1; j >= 0; j--) for (let i = G.nx - 1; i >= 0; i--) { const o = j * G.nx + i; if (!D[o]) continue; if (i < G.nx - 1) t(o, o + 1, a); if (j < G.nz - 1) { t(o, o + G.nx, a); if (i < G.nx - 1) t(o, o + G.nx + 1, b); if (i) t(o, o + G.nx - 1, b); } }
  return D;
}
export function edge329(x, z) {
  if (inSouth361(x, z) || inCorner361(x, z)) return edge361(x, z);
  const E = -x, G = S.edge, W = S.west;
  let m = Math.min(G.e - E, SOUTH361.on ? edge361(x, z) : z - G.z0, G.z1 - z);
  if (z < W.z0 && !SOUTH361.on) m = Math.min(m, E - W.e0);   else if (z > W.z1 && !(HEAD348.on && z < HEAD348.gate[1])) m = Math.min(m, E - W.e1);
  return m;
}
export function seaBlocked329(ax, az, bx, bz, ha, hb, d, grade, tol, swim = true, hFn = null, ride = null) {
  if (!S.on) return false;
  const mb = edge329(bx, bz);
  if (mb < 0 && mb < edge329(ax, az) - 1e-9) { S.n.turned++; return true; }
  const wb = seaDepth329(bx, bz);
  if (!swim && wb > 0.78 && wb > seaDepth329(ax, az)) return true;
  if (wb > 0.9 && seaDepth329(ax, az) > 0.3) return false;
  if (!(hb - ha > grade * d + tol)) return false;
  if (ride && ride.on && hFn && d > 1e-5) {
    const hc = hFn(ax + (bx - ax) / d * ride.base, az + (bz - az) / d * ride.base);
    if (hc - ha <= ride.up * ride.base) return false;
  }
  return true;
}
export function seaBounds329(out, x, z) {
  if (!S.on || !(x < -50)) return out;
  const open8 = HEAD348.on && z > S.west.z1 && z < HEAD348.gate[1] + 0.6;
  const zo = SOUTH361.on ? -1e9 : S.west.z0 - 2;
  if (open8 || (z > zo && z < S.west.z1 + 1)) out.minX = B.x0 + 8;
  if (x < S.x0) {
    out.minX = B.x0 + 8; out.minZ = !SOUTH361.on ? B.z0 + 8 : x > COAST361.edge.x - 3 ? COAST361.clamp[0] : COAST361.edge.z - 3; out.maxZ = B.z1 - 8;
    if (!open8 && (z < zo || z > S.west.z1 + 1)) out.maxX = -S.west.e0 + 1.5;
  }
  return out;
}
export function seaOpen329(x, z, pad = 0) {
  if (!S.on || !fin(x + z)) return false;
  if (inSouth361(x, z)) return edge361(x, z) > -pad && TIDE329.level - southH361(x, z) < 0.3;
  if (x > -56 + pad) return false;
  if (x > S.x0) return z > S.west.z0 - pad && z < S.west.z1 + pad;
  return edge329(x, z) > -pad && TIDE329.level - seaH329(x, z) < 0.3;
}
export const seaK329 = (x, z = 0) => Math.max(S.on && x < 0 ? sstep(S.clim[0], S.clim[1], -x) : 0, SOUTH361.on ? air361(x, z) : 0);
export const sand329 = (x, z) => { const m = seaMat329(x, z); return (m === MAT.sand || m === MAT.seabed || m === MAT.shingle) && TIDE329.level - seaH329(x, z) < 0.05; };
export function cleanBay329(s) {
  if (s === null || typeof s !== 'object' || Array.isArray(s)) return null;
  const out = {}, x = Number(s.x), z = Number(s.z), yaw = Number(s.yaw);
  if (s.x !== null && s.z !== null && fin(x) && fin(z) && x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1) { out.x = Math.round(x * 100) / 100; out.z = Math.round(z * 100) / 100; out.yaw = fin(yaw) ? Math.round(Math.atan2(Math.sin(yaw), Math.cos(yaw)) * 1000) / 1000 : 0; }
  if (s.t) out.t = 1;
  return 'x' in out || out.t ? out : null;
}
export function seaThorn329(xa, zs, zn) {
  if (!S.on) return [];
  const W = S.west, at = (z, e) => [-e, z];
  const ends = (z0, dz, e) => { let z = z0; while (z > B.z0 + 6 && z < B.z1 - 6 && coastD329(e, z) < -2) z += dz; return z; };
  return [
    ...(SOUTH361.on ? []   : [[[xa, zs], at(zs - 1.2, W.e0 - 0.6)], [at(zs - 1.2, W.e0 - 0.6), at(ends(zs - 2, -1.5, W.e0), W.e0 - 0.6)]]),
    [[xa, zn], at(zn, W.e1 - 0.6)], ...(HEAD348.on ? [] : [[at(zn, W.e1 - 0.6), at(ends(zn, 1.5, W.e1), W.e1 - 0.6)]]),
  ];
}
let THORN = null;
export function thornLines329(L = null) { if (L) THORN = L; return THORN || seaThorn329(-70, S.west.z0 + 1.2, S.west.z1); }
function thornPieces329() {
  const out = [];
  thornLines329().forEach(([a, b], li) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
    [[-0.35, 1.25, 2.0, 2.7], [0.95, 1.45, 2.8, 3.5]].forEach(([off, gap, s0, s1], ri) => {
      for (let d = 0, i = 0; d <= len; d += gap, i++) {
        const r1 = rnd(SEED, 200 + li, i, ri), r2 = rnd(SEED, 210 + li, i, ri), x = a[0] + ux * d + uz * off + (r1 - 0.5) * 0.3, z = a[1] + uz * d - ux * off + (r2 - 0.5) * 0.3;
        if (x < S.x0 - 0.1) out.push({ kind: 'Undergrowth', cls: 'bush', x, z, yaw: r2 * 6.283, scale: s0 + (s1 - s0) * r1, thorn: true });
      }
    });
  });
  return out;
}
const PICK = (r, L) => { let s = 0; for (const [k, p] of L) { s += p; if (r < s) return k; } return L[L.length - 1][0]; };
export function seaScatter329(ci, cj) {
  const G = seaStore329(), st = S.step, size = S.N * st, x0 = B.x0 + ci * size, z0 = B.z0 + cj * size, out = [];
  const gr = (x, z) => { const i = clamp(Math.round((x - B.x0) / st), 1, G.nx - 2), j = clamp(Math.round((z - B.z0) / st), 1, G.nz - 2), o = j * G.nx + i, H = G.H; return Math.hypot(H[o + 1] - H[o - 1], H[o + G.nx] - H[o - G.nx]) / (2 * st); };
  const grid = (gap, stream, fn) => {
    const i0 = Math.ceil(x0 / gap), i1 = Math.floor((x0 + size) / gap - 1e-6), j0 = Math.ceil(z0 / gap), j1 = Math.floor((z0 + size) / gap - 1e-6);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.12 + 0.76 * rnd(SEED, stream, i, j)) * gap, z = (j + 0.12 + 0.76 * rnd(SEED, stream + 1, i, j)) * gap, E = -x;
      if (E < (z > S.gz ? 73 : 70.5) || E > 384 || z < B.z0 + 3 || z > B.z1 - 3) continue;
      const h = seaH329(x, z);
      fn(x, z, E, h, gr(x, z), (k) => rnd(SEED, stream + 2 + k, i, j));
    }
  };
  const way = (E, z, m) => wayD329(E, z) < m || spurD329(-E, z) < m || (HEAD348.on && z > 104 && trail348(-E, z) < m) || (SOUTH361.on && z < -60 && E < 137 && wayD361(-E, z) < m);
  const hem = (E, z) => E < 78 && !(HEAD348.on && z > S.west.z1) && !(SOUTH361.on && z < S.west.z0);
  const put = (kind, cls, x, z, yaw, scale) => out.push({ kind, cls, x, z, yaw: yaw * 6.283, scale });
  grid(4.6, 100, (x, z, E, h, g, r) => {
    if (h < SEA + 3.2 || g > 0.62 || way(E, z, 3.4)) return;
    const d = coastD329(E, z), k = grove329(E, z), isle = isleU(E, z)[0] < 0.62, rk = rocky329(z, E);
    const p = isle ? 0.1 : 0.06 * rk + 0.8 * k;
    if (r(0) > p || (!isle && d > (rk > 0.5 ? -5 : -44))) return;
    const brink = d > -20 && rk > 0.5;
    const kind = isle || brink ? PICK(r(1), [['Pine', 0.8], ['DeadSnag', 0.2]]) : PICK(r(1), [['Pine', 0.52], ['Broadleaf', 0.16], ['Birch', 0.13], ['Beech', 0.05], ['Sapling', 0.1], ['DeadSnag', 0.04]]);
    put(kind, 'tree', x, z, r(2), (brink || isle ? 0.62 : 0.82) + 0.42 * r(3));
  });
  grid(3.1, 120, (x, z, E, h, g, r) => {
    if (h < SEA + 1.9 || g > 0.7 || way(E, z, 1.9)) return;
    const d = coastD329(E, z), k = grove329(E, z), m = seaMat329(x, z);
    if (m === MAT.rock || m === MAT.trail) return;
    const dune = rocky329(z) < 0.5 && d > -74 && d < -30;
    if (dune) { if (r(0) < (m === MAT.sand ? 0.34 : 0.5)) put(r(1) < 0.7 ? 'tussock' : 'Sedge', 'bush', x, z, r(2), 0.75 + 0.6 * r(3)); return; }
    const p = 0.07 + 0.42 * k + (hem(E, z) ? 0.3 : 0);
    if (r(0) < p) put(PICK(r(1), k > 0.4 || hem(E, z) ? [['Undergrowth', 0.42], ['Fern', 0.4], ['tussock', 0.18]] : [['tussock', 0.75], ['Undergrowth', 0.25]]), 'bush', x, z, r(2), 0.8 + 0.6 * r(3));
  });
  grid(5.4, 140, (x, z, E, h, g, r) => {
    if (g > 1.1 || way(E, z, 2.4)) return;
    const d = coastD329(E, z), rk = rocky329(z, E), wash = h < SEA + 1.4 && h > SEA - 2.4;
    if (spurD329(x, z) < 9 || (rk < 0.5 && Math.abs(z - 8) < 30 && d > -30 && d < 70)) return;
    const iu = isleU(E, z), shoreI = iu[0] > 0.82 && iu[0] < 1.3;
    const p = h < SEA - 2.4 ? 0.05 + 0.1 * rk : wash ? (shoreI ? 0.24 : 0.03 + 0.34 * Math.max(rk, sstep(-40, -70, z), sstep(84, 100, z))) : rk * (d > -14 ? 0.16 : 0.05) + 0.012;
    if (r(0) > p) return;
    put(PICK(r(1), [['Boulder', 0.3], ['Rock', 0.22], ['RockA', 0.2], ['RockB', 0.16], ['RockC', 0.06], ['Outcrop', 0.06]]), 'rock', x, z, r(2), 0.6 + 1.1 * r(3) * r(4) + (wash ? 0.25 : 0));
  });
  grid(7.5, 160, (x, z, E, h, g, r) => {
    const d = coastD329(E, z);
    if (rocky329(z) > 0.6 || d > -8 || d < -30 || way(E, z, 4) || r(0) > 0.3) return;
    put(r(1) < 0.72 ? 'Driftwood' : 'Stones', r(1) < 0.72 ? 'log' : 'rock', x, z, 0.25 + 0.12 * (r(2) - 0.5) + (r(2) > 0.8 ? 0.2 : 0), 0.55 + 0.7 * r(3));
  });
  for (const p of thornPieces329()) if (p.x >= x0 && p.x < x0 + size && p.z >= z0 && p.z < z0 + size) out.push(p);
  if (HEAD348.on && ci === S.cx - 1) out.push(...pieces348(z0, z0 + size));
  if (NORTH349.on && ci === S.cx - 1) out.push(...pieces349(z0, z0 + size));
  return out;
}
let LAND = null;
export function seaLand329() {
  if (!S.on) return null;
  if (LAND && LAND.rev === (S.rev || 0)) return LAND;
  const G = seaStore329();
  const gradeAt = (x, z) => { const e = 0.7; return Math.hypot(seaH329(x + e, z) - seaH329(x - e, z), seaH329(x, z + e) - seaH329(x, z - e)) / (2 * e); };
  LAND = {
    rev: S.rev || 0, seed: SEED, attempt: 0, bounds: B, step: S.step, chunkNodes: S.N + 1, chunkSize: S.N * S.step, nodesX: G.nx, nodesZ: G.nz, chunksX: S.cx, chunksZ: S.cz,
    rivers: [], ponds: [], stacks: STACKS329.map((s) => ({ ...s })), landmarks: [], places: [], hunts: [], features: [...(SEAFIN334.on ? [{ id: 'fall334', props: fall334(seaH329, bare0, wayD329) }] : []), ...(SEAFIN335.on ? [{ id: 'fall335', props: fall335(seaH329, bare0, wayD329) }] : [])], scatter: seaScatter329, gradeAt, pins297: [],
    isle: S.isle,
  };
  return LAND;
}
