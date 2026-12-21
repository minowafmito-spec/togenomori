import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt } from './world.js';
import {
  BOW275, RECIPES275, canMake275, make275, drawAt275, speed275, shake275, flyStep275, fall275, deerHit275, kills275,
  scented275, senseDist275, lifts275, windSide275, WIND_WORDS275, yaheiLines275, bow275State,
} from './bow275-data.js';
import { BOW276, bloodColour276, leafSpots276, trailWords276, onAim276, aimedDeer276, twoBone276, fall276, fallTime276, limp276, stumble276 } from './bow276-data.js';
import { makeHinge276, centreAt276, turnX276 } from './bow276-rig.js';
import { BOW277, dropSize277, bloodTone277, trodden277, killW277, deerHit277 } from './bow277-data.js';
import { boneNear277, Q277 as QD277 } from './deer277.js';
import { BOW278, fernLane278, frondSpots278 } from './bow278-data.js';
import { reverseFrond278 } from './fern-trail278.js';
import { EASE345 } from './set345.js';
import { K341, keys341 } from './set338.js';
import { scentK286 } from './cook286-data.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const sm = (t) => '<br><small style="letter-spacing:0">' + t + '</small>';
const ITEM_NAMES = { hide: '猪の皮', tusk: '猪の牙', deerAntler: '鹿の角', deerHide: '鹿の皮' };
async function loadGlb(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) { console.info('[bow275] ' + url + ' not used: ' + (e && e.message)); return null; }
}
export async function createBow275(d) {
  if (!BOW275.on) return null;
  const { G, hunter } = d;
  const C = BOW275;
  const gl = await loadGlb('assets/models/' + C.file + '.glb');
  const bowSrc = gl ? gl.scene.getObjectByName('Bow275') : null, arrowSrc = gl ? gl.scene.getObjectByName('Arrow275') : null;
  if (!bowSrc || !arrowSrc) { console.info('[bow275] no model: no bow'); return null; }
  const st = () => { if (!G.bow275) G.bow275 = bow275State(null); return G.bow275; };
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const _fl = new THREE.Vector3();
  const flt = (t, x, y, z, cls = '') => { if (d.addFloat) d.addFloat(t, _fl.set(x, y, z), cls); };
  for (const o of [bowSrc, arrowSrc]) o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; for (const mt of [m.material].flat()) if (mt) { if (mt.map) mt.map.anisotropy = 8; mt.name = mt.name || 'Bow275'; } } });
  const tip = { y: 0.72, z: -0.17 };
  {
    const g = bowSrc.geometry, p = g && g.attributes.position;
    if (p) {
      let ymax = -9, zs = 0, n = 0;
      for (let i = 0; i < p.count; i++) ymax = Math.max(ymax, p.getY(i));
      for (let i = 0; i < p.count; i++) if (p.getY(i) > ymax - 0.03) { zs += p.getZ(i); n++; }
      if (n) { tip.y = ymax - 0.015; tip.z = zs / n; }
    }
  }
  const strMat = new THREE.MeshStandardMaterial({ color: 0xcdbb94, roughness: 0.8, metalness: 0 }); strMat.name = 'Bow275 String';
  const strGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 1, 5, 1); strGeo.translate(0, 0.5, 0);
  const T6 = BOW276.on;
  const T7 = T6 && BOW277.on;
  const Q7 = { kills: 0, killF: 0, killSeen: 0, trod: 0, untrod: 0, pools: 0, smears2: 0, boneArrows: 0, hips: 0 };
  const T8 = T7 && BOW278.on;
  const followFronds = T8 && !/[?&]fernTrail278=0\b/.test(globalThis.location?.search || '');
  const Q8 = { lane: 0, cast: 0, hit: 0, gap: 0, leaf: 0, frond: 0, hinds: 0 };
  let streakMat = null;
  if (T6) {
    const F = BOW276.fletch, vm = new THREE.MeshStandardMaterial({ color: F.color, roughness: 0.75, metalness: 0, emissive: 0x2a2822 }); vm.name = 'Bow276 Fletching';
    const vg = new THREE.BoxGeometry(0.0025, F.h, F.len); vg.translate(0, F.h * 0.5 + 0.003, F.at + F.len * 0.5);
    { const p = vg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.01 && p.getZ(i) < F.at + F.len * 0.5) p.setY(i, p.getY(i) - F.h * 0.45); }
    const vanes = new THREE.Group(); vanes.name = 'Fletch276';
    for (let k = 0; k < 3; k++) { const v = new THREE.Mesh(vg, vm); v.rotation.z = k * Math.PI * 2 / 3; v.castShadow = false; vanes.add(v); }
    arrowSrc.add(vanes);
    streakMat = new THREE.MeshStandardMaterial({ color: BOW276.streak.color, roughness: 0.75, metalness: 0, emissive: BOW276.streak.glow }); streakMat.name = 'Bow276 Streak';
  }
  function makeBow() {
    const g = new THREE.Group(); g.name = 'Bow275Held';
    const b = bowSrc.clone(); b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); g.add(b);
    const s1 = new THREE.Mesh(strGeo, strMat), s2 = new THREE.Mesh(strGeo, strMat);
    s1.castShadow = s2.castShadow = false;
    g.add(s1, s2);
    return { g, s1, s2 };
  }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion();
  function string(s, ty, nz) {
    _a.set(0, ty, tip.z); _b.set(0, 0, nz);
    s.position.copy(_a);
    const dx = _b.x - _a.x, dy = _b.y - _a.y, dz = _b.z - _a.z, l = Math.hypot(dx, dy, dz) || 1;
    _q.setFromUnitVectors(_up, _b.set(dx / l, dy / l, dz / l)); s.quaternion.copy(_q);
    s.scale.set(1, l, 1);
  }
  const stand = makeBow();
  {
    const S = C.stand, gy = ground(S.at[0], S.at[1]);
    stand.g.position.set(S.at[0], gy + tip.y + 0.02, S.at[1]);
    stand.g.rotation.set(S.lean, S.yaw, 0, 'YXZ');
    string(stand.s1, tip.y, tip.z); string(stand.s2, -tip.y, tip.z);
    const a = arrowSrc.clone(); a.position.set(0.03, -0.25, tip.z); a.rotation.set(-1.35, 0, 0); stand.g.add(a);
    d.scene.add(stand.g);
    if (Array.isArray(d.colliders)) d.colliders.push({ x: S.at[0], z: S.at[1], r: 0.18, prop: true, low: true, top: gy + 1.4, bow275: true });
  }
  const held = makeBow(); held.g.visible = false; d.scene.add(held.g);
  const nocked = arrowSrc.clone(); nocked.visible = false; d.scene.add(nocked);
  const ARR = [];
  function arrowObj() {
    let a = ARR.find((x) => x.state === 'free');
    if (!a) { a = { m: arrowSrc.clone(), state: 'free', h: [0, 0, 0], v: [0, 0, 0], t: 0, deer: null, near: [], minD: [], hitKind: '', id: ARR.length }; a.m.visible = false; d.scene.add(a.m); ARR.push(a); if (T6) a.streak = makeStreak(); }
    if (a.streak) a.streak.reset();
    return a;
  }
  function makeStreak() {
    const S = BOW276.streak, n = S.n, pos = new Float32Array(n * 2 * 3), idx = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry();
    const pa = new THREE.BufferAttribute(pos, 3); pa.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', pa); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 2 * 3).fill(0).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, streakMat); m.frustumCulled = false; m.visible = false; m.castShadow = false; m.receiveShadow = false; m.name = 'Streak276';
    d.scene.add(m);
    const P = new Float32Array(n * 3);
    let k = 0, fade = 0;
    const cv = new THREE.Vector3(), t = new THREE.Vector3(), sd = new THREE.Vector3();
    const st = {
      m, P, get count() { return k; },
      reset() { k = 0; fade = 0; m.visible = false; },
      push(x, y, z) {
        if (k === n) { P.copyWithin(0, 3); k--; }
        P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z; k++; fade = 1;
      },
      stop() { fade = Math.min(fade, 0.999); },
      draw(dt, cam) {
        if (fade < 1) fade -= dt * 4;
        if (k < 2 || fade <= 0) { m.visible = false; if (fade <= 0) k = 0; return; }
        m.visible = true;
        cam.getWorldPosition(cv);
        for (let i = 0; i < n; i++) {
          const j = Math.min(i, k - 1), j0 = Math.max(0, j - 1), j1 = Math.min(k - 1, j + 1);
          t.set(P[j1 * 3] - P[j0 * 3], P[j1 * 3 + 1] - P[j0 * 3 + 1], P[j1 * 3 + 2] - P[j0 * 3 + 2]);
          sd.set(P[j * 3] - cv.x, P[j * 3 + 1] - cv.y, P[j * 3 + 2] - cv.z).cross(t);
          const l = sd.length() || 1, w = S.w * (j / Math.max(1, k - 1)) * Math.max(0, fade);
          sd.multiplyScalar(w / l);
          pos[i * 6] = P[j * 3] + sd.x; pos[i * 6 + 1] = P[j * 3 + 1] + sd.y; pos[i * 6 + 2] = P[j * 3 + 2] + sd.z;
          pos[i * 6 + 3] = P[j * 3] - sd.x; pos[i * 6 + 4] = P[j * 3 + 1] - sd.y; pos[i * 6 + 5] = P[j * 3 + 2] - sd.z;
        }
        pa.needsUpdate = true;
      },
    };
    return st;
  }
  const _dir = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1);
  function placeArrow(a, hx, hy, hz, dx, dy, dz) {
    const l = Math.hypot(dx, dy, dz) || 1; _dir.set(dx / l, dy / l, dz / l);
    a.m.quaternion.setFromUnitVectors(_z, _dir);
    a.m.position.set(hx - _dir.x * C.arrow.len, hy - _dir.y * C.arrow.len, hz - _dir.z * C.arrow.len);
  }
  function lay(g) {
    const a = arrowObj();
    a.state = 'ground'; a.m.visible = true; a.deer = null;
    const yaw = fin(g[3]), pitch = fin(g[4]), cp = Math.cos(pitch);
    a.m.position.set(g[0], g[1], g[2]);
    _dir.set(Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp);
    a.m.quaternion.setFromUnitVectors(_z, _dir);
    return a;
  }
  const B = { held: false, crouch: false, drawing: false, drawT: 0, draw: 0, fullT: 0, full: false, attack: false, camW: 0, aimYaw: 0, aimPitch: 0, sway: 0, swayT: 0, poseW: 0, crouchW: 0, wasDraw: 0, killT: 99, killM: null, killW: 0 };
  const tally = { shots: 0, hits: 0, vitals: 0, wounds: 0, kills: 0, picked: 0, alarms: 0, lifts: 0, scents: 0, misses: 0, lost: 0, last: null, flight: null };
  const H = { x: 0, z: 0 };
  const WIND = [0, 1];
  let gust = 0;
  function windNow() {
    const w = typeof window !== 'undefined' ? window.__wind56 : null;
    const dir = w && w.dir ? w.dir : null;
    const x = dir ? fin(dir[0] ?? dir.x, 0) : 0, z = dir ? fin(dir[1] ?? dir.y ?? dir.z, 1) : 1, l = Math.hypot(x, z);
    if (l > 1e-6) { WIND[0] = x / l; WIND[1] = z / l; }
    gust = w && typeof w.at === 'function' ? clamp(fin(w.at(H.x, H.z)), 0, 1) : 0.3;
  }
  const scentT = new Map();
  const scented286 = (c) => scented275(H.x, H.z, c.x, c.z, WIND) && Math.hypot(c.x - H.x, c.z - H.z) < BOW275.sense.scentR * scentK286();
  const hook = {
    sense(c, sd) {
      const sc = scented286(c);
      let t = scentT.get(c) || 0;
      t = sc ? t + (c._dt275 || 0.016) : 0;
      if (t > 0 || scentT.has(c)) scentT.set(c, t);
      return senseDist275(sd, B.crouch, sc, t);
    },
    lift(c) {
      const sc = scented286(c);
      const up = lifts275(c.dist, B.crouch, sc, fin(hunter.speed));
      if (up) { if (sc) tally.scents++; else tally.lifts++; }
      return up;
    },
  };
  const crs = () => (d.critters ? d.critters() : null);
  let hooked = false;
  function hookOn() { const c = crs(); if (c && c.hook275 && !hooked) { c.hook275(hook); hooked = true; } }
  const canAct = () => (d.canAct ? d.canAct() : true);
  function toggleBow() {
    const S = st();
    if (!S.bow) { d.toast?.('弓がない', '拠点の弓師の弥平に作ってもらう（猪の皮と牙）'); return false; }
    B.held = !B.held; S.held = B.held ? 1 : 0;
    if (!B.held) endDraw(false);
    d.sfx?.bowFull275?.();
    d.log?.('bow275 ' + (B.held ? 'bow in hand' : 'blade in hand'));
    return true;
  }
  function toggleCrouch() {
    if ((d.riding && d.riding()) || (d.hunter && d.hunter.state === 'swim')) return false;
    B.crouch = !B.crouch; st().crouch = B.crouch ? 1 : 0;
    d.log?.('bow275 crouch ' + B.crouch);
    return true;
  }
  function onKey(e) {
    if (e.repeat || !canAct()) return;
    if (e.code === C.keys.bow) toggleBow();
    else if (e.code === C.keys.crouch && !(d.riding && d.riding())) toggleCrouch();
  }
  if (typeof addEventListener !== 'undefined') addEventListener('keydown', onKey);
  function input(inp) {
    H.x = hunter.pos.x; H.z = hunter.pos.z;
    const S = st();
    if (!S.bow && B.held) B.held = false;
    const free = hunter.state === 'move' || hunter.state === 'charge';
    B.attack = !!inp.attack;
    if (B.held) inp.attack = false;
    if (B.crouch && inp.sprint) { B.crouch = false; S.crouch = 0; }
    const k = B.drawing ? C.draw.move : B.crouch ? C.crouch.move : 1;
    if (k < 1 && inp.move && inp.move.multiplyScalar) inp.move.multiplyScalar(k);
    if (B.drawing || B.crouch) inp.sprint = false;
    if (!free && B.drawing) endDraw(false);
  }
  const camDir = new THREE.Vector3(), aimP = new THREE.Vector3(), grip = new THREE.Vector3(), nockW = new THREE.Vector3();
  const bowM = new THREE.Matrix4(), bx = new THREE.Vector3(), by = new THREE.Vector3(), bz = new THREE.Vector3();
  function aimPoint(out) {
    const cp = d.camera.position;
    d.camera.getWorldDirection(camDir);
    const t0 = Math.max(1, cp.distanceTo(hunter.pos));
    let prev = t0, hit = -1;
    for (let t = t0; t <= C.arrow.far; t += 2) {
      const x = cp.x + camDir.x * t, y = cp.y + camDir.y * t, z = cp.z + camDir.z * t;
      if (y < ground(x, z)) { hit = t; break; }
      prev = t;
    }
    let t = C.arrow.far;
    if (hit > 0) { let a = prev, b = hit; for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (cp.y + camDir.y * m < ground(cp.x + camDir.x * m, cp.z + camDir.z * m)) b = m; else a = m; } t = a; }
    const c = crs();
    if (c) for (const m of c.list) {
      if (!m.alive || m.gone || !m.inScene) continue;
      const rx = m.x - cp.x, ry = m.y + 0.8 - cp.y, rz = m.z - cp.z, k = rx * camDir.x + ry * camDir.y + rz * camDir.z;
      if (!(k > t0) || k >= t) continue;
      const ox = rx - camDir.x * k, oy = ry - camDir.y * k, oz = rz - camDir.z * k;
      if (ox * ox + oy * oy + oz * oz < (1 + 0.07 * k) ** 2) t = k;
    }
    return out.set(cp.x + camDir.x * t, cp.y + camDir.y * t, cp.z + camDir.z * t);
  }
  function startDraw() {
    const S = st();
    if (!(S.arrows > 0)) { d.toast?.('矢がない', '射た矢を拾うか、弓師の弥平に作ってもらう（牙一本で六本）'); return; }
    B.drawing = true; B.drawT = 0; B.draw = 0; B.full = false; B.fullT = 0;
    d.sfx?.bowDraw275?.(1);
  }
  function endDraw(loose) {
    if (!B.drawing) return;
    B.drawing = false;
    if (loose && B.draw >= C.draw.min) shoot();
    B.draw = 0; B.drawT = 0; B.full = false;
  }
  function shoot() {
    const S = st();
    if (!(S.arrows > 0)) return;
    S.arrows--; S.shots++; tally.shots++;
    const v = speed275(B.draw, S.tier);
    aimPoint(aimP);
    nocked.getWorldPosition(nockW);
    let dx = aimP.x - nockW.x, dy = aimP.y - nockW.y, dz = aimP.z - nockW.z;
    const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    const sh = shake275(B.fullT) * (B.full ? 1 : 0.3);
    if (sh > 0) { const a = (Math.random() - 0.5) * 2 * sh, b = (Math.random() - 0.5) * 2 * sh; dx += -dz * a; dz += dx * a; dy += b; const l2 = Math.hypot(dx, dy, dz) || 1; dx /= l2; dy /= l2; dz /= l2; }
    const a = arrowObj();
    a.state = 'fly'; a.t = 0; a.deer = null; a.hitKind = ''; a.m.visible = true;
    a.h[0] = nockW.x + dx * C.arrow.len; a.h[1] = nockW.y + dy * C.arrow.len; a.h[2] = nockW.z + dz * C.arrow.len;
    a.v[0] = dx * v; a.v[1] = dy * v; a.v[2] = dz * v;
    a.x0 = a.h[0]; a.z0 = a.h[2]; a.draw = B.draw; a.minD.length = 0; a.near.length = 0;
    placeArrow(a, a.h[0], a.h[1], a.h[2], dx, dy, dz);
    a.cols = corridorOf(a.h[0], a.h[2], dx, dz);
    const c = crs();
    if (c) for (const m of c.list) if (m.kind === 'deer' && m.alive && !m.gone && (m.state === 'idle' || m.state === 'alert' || m.state === 'stamp') && Math.hypot(m.x - H.x, m.z - H.z) < C.alarm.twangR) { if (c.alarm275(m)) tally.alarms++; break; }
    d.sfx?.bowLoose275?.(0.5 + B.draw * 0.6);
    if (d.cam) { d.cam.trauma = Math.min(1, (d.cam.trauma || 0) + 0.06 + B.draw * 0.06); d.cam.fovPunch = (d.cam.fovPunch || 0) + 1.2; }
    tally.flight = { v: +v.toFixed(1), draw: +B.draw.toFixed(2), from: [+a.h[0].toFixed(2), +a.h[1].toFixed(2), +a.h[2].toFixed(2)], aim: [+aimP.x.toFixed(2), +aimP.y.toFixed(2), +aimP.z.toFixed(2)], wind: [+WIND[0].toFixed(2), +WIND[1].toFixed(2)], gust: +gust.toFixed(2), path: [] };
    d.log?.(`bow275 loose draw=${B.draw.toFixed(2)} v=${v.toFixed(1)} arrows=${S.arrows}`);
    B.followT = C.follow;
  }
  function corridorOf(x0, z0, dx, dz) {
    const out = [];
    const L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    for (const c of d.colliders || []) {
      if (!c || !(c.r > 0.05) || c.npc || c.bow275) continue;
      const rx = c.x - x0, rz = c.z - z0, s = rx * ux + rz * uz;
      if (s < -1 || s > C.arrow.far + 5) continue;
      const off = Math.abs(rx * uz - rz * ux);
      if (off < c.r + 3.5) out.push(c);
    }
    return out;
  }
  const segA = [0, 0, 0], segB = [0, 0, 0], inv = new THREE.Matrix4(), _p = new THREE.Vector3(), _h0 = new THREE.Vector3(), _h1 = new THREE.Vector3(), N0 = [0, 0, 0], N1 = [0, 0, 0], tipLocal = new THREE.Vector3();
  function fly(a, dt) {
    const steps = 3, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      const px = a.h[0], py = a.h[1], pz = a.h[2];
      flyStep275(a.h, a.v, h, WIND, gust);
      a.t += h;
      const c = crs();
      if (c) for (const m of c.list) {
        if (m.gone || !m.alive || !m.inScene || m.K.noHit) continue;
        const ddx = m.x - a.h[0], ddz = m.z - a.h[2];
        if (Math.abs(ddx) > 4 || Math.abs(ddz) > 4) { if (m.kind === 'deer' && ddx * ddx + ddz * ddz < C.alarm.missR * C.alarm.missR && a.near.indexOf(m) < 0) a.near.push(m); continue; }
        if (m.kind === 'deer' && a.near.indexOf(m) < 0) a.near.push(m);
        if (hitCritter(a, m, px, py, pz)) return;
      }
      for (const col of a.cols) {
        const rx = a.h[0] - col.x, rz = a.h[2] - col.z, rr = col.r;
        if (rx * rx + rz * rz > rr * rr) continue;
        const top = Number.isFinite(col.top) ? col.top : Number.isFinite(col.top238) ? col.top238 : col.rock ? ground(col.x, col.z) + clamp(col.r * 1.55, 0.45, 2.2) : col.low ? ground(col.x, col.z) + 0.6 : Infinity;
        if (a.h[1] > top) continue;
        const l = Math.hypot(rx, rz) || 1, sink = Math.min(0.22, rr * 0.5);
        a.h[0] = col.x + rx / l * (rr - sink); a.h[2] = col.z + rz / l * (rr - sink);
        stick(a, col.rock ? 'soil' : 'wood');
        return;
      }
      const gy = ground(a.h[0], a.h[2]);
      if (a.h[1] < gy) {
        const k = (py - ground(px, pz)) / Math.max(1e-4, (py - ground(px, pz)) - (a.h[1] - gy));
        a.h[0] = px + (a.h[0] - px) * k; a.h[2] = pz + (a.h[2] - pz) * k; a.h[1] = ground(a.h[0], a.h[2]);
        const sp = Math.hypot(a.v[0], a.v[1], a.v[2]) || 1, sink = 0.22;
        a.h[0] += a.v[0] / sp * sink; a.h[1] += a.v[1] / sp * sink; a.h[2] += a.v[2] / sp * sink;
        stick(a, 'soil');
        return;
      }
    }
    placeArrow(a, a.h[0], a.h[1], a.h[2], a.v[0], a.v[1], a.v[2]);
    if (a.streak) a.streak.push(a.m.position.x, a.m.position.y, a.m.position.z);
    if (tally.flight && tally.flight.path.length < 40 && (a.t * 10 | 0) > tally.flight.path.length - 1) tally.flight.path.push([+a.h[0].toFixed(2), +a.h[1].toFixed(2), +a.h[2].toFixed(2)]);
    if (a.t > C.arrow.life) { a.state = 'free'; a.m.visible = false; if (a.streak) a.streak.reset(); tally.lost++; missed(a); d.log?.('bow275 an arrow lost (flew on out of reach)'); }
  }
  function stick(a, kind) {
    placeArrow(a, a.h[0], a.h[1], a.h[2], a.v[0], a.v[1], a.v[2]);
    if (a.streak) { a.streak.push(a.m.position.x, a.m.position.y, a.m.position.z); a.streak.stop(); }
    a.state = kind === 'wood' ? 'tree' : 'ground';
    d.sfx?.at?.(a.h[0], a.h[2]).arrowHit275?.(kind, 0.9);
    if (d.particles) { _p.set(a.h[0], a.h[1], a.h[2]); d.particles.burst(kind === 'wood' ? 'chip' : 'dust', _p, kind === 'wood' ? 4 : 5, { speed: 1.6, up: 1.2 }); }
    if (tally.flight) { tally.flight.end = [+a.h[0].toFixed(2), +a.h[1].toFixed(2), +a.h[2].toFixed(2)]; tally.flight.kind = kind; tally.flight.t = +a.t.toFixed(2); tally.flight.range = +Math.hypot(a.h[0] - a.x0, a.h[2] - a.z0).toFixed(1); }
    missed(a);
    saveSoon();
  }
  function missed(a) {
    const c = crs();
    if (!c) return;
    tally.misses++;
    for (const m of c.list) {
      if (m.kind !== 'deer' || !m.alive || m.gone) continue;
      const near = a.near.indexOf(m) >= 0 || Math.hypot(m.x - a.h[0], m.z - a.h[2]) < C.alarm.missR;
      if (near && c.alarm275(m)) { tally.alarms++; flt('群れが気づいた', m.x, m.y + 1.6, m.z); }
    }
  }
  function hitCritter(a, m, px, py, pz) {
    let zone = '', t = -1;
    if (m.kind === 'deer') {
      m.root.updateWorldMatrix(true, true);
      inv.copy(m.root.matrixWorld).invert();
      _h0.set(px, py, pz).applyMatrix4(inv); _h1.set(a.h[0], a.h[1], a.h[2]).applyMatrix4(inv);
      segA[0] = _h0.x; segA[1] = _h0.y; segA[2] = _h0.z; segB[0] = _h1.x; segB[1] = _h1.y; segB[2] = _h1.z;
      const hd = m.n && m.n.Head;
      let n0 = null, n1 = null;
      const sk = T7 && m.skin277 ? m.skin277.bones : null;
      if (sk && sk.neck_01 && sk.head) {
        sk.neck_01.getWorldPosition(_p).applyMatrix4(inv); N0[0] = _p.x; N0[1] = _p.y; N0[2] = _p.z;
        sk.head.getWorldPosition(_p).applyMatrix4(inv); N1[0] = _p.x; N1[1] = _p.y; N1[2] = _p.z;
        const r = deerHit277(segA, segB, N0, N1);
        zone = r.zone; t = r.t;
      } else if (hd) {
        hd.getWorldPosition(_p).applyMatrix4(inv); N0[0] = _p.x; N0[1] = _p.y; N0[2] = _p.z; n0 = N0;
        tipLocal.set(C.deer.neck.tip[0], C.deer.neck.tip[1], C.deer.neck.tip[2]).applyMatrix4(hd.matrixWorld).applyMatrix4(inv); N1[0] = tipLocal.x; N1[1] = tipLocal.y; N1[2] = tipLocal.z; n1 = N1;
      }
      if (!sk || !sk.neck_01 || !sk.head) { const r = deerHit275(segA, segB, n0, n1); zone = r.zone; t = r.t; }
    } else {
      const K = m.K, cy = m.y + (m.hop || 0) + K.hitY * m.scale, rr = K.hitR * m.scale;
      const ex = a.h[0] - px, ey = a.h[1] - py, ez = a.h[2] - pz, l2 = ex * ex + ey * ey + ez * ez;
      const k = l2 > 0 ? clamp(((m.x - px) * ex + (cy - py) * ey + (m.z - pz) * ez) / l2, 0, 1) : 0;
      const qx = px + ex * k - m.x, qy = py + ey * k - cy, qz = pz + ez * k - m.z;
      if (qx * qx + qy * qy + qz * qz <= rr * rr) { zone = 'body'; t = k; }
    }
    if (!zone) return false;
    a.h[0] = px + (a.h[0] - px) * t; a.h[1] = py + (a.h[1] - py) * t; a.h[2] = pz + (a.h[2] - pz) * t;
    const sp = Math.hypot(a.v[0], a.v[1], a.v[2]) || 1;
    a.h[0] += a.v[0] / sp * 0.28; a.h[1] += a.v[1] / sp * 0.28; a.h[2] += a.v[2] / sp * 0.28;
    placeArrow(a, a.h[0], a.h[1], a.h[2], a.v[0], a.v[1], a.v[2]);
    if (a.streak) { a.streak.push(a.m.position.x, a.m.position.y, a.m.position.z); a.streak.stop(); }
    const S = st(), c = crs(), kill = m.kind === 'deer' ? kills275(zone) : false;
    const dmg = kill ? Math.max(1, m.hp) * 3 : C.deer.dmg * EASE345.deal;
    const hop0 = fin(m.hop), vx0 = fin(m.vx), vz0 = fin(m.vz);
    const r = c.hit275(m, dmg, 0.4 + a.draw * 0.6);
    if (T6 && m.kind === 'deer' && (r & 4)) falling(m, hop0, vx0, vz0, a.v);
    S.hits++; tally.hits++;
    const dead = !!(r & 4);
    d.sfx?.at?.(m.x, m.z).arrowHit275?.('flesh', 1);
    if (d.cam) d.cam.trauma = Math.min(1, (d.cam.trauma || 0) + 0.08);
    if (m.kind === 'deer') {
      if (kill) { S.vitals++; tally.vitals++; flt(zone === 'neck' ? '首を射抜いた' : '急所', m.x, m.y + 1.7, m.z, 'big'); }
      const hind8 = T8 && m.hind278;
      if (dead) { S.kills++; tally.kills++; if (hind8) Q8.hinds++; d.banner?.(hind8 ? '雌鹿を仕留めた' : '鹿を仕留めた', kill ? (hind8 ? '一矢で倒れた。雌鹿は皮だけ。角は雄鹿から。矢も回収しよう' : '一矢で倒れた。皮と角を拾い、矢も回収しよう') : '手負いの鹿が力尽きた'); }
      else { S.wounds++; tally.wounds++; wound(m); flt('手負い', m.x, m.y + 1.7, m.z, 'head'); d.toast?.('手負いの鹿が逃げた', '地面の血の跡をたどれ。近づき過ぎるとまた走る'); }
    }
    a.state = 'deer'; a.deer = m;
    const bone7 = T7 && m.skin277 ? boneNear277(m, a.m.position) : null;
    if (bone7) { m.skin277.root.updateMatrixWorld(true); bone7.attach(a.m); Q7.boneArrows++; } else ((T6 && m.n && m.n.Body) || m.root).attach(a.m);
    if (T7 && m.kind === 'deer') { B.killT = 0; B.killM = m; Q7.kills++; }
    tally.last = { kind: m.kind, zone, dead, dmg, hp: m.hp, dist: +Math.hypot(m.x - a.x0, m.z - a.z0).toFixed(1), t: +a.t.toFixed(2) };
    if (tally.flight) { tally.flight.end = [+a.h[0].toFixed(2), +a.h[1].toFixed(2), +a.h[2].toFixed(2)]; tally.flight.kind = 'deer:' + zone; tally.flight.t = +a.t.toFixed(2); tally.flight.range = tally.last.dist; }
    d.log?.(`bow275 hit ${m.kind}#${m.id} ${zone} dmg=${dmg} dead=${dead} range=${tally.last.dist}`);
    c.alarm275(m);
    saveSoon();
    return true;
  }
  const wounded = [];
  function wound(m) { if (!wounded.some((w) => w.m === m)) { const w = { m, t: 0, lx: m.x, lz: m.z, px: m.x, pz: m.z, still: 0, drops: 0, side: Math.random() < 0.5 ? -1 : 1, stT: 2 + Math.random() * 2, stS: -1 }; wounded.push(w); if (T7) m.limp277 = w; } }
  function bleed(dt) {
    for (let i = wounded.length - 1; i >= 0; i--) {
      const w = wounded[i], m = w.m;
      if (!m.alive || m.gone) { wounded.splice(i, 1); if (m.limp277 === w) m.limp277 = null; continue; }
      w.t += dt;
      const moved = Math.hypot(m.x - w.lx, m.z - w.lz);
      w.still += dt;
      if (T6) {
        if (moved > BOW276.blood.drip || w.still > C.wound.still) {
          w.drops++;
          trail276(m.x, m.z, Math.atan2(m.x - w.px, m.z - w.pz), moved > 0.3, w.drops);
          w.lx = m.x; w.lz = m.z; w.still = 0; w.px = m.x; w.pz = m.z;
        }
      } else if (moved > C.wound.drip || w.still > C.wound.still) {
        w.lx = m.x; w.lz = m.z; w.still = 0; w.drops++;
        if (d.bloodTrail) {
          _p.set(m.x + (Math.random() - 0.5) * 0.3, 0, m.z + (Math.random() - 0.5) * 0.3);
          if (C.wound.splash && w.drops % C.wound.splash === 0 && moved > 0.3) d.bloodTrail.splash(_p, Math.atan2(m.x - w.px, m.z - w.pz), 0.7 + Math.random() * 0.4, 0.22);
          else d.bloodTrail.drop(_p, C.wound.size[0] + Math.random() * (C.wound.size[1] - C.wound.size[0]));
        }
        w.px = m.x; w.pz = m.z;
      }
      if (w.t > C.wound.bleed) {
        const c = crs();
        const vx0 = fin(m.vx), vz0 = fin(m.vz);
        const r = c ? c.hit275(m, m.hp + 5, 0.2) : 0;
        if (r & 4) { st().kills++; tally.kills++; d.log?.('bow275 the wounded deer fell at the end of its trail'); if (T6) falling(m, 0, vx0, vz0, null); }
        wounded.splice(i, 1); if (m.limp277 === w) m.limp277 = null;
      }
    }
  }
  const TR = [], TRAIL_MAX = 90;
  const _bp = new THREE.Vector3();
  const Q6 = { drops: 0, leaf: 0, trunk: 0, lit: 0, words: '', floats: 0, parted: 0, parts: 0, aimed: null, falls: 0, stumbles: 0, limpT: 0, poses: 0 };
  function mark(m, rec) { if (m) { m.userData.b276 = rec.id; rec.ms.push(m); } }
  let trId = 0;
  function trail276(x, z, yaw, moving, n) {
    const BT = d.bloodTrail, B = BOW276.blood;
    if (!BT) return;
    const rec = { id: ++trId, x, z, t: 0, ms: [], trod: null };
    const B7 = BOW277.blood;
    if (T7) trod(rec, x, z);
    _bp.set(x + (Math.random() - 0.5) * 0.3, 0, z + (Math.random() - 0.5) * 0.3);
    if (moving && n % C.wound.splash === 0) mark(BT.splash(_bp, yaw, (0.8 + Math.random() * 0.4) * (T7 ? 1.3 : 1), T7 ? 0.36 : 0.26), rec);
    else { if (T7 && B7.pool && n % B7.pool === 0) Q7.pools++; mark(BT.drop(_bp, T7 ? dropSize277(n, Math.random()) : B.size[0] + Math.random() * (B.size[1] - B.size[0])), rec); }
    Q6.drops++;
    if (T8) {
      for (const s of leafSpots276(x * 7.3 + z * 3.1 + n)) if (onLeaf8(rec, x + s[0], z + s[1], B7.leaf.size, 0.05)) { Q6.leaf++; Q8.leaf++; }
      for (let i = 0; i < RND8.length; i++) RND8[i] = Math.random();
      const ux = Math.sin(yaw), uz = Math.cos(yaw);
      if (moving && followFronds) { rec.runX = ux; rec.runZ = uz; }
      for (const s of frondSpots278(x, z, yaw, RND8)) {
        const t = (s[0] - x) * ux + (s[1] - z) * uz;
        if (onFrond8(rec, s[0], s[1], x + ux * t, z + uz * t, BOW278.fern.size)) { Q6.leaf++; Q8.frond++; }
      }
    }
    if (!T8) for (const s of leafSpots276(x * 7.3 + z * 3.1 + n)) {
      const px = x + s[0], pz = z + s[1], top = T7 ? plantTop277(px, pz) : plantTop(px, pz);
      if (!(top > (T7 ? 0.05 : 0.08))) continue;
      const L = T7 ? B7.leaf : B.leaf, h = top * (T7 && Math.hypot(s[0], s[1]) <= B7.trod ? 0.85 + Math.random() * 0.15 : L.top[0] + Math.random() * (L.top[1] - L.top[0]));
      const m = BT.drop(_bp.set(px, 0, pz), T7 ? L.size[0] + Math.random() * (L.size[1] - L.size[0]) : s[2], ground(px, pz) + h);
      if (m) { m.rotation.x = (Math.random() - 0.5) * 0.7; m.rotation.z = (Math.random() - 0.5) * 0.7; }
      if (T7 && m && topK >= 0) { bloodK.set(topK, (bloodK.get(topK) || 0) + 1); (rec.leafK || (rec.leafK = [])).push(topK); }
      mark(m, rec); Q6.leaf++;
    }
    const T = T7 ? { ...B.trunk, size: B7.trunk.size } : B.trunk;
    for (const c of d.colliders || []) {
      if (!c || !(c.r > 0.08) || c.npc || c.bow275 || c.prop) continue;
      const rx = x - c.x, rz = z - c.z, dd = Math.hypot(rx, rz);
      if (dd > c.r + T.r || dd < 1e-3) continue;
      const nx = rx / dd, nz = rz / dd, gy = ground(c.x + nx * c.r, c.z + nz * c.r);
      const top = Number.isFinite(c.top) ? c.top : c.rock ? ground(c.x, c.z) + clamp(c.r * 1.55, 0.45, 2.2) : Infinity;
      const y = Math.min(gy + T.y[0] + Math.random() * (T.y[1] - T.y[0]), top - 0.1);
      if (y < gy + 0.15) continue;
      mark(BT.smear(c.x + nx * c.r, y, c.z + nz * c.r, nx, nz, T.size[0] + Math.random() * (T.size[1] - T.size[0]), T.size[2] + Math.random() * (T.size[3] - T.size[2])), rec);
      Q6.trunk++;
      if (T7 && Math.random() < B7.trunk.second) {
        const a2 = Math.atan2(nx, nz) + (Math.random() < 0.5 ? -0.35 : 0.35), mx = Math.sin(a2), mz = Math.cos(a2);
        const y2 = Math.max(gy + 0.2, y - 0.18 - Math.random() * 0.15);
        mark(BT.smear(c.x + mx * c.r, y2, c.z + mz * c.r, mx, mz, T.size[0] * 0.8, T.size[2] * 0.8), rec); Q7.smears2++;
      }
      break;
    }
    TR.push(rec);
    if (TR.length > TRAIL_MAX) { const old = TR.shift(); if (T7) untrod(old); }
    tint(rec, 0);
  }
  let lastTrod = 0;
  function trod(rec, x, z) {
    lastTrod = 0;
    const P = plantIndex();
    if (!P.N) return;
    const B7 = BOW277.blood, dirty = [];
    for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
      const a = P.cell.get(P.key(x + ix * 4, z + iz * 4));
      if (!a) continue;
      for (const k of a) {
        const dx8 = P.X[k] - x, dz8 = P.Z[k] - z, dd8 = Math.hypot(dx8, dz8);
        const lane = T8 && !P.on[k] && fernLane278(P.TOP[k] - ground(P.X[k], P.Z[k]), dd8);
        if (P.on[k] || !(lane || trodden277(P.X[k], P.Z[k], x, z))) continue;
        const o = P.mesh[k], i = P.idx[k];
        if (!P.has[k]) { o.getMatrixAt(i, _pm); _pm.toArray(P.orig, k * 16); P.has[k] = 1; }
        _pm.fromArray(P.orig, k * 16); _pm.decompose(_pp, _pr, _ps);
        if (lane) {
          const F = BOW278.fern, ux = dd8 > 0.05 ? dx8 / dd8 : 1, uz = dd8 > 0.05 ? dz8 / dd8 : 0;
          _ax8.set(uz, 0, -ux); _q8.setFromAxisAngle(_ax8, F.lean * (0.85 + 0.3 * ((k * 0.618) % 1))); _pr.premultiply(_q8);
          _ps.y *= F.sy; Q8.lane++;
        } else _ps.set(_ps.x * 1.15, _ps.y * B7.flat, _ps.z * 1.15);
        _pm.compose(_pp, _pr, _ps); o.setMatrixAt(i, _pm); P.sum[k] = msum(_pm);
        P.on[k] = 2; (rec.trod || (rec.trod = [])).push(k); Q7.trod++; lastTrod++;
        if (dirty.indexOf(o) < 0) dirty.push(o);
      }
    }
    for (const o of dirty) o.instanceMatrix.needsUpdate = true;
  }
  function untrod(rec) {
    if (rec && rec.leafK) { for (const k of rec.leafK) { const n = (bloodK.get(k) || 1) - 1; if (n > 0) bloodK.set(k, n); else bloodK.delete(k); } rec.leafK = null; }
    if (!rec || !rec.trod || !PL) return;
    const P = PL, dirty = [];
    for (const k of rec.trod) {
      if (P.on[k] !== 2) continue;
      const o = P.mesh[k], i = P.idx[k];
      o.getMatrixAt(i, _pm);
      if (Math.abs(msum(_pm) - P.sum[k]) < 1e-4) { _pw.fromArray(P.orig, k * 16); o.setMatrixAt(i, _pw); }
      P.on[k] = 0; Q7.untrod++;
      if (dirty.indexOf(o) < 0) dirty.push(o);
    }
    rec.trod = null;
    for (const o of dirty) o.instanceMatrix.needsUpdate = true;
  }
  let topK = -1;
  const bloodK = new Map();
  function plantTop277(x, z) {
    const P = plantIndex();
    let best = 0; topK = -1;
    for (let ix = -1; ix <= 0; ix++) for (let iz = -1; iz <= 0; iz++) {
      const a = P.cell.get(P.key(x + ix * 4 + 2, z + iz * 4 + 2));
      if (!a) continue;
      for (const k of a) {
        if (Math.abs(P.X[k] - x) > 0.45 || Math.abs(P.Z[k] - z) > 0.45 || P.on[k] === 1) continue;
        const h = (P.TOP[k] - ground(P.X[k], P.Z[k])) * (P.on[k] === 2 ? BOW277.blood.flat : 1);
        if (h > best) { best = h; topK = k; }
      }
    }
    return best;
  }
  const _ax8 = new THREE.Vector3(), _q8 = new THREE.Quaternion(), RND8 = new Array(BOW278.fern.frond * 2).fill(0.5);
  const ray8 = new THREE.Raycaster(), hits8 = [], _o8 = new THREE.Vector3(), _dn8 = new THREE.Vector3(0, -1, 0), _n8 = new THREE.Vector3(), _up8 = new THREE.Vector3(0, 1, 0), _uv8 = new THREE.Vector2();
  const tmp8 = new THREE.Mesh(new THREE.BufferGeometry(), { side: 2 });
  tmp8.matrixAutoUpdate = false; tmp8.matrixWorldAutoUpdate = false;
  const alpha8 = new Map();
  function alphaOf8(tex) {
    if (!tex || !tex.image) return null;
    if (alpha8.has(tex)) return alpha8.get(tex);
    let v = null;
    try {
      const im = tex.image, w = Math.min(256, im.width || 0), h = Math.min(256, im.height || 0);
      if (w > 0 && h > 0 && typeof document !== 'undefined') {
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0, w, h);
        v = { w, h, a: cx.getImageData(0, 0, w, h).data };
      }
    } catch { v = null; }
    alpha8.set(tex, v);
    return v;
  }
  const near8 = [], _d8 = new THREE.Vector3();
  function plantsBy8(ax, az, bx, bz) {
    const P = plantIndex();
    near8.length = 0;
    const x0 = Math.min(ax, bx) - 0.7, x1 = Math.max(ax, bx) + 0.7, z0 = Math.min(az, bz) - 0.7, z1 = Math.max(az, bz) + 0.7;
    for (let cx = Math.floor(x0 / 4); cx <= Math.floor(x1 / 4); cx++) for (let cz = Math.floor(z0 / 4); cz <= Math.floor(z1 / 4); cz++) {
      const a = P.cell.get(P.key(cx * 4 + 2, cz * 4 + 2));
      if (!a) continue;
      for (const k of a) if (P.X[k] > x0 && P.X[k] < x1 && P.Z[k] > z0 && P.Z[k] < z1 && P.on[k] !== 1) near8.push(k);
    }
    return near8;
  }
  let hit8 = null, hitK8 = -1;
  function castPlants8(top) {
    const P = plantIndex();
    hit8 = null; hitK8 = -1;
    for (const k of near8) {
      const o = P.mesh[k];
      o.getMatrixAt(P.idx[k], _pm); tmp8.geometry = o.geometry; tmp8.matrixWorld.multiplyMatrices(o.matrixWorld, _pm);
      hits8.length = 0; tmp8.raycast(ray8, hits8); Q8.cast++;
      const mt = Array.isArray(o.material) ? o.material[0] : o.material;
      for (const h of hits8) {
        if (hit8 && (top ? h.point.y <= hit8.point.y : h.distance >= hit8.distance)) continue;
        if (mt && mt.alphaTest > 0 && h.uv) {
          const A = alphaOf8(mt.map);
          if (A) { _uv8.copy(h.uv); mt.map.transformUv(_uv8); const px = clamp(Math.floor(_uv8.x * A.w), 0, A.w - 1), py = clamp(Math.floor(_uv8.y * A.h), 0, A.h - 1); if (A.a[(py * A.w + px) * 4 + 3] < 128) { Q8.gap++; continue; } }
        }
        hit8 = h; hitK8 = k;
      }
    }
    return hit8;
  }
  function layLeaf8(rec, size, stretch) {
    const P = plantIndex(), h = hit8, k = hitK8;
    Q8.hit++;
    const m = d.bloodTrail.drop(_bp.set(h.point.x, 0, h.point.z), size[0] + Math.random() * (size[1] - size[0]), h.point.y);
    if (!m) return false;
    P.mesh[k].getMatrixAt(P.idx[k], _pm); tmp8.matrixWorld.multiplyMatrices(P.mesh[k].matrixWorld, _pm);
    _n8.copy(h.face ? h.face.normal : _up8).transformDirection(tmp8.matrixWorld);
    if (_n8.dot(ray8.ray.direction) > 0) _n8.negate();
    if (stretch && followFronds && reverseFrond278(_n8, rec.runX, rec.runZ, ray8.ray.direction,
      P.TOP[k] - ground(P.X[k], P.Z[k]), BOW278.fern.tall)) m.geometry = d.bloodTrail.frond;
    m.quaternion.setFromUnitVectors(_up8, _n8); m.rotateY(Math.random() * Math.PI * 2);
    if (stretch) m.scale.z *= stretch;
    m.position.addScaledVector(_n8, 0.012);
    if (bloodK) { bloodK.set(k, (bloodK.get(k) || 0) + 1); (rec.leafK || (rec.leafK = [])).push(k); }
    mark(m, rec);
    return true;
  }
  function onLeaf8(rec, x, z, size, minH) {
    const P = plantIndex();
    if (!P.N || !d.bloodTrail || !plantsBy8(x, z, x, z).length) return false;
    const gy = ground(x, z);
    _o8.set(x, gy + 2.5, z); ray8.set(_o8, _dn8); ray8.far = 3;
    if (!castPlants8(true) || hit8.point.y < gy + minH) return false;
    return layLeaf8(rec, size, 0);
  }
  function onFrond8(rec, x, z, cx, cz, size) {
    const P = plantIndex(), F = BOW278.fern;
    let dx = cx - x, dz = cz - z; const dl = Math.hypot(dx, dz);
    if (!P.N || !d.bloodTrail || dl < 0.2) return false;
    dx /= dl; dz /= dl;
    const ox = x - dx * 0.5, oz = z - dz * 0.5, gy = ground(x, z);
    if (!plantsBy8(ox, oz, cx, cz).length) return false;
    const y = gy + F.chest[0] + Math.random() * (F.chest[1] - F.chest[0]);
    _o8.set(ox, y, oz); ray8.set(_o8, _d8.set(dx, -0.12, dz).normalize()); ray8.far = dl + 0.5 - F.lane * 0.5;
    if (!castPlants8(false) || hit8.point.y < gy + F.minH) return false;
    return layLeaf8(rec, size, 1.5);
  }
  function tint(rec, lit) {
    const c = T7 ? bloodTone277(rec.t, lit) : bloodColour276(rec.t, lit);
    for (const m of rec.ms) if (m.userData.b276 === rec.id && m.material) { m.material.color.setHex(c.colour); if (m.material.emissive) m.material.emissive.setHex(c.glow); }
  }
  let trT = 0, litOn = false;
  function trailTick(dt) {
    if (!TR.length) { Q6.words = ''; return; }
    for (const r of TR) { r.t += dt; if (T7 && r.trod && r.t > BOW277.blood.keep) untrod(r); }
    trT -= dt;
    if (trT > 0) return;
    trT = 0.25;
    const look = B.crouch && hunter.state !== 'dead', L = BOW276.blood.look;
    let lit = 0, nearest = 1e9;
    for (const r of TR) {
      const dd = Math.hypot(r.x - H.x, r.z - H.z);
      if (dd < nearest) nearest = dd;
      const k = look ? clamp((L + 1.5 - dd) / 1.5, 0, 1) : 0;
      if (k > 0) lit++;
      if (r.ms.length) tint(r, k);
    }
    Q6.lit = lit;
    const pts = TR.map((r) => [r.x, r.z]);
    Q6.words = look ? trailWords276(H.x, H.z, pts, B.aimYaw) : '';
    if (look && Q6.words && !litOn) { litOn = true; Q6.floats++; const r = TR.reduce((a, b) => (Math.hypot(b.x - H.x, b.z - H.z) < Math.hypot(a.x - H.x, a.z - H.z) ? b : a)); flt('血の跡', r.x, ground(r.x, r.z) + 0.9, r.z); d.sfx?.bowFull275?.(); }
    if (!look || nearest > BOW276.blood.near) litOn = false;
  }
  let PL = null;
  const _pm = new THREE.Matrix4(), _pw = new THREE.Matrix4(), _pp = new THREE.Vector3(), _pr = new THREE.Quaternion(), _ps = new THREE.Vector3();
  function plantIndex() {
    if (PL) return PL;
    const plant = /^(Grass Blades|Fern Fronds|Undergrowth Leaves)$/;
    const mesh = [], idx = [], X = [], Z = [], TOP = [];
    d.scene.traverse((o) => {
      if (!o.isInstancedMesh || o.p253cull) return;
      const mn = Array.isArray(o.material) ? o.material[0] && o.material[0].name : o.material && o.material.name;
      if (!plant.test(mn || '')) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const gt = o.geometry.boundingBox.max.y;
      o.updateWorldMatrix(true, false);
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, _pm); _pw.multiplyMatrices(o.matrixWorld, _pm); _pw.decompose(_pp, _pr, _ps);
        mesh.push(o); idx.push(i); X.push(_pp.x); Z.push(_pp.z); TOP.push(_pp.y + gt * _ps.y);
      }
    });
    const N = X.length, cell = new Map(), key = (x, z) => (Math.floor(x / 4) + 1000) * 4096 + (Math.floor(z / 4) + 1000);
    for (let k = 0; k < N; k++) { const q = key(X[k], Z[k]); let a = cell.get(q); if (!a) cell.set(q, (a = [])); a.push(k); }
    PL = { N, mesh, idx, X: Float32Array.from(X), Z: Float32Array.from(Z), TOP: Float32Array.from(TOP), cell, key, orig: new Float32Array(N * 16), sum: new Float32Array(N), has: new Uint8Array(N), on: new Uint8Array(N), last: new Float32Array(N), list: [], clock: 0, t: 0 };
    return PL;
  }
  const msum = (m) => { let s = 0; for (let q = 0; q < 16; q++) s += m.elements[q] * (q + 1); return s; };
  function plantTop(x, z) {
    const P = plantIndex();
    let best = 0;
    for (let ix = -1; ix <= 0; ix++) for (let iz = -1; iz <= 0; iz++) {
      const a = P.cell.get(P.key(x + ix * 4 + 2, z + iz * 4 + 2));
      if (!a) continue;
      for (const k of a) { if (Math.abs(P.X[k] - x) > 0.45 || Math.abs(P.Z[k] - z) > 0.45) continue; const h = P.TOP[k] - ground(P.X[k], P.Z[k]); if (h > best && !P.on[k]) best = h; }
    }
    return best;
  }
  const aimed = { m: null, x: 0, y: 0, z: 0 }, AIMD = [], _ad = [0, 0, 0];
  function aimDeer() {
    aimed.m = null;
    const c = crs();
    if (!c || !B.drawing) return null;
    const cp = d.camera.position;
    d.camera.getWorldDirection(camDir); _ad[0] = camDir.x; _ad[1] = camDir.y; _ad[2] = camDir.z;
    AIMD.length = 0; const ms = [];
    for (const m of c.list) if (m.kind === 'deer' && m.alive && !m.gone && m.inScene) { AIMD.push([m.x, m.y + BOW276.part.up, m.z]); ms.push(m); }
    const i = aimedDeer276(cp.x, cp.y, cp.z, _ad, AIMD);
    if (i < 0) return null;
    aimed.m = ms[i]; aimed.x = ms[i].x; aimed.y = ms[i].y + BOW276.part.up; aimed.z = ms[i].z;
    return aimed.m;
  }
  function part276(dt) {
    const P = plantIndex();
    if (!P.N) return;
    const on = !!aimDeer();
    if (!on && !P.list.length) return;
    P.clock += dt; P.t -= dt;
    if (P.t > 0) return;
    const R = BOW276.part; P.t = R.every;
    const dirty = [];
    if (on) {
      Q6.aimed = aimed.m.id;
      const cp = d.camera.position, L = Math.hypot(aimed.x - cp.x, aimed.z - cp.z) + R.past;
      const steps = Math.ceil(L / 2), ux = (aimed.x - cp.x) / Math.max(1e-3, L - R.past), uz = (aimed.z - cp.z) / Math.max(1e-3, L - R.past);
      const seen = new Set();
      for (let s = 0; s <= steps; s++) {
        const px = cp.x + ux * s * 2, pz = cp.z + uz * s * 2;
        for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
          const q = P.key(px + ix * 4, pz + iz * 4);
          if (seen.has(q)) continue; seen.add(q);
          const a = P.cell.get(q); if (!a) continue;
          for (const k of a) {
            const x = P.X[k], z = P.Z[k];
            const ring = Math.hypot(x - aimed.x, z - aimed.z) < R.ring;
            if (!ring && !onAim276(x, z, cp.x, cp.z, aimed.x, aimed.z)) continue;
            P.last[k] = P.clock;
            if (P.on[k] || (T7 && bloodK.has(k))) continue;
            const o = P.mesh[k], i = P.idx[k];
            if (!P.has[k]) { o.getMatrixAt(i, _pm); _pm.toArray(P.orig, k * 16); P.has[k] = 1; }
            _pm.fromArray(P.orig, k * 16); _pm.decompose(_pp, _pr, _ps);
            const fl = onAim276(x, z, cp.x, cp.z, aimed.x, aimed.z) ? R.flat : R.ringFlat;
            _ps.set(_ps.x * R.spread, _ps.y * fl, _ps.z * R.spread); _pm.compose(_pp, _pr, _ps); o.setMatrixAt(i, _pm); P.sum[k] = msum(_pm);
            P.on[k] = 1; P.list.push(k); Q6.parts++;
            if (dirty.indexOf(o) < 0) dirty.push(o);
          }
        }
      }
    }
    for (let j = P.list.length - 1; j >= 0; j--) {
      const k = P.list[j];
      if (on && P.clock - P.last[k] <= R.back) continue;
      const o = P.mesh[k], i = P.idx[k];
      o.getMatrixAt(i, _pm);
      if (Math.abs(msum(_pm) - P.sum[k]) < 1e-4) { _pw.fromArray(P.orig, k * 16); o.setMatrixAt(i, _pw); }
      P.on[k] = 0; P.list.splice(j, 1);
      if (dirty.indexOf(o) < 0) dirty.push(o);
    }
    for (const o of dirty) o.instanceMatrix.needsUpdate = true;
    Q6.parted = P.list.length;
  }
  const FALL = [];
  function falling(m, hop0, vx, vz, av) {
    if (!m || FALL.some((f) => f.m === m)) return;
    const sp = Math.hypot(vx, vz);
    let dx = sp > 0.3 ? vx / sp : Math.sin(m.facing), dz = sp > 0.3 ? vz / sp : Math.cos(m.facing);
    let side = m.deadSide || 1;
    if (av) { const cf = Math.cos(m.facing), sf = Math.sin(m.facing), ax = av[0] * cf - av[2] * sf; side = ax >= 0 ? 1 : -1; m.deadSide = side; }
    FALL.push({ m, t: 0, hop0: Math.max(0, hop0), dx, dz, sp: Math.min(9, Math.max(sp, 0.8)), side, legs: null });
    if (T7) { m.fall277 = 0; m.limp277 = null; B.killT = Math.min(B.killT, 0.2); B.killM = m; }
    Q6.falls++;
  }
  function fallTick(dt) {
    for (let i = FALL.length - 1; i >= 0; i--) {
      const f = FALL[i], m = f.m;
      f.t += dt;
      if (T7) m.fall277 = f.t;
      if (m.gone || !m.n || !m.n.Body || f.t > fallTime276() + 0.05) { FALL.splice(i, 1); continue; }
      const F = fall276(f.t), K = m.K, R = m.rig, Bd = R.body;
      const step = f.sp * F.speed * dt * 0.6;
      if (step > 0) {
        const nx = m.x + f.dx * step, nz = m.z + f.dz * step;
        let ok = true;
        for (const c of d.colliders || []) { if (!c || c.npc || !(c.r > 0.05)) continue; if (Math.abs(c.x - nx) < c.r + 0.5 && Math.abs(c.z - nz) < c.r + 0.5 && Math.hypot(c.x - nx, c.z - nz) < c.r + 0.4) { ok = false; break; } }
        if (ok) { m.x = nx; m.z = nz; m.y = ground(nx, nz); m.okX = nx; m.okZ = nz; }
      }
      const hop = f.hop0 * Math.max(0, 1 - f.t / 0.28) ** 2;
      m.root.position.set(m.x, m.y + hop - fin(m.sink), m.z);
      const dead = K.pose.dead || {}, roll = f.side * K.deadRoll * F.roll, dy = F.dy + ((dead.dy || 0) - F.dy) * Math.min(1, F.roll);
      m.n.Body.rotation.x = Bd.rx + fin(m.slope) + F.pitch;
      m.n.Body.rotation.z = Bd.rz + roll;
      m.n.Body.position.y = Bd.y + dy;
      m.pRoll = roll; m.pDy = dy; m.pPitch = F.pitch;
      for (const L of m.legs || []) {
        const nd = L.node, fore = L.d.fore;
        if (fore) nd.rotation.x = 0.95 * Math.min(1, f.t / 0.5) * (1 - Math.min(1, F.roll) * 0.65);
        else if (F.speed > 0.2) nd.rotation.x = Math.sin(f.t * 14) * 0.45 * F.speed;
      }
      const hr = R.rest && R.rest.Head;
      if (hr && m.n.Head) m.n.Head.rotation.x = hr.rx + 0.15 + 0.45 * Math.min(1, F.roll);
    }
  }
  function limpTick(dt) {
    for (const w of wounded) {
      const m = w.m;
      if (!m.alive || m.gone || !m.n || !m.n.Body) continue;
      const v = Math.hypot(fin(m.vx), fin(m.vz)), Bd = m.rig.body;
      const run = Math.min(1, v / 1.2);
      if (run < 0.05 && w.stS < 0) continue;
      Q6.limpT += dt;
      const L = limp276(fin(m.gait) * 2);
      m.n.Body.position.y += L.dy * run;
      m.n.Body.rotation.z += L.roll * run * w.side;
      if (m.n.Head && m.rig.rest && m.rig.rest.Head && m.state !== 'bound') m.n.Head.rotation.x += BOW276.limp.head * run;
      w.stT -= dt * run;
      if (w.stS < 0 && w.stT <= 0 && run > 0.5 && w.t > 1.5) { w.stS = 0; Q6.stumbles++; }
      if (w.stS >= 0) {
        w.stS += dt;
        const s = stumble276(w.stS);
        m.n.Body.rotation.x += s.pitch; m.n.Body.position.y += s.dy;
        m.x -= fin(m.vx) * dt * BOW276.limp.slow; m.z -= fin(m.vz) * dt * BOW276.limp.slow; m.root.position.x = m.x; m.root.position.z = m.z;
        if (w.stS > BOW276.limp.stumble) { w.stS = -1; const E = BOW276.limp.every; w.stT = E[0] + Math.random() * (E[1] - E[0]); }
      }
    }
  }
  const SL6 = [new THREE.Vector3()];
  function sight() {
    if (T7 && B.killW > 0 && B.killM && !B.drawing) { const m = B.killM; SL6[0].set(m.x, m.y + BOW277.kill.up * fin(m.scale, 1), m.z); return SL6; }
    if (!T6 || !B.drawing || !aimed.m) return null;
    SL6[0].set(aimed.x, aimed.y, aimed.z);
    return SL6;
  }
  const pickV = new THREE.Vector3();
  function arrowWorld(a, out) { return a.m.getWorldPosition(out); }
  function pickable(a) { return a.state === 'ground' || a.state === 'tree' || (a.state === 'deer' && a.deer && (!a.deer.alive || a.deer.gone)); }
  function pick(a) {
    const S = st();
    if (S.arrows >= C.quiver) { d.toast?.('矢筒がいっぱい', '矢は ' + C.quiver + ' 本まで'); return false; }
    if (a.m.parent !== d.scene) d.scene.attach(a.m);
    a.state = 'free'; a.m.visible = false; a.deer = null;
    S.arrows++; S.picked++; tally.picked++;
    d.sfx?.bowFull275?.();
    if (d.addFloat) { arrowWorld(a, pickV); d.addFloat('矢 +1', pickV.setY(pickV.y + 0.8), ''); }
    saveSoon();
    return true;
  }
  function nearestArrow(r, auto) {
    let best = null, bd = r;
    for (const a of ARR) {
      if (!pickable(a) || (auto && a.state === 'tree')) continue;
      arrowWorld(a, pickV);
      if (pickV.y - ground(pickV.x, pickV.z) > C.pick.reach) continue;
      const dd = Math.hypot(pickV.x - H.x, pickV.z - H.z);
      if (dd < bd) { bd = dd; best = a; }
    }
    return best;
  }
  function autoPick() {
    if (hunter.state !== 'move' && hunter.state !== 'charge') return;
    const a = nearestArrow(C.pick.auto, true);
    if (a && st().arrows < C.quiver) pick(a);
  }
  function fCand() {
    const a = nearestArrow(C.pick.f, false);
    if (!a) return null;
    arrowWorld(a, pickV);
    return { x: pickV.x, z: pickV.z, prompt: '<kbd>F</kbd> 矢を拾う' + (a.state === 'tree' ? '（幹から抜く）' : '') };
  }
  function interact() { const a = nearestArrow(C.pick.f, false); return a ? pick(a) : false; }
  const prompt = () => (nearestArrow(C.pick.f, false) ? '<kbd>F</kbd> 矢を拾う' : '');
  function talk() {
    const S = st(), first = !S.met;
    const lines = yaheiLines275(S);
    S.met = 1;
    return { lines, onClose: () => { if (first) d.saveGame?.('bow275 met'); setTimeout(() => openBench(), 0); } };
  }
  const doc = typeof document !== 'undefined' ? document : null;
  let bench = null, benchOpen = false;
  function benchHtml() {
    const S = st(), inv = G.inv || {};
    let h = '<div class="b275h">弓師の弥平の作業台</div><div class="b275s">' + (S.bow ? (S.tier >= 2 ? '鹿角弓' : '狩り弓') + '　矢 ' + S.arrows + ' / ' + C.quiver : '弓はまだない') + '</div>';
    RECIPES275.forEach((r, i) => {
      const why = canMake275(r.id, inv, S);
      const need = Object.entries(r.need).map(([k, n]) => `<span class="${fin(inv[k]) >= n ? 'ok' : 'no'}">${ITEM_NAMES[k] || k} ${fin(inv[k])}/${n}</span>`).join('');
      h += `<div class="b275r${why ? ' dim' : ''}"><div class="b275n"><kbd>${i + 1}</kbd> ${r.name}</div><div class="b275d">${r.note}</div><div class="b275m">${need}</div>` +
        `<button type="button" data-r="${r.id}" ${why ? 'disabled' : ''}>${why || '作る'}</button></div>`;
    });
    h += '<div class="b275f"><span class="k227"><kbd>Esc</kbd> 閉じる　弓は <kbd>Y</kbd> で持ち替え、<kbd>C</kbd> でかがむ</span><span class="t227">弓は左上の「道具」の「弓」で持ち替え、「かがむ」もそこにある</span></div>';
    return h;
  }
  function openBench() {
    if (!doc || benchOpen) return;
    if (!bench) {
      const style = doc.createElement('style');
      style.textContent = `#bench275{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,92vw);padding:16px 18px 12px;background:rgba(16,13,10,.92);border:1px solid rgba(226,197,138,.45);border-radius:6px;color:#efe6d4;font:13px/1.6 sans-serif;z-index:40;display:none}
#bench275 .b275h{font-family:"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;font-size:17px;letter-spacing:.3em;color:#e2c58a}
#bench275 .b275s{font-size:12px;color:#bfae8f;margin:2px 0 8px}
#bench275 .b275r{position:relative;padding:8px 92px 8px 10px;margin:6px 0;border-left:2px solid rgba(226,197,138,.6);background:rgba(226,197,138,.06)}
#bench275 .b275r.dim{opacity:.62}
#bench275 .b275n{font-weight:600;letter-spacing:.12em}
#bench275 .b275d{font-size:12px;color:#cdbf9f}
#bench275 .b275m span{display:inline-block;margin-right:10px;font-size:12px}#bench275 .b275m .ok{color:#cfe3a8}#bench275 .b275m .no{color:#e3a08a}
#bench275 button{position:absolute;right:10px;top:50%;transform:translateY(-50%);min-width:74px;font:inherit;font-size:12px;color:#f3ead8;background:rgba(226,197,138,.16);border:1px solid rgba(226,197,138,.7);border-radius:3px;padding:4px 8px;cursor:pointer}
#bench275 button:disabled{cursor:default;color:#a89a80;border-color:rgba(226,197,138,.25);background:none}
#bench275 kbd{border:1px solid rgba(232,220,196,.38);border-radius:2px;padding:0 4px;font-family:inherit}
#bench275 .b275f{margin-top:8px;font-size:11px;color:#bfae8f}`;
      doc.head.appendChild(style);
      bench = doc.createElement('div'); bench.id = 'bench275';
      bench.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-r]'); if (b) makeIt(b.getAttribute('data-r')); });
      doc.body.appendChild(bench);
      addEventListener('keydown', (e) => {
        if (!benchOpen) return;
        if (e.code === 'Escape' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); closeBench(); return; }
        const n = /^Digit([1-9])$/.exec(e.code);
        if (n && RECIPES275[+n[1] - 1]) { e.preventDefault(); e.stopPropagation(); makeIt(RECIPES275[+n[1] - 1].id); }
      }, true);
    }
    bench.innerHTML = benchHtml(); bench.style.display = 'block'; benchOpen = true;
    d.ui?.(true);
    d.log?.('bow275 bench open');
  }
  function closeBench() { if (!benchOpen) return; benchOpen = false; if (bench) bench.style.display = 'none'; d.ui?.(false); }
  function makeIt(id) {
    const S = st();
    if (!G.inv) return false;
    if (!make275(id, G.inv, S)) { d.sfx?.at?.(C.npc.pos[0], C.npc.pos[1]).arrowHit275?.('soil', 0.4); return false; }
    d.sfx?.bowMake275?.();
    const r = RECIPES275.find((x) => x.id === id);
    if (id === 'bow') { B.held = true; S.held = 1; d.banner?.('狩り弓を手に入れた', 'Y で鉈と持ち替え、長押しで引き絞り、離して射る。C でかがむ'); }
    else if (id === 'antler') d.banner?.('鹿角弓に仕立て直した', '引きが速く、矢がまっすぐ遠くまで伸びる');
    else d.toast?.(r.name + 'を作った', '矢 ' + S.arrows + ' 本');
    d.log?.(`bow275 made ${id}: arrows=${S.arrows} tier=${S.tier}`);
    d.onMade?.();
    d.saveGame?.('bow275 ' + id);
    if (bench) bench.innerHTML = benchHtml();
    return true;
  }
  const _wq = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _v = new THREE.Vector3(), _sh = new THREE.Vector3();
  function armTo(part, dir, out) {
    part.parent.getWorldQuaternion(_pq);
    _v.copy(dir).applyQuaternion(_pq.invert()).normalize();
    const a = clamp(_v.x, -0.999, 0.999), q = Math.sqrt(1 - a * a);
    out.z = Math.asin(a); out.x = Math.atan2(-_v.z / q, -_v.y / q);
    return out;
  }
  const angL = { x: 0, z: 0 }, angR = { x: 0, z: 0 };
  const POSE = { stance: 1.15, cant: 0.12, carryTilt: 1.0, crouchTilt: 0.35, armRest: [-0.35, 0.12], nockBack: 0.6, nockRest: 0.06, side: 0.03 };
  function after(dt) {
    const S = st();
    const free = hunter.state === 'move' || hunter.state === 'charge';
    const P = hunter.out, p = hunter.p;
    B.crouchW += ((B.crouch && free ? 1 : 0) - B.crouchW) * (1 - Math.exp(-8 * dt));
    if (!B.held || !S.bow) {
      held.g.visible = false; nocked.visible = false;
      if (B.wasHeld && hunter.weapon && hunter.weapon.mesh) hunter.weapon.mesh.visible = true;
      B.wasHeld = false;
      B.camW += (0 - B.camW) * (1 - Math.exp(-8 * dt)); B.zoom = fin(B.zoom) * Math.exp(-8 * dt); B.followT = 0;
      if (B.crouchW > 0.01 && P && p) { crouchPose(P, B.crouchW, 0); hunter.applyPose(); knees(); } else knees(true);
      if (RIG) RIG.arm.off(), riders(false);
      return;
    }
    B.wasHeld = true;
    if (hunter.weapon && hunter.weapon.mesh) hunter.weapon.mesh.visible = false;
    if (free && B.attack && !B.drawing && !B.blockT && canAct()) startDraw();
    if (B.drawing && (!B.attack || !free)) endDraw(free);
    if (B.blockT > 0) B.blockT = Math.max(0, B.blockT - dt);
    if (B.drawing) {
      B.drawT += dt;
      B.draw = drawAt275(B.drawT, S.tier);
      if (B.draw >= 1) { if (!B.full) { B.full = true; B.fullT = 0; d.sfx?.bowFull275?.(); } else B.fullT += dt; }
    }
    if (B.followT > 0) B.followT = Math.max(0, B.followT - dt);
    const dk = B.drawing ? Math.min(1, B.drawT / 0.18) : B.followT > 0 ? 1 : 0;
    B.poseW += (dk - B.poseW) * (1 - Math.exp(-14 * dt));
    if (T7) {
      B.killT += dt;
      if (B.drawing || !B.killM || B.killM.gone || fin(hunter.speed) > 3.2 || !free) B.killT = 99;
      B.killW = killW277(B.killT);
      if (B.killW > 0) Q7.killF++;
    }
    const kw = T7 ? B.killW : 0;
    B.camW += ((B.drawing || B.followT > 0 || kw > 0 ? 1 : 0) - B.camW) * (1 - Math.exp(-7 * dt));
    const zw = B.drawing ? C.zoom * B.draw : B.followT > 0 ? C.zoom : kw > 0 ? C.zoom * BOW277.kill.zoom * kw : 0;
    B.zoom = fin(B.zoom) + (zw - fin(B.zoom)) * (1 - Math.exp(-(zw > fin(B.zoom) ? 4 : 6) * dt));
    d.camera.getWorldDirection(camDir);
    const aimYaw = Math.atan2(camDir.x, camDir.z);
    const w = B.poseW;
    if (free && w > 0.01) {
      const want = aimYaw - (RIG ? BOW276.pose.stance : POSE.stance) * w;
      hunter.facing = hunter.facing + wrap(want - hunter.facing) * Math.min(1, w * 1.5);
      hunter.root.rotation.y = hunter.facing;
    }
    if (free && P && p) {
      crouchPose(P, B.crouchW, w);
      P.armLX = POSE.armRest[0]; P.armLZ = POSE.armRest[1];
      P.armRX = -0.2; P.armRZ = -0.08; P.handRX = 0; P.handRY = 0;
      hunter.applyPose(); hunter.root.updateWorldMatrix(true, true);
      if (w > 0.01) {
        aimPoint(aimP);
        p.ArmL.getWorldPosition(_sh);
        _v.subVectors(aimP, _sh).normalize();
        if (RIG) {
          P.headY = (P.headY || 0) + 0.5 * w; P.headX = (P.headX || 0) - 0.05 * w;
          hunter.applyPose(); hunter.root.updateWorldMatrix(true, true);
          const Z = BOW276.pose;
          _anc.set(Z.anchor[0], Z.anchor[1], Z.anchor[2]).applyMatrix4(p.Head.matrixWorld);
          (p.HandL || p.ArmL).getWorldPosition(_rest);
          const r = _rest.distanceTo(_sh);
          _ar.subVectors(aimP, _anc).normalize();
          const ox = _anc.x - _sh.x, oy = _anc.y - _sh.y, oz = _anc.z - _sh.z, bq = ox * _ar.x + oy * _ar.y + oz * _ar.z, cq = ox * ox + oy * oy + oz * oz - r * r, disc = bq * bq - cq;
          if (disc > 0) { const t = -bq + Math.sqrt(disc); if (t > 0.1) _v.copy(_anc).addScaledVector(_ar, t).sub(_sh).normalize(); }
          P.headY -= 0.5 * w; P.headX += 0.05 * w;
        }
        _f3.copy(_v);
        armTo(p.ArmL, _v, angL);
        if (RIG) {
          P.armLX = angL.x; P.armLZ = angL.z; hunter.applyPose(); hunter.root.updateWorldMatrix(true, true);
          (p.HandL || p.ArmL).getWorldPosition(_rest); _f1.subVectors(_rest, _sh).normalize();
          _v.copy(_f3).multiplyScalar(2).sub(_f1).normalize();
          armTo(p.ArmL, _v, angL);
        }
        P.armLX = POSE.armRest[0] + (angL.x - POSE.armRest[0]) * w; P.armLZ = POSE.armRest[1] + (angL.z - POSE.armRest[1]) * w;
        P.headY = (P.headY || 0) + 0.5 * w; P.headX = (P.headX || 0) - 0.05 * w;
        hunter.applyPose(); hunter.root.updateWorldMatrix(true, true);
      }
    }
    placeBow(w);
    if (free && P && p && w > 0.01) {
      p.ArmR.getWorldPosition(_sh);
      nocked.getWorldPosition(nockW);
      _v.subVectors(nockW, _sh).normalize();
      armTo(p.ArmR, _v, angR);
      P.armRX = -0.2 + (angR.x + 0.2) * w; P.armRZ = -0.08 + (angR.z + 0.08) * w;
      hunter.applyPose();
    }
    if (free && P && p) knees(); else knees(true);
    if (RIG) { if (free && P && p && w > 0.01) drawArm(w); else { RIG.arm.off(); riders(false); } }
  }
  function crouchPose(P, c, w) {
    if (!(c > 0.01)) return;
    const K = C.crouch;
    P.hipsY = (P.hipsY || 0) - K.hips * c;
    P.torsoX = (P.torsoX || 0) + K.lean * c * (1 - 0.7 * w);
    P.headX = (P.headX || 0) - K.lean * 0.6 * c * (1 - 0.7 * w);
    const ls = 1 - K.hips / 0.9 * c;
    P.legLS = Math.min(fin(P.legLS, 1), ls); P.legRS = Math.min(fin(P.legRS, 1), ls);
    if (RIG) { RIG.ls[0] = P.legLS; RIG.ls[1] = P.legRS; RIG.lsSet = true; P.legLS = 1; P.legRS = 1; }
  }
  const RIG = T6 ? rig276() : null;
  function rig276() {
    try {
      const p = hunter.p, Z = BOW276.pose;
      if (!p || !p.ArmR || !p.HandR || !p.LegL || !p.LegR || !p.Head || !p.ArmR.geometry || !p.LegL.geometry) return null;
      for (const o of [p.ArmR, p.LegL, p.LegR]) if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const elbow = centreAt276(p.ArmR.geometry, Z.elbowY);
      const arm = makeHinge276(p.ArmR, [elbow], Z.blend);
      const K7 = BOW277.knee;
      const legs = [p.LegL, p.LegR].map((L) => {
        const knee = centreAt276(L.geometry, Z.kneeY), ankle = centreAt276(L.geometry, Z.ankleY);
        const h = T7 ? makeHinge276(L, [new THREE.Vector3(0, 0, 0), knee, ankle], Z.blend, { arc: true, splits: [K7.split], blends: [K7.hipBlend, K7.kneeBlend, K7.ankleBlend], thin: K7.thin }) : makeHinge276(L, [knee, ankle], Z.blend);
        return { L, knee, ankle, h, hip7: T7, sole: -L.geometry.boundingBox.min.y, on: false };
      });
      if (!arm || legs.some((l) => !l.h)) return null;
      const r = p.HandR.userData.rest && p.HandR.userData.rest.pos;
      const wrist = r ? new THREE.Vector3(r.x, r.y, r.z) : p.HandR.position.clone();
      return { arm, elbow, legs, wrist, ls: [1, 1], lsSet: false, riders: [], ridersOn: false };
    } catch (e) { console.info('[bow276] no joints: ' + (e && e.message)); return null; }
  }
  const _qx = new THREE.Quaternion(), _X = new THREE.Vector3(1, 0, 0);
  function knees(off) {
    if (!RIG) return;
    const set = RIG.lsSet; RIG.lsSet = false;
    for (let s = 0; s < 2; s++) {
      const g = RIG.legs[s], ls = set && !off ? RIG.ls[s] : 1;
      if (!(ls < 0.999)) { g.h.off(); continue; }
      const ay = g.ankle.y, az = g.ankle.z, al = Math.hypot(ay, az), D = Math.max(0.2, al - (1 - ls) * g.sole), k = D / al;
      const Py = ay * k, Pz = az * k;
      const uy = g.knee.y, uz = g.knee.z, vy = ay - uy, vz = az - uz;
      const t = twoBone276(Math.hypot(uy, uz), Math.hypot(vy, vz), D);
      const ny = Py / t.d, nz = Pz / t.d;
      const Ky = ny * t.x + nz * t.h, Kz = nz * t.x - ny * t.h;
      const th1 = turnX276(uy, uz, Ky, Kz), th2 = turnX276(vy, vz, Py - Ky, Pz - Kz) - th1;
      if (g.hip7) { g.h.set(th1, th2, -(th1 + th2)); Q7.hips++; }
      else { g.L.quaternion.multiply(_qx.setFromAxisAngle(_X, th1)); g.h.set(th2, -(th1 + th2)); }
      Q6.knee = [+th1.toFixed(2), +th2.toFixed(2)];
    }
  }
  const _rv = new THREE.Vector3(), _rq = new THREE.Quaternion();
  function riders(on, th = 0) {
    const A = hunter.p.ArmR, Hd = hunter.p.HandR;
    if (on && !RIG.ridersOn) {
      RIG.riders.length = 0;
      for (const o of A.children) if (!o.userData.piece276) RIG.riders.push({ o, p: o === Hd ? RIG.wrist.clone() : o.position.clone(), q: o.quaternion.clone(), hand: o === Hd });
      RIG.ridersOn = true;
    }
    if (!on) {
      if (RIG.ridersOn) { for (const r of RIG.riders) { r.o.position.copy(r.p); if (!r.hand) r.o.quaternion.copy(r.q); } RIG.ridersOn = false; }
      return;
    }
    const M = RIG.arm.matrix(1);
    _qx.setFromAxisAngle(_X, th);
    for (const r of RIG.riders) {
      r.o.position.copy(r.p).applyMatrix4(M);
      if (r.hand) r.o.quaternion.copy(_qx); else r.o.quaternion.copy(_qx).multiply(r.q);
    }
  }
  const _S = new THREE.Vector3(), _T = new THREE.Vector3(), _E = new THREE.Vector3(), _n = new THREE.Vector3(), _pl = new THREE.Vector3(), _ar = new THREE.Vector3();
  const _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _e3 = new THREE.Vector3(), _f1 = new THREE.Vector3(), _f2 = new THREE.Vector3(), _f3 = new THREE.Vector3();
  const _Ml = new THREE.Matrix4(), _Mw = new THREE.Matrix4(), _ql = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _wl = new THREE.Vector3(), _anc = new THREE.Vector3(), _rest = new THREE.Vector3(), _ws = new THREE.Vector3();
  function wristAt(th, out) { const J = RIG.elbow; out.copy(RIG.wrist).sub(J).applyAxisAngle(_X, th).add(J); return out; }
  function drawArm(w) {
    const p = hunter.p, A = p.ArmR, Z = BOW276.pose;
    held.g.updateMatrixWorld(true);
    _rest.set(POSE.side, 0, tip.z - Z.restNock).applyMatrix4(held.g.matrixWorld);
    p.Head.updateWorldMatrix(true, false);
    _anc.set(Z.anchor[0], Z.anchor[1], Z.anchor[2]).applyMatrix4(p.Head.matrixWorld);
    _ar.subVectors(grip, _anc).normalize();
    const dr = B.drawing ? B.draw : B.followT > 0 ? 1 : 0;
    _T.copy(_rest).lerp(_anc, dr);
    if (!B.drawing && B.followT > 0) _T.addScaledVector(_ar, -0.07);
    _T.lerp(_rest, 1 - w);
    _T.addScaledVector(_ar, -Z.wristBack);
    A.updateWorldMatrix(true, false);
    A.getWorldPosition(_S); A.getWorldScale(_ws);
    const sc = _ws.x || 1, dWant = _S.distanceTo(_T) / sc;
    let lo = -2.6, hi = 0, th = 0;
    if (dWant >= wristAt(0, _wl).length()) th = 0;
    else if (dWant <= wristAt(lo, _wl).length()) th = lo;
    else { for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (wristAt(m, _wl).length() > dWant) hi = m; else lo = m; } th = (lo + hi) / 2; }
    wristAt(th, _wl);
    const dd = _wl.length() * sc;
    _n.subVectors(_T, _S).normalize();
    const tb = twoBone276(RIG.elbow.length() * sc, RIG.wrist.distanceTo(RIG.elbow) * sc, dd);
    _pl.copy(_ar).multiplyScalar(-Z.pole[0]); _pl.y += Z.pole[1];
    _pl.addScaledVector(_n, -_pl.dot(_n));
    if (_pl.lengthSq() < 1e-6) _pl.set(0, 1, 0).addScaledVector(_n, -_n.y);
    _pl.normalize();
    _E.copy(_S).addScaledVector(_n, tb.x).addScaledVector(_pl, tb.h);
    _e1.copy(_wl).normalize(); _e3.copy(_X).addScaledVector(_e1, -_e1.x).normalize().negate(); _e2.crossVectors(_e3, _e1);
    _f1.copy(_n); _f3.crossVectors(_pl, _n).normalize(); _f2.crossVectors(_f3, _f1);
    _Ml.makeBasis(_e1, _e2, _e3); _Mw.makeBasis(_f1, _f2, _f3);
    _ql.setFromRotationMatrix(_Ml); _qw.setFromRotationMatrix(_Mw);
    _qw.multiply(_ql.invert());
    A.parent.getWorldQuaternion(_wq);
    A.quaternion.copy(_wq.invert().multiply(_qw));
    A.updateMatrixWorld(true);
    RIG.arm.set(th);
    riders(true, th);
    A.updateMatrixWorld(true);
    Q6.elbow = +th.toFixed(2); Q6.poses++;
    p.HandR.getWorldPosition(_ws);
    _E.copy(RIG.elbow).applyMatrix4(A.matrixWorld);
    _f1.subVectors(_ws, _E).normalize();
    nockW.copy(_ws).addScaledVector(_f1, Z.wristBack);
    Q6.anchorGap = +nockW.distanceTo(_anc).toFixed(3);
    _bp.copy(nockW); held.g.worldToLocal(_bp);
    string3(held.s1, tip.y, _bp); string3(held.s2, -tip.y, _bp);
    if (nocked.visible) {
      nocked.position.copy(nockW);
      aimPoint(aimP);
      _f2.subVectors(aimP, nockW).normalize();
      nocked.quaternion.setFromUnitVectors(_z, _f2);
    }
  }
  function string3(s, ty, b) {
    _a.set(0, ty, tip.z);
    s.position.copy(_a);
    const dx = b.x - _a.x, dy = b.y - _a.y, dz = b.z - _a.z, l = Math.hypot(dx, dy, dz) || 1;
    _q.setFromUnitVectors(_up, _wl.set(dx / l, dy / l, dz / l)); s.quaternion.copy(_q);
    s.scale.set(1, l, 1);
  }
  function placeBow(w) {
    const p = hunter.p;
    const hand = p.HandL || p.ArmL;
    hand.getWorldPosition(grip);
    const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing);
    if (w > 0.01) { aimPoint(aimP); _v.subVectors(aimP, grip).normalize(); }
    else _v.set(fx, 0, fz);
    const cx = fx + (_v.x - fx) * w, cy = _v.y * w, cz = fz + (_v.z - fz) * w;
    bz.set(cx, cy, cz).normalize();
    const tilt = (POSE.carryTilt + POSE.crouchTilt * B.crouchW) * (1 - w);
    by.set(0, Math.cos(tilt), 0).addScaledVector(bz, Math.sin(tilt));
    bx.crossVectors(by, bz).normalize();
    by.addScaledVector(bx, POSE.cant * w);
    by.addScaledVector(bz, -by.dot(bz)).normalize();
    bx.crossVectors(by, bz).normalize();
    bowM.makeBasis(bx, by, bz);
    held.g.quaternion.setFromRotationMatrix(bowM);
    held.g.position.copy(grip);
    held.g.visible = true;
    const nz = tip.z - POSE.nockRest * w - POSE.nockBack * B.draw * w;
    string(held.s1, tip.y, nz); string(held.s2, -tip.y, nz);
    const has = w > 0.05 && B.drawing && st().arrows > 0;
    nocked.visible = has;
    if (has) {
      held.g.updateMatrixWorld(true);
      nockW.set(POSE.side, 0, nz).applyMatrix4(held.g.matrixWorld);
      nocked.position.copy(nockW);
      nocked.quaternion.copy(held.g.quaternion);
    } else nockW.set(POSE.side, 0, nz).applyMatrix4(held.g.matrixWorld);
  }
  const lookV = new THREE.Vector3(), killV = new THREE.Vector3(), killL = new THREE.Vector3();
  function look(out) {
    const cam = d.cam;
    if (!cam || !(B.camW > 1e-3)) return out;
    const e = clamp(C.aimLook.zero - fin(cam.pitch, 0.3), C.aimLook.down, C.aimLook.up), yaw = fin(cam.yaw) + fin(cam.occSwing), ce = Math.cos(e);
    B.lookE = e;
    const k = Math.min(1, B.camW) * C.aimLook.right, rx = Math.cos(yaw) * k, rz = -Math.sin(yaw) * k;
    if (Number.isFinite(rx + rz)) { d.camera.position.x += rx; d.camera.position.z += rz; const ey = hunter.pos.y + C.aimLook.eye - C.crouch.hips * B.crouchW; if (Number.isFinite(ey)) d.camera.position.y += (ey - d.camera.position.y) * Math.min(1, B.camW); }
    lookV.set(-Math.sin(yaw) * ce, Math.sin(e), -Math.cos(yaw) * ce).multiplyScalar(30).add(d.camera.position);
    if (T7 && B.killW > 0 && B.killM) {
      const m = B.killM, K7 = BOW277.kill;
      killV.set(m.x, m.y + K7.up * fin(m.scale, 1), m.z);
      const dd = killV.distanceTo(d.camera.position);
      if (dd > 1.5) {
        killV.sub(d.camera.position).multiplyScalar(30 / dd).add(d.camera.position);
        killL.lerp(killV, killL.lengthSq() > 0 ? 1 - Math.exp(-K7.rate * fin(m._dt275, 1 / 60)) : 1);
        lookV.lerp(killL, K7.k * B.killW);
        Q7.killSeen++;
      }
    } else killL.set(0, 0, 0);
    if (Number.isFinite(lookV.x + lookV.y + lookV.z)) out.lerp(lookV, Math.min(1, B.camW));
    return out;
  }
  let panel = null, pText = null, pArrow = null, lastText = '', lastDeg = 999, ret = null, retTicks = null, retOn = false, retK = -1, tickKey = '';
  let stand341V = -1, stand341T = '';
  const stand341 = () => { if (stand341V !== K341.v) { stand341V = K341.v; stand341T = keys341('<br>立っている（C でかがむ）'); } return stand341T; };
  if (doc) {
    panel = doc.createElement('div'); panel.id = 'bow275panel';
    panel.style.cssText = 'position:fixed;right:18px;top:200px;width:168px;padding:6px 8px 5px;color:#efe6d4;font:12px/1.45 sans-serif;background:rgba(10,10,8,.42);border-radius:8px;display:none;z-index:6;pointer-events:none';
    panel.innerHTML = '<div style="display:flex;align-items:center;gap:6px"><svg width="26" height="26" viewBox="-13 -13 26 26"><circle r="11" fill="none" stroke="rgba(239,230,212,.35)"/><path id="bow275wind" d="M0 -9 L4 3 L0 1 L-4 3 Z" fill="#e2c58a"/></svg><div id="bow275text"></div></div>';
    doc.body.appendChild(panel);
    pText = panel.querySelector('#bow275text'); pArrow = panel.querySelector('#bow275wind');
    ret = doc.createElement('div'); ret.id = 'bow275ret';
    ret.style.cssText = 'position:fixed;left:50%;top:50%;width:0;height:0;z-index:7;pointer-events:none;display:none';
    ret.innerHTML = '<div id="bow275ring" style="position:absolute;left:-30px;top:-30px;width:60px;height:60px;border:1.5px solid rgba(243,234,216,.75);border-radius:50%;box-shadow:0 0 3px rgba(0,0,0,.7)"></div>' +
      '<div style="position:absolute;left:-1.5px;top:-1.5px;width:3px;height:3px;background:#f3ead8;border-radius:50%;box-shadow:0 0 2px #000"></div><div id="bow275ticks"></div>';
    doc.body.appendChild(ret);
    retTicks = ret.querySelector('#bow275ticks');
  }
  function herdNear() {
    const c = crs();
    if (!c) return null;
    let n = 0, graze = 0, up = 0, alert = 0, flee = 0, best = null, bd = C.hud.near;
    for (const m of c.list) {
      if (m.kind !== 'deer' || !m.alive || m.gone) continue;
      const dd = Math.hypot(m.x - H.x, m.z - H.z);
      if (dd > C.hud.near) continue;
      n++;
      if (m.state === 'graze') graze++; else if (m.state === 'alert' || m.state === 'stamp') alert++; else if (m.state === 'bound' || m.state === 'flee' || m.state === 'hurt') flee++; else up++;
      if (dd < bd) { bd = dd; best = m; }
    }
    return n ? { n, graze, up, alert, flee, best, dist: bd } : null;
  }
  function hud(dt) {
    if (!panel) return;
    const S = st(), herd = S.bow ? herdNear() : null;
    const show = !!(S.bow && (B.held || B.crouch || herd)) && canAct();
    panel.style.display = show ? 'block' : 'none';
    if (show) {
      let t = '<b>' + (B.held ? (S.tier >= 2 ? '鹿角弓' : '狩り弓') : '鉈（Y で弓）') + '</b>　矢 ' + S.arrows + (B.crouch ? '<br>かがんでいる' : stand341());
      if (herd) {
        const side = windSide275(H.x, H.z, herd.best.x, herd.best.z, WIND);
        t += '<br>鹿 ' + Math.round(herd.dist) + 'm：' + (herd.flee ? '逃げた' : herd.alert ? '<span style="color:#f0b48a">警戒している</span>' : herd.up ? '顔を上げた' : '草を食んでいる');
        const far286 = side === 'up' && scentK286() < 1 && herd.dist >= BOW275.sense.scentR * scentK286();
        t += '<br>風：' + (far286 ? '風上（燻しの匂いに紛れて届かない）' : side === 'up' ? '<span style="color:#f0b48a">' + WIND_WORDS275.up + '</span>' : WIND_WORDS275[side]);
      }
      if (T6 && Q6.words) t += '<br><span style="color:#f0a090">' + Q6.words + '</span>';
      if (B.drawing) t += '<br>' + (B.full ? (B.fullT > C.draw.hold ? '<span style="color:#f0b48a">腕が震える</span>' : '引き切った') : '引き絞る ' + Math.round(B.draw * 100) + '%');
      if (t !== lastText) { lastText = t; pText.innerHTML = t; }
      d.camera.getWorldDirection(camDir);
      const vy = Math.atan2(camDir.x, camDir.z), wa = Math.atan2(WIND[0], WIND[1]);
      const deg = Math.round((-(wa - vy)) * 180 / Math.PI);
      if (deg !== lastDeg) { lastDeg = deg; pArrow.setAttribute('transform', 'rotate(' + deg + ')'); }
    }
    const on = B.held && B.drawing && canAct();
    if (on !== retOn) { retOn = on; ret.style.display = on ? 'block' : 'none'; }
    if (on) {
      const k = Math.round((1 - B.draw) * 20) / 20;
      if (k !== retK) { retK = k; const r = 12 + 26 * k; const ring = ret.firstChild; ring.style.left = ring.style.top = -r + 'px'; ring.style.width = ring.style.height = 2 * r + 'px'; ring.style.borderColor = B.draw >= 1 ? 'rgba(226,197,138,.95)' : 'rgba(243,234,216,.7)'; }
      const fov = (d.camera.fov || 55) * Math.PI / 180, px = (doc.documentElement.clientHeight || 720) / (2 * Math.tan(fov / 2));
      const cross = -(WIND[0] * Math.cos(B.aimYaw || 0) - WIND[1] * Math.sin(B.aimYaw || 0));
      let html = '';
      for (const r of [20, 30, 40]) {
        const f = fall275(r, Math.max(0.3, B.draw), st().tier, cross);
        const y = Math.round(Math.atan2(f.drop, r) * px), x = Math.round(Math.atan2(f.drift, r) * px);
        html += `<div style="position:absolute;left:${x - 7}px;top:${y}px;width:14px;height:1.5px;background:rgba(243,234,216,.8)"></div><div style="position:absolute;left:${x + 10}px;top:${y - 7}px;font:10px sans-serif;color:rgba(243,234,216,.85);text-shadow:0 1px 2px #000">${r}</div>`;
      }
      if (html !== tickKey) { tickKey = html; retTicks.innerHTML = html; }
      if (B.fullT > C.draw.hold) { const s = shake275(B.fullT) * px; ret.style.transform = `translate(${((Math.random() - 0.5) * s).toFixed(1)}px,${((Math.random() - 0.5) * s).toFixed(1)}px)`; } else if (ret.style.transform) ret.style.transform = '';
    }
  }
  let saveT = -1;
  function saveSoon() { saveT = 1.2; }
  function update(dt) {
    if (!(dt > 0)) { hud(0); return; }
    hookOn();
    H.x = hunter.pos.x; H.z = hunter.pos.z;
    windNow();
    d.camera.getWorldDirection(camDir); B.aimYaw = Math.atan2(camDir.x, camDir.z);
    const c = crs();
    if (c) for (const m of c.list) if (m.kind === 'deer') m._dt275 = dt;
    for (const a of ARR) {
      if (a.state === 'fly') fly(a, dt);
      else if (a.state === 'deer' && a.deer && a.deer.gone) { d.scene.attach(a.m); a.state = 'ground'; arrowWorld(a, pickV); a.m.position.y = Math.max(a.m.position.y, ground(pickV.x, pickV.z) + 0.05); a.deer = null; }
    }
    bleed(dt);
    if (T6) {
      fallTick(dt); limpTick(dt); trailTick(dt); part276(dt);
      for (const a of ARR) if (a.streak) a.streak.draw(dt, d.camera);
    }
    autoPick();
    hud(dt);
    if (saveT > 0) { saveT -= dt; if (saveT <= 0) d.saveGame?.('bow275', { sync: false }); }
  }
  const _e = new THREE.Euler();
  function groundList() {
    const out = [];
    for (const a of ARR) {
      if (out.length >= C.ground || !(a.state === 'ground' || a.state === 'tree')) continue;
      a.m.getWorldDirection(_dir);
      out.push([+a.m.position.x.toFixed(2), +a.m.position.y.toFixed(2), +a.m.position.z.toFixed(2), +Math.atan2(_dir.x, _dir.z).toFixed(2), +Math.asin(clamp(_dir.y, -1, 1)).toFixed(2)]);
    }
    return out;
  }
  function save() { const S = st(); S.ground = groundList(); S.held = B.held ? 1 : 0; S.crouch = B.crouch ? 1 : 0; return S; }
  function load() {
    for (const a of ARR) { if (a.m.parent !== d.scene) d.scene.attach(a.m); a.state = 'free'; a.m.visible = false; a.deer = null; }
    for (const w of wounded) if (w.m.limp277 === w) w.m.limp277 = null;
    wounded.length = 0; endDraw(false);
    if (T7) { for (const r of TR) untrod(r); B.killT = 99; B.killM = null; }
    if (T6) { TR.length = 0; FALL.length = 0; }
    const S = st();
    B.held = !!(S.bow && S.held); B.crouch = !!S.crouch;
    for (const g of S.ground) lay(g);
    void _e;
  }
  const objF = { text: '', target: null, label: '' }, yaheiV = new THREE.Vector3(C.npc.pos[0], 0, C.npc.pos[1]), meadowV = new THREE.Vector3(-22, 0, 34), trailV = new THREE.Vector3();
  let objKey = '';
  const deerNear = () => { const c = crs(); if (c) for (const m of c.list) if (m.kind === 'deer' && m.alive && !m.gone && Math.hypot(m.x - H.x, m.z - H.z) < 60) return true; return false; };
  function objective() {
    const S = st();
    if (hunter.state === 'dead') return null;
    let key = '';
    const inCamp = H.z < 17 && Math.abs(H.x) < 30;
    if (S.met && !S.bow && inCamp) key = 'make';
    else if (S.bow && wounded.length) key = 'trail';
    else if (S.bow && B.held && S.arrows === 0) key = 'empty';
    else if (S.bow && B.held && S.kills === 0 && Math.hypot(H.x - meadowV.x, H.z - meadowV.z) > 26 && !deerNear()) key = 'meadow';
    else if (S.bow && B.held && S.kills === 0) key = 'stalk';
    else return null;
    if (key !== objKey) {
      objKey = key; objF.target = null; objF.label = '';
      if (key === 'make') objF.text = '弓師の弥平に弓を作ってもらう' + sm('猪の皮と牙を一つずつ。鍛冶台の西の弥平に F で話す');
      else if (key === 'trail') objF.text = '手負いの鹿の血の跡を追う' + sm(T6 ? '草の葉や幹の赤い血をたどる。C でかがむと近くの血が見え、行き先がわかる。近づくとまた走る' : '地面の赤い滴をたどる。近づくとまた走る。そのうち力尽きる');
      else if (key === 'empty') objF.text = '矢がない' + sm('射た矢を拾い直すか、弥平に牙一本で六本作ってもらう');
      else if (key === 'meadow') objF.text = '森の西の草地の鹿を弓で射る' + sm('風下から近づき、C でかがむ。首を下げている間に詰める');
      else objF.text = '鹿に忍び寄って射る' + sm('首が上がったら止まる。長押しで引き絞り、胸の前脚の付け根の後ろを狙う' + (T8 ? '。角は群れの雄鹿だけが持つ' : ''));
    }
    if (key === 'make') { objF.target = yaheiV; objF.label = '弓師'; }
    else if (key === 'meadow') { objF.target = meadowV; objF.label = '草地'; }
    else if (key === 'trail' && wounded[0]) { trailV.set(wounded[0].m.x, 0, wounded[0].m.z); objF.target = null; }
    return objF;
  }
  function chain(b0) {
    if (!b0 || b0.__bow275) return;
    b0.__bow275 = true;
    const b = { objective: b0.objective };
    b0.objective = (l) => objective(l) || b.objective(l);
  }
  const info = () => ({
    held: B.held, crouch: B.crouch, drawing: B.drawing, draw: +B.draw.toFixed(2), full: B.full, fullT: +B.fullT.toFixed(2), camW: +B.camW.toFixed(2), lookE: +fin(B.lookE).toFixed(3), poseW: +B.poseW.toFixed(2),
    rec: { ...st(), ground: st().ground.length }, tally: JSON.parse(JSON.stringify(tally)), wind: [+WIND[0].toFixed(3), +WIND[1].toFixed(3)], gust: +gust.toFixed(2),
    arrows: ARR.filter((a) => a.state !== 'free').map((a) => { arrowWorld(a, pickV); return { state: a.state, x: +pickV.x.toFixed(2), y: +pickV.y.toFixed(2), z: +pickV.z.toFixed(2), deer: a.deer ? a.deer.id : null }; }),
    wounded: wounded.map((w) => ({ id: w.m.id, t: +w.t.toFixed(1), drops: w.drops, state: w.m.state, x: +w.m.x.toFixed(1), z: +w.m.z.toFixed(1) })), bench: benchOpen, hooked, tip,
  });
  const api = {
    input, after, update, look, talk, interact, prompt, fCand, objective, chain, info, load, save, tally, openBench, closeBench, makeIt, toggleBow, toggleCrouch,
    get camW() { return B.camW; }, get zoom() { return B.zoom || 0; }, get aiming() { return B.held && B.drawing; }, get held() { return B.held; }, get crouch() { return B.crouch; },
    colsNear: (x, z, r = 2) => (d.colliders || []).filter((c) => c && Math.hypot(c.x - x, c.z - z) < r + (c.r || 0)).map((c) => Object.fromEntries(Object.entries(c).filter(([, v]) => v === null || typeof v !== 'object'))),
    get benchOpen() { return benchOpen; }, get npc() { return C.npc; }, POSE, B, held3: held, stand,
    sight,
    rig277: () => (T7 ? RIG : null),
    get q278() { return T8 ? { ...Q8 } : null; },
    get q277() { return T7 ? { ...Q7, limpF: QD277.limpF, killW: +B.killW.toFixed(2), killT: +Math.min(99, B.killT).toFixed(2), killM: B.killM ? B.killM.id : null } : null; },
    get q276() { return T6 ? { ...Q6, trail: TR.length, plants: PL ? PL.N : 0, rig: !!RIG, falling: FALL.length, wounded: wounded.length } : null; },
    testTrail(x, z, yaw, n = 8, drip) {
      const sx = Math.sin(yaw), cz = Math.cos(yaw), step = drip || (T6 ? BOW276.blood.drip : C.wound.drip), out = [];
      for (let i = 0; i < n; i++) {
        const px = x + sx * step * i, pz = z + cz * step * i;
        if (T6) trail276(px, pz, yaw, true, i + 1);
        else if (d.bloodTrail) {
          _p.set(px + (Math.random() - 0.5) * 0.3, 0, pz + (Math.random() - 0.5) * 0.3);
          if (C.wound.splash && (i + 1) % C.wound.splash === 0) d.bloodTrail.splash(_p, yaw, 0.7 + Math.random() * 0.4, 0.22);
          else d.bloodTrail.drop(_p, C.wound.size[0] + Math.random() * (C.wound.size[1] - C.wound.size[0]));
        }
        out.push([+px.toFixed(2), +pz.toFixed(2)]);
      }
      return out;
    },
    plantsNear: (x, z) => (T6 ? plantTop(x, z) : 0),
    flyObjs: () => ARR.filter((a) => a.state === 'fly' || (a.streak && a.streak.m.visible)).flatMap((a) => (a.streak ? [a.m, a.streak.m] : [a.m])),
  };
  if (T6) { try { plantIndex(); } catch (e) { console.info('[bow276] no plant index: ' + (e && e.message)); } }
  if (typeof window !== 'undefined') window.__bow275 = api;
  return api;
}
