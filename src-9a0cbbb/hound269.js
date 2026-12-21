import * as THREE from 'three';
import { trailPawOpacity274 } from './hound-trail274.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { houndDrops286 } from './hound-meat286.js';
import { impactStop } from './fx.js';
import { heightAt, resolveCircle, waterAt238 } from './world.js';
import { HOUND270, stuck270, hopOver270, dodge270, lungeK270, tired270, volley270 } from './hound270-data.js';
import { dogBody270, bayLens270 } from './hound270.js';
import { HOUND271 } from './hound271-data.js';
import { HOUND272, killInfo272 } from './hound272-data.js';
import { HOUND273, dogFile273, boneOf273 } from './hound273-data.js';
import { HOUND274, onLine274, rim274, homeDue274, returnRoute274, downMark274, campOnLoad274 } from './hound274-data.js';
import { windDir265 } from './trap265-data.js';
import { youngBoar267 } from './trap267-view.js';
import { youngMotion268 } from './trap268-motion.js';
import {
  HOUND269, BEDS269, BED_IDS269, bedFor269, lineLen269, lineAt269, lineNear269, trackAt269, airScent269, upWind269,
  bayMul269, atSnout269, dodge269, due269, genzoLines269, hound269State,
} from './hound269-data.js';
import { houndWarning274 } from './hound-warning274.js';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sm = (t) => '<br><small style="letter-spacing:0">' + t + '</small>';
function makeTrailPaw274() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const c = canvas.getContext('2d');
  if (!c) return null;
  c.fillStyle = '#ffdb91';
  c.strokeStyle = '#352013';
  c.lineWidth = 5;
  c.beginPath();
  for (const [x, y, tilt] of [[10, 27, -0.42], [24, 14, -0.18], [40, 14, 0.18], [54, 27, 0.42]]) {
    c.moveTo(x + 6 * Math.cos(tilt), y + 6 * Math.sin(tilt));
    c.ellipse(x, y, 6, 9, tilt, 0, 2 * Math.PI);
  }
  c.moveTo(32, 29);
  c.bezierCurveTo(21, 29, 4, 61, 23, 57);
  c.quadraticCurveTo(32, 54, 41, 57);
  c.bezierCurveTo(60, 61, 43, 29, 32, 29);
  c.stroke(); c.fill();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const paw = new THREE.Sprite(new THREE.SpriteMaterial({
    map, depthTest: false, depthWrite: false, fog: false, toneMapped: false, sizeAttenuation: false,
  }));
  paw.name = 'Hound274 trail paw';
  paw.renderOrder = 100;
  paw.position.y = 1.28;
  paw.scale.setScalar(0.032);
  paw.visible = false;
  return paw;
}
async function loadGlb(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) { console.info('[hound269] ' + url + ' not used: ' + (e && e.message)); return null; }
}
function coat272(m0) {
  const C = HOUND272.coat;
  const m = new THREE.MeshPhysicalMaterial({
    name: m0.name, map: m0.map || null, color: m0.color ? m0.color.clone() : new THREE.Color(0xffffff),
    roughness: C.rough, metalness: 0, sheen: C.sheen, sheenRoughness: C.sheenRough, sheenColor: new THREE.Color(C.sheenColor),
  });
  const n = m0.map ? grain272(m0.map, C.size, C.strength) : null;
  if (n) { m.normalMap = n; m.normalScale.set(C.normal, C.normal); }
  m0.dispose();
  return m;
}
function coat273(m0) {
  const C = HOUND273.coat;
  const m = new THREE.MeshPhysicalMaterial({
    name: m0.name, map: m0.map || null, color: new THREE.Color(C.tint),
    normalMap: m0.normalMap || null, roughnessMap: m0.roughnessMap || null,
    roughness: C.rough, metalness: 0, sheen: C.sheen, sheenRoughness: C.sheenRough, sheenColor: new THREE.Color(C.sheenColor),
  });
  if (m.normalMap) m.normalScale.set(C.normal, (m0.normalScale && m0.normalScale.y < 0 ? -1 : 1) * C.normal);
  for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = 8;
  m0.dispose();
  return m;
}
function grain272(map, size, strength) {
  const img = map.image;
  if (typeof document === 'undefined' || !img || !(img.width > 0)) return null;
  try {
    const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, size, size);
    const px = cx.getImageData(0, 0, size, size), d = px.data, L = new Float32Array(size * size);
    for (let i = 0; i < L.length; i++) L[i] = (d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114) / 255;
    const at = (x, y) => L[((y + size) % size) * size + ((x + size) % size)];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const gx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
      const gy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
      let nx = -gx * strength, ny = -gy * strength; const nz = 1, l = Math.hypot(nx, ny, nz); nx /= l; ny /= l;
      const k = (y * size + x) * 4;
      d[k] = (nx * 0.5 + 0.5) * 255; d[k + 1] = (ny * 0.5 + 0.5) * 255; d[k + 2] = (nz / l * 0.5 + 0.5) * 255; d[k + 3] = 255;
    }
    cx.putImageData(px, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace;
    return t;
  } catch (e) { console.warn('[hound272] coat grain', e); return null; }
}
export async function createHound269(d) {
  if (!HOUND269.on) return null;
  const { G, hunter } = d;
  const C = HOUND269, DG = C.dog, BB = C.bay, BF = C.fight, BR = C.boar;
  const gl = await loadGlb('assets/models/' + dogFile273() + '.glb');
  const rig = gl ? gl.scene.getObjectByName('Hound269Rig') : null;
  if (!rig || !gl.animations || !gl.animations.length) { console.info('[hound269] no model: no dog'); return null; }
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const st = () => { if (!G.hound269) G.hound269 = hound269State(null); return G.hound269; };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), from = new THREE.Vector3();
  const AT = { x: 0, z: 0, dx: 0, dz: 1, end: false }, NR = { d: 0, s: 0, x: 0, z: 0 };
  const kgl = await loadGlb('assets/models/' + C.kennelFile + '.glb');
  const kennel = kgl ? kgl.scene.getObjectByName('Kennel269') || kgl.scene : null;
  if (kennel) {
    kennel.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    kennel.position.set(C.kennel.at[0], ground(C.kennel.at[0], C.kennel.at[1]), C.kennel.at[1]);
    kennel.rotation.y = C.kennel.face; kennel.name = 'Kennel269';
    d.scene.add(kennel);
    if (Array.isArray(d.colliders)) d.colliders.push({ x: C.kennel.at[0], z: C.kennel.at[1], r: C.kennel.r, prop: true, low: true, top: ground(C.kennel.at[0], C.kennel.at[1]) + 0.95, hound269: true });
  }
  const root = new THREE.Group(); root.name = 'Hound269';
  root.add(gl.scene);
  gl.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    for (const m of [o.material].flat()) { if (!m) continue; m.name = 'Hound269 Coat'; if (m.map) m.map.anisotropy = 8; if ('metalness' in m) { m.metalness = 0; m.roughness = 0.85; } }
  });
  if (HOUND272.on) gl.scene.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material)) o.material = HOUND273.on ? coat273(o.material) : coat272(o.material); });
  d.scene.add(root);
  const T274 = HOUND274.on && HOUND273.on && HOUND272.on;
  const trailPaw = T274 && typeof document !== 'undefined' ? makeTrailPaw274() : null;
  if (trailPaw) root.add(trailPaw);
  const COATS4 = [];
  if (T274) gl.scene.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshPhysicalMaterial && o.material.sheen > 0) COATS4.push(o.material); });
  const RIM4 = { k: 0, set: -1, base: { sheen: HOUND273.coat.sheen, sheenRough: HOUND273.coat.sheenRough }, c0: new THREE.Color(HOUND273.coat.sheenColor), c1: new THREE.Color(HOUND274.rim.sheenColor) };
  const mixer = new THREE.AnimationMixer(gl.scene);
  const T270 = HOUND270.on;
  const CLIPS = ['idle', 'walk', 'run', 'sniff', 'bark', 'sit', 'cower'].concat(T270 ? ['strafeL', 'strafeR', 'turnL', 'turnR', 'swim', 'stand'] : []).concat(T270 && HOUND271.on ? ['gallop'] : []);
  const act = {}, W = {}, WT = {};
  for (const n of CLIPS) {
    const c = gl.animations.find((a) => a.name === n);
    if (!c) continue;
    const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(n === 'sit' ? 1 : 0);
    act[n] = a; W[n] = n === 'sit' ? 1 : 0; WT[n] = W[n];
  }
  if (!act.idle || !act.walk || !act.run) { console.info('[hound269] clips missing: no dog'); d.scene.remove(root); return null; }
  const bone = (n) => gl.scene.getObjectByName(n) || gl.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)) || null;
  const BN = { neck: bone('neck1'), neck2: bone('neck2'), head: bone('head'), tail: boneOf273(bone, HOUND273.tail), legL: bone('frontLwr.L'), legUL: bone('frontUpr.L'), jaw: bone('jaw') };
  let anim = 'sit', animRate = 1;
  function play(n, rate = 1) { if (n === 'sit' && T271 && Dg.sitUp > 0) n = 'idle'; if (!act[n]) n = 'idle'; anim = n; animRate = rate; }
  let BODY = null;
  if (T270) { try { BODY = dogBody270({ scene: gl.scene, root, mixer, act, bone, t271: HOUND271.on, t272: HOUND272.on }); } catch (e) { BODY = null; console.warn('[hound270] body', e); } }
  const Q7 = { stuck: { t: 0 }, stuckN: 0, hops: 0, routes: 0, catches: 0, waterIn: 0, swimT: 0, wadeT: 0, view: { on: false, key: 0, seen: -1, acc: 0, t: 0, yaw: 0, pitch: 0, need: false, n: 0, eased: 0, framed: 0, checks: 0, letGo: 0, seenN: 0, out: { yaw: 0, pitch: 0, seen: 0, need: false } }, volleys: 0, bawls: 0, chops: 0, gaveUp: 0, flushCatch: 0, runStuck: 0 };
  const T271 = T270 && HOUND271.on;
  const T272 = T271 && HOUND272.on;
  const Q8 = { sightN: 0 };
  const V7 = [];
  let v7Pause = 0;
  const WQ7 = { depth: 0, ground: 0, surface: 0 };
  const Dg = { state: 'home', x: C.home[0], z: C.home[1], y: 0, yaw: -2.4, v: 0, t: 0, hp: DG.hp, limp: false, pitch: 0, pitchT: 0, wag: 0, wagT: 0,
    ci: -1, side: 1, castT: 0, tx: 0, tz: 0, s: 0, barkT: 0, orbit: 0, orbitDir: 1, read: {}, readT: 0, scentT: 0, said: '', sayT: 0, hurtT: 0,
    dodgeT: 0, dx: 0, dz: 0, lastX: 0, lastZ: 0, biteT: 0, leadX: 0, leadZ: 0, leadT: 0, whineT: 5, jaw: 0, avoid: 0, avoidSide: 1, avoidT: 0,
    vx: 0, vz: 0, want: 0, waterK: 1, hopT: -1, hopX: 0, hopZ: 0, hopFx: 0, hopFz: 0, hopY: 0, routeT: 0, routeI: -1, catchT: 0 };
  const pos = new THREE.Vector3(Dg.x, 0, Dg.z);
  Dg.y = ground(Dg.x, Dg.z); root.position.set(Dg.x, Dg.y, Dg.z); root.rotation.y = Dg.yaw;
  const CN = C.crumb.n, CX = new Float32Array(CN), CZ = new Float32Array(CN);
  let cHead = 0, cCount = 0, cTotal = 0;
  const crumb = (k) => { const i = ((k % CN) + CN) % CN; tmp2.set(CX[i], 0, CZ[i]); return tmp2; };
  const oldest = () => cTotal - cCount;
  let young = null, M8 = null;
  try { young = d.beast ? youngBoar267(d.beast(), BR.scale, d.beastScale || 1.3) : null; } catch (e) { young = null; console.warn('[hound269] boar copy failed', e); }
  if (young) { try { M8 = youngMotion268(young, d.beast(), d); } catch (e) { M8 = null; console.warn('[hound269] boar motion failed', e); } }
  const boar = new THREE.Group(); boar.name = 'Hound269 boar'; boar.visible = false;
  const body = new THREE.Group(); boar.add(body);
  const parts = {};
  if (young) {
    young.root.traverse((o) => {
      if (!o.isMesh) return;
      if (!/^Fur(66|70)_/.test(o.name)) { o.castShadow = true; o.receiveShadow = true; }
      for (const m of [o.material].flat()) if (m && m.name === 'Ember Spines') m.visible = false;
    });
    for (const n in young.parts) { const o = young.parts[n]; o.userData.rest269 = { x: o.rotation.x, y: o.rotation.y, z: o.rotation.z }; parts[n] = o; }
    body.add(young.root);
    boar.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(young.root);
    if (Number.isFinite(box.min.y) && Math.abs(box.min.y) > 0.005) { young.root.position.y -= box.min.y; }
  }
  d.scene.add(boar);
  const pose = (n, rx, ry = 0, rz = 0) => { const o = parts[n]; if (!o) return; const r = o.userData.rest269; o.rotation.set(r.x + rx, r.y + ry, r.z + rz); };
  const Bo = { state: 'off', x: 0, z: 0, y: 0, facing: 0, hp: BR.hp, t: 0, run: 0, rdx: 0, rdz: 1, lungeT: 2.5, hitOnce: false, bayed: false, deadT: 0, dist: 99, why: '',
    noDogT: 0, cdx: 0, cdz: 1, rage: false, bed: '', aloneT: 0, dropX: 0, dropZ: 0 };
  const M8B = { x: 0, z: 0, y: 0, facing: 0, state: 'walk' };
  const L8 = { x: 0, z: 0 };
  const O = { camp: true, outN: -1, bed: 'w', len: 0, found: false, flushed: false, wx: 1, wz: 0, hitSource: '', hitLeft: 0 };
  const tally = { casts: 0, oldReads: 0, freshPicks: 0, airPicks: 0, flushes: 0, bays: 0, barks: 0, lunges: 0, dodges: 0, struck: 0, bayHits: 0, turned: 0, bites: 0, kills: 0, bayKills: 0, bolts: 0, treated: 0, leads: 0, commands: { K: 0, L: 0, N: 0 }, firstAir: null, firstFresh: null };
  const near = (d.colliders || []).filter((c) => c && Number.isFinite(c.x + c.z + c.r) && Math.hypot(c.x - C.area.c[0], c.z - C.area.c[1]) < C.area.r + 20);
  function blocked(x, z, r, thin = 0) {
    for (const c of near) { if (thin > 0 && c.thin && c.r < thin) continue; const rr = c.r + r, dn = Math.hypot(c.x - x, c.z - z); if (dn < rr && dn < Math.hypot(c.x - Bo.x, c.z - Bo.z)) return true; }
    return false;
  }
  function windNow() { const w = windDir265(typeof window !== 'undefined' && window.__wind56 ? window.__wind56.dir : null); O.wx = w[0]; O.wz = w[1]; }
  function newOuting() {
    const S = st();
    O.outN = S.outing; O.bed = bedFor269(S.outing); O.len = lineLen269(BEDS269[O.bed].track); O.found = false; O.flushed = false;
    Dg.read = {};
    boarReset();
    if (S.has && young) { const b = BEDS269[O.bed]; Bo.x = b.at[0]; Bo.z = b.at[1]; Bo.y = ground(Bo.x, Bo.z); Bo.bed = O.bed; lineAt269(b.track, O.len, AT); Bo.facing = Math.atan2(-AT.dx, -AT.dz); setB('bed'); boar.visible = true; }
    d.log?.('hound269 outing ' + S.outing + ' bed ' + O.bed);
  }
  function boarReset() {
    Bo.state = 'off'; Bo.hp = BR.hp; Bo.t = 0; Bo.bayed = false; Bo.counted = false; Bo.rage = false; Bo.noDogT = 0; Bo.aloneT = 0;
    boar.visible = false; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
    if (M8) M8.reset();
  }
  const setB = (s) => { Bo.state = s; Bo.t = 0; };
  const BLN = 48, BLX = new Float32Array(BLN), BLZ = new Float32Array(BLN), BLP = { x: 0, z: 0 };
  let blN = 0, blI = 0;
  function boarMark272() {
    const k = (blN - 1 + BLN) % BLN;
    if (blN === 0 || Math.hypot(Bo.x - BLX[k], Bo.z - BLZ[k]) > 0.8) { BLX[blN % BLN] = Bo.x; BLZ[blN % BLN] = Bo.z; blN++; }
  }
  function boarLine272() {
    if (blN === 0 || Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) < 6) return null;
    const lo = Math.max(0, blN - BLN);
    if (blI < lo) blI = lo;
    let best = blI, bd = Infinity;
    for (let j = blI; j < blN; j++) { const dj = Math.hypot(BLX[j % BLN] - Dg.x, BLZ[j % BLN] - Dg.z); if (dj < bd) { bd = dj; best = j; } }
    blI = best;
    while (blI < blN - 1 && Math.hypot(BLX[blI % BLN] - Dg.x, BLZ[blI % BLN] - Dg.z) < 1.2) blI++;
    BLP.x = BLX[blI % BLN]; BLP.z = BLZ[blI % BLN];
    return BLP;
  }
  let returning = null;
  const setD = (s) => { if (s !== 'home') returning = null; Dg.state = s; Dg.t = 0; };
  function say(t, long = false) { if (t === Dg.said && Dg.sayT > 0) return; Dg.said = t; Dg.sayT = long ? 6 : 3.5; d.toast?.(t); }
  const H = { x: 0, z: 0, lx: NaN, lz: NaN, v: 0, hx: 0, hz: 1 };
  let dt0 = 0;
  function turnTo(face, rate) {
    const e = wrap(face - Dg.yaw);
    if (T271 && anim === 'sit' && !(Dg.sitUp > 0) && Math.abs(e) < HOUND271.sit.hold) return;
    if (T271 && Math.abs(e) > 0.06) Dg.sitUp = Math.max(fin(Dg.sitUp), HOUND271.sit.up);
    if (T271 && fin(Dg.v) < 0.35) rate = Math.min(rate, HOUND271.turn.maxW);
    Dg.yaw += clamp(e, -rate * dt0, rate * dt0);
  }
  function goTo(tx, tz, speed, stop = 0.3) {
    if (T270 && Dg.routeT > 0) { const p = routeAim(); if (p) { const r = Math.hypot(tx - Dg.x, tz - Dg.z); tx = p.x; tz = p.z; stop = 0; if (r < 2) Dg.routeT = 0; } }
    if (T270 && speed > DG.trot) speed = Math.min(speed, HOUND270.gait.run);
    const dx = tx - Dg.x, dz = tz - Dg.z, dd = Math.hypot(dx, dz);
    if (dd > 1e-4) turnTo(Math.atan2(dx, dz), DG.turn);
    let sp = (Dg.limp ? Math.min(speed, DG.trot) * DG.limp : speed) * clamp((dd - stop) / 0.6, 0, 1) * (T270 ? Dg.waterK : 1);
    if (T270) { Dg.spd = fin(Dg.spd) + clamp(sp - fin(Dg.spd), -12 * dt0, 7 * dt0); sp = Dg.spd; }
    const face = Math.cos(wrap(Math.atan2(dx, dz) - Dg.yaw));
    const go = sp * clamp(face * 1.4 - 0.2, 0.15, 1);
    if (T270) { if (go >= Dg.want) { Dg.gx = tx; Dg.gz = tz; } Dg.want = Math.max(Dg.want, go); }
    if (go * dt0 < 1e-5) return dd;
    const want = go * dt0;
    if (!tryStep(Dg.yaw + Dg.avoid, want)) {
      const s0 = Dg.avoidSide || 1;
      let ok = false;
      for (const a of [0.7, 1.3, 1.9]) {
        if (tryStep(Dg.yaw + a * s0, want)) { Dg.avoid = a * s0; ok = true; break; }
        if (tryStep(Dg.yaw - a * s0, want)) { Dg.avoid = -a * s0; Dg.avoidSide = -s0; ok = true; break; }
      }
      if (!ok) { Dg.avoid = 0; pos.set(Dg.x + Math.sin(Dg.yaw) * want, 0, Dg.z + Math.cos(Dg.yaw) * want); resolveCircle(pos, DG.r, d.colliders || near, true); Dg.x = pos.x; Dg.z = pos.z; }
      Dg.avoidT = 0.6;
    } else if (Dg.avoid) { Dg.avoidT -= dt0; if (Dg.avoidT <= 0) Dg.avoid = 0; }
    return dd;
  }
  function tryStep(h, want) {
    const sx = Math.sin(h), sz = Math.cos(h);
    pos.set(Dg.x + sx * want, 0, Dg.z + sz * want);
    resolveCircle(pos, DG.r, d.colliders || near, true);
    const got = (pos.x - Dg.x) * sx + (pos.z - Dg.z) * sz;
    if (got < want * 0.35) return false;
    Dg.x = pos.x; Dg.z = pos.z; return true;
  }
  function moveAnim() {
    const v = Dg.v;
    if (v > 3.6) play('run', clamp(v / 6.5, 0.7, 1.35));
    else if (v > 0.25) play('walk', clamp(v / 1.5, 0.6, 2.1));
    else play('idle');
  }
  function turnB(face, rate, dt) { Bo.facing += clamp(wrap(face - Bo.facing), -rate * dt, rate * dt); }
  function stepB(speed, dt) {
    const nx = Bo.x + Math.sin(Bo.facing) * speed * dt, nz = Bo.z + Math.cos(Bo.facing) * speed * dt;
    if (blocked(nx, nz, BR.radius * 0.8)) return false;
    Bo.x = nx; Bo.z = nz; return true;
  }
  function steerB(dt) {
    for (const a of [0.6, -0.6, 1.2, -1.2, 2.0, -2.0]) {
      const f = Bo.facing + a, nx = Bo.x + Math.sin(f) * 1.2, nz = Bo.z + Math.cos(f) * 1.2;
      if (!blocked(nx, nz, BR.radius * 0.8)) { Bo.facing += T270 ? a : clamp(a, -4 * dt, 4 * dt) * 3; return; }
    }
    Bo.facing += Math.PI * dt;
  }
  function hurtHim(dmg, heavy) {
    from.set(Bo.x, Bo.y + 0.5, Bo.z);
    if (hunter.hurt && hunter.hurt(dmg, from, heavy)) {
      O.hitSource = '寝屋の猪の一撃'; O.hitLeft = 1.5;
      d.playerHit?.(dmg, heavy);
    }
  }
  function command(k) {
    const S = st();
    if (T274 && S.has && S.home && Dg.state === 'home' && (d.canAct ? d.canAct() : true)) { say(returning ? 'ハヤテは犬小屋へ戻っている。そばで F で手当てを' : 'ハヤテは犬小屋で傷を休めている。源三に話すか、そばで F で手当てを'); return true; }
    if (!S.has || Dg.state === 'home' || !(d.canAct ? d.canAct() : true)) return false;
    tally.commands[k] = (tally.commands[k] || 0) + 1;
    if (Dg.state === 'down') { say('ハヤテは倒れて動けない。そばで F で手当てを'); return true; }
    const baying = Dg.state === 'bay' || Dg.state === 'flush';
    if (k === 'K') {
      if (Bo.state === 'bay' || Bo.state === 'run' || Bo.state === 'tellH' || Bo.state === 'chargeH' || Bo.state === 'recH') { setD('flush'); say('行け！ ハヤテが猪へ走った'); }
      else { setD('cast'); Dg.side = Math.random() < 0.5 ? -1 : 1; Dg.castT = 0; tally.casts++; say('行け！ ハヤテが鼻を下げて地面を嗅ぎはじめた'); }
      d.sfx?.at(Dg.x, Dg.z).houndBark269?.(0.5, 1);
    } else if (k === 'L') {
      setD('stay'); say('待て。ハヤテが座って待つ');
      if (baying) callOff();
    } else if (k === 'N') {
      setD('heel'); Dg.ci = -1; say('ハヤテを呼んだ');
      if (baying) callOff();
    }
    return true;
  }
  function callOff() {
    if (Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge') { bolt('犬が離れた隙に、猪が藪へ逃げ出した'); }
  }
  function onKey(e) {
    if (e.repeat || !started()) return;
    if (e.code === 'KeyK') command('K');
    else if (e.code === 'KeyL') command('L');
    else if (e.code === 'KeyN') command('N');
  }
  const started = () => (d.canAct ? d.canAct() : true);
  if (typeof addEventListener !== 'undefined') addEventListener('keydown', onKey);
  function flush(byDog) {
    if (Bo.state !== 'bed') return;
    O.flushed = true; st().flushes++; tally.flushes++;
    const ax = byDog ? Dg.x : H.x, az = byDog ? Dg.z : H.z;
    Bo.facing = Math.atan2(Bo.x - ax, Bo.z - az) + (Math.random() - 0.5) * 0.6;
    Bo.run = 0; setB(byDog ? 'run' : 'bolt'); blN = 0; blI = 0;
    d.sfx?.at(Bo.x, Bo.z).squeal(1.1); d.sfx?.at(Bo.x, Bo.z).hoofPound?.(1);
    d.particles?.burst('leaf', tmp.set(Bo.x, Bo.y + 0.6, Bo.z), 14, { speed: 2.5, up: 2.2, spread: 1.2 });
    d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.15, Bo.z), 10, { speed: 2.2, up: 1.2, spread: 1 });
    const m = d.map && d.map(); if (m && m.addMark) m.addMark('hound269:bed', BEDS269[O.bed].at[0], BEDS269[O.bed].at[1], 'hound269');
    if (byDog) say('ハヤテが寝屋の猪を跳ね起こした！');
    else { say('藪から猪が跳び出して逃げた。犬がいなければ止められない'); tally.bolts++; }
    d.log?.('hound269 flush by ' + (byDog ? 'dog' : 'him'));
  }
  function bolt(t) {
    if (Bo.state === 'dead' || Bo.state === 'gone' || Bo.state === 'off') return;
    Bo.facing = Math.atan2(Bo.x - H.x, Bo.z - H.z); Bo.run = 0; setB('bolt'); tally.bolts++; blN = 0; blI = 0;
    d.sfx?.at(Bo.x, Bo.z).snort();
    if (t) say(t);
  }
  function bayStart() {
    setB('bay'); Bo.bayed = true; Bo.lungeT = BB.lunge[0] + Math.random() * (BB.lunge[1] - BB.lunge[0]);
    st().bays++; tally.bays++;
    if (T270) { Bo.bayT = 0; Bo.came = false; Q7.view.key++; V7.length = 0; v7Pause = 0; }
    say('ハヤテが猪を吠え止めた！ 吠え声のほうへ。犬に向いた猪の背を溜めて斬れ', true);
    d.sfx?.at(Bo.x, Bo.z).growl?.(0.8, 0.8);
    d.log?.('hound269 bay at ' + Bo.x.toFixed(1) + ',' + Bo.z.toFixed(1));
  }
  function turnOnHim() {
    if (Bo.state === 'tellH' || Bo.state === 'chargeH') return;
    setB('tellH'); Bo.rage = true; tally.turned++; Dg.biteT = 0;
    d.sfx?.at(Bo.x, Bo.z).hoofScrape(); d.sfx?.at(Bo.x, Bo.z).growl?.(BF.tell, 0.9);
  }
  prey345('boar269', [Bo], { r: BR.radius, h: 0.8, close: 2.2, lockR: (b) => (b.state === 'bed' ? 8 : 34), ok: (b) => boar.visible && b.state !== 'off' && b.state !== 'dead' && b.state !== 'gone' });
  function swing(charge, reach) {
    if (!boar.visible || Bo.state === 'off' || Bo.state === 'dead' || Bo.state === 'gone') return false;
    const dx = Bo.x - hunter.pos.x, dz = Bo.z - hunter.pos.z, dist = Math.hypot(dx, dz), dd = dist - BR.radius;
    if (!(dd <= fin(reach, 2.5) + 0.2)) return false;
    const ang = Math.abs(wrap(Math.atan2(dx, dz) - hunter.facing));
    if (ang > 1.1 && dd > 0.4) return false;
    const w = hunter.weaponId, bfx = Math.sin(Bo.facing), bfz = Math.cos(Bo.facing), rx = dist > 1e-4 ? -dx / dist : 0, rz = dist > 1e-4 ? -dz / dist : 0;
    const bayed = Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge';
    const mul = bayMul269(charge, bayed, bfx, bfz, rx, rz);
    const dmg = Math.max(1, Math.round(fin(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 }), 10) * mul));
    Bo.hp -= dmg;
    const killed = Bo.hp <= 0;
    if (G) G.hitstop = Math.max(G.hitstop || 0, impactStop(charge) * (mul > 1 ? 0.95 : 0.7));
    tmp.set(Bo.x, Bo.y + 0.6, Bo.z);
    d.particles?.burst('blood', tmp, 3 + Math.round(fin(charge) * 4), { speed: 3, up: 2, spread: 0.6 });
    d.particles?.burst('hair', tmp, 6, { speed: 2.5, up: 2, spread: 0.6 });
    d.addFloat?.(String(dmg) + (mul > 1 ? ' 吠え止め' : ''), tmp2.set(Bo.x, Bo.y + 1.5, Bo.z), mul > 1 || charge >= 1 ? 'big' : '');
    if (d.hitFx) d.hitFx(charge, killed); else d.sfx?.hit?.(charge, killed);
    const mortal = killed && Bo.state !== 'dying' && Bo.state !== 'bed';
    if (M8) M8.hit(dmg, charge, killed && !mortal, hunter.pos, hunter.facing, w);
    if (mul > 1) { tally.bayHits++; d.sfx?.at(Bo.x, Bo.z).squeal(1.2); }
    if (mortal) {
      Bo.hp = 1; Bo.facing = Math.atan2(Bo.x - H.x, Bo.z - H.z) + (Math.random() - 0.5) * 0.8; Bo.run = 0; setB('dying'); tally.dying = (tally.dying || 0) + 1;
      d.sfx?.at(Bo.x, Bo.z).squeal(1.3);
      if (st().has && Dg.state !== 'down' && Dg.state !== 'home' && Dg.state !== 'stay') { setD('lead'); Dg.leadX = Bo.x; Dg.leadZ = Bo.z; Dg.leadT = 0; tally.leads++; }
      say('手応えあり！ 猪が血を引いて藪へ走り込んだ' + (st().has ? '。ハヤテが血の跡を追う' : ''), true);
      return true;
    }
    if (killed) { kill(); return true; }
    if (Bo.state === 'bed') flush(Dg.state !== 'home' && Math.hypot(Dg.x - Bo.x, Dg.z - Bo.z) < 15);
    else if (bayed && mul === 1) { if (bfx * rx + bfz * rz >= BB.cos || Math.random() < 0.45) turnOnHim(); else d.sfx?.at(Bo.x, Bo.z).squeal(0.9); }
    else if (Bo.state === 'run' || Bo.state === 'bolt') turnOnHim();
    return true;
  }
  function kill() {
    const S = st();
    setB('dead'); Bo.deadT = 0; tally.kills++;
    if (Bo.bayed) { S.kills++; tally.bayKills++; }
    d.sfx?.at(Bo.x, Bo.z).squeal(0.6);
    d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.2, Bo.z), 14, { speed: 2.5, up: 1.4, spread: 1 });
    const ids = houndDrops286(Bo.bayed, T272, T272 && !!d.owned?.().includes('fang'));
    if (T272 && !Bo.counted) { Bo.counted = true; try { d.countKill?.(killInfo272(Bo.bayed)); } catch (e) { console.warn('[hound272] countKill', e); } }
    ids.forEach((id, i) => {
      const a = Math.atan2(hunter.pos.x - Bo.x, hunter.pos.z - Bo.z) + (i - (ids.length - 1) / 2) * 0.7;
      const to = new THREE.Vector3(Bo.x + Math.sin(a) * 1.2, 0, Bo.z + Math.cos(a) * 1.2);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(Bo.x, Bo.y + 0.6, Bo.z), to, 0, false);
    });
    Bo.dropX = Bo.x; Bo.dropZ = Bo.z;
    if (Bo.bayed) say(T272 ? '吠え止めの猪を仕留めた。牙も背のトゲも欠けずに残った' : '吠え止めの猪を仕留めた。牙が欠けずに残った', true);
    d.saveGame?.('hound269 kill');
    try { d.onKill?.(C.kind, { hound269: !!Bo.bayed }); } catch (e) { console.warn('[hound269] onKill', e); }
    d.log?.('hound269 killed (' + (Bo.bayed ? 'bayed' : 'not bayed') + ')');
    if (S.has && Dg.state !== 'down' && Dg.state !== 'home' && Dg.state !== 'stay') { if (Dg.state !== 'lead') { setD('lead'); tally.leads++; } Dg.leadX = Bo.x; Dg.leadZ = Bo.z; Dg.leadT = 0; Dg.found = false; }
  }
  let hudT = 0;
  function update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1); dt0 = dt;
    if (!hunter || !hunter.pos || !Number.isFinite(hunter.pos.x + hunter.pos.z)) return;
    const S = st();
    H.x = hunter.pos.x; H.z = hunter.pos.z;
    if (Number.isFinite(H.lx)) {
      const mx = H.x - H.lx, mz = H.z - H.lz, m = Math.hypot(mx, mz), v = m > 3 ? 0 : m / dt;
      H.v += ((Number.isFinite(v) ? Math.min(v, 20) : 0) - H.v) * Math.min(1, dt * 6);
      if (m > 1e-3 && m < 3) { const k = Math.min(1, dt * 3); H.hx += (mx / m - H.hx) * k; H.hz += (mz / m - H.hz) * k; const l = Math.hypot(H.hx, H.hz) || 1; H.hx /= l; H.hz /= l; }
    }
    H.lx = H.x; H.lz = H.z;
    if (cCount === 0) { CX[0] = H.x; CZ[0] = H.z; cHead = 0; cCount = 1; cTotal = 1; }
    else {
      const lx = CX[cHead], lz = CZ[cHead], m = Math.hypot(H.x - lx, H.z - lz);
      if (m > 6) { cHead = (cHead + 1) % CN; CX[cHead] = H.x; CZ[cHead] = H.z; cCount = 1; cTotal++; Dg.ci = -1; }
      else if (m >= C.crumb.step) { cHead = (cHead + 1) % CN; CX[cHead] = H.x; CZ[cHead] = H.z; cCount = Math.min(CN, cCount + 1); cTotal++; }
    }
    windNow();
    const an = d.LAYOUT && d.LAYOUT.anvil, campD = an ? Math.hypot(H.x - an.x, H.z - an.z) : 99;
    const wait4 = T274 && O.loaded && !!(d.quiet && d.quiet());
    if (T274 && O.loaded && !wait4) { O.loaded = false; O.camp = campOnLoad274(campD); }
    if (wait4) {   }
    else if (campD < 15) { if (!O.camp) { O.camp = true; boarReset(); } }
    else if (campD > 20 && O.camp) {
      O.camp = false; S.outing = Math.min(99999, S.outing + 1); newOuting();
      if (T274) d.saveGame?.('hound274 outing ' + S.outing, { sync: false });
    }
    if (O.outN !== S.outing) newOuting();
    if (Dg.sayT > 0) Dg.sayT -= dt;
    if (Dg.sitUp > 0) Dg.sitUp -= dt;
    if (M8 && Bo.state !== 'off') M8.pre();
    if (Bo.state !== 'off' && Bo.state !== 'gone') stepBoar(dt);
    if (T274) { left274(S, dt); rimTick274(dt); part274(dt); }
    if (S.has && Dg.state === 'home' && !(T274 && S.home)) setD('heel');
    if (!S.has) Dg.state = 'home';
    stepDog(dt);
    poseDog(dt);
    if (T274 && S.has && !O.camp && Dg.state !== 'home' && hunter.state !== 'dead') {
      O.hitLeft = Math.max(0, O.hitLeft - dt);
    } else O.hitLeft = 0;
    hudT -= dt; if (hudT <= 0) { hudT = 0.1; hud(); }
    ear(dt);
  }
  function stepDog(dt) {
    const S = st();
    Dg.t += dt; Dg.lastX = Dg.x; Dg.lastZ = Dg.z;
    Dg.limp = !!S.limp; Dg.hp = S.hp;
    const dH = Math.hypot(H.x - Dg.x, H.z - Dg.z);
    let pitchT = 0, wagT = 0.25;
    if (T270 && Dg.hopT >= 0) { hop270(dt); Dg.vx = (Dg.x - Dg.lastX) / dt; Dg.vz = (Dg.z - Dg.lastZ) / dt; Dg.v = Math.hypot(Dg.vx, Dg.vz); Dg.want = 0; return; }
    if (T270 && (Dg.state === 'cast' || Dg.state === 'sniffOld' || Dg.state === 'air') && (Bo.state === 'run' || Bo.state === 'bolt') && Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) < 30) { setD('flush'); Q7.flushCatch++; }
    const s = Dg.state;
    if (s === 'home' && T274 && S.home) {
      const dK = returning ? walkHome274(dt) : goTo(C.home[0], C.home[1], DG.walk, 0.15);
      if (dK > 0.4) moveAnim(); else { play('cower', 0.25); if (dH < 7) turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 1.5); }
      wagT = dH < 5 ? 0.3 : 0;
      Dg.whineT -= dt; if (Dg.whineT <= 0 && dH < 9) { Dg.whineT = 4 + Math.random() * 3; d.sfx?.at(Dg.x, Dg.z).houndWhine269?.(0.8); }
    } else if (s === 'home') {
      goTo(C.home[0], C.home[1], DG.walk, 0.15);
      if (dH < 7) turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 2.5);
      play(Math.hypot(Dg.x - C.home[0], Dg.z - C.home[1]) > 0.4 ? 'walk' : 'sit');
      wagT = dH < 5 ? 0.8 : 0.2;
      Dg.whineT -= dt; if (Dg.whineT <= 0 && dH < 6) { Dg.whineT = 6 + Math.random() * 5; d.sfx?.at(Dg.x, Dg.z).houndWhine269?.(0.5); }
    } else if (s === 'heel' || s === 'lead2') {
      heel(dH, dt); wagT = 0.6;
    } else if (s === 'stay') {
      if (T272 && dH < 6) turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 2);
      play('sit'); wagT = 0.3;
      if (!T272 && dH < 6) turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 2);
    } else if (s === 'cast') {
      cast(dH, dt); pitchT = 0.55; wagT = 0.5;
    } else if (s === 'sniffOld') {
      play('sniff'); pitchT = 0.2; wagT = 0.05;
      if (Dg.t > C.ground.read) { setD('cast'); }
    } else if (s === 'trail') {
      const b = BEDS269[O.bed];
      if (T272) { Dg.routeT = 0; if (Q7.stuckN !== Dg.st272) { if (Dg.st272 !== undefined) Dg.s = Math.min(O.len, Dg.s + 2.5); Dg.st272 = Q7.stuckN; } }
      lineAt269(b.track, Dg.s, AT);
      if (!T272 || Math.hypot(AT.x - Dg.x, AT.z - Dg.z) < 2.5) Dg.s = Math.min(O.len, Dg.s + DG.run * 0.72 * (Dg.limp ? DG.limp : 1) * dt);
      lineAt269(b.track, Dg.s + 1.2, AT);
      goTo(AT.x, AT.z, DG.run * 0.8, 0);
      moveAnim(); pitchT = 0.6; wagT = 0.9;
      Dg.readT -= dt; if (Dg.readT <= 0) { Dg.readT = 0.7; d.sfx?.at(Dg.x, Dg.z).houndSnuff269?.(0.7); }
      if (Bo.state === 'bed' && Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) < BR.dogR) flush(true);
      else if (Bo.state !== 'bed') setD('flush');
      else if (Dg.s >= O.len - 0.5 && (!T272 || Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) < BR.dogR + 2.5)) flush(true);
    } else if (s === 'air') {
      const k = airScent269(Dg.x, Dg.z, Bo.x, Bo.z, O.wx, O.wz);
      const u = upWind269(Dg.x, Dg.z, Bo.x, Bo.z, O.wx, O.wz);
      let ux = u[0], uz = u[1];
      if (T274 && Dg.airAround > 0) { Dg.airAround -= dt; const a = Dg.airSide * HOUND274.airTurn, ca = Math.cos(a), sa = Math.sin(a); const x = ux * ca + uz * sa; uz = -ux * sa + uz * ca; ux = x; }
      goTo(Dg.x + ux * 3, Dg.z + uz * 3, DG.trot * 1.2, 0);
      moveAnim(); pitchT = -0.55; wagT = 0.7;
      if (k <= 0) { Dg.scentT += dt; if (Dg.scentT > 2) { setD('cast'); say('風の匂いが途切れた。ハヤテがまた地面を嗅ぎはじめた'); } } else Dg.scentT = 0;
      const tr = trackAt269(Dg.x, Dg.z, O.bed);
      if (tr && tr.fresh) { Dg.s = tr.s; setD('trail'); }
      if (Bo.state === 'bed' && Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) < BR.dogR) flush(true);
      if (Bo.state !== 'bed' && Bo.state !== 'off') setD('flush');
    } else if (s === 'flush') {
      let ax = Bo.x, az = Bo.z;
      if (T272) { Dg.routeT = 0; const p = boarLine272(); if (p) { ax = p.x; az = p.z; } }
      const dd0 = goTo(ax, az, DG.run, ax === Bo.x && az === Bo.z ? BB.rMax : 0), dd = T272 ? Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) : dd0;
      moveAnim(); pitchT = -0.1; wagT = 0.3;
      if (Bo.state === 'dead' || Bo.state === 'gone' || Bo.state === 'off') setD('heel');
      else if (dd < BB.rMax + 0.6) { if (Bo.state === 'run' || Bo.state === 'bolt') { bayStart(); } if (Bo.state === 'bay') { setD('bay'); Dg.orbit = Math.atan2(Dg.x - Bo.x, Dg.z - Bo.z); } }
      else if (Bo.state === 'bolt' && Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z) > 40) { setD('heel'); }
    } else if (s === 'bay') {
      bay(dt); pitchT = -0.2; wagT = 0.15;
    } else if (s === 'dodge') {
      pos.set(Dg.x + Dg.dx * 5.5 * dt * (1 - Dg.t / 0.4), 0, Dg.z + Dg.dz * 5.5 * dt * (1 - Dg.t / 0.4));
      resolveCircle(pos, DG.r, d.colliders || near, true); Dg.x = pos.x; Dg.z = pos.z;
      play('run', 1.3);
      if (Dg.t > 0.4) setD(Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge' ? 'bay' : 'flush');
    } else if (s === 'hurt') {
      if (Dg.t < 0.3) { pos.set(Dg.x + Dg.dx * 4 * dt, 0, Dg.z + Dg.dz * 4 * dt); resolveCircle(pos, DG.r, d.colliders || near, true); Dg.x = pos.x; Dg.z = pos.z; }
      play('cower', 1.4); wagT = 0;
      if (Dg.t > 1.1) setD(S.hp <= 0 ? 'down' : (Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge' || Bo.state === 'tellH' || Bo.state === 'chargeH' || Bo.state === 'recH') ? 'bay' : 'heel');
    } else if (s === 'down') {
      play('cower', 0.25); wagT = 0;
      Dg.whineT -= dt; if (Dg.whineT <= 0) { Dg.whineT = 3 + Math.random() * 2; d.sfx?.at(Dg.x, Dg.z).houndWhine269?.(0.9); if (T274 && dH > HOUND274.downEar) EAR.t = C.ear.show; }
    } else if (s === 'treat') {
      if (T272) turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 3);
      play('sit'); wagT = 0.5; if (!T272) turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 3);
      if (Dg.t > C.treat.s) { S.hp = DG.hp; S.limp = 0; S.treated++; S.home = 0; tally.treated++; setD('heel'); d.sfx?.at(Dg.x, Dg.z).houndWhine269?.(0.4); say('ハヤテの傷を縛った。また走れる'); d.saveGame?.('hound269 treated'); if (hunter.endFish223 && hunter.state === 'fish223') hunter.endFish223(); }
    } else if (s === 'lead') {
      lead(dH, dt); wagT = 0.9;
    }
    Dg.pitchT = pitchT; Dg.wagT = wagT;
    if (!T270) { Dg.v = Math.hypot(Dg.x - Dg.lastX, Dg.z - Dg.lastZ) / Math.max(dt, 1e-4); Dg.y = ground(Dg.x, Dg.z); }
    if (Dg.passT > 0) Dg.passT -= dt;
    if (hunter.state !== 'dead' && dH < DG.r + 0.35 && dH > 1e-3 && s !== 'home' && !(Dg.passT > 0)) { Dg.x = H.x - (H.x - Dg.x) / dH * (DG.r + 0.35); Dg.z = H.z - (H.z - Dg.z) / dH * (DG.r + 0.35); }
    if (T270) { Dg.v = Math.hypot(Dg.x - Dg.lastX, Dg.z - Dg.lastZ) / Math.max(dt, 1e-4); after270(dt, Dg.lastX, Dg.lastZ); }
  }
  function heel(dH, dt) {
    if (cCount < 2) { if (dH > DG.heel) goTo(H.x, H.z, DG.trot, DG.heel); moveAnim(); return; }
    let acc = 0, k = cTotal - 1, px = CX[cHead], pz = CZ[cHead];
    while (k > oldest()) { const p = crumb(k - 1); acc += Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; k--; if (acc >= DG.heel) break; }
    const goal = k;
    if (!(Dg.ci >= oldest()) || Dg.ci > cTotal - 1) {
      let best = -1, bd = 6;
      for (let j = oldest(); j < cTotal; j++) { const p = crumb(j), dd = Math.hypot(p.x - Dg.x, p.z - Dg.z); if (dd < bd) { bd = dd; best = j; } }
      Dg.ci = best;
    }
    const speed = dH > DG.far ? DG.run : dH > DG.gap ? Math.min(DG.run, Math.max(DG.trot, H.v * 1.25)) : Math.min(DG.run, Math.max(DG.walk, H.v * (dH > DG.heel + 0.8 ? 1.15 : 1)));
    if (T270 && Dg.ci >= 0 && Dg.ci < goal) {
      while (Dg.ci < goal - 1 && Math.hypot(crumb(Dg.ci).x - Dg.x, crumb(Dg.ci).z - Dg.z) < 1.1) Dg.ci++;
      if (T271) while (Dg.ci < goal - 1 && Math.hypot(crumb(Dg.ci + 1).x - Dg.x, crumb(Dg.ci + 1).z - Dg.z) < 1.1) Dg.ci++;
      const j = Math.min(goal, Dg.ci + 1), p = crumb(j), tx = p.x, tz = p.z;
      const dd = goTo(tx, tz, speed, j >= goal ? 0.2 : -2);
      if (j >= goal && dd < 0.5) Dg.ci = goal;
    } else if (Dg.ci >= 0 && Dg.ci < goal) {
      const p = crumb(Dg.ci), tx = p.x, tz = p.z;
      const dd = goTo(tx, tz, speed, 0);
      if (dd < 0.6) Dg.ci++;
    } else if (Dg.ci < 0) {
      goTo(H.x, H.z, speed, DG.heel);
    } else {
      if (dH > DG.heel + 1.2) goTo(H.x, H.z, DG.walk, DG.heel);
      else turnTo(Math.atan2(H.hx, H.hz), 2);
    }
    moveAnim();
    if (Dg.v < 0.25 && dH < DG.heel + 1.5) play(Dg.t > 6 && H.v < 0.1 ? 'sit' : 'idle');
  }
  function cast(dH, dt) {
    Dg.castT += dt;
    const fx = H.hx, fz = H.hz, rx = fz, rz = -fx;
    if (dH > C.cast.leash) { goTo(H.x, H.z, DG.trot, 4); moveAnim(); return; }
    if (Dg.castFar > 0) Dg.castFar -= dt;
    if (HOUND273.on && Dg.routeT > 0) { Dg.routeT = 0; Dg.side = -Dg.side; Dg.castFar = HOUND273.cast.t; }
    const ahead = C.cast.ahead + (Dg.castFar > 0 ? HOUND273.cast.more : 0);
    const tx = H.x + fx * ahead + rx * C.cast.half * Dg.side, tz = H.z + fz * ahead + rz * C.cast.half * Dg.side;
    const dd = goTo(tx, tz, DG.trot, 0);
    if (dd < 1.5 || Dg.castT > 5) { Dg.side = -Dg.side; Dg.castT = 0; }
    moveAnim();
    Dg.readT -= dt;
    if (Dg.readT <= 0) {
      Dg.readT = 0.25;
      const tr = trackAt269(Dg.x, Dg.z, O.bed);
      if (tr && !Dg.read[tr.id]) {
        Dg.read[tr.id] = 1;
        if (tr.fresh) { if (Bo.state === 'bed') { Dg.s = tr.s; setD('trail'); tally.freshPicks++; if (tally.firstFresh === null) tally.firstFresh = +Dg.t.toFixed(2); d.sfx?.at(Dg.x, Dg.z).houndBark269?.(0.7, 2); say('ハヤテが新しい足跡を拾った！ 鼻を下げて藪へ走る'); } }
        else { setD('sniffOld'); tally.oldReads++; d.sfx?.at(Dg.x, Dg.z).houndSnuff269?.(0.8); say('ハヤテが古い足跡を嗅いで、離れた'); }
        return;
      }
      if (Bo.state === 'bed' && airScent269(Dg.x, Dg.z, Bo.x, Bo.z, O.wx, O.wz) > 0) {
        setD('air'); Dg.scentT = 0; tally.airPicks++; if (tally.firstAir === null) tally.firstAir = +Dg.t.toFixed(2);
        d.sfx?.at(Dg.x, Dg.z).sniff?.(1); say('ハヤテが顔を上げた。風に乗った匂いを拾った');
      }
    }
  }
  function bay(dt) {
    if (Bo.state === 'dead' || Bo.state === 'gone' || Bo.state === 'off') { setD('heel'); return; }
    if (Bo.state === 'run' || Bo.state === 'bolt') { setD('flush'); return; }
    const turned = Bo.state === 'tellH' || Bo.state === 'chargeH' || Bo.state === 'recH';
    if (turned) {
      Dg.biteT += dt;
      const bx = Bo.x - Math.sin(Bo.facing) * 1.1, bz = Bo.z - Math.cos(Bo.facing) * 1.1;
      const dd = goTo(bx, bz, DG.run, 0.2);
      moveAnim();
      if (Dg.biteT > BB.bite && dd < 0.9) {
        Dg.biteT = 0; tally.bites++;
        d.sfx?.at(Bo.x, Bo.z).houndBark269?.(1, 1); d.sfx?.at(Bo.x, Bo.z).squeal(1.1);
        d.particles?.burst('hair', tmp.set(bx, Bo.y + 0.6, bz), 6, { speed: 2, up: 1.5, spread: 0.4 });
        if (Bo.state !== 'chargeH') { setB('bay'); Bo.lungeT = 0.8; Bo.facing = Math.atan2(Dg.x - Bo.x, Dg.z - Bo.z); say('ハヤテが猪の尻に噛みついた。猪が犬へ向き直る'); }
      }
      return;
    }
    if (T270) { bay270(dt); return; }
    Dg.orbit += Dg.orbitDir * 0.55 * dt;
    if (Math.random() < dt * 0.15) Dg.orbitDir = -Dg.orbitDir;
    const r = BB.rMin + (BB.rMax - BB.rMin) * (0.5 + 0.5 * Math.sin(Dg.t * 0.7));
    const tx = Bo.x + Math.sin(Dg.orbit) * r, tz = Bo.z + Math.cos(Dg.orbit) * r;
    goTo(tx, tz, DG.trot, 0.1);
    turnTo(Math.atan2(Bo.x - Dg.x, Bo.z - Dg.z), 8);
    if (Dg.v > 1.5) moveAnim(); else play('bark', 1);
    Dg.barkT -= dt;
    if (Dg.barkT <= 0) {
      Dg.barkT = BB.bark[0] + Math.random() * (BB.bark[1] - BB.bark[0]);
      d.sfx?.at(Dg.x, Dg.z).houndBark269?.(1.25, Math.random() < 0.35 ? 2 : 1); tally.barks++; Dg.jaw = 1; EAR.t = C.ear.show;
    }
  }
  function lead(dH, dt) {
    Dg.leadT += dt;
    if (Bo.state === 'dying') { goTo(Bo.x, Bo.z, DG.run, 1.6); moveAnim(); Dg.pitchT = 0.3; Dg.leadX = Bo.x; Dg.leadZ = Bo.z; return; }
    const dDrop = Math.hypot(Dg.leadX - Dg.x, Dg.leadZ - Dg.z), hDrop = Math.hypot(Dg.leadX - H.x, Dg.leadZ - H.z);
    if (hDrop < C.lead.done || Dg.leadT > 90 || !dropsLeft()) { setD('heel'); return; }
    if (hDrop > C.lead.far && dH > C.lead.gap + 2) {
      goTo(H.x, H.z, DG.run, C.lead.gap - 2); moveAnim();
    } else if (dDrop > 1.2 && dH < C.lead.gap + 4) {
      goTo(Dg.leadX, Dg.leadZ, DG.trot, 1.0); moveAnim();
      if (dH > C.lead.gap) { play('idle'); turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 4); }
    } else {
      turnTo(Math.atan2(H.x - Dg.x, H.z - Dg.z), 3); play('sit');
    }
    Dg.barkT -= dt;
    if (Dg.barkT <= 0) { Dg.barkT = C.lead.bark; d.sfx?.at(Dg.x, Dg.z).houndBark269?.(0.8, 1); Dg.jaw = 1; if (dH > C.ear.r) EAR.t = C.ear.show; }
  }
  function bay270(dt) {
    trample(dt);
    Dg.castT -= dt;
    const toB = Math.atan2(Bo.x - Dg.x, Bo.z - Dg.z), dB = Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z);
    if (Dg.castT <= 0 || !(Dg.orbitR > 0)) {
      if (Math.random() < 0.3) Dg.orbitDir = -Dg.orbitDir;
      Dg.orbit = Math.atan2(Dg.x - Bo.x, Dg.z - Bo.z) + Dg.orbitDir * (0.35 + Math.random() * 0.7);
      Dg.orbitR = BB.rMin + Math.random() * (BB.rMax - BB.rMin);
      Dg.castT = 1.6 + Math.random() * 1.8;
    }
    const tx = Bo.x + Math.sin(Dg.orbit) * Dg.orbitR, tz = Bo.z + Math.cos(Dg.orbit) * Dg.orbitR;
    const dx = tx - Dg.x, dz = tz - Dg.z, dd = Math.hypot(dx, dz);
    let face = toB;
    if (dd > 0.25) {
      const sp = Math.min(DG.trot * 0.8, 1 + dd * 1.6) * (Dg.limp ? DG.limp : 1) * Dg.waterK, h = Math.atan2(dx, dz), want = Math.min(dd, sp * dt);
      Dg.want = Math.max(Dg.want, sp * 0.6);
      if (!tryStep(h, want)) { Dg.castT = 0; }
      const off = wrap(h - toB), lim = clamp((sp - 0.5) * 0.55, 0, 1.25);
      face = toB + clamp(off, -lim, lim);
    }
    if (dB < BB.rMin * 0.75) tryStep(toB + Math.PI, 2.2 * dt);
    turnTo(face, 6);
    play('idle');
    if (V7.length) {
      for (let i = V7.length - 1; i >= 0; i--) {
        const b = V7[i]; b.t -= dt;
        if (b.t > 0) continue;
        V7.splice(i, 1);
        d.sfx?.at(Dg.x, Dg.z).houndBay270?.(b.kind, b.pitch, b.len, 1.2);
        tally.barks++; Dg.jaw = 1; if (BODY) BODY.bark(); EAR.t = C.ear.show;
        if (b.kind === 'bawl') Q7.bawls++; else Q7.chops++;
      }
    } else {
      v7Pause -= dt;
      if (v7Pause <= 0) {
        const vl = volley270(Math.random, Bo.state === 'tellB' || Bo.state === 'lunge');
        for (const b of vl) V7.push({ t: b.t, kind: b.kind, pitch: b.pitch, len: b.len });
        V7.reverse(); v7Pause = vl.pause; Q7.volleys++;
      }
    }
  }
  function routeAim() {
    if (cCount < 2) return null;
    if (!(Dg.routeI >= oldest()) || Dg.routeI > cTotal - 1) {
      let best = -1, bd = 12;
      for (let j = oldest(); j < cTotal; j++) { const p = crumb(j), dd = Math.hypot(p.x - Dg.x, p.z - Dg.z); if (dd < bd) { bd = dd; best = j; } }
      Dg.routeI = best;
      if (best < 0) return null;
    }
    let p = crumb(Dg.routeI);
    if (Math.hypot(p.x - Dg.x, p.z - Dg.z) < 0.7 && Dg.routeI < cTotal - 1) { Dg.routeI++; p = crumb(Dg.routeI); }
    return p;
  }
  const camV = new THREE.Vector3(), camP = new THREE.Vector3();
  function after270(dt, x0, z0) {
    Dg.vx = (Dg.x - x0) / Math.max(dt, 1e-4); Dg.vz = (Dg.z - z0) / Math.max(dt, 1e-4);
    const W = waterAt238(Dg.x, Dg.z, WQ7);
    if (BODY) Dg.waterK = BODY.water(dt, Dg, W); else Dg.y = ground(Dg.x, Dg.z);
    const mode = BODY ? BODY.S.mode : 'dry';
    if (mode !== 'dry') {
      if (mode === 'swim') Q7.swimT += dt; else Q7.wadeT += dt;
      Dg.strokeT = (Dg.strokeT || 0) - dt * (0.5 + Math.hypot(Dg.vx, Dg.vz) * 0.5);
      if (Dg.strokeT <= 0 && (mode === 'swim' || Math.hypot(Dg.vx, Dg.vz) > 0.5)) {
        Dg.strokeT = HOUND270.water.stroke;
        const sx = Dg.x + Math.sin(Dg.yaw) * 0.35, sz = Dg.z + Math.cos(Dg.yaw) * 0.35;
        d.particles?.burst('spray', tmp.set(sx, W.surface + 0.05, sz), mode === 'swim' ? 4 : 3, { speed: 1, up: 1.2, spread: 0.3 });
        d.swimFx?.(sx, sz, W.surface, mode === 'swim' ? 3 : 2, mode === 'swim' ? 0.5 : 0.3);
        if (mode === 'swim') d.sfx?.at(Dg.x, Dg.z).swimStroke238?.(0.45, false, false);
      }
      if (!Dg.inWater) { Dg.inWater = true; Q7.waterIn++; }
    } else Dg.inWater = false;
    if (T274 && Dg.state === 'home' && st().home) { Dg.want = 0; return; }
    let gl = Math.hypot(fin(Dg.gx) - x0, fin(Dg.gz) - z0), got = gl > 1e-3 ? ((fin(Dg.gx) - x0) * Dg.vx + (fin(Dg.gz) - z0) * Dg.vz) / gl : 0;
    if (T271 && gl <= 1.2 && Dg.state === 'heel') {
      const hx = H.x - x0, hz = H.z - z0, hl = Math.hypot(hx, hz);
      if (hl > DG.heel + 2) { gl = hl; got = (hx * Dg.vx + hz * Dg.vz) / hl; Dg.gx = H.x; Dg.gz = H.z; }
    }
    Dg.hopCool = Math.max(0, fin(Dg.hopCool) - dt);
    let net8 = false;
    if (T271) {
      Dg.n8T = fin(Dg.n8T) + dt; Dg.n8W = Math.max(fin(Dg.n8W), gl > 1.2 && Dg.hopCool <= 0 ? Dg.want : 0);
      if (Dg.n8T >= 1) {
        net8 = Dg.n8W >= HOUND271.stuckWant && Number.isFinite(Dg.n8D) && Dg.n8D - gl < HOUND271.stuckNet && gl > 1.2;
        Dg.n8T = 0; Dg.n8W = 0; Dg.n8D = gl;
      }
    }
    if (Dg.hopT < 0 && (net8 || stuck270(Q7.stuck, dt, gl > 1.2 && Dg.hopCool <= 0 ? Dg.want : 0, got, T271 ? HOUND271.stuckWant : HOUND270.stuck.want))) {
      Q7.stuck.t = 0; Q7.stuckN++;
      if (HOUND273.on && Math.hypot(H.x - x0, H.z - z0) < DG.r + HOUND273.pass.r) { Dg.passT = HOUND273.pass.t; Q7.passes = fin(Q7.passes) + 1; }
      const fx = gl > 1e-3 ? (fin(Dg.gx) - x0) / gl : Math.sin(Dg.yaw), fz = gl > 1e-3 ? (fin(Dg.gz) - z0) / gl : Math.cos(Dg.yaw);
      const c = hopOver270(Dg.x, Dg.z, fx, fz, DG.r, d.colliders || near, ground);
      if (c) { Dg.hopT = 0; Dg.hopCool = 1.5 + 0.5; Dg.yaw = Math.atan2(fx, fz); Dg.hopX = Dg.x; Dg.hopZ = Dg.z; Dg.hopFx = fx; Dg.hopFz = fz; Dg.hopY = Dg.y; Q7.hops++; d.sfx?.at(Dg.x, Dg.z).houndSnuff269?.(0.4); }
      else if (T274 && Dg.state === 'air') { Dg.airSide = -(Dg.airSide || -1); Dg.airAround = HOUND274.airAround; Dg.routeT = 0; Q7.airFlip = fin(Q7.airFlip) + 1; }
      else if (HOUND273.on && (Dg.state === 'cast' || Dg.state === 'sniffOld')) { Dg.side = -Dg.side; Dg.castT = 0; Dg.routeT = 0; Dg.castFar = HOUND273.cast.t; Q7.castFlip = fin(Q7.castFlip) + 1; }
      else if (Dg.routeT <= 0) { Dg.routeT = HOUND270.stuck.route; Dg.routeI = -1; Q7.routes++; }
      else Dg.catchT += HOUND270.stuck.t;
    }
    if (Dg.routeT > 0) Dg.routeT -= dt;
    const K = HOUND270.stuck, dH = Math.hypot(H.x - Dg.x, H.z - Dg.z);
    if (Dg.catchT >= K.catch && (dH > K.far || !inView(Dg.x, Dg.y + 0.4, Dg.z))) {
      let k = cTotal - 1, acc = 0, px = CX[cHead], pz = CZ[cHead];
      while (k > oldest()) { const p = crumb(k - 1); acc += Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; k--; if (acc >= K.near) break; }
      if (cCount >= 2 && !inView(px, ground(px, pz) + 0.4, pz)) { Dg.x = px; Dg.z = pz; Dg.ci = -1; Dg.routeT = 0; Q7.catches++; d.log?.('hound270 caught up out of sight'); }
      Dg.catchT = 0;
    }
    if (got > 0.5) Dg.catchT = Math.max(0, Dg.catchT - dt);
    Dg.want = 0;
  }
  function inView(x, y, z) {
    const cam = d.camera;
    if (!cam) return true;
    cam.getWorldDirection(camV); camP.set(x - cam.position.x, y - cam.position.y, z - cam.position.z);
    const l = camP.length();
    if (l < 1e-3) return true;
    return camP.dot(camV) / l > Math.cos(Math.PI / 180 * 55);
  }
  function hop270(dt) {
    const K = HOUND270.stuck;
    Dg.hopT += dt;
    const u = clamp(Dg.hopT / K.s, 0, 1);
    Dg.x = Dg.hopX + Dg.hopFx * K.len * u; Dg.z = Dg.hopZ + Dg.hopFz * K.len * u;
    const g = ground(Dg.x, Dg.z);
    Dg.y = Math.max(g, Dg.hopY + (g - Dg.hopY) * u) + Math.sin(Math.PI * u) * K.up;
    play('run', 1.4);
    if (u >= 1) { Dg.hopT = -1; pos.set(Dg.x, 0, Dg.z); resolveCircle(pos, DG.r, d.colliders || near, true); Dg.x = pos.x; Dg.z = pos.z; d.particles?.burst('leaf', tmp.set(Dg.x, Dg.y + 0.1, Dg.z), 4, { speed: 1.2, up: 1, spread: 0.4 }); }
  }
  const dropsLeft = () => { const g = G && G.loot; if (!Array.isArray(g)) return true; return g.some((it) => it && !it.picked && it.to && Math.hypot(fin(it.to.x, 1e9) - Dg.leadX, fin(it.to.z, 1e9) - Dg.leadZ) < 4); };
  function stepBoar(dt) {
    Bo.t += dt;
    Bo.dist = Math.hypot(Bo.x - H.x, Bo.z - H.z);
    const dDog = Math.hypot(Bo.x - Dg.x, Bo.z - Dg.z), dogOut = st().has && (Dg.state !== 'home' && Dg.state !== 'stay' && Dg.state !== 'down' && Dg.state !== 'heel');
    const s = Bo.state;
    let mstate = 'walk';
    if (s === 'bed') {
      mstate = 'stun';
      body.position.set(0, -0.28 * BR.scale, 0); body.rotation.set(0.04, 0, 0);
      pose('LegFL', -1.2); pose('LegFR', -1.2); pose('LegBL', 1.1); pose('LegBR', 1.1); pose('Head', 0.25 + Math.sin(Bo.t * 1.3) * 0.03);
      if (st().has && Dg.state !== 'home' && dDog < BR.dogR) flush(true);
      else if (Bo.dist < BR.flushR && (H.v > 0.9 || Bo.dist < BR.flushR * 0.55)) flush(st().has && Dg.state !== 'home' && Dg.state !== 'stay' && Dg.state !== 'down' && dDog < 15);
    } else if (s === 'run') {
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      if (!stepB(BR.run, dt)) steerB(dt); else Bo.run += BR.run * dt;
      if (T270 && Bo.t > (BR.len / BR.run) * 2.2 && Bo.run <= BR.len) { Bo.run = BR.len + 1; Q7.runStuck++; }
      if (T272) boarMark272();
      if (Bo.run > BR.len) { if (dDog < 14 && dogOut) bayStart(); else { setB('bolt'); } }
      mstate = 'charge';
    } else if (s === 'bolt') {
      body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
      if (!stepB(BR.run * 1.1, dt)) steerB(dt); else Bo.run += BR.run * dt;
      if (T272) boarMark272();
      if (dogOut && dDog < BB.rMax + 0.8 && (Dg.state === 'flush' || Dg.state === 'bay')) bayStart();
      else if (Bo.run > BR.far || Bo.t > 12) { setB('gone'); boar.visible = false; d.log?.('hound269 boar gone'); if (!Bo.bayed) say('猪は森の奥へ逃げ去った'); }
      mstate = 'charge';
    } else if (s === 'bay' || s === 'tellB' || s === 'lunge') {
      body.position.set(0, 0, 0);
      if (!(dogOut || Dg.state === 'hurt' || Dg.state === 'dodge') || dDog > 12) { Bo.noDogT += dt; if (Bo.noDogT > 1.5) { bolt('吠え声が止むと、猪は藪へ逃げ出した'); return finishB(dt, 'charge'); } } else Bo.noDogT = 0;
      if (T270) {
        Bo.bayT = (Bo.bayT || 0) + dt;
        if (Bo.dist < HOUND270.bay.come) Bo.came = true;
        if (!Bo.came && Bo.bayT > HOUND270.bay.give) { Q7.gaveUp++; bolt('吠え止めが長すぎた。猪が犬を振り切って藪へ逃げた'); return finishB(dt, 'charge'); }
      }
      const bfx = Math.sin(Bo.facing), bfz = Math.cos(Bo.facing), rx = (H.x - Bo.x) / Math.max(Bo.dist, 1e-4), rz = (H.z - Bo.z) / Math.max(Bo.dist, 1e-4);
      if (hunter.state !== 'dead' && atSnout269(Bo.dist, bfx, bfz, rx, rz) && s === 'bay') { turnOnHim(); return finishB(dt, 'tell'); }
      if (s === 'bay') {
        turnB(Math.atan2(Dg.x - Bo.x, Dg.z - Bo.z), 3.2, dt);
        pose('Head', 0.18 + Math.sin(Bo.t * 3) * 0.06); body.rotation.set(0.03, 0, 0);
        mstate = 'tell';
        Bo.lungeT -= dt;
        if (Bo.lungeT <= 0) { setB('tellB'); d.sfx?.at(Bo.x, Bo.z).snort(); d.sfx?.at(Bo.x, Bo.z).hoofScrape(); }
      } else if (s === 'tellB') {
        turnB(Math.atan2(Dg.x - Bo.x, Dg.z - Bo.z), 4, dt);
        const k = clamp(Bo.t / BB.tell, 0, 1);
        pose('Head', 0.3 + 0.25 * k); pose('LegFR', Math.sin(Bo.t * 18) * 0.5 - 0.3); body.rotation.set(0.07 * k, 0, 0); body.position.set(0, -0.05 * k, 0);
        if (Bo.t < dt * 1.5) d.particles?.burst('dust', tmp.set(Bo.x + Math.sin(Bo.facing) * 0.4, Bo.y + 0.08, Bo.z + Math.cos(Bo.facing) * 0.4), 6, { speed: 1.8, up: 1.2, spread: 0.6 });
        mstate = 'tell';
        if (Bo.t > BB.tell) { setB('lunge'); Bo.run = 0; Bo.hitOnce = false; tally.lunges++; d.sfx?.at(Bo.x, Bo.z).grunt(); }
      } else {
        const v = 6.5, go = Bo.run < BB.lungeLen;
        if (go && stepB(v, dt)) Bo.run += v * dt;
        pose('Head', -0.4 + Math.min(1, Bo.t / 0.18) * 0.8, Math.sin(Bo.t * 20) * 0.2);
        mstate = 'charge';
        if (!Bo.hitOnce && Bo.t > 0.12) {
          const ddx = Dg.x - Bo.x, ddz = Dg.z - Bo.z, dd = Math.hypot(ddx, ddz), ahead = dd > 1e-3 ? (ddx * Math.sin(Bo.facing) + ddz * Math.cos(Bo.facing)) / dd : 1;
          if (dd < 1.9 && ahead > 0.3 && (Dg.state === 'bay')) {
            Bo.hitOnce = true;
            Dg.dx = ddx / Math.max(dd, 1e-3); Dg.dz = ddz / Math.max(dd, 1e-3);
            if (T270 ? dodge270(Math.random(), Dg.limp, Bo.bayT) : dodge269(Math.random(), Dg.limp)) { const sd = Math.random() < 0.5 ? 1 : -1; const tx = Dg.dx, tz = Dg.dz; Dg.dx = tx * 0.4 + tz * sd; Dg.dz = tz * 0.4 - tx * sd; const l = Math.hypot(Dg.dx, Dg.dz) || 1; Dg.dx /= l; Dg.dz /= l; setD('dodge'); tally.dodges++; }
            else dogStruck();
          }
        }
        if (Bo.t > 0.55) { setB('bay'); Bo.lungeT = (BB.lunge[0] + Math.random() * (BB.lunge[1] - BB.lunge[0])) * (T270 ? lungeK270(Bo.bayT) : 1); }
      }
    } else if (s === 'tellH') {
      turnB(Math.atan2(H.x - Bo.x, H.z - Bo.z), 6, dt);
      const k = clamp(Bo.t / 0.3, 0, 1);
      pose('Head', 0.3 + 0.3 * k); pose('LegFR', Math.sin(Bo.t * 16) * 0.5 - 0.3); body.rotation.set(0.07 * k, 0, 0);
      mstate = 'tell';
      if (hunter.state === 'dead' || Bo.dist > BF.giveUp) { bolt(''); return finishB(dt, 'charge'); }
      if (Bo.t > BF.tell) {
        setB('chargeH'); Bo.cdx = Math.sin(Bo.facing); Bo.cdz = Math.cos(Bo.facing); Bo.run = 0; Bo.hitOnce = false;
        d.sfx?.at(Bo.x, Bo.z).roar?.(0.45, 1.45); d.sfx?.at(Bo.x, Bo.z).hoofPound?.(1);
        d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.1, Bo.z), 10, { speed: 2.4, up: 1, spread: 0.8 });
      }
    } else if (s === 'chargeH') {
      body.rotation.set(0.05, 0, 0); body.position.set(0, 0, 0);
      const nx = Bo.x + Bo.cdx * BF.speed * dt, nz = Bo.z + Bo.cdz * BF.speed * dt;
      if (T272 && !Bo.hitOnce && Math.hypot(H.x - nx, H.z - nz) < BF.hitR + BR.radius) { Bo.hitOnce = true; hurtHim(BF.dmg, true); }
      if (blocked(nx, nz, BR.radius * 0.8, T272 ? HOUND272.thin : 0)) { setB('recH'); d.sfx?.at(nx, nz).tackle(); d.particles?.burst('splinter', tmp.set(nx, Bo.y + 0.5, nz), 8, { speed: 3, up: 2, spread: 0.5 }); d.addFloat?.('よろけた！', tmp2.set(Bo.x, Bo.y + 1.5, Bo.z), ''); }
      else { Bo.x = nx; Bo.z = nz; Bo.run += BF.speed * dt; }
      pose('Head', 0.3);
      mstate = 'charge';
      if (!Bo.hitOnce && Bo.dist < BF.hitR + BR.radius) { Bo.hitOnce = true; hurtHim(BF.dmg, true); }
      if (Bo.run > BF.len) setB('recH');
    } else if (s === 'recH') {
      body.rotation.set(0, 0, 0);
      pose('Head', 0.05);
      mstate = 'recover';
      if (Bo.t > BF.rec) { if (dogOut && dDog < 10) { setB('bay'); Bo.lungeT = 1; } else turnOnHim(); }
    } else if (s === 'dying') {
      body.position.set(0, 0, 0); body.rotation.set(0, 0, Math.sin(Bo.t * 7) * 0.06);
      const v = BR.run * (1 - 0.35 * clamp(Bo.t / 3, 0, 1));
      if (!stepB(v, dt)) steerB(dt); else Bo.run += v * dt;
      pose('Head', 0.35);
      Bo.drip = (Bo.drip || 0) - dt;
      if (Bo.drip <= 0) { Bo.drip = 0.18; d.particles?.burst('blood', tmp.set(Bo.x, Bo.y + 0.45, Bo.z), 2, { speed: 0.6, up: 0.2, spread: 0.3 }); }
      mstate = 'charge';
      if (Bo.run > (C.boar.dyingLen || 17) || Bo.t > 4) { Bo.hp = 0; kill(); if (M8) M8.hit(1, 1, true, tmp.set(Bo.x - Math.sin(Bo.facing), 0, Bo.z - Math.cos(Bo.facing)), Bo.facing, hunter.weaponId); }
    } else if (s === 'dead') {
      Bo.deadT += dt; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
      mstate = 'dead';
      if (M8) { M8.lurch(dt, L8); const nx = Bo.x + L8.x, nz = Bo.z + L8.z; if (!blocked(nx, nz, BR.radius * 0.6)) { Bo.x = nx; Bo.z = nz; } }
      if (Bo.deadT > 40 && Bo.dist > 30) { setB('gone'); boar.visible = false; }
    }
    finishB(dt, mstate);
  }
  function finishB(dt, mstate) {
    if (!Number.isFinite(Bo.x + Bo.z + Bo.facing)) { boarReset(); setB('gone'); return; }
    Bo.y = ground(Bo.x, Bo.z);
    boar.position.set(Bo.x, Bo.y, Bo.z); boar.rotation.y = Bo.facing;
    if (Bo.state !== 'dead' && Bo.state !== 'gone' && Bo.state !== 'off' && hunter.state !== 'dead') {
      const dx = H.x - Bo.x, dz = H.z - Bo.z, dd = Math.hypot(dx, dz), m = BR.radius + 0.4;
      if (dd < m && dd > 1e-3) { hunter.pos.x = Bo.x + dx / dd * m; hunter.pos.z = Bo.z + dz / dd * m; }
    }
    if (M8 && boar.visible) { M8B.x = Bo.x; M8B.y = Bo.y; M8B.z = Bo.z; M8B.facing = Bo.facing; M8B.state = mstate; M8.update(dt, M8B, Bo.hp / BR.hp, Bo.rage); }
  }
  function dogStruck() {
    const S = st();
    S.hp = Math.max(0, S.hp - DG.dmg); S.limp = 1; S.struck++; tally.struck++;
    setD('hurt');
    d.sfx?.at(Dg.x, Dg.z).houndYelp269?.(1.2); d.sfx?.at(Bo.x, Bo.z).tuskSwipe?.();
    d.particles?.burst('hair', tmp.set(Dg.x, Dg.y + 0.4, Dg.z), 8, { speed: 2.5, up: 2, spread: 0.4 });
    d.particles?.burst('blood', tmp, 3, { speed: 2, up: 1.5, spread: 0.3 });
    say(S.hp <= 0 ? 'ハヤテが牙にかけられて倒れた！ そばで F で手当てを' : 'ハヤテが牙にかけられた！ 脚を引きずっている', true);
    d.saveGame?.('hound269 struck');
  }
  const qa = new THREE.Quaternion(), qp = new THREE.Quaternion(), ax = new THREE.Vector3();
  function rotBone(b, wx, wy, wz, ang) {
    if (!b || !b.parent || Math.abs(ang) < 1e-4) return;
    b.parent.getWorldQuaternion(qp); qp.invert();
    ax.set(wx, wy, wz).applyQuaternion(qp).normalize();
    qa.setFromAxisAngle(ax, ang); b.quaternion.premultiply(qa); b.updateMatrixWorld(true);
  }
  const LOOK7 = { x: 0, z: 0 }, MOOD7 = { alert: 0, hurt: 0, tailUp: 0, wag: 0, pant: 0 };
  let pant7 = 0;
  function poseDog270(dt) {
    Dg.pitch += (Dg.pitchT - Dg.pitch) * Math.min(1, dt * 5);
    Dg.wag += (Dg.wagT - Dg.wag) * Math.min(1, dt * 3);
    if (Dg.jaw > 0) Dg.jaw = Math.max(0, Dg.jaw - dt * 6);
    const s = Dg.state, baying = s === 'bay' || s === 'dodge' || s === 'flush';
    let look = null;
    if ((baying || s === 'hurt') && Bo.state !== 'off' && Bo.state !== 'gone') { LOOK7.x = Bo.x; LOOK7.z = Bo.z; look = LOOK7; }
    else if (s === 'lead' || s === 'stay' || s === 'treat' || s === 'home' || (s === 'heel' && Dg.v < 0.3)) { LOOK7.x = H.x; LOOK7.z = H.z; look = LOOK7; }
    else if (s === 'air') { LOOK7.x = Dg.x - O.wx * 5; LOOK7.z = Dg.z - O.wz * 5; look = LOOK7; }
    const hurt = s === 'hurt' || s === 'down' ? 1 : Dg.limp ? 0.35 : 0;
    MOOD7.alert = baying || s === 'air' || s === 'trail' || s === 'cast' ? 1 : s === 'heel' ? 0.3 : 0.15;
    MOOD7.hurt = hurt;
    MOOD7.tailUp = s === 'bay' || s === 'trail' || s === 'air' || s === 'flush' ? 1 : s === 'cast' ? 0.6 : s === 'heel' || s === 'lead' ? 0.3 : 0;
    MOOD7.wag = s === 'home' || s === 'lead' ? 1 : 0;
    pant7 = clamp(pant7 + (Dg.v > 3 || s === 'bay' ? dt / 6 : -dt / 14), 0, 1);
    MOOD7.pant = s === 'bay' && Dg.jaw > 0 ? 0 : pant7;
    BODY.pose(dt, Dg, anim, animRate, look, MOOD7, ground);
  }
  function poseDog(dt) {
    if (trailPaw) {
      const distance = Math.hypot(H.x - Dg.x, H.z - Dg.z);
      const alpha = trailPawOpacity274(distance, st().has, Dg.state, O.camp, hunter.state, d.quiet?.());
      trailPaw.visible = alpha > 0;
      trailPaw.material.opacity = alpha;
    }
    if (BODY) { poseDog270(dt); return; }
    for (const n in act) { WT[n] = n === anim ? 1 : 0; W[n] += (WT[n] - W[n]) * Math.min(1, dt * 8); act[n].setEffectiveWeight(W[n]); }
    if (act[anim]) act[anim].timeScale = animRate * (Dg.limp && (anim === 'walk' || anim === 'run') ? 0.85 : 1);
    mixer.update(dt);
    root.position.set(Dg.x, Dg.y, Dg.z); root.rotation.y = Dg.yaw;
    if (Dg.limp && Dg.v > 0.3) root.position.y -= Math.max(0, Math.sin(Dg.t * 9)) * 0.03;
    root.updateMatrixWorld(true);
    const rx = Math.cos(Dg.yaw), rz = -Math.sin(Dg.yaw);
    Dg.pitch += (Dg.pitchT - Dg.pitch) * Math.min(1, dt * 5);
    const bob = Dg.state === 'trail' || Dg.state === 'cast' ? Math.sin(Dg.t * 11) * 0.06 : 0;
    rotBone(BN.neck, rx, 0, rz, Dg.pitch * 0.6 + bob);
    rotBone(BN.head, rx, 0, rz, Dg.pitch * 0.4);
    if (Dg.jaw > 0) { Dg.jaw = Math.max(0, Dg.jaw - dt * 6); rotBone(BN.jaw, rx, 0, rz, -0.35 * Math.sin(Math.PI * Dg.jaw)); }
    Dg.wag += (Dg.wagT - Dg.wag) * Math.min(1, dt * 3);
    rotBone(BN.tail, 0, 1, 0, Math.sin(Dg.t * 13) * 0.45 * Dg.wag);
    if (Dg.limp) rotBone(BN.legL, rx, 0, rz, 0.7 + (Dg.v > 0.3 ? Math.max(0, Math.sin(Dg.t * 9 + 1)) * 0.3 : 0));
  }
  function canTreat() {
    const S = st();
    if (!S.has || (Dg.state === 'home' && !(T274 && S.home)) || Dg.state === 'treat') return false;
    if (!(S.limp || S.hp < DG.hp)) return false;
    if (Math.hypot(H.x - Dg.x, H.z - Dg.z) > C.treat.r) return false;
    if ((Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge' || Bo.state === 'tellH' || Bo.state === 'chargeH' || Bo.state === 'recH') && Bo.dist < C.treat.quiet) return false;
    return true;
  }
  function interact() {
    if (!canTreat()) return false;
    setD('treat');
    if (hunter.startFish223 && hunter.state === 'move') hunter.startFish223(Math.atan2(Dg.x - H.x, Dg.z - H.z), 'set264');
    d.sfx?.at(Dg.x, Dg.z).houndWhine269?.(0.7);
    return true;
  }
  const prompt = () => (canTreat() ? '<kbd>F</kbd> ハヤテの傷を手当てする' : '');
  function talk() {
    if (returning) return { lines: ['ハヤテはまだ戻る途中だ。途中で会えたら、そばで F を押して傷を縛ってやれ。'] };
    const S = st(), hurt = S.has && (S.limp || S.hp < DG.hp);
    const lines = genzoLines269(S, hurt);
    if (T274 && S.has && S.home) lines.unshift('ハヤテが一頭で、脚を引きずって門から戻ってきたぞ。倒れた犬は置いていくな。迎えに行けば、そこで手当てできた。');
    if (!S.has) {
      S.has = 1; S.hp = DG.hp; S.limp = 0; setD('heel'); Dg.ci = -1;
      d.banner?.('猟犬ハヤテ', 'K 行け ・ L 待て ・ N 呼ぶ。傷を負ったら F で手当て');
      const m = d.map && d.map(); if (m && m.addMark) m.addMark('hound269:kennel', C.kennel.at[0], C.kennel.at[1], 'hound269');
      d.saveGame?.('hound269 taken');
    } else if (hurt) {
      S.hp = DG.hp; S.limp = 0; S.treated++; if (Dg.state === 'down' || (T274 && S.home)) setD('heel'); S.home = 0;
      d.saveGame?.('hound269 genzo treated');
    }
    return { lines };
  }
  const doc = typeof document !== 'undefined' ? document : null;
  const panel = doc ? doc.createElement('div') : null;
  let pArrow = null, pText = null, lastDeg = 999, lastText = '';
  if (panel) {
    panel.id = 'hound269panel';
    panel.style.cssText = 'position:fixed;right:18px;top:250px;width:150px;padding:6px 8px 5px;color:#efe6d4;font:12px/1.45 sans-serif;background:rgba(10,10,8,.42);border-radius:8px;display:none;z-index:6;pointer-events:none';
    panel.innerHTML = '<div style="display:flex;align-items:center;gap:6px"><svg viewBox="-24 -24 48 48" width="30" height="30"><circle r="21" fill="none" stroke="rgba(239,230,212,.35)" stroke-width="2"/><g id="hound269arrow"><path d="M0 -17 L8 -2 L2.6 -4 L2.6 15 L-2.6 15 L-2.6 -4 L-8 -2 Z" fill="#cfe7ff" stroke="#1a2a3a" stroke-width="1"/></g></svg><b>ハヤテ</b></div><div id="hound269t"></div><div style="opacity:.8;margin-top:2px"><kbd>K</kbd>行け <kbd>L</kbd>待て <kbd>N</kbd>呼ぶ</div>';
    doc.body.appendChild(panel);
    pArrow = panel.querySelector('#hound269arrow'); pText = panel.querySelector('#hound269t');
  }
  const earEl = doc ? doc.createElement('div') : null;
  const EAR = { t: 0, deg: 999, on: false, shown: 0 };
  if (earEl) {
    earEl.id = 'hound269ear';
    earEl.style.cssText = 'position:fixed;left:50%;top:84px;width:64px;height:64px;margin-left:-32px;display:none;z-index:6;pointer-events:none;opacity:.9';
    earEl.innerHTML = '<svg viewBox="-32 -32 64 64" width="64" height="64"><g id="hound269earA"><path d="M0 -28 L7 -17 L-7 -17 Z" fill="#ffd27a" stroke="#3a2a10" stroke-width="1.2"/></g><circle r="13" fill="rgba(10,10,8,.5)"/><text y="5" text-anchor="middle" font-size="14" fill="#ffd27a">吠</text></svg>';
    doc.body.appendChild(earEl);
  }
  const camDir = new THREE.Vector3();
  const DOING = { home: '', heel: '足元についている', stay: '座って待っている', cast: '地面を嗅いで探している', sniffOld: '古い足跡を嗅いでいる', trail: '新しい足跡を追っている',
    air: '顔を上げて風の匂いを追っている', flush: '猪へ走っている', bay: '猪を吠え止めている', dodge: '牙をかわした', hurt: '牙にかけられた', down: '倒れて動けない', treat: '手当てを受けている', lead: '獲物のところへ案内している' };
  function hud() {
    if (!panel) return;
    const S = st(), show = S.has && hunter.state !== 'dead' && !(d.quiet && d.quiet());
    panel.style.display = show ? 'block' : 'none';
    if (!show) return;
    d.camera.getWorldDirection(camDir);
    const fl = Math.hypot(camDir.x, camDir.z) || 1, fx = camDir.x / fl, fz = camDir.z / fl;
    const sx = -O.wx * fz + O.wz * fx, sy = O.wx * fx + O.wz * fz;
    const deg = Math.round(Math.atan2(sx, sy) * 180 / Math.PI);
    if (deg !== lastDeg && pArrow) { lastDeg = deg; pArrow.setAttribute('transform', 'rotate(' + deg + ')'); }
    const tire = T270 && Dg.state === 'bay' && Bo.bayed ? tired270(Bo.bayT) : 0;
    const doing = returning ? '犬小屋へ戻っている（そばで F で手当て）' : T274 && S.home && Dg.state === 'home' ? '犬小屋で傷を休めている（源三か F で手当て）' : T274 && Dg.state === 'down' ? '倒れて動けない<br><span style="color:#ff9a7a">迎えに戻れ（地図の「犬」）</span>' : DOING[Dg.state] || '';
    const t = doing + (S.limp ? '<br><span style="color:#ff9a7a">脚を引きずっている</span>' : '') + (tire > 0.66 ? '<br><span style="color:#ffb27a">息が上がっている。急げ</span>' : tire > 0.2 ? '<br><span style="opacity:.85">息が荒くなってきた</span>' : '') + (BODY && BODY.S.mode === 'swim' ? '<br>泳いでいる' : '');
    const warning = T274 && !O.camp && Dg.state !== 'home' ? houndWarning274(H, fx, fz, G.huntActive && d.beast?.(), Bo, O.hitLeft > 0 ? O.hitSource : '') : '';
    const text = warning ? '<b style="color:#ffb27a">' + warning + '</b><br>' + t : t;
    if (text !== lastText && pText) { lastText = text; pText.innerHTML = text; }
  }
  function ear(dt) {
    if (!earEl) return;
    EAR.t -= dt;
    const dH = Math.hypot(Dg.x - H.x, Dg.z - H.z);
    const on = EAR.t > 0 && dH > C.ear.r && st().has && !(d.quiet && d.quiet()) && (!T270 || HOUND270.arrow);
    if (on !== EAR.on) { EAR.on = on; earEl.style.display = on ? 'block' : 'none'; if (on) EAR.shown++; }
    if (!on) return;
    d.camera.getWorldDirection(camDir);
    const a = Math.atan2(Dg.x - H.x, Dg.z - H.z) - Math.atan2(camDir.x, camDir.z);
    const deg = Math.round(-wrap(a) * 180 / Math.PI);
    if (deg !== EAR.deg) { EAR.deg = deg; const g = earEl.querySelector('#hound269earA'); if (g) g.setAttribute('transform', 'rotate(' + deg + ')'); }
  }
  const objF = { text: '', target: null, label: '' }, wayV = new THREE.Vector3(C.area.way[0], 0, C.area.way[1]);
  const downV4 = new THREE.Vector3(), kennelV4 = new THREE.Vector3(C.home[0], 0, C.home[1]);
  let objKey = '';
  function objective() {
    const S = st();
    if (!S.has || hunter.state === 'dead') return null;
    const b = Bo.state;
    let key = '';
    if (returning) {
      downV4.set(Dg.x, Dg.y, Dg.z);
      if (objKey !== 'returning') { objKey = 'returning'; objF.text = 'ハヤテが犬小屋へ戻っている' + sm('途中でもそばで F で手当てできる'); }
      objF.target = downV4; objF.label = 'ハヤテ'; return objF;
    }
    if (T274 && Dg.state === 'down') {
      key = Math.hypot(Dg.x - H.x, Dg.z - H.z) > 6 ? 'downFar' : 'down';
      if (key === 'downFar') { downV4.set(Dg.x, Dg.y, Dg.z); if (objKey !== key) { objKey = key; objF.text = 'ハヤテが倒れている。迎えに戻れ' + sm('地図の「犬」の印と矢印の先。そばで F で手当てする。置いていけば、傷を引きずって一頭で拠点へ戻る'); } objF.target = downV4; objF.label = 'ハヤテ'; return objF; }
    } else if (T274 && S.home && Dg.state === 'home' && Math.hypot(C.home[0] - H.x, C.home[1] - H.z) < 30) {
      key = 'kennel';
      if (objKey !== key) { objKey = key; objF.text = 'ハヤテが犬小屋で傷を休めている' + sm('源三に話すか、そばで F で手当てすると、また連れて行ける'); }
      objF.target = kennelV4; objF.label = '犬小屋'; return objF;
    } else if (Dg.state === 'down') key = 'down';
    else if (b === 'bay' || b === 'tellB' || b === 'lunge') key = Bo.dist < 14 ? 'bayNear' : 'bayFar';
    else if (b === 'tellH' || b === 'chargeH' || b === 'recH') key = 'turned';
    else if (Dg.state === 'lead') key = 'lead';
    else if (Dg.state === 'trail' || Dg.state === 'air') key = 'trail';
    else if (b === 'bed' && !due269(G.quest231)) return null;
    else if (b === 'bed') key = O.camp ? 'go' : 'search';
    else return null;
    if (key !== objKey) {
      objKey = key; objF.target = null; objF.label = '';
      if (key === 'down') objF.text = 'ハヤテが倒れた' + sm('そばで F を押して手当てする');
      else if (key === 'bayFar') objF.text = '吠え声のほうへ！' + sm('ハヤテが猪を吠え止めている。画面上の「吠」が向きを示す');
      else if (key === 'bayNear') objF.text = '吠え止め！ 猪は犬に向いている' + sm('猪の横か後ろから溜めて斬れ（1.5倍）。正面に立つと向かってくる');
      else if (key === 'turned') objF.text = '猪がこちらへ向いた' + sm('前脚で土を掻いたら突進。横へかわせ。ハヤテが尻に噛みつけば犬へ向き直る');
      else if (key === 'lead') objF.text = 'ハヤテが獲物へ案内している' + sm('吠え声のするほうへ。素材を拾う');
      else if (key === 'trail') objF.text = 'ハヤテが匂いを追っている' + sm('遅れずについていけ');
      else if (key === 'go') { objF.text = '猟犬の吠え止め猟' + sm('門を出て森の道へ。K でハヤテを放す'); objF.target = wayV; objF.label = '森の道'; }
      else objF.text = '猟犬の吠え止め猟' + sm('森の道を歩き、K でハヤテを放す。風下なら顔を上げて匂いを拾う');
    }
    return objF;
  }
  function chain(b0) {
    if (!b0 || b0.__hound269) return;
    b0.__hound269 = true;
    const b = { swing: b0.swing, update: b0.update, objective: b0.objective };
    b0.swing = (charge, reach, opt) => b.swing(charge, reach, opt) || swing(charge, reach);
    b0.update = (dt) => { b.update(dt); update(dt); };
    b0.objective = (l) => objective(l) || b.objective(l);
  }
  function load() {
    O.hitLeft = 0;
    O.outN = -1; boarReset(); cCount = 0; Dg.ci = -1; Dg.hopT = -1; Dg.routeT = 0; Dg.catchT = 0;
    const S = st();
    returning = null;
    if (T274) { O.loaded = true; Dg.downT = 0; }
    if (T274 && S.has && S.hp <= 0) { S.home = 1; S.hp = HOUND274.home.hp; S.limp = 1; }
    if (T274 && S.has && S.home) { Dg.x = C.home[0]; Dg.z = C.home[1]; setD('home'); }
    else if (S.has) { Dg.x = hunter.pos.x - Math.sin(hunter.facing || 0) * 2; Dg.z = hunter.pos.z - Math.cos(hunter.facing || 0) * 2; pos.set(Dg.x, 0, Dg.z); resolveCircle(pos, DG.r, d.colliders || near, true); Dg.x = pos.x; Dg.z = pos.z; setD(S.hp <= 0 ? 'down' : 'heel'); }
    else { Dg.x = C.home[0]; Dg.z = C.home[1]; setD('home'); }
  }
  let tr7 = null;
  const TRD = [], TRM = new THREE.Matrix4(), TRW = new THREE.Matrix4(), TRP = new THREE.Vector3(), TRQ = new THREE.Quaternion(), TRS = new THREE.Vector3();
  function trampleIndex() {
    tr7 = { mesh: [], idx: [], x: [], z: [], done: [], n: 0, t: 0 };
    const plant = /^(Grass Blades|Fern Fronds|Undergrowth Leaves)$/;
    d.scene.traverse((o) => {
      if (!o.isInstancedMesh || o === root || o.parent === root) return;
      const mn = Array.isArray(o.material) ? o.material[0] && o.material[0].name : o.material && o.material.name;
      if (!plant.test(mn || '')) return;
      o.updateWorldMatrix(true, false);
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, TRM); TRW.multiplyMatrices(o.matrixWorld, TRM); TRP.setFromMatrixPosition(TRW);
        if (Math.hypot(TRP.x - C.area.c[0], TRP.z - C.area.c[1]) > C.area.r + 12) continue;
        tr7.mesh.push(o); tr7.idx.push(i); tr7.x.push(TRP.x); tr7.z.push(TRP.z); tr7.done.push(0);
      }
    });
  }
  function trample(dt) {
    if (!tr7) trampleIndex();
    tr7.t -= dt;
    if (tr7.t > 0) return;
    tr7.t = 0.3;
    const T = HOUND270.trample, dirty = TRD; dirty.length = 0;
    const rb = T274 ? HOUND274.trample.boar : T.boar, rd = T274 ? HOUND274.trample.dog : T.dog;
    for (let k = 0; k < tr7.x.length; k++) {
      if (tr7.done[k]) continue;
      const bx = tr7.x[k] - Bo.x, bz = tr7.z[k] - Bo.z, gx = tr7.x[k] - Dg.x, gz = tr7.z[k] - Dg.z;
      if (bx * bx + bz * bz > rb * rb && gx * gx + gz * gz > rd * rd) continue;
      const o = tr7.mesh[k], i = tr7.idx[k];
      if (T274) { orig274(k); TRM.fromArray(P4.m, k * 16); if (P4.on[k]) { P4.on[k] = 0; P4.n--; } } else o.getMatrixAt(i, TRM);
      TRM.decompose(TRP, TRQ, TRS);
      TRS.set(TRS.x * T.spread, TRS.y * T.flat, TRS.z * T.spread);
      TRM.compose(TRP, TRQ, TRS); o.setMatrixAt(i, TRM);
      tr7.done[k] = 1; tr7.n++; if (dirty.indexOf(o) < 0) dirty.push(o);
    }
    for (const o of dirty) o.instanceMatrix.needsUpdate = true;
    Q7.trampled = tr7.n;
  }
  let P4 = null;
  function orig274(k) {
    if (!P4) { const N = tr7.x.length; P4 = { m: new Float32Array(N * 16), has: new Uint8Array(N), on: new Uint8Array(N), last: new Float32Array(N), n: 0, t: 0, clock: 0, parts: 0, lines: 0 }; }
    if (!P4.has[k]) { tr7.mesh[k].getMatrixAt(tr7.idx[k], TRM); TRM.toArray(P4.m, k * 16); P4.has[k] = 1; }
  }
  const bayish4 = () => Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge' || Bo.state === 'tellH' || Bo.state === 'chargeH' || Bo.state === 'recH';
  function part274(dt) {
    const baying = st().has && boar.visible && bayish4() && Bo.dist < 30 && hunter.state !== 'dead';
    if (!baying && !(P4 && P4.n > 0)) return;
    if (!tr7) trampleIndex();
    if (!tr7.x.length) return;
    orig274(0);
    P4.clock += dt; P4.t -= dt;
    if (P4.t > 0) return;
    const P = HOUND274.part; P4.t = P.every;
    const cp = d.camera.position, cx = cp.x, cz = cp.z, dirty = TRD; dirty.length = 0;
    if (baying) P4.lines++;
    for (let k = 0; k < tr7.x.length; k++) {
      if (tr7.done[k]) continue;
      const x = tr7.x[k], z = tr7.z[k];
      const on = baying && (onLine274(x, z, cx, cz, Dg.x, Dg.z, P.line, P.near, P.past) || onLine274(x, z, cx, cz, Bo.x, Bo.z, P.line, P.near, P.past));
      const o = tr7.mesh[k], i = tr7.idx[k];
      if (on) {
        P4.last[k] = P4.clock;
        if (P4.on[k]) continue;
        orig274(k); TRM.fromArray(P4.m, k * 16); TRM.decompose(TRP, TRQ, TRS);
        TRS.set(TRS.x * P.spread, TRS.y * P.flat, TRS.z * P.spread); TRM.compose(TRP, TRQ, TRS); o.setMatrixAt(i, TRM);
        P4.on[k] = 1; P4.n++; P4.parts++;
      } else if (P4.on[k] && P4.clock - P4.last[k] > P.back) {
        TRM.fromArray(P4.m, k * 16); o.setMatrixAt(i, TRM); P4.on[k] = 0; P4.n--;
      } else continue;
      if (dirty.indexOf(o) < 0) dirty.push(o);
    }
    for (const o of dirty) o.instanceMatrix.needsUpdate = true;
  }
  function rimTick274(dt) {
    if (!COATS4.length) return;
    const s = Dg.state, on = st().has && (s === 'bay' || s === 'dodge' || s === 'hurt' || s === 'flush' || s === 'trail' || s === 'air' || s === 'lead' || s === 'down');
    RIM4.k += clamp((on ? 1 : 0) - RIM4.k, -HOUND274.rim.rate * dt, HOUND274.rim.rate * dt);
    if (Math.abs(RIM4.k - RIM4.set) < 0.01) return;
    RIM4.set = RIM4.k;
    const r = rim274(RIM4.k, RIM4.base);
    for (const m of COATS4) { m.sheen = r.sheen; m.sheenRoughness = r.sheenRough; m.sheenColor.copy(RIM4.c0).lerp(RIM4.c1, RIM4.k); }
  }
  const GATE4 = [1.5, 15.5];
  let mark4 = false;
  function left274(S, dt) {
    const down = S.has && Dg.state === 'down';
    if (down !== mark4) { mark4 = down; const m = d.map && d.map(); if (m && m.touch) m.touch(); }
    if (!down) { Dg.downT = 0; return; }
    Dg.downT = fin(Dg.downT) + dt;
    if (!homeDue274(Dg.downT, Math.hypot(H.x - Dg.x, H.z - Dg.z), O.camp)) return;
    S.home = 1; S.hp = HOUND274.home.hp; S.limp = 1; Dg.downT = 0; tally.home274 = (tally.home274 || 0) + 1;
    Dg.ci = -1; Dg.hopT = -1; Dg.routeT = Dg.catchT = Dg.avoid = Dg.spd = 0;
    setD('home');
    startLeg274(Dg.z > GATE4[1] ? GATE4 : C.home);
    say('ハヤテが脚を引きずって犬小屋へ戻り始めた。途中でもそばで F で手当てできる', true);
    d.saveGame?.('hound274 home', { sync: false });
  }
  function startLeg274(goal, tries = 0) {
    returning = { goal, tries, route: returnRoute274(Dg.x, Dg.z, goal, d.colliders || near, tries > 0),
      x: Dg.x, z: Dg.z, elapsed: 0 };
  }
  function walkHome274(dt) {
    const leg = returning, [x, z] = leg.goal;
    const dist = Math.hypot(x - Dg.x, z - Dg.z);
    if (leg.goal === GATE4 && dist < 1.25) {
      startLeg274(C.home);
      return Infinity;
    }
    if (leg.goal === C.home && dist < 0.4) {
      returning = null;
      say('ハヤテが犬小屋に戻った。源三に話すか、そばで F で手当てを', true);
      d.log?.('hound274 the downed dog went home');
      return dist;
    }
    const aim = leg.route(Dg.x, Dg.z);
    if (!aim) return Infinity;
    if (aim.extend) { startLeg274(leg.goal); return Infinity; }
    if (dist < 1) goTo(x, z, DG.walk, 0.15);
    else goTo(aim.tx, aim.tz, DG.trot, 0);
    leg.elapsed += dt;
    if (leg.elapsed > 2) {
      if (Math.hypot(Dg.x - leg.x, Dg.z - leg.z) >= 0.5) { leg.elapsed = 0; leg.tries = 0; leg.x = Dg.x; leg.z = Dg.z; }
      else if (leg.tries < 3 || Math.hypot(H.x - Dg.x, H.z - Dg.z) < 25) startLeg274(leg.goal, leg.tries + 1);
      else { Dg.x = leg.goal[0]; Dg.z = leg.goal[1]; Dg.lastX = Dg.x; Dg.lastZ = Dg.z; leg.elapsed = 0; leg.tries = 0; leg.x = Dg.x; leg.z = Dg.z; }
    }
    return dist;
  }
  const mapMarks = () => { const m = T274 ? downMark274(st(), Dg.x, Dg.z, Dg.state === 'down') : null; return m ? [m] : null; };
  let lens7 = null;
  const HB7 = { x: 0, z: 0, y: 0 }, BB7 = { x: 0, z: 0, y: 0 }, GB7 = { x: 0, z: 0, y: 0 };
  function lens(cam, dt) {
    if (!T270 || !st().has) return;
    const baying = boar.visible && (Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge') && hunter.state !== 'dead' && (Dg.state === 'bay' || Dg.state === 'dodge' || Dg.state === 'flush');
    if (!baying && !Q7.view.on) return;
    if (!lens7) {
      lens7 = [];
      for (const c of near) {
        if (!(c.r > 0.04) || c.npc || c.hound269) continue;
        const g0 = ground(c.x, c.z), top = Number.isFinite(c.top238) ? c.top238 : c.rock ? g0 + clamp(c.r * 1.55, 0.45, 2.2) : c.low ? (Number.isFinite(c.top) ? c.top : g0 + clamp(c.r * 1.2, 0.3, 1.0)) : Infinity;
        lens7.push({ x: c.x, z: c.z, r: c.r, top });
        if (!T271 && c.thin && c.r < 0.3 && !c.low) lens7.push({ x: c.x, z: c.z, r: HOUND270.view.crown.r, bot: g0 + HOUND270.view.crown.bot, top: Infinity });
      }
    }
    HB7.x = H.x; HB7.z = H.z; HB7.y = fin(hunter.pos.y); BB7.x = Bo.x; BB7.z = Bo.z; BB7.y = Bo.y; GB7.x = Dg.x; GB7.z = Dg.z; GB7.y = Dg.y;
    if (Bo.state === 'tellB' && Bo.t < dt * 1.5) Q7.view.key++;
    bayLens270(cam, dt, Q7.view, HB7, BB7, GB7, lens7, baying);
  }
  const SL1 = [new THREE.Vector3(), new THREE.Vector3()], SL0 = [];
  function sight() {
    if (!T271 || !st().has || !boar.visible) return null;
    const baying = (Bo.state === 'bay' || Bo.state === 'tellB' || Bo.state === 'lunge' || Bo.state === 'tellH' || Bo.state === 'charge') && (Dg.state === 'bay' || Dg.state === 'dodge' || Dg.state === 'flush' || Dg.state === 'hurt');
    if (!baying || Math.hypot(Bo.x - H.x, Bo.z - H.z) > HOUND271.sight.near) return SL0;
    SL1[0].set(Dg.x, Dg.y + HOUND271.sight.dogUp, Dg.z); SL1[1].set(Bo.x, Bo.y + HOUND271.sight.boarUp, Bo.z);
    Q8.sightN++;
    return SL1;
  }
  const info = () => ({
    dog: { state: Dg.state, x: +Dg.x.toFixed(2), z: +Dg.z.toFixed(2), v: +Dg.v.toFixed(2), anim, pitch: +Dg.pitch.toFixed(2), hp: st().hp, limp: !!st().limp, s: +Dg.s.toFixed(2), read: { ...Dg.read } },
    boar: { state: Bo.state, x: +Bo.x.toFixed(2), z: +Bo.z.toFixed(2), hp: Bo.hp, bayed: Bo.bayed, dist: +Bo.dist.toFixed(1), facing: +Bo.facing.toFixed(2) },
    outing: { n: O.outN, bed: O.bed, flushed: O.flushed, camp: O.camp, wind: [+O.wx.toFixed(3), +O.wz.toFixed(3)] },
    dt: +dt0.toFixed(4), rec: { ...st() }, tally: JSON.parse(JSON.stringify(tally)), crumbs: cCount, ear: { on: EAR.on, shown: EAR.shown }, kennel: !!kennel, young: !!young, motion: !!M8,
    h270: T270 ? { body: BODY ? BODY.info() : null, q: { ...Q7, stuck: +Q7.stuck.t.toFixed(2), view: { ...Q7.view, out: undefined, yaw: +Q7.view.yaw.toFixed(3), pitch: +Q7.view.pitch.toFixed(3) } }, bayT: +fin(Bo.bayT).toFixed(1), came: !!Bo.came, hop: Dg.hopT, routeT: +Dg.routeT.toFixed(1), catchT: +fin(Dg.catchT).toFixed(2), want: +fin(Dg.want).toFixed(2), y: +Dg.y.toFixed(3), waterK: +Dg.waterK.toFixed(2), arrow: HOUND270.arrow } : null,
  });
  const api = {
    update, swing, chain, interact, prompt, objective, info, load, talk, command, tally, root, boar, kennel, lens, sight,
    mapMarks,
    forestHitLabel274(dmg) {
      if (!T274 || O.camp || Dg.state === 'home' || !st().has) return '-' + dmg;
      O.hitSource = '森の猪の一撃'; O.hitLeft = 1.5;
      return '森の猪 -' + dmg;
    },
    get dogAt() { return { x: Dg.x, z: Dg.z }; },
    get q274() { return T274 ? { parted: P4 ? P4.n : 0, parts: P4 ? P4.parts : 0, lines: P4 ? P4.lines : 0, trampled: tr7 ? tr7.n : 0, plants: tr7 ? tr7.x.length : 0, rim: +RIM4.k.toFixed(2), sheen: COATS4[0] ? +COATS4[0].sheen.toFixed(2) : null, returning: !!returning, downT: +fin(Dg.downT).toFixed(1), home: st().home, loaded: !!O.loaded, camp: O.camp } : null; },
    get q271() { return T271 ? { ...Q8, body: BODY && BODY.q271 ? BODY.q271() : null } : null; },
    get toes270() { return BODY ? BODY.toes : []; },
    face(yaw) { Dg.yaw = yaw; },
    get npc() { return C.npc; },
    put(x, z) { Dg.x = x; Dg.z = z; pos.set(x, 0, z); Dg.ci = -1; Dg.hopT = -1; Dg.lastX = x; Dg.lastZ = z; },
    bed(id) { if (BEDS269[id]) { st().outing = Math.max(0, st().outing); O.bed = id; O.len = lineLen269(BEDS269[id].track); const b = BEDS269[id]; boarReset(); Bo.x = b.at[0]; Bo.z = b.at[1]; lineAt269(b.track, O.len, AT); Bo.facing = Math.atan2(-AT.dx, -AT.dz); setB('bed'); boar.visible = true; Dg.read = {}; } return O.bed; },
    hurtForQa() { if (st().has) { Dg.dx = 1; Dg.dz = 0; dogStruck(); } return st(); },
    give() { const S = st(); S.has = 1; S.hp = DG.hp; S.limp = 0; setD('heel'); return S; },
    around(x, z, r = 5) { return (d.colliders || []).filter((c) => c && Math.hypot(c.x - x, c.z - z) < r + c.r).map((c) => ({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), r: +c.r.toFixed(2), line: !!c.line, k: Object.keys(c).filter((k) => c[k] === true).join(',') })); },
    catchProbe() { const K = HOUND270.stuck; let k = cTotal - 1, acc = 0, px = CX[cHead], pz = CZ[cHead]; while (k > oldest()) { const p = crumb(k - 1); acc += Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; k--; if (acc >= K.near) break; } return { px: +px.toFixed(1), pz: +pz.toFixed(1), acc: +acc.toFixed(1), spotSeen: inView(px, ground(px, pz) + 0.4, pz), dogSeen: inView(Dg.x, Dg.y + 0.4, Dg.z), dH: +Math.hypot(H.x - Dg.x, H.z - Dg.z).toFixed(1), crumbs: cCount }; },
    get dogState() { return Dg.state; }, get boarState() { return Bo.state; },
  };
  if (typeof window !== 'undefined') window.__hound269 = api;
  return api;
}
