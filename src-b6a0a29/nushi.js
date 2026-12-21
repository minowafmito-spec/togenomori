import * as THREE from 'three';
import { blow252 } from './fix252.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { ARENA, NUSHI_SPAWN, valleyHeight, valleyDepth, valleyWaterLevel, VALLEY, NPCS, NUSHI211W } from './valley-data.js';
import { makeChargeWarning } from './fx.js';
import { NUSHI_BREAK_TELLS, toughMul } from './branch203.js';
import { dryBlocked, dryStep, waterWetK } from './branch203.js';
const Q170 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const NUSHI170 = {
  on: !(Q170 && Q170.get('nushi170') === '0'),
  name: '淵ヌシ',
  hp: 2300,
  wakeR: 16,
  leaveR: 32,
  resetR: 50,
  roam: 15.5,
  speed: { crawl: 1.35, swim: 2.0, retreat: 1.9, turn: 1.15, turnWater: 1.6 },
  think: [0.45, 1.1],
  near: 4.2,
  rageAt: 0.5,
  bite: { tell: 0.95, tellRage: 0.74, dur: 0.42, rec: 1.15, range: 3.4, arc: 0.95, dmg: 18, heavy: false, hitR: 1.3 },
  tail: { tell: 0.8, tellRage: 0.62, dur: 0.5, rec: 0.95, range: 6, from: 1.75, flank: 1.25, dmg: 20, heavy: true, hitR: 1.05 },
  lunge: { tell: 1.15, tellRage: 0.9, dur: 0.6, rec: 1.8, min: 6.5, max: 11.5, cone: 0.42, dist: 9, dmg: 32, heavy: true, hitR: 1.45, cd: [6, 9] },
  spit: { tell: 0.75, dur: 0.4, gap: [1.6, 2.6], range: 17, dmg: 10, hitR: 0.95 },
  retreatAt: [0.62, 0.3],
  heal: { rate: 0.012, cap: 0.1, time: 9, min: 4 },
  dry: { max: 22, rain: 0.6, wet: 6, lunge: 3, tired: 5.5, after: 0.35 },
  mul: { tail: 0.45, tiredHead: 1.6, water: 0.85 },
  staggerAt: 320, flinch: 0.7,
  death: { roll: 1.3, settle: 2.4, sink: 0.14, drops: 2.6 },
  float: 0.62, sunk: 1.12,
};
export const NUSHI176 = {
  on: !(Q170 && Q170.get('nushi176') === '0'),
  surface: { breachR: 10.5, minDepth: 0.35, glide: 1.25, rise: 0.55, roarAt: 2.0, end: 3.4, lift: 0.28, splash: 2.6 },
  lunge: { crouch: 0.34, back: 0.32, splayF: 0.32, splayB: 0.12, legRoll: 0.65, kicks: [0.22, 0.5, 0.74], rasp: 0.84, lash: 0.22, tremble: 0.018,
    rear: 0.55, rearHead: 0.62, rearPitch: 0.16, rearY: 0.22, kickSize: 1.7 },
  swell: { headX: 0.09, headY: 0.13, jawX: 0.34, jawY: 1.05 },
  spit: { rise: 0.42, jet: 7, size: 2.0, splash: 18 },
  dry: { grey: 1.0, tint: [1.0, 0.9, 0.76], lift: 0.62, rough: 0.97 },
  flash: [0.04, 0.037, 0.033],
};
export const NUSHI185 = {
  on: !(Q170 && Q170.get('nushi185') === '0'),
  band: { bite: { w: 3.8, len: 4.4, back: 0.4 }, tail: { w: 3.6, len: 5.6 }, lunge: { w: 2.6, extra: 2.4 }, spit: { w: 1.5 }, peak: 0.42, ignite: 0.4, fade: 4, floor: 0.05 },
  tailRaise: [0.32, 0.22, 0.2, 0.18], tailCurl: 0.16, rattleEvery: 0.09,
  biteSwell: 0.7, biteRear: 0.35, steam: 9,
  glow: [0.11, 0.032, 0.006], glowPulse: 14,
};
export const NUSHI190 = {
  on: !(Q170 && Q170.get('fix190') === '0'),
  tell: 1.15, tellRage: 0.9, from: 0.2, to: 0.8, hitR: 0.8, headR: 0.75,
  surge: 1.3, surgeTo: 0.55, surgeStop: 2.8,
};
export const NUSHI204 = {
  on: !(Q170 && Q170.get('water204') === '0') && !(Q170 && Q170.get('water194') === '0'),
  absorb: [2.2, 1.3, 1.5], deep: [0.004, 0.009, 0.008],
};
export const NUSHI211 = {
  on: !(Q170 && Q170.get('nushi211') === '0'),
  keepR: 9.5, safeR: NUSHI211W.safeR, shoreIn: 1.5, hushR: 12,
  wetFrom: 0.03, wetFull: 0.22, wetRate: 3,
  dark: 0.7,
  sheen: 0.3,
  absorbK: 1.6,
  spine: [2.45, 4.2, 0.85],
};
export const NUSHI219 = {
  on: !(Q170 && Q170.get('nushi219') === '0'),
  file: 'assets/models/nushi219.glb', scale: 1.5,
  spine: [2.48, 3.52, 0.62],
  bedSink: 0.45,
};
export const TELL220 = {
  on: !(Q170 && Q170.get('tell220') === '0'),
  rim: { col: [0.85, 0.74, 0.6], k: 0.3, power: 4.5, rise: 0.06, fall: 0.3, end: 0.72, endK: 0.55, head: 1.6, tail: 2.2 },
  eye: { col: [1.0, 0.66, 0.3], k: 0.32, r: 0.075 },
  mouth: { col: [0.5, 0.2, 0.15], k: 0.05, r: 1.3 },
  drool: 0.1, splashAt: 0.32,
  tail: { lift: 0.07, raise: [0.05, 0.02, -0.04, -0.06], curl: 0.24, sweepLift: 0.04 },
};
const K219 = NUSHI219.on ? NUSHI219.scale : 1;
const GIRTH219 = 0.38;
const ELDER211 = (NPCS.find((n) => n.id === 'elder') || { pos: [13, 258] }).pos;
const BLOW211 = new Set(['biteTell', 'bite', 'tailTell', 'tail', 'lungeTell', 'lunge', 'spitTell', 'spit']);
const SW170 = { headX: 0.06, headY: 0.08, jawX: 0.18, jawY: 0.55 };
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const lerp = (a, b, t) => a + (b - a) * t;
async function loadModel() {
  try {
    const res = await fetch((NUSHI219.on ? NUSHI219.file : 'assets/models/nushi.glb') + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    const gltf = await new GLTFLoader().parseAsync(buf, 'assets/models/');
    return gltf.scene;
  } catch (e) {
    console.info('[nushi] model not used: ' + (e && e.message));
    return null;
  }
}
export async function createNushi(deps) {
  const T = NUSHI170;
  if (!T.on) return null;
  const src = await loadModel();
  if (!src) return null;
  const model = src.getObjectByName('Nushi') || src;
  const root = new THREE.Group(); root.name = 'Nushi170';
  root.add(model);
  model.position.set(0, 0, 0); model.rotation.set(0, 0, 0);
  const K = K219;
  model.scale.setScalar(K);
  const hitK = (r) => (r - GIRTH219) * K + GIRTH219;
  const M = {
    near: T.near * K, biteR: T.bite.range * K, biteHit: hitK(T.bite.hitR), tailR: T.tail.range * K, tailHit: hitK(T.tail.hitR),
    lungeMin: T.lunge.min * K, lungeMax: T.lunge.max * K, lungeDist: T.lunge.dist * K, lungeHit: hitK(T.lunge.hitR),
    hitR190: hitK(NUSHI190.hitR), headR190: hitK(NUSHI190.headR), surge: NUSHI190.surge * K, surgeStop: NUSHI190.surgeStop * K,
    float: T.float * K, sunk: T.sunk * K, head: 2.2 * K, headY: 0.6 * K, flank: 4.6 * K,
    capA: 2.25 * K, capB: 1.7 * K, capR: 0.82 * K, capRd: 0.95 * K, gait: 1.05 * K,
    spine: NUSHI219.on ? NUSHI219.spine.map((v) => v * K) : NUSHI211.spine,
  };
  const P = {};
  for (const n of ['Body', 'Head', 'Jaw', 'Tail1', 'Tail2', 'Tail3', 'Tail4', 'LegFL', 'LegFR', 'LegBL', 'LegBR']) P[n] = model.getObjectByName(n);
  if (!P.Body || !P.Head) return null;
  let skin = null;
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    if (!skin) { skin = o.material.clone(); skin.name = 'Nushi Skin 170'; }
    o.material = skin;
  });
  for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (skin[k]) skin[k].anisotropy = 8;
  const skinBase = { r: skin.roughness, col: skin.color.clone() };
  const D176 = NUSHI176.dry, dryU = { value: 0 };
  const U220 = TELL220.on && NUSHI176.on && skin.map ? {
    uT2Rim: { value: new THREE.Vector4(0, -999, 0, 1) }, uT2RimC: { value: new THREE.Vector4(0, 0, 0, TELL220.rim.power) },
    uT2EyeL: { value: new THREE.Vector4(0, -999, 0, 0.1) }, uT2EyeR: { value: new THREE.Vector4(0, -999, 0, 0.1) }, uT2EyeC: { value: new THREE.Vector3() },
    uT2Mouth: { value: new THREE.Vector4(0, -999, 0, 1) }, uT2MouthC: { value: new THREE.Vector3() },
  } : null;
  if (NUSHI176.on && skin.map) {
    const f = (v) => v.toFixed(3);
    const u204 = NUSHI204.on, VW = VALLEY.water, N219 = NUSHI219.on;
    skin.onBeforeCompile = (sh) => {
      sh.uniforms.uNDry = dryU;
      sh.fragmentShader = sh.fragmentShader
        .replace('void main() {', 'uniform float uNDry;\n' + (u204 ? 'varying vec3 vN204Wp;\n' : '') + 'void main() {')
        .replace('#include <map_fragment>', `#include <map_fragment>
        {
          float nL = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          vec3 nDust = vec3(${D176.tint.map(f).join(', ')}) * nL * ${f(D176.lift)};
          float nKeep = 0.0;${N219 ? `
          // NUSHI219 the mouth's wet flesh (pink: red over green, green near blue) does not dry: dried to the hide's
          // dust the open gape read as a grey metal bowl
          vec3 nC = diffuseColor.rgb;
          nKeep = smoothstep(0.25, 0.4, (nC.r - nC.g) / max(nC.r, 0.01)) * (1.0 - smoothstep(0.15, 0.3, (nC.g - nC.b) / max(nC.g, 0.01)));` : ''}
          diffuseColor.rgb = mix(diffuseColor.rgb, nDust, uNDry * ${f(D176.grey)} * (1.0 - nKeep));
        }`);
      if (NUSHI211.on) {
        sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {
          const vec3 nLw = vec3(0.3, 0.59, 0.11);
          float nIrr = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, nLw) / max(dot(diffuseColor.rgb, nLw), 0.03);
          float nSp = dot(reflectedLight.directSpecular, nLw), nCap = ${f(NUSHI211.sheen)} * nIrr;
          if (nSp > nCap) reflectedLight.directSpecular *= nCap / max(nSp, 1e-5);
        }`);
      }
      if (u204) {
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vN204Wp;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvN204Wp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{
          float nWl = ${VW.w0.toFixed(3)} - ${VW.slope.toFixed(4)} * clamp(vN204Wp.z - ${VW.from.toFixed(1)}, 0.0, ${VW.len.toFixed(1)});
          vec3 nTr = exp(-vec3(${NUSHI204.absorb.map((v) => f(v * (NUSHI211.on ? NUSHI211.absorbK : 1))).join(', ')}) * clamp(nWl - vN204Wp.y, 0.0, 3.0));
          outgoingLight = outgoingLight * nTr + vec3(${NUSHI204.deep.map(f).join(', ')}) * (1.0 - nTr);
        }
#include <opaque_fragment>`);
      }
      if (U220) {
        Object.assign(sh.uniforms, U220);
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vT220Wp;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvT220Wp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader
          .replace('void main() {', 'varying vec3 vT220Wp;\nuniform vec4 uT2Rim;\nuniform vec4 uT2RimC;\nuniform vec4 uT2EyeL;\nuniform vec4 uT2EyeR;\nuniform vec3 uT2EyeC;\nuniform vec4 uT2Mouth;\nuniform vec3 uT2MouthC;\nvoid main() {')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float tFr = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), uT2RimC.w);
          float tRm = 1.0 - smoothstep(uT2Rim.w * 0.55, uT2Rim.w, distance(vT220Wp, uT2Rim.xyz));
          vec3 tAdd = uT2RimC.rgb * tFr * tRm;
          float tEy = max(1.0 - smoothstep(uT2EyeL.w * 0.35, uT2EyeL.w, distance(vT220Wp, uT2EyeL.xyz)), 1.0 - smoothstep(uT2EyeR.w * 0.35, uT2EyeR.w, distance(vT220Wp, uT2EyeR.xyz)));
          tAdd += uT2EyeC * tEy;
          vec3 tC = diffuseColor.rgb;
          float tFl = smoothstep(0.25, 0.4, (tC.r - tC.g) / max(tC.r, 0.01)) * (1.0 - smoothstep(0.15, 0.3, (tC.g - tC.b) / max(tC.g, 0.01)));
          tAdd += uT2MouthC * tFl * (1.0 - smoothstep(uT2Mouth.w * 0.5, uT2Mouth.w, distance(vT220Wp, uT2Mouth.xyz)));
          totalEmissiveRadiance += tAdd;
        }`);
      }
    };
    skin.customProgramCacheKey = () => 'nushiSkin176' + (u204 ? 'uw204' : '') + (NUSHI211.on ? 'n211' : '') + (N219 ? 'n219' : '') + (U220 ? 't220' : '');
    skin.needsUpdate = true;
  }
  const rest = {};
  for (const [k, n] of Object.entries(P)) if (n) rest[k] = { p: n.position.clone(), r: n.rotation.clone(), s: n.scale.clone() };
  const hx = P.Head.userData || {};
  const headAt = new THREE.Vector3(); P.Head.updateWorldMatrix(true, false);
  model.updateMatrixWorld(true);
  const toHead = new THREE.Matrix4().copy(P.Head.matrixWorld).invert();
  const mouthL = new THREE.Vector3(...(hx.mouthFront || [0, 0.47, 2.42])).applyMatrix4(model.matrixWorld).applyMatrix4(toHead);
  const eyes220 = Array.isArray(hx.eyes) && hx.eyes.length >= 6 ? hx.eyes : [-0.32, 1.03, 2.1, 0.32, 1.03, 2.1];
  const eyeL220 = new THREE.Vector3(eyes220[0], eyes220[1], eyes220[2]).applyMatrix4(model.matrixWorld).applyMatrix4(toHead);
  const eyeR220 = new THREE.Vector3(eyes220[3], eyes220[4], eyes220[5]).applyMatrix4(model.matrixWorld).applyMatrix4(toHead);
  const E220 = { rim: 0, eye: 0, mouth: 0, tail: false };
  const v220 = new THREE.Vector3();
  deps.scene.add(root);
  const band = NUSHI185.on ? makeChargeWarning(deps.scene) : null;
  const bandFloor = (x, z) => { const g = valleyHeight(x, z), w = valleyWaterLevel(z); return Number.isFinite(w) && w > g ? w : g; };
  const bandSt = { on: false, op: 0 };
  const legs = [['LegFL', 0, -1], ['LegBR', 0, 1], ['LegFR', 0.5, 1], ['LegBL', 0.5, -1]].filter((l) => P[l[0]]).map(([n, off, side]) => ({ n: P[n], base: rest[n].p, off, side, front: n[3] === 'F', z: 0, y: 0 }));
  const tails = ['Tail1', 'Tail2', 'Tail3', 'Tail4'].map((n) => P[n]).filter(Boolean);
  const S = {
    state: 'asleep', t: 0, x: NUSHI_SPAWN.pos[0], z: NUSHI_SPAWN.pos[1], y: 0, facing: Math.atan2(NUSHI_SPAWN.face[0] - NUSHI_SPAWN.pos[0], NUSHI_SPAWN.face[1] - NUSHI_SPAWN.pos[1]),
    hp: T.hp, maxHp: T.hp, dry: 0, stagger: 0, sinceStag: 9, healLeft: 0, poolT: 0, retreats: 0, lungeCd: 4, think: 1, side: 1,
    hit: false, aimX: 0, aimZ: 0, spitT: 0, flash: 0, jolt: 0, gait: 0, moveK: 0, yawV: 0, wet: 1, tellKind: '',
    alive: true, fought: false, half: false, biteRun: 0, outing: 0, deadAt: null, dropped: false, rally: [], ev: [], wake: 0, bubbleT: 1,
    dist: 99, ang: 0, kills: 0, lastHurt: 0, rec: 0, sweepFrom: 0,
    bx: 0, bz: 0, breached: false, waveT: 0, jetEnd: false, hitWake: false, hx: 0, hz: 262,
    tailA: NaN, rattleT: 0, glow: 0,
    safe: false, look: 1, inW: 0,
  };
  const ev = S.ev;
  const fwdX = () => Math.sin(S.facing), fwdZ = () => Math.cos(S.facing);
  const ground = (x, z) => valleyHeight(x, z);
  const water = (z) => valleyWaterLevel(z);
  const AC = ARENA.centre, PC = ARENA.pool.centre;
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
  const mouth = new THREE.Vector3(), headC = new THREE.Vector3();
  const spheres = [
    { node: P.Body, l: new THREE.Vector3(0, 0.05, 0.55), r: 0.92 * K, head: false, tail: false, c: new THREE.Vector3() },
    { node: P.Body, l: new THREE.Vector3(0, 0.05, -0.75), r: 0.86 * K, head: false, tail: false, c: new THREE.Vector3() },
    { node: P.Head, l: new THREE.Vector3(0, 0.02, 0.62), r: 0.66 * K, head: true, tail: false, c: new THREE.Vector3() },
    ...(P.Tail1 ? [{ node: P.Tail1, l: new THREE.Vector3(0, 0, -0.26), r: 0.44 * K, head: false, tail: true, c: new THREE.Vector3() }] : []),
    ...(P.Tail2 ? [{ node: P.Tail2, l: new THREE.Vector3(0, 0, -0.26), r: 0.33 * K, head: false, tail: true, c: new THREE.Vector3() }] : []),
  ];
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: M.capR };
  const sfxAt = () => deps.sfx.at(S.x, S.z);
  const burst = (type, x, y, z, n, o) => deps.particles?.burst(type, tmp3.set(x, y, z), n, o);
  const emit = (type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const rallyNow = (why) => { for (const cb of S.rally) try { cb(why, S.x, S.z); } catch (e) { console.warn('[nushi] rally', e); } };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; if (state === 'tired') S.wentTired = true; };
  const depthAt = (x, z) => valleyDepth(x, z);
  const inWater = () => depthAt(S.x, S.z) > 0.28;
  const soaking = () => depthAt(S.x, S.z) > 0.55;
  const dryHeld = () => dryBlocked(depthAt(S.x, S.z));
  const rage = () => S.hp < S.maxHp * T.rageAt;
  function reset(asleep = true, full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.x = NUSHI_SPAWN.pos[0]; S.z = NUSHI_SPAWN.pos[1];
    S.facing = Math.atan2(NUSHI_SPAWN.face[0] - S.x, NUSHI_SPAWN.face[1] - S.z);
    S.hp = kept ? S.keep : S.maxHp; S.dry = 0; S.stagger = 0; S.lungeCd = 4; S.alive = true; S.fought = false; S.biteRun = 0;
    if (!kept) { S.retreats = 0; S.half = false; S.keep = 0; S.wentTired = false; }
    S.deadAt = null; S.dropped = false; S.flash = 0; S.jolt = 0; S.wake = 0; S.glow = 0;
    if (band) { band.visible = false; band.material.opacity = 0; bandSt.on = false; }
    if (asleep) set('asleep');
    root.visible = true;
    root.position.set(S.x, ground(S.x, S.z), S.z); root.rotation.y = S.facing;
  }
  function steer(tx, tz, speed, dt, stopAt = 0) {
    const want = Math.atan2(tx - S.x, tz - S.z), err = wrap(want - S.facing);
    const tr = (inWater() ? T.speed.turnWater : T.speed.turn) * dt;
    const dy = clamp(err, -tr, tr);
    S.facing = wrap(S.facing + dy);
    const d = Math.hypot(tx - S.x, tz - S.z);
    const v = d > stopAt ? speed * clamp(Math.cos(err) * 1.2, 0.12, 1) : 0;
    const step = Math.min(v * dt, Math.max(0, d - stopAt));
    return move(fwdX() * step, fwdZ() * step) + Math.abs(dy) * 1.1;
  }
  function move(dx, dz) {
    const ox = S.x, oz = S.z;
    S.x += dx; S.z += dz;
    const ax = S.x - AC[0], az = S.z - AC[1], ad = Math.hypot(ax, az);
    if (ad > T.roam) { S.x = AC[0] + ax / ad * T.roam; S.z = AC[1] + az / ad * T.roam; }
    if (NUSHI211.on) {
      const ex = S.x - ELDER211[0], ez = S.z - ELDER211[1], ed = Math.hypot(ex, ez), K = NUSHI211.keepR;
      if (ed < K) {
        if (ed > 1e-4) { S.x = ELDER211[0] + ex / ed * K; S.z = ELDER211[1] + ez / ed * K; }
        else { S.x = ox; S.z = oz; }
      }
    }
    for (const c of deps.colliders || []) {
      if (Math.abs(c.x - S.x) > 4 || Math.abs(c.z - S.z) > 4) continue;
      const cx = S.x - c.x, cz = S.z - c.z, cd = Math.hypot(cx, cz), m = c.r + 1.5;
      if (cd < m && cd > 1e-4) { S.x = c.x + cx / cd * m; S.z = c.z + cz / cd * m; }
    }
    if (!Number.isFinite(S.x + S.z)) { S.x = ox; S.z = oz; }
    return Math.hypot(S.x - ox, S.z - oz);
  }
  function sense(h) {
    const dx = h.pos.x - S.x, dz = h.pos.z - S.z;
    if (Number.isFinite(h.pos.x + h.pos.z)) { S.hx = h.pos.x; S.hz = h.pos.z; }
    S.dist = Math.hypot(dx, dz);
    S.ang = wrap(Math.atan2(dx, dz) - S.facing);
    S.safe = NUSHI211.on && h.state !== 'dead' && Math.hypot(h.pos.x - ELDER211[0], h.pos.z - ELDER211[1]) < NUSHI211.safeR;
  }
  function hold211(h, dt) {
    const dx = h.pos.x - PC[0], dz = h.pos.z - PC[1], dl = Math.hypot(dx, dz) || 1, r = ARENA.pool.radius - NUSHI211.shoreIn;
    const tx = PC[0] + dx / dl * r, tz = PC[1] + dz / dl * r;
    if (!Number.isFinite(tx + tz)) return steer(h.pos.x, h.pos.z, 0, dt);
    if (Math.hypot(tx - S.x, tz - S.z) > 0.8) return steer(tx, tz, T.speed.crawl, dt, 0.5);
    return steer(h.pos.x, h.pos.z, 0, dt);
  }
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    blow252(kind);
    if (S.hit || h.state === 'dead') return false;
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) return false;
    S.hit = true;
    const dl = Math.hypot(h.pos.x - fromX, h.pos.z - fromZ) || 1;
    emit('hitPlayer', { dmg, heavy, kind, dx: (h.pos.x - fromX) / dl, dz: (h.pos.z - fromZ) / dl });
    return true;
  }
  const flatDist = (v, h) => Math.hypot(v.x - h.pos.x, v.z - h.pos.z);
  function decide(h, dt) {
    const share = S.hp / S.maxHp;
    if (S.retreats < T.retreatAt.length && share < T.retreatAt[S.retreats]) { S.retreats++; S.healLeft = T.heal.cap * S.maxHp; set('retreat'); emit('retreat'); return; }
    if (S.dry >= T.dry.max && !dryHeld()) { set('tired'); sfxAt().pant110?.(1.2, 4); emit('tired'); return; }
    S.think -= dt;
    if (S.think <= 0 && h.state !== 'dead' && !S.safe) {
      const a = Math.abs(S.ang);
      headPoint(headC);
      const dh = flatDist(headC, h);
      const flank = a > T.tail.flank && S.dist < M.flank && S.biteRun >= 2;
      if ((a > T.tail.from && S.dist < M.tailR) || flank) { S.side = Math.sign(S.ang) || 1; S.biteRun = 0; tell('tailTell'); return; }
      if (dh < M.biteR && a < 1.05) { S.side = Math.sign(S.ang) || 1; S.biteRun++; tell('biteTell'); return; }
      if (S.lungeCd <= 0 && S.dist > M.lungeMin && S.dist < M.lungeMax && a < T.lunge.cone) { tell('lungeTell'); return; }
    }
  }
  function tell(state) {
    set(state); S.tellKind = state;
    S.think = rnd(T.think);
    const A = sfxAt();
    if (state === 'biteTell') A.hiss170?.(0.8);
    else if (state === 'tailTell') {
      A.slap170?.(0.45);
      if (NUSHI185.on) { A.rattle185?.(rage() ? T.tail.tellRage : T.tail.tell); S.tailA = Math.atan2(S.hx - S.x, S.hz - S.z); S.rattleT = 0; }
    }
    else if (state === 'lungeTell') A.swell170?.(rage() ? T.lunge.tellRage : T.lunge.tell);
    emit('tell', { kind: state });
  }
  function headPoint(out) { return out.set(S.x + fwdX() * M.head, S.y + M.headY, S.z + fwdZ() * M.head); }
  function startSurface(hit) {
    set('surface'); S.breached = false; S.hitWake = !!hit; S.waveT = 0; S.wake = hit ? 0.5 : 0;
    S.bx = S.x; S.bz = S.z;
    if (hit || !NUSHI176.on) return;
    const SF = NUSHI176.surface, dx = S.hx - PC[0], dz = S.hz - PC[1], dl = Math.hypot(dx, dz) || 1;
    let r = SF.breachR;
    for (; r > 2; r -= 0.5) if (depthAt(PC[0] + dx / dl * r, PC[1] + dz / dl * r) > SF.minDepth) break;
    const bx = PC[0] + dx / dl * r, bz = PC[1] + dz / dl * r;
    if (Number.isFinite(bx + bz)) { S.bx = bx; S.bz = bz; }
  }
  function surface176(h, dt) {
    const SF = NUSHI176.surface, tb = S.hitWake ? 0 : SF.glide, wl = water(S.z);
    let moved = 0;
    if (S.t < tb) {
      const dx = S.bx - S.x, dz = S.bz - S.z, d = Math.hypot(dx, dz);
      if (d > 0.3) S.facing = wrap(S.facing + clamp(wrap(Math.atan2(dx, dz) - S.facing), -4 * dt, 4 * dt));
      const v = Math.min(d, Math.max(T.speed.swim, d / Math.max(0.12, tb - S.t)) * dt);
      if (d > 1e-3) moved = move(dx / d * v, dz / d * v);
      S.wake = 0; goal.headPitch = -0.1;
      S.waveT -= dt;
      if (S.waveT <= 0 && S.t > 0.15) {
        S.waveT = 0.06;
        headPoint(tmp);
        burst('spray', tmp.x, wl + 0.03, tmp.z, 3, { speed: 1.8, up: 1.8, spread: 0.7, size: 1.7 });
        burst('foam', tmp.x, wl + 0.02, tmp.z, 2, { speed: 2.2, up: 0.8, spread: 0.9, size: 1.6 });
        const fx = fwdX(), fz = fwdZ();
        for (const s of [-1, 1]) burst('foam', S.x - fx * 0.6 + fz * s * 0.9, wl + 0.02, S.z - fz * 0.6 - fx * s * 0.9, 1, { speed: 1.4, up: 0.3, spread: 0.4, dir: tmp2.set(fz * s * 0.8 - fx * 0.4, 0, -fx * s * 0.8 - fz * 0.4) });
      }
      return moved;
    }
    const u = S.t - tb, roarAt = SF.roarAt - SF.glide, end = SF.end - SF.glide;
    if (!S.breached) {
      S.breached = true;
      const bx = S.x, bz = S.z;
      const K = SF.splash;
      burst('spray', bx, wl + 0.15, bz, 30, { speed: 2.4, up: 7, spread: 1.9, size: K });
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; burst('spray', bx + Math.sin(a) * 1.4 * K, wl + 0.05, bz + Math.cos(a) * 2 * K, 1, { speed: 4.5, up: 2.2, spread: 0.2, size: K * 0.8, dir: tmp2.set(Math.sin(a), 0.25, Math.cos(a)) }); }
      burst('foam', bx, wl + 0.2, bz, 16, { speed: 3.2, up: 4.2, spread: 2, size: K });
      burst('vapour', bx, wl + 1.25, bz, 4, { speed: 1.2, up: 1.0, spread: 1.6, size: 0.85 * K });
      sfxAt().splash170?.(1.6); sfxAt().bodyFall?.(0.5);
      emit('breach', { x: bx, z: bz });
    }
    S.wake = ss(tb, tb + SF.rise, S.t);
    goal.headPitch = u < 0.9 ? -0.62 : u < end - 0.6 ? -0.42 : -0.15;
    goal.jaw = u > roarAt - 0.1 && u < roarAt + 1.2 ? 0.8 : 0.05; goal.swell = u > roarAt - 0.2 && u < roarAt + 1.2 ? 0.6 : 0;
    goal.tailLift = 0.25 * (1 - ss(0.3, 1.5, u)); goal.tailCurl = 0.3 * Math.sin(u * 6) * (1 - ss(0.5, 1.6, u));
    if (u < 1.4 && Math.random() < dt * 16) burst('spray', S.x + (Math.random() - 0.5) * 1.6 * K, S.y + 1.0 * K, S.z + (Math.random() - 0.5) * 3.4 * K, 2, { speed: 0.6, up: 0.3, spread: 0.6, size: 1.4 });
    if (u < 1.0 && Math.random() < dt * 8) { headPoint(tmp); burst('spray', tmp.x, tmp.y + 0.3, tmp.z, 1, { speed: 1, up: 0.5, spread: 0.4 }); }
    if (u > roarAt && u - dt <= roarAt) { sfxAt().bellow170?.(1.7, 1.2); emit('roar'); }
    if (u > 0.6) S.facing = wrap(S.facing + clamp(S.ang, -1, 1) * dt * 0.9);
    if (u >= end) { set('emerge'); if (!S.fought) { S.fought = true; rallyNow('fight'); } emit('fight'); }
    return moved;
  }
  function lungeTell176(tl, t, dt) {
    const L6 = NUSHI176.lunge, k = ss(0, tl * 0.45, S.t), late = ss(tl * L6.rear, tl * 0.92, S.t);
    goal.crouch = L6.crouch * k * (1 - 0.55 * late); goal.back = L6.back * k; goal.splay = k; goal.swell = k; goal.tremble = k * (1 - 0.5 * late);
    goal.rear = late; goal.headPitch = 0.2 * k * (1 - late) - L6.rearHead * late; goal.jaw = 0.1 * k + 0.55 * late;
    goal.tailLift = 0.14 * k; goal.tailCurl = L6.lash * k * Math.sin(t * 11);
    for (let i = 0; i < L6.kicks.length; i++) {
      const at = tl * L6.kicks[i];
      if (!(S.t > at && S.t - dt <= at)) continue;
      const fx = fwdX(), fz = fwdZ();
      for (const L of legs) {
        if (!L.front && i !== 1) continue;
        L.n.getWorldPosition(tmp);
        const g = ground(tmp.x, tmp.z), wet = depthAt(tmp.x, tmp.z) > 0.05;
        tmp2.set(fz * L.side - fx * 0.3, 0.35, -fx * L.side - fz * 0.3);
        burst(wet ? 'spray' : 'grit', tmp.x, g + 0.08, tmp.z, 10, { speed: 3.6, up: 2.8, spread: 0.5, dir: tmp2, size: L6.kickSize });
        burst(wet ? 'vapour' : 'dust', tmp.x, g + (wet ? 0.45 : 0.15), tmp.z, 2, { speed: 1.4, up: 0.5, spread: 0.6, size: wet ? 1.5 : 1.3, dir: tmp2 });
      }
      sfxAt().hoofScrape?.();
    }
    if (S.t > tl * L6.rasp && S.t - dt <= tl * L6.rasp) sfxAt().hiss170?.(0.32);
  }
  function spitTell176(k, dt) {
    goal.rise = NUSHI176.spit.rise * k;
    if (Math.random() < dt * 18 * k) { headPoint(tmp); const a = Math.random() * TAU; burst('foam', tmp.x + Math.sin(a) * 0.9, water(S.z) + 0.03, tmp.z + Math.cos(a) * 0.9, 2, { speed: 0.8, up: 1.6, spread: 0.3 }); }
    if (k > 0.4 && Math.random() < dt * 10) { mouthPoint(mouth); burst('spray', mouth.x, mouth.y, mouth.z, 1, { speed: 0.6, up: 0.3, spread: 0.2 }); }
    const half = T.spit.tell * 0.5;
    if (S.t > half && S.t - dt <= half) sfxAt().hiss170?.(0.35);
  }
  function jet176(ux, uz, reach, h) {
    const J = NUSHI176.spit, R = T.spit.range;
    for (let i = 0; i < J.jet; i++) {
      const s = Math.random() * reach;
      burst('spray', mouth.x + ux * s, lerp(mouth.y, h.pos.y + 1.1, s / R), mouth.z + uz * s, 1, { speed: 7, up: 0.3, spread: 0.18, size: J.size, dir: tmp2.set(ux, 0.05, uz) });
    }
    if (Math.random() < 0.6) { const s = Math.random() * reach; burst('vapour', mouth.x + ux * s, lerp(mouth.y, h.pos.y + 1.1, s / R), mouth.z + uz * s, 1, { speed: 0.5, up: 0.3, spread: 0.3, size: 1.2 }); }
    const ex = mouth.x + ux * reach, ez = mouth.z + uz * reach, ey = lerp(mouth.y, h.pos.y + 1.1, reach / R);
    burst('spray', ex, ey, ez, 2, { speed: 3, up: 1.5, spread: 0.6 });
    if (!S.jetEnd && (reach >= R - 0.01 || S.hit || ey < ground(ex, ez) + 0.35)) {
      S.jetEnd = true;
      const gx = S.hit ? h.pos.x : ex, gz = S.hit ? h.pos.z : ez, gy = Math.max(ground(gx, gz), water(gz));
      if (Number.isFinite(gx + gz + gy)) {
        burst('spray', gx, gy + 0.1, gz, J.splash, { speed: 3, up: 3.5, spread: 1.2 });
        burst('vapour', gx, gy + 0.8, gz, 3, { speed: 0.8, up: 0.5, spread: 1, size: 1.3 });
        deps.sfx.at(gx, gz).splash170?.(0.7);
      }
    }
  }
  function bandAt(ox, oz, a, w, len, u) {
    if (!band || !Number.isFinite(ox + oz + a + w + len + u)) return;
    const B = NUSHI185.band;
    band.visible = true; bandSt.on = true;
    band.position.set(ox, bandFloor(ox, oz) + 0.06, oz);
    band.rotation.y = a;
    band.scale.set(w, 1, Math.max(0.5, len));
    band.userData.conform?.(bandFloor);
    band.userData.setProgress?.(u / B.ignite);
    const k = ss(0, 0.6, u);
    band.material.opacity = B.floor + (B.peak - B.floor) * k + (u > 0.8 ? Math.sin((S.clock || 0) * 40) * 0.06 + 0.06 : 0);
  }
  function rattle185(dt, k) {
    S.rattleT -= dt;
    if (S.rattleT > 0 || k < 0.25) return;
    S.rattleT = NUSHI185.rattleEvery;
    const p = tailTip(tmp);
    if (!Number.isFinite(p.x + p.y + p.z)) return;
    burst(S.wet > 0.5 ? 'spray' : 'grit', p.x, p.y, p.z, 2, { speed: 1.6, up: 1.4, spread: 0.5, size: 1.1 });
  }
  const pose = { bodyY: 0, bodyYaw: 0, bodyRoll: 0, headYaw: 0, headPitch: 0, jaw: 0, swell: 0, tailLift: 0, tailCurl: 0, tailRattle: 0, crouch: 0, splay: 0, roll: 0, back: 0, rise: 0, tremble: 0, rear: 0, tailRaise: 0 };
  const cur = { ...pose };
  const goal = { ...pose };
  function update(dt, h, ctx = {}) {
    ev.length = 0;
    if (!(dt > 0)) return ev;
    const t = (S.clock = (S.clock || 0) + dt);
    S.t += dt; S.sinceStag += dt;
    S.hunter190 = h;
    S.flash = Math.max(0, S.flash - dt * 4); S.jolt = Math.max(0, S.jolt - dt * 6);
    sense(h);
    const hA = Math.hypot(h.pos.x - AC[0], h.pos.z - AC[1]);
    if (h.state === 'dead') {
      if (!S.downSeen && S.alive && S.state !== 'asleep') {
        S.downSeen = true; S.hp = Math.min(S.maxHp, S.hp + 0.15 * S.maxHp); S.keep = S.hp; S.healLeft = 0;
        if (S.state !== 'home') set('home');
      }
    } else S.downSeen = false;
    for (const k in goal) goal[k] = 0;
    bandSt.on = false;
    let tellK = 0;
    let travel = 0;
    const R = rage(), Bt = T.bite, Tt = T.tail, Lt = T.lunge;
    const lookTo = () => clamp(S.ang, -0.5, 0.5);
    switch (S.state) {
      case 'asleep': {
        goal.headPitch = -0.12; goal.jaw = 0.02;
        S.bubbleT -= dt;
        if (S.bubbleT <= 0) { S.bubbleT = 2 + Math.random() * 3; headPoint(tmp); burst('foam', tmp.x, water(S.z) + 0.05, tmp.z, 2, { speed: 0.6, up: 1.2, spread: 0.4 }); }
        if (hA < T.wakeR && h.state !== 'dead' && h.pos.z > AC[1] - 26) { startSurface(false); S.outing++; sfxAt().splash170?.(0.7); emit('wake'); }
        break;
      }
      case 'surface': {
        if (NUSHI176.on) { travel = surface176(h, dt); break; }
        const k = ss(0, 1.4, S.t);
        goal.headPitch = S.t > 1 && S.t < 2.6 ? -0.42 : -0.15; goal.jaw = S.t > 1.1 && S.t < 2.4 ? 0.75 : 0.05; goal.swell = S.t > 0.9 && S.t < 2.4 ? 0.6 : 0;
        goal.tailLift = 0.15 * k;
        S.wake = k;
        if (S.t > 0.25 && S.t - dt <= 0.25) { burst('foam', S.x, water(S.z) + 0.2, S.z, 14, { speed: 2.4, up: 3, spread: 1.6 }); burst('vapour', S.x, water(S.z) + 1.0, S.z, 4, { speed: 0.8, up: 0.6, spread: 1.4, size: 1.5 }); sfxAt().splash170?.(1.2); }
        if (S.t > 1.1 && S.t - dt <= 1.1) { sfxAt().bellow170?.(1.7, 1.2); emit('roar'); }
        if (S.t > 1.1 && S.t < 2.4) { S.facing = wrap(S.facing + clamp(S.ang, -1, 1) * dt * 0.8); }
        if (S.t > 2.6) { set('emerge'); if (!S.fought) { S.fought = true; rallyNow('fight'); } emit('fight'); }
        break;
      }
      case 'emerge': {
        const dx = h.pos.x - PC[0], dz = h.pos.z - PC[1], dl = Math.hypot(dx, dz) || 1;
        const tx = PC[0] + dx / dl * (ARENA.pool.radius - 1), tz = PC[1] + dz / dl * (ARENA.pool.radius - 1);
        travel = steer(tx, tz, T.speed.swim, dt);
        goal.headYaw = lookTo();
        if (!inWater() || S.t > 7) { set('stalk'); S.think = 0.6; }
        break;
      }
      case 'stalk': {
        if (hA > T.leaveR || h.state === 'dead') { set('home'); break; }
        if (S.lungeCd > 0) S.lungeCd -= dt;
        decide(h, dt);
        if (S.state !== 'stalk') break;
        goal.headYaw = lookTo(); goal.headPitch = -0.05 + 0.04 * Math.sin(t * 0.9);
        if (S.safe) travel = hold211(h, dt);
        else if (S.dist > T.near) travel = steer(h.pos.x, h.pos.z, T.speed.crawl * (S.dist > 9 ? 1.15 : 1), dt, T.near);
        else travel = steer(h.pos.x, h.pos.z, 0, dt);
        break;
      }
      case 'biteTell': {
        const N9 = NUSHI190.on ? NUSHI190 : Bt, tl = R ? N9.tellRage : N9.tell, k = ss(0, tl, S.t);
        travel = steer(h.pos.x, h.pos.z, 0, dt * 0.6);
        goal.headYaw = -S.side * 0.42 * k; goal.bodyYaw = -S.side * 0.12 * k; goal.headPitch = -0.32 * k; goal.jaw = 0.85 * k; goal.swell = 0.3 * k; goal.crouch = 0.05 * k;
        if (NUSHI185.on) {
          const N5 = NUSHI185, B = N5.band.bite, f = M.head - B.back;
          goal.swell = N5.biteSwell * k; goal.rear = N5.biteRear * k; tellK = k;
          bandAt(S.x + fwdX() * f, S.z + fwdZ() * f, S.facing, B.w, B.len, S.t / tl);
          if (Math.random() < dt * N5.steam * k) { mouthPoint(mouth); burst('vapour', mouth.x, mouth.y + 0.1, mouth.z, 1, { speed: 0.5, up: 1.1, spread: 0.25, size: 1.2 }); }
        }
        if (U220) bite220(dt, tl, k);
        if (S.t >= tl) { set('bite'); S.sweepFrom = S.facing; }
        break;
      }
      case 'bite': {
        const u = clamp(S.t / Bt.dur, 0, 1), e = u * u * (3 - 2 * u);
        goal.headYaw = lerp(-S.side * 0.42, S.side * 0.5, e); goal.bodyYaw = lerp(-S.side * 0.12, S.side * 0.3, e);
        goal.headPitch = lerp(-0.32, 0.12, e); goal.jaw = u < 0.72 ? 0.9 : 0.02;
        S.facing = wrap(S.sweepFrom + S.side * 0.45 * e);
        if (u >= 0.72 && u - dt / Bt.dur < 0.72) sfxAt().snap170?.();
        const N9 = NUSHI190.on ? NUSHI190 : null;
        if (N9 && u < N9.surgeTo) {
          const dh = Math.hypot(h.pos.x - S.x, h.pos.z - S.z);
          const step = Math.min(M.surge / (N9.surgeTo * Bt.dur) * dt, Math.max(0, dh - M.surgeStop));
          if (step > 0 && Number.isFinite(step)) travel = move(fwdX() * step, fwdZ() * step);
        }
        if (!S.hit && (!N9 || (u >= N9.from && u <= N9.to))) {
          mouthPoint(mouth); headCentre(headC);
          const rM = N9 ? M.hitR190 : M.biteHit, rH = N9 ? M.headR190 : M.biteHit * 0.85;
          if ((flatDist(mouth, h) < rM || flatDist(headC, h) < rH) && Math.abs(h.pos.y - mouth.y) < 1.8) hurtHunter(h, Bt.dmg, Bt.heavy, 'bite', mouth.x, mouth.z);
        }
        if (S.t >= Bt.dur) { set('rec'); S.rec = Bt.rec; S.tellKind = 'biteRec'; }
        break;
      }
      case 'tailTell': {
        const tl = R ? Tt.tellRage : Tt.tell, k = ss(0, tl * 0.6, S.t);
        goal.tailLift = 0.32 * k; goal.tailCurl = -S.side * 0.32 * k; goal.bodyYaw = S.side * 0.14 * k; goal.tailRattle = k; goal.headYaw = lookTo() * 0.5;
        goal.crouch = 0.04 * k;
        if (NUSHI185.on) {
          const B = NUSHI185.band.tail, a = Number.isFinite(S.tailA) ? S.tailA : S.facing + Math.PI;
          goal.tailRaise = k; goal.tailCurl = -S.side * NUSHI185.tailCurl * k; tellK = k;
          bandAt(S.x - fwdX() * 0.6, S.z - fwdZ() * 0.6, a, B.w, B.len, S.t / tl);
          rattle185(dt, k);
        }
        if (TELL220.on) {
          const T2 = TELL220.tail;
          goal.tailLift = T2.lift * k; goal.tailRaise = k; goal.tailCurl = -S.side * T2.curl * k;
        }
        if (S.t > tl * 0.45 && S.t - dt <= tl * 0.45) { const p = tailTip(tmp); burst('grit', p.x, ground(p.x, p.z) + 0.1, p.z, 5, { speed: 1.6, up: 1.4, spread: 0.6 }); }
        if (S.t >= tl) { set('tail'); S.sweepFrom = S.facing; sfxAt().sweep110?.(0.5); }
        break;
      }
      case 'tail': {
        const u = clamp(S.t / Tt.dur, 0, 1), e = u * u * (3 - 2 * u);
        goal.tailLift = lerp(0.32, 0.08, u); goal.tailCurl = lerp(-S.side * 0.32, S.side * 0.6, e); goal.bodyYaw = lerp(S.side * 0.14, -S.side * 0.3, e);
        if (NUSHI185.on) goal.tailRaise = 1 - ss(0, 0.35, u);
        if (TELL220.on) {
          const T2 = TELL220.tail;
          goal.tailLift = lerp(T2.lift, T2.sweepLift, u); goal.tailRaise = 1 - ss(0, 0.35, u); goal.tailCurl = lerp(-S.side * T2.curl, S.side * 0.6, e);
        }
        S.facing = wrap(S.sweepFrom - S.side * 0.55 * e);
        if (!S.hit) for (let i = 1; i < tails.length; i++) {
          tails[i].getWorldPosition(tmp);
          if (flatDist(tmp, h) < M.tailHit && Math.abs(h.pos.y - tmp.y) < 1.6 * K) { hurtHunter(h, Tt.dmg, Tt.heavy, 'tail', S.x, S.z); break; }
        }
        if (u > 0.55 && u - dt / Tt.dur <= 0.55) { const p = tailTip(tmp); sfxAt().slap170?.(1); burst('grit', p.x, ground(p.x, p.z) + 0.1, p.z, 8, { speed: 3, up: 2, spread: 0.8 }); burst('dust', p.x, ground(p.x, p.z) + 0.2, p.z, 3, { speed: 1.4, up: 0.6, spread: 0.6, size: 0.8 }); }
        if (S.t >= Tt.dur) { set('rec'); S.rec = Tt.rec; S.tellKind = 'tailRec'; }
        break;
      }
      case 'lungeTell': {
        const tl = R ? Lt.tellRage : Lt.tell, k = ss(0, tl * 0.7, S.t);
        travel = steer(h.pos.x, h.pos.z, 0, dt * (S.t < tl * 0.75 ? 1 : 0.15));
        if (NUSHI176.on) lungeTell176(tl, t, dt);
        else {
          goal.crouch = 0.2 * k; goal.splay = k; goal.swell = k; goal.headPitch = 0.12 * k - 0.1 * ss(tl * 0.7, tl, S.t); goal.jaw = 0.12 * k; goal.tailLift = -0.05 * k;
        }
        if (NUSHI185.on) {
          const B = NUSHI185.band.lunge;
          tellK = k;
          bandAt(S.x + fwdX() * 1.2 * K, S.z + fwdZ() * 1.2 * K, S.facing, B.w, M.lungeDist + B.extra, S.t / tl);
        }
        if (S.t > tl * 0.55 && S.t - dt <= tl * 0.55) for (const L of legs) if (!L.front) { L.n.getWorldPosition(tmp); burst('grit', tmp.x, ground(tmp.x, tmp.z) + 0.05, tmp.z, 3, { speed: 1.2, up: 0.8, spread: 0.5 }); }
        if (S.t >= tl) { set('lunge'); S.lungeCd = rnd(Lt.cd); S.dry += T.dry.lunge; sfxAt().gallop?.(); }
        break;
      }
      case 'lunge': {
        const u = clamp(S.t / Lt.dur, 0, 1), v = 2 * M.lungeDist / Lt.dur * (1 - u);
        travel = move(fwdX() * v * dt, fwdZ() * v * dt);
        goal.crouch = 0.08; goal.jaw = u < 0.8 ? 0.95 : 0.1; goal.headPitch = -0.15; goal.swell = 0.4 * (1 - u);
        if (u > 0.8 && u - dt / Lt.dur <= 0.8) sfxAt().snap170?.();
        if (!S.hit) {
          mouthPoint(mouth); headCentre(headC);
          if ((flatDist(mouth, h) < M.lungeHit || flatDist(headC, h) < M.lungeHit) && Math.abs(h.pos.y - mouth.y) < 1.8) hurtHunter(h, Lt.dmg, Lt.heavy, 'lunge', S.x, S.z);
        }
        if (Math.random() < 0.5) { const bx = S.x - fwdX() * 0.6, bz = S.z - fwdZ() * 0.6; burst(inWater() ? 'foam' : 'grit', bx, S.y + 0.1, bz, 1, { speed: 2, up: 1.5, spread: 0.8 }); }
        if (S.t >= Lt.dur) { set('rec'); S.rec = Lt.rec; S.tellKind = 'lungeRec'; burst('dust', S.x + fwdX() * 1.5, S.y + 0.2, S.z + fwdZ() * 1.5, 4, { speed: 1.6, up: 0.5, spread: 1, size: 1 }); sfxAt().bodyFall?.(0.6); }
        break;
      }
      case 'rec': {
        const k = 1 - ss(S.rec * 0.6, S.rec, S.t);
        goal.headPitch = 0.16 * k; goal.jaw = (S.tellKind === 'lungeRec' ? 0.4 : 0.25) * k; goal.crouch = (S.tellKind === 'lungeRec' ? 0.14 : 0.05) * k; goal.headYaw = lookTo() * (1 - k);
        if (S.t >= S.rec) { set('stalk'); S.think = rnd(T.think); }
        break;
      }
      case 'flinch': {
        const k = 1 - ss(0, T.flinch, S.t);
        goal.headPitch = -0.25 * k; goal.jaw = 0.5 * k; goal.bodyYaw = S.side * 0.12 * k; goal.crouch = 0.06 * k;
        if (S.t >= T.flinch) { set('stalk'); S.think = 0.3; }
        break;
      }
      case 'tired': {
        goal.crouch = 0.16; goal.headPitch = NUSHI219.on ? 0.1 : 0.28; goal.jaw = (NUSHI219.on ? 0.42 : 0.32) + 0.06 * Math.sin(t * 5); goal.headYaw = 0.1 * Math.sin(t * 0.7);
        if (Math.random() < dt * 2.5) { mouthPoint(mouth); burst('vapour', mouth.x, mouth.y, mouth.z, 1, { speed: 0.3, up: 0.2, spread: 0.2, size: 1.2 }); }
        if (S.t >= T.dry.tired) {
          S.dry = T.dry.max * T.dry.after;
          if (Math.random() < 0.5 || S.retreats < T.retreatAt.length && S.hp < S.maxHp * (T.retreatAt[S.retreats] + 0.1)) { S.healLeft = 0.03 * S.maxHp; set('retreat'); }
          else { set('stalk'); S.think = 0.4; }
        }
        break;
      }
      case 'retreat': {
        travel = steer(PC[0], PC[1], inWater() ? T.speed.swim : T.speed.retreat, dt, 1.5);
        goal.headPitch = -0.05;
        if (depthAt(S.x, S.z) > 0.6 && Math.hypot(S.x - PC[0], S.z - PC[1]) < 5.5) { set('pool'); S.poolT = 0; S.spitT = rnd(T.spit.gap); sfxAt().splash170?.(0.8); }
        if (S.t > 16) set('pool');
        break;
      }
      case 'pool':
      case 'spitTell':
      case 'spit': {
        S.poolT += dt;
        const heal = Math.min(S.healLeft, T.heal.rate * S.maxHp * dt);
        if (heal > 0) { S.hp = Math.min(S.maxHp, S.hp + heal); S.healLeft -= heal; }
        travel = steer(h.pos.x, h.pos.z, 0, dt);
        goal.headYaw = lookTo();
        if (S.state === 'pool') {
          goal.headPitch = -0.1;
          S.spitT -= dt;
          if (hA > T.leaveR) { if (S.poolT > T.heal.min) set('home'); break; }
          if (S.spitT <= 0 && S.dist < T.spit.range && h.state !== 'dead' && !S.safe  ) { set('spitTell'); S.tellKind = 'spitTell'; sfxAt().swell170?.(T.spit.tell); emit('tell', { kind: 'spitTell' }); break; }
          if (S.poolT > T.heal.time || (S.healLeft <= 0 && S.poolT > T.heal.min)) { set('emerge'); emit('emerge'); }
        } else if (S.state === 'spitTell') {
          const k = ss(0, T.spit.tell, S.t);
          goal.headPitch = -0.45 * k; goal.swell = k; goal.jaw = 0.15 * k;
          if (NUSHI176.on) spitTell176(k, dt);
          if (NUSHI185.on) {
            headPoint(headC);
            const dx = h.pos.x - headC.x, dz = h.pos.z - headC.z, dl = Math.hypot(dx, dz);
            tellK = k;
            if (dl > 0.5) bandAt(headC.x, headC.z, Math.atan2(dx, dz), NUSHI185.band.spit.w, Math.min(T.spit.range, dl + 1.5), S.t / T.spit.tell);
          }
          if (S.t >= T.spit.tell) {
            set('spit'); sfxAt().jet170?.(); S.jetEnd = false;
            const vx = h.vel ? h.vel.x : 0, vz = h.vel ? h.vel.z : 0;
            S.aimX = h.pos.x + vx * 0.25; S.aimZ = h.pos.z + vz * 0.25;
          }
        } else {
          goal.headPitch = -0.35; goal.jaw = 0.55;
          mouthPoint(mouth);
          const dx = S.aimX - mouth.x, dz = S.aimZ - mouth.z, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl;
          const reach = Math.min(T.spit.range, (S.t / T.spit.dur) * T.spit.range);
          goal.rise = NUSHI176.on ? NUSHI176.spit.rise : 0;
          if (NUSHI176.on) jet176(ux, uz, reach, h);
          else {
            for (let i = 0; i < 2; i++) { const s = Math.random() * reach; burst('foam', mouth.x + ux * s, lerp(mouth.y, h.pos.y + 1.1, s / T.spit.range), mouth.z + uz * s, 1, { speed: 4, up: 0.4, spread: 0.25, dir: tmp2.set(ux, 0.1, uz) }); }
            if (Math.random() < 0.4) burst('vapour', mouth.x + ux * reach, h.pos.y + 1, mouth.z + uz * reach, 1, { speed: 0.6, up: 0.4, spread: 0.4, size: 1.4 });
          }
          if (!S.hit && S.t > 0.08) {
            const px = h.pos.x - mouth.x, pz = h.pos.z - mouth.z, along = px * ux + pz * uz, off = Math.abs(px * uz - pz * ux);
            if (along > 0 && along < reach && off < T.spit.hitR) hurtHunter(h, T.spit.dmg, false, 'spit', mouth.x, mouth.z);
          }
          if (S.t >= T.spit.dur) { set('pool'); S.spitT = rnd(T.spit.gap); }
        }
        break;
      }
      case 'home': {
        travel = steer(PC[0], PC[1], T.speed.swim, dt, 1);
        if (inWater()) S.hp = Math.min(S.keep > 0 ? Math.max(S.hp, S.keep) : S.maxHp, S.hp + 0.02 * S.maxHp * dt);
        if (hA < T.wakeR && h.state !== 'dead' && S.t > 2) { set('emerge'); break; }
        if (hA > T.resetR || (h.state === 'dead' && S.t > 3)) reset(true);
        break;
      }
      case 'dead': {
        const D = T.death, k = ss(0, D.roll, S.t);
        goal.roll = 1.15 * k; goal.headPitch = 0.3 * k; goal.jaw = 0.42 * k; goal.crouch = D.sink * ss(0.6, D.settle, S.t); goal.splay = 0.6 * k;
        if (S.t > 0.5 && S.t - dt <= 0.5) sfxAt().bellow170?.(1.1, 0.7);
        if (S.t > D.roll * 0.8 && S.t - dt <= D.roll * 0.8) {
          sfxAt().bodyFall?.(1.2); sfxAt().splash170?.(0.5);
          for (const s of [-1, 0, 1]) burst(inWater() ? 'foam' : 'slump', S.x + fwdX() * s * 1.5, S.y + 0.2, S.z + fwdZ() * s * 1.5, 3, { speed: 1.4, up: 0.4, spread: 1.2, size: 1.3 });
          burst('grit', S.x, S.y + 0.2, S.z, 10, { speed: 3, up: 2, spread: 1.4 });
          emit('fell');
        }
        for (const at of [1.6, 2.2]) if (S.t > at && S.t - dt <= at) { sfxAt().slap170?.(0.5); goal.tailLift = 0.2; }
        if (S.t > 1.5 && S.t < 2.4) goal.tailCurl = 0.25 * Math.sin((S.t - 1.5) * 9);
        if (!S.dropped && S.t > D.drops) { S.dropped = true; emit('drops', { x: S.x, z: S.z, facing: S.facing }); }
        break;
      }
    }
    if (band && !bandSt.on && band.visible) {
      band.material.opacity = Math.max(0, band.material.opacity - dt * NUSHI185.band.fade * 0.4);
      if (!(band.material.opacity > 0.003) || !S.alive) { band.visible = false; band.material.opacity = 0; }
    }
    S.glow += ((S.alive ? tellK : 0) - S.glow) * Math.min(1, dt * (tellK > S.glow ? 10 : 6));
    if (!Number.isFinite(S.glow)) S.glow = 0;
    if (S.alive && S.state !== 'asleep') {
      S.dry = dryStep(S.dry, depthAt(S.x, S.z), dt, T.dry.max, T.dry.wet, deps.isRaining?.() ? T.dry.rain : 1, S.state === 'tired');
    }
    S.wet += ((soaking() ? 1 : 1 - S.dry / T.dry.max) - S.wet) * Math.min(1, dt * 2);
    if (NUSHI211.on) {
      const N1 = NUSHI211, wk = waterWetK(ss(N1.wetFrom, N1.wetFull, depthAt(S.x, S.z)), S.dry / T.dry.max), r = Math.min(1, dt * N1.wetRate);
      S.look += (Math.max(S.wet, wk) - S.look) * r;
      S.inW += (wk - S.inW) * r;
      if (!Number.isFinite(S.look)) S.look = Number.isFinite(S.wet) ? S.wet : 1;
      if (!Number.isFinite(S.inW)) S.inW = 0;
    } else { S.look = S.wet; S.inW = 0; }
    const g0 = ground(S.x, S.z), wl = water(S.z), dep = wl - g0;
    let y = g0;
    if (S.state === 'asleep') y = Math.max(g0 - (NUSHI219.on ? NUSHI219.bedSink : 0.1), wl - M.sunk);
    else if (S.state === 'surface' && NUSHI176.on) {
      const SF = NUSHI176.surface, tb = S.hitWake ? 0 : SF.glide;
      y = Math.max(g0, wl - lerp(M.sunk, M.float - SF.lift * K * (1 - ss(tb + 0.5, tb + 1.8, S.t)), S.wake));
    }
    else if (S.state === 'surface') y = Math.max(g0, wl - lerp(M.sunk, M.float, S.wake));
    else if (dep > M.float - 0.05) y = wl - M.float + cur.rise * K;
    else if (dep > 0) y = Math.max(g0, lerp(g0, wl - M.float, dep / M.float));
    if (!Number.isFinite(y)) y = S.y;
    S.y += (y - S.y) * Math.min(1, dt * 6);
    root.position.set(S.x, S.y, S.z);
    root.rotation.y = S.facing;
    const fx = fwdX(), fz = fwdZ();
    const hf = ground(S.x + fx * 1.6, S.z + fz * 1.6), hb = ground(S.x - fx * 1.6, S.z - fz * 1.6);
    const pitch = dep > 0.3 ? 0 : clamp(Math.atan2(hb - hf, 3.2), -0.35, 0.35);
    for (const k in cur) cur[k] += (goal[k] - cur[k]) * Math.min(1, dt * (S.state === 'bite' || S.state === 'tail' || S.state === 'lunge' ? 18 : 7));
    S.moveK += ((travel > 1e-4 ? 1 : 0) - S.moveK) * Math.min(1, dt * 5);
    S.gait += travel / M.gait;
    const gp = S.gait * TAU;
    const breathF = S.state === 'tired' ? 2.3 : 1.1, breathA = S.state === 'tired' ? 0.035 : 0.015;
    const breath = Math.sin(t * breathF * TAU / 2);
    const swim = dep > 0.4 ? 1 : 0;
    const B = P.Body, rb = rest.Body;
    const L6 = NUSHI176.lunge;
    B.position.set(rb.p.x + Math.sin(t * 40) * 0.02 * S.jolt + Math.sin(t * 57) * L6.tremble * cur.tremble, rb.p.y - cur.crouch + L6.rearY * cur.rear + (S.state === 'asleep' ? 0 : 0.012 * Math.sin(gp * 2) * S.moveK), rb.p.z - cur.back);
    B.rotation.set(rb.r.x + pitch + 0.07 * cur.back - L6.rearPitch * cur.rear, rb.r.y + cur.bodyYaw + 0.1 * Math.sin(gp) * S.moveK + (swim ? 0.05 * Math.sin(t * 1.3) : 0), rb.r.z + cur.roll + 0.03 * Math.sin(gp) * S.moveK);
    B.scale.set(rb.s.x * (1 + breathA * breath), rb.s.y * (1 + breathA * 0.6 * breath), rb.s.z);
    const Hd = P.Head, rh = rest.Head;
    Hd.rotation.set(rh.r.x + cur.headPitch, rh.r.y + clamp(cur.headYaw - 0.6 * 0.1 * Math.sin(gp) * S.moveK, -0.52, 0.52), rh.r.z);
    const SW = NUSHI176.on ? NUSHI176.swell : SW170;
    Hd.scale.set(rh.s.x * (1 + SW.headX * cur.swell), rh.s.y * (1 + SW.headY * cur.swell), rh.s.z);
    if (P.Jaw) {
      const rj = rest.Jaw;
      P.Jaw.rotation.set(rj.r.x + cur.jaw * 0.8, rj.r.y, rj.r.z);
      P.Jaw.scale.set(rj.s.x * (1 + SW.jawX * cur.swell), rj.s.y * (1 + SW.jawY * cur.swell), rj.s.z);
    }
    const TR = TELL220.on ? TELL220.tail.raise : NUSHI185.tailRaise;
    for (let i = 0; i < tails.length; i++) {
      const n = tails[i], r = rest['Tail' + (i + 1)];
      const wave = (0.12 + 0.05 * i) * Math.sin(gp - 0.9 * (i + 1)) * S.moveK + (0.05 + 0.03 * i) * Math.sin(t * 0.8 - i * 0.7) * (1 - S.moveK) + (swim ? 0.12 * Math.sin(t * 2.2 - i * 0.9) : 0);
      const rattle = cur.tailRattle * 0.06 * Math.sin(t * 34 + i);
      n.rotation.set(r.r.x + cur.tailLift * (i === 0 ? 1 : 0.6) + cur.tailRaise * (TR[i] || 0), r.r.y + wave + cur.tailCurl + rattle - (i === 0 ? cur.bodyYaw * 0.6 : 0), r.r.z);
    }
    const stride = 0.6, duty = 0.62;
    for (const L of legs) {
      const u = ((S.gait + L.off) % 1 + 1) % 1;
      let oz, oy;
      if (u < duty) { oz = stride / 2 - stride * (u / duty); oy = 0; }
      else { const w = (u - duty) / (1 - duty); oz = -stride / 2 + stride * w * w * (3 - 2 * w); oy = 0.13 * Math.sin(Math.PI * w); }
      L.z += ((oz * S.moveK) - L.z) * Math.min(1, dt * 12);
      L.y += ((oy * S.moveK) - L.y) * Math.min(1, dt * 14);
      const n6 = NUSHI176.on;
      const sp = cur.splay * (L.front ? (n6 ? L6.splayF : 0.14) : (n6 ? L6.splayB : 0.06));
      L.n.position.set(L.base.x + L.side * sp, L.base.y + L.y + cur.crouch * 0.85 - (L.front ? 0.15 : 0.05) * cur.rear,L.base.z + L.z + (L.front ? (n6 ? 0.16 : 0.08) * cur.splay : 0) + cur.back);
      L.n.rotation.set(-L.z * 0.6 + (swim ? 0.5 : 0), 0, L.side * (cur.splay * (n6 ? L6.legRoll : 0.35) + (swim ? 0.25 : 0)) - L.side * cur.roll * 0.3);
    }
    const w = clamp(S.look, 0, 1);
    if (NUSHI176.on) {
      const dk = clamp(1 - w, 0, 1);
      dryU.value = dk * dk * (3 - 2 * dk);
      skin.roughness = lerp(D176.rough, Math.max(0.12, skinBase.r * 0.45), w);
      const c = lerp(1, 0.8, w), d1 = NUSHI211.on ? lerp(1, NUSHI211.dark, clamp(S.inW, 0, 1)) : 1;
      skin.color.setRGB(skinBase.col.r * c * d1, skinBase.col.g * lerp(1, 0.82, w) * d1, skinBase.col.b * lerp(1, 0.82, w) * d1);
    } else {
      skin.roughness = lerp(Math.min(1, skinBase.r * 1.05 + 0.2), Math.max(0.12, skinBase.r * 0.45), w);
      skin.color.setRGB(skinBase.col.r * lerp(1.22, 0.8, w), skinBase.col.g * lerp(1.18, 0.82, w), skinBase.col.b * lerp(1.1, 0.82, w));
    }
    if (NUSHI176.on) {
      const gl = NUSHI185.on && !U220 ? S.glow * (0.72 + 0.28 * Math.sin(t * NUSHI185.glowPulse)) : 0, G5 = NUSHI185.glow;
      skin.emissive.setRGB(NUSHI176.flash[0] * S.flash + G5[0] * gl, NUSHI176.flash[1] * S.flash + G5[1] * gl, NUSHI176.flash[2] * S.flash + G5[2] * gl);
    }
    else skin.emissive.setRGB(0.32 * S.flash, 0.18 * S.flash, 0.12 * S.flash);
    if (U220) tell220(dt);
    if (S.alive && !inWater() && S.wet > 0.7 && S.state !== 'asleep' && Math.random() < dt * 3) burst('foam', S.x + (Math.random() - 0.5) * 1.4 * K, S.y + 0.9 * K, S.z + (Math.random() - 0.5) * 2.4 * K, 1, { speed: 0.2, up: 0, spread: 0.3 });
    if (NUSHI211W.on) {
      const on = !root.visible || S.state === 'asleep' ? 0 : S.state === 'surface' ? clamp(S.wake, 0, 1) : 1;
      const sg = NUSHI211W.seg, k = NUSHI211W.k;
      const sp = M.spine;
      sg[0] = S.x + fx * sp[0]; sg[1] = S.z + fz * sp[0]; sg[2] = S.x - fx * sp[1]; sg[3] = S.z - fz * sp[1];
      k[0] = sp[2]; k[1] = Number.isFinite(sg[0] + sg[1] + sg[2] + sg[3]) ? on : 0;
    }
    if (travel > 0 && Math.random() < dt * 4 * S.moveK) { const L = legs[(Math.random() * legs.length) | 0]; L.n.getWorldPosition(tmp); burst(depthAt(tmp.x, tmp.z) > 0.05 ? 'foam' : 'grit', tmp.x, ground(tmp.x, tmp.z) + 0.05, tmp.z, 1, { speed: 0.8, up: 0.8, spread: 0.4 }); }
    return ev;
  }
  function tell220(dt) {
    const T2 = TELL220, RM = T2.rim, st = S.state, R = rage();
    let tl = 0;
    if (st === 'biteTell') { const N9 = NUSHI190.on ? NUSHI190 : T.bite; tl = R ? N9.tellRage : N9.tell; }
    else if (st === 'tailTell') tl = R ? T.tail.tellRage : T.tail.tell;
    else if (st === 'lungeTell') tl = R ? T.lunge.tellRage : T.lunge.tell;
    else if (st === 'spitTell') tl = T.spit.tell;
    const on = S.alive && tl > 0, u = on ? clamp(S.t / tl, 0, 1) : 0;
    const pulse = ss(0, RM.rise, u) * (1 - ss(RM.rise, RM.fall, u));
    const rimT = on ? RM.k * Math.max(pulse, RM.endK * ss(RM.end, 1, u)) : 0;
    const eyeT = on && st !== 'tailTell' ? T2.eye.k * ss(0, 0.25, u) : 0;
    const mouthT = on && st === 'biteTell' ? T2.mouth.k * ss(0.1, 0.6, u) : 0;
    const ra = Math.min(1, dt * 30), rb = Math.min(1, dt * 9);
    E220.rim += (rimT - E220.rim) * (rimT > E220.rim ? ra : rb);
    E220.eye += (eyeT - E220.eye) * (eyeT > E220.eye ? ra : rb);
    E220.mouth += (mouthT - E220.mouth) * (mouthT > E220.mouth ? ra : rb);
    if (!Number.isFinite(E220.rim + E220.eye + E220.mouth)) { E220.rim = 0; E220.eye = 0; E220.mouth = 0; }
    if (on) E220.tail = st === 'tailTell';
    const U = U220, v = v220;
    if (E220.tail && tails.length) { const n = tails[Math.min(1, tails.length - 1)]; n.updateWorldMatrix(true, false); n.getWorldPosition(v); U.uT2Rim.value.set(v.x, v.y, v.z, RM.tail * K); }
    else { headCentre(v); U.uT2Rim.value.set(v.x, v.y, v.z, RM.head * K); }
    const rc = RM.col, ec = T2.eye.col, mc = T2.mouth.col;
    U.uT2RimC.value.set(rc[0] * E220.rim, rc[1] * E220.rim, rc[2] * E220.rim, RM.power);
    v.copy(eyeL220).applyMatrix4(P.Head.matrixWorld); U.uT2EyeL.value.set(v.x, v.y, v.z, T2.eye.r * K);
    v.copy(eyeR220).applyMatrix4(P.Head.matrixWorld); U.uT2EyeR.value.set(v.x, v.y, v.z, T2.eye.r * K);
    U.uT2EyeC.value.set(ec[0] * E220.eye, ec[1] * E220.eye, ec[2] * E220.eye);
    mouthPoint(v); U.uT2Mouth.value.set(v.x, v.y, v.z, T2.mouth.r * K);
    U.uT2MouthC.value.set(mc[0] * E220.mouth, mc[1] * E220.mouth, mc[2] * E220.mouth);
  }
  function bite220(dt, tl, k) {
    const T2 = TELL220, at = tl * T2.splashAt;
    if (S.t > at && S.t - dt <= at) {
      for (const L of legs) {
        if (!L.front) continue;
        L.n.getWorldPosition(v220);
        if (!Number.isFinite(v220.x + v220.z)) continue;
        const wet = depthAt(v220.x, v220.z) > 0.05;
        burst(wet ? 'spray' : 'grit', v220.x, Math.max(ground(v220.x, v220.z), wet ? water(v220.z) : -1e9) + 0.05, v220.z, wet ? 7 : 5, { speed: 2, up: 2.2, spread: 0.6, size: 1.3 });
        if (!wet) burst('dust', v220.x, ground(v220.x, v220.z) + 0.15, v220.z, 2, { speed: 1, up: 0.4, spread: 0.6, size: 0.9 });
      }
      sfxAt().slap170?.(0.35);
    }
    S.drool220 = (S.drool220 || 0) - dt;
    if (S.wet > 0.35 && k > 0.3 && S.drool220 <= 0) {
      S.drool220 = T2.drool;
      mouthPoint(v220);
      if (Number.isFinite(v220.x + v220.y + v220.z)) burst('drool', v220.x, v220.y - 0.15 * K, v220.z, 2, { speed: 0.5, up: -0.3, spread: 0.4, size: 2.2 });
    }
  }
  function mouthPoint(out) { P.Head.updateWorldMatrix(true, false); return out.copy(mouthL).applyMatrix4(P.Head.matrixWorld); }
  function headCentre(out) { P.Head.updateWorldMatrix(true, false); return out.copy(spheres[2].l).applyMatrix4(P.Head.matrixWorld); }
  function tailTip(out) { const n = tails[tails.length - 1] || P.Body; n.updateWorldMatrix(true, false); return out.set(0, 0, -0.4).applyMatrix4(n.matrixWorld); }
  const api = {
    T, root, skin, state: S, events: ev,
    k219: K,
    TELL220,
    get tell220() { return { on: !!U220, rim: +E220.rim.toFixed(3), eye: +E220.eye.toFixed(3), mouth: +E220.mouth.toFixed(3), tail: E220.tail }; },
    get name() { return T.name; },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; }, get pos() { return root.position; },
    get fighting() { return S.alive && !['asleep', 'home'].includes(S.state); },
    get dead() { return !S.alive; },
    get telling() { return ['biteTell', 'tailTell', 'lungeTell', 'spitTell'].includes(S.state) ? S.state : ''; },
    get tired() { return S.state === 'tired'; },
    get inPool() { return ['pool', 'spitTell', 'spit', 'retreat'].includes(S.state); },
    get menace() {
      if (!S.alive || S.state === 'asleep' || S.state === 'home') return false;
      const blow = BLOW211.has(S.state);
      if (S.safe) return blow && S.dist < 6;
      return S.dist < NUSHI211.hushR || (blow && S.dist < T.spit.range + 1);
    },
    get safe() { return S.safe; },
    T211: NUSHI211,
    get onLand() { return S.alive && !inWater(); },
    get wentTired() { return !!S.wentTired; },
    get dryShare() { const v = S.dry / T.dry.max; return Number.isFinite(v) ? clamp(v, 0, 1) : 0; },
    addDry(sec) {
      const s = Number(sec);
      if (!S.alive || !(s > 0) || !Number.isFinite(s) || dryHeld() || S.state === 'tired' || S.state === 'asleep' || S.state === 'home' || S.state === 'dead') return 0;
      const before = S.dry;
      S.dry = Math.min(T.dry.max, S.dry + s);
      return Number.isFinite(S.dry) ? S.dry - before : (S.dry = before, 0);
    },
    breakTell(fromPos) {
      if (!S.alive || !NUSHI_BREAK_TELLS.includes(S.state)) return false;
      S.stagger = 0; S.sinceStag = 0; S.tellKind = '';
      if (fromPos && Number.isFinite(fromPos.x + fromPos.z)) S.side = Math.sign(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) || 1;
      set('flinch'); sfxAt().bellow170?.(0.7, 0.9);
      return true;
    },
    onRally(cb) { if (typeof cb === 'function') S.rally.push(cb); },
    update,
    reset,
    hurtSpheres() {
      if (!S.alive) return [];
      root.updateMatrixWorld(true);
      for (const s of spheres) s.c.copy(s.l).applyMatrix4(s.node.matrixWorld);
      return spheres;
    },
    capsule() {
      if (!root.visible) return null;
      const fx = fwdX(), fz = fwdZ();
      cap.ax = S.x + fx * M.capA; cap.az = S.z + fz * M.capA; cap.bx = S.x - fx * M.capB; cap.bz = S.z - fz * M.capB;
      cap.r = S.alive ? M.capR : M.capRd;
      return cap;
    },
    hitMul(s, floor) {
      let m = 1;
      if (s.tail) m *= toughMul(T.mul.tail, floor);
      if (s.head && S.state === 'tired') m *= T.mul.tiredHead;
      if (inWater()) m *= T.mul.water;
      return m;
    },
    takeHit(dmg, fromPos, part = {}) {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.min(1, 0.4 + dmg / 120); S.lastHurt = S.clock || 0;
      if (S.state === 'asleep' || S.state === 'home') startSurface(true);
      if (S.hp <= 0) {
        const tired = S.state === 'tired';
        S.alive = false; S.kills++; set('dead'); S.deadAt = S.outing;
        sfxAt().snap170?.();
        return { killed: true, tired };
      }
      if (!S.half && S.hp < S.maxHp * 0.5) { S.half = true; rallyNow('half'); emit('half'); }
      S.stagger += dmg * (part.tail ? 0.5 : 1);
      if (S.stagger >= T.staggerAt && S.sinceStag > 1.5 && ['stalk', 'biteTell', 'tailTell', 'lungeTell', 'rec', 'spitTell'].includes(S.state)) {
        S.stagger = 0; S.sinceStag = 0; S.side = Math.sign(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) || 1;
        set('flinch'); sfxAt().bellow170?.(0.6, 0.8);
        return { staggered: true };
      }
      return {};
    },
    probe190() {
      const h = S.hunter190;
      if (!h || !S.alive) return null;
      mouthPoint(mouth); headCentre(headC);
      return [+flatDist(mouth, h).toFixed(2), +flatDist(headC, h).toFixed(2)];
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      return { state: S.state, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), y: f(S.y), z: f(S.z), facing: f(S.facing), dist: f(S.dist), ang: f(S.ang),
        dry: f(S.dry), wet: f(S.wet), look: f(S.look), safe: S.safe, retreats: S.retreats, lungeCd: f(S.lungeCd), outing: S.outing, kills: S.kills, alive: S.alive, keep: Math.round(S.keep || 0) };
    },
    force(state) { if (!S.alive) return 'dead'; if (state === 'tired') S.dry = T.dry.max; if (state === 'surface') startSurface(false); else set(state); if (state.endsWith('Tell')) { S.side = Math.sign(S.ang) || 1; S.tellKind = state; } return S.state; },
  };
  reset(true);
  if (typeof window !== 'undefined') window.__nushi = api;
  console.info('[nushi] NUSHI170 ready: ' + tails.length + ' tail segments, ' + legs.length + ' legs');
  return api;
}
