import { BOW276 } from './bow276-data.js';
import { segSphere275, segEllipsoid275, segCapsule275 } from './bow275-data.js';
const Q277 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const BOW277 = {
  on: BOW276.on && !/[?&]bow277=0\b/.test(Q277),
  deer: {
    file: 'deer277', modelScale: 1.25,
    walkV: 0.35, runV: 2.86, boundV: 2.75, fade: 0.25,
    walkAt: 0.12, runAt: 2.2,
    rate: [0.55, 2.6],
    death: 'death', dieAt: 0.35,
    hit: { body: { c: [0, 0.56, -0.04], r: [0.16, 0.16, 0.46] }, vital: { c: [0, 0.5, 0.21], r: 0.11 }, neck: 0.1 },
  },
  limp: { bend: 0.55, dip: 0.04, roll: 0.08, head: 0.28, hitch: 0.4, stumbleW: 0.55, stumble: 0.6 },
  knee: { split: -0.07, hipBlend: 0.1, kneeBlend: 0.07, ankleBlend: 0.04, thin: 0.25 },
  blood: {
    size: [0.5, 0.78], pool: 4, poolSize: [0.85, 1.1], trod: 0.75, flat: 0.28, keep: 240,
    leaf: { top: [0.45, 0.7], size: [0.12, 0.2] },
    trunk: { size: [0.2, 0.32, 0.36, 0.62], second: 0.6 },
    fresh: 0xb0160c, glow: 0x7a0a04, lit: 0xb02010,
  },
  kill: { hold: 2.6, k: 0.85, rate: 5, zoom: 1, up: 0.55 },
};
export function clipFor277(state, speed, scale = 1, alive = true, D = BOW277.deer) {
  if (!alive) return { name: D.death, rate: 1 };
  const v = Math.max(0, fin(speed)), s = Math.max(0.2, fin(scale, 1));
  if (state === 'bound') return { name: 'bound', rate: clamp(v / (D.boundV * s), D.rate[0], D.rate[1]) };
  if (v > D.runAt) return { name: 'run', rate: clamp(v / (D.runV * s), D.rate[0], D.rate[1]) };
  if (v > D.walkAt) return { name: 'walk', rate: clamp(v / (D.walkV * s), D.rate[0], D.rate[1]) };
  if (state === 'graze') return { name: 'graze', rate: 1 };
  if (state === 'alert' || state === 'stamp') return { name: 'alert', rate: 1 };
  if (state === 'hurt') return { name: 'alert', rate: 1.4 };
  return { name: 'idle', rate: 1 };
}
export function limp277(u, on = 0, L = BOW277.limp) {
  const p = (((fin(u) - fin(on)) % 1) + 1) % 1, k = p < 0.5 ? Math.sin(p * Math.PI * 2) : 0;
  return { dy: -L.dip * k, roll: L.roll * k, rate: 1 - L.hitch * k };
}
export function stumble277(s, L = BOW277.limp) {
  const u = clamp(fin(s) / L.stumble, 0, 1);
  return L.stumbleW * Math.sin(u * Math.PI);
}
export function deerHit277(a, b, n0, n1, H = BOW277.deer.hit) {
  const tv = segSphere275(a, b, H.vital.c, H.vital.r);
  const tn = Array.isArray(n0) && Array.isArray(n1) ? segCapsule275(a, b, n0, n1, H.neck) : -1;
  const tb = segEllipsoid275(a, b, H.body.c, H.body.r);
  if (tv >= 0) return { zone: 'vital', t: tv };
  if (tn >= 0 && (tb < 0 || tn <= tb)) return { zone: 'neck', t: tn };
  if (tb >= 0) return { zone: 'body', t: tb };
  return { zone: '', t: -1 };
}
export function dropSize277(n, r, B = BOW277.blood) {
  const pool = B.pool > 0 && n > 0 && n % B.pool === 0;
  const a = pool ? B.poolSize : B.size;
  return a[0] + clamp(fin(r), 0, 1) * (a[1] - a[0]);
}
export function bloodTone277(age, lit = 0, B = BOW277.blood, old = BOW276.blood) {
  const k = sstep(0, old.age, fin(age));
  const mix = (a, b, t) => {
    const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, bl = (a & 255) + ((b & 255) - (a & 255)) * t;
    return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
  };
  const glow = mix(B.glow, 0x1a0302, k), l = clamp(fin(lit), 0, 1);
  return { colour: mix(B.fresh, old.old, k), glow: mix(glow, B.lit, l) };
}
export const trodden277 = (px, pz, x, z, B = BOW277.blood) => Math.hypot(px - x, pz - z) <= B.trod;
export function killW277(t, K = BOW277.kill) {
  const tt = fin(t, 99);
  if (tt < 0 || tt > K.hold) return 0;
  return 1 - sstep(K.hold - 0.6, K.hold, tt);
}
