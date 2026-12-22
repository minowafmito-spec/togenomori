const Q = typeof location !== 'undefined' ? location.search : '';
import { PHONE362 } from './phone362.js';
import { LOAD381 } from './load381.js';
const fin = Number.isFinite;
const OFF = (/[?&]perf253off=([\w,]+)/.exec(Q) || [0, ''])[1].split(',');
const ALL = !/[?&]perf253=0\b/.test(Q);
const sw = (k) => ALL && !OFF.includes(k);
export const PERF253 = {
  on: ALL,
  grass: sw('grass'), crown: sw('crown'), shadow: sw('shadow'), cull: sw('cull'), fold: sw('fold'), cpu: sw('cpu'), batch: sw('batch'),
  warm: ALL && !/[?&]perf254=0\b/.test(Q),
  low: false,
  GRASS: {
    d: [12, 26, 42], dLow: [8, 18, 30], hyst: 1.5,
    keep: [0.34, 0.2, 0.1],
    near: [12, 26], nearLow: [8, 18],
  },
  CROWN: {
    d: 45, dLow: 30, bush: 28, bushLow: 18, hyst: 3, keep: 0.5,
  },
  SHADOW: {
    far: 5, near: 3, bush: 4, lowK: 1,
    min: 600,
  },
  CULL: {
    margin: 1.5, slack: 0.035, move: 0.6, turn: 0.03,
    far: { fern: 58, under: 62, wood: 62 }, farLow: { fern: 42, under: 46, wood: 46 }, jitter: 8, hyst: 3,
    reach: 70, below: 12,
  },
  CPU: {
    watch: 150, every: 6, check: 900,
  },
  BATCH: {
    min: 3, rescan: 900, scans: 8,
    skip: /Bark|Snag/,
    farShare: 0.6,
  },
};
if (PHONE362.on) { Object.assign(PERF253.GRASS, PHONE362.grass); Object.assign(PERF253.CROWN, PHONE362.crown); Object.assign(PERF253.SHADOW, PHONE362.shadow); PERF253.CULL.farLow = PHONE362.farLow; }
if (PHONE362.on && LOAD381.bark) PERF253.BATCH.skip = /(?!)/;
export function ownMatrix253(src) {
  if (typeof src !== 'string' || !src) return true;
  const s = src.replace(/[ \t]+/g, ' ');
  if (/modelMatrix ?\* ?instanceMatrix/.test(s)) return false;
  const t = s.replace(/mat3\( modelMatrix \)/g, '').replace(/normalMatrix \* (transformedNormal|objectNormal)\b/g, '');
  return /modelMatrix ?\[|modelMatrix ?\* ?vec4 ?\((?! )|mat3 ?\(modelMatrix|modelViewMatrix ?\* ?vec4 ?\((?! )|normalMatrix ?\*/.test(t);
}
export function batchKey253(o) {
  if (!o) return null;
  const k = [o.geo, o.mat, o.cast ? 1 : 0, o.receive ? 1 : 0, o.order | 0, o.depth | 0, o.dist | 0, o.layers | 0, o.pass | 0];
  for (const v of k) if (!fin(v)) return null;
  return k.join('|');
}
export function level253(dist, cur, D, h = 0) {
  const n = D.length, hh = fin(h) && h > 0 ? h : 0;
  if (!fin(dist)) return cur >= 0 && cur <= n ? cur : n;
  let l = cur;
  if (!(l >= 0 && l <= n)) { l = 0; while (l < n && dist >= D[l]) l++; return l; }
  while (l < n && dist > D[l] + hh) l++;
  while (l > 0 && dist < D[l - 1] - hh) l--;
  return l;
}
export function inView253(P, x, y, z, r) {
  for (let q = 0; q < 24; q += 4) if (P[q] * x + P[q + 1] * y + P[q + 2] * z + P[q + 3] < -r) return false;
  return true;
}
export function shadowInView253(P, x, y, z, r, sx, sy, sz, y0) {
  if (!(sy > 0.05) || !fin(y0)) return true;
  const len = Math.min(160, Math.max(0, y + r - y0) / sy);
  const n = Math.min(16, Math.max(1, Math.ceil(len / Math.max(0.5, r))));
  const d = len / n, rr = Math.sqrt(r * r + d * d * 0.25);
  for (let i = 0; i <= n; i++) if (inView253(P, x - sx * d * i, y - sy * d * i, z - sz * d * i, rr)) return true;
  return false;
}
export function hash253(x, z) {
  const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  const f = v - Math.floor(v);
  return fin(f) ? f : 0;
}
export function looked253(x, y, z, fx, fy, fz, L, move, turn) {
  const d = Math.hypot(x - L[0], y - L[1], z - L[2]);
  if (!fin(d) || d >= move) return true;
  const c = fx * L[3] + fy * L[4] + fz * L[5];
  return !fin(c) || c < Math.cos(turn);
}
export function thin253(position, index, opt) {
  const nv = position.length / 3, nt = (index ? index.length : nv) / 3;
  const keep = opt && fin(opt.keep) ? opt.keep : 0.34, mode = (opt && opt.mode) || 'xz', pick = (opt && opt.pick) || 'area';
  const maxWiden = opt && fin(opt.maxWiden) ? opt.maxWiden : 3;
  if (!(nt >= 4) || !(keep > 0 && keep < 1) || nt !== Math.floor(nt)) return null;
  for (let i = 0; i < position.length; i++) if (!fin(position[i])) return null;
  const par = new Int32Array(nv);
  for (let i = 0; i < nv; i++) par[i] = i;
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const at = new Map();
  for (let i = 0; i < nv && !(opt && opt.each && !index); i++) {
    const k = Math.round(position[i * 3] * 2e4) + ',' + Math.round(position[i * 3 + 1] * 2e4) + ',' + Math.round(position[i * 3 + 2] * 2e4);
    const j = at.get(k);
    if (j === undefined) at.set(k, i); else par[find(i)] = find(j);
  }
  const vi = (t, k) => (index ? index[t * 3 + k] : t * 3 + k);
  const each = !!(opt && opt.each) && !index;
  if (each) for (let i = 0; i < nv; i++) par[i] = i - (i % 3);
  else for (let t = 0; t < nt; t++) { const a = find(vi(t, 0)); par[find(vi(t, 1))] = a; par[find(vi(t, 2))] = a; }
  const idOf = new Map(), pieces = [];
  const triPiece = new Int32Array(nt);
  let total = 0;
  for (let t = 0; t < nt; t++) {
    const r = find(vi(t, 0));
    let id = idOf.get(r);
    if (id === undefined) { id = pieces.length; idOf.set(r, id); pieces.push({ tris: 0, area: 0, cx: 0, cy: 0, cz: 0, first: t }); }
    triPiece[t] = id;
    const a = vi(t, 0) * 3, b = vi(t, 1) * 3, c = vi(t, 2) * 3;
    const ux = position[b] - position[a], uy = position[b + 1] - position[a + 1], uz = position[b + 2] - position[a + 2];
    const wx = position[c] - position[a], wy = position[c + 1] - position[a + 1], wz = position[c + 2] - position[a + 2];
    const ar = 0.5 * Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx);
    const P = pieces[id];
    P.tris++; P.area += ar;
    P.cx += ar * (position[a] + position[b] + position[c]) / 3; P.cy += ar * (position[a + 1] + position[b + 1] + position[c + 1]) / 3; P.cz += ar * (position[a + 2] + position[b + 2] + position[c + 2]) / 3;
    total += ar;
  }
  if (!(total > 0) || pieces.length < 2) return null;
  for (const P of pieces) { if (P.area > 0) { P.cx /= P.area; P.cy /= P.area; P.cz /= P.area; } }
  const target = Math.max(1, Math.round(nt * keep));
  const on = new Uint8Array(pieces.length);
  let kt = 0, ka = 0;
  if (pick === 'area') {
    const order = pieces.map((P, i) => i).sort((a, b) => pieces[b].area - pieces[a].area || a - b);
    for (const i of order) { const P = pieces[i]; if (!(P.area > 0) || kt + P.tris > target) continue; on[i] = 1; kt += P.tris; ka += P.area; }
  } else {
    let seen = 0;
    for (let i = 0; i < pieces.length; i++) {
      const P = pieces[i];
      seen += P.tris;
      if (P.area > 0 && kt + P.tris <= seen * keep + 0.5) { on[i] = 1; kt += P.tris; ka += P.area; }
    }
  }
  if (!kt || !(ka > 0)) return null;
  const widen = Math.min(maxWiden, total / ka), s3 = mode === 'xyz' ? Math.sqrt(widen) : widen;
  const verts = [], out = [], scale = [], oi = index ? [] : null, map = index ? new Map() : null;
  for (let t = 0; t < nt; t++) {
    const id = triPiece[t];
    if (!on[id]) continue;
    const P = pieces[id];
    for (let k = 0; k < 3; k++) {
      const v = vi(t, k);
      if (map) { const m = map.get(v); if (m !== undefined) { oi.push(m); continue; } map.set(v, verts.length); oi.push(verts.length); }
      verts.push(v); scale.push(s3);
      const x = position[v * 3], y = position[v * 3 + 1], z = position[v * 3 + 2];
      if (mode === 'xyz') out.push(P.cx + (x - P.cx) * s3, P.cy + (y - P.cy) * s3, P.cz + (z - P.cz) * s3);
      else out.push(P.cx + (x - P.cx) * s3, y, P.cz + (z - P.cz) * s3);
    }
  }
  return { verts: Int32Array.from(verts), position: Float32Array.from(out), scale: Float32Array.from(scale), index: oi ? Uint32Array.from(oi) : null,
    tris: kt, pieces: pieces.length, kept: on.reduce((s, v) => s + v, 0), widen };
}
export function cluster377(position, index, cell, least = 0.85) {
  const nv = position.length / 3, nt = (index ? index.length : nv) / 3;
  if (!(cell > 0) || !(nt >= 4) || nt !== Math.floor(nt)) return null;
  for (let i = 0; i < position.length; i++) if (!fin(position[i])) return null;
  const cellOf = new Int32Array(nv), ids = new Map(), rep = [], far = [];
  for (let i = 0; i < nv; i++) {
    const x = position[i * 3], y = position[i * 3 + 1], z = position[i * 3 + 2], ix = Math.floor(x / cell), iz = Math.floor(z / cell);
    const d = x * (ix + 0.5) + z * (iz + 0.5), k = ix + ',' + Math.floor(y / cell) + ',' + iz;
    let id = ids.get(k);
    if (id === undefined) { id = rep.length; ids.set(k, id); rep.push(i); far.push(d); } else if (d > far[id]) { rep[id] = i; far[id] = d; }
    cellOf[i] = id;
  }
  const vi = (t, k) => (index ? index[t * 3 + k] : t * 3 + k), seen = new Set(), tri = [], outOf = new Map(), verts = [];
  const put = (c) => { let o = outOf.get(c); if (o === undefined) { o = verts.length; outOf.set(c, o); verts.push(rep[c]); } return o; };
  for (let t = 0; t < nt; t++) {
    const a = cellOf[vi(t, 0)], b = cellOf[vi(t, 1)], c = cellOf[vi(t, 2)];
    if (a === b || b === c || a === c) continue;
    const lo = Math.min(a, b, c), hi = Math.max(a, b, c), key = lo + ',' + (a + b + c - lo - hi) + ',' + hi;
    if (seen.has(key)) continue;
    seen.add(key); tri.push(put(a), put(b), put(c));
  }
  const tris = tri.length / 3;
  if (!tris || tris > nt * least) return null;
  return { verts: Int32Array.from(verts), index: Uint32Array.from(tri), tris, of: nt };
}
export function foot377(position) {
  const n = position.length / 3;
  let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { const y = position[i * 3 + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const yb = y0 + (y1 - y0) * 0.1;
  let ax = Infinity, bx = -Infinity, az = Infinity, bz = -Infinity;
  for (let i = 0; i < n; i++) if (position[i * 3 + 1] <= yb) { const x = position[i * 3], z = position[i * 3 + 2]; if (x < ax) ax = x; if (x > bx) bx = x; if (z < az) az = z; if (z > bz) bz = z; }
  return bx >= ax && fin(bx - ax + bz - az) ? Math.max(bx - ax, bz - az) : 0;
}
export function depthRow253(kinds) {
  const left = [[], [], []], used = [-1, -1, -1], row = [];
  if (!Array.isArray(kinds)) return row;
  for (let i = 0; i < kinds.length; i++) if (kinds[i] === 0 || kinds[i] === 1 || kinds[i] === 2) left[kinds[i]].push(i);
  let last = -1;
  for (let guard = 0; guard < 4 * kinds.length + 8; guard++) {
    let pick = -1;
    for (let k = 0; k < 3; k++) if (k !== last && left[k].length && (pick < 0 || left[k].length > left[pick].length)) pick = k;
    if (pick >= 0) { const i = left[pick].shift(); used[pick] = i; row.push(i); last = pick; continue; }
    if (!left[0].length && !left[1].length && !left[2].length) break;
    for (let k = 0; k < 3; k++) if (k !== last && used[k] >= 0) { pick = k; break; }
    if (pick < 0) break;
    row.push(used[pick]); last = pick;
  }
  if (row.length > 1) for (let k = 1; k < row.length; k++) if (kinds[row[k]] !== kinds[row[0]]) { row.unshift(row[k]); break; }
  return row;
}
export function folds253(keys) {
  const by = new Map(), out = [];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === null || k === undefined) continue;
    let g = by.get(k);
    if (!g) { g = []; by.set(k, g); out.push(g); }
    g.push(i);
  }
  return out.filter((g) => g.length > 1);
}
