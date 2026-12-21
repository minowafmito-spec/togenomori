import { HOME299 } from './home299.js';
import { BOAT249 } from './boat248.js';
let ctx = null;
let master = null, lidF = null, dry330 = null, out330 = null;
export function lid330(on) { if (lidF) lidF.frequency.setTargetAtTime(on ? 420 : 22000, ctx.currentTime, on ? 0.04 : 0.07); }
let noiseBuf = null;
let bedBuf = null;
let chargeVoice = null;
let bed = null, ambBus = null, musBus = null;
export const MIX = { master: 0.7, amb: 0.55, music: 0.42, duckHold: 0.12, duckRelease: 0.45 };
MIX.k338 = { music: 1, amb: 1, sfx: 1, voice: 1 };
let ambG345 = null, dryS345 = null, dryA345 = null;
let sfxG338 = null, voiceG338 = null, vo338 = false;
const lane338 = () => (vo338 ? voiceG338 : sfxG338) || master;
export function applyMix338(k) {
  if (k) for (const n of ['music', 'amb', 'sfx', 'voice']) { const v = Number(k[n]); if (Number.isFinite(v)) MIX.k338[n] = Math.max(0, Math.min(1, v)); }
  if (!ctx) return;
  const t = ctx.currentTime;
  if (sfxG338) sfxG338.gain.setTargetAtTime(MIX.k338.sfx, t, 0.03);
  if (voiceG338) voiceG338.gain.setTargetAtTime(MIX.k338.voice, t, 0.03);
  if (ambBus) ambBus.gain.setTargetAtTime(MIX.amb * ambLevel * MIX.k338.amb, t, 0.05);
  if (musBus) musBus.gain.setTargetAtTime(MIX.music * MIX.k338.music, t, 0.05);
  if (ambG345) { ambG345.gain.setTargetAtTime(MIX.k338.amb, t, 0.05); dryA345.gain.setTargetAtTime(MIX.k338.amb, t, 0.05); dryS345.gain.setTargetAtTime(MIX.k338.sfx, t, 0.03); }
}
export const DUCK = { hit: 0.45, hurt: 0.4, tackle: 0.35, impact: 0.45, crash: 0.5, bodyFall: 0.5, killBlow: 0.35, fellGround: 0.6, roar: 0.6, rageRoar: 0.45, growl: 0.7, forge: 0.4, chargeFull: 0.7, skid: 0.65, whoosh: 0.82 };
let volume = 0.8;
export function setVolume(v) {
  volume = Math.max(0, Math.min(1, Number(v) || 0));
  if (master) { master.gain.setTargetAtTime(MIX.master * volume * volume, ctx.currentTime, 0.03); if (dry330) dry330.gain.setTargetAtTime(MIX.master * volume * volume, ctx.currentTime, 0.03); }
}
let ambLevel = 1;
export function setAmbienceLevel(k) {
  const v = Number(k);
  if (v >= 0) ambLevel = Math.min(1, v);
}
export function unlockAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = MIX.master * volume * volume;
    const comp = out330 = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    lidF = ctx.createBiquadFilter(); lidF.type = 'lowpass'; lidF.frequency.value = 22000; lidF.Q.value = 0.3;
    dry330 = ctx.createGain(); dry330.gain.value = master.gain.value; dry330.connect(comp);
    master.connect(lidF).connect(comp).connect(ctx.destination);
    bed = ctx.createGain();
    bed.connect(master);
    ambBus = ctx.createGain(); ambBus.gain.value = MIX.amb * ambLevel * MIX.k338.amb; ambBus.connect(bed);
    musBus = ctx.createGain(); musBus.gain.value = MIX.music * MIX.k338.music; musBus.connect(bed);
    sfxG338 = ctx.createGain(); sfxG338.gain.value = MIX.k338.sfx; sfxG338.connect(master);
    voiceG338 = ctx.createGain(); voiceG338.gain.value = MIX.k338.voice; voiceG338.connect(master);
    ambG345 = ctx.createGain(); ambG345.gain.value = MIX.k338.amb; ambG345.connect(master);
    dryS345 = ctx.createGain(); dryS345.gain.value = MIX.k338.sfx; dryS345.connect(dry330); dryA345 = ctx.createGain(); dryA345.gain.value = MIX.k338.amb; dryA345.connect(dry330);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    bedBuf = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
    const b = bedBuf.getChannelData(0);
    for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume();
}
export function hush363(away) {
  if (!ctx || ctx.state === 'closed') return;
  try { const p = away ? ctx.suspend() : ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch {   }
}
function duck(level) {
  if (!bed || level >= 1) return;
  const g = bed.gain, t = ctx.currentTime, cur = g.value;
  g.cancelScheduledValues(t);
  g.setValueAtTime(cur, t);
  g.linearRampToValueAtTime(Math.min(cur, level), t + 0.012);
  g.setTargetAtTime(1, t + 0.012 + MIX.duckHold, MIX.duckRelease / 3);
}
const ok = () => ctx && ctx.state === 'running';
export const audio283 = () => (ok() ? { ctx, master, noiseBuf, dry330, out: out330, sfx: sfxG338 || master, voice: voiceG338 || master, amb: ambG345 || master, dryS: dryS345 || dry330 || master, dryA: dryA345 || dry330 || master } : null);
let route = null;
const out = () => route || lane338();
const listener = { x: 0, z: 0, yaw: 0 };
const NEAR = 6, FALLOFF = 0.0774, MIN_GAIN = 0.12, MAX_PAN = 0.85;
const BUS_LIFE_MS = 2600;
const geo = { d: 0, front: 1, pan: 0, comp: 1 };
function geom(x, z) {
  const dx = x - listener.x, dz = z - listener.z;
  const d = Math.hypot(dx, dz);
  const s = Math.sin(listener.yaw), c = Math.cos(listener.yaw);
  const side = d > 1e-3 ? (dx * c - dz * s) / d : 0;
  geo.d = d;
  geo.front = d > 1e-3 ? (-dx * s - dz * c) / d : 1;
  geo.pan = Math.max(-MAX_PAN, Math.min(MAX_PAN, side * MAX_PAN));
  const th = (geo.pan + 1) * Math.PI / 4;
  geo.comp = 1 / Math.max(Math.cos(th), Math.sin(th));
  return geo;
}
function makeBus(x, z, dest = lane338(), life = BUS_LIFE_MS, air = false) {
  const { d, front, pan, comp } = geom(x, z);
  const g = ctx.createGain();
  g.gain.value = Math.max(MIN_GAIN, d <= NEAR ? 1 : 1 / (1 + FALLOFF * (d - NEAR))) * comp;
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  const nodes = [g, p];
  let head = g;
  let cut = front < 0 ? 1800 * Math.pow(12000 / 1800, 1 + front) : Infinity;
  if (air && d > 15) cut = Math.min(cut, Math.max(2500, 16000 * Math.exp(-(d - 15) / 30)));
  if (cut < 20000) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.5;
    lp.frequency.value = cut;
    g.connect(lp);
    head = lp;
    nodes.push(lp);
  }
  head.connect(p).connect(dest);
  setTimeout(() => { for (const n of nodes) n.disconnect(); }, life);
  return g;
}
let echo270N = null;
function echo270() {
  if (echo270N || !ctx) return echo270N;
  try {
    const sr = ctx.sampleRate, n = Math.floor(sr * 1.6), buf = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const a = buf.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const s = i / sr, k = 0.25 + 0.7 * Math.min(1, s / 1.2);
        lp += (Math.random() * 2 - 1 - lp) * (1 - k);
        a[i] = lp * Math.exp(-s / 0.42) * 0.6;
      }
      for (const [ms, g] of [[23, 0.5], [41, 0.35], [67, 0.3], [97, 0.22], [131, 0.16]]) { const i = Math.floor((ms + c * 7) / 1000 * sr); if (i < n) a[i] += g * (c ? 0.9 : 1); }
    }
    const cv = ctx.createConvolver(); cv.buffer = buf;
    const g = ctx.createGain(); g.gain.value = 0.55;
    cv.connect(g).connect(voiceG338 || master);
    echo270N = cv;
  } catch { echo270N = null; }
  return echo270N;
}
const spatial = { x: 0, z: 0 };
function env(gainNode, t, attack, peak, decay) {
  peak = Math.max(0.0002, peak);
  gainNode.gain.setValueAtTime(0.0001, t);
  gainNode.gain.exponentialRampToValueAtTime(peak, t + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}
function noise(t, dur, { type = 'bandpass', freq = 1000, freq2 = null, q = 1, peak = 0.5, attack = 0.005, dest = out() } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = ctx.createGain();
  env(g, t, attack, peak, dur);
  src.connect(f).connect(g).connect(dest);
  src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
  src.start(t, Math.random() * 0.5);
  src.stop(t + attack + dur + 0.05);
}
function tone(t, dur, { type = 'sine', freq = 200, freq2 = null, peak = 0.4, attack = 0.004, dest = out() } = {}) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = ctx.createGain();
  env(g, t, attack, peak, dur);
  o.connect(g).connect(dest);
  o.onended = () => { o.disconnect(); g.disconnect(); };
  o.start(t);
  o.stop(t + attack + dur + 0.05);
}
export const sfxGain = { whoosh: 1, hit: 1 };
export const STEP164 = { kind: '', depth: 0, n: 0, ore: 0 };
let paddleN249 = 0, lap249N = null;
const NEUTRAL_VOICE = { pitch: 1, len: 1, weight: 0, sizzle: 0 };
let voice = NEUTRAL_VOICE;
export const sfx = {
  chargeStart() {
    if (!ok()) return;
    this.chargeStop();
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 6;
    f.frequency.value = 300;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 55;
    const of = ctx.createBiquadFilter();
    of.type = 'lowpass';
    of.frequency.value = 300;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.15);
    src.connect(f).connect(g);
    o.connect(of).connect(g);
    g.connect(sfxG338 || master);
    src.start();
    o.start();
    chargeVoice = { src, f, o, of, g };
  },
  chargeLevel(c) {
    if (!chargeVoice || !ok()) return;
    const t = ctx.currentTime;
    chargeVoice.f.frequency.setTargetAtTime(300 + c * 1500, t, 0.03);
    chargeVoice.o.frequency.setTargetAtTime(55 + c * 70, t, 0.03);
    chargeVoice.of.frequency.setTargetAtTime(300 + c * 900, t, 0.03);
    chargeVoice.g.gain.setTargetAtTime(0.08 + c * 0.14, t, 0.05);
  },
  chargeStop() {
    if (!chargeVoice) return;
    const v = chargeVoice;
    chargeVoice = null;
    const t = ctx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0.0001, t, 0.03);
    v.src.stop(t + 0.2);
    v.o.stop(t + 0.2);
  },
  chargeTick() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.25, { freq: 1175, peak: 0.1 });
    noise(t, 0.05, { type: 'highpass', freq: 4000, peak: 0.08 });
  },
  chargeFull(set = true) {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.6, { freq: 1760, peak: 0.18 });
    tone(t, 0.5, { freq: 2637, peak: 0.08 });
    noise(t, 0.12, { freq: 5000, q: 2, peak: 0.12 });
    if (!set) return;
    tone(t, 0.16, { freq: 96, freq2: 52, peak: 0.2, attack: 0.006 });
    noise(t + 0.01, 0.09, { type: 'lowpass', freq: 520, freq2: 180, peak: 0.12, attack: 0.004 });
    noise(t + 0.03, 0.06, { freq: 1350, q: 5, peak: 0.05, attack: 0.012 });
  },
  weaponVoice(v) { voice = v || NEUTRAL_VOICE; },
  stomp(power = 0.5) {
    if (!ok()) return;
    const t = ctx.currentTime, w = voice.weight || 0;
    tone(t, 0.18 + w * 0.08, { freq: 110 - w * 25, freq2: 40 - w * 8, peak: (0.35 + power * 0.3) * (1 + w * 0.3) });
    noise(t, 0.16 + w * 0.06, { type: 'lowpass', freq: 900 - w * 250, peak: 0.25 + power * 0.2 });
  },
  whoosh(power = 0.5) {
    if (!ok()) return;
    const t = ctx.currentTime, p = Math.max(0, Math.min(1, power)), G = Math.max(0.01, sfxGain.whoosh);
    const j = (0.93 + Math.random() * 0.14) * voice.pitch, w = voice.weight || 0;
    const dur = (0.2 + p * 0.16) * voice.len;
    const f0 = (620 - p * 320) * j;
    noise(t + 0.02, dur * 0.55, { freq: f0, freq2: f0 * 3.2, q: 1.3, peak: (0.22 + p * 0.18) * G, attack: dur * 0.35 });
    noise(t + 0.02 + dur * 0.5, dur * 0.6, { freq: f0 * 2.6, freq2: f0 * 0.9, q: 1.1, peak: (0.16 + p * 0.12) * G, attack: 0.01 });
    noise(t + 0.02, dur, { type: 'lowpass', freq: 260 - p * 90, peak: (0.1 + p * 0.3) * G, attack: dur * 0.45 });
    if (p > 0.3) tone(t + 0.03, dur * 0.8, { freq: 70 * j, freq2: 48 * j, peak: (p - 0.3) * 0.35 * G, attack: dur * 0.4 });
    noise(t + 0.04 + dur * 0.3, 0.08, { type: 'highpass', freq: 5200, peak: 0.05 * G, attack: 0.02 });
    if (w > 0) tone(t + 0.02, dur * 1.1, { freq: 58, freq2: 36, peak: w * (0.12 + p * 0.14) * G, attack: dur * 0.5 });
    if (voice.sizzle > 0) noise(t + 0.03 + dur * 0.2, dur * 0.7, { type: 'highpass', freq: 3800, freq2: 2400, peak: voice.sizzle * (0.05 + p * 0.04) * G, attack: dur * 0.25 });
  },
  hit(power = 0.5, heavy = false) {
    if (!ok()) return;
    const t = ctx.currentTime, p = Math.max(0, Math.min(1, power)), G = Math.max(0.01, sfxGain.hit);
    const j = (0.92 + Math.random() * 0.16) * voice.pitch, w = voice.weight || 0, sz = voice.sizzle || 0;
    if (w > 0) {
      tone(t, 0.3 + p * 0.2, { freq: 90, freq2: 32, peak: w * (0.3 + p * 0.25) * G, attack: 0.004 });
      noise(t + 0.004, 0.2 + p * 0.1, { type: 'lowpass', freq: 520, freq2: 150, peak: w * (0.22 + p * 0.12) * G, attack: 0.003 });
    }
    if (sz > 0) {
      noise(t + 0.03, 0.28 + p * 0.2, { type: 'highpass', freq: 4200, freq2: 2600, peak: sz * (0.08 + p * 0.06) * G, attack: 0.02 });
      for (let i = 0; i < 3; i++) noise(t + 0.05 + i * (0.03 + Math.random() * 0.04), 0.015, { type: 'highpass', freq: 3000 + Math.random() * 2500, peak: sz * 0.1 * G, attack: 0.001 });
    }
    tone(t, 0.22 + p * 0.2, { freq: 135 * j, freq2: 42, peak: (0.55 + p * 0.3) * G, attack: 0.003 });
    noise(t, 0.16 + p * 0.1, { type: 'lowpass', freq: 1300 * j, freq2: 260, peak: (0.42 + p * 0.2) * G, attack: 0.002 });
    noise(t + 0.004, 0.07, { freq: 750 * j, q: 1.4, peak: (0.38 + p * 0.12) * G, attack: 0.002 });
    noise(t + 0.02, 0.12 + p * 0.08, { freq: 1900 * j, freq2: 520, q: 3, peak: (0.16 + p * 0.1) * G, attack: 0.008 });
    noise(t + 0.006, 0.025, { type: 'highpass', freq: 2600, peak: (0.38 + p * 0.12) * G, attack: 0.001 });
    noise(t + 0.019, 0.02, { type: 'highpass', freq: 3400, peak: (0.24 + p * 0.1) * G, attack: 0.001 });
    tone(t + 0.006, 0.06, { type: 'triangle', freq: 1500 * j, freq2: 820 * j, peak: (0.07 + p * 0.05) * G, attack: 0.001 });
    tone(t + 0.006, 0.08, { type: 'square', freq: 240 * j, freq2: 150, peak: (0.05 + p * 0.05) * G, attack: 0.001 });
    if (p > 0.4) tone(t + 0.01, 0.35 + p * 0.2, { freq: 62, freq2: 28, peak: (p - 0.4) * 0.6 * G, attack: 0.006 });
    if (heavy) {
      tone(t, 0.5, { type: 'triangle', freq: 70, freq2: 30, peak: 0.45 * G });
      for (let i = 0; i < 4; i++) noise(t + 0.03 + i * (0.018 + Math.random() * 0.014), 0.03, { freq: 1200 + Math.random() * 1600, q: 2, peak: 0.12 * G * (1 - i / 5), attack: 0.002 });
    }
  },
  hitRelease(power = 0.5, heavy = false, gain = 1) {
    if (!ok() || gain <= 0) return;
    const t = ctx.currentTime, p = Math.max(0, Math.min(1, power)), G = Math.max(0.01, sfxGain.hit) * gain;
    const j = (0.9 + Math.random() * 0.2) * voice.pitch, w = voice.weight || 0;
    tone(t, 0.2 + p * 0.18, { freq: (95 - w * 15) * j, freq2: 34, peak: (0.34 + p * 0.26) * (1 + w * 0.3) * G, attack: 0.004 });
    noise(t, 0.14 + p * 0.1, { type: 'lowpass', freq: 420 * j, freq2: 140, peak: (0.24 + p * 0.16) * G, attack: 0.003 });
    noise(t + 0.002, 0.045 + p * 0.02, { freq: (1050 + Math.random() * 250) * j, q: 1.6, peak: (0.22 + p * 0.1) * G, attack: 0.0015 });
    noise(t + 0.012, 0.09 + p * 0.06, { freq: 620 * j, freq2: 260, q: 2.2, peak: (0.1 + p * 0.06) * G, attack: 0.006 });
    if (p >= 0.5 || heavy) {
      const b = Math.min(1, (p - 0.4) / 0.6) * (heavy ? 1.15 : 1);
      tone(t + 0.008, 0.07, { type: 'triangle', freq: (880 + Math.random() * 160) * j, freq2: 420 * j, peak: 0.12 * b * G, attack: 0.001 });
      const n = 3 + (Math.random() < 0.5 ? 1 : 0);
      let ct = t + 0.006;
      for (let i = 0; i < n; i++) {
        noise(ct, 0.012 + Math.random() * 0.01, { type: 'highpass', freq: (2200 + Math.random() * 1800) * j, peak: (0.3 - i * 0.05) * b * G, attack: 0.0008 });
        ct += 0.009 + Math.random() * 0.016;
      }
      noise(t + 0.012, 0.08, { freq: 1500 * j, freq2: 700, q: 1.2, peak: 0.1 * b * G, attack: 0.003 });
    }
  },
  clank() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.3, { type: 'triangle', freq: 1200, peak: 0.2 });
    noise(t, 0.06, { type: 'highpass', freq: 3000, peak: 0.25 });
  },
  dodge() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.25, { freq: 800, freq2: 300, q: 0.7, peak: 0.25, attack: 0.02 });
    tone(t + 0.2, 0.12, { freq: 90, freq2: 50, peak: 0.2 });
  },
  step(volume = 0.08) {
    if (!ok()) return;
    const t = ctx.currentTime;
    STEP164.n++;
    if (STEP164.kind) {
      if (STEP164.kind === 'water') {
        const dk = Math.min(1, STEP164.depth / 0.45), v = Math.min(0.5, volume * (2.6 + 1.6 * dk)), f = 820 + Math.random() * 520;
        noise(t, 0.15 + 0.08 * dk, { freq: f, freq2: f * 0.5, q: 0.9, peak: v, attack: 0.004 });
        noise(t + 0.004, 0.07, { type: 'highpass', freq: 3000, peak: v * 0.42, attack: 0.002 });
        noise(t, 0.1 + 0.08 * dk, { type: 'lowpass', freq: 340 - 90 * dk, peak: v * (0.45 + 0.35 * dk), attack: 0.006 });
        for (let i = 0; i < 3; i++) { const ff = 480 + Math.random() * 900; tone(t + 0.07 + Math.random() * 0.14, 0.04, { freq: ff, freq2: ff * 1.8, peak: v * 0.11, attack: 0.003 }); }
      } else if (STEP164.kind === 'gravel') {
        const v = Math.min(0.4, volume * 1.5);
        noise(t, 0.085, { freq: 1500 + Math.random() * 700, freq2: 700, q: 0.8, peak: v, attack: 0.003 });
        noise(t, 0.06, { type: 'lowpass', freq: 420, peak: v * 0.55, attack: 0.004 });
        const n = 2 + (Math.random() < 0.5 ? 1 : 0);
        for (let i = 0; i < n; i++) noise(t + 0.006 + Math.random() * 0.05, 0.014, { type: 'highpass', freq: 2600 + Math.random() * 2400, peak: v * (0.5 - i * 0.1), attack: 0.001 });
      } else {
        const v = Math.min(0.4, volume * 1.25);
        noise(t, 0.035, { freq: 1900 + Math.random() * 500, q: 1.4, peak: v, attack: 0.0015 });
        tone(t, 0.05, { freq: 170 + Math.random() * 30, freq2: 95, peak: v * 0.7, attack: 0.002 });
        if (Math.random() < 0.6) noise(t + 0.02, 0.03, { type: 'highpass', freq: 4200, peak: v * 0.22, attack: 0.002 });
      }
      return;
    }
    if (A && A.b65 && A.b65.wading && BROOK65A.on) {
      const v = Math.min(0.5, volume * BROOK65A.splash), f = 900 + Math.random() * 500;
      noise(t, 0.16, { freq: f, freq2: f * 0.55, q: 0.9, peak: v, attack: 0.004 });
      noise(t + 0.005, 0.07, { type: 'highpass', freq: 3200, peak: v * 0.45, attack: 0.002 });
      noise(t, 0.09, { type: 'lowpass', freq: 380, peak: v * 0.5, attack: 0.006 });
      for (let i = 0; i < 3; i++) { const ff = 500 + Math.random() * 900; tone(t + 0.06 + Math.random() * 0.12, 0.04, { freq: ff, freq2: ff * 1.8, peak: v * 0.12, attack: 0.003 }); }
      return;
    }
    noise(t, 0.07, { type: 'lowpass', freq: 500 + Math.random() * 200, peak: volume });
  },
  oreStrike164(i = 0, n = 0) {
    STEP164.ore++;
    if (!ok()) return;
    const last = n > 0 && i >= n - 1, k = last ? 1.3 : 1;
    const t = ctx.currentTime, j = (0.97 + Math.random() * 0.06) * (1 - i * 0.025);
    noise(t, 0.02, { type: 'highpass', freq: 3800, peak: 0.34 * k, attack: 0.0008 });
    tone(t, last ? 0.5 : 0.36, { type: 'triangle', freq: 1240 * j, freq2: 1225 * j, peak: 0.14, attack: 0.001 });
    tone(t, 0.26, { type: 'sine', freq: 1240 * 2.76 * j, peak: 0.06, attack: 0.001 });
    tone(t, 0.14, { type: 'sine', freq: 1240 * 5.4 * j, peak: 0.03, attack: 0.001 });
    tone(t, 0.11 * k, { freq: 190 * (last ? 0.8 : 1), freq2: 95, peak: 0.28 * k, attack: 0.002 });
    noise(t + 0.004, 0.09, { freq: 1100 * j, freq2: 520, q: 1.1, peak: 0.2 * k, attack: 0.002 });
    const c = last ? 7 : 4;
    for (let q = 0; q < c; q++) { const tt = t + 0.06 + Math.random() * 0.3, f = 2200 + Math.random() * 3000; noise(tt, 0.016, { freq: f, q: 2.4, peak: 0.08 * (1 - q / (c + 2)), attack: 0.001 }); }
    if (last) noise(t + 0.02, 0.18, { type: 'lowpass', freq: 700, freq2: 220, peak: 0.22, attack: 0.004 });
  },
  oreSwing176(i = 0) {
    if (!ok()) return;
    const t = ctx.currentTime, j = 1 + ((i % 2) ? 0.06 : -0.04);
    noise(t, 0.13, { freq: 520 * j, freq2: 1500 * j, q: 1.4, peak: 0.09, attack: 0.05 });
  },
  oreBreak164() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.22, { freq: 130, freq2: 48, peak: 0.4, attack: 0.003 });
    noise(t, 0.2, { type: 'lowpass', freq: 900, freq2: 260, peak: 0.34, attack: 0.003 });
    noise(t + 0.004, 0.05, { freq: 2400, q: 1.2, peak: 0.26, attack: 0.001 });
    for (let k = 0; k < 7; k++) {
      const tt = t + 0.04 + Math.random() * 0.42, f = 1500 + Math.random() * 2600;
      noise(tt, 0.02, { freq: f, q: 2.5, peak: 0.13 * (1 - k / 10), attack: 0.001 });
      if (k % 2 === 0) tone(tt, 0.05, { type: 'triangle', freq: f * 0.9, peak: 0.035, attack: 0.001 });
    }
  },
  oreChip164(i = 0) {
    if (!ok()) return;
    const t = ctx.currentTime, j = 1 + i * 0.06 + Math.random() * 0.08;
    noise(t, 0.016, { type: 'highpass', freq: 3600, peak: 0.2, attack: 0.0008 });
    tone(t, 0.12, { type: 'triangle', freq: 2600 * j, peak: 0.07, attack: 0.001 });
    noise(t + 0.003, 0.04, { freq: 1500 * j, q: 1.4, peak: 0.1, attack: 0.002 });
  },
  talk164() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.05, { freq: 700, freq2: 480, q: 1.2, peak: 0.07, attack: 0.008 });
    tone(t + 0.01, 0.07, { freq: 300, freq2: 250, peak: 0.035, attack: 0.012 });
  },
  hurt() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.35, { freq: 90, freq2: 35, peak: 0.7 });
    noise(t, 0.25, { type: 'lowpass', freq: 1200, peak: 0.5 });
    tone(t + 0.02, 0.2, { type: 'sawtooth', freq: 220, freq2: 120, peak: 0.12 });
  },
  snort() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.25, { freq: 400, freq2: 900, q: 3, peak: 0.35, attack: 0.02 });
    noise(t + 0.28, 0.2, { freq: 450, freq2: 1000, q: 3, peak: 0.3, attack: 0.02 });
  },
  crackle(level = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.05, level);
    const n = 1 + (Math.random() < 0.35 ? 1 : 0);
    for (let i = 0; i < n; i++) noise(t + i * (0.04 + Math.random() * 0.05), 0.025, { freq: 2500 + Math.random() * 2500, q: 2, peak: (0.07 + Math.random() * 0.05) * L, attack: 0.002 });
    if (Math.random() < 0.18) noise(t, 0.04, { freq: 900 + Math.random() * 500, q: 1.5, peak: 0.09 * L, attack: 0.002 });
    if (Math.random() < 0.3) noise(t, 0.3, { type: 'lowpass', freq: 500, peak: 0.03 * L, attack: 0.05 });
  },
  flutter() {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 9; i++) noise(t + i * 0.055 + Math.random() * 0.03, 0.06, { freq: 1800 + Math.random() * 1200, q: 1.5, peak: 0.16 * (1 - i / 12), attack: 0.005 });
  },
  wheeze() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.6, { freq: 220, freq2: 150, q: 1.6, peak: 0.15, attack: 0.18 });
    tone(t + 0.1, 0.45, { freq: 80, freq2: 62, peak: 0.06 });
    noise(t + 0.7, 0.25, { freq: 300, freq2: 180, q: 3, peak: 0.07, attack: 0.08 });
  },
  breath75(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, K = Math.max(0.1, Math.min(1.8, k)), len = 0.22 + 0.22 * Math.min(1, K);
    noise(t, len, { freq: 520 + 180 * K, freq2: 260, q: 0.8, peak: 0.045 * K, attack: 0.04 });
    noise(t + 0.01, len * 0.7, { type: 'highpass', freq: 1800, peak: 0.012 * K, attack: 0.03 });
    if (K > 1.2) tone(t, len, { type: 'sawtooth', freq: 62, freq2: 48, peak: 0.03 * (K - 1.1), attack: 0.03 });
  },
  hoofScrape() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.18, { type: 'lowpass', freq: 1400, freq2: 500, peak: 0.35 });
    tone(t, 0.1, { freq: 80, freq2: 45, peak: 0.25 });
  },
  roar(len = 0.9, pitch = 1) {
    if (!ok()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(95 * pitch, t);
    o.frequency.linearRampToValueAtTime(140 * pitch, t + len * 0.3);
    o.frequency.linearRampToValueAtTime(70 * pitch, t + len);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 23;
    const lg = ctx.createGain();
    lg.gain.value = 18;
    lfo.connect(lg).connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 700;
    const g = ctx.createGain();
    env(g, t, 0.06, 0.4, len);
    o.connect(f).connect(g).connect(out());
    o.start(t); lfo.start(t);
    o.stop(t + len + 0.1); lfo.stop(t + len + 0.1);
    noise(t, len, { freq: 300, q: 1, peak: 0.25, attack: 0.06 });
  },
  gallop() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.14, { freq: 70, freq2: 35, peak: 0.45 });
    noise(t, 0.1, { type: 'lowpass', freq: 600, peak: 0.25 });
  },
  growl(len = 1.15, loud = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.3, len), v = Math.max(0.05, loud);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(46, t);
    o.frequency.exponentialRampToValueAtTime(88, t + L);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(260, t);
    f.frequency.exponentialRampToValueAtTime(950, t + L);
    const trem = ctx.createGain(); trem.gain.value = 0.6;
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(9, t); lfo.frequency.linearRampToValueAtTime(19, t + L);
    const lg = ctx.createGain(); lg.gain.value = 0.4;
    lfo.connect(lg).connect(trem.gain);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.1 * v, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.42 * v, t + L);
    g.gain.exponentialRampToValueAtTime(0.0001, t + L + 0.18);
    o.connect(f).connect(trem).connect(g).connect(out());
    o.start(t); lfo.start(t);
    o.stop(t + L + 0.25); lfo.stop(t + L + 0.25);
    noise(t + 0.05, L, { freq: 160, freq2: 420, q: 1.2, peak: 0.16 * v, attack: L * 0.8 });
  },
  rageRoar(len = 1.6, pitch = 0.8) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.6, Math.min(2, len)), p = Math.max(0.4, pitch);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(500, t);
    f.frequency.exponentialRampToValueAtTime(1500, t + L * 0.35);
    f.frequency.exponentialRampToValueAtTime(420, t + L);
    const trem = ctx.createGain(); trem.gain.value = 0.7;
    const lfo = ctx.createOscillator(); lfo.frequency.setValueAtTime(26, t); lfo.frequency.linearRampToValueAtTime(14, t + L);
    const lg = ctx.createGain(); lg.gain.value = 0.3;
    lfo.connect(lg).connect(trem.gain);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.42, t + L * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + L + 0.2);
    f.connect(trem).connect(g).connect(out());
    const vs = [];
    for (const det of [1, 1.013]) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(80 * p * det, t);
      o.frequency.linearRampToValueAtTime(175 * p * det, t + L * 0.3);
      o.frequency.linearRampToValueAtTime(150 * p * det, t + L * 0.65);
      o.frequency.linearRampToValueAtTime(58 * p * det, t + L);
      const vib = ctx.createOscillator(); vib.frequency.value = 7 + det;
      const vg = ctx.createGain(); vg.gain.value = 9 * p;
      vib.connect(vg).connect(o.frequency);
      o.connect(f);
      o.start(t); vib.start(t); o.stop(t + L + 0.25); vib.stop(t + L + 0.25);
      vs.push(o, vib, vg);
    }
    lfo.start(t); lfo.stop(t + L + 0.25);
    vs[0].onended = () => { for (const n of [...vs, lfo, lg, f, trem, g]) n.disconnect(); };
    noise(t, L, { freq: 520, freq2: 300, q: 0.8, peak: 0.34, attack: 0.08 });
    noise(t + L * 0.2, L * 0.4, { freq: 1900, freq2: 1300, q: 3, peak: 0.08, attack: 0.1 });
    tone(t, L * 0.9, { freq: 46, freq2: 30, peak: 0.5, attack: 0.25 });
  },
  squeal(loud = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, loud);
    tone(t, 0.16, { type: 'sawtooth', freq: 620, freq2: 1250, peak: 0.13 * v, attack: 0.012 });
    tone(t + 0.15, 0.38, { type: 'sawtooth', freq: 1250, freq2: 680, peak: 0.12 * v, attack: 0.01 });
    tone(t + 0.02, 0.5, { type: 'triangle', freq: 1900, freq2: 1300, peak: 0.04 * v, attack: 0.03 });
    noise(t, 0.52, { freq: 2100, freq2: 1300, q: 2.5, peak: 0.12 * v, attack: 0.03 });
    noise(t + 0.03, 0.3, { type: 'lowpass', freq: 700, freq2: 300, peak: 0.08 * v, attack: 0.02 });
  },
  brush(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.6, k));
    for (let i = 0, at = 0; i < 5; i++, at += 0.03 + Math.random() * 0.05) noise(t + at, 0.09, { freq: 1400 + Math.random() * 1900, q: 0.9, peak: 0.1 * v * (1 - i / 7), attack: 0.006 });
    if (Math.random() < 0.6) noise(t + 0.05 + Math.random() * 0.12, 0.025, { type: 'highpass', freq: 2600, peak: 0.16 * v, attack: 0.001 });
    tone(t, 0.12, { freq: 95, freq2: 50, peak: 0.1 * v, attack: 0.008 });
  },
  grunt() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.2, { type: 'sawtooth', freq: 120, freq2: 70, peak: 0.22, attack: 0.012 });
    noise(t, 0.18, { type: 'lowpass', freq: 900, freq2: 300, peak: 0.25, attack: 0.01 });
    noise(t + 0.02, 0.14, { freq: 520, freq2: 380, q: 2.5, peak: 0.18, attack: 0.015 });
  },
  tuskSwipe() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.24, { freq: 280, freq2: 1300, q: 1.2, peak: 0.36, attack: 0.07 });
    noise(t + 0.02, 0.22, { type: 'lowpass', freq: 240, peak: 0.25, attack: 0.08 });
    tone(t, 0.18, { type: 'sawtooth', freq: 150, freq2: 95, peak: 0.16, attack: 0.01 });
  },
  gore110() {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const at = t + i * 0.075 + Math.random() * 0.012, j = 0.9 + Math.random() * 0.2;
      noise(at, 0.022, { freq: 3400 * j, q: 2.2, peak: 0.3, attack: 0.001 });
      tone(at, 0.03, { type: 'triangle', freq: 1150 * j, freq2: 820 * j, peak: 0.1, attack: 0.001 });
      tone(at, 0.04, { freq: 260 * j, freq2: 140, peak: 0.12, attack: 0.002 });
    }
    const g0 = t + 0.25;
    tone(g0, 0.2, { type: 'sawtooth', freq: 96, freq2: 58, peak: 0.24, attack: 0.01 });
    noise(g0, 0.18, { type: 'lowpass', freq: 650, freq2: 220, peak: 0.28, attack: 0.008 });
    tone(g0, 0.22, { freq: 52, freq2: 38, peak: 0.25, attack: 0.012 });
  },
  sweep110(len = 0.6) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.25, Math.min(1, len));
    noise(t, 0.09, { freq: 1300, freq2: 2200, q: 1.4, peak: 0.16, attack: 0.008 });
    noise(t + 0.04, 0.09, { type: 'highpass', freq: 2600, peak: 0.2, attack: L - 0.06 });
    noise(t + 0.04, 0.09, { freq: 1100, q: 2.5, peak: 0.08, attack: L - 0.08 });
  },
  pant110(k = 1, n = 3) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.5, k)), N = Math.max(1, Math.min(5, n | 0));
    noise(t, 0.3, { freq: 520, freq2: 260, q: 1, peak: 0.16 * v, attack: 0.02 });
    for (let i = 0; i < N; i++) {
      const at = t + 0.3 + i * 0.2, j = 0.92 + Math.random() * 0.16;
      noise(at, 0.13, { freq: 720 * j, freq2: 430 * j, q: 1.6, peak: 0.13 * v * (1 - i * 0.12), attack: 0.015 });
      tone(at, 0.11, { type: 'sawtooth', freq: 88 * j, freq2: 70 * j, peak: 0.05 * v, attack: 0.015 });
    }
  },
  inhale110(len = 0.4) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.15, Math.min(0.6, len));
    noise(t, 0.1, { freq: 1500, q: 1.3, peak: 0.22, attack: L * 0.95 });
    tone(t, 0.1, { type: 'sawtooth', freq: 90, peak: 0.06, attack: L * 0.9 });
  },
  hoofPound(power = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, p = Math.max(0.2, Math.min(1.8, power)), j = 0.9 + Math.random() * 0.2;
    tone(t, 0.16, { freq: 78 * j, freq2: 30, peak: 0.5 * p, attack: 0.003 });
    noise(t, 0.12, { type: 'lowpass', freq: 700 * j, freq2: 180, peak: 0.32 * p, attack: 0.002 });
    noise(t + 0.02, 0.09, { freq: 2200 * j, q: 1, peak: 0.06 * p, attack: 0.004 });
  },
  hoofStep(power = 0.4) {
    if (!ok()) return;
    const t = ctx.currentTime, p = Math.max(0.05, Math.min(1, power)), j = 0.85 + Math.random() * 0.3;
    tone(t, 0.09, { freq: 92 * j, freq2: 44, peak: 0.24 * p, attack: 0.004 });
    noise(t, 0.07, { type: 'lowpass', freq: 850 * j, freq2: 240, peak: 0.13 * p, attack: 0.003 });
    noise(t + 0.01, 0.05, { freq: 3200 * j, q: 0.8, peak: 0.025 * p, attack: 0.004 });
  },
  skid(len = 0.6) {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, len, { type: 'lowpass', freq: 1600, freq2: 260, peak: 0.42, attack: 0.02 });
    noise(t, len * 0.8, { freq: 2600, freq2: 900, q: 0.8, peak: 0.12, attack: 0.02 });
    tone(t, len, { freq: 62, freq2: 34, peak: 0.25, attack: 0.03 });
    for (let i = 0; i < 6; i++) noise(t + 0.05 + i * len * 0.13, 0.05, { freq: 900 + Math.random() * 1500, q: 1.5, peak: 0.08 * (1 - i / 7), attack: 0.003 });
  },
  headShake() {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 6; i++) noise(t + i * 0.065, 0.05, { freq: 320 + (i % 2) * 220 + Math.random() * 80, q: 1.8, peak: 0.16 * (1 - i / 8), attack: 0.006 });
    tone(t + 0.02, 0.3, { type: 'sawtooth', freq: 85, freq2: 60, peak: 0.07, attack: 0.03 });
    noise(t + 0.4, 0.22, { freq: 380, freq2: 220, q: 2, peak: 0.1, attack: 0.03 });
  },
  crash() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.04, { type: 'highpass', freq: 1800, peak: 0.45, attack: 0.001 });
    tone(t, 0.12, { type: 'triangle', freq: 210, freq2: 90, peak: 0.25, attack: 0.002 });
    for (let i = 0; i < 8; i++) noise(t + 0.03 + i * (0.02 + Math.random() * 0.03), 0.035, { freq: 1500 + Math.random() * 2500, q: 2, peak: 0.14 * (1 - i / 10), attack: 0.002 });
  },
  passBy89(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.4, k));
    noise(t, 0.5, { freq: 900, freq2: 260, q: 0.9, peak: 0.3 * v, attack: 0.12 });
    noise(t + 0.04, 0.38, { type: 'lowpass', freq: 380, freq2: 120, peak: 0.28 * v, attack: 0.08 });
    tone(t, 0.55, { freq: 44, freq2: 28, peak: 0.36 * v, attack: 0.1 });
    noise(t + 0.1, 0.3, { type: 'highpass', freq: 3200, peak: 0.05 * v, attack: 0.05 });
  },
  barkGrip295(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.6, k));
    noise(t, 0.07, { freq: 1500 + Math.random() * 900, q: 1.1, peak: 0.08 * v, attack: 0.006 });
    noise(t + 0.03, 0.05, { type: 'highpass', freq: 3200, peak: 0.03 * v, attack: 0.002 });
    tone(t, 0.07, { freq: 140 + Math.random() * 30, freq2: 90, peak: 0.08 * v, attack: 0.003 });
  },
  trunkThud89(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.4, k));
    tone(t, 0.5, { freq: 92, freq2: 58, peak: 0.6 * v, attack: 0.003 });
    tone(t, 0.32, { type: 'triangle', freq: 168, freq2: 120, peak: 0.22 * v, attack: 0.003 });
    noise(t, 0.2, { type: 'lowpass', freq: 600, freq2: 150, peak: 0.35 * v, attack: 0.002 });
    tone(t + 0.18, 0.45, { type: 'sawtooth', freq: 230, freq2: 170, peak: 0.025 * v, attack: 0.06 });
    for (let i = 0, at = 0.25; i < 9; i++, at += 0.09 + Math.random() * 0.12) noise(t + at, 0.12, { freq: 2200 + Math.random() * 2400, q: 0.8, peak: 0.07 * v * (1 - i / 11), attack: 0.01 });
  },
  tackle() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.45, { freq: 72, freq2: 26, peak: 0.85, attack: 0.003 });
    noise(t, 0.3, { type: 'lowpass', freq: 1000, freq2: 160, peak: 0.55, attack: 0.002 });
    noise(t + 0.005, 0.06, { freq: 700, q: 1.3, peak: 0.35, attack: 0.002 });
    for (let i = 0; i < 3; i++) noise(t + 0.01 + i * 0.02, 0.025, { type: 'highpass', freq: 2400, peak: 0.12, attack: 0.001 });
  },
  impact() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.6, { freq: 60, freq2: 25, peak: 0.8 });
    noise(t, 0.5, { type: 'lowpass', freq: 800, freq2: 200, peak: 0.5 });
  },
  bodyFall(weight = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, w = Math.max(0.2, Math.min(1.5, weight));
    tone(t, 0.9, { freq: 58, freq2: 22, peak: 0.85 * w, attack: 0.006 });
    tone(t, 0.32, { type: 'triangle', freq: 120, freq2: 48, peak: 0.4 * w, attack: 0.003 });
    noise(t, 0.55, { type: 'lowpass', freq: 650, freq2: 140, peak: 0.55 * w, attack: 0.004 });
    noise(t + 0.01, 0.9, { type: 'lowpass', freq: 220, freq2: 80, q: 0.7, peak: 0.35 * w, attack: 0.03 });
    tone(t + 0.13, 0.25, { freq: 72, freq2: 34, peak: 0.32 * w, attack: 0.004 });
    noise(t + 0.13, 0.18, { type: 'lowpass', freq: 500, peak: 0.2 * w, attack: 0.004 });
    for (let i = 0; i < 7; i++) noise(t + 0.08 + i * (0.04 + Math.random() * 0.05), 0.05, { freq: 900 + Math.random() * 1400, q: 1.4, peak: 0.07 * w * (1 - i / 9), attack: 0.003 });
    noise(t + 0.05, 0.7, { freq: 1400, freq2: 600, q: 0.6, peak: 0.06 * w, attack: 0.08 });
  },
  deathBreath(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.15, Math.min(1, k));
    noise(t, 0.75, { freq: 190, freq2: 120, q: 1.3, peak: 0.16 * a, attack: 0.12 });
    tone(t + 0.05, 0.6, { type: 'sawtooth', freq: 52, freq2: 40, peak: 0.035 * a, attack: 0.1 });
    for (let i = 0; i < 3; i++) noise(t + 0.15 + i * 0.11, 0.05, { freq: 420 + Math.random() * 160, q: 4, peak: 0.04 * a, attack: 0.01 });
  },
  killBlow(power = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, p = Math.max(0, Math.min(1, power)), G = Math.max(0.01, sfxGain.hit), j = 0.94 + Math.random() * 0.12;
    tone(t, 0.95, { freq: 64 * j, freq2: 24, peak: (0.62 + 0.18 * p) * G, attack: 0.004 });
    tone(t + 0.004, 0.42, { type: 'triangle', freq: 150 * j, freq2: 52, peak: 0.3 * G, attack: 0.003 });
    noise(t, 0.5, { type: 'lowpass', freq: 700 * j, freq2: 120, peak: (0.42 + 0.12 * p) * G, attack: 0.003 });
    tone(t + 0.012, 0.11, { type: 'triangle', freq: 640 * j, freq2: 300 * j, peak: 0.14 * G, attack: 0.001 });
    let ct = t + 0.01;
    for (let i = 0; i < 6; i++) {
      noise(ct, 0.014 + Math.random() * 0.012, { type: 'highpass', freq: 1800 + Math.random() * 2400, peak: (0.32 - i * 0.04) * G, attack: 0.0008 });
      ct += 0.012 + Math.random() * 0.02;
    }
    noise(t + 0.02, 0.22, { freq: 1100 * j, freq2: 380, q: 1.3, peak: 0.18 * G, attack: 0.004 });
    noise(t + 0.03, 0.3, { freq: 2100 * j, freq2: 600, q: 2.4, peak: 0.13 * G, attack: 0.01 });
  },
  killGive(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.2, Math.min(1.2, k)), j = 0.92 + Math.random() * 0.14;
    noise(t, 0.42, { freq: 420 * j, freq2: 170, q: 1.1, peak: 0.3 * a, attack: 0.015 });
    noise(t + 0.01, 0.3, { type: 'lowpass', freq: 380, freq2: 140, peak: 0.22 * a, attack: 0.01 });
    tone(t + 0.04, 0.85, { type: 'sawtooth', freq: 96 * j, freq2: 52 * j, peak: 0.07 * a, attack: 0.05 });
    tone(t + 0.04, 0.85, { type: 'sawtooth', freq: 101 * j, freq2: 54 * j, peak: 0.045 * a, attack: 0.06 });
    noise(t + 0.05, 0.7, { freq: 260 * j, freq2: 150, q: 3, peak: 0.08 * a, attack: 0.08 });
  },
  fellGround(w = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.2, Math.min(1.4, w));
    tone(t, 1.1, { freq: 42, freq2: 19, peak: 0.6 * a, attack: 0.01 });
    noise(t + 0.005, 0.24, { type: 'highpass', freq: 1800, freq2: 900, peak: 0.12 * a, attack: 0.004 });
    for (let i = 0; i < 6; i++) noise(t + 0.01 + i * (0.02 + Math.random() * 0.035), 0.03, { freq: 1600 + Math.random() * 2600, q: 2.5, peak: 0.07 * a * (1 - i / 8), attack: 0.002 });
    noise(t + 0.06, 0.3, { freq: 700, freq2: 300, q: 0.8, peak: 0.12 * a, attack: 0.03 });
  },
  snuffle(v = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.05, Math.min(1.5, v)), n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const s = t + i * (0.085 + Math.random() * 0.06), f = 520 + Math.random() * 480;
      noise(s, 0.06 + Math.random() * 0.05, { freq: f, freq2: f * 0.55, q: 2.2, peak: 0.075 * a * (1 - i / (n + 2)), attack: 0.012 });
    }
    noise(t + 0.02, 0.35, { type: 'lowpass', freq: 380, peak: 0.04 * a, attack: 0.06 });
  },
  lowGrunt(v = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.05, Math.min(1.5, v)), j = 0.9 + Math.random() * 0.2;
    const n = Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const s = t + i * 0.26;
      tone(s, 0.2, { type: 'triangle', freq: 92 * j, freq2: 70 * j, peak: 0.09 * a, attack: 0.035 });
      noise(s, 0.18, { type: 'lowpass', freq: 520 * j, freq2: 240, peak: 0.06 * a, attack: 0.03 });
    }
  },
  sniff(v = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.05, Math.min(1.5, v)), n = 2 + (Math.random() < 0.5 ? 1 : 0);
    for (let i = 0; i < n; i++) noise(t + i * 0.12, 0.07, { freq: 1300 + Math.random() * 300, freq2: 2100, q: 1.6, peak: 0.08 * a, attack: 0.02 });
    noise(t + n * 0.12 + 0.05, 0.14, { freq: 700, freq2: 420, q: 1.8, peak: 0.05 * a, attack: 0.015 });
  },
  mudSlosh(v = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.05, Math.min(1.5, v));
    noise(t, 0.3, { type: 'lowpass', freq: 650, freq2: 180, peak: 0.16 * a, attack: 0.01 });
    noise(t + 0.04, 0.16, { freq: 900, freq2: 380, q: 3, peak: 0.08 * a, attack: 0.008 });
    tone(t, 0.18, { freq: 85, freq2: 45, peak: 0.08 * a, attack: 0.01 });
    for (let i = 0; i < 4; i++) noise(t + 0.18 + i * (0.07 + Math.random() * 0.08), 0.03, { freq: 1700 + Math.random() * 1300, q: 5, peak: 0.03 * a * (1 - i / 5), attack: 0.003 });
  },
  mudFling257(v = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.05, Math.min(1.6, v));
    noise(t, 0.3, { freq: 420, freq2: 1300, q: 0.9, peak: 0.2 * a, attack: 0.05 });
    noise(t + 0.02, 0.22, { type: 'lowpass', freq: 520, freq2: 160, peak: 0.24 * a, attack: 0.01 });
    tone(t, 0.16, { freq: 110, freq2: 52, peak: 0.12 * a, attack: 0.01 });
    for (let i = 0; i < 9; i++) {
      const d = 0.22 + i * 0.045 + Math.random() * 0.05;
      noise(t + d, 0.05, { type: 'lowpass', freq: 900 + Math.random() * 500, freq2: 250, peak: 0.09 * a * (1 - i / 12), attack: 0.004 });
      noise(t + d + 0.01, 0.03, { freq: 1900 + Math.random() * 1600, q: 3, peak: 0.035 * a * (1 - i / 12), attack: 0.002 });
    }
  },
  shakeOff(wet = 0) {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 9; i++) noise(t + i * 0.055, 0.05, { freq: 300 + (i % 2) * 200 + Math.random() * 90, q: 1.6, peak: 0.11 * (1 - i / 11), attack: 0.006 });
    if (wet) for (let i = 0; i < 7; i++) noise(t + 0.08 + i * (0.05 + Math.random() * 0.05), 0.03, { freq: 1500 + Math.random() * 1500, q: 4, peak: 0.035, attack: 0.003 });
    else noise(t + 0.05, 0.45, { type: 'highpass', freq: 2400, peak: 0.03, attack: 0.08 });
    noise(t + 0.55, 0.22, { freq: 380, freq2: 220, q: 2, peak: 0.07, attack: 0.03 });
  },
  splash170(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.5 + 0.4 * k, { type: 'lowpass', freq: 1400, freq2: 300, peak: 0.32 * k, attack: 0.02 });
    noise(t + 0.03, 0.35, { freq: 2600, freq2: 900, q: 0.8, peak: 0.16 * k, attack: 0.01 });
    for (let i = 0; i < 5; i++) noise(t + 0.15 + Math.random() * 0.6, 0.05, { freq: 900 + Math.random() * 1800, q: 3, peak: 0.08 * k, attack: 0.004 });
    tone(t, 0.3, { freq: 70, freq2: 40, peak: 0.22 * k, attack: 0.02 });
  },
  hiss170(len = 0.8) {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, len, { freq: 2400, freq2: 1500, q: 0.7, peak: 0.13, attack: 0.15 });
    noise(t, len, { type: 'lowpass', freq: 320, peak: 0.2, attack: 0.2 });
    tone(t, len, { type: 'sawtooth', freq: 48, freq2: 41, peak: 0.07, attack: 0.25 });
  },
  snap170() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.05, { type: 'lowpass', freq: 900, peak: 0.6, attack: 0.002 });
    tone(t, 0.16, { freq: 120, freq2: 55, peak: 0.45, attack: 0.002 });
    noise(t + 0.01, 0.12, { freq: 1700, freq2: 700, q: 1.5, peak: 0.16, attack: 0.004 });
  },
  slap170(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.06, { type: 'highpass', freq: 1200, peak: 0.3 * k, attack: 0.002 });
    noise(t, 0.3, { type: 'lowpass', freq: 700, freq2: 220, peak: 0.36 * k, attack: 0.004 });
    tone(t, 0.2, { freq: 95, freq2: 45, peak: 0.3 * k, attack: 0.003 });
    for (let i = 0; i < 6; i++) noise(t + 0.02 + Math.random() * 0.25, 0.025, { freq: 2000 + Math.random() * 2500, q: 2, peak: 0.07 * k, attack: 0.001 });
  },
  swell170(len = 1.1) {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, len, { type: 'triangle', freq: 52, freq2: 78, peak: 0.24, attack: len * 0.7 });
    noise(t, len, { type: 'lowpass', freq: 260, freq2: 520, peak: 0.18, attack: len * 0.6 });
    noise(t + len * 0.4, len * 0.6, { freq: 600, q: 4, peak: 0.06, attack: 0.1 });
  },
  jet170() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.6, { freq: 1800, freq2: 3200, q: 0.6, peak: 0.3, attack: 0.02 });
    noise(t, 0.4, { type: 'lowpass', freq: 600, peak: 0.25, attack: 0.01 });
  },
  bellow170(len = 1.6, loud = 1) {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, len, { type: 'sawtooth', freq: 62, freq2: 44, peak: 0.16 * loud, attack: 0.18 });
    tone(t, len, { type: 'sine', freq: 31, freq2: 24, peak: 0.36 * loud, attack: 0.2 });
    noise(t, len, { type: 'lowpass', freq: 420, freq2: 180, peak: 0.3 * loud, attack: 0.15 });
    noise(t + 0.1, len * 0.8, { freq: 900, freq2: 500, q: 2.5, peak: 0.07 * loud, attack: 0.2 });
  },
  rattle185(len = 0.8) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.3, Math.min(1.5, len)), n = Math.round(L * 20);
    for (let i = 0; i < n; i++) {
      const u = i / n, at = t + L * (1 - Math.pow(1 - u, 1.4));
      noise(at + Math.random() * 0.01, 0.022, { freq: 1300 + Math.random() * 1500, q: 3, peak: 0.07 + 0.07 * u, attack: 0.002 });
    }
    noise(t, L, { type: 'lowpass', freq: 360, freq2: 220, peak: 0.12, attack: L * 0.4 });
  },
  grunt180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k)), j = 0.92 + Math.random() * 0.16;
    tone(t, 0.22, { type: 'sawtooth', freq: 118 * j, freq2: 86 * j, peak: 0.12 * a, attack: 0.02 });
    tone(t, 0.22, { type: 'triangle', freq: 236 * j, freq2: 170 * j, peak: 0.06 * a, attack: 0.02 });
    noise(t, 0.2, { freq: 520 * j, freq2: 300, q: 2.2, peak: 0.16 * a, attack: 0.02 });
  },
  scrape180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k));
    noise(t, 0.45, { freq: 1500, freq2: 900, q: 1.4, peak: 0.2 * a, attack: 0.03 });
    noise(t, 0.4, { type: 'lowpass', freq: 380, peak: 0.16 * a, attack: 0.05 });
    for (let i = 0; i < 7; i++) noise(t + 0.03 + i * (0.04 + Math.random() * 0.04), 0.025, { freq: 2400 + Math.random() * 2400, q: 3, peak: 0.08 * a, attack: 0.002 });
  },
  heave180(len = 0.6) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.25, Math.min(1.2, len));
    tone(t, L, { type: 'sawtooth', freq: 92, freq2: 168, peak: 0.13, attack: L * 0.5 });
    tone(t, L, { type: 'square', freq: 61, freq2: 84, peak: 0.04, attack: L * 0.6 });
    noise(t, L, { freq: 600, freq2: 1100, q: 2.5, peak: 0.14, attack: L * 0.6 });
  },
  beat180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k)), j = 0.95 + Math.random() * 0.1;
    tone(t, 0.26, { freq: 92 * j, freq2: 58 * j, peak: 0.55 * a, attack: 0.003 });
    tone(t, 0.14, { type: 'triangle', freq: 180 * j, freq2: 120 * j, peak: 0.16 * a, attack: 0.003 });
    noise(t, 0.07, { type: 'lowpass', freq: 900, peak: 0.35 * a, attack: 0.002 });
    noise(t + 0.005, 0.05, { freq: 1600, q: 1.2, peak: 0.08 * a, attack: 0.002 });
  },
  roar180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k)), L = 0.6 + 0.5 * Math.min(1, a);
    tone(t, L, { type: 'sawtooth', freq: 260, freq2: 140, peak: 0.13 * a, attack: 0.05 });
    tone(t, L, { type: 'sawtooth', freq: 276, freq2: 150, peak: 0.09 * a, attack: 0.06 });
    tone(t, L * 0.9, { type: 'sine', freq: 70, freq2: 48, peak: 0.3 * a, attack: 0.08 });
    noise(t, L, { freq: 1300, freq2: 650, q: 1.6, peak: 0.24 * a, attack: 0.04 });
    noise(t, L, { type: 'lowpass', freq: 480, freq2: 220, peak: 0.25 * a, attack: 0.06 });
  },
  bark180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k)), j = 0.94 + Math.random() * 0.12;
    tone(t, 0.12, { type: 'sawtooth', freq: 340 * j, freq2: 210 * j, peak: 0.16 * a, attack: 0.006 });
    noise(t, 0.13, { freq: 1200 * j, freq2: 700, q: 1.8, peak: 0.26 * a, attack: 0.006 });
    noise(t, 0.1, { type: 'lowpass', freq: 500, peak: 0.18 * a, attack: 0.005 });
  },
  slam180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.6, k));
    tone(t, 0.7, { freq: 52, freq2: 24, peak: 0.7 * a, attack: 0.004 });
    noise(t, 0.1, { type: 'highpass', freq: 2200, peak: 0.3 * a, attack: 0.002 });
    noise(t, 0.4, { type: 'lowpass', freq: 600, freq2: 160, peak: 0.45 * a, attack: 0.004 });
    for (let i = 0; i < 9; i++) noise(t + 0.03 + Math.random() * 0.4, 0.03, { freq: 1600 + Math.random() * 3000, q: 3, peak: 0.08 * a, attack: 0.002 });
  },
  rockLand180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k));
    tone(t, 0.3, { freq: 88, freq2: 40, peak: 0.42 * a, attack: 0.003 });
    noise(t, 0.06, { type: 'highpass', freq: 2600, peak: 0.24 * a, attack: 0.002 });
    noise(t, 0.22, { type: 'lowpass', freq: 800, freq2: 260, peak: 0.3 * a, attack: 0.003 });
    for (let i = 0; i < 5; i++) noise(t + 0.04 + Math.random() * 0.25, 0.025, { freq: 2000 + Math.random() * 2500, q: 3, peak: 0.06 * a, attack: 0.002 });
  },
  groan180(len = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.4, Math.min(2, len));
    tone(t, L, { type: 'sawtooth', freq: 132, freq2: 72, peak: 0.1, attack: 0.08 });
    noise(t, L, { freq: 480, freq2: 260, q: 2.4, peak: 0.14, attack: 0.1 });
    noise(t, L * 0.8, { type: 'lowpass', freq: 300, peak: 0.12, attack: 0.1 });
  },
  whoosh180(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.1, Math.min(1.5, k));
    noise(t, 0.35, { freq: 500, freq2: 1500, q: 1.2, peak: 0.18 * a, attack: 0.1 });
    noise(t, 0.3, { type: 'lowpass', freq: 300, peak: 0.12 * a, attack: 0.06 });
  },
  pickup() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.18, { type: 'triangle', freq: 660, peak: 0.2 });
    tone(t + 0.08, 0.3, { type: 'triangle', freq: 990, peak: 0.18 });
  },
  carve(i = 0, hard = false) {
    if (!ok()) return;
    const t = ctx.currentTime, j = 1 + ((i % 3) - 1) * 0.07;
    noise(t, 0.075, { freq: 2100 * j, freq2: 850 * j, q: 1.3, peak: 0.13, attack: 0.004 });
    noise(t + 0.008, 0.06, { type: 'lowpass', freq: 520 * j, peak: 0.12, attack: 0.002 });
    tone(t, 0.06, { type: 'triangle', freq: 190 * j, freq2: 105, peak: 0.07, attack: 0.002 });
    if (hard) noise(t + 0.02, 0.05, { type: 'highpass', freq: 3600 * j, peak: 0.06, attack: 0.002 });
  },
  tie() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.14, { freq: 720, freq2: 980, q: 5, peak: 0.07, attack: 0.02 });
    noise(t + 0.13, 0.05, { freq: 340, q: 2, peak: 0.1, attack: 0.003 });
  },
  stash(rare = false) {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.06, { type: 'lowpass', freq: 380, peak: 0.12, attack: 0.003 });
    tone(t, 0.18, { type: 'triangle', freq: 660, peak: 0.16 });
    tone(t + 0.08, 0.3, { type: 'triangle', freq: 990, peak: 0.14 });
    if (rare) { tone(t + 0.02, 0.7, { freq: 196, peak: 0.14, attack: 0.01 }); tone(t + 0.1, 0.6, { type: 'triangle', freq: 1320, peak: 0.07 }); }
  },
  rareGlint() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.75, { freq: 98, freq2: 82, peak: 0.32, attack: 0.02 });
    tone(t, 0.6, { type: 'triangle', freq: 147, peak: 0.12, attack: 0.03 });
    tone(t + 0.04, 0.5, { type: 'triangle', freq: 1175, peak: 0.06, attack: 0.01 });
    tone(t + 0.1, 0.45, { type: 'triangle', freq: 1760, peak: 0.045, attack: 0.01 });
    noise(t, 0.35, { type: 'highpass', freq: 6500, peak: 0.04, attack: 0.03 });
  },
  forge(i = 0) {
    if (!ok()) return;
    const t = ctx.currentTime, last = i >= 2, j = 1 + i * 0.035, k = last ? 1.25 : 1;
    noise(t, 0.03, { type: 'highpass', freq: 4200, peak: 0.42 * k, attack: 0.001 });
    noise(t, 0.09, { freq: 2600, q: 1.6, peak: 0.22 * k, attack: 0.001 });
    tone(t, last ? 1.1 : 0.7, { type: 'triangle', freq: 1046 * j, peak: 0.2 * k, attack: 0.001 });
    tone(t, last ? 0.8 : 0.5, { freq: 2887 * j, peak: 0.07 * k, attack: 0.001 });
    tone(t, 0.25, { freq: 5650 * j, peak: 0.035 * k, attack: 0.001 });
    tone(t, 0.3, { type: 'square', freq: 1570 * j, freq2: 1500 * j, peak: 0.03 * k, attack: 0.001 });
    tone(t, last ? 0.55 : 0.35, { freq: 110, freq2: 46, peak: 0.42 * k, attack: 0.002 });
    tone(t + 0.004, 0.18, { type: 'triangle', freq: 220, freq2: 90, peak: 0.12 * k, attack: 0.002 });
    noise(t + 0.01, last ? 0.6 : 0.35, { type: 'lowpass', freq: 420, peak: 0.08 * k, attack: 0.01 });
  },
  quench() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.9, { type: 'highpass', freq: 5200, freq2: 2600, peak: 0.16, attack: 0.012 });
    noise(t, 0.6, { freq: 3200, freq2: 1500, q: 1.2, peak: 0.12, attack: 0.02 });
    noise(t + 0.02, 0.35, { type: 'lowpass', freq: 500, freq2: 180, peak: 0.08, attack: 0.01 });
    for (let i = 0; i < 4; i++) noise(t + 0.12 + i * (0.08 + Math.random() * 0.06), 0.03, { freq: 900 + Math.random() * 700, q: 6, peak: 0.03, attack: 0.003 });
  },
  fanfare() {
    if (!ok()) return;
    const t = ctx.currentTime;
    [523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.12, 0.5, { type: 'triangle', freq: f, peak: 0.16 }));
  },
  critSnarl166(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.5, { type: 'sawtooth', freq: 92, freq2: 128, peak: 0.16 * v, attack: 0.05 });
    tone(t + 0.02, 0.45, { type: 'square', freq: 61, freq2: 74, peak: 0.05 * v, attack: 0.06 });
    noise(t, 0.5, { freq: 700, freq2: 1500, q: 2.2, peak: 0.14 * v, attack: 0.08 });
    for (let i = 0; i < 6; i++) noise(t + 0.06 + i * 0.07, 0.03, { type: 'lowpass', freq: 420, peak: 0.07 * v, attack: 0.004 });
  },
  critSqueal166(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.1, { type: 'sawtooth', freq: 1500, freq2: 2400, peak: 0.07 * v, attack: 0.008 });
    tone(t + 0.09, 0.22, { type: 'sawtooth', freq: 2400, freq2: 1700, peak: 0.07 * v, attack: 0.008 });
    noise(t, 0.3, { freq: 3200, freq2: 2300, q: 3, peak: 0.06 * v, attack: 0.02 });
  },
  critClack166(k = 1, ring = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.02, { type: 'highpass', freq: 2600, peak: 0.3 * v, attack: 0.001 });
    tone(t, 0.045, { type: 'square', freq: 1150, freq2: 700, peak: 0.1 * v, attack: 0.001 });
    noise(t + 0.004, 0.05, { freq: 1700, q: 5, peak: 0.16 * v, attack: 0.001 });
    if (!ring) return;
    tone(t, 0.25, { type: 'triangle', freq: 2350, peak: 0.07 * v, attack: 0.001 });
    tone(t, 0.18, { freq: 3900, peak: 0.03 * v, attack: 0.001 });
    noise(t + 0.01, 0.08, { type: 'lowpass', freq: 500, peak: 0.12 * v, attack: 0.002 });
  },
  critSnort166(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.16, { freq: 1500, freq2: 2600, q: 2.5, peak: 0.22 * v, attack: 0.012 });
    noise(t + 0.01, 0.12, { type: 'highpass', freq: 3800, peak: 0.08 * v, attack: 0.01 });
    tone(t, 0.12, { type: 'sawtooth', freq: 210, freq2: 150, peak: 0.06 * v, attack: 0.01 });
    noise(t + 0.3, 0.14, { type: 'lowpass', freq: 1100, freq2: 450, peak: 0.14 * v, attack: 0.01 });
  },
  critLunge166(k = 1, hiss = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    if (hiss) {
      noise(t, 0.4, { type: 'highpass', freq: 2800, freq2: 4200, peak: 0.07 * v, attack: 0.1 });
      noise(t, 0.35, { freq: 600, freq2: 900, q: 3, peak: 0.06 * v, attack: 0.08 });
      return;
    }
    noise(t, 0.12, { type: 'lowpass', freq: 900, freq2: 300, peak: 0.26 * v, attack: 0.004 });
    noise(t + 0.01, 0.2, { freq: 2200, freq2: 1200, q: 0.9, peak: 0.12 * v, attack: 0.01 });
    tone(t, 0.12, { freq: 130, freq2: 60, peak: 0.14 * v, attack: 0.004 });
    for (let i = 0; i < 3; i++) noise(t + 0.06 + i * 0.05, 0.03, { freq: 1500 + Math.random() * 1500, q: 4, peak: 0.05 * v, attack: 0.003 });
  },
  critBark218(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.22, { type: 'triangle', freq: 1650, freq2: 1180, peak: 0.1 * v, attack: 0.01 });
    tone(t, 0.2, { type: 'sawtooth', freq: 830, freq2: 600, peak: 0.03 * v, attack: 0.012 });
    noise(t, 0.2, { freq: 2400, freq2: 1600, q: 2, peak: 0.07 * v, attack: 0.015 });
  },
  critThump218(k = 1, soft = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.09, { freq: 95, freq2: 55, peak: 0.2 * v, attack: 0.002 });
    noise(t, 0.06, { type: 'lowpass', freq: 700, freq2: 250, peak: 0.16 * v, attack: 0.002 });
    if (soft) return;
    tone(t + 0.11, 0.08, { freq: 85, freq2: 50, peak: 0.14 * v, attack: 0.002 });
    noise(t + 0.11, 0.08, { freq: 1300, freq2: 600, q: 1, peak: 0.06 * v, attack: 0.004 });
  },
  critYip218(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.09, { type: 'sawtooth', freq: 900, freq2: 1500, peak: 0.06 * v, attack: 0.006 });
    tone(t + 0.14, 0.12, { type: 'sawtooth', freq: 1000, freq2: 1700, peak: 0.06 * v, attack: 0.006 });
    noise(t, 0.28, { freq: 2600, q: 2.5, peak: 0.04 * v, attack: 0.01 });
  },
  critFlush218(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 9; i++) noise(t + i * 0.045, 0.04, { freq: 900 + Math.random() * 500, q: 1.2, peak: (0.16 - i * 0.012) * v, attack: 0.003 });
    tone(t + 0.04, 0.14, { type: 'sawtooth', freq: 1250, freq2: 1050, peak: 0.05 * v, attack: 0.01 });
    tone(t + 0.22, 0.16, { type: 'sawtooth', freq: 1150, freq2: 900, peak: 0.05 * v, attack: 0.01 });
  },
  critHuff218(k = 1, pop = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.35, { type: 'lowpass', freq: 650, freq2: 260, peak: 0.24 * v, attack: 0.03 });
    noise(t + 0.02, 0.3, { freq: 1100, freq2: 600, q: 1.4, peak: 0.07 * v, attack: 0.04 });
    tone(t, 0.3, { freq: 70, freq2: 52, peak: 0.1 * v, attack: 0.03 });
    if (!pop) return;
    for (let i = 0; i < 3; i++) noise(t + 0.38 + i * 0.09, 0.025, { type: 'highpass', freq: 1800, peak: 0.16 * v, attack: 0.001 });
  },
  critRoar218(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.75, { type: 'sawtooth', freq: 78, freq2: 120, peak: 0.18 * v, attack: 0.06 });
    tone(t + 0.02, 0.7, { type: 'square', freq: 52, freq2: 66, peak: 0.07 * v, attack: 0.08 });
    noise(t, 0.75, { freq: 500, freq2: 1100, q: 1.6, peak: 0.16 * v, attack: 0.1 });
    noise(t, 0.5, { type: 'lowpass', freq: 240, peak: 0.12 * v, attack: 0.05 });
  },
  critScream219(k = 1, threat = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), n = threat ? 4 : 2;
    for (let i = 0; i < n; i++) {
      const s = t + i * 0.13, f = 1250 + Math.random() * 250;
      tone(s, 0.11, { type: 'sawtooth', freq: f, freq2: f * 1.55, peak: 0.055 * v, attack: 0.008 });
      noise(s, 0.1, { freq: f * 1.8, q: 3, peak: 0.04 * v, attack: 0.01 });
    }
    if (threat) tone(t + n * 0.13, 0.22, { type: 'sawtooth', freq: 1900, freq2: 1300, peak: 0.05 * v, attack: 0.01 });
  },
  critCroak219(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.32, { type: 'sawtooth', freq: 290, freq2: 190, peak: 0.12 * v, attack: 0.02 });
    tone(t, 0.3, { type: 'square', freq: 146, freq2: 98, peak: 0.04 * v, attack: 0.02 });
    noise(t, 0.3, { freq: 900, freq2: 600, q: 1.5, peak: 0.08 * v, attack: 0.02 });
  },
  critQuack219(k = 1, flock = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), n = flock ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const s = t + i * (0.16 + Math.random() * 0.05), f = 560 - i * 35 + Math.random() * 40;
      tone(s, 0.12, { type: 'sawtooth', freq: f, freq2: f * 0.8, peak: 0.07 * v, attack: 0.008 });
      noise(s, 0.11, { freq: 1300, q: 2.4, peak: 0.05 * v, attack: 0.01 });
    }
  },
  critSplash219(k = 1, big = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), d = big ? 0.45 : 0.25;
    noise(t, 0.08, { type: 'lowpass', freq: 800, freq2: 280, peak: 0.2 * v, attack: 0.003 });
    noise(t + 0.01, d, { freq: 2600, freq2: 1400, q: 0.8, peak: 0.1 * v, attack: 0.01 });
    for (let i = 0; i < (big ? 5 : 3); i++) noise(t + 0.08 + i * 0.06, 0.03, { freq: 1600 + Math.random() * 1800, q: 4, peak: 0.04 * v, attack: 0.003 });
  },
  swimStroke238(k = 1, fast = false, tired = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.4, k)), b = fast ? 1.25 : 1;
    noise(t, 0.05, { freq: 1500 * b, freq2: 900, q: 0.9, peak: 0.07 * v, attack: 0.004 });
    noise(t + 0.03, tired ? 0.55 : 0.4, { type: 'lowpass', freq: 520 * b, freq2: 260, peak: 0.12 * v, attack: 0.08 });
    noise(t + 0.06, 0.32, { freq: 1100 * b, freq2: 600, q: 0.7, peak: 0.045 * v, attack: 0.1 });
    for (let i = 0; i < 2; i++) { const f = 700 + Math.random() * 900; tone(t + 0.2 + Math.random() * 0.25, 0.04, { freq: f, freq2: f * 1.7, peak: 0.025 * v, attack: 0.003 }); }
    if (tired) noise(t + 0.45, 0.35, { freq: 1700, q: 0.6, peak: 0.035, attack: 0.08 });
  },
  swimEnter238(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.15, Math.min(1, k));
    tone(t, 0.18, { freq: 110, freq2: 55, peak: 0.12 * v, attack: 0.006 });
    noise(t, 0.35, { freq: 900, freq2: 420, q: 0.7, peak: 0.16 * v, attack: 0.01 });
    noise(t + 0.05, 0.5, { type: 'highpass', freq: 2400, freq2: 1700, peak: 0.05 * v, attack: 0.04 });
    for (let i = 0; i < 4; i++) { const f = 500 + Math.random() * 900; tone(t + 0.2 + Math.random() * 0.4, 0.04, { freq: f, freq2: f * 1.8, peak: 0.03 * v, attack: 0.003 }); }
  },
  swimOut238(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.15, Math.min(1, k));
    noise(t, 0.6, { freq: 1300, freq2: 700, q: 0.6, peak: 0.1 * v, attack: 0.03 });
    noise(t, 0.2, { type: 'lowpass', freq: 400, peak: 0.08 * v, attack: 0.01 });
    for (let i = 0; i < 6; i++) { const f = 600 + Math.random() * 1100; tone(t + 0.25 + i * 0.12 + Math.random() * 0.08, 0.035, { freq: f, freq2: f * 1.6, peak: 0.025 * v, attack: 0.003 }); }
  },
  paddle248(k = 1, hard = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.4, k));
    if (!BOAT249.on) {
      const L = hard ? 0.5 : 0.4;
      tone(t, 0.07, { freq: 240, freq2: 120, peak: 0.05 * v, attack: 0.004 });
      noise(t, 0.06, { freq: 1300, freq2: 800, q: 1, peak: 0.06 * v, attack: 0.004 });
      noise(t + 0.03, L, { type: 'lowpass', freq: hard ? 420 : 480, freq2: 220, peak: 0.13 * v, attack: 0.1 });
      noise(t + 0.1, L * 0.8, { freq: 900, freq2: 500, q: 1.2, peak: 0.04 * v, attack: 0.12 });
      tone(t + L * 0.9, 0.035, { type: 'triangle', freq: 310 + Math.random() * 40, freq2: 190, peak: 0.035 * v, attack: 0.002 });
      for (let i = 0; i < 3; i++) { const f = 800 + Math.random() * 1000; tone(t + L + 0.12 + i * 0.09 + Math.random() * 0.05, 0.035, { freq: f, freq2: f * 1.7, peak: 0.02 * v, attack: 0.003 }); }
      return;
    }
    paddleN249++;
    const side = paddleN249 & 1 ? 1.06 : 0.95, j = side * (0.9 + Math.random() * 0.2), w = v * (0.82 + Math.random() * 0.3);
    const L = (hard ? 0.5 : 0.4) * (0.9 + Math.random() * 0.22);
    tone(t, 0.09, { freq: 210 * j, freq2: 105 * j, peak: 0.038 * w, attack: 0.01 });
    noise(t, 0.07, { freq: 1200 * j, freq2: 750, q: 0.9, peak: 0.05 * w, attack: 0.008 });
    noise(t + 0.03, L, { type: 'lowpass', freq: (hard ? 420 : 480) * j, freq2: 220, peak: 0.12 * w, attack: 0.1 });
    noise(t + 0.1, L * 0.8, { freq: 900 * j, freq2: 480, q: 1.2, peak: 0.04 * w, attack: 0.12 });
    if (Math.random() < 0.34) tone(t + L * (0.85 + Math.random() * 0.15), 0.05, { freq: (250 + Math.random() * 60) * j, freq2: 170, peak: 0.02 * v, attack: 0.008 });
    const nd = 2 + (Math.random() < 0.5 ? 1 : 0) + (hard ? 1 : 0);
    for (let i = 0; i < nd; i++) { const f = 800 + Math.random() * 1100; tone(t + L + 0.1 + i * (0.07 + Math.random() * 0.06), 0.035, { freq: f, freq2: f * 1.7, peak: (0.012 + Math.random() * 0.012) * v, attack: 0.004 }); }
  },
  hull248(kind = 'bump', k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.4, k)), n9 = BOAT249.on, g = n9 ? 0.66 : 1;
    if (kind === 'scrape') {
      const j = n9 ? 0.88 + Math.random() * 0.24 : 1;
      noise(t, 0.7, { freq: 700 * j, freq2: 380, q: 1.1, peak: 0.16 * v * g, attack: 0.06 });
      noise(t, 0.6, { type: 'lowpass', freq: 240, peak: 0.14 * v * g, attack: 0.08 });
      for (let i = 0; i < 6; i++) noise(t + 0.05 + i * (0.06 + Math.random() * 0.05), 0.03, { freq: 1700 + Math.random() * 1600, q: 3, peak: 0.045 * v * g, attack: n9 ? 0.004 : 0.002 });
      return;
    }
    const j = n9 ? 0.88 + Math.random() * 0.24 : 0.94 + Math.random() * 0.12, b = kind === 'board' ? 0.7 : 1;
    tone(t, 0.2, { freq: 128 * j, freq2: 84 * j, peak: 0.22 * v * b * g, attack: n9 ? 0.008 : 0.004 });
    tone(t, 0.1, { type: 'triangle', freq: 260 * j, freq2: 170 * j, peak: 0.07 * v * b * g, attack: n9 ? 0.006 : 0.003 });
    noise(t, 0.05, { freq: 900, q: 1.5, peak: 0.06 * v * g, attack: n9 ? 0.005 : 0.003 });
    noise(t + 0.06, 0.4, { freq: 1000, freq2: 520, q: 0.7, peak: 0.05 * v, attack: 0.08 });
    for (let i = 0; i < 2; i++) { const f = 700 + Math.random() * 900; tone(t + 0.3 + Math.random() * 0.25, 0.035, { freq: f, freq2: f * 1.6, peak: 0.02 * v, attack: 0.003 }); }
  },
  lap249(k = 0) {
    if (!ok()) { return; }
    const v = Number.isFinite(k) ? Math.max(0, Math.min(1, k)) : 0;
    if (!lap249N) {
      if (!(v > 0)) return;
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true; src.playbackRate.value = 0.7;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.value = 500;
      const g = ctx.createGain(); g.gain.value = 0.0001;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.9;
      const lg = ctx.createGain(); lg.gain.value = 0;
      lfo.connect(lg).connect(g.gain);
      src.connect(f).connect(g).connect(sfxG338 || master);
      src.start(); lfo.start();
      lap249N = { f, g, lg, v: -1 };
    }
    if (Math.abs(v - lap249N.v) < 0.02 && !(v === 0 && lap249N.v !== 0)) return;
    lap249N.v = v;
    const t = ctx.currentTime;
    lap249N.g.gain.setTargetAtTime(0.0001 + 0.032 * v, t, 0.25);
    lap249N.lg.gain.setTargetAtTime(0.012 * v, t, 0.25);
    lap249N.f.frequency.setTargetAtTime(420 + 520 * v, t, 0.3);
  },
  critHoot219(k = 1, two = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.32, { freq: 410, freq2: 395, peak: 0.07 * v, attack: 0.06 });
    tone(t + 0.62, 0.55, { freq: 400, freq2: 360, peak: 0.08 * v, attack: 0.08 });
    noise(t + 0.62, 0.5, { type: 'lowpass', freq: 520, peak: 0.02 * v, attack: 0.1 });
    if (two) tone(t + 1.5, 0.4, { freq: 385, freq2: 350, peak: 0.05 * v, attack: 0.07 });
  },
  critKite219(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.5, { freq: 2050, freq2: 2650, peak: 0.05 * v, attack: 0.05 });
    for (let i = 0; i < 4; i++) tone(t + 0.55 + i * 0.12, 0.12, { freq: 2550 - i * 180, freq2: 2250 - i * 180, peak: (0.045 - i * 0.006) * v, attack: 0.01 });
  },
  critGrunt219(k = 1, snap = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 3; i++) {
      tone(t + i * 0.11, 0.09, { type: 'sawtooth', freq: 120 + Math.random() * 20, freq2: 90, peak: 0.09 * v, attack: 0.01 });
      noise(t + i * 0.11, 0.08, { type: 'lowpass', freq: 600, peak: 0.07 * v, attack: 0.01 });
    }
    if (!snap) return;
    noise(t + 0.38, 0.03, { type: 'highpass', freq: 2200, peak: 0.14 * v, attack: 0.001 });
    tone(t + 0.36, 0.2, { type: 'sawtooth', freq: 170, freq2: 110, peak: 0.1 * v, attack: 0.01 });
  },
  critWhine219(k = 1, yelp = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    if (yelp) tone(t, 0.09, { type: 'sawtooth', freq: 1300, freq2: 1800, peak: 0.06 * v, attack: 0.005 });
    const s = t + (yelp ? 0.12 : 0);
    tone(s, 0.45, { type: 'triangle', freq: 980, freq2: 720, peak: 0.05 * v, attack: 0.05 });
    tone(s, 0.45, { freq: 1960, freq2: 1450, peak: 0.015 * v, attack: 0.05 });
  },
  critPebble219(k = 1, hit = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    if (!hit) { noise(t, 0.06, { type: 'highpass', freq: 2500, peak: 0.05 * v, attack: 0.004 }); noise(t + 0.07, 0.03, { freq: 2300, q: 5, peak: 0.05 * v, attack: 0.002 }); return; }
    noise(t, 0.025, { freq: 1900, q: 3, peak: 0.2 * v, attack: 0.001 });
    tone(t, 0.05, { freq: 420, freq2: 260, peak: 0.08 * v, attack: 0.001 });
  },
};
Object.assign(sfx, {
  apexHowl220(k = 1, len = 1.2) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), h = Math.max(0.4, len);
    tone(t, 0.5, { type: 'sawtooth', freq: 70, freq2: 95, peak: 0.12 * v, attack: 0.06 });
    tone(t + 0.25, 0.55, { type: 'triangle', freq: 300, freq2: 470, peak: 0.16 * v, attack: 0.12 });
    tone(t + 0.78, h, { type: 'triangle', freq: 470, freq2: 500, peak: 0.17 * v, attack: 0.04 });
    tone(t + 0.78 + h - 0.05, 0.75, { type: 'triangle', freq: 500, freq2: 330, peak: 0.15 * v, attack: 0.04 });
    tone(t + 0.3, 0.5 + h, { type: 'sawtooth', freq: 205, freq2: 330, peak: 0.035 * v, attack: 0.2 });
    tone(t + 0.8 + h * 0.5, 0.4 + h * 0.5, { type: 'sine', freq: 940, freq2: 1000, peak: 0.025 * v, attack: 0.1 });
    noise(t + 0.25, 1.3 + h, { freq: 1400, freq2: 900, q: 2.4, peak: 0.05 * v, attack: 0.25 });
  },
  apexSnarl220(k = 1, len = 1.0) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.3, len);
    tone(t, l, { type: 'sawtooth', freq: 58, freq2: 84, peak: 0.2 * v, attack: l * 0.6 });
    tone(t + 0.02, l, { type: 'square', freq: 41, freq2: 52, peak: 0.07 * v, attack: l * 0.5 });
    noise(t, l, { freq: 520, freq2: 1300, q: 1.8, peak: 0.16 * v, attack: l * 0.7 });
    for (let i = 0; i < Math.round(l / 0.06); i++) noise(t + 0.05 + i * 0.06, 0.03, { type: 'lowpass', freq: 380, peak: 0.08 * v, attack: 0.004 });
  },
  apexBark220(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.18, { type: 'sawtooth', freq: 230, freq2: 120, peak: 0.2 * v, attack: 0.008 });
    tone(t, 0.2, { type: 'square', freq: 95, freq2: 60, peak: 0.08 * v, attack: 0.01 });
    noise(t, 0.16, { freq: 1100, freq2: 600, q: 1.3, peak: 0.16 * v, attack: 0.01 });
    noise(t + 0.17, 0.025, { type: 'highpass', freq: 2400, peak: 0.22 * v, attack: 0.001 });
  },
  apexSwipe220(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.24, { freq: 700, freq2: 2600, q: 0.9, peak: 0.2 * v, attack: 0.03 });
    noise(t + 0.06, 0.12, { type: 'highpass', freq: 3600, peak: 0.07 * v, attack: 0.01 });
    tone(t, 0.16, { freq: 120, freq2: 70, peak: 0.08 * v, attack: 0.01 });
  },
  apexBite220(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.03, { type: 'highpass', freq: 1800, peak: 0.34 * v, attack: 0.001 });
    tone(t, 0.12, { freq: 150, freq2: 60, peak: 0.2 * v, attack: 0.002 });
    noise(t + 0.01, 0.14, { type: 'lowpass', freq: 800, freq2: 300, peak: 0.14 * v, attack: 0.004 });
  },
  apexLand220(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.32, { freq: 62, freq2: 34, peak: 0.36 * v, attack: 0.003 });
    noise(t, 0.4, { type: 'lowpass', freq: 520, freq2: 160, peak: 0.24 * v, attack: 0.004 });
    noise(t + 0.03, 0.22, { freq: 1500, freq2: 700, q: 0.8, peak: 0.07 * v, attack: 0.01 });
  },
  apexScrape220(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 2; i++) noise(t + i * 0.22, 0.16, { freq: 900, freq2: 400, q: 0.9, peak: 0.16 * v, attack: 0.01 });
    noise(t + 0.4, 0.2, { type: 'lowpass', freq: 700, freq2: 300, peak: 0.16 * v, attack: 0.02 });
  },
  apexDie220(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 1.4, { type: 'triangle', freq: 520, freq2: 210, peak: 0.13 * v, attack: 0.05 });
    tone(t, 1.2, { type: 'sawtooth', freq: 110, freq2: 55, peak: 0.07 * v, attack: 0.1 });
    noise(t + 1.0, 1.1, { type: 'lowpass', freq: 600, freq2: 200, peak: 0.08 * v, attack: 0.2 });
  },
});
DUCK.apexHowl220 = 0.55; DUCK.apexLand220 = 0.6;
Object.assign(sfx, {
  serpentHiss221(k = 1, len = 1.0) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.2, len);
    noise(t, l + 0.15, { freq: 3800, freq2: 5200, q: 0.8, peak: 0.16 * v, attack: l * 0.75 });
    noise(t, l + 0.1, { freq: 1700, freq2: 2500, q: 1.2, peak: 0.07 * v, attack: l * 0.8 });
    noise(t + 0.05, l, { type: 'lowpass', freq: 420, freq2: 300, peak: 0.07 * v, attack: l * 0.6 });
  },
  serpentRattle221(k = 1, len = 0.9) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), n = Math.round(Math.max(0.2, len) / 0.034);
    for (let i = 0; i < n; i++) noise(t + i * 0.034, 0.022, { freq: 2600 + (i % 3) * 500, q: 1.4, peak: (0.06 + 0.06 * Math.min(1, i / 8)) * v, attack: 0.003 });
    noise(t, len, { type: 'lowpass', freq: 500, peak: 0.05 * v, attack: 0.1 });
  },
  serpentWhoosh221(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.32, { freq: 500, freq2: 1800, q: 0.7, peak: 0.22 * v, attack: 0.05 });
    noise(t + 0.08, 0.3, { type: 'highpass', freq: 3000, peak: 0.07 * v, attack: 0.02 });
    tone(t, 0.25, { freq: 90, freq2: 55, peak: 0.12 * v, attack: 0.02 });
  },
  serpentSnap221(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.025, { type: 'highpass', freq: 2200, peak: 0.3 * v, attack: 0.001 });
    tone(t, 0.1, { freq: 170, freq2: 70, peak: 0.18 * v, attack: 0.002 });
  },
  serpentSplash221(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.22, { freq: 85, freq2: 40, peak: 0.24 * v, attack: 0.004 });
    noise(t, 0.5, { freq: 900, freq2: 400, q: 0.6, peak: 0.24 * v, attack: 0.01 });
    noise(t + 0.08, 0.9, { type: 'highpass', freq: 2500, freq2: 1800, peak: 0.08 * v, attack: 0.05 });
  },
  serpentBoil221(k = 1, len = 0.9) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), n = Math.round(Math.max(0.2, len) / 0.05);
    for (let i = 0; i < n; i++) tone(t + i * 0.05 + Math.random() * 0.03, 0.05, { freq: 300 + Math.random() * 500, freq2: 700 + Math.random() * 600, peak: (0.04 + 0.05 * i / n) * v, attack: 0.004 });
    noise(t, len, { type: 'lowpass', freq: 700, peak: 0.08 * v, attack: len * 0.6 });
  },
  serpentCrush221(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.45, { freq: 260, freq2: 160, q: 2.2, peak: 0.2 * v, attack: 0.08 });
    tone(t + 0.05, 0.35, { type: 'sawtooth', freq: 48, freq2: 38, peak: 0.08 * v, attack: 0.1 });
    noise(t + 0.3, 0.06, { type: 'highpass', freq: 1500, peak: 0.12 * v, attack: 0.004 });
  },
  serpentDie221(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 1.6, { freq: 3600, freq2: 900, q: 0.8, peak: 0.13 * v, attack: 0.05 });
    tone(t + 0.4, 0.6, { freq: 70, freq2: 35, peak: 0.2 * v, attack: 0.01 });
    noise(t + 0.4, 0.8, { type: 'lowpass', freq: 400, freq2: 150, peak: 0.16 * v, attack: 0.02 });
  },
});
DUCK.serpentSplash221 = 0.6; DUCK.serpentWhoosh221 = 0.7;
Object.assign(sfx, {
  eagleScream222(k = 1, len = 1.0) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.3, len);
    tone(t, 0.14, { type: 'triangle', freq: 1900, freq2: 2600, peak: 0.1 * v, attack: 0.02 });
    tone(t + 0.12, l, { type: 'triangle', freq: 2700, freq2: 1500, peak: 0.13 * v, attack: 0.03 });
    tone(t + 0.12, l, { type: 'sawtooth', freq: 1350, freq2: 760, peak: 0.035 * v, attack: 0.05 });
    noise(t + 0.1, l * 0.9, { freq: 3200, freq2: 2000, q: 2.5, peak: 0.06 * v, attack: 0.04 });
  },
  eagleWing222(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.26, { type: 'lowpass', freq: 380, freq2: 140, peak: 0.24 * v, attack: 0.05 });
    noise(t + 0.03, 0.18, { freq: 900, freq2: 500, q: 0.7, peak: 0.07 * v, attack: 0.03 });
  },
  eagleStoop222(k = 1, len = 1.0) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.3, len);
    noise(t, l + 0.15, { freq: 500, freq2: 2600, q: 1.6, peak: 0.16 * v, attack: l * 0.85 });
    noise(t, l + 0.1, { type: 'highpass', freq: 2500, freq2: 4200, peak: 0.06 * v, attack: l * 0.9 });
    tone(t + l * 0.4, l * 0.65, { type: 'triangle', freq: 900, freq2: 1800, peak: 0.035 * v, attack: l * 0.5 });
  },
  eagleClack222(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 2; i++) { noise(t + i * 0.12, 0.02, { type: 'highpass', freq: 2600, peak: 0.3 * v, attack: 0.001 }); tone(t + i * 0.12, 0.05, { freq: 900, freq2: 500, peak: 0.08 * v, attack: 0.001 }); }
  },
  eagleHuff222(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.28, { freq: 1300, freq2: 700, q: 0.9, peak: 0.12 * v, attack: 0.03 });
    noise(t, 0.22, { type: 'lowpass', freq: 420, peak: 0.08 * v, attack: 0.02 });
  },
  eagleGust222(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.2, { freq: 70, freq2: 40, peak: 0.12 * v, attack: 0.01 });
    noise(t, 0.5, { type: 'lowpass', freq: 900, freq2: 300, peak: 0.24 * v, attack: 0.02 });
    noise(t + 0.05, 0.45, { freq: 2200, freq2: 1200, q: 0.6, peak: 0.07 * v, attack: 0.05 });
  },
  eagleDie222(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 1.3, { type: 'triangle', freq: 2300, freq2: 700, peak: 0.11 * v, attack: 0.03 });
    tone(t + 0.15, 0.9, { type: 'sawtooth', freq: 1100, freq2: 420, peak: 0.03 * v, attack: 0.05 });
    noise(t + 0.9, 0.7, { type: 'lowpass', freq: 500, freq2: 160, peak: 0.16 * v, attack: 0.05 });
  },
});
DUCK.eagleGust222 = 0.65; DUCK.eagleScream222 = 0.75;
Object.assign(sfx, {
  fishCast223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.22, { freq: 2400, freq2: 4200, q: 1.4, peak: 0.05 * v, attack: 0.05 });
    tone(t + 0.42, 0.07, { freq: 620, freq2: 300, peak: 0.05 * v, attack: 0.002 });
    noise(t + 0.42, 0.1, { type: 'lowpass', freq: 900, freq2: 300, peak: 0.05 * v, attack: 0.002 });
  },
  fishPlop223(k = 1, big = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, big ? 0.11 : 0.07, { freq: big ? 520 : 760, freq2: big ? 210 : 340, peak: (big ? 0.09 : 0.06) * v, attack: 0.002 });
    noise(t, 0.06, { type: 'lowpass', freq: 1200, freq2: 400, peak: 0.04 * v, attack: 0.002 });
  },
  fishHook223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.12, { type: 'highpass', freq: 2200, freq2: 5200, peak: 0.08 * v, attack: 0.004 });
    noise(t + 0.03, 0.18, { freq: 1700, freq2: 900, q: 1.2, peak: 0.06 * v, attack: 0.004 });
  },
  fishReel223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.025, { freq: 3200, q: 3, peak: 0.05 * v, attack: 0.001 });
  },
  fishStrain223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.16, { type: 'triangle', freq: 1350, freq2: 1180, peak: 0.025 * v, attack: 0.03 });
    noise(t, 0.14, { freq: 2600, q: 6, peak: 0.02 * v, attack: 0.03 });
  },
  fishLost223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.02, { type: 'highpass', freq: 3000, peak: 0.08 * v, attack: 0.001 });
    noise(t + 0.05, 0.2, { type: 'lowpass', freq: 700, freq2: 250, peak: 0.05 * v, attack: 0.01 });
  },
  fishSizzle223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.9, { type: 'highpass', freq: 3800, peak: 0.035 * v, attack: 0.12 });
    for (let i = 0; i < 4; i++) noise(t + 0.1 + Math.random() * 0.7, 0.02, { freq: 2500 + Math.random() * 2500, q: 3, peak: 0.04 * v, attack: 0.001 });
  },
  fishEat223(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 2; i++) noise(t + i * 0.28, 0.07, { freq: 900, freq2: 500, q: 1.1, peak: 0.07 * v, attack: 0.006 });
  },
});
Object.assign(sfx, {
  gamaCroak227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 2; i++) {
      const s = t + i * 0.42;
      tone(s, 0.34, { type: 'sawtooth', freq: 78, freq2: 62, peak: 0.14 * v, attack: 0.03 });
      tone(s, 0.34, { type: 'square', freq: 39, freq2: 33, peak: 0.07 * v, attack: 0.03 });
      for (let j = 0; j < 5; j++) noise(s + j * 0.06, 0.04, { type: 'lowpass', freq: 520, peak: 0.1 * v, attack: 0.004 });
    }
  },
  gamaClick227(k = 1, n = 4) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    let s = t;
    for (let i = 0; i < n; i++) { noise(s, 0.025, { freq: 1500, freq2: 900, q: 3, peak: 0.24 * v, attack: 0.001 }); tone(s, 0.04, { freq: 320, freq2: 180, peak: 0.07 * v, attack: 0.001 }); s += 0.2 - i * 0.03; }
  },
  gamaLash227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.16, { freq: 900, freq2: 2600, q: 1.2, peak: 0.2 * v, attack: 0.01 });
    noise(t + 0.15, 0.12, { type: 'lowpass', freq: 1400, freq2: 300, peak: 0.28 * v, attack: 0.002 });
    tone(t + 0.15, 0.1, { freq: 160, freq2: 70, peak: 0.12 * v, attack: 0.002 });
  },
  gamaSlurp227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.35, { freq: 2200, freq2: 500, q: 2.2, peak: 0.12 * v, attack: 0.03 });
    tone(t + 0.25, 0.08, { freq: 420, freq2: 220, peak: 0.06 * v, attack: 0.004 });
  },
  gamaRumble227(k = 1, len = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.3, len);
    tone(t, l, { type: 'sawtooth', freq: 46, freq2: 70, peak: 0.12 * v, attack: l * 0.7 });
    noise(t, l, { type: 'lowpass', freq: 220, freq2: 420, peak: 0.12 * v, attack: l * 0.6 });
    for (let i = 0; i < 4; i++) noise(t + l * (0.3 + i * 0.16), 0.05, { type: 'lowpass', freq: 700, peak: 0.07 * v, attack: 0.005 });
  },
  gamaThud227(k = 1, big = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, big ? 0.45 : 0.2, { freq: big ? 70 : 110, freq2: 34, peak: (big ? 0.3 : 0.14) * v, attack: 0.003 });
    noise(t, big ? 0.5 : 0.2, { type: 'lowpass', freq: big ? 700 : 900, freq2: 140, peak: (big ? 0.34 : 0.14) * v, attack: 0.003 });
    if (big) noise(t + 0.04, 0.4, { freq: 1600, freq2: 700, q: 0.8, peak: 0.1 * v, attack: 0.01 });
  },
  gamaInflate227(k = 1, len = 1.2) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.3, len);
    tone(t, l, { type: 'sawtooth', freq: 90, freq2: 210, peak: 0.09 * v, attack: l * 0.5 });
    tone(t, l, { type: 'triangle', freq: 180, freq2: 420, peak: 0.05 * v, attack: l * 0.6 });
    noise(t, l, { freq: 600, freq2: 1500, q: 2, peak: 0.05 * v, attack: l * 0.8 });
  },
  gamaBreath227(k = 1, len = 1.5) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.3, len);
    noise(t, l, { freq: 2600, freq2: 1500, q: 0.7, peak: 0.2 * v, attack: 0.06 });
    noise(t, l, { type: 'lowpass', freq: 500, freq2: 250, peak: 0.14 * v, attack: 0.05 });
    tone(t, l * 0.6, { type: 'sawtooth', freq: 70, freq2: 55, peak: 0.05 * v, attack: 0.05 });
  },
  gamaPop227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.12, { freq: 300, freq2: 60, peak: 0.3 * v, attack: 0.001 });
    noise(t, 0.08, { type: 'highpass', freq: 1500, peak: 0.3 * v, attack: 0.001 });
    noise(t + 0.03, 0.8, { freq: 2800, freq2: 1200, q: 0.8, peak: 0.12 * v, attack: 0.02 });
  },
  gamaGrunt227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.22, { type: 'sawtooth', freq: 105, freq2: 72, peak: 0.12 * v, attack: 0.02 });
    noise(t, 0.2, { type: 'lowpass', freq: 600, freq2: 300, peak: 0.1 * v, attack: 0.02 });
  },
  gamaDie227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 1.2, { type: 'sawtooth', freq: 82, freq2: 38, peak: 0.16 * v, attack: 0.03 });
    noise(t + 0.9, 0.9, { type: 'lowpass', freq: 600, freq2: 120, peak: 0.24 * v, attack: 0.05 });
    noise(t + 1.0, 0.7, { freq: 1600, freq2: 600, q: 0.8, peak: 0.08 * v, attack: 0.05 });
  },
  ten227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 5; i++) tone(t + i * 0.055, 0.04, { type: 'triangle', freq: 2300 - i * 80, freq2: 1700, peak: 0.06 * v, attack: 0.003 });
  },
  mamushi227(k = 1, len = 0.6) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.15, len);
    noise(t, l, { type: 'highpass', freq: 4200, freq2: 3600, peak: 0.09 * v, attack: 0.03 });
    noise(t, l, { freq: 6500, q: 1.5, peak: 0.04 * v, attack: 0.03 });
  },
  oshidori227(k = 1, fly = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    if (fly) { for (let i = 0; i < 5; i++) noise(t + i * 0.09, 0.06, { type: 'lowpass', freq: 900, peak: 0.08 * v, attack: 0.01 }); noise(t, 0.3, { type: 'lowpass', freq: 1400, freq2: 500, peak: 0.06 * v, attack: 0.01 }); }
    tone(t, 0.12, { type: 'triangle', freq: 1500, freq2: 2100, peak: 0.04 * v, attack: 0.01 });
    tone(t + 0.16, 0.1, { type: 'triangle', freq: 1600, freq2: 2000, peak: 0.03 * v, attack: 0.01 });
  },
  yuBlub227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.09, { freq: 140 + Math.random() * 90, freq2: 320, peak: 0.05 * v, attack: 0.01 });
    noise(t + 0.06, 0.05, { type: 'lowpass', freq: 800, peak: 0.03 * v, attack: 0.002 });
  },
  yuHiss227(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 1.4, { freq: 3000, freq2: 2400, q: 0.6, peak: 0.035 * v, attack: 0.4 });
  },
});
DUCK.gamaThud227 = 0.6; DUCK.gamaPop227 = 0.6; DUCK.gamaCroak227 = 0.75;
Object.assign(sfx, {
  stagBark233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.16, { type: 'sawtooth', freq: 420, freq2: 260, peak: 0.12 * v, attack: 0.005 });
    noise(t, 0.16, { freq: 1300, freq2: 700, q: 1.4, peak: 0.12 * v, attack: 0.004 });
  },
  stagStamp233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.09, { freq: 120, freq2: 60, peak: 0.12 * v, attack: 0.002 });
    noise(t, 0.08, { type: 'lowpass', freq: 1800, freq2: 500, peak: 0.12 * v, attack: 0.002 });
  },
  stagSnort233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.22, { freq: 1600, freq2: 600, q: 0.9, peak: 0.2 * v, attack: 0.01 });
    noise(t + 0.02, 0.18, { type: 'lowpass', freq: 500, peak: 0.1 * v, attack: 0.01 });
  },
  stagBellow233(k = 1, len = 1.4) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), l = Math.max(0.4, len);
    tone(t, l, { type: 'sawtooth', freq: 110, freq2: 190, peak: 0.13 * v, attack: l * 0.3 });
    tone(t, l, { type: 'square', freq: 55, freq2: 82, peak: 0.06 * v, attack: l * 0.3 });
    tone(t + l * 0.45, l * 0.55, { type: 'triangle', freq: 520, freq2: 300, peak: 0.05 * v, attack: 0.05 });
    noise(t, l, { freq: 900, freq2: 1400, q: 1.2, peak: 0.06 * v, attack: l * 0.4 });
  },
  stagGrunt233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.2, { type: 'sawtooth', freq: 140, freq2: 95, peak: 0.12 * v, attack: 0.015 });
    noise(t, 0.18, { type: 'lowpass', freq: 700, freq2: 350, peak: 0.08 * v, attack: 0.015 });
  },
  stagSqueal233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.45, { type: 'triangle', freq: 900, freq2: 1500, peak: 0.07 * v, attack: 0.04 });
    tone(t, 0.45, { type: 'sawtooth', freq: 450, freq2: 760, peak: 0.04 * v, attack: 0.04 });
  },
  stagWhoosh233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.32, { freq: 500, freq2: 1800, q: 1.1, peak: 0.16 * v, attack: 0.08 });
  },
  stagStomp233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.4, { freq: 80, freq2: 32, peak: 0.3 * v, attack: 0.003 });
    noise(t, 0.4, { type: 'lowpass', freq: 1200, freq2: 160, peak: 0.3 * v, attack: 0.003 });
    noise(t + 0.03, 0.25, { freq: 2600, freq2: 900, q: 0.8, peak: 0.08 * v, attack: 0.01 });
  },
  stagPaw233(k = 1, n = 3) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < n; i++) noise(t + 0.15 + i * 0.36, 0.2, { freq: 2200, freq2: 900, q: 0.9, peak: 0.14 * v, attack: 0.01 });
  },
  stagGallop233(k = 1, len = 2) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), n = Math.max(2, Math.round(len / 0.22));
    for (let i = 0; i < n; i++) { const s = t + i * 0.22; tone(s, 0.07, { freq: 95, freq2: 50, peak: 0.12 * v, attack: 0.002 }); tone(s + 0.07, 0.06, { freq: 85, freq2: 45, peak: 0.09 * v, attack: 0.002 }); }
  },
  stagSkid233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.5, { freq: 1800, freq2: 600, q: 0.7, peak: 0.16 * v, attack: 0.01 });
  },
  stagCrack233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.06, { type: 'highpass', freq: 1800, peak: 0.34 * v, attack: 0.001 });
    tone(t, 0.25, { freq: 180, freq2: 70, peak: 0.24 * v, attack: 0.002 });
    noise(t + 0.02, 0.35, { type: 'lowpass', freq: 900, freq2: 200, peak: 0.18 * v, attack: 0.004 });
  },
  stagDie233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.9, { type: 'sawtooth', freq: 150, freq2: 60, peak: 0.12 * v, attack: 0.03 });
    noise(t + 0.7, 0.6, { type: 'lowpass', freq: 800, freq2: 150, peak: 0.24 * v, attack: 0.01 });
  },
  yamadori233(k = 1, fly = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    if (fly) { for (let i = 0; i < 10; i++) noise(t + i * 0.035, 0.03, { type: 'lowpass', freq: 1100, peak: 0.13 * v, attack: 0.003 }); noise(t, 0.5, { freq: 700, freq2: 400, q: 0.8, peak: 0.08 * v, attack: 0.01 }); return; }
    tone(t, 0.06, { type: 'triangle', freq: 620, freq2: 480, peak: 0.04 * v, attack: 0.005 });
    tone(t + 0.12, 0.06, { type: 'triangle', freq: 600, freq2: 470, peak: 0.035 * v, attack: 0.005 });
  },
  risu233(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 7; i++) tone(t + i * 0.045, 0.03, { type: 'triangle', freq: 3100 - i * 60, freq2: 2500, peak: 0.04 * v, attack: 0.002 });
  },
  otter236(k = 1, alarm = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), j = 0.94 + Math.random() * 0.12;
    tone(t, 0.09, { type: 'triangle', freq: 2100 * j, freq2: 3000 * j, peak: 0.05 * v, attack: 0.006 });
    if (alarm) tone(t + 0.13, 0.12, { type: 'square', freq: 2600 * j, freq2: 3400 * j, peak: 0.025 * v, attack: 0.004 });
  },
  otterSplash236(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    noise(t, 0.08, { type: 'highpass', freq: 1400, peak: 0.12 * v, attack: 0.002 });
    noise(t + 0.02, 0.4, { type: 'lowpass', freq: 1300, freq2: 300, peak: 0.14 * v, attack: 0.004 });
    tone(t + 0.03, 0.12, { freq: 420, freq2: 180, peak: 0.05 * v, attack: 0.003 });
  },
  kawasemi236(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 2; i++) tone(t + i * 0.2, 0.15, { freq: 4300, freq2: 3900, peak: 0.035 * v, attack: 0.01 });
  },
  kawasemiDive236(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.07, { freq: 900, freq2: 260, peak: 0.06 * v, attack: 0.002 });
    noise(t, 0.16, { freq: 2600, freq2: 1200, q: 1.2, peak: 0.05 * v, attack: 0.002 });
  },
  musasabi236(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 9; i++) tone(t + i * 0.045, 0.035, { type: 'sawtooth', freq: 260 - i * 6, freq2: 200, peak: 0.035 * v, attack: 0.004 });
  },
});
DUCK.stagStomp233 = 0.6; DUCK.stagCrack233 = 0.6; DUCK.stagBellow233 = 0.75;
Object.assign(sfx, {
  mat233(mat = 'fur', power = 0.5, flags = 0) {
    if (!ok()) return;
    const t = ctx.currentTime, p = Math.max(0, Math.min(1, Number(power) || 0)), f = flags | 0, G = Math.max(0.01, sfxGain.hit);
    const weak = f & 1, kill = f & 2, big = f & 4, hard = f & 8, rel = f & 16, small = f & 64, j = 0.92 + Math.random() * 0.16;
    const k = (1 + (weak ? 0.35 : 0) + (kill ? 0.45 : 0) + (big ? 0.2 : 0)) * (small ? 0.55 : 1) * G;
    const body = hard ? 0.7 : 1, skin = hard ? 1.6 : 1;
    if (mat === 'fur' || mat === 'ape' || mat === 'lightFur') {
      const s = mat === 'fur' ? 1 : mat === 'ape' ? 1.18 : 1.6, a = mat === 'fur' ? 1 : mat === 'ape' ? 0.85 : 0.6;
      if (rel) {
        tone(t, 0.18, { freq: 62 * s * j, freq2: 32 * s, peak: 0.2 * a * k * body, attack: 0.006 });
        noise(t + 0.01, 0.24, { freq: 1700 * j, freq2: 900, q: 0.6, peak: 0.06 * a * k * skin, attack: 0.02 });
        if (kill) tone(t + 0.02, 0.7, { freq: 48 * s, freq2: 24, peak: 0.36 * a * G, attack: 0.01 });
        return;
      }
      tone(t, 0.22 + p * 0.16, { freq: 78 * s * j, freq2: 36 * s, peak: (0.32 + p * 0.22) * a * k * body, attack: 0.003 });
      noise(t, 0.16 + p * 0.08, { type: 'lowpass', freq: 520 * s * j, freq2: 140, peak: (0.26 + p * 0.14) * a * k * body, attack: 0.003 });
      noise(t + 0.004, 0.1, { freq: 2600 * j, q: 0.7, peak: 0.07 * a * k * skin, attack: 0.006 });
      if (weak) {
        tone(t + 0.006, 0.07, { type: 'triangle', freq: 460 * s * j, freq2: 230 * s, peak: 0.16 * a * k, attack: 0.001 });
        noise(t + 0.004, 0.018, { type: 'highpass', freq: 2400, peak: 0.2 * a * k, attack: 0.0008 });
      }
      if (kill) tone(t + 0.01, 0.6, { freq: 52 * s, freq2: 24, peak: 0.42 * a * G, attack: 0.006 });
    } else if (mat === 'wolf') {
      if (!rel) {
        tone(t, 0.18 + p * 0.12, { freq: 96 * j, freq2: 44, peak: (0.26 + p * 0.18) * k * body, attack: 0.003 });
        noise(t, 0.12 + p * 0.06, { type: 'lowpass', freq: 700 * j, freq2: 180, peak: (0.2 + p * 0.1) * k * body, attack: 0.003 });
        noise(t + 0.004, 0.09, { freq: 3200 * j, q: 0.8, peak: 0.06 * k * skin, attack: 0.006 });
        if (weak) tone(t + 0.006, 0.06, { type: 'triangle', freq: 560 * j, freq2: 300, peak: 0.13 * k, attack: 0.001 });
      } else noise(t + 0.01, 0.2, { freq: 2100 * j, freq2: 1100, q: 0.6, peak: 0.05 * k, attack: 0.02 });
      if ((f & 32) && !rel && (weak || big || kill || p >= 0.7 || small)) {
        const y = t + 0.05;
        tone(y, 0.16, { type: 'triangle', freq: 1250 * j, freq2: 720 * j, peak: 0.1 * k, attack: 0.01 });
        tone(y, 0.14, { freq: 2500 * j, freq2: 1500 * j, peak: 0.03 * k, attack: 0.01 });
        noise(y, 0.1, { freq: 1600 * j, q: 2, peak: 0.04 * k, attack: 0.01 });
      }
      if (kill && !rel) tone(t + 0.22, 0.7, { type: 'triangle', freq: 900 * j, freq2: 320, peak: 0.07 * G * (small ? 0.6 : 1), attack: 0.04 });
    } else if (mat === 'scale') {
      if (rel) {
        for (let i = 0; i < 5; i++) noise(t + 0.03 + i * 0.045 + Math.random() * 0.03, 0.01, { type: 'highpass', freq: 4200 + Math.random() * 2000, peak: 0.06 * k * (1 - i * 0.12), attack: 0.0008 });
        if (kill) noise(t + 0.05, 0.8, { type: 'highpass', freq: 3800, freq2: 2400, peak: 0.08 * G, attack: 0.06 });
        return;
      }
      const n = 3 + Math.round(p * 2);
      let ct = t + 0.002;
      for (let i = 0; i < n; i++) {
        noise(ct, 0.012, { type: 'highpass', freq: 3200 + Math.random() * 2400, peak: (0.22 + p * 0.1) * k * (hard ? 1.2 : 0.8) * (1 - i * 0.12), attack: 0.0007 });
        ct += 0.006 + Math.random() * 0.01;
      }
      tone(t + 0.004, 0.06, { type: 'triangle', freq: 1350 * j, freq2: 980 * j, peak: 0.1 * k, attack: 0.001 });
      tone(t + 0.004, 0.05, { type: 'square', freq: 520 * j, freq2: 330, peak: 0.04 * k, attack: 0.001 });
      tone(t, 0.18 + p * 0.1, { freq: 110 * j, freq2: 48, peak: (0.24 + p * 0.16) * k * body, attack: 0.003 });
      if (weak) {
        noise(t + 0.006, 0.09, { freq: 950 * j, freq2: 420, q: 1.4, peak: 0.22 * k, attack: 0.002 });
        for (let i = 0; i < 3; i++) noise(t + 0.01 + i * 0.012, 0.012, { type: 'highpass', freq: 2200 + Math.random() * 1500, peak: 0.18 * k, attack: 0.0008 });
      }
      if (kill) tone(t + 0.01, 0.5, { freq: 64, freq2: 28, peak: 0.35 * G, attack: 0.006 });
    } else if (mat === 'feather') {
      if (rel) {
        noise(t, 0.35, { freq: 2400 * j, freq2: 1600, q: 0.5, peak: 0.045 * k, attack: 0.05 });
        if (kill) for (let i = 0; i < 8; i++) noise(t + 0.03 + i * 0.05, 0.04, { freq: 1100 + Math.random() * 600, q: 1.2, peak: 0.1 * G * (1 - i / 9), attack: 0.004 });
        return;
      }
      noise(t, 0.12 + p * 0.06, { type: 'lowpass', freq: 3200 * j, freq2: 700, peak: (0.26 + p * 0.14) * k, attack: 0.002 });
      for (let i = 0; i < 4; i++) noise(t + 0.02 + i * 0.028, 0.035, { freq: 1300 * j + Math.random() * 500, q: 1.2, peak: (0.12 - i * 0.02) * k, attack: 0.003 });
      tone(t, 0.14 + p * 0.08, { freq: 140 * j, freq2: 70, peak: (0.18 + p * 0.12) * k * body, attack: 0.003 });
      tone(t + 0.005, 0.04, { type: 'triangle', freq: 1800 * j, freq2: 1100 * j, peak: 0.08 * k, attack: 0.001 });
      noise(t + 0.005, 0.015, { type: 'highpass', freq: 3000, peak: 0.12 * k, attack: 0.0008 });
      if (weak) {
        tone(t + 0.006, 0.07, { type: 'triangle', freq: 980 * j, freq2: 520, peak: 0.14 * k, attack: 0.001 });
        noise(t + 0.008, 0.02, { type: 'highpass', freq: 2600, peak: 0.2 * k, attack: 0.0008 });
      }
      if (kill) tone(t + 0.01, 0.4, { freq: 90, freq2: 40, peak: 0.3 * G, attack: 0.006 });
    } else if (mat === 'toad') {
      if (rel) {
        noise(t, 0.2, { freq: 520 * j, freq2: 260, q: 3, peak: 0.1 * k, attack: 0.02 });
        for (let i = 0; i < 3; i++) tone(t + 0.08 + i * 0.07 + Math.random() * 0.03, 0.03, { freq: 900 + Math.random() * 300, freq2: 1400, peak: 0.03 * k, attack: 0.002 });
        if (kill) noise(t + 0.02, 0.5, { freq: 420, freq2: 160, q: 2.5, peak: 0.16 * G, attack: 0.03 });
        return;
      }
      noise(t, 0.05 + p * 0.02, { freq: 1500 * j, freq2: 600, q: 1.8, peak: (0.34 + p * 0.12) * k, attack: 0.0012 });
      noise(t + 0.012, 0.16 + p * 0.08, { freq: 760 * j, freq2: 230, q: 4, peak: (0.16 + p * 0.08) * k, attack: 0.008 });
      tone(t, 0.2 + p * 0.14, { freq: 88 * j, freq2: 38, peak: (0.3 + p * 0.2) * k * body, attack: 0.003 });
      noise(t + 0.003, 0.03, { freq: 2200 * j, q: 3, peak: 0.06 * k, attack: 0.001 });
      if (weak || big) {
        tone(t, 0.12, { freq: 210 * j, freq2: 55, peak: 0.45 * k, attack: 0.002 });
        noise(t + 0.004, 0.24, { type: 'lowpass', freq: 2400, freq2: 220, peak: 0.38 * k, attack: 0.002 });
        for (let i = 0; i < 4; i++) noise(t + 0.04 + i * 0.035 + Math.random() * 0.02, 0.02, { freq: 1000 + Math.random() * 1500, q: 2, peak: 0.08 * k, attack: 0.001 });
      }
      if (kill) tone(t + 0.01, 0.6, { freq: 60, freq2: 26, peak: 0.4 * G, attack: 0.006 });
    } else if (mat === 'hide') {
      if (rel) {
        tone(t, 0.2, { freq: 58 * j, freq2: 30, peak: 0.2 * k * body, attack: 0.006 });
        noise(t + 0.01, 0.22, { freq: 1500 * j, freq2: 800, q: 0.7, peak: 0.05 * k * skin, attack: 0.02 });
        if (kill) {
          tone(t + 0.02, 0.75, { freq: 44, freq2: 22, peak: 0.34 * G, attack: 0.01 });
          noise(t + 0.18, 0.7, { type: 'lowpass', freq: 520, freq2: 120, peak: 0.1 * G, attack: 0.08 });
        }
        return;
      }
      tone(t, 0.2 + p * 0.14, { freq: 70 * j, freq2: 34, peak: (0.3 + p * 0.2) * k * body, attack: 0.003 });
      noise(t, 0.15 + p * 0.08, { type: 'lowpass', freq: 600 * j, freq2: 150, peak: (0.24 + p * 0.12) * k * body, attack: 0.003 });
      noise(t + 0.003, 0.07, { freq: 1900 * j, q: 1.6, peak: 0.09 * k * skin, attack: 0.004 });
      noise(t + 0.014, 0.03, { freq: 3400 * j, q: 2, peak: 0.05 * k * skin, attack: 0.002 });
      if (weak) {
        noise(t + 0.006, 0.12, { freq: 700 * j, freq2: 300, q: 2.2, peak: 0.2 * k, attack: 0.002 });
        tone(t + 0.02, 0.14, { type: 'sawtooth', freq: 180 * j, freq2: 90, peak: 0.06 * k, attack: 0.004 });
        noise(t + 0.004, 0.016, { type: 'highpass', freq: 2300, peak: 0.16 * k, attack: 0.0008 });
      }
      if ((f & 32) && (weak || big || kill || p >= 0.7)) {
        const y = t + 0.06;
        tone(y, 0.13, { type: 'triangle', freq: 540 * j, freq2: 300 * j, peak: 0.08 * k, attack: 0.008 });
        noise(y, 0.1, { freq: 900 * j, q: 3, peak: 0.04 * k, attack: 0.008 });
      }
      if (kill) tone(t + 0.01, 0.65, { freq: 50, freq2: 24, peak: 0.4 * G, attack: 0.006 });
    } else if (mat === 'antler') {
      if (rel) {
        noise(t, 0.3, { freq: 2600 * j, freq2: 1600, q: 0.5, peak: 0.03 * k, attack: 0.05 });
        for (let i = 0; i < 2; i++) noise(t + 0.06 + i * 0.07 + Math.random() * 0.03, 0.01, { type: 'highpass', freq: 3800 + Math.random() * 1500, peak: 0.04 * k, attack: 0.0008 });
        if (kill) tone(t + 0.02, 0.7, { freq: 44, freq2: 22, peak: 0.3 * G, attack: 0.01 });
        return;
      }
      tone(t, 0.06, { type: 'triangle', freq: 760 * j, freq2: 430 * j, peak: (0.18 + p * 0.08) * k, attack: 0.001 });
      tone(t, 0.05, { type: 'square', freq: 310 * j, freq2: 210, peak: 0.05 * k, attack: 0.001 });
      noise(t, 0.05, { freq: 1200 * j, q: 3, peak: 0.16 * k, attack: 0.001 });
      noise(t, 0.012, { type: 'highpass', freq: 3600, peak: (0.22 + p * 0.08) * k, attack: 0.0007 });
      tone(t + 0.004, 0.12, { freq: 120 * j, freq2: 60, peak: 0.16 * k, attack: 0.003 });
      const n = 3 + Math.round(p * 2);
      for (let i = 0; i < n; i++) noise(t + 0.1 + i * 0.04 + Math.random() * 0.03, 0.008, { type: 'highpass', freq: 3400 + Math.random() * 2400, peak: 0.05 * k * (1 - i * 0.12), attack: 0.0006 });
      if (f & 128) {
        noise(t, 0.07, { type: 'highpass', freq: 1600, peak: 0.55 * G, attack: 0.0006 });
        noise(t + 0.006, 0.18, { freq: 2400, freq2: 900, q: 1, peak: 0.3 * G, attack: 0.002 });
        tone(t, 0.12, { type: 'triangle', freq: 1500 * j, freq2: 260, peak: 0.2 * G, attack: 0.001 });
        tone(t + 0.004, 0.3, { freq: 160, freq2: 55, peak: 0.3 * G, attack: 0.003 });
        const l = t + 0.42 + Math.random() * 0.08;
        tone(l, 0.05, { type: 'triangle', freq: 340 * j, freq2: 200, peak: 0.12 * G, attack: 0.001 });
        noise(l, 0.01, { type: 'highpass', freq: 2800, peak: 0.1 * G, attack: 0.0006 });
        tone(l + 0.2, 0.04, { type: 'triangle', freq: 360 * j, freq2: 220, peak: 0.06 * G, attack: 0.001 });
      }
      if (kill) tone(t + 0.01, 0.6, { freq: 50, freq2: 24, peak: 0.38 * G, attack: 0.006 });
    } else if (mat === 'shell') {
      if (rel) return;
      tone(t, 0.05, { type: 'triangle', freq: 1900 * j, freq2: 1500 * j, peak: 0.12 * k, attack: 0.001 });
      noise(t, 0.015, { type: 'highpass', freq: 3400, peak: 0.2 * k, attack: 0.0008 });
      tone(t + 0.002, 0.04, { freq: 420 * j, freq2: 300, peak: 0.12 * k, attack: 0.002 });
      if (kill) noise(t + 0.02, 0.06, { freq: 1600, q: 2, peak: 0.12 * k, attack: 0.002 });
    }
  },
});
DUCK.mat233 = 0.6;
Object.assign(sfx, {
  hoof238(power = 0.5, kind = 'ground', depth = 0, i = 0) {
    if (!ok()) return;
    const t = ctx.currentTime + Math.random() * 0.012, p = Math.max(0.1, Math.min(1, Number.isFinite(power) ? power : 0.5));
    const j = (i < 2 ? 1.08 : 0.94) * (0.94 + Math.random() * 0.12);
    if (kind === 'water') {
      const d = Math.max(0, Math.min(1, (Number.isFinite(depth) ? depth : 0.1) / 0.5));
      noise(t, 0.09 + d * 0.05, { freq: 1300 * j, freq2: 500, q: 0.8, peak: (0.1 + p * 0.12) * (0.7 + d * 0.5), attack: 0.003 });
      tone(t, 0.06, { freq: 240 * j, freq2: 120, peak: 0.05 + p * 0.05, attack: 0.002 });
      noise(t + 0.05, 0.16 + p * 0.08, { type: 'highpass', freq: 2600, peak: 0.03 + p * 0.04, attack: 0.02 });
      return;
    }
    tone(t, 0.05, { type: 'triangle', freq: 520 * j, freq2: 300 * j, peak: 0.04 + p * 0.05, attack: 0.001 });
    tone(t, 0.1 + p * 0.06, { freq: 95 * j, freq2: 45, peak: 0.08 + p * 0.16, attack: 0.002 });
    if (kind === 'gravel' || kind === 'rock') {
      noise(t, 0.07 + p * 0.04, { freq: 2600 * j, q: 0.9, peak: 0.05 + p * 0.07, attack: 0.002 });
      noise(t + 0.02 + Math.random() * 0.02, 0.012, { type: 'highpass', freq: 3800 + Math.random() * 1500, peak: 0.03 + p * 0.03, attack: 0.0008 });
      if (kind === 'rock') tone(t, 0.035, { type: 'triangle', freq: 1150 * j, freq2: 820, peak: 0.03 + p * 0.03, attack: 0.0008 });
    } else {
      noise(t, 0.08 + p * 0.05, { type: 'lowpass', freq: 700 * j, freq2: 200, peak: 0.06 + p * 0.1, attack: 0.002 });
      noise(t + 0.01, 0.04, { freq: 1700 * j, q: 1.2, peak: 0.015 + p * 0.025, attack: 0.003 });
    }
  },
  snort238() {
    if (!ok()) return;
    const t = ctx.currentTime;
    noise(t, 0.32, { freq: 900, freq2: 420, q: 0.7, peak: 0.08, attack: 0.03 });
    for (let k = 0; k < 5; k++) noise(t + 0.03 + k * 0.045, 0.03, { type: 'lowpass', freq: 520, peak: 0.05 * (1 - k * 0.15), attack: 0.004 });
  },
  whinny238(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, s = Math.max(0.3, Math.min(1.3, Number.isFinite(k) ? k : 1)), len = 0.45 + s * 0.6;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    const f = ctx.createBiquadFilter(), g = ctx.createGain(), dest = out();
    o.type = 'sawtooth'; o2.type = 'sawtooth';
    const top = 900 + s * 300;
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(top, t + 0.14);
    o.frequency.exponentialRampToValueAtTime(top * 0.8, t + len * 0.55);
    o.frequency.exponentialRampToValueAtTime(380, t + len);
    o2.frequency.setValueAtTime(523, t);
    o2.frequency.exponentialRampToValueAtTime(top * 1.01, t + 0.14);
    o2.frequency.exponentialRampToValueAtTime(top * 0.81, t + len * 0.55);
    o2.frequency.exponentialRampToValueAtTime(384, t + len);
    lfo.frequency.value = 14 + s * 4; lg.gain.value = 40 + s * 30;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.4;
    env(g, t, 0.04, 0.05 + s * 0.04, len);
    o.connect(f); o2.connect(f); f.connect(g).connect(dest);
    o.onended = () => { o.disconnect(); o2.disconnect(); lfo.disconnect(); lg.disconnect(); f.disconnect(); g.disconnect(); };
    for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + len + 0.1); }
    noise(t, len * 0.8, { freq: 1800, q: 0.9, peak: 0.025 + s * 0.015, attack: 0.05 });
    noise(t + len * 0.85, 0.22, { freq: 800, freq2: 400, q: 0.8, peak: 0.05, attack: 0.02 });
  },
  whistle238() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.32, { freq: 1700, freq2: 2600, peak: 0.07, attack: 0.03 });
    tone(t + 0.4, 0.42, { freq: 2600, freq2: 1500, peak: 0.07, attack: 0.03 });
    noise(t, 0.75, { freq: 2200, q: 3, peak: 0.015, attack: 0.04 });
  },
  ropeWhirr241(air = false) {
    if (!ok()) return;
    const t = ctx.currentTime, n = air ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const at = t + (air ? 0 : i === 0 ? 0.02 : 0.2), L = air ? 0.14 : i === 0 ? 0.18 : 0.14;
      noise(at, L, { freq: 520 + i * 260, freq2: 1500 + i * 500, q: 2.2, peak: 0.07 + 0.03 * i, attack: L * 0.55 });
      tone(at, L, { type: 'triangle', freq: 150 + i * 50, freq2: 260 + i * 80, peak: 0.02, attack: L * 0.5 });
    }
  },
  ropeThrow241(T = 0.3) {
    if (!ok()) return;
    const t = ctx.currentTime, L = Math.max(0.16, Math.min(0.8, T));
    noise(t, 0.2, { freq: 1900, freq2: 700, q: 1.1, peak: 0.13, attack: 0.02 });
    noise(t + 0.03, L, { freq: 3200, freq2: 1800, q: 3.5, peak: 0.04, attack: 0.03 });
    tone(t, 0.12, { type: 'triangle', freq: 240, freq2: 120, peak: 0.03, attack: 0.01 });
  },
  ropeBite241(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.2, Math.min(1.4, k)), j = 0.94 + Math.random() * 0.12;
    tone(t, 0.16, { type: 'square', freq: 2350 * j, freq2: 2200 * j, peak: 0.07 * a, attack: 0.001 });
    tone(t, 0.3, { type: 'triangle', freq: 3620 * j, freq2: 3500 * j, peak: 0.05 * a, attack: 0.001 });
    tone(t + 0.004, 0.09, { freq: 1180 * j, freq2: 900 * j, peak: 0.09 * a, attack: 0.001 });
    noise(t, 0.05, { freq: 4200, q: 0.9, peak: 0.16 * a, attack: 0.001 });
    for (let i = 0; i < 5; i++) noise(t + 0.03 + i * (0.03 + Math.random() * 0.03), 0.03, { freq: 1600 + Math.random() * 2600, q: 3, peak: 0.07 * a, attack: 0.002 });
    tone(t + 0.1, 0.12, { type: 'sawtooth', freq: 96, freq2: 150, peak: 0.05 * a, attack: 0.02 });
  },
  ropeCreak241(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.2, Math.min(1.4, k)), f = 170 + Math.random() * 90;
    tone(t, 0.16, { type: 'sawtooth', freq: f, freq2: f * 1.5, peak: 0.028 * a, attack: 0.05 });
    noise(t, 0.2, { freq: 780 + Math.random() * 300, freq2: 1250, q: 6, peak: 0.07 * a, attack: 0.06 });
    noise(t + 0.02, 0.05, { type: 'lowpass', freq: 500, peak: 0.05 * a, attack: 0.004 });
  },
  ropeRasp241(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.2, Math.min(1.4, k));
    noise(t, 0.26, { freq: 2600, freq2: 1700, q: 1.6, peak: 0.075 * a, attack: 0.05 });
    noise(t, 0.26, { freq: 900, freq2: 600, q: 2.5, peak: 0.04 * a, attack: 0.06 });
  },
  lookoutWind245(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, a = Math.max(0.2, Math.min(1.4, k));
    noise(t, 3.4, { freq: 340, freq2: 620, q: 0.7, peak: 0.05 * a, attack: 1.3 });
    noise(t + 0.9, 2.9, { freq: 900, freq2: 520, q: 1.1, peak: 0.03 * a, attack: 1.2 });
    noise(t + 0.4, 3.2, { freq: 2600, freq2: 1900, q: 2.2, peak: 0.01 * a, attack: 1.5 });
  },
  houndBark269(k = 1, n = 1) {
    if (!ok()) return;
    const t0 = ctx.currentTime, v = Math.max(0.1, k), m = Math.max(1, Math.min(3, Math.round(n)));
    for (let i = 0; i < m; i++) {
      const t = t0 + i * (0.2 + Math.random() * 0.05), p = 0.94 + Math.random() * 0.12;
      tone(t, 0.07, { freq: 150 * p, freq2: 90 * p, peak: 0.16 * v, attack: 0.004 });
      tone(t + 0.01, 0.13, { type: 'sawtooth', freq: 330 * p, freq2: 470 * p, peak: 0.12 * v, attack: 0.012 });
      tone(t + 0.07, 0.1, { type: 'sawtooth', freq: 470 * p, freq2: 260 * p, peak: 0.1 * v, attack: 0.008 });
      tone(t + 0.01, 0.16, { type: 'triangle', freq: 900 * p, freq2: 700 * p, peak: 0.05 * v, attack: 0.012 });
      noise(t, 0.16, { freq: 1300 * p, freq2: 800, q: 1.4, peak: 0.09 * v, attack: 0.008 });
    }
  },
  houndYelp269(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.16, { type: 'sawtooth', freq: 1100, freq2: 1700, peak: 0.09 * v, attack: 0.004 });
    tone(t + 0.02, 0.18, { type: 'triangle', freq: 2200, freq2: 1500, peak: 0.05 * v, attack: 0.006 });
    tone(t + 0.24, 0.12, { type: 'sawtooth', freq: 1300, freq2: 1600, peak: 0.06 * v, attack: 0.004 });
    tone(t + 0.42, 0.5, { type: 'triangle', freq: 950, freq2: 700, peak: 0.04 * v, attack: 0.05 });
    noise(t, 0.2, { freq: 2400, q: 2, peak: 0.04 * v, attack: 0.005 });
  },
  houndWhine269(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.6, { type: 'triangle', freq: 820, freq2: 1050, peak: 0.035 * v, attack: 0.08 });
    tone(t + 0.5, 0.5, { type: 'triangle', freq: 1050, freq2: 760, peak: 0.03 * v, attack: 0.04 });
    noise(t, 1.0, { freq: 1800, q: 3, peak: 0.012 * v, attack: 0.2 });
  },
  houndSnuff269(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    for (let i = 0; i < 4; i++) noise(t + i * 0.09, 0.05, { freq: 2600 + Math.random() * 800, q: 1.5, peak: 0.05 * v, attack: 0.008 });
  },
  houndBay270(kind = 'chop', pitch = 1, len = 0.14, k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), p = Math.max(0.6, Math.min(1.6, pitch)), bawl = kind === 'bawl';
    const L = Math.max(0.08, Math.min(1, len));
    const d = route ? geo.d : 0, front = route ? geo.front : 1;
    const vox = ctx.createGain(); vox.gain.value = front < 0 ? 1 + 0.3 * front : 1;
    let head = vox;
    const nodes = [vox];
    if (front < 0) {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6;
      lp.frequency.value = 900 * Math.pow(9000 / 900, 1 + front);
      vox.connect(lp); head = lp; nodes.push(lp);
    }
    head.connect(out());
    const wet = 0.12 + 0.55 * Math.min(1, d / 40), verb = echo270();
    if (verb) { const sg = ctx.createGain(); sg.gain.value = wet; vox.connect(sg).connect(verb); nodes.push(sg); }
    setTimeout(() => { for (const n of nodes) n.disconnect(); }, (L + 0.6) * 1000 + 400);
    const f0 = (bawl ? 330 : 420) * p;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0 * 0.82, t);
    o.frequency.exponentialRampToValueAtTime(f0 * 1.08, t + (bawl ? 0.07 : 0.03));
    if (bawl) { o.frequency.exponentialRampToValueAtTime(f0, t + L * 0.5); o.frequency.exponentialRampToValueAtTime(f0 * 0.74, t + L); }
    else o.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + L);
    const vib = ctx.createOscillator(), vg = ctx.createGain();
    vib.frequency.value = bawl ? 6.5 : 23; vg.gain.value = f0 * (bawl ? 0.035 : 0.05);
    vib.connect(vg).connect(o.frequency);
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 4;
    f1.frequency.setValueAtTime(380 * p, t); f1.frequency.exponentialRampToValueAtTime((bawl ? 720 : 820) * p, t + 0.04); f1.frequency.exponentialRampToValueAtTime(420 * p, t + L);
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 6;
    f2.frequency.setValueAtTime(1500 * p, t); f2.frequency.exponentialRampToValueAtTime((bawl ? 1250 : 1750) * p, t + L);
    const lo = ctx.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 600 * p; lo.Q.value = 0.7;
    const g1 = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain(), env = ctx.createGain();
    g1.gain.value = 1.0; g2.gain.value = 0.55; g3.gain.value = 0.35;
    o.connect(f1).connect(g1).connect(env); o.connect(f2).connect(g2).connect(env); o.connect(lo).connect(g3).connect(env);
    env.connect(vox);
    const pk = (bawl ? 0.2 : 0.26) * v;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(pk, t + (bawl ? 0.05 : 0.012));
    if (bawl) env.gain.setTargetAtTime(pk * 0.7, t + 0.08, L * 0.4);
    env.gain.setTargetAtTime(0.0001, t + L * (bawl ? 0.85 : 0.55), bawl ? 0.07 : 0.035);
    o.start(t); vib.start(t); o.stop(t + L + 0.35); vib.stop(t + L + 0.35);
    o.onended = () => { for (const n of [o, vib, vg, f1, f2, lo, g1, g2, g3, env]) n.disconnect(); };
    noise(t, bawl ? 0.12 : 0.07, { freq: 1600 * p, q: 1.2, peak: 0.07 * v, attack: 0.006, dest: vox });
    tone(t, 0.06, { freq: 140 * p, freq2: 85 * p, peak: 0.14 * v, attack: 0.004, dest: vox });
  },
});
Object.assign(sfx, {
  torchLight279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.3, k));
    for (let i = 0; i < 2; i++) noise(t + i * 0.11, 0.03, { freq: 5200, q: 2, peak: 0.07 * v, attack: 0.001 });
    noise(t + 0.22, 0.6, { type: 'lowpass', freq: 220, freq2: 700, peak: 0.16 * v, attack: 0.12 });
    noise(t + 0.25, 0.7, { freq: 2200, freq2: 1400, q: 0.8, peak: 0.045 * v, attack: 0.2 });
  },
  torchOut279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.3, k));
    noise(t, 0.08, { type: 'lowpass', freq: 400, peak: 0.12 * v, attack: 0.004 });
    noise(t + 0.03, 0.5, { freq: 3200, freq2: 1800, q: 1.2, peak: 0.05 * v, attack: 0.02 });
  },
  torchCrackle279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.3, k)), n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) noise(t + Math.random() * 0.35, 0.012 + Math.random() * 0.02, { freq: 2500 + Math.random() * 4000, q: 1.5, peak: (0.03 + Math.random() * 0.05) * v, attack: 0.001 });
    if (Math.random() < 0.3) noise(t + Math.random() * 0.2, 0.04, { freq: 1400, q: 1, peak: 0.09 * v, attack: 0.001 });
    noise(t, 0.4, { type: 'lowpass', freq: 300, peak: 0.02 * v, attack: 0.1 });
  },
  cricket279(k = 1) {
    if (!ok()) return;
    const t0 = ctx.currentTime, v = Math.max(0.1, Math.min(1.2, k)), f = 4300 + Math.random() * 900, n = 2 + Math.floor(Math.random() * 3);
    for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) tone(t0 + j * 0.32 + i * 0.035, 0.022, { type: 'sine', freq: f, freq2: f * 0.98, peak: 0.018 * v, attack: 0.003 });
  },
  owl279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.2, k));
    const hoot = (at, len, f) => { tone(at, len, { type: 'sine', freq: f, freq2: f * 0.94, peak: 0.07 * v, attack: 0.05 }); noise(at, len, { freq: f * 2, q: 4, peak: 0.012 * v, attack: 0.05 }); };
    hoot(t, 0.42, 390); hoot(t + 0.95, 0.22, 400); hoot(t + 1.25, 0.38, 380);
  },
  mujinaHiss279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.5, k));
    noise(t, 0.75, { freq: 3800, freq2: 5600, q: 0.9, peak: 0.16 * v, attack: 0.06 });
    noise(t, 0.6, { freq: 1500, freq2: 2400, q: 1.4, peak: 0.06 * v, attack: 0.08 });
    tone(t + 0.05, 0.7, { type: 'sawtooth', freq: 88, freq2: 120, peak: 0.05 * v, attack: 0.1 });
  },
  mujinaChatter279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.4, k));
    for (let i = 0; i < 6; i++) noise(t + i * 0.075, 0.02, { freq: 2600 + Math.random() * 1200, q: 3, peak: 0.12 * v, attack: 0.001 });
    tone(t, 0.45, { type: 'sawtooth', freq: 140, freq2: 105, peak: 0.05 * v, attack: 0.03 });
  },
  mujinaLeap279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.5, k));
    noise(t, 0.12, { type: 'lowpass', freq: 600, peak: 0.16 * v, attack: 0.004 });
    tone(t + 0.02, 0.32, { type: 'sawtooth', freq: 420, freq2: 260, peak: 0.08 * v, attack: 0.02 });
    noise(t + 0.02, 0.3, { freq: 2600, freq2: 1500, q: 1.1, peak: 0.08 * v, attack: 0.02 });
  },
  mujinaClaw279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.4, k));
    noise(t, 0.1, { freq: 3000, freq2: 1200, q: 1.2, peak: 0.14 * v, attack: 0.002 });
    noise(t + 0.03, 0.06, { type: 'lowpass', freq: 500, peak: 0.1 * v, attack: 0.003 });
  },
  mujinaDig279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, Math.min(1.4, k));
    for (let i = 0; i < 3; i++) noise(t + i * 0.13 + Math.random() * 0.04, 0.08, { freq: 900 + Math.random() * 500, q: 1.3, peak: 0.07 * v, attack: 0.01 });
    noise(t, 0.4, { type: 'lowpass', freq: 260, peak: 0.04 * v, attack: 0.05 });
  },
  mujinaRumble279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.5, k));
    noise(t, 1.0, { type: 'lowpass', freq: 120, freq2: 260, peak: 0.2 * v, attack: 0.6 });
    for (let i = 0; i < 6; i++) noise(t + 0.1 + i * 0.14, 0.07, { freq: 700 + Math.random() * 400, q: 1.5, peak: (0.03 + i * 0.012) * v, attack: 0.01 });
  },
  mujinaPant279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.4, k));
    for (let i = 0; i < 4; i++) noise(t + i * 0.28, 0.16, { freq: 1100, freq2: 800, q: 1.4, peak: 0.06 * v, attack: 0.03 });
  },
  mujinaYelp279(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.5, k));
    tone(t, 0.22, { type: 'sawtooth', freq: 620, freq2: 900, peak: 0.09 * v, attack: 0.006 });
    tone(t + 0.12, 0.25, { type: 'sawtooth', freq: 820, freq2: 480, peak: 0.07 * v, attack: 0.01 });
    noise(t, 0.3, { freq: 2400, q: 1.3, peak: 0.06 * v, attack: 0.01 });
  },
});
Object.assign(sfx, {
  bowDraw275(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.2, k));
    for (let i = 0; i < 5; i++) tone(t + i * 0.09 + Math.random() * 0.02, 0.06, { type: 'sawtooth', freq: 180 + i * 22 + Math.random() * 30, freq2: 150 + i * 18, peak: 0.018 * v, attack: 0.01 });
    noise(t, 0.55, { freq: 900, freq2: 1500, q: 3, peak: 0.035 * v, attack: 0.2 });
    noise(t + 0.05, 0.4, { type: 'highpass', freq: 3500, peak: 0.02 * v, attack: 0.15 });
  },
  bowFull275() {
    if (!ok()) return;
    const t = ctx.currentTime;
    tone(t, 0.05, { type: 'triangle', freq: 340, freq2: 260, peak: 0.05, attack: 0.002 });
    tone(t + 0.02, 0.12, { type: 'sawtooth', freq: 140, freq2: 120, peak: 0.016, attack: 0.02 });
  },
  bowLoose275(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.25, Math.min(1.2, k));
    tone(t, 0.28, { type: 'triangle', freq: 118 + v * 30, freq2: 92, peak: 0.2 * v, attack: 0.002 });
    tone(t, 0.16, { type: 'sawtooth', freq: 236 + v * 60, freq2: 180, peak: 0.05 * v, attack: 0.002 });
    tone(t, 0.07, { freq: 80, freq2: 45, peak: 0.18 * v, attack: 0.002 });
    noise(t, 0.05, { type: 'lowpass', freq: 1200, freq2: 300, peak: 0.12 * v, attack: 0.002 });
    noise(t + 0.02, 0.22, { freq: 2400, freq2: 4200, q: 1.5, peak: 0.07 * v, attack: 0.02 });
  },
  arrowHit275(kind = 'soil', k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.2, Math.min(1.3, k));
    if (kind === 'flesh') {
      tone(t, 0.1, { freq: 120, freq2: 60, peak: 0.26 * v, attack: 0.002 });
      noise(t, 0.09, { type: 'lowpass', freq: 900, freq2: 250, peak: 0.24 * v, attack: 0.002 });
      noise(t + 0.01, 0.12, { freq: 1600, freq2: 700, q: 1, peak: 0.06 * v, attack: 0.005 });
      return;
    }
    if (kind === 'wood') {
      tone(t, 0.06, { type: 'triangle', freq: 620, freq2: 420, peak: 0.12 * v, attack: 0.001 });
      tone(t, 0.08, { freq: 180, freq2: 110, peak: 0.12 * v, attack: 0.002 });
      for (let i = 0; i < 6; i++) tone(t + 0.03 + i * 0.035, 0.03, { type: 'sawtooth', freq: 95 - i * 4, peak: (0.04 - i * 0.005) * v, attack: 0.002 });
      return;
    }
    tone(t, 0.07, { freq: 95, freq2: 55, peak: 0.12 * v, attack: 0.002 });
    noise(t, 0.12, { freq: 1100, freq2: 500, q: 0.9, peak: 0.06 * v, attack: 0.004 });
  },
  bowMake275() {
    if (!ok()) return;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) { tone(t + i * 0.16, 0.05, { type: 'triangle', freq: 520 + i * 40, freq2: 380, peak: 0.08, attack: 0.001 }); noise(t + i * 0.16, 0.04, { freq: 1800, q: 2, peak: 0.04, attack: 0.002 }); }
    tone(t + 0.6, 0.4, { type: 'triangle', freq: 140, freq2: 110, peak: 0.12, attack: 0.002 });
  },
});
Object.assign(sfx, {
  gull336(k = 1, n = 1, flock = false) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k), m = Math.max(1, Math.min(4, Math.round(n)));
    let s = t;
    for (let i = 0; i < m; i++) {
      const j = 0.92 + Math.random() * 0.16, a = (1 - i * 0.12) * v;
      tone(s, 0.1, { type: 'sawtooth', freq: 820 * j, freq2: 1180 * j, peak: 0.035 * a, attack: 0.02 });
      tone(s + 0.09, 0.26, { type: 'sawtooth', freq: 1180 * j, freq2: 760 * j, peak: 0.045 * a, attack: 0.01 });
      tone(s + 0.02, 0.34, { type: 'triangle', freq: 2350 * j, freq2: 1650 * j, peak: 0.012 * a, attack: 0.02 });
      noise(s + 0.04, 0.3, { freq: 1500 * j, freq2: 1100 * j, q: 3, peak: 0.02 * a, attack: 0.02 });
      s += 0.34 + Math.random() * 0.12;
    }
    if (flock) for (let i = 0; i < 3; i++) { const s2 = t + 0.15 + i * 0.27 + Math.random() * 0.1, j = 0.85 + Math.random() * 0.3; tone(s2, 0.22, { type: 'sawtooth', freq: 1100 * j, freq2: 720 * j, peak: 0.022 * v, attack: 0.015 }); }
  },
  u336(k = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, v = Math.max(0.1, k);
    tone(t, 0.28, { type: 'sawtooth', freq: 175, freq2: 128, peak: 0.08 * v, attack: 0.02 });
    tone(t, 0.24, { type: 'square', freq: 88, freq2: 70, peak: 0.03 * v, attack: 0.02 });
    noise(t, 0.26, { type: 'lowpass', freq: 700, freq2: 380, peak: 0.07 * v, attack: 0.02 });
  },
});
for (const name of Object.keys(DUCK)) {
  const fn = sfx[name];
  if (!fn) continue;
  sfx[name] = function (...args) { if (ok()) duck(DUCK[name]); return fn.apply(this, args); };
}
const VOICE338 = new Set(['snort', 'growl', 'grunt', 'lowGrunt', 'roar', 'rageRoar', 'squeal', 'wheeze', 'deathBreath', 'pant110', 'inhale110', 'hiss170', 'bellow170',
  'grunt180', 'roar180', 'bark180', 'groan180', 'heave180', 'critBark218', 'critCroak219', 'critGrunt219', 'critHoot219', 'critHuff218', 'critQuack219', 'critRoar218',
  'critScream219', 'critSnarl166', 'critSnort166', 'critSqueal166', 'critWhine219', 'critYip218', 'apexBark220', 'apexDie220', 'apexHowl220', 'apexSnarl220',
  'serpentHiss221', 'serpentDie221', 'eagleScream222', 'eagleHuff222', 'eagleDie222', 'gamaCroak227', 'gamaGrunt227', 'gamaDie227', 'stagBark233', 'stagBellow233',
  'stagDie233', 'stagGrunt233', 'stagSnort233', 'stagSqueal233', 'whinny238', 'snort238', 'houndBark269', 'houndBay270', 'houndWhine269', 'houndYelp269',
  'mujinaChatter279', 'mujinaHiss279', 'mujinaYelp279', 'talk164']);
