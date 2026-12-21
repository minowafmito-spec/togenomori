import * as THREE from 'three';
import { part } from './assets.js';
import { audio283 } from './audio.js';
import { TOUCH363, prompt363 } from './touch363.js';
import { WIDE281 } from './wide281.js';
import { outerDry297 } from './land297-run.js';
import { FISH223 } from './fish223-data.js';
import { makeFlames284 } from './night284-flame.js';
import { gripRoast286 } from './roast-pose286.js';
import {
  COOK286, COOK286_ITEMS, COOK286_ICONS, DISH286, RAW286, FX286_LABEL, LIVE286,
  stage286, look286, colour286, roastOf286, cook286State, dishFresh286, dishK286, fxTime286, freshK286, fresh286, rawFresh286,
  clockStep286, syncRaw286, takeRaw286, pouchAdd286, pouchFull286, eat286, eatWhy286, discard286, fxKind286,
  rackHang286, rackTake286, rackReady286, rackLeft286, heatStep286, thirsty286, stExtra286,
} from './cook286-data.js';
import { SPRING302 } from './spring302.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = (t) => { const s = Math.max(0, Math.ceil(t)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function env(g, t, a, peak, dur) { peak = Math.max(0.0002, peak); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur); }
function noise(a, t, dur, { type = 'bandpass', freq = 1000, freq2 = 0, q = 1, peak = 0.2, attack = 0.005 } = {}) {
  const s = a.ctx.createBufferSource(); s.buffer = a.noiseBuf;
  const f = a.ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = a.ctx.createGain(); env(g, t, attack, peak, dur);
  s.connect(f).connect(g).connect(a.sfx);
  s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); };
  s.start(t, Math.random() * 0.8); s.stop(t + attack + dur + 0.05);
}
function tone(a, t, dur, { type = 'sine', freq = 200, freq2 = 0, peak = 0.1, attack = 0.004 } = {}) {
  const o = a.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  const g = a.ctx.createGain(); env(g, t, attack, peak, dur);
  o.connect(g).connect(a.sfx); o.onended = () => { o.disconnect(); g.disconnect(); };
  o.start(t); o.stop(t + attack + dur + 0.05);
}
export const SFX286 = {
  n: { on: 0, sizzle: 0, pop: 0, drip: 0, scorch: 0, off: 0, hang: 0, take: 0, eat: 0, thirst: 0, spoil: 0, ready: 0, stale: 0, fade: 0, cool: 0 },
  on() { this.n.on++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.07, { type: 'lowpass', freq: 520, peak: 0.16, attack: 0.004 }); tone(a, t, 0.08, { freq: 150, freq2: 90, peak: 0.07 }); noise(a, t + 0.12, 0.7, { type: 'highpass', freq: 4200, peak: 0.07, attack: 0.1 }); },
  sizzle(k = 0.5) { this.n.sizzle++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime, v = 0.035 + 0.05 * clamp(k, 0, 1); noise(a, t, 0.6, { type: 'highpass', freq: 3600 + 900 * k, peak: v, attack: 0.1 }); for (let i = 0; i < 3; i++) noise(a, t + 0.05 + Math.random() * 0.5, 0.018, { freq: 2600 + Math.random() * 2600, q: 3, peak: v * 0.9, attack: 0.001 }); },
  pop(k = 1) { this.n.pop++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.035, { freq: 1700, q: 2.4, peak: 0.34 * k, attack: 0.001 }); tone(a, t, 0.06, { type: 'triangle', freq: 520, freq2: 190, peak: 0.16 * k, attack: 0.001 }); noise(a, t + 0.03, 0.4, { type: 'lowpass', freq: 900, freq2: 300, peak: 0.12 * k, attack: 0.03 }); noise(a, t + 0.05, 0.5, { type: 'highpass', freq: 5200, peak: 0.07 * k, attack: 0.02 }); },
  drip(k = 1) { this.n.drip++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.025, { freq: 2300 + Math.random() * 900, q: 3, peak: 0.16 * k, attack: 0.001 }); noise(a, t + 0.02, 0.22, { type: 'highpass', freq: 4600, peak: 0.06 * k, attack: 0.01 }); },
  scorch(k = 1) { this.n.scorch++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.5, { freq: 1500, freq2: 900, q: 0.6, peak: 0.16 * k, attack: 0.02 }); noise(a, t, 0.5, { type: 'highpass', freq: 2600, peak: 0.1 * k, attack: 0.02 }); for (let i = 0; i < 6; i++) noise(a, t + Math.random() * 0.45, 0.02, { freq: 900 + Math.random() * 1400, q: 2, peak: 0.17 * k, attack: 0.001 }); },
  off() { this.n.off++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.09, { freq: 1300, freq2: 600, q: 0.9, peak: 0.12, attack: 0.01 }); tone(a, t + 0.02, 0.07, { freq: 240, freq2: 170, peak: 0.06 }); },
  hang() { this.n.hang++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.06, { type: 'lowpass', freq: 640, peak: 0.18, attack: 0.003 }); noise(a, t + 0.05, 0.09, { freq: 1500, q: 0.8, peak: 0.07, attack: 0.01 }); tone(a, t + 0.01, 0.1, { type: 'triangle', freq: 210, freq2: 160, peak: 0.07 }); },
  take() { this.n.take++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; for (let i = 0; i < 3; i++) noise(a, t + i * 0.07, 0.06, { type: 'highpass', freq: 3000 + i * 600, peak: 0.09, attack: 0.008 }); tone(a, t + 0.2, 0.14, { type: 'triangle', freq: 660, peak: 0.1 }); tone(a, t + 0.27, 0.22, { type: 'triangle', freq: 880, peak: 0.08 }); },
  eat() { this.n.eat++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.08, { type: 'highpass', freq: 3400, peak: 0.07, attack: 0.01 }); for (let i = 0; i < 2; i++) { noise(a, t + 0.12 + i * 0.3, 0.07, { freq: 850, freq2: 480, q: 1.1, peak: 0.13, attack: 0.006 }); tone(a, t + 0.12 + i * 0.3, 0.05, { freq: 170, freq2: 120, peak: 0.05 }); } },
  thirst() { this.n.thirst++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.55, { freq: 900, freq2: 520, q: 0.7, peak: 0.11, attack: 0.18 }); tone(a, t + 0.75, 0.09, { freq: 150, freq2: 95, peak: 0.1, attack: 0.01 }); noise(a, t + 0.76, 0.05, { type: 'lowpass', freq: 420, peak: 0.08, attack: 0.004 }); },
  ready() { this.n.ready++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; for (let i = 0; i < 2; i++) noise(a, t + i * 0.11, 0.05, { type: 'lowpass', freq: 700, peak: 0.16, attack: 0.003 }); tone(a, t + 0.3, 0.16, { type: 'triangle', freq: 520, peak: 0.09 }); tone(a, t + 0.42, 0.26, { type: 'triangle', freq: 780, peak: 0.08 }); },
  stale() { this.n.stale++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; tone(a, t, 0.18, { type: 'triangle', freq: 420, freq2: 330, peak: 0.06, attack: 0.02 }); },
  fade() { this.n.fade++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; noise(a, t, 0.4, { freq: 700, freq2: 380, q: 0.7, peak: 0.08, attack: 0.12 }); tone(a, t + 0.05, 0.25, { type: 'triangle', freq: 360, freq2: 240, peak: 0.05, attack: 0.03 }); },
  cool() { this.n.cool++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; tone(a, t, 0.07, { freq: 170, freq2: 110, peak: 0.09, attack: 0.008 }); noise(a, t + 0.16, 0.5, { freq: 620, freq2: 420, q: 0.6, peak: 0.07, attack: 0.2 }); },
  spoil() { this.n.spoil++; const a = audio283(); if (!a) return; const t = a.ctx.currentTime; tone(a, t, 0.3, { type: 'triangle', freq: 300, freq2: 200, peak: 0.08, attack: 0.02 }); },
};
export async function createCook286(d) {
  if (!COOK286.on) return null;
  const T = COOK286, G = d.G, P = d.particles;
  const H0 = () => (d.hunter ? d.hunter() : null);
  const touchUI = () => !!globalThis.document?.body?.classList?.contains?.('touch');
  const S = () => { if (!G.cook286) G.cook286 = cook286State(); return G.cook286; };
  const toast = (a, b) => {
    if (!d.toast) return;
    d.toast(a, b || '');
    d.$?.('toast218')?.querySelector('b')?.classList.add('cook286note');
  };
  const V = new THREE.Vector3(), V2 = new THREE.Vector3();
  const restR = () => { const F = d.field && d.field(); return F && F.T ? fin(F.T.restR, 2.4) : 2.4; };
  const root = new THREE.Group(); root.name = 'Cook286'; d.scene.add(root);
  const col = [0, 0, 0];
  function makeMeat(size, flat = 1) {
    let o = null;
    try { o = part(d.assets, 'drops', 'Hide', { cloneMaterials: true }); } catch (e) { return null; }
    const mats = [];
    o.traverse((x) => { if (x.isMesh) { x.castShadow = true; mats.push(...[x.material].flat()); } });
    for (const m of mats) { if ('roughness' in m) m.roughness = 1; if ('metalness' in m) m.metalness = 0; }
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3());
    o.position.set(-c.x, -c.y, -c.z);
    const turn = new THREE.Group(); turn.add(o); turn.rotation.z = Math.PI / 2;
    const g = new THREE.Group(); g.name = 'Cook286 Meat'; g.add(turn); g.scale.set(size, size, size * flat);
    g.userData.mats = mats; g.userData.len = (b.max.x - b.min.x) * size;
    g.visible = false;
    return g;
  }
  const paint = (g, id, k) => { if (!g) return; colour286(id, k, col); for (const m of g.userData.mats) if (m.color) m.color.setRGB(col[0], col[1], col[2]); };
  let stickSrc = null;
  d.scene.traverse((x) => { if (!stickSrc && x.isMesh && x.material && x.material.name === 'Fish223 Stick') stickSrc = x; });
  const makeStick = (thick, long) => { if (!stickSrc) return null; const m = new THREE.Mesh(stickSrc.geometry, stickSrc.material); m.scale.set(thick, long, thick); m.castShadow = true; return m; };
  const hot286 = new THREE.Vector3();
  const spit = new THREE.Group(); spit.name = 'Cook286 Spit'; spit.visible = false; root.add(spit);
  const hold = new THREE.Group(); spit.add(hold);
  const spitStick = makeStick(2.6, 1.35); if (spitStick) hold.add(spitStick);
  const spitMeat = makeMeat(T.roast.size); if (spitMeat) { spitMeat.position.y = T.roast.up; spitMeat.visible = true; hold.add(spitMeat); }
  const strips = [];
  for (let i = 0; i < T.rack.max; i++) { const g = makeMeat(0.5, 0.42); if (g) root.add(g); strips.push(g); }
  const bite = new THREE.Group(); bite.name = 'Cook286 Bite'; bite.visible = false; root.add(bite);
  const biteStick = makeStick(1.6, 0.5); if (biteStick) { biteStick.position.y = -0.17; bite.add(biteStick); }
  const biteMeat = makeMeat(0.36); if (biteMeat) { biteMeat.visible = true; bite.add(biteMeat); }
  const BITE = { aburi286: ['boarMeat286', 1], shiro286: ['sunaMeat286', 1], ibushi286: ['rack', 1], koge286: ['boarMeat286', 2], hamayaki335: ['shioMeat335', 1] };
  let flames = null, flame = null;
  try { flames = makeFlames284({ particles: P, sfx: d.sfx, camera: d.camera }); } catch (e) { flames = null; }
  if (flames) { flame = flames.make(2.86); flame.visible = false; root.add(flame); }
  const fireP = () => (d.fire ? d.fire() : null);
  function fireNear(H) {
    let best = null;
    const cf = fireP();
    if (cf) { const dd = Math.hypot(H.pos.x - cf.x, H.pos.z - cf.z); if (dd < T.roast.reach + 0.55) best = { kind: 'camp', x: cf.x, z: cf.z, d: dd }; }
    const F = d.field && d.field();
    if (F && F.places) for (const p of F.places) {
      if (p.kind !== 'rest' || !p.at) continue;
      const dd = Math.hypot(H.pos.x - p.at.x, H.pos.z - p.at.z);
      if (dd < restR() + FISH223.cook.reach && (!best || dd < best.d)) best = { kind: 'rest', x: p.at.x, z: p.at.z, d: dd };
    }
    const bf = d.fires ? d.fires() : null;
    if (bf) for (let i = 0; i < bf.length; i++) { const f = bf[i], dd = Math.hypot(H.pos.x - f.x, H.pos.z - f.z); if (f.on && dd < T.roast.reach + f.r && (!best || dd < best.d)) best = { kind: 'beach', x: f.x, z: f.z, d: dd }; }
    return best;
  }
  function restNear(H, pad = 1) {
    const F = d.field && d.field();
    if (F && F.places) for (const p of F.places) if (p.kind === 'rest' && p.at && Math.hypot(H.pos.x - p.at.x, H.pos.z - p.at.z) < restR() + pad) return true;
    return false;
  }
  const rack = { ok: false, x: 0, z: 0, ax: 1, az: 0, y: 1.4, ry: 0, half: 0.6 };
  function findRack() {
    const o = d.scene.getObjectByName('SmokeRack'), cf = fireP();
    if (!o || !cf) return;
    o.updateWorldMatrix(true, true);
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3());
    const ry = Math.atan2(cf.x - c.x, cf.z - c.z);
    Object.assign(rack, { ok: true, x: c.x, z: c.z, ry, ax: Math.cos(ry), az: -Math.sin(ry), y: b.max.y, top: b.max.y, base: b.min.y,
      half: Math.max(0.35, Math.abs(Math.cos(ry)) * (b.max.x - b.min.x) / 2 + Math.abs(Math.sin(ry)) * (b.max.z - b.min.z) / 2 - 0.25) });
  }
  findRack();
  const rackNear = (H) => rack.ok && Math.hypot(H.pos.x - rack.x, H.pos.z - rack.z) < T.rack.reach;
  const HANG = { drop: 0.42, out: 0.07, half: 0.52 };
  function drawRack() {
    const s = S();
    for (let i = 0; i < strips.length; i++) {
      const o = strips[i]; if (!o) continue;
      const on = i < s.rack.length && rack.ok;
      o.visible = on;
      if (!on) continue;
      const k = clamp((s.clock - s.rack[i]) / T.rack.dry, 0, 1);
      paint(o, 'rack', k);
      const a = (-1 + (2 * i + 1) / strips.length) * Math.min(rack.half, HANG.half);
      o.position.set(rack.x + rack.ax * a + Math.sin(rack.ry) * HANG.out, rack.top - HANG.drop, rack.z + rack.az * a + Math.cos(rack.ry) * HANG.out);
      o.rotation.set(0, rack.ry + (i % 2 ? 0.12 : -0.1), 0);
      const sh = 1 - 0.18 * k; o.scale.set(0.5 * sh, 0.5 * (1 - 0.1 * k), 0.5 * 0.42 * sh);
    }
  }
  const R = { on: false, id: '', t: 0, x: 0, z: 0, y: 0, kind: '', popped: false, scorched: false, steamT: 0, sizT: 0, dripT: 0, flare: 0, spin: 0 };
  let E = null;
  function options() {
    const o = RAW286.filter((id) => fin(G.inv[id]) > 0);
    if (d.fishCan && d.fishCan()) o.push('fish');
    return o;
  }
  function pick() { const o = options(), s = S(); return o.includes(s.sel) ? s.sel : o[0] || ''; }
  function roastRetry() {
    const next = pick();
    if (!next) return '焼ける食材がない';
    return next === 'fish' ? '生肉はない。G で魚を焼く' : `もう一度 G で${NAME[next]}を焼く`;
  }
  function start(f, id) {
    const H = H0(), s = S();
    if (pouchFull286(s)) { toast('携行袋がいっぱいだ', '三つまで。食べるか捨てるかして空ける'); return; }
    if (d.danger && d.danger()) { toast('今は焼けない', '獣の気配が近い'); return; }
    const face = Math.atan2(f.x - H.pos.x, f.z - H.pos.z);
    if (!H.startFish223(face, 'cook')) return;
    const sd = f.kind === 'camp' || f.kind === 'beach' ? T.roast.spit : T.roast.spit * 0.8, A = T.roast.side, ca = Math.cos(A), sa = Math.sin(A);
    const ux = f.d > 1e-3 ? (H.pos.x - f.x) / f.d : 0, uz = f.d > 1e-3 ? (H.pos.z - f.z) / f.d : 1;
    const rx = ux * ca + uz * sa, rz = -ux * sa + uz * ca;
    Object.assign(R, { on: true, id, t: 0, x: f.x + rx * sd, z: f.z + rz * sd, kind: f.kind, fx: f.x, fz: f.z, popped: false, scorched: false, steamT: 0.2, sizT: 0.3, dripT: 0.8, flare: 0, spin: 0 });
    R.born = s.raw[id][0];
    R.y = d.heightAt(R.x, R.z);
    spit.position.set(R.x, R.y - 0.06, R.z); spit.rotation.set(0, Math.atan2(-rx, -rz), 0); spit.rotateX(T.roast.lean);
    spit.visible = !!(spitMeat && spitStick);
    R.k = 0; paint(spitMeat, id, 0); hold.rotation.set(0, 0, 0);
    if (spit.visible && H.p?.HandL) {
      H.f223.roast286 = R;
      spit.localToWorld(hot286.set(0, T.roast.up, 0));
      spitMeat.position.y = clamp(f.d - 0.78, 0.68, 1.20);
      spitStick.scale.y = (spitMeat.position.y + 0.24) / 0.7;
      gripRoast286(spit, H.p.HandL, hot286);
    }
    SFX286.on();
    d.sfx?.at?.(R.x, R.z)?.crackle?.(0.7);
    d.log?.('cook286 on the spit: ' + id + ' at ' + f.kind);
  }
  function takeOff(why) {
    if (!R.on) return;
    const H = H0(), s = S(), dish = roastOf286(R.id, R.t), stg = stage286(R.t);
    R.on = false; spit.visible = false; if (flame) flame.visible = false;
    if (H && H.state === 'fish223') H.endFish223();
    SFX286.off();
    if (why === 'spoiled') return;
    if (!dish) { toast('まだ生だった', '肉は手元に戻した'); d.log?.('cook286 off raw at ' + R.t.toFixed(2)); return; }
    syncRaw286(s, G.inv);
    if (takeRaw286(s, G.inv, R.id) === null) { d.log?.('cook286 the cut was gone'); return; }
    pouchAdd286(s, dish);
    const D = DISH286[dish];
    if (stg === 'burnt') toast('焦がしてしまった', `${D.name}を袋に入れた（${s.pouch.length}/${T.pouch}）`);
    else toast(`${D.name}ができた`, `携行袋に入れた（${s.pouch.length}/${T.pouch}）　Enter で食べる`);
    d.log?.(`cook286 off ${stg} at ${R.t.toFixed(2)} -> ${dish} (${why})`);
    d.save?.('cook286 roast');
    hud(true);
  }
  const meatAt = (out) => { if (spitMeat && spit.visible) { spit.updateWorldMatrix(true, true); return spitMeat.getWorldPosition(out); } return out.set(R.x, R.y + 0.5, R.z); };
  function roastStep(dt, H) {
    if (!R.on) return;
    if (!H || H.state !== 'fish223') { takeOff('left'); return; }
    const t0 = R.t; R.t += dt;
    const stg = stage286(R.t), k = look286(R.t);
    R.k = k; paint(spitMeat, R.id, k);
    R.spin += dt * (stg === 'burnt' ? 0.3 : 1.1); hold.rotation.y = R.spin;
    if (H.f223?.roast286 && spit.visible) gripRoast286(spit, H.p.HandL, hot286);
    meatAt(V);
    R.flare = Math.max(0, R.flare - dt * 2.2);
    if (flame && R.kind === 'rest') {
      flame.visible = true; flame.position.set(R.fx, d.heightAt(R.fx, R.fz) + 0.04, R.fz);
      const u = flame.userData.u284; u.uTime.value = (performance.now() / 1000) % 4096; u.uK.value = 1;
      flame.scale.setScalar(2.3 * (1 + 0.35 * R.flare));
      flame.lookAt(d.camera.position.x, flame.position.y, d.camera.position.z);
    }
    if (!R.popped && stg !== 'raw') {
      R.popped = true; R.flare = 1; R.dripT = 0.7 + Math.random() * 0.4;
      SFX286.pop(1);
      V2.set(R.x, R.y + 0.2, R.z);
      P?.burst('ember', V2, 9, { speed: 1.1, up: 2.6, spread: 0.6 });
      P?.burst('spark', V2, 7, { speed: 2.2, up: 2.4, spread: 0.5 });
      P?.burst('vapour', V, 3, { speed: 0.3, up: 0.9, size: 1.3, alpha: 0.5 });
    }
    if (!R.scorched && stg === 'burnt') {
      R.scorched = true;
      SFX286.scorch(1);
      P?.burst('smoke286', V, 5, { speed: 0.35, up: 1.3, size: 1.3 });
    }
    R.steamT -= dt;
    if (R.steamT <= 0) {
      V2.copy(V).setY(V.y + 0.24);
      if (stg === 'raw') { R.steamT = 0.42 - 0.2 * (R.t / T.roast.done); P?.burst('steam', V2, 1, { speed: 0.12, up: 0.55, size: 0.26 + 0.16 * (R.t / T.roast.done), alpha: 0.24 }); }
      else if (stg === 'done') { R.steamT = 0.3; P?.burst('vapour', V2, 1, { speed: 0.25, up: 1.0, size: 0.9, alpha: 0.36 }); }
      else { R.steamT = 0.11; P?.burst('smoke286', V2, 1, { speed: 0.3, up: 1.2 + Math.random() * 0.5, size: 1.0 + Math.random() * 0.6 }); }
    }
    R.sizT -= dt;
    if (R.sizT <= 0) {
      if (stg === 'burnt') { R.sizT = 0.34; SFX286.scorch(0.8); }
      else { R.sizT = 0.5; SFX286.sizzle(stg === 'raw' ? R.t / T.roast.done * 0.7 : 1); }
    }
    if (stg === 'done') {
      R.dripT -= dt;
      if (R.dripT <= 0) {
        R.dripT = 0.6 + Math.random() * 0.5; R.flare = Math.max(R.flare, 0.6);
        SFX286.drip(0.9);
        V2.set(R.x, R.y + 0.18, R.z); P?.burst('spark', V2, 3, { speed: 1.6, up: 2.0, spread: 0.4 }); P?.burst('ember', V2, 2, { speed: 0.6, up: 2.2, spread: 0.4 });
      }
    }
    if (t0 < T.roast.max && R.t >= T.roast.max) { toast('炭になる前に下ろした', ''); takeOff('max'); }
  }
  function rackWait(s) {
    const next = Math.min(T.rack.dry, ...s.rack.map((_, i) => rackLeft286(s, i)));
    return `${s.rack.length}/${T.rack.max}　次まで あと ${mmss(next)}`;
  }
  function rackHint(s) {
    const ready = s.rack.reduce((n, _, i) => n + Number(rackReady286(s, i)), 0);
    if (!ready) return '';
    const take = Math.min(ready, T.pouch - s.pouch.length);
    return `燻し干し肉${ready}切れ　` + (take > 0
      ? `<kbd>G</kbd> 取る（${take}切れ持てる）`
      : '先に携行袋を空ける');
  }
  let rackCheckUntil = 0;
  const rackFresh = s => fresh286(T.life.raw, s.clock - fin(s.raw.boarMeat286[0], s.clock));
  function rackKey() {
    const s = S();
    const check = s.clock < rackCheckUntil || rackFresh(s) === 'spoiled';
    rackCheckUntil = 0;
    const spoiled = syncRaw286(s, G.inv);
    const r = rackTake286(s);
    if (spoiled && r !== 'ok') d.save?.('cook286 spoil');
    const left = pouchFull286(s) ? s.rack.filter((_, i) => rackReady286(s, i)).length : 0;
    const retry = `竿に完成分${left}切れ　I → 携行食で袋を空ける`;
    if (r === 'ok') {
      if (lastReady > 0) lastReady--;
      SFX286.take(); drawRack();
      toast('燻し干し肉を取った', left ? `袋が満杯。${retry}` : `携行袋に入れた（${s.pouch.length}/${T.pouch}）　Enter で食べる`);
      d.save?.('cook286 rack take'); hud(true); return true;
    }
    if (r === 'full') { toast('携行袋がいっぱいだ', retry); return true; }
    if (check && s.rack.length < T.rack.max) {
      toast('猪肉が傷んだ', fin(G.inv.boarMeat286) > 0 ? '次の猪肉を掛けるなら もう一度 G' : '掛ける猪肉がない');
      hud(true);
      return true;
    }
    if (fin(G.inv.boarMeat286) > 0) {
      if (!rackHang286(s)) { toast('竿がいっぱいだ', rackWait(s)); return true; }
      takeRaw286(s, G.inv, 'boarMeat286');
      SFX286.hang(); drawRack();
      const H = H0(); if (H) P?.burst('vapour', V.set(rack.x, rack.top - 0.3, rack.z), 2, { speed: 0.2, up: 0.5, size: 1.2, alpha: 0.5 });
      toast('猪肉を竿に掛けた', `${rackWait(s)}（遊んだ時間で進む）`);
      d.save?.('cook286 rack hang'); hud(true); return true;
    }
    if (r === 'wet') { toast('まだ燻している', rackWait(s)); return true; }
    toast('掛ける肉がない', fin(G.inv.sunaMeat286) > 0 ? '砂潜りの肉は干せない。火で焼く' : fin(G.inv.shioMeat335) > 0 ? '大潮招きの身は干せない。火で焼く' : '猪肉を持ってくると、ここで燻して干せる');
    return true;
  }
  function key() {
    if (d.quiet && d.quiet()) return false;
    const H = H0(); if (!H) return false;
    if (R.on) { takeOff('key'); return true; }
    if (E) return true;
    if (H.state !== 'move' || (d.riding && d.riding())) return false;
    if (rackNear(H)) return rackKey();
    const f = fireNear(H);
    if (!f) return false;
    const id = pick();
    const s = S(), expired = id && id !== 'fish' && rawFresh286(s, id) === 'spoiled';
    syncRaw286(s, G.inv);
    if (expired) {
      SFX286.spoil();
      toast(`${NAME[id]}が傷んだ`, '残りの食材を確認しよう');
      d.save?.('cook286 spoil');
      hud(true);
      return true;
    }
    if (!id || id === 'fish') return false;
    start(f, id);
    return true;
  }
  function cycle() {
    if (d.quiet && d.quiet()) return false;
    const H = H0(); if (!H || R.on || E || H.state !== 'move' || !fireNear(H)) return false;
    const o = options(); if (o.length < 2) return false;
    const s = S(); s.sel = o[(o.indexOf(pick()) + 1) % o.length];
    hud(true);
    return true;
  }
  function huntIndex(s) {
    return s.pouch.findIndex(p => !riskyBite(s, p));
  }
  function eatHunt() { return eat(huntIndex(S())); }
  let lastEat = '';
  function eat(i) {
    if (d.quiet && d.quiet()) return false;
    const H = H0(), s = S(); if (!H || R.on || E || !s.pouch.length) { lastEat = !H ? 'no hunter' : R.on ? 'roasting' : E ? 'eating' : 'empty'; return false; }
    if (!Number.isInteger(i)) i = s.pouch.findIndex((_, k) => !eatWhy286(s, k));
    if (i < 0) {
      if (s.pouch.some((_, k) => !eatWhy286(s, k))) toast('一口目までに傷むおそれがある', 'ほかに食べられるものがない');
      else toast('食べられるものがない', '傷んだ肉は 持ち物 の 携行食 で捨てる');
      return true;
    }
    const why = eatWhy286(s, i); if (why) { toast(why, ''); return true; }
    if (d.riding && d.riding()) { toast('馬の上では食べられない', ''); return true; }
    if (H.state !== 'move' || !H.startEat223(T.eat.dur)) { lastEat = 'state ' + H.state; d.log?.('cook286 eat refused: ' + lastEat); return false; }
    E = { id: s.pouch[i].id, born: s.pouch[i].born, t: 0, bit: false }; lastEat = 'ok';
    return true;
  }
  function eatStep(dt, H) {
    if (!E) return;
    E.t += dt;
    const on = H && H.state === 'eat223';
    const hand = on && biteMeat && biteStick && H.p && (H.p.HandL || H.p.HandR);
    bite.visible = !!hand && !E.bit;
    if (bite.visible) {
      hand.getWorldPosition(bite.position); bite.position.y -= 0.05;
      bite.rotation.set(0, H.facing, Math.PI / 2 - 0.3); const q = BITE[E.id] || BITE.aburi286; paint(biteMeat, q[0], q[1]);
    }
    if (!E.bit && (!on || E.t >= T.eat.biteT)) {
      E.bit = true;
      const s = S(), i = s.pouch.findIndex((p) => p.id === E.id && p.born === E.born), r = on && i >= 0 ? eat286(s, i) : null;
      if (r) {
        const before = H.hp; H.hp = Math.min(H.maxHp, fin(H.hp) + r.heal);
        SFX286.eat();
        if (H.hp - before >= 0.5) d.addFloat?.('+' + Math.round(H.hp - before), V.copy(H.pos).setY(H.pos.y + 2.0), 'heal');
        const D = DISH286[r.id];
        let sub = r.fx ? `${D.fx.note}（${mmss(r.fx.t)}）` : '体力が少し戻った';
        if (r.fx && r.fresh === 'dim') sub += '　古くて効き目は半分';
        if (r.replaced && r.replaced !== r.id) sub += `　${DISH286[r.replaced].name}の効き目は消えた`;
        toast(`${D.name}を食べた`, sub);
        d.log?.(`cook286 ate ${r.id} heal ${r.heal} fx ${r.fx ? r.fx.kind + ' ' + r.fx.t : '-'} replaced ${r.replaced || '-'}`);
        d.save?.('cook286 eat'); hud(true);
      } else if (i >= 0 && dishFresh286(s, s.pouch[i]) === 'spoiled') {
        lastFresh = s.pouch.map(q => dishFresh286(s, q)[0]).join('');
        SFX286.spoil();
        const next = s.pouch[huntIndex(s)];
        const expiry = E.born + DISH286[E.id].life;
        const batch = s.pouch.filter(p => p.born + DISH286[p.id].life === expiry);
        const names = batch.length === 1 ? DISH286[E.id].name
          : batch.length === 2 && batch[0].id !== batch[1].id
            ? batch.map(p => DISH286[p.id].short).join('と')
            : `携行食${batch.length}つ`;
        toast(`${names}が傷んだ`, next
          ? `もう一度 Enter で${DISH286[next.id].name}を食べる`
          : 'I → 携行食 で傷んだ肉を捨てる');
      } else if (!on) toast('食べそこねた', '');
    }
    if (E.bit && !on) { E = null; bite.visible = false; }
  }
  const seen = new WeakSet();
  function sunaDrops() {
    let first = null;
    for (const it of G.loot) {
      if (seen.has(it)) continue;
      seen.add(it);
      if (!it.landed && !first && (it.id === 'sunaScale283' || it.id === 'sunaFang283')) first = it;
    }
    if (!first || !d.makeLoot) return;
    for (let i = 0; i < T.drop.suna; i++) {
      const a = Math.random() * Math.PI * 2, to = first.to.clone(); to.x += Math.cos(a) * 1.1; to.z += Math.sin(a) * 1.1;
      if (d.lootSpot) d.lootSpot(to);
      const it = d.makeLoot('sunaMeat286', first.from.clone(), to, -0.3 - i * 0.12);
      if (it) seen.add(it);
    }
    d.log?.('cook286 砂潜りの肉 dropped');
    d.save?.('cook286 drop');
  }
  let els = null;
  if (typeof document !== 'undefined' && d.$ && d.$('hud')) {
    const css = document.createElement('style');
    css.textContent = `
#toast218:has(> b.cook286note){width:max-content;max-width:calc(100vw - 32px);box-sizing:border-box;white-space:normal;line-break:strict;padding:8px 16px 9px;border-radius:4px;background:rgba(24,18,12,.84);box-shadow:0 2px 8px #0004;color:#fff2d9}
#toast218 b.cook286note + small{color:#f5e5cb;line-height:1.55}
body:not(.touch) #help:not(.hide) ~ #toast218:has(> b.cook286note){bottom:min(var(--cook286-clear,270px),calc(100vh - 100px))}
#cook286p{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);white-space:nowrap;font-size:13px;letter-spacing:.18em;color:#f0e6d2;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.8);pointer-events:none;display:none}
#cook286p kbd{background:rgba(10,8,6,.25);border:1px solid rgba(232,220,196,.38);color:#efe5d0;border-radius:2px;padding:0 4px;font:inherit;letter-spacing:0;margin-right:.3em}
body.touch #cook286p button{pointer-events:auto;touch-action:manipulation;background:rgba(34,24,16,.92);color:#fff0ce;border:1px solid #d6b582;border-radius:6px;font:inherit;white-space:normal;max-width:44vw;min-height:44px;padding:5px 10px}
#cook286c{position:absolute;left:22px;top:92px;display:none;align-items:center;gap:8px;font-size:12px;letter-spacing:.08em;color:#efe6d4;text-shadow:0 1px 2px #000;pointer-events:none}
#cook286c .p286{display:flex;gap:3px}
#cook286c .p286 i{width:13px;height:13px;border:1px solid rgba(232,220,196,.45);border-radius:2px;background:rgba(10,8,6,.35);box-sizing:border-box}
#cook286c .p286 i.on{background:#b07a3c;border-color:#e8d2a0}
#cook286c .p286 i.dim{background:#6e5a36;border-color:#a89a70}
#cook286c .p286 i.bad{background:#4a4a2e;border-color:#7a7a52}
#cook286c .p286 i.smoke{background:#7a3a24}
#cook286c .fx286,#cook286c .dry286{padding:1px 7px;border-radius:3px;background:rgba(14,12,9,.8);border:1px solid rgba(232,200,144,.4);display:none}
#cook286c .dry286{background:rgba(100,36,8,.92);border-color:#f0a060;color:#ffe6c8;animation:dry286 1.6s ease-in-out infinite}
@keyframes dry286{50%{box-shadow:0 0 12px rgba(255,150,70,.85)}}
#cook286v{position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;transition:opacity 1.5s;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 40%,rgba(120,52,10,.3) 76%,rgba(92,34,6,.52) 100%)}
#cook286v.on{opacity:1}
body.dry286 #st{filter:sepia(.7) saturate(1.5) hue-rotate(-18deg)}
.ring286{width:58px;height:58px;float:right;margin:-4px 0 4px 10px}
.ring286 circle{fill:none;stroke-width:5}
`;
    document.head.appendChild(css);
    const help = d.$('help'), note = d.$('toast218');
    if (help && note && typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        note.style.setProperty('--cook286-clear', Math.max(226, help.offsetHeight + 30) + 'px');
      }).observe(help);
    }
    const p = document.createElement('div'); p.id = 'cook286p';
    p.onclick = e => {
      const H = H0();
      if (e.target.closest('button') && touchUI() && H && !R.on && rackNear(H)
          && promptNow(H) === els.rackAction && els.rackAction) {
        key();
        hud(true);
      }
    };
    const c = document.createElement('div'); c.id = 'cook286c'; c.innerHTML = '<span class="p286"></span><span class="fx286"></span><span class="dry286">渇き　息の戻りが遅い</span>';
    const v = document.createElement('div'); v.id = 'cook286v';
    d.$('hud').appendChild(p); d.$('hud').appendChild(c); document.body.appendChild(v);
    els = { p, c, v, pips: c.querySelector('.p286'), fx: c.querySelector('.fx286'), dry: c.querySelector('.dry286'), lastP: '', lastPips: '', lastFx: '' };
  }
  const NAME = { boarMeat286: '猪肉', sunaMeat286: '砂潜りの肉', shioMeat335: '大潮招きの身', fish: '魚' };
  function promptNow(H) {
    if (!H || (d.quiet && d.quiet())) return '';
    if (R.on) return '<kbd>G</kbd> 火から下ろす';
    if (E || H.state !== 'move' || (d.riding && d.riding())) return '';
    const s = S();
    if (rackNear(H)) {
      const hint = rackHint(s);
      if (hint) return hint;
      if (fin(G.inv.boarMeat286) > 0 && s.rack.length < T.rack.max) {
        const cut = rackFresh(s) === 'dim' ? '古い猪肉' : '新しい猪肉';
        if (s.clock < rackCheckUntil) return `<kbd>G</kbd> 次の${cut}を確認`;
        return `<kbd>G</kbd> ${cut}を竿に掛けて燻す（${s.rack.length}/${T.rack.max}）`;
      }
      if (s.rack.length) return `燻している　${rackWait(s)}`;
      return '';
    }
    const f = fireNear(H); if (!f) return '';
    const o = options(), id = pick();
    if (!id || (id === 'fish' && o.length < 2)) return '';
    const sw = o.length > 1 ? '　<kbd>X</kbd> 替える' : '';
    if (id === 'fish') return `<kbd>G</kbd> 魚を焼く${sw}`;
    const age = rawFresh286(s, id) === 'dim' ? '古い' : '新しい';
    return `<kbd>G</kbd> ${age}${NAME[id]}を焼く（${fin(G.inv[id])}）${sw}`;
  }
  let hudT = 0, dryOn = false;
  let shT = 0, wetT = 0, shadeNow = false, wetNow = false;
  function hud(force) {
    if (!els) return;
    const H = H0(), s = S();
    const prompt = promptNow(H);
    els.rackAction = touchUI() && prompt.includes('<kbd>G</kbd>') && !R.on && rackNear(H) ? prompt : '';
    const p = els.rackAction
      ? '<button type="button">' + prompt.replace('<kbd>G</kbd> ', '') + '</button>' : TOUCH363.on && touchUI() ? prompt363(prompt) : prompt;
    if (p !== els.lastP) { els.lastP = p; els.p.innerHTML = p; els.p.style.display = p ? 'block' : 'none'; }
    if (!force && hudT > 0) return;
    hudT = 0.25;
    const kind = fxKind286(s);
    const pips = s.pouch.map((q) => { const f = dishFresh286(s, q); return f === 'spoiled' ? 'bad' : f === 'dim' ? 'dim' : q.id === 'ibushi286' ? 'on smoke' : 'on'; });
    const any = s.pouch.length || kind || dryOn || RAW286.some((id) => fin(G.inv[id]) > 0) || s.rack.length;
    els.c.style.display = any && !(d.quiet && d.quiet()) ? 'flex' : 'none';
    const ps = pips.join(',');
    if (ps !== els.lastPips) { els.lastPips = ps; let h = ''; for (let i = 0; i < T.pouch; i++) h += `<i class="${pips[i] || ''}"></i>`; els.pips.innerHTML = h; }
    const fx = kind ? `${FX286_LABEL[kind]} ${mmss(s.fx.t)}` : '';
    if (fx !== els.lastFx) { els.lastFx = fx; els.fx.textContent = fx; els.fx.style.display = fx ? 'inline-block' : 'none'; }
    els.dry.style.display = dryOn ? 'inline-block' : 'none';
    els.v.classList.toggle('on', dryOn);
    document.body.classList.toggle('dry286', dryOn);
  }
  let lastPouchClock = 0;
  let prevSt = NaN, syncT = 0, rackT = 0, lastFresh = '', lastReady = 0;
  const readyCount = s => s.rack.reduce((m, _, i) => m + (rackReady286(s, i) ? 1 : 0), 0);
  function update(dt) {
    if (!(dt > 0)) return;
    const H = H0(), s = S();
    if (!H) return;
    LIVE286.s = s;
    const fxBefore = fxKind286(s);
    clockStep286(s, dt);
    if (fxBefore && !fxKind286(s)) { SFX286.fade(); toast(`${FX286_LABEL[fxBefore]}の効き目が切れた`, ''); hud(true); }
    syncT -= dt;
    if (syncT <= 0 || RAW286.some(id => s.clock - s.raw[id][0] >= T.life.raw)) {
      syncT = 0.5;
      if (rackFresh(s) === 'spoiled' && rackNear(H) && s.rack.length < T.rack.max && !s.rack.some((_, i) => rackReady286(s, i))) {
        rackCheckUntil = s.clock + 1;
      }
      const sp = syncRaw286(s, G.inv);
      const lostSpit = R.on && s.raw[R.id][0] !== R.born;
      if (lostSpit) takeOff('spoiled');
      if (sp > 0) {
        SFX286.spoil();
        if (lostSpit) toast(`串の${NAME[R.id]}が傷んだ` + (sp > 1 ? `（計${sp}切れ）` : ''), roastRetry());
        else toast('肉が傷んだ', `生肉 ${sp} 切れが食べられなくなった`);
        d.save?.('cook286 spoil');
      }
      const fr = s.pouch.map((q) => dishFresh286(s, q)[0]).join('');
      const pendingSpoil = E && !E.bit && s.pouch.some((p, i) => fr[i] === 's' && p.id === E.id && p.born === E.born);
      if (fr !== lastFresh && !pendingSpoil) {
        const same = lastFresh && fr.length === lastFresh.length, cnt = (t, ch) => t.split(ch).length - 1;
        if (same && cnt(fr, 's') > cnt(lastFresh, 's')) {
          const first = s.pouch.findIndex(p => dishFresh286({ clock: lastPouchClock }, p) !== 'spoiled');
          const next = fr[first] === 's' && !E && s.pouch[huntIndex(s)];
          SFX286.spoil();
          toast('携行食が傷んだ', next ? `Enter で${DISH286[next.id].name}を食べる` : '持ち物 の 携行食 で捨てる');
        }
        else if (same && cnt(fr, 'd') > cnt(lastFresh, 'd')) { SFX286.stale(); toast('携行食が古くなってきた', '効き目は半分になる。早めに食べる'); }
        lastFresh = fr;
      }
      lastPouchClock = s.clock;
      const rdy = readyCount(s);
      if (rdy > lastReady) {
        const take = Math.min(rdy, T.pouch - s.pouch.length);
        const hint = take > 0 ? `拠点の燻し竿で G（${take}切れ持てる）` : '拠点の燻し竿に保管。先に携行袋を空ける';
        SFX286.ready();
        toast('燻し上がった', `燻し干し肉${rdy}切れ。${hint}`);
      }
      lastReady = rdy;
      sunaDrops();
    }
    roastStep(dt, H);
    eatStep(dt, H);
    const riding = !!(d.riding && d.riding());
    const sand = WIDE281.on && H.pos.x > WIDE281.seam && outerDry297(H.pos.x, H.pos.z);
    shT -= dt; wetT = Math.max(0, wetT - dt);
    if (shT <= 0) { shT = SPRING302.shade.every; shadeNow = sand && !!d.shade && d.shade(H.pos); wetNow = sand && !!d.wet && d.wet(H.pos); }
    s.heat = heatStep286(s.heat, dt, { sand, day: !(d.night && d.night()), mounted: riding, rest: sand && restNear(H), cool: fxKind286(s) === 'cool' || wetT > 0 || wetNow, shade: shadeNow, pace: d.pace ? d.pace() : 1 });
    const dry = thirsty286(s.heat, dryOn) && !riding;
    if (dry && !dryOn) { SFX286.thirst(); toast('喉が渇いてきた', SPRING302.on ? '砂の上では息の戻りが遅い。日陰に入る、泉の水を飲む、休み処で休む、馬に乗る' : '砂の上では息の戻りが遅い。休み処か森へ、馬に乗る、白焼きを食べる'); d.log?.('cook286 渇き on'); }
    if (!dry && dryOn && H.state !== 'dead') { SFX286.cool(); if (!riding && fxKind286(s) !== 'cool') toast('渇きが引いた', shadeNow ? '日陰にいれば渇かない' : ''); }
    if (dry !== dryOn) { dryOn = dry; hud(true); }
    const roast = fxKind286(s) === 'st';
    if (roast && H.stDelay > T.st.delay) H.stDelay = T.st.delay;
    if ((roast || dry) && Number.isFinite(prevSt)) {
      const gain = H.st - prevSt;
      if (gain > 0 && gain <= 90 * dt && H.st < H.maxSt) H.st = clamp(H.st + stExtra286(gain, dt, { roast, thirsty: dry }), 0, H.maxSt);
    }
    prevSt = H.st;
    rackT -= dt;
    if (rackT <= 0) { rackT = 1; if (!rack.ok) findRack(); drawRack(); }
    hudT -= dt;
    hud(false);
  }
  const ring = (k, state) => { const c = 2 * Math.PI * 22, col = state === 'spoiled' ? '#7a7a52' : state === 'dim' ? '#c8a050' : '#9ac27a'; return `<svg class="ring286" viewBox="0 0 58 58"><circle cx="29" cy="29" r="22" stroke="rgba(232,220,196,.18)"/><circle cx="29" cy="29" r="22" stroke="${col}" stroke-dasharray="${(c * (1 - k)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 29 29)" stroke-linecap="round"/></svg>`; };
  const FRESH_WORD = { fresh: '新しい', dim: '古くなってきた', spoiled: '傷んでいる（食べられない）' };
  function lifeNote(life, age, dimSoon = false) {
    if (life === Infinity) return '';
    const half = dimSoon ? `効果時間が半分になるまで ${mmss(life * T.dim - age)}　` : '';
    return `<div class="fnote">プレイ時間で　${half}傷むまで ${mmss(life - age)}</div>`;
  }
  function riskyBite(s, p) {
    return s.clock + T.eat.biteT + 0.05 >= p.born + DISH286[p.id].life;
  }
  function rowsNow() {
    const s = S(), out = [];
    syncRaw286(s, G.inv);
    for (let i = 0; i < T.pouch; i++) out.push(s.pouch[i] ? { kind: 'dish', i } : { kind: 'empty', i });
    for (const id of RAW286) if (fin(G.inv[id]) > 0) out.push({ kind: 'raw', id });
    if (fin(G.inv.spoiled286) > 0) out.push({ kind: 'bad' });
    out.push({ kind: 'rack' });
    return out;
  }
  let selI = 0;
  const tab = {
    id: 'k286', label: '携行食',
    keys: 'W/S 選ぶ　Enter 食べる　←→ 切り替え　I／Esc 閉じる',
    count: () => rowsNow().length,
    onOpen() {},
    render(i0, listEl, detEl) {
      const changed = i0 !== selI;
      selI = i0;
      const s = S(), rows = rowsNow(), r = rows[Math.min(i0, rows.length - 1)];
      const first = huntIndex(s);
      listEl.innerHTML = rows.map((q, i) => {
        let nm = '', tag = '', cls = '', nextCut = '';
        if (q.kind === 'dish') { const p = s.pouch[q.i], f = dishFresh286(s, p); nm = f === 'spoiled' ? '傷んだ肉' : DISH286[p.id].name; tag = f === 'spoiled' ? '傷' : f === 'dim' ? '古' : '袋'; cls = f === 'fresh' ? 'eq' : ''; }
        else if (q.kind === 'empty') { nm = '（空き）'; tag = `袋 ${q.i + 1}`; }
        else if (q.kind === 'raw') { nm = NAME[q.id]; tag = '×' + fin(G.inv[q.id]); }
        else if (q.kind === 'bad') { nm = '傷んだ肉'; tag = '×' + fin(G.inv.spoiled286); }
        else {
          nm = '燻し竿（拠点）';
          tag = `${s.rack.length}/${T.rack.max}`;
          const pending = s.rack.map((_, j) => rackLeft286(s, j)).filter(t => t > 0);
          const ready = s.rack.length - pending.length;
          if (ready) {
            const take = Math.min(ready, T.pouch - s.pouch.length);
            tag += ` 完成${ready} ` + (take ? `持てる${take}` : '袋満杯');
            cls = take ? 'ready' : 'eq';
          }
          if (pending.length) {
            const left = mmss(Math.min(...pending));
            if (ready) nextCut = `<span class="tag eq"> 次まで${left}</span>`;
            else tag += ' あと' + left;
          }
        }
        if (i === first) nm = '次に食べる　' + nm;
        return `<button class="frow${i === i0 ? ' sel' : ''}" data-i="${i}" role="option" aria-selected="${i === i0}"><span class="nm">${esc(nm)}</span><span class="tag ${cls}">${esc(tag)}</span>${nextCut}</button>`;
      }).join('');
      const kind = fxKind286(s);
      const now = kind ? `<div class="fnote">いま効いている：${esc(DISH286[s.fx.id].name)}（${esc(DISH286[s.fx.id].fx.note)}）あと ${mmss(s.fx.t)}</div>` : '';
      let h = '';
      if (!r) h = '';
      else if (r.kind === 'dish') {
        const p = s.pouch[r.i], D = DISH286[p.id], f = dishFresh286(s, p), k = dishK286(s, p), t = fxTime286(p.id, f);
        const risky = riskyBite(s, p);
        const H = H0();
        let preview = risky ? '<div class="fnote">一口目までに傷むおそれがある</div>' : '';
        if (!risky && f !== 'spoiled' && H && H.state !== 'dead' && Number.isFinite(H.hp) && Number.isFinite(H.maxHp) && H.maxHp > 0) {
          const before = Math.floor(H.hp), after = Math.floor(Math.min(H.maxHp, H.hp + D.heal));
          preview = `<div class="fnote">今食べると　体力 ${before} → ${after}（+${after - before}）</div>`;
        }
        const priority = risky ? '' : r.i === first ? '<div class="fnote">狩り中に <kbd>Enter</kbd> で食べる</div>'
          : f === 'spoiled' ? '' : `<div class="facts"><button class="act ghost" data-c286="first" data-i="${r.i}">次に食べる</button></div>`;
        const status = D.life === Infinity ? '傷まない' : FRESH_WORD[f] + (D.fx && f === 'dim' ? '（効果時間は半分）' : '');
        h = `<div class="ihead">${ring(k, f)}<h3>${esc(f === 'spoiled' ? '傷んだ肉' : D.name)}</h3><div class="ist">${esc(status)}</div></div>`;
        if (f !== 'spoiled') {
          h += lifeNote(D.life, Math.max(0, s.clock - p.born), D.fx && f === 'fresh')
            + preview
            + `<div class="fsec"><small>どんな食べ物か</small><div class="fnote">${esc(D.desc)}</div></div>`
            + `<div class="fsec"><small>効き目</small><div class="fnote">体力 +${D.heal}${D.fx ? `　${esc(D.fx.note)}（${mmss(t)}）` : ''}${D.fx ? '<br>効き目は一度に一つ。次に食べたものに置き換わる。' : ''}</div></div>`;
        }
        h += `<div class="facts"><button class="act" data-c286="eat" data-i="${r.i}"${risky || f === 'spoiled' ? ' disabled' : ''}>食べる</button> <button class="act ghost" data-c286="drop" data-i="${r.i}">捨てる</button></div>` + now;
        if (f === 'spoiled') {
          const n = spoiledSlots(s).length;
          if (n > 1) h += `<div class="facts"><button class="act ghost" data-c286="clearspoiled" data-i="${r.i}">傷んだ携行食を${n}つ捨てる</button></div>`;
        }
        h += priority;
      } else if (r.kind === 'empty') {
        h = `<div class="ihead"><h3>携行袋</h3><div class="ist">${s.pouch.length}/${T.pouch}</div></div>`
          + '<div class="fsec"><small>携行食</small><div class="fnote">焼いた肉や燻した肉を三つまで持ち歩ける。狩りの途中、<kbd>Enter</kbd> で食べる。効き目は一度に一つ。</div></div>'
          + '<div class="fsec"><small>焼く</small><div class="fnote">焚き火のそばで <kbd>G</kbd>。肉の色が赤から茶に変わり、脂がはぜたら下ろす。煙が黒くなったら遅い。</div></div>' + now;
      } else if (r.kind === 'raw') {
        const cuts = s.raw[r.id];
        let stock = '';
        if (cuts.length > 1) {
          const old = cuts.filter(born => fresh286(T.life.raw, s.clock - born) === 'dim').length;
          const next = mmss(T.life.raw - Math.max(0, s.clock - cuts[1]));
          stock = `<div class="fnote">古い ${old}切れ　新しい ${cuts.length - old}切れ<br>2切れ目が傷むまで ${next}</div>`;
        }
        const age = Math.max(0, s.clock - fin(s.raw[r.id][0], s.clock));
        const f = fresh286(T.life.raw, age), k = freshK286(T.life.raw, age);
        const dish = r.id === 'boarMeat286' ? '炙り肉（息がすぐ戻る）。拠点の燻し竿に掛ければ 燻し干し肉（匂いが届きにくい）' : r.id === 'shioMeat335' ? `${DISH286.hamayaki335.name}（${DISH286.hamayaki335.fx.note}）。浜の焚き火でも焼ける` : '砂潜りの白焼き（砂の上でも渇かない）'; 
        h = `<div class="ihead">${ring(k, f)}<h3>${esc(NAME[r.id])}</h3><div class="ist">所持 ${fin(G.inv[r.id])}　いちばん古い一切れ：${esc(FRESH_WORD[f])}</div></div>`
          + lifeNote(T.life.raw, age)
          + stock
          + `<div class="fsec"><small>焼くと</small><div class="fnote">${esc(dish)}</div></div>`
          + '<div class="fsec"><small>生のままでは</small><div class="fnote">食べられない。遊んだ時間で傷んでいく（古いものから使う）。</div></div>'
          + `<div class="facts"><button class="act ghost" data-c286="sel" data-id="${r.id}"${pick() === r.id ? ' disabled' : ''}>次に火にかける肉にする</button></div>`;
      } else if (r.kind === 'bad') {
        h = `<div class="ihead"><h3>傷んだ肉</h3><div class="ist">所持 ${fin(G.inv.spoiled286)}</div></div>`
          + '<div class="fsec"><small>もう食べられない</small><div class="fnote">焼いても燻しても戻らない。</div></div>'
          + '<div class="facts"><button class="act ghost" data-c286="dropbad">すべて捨てる</button></div>';
      } else {
        const lines = s.rack.map((_, i) => (rackReady286(s, i) ? '燻し上がった' : `あと ${mmss(rackLeft286(s, i))}`));
        const hint = rackHint(s);
        h = `<div class="ihead"><h3>燻し竿</h3><div class="ist">拠点の西、差し掛け小屋と鍛冶場のあいだ</div></div>`
          + (hint ? `<div class="facts">${hint}</div>` : '');
        if (s.pouch.length >= T.pouch && s.rack.some((_, i) => rackReady286(s, i))) {
          const spoiled = s.pouch.filter(p => dishFresh286(s, p) === 'spoiled').length;
          const tip = spoiled ? `傷んだ携行食が${spoiled}つ。一覧の「傷」の品を選んで「捨てる」。`
            : '携行食を1つ食べると、燻し干し肉を受け取れる。';
          h += `<div class="fnote">${tip}</div>`;
        }
        h += `<div class="fsec"><small>掛けてある肉</small><div class="fnote">${lines.length ? lines.map((l, i) => `${i + 1}. ${l}`).join('<br>') : '何も掛かっていない'}</div></div>`
          + '<div class="fsec"><small>燻す</small><div class="fnote">竿のそばで <kbd>G</kbd>。猪肉を四切れまで掛けられる。遊んだ時間で 5 分かけて燻し上がり、傷まない 燻し干し肉 になる。</div></div>';
      }
      detEl.innerHTML = touchUI() ? h
        .replace('<kbd>Enter</kbd> で食べる', '「携行食」で「食べる」をタップ')
        .replace('竿のそばで <kbd>G</kbd>', '竿のそばで「掛けて燻す」か「取る」の表示をタップ')
        .replace('焚き火のそばで <kbd>G</kbd>', '焚き火のそばでキーボードの G') : h;
      if (changed) detEl.scrollTop = 0;
      const sel = listEl.querySelector('.sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    },
    onKey(code) {
      if (code !== 'Enter' && code !== 'NumpadEnter') return false;
      const r = rowsNow()[selI];
      if (r && r.kind === 'dish') act('eat', r.i);
      return true;
    },
  };
  function spoiledSlots(s) {
    return s.pouch.flatMap((p, i) => dishFresh286(s, p) === 'spoiled' ? [i] : []);
  }
  function act(what, i, id) {
    const s = S();
    if (what === 'eat') { if (eatWhy286(s, i) || riskyBite(s, s.pouch[i])) return; d.closeInv?.(); eat(i); }
    else if (what === 'first') {
      if (eatWhy286(s, i) || i <= 0) return;
      const [dish] = s.pouch.splice(i, 1);
      s.pouch.unshift(dish);
      d.save?.('cook286 first'); hud(true);
      d.$?.('inv218List')?.querySelector('[data-i="0"]')?.click();
    }
    else if (what === 'drop') { const p = discard286(s, i); if (p) { toast('捨てた', ''); d.save?.('cook286 discard'); hud(true); d.redrawInv?.(); } }
    else if (what === 'clearspoiled') {
      const slots = spoiledSlots(s);
      if (slots.length < 2 || !slots.includes(i)) return;
      for (const slot of slots.reverse()) discard286(s, slot);
      toast(`傷んだ携行食を${slots.length}つ捨てた`, '');
      d.save?.('cook286 discard'); hud(true); d.redrawInv?.();
    }
    else if (what === 'dropbad') { G.inv.spoiled286 = 0; toast('傷んだ肉を捨てた', ''); d.save?.('cook286 discard'); d.redrawInv?.(); }
    else if (what === 'sel') { if (RAW286.includes(id)) { s.sel = id; d.redrawInv?.(); } }
  }
  if (typeof document !== 'undefined') {
    const de = d.$ && d.$('inv218Detail'), le = d.$ && d.$('inv218List');
    if (de) de.addEventListener('click', (e) => {
      const b = e.target.closest('[data-c286]');
      if (!b || b.disabled) return;
      act(b.dataset.c286, +b.dataset.i, b.dataset.id);
      if (b.dataset.c286 !== 'eat' && !d.redrawInv) { const l = le || document.getElementById('inv218List'); if (l) tab.render(selI, l, de); }
    });
  }
  function load() {
    rackCheckUntil = 0;
    R.on = false; E = null; spit.visible = false; if (flame) flame.visible = false; bite.visible = false;
    const s = S(); LIVE286.s = s; prevSt = NaN; dryOn = false; lastReady = readyCount(s);
    lastFresh = s.pouch.map(q => dishFresh286(s, q)[0]).join('');
    lastPouchClock = s.clock;
    syncT = 0;
    syncRaw286(s, G.inv);
    for (const it of G.loot) seen.add(it);
    if (!rack.ok) findRack();
    drawRack(); hud(true);
  }
  load();
  const api = {
    T, tabs: [tab], SFX286,
    update, load, key, cycle, eat, eatHunt, takeOff,
    get busy() { return R.on || !!E; },
    get owns() { return !!(els && els.lastP); },
    get state() { return S(); },
    drink(sec) { const s = S(), was = dryOn; s.heat = 0; wetT = Math.max(wetT, fin(sec)); dryOn = false; hud(true); return was; },
    get shade() { return shadeNow; },
    get restSpitVisible() { return R.on && R.kind === 'rest' && spit.visible; },
    skip(sec, { fx = false } = {}) { const s = S(); const n = Math.max(0, fin(sec)); s.clock += n; if (fx && s.fx) { s.fx.t -= n; if (!(s.fx.t > 0)) s.fx = null; } syncT = 0; rackT = 0; update(1e-6); hud(true); return +s.clock.toFixed(1); },
    give(id, n = 1) { const s = S(); if (id in COOK286_ITEMS) { G.inv[id] = fin(G.inv[id]) + n; syncRaw286(s, G.inv); } else if (id in DISH286) for (let i = 0; i < n; i++) pouchAdd286(s, id); hud(true); return { inv: RAW286.map((k) => fin(G.inv[k])), pouch: s.pouch.map((p) => p.id) }; },
    spitScreen() { if (!R.on) return null; meatAt(V).project(d.camera); const c = d.camera, el = document.querySelector('canvas'); const w = el ? el.clientWidth : innerWidth, h = el ? el.clientHeight : innerHeight; return { x: (V.x * 0.5 + 0.5) * w, y: (-V.y * 0.5 + 0.5) * h, w, h, behind: V.z > 1 }; },
    info() {
      const s = S(), H = H0();
      return { on: true, props: { meat: !!spitMeat, stick: !!spitStick, rack: strips.filter(Boolean).length }, roasting: R.on ? { id: R.id, t: +R.t.toFixed(2), stage: stage286(R.t), k: +fin(R.k).toFixed(3), drawn: spit.visible, kind: R.kind, at: [+R.x.toFixed(2), +R.z.toFixed(2)] } : null,
        eating: E ? { ...E } : null, lastEat, fire: H ? fireNear(H) : null, rackNear: H ? rackNear(H) : false, rack: { ...rack, hung: s.rack.map((_, i) => +rackLeft286(s, i).toFixed(1)) },
        pouch: s.pouch.map((p) => ({ id: p.id, fresh: dishFresh286(s, p), k: +dishK286(s, p).toFixed(3) })), raw: Object.fromEntries(RAW286.map((id) => [id, fin(G.inv[id])])), spoiled: fin(G.inv.spoiled286),
        fx: s.fx ? { id: s.fx.id, kind: fxKind286(s), t: +s.fx.t.toFixed(1) } : null, heat: +s.heat.toFixed(1), thirsty: dryOn, clock: +s.clock.toFixed(1), pick: pick(), options: options(),
        prompt: els ? els.lastP : '', chips: els ? { shown: els.c.style.display !== 'none', pips: els.lastPips, fx: els.lastFx, dry: els.dry.style.display !== 'none' } : null, sfx: { ...SFX286.n } };
    },
  };
  if (typeof window !== 'undefined') window.__cook286 = api;
  console.info('[cook286] ready: stand-in props (Hide ' + (spitMeat ? 'yes' : 'no') + ', fish223 stick ' + (spitStick ? 'yes' : 'no') + ')');
  return api;
}
export function cookTab286(get) {
  if (!COOK286.on) return [];
  const t = () => { const c = get(); return c && c.tabs ? c.tabs[0] : null; };
  return [{
    id: 'k286', label: '携行食', keys: 'W/S 選ぶ　Enter 食べる　←→ 切り替え　I／Esc 閉じる',
    count: () => (t() ? t().count() : 1),
    onOpen() { if (t() && t().onOpen) t().onOpen(); },
    render(i0, listEl, detEl, root) { if (t()) t().render(i0, listEl, detEl, root); else { listEl.innerHTML = ''; detEl.innerHTML = ''; } },
    onKey(code, e) { return t() && t().onKey ? t().onKey(code, e) : false; },
  }];
}
