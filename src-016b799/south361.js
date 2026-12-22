import { MAT } from './outer297.js';
import { gnoise, vnoise, rnd, clamp, lerp, sstep, segDist } from './outer297-hash.js';
import { CLIFF360, line360, run360, dist360, flankHost360 } from './cliff360.js';
import { COAST361, EDGE362, coast361, rocky361, shape361, back361, edge361, tide361 } from './coast361.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const fin = Number.isFinite, SEED = 361, SEA = -9;
export const SOUTH361 = {
  on: CLIFF360.on && !(Q && ['south361', 'sea329', 'look297', 'outer297', 'desert287', 'desert285', 'desert283', 'climb294', 'vert238', 'reach240'].some((k) => Q.get(k) === '0')),
  name: '南の森',
  x0: -70, x1: 54, z1: -32,
  water: { x0: -138, x1: EDGE362.on ? EDGE362.water : 182, z0: -528, z1: -208, deep: [-482, -520, 7] },
  bay: -208,
  bounds: { x0: -138, x1: 54, z0: -480, z1: -32 }, step: 4 / 3, N: 48, cx: 3, cz: 7,
  pass: { x: 14, half: 1.7, soft: 4.4, z: [-18.5, -23], keep: 0.05, rise: [-22, -42, 4.8] },
  hill: { run: 41, vary: 7, flat: 0.06, ridge: [-185, -240, 64, 8] },
  shelve: { z: [-136, -194], down: 3.7 },
  blend: { bank: 12, hill: 28, sea: 16, cliff: 8 },
  way: { w: 1.3, s: 4.6 },
  glades: [[-30, -84, 12], [22, -108, 9], [-52, -128, 8], [58, -86, 11], [-17, -176, 13], [55, -424, 12]],
  stacks: [[-59, -229, 3.2, -3.4], [-66, -237, 2.4, -6], [17.5, -254, 2.8, -4.8], [12, -285, 3.6, -2.6], [6, -293, 2.3, -6.2], [11, -341, 4.4, 1.2], [4.5, -351, 2.6, -5.4], [13, -398, 3.5, -3], [20, -447, 4.8, 2.6], [11, -455, 2.8, -5.6]],
  ink: { name: '南 の 森', at: [-18, -112] },
  places: [{ id: 'look361', name: '砂見の崖', at: [57, -86] }, { id: 'beach361', name: '南の浜', at: [-17, -222] }, { id: 'ridge361', name: '馬の背', at: [47, -286] }, { id: 'tip361', name: '二見の鼻', at: [53, -430] }],
  zones: [
    { kind: 'deer', centre: [-30, -84], radius: 6, count: 3 },
    { kind: 'hare', centre: [22, -108], radius: 4, count: 2 },
    { kind: 'deer', centre: [-52, -128], radius: 5, count: 2 },
    { kind: 'hare', centre: [-4, -140], radius: 4, count: 1 },
    { kind: 'pheasant', centre: [-38, -150], radius: 3, count: 2 },
    { kind: 'fox', centre: [-54, -168], radius: 3, count: 1 },
    { kind: 'pheasant', centre: [28, -152], radius: 3, count: 2 },
    { kind: 'heron', centre: [-30, -238], radius: 7, count: 1 },
    { kind: 'serow', centre: [48, -245], radius: 5, count: 1, homeR: 7 },
    { kind: 'hare', centre: [49, -300], radius: 4, count: 1 },
    { kind: 'serow', centre: [47, -352], radius: 5, count: 1, homeR: 7 },
  ],
  drop: 1.1,
  shore: { colony: { id: 'south361', at: [-8, -234], n: 4, r: 4.5 }, wheel: [-22, -262, 13, 7, 12, -22, -270], wake: [-160, -150, 70],
    where: [['uca336', '拠点の南の「南の浜」の干潟にも群れがいる。'], ['umineko336', '「南の浜」の波の上にも舞う。']] },
  rests: [{ id: 'south361', name: '浜の上の空き地', at: [-23, -177], spot: [-21.6, -177.8], face: [-14, -214] }],
};
const S = SOUTH361, B = S.bounds;
if (!S.on) EDGE362.on = false;
export { edge361 };
export const WAYS361 = [
  [[14, -32], [12.8, -41], [15.5, -52], [23, -62], [32, -71], [41, -78], [50, -83], [59, -86]],
  [[12.8, -41], [1, -49], [-13, -61], [-27, -78], [-43, -84], [-58, -83], [-71, -86], [-86, -91], [-102, -101], [-120, -108], [-134, -112]],
  [[-13, -61], [-19, -78], [-18, -98], [-22, -118], [-19, -138], [-21, -157], [-16, -173], [-18, -186], [-13, -199], [-15, -212], [-14, -222]],
  [[50, -83], [51.5, -97], [50, -116], [50.5, -138], [48.5, -160], [49.5, -184], [49.5, -208], [48, -232], [49.5, -256], [47.5, -282], [47, -306], [49, -330], [47.5, -352], [46.5, -376], [48.5, -398], [51.5, -414], [55, -426]],
];
export const CAMPWAY361 = [[0.9, 18.2], [8, 17.2], [14.4, 12.2], [17.4, 4], [17.2, -6], [15.4, -15], [14, -23], [14, -32]];
let forest = null, sea = null, GRID = null, rev = 0;
export function southHost361(h) { if (h && h.forest) { forest = h.forest; sea = h.sea || null; GRID = null; WH = null; FG = null; rev++; } }
const wood = (x, z) => (forest ? forest(x, z) : 5.2 + (CLIFF360.on && x > 46 ? 19 * sstep(46, 60, x) : 0));
const bay = (x, z) => (sea ? sea(x, z) : shape361(x, z, 5.2));
export const inSouth361 = (x, z) => S.on && z < S.z1 && x < S.x1 && z > B.z0 && (x > S.x0 || (z < S.bay && x > B.x0));
export const inCorner361 = (x, z) => S.on && z < -430 && x >= S.x1 && x < COAST361.corner.x[2] && z > B.z0 && wood(x, z) < SEA + 1.4;
export const passW361 = (x, z) => (S.on && z < S.pass.z[0] && z > -60 && Math.abs(x - S.pass.x) < 9 ? (1 - sstep(S.pass.half, S.pass.half + S.pass.soft, Math.abs(x - S.pass.x - 0.5 * Math.sin(z * 0.45)))) * sstep(S.pass.z[0], S.pass.z[1], z) : 0);
export const passK361 = (x, z) => (1 - S.pass.keep) * passW361(x, z);
export const passCut361 = (k, x, z, h) => { const w = passW361(x, z); if (!(w > 0)) return k; const R = S.pass.rise, f = (R[2] * sstep(R[0], R[1], z)) / h; return lerp(k, Math.min(k, f), w * (1 - S.pass.keep)); };
const lineD = (P, x, z) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) { segDist(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], wq); if (wq[0] < d) d = wq[0]; } return d; };
const wq = [0, 0];
export const wayD361 = (x, z) => { if (!S.on) return 99; let d = 99; for (const P of WAYS361) { const v = lineD(P, x, z); if (v < d) d = v; } return d; };
export const restD361 = (x, z) => { let d = 99; if (S.on) for (const r of S.rests) d = Math.min(d, Math.hypot(x - r.at[0], z - r.at[1])); return d; };
export const campWayD361 = (x, z) => (S.on && x > -4 && x < 24 && z < 24 && z > -40 ? lineD(CAMPWAY361, x, z) : 99);
const EX = 54.0004;
const bump = (x, z, cx, cz, rx, rz, h) => h * Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));
function inland(x, z, top) {
  const H = S.hill, R = H.ridge, r = sstep(R[0], R[1], z), V = S.shelve, B3 = COAST361.beach;
  let t = 5.3 + 1.9 * gnoise(SEED, 1, x * 0.024 + 3, z * 0.026) + 0.55 * gnoise(SEED, 2, x * 0.085, z * 0.085) + bump(x, z, -40, -97, 15, 17, 4.4) + bump(x, z, -6, -112, 14, 15, -3.1);
  t -= V.down * sstep(V.z[0], V.z[1], z) * sstep(B3.x[0] - 16, B3.x[0] + 4, x);
  const u = Math.max(0, 54 - R[3] * r - x) / (lerp(H.run, R[2], r) + H.vary * gnoise(SEED, 3, z * 0.03, 2.5)), p = 1 - sstep(H.flat, 1, u);
  inland.p = p;
  return lerp(t, top, p) + 0.5 * p * (1 - p) * 4 * gnoise(SEED, 4, x * 0.06, z * 0.06) + 0.9 * r * p * sstep(1, 9, 54 - x) * gnoise(SEED, 6, x * 0.09, z * 0.07);
}
function bare(x, z) {
  const top = wood(EX, z), t0 = inland(x, z, top), p = inland.p, t = z < -150 ? shape361(x, z, t0) : t0;
  const n0 = wood(x, S.z1), d = S.z1 - z, k = 1 - sstep(0, 13, d), qx = Math.min(x, S.x0), qz = Math.max(z, S.bay), e = z > S.bay ? x - S.x0 : Math.hypot(Math.max(0, x - S.x0), S.bay - z);
  let h = lerp(n0, t, sstep(0, lerp(S.blend.bank, S.blend.hill, p), d));
  if (e < S.blend.sea) h = lerp(bay(qx, qz) + k * (n0 - wood(S.x0, S.z1)), h, sstep(0, S.blend.sea, e));
  return lerp(top + k * (n0 - wood(EX, S.z1)), h, sstep(0, S.blend.cliff, 54 - x));
}
let WH = null;
function graded(x, z, h) {
  if (!WH) {
    WH = WAYS361.map((P) => { const a = P.map(([px, pz]) => bare(Math.min(px, 53.9), pz)); return a.map((v, i) => (i && i < a.length - 1 ? (a[i - 1] + 2 * v + a[i + 1]) / 4 : v)); });
    WAYS361.forEach((P, k) => { for (let j = 0; j < k; j++) WAYS361[j].forEach(([qx, qz], i) => { if (Math.hypot(P[0][0] - qx, P[0][1] - qz) < 0.01) WH[k][0] = WH[j][i]; }); });
  }
  let sw = 0, sh = 0, near = 1e9;
  WAYS361.forEach((P, k) => {
    let bd = 1e9, bh = 0;
    for (let i = 0; i < P.length - 1; i++) { segDist(x, z, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], wq); if (wq[0] < bd) { bd = wq[0]; bh = lerp(WH[k][i], WH[k][i + 1], wq[1]); } }
    if (bd < S.way.w + S.way.s) { const w = 1 / (bd * bd + 0.3) ** 2; sw += w; sh += w * bh; if (bd < near) near = bd; }
  });
  return sw > 0 ? lerp(h, lerp(sh / sw, h, sstep(S.way.w, S.way.w + S.way.s, near)), sstep(0, 5, S.z1 - z) * sstep(0, 6, 54 - x) * sstep(0, 8, x - S.x0)) : h;
}
export function ground361(x, z) { const h = graded(x, z, bare(x, z)); return fin(h) ? h : 5; }
export function grove361(x, z, rk = z < -150 ? rocky361(x, z) : 0, C = z < -150 ? coast361(x, z, rk) : 99) {
  let k = sstep(0.24, 0.46, vnoise(SEED, 81, x * 0.042, z * 0.042) + 0.12);
  const w = 2.4 * gnoise(SEED, 82, x * 0.12, z * 0.12);
  for (const [gx, gz, r] of S.glades) k *= sstep(r * 0.62, r * 1.15, Math.hypot(x - gx, z - gz) + w);
  if (C < 70) k *= lerp(sstep(36, 56, C + w), sstep(4, 12, C + w), rk);
  return k;
}
function matAt(x, z, h, g) {
  const n = gnoise(SEED, 71, x * 0.16, z * 0.16), near = z < -150, rk = near ? rocky361(x, z) : 0, C = near ? coast361(x, z, rk) : 99;
  if (restD361(x, z) < 1.9 + 0.3 * n) return MAT.trail;
  if (h > SEA + 0.9 && (C > 46 || rk > 0.5) && wayD361(x, z) < 1.1 + 0.3 * n) return MAT.trail;
  if (C < 64) {
    if (g > 0.78 + 0.12 * n && (rk > 0.2 || h < SEA - 2)) return MAT.rock;
    if (h < SEA - 1.1) return rk > 0.5 && C > -14 ? MAT.cobble : MAT.seabed;
    if (rk > 0.5) { if (h < SEA + 1.3) return g > 0.3 || h > SEA - 0.2 ? MAT.rock : MAT.cobble; if (g > 0.55 + 0.12 * n && C < 24) return MAT.rock; }
    else { const run = COAST361.beach.run; if (C < run + 12 + 5 * n) return MAT.sand; if (C < run + 24 + 6 * n) return n > 0.12 ? MAT.sand : MAT.grass; }
  }
  if (g > 0.95 + 0.14 * n + 0.5 * sstep(26, 36, x) * sstep(-66, -56, z)) return MAT.rock;
  return grove361(x, z, rk, C) > 0.4 + 0.25 * n || (z > -170 && x < -62 + 7 * gnoise(SEED, 72, x * 0.21, z * 0.21)) || z > -36 + 5 * n ? MAT.litter : MAT.grass;
}
export function southStore361() {
  if (GRID) return GRID;
  const st = S.step, nx = S.cx * S.N + 1, nz = S.cz * S.N + 1, n = nx * nz, H = new Float32Array(n), mat = new Uint8Array(n), bio = new Uint8Array(n), fac = new Uint8Array(n);
  const ix = Math.round((S.x0 - B.x0) / st), jz = Math.round((S.bay - B.z0) / st), under = (i, j) => Math.min(ix - i, j - jz), sunk = [0, 0.02, 0.06, 0.9];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = B.x0 + i * st, z = B.z0 + j * st;
    const q = under(i, j); H[j * nx + i] = q > 0 ? bay(x, z) - sunk[Math.min(3, q)] : ground361(x, z);
  }
  GRID = { N: S.N, nx, nz, cx: S.cx, cz: S.cz, H, mat, bio, fac };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i, x = B.x0 + i * st, z = B.z0 + j * st, a = clamp(i, 1, nx - 2), b = clamp(j, 1, nz - 2), c = b * nx + a;
    if (under(i, j) <= 0) mat[o] = matAt(x, z, H[o], Math.hypot(H[c + 1] - H[c - 1], H[c + nx] - H[c - nx]) / (2 * st));
  }
  for (let j = jz; j < nz; j++) for (let i = 0; i < ix; i++) if (under(i, j) > 0) mat[j * nx + i] = ix - i <= j - jz ? mat[j * nx + ix] : mat[jz * nx + i];
  for (let o = 0; o < n; o++) { bio[o] = mat[o] === MAT.grass || mat[o] === MAT.litter ? 4 : 0; fac[o] = mat[o] === MAT.litter ? 2 : 0; }
  return GRID;
}
export function southH361(x, z) {
  if (!fin(x + z)) return 0;
  if (x >= S.x1) return wood(x, z);
  const G = GRID || southStore361(), fi = clamp((x - B.x0) / S.step, 0, G.nx - 1.0001), fj = clamp((z - B.z0) / S.step, 0, G.nz - 1.0001), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
  const H = G.H, o = j * G.nx + i, a = H[o], d = H[o + G.nx + 1];
  return u >= v ? a + u * (H[o + 1] - a) + v * (d - H[o + 1]) : a + u * (d - H[o + G.nx]) + v * (H[o + G.nx] - a);
}
export function southMat361(x, z) {
  if (x >= S.x1) return rocky361(x, z) > 0.5 ? MAT.rock : wood(x, z) < SEA - 1.1 ? MAT.seabed : MAT.sand;
  const G = GRID || southStore361(), i = Math.round((x - B.x0) / S.step), j = Math.round((z - B.z0) / S.step);
  return i >= 0 && j >= 0 && i < G.nx && j < G.nz ? G.mat[j * G.nx + i] : -1;
}
export function shore361(x, z, out) {
  const e = 1.5, gx = coast361(x - e, z) - coast361(x + e, z), gz = coast361(x, z - e) - coast361(x, z + e), l = Math.hypot(gx, gz) || 1;
  out[0] = -coast361(x, z); out[1] = gx / l; out[2] = gz / l;
  return out;
}
export const tideRun361 = (x, z) => tide361(x, z);
export const climb361 = (x, z) => S.on && x > 44 && x < 78 && z < -22 && z > B.z0;
export function southBounds361(out, x, z) {
  if (!S.on || !(z < -27)) return out;
  out.minX = z < S.bay + 3 ? COAST361.edge.x - 3 : -90;
  out.minZ = COAST361.clamp[0];
  return out;
}
export const brink361 = (z) => line360(z) - run360(z);
export const behind361 = (x, z) => dist360(x, z) - run360(z);
export const FLANK361 = { x: [43.6, 45.2, 66], z: [-53, -50, -22.6], g: [1.1, 1.4], e: 1.2, st: 2 / 3, blur: 2 };
let flk = false, FG = null;
function flankNet() {
  const F = FLANK361, st = F.st, pad = F.blur + 1, x0 = F.x[0] - pad * st, z0 = F.z[0] - pad * st, nx = Math.ceil((F.x[2] - x0) / st) + pad + 1, nz = Math.ceil((F.z[2] - z0) / st) + pad + 1, e = F.e;
  const h = (a, b) => (a < S.x1 && b < S.z1 ? southH361(a, b) : wood(a, b));
  let a = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * st, z = z0 + j * st; if (!(x > F.x[0] && x < F.x[2] && z > F.z[0] && z < F.z[2])) continue;
    const g = Math.hypot(h(x + e, z) - h(x - e, z), h(x, z + e) - h(x, z - e)) / (2 * e);
    if (fin(g)) a[j * nx + i] = sstep(F.g[0], F.g[1], g) * sstep(F.x[0], F.x[1], x) * sstep(F.z[0], F.z[1], z);
  }
  for (let p = 0; p < F.blur; p++) {
    const b = new Float32Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) s += a[clamp(j + dj, 0, nz - 1) * nx + clamp(i + di, 0, nx - 1)] * (di ? 1 : 2) * (dj ? 1 : 2); b[j * nx + i] = s / 16; }
    a = b;
  }
  return { x0, z0, nx, nz, st, a };
}
export function flank361(x, z) {
  const F = FLANK361;
  if (!S.on || flk || !(x > F.x[0] - 2 && x < F.x[2] + 2 && z > F.z[0] - 2 && z < F.z[2] + 2)) return 0;
  if (!FG) { flk = true; try { FG = flankNet(); } finally { flk = false; } }
  const G = FG, fi = (x - G.x0) / G.st, fj = (z - G.z0) / G.st; if (!(fi >= 0 && fj >= 0 && fi <= G.nx - 1 && fj <= G.nz - 1)) return 0;
  const i = Math.min(G.nx - 2, Math.floor(fi)), j = Math.min(G.nz - 2, Math.floor(fj)), u = fi - i, v = fj - j, o = j * G.nx + i;
  return (G.a[o] * (1 - u) + G.a[o + 1] * u) * (1 - v) + (G.a[o + G.nx] * (1 - u) + G.a[o + G.nx + 1] * u) * v;
}
flankHost360(flank361);
const PICK = (r, L) => { let s = 0; for (const [k, p] of L) { s += p; if (r < s) return k; } return L[L.length - 1][0]; };
const DEEP = [['Pine', 0.42], ['Broadleaf', 0.22], ['Birch', 0.15], ['Beech', 0.09], ['Sapling', 0.08], ['DeadSnag', 0.04]], HIGH = [['Pine', 0.62], ['Birch', 0.18], ['Sapling', 0.1], ['DeadSnag', 0.1]], COAST = [['Pine', 0.84], ['DeadSnag', 0.16]];
const STONE = [['Boulder', 0.3], ['Rock', 0.24], ['RockA', 0.2], ['RockB', 0.16], ['Stones', 0.1]], SHORE = [['Boulder', 0.3], ['Rock', 0.22], ['RockA', 0.2], ['RockB', 0.16], ['RockC', 0.06], ['Outcrop', 0.06]];
const SET = [['Outcrop', -41, -97, 0.6, 1.25], ['Boulder', -36.6, -93.4, 2.1, 1.7], ['Boulder', -45.4, -92.6, 4.0, 1.3], ['RockA', -38.4, -101.4, 1.2, 1.5], ['Boulder', 54.6, -91.2, 0.9, 1.5], ['RockB', 52.4, -92.6, 3.3, 1.1],
  ['Pine', 49.4, -421.5, 0.8, 0.86], ['Pine', 46.2, -413.6, 2.9, 0.7], ['Boulder', 58.6, -424.2, 2.4, 1.6], ['RockA', 52.2, -430.4, 0.5, 1.3], ['RockB', 59.4, -420.8, 4.4, 1.0], ['Pine', 2.5, -190, 1.9, 0.9], ['Boulder', -33.5, -208, 1.1, 1.9], ['RockA', -35.8, -211.6, 3.8, 1.4]];
