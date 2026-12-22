import { SWIM238 } from './swim238.js';
import { EASE345 } from './set345.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const DIVE330 = {
  on: SWIM238.on && !/[?&](dive330|sea329)=0\b/.test(Q),
  need: 1.7,
  clear: 0.72,
  sink: 1.35, rise: 1.6, float: 0.95, spent: 1.9, accel: 3.4,
  speed: 1.75, fast: 2.7,
  breath: 45, hurry: 1.5, back: 15, warn: 12, again: 0.4,
  under: 0.35,
  wall: 1.1,
  lens: { down: 0.7, up: 0.36, under: 0.5, swell: 0.16, rate: 7 },
};
export const LIVE330 = { max: DIVE330.breath, d: 0, vy: 0, under: false, breath: DIVE330.breath, out: false, float: false, tilt: 0, k: 0, lens: false, shift: 0, t: 0, room: 0,
  n: { dives: 0, surfaces: 0, spent: 0, plunges: 0, deepest: 0, longest: 0 } };
export function diveReset330() { const L = LIVE330; L.breath = L.max; L.d = 0; L.vy = 0; L.under = false; L.out = false; L.float = false; L.tilt = 0; L.k = 0; L.t = 0; L.room = 0; }
export const diveRoom330 = (depth) => (fin(depth) >= DIVE330.need ? fin(depth) - DIVE330.clear : 0);
export function divePlunge330(vy, depth) {
  const L = LIVE330, r = diveRoom330(depth);
  if (!DIVE330.on || !(vy < -4) || !(r > 0)) return false;
  L.d = 0.1; L.vy = Math.max(-7, vy * 0.62); L.float = true; L.n.plunges++;
  return true;
}
export function diveStep330(dt, depth, down, up, fast, L = LIVE330) {
  const C = DIVE330, room = diveRoom330(depth);
  let ev = '';
  if (!C.on || !(dt > 0)) return ev;
  dt = Math.min(dt, 0.1);
  if (down || up) L.float = L.float && !down && !up;
  const want = L.d > 0.02 && L.out ? C.spent : down && !L.out ? (room > 0 ? -C.sink : 0) : up ? C.rise : L.float ? C.float : 0;
  L.vy += (want - L.vy) * (1 - Math.exp(-C.accel * dt));
  if (Math.abs(L.vy) < 1e-3) L.vy = 0;
  L.d -= L.vy * dt;
  if (!(L.d > 0)) { L.d = 0; if (L.vy > 0) L.vy = 0; L.float = false; }
  if (L.d > room) { L.d = room; if (L.vy < 0) L.vy = 0; }
  L.room = room;
  const was = L.under;
  L.under = was ? L.d > C.under * 0.45 : L.d > C.under;
  if (L.under) {
    const b = L.breath;
    L.t += dt; L.breath = Math.max(0, L.breath - dt * (fast ? C.hurry : 1) * EASE345.st);
    if (L.breath <= 0 && !L.out) { L.out = true; L.n.spent++; ev = 'spent'; } else if (b > C.warn && L.breath <= C.warn) ev = 'warn';
    if (L.d > L.n.deepest) L.n.deepest = L.d; if (L.t > L.n.longest) L.n.longest = L.t;
  } else { L.breath = Math.min(L.max, L.breath + C.back * dt); if (L.d < 0.1 && L.breath > L.max * C.again) L.out = false; L.t = 0; }
  if (L.under && !was) { L.n.dives++; ev = 'down'; } else if (!L.under && was) { L.n.surfaces++; ev = 'up'; }
  L.k = sstep(0.04, 0.6, L.d);
  L.tilt += (clamp(-L.vy / C.sink, -1, 1) - L.tilt) * (1 - Math.exp(-5 * dt));
  return ev;
}
export const diveSpeed330 = (fast, rise = 0) => (fast ? DIVE330.fast : DIVE330.speed) * (fin(rise) > DIVE330.wall ? clamp(DIVE330.wall / rise, 0.12, 1) : 1);
export function divePose330(P, p, k, L = LIVE330) {
  const w = clamp(fin(L.k), 0, 1);
  if (!(w > 0)) return P;
  const u = fin(p) - Math.floor(fin(p)), kk = clamp(fin(k), 0, 1), T = 2 * Math.PI, s1 = Math.sin(T * u), t = clamp(fin(L.tilt), -1, 1), m = Math.max(kk, Math.abs(t));
  const pitch = (0.95 + 0.35 * t) + (1.5 + 0.72 * t - (0.95 + 0.35 * t)) * m;
  const pull = u < 0.42 ? sstep(0, 1, u / 0.42) : 1 - sstep(0, 1, (u - 0.42) / 0.5);
  const to = (key, v) => { P[key] = fin(P[key]) + (v - fin(P[key])) * w; };
  to('hipsRX', pitch); to('hipsRY', 0.05 * s1 * m); to('torsoX', 0.04 + 0.07 * s1); to('torsoY', -0.1 * s1 * m); to('torsoZ', 0.06 * s1);
  to('headX', Math.max(-0.95, -(pitch + 0.04) + 0.8)); to('headY', 0.05 * s1);
  const ax = -2.85 + 2.5 * pull, sc = -1.15 + 0.3 * s1;
  to('armLX', sc + (ax - sc) * m); to('armLZ', (-0.35 - 0.25 * s1) * (1 - m) + (-0.08 - 0.8 * Math.sin(Math.PI * pull) * (u < 0.42 ? 1 : 0.3)) * m);
  to('armRX', -0.1 + 0.08 * s1); to('armRZ', 0.22);
  const kick = 0.16 + 0.16 * m, f = Math.sin(T * 3 * u);
  to('legLX', -0.05 + kick * f); to('legRX', -0.05 - kick * f); to('legLZ', -0.04); to('legRZ', 0.04);
  return P;
}
export const THRUST330 = { t: 0.5, hit: 0.14, cd: 0.8, lunge: 1.5 };
export function thrustPose330(P, t) {
  const e = t < 0.11 ? sstep(0, 0.11, t) : 1 - sstep(0.24, THRUST330.t, t), to = (key, v) => { P[key] = fin(P[key]) + (v - fin(P[key])) * e; };
  to('armRX', -2.85); to('armRZ', 0.06); to('handRX', 1.5); to('torsoY', 0.5); to('torsoZ', -0.15); to('armLX', -0.5); to('legLX', 0.1); to('legRX', -0.18);
  return P;
}
export function diveLens330(y, W, still, depth, dt, L = LIVE330) {
  const C = DIVE330.lens;
  if (!DIVE330.on || !Number.isFinite(y + W + still)) { L.lens = false; L.shift = 0; return y; }
  if (L.lens ? L.d < C.up || depth < 0.6 : L.d > C.down && depth > 0.9) L.lens = !L.lens;
  const top = W + SWIM238.cam.over, want = L.lens ? Math.min(y, still - C.under, W - C.swell) : depth > 0.02 && y < top ? top : y;
  L.shift += (want - y - L.shift) * (1 - Math.exp(-C.rate * Math.max(0, Math.min(0.1, dt))));
  const out = y + L.shift;
  if (!L.lens && depth > 0.02 && L.d < 0.05 && out < top) { L.shift = top - y; return top; }
  return out;
}
