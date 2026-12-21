import { audio283 } from './audio.js';
import { DESERT285 } from './desert285-data.js';
const L = { x: 0, z: 0, yaw: 0 };
const A = () => audio283();
function env(g, t, a, peak, d) { peak = Math.max(0.0002, peak); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function place(x, z) {
  const dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz), s = Math.sin(L.yaw), c = Math.cos(L.yaw);
  return { d, pan: Math.max(-0.85, Math.min(0.85, (d > 1e-3 ? (dx * c - dz * s) / d : 0) * 0.85)), gain: Math.max(0.08, d <= 6 ? 1 : 1 / (1 + 0.08 * (d - 6))) };
}
function bus(a, x, z, life = 2500, lane = a.sfx) {
  if (!Number.isFinite(x + z)) return lane;
  const p = place(x, z), g = a.ctx.createGain(); g.gain.value = p.gain;
  const pn = a.ctx.createStereoPanner(); pn.pan.value = p.pan;
  g.connect(pn).connect(lane);
  setTimeout(() => { try { g.disconnect(); pn.disconnect(); } catch (e) {   } }, life);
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
let R = null;
function rumbleLoop(a) {
  const C = DESERT285.audio.rumble;
  const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf; s.loop = true; s.playbackRate.value = 0.5;
  const lp = a.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 150; lp.Q.value = 0.9;
  const o = a.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = C.hz[0];
  const go = a.ctx.createGain(); go.gain.value = 0.55;
  const g = a.ctx.createGain(); g.gain.value = 0;
  const pn = a.ctx.createStereoPanner();
  s.connect(lp).connect(g); o.connect(go).connect(g); g.connect(pn).connect(a.sfx);
  s.start(); o.start();
  return { g, pn, o, lp, k: 0 };
}
export const SUNA_SFX = {
  n: { cue: 0, pat: 0 },
  frame(dt, { lx = 0, lz = 0, yaw = 0, k = 0, x = NaN, z = NaN, quiet = false } = {}) {
    L.x = lx; L.z = lz; L.yaw = yaw;
    const a = A(); if (!a) return 0;
    const C = DESERT285.audio.rumble;
    let want = 0, pan = 0;
    if (k > 0.01 && !quiet && Number.isFinite(x + z)) {
      const p = place(x, z);
      want = C.gain * k * Math.max(0, Math.min(1, 1 - (p.d - C.near) / (C.far - C.near)));
      pan = p.pan;
    }
    if (!R) { if (!(want > 0.001)) return 0; try { R = rumbleLoop(a); } catch (e) { return 0; } }
    R.k += (want - R.k) * Math.min(1, dt * 6);
    const t = a.ctx.currentTime;
    R.g.gain.setTargetAtTime(R.k, t, 0.08);
    R.pn.pan.setTargetAtTime(pan, t, 0.1);
    R.o.frequency.setTargetAtTime(C.hz[0] + (C.hz[1] - C.hz[0]) * Math.min(1, k), t, 0.2);
    R.lp.frequency.setTargetAtTime(110 + 120 * Math.min(1, k), t, 0.2);
    return R.k;
  },
  rumble: () => (R ? +R.k.toFixed(4) : 0),
  roar(x, z, k = 1) {
    const a = A(); if (!a) return; this.n.cue++;
    const t = a.ctx.currentTime, o = bus(a, x, z, 3000, a.voice);
    const f = a.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(820, t + 0.16); f.frequency.exponentialRampToValueAtTime(300, t + 0.75);
    f.connect(o); setTimeout(() => { try { f.disconnect(); } catch (e) {   } }, 2500);
    tone(a, f, t, 0.75, { type: 'sawtooth', freq: 124, freq2: 62, peak: 0.34 * k, attack: 0.03 });
    tone(a, f, t, 0.7, { type: 'sawtooth', freq: 131, freq2: 66, peak: 0.26 * k, attack: 0.04 });
    noise(a, o, t, 0.6, { freq: 1500, freq2: 700, q: 0.8, peak: 0.11 * k, attack: 0.03 });
    tone(a, o, t, 0.4, { freq: 58, freq2: 36, peak: 0.2 * k, attack: 0.01 });
  },
  rattle(x, z, dur = 0.65) {
    const a = A(); if (!a) return; this.n.cue++;
    const t = a.ctx.currentTime, o = bus(a, x, z, (dur + 1) * 1000), n = Math.max(3, Math.round(dur * 19));
    for (let i = 0; i < n; i++) noise(a, o, t + i * dur / n + Math.random() * 0.006, 0.022, { freq: 3100 + Math.random() * 900, q: 3.5, peak: 0.07 + 0.09 * (i / n), attack: 0.001 });
  },
  swirl(x, z, dur = 1.05, C = { first: 0.16, peak: 0.2, hz: [1700, 5200] }) {
    const a = A(); if (!a) return; this.n.cue++;
    const t = a.ctx.currentTime, o = bus(a, x, z, (dur + 1) * 1000);
    noise(a, o, t, 0.22, { freq: 2600, freq2: 3600, q: 1.1, peak: C.first, attack: 0.012 });
    const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf; s.loop = true;
    const f = a.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.3; f.frequency.setValueAtTime(C.hz[0], t); f.frequency.exponentialRampToValueAtTime(C.hz[1], t + dur);
    const g = a.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(C.peak * 0.4, t + 0.06); g.gain.exponentialRampToValueAtTime(C.peak, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12);
    s.connect(f).connect(g).connect(o);
    s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
    s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.2);
  },
  gulp(x, z, dur = 0.6) {
    const a = A(); if (!a) return; this.n.cue++;
    const t = a.ctx.currentTime, o = bus(a, x, z, (dur + 1) * 1000, a.voice);
    tone(a, o, t, dur, { type: 'sawtooth', freq: 58, freq2: 112, peak: 0.1, attack: dur * 0.75 });
    tone(a, o, t, dur, { type: 'triangle', freq: 117, freq2: 226, peak: 0.06, attack: dur * 0.8 });
    noise(a, o, t, dur, { freq: 520, freq2: 1050, q: 2.5, peak: 0.07, attack: dur * 0.8 });
  },
  pat(x, z, k = 1) {
    const a = A(); if (!a) return; this.n.pat++;
    const t = a.ctx.currentTime, o = bus(a, x, z, 900);
    noise(a, o, t, 0.05, { type: 'lowpass', freq: 420, freq2: 200, peak: 0.05 * k, attack: 0.004 });
    noise(a, o, t + 0.02, 0.09, { type: 'highpass', freq: 3400, peak: 0.014 * k, attack: 0.02 });
  },
  plate(x, z, k = 1) {
    const a = A(); if (!a) return; this.n.cue++;
    const t = a.ctx.currentTime, o = bus(a, x, z, 900);
    noise(a, o, t, 0.035, { freq: 2100, q: 2.6, peak: 0.2 * k, attack: 0.001 });
    tone(a, o, t, 0.07, { type: 'triangle', freq: 620, freq2: 300, peak: 0.07 * k, attack: 0.001 });
    noise(a, o, t + 0.02, 0.16, { type: 'highpass', freq: 3000, peak: 0.05 * k, attack: 0.01 });
  },
  thump(x, z, k = 1) {
    const a = A(); if (!a) return; this.n.cue++;
    const t = a.ctx.currentTime, o = bus(a, x, z, 1500);
    tone(a, o, t, 0.22, { freq: 64, freq2: 34, peak: 0.26 * k, attack: 0.004 });
    noise(a, o, t, 0.14, { type: 'lowpass', freq: 520, freq2: 160, peak: 0.16 * k, attack: 0.004 });
    noise(a, o, t + 0.04, 0.4, { type: 'highpass', freq: 3200, peak: 0.04 * k, attack: 0.04 });
  },
};
