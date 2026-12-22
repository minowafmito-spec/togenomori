const Q350 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const CUT350 = {
  on: !(Q350 && Q350.get('cut350') === '0'),
  mouth: [3.8, 7],
  bay: [4.4, 7.5],
  fine: [1.1, 2.5],
  head: 2.6,
  fallen: [2.3, 0.45],
  low: [0.8, 1.8],
  dip: 0.65,
  ledge: { on: [0.46, 0.7], w: 3.1, min: 1.3, lf: [0.4, 0.62], high: [2.6, 4] },
  brink: 11,
  reach: 20,
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const vn1 = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return h1(i * 1.37 + s) * (1 - u) + h1((i + 1) * 1.37 + s) * u; };
const seed = (x0, s) => x0 * 0.137 + s * 7.7;
export function half350(x0, w, len, s, e) {
  const B = CUT350, q = seed(x0, s), k = 0.45 + 0.55 * Math.min(1, w / 14);
  return w / 2 + k * (B.mouth[0] * (1 - sstep(0, B.mouth[1], e)) + B.bay[0] * sstep(0.3, 0.9, vn1(e / B.bay[1], q)) * sstep(1, 6, e) + B.fine[0] * vn1(e / B.fine[1], q + 31) + B.head * sstep(0.45, 1, e / len));
}
export function fallen350(x0, s, e, d, room, W, over = room - d) {
  const B = CUT350, wb = Math.min(5.5, room + 0.3);
  if (!(d >= 0) || !(d < wb) || !(W > 0.4)) return 0;
  const k = Math.min(1 - d / wb, (over + 0.3) / (room + 0.3)), low = 1 - sstep(B.low[0], B.low[1], W);
  if (!(k > 0)) return 0;
  const v = Math.min(B.fallen[0], W * B.fallen[1]) * sstep(0.8, 3, room) * (0.5 + 0.5 * vn1(e / 4.1, seed(x0, s) + 77));
  return (v + (W * 0.97 - v) * low) * (low > 0 ? k * k * (3 - 2 * k) * low + k * Math.sqrt(k) * (1 - low) : k * Math.sqrt(k));
}
export function ledge350(x0, s, e, W, out) {
  const L = CUT350.ledge, q = seed(x0, s), w = L.w * sstep(L.on[0], L.on[1], vn1(e / 8.3 + 3.1, q + 57)) * sstep(L.high[0], L.high[1], W);
  out[0] = w < L.min ? 0 : w; out[1] = L.lf[0] + (L.lf[1] - L.lf[0]) * vn1(e / 13 + 1.7, q + 91);
  return out;
}
