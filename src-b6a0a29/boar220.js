import { BOAR221 } from './boar221.js';
const BOAR220_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const BOAR220 = {
  on: !(BOAR220_Q && BOAR220_Q.get('boar220') === '0'),
  flatten: !BOAR221.on && !(BOAR220_Q && BOAR220_Q.get('boar220flat') === '0'),
  seed: 220,
  count: 130,
  z: [-0.74, 0.6],
  peakZ: 0.32,
  len: [0.12, 0.44, 0.24],
  lenVar: [0.45, 1.0],
  side: 0.45,
  band: [0.06, 0.14, 0.08],
  rad: [0.007, 0.02],
  radVar: [0.75, 1.25],
  lean: [0.62, 1.05],
  leanVar: 0.32,
  splay: 0.85,
  splayVar: 0.24,
  curv: [0.04, 0.16],
  broken: 0.14,
  cut: [0.42, 0.78],
  sink: 0.02,
  stubs: { count: 140, len: [0.04, 0.1], band: 0.6, lean: [1.0, 1.35], rad: [0.005, 0.009] },
  foamEvery: 3,
  gate: [0.4, 1.2],
  front: [0.25, 0.62],
  glow: 0.8,
  tipDark: [0.8, 0.9],
};
export function rng220(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function profile220(z, a, b, c, P = BOAR220) {
  const [z0, z1] = P.z, pk = P.peakZ;
  const s = (u) => u * u * (3 - 2 * u);
  if (!(z === z)) return b;
  if (z <= pk) return a + (b - a) * s(Math.min(1, Math.max(0, (z - z0) / Math.max(pk - z0, 1e-6))));
  return b + (c - b) * s(Math.min(1, Math.max(0, (z - pk) / Math.max(z1 - pk, 1e-6))));
}
export function radius220(t) {
  const u = Math.min(1, Math.max(0, t));
  return Math.pow(1 - u, 0.8) * (1 + 0.18 * Math.exp(-u * 18));
}
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function crestLayout220(topAt, P = BOAR220) {
  const rnd = rng220(P.seed), out = [];
  const [z0, z1] = P.z;
  let tries = 0;
  while (out.length < P.count && tries++ < P.count * 8) {
    const z = z0 + (z1 - z0) * rnd();
    const Lz = profile220(z, P.len[0], P.len[1], P.len[2], P);
    if (rnd() > 0.35 + 0.65 * Lz / P.len[1]) continue;
    const band = profile220(z, P.band[0], P.band[1], P.band[2], P);
    const u = (rnd() + rnd() + rnd()) / 1.5 - 1;
    const x = u * band;
    const y = topAt(x, z);
    if (!Number.isFinite(y)) continue;
    const off = Math.abs(u);
    const len = Lz * (P.lenVar[0] + (P.lenVar[1] - P.lenVar[0]) * rnd()) * (1 - P.side * off * off);
    const k = Math.min(1, Math.max(0, (len - P.len[0] * P.lenVar[0]) / (P.len[1] - P.len[0] * P.lenVar[0])));
    const rad = (P.rad[0] + (P.rad[1] - P.rad[0]) * k) * (P.radVar[0] + (P.radVar[1] - P.radVar[0]) * rnd());
    const rear = Math.min(1, Math.max(0, (z1 - z) / Math.max(z1 - z0, 1e-6)));
    const lean = P.lean[0] + (P.lean[1] - P.lean[0]) * rear + (rnd() * 2 - 1) * P.leanVar;
    const splay = Math.sign(u || 1) * off * P.splay + (rnd() * 2 - 1) * P.splayVar;
    const ax = norm([Math.sin(splay) * Math.cos(lean), Math.cos(splay) * Math.cos(lean), -Math.sin(lean)]);
    let bend = [-ax[0] * -ax[1], -1 - ax[1] * -ax[1], -ax[2] * -ax[1]];
    if (Math.hypot(bend[0], bend[1], bend[2]) < 1e-3) bend = cross(cross(ax, [0, 0, -1]), ax);
    bend = norm(bend);
    const cut = rnd() < P.broken ? P.cut[0] + (P.cut[1] - P.cut[0]) * rnd() : 1;
    const curv = P.curv[0] + (P.curv[1] - P.curv[0]) * rnd();
    out.push({ p: [x, y - P.sink, z], ax, bend, len, rad, curv, cut, seed: rnd(), tone: rnd() });
  }
  const S = P.stubs;
  for (let i = 0, t = 0; S && i < S.count && t < S.count * 6; t++) {
    const z = z0 + (z1 - z0) * rnd();
    const band = profile220(z, P.band[0], P.band[1], P.band[2], P) * S.band;
    const u = (rnd() + rnd()) - 1, x = u * band, y = topAt(x, z);
    if (!Number.isFinite(y)) continue;
    const lean = S.lean[0] + (S.lean[1] - S.lean[0]) * rnd();
    const splay = u * P.splay * 0.7 + (rnd() * 2 - 1) * P.splayVar;
    const ax = norm([Math.sin(splay) * Math.cos(lean), Math.cos(splay) * Math.cos(lean), -Math.sin(lean)]);
    const bend = norm(cross(cross(ax, [0, -1, 0]), ax));
    const len = S.len[0] + (S.len[1] - S.len[0]) * rnd();
    out.push({ p: [x, y - P.sink * 0.5, z], ax, bend, len, rad: S.rad[0] + (S.rad[1] - S.rad[0]) * rnd(), curv: 0.1 * rnd(), cut: 1, seed: rnd(), tone: 0.25 * rnd(), stub: true });
    i++;
  }
  return out;
}
export function topGrid220(pos, cell = 0.03) {
  const g = new Map();
  for (let i = 0; i + 2 < pos.length; i += 3) {
    const k = Math.floor(pos[i] / cell) + ',' + Math.floor(pos[i + 2] / cell);
    const y = pos[i + 1];
    if (!(g.get(k) >= y)) g.set(k, y);
  }
  return (x, z) => {
    const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
    const own = g.get(cx + ',' + cz);
    if (own !== undefined) return own;
    let best = NaN;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const v = g.get((cx + a) + ',' + (cz + b));
      if (v !== undefined && !(best >= v)) best = v;
    }
    return best;
  };
}
