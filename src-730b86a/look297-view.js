import * as THREE from 'three';
import { MEADOW313, patch313 } from './meadow313.js';
import { OUT297 } from './land297-run.js';
import { SEA, MAT } from './outer297.js';
import { rnd } from './outer297-hash.js';
import { grassLevels253 } from './perf253-view.js';
import { SEAFIN334, STONE334_GL, STONE334_USE } from './seafin334.js';
import { SAND344_GL, SAND344_USE, SAND344_END, SAND344_LIGHT } from './sand344.js';
import { SOUTH361, SOUTH361_GL } from './south361.js';
import { EDGE362 } from './coast361.js';
import { HEAD348, HEAD348_GL } from './head348.js';
import { STACK347, STACK347_DECL, STACK347_N, STACK347_COL, STACK347_NOR, STACK347_MIX, STACK347_FILL } from './stack347.js';
import { DRY351, TURF351_GL } from './dry351.js';
import { WAY386, notGL386 } from './way386.js';
import { FACE356 } from './face356.js';
import { SUN357_GL } from './sun357.js';
import { RIPPLE358 } from './ripple358.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const f3 = (v) => Number(v).toFixed(3);
const offDesert = (a, b) => `(w.x < 0.0${HEAD348.on ? ' || (w.x < 60.0 && w.z > 100.0)' : ''}${SOUTH361.on ? ' || (w.x < 54.0 && w.z < -32.0)' : ''} ? 1.0 : smoothstep(${f3(a)}, ${f3(b)}, w.x))`; 
const v3 = (a) => `vec3(${a.map((v) => Number(v).toFixed(4)).join(', ')})`;
export const LOOK297 = {
  on: OUT297.on && !/[?&]look297=0\b/.test(Q),
  grass: { lush: [0.05, 0.08, 0.02], mid: [0.068, 0.09, 0.026], dry: [0.142, 0.125, 0.048], dark: [0.034, 0.05, 0.015] },
  earth: [0.115, 0.08, 0.052], litter: [0.082, 0.06, 0.038], trail: [0.155, 0.118, 0.08], mud: [0.07, 0.055, 0.038],
  beach: [0.42, 0.345, 0.245], cobble: [0.125, 0.116, 0.1], shingle: [0.185, 0.172, 0.148],
  rock: { coast: [0.146, 0.13, 0.106], inland: [0.196, 0.15, 0.1], desert: [0.33, 0.196, 0.118], cap: 0.62, ochre: [1.35, 1.0, 0.62] },
  desertX: [780, 930],
  moss: [0.055, 0.07, 0.018], bounce: 1.5,
  moist: [0.58, 0.98, 0.36, 0.06, 0.8], moistF: [[-0.06, 0.06, 0], [0, 0.05, 0.05], [-0.06, -0.12, 0.2], [0, 0, 0], [-0.08, 0.06, 0.24]],
  wall: { from: 0.9, snap: 0.5, at: 0.58, flip: 1.6 },
  tuft: { cell: 4, r: 30, out: 30, per: 6, cap: 8000, scale: [1.2, 2.0], h: [1.15, 2.0], sink: 0.12, clump: { out: 46, per: 0.42, cap: 800, r: 44, scale: [0.8, 1.5], h: [0.75, 1.3], sink: 0.1 }, ms: 0.7, yaw: 0.22, moved: 1.6, half: 1.05 },
  bluff: { step: 4 / 3, rows: 9, out: 4.2, crest: 7 },
};
const L7 = LOOK297;
export const WT297L = new Float32Array(14 * 10);
{
  const K = ['pan', 'rock', 'damp', 'bed', 'grass', 'litter', 'beach', 'trail', 'dune', 'des'];
  const set = (id, o) => K.forEach((k, c) => { WT297L[id * 10 + c] = o[k] || 0; });
  set(MAT.sand, { beach: 1 }); set(MAT.shingle, { bed: 1, beach: 0.3 }); set(MAT.mud, { damp: 0.72, grass: 0.5 }); set(MAT.gravel, { bed: 0.85, des: 0.5 });
  set(MAT.hardpan, { pan: 0.1, des: 0.62, bed: 0.2 }); set(MAT.dune, { dune: 1, des: 1 }); set(MAT.grass, { grass: 1 }); set(MAT.litter, { litter: 1, grass: 0.35 });
  set(MAT.rock, { rock: 1 }); set(MAT.scree, { rock: 0.85, bed: 0.42 }); set(MAT.cobble, { bed: 1 }); set(MAT.trail, { trail: 1 });
  set(MAT.seabed, { beach: 1 }); set(MAT.reef, { rock: 0.9 });
}
const BUG340L = !/[?&]bug340=0\b/.test(Q);
export const BUG342 = { on: !/[?&]bug342=0\b/.test(Q), far: [9, 16], top: [0.5, 0.7], corner: [0.65, 0.8] };
const PLANE342 = !BUG342.on ? '' : `
// BUG342 a place (or its step from pixel to pixel) on the plane of heading k (eighths of a turn), upright or leaning back
vec2 pl342(vec3 v, float k, float lean) { // BUG342
  float q = mod(k, 4.0); vec2 u = q < 0.5 ? vec2(0.0, 1.0) : q < 1.5 ? vec2(0.7071, -0.7071) : q < 2.5 ? vec2(1.0, 0.0) : vec2(0.7071); // BUG342
  return vec2(dot(v.xz, u), lean > 0.5 ? (v.y - dot(v.xz, vec2(cos(k * 0.7853982), sin(k * 0.7853982)))) * 0.7071 : v.y); // BUG342
} // BUG342
// BUG342 the photo on a wall's one plane, as rk297 lays it (its two planes keep their places in the photo)
vec3 up342(vec3 w, vec3 dx, vec3 dy, float k, vec2 o) { // BUG342
  float q = mod(k, 4.0); const vec2 S = vec2(0.135, 0.27); // BUG342
  return textureGrad(uR297, pl342(w, k, 0.0) * S + o + (q < 0.5 ? 0.0 : q < 1.5 ? 0.61 : q < 2.5 ? 0.37 : 0.83), pl342(dx, k, 0.0) * S, pl342(dy, k, 0.0) * S).rgb / uMR297; // BUG342
} // BUG342
// BUG342 the photo on a slope: turned, so that its beds draw no combed lines along it, a finer copy of it over it
vec3 sl342(vec2 q, vec2 dx, vec2 dy, vec2 o) { // BUG342
  const mat2 R = mat2(0.8, 0.6, -0.6, 0.8); const vec2 S = vec2(0.15, 0.3); q = R * q * S; dx = R * dx * S; dy = R * dy * S; // BUG342
  vec3 a = textureGrad(uR297, q + o, dx, dy).rgb / uMR297, b = textureGrad(uR297, q * 3.1 + 0.4, dx * 3.1, dy * 3.1).rgb / uMR297; // BUG342
  return a * mix(1.0, clamp(0.25 + 0.75 * dot(b, vec3(0.2126, 0.7152, 0.0722)), 0.4, 1.8), 0.8); // BUG342
}`; 
const NEAR342 = !BUG342.on ? '' : `
        float nr342 = (1.0 - smoothstep(${BUG342.far[0].toFixed(1)}, ${BUG342.far[1].toFixed(1)}, far)) * smoothstep(${BUG342.top[0].toFixed(2)}, ${BUG342.top[1].toFixed(2)}, stor)${FACE356.on ? ' * (1.0 - 0.75 * vF354.w)' : ''}; // BUG342
        if (nr342 > 0.004) { // BUG342
          // BUG342 the facet as drawn, its heading in eighths (k1, m9: the next one, mixed in only right at the border)
          vec3 f9 = gn304 * (gn304.y < 0.0 ? -1.0 : 1.0) / max(length(gn304), 1e-9); // BUG342
          float an9 = atan(f9.z, f9.x) / 0.7853982 + 0.5, k0 = floor(an9), k1 = an9 - k0 > 0.5 ? k0 + 1.0 : k0 - 1.0, m9 = 0.5 + min(min(an9 - k0, k0 + 1.0 - an9), 0.04) * 12.5; // BUG342
          float wl9 = 1.0 - smoothstep(0.42, 0.52, f9.y), tp9 = smoothstep(0.84, 0.92, f9.y); vec3 a9 = vec3(0.0); // BUG342
          if (wl9 > 0.004) { // BUG342 a wall
            vec2 o9 = vec2(0.11, 0.07) + 0.09 * vec2(n1, 0.0); vec3 u9 = up342(wd2, gx304, gz304, k0, o9); // BUG342
            if (m9 < 1.0) u9 = mix(up342(wd2, gx304, gz304, k1, o9), u9, m9); // BUG342
            a9 += u9 * wl9; // BUG342
          } // BUG342
          if (wl9 < 0.996) { // BUG342 a slope, level ground
            vec2 o9 = 0.2 * vec2(n1, n2); vec3 t9 = vec3(0.0); // BUG342
            if (tp9 < 0.996) { // BUG342
              vec3 u9 = sl342(pl342(w, k0, 1.0), pl342(gx304, k0, 1.0), pl342(gz304, k0, 1.0), o9); // BUG342
              if (m9 < 1.0) u9 = mix(sl342(pl342(w, k1, 1.0), pl342(gx304, k1, 1.0), pl342(gz304, k1, 1.0), o9), u9, m9); // BUG342
              t9 += u9 * (1.0 - tp9); // BUG342
            } // BUG342
            if (tp9 > 0.004) t9 += sl342(w.xz, gx304.xz, gz304.xz, o9) * tp9; // BUG342
            a9 += t9 * (1.0 - wl9); // BUG342
          } // BUG342
          fa = mix(fa, a9, nr342); // BUG342
          // BUG342 the joints: on slopes, where the drawn facet and the smooth normal part (a corner), on walls between the planes
          md342 = nr342 * max(1.0 - wl9, smoothstep(${BUG342.corner[0].toFixed(2)}, ${BUG342.corner[1].toFixed(2)}, stor) * max(smoothstep(${DRY351.on ? '0.06, 0.2' : '0.03, 0.1'}, 1.0 - dot(f9, N)), min(1.0, 5.0 * pw.x * pw.y))); // BUG342
          if (md342 > 0.004) { // BUG342
            float yb = (w.y + dip) * 2.3 + 0.9 * n281(p * 0.9 + 2.0) + 0.25 * n3, iy = floor(yb), fy = yb - iy, hy = h281(vec2(iy, 4.3)), sc = 1.4 * (1.0 + 0.6 * hy); // BUG342
            vec2 qb = pr * sc + vec2(hy * 17.0, hy * 31.0) + ${DRY351.on ? '1.3' : '0.6'} * vec2(n281(p * 1.3 + iy), n281(p * 1.3 + 9.0 + iy)), ib = floor(qb), fq = qb - ib; // BUG342
            vec3 hb = vec3(h281(ib + iy * 3.1), h281(ib * 1.7 + iy + 5.0), h281(ib + iy * 7.7 + 11.0)); // BUG342
            // BUG342 (m to the nearest joint along the face; not every joint is open)
            float ed = min(min(min(fq.x, 1.0 - fq.x), min(fq.y, 1.0 - fq.y)) / sc, min(fy, 1.0 - fy) / 2.3 / max(0.35, sqrt(max(0.0, 1.0 - f9.y * f9.y)))) + 0.02 * (dot(a9, LW) - 1.0); // BUG342
            float op = 0.08 + 0.92 * smoothstep(0.4, 0.6, n281(p * 0.8 + iy * 1.7 + 3.0)); // BUG342
${DRY351.on ? `            op *= 0.75 * smoothstep(0.36, 0.62, n281(vec2(dot(w, vec3(1.9, 2.3, 1.7)), dot(w, vec3(-1.6, 2.1, 2.2))) + 6.0)); // DRY351 no joint all the way round a block: it read as masonry
` : ''}            bk342 = mix(1.0, (${DRY351.on ? '0.95 + 0.1' : '0.86 + 0.26'} * hb.x) * (1.0 - 0.5 * op * (1.0 - smoothstep(0.003, 0.016 + px7 * 0.8, ed))) * (1.0 - 0.16 * op * (1.0 - smoothstep(0.0, 0.09, ed))), md342); // BUG342
            bt342 = (hb - 0.5) * vec3(${DRY351.on ? '0.07, 0.04, 0.07' : '0.7, 0.3, 0.7'}) * md342; // BUG342 (DRY351 hardly any: under a low sun a block leant a little stood out as a black tile)
          } // BUG342
        } // BUG342`; 
