import { gnoise, vnoise, rnd, clamp, lerp, sstep, ramp, segDist } from './outer297-hash.js';
const Q = typeof location !== 'undefined' ? location.search : '';
export const NORTH349 = {
  on: !/[?&](north349|head348|sea329|far340|bug340)=0\b/.test(Q),
  sea: -9,
  x0: -72, x1: 60, z0: 440, fine: 470, z1: 646,
  real: 47,
  join: [-72, -61],
  corner: [436.05, 437.3],
  from: 432.5,
  fall: 10.5, brink: 4.5,
  coast: [[-97, 440], [-83, 443.8], [-73, 447], [-63, 452], [-53, 459], [-44, 463.5], [-35, 461], [-28, 455.5], [-19, 457], [-9, 463.5], [2, 467], [12, 466], [20, 470.5], [26, 480], [33, 492], [35.5, 508], [31, 526], [36, 545], [33, 566], [37.5, 588], [34, 610], [38, 632], [36, 660]],
  wood: 7.5,
  n: { nodes: 0, ms: 0, pieces: 0 },
};
const N9 = NORTH349, SEED = 349, HOST = { raw: null, low: null, shore: null };
export function northRaw349(raw) { HOST.raw = raw; GRID = null; }
export function northHost349(h) { HOST.low = h.low; HOST.shore = h.shore; GRID = null; }
export const open349 = () => N9.on && !!HOST.raw && !!HOST.low;
export const on349 = (x, z) => z > N9.from && x > -71.99 && x < N9.real && open349();
const SD = [0, 0];
export function coast349(x, z) {
  const P = N9.coast; let best = 1e9, sg = 1;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1];
    segDist(x, z, a[0], a[1], b[0], b[1], SD);
    if (SD[0] < best - 1e-9) { best = SD[0]; sg = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0 ? 1 : -1; }
  }
  return best * sg;
}
function land(x, z, d) {
  const T = HOST.raw(clamp(x, -71.98, 51.9), Math.min(z, 440)), c = 1 - sstep(36, 46, x), z0 = lerp(433, 440.4, sstep(26, 46, x)), w = lerp(30, 5.5, sstep(18, 46, x));
  let k = sstep(z0, z0 + w, z + 6 * (vnoise(SEED, 6, x * 0.07, z * 0.07) - 0.5) * sstep(434, 444, z) * c) * sstep(-6, 20, x);
  if (x > N9.real) k = Math.max(k, sstep(52.6, 58.2, x));
  const a = Math.max(0, z - N9.from), t = a / (a + Math.max(0, -d - N9.brink) + 1e-6);
  const down = N9.fall * (1 - sstep(12, 40, x)) * sstep(-71, -60, x) * (t - 0.12 * (1 - Math.exp(-t / 0.12))) / 0.88;
  return (k > 0 ? lerp(T, HOST.low(x, z), k) : T) - down * (1 - k) + 0.75 * gnoise(SEED, 7, x * 0.09, z * 0.09) * sstep(434, 444, z) * c;
}
function own(x, z) {
  const d0 = coast349(x, z);
  if (d0 > 22) return N9.sea - 4.6;
  const h0 = land(x, z, d0);
  if (d0 < -14) return h0;
  const q = sstep(436, 446, z) * (1 - 0.65 * sstep(36, 46, x));
  const d = d0 + q * (2.5 * gnoise(SEED, 1, x * 0.075, z * 0.075) + 1.05 * gnoise(SEED, 2, x * 0.26, z * 0.26) + 0.42 * gnoise(SEED, 3, x * 0.8, z * 0.8));
  const lw = 2.5 * sstep(0.4, 0.75, vnoise(SEED, 4, x * 0.06, z * 0.06)), lf = 0.34 + 0.3 * vnoise(SEED, 5, x * 0.04, z * 0.04);
  const bed = N9.sea - 3.4 - 0.9 * gnoise(SEED, 8, x * 0.06, z * 0.06) - 0.05 * clamp(d, 0, 30), hl = lerp(bed, h0, lf);
  if (d >= 0) return bed;
  if (d > -1.6) return lerp(hl, bed, ramp((d + 1.6) / 1.6));
  if (d > -1.6 - lw) return hl + 0.12 * (-1.6 - d);
  return lerp(h0 - 0.5 * sstep(-9, -3, d + lw), hl, ramp((d + 3.4 + lw) / 1.8));
}
export function fall349(x, z) {
  const h = own(x, z);
  if (!(x < N9.join[1]) || !(z > N9.corner[0])) return h;
  return lerp(h, lerp(HOST.shore(z), h, sstep(N9.join[0], N9.join[1], x)), sstep(N9.corner[0], N9.corner[1], z));
}
let GRID = null;
export function grid349() {
  if (GRID) return GRID;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0, nx = N9.x1 - N9.x0 + 1, Z = [];
  for (let z = N9.z0; z <= N9.fine; z++) Z.push(z);
  for (let z = N9.fine + 2; z <= N9.z1; z += 2) Z.push(z);
  const nz = Z.length, H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const h = fall349(N9.x0 + i, Z[j]); H[j * nx + i] = Number.isFinite(h) ? h : N9.sea - 4.6; }
  GRID = { nx, nz, Z, H };
  N9.n.nodes = nx * nz; N9.n.ms = (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
  return GRID;
}
const RW = [0, 0];
function row(z, nz) {
  const f = N9.fine - N9.z0, v = z < N9.fine ? z - N9.z0 : f + (z - N9.fine) / 2, j = clamp(Math.floor(v), 0, nz - 2);
  RW[0] = j; RW[1] = clamp(v - j, 0, 1);
}
export function north349(x, z) {
  const G = grid349(), fi = clamp(x - N9.x0, 0, G.nx - 1.0001), i = Math.floor(fi), u = fi - i;
  row(z, G.nz);
  const v = RW[1], o = RW[0] * G.nx + i, b = G.H[o + 1], c = G.H[o + G.nx];
  return u + v <= 1 ? G.H[o] + u * (b - G.H[o]) + v * (c - G.H[o]) : G.H[o + G.nx + 1] + (1 - u) * (c - G.H[o + G.nx + 1]) + (1 - v) * (b - G.H[o + G.nx + 1]);
}
const grade = (x, z) => Math.hypot(north349(x + 0.8, z) - north349(x - 0.8, z), north349(x, z + 0.8) - north349(x, Math.max(N9.z0, z - 0.8))) / 1.6;
export const grade349 = grade;
export function shares349(x, z, g, h, out) {
  const d = Math.max(-60, coast349(x, z)), lk = (z < 440 ? 0.5 : 0.7) * sstep(0.46, 0.7, grove349(x, z)) * sstep(-N9.wood + 1, -N9.wood - 5, d);
  const rk = Math.max(sstep(0.62, 1.0, g + 0.2 * (vnoise(SEED, 11, x * 0.5, z * 0.5) - 0.5)), 1 - sstep(N9.sea + 1.5, N9.sea + 4, h), 0.8 * sstep(-7.5, -3, d) * sstep(0.35, 0.62, vnoise(SEED, 12, x * 0.24, z * 0.24)));
  out[0] = (1 - 0.6 * lk) * (1 - rk); out[1] = lk * (1 - rk); out[2] = 0; out[3] = rk;
  out[4] = clamp(0.72 + 0.2 * lk - 0.2 * sstep(-9, -3, d), 0, 1);
  out[5] = x <= N9.real ? 1 : (1 - sstep(N9.real + 1, N9.real + 7, x + 3 * sstep(444, 452, z))) ;
  return out;
}
export const grove349 = (x, z) => 0.7 * vnoise(SEED, 21, x * 0.044 + z * 0.026, z * 0.044 - x * 0.026) + 0.3 * vnoise(SEED, 22, x * 0.17, z * 0.17);
const pick = (r, L) => { let s = 0; for (const [k, p] of L) { s += p; if (r < s) return k; } return L[L.length - 1][0]; };
export function pieces349(z0, z1) {
  const out = [];
  if (!open349() || z1 <= N9.z0 || z0 > 500) return out;
  const squares = (gap, stream, fn) => {
    for (let j = Math.floor(N9.z0 / gap); j * gap < Math.min(z1, 500); j++) for (let i = Math.floor(-71 / gap); i * gap < N9.real; i++) {
      const x = (i + 0.12 + 0.76 * rnd(SEED, stream, i, j)) * gap, z = (j + 0.12 + 0.76 * rnd(SEED, stream + 1, i, j)) * gap;
      if (z < Math.max(z0, N9.z0 + 1.2) || z >= z1 || x < -70.5 || x > N9.real - 1) continue;
      const d = coast349(x, z);
      if (d < -5.5) fn(x, z, d, (k) => rnd(SEED, stream + 2 + k, i, j));
    }
  };
  const put = (kind, cls, x, z, yaw, scale) => out.push({ kind, cls, x, z, yaw: yaw * 6.283, scale });
  squares(4.8, 30, (x, z, d, r) => {
    const k = sstep(0.36, 0.62, grove349(x, z));
    if (d > -N9.wood || grade(x, z) > 0.7 || r(0) > 0.2 + 0.6 * k) return;
    put(pick(r(1), d > -13 ? [['Pine', 0.75], ['DeadSnag', 0.25]] : [['Pine', 0.5], ['Birch', 0.28], ['Broadleaf', 0.14], ['DeadSnag', 0.08]]), 'tree', x, z, r(2), 0.72 + 0.42 * r(3));
  });
  squares(3.3, 40, (x, z, d, r) => { if (r(0) < 0.34 && grade(x, z) < 0.8) put(pick(r(1), [['tussock', 0.42], ['Undergrowth', 0.36], ['Fern', 0.22]]), 'bush', x, z, r(2), 0.8 + 0.6 * r(3)); });
  squares(6.1, 50, (x, z, d, r) => { if (r(0) < 0.28 && grade(x, z) < 0.9) put(pick(r(1), [['Boulder', 0.34], ['Rock', 0.3], ['RockA', 0.2], ['RockB', 0.16]]), 'rock', x, z, r(2), 0.7 + 1.0 * r(3) * r(4)); });
  N9.n.pieces = out.length;
  return out;
}
