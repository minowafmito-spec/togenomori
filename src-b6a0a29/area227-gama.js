import * as THREE from 'three';
import { blow252 } from './fix252.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { part345 } from './set345.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223, signTick225, signHeld225 } from './boss223.js';
import { AREA227, GAMA227, GAMA_RIG227, GAMA_IDS, AREA227_BLADE, AREA227_PAGES, AREA227_FORGES, gamaWeights227, tongueHit227, inCone227, leapArc227, leapTarget227, rollGamaDrops, poolAt227 } from './area227-data.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { atHome299 } from './home299.js';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export async function loadGlb227(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) {
    console.info('[area227] ' + url + ' not used: ' + (e && e.message));
    return null;
  }
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function ringTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    rg.addColorStop(0, 'rgba(14,10,6,0.78)'); rg.addColorStop(0.55, 'rgba(14,10,6,0.5)'); rg.addColorStop(0.86, 'rgba(14,10,6,0.32)');
    rg.addColorStop(0.9, 'rgba(10,6,2,0.95)'); rg.addColorStop(0.95, 'rgba(10,6,2,0.9)'); rg.addColorStop(1, 'rgba(10,6,2,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
}
function breathTex() {
  return canvasTex(128, 128, (g, w, h) => {
    let sd = 2271; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(236,228,170,0.15)'); gr.addColorStop(0.25, 'rgba(230,220,150,0.8)'); gr.addColorStop(0.7, 'rgba(220,214,170,0.55)'); gr.addColorStop(1, 'rgba(210,210,190,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, rr = 4 + r() * 16; const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, 'rgba(0,0,0,0.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  });
}
export async function createGama227(d) {
  const T = GAMA227;
  if (!T.on) return null;
  const gl = await loadGlb227('assets/models/gama227.glb');
  const srcMesh = gl ? gl.scene.getObjectByName('Gama227Body') : null;
  if (!srcMesh || !srcMesh.isMesh || !srcMesh.geometry || !srcMesh.geometry.attributes.position) { console.info('[gama227] no model: no toad'); return null; }
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const R = GAMA_RIG227;
  const BODY_H = R.body[1];
  const ground = (x, z) => fin(heightAt(x, z), AREA227.bowl.floor);
  const geo = srcMesh.geometry.clone();
  srcMesh.updateMatrixWorld(true);
  geo.applyMatrix4(srcMesh.matrixWorld);
  const pos = geo.attributes.position, nv = pos.count;
  const si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), wo = [0, 1, 0, 0, 0, 0];
  for (let i = 0; i < nv; i++) {
    gamaWeights227(pos.getX(i), pos.getY(i), pos.getZ(i), wo);
    si[i * 4] = wo[0]; sw[i * 4] = wo[1]; si[i * 4 + 1] = wo[2]; sw[i * 4 + 1] = wo[3]; si[i * 4 + 2] = wo[4]; sw[i * 4 + 2] = wo[5];
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.computeBoundingSphere();
  const mat = (Array.isArray(srcMesh.material) ? srcMesh.material[0] : srcMesh.material).clone();
  mat.name = 'Gama227 Skin';
  for (const k of ['map', 'normalMap']) if (mat[k]) mat[k].anisotropy = 8;
  if ('metalness' in mat) { mat.metalness = 0; mat.roughness = 0.58; }
  if (mat.emissive) mat.emissive.setRGB(0, 0, 0);
  flashPrep235(mat);
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const mkBone = (name, at, parentAt) => { const b = new THREE.Bone(); b.name = 'G227_' + name; b.position.copy(V(at)).sub(parentAt ? V(parentAt) : new THREE.Vector3()); return b; };
  const mirror = (a) => [-a[0], a[1], a[2]];
  const bBody = mkBone('Body', R.body, null), bHead = mkBone('Head', R.head, R.body), bThroat = mkBone('Throat', R.throat, R.body);
  const bFL = mkBone('FrontL', R.front, R.body), bFR = mkBone('FrontR', mirror(R.front), R.body);
  const bHL = mkBone('HindL', R.hind, R.body), bHR = mkBone('HindR', mirror(R.hind), R.body);
  bBody.add(bHead, bThroat, bFL, bFR, bHL, bHR);
  const bones = [bBody, bHead, bThroat, bFL, bFR, bHL, bHR];
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.name = 'Gama227 Body';
  mesh.add(bBody);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const root = new THREE.Group(); root.name = 'Gama227';
  const tilt = new THREE.Group(); tilt.position.y = BODY_H;
  const squash = new THREE.Group(); squash.position.y = -BODY_H;
  squash.add(mesh); tilt.add(squash); root.add(tilt);
  d.scene.add(root);
  const skinTex = (base, spot, vein, seed) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
    let s = seed >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 90; i++) { const x = r() * 128, y = r() * 128, rr = 2 + r() * 7; g.globalAlpha = 0.18 + r() * 0.3; g.fillStyle = spot; g.beginPath(); g.ellipse(x, y, rr, rr * (0.5 + r()), r() * 3, 0, 6.3); g.fill(); }
    g.strokeStyle = vein; g.lineWidth = 0.8;
    for (let i = 0; i < 14; i++) { let x = r() * 128, y = r() * 128; g.globalAlpha = 0.25 + r() * 0.25; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 22; y += r() * 18; g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
    return t;
  };
  const sacMat = new THREE.MeshStandardMaterial({ map: skinTex('#d9cc96', '#9c8a50', '#8a5a48', 227), color: 0xffffff, roughness: 0.2, metalness: 0 });
  sacMat.name = 'Gama227 Sac';
  const sac = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), sacMat);
  sac.name = 'Gama227 Sac'; sac.castShadow = true; sac.visible = false;
  sac.position.set(0, -0.42, 0.18);
  bThroat.add(sac);
  const tongueMat = new THREE.MeshStandardMaterial({ map: skinTex('#8a3a3a', '#5e2224', '#b0605a', 228), color: 0xffffff, roughness: 0.16, metalness: 0 });
  tongueMat.name = 'Gama227 Tongue';
  const tGeo = new THREE.CylinderGeometry(0.13, 0.22, 1, 10, 8, false); tGeo.rotateX(Math.PI / 2); tGeo.translate(0, 0, 0.5);
  const tongue = new THREE.Group(); tongue.name = 'Gama227 Tongue'; tongue.visible = false;
  const tBody = new THREE.Mesh(tGeo, tongueMat); tBody.castShadow = true;
  const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), tongueMat); tTip.scale.set(1, 0.7, 1.2); tTip.castShadow = true;
  tongue.add(tBody, tTip);
  d.scene.add(tongue);
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ map: ringTex(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  ringMat.name = 'Gama227 Ring';
  const ring = new THREE.Mesh(plane, ringMat); ring.name = 'Gama227 Ring'; ring.renderOrder = 2; ring.frustumCulled = false; ring.visible = false;
  d.scene.add(ring);
  const bGeo = new THREE.ConeGeometry(1, 1, 18, 1, true); bGeo.rotateX(-Math.PI / 2); bGeo.translate(0, 0, 0.5);
  const breathMat = new THREE.MeshBasicMaterial({ map: breathTex(), color: 0xe6dc9a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  breathMat.name = 'Gama227 Breath';
  const breath = new THREE.Mesh(bGeo, breathMat); breath.name = 'Gama227 Breath'; breath.renderOrder = 3; breath.frustumCulled = false; breath.visible = false;
  d.scene.add(breath);
  const L = AREA227.lair, near = [];
  for (const c of d.colliders || []) if (Math.hypot(c.x - L.c[0], c.z - L.c[1]) < L.r + 12) near.push(c);
  const HOME = T.home;
  const S = {
    state: 'sit', t: 0, x: HOME[0], y: 0, z: HOME[1], facing: T.face, hp: T.hp, maxHp: T.hp, alive: true, engaged: false, rage: false, keep: 0, kills: 0,
    stagger: 0, sinceStag: 9, flash: 0, jolt: 0, think: 0.8, hit: false, locked: false, last: '', breathCd: 3, tick: 0,
    ax: 0, az: 0, tx: 0, tz: 0, dx: 0, dz: 1, len: 0, cut: false, away: 0, deadT: 0, dropped: false, clock: 0, head: false, popped: false,
    dist: 99, ang: 0, hx: 0, hz: 0, hy: 0, hold: false, hopN: 0, croakT: 6, croak: 0, airY: 0, land: 0, beatT: 0, outing: 0,
  };
  S.y = ground(S.x, S.z);
  const ev = [];
  const emit = (type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), cp = { x: 0, z: 0 };
  const sfxAt = (x = S.x, z = S.z) => sfx.at(x, z);
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) particles?.burst(type, tmp3.set(x, y, z), n, o); };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; };
  const tellK = () => (S.rage ? T.rage.tell : 1);
  const recK = () => (S.rage ? T.rage.rec : 1);
  const dmgK = () => (S.rage ? T.rage.dmg : 1);
  const spdK = () => (S.rage ? T.rage.speed : 1);
  const TELLS = new Set(['tongueTell', 'leapTell', 'breathTell', 'kickTell']);
  const OPEN = new Set(['tongueRec', 'leapRec', 'pant', 'kickRec', 'flinch', 'popped']);
  const AIR = new Set(['leap', 'hop', 'homeHop']);
  const PAGE = AREA227_PAGES[0], TELL_IDS = new Set(PAGE.tells.map((x) => x[0]));
  const tellIdOf = (s) => (TELL_IDS.has(s) ? s : PAGE.alias[s] || '');
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    blow252(kind);
    if (h.state === 'dead') return false;
    dmg = Math.max(1, Math.round(dmg * dmgK()));
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) { emit('dodged', { kind }); return false; }
    emit('hitPlayer', { dmg, heavy, kind });
    return true;
  }
  function clearSpot(x, z, pad, out) {
    let nx = x, nz = z;
    for (let k = 0; k < 2; k++) for (const c of near) {
      if (c.low) continue;
      const dx = nx - c.x, dz = nz - c.z, dd = Math.hypot(dx, dz), m = c.r + pad;
      if (dd < m) { if (dd > 1e-4) { nx = c.x + dx / dd * m; nz = c.z + dz / dd * m; } else nx += m; }
    }
    out.x = Number.isFinite(nx) ? nx : x; out.z = Number.isFinite(nz) ? nz : z;
    return out;
  }
  function hopTo(dx, dz, dist) {
    const dl = Math.hypot(dx, dz) || 1;
    let tx = S.x + dx / dl * dist, tz = S.z + dz / dl * dist;
    const cx = tx - L.c[0], cz = tz - L.c[1], cd = Math.hypot(cx, cz), lim = L.r + 3;
    if (cd > lim) { tx = L.c[0] + cx / cd * lim; tz = L.c[1] + cz / cd * lim; }
    clearSpot(tx, tz, 2.2, cp);
    S.ax = S.x; S.az = S.z; S.tx = cp.x; S.tz = cp.z;
  }
  const turnTo = (tx, tz, dt, rate = T.turnRate) => {
    const err = wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing), dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    return Math.abs(err);
  };
  function sense(h) {
    const px = h.pos.x, pz = h.pos.z;
    if (!Number.isFinite(px + pz)) return;
    S.hx = px; S.hz = pz; S.hy = h.pos.y;
    S.dist = Math.hypot(px - S.x, pz - S.z);
    S.ang = wrap(Math.atan2(px - S.x, pz - S.z) - S.facing);
  }
  const P = { crouch: 0, headP: 0, sac: 0, lean: 0, roll: 0, fl: 0, fr: 0, hl: 0, hr: 0, stretch: 0, quiver: 0, pant: 0, dead: 0, sink: 0 };
  const PT = { ...P };
  const KEYS = Object.keys(P);
  function targets() {
    for (const k of KEYS) PT[k] = 0;
    const st = S.state, t = S.t, Tg = PT;
    const pulse = Math.max(0, Math.sin(S.clock * 2.6)) ** 6 * 0.08;
    Tg.sac = pulse + S.croak;
    switch (st) {
      case 'sit': case 'watch': case 'idle': case 'turn': break;
      case 'roar': case 'rageRoar': Tg.headP = -0.22; Tg.sac = 0.85 * Math.abs(Math.sin(t * 4.2)); Tg.lean = -0.06; break;
      case 'tongueTell': { const u = ss(0, 0.35, t); Tg.headP = -0.16 * u; Tg.lean = -0.05 * u; Tg.sac = 0.12 + 0.12 * (Math.sin(t * 38) > 0.2 ? 1 : 0); Tg.crouch = 0.12 * u; break; }
      case 'tongue': Tg.headP = 0.06; Tg.lean = 0.1; break;
      case 'tongueRec': Tg.headP = 0.18; Tg.lean = 0.12; break;
      case 'tongueBack': Tg.headP = -0.05; Tg.lean = -0.02; break;
      case 'leapTell': { const u = ss(0, 0.4, t); Tg.crouch = u; Tg.headP = 0.1 * u; Tg.fl = -0.25 * u; Tg.fr = -0.25 * u; Tg.quiver = u; Tg.hl = -0.25 * u; Tg.hr = -0.25 * u; break; }
      case 'leap': case 'hop': case 'homeHop': {
        const air = st === 'leap' ? T.leap.air : T.hop.t / spdK(), u = clamp(t / air, 0, 1), k = st === 'leap' ? 1 : 0.55;
        Tg.stretch = Math.sin(u * Math.PI) * k; Tg.lean = lerp(-0.38, 0.3, u) * k; Tg.hl = 0.95 * k * Math.sin(u * Math.PI * 0.9); Tg.hr = Tg.hl; Tg.fl = -0.7 * k * (1 - u) + 0.35 * u * k; Tg.fr = Tg.fl; Tg.headP = -0.1 * k;
        break;
      }
      case 'leapRec': { const u = ss(0, 0.25, t); Tg.crouch = 0.55 * (1 - 0.4 * u); Tg.headP = 0.22; Tg.fl = 0.35; Tg.fr = 0.35; Tg.hl = 0.4; Tg.hr = 0.4; Tg.quiver = 0.25; break; }
      case 'breathTell': { const u = ss(0, T.breath.tell * tellK(), t); Tg.sac = 0.2 + 0.8 * u; Tg.headP = -0.28 * u; Tg.stretch = 0.08 * u; Tg.lean = -0.06 * u; break; }
      case 'breath': { const u = clamp(t / T.breath.dur, 0, 1); Tg.sac = 1 - 0.75 * u; Tg.headP = -0.12; Tg.lean = 0.1; break; }
      case 'pant': Tg.pant = 1; Tg.headP = 0.24; Tg.crouch = 0.25; Tg.sac = 0.1 + 0.12 * Math.abs(Math.sin(t * 9)); break;
      case 'kickTell': { const u = ss(0, 0.3, t); const side = S.ang >= 0 ? 1 : -1; Tg.lean = 0.12 * u; Tg.roll = -0.06 * side * u; if (side > 0) Tg.hl = -1.0 * u; else Tg.hr = -1.0 * u; Tg.headP = 0.08; break; }
      case 'kick': { const u = ss(0, T.kick.dur, t); const side = S.ang >= 0 ? 1 : -1; Tg.lean = 0.16; if (side > 0) Tg.hl = lerp(-1.0, 1.3, u); else Tg.hr = lerp(-1.0, 1.3, u); break; }
      case 'kickRec': { const side = S.ang >= 0 ? 1 : -1; if (side > 0) Tg.hl = 0.9; else Tg.hr = 0.9; Tg.lean = 0.1; Tg.headP = 0.12; break; }
      case 'flinch': Tg.headP = 0.3; Tg.crouch = 0.3; Tg.lean = 0.06; break;
      case 'popped': Tg.headP = 0.45; Tg.crouch = 0.5; Tg.quiver = 0.5; Tg.sac = 0; break;
      case 'dead': Tg.dead = 1; Tg.crouch = 1; Tg.headP = 0.5; Tg.roll = 0.32; Tg.sink = 0.35; Tg.fl = 0.6; Tg.fr = 0.5; Tg.hl = 0.8; Tg.hr = 0.7; break;
    }
  }
  function pose(dt) {
    targets();
    const fast = S.state === 'leap' || S.state === 'hop' || S.state === 'homeHop' || S.state === 'kick' || S.state === 'tongue';
    const k = Math.min(1, dt * (fast ? 16 : 7));
    for (let i = 0; i < KEYS.length; i++) {
      const n = KEYS[i], v = P[n] + (PT[n] - P[n]) * k;
      P[n] = Number.isFinite(v) ? v : PT[n];
    }
    P.sac = clamp(P.sac, 0, 1.2);
    const breathe = 0.014 * Math.sin(S.clock * 1.4) + P.pant * 0.05 * Math.sin(S.clock * 9);
    const land = S.land; S.land = Math.max(0, S.land - dt * 3.2);
    const jolt = S.jolt * 0.06 * Math.sin(S.clock * 47);
    const quiver = P.quiver * 0.035 * Math.sin(S.clock * 61);
    root.position.set(S.x, S.y - (0.42 * P.crouch + land * 0.3 + P.sink) , S.z);
    root.rotation.set(0, S.facing, 0);
    tilt.rotation.set(fin(P.lean) + jolt, 0, fin(P.roll) + quiver * 0.4);
    const sx = 1 + 0.08 * P.crouch + 0.12 * land - 0.06 * P.stretch, sy = 1 - 0.17 * P.crouch - 0.2 * land + 0.14 * P.stretch + breathe, sz = 1 + 0.05 * P.crouch + 0.06 * land + 0.1 * P.stretch;
    squash.scale.set(sx, sy, sz);
    bHead.rotation.set(fin(P.headP) + P.pant * 0.04 * Math.sin(S.clock * 9), 0, 0);
    bThroat.scale.setScalar(1 + 0.28 * P.sac);
    const s = P.sac;
    if (s > 0.18) { sac.visible = true; const r = 0.15 + 0.78 * Math.min(1, s); sac.scale.set(r * 1.05, r * 0.82, r * 0.95); } else sac.visible = false;
    bFL.rotation.set(fin(P.fl), 0, 0); bFR.rotation.set(fin(P.fr), 0, 0);
    bHL.rotation.set(fin(P.hl) + quiver, 0, 0); bHR.rotation.set(fin(P.hr) - quiver, 0, 0);
    S.flash = Math.max(0, S.flash - dt * 7); S.jolt = Math.max(0, S.jolt - dt * 4);
    flashSet235(mat, S.flash, 0.16, 0.1, 0.05);
    sacMat.emissive.setRGB(S.flash * 0.16 + 0.05 * s, S.flash * 0.1 + 0.035 * s, 0);
    root.updateMatrixWorld(true);
  }
  const SPH_DEF = [
    ['head', bHead, [0, 2.55, 1.45], 0.95], ['body', bBody, [0, 1.75, 0.2], 1.6], ['body', bBody, [0, 1.6, -1.2], 1.45],
    ['throat', bThroat, [0, 1.45, 2.05], 0.62],
    ['leg', bFL, [1.25, 0.55, 1.8], 0.5], ['leg', bFR, [-1.25, 0.55, 1.8], 0.5], ['leg', bHL, [1.5, 0.7, -1.4], 0.65], ['leg', bHR, [-1.5, 0.7, -1.4], 0.65],
  ];
  const SPH = [];
  {
    mesh.updateMatrixWorld(true);
    const inv = new THREE.Matrix4();
    for (const [part, bone, p, r] of SPH_DEF) {
      inv.copy(bone.matrixWorld).invert();
      const wp = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(mesh.matrixWorld);
      SPH.push({ part, head: part === 'head', throat: part === 'throat', tongue: false, bone, l: wp.applyMatrix4(inv), r, r0: r, c: new THREE.Vector3(), i: SPH.length, on: true });
    }
  }
  const TSPH = [];
  for (let i = 0; i < 8; i++) TSPH.push({ part: 'tongue', head: false, throat: false, tongue: true, bone: null, l: null, r: 0.42, r0: 0.42, c: new THREE.Vector3(), i: 100 + i, on: false });
  const ALL = SPH.concat(TSPH);
  const MOUTH_L = new THREE.Vector3();
  { const inv = new THREE.Matrix4().copy(bHead.matrixWorld).invert(); MOUTH_L.set(R.mouth[0], R.mouth[1], R.mouth[2]).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv); }
  const mouthPoint = (out) => out.copy(MOUTH_L).applyMatrix4(bHead.matrixWorld);
  const headPoint = (out) => out.copy(SPH[0].l).applyMatrix4(bHead.matrixWorld);
  function updateSpheres() {
    for (const s of SPH) { s.c.copy(s.l).applyMatrix4(s.bone.matrixWorld); if (s.throat) s.r = s.r0 * (1 + 0.55 * P.sac); }
    const lie = S.state === 'tongueRec' && tongue.visible;
    for (let i = 0; i < TSPH.length; i++) {
      const s = TSPH[i], u = 1.4 + i * 1.3;
      s.on = lie && u < S.len - 0.2;
      if (s.on) s.c.set(TQ.ox + S.dx * u, lerp(TQ.oy, TQ.ty, u / Math.max(1, S.len)) , TQ.oz + S.dz * u);
    }
    return ALL;
  }
  const TQ = { ox: 0, oy: 0, oz: 0, ty: 0 };
  function tongueDraw(L0) {
    const Lc = Math.max(0.3, L0);
    mouthPoint(tmp);
    TQ.ox = tmp.x; TQ.oy = tmp.y; TQ.oz = tmp.z;
    const ex = tmp.x + S.dx * Lc, ez = tmp.z + S.dz * Lc;
    TQ.ty = ground(ex, ez) + 0.2;
    const ey = lerp(tmp.y, TQ.ty, Math.min(1, Lc / 3));
    tongue.position.copy(tmp);
    tmp2.set(ex, ey, ez);
    tongue.lookAt(tmp2);
    const len = tmp.distanceTo(tmp2);
    tBody.scale.set(1, 1, Number.isFinite(len) ? Math.max(0.05, len) : 0.05);
    tTip.position.set(0, 0, Number.isFinite(len) ? len : 0);
    tongue.visible = true;
  }
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.away = 0; S.outing++; S.think = 0.6; S.breathCd = 4;
    emit('engage', { why });
    set('roar');
    sfxAt().gamaCroak227?.(1.4);
  }
  function enrage() {
    if (S.rage) return;
    S.rage = true;
    emit('rage');
    sfxAt().gamaCroak227?.(1.7);
    if (S.alive && !AIR.has(S.state)) set('rageRoar');
  }
  function startTongue() {
    set('tongueTell'); S.locked = false; S.last = 'tongue';
    sfxAt().gamaClick227?.(1.1, 5);
    emit('tell', { kind: 'tongue' });
  }
  function startLeap() {
    set('leapTell'); S.locked = false; S.last = 'leap';
    leapTarget227(S.x, S.z, S.hx, S.hz, T.leap.max, cp); S.tx = cp.x; S.tz = cp.z;
    sfxAt().gamaRumble227?.(1.0, T.leap.tell * tellK());
    emit('tell', { kind: 'leap' });
  }
  function startBreath() {
    set('breathTell'); S.last = 'breath'; S.breathCd = T.breath.every;
    sfxAt().gamaInflate227?.(1.0, T.breath.tell * tellK());
    emit('tell', { kind: 'breath' });
  }
  function startKick() {
    set('kickTell'); S.last = 'kick';
    sfxAt().gamaGrunt227?.(1.0);
    emit('tell', { kind: 'kick' });
  }
  function startHop(dx, dz, dist) {
    hopTo(dx, dz, dist);
    set('hop'); S.hopN++;
    burst('mud', S.x, S.y + 0.1, S.z, 6, { speed: 3, up: 2, spread: 1 });
  }
  function choose() {
    const D = S.dist, A = Math.abs(S.ang), Tn = T.tongue, Lp = T.leap;
    const roll = Math.random();
    if (A > T.kick.behind && D < T.kick.r + 0.3) { startKick(); return; }
    if (A > 1.25 && D < T.kick.r + 0.8 && roll < 0.5) { startKick(); return; }
    if (A > 0.55) { set('turn'); return; }
    if (S.breathCd <= 0 && D < T.breath.max && roll < 0.55) { startBreath(); return; }
    if (D >= Lp.min && D <= Lp.max && (D > Tn.max || roll < 0.38) && S.last !== 'leap') { startLeap(); return; }
    if (D >= Tn.min && D <= Tn.max && (S.last !== 'tongue' || roll < 0.4)) { startTongue(); return; }
    if (D >= Lp.min && D <= Lp.max) { startLeap(); return; }
    if (D < Tn.min) {
      if (S.breathCd <= 1.5 && roll < 0.5) { startBreath(); return; }
      const s = roll < 0.5 ? 1 : -1, fx = Math.sin(S.facing), fz = Math.cos(S.facing);
      startHop(-fx + fz * 0.6 * s, -fz - fx * 0.6 * s, T.hop.dist);
      return;
    }
    startHop(S.hx - S.x, S.hz - S.z, Math.min(T.hop.dist * spdK(), Math.max(1, D - 6)));
  }
  function update(dt, h) {
    ev.length = 0;
    if (!(dt > 0)) return ev;
    S.clock += dt; S.t += dt; S.sinceStag += dt;
    sense(h);
    const hDead = h.state === 'dead';
    const hHome = Math.hypot(S.hx - HOME[0], S.hz - HOME[1]), hLair = Math.hypot(S.hx - L.c[0], S.hz - L.c[1]);
    S.croak = Math.max(0, S.croak - dt * 0.9);
    if (!S.alive) {
      S.deadT += dt;
      S.y = ground(S.x, S.z);
      if (S.deadT > 1.3 && !S.dropped) { S.dropped = true; emit('drops', { x: S.x, z: S.z, cut: S.cut }); }
      tongue.visible = false; ring.visible = false; breath.visible = false;
      pose(dt);
      return ev;
    }
    if (S.breathCd > 0) S.breathCd -= dt;
    if (!S.engaged) {
      if ((S.state === 'sit' || S.state === 'watch') && !hDead && !S.hold && hHome < T.wakeR) engage('near');
    } else if (hDead && BOSS223.on) {
      S.engaged = false; S.away = 0; S.keep = S.hp; S.locked = false;
      emit('giveup', { dead: true }); goHome();
    } else {
      if (hLair > T.leash || hDead) S.away += dt; else S.away = 0;
      if (S.away > T.giveUpT && !AIR.has(S.state)) { S.engaged = false; S.away = 0; S.keep = S.hp; emit('giveup'); goHome(); }
      if (S.hp < S.maxHp * T.rageAt && !S.rage) enrage();
    }
    const gy = ground(S.x, S.z);
    switch (S.state) {
      case 'sit': case 'watch': {
        S.y = gy;
        if (!hDead && hHome < T.watchR) { if (S.state !== 'watch') set('watch'); turnTo(S.hx, S.hz, dt, 0.7); }
        else { if (S.state !== 'sit') set('sit'); turnTo(S.x + Math.sin(T.face), S.z + Math.cos(T.face), dt, 0.4); }
        break;
      }
      case 'goHome': {
        S.y = gy;
        const dh = Math.hypot(HOME[0] - S.x, HOME[1] - S.z);
        if (dh < 0.8) { set('sit'); break; }
        if (turnTo(HOME[0], HOME[1], dt, 2.2) < 0.4 && S.t > 0.4) { hopTo(HOME[0] - S.x, HOME[1] - S.z, Math.min(T.hop.dist, dh)); set('homeHop'); }
        break;
      }
      case 'roar': case 'rageRoar': {
        S.y = gy; turnTo(S.hx, S.hz, dt, 1.6);
        if (S.t > 0.45 && S.t - dt <= 0.45) sfxAt().gamaCroak227?.(S.state === 'rageRoar' ? 1.6 : 1.2);
        if (S.t > 1.25) { S.think = 0.3; set('idle'); }
        break;
      }
      case 'idle': {
        S.y = gy;
        turnTo(S.hx, S.hz, dt, T.turnRate * 0.6 * spdK());
        S.think -= dt;
        if (S.think <= 0 && !hDead) choose();
        break;
      }
      case 'turn': {
        S.y = gy + 0.12 * Math.abs(Math.sin(S.t * 9));
        const e = turnTo(S.hx, S.hz, dt, T.turnRate * spdK());
        S.beatT -= dt; if (S.beatT <= 0) { S.beatT = 0.36; sfxAt().gamaThud227?.(0.35, false); }
        if (e < 0.25 || S.t > 1.4) { S.think = 0.15; set('idle'); }
        break;
      }
      case 'hop': case 'homeHop': {
        const air = T.hop.t / spdK(), u = clamp(S.t / air, 0, 1), e = ss(0, 1, u);
        S.x = lerp(S.ax, S.tx, e); S.z = lerp(S.az, S.tz, e);
        S.y = ground(S.x, S.z) + leapArc227(u, T.hop.h);
        if (S.state === 'hop') turnTo(S.hx, S.hz, dt, 2.4); else turnTo(HOME[0], HOME[1], dt, 2.4);
        if (u >= 1) {
          S.land = 0.6; sfxAt().gamaThud227?.(0.6, false);
          burst('mud', S.x, ground(S.x, S.z) + 0.1, S.z, 8, { speed: 3, up: 2.2, spread: 1.2 });
          if (poolAt227(S.x, S.z)) burst('spray', S.x, ground(S.x, S.z) + 0.4, S.z, 12, { speed: 4, up: 3, spread: 1.4 });
          if (S.state === 'homeHop') set('goHome'); else { S.think = 0.25 + Math.random() * 0.35; set('idle'); }
        }
        break;
      }
      case 'tongueTell': {
        S.y = gy;
        const tl = T.tongue.tell * tellK();
        if (!S.locked) {
          turnTo(S.hx, S.hz, dt, 3.0);
          const dl = S.dist || 1; S.dx = (S.hx - S.x) / dl; S.dz = (S.hz - S.z) / dl;
          if (S.t > tl - T.tongue.lock) { S.locked = true; emit('lock', { kind: 'tongue' }); }
        }
        if (S.t > 0.45 && S.t - dt <= 0.45) sfxAt().gamaClick227?.(1.2, 3);
        if (S.t >= tl) { set('tongue'); S.len = 0; sfxAt().gamaLash227?.(1.2); }
        break;
      }
      case 'tongue': {
        S.y = gy;
        const Tn = T.tongue, u = clamp(S.t / Tn.out, 0, 1);
        S.len = Tn.len * ss(0, 1, u);
        tongueDraw(S.len);
        if (!S.hit && !hDead) {
          const a = tongueHit227(TQ.ox, TQ.oz, S.dx, S.dz, S.len, Tn.w, S.hx, S.hz, 0.4);
          if (a >= 0 && Math.abs(S.hy + 0.8 - lerp(TQ.oy, TQ.ty, a / Math.max(1, S.len))) < 2.2) {
            S.hit = true;
            if (hurtHunter(h, Tn.dmg, true, 'tongue', TQ.ox, TQ.oz) && h.knock) h.knock.set(-S.dx, 0, -S.dz).multiplyScalar(Tn.pull);
          }
        }
        if (u >= 1) {
          burst('mud', TQ.ox + S.dx * S.len, TQ.ty, TQ.oz + S.dz * S.len, 8, { speed: 3, up: 2, spread: 0.8 });
          S.tick = Tn.hold * recK(); set('tongueRec');
        }
        break;
      }
      case 'tongueRec': {
        S.y = gy; tongueDraw(S.len);
        if (S.t >= S.tick) { set('tongueBack'); sfxAt().gamaSlurp227?.(1.0); }
        break;
      }
      case 'tongueBack': {
        S.y = gy;
        S.len = Math.max(0, S.len - (T.tongue.len / T.tongue.back) * dt * (S.cut ? 1.6 : 1));
        if (S.len > 0.3) tongueDraw(S.len); else tongue.visible = false;
        if (S.len <= 0.3) { tongue.visible = false; S.think = 0.35; set('idle'); }
        break;
      }
      case 'leapTell': {
        S.y = gy;
        const tl = T.leap.tell * tellK();
        if (!S.locked) {
          turnTo(S.hx, S.hz, dt, 2.6);
          leapTarget227(S.x, S.z, S.hx, S.hz, T.leap.max, cp); clearSpot(cp.x, cp.z, 2.0, cp); S.tx = cp.x; S.tz = cp.z;
          if (S.t > tl - T.leap.lock) { S.locked = true; emit('lock', { kind: 'leap' }); }
        } else turnTo(S.tx, S.tz, dt, 2.6);
        if (S.t >= tl) {
          S.ax = S.x; S.az = S.z; set('leap');
          sfxAt().gamaThud227?.(0.8, false);
          burst('mud', S.x, gy + 0.1, S.z, 14, { speed: 4, up: 2.5, spread: 1.6 });
          if (poolAt227(S.x, S.z)) burst('spray', S.x, gy + 0.4, S.z, 16, { speed: 5, up: 4, spread: 1.6 });
        }
        break;
      }
      case 'leap': {
        const Lp = T.leap, u = clamp(S.t / Lp.air, 0, 1), e = ss(0, 1, u) * 0.5 + u * 0.5;
        S.x = lerp(S.ax, S.tx, e); S.z = lerp(S.az, S.tz, e);
        S.y = lerp(ground(S.ax, S.az), ground(S.tx, S.tz), e) + leapArc227(u, Lp.h);
        turnTo(S.tx + (S.tx - S.ax), S.tz + (S.tz - S.az), dt, 2);
        if (u >= 1) {
          S.land = 1; S.y = ground(S.x, S.z);
          sfxAt().gamaThud227?.(1.4, true);
          burst('mud', S.x, S.y + 0.1, S.z, 26, { speed: 6, up: 3, spread: 2.2 });
          burst('dust', S.x, S.y + 0.1, S.z, 10, { speed: 4, up: 1, spread: 2 });
          if (poolAt227(S.x, S.z)) burst('spray', S.x, S.y + 0.4, S.z, 30, { speed: 6, up: 5, spread: 2 });
          emit('slam', { x: S.x, z: S.z });
          if (!hDead && S.dist < Lp.r) {
            if (hurtHunter(h, Lp.dmg, true, 'leap', S.x, S.z) && h.knock) { const dl = S.dist || 1; h.knock.set((S.hx - S.x) / dl, 0, (S.hz - S.z) / dl).multiplyScalar(8); }
          }
          S.tick = Lp.stuck * recK(); set('leapRec');
        }
        break;
      }
      case 'leapRec': {
        S.y = gy;
        if (S.t > S.tick * 0.75) turnTo(S.hx, S.hz, dt, 0.8);
        if (S.t >= S.tick) { S.think = 0.2; set('idle'); }
        break;
      }
      case 'breathTell': {
        S.y = gy; turnTo(S.hx, S.hz, dt, 1.4);
        if (S.t >= T.breath.tell * tellK()) { set('breath'); S.tick = 0; sfxAt().gamaBreath227?.(1.2, T.breath.dur); }
        break;
      }
      case 'breath': {
        S.y = gy; turnTo(S.hx, S.hz, dt, 0.5);
        const B = T.breath;
        S.tick -= dt;
        mouthPoint(tmp);
        const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
        S.beatT -= dt;
        if (S.beatT <= 0) {
          S.beatT = 0.05;
          for (let i = 0; i < 2; i++) {
            const a = S.facing + (Math.random() - 0.5) * B.half * 1.6, dd = 1 + Math.random() * (B.len - 1);
            tmp2.set(Math.sin(a), 0.08, Math.cos(a));
            burst(i ? 'vapour' : 'steam', tmp.x + Math.sin(a) * dd * 0.4, tmp.y - 0.2, tmp.z + Math.cos(a) * dd * 0.4, 2, { speed: 6, up: 0.4, spread: 0.6, dir: tmp2 });
          }
        }
        if (S.tick <= 0 && !hDead) {
          S.tick = B.tick;
          if (inCone227(tmp.x - fx * 0.8, tmp.z - fz * 0.8, S.facing, B.len + 0.8, B.half, S.hx, S.hz)) hurtHunter(h, B.dmg, false, 'breath', tmp.x, tmp.z);
        }
        if (S.t >= B.dur) { S.tick = B.pant * recK(); set('pant'); }
        break;
      }
      case 'pant': {
        S.y = gy;
        S.beatT -= dt; if (S.beatT <= 0) { S.beatT = 0.45; sfxAt().gamaGrunt227?.(0.45); }
        if (S.t >= S.tick) { S.think = 0.3; set('idle'); }
        break;
      }
      case 'kickTell': {
        S.y = gy;
        if (S.t >= T.kick.tell * tellK()) { set('kick'); sfxAt().gamaThud227?.(0.7, false); }
        break;
      }
      case 'kick': {
        S.y = gy;
        const K = T.kick;
        if (!S.hit && !hDead && S.t > K.dur * 0.4 && S.dist < K.r && Math.abs(S.ang) > 1.2) {
          S.hit = true;
          if (hurtHunter(h, K.dmg, true, 'kick', S.x, S.z) && h.knock) { const dl = S.dist || 1; h.knock.set((S.hx - S.x) / dl, 0, (S.hz - S.z) / dl).multiplyScalar(K.push); }
        }
        if (S.t >= K.dur) {
          const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
          burst('mud', S.x - fx * 2.6, gy + 0.2, S.z - fz * 2.6, 10, { speed: 5, up: 2, spread: 1, dir: tmp2.set(-fx, 0.3, -fz) });
          S.tick = K.rec * recK(); set('kickRec');
        }
        break;
      }
      case 'kickRec': {
        S.y = gy;
        if (S.t >= S.tick) { S.think = 0.15; set('idle'); }
        break;
      }
      case 'flinch': case 'popped': {
        S.y = gy;
        if (S.t >= (S.state === 'popped' ? T.popped : T.flinch)) { S.think = 0.2; set('idle'); }
        break;
      }
    }
    if (S.state !== 'tongue' && S.state !== 'tongueRec' && S.state !== 'tongueBack') tongue.visible = false;
    pose(dt);
    effects(dt);
    return ev;
  }
  function goHome() {
    tongue.visible = false;
    set('goHome');
  }
  function effects(dt) {
    let op = 0, r = T.leap.r;
    if (S.state === 'leapTell') { const tl = T.leap.tell * tellK(); op = 0.25 + 0.55 * ss(0, tl, S.t); r = T.leap.r * (0.55 + 0.45 * ss(0, tl * 0.8, S.t)); }
    else if (S.state === 'leap') { op = 0.85; r = T.leap.r; }
    if (op > 0) {
      ring.visible = true;
      ring.position.set(S.tx, ground(S.tx, S.tz) + 0.06, S.tz);
      ring.scale.set(r * 2, 1, r * 2);
      ringMat.opacity = op;
    } else ring.visible = false;
    let bo = 0, grow = 1;
    if (S.state === 'breath') { const u = S.t / T.breath.dur; bo = 0.7 * ss(0, 0.12, u) * (1 - ss(0.75, 1, u)); grow = ss(0, 0.25, u) * 0.7 + 0.3; }
    if (bo > 0.01) {
      mouthPoint(tmp);
      breath.visible = true;
      breath.position.set(tmp.x, tmp.y - 0.15, tmp.z);
      breath.rotation.set(0.12, S.facing, 0, 'YXZ');
      const len = T.breath.len * grow, rad = len * Math.tan(T.breath.half) * 0.85;
      breath.scale.set(rad, rad * 0.6, len);
      breathMat.opacity = bo;
      if (breathMat.map) breathMat.map.offset.y = -S.clock * 0.9;
    } else breath.visible = false;
  }
  function reset(full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.x = HOME[0]; S.z = HOME[1]; S.y = ground(S.x, S.z); S.facing = T.face;
    S.hp = kept ? S.keep : S.maxHp;
    if (!kept) S.rage = false;
    S.alive = true; S.engaged = false; S.away = 0; S.stagger = 0; S.deadT = 0; S.dropped = false; S.flash = 0; S.jolt = 0; S.head = false; S.cut = false; S.popped = false;
    S.land = 0; S.breathCd = 3;
    root.visible = true; tongue.visible = false; ring.visible = false; breath.visible = false;
    P.dead = 0; P.sink = 0;
    set('sit');
  }
  const toad = {
    T, root, state: S, events: ev, spheres: ALL,
    get name() { return T.name; },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; }, get y() { return S.y; },
    get fighting() { return S.alive && S.engaged; },
    get rage() { return S.rage; },
    get telling() { return S.alive && S.engaged && TELLS.has(S.state) ? S.state : ''; },
    get opening() { return S.alive && S.engaged && OPEN.has(S.state); },
    update, reset,
    hurtSpheres() { if (!S.alive) return []; return updateSpheres(); },
    headPoint,
    hitMul(s) { return T.mul[s.part] || 1; },
    takeHit(dmg, fromPos, part = {}, charge = 0) {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      const out = { dmg };
      if (!S.engaged) engage('struck');
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.max(S.jolt, Math.min(1, 0.35 + dmg / 140));
      if (S.hp <= 0) {
        S.alive = false; S.engaged = false; S.kills++; S.head = !!part.head; S.deadT = 0;
        tongue.visible = false; ring.visible = false; breath.visible = false;
        set('dead');
        sfxAt().gamaDie227?.(1);
        out.killed = true; return out;
      }
      if (part.throat && S.state === 'breathTell' && fin(charge) >= T.breath.pop) {
        S.popped = true; S.stagger = 0; S.sinceStag = 0; S.breathCd = T.breath.every * 1.5;
        set('popped'); out.popped = true;
        sfxAt().gamaPop227?.(1.2);
        mouthPoint(tmp); burst('steam', tmp.x, tmp.y - 0.6, tmp.z, 26, { speed: 5, up: 2.5, spread: 1.6 }); burst('vapour', tmp.x, tmp.y - 0.6, tmp.z, 16, { speed: 3, up: 1.5, spread: 1.2 });
        emit('popped');
        return out;
      }
      if (part.tongue && S.state === 'tongueRec' && fin(charge) >= 0.5 && !S.cut) {
        S.cut = true; out.cut = true;
        S.len = Math.min(S.len, 3);
        set('tongueBack'); sfxAt().gamaSlurp227?.(1.3);
        emit('cut');
        return out;
      }
      S.stagger += dmg * (0.6 + 0.4 * fin(charge)) * (part.head ? 1.4 : 1);
      if (S.stagger >= T.staggerAt && S.sinceStag > 2 && !AIR.has(S.state) && S.state !== 'popped') {
        S.stagger = 0; S.sinceStag = 0;
        tongue.visible = S.state === 'tongueRec';
        if (S.state !== 'tongueRec') { set('flinch'); out.staggered = true; sfxAt().gamaGrunt227?.(1.2); }
      }
      return out;
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      return { state: S.state, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), y: f(S.y), z: f(S.z), facing: f(S.facing), dist: f(S.dist), ang: f(S.ang),
        engaged: S.engaged, alive: S.alive, rage: S.rage, kills: S.kills, outing: S.outing, keep: Math.round(S.keep || 0), cut: S.cut, popped: S.popped, sac: f(P.sac), len: f(S.len), hold: S.hold };
    },
    force(state) {
      if (!S.alive) return 'dead';
      if (state === 'engage') { engage('test'); return S.state; }
      if (!S.engaged) { S.engaged = true; S.outing++; }
      if (state === 'tongue') startTongue();
      else if (state === 'leap') startLeap();
      else if (state === 'breath') startBreath();
      else if (state === 'kick') startKick();
      else if (state === 'hop') startHop(S.hx - S.x, S.hz - S.z, T.hop.dist);
      else if (state === 'rage') { S.hp = Math.min(S.hp, Math.floor(S.maxHp * T.rageAt) - 1); enrage(); }
      else set(state);
      return S.state;
    },
    place(x, z, facing = S.facing) {
      if (!Number.isFinite(x + z + facing)) return toad.info();
      S.x = x; S.z = z; S.facing = facing; S.y = ground(x, z);
      return toad.info();
    },
    poseNow() { return { ...P }; },
    mouth(out) { return mouthPoint(out || new THREE.Vector3()); },
  };
  reset(true);
  for (let i = 0; i < 4; i++) pose(0.5);
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, staggers: 0, pops: 0, cuts: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [], last: null, croaks: 0 };
  const KILL_KEYS = ['fightT', 'hits', 'dmg', 'taken', 'hitsTaken', 'dodged', 'deaths', 'staggers', 'pops', 'cuts'];
  const killBase = {};
  for (const n of KILL_KEYS) killBase[n] = 0;
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, wasDead: false, died: false, campDone: true, visT: 0, mapT: 0, fell: false, homeKept: false, grace: graceState223() };
  const signs = { line: '', lineT: 0, lineW: 0, heard: false };
  const campZ = d.LAYOUT.gateZ - 3;
  const contact = new THREE.Vector3(), sweepV = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), camT = new THREE.Vector3();
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 1.9 };
  const lensOpt = { lateral: true, side: 1 }; let lensPushes = 0;
  const sepOpt = { maxStep: 0.2 };
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  function bladeContact(best) {
    hunter.bladePoints(bA, bB);
    bA.lerp(bB, 0.35);
    bS.subVectors(bB, bA);
    const l2 = bS.lengthSq();
    if (!(l2 > 1e-8)) return false;
    const u = Math.max(0, Math.min(1, bP.subVectors(best.c, bA).dot(bS) / l2));
    bP.copy(bA).addScaledVector(bS, u).sub(best.c);
    const dl = bP.length();
    if (!(dl > 1e-4) || dl - best.r > 1.6) return false;
    contact.copy(best.c).addScaledVector(bP, Math.min(dl, best.r * 0.85) / dl);
    return Number.isFinite(contact.x + contact.y + contact.z);
  }
  function swing(charge, reach, opt = {}) {
    if (!S.alive || !root.visible) return false;
    const Hh = hunter;
    if (S.dist > reach + 13) return false;
    let best = null, bs = 0;
    const chest = Hh.pos.y + 0.9;
    for (const s of toad.hurtSpheres()) {
      if (!s.on) continue;
      if (s.c.y - s.r - chest > 1.9 || chest - (s.c.y + s.r) > 1.7) continue;
      const dx = s.c.x - Hh.pos.x, dz = s.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.35 : 0) - (s.throat && S.state === 'breathTell' ? 0.8 : 0) - (s.tongue ? 0.3 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    const beast = d.beast;
    if (beast && beast.alive && beast.root.visible && beast.pos.distanceTo(Hh.pos) + 1 < Math.hypot(best.c.x - Hh.pos.x, best.c.z - Hh.pos.z) - 2) return false;
    const w = Hh.weaponId, lv = d.levelOf(w);
    const open = OPEN.has(S.state);
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head || best.throat, level: lv }) * toad.hitMul(best) * (open && best.head ? 1.15 : 1) * (opt.dmgMul ?? 1)));
    const res = toad.takeHit(dmg, Hh.pos, best, charge);
    const dealt = Number.isFinite(res.dmg) ? res.dmg : dmg;
    if (!bladeContact(best)) {
      contact.copy(Hh.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const fwd = Hh.forward(tmp2);
    sweepV.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    const big = !!(res.staggered || res.popped || res.cut);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (big ? 0.06 : 0);
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) + (big ? 0.3 : 0));
    cam.fovPunch = C.fov + C.fovCharge * charge + (big ? 1.6 : 0);
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweepV.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || big);
    particles.burst('ichor', contact, 3 + Math.round(charge * 6), { speed: 4 + charge * 2, up: 2, spread: 0.5, dir: tmp.copy(sweepV).setY(0.5) });
    particles.burst('blood', contact, 1 + Math.round(charge * 3), { speed: 3 + charge * 2, up: 2, spread: 0.45, dir: tmp.copy(sweepV).setY(0.5) });
    particles.burst('drool', contact, 4, { speed: 2, up: 1, spread: 0.6 });
    if (charge >= 0.5 || res.killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    Hh.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dealt), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head || best.throat));
    if (res.staggered) { tally.staggers++; d.addFloat('怯んだ！', tmp.set(contact.x, contact.y + 2.2, contact.z), 'head'); }
    if (res.popped) { tally.pops++; d.addFloat('喉袋を破った！', tmp.set(contact.x, contact.y + 2.4, contact.z), 'head'); d.banner(T.name, '喉袋が破れた。毒の湯気は来ない。今のうちに', 2.2); }
    if (res.cut) { tally.cuts++; d.addFloat('舌を斬った！', tmp.set(contact.x, contact.y + 2.2, contact.z), 'head'); }
    tally.hits++; tally.dmg += dealt;
    d.log(`gama227 hit ${dealt} c=${charge.toFixed(2)} ${best.part}#${best.i} hp=${Math.round(S.hp)} ${S.state}${res.staggered ? ' STAGGER' : ''}${res.popped ? ' POP' : ''}${res.cut ? ' CUT' : ''}`);
    fx233Hit('gama', contact, sweepV, charge, (best.head || best.throat || res.popped || res.cut ? 1 : 0) | (res.killed ? 2 : 0) | (big ? 4 : 0));
    if (res.killed) onKill();
    return true;
  }
  function onKill() {
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    st.killT = st.clock;
    const k = {};
    for (const n of KILL_KEYS) { k[n] = +(tally[n] - killBase[n]).toFixed(1); killBase[n] = tally[n]; }
    tally.kills.push({ ...k, t: k.fightT, weapon: hunter.weaponId, rage: S.rage, head: S.head, cut: S.cut, popped: S.popped });
    tally.last = tally.kills[tally.kills.length - 1];
    setTimeout(() => { d.banner('討伐', T.name + 'を仕留めた', 2.2); $('banner')?.classList.add('kill'); }, 700);
    try { d.onKill?.('gama', { rage: S.rage, head: S.head, cut: S.cut }); } catch (e) { console.warn('[gama227] onKill', e); }
    d.log('gama227 killed ' + JSON.stringify(tally.last));
  }
  function placeDrops(e) {
    const first = !G.owned.includes(AREA227_BLADE) && !(G.inv.gamaWart > 0) && !G.loot.some((l) => l.id === 'gamaWart');
    const ids = rollGamaDrops(first, { cut: e.cut });
    const bx = e.x, bz = e.z;
    const base = Math.atan2(hunter.pos.x - bx, hunter.pos.z - bz), D = T.drop;
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2, r = D.r[0] + 1.4 + Math.random() * (D.r[1] - D.r[0]);
      let x = bx + Math.sin(a) * r, z = bz + Math.cos(a) * r;
      const p = poolAt227(x, z);
      if (p) { const px = x - p.x, pz = z - p.z, pl = Math.hypot(px, pz) || 1; x = p.x + px / pl * (p.r + 0.9); z = p.z + pz / pl * (p.r + 0.9); }
      const to = new THREE.Vector3(x, 0, z);
      d.resolveLootSpot(to);
      to.y = ground(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(bx, ground(bx, bz) + 1.6, bz), to, -i * 0.12, false);
    });
    d.saveGame('gama227 drops');
    d.log('gama227 drops ' + ids.join(','));
  }
  function tick(dt) {
    st.clock += dt;
    st.visT -= dt;
    if (st.visT <= 0) {
      st.visT = 0.5;
      const c = camera.position;
      root.visible = Math.hypot(c.x - S.x, c.z - S.z) < 170 || S.engaged;
    }
    const was = S.engaged && S.alive, wasDown = st.wasDead;
    S.hold = busy223('gama') || graceHolds223(st.grace, dt, hunter.pos.x, hunter.pos.z);
    const evs = toad.update(dt, hunter);
    if (S.engaged && S.alive) { tally.fightT += dt; if (!was) tally.fights++; }
    for (const e of evs) {
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt();
        G.hitstop = 0.1; G.hitShake = 0.001;
        cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.8 : 0.3));
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        if (e.kind === 'breath') particles.burst('steam', tmp.copy(hunter.pos).setY(hunter.pos.y + 1.2), 6, { speed: 1.5, up: 1.2 });
        else particles.burst('mud', tmp.copy(hunter.pos).setY(hunter.pos.y + 0.6), 8, { speed: 3, up: 2 });
        tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        d.log(`gama227 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'engage') {
        d.banner(T.name, e.why === 'struck' ? '大蝦蟇が怒って喉をふくらませる' : '湯溜まりから大蝦蟇が這い出してくる', 2.6);
        d.log('gama227 engages (' + e.why + ')');
      } else if (e.type === 'rage') {
        d.banner(T.name, '怒り狂う。予兆が短く、跳びが速い', 2.2);
        d.log('gama227 enraged at hp ' + Math.round(S.hp));
      } else if (e.type === 'slam') { cam.trauma = Math.min(1, cam.trauma + (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 9 ? 0.6 : 0.2)); d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.1, e.z), 2.0, 0x6a5a40); }
      else if (e.type === 'giveup') { tally.giveUps++; if (e.dead) { st.fell = true; if (!st.deathN) { tally.deaths++; st.deathN = true; } } d.addFloat(T.name + 'は湯溜まりへ戻った', tmp.set(S.x, S.y + 3.6, S.z), ''); d.log('gama227 gives up' + (e.dead ? ' (the hunter fell)' : '') + ', hp kept ' + Math.round(S.hp)); }
      else if (e.type === 'popped') d.log('gama227 the sac burst');
      else if (e.type === 'cut') d.log('gama227 the tongue cut');
      else if (e.type === 'drops') placeDrops(e);
    }
    if (hunter.state === 'dead' && !st.wasDead && S.engaged && !st.deathN) { tally.deaths++; st.deathN = true; }
    if (hunter.state !== 'dead') st.deathN = false;
    st.wasDead = hunter.state === 'dead';
    if (S.alive && !AIR.has(S.state) && hunter.state !== 'dead' && S.dist < 7) {
      const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
      cap.ax = S.x + fx * 1.5; cap.az = S.z + fz * 1.5; cap.bx = S.x - fx * 1.5; cap.bz = S.z - fz * 1.5; cap.r = 1.75;
      if (capsuleClear(hunter.pos, 0.38, cap) < 0) {
        const ox = hunter.pos.x, oz = hunter.pos.z;
        sepOpt.maxStep = (S.state === 'leap' || S.land > 0.5 ? 14 : 6) * dt;
        capsulePush(hunter.pos, 0.38, cap, sepOpt);
        const ny = heightAt(hunter.pos.x, hunter.pos.z);
        if (!Number.isFinite(hunter.pos.x + hunter.pos.z + ny)) { hunter.pos.x = ox; hunter.pos.z = oz; } else if (!airHold239(hunter)) hunter.pos.y = Math.max(hunter.pos.y, ny);
      }
    }
    croakSign(dt);
    mapTick(dt);
    if (BOSS223.on && wasDown && hunter.state !== 'dead') {
      if (st.fell && S.alive) { S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); toad.reset(false); st.homeKept = true; d.log('gama227 home after the fall, wounds kept: hp ' + Math.round(S.hp)); }
      st.fell = false;
      graceStart223(st.grace, hunter.pos.x, hunter.pos.z);
    }
    fight223('gama', S.alive && S.engaged);
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        if (st.died && S.alive) { st.died = false; if (!st.homeKept) S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); st.homeKept = false; toad.reset(false); d.log('gama227 home, wounds kept: hp ' + Math.round(S.hp)); }
        else { st.died = false; st.homeKept = false; toad.reset(true); d.log('gama227 home again for the next outing'); }
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.campDone = false;
  }
  function croakSign(dt) {
    signTick225(signs, dt);
    if (!S.alive || S.engaged) return;
    const C = T.signs.croak, dh = Math.hypot(hunter.pos.x - HOME[0], hunter.pos.z - HOME[1]);
    if (dh > C.r || hunter.state === 'dead') return;
    S.croakT -= dt;
    if (S.croakT > 0) return;
    S.croakT = rnd(C.every);
    S.croak = 1.0;
    tally.croaks++;
    sfxAt().gamaCroak227?.(Math.max(0.35, 1.1 - dh / C.r));
    if (!signs.heard && dh > T.watchR) {
      signs.heard = true;
      signs.line = '大蝦蟇の気配' + sm('沢の奥から、腹に響く低い鳴き声がした。湯気の濃いほうだ'); signs.lineT = 6;
      d.log('gama227 croak heard at ' + dh.toFixed(0) + ' m');
    }
  }
  function mapTick(dt) {
    st.mapT -= dt;
    if (st.mapT > 0) return;
    st.mapT = 0.25;
    const m = d.map ? d.map() : null;
    if (!m || !S.alive) return;
    if (S.dist < 30 && root.visible) m.see?.('gama');
    if (S.engaged) { const id = tellIdOf(S.state === 'pant' ? 'pant' : S.state); if (id) m.learn?.('gama', id); }
  }
  function bossHud(dt) {
    const el = $('boss');
    if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const own = S.dist < T.bar && ((S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3));
    if (st.bar === 'gama' && !own) { st.bar = ''; if (hudRelease223('gama', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('gama', el)) {
      if (st.bar !== 'gama') { st.bar = 'gama'; nameEl.textContent = T.name; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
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
  const FG = AREA227_FORGES[0], forgeAt = new THREE.Vector3(FG.at[0], 0, FG.at[1]);
  const TIP = '喉が鳴ったら舌、伏せたら跳びかかり、喉がふくらんだら毒の湯気。舌が地に落ちた時、着地のあと、息切れの間が攻めどき';
  const LINES = {
    tongueTell: '喉がカッカッと鳴る！' + sm('舌がまっすぐ伸びてくる。正面から横へ外れる'),
    tongue: '舌が伸びた！' + sm('横へ'),
    tongueRec: '舌が地に落ちている！' + sm('今のうちに斬れ。溜めて舌を斬れば切り落とせる'),
    leapTell: '低く伏せて後ろ脚を震わせた！' + sm('跳びかかってくる。地面の輪の外へ'),
    leap: '跳んだ！' + sm('輪の外へ転がる'),
    leapRec: '泥に脚を取られている！' + sm('頭と体を斬れ'),
    breathTell: '喉の袋がふくらむ！' + sm('毒の湯気が来る。前を空けるか、溜め斬りで喉を破れ'),
    breath: '毒の湯気！' + sm('正面に立つな'),
    pant: '息を切らしている！' + sm('頭を斬る好機'),
    kickTell: '後ろ脚を引き上げた！' + sm('蹴りが来る。脇から下がる'),
    kickRec: '蹴りのあとの隙！' + sm('脇腹を斬れ'),
    popped: '喉袋が破れた！' + sm('大きな隙。頭を斬れ'),
    flinch: '怯んだ！' + sm('畳みかけろ'),
  };
  function objectiveFirst(lootLeft) {
    const Hp = hunter.pos;
    if (S.alive && S.engaged && S.dist < T.bar) {
      objF.target = null;
      objF.text = LINES[S.state] || (toad.opening ? '隙だ！' + sm('頭を斬れ') : (S.rage ? '怒り狂う大蝦蟇を倒す' : '大蝦蟇を倒す') + sm(TIP));
      return objF;
    }
    if (S.alive && !S.engaged && (S.state === 'sit' || S.state === 'watch') && Math.hypot(Hp.x - HOME[0], Hp.z - HOME[1]) < T.watchR + 4 && !signHeld225()) { objF.target = null; objF.text = '湯気の濃い湯溜まり' + sm('大蝦蟇が半身を沈めてこちらを見ている。近づけば這い出してくる'); return objF; }
    if (signs.lineT > 0 && !signHeld225()) { objF.target = null; objF.text = signs.line; return objF; }
    if (lootLeft && !S.alive) {
      for (const l of G.loot) if (!l.picked && GAMA_IDS.includes(l.id) && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const Hp = hunter.pos;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 14) { lootNear = true; break; }
    if (lootNear || G.owned.includes(AREA227_BLADE)) return null;
    const ready = canCraft(G.inv, AREA227_BLADE, G.owned);
    if (ready && atHome299(Hp.x, Hp.z, campZ)) return { text: '拠点の鍛冶台で蟇鉈「霞」を打つ' + sm('大蝦蟇の疣皮と油袋、舌に、蝮の皮とテンの毛皮がそろった'), target: d.LAYOUT.anvil, label: '鍛冶台' };
    if (ready && Hp.z > AREA227.seam) return { text: '湯小屋の野鍛冶で蟇鉈「霞」を打つ' + sm('素材がそろった。拠点の鍛冶台でも打てる'), target: forgeAt, label: '野鍛冶' };
    if (!S.alive && Hp.z > AREA227.seam && ((G.inv.gamaWart || 0) + (G.inv.gamaGland || 0)) > 0) {
      const need = [];
      if (!((G.inv.mamushiSkin || 0) > 0)) need.push('蝮の皮');
      if (!((G.inv.tenPelt || 0) > 0)) need.push('テンの毛皮');
      if (need.length) return { text: need.join('と') + 'を探す' + sm('蟇鉈「霞」の柄に巻く。葦の中の蝮、岩場のテン'), target: null, label: '' };
      return { text: '拠点へ持ち帰る' + sm(T.name + 'の素材を背負って裂け目を下りる'), target: homeAt, label: '拠点' };
    }
    return null;
  }
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (S.alive && S.engaged && S.dist < T.bar) return toad.telling ? 'tell' : 'combat';
    if (!S.alive && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!S.alive || !S.engaged || hunter.state === 'dead') return null;
    if (S.state === 'leapTell' || S.state === 'leap') camT.set(lerp(S.x, S.tx, 0.5), ground(S.tx, S.tz) + 1.6, lerp(S.z, S.tz, 0.5));
    else camT.set(S.x, S.y + 1.7, S.z);
    return Math.hypot(camT.x - hunter.pos.x, camT.z - hunter.pos.z) < T.camR ? camT : null;
  }
  function aim() {
    if (!S.alive || !S.engaged) return null;
    let p = headPoint(aimP);
    if (!p || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 4) p = null;
    p = part345(p, toad.hurtSpheres(), hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
    if (p) p.y = Math.min(p.y, hunter.pos.y + 2.2);
    return p;
  }
  function lockPoint(F) {
    if (!S.alive || !S.engaged || !root.visible) return null;
    lockP.set(S.x, S.y + 1.7, S.z);
    if (!Number.isFinite(lockP.x + lockP.y + lockP.z) || Math.hypot(lockP.x - hunter.pos.x, lockP.z - hunter.pos.z) > F) return null;
    return lockP;
  }
  function lensOff(p) {
    if (!S.alive || !root.visible || S.dist > 16) return;
    const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
    const top = S.y + 3.8, bot = S.y - 0.3;
    if (p.y > top || p.y < bot) return;
    cap.ax = S.x + fx * 1.8; cap.az = S.z + fz * 1.8; cap.bx = S.x - fx * 1.8; cap.bz = S.z - fz * 1.8; cap.r = 2.2;
    if (capsuleClear(p, 0.3, cap) >= 0) return;
    lensOpt.side = ((hunter.pos.x - S.x) * fz - (hunter.pos.z - S.z) * fx) >= 0 ? -1 : 1;
    const ox = p.x, oz = p.z;
    capsulePush(p, 0.3, cap, lensOpt);
    if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lensPushes++;
  }
  const nearHunter = (r) => S.alive && S.engaged && S.dist < r;
  function tellPoint(out) {
    if (S.state === 'leapTell') return out.set(S.tx, ground(S.tx, S.tz) + 0.5, S.tz);
    return out.set(S.x, S.y + 1.6, S.z);
  }
  function chainHooks(b0) {
    if (!b0 || b0.__gama227) return;
    b0.__gama227 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, camTarget: b0.camTarget, aim: b0.aim };
    b0.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt);
    b0.update = (dt) => { b.update(dt); tick(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    b0.mood = (m) => mood(b.mood(m));
    b0.camTarget = () => camPick223('gama', b.camTarget(), camTarget());
    b0.aim = () => b.aim() || aim();
  }
  const api = { T, toad, swing, update: tick, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, near: nearHunter, chain: chainHooks, tally, signs, tellPoint,
    get hold() { return S.hold; },
    get x() { return S.x; }, get z() { return S.z; },
    get telling() { return toad.telling; },
    get fighting() { return toad.fighting; },
    headPoint: (out) => headPoint(out),
    info: () => ({ toad: toad.info(), tally, lensPushes, tris: geo.index ? geo.index.count / 3 : nv / 3, near: near.length }) };
  if (typeof window !== 'undefined') window.__gama227 = api;
  console.info('[gama227] 大蝦蟇 ready: ' + bones.length + ' bones, ' + SPH.length + ' hurt spheres, ' + (geo.index ? geo.index.count / 3 : nv / 3) + ' tris, hp ' + T.hp);
  return api;
}