for (const name of VOICE338) {
  const fn = sfx[name];
  if (typeof fn !== 'function') continue;
  sfx[name] = function (...args) { const was = vo338; vo338 = true; try { return fn.apply(this, args); } finally { vo338 = was; } };
}
for (const name of Object.keys(sfx)) {
  if (name.startsWith('charge') && name !== 'chargeTick' && name !== 'chargeFull') continue;
  const fn = sfx[name];
  spatial[name] = (...args) => {
    if (!ok()) return;
    try {
      try { route = makeBus(spatial.x, spatial.z, VOICE338.has(name) ? (voiceG338 || master) : lane338()); } catch { route = null; }
      fn.apply(sfx, args);
    } finally { route = null; }
  };
}
sfx.setListener = (x, z, yaw) => { listener.x = x; listener.z = z; listener.yaw = yaw; };
sfx.at = (x, z) => { spatial.x = x; spatial.z = z; return spatial; };
sfx.via282 = (node, name, ...args) => { const fn = sfx[name]; if (!ok() || !fn || !node) return; try { route = node; fn.apply(sfx, args); } finally { route = null; } };
export function graph282() { return ctx ? { ctx, master, ambBus, listener, noiseBuf, bedBuf, sfx: sfxG338 || master, voice: voiceG338 || master } : null; }
export const AMB = {
  zoneEase: 1.2,
  clearIn: 12, clearOut: 22,
  low: [0.45, 1.05, 0.6],
  leaves: [0.05, 0.13, 0.05],
  open: [0.35, 0.12, 0.85],
  insects: [0, 0.2, 0.09],
  birds: [0.45, 1, 0.55],
  birdGain: 3,
  crackle: 1.8,
  water: 2,
  swellRate: [0.11, 0.29, 0.83],
  fire: { bed: 0.55, near: 1.5, fall: 0.3, max: 26, crackleMax: 20 },
  forge: { bed: 0.28, near: 1.2, fall: 0.35, max: 18, crackleMax: 12 },
  tents: { maxDist: 26, level: 1 },
  wallow: { r: 16, drip: [0.5, 2.2], mud: [3, 8] },
  woodpecker: [12, 30],
  forgingAmb: 0.5,
  rain: { hiss: [0.11, 0.06, 0.13], patter: [0.07, 0.15, 0.06], drip: [0.18, 0.8], dripLevel: 0.7, dripR: 6 },
};
export const MUSIC = {
  drone: { explore: 0.05, combat: 0.15, tell: 0.19, kill: 0, track: 0.1 },
  tension: 0.07,
  bpm: { combat: 76, tell: 104, track: 84 },
  drums: { combat: 0.8, tell: 1.15, track: 0.55 },
  pattern: { combat: 'D--gd-t-', tell: 'DgtdDgtt', track: 'Dd----' },
  trackSkin: 64,
  forging: 0.2,
  chord: 0.075,
  fadeKill: 1.6,
};
export const AMB57 = {
  on: 1, level: 1, combatK: 0.6,
  wind: { camW: 0.6, rise: 0.45, fall: 1.4, gFull: 1.05, swFloor: 0.08, calmLow: 0.4, calmLeaf: 0.3, calmOpen: 0.3,
    rustle: [0.16, 0.3, 0.26], rustleCalm: 0.14, side: 14, spread: 0.7, band: [650, 2300],
    flutter: [0.03, 0.075, 0.055], flutterG: [0.6, 1.15] },
  far: [0.025, 0.05, 0.035],
  birds: { rainOut: [0.15, 0.5], dusk: 0.5, gust: 0.45, chip: 0.3 },
  crickets: { n: 4, r: [5, 18], level: 1, f: [4300, 5300], dusk: [1.15, 1.7] },
  creak: { every: [7, 18], d: [16, 36], level: 1.3 },
  rain: { patter: [0.5, 0.9, 0.4], oldPatter: 0.55, oldFlicker: 0.05 },
  fire: { fadeIn: 8, fadeOut: 24, pop: [2.5, 8], popLevel: 1.4, burst: 0.25, wobble: 0.3 },
};
export const BROOK65A = { on: 1, bed: 0.55, near: 1.5, fall: 0.22, max: 34, low: [700, 0.7], high: [2400, 0.45], flutter: [7.3, 11.9],
  blip: [0.05, 0.35], blipR: 9, blipLevel: 0.5, splash: 3.2 };
