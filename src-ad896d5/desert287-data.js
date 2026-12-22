import { DESERT283 } from './desert283-data.js';
import { DESERT285 } from './desert285-data.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
const qnum = (k, d, a, b) => { try { if (typeof location === 'undefined') return d; const v = parseFloat(new URLSearchParams(location.search).get(k)); return Number.isFinite(v) ? clamp(v, a, b) : d; } catch (e) { return d; } };
export const DESERT287 = {
  on: DESERT285.on && flag('desert287'),
  scale: qnum('suna287', 1.5, 1, 1.8),
  tough: 0.5,
  reach: { step: 0.93, gain: 0.04 },
  teeth: { verts: 24, size: 0.05, z: 0.2, y: [0.06, 0.12], pair: 0.004, off: [0.01, 0.12] },
  pick: { patience: 2.4, rushMin: 4.4, backMax: 0.85, backSpeed: 3.4, commit: qnum('commit287', 0.2, 0, 0.5) },
  swirl: {
    r: 1.0, band: 0.5, first: 1.0, full: 0.3, arms: 5, twist: 5.6, turn: 2.6, dash: 5, dashSpeed: 1.1, dimple: 0.5,
    dark: 0.975, wet: [0.17, 0.125, 0.085], pale: 0.8, sand: [0.19, 0.135, 0.07], gain: [1.8, 13.0], lowLip: 1.0, lift: 0.035, grid: 14,
    hiss: { first: 0.16, peak: 0.2, hz: [1700, 5200] },
  },
  plume: { every: 9, n: [110, 56], len: [9, 15], wide: [7, 11], rise: [1.6, 3.4], alpha: 0.5, speed: 7, near: [14, 34], minH: 7.5 },
  shade: { tint: [1.12, 0.95, 0.8], k: 0.85, bounce: [0.3, 0.19, 0.09], steep: 1.6, night: flag('night365') ? 0.15 : 1, grey: flag('night365') ? 0.7 : 0 },
  grain: { cells: 23, fade: [0.22, 0.5], up: [0.71, 0.63] },
  face: { lines: 0.07, perM: 1.15, along: 0.045 },
  drops: {
    sunaScale283: { mul: 1.5, squash: [1.25, 0.5, 0.9], lift: 0.05, tint: [0.92, 0.6, 0.42], rough: 0.5 },
    sunaFang283: { mul: 2.9, squash: [0.75, 0.75, 1.2], lift: 0.06, tint: [1.0, 0.95, 0.84], rough: 0.32 },
    low: 1.15,
  },
};
export function ranges287(k = DESERT287.scale, BB = DESERT283.beast, D = DESERT285) {
  k = clamp(fin(k, 1), 1, 2);
  const m = (v) => v * k, B = D.body, P = D.pose, H = D.hump;
  const tail = B.len * (1 - 9 / (B.seg - 1));
  return {
    k,
    beast: {
      hp: Math.round(BB.hp * (1 + DESERT287.tough * (k - 1))),
      r: m(BB.r),
      burst: { hitR: m(BB.burst.hitR) },
      whip: { at: BB.whip.at + 0.6 * (k - 1), hitR: BB.whip.hitR + tail * (k - 1) },
      rush: { at: [BB.rush.at[0], BB.rush.at[1] + B.len * (k - 1)], dist: BB.rush.dist + B.len * (k - 1), hitR: BB.rush.hitR + 0.5 * (k - 1) },
    },
    keep: 2.2 + B.a[1][1] * (k - 1),
    drop: 1.2 * k,
    body: {
      len: m(B.len), head: m(B.head), a: B.a.map(([s, v]) => [m(s), m(v)]), b: B.b.map(([s, v]) => [m(s), m(v)]), clear: m(B.clear), sole: m(B.sole),
      step: { far: m(B.step.far), farSpeed: m(B.step.farSpeed), farMax: m(B.step.farMax), lead: m(B.step.lead), leadSpeed: m(B.step.leadSpeed), leadMax: m(B.step.leadMax), travel: m(B.step.travel), t: B.step.t.slice(), lift: m(B.step.lift) },
    },
    pose: {
      wave: P.wave.map(m), walkLift: m(P.walkLift), rear: m(P.rear), rearRush: m(P.rearRush),
      coil: { side: m(P.coil.side), lift: m(P.coil.lift), quiver: m(P.coil.quiver) }, whip: { lift: m(P.whip.lift) },
      flinch: { side: m(P.flinch.side) }, death: { sink: m(P.death.sink) },
    },
    hump: { w: [m(H.w[0]), H.w[1]], h: H.h.map(m), fin: H.fin.map(m) },
  };
}
let BASE = null;
const put = (to, from) => { for (const key of Object.keys(from)) { const v = from[key]; if (v && typeof v === 'object' && !Array.isArray(v)) put(to[key], v); else to[key] = Array.isArray(v) ? v.map((e) => (Array.isArray(e) ? e.slice() : e)) : v; } };
export function apply287(k = DESERT287.scale) {
  if (!BASE) BASE = { beast: JSON.parse(JSON.stringify(DESERT283.beast)), body: JSON.parse(JSON.stringify(DESERT285.body)), pose: JSON.parse(JSON.stringify(DESERT285.pose)), hump: JSON.parse(JSON.stringify(DESERT285.hump)) };
  const R = ranges287(k, BASE.beast, BASE);
  put(DESERT283.beast, R.beast); put(DESERT285.body, R.body); put(DESERT285.pose, R.pose); put(DESERT285.hump, R.hump);
  APPLIED.k = R.k; APPLIED.keep = R.keep; APPLIED.drop = R.drop;
  return R;
}
export const APPLIED = { k: 1, keep: 2.2, drop: 1.2 };
export function next287(dist, mem, P = DESERT287.pick, BB = DESERT283.beast) {
  const d = fin(dist, 99), m = mem || {};
  const want = m.last === 'whip' ? 'rush' : m.last === 'rush' ? 'whip' : (fin(m.phase) % 2 ? 'rush' : 'whip');
  if (want === 'whip') {
    if (d <= BB.whip.at) return 'whip';
    if (fin(m.wait) > P.patience && d <= BB.rush.at[1]) return 'rush';
    return '';
  }
  if (d > BB.rush.at[1]) return '';
  if (d >= P.rushMin) return 'rush';
  return fin(m.back) < P.backMax ? 'back' : 'rush';
}
export const overReach287 = (rc, rcHome, R = DESERT287.reach) => fin(rc) > R.step && fin(rcHome, 9) < fin(rc) - R.gain;
export function mendTeeth287(mesh, T = DESERT287.teeth) {
  const g = mesh && mesh.geometry, P = g && g.attributes.position, idx = g && g.index ? g.index.array : null;
  if (!P || !idx) return 0;
  const n = P.count, key = new Map(), rep = new Int32Array(n), par = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 2000) + '_' + Math.round(P.getY(i) * 2000) + '_' + Math.round(P.getZ(i) * 2000); if (!key.has(k)) key.set(k, i); rep[i] = key.get(k); par[i] = i; }
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  for (let i = 0; i < idx.length; i += 3) { const a = find(rep[idx[i]]), b = find(rep[idx[i + 1]]), c = find(rep[idx[i + 2]]); par[b] = a; par[c] = a; }
  const isl = new Map();
  for (let i = 0; i < n; i++) {
    const r = find(rep[i]); let e = isl.get(r); if (!e) { e = { v: [], min: [9, 9, 9], max: [-9, -9, -9] }; isl.set(r, e); }
    e.v.push(i); const p = [P.getX(i), P.getY(i), P.getZ(i)]; for (let c = 0; c < 3; c++) { if (p[c] < e.min[c]) e.min[c] = p[c]; if (p[c] > e.max[c]) e.max[c] = p[c]; }
  }
  const small = [];
  for (const e of isl.values()) {
    const c = e.min.map((v, k) => (v + e.max[k]) / 2), s = Math.max(e.max[0] - e.min[0], e.max[1] - e.min[1], e.max[2] - e.min[2]);
    if (e.v.length <= T.verts && s < T.size && c[2] > T.z && c[1] > T.y[0] && c[1] < T.y[1]) small.push({ v: e.v, c });
  }
  const left = small.filter((e) => e.c[0] < 0);
  let moved = 0;
  for (const r of small) {
    if (!(r.c[0] > 0)) continue;
    let best = null, bd = T.pair;
    for (const l of left) { const dd = Math.hypot(l.c[1] - r.c[1], l.c[2] - r.c[2]); if (dd < bd) { bd = dd; best = l; } }
    if (!best) continue;
    const dx = -best.c[0] - r.c[0];
    if (Math.abs(dx) < T.off[0] || Math.abs(dx) > T.off[1]) continue;
    for (const i of r.v) P.setX(i, P.getX(i) + dx);
    moved++;
  }
  if (moved) P.needsUpdate = true;
  return moved;
}
export const swirlK287 = (u, S = DESERT287.swirl) => S.first + (1 - S.first) * sstep(0, S.full, clamp(fin(u), 0, 1));
export function swirlBand287(r, u = 1, S = DESERT287.swirl) {
  const x = fin(r), inner = S.band * (1 - 0.35 * clamp(fin(u), 0, 1));
  return sstep(inner - 0.12, inner + 0.06, x) * (1 - sstep(0.984, 0.993, x));
}
export function crestSites287(rim, crest, walk, north, P = DESERT287.plume) {
  const out = [];
  const scan = (x0, z0, dx, dz, ox, oz, len) => {
    for (let s = P.every * 0.5; s < len; s += P.every) {
      const bx = x0 + dx * s, bz = z0 + dz * s;
      let best = 0, at = 0;
      for (let d = 4; d <= 46; d += 1) { const v = rim(bx + ox * d, bz + oz * d); if (v > best + 1e-6) { best = v; at = d; } }
      if (best >= P.minH) out.push([bx + ox * at, bz + oz * at, best]);
    }
  };
  scan(walk.x1, walk.z0, 0, 1, 1, 0, walk.z1 - walk.z0);
  scan(north + 20, walk.z1, 1, 0, 0, 1, walk.x1 - north - 20);
  scan(walk.x0 + 30, walk.z0, 1, 0, 0, -1, walk.x1 - walk.x0 - 30);
  void crest;
  return out;
}
export const SCORE287 = ['ground', 'light / sky', 'far view', 'props', 'sound', 'camera / controls', 'prey look', 'prey behaviour / tells', 'hit feel', 'reward', 'save', 'low quality'];
