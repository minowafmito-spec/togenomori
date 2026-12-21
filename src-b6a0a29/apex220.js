import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { part345 } from './set345.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { SOURCE } from './craft.js';
import { APEX220, rollApexDrops, chainState, chainMul, HINT220 } from './apex220-data.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223 } from './boss223.js';
import { firstHeld235 } from './qafix235.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { atHome299 } from './home299.js';
export { APEX220 };
export const APEX220_ICONS = {
  makamiMane: '<svg viewBox="0 0 40 40"><path d="M8 33 Q9 17 19 6 Q19 15 24 9 Q23 20 32 31 Q20 28 8 33 Z" fill="#ecebe6" stroke="#4a4a46" stroke-width="2"/><path d="M13 29 Q15 19 19 12 M18 30 Q20 21 22 15 M23 30 Q24 23 25 18" fill="none" stroke="#a8a7a0" stroke-width="1.2"/></svg>',
  makamiFang: '<svg viewBox="0 0 40 40"><path d="M13 5 Q24 4 28 7 Q28 24 18 37 Q15 38 15 35 Q19 20 13 5 Z" fill="#f2e9d2" stroke="#4a4232" stroke-width="2"/><path d="M15 8 Q24 10 27 9" stroke="#a8977a" stroke-width="1.4" fill="none"/><path d="M19 30 L22 22" stroke="#c9b894" stroke-width="1.1"/></svg>',
  makamiClaw: '<svg viewBox="0 0 40 40"><path d="M10 32 Q8 16 20 7 Q31 4 33 12 Q24 11 20 18 Q17 25 18 33 Z" fill="#3e3a35" stroke="#151310" stroke-width="2"/><path d="M14 28 Q14 17 22 11" stroke="#7a736a" stroke-width="1.3" fill="none"/></svg>',
};
if (APEX220.on) Object.assign(SOURCE, {
  makamiMane: '湖の北東、杉の古木に囲まれた窪地の大口真神を倒すと落とす',
  makamiFang: '湖の北東、杉の古木に囲まれた窪地の大口真神を倒すと落とす（頭へのとどめでもう一本）',
  makamiClaw: '湖の北東の大口真神を倒すと落とす。はじめの一頭は必ず。以後は時々',
});
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export const APEX221 = {
  paw: { h: [0.085, 0.02], col: [0.3, 0.29, 0.275], k: 0.82 },
  neck: { capN: 0.035, capIn: 0.035, grow: 1.12, back: [0, -0.05, -0.1], lift: [0.25, 0.6], throat: [0, 0.1, 0.56], patch: 0.07 },
  howl: { head: -0.24, body: -0.2 },
};
async function loadModel() {
  try {
    const res = await fetch('assets/models/apex220.glb?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    const gltf = await new GLTFLoader().parseAsync(buf, 'assets/models/');
    return gltf.scene;
  } catch (e) {
    console.info('[apex220] model not used: ' + (e && e.message));
    return null;
  }
}
function softTexture(ring) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 63);
  if (ring) { gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(255,255,255,0)'); gr.addColorStop(0.91, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export async function createApex220(d) {
  const T = APEX220, H0 = T.hollow;
  if (!T.on) return null;
  const src = await loadModel();
  const model = src ? (src.getObjectByName('Apex') || src) : null;
  if (!model || !model.getObjectByName('Body') || !model.getObjectByName('Head')) { console.info('[apex220] no model: no apex hunt'); return null; }
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const K = T.scale;
  const root = new THREE.Group(); root.name = 'Apex220';
  root.add(model);
  model.position.set(0, 0, 0); model.rotation.set(0, 0, 0); model.scale.setScalar(K);
  const N = {};
  for (const n of ['Body', 'Head', 'Jaw', 'LegFL', 'LegFR', 'LegBL', 'LegBR', 'Tail']) N[n] = model.getObjectByName(n);
  const rest = {};
  for (const [k, n] of Object.entries(N)) if (n) rest[k] = { p: n.position.clone(), r: n.rotation.clone() };
  const LEGS = ['LegFL', 'LegFR', 'LegBL', 'LegBR'].filter((n) => N[n]);
  const neck221 = { mesh: null, a: new THREE.Vector3(), b: new THREE.Vector3(0, -0.02, -0.09), rx: 0.11, ry: 0.11, p: new THREE.Vector3(), dir: new THREE.Vector3(), X: new THREE.Vector3(), Z: new THREE.Vector3(), M: new THREE.Matrix4() };
  try {
    const PW = APEX221.paw;
    let legMat = null;
    for (const n of LEGS) {
      const L = N[n];
      if (!L.isMesh || !L.geometry || !L.geometry.attributes.position || Array.isArray(L.material)) continue;
      const pos = L.geometry.attributes.position;
      let y0 = Infinity;
      for (let i = 0; i < pos.count; i++) y0 = Math.min(y0, pos.getY(i));
      const w = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) w[i] = ss(y0 + PW.h[0], y0 + PW.h[1], pos.getY(i));
      L.geometry.setAttribute('paw221', new THREE.BufferAttribute(w, 1));
      if (!legMat) {
        legMat = L.material.clone(); legMat.name = (L.material.name || 'Hide') + ' (paw221)';
        const c = PW.col.map((v) => v.toFixed(3)).join(', ');
        legMat.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float paw221;\nvarying float vPaw221;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaw221 = paw221;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPaw221;').replace('#include <map_fragment>', `#include <map_fragment>\n{ float l221 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${c}) * (0.7 + 2.5 * l221), clamp(vPaw221, 0.0, 1.0) * ${PW.k.toFixed(2)}); }`);
        };
        legMat.customProgramCacheKey = () => 'apexPaw221';
      }
      L.material = legMat;
    }
    const body = N.Body;
    if (body.isMesh && body.geometry && body.geometry.attributes.uv && !Array.isArray(body.material)) {
      const pos = body.geometry.attributes.position, uv = body.geometry.attributes.uv, t = APEX221.neck.throat;
      let bi = 0, bd = Infinity;
      for (let i = 0; i < pos.count; i++) { const d = (pos.getX(i) - t[0]) ** 2 + (pos.getY(i) - t[1]) ** 2 + (pos.getZ(i) - t[2]) ** 2; if (d < bd) { bd = d; bi = i; } }
      const u0 = uv.getX(bi), v0 = uv.getY(bi);
      const g = new THREE.SphereGeometry(1, 18, 12), gu = g.attributes.uv;
      const pt = APEX221.neck.patch;
      for (let i = 0; i < gu.count; i++) gu.setXY(i, u0 + (gu.getX(i) - 0.5) * pt, v0 + (gu.getY(i) - 0.5) * pt * 0.5);
      const m = new THREE.Mesh(g, body.material);
      m.name = 'Neck221'; m.castShadow = true; m.receiveShadow = true; m.visible = false;
      body.add(m);
      neck221.mesh = m;
      const hp = N.Head.isMesh && N.Head.geometry && N.Head.geometry.attributes.position;
      if (hp) {
        let z0 = Infinity;
        for (let i = 0; i < hp.count; i++) z0 = Math.min(z0, hp.getZ(i));
        const bb = [Infinity, -Infinity, Infinity, -Infinity];
        for (let i = 0; i < hp.count; i++) if (hp.getZ(i) < z0 + APEX221.neck.capN) { const x = hp.getX(i), y = hp.getY(i); bb[0] = Math.min(bb[0], x); bb[1] = Math.max(bb[1], x); bb[2] = Math.min(bb[2], y); bb[3] = Math.max(bb[3], y); }
        if (Number.isFinite(bb[0] + bb[1] + bb[2] + bb[3])) {
          neck221.b.set((bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2, z0 + APEX221.neck.capIn);
          neck221.rx = (bb[1] - bb[0]) / 2; neck221.ry = (bb[3] - bb[2]) / 2;
        }
      }
      N.Head.updateMatrix();
      neck221.a.copy(neck221.b).applyMatrix4(N.Head.matrix).add(new THREE.Vector3(...APEX221.neck.back));
    }
  } catch (e) { console.warn('[apex220] paw / neck 221: ' + (e && e.message)); }
  const hides = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    for (const m of [o.material].flat()) if (m && m.emissive && !hides.includes(m)) hides.push(m);
  });
  for (const m of hides) for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 8;
  for (const m of hides) flashPrep235(m);
  const glowTex = softTexture(false);
  const eyeMat = new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffa83a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide });
  eyeMat.name = 'Apex220 Eyes';
  const eyes = [];
  {
    const ex = (N.Head.userData && N.Head.userData.eyes) || [-0.045, 0.8, 0.625, 0.045, 0.8, 0.625];
    model.updateMatrixWorld(true);
    const hp = N.Head.getWorldPosition(new THREE.Vector3()).divideScalar(K);
    const eg = new THREE.PlaneGeometry(0.05, 0.05);
    for (let i = 0; i + 2 < ex.length && i < 6; i += 3) {
      const e = new THREE.Mesh(eg, eyeMat);
      e.position.set(ex[i] - hp.x, ex[i + 1] - hp.y, ex[i + 2] - hp.z + 0.012);
      e.renderOrder = 3; e.frustumCulled = false;
      N.Head.add(e); eyes.push(e);
    }
  }
  d.scene.add(root);
  const SPH = [
    { node: 'Head', c: [0, -0.02, 0.12], r: 0.12, part: 'head' },
    { node: 'Body', c: [0, 0.19, 0.36], r: 0.17, part: 'chest' },
    { node: 'Body', c: [0, 0.12, 0.05], r: 0.19, part: 'body' },
    { node: 'Body', c: [0, 0.11, -0.26], r: 0.17, part: 'rump' },
    { node: 'LegFL', c: [0, -0.2, 0], r: 0.075, part: 'leg' }, { node: 'LegFR', c: [0, -0.2, 0], r: 0.075, part: 'leg' },
    { node: 'LegBL', c: [0, -0.2, 0], r: 0.075, part: 'leg' }, { node: 'LegBR', c: [0, -0.2, 0], r: 0.075, part: 'leg' },
  ].filter((s) => N[s.node]);
  const spheres = SPH.map((s) => ({ node: N[s.node], l: new THREE.Vector3(...s.c), r: s.r * K, head: s.part === 'head', chest: s.part === 'chest', leg: s.part === 'leg', part: s.part, c: new THREE.Vector3() }));
  const headS = spheres.find((s) => s.head), chestS = spheres.find((s) => s.chest) || spheres[0];
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const mistMat = new THREE.MeshBasicMaterial({ map: glowTex, color: 0xd9dee2, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.FrontSide });
  mistMat.name = 'Apex220 Mist';
  const mists = [];
  {
    let sd = 22031; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const M = T.mist;
    for (let i = 0; i < M.n; i++) {
      const a = r() * TAU, R = Math.sqrt(r()) * H0.r * 1.05, x = H0.x + Math.sin(a) * R, z = H0.z + Math.cos(a) * R;
      const m = new THREE.Mesh(plane, mistMat.clone());
      const s = M.size[0] + r() * (M.size[1] - M.size[0]);
      m.scale.set(s, 1, s * (0.6 + r() * 0.4));
      m.rotation.y = r() * TAU;
      m.material.opacity = M.opacity[0] + r() * (M.opacity[1] - M.opacity[0]);
      const y = M.y[0] + r() * (M.y[1] - M.y[0]), hs = s * 0.35;
      let gy = fin(heightAt(x, z));
      for (const [ox, oz] of [[hs, 0], [-hs, 0], [0, hs], [0, -hs]]) gy = Math.max(gy, fin(heightAt(x + ox, z + oz), gy));
      m.position.set(x, gy + y, z);
      m.renderOrder = 1; m.frustumCulled = false; m.name = 'Apex220 Mist ' + i;
      m.userData.base = { x, z, y: gy + y, ph: r() * TAU, spin: (r() - 0.5) * 0.05, op: m.material.opacity };
      d.scene.add(m); mists.push(m);
    }
  }
  const ringMat = new THREE.MeshBasicMaterial({ map: softTexture(true), color: 0xff8a3a, transparent: true, opacity: 0, depthWrite: false, side: THREE.FrontSide });
  ringMat.name = 'Apex220 Ring';
  const ring = new THREE.Mesh(plane, ringMat); ring.visible = false; ring.renderOrder = 2; ring.frustumCulled = false; ring.name = 'Apex220 Ring';
  d.scene.add(ring);
  const [bedX, bedZ] = T.bed;
  const S = {
    state: 'rest', t: 0, x: bedX, z: bedZ, y: 0, facing: Math.atan2(H0.x - bedX, H0.z - bedZ),
    hp: T.hp, maxHp: T.hp, alive: true, engaged: false, rage: false, keep: 0, outing: 0, kills: 0,
    stagger: 0, sinceStag: 9, think: 1.5, side: 1, sideT: 2, flash: 0, jolt: 0, vCur: 0, gait: 0, moveK: 0, run: false,
    dist: 99, ang: 0, hx: 0, hz: 0, hc: 99, away: 0, noticed: false, shown: false,
    cd: { pounce: 2, howl: 8, dash: 3 }, called: false, howls: 0,
    tx: 0, tz: 0, lx0: 0, lz0: 0, lx1: 0, lz1: 0, ly0: 0, ly1: 0, locked: false, hit: false,
    ci: 0, cPhase: 'wind', cT: 0, dashA: 0, dashS: 1, dashR: 6, dashCx: 0, dashCz: 0, dashLeft: 0,
    deadT: 0, dropped: false, clock: 0, lastHurt: -9, breathT: 1, stepT: 0, rec: 1,
    head: false,
    hold: false,
  };
  const ev = [];
  const emit = (type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const fwdX = () => Math.sin(S.facing), fwdZ = () => Math.cos(S.facing);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.75 };
  const sfxAt = () => sfx.at(S.x, S.z);
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) particles?.burst(type, tmp3.set(x, y, z), n, o); };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; };
  const tellK = () => (S.rage ? T.rage.tell : 1);
  const recK = () => (S.rage ? T.rage.rec : 1);
  const dmgK = () => (S.rage ? T.rage.dmg : 1);
  const ground = (x, z) => fin(heightAt(x, z), 0);
  function keepIn(rMax) {
    const dx = S.x - H0.x, dz = S.z - H0.z, dl = Math.hypot(dx, dz);
    if (dl > rMax && dl > 1e-4) { S.x = H0.x + dx / dl * rMax; S.z = H0.z + dz / dl * rMax; }
  }
  function move(dx, dz, rMax) {
    const ox = S.x, oz = S.z;
    let nx = ox + dx, nz = oz + dz;
    for (const c of d.colliders || []) {
      if (Math.abs(c.x - nx) > 4 || Math.abs(c.z - nz) > 4) continue;
      const cx = nx - c.x, cz = nz - c.z, cd = Math.hypot(cx, cz), m = c.r + 0.9;
      if (cd < m && cd > 1e-4) { nx = c.x + cx / cd * m; nz = c.z + cz / cd * m; }
    }
    if (!Number.isFinite(nx + nz)) { nx = ox; nz = oz; }
    S.x = nx; S.z = nz;
    keepIn(rMax);
    return Math.hypot(S.x - ox, S.z - oz);
  }
  function steer(tx, tz, speed, dt, stopAt = 0, rate = T.speed.turnFight, rMax = H0.r + 1.5) {
    const want = Math.atan2(tx - S.x, tz - S.z), err = wrap(want - S.facing);
    const dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    const dd = Math.hypot(tx - S.x, tz - S.z);
    const v = dd > stopAt ? speed * clamp(Math.cos(err) * 1.3, 0.1, 1) : 0;
    const acc = T.speed.ease * dt;
    S.vCur = v > S.vCur ? Math.min(v, S.vCur + acc) : Math.max(v, S.vCur - acc * 1.6);
    const step = Math.min(S.vCur * dt, Math.max(0, dd - stopAt));
    const m = move(fwdX() * step, fwdZ() * step, rMax);
    S.moveK = Math.max(S.moveK, Math.abs(dy) / Math.max(1e-3, dt) * 0.6);
    return m;
  }
  const turnTo = (tx, tz, dt, rate = T.speed.turnFight) => {
    const err = wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing), dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    S.moveK = Math.max(S.moveK, Math.abs(dy) / Math.max(1e-3, dt) * 0.6);
    return Math.abs(err);
  };
  function sense(h) {
    const px = h.pos.x, pz = h.pos.z;
    if (!Number.isFinite(px + pz)) return;
    S.hx = px; S.hz = pz;
    S.dist = Math.hypot(px - S.x, pz - S.z);
    S.ang = wrap(Math.atan2(px - S.x, pz - S.z) - S.facing);
    S.hc = Math.hypot(px - H0.x, pz - H0.z);
  }
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    if (h.state === 'dead') return false;
    dmg = Math.max(1, Math.round(dmg * dmgK()));
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) { emit('dodged', { kind }); return false; }
    const dl = Math.hypot(h.pos.x - fromX, h.pos.z - fromZ) || 1;
    emit('hitPlayer', { dmg, heavy, kind, dx: (h.pos.x - fromX) / dl, dz: (h.pos.z - fromZ) / dl });
    return true;
  }
  const inFront = (range, arc) => S.dist < range && Math.abs(S.ang) < arc;
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.outing++; S.called = false; S.howls = 0;
    S.cd.pounce = 1.5; S.cd.howl = rnd(T.howl.cd) * 0.6; S.cd.dash = 2.5;
    emit('engage', { why });
    set(S.state === 'rest' || S.state === 'watch' ? 'rise' : 'threat');
    sfxAt().apexSnarl220?.(1.1, 1.2);
  }
  function enrage() {
    if (S.rage) return;
    S.rage = true;
    emit('rage');
    startHowl();
  }
  function startPounce() {
    set('pounceTell'); S.locked = false;
    S.tx = S.hx; S.tz = S.hz;
    ring.visible = true; ringMat.opacity = 0;
    sfxAt().apexSnarl220?.(1.25, T.pounce.tell * tellK());
    emit('tell', { kind: 'pounce' });
  }
  function startCombo() {
    set('comboTell'); S.ci = 0; S.cPhase = 'tell';
    sfxAt().apexBark220?.(1.1);
    emit('tell', { kind: 'combo' });
  }
  function startHowl() {
    set('howlTell');
    sfxAt().critHuff218?.(1.6, false);
    emit('tell', { kind: 'howl' });
  }
  function startDash() {
    set('dashTell');
    S.dashS = Math.random() < 0.5 ? 1 : -1;
    sfxAt().apexScrape220?.(1.2);
    emit('tell', { kind: 'dash' });
  }
  function choose() {
    const dd = S.dist, C = T.choose;
    if (!S.called && S.hp < S.maxHp * T.howl.callAt && S.cd.howl <= 0) { startHowl(); return; }
    if (S.cd.howl <= 0 && Math.random() < 0.25) { startHowl(); return; }
    if (dd <= C.close) {
      const r = Math.random();
      if (r < 0.5) startCombo();
      else if (S.cd.dash <= 0 && r < 0.78) startDash();
      else if (S.cd.pounce <= 0) { set('hopBack'); sfxAt().critThump218?.(0.9, false); }
      else startCombo();
      return;
    }
    if (dd <= C.far) {
      const r = Math.random();
      if (S.cd.pounce <= 0 && r < 0.55) startPounce();
      else if (S.cd.dash <= 0 && r < 0.9) startDash();
      else { S.think = 0.6; set('stalk'); S.run = true; }
      return;
    }
    if (dd <= T.pounce.max && S.cd.pounce <= 0) startPounce();
    else { S.think = 0.4; set('stalk'); S.run = true; }
  }
  function update(dt, h) {
    ev.length = 0;
    if (!(dt >= 0) || dt > 0.25) dt = Math.min(0.25, Math.max(0, fin(dt)));
    S.clock += dt;
    if (!root.visible) return ev;
    sense(h);
    S.t += dt; S.moveK = 0;
    S.flash = Math.max(0, S.flash - dt * 5); S.jolt = Math.max(0, S.jolt - dt * 4);
    S.sinceStag += dt;
    for (const k in S.cd) S.cd[k] -= dt;
    const hDead = h.state === 'dead';
    let gaitV = 0;
    if (!S.alive) {
      S.deadT += dt;
      if (!S.dropped && S.deadT > T.death.drops) { S.dropped = true; emit('drops', { x: S.x, z: S.z, facing: S.facing, head: S.head, rage: S.rage }); }
      pose(dt, 0);
      return ev;
    }
    if (S.engaged && hDead && BOSS223.on) {
      S.engaged = false; S.away = 0; S.locked = false; ring.visible = false; set('back');
      emit('giveup', { dead: true });
    }
    if (S.engaged) {
      if (S.hc > T.giveUp.r || hDead) S.away += dt; else S.away = 0;
      if (S.away > (hDead ? 3 : T.giveUp.t)) {
        S.engaged = false; S.away = 0; ring.visible = false; set('back');
        emit('giveup');
      }
      if (!S.rage && S.hp < S.maxHp * T.rageAt && S.state !== 'flinch' && !/Air$|^combo$|^dash$|Lunge$|^howl$/.test(S.state)) enrage();
    }
    const R = H0.r + 1.5;
    switch (S.state) {
      case 'rest': case 'watch': {
        const near = S.dist < T.noticeR && !hDead;
        if (near && S.state === 'rest') { set('watch'); if (!S.noticed) { S.noticed = true; emit('notice'); sfxAt().apexSnarl220?.(0.6, 1.4); } }
        else if (!near && S.state === 'watch' && S.t > 3) set('rest');
        if (!hDead && !S.hold && (Math.hypot(h.pos.x - bedX, h.pos.z - bedZ) < T.engageR || (S.state === 'watch' && S.dist < T.engageR - 3))) engage('near');
        break;
      }
      case 'back': {
        const m = steer(bedX, bedZ, T.speed.walk, dt, 0.3, T.speed.turn, R + 4);
        gaitV = m / Math.max(1e-3, dt);
        if (Math.hypot(S.x - bedX, S.z - bedZ) < 0.5) {
          const err = turnTo(H0.x, H0.z, dt, T.speed.turn);
          if (err < 0.1) { set('rest'); S.noticed = false; }
        }
        break;
      }
      case 'rise': {
        turnTo(S.hx, S.hz, dt, T.speed.turn);
        if (S.t > 0.8) { set('threat'); sfxAt().apexHowl220?.(1.0, 0.9); emit('roar'); }
        break;
      }
      case 'threat': {
        if (S.t < 0.6) turnTo(S.hx, S.hz, dt, T.speed.turn);
        if (S.t > T.threat.dur) { set('stalk'); S.think = 0.8; }
        break;
      }
      case 'stalk': {
        if (hDead) { gaitV = steer(S.x + fwdX(), S.z + fwdZ(), 0, dt) / Math.max(1e-3, dt); break; }
        S.sideT -= dt;
        if (S.sideT <= 0) { S.sideT = rnd([1.6, 3.2]); S.side = -S.side; }
        const want = S.run ? 2.6 : T.near + 1.4;
        const a = Math.atan2(S.x - S.hx, S.z - S.hz) + S.side * (S.run ? 0.1 : 0.55);
        const tx = S.hx + Math.sin(a) * want, tz = S.hz + Math.cos(a) * want;
        const sp = S.run ? T.speed.run * 0.75 : S.dist > 9 ? T.speed.stalk * 1.6 : T.speed.stalk;
        const m = steer(tx, tz, sp * (S.rage ? T.rage.speed : 1), dt, 0.2, T.speed.turnFight, R);
        gaitV = m / Math.max(1e-3, dt);
        S.think -= dt;
        if (S.run && S.dist < T.choose.far - 1) S.run = false;
        if (S.think <= 0) { S.run = false; choose(); }
        break;
      }
      case 'hopBack': {
        const H = T.hopBack, k = ss(0, H.dur, S.t) - ss(0, H.dur, S.t - dt);
        turnTo(S.hx, S.hz, dt, 2.0);
        move(-fwdX() * H.dist * k, -fwdZ() * H.dist * k, R);
        if (S.t >= H.dur) { burst('dust', S.x, ground(S.x, S.z) + 0.2, S.z, 6, { speed: 2.5, up: 1, spread: 0.8 }); sfxAt().critThump218?.(1.0, true); startPounce(); }
        break;
      }
      case 'pounceTell': {
        const P = T.pounce, tl = P.tell * tellK();
        turnTo(S.hx, S.hz, dt, 2.4);
        if (!S.locked) {
          S.tx = S.hx; S.tz = S.hz;
          if (S.t > tl - 0.3) S.locked = true;
        }
        const dx = S.tx - S.x, dz = S.tz - S.z, dl = Math.hypot(dx, dz) || 1, L = clamp(dl, P.min, P.max);
        S.lx1 = S.x + dx / dl * L; S.lz1 = S.z + dz / dl * L;
        const cl = Math.hypot(S.lx1 - H0.x, S.lz1 - H0.z), rr = H0.r + 1.5;
        if (cl > rr) { S.lx1 = H0.x + (S.lx1 - H0.x) / cl * rr; S.lz1 = H0.z + (S.lz1 - H0.z) / cl * rr; }
        ringMat.opacity = 0.25 + 0.55 * ss(0, tl, S.t);
        ring.position.set(S.lx1, ground(S.lx1, S.lz1) + 0.06, S.lz1);
        ring.scale.set(P.r * 2.1, 1, P.r * 2.1);
        if (S.t >= tl) {
          set('pounceAir');
          S.lx0 = S.x; S.lz0 = S.z; S.ly0 = ground(S.x, S.z); S.ly1 = ground(S.lx1, S.lz1);
          S.facing = Math.atan2(S.lx1 - S.x, S.lz1 - S.z);
          sfxAt().critThump218?.(1.4, false);
          burst('dust', S.x, S.ly0 + 0.2, S.z, 8, { speed: 2.5, up: 1.2, spread: 0.9 });
        }
        break;
      }
      case 'pounceAir': {
        const P = T.pounce, u = clamp(S.t / P.air, 0, 1);
        S.x = lerp(S.lx0, S.lx1, u); S.z = lerp(S.lz0, S.lz1, u);
        if (u >= 1) {
          ring.visible = false;
          sfxAt().apexLand220?.(1.3);
          emit('landing', { x: S.x, z: S.z });
          burst('dust', S.x, S.ly1 + 0.2, S.z, 14, { speed: 4, up: 1.4, spread: 1.0 });
          burst('grit', S.x, S.ly1 + 0.2, S.z, 8, { speed: 4, up: 2.5, spread: 1.0 });
          if (Math.hypot(h.pos.x - S.lx1, h.pos.z - S.lz1) < P.r) hurtHunter(h, P.dmg, true, 'pounce', S.lx0, S.lz0);
          S.cd.pounce = rnd(P.cd); S.rec = P.rec * recK();
          set('pounceRec');
        }
        break;
      }
      case 'pounceRec': case 'comboRec': case 'dashRec': case 'howlRec': {
        if (S.t > S.rec * 0.6) turnTo(S.hx, S.hz, dt, 1.4);
        S.breathT -= dt;
        if (S.breathT <= 0) { S.breathT = 0.55; headPoint(tmp2); burst('vapour', tmp2.x + fwdX() * 0.5, tmp2.y - 0.2, tmp2.z + fwdZ() * 0.5, 2, { speed: 0.6, up: 0.2, spread: 0.3, alpha: 0.5 }); }
        if (S.t > S.rec) { set('stalk'); S.think = rnd(T.think) * recK() * 0.6; }
        break;
      }
      case 'comboTell': {
        turnTo(S.hx, S.hz, dt, 3.0);
        if (S.t >= T.combo.tell * tellK()) { set('combo'); S.ci = 0; S.cPhase = 'strike'; S.cT = 0; sfxAt().apexSwipe220?.(1.1); }
        break;
      }
      case 'combo': {
        const hit = T.combo.hits[S.ci];
        S.cT += dt;
        if (S.cPhase === 'wind') {
          turnTo(S.hx, S.hz, dt, 2.2);
          if (S.cT >= Math.max(0.38, hit.wind * tellK())) { S.cPhase = 'strike'; S.cT = 0; if (hit.kind === 'bite') sfxAt().critSnarl166?.(1.4); else sfxAt().apexSwipe220?.(1.1); }
        } else {
          turnTo(S.hx, S.hz, dt, 1.2);
          if (hit.lunge) { const k = ss(0, hit.at, S.cT) - ss(0, hit.at, S.cT - dt); move(fwdX() * hit.lunge * k, fwdZ() * hit.lunge * k, R); }
          if (!S.hit && S.cT >= hit.at) {
            S.hit = true;
            if (hit.kind === 'bite') sfxAt().apexBite220?.(1.2);
            headPoint(tmp2);
            const range = T.combo.range + (hit.lunge ? 0.6 : 0);
            if (inFront(range, T.combo.arc)) hurtHunter(h, hit.dmg, hit.kind === 'bite', hit.kind, S.x, S.z);
            burst('dust', S.x + fwdX() * 2.2, ground(S.x, S.z) + 0.2, S.z + fwdZ() * 2.2, 4, { speed: 2, up: 0.8, spread: 0.6 });
          }
          if (S.cT >= hit.dur) {
            S.hit = false;
            if (S.ci + 1 < T.combo.hits.length) { S.ci++; S.cPhase = 'wind'; S.cT = 0; if (T.combo.hits[S.ci].kind !== 'bite') sfxAt().apexBark220?.(0.7); }
            else { S.rec = T.combo.rec * recK(); set('comboRec'); }
          }
        }
        break;
      }
      case 'howlTell': {
        turnTo(S.hx, S.hz, dt, 2.0);
        if (S.t >= T.howl.tell * tellK()) { set('howl'); sfxAt().apexHowl220?.(1.35, 1.3); emit('roar'); }
        break;
      }
      case 'howl': {
        const W = T.howl;
        if (!S.hit && S.t >= 0.12) {
          S.hit = true; S.howls++;
          emit('howlBurst', { x: S.x, z: S.z });
          if (S.dist < W.r) hurtHunter(h, W.dmg, true, 'howl', S.x, S.z);
          if (!S.called && S.hp < S.maxHp * W.callAt) { S.called = true; emit('call', { n: W.wolves }); }
        }
        if (S.t >= W.dur) { S.cd.howl = rnd(W.cd); S.rec = W.rec * recK(); set('howlRec'); }
        break;
      }
      case 'dashTell': {
        turnTo(S.hx, S.hz, dt, 2.4);
        if (S.t >= T.dash.tell * tellK()) {
          set('dash');
          S.dashCx = S.hx; S.dashCz = S.hz;
          S.dashR = clamp(S.dist, 4.5, T.dash.r + 1);
          S.dashA = Math.atan2(S.x - S.hx, S.z - S.hz);
          S.dashLeft = T.dash.sweep;
          sfxAt().critThump218?.(1.2, false);
        }
        break;
      }
      case 'dash': {
        const D = T.dash, sp = D.speed * (S.rage ? T.rage.speed : 1);
        S.dashCx += (S.hx - S.dashCx) * Math.min(1, dt * 3); S.dashCz += (S.hz - S.dashCz) * Math.min(1, dt * 3);
        S.dashR += (D.r - S.dashR) * Math.min(1, dt * 2);
        const da = sp * dt / Math.max(2, S.dashR);
        S.dashA += S.dashS * da; S.dashLeft -= da;
        const tx = S.dashCx + Math.sin(S.dashA) * S.dashR, tz = S.dashCz + Math.cos(S.dashA) * S.dashR;
        const m = steer(tx, tz, sp, dt, 0, 9, R);
        gaitV = m / Math.max(1e-3, dt);
        S.stepT -= dt;
        if (S.stepT <= 0) { S.stepT = 0.16; burst('dust', S.x, ground(S.x, S.z) + 0.15, S.z, 2, { speed: 1.5, up: 0.6, spread: 0.5 }); sfxAt().critThump218?.(0.55, true); }
        if (S.dashLeft <= 0 || S.t > 2.2) { set('dashTurn'); sfxAt().critSnarl166?.(1.5); burst('dust', S.x, ground(S.x, S.z) + 0.2, S.z, 8, { speed: 3, up: 1, spread: 0.8 }); emit('tell', { kind: 'dashTurn' }); }
        break;
      }
      case 'dashTurn': {
        S.vCur = Math.max(0, S.vCur - dt * 18);
        move(fwdX() * S.vCur * dt, fwdZ() * S.vCur * dt, R);
        turnTo(S.hx, S.hz, dt, 6);
        if (S.t >= Math.max(0.42, T.dash.skid * tellK())) { set('dashLunge'); S.lx0 = S.x; S.lz0 = S.z; sfxAt().apexBite220?.(0.6); }
        break;
      }
      case 'dashLunge': {
        const D = T.dash, dur = 0.38;
        const k = ss(0, dur, S.t) - ss(0, dur, S.t - dt);
        move(fwdX() * D.lunge * k, fwdZ() * D.lunge * k, R);
        if (!S.hit && S.t >= 0.24) {
          S.hit = true; sfxAt().apexBite220?.(1.2);
          if (inFront(3.0, 1.0)) hurtHunter(h, D.dmg, false, 'dashBite', S.x, S.z);
        }
        if (S.t >= dur + 0.12) { S.cd.dash = rnd(D.cd); S.rec = D.rec * recK(); set('dashRec'); }
        break;
      }
      case 'flinch': {
        if (S.t > T.flinch) { set('stalk'); S.think = 0.5; }
        break;
      }
    }
    if (S.engaged && !hDead && S.state !== 'pounceAir' && S.state !== 'back') keepIn(R);
    pose(dt, gaitV);
    return ev;
  }
  const cur = { sit: 1, crouch: 0, bodyP: 0, bodyR: 0, bodyY: 0, headP: 0, headY: 0, headR: 0, jaw: 0, tailP: 0, tailY: 0, fl: 0, fr: 0, bl: 0, br: 0, flz: 0, frz: 0, air: 0, y: 0, dead: 0 };
  const tgt = { ...cur };
  const LEG_L = 0.4;
  function pose(dt, v) {
    const st = S.state, t = S.t, Tg = tgt;
    for (const k in Tg) Tg[k] = 0;
    let rate = 7;
    const sp = clamp(fin(v), 0, 14) + clamp(S.moveK, 0, 3) * 0.8;
    const gallop = sp > 5;
    const amp = clamp(0.12 + sp * 0.055, 0.12, 0.62) * ss(0.05, 0.4, sp);
    const om = sp > 0.05 ? sp * Math.PI / (2 * LEG_L * K * Math.max(0.12, amp)) : 0;
    S.gait = (S.gait + om * dt) % (TAU * 1000);
    const g = S.gait;
    const sw = (o) => amp * Math.sin(g + o);
    if (gallop) { Tg.fl = sw(0); Tg.fr = sw(0.35); Tg.bl = sw(Math.PI); Tg.br = sw(Math.PI + 0.35); Tg.bodyP = 0.06 * Math.sin(g + 0.5); }
    else { Tg.fl = sw(0); Tg.br = sw(0); Tg.fr = sw(Math.PI); Tg.bl = sw(Math.PI); Tg.bodyR = 0.025 * Math.sin(g) * ss(0.1, 1, sp); }
    Tg.y = -0.018 * Math.abs(Math.sin(g)) * ss(0.1, 1, sp);
    Tg.tailP = -0.15 - (gallop ? 0.25 : 0); Tg.tailY = 0.12 * Math.sin(g * 0.5) * ss(0.1, 1, sp);
    const look = clamp(S.ang, -0.7, 0.7);
    if (st === 'rest' || st === 'watch') {
      Tg.sit = 1; Tg.headP = -0.05 + 0.04 * Math.sin(S.clock * 0.7); Tg.tailP = 0.55;
      Tg.headY = st === 'watch' ? look * 0.9 : 0.25 * Math.sin(S.clock * 0.23) * Math.sin(S.clock * 0.11);
      rate = 3;
    } else if (st === 'rise') {
      Tg.sit = 1 - ss(0.1, 0.75, t); Tg.headP = 0.25; Tg.headY = look * 0.6; Tg.jaw = 0.12; rate = 6;
    } else if (st === 'threat') {
      const up = ss(0.6, 1.0, t) * (1 - ss(T.threat.dur - 0.4, T.threat.dur, t));
      Tg.crouch = 0.35 * (1 - up); Tg.headP = lerp(0.35, -0.45, up); Tg.jaw = lerp(0.14, 0.24, up); Tg.tailP = lerp(0.2, -0.3, up); Tg.sit = 0.9 * up;
      Tg.headY = look * 0.5 * (1 - up); rate = 5;
    } else if (st === 'stalk') {
      Tg.headP = 0.18; Tg.headY = look * 0.8; Tg.jaw = 0.06 + (S.rage ? 0.08 : 0); Tg.crouch = 0.12;
      Tg.tailP += S.rage ? -0.25 : 0.1;
    } else if (st === 'pounceTell') {
      const k = ss(0, 0.35, t);
      Tg.crouch = 1.35 * k; Tg.bodyP = 0.1 * k; Tg.headP = 0.2 * k; Tg.headY = look * 0.6; Tg.jaw = 0.2 * k; Tg.tailP = 0.45 * k;
      Tg.bodyR = 0.02 * Math.sin(t * 30) * k;
      rate = 10;
    } else if (st === 'hopBack') {
      const u = clamp(t / T.hopBack.dur, 0, 1);
      Tg.fl = -0.55 * Math.sin(Math.PI * u); Tg.fr = -0.6 * Math.sin(Math.PI * u); Tg.bl = 0.35; Tg.br = 0.4; Tg.bodyP = -0.14 * Math.sin(Math.PI * u);
      Tg.headP = 0.2; Tg.headY = look * 0.6; Tg.jaw = 0.2; Tg.crouch = 0.3 * u; Tg.tailP = 0.2; rate = 14;
    } else if (st === 'pounceAir') {
      const u = clamp(t / T.pounce.air, 0, 1);
      Tg.air = u; Tg.fl = -1.0; Tg.fr = -1.05; Tg.bl = 0.95; Tg.br = 1.0; Tg.bodyP = lerp(-0.22, 0.24, u); Tg.headP = lerp(-0.1, 0.25, u); Tg.jaw = 0.42; Tg.tailP = -0.3;
      rate = 14;
    } else if (/Rec$/.test(st)) {
      const pant = Math.sin(S.clock * 9);
      Tg.headP = 0.42 + 0.03 * pant; Tg.jaw = 0.26 + 0.07 * pant; Tg.crouch = 0.22; Tg.y = -0.006 * pant; Tg.tailP = 0.4;
      Tg.flz = -0.08; Tg.frz = 0.08; Tg.headY = 0.35 * Math.sin(S.clock * 0.9) * (st === 'comboRec' ? 1 : 0.4);
      if (st === 'comboRec' && t < 0.6) Tg.headR = 0.35 * Math.sin(t * 22) * (1 - t / 0.6);
      rate = 6;
    } else if (st === 'comboTell') {
      const k = ss(0, 0.3, t);
      Tg.fr = -1.25 * k; Tg.frz = 0.25 * k; Tg.bodyR = -0.1 * k; Tg.bodyP = -0.12 * k; Tg.headP = -0.1 * k; Tg.headY = look * 0.5; Tg.jaw = 0.32 * k; Tg.crouch = 0.1;
      rate = 12;
    } else if (st === 'combo') {
      const hit = T.combo.hits[S.ci], c = S.cT, wnd = S.cPhase === 'wind';
      const k = wnd ? ss(0, 0.25, c) : 1, u = wnd ? 0 : ss(0, hit.at * 1.4, c);
      if (hit.kind === 'clawR') { Tg.fr = lerp(-1.25, 0.35, u); Tg.frz = lerp(0.25, -0.5, u); Tg.bodyR = lerp(-0.1, 0.12, u); Tg.bodyP = lerp(-0.12, 0.08, u); Tg.headY = lerp(0.2, -0.3, u); }
      else if (hit.kind === 'clawL') { Tg.fl = lerp(-1.25 * k, 0.35, u); Tg.flz = lerp(-0.25 * k, 0.5, u); Tg.bodyR = lerp(0.1 * k, -0.12, u); Tg.bodyP = lerp(-0.12 * k, 0.08, u); Tg.headY = lerp(-0.2 * k, 0.3, u); }
      else { Tg.headP = wnd ? -0.35 * k : lerp(-0.35, 0.3, u); Tg.jaw = wnd ? 0.55 * k : (c < hit.at ? 0.6 : 0.05); Tg.crouch = wnd ? 0.3 * k : 0; Tg.bodyP = wnd ? -0.05 : 0.12 * u; Tg.fl = wnd ? 0 : -0.35 * u; Tg.fr = wnd ? 0 : -0.35 * u; }
      if (hit.kind !== 'bite') Tg.jaw = 0.3;
      rate = 16;
    } else if (st === 'howlTell' || st === 'howl') {
      const k = st === 'howl' ? 1 : ss(0, T.howl.tell * tellK(), t);
      Tg.sit = 1.05 * k; Tg.headP = lerp(0.1, APEX221.howl.head, k); Tg.bodyP = APEX221.howl.body * k; Tg.jaw = st === 'howl' ? 0.22 + 0.03 * Math.sin(t * 13) : 0.06; Tg.tailP = 0.5 * k;
      if (st === 'howl') Tg.headR = 0.03 * Math.sin(t * 17);
      rate = st === 'howl' ? 8 : 5;
    } else if (st === 'dashTell') {
      Tg.crouch = 0.45; Tg.headP = 0.45; Tg.headY = look * 0.5; Tg.jaw = 0.1; Tg.tailP = 0.1;
      Tg.fr = 0.55 * Math.sin(t * 14) * ss(0, 0.15, t); rate = 12;
    } else if (st === 'dash') {
      Tg.crouch = 0.3; Tg.headP = 0.25; Tg.headY = -S.dashS * 0.5; Tg.bodyR = -S.dashS * 0.12; Tg.jaw = 0.2; Tg.tailP = -0.35; rate = 10;
    } else if (st === 'dashTurn') {
      Tg.crouch = 0.5; Tg.headP = 0.3; Tg.headY = look; Tg.jaw = 0.45; Tg.fl = -0.5; Tg.fr = -0.5; Tg.bodyR = S.dashS * 0.15; rate = 12;
    } else if (st === 'dashLunge') {
      const u = ss(0, 0.26, t);
      Tg.headP = lerp(0.1, 0.3, u); Tg.jaw = t < 0.24 ? 0.6 : 0.05; Tg.fl = -0.7 * u; Tg.fr = -0.75 * u; Tg.bl = 0.6 * u; Tg.br = 0.6 * u; Tg.bodyP = 0.08 * u; rate = 16;
    } else if (st === 'flinch') {
      const k = 1 - ss(0, T.flinch, t);
      Tg.headY = S.side * 0.5 * k; Tg.headP = -0.25 * k; Tg.bodyR = S.side * 0.14 * k; Tg.crouch = 0.25 * k; Tg.jaw = 0.4 * k; rate = 12;
    } else if (st === 'back') {
      Tg.headP = 0.15; Tg.tailP = 0.25;
    }
    if (!S.alive) {
      const k = ss(0, 1.1, S.deadT);
      for (const kk in Tg) Tg[kk] = 0;
      Tg.dead = k; Tg.headP = 0.25 * k; Tg.jaw = 0.22 * k; Tg.tailP = 0.6 * k; Tg.fl = -0.25 * k; Tg.fr = -0.15 * k; Tg.bl = 0.2 * k; Tg.br = 0.3 * k;
      rate = 5;
    }
    const e = 1 - Math.exp(-rate * Math.max(0, dt));
    for (const k in cur) { const nv = cur[k] + (Tg[k] - cur[k]) * e; cur[k] = Number.isFinite(nv) ? nv : Tg[k]; }
    if (st === 'combo' || st === 'pounceAir' || st === 'dashLunge') { const e2 = 1 - Math.exp(-22 * dt); for (const k of ['fl', 'fr', 'flz', 'frz', 'headP', 'jaw']) cur[k] += (Tg[k] - cur[k]) * e2; }
    applyPose();
  }
  function applyPose() {
    const c = cur, B = rest.Body;
    const sitP = -0.5 * c.sit, sitY = -0.115 * c.sit;
    const crY = -0.1 * c.crouch, crF = -0.55 * c.crouch, crB = 0.6 * c.crouch;
    const bodyP = c.bodyP + sitP + 0.06 * c.crouch;
    const jolt = S.jolt * 0.06;
    const deadR = c.dead * 1.42, deadY = -0.38 * c.dead;
    N.Body.position.set(B.p.x, B.p.y + sitY + crY + c.y + deadY, B.p.z);
    N.Body.rotation.set(B.r.x + bodyP - jolt, B.r.y, B.r.z + c.bodyR + deadR);
    if (N.Head) N.Head.rotation.set(rest.Head.r.x + c.headP + jolt * 2, rest.Head.r.y + c.headY, rest.Head.r.z + c.headR);
    if (N.Jaw) N.Jaw.rotation.set(rest.Jaw.r.x + clamp(c.jaw, -0.05, 0.75), rest.Jaw.r.y, rest.Jaw.r.z);
    const nk = neck221.mesh;
    if (nk && N.Head) {
      const NK = APEX221.neck, lift = ss(NK.lift[0], NK.lift[1], -(c.headP + bodyP));
      nk.visible = lift > 0.02 && c.dead < 0.5;
      if (nk.visible) {
        N.Head.updateMatrix();
        const b = neck221.p.copy(neck221.b).applyMatrix4(N.Head.matrix), dir = neck221.dir.subVectors(b, neck221.a);
        const len = dir.length();
        if (len > 1e-4 && Number.isFinite(len)) {
          dir.divideScalar(len);
          nk.position.copy(neck221.a).add(b).multiplyScalar(0.5);
          const X = neck221.X.set(1, 0, 0).addScaledVector(dir, -dir.x).normalize(), Z = neck221.Z.crossVectors(X, dir);
          nk.quaternion.setFromRotationMatrix(neck221.M.makeBasis(X, dir, Z));
          const r = (0.55 + 0.45 * lift) * NK.grow;
          nk.scale.set(neck221.rx * r, len / 2 + neck221.ry * 0.35, neck221.ry * r);
        } else nk.visible = false;
      }
    }
    if (N.Tail) N.Tail.rotation.set(rest.Tail.r.x + c.tailP + 0.45 * c.sit, rest.Tail.r.y + c.tailY, rest.Tail.r.z);
    const legSet = (n, a, z) => { const L = N[n]; if (L) L.rotation.set(rest[n].r.x + a - bodyP, rest[n].r.y, rest[n].r.z + z); };
    legSet('LegFL', c.fl + crF + 0.12 * c.sit, c.flz);
    legSet('LegFR', c.fr + crF + 0.12 * c.sit, c.frz);
    legSet('LegBL', c.bl + crB - 1.2 * c.sit, -0.12 * c.sit);
    legSet('LegBR', c.br + crB - 1.2 * c.sit, 0.12 * c.sit);
    let y = ground(S.x, S.z);
    if (S.state === 'pounceAir') { const u = clamp(S.t / T.pounce.air, 0, 1); y = lerp(S.ly0, S.ly1, u) + 4 * T.pounce.apex * u * (1 - u); }
    else if (S.state === 'hopBack') { const u = clamp(S.t / T.hopBack.dur, 0, 1); y += 4 * T.hopBack.up * u * (1 - u); }
    S.y = y;
    root.position.set(S.x, y, S.z);
    root.rotation.set(0, S.facing, 0);
    for (const m of hides) flashSet235(m, S.flash, 0.32, 0.288, 0.272);
    eyeMat.opacity = S.alive && S.rage ? 0.85 : S.alive && S.engaged ? 0.25 : 0;
  }
  function headPoint(out) { if (!headS) return out.set(S.x, S.y + 2.6, S.z); headS.node.updateWorldMatrix(true, false); return out.copy(headS.l).applyMatrix4(headS.node.matrixWorld); }
  function reset(full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.x = bedX; S.z = bedZ; S.facing = Math.atan2(H0.x - bedX, H0.z - bedZ);
    S.hp = kept ? S.keep : S.maxHp;
    if (!kept) S.rage = false;
    S.alive = true; S.engaged = false; S.away = 0; S.stagger = 0; S.deadT = 0; S.dropped = false; S.flash = 0; S.jolt = 0; S.head = false;
    S.noticed = false; S.called = false; S.vCur = 0;
    ring.visible = false;
    root.visible = true;
    cur.sit = 1; cur.dead = 0;
    set('rest');
  }
  const TELLS = new Set(['hopBack', 'pounceTell', 'comboTell', 'howlTell', 'dashTell', 'dashTurn', 'threat']);
  const wolf = {
    T, root, state: S, events: ev, spheres,
    get name() { return T.name; },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; }, get pos() { return root.position; },
    get fighting() { return S.alive && S.engaged; },
    get dead() { return !S.alive; },
    get rage() { return S.rage; },
    get telling() { return S.alive && S.engaged && (TELLS.has(S.state) || (S.state === 'combo' && S.cPhase === 'wind')) ? S.state : ''; },
    get opening() { return S.alive && S.engaged && /Rec$|^howl$|^flinch$/.test(S.state); },
    update, reset,
    hurtSpheres() {
      if (!S.alive) return [];
      root.updateMatrixWorld(true);
      for (const s of spheres) s.c.copy(s.l).applyMatrix4(s.node.matrixWorld);
      return spheres;
    },
    capsule() {
      if (!root.visible) return null;
      const fx = fwdX(), fz = fwdZ(), sit = cur.sit;
      const front = (S.alive ? 1.25 : 0.9) - 0.4 * sit, back = S.alive ? 1.15 - 0.3 * sit : 1.2;
      cap.ax = S.x + fx * front; cap.az = S.z + fz * front; cap.bx = S.x - fx * back; cap.bz = S.z - fz * back;
      cap.r = S.alive ? 0.78 : 0.85;
      return cap;
    },
    lockPoint(out) { if (!S.alive) return null; chestS.node.updateWorldMatrix(true, false); return out.copy(chestS.l).applyMatrix4(chestS.node.matrixWorld); },
    headPoint,
    hitMul(s, fromPos) {
      let m = 1;
      if (s.leg) m *= T.mul.leg;
      if (s.chest && S.state === 'howl') m *= T.mul.throat;
      if (!s.head && wolf.isBack(fromPos)) m *= T.mul.back;
      return m;
    },
    isBack(fromPos) { return !!fromPos && Number.isFinite(fromPos.x + fromPos.z) && Math.abs(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) > T.mul.backAng; },
    takeHit(dmg, fromPos, part = {}, charge = 0) {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      const out = { dmg };
      if (!S.engaged) engage('struck');
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.max(S.jolt, Math.min(1, 0.35 + dmg / 140));
      S.lastHurt = S.clock;
      if (S.hp <= 0) {
        S.alive = false; S.engaged = false; S.kills++; S.head = !!part.head; S.deadT = 0;
        ring.visible = false;
        set('dead');
        sfxAt().apexDie220?.(1);
        out.killed = true; return out;
      }
      S.stagger += dmg * (0.6 + 0.4 * fin(charge));
      if (S.stagger >= T.staggerAt && S.sinceStag > 2 && /^(stalk|pounceTell|comboTell|dashTell|dashTurn|howlTell)$|Rec$/.test(S.state)) {
        S.stagger = 0; S.sinceStag = 0;
        const sa = fromPos && Number.isFinite(fromPos.x + fromPos.z) ? Math.sign(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) : 0;
        S.side = sa || 1;
        ring.visible = false;
        set('flinch'); sfxAt().critSnarl166?.(0.9);
        out.staggered = true;
      }
      return out;
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      return { state: S.state, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), y: f(S.y), z: f(S.z), facing: f(S.facing), dist: f(S.dist), ang: f(S.ang), hc: f(S.hc),
        engaged: S.engaged, alive: S.alive, rage: S.rage, called: S.called, howls: S.howls, kills: S.kills, outing: S.outing, keep: Math.round(S.keep || 0), cd: { pounce: f(S.cd.pounce), howl: f(S.cd.howl), dash: f(S.cd.dash) }, ci: S.ci, phase: S.cPhase };
    },
    force(state) {
      if (!S.alive) return 'dead';
      if (state === 'engage') { engage('test'); return S.state; }
      if (!S.engaged) { S.engaged = true; S.outing++; }
      if (state === 'pounceTell') startPounce();
      else if (state === 'comboTell') startCombo();
      else if (state === 'howlTell') startHowl();
      else if (state === 'dashTell') startDash();
      else if (state === 'rage') { S.hp = Math.min(S.hp, Math.floor(S.maxHp * T.rageAt) - 1); enrage(); }
      else set(state);
      return S.state;
    },
    poseNow() { return { ...cur }; },
  };
  reset(true);
  pose(0, 0); for (let i = 0; i < 4; i++) pose(0.5, 0);
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, staggers: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [], last: null, chainMax: 1 };
  const KILL_KEYS = ['fightT', 'hits', 'dmg', 'taken', 'hitsTaken', 'dodged', 'deaths', 'staggers'];
  const killBase = {};
  for (const n of KILL_KEYS) killBase[n] = 0;
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, beat: 0, beatAcc: 0, beatAt: -99, wasDead: false, died: false, packT: 0, campDone: true, mistT: 0, mistOn: true, wolves: [], hinted: new Set(),
    fell: false, homeKept: false, grace: graceState223() };
  const campZ = d.LAYOUT.gateZ - 3;
  const contact = new THREE.Vector3(), sweep = new THREE.Vector3(), bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3();
  const lensCap = { opt: { lateral: true, side: 1 }, pushes: 0 };
  const sepOpt = { maxStep: 0.2 };
  const chain = d.chain || chainState();
  const BEAT = { letGo: 0.35, rate: 4.5, grace: 1.2, len: 2.4 };
  function bladeContact(best) {
    hunter.bladePoints(bA, bB);
    bA.lerp(bB, 0.35);
    bS.subVectors(bB, bA);
    const l2 = bS.lengthSq();
    if (!(l2 > 1e-8)) return false;
    const u = Math.max(0, Math.min(1, bP.subVectors(best.c, bA).dot(bS) / l2));
    bP.copy(bA).addScaledVector(bS, u).sub(best.c);
    const dl = bP.length();
    if (!(dl > 1e-4) || dl - best.r > 1.2) return false;
    contact.copy(best.c).addScaledVector(bP, Math.min(dl, best.r * 0.85) / dl);
    return Number.isFinite(contact.x + contact.y + contact.z);
  }
  function swing(charge, reach, opt = {}) {
    if (!S.alive || !root.visible) return false;
    const Hh = hunter;
    if (Math.hypot(S.x - Hh.pos.x, S.z - Hh.pos.z) > reach + 6) return false;
    let best = null, bs = 0;
    for (const s of wolf.hurtSpheres()) {
      if (Math.abs(s.c.y - (Hh.pos.y + 0.9)) > 2.4) continue;
      const dx = s.c.x - Hh.pos.x, dz = s.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.35 : 0) + (s.leg ? 0.25 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    const beast = d.beast;
    if (beast && beast.alive && beast.root.visible && beast.pos.distanceTo(Hh.pos) + 1 < Math.hypot(S.x - Hh.pos.x, S.z - Hh.pos.z) - 2) return false;
    const w = Hh.weaponId, lv = d.levelOf(w);
    const back = wolf.isBack(Hh.pos) && !best.head;
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head, level: lv }) * wolf.hitMul(best, Hh.pos) * (opt.dmgMul ?? 1)));
    const res = wolf.takeHit(dmg, Hh.pos, best, charge, w);
    const dealt = Number.isFinite(res.dmg) ? res.dmg : dmg;
    if (!bladeContact(best)) {
      contact.copy(Hh.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const fwd = Hh.forward(tmp2);
    sweep.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (res.staggered ? 0.06 : 0);
    if (back) G.hitstop *= 0.85;
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) * (back ? 0.8 : 1) + (res.staggered ? 0.3 : 0));
    cam.fovPunch = C.fov + C.fovCharge * charge + (res.staggered ? 1.6 : 0);
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweep.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || !!res.staggered);
    const P = particles;
    P.burst('blood', contact, 4 + Math.round(charge * 8), { speed: 4.2 + charge * 2, up: 2.2, spread: 0.45, dir: tmp.copy(sweep).setY(0.5) });
    P.burst('mist', contact, 2 + Math.round(charge * 2), { speed: 1, up: 0.4, spread: 0.4, size: 0.7 });
    P.burst('snort', contact, 1 + Math.round(charge * 2), { speed: 1.2, up: 0.6, spread: 0.5, size: 0.22 });
    if (back && (charge > 0.3 || Math.random() < 0.3)) d.addFloat('毛が厚い', tmp.copy(contact).setY(contact.y + 1.0), '');
    if (charge >= 0.5 || res.killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    Hh.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dealt), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head));
    if (res.staggered) { tally.staggers++; d.addFloat('怯んだ！', tmp.set(S.x, S.y + 3.2, S.z), 'head'); }
    if (best.chest && S.state === 'howl') d.addFloat('喉', tmp.set(S.x, S.y + 3.4, S.z), '');
    tally.hits++; tally.dmg += dealt;
    d.log(`apex220 hit ${dealt} c=${charge.toFixed(2)} ${best.part}${back ? ' back' : ''} hp=${Math.round(S.hp)} ${S.state}${res.staggered ? ' STAGGER' : ''}`);
    fx233Hit('apex', contact, sweep, charge, (best.head ? 1 : 0) | (res.killed ? 2 : 0) | (res.staggered ? 4 : 0) | (back ? 8 : 0));
    if (res.killed) onKill();
    return true;
  }
  function onKill() {
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    st.killT = st.clock;
    const k = {};
    for (const n of KILL_KEYS) { k[n] = +(tally[n] - killBase[n]).toFixed(1); killBase[n] = tally[n]; }
    tally.kills.push({ ...k, t: k.fightT, weapon: hunter.weaponId, rage: S.rage, head: S.head });
    tally.last = tally.kills[tally.kills.length - 1];
    setTimeout(() => { d.banner('討伐', T.name + 'を仕留めた', 2.2); $('banner')?.classList.add('kill'); }, 700);
    try { d.onKill?.('apex', { rage: S.rage, head: S.head }); } catch (e) { console.warn('[apex220] onKill', e); }
    callOff();
    d.log('apex220 killed ' + JSON.stringify(tally.last));
  }
  function wolvesFlee(r) {
    const cr = d.critters?.();
    if (!cr || !cr.list) return 0;
    let n = 0;
    for (const c of cr.list) if (c.alive && !c.gone && (c.kind === 'wolf' || c.kind === 'bear') && Math.hypot(c.x - S.x, c.z - S.z) < r && c.state !== 'flee') { cr.force(c.id, 'flee'); n++; }
    return n;
  }
  function callPack(n) {
    const cr = d.critters?.();
    if (!cr || !cr.spawn) return;
    const a = Math.atan2(S.x - hunter.pos.x, S.z - hunter.pos.z), R = H0.r - 0.5;
    const x = H0.x + Math.sin(a) * R, z = H0.z + Math.cos(a) * R;
    const pk = cr.spawn('wolf', x, z, n, 1.6, 9);
    if (pk && pk.members) for (const m of pk.members) { st.wolves.push(m); m.apex220 = true; }
    st.packT = T.howl.packFor;
    d.log('apex220 calls the pack: ' + (pk && pk.members ? pk.members.length : 0) + ' wolves at ' + x.toFixed(1) + ',' + z.toFixed(1));
  }
  function callOff() {
    const cr = d.critters?.();
    if (cr) for (const m of st.wolves) if (m.alive && !m.gone) cr.force(m.id, 'flee');
    st.wolves.length = 0;
    wolvesFlee(40);
  }
  function placeDrops(e) {
    const first = !G.owned.includes('makami') && !(G.inv.makamiFang > 0) && !G.loot.some((l) => l.id === 'makamiFang');
    const ids = rollApexDrops(first, { head: e.head });
    const base = Math.atan2(hunter.pos.x - e.x, hunter.pos.z - e.z), D = T.drop;
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2, r = D.r[0] + Math.random() * (D.r[1] - D.r[0]);
      const to = new THREE.Vector3(e.x + Math.sin(a) * r, 0, e.z + Math.cos(a) * r);
      const dc = Math.hypot(to.x - H0.x, to.z - H0.z);
      if (dc > H0.r) { to.x = H0.x + (to.x - H0.x) / dc * H0.r; to.z = H0.z + (to.z - H0.z) / dc * H0.r; }
      d.resolveLootSpot(to);
      to.y = ground(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(e.x, S.y + 1.4, e.z), to, -i * 0.12, false);
    });
    d.saveGame('apex220 drops');
    d.log('apex220 drops ' + ids.join(','));
  }
  function tick(dt) {
    st.clock += dt;
    st.mistT -= dt;
    if (st.mistT <= 0) {
      st.mistT = 0.5;
      const c = camera.position, on = Math.hypot(c.x - H0.x, c.z - H0.z) < T.mist.showR;
      if (on !== st.mistOn) { st.mistOn = on; for (const m of mists) m.visible = on; }
      root.visible = Math.hypot(c.x - S.x, c.z - S.z) < 160 || S.engaged;
    }
    if (st.mistOn) {
      const c = camera.position, E = T.mist.edge;
      for (const m of mists) {
        const b = m.userData.base, tt = st.clock * T.mist.drift + b.ph;
        m.position.x = b.x + Math.sin(tt) * 1.2; m.position.z = b.z + Math.cos(tt * 0.8) * 1.2;
        m.rotation.y += b.spin * dt;
        const el = (c.y - b.y) / Math.max(1, Math.hypot(c.x - m.position.x, c.z - m.position.z));
        const k = b.op * (0.75 + 0.25 * Math.sin(tt * 2.3)) * ss(E[0], E[1], el);
        m.material.opacity = Number.isFinite(k) ? k : 0;
      }
    }
    if (st.beat > 0) {
      st.beat -= dt;
      if (st.clock - st.beatAt < BEAT.grace) st.beatAcc = cam.turnAcc || 0;
      const turned = (cam.turnAcc || 0) - (Number.isFinite(st.beatAcc) ? st.beatAcc : (cam.turnAcc || 0));
      if (turned > BEAT.letGo) st.beat = 0;
      else if (dt > 0 && !cam.lock) {
        const want = Math.atan2(hunter.pos.x - S.x, hunter.pos.z - S.z), e = wrap(want - cam.yaw - (cam.occSwing || 0)), r = BEAT.rate * dt;
        if (Number.isFinite(e)) cam.yaw += Math.max(-r, Math.min(r, e * Math.min(1, dt * 4)));
      }
    }
    if (st.wolves.length && st.packT > 0) { st.packT -= dt; if (st.packT <= 0) { callOff(); d.log('apex220 the pack slinks off'); } }
    const was = S.engaged && S.alive, wasDown = st.wasDead;
    S.hold = busy223('apex') || graceHolds223(st.grace, dt, hunter.pos.x, hunter.pos.z) || firstHeld235();
    const evs = wolf.update(dt, hunter);
    if (S.engaged && S.alive) { tally.fightT += dt; if (!was) tally.fights++; }
    for (const e of evs) {
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt();
        G.hitstop = 0.1; G.hitShake = 0.001;
        cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.85 : 0.5));
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        particles.burst('dust', tmp.copy(hunter.pos).setY(hunter.pos.y + 0.4), 10, { speed: 3, up: 2 });
        if (e.heavy && hunter.knock) hunter.knock.multiplyScalar(1.2);
        tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        d.log(`apex220 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'notice') {
        if (!st.shown) { st.shown = true; d.banner(T.name, '杉の窪地の祠の前に、人の倍の背丈の白い狼が座っている', 2.8); }
        d.log('apex220 notices the hunter');
      } else if (e.type === 'engage') {
        d.banner(T.name, e.why === 'struck' ? '狼の主が怒って立ち上がる' : '狼の主が立ち上がる', 2.4);
        st.beat = BEAT.len; st.beatAt = st.clock; st.beatAcc = cam.turnAcc || 0;
        const n = wolvesFlee(45);
        d.log('apex220 engages (' + e.why + ')' + (n ? ', ' + n + ' wolves / bears flee' : ''));
      } else if (e.type === 'rage') {
        d.banner(T.name, '怒り狂う。目が燃え、予兆が短くなった', 2.2);
        d.log('apex220 enraged at hp ' + Math.round(S.hp));
      } else if (e.type === 'roar') { cam.trauma = Math.max(cam.trauma, 0.4); cam.fovPunch = Math.max(cam.fovPunch || 0, 2.2); }
      else if (e.type === 'howlBurst') {
        d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.15, e.z), 2.2, 0xd8dde2);
        particles.burst('dust', tmp.set(e.x, ground(e.x, e.z) + 0.2, e.z), 12, { speed: 5, up: 0.6, spread: 1.2 });
        if (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 12) cam.trauma = Math.min(1, cam.trauma + 0.3);
      } else if (e.type === 'call') { callPack(e.n); d.addFloat('群れを呼んだ', tmp.set(S.x, S.y + 3.6, S.z), 'head'); }
      else if (e.type === 'landing') { cam.trauma = Math.min(1, cam.trauma + (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 9 ? 0.45 : 0.15)); d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.1, e.z), 1.7, 0x9a9488); }
      else if (e.type === 'giveup') { tally.giveUps++; if (e.dead) { st.fell = true; tally.deaths++; } callOff(); d.addFloat(T.name + 'は祠へ戻った', tmp.set(S.x, S.y + 3, S.z), ''); d.log('apex220 gives up' + (e.dead ? ' (the hunter fell)' : '') + ', hp kept ' + Math.round(S.hp)); S.keep = S.hp; }
      else if (e.type === 'drops') placeDrops(e);
    }
    if (hunter.state === 'dead' && !st.wasDead && S.engaged) tally.deaths++;
    st.wasDead = hunter.state === 'dead';
    const cp = wolf.capsule();
    if (cp && S.alive) {
      if (capsuleClear(hunter.pos, 0.38, cp) < 0 && hunter.state !== 'dead' && S.state !== 'pounceAir') {
        const ox = hunter.pos.x, oz = hunter.pos.z;
        sepOpt.maxStep = 7 * dt;
        capsulePush(hunter.pos, 0.38, cp, sepOpt);
        const ny = heightAt(hunter.pos.x, hunter.pos.z);
        if (!Number.isFinite(hunter.pos.x + hunter.pos.z + ny)) { hunter.pos.x = ox; hunter.pos.z = oz; } else if (!airHold239(hunter)) hunter.pos.y = ny;
      }
      const cr = d.critters?.();
      if (cr && cr.list) for (const c of cr.list) if (c.alive && Math.abs(c.x - S.x) < 5 && Math.abs(c.z - S.z) < 5 && capsuleClear(c, 0.45, cp) < 0) capsulePush(c, 0.45, cp, {});
    }
    if (BOSS223.on && wasDown && hunter.state !== 'dead') {
      if (st.fell && S.alive) { callOff(); S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); wolf.reset(false); st.homeKept = true; d.log('apex220 back at the shrine after the fall, wounds kept: hp ' + Math.round(S.hp)); }
      st.fell = false;
      graceStart223(st.grace, hunter.pos.x, hunter.pos.z);
    }
    fight223('apex', S.alive && S.engaged);
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        callOff();
        if (st.died && S.alive) { st.died = false; if (!st.homeKept) S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); st.homeKept = false; wolf.reset(false); d.log('apex220 back at the shrine, wounds kept: hp ' + Math.round(S.hp)); }
        else { st.died = false; st.homeKept = false; wolf.reset(true); d.log('apex220 at the shrine again for the next outing'); }
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.campDone = false;
  }
  function bossHud(dt) {
    const el = $('boss');
    if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const hd = Math.hypot(S.x - hunter.pos.x, S.z - hunter.pos.z);
    const own = hd < 45 && ((S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3));
    if (st.bar === 'apex' && !own) { st.bar = ''; if (hudRelease223('apex', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('apex', el)) {
      if (st.bar !== 'apex') { st.bar = 'apex'; nameEl.textContent = T.name; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
      const b = S.alive ? S.hp / S.maxHp : 0;
      st.lag = b >= st.lag ? b : Math.max(b, st.lag - dt * 0.3);
      if (!Number.isFinite(st.lag)) st.lag = b;
      el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`;
      el.querySelector('.lag').style.transform = `scaleX(${st.lag.toFixed(4)})`;
      el.style.display = 'block';
    }
  }
  const objF = { text: '', target: null };
  const homeAt = new THREE.Vector3(d.LAYOUT.gateX ?? 0, 0, d.LAYOUT.gateZ - 4);
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  const TIP = '伏せたら跳びかかり、前脚を上げたら三連撃、天を仰いだら遠吠え、土を掻いたら回り込み。攻めの後の隙に頭を斬れ';
  const LINES = {
    hopBack: '跳び退いた！' + sm('間合いを取って跳びかかる構え。地面の輪を見ておく'),
    pounceTell: '低く伏せた！' + sm('跳びかかってくる。地面の輪の外へ走るか、着地に合わせて転がる'),
    comboTell: '前脚を振り上げた！' + sm('右、左、噛みつきの三度。正面から外れるか、一撃ごとに転がる'),
    howlTell: '天を仰いだ！' + sm('遠吠えの衝撃が来る。離れていれば届かない。吠えている間は喉が開く'),
    dashTell: '前脚で土を掻いた！' + sm('回り込んでくる。止まって唸ったら噛みつきが来る'),
    dashTurn: '脇で止まって唸った！' + sm('噛みつきが来る。転がってかわす'),
  };
  function objectiveFirst(lootLeft) {
    const Hp = hunter.pos, hd = Math.hypot(S.x - Hp.x, S.z - Hp.z);
    if (S.alive && S.engaged && hd < 45) {
      objF.target = null;
      const s = wolf.telling || S.state;
      objF.text = LINES[s] || (wolf.opening ? '隙だ！' + sm('頭を斬れ。' + (S.rage ? '怒っている間は隙が短い' : '息を整える間は動かない'))
        : (S.rage ? '怒り狂う大口真神を倒す' : '大口真神を倒す') + sm(TIP));
      return objF;
    }
    if (S.alive && !S.engaged && (S.state === 'watch' || S.state === 'rest') && hd < T.noticeR && !firstHeld235()) { objF.target = null; objF.text = '杉の窪地の主' + sm('大口真神が祠の前に座っている。近づけば立ち上がる'); return objF; }
    if (lootLeft && !S.alive) {
      for (const l of G.loot) if (!l.picked && /^makami/.test(l.id) && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const Hp = hunter.pos;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 14) { lootNear = true; break; }
    if (!lootNear && canCraft(G.inv, 'makami', G.owned) && atHome299(Hp.x, Hp.z, campZ)) return { text: '拠点の鍛冶台で真神鉈「白狼」を打つ' + sm('大口真神の牙と白鬣、爪、蒼鉄鉱がそろった'), target: d.LAYOUT.anvil, label: '鍛冶台' };
    if (!lootNear && !S.alive && Hp.z > campZ && ((G.inv.makamiFang || 0) + (G.inv.makamiMane || 0)) > 0 && Math.hypot(Hp.x - H0.x, Hp.z - H0.z) < 40) return { text: '拠点へ持ち帰る' + sm(T.name + 'の素材を背負って拠点へ'), target: homeAt, label: '拠点' };
    return null;
  }
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (S.alive && S.engaged && Math.hypot(S.x - hunter.pos.x, S.z - hunter.pos.z) < 45) return wolf.telling ? 'tell' : 'combat';
    if (!S.alive && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!S.alive || !S.engaged || hunter.state === 'dead') return null;
    return Math.hypot(S.x - hunter.pos.x, S.z - hunter.pos.z) < 30 ? root.position : null;
  }
  function aim() {
    if (!S.alive || !S.engaged) return null;
    let p = wolf.opening || cur.headP > 0.25 ? headPoint(aimP) : wolf.lockPoint(aimP);
    if (!p || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3.5) p = null;
    return part345(p, wolf.hurtSpheres(), hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
  }
  function lockPoint(F) {
    if (!S.alive || !S.engaged || !root.visible) return null;
    const p = wolf.lockPoint(lockP);
    if (!p || !Number.isFinite(p.x + p.y + p.z) || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > F) return null;
    return p;
  }
  function lensOff(p) {
    if (!S.alive || !root.visible || !(p.y < S.y + 3.3)) return;
    const c = wolf.capsule();
    if (!c || !Number.isFinite(c.ax + c.az + c.bx + c.bz) || capsuleClear(p, 0.55, c) >= 0) return;
    const f = S.facing, sx = Math.sin(f), sz = Math.cos(f);
    lensCap.opt.side = ((hunter.pos.x - S.x) * sz - (hunter.pos.z - S.z) * sx) >= 0 ? 1 : -1;
    const ox = p.x, oz = p.z;
    capsulePush(p, 0.55, c, lensCap.opt);
    if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lensCap.pushes++;
  }
  const near = (r) => S.alive && S.engaged && Math.hypot(S.x - hunter.pos.x, S.z - hunter.pos.z) < r;
  function talkHook(n, base) {
    const H = n && HINT220[n.id];
    if (!H || st.hinted.has(n.id)) return base;
    if (base && (base.finalFoot || base.onClose || base.card)) return base;
    const after = S.kills > 0 || G.owned.includes('makami');
    const lines = after ? H.after : H.before;
    st.hinted.add(n.id);
    d.log('apex220 hint from ' + n.id + (after ? ' (after)' : ''));
    const rest = base && base.lines ? base.lines : (n.def && n.def.lines) || [];
    return { ...(base || {}), lines: lines.concat(rest) };
  }
  function chainHooks(base) {
    if (!base || base.__apex220) return;
    base.__apex220 = true;
    const b = { swing: base.swing, update: base.update, bossHud: base.bossHud, objective: base.objective, mood: base.mood, camTarget: base.camTarget, aim: base.aim };
    base.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt);
    base.update = (dt) => { b.update(dt); tick(dt); };
    base.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    base.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    base.mood = (m) => mood(b.mood(m));
    base.camTarget = () => camPick223('apex', b.camTarget(), camTarget());
    base.aim = () => b.aim() || aim();
  }
  const api = { T, wolf, swing, update: tick, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, near, talkHook, chain: chainHooks, tally, mists,
    get chainState() { return chain; },
    get hold() { return S.hold; }, grace: () => ({ ...st.grace }),
    info: () => ({ wolf: wolf.info(), tally, lensPushes: lensCap.pushes, chain: { n: chain.n, k: chainMul(chain) }, wolves: st.wolves.length }) };
  if (typeof window !== 'undefined') window.__apex220 = api;
  console.info('[apex220] 大口真神 ready: ' + spheres.length + ' hurt spheres, ' + mists.length + ' mist sheets, hp ' + T.hp);
  return api;
}
