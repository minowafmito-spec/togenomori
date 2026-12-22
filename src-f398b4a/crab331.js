import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { BEAST, WEAPONS, swingDamage, hitstopFor, traitOf } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { SOURCE } from './craft.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, graceState223, graceStart223, graceHolds223, signHeld225 } from './boss223.js';
import { firstHeld235 } from './qafix235.js';
import { QUALITY } from './quality.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { atHome299 } from './home299.js';
import { wetMaterials } from './weather.js';
import { SEA329, TIDE329, rockAt329, surface329 } from './sea329.js';
import { CRAB331, CRAB331_IDS, CRAB331_SOURCE, drops331, clean331, open331, window331, left331, pick331, tell331, harm331, plate331, zoneMul331, deflects331, broke331, flips331, dropSpots331, turn333, settle333, plant333 } from './crab331-data.js';
import { SEAFIN333, boilAdd333, boilStep333, boilClear333, ring333 } from './seafin333.js';
import { SEAFIN335, meat335 } from './seafin335-data.js';
import { COOK286 } from './cook286-data.js';
import { SEAFIN336 } from './seafin336-data.js';
import { SAND344, moundGeo344, moundMat344, holePaint344 } from './sand344.js';
if (CRAB331.on) Object.assign(SOURCE, CRAB331_SOURCE);
const F333 = SEAFIN333.on, B3 = SEAFIN333.burrow, R3 = SEAFIN333.ring, AFTER333 = new Set(CRAB331.face333.after);
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sm = (t) => `<small>${t}</small>`;
const UP = new THREE.Vector3(0, 1, 0);
async function loadModel() {
  try {
    const res = await fetch('assets/models/crab.glb?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    return buf.byteLength < 20 ? null : (await new GLTFLoader().parseAsync(buf, 'assets/models/')).scene;
  } catch (e) { console.info('[crab331] model not used: ' + (e && e.message)); return null; }
}
function islands(g) {
  const P = g.attributes.position, n = P.count, par = new Int32Array(n);
  for (let i = 0; i < n; i++) par[i] = i;
  const f = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  const u = (a, b) => { a = f(a); b = f(b); if (a !== b) par[a] = b; };
  const I = g.index;
  if (I) for (let t = 0; t + 2 < I.count; t += 3) { u(I.getX(t), I.getX(t + 1)); u(I.getX(t + 1), I.getX(t + 2)); }
  else for (let t = 0; t + 2 < n; t += 3) { u(t, t + 1); u(t + 1, t + 2); }
  const key = new Map();
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 1e4) + ',' + Math.round(P.getY(i) * 1e4) + ',' + Math.round(P.getZ(i) * 1e4); const j = key.get(k); if (j === undefined) key.set(k, i); else u(i, j); }
  const out = new Map();
  for (let i = 0; i < n; i++) { const r = f(i); let a = out.get(r); if (!a) out.set(r, (a = [])); a.push(i); }
  return [...out.values()].filter((a) => a.length >= 12);
}
function subGeo(g, verts, off) {
  const map = new Int32Array(g.attributes.position.count).fill(-1);
  for (let i = 0; i < verts.length; i++) map[verts[i]] = i;
  const out = new THREE.BufferGeometry();
  for (const name of Object.keys(g.attributes)) {
    const A = g.attributes[name], k = A.itemSize, arr = new Float32Array(verts.length * k);
    for (let i = 0; i < verts.length; i++) {
      const v = verts[i]; arr[i * k] = A.getX(v);
      if (k > 1) arr[i * k + 1] = A.getY(v); if (k > 2) arr[i * k + 2] = A.getZ(v); if (k > 3) arr[i * k + 3] = A.getW(v);
    }
    if (name === 'position') for (let i = 0; i < verts.length; i++) { arr[i * 3] -= off.x; arr[i * 3 + 1] -= off.y; arr[i * 3 + 2] -= off.z; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, k));
  }
  const I = g.index, idx = [];
  if (I) for (let t = 0; t + 2 < I.count; t += 3) { const a = map[I.getX(t)], b = map[I.getX(t + 1)], c = map[I.getX(t + 2)]; if (a >= 0 && b >= 0 && c >= 0) idx.push(a, b, c); }
  out.setIndex(idx); out.computeBoundingBox(); out.computeBoundingSphere();
  return out;
}
function cutLegs(mesh, side, mat, low) {
  const inv = new THREE.Matrix4().copy(mesh.matrixWorld).invert(), g = mesh.geometry, P = g.attributes.position, v = new THREE.Vector3();
  const raw = Array.isArray(mesh.userData.joints) ? mesh.userData.joints : [], J = [];
  if (Array.isArray(raw[0])) { for (const j of raw) if (Array.isArray(j) && j.length >= 3) J.push(new THREE.Vector3(+j[0], +j[1], +j[2])); }
  else for (let i = 0; i + 2 < raw.length; i += 3) J.push(new THREE.Vector3(+raw[i], +raw[i + 1], +raw[i + 2]));
  for (let i = J.length - 1; i >= 0; i--) { if (Number.isFinite(J[i].x + J[i].y + J[i].z)) J[i].applyMatrix4(inv); else J.splice(i, 1); }
  const parts = islands(g), pairs = [];
  parts.forEach((isl, a) => J.forEach((p, b) => { let m = Infinity; for (const i of isl) { const q = v.fromBufferAttribute(P, i).distanceToSquared(p); if (q < m) m = q; } pairs.push([m, a, b]); }));
  pairs.sort((x, y) => x[0] - y[0]);
  const hipOf = new Array(parts.length).fill(null), taken = new Set();
  for (const [, a, b] of pairs) if (!hipOf[a] && !taken.has(b)) { hipOf[a] = J[b].clone(); taken.add(b); }
  const mid0 = new THREE.Vector3().applyMatrix4(new THREE.Matrix4().copy(mesh.matrix).invert());
  const holder = new THREE.Group(); holder.name = mesh.name + '331';
  holder.position.copy(mesh.position); holder.quaternion.copy(mesh.quaternion); holder.scale.copy(mesh.scale);
  const legs = [];
  parts.forEach((isl, a) => {
    let H = hipOf[a];
    if (!H) { let m = Infinity; for (const i of isl) { const q = v.fromBufferAttribute(P, i).distanceToSquared(mid0); if (q < m) { m = q; H = v.clone(); } } }
    let far = -1; const tip = new THREE.Vector3();
    for (const i of isl) { const q = v.fromBufferAttribute(P, i).distanceToSquared(H); if (q > far) { far = q; tip.copy(v); } }
    tip.sub(H);
    const o = new THREE.Vector3(tip.x, 0, tip.z); if (o.lengthSq() < 1e-8) o.set(side, 0, 0); o.normalize();
    const hip = new THREE.Group(); hip.name = 'Leg331' + (side < 0 ? 'A' : 'B') + a; hip.position.copy(H); holder.add(hip);
    const m = new THREE.Mesh(subGeo(g, isl, H), mat); m.name = hip.name + 'Mesh'; m.castShadow = !low; m.receiveShadow = true; hip.add(m);
    legs.push({ hip, o, k: new THREE.Vector3().crossVectors(o, UP).normalize(), t: new THREE.Vector3().crossVectors(UP, o).normalize(), mid: tip.clone().multiplyScalar(0.55), side, z: H.z, i: 0, grp: 0 });
  });
  legs.sort((x, y) => y.z - x.z);
  legs.forEach((L, i) => { L.i = i; L.grp = (i + (side > 0 ? 1 : 0)) % 2; });
  mesh.parent.add(holder); mesh.parent.remove(mesh); g.dispose();
  return legs;
}
function moundGeo(R, H, NR, NA, wet = false) {
  const pos = [0, H, 0], col = [0.95, 0.95, 0.94], idx = [];
  let s = 33101; const r01 = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let j = 1; j <= NR; j++) {
    const r0 = R * j / NR, edge = j === NR;
    for (let i = 0; i < NA; i++) {
      const a = i / NA * TAU, r = r0 + (edge ? 0 : (r01() - 0.5) * 0.3 * R / NR), h = edge ? -0.07 : H * (1 - (r / R) ** 2) ** 2 + (r01() - 0.5) * 0.04;
      pos.push(Math.cos(a) * r, h, Math.sin(a) * r);
      const c = (0.8 + r01() * 0.22) * (wet ? (j >= NR - 1 ? 0.6 : j === NR - 2 ? 0.8 : 1) : 1); col.push(c, c, c * 0.97);
    }
  }
  for (let i = 0; i < NA; i++) idx.push(0, 1 + (i + 1) % NA, 1 + i);
  for (let j = 1; j < NR; j++) for (let i = 0; i < NA; i++) { const a = 1 + (j - 1) * NA + i, b = 1 + (j - 1) * NA + (i + 1) % NA; idx.push(a, b, a + NA, b, b + NA, a + NA); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function decalTex(kind) {
  if (typeof document === 'undefined') return null;
  const N = kind === 'hole' ? 128 : 256, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'); if (!x) return null;
  const m = N / 2;
  let s = kind === 'hole' ? 911 : 3313; const r01 = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  if (kind === 'hole' && SAND344.on) holePaint344(x, N);
  else if (kind === 'hole') {
    const g = x.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, 'rgba(14,10,7,0.95)'); g.addColorStop(0.28, 'rgba(22,17,12,0.85)'); g.addColorStop(0.55, 'rgba(40,32,24,0.45)'); g.addColorStop(1, 'rgba(60,50,38,0)');
    x.fillStyle = g; x.fillRect(0, 0, N, N);
    x.strokeStyle = 'rgba(25,19,13,0.5)'; x.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const a = r01() * TAU, r0 = m * 0.3, r1 = m * (0.6 + 0.3 * r01()); x.beginPath(); x.moveTo(m + Math.cos(a) * r0, m + Math.sin(a) * r0); x.lineTo(m + Math.cos(a + 0.1) * r1, m + Math.sin(a + 0.1) * r1); x.stroke(); }
  } else {
    x.strokeStyle = 'rgba(28,20,13,0.92)'; x.lineCap = 'round';
    for (let i = 0; i < 15; i++) {
      let a = i / 15 * TAU + (r01() - 0.5) * 0.3, r = m * (0.12 + 0.1 * r01());
      x.lineWidth = 3.2; x.beginPath(); x.moveTo(m + Math.cos(a) * r, m + Math.sin(a) * r);
      while (r < m * 0.86) { r += m * (0.08 + 0.07 * r01()); a += (r01() - 0.5) * 0.35; x.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); x.lineWidth = Math.max(1, x.lineWidth * 0.86); }
      x.stroke();
    }
    x.lineWidth = 3; x.beginPath();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = m * (0.84 + (r01() - 0.5) * 0.05); if (i) x.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); else x.moveTo(m + Math.cos(a) * r, m + Math.sin(a) * r); }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.name = 'Crab331 ' + kind;
  return t;
}
export async function createCrab331(d) {
  const T = CRAB331;
  if (!T.on || !SEA329.on) return null;
  const src = await loadModel();
  const crab = src && (src.getObjectByName('Crab') || src), body = src && src.getObjectByName('Body');
  const clawL = src && src.getObjectByName('ClawL'), clawR = src && src.getObjectByName('ClawR'), pinL = src && src.getObjectByName('PincerL'), pinR = src && src.getObjectByName('PincerR');
  const legsA = src && src.getObjectByName('LegsL'), legsB = src && src.getObjectByName('LegsR');
  if (!crab || !body || !body.isMesh || !clawL || !clawR || !legsA || !legsA.isMesh || !legsB || !legsB.isMesh || !body.material) { console.info('[crab331] no model: no crab'); return null; }
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const low = QUALITY.level === 'low', P = T.pose, K = T.size;
  src.updateMatrixWorld(true);
  const ground = (x, z) => fin(heightAt(x, z), SEA329.sea - 0.4);
  const depthAt = (x, z) => TIDE329.level - ground(x, z);
  const V = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Q3 = new THREE.Quaternion();
  const shell = body.material.clone(); shell.name = 'Crab331 Shell';
  shell.color?.setRGB(T.look.tint[0], T.look.tint[1], T.look.tint[2]); shell.metalness = 0; shell.roughness = T.look.rough;
  shell.normalScale?.set(T.look.normal, T.look.normal);
  if (shell.map) shell.map.anisotropy = low ? 4 : 8;
  flashPrep235(shell);
  {
    const c0 = shell.onBeforeCompile, k0 = shell.customProgramCacheKey ? shell.customProgramCacheKey() : '', S0 = T.look.sand.toFixed(3);
    shell.onBeforeCompile = (sh, r) => {
      c0?.call(shell, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  { float d331 = length(vViewPosition); if (d331 < 2.4) { float n331 = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (n331 > 0.12 + 0.88 * smoothstep(1.1, 2.4, d331)) discard; } }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float up331 = inverseTransformDirection(normal, viewMatrix).y, n331 = 0.5;
    vec3 c331 = diffuseColor.rgb; float l331 = dot(c331, vec3(0.3, 0.59, 0.11));
    diffuseColor.rgb = mix(c331, c331 * vec3(0.8, 1.0, 0.95), 0.55 * smoothstep(0.2, 0.04, l331));
    #ifdef USE_MAP
      vec2 q331 = vMapUv * vec2(21.0, 21.0), i331 = floor(q331), f331 = fract(q331); f331 = f331 * f331 * (3.0 - 2.0 * f331);
      #define H331(p) fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453)
      n331 = mix(mix(H331(i331), H331(i331 + vec2(1.0, 0.0)), f331.x), mix(H331(i331 + vec2(0.0, 1.0)), H331(i331 + vec2(1.0, 1.0)), f331.x), f331.y);
    #endif
    float s331 = smoothstep(0.4, 0.95, up331) * smoothstep(0.55, 0.75, n331) * ${S0};
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.29, 0.245, 0.185), s331); roughnessFactor = mix(roughnessFactor, 0.85, s331); }`);
    };
    shell.customProgramCacheKey = () => k0 + '|crab331';
  }
  const bodyGeo = body.geometry, clawGeo = clawL.isMesh ? clawL.geometry : null;
  const legs = [...cutLegs(legsA, -1, shell, low), ...cutLegs(legsB, 1, shell, low)];
  crab.traverse((o) => { if (o.isMesh) { o.material = shell; o.castShadow = o.castShadow || !/^Leg331/.test(o.name); o.receiveShadow = true; } });
  const axis = (o, k, dflt) => { const a = o && o.userData && o.userData[k]; return Array.isArray(a) && a.length >= 3 ? new THREE.Vector3(+a[0], +a[1], +a[2]).normalize() : dflt.clone(); };
  const X1 = new THREE.Vector3(-1, 0, 0);
  const rest = (o) => (o ? o.quaternion.clone() : null);
  const RL = rest(clawL), RR = rest(clawR), RPL = rest(pinL), RPR = rest(pinR), PLpos = pinL ? pinL.position.clone() : null, PLscale = pinL ? pinL.scale.clone() : null;
  const AL = axis(clawL, 'raise_axis', X1), AR = axis(clawR, 'raise_axis', X1), OL = axis(pinL, 'open_axis', X1), OR = axis(pinR, 'open_axis', X1);
  clawL.scale.multiplyScalar(T.claw);
  const tipOf = (m) => { const p = m && m.isMesh && m.geometry.attributes.position, out = new THREE.Vector3(0, 0, 0.4); if (!p) return out; let z = -Infinity; for (let i = 0; i < p.count; i++) if (p.getZ(i) > z) { z = p.getZ(i); out.set(p.getX(i), p.getY(i), z); } return out; };
  const tipL = tipOf(clawL), tipR = tipOf(clawR), bodyRestY = body.position.y;
  const root = new THREE.Group(); root.name = 'Crab331'; root.visible = false; root.rotation.order = 'YXZ';
  crab.position.set(0, 0, 0); crab.scale.setScalar(K); root.add(crab);
  d.scene.add(root);
  wetMaterials(root);
  root.updateMatrixWorld(true);
  clawL.localToWorld(V.copy(tipL)); const TIPB = Math.atan2(V.x, V.z);
  clawR.localToWorld(V.copy(tipR)); const STIPB = Math.atan2(V.x, V.z);
  body.localToWorld(V.set(0, 0, 0)); const MIDY = V.y;
  let rest336 = null;
  if (SEAFIN336.on) {
    const inv336 = new THREE.Matrix4().copy(crab.matrixWorld).invert(), invC336 = new THREE.Matrix4().copy(clawL.matrixWorld).invert();
    const big336 = (o) => { for (let p = o; p; p = p.parent) { if (p === clawL) return true; if (p === crab) return false; } return false; };
    rest336 = { shell, AL: AL.clone(), RL: RL.clone(), raise: P.raise, clawPos: clawL.position.clone(), clawScale: clawL.scale.clone(), bodyM: body.matrix.clone(), parts: [] };
    crab.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes.position) { const b = big336(o); rest336.parts.push({ name: o.name, geo: o.geometry, big: b, m: new THREE.Matrix4().multiplyMatrices(b ? invC336 : inv336, o.matrixWorld) }); } });
  }
  const SINK = 1.7;
  const MC = F333 ? B3.mound : T.look.mound, MH = F333 ? B3.H : 0.42;
  const moundMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(MC[0], MC[1], MC[2]), roughness: F333 ? B3.rough : 0.62, metalness: 0, vertexColors: true });
  moundMat.name = 'Crab331 Mound';
  const mound = SAND344.on ? new THREE.Mesh(moundGeo344(2.3, MH, low), moundMat344(2.3)) : new THREE.Mesh(moundGeo(2.3, MH, 6, low ? 12 : 18, F333), moundMat);   mound.name = 'crab331-mound'; mound.receiveShadow = true; mound.castShadow = !low; mound.visible = false;
  d.scene.add(mound);
  const flat = (tex, R, name) => {
    if (!tex) return null;
    const g = new THREE.PlaneGeometry(R * 2, R * 2); g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.45, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.name = 'Crab331 ' + name;
    const o = new THREE.Mesh(g, m); o.name = 'crab331-' + name; o.renderOrder = 1; o.visible = false; o.receiveShadow = true; d.scene.add(o);
    return o;
  };
  const hole = flat(decalTex('hole'), 1.7, 'hole'), crack = flat(decalTex('crack'), T.ambush.r * 1.12, 'crack');
  const ringU = { value: 0 }; if (F333 && crack) ring333(crack.material, ringU);
  const breath = F333 ? flat(decalTex('hole'), B3.breath, 'breath') : null;
  wetMaterials(mound);
  const ringGeo = new THREE.RingGeometry(0.07, 0.11, 18); ringGeo.rotateX(-Math.PI / 2);
  const rings = [];
  for (let i = 0; i < (low ? 2 : 4); i++) {
    const m = new THREE.MeshBasicMaterial({ color: 0xe4ece8, transparent: true, opacity: 0, depthWrite: false }); m.name = 'Crab331 Bubble';
    const o = new THREE.Mesh(ringGeo, m); o.name = 'crab331-bubble'; o.visible = false; o.renderOrder = 4; d.scene.add(o);
    rings.push({ o, t: 0, life: 1 });
  }
  const gB = ground(T.burrow.x, T.burrow.z);
  const TIDE = { sea: SEA329.sea, amp: SEA329.tide.amp, period: SEA329.tide.period }, WIN = window331(gB, TIDE);
  const S = { alive: true, engaged: false, hold: false, state: 'buried', t: 0, dur: 1, hp: T.hp, maxHp: T.hp, rage: false, broken: false, clawDmg: 0, sinceFlip: 1e9, flash: 0,
    dist: 99, bear: 0, cd: { rush: 0, slam: 0, ambush: 8 }, last: '', think: 1, spin: 1, awayT: 0, horseT: 0, twice: false, hit: false, creak: false, deadT: 0, dropped: false, diedBroken: false,
    wx: T.burrow.x, wz: T.burrow.z, pick: 0, sink: SINK, side: 1, dirX: 1, dirZ: 0, ran: 0, slide: 0, bx: 0, bz: 0, lockX: 0, lockZ: 0, roll: 0, closeT: 0, forceT: 0,
    gait: 0, walkK: 0, crouch: 0, beat: 0, bubT: 0, blubT: 0, dust: 0, outing: 0,
    w333: 0, settle333: 9, pop333: 0.5, popN333: 0, spit333: 1.5, heave333: 0 };
  const C = { x: T.burrow.x, z: T.burrow.z, yaw: 0, px: T.burrow.x, pz: T.burrow.z, pyaw: 0 };
  const CW = { base: new THREE.Vector3(), tip: new THREE.Vector3(), sBase: new THREE.Vector3(), sTip: new THREE.Vector3() };
  const evs = [], emit = (type, o = {}) => { o.type = type; evs.push(o); };
  const set = (s) => { if (s === 'face') { S.w333 = 0; S.settle333 = F333 && AFTER333.has(S.state) ? 0 : 9; } S.state = s; S.t = 0; S.hit = false; S.creak = false; };
  const isOpen = () => S.forceT > 0 || open331(TIDE329.level, gB);
  const snd = (k, a, b, c, e) => { const s = sfx && (sfx.at ? sfx.at(C.x, C.z) : sfx), f = s && s[k]; if (typeof f === 'function') try { f(a, b, c, e); } catch (err) {   } };
  const PO = { speed: 1, up: 1, spread: 1, size: 1, dir: null, alpha: 1 };
  const po = (speed, up, spread, size) => { PO.speed = speed; PO.up = up; PO.spread = spread; PO.size = size; PO.dir = null; PO.alpha = 1; return PO; };
  function sandAt(x, y, z, n, k = 1) {
    if (S.dist > 90 || !(n > 0)) return;
    const wet = depthAt(x, z) > 0.04;
    particles.burst('grain283', V.set(x, y, z), n, po(2.4 * k, 2.6 * k, 1.1 * k, 1.1));
    particles.burst(wet ? 'spray' : 'wake', V, Math.max(1, n >> 1), po(1.6 * k, wet ? 2.3 * k : 0.7 * k, 1.3 * k, wet ? 1.2 : 0.6 * k));
  }
  function hurt(h, dmg, heavy, kind, x, z) {
    if (h.state === 'dead' || !(dmg > 0)) return false;
    if (!h.hurt(dmg, tmp2.set(x, h.pos.y, z), heavy)) { emit('dodged', { kind }); return false; }
    emit('hitPlayer', { dmg, heavy, kind }); return true;
  }
  const offGround = (h) => h.pos.y - ground(h.pos.x, h.pos.z) || 0;
  function turnTo(want, rate, dt) { const e = wrap(want - C.yaw), r = rate * dt; C.yaw = wrap(C.yaw + clamp(e, -r, r)); return Math.abs(e) - r; }
  const zoneOut = (x, z) => Math.max(Math.hypot(x - T.burrow.x, z - T.burrow.z) - T.leash, x - T.inland);
  function step(dx, dz, deep = T.maxDepth) {
    const x = C.x + dx, z = C.z + dz;
    if (!Number.isFinite(x + z) || rockAt329(x, z) || depthAt(x, z) > deep) return false;
    const out = zoneOut(x, z); if (out > 0 && out >= zoneOut(C.x, C.z)) return false;
    C.x = x; C.z = z; return true;
  }
  function sidle(tx, tz, speed, dt, turn = 2.0, deep = T.maxDepth) {
    const dx = tx - C.x, dz = tz - C.z, l = Math.hypot(dx, dz);
    if (l < 1e-3) return 0;
    const b = Math.atan2(dx, dz), y1 = b - Math.PI / 2, y2 = b + Math.PI / 2;
    const e = turnTo(Math.abs(wrap(y1 - C.yaw)) < Math.abs(wrap(y2 - C.yaw)) ? y1 : y2, turn, dt);
    const v = speed * (e < 0.6 ? 1 : 0.3) * Math.min(1, l / 0.6);
    if (!step(dx / l * v * dt, dz / l * v * dt, deep)) { S.wx = C.x; S.wz = C.z; }
    return l;
  }
  function pickPoint() {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * TAU, r = 3 + Math.random() * (T.area.r - 3), x = T.burrow.x + Math.sin(a) * r, z = T.burrow.z + Math.cos(a) * r;
      if (depthAt(x, z) < T.area.depth && !rockAt329(x, z)) { S.wx = x; S.wz = z; return; }
    }
    S.wx = T.burrow.x + (Math.random() - 0.5) * 4; S.wz = T.burrow.z + (Math.random() - 0.5) * 4;
  }
  const busyState = (s) => s === 'slamLift' || s === 'slam' || s === 'stuck' || s === 'sweepWind' || s === 'sweep' || s === 'sweepRec' || s === 'pinchOpen' || s === 'pinch' || s === 'pinchRec'
    || s === 'rushCrouch' || s === 'rush' || s === 'skid' || s === 'ambushDig' || s === 'ambushMove' || s === 'ambushRing' || s === 'burst' || s === 'dazed' || s === 'flipped';
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.outing++; S.think = 0.8; S.cd.ambush = Math.max(S.cd.ambush, 6); S.awayT = 0; S.horseT = 0;
    emit('engage', { why });
    if (S.state === 'forage' || S.state === 'notice' || S.state === 'display' || S.state === 'beckon') set('face');
  }
  function leave(why) {
    if (!S.engaged) return;
    S.engaged = false; emit('giveup', { why });
    if (S.state === 'ambushMove' || S.state === 'ambushRing') { set('burst'); S.hit = true; S.lockX = C.x; S.lockZ = C.z; }
    else if (S.state === 'face' || S.state === 'beckon' || (busyState(S.state) && S.state !== 'flipped' && S.state !== 'burst')) { set(isOpen() ? 'forage' : 'retreat'); pickPoint(); }
  }
  function retreat() {
    if (S.state === 'retreat' || S.state === 'dig') return;
    set('retreat'); if (S.engaged || S.hp < S.maxHp) emit('tide');
  }
  function choose(h, must = '') {
    const k = must || pick331({ dist: S.dist, bear: S.bear, cd: S.cd, last: S.last, rage: S.rage });
    S.last = k;
    if (k === 'turn') { S.think = 0.35; return; }
    if (k === 'close') { S.closeT = 1.4; S.think = 1.4; return; }
    if (k === 'slam') { set('slamLift'); S.cd.slam = rnd(T.cd.slam); S.dur = tell331(T.slam.lift, S.rage); S.twice = S.rage && Math.random() < T.rage.twice; snd('ropeCreak241', 1.1); snd('critClack166', 0.6); }
    else if (k === 'sweep') { set('sweepWind'); S.dur = tell331(T.sweep.wind, S.rage); snd('scrape180', 1.0); snd('mujinaDig279', 0.5); }
    else if (k === 'pinch') { set('pinchOpen'); S.dur = tell331(T.pinch.open, S.rage); snd('critClack166', 1.2); }
    else if (k === 'rush') { set('rushCrouch'); S.cd.rush = rnd(T.cd.rush); S.dur = tell331(T.rush.crouch, S.rage); S.side = 0; }
    else if (k === 'ambush') { set('ambushDig'); S.cd.ambush = rnd(T.ambush.cd); S.dur = T.ambush.dig; snd('mujinaDig279', 1.2); }
    emit('tell', { kind: S.state });
  }
  const thinkAgain = () => { S.think = rnd(T.face.think) * (S.rage ? 0.7 : 1); };
  function clawGap(h, big) {
    const a = big ? CW.base : CW.sBase, b = big ? CW.tip : CW.sTip, ex = b.x - a.x, ez = b.z - a.z, l2 = ex * ex + ez * ez;
    const u = l2 > 1e-6 ? clamp(((h.pos.x - a.x) * ex + (h.pos.z - a.z) * ez) / l2, 0, 1) : 0;
    return Math.hypot(h.pos.x - (a.x + ex * u), h.pos.z - (a.z + ez * u));
  }
  const tickOn = (period) => Math.floor(S.t / period) !== Math.floor((S.t - st.dt) / period);
  function update(dt, h) {
    S.t += dt; S.sinceFlip += dt; st.dt = dt;
    if (S.forceT > 0) S.forceT -= dt;
    for (const k in S.cd) S.cd[k] -= dt;
    const dx = h.pos.x - C.x, dz = h.pos.z - C.z;
    S.dist = Math.hypot(dx, dz); S.bear = wrap(Math.atan2(dx, dz) - C.yaw);
    if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 6);
    const open = isOpen(), dead = h.state === 'dead', riding = !!(d.riding && d.riding()), swim = h.state === 'swim', toHim = Math.atan2(dx, dz);
    const off = zoneOut(h.pos.x, h.pos.z) > 0, wet = depthAt(C.x, C.z);
    if (S.engaged && S.alive) {
      S.horseT = riding ? S.horseT + dt : 0;
      S.awayT = off ? S.awayT + dt : 0;
      if (dead) leave('dead'); else if (S.awayT > T.giveUp || S.horseT > 2.5) leave('away');
    }
    switch (S.state) {
      case 'buried':
        S.sink = SINK;
        if (open && S.alive && !S.hold) { set('emerge'); sandAt(C.x, gB + 0.3, C.z, 14, 1.5); snd('mujinaDig279', 1.2); snd('gamaThud227', 0.7, false); emit('emerge'); }
        break;
      case 'emerge':
        S.sink = SINK * (1 - ss(0, 1, S.t / T.emerge));
        if (tickOn(0.4)) sandAt(C.x, gB + 0.2, C.z, 4, 1);
        if (S.t >= T.emerge) { set('forage'); S.sink = 0; S.pick = rnd(T.area.pick); pickPoint(); }
        break;
      case 'forage': {
        if (!open) { retreat(); break; }
        if (!S.hold && !dead && !riding && !off && S.alive && (S.dist < T.notice.near || (S.dist < T.notice.r && Math.abs(S.bear) < T.notice.front))) { set('notice'); snd('critClack166', 0.8); break; }
        if (S.pick > 0) { S.pick -= dt; break; }
        if (sidle(S.wx, S.wz, T.area.walk, dt) < 0.4 || depthAt(S.wx, S.wz) > T.area.depth + 0.1) { S.pick = rnd(T.area.pick); pickPoint(); }
        break;
      }
      case 'notice':
        if (!open) { retreat(); break; }
        turnTo(toHim, 3.2, dt);
        if (dead || riding) { set('forage'); break; }
        if (S.t >= T.notice.turn) { set('display'); emit('tell', { kind: 'display' }); }
        break;
      case 'display':
        if (!open) { retreat(); break; }
        turnTo(toHim, 2.2, dt);
        if (tickOn(0.55)) { snd(S.beat++ % 2 ? 'eagleClack222' : 'critClack166', 0.9); }
        if (dead || riding) { set('forage'); break; }
        if (S.t >= T.display) engage('display');
        break;
      case 'face': {
        if (!open || (wet > T.tide.deep && TIDE329.rate > 0)) { retreat(); break; }
        if (!S.engaged) { set('forage'); pickPoint(); break; }
        if (swim) { set('beckon'); break; }
        const F3 = F333 ? T.face333 : null, sk = F3 ? settle333(S.settle333, F3) : 1;
        if (F3) { S.settle333 += dt; S.w333 = turn333(S.w333, wrap(toHim - C.yaw), F3.turn * sk, F3.accel, dt); C.yaw = wrap(C.yaw + S.w333 * dt); }
        else turnTo(toHim, T.face.turn, dt);
        const l = S.dist || 1, ux = dx / l, uz = dz / l, far = S.closeT > 0 ? (l > 2.8 ? 1 : 0) : clamp((l - T.face.dist) * 0.8, -1, 1);
        S.closeT -= dt;
        const str = T.face.strafe * (F3 ? plant333(S.bear, h.vel ? -uz * h.vel.x + ux * h.vel.z : 0, F3) * sk : 1);
        let vx = -uz * S.spin * str + ux * far * T.face.speed, vz = ux * S.spin * str + uz * far * T.face.speed;
        const v = Math.hypot(vx, vz); if (v > T.face.speed) { vx *= T.face.speed / v; vz *= T.face.speed / v; }
        if (!step(vx * dt, vz * dt)) S.spin = -S.spin;
        if (Math.random() < dt * 0.25) S.spin = -S.spin;
        S.think -= dt;
        if (S.think <= 0 && !S.hold && !dead && !(F3 && S.settle333 < F3.settle.hold)) choose(h);
        break;
      }
      case 'slamLift': {
        if (S.t < S.dur - T.slam.lock) turnTo(toHim + (Math.abs(S.bear) < 1.2 ? -TIPB : 0), 3.0, dt);
        if (!S.creak && S.t > S.dur * 0.5) { S.creak = true; snd('ropeCreak241', 0.9); }
        if (S.t >= S.dur) set('slam');
        break;
      }
      case 'slam':
        if (!S.hit && S.t >= T.slam.fall) {
          S.hit = true;
          const ix = CW.tip.x, iz = CW.tip.z, ig = ground(ix, iz);
          sandAt(ix, ig + 0.2, iz, 16, 1.6); snd('slam180', 1.3); snd('gamaThud227', 1.1, true); if (depthAt(ix, iz) > 0.04) snd('critSplash219', 1, true);
          d.shock?.spawn(V.set(ix, ig + 0.25, iz), 1.9, 0xb9a88c);
          if (Math.hypot(h.pos.x - ix, h.pos.z - iz) < T.slam.r && offGround(h) < T.slam.air) hurt(h, harm331('slam', S), true, 'slam', ix, iz);
        }
        if (S.t >= T.slam.fall + 0.06) {
          if (S.twice) { S.twice = false; set('slamLift'); S.dur = tell331(T.slam.again, S.rage); snd('ropeCreak241', 1.0); emit('tell', { kind: 'slamLift' }); }
          else { set('stuck'); emit('stuck'); }
        }
        break;
      case 'stuck':
        if (tickOn(0.45)) sandAt(CW.tip.x, ground(CW.tip.x, CW.tip.z) + 0.15, CW.tip.z, 3, 0.7);
        if (S.t >= T.slam.stuck) { set('face'); thinkAgain(); sandAt(CW.tip.x, ground(CW.tip.x, CW.tip.z) + 0.2, CW.tip.z, 10, 1.2); snd('mujinaDig279', 0.9); }
        break;
      case 'sweepWind':
        turnTo(toHim, 2.4, dt);
        if (tickOn(0.2)) sandAt(CW.tip.x, ground(CW.tip.x, CW.tip.z) + 0.1, CW.tip.z, 2, 0.6);
        if (S.t >= S.dur) { set('sweep'); snd('whoosh180', 1.2); }
        break;
      case 'sweep':
        if (!S.hit && S.t > 0.04 && clawGap(h, true) < T.sweep.r && offGround(h) < T.sweep.jump && !airHold239(h)) { S.hit = true; hurt(h, harm331('sweep', S), false, 'sweep', CW.base.x, CW.base.z); }
        if (tickOn(0.08)) sandAt(CW.tip.x, ground(CW.tip.x, CW.tip.z) + 0.15, CW.tip.z, 3, 1);
        if (S.t >= T.sweep.dur) set('sweepRec');
        break;
      case 'sweepRec':
        if (S.t >= T.sweep.rec) { set('face'); thinkAgain(); }
        break;
      case 'pinchOpen':
        turnTo(toHim - STIPB * 0.6, 3.0, dt);
        if (S.t >= S.dur) { set('pinch'); snd('eagleClack222', 1.3); }
        break;
      case 'pinch': {
        const u = clamp(S.t / T.pinch.dur, 0, 1), m = T.pinch.lunge / T.pinch.dur * dt;
        if (u < 1) step(Math.sin(C.yaw) * m, Math.cos(C.yaw) * m);
        if (!S.hit && u >= 0.6) { S.hit = true; if (Math.hypot(h.pos.x - CW.sTip.x, h.pos.z - CW.sTip.z) < T.pinch.r && offGround(h) < 1.2) hurt(h, harm331('pinch', S), false, 'pinch', CW.sTip.x, CW.sTip.z); }
        if (u >= 1) set('pinchRec');
        break;
      }
      case 'pinchRec':
        if (S.t >= T.pinch.rec) { set('face'); thinkAgain(); }
        break;
      case 'rushCrouch': {
        if (!S.side) S.side = Math.abs(wrap(toHim - C.yaw - Math.PI / 2)) < Math.abs(wrap(toHim - C.yaw + Math.PI / 2)) ? 1 : -1;
        if (S.t < S.dur - 0.12) turnTo(toHim - S.side * Math.PI / 2, T.rush.turn, dt);
        if (tickOn(0.055)) snd('hoof238', 0.22, wet > 0.05 ? 'water' : 'ground', Math.max(0, wet), S.beat++ & 3);
        if (S.t >= S.dur) { set('rush'); const a = C.yaw + S.side * Math.PI / 2; S.dirX = Math.sin(a); S.dirZ = Math.cos(a); S.ran = 0; snd('critClack166', 1.0); }
        break;
      }
      case 'rush': {
        const m = T.rush.speed * dt;
        if (!step(S.dirX * m, S.dirZ * m)) S.ran = T.rush.len;
        S.ran += m;
        if (!S.hit && S.dist < T.rush.r + 0.35 && offGround(h) < 1.3) { S.hit = true; hurt(h, harm331('rush', S), true, 'rush', C.x, C.z); }
        if (tickOn(0.09)) { snd('hoof238', 0.6, wet > 0.05 ? 'water' : 'ground', Math.max(0, wet), S.beat++ & 3); sandAt(C.x - S.dirX * 1.2, ground(C.x, C.z) + 0.1, C.z - S.dirZ * 1.2, wet > 0.05 ? 4 : 2, 0.9); }
        if (S.ran >= T.rush.len) { set('skid'); S.slide = T.rush.speed * 0.45; snd('scrape180', 1.2); sandAt(C.x + S.dirX * 1.5, ground(C.x, C.z) + 0.1, C.z + S.dirZ * 1.5, 10, 1.3); emit('skid'); }
        break;
      }
      case 'skid':
        S.slide *= Math.exp(-dt * 3.5); step(S.dirX * S.slide * dt, S.dirZ * S.slide * dt);
        if (S.t >= T.rush.skid) { set('face'); thinkAgain(); }
        break;
      case 'ambushDig':
        S.sink = SINK * ss(0, 1, S.t / S.dur);
        if (tickOn(0.25)) sandAt(C.x, ground(C.x, C.z) + 0.2, C.z, 5, 1.1);
        if (S.t >= S.dur) { set('ambushMove'); S.bx = C.x; S.bz = C.z; snd('mujinaDig279', 0.8); }
        break;
      case 'ambushMove': {
        const l = Math.hypot(h.pos.x - S.bx, h.pos.z - S.bz), m = Math.min(l, T.ambush.speed * dt);
        if (l > 0.3) { const nx = S.bx + (h.pos.x - S.bx) / l * m, nz = S.bz + (h.pos.z - S.bz) / l * m; if (!rockAt329(nx, nz) && depthAt(nx, nz) < T.maxDepth && zoneOut(nx, nz) <= 0) { S.bx = nx; S.bz = nz; } }
        C.x = S.bx; C.z = S.bz;
        if (tickOn(0.14)) sandAt(S.bx, ground(S.bx, S.bz) + 0.2, S.bz, 2, 0.8);
        if (tickOn(0.5)) snd('mujinaDig279', 0.5);
        if (S.t >= T.ambush.move || l < 0.6) { set('ambushRing'); S.dur = tell331(T.ambush.ring, S.rage); S.lockX = S.bx; S.lockZ = S.bz; emit('tell', { kind: 'ambushRing' }); snd('serpentBoil221', 1.0, S.dur + 0.2); snd('critClack166', 0.6); }
        break;
      }
      case 'ambushRing':
        if (S.t >= S.dur) { set('burst'); C.x = S.lockX; C.z = S.lockZ; sandAt(C.x, ground(C.x, C.z) + 0.4, C.z, 18, 1.8); snd('gamaThud227', 1.2, true); snd('slam180', 1.0); if (depthAt(C.x, C.z) > 0.04) snd('critSplash219', 1, true); d.shock?.spawn(V.set(C.x, ground(C.x, C.z) + 0.3, C.z), 2.2, 0xb9a88c); }
        break;
      case 'burst':
        S.sink = SINK * (1 - ss(0, 0.32, S.t));
        if (!S.hit) { S.hit = true; if (Math.hypot(h.pos.x - S.lockX, h.pos.z - S.lockZ) < T.ambush.r && offGround(h) < 1.4) hurt(h, harm331('ambush', S), true, 'ambush', S.lockX, S.lockZ); }
        if (S.t >= 0.35) { set('dazed'); S.sink = 0; }
        break;
      case 'dazed':
        if (S.t >= T.ambush.dazed) { set('face'); thinkAgain(); }
        break;
      case 'flipped': {
        const F = T.flip;
        S.roll = S.t < F.roll ? Math.PI * ss(0, 1, S.t / F.roll) : S.t < F.dur - F.right ? Math.PI : Math.PI * (1 + ss(0, 1, (S.t - (F.dur - F.right)) / F.right));
        if (tickOn(0.7)) snd('critClack166', 0.5);
        if (S.t >= F.dur) { S.roll = 0; set('face'); S.think = 0.5; sandAt(C.x, ground(C.x, C.z) + 0.3, C.z, 12, 1.3); snd('gamaThud227', 0.9, true); }
        break;
      }
      case 'beckon':
        if (!open || (wet > T.tide.deep && TIDE329.rate > 0)) { retreat(); break; }
        if (!swim) { set(S.engaged ? 'face' : 'forage'); thinkAgain(); break; }
        turnTo(toHim, 2.0, dt);
        if (wet > 0.3) sidle(T.burrow.x, T.burrow.z, 1.6, dt);
        if (tickOn(0.9)) snd(S.beat++ % 2 ? 'eagleClack222' : 'critClack166', 0.8);
        break;
      case 'retreat':
        if (sidle(T.burrow.x, T.burrow.z, 3.4, dt, 3.0, Infinity) < 0.5) { C.x = T.burrow.x; C.z = T.burrow.z; set('dig'); snd('mujinaDig279', 1.1); sandAt(C.x, gB + 0.3, C.z, 10, 1.2); }
        break;
      case 'dig':
        S.sink = SINK * ss(0, 1, S.t / T.dig);
        if (tickOn(0.3)) sandAt(C.x, gB + 0.25, C.z, 5, 1.1);
        if (S.t > T.dig * 0.5 && !S.creak) { S.creak = true; snd('mujinaDig279', 0.9); }
        if (S.t >= T.dig) { const fought = S.engaged; set('buried'); S.engaged = false; emit('dugIn', { fought }); }
        break;
      case 'dying':
        S.roll += (Math.round(S.roll / Math.PI) * Math.PI - S.roll) * Math.min(1, dt * 6);
        if (S.t >= 1.2) { S.state = 'dead'; S.t = 0; }
        break;
      case 'dead':
        S.deadT += dt;
        if (!S.dropped && S.deadT > T.drop.at) { S.dropped = true; emit('drops'); }
        break;
      default: set('face');
    }
  }
  const ext = { th: 0.25, ph: 0, op: 0.05, ths: 0.15, phs: 0, ops: 0.05 };
  function pose(dt, h) {
    const g = ground(C.x, C.z), r = S.roll, over = Math.abs(Math.sin(r)) * 0.9 + (1 - Math.cos(r)) * 0.66;
    root.position.set(C.x, g - S.sink + over, C.z);
    root.rotation.set(0, C.yaw, r);
    let sp = 0, lx = 0, lz = 0;
    if (dt > 1e-4) {
      const vx = (C.x - C.px) / dt, vz = (C.z - C.pz) / dt, w = wrap(C.yaw - C.pyaw) / dt, cy = Math.cos(C.yaw), sy = Math.sin(C.yaw);
      lx = vx * cy - vz * sy; lz = vx * sy + vz * cy; sp = Math.min(14, Math.hypot(lx, lz) + Math.abs(w) * 1.6);
      if (S.state === 'rushCrouch') sp = Math.max(sp, 9);
      S.gait += dt * sp / P.stride * Math.PI;
      S.walkK += ((sp > 0.12 ? Math.min(1, sp / 1.2) : 0) - S.walkK) * Math.min(1, dt * 8);
    }
    C.px = C.x; C.pz = C.z; C.pyaw = C.yaw;
    const s = S.state, t = S.t, clock = st.clock;
    const crouchWant = s === 'rushCrouch' || s === 'rush' ? 0.85 : s === 'skid' ? 1 : s === 'stuck' ? 0.35 : s === 'dead' || s === 'dying' ? 0.6 : s === 'dazed' ? 0.5 : 0;
    S.crouch += (crouchWant - S.crouch) * Math.min(1, dt * 7);
    const flail = s === 'flipped' || s === 'dazed', dying = s === 'dying' || s === 'dead', dk = s === 'dead' ? 1 : s === 'dying' ? ss(0, 1.1, t) : 0;
    const inv = sp > 1e-3 ? 1 / sp : 0;
    for (const L of legs) {
      const ph = S.gait + (L.grp ? Math.PI : 0) + L.i * 0.35;
      const tv = (L.t.x * lx + L.t.z * lz) * inv;
      let lift = Math.max(0, Math.sin(ph)) * P.lift * S.walkK + S.crouch * 0.3 + Math.sin(clock * 1.3 + L.i + L.side) * 0.015;
      let sw = Math.cos(ph) * P.swing * S.walkK * (0.4 + 0.6 * Math.abs(tv)) * (tv < 0 ? -1 : 1);
      if (flail) { const k = s === 'flipped' ? 1 : 0.45; lift = lift * (1 - k) + k * (0.25 + 0.4 * Math.sin(clock * 13 + L.i * 1.7 + L.side)); sw += k * 0.25 * Math.sin(clock * 11 + L.i * 2.1); }
      if (dying) { lift = lerp(lift, 0.55 + 0.08 * L.i, dk); sw *= 1 - dk; }
      Q1.setFromAxisAngle(UP, sw); Q2.setFromAxisAngle(L.k, lift); L.hip.quaternion.multiplyQuaternions(Q1, Q2);
    }
    let pitch = 0, roll = 0;
    if (s === 'slamLift') pitch = -0.13 * ss(0, 0.5, t / Math.max(0.1, S.dur));
    else if (s === 'slam') pitch = lerp(-0.13, 0.15, ss(0, T.slam.fall, t));
    else if (s === 'stuck') { pitch = 0.12; roll = 0.025 * Math.sin(clock * 38); }
    else if (s === 'pinch' || s === 'pinchOpen') pitch = 0.06;
    else if (s === 'rush') roll = -S.side * 0.09;
    else if (s === 'skid') roll = S.side * 0.1;
    else if (s === 'dazed') { roll = 0.08 * Math.sin(clock * 9); pitch = 0.05 * Math.sin(clock * 7); }
    else if (s === 'dig' || s === 'ambushDig') roll = 0.05 * Math.sin(clock * 22);
    const bob = -Math.abs(Math.sin(S.gait)) * 0.035 * S.walkK + Math.sin(clock * 1.7) * 0.012;
    body.position.y = bodyRestY + (bob - S.crouch * 0.28) / K;
    body.rotation.set(pitch, 0, roll);
    let th = 0.25 + 0.05 * Math.sin(clock * 1.9), ph = 0, op = 0.05, ths = 0.15, phs = 0, ops = 0.05, snap = false;
    switch (s) {
      case 'forage': if (S.pick > 0) { phs = -0.5; ths = 0.3 + 0.25 * Math.sin(clock * 9); ops = 0.15 + 0.15 * Math.sin(clock * 9 + 1); } th = 0.18; break;
      case 'notice': th = 0.6; ph = 0.15; break;
      case 'display': case 'beckon': th = 0.9 + 0.45 * Math.sin(t * 5.7); ph = 0.25; op = 0.2 + 0.2 * Math.sin(t * 5.7 + 1); break;
      case 'face': th = 0.38 + 0.08 * Math.sin(clock * 2.1); ph = 0.1; ths = 0.25; break;
      case 'slamLift': th = 1.35 * ss(0, 0.6, t / Math.max(0.1, S.dur)) + 0.04 * Math.sin(clock * 31); ph = 0.08; op = 0.3; break;
      case 'slam': th = lerp(1.35, P.stab, Math.min(1, (t / T.slam.fall) ** 2)); op = 0.1; snap = true; break;
      case 'stuck': th = P.stab + 0.03 * Math.sin(clock * 29); op = 0.05; snap = true; break;
      case 'sweepWind': th = -0.08; ph = T.sweep.from * ss(0, 0.6, t / Math.max(0.1, S.dur)); op = 0.15; break;
      case 'sweep': th = -0.05; ph = lerp(T.sweep.from, T.sweep.to, ss(0, 1, t / T.sweep.dur)); snap = true; break;
      case 'sweepRec': th = -0.05; ph = lerp(T.sweep.to, 0.1, ss(T.sweep.rec - 0.45, T.sweep.rec, t)); snap = true; break;
      case 'pinchOpen': th = 0.4; ths = 0.45; ops = 0.6 * ss(0, 0.3, t); break;
      case 'pinch': th = 0.4; ths = 0.3; ops = 0; snap = true; break;
      case 'pinchRec': th = 0.4; ths = 0.3; break;
      case 'rushCrouch': case 'rush': case 'skid': th = 0.55; ph = 0.3; ths = 0.4; break;
      case 'dazed': case 'flipped': th = 0.1 + 0.25 * Math.sin(clock * 8); ph = 0.2 * Math.sin(clock * 6); ths = 0.2 + 0.2 * Math.sin(clock * 9); break;
      case 'dying': case 'dead': th = lerp(th, -0.05, dk); ph = lerp(0, 0.3, dk); ths = lerp(ths, -0.2, dk); op = 0.2; break;
      default: break;
    }
    const e = snap ? 1 : Math.min(1, dt * 9);
    ext.th += (th - ext.th) * e; ext.ph += (ph - ext.ph) * e; ext.op += (op - ext.op) * Math.min(1, dt * 14);
    ext.ths += (ths - ext.ths) * Math.min(1, dt * 10); ext.phs += (phs - ext.phs) * Math.min(1, dt * 8); ext.ops += (ops - ext.ops) * (s === 'pinch' ? 1 : Math.min(1, dt * 14));
    Q1.setFromAxisAngle(UP, ext.ph); Q2.setFromAxisAngle(AL, ext.th * P.raise); clawL.quaternion.copy(RL).premultiply(Q2).premultiply(Q1);
    Q1.setFromAxisAngle(UP, ext.phs); Q2.setFromAxisAngle(AR, ext.ths * P.raise); clawR.quaternion.copy(RR).premultiply(Q2).premultiply(Q1);
    if (pinL && !st.pinGone) { Q3.setFromAxisAngle(OL, ext.op * P.open); pinL.quaternion.copy(RPL).premultiply(Q3); }
    if (pinR) { Q3.setFromAxisAngle(OR, ext.ops * P.open); pinR.quaternion.copy(RPR).premultiply(Q3); }
    flashSet235(shell, S.flash, 0.06, 0.05, 0.045);
    root.updateMatrixWorld(true);
    clawL.localToWorld(CW.tip.copy(tipL)); clawL.localToWorld(CW.base.set(0, 0, 0));
    clawR.localToWorld(CW.sTip.copy(tipR)); clawR.localToWorld(CW.sBase.set(0, 0, 0));
  }
  const fall = { on: false, vy: 0, spin: 0, ax: new THREE.Vector3(1, 0, 0) };
  function spawnRing(x, z) {
    let q = null; for (const R of rings) if (!R.o.visible) { q = R; break; }
    if (!q) return;
    q.t = 0; q.life = 0.9 + Math.random() * 0.6; q.o.position.set(x, F333 ? surface329(x, z, TIDE329.clock) + 0.015 : TIDE329.level + 0.012, z); q.o.scale.setScalar(1); q.o.visible = true;
  }
  function pop333(x0, z0, top) {
    const a = Math.random() * TAU, r = Math.random() * B3.spread, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, sy = surface329(x, z, TIDE329.clock);
    boilAdd333(x, z, 0.65 + 0.35 * Math.random()); spawnRing(x, z);
    particles.burst('spray', V.set(x, sy + 0.02, z), 3, po(0.35, 1.4, 0.2, 0.45));
    const dep = sy - top; if (dep > 0.15) particles.burst('bubble333', V.set(x0, top + 0.03, z0), 3, po(0.12, dep * 1.15, 0.3, 1));
    if (S.dist < 26 && S.blubT <= 0) { S.blubT = 0.7 + Math.random() * 0.6; snd('yuBlub227', 0.55); }
  }
  function spit333(x, y, z) {
    particles.burst('grain283', V.set(x, y, z), 5, po(0.7, 2.3, 0.3, 0.8)); particles.burst('mud', V, 2, po(0.5, 2.0, 0.25, 0.7)); particles.burst('spray', V, 2, po(0.4, 2.4, 0.2, 0.5));
    S.heave333 = 1; if (S.dist < 22) snd('yuBlub227', 0.32);
  }
  function spurt333() {
    const u = clamp(S.t / Math.max(0.1, S.dur), 0, 1); S.bubT = lerp(R3.spurt[0], R3.spurt[1], u);
    const a = Math.random() * TAU, rr = T.ambush.r * lerp(R3.rim[0], R3.rim[1], Math.random()), bx = S.lockX + Math.cos(a) * rr, bz = S.lockZ + Math.sin(a) * rr;
    if (depthAt(bx, bz) > 0.04) { spawnRing(bx, bz); particles.burst('spray', V.set(bx, surface329(bx, bz, TIDE329.clock) + 0.02, bz), 2, po(0.5, 1.4 + 2.2 * u, 0.25, 0.7)); }
    else { particles.burst('grain283', V.set(bx, ground(bx, bz) + 0.05, bz), 2, po(0.6, 1.3 + 2.4 * u, 0.25, 0.9)); particles.burst(Math.random() < 0.55 ? 'mud' : 'spray', V, 1, po(0.4, 1.5 + 2.4 * u, 0.2, 0.6)); }
  }
  function fx(dt, h) {
    const s = S.state, under = s === 'buried' || s === 'ambushMove' || s === 'ambushRing';
    let mk = 0, mx = C.x, mz = C.z;
    if (s === 'buried') mk = 1;
    else if (s === 'dig' || s === 'ambushDig') mk = ss(0.2, 1, S.t / (s === 'dig' ? T.dig : S.dur));
    else if (s === 'emerge') mk = 1 - ss(0, 0.4, S.t / T.emerge);
    else if (s === 'ambushMove' || s === 'ambushRing') { mk = F333 && s === 'ambushRing' ? 0.75 * (1 - ss(0, R3.sink, S.t / Math.max(0.1, S.dur))) : 0.75 + (s === 'ambushRing' ? 0.12 * Math.sin(st.clock * 30) : 0.05 * Math.sin(st.clock * 9)); mx = S.bx; mz = S.bz; }
    mound.visible = mk > 0.02;
    if (F333) S.heave333 = Math.max(0, S.heave333 - dt * 2.5);
    const breathe = F333 && s === 'buried' ? 1 + 0.025 * Math.sin(st.clock * 1.3) + 0.07 * S.heave333 : 1;
    if (mound.visible) { mound.position.set(mx, ground(mx, mz) - 0.02, mz); mound.scale.set(0.55 + 0.45 * mk, mk * breathe, 0.55 + 0.45 * mk); }
    if (breath) { breath.visible = S.alive && s === 'buried' && mound.visible; if (breath.visible) breath.position.set(mx, ground(mx, mz) - 0.02 + MH * mk * breathe + 0.012, mz); }
    if (hole) { hole.visible = S.alive ? !under && s !== 'dig' && s !== 'emerge' : true; if (hole.visible) hole.position.set(T.burrow.x, gB + 0.025, T.burrow.z); }
    if (crack && F333) {
      if (s === 'ambushRing') { ringU.value = clamp(S.t / Math.max(0.1, S.dur), 0, 1); crack.material.opacity = 1; crack.position.set(S.lockX, ground(S.lockX, S.lockZ) + 0.03, S.lockZ); crack.scale.setScalar(1); }
      else crack.material.opacity = Math.max(0, crack.material.opacity - dt * 0.8);
      crack.visible = crack.material.opacity > 0.01;
    } else if (crack) {
      const want = s === 'ambushRing' ? ss(0, 0.7, S.t / Math.max(0.1, S.dur)) : 0;
      crack.material.opacity = want > 0 ? want * 0.95 : Math.max(0, crack.material.opacity - dt * 0.9);
      crack.visible = crack.material.opacity > 0.01;
      if (crack.visible) { if (s === 'ambushRing') crack.position.set(S.lockX, ground(S.lockX, S.lockZ) + 0.03, S.lockZ); crack.scale.setScalar(0.7 + 0.3 * Math.max(want, 1 - crack.material.opacity)); }
    }
    const near = S.dist < 48;
    if (F333 && s === 'buried') {
      if (S.alive && S.dist < B3.near) {
        const top = ground(mx, mz) - 0.02 + MH * mk * breathe;
        if (depthAt(mx, mz) > 0.04) { S.pop333 -= dt; if (S.pop333 <= 0) { if (S.popN333 > 0) { S.popN333--; S.pop333 = rnd(B3.gap); } else { S.popN333 = Math.floor(rnd(B3.group)); S.pop333 = rnd(B3.pops); } pop333(mx, mz, top); } }
        else if (S.dist < B3.spitNear) { S.spit333 -= dt; if (S.spit333 <= 0) { S.spit333 = rnd(B3.spit); spit333(mx, top + 0.04, mz); } }
      }
    } else if (near && (s === 'buried' || s === 'ambushMove' || s === 'ambushRing' || s === 'dig')) {
      S.bubT -= dt;
      if (F333 && s === 'ambushRing' && S.bubT <= 0) spurt333();
      else if (S.bubT <= 0) {
        S.bubT = s === 'ambushRing' ? 0.08 : s === 'buried' ? 0.35 + Math.random() * 0.55 : 0.3;
        const ring = s === 'ambushRing', a = Math.random() * TAU, rr = ring ? T.ambush.r * (0.8 + 0.2 * Math.random()) : Math.random() * 1.3 * Math.max(0.4, mk);
        const bx = (ring ? S.lockX : mx) + Math.cos(a) * rr, bz = (ring ? S.lockZ : mz) + Math.sin(a) * rr;
        if (depthAt(bx, bz) > 0.04) { spawnRing(bx, bz); particles.burst('foam', V.set(bx, (F333 ? surface329(bx, bz, TIDE329.clock) : TIDE329.level) + 0.03, bz), 2, po(0.5, 0.9, 0.3, 0.6));   if (S.dist < 24 && S.blubT <= 0) { S.blubT = 0.9 + Math.random() * 0.8; snd('yuBlub227', 0.5); } }
        else particles.burst('grain283', V.set(bx, ground(bx, bz) + 0.05, bz), 2, po(0.8, 1.2, 0.3, 0.9));
      }
    }
    S.blubT -= dt;
    for (const R of rings) {
      if (!R.o.visible) continue;
      R.t += dt; const u = R.t / R.life;
      if (u >= 1) { R.o.visible = false; continue; }
      R.o.scale.setScalar(1 + u * 6); R.o.material.opacity = 0.7 * (1 - u) * (1 - u); R.o.position.y = F333 ? surface329(R.o.position.x, R.o.position.z, TIDE329.clock) + 0.015 : TIDE329.level + 0.012;
    }
    if (F333) boilStep333(dt, T.burrow.x, T.burrow.z, TIDE329.rate >= 0 ? B3.drift : -B3.drift, B3.drift * 0.4);
    if (fall.on && pinL) {
      fall.vy -= 12 * dt; pinL.position.y += fall.vy * dt; Q1.setFromAxisAngle(fall.ax, fall.spin * dt); pinL.quaternion.premultiply(Q1);
      const gy = ground(pinL.position.x, pinL.position.z) + 0.12;
      if (pinL.position.y <= gy) { pinL.position.y = gy; fall.on = false; sandAt(pinL.position.x, gy, pinL.position.z, 5, 0.8); snd('gamaThud227', 0.5, false); }
    }
  }
  function breakClaw(drop) {
    if (!pinL || st.pinGone) return;
    st.pinGone = true;
    if (!drop) { pinL.visible = false; return; }
    pinL.updateWorldMatrix(true, false);
    const p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); pinL.matrixWorld.decompose(p, q, sc);
    clawL.remove(pinL); d.scene.add(pinL); pinL.position.copy(p); pinL.quaternion.copy(q); pinL.scale.copy(sc); pinL.visible = true;
    fall.on = true; fall.vy = 2.5; fall.spin = 5 + Math.random() * 4; fall.ax.set(Math.random() - 0.5, 0.2, Math.random() - 0.5).normalize();
  }
  function fixClaw() {
    if (!pinL || !st.pinGone) return;
    st.pinGone = false; fall.on = false;
    if (pinL.parent !== clawL) { pinL.parent?.remove(pinL); clawL.add(pinL); }
    pinL.position.copy(PLpos); pinL.quaternion.copy(RPL); pinL.scale.copy(PLscale); pinL.visible = true;
  }
  function sync() {
    if (!S.alive) return;
    S.engaged = false; S.roll = 0; S.closeT = 0; S.twice = false;
    if (isOpen()) { S.state = 'forage'; S.t = 0; S.sink = 0; S.pick = rnd(T.area.pick); C.x = T.burrow.x; C.z = T.burrow.z; pickPoint(); }
    else { S.state = 'buried'; S.t = 0; S.sink = SINK; C.x = T.burrow.x; C.z = T.burrow.z; }
    C.px = C.x; C.pz = C.z;
  }
  function reset(full) {
    if (full) { S.alive = true; S.hp = S.maxHp; S.rage = false; S.broken = false; S.clawDmg = 0; S.deadT = 0; S.dropped = false; S.sinceFlip = 1e9; fixClaw(); }
    S.flash = 0; C.yaw = Math.random() * TAU; C.pyaw = C.yaw;
    sync();
  }
  const rec = () => (d.rec ? d.rec() : null) || st.rec0;
  function keepWounds() {
    const r = rec(); if (!r) return;
    if (S.alive && S.hp < S.maxHp) { r.h = clamp(Math.round(S.hp / S.maxHp * 1000), 1, 999); if (S.broken) r.b = 1; else delete r.b; }
    else { delete r.h; delete r.b; }
  }
  function load(r0) {
    const c = clean331(r0);
    reset(true);
    if (c && c.h) { S.hp = Math.max(1, S.maxHp * c.h / 1000); S.rage = S.hp < S.maxHp * T.rageAt; if (c.b) { S.broken = true; S.clawDmg = S.maxHp; breakClaw(false); } }
  }
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, deflects: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, breaks: 0, flips: 0, tides: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [] };
  const st = { clock: 0, dt: 0, killT: -99, bar: '', lag: 1, stgDisp: null, wasDead: false, fell: false, grace: graceState223(), home: true, on: false, pinGone: false, first: false, rec0: {} };
  const ZS = { stuck: false, flipped: false, dug: false, guard: false };
  const GUARD = new Set(T.guard);
  const R = { dmg: 0, killed: false, broke: false, flipped: false };
  const zones = [{ part: 'shell', c: new THREE.Vector3(), r: 0.52 * K }, { part: 'claw', c: new THREE.Vector3(), r: 0.2 * K, at: 0.45 }, { part: 'claw', c: new THREE.Vector3(), r: 0.16 * K, at: 1 }, { part: 'small', c: new THREE.Vector3(), r: 0.14 * K }];
  for (const L of legs) zones.push({ part: 'leg', c: new THREE.Vector3(), r: 0.14 * K, leg: L });
  function zoneCenters() {
    body.localToWorld(zones[0].c.set(0, -0.04, 0));
    zones[1].c.lerpVectors(CW.base, CW.tip, zones[1].at); zones[2].c.copy(CW.tip);
    zones[3].c.lerpVectors(CW.sBase, CW.sTip, 0.6);
    for (let i = 4; i < zones.length; i++) zones[i].leg.hip.localToWorld(zones[i].c.copy(zones[i].leg.mid));
  }
  const contact = new THREE.Vector3(), sweepV = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.42 * K }, sepOpt = { maxStep: 0.2 }, lensOpt = { lateral: true, side: 1 };
  const capAt = (r) => { const cx = Math.cos(C.yaw) * 0.23 * K, cz = -Math.sin(C.yaw) * 0.23 * K; cap.ax = C.x + cx; cap.az = C.z + cz; cap.bx = C.x - cx; cap.bz = C.z - cz; cap.r = r; return cap; };
  function takeHit(dmg, part, charge, bear) {
    R.dmg = 0; R.killed = false; R.broke = false; R.flipped = false;
    if (!S.alive) return R;
    S.hp = Math.max(0, S.hp - dmg); R.dmg = dmg; S.flash = 0.4 + 0.6 * charge;
    if (!S.engaged) engage('struck');
    if (part === 'claw' && !S.broken) { S.clawDmg += dmg; if (broke331(S.clawDmg, S.maxHp)) { S.broken = true; R.broke = true; } }
    if (S.hp <= 0) {
      S.alive = false; R.killed = true; S.diedBroken = S.broken; S.deadT = 0; S.dropped = false; S.sink = Math.min(S.sink, 0.4);
      set('dying'); snd('critClack166', 0.8); snd('gamaThud227', 0.9, true);
      return R;
    }
    if (flips331({ charge, part, bear, state: S.state, since: S.sinceFlip })) { S.sinceFlip = 0; set('flipped'); R.flipped = true; }
    if (!S.rage && S.hp < S.maxHp * T.rageAt) { S.rage = true; emit('rage'); snd('critClack166', 1.3); snd('eagleClack222', 1.1); }
    return R;
  }
  function swing(charge, reach, opt = {}) {
    const s = S.state;
    if (!S.alive || !root.visible || S.dist > reach + 4.5 || s === 'buried' || s === 'ambushMove' || s === 'ambushRing') return false;
    const Hh = hunter;
    zoneCenters();
    let best = null, bs = 0;
    for (const z of zones) {
      const gz = ground(z.c.x, z.c.z);
      if (z.c.y + z.r < gz + 0.05 || Math.abs(z.c.y - (Hh.pos.y + 0.9)) > 1.9 + z.r * 0.5) continue;
      const dx = z.c.x - Hh.pos.x, dz = z.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - z.r, ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const q = dd - (z.part === 'claw' && s === 'stuck' ? 0.5 : 0) - (z.part === 'shell' && s === 'flipped' ? 1.5 : 0);
        if (!best || q < bs) { best = z; bs = q; }
      }
    }
    if (!best) return false;
    const w = Hh.weaponId, bear = wrap(Math.atan2(Hh.pos.x - C.x, Hh.pos.z - C.z) - C.yaw), tough = traitOf(w).toughFloor;
    ZS.stuck = s === 'stuck'; ZS.flipped = s === 'flipped'; ZS.dug = s === 'dig' || s === 'emerge' || s === 'ambushDig' || s === 'burst' || s === 'dazed'; ZS.guard = GUARD.has(s);
    const mul = zoneMul331(best.part, bear, ZS, tough), defl = deflects331(best.part, bear, ZS, tough);
    const pierced = !defl && plate331(best.part, bear, ZS);
    const weak = (best.part === 'claw' && ZS.stuck) || (best.part === 'shell' && ZS.flipped) || s === 'dazed';
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: false, level: d.levelOf(w) }) * mul * (opt.dmgMul ?? 1)));
    const res = takeHit(dmg, best.part, charge, bear), big = res.killed || res.broke || res.flipped;
    contact.copy(Hh.pos).setY(Math.max(Hh.pos.y + 0.5, Math.min(best.c.y, Hh.pos.y + 1.6))).sub(best.c); if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1); contact.normalize().multiplyScalar(best.r * 0.85).add(best.c);
    const f = Hh.forward(tmp2); sweepV.set(-f.z, 0, f.x);
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) * (defl ? 0.55 : 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (res.broke || res.flipped ? 0.06 : 0);
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const Cs = SLASH.cam, ck = 0.45 + 0.55 * charge, hard = !weak && (best.part === 'shell' || best.part === 'claw');
    cam.trauma = Math.min(1, cam.trauma + (Cs.trauma + charge * Cs.traumaCharge) * (opt.shake ?? 1) * (defl ? 0.5 : hard ? 0.8 : 1));
    cam.fovPunch = Cs.fov + Cs.fovCharge * charge;
    cam.impact = { k: 1, t: 0, push: Cs.push * ck * (defl ? 0.5 : 1), kick: Cs.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweepV.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || big);
    if (defl) {
      snd('critClack166', 1.4, true);
      particles.burst('spark', contact, 8 + Math.round(charge * 6), po(4.5, 2.5, 0.6, 1)); particles.burst('chip', contact, 3, po(2.5, 2.5, 0.6, 1));
      d.addFloat('弾かれた', tmp.copy(contact).setY(contact.y + 0.5), '');
      tally.deflects++;
    } else {
      particles.burst('ichor', contact, 4 + Math.round(charge * 6), po(3.5 + charge * 2, 2, 0.45, 1));
      particles.burst('chip', contact, 3 + Math.round(charge * 4), po(3, 2.2, 0.6, 1));
      if (charge >= 0.5 || weak || big) { d.shock?.spawn(contact, 0.45 + charge * 0.7, 0xf0d2b0); d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, weak ? 0xfff0dc : 0xffe2c0); }
      Hh.addBlood?.('hit', 1, { charge, weapon: w });
      if (pierced) d.addFloat('貫いた', tmp.copy(contact).setY(contact.y + 1.1), 'head');
    }
    d.addFloat(String(res.dmg), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, weak));
    tally.hits++; tally.dmg += res.dmg;
    d.log(`crab331 hit ${res.dmg} c=${charge.toFixed(2)} ${best.part}${defl ? ' deflected' : ''} x${mul} hp=${Math.round(S.hp)} ${s}`);
    fx233Hit('crab', contact, sweepV, charge, (weak ? 1 : 0) | (res.killed ? 2 : 0) | (big ? 4 : 0) | (hard || defl ? 8 : 0) | (res.broke ? 128 : 0));
    if (res.broke) emit('break');
    if (res.flipped) emit('flip');
    if (res.killed) onKill();
    return true;
  }
  function onKill() {
    G.slowmo = KILL.slowmo.len; sfx.killBlow?.(1); st.killT = st.clock;
    const r = rec(); st.first = !(r && r.k); if (r) { r.k = (r.k || 0) + 1; r.s = 1; delete r.h; delete r.b; }
    tally.kills.push({ t: +tally.fightT.toFixed(1), hits: tally.hits, taken: tally.taken, broken: S.broken, weapon: hunter.weaponId });
    setTimeout(() => { d.banner('討伐', T.title + '「' + T.name + '」を仕留めた', 2.4); $('banner')?.classList.add('kill'); }, 700);
    try { d.onKill?.('crab331', { broken: S.broken, rage: S.rage }); } catch (e) { console.warn('[crab331] onKill', e); }
    d.log('crab331 killed ' + JSON.stringify(tally.kills[tally.kills.length - 1]));
  }
  function dress(it, id) {
    const Pc = T.piece[id], geo = id === 'shiomaneShell' ? bodyGeo : clawGeo;
    if (!Pc || !geo || !it || !it.mesh) return;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const b = geo.boundingBox, base = it.mesh.scale.x || 1, m = new THREE.Mesh(geo, shell.clone());
    it.mesh.traverse((o) => { if (o.isMesh) o.visible = false; });
    if (id === 'shiomaneShell') { const k = Pc.w / Math.max(0.05, (b.max.x - b.min.x) * base); m.scale.set(k, k * Pc.squash, k); m.position.y = -b.min.y * k * Pc.squash; m.rotation.y = Math.random() * TAU; }
    else { const k = Pc.len / Math.max(0.05, (b.max.z - b.min.z) * base); m.scale.setScalar(k); m.position.y = -b.min.y * k; m.rotation.y = Math.random() * TAU; }
    m.castShadow = true; m.receiveShadow = true; m.name = 'crab331-piece';
    it.mesh.add(m); it.ownMats = true;
  }
  function placeDrops() {
    const ids = drops331({ broken: S.diedBroken });
    if (COOK286.on) for (let i = meat335(S.diedBroken); i > 0; i--) ids.push(SEAFIN335.meat.id);
    const spots = dropSpots331(ids.length, C, hunter.pos);
    ids.forEach((id, i) => {
      const to = new THREE.Vector3(spots[i][0], 0, spots[i][1]);
      d.resolveLootSpot(to); to.y = ground(to.x, to.z);
      const it = d.makeLoot(id, new THREE.Vector3(C.x, ground(C.x, C.z) + 1.4, C.z), to, -i * 0.12, false);
      dress(it, id);
    });
    d.saveGame('crab331 drops'); d.log('crab331 drops ' + ids.join(','));
  }
  function hideAll() { root.visible = false; mound.visible = false; if (hole) hole.visible = false; if (crack) crack.visible = false; for (const q of rings) q.o.visible = false; if (breath) breath.visible = false; if (F333) boilClear333(); }
  function tick(dt) {
    st.clock += dt;
    const h = hunter, far = Math.hypot(h.pos.x - T.burrow.x, h.pos.z - T.burrow.z);
    const home = atHome299(h.pos.x, h.pos.z, d.LAYOUT.gateZ - 3);
    if (!S.alive && ((home && !st.home) || (S.deadT > 90 && Math.hypot(h.pos.x - C.x, h.pos.z - C.z) > 70))) reset(true);
    st.home = home;
    const on = far < 125 || S.engaged;
    if (!on) { if (st.on) { st.on = false; hideAll(); } if (!S.alive) S.deadT += dt; st.wasDead = h.state === 'dead'; fight223('shiomane', false); return; }
    if (!st.on) { st.on = true; if (!S.engaged) sync(); }
    const was = S.engaged && S.alive;
    S.hold = busy223('shiomane') || graceHolds223(st.grace, dt, h.pos.x, h.pos.z) || firstHeld235() || !!(d.quiet && d.quiet());
    update(dt, h);
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i];
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt(); G.hitstop = 0.1; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.75 : 0.5));
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(h.pos).setY(h.pos.y + 2), 'ouch'); tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        d.log(`crab331 ${e.kind} hit the hunter ${e.dmg} hp=${h.hp}`);
      } else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'engage') { d.banner(T.title + '「' + T.name + '」', '正面は大鋏と甲羅が刃を阻む。横か後ろへ回り、脚を斬れ', 2.4); const r = rec(); if (r) r.s = 1; d.log('crab331 engages (' + e.why + ')'); }
      else if (e.type === 'rage') d.banner(T.name, '怒った。予兆が短くなり、砂に潜って足元から来る', 2);
      else if (e.type === 'break') { tally.breaks++; d.banner('大鋏が割れた', '叩きつけと薙ぎ払いが弱まった。倒せば大鋏がもう一つ', 2.4); d.addFloat('大鋏が割れた！', tmp.copy(CW.tip).setY(CW.tip.y + 1.4), 'head'); snd('stagCrack233', 1.3); breakClaw(true); particles.burst('chip', CW.tip, 10, po(4, 3, 0.8, 1.3)); }
      else if (e.type === 'flip') { tally.flips++; d.addFloat('裏返った！', tmp.set(C.x, ground(C.x, C.z) + 2.6, C.z), 'head'); snd('gamaThud227', 1.0, true); sandAt(C.x, ground(C.x, C.z) + 0.3, C.z, 12, 1.3); }
      else if (e.type === 'tide') { tally.tides++; d.addFloat('潮が満ちてきた…', tmp.set(C.x, ground(C.x, C.z) + 3, C.z), ''); }
      else if (e.type === 'dugIn') {
        keepWounds();
        if (e.fought || S.hp < S.maxHp) { d.banner('潮が満ちる', T.name + 'は砂に潜った。受けた傷はそのまま、次の引き潮にまた出てくる', 3); d.saveGame('crab331 dug in'); }
        d.log('crab331 dug in, hp kept ' + Math.round(S.hp) + (S.broken ? ' (claw cracked)' : ''));
      } else if (e.type === 'giveup') { tally.giveUps++; if (e.why === 'dead') { st.fell = true; tally.deaths++; } else d.addFloat(T.name + 'は干潟へ戻った', tmp.set(C.x, ground(C.x, C.z) + 2.6, C.z), ''); d.log('crab331 gives up (' + e.why + '), hp kept ' + Math.round(S.hp)); }
      else if (e.type === 'drops') placeDrops();
    }
    evs.length = 0;
    if (S.engaged && S.alive) { tally.fightT += dt; if (!was) tally.fights++; }
    const r = rec();
    if (r && !r.s && S.alive && S.dist < 32 && !signHeld225() && (S.state === 'buried' || root.visible)) {
      r.s = 1;
      if (S.state === 'buried') d.banner('砂の膨らみから泡が立つ', '潮が引けば何か出てきそうだ', 3);
      else if (!S.engaged) d.banner('干潟に何かいる', '小屋ほどもある蟹が、片方だけ大きな鋏を振っている', 3);
    }
    const s = S.state;
    if (h.state !== 'dead' && root.visible && S.dist < 4.2 && s !== 'rush' && S.sink < 0.8 && !airHold239(h)) {
      capAt(0.42 * K);
      if (capsuleClear(h.pos, 0.38, cap) < 0) {
        const ox = h.pos.x, oz = h.pos.z; sepOpt.maxStep = 6 * dt; capsulePush(h.pos, 0.38, cap, sepOpt);
        if (!Number.isFinite(h.pos.x + h.pos.z)) { h.pos.x = ox; h.pos.z = oz; } else h.pos.y = Math.max(h.pos.y, ground(h.pos.x, h.pos.z));
      }
    }
    if (BOSS223.on && st.wasDead && h.state !== 'dead') { if (st.fell && S.alive) { S.hp = Math.min(S.maxHp, S.hp + S.maxHp * 0.15); keepWounds(); sync(); } st.fell = false; graceStart223(st.grace, h.pos.x, h.pos.z); }
    st.wasDead = h.state === 'dead';
    fight223('shiomane', S.alive && S.engaged);
    root.visible = S.state !== 'buried' && S.state !== 'ambushMove' && S.state !== 'ambushRing';
    if (root.visible) pose(dt, h); else { C.px = C.x; C.pz = C.z; C.pyaw = C.yaw; }
    fx(dt, h);
  }
  function bossHud(dt) {
    const el = $('boss'); if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg'), own = (S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3);
    if (st.bar && !own) { st.bar = ''; if (hudRelease223('shiomane', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (!own || !hudClaim223('shiomane', el)) return;
    if (!st.bar) { st.bar = 'shiomane'; nameEl.textContent = T.title + '「' + T.name + '」'; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
    const b = S.alive ? S.hp / S.maxHp : 0; st.lag = b >= st.lag ? b : Math.max(b, st.lag - dt * 0.3);
    el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`; el.querySelector('.lag').style.transform = `scaleX(${st.lag.toFixed(4)})`; el.style.display = 'block';
  }
  const objF = { text: '', target: null };
  const LINES = {
    display: '大鋏を振り上げて招いている' + sm('向かってくる。正面は大鋏が刃を阻む'),
    slamLift: '大鋏を振り上げた！' + sm('鋏の先が落ちてくる。先の下から横へ。刺されば斬りどころ'), slam: '叩きつけ！' + sm('横へ転がれ'),
    stuck: '大鋏が砂に刺さった！' + sm('今だ。大鋏を斬れば割れる。溜めて脚や脇腹を斬れば裏返る'),
    sweepWind: '大鋏を低く引いた！' + sm('前を薙ぎ払う。転がるか跳ぶか、後ろへ回れ'), sweep: '薙ぎ払い！', sweepRec: '隙だ！' + sm('伸びきった大鋏と脇腹を斬れ'),
    pinchOpen: '小さい鋏が開いた' + sm('正面を挟む。横へずれろ'), pinch: '挟み！',
    rushCrouch: '横腹を向けて脚を鳴らしている！' + sm('横へ走ってくる。走る向きの外へ'), rush: '横走り！', skid: '脚を滑らせた！' + sm('隙だ。溜めて脚か脇腹を斬れば裏返る'),
    ambushDig: '砂に潜った！' + sm('膨らみが足元へ寄ってくる。止まったら輪の外へ'), ambushMove: '砂の膨らみが寄ってくる！' + sm('止まって輪になったら外へ跳べ'), ambushRing: '足元が割れる！' + sm('輪の外へ'),
    dazed: '目を回している！' + sm('どこを斬っても深く入る'), flipped: '裏返った！' + sm('腹を斬れ。柔らかい'),
    beckon: '水際で大鋏を振って招いている' + sm('深みには入ってこない。干潟に戻れば向かってくる'),
    retreat: '潮が満ちてきた' + sm('巣穴へ戻っていく。潜りきるまでは斬れる'), dig: '砂に潜っていく！' + sm('潜りきるまでは刃が深く入る。傷は次の引き潮まで残る'),
  };
  function objective(loot) {
    const h = hunter;
    if (S.alive && S.engaged) {
      objF.target = null;
      const late = left331(TIDE329.t, WIN, TIDE.period);
      objF.text = LINES[S.state] || (late > 0 && late < T.tide.late ? '潮が満ちてくる' + sm('もうすぐ砂に潜る。傷は次の引き潮まで残る') : '大潮招きを倒す' + sm('正面は大鋏と甲羅が刃を阻む。横か後ろへ回り、脚を斬れ'));
      return objF;
    }
    if (loot && !S.alive) for (const l of G.loot) if (!l.picked && CRAB331_IDS.includes(l.id) && Math.hypot(l.to.x - h.pos.x, l.to.z - h.pos.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    if (!st.on || !S.alive) return null;
    const hb = Math.hypot(h.pos.x - T.burrow.x, h.pos.z - T.burrow.z);
    if (S.state === 'buried' && hb < 24) { objF.target = null; objF.text = '砂の膨らみから泡が立つ' + sm('潮が引けば何か出てきそうだ'); return objF; }
    if (root.visible && S.dist < 30 && (S.state === 'forage' || S.state === 'notice')) { objF.target = null; objF.text = '大潮招きが干潟に出ている' + sm('近づくと大鋏を振って招く。潮が満ちれば砂に潜る'); return objF; }
    return null;
  }
  const TELLS = { slamLift: 1, sweepWind: 1, pinchOpen: 1, rushCrouch: 1, ambushMove: 1, ambushRing: 1, display: 1 };
  const telling = () => (S.engaged && S.alive && TELLS[S.state] ? S.state : '');
  function mood(m) { if (hunter.state === 'dead') return m; if (S.alive && S.engaged) return telling() ? 'tell' : 'combat'; return !S.alive && st.clock - st.killT < 8 ? 'kill' : m; }
  const opening = () => S.state === 'stuck' || S.state === 'sweepRec' || S.state === 'skid' || S.state === 'dazed' || S.state === 'flipped' || S.state === 'dig';
  function aim() {
    if (!S.alive || !S.engaged || !opening() || !root.visible) return null;
    if (S.state === 'stuck' && !S.broken) aimP.lerpVectors(CW.base, CW.tip, 0.55); else body.localToWorld(aimP.set(0, 0, 0));
    return Math.hypot(aimP.x - hunter.pos.x, aimP.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3.5 ? null : aimP;
  }
  function lockPoint(F) {
    if (!S.alive || !root.visible || !st.on || S.sink > 1) return null;
    lockP.set(C.x, ground(C.x, C.z) + MIDY * 0.9 + 0.2, C.z);
    return Math.hypot(lockP.x - hunter.pos.x, lockP.z - hunter.pos.z) > F ? null : lockP;
  }
  function lensOff(p) {
    if (!root.visible || S.dist > 14 || S.sink > 1) return;
    const g = ground(C.x, C.z); if (p.y > g + 0.6 * K || p.y < g - 0.3) return;
    capAt(0.45 * K + 0.1); if (capsuleClear(p, 0.3, cap) >= 0) return;
    lensOpt.side = ((hunter.pos.x - C.x) * Math.cos(C.yaw) - (hunter.pos.z - C.z) * Math.sin(C.yaw)) >= 0 ? -1 : 1;
    const ox = p.x, oz = p.z; capsulePush(p, 0.3, cap, lensOpt); if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; }
  }
  function chain(b0) {
    if (!b0 || b0.__crab331) return; b0.__crab331 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, aim: b0.aim };
    b0.swing = (c, r, o) => swing(c, r, o) || b.swing(c, r, o);
    b0.update = (dt) => { b.update(dt); tick(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (l) => objective(l) || b.objective(l);
    b0.mood = (m) => mood(b.mood(m));
    b0.aim = () => b.aim() || aim();
  }
  load(rec());
  const MOVES = { slam: 1, sweep: 1, pinch: 1, rush: 1, ambush: 1 };
  const api = { T, S, C, swing, update: tick, chain, objective, lockPoint, lensOff, tally, takeHit, load,
    near: (r) => S.alive && S.engaged && S.dist < r,
    get alive() { return S.alive; }, get fighting() { return S.engaged; }, get out() { return S.alive && root.visible && st.on; }, get spotted() { const r = rec(); return !!(r && r.s); },
    get rest336() { return rest336; },
    get move() { return S.state; }, get telling() { return telling(); }, get x() { return C.x; }, get z() { return C.z; }, get open() { return opening(); },
    force(k) {
      if (k === 'out') { S.forceT = 60; if (S.state === 'buried') { S.hold = false; set('emerge'); } }
      else if (k === 'engage') { if (S.state === 'buried') { S.forceT = Math.max(S.forceT, 60); set('forage'); S.sink = 0; } engage('test'); }
      else if (MOVES[k]) { if (!S.engaged) api.force('engage'); if (S.state === 'face' || busyState(S.state)) { set('face'); choose(hunter, k); } }
      else if (k === 'retreat') { S.forceT = 0; retreat(); }
      else if (k === 'flip') { if (S.alive && root.visible) { S.sinceFlip = 0; set('flipped'); emit('flip'); } }
      else if (k === 'break') { if (S.alive && !S.broken) { S.broken = true; S.clawDmg = S.maxHp; emit('break'); } }
      else if (k === 'buried') { S.forceT = 0; S.engaged = false; set('buried'); S.sink = SINK; C.x = T.burrow.x; C.z = T.burrow.z; }
      else if (k === 'reset') reset(true);
    },
    place(x, z) { if (Number.isFinite(x + z)) { C.x = x; C.z = z; C.px = x; C.pz = z; S.wx = x; S.wz = z; } },
    info: () => ({ state: S.state, t: +S.t.toFixed(2), hp: Math.round(S.hp), maxHp: S.maxHp, engaged: S.engaged, alive: S.alive, hold: S.hold, rage: S.rage, broken: S.broken, clawDmg: Math.round(S.clawDmg),
      x: +C.x.toFixed(1), z: +C.z.toFixed(1), yaw: +C.yaw.toFixed(2), sink: +S.sink.toFixed(2), dist: +S.dist.toFixed(1), bear: +S.bear.toFixed(2),
      tide: { level: +TIDE329.level.toFixed(3), open: isOpen(), left: Math.round(left331(TIDE329.t, WIN, TIDE.period)), window: [Math.round(WIN.from), Math.round(WIN.len)], depth: +(TIDE329.level - gB).toFixed(2) },
      burrow: { x: T.burrow.x, z: T.burrow.z, ground: +gB.toFixed(3) }, legs: legs.length, rec: clean331(rec()), tally, face333: F333 ? { w: +S.w333.toFixed(2), settle: +Math.min(9, S.settle333).toFixed(2) } : null }) };
  if (typeof window !== 'undefined') window.__crab331 = api;
  console.info('[crab331] 大潮招き ready: ' + legs.length + ' legs, burrow ground ' + gB.toFixed(2) + ', out ' + Math.round(WIN.len) + ' s of the ' + TIDE.period + ' s tide');
  return api;
}
