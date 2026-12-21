import { WIDE281 } from './wide281.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const Q292 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const hash1 = (i) => { const s = Math.sin(i * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
export const DESERT292 = {
  on: WIDE281.on && !(Q292 && ['desert292', 'desert291', 'desert287', 'desert285', 'desert283'].some((k) => Q292.get(k) === '0')),
  mesa: {
    lobes: [[7, 0.045], [11, 0.03], [17, 0.016]],
    cuts: { n: [5, 7], k: [0.14, 0.28], w: [0.15, 0.27] },
    talus: { k: [0.1, 0.36], max: 2.8, grad: 0.44, pow: 1.15, bench: 0.8 },
    bench: { minH: 10, w: [3.3, 4.7], lf: [0.46, 0.54], on: [0.56, 0.72], clear: 2.6 },
    top: { tilt: 0.1, swell: 0.15 },
    notch: { minH: 10.5, w: 1.5, cell: 3.1, on: 0.63, slab: 0.33, drop: 3.7, screeMax: 1.5 },
    heads: { cell: 13, on: 0.72, hw: [3.4, 6], steep: 0.28, run: 3.4, chip: 0.4 },
    of: { m7: { seed: 1.3 }, m9: { seed: 2.9 }, m11: { seed: 4.1 }, m13: { seed: 5.6 }, look: { seed: 0.7, out: 1, k: 0.75 }, lookTop: { seed: 3.3, k: 0.4, n: 4 } },
    pillars: [
      { id: 'p13', name: '離れ岩', of: 'm13', a: -0.28, gap: 6.5, r: 4.7, h: 11, lobes: [[2, 0.1, 0.3], [3, 0.08, 1.9]], pillar: true },
      { id: 'p11', name: '離れ岩', of: 'm11', a: 2.91, gap: 6, r: 4.2, h: 8.5, lobes: [[2, 0.12, 2.2], [3, 0.07, 0.4]], pillar: true },
      { id: 'pLook', name: '門岩', of: 'look', a: -1.78, gap: 7, r: 4.4, h: 9, lobes: [[2, 0.09, 1.2], [3, 0.09, 2.7]], pillar: true },
      { id: 'b470', name: '小卓', x: 469, z: -270, r: 7.5, h: 7.5, lobes: [[2, 0.12, 0.9], [3, 0.08, 3.1], [5, 0.05, 1.4]], pillar: true },
      { id: 'p7', name: '離れ岩', of: 'm7', a: -2.54, gap: 6, r: 3.9, h: 6.5, lobes: [[2, 0.1, 1.7], [3, 0.08, 0.2]], pillar: true },
    ],
  },
  wadi: {
    sway: [[14, 0.04, 0.9], [3.6, 0.075, 2.3]], env: [236, 292, 626, 668],
    half: { base: 8.2, w: [[3.3, 0.031, 1.0], [1.9, 0.083, 2.5]], lim: [4, 12.5] },
    wob: [1.5, 6.5],
    rim: 1.5,
    heads: { cell: 15, on: 0.8, hw: [4, 8.5], steep: 0.3, run: 3.8, chip: 0.5 },
    drift: { h: 3.1, w: 7, pow: 1.35, curv: [0.004, 0.024], none: -0.002 },
    bench: { h: 3.5, w: [3.2, 4.6], on: [0.6, 0.74] },
    bed: { thalweg: [0.38, 2.6], bar: 0.36 },
    gullies: [{ id: 'g292', x: 292, side: -1, w: 8, len: 24 }, { id: 'g530', x: 530, side: 1, w: 7.5, len: 22 }],
    alcoves: [[402, -1, 4.6, 15], [498, 1, 4.2, 13], [566, -1, 5, 17], [642, 1, 4, 12]],
    boulders: { every: [20, 34], scale: [0.9, 2.3] },
  },
  dune: {
    slip: 0.62,
    stoss: 0.3,
    twin: { lead: 2.5, bend: 0.4, toe: 0.26 }, arm: 0.26,
    barchans: [[352, 84, 21, 16, 5], [336, -52, 20, 15, 4.6], [428, -6, 22, 17, 5.4], [498, -36, 20, 15, 4.8], [486, 84, 19, 14, 4.4], [528, 22, 21, 16, 5.2],
      [606, -18, 22, 17, 5.6], [662, 10, 21, 16, 5], [676, 62, 19, 14, 4.6], [628, -84, 18, 13, 4.2], [574, 10, 16, 12, 3.8], [452, 86, 17, 12, 4]],
    seifs: [[636, 28, 692, 44, 12, 6]],
  },
  yardangs: [[588, -52, 5, 16, 3.2], [420, 52, 4, 14, 2.8], [668, -22, 4, 15, 3], [356, -74, 4, 13, 2.6], [500, 30, 3, 12, 2.4], [318, -372, 4, 14, 2.8], [612, -334, 3, 12, 2.6]],
  spots: [
    { id: 'fins292', name: '風食の岩稜', at: [588, -52], r: 12, rocks: 3, rs: [1.0, 1.6], bones: 2, birds: 2, text: '風が削り残した岩の稜が、風の向きに並ぶ。陰で息をつける。' },
    { id: 'fins292b', name: '北の岩稜', at: [420, 52], r: 10, trees: 2, scrub: 4, text: '双子の大砂丘の東の岩の稜。枯れ木が一本、稜の端に立つ。' },
    { id: 'fins292c', name: '西の岩稜', at: [668, -22], r: 10, rocks: 2, rs: [1.0, 1.5], trees: 1, birds: 2, text: '西の断崖の手前の岩の稜。星の砂丘の北に見える。' },
    { id: 'lone292', name: '一本枯れ木', at: [556, 6], r: 5, trees: 2, bones: 2, scrub: 3, text: '砂の海の真ん中に立つ枯れ木。南の大砂丘への目印になる。' },
    { id: 'wreck292', name: '骨の窪み', at: [612, 44], r: 8, bones: 4, rocks: 2, rs: [0.9, 1.4], birds: 3, text: '砂丘の間の窪みに大きな獣の骨が散らばる。禿鷲が離れない。' },
    { id: 'scrub292', name: '枯れ草の帯', at: [468, -8], r: 12, scrub: 9, trees: 1, hares: 2, text: '双子の大砂丘の間の硬い地面に枯れ草が帯になって残る。' },
    { id: 'east292', name: '東の岩稜', at: [356, -74], r: 9, rocks: 2, rs: [1.0, 1.5], scrub: 4, text: '砂丘の入口の西、長い砂尾根の東の端の岩の稜。' },
    { id: 'north292', name: '北の枯れ木', at: [664, 78], r: 7, trees: 3, bones: 1, birds: 2, text: '北の砂尾根のふもとの枯れ木。西の断崖の浜はこの先。' },
  ],
  rock: { heap: [0.3, 1.15], tail: [0.28, 3.4, 0.75], min: 1.5, max: 2.4 },
  spring: { level: 0.5, reach: 1.6, lobes: [[7, 0.03], [11, 0.02]] },
  shade: { wall: 7, wadi: true },
  snap: { on: 1, full: 0.9, none: 2, max: 1.1, keep: 0.14 },
};
export function outlineK292(o, a) {
  const X = o.x292;
  if (!X) return 0;
  let k = 0;
  for (let i = 0; i < X.lobes.length; i++) k += X.lobes[i][1] * Math.sin(X.lobes[i][0] * a + X.lobes[i][2]);
  for (let i = 0; i < X.cuts.length; i++) {
    const c = X.cuts[i];
    let d = a - c[0];
    d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
    const t = Math.abs(d) / c[1];
    if (t < 1) k += c[2] * (1 - sstep(0.45, 1, t));
  }
  return k;
}
export function detail292(seed, r, opt = {}) {
  const M = DESERT292.mesa, lobes = M.lobes.map(([n, amp], i) => [n, amp * (opt.pillar ? 0.6 : 1), seed * (1.7 + i) + i]);
  const cuts = [];
  if (!opt.pillar) {
    const n = opt.n || (M.cuts.n[0] + Math.floor(hash1(seed * 7.3) * (M.cuts.n[1] - M.cuts.n[0] + 1)));
    for (let i = 0; i < n; i++) {
      const h1 = hash1(seed * 13 + i * 3.1), h2 = hash1(seed * 5 + i * 7.7), h3 = hash1(seed * 3 + i * 1.9);
      const sign = opt.out ? 1 : (i % 2 ? -1 : 1) * (h3 > 0.85 ? -1 : 1);
      const k = (M.cuts.k[0] + (M.cuts.k[1] - M.cuts.k[0]) * h2) * (opt.k || 1) * (sign < 0 ? 0.8 : 1);
      cuts.push([(i + 0.2 + 0.6 * h1) * 2 * Math.PI / n, Math.max(3.2 / r, M.cuts.w[0] + (M.cuts.w[1] - M.cuts.w[0]) * h3), sign * k]);
    }
  }
  return { seed, lobes, cuts };
}
export function benchK292(m, a) {
  const B = DESERT292.mesa.bench, X = m.x292;
  if (!X || m.pillar || !(m.h >= B.minH)) return 0;
  const s = X.seed, v = 0.5 + 0.5 * Math.sin(3 * a + s * 1.7) * (0.75 + 0.25 * Math.sin(7 * a + s));
  return sstep(B.on[0], B.on[1], v);
}
export function benchW292(m, a, k) { const B = DESERT292.mesa.bench; return (B.w[0] + (B.w[1] - B.w[0]) * (0.5 + 0.5 * Math.sin(4 * a + m.x292.seed))) * sstep(0.5, 0.92, k); }
export function benchL292(m, a) { const B = DESERT292.mesa.bench; return B.lf[0] + (B.lf[1] - B.lf[0]) * (0.5 + 0.5 * Math.sin(2 * a + 3 * m.x292.seed)); }
export function talus292(m, a, out) {
  const T = DESERT292.mesa.talus, s = m.x292 ? m.x292.seed : 0;
  if (m.pillar) { out[0] = Math.min(T.max, m.h * 0.14); out[1] = out[0] / T.grad; return out; }
  const tn = 0.5 + 0.3 * Math.sin(2 * a + s) + 0.12 * Math.sin(3 * a + s * 2.3);
  let h = Math.min(T.max, m.h * (T.k[0] + (T.k[1] - T.k[0]) * sstep(0.25, 0.85, tn)));
  if (m.h >= DESERT292.mesa.bench.minH) { const B = DESERT292.mesa.bench, v = 0.5 + 0.5 * Math.sin(3 * a + s * 1.7) * (0.75 + 0.25 * Math.sin(7 * a + s)); h += (Math.min(h, T.bench) - h) * sstep(B.on[0] - 0.5, B.on[0], v); }
  out[0] = h; out[1] = h / T.grad;
  return out;
}
export function topH292(m, dx, dz) {
  const P = DESERT292.mesa.top, s = m.x292 ? m.x292.seed : 0;
  const t = clamp((dx * Math.cos(s * 2.1) + dz * Math.sin(s * 2.1)) / (m.r * 1.2), -1, 1);
  return -P.tilt * m.h * (0.5 + 0.5 * t) + P.swell * Math.sin(dx * 0.19 + s) * Math.sin(dz * 0.23 + 2 * s);
}
export function sway292(x, x0, out) {
  const W = DESERT292.wadi, E = W.env;
  const a = (x - E[0]) / (E[1] - E[0]), b = (x - E[2]) / (E[3] - E[2]);
  const ea = a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a), eb = b <= 0 ? 1 : b >= 1 ? 0 : 1 - b * b * (3 - 2 * b);
  const dea = a <= 0 || a >= 1 ? 0 : 6 * a * (1 - a) / (E[1] - E[0]), deb = b <= 0 || b >= 1 ? 0 : -6 * b * (1 - b) / (E[3] - E[2]);
  const env = ea * eb, denv = dea * eb + ea * deb;
  let s = 0, ds = 0, dds = 0;
  for (let i = 0; i < W.sway.length; i++) { const [A, k, p] = W.sway[i], ph = (x - x0) * k + p; s += A * Math.sin(ph); ds += A * k * Math.cos(ph); dds -= A * k * k * Math.sin(ph); }
  out[0] = env * s; out[1] = env * ds + denv * s; out[2] = env * dds + 2 * denv * ds;
  return out;
}
export function half292(x, old) {
  const W = DESERT292.wadi, H = W.half, E = W.env;
  let h = H.base;
  for (let i = 0; i < H.w.length; i++) h += H.w[i][0] * Math.sin(x * H.w[i][1] + H.w[i][2]);
  h = clamp(h, H.lim[0], H.lim[1]);
  const env = sstep(E[0], E[1], x) * (1 - sstep(E[2], E[3], x));
  return old + env * (h - old);
}
const vn1 = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hash1(i * 1.37 + s) * (1 - u) + hash1((i + 1) * 1.37 + s) * u; };
export function wob292(x, side) { const W = DESERT292.wadi; return W.wob[0] * (vn1(x / W.wob[1], side * 17.3 + 40) - 0.5) * 2 * sstep(W.env[0], W.env[1], x) * (1 - sstep(W.env[2] + 20, W.env[3] + 20, x)); }
export function rimUp292(x, side) { const W = DESERT292.wadi; return W.rim * vn1(x / 23 + 3.3, side * 5.1 + 9) * sstep(W.env[0], W.env[1], x) * (1 - sstep(W.env[2], W.env[3], x)); }
const R301 = !(Q292 && Q292.get('rim301') === '0');
export function head301(H, s, e, seed, n = 0) {
  if (!R301 || !(e >= 0) || !(e < H.hw[1] * H.steep * H.run + 0.1) || !Number.isFinite(s)) return 0;
  const i = Math.floor(s / H.cell);
  let v = 0;
  for (let k = i - 1; k <= i + 1; k++) {
    const q = (n ? ((k % n) + n) % n : k) * 3.17 + seed;
    if (hash1(q) > H.on) continue;
    const hw = H.hw[0] + (H.hw[1] - H.hw[0]) * hash1(q + 0.7), dep = hw * H.steep * (0.6 + 0.4 * hash1(q + 1.9)), d = Math.abs(s - (k + 0.3 + 0.4 * hash1(q + 1.3)) * H.cell), run = dep * H.run;
    if (d >= hw || e >= run) continue;
    const c = Math.cos(d / hw * Math.PI / 2), b = 1 - e / run;
    v = Math.max(v, dep * c * c * b * (2 - b));
  }
  return v + H.chip * sstep(0.35, 0.85, vn1(s / 2.9, seed + 60)) * (1 - sstep(0.9, 2.4, e));
}
export function terrace292(x, side) { const W = DESERT292.wadi, B = W.bench; return sstep(B.on[0], B.on[1], vn1(x / 31 + 7.7, side * 3.3 + 21)) * sstep(W.env[0] + 20, W.env[1] + 20, x) * (1 - sstep(W.env[2] - 20, W.env[3] - 20, x)); }
export function terraceW292(x, k) { const B = DESERT292.wadi.bench; return (B.w[0] + (B.w[1] - B.w[0]) * (0.5 + 0.5 * Math.sin(x * 0.13))) * sstep(0.5, 0.92, k); }
export function drift292(x, z, rx, rz, sc0, wind) {
  const R = DESERT292.rock, dx = x - rx, dz = z - rz, sc = Math.min(sc0, R.max);
  if (Math.abs(dx) > sc * 5 || Math.abs(dz) > sc * 5) return 0;
  const u = dx * wind[0] + dz * wind[1], v = dz * wind[0] - dx * wind[1];
  const hu = (u + 0.55 * sc) / (R.heap[1] * sc), hv = v / (R.heap[1] * sc);
  let h = R.heap[0] * sc * Math.exp(-(hu * hu + hv * hv) * 1.4);
  if (u > 0) { const t = u / (R.tail[1] * sc), w = v / (R.tail[2] * sc * (1 - 0.5 * Math.min(1, t))); if (t < 1) h = Math.max(h, R.tail[0] * sc * (1 - t) * (1 - t) * Math.exp(-w * w)); }
  return h;
}
export function yardang292(y, x, z, wind, out) {
  out[0] = 0; out[1] = 0;
  const dx = x - y[0], dz = z - y[1], L = y[3];
  if (Math.abs(dx) > L + y[2] * 5 || Math.abs(dz) > L + y[2] * 5) return out;
  const u = dx * wind[0] + dz * wind[1], v = dz * wind[0] - dx * wind[1];
  for (let i = 0; i < y[2]; i++) {
    const h1 = hash1(y[0] * 0.37 + i * 5.3), h2 = hash1(y[1] * 0.21 + i * 3.7);
    const cv = (i - (y[2] - 1) / 2) * 7.6 + (h1 - 0.5) * 2.2, cu = (h2 - 0.5) * L * 0.6, len = L * (0.7 + 0.5 * h1), hw = 2.5 + 1.1 * h2, hh = y[4] * (0.7 + 0.45 * h2);
    const t = (u - cu) / len + 0.5;
    if (t < -0.1 || t > 1.1) continue;
    const prof = sstep(-0.06, 0.1, t) * (1 - 0.72 * sstep(0.15, 1, t)) * (1 - sstep(0.92, 1.06, t));
    const w = hw * (0.55 + 0.45 * (1 - sstep(0.1, 1, t))), side = 1 - sstep(w * 0.3, w, Math.abs(v - cv));
    const h = hh * prof * side;
    if (h > out[0]) { out[0] = h; out[1] = sstep(0.05, 0.4, prof * side); }
  }
  return out;
}
