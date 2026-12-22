import { vnoise, rnd, clamp, sstep } from './outer297-hash.js';
import { NORTH349 } from './north349.js';
import { WAY386, turf386, dry386, sand386, inWay386, wayH386 } from './way386.js';
const Q = typeof location !== 'undefined' ? location.search : '';
export const HEAD348 = {
  on: !/[?&](head348|sea329)=0\b/.test(Q),
  x0: -72, x1: 52, z0: 108, z1: 342, cell: 2,
  low: 5, steep: 0.8, wall: 0.985,
  gate: [104, 431.5],
  north: 302,
  west: [48, 51.6],
  brow: NORTH349.on ? [415, 430.5] : [427, 433],
  bank: [432.6, 437],
  cover: [0.9, 4.6],
  sight: 240,
  trails: [
    [[-142, 150], [-126, 158], [-108, 172], [-90, 190], [-72, 206], [-58, 209], [-45, 214], [-33, 221], [-26, 232], [-25, 246], [-29, 261], [-32, 276], [-30, 290], [-34, 303]],
    [[-33, 221], [-28, 206], [-27, 188], [-29, 173], [-37, 163], [-49, 157], [-60, 150], [-67, 139], [-69, 126], [-76, 122], [-92, 130], [-110, 144], [-126, 158]],
    [[-58, 112], [-72, 112], [-79, 111.5], [-85, 111.6], [-91, 114.6], [-97, 121.5], [-102, 131], [-110, 144]],
    [[35, 303], [33, 284], [31, 262], [32, 240], [37, 227], [45, 214], [44, 203], [37, 193], [29, 184], [28, 166], [30, 148], [34, 133], [38, 122]],
    ...(WAY386.on ? [WAY386.trail] : []),
  ],
  rimTrees: [],
  n: { pieces: 0, trees: 0, up: 0 },
};
const H8 = HEAD348, SEED = 329, HOST = { h: null, wall: null };
export function headHost348(h, wall) { HOST.h = h; HOST.wall = wall; GRID = null; BAKE = null; }
export const open348 = () => H8.on && !!HOST.h;
let GRID = null;
function grid() {
  if (GRID) return GRID;
  const c = H8.cell, nx = Math.round((H8.x1 - H8.x0) / c) + 1, nz = Math.round((H8.z1 - H8.z0) / c) + 1, n = nx * nz;
  const top = new Uint8Array(n), out = new Float32Array(n).fill(1e3), inn = new Float32Array(n).fill(1e3), e = 0.7;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = H8.x0 + i * c, z = H8.z0 + j * c, o = j * nx + i, h = HOST.h(x, z);
    if (!(h > H8.low) || !(HOST.wall(x, z) > H8.wall)) { out[o] = 0; continue; }
    const xa = Math.max(H8.x0, x - e), g = Math.hypot((HOST.h(x + e, z) - HOST.h(xa, z)) / (x + e - xa), (HOST.h(x, z + e) - HOST.h(x, z - e)) / (2 * e));
    if (g < H8.steep) { top[o] = 1; inn[o] = 0; } else out[o] = 0;
  }
  const d1 = c, d2 = c * Math.SQRT2;
  for (const D of [out, inn]) {
    const t = (o, p, w) => { const v = D[p] + w; if (v < D[o]) D[o] = v; };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = j * nx + i; if (i) t(o, o - 1, d1); if (j) { t(o, o - nx, d1); if (i) t(o, o - nx - 1, d2); if (i < nx - 1) t(o, o - nx + 1, d2); } }
    for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const o = j * nx + i; if (i < nx - 1) t(o, o + 1, d1); if (j < nz - 1) { t(o, o + nx, d1); if (i < nx - 1) t(o, o + nx + 1, d2); if (i) t(o, o + nx - 1, d2); } }
  }
  const D = new Float32Array(n);
  for (let o = 0; o < n; o++) D[o] = top[o] ? out[o] - c / 2 : c / 2 - inn[o];
  GRID = { nx, nz, D };
  return GRID;
}
export function rim348(x, z) {
  if (!HOST.h || !Number.isFinite(x + z) || z < H8.z0 || z > H8.z1 || x < H8.x0 - 0.01 || x > H8.x1) return -99;
  const G = grid(), fi = clamp((x - H8.x0) / H8.cell, 0, G.nx - 1.0001), fj = clamp((z - H8.z0) / H8.cell, 0, G.nz - 1.0001), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j, o = j * G.nx + i, D = G.D;
  return (D[o] * (1 - u) + D[o + 1] * u) * (1 - v) + (D[o + G.nx] * (1 - u) + D[o + G.nx + 1] * u) * v;
}
export const top348 = (x, z) => H8.on && rim348(x, z) > -1.6;
function segD(x, z, a, b) { const ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); }
export function trail348(x, z) {
  let d = 1e9;
  for (const P of H8.trails) for (let i = 0; i < P.length - 1; i++) {
    if (Math.min(P[i][1], P[i + 1][1]) - 8 > z || Math.max(P[i][1], P[i + 1][1]) + 8 < z) continue;
    const v = segD(x, z, P[i], P[i + 1]); if (v < d) d = v;
  }
  if (WAY386.on) { const F = WAY386.rest.at; d = Math.min(d, Math.max(0, Math.hypot(x - F[0], z - F[1]) - WAY386.trod)); }
  return d;
}
export function cover348(x, z) {
  const w8 = turf386(z);
  if (!H8.on || !(z > 116) || !(z < H8.north + 0.01) || x < H8.x0 - 0.01 || x > H8.west[1] + w8) return 0;
  const r = rim348(w8 > 0 ? Math.min(x, H8.x1) : x, z); if (r < H8.cover[0] - 1.2) return 0;
  const d = r + 2.4 * (vnoise(SEED, 481, x * 0.3, z * 0.3) - 0.5);
  return sstep(H8.cover[0], H8.cover[1], d) * (1 - sstep(H8.west[0], H8.west[1], x - w8 + 2 * (vnoise(SEED, 482, x * 0.4, z * 0.4) - 0.5)));
}
export function grove348(x, z) {
  const E = -x, v = vnoise(SEED, 81, E * 0.042, z * 0.042);
  return sstep(0.42, 0.62, v + 0.06 + 0.24 * sstep(44, 72, E)) * sstep(2.5, 8, rim348(x, z));
}
export function shares348(x, z, out) {
  const d = rim348(WAY386.on ? Math.min(x, H8.x1) : x, z), lk = sstep(0.34, 0.66, grove348(x, z)), t = trail348(x, z) + 0.7 * (vnoise(SEED, 483, x * 0.5, z * 0.5) - 0.5);
  const tr = 1 - sstep(0.5, 1.5, t), edge = 1 - sstep(2.5, 9, d);
  out[0] = (1 - 0.65 * lk) * (1 - tr); out[1] = lk * (1 - tr); out[2] = tr;
  out[3] = Math.max(0.85 * edge * sstep(0.4, 0.66, vnoise(SEED, 484, x * 0.24, z * 0.24)), 0.6 * sstep(0.76, 0.9, vnoise(SEED, 485, x * 0.075, z * 0.075))) * (1 - tr);
  out[4] = clamp(0.7 + 0.28 * lk - 0.26 * edge, 0, 1) * (1 - 0.72 * dry386(x, z));
  out[5] = cover348(x, z);
  if (WAY386.on && x > 50) { const k = 1 - sand386(x, z); out[0] *= k; out[1] *= k; out[3] *= k; }
  return out;
}
const wh = (x, z) => (inWay386(x, z) ? wayH386(x, z) : HOST.h(x, z));
let BAKE = null;
const SQ = [0, 0, 0, 0, 0, 0];
export function tuft348(x, z, out) {
  if (!open348() || !(z > 116) || !(z < H8.north) || x < H8.x0 || x > H8.west[1] + turf386(z)) return false;
  const nx = WAY386.on ? 133 : 125, nz = 187;
  if (!BAKE) {
    BAKE = new Float32Array(nx * nz * 2);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      shares348(H8.x0 + i, 116 + j, SQ);
      BAKE[(j * nx + i) * 2] = clamp((SQ[0] - 0.25) * 1.9 - SQ[2] * 2 - SQ[3] * 1.2, 0, 1) * sstep(0.45, 0.95, SQ[5]); BAKE[(j * nx + i) * 2 + 1] = SQ[4];
    }
  }
  const o = (clamp(Math.round(z - 116), 0, nz - 1) * nx + clamp(Math.round(x - H8.x0), 0, nx - 1)) * 2, e = 0.6;
  out[0] = BAKE[o]; out[1] = BAKE[o + 1];
  if (out[0] > 0) { const h8 = x > H8.x1 - 1 ? wh : HOST.h, gx = (h8(x + e, z) - h8(x - e, z)) / (2 * e), gz = (h8(x, z + e) - h8(x, z - e)) / (2 * e), l = 1 / Math.sqrt(1 + gx * gx + gz * gz); out[2] = -gx * l; out[3] = -gz * l; if (l < 0.78) out[0] = 0; } else { out[2] = 0; out[3] = 0; }
  return true;
}
const SF = [0, 0, 0, 0, 0, 0];
export const on348 = (x, z) => H8.on && z > 116 && z < H8.north && x >= H8.x0 && x < H8.west[1] + turf386(z);
export function turf348(x, z) { if (!on348(x, z) || !HOST.h) return -1; shares348(x, z, SF); return (SF[0] + SF[1] - SF[2] * 2 - SF[3] * 0.8) * SF[5]; }
const pick = (r, L) => { let s = 0; for (const [k, p] of L) { s += p; if (r < s) return k; } return L[L.length - 1][0]; };
export function pieces348(z0, z1) {
  const out = [];
  if (!open348() || z1 < 116) return out;
  const put = (kind, cls, x, z, yaw, scale) => out.push({ kind, cls, x, z, yaw: yaw * 6.283, scale });
  if (z0 < H8.bank[1] && z1 > H8.bank[0]) {
    const row = (gap, stream, zc, dz, p, kinds, cls, s0, s1) => {
      for (let i = Math.floor(-77 / gap); (i + 1) * gap < 50; i++) {
        const r = (k) => rnd(SEED, stream + k, i, 0), x = (i + 0.5 + 0.7 * (r(0) - 0.5)) * gap, z = zc + 2 * dz * (r(1) - 0.5);
        if (z >= z0 && z < z1 && r(2) < p) { put(pick(r(3), kinds), cls, x, z, r(4), s0 + (s1 - s0) * r(5)); out[out.length - 1].set = true; }
      }
    };
    row(NORTH349.on ? 2.5 : 2.6, 230, 434.8, 0.7, NORTH349.on ? 1.1 : 0.88, [['Boulder', 0.36], ['Rock', 0.34], ['RockA', 0.16], ['RockB', 0.14]], 'rock', 0.8, 1.5);
    row(1.9, 240, 434.1, 0.9, 0.9, [['Undergrowth', 0.5], ['tussock', 0.3], ['Fern', 0.2]], 'bush', 0.9, 1.4);
    row(2.3, 250, 435.9, 0.8, 0.7, [['Undergrowth', 0.6], ['Fern', 0.4]], 'bush', 0.9, 1.45);
  }
  if (z0 > H8.north) { H8.n.pieces += out.length; return out; }
  for (const t of H8.rimTrees) if (t.z >= z0 && t.z < z1 && t.z < H8.north && trail348(t.x, t.z) > 2 && rim348(t.x, t.z) > 1.4) out.push({ kind: t.kind, cls: 'tree', x: t.x, z: t.z, yaw: t.yaw, scale: t.scale });
  const squares = (gap, stream, fn) => {
    for (let j = Math.floor(z0 / gap) - 1; j <= Math.floor(z1 / gap) + 1; j++) for (let i = Math.floor(-73 / gap) - 1; i <= Math.floor(H8.west[1] / gap) + 1; i++) {
      const x = (i + 0.12 + 0.76 * rnd(SEED, stream, i, j)) * gap, z = (j + 0.12 + 0.76 * rnd(SEED, stream + 1, i, j)) * gap;
      if (z < z0 || z >= z1 || z > H8.north - 1 || x < -73 || x > 48) continue;
      const d = rim348(Math.max(x, H8.x0), z);
      if (d > 0.8) fn(x, z, d, (k) => rnd(SEED, stream + 2 + k, i, j));
    }
  };
  const slope = (x, z) => { const e = 0.8, xa = Math.max(H8.x0, x - e); return Math.hypot((HOST.h(x + e, z) - HOST.h(xa, z)) / (x + e - xa), (HOST.h(x, z + e) - HOST.h(x, z - e)) / (2 * e)); };
  const rimTree = (x, z, m) => H8.rimTrees.some((t) => Math.hypot(t.x - x, t.z - z) < m);
  squares(4.6, 100, (x, z, d, r) => {
    const k = grove348(x, z);
    if (d < 3 || x > 45.5 || r(0) > 0.035 + 0.74 * k || trail348(x, z) < 2.5 || slope(x, z) > 0.5 || rimTree(x, z, 3.4)) return;
    const kind = d < 6 ? pick(r(1), [['Pine', 0.7], ['Birch', 0.12], ['DeadSnag', 0.18]]) : pick(r(1), [['Pine', 0.46], ['Birch', 0.19], ['Broadleaf', 0.16], ['Beech', 0.05], ['Sapling', 0.11], ['DeadSnag', 0.03]]);
    put(kind, 'tree', x, z, r(2), (d < 6 ? 0.66 : 0.82) + 0.42 * r(3));
  });
  squares(3.1, 120, (x, z, d, r) => {
    const k = grove348(x, z), edge = d < 5.5;
    if (r(0) > (edge ? 0.22 : 0.08 + 0.4 * k) || trail348(x, z) < 1.5 || slope(x, z) > 0.75) return;
    put(pick(r(1), edge ? [['tussock', 0.42], ['Undergrowth', 0.36], ['Fern', 0.22]] : k > 0.4 ? [['Undergrowth', 0.42], ['Fern', 0.42], ['tussock', 0.16]] : [['tussock', 0.7], ['Undergrowth', 0.3]]), 'bush', x, z, r(2), 0.8 + 0.6 * r(3));
  });
  squares(5.4, 140, (x, z, d, r) => {
    if (r(0) > (d < 6 ? 0.2 : 0.06) || trail348(x, z) < 2 || slope(x, z) > 0.8) return;
    put(pick(r(1), [['Boulder', 0.28], ['Rock', 0.3], ['RockA', 0.22], ['RockB', 0.2]]), 'rock', x, z, r(2), 0.55 + 1.0 * r(3) * r(4));
  });
  squares(15, 160, (x, z, d, r) => { if (d > 5 && x < 44 && r(0) < 0.16 + 0.3 * grove348(x, z) && trail348(x, z) > 2.6 && slope(x, z) < 0.3) put('FallenLog', 'log', x, z, r(1), 0.8 + 0.4 * r(2)); });
  H8.n.pieces += out.length;
  return out;
}
export const HEAD348_GL = `if (p.y > 108.5 && p.y < ${NORTH349.on ? '648.0' : '440.5'} && p.x > -71.6 && p.x < 61.0) { // HEAD348 (NORTH349: on along the north coast)
    float pt = n281(p * 0.3 + 4.0) * 0.55 + n281(p * 1.1) * 0.3 + n281(p * 4.0) * 0.15;
    if (pt > vLk297.x * 1.15 - 0.08) discard;
  } else `;
