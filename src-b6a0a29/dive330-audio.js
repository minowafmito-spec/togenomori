import { audio283, lid330 } from './audio.js';
export const SOUND330 = { hush: 0.16, stroke: 0.2, bubble: 0.1, plunge: 0.34, heart: 0.5, gasp: 0.2, n: { strokes: 0, bubbles: 0, beats: 0 } };
const S = SOUND330;
function env(g, t, a, peak, d) { peak = Math.max(0.0002, peak); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(0.0001, t + a, d / 3); }
function noise(a, t, { type = 'lowpass', f0 = 300, f1 = 0, q = 0.7, peak = 0.1, up = 0.1, down = 0.6 }) {
  const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain(); s.buffer = a.noiseBuf; s.loop = true;
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + up + down);
  env(g, t, up, peak, down); s.connect(f).connect(g).connect(a.dryS);   s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  s.start(t, Math.random() * 0.8); s.stop(t + up + down * 1.6);
}
function blip(a, t, f, peak) {
  const o = a.ctx.createOscillator(), g = a.ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.9, t + 0.07); env(g, t, 0.006, peak, 0.08);
  o.connect(g).connect(a.dryS); o.onended = () => { o.disconnect(); g.disconnect(); }; o.start(t); o.stop(t + 0.16);
}
function bubbles(a, n, span, k = 1) { const t = a.ctx.currentTime; S.n.bubbles += n; for (let i = 0; i < n; i++) blip(a, t + Math.random() * span, 260 + 620 * Math.random() ** 2, S.bubble * k * (0.35 + 0.65 * Math.random())); }
let hush = null, under = false, beat = 0, half = false;
export function diveSound330(dt, on, breath, deep) {
  const a = audio283(); if (!a || !a.ctx) return;
  if (on !== under) { under = on; lid330(on); }
  if (on && !hush) {
    const s = a.ctx.createBufferSource(), f = a.ctx.createBiquadFilter(), g = a.ctx.createGain(); s.buffer = a.noiseBuf; s.loop = true; s.playbackRate.value = 0.5; f.type = 'lowpass'; f.frequency.value = 170; f.Q.value = 0.5; g.gain.value = 0;
    s.connect(f).connect(g).connect(a.dryA);   s.start(); hush = { s, f, g };
  }
  if (hush) { hush.g.gain.setTargetAtTime(on ? S.hush * (0.8 + 0.04 * Math.min(10, deep)) : 0, a.ctx.currentTime, on ? 0.12 : 0.05); hush.f.frequency.setTargetAtTime(190 - 8 * Math.min(10, deep), a.ctx.currentTime, 0.5); }
  if (on && breath < 12) { beat -= dt; if (beat <= 0) { half = !half; const k = 1 - breath / 14, t = a.ctx.currentTime; noise(a, t, { f0: half ? 78 : 64, f1: 42, q: 2.2, peak: S.heart * k * (half ? 1 : 0.7), up: 0.02, down: 0.16 }); beat = half ? 0.2 : 0.74 - 0.28 * k; S.n.beats++; } } else { beat = 0; half = false; }
}
export function diveEvent330(kind, k = 1) {
  const a = audio283(); if (!a || !a.ctx) return; const t = a.ctx.currentTime;
  if (kind === 'down') { noise(a, t, { f0: 900, f1: 120, peak: S.plunge, up: 0.03, down: 0.7 }); bubbles(a, 14, 0.9, 1); }
  else if (kind === 'stroke') { S.n.strokes++; noise(a, t, { f0: 150, f1: 360, q: 0.8, peak: S.stroke * (0.5 + 0.5 * k), up: 0.22, down: 0.5 }); if (Math.random() < 0.4) bubbles(a, 2, 0.4, 0.5); }
  else if (kind === 'thrust') noise(a, t, { type: 'bandpass', f0: 260, f1: 820, q: 0.8, peak: S.stroke * 1.5, up: 0.07, down: 0.2 });
  else if (kind === 'hit') { noise(a, t, { f0: 210, f1: 64, q: 1.4, peak: S.plunge * 1.3, up: 0.008, down: 0.2 }); noise(a, t + 0.01, { type: 'bandpass', f0: 1300, f1: 500, q: 0.9, peak: S.plunge * 0.4, up: 0.006, down: 0.09 }); bubbles(a, 9, 0.5, 0.8); }
  else if (kind === 'pearl') { blip(a, t, 880, 0.14); blip(a, t + 0.09, 1320, 0.12); blip(a, t + 0.2, 1760, 0.1); bubbles(a, 4, 0.5, 0.6); }
  else if (kind === 'breath') bubbles(a, 5, 0.6, 0.8);
  else if (kind === 'spent') bubbles(a, 22, 1.3, 1.2);
  else if (kind === 'up') { noise(a, t, { type: 'bandpass', f0: 900, f1: 2600, q: 0.5, peak: S.plunge * 0.7, up: 0.03, down: 0.5 }); noise(a, t + 0.22, { type: 'bandpass', f0: 1500, f1: 2500, q: 1.4, peak: S.gasp * k, up: 0.2, down: 0.22 }); }
}
