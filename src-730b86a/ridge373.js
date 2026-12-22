import { WAY386 } from './way386.js';
const QS = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const RIDGE373 = {
  on: !/[?&](ridge373|edge362)=0\b/.test(QS),
  z0: 95,
  x: [79, 95, 676, 698],
  line: { z: 136.5, w: [[2.6, 0.031, 0.7], [1.6, 0.083, 2.1]] },
  stop: 0.9,
  rows: [[0, 1.25, 2.0, 2.7], [1.35, 1.45, 2.7, 3.4]],
  deep: { from: 2.0, to: 13, max: 150.2, per: 2.0, s: [1.8, 3.2] },
  out: { from: 1.7, to: 8.5, per: 0.07, s: [0.8, 1.5] },
  jit: 0.35, sink: 0.07, lean: 0.7,
  col: { gap: 1.5, r: 1.0 },
  tie: [[77.2, 92.6]],
  dry: { sat: 0.1, tint: [1.15, 0.88, 0.6], card: 0.5 }, tone: [0.74, 1.12], tall: [1.25, 1.75],
  cell: 12, cellZ: [104, 26], near: [16, 20, 16], card: [44, 58, 30], cut: 420, seed: 37301,
  apronX: [290.2, 291.2], blend: [262, 289], tuck: [293, 296.5, 300.5], under: [0.12, 0.55], woodNear: 70,
  place: { id: 'ridge373', name: '北の砂尾根', at: [360, 123], along: [110, 660], text: '砂の海の北を限る長い砂尾根。頂に立てば南に砂の海、北に高い砂と遠い卓状の崖が見える。西寄りのいちばん高い頂には枯れ木が二本立ち、焚き火の跡がある。尾根の裏の谷間は枯れた茨で埋まっている。' },
  rest: { id: 'crest373', name: '砂尾根の頂', at: [552.5, 124], spot: [554, 124.7], face: [540, 40] },
  trees: [[548.3, 124.1, 1.3, 0], [557.1, 123.7, 1.05, 1]],
  view: { foot: [81, 88, 95], from: 3, per: 4.5, max: 64, tell: 400, high: 40 },
  n: { bushes: 0, cols: 0, cells: 0, near: 0, cards: 0, ms: 0 },
};
export function share373(x, was = false) { const X = RIDGE373.x; return (WAY386.on && was !== true ? 1 : sstep(X[0], X[1], x)) * (1 - sstep(X[2], X[3], x)); }
export function front373(x, was = false) {
  const R = RIDGE373, L = R.line;
  let z = L.z;
  for (const [a, f, p] of L.w) z += a * Math.sin(x * f + p);
  return R.z0 + R.stop + (z - R.z0 - R.stop) * share373(x, was);
}
export function northZ373(x) {
  const R = RIDGE373;
  if (!R.on || !(x > (WAY386.on ? WAY386.open : R.x[0])) || !(x < R.x[3])) return R.z0;
  return Math.max(R.z0, front373(x) - R.stop);
}
export function ridgeOpen373(x, z, pad = 0) {
  const R = RIDGE373;
  if (!R.on || !Number.isFinite(x + z) || !(x > (WAY386.on ? WAY386.x0 : R.x[0])) || !(x < R.x[3])) return false;
  return z > R.z0 && z <= northZ373(x) + pad;
}
export const ridgeSide373 = (x) => RIDGE373.on && x > (WAY386.on ? WAY386.x0 : RIDGE373.x[0] - 3);
export function viewMore373(x, z, heightAt) {
  const V = RIDGE373.view;
  if (!ridgeOpen373(x, z)) return 0;
  let low = Infinity;
  for (const fz of V.foot) low = Math.min(low, heightAt(x, fz));
  const up = heightAt(x, z) - low;
  return up > V.from ? Math.min(V.max, up * V.per) : 0;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
export function path373(st = 0.5, was = !WAY386.on, x1 = RIDGE373.x[3]) {
  const R = RIDGE373, out = [], x0 = was ? R.x[0] - 0.4 : WAY386.open;
  let px = x0, pz = front373(x0, was), s = 0, next = 0;
  const e = 0.05;
  for (let x = x0; x <= x1 + 1e-9; x += e) {
    const z = front373(x, was);
    s += Math.hypot(x - px, z - pz); px = x; pz = z;
    if (s + 1e-9 < next) continue;
    const dx = 2 * e, dz = front373(x + e, was) - front373(x - e, was), l = Math.hypot(dx, dz) || 1;
    out.push([x, z, -dz / l, dx / l, s]);
    next += st;
  }
  return out;
}
export function thicket373(ok = null) {
  const R = RIDGE373, bushes = [], cols = [];
  if (!R.on) return { bushes, cols };
  const lay = (P, r, keep, keepC) => {
    const len = P.length ? P[P.length - 1][4] : 0;
    const at = (s) => { const i = Math.min(P.length - 1, Math.max(0, Math.round(s / 0.25))); return P[i]; };
    const put = (x, z, s, row, lx) => { if (ok && !ok(x, z)) return; const b = { x, z, s, yaw: r() * 6.2832, tone: r(), row }; if (keep(lx)) bushes.push(b); };
    R.rows.forEach(([off, gap, s0, s1], row) => {
      for (let s = row ? gap * 0.5 : 0; s <= len; s += gap) {
        const [x, z, nx, nz] = at(s), jx = (r() - 0.5) * 2 * R.jit, jz = (r() - 0.5) * 2 * R.jit, sc = s0 + (s1 - s0) * r();
        put(x + nx * off + jx, z + nz * off + jz, sc, row, x);
      }
    });
    const D = R.deep, O = R.out;
    for (let s = 0; s <= len; s += 1) {
      const [x, z, nx, nz] = at(s);
      for (let k = r() < D.per % 1 ? Math.ceil(D.per) : Math.floor(D.per); k > 0; k--) {
        const u = r(), d = D.from + (D.to - D.from) * Math.pow(u, 1.2), a = (r() - 0.5) * 2, sc = D.s[0] + (D.s[1] - D.s[0]) * r() * (1 - 0.3 * u);
        const bx = x + nx * d - nz * a, bz = z + nz * d + nx * a;
        if (bz > D.max) continue;
        put(bx, bz, sc, 2, x);
      }
      if (r() < O.per) { const d = O.from + (O.to - O.from) * r(), a = (r() - 0.5) * 2, sc = O.s[0] + (O.s[1] - O.s[0]) * r(); put(x - nx * d - nz * a, z - nz * d + nx * a, sc, 3, x); }
    }
    for (let s = 0; s <= len; s += R.col.gap) { const [x, z] = at(s); if (keepC(x)) cols.push({ x, z, r: R.col.r }); }
    return P;
  };
  if (WAY386.on) {
    const X1 = R.x[1];
    lay(path373(0.25, true), rng(R.seed), (x) => x >= X1, (x) => x >= X1);
    lay(path373(0.25, false, X1 + 1.6), rng(WAY386.seed), (x) => x < X1, () => true);
    return { bushes, cols };
  }
  const r = rng(R.seed), P = lay(path373(0.25), r, () => true, () => true);
  const put = (x, z, s, row) => { if (ok && !ok(x, z)) return; bushes.push({ x, z, s, yaw: r() * 6.2832, tone: r(), row }); };
  for (const [tx, tz] of R.tie) {
    const x1 = P[0][0], z1 = P[0][1], L = Math.hypot(x1 - tx, z1 - tz) || 1;
    for (let s = 0.6; s < L; s += 1.2) put(tx + (x1 - tx) * s / L + (r() - 0.5) * R.jit, tz + (z1 - tz) * s / L + (r() - 0.5) * R.jit, 2.0 + 0.7 * r(), 0);
    for (let s = R.col.gap; s < L - 0.4; s += R.col.gap) cols.push({ x: tx + (x1 - tx) * s / L, z: tz + (z1 - tz) * s / L, r: R.col.r });
  }
  return { bushes, cols };
}
