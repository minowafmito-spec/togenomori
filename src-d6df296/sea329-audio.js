import { audio283 } from './audio.js';
import { SEA329, TIDE329, shoreAt329, surf329, tideRun329, rockAt329 } from './sea329.js';
import { SOUTH361, shore361, tideRun361 } from './south361.js';
import { surfK362 } from './coast361.js';
export const SURF329 = { roar: 0.17, mid: 0.06, near: 34, from: -34, full: -84, side: 24, at: 0.44, fall: 0.55, run: 0.32, back: 0.15, thud: 0.62, spray: 0.24, reach: 120, n: { falls: 0, rocks: 0 } };
const L = { x: 0, z: 0, yaw: 0 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function env(g, t, a, peak, d) { peak = Math.max(0.0002, peak); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0.0001, t + a, d / 3); }
function bus(a, x, z, life) {
  const dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz), s = Math.sin(L.yaw), c = Math.cos(L.yaw), side = d > 1e-3 ? (dx * c - dz * s) / d : 0;
  const g = a.ctx.createGain(); g.gain.value = 1 / (1 + Math.max(0, d - 8) / SURF329.near);
  const p = a.ctx.createStereoPanner(); p.pan.value = clamp(side * 0.8, -0.8, 0.8);
  g.connect(p).connect(a.amb);
  setTimeout(() => { try { g.disconnect(); p.disconnect(); } catch (e) {   } }, life);
  return g;
}
function noise(a, dest, t, { type = 'lowpass', f0 = 400, f1 = 0, q = 0.6, peak = 0.1, up = 0.1, down = 1 }) {
  const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf; s.loop = true;
  const f = a.ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + up + down);
  const g = a.ctx.createGain(); env(g, t, up, peak, down);
  s.connect(f).connect(g).connect(dest); s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  s.start(t, Math.random() * 0.8); s.stop(t + up + down * 1.6);
}
function fall(a, x, z, size, rock) {
  const t = a.ctx.currentTime, k = 0.55 + 0.6 * size, v = 0.9 + Math.random() * 0.2, o = bus(a, x, z, 6500), S = SURF329;
  if (rock > 0.5) {
    S.n.rocks++;
    noise(a, o, t, { f0: 130 * v, f1: 62, q: 0.9, peak: S.thud * k, up: 0.03, down: 0.55 });
    noise(a, o, t + 0.05, { type: 'bandpass', f0: 620 * v, f1: 340, q: 0.5, peak: S.fall * 0.6 * k, up: 0.06, down: 0.8 });
    noise(a, o, t + 0.09, { type: 'highpass', f0: 2100 * v, f1: 3600, peak: S.spray * k, up: 0.05, down: 1.1 });
    return;
  }
  S.n.falls++;
  noise(a, o, t, { f0: 210 * v, f1: 420, peak: S.fall * k, up: 0.42, down: 1.0 });
  noise(a, o, t + 0.22, { type: 'bandpass', f0: 760 * v, f1: 1900, q: 0.45, peak: S.run * k, up: 0.4, down: 1.5 });
  noise(a, o, t + 1.7, { type: 'highpass', f0: 3800, f1: 2300, peak: S.back * k, up: 0.8, down: 1.5 });
}
let W = null;
function loops(a) {
  const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf; s.loop = true; s.playbackRate.value = 0.62;
  const lo = a.ctx.createBiquadFilter(), mi = a.ctx.createBiquadFilter(), gl = a.ctx.createGain(), gm = a.ctx.createGain();
  lo.type = 'lowpass'; lo.frequency.value = 260; lo.Q.value = 0.5; mi.type = 'bandpass'; mi.frequency.value = 820; mi.Q.value = 0.4; gl.gain.value = 0; gm.gain.value = 0;
  s.connect(lo).connect(gl).connect(a.amb); s.connect(mi).connect(gm).connect(a.amb); s.start();
  return { gl, gm, t: 0 };
}
const SH = [0, 0, 0], P = [0, 1, 2].map(() => ({ f: -1 }));
export function seaSound329(dt, x, z, yaw, quiet = false) {
  if (!SEA329.on) return 0;
  const S = SURF329, k1 = SOUTH361.on && x > -138 ? clamp((-140 - z) / 50, 0, 1) * clamp((190 - x) / 60, 0, 1) : 0, k2 = SOUTH361.on ? surfK362(x, z) : 0, k = Math.max(clamp((S.from - x) / (S.from - S.full), 0, 1), k1, k2), south = (k1 > 0 || k2 > 0) && (x > SEA329.x0 || z < SOUTH361.bay);
  if (!W && !(k > 0)) return 0;
  const a = audio283(); if (!a) return 0;
  if (!W) { try { W = loops(a); } catch (e) { return 0; } }
  L.x = x; L.z = z; L.yaw = yaw;
  if (south) shore361(x, z, SH); else shoreAt329(Math.min(x, SEA329.x0 - 0.5), z, SH);
  const s = SH[0] + (TIDE329.level - SEA329.sea) * (south ? tideRun361 : tideRun329)(x, z), d = Math.abs(s), g = quiet ? 0 : k / (1 + Math.max(0, d - 12) / 60);
  W.t -= dt;
  if (W.t <= 0) { W.t = 0.12; const t = a.ctx.currentTime, u = 0.85 + 0.15 * Math.sin(TIDE329.clock * 0.71) * Math.sin(TIDE329.clock * 0.29 + 1); W.gl.gain.setTargetAtTime(S.roar * g * u, t, 0.5); W.gm.gain.setTargetAtTime(S.mid * g * u, t, 0.5); }
  if (!(k > 0.05) || d > S.reach) { for (const p of P) p.f = -1; return g; }
  for (let i = 0; i < 3; i++) {
    const o = (i - 1) * S.side, px = x - SH[1] * s - SH[2] * o, pz = z - SH[2] * s + SH[1] * o, q = surf329(px, pz, TIDE329.clock), p = P[i];
    if (p.f >= 0 && p.f < S.at && q[0] >= S.at && q[0] - p.f < 0.2 && !quiet) { try { fall(a, px, pz, q[1] * k, rockAt329(px - SH[1] * 1.5, pz - SH[2] * 1.5) ? 1 : 0); } catch (e) {   } }
    p.f = q[0];
  }
  return g;
}