export function southScatter361(ci, cj) {
  const size = S.N * S.step, x0 = B.x0 + ci * size, z0 = B.z0 + cj * size, x9 = ci === S.cx - 1 ? 63 : x0 + size, out = [];
  const hAt = (x, z) => (x < S.x1 ? southH361(x, z) : wood(x, z));
  const gr = (x, z) => { const e = 0.8; return Math.hypot(hAt(x + e, z) - hAt(x - e, z), hAt(x, z + e) - hAt(x, z - e)) / (2 * e); };
  const P = { h: 0, g: 0, rk: 0, C: 99, top: 99 };
  const grid = (gap, stream, fn) => {
    const i0 = Math.ceil(x0 / gap), i1 = Math.ceil(x9 / gap) - 1, j0 = Math.ceil(z0 / gap), j1 = Math.ceil((z0 + size) / gap) - 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.1 + 0.8 * rnd(SEED, stream, i, j)) * gap, z = (j + 0.1 + 0.8 * rnd(SEED, stream + 1, i, j)) * gap;
      if (x < B.x0 + 2 || (z > S.bay - 0.6 && x < S.x0 + 0.6) || z > S.z1 - 0.8 || z < B.z0 + 2) continue;
      if (x > FLANK361.x[0] && z > FLANK361.z[0] && flank361(x, z) > 0.05) continue;
      if (restD361(x, z) < 3.2) continue;
      P.top = x > 46 ? dist360(x, z) - run360(z) : 99;
      P.rk = z < -150 ? rocky361(x, z) : 0; P.C = z < -150 ? coast361(x, z, P.rk) : 99; P.h = hAt(x, z); P.g = gr(x, z);
      fn(x, z, P, (k) => rnd(SEED, stream + 2 + k, i, j));
    }
  };
  const put = (kind, cls, x, z, yaw, scale) => out.push({ kind, cls, x, z, yaw: yaw * 6.283, scale });
  grid(4.4, 100, (x, z, q, r) => {
    if (q.top < 2.8 || q.g > 1.05 || q.h < SEA + 3.4 || q.C < (q.rk > 0.5 ? 5 : 33) || wayD361(x, z) < 2.9) return;
    const k = grove361(x, z, q.rk, q.C), high = x > 42, shore = q.C < 62;
    if (r(0) > (high && z < -190 ? 0.07 : 0.04) + (high ? 0.62 : shore ? 0.7 : 0.92) * k) return;
    put(PICK(r(1), shore ? COAST : high ? HIGH : DEEP), 'tree', x, z, r(2), (high || shore ? 0.62 : 0.86) + 0.44 * r(3));
  });
  grid(2.6, 120, (x, z, q, r) => {
    if (q.top < 0.9 || q.g > 1.2 || q.h < SEA + 1.9 || wayD361(x, z) < 1.8) return;
    if (q.C < 48 && q.rk < 0.5) { if (q.C > 17 && r(0) < 0.75 * sstep(16, 34, q.C) * sstep(0.3, 0.62, vnoise(SEED, 91, x * 0.11, z * 0.11) + 0.22 * sstep(26, 44, q.C))) put(r(1) < 0.72 ? 'tussock' : 'Sedge', 'bush', x, z, r(2), 0.74 + 0.6 * r(3)); return; }
    const k = grove361(x, z, q.rk, q.C), dry = x > 46 || (q.rk > 0.5 && q.C < 30);
    if (r(0) > 0.1 + 0.42 * k - (dry ? 0.02 : 0)) return;
    put(PICK(r(1), dry ? [['tussock', 0.74], ['Undergrowth', 0.26]] : k > 0.4 ? [['Undergrowth', 0.4], ['Fern', 0.42], ['tussock', 0.18]] : [['tussock', 0.6], ['Fern', 0.16], ['Undergrowth', 0.24]]), 'bush', x, z, r(2), 0.78 + 0.6 * r(3));
  });
  grid(6.2, 140, (x, z, q, r) => {
    if (q.top < 1.6 || q.g > 1.3 || wayD361(x, z) < 2.4) return;
    const wash = q.C < 10 && q.h < SEA + 1.6 && q.h > SEA - 2.6, p = q.C < 0 && !wash ? 0.05 + 0.09 * q.rk : wash ? 0.02 + 0.4 * q.rk : q.C < 40 && q.rk < 0.5 ? 0.008 : 0.045 + 0.24 * sstep(0.5, 0.95, q.g) + (x > 46 ? 0.1 : 0);
    if (r(0) > p) return;
    put(PICK(r(1), q.C < 12 ? SHORE : STONE), 'rock', x, z, r(2), 0.5 + 1.0 * r(3) * r(4) + (wash ? 0.3 : 0));
  });
  grid(15, 160, (x, z, q, r) => { if (q.top > 6 && q.g < 0.5 && q.C > 60 && wayD361(x, z) > 4 && grove361(x, z, q.rk, q.C) > 0.3 && r(0) < 0.34) put('FallenLog', 'log', x, z, r(1), 0.8 + 0.4 * r(2)); });
  grid(7.5, 180, (x, z, q, r) => { if (q.rk < 0.4 && q.C > 8 && q.C < 24 && wayD361(x, z) > 3 && r(0) < 0.62) put(r(1) < 0.72 ? 'Driftwood' : 'Stones', r(1) < 0.72 ? 'log' : 'rock', x, z, 0.12 * (r(2) - 0.5) + (r(2) > 0.8 ? 0.2 : 0), 0.55 + 0.7 * r(3)); });
  for (const [k, x, z, a, sc] of SET) if (x >= x0 && x < x9 && z >= z0 && z < z0 + size) out.push({ kind: k, cls: k === 'Pine' ? 'tree' : 'rock', x, z, yaw: a, scale: sc, set: true });
  return out;
}
export const SOUTH361_GL = `if (p.x > -70.0 && ((p.y > -31.99 && p.y < -19.3 && p.x < 54.0) || (p.x >= 54.0 && p.x < 64.8 && p.y < -23.0 && p.y > -402.6) || (p.x >= 54.0 && p.x < ${EDGE362.on ? '700.1' : '198.1'} && p.y <= -365.2 && p.y > -473.0))) { // SOUTH361 (the last: the bay's sand, south361-view.js 'corner'; EDGE362 the long beach's too)
    float pt = n281(p * 0.3 + 4.0) * 0.55 + n281(p * 1.1) * 0.3 + n281(p * 4.0) * 0.15;
    if (pt > vLk297.x * 1.15 - 0.08) discard;
  } else if (p.x > -70.0 && p.x < 54.0 && p.y <= -31.99) { } else `;
let LAND = null;
export function southLand361() {
  if (!S.on) return null;
  if (LAND && LAND.rev === rev) return LAND;
  const G = southStore361(), h = (x, z) => (x < S.x1 ? southH361(x, z) : wood(x, z));
  const gradeAt = (x, z) => { const e = 0.7; return Math.hypot(h(x + e, z) - h(x - e, z), h(x, z + e) - h(x, z - e)) / (2 * e); };
  LAND = { rev, seed: SEED, attempt: 0, bounds: B, step: S.step, chunkNodes: S.N + 1, chunkSize: S.N * S.step, nodesX: G.nx, nodesZ: G.nz, chunksX: S.cx, chunksZ: S.cz,
    rivers: [], ponds: [], stacks: S.stacks.map(([x, z, r, top]) => ({ x, z, r, top, id: 'stack361' })), landmarks: [], places: [], hunts: [], features: [], scatter: southScatter361, gradeAt, pins297: [] };
  return LAND;
}