const FOOT301 = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('foot301') === '0');
export function relief297(H, NX, NZ, st, bio, fac, ext = null) {
  if (ext) {
    const R = 3, MX = NX + 2 * R, MZ = NZ + 2 * R, m = MX * MZ, Hp = new Float32Array(m), bp = new Uint8Array(m), fp = new Uint8Array(m);
    for (let j = 0; j < MZ; j++) for (let i = 0; i < MX; i++) {
      const a = i - R, b = j - R, o = clamp(b, 0, NZ - 1) * NX + clamp(a, 0, NX - 1), v = a >= 0 && b >= 0 && a < NX && b < NZ ? H[o] : ext(a, b);
      Hp[j * MX + i] = Number.isFinite(v) ? v : H[o]; bp[j * MX + i] = bio[o]; fp[j * MX + i] = fac[o];
    }
    const Q = relief297(Hp, MX, MZ, st, bp, fp), cut = (A) => { const o = new A.constructor(NX * NZ); for (let j = 0; j < NZ; j++) o.set(A.subarray((j + R) * MX + R, (j + R) * MX + R + NX), j * NX); return o; };
    const out = { nx: cut(Q.nx), nz: cut(Q.nz), sx: cut(Q.sx), sz: cut(Q.sz), wall: cut(Q.wall), stor: cut(Q.stor), open: cut(Q.open), moist: cut(Q.moist), walls: Q.walls, ms: Q.ms };
    for (let i = 0; i < NX; i++) out.sx[i] = out.sz[i] = out.sx[(NZ - 1) * NX + i] = out.sz[(NZ - 1) * NX + i] = 0;
    for (let j = 0; j < NZ; j++) out.sx[j * NX] = out.sz[j * NX] = out.sx[j * NX + NX - 1] = out.sz[j * NX + NX - 1] = 0;
    return out;
  }
  const n = NX * NZ, W = L7.wall, t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const nx = new Int16Array(n), nz = new Int16Array(n), sx = new Int8Array(n), sz = new Int8Array(n);
  const wall = new Uint8Array(n), stor = new Uint8Array(n), open = new Uint8Array(n).fill(255), moist = new Uint8Array(n);
  const box = (src, R) => {
    const a = new Float32Array(n), b = new Float32Array(n), k = 1 / (2 * R + 1);
    for (let j = 0; j < NZ; j++) { const o = j * NX; let s = src[o] * (R + 1); for (let i = 1; i <= R; i++) s += src[o + i]; for (let i = 0; i < NX; i++) { a[o + i] = s * k; s += src[o + Math.min(NX - 1, i + R + 1)] - src[o + Math.max(0, i - R)]; } }
    const col = new Float64Array(NX);
    for (let i = 0; i < NX; i++) { let s = a[i] * (R + 1); for (let j = 1; j <= R; j++) s += a[j * NX + i]; col[i] = s; }
    for (let j = 0; j < NZ; j++) { const o = j * NX, p = Math.min(NZ - 1, j + R + 1) * NX, q = Math.max(0, j - R) * NX; for (let i = 0; i < NX; i++) { b[o + i] = col[i] * k; col[i] += a[p + i] - a[q + i]; } }
    return b;
  };
  const hb = box(H, 3), m0 = new Float32Array(n);
  for (let o = 0; o < n; o++) m0[o] = clamp(L7.moist[bio[o]] + L7.moistF[bio[o]][fac[o]], 0, 1);
  const mb = box(m0, 6), st2 = 2 * st, Y = 32000;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const o = j * NX + i, h = H[o], l = i ? o - 1 : o, r = i < NX - 1 ? o + 1 : o, d = j ? o - NX : o, u = j < NZ - 1 ? o + NX : o;
    const gx = (H[r] - H[l]) / st2, gz = (H[u] - H[d]) / st2, q = 1 / Math.sqrt(1 + gx * gx + gz * gz);
    nx[o] = -gx * q * Y; nz[o] = -gz * q * Y;
    moist[o] = mb[o] * 255;
    const c = hb[o] - h;
    if (c > 0.25) open[o] = 255 * (1 - 0.6 * sstep(0.25, 2.6, c));
  }
  const w5 = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) w5.push(Math.exp(-(a * a + b * b) * 0.35));
  const sum5 = w5.reduce((a, b) => a + b, 0);
  let walls = 0;
  const SF = FOOT301 ? new Float32Array(n) : null;
  const step1 = (o, h) => { let s = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const dd = Math.abs(H[o + b * NX + a] - h); if (dd > s) s = dd; } return s; };
  if (SF) for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const o = j * NX + i; SF[o] = step1(o, H[o]); }
  for (let j = 2; j < NZ - 2; j++) for (let i = 2; i < NX - 2; i++) {
    const o = j * NX + i, h = H[o];
    let s1, kN = 0, sN = 0;
    if (SF) {
      s1 = SF[o];
      let any = s1 >= W.from;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const v = SF[o + b * NX + a]; if (v >= W.from) { any = true; const w = (2 - Math.abs(a)) * (2 - Math.abs(b)) / 16, k = sstep(W.from, 2.4, v); kN += w * k; sN += w * k * v; } }
      if (!any) continue;
      sN = kN > 1e-4 ? sN / kN : s1;
      if (s1 >= W.from) walls++;
    } else { s1 = step1(o, h); if (s1 < W.from) continue; walls++; }
    let lo = h, hi = h, gx = 0, gz = 0, hs = 0, k = 0;
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++, k++) { const v = H[o + b * NX + a], w = w5[k]; if (v < lo) lo = v; if (v > hi) hi = v; gx += w * a * v; gz += w * b * v; hs += w * v; }
    hs /= sum5;
    const R = hi - lo, l = Math.hypot(gx, gz);
    if (!(l > 1e-6)) continue;
    gx /= l; gz /= l;
    const kW = sstep(W.from, 2.4, s1), T = (h - lo) / R;
    wall[o] = kW * 255; stor[o] = T * 255;
    const kU = SF ? kN : kW, sU = SF ? sN : s1, up = Math.max(0.3, 1 / Math.sqrt(1 + (sU / st) * (sU / st))), hz = Math.sqrt(1 - up * up);
    let ax = nx[o] / Y, az = nz[o] / Y, ay = Math.sqrt(Math.max(0, 1 - ax * ax - az * az));
    ax += (-gx * hz - ax) * kU; az += (-gz * hz - az) * kU; ay += (up - ay) * kU;
    const q = 1 / Math.sqrt(ax * ax + ay * ay + az * az);
    nx[o] = ax * q * Y; nz[o] = az * q * Y;
    if (R > 2.4 && h > SEA + 0.3) {
      const side = Math.abs(2 * T - 1), f = clamp((hs - lo) / R, 0.02, 0.98), D = 3.1 * (f - 0.5), want = (T > 0.5 ? 1 : -1) * W.at;
      const kS = sstep(0.45, 0.85, side) * (1 - sstep(1.0, 1.5, Math.abs(D))) * sstep(2.4, 3.4, R), m = clamp(want - D, -W.snap, W.snap) * kS;
      sx[o] = Math.round(gx * m * 200); sz[o] = Math.round(gz * m * 200);
    }
  }
  return { nx, nz, sx, sz, wall, stor, open, moist, walls, ms: typeof performance !== 'undefined' ? performance.now() - t0 : 0 };
}
const turn = (a, b, c, d) => Math.abs(b - c) < Math.abs(a - d) - 0.4 && Math.max(a, b, c, d) - Math.min(a, b, c, d) > L7.wall.flip;
export function turned297(H, NX, i0, j0, s, n, P = null) {
  const out = [];
  if (P) { const px = (NX - 1) / s + 1, p0 = j0 / s * px + i0 / s; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const q = p0 + j * px + i; if (turn(H[P[q]], H[P[q + 1]], H[P[q + px]], H[P[q + px + 1]])) out.push(j * (n - 1) + i); } return out; }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const o = (j0 + j * s) * NX + i0 + i * s;
    if (turn(H[o], H[o + s], H[o + s * NX], H[o + s * NX + s])) out.push(j * (n - 1) + i);
  }
  return out;
}
export function turnIndex297(I, cells, n, off = 0, base = 0) {
  for (let k = 0; k < cells.length; k++) {
    const q = cells[k], j = (q / (n - 1)) | 0, i = q - j * (n - 1), a = base + j * n + i, b = a + 1, c = a + n, d = c + 1, o = off + q * 6;
    I[o] = a; I[o + 1] = c; I[o + 2] = b; I[o + 3] = b; I[o + 4] = c; I[o + 5] = d;
  }
}
const meanOf = (img) => {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 24;
    const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data, s = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += Math.pow(d[i + k] / 255, 2.2);
    return s.map((v) => Math.max(0.01, v / (d.length / 4)));
  } catch { return [0.1, 0.1, 0.1]; }
};
const flat1 = (hex) => { const t = new THREE.DataTexture(new Uint8Array([hex >> 16, (hex >> 8) & 255, hex & 255, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const PATCH = { name: /Gorge Cliff3/i, rect: [0.008, 0.727, 0.42, 0.262] };
export const FILM_U329 = { value: new THREE.Color(0.3, 0.36, 0.42) };
export const TIDE_U329 = { value: new THREE.Vector2(SEA, SEA) };
export function photos297(assets, scene, renderer, low) {
  const U = { uF297: { value: flat1(0x5f6432) }, uE297: { value: flat1(0x4a3c30) }, uS297: { value: flat1(0x5a5244) }, uR297: { value: flat1(0x7a7060) },
    uMF297: { value: new THREE.Vector3(0.1, 0.1, 0.03) }, uME297: { value: new THREE.Vector3(0.06, 0.05, 0.03) }, uMS297: { value: new THREE.Vector3(0.1, 0.08, 0.05) }, uMR297: { value: new THREE.Vector3(0.2, 0.17, 0.12) }, uTide329: TIDE_U329, uFilm329: FILM_U329, ...(DRY351.on ? { uG351: { value: flat1(0x7a7872) }, uMG351: { value: new THREE.Vector3(0.2, 0.2, 0.19) } } : null) };
  const put = (k, mk, t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
    U[k].value = t; U[mk].value.fromArray(meanOf(t.image));
    try { if (renderer) renderer.initTexture(t); } catch {   }
  };
  const own = (src, k, mk) => { if (!src || !src.image) return; U[k].value = src; src.wrapS = src.wrapT = THREE.RepeatWrapping; U[mk].value.fromArray(meanOf(src.image)); };
  own(assets.floor, 'uF297', 'uMF297'); own(assets.earth, 'uE297', 'uME297');
  if (typeof document !== 'undefined') new THREE.TextureLoader().load('assets/textures/lake-bed.jpg', (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = low ? 2 : 8; put('uS297', 'uMS297', t); }, undefined, () => {});
  let img = null;
  scene.traverse((o) => { if (img || !o.isMesh) return; for (const m of [o.material].flat()) if (m && m.map && m.map.image) { if (PATCH.name.test(m.name || '')) img = m.map.image; } });
  if (img) {
    const [x, y, w, h] = PATCH.rect, cv = document.createElement('canvas'); cv.width = low ? 512 : 1024; cv.height = low ? 256 : 512;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(img, x * img.width, y * img.height, w * img.width, h * img.height, 0, 0, cv.width, cv.height);
    const t = new THREE.CanvasTexture(cv); t.name = 'Rock297'; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = low ? 2 : 8;
    put('uR297', 'uMR297', t);
  } else console.warn('[look297] the cliffs\' photo is not here: the rock is toned only');
  U.found = { rock: !!img, floor: !!assets.floor, earth: !!assets.earth };
  if (DRY351.on) {
    let im5 = null; scene.traverse((o) => { if (im5 || !o.isMesh) return; for (const m of [o.material].flat()) if (m && m.map && m.map.image && /Ford Slab/i.test(m.name || '')) im5 = m.map.image; });
    U.found.slab = !!im5;
    if (im5) {
      const cv = document.createElement('canvas'); cv.width = cv.height = low ? 512 : 1024; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
      g.drawImage(im5, 0.415 * im5.width, 0.24 * im5.height, 0.32 * im5.width, 0.32 * im5.height, 0, 0, cv.width, cv.height);
      const t = new THREE.CanvasTexture(cv); t.name = 'Slab351'; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = low ? 2 : 8; put('uG351', 'uMG351', t);
    } else { U.uG351.value = U.uR297.value; U.uMG351.value.copy(U.uMR297.value); }
  }
  return U;
}
const ROCK_GL = `
// the rock photo on the two upright planes: s repeats per m along, twice that up (rh297: its light and dark, read
// soft - the relief's slope is taken from pixel to pixel, so it must change slowly between them)
float rh297(vec3 w, vec2 pw, float s, vec2 o) { return dot(texture2D(uR297, vec2(w.z, w.y * 2.0) * s + o, 2.6).rgb * pw.x + texture2D(uR297, vec2(w.x, w.y * 2.0) * s + o + 0.37, 2.6).rgb * pw.y, vec3(0.2126, 0.7152, 0.0722)); }
vec3 rk297(vec3 w, vec2 pw, float s, vec2 o) { return texture2D(uR297, vec2(w.z, w.y * 2.0) * s + o).rgb * pw.x + texture2D(uR297, vec2(w.x, w.y * 2.0) * s + o + 0.37).rgb * pw.y; }
vec3 rockTone297(vec3 w, float moi) {
  vec3 c = mix(${v3(L7.rock.inland)}, ${v3(L7.rock.coast)}, smoothstep(0.3, 0.6, moi));
  float od = ${offDesert(L7.desertX[0], L7.desertX[1])};
${SOUTH361.on ? '  if (w.z < -19.0 && w.x < 54.0) od = 1.0 - smoothstep(-20.0, 8.0, w.x); // SOUTH361 (the ridge and the camp\'s bank: the desert\'s own sandstone to the ridge\'s seaward foot; grey again on the cape\'s side of the beach)\n' : ''}  return mix(${v3(L7.rock.desert)}, c, od);
}`;
const FACE_H = `
float fh297(vec3 w, vec2 pw, float dip, float o1, float fine) {
  float y = w.y + dip;
  return rh297(vec3(w.x, y, w.z), pw, 0.135, vec2(0.11 + o1, 0.07)) / dot(uMR297, vec3(0.2126, 0.7152, 0.0722)) * 0.09
    + smoothstep(0.44, 0.54, n281(vec2(y * 0.42, 3.7))) * 0.13 + n281(vec2(y * 1.9, 9.1)) * 0.07 * fine + 0.24 * n281(w.xz * 0.8 + y * 0.12);
}`;
const DECL = `
uniform sampler2D uF297, uE297, uS297, uR297; uniform vec3 uMF297, uME297, uMS297, uMR297; uniform vec2 uTide329; uniform vec3 uFilm329;${DRY351.on ? ' uniform sampler2D uG351; uniform vec3 uMG351;' : ''}
float rough297 = -1.0, face297 = 0.0, film329 = 0.0; vec3 nB297 = vec3(0.0); float own297 = 0.0;
${ROCK_GL}`;
export function groundPatch297(sh, U) {
  let fs = sh.fragmentShader, vs = sh.vertexShader;
  const a = fs.indexOf('// DESERT292 >>> rock'), eMark = '// <<< DESERT292', b = fs.indexOf(eMark);
  const ok = vs.includes('attribute vec4 aLand291;') && fs.includes('/*285A*/') && fs.includes('/*>285B*/') && fs.includes('varying vec4 vLand291;') && fs.includes('salt = vLand291.y') && fs.includes('roughnessFactor = mix(roughnessFactor, 0.82, vSand281.x);');
  if (!ok) { console.warn('[look297] the sand shader has changed: the land as it was'); return false; }
  for (const k of Object.keys(U)) if (U[k] && 'value' in U[k]) sh.uniforms[k] = U[k];
  if (FACE356.on && !fs.includes('varying vec4 vF354;')) fs = fs.replace('varying vec4 vLand291;', 'varying vec4 vLand291;\nvec4 vF354 = vec4(0.0);\nvec2 vB354 = vec2(0.0);');
  const has292 = a > 0 && b > a;
  if (has292) fs = fs.slice(0, a) + fs.slice(b + eMark.length);
  vs = vs.replace('attribute vec4 aLand291;', `attribute vec4 aLand291;\nattribute vec4 aOut297;\nattribute vec4 aLk297;\nvarying vec4 vOut297;\nvarying vec4 vLk297;`)
    .replace('vLand291 = aLand291;', 'vLand291 = aLand291;\nvOut297 = aOut297;\nvLk297 = aLk297;');
  fs = fs.replace('if (fN291.y < 0.0) fN291 = -fN291;', 'fN291 = normalize(vNw281);')
    .replace('salt = vLand291.y', 'salt = 0.0');
  fs = fs.replace(/nW281 = normalize\(mix\(nW281, fN291, max\([^;]*;/, '').replace(/nW281 = normalize\(mix\(nW281, normalize\(vec3\([^;]*;/, '');
  fs = fs.replace('varying vec4 vLand291;', `varying vec4 vLand291;\nvarying vec4 vOut297;\nvarying vec4 vLk297;`)
    .replace('vec3 nW281 = vec3(0.0, 1.0, 0.0);', 'vec3 nW281 = vec3(0.0, 1.0, 0.0);' + DECL).replace('void main() {', FACE_H + PLANE342 + (SEAFIN334.on ? STONE334_GL : '') + SAND344_GL + (DRY351.on ? TURF351_GL : '') + '\nvoid main() {');
  if (HEAD348.on) {
    const at8 = 'if (p.x < 0.0 && p.x > -70.0) {';
    if (fs.includes(at8)) fs = fs.replace(at8, HEAD348_GL + at8); else console.warn('[head348] the ground program has changed: its edge is drawn as it was');
  }
  if (SOUTH361.on) {
    const at8 = 'if (p.x < 0.0 && p.x > -70.0) {', at9 = 'p.y > -32.0 && p.y < 108.0) {';
    if (fs.includes(at8) && fs.includes(at9)) fs = fs.replace(at9, 'p.y > -19.3 && p.y < 108.0) {').replace(at8, SOUTH361_GL + at8); else console.warn('[south361] the ground program has changed: its edge is drawn as it was');
  }
  if (WAY386.on) { const f8 = notGL386(fs); if (f8 === fs) console.warn('[way386] the sand program has changed: the turf ends where the sand does'); fs = f8; }
  const G = L7.grass, RK = L7.rock;
  fs = fs.replace('/*285A*/', `
  // LOOK297 the generated land's ground
  {
    float grs = vOut297.x, lit = vOut297.y, bch = vOut297.z, trl = vOut297.w;
    float rock = vLand291.x, des = vLand291.y, damp = vLand291.z, bed = vLand291.w;
    float stor = vLk297.x, wal = vLk297.y, moi = vLk297.z, opn = vLk297.w;
    vec3 N = normalize(vNw281), w = vWp281;
    float dip7 = 0.0; vec2 pw7 = vec2(0.5);${DRY351.on ? ' vec2 ln5 = vec2(0.0);' : ''}${BUG342.on ? ' float md342 = 0.0, bk342 = 1.0; vec3 bt342 = vec3(0.0);' : ''} // BUG342 (how far jointed, a block's shade, its lean)
    float px7 = length(fwidth(vWp281)); // (the true footprint: up a face the ground plan hardly changes)
    // LIP304 how level the drawn surface itself lies (the smooth normal leans over a wall's rim before the ground does)
    vec3 gx304 = dFdx(vWp281), gz304 = dFdy(vWp281), gn304 = cross(gx304, gz304);
    float lvl304 = smoothstep(0.62, 0.9, abs(gn304.y) / max(length(gn304), 1e-9));
    float far = length(vWp281 - cameraPosition);
    float n1 = n281(p * 0.083 + 3.0), n2 = n281(p * 0.31 + 1.7), n3 = n281(p * 1.7 + 5.0), nb = n281(p * 0.021 + 9.0);
    float jit = n1 * 0.4 + n2 * 0.35 + n3 * 0.25 - 0.5;
    float nearT = 1.0 - smoothstep(45.0, 140.0, far);
    // the photos (one per 4 / 2.5 / 1.9 m), each over its own mean; a broad turned copy breaks the repeat
    vec2 pr = vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8);
    vec3 tF = texture2D(uF297, p * 0.25).rgb / uMF297, tE = texture2D(uE297, pr * 0.4).rgb / uME297;
    vec3 tF2 = texture2D(uF297, pr * 0.067 + 0.31).rgb / uMF297;
    const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
    float lF = dot(tF, LW), lF2 = dot(tF2, LW), lE = dot(tE, LW);
    // bare earth under everything that is not sand
    vec3 c = ${v3(L7.earth)} * mix(vec3(1.0), tE, 0.9) * (0.8 + 0.4 * n1);
    c = mix(c, c * vec3(1.3, 1.2, 1.05), (1.0 - moi) * 0.6);
    float hgt = lE * 0.5;
    // the desert's sand where the land says so (its ripples, pan and lag come with it)
    float sK = smoothstep(0.36, 0.64, des + jit * 0.5);
    // beach
    float bK = smoothstep(0.34, 0.66, bch + jit * 0.5);
    vec3 bc = ${v3(L7.beach)} * (0.9 + 0.12 * n2 + 0.1 * (n281(p * 3.3) - 0.5) * nearT);
    bc = mix(bc, ${v3(L7.beach)} * vec3(0.8, 0.8, 0.84), 0.5 * smoothstep(0.5, 0.75, n281(p * vec2(0.09, 0.13) + 5.0)));
    bc *= mix(1.0, 0.86 + 0.14 * lE, nearT); // (the earth photo's grit in it)${SAND344_USE}
    // cobble: the river's and the shingle beach's (the photo's own stones), angular in the scree
    float stK = smoothstep(0.34, 0.6, bed * (1.0 - sK) + jit * 0.35);${RIPPLE358.on ? ' float stB = bed * (1.0 - sK) + jit * 0.35;' : ''}
    // (STONE303 two sizes of them in patches, grit and sand lying over and between: one even sheet read as a paved street)
    float n9 = n281(p * 0.17 + 13.0);
${SEAFIN334.on ? STONE334_USE : '    vec3 tS = mix(texture2D(uS297, p * 0.52).rgb, texture2D(uS297, pr * 1.03 + 0.37).rgb, smoothstep(0.4, 0.6, n9 * 0.65 + n2 * 0.35)) / uMS297;'} // SEAFIN334 (on: the stones' photo without its tiles, seafin334.js)
    float lS = dot(tS, LW), gS = smoothstep(0.5, 0.66, n1 * 0.3 + n281(p * 0.13 + 31.0) * 0.45 + n3 * 0.25 + 0.16 * (1.0 - lS)) * (1.0 - smoothstep(0.15, 0.4, des)) * (1.0 - smoothstep(0.25, 0.5, rock));
    vec3 scb = mix(${v3(L7.cobble)}, ${v3(L7.shingle)}, smoothstep(0.1, 0.35, bch)) * mix(vec3(lS), tS, 0.55);
    scb = mix(scb, rockTone297(w, moi) * mix(vec3(lS), tS, 0.2) * 1.05, smoothstep(0.3, 0.55, rock));
    scb *= (0.82 + 0.36 * n1) * mix(vec3(1.0), vec3(1.9, 1.4, 1.0), smoothstep(0.15, 0.5, des)); // (the desert's gravel: its own red-brown stone)
    scb = mix(scb, mix(${v3(L7.earth)} * 1.35, ${v3(L7.beach)} * 0.66, 1.0 - smoothstep(2.0, 7.0, w.y - (${SEA.toFixed(2)}))) * mix(vec3(lE), tE, 0.5) * (0.84 + 0.3 * n2), gS * 0.88);
${RIPPLE358.on ? `    // EDGE358 where two kinds of ground meet, the one that stands higher there shows: stones out of the earth, blades out of
    // the sand, sand in the gaps first - it was one photo fading into the other, an airbrush's edge
    float eg358 = (1.0 - smoothstep(14.0, 60.0, far)), n8 = n281(p * 5.1 + 2.0) - 0.5;
    stK = mix(stK, smoothstep(0.4, 0.54, stB + 0.34 * (clamp(lS, 0.3, 1.9) - 1.0) + 0.16 * n8), eg358);
` : ''}    c = mix(c, scb, stK); hgt = mix(hgt, lS * 1.3, stK);
    // mud by the water: dark, smooth
    float mK = smoothstep(0.3, 0.65, damp + jit * 0.5);
    vec3 mc = ${v3(L7.mud)} * mix(vec3(1.0), tE, 0.55) * (0.8 + 0.4 * n2);
    c = mix(c, mc, mK); hgt = mix(hgt, lE * 0.25, mK);
    // litter: brown leaves and needles, moss in patches
    float lK = smoothstep(0.3, 0.62, lit + jit * 0.5);
    vec3 lc = ${v3(L7.litter)} * mix(vec3(lE), tE, 0.6) * vec3(1.12, 0.98, 0.86);
    lc = mix(lc, ${v3(G.mid)} * 0.72 * tF, smoothstep(0.46, 0.66, n2 * 0.6 + n3 * 0.25 + moi * 0.2 - 0.04) * 0.8);
    c = mix(c, lc, lK); hgt = mix(hgt, 0.5 * lE + 0.4 * lF, lK);
    // grass: lush to straw by the moisture and slow patches; bare earth where it is thin
    float cov = smoothstep(0.3, 0.62, grs * (1.0 - 0.55 * lK) + jit * 0.62 - 0.25 * trl);
${RIPPLE358.on ? '    cov = mix(cov, smoothstep(0.36, 0.56, grs * (1.0 - 0.55 * lK) + jit * 0.62 - 0.25 * trl + 0.3 * (clamp(lF, 0.3, 1.8) - 1.0) - 0.2 * stK * (clamp(lS, 0.3, 1.9) - 0.9) + 0.14 * n8), eg358); // EDGE358\n' : ''}    float dryK = clamp(1.0 - moi + (nb - 0.5) * 0.9 + (n1 - 0.5) * 0.5, 0.0, 1.0);
    vec3 gc = mix(${v3(G.lush)}, ${v3(G.mid)}, smoothstep(0.1, 0.45, dryK));
    gc = mix(gc, ${v3(G.dry)}, smoothstep(0.42, 0.92, dryK) * 0.85);
    gc = mix(gc, ${v3(G.dark)}, 0.45 * smoothstep(0.58, 0.78, n281(p * 0.05 + 21.0)) * moi);
    gc *= mix(vec3(1.0), mix(vec3(lF), tF, 0.6), 0.85) * (0.62 + 0.38 * lF2) * (0.84 + 0.32 * n2);
    c = mix(c, gc, cov); hgt = mix(hgt, lF, cov);
    // level rock: the weathered pavement - the rock photo laid flat, earth and short grass in its hollows
    float stp = 1.0 - N.y;
    float lip340 = ${BUG340L ? '0.14 * (1.0 - max(sK, bK))' : '0.0'}; // BUG340 (the face from a steeper slope off the sand)
    float wK = smoothstep(0.2 + lip340, 0.36 + lip340, stp + (n3 - 0.5) * 0.12 + (n2 - 0.5) * 0.08) ; // (a steep face is rock whatever lies round it) (BUG340 lip340)
${FACE356.on ? '    wK = max(wK, smoothstep(0.45, 0.9, vF354.w)); // FACE356 (a ledge on a face is the face\'s rock)\n' : ''}    vec3 rT = rockTone297(w, moi);
    float rK = max(smoothstep(0.3, 0.6, rock * (1.0 - 0.4 * stK) + jit * 0.5), wK);
    if (rK > 0.004) {
${DRY351.on ? `      // DRY351 level rock: a worn slab's photo at two scales, joints between its blocks (soil in the open ones), each
      // block its own shade and lean; short dry turf where turf351 says (the near grass stands in the same places)
      vec3 g5 = texture2D(uG351, pr * 0.41 + 0.2 * vec2(n1, n2)).rgb / uMG351, g6 = texture2D(uG351, p * 0.12 + 0.5).rgb / uMG351;
      float l5 = dot(g5, LW), l6 = dot(g6, LW), tf5 = turf351(p, moi, bed, N.y);
      vec3 rg5 = mix(vec3(dot(rT, LW)), rT, 0.5) * 1.1;
      vec3 rc = rg5 * mix(vec3(l5), g5, 0.4) * (0.5 + 0.5 * l6) * (0.84 + 0.32 * n1);
      vec2 q5 = vec2(p.x * 0.9 + p.y * 0.436, p.y * 0.9 - p.x * 0.436) + 1.3 * (vec2(n281(p * 0.33 + 4.0), n281(p * 0.33 + 17.0)) - 0.5) + 0.18 * (vec2(n281(p * 2.3 + 1.0), n281(p * 2.3 + 8.0)) - 0.5);
      vec4 s5 = slab351(q5);
      // (a joint is a dark line a finger wide, open here and there, gone in places; none on a slope: it would be drawn out)
      float op5 = smoothstep(0.52, 0.78, n281(p * 0.5 + 23.0)), jw5 = mix(0.004, 0.036, op5), jk5 = (1.0 - smoothstep(jw5, jw5 + max(0.012, px7 * 1.2), s5.x + (n281(p * 9.0) - 0.5) * 0.05 * op5)) * clamp(0.05 / px7, 0.0, 1.0) * smoothstep(0.26, 0.44, n281(p * 0.83 + 51.0)) * smoothstep(0.8, 0.93, N.y);
      rc *= 0.82 + 0.36 * s5.y;
      float nf5 = 1.0 - smoothstep(5.0, 15.0, far); if (nf5 > 0.01) rc *= mix(1.0, 0.5 + 0.5 * dot(texture2D(uG351, p * 1.63 + 0.2).rgb / uMG351, LW), nf5); // (its grain, under his feet)
      rc *= 1.0 + 0.16 * (1.0 - smoothstep(0.05, 0.22, s5.x)) * clamp(0.14 / px7, 0.0, 1.0); // (the blocks' worn rims)
      // lichen: pale rosettes, a few rusty ones
      float li5 = smoothstep(0.6, 0.74, n3 * 0.55 + n2 * 0.3 + n281(p * 5.3) * 0.15);
      rc = mix(rc, rg5 * vec3(1.45, 1.45, 1.36), 0.4 * li5 * nearT); rc = mix(rc, rg5 * vec3(1.5, 1.0, 0.5), 0.45 * smoothstep(0.7, 0.8, n281(p * 3.1 + 40.0)) * smoothstep(0.5, 0.7, n2) * nearT);
      rc = mix(rc, ${v3(L7.earth)} * mix(0.3, 0.6, op5) * tE, jk5 * 0.85);
      float ho5 = tf5 + (n3 - 0.5) * 0.45 + (1.0 - l5) * 0.2 + jk5 * 0.16 * op5, hol = smoothstep(0.36, 0.6, ho5) * (1.0 - wK);
      vec3 hc = mix(${v3(G.mid)}, ${v3(G.dry)}, clamp(0.3 + 1.1 * (0.55 - moi) + (n2 - 0.5) * 0.6, 0.0, 0.92)) * mix(vec3(lF), tF, 0.6) * (0.7 + 0.3 * lF2) * (0.82 + 0.32 * n1);
      hc = mix(${v3(L7.earth)} * 1.25 * tE, hc, smoothstep(0.46, 0.86, ho5)); // (bare earth round its edge)
      hol *= smoothstep(1.3, 3.4, w.y - (${SEA.toFixed(2)}) + 1.2 * (n2 - 0.5));
      rc = mix(rc, hc, hol * 0.95);
      float rh = mix(l5 * 1.3, 0.6 * lF, hol);
      ln5 = (s5.zw - 0.5) * 0.2 * (1.0 - hol) * (1.0 - wK) * rK * (1.0 - smoothstep(0.3, 1.2, px7));
` : `      vec3 tp = texture2D(uR297, pr * vec2(0.11, 0.22) + 0.2 * vec2(n1, n2)).rgb / uMR297, tp2 = texture2D(uR297, p * vec2(0.031, 0.06) + 0.5).rgb / uMR297;
      float lp = dot(tp, LW), lp2 = dot(tp2, LW);
      vec3 rc = rT * mix(vec3(1.0), tE, 0.55) * mix(1.0, lp, 0.45) * (0.6 + 0.4 * lp2) * (0.86 + 0.3 * n1);
      // lichen, then earth and dry grass lying in the low places
      rc = mix(rc, rT * vec3(1.2, 1.2, 1.1), 0.35 * smoothstep(0.6, 0.78, n3 * 0.6 + n2 * 0.4));
      float hol = smoothstep(0.46, 0.62, n1 * 0.45 + n2 * 0.4 + n3 * 0.15 + (1.0 - lp) * 0.12 + moi * 0.16 - 0.04) * (1.0 - wK);
      vec3 hc = mix(${v3(L7.earth)} * 1.15 * tE, ${v3(G.mid)} * tF, smoothstep(0.35, 0.6, n3 * 0.5 + moi * 0.5));
      hc = mix(hc, ${v3(G.dry)} * 0.8 * tF, 0.5 * (1.0 - moi));
      hol *= smoothstep(1.3, 3.4, w.y - (${SEA.toFixed(2)}) + 1.2 * (n2 - 0.5)); // (nothing grows on the shelves the sea washes)
      rc = mix(rc, hc, hol * 0.9);
      float rh = mix(lp * 1.3, 0.6 * lF, hol);
`}      if (wK > 0.004) {
        // the face: the photo upright at two scales, warped a little by slow noise
        vec2 pw = abs(N.xz); pw *= pw; pw *= pw;${DRY351.on ? `
        // DRY351 never a plane the drawn facet runs along (at a corner the photo lay there in long streaks): where the smooth
        // normal leaves none, the facet's own picks
        { vec2 f5 = abs(gn304.xz) / max(length(gn304.xz), 1e-9); pw *= smoothstep(0.1, 0.4, f5); f5 *= f5; f5 *= f5; f5 += 1e-5; f5 /= f5.x + f5.y; float q5p = pw.x + pw.y; pw = mix(f5, pw / max(q5p, 1e-4), smoothstep(0.02, 0.2, q5p)); }` : ' pw /= max(pw.x + pw.y, 1e-4);'}
${FACE356.on ? `        // FACE356 the relief turns small pieces this way and that: the photo lies by the face as a whole
        { vec2 pb = abs(vB354), ff = abs(gn304.xz) / max(length(gn304.xz), 1e-9); pb *= pb; pb *= pb; pb = pb * smoothstep(0.06, 0.3, ff) + 0.02 * ff * ff * ff * ff; pw = mix(pw, pb / max(pb.x + pb.y, 1e-5), clamp(vF354.w * 1.6, 0.0, 1.0)); }
` : ''}        float dip = 1.6 * (n281(p * 0.027) - 0.5) + 0.5 * (n281(p * 0.11 + 4.0) - 0.5);
        vec3 wd2 = vec3(w.x, w.y + dip, w.z);
        vec3 fa = rk297(wd2, pw, 0.135, vec2(0.11, 0.07) + 0.09 * vec2(n1, 0.0)) / uMR297, fb = rk297(wd2, pw, 0.037, vec2(0.53, 0.21)) / uMR297;
        // (LIP304 laid from above where the rim is level: the upright photo drew out into long streaks there)
        fa = mix(fa, texture2D(uR297, pr * vec2(0.13, 0.19) + 0.2 * vec2(n1, n2)).rgb / uMR297, lvl304); fb = mix(fb, texture2D(uR297, p * vec2(0.031, 0.06) + 0.5).rgb / uMR297, lvl304);${NEAR342} // BUG342${DRY351.on ? `
        // DRY351 near by the worn slab's grain on the face as well (the bedded photo alone read as combed straw)
        float nr5 = (1.0 - smoothstep(16.0, 48.0, far)) * (1.0 - lvl304);
        if (nr5 > 0.004) { vec3 ga5 = (texture2D(uG351, w.zy * 0.47 + 0.1).rgb * pw.x + texture2D(uG351, w.xy * 0.47 + 0.4).rgb * pw.y) / uMG351; fa = mix(fa, (0.5 + 0.5 * fa) * mix(vec3(dot(ga5, LW)), ga5, 0.4), nr5 * 0.85); }` : ''}
        float la = dot(fa, LW), lb = dot(fb, LW), y = w.y + dip;
        // beds: hard and soft units 1.5 - 4 m thick, thin ones between; ochre and pale ones
        float b1 = n281(vec2(y * 0.42, 3.7)), b2 = n281(vec2(y * 1.9, 9.1)), bUp = n281(vec2((y + 0.2) * 0.42, 3.7)), bu2 = n281(vec2((y + 0.14) * 1.9, 9.1));
        float hd = smoothstep(0.44, 0.54, b1), hu = smoothstep(0.44, 0.54, bUp);
${FACE356.on ? '        hd = mix(hd, vF354.y, 0.85 * vF354.w); hu = mix(hu, hd, 0.85 * vF354.w); // FACE356 (the hard beds\' colour on the beds that stand out)\n' : ''}        float finePx = 1.0 - smoothstep(0.12, 0.6, px7);
        vec3 fc = rT * mix(vec3(la), fa, 0.75) * (0.42 + 0.58 * lb) * mix(0.8, 1.14, hd) * (0.86 + 0.28 * b2);
        fc = mix(fc, fc * ${v3(RK.ochre)}, 0.45 * smoothstep(0.6, 0.78, n281(vec2(y * 0.23, 1.3)) * 0.7 + 0.3 * n281(p * 0.13 + 7.0)));
        // the ledges: shade under a hard bed, light on its top
        float led = clamp((hu - hd) * 0.6 + (bu2 - b2) * 0.7 * finePx, -0.35, 0.45);${FACE356.on ? ' led *= 1.0 - 0.6 * vF354.w;' : ''}
        fc *= 1.0 - led * 0.75;
        // joints: blocks 2 - 5 m wide, each a shade of its own; dark cracks between, some wide
        vec2 qj = p * 0.27 + 0.9 * vec2(n281(p * 0.1 + 3.0), n281(p * 0.1 + 8.0)) + 0.16 * vec2(b1, b2);
        vec2 jc = floor(qj), jf = fract(qj);
        float jr = h281(jc + 11.7), jd = min(min(jf.x, 1.0 - jf.x), min(jf.y, 1.0 - jf.y)) / 0.27, jw = 0.012;
        float jl = (1.0 - smoothstep(jw, jw + px7 * 1.5, jd)) * clamp(0.05 / px7, 0.0, 1.0) * smoothstep(0.35, 0.55, n281(p * 0.4 + y * 0.35));
        fc *= (1.0 - 0.3 * jl${FACE356.on ? ' * (1.0 - 0.8 * vF354.w)' : ''}) * (0.88 + 0.24 * jr);
        // seeps down from the rim, moss on the moist ledges; a dark cap, an earthy foot
        float sp = smoothstep(0.52, 0.76, n281(p * 0.9 + 1.7) * 0.65 + n281(p * 0.23 + 6.0) * 0.35);
        fc *= 1.0 - 0.4 * sp * (0.35 + 0.65 * stor);
        fc = mix(fc, ${v3(L7.moss)} * (0.6 + 0.8 * la), smoothstep(0.3, 0.9, moi) * smoothstep(0.5, 0.8, n3 * 0.4 + n2 * 0.4 + 0.5 * max(-led, 0.0)) * 0.6);
        float cpL = 0.84 + 0.14 * (n2 - 0.5);
        fc *= mix(1.0, ${f3(RK.cap + 0.1)}, wal * smoothstep(cpL - 0.03, cpL + 0.03, stor));
        fc = mix(fc, c * 0.9, wal * 0.5 * (1.0 - smoothstep(0.0, 0.16, stor + (n3 - 0.5) * 0.14)));
${FACE356.on ? '        fc *= 1.0 - (0.2 + 0.3 * vF354.x) * vF354.x; // FACE356 the shade in the joints and under the ledges\n' : ''}        rc = mix(rc, fc${BUG342.on ? ' * bk342' : ''}, wK); dip7 = dip; pw7 = pw; // BUG342 (bk342)
      }
      c = mix(c, rc, rK); hgt = mix(hgt, rh, rK);
    }
    // trails: trodden earth, a little sunk, pebbles on it
    float tK = smoothstep(0.24, 0.6, trl + jit * 0.35) * (1.0 - wK);
    c = mix(c, ${v3(L7.trail)} * mix(vec3(lE), tE, 0.7) * (0.88 + 0.24 * n2), tK * 0.92); hgt = mix(hgt, lE * 0.5, tK);
    // sand over all that: the beach, the desert
${RIPPLE358.on ? `    { // EDGE358 (hgt: how high what lies there stands; a broken outline, not the lattice's round blots)
      float lo8 = jit * 0.62 + 0.3 * (n281(p * 0.87 + 41.0) - 0.5) + 0.2 * n8 + 0.12 * (n281(p * 17.0) - 0.5), up8 = 0.3 * (clamp(hgt, 0.15, 1.9) - 0.6);
      sK = mix(smoothstep(0.36, 0.64, des + lo8 * 0.8), smoothstep(0.43, 0.55, des + lo8 * 0.8 - up8), eg358);
      bK = mix(smoothstep(0.34, 0.66, bch + lo8 * 0.8), smoothstep(0.43, 0.56, bch + lo8 * 0.8 - up8), eg358);
    }
` : ''}${SOUTH361.on ? '    if (bch > 0.999 && des > 0.001) sK = smoothstep(0.06, 0.94, des + jit * 0.3); // SOUTH361 (the bay: beach and desert sand at once - the one turns into the other by degrees, no outline between two sands)\n' : ''}    bK *= 1.0 - wK; sK *= 1.0 - wK;
    c = mix(c, bc, bK); hgt *= 1.0 - bK;
    // (rock and cobble come up through the beach's edge)
    // (LOOK300 the desert's sand grows paler away from it: under the sea's plain daylight its own colour was orange)
    vec3 cs = mix(col, ${v3(L7.beach)} * (dot(col, LW) / ${(0.2126 * L7.beach[0] + 0.7152 * L7.beach[1] + 0.0722 * L7.beach[2]).toFixed(4)}) * vec3(1.04, 1.0, 0.92), 0.62 * ${WAY386.on ? '(w.x > 51.0 && w.x < 62.0 && w.z > 100.0 && w.z < 160.0 ? 0.0 : ' : ''}${offDesert(L7.desertX[0] - 20, L7.desertX[1] + 40)}${WAY386.on ? ')' : ''}); // (WAY386 between the gorge's tops and the desert the sand is the desert's)
    c = mix(c, cs, sK); hgt *= 1.0 - sK;
    own297 = 1.0 - sK; face297 = wK;
    // shade in the hollows and at a wall's foot
    c *= mix(1.0, opn, 0.8);
    // the waterline: wet and dark just over the sea, the bed dimmer and greener with depth
    bool sea9 = w.x < 0.0${SOUTH361.on ? ' || (w.x < ' + (EDGE362.on ? '704.0' : '200.0') + ' && w.z < -150.0)' : ''}; // SOUTH361 (the beach behind the camp, and the bay in the desert's corner; EDGE362 the beach along the desert's south side: west of x 200 its wet line lay at mean water whatever the tide)
    float dSea = w.y - (sea9 ? uTide329.x : ${SEA.toFixed(2)}), dWet = sea9 ? w.y - uTide329.y : dSea; // (SEA329 the tide's water, and how high the sand is still wet)
    float wl = 1.0 - smoothstep(0.02, 0.6, dWet + 0.22 * (n2 - 0.5));
    c *= 1.0 - (sea9 ? 0.46 : 0.38) * wl;
    if (sea9) film329 = (1.0 - smoothstep(0.1, 0.36, dSea + 0.14 * (n2 - 0.5))) * smoothstep(-0.3, 0.0, dSea) * max(sK, bK); // (water still lying on it)
    c = mix(c, c * vec3(0.42, 0.62, 0.6), smoothstep(0.0, 4.0, -dSea));
    col = c;
    rough297 = mix(0.93, sea9 ? 0.34 : 0.5, max(mK * 0.8, wl * (1.0 - smoothstep(0.0, 0.3, -dSea))) * own297);
    // the relief for the light: a face's own - the photo's light and dark, the beds, flutes (m); none on the ground (the
    // photos carry their own light)
    nB297 = N;${DRY351.on ? ' if (ln5.x != 0.0) nB297 = normalize(N + vec3(ln5.x, 0.0, ln5.y));' : ''}
    if (wK > 0.004) {
      float e7 = max(0.16, px7), fn7 = 1.0 - smoothstep(0.12, 0.6, px7), o7 = 0.09 * n1;
      vec3 T7 = normalize(vec3(-N.z, 0.0, N.x) + vec3(1e-4, 0.0, 0.0)), B7 = cross(N, T7);
      float h0 = fh297(w, pw7, dip7, o7, fn7);
      vec3 g7 = ((fh297(w + T7 * e7, pw7, dip7, o7, fn7) - h0) * T7 + (fh297(w + B7 * e7, pw7, dip7, o7, fn7) - h0) * B7) / e7 * wK * rK * (1.0 - smoothstep(0.25, 1.2, px7))${FACE356.on ? ' * (1.0 - 0.45 * vF354.w)' : ''};
      g7 *= 0.5 / max(0.5, length(g7));
      nB297 = normalize(N - g7${BUG342.on ? ' * (1.0 - 0.7 * md342) + bt342 * wK' : ''}); // BUG342 (each block leans its own way, the soft folds under it calmer)
    }${SAND344_END}
  }
  /*285A*/`)
    .replace('/*>285B*/', 'nW281 = normalize(mix(nW281, nB297, own297));\n  /*>285B*/')
    .replace('#include <aomap_fragment>', SAND344_LIGHT + SUN357_GL + 'reflectedLight.indirectDiffuse *= 1.0 + ' + f3(L7.bounce) + ' * sun357 * face297;\nif (film329 > 0.003) { float f9 = (0.03 + 0.97 * pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 4.2)) * film329 * 0.8; reflectedLight.directDiffuse *= 1.0 - f9; reflectedLight.indirectDiffuse *= 1.0 - f9; reflectedLight.indirectSpecular += uFilm329 * f9; }\n#include <aomap_fragment>')
    .replace('roughnessFactor = mix(roughnessFactor, 0.82, vSand281.x);', 'roughnessFactor = mix(roughnessFactor, 0.82, vSand281.x);\nif (rough297 > 0.0) roughnessFactor = rough297;');
  sh.vertexShader = vs; sh.fragmentShader = fs;
  return true;
}
export function footTone297(W10, mo, x, out) {
  const s = (c) => W10[c] / 255, G = L7.grass, P = [L7.earth, L7.grass.mid, L7.litter, L7.beach, L7.trail, [0.42, 0.3, 0.18], L7.cobble];
  const gr = s(4), w = [0.15, gr, s(5), s(6) * 1.2, s(7), s(9) * 1.2, s(3) * (1 - s(9)) + s(1) * 0.6];
  let t = 0; out[0] = out[1] = out[2] = 0;
  for (let i = 0; i < w.length; i++) { const c = i === 1 && mo < 0.5 ? G.dry : P[i]; t += w[i]; for (let k = 0; k < 3; k++) out[k] += w[i] * c[k]; }
  for (let k = 0; k < 3; k++) out[k] /= t;
  out[3] = sstep(0.3, 0.85, mo) * (1 - 0.75 * clamp(s(6) + s(9), 0, 1));
  return out;
}
let FLATN = null;
export function stoneMaterial297(src, U, stack) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: src.map, normalMap: src.normalMap || (FLATN || (FLATN = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1), FLATN.needsUpdate = true, FLATN)), roughness: 0.92, metalness: 0 });
  m.name = (src.name || 'Stone') + ' look297';
  const uk = { value: new THREE.Vector4(stack ? 1 : 0, 0, 0, 0) }, mm = { value: new THREE.Vector3(...meanOf(src.map.image)) };
  m.onBeforeCompile = (sh) => {
    for (const k of ['uR297', 'uMR297']) sh.uniforms[k] = U[k];
    sh.uniforms.uK7 = uk; sh.uniforms.uMm7 = mm;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aG297;\nvarying vec4 vG7;\nvarying vec3 vW7;\nvarying vec3 vN7;\nvarying float vH7;')
      .replace('#include <project_vertex>', `{
  mat4 mm7 = modelMatrix;
  #ifdef USE_INSTANCING
    mm7 = modelMatrix * instanceMatrix;
  #endif
  vec4 w7 = mm7 * vec4(transformed, 1.0);
  vW7 = w7.xyz; vG7 = aG297; vH7 = w7.y - mm7[3].y;
  // (through the inverse scale: the stacks are drawn out upward)
  vec3 s7 = vec3(dot(mm7[0].xyz, mm7[0].xyz), dot(mm7[1].xyz, mm7[1].xyz), dot(mm7[2].xyz, mm7[2].xyz));
  vN7 = normalize(mat3(mm7) * (objectNormal / max(s7, vec3(1e-6))));
}
#include <project_vertex>`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uR297; uniform vec3 uMR297; uniform vec4 uK7; uniform vec3 uMm7;
varying vec4 vG7; varying vec3 vW7; varying vec3 vN7; varying float vH7;
vec3 nB7 = vec3(0.0); float rg7 = 0.92;
float h297(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n297(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h297(i), h297(i + vec2(1.0, 0.0)), u.x), mix(h297(i + vec2(0.0, 1.0)), h297(i + vec2(1.0, 1.0)), u.x), u.y); }
${ROCK_GL}${STACK347.on ? STACK347_DECL : ''}`)
      .replace('#include <map_fragment>', `
{
  const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
  vec3 w = vW7, N = normalize(vN7), t0 = texture2D(map, vMapUv).rgb, t = t0 / uMm7;
  float px = length(fwidth(w)), lt = dot(t, LW), stk = uK7.x, moi = vG7.w;${STACK347.on ? STACK347_N : ''}
  // the model's own light and dark as its relief (its black hollows eased), its green left out
  float lm = mix(0.26 + 0.74 * clamp(lt, 0.0, 2.1), 1.0, stk * 0.45); // (a stack keeps some of its own hollows and flutes)
  float mossT = smoothstep(0.38, 0.66, 1.0 - t0.b / max(t0.g, 0.004)) * (1.0 - stk); // (moss: little blue in it; the grey stone has nearly as much as green)
  vec2 pw = abs(N.xz); pw *= pw; pw *= pw; pw /= max(pw.x + pw.y, 1e-4);
  float up = smoothstep(0.45, 0.85, N.y), n1 = n297(w.xz * 0.21 + w.y * 0.07), n2 = n297(w.xz * 1.3 + w.y * 0.9), n3 = n297(w.xz * 4.7 - w.y * 3.1);
  float s = mix(0.36, 0.11, stk);
  vec3 ra = mix(rk297(w, pw, s, vec2(0.2, 0.1)), texture2D(uR297, w.xz * vec2(s, s * 2.0)).rgb, up) / uMR297;
  float la = dot(ra, LW), lb = 1.0;
  if (stk > 0.5) lb = dot(rk297(w, pw, 0.031, vec2(0.7, 0.4)) / uMR297, LW);
  float dry = ${offDesert(L7.desertX[0], L7.desertX[1])};
${DRY351.on ? '  vec3 rt5 = rockTone297(w, moi * 0.6 + 0.2); rt5 = mix(rt5, vec3(dot(rt5, LW)) * 1.06, 0.45 * (1.0 - stk) * dry); // DRY351 (as weathered as the ground they lie on)\n' : ''}  vec3 rc = ${DRY351.on ? 'rt5' : 'rockTone297(w, moi * 0.6 + 0.2)'} * mix(0.86, 0.8, stk) * mix(vec3(1.0), mix(vec3(la), ra, 0.6), mix(0.4, 1.0, stk)) * (0.5 + 0.5 * lb) * lm * (0.85 + 0.3 * n1);
  // lichen; moss where the place is moist: on the tops and where the model has its own
  rc = mix(rc, rc * 1.35 + 0.02, 0.4 * smoothstep(0.62, 0.8, n2 * 0.6 + n3 * 0.4) * dry);
  float ms = clamp(moi * (0.75 * mossT + 1.1 * up * smoothstep(0.38, 0.62, n2 * 0.55 + n1 * 0.45)), 0.0, 1.0);
  rc = mix(rc, ${v3(L7.moss)} * (0.55 + 0.75 * lt) * (0.8 + 0.5 * n3), ms * 0.9);
  // (out of the wet its moss is withered: brown cushions, not rags of stone)
  rc = mix(rc, vec3(0.092, 0.078, 0.036) * (0.5 + 0.8 * lt), mossT * (1.0 - ms) * 0.85);
${STACK347.on ? STACK347_COL.replaceAll('SEA347', '(' + SEA.toFixed(2) + ')') : ''}
  // (the stacks: wet and dark over the water, weed at the line, birds' white and grass on the top)
  float sea = w.y - (${SEA.toFixed(2)});
  float wet = stk * (1.0 - smoothstep(0.3, 1.8, sea + (n2 - 0.5) * 1.2));
  rc = mix(rc, rc * vec3(0.5, 0.52, 0.48), wet);
  rc = mix(rc, vec3(0.06, 0.066, 0.02), stk * 0.7 * (1.0 - smoothstep(0.0, 0.7, sea + (n3 - 0.5) * 0.6)));
  rc = mix(rc, ${v3(L7.grass.mid)} * (0.7 + 0.6 * n3), stk * smoothstep(0.3, 0.7, N.y) * smoothstep(2.5, 5.5, sea) * smoothstep(0.3, 0.5, n1 * 0.5 + n2 * 0.5) * 0.9);
  // the foot: the ground's own colour drifted on to it, a shade under its belly
  float ft = (1.0 - stk) * (1.0 - smoothstep(0.05, 0.42, vH7 + (n2 - 0.5) * 0.34 + (n3 - 0.5) * 0.12));
  rc = mix(rc, vG7.rgb * (0.8 + 0.4 * n3), ft * 0.8);
  rc *= 1.0 - 0.3 * (1.0 - stk) * (1.0 - smoothstep(0.0, 0.5, vH7)) * smoothstep(0.25, -0.35, N.y);
  diffuseColor.rgb *= rc;
  rg7 = mix(0.92, 0.45, wet);
  nB7 = N;
  if (stk > 0.5) {${STACK347.on ? STACK347_NOR : `
    float e7 = max(0.08, px), l7 = dot(uMR297, LW);
    vec3 T7 = normalize(vec3(-N.z, 0.0, N.x) + vec3(1e-4, 0.0, 0.0)), B7 = cross(N, T7), wt = w + T7 * e7, wb = w + B7 * e7;
    float h0 = rh297(w, pw, s, vec2(0.2, 0.1)) / l7 * 0.16 + 0.35 * n1 + 0.12 * n2;
    float ht = rh297(wt, pw, s, vec2(0.2, 0.1)) / l7 * 0.16 + 0.35 * n297(wt.xz * 0.21 + wt.y * 0.07) + 0.12 * n297(wt.xz * 1.3 + wt.y * 0.9);
    float hb = rh297(wb, pw, s, vec2(0.2, 0.1)) / l7 * 0.16 + 0.35 * n297(wb.xz * 0.21 + wb.y * 0.07) + 0.12 * n297(wb.xz * 1.3 + wb.y * 0.9);
    vec3 g7 = ((ht - h0) * T7 + (hb - h0) * B7) / e7 * (1.0 - smoothstep(0.25, 1.2, px));
    nB7 = normalize(N - g7 * 0.9 / max(0.9, length(g7)));`}
  }
}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (STACK347.on ? STACK347_MIX : 'if (uK7.x > 0.5) normal = normalize((viewMatrix * vec4(nB7, 0.0)).xyz);'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rg7;')
      .replace('#include <aomap_fragment>', (STACK347.on ? STACK347_FILL : '') + SUN357_GL + 'reflectedLight.indirectDiffuse *= 1.0 + ' + f3(L7.bounce * 0.6) + ' * sun357 * (1.0 - smoothstep(0.3, 0.8, normalize(vN7).y));\n#include <aomap_fragment>');
  };
  m.customProgramCacheKey = () => 'stone297-1' + (STACK347.on ? '-347' : '') + (DRY351.on ? '-351' : '');
  return m;
}
export function tufts297(o) {
  const T = L7.tuft, a = layer297(o, T, false), b = layer297(o, { ...T, ...T.clump }, true), c = MEADOW313.on ? layer297(o, { ...T, ...T.clump, ...MEADOW313.stand }, true, true) : null, all = [a, b, c].filter(Boolean);
  if (!all.length) return null;
  return { meshes: all.flatMap((l) => l.meshes), frame: (camera) => { for (const l of all) l.frame(camera); }, clear: () => { for (const l of all) l.clear(); }, get stat() { return all.map((l) => l.stat); } };
}
function layer297({ scene, share, heightAt, low, own = (x) => x > OUT297.x0 + 1, live = null }, T, clump, stand = false) {
  let src = null;
  const skipG = new Set(), fine = T.kind === 'tuft', big = clump && !fine;
  const find = () => scene.traverse((o) => { if (src || !o.isInstancedMesh || skipG.has(o.geometry) || !o.material || Array.isArray(o.material) || !o.instanceColor) return; const D = o.material.userData; if (D.nearGrass && !!D.nearClump === big && D.ngFade && !!D.ngFade.fadeIn === clump && D.ngFade.out[1] === T.out) src = o; });
  find(); if (src && T.kind === 'tussock') { skipG.add(src.geometry); const first = src; src = null; find(); src = src || first; }
  if (!src) return null;
  let close = null;
  if (clump && MEADOW313.on) scene.traverse((o) => { if (close || !o.isInstancedMesh || o.geometry !== src.geometry || !o.instanceColor) return; const D = o.material.userData; if (D.nearGrass && !!D.nearClump === big && D.ngFade && !D.ngFade.fadeIn && D.ngFade.out[0] - D.ngFade.w === src.material.userData.ngFade.fadeIn[0]) close = o; });
  const handOver = close ? [src.material.userData.ngFade.fadeIn[0] - T.cell * 1.5, close.material.userData.ngFade.out[1] + T.cell] : null;
  const R = Math.min(T.r, src.material.userData.ngFade.out[1] + 1), cap = low ? T.cap >> 1 : T.cap, per = low ? T.per * 0.5 : T.per;
  const lv = big ? [src.geometry] : grassLevels253(src.geometry) || [src.geometry], geos = clump ? [lv[Math.min(1, lv.length - 1)]] : [lv[0], lv[Math.min(1, lv.length - 1)], lv[lv.length - 1]];
  if (close) geos.push(src.geometry);
  const meshes = geos.map((g, i) => {
    const m = new THREE.InstancedMesh(g, close && i === 1 ? close.material : src.material, cap);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.name = 'look297-' + (stand ? 'stand' : clump ? 'clump' : 'tuft') + i;
    return m;
  });
  const cells = new Map(), S = T.cell, rng = (s) => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), sh = [0, 0, 0, 0], nv = new THREE.Vector3(), up4 = new THREE.Vector3(0, 1, 0), t4 = new THREE.Quaternion();
  const stat = { cells: 0, tufts: 0, made: 0, lists: 0, worst: 0 };
  const key = (i, j) => (i + 4096) * 8192 + j + 4096;
  function make(i, j) {
    const r = rng((((i + 1000) * 73856093) ^ ((j + 1000) * 19349663) ^ (stand ? 313 : clump ? 298 : 297)) >>> 0), M = [], C = [], n = Math.round(per * S * S);
    for (let k = 0; k < n; k++) {
      const x = (i + r()) * S, z = (j + r()) * S, a = r(), b = r(), c = r(), d = r(), e = r();
      if (!own(x, z)) continue;
      share(x, z, sh);
      const cl = 0.5 + 0.3 * Math.sin(x * 0.61 + Math.sin(z * 0.37) * 1.9) * Math.sin(z * 0.53 + Math.sin(x * 0.29) * 1.7) + 0.2 * Math.sin(x * 1.9 + z * 1.3) * Math.sin(z * 2.1 - x * 0.7);
      const sd = stand ? sstep(T.from, T.full, patch313(x, z)) * sstep(T.damp, T.damp + 0.25, sh[1]) : 0;
      if (a > sh[0] * (stand ? sd * (0.55 + 0.45 * cl) : clump ? sstep(0.45, 0.75, cl) * clamp(sh[1] * 1.3, 0.2, 1) : clamp(cl * 1.5, 0.12, 1))) continue;
      const g = heightAt(x, z), sc = T.scale[0] + b * (T.scale[1] - T.scale[0]), mo = clamp(sh[1] + (cl - 0.5) * 0.4, 0, 1);
      t4.setFromUnitVectors(up4, nv.set(sh[2], Math.sqrt(Math.max(0.01, 1 - sh[2] * sh[2] - sh[3] * sh[3])), sh[3]));
      m4.compose(p4.set(x - sh[2] * T.sink * sc, g - T.sink * sc, z - sh[3] * T.sink * sc), q4.setFromEuler(e4.set((c - 0.5) * 0.2, d * 6.283, (e - 0.5) * 0.2, 'YXZ')).premultiply(t4), s4.set(sc, sc * (T.h[0] + e * (T.h[1] - T.h[0])) * (0.7 + 0.45 * mo) * (0.65 + 0.5 * clamp(cl, 0, 1)), sc));
      for (let q = 0; q < 16; q++) M.push(m4.elements[q]);
      const t = sstep(0.75, 0.2, mo);
      const v = (clump ? 0.8 : 1.0) + 0.3 * e; C.push(v * (0.95 + 0.5 * t), v * (1.0 + 0.04 * t), v * (0.84 - 0.2 * t));
    }
    stat.made++;
    return { M: new Float32Array(M), C: new Float32Array(C), n: C.length / 3, x: (i + 0.5) * S, z: (j + 0.5) * S };
  }
  let lx = 1e9, lz = 1e9, lyaw = 9, todo = false;
  function list(fx, fz, dx, dz) {
    const n = meshes.map(() => 0), I = Math.floor(fx / S), J = Math.floor(fz / S), K = Math.ceil(R / S), t0 = performance.now(), ch = Math.cos(T.half);
    todo = false;
    for (let ring = 0; ring <= K; ring++) for (let j = -ring; j <= ring; j++) for (let i = -ring; i <= ring; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
      const cx = (I + i + 0.5) * S - fx, cz = (J + j + 0.5) * S - fz, d = Math.hypot(cx, cz);
      if (d > R + S * 0.7) continue;
      const k = key(I + i, J + j);
      let c = cells.get(k);
      if (!c) { if (performance.now() - t0 > T.ms) { todo = true; continue; } c = make(I + i, J + j); cells.set(k, c); }
      if (!c.n || (d > 7 && cx * dx + cz * dz < d * ch - 3)) continue;
      if (clump && !close && d < 8) continue;
      const put = (l) => {
        const mesh = meshes[l], m = Math.min(c.n, cap - n[l]);
        if (m <= 0) return;
        mesh.instanceMatrix.array.set(m === c.n ? c.M : c.M.subarray(0, m * 16), n[l] * 16); mesh.instanceColor.array.set(m === c.n ? c.C : c.C.subarray(0, m * 3), n[l] * 3);
        n[l] += m;
      };
      if (!close) put(clump ? 0 : d < 7 ? 0 : d < 14 ? 1 : 2); else { if (d > handOver[0]) put(0); if (d < handOver[1]) put(1); }
    }
    meshes.forEach((mesh, l) => {
      mesh.count = n[l]; mesh.visible = n[l] > 0;
      for (const at of [mesh.instanceMatrix, mesh.instanceColor]) { at.clearUpdateRanges(); at.addUpdateRange(0, n[l] * at.itemSize); at.needsUpdate = true; }
    });
    if (cells.size > 1800) for (const [k, c] of cells) { if (Math.hypot(c.x - fx, c.z - fz) > R * 2.5) cells.delete(k); }
    stat.cells = cells.size; stat.tufts = n.reduce((p, q) => p + q, 0); stat.lists++;
    const ms = performance.now() - t0; if (ms > stat.worst) stat.worst = ms;
  }
  const dir = new THREE.Vector3();
  function frame(camera) {
    if (!camera) return;
    const x = camera.position.x, z = camera.position.z;
    if (live ? !live(x, z, camera.position.y) : !(x > OUT297.x0 - R)) { for (const m of meshes) m.visible = false; lx = 1e9; return; }
    camera.getWorldDirection(dir);
    const yaw = Math.atan2(dir.x, dir.z), l = Math.hypot(dir.x, dir.z) || 1;
    let dy = Math.abs(yaw - lyaw); if (dy > Math.PI) dy = Math.abs(2 * Math.PI - dy);
    if (!todo && Math.hypot(x - lx, z - lz) < T.moved && dy < T.yaw) return;
    lx = x; lz = z; lyaw = yaw;
    list(x, z, dir.x / l, dir.z / l);
  }
  return { meshes, frame, stat, clear: () => { cells.clear(); lx = 1e9; } };
}
export function heap297(x, z, grade) {
  const s = (f, a, b) => 0.5 + 0.5 * Math.sin(x * f + a + 1.7 * Math.sin(z * f * 0.73 + b)) * Math.sin(z * f * 0.91 + b + 1.3 * Math.sin(x * f * 0.61 + a));
  const c = 0.62 * s(0.083, 1.1, 4.2) + 0.38 * s(0.21, 2.7, 0.6) + clamp(grade, 0, 0.6) * 0.28, h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453, r = h - Math.floor(h);
  if (r > sstep(0.3, 0.72, c) * 0.94 + 0.06) return 0;
  return Math.min(1.5, 0.42 + 0.95 * sstep(0.35, 0.85, c) * (0.45 + 0.75 * r * r) + 0.22 * ((r * 7.13) % 1));
}
export function bluff297(spans, topAt, low) {
  const T = L7.bluff, K = T.rows, pos = [], nrm = [], idx = [], stor = [];
  const h1 = (i, s) => { const q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
  const n1 = (x, s) => { const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return h1(i, s) * (1 - w) + h1(i + 1, s) * w; };
  let base = 0;
  spans.forEach(([a, b, nm, flip], si) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(2, Math.ceil(len / T.step)), P = new Float32Array((m + 1) * K * 3), sd = si * 7.3;
    for (let k = 0; k <= m; k++) {
      const s = len * k / m, x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m, end = sstep(0, 12, Math.min(s, len - s));
      const big = sstep(0.25, 0.8, n1(s / 31, sd + 1)), mid = n1(s / 9.5, sd + 2), fine = n1(s / 3.1, sd + 3), slot = sstep(0.12, 0.0, Math.abs(n1(s / 17, sd + 4) - 0.5));
      const but = clamp(0.5 * big + 0.38 * mid + 0.12 * fine - 0.45 * slot, 0, 1);
      const rise = sstep(0.3, 0.75, n1(s / 63, sd + 6)), top = topAt(x, z) + end * T.crest * (0.5 * rise + (0.1 + 0.55 * sstep(0.55, 0.8, n1(s / 23, sd + 7))) * sstep(0.35, 0.8, but) + 0.12 * mid * fine + 0.06 * n1(s / 1.9, sd + 5));
      for (let r = 0; r < K; r++) {
        const v = r / (K - 1), y = top + (low - top) * v, d = top - y;
        const bed = 0.55 * sstep(0.35, 0.65, n1(y * 0.21 + 40 + 0.4 * big, 9.1)), o = end * (T.out * (0.12 + 0.88 * sstep(0, 0.55, v)) * but + 0.05 * Math.min(d, 24) + bed * Math.min(1, d * 0.5)), q = (k * K + r) * 3;
        P[q] = x + nm[0] * o; P[q + 1] = y; P[q + 2] = z + nm[1] * o;
      }
    }
    const at = (k, r) => (clamp(k, 0, m) * K + clamp(r, 0, K - 1)) * 3;
    for (let k = 0; k <= m; k++) for (let r = 0; r < K; r++) {
      const p = at(k, r), l = at(k - 1, r), w = at(k + 1, r), t = at(k, r - 1), f = at(k, r + 1);
      const ax = P[w] - P[l], ay = P[w + 1] - P[l + 1], az = P[w + 2] - P[l + 2], bx = P[f] - P[t], by = P[f + 1] - P[t + 1], bz = P[f + 2] - P[t + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
      const g = (x * nm[0] + z * nm[1] < 0 ? -1 : 1) / (Math.hypot(x, y, z) || 1);
      x *= g; y *= g; z *= g;
      pos.push(P[p], P[p + 1], P[p + 2]); nrm.push(x, y, z); stor.push(1 - r / (K - 1));
      if (k && r) { const A = base + (k - 1) * K + r - 1, B = A + 1, C = A + K, D = C + 1; if (flip) idx.push(A, C, B, B, C, D); else idx.push(A, B, C, B, D, C); }
    }
    base += (m + 1) * K;
  });
  const n = base, f4 = (fn) => { const o = new Float32Array(n * 4); for (let i = 0; i < n; i++) fn(o, i * 4, i); return new THREE.BufferAttribute(o, 4); };
  const g = new THREE.BufferGeometry(), sa = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { sa[i * 3 + 1] = 1; sa[i * 3 + 2] = 1; }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  g.setAttribute('aSand', new THREE.BufferAttribute(sa, 3));
  g.setAttribute('aLand291', f4((o, q) => { o[q] = 1; })); g.setAttribute('aOut297', f4(() => {})); g.setAttribute('aLk297', f4((o, q, i) => { o[q] = stor[i]; o[q + 1] = 1; o[q + 2] = 0.12; o[q + 3] = 1; }));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
export function pins297(L, H, nx, nz) {
  const out = [], ps = L._plan && L._plan.ps, B = L.bounds, st = L.step, C = 12;
  if (ps === undefined || ps === null) return out;
  for (let cj = 0; cj < (B.z1 - B.z0) / C; cj++) for (let ci = 0; ci < (B.x1 - B.x0) / C; ci++) {
    if (!(rnd(ps, 81, ci, cj) < 0.3)) continue;
    const x = B.x0 + (ci + 0.3 + 0.4 * rnd(ps, 82, ci, cj)) * C, z = B.z0 + (cj + 0.3 + 0.4 * rnd(ps, 83, ci, cj)) * C, top = SEA + 2.2 + 3.4 * rnd(ps, 85, ci, cj);
    const R = 1.8 + 1.8 * rnd(ps, 84, ci, cj), nodes = [];
    let sx = 0, sz = 0, far = 0;
    for (let j = Math.max(3, Math.ceil((z - R - B.z0) / st)); j <= Math.min(nz - 4, Math.floor((z + R - B.z0) / st)); j++) for (let i = Math.max(3, Math.ceil((x - R - B.x0) / st)); i <= Math.min(nx - 4, Math.floor((x + R - B.x0) / st)); i++) if (Math.abs(H[j * nx + i] - top) < 1e-3) { nodes.push(j * nx + i); sx += i; sz += j; }
    if (nodes.length < 2) continue;
    const mx = B.x0 + sx / nodes.length * st, mz = B.z0 + sz / nodes.length * st;
    for (const o of nodes) far = Math.max(far, Math.hypot(B.x0 + (o % nx) * st - mx, B.z0 + Math.floor(o / nx) * st - mz));
    out.push({ x: mx, z: mz, r: clamp(far + 0.4, 1.3, R), top, k: rnd(ps, 89, ci, cj), nodes });
  }
  return out;
}
export function blunt297(H, nx, nz, st, sea, slope = 0.9, passes = 5) {
  const up = slope * st, hit = new Set();
  let list = null;
  for (let p = 0; p < passes; p++) {
    const out = [];
    const look = (o) => {
      const h = H[o];
      if (!(h > sea + 0.3)) return;
      let a = -1e9, b = -1e9, c = -1e9, d = -1e9;
      for (let j = -nx; j <= nx; j += nx) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const v = H[o + j + i]; if (v > a) { d = c; c = b; b = a; a = v; } else if (v > b) { d = c; c = b; b = v; } else if (v > c) { d = c; c = v; } else if (v > d) d = v; }
      if (h > d + up) out.push(o, d + up);
    };
    if (!list) { for (let j = 1; j < nz - 1; j++) for (let i = 4; i < nx - 1; i++) look(j * nx + i); }
    else for (const o of list) look(o);
    if (!out.length) break;
    const next = new Set();
    for (let k = 0; k < out.length; k += 2) {
      const o = out[k], i = o % nx, j = (o - i) / nx;
      H[o] = out[k + 1]; hit.add(o);
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (i + a >= 4 && i + a < nx - 1 && j + b >= 1 && j + b < nz - 1) next.add(o + b * nx + a);
    }
    list = next;
  }
  return hit.size;
}
