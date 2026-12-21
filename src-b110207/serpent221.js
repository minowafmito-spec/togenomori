import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { EASE345, loss345, part345 } from './set345.js';
import { FX229 } from './armor229-data.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft, traitOf } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { SOURCE } from './craft.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223, signTick225, signHeld225 } from './boss223.js';
import { firstHeld235 } from './qafix235.js';
import { QUALITY } from './quality.js';
import { LAKE218, lakeU218, lakeShoreR218 } from './free218.js';
import { SERPENT221, SERPENT_ICONS, SERPENT_SOURCE, SERPENT_IDS, radiusAt221, bulgeAt221, rollSerpentDrops, neckCurve221, HINT221, hiddenSerpent221 } from './serpent221-data.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { ROPE247 } from './rope247.js';
import { atHome299 } from './home299.js';
export { SERPENT221, SERPENT_ICONS, hiddenSerpent221 };
if (SERPENT221.on) Object.assign(SOURCE, SERPENT_SOURCE);
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
async function loadModel() {
  try {
    const res = await fetch('assets/models/serpent221.glb?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    const gltf = await new GLTFLoader().parseAsync(buf, 'assets/models/');
    return gltf.scene;
  } catch (e) {
    console.info('[serpent221] model not used: ' + (e && e.message));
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
function softTex(ring) {
  return canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 63);
    if (ring) { gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.15)'); gr.addColorStop(0.86, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}
function wakeTex() {
  return canvasTex(128, 256, (g, w, h) => {
    let sd = 2211; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 520; i++) {
      const v = r(), side = r() < 0.5 ? -1 : 1, spread = 0.06 + v * 0.42;
      const x = w / 2 + side * spread * w * (0.75 + 0.3 * r()), y = 8 + v * (h - 16);
      const a = (1 - v) * (0.25 + 0.5 * r());
      g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      g.beginPath(); g.ellipse(x, y, 1.5 + r() * 4, 1 + r() * 2.5, r() * 3, 0, TAU); g.fill();
    }
    const gr = g.createLinearGradient(0, 0, 0, 40); gr.addColorStop(0, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, 10, 18, 22, 0, 0, TAU); g.fill();
  });
}
function grooveTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(30,24,16,0)'); gr.addColorStop(0.25, 'rgba(30,24,16,0.55)'); gr.addColorStop(0.5, 'rgba(24,19,12,0.7)'); gr.addColorStop(0.75, 'rgba(30,24,16,0.55)'); gr.addColorStop(1, 'rgba(30,24,16,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(70,60,44,0.35)'; g.lineWidth = 1.2;
    for (let y = 4; y < h; y += 7) { g.beginPath(); g.moveTo(w * 0.28, y); g.quadraticCurveTo(w * 0.5, y + 3, w * 0.72, y); g.stroke(); }
  });
}
export async function createSerpent221(d) {
  const T = SERPENT221;
  if (!T.on || !LAKE218.on || !Number.isFinite(LAKE218.W)) return null;
  const src = await loadModel();
  const head = src ? src.getObjectByName('SerpentHead') : null;
  const skinCarrier = src ? src.getObjectByName('SerpentSkin') : null;
  if (!head || !skinCarrier || !skinCarrier.material) { console.info('[serpent221] no model: no serpent'); return null; }
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const L = LAKE218, W = L.W;
  const root = new THREE.Group(); root.name = 'Serpent221';
  const ext = (src.getObjectByName('Serpent') || src).userData || {};
  const GK = clamp(fin(T.girth, 1), 0.5, 2);
  const NECK_R = fin(ext.neckR, 0.25) * GK, SKIN_LEN = fin(ext.skinLen, 7.2), HEAD_LEN = fin(ext.headLen, 1.29) * GK;
  const B = T.bones, LEN = T.len, SEG = LEN / (B - 1);
  const low = QUALITY.level === 'low';
  const NR = low ? T.ringsLo : T.ringsHi, NA = low ? T.radialLo : T.radialHi;
  const S0 = -0.14;
  const RT = new Float32Array(B);
  for (let i = 0; i < B; i++) RT[i] = radiusAt221(i / (B - 1)) * NECK_R / T.radius[0][1];
  const tubeGeo = (() => {
    const nv = (NR + 1) * (NA + 1);
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
    const si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4);
    let vAcc = 0, prevS = S0;
    const U0 = -0.085;
    for (let j = 0; j <= NR; j++) {
      const s = S0 + (LEN - S0) * j / NR, t = clamp(s / LEN, 0, 1);
      const r = radiusAt221(t) * NECK_R / T.radius[0][1] * (s < 0 ? 0.97 : 1);
      vAcc += (s - prevS) / Math.max(0.02, SKIN_LEN * Math.max(0.05, r)); prevS = s;
      const bf = clamp(s / SEG, 0, B - 1.0001), b0 = Math.floor(bf), w1 = bf - b0;
      for (let i = 0; i <= NA; i++) {
        const a = i / NA * TAU, k = j * (NA + 1) + i;
        const ca = Math.cos(a), sa = Math.sin(a), flat = sa < 0 ? 1 - 0.18 * sa * sa : 1;
        pos[k * 3] = r * ca * 1.04; pos[k * 3 + 1] = r * sa * flat; pos[k * 3 + 2] = -s;
        nor[k * 3] = ca; nor[k * 3 + 1] = sa; nor[k * 3 + 2] = 0;
        uv[k * 2] = i / NA + U0; uv[k * 2 + 1] = vAcc;
        si[k * 4] = b0; si[k * 4 + 1] = Math.min(B - 1, b0 + 1);
        sw[k * 4] = 1 - w1; sw[k * 4 + 1] = w1;
      }
    }
    const idx = [];
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
      const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, e = c + 1;
      idx.push(a, c, b, b, c, e);
    }
    const tip = nv; const g = new THREE.BufferGeometry();
    const pos2 = new Float32Array((nv + 1) * 3); pos2.set(pos); pos2[tip * 3 + 2] = -LEN - 0.03;
    const nor2 = new Float32Array((nv + 1) * 3); nor2.set(nor); nor2[tip * 3 + 2] = -1;
    const uv2 = new Float32Array((nv + 1) * 2); uv2.set(uv); uv2[tip * 2 + 1] = vAcc;
    const si2 = new Uint16Array((nv + 1) * 4); si2.set(si); si2[tip * 4] = B - 1;
    const sw2 = new Float32Array((nv + 1) * 4); sw2.set(sw); sw2[tip * 4] = 1;
    for (let i = 0; i < NA; i++) { const a = NR * (NA + 1) + i; idx.push(a, tip, a + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(pos2, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor2, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv2, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si2, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw2, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  })();
  const skinMat = skinCarrier.material.clone();
  skinMat.name = 'Serpent221 Skin';
  for (const k of ['map', 'normalMap']) if (skinMat[k]) { skinMat[k] = skinMat[k].clone(); skinMat[k].wrapS = THREE.RepeatWrapping; skinMat[k].wrapT = THREE.MirroredRepeatWrapping; skinMat[k].anisotropy = 8; skinMat[k].needsUpdate = true; }
  skinMat.metalness = 0; skinMat.roughness = 0.5;
  if (skinMat.color) skinMat.color.setRGB(0.86, 0.84, 0.76);
  if (skinMat.normalScale) skinMat.normalScale.set(1, 1);
  const bones = [];
  for (let i = 0; i < B; i++) { const b = new THREE.Bone(); b.name = 'S221_' + i; b.position.set(0, 0, -i * SEG); bones.push(b); }
  const body = new THREE.SkinnedMesh(tubeGeo, skinMat);
  body.name = 'Serpent221 Body';
  for (const b of bones) body.add(b);
  body.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  body.bind(skeleton, new THREE.Matrix4());
  body.frustumCulled = false; body.castShadow = true; body.receiveShadow = true;
  root.add(body);
  head.parent?.remove(head);
  head.position.set(0, 0, 0); head.rotation.set(0, 0, 0); head.scale.setScalar(GK);
  bones[0].add(head);
  const jaw = head.getObjectByName('SerpentJaw');
  const teeth = [head.getObjectByName('SerpentTeeth'), head.getObjectByName('SerpentJawTeeth')].filter(Boolean);
  const jawRest = jaw ? jaw.rotation.x : 0;
  const hides = [skinMat];
  head.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    for (const m of [o.material].flat()) {
      if (!m) continue;
      if (/Mouth/.test(m.name)) { m.color?.setRGB(0.2, 0.045, 0.04); m.roughness = 0.35; }
      else if (/Teeth/.test(m.name)) { m.roughness = 0.35; }
      else { m.metalness = 0; if (m.map) m.map.anisotropy = 8; }
      if (m.emissive && !hides.includes(m)) hides.push(m);
    }
  });
  for (const m of hides) flashPrep235(m);
  d.scene.add(root);
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const wakeMat = new THREE.MeshBasicMaterial({ map: wakeTex(), color: 0xe8ece8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  wakeMat.name = 'Serpent221 Wake';
  const wake = new THREE.Mesh(plane, wakeMat); wake.name = 'Serpent221 Wake'; wake.renderOrder = 2; wake.frustumCulled = false; wake.visible = false;
  d.scene.add(wake);
  const ringMat = new THREE.MeshBasicMaterial({ map: softTex(true), color: 0xf0f2ee, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  ringMat.name = 'Serpent221 Ring';
  const ring = new THREE.Mesh(plane, ringMat); ring.name = 'Serpent221 Ring'; ring.renderOrder = 2; ring.frustumCulled = false; ring.visible = false;
  d.scene.add(ring);
  const shoreAt = (a, u, out) => { const R = lakeShoreR218(a) * u; out.x = L.x + Math.cos(a) * R; out.z = L.z + Math.sin(a) * R; return out; };
  const lairP = shoreAt(T.lair, 1.0, { x: 0, z: 0 });
  const baskP = shoreAt(T.lair, T.uBask, { x: 0, z: 0 });
  const uAt = (x, z) => lakeU218(x, z);
  const angAt = (x, z) => Math.atan2(z - L.z, x - L.x);
  const ground = (x, z) => fin(heightAt(x, z), W);
  const inWater = (x, z) => uAt(x, z) < 1.02 && W - ground(x, z) > 0.05;
  const shoreDist = (x, z) => { const u = uAt(x, z); if (u >= 9) return 99; const a = angAt(x, z); return Math.max(0, (u - 1) * lakeShoreR218(a)); };
  const TS = 0.25, TN = 192;
  const trX = new Float32Array(TN), trZ = new Float32Array(TN);
  let trHead = 0, trCount = 0;
  function trailPush(x, z) { trHead = (trHead + 1) % TN; trX[trHead] = x; trZ[trHead] = z; trCount = Math.min(TN, trCount + 1); }
  function trailArc(cx, cz, R, a0, dir) {
    trCount = 0;
    const n = Math.ceil((LEN + 3) / TS);
    for (let k = n; k >= 1; k--) { const a = a0 - dir * k * TS / R; trailPush(cx + Math.cos(a) * R, cz + Math.sin(a) * R); }
  }
  function trailLine(x0, z0, x1, z1) {
    const dl = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(dl / TS);
    for (let k = 1; k <= n; k++) trailPush(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n);
  }
  const S = {
    state: 'lurk', t: 0, x: L.x, z: L.z, facing: 0, travel: 0, wave: 0, v: 0,
    hp: T.hp, maxHp: T.hp, alive: true, engaged: false, rage: false, keep: 0, kills: 0, outing: 0,
    stagger: 0, sinceStag: 9, think: 1.2, flash: 0, jolt: 0,
    dist: 99, hd: 99, ang: 0, hx: 0, hz: 0, hc: 99, away: 0, near: 99, nearI: 0,
    cd: { sweep: 3, dive: 9, strike: 0 }, hit: false, whiff: false, caught: false, bit: 0,
    tx: 0, tz: 0, lx0: 0, lz0: 0, locked: false, sweepDir: 1, lurkA: 0, lurkR: 5, lurkDir: 1,
    deadT: 0, dropped: false, clock: 0, head: false, bubbleT: 2, slitherT: 0, splashT: 0, noticed: false, shown: false,
    bulge: true, sub: 1, rec: 1, holdX: 0, holdZ: 0, signT: 0, restA: 0,
    hold: false,
  };
  const ev = [];
  const CALM = new Set(['stalk', 'strikeRec', 'sweepRec', 'grabMiss', 'burstRec', 'flinch', 'escape']);
  const WET = new Set(['under', 'burst', 'burstTell', 'diveIn']);
  const OPEN = new Set(['strikeRec', 'sweepRec', 'burstRec', 'grabMiss', 'escape', 'flinch']);
  const emit =(type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
  const sfxAt = (x = S.x, z = S.z) => sfx.at(x, z);
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) particles?.burst(type, tmp3.set(x, y, z), n, o); };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; };
  const tellK = () => (S.rage ? T.rage.tell : 1);
  const recK = () => (S.rage ? T.rage.rec : 1);
  const dmgK = () => (S.rage ? T.rage.dmg : 1);
  const fwdX = () => Math.sin(S.facing), fwdZ = () => Math.cos(S.facing);
  const P = { neckW: 0, coil: 0, raise: 0, gape: 0, sub: 1, tailW: 0, tailA: 0, tailLift: 0, rattle: 0, coilW: 0, burstW: 0, dead: 0, look: 0 };
  const PT = { ...P };
  const BX = new Float32Array(B), BY = new Float32Array(B), BZ = new Float32Array(B);
  const QX = new Float32Array(B), QY = new Float32Array(B), QZ = new Float32Array(B);
  const NC = new Array(2 * (T.grab.coil + 2)).fill(0);
  const N0 = 8;
  const PIV = Math.round(T.sweep.pivot * (B - 1));
  const bv = { t: new THREE.Vector3(), r: new THREE.Vector3(), u: new THREE.Vector3(), m: new THREE.Matrix4(), q: new THREE.Quaternion(), qr: new THREE.Quaternion(), z: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0) };
  const burstC = { x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: 0 };
  function sense(h) {
    const px = h.pos.x, pz = h.pos.z;
    if (!Number.isFinite(px + pz)) return;
    S.hx = px; S.hz = pz;
    S.dist = Math.hypot(px - S.x, pz - S.z);
    S.hc = Math.hypot(px - L.x, pz - L.z);
    headPoint(tmp2);
    S.hd = Math.hypot(px - tmp2.x, pz - tmp2.z);
    S.ang = wrap(Math.atan2(px - tmp2.x, pz - tmp2.z) - S.facing);
    let bd = 99, bi = 0;
    for (let i = 0; i < B; i += 2) { const dd = Math.hypot(px - BX[i], pz - BZ[i]); if (dd < bd) { bd = dd; bi = i; } }
    S.near = bd; S.nearI = bi;
  }
  function keepIn(uMax) {
    const dx = S.x - L.x, dz = S.z - L.z, dl = Math.hypot(dx, dz);
    if (!(dl > 1e-4)) return;
    const R = lakeShoreR218(Math.atan2(dz, dx)) * uMax;
    if (dl > R) { S.x = L.x + dx / dl * R; S.z = L.z + dz / dl * R; }
  }
  function move(dx, dz, uMax) {
    const ox = S.x, oz = S.z;
    let nx = ox + dx, nz = oz + dz;
    for (const c of d.colliders || []) {
      if (Math.abs(c.x - nx) > 3 || Math.abs(c.z - nz) > 3) continue;
      const cx = nx - c.x, cz = nz - c.z, cd = Math.hypot(cx, cz), m = c.r + 0.45;
      if (cd < m && cd > 1e-4) { nx = c.x + cx / cd * m; nz = c.z + cz / cd * m; }
    }
    if (!Number.isFinite(nx + nz)) { nx = ox; nz = oz; }
    S.x = nx; S.z = nz;
    keepIn(uMax);
    const m = Math.hypot(S.x - ox, S.z - oz);
    S.travel += m;
    return m;
  }
  function steer(tx, tz, speed, dt, stopAt = 0.3, rate = T.speed.turnFight, uMax = T.uMax) {
    const want = Math.atan2(tx - S.x, tz - S.z), err = wrap(want - S.facing);
    const dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    const dd = Math.hypot(tx - S.x, tz - S.z);
    const v = dd > stopAt ? speed * clamp(Math.cos(err) * 1.4, 0.15, 1) : 0;
    S.v += (v - S.v) * Math.min(1, T.speed.ease * dt);
    const step = Math.min(S.v * dt, Math.max(0, dd - stopAt * 0.5));
    S.wave = (S.wave + step / T.wave.len * TAU) % (TAU * 1000);
    const h = S.facing + T.wave.amp * Math.sin(S.wave) * ss(0.2, 1.2, S.v);
    return move(Math.sin(h) * step, Math.cos(h) * step, uMax);
  }
  const turnTo = (tx, tz, dt, rate = T.speed.turnFight) => {
    const err = wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing), dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    return Math.abs(err);
  };
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    if (h.state === 'dead') return false;
    dmg = Math.max(1, Math.round(dmg * dmgK()));
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) { emit('dodged', { kind }); return false; }
    const dl = Math.hypot(h.pos.x - fromX, h.pos.z - fromZ) || 1;
    emit('hitPlayer', { dmg, heavy, kind, dx: (h.pos.x - fromX) / dl, dz: (h.pos.z - fromZ) / dl });
    return true;
  }
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.outing++;
    S.cd.sweep = 2.5; S.cd.dive = rnd(T.dive.cd) * 0.6; S.cd.strike = 0;
    emit('engage', { why });
    set('threat');
    sfxAt().serpentHiss221?.(1.3, 1.6);
  }
  function enrage() {
    if (S.rage) return;
    S.rage = true;
    emit('rage');
    set('rageRoar');
    sfxAt().serpentHiss221?.(1.6, 1.4);
  }
  function startStrike() {
    set('strikeTell'); S.whiff = true;
    sfxAt().serpentHiss221?.(1.15, T.strike.tell * tellK());
    emit('tell', { kind: 'strike' });
  }
  function startSweep() {
    set('sweepTell');
    const p = PIV, px = BX[p], pz = BZ[p], tx = BX[B - 1] - px, tz = BZ[B - 1] - pz;
    S.restA = Math.atan2(tx, tz);
    S.sweepDir = wrap(Math.atan2(S.hx - px, S.hz - pz) - S.restA) >= 0 ? 1 : -1;
    sfxAt(BX[B - 1], BZ[B - 1]).serpentRattle221?.(1.2, T.sweep.tell * tellK());
    emit('tell', { kind: 'sweep' });
  }
  function startDive() {
    set('diveIn');
    const a = angAt(S.x, S.z);
    const p = shoreAt(a, 0.55, { x: 0, z: 0 });
    S.tx = p.x; S.tz = p.z;
    emit('tell', { kind: 'dive' });
  }
  function choose() {
    const C = T.choose;
    const nearWater = shoreDist(S.hx, S.hz) < T.dive.nearWater && uAt(S.x, S.z) < 1.25;
    const front = S.hd < C.far && Math.abs(S.ang) < 1.7 && S.cd.strike <= 0;
    const beside = S.cd.sweep <= 0 && S.nearI >= 10 && S.near < 4.2;
    if (beside && (!front || Math.random() < 0.3)) { startSweep(); return; }
    if (S.cd.dive <= 0 && nearWater && Math.random() < (S.hd > C.far ? 0.6 : 0.22)) { startDive(); return; }
    if (front) { startStrike(); return; }
    if (S.cd.sweep <= 0 && S.near < 3.2 && S.nearI >= 6 && Math.abs(S.ang) > 1.2) { startSweep(); return; }
    S.think = 0.35; set('stalk');
  }
  function sampleTrail() {
    let px = S.x, pz = S.z, acc = 0, k = trHead, left = trCount, dx = -fwdX(), dz = -fwdZ();
    BX[0] = px; BZ[0] = pz;
    let i = 1;
    let guard = 0;
    while (i < B && guard++ < TN + B + 4) {
      const want = i * SEG;
      if (left <= 0) { BX[i] = px + dx * (want - acc); BZ[i] = pz + dz * (want - acc); i++; continue; }
      const qx = trX[k], qz = trZ[k], sl = Math.hypot(qx - px, qz - pz);
      if (sl > 1e-6 && acc + sl >= want) { const u = (want - acc) / sl; BX[i] = px + (qx - px) * u; BZ[i] = pz + (qz - pz) * u; i++; continue; }
      if (sl > 1e-6) { dx = (qx - px) / sl; dz = (qz - pz) / sl; }
      acc += sl; px = qx; pz = qz; k = (k - 1 + TN) % TN; left--;
    }
    for (; i < B; i++) { BX[i] = BX[i - 1] + dx * SEG; BZ[i] = BZ[i - 1] + dz * SEG; }
  }
  function restY(i, x, z) {
    const gy = ground(x, z), r = RT[i];
    if (uAt(x, z) < 1.04 && W - gy > 0.02) return Math.max(gy + r * 0.9, lerp(W - r * 0.3, W - 1.08, P.sub));
    return gy + r * 0.88;
  }
  function poseTargets() {
    const st = S.state, t = S.t, Tg = PT;
    for (const k in Tg) Tg[k] = 0;
    Tg.sub = 0;
    const inW = inWater(S.x, S.z);
    if (!S.alive) { Tg.dead = 1; Tg.gape = 0.32; Tg.sub = 0; return; }
    if (st === 'lurk' || st === 'under' || st === 'diveIn' && t > T.dive.dive * 0.4) Tg.sub = 1;
    else if (st === 'emerge') Tg.sub = 1 - ss(0.4, 1.6, t);
    if (st === 'bask' || st === 'toBask') { Tg.neckW = 1; Tg.raise = 0.18 + 0.06 * Math.sin(S.clock * 0.5); Tg.coil = 0.08; }
    else if (st === 'watch') { Tg.neckW = 1; Tg.raise = 0.55; Tg.coil = 0.18; Tg.look = 1; }
    else if (st === 'emerge') { Tg.neckW = 1; Tg.raise = 0.6 * ss(0.8, 1.8, t); Tg.coil = 0.2; }
    else if (st === 'threat' || st === 'rageRoar') { Tg.neckW = 1; Tg.raise = 1.15; Tg.coil = 0.55; Tg.gape = 0.5 + 0.08 * Math.sin(t * 14); Tg.look = 1; }
    else if (st === 'stalk') { Tg.neckW = 1; Tg.raise = inW ? 0.42 : 0.36; Tg.coil = 0.2; Tg.look = 1; }
    else if (st === 'strikeTell') { const k = ss(0, 0.45, t); Tg.neckW = 1; Tg.raise = 0.85 * k; Tg.coil = 1 * k; Tg.gape = 0.18 + 0.32 * ss(0.3, T.strike.tell * tellK(), t); Tg.look = 1; }
    else if (st === 'strike') { Tg.neckW = 1; Tg.raise = 0.04; Tg.coil = 0; Tg.gape = t < T.strike.dur * 0.75 ? 0.62 : 0.05; }
    else if (st === 'strikeRec' || st === 'grabMiss' || st === 'burstRec') { Tg.neckW = 1; Tg.raise = 0.02 + 0.05 * ss(0.6, 1, t / Math.max(0.1, S.rec)); Tg.coil = 0.05; Tg.gape = 0.12; }
    else if (st === 'grabTell') { Tg.neckW = 1; Tg.raise = 0.5; Tg.coil = 0.6; Tg.gape = 0.55; Tg.look = 1; }
    else if (st === 'grab') { Tg.neckW = 1; Tg.raise = 0.25; Tg.coil = 0; Tg.gape = 0.6; }
    else if (st === 'constrict') { Tg.coilW = 1; Tg.gape = 0.25 + 0.2 * Math.sin(t * 6); }
    else if (st === 'escape' || st === 'flinch') { const k = 1 - ss(0, 1, t / Math.max(0.2, st === 'flinch' ? T.flinch : T.grab.escape)); Tg.neckW = 1; Tg.raise = 0.7 * k + 0.2; Tg.coil = 0.35 * Math.sin(t * 9) * k; Tg.gape = 0.3 * k; }
    else if (st === 'sweepTell') { const k = ss(0, 0.4, t); Tg.neckW = 1; Tg.raise = 0.5; Tg.coil = 0.3; Tg.look = 1; Tg.tailW = 1; Tg.tailA = -S.sweepDir * T.sweep.wind * k; Tg.tailLift = 0.75 * k; Tg.rattle = k; }
    else if (st === 'sweep') { const u = ss(0, T.sweep.dur, t); Tg.neckW = 1; Tg.raise = 0.35; Tg.coil = 0.25; Tg.tailW = 1; Tg.tailA = S.sweepDir * lerp(-T.sweep.wind, T.sweep.arc - T.sweep.wind, u); Tg.tailLift = 0.25 * (1 - u); }
    else if (st === 'sweepRec') { Tg.neckW = 1; Tg.raise = 0.3; Tg.coil = 0.15; Tg.tailW = 1 - ss(0.3, 1, t / Math.max(0.1, S.rec)); Tg.tailA = S.sweepDir * (T.sweep.arc - T.sweep.wind); }
    else if (st === 'diveIn') { Tg.neckW = 1; Tg.raise = 0.1; }
    else if (st === 'burstTell') { Tg.sub = 1; }
    else if (st === 'burst') { Tg.burstW = 1; Tg.gape = t < 0.42 ? 0.7 : 0.15; }
  }
  function neckFrom(coil, raise) {
    neckCurve221(N0, coil, raise, NC);
    QX[N0] = BX[N0]; QZ[N0] = BZ[N0]; QY[N0] = BY[N0];
    let f = S.facing;
    if (P.look > 0.01 && S.engaged) f = wrap(S.facing + clamp(wrap(Math.atan2(S.hx - BX[N0], S.hz - BZ[N0]) - S.facing), -0.9, 0.9) * P.look * 0.6);
    for (let i = N0 - 1; i >= 0; i--) {
      const yaw = f + NC[i * 2], pit = NC[i * 2 + 1], cp = Math.cos(pit);
      QX[i] = QX[i + 1] + Math.sin(yaw) * cp * SEG; QZ[i] = QZ[i + 1] + Math.cos(yaw) * cp * SEG; QY[i] = QY[i + 1] + Math.sin(pit) * SEG;
    }
  }
  function pose(dt) {
    poseTargets();
    const rate = S.state === 'strike' || S.state === 'grab' || S.state === 'sweep' || S.state === 'burst' ? 16 : S.alive ? 6 : 3;
    const e = 1 - Math.exp(-rate * Math.max(0, dt));
    for (const k in P) { const nv = P[k] + (PT[k] - P[k]) * e; P[k] = Number.isFinite(nv) ? nv : PT[k]; }
    if (S.state === 'strike') { P.coil = PT.coil + (P.coil - PT.coil) * Math.exp(-30 * dt); P.raise = PT.raise + (P.raise - PT.raise) * Math.exp(-24 * dt); }
    sampleTrail();
    for (let i = 0; i < B; i++) BY[i] = restY(i, BX[i], BZ[i]);
    if (P.neckW > 0.002) {
      neckFrom(P.coil, P.raise);
      for (let i = 0; i <= N0; i++) {
        const w = P.neckW * (i === N0 ? 0 : 1);
        BX[i] = lerp(BX[i], QX[i], w); BZ[i] = lerp(BZ[i], QZ[i], w);
        BY[i] = Math.max(lerp(BY[i], QY[i], w), ground(BX[i], BZ[i]) + RT[i] * 0.85);
      }
    }
    if (P.burstW > 0.002) {
      const u = clamp(S.state === 'burst' ? S.t / 0.48 : 1, 0, 1);
      const up = Math.sin(Math.min(1, u * 1.25) * Math.PI) * 3.0;
      const hx = lerp(burstC.x, S.tx, ss(0.25, 1, u)), hz = lerp(burstC.z, S.tz, ss(0.25, 1, u)), hy = lerp(W, ground(S.tx, S.tz) + 0.3, ss(0.3, 1, u)) + up;
      const lx = BX[N0], lz = BZ[N0], ly = BY[N0];
      const cx = burstC.x, cz = burstC.z, cy = W + 2.6;
      for (let i = 0; i < N0; i++) {
        const v = 1 - i / N0, a = (1 - v) * (1 - v), b = 2 * v * (1 - v), c = v * v;
        BX[i] = lerp(BX[i], a * lx + b * cx + c * hx, P.burstW); BZ[i] = lerp(BZ[i], a * lz + b * cz + c * hz, P.burstW);
        BY[i] = Math.max(lerp(BY[i], a * ly + b * cy + c * hy, P.burstW), ground(BX[i], BZ[i]) + RT[i] * 0.8);
      }
    }
    if (P.coilW > 0.002) {
      const C = T.grab.coil, hx = hunter.pos.x, hz = hunter.pos.z, hy = hunter.pos.y;
      for (let i = 0; i <= C + 5; i++) {
        let w = P.coilW;
        if (i > C) w *= 1 - (i - C) / 6;
        const k = clamp((C - i) / C, 0, 1), a = S.lx0 + k * T.grab.turns * TAU * S.sweepDir;
        const rr = 0.46 + RT[Math.min(B - 1, i)] * 0.95 + (i > C ? (i - C) * 0.4 : 0);
        const x = hx + Math.sin(a) * rr, z = hz + Math.cos(a) * rr, y = hy + 0.3 + k * 1.25 + (i === 0 ? 0.15 : 0);
        BX[i] = lerp(BX[i], x, w); BZ[i] = lerp(BZ[i], z, w); BY[i] = lerp(BY[i], y, w);
      }
    }
    if (P.tailW > 0.002) {
      const px = BX[PIV], pz = BZ[PIV], ca = Math.cos(P.tailA * P.tailW), sa = Math.sin(P.tailA * P.tailW);
      for (let i = PIV + 1; i < B; i++) {
        const k = (i - PIV) / (B - 1 - PIV), rx = BX[i] - px, rz = BZ[i] - pz;
        let x = px + rx * ca + rz * sa, z = pz - rx * sa + rz * ca;
        if (P.rattle > 0.01 && k > 0.7) { const q = (k - 0.7) / 0.3 * 0.12 * P.rattle * Math.sin(S.clock * 70 + i); x += Math.cos(S.facing) * q; z -= Math.sin(S.facing) * q; }
        BX[i] = x; BZ[i] = z;
        BY[i] = Math.max(restY(i, x, z), BY[i]) + P.tailLift * Math.sin(k * Math.PI * 0.5) * 1.1 * k;
      }
    }
    for (let i = 0; i < B; i++) {
      const a = Math.max(0, i - 1), b = Math.min(B - 1, i + 1);
      bv.t.set(BX[a] - BX[b], BY[a] - BY[b], BZ[a] - BZ[b]);
      if (bv.t.lengthSq() < 1e-8) bv.t.set(fwdX(), 0, fwdZ());
      bv.t.normalize();
      bv.u.set(0, 1, 0);
      if (Math.abs(bv.t.y) > 0.97) bv.u.set(-fwdX(), 0, -fwdZ());
      bv.r.crossVectors(bv.u, bv.t).normalize();
      bv.u.crossVectors(bv.t, bv.r);
      bv.m.makeBasis(bv.r, bv.u, bv.t);
      bv.q.setFromRotationMatrix(bv.m);
      if (P.dead > 0.01) { bv.qr.setFromAxisAngle(bv.z, P.dead * (1.2 + 0.9 * Math.sin(i * 0.37 + 1.3)) * (i > 2 ? 1 : 0.4)); bv.q.multiply(bv.qr); }
      const bn = bones[i];
      if (!Number.isFinite(BX[i] + BY[i] + BZ[i]) || !Number.isFinite(bv.q.x + bv.q.w)) continue;
      bn.position.set(BX[i], BY[i] - (P.dead > 0 ? RT[i] * 0.12 * P.dead : 0), BZ[i]);
      bn.quaternion.copy(bv.q);
      const g = bulgeAt221(i / (B - 1), S.bulge);
      bn.scale.set(g, g, 1);
    }
    const pitch = Math.asin(clamp(bv.t.set(BX[0] - BX[1], BY[0] - BY[1], BZ[0] - BZ[1]).normalize().y, -1, 1));
    head.rotation.x = fin(pitch * (S.state === 'strike' || S.state === 'burst' ? 0.3 : 0.65));
    if (jaw) jaw.rotation.x = jawRest + clamp(P.gape, 0, 0.75);
    const tv = P.gape > 0.07;
    for (const o of teeth) o.visible = tv;
    for (const m of hides) flashSet235(m, S.flash, 0.04, 0.038, 0.034);
  }
  function headPoint(out) {
    const hx = BX[0], hy = BY[0], hz = BZ[0];
    bv.t.set(BX[0] - BX[1], BY[0] - BY[1], BZ[0] - BZ[1]);
    const l = bv.t.length() || 1;
    const k = HEAD_LEN * 0.62 / l;
    out.set(hx + bv.t.x * k, hy + bv.t.y * k * 0.5 + 0.04, hz + bv.t.z * k);
    if (!Number.isFinite(out.x + out.y + out.z)) out.set(S.x, ground(S.x, S.z) + 0.4, S.z);
    return out;
  }
  function update(dt, h) {
    ev.length = 0;
    if (!(dt >= 0) || dt > 0.25) dt = Math.min(0.25, Math.max(0, fin(dt)));
    S.clock += dt;
    if (!root.visible) return ev;
    sense(h);
    S.t += dt;
    S.flash = Math.max(0, S.flash - dt * 5); S.jolt = Math.max(0, S.jolt - dt * 4);
    S.sinceStag += dt;
    for (const k in S.cd) S.cd[k] -= dt;
    const hDead = h.state === 'dead';
    const ox = S.x, oz = S.z;
    if (!S.alive) {
      S.deadT += dt;
      if (!S.dropped && S.deadT > T.death.drops) { S.dropped = true; headPoint(tmp2); emit('drops', { x: tmp2.x, z: tmp2.z, head: S.head }); }
      pose(dt);
      return ev;
    }
    if (S.engaged && hDead && BOSS223.on) {
      S.engaged = false; S.away = 0; S.caught = false; S.locked = false; ring.visible = false; set('retreat');
      emit('giveup', { dead: true });
    }
    if (S.engaged) {
      if (S.hc > T.giveUp.r || hDead) S.away += dt; else S.away = 0;
      if (S.away > (hDead ? 3 : T.giveUp.t) && !S.caught) {
        S.engaged = false; S.away = 0; ring.visible = false; set('retreat');
        emit('giveup');
      }
      if (!S.rage && S.hp < S.maxHp * T.rageAt && CALM.has(S.state)) enrage();
    }
    const dusk = !!(d.dusk && d.dusk());
    switch (S.state) {
      case 'lurk': {
        S.lurkA += S.lurkDir * T.speed.lurk * dt / Math.max(2, S.lurkR);
        const tx = L.x + Math.cos(S.lurkA) * S.lurkR, tz = L.z + Math.sin(S.lurkA) * S.lurkR;
        steer(tx, tz, T.speed.lurk, dt, 0.1, T.speed.turn, 0.75);
        if (!hDead && !S.hold && Math.hypot(S.hx - lairP.x, S.hz - lairP.z) < T.wakeR) { set('emerge'); S.tx = lairP.x; S.tz = lairP.z; emit('surface'); }
        else if (dusk && S.t > 2) set('toBask');
        break;
      }
      case 'toBask': {
        steer(baskP.x, baskP.z, T.speed.swim * 0.6, dt, 0.4, T.speed.turn, T.uMax);
        if (S.t > 0.5 && S.t - dt <= 0.5) { emit('surface'); }
        if (Math.hypot(S.x - baskP.x, S.z - baskP.z) < 0.8) set('bask');
        if (!hDead && !S.hold && S.dist < T.engageR) engage('near');
        break;
      }
      case 'bask': case 'watch': {
        S.v = 0;
        if (S.state === 'watch') turnTo(S.hx, S.hz, dt, 0.5);
        const nr = S.dist < T.noticeR && !hDead;
        if (nr && S.state === 'bask') { set('watch'); if (!S.noticed) { S.noticed = true; emit('notice'); sfxAt().serpentHiss221?.(0.5, 1.2); } }
        else if (!nr && S.state === 'watch' && S.t > 3) set('bask');
        if (!hDead && !S.hold && S.dist < T.engageR) engage('near');
        if (!dusk && S.state === 'bask' && S.t > 6) { set('retreat'); }
        break;
      }
      case 'emerge': {
        const m = steer(S.tx, S.tz, T.speed.swim, dt, 0.6, T.speed.turn, T.uMax);
        if (S.t > 0.9 && S.t - dt <= 0.9) { sfxAt().serpentSplash221?.(1.1); burst('spray', S.x, W + 0.1, S.z, 14, { speed: 3.2, up: 3.5, spread: 1.2 }); emit('splash', { x: S.x, z: S.z }); }
        if (S.hold || hDead) { set('retreat'); break; }
        if (S.t > 1.9 || (m < 0.002 && S.t > 1.0)) engage('surface');
        break;
      }
      case 'retreat': {
        const p = shoreAt(angAt(S.x, S.z), 0.45, tmp);
        steer(p.x, p.z, T.speed.swim, dt, 0.5, T.speed.turn, T.uMax);
        if (uAt(S.x, S.z) < 0.6 || S.t > 8) { set('lurk'); S.lurkA = angAt(S.x, S.z); S.lurkR = Math.hypot(S.x - L.x, S.z - L.z); S.noticed = false; }
        break;
      }
      case 'threat': case 'rageRoar': {
        turnTo(S.hx, S.hz, dt, 1.6);
        if (S.t > 0.55 && S.t - dt <= 0.55) { emit('roar'); sfxAt().serpentHiss221?.(1.4, 1.1); }
        if (S.t > (S.state === 'threat' ? T.threat.dur : 1.4)) { set('stalk'); S.think = 0.6; }
        break;
      }
      case 'stalk': {
        if (hDead) { S.v = 0; break; }
        const a = Math.atan2(S.x - S.hx, S.z - S.hz) + 0.25 * Math.sin(S.clock * 0.6);
        const tx = S.hx + Math.sin(a) * T.near, tz = S.hz + Math.cos(a) * T.near;
        const sp = (inWater(S.x, S.z) ? T.speed.swim : T.speed.slither) * (S.rage ? T.rage.speed : 1) * (S.hd > 11 ? 1.4 : 1);
        steer(tx, tz, sp, dt, 0.8);
        if (S.v < 0.4) turnTo(S.hx, S.hz, dt, 1.4);
        S.think -= dt;
        if (S.think <= 0) choose();
        break;
      }
      case 'strikeTell': {
        S.v = 0;
        turnTo(S.hx, S.hz, dt, 2.2);
        if (S.t >= T.strike.tell * tellK()) {
          set('strike'); S.lx0 = S.x; S.lz0 = S.z; S.whiff = true;
          sfxAt().serpentWhoosh221?.(1.2);
        }
        break;
      }
      case 'strike': {
        const Sk = T.strike, k = ss(0, Sk.dur, S.t) - ss(0, Sk.dur, S.t - dt);
        const lunge = clamp(S.hd - 2.2, 0.6, Sk.lunge);
        move(fwdX() * lunge * k, fwdZ() * lunge * k, T.uMax);
        if (!S.hit && S.t > Sk.dur * 0.35) {
          headPoint(tmp2);
          if (Math.hypot(h.pos.x - tmp2.x, h.pos.z - tmp2.z) < Sk.hitR && Math.abs(h.pos.y + 0.9 - tmp2.y) < 1.8) {
            S.hit = true;
            if (hurtHunter(h, Sk.dmg, true, 'strike', S.x, S.z)) S.whiff = false;
            sfxAt().serpentSnap221?.(1.3);
          }
        }
        if (S.t >= Sk.dur + 0.06) {
          headPoint(tmp2);
          burst('dust', tmp2.x, ground(tmp2.x, tmp2.z) + 0.15, tmp2.z, 8, { speed: 2.5, up: 1, spread: 0.8 });
          if (!S.hit) sfxAt().serpentSnap221?.(0.9);
          S.cd.strike = rnd(Sk.cd);
          if (S.whiff && !hDead && S.hd < T.grab.whiffR && Math.abs(S.ang) < 1.1 && h.state !== 'down') { set('grabTell'); sfxAt().serpentSnap221?.(1.0); emit('tell', { kind: 'grab' }); }
          else { S.rec = Sk.rec * recK(); set('strikeRec'); }
        }
        break;
      }
      case 'strikeRec': case 'grabMiss': case 'burstRec': case 'sweepRec': {
        S.v = 0;
        if (S.t > S.rec * 0.7) turnTo(S.hx, S.hz, dt, 0.9);
        if (S.t > S.rec) { set('stalk'); S.think = rnd(T.think) * recK() * 0.5; }
        break;
      }
      case 'grabTell': {
        turnTo(S.hx, S.hz, dt, 4);
        if (S.t >= (S.rage ? T.grab.rageTell : T.grab.tell)) { set('grab'); sfxAt().serpentWhoosh221?.(0.8); }
        break;
      }
      case 'grab': {
        const G2 = T.grab, k = ss(0, G2.lunge, S.t) - ss(0, G2.lunge, S.t - dt);
        move(fwdX() * 1.4 * k, fwdZ() * 1.4 * k, T.uMax);
        headPoint(tmp2);
        if (!S.caught && Math.hypot(h.pos.x - tmp2.x, h.pos.z - tmp2.z) < G2.reach + 0.4 && !hDead && h.state !== 'down' && !(h.invuln > 0) && !(h.state === 'dodge' && h.t > 0.03 && h.t < 0.36 + FX229.dodge + EASE345.dodge))   {
          S.caught = true; S.bit = 0; set('constrict'); S.holdX = h.pos.x; S.holdZ = h.pos.z;
          S.lx0 = Math.atan2(S.x - h.pos.x, S.z - h.pos.z); S.sweepDir = Math.random() < 0.5 ? 1 : -1;
          emit('caught');
          sfxAt().serpentCrush221?.(1.2);
          break;
        }
        if (S.t >= G2.lunge) { S.rec = G2.miss * recK(); set('grabMiss'); sfxAt().serpentSnap221?.(0.8); burst('dust', tmp2.x, ground(tmp2.x, tmp2.z) + 0.1, tmp2.z, 6, { speed: 2, up: 0.8, spread: 0.6 }); }
        break;
      }
      case 'constrict': {
        const G2 = T.grab;
        S.v = 0;
        if ((h.state === 'dodge' || (h.state === 'swim' && h.sw238 && h.sw238.surgeT > 0)) && S.t > 0.12) {
          S.caught = false; S.rec = G2.escape; set('escape');
          emit('escape');
          sfxAt().serpentHiss221?.(0.9, 0.5);
          break;
        }
        if (S.bit < G2.bites.length && S.t >= G2.bites[S.bit]) {
          S.bit++;
          sfxAt().serpentCrush221?.(1.0);
          if (!hDead) { const n = loss345(G2.bite, h.hp);   h.hp -= n; emit('squeeze', { dmg: n }); }
        }
        if (S.t >= G2.crush) {
          S.caught = false;
          hurtHunter(h, G2.crushDmg, true, 'crush', S.x, S.z);
          sfxAt().serpentWhoosh221?.(1.0);
          S.rec = 0.9; set('strikeRec');
        }
        break;
      }
      case 'escape': case 'flinch': {
        S.v = 0;
        if (S.t > (S.state === 'flinch' ? T.flinch : S.rec)) { set('stalk'); S.think = 0.4; }
        break;
      }
      case 'sweepTell': {
        S.v = 0;
        turnTo(S.hx, S.hz, dt, 0.8);
        if (S.t >= T.sweep.tell * tellK()) { set('sweep'); S.lx0 = 0; sfxAt(BX[B - 1], BZ[B - 1]).serpentWhoosh221?.(1.3); }
        break;
      }
      case 'sweep': {
        const Sw = T.sweep;
        const u0 = ss(0, Sw.dur, S.t - dt), u1 = ss(0, Sw.dur, S.t);
        if (!S.hit && u1 > 0.02) {
          const px = BX[PIV], pz = BZ[PIV];
          const rest = S.restA;
          const ah = Math.atan2(h.pos.x - px, h.pos.z - pz), hdp = Math.hypot(h.pos.x - px, h.pos.z - pz);
          const A0 = S.sweepDir * lerp(-Sw.wind, Sw.arc - Sw.wind, u0), A1 = S.sweepDir * lerp(-Sw.wind, Sw.arc - Sw.wind, u1);
          const e0 = wrap(rest + A0 - ah), e1 = wrap(rest + A1 - ah);
          const reach = (B - 1 - PIV) * SEG + 0.6;
          if (hdp > Sw.r0 && hdp < reach && (Math.sign(e0) !== Math.sign(e1) || Math.abs(e1) < 0.12) && Math.abs(e0 - e1) < Math.PI) {
            S.hit = true;
            hurtHunter(h, Sw.dmg, true, 'sweep', px, pz);
          }
        }
        if (Math.random() < dt * 20) { const i = B - 1 - Math.floor(Math.random() * 8); burst('dust', BX[i], ground(BX[i], BZ[i]) + 0.1, BZ[i], 2, { speed: 2.4, up: 0.8, spread: 0.5 }); }
        if (S.t >= Sw.dur + 0.1) { S.cd.sweep = rnd(Sw.cd); S.rec = Sw.rec * recK(); set('sweepRec'); }
        break;
      }
      case 'diveIn': {
        steer(S.tx, S.tz, T.speed.swim, dt, 0.5, 2.4, T.uMax);
        if (S.t > T.dive.dive * 0.4 && S.t - dt <= T.dive.dive * 0.4) { sfxAt().serpentSplash221?.(1.2); burst('spray', S.x, W + 0.1, S.z, 16, { speed: 3, up: 3, spread: 1.1 }); emit('splash', { x: S.x, z: S.z }); }
        if (S.t >= T.dive.dive) {
          set('under');
          emit('tell', { kind: 'under' });
        }
        break;
      }
      case 'under': {
        const a = angAt(S.hx, S.hz), p = shoreAt(a, 0.93, tmp);
        S.tx = p.x; S.tz = p.z;
        const m = steer(p.x, p.z, T.speed.under * (S.rage ? T.rage.speed : 1), dt, 0.4, 3.2, 1.0);
        if (Math.hypot(S.x - p.x, S.z - p.z) < 0.9 || S.t > T.dive.maxT || (m < 0.001 && S.t > 0.6)) {
          set('burstTell'); S.locked = false;
          burstC.x = S.x; burstC.z = S.z;
          sfxAt().serpentBoil221?.(1.2, T.dive.tell * tellK());
          emit('tell', { kind: 'burst' });
        }
        break;
      }
      case 'burstTell': {
        const D = T.dive, tl = D.tell * tellK();
        if (!S.locked) {
          const dx = S.hx - burstC.x, dz = S.hz - burstC.z, dl = Math.hypot(dx, dz) || 1, r = Math.min(dl, D.reach);
          S.tx = burstC.x + dx / dl * r; S.tz = burstC.z + dz / dl * r;
          if (S.t > tl - D.lock) S.locked = true;
        }
        S.facing = Math.atan2(S.tx - S.x, S.tz - S.z);
        ring.visible = true; ringMat.opacity = 0.18 + 0.45 * ss(0, tl, S.t);
        const ry = inWater(S.tx, S.tz) ? W + 0.03 : ground(S.tx, S.tz) + 0.06;
        ring.position.set(S.tx, ry, S.tz); ring.scale.set(D.r * 2.1, 1, D.r * 2.1);
        if (Math.random() < dt * 22) burst(inWater(S.tx, S.tz) ? 'spray' : 'dust', S.tx + (Math.random() - 0.5) * 1.6, ry + 0.05, S.tz + (Math.random() - 0.5) * 1.6, 2, { speed: 1.4, up: 1.6, spread: 0.4 });
        if (S.t >= tl) {
          set('burst'); ring.visible = false;
          sfxAt(S.tx, S.tz).serpentSplash221?.(1.5);
          burst('spray', burstC.x, W + 0.1, burstC.z, 22, { speed: 4, up: 5, spread: 1.3 });
          emit('splash', { x: burstC.x, z: burstC.z });
        }
        break;
      }
      case 'burst': {
        const D = T.dive;
        if (!S.hit && S.t >= 0.44) {
          S.hit = true;
          emit('slam', { x: S.tx, z: S.tz });
          sfxAt(S.tx, S.tz).apexLand220?.(1.2);
          burst('dust', S.tx, ground(S.tx, S.tz) + 0.15, S.tz, 14, { speed: 4, up: 1.3, spread: 1.0 });
          if (Math.hypot(h.pos.x - S.tx, h.pos.z - S.tz) < D.r) hurtHunter(h, D.dmg, true, 'burst', burstC.x, burstC.z);
        }
        if (S.t >= 0.62) {
          const back = Math.max(0, Math.hypot(S.tx - burstC.x, S.tz - burstC.z) - HEAD_LEN * 0.6);
          const fx = S.tx - burstC.x, fz = S.tz - burstC.z, fl = Math.hypot(fx, fz) || 1;
          const nx = burstC.x + fx / fl * back, nz = burstC.z + fz / fl * back;
          trailLine(S.x, S.z, nx, nz);
          S.x = nx; S.z = nz; S.facing = Math.atan2(fx, fz);
          P.burstW = 0; P.neckW = 1; P.coil = 0; P.raise = 0.02;
          S.cd.dive = rnd(D.cd); S.rec = D.rec * recK(); set('burstRec');
        }
        break;
      }
    }
    if (S.engaged && !WET.has(S.state)) keepIn(T.uMax);
    if (Math.hypot(S.x - trX[trHead], S.z - trZ[trHead]) >= TS) {
      const dl = Math.hypot(S.x - trX[trHead], S.z - trZ[trHead]);
      if (dl > TS * 6) trailLine(trX[trHead], trZ[trHead], S.x, S.z); else trailPush(S.x, S.z);
    }
    const mv = Math.hypot(S.x - ox, S.z - oz) / Math.max(1e-3, dt);
    S.slitherT -= dt;
    if (mv > 0.6 && S.slitherT <= 0 && S.dist < 40) {
      S.slitherT = 0.5;
      const iw = inWater(S.x, S.z);
      if (!iw) { sfxAt().critThump218?.(0.25, true); const i = 4 + Math.floor(Math.random() * 10); burst('dust', BX[i], ground(BX[i], BZ[i]) + 0.08, BZ[i], 2, { speed: 0.8, up: 0.3, spread: 0.5 }); }
      else if (P.sub < 0.5) burst('foam', S.x, W + 0.05, S.z, 3, { speed: 1, up: 0.6, spread: 0.6 });
    }
    if (S.state === 'lurk') {
      S.bubbleT -= dt;
      if (S.bubbleT <= 0) { S.bubbleT = rnd([2.5, 5]); if (S.dist < 45) { burst('foam', S.x, W + 0.04, S.z, 5, { speed: 0.5, up: 0.9, spread: 0.35 }); if (S.dist < 22) sfxAt().serpentBoil221?.(0.25, 0.4); } }
    }
    pose(dt);
    wakeUpdate(mv, dt);
    return ev;
  }
  function wakeUpdate(mv, dt) {
    const iw = inWater(S.x, S.z) && S.alive;
    const strong = S.state === 'under';
    const want = iw && mv > 0.5 ? (strong ? 0.85 : P.sub > 0.5 ? 0.35 : 0.55) * ss(0.5, 3, mv) : 0;
    const o = wakeMat.opacity + (want - wakeMat.opacity) * Math.min(1, dt * 4);
    wakeMat.opacity = Number.isFinite(o) ? o : 0;
    wake.visible = wakeMat.opacity > 0.01;
    if (!wake.visible) return;
    const len = 3 + Math.min(6, mv * 1.2), wd = 2.2 + Math.min(2, mv * 0.4);
    const hx = S.x + fwdX() * (P.sub > 0.5 ? 0.6 : HEAD_LEN * 0.7), hz = S.z + fwdZ() * (P.sub > 0.5 ? 0.6 : HEAD_LEN * 0.7);
    wake.position.set(hx - fwdX() * len * 0.5, W + 0.035, hz - fwdZ() * len * 0.5);
    wake.rotation.set(0, S.facing, 0);
    wake.scale.set(wd, 1, len);
    if (strong && Math.random() < dt * 18) burst('spray', hx, W + 0.05, hz, 2, { speed: 1.8, up: 1.8, spread: 0.4 });
  }
  function reset(full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.lurkA = T.lair + 0.6; S.lurkR = 5; S.lurkDir = 1;
    S.x = L.x + Math.cos(S.lurkA) * S.lurkR; S.z = L.z + Math.sin(S.lurkA) * S.lurkR;
    S.facing = Math.atan2(-Math.sin(S.lurkA), Math.cos(S.lurkA));
    trailArc(L.x, L.z, S.lurkR, S.lurkA, 1);
    S.hp = kept ? S.keep : S.maxHp;
    if (!kept) S.rage = false;
    S.alive = true; S.engaged = false; S.away = 0; S.stagger = 0; S.deadT = 0; S.dropped = false; S.flash = 0; S.jolt = 0; S.head = false;
    S.noticed = false; S.caught = false; S.v = 0;
    ring.visible = false;
    root.visible = true;
    P.dead = 0; P.sub = 1; P.neckW = 0;
    set('lurk');
  }
  const TELLS = new Set(['strikeTell', 'grabTell', 'sweepTell', 'diveIn', 'under', 'burstTell', 'threat']);
  const SPH = [{ i: 0, head: true, part: 'head', r: 0.44, c: new THREE.Vector3() }];
  for (let i = 1; i < B - 1; i += i < 6 ? 1 : 2) SPH.push({ i, head: false, part: i < 6 ? 'neck' : i > 0.7 * (B - 1) ? 'tail' : 'body', r: RT[i] * 1.15 + 0.08, c: new THREE.Vector3() });
  const snake = {
    T, root, state: S, events: ev, spheres: SPH,
    get name() { return T.name; },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; },
    get fighting() { return S.alive && S.engaged; },
    get rage() { return S.rage; },
    get telling() { return S.alive && S.engaged && TELLS.has(S.state) ? S.state : ''; },
    get opening() { return S.alive && S.engaged && OPEN.has(S.state); },
    update, reset,
    hurtSpheres() {
      if (!S.alive) return [];
      for (const s of SPH) { if (s.head) headPoint(s.c); else s.c.set(BX[s.i], BY[s.i], BZ[s.i]); }
      return SPH;
    },
    headPoint,
    hitMul(s) { return s.head ? T.mul.head : T.mul[s.part] || 1; },
    takeHit(dmg, fromPos, part = {}, charge = 0) {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      const out = { dmg };
      if (!S.engaged) engage('struck');
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.max(S.jolt, Math.min(1, 0.35 + dmg / 140));
      if (S.hp <= 0) {
        S.alive = false; S.engaged = false; S.kills++; S.head = !!part.head; S.deadT = 0; S.caught = false; S.bulge = false;
        ring.visible = false;
        set('dead');
        sfxAt().serpentDie221?.(1);
        out.killed = true; return out;
      }
      S.stagger += dmg * (0.6 + 0.4 * fin(charge)) * (part.head ? 1.5 : 1);
      if (S.stagger >= T.staggerAt && S.sinceStag > 2 && /^(stalk|strikeTell|sweepTell|grabTell|threat)$|Rec$/.test(S.state)) {
        S.stagger = 0; S.sinceStag = 0; ring.visible = false;
        set('flinch'); sfxAt().serpentHiss221?.(1.0, 0.5);
        out.staggered = true;
      }
      return out;
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      headPoint(tmp2);
      return { state: S.state, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), z: f(S.z), facing: f(S.facing), head: [f(tmp2.x), f(tmp2.y), f(tmp2.z)], hd: f(S.hd), dist: f(S.dist), ang: f(S.ang), near: f(S.near), nearI: S.nearI, hc: f(S.hc),
        engaged: S.engaged, alive: S.alive, rage: S.rage, caught: S.caught, kills: S.kills, outing: S.outing, keep: Math.round(S.keep || 0), sub: f(P.sub), cd: { sweep: f(S.cd.sweep), dive: f(S.cd.dive), strike: f(S.cd.strike) }, inWater: inWater(S.x, S.z), tail: [f(BX[B - 1]), f(BZ[B - 1])] };
    },
    force(state) {
      if (!S.alive) return 'dead';
      if (state === 'engage') { engage('test'); return S.state; }
      if (state === 'bask') { S.engaged = false; set('toBask'); return S.state; }
      if (!S.engaged) { S.engaged = true; S.outing++; }
      if (state === 'strikeTell') startStrike();
      else if (state === 'sweepTell') startSweep();
      else if (state === 'dive') startDive();
      else if (state === 'rage') { S.hp = Math.min(S.hp, Math.floor(S.maxHp * T.rageAt) - 1); enrage(); }
      else set(state);
      return S.state;
    },
    place(x, z, facing = S.facing) {
      if (!Number.isFinite(x + z + facing)) return snake.info();
      S.x = x; S.z = z; S.facing = facing; trCount = 0;
      for (let k = Math.ceil((LEN + 3) / TS); k >= 1; k--) trailPush(x - Math.sin(facing) * k * TS, z - Math.cos(facing) * k * TS);
      trailPush(x, z);
      return snake.info();
    },
    poseNow() { return { ...P }; },
  };
  reset(true);
  pose(0.016); for (let i = 0; i < 4; i++) pose(0.5);
  const signs = { shed: null, swath: [], seen: { shed: false, swath: false }, line: '', lineT: 0, shedGiven: false, flattened: 0 };
  function buildSigns() {
    const Sg = T.signs;
    {
      const [a, u, yaw, sl] = Sg.shed;
      const c = shoreAt(a, u, { x: 0, z: 0 });
      const n = 48, na = 12, pos = [], uv = [], idx = [];
      const srcImg = skinMat.map && skinMat.map.image;
      const paleTex = srcImg ? canvasTex(512, 512, (g, w, h) => { g.filter = 'grayscale(0.85) brightness(1.75) contrast(0.75) sepia(0.25)'; g.drawImage(srcImg, 0, 0, w, h); }) : null;
      if (paleTex) { paleTex.wrapS = THREE.RepeatWrapping; paleTex.wrapT = THREE.MirroredRepeatWrapping; }
      let vAcc = 0;
      for (let j = 0; j <= n; j++) {
        const t = j / n, s = (t - 0.5) * sl;
        const lat = Math.sin(t * Math.PI * 1.6) * 0.9;
        const r = 0.24 * GK * (1 - 0.75 * ss(0.65, 1, t)) * (0.85 + 0.15 * Math.sin(j * 1.7));
        const ca = Math.cos(yaw), sa = Math.sin(yaw);
        const x = c.x + sa * s + ca * lat, z = c.z + ca * s - sa * lat;
        vAcc += sl / n / (SKIN_LEN * 0.25);
        for (let i = 0; i <= na; i++) {
          const an = i / na * TAU, wr = 1 + 0.12 * Math.sin(an * 3 + j * 0.9);
          const ox = Math.cos(an) * r * wr * 1.25, oy = (Math.sin(an) * 0.32 + 0.3) * r * wr;
          const px = x + ca * ox, pz = z - sa * ox;
          pos.push(px, ground(px, pz) + 0.02 + oy, pz);
          uv.push(i / na, vAcc);
        }
      }
      for (let j = 0; j < n; j++) for (let i = 0; i < na; i++) { const a0 = j * (na + 1) + i, b0 = a0 + 1, c0 = a0 + na + 1, e0 = c0 + 1; idx.push(a0, c0, b0, b0, c0, e0); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.MeshStandardMaterial({ map: paleTex, color: 0xf2ecdc, roughness: 0.75, metalness: 0, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: true });
      m.name = 'Serpent221 Shed';
      const mesh = new THREE.Mesh(g, m); mesh.name = 'Serpent221Shed'; mesh.castShadow = false; mesh.receiveShadow = true;
      d.scene.add(mesh);
      signs.shed = [c.x, c.z];
    }
    {
      const S2 = Sg.swath, a = T.lair, p0 = shoreAt(a, S2.u0, { x: 0, z: 0 }), p1 = shoreAt(a, S2.u1, { x: 0, z: 0 });
      const lx = p1.x - p0.x, lz = p1.z - p0.z, ll = Math.hypot(lx, lz) || 1, ux = lx / ll, uz = lz / ll;
      let reeds = null;
      d.scene.traverse((o) => { if (!reeds && o.isInstancedMesh && o.name === 'LakeReeds218') reeds = o; });
      if (reeds) {
        const M = new THREE.Matrix4(), pp = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), tilt = new THREE.Quaternion(), ax = new THREE.Vector3(uz, 0, -ux);
        for (let i = 0; i < reeds.count; i++) {
          reeds.getMatrixAt(i, M); M.decompose(pp, q, sc);
          const rx = pp.x - p0.x, rz = pp.z - p0.z, along = rx * ux + rz * uz, side = Math.abs(rx * uz - rz * ux);
          if (along < -1 || along > ll + 1 || side > S2.w + 0.6) continue;
          const k = 1 - ss(S2.w * 0.6, S2.w + 0.6, side);
          tilt.setFromAxisAngle(ax, -1.35 * k);
          q.premultiply(tilt);
          sc.y *= 1 - 0.25 * k;
          M.compose(pp, q, sc); reeds.setMatrixAt(i, M);
          signs.flattened++;
        }
        reeds.instanceMatrix.needsUpdate = true;
      }
      const n = 16, wd = S2.w * 1.1, pos = [], uv = [], idx = [];
      const q0 = shoreAt(a, 0.98, { x: 0, z: 0 }), gl = Math.hypot(p1.x - q0.x, p1.z - q0.z);
      for (let j = 0; j <= n; j++) {
        const t = j / n, cx = q0.x + ux * gl * t, cz = q0.z + uz * gl * t;
        for (const s of [-1, 1]) { const x = cx + uz * wd * s, z = cz - ux * wd * s; pos.push(x, ground(x, z) + 0.03, z); uv.push(s < 0 ? 0 : 1, t * gl / 1.5); }
      }
      for (let j = 0; j < n; j++) { const a0 = j * 2; idx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      g.setIndex(idx);
      const gt = grooveTex(); gt.wrapT = THREE.RepeatWrapping;
      const m = new THREE.MeshStandardMaterial({ map: gt, transparent: true, depthWrite: false, roughness: 0.4, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
      m.name = 'Serpent221 Groove';
      const mesh = new THREE.Mesh(g, m); mesh.name = 'Serpent221Groove'; mesh.receiveShadow = true;
      d.scene.add(mesh);
      for (let j = 0; j <= 4; j++) signs.swath.push([q0.x + ux * gl * j / 4, q0.z + uz * gl * j / 4]);
    }
    d.log(`serpent221 signs: the shed skin at ${signs.shed.map((v) => v.toFixed(1)).join(',')}, ${signs.flattened} reeds laid flat, the lair at ${lairP.x.toFixed(1)},${lairP.z.toFixed(1)}`);
  }
  try { buildSigns(); } catch (e) { console.warn('[serpent221] signs not built: ' + (e && e.message)); }
  const SIGN_LINES = {
    shed: ['巨大な抜け殻だ', '人の胴ほどの太さがある。湖に何か大きなものが棲んでいる'],
    swath: ['葦が一筋なぎ倒されている', '太いものが水から這い上がった跡だ。ここから上がってくる'],
  };
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  function checkSigns(dt) {
    signTick225(signs, dt);
    S.signT = (S.signT || 0) - dt;
    if (S.signT > 0) return;
    S.signT = 0.25;
    const H = hunter.pos, R2 = T.signs.seeR;
    for (const kind of ['shed', 'swath']) {
      if (signs.seen[kind]) continue;
      const list = kind === 'shed' ? (signs.shed ? [signs.shed] : []) : signs.swath;
      let p = null;
      for (const q of list) if (Math.hypot(q[0] - H.x, q[1] - H.z) < R2[kind]) { p = q; break; }
      if (!p) continue;
      signs.seen[kind] = true; tally.signs[kind] = st.clock;
      const [a, b] = SIGN_LINES[kind];
      d.addFloat(a, tmp.set(p[0], ground(p[0], p[1]) + 1.4, p[1]), '');
      signs.line = '大蛇の痕跡' + sm(a + '。' + b); signs.lineT = T.signs.lineT;
      d.log('serpent221 sign seen: ' + kind);
      if (kind === 'shed' && !signs.shedGiven && !((G.inv.orochiShed || 0) > 0) && !G.loot.some((l) => !l.picked && l.id === 'orochiShed')) {
        signs.shedGiven = true;
        const to = new THREE.Vector3(p[0] + 0.6, 0, p[1] + 0.4);
        d.resolveLootSpot(to); to.y = ground(to.x, to.z);
        d.makeLoot('orochiShed', new THREE.Vector3(p[0], ground(p[0], p[1]) + 0.5, p[1]), to, 0, false);
        d.log('serpent221 a strip of the shed skin to take');
      }
    }
  }
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, staggers: 0, escapes: 0, caught: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [], last: null, signs: {}, drained: 0 };
  const KILL_KEYS = ['fightT', 'hits', 'dmg', 'taken', 'hitsTaken', 'dodged', 'deaths', 'staggers', 'escapes', 'caught', 'drained'];
  const killBase = {};
  for (const n of KILL_KEYS) killBase[n] = 0;
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, beat: 0, beatAcc: 0, beatAt: -99, wasDead: false, died: false, campDone: true, visT: 0, hinted: new Set(),
    fell: false, homeKept: false, grace: graceState223() };
  const campZ = d.LAYOUT.gateZ - 3;
  const contact = new THREE.Vector3(), sweepV = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), camT = new THREE.Vector3();
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.3 };
  const lensOpt = { lateral: true, side: 1 }; let lensPushes = 0;
  const sepOpt = { maxStep: 0.2 };
  const BEAT = { letGo: 0.35, rate: 4.0, grace: 1.2, len: 2.2 };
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
    if (S.near > reach + 4 && S.hd > reach + 4) return false;
    let best = null, bs = 0;
    for (const s of snake.hurtSpheres()) {
      if (s.c.y < W - 0.35 && inWater(s.c.x, s.c.z)) continue;
      if (Math.abs(s.c.y - (Hh.pos.y + 0.8)) > 2.2) continue;
      const dx = s.c.x - Hh.pos.x, dz = s.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.45 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    const beast = d.beast;
    if (beast && beast.alive && beast.root.visible && beast.pos.distanceTo(Hh.pos) + 1 < Math.hypot(best.c.x - Hh.pos.x, best.c.z - Hh.pos.z) - 2) return false;
    const w = Hh.weaponId, lv = d.levelOf(w);
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head, level: lv }) * snake.hitMul(best) * (opt.dmgMul ?? 1)));
    const res = snake.takeHit(dmg, Hh.pos, best, charge);
    const dealt = Number.isFinite(res.dmg) ? res.dmg : dmg;
    if (!bladeContact(best)) {
      contact.copy(Hh.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const fwd = Hh.forward(tmp2);
    sweepV.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    const hard = !best.head && best.part !== 'neck';
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (res.staggered ? 0.06 : 0);
    if (hard) G.hitstop *= 0.85;
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) * (hard ? 0.8 : 1) + (res.staggered ? 0.3 : 0));
    cam.fovPunch = C.fov + C.fovCharge * charge + (res.staggered ? 1.6 : 0);
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweepV.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || !!res.staggered);
    const Pp = particles;
    Pp.burst('blood', contact, 3 + Math.round(charge * 7), { speed: 4 + charge * 2, up: 2, spread: 0.45, dir: tmp.copy(sweepV).setY(0.5) });
    Pp.burst('mist', contact, 2 + Math.round(charge * 2), { speed: 1, up: 0.4, spread: 0.4, size: 0.6 });
    if (hard) Pp.burst('grit', contact, 2 + Math.round(charge * 3), { speed: 3, up: 1.5, spread: 0.6 });
    if (hard && (charge > 0.3 || Math.random() < 0.3)) d.addFloat('鱗が硬い', tmp.copy(contact).setY(contact.y + 1.0), '');
    if (charge >= 0.5 || res.killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    Hh.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dealt), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head));
    if (res.staggered) { tally.staggers++; d.addFloat('怯んだ！', tmp.set(contact.x, contact.y + 2.2, contact.z), 'head'); }
    tally.hits++; tally.dmg += dealt;
    d.log(`serpent221 hit ${dealt} c=${charge.toFixed(2)} ${best.part}#${best.i} hp=${Math.round(S.hp)} ${S.state}${res.staggered ? ' STAGGER' : ''}`);
    fx233Hit('serpent', contact, sweepV, charge, (best.head ? 1 : 0) | (res.killed ? 2 : 0) | (res.staggered ? 4 : 0) | (hard ? 8 : 0));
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
    try { d.onKill?.('serpent', { rage: S.rage, head: S.head }); } catch (e) { console.warn('[serpent221] onKill', e); }
    d.log('serpent221 killed ' + JSON.stringify(tally.last));
  }
  function placeDrops(e) {
    const first = !G.owned.includes('uwabami') && !(G.inv.orochiFang > 0) && !G.loot.some((l) => l.id === 'orochiFang');
    const ids = rollSerpentDrops(first, { head: e.head });
    let bx = e.x, bz = e.z;
    if (uAt(bx, bz) < 1.12) { const a = angAt(hunter.pos.x, hunter.pos.z); const p = shoreAt(a, 1.18, tmp); bx = p.x; bz = p.z; }
    const base = Math.atan2(hunter.pos.x - bx, hunter.pos.z - bz), D = T.drop;
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2, r = D.r[0] + Math.random() * (D.r[1] - D.r[0]);
      const to = new THREE.Vector3(bx + Math.sin(a) * r, 0, bz + Math.cos(a) * r);
      if (uAt(to.x, to.z) < 1.1) { const p = shoreAt(angAt(to.x, to.z), 1.12, tmp); to.x = p.x; to.z = p.z; }
      d.resolveLootSpot(to);
      to.y = ground(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(e.x, ground(e.x, e.z) + 1.0, e.z), to, -i * 0.12, false);
    });
    d.saveGame('serpent221 drops');
    d.log('serpent221 drops ' + ids.join(','));
  }
  function tick(dt) {
    st.clock += dt;
    st.visT -= dt;
    if (st.visT <= 0) {
      st.visT = 0.5;
      const c = camera.position;
      root.visible = Math.hypot(c.x - S.x, c.z - S.z) < 170 || S.engaged;
    }
    if (st.beat > 0) {
      st.beat -= dt;
      if (st.clock - st.beatAt < BEAT.grace) st.beatAcc = cam.turnAcc || 0;
      const turned = (cam.turnAcc || 0) - (Number.isFinite(st.beatAcc) ? st.beatAcc : (cam.turnAcc || 0));
      if (turned > BEAT.letGo) st.beat = 0;
      else if (dt > 0 && !cam.lock) {
        headPoint(tmp2);
        const want = Math.atan2(hunter.pos.x - tmp2.x, hunter.pos.z - tmp2.z), e = wrap(want - cam.yaw - (cam.occSwing || 0)), r = BEAT.rate * dt;
        if (Number.isFinite(e)) cam.yaw += Math.max(-r, Math.min(r, e * Math.min(1, dt * 4)));
      }
    }
    const was = S.engaged && S.alive, wasDown = st.wasDead;
    S.hold = busy223('serpent') || graceHolds223(st.grace, dt, hunter.pos.x, hunter.pos.z) || firstHeld235();
    const evs = snake.update(dt, hunter);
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
        d.log(`serpent221 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'squeeze') {
        sfx.hurt(); cam.trauma = Math.min(1, cam.trauma + 0.35);
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        tally.taken += e.dmg; tally.hitsBy.squeeze = (tally.hitsBy.squeeze || 0) + 1;
      } else if (e.type === 'caught') {
        tally.caught++; cam.trauma = Math.min(1, cam.trauma + 0.45);
        d.addFloat('回避で振りほどけ！', tmp.copy(hunter.pos).setY(hunter.pos.y + 2.5), 'head');
        d.log('serpent221 the coils closed on the hunter');
      } else if (e.type === 'escape') {
        tally.escapes++;
        d.addFloat('振りほどいた！', tmp.copy(hunter.pos).setY(hunter.pos.y + 2.3), 'head');
        d.log('serpent221 the hunter tore free');
      } else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'notice') {
        if (!st.shown) { st.shown = true; d.banner(T.name, '湖の岸に、丸太より太い大蛇が身を横たえている', 2.8); }
        d.log('serpent221 notices the hunter');
      } else if (e.type === 'surface') { d.log('serpent221 surfaces'); }
      else if (e.type === 'engage') {
        d.banner(T.name, e.why === 'struck' ? '湖の主が怒って鎌首をもたげる' : '湖の主が水から鎌首をもたげる', 2.4);
        st.beat = BEAT.len; st.beatAt = st.clock; st.beatAcc = cam.turnAcc || 0;
        d.log('serpent221 engages (' + e.why + ')');
      } else if (e.type === 'rage') {
        d.banner(T.name, '怒り狂う。予兆が短くなった', 2.2);
        d.log('serpent221 enraged at hp ' + Math.round(S.hp));
      } else if (e.type === 'roar') { cam.trauma = Math.max(cam.trauma, 0.35); cam.fovPunch = Math.max(cam.fovPunch || 0, 2.0); }
      else if (e.type === 'splash') { if (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 14) cam.trauma = Math.min(1, cam.trauma + 0.2); }
      else if (e.type === 'slam') { cam.trauma = Math.min(1, cam.trauma + (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 9 ? 0.5 : 0.15)); d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.1, e.z), 1.8, 0x9a9488); }
      else if (e.type === 'giveup') { tally.giveUps++; if (e.dead) { st.fell = true; tally.deaths++; } d.addFloat(T.name + 'は湖の底へ戻った', tmp.set(S.x, W + 2, S.z), ''); d.log('serpent221 gives up' + (e.dead ? ' (the hunter fell)' : '') + ', hp kept ' + Math.round(S.hp)); S.keep = S.hp; }
      else if (e.type === 'drops') placeDrops(e);
    }
    if (hunter.state === 'dead' && !st.wasDead && S.engaged) tally.deaths++;
    st.wasDead = hunter.state === 'dead';
    if (S.caught && S.state === 'constrict' && hunter.state !== 'dead' && hunter.state !== 'dodge') {
      const py = hunter.state === 'swim' ? hunter.pos.y : heightAt(S.holdX, S.holdZ);
      if (Number.isFinite(S.holdX + S.holdZ + py)) { hunter.pos.set(S.holdX, py, S.holdZ); hunter.vel?.set(0, 0, 0); }
    } else if (S.caught && S.state !== 'constrict') S.caught = false;
    if (S.alive && !S.caught && hunter.state !== 'dead' && S.near < 4 && S.state !== 'burst') {
      for (let i = 0; i < B - 1; i++) {
        if (Math.abs(BX[i] - hunter.pos.x) > 3 || Math.abs(BZ[i] - hunter.pos.z) > 3) continue;
        if (BY[i] - RT[i] > hunter.pos.y + 1.2) continue;
        if (hunter.state === 'swim' && BY[i] + RT[i] < W - 0.5) continue;
        if (ROPE247.on && hunter.state === 'rope241' && BY[i] + RT[i] < hunter.pos.y - 0.1) continue;
        cap.ax = BX[i]; cap.az = BZ[i]; cap.bx = BX[i + 1]; cap.bz = BZ[i + 1]; cap.r = RT[i] * 0.85;
        if (capsuleClear(hunter.pos, 0.38, cap) < 0) {
          const ox = hunter.pos.x, oz = hunter.pos.z;
          sepOpt.maxStep = 6 * dt;
          capsulePush(hunter.pos, 0.38, cap, sepOpt);
          const ny = heightAt(hunter.pos.x, hunter.pos.z);
          if (!Number.isFinite(hunter.pos.x + hunter.pos.z + ny)) { hunter.pos.x = ox; hunter.pos.z = oz; } else if (!airHold239(hunter)) hunter.pos.y = Math.max(hunter.pos.y, ny);
        }
      }
    }
    checkSigns(dt);
    if (BOSS223.on && wasDown && hunter.state !== 'dead') {
      if (st.fell && S.alive) { S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); snake.reset(false); st.homeKept = true; d.log('serpent221 back in the lake after the fall, wounds kept: hp ' + Math.round(S.hp)); }
      st.fell = false;
      graceStart223(st.grace, hunter.pos.x, hunter.pos.z);
    }
    fight223('serpent', S.alive && S.engaged);
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        if (st.died && S.alive) { st.died = false; if (!st.homeKept) S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); st.homeKept = false; snake.reset(false); d.log('serpent221 back in the lake, wounds kept: hp ' + Math.round(S.hp)); }
        else { st.died = false; st.homeKept = false; snake.reset(true); d.log('serpent221 in the lake again for the next outing'); }
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.campDone = false;
  }
  function bossHud(dt) {
    const el = $('boss');
    if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const own = S.dist < T.bar && ((S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3));
    if (st.bar === 'serpent' && !own) { st.bar = ''; if (hudRelease223('serpent', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('serpent', el)) {
      if (st.bar !== 'serpent') { st.bar = 'serpent'; nameEl.textContent = T.name; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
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
  const TIP = '鎌首をS字に引いたら飛びかかり、尾を鳴らしたら薙ぎ払い、水に潜ったら泡立つ所から来る。攻めの後に頭を斬れ';
  const LINES = {
    strikeTell: '鎌首をS字に引いた！' + sm('飛びかかってくる。横へ転がるか、頭の正面から外れる'),
    grabTell: '頭がこちらへ向き直った！' + sm('巻きついてくる。すぐに転がる'),
    constrict: '巻きつかれた！' + sm('回避で振りほどけ'),
    sweepTell: '尾を持ち上げて鳴らしている！' + sm('尾の薙ぎ払いが来る。転がるか、尾の届かない頭の側へ'),
    diveIn: '水に潜った！' + sm('水面の波を見ておく。岸から離れれば届かない'),
    under: '水面を波が走る！' + sm('岸から離れるか、泡立つ所から外れる'),
    burstTell: '水面が泡立っている！' + sm('そこから飛び出してくる。輪の外へ'),
  };
  function objectiveFirst(lootLeft) {
    const Hp = hunter.pos;
    if (S.alive && S.engaged && S.dist < T.bar) {
      objF.target = null;
      const s = snake.telling || S.state;
      objF.text = LINES[s] || (snake.opening ? '隙だ！' + sm('頭を斬れ。' + (S.rage ? '怒っている間は隙が短い' : '頭が地面に伸びている間は動かない'))
        : (S.rage ? '怒り狂う大蛇を倒す' : '大蛇を倒す') + sm(TIP));
      return objF;
    }
    if (S.alive && !S.engaged && (S.state === 'watch' || S.state === 'bask') && S.dist < T.noticeR && !signHeld225() && !firstHeld235()) { objF.target = null; objF.text = '湖の主' + sm('大蛇が岸に横たわっている。近づけば鎌首をもたげる'); return objF; }
    if (signs.lineT > 0 && !signHeld225()) { objF.target = null; objF.text = signs.line; return objF; }
    if (lootLeft && !S.alive) {
      for (const l of G.loot) if (!l.picked && SERPENT_IDS.includes(l.id) && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const Hp = hunter.pos;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 14) { lootNear = true; break; }
    if (!lootNear && canCraft(G.inv, 'uwabami', G.owned) && atHome299(Hp.x, Hp.z, campZ)) return { text: '拠点の鍛冶台で蛇牙鉈「蟒」を打つ' + sm('大蛇の牙と鱗、抜け殻、蒼鉄鉱がそろった'), target: d.LAYOUT.anvil, label: '鍛冶台' };
    if (!lootNear && !S.alive && Hp.z > campZ && ((G.inv.orochiFang || 0) + (G.inv.orochiScale || 0)) > 0 && Math.hypot(Hp.x - L.x, Hp.z - L.z) < 40) return { text: '拠点へ持ち帰る' + sm(T.name + 'の素材を背負って拠点へ'), target: homeAt, label: '拠点' };
    return null;
  }
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (S.alive && S.engaged && S.dist < T.bar) return snake.telling ? 'tell' : 'combat';
    if (!S.alive && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!S.alive || !S.engaged || hunter.state === 'dead') return null;
    headPoint(camT);
    camT.x = lerp(camT.x, BX[6], 0.4); camT.z = lerp(camT.z, BZ[6], 0.4); camT.y = ground(camT.x, camT.z) + 0.6;
    return Math.hypot(camT.x - hunter.pos.x, camT.z - hunter.pos.z) < T.camR ? camT : null;
  }
  function aim() {
    if (!S.alive || !S.engaged) return null;
    let p = headPoint(aimP);
    if (!p || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3.5) p = null;
    p = part345(p, snake.hurtSpheres(), hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
    return p;
  }
  function lockPoint(F) {
    if (!S.alive || !S.engaged || !root.visible) return null;
    const i = 3;
    lockP.set(BX[i], BY[i] + 0.2, BZ[i]);
    if (!Number.isFinite(lockP.x + lockP.y + lockP.z) || Math.hypot(lockP.x - hunter.pos.x, lockP.z - hunter.pos.z) > F) return null;
    return lockP;
  }
  function lensOff(p) {
    if (!S.alive || !root.visible || S.near > 14) return;
    for (let i = 0; i < B - 1; i += 1) {
      if (Math.abs(BX[i] - p.x) > 2 || Math.abs(BZ[i] - p.z) > 2 || p.y > BY[i] + RT[i] + 0.5) continue;
      cap.ax = BX[i]; cap.az = BZ[i]; cap.bx = BX[i + 1]; cap.bz = BZ[i + 1]; cap.r = RT[i] + 0.1;
      if (capsuleClear(p, 0.3, cap) >= 0) continue;
      lensOpt.side = ((hunter.pos.x - BX[i]) * (BZ[i] - BZ[i + 1]) - (hunter.pos.z - BZ[i]) * (BX[i] - BX[i + 1])) >= 0 ? -1 : 1;
      const ox = p.x, oz = p.z;
      capsulePush(p, 0.3, cap, lensOpt);
      if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lensPushes++;
    }
  }
  const near = (r) => S.alive && S.engaged && Math.min(S.near, S.hd) < r;
  function talkHook(n, base) {
    const H = n && HINT221[n.id];
    if (!H || st.hinted.has(n.id)) return base;
    if (base && (base.finalFoot || base.onClose || base.card)) return base;
    const after = S.kills > 0 || G.owned.includes('uwabami');
    st.hinted.add(n.id);
    d.log('serpent221 hint from ' + n.id + (after ? ' (after)' : ''));
    const rest = base && base.lines ? base.lines : (n.def && n.def.lines) || [];
    return { ...(base || {}), lines: rest.concat(after ? H.after : H.before) };
  }
  function chainHooks(b0) {
    if (!b0 || b0.__serpent221) return;
    b0.__serpent221 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, camTarget: b0.camTarget, aim: b0.aim };
    b0.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt);
    b0.update = (dt) => { b.update(dt); tick(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    b0.mood = (m) => mood(b.mood(m));
    b0.camTarget = () => camPick223('serpent', b.camTarget(), camTarget());
    b0.aim = () => b.aim() || aim();
  }
  const api = { T, snake, swing, update: tick, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, near, talkHook, chain: chainHooks, tally, signs,
    get hold() { return S.hold; }, grace: () => ({ ...st.grace }),
    get x() { return S.x; }, get z() { return S.z; },
    get telling() { return snake.telling; },
    lair223: lairP,
    get lurking223() { return S.alive && !S.hold && !S.engaged && S.state === 'lurk'; },
    disturb223(x, z) {
      if (!S.alive || S.hold || S.engaged || S.state !== 'lurk' || !Number.isFinite(x + z)) return false;
      const p = shoreAt(angAt(x, z), 0.92, tmp);
      set('emerge'); S.tx = p.x; S.tz = p.z; emit('surface');
      d.log('serpent221 drawn up by a line at ' + x.toFixed(1) + ',' + z.toFixed(1));
      return true;
    },
    headPoint: (out) => headPoint(out),
    info: () => ({ snake: snake.info(), tally, lensPushes, signs: { ...signs.seen, flattened: signs.flattened, shed: signs.shed }, lair: [+lairP.x.toFixed(1), +lairP.z.toFixed(1)], W: +W.toFixed(3), tris: tubeGeo.index.count / 3 }) };
  if (typeof window !== 'undefined') window.__serpent221 = api;
  console.info('[serpent221] 大蛇 ready: ' + B + ' bones, ' + SPH.length + ' hurt spheres, tube ' + (tubeGeo.index.count / 3) + ' tris, hp ' + T.hp);
  return api;
}
