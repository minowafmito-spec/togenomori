import { RIVER253, riverFlow253 } from './river253.js';
const Q254 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const RIVER254 = {
  on: RIVER253.on && !/[?&]river254=0\b/.test(Q254),
  chute: { lip: 0.3, tail: 0.34, up: 7, down: 8, tongue: [-1.0, 0.7], v: 0.22, side: 2.5, trough: [0.12, 0.85, 0.3], hump: [0.22, 1.5, 0.45] },
  hull: { heave: 1, bury: 0.08, ease: 14, splash: 16, foam: 6 },
  ford: { c: [-4, 167], u: [0.7, 0.714] },
  spray: { every: 0.12, n: 2, size: 3, slap: [0.45, 0.9], slapN: 4 },
  curl: { from: 0.7, to: 2.6, rough: 0.6, max: 0.95 },
  put: { land: [-13, 150], water: [-20.5, 155], want: 0.11, yaw: -0.12, old: [-22.84, 147.86], oldR: 0.6 },
  path: [-6, 145.5],
  heron: { speed: 6.5, up: 4.2, stagger: 0.35, flap: 11, again: 6,
    sets: [null, [[-52.6, 127.2], [-51.2, 129.4], [-50.2, 131.4]], [[-34.6, 152.8], [-32.6, 153.8], [-30.6, 154.7]]] },
  bundle: { cloth: [0.62, 0.56, 0.44], rope: [0.11, 0.08, 0.05], scale: 0.85, near: 12, every: 2.2, size: 0.32, reach: 3.3 },
  cam: { lead: 0.35, ahead: 9, bend: 0.55, cap: 0.38, low: 0.16, pitch: 0.035, follow: 1.15 },
  steady: 0.42,
  n: { flights: 0, landed: 0, splashes: 0, curls: 0, glints: 0, spared: 0, moved: 0, nan: 0 },
};
let FRAMES = null;
export function chuteFrames254() {
  if (FRAMES) return FRAMES;
  const F = {}, out = [];
  for (const c of RIVER253.chutes) {
    let ux = 0, uz = 1;
    if (riverFlow253(c.x, c.z, F) && F.v > 1e-3) { ux = F.x / F.v; uz = F.z / F.v; }
    out.push({ id: c.id, x: c.x, z: c.z, ux, uz, r: c.r, h: c.id === 'lip' ? RIVER254.chute.lip : RIVER254.chute.tail });
  }
  FRAMES = out;
  return out;
}
export function chuteProfile254(s, h) {
  const C = RIVER254.chute, a = 0.45 * h, b = h - a, sv = fin(s, 99);
  let y = a * sstep(-C.up, C.tongue[0], sv) - h * sstep(C.tongue[0], C.tongue[1], sv) + b * sstep(C.tongue[1] + 0.4, C.down, sv);
  const tr = (sv - C.trough[1]) / C.trough[2], hu = (sv - C.hump[1]) / C.hump[2];
  y += -C.trough[0] * h * Math.exp(-tr * tr) + C.hump[0] * h * Math.exp(-hu * hu);
  return Number.isFinite(y) ? y : 0;
}
export function chuteAt254(x, z, out) {
  out.s = 99; out.w = 0; out.h = 0; out.id = '';
  if (!Number.isFinite(x + z)) return out;
  const C = RIVER254.chute, Fs = chuteFrames254();
  let best = 1e9;
  for (let i = 0; i < Fs.length; i++) {
    const f = Fs[i], dx = x - f.x, dz = z - f.z, s = dx * f.ux + dz * f.uz, lat = Math.abs(dx * f.uz - dz * f.ux);
    if (s < -C.up - 1 || s > C.down + 1 || lat > f.r + C.side) continue;
    const d = Math.abs(s) + lat * 0.5;
    if (d >= best) continue;
    best = d;
    out.s = s + C.v * lat; out.w = 1 - sstep(f.r, f.r + C.side, lat); out.h = f.h; out.id = f.id;
  }
  return out;
}
const CA = { s: 99, w: 0, h: 0, id: '' };
export function chuteSurf254(x, z) {
  if (!RIVER254.on) return 0;
  chuteAt254(x, z, CA);
  if (!(CA.w > 0)) return 0;
  const y = chuteProfile254(CA.s, CA.h) * CA.w;
  return Number.isFinite(y) ? y : 0;
}
export function hullOnSurf254(x, z, yaw, ends, out) {
  out.y = 0; out.pitch = 0;
  if (!RIVER254.on || !Number.isFinite(x + z + yaw + ends)) return out;
  const fx = Math.sin(yaw) * ends, fz = Math.cos(yaw) * ends;
  const yb = chuteSurf254(x + fx, z + fz), ys = chuteSurf254(x - fx, z - fz), ym = chuteSurf254(x, z);
  out.y = (yb + ys) * 0.25 + ym * 0.5;
  out.pitch = clamp(Math.atan2(ys - yb, 2 * ends), -0.3, 0.3);
  if (!Number.isFinite(out.y + out.pitch)) { out.y = 0; out.pitch = 0; }
  return out;
}
const FL4 = {};
export function waterAttr254(x, z, out, k = 0) {
  out[k] = 0; out[k + 1] = 99; out[k + 2] = 0; out[k + 3] = 0;
  if (!Number.isFinite(x + z)) return out;
  if (riverFlow253(x, z, FL4)) out[k] = Math.round(fin(FL4.v, 0) * 100) / 100;
  chuteAt254(x, z, CA);
  if (CA.w > 0) { out[k + 1] = CA.s; out[k + 2] = CA.w * CA.h / RIVER254.chute.tail; }
  return out;
}
export function camLead254(w, bend, f) {
  const C = RIVER254.cam;
  if (!(fin(f, 0) > 0.8)) return 0;
  const k = sstep(0.8, 2, f);
  let a = fin(w, 0) * C.lead;
  if (Number.isFinite(bend)) a += clamp(bend, -1.2, 1.2) * C.bend;
  return clamp(a * k, -C.cap, C.cap);
}
export function heronSet254(x, z, from, rookBirds) {
  const L = RIVER254.heron.sets;
  let best = -1, bd = -1;
  for (let i = 0; i < L.length; i++) {
    if (i === from) continue;
    const s = L[i] || rookBirds;
    if (!s || !s.length) continue;
    const m = s[Math.floor(s.length / 2)], d = Math.hypot(m[0] - fin(x, 0), m[1] - fin(z, 0));
    if (d > bd) { bd = d; best = i; }
  }
  return best;
}
export function heronArc254(u, y0, y1, up) {
  const t = clamp(fin(u, 1), 0, 1);
  const y = y0 + (y1 - y0) * sstep(0, 1, t) + up * Math.pow(Math.sin(Math.PI * t), 0.75);
  return Number.isFinite(y) ? y : fin(y1, 0);
}
export function oldPutIn254(c) {
  if (!RIVER254.on || !c || !Number.isFinite(c.x + c.z)) return false;
  const P = RIVER254.put;
  return Math.hypot(c.x - P.old[0], c.z - P.old[1]) < P.oldR;
}