const P = {
  fire: { x: 1.5, z: -1.5 }, forge: { x: -5.6, z: -3.4 }, tents: [], wallow: { x: -4.5, z: 62.5 },
  clearing: { x: 0, z: 60 }, campIn: 14, campOut: 24,
};
sfx.setScene = (s) => Object.assign(P, s);
const rnd = (a, b) => a + Math.random() * (b - a);
const smooth = (e0, e1, v) => { const u = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return u * u * (3 - 2 * u); };
const mixZ = (arr, z) => arr[0] * z.camp + arr[1] * z.forest + arr[2] * z.clear;
function ambAt(x, z, fn, life = 3400) {
  try {
    try { route = makeBus(x, z, ambBus, life, true); } catch { route = ambBus; }
    fn();
  } finally { route = null; }
}
let A = null;
function buildVoices() {
  const t = ctx.currentTime;
  const bq = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const gn = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; };
  const src = ctx.createBufferSource(); src.buffer = bedBuf; src.loop = true;
  const low = bq('lowpass', 400, 0.6), lowG = gn();
  const leaf = bq('bandpass', 2800, 0.5), leafAM = gn(1), leafG = gn();
  const open = bq('bandpass', 700, 0.9), openG = gn();
  const ins = bq('bandpass', 3700, 14), insAM = gn(0.5), insG = gn();
  src.connect(low).connect(lowG).connect(ambBus);
  src.connect(leaf).connect(leafAM).connect(leafG).connect(ambBus);
  src.connect(open).connect(openG).connect(ambBus);
  src.connect(ins).connect(insAM).connect(insG).connect(ambBus);
  const flut = osc('sine', 6.3), flutG = gn(0.35); flut.connect(flutG).connect(leafAM.gain);
  const chirr = osc('sine', 31), chirrG = gn(0.5); chirr.connect(chirrG).connect(insAM.gain);
  const rainHi = bq('highpass', 5200, 0.5), rainHiG = gn();
  const rainLo = bq('bandpass', 1300, 0.7), rainAM = gn(1), rainLoG = gn();
  src.connect(rainHi).connect(rainHiG).connect(ambBus);
  src.connect(rainLo).connect(rainAM).connect(rainLoG).connect(ambBus);
  const rainFl = osc('sine', 9.7), rainFlG = gn(0.18); rainFl.connect(rainFlG).connect(rainAM.gain);
  const fireLP = bq('lowpass', 380, 0.7), fireG = gn(), firePan = ctx.createStereoPanner();
  src.connect(fireLP).connect(fireG).connect(firePan).connect(ambBus);
  const forgeLP = bq('lowpass', 300, 0.8), forgeG = gn(), forgePan = ctx.createStereoPanner();
  src.connect(forgeLP).connect(forgeG).connect(forgePan).connect(ambBus);
  const dLP = bq('lowpass', 160, 1), droneG = gn(), tensG = gn();
  const o1 = osc('sawtooth', 55), o2 = osc('sawtooth', 55.25), o3 = osc('sawtooth', 82.41), oT = osc('sawtooth', 58.27);
  const o3g = gn(0.6);
  o1.connect(dLP); o2.connect(dLP); o3.connect(o3g).connect(dLP); oT.connect(tensG).connect(dLP);
  dLP.connect(droneG).connect(musBus);
  const breathe = osc('sine', 0.06), breatheG = gn(45); breathe.connect(breatheG).connect(dLP.frequency);
  const drumG = gn(); drumG.connect(musBus);
  src.start(t, Math.random() * 5);
  for (const o of [flut, chirr, o1, o2, o3, oT, breathe, rainFl]) o.start(t);
  const now = 0;
  A = {
    src, rainFlG,
    low, lowG, leafG, open, openG, insG, fireG, firePan, forgeG, forgePan, droneG, tensG, drumG, rainHiG, rainLoG, rainDripNext: 0,
    clock: now, paramT: 0, zone: { camp: 1, forest: 0, clear: 0 }, first: true,
    singers: [0, 1, 2].map((i) => ({ next: 1 + i * 2.5 + Math.random() * 2, left: 0, x: 0, z: 0, sp: 'tit' })),
    woodNext: rnd(4, 10), fireNext: 0, forgeNext: 0, tentNext: 1, dripNext: 0, mudNext: 2,
    mood: 'explore', step: 0, stepAt: 0,
  };
}
function bakePatter() {
  const sr = ctx.sampleRate, len = Math.floor(sr * 2.9), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const n = Math.floor(2.9 * 280);
  for (let i = 0; i < n; i++) {
    const at = Math.floor(Math.random() * len), a = 0.12 + 0.88 * Math.pow(Math.random(), 3);
    const tau = sr * (0.0004 + Math.random() * 0.0012), L = Math.min(len - at, Math.floor(tau * 5));
    const ring = (2000 + Math.random() * 3500) * 2 * Math.PI / sr, rk = Math.random() * 0.5;
    for (let k = 0; k < L; k++) d[at + k] += a * Math.exp(-k / tau) * ((Math.random() * 2 - 1) * (1 - rk) + Math.sin(k * ring) * rk);
  }
  let pk = 0;
  for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(d[i]));
  for (let i = 0; i < len; i++) d[i] *= 0.9 / (pk || 1);
  return buf;
}
function build57() {
  const t = ctx.currentTime;
  const bq = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const gn = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const pan = (v) => { const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
  const bus = gn(0); bus.connect(ambBus);
  const src2 = ctx.createBufferSource(); src2.buffer = bedBuf; src2.loop = true;
  const sp = AMB57.wind.spread;
  const rusLf = bq('bandpass', 1200, 0.6), rusLg = gn(), rusLp = pan(-sp);
  const rusRf = bq('bandpass', 1200, 0.6), rusRg = gn(), rusRp = pan(sp);
  A.src.connect(rusLf).connect(rusLg).connect(rusLp).connect(bus);
  src2.connect(rusRf).connect(rusRg).connect(rusRp).connect(bus);
  const flutF = bq('highpass', 4200, 0.5), flutAM = gn(0.5), flutG = gn();
  src2.connect(flutF).connect(flutAM).connect(flutG).connect(bus);
  const fo1 = ctx.createOscillator(), fo2 = ctx.createOscillator(), fg1 = gn(0.28), fg2 = gn(0.2);
  fo1.frequency.value = 11.3; fo2.frequency.value = 17.9;
  fo1.connect(fg1).connect(flutAM.gain); fo2.connect(fg2).connect(flutAM.gain);
  const farF = bq('bandpass', 1000, 0.35), farG = gn();
  src2.connect(farF).connect(farG).connect(bus);
  const pat = bakePatter(), patF = bq('bandpass', 2300, 0.45), patG = gn();
  patF.connect(patG).connect(bus);
  const pA = ctx.createBufferSource(); pA.buffer = pat; pA.loop = true;
  const pB = ctx.createBufferSource(); pB.buffer = pat; pB.loop = true; pB.loopStart = 0.37; pB.loopEnd = 2.53; pB.playbackRate.value = 0.94;
  pA.connect(pan(-0.55)).connect(patF); pB.connect(pan(0.55)).connect(patF);
  src2.start(t, 1 + Math.random() * 3); pA.start(t, Math.random() * 2); pB.start(t, 0.5 + Math.random() * 1.5);
  fo1.start(t); fo2.start(t);
  A.v57 = {
    bus, rusLf, rusLg, rusRf, rusRg, flutG, fo1, fo2, farF, farG, patG,
    walk: [Math.random(), Math.random(), Math.random()], g: 0,
    crk: Array.from({ length: 6 }, () => ({ x: 0, z: 0, next: Math.random() * 3, f: 0, period: 0.7, pulses: 3, placed: false })),
    creakNext: rnd(4, 10), popNext: rnd(1.5, 4), burst: 0,
  };
}
function walk57(v, i, step) {
  v.walk[i] = Math.max(0, Math.min(1, v.walk[i] + (Math.random() - 0.5) * step + (0.5 - v.walk[i]) * 0.02));
  return v.walk[i];
}
function wind57(dt) {
  const w = typeof window !== 'undefined' ? window.__wind56 : null;
  if (!AMB57.on || !w || (w.cfg && !w.cfg.on)) return -1;
  const W = AMB57.wind, v = A.v57;
  const tgt = (1 - W.camW) * (Number(w.gust) || 0) + W.camW * (Number(w.gustCam) || 0);
  v.g += (tgt - v.g) * (1 - Math.exp(-dt / (tgt > v.g ? W.rise : W.fall)));
  return v.g;
}
function creak(x, z, v) {
  ambAt(x, z, () => {
    const t = ctx.currentTime + 0.02, L = rnd(0.5, 1.3), dest = out(), f0 = rnd(24, 46), a = Math.max(0.0002, 0.12 * v);
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f0 * rnd(0.55, 0.85), t + L * rnd(0.3, 0.6));
    o.frequency.linearRampToValueAtTime(f0 * rnd(0.9, 1.3), t + L);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(600, 1300); bp.Q.value = 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(a, t + L * 0.3);
    g.gain.exponentialRampToValueAtTime(a * 0.6, t + L * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + L);
    o.connect(bp).connect(g).connect(dest);
    o.onended = () => { o.disconnect(); bp.disconnect(); g.disconnect(); };
    o.start(t); o.stop(t + L + 0.05);
  }, 2000);
}
function cricketBout(c, v) {
  const m = 3 + Math.floor(Math.random() * 4), life = (m * c.period * 1.1 + 0.6) * 1000;
  let dur = 0;
  ambAt(c.x, c.z, () => {
    const t0 = ctx.currentTime + 0.02, dest = out(), a = 0.045 * v;
    const o = ctx.createOscillator(); o.frequency.value = c.f;
    const g = ctx.createGain(); g.gain.value = 0;
    o.connect(g).connect(dest);
    let tt = t0;
    for (let k = 0; k < m; k++) {
      const s = tt;
      for (let p = 0; p < c.pulses; p++) {
        g.gain.setValueAtTime(0, tt);
        g.gain.linearRampToValueAtTime(a * (p === 0 ? 0.7 : 1), tt + 0.004);
        g.gain.linearRampToValueAtTime(0, tt + 0.015);
        tt += 0.023;
      }
      tt = s + c.period * rnd(0.94, 1.06);
    }
    o.onended = () => { o.disconnect(); g.disconnect(); };
    o.start(t0); o.stop(tt + 0.05);
    dur = tt - t0;
  }, life);
  return dur;
}
function firePop(k) {
  const t = ctx.currentTime, f = rnd(1100, 2400);
  noise(t, 0.008, { type: 'highpass', freq: 1800, peak: 0.28 * k, attack: 0.0008 });
  tone(t, 0.05, { type: 'triangle', freq: f, freq2: f * 0.7, peak: 0.06 * k, attack: 0.001 });
  noise(t + 0.002, 0.06, { type: 'lowpass', freq: 650, peak: 0.08 * k, attack: 0.002 });
  const n = 2 + Math.floor(Math.random() * 5);
  let tt = t + rnd(0.04, 0.1);
  for (let i = 0; i < n; i++) { noise(tt, 0.012, { freq: rnd(3000, 6500), q: 2, peak: 0.08 * k * (1 - i / (n + 1)), attack: 0.001 }); tt += rnd(0.03, 0.14); }
  if (Math.random() < 0.2) noise(t + 0.05, rnd(0.4, 0.9), { type: 'highpass', freq: 3500, peak: 0.025 * k, attack: 0.1 });
}
function build65() {
  const t = ctx.currentTime;
  const bq = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const gn = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const B = BROOK65A, src = ctx.createBufferSource(); src.buffer = bedBuf; src.loop = true; src.playbackRate.value = 0.97;
  const bus = gn(0), pan = ctx.createStereoPanner();
  bus.connect(pan).connect(ambBus);
  const lowF = bq('bandpass', B.low[0], 0.7), lowG = gn(B.low[1]);
  const hiF = bq('bandpass', B.high[0], 1.4), hiAM = gn(0.6), hiG = gn(B.high[1]);
  src.connect(lowF).connect(lowG).connect(bus);
  src.connect(hiF).connect(hiAM).connect(hiG).connect(bus);
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g1 = gn(0.25), g2 = gn(0.18);
  o1.frequency.value = B.flutter[0]; o2.frequency.value = B.flutter[1];
  o1.connect(g1).connect(hiAM.gain); o2.connect(g2).connect(hiAM.gain);
  src.start(t, Math.random() * 5); o1.start(t); o2.start(t);
  A.b65 = { bus, pan, lowF, hiF, o1, o2, walk: [0.5, 0.5], blipNext: 0.5, d: 99, x: 0, z: 0, wading: false };
}
function gurgle(k) {
  const t = ctx.currentTime, f = rnd(350, 1100);
  tone(t, rnd(0.03, 0.07), { freq: f, freq2: f * rnd(1.6, 2.6), peak: 0.05 * k, attack: 0.003 });
  if (Math.random() < 0.4) noise(t, 0.015, { freq: rnd(2500, 4500), q: 3, peak: 0.03 * k, attack: 0.001 });
}
function brook65(dt, tick) {
  const W = typeof window !== 'undefined' ? window.__brook65 : null, V = A.b65, B = BROOK65A, t = ctx.currentTime;
  V.wading = !!(W && W.wading);
  if (!W || !B.on || typeof W.near !== 'function') { if (tick) V.bus.gain.setTargetAtTime(0, t, 0.4); V.d = 99; return; }
  if (tick) {
    const n = W.near(listener.x, listener.z);
    V.d = Number(n.d) || 99; V.x = n.x; V.z = n.z;
    const q = geom(V.x, V.z), d = Math.max(0, V.d);
    const lvl = d > B.max ? 0 : B.bed / (1 + B.fall * Math.max(0, d - B.near)) * (1 - smooth(B.max * 0.6, B.max, d));
    V.bus.gain.setTargetAtTime(lvl * q.comp, t, 0.35);
    V.pan.pan.setTargetAtTime(q.pan * Math.min(1, d / 3), t, 0.15);
    V.walk[0] = Math.max(0, Math.min(1, V.walk[0] + (Math.random() - 0.5) * 0.25));
    V.walk[1] = Math.max(0, Math.min(1, V.walk[1] + (Math.random() - 0.5) * 0.3));
    V.lowF.frequency.setTargetAtTime(B.low[0] * (0.75 + 0.5 * V.walk[0]), t, 0.25);
    V.hiF.frequency.setTargetAtTime(B.high[0] * (0.8 + 0.45 * V.walk[1]), t, 0.2);
    if (Math.random() < 0.08) { V.o1.frequency.setTargetAtTime(rnd(5, 9), t, 0.5); V.o2.frequency.setTargetAtTime(rnd(10, 15), t, 0.5); }
  }
  if (V.d < B.blipR && (V.blipNext -= dt) <= 0) {
    V.blipNext = rnd(B.blip[0], B.blip[1]);
    const k = B.blipLevel * (1 - V.d / B.blipR);
    ambAt(V.x + rnd(-1.5, 1.5), V.z + rnd(-0.4, 0.4), () => gurgle(k * rnd(0.5, 1.1)), 800);
  }
}
if (typeof window !== 'undefined') {
  const fn = (on) => {
    AMB57.on = on === undefined ? (AMB57.on ? 0 : 1) : (Number(on) ? 1 : 0);
    const v = A && A.v57;
    return { on: AMB57.on, gust: v ? +v.g.toFixed(2) : null, dusk: +(fn.dusk || 0).toFixed(2), rain: +(fn.rain || 0).toFixed(2), crickets: fn.crickets || 0 };
  };
  fn.cfg = AMB57; fn.dusk = 0; fn.rain = 0; fn.crickets = 0;
  window.__amb57 = fn;
}
function note(t, dur, f1, f2, peak, attack = Math.min(0.012, dur * 0.25)) { tone(t, dur, { freq: f1, freq2: f2, peak, attack }); }
const SONGS = {
  finch(t, v) {
    const n = 7 + Math.floor(Math.random() * 4);
    let tt = t;
    for (let i = 0; i < n; i++) { const f = 5200 - i * (1700 / n); note(tt, 0.045, f * 1.12, f * 0.86, 0.05 * v); tt += 0.085 - i * 0.003; }
    note(tt + 0.02, 0.09, 2900, 4300, 0.05 * v);
    note(tt + 0.13, 0.17, 4600, 2500, 0.055 * v);
    return tt + 0.35 - t;
  },
  thrush(t, v) {
    const set = [1900, 2200, 2500, 2850, 3100], n = 3 + Math.floor(Math.random() * 3);
    let tt = t;
    for (let i = 0; i < n; i++) {
      const f = set[Math.floor(Math.random() * set.length)], d = rnd(0.13, 0.25), g = rnd(0.88, 1.13);
      note(tt, d, f, f * g, 0.06 * v, 0.02);
      tone(tt, d * 0.8, { freq: f * 2, freq2: f * 2 * g, peak: 0.01 * v, attack: 0.02 });
      tt += d + rnd(0.05, 0.1);
    }
    for (let i = 0; i < 3; i++) note(tt + i * 0.045, 0.03, rnd(5400, 6400), rnd(4800, 5600), 0.022 * v);
    return tt + 0.2 - t;
  },
  tit(t, v) {
    const n = 3 + (Math.random() < 0.5 ? 1 : 0), hi = rnd(5300, 5800), lo = rnd(3700, 4100);
    for (let i = 0; i < n; i++) { note(t + i * 0.3, 0.08, hi, hi * 0.92, 0.045 * v); note(t + i * 0.3 + 0.12, 0.09, lo, lo * 0.93, 0.05 * v); }
    return n * 0.3;
  },
  wren(t, v) {
    for (let i = 0; i < 3; i++) note(t + i * 0.09, 0.05, 6000 - i * 300, 5400 - i * 300, 0.035 * v);
    const r = t + 0.3;
    for (let i = 0; i < 14; i++) note(r + i * 0.032, 0.022, i % 2 ? 4700 : 4300, i % 2 ? 4400 : 4000, 0.03 * v, 0.003);
    note(r + 0.5, 0.06, 5200, 3900, 0.035 * v);
    note(r + 0.58, 0.08, 4500, 3200, 0.035 * v);
    return 1;
  },
  pigeon(t, v) {
    const on = [0, 0.42, 0.72, 1.2, 1.48], len = [0.3, 0.4, 0.2, 0.24, 0.24];
    for (let i = 0; i < on.length; i++) note(t + on[i], len[i], 420, i === 1 ? 470 : 440, 0.07 * v, 0.07);
    return 1.8;
  },
  chip(t, v) {
    const n = 1 + Math.floor(Math.random() * 3), f = rnd(3800, 6200);
    let tt = t;
    for (let i = 0; i < n; i++) { const j = rnd(0.96, 1.04); note(tt, rnd(0.025, 0.04), f * 1.06 * j, f * 0.78 * j, 0.045 * v, 0.003); tt += rnd(0.14, 0.42); }
    return tt - t;
  },
};
const FOREST_BIRDS = ['finch', 'thrush', 'tit', 'wren', 'finch', 'thrush'];
const CAMP_BIRDS = ['pigeon', 'tit', 'thrush'];
function relocate(sg, s, z) {
  const camp = z.camp > 0.5, a = Math.random() * Math.PI * 2, d = camp ? rnd(28, 50) : rnd(10, 36);
  const list = camp ? CAMP_BIRDS : FOREST_BIRDS;
  sg.sp = AMB57.on && !camp && Math.random() < AMB57.birds.chip ? 'chip' : list[Math.floor(Math.random() * list.length)];
  sg.x = s.x + Math.sin(a) * d; sg.z = s.z + Math.cos(a) * d;
  sg.left = 2 + Math.floor(Math.random() * 4);
}
function woodpecker(x, z) {
  ambAt(x, z, () => {
    const t = ctx.currentTime + 0.02, dest = out();
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(900, 1250); bp.Q.value = 2.5;
    const o = ctx.createOscillator(); o.frequency.value = rnd(520, 640);
    const og = ctx.createGain(); og.gain.value = 0.5;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(bp).connect(g); o.connect(og).connect(g); g.connect(dest);
    const n = 16 + Math.floor(Math.random() * 8);
    let ts = t, iv = 0.05;
    for (let i = 0; i < n; i++) {
      const a = 0.22 * (i < 2 ? 0.6 : 1) * (1 - 0.5 * i / n);
      g.gain.setValueAtTime(a, ts);
      g.gain.setTargetAtTime(0, ts + 0.002, 0.006);
      ts += iv; iv = Math.max(0.034, iv - 0.0015);
    }
    src.onended = () => { src.disconnect(); bp.disconnect(); o.disconnect(); og.disconnect(); g.disconnect(); };
    src.start(t, Math.random() * 0.3); src.stop(ts + 0.1); o.start(t); o.stop(ts + 0.1);
  }, 2000);
}
function tentFlap(v) {
  const t = ctx.currentTime, n = 2 + Math.floor(Math.random() * 3);
  let tt = t;
  for (let i = 0; i < n; i++) {
    const a = v * rnd(0.6, 1);
    noise(tt, rnd(0.06, 0.11), { freq: rnd(220, 380), freq2: 150, q: 0.9, peak: 0.16 * a, attack: 0.008 });
    noise(tt + 0.005, 0.02, { type: 'highpass', freq: 1600, peak: 0.04 * a, attack: 0.002 });
    tt += rnd(0.08, 0.18);
  }
}
function drip() {
  const t = ctx.currentTime, f = rnd(700, 1200), W = AMB.water;
  tone(t, 0.04, { freq: f, freq2: f * 2.2, peak: 0.06 * W, attack: 0.002 });
  if (Math.random() < 0.4) tone(t + rnd(0.05, 0.15), 0.03, { freq: f * 1.3, freq2: f * 2.6, peak: 0.025 * W, attack: 0.002 });
}
function mud() {
  const t = ctx.currentTime, W = AMB.water;
  tone(t, 0.12, { freq: 120, freq2: rnd(230, 300), peak: 0.09 * W, attack: 0.01 });
  noise(t, 0.18, { type: 'lowpass', freq: 700, freq2: 250, peak: 0.06 * W, attack: 0.01 });
  noise(t + 0.03, 0.15, { freq: 900, freq2: 300, q: 2.5, peak: 0.05 * W, attack: 0.01 });
  if (Math.random() < 0.5) tone(t + rnd(0.15, 0.3), 0.08, { freq: 150, freq2: 320, peak: 0.05 * W, attack: 0.008 });
}
function drumHit(ch, tt, mood) {
  const v = rnd(0.9, 1.1), dest = A.drumG;
  if (ch === 'D' || ch === 'd') {
    const k = ch === 'D' ? 1 : 0.55, f0 = mood === 'tell' ? 120 : mood === 'track' ? MUSIC.trackSkin : 92;
    tone(tt, 0.42, { freq: f0, freq2: f0 * 0.55, peak: 0.55 * k * v, attack: 0.004, dest });
    noise(tt, 0.06, { type: 'lowpass', freq: 900, freq2: 200, peak: 0.25 * k * v, attack: 0.002, dest });
  } else if (ch === 't' || ch === 'g') {
    const k = ch === 't' ? 1 : 0.45;
    noise(tt, 0.045, { freq: 1100, q: 1.2, peak: 0.22 * k * v, attack: 0.001, dest });
    tone(tt, 0.09, { type: 'triangle', freq: 230, freq2: 180, peak: 0.12 * k * v, attack: 0.002, dest });
  }
}
function killChord() {
  const t = ctx.currentTime + 0.8, L = MUSIC.chord;
  [[110, 1], [164.81, 0.8], [220, 0.7], [277.18, 0.55], [329.63, 0.4]].forEach(([f, k], i) =>
    tone(t + i * 0.06, 3.8, { type: 'triangle', freq: f, peak: L * k, attack: 0.6, dest: musBus }));
  tone(t, 0.6, { freq: 80, freq2: 45, peak: 0.3, attack: 0.004, dest: musBus });
}
export const THUNDER80 = { level: 0.55, low: 140, mid: 420, len: [5.5, 8], near: 2200 };
function thunder80(e) {
  if (!bedBuf) return;
  const T = THUNDER80, t = ctx.currentTime;
  const far = Math.min(1, Math.max(0, (e.dist - 1500) / 4000));
  const len = T.len[0] + (T.len[1] - T.len[0]) * far;
  const lvl = T.level * (e.amp || 1) * (1 - 0.55 * far);
  const out = ctx.createGain(); out.gain.value = 1;
  const pan = ctx.createStereoPanner();
  const dx = Math.cos(e.az), dz = Math.sin(e.az);
  pan.pan.value = Math.max(-0.7, Math.min(0.7, (dx * Math.cos(listener.yaw) - dz * Math.sin(listener.yaw)) * 0.7));
  out.connect(pan).connect(ambBus || master);
  const layer = (freq, peak, rate, attack) => {
    const src = ctx.createBufferSource(); src.buffer = bedBuf; src.loop = true; src.playbackRate.value = rate;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = freq; lp.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(lp).connect(g).connect(out);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    let tt = t + attack;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      tt += len / (n + 2) * (0.6 + 0.8 * Math.random());
      g.gain.linearRampToValueAtTime(peak * (0.35 + 0.5 * Math.random()) * (1 - i / (n + 1)), tt);
    }
    g.gain.setTargetAtTime(0, tt, len * 0.18);
    lp.frequency.setTargetAtTime(freq * 0.5, t + attack, len * 0.4);
    src.start(t, Math.random() * 5);
    src.stop(t + len + 2);
  };
  layer(T.low, lvl, 0.5, 0.25 + 0.4 * far);
  layer(T.mid * (1 - 0.5 * far), lvl * 0.45, 0.8, 0.12 + 0.3 * far);
  if (e.dist < T.near) layer(2400, lvl * 0.25, 1, 0.02);
  setTimeout(() => { try { out.disconnect(); pan.disconnect(); } catch (_) {   } }, (len + 3) * 1000);
}
function rain80Audio() {
  const q = typeof window !== 'undefined' ? window.__rain80q : null;
  if (!q || !q.length) return;
  const now = performance.now();
  for (let i = q.length - 1; i >= 0; i--) {
    if (q[i].at <= now) { const e = q.splice(i, 1)[0]; if (now - e.at < 3000) thunder80(e); }
  }
}
sfx.ambient = (dt, s) => {
  if (!ok()) return;
  if (!A) buildVoices();
  if (!A.v57) build57();
  if (!A.b65) build65();
  const t = ctx.currentTime, z = A.zone, V = A.v57;
  brook65(dt, A.paramT - dt <= 0);
  A.clock += dt;
  const campT = (1 - smooth(P.campIn, P.campOut, s.z)) * (HOME299.on ? 1 - smooth(HOME299.r, HOME299.r + 14, Math.hypot(s.x, s.z)) : 1);
  const clearT = (1 - campT) * (1 - smooth(AMB.clearIn, AMB.clearOut, Math.hypot(s.x - P.clearing.x, s.z - P.clearing.z)));
  const k = A.first ? 1 : 1 - Math.exp(-dt / AMB.zoneEase);
  A.first = false;
  z.camp += (campT - z.camp) * k; z.clear += (clearT - z.clear) * k;
  z.forest = Math.max(0, 1 - z.camp - z.clear) * (1 - (s.open || 0));
  const wxRain = s.wx ? s.wx[0] : 0, wxBirds = s.wx ? s.wx[1] : 1, wxIns = s.wx ? s.wx[2] : 1;
  rain80Audio();
  const R = AMB.swellRate, T = A.clock;
  let sw = Math.max(0.1, Math.min(1, 0.55 + 0.25 * Math.sin(T * R[0] + 0.4) + 0.14 * Math.sin(T * R[1] + 1.7) + 0.06 * Math.sin(T * R[2])));
  let gust = Math.max(0, (sw - 0.6) / 0.4);
  const g57 = wind57(dt), on57 = g57 >= 0, W7 = AMB57.wind;
  if (on57) {
    sw = W7.swFloor + (1 - W7.swFloor) * Math.min(1, g57 / W7.gFull);
    gust = smooth(0.35, 1.0, g57);
  }
  const fx57 = AMB57.on ? 1 : 0;
  const duskK = fx57 * smooth(AMB57.crickets.dusk[0], AMB57.crickets.dusk[1], wxIns) * (1 - smooth(0.2, 0.6, wxRain));
  const rainOut = fx57 * smooth(AMB57.birds.rainOut[0], AMB57.birds.rainOut[1], wxRain);
  const tense = s.mood === 'tell' || s.mood === 'track';
  const tick10 = (A.paramT -= dt) <= 0;
  if (tick10) {
    A.paramT = 0.1;
    const tau = 0.25;
    if (on57) {
      const cw = (c) => c + (1 - c) * sw;
      A.lowG.gain.setTargetAtTime(mixZ(AMB.low, z) * cw(W7.calmLow), t, tau);
      A.leafG.gain.setTargetAtTime(mixZ(AMB.leaves, z) * cw(W7.calmLeaf) * Math.sqrt(sw), t, tau);
      A.openG.gain.setTargetAtTime(mixZ(AMB.open, z) * cw(W7.calmOpen), t, tau);
    } else {
      A.lowG.gain.setTargetAtTime(mixZ(AMB.low, z) * (0.45 + 0.55 * sw), t, tau);
      A.leafG.gain.setTargetAtTime(mixZ(AMB.leaves, z) * (0.25 + 0.75 * sw * Math.sqrt(sw)), t, tau);
      A.openG.gain.setTargetAtTime(mixZ(AMB.open, z) * (0.4 + 0.6 * sw), t, tau);
    }
    A.low.frequency.setTargetAtTime(250 + 300 * sw, t, tau);
    A.open.frequency.setTargetAtTime(500 + 600 * sw, t, tau);
    A.insG.gain.setTargetAtTime(mixZ(AMB.insects, z) * (1.1 - 0.4 * sw) * wxIns, t, 0.6);
    A.rainHiG.gain.setTargetAtTime(mixZ(AMB.rain.hiss, z) * wxRain * (0.85 + 0.15 * sw), t, 0.4);
    A.rainLoG.gain.setTargetAtTime(mixZ(AMB.rain.patter, z) * wxRain * (0.75 + 0.25 * sw) * (fx57 ? AMB57.rain.oldPatter : 1), t, 0.4);
    A.rainFlG.gain.setTargetAtTime(fx57 ? AMB57.rain.oldFlicker : 0.18, t, 0.4);
    {
      const lvl = fx57 * AMB57.level * (s.mood === 'combat' || tense ? AMB57.combatK : 1);
      V.bus.gain.setTargetAtTime(lvl, t, 0.4);
      let gL = g57, gR = g57;
      const w = typeof window !== 'undefined' ? window.__wind56 : null;
      if (on57 && w && typeof w.at === 'function') {
        const c = Math.cos(listener.yaw), sn = Math.sin(listener.yaw), D = W7.side;
        gR = Number(w.at(listener.x + c * D, listener.z - sn * D)) || 0;
        gL = Number(w.at(listener.x - c * D, listener.z + sn * D)) || 0;
        gR = 0.5 * gR + 0.5 * g57; gL = 0.5 * gL + 0.5 * g57;
      }
      if (!on57) gL = gR = gust;
      const rz = mixZ(W7.rustle, z), rc = W7.rustleCalm, [b0, b1] = W7.band;
      const side = (gs, f, g, i) => {
        const u = Math.min(1, gs / W7.gFull), wv = walk57(V, i, 0.18);
        g.gain.setTargetAtTime(rz * (rc + (1 - rc) * Math.pow(u, 1.4)), t, 0.3);
        f.frequency.setTargetAtTime(b0 + (b1 - b0) * (0.35 * wv + 0.65 * u), t, 0.6);
      };
      side(gL, V.rusLf, V.rusLg, 0);
      side(gR, V.rusRf, V.rusRg, 1);
      const fl = smooth(W7.flutterG[0], W7.flutterG[1], on57 ? g57 : gust);
      V.flutG.gain.setTargetAtTime(mixZ(W7.flutter, z) * fl, t, 0.35);
      if (Math.random() < 0.05) { V.fo1.frequency.setTargetAtTime(rnd(8, 14), t, 0.8); V.fo2.frequency.setTargetAtTime(rnd(14, 22), t, 0.8); }
      const fw = walk57(V, 2, 0.1);
      V.farF.frequency.setTargetAtTime(700 + 800 * fw, t, 1.2);
      V.farG.gain.setTargetAtTime(mixZ(AMB57.far, z) * (0.6 + 0.4 * fw) * (1 - 0.5 * wxRain), t, 1);
      V.patG.gain.setTargetAtTime(mixZ(AMB57.rain.patter, z) * wxRain * (0.8 + 0.2 * sw), t, 0.5);
      if (typeof window !== 'undefined' && window.__amb57) { window.__amb57.dusk = duskK; window.__amb57.rain = wxRain; }
    }
    const place = (F, g, p, x0, z0, boost) => {
      const q = geom(x0, z0), lvl = q.d > F.max ? 0 : F.bed * boost / (1 + F.fall * Math.max(0, q.d - F.near)) * (1 - smooth(F.max * 0.7, F.max, q.d));
      g.gain.setTargetAtTime(lvl * q.comp, t, tau);
      p.pan.setTargetAtTime(q.pan, t, 0.1);
    };
    place(AMB.fire, A.fireG, A.firePan, P.fire.x, P.fire.z, fx57 ? 1 + AMB57.fire.wobble * (Math.random() - 0.5) : 1);
    place(AMB.forge, A.forgeG, A.forgePan, P.forge.x, P.forge.z, 1 + 2 * (s.forgeHeat || 0));
    ambBus.gain.setTargetAtTime(MIX.amb * ambLevel * MIX.k338.amb * (s.forging ? AMB.forgingAmb : 1), t, 0.3);
    musBus.gain.setTargetAtTime(MIX.music * MIX.k338.music * (s.forging ? MUSIC.forging : 1), t, 0.3);
  }
  const dFire = Math.hypot(s.x - P.fire.x, s.z - P.fire.z);
  if (fx57) {
    const F7 = AMB57.fire, dEar = Math.hypot(listener.x - P.fire.x, listener.z - P.fire.z);
    const fade = 1 - smooth(F7.fadeIn, F7.fadeOut, dEar);
    if (fade > 0.01 && (A.fireNext -= dt) <= 0) {
      if (V.burst > 0) { V.burst--; A.fireNext = rnd(0.03, 0.09); }
      else { A.fireNext = rnd(0.15, 0.7); if (Math.random() < F7.burst) V.burst = 2 + Math.floor(Math.random() * 4); }
      ambAt(P.fire.x, P.fire.z, () => sfx.crackle(AMB.crackle * fade * rnd(0.6, 1.1)));
    }
    if (fade > 0.01 && (V.popNext -= dt) <= 0) {
      V.popNext = rnd(F7.pop[0], F7.pop[1]);
      ambAt(P.fire.x + rnd(-0.3, 0.3), P.fire.z + rnd(-0.3, 0.3), () => firePop(F7.popLevel * fade * rnd(0.6, 1)), 1600);
    }
  } else if (dFire < AMB.fire.crackleMax && (A.fireNext -= dt) <= 0) {
    A.fireNext = rnd(0.12, 0.6) + dFire * 0.03;
    ambAt(P.fire.x, P.fire.z, () => sfx.crackle(AMB.crackle));
  }
  const dForge = Math.hypot(s.x - P.forge.x, s.z - P.forge.z);
  if ((dForge < AMB.forge.crackleMax || s.forging) && (A.forgeNext -= dt) <= 0) {
    A.forgeNext = s.forging ? rnd(0.1, 0.3) : rnd(0.4, 1.2) + dForge * 0.04;
    ambAt(P.forge.x, P.forge.z, () => sfx.crackle(AMB.crackle * (s.forging ? 1.3 : 0.7)));
  }
  if (z.camp > 0.15 && P.tents.length && (A.tentNext -= dt) <= 0) {
    A.tentNext = 0.6 + (1 - gust) * 3 + Math.random() * 1.5;
    const tn = P.tents[Math.floor(Math.random() * P.tents.length)];
    if (Math.hypot(s.x - tn[0], s.z - tn[1]) < AMB.tents.maxDist) ambAt(tn[0], tn[1], () => tentFlap(AMB.tents.level * (0.4 + 0.6 * Math.max(gust, sw * 0.6))), 1200);
  }
  const dW = Math.hypot(s.x - P.wallow.x, s.z - P.wallow.z);
  if (dW < AMB.wallow.r) {
    if ((A.dripNext -= dt) <= 0) { A.dripNext = rnd(...AMB.wallow.drip); ambAt(P.wallow.x + rnd(-1.5, 1.5), P.wallow.z + rnd(-1.5, 1.5), drip, 800); }
    if ((A.mudNext -= dt) <= 0) { A.mudNext = rnd(...AMB.wallow.mud); ambAt(P.wallow.x + rnd(-1.2, 1.2), P.wallow.z + rnd(-1.2, 1.2), mud, 1000); }
  }
  if (wxRain > 0.05 && (A.rainDripNext -= dt) <= 0) {
    A.rainDripNext = rnd(...AMB.rain.drip) / wxRain;
    const a = Math.random() * Math.PI * 2, d = rnd(1.5, AMB.rain.dripR), lv = AMB.rain.dripLevel * wxRain * (0.4 + 0.6 * (z.forest + z.camp * 0.6));
    ambAt(s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, () => {
      const tt = ctx.currentTime, f = rnd(900, 1700);
      tone(tt, 0.03, { freq: f, freq2: f * 1.8, peak: 0.05 * lv, attack: 0.002 });
      noise(tt, 0.025, { type: 'highpass', freq: 2500, peak: 0.03 * lv, attack: 0.001 });
    }, 700);
  }
  const birdy = mixZ(AMB.birds, z) * wxBirds * (1 - rainOut) * (1 - AMB57.birds.dusk * duskK) * (1 - fx57 * AMB57.birds.gust * gust);
  for (const sg of A.singers) {
    if (A.clock < sg.next) continue;
    if (sg.left <= 0 || Math.hypot(sg.x - s.x, sg.z - s.z) > 65) relocate(sg, s, z);
    let len = 1;
    if (Math.random() < birdy && s.mood !== 'tell' && s.mood !== 'track') {
      const sp = sg.sp;
      ambAt(sg.x, sg.z, () => { len = SONGS[sp](ctx.currentTime + 0.02, AMB.birdGain * Math.min(1, birdy) * rnd(0.7, 1)); });
      sg.left--;
    }
    sg.next = A.clock + len + (sg.sp === 'pigeon' ? rnd(6, 14) : rnd(2.5, 9));
  }
  if ((A.woodNext -= dt) <= 0) {
    A.woodNext = rnd(...AMB.woodpecker);
    const wpOk = !fx57 || (rainOut < 0.5 && Math.random() > duskK * 0.5 && !tense);
    if (wpOk && z.forest + z.clear * 0.5 > 0.3) { const a = Math.random() * Math.PI * 2, d = rnd(38, 60); woodpecker(s.x + Math.sin(a) * d, s.z + Math.cos(a) * d); }
  }
  if (fx57) {
    const C7 = AMB57.crickets, nOn = Math.round(Math.min(C7.n, V.crk.length) * duskK * (1 - 0.6 * z.camp));
    let sing = 0;
    for (let i = 0; i < V.crk.length; i++) {
      const c = V.crk[i];
      if (i >= nOn) { c.placed = false; continue; }
      sing++;
      if (A.clock < c.next) continue;
      if (!c.placed || Math.hypot(c.x - listener.x, c.z - listener.z) > C7.r[1] * 1.6) {
        const a = Math.random() * Math.PI * 2, d = rnd(C7.r[0], C7.r[1]);
        c.x = listener.x + Math.sin(a) * d; c.z = listener.z + Math.cos(a) * d;
        c.f = rnd(C7.f[0], C7.f[1]); c.period = rnd(0.45, 0.9); c.pulses = 2 + Math.floor(Math.random() * 3); c.placed = true;
      }
      const dur = tense ? 0 : cricketBout(c, C7.level * (0.6 + 0.4 * duskK) * rnd(0.7, 1));
      c.next = A.clock + dur + rnd(1.2, 5);
    }
    if (typeof window !== 'undefined' && window.__amb57) window.__amb57.crickets = sing;
    if ((V.creakNext -= dt) <= 0) {
      const K = AMB57.creak;
      V.creakNext = rnd(K.every[0], K.every[1]) * (1.3 - 0.6 * gust);
      if (!tense && z.forest + z.clear * 0.4 > 0.3 && Math.random() < 0.35 + 0.6 * gust) {
        const a = Math.random() * Math.PI * 2, d = rnd(K.d[0], K.d[1]);
        creak(listener.x + Math.sin(a) * d, listener.z + Math.cos(a) * d, K.level * (0.6 + 0.5 * gust));
      }
    }
  }
  const mood = s.mood || 'explore', prev = A.mood;
  if (mood !== prev) {
    A.mood = mood;
    if (mood === 'kill') killChord();
    if (MUSIC.pattern[mood] && !MUSIC.pattern[prev]) { A.stepAt = t + 0.05; A.step = 0; }
    else if (MUSIC.pattern[mood] && (mood === 'track' || prev === 'track')) A.step = 0;
  }
  if (tick10 || mood !== prev) {
    const forestish = z.forest + z.clear;
    const dl = MUSIC.drone[mood] ?? 0;
    A.droneG.gain.setTargetAtTime(mood === 'explore' ? dl * forestish : dl, t, mood === 'kill' ? MUSIC.fadeKill : 0.8);
    A.tensG.gain.setTargetAtTime(mood === 'tell' ? MUSIC.tension / Math.max(0.01, MUSIC.drone.tell) : 0, t, 0.3);
    A.drumG.gain.setTargetAtTime(MUSIC.drums[mood] || 0, t, mood === 'tell' ? 0.1 : 0.5);
  }
  if (MUSIC.pattern[mood]) {
    const pat = MUSIC.pattern[mood], stepLen = 30 / MUSIC.bpm[mood];
    if (A.stepAt < t - 0.05) A.stepAt = t + 0.02;
    while (A.stepAt < t + 0.15) {
      drumHit(pat[A.step % pat.length], A.stepAt + Math.random() * 0.008, mood);
      A.step = (A.step + 1) % pat.length;
      A.stepAt += stepLen;
    }
  }
};
