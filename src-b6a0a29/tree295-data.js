const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const TREE295 = {
  on: !/[?&]tree295=0\b/.test(Q),
  minR: 0.07,
  rise: 2.2,
  seatRise: 1.1,
  hold: { press: 0.3, run: 1.4, lock: 2.6, face: 0.76, faceRun: 0.9, reach: 0.12, standoff: 0.27, chest: 0.95 },
  leap: 4.2,
  seatHold: 0.35,
  sp: {
    Beech: { top: 7.8, o: [[0.25, -0.1, 0.03, 0.55], [0.75, -0.08, 0.02, 0.32], [1.25, -0.07, 0.01, 0.27], [2.75, -0.04, 0.03, 0.27], [3.75, -0.03, 0.03, 0.255], [4.75, -0.04, 0.03, 0.24], [5.75, -0.05, 0.03, 0.22], [6.75, -0.07, 0.03, 0.2], [7.25, -0.08, 0.02, 0.2], [7.75, -0.07, 0.03, 0.29], [8.25, -0.1, 0.03, 0.22], [8.75, -0.09, 0.03, 0.19], [9.75, -0.09, 0.04, 0.3]] },
    Broadleaf: { top: 1.7, seat: [-0.06, 2.5, 0.05, 0.34], o: [[0.25, -0.02, 0, 0.72], [0.75, -0.04, -0.01, 0.45], [1.25, -0.06, 0, 0.39], [1.75, -0.08, 0, 0.39], [2.25, -0.06, 0.06, 0.47], [2.75, -0.08, 0.1, 0.5]] },
    Pine: { top: 3.0, o: [[0.25, -0.01, 0, 0.18], [0.75, -0.01, -0.01, 0.165], [1.25, -0.01, -0.01, 0.155], [2.25, -0.01, 0, 0.15], [3.25, 0, -0.01, 0.13], [4.25, -0.02, 0, 0.12]] },
    Birch: { top: 2.7, o: [[0.25, -0.01, 0.01, 0.15], [0.75, -0.01, 0.01, 0.125], [1.25, -0.02, 0, 0.105], [1.75, -0.03, 0, 0.095], [2.25, -0.07, 0, 0.09], [2.75, -0.15, -0.03, 0.085], [3.25, -0.09, -0.02, 0.08], [3.75, -0.03, 0.01, 0.09]] },
    DeadSnag: { top: 4.2, o: [[0.25, -0.06, 0.03, 0.46], [0.75, -0.09, 0.05, 0.33], [1.25, -0.09, 0.11, 0.285], [1.75, -0.08, 0.12, 0.255], [2.25, -0.07, 0.12, 0.235], [2.75, -0.06, 0.1, 0.245], [3.25, -0.09, 0.07, 0.22], [3.75, -0.06, 0.01, 0.21], [4.25, -0.04, -0.06, 0.205], [4.75, 0.03, -0.22, 0.21], [5.25, 0.07, -0.43, 0.205]] },
  },
  plunge: { min: 1.6, v0: 3.4, gap: 1.8, back: 2.2, reach: 0.6, pull: 4.5, bend: 14, speed: 7, turn: 13, cut: 0.13, k: 0.09, free: 1, max: 1.8, tap: 0.6 },
  gap: { r: [1.0, 1.45], edge: [0.6, 1.35], wide: 2.4, y: 1.0, rate: 6, trunk: [0.5, 1.15], veil: 0.06, open: 14, core: 0.2 },
  view: { from: 1.8, per: 5, max: 40, high: 8.6 },
  at: null,
  aloft: 0,
  fall: false,
  jolt: { drop: 0.55, t: 0.28, low: 2.1 },
  unseen: 2.6,
  n: { holds: 0, tops: 0, seats: 0, leaps: 0, plunges: 0, hits: 0, misses: 0, jolts: 0 },
};
const O4 = [0, 0, 0];
function outline(o, y) {
  let i = 0;
  while (i < o.length - 2 && y > o[i + 1][0]) i++;
  const a = o[i], b = o[i + 1], k = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
  O4[0] = a[1] + (b[1] - a[1]) * k; O4[1] = a[2] + (b[2] - a[2]) * k; O4[2] = a[3] + (b[3] - a[3]) * k;
}
export function trunkAt295(t, Y, out) {
  out.ok = false;
  const S = t && TREE295.sp[t.sp], e = t && t.e;
  if (!S || !e || !(e[5] > 1e-3) || !fin(Y)) return out;
  let y = (Y - e[13]) / e[5];
  for (let q = 0; q < 2; q++) { outline(S.o, y); y = (Y - e[13] - e[1] * O4[0] - e[9] * O4[1]) / e[5]; }
  outline(S.o, y);
  out.x = e[0] * O4[0] + e[4] * y + e[8] * O4[1] + e[12];
  out.z = e[2] * O4[0] + e[6] * y + e[10] * O4[1] + e[14];
  out.r = O4[2] * Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  out.y = y;
  out.ok = fin(out.x + out.z + out.r) && out.r > 0.01;
  return out;
}
export function treeTop295(t) {
  const S = t && TREE295.sp[t.sp], e = t && t.e;
  if (!S || !e) return NaN;
  outline(S.o, S.top);
  return e[1] * O4[0] + e[5] * S.top + e[9] * O4[1] + e[13];
}
export function treeSeat295(t) {
  const S = t && TREE295.sp[t.sp], e = t && t.e;
  if (!S || !S.seat || !e) return null;
  const [x, y, z, r] = S.seat, k = Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  const o = { x: e[0] * x + e[4] * y + e[8] * z + e[12], y: e[1] * x + e[5] * y + e[9] * z + e[13], z: e[2] * x + e[6] * y + e[10] * z + e[14], r: r * k };
  return fin(o.x + o.y + o.z + o.r) ? o : null;
}
export function over295(d, up) {
  if (!TREE295.on || !(up > 1.4)) return d;
  return TREE295.fall ? d + 40 : TREE295.aloft ? Math.hypot(d, up * TREE295.unseen) : d;
}
export function viewMore295(h, W = TREE295.view) { return TREE295.on && TREE295.aloft && fin(h) && h > W.from ? (TREE295.at && TREE295.at.look > 0 && h > W.high ? TREE295.at.look : Math.min(W.max, h * W.per)) : 0; }
export function girth295(t) {
  const S = t && TREE295.sp[t.sp], e = t && t.e;
  if (!S || !e) return 0;
  outline(S.o, 1.25);
  return O4[2] * Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
}
export function canHold295(t, Y) {
  if (!TREE295.on || !(girth295(t) >= TREE295.minR)) return false;
  const s = treeSeat295(t), top = s ? s.y : treeTop295(t);
  return top - Y >= (s ? TREE295.seatRise : TREE295.rise);
}
export function fallTime295(y, vy, g, floor) {
  const h = y - floor;
  if (!fin(h + vy + g) || !(g > 0)) return 0;
  if (h <= 0 && vy <= 0) return 0;
  return (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * Math.max(0, h)))) / g;
}
export function plungeMul295(h, P = TREE295.plunge) {
  return fin(h) ? clamp(1 + P.k * Math.max(0, h - P.free), 1, P.max) : 1;
}
export function clearSpeed295(ox, oz, fx, fz, R, v0, g) {
  const l = Math.hypot(fx, fz), c = R * R - ox * ox - oz * oz;
  if (!(l > 1e-6) || !(c > 0) || !(v0 > 0) || !(g > 0)) return 0;
  const b = (ox * fx + oz * fz) / l;
  return (Math.sqrt(b * b + c) - b) / (0.9 * 2 * v0 / g);
}
export function plungeWay295(x, z, tx, tz, T, fx, fz, v0, out, gap = TREE295.plunge.gap, P = TREE295.plunge) {
  const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz);
  if (fin(d) && T > 0.05 && d > 1e-3 && (d - gap) / T <= P.speed) {
    const v = Math.max(-P.back, (d - gap) / T);
    out[0] = dx / d * v; out[1] = dz / d * v;
    return true;
  }
  const l = Math.hypot(fx, fz) || 1, v = Math.min(v0, P.speed);
  out[0] = fx / l * v; out[1] = fz / l * v;
  return false;
}
