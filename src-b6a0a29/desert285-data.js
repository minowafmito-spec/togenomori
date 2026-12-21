import { DESERT283 } from './desert283-data.js';
import { WIDE281 } from './wide281.js';
import { outerDry297 } from './land297-run.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
export const DESERT285 = {
  on: DESERT283.on && flag('desert285'),
  body: {
    file: 'suna285', mesh: 'Suna285Body', len: 2.6, seg: 18, head: 0.45,
    a: [[-0.12, 0.150], [0.0, 0.168], [0.14, 0.162], [0.30, 0.200], [0.46, 0.265], [0.75, 0.325], [1.05, 0.340], [1.30, 0.305], [1.53, 0.245], [1.75, 0.195], [2.05, 0.160], [2.30, 0.118], [2.50, 0.070], [2.60, 0.030]],
    b: [[-0.12, 0.105], [0.0, 0.122], [0.14, 0.120], [0.30, 0.140], [0.46, 0.170], [0.75, 0.195], [1.05, 0.205], [1.30, 0.185], [1.53, 0.160], [1.75, 0.140], [2.05, 0.120], [2.30, 0.090], [2.50, 0.055], [2.60, 0.026]],
    belly: 0.72, clear: 0.02,
    girdle: [3, 10],
    pivot: 6,
    sole: 0.052,
    reach: 0.975,
    step: { far: 0.12, farSpeed: 0.03, farMax: 0.07, lead: 0.04, leadSpeed: 0.05, leadMax: 0.13, travel: 0.11, t: [0.06, 0.2], lift: 0.07 },
    rough: 0.62, normal: 1.25, aniso: 8, tint: [0.84, 0.7, 0.62],
  },
  pose: {
    wave: [0.03, 0.055],
    walkLift: 0.035,
    rear: 0.85,
    rearRush: 0.62,
    throat: [0.55, 1.05, 0.3],
    throatPulse: [0.12, 9],
    coil: { side: 0.6, lift: 0.46, quiver: 0.035, hz: 17, from: 0.42 },
    whip: { over: -0.85, settle: 4.5, lift: 0.14 },
    look: 0.75,
    breathe: [0.022, 1.7],
    flinch: { side: 0.16, t: 0.34, hz: 30 },
    death: { thrash: 0.28, settle: 1.0, sink: 0.03, roll: 1.42 },
  },
  hump: { rings: 13, arc: 7, w: [0.2, 1.75], h: [0.2, 0.34], fins: 7, fin: [0.11, 0.2], furrow: 0.07, spray: [5, 16], rumble: [0.05, 0.16] },
  hit: { mul: 1, openAdd: 0.02, spark: [6, 12], fleck: [4, 7], grain: [8, 14], sand: [2, 4], blood: [5, 9] },
  read: { at: [15, 8], want: 0.35 },
  sand: {
    ripple: [[0.42, 0.5], [0.12, 0.7]], warp: [0.5, 0.09, 0.13, 0.6], breaks: 0.42, fade: [[4, 15], [1.5, 6.5]],
    mid: { drift: [7.5, 0.085], crest: 0.11, lee: 0.2, sparkle: 0.05 },
    prints: { n: 40, every: 0.72, life: 90, size: [0.15, 0.3], depth: 0.22 },
  },
  far: {
    R: 262, down: 0.03, up: 0.3, eye: 2.5,
    layers: [[0.12, 0.12, 9, 0.56, 11, [0.2, 0.24, 0.42], 0.25], [0.1, 0.09, 13, 0.68, 23, [0.28, 0.25, 0.33], 0.5], [0.08, 0.065, 17, 0.8, 37, [0.36, 0.26, 0.2], 0.62], [0.055, 0.045, 23, 0.9, 53, [0.42, 0.29, 0.16], 0.55]],
    shade: [0.62, 0.66, 0.82], night: [0.05, 0.06, 0.09], mirage: 0.01, haze: 0.3, strata: 0.045,
  },
  ao: { bias: 0.03 },
  haze: { day: 0xd8bd90, dayK: 0.86 },
  heat: { k: 0.3, near: 70, far: 210 },
  glare: { k: 0.5, size: 0.7, into: 4 },
  trees: { file: 'deadtree285', names: ['DeadTree285A', 'DeadTree285B', 'DeadTree285C'], at: [[112, 62, 1.0, 0], [128, -18, 1.15, 1], [176, 40, 1.05, 2], [204, -60, 0.9, 0], [236, 30, 1.2, 1], [286, 18, 1.0, 2], [150, 78, 0.85, 1], [262, -78, 1.05, 0], [122, 14, 0.8, 2], [164, 6, 0.95, 0]], collider: 0.28 },
  hares: { kind: 'hare', tint: [1.5, 1.32, 1.0], zones: [{ centre: [96, 40], radius: 7, count: 2 }, { centre: [122, 34], radius: 8, count: 3 }, { centre: [170, 52], radius: 9, count: 2 }] },
  birds: { n: 5, r: [14, 26], h: [26, 40], speed: 7.5, span: 2.3, flap: 0.12 },
  tracks: { from: [86, 37], width: 1.15, every: 0.8, sway: 3.2, fadeIn: 10, gap: [0.16, 0.34] },
  audio: { rumble: { gain: 0.16, near: 5, far: 34, hz: [38, 64] }, wind: 1, step: 2.6, cap: 0.6, crunch: 1.2, bed: 0.4 },
  snag: { x: 52, z: 35.5, r: 3, stores: 0.36, behind: 0.8, dist: 1.4, turns: [3.5, 3.9, 3.1, 4.3, 2.7], keep: [[50.1, 35.5, 1.1], [51.8, 36.4, 1.5]] },
};
export function prof285(keys, s) {
  const n = keys.length;
  if (!(s > keys[0][0])) return keys[0][1];
  if (s >= keys[n - 1][0]) return keys[n - 1][1];
  for (let i = 1; i < n; i++) if (s <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); }
  return keys[n - 1][1];
}
export const rad285 = (t, B = DESERT285.body) => prof285(B.a, clamp(fin(t), 0, 1) * B.len);
export const high285 = (t, B = DESERT285.body) => prof285(B.b, clamp(fin(t), 0, 1) * B.len);
export function lift285(t, roll = 0, B = DESERT285.body) {
  const a = rad285(t, B), b = high285(t, B), up = b * B.belly + B.clear;
  const c = Math.abs(Math.cos(fin(roll))), s = Math.abs(Math.sin(fin(roll)));
  const under = Math.cos(fin(roll)) >= 0 ? up : b + B.clear;
  return Math.hypot(under * c, (a * 0.92 + B.clear) * s);
}
export function ik285(S, A, lU, lL, P, out = [0, 0, 0, 0, 0, 0], reach = DESERT285.body.reach) {
  const dx = A[0] - S[0], dy = A[1] - S[1], dz = A[2] - S[2];
  const d = Math.hypot(dx, dy, dz) || 1e-6;
  const dc = clamp(d, Math.abs(lU - lL) + 1e-4, (lU + lL) * reach);
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const a = (lU * lU - lL * lL + dc * dc) / (2 * dc), h = Math.sqrt(Math.max(0, lU * lU - a * a));
  const pd = P[0] * ux + P[1] * uy + P[2] * uz;
  let qx = P[0] - ux * pd, qy = P[1] - uy * pd, qz = P[2] - uz * pd, ql = Math.hypot(qx, qy, qz);
  if (ql < 1e-6) { qx = uy; qy = -ux; qz = 0; ql = Math.hypot(qx, qy, qz); if (ql < 1e-6) { qx = 1; qy = 0; qz = 0; ql = 1; } }
  out[0] = S[0] + ux * a + qx / ql * h; out[1] = S[1] + uy * a + qy / ql * h; out[2] = S[2] + uz * a + qz / ql * h;
  out[3] = S[0] + ux * dc; out[4] = S[1] + uy * dc; out[5] = S[2] + uz * dc;
  return out;
}
export function gait285(speed, G = DESERT285.body.step) {
  const v = Math.max(0, fin(speed));
  return {
    far: G.far + Math.min(G.farMax, v * G.farSpeed),
    lead: Math.min(G.leadMax, G.lead + v * G.leadSpeed),
    t: clamp(G.travel / Math.max(0.3, v), G.t[0], G.t[1]),
  };
}
export const mayStep285 = (k, air) => !air[k ^ 1] && !air[k ^ 2];
export function tail285(state, u, t, now = 0, out = [0, 0], P = DESERT285.pose) {
  const C = P.coil, g = Math.pow(sstep(C.from, 1, fin(t)), 1.5);
  let side = 0, lift = 0;
  if (state === 'tellT') {
    const k = sstep(0, 0.55, fin(u));
    side = C.side * k * g; lift = C.lift * k * g + C.quiver * k * g * Math.sin(fin(now) * C.hz * 6.2832);
  } else if (state === 'whip') {
    const k = 1 + (P.whip.over - 1) * sstep(0.08, 0.85, fin(u));
    side = C.side * k * g; lift = (C.lift * (1 - sstep(0, 0.35, fin(u))) + P.whip.lift * Math.sin(Math.PI * clamp(fin(u), 0, 1))) * g;
  } else if (state === 'wrec') {
    side = C.side * P.whip.over * Math.exp(-fin(u) * P.whip.settle) * g;
  }
  out[0] = side; out[1] = lift;
  return out;
}
export function rearRush285(state, u, P = DESERT285.pose) {
  if (state === 'tellR') return P.rearRush * sstep(0, 0.6, fin(u));
  if (state === 'rush') return P.rearRush * (1 - sstep(0, 0.25, fin(u))) - 0.12 * sstep(0.1, 0.4, fin(u));
  return 0;
}
export function throat285(puff, now = 0, telling = false, out = [1, 1, 1], P = DESERT285.pose) {
  const p = clamp(fin(puff), 0, 1) * (telling ? 1 + P.throatPulse[0] * Math.sin(fin(now) * P.throatPulse[1]) : 1);
  out[0] = 1 + P.throat[0] * p; out[1] = 1 + P.throat[1] * p; out[2] = 1 + P.throat[2] * p;
  return out;
}
export function stop285(base, extra, killAdd, killed, opening, H = DESERT285.hit) {
  return (fin(base) + Math.max(0, fin(extra))) * H.mul + (killed ? fin(killAdd) : 0) + (opening ? H.openAdd : 0);
}
export const count285 = (r, c, k = 1) => Math.round((r[0] + (r[1] - r[0]) * clamp(fin(c), 0, 1)) * k);
export function edge285(pairs) {
  let d = 0, g = 0, n = 0;
  for (const p of pairs || []) { if (!Number.isFinite(p[0] + p[1])) continue; d += Math.abs(p[0] - p[1]); g += p[1]; n++; }
  return n && g > 0 ? d / g : 0;
}
export function rippleFade285(d, set = 0, S = DESERT285.sand) { const f = S.fade[set ? 1 : 0]; return 1 - sstep(f[0], f[1], fin(d)); }
export const printDue285 = (walked, onSand, P = DESERT285.sand.prints) => !!onSand && fin(walked) >= P.every;
export const printAlpha285 = (age, P = DESERT285.sand.prints) => clamp(1 - sstep(P.life * 0.6, P.life, fin(age)), 0, 1);
export function bird285(i, time, lair = DESERT283.beast.lair, B = DESERT285.birds, out = [0, 0, 0, 0, 0]) {
  const f = ((i * 0.618034) % 1), r = B.r[0] + (B.r[1] - B.r[0]) * f, h = B.h[0] + (B.h[1] - B.h[0]) * ((i * 0.381966 + 0.2) % 1);
  const dir = i % 2 ? -1 : 1, a = dir * fin(time) * B.speed / r + i * 2.399;
  out[0] = lair[0] + Math.sin(a) * r + 3 * Math.sin(fin(time) * 0.05 + i); out[1] = h + 1.5 * Math.sin(fin(time) * 0.21 + i * 1.7); out[2] = lair[1] + Math.cos(a) * r;
  out[3] = a + dir * Math.PI / 2; out[4] = -dir * 0.32;
  return out;
}
export function tracks285(T = DESERT285.tracks, lair = DESERT283.beast.lair) {
  const out = [], dx = lair[0] - T.from[0], dz = lair[1] - T.from[1], L = Math.hypot(dx, dz), n = Math.max(2, Math.round(L / T.every));
  for (let i = 0; i <= n; i++) {
    const u = i / n, w = T.sway * Math.sin(u * 9.5) * Math.sin(Math.PI * u) + 0.6 * T.sway * Math.sin(u * 23 + 1.3) * Math.sin(Math.PI * u);
    out.push([T.from[0] + dx * u - dz / L * w, T.from[1] + dz * u + dx / L * w]);
  }
  return out;
}
export const sand285 = (x, z) => DESERT285.on && Number.isFinite(x + z) && x > WIDE281.seam - 2 && outerDry297(x, z);
export const SCORE285 = [
  'ground', 'light / sky', 'far view', 'props', 'sound', 'camera / controls', 'prey look', 'prey behaviour / tells', 'hit feel', 'reward', 'save', 'low quality',
];
