import { HOUND270 } from './hound270-data.js';
const Q271 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HOUND271 = {
  on: HOUND270.on && !/[?&]hound271=0\b/.test(Q271),
  sight: { near: 30, dogUp: 0.35, boarUp: 0.5 },
  gallop: { v: 3.1, T: 0.433, from: 3.3, to: 4.4, cap: 1.5, strideMax: 1.45 },
  lock: { plant: 0.03, rad: 0.6, inRate: 30, outRate: 8, slip: 0.14, rise: 0.04, stepT: 0.16, lift: 0.07 },
  sit: { hold: 0.9, up: 0.8 },
  stuckWant: 0.35,
  stuckNet: 0.25,
  turn: { step: 1.6, minRate: 0.6, maxRate: 2.4, stride: 0.35, maxW: 1.6 },
};
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function gallopMix271(v, out = {}) {
  const G = HOUND271.gallop;
  v = Math.max(0, fin(v));
  const base = G.v * G.T, cap = G.cap / G.T;
  out.g = sstep(G.from, G.to, v);
  out.k = clamp(v / Math.max(1e-3, base * cap), 1, G.strideMax);
  out.rate = Math.max(v, G.from) / Math.max(1e-3, base * out.k);
  return out;
}
export const turnRate271 = (w) => clamp(Math.abs(fin(w)) / HOUND271.turn.step, HOUND271.turn.minRate, HOUND271.turn.maxRate);
export function toeLock271(L, dt, h, slide, able, canStep = true) {
  const K = HOUND271.lock;
  if (!(L.st >= 0)) L.st = -1;
  let r = 'free';
  if (L.st >= 0) {
    L.st += fin(dt);
    if (!able) { L.st = -1; L.on = false; } else if (L.st >= K.stepT) { L.st = -1; L.on = true; r = 'plant'; } else r = 'stepping';
  } else {
    const planted = able && fin(h, 1) < K.plant;
    if (!planted) L.on = false;
    else if (!L.on) { L.on = true; r = 'plant'; } else if (fin(slide) > K.slip) {
      if (canStep) { L.st = 0; r = 'step'; } else r = 'drag';
    } else r = 'hold';
  }
  L.w = L.on || L.st >= 0 ? Math.min(1, fin(L.w) + dt * K.inRate) : Math.max(0, fin(L.w) - dt * K.outRate);
  return r;
}
export function step271(s, out = {}) {
  const t = clamp(fin(s), 0, 1);
  out.k = t * t * (3 - 2 * t); out.up = HOUND271.lock.lift * Math.sin(Math.PI * t);
  return out;
}
