const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const Q281 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
import { air360 } from './cliff360.js';
import { DOOR321 } from './spire316.js';
import { outerK297 } from './land297-run.js';
import { WAY386 } from './way386.js';
export const WIDE281 = {
  on: !(Q281 && (Q281.get('wide281') === '0' || Q281.get('free218') === '0')),
  name: '西の砂丘',
  x0: 56,
  seam: 70,
  x1: 358, z0: -120, z1: 120,
  step: 4 / 3,
  walk: { x0: 56, x1: 336, z0: -97, z1: 95 },
  pass: { z: [14, 54], soft: 7 },
  back: [62, 78],
  lift: 0.02, liftMax: 3.2,
  fade: [68, 112],
  wind: [0.93, 0.37],
  lam: 44, amp: [0.5, 4.6], skew: 0.74, cross: 0.45,
  pan: { x: 214, z: -44, rx: 40, rz: 28, soft: 12 },
  star: { x: 262, z: 46, r: 30, h: 13 },
  rim: { h: 20, w: 15, jit: 4 },
  west: [66, -24],
  north: [44, 54],
  rest: { id: 'dune', name: '砂丘の入口', at: [82.4, 33.2], spot: [80.8, 33.9], face: [120, 30] },
  place: { id: 'dune281', name: '西の砂丘', at: [190, 10], text: '森の西の土手を越えた先に広がる砂の原。風紋と砂丘、ひび割れた干上がり床、大砂丘。' },
};
export function passKeep281(z) {
  const W = WIDE281;
  if (!W.on) return 1;
  const p = W.pass;
  return 1 - sstep(p.z[0] - p.soft, p.z[0], z) * (1 - sstep(p.z[1], p.z[1] + p.soft, z));
}
export function backKeep281(x) {
  const W = WIDE281;
  if (!W.on || !(x > W.back[0])) return 1;
  return 1 - sstep(W.back[0], W.back[1], x);
}
const frac = (v) => v - Math.floor(v);
function profile(f, skew) {
  return f < skew ? 0.5 - 0.5 * Math.cos(Math.PI * f / skew) : 0.5 + 0.5 * Math.cos(Math.PI * (f - skew) / (1 - skew));
}
export function panK281(x, z) {
  const P = WIDE281.pan;
  const dx = (x - P.x) / P.rx, dz = (z - P.z) / P.rz;
  const d = Math.sqrt(dx * dx + dz * dz), wob = 0.08 * Math.sin(Math.atan2(dz, dx) * 3 + 1.1) + 0.05 * Math.sin(Math.atan2(dz, dx) * 7 + 2.3);
  return 1 - sstep(1 + wob - P.soft / P.rx, 1 + wob, d);
}
function ampAt(x, z) {
  const W = WIDE281;
  const n = 0.5 + 0.3 * Math.sin(x * 0.021 + z * 0.013 + 0.7) + 0.2 * Math.sin(z * 0.037 - x * 0.017 + 2.1);
  return (W.amp[0] + (W.amp[1] - W.amp[0]) * clamp(n, 0, 1));
}
export function duneH281(x, z) {
  const W = WIDE281;
  if (!W.on || !(x > W.x0) || !Number.isFinite(x + z)) return 0;
  const t = sstep(W.fade[0], W.fade[1], x);
  if (!(t > 0)) return 0;
  const [wx, wz] = W.wind;
  const u = x * wx + z * wz, v = -x * wz + z * wx;
  const warp = 7.5 * Math.sin(v * 0.043 + 1.3) + 3.5 * Math.sin(v * 0.11 + u * 0.021) + 2 * Math.sin(v * 0.23 - 0.4);
  const f = frac((u + warp) / W.lam);
  const pan = panK281(x, z);
  let h = ampAt(x, z) * profile(f, W.skew) * (1 - pan);
  h += W.cross * (0.5 + 0.5 * Math.sin(x * 0.19 - z * 0.27 + 0.8 * Math.sin(z * 0.05))) * (1 - pan) * (0.4 + 0.6 * sstep(-0.2, 0.6, Math.sin(u * 0.03 + 1.7)));
  const S = W.star, sd = Math.hypot(x - S.x, z - S.z);
  if (sd < S.r * 3) {
    const g = Math.exp(-(sd / S.r) * (sd / S.r)), arm = 1 + 0.25 * Math.sin(Math.atan2(z - S.z, x - S.x) * 3 + 0.4) * sstep(0, S.r * 0.8, sd);
    const b = S.h * g * arm;
    h = h * (1 - 0.85 * sstep(0.15, 0.7, g)) + b;
  }
  const lift = Math.min(W.liftMax, Math.max(0, x - W.fade[0]) * W.lift);
  h += lift - 0.6 * pan;
  const v2 = h * t;
  return Number.isFinite(v2) ? v2 : 0;
}
const D285W = !(Q281 && (Q281.get('desert285') === '0' || Q281.get('desert283') === '0'));
export const RIM287 = {
  h: [8.2, 13.6],
  slope: 0.6,
  hollow: 1.3,
  round: 2.6,
  lee: [0.42, 18],
  kink: 0.5,
  great: { z: 2, w: 34, x: [296, 340], h: 19.6, run: 19 },
  pad: 34,
  apron: Q281 && Q281.get('apron287') === '0' ? 0 : 200, apronRise: 70, apronH: 12, apronX: [96, 130],
};
const D287W = !(Q281 && (Q281.get('desert287') === '0' || Q281.get('desert285') === '0' || Q281.get('desert283') === '0'));
const smin287 = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export function crest287(x, z) {
  const P = RIM287, G = P.great;
  const n = 0.5 + 0.34 * Math.sin(x * 0.031 + 0.6) * Math.sin(z * 0.027 + 1.1) + 0.16 * Math.sin(x * 0.083 - z * 0.071 + 2.0);
  let h = P.h[0] + (P.h[1] - P.h[0]) * clamp(n, 0, 1), run = h / P.slope;
  const g = Math.exp(-(((z - G.z) / G.w) ** 2)) * sstep(G.x[0], G.x[1], x);
  if (g > 0) { h += (G.h - h) * g; run += (G.run - run) * g; }
  return [h, run];
}
export function rim287(x, z, dE, dS, dN, west) {
  const W = WIDE281, R = W.rim, P = RIM287;
  const kN = sstep(W.north[0], W.north[1], x);
  const dMax = Math.max(dE, dS, kN > 0 ? dN : -1);
  const vW = west > 0 ? R.h * west * (1 + 0.18 * Math.sin(x * 0.09 + z * 0.07) * Math.sin(z * 0.11 - x * 0.05 + 1.3)) : 0;
  if (!(dMax > 0)) return Number.isFinite(vW) ? Math.max(0, vW) : 0;
  const [hc, run] = crest287(x, z);
  const face = (d) => { if (!(d > 0)) return 0; const u = Math.sqrt(d * d + P.kink * P.kink) - P.kink; return Math.max(0, smin287(hc * Math.pow(Math.min(1.4, u / run), P.hollow), hc, P.round)); };
  const e = face(dE), s = face(dS), nn = face(dN) * kN;
  let v = Math.pow(e ** 1.7 + s ** 1.7 + nn ** 1.7, 1 / 1.7);
  v = Math.min(v, hc * 1.12);
  v *= 1 - P.lee[0] * sstep(0, P.lee[1], dMax - run - 1);
  if (vW > 0) v = Math.pow(v ** 2.5 + vW ** 2.5, 0.4);
  return Number.isFinite(v) ? Math.max(0, v) : 0;
}
export function rimDes281(x, z) {
  const W = WIDE281;
  if (!W.on || !(x > W.north[0]) || !Number.isFinite(x + z)) return 0;
  const R = W.rim, A = W.walk;
  const jx = R.jit * (0.5 + 0.5 * Math.sin(z * 0.047 + 0.3) * Math.sin(z * 0.013 + 1.9));
  const jz = R.jit * (0.5 + 0.5 * Math.sin(x * 0.051 + 2.2) * Math.sin(x * 0.017 + 0.5));
  const west = sstep(0, R.w * 0.5, W.west[0] - x) * sstep(0, 4, W.west[1] - z);
  if (D287W) return rim287(x, z, x - (A.x1 + 2 + jx), (A.z0 - 2 - jz) - z, z - (A.z1 + 2 + jz), west);
  const east = sstep(0, R.w, x - (A.x1 + 2 + jx));
  const south = sstep(0, R.w, (A.z0 - 2 - jz) - z);
  const north = sstep(0, R.w, z - (A.z1 + 2 + jz)) * sstep(W.north[0], W.north[1], x);
  let k = Math.max(east, south, north, west);
  if (!(k > 0)) return 0;
  if (D285W && k < 1) k = Math.min(1, Math.pow(east ** 2.5 + south ** 2.5 + north ** 2.5 + west ** 2.5, 0.4));
  const crest = 1 + 0.18 * Math.sin(x * 0.09 + z * 0.07) * Math.sin(z * 0.11 - x * 0.05 + 1.3);
  const v = R.h * k * crest;
  return Number.isFinite(v) ? Math.max(0, v) : 0;
}
export function desertOpen281(x, z, pad = 0) {
  const W = WIDE281, A = W.walk;
  if (!W.on || !Number.isFinite(x + z)) return false;
  if (x > A.x1 + 1.5 + pad || z < A.z0 - 1.5 - pad || z > A.z1 + 1.5 + pad) return false;
  if (x < W.back[1] - 4 - pad) {
    return x > W.x0 - 1 - pad && passKeep281(z) < 0.5;
  }
  if (x < W.west[0] + 1.5 + pad && z < W.west[1] + 1.5 + pad) return false;
  return true;
}
export const inDesert281 = (x) => WIDE281.on && x > WIDE281.x0;
export function desertBounds281(out) {
  const A = WIDE281.walk;
  out.minX = A.x0 - 3; out.maxX = A.x1; out.minZ = A.z0; out.maxZ = A.z1;
  return out;
}
export function desertK281(x, z) {
  const W = WIDE281;
  if (!W.on || !Number.isFinite(x + z)) return 0;
  x = air360(x, z);
  return (DOOR321.on && z < (WAY386.on ? 150 : 100) ? sstep(W.x0 - 6, W.x0 + 24, x) : sstep(W.x0 + 6, W.x0 + 40, x)) * (1 - outerK297(x));
}
