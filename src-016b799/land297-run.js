import { createOuter297, OUTER297 as GEN297, SEA, MAT, WADE } from './outer297.js';
import { views301 } from './views301.js';
import { ISLE303, isles303, isleAt303 } from './isle303.js';
import { hedge362 } from './coast361.js';
const Q297 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const off297 = (k) => !!(Q297 && Q297.get(k) === '0');
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = Number.isFinite;
const SAVE_KEY297 = 'togenomori.save';
export const OUT297 = {
  on: !['outer297', 'desert291', 'desert287', 'desert285', 'desert283', 'wide281', 'free218'].some(off297),
  name: '外域',
  ridge: 700,
  x0: GEN297.bounds.x0,
  bounds: GEN297.bounds, seam: GEN297.seam, sea: SEA, step: GEN297.step,
  gates: [{ id: 'pass', z: 20, half: 8, soft: 26 }, { id: 'wadi', z: -379, half: 12, soft: 16 }],
  wadiZ: -383,
  clim: [694, 760],
  far: 760,
  margin: 8.5,
  horse: 0.6, walk: 0.95,
  ride: { up: 1.25, down: 1.4, base: 1.4, on: false },
  thorn: { gap: 1.5, r: 1.0 },
  seed: 0, attempt: null, fixed: false, rev: 0,
  n: { made: 0, sync: 0, turned: 0, reef: 0 },
};
let SAVED = null;
let BOOTED = false;
const draw297 = () => {
  try { if (typeof crypto !== 'undefined' && crypto.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0] >>> 0; } catch {   }
  return (Math.random() * 4294967296) >>> 0;
};
export function cleanOuter297(o) {
  if (!o || typeof o !== 'object') return null;
  const seed = Number(o.seed), attempt = Number(o.attempt);
  if (!fin(seed) || seed < 0 || seed > 4294967295) return null;
  return { seed: Math.floor(seed) >>> 0, attempt: fin(attempt) && attempt >= 0 && attempt < 64 ? Math.floor(attempt) : 0 };
}
function boot297() {
  if (BOOTED) return;
  BOOTED = true;
  let peek = null;
  try { if (typeof localStorage !== 'undefined') { const raw = localStorage.getItem(SAVE_KEY297); if (raw) peek = cleanOuter297(JSON.parse(raw).outer297); } } catch { peek = null; }
  SAVED = peek;
  const qs = Q297 ? Q297.get('seed') : null;
  if (qs != null && qs !== '' && fin(Number(qs))) { OUT297.seed = Math.floor(Math.abs(Number(qs))) >>> 0; OUT297.attempt = null; OUT297.fixed = true; return; }
  if (peek) { OUT297.seed = peek.seed; OUT297.attempt = peek.attempt; return; }
  OUT297.seed = Q297 ? draw297() : 1; OUT297.attempt = null;
}
export function outerSet297(seed, attempt = null) {
  BOOTED = true;
  OUT297.seed = seed >>> 0; OUT297.attempt = attempt; OUT297.fixed = true;
  drop297();
  return OUT297.seed;
}
export function outerSave297() {
  if (!OUT297.on) return SAVED;
  boot297();
  if (OUT297.fixed) return SAVED;
  if (LAND) SAVED = { seed: LAND.seed, attempt: LAND.attempt };
  else if (!SAVED) SAVED = { seed: OUT297.seed, attempt: OUT297.attempt == null ? 0 : OUT297.attempt };
  return SAVED;
}
export function outerLoad297(s) {
  const c = cleanOuter297(s);
  boot297();
  if (c) SAVED = c;
  if (!OUT297.on || OUT297.fixed || !c) return false;
  if (c.seed === OUT297.seed && (OUT297.attempt == null || c.attempt === OUT297.attempt)) return false;
  OUT297.seed = c.seed; OUT297.attempt = c.attempt;
  drop297();
  return true;
}
export function outerReset297() {
  boot297();
  SAVED = null;
  if (!OUT297.on || OUT297.fixed) return false;
  OUT297.seed = draw297(); OUT297.attempt = null;
  drop297();
  return true;
}
const HOST = { seam: null };
let LAND = null;
const ST = { H: null, mat: null, bio: null, fac: null, ready: null, nx: 0, nz: 0, cx: 0, cz: 0, N: GEN297.chunkN, left: 0, queue: null };
function drop297() { LAND = null; ST.H = null; OUT297.rev++; }
export function outerHost297(h) { if (h && h.seam && h.seam !== HOST.seam) { HOST.seam = h.seam; if (LAND) drop297(); } }
export function outerLand297() {
  if (!OUT297.on) return null;
  if (LAND) return LAND;
  boot297();
  const gates = GEN297.gates.map((g) => (g.id === 'wadi' ? { ...g, z: OUT297.wadiZ } : g));
  const opts = { cache: 1400, gates };
  if (HOST.seam) opts.seamHeight = HOST.seam;
  if (OUT297.attempt != null) opts.attempt = OUT297.attempt;
  LAND = createOuter297(OUT297.seed, opts);
  OUT297.attempt = LAND.attempt;
  OUT297.n.made++;
  const L = LAND;
  isles303(L, SEA);
  views301(L, SEA);
  ST.nx = L.nodesX; ST.nz = L.nodesZ; ST.cx = L.chunksX; ST.cz = L.chunksZ; ST.N = L.chunkNodes - 1;
  ST.H = new Float32Array(ST.nx * ST.nz);
  ST.mat = new Uint8Array(ST.nx * ST.nz); ST.bio = new Uint8Array(ST.nx * ST.nz); ST.fac = new Uint8Array(ST.nx * ST.nz);
  ST.ready = new Uint8Array(ST.cx * ST.cz); ST.left = ST.cx * ST.cz; ST.queue = null;
  return L;
}
export const outerStore297 = () => { outerLand297(); return ST; };
function fill297(ci, cj, need) {
  const L = LAND, N = ST.N, k = cj * ST.cx + ci, have = ST.ready[k];
  if (have >= need) return;
  if (have < 1) {
    const c = need >= 2 ? null : L.chunk(ci, cj, 0);
    let h = c ? c.h : null, info = null;
    if (!h) { info = L.chunkInfo(ci, cj); h = L.chunk(ci, cj, 0).h; }
    for (let b = 0; b <= N; b++) { const o = (cj * N + b) * ST.nx + ci * N; for (let a = 0; a <= N; a++) ST.H[o + a] = h[b * (N + 1) + a]; }
    if (info) copyInfo(ci, cj, info);
    ST.ready[k] = info ? 2 : 1;
    if (info) ST.left--;
    return;
  }
  copyInfo(ci, cj, L.chunkInfo(ci, cj));
  ST.ready[k] = 2; ST.left--;
}
function copyInfo(ci, cj, info) {
  const N = ST.N;
  for (let b = 0; b <= N; b++) {
    const o = (cj * N + b) * ST.nx + ci * N, s = b * (N + 1);
    for (let a = 0; a <= N; a++) { ST.mat[o + a] = info.mat[s + a]; ST.bio[o + a] = info.biome[s + a]; ST.fac[o + a] = info.facies[s + a]; }
  }
}
export function outerBuild297(ms = Infinity, fx = NaN, fz = NaN) {
  const L = outerLand297();
  if (!L || !ST.left) return 0;
  if (!ST.queue) {
    const B = L.bounds, S = L.chunkSize, x = fin(fx) ? fx : B.x0, z = fin(fz) ? fz : (OUT297.seam.z0 + OUT297.seam.z1) / 2;
    ST.queue = [];
    for (let cj = 0; cj < ST.cz; cj++) for (let ci = 0; ci < ST.cx; ci++) ST.queue.push([Math.hypot(B.x0 + (ci + 0.5) * S - x, B.z0 + (cj + 0.5) * S - z), ci, cj]);
    ST.queue.sort((a, b) => b[0] - a[0]);
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  while (ST.queue.length) {
    const q = ST.queue.pop();
    fill297(q[1], q[2], 2);
    if (ms !== Infinity && performance.now() - t0 >= ms) break;
  }
  return ST.left;
}
export function outerH297(x, z) {
  const L = LAND || outerLand297();
  if (!L) return 0;
  const B = L.bounds, st = OUT297.step, fi = (x - B.x0) / st, fj = (z - B.z0) / st;
  let i = Math.floor(fi), j = Math.floor(fj);
  if (!(i >= 0 && j >= 0 && i < ST.nx - 1 && j < ST.nz - 1)) {
    const v = L.heightDirect(x, z);
    return fin(v) ? v : SEA - 6;
  }
  const N = ST.N, ci = Math.min(ST.cx - 1, (i / N) | 0), cj = Math.min(ST.cz - 1, (j / N) | 0);
  if (!ST.ready[cj * ST.cx + ci]) { OUT297.n.sync++; fill297(ci, cj, 1); }
  const H = ST.H, o = j * ST.nx + i, u = fi - i, v = fj - j, a = H[o], d = H[o + ST.nx + 1];
  return u >= v ? a + u * (H[o + 1] - a) + v * (d - H[o + 1]) : a + u * (d - H[o + ST.nx]) + v * (H[o + ST.nx] - a);
}
export function outerNode297(i, j) {
  const N = ST.N, ci = Math.min(ST.cx - 1, (i / N) | 0), cj = Math.min(ST.cz - 1, (j / N) | 0);
  if (!ST.ready[cj * ST.cx + ci]) fill297(ci, cj, 1);
  return ST.H[j * ST.nx + i];
}
export function outerMat297(x, z) {
  const L = LAND || outerLand297();
  if (!L) return -1;
  const B = L.bounds, st = OUT297.step, i = Math.round((x - B.x0) / st), j = Math.round((z - B.z0) / st);
  if (!(i >= 0 && j >= 0 && i < ST.nx && j < ST.nz)) return -1;
  const N = ST.N, ci = Math.min(ST.cx - 1, (i / N) | 0), cj = Math.min(ST.cz - 1, (j / N) | 0);
  if (ST.ready[cj * ST.cx + ci] < 2) fill297(ci, cj, 2);
  return ST.mat[j * ST.nx + i];
}
export const W297 = { depth: 0, y: NaN, kind: 0 };
const KIND297 = { sea: 1, river: 2, pond: 3 };
export function outerWater297(x, z) {
  const L = LAND || outerLand297();
  W297.depth = 0; W297.y = NaN; W297.kind = 0;
  if (!L || !(x > OUT297.x0) || !fin(x + z)) return W297;
  const B = L.bounds;
  if (x >= B.x1 || z <= B.z0 || z >= B.z1) { const g = outerH297(x, z); if (g < SEA) { W297.depth = SEA - g; W297.y = SEA; W297.kind = 1; } return W297; }
  const w = L.waterInfo(x, z);
  if (!w) {
    for (const s of L.stacks) if ((x - s.x) * (x - s.x) + (z - s.z) * (z - s.z) < (s.r + 2) * (s.r + 2)) { const g = outerH297(x, z); if (g < SEA) { W297.depth = SEA - g; W297.y = SEA; W297.kind = 1; } break; }
    return W297;
  }
  const d = w.y - outerH297(x, z);
  if (d > 0) { W297.depth = d; W297.y = w.y; W297.kind = KIND297[w.kind] || 1; }
  return W297;
}
export const outerDepth297 = (x, z) => outerWater297(x, z).depth;
export function gateK297(z) {
  if (!OUT297.on) return 1;
  let k = 1;
  for (let i = 0; i < OUT297.gates.length; i++) { const g = OUT297.gates[i]; k = Math.min(k, sstep(g.half, g.half + g.soft, Math.abs(z - g.z))); }
  return k;
}
export function outerK297(x) {
  if (!OUT297.on || !(x > OUT297.clim[0])) return 0;
  return sstep(OUT297.clim[0], OUT297.clim[1], x);
}
export const outerRule297 = (x) => OUT297.on && x > OUT297.ridge;
export function outerDry297(x, z) {
  if (!OUT297.on || !(x > OUT297.x0 + 16)) return true;
  const m = outerMat297(x, z);
  return m === MAT.gravel || m === MAT.hardpan || m === MAT.dune;
}
function edge297(x, z) {
  const B = OUT297.bounds, S = OUT297.seam, M = OUT297.margin;
  if (x <= OUT297.x0) return Math.min(z - (S.z0 - M), S.z1 + 0.5 + M - z);
  let m = Math.min(B.x1 - x, z - B.z0, B.z1 - z);
  if (z < S.z0 || z > S.z1 + 0.5) m = Math.min(m, x - OUT297.x0);
  return m;
}
export function outerBlocked297(ax, az, bx, bz, ha, hb, d, grade, tol, swim = true, hFn = null) {
  if (!OUT297.on) return false;
  const mb = edge297(bx, bz);
  if (mb < OUT297.margin && mb < edge297(ax, az) - 1e-9) { OUT297.n.turned++; return true; }
  let wb = 0;
  if (bx > OUT297.x0) {
    wb = outerWater297(bx, bz).depth;
    if (!swim && wb > 0.78 && wb > outerWater297(ax, az).depth) return true;
    outerWater297(bx, bz);
    if (wb > 0.6 && W297.kind === 1) {
      const L = LAND, B = L.bounds;
      if (bx < B.x1 && bz > B.z0 && bz < B.z1 && L.seaZone(bx, bz) >= 3 && !isleAt303(L.isles303, bx, bz, ISLE303.swim)) {
        const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
        if (!(L.seaZone(ax, az) >= 3) || Math.hypot(bx - cx, bz - cz) > Math.hypot(ax - cx, az - cz)) { OUT297.n.reef++; return true; }
      }
    }
    if (wb > WADE && outerWater297(ax, az).depth > 0.3) return false;
  }
  if (!(hb - ha > grade * d + tol)) return false;
  const R = OUT297.ride;
  if (R.on && hFn && d > 1e-5) {
    const hc = hFn(ax + (bx - ax) / d * R.base, az + (bz - az) / d * R.base);
    if (hc - ha <= R.up * R.base) return false;
  }
  return true;
}
export const rideSlope297 = (ha, hb) => (hb < ha ? OUT297.ride.down : OUT297.ride.up);
export function outerBounds297(out, x, z) {
  const B = OUT297.bounds, S = OUT297.seam;
  out.maxX = B.x1 - 1.5;
  if (x > OUT297.x0) { out.minZ = B.z0 + 1.5; out.maxZ = S.z1 + 0.5; } else if (x > OUT297.ridge) { out.minZ = S.z0; out.maxZ = S.z1; }
  return out;
}
export function outerOpen297(x, z, pad = 0) {
  if (!OUT297.on || !fin(x + z)) return false;
  const S = OUT297.seam, B = OUT297.bounds;
  if (x <= OUT297.x0) return z >= S.z0 - 1.5 - pad && z <= S.z1 + 1.5 + pad;
  if (x > B.x1 - 2 || z < B.z0 + 2 || z > S.z1 + 0.5 + pad) return false;
  if (edge297(x, z) < OUT297.margin - pad) return false;
  return !(outerWater297(x, z).depth > 0.3);
}
export const THORN375 = { on: !off297('thorn375'), dry: [745, 790], tone: [0.78, 1.1], reach: [28, 640], phone: [16, 150] };
export const thornDry375 = (x) => (THORN375.on ? 1 - sstep(THORN375.dry[0], THORN375.dry[1], x) : 0);
const q377 = Q297 ? Q297.get('far377') : null, n377 = q377 === null || q377 === '' ? NaN : Number(q377);
export const FAR377 = { on: n377 !== 0, from: n377 >= 20 ? [n377, n377] : [110, 170], keep: 0.18, cell: 0.3 };
export const farFrom377 = (low, phone = 0) => (phone > 0 ? phone : FAR377.on ? FAR377.from[low ? 0 : 1] : Infinity);
export function outerThorn297() {
  const L = outerLand297(), out = [];
  if (!L) return out;
  const S = OUT297.seam, M = OUT297.margin, st = 1.5;
  const wet = (x, z) => { const w = outerWater297(x, z); return w.kind === 1 && w.depth > 0.5; };
  const zn = S.z1 + 0.6;
  let x = OUT297.x0 + 1;
  while (x < OUT297.bounds.x1 - 20 && !wet(x, zn)) x += st;
  out.push([[OUT297.ridge - 2, zn], [x, zn]]);
  const zs = S.z0 - 0.6, xs = OUT297.x0 + M;
  out.push([[OUT297.ridge - 2, zs], [xs, zs]]);
  let z = zs;
  while (z > OUT297.bounds.z0 + 20 && !wet(xs, z)) z -= st;
  out.push([[xs, zs], [xs, z]]);
  { const h = hedge362(); if (h) out.push(h); }
  return out;
}
export function bodyTop297(parts, cx, cz, r, pct = 0.92, inner = 0.85, up = 0.45) {
  const hs = [], R2 = r * r * inner * inner;
  for (const p of parts || []) {
    const m = p.m, P = p.pos, N = p.nrm;
    for (let i = 0; i < p.count; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      const wx = m[0] * x + m[4] * y + m[8] * z + m[12] - cx, wz = m[2] * x + m[6] * y + m[10] * z + m[14] - cz;
      if (!(wx * wx + wz * wz <= R2)) continue;
      if (N) {
        const ax = m[0] * N[i * 3] + m[4] * N[i * 3 + 1] + m[8] * N[i * 3 + 2], ay = m[1] * N[i * 3] + m[5] * N[i * 3 + 1] + m[9] * N[i * 3 + 2], az = m[2] * N[i * 3] + m[6] * N[i * 3 + 1] + m[10] * N[i * 3 + 2];
        if (!(ay > up * Math.hypot(ax, ay, az))) continue;
      }
      const wy = m[1] * x + m[5] * y + m[9] * z + m[13];
      if (fin(wy)) hs.push(wy);
    }
  }
  if (hs.length < 6) return NaN;
  hs.sort((a, b) => a - b);
  return hs[Math.min(hs.length - 1, Math.floor(hs.length * pct))];
}
export function aimSlot297(c, s, i = 0) {
  c.tree295 = (s && s.t5) || undefined;
  if (c.tree295) c.tree295.col = c;
  if (s) {
    c.x = s.x; c.z = s.z; c.r = s.r; c.low = !!s.low; c.thin = !!c.tree295;
    const t = fin(s.top) ? s.top : NaN;
    c.top = t; c.top238 = t; c.rock = !!s.rock && fin(t); c.climb240 = fin(t);
  } else {
    c.x = 1e7 + i * 10; c.z = 1e7; c.r = 0.01; c.low = true;
    c.top = NaN; c.top238 = NaN; c.rock = false; c.climb240 = false;
  }
  c.in294 = undefined;
  return c;
}
export const RIDGES302 = [];
export function ridgeTop302(x, z) {
  let y = -1e9;
  for (const R of RIDGES302) {
    const dx = x - R.x, dz = z - R.z, u = dx * R.c - dz * R.s, v = dx * R.s + dz * R.c;
    if (Math.abs(v) > R.r || Math.abs(u) > R.half * 1.4) continue;
    const k = Math.max(-1, Math.min(1, u / R.half)), t = k < 0 ? R.tops[1] + (R.tops[0] - R.tops[1]) * -k : R.tops[1] + (R.tops[2] - R.tops[1]) * k;
    const y1 = t + 0.1 - 0.45 * R.r * (1 - Math.sqrt(1 - (v / R.r) ** 2));
    if (y1 > y) y = y1;
  }
  return y;
}
export function readout297() {
  return { on: OUT297.on, seed: OUT297.seed, attempt: OUT297.attempt, fixed: OUT297.fixed, rev: OUT297.rev, left: ST.left, n: { ...OUT297.n } };
}
