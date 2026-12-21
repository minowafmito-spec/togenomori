import { audio283 } from './audio.js';
import { DESERT283, onSand283 as dune283 } from './desert283-data.js';
import { sand329 } from './sea329.js';
const onSand283 = (x, z) => dune283(x, z) || sand329(x, z);
import { DESERT285 } from './desert285-data.js';
const L = { x: 0, z: 0, yaw: 0 };
function A() { return audio283(); }
function env(g, t, a, peak, d) { peak = Math.max(0.0002, peak); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function bus(a, x, z, life = 2500, lane = a.sfx) {
  if (!Number.isFinite(x + z)) return lane;
  const dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz), s = Math.sin(L.yaw), c = Math.cos(L.yaw);
  const side = d > 1e-3 ? (dx * c - dz * s) / d : 0;
  const g = a.ctx.createGain(); g.gain.value = Math.max(0.1, d <= 6 ? 1 : 1 / (1 + 0.08 * (d - 6)));
  const p = a.ctx.createStereoPanner(); p.pan.value = Math.max(-0.85, Math.min(0.85, side * 0.85));
  g.connect(p).connect(lane);
  setTimeout(() => { try { g.disconnect(); p.disconnect(); } catch (e) {   } }, life);
  return g;
}
function noise(a, dest, t, dur, { type = 'bandpass', freq = 1000, freq2 = 0, q = 1, peak = 0.3, attack = 0.005 } = {}) {
  const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf;
  const f = a.ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = a.ctx.createGain(); env(g, t, attack, peak, dur);
  s.connect(f).connect(g).connect(dest);
  s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  s.start(t, Math.random() * 0.8); s.stop(t + attack + dur + 0.05);
}
function tone(a, dest, t, dur, { type = 'sine', freq = 200, freq2 = 0, peak = 0.2, attack = 0.004 } = {}) {
  const o = a.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = a.ctx.createGain(); env(g, t, attack, peak, dur);
  o.connect(g).connect(dest); o.onended = () => { o.disconnect(); g.disconnect(); };
  o.start(t); o.stop(t + attack + dur + 0.05);
}
export const SAND_SFX = {
  n: { step: 0, hoof: 0, cue: 0 },
  step(volume = 0.08) {
    const a = A(); if (!a) return; this.n.step++;
    const S5 = DESERT285.on ? DESERT285.audio : null;
    const t = a.ctx.currentTime, v = Math.min(S5 ? S5.cap : 0.35, volume * 1.7 * (S5 ? S5.step : 1)), f = 0.9 + Math.random() * 0.2;
    if (S5) noise(a, a.sfx, t + 0.002, 0.028, { freq: 1500 * f, q: 0.8, peak: v * S5.crunch, attack: 0.002 });
    noise(a, a.sfx, t, 0.07, { type: 'lowpass', freq: 520 * f, freq2: 260, peak: v * 0.9, attack: 0.006 });
    noise(a, a.sfx, t + 0.004, 0.055, { freq: 2300 * f, q: 1.1, peak: v * 0.45, attack: 0.004 });
    noise(a, a.sfx, t + 0.05, 0.16 + Math.random() * 0.06, { type: 'highpass', freq: 3600 * f, freq2: 5200, peak: v * 0.22, attack: 0.03 });
  },
  hoof(power = 0.5, x = NaN, z = NaN) {
    const a = A(); if (!a) return; this.n.hoof++;
    const t = a.ctx.currentTime + Math.random() * 0.01, p = Math.max(0.1, Math.min(1, Number.isFinite(power) ? power : 0.5)), o = bus(a, x, z);
    tone(a, o, t, 0.12 + p * 0.06, { freq: 78, freq2: 42, peak: 0.07 + p * 0.13, attack: 0.004 });
    noise(a, o, t, 0.08 + p * 0.05, { type: 'lowpass', freq: 480, freq2: 180, peak: 0.05 + p * 0.08, attack: 0.004 });
    noise(a, o, t + 0.03, 0.18 + p * 0.12, { type: 'highpass', freq: 3200, freq2: 4800, peak: 0.02 + p * 0.05, attack: 0.03 });
  },
  hiss(x, z, k = 1) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z, 2500, a.voice); noise(a, o, t, 0.55 * k, { freq: 3800, freq2: 2600, q: 2.2, peak: 0.12 * k, attack: 0.06 }); noise(a, o, t + 0.05, 0.4 * k, { type: 'highpass', freq: 6000, peak: 0.05 * k, attack: 0.05 }); },
  boil(x, z, dur = 1) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z, (dur + 1) * 1000); noise(a, o, t, dur, { type: 'lowpass', freq: 160, freq2: 420, peak: 0.22, attack: dur * 0.8 }); noise(a, o, t, dur, { freq: 1800, freq2: 3600, q: 0.9, peak: 0.07, attack: dur * 0.85 }); tone(a, o, t, dur, { freq: 46, freq2: 62, peak: 0.12, attack: dur * 0.7 }); },
  burst(x, z) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z); tone(a, o, t, 0.3, { freq: 70, freq2: 34, peak: 0.32, attack: 0.004 }); noise(a, o, t, 0.5, { type: 'lowpass', freq: 900, freq2: 220, peak: 0.3, attack: 0.004 }); noise(a, o, t + 0.04, 0.9, { type: 'highpass', freq: 2800, freq2: 5200, peak: 0.12, attack: 0.05 }); },
  bite(x, z) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z); noise(a, o, t, 0.03, { freq: 2600, q: 2, peak: 0.25, attack: 0.001 }); tone(a, o, t, 0.06, { type: 'triangle', freq: 900, freq2: 420, peak: 0.08, attack: 0.001 }); },
  whip(x, z) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z); noise(a, o, t, 0.28, { freq: 700, freq2: 2600, q: 1.4, peak: 0.16, attack: 0.08 }); noise(a, o, t + 0.12, 0.35, { type: 'highpass', freq: 3000, peak: 0.07, attack: 0.02 }); },
  croak(x, z, k = 1) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z, 2500, a.voice); tone(a, o, t, 0.28 * k, { type: 'sawtooth', freq: 120, freq2: 70, peak: 0.06 * k, attack: 0.01 }); noise(a, o, t, 0.25 * k, { freq: 900, freq2: 500, q: 1.5, peak: 0.1 * k, attack: 0.01 }); },
  dig(x, z) { const a = A(); if (!a) return; this.n.cue++; const t = a.ctx.currentTime, o = bus(a, x, z); noise(a, o, t, 0.3, { freq: 1400, freq2: 700, q: 0.8, peak: 0.08, attack: 0.02 }); noise(a, o, t + 0.1, 0.4, { type: 'highpass', freq: 4000, peak: 0.04, attack: 0.05 }); },
};
let W = null;
function windLoop(a) {
  const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf; s.loop = true; s.playbackRate.value = 0.8;
  const hiss = a.ctx.createBiquadFilter(); hiss.type = 'bandpass'; hiss.Q.value = 0.7; hiss.frequency.value = DESERT283.wind.hiss[0];
  const low = a.ctx.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = 0.6; low.frequency.value = DESERT283.wind.low;
  const gh = a.ctx.createGain(), gl = a.ctx.createGain(); gh.gain.value = 0; gl.gain.value = 0;
  s.connect(hiss).connect(gh).connect(a.amb); s.connect(low).connect(gl).connect(a.amb);
  s.start();
  return { s, hiss, gh, gl, k: 0, flutter: 0 };
}
let installed = false;
export function installSand283(sfx, where) {
  if (installed || !DESERT283.on || !sfx) return;
  installed = true;
  const step0 = sfx.step;
  sfx.step = function (v) { const p = where(); if (p && onSand283(p.x, p.z)) return SAND_SFX.step(v); return step0.call(sfx, v); };
  const sp = sfx.at ? sfx.at(0, 0) : null, hoof0 = sp && sp.hoof238;
  if (sp && hoof0) sp.hoof238 = function (power, kind, depth, i) { if (onSand283(sp.x, sp.z) && kind !== 'water') return SAND_SFX.hoof(power, sp.x, sp.z); return hoof0(power, kind, depth, i); };
}
export function windFrame283(dt, { k = 0, crest = 0, gust = 0.5, veil = false, quiet = false, lx = 0, lz = 0, yaw = 0 } = {}) {
  L.x = lx; L.z = lz; L.yaw = yaw;
  const a = A(); if (!a) return 0;
  if (!W) { if (!(k > 0.01)) return 0; try { W = windLoop(a); } catch (e) { return 0; } }
  const C = DESERT283.wind;
  W.flutter += dt * (0.7 + gust);
  const want = quiet ? 0 : k * (C.base + C.crest * crest) * (0.6 + 0.8 * gust) * (veil ? 0.75 : 1) * (1 + 0.15 * Math.sin(W.flutter * 2.3) * Math.sin(W.flutter * 0.71)) * (DESERT285.on ? DESERT285.audio.wind : 1);
  W.k += (want - W.k) * Math.min(1, dt * 2.5);
  const t = a.ctx.currentTime;
  W.gh.gain.setTargetAtTime(W.k, t, 0.15);
  W.gl.gain.setTargetAtTime(W.k * 0.9, t, 0.2);
  W.hiss.frequency.setTargetAtTime(C.hiss[0] + (C.hiss[1] - C.hiss[0]) * crest, t, 0.3);
  return W.k;
}
export const wind283 = () => (W ? +W.k.toFixed(4) : 0);
