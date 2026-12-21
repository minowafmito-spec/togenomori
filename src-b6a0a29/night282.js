import * as THREE from 'three';
import { graph282 } from './audio.js';
import { SENSE282 } from './critters.js';
import { SLASH, IMPACT, impactStop } from './fx.js';
import { hitstopFor } from './rules.js';
import { senseDist279 } from './night279-data.js';
import {
  NIGHT282, earGain282, earCut282, earPan282, stepPeak282, rumble282, chorusDip282, noise282, hearR282, listen282,
  eyeScale282, moonFar282, sheenFar282, stop282, staggers282, critterSense282,
} from './night282-data.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const rnd = (a, b) => a + Math.random() * (b - a);
export function makeNight282(c) {
  if (!NIGHT282.on) return null;
  const C = NIGHT282, { d, hunter, beast, Bz, BB, L, st, ground, X } = c;
  const sfx = d.sfx;
  const Y = { q: { cues: 0, steps: 0, sniffs: 0, huffs: 0, rumbleK: 0, chorus: 1, noise: 0, hear: 0, alerts: 0, heard: 0, staggers: 0, dodges: 0, pitch: 0, drop: 0, eyeScale: 1, peak: 0, peakAt: '' } };
  const log = []; Y.log = log;
  let t = 0;
  const now = () => t;
  let A = null;
  const graph = () => { if (!A) A = graph282(); return A && A.ctx.state === 'running' ? A : null; };
  const VOICE345 = { sniff: 1, huff: 1 };
  function bus(x, z, name, k = 1, life = 3, lane = '') {
    const G = graph(); if (!G) return null;
    const Ls = G.listener, P = earPan282(Ls.x, Ls.z, Ls.yaw, x, z);
    let g = earGain282(P.d);
    if (!(g > 0.003)) { push(name, P.d, 0, P.pan, 0, k); return null; }
    let cut = earCut282(P.d);
    if (P.front < 0) cut = Math.min(cut, C.ear.behind * Math.pow(12000 / C.ear.behind, 1 + P.front));
    const th = (P.pan + 1) * Math.PI / 4; g *= 1 / Math.max(Math.cos(th), Math.sin(th));
    const ctx = G.ctx, gn = ctx.createGain(), lp = ctx.createBiquadFilter(), pn = ctx.createStereoPanner();
    gn.gain.value = g; lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = cut; pn.pan.value = P.pan;
    gn.connect(lp).connect(pn).connect(lane === 'voice' || VOICE345[name] ? G.voice : G.sfx);
    setTimeout(() => { try { gn.disconnect(); lp.disconnect(); pn.disconnect(); } catch (e) {   } }, life * 1000);
    push(name, P.d, g, P.pan, cut, k);
    return gn;
  }
  function push(n, dd, g, pan, cut, k) {
    Y.q.cues++;
    log.push({ t: +t.toFixed(2), n, d: +dd.toFixed(1), g: +g.toFixed(3), pan: +pan.toFixed(2), cut: Math.round(cut), k: +fin(k).toFixed(2), s: Bz.state });
    if (log.length > 4000) log.splice(0, 500);
  }
  Y.voice = (name, k = 1, x = Bz.x, z = Bz.z) => { const b = bus(x, z, name, k, 3, 'voice'); if (b && sfx.via282) sfx.via282(b, name, k); };
  function nz(dest, at, dur, o) {
    const G = A, ctx = G.ctx, src = ctx.createBufferSource(); src.buffer = G.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, at);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, at + dur);
    const g = ctx.createGain(), pk = Math.max(0.0002, o.p), a = o.a || 0.004;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(pk, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + dur);
    src.connect(f).connect(g).connect(dest);
    src.onended = () => { src.disconnect(); f.disconnect(); g.disconnect(); };
    src.start(at, Math.random() * 1.2); src.stop(at + a + dur + 0.05);
  }
  function tn(dest, at, dur, o) {
    const ctx = A.ctx, os = ctx.createOscillator(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(o.f, at);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, at + dur);
    const g = ctx.createGain(), pk = Math.max(0.0002, o.p), a = o.a || 0.004;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(pk, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + dur);
    os.connect(g).connect(dest); os.onended = () => { os.disconnect(); g.disconnect(); };
    os.start(at); os.stop(at + a + dur + 0.05);
  }
  const SND = {
    step(b, k, ground) {
      const at = A.ctx.currentTime + Math.random() * 0.02;
      if (ground === 'soil') {
        nz(b, at, 0.07, { type: 'lowpass', f: 320, p: 0.9 * k, a: 0.004 });
        nz(b, at + 0.01, 0.05, { f: 1300 + Math.random() * 400, q: 1.6, p: 0.25 * k, a: 0.003 });
        tn(b, at, 0.05, { f: 95, f2: 60, p: 0.5 * k });
      } else {
        const n = 2 + (Math.random() < 0.5 ? 1 : 0);
        for (let i = 0; i < n; i++) nz(b, at + i * (0.012 + Math.random() * 0.02), 0.018 + Math.random() * 0.02, { f: 2600 + Math.random() * 2600, q: 1.4, p: (0.35 + Math.random() * 0.3) * k, a: 0.001 });
        nz(b, at, 0.06, { type: 'lowpass', f: 450, p: 0.45 * k, a: 0.004 });
      }
    },
    sniff(b, k) {
      const at = A.ctx.currentTime, n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) nz(b, at + i * 0.11, 0.05, { f: 2400 + i * 120, f2: 1900, q: 2.5, p: 0.5 * k, a: 0.012 });
      if (Math.random() < 0.35) { nz(b, at + n * 0.11 + 0.05, 0.12, { f: 700, f2: 400, q: 1.2, p: 0.5 * k, a: 0.01 }); tn(b, at + n * 0.11 + 0.05, 0.1, { type: 'sawtooth', f: 120, f2: 90, p: 0.18 * k, a: 0.01 }); }
    },
    huff(b, k) {
      const at = A.ctx.currentTime;
      nz(b, at, 0.22, { f: 950, f2: 600, q: 1.1, p: 0.55 * k, a: 0.04 });
      tn(b, at + 0.02, 0.18, { type: 'sawtooth', f: 105, f2: 82, p: 0.2 * k, a: 0.03 });
    },
    land(b, k) {
      const at = A.ctx.currentTime;
      tn(b, at, 0.14, { f: 85, f2: 45, p: 0.9 * k, a: 0.003 });
      nz(b, at, 0.16, { type: 'lowpass', f: 600, f2: 200, p: 0.8 * k, a: 0.003 });
      for (let i = 0; i < 3; i++) nz(b, at + 0.01 + i * 0.02, 0.03, { f: 3000 + Math.random() * 1500, q: 1.3, p: 0.25 * k, a: 0.001 });
    },
    claws(b, k) {
      const at = A.ctx.currentTime;
      tn(b, at, 0.1, { f: 55, f2: 38, p: 0.9 * k, a: 0.004 });
      nz(b, at + 0.01, 0.07, { f: 800 + Math.random() * 400, q: 1.5, p: 0.35 * k, a: 0.006 });
    },
    crack(b, k) {
      const at = A.ctx.currentTime;
      for (let i = 0; i < 4; i++) nz(b, at + i * 0.05 + Math.random() * 0.03, 0.025, { f: 1800 + Math.random() * 2400, q: 1.5, p: 0.5 * k, a: 0.001 });
      tn(b, at, 0.12, { f: 70, f2: 40, p: 0.6 * k, a: 0.004 });
    },
    fur(b, k) {
      const at = A.ctx.currentTime;
      tn(b, at, 0.09, { f: 140, f2: 70, p: 0.7 * k, a: 0.002 });
      nz(b, at, 0.1, { type: 'lowpass', f: 900, f2: 300, p: 0.6 * k, a: 0.002 });
      nz(b, at + 0.015, 0.14, { f: 3200, f2: 2000, q: 0.9, p: 0.18 * k, a: 0.01 });
    },
    flutter(b, k) { const at = A.ctx.currentTime; nz(b, at, 0.3, { type: 'lowpass', f: 260, f2: 520, p: 0.12 * k, a: 0.06 }); nz(b, at + 0.04, 0.22, { f: 1500, f2: 900, q: 0.8, p: 0.03 * k, a: 0.05 }); },
    past(b, k) { const at = A.ctx.currentTime; nz(b, at, 0.28, { f: 700, f2: 1900, q: 0.9, p: 0.5 * k, a: 0.06 }); },
    his(b, k) {
      const at = A.ctx.currentTime, n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) nz(b, at + i * (0.01 + Math.random() * 0.018), 0.02 + Math.random() * 0.025, { f: 2200 + Math.random() * 3200, q: 1.2, p: (0.4 + Math.random() * 0.4) * k, a: 0.001 });
      nz(b, at, 0.08, { type: 'lowpass', f: 380, p: 0.5 * k, a: 0.004 });
    },
  };
  function play(name, k, x = Bz.x, z = Bz.z) {
    const b = bus(x, z, name, k);
    if (b) SND[name](b, k);
    return !!b;
  }
  Y.play = play;
  function own(name, k) {
    const G = graph(); if (!G) return;
    const ctx = G.ctx, pn = ctx.createStereoPanner(); pn.pan.value = rnd(-0.15, 0.15); pn.connect(G.sfx);
    setTimeout(() => { try { pn.disconnect(); } catch (e) {   } }, 1500);
    push(name, 0, 1, pn.pan.value, 20000, k);
    SND[name](pn, k);
  }
  const R = { on: false, g: null, pn: null, lp: null, src: null, pulseT: 0, k: 0 };
  function rumbleStart() {
    const G = graph(); if (!G || R.on) return;
    const ctx = G.ctx;
    R.src = ctx.createBufferSource(); R.src.buffer = G.bedBuf || G.noiseBuf; R.src.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = C.rumble.lo; hp.Q.value = 0.6;
    R.lp = ctx.createBiquadFilter(); R.lp.type = 'lowpass'; R.lp.frequency.value = C.rumble.hi; R.lp.Q.value = 0.9;
    R.g = ctx.createGain(); R.g.gain.value = 0.0001; R.pn = ctx.createStereoPanner();
    R.src.connect(hp).connect(R.lp).connect(R.g).connect(R.pn).connect(G.sfx);
    R.src.start(); R.nodes = [hp]; R.on = true; R.pulseT = 0;
    push('rumbleStart', Bz.dist, 0, 0, C.rumble.hi, 1);
  }
  function rumbleStop() {
    if (!R.on) return;
    const ctx = A.ctx, tt = ctx.currentTime; R.on = false;
    R.g.gain.setTargetAtTime(0.0001, tt, 0.08);
    const { src, g, pn, lp, nodes } = R;
    setTimeout(() => { try { src.stop(); src.disconnect(); g.disconnect(); pn.disconnect(); lp.disconnect(); for (const n of nodes) n.disconnect(); } catch (e) {   } }, 600);
    push('rumbleStop', Bz.dist, 0, 0, 0, 0);
  }
  const CH = { on: false, g: null, k: 0, want: 0 };
  function chorusStart() {
    const G = graph(); if (!G || CH.on) return;
    const ctx = G.ctx; CH.g = ctx.createGain(); CH.g.gain.value = 0.0001; CH.g.connect(G.ambBus);
    for (const [hz, pulse, pan] of [[C.chorus.hz, C.chorus.pulse, -0.35], [C.chorus.hz * 0.83, C.chorus.pulse * 0.74, 0.4]]) {
      const src = ctx.createBufferSource(); src.buffer = G.bedBuf || G.noiseBuf; src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = C.chorus.q;
      const am = ctx.createGain(); am.gain.value = 0.5;
      const lfo = ctx.createOscillator(); lfo.frequency.value = pulse; const lg = ctx.createGain(); lg.gain.value = 0.5;
      lfo.connect(lg).connect(am.gain);
      const pn = ctx.createStereoPanner(); pn.pan.value = pan;
      src.connect(f).connect(am).connect(pn).connect(CH.g);
      src.start(0, Math.random() * 3); lfo.start();
    }
    CH.on = true;
  }
  const E = { n: 0, alertT: 0, quietT: 0, alerted: false, ear: '' };
  const denX = BB.den[0], denZ = BB.den[1];
  const onSoil = (x, z) => Math.hypot(x - denX, z - denZ) < (c.settR || 8.5);
  Y.noise = () => E.n;
  Y.listen = (dt) => {
    const crouch = d.crouch ? d.crouch() : false;
    const sight = senseDist279(L.kind, 0, crouch);
    const digging = Bz.state === 'roam' && Bz.digT <= 0 && Bz.digT > -BB.dig[0];
    const heard = hearR282(E.n, digging);
    Y.q.hear = +heard.toFixed(1);
    const r = listen282(Bz.dist, sight, heard, E.n, E.alertT, digging);
    if (r === 'alert') {
      if (!E.alerted) { E.alerted = true; Y.q.alerts++; play('sniff', 0.9); d.log?.(`night282 ears up at ${Bz.dist.toFixed(1)} m (noise ${E.n.toFixed(2)})`); }
      E.alertT += dt; E.quietT = 0;
    } else if (E.alerted) {
      E.quietT += dt;
      if (r || E.quietT > C.hear.calmT) { E.alerted = false; E.alertT = 0; }
      else if (E.n <= C.hear.calm) { E.alertT = Math.max(0, E.alertT - dt * 2); return 'alert'; }
    }
    if (r === 'heard') Y.q.heard++;
    E.ear = r;
    return r === 'alert' ? 'alert' : r;
  };
  Y.alerted = () => E.alerted;
  const doc = typeof document !== 'undefined' ? document : null;
  let hudEl = null, hudText = '';
  function hud(show) {
    if (!doc) return;
    if (!hudEl) {
      hudEl = doc.createElement('div'); hudEl.id = 'noise282';
      hudEl.style.cssText = 'position:fixed;right:14px;bottom:122px;padding:2px 8px;background:rgba(8,10,16,.4);border-radius:3px;color:#d9d4c6;font:11px/1.5 sans-serif;z-index:12;display:none;opacity:.8;pointer-events:none;letter-spacing:.05em';
      doc.body.appendChild(hudEl);
    }
    hudEl.style.display = show ? 'block' : 'none';
    if (!show) return;
    const lv = Math.round(E.n * 5);
    let s = '足音 ' + '<span style="color:#e8c070">' + '▮'.repeat(lv) + '</span><span style="opacity:.35">' + '▮'.repeat(5 - lv) + '</span>';
    if (E.alerted && Bz.state === 'roam') s += '　<span style="color:#f0b060">耳を立てた</span>';
    const S = st();
    if (S.use === 'lantern' && !S.lit && L.held) s += '<br><span style="opacity:.75">覆いの提灯：鳥獣に気づかれにくい</span>';
    if (s !== hudText) { hudText = s; hudEl.innerHTML = s; }
  }
  SENSE282.mul = () => { const S = st(); return critterSense282(!!S.night, L.held ? S.use : '', !!S.lit); };
  if (sfx && sfx.step && !sfx.step.__n282) {
    const s0 = sfx.step;
    sfx.step = function (...a) {
      const r = s0.apply(this, a);
      try {
        const S = st();
        if (S.night && (L.kind === 'dark' || L.kind === 'shut') && E.n > C.hisStep.from && hunter.pos.z > fin(d.gateZ, 17)) own('his', C.hisStep.k * (E.n - C.hisStep.from) / (1 - C.hisStep.from) * (onSoil(hunter.pos.x, hunter.pos.z) ? 0.6 : 1));
      } catch (e) {   }
      return r;
    };
    sfx.step.__n282 = true;
  }
  const UF = { uFog282: { value: 0 } };
  if (c.scene) {
    const mats = [];
    c.scene.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m && m.isMeshStandardMaterial && !mats.includes(m)) mats.push(m); });
    for (const m of mats) {
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        if (prev) prev(sh, r);
        if (!sh.fragmentShader.includes('#include <fog_fragment>')) return;
        sh.uniforms.uFog282 = UF.uFog282;
        sh.fragmentShader = 'uniform float uFog282;\n' + sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n vec3 pre282 = gl_FragColor.rgb;\n#endif\n#include <fog_fragment>\n#ifdef USE_FOG\n gl_FragColor.rgb = mix( gl_FragColor.rgb, pre282, uFog282 );\n#endif');
      };
      const key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
      m.customProgramCacheKey = () => (key ? key() : '') + '|night282fog';
      m.needsUpdate = true;
    }
  }
  const sc = c.scene;
  const bone = (n) => (sc ? sc.getObjectByName(n) : null);
  const B = { fTL: bone('frontToeL'), fTR: bone('frontToeR'), rTL: bone('rearToeL'), rTR: bone('rearToeR'), earL: bone('earL'), earR: bone('earR'), head: bone('head'), neck: bone('neck1'), jaw: bone('jaw'), fUL: bone('frontUprL'), fUR: bone('frontUprR'), rUL: bone('rearLegL_01'), rUR: bone('rearUprR'), spine: bone('spine2') };
  const kept = []; let nKept = 0; const keptSet = new Set();
  function keep(b) { if (keptSet.has(b)) return; keptSet.add(b); if (!kept[nKept]) kept[nKept] = { b: null, q: new THREE.Quaternion() }; const k = kept[nKept++]; k.b = b; k.q.copy(b.quaternion); }
  Y.restore = () => { for (let i = nKept - 1; i >= 0; i--) { kept[i].b.quaternion.copy(kept[i].q); kept[i].b = null; } nKept = 0; keptSet.clear(); };
  const _pq = new THREE.Quaternion(), _aq = new THREE.Quaternion(), _ax = new THREE.Vector3(), _bq = new THREE.Quaternion();
  const SIDE = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
  function turn(b, axis, ang) {
    if (!b || !ang) return;
    keep(b); b.parent.getWorldQuaternion(_pq);
    _ax.copy(axis).applyQuaternion(_bq).applyQuaternion(_pq.invert()).normalize();
    _aq.setFromAxisAngle(_ax, ang); b.quaternion.premultiply(_aq);
  }
  const contact = new THREE.Vector3(), sweep = new THREE.Vector3(), right = new THREE.Vector3(), dirV = new THREE.Vector3(), tmp = new THREE.Vector3();
  const W = { stag: 0, stagSince: 99, vapT: 0, rel: null, flS: 1 };
  Y.impact = (charge, killed, opening) => {
    const G = d.G, cam = d.cam, P = d.particles, w = hunter.weaponId, ch = clamp(fin(charge), 0, 1);
    const dx = hunter.pos.x - Bz.x, dz = hunter.pos.z - Bz.z, l = Math.max(0.1, Math.hypot(dx, dz));
    contact.set(Bz.x + dx / l * BB.r * 0.8, Bz.y + 0.32, Bz.z + dz / l * BB.r * 0.8);
    const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing);
    sweep.set(-fz, 0, fx);
    if (G) {
      G.hitstop = stop282(impactStop(ch), hitstopFor(ch, w) - hitstopFor(ch, 'hunter'), SLASH.hitstop.killAdd, killed, opening);
      G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
      G.impact = { k: 1, t: 0, charge: ch, kill: !!killed };
    }
    if (cam) {
      const K = SLASH.cam, ck = 0.45 + 0.55 * ch;
      cam.trauma = Math.min(1, fin(cam.trauma) + K.trauma + ch * K.traumaCharge + (killed ? 0.15 : 0));
      cam.fovPunch = K.fov + K.fovCharge * ch;
      cam.impact = { k: 1, t: 0, push: K.push * ck, kick: K.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * ch, at: contact.clone(), dir: sweep.clone() };
      right.set(Math.cos(fin(cam.yaw)), 0, -Math.sin(fin(cam.yaw)));
    } else right.set(fz, 0, -fx);
    sfx?.hit?.(ch, ch >= 1 || killed);
    play('fur', 0.7 + 0.5 * ch, contact.x, contact.z);
    if (P) {
      const side = 1, H = C.hit, n = (r, k = 1) => Math.round((r[0] + r[1] * ch) * k);
      const fan = (s, u, f) => dirV.copy(right).multiplyScalar(side * s).addScaledVector(sweep, f).setY(u);
      const along = (u, s) => dirV.copy(sweep).multiplyScalar(0.9).addScaledVector(right, side * s).setY(u);
      P.burst('blood', contact, 4 + Math.round(ch * 8), { speed: 4 + ch * 2, up: 2.2, spread: 0.4, dir: along(0.55, 0.4) });
      P.burst('hair', contact, n(H.fur), { speed: 2.6 + ch * 2, up: 2.3, spread: 0.6, dir: along(0.5, 0.4) });
      P.burst('hair', contact, Math.round(n(H.fur) * 0.5), { speed: 1.6, up: 1.6, spread: 0.7 });
      P.burst('fleck', contact, n(H.fleck), { speed: 2.4 + ch * 2, up: 2.3, spread: 0.5, dir: fan(0.9, 0.5, 0.3) });
      P.burst('spark', contact, Math.round(n(H.spark) * 0.7), { speed: 4 + ch * 5, up: 3 + ch * 2, spread: 0.45, dir: fan(1, 0.7, 0.25) });
      P.burst('spark', contact, Math.round(n(H.spark) * 0.3), { speed: 3 + ch * 3, up: 3, spread: 0.45, dir: fan(-0.7, 0.7, 0.2) });
      P.burst('dust', tmp.copy(contact).setY(contact.y - 0.2), 2 + Math.round(ch * 3), { speed: 1, up: 0.6, spread: 0.4, size: 0.5 + 0.6 * ch });
      if (w !== 'hunter') P.burst('ember', contact, 6, { speed: 2, up: 2, dir: fan(0.5, 0.3, 0) });
    }
    if (ch >= 0.5 || killed) {
      d.shock?.spawn?.(contact, 0.4 + ch * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      if (d.hitFlash && d.camera) d.hitFlash.spawn(tmp.copy(d.camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), ch, w !== 'hunter' ? 0xffb070 : 0xffe2c0);
    }
    hunter.addBlood?.('hit', 1, { charge: ch, weapon: w });
    W.rel = { at: contact.clone(), dir: sweep.clone(), ch, wait: G ? G.hitstop : 0.08 };
    Y.q.lastStop = G ? +G.hitstop.toFixed(3) : 0;
  };
  Y.stagger = (charge) => {
    if (!staggers282(charge, Bz.state, W.stagSince)) return false;
    W.stag = 1; W.stagSince = 0; Y.q.staggers++;
    d.addFloat?.('怯んだ！', tmp.set(Bz.x, Bz.y + 1.25, Bz.z), 'head');
    play('huff', 1.2);
    return C.stagger.t;
  };
  Y.dodged = () => {
    Y.q.dodges++;
    play('past', 0.9, (Bz.x + hunter.pos.x) / 2, (Bz.z + hunter.pos.z) / 2);
    if (Bz.dist < 3.2) d.addFloat?.('かわした', tmp.set(hunter.pos.x, hunter.pos.y + 2.0, hunter.pos.z), '');
  };
  Y.landed = () => { play('land', 1); };
  Y.coat = (dist, night) => {
    if (!X || !X.U) { UF.uFog282.value = 0; return; }
    const U = X.U, m = night ? moonFar282(dist) : 1;
    U.uRim280.value.multiplyScalar(m);
    UF.uFog282.value = night ? C.haze.k * clamp((dist - C.haze.from) / (C.haze.to - C.haze.from), 0, 1) : 0;
    U.uRimK280.value.z = (X.sheen0 != null ? X.sheen0 : (X.sheen0 = U.uRimK280.value.z)) * (night ? sheenFar282(dist) : 1);
  };
  Y.eyes = (eyes, shine, dist, toH) => {
    const Ey = C.eyes;
    const s2 = shine + Ey.base * toH + (E.alerted ? Ey.alert * toH : 0);
    const sc2 = eyeScale282(dist);
    for (const e of eyes) e.scale.multiplyScalar(sc2);
    eyes.mat.opacity = clamp(Math.max(s2 / 2.5, dist > Ey.from ? 0.5 * toH : 0), 0.12, 1);
    Y.q.eyeScale = +sc2.toFixed(2);
    return s2;
  };
  const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _f2 = new THREE.Vector3(), _r2 = new THREE.Vector3();
  const PW = { a: 0, dy: 0 };
  const pawStates = { roam: 1, home: 1, stalk: 1, warn: 1, rec: 1, crec: 1 };
  Y.pose = (dt, info) => {
    if (!beast) return;
    const s = Bz.state;
    beast.updateMatrixWorld(true); beast.getWorldQuaternion(_bq);
    if (s !== 'crec') W.stag = Math.max(0, W.stag - dt * 4);
    if (W.stag > 0.01) {
      const w = W.stag, ph = t * 9;
      turn(B.neck, UP, 0.32 * w * Math.sin(ph)); turn(B.head, FWD, 0.25 * w * Math.sin(ph * 0.7 + 1));
      turn(B.neck, SIDE, 0.3 * w); turn(B.jaw, SIDE, 0.3 * w);
      turn(B.fUL, FWD, -0.18 * w); turn(B.fUR, FWD, 0.18 * w); turn(B.rUL, FWD, -0.12 * w); turn(B.rUR, FWD, 0.12 * w);
      beast.rotation.z += 0.09 * w * Math.sin(t * 5.3); beast.position.y -= 0.05 * w;
    }
    const earW = (E.alerted && s === 'roam' ? 1 : 0) + (s === 'warn' || s === 'tellL' ? 0.6 : 0) - W.stag * 0.8;
    if (Math.abs(earW) > 0.01) { turn(B.earL, SIDE, -0.5 * earW); turn(B.earR, SIDE, -0.5 * earW); }
    if ((s === 'rec' || s === 'urec' || s === 'crec') && B.head) {
      W.vapT -= dt;
      if (W.vapT <= 0) {
        W.vapT = C.vapour.every * rnd(0.8, 1.2);
        B.head.getWorldPosition(tmp);
        const fx = Math.sin(Bz.facing), fz = Math.cos(Bz.facing);
        tmp.x += fx * 0.2; tmp.z += fz * 0.2; tmp.y -= 0.02;
        d.particles?.burst('steam', tmp, 1, { speed: 0.5, up: 0.25, spread: 0.15, size: 0.45, dir: dirV.set(fx, 0.2, fz) });
      }
    }
    let aW = 0, dyW = 0;
    if (pawStates[s] && !info.digging && B.fTL && B.fTR && B.rTL && B.rTR) {
      B.fTL.getWorldPosition(_f); B.fTR.getWorldPosition(_f2); B.rTL.getWorldPosition(_r); B.rTR.getWorldPosition(_r2);
      const f = _f.y < _f2.y ? _f : _f2, r = _r.y < _r2.y ? _r : _r2;
      const eF = f.y - ground(f.x, f.z), eR = r.y - ground(r.x, r.z);
      beast.worldToLocal(tmp.copy(f)); const zf = tmp.z; beast.worldToLocal(tmp.copy(r)); const zr = tmp.z;
      const Lz = Math.max(0.2, zf - zr);
      if (Number.isFinite(eF + eR)) {
        aW = clamp(Math.atan2(eF - eR, Lz), -C.paws.pitch, C.paws.pitch);
        const eF2 = eF - zf * Math.sin(aW), eR2 = eR - zr * Math.sin(aW);
        dyW = clamp(C.paws.toe - Math.min(eF2, eR2), -C.paws.drop, C.paws.lift);
        Y.q.pawErr = [+eF.toFixed(3), +eR.toFixed(3)];
      }
    }
    const k = 1 - Math.exp(-C.paws.ease * dt);
    PW.a += (aW - PW.a) * k; PW.dy += (dyW - PW.dy) * k;
    if (Math.abs(PW.a) > 1e-4 || Math.abs(PW.dy) > 1e-4) { beast.rotation.x += PW.a; beast.position.y += PW.dy; beast.updateMatrixWorld(true); }
    Y.q.pitch = +PW.a.toFixed(3); Y.q.drop = +PW.dy.toFixed(3);
    if (Y.qaPaw && Y.q.pawErr && pawStates[s] && !info.digging) {
      B.fTL.getWorldPosition(_f); B.fTR.getWorldPosition(_f2); B.rTL.getWorldPosition(_r); B.rTR.getWorldPosition(_r2);
      const f = _f.y < _f2.y ? _f : _f2, r = _r.y < _r2.y ? _r : _r2;
      Y.pawLog.push([s, +Bz.speed.toFixed(2), Y.q.pawErr[0], Y.q.pawErr[1], +(f.y - ground(f.x, f.z)).toFixed(3), +(r.y - ground(r.x, r.z)).toFixed(3)]);
      if (Y.pawLog.length > 4000) Y.pawLog.splice(0, 1000);
    }
  };
  const F = { ph: 0, lastStep: 0, lean: 0, flutT: 0, deadT: 0, settled: false, sniffT: 1.5, huffT: 0.6, pulseT: 0, crackT: 0, prevS: '' };
  const PLANTS = [0, 0.25, 0.5, 0.75], PAIRS = [0.1, 0.6];
  Y.frame = (dt, night) => {
    t += dt;
    const S = st(), out = night && Bz.state !== 'off';
    const sp = fin(hunter.speed, Math.hypot(fin(hunter.vel?.x), fin(hunter.vel?.z)));
    const want = noise282(hunter.state === 'dead' ? 0 : sp, d.crouch ? d.crouch() : false, onSoil(hunter.pos.x, hunter.pos.z));
    E.n += (want - E.n) * (1 - Math.exp(-C.noise.ease * dt));
    Y.q.noise = +E.n.toFixed(2);
    W.stagSince += dt;
    hud(!!S.night && Bz.state !== 'off' && hunter.pos.z > fin(d.gateZ, 17) && !(d.quiet && d.quiet()));
    if (W.rel) { W.rel.wait -= dt; if (W.rel.wait <= 0) { const r = W.rel; W.rel = null; d.particles?.burst('hair', r.at, 3 + Math.round(r.ch * 5), { speed: 3 + r.ch * 2, up: 1.6, spread: 0.5, dir: dirV.copy(r.dir).setY(0.35) }); d.particles?.burst('blood', r.at, 3 + Math.round(r.ch * 6), { speed: 4.5, up: 1.4, spread: 0.4, dir: dirV.copy(r.dir).setY(0.3) }); sfx?.hitRelease?.(r.ch, r.ch >= 1, 0.8); } }
    const G = graph();
    if (G && !CH.on && S.night) chorusStart();
    if (CH.on) {
      const hunting = Bz.noticed && Bz.state !== 'home' && Bz.state !== 'roam';
      const dip = out && Bz.state !== 'dead' && Bz.state !== 'dying' ? chorusDip282(Bz.dist, true, hunting) : 1;
      CH.want = S.night && !(d.quiet && d.quiet()) ? C.chorus.k * dip : 0;
      CH.k += (CH.want - CH.k) * (1 - Math.exp(-dt / C.chorus.fade));
      CH.g.gain.setTargetAtTime(Math.max(0.0001, CH.k), G.ctx.currentTime, 0.1);
      Y.q.chorus = +dip.toFixed(2);
    }
    const fl = c.flame;
    if (fl && fl.visible && L.kind === 'torch' && L.held) {
      const yaw = d.cam ? fin(d.cam.yaw) : 0, side = fin(hunter.vel?.x) * Math.cos(yaw) - fin(hunter.vel?.z) * Math.sin(yaw);
      F.lean += (clamp(side * C.flame.lean, -0.6, 0.6) - F.lean) * (1 - Math.exp(-8 * dt));
      fl.rotateZ(F.lean); fl.scale.y *= 1 + C.flame.stretch * clamp(sp / 6.6, 0, 1);
      if (sp > C.flame.from) { F.flutT -= dt; if (F.flutT <= 0) { F.flutT = rnd(0.28, 0.5); own('flutter', 0.5 + 0.5 * clamp((sp - C.flame.from) / 3, 0, 1)); } }
      Y.q.flameLean = +F.lean.toFixed(2);
    }
    if (Bz.state === 'dying' || Bz.state === 'dead') {
      F.deadT += dt;
      if (!F.settled && F.deadT > C.death.settle && beast) {
        F.settled = true;
        play('land', 0.55);
        d.particles?.burst('dust', tmp.set(Bz.x, Bz.y + 0.12, Bz.z), 7, { speed: 1.2, up: 0.5, spread: 0.6, size: 0.8 });
        if (B.head) { B.head.getWorldPosition(tmp); d.particles?.burst('steam', tmp, 2, { speed: 0.35, up: 0.2, spread: 0.2, size: 0.55 }); }
        Y.q.settles = (Y.q.settles || 0) + 1;
      }
    } else { F.deadT = 0; F.settled = false; }
    if (!out || !beast) { if (R.on) rumbleStop(); F.prevS = Bz.state; return; }
    const s = Bz.state;
    const a = c.act && c.act.walk;
    if (a && beast.visible && (s === 'roam' || s === 'home' || s === 'stalk') && Bz.speed > C.step.minSpeed) {
      const dur = a.getClip().duration || 1, ph = ((a.time / dur) % 1 + 1) % 1;
      const trot = Bz.speed > C.step.trot, plants = trot ? PAIRS : PLANTS;
      for (const p0 of plants) {
        const crossed = F.ph <= ph ? (p0 > F.ph && p0 <= ph) : (p0 > F.ph || p0 <= ph);
        if (crossed && t - F.lastStep > 0.045) { F.lastStep = t; const gr = onSoil(Bz.x, Bz.z) ? 'soil' : 'litter'; const pk = stepPeak282(Bz.speed, gr) * (trot ? 1.35 : 1); if (pk > 0 && play('step', pk * 2.5, Bz.x, Bz.z)) Y.q.steps++; }
      }
      F.ph = ph;
    } else if (a) F.ph = ((a.time / (a.getClip().duration || 1)) % 1 + 1) % 1;
    if (Bz.dist < C.breath.near && beast.visible) {
      if (s === 'roam' || s === 'home') { F.sniffT -= dt; if (F.sniffT <= 0) { F.sniffT = rnd(...C.breath.sniff); if (play('sniff', 0.6 + 0.4 * (1 - Bz.dist / C.breath.near))) Y.q.sniffs++; } }
      else if (s === 'stalk') { F.huffT -= dt; if (F.huffT <= 0) { F.huffT = C.breath.huff * rnd(0.85, 1.2); if (play('huff', 0.7)) Y.q.huffs++; } }
    }
    if (s === 'under' || s === 'tellU') {
      if (!R.on) rumbleStart();
      if (R.on) {
        const Rm = rumble282(s === 'tellU' ? 0 : Bz.dist);
        const Ls = G.listener, P = earPan282(Ls.x, Ls.z, Ls.yaw, Bz.x, Bz.z);
        R.g.gain.setTargetAtTime(Rm.k, G.ctx.currentTime, 0.12); R.pn.pan.setTargetAtTime(P.pan * clamp(Bz.dist / 4, 0, 1), G.ctx.currentTime, 0.1);
        R.lp.frequency.setTargetAtTime(C.rumble.hi * (1 + (s === 'tellU' ? 0.8 : 0)), G.ctx.currentTime, 0.1);
        Y.q.rumbleK = +Rm.k.toFixed(3);
        F.pulseT -= dt;
        if (F.pulseT <= 0) { F.pulseT = Rm.pulse; play('claws', 0.5 + 1.2 * (Rm.k / C.rumble.k1)); }
        if (d.cam && Rm.shake > 0) d.cam.trauma = Math.min(1, fin(d.cam.trauma) + Rm.shake * dt * 8);
        if (s === 'tellU') { F.crackT -= dt; if (F.crackT <= 0) { F.crackT = rnd(0.12, 0.22); play('crack', 1, Bz.ux, Bz.uz); } }
      }
    } else if (R.on) rumbleStop();
    if (F.prevS === 'lunge' && s === 'rec') Y.landed();
    F.prevS = s;
  };
  let an = null, buf = null;
  Y.meter = (on) => {
    const G = graph(); if (!G) return null;
    if (on && !an) { an = G.ctx.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(an.fftSize); G.master.connect(an); }
    if (!on && an) { try { G.master.disconnect(an); } catch (e) {   } an = null; }
    return !!an;
  };
  Y.peak = () => { if (!an) return 0; an.getFloatTimeDomainData(buf); let p = 0; for (let i = 0; i < buf.length; i++) { const v = Math.abs(buf[i]); if (v > p) p = v; } if (p > Y.q.peak) { Y.q.peak = +p.toFixed(3); Y.q.peakAt = Bz.state; } return p; };
  Y.E = E; Y.W = W; Y.pawLog = []; Y.qaPaw = false;
  if (typeof window !== 'undefined') window.__night282 = Y;
  return Y;
}
