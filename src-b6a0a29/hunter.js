import * as THREE from 'three';
import { roastPose286 } from './roast-pose286.js';
import { part, materialsNamed } from './assets.js';
import { WEAPONS } from './rules.js';
import { chargeTimeOf, quickCharge } from './craft219.js';
import { WEAPON220, bladeModel } from './weapon220.js';
import { EDGE221, edgeAngle221, edgeRoll221, edgeLead221 } from './weapon220.js';
import { look226Blade } from './look226.js';
import { FEET316 } from './spire316.js';
import { REST319 } from './keep319.js';
import { SET345, EASE345, AIM345, stepIn345 } from './set345.js';
import { FX229, hurt229, WALK307 } from './armor229-data.js';
import { resolveCircle, heightAt as heightAtW, LAYOUT, WADE65 } from './world.js';
import { TREE295 } from './tree295-data.js';
import { VERT238, VRC238, vertBegin238, vertPose238, vertPreMove238, vertAfter238, vertLegs238, ground238 } from './vert238.js';
const heightAt = (x, z) => ground238(x, z, heightAtW);
import { BEAST_SCALE, SEP, capsulePush } from './beast.js';
import { WX_UNIFORMS } from './weather.js';
import { HUNTER288, hunter288On, pack288 } from './hunter288-data.js';
import { REVISIT235, KATAKIBA235 } from './revisit235-data.js';
import { REVISIT257, FEEL257 } from './revisit257-data.js';
import { REVISIT258, STEEL258 } from './revisit258-data.js';
import { KATAKIBA259, katakibaModel259, mat259 } from './katakiba259-data.js';
import { OIKAKU260 } from './oikaku260-data.js';
import { SWIM238, swimMode238, swimSpeed238, swimHz238, swimPull238, swimPose238, swimRootY238 } from './swim238.js';
import { waterAt238 } from './world.js';
import { DIVE330, LIVE330, diveReset330, divePlunge330, diveStep330, diveSpeed330, divePose330, thrustPose330, THRUST330 } from './dive330.js';
import { SPRING302 } from './spring302.js';
import { LOOK242 } from './look242.js';
import { ROPE241, ropeBegin241, ropePose241, ropeAfter241, ropeLegs241 } from './rope241.js';
import { ROPE243 } from './rope243.js';
import { aloftMiss249 } from './limb249.js';
import { FIX256 } from './fix256.js';
import { FIX252, takeBlow252, blowRule252 } from './fix252.js';
import { width363 } from './shed363.js';
import { boatPose248 } from './boat248.js';
import { MOVE239, fairState239, fairTick239, rideBlow239, wallTouch239 } from './move239.js';
import { atHome299 } from './home299.js';
export const FLOW100 = {
  on: true,
  touch: 0.06,
  cone: 0.5,
  slide: 0.7,
  live: 0.5,
  minSpeed: 0.5,
  lean: 0.05,
  offset: 0.05,
  forget: 0.6,
};
const FLOW100_Q = new THREE.Vector3();
const PARTS = ['Hips', 'Torso', 'Head', 'ArmL', 'ArmR', 'HandL', 'HandR', 'LegL', 'LegR'];
const KEYS = ['hipsY', 'hipsZ', 'hipsRX', 'hipsRY', 'torsoX', 'torsoY', 'torsoZ', 'headX', 'headY',
  'armRX', 'armRZ', 'handRX', 'handRY', 'armLX', 'armLZ', 'legLX', 'legRX',
  'legLZ', 'legRZ', 'heel', 'hipTwist'];
const IDLE = { hipsY: 0, hipsZ: 0, hipsRX: 0, hipsRY: 0, torsoX: 0.05, torsoY: 0, torsoZ: 0, headX: 0, headY: 0,
  armRX: 0.5, armRZ: 0.75, handRX: -0.2, handRY: 0, armLX: 0.1, armLZ: -0.1, legLX: 0, legRX: 0,
  legLZ: 0, legRZ: 0, heel: 0, hipTwist: 0 };
const CARRY = { ...IDLE, torsoZ: -0.05, armRX: -0.1, armRZ: 0.1, handRX: -0.45, handRY: Math.PI - 0.2 };
const CARRY_CLEAR = 0.18;
const WINDUP = { ...IDLE, hipsY: -0.08, hipsZ: -0.08, hipsRY: 0.24, hipTwist: 0.08, torsoX: -0.1, torsoY: 0.62, torsoZ: -0.1,
  headX: 0.06, armRX: -2.45, armRZ: 0.35, handRX: -0.75, armLX: -0.95, armLZ: -0.3, legLZ: -0.07, legRZ: 0.07 };
const COIL = { ...WINDUP, hipsY: -0.16, hipsZ: -0.17, hipsRY: 0.36, hipTwist: 0.14, torsoX: -0.22, torsoY: 0.8, torsoZ: -0.17,
  headX: 0.1, armRX: -2.7, armRZ: 0.45, handRX: -0.9, armLX: -1.15, armLZ: -0.4, legLZ: -0.1, legRZ: 0.1 };
const IMPACT = { ...IDLE, hipsY: -0.22, hipsZ: 0.08, hipsRY: -0.18, hipTwist: -0.2, torsoX: 0.36, torsoY: -0.28, torsoZ: 0.06,
  headX: -0.08, armRX: -1.8, armRZ: 0.1, handRX: 1.42, armLX: 0.35, armLZ: -0.5, legLZ: -0.1, legRZ: 0.1, heel: 0.1 };
const FOLLOW = { ...IMPACT, hipsY: -0.25, hipsZ: 0.1, hipsRY: -0.3, hipTwist: -0.32, torsoX: 0.55, torsoY: -0.6, torsoZ: 0.12,
  headX: 0.05, armRX: -1.15, armRZ: -0.55, handRX: 1.25, armLX: 0.55, armLZ: -0.55, heel: 0.18 };
const HEAD_TRACK = 0.85;
const SLASH_BODY = {
  lunge: [0.18, 0.36],
  impactDrop: 0.05,
  impactLean: 0.06,
  settle: 0.03,
  floorClear: 0.22,
};
const CHAIN = {
  strike: { hips: [0.0, 0.14], torso: [0.03, 0.165], arm: [0.05, 0.17], hand: [0.075, 0.165] },
  follow: { hips: [0.17, 0.27], torso: [0.17, 0.31], arm: [0.17, 0.36], hand: [0.17, 0.36] },
  coil: 0.08,
};
const GROUP = {
  hips: ['hipsY', 'hipsZ', 'hipsRX', 'hipsRY', 'hipTwist', 'legLX', 'legRX', 'legLZ', 'legRZ', 'heel'],
  torso: ['torsoX', 'torsoY', 'torsoZ', 'headX', 'headY'],
  arm: ['armRX', 'armRZ', 'armLX', 'armLZ'],
  hand: ['handRX', 'handRY'],
};
const STANCE = {
  front: 0.3, back: -0.36,
  settle: 0.24,
  settleLift: 0.05,
  plant: 0.5,
  stepT: 0.11,
  stepLift: 0.09,
  sinkMax: 0.06,
  minScale: 0.82,
  restBack: -0.04,
  restAhead: 0.12,
};
const LEG = 0.92;
const RECOVER = 0.16;
const smooth = (t) => t * t * (3 - 2 * t);
const _qe = new THREE.Quaternion(), _e = new THREE.Euler(), _Y = new THREE.Vector3(0, 1, 0);
const _c58 = new THREE.Color();
const lerpPose = (a, b, t, out = {}) => { for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t; return out; };
const easeIn = (t) => t * t * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
export const HUNTER_GAIT = {
  on: true,
  hz: [0.8, 0.22],
  dutyV: [1.4, 4.3, 6.6],
  duty: [0.62, 0.3, 0.25],
  walkTo: [1.6, 2.8],
  startV: 0.35,
  stopV: 0.2,
  ahead: 0.5,
  track: [1.0, 0.7],
  lift: [0.07, 0.16],
  sinkMax: 0.12,
  minScale: 0.74,
  maxScale: 1.04,
  crouch: [0.0, 0.035],
  dropRun: 0.045,
  landSink: 0.6,
  spring: [160, 18],
  sway: [0.025, 0.01],
  hipYaw: [0.08, 0.14],
  torsoYaw: [0.1, 0.18],
  headSteady: 0.7,
  armL: [0.3, 0.6],
  armR: [0.05, 0.1],
  accLean: 0.012,
  accLeanMax: [-0.12, 0.16],
  turnLean: 0.5,
  turnLeanMax: 0.2,
  sharpTurn: 1.3,
  sharpMinV: 2.5,
  plantT: 0.24,
  plantDip: 0.05,
  plantLean: 0.12,
  plantHead: 0.3,
  plantCadence: 0.7,
  settleTol: 0.1,
  settleT: 0.26,
  settleLift: 0.045,
  breathT: 1.1,
  breath: 0.014,
  blendIn: 5,
  blendOut: [14, 30],
  stepVol: [0.05, 0.012],
};
export const STRIDE97 = {
  on: true,
  toe: 0.2,
  heel: 0.075,
  liftMax: 0.12,
  pivot: 0.012,
  plantCadence97: 1.0,
  twistMax: 0.6,
  twistTol: 0.3,
  boostFrom: 0.82,
  boostMax: 2.0,
  torsoHz: 2.6, torsoZeta: 0.45,
  stopNod: 0.8,
  blade: { hz: 2.2, zeta: 0.35, vert: 0.012, fwd: 0.006, max: 0.08 },
};
try { if (new URLSearchParams(window.location.search).get('stride97') === '0') STRIDE97.on = false; } catch (e) {   }
const wrapA97 = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function swingYaw97(F, f, e) { F.yaw = STRIDE97.on ? F.y0 + wrapA97(f - F.y0) * e : f; }
if (typeof window !== 'undefined') window.__stride97 = (v) => { if (v !== undefined) STRIDE97.on = !!v; return STRIDE97.on; };
export const SWING = { stepEnd: 0.14, strikeStart: 0.05, strikeEnd: 0.17, hitAt: 0.165, followEnd: 0.36, hold: 0.62, lock: 0.78, end: 0.95, dodgeCancel: 0.6 };
export const SWING50 = {
  on: true,
  weight: { hunter: 1, fang: 0.8, blaze: 1.35, gouka: 1.35, todoroki: 1.4 },
  chargeSink: 0.03,
  chargeDraw: { hipsRY: 0.04, torsoY: 0.06, torsoX: -0.03, armRX: -0.06 },
  chargeBreath: [0.012, 1.4],
  shiftX: [0.035, 0.03],
  width: [0.03, 0.05],
  settleT: [0.13, 0.11, 0.14],
  restep: 0.16,
  restepT: 0.16,
  restepLift: 0.04,
  stepT: 0.085,
  chain: { hips: [0.0, 0.12], torso: [0.035, 0.155], arm: [0.06, 0.17], hand: [0.09, 0.165] },
  torsoCoil: 0.06,
  pivotMin: 0.08,
  pivotLift: 0.02,
  landDip: 0.035,
  landT: 0.12,
  frontSink: 0.1,
  headTrack: 0.97,
  headPitch: 0.12,
  headLevel: 0.6,
  over: { hipsRY: -0.08, hipTwist: -0.06, torsoY: -0.14, torsoX: 0.04, armRZ: -0.1 },
  overBack: 0.5,
  backStretch: 1.03,
  heelMax: 0.08,
  heelPose: 0.05,
  frontSettle: [0.55, 1.0],
  recoverLift: 0.05,
};
export const SLASH102 = {
  on: true,
  chain: { hips: [0.0, 0.12], torso: [0.03, 0.148], arm: [0.05, 0.15], hand: [0.072, 0.146] },
  follow: { hipsY: -0.05, torsoX: 0.16, torsoY: -0.08, armRX: -0.3, armRZ: 0.45, handRX: 0.3, headX: 0.05 },
  followChain: { hips: [0.0, 0.1], torso: [0.0, 0.15], arm: [0.0, 0.19], hand: [0.0, 0.19] },
  fullSet: { pose: { hipsY: -0.04, torsoX: -0.04, torsoY: 0.08, armRX: -0.12, handRX: -0.1 }, rise: 0.06, decay: 0.12, hold: 0.45, rate: 30, fastFor: 0.25 },
  floorClear: -0.08,
  settle: 0.035,
  heaveLag: 0.12,
};
try { if (new URLSearchParams(window.location.search).get('slash102') === '0') SLASH102.on = false; } catch (e) {   }
export const SWING114 = {
  on: true,
  follow: { hipsY: -0.03, hipsRY: -0.06, hipTwist: -0.08, torsoY: -0.12, torsoZ: 0.06, armRX: -0.2, armRZ: -0.6, handRX: 0.85, armLX: 0.3, armLZ: -0.15 },
  followK: [0.75, 0.25],
  tipClear: 0.14,
  lever: 1.1,
  liftMax: 0.9,
  liftDecay: 10,
  charge: { hipsY: -0.06, torsoX: 0.2, armRX: -0.08, handRX: -0.18, armLZ: -0.12 },
  minScale: 0.7,
  hipsLead: 0.65,
  surge: 0.05,
  surgeT: [0.3, 0.025],
};
try { if (new URLSearchParams(window.location.search).get('swing114') === '0') SWING114.on = false; } catch (e) {   }
if (typeof window !== 'undefined') window.__swing114 = (v) => { if (v === true || v === false) SWING114.on = v; return SWING114; };
const _b114 = new THREE.Vector3(), _t114 = new THREE.Vector3();
export const TIP121 = {
  on: true,
  clear: 0.07,
  ramp: 0.05,
  tail: 0.7,
  tailFade: 0.25,
  rate: 26,
  follow: 2,
  decay: 14,
  liftMax: 0.9,
  liftDecay: 8,
  maxTurn: 0.95,
  axisFade: [0.25, 0.6],
  spreadMax: 0.5,
  unroll: 0.45,
  dirs: 16,
};
try { if (new URLSearchParams(window.location.search).get('tip121') === '0') TIP121.on = false; } catch (e) {   }
if (typeof window !== 'undefined') window.__tip121 = (v) => { if (v === true || v === false) TIP121.on = v; return TIP121; };
const _v121 = new THREE.Vector3(), TAU121 = Math.PI * 2, MAX121 = 24;
const _b221 = new THREE.Vector3(), _t221 = new THREE.Vector3(), _e221 = new THREE.Vector3(), _v221 = new THREE.Vector3(), _a221 = new THREE.Vector3();
const CARRY222 = { on: true, face: Math.PI, flat: 1, rateIn: 9 };
try { if (new URLSearchParams(window.location.search).get('carry222') === '0') CARRY222.on = false; } catch (e) {   }
if (typeof window !== 'undefined') window.__carry222 = CARRY222;
function bladeHull121(mesh, socket, length, roll = 0) {
  const n = TIP121.dirs, best = new Float32Array(n).fill(-Infinity), pts = new Float32Array(n * 3), cs = new Float32Array(n * 2);
  const ux = Number.isFinite(roll) ? Math.cos(roll) : 1, uz = Number.isFinite(roll) ? -Math.sin(roll) : 0;
  const inv = new THREE.Matrix4(), m = new THREE.Matrix4(), v = new THREE.Vector3();
  for (let k = 0; k < n; k++) { cs[k * 2] = Math.cos((k / n) * TAU121); cs[k * 2 + 1] = Math.sin((k / n) * TAU121); }
  socket.updateWorldMatrix(true, true);
  inv.copy(socket.matrixWorld).invert();
  mesh.traverse((o) => {
    const p = o.isMesh && o.geometry && o.geometry.attributes.position;
    if (!p) return;
    m.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      if (!(v.y >= 0) || !Number.isFinite(v.x + v.z)) continue;
      for (let k = 0; k < n; k++) {
        const d = (v.x * ux + v.z * uz) * cs[k * 2] + v.y * cs[k * 2 + 1];
        if (d > best[k]) { best[k] = d; pts[k * 3] = v.x; pts[k * 3 + 1] = v.y; pts[k * 3 + 2] = v.z; }
      }
    }
  });
  const out = [0, length, 0];
  for (let k = 0; k < n && out.length < MAX121 * 3; k++) {
    if (best[k] === -Infinity) continue;
    const x = pts[k * 3], y = pts[k * 3 + 1], z = pts[k * 3 + 2];
    let dup = false;
    for (let j = 0; j < out.length; j += 3) if (Math.hypot(out[j] - x, out[j + 1] - y, out[j + 2] - z) < 0.02) dup = true;
    if (!dup) out.push(x, y, z);
  }
  return new Float32Array(out);
}
export const WEAPON_FEEL = {
  hunter: {
    minHold: 0.24, chargeRate: 9, coil: null,
    strike: 1, armLag: 0, chainCoil: 0.08, follow: 1, hold: 1, recover: 1,
    lunge: [0.18, 0.36], plant: 0.5, stepLift: 0.09, backStep: 0,
    impactDrop: 0.05, impactLean: 0.06, settle: 0.03,
    hitstopMul: 1, hitstopAdd: 0, shake: 1, push: 1,
    trail: { width: 1, edge: 1, heat: 1, smear: 1 },
    sound: { pitch: 1, len: 1, weight: 0, sizzle: 0 },
    chain: null,
  },
  fang: {
    minHold: 0.2, chargeRate: 11, coil: null,
    strike: 0.85, armLag: 0, chainCoil: 0.06, follow: 0.8, hold: 0.6, recover: 0.85,
    lunge: [0.16, 0.3], plant: 0.46, stepLift: 0.08, backStep: 0,
    impactDrop: 0.04, impactLean: 0.05, settle: 0.02,
    hitstopMul: 1, hitstopAdd: 0, shake: 0.9, push: 0.85,
    trail: { width: 0.8, edge: 0.9, heat: 1, smear: 0.8 },
    sound: { pitch: 1.18, len: 0.82, weight: 0, sizzle: 0.35 },
    chain: {
      window: [0.04, 0.12],
      steps: [
        { kind: 'sweep', strike: 0.8, follow: 0.8, hold: 0.45, recover: 0.85, lunge: 0.2, plant: 0.42, stepLift: 0.07, backStep: 0.18,
          rewind: 0, dmgMul: 0.5, hitstopMul: 0.7, trailCharge: 0.15, whoosh: 0.2, slam: false },
        { kind: 'overhead', strike: 0.9, follow: 1.1, hold: 1.3, recover: 1, lunge: 0.3, plant: 0.5, stepLift: 0.09, backStep: 0.22,
          rewind: 0.13, dmgMul: 0.7, hitstopMul: 1.15, trailCharge: 0.55, whoosh: 0.55, slam: true, drop: 0.08, lean: 0.1 },
      ],
    },
  },
  blaze: {
    minHold: 0.32, chargeRate: 7,
    coil: { hipsY: -0.04, hipsZ: -0.05, hipsRY: 0.05, torsoX: -0.06, torsoY: 0.1, armRX: -0.12 },
    strike: 1.15, armLag: 0.03, chainCoil: 0.16, follow: 1.3, hold: 1.4, recover: 1.3,
    lunge: [0.24, 0.46], plant: 0.6, stepLift: 0.11, backStep: 0.2,
    impactDrop: 0.1, impactLean: 0.11, settle: 0.05,
    hitstopMul: 1, hitstopAdd: 0.03, shake: 1.2, push: 1.4,
    trail: { width: 1.35, edge: 1.4, heat: 1.3, smear: 1.3 },
    sound: { pitch: 0.8, len: 1.25, weight: 1, sizzle: 0.6 },
    chain: null,
  },
};
WEAPON_FEEL.gouka = WEAPON_FEEL.blaze;
WEAPON_FEEL.todoroki = { ...WEAPON_FEEL.blaze, chargeRate: 6.5, sound: { pitch: 0.74, len: 1.3, weight: 1, sizzle: 0 } };
WEAPON_FEEL.kuzure = {
  ...WEAPON_FEEL.blaze, minHold: 0.36, chargeRate: 5.8,
  coil: { hipsY: -0.06, hipsZ: -0.07, hipsRY: 0.07, torsoX: -0.08, torsoY: 0.14, armRX: -0.16 },
  strike: 1.22, armLag: 0.04, follow: 1.4, hold: 1.5, recover: 1.4,
  lunge: [0.26, 0.5], plant: 0.62, impactDrop: 0.12, impactLean: 0.13, settle: 0.06,
  hitstopAdd: 0.045, shake: 1.4, push: 1.7,
  trail: { width: 1.45, edge: 1.2, heat: 0.55, smear: 1.35 },
  sound: { pitch: 0.68, len: 1.35, weight: 1, sizzle: 0 },
};
WEAPON_FEEL.shinobi = {
  ...WEAPON_FEEL.fang, minHold: 0.18, chargeRate: 12, shake: 0.8, push: 0.75,
  trail: { width: 0.7, edge: 0.8, heat: 0.6, smear: 0.7 },
  sound: { pitch: 1.32, len: 0.7, weight: 0, sizzle: 0 },
};
WEAPON_FEEL.satsu = {
  ...WEAPON_FEEL.hunter, minHold: 0.2, chargeRate: 10.5, strike: 0.9, follow: 0.9, hold: 0.7, recover: 0.85,
  lunge: [0.2, 0.38], shake: 0.95, push: 0.9,
  trail: { width: 0.85, edge: 1, heat: 0.8, smear: 0.9 },
  sound: { pitch: 1.14, len: 0.85, weight: 0, sizzle: 0 },
};
SWING50.weight.kuzure = 1.5;
SWING50.weight.shinobi = 0.75;
SWING50.weight.satsu = 0.9;
if (REVISIT257.on) for (const id of Object.keys(FEEL257)) {
  const F = FEEL257[id], base = WEAPON_FEEL[F.from];
  if (!base) continue;
  WEAPON_FEEL[id] = { ...base, ...F.set };
  SWING50.weight[id] = F.weight;
}
const BACK_STEP_T = 0.1;
const SWEEP_IMPACT = { ...IDLE, hipsY: -0.16, hipsZ: 0.06, hipsRY: 0.16, hipTwist: 0.1, torsoX: 0.22, torsoY: 0.32, torsoZ: -0.06,
  headX: -0.05, armRX: -1.55, armRZ: 0.8, handRX: 1.35, armLX: 0.25, armLZ: -0.35, legLZ: -0.1, legRZ: 0.1, heel: 0.08 };
const SWEEP_FOLLOW = { ...SWEEP_IMPACT, hipsY: -0.18, hipsRY: 0.26, hipTwist: 0.18, torsoX: 0.18, torsoY: 0.6, torsoZ: -0.1,
  armRX: -1.35, armRZ: 1.15, handRX: 1.2, armLX: 0.4 };
const RAISE = { ...WINDUP, hipsY: -0.12, hipsZ: -0.04, torsoY: 0.5, armRX: -2.55, handRX: -0.8 };
const PLUNGE295 = {
  up: { ...RAISE, hipsY: 0, hipsZ: -0.06, torsoX: -0.2, torsoY: 0.42, headX: 0.42, armRX: -2.75, armRZ: 0.4, handRX: -0.95, armLX: -1.5, armLZ: -0.55, legLX: -1.15, legRX: -0.15, legLZ: -0.06, legRZ: 0.06 },
  cut: { hipsY: IMPACT.hipsY * 0.6, hipsZ: 0.04, hipsRY: IMPACT.hipsRY, hipTwist: IMPACT.hipTwist, torsoX: IMPACT.torsoX * 0.9, torsoY: IMPACT.torsoY, torsoZ: IMPACT.torsoZ, headX: IMPACT.headX, armRX: IMPACT.armRX * 0.95, armRZ: IMPACT.armRZ, handRX: IMPACT.handRX * 0.85, armLX: IMPACT.armLX, armLZ: IMPACT.armLZ, legLX: -0.55, legRX: 0.2 },
};
export const FORGE58_POSE = {
  set: { ...IDLE, hipsY: -0.07, hipsZ: 0.02, torsoX: 0.28, headX: 0.25, armRX: -1.2, armRZ: 0.18, handRX: 0.97,
    armLX: -0.7, armLZ: -0.15, legLZ: -0.07, legRZ: 0.07 },
  up: { ...IDLE, hipsY: -0.03, hipsZ: -0.06, hipsRY: 0.14, hipTwist: 0.05, torsoX: -0.12, torsoY: 0.32, torsoZ: -0.08,
    headX: 0.35, armRX: -2.75, armRZ: 0.35, handRX: -0.55, armLX: -0.55, armLZ: -0.2, legLZ: -0.07, legRZ: 0.07 },
  hit: { ...IDLE, hipsY: -0.19, hipsZ: 0.08, hipsRY: -0.06, hipTwist: -0.06, torsoX: 0.45, torsoY: -0.1, torsoZ: 0.04,
    headX: 0.12, armRX: -1.45, armRZ: 0.12, handRX: 1.1, armLX: -0.6, armLZ: -0.2, legLZ: -0.07, legRZ: 0.07, heel: 0.06 },
  quench: { ...IDLE, hipsY: -0.04, hipsZ: -0.05, torsoX: 0.1, headX: 0.15, armRX: -0.9, armRZ: 0.2, handRX: 0.95,
    armLX: -0.2, armLZ: -0.15, legLZ: -0.07, legRZ: 0.07 },
  show: { ...IDLE, hipsY: -0.02, torsoX: -0.06, torsoZ: -0.04, headX: -0.35, armRX: -2.4, armRZ: 0.22, handRX: 0.89,
    armLX: 0.15, armLZ: -0.2, legLZ: -0.07, legRZ: 0.07 },
  lastK: 1.25,
  hitHold: 0.08,
  back: 0.24,
  turnRate: 6,
  heatColor: [[0.55, 0.05, 0.0], [1.0, 0.3, 0.03], [1.0, 0.72, 0.3]],
  heatK: 2.2,
  heatLight: 2.4,
};
function swingTimes(F, st) {
  const a = st?.strike ?? F.strike, b = st?.follow ?? F.follow, h = st?.hold ?? F.hold, r = st?.recover ?? F.recover;
  const lag = st ? 0 : F.armLag, S = SWING;
  const sE = S.strikeEnd * a, fE = sE + (S.followEnd - S.strikeEnd) * b, hd = fE + (S.hold - S.followEnd) * h;
  const cs = {}, cf = {}, CS = SWING50.on ? (SLASH102.on ? SLASH102.chain : SWING50.chain) : CHAIN.strike;
  for (const g in CS) {
    const [t0, t1] = CS[g], l = g === 'arm' || g === 'hand' ? lag : 0;
    cs[g] = [Math.min(t0 * a + l, t1 * a - 0.02), t1 * a];
  }
  if (SLASH102.on) { const FC = SLASH102.followChain; for (const g in FC) cf[g] = [sE + FC[g][0] * b, Math.min(fE, sE + FC[g][1] * b)]; }
  else for (const g in CHAIN.follow) { const [t0, t1] = CHAIN.follow[g]; cf[g] = [sE + (t0 - S.strikeEnd) * b, sE + (t1 - S.strikeEnd) * b]; }
  return {
    stepEnd: S.stepEnd * a, strikeStart: S.strikeStart * a, strikeEnd: sE, hitAt: S.hitAt * a, followEnd: fE, hold: hd,
    lock: hd + (S.lock - S.hold) * r, end: hd + (S.end - S.hold) * r, dodgeCancel: hd + (S.dodgeCancel - S.hold),
    recover: RECOVER * r, stepT: (SWING50.on ? SWING50.stepT : STANCE.stepT) * a, slamAt: fE - 0.08 * b, strikeScale: a,
    cs, cf, coil: st ? CHAIN.coil : F.chainCoil,
    plant: st?.plant ?? F.plant, stepLift: st?.stepLift ?? F.stepLift, backStep: st?.backStep ?? F.backStep,
    settle: st ? SLASH_BODY.settle : F.settle,
  };
}
const DOWN = {
  fold: 0.07,
  air: 0.2,
  land: 0.36,
  liftH: 0.2,
  airDecay: 3,
  slide: 0.28,
  travel: 1 / 8,
  settle: 0.26,
  bounce: 0.05, bounceT: 0.16,
  lieEnd: 0.68,
  kneelAt: 1.06,
  riseAt: 1.16,
  end: 1.5,
  riseFwd: 0.16,
  braceClear: -0.02,
  liftClear: 0.22,
  footClear: 0.03,
  legMin: 0.4,
  techFrom: 0.44,
  techT: 0.42,
  techDist: 0.9,
  techSt: 20,
  techInvuln: 0.15,
  dustEvery: 0.06,
};
const DOWN_A = DOWN.travel / ((1 - Math.exp(-DOWN.airDecay * DOWN.land)) / DOWN.airDecay + 0.5 * DOWN.slide * Math.exp(-DOWN.airDecay * DOWN.land));
const FALL_FOLD = { ...IDLE, hipsY: 0.04, hipsZ: -0.16, hipsRX: -0.22, torsoX: 0.72, torsoZ: 0.08, headX: 0.35,
  armRX: -0.7, armRZ: 0.55, handRX: -1.0, handRY: 1.95, armLX: -1.1, armLZ: -0.5, legLX: -0.5, legRX: -0.3 };
const FALL_AIR = { ...FALL_FOLD, hipsY: 0, hipsZ: -0.1, hipsRX: -0.9, torsoX: 0.3, torsoZ: 0.05,
  armRX: -0.5, armRZ: 0.6, armLX: -1.7, armLZ: -0.7, legLX: -0.6, legRX: -0.3 };
const FALL_LAND = { ...IDLE, hipsY: -0.62, hipsZ: -0.05, hipsRX: -1.55, torsoX: -0.2, headX: 0.4,
  armRX: 0, armRZ: 0.3, handRX: -1.24, handRY: 1.95, armLX: -2.0, armLZ: -0.5, legLX: -0.5, legRX: -0.2 };
const DOWN_LIE = { ...IDLE, hipsY: -0.72, hipsRX: -1.35, torsoX: -0.2, headX: -0.1, armRX: 0, armRZ: 0.3, handRX: -1.24, handRY: 1.95,
  armLX: -2.4, legLX: -0.4, legRX: -0.12 };
const DOWN_SIT = { ...DOWN_LIE, hipsY: -0.6, hipsRX: -0.55, torsoX: 0.65, torsoZ: 0.06, headX: -0.1, armRX: -0.3,
  armLX: 0.6, armLZ: -0.3, legLX: -0.6, legRX: -0.2 };
const DOWN_KNEEL = { ...IDLE, hipsY: -0.32, hipsZ: 0.04, hipsRX: 0.1, torsoX: 0.42, torsoZ: 0.06, headX: -0.3,
  armRX: -1.25, armRZ: 0.15, handRX: 1.4, handRY: 0, armLX: -0.55, armLZ: -0.15, legLX: -0.72, legRX: 0.52, legLZ: -0.06, legRZ: 0.06 };
const STAGGER = { ...IDLE, hipsY: -0.1, hipsZ: -0.1, hipsRX: -0.12, torsoX: -0.35, torsoZ: 0.1, headX: -0.3,
  armLX: -0.7, armLZ: -0.35, legLX: -0.18, legRX: 0.3 };
const STAGGER_T = [0.16, 0.42];
const DODGE_T = 0.52, DODGE_DIST = 4.6;
const dodgeTravel55 = (t) => {
  const k = clamp01(t / DODGE_T), q = k - k * k / 2, D = 2 * DODGE_DIST;
  return k < 0.8 ? D * q : D * 0.48 + 0.6 * D * (q - 0.48);
};
export const DODGE55 = {
  on: true,
  dodge: {
    pushT: 0.07,
    pushStretch: 1.02,
    crouch: 0.42,
    pushLean: 0.6,
    reach: -1.35,
    lagMax: 0.9,
    lagEnd: 0.3,
    rollStart: 0.05,
    rollEnd: 0.33,
    tuckT: 0.06,
    tuck: { torsoX: 0.95, headX: 0.55, armLX: -0.6, legX: -1.45 },
    tuckScale: 0.6,
    ballH: [0.3, 0.6],
    shoulder: 0.32,
    shoulderYaw: 0.28,
    bladeArmRX: 0.15,
    bladeArmRZ: 0.02,
    liftT: 0.06,
    reachT: 0.08,
    landAt: 0.31,
    trailT: 0.1,
    trailAt: 0.42,
    landLift: 0.1,
    landLean: 0.42,
    absorb: 0.12,
    absorbT: 0.2,
    endDrop: 0.05,
    hMin: 0.3,
    legMin: 0.45,
    stepVol: [0.14, 0.08],
  },
  hurt: {
    headT: 0.035,
    torsoLag: 0.012,
    snapT: 0.06,
    hipsLag: 0.045,
    head: -0.32, torsoX: -0.4, torsoZ: 0.1, torsoY: 0.14,
    hipsZ: -0.1, hipsRX: -0.1, hipsY: -0.06,
    armLX: -0.85, armLZ: -0.3, armRZ: 0.25,
    catchLean: 0.1,
    stepAt: 0.05, stepEnd: 0.2, stepLift: 0.08,
    wide: 0.06,
    recAt: 0.26, recEnd: 0.4, recLift: 0.04,
    sinkMax: 0.1,
    stepVol: 0.12,
  },
  down: {
    time: { settle: 0.2, lieEnd: 0.76, liftH: 0.28, bounce: 0.06, bounceT: 0.13, headLift: 0.1 },
    bounce2: 0.3,
    headWhip: 0.22,
    side: 0.55,
    sideBack: 0.4,
    rollYaw: 1.05,
    rollPeak: 0.42,
    handReach: -0.7,
    breath: 0.035,
    breathHz: 1.3,
    slopeMax: 0.4,
  },
};
export const DODGE125 = {
  on: true,
  body: {
    torsoUp: 0.1,
    chest: 0.3, rChest: 0.25,
    neck: 0.47,
    head: 0.14, rHead: 0.17,
    rHips: 0.2,
    tilt: 0.12,
    foot: 0.05,
    toe: 0.16,
    legMin: 0.3,
  },
  dodge: {
    turnT: 0.1,
    rollT: [0.04, 0.39],
    landAt: 0.37, reachT: 0.1,
    trailAt: 0.46, trailT: 0.1,
    pushLean: 0.85,
    tuck: { torsoX: 1.05, headX: 0.6, legX: -1.5 },
    tuckScale: 0.55,
    endDrop: 0.2,
    endLean: 0.36,
    absorb: 0.08, absorbT: 0.15,
    bladeIn: 0.08,
    bladeRY: Math.PI / 2,
    bladeRZ: 0.32,
    bladeRX: 0.1,
    armL: { reach: -1.5, tuck: -0.9, land: -0.5, landZ: -0.5 },
  },
  hurt: {
    turnT: 0.24,
    fold: 0.34,
    foldAt: 0.05,
    sway: 0.12,
    swayAt: 0.23,
    head: 0.3, headLag: 0.03,
    twist: 0.22,
    hipsZ: -0.07, hipsRX: -0.06, hipsY: -0.07, sinkAt: 0.2,
    armLX: -0.55, armLZ: -0.4, armRZ: 0.22, armLag: 0.04,
    stepAt: 0.02, stepEnd: 0.15, stepLift: 0.07, wide: 0.08,
    recAt: 0.16, recEnd: 0.33, recLift: 0.05,
    sinkMax: 0.12, stepVol: 0.12,
  },
  down: {
    turnT: 0.3,
    lie: { armLX: -0.2, armLZ: -0.8, legLX: -0.3, legLZ: -0.28, legRX: -0.08, legRZ: 0.1, headY: 0.35, torsoY: 0.1 },
    lieT: 0.22,
    kneeS: 0.62,
    brace: -0.03,
    lieClear: 0.012,
  },
  dead: {
    limpT: 0.8,
    pose: { armLX: -0.35, armLZ: -1.15, armRZ: 0.75, legLX: -0.75, legLZ: -0.3, legRX: -0.05, legRZ: 0.2, headX: -0.28, headY: 0.7, torsoY: 0.22, torsoX: -0.12 },
    breathAt: 0.5, breathT: 1.1, breath: 0.07,
    kneesAt: 0.1,
    kneel: -0.5,
    stagger: 0.32, staggerHz: 5.5,
    slump: 0.5, slumpHead: 0.55,
    toppleAt: 0.52, toppleEnd: 0.98,
    bounce: 0.04, bounceT: 0.14,
    sagRate: 2.6, sagMax: 1.3,
    sagHand: 0.07,
  },
  blade: {
    in: 12, out: 10,
    clear: 0.07,
  },
  skirt: {
    foldMin: 0.25,
    foldRate: 45,
    foldFull: 0.8,
    over: 0.12,
    ground: 0.05,
    groundRate: 40,
    liftMax: 0.75,
  },
};
try { if (new URLSearchParams(window.location.search).get('dodge125') === '0') DODGE125.on = false; } catch (e) {   }
if (typeof window !== 'undefined') window.__dodge125 = (v) => { if (v === true || v === false) DODGE125.on = v; return DODGE125; };
const D125_TMP = { v: new THREE.Vector3(), up: new THREE.Vector3(), q: new THREE.Quaternion(), P: {} };
function lean125(tt) {
  const N = DODGE125.hurt, t1 = STAGGER_T[1];
  if (tt <= 0) return 0;
  if (tt < N.foldAt) return N.fold * smooth(tt / N.foldAt);
  if (tt < N.swayAt) return N.fold - (N.fold + N.sway) * smooth((tt - N.foldAt) / (N.swayAt - N.foldAt));
  return -N.sway * (1 - smooth(clamp01((tt - N.swayAt) / (t1 - N.swayAt))));
}
export const ROLL131 = {
  on: true,
  skirt: {
    len: 0.4,
    squeeze: 0.8,
    full: 0.5,
    rate: 30,
    swing: 0.2,
    liftMax: 0.15,
  },
  getUp: { lieEnd: 0.6, sitAt: 0.9, kneelAt: 1.14, riseAt: 1.22 },
  hurt: { blendT: 0.12 },
};
try { if (new URLSearchParams(window.location.search).get('roll131') === '0') ROLL131.on = false; } catch (e) {   }
if (typeof window !== 'undefined') window.__roll131 = (v) => { if (v === true || v === false) ROLL131.on = v; return ROLL131; };
export const PLANT136 = {
  on: true,
  getUp: {
    ikIn: 0.25,
    over: 0.8,
    front: 0.3,
    frontT: [0, 1],
    frontLift: 0.08,
    knee: -0.36,
    kneeT: [0.3, 2],
    kneeLift: 0.07,
    kneeOut: 0.2,
    stepT: [3.25, 3.85],
    stepLift: 0.08,
    rear: -0.03,
    toe: 0.2, heel: 0.075, bootX: 0.09,
    toeUp: 0.3,
    clear: 0.006,
    rollMax: 0.22,
    lMax: 1.04, lMin: 0.38,
    sink: 0.3,
    pelvis: 0.22,
    out: 30,
  },
  blade: {
    clear: 0.03,
    in: 25, out: 10,
    again: 0.5,
    rate: 48,
    repick: 0.08,
  },
  stance: {
    toe: 0.2, heel: 0.075,
    liftMax: 0.2,
    minScale: 0.45,
  },
};
try { if (new URLSearchParams(window.location.search).get('plant136') === '0') PLANT136.on = false; } catch (e) {   }
if (typeof window !== 'undefined') window.__plant136 = (v) => { if (v === true || v === false) PLANT136.on = v; return PLANT136; };
const _v136 = new THREE.Vector3();
export const GATHER = {
  instant: false,
  reach: 1.5,
  reachCorpse: 2.3,
  kneelDist: 1.0,
  shiftMax: [0.3, 0.6],
  kneel: 0.16,
  strokes: [0.22, 0.38, 0.54],
  strokeLen: 0.15,
  strokeBite: 0.45,
  take: 0.7,
  hideLift: 0.58,
  hideTie: 0.74,
  rareHold: 0.14,
  stand: 0.8,
  end: 1.0,
  hurryEnd: 0.86,
  cancelAfter: 0.05,
  fly: 0.32,
  flyArc: 0.3,
  shrink: 0.12,
  legFitFade: 0.3,
  stroke: { reach: -0.95, draw: -0.5, clearUp: 0.16, clearBite: 0.01, lean: 0.07, dip: 0.025, twist: 0.08 },
  fleck: { blood: 2, hair: 2, speed: 1.1, up: 1.4 },
  rare: { ids: ['chippedTusk', 'spine'], slow: 0.15, slowScale: 0.3, glint: 2.6, sparks: 10 },
};
const GATHER_KNEEL = { ...DOWN_KNEEL, hipsY: -0.36, hipsZ: 0.06, torsoX: 0.62, torsoY: -0.1, torsoZ: 0.04, headX: 0.2,
  armRX: GATHER.stroke.draw, armRZ: 0.12, handRY: 0, armLX: -0.45, armLZ: -0.12 };
export const CARVE81 = {
  ...GATHER,
  kneel: 0.34,
  kneelDist: 0.9,
  shiftMax: [0.4, 0.9],
  strokes: [0.62, 1.12, 1.62],
  strokeLen: 0.38,
  strokeBite: 0.5,
  take: 1.98,
  rareHold: 0,
  stand: 2.18,
  end: 2.55,
  hurryEnd: 2.55,
  fly: 0.5,
  stroke: { reach: -1.08, draw: -0.42, clearUp: 0.14, clearBite: -0.03, lean: 0.12, dip: 0.045, twist: 0.13 },
  pose: { torsoX: 0.1, hipsY: -0.03, headX: 0.1, armLX: -0.42, armLZ: 0.06 },
};
export const MINE176 = {
  ...GATHER,
  kneel: 0.3,
  kneelDist: 1.0,
  shiftMax: [0.4, 0.8],
  strokes: [0.4, 0.92, 1.44, 1.96],
  strokeLen: 0.5,
  strokeBite: 0.64,
  cock: 0.5,
  take: 2.3,
  rareHold: 0,
  stand: 2.46,
  end: 2.86,
  hurryEnd: 2.86,
  strike: { rest: -0.6, raise: -3.0, hit: -0.95, rebound: -1.18, bladeUp: -2.0, leanBack: -0.32, leanIn: 0.22, dip: 0.06, twist: 0.14, clearHit: 0.3 },
  pose: { torsoX: -0.12, hipsY: 0.03, headX: -0.05, armLX: -0.55, armLZ: 0.12 },
};
const HOOD_FOLDS = 5.0;
const HOOD_LIFT = 1.3;
const HOOD_SAT = 0.6;
const HOOD_HUE = [0.86, 1.0, 0.84];
const HOOD_HUE_MATCH = 0.7;
const HOOD_WEAR = 0.4;
const HOOD_COLLAR = 0.5;
const HOOD_RIDGE_BLEACH = 0.22;
const HUNTER_SHADE_LIFT = 2.6;
const SHADE_RIM = { k: 0.34, pow: 3, side: 0.75, tint: [0.84, 0.94, 1.08], sun: [0.15, 0.6], leather: 0.8, scarf: 0.6, pale: 0.5 };
const FOREST_SHADE = {
  z: [LAYOUT.forestStartZ, LAYOUT.forestStartZ + 6], clearR: [LAYOUT.clearingRadius, LAYOUT.clearingRadius + 6],
  clearing: [LAYOUT.clearing.x, LAYOUT.clearing.z],
  wool: 1.0, woolTint: [0.96, 1.0, 1.02], rimK: 0.5,
  leatherBase: 0.15, leatherK: 0.45, leatherPow: 1.5, leatherTint: [1.0, 0.6, 0.38],
  scarfSat: 1.3, scarfLift: 1.25,
};
const lumOf = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
const CLOTH_LUM = 0.09;
const CLOTH_REF = 0.035;
const CLOTH_CONTRAST = 0.6;
const CLOTH_LUM_RANGE = [0.035, 0.12];
const CLOTH_HUE = [0.82, 1.0, 0.8];
const CLOTH_HUE_MATCH = 0.9;
const LEATHER_TINT = [0.88, 0.8, 0.7];
const LEATHER_HUE = [1.0, 0.45, 0.2];
const LEATHER_HUE_MATCH = 0.8;
const LEATHER_VALUE = 0.9;
const LEATHER_ROUGH = 0.5;
const LEATHER_ENV = 0.45;
const LEATHER_ENV_TINT = [1.0, 0.82, 0.62];
const CLOTH_SUN_RIM = 0.3;
const CLOTH_SKY_RIM = 0.5;
const HOOD_VALUE = 0.76;
const HOOD_FADE = 0.18;
const HOOD_GRIME = 0.4;
const HOOD_HEATHER = 0.12;
const HOOD_DYE = 0.14;
const HOOD_DIRT = 0.15;
const HOOD_FOLD_SHADE = 3.0;
const HOOD_DRAPE_DEPTH = [0.009, 0.02];
const HOOD_DRAPE_PER = [0.09, 0.13];
const HOOD_DRAPE_LEAN = 0.4;
const HOOD_IRR_SPACING = 0.9;
const HOOD_IRR_SHALLOW = 0.75;
const HOOD_IRR_END = 0.35;
const HOOD_IRR_WANDER = 1.0;
const HOOD_CROWN = 0.8;
const HOOD_GATHER_SIDE = 0.6;
const HOOD_SAG_DEPTH = 0.018;
const HOOD_HEM_BAND = 0.25;
const HOOD_SPEC = 0.0;
const HOOD_SHEEN = 0.0;
const HOOD_RIM_H = 0.008;
const HOOD_HEM_H = 0.005;
const HOOD_HEM_Y = 0.012;
const HOOD_SEAM = 1.0;
const HOOD_SLUB = 0.3;
const HOOD_FUZZ = 0.03;
const HOOD_FOLD_FADE = [0.025, 0.04];
const HOOD_DRAPE_FADE = [0.04, 0.07];
const HOOD_SEAM_FAR = 0.014;
const HOOD_TUCK_X = 0.024;
const HOOD_TUCK_W = 0.011;
const HOOD_TUCK_H = 0.003;
const HOOD_TUCK_SHADE = 0.14;
const HOOD_FAN_Y = 0.13;
const HOOD_FAN_STEP = 0.28;
const HOOD_WEAVE = 0.22;
const HOOD_ROUGH = 0.98;
const HOOD_COLLAR_ROUGH = 0.88;
const HOOD_GRAZE = 0.12;
const HOOD_CROWN_SKY = 0.35;
const HOOD_NAP_FADE = [0.06, 0.1];
const HOOD_CREASE = 1.3;
const HOOD_SEAM_GROOVE = 0.42;
const HOOD_SEAM_RIDGE = 0.4;
const HOOD_SEAM_BUMP_FAR = 0.009;
const HOOD_RIM_RUB = 0.5;
const HOOD_FUZZ_RIM = { sun: 0.3, sky: 0.34, pow: 2.2, grain: 0.6 };
const HOOD_SEAM_STITCH = 0.4;
const HOOD_DRAPE_REF_H = 0.32;
const HOOD_DRAPE_N = 10.0;
const HOOD_DRAPE_H = 0.006;
const HOOD_GATHER_N = 22.0;
const HOOD_GATHER_H = 0.003;
const HOOD_CROWN_SAG = 0.008;
const HOOD_HEM_ROLL_Y = 0.07;
const HOOD_HEM_ROLL_H = 0.003;
const HOOD_HEM_ROLL_LIGHT = 0.5;
const HOOD_DRAPE_AO = 0.45;
const HOOD_DRAPE_RIDGE = 0.18;
const HOOD_DRAPE_BUMP = 1.0;
const HOOD_DRAPE_FRONT = [0.72, 0.9];
const HOOD_WEAVE_FADE = [0.03, 0.05];
const HOOD_RIM_W = 0.016;
const HOOD_RIM_DARK = -0.3;
const HOOD_HEM_W = 0.015;
const HOOD_HEM_DARK = 0.3;
const HOOD_DRAPE_TOP = [0.23, 0.3];
const HOOD_RIPPLE = 0.006;
const HOOD_TIP_DROP = 0.018;
const HOOD_TIP_BACK = 0.012;
const HOOD_TIP_Y = [0.19, 0.3];
const HOOD_CROWN_DENT = 0.01;
const HOOD_CROWN_DARK = 0.15;
const HOOD_SKY_RIM_CUT = 0.85;
const HOOD_NECK_SHADOW = 0.35;
const HOOD_COLLAR_SPEC = 0.1;
const HOOD_LAP_W = 0.009;
const HOOD_LAP_H = 0.0014;
const HOOD_LAP_LIGHT = 0.14;
const HOOD_LAP_EDGE = 0.32;
const HOOD_PUCKER_P = 0.018;
const HOOD_PUCKER_H = 0.0006;
const HOOD_STITCH_P = 0.02;
const HOOD_STITCH_FADE = [0.2, 0.34];
const HOOD_STITCH_LIGHT = 0.4;
const HOOD_FACE_STITCH_Z = 0.079;
const HOOD_FACE_C = 0.12;
const HOOD_SLACK = [[-0.048, 0.25, 1.0], [0.04, 0.23, 0.8], [0.085, 0.19, 0.7]];
const HOOD_SLACK_W = 0.014;
const HOOD_SLACK_H = 0.009;
const HOOD_SLACK_LEAN = 0.5;
const HOOD_SLACK_AO = 0.38;
const HOOD_SLACK_RIDGE = 0.12;
const HOOD_SLACK_FADE = [0.012, 0.02];
const HOOD_NAP_LIGHT = 0.22;
const HOOD_NAPL_FADE = [0.02, 0.035];
const HOOD_CROWN_FLAT = 0.14;
const HOOD_SOIL = 0.55;
const HOOD_SOIL_TINT = [0.8, 0.73, 0.6];
const HOOD_SOIL_TOP = 0.11;
const HOOD_GLSL = `
  varying vec3 vHp;
  uniform mat3 normalMatrix;
  float hoodFoldDepth(vec3 p) { return mix(${HOOD_DRAPE_DEPTH[1].toFixed(4)}, ${HOOD_DRAPE_DEPTH[0].toFixed(4)}, smoothstep(0.02, 0.22, p.y)); }
  float hoodBack(vec3 p) { return 1.0 - smoothstep(-0.05, 0.02, p.z); }
  float hoodSag(vec3 p) { return smoothstep(-0.05, -0.01, p.y) * (1.0 - smoothstep(0.06, 0.11, p.y)) * max(hoodBack(p), ${HOOD_GATHER_SIDE.toFixed(2)}) * (1.0 - smoothstep(0.07, 0.09, p.z)); }
  // -0.6 (valley) .. 0.4 (ridge): rounded ridges, narrower valleys
  // v15: one irregular family of folds. k counts folds (1 per mean spacing), a runs along them (metres).
  // The evenly spaced sines read as contour lines from 4 m; now the spacing varies per fold (k is warped by
  // a slow noise of itself: ~0.6-1.5x, kept monotonic so folds never cross), the depth varies per fold
  // (a few deep, several shallow), and each fold fades out partway along its length, so folds end or
  // merge into a neighbour. Returns -0.6 (valley) .. 0.4 (ridge) times that depth.
  float hoodFoldIrr(float k, float a, float seed) {
    float k2 = k + (vnoise(vec2(k * 0.7 + seed, seed * 3.0)) - 0.5) * ${HOOD_IRR_SPACING.toFixed(2)};
    float f = 0.5 + 0.5 * sin(k2 * 6.2832);
    float deep = ${HOOD_IRR_SHALLOW.toFixed(2)} + ${(1.4 - HOOD_IRR_SHALLOW).toFixed(2)} * smoothstep(0.45, 0.8, vnoise(vec2(k2 * 1.1 + seed + 5.0, seed + 2.0)));
    float run = mix(${HOOD_IRR_END.toFixed(2)}, 1.0, smoothstep(0.3, 0.6, vnoise(vec2(k2 * 1.3 + seed + 9.0, a * 6.0 + seed))));
    return (f * (2.0 - f) - 0.6) * deep * run;
  }
  float hoodShape(vec3 p) {
    // the sides: folds running round the head, crown to neck (v4; v15 irregular)
    float phi = atan(p.x, 0.02 - p.z);
    float r = length(vec2(p.x, p.z - 0.02));
    float ks = phi * ${(HOOD_FOLDS / 6.2832).toFixed(4)} + (vnoise(vec2(p.y * 4.0, phi * 1.5 + 2.0)) - 0.5) * 0.5;
    float side = hoodFoldIrr(ks, p.y, 17.0) * smoothstep(0.025, 0.07, r);
    // the back: crown-to-nape drape, fanning as it falls, fading on the crown cap
    // v12: a few broad folds (~7 cm apart under the crown, ~11 cm at the nape) leaning outward as they fall,
    // so they run diagonally toward the shoulders (a smooth sign, so nothing jumps at the centre seam)
    float per = mix(${HOOD_DRAPE_PER[1].toFixed(3)}, ${HOOD_DRAPE_PER[0].toFixed(3)}, smoothstep(0.0, 0.2, p.y));
    float sx = p.x / sqrt(p.x * p.x + 0.0009);
    float px2 = p.x - sx * ${HOOD_DRAPE_LEAN.toFixed(2)} * max(0.0, 0.2 - p.y);
    // v15: the fold lines wander (a slow warp, in fold units)
    float kd = px2 / per + 0.2 + (vnoise(vec2(p.y * 3.5, p.x * 4.0 + 1.0)) - 0.5) * ${HOOD_IRR_WANDER.toFixed(2)};
    float drape = hoodFoldIrr(kd, p.y, 0.0) * (1.0 - smoothstep(${HOOD_DRAPE_TOP[0].toFixed(3)}, ${HOOD_DRAPE_TOP[1].toFixed(3)}, p.y));
    float bk = hoodBack(p);
    float base = mix(side, drape, bk);
    // v12: short pinched creases converging on the crown point
    float fc = 0.5 + 0.5 * sin(phi * 6.0 + (vnoise(vec2(phi * 2.0, p.y * 10.0) + 9.0) - 0.5) * 2.0);
    float crown = (fc * (2.0 - fc) - 0.6) * ${HOOD_CROWN.toFixed(2)};
    base = mix(base, crown, smoothstep(0.16, 0.23, p.y));
    return base * (1.0 - exp(-p.x * p.x / 0.00008));
  }
  // the slumped U folds at the nape, and (v12) gathering creases round the sides above the scarf (-0.6 .. 0.4)
  // v19: the gathers radiate from a point above the nape (x, y only): straight down at the back, turning
  // diagonal and then round the sides toward the shoulders, widening as they fall
  float hoodSagShape(vec3 p) {
    float ang = atan(p.x, ${HOOD_FAN_Y.toFixed(3)} - p.y + (vnoise(vec2(p.x * 12.0 + p.z * 9.0, 7.0)) - 0.5) * 0.01);
    float phi = atan(p.x, 0.02 - p.z);
    float kg = ang / ${HOOD_FAN_STEP.toFixed(3)} + 0.3 + (vnoise(vec2(phi * 2.5, p.y * 5.0) + 21.0) - 0.5) * ${(HOOD_IRR_WANDER * 0.8).toFixed(2)};
    return hoodFoldIrr(kg, p.y, 31.0);
  }
  // the face opening's turned-back edge: a rolled bead, and the line where the band is stitched down
  float hoodRim(vec3 p, float w) {
    float rz = (p.z - 0.088) / ${HOOD_RIM_W.toFixed(4)};   // (v12: thicker roll, was 0.009 wide; v19 HOOD_RIM_W)
    float lz = (p.z - 0.072) / max(0.0025, w * 0.5);
    return ${HOOD_RIM_H.toFixed(4)} * exp(-rz * rz) - 0.0015 * exp(-lz * lz) * (0.0025 / max(0.0025, w * 0.5));
  }
  // h26: an anti-aliased dash train (1 on a stitch, 0 in the gap). ph counts periods along the row, fp is
  // fwidth(ph) taken by the caller outside any branch; edges soften with the pixel and the whole row fades
  // once a period is under ~3 px (HOOD_STITCH_FADE), so the dashes never crawl.
  float hoodDash(float ph, float fp) {
    float tri = abs(fract(ph) - 0.5) * 2.0;               // 0 mid-stitch .. 1 mid-gap
    float e = fp * 2.0 + 1e-3;                             // (edge0 < edge1 even where fp is 0)
    return (1.0 - smoothstep(0.5 - e, 0.5 + e, tri)) * (1.0 - smoothstep(${HOOD_STITCH_FADE[0].toFixed(2)}, ${HOOD_STITCH_FADE[1].toFixed(2)}, fp));
  }
  // h26: one big slack wrinkle from the back of the head to the nape: (relief m, albedo -1 valley .. 0.5 ridge).
  // It leans outward as it falls; the shaded valley sits on its outer side, the lit ridge inside.
  vec2 hoodSlackOne(vec3 p, float x0, float top, float dep, float seed) {
    float t = clamp((0.2 - p.y) / 0.2, 0.0, 1.0);
    float xc = x0 * (1.0 + ${HOOD_SLACK_LEAN.toFixed(2)} * t) + 0.007 * sin(p.y * 17.0 + seed);
    float d = (p.x - xc) / ${HOOD_SLACK_W.toFixed(4)} * sign(x0);
    float r = exp(-2.5 * (d + 0.45) * (d + 0.45));
    float v = exp(-2.5 * (d - 0.55) * (d - 0.55));
    float run = smoothstep(0.015, 0.06, p.y) * (1.0 - smoothstep(top - 0.05, top, p.y));
    return vec2((r - 0.85 * v) * dep * ${HOOD_SLACK_H.toFixed(4)}, r * 0.5 - v) * run;
  }
  vec2 hoodSlack(vec3 p) {
    vec2 s = ${HOOD_SLACK.map(([x, t, d], i) => `hoodSlackOne(p, ${x.toFixed(3)}, ${t.toFixed(3)}, ${d.toFixed(2)}, ${(i * 2.1).toFixed(1)})`).join(' + ')};
    return s * hoodBack(p);
  }
  // ff.x fades the big drape / side folds, ff.y the nape gathers (v19), ff.z the seam's stitch puckers (h26)
  float hoodH(vec3 p, float w, vec3 ff) {
    float up = smoothstep(-0.03, 0.03, p.y);
    float rim = smoothstep(0.08, 0.1, p.z);
    float ax = abs(p.x);
    float sa = (ax - 2.4 * w) / w; // (squared by hand: pow() of a negative base is undefined in GLSL)
    // (hood pass, 11:35: a raised, sewn seam: groove -0.0012, ridges +0.0018; was -0.0026 / +0.0011)
    float seam = (-0.0012 * exp(-ax * ax / (w * w)) + 0.0018 * exp(-sa * sa)) * min(1.0, ${HOOD_SEAM_BUMP_FAR.toFixed(4)} / w) * ${HOOD_SEAM.toFixed(2)}; // (w1: was 0.0045 / w)
    // h26: the flat-felled lap on the +x side (a raised band, its edge as soft as ~half the seam line) and the
    // stitch puckers along the seam (period HOOD_PUCKER_P, faded by ff.z)
    float lapL = max(${HOOD_LAP_W.toFixed(4)}, 1.5 * w), lpe = max(0.002, 0.5 * w);
    seam += ${HOOD_LAP_H.toFixed(4)} * smoothstep(-0.002, 0.002, p.x) * (1.0 - smoothstep(lapL - lpe, lapL, p.x)) * min(1.0, ${HOOD_SEAM_BUMP_FAR.toFixed(4)} / w);
    seam += ${HOOD_PUCKER_H.toFixed(4)} * sin(6.2832 * (p.z - p.y) / ${HOOD_PUCKER_P.toFixed(3)}) * exp(-ax * ax / 0.0002) * ff.z;
    float tz = (ax - ${HOOD_TUCK_X.toFixed(4)}) / ${HOOD_TUCK_W.toFixed(4)};   // v19: the soft tuck either side of the seam
    seam -= ${HOOD_TUCK_H.toFixed(4)} * exp(-tz * tz);
    float sg = hoodSag(p);
    float folds = hoodFoldDepth(p) * hoodShape(p) * (1.0 - 0.6 * sg) * ff.x + ${HOOD_SAG_DEPTH.toFixed(4)} * hoodSagShape(p) * sg * ff.y;
    float hz = (p.y - ${HOOD_HEM_Y.toFixed(3)}) / ${HOOD_HEM_W.toFixed(4)};     // the rolled lower hem (v11; v19 HOOD_HEM_W)
    float hem = ${HOOD_HEM_H.toFixed(4)} * exp(-hz * hz);
    // v20: the slumped crown: a soft dent over the top, deeper toward the back
    float dent = -${HOOD_CROWN_DENT.toFixed(4)} * smoothstep(0.19, 0.27, p.y) * (0.6 + 0.4 * hoodBack(p));
    return (seam * up + folds + hem + dent) * (1.0 - rim) + hoodRim(p, w);
  }`;
const WOOL_GLSL = `
  vec3 wornWool(vec3 c) {
    float l = dot(c, vec3(0.3, 0.59, 0.11));
    return mix(c, vec3(l) * vec3(1.08, 1.04, 0.96), 0.6) * 1.35;
  }`;
const SCARF_MADDER = [0.235, 0.082, 0.048];
const SCARF_DEEP = [0.135, 0.05, 0.03];
const SCARF_FADED = [0.25, 0.135, 0.088];
const SCARF_SC14 = {
  sunFade: 0.45,
  sunTint: [1.1, 1.45, 1.6],
  under: 0.35,
  inner: 0.45,
  lapLine: 0.55,
  lapBelly: 0.22,
  hemStitch: 0.4,
  hemBand: 0.15,
  hemAt: 0.007,
  nick: 0.5,
  rimPow: 3.0,
  spec: 0.25,
  forestSat: 1.05,
};
const SCARF_DIRT = [0.05, 0.031, 0.02];
const SCARF_FOLD_SHADE = 1.7;
const SCARF_FOLD_DEPTH = 0.007;
const SCARF_RIB = 0.18;
const SCARF_RIB_REP = 0.012;
const SCARF_PAINT_KEEP = 0.35;
const SCARF_HEATHER = 0.15;
const SCARF_FRINGE = [0.02, 0.035];
const SCARF_FRINGE_GAP = 0.55;
const SCARF_GRIME = 0.35;
const SCARF_FUZZ = 0.75;
const SCARF_NECK = [1.36, 1.42];
const SCARF_WRAP_PER = 0.045;
const SCARF_WRAP_FADE = [0.02, 0.035];
const SCARF_TAIL_FADE = [0.025, 0.045];
const SCARF_TAIL_PER = [0.05, 0.065];
const SCARF_TAIL_DEPTH = 0.009;
const SCARF_WRAP_DEPTH = 0.01;
const SCARF_WRAP_GROOVE = 0.45;
const SCARF_WRAP_TOP = 0.85;
const SCARF_HEM_DARK = 0.3;
const SCARF_FRAY = 0.3;
const SCARF_DUST = [0.11, 0.08, 0.055];
const SCARF_STAIN = 0.4;
const SCARF_GLSL = (decl) => `
  varying vec3 vSp;
  ${decl ? 'uniform mat3 normalMatrix;' : ''}
  // -0.6 (valley) .. 0.4 (ridge); ff.x fades the tail folds, ff.y the wrap folds
  // v12: the tail's folds were evenly spaced and read as painted stripes: per-fold spacing (~0.6-1.5x,
  // monotonic), per-fold depth (a few deep), folds fading out partway along the tail, a slow wander
  float scarfFoldIrr(float k, float a) {
    float k2 = k + (vnoise(vec2(k * 0.7 + 3.0, 7.0)) - 0.5) * 0.9;
    float f = 0.5 + 0.5 * sin(k2 * 6.2832);
    float deep = 0.45 + 0.95 * smoothstep(0.45, 0.8, vnoise(vec2(k2 * 1.1 + 5.0, 2.0)));
    float run = mix(0.2, 1.0, smoothstep(0.3, 0.6, vnoise(vec2(k2 * 1.3 + 9.0, a * 5.0))));
    return (f * (2.0 - f) - 0.6) * deep * run;
  }
  float scarfFold(vec3 p, vec2 ff) {
    float ww = smoothstep(${SCARF_NECK[0].toFixed(3)}, ${SCARF_NECK[1].toFixed(3)}, p.y);
    float per = mix(${SCARF_TAIL_PER[0].toFixed(3)}, ${SCARF_TAIL_PER[1].toFixed(3)}, smoothstep(1.3, 1.0, p.y));
    float kt = p.x / per + (vnoise(vec2(p.y * 5.0, p.x * 9.0 + 3.0)) - 0.5) * 0.5;
    float tail = scarfFoldIrr(kt, p.y) * ff.x;
    float phi = atan(p.x, -p.z);
    float fw = 0.5 + 0.5 * sin(p.y / ${SCARF_WRAP_PER.toFixed(3)} * 6.2832 + (vnoise(vec2(phi * 3.0, p.y * 8.0 + 9.0)) - 0.5) * 2.0);
    float wrap = (fw * (2.0 - fw) - 0.6) * ff.y;
    return mix(tail, wrap, ww);
  }
  float scarfH(vec3 p, vec2 ff, float rib) {
    float ww = smoothstep(${SCARF_NECK[0].toFixed(3)}, ${SCARF_NECK[1].toFixed(3)}, p.y);
    float across = mix(p.x, p.y, ww);
    return scarfFold(p, ff) * mix(${SCARF_TAIL_DEPTH.toFixed(4)}, ${SCARF_WRAP_DEPTH.toFixed(4)}, ww) + cos(across / ${SCARF_RIB_REP.toFixed(3)} * 6.2832) * 0.0005 * rib;
  }`;
const SH_OILED = [0.04, 0.015, 0.007];
const SH_BASE = [0.085, 0.031, 0.012];
const SH_RUB = [0.2, 0.1, 0.048];
const SH_RUB_AMT = 0.8;
const SH_LAME_TOP = 1.42;
const SH_LAME_PER = 0.045;
const SH_LAME_STEP = 0.003;
const SH_LAME_SHADOW = 0.5;
const SH_CREASE = 0.45;
const SH_ROUGH = [0.64, 0.5];
const SH_OIL_HI = 0.22;
const SH_RIM_DARK = 0.45;
const SH_RIM_TOP = 0.15;
const SH_TEXEL = 0.0012;
const SH_EDGE_W = 0.015;
const SH_STRAP_EDGE_W = 0.007;
const SH_EDGE_DARK = 0.2;
const SH_EDGE_WEAR = 0.8;
const SH_EDGE_WEAR_W = [0.004, 0.007];
const SH_SCUFF = 0.35;
const SH_STITCH_IN = 0.01;
const SH_STITCH_SP = 0.013;
const SH_STITCH_LIGHT = 0.5;
const SH_TOP_WEAR = 0.3;
const SH_OIL_PATCH = 0.6;
const SH_SPEC_FLAT = 0.45;
const SH_B1 = {
  burnt: [0.022, 0.011, 0.006],
  burntAmt: 0.55,
  wearPatch: [0.35, 0.65],
  pebble: 0.22,
  pebbleCell: 0.006,
  grainFade: [0.0025, 0.004],
  mottle: 0.14,
  pebbleRough: 0.1,
  thread: [0.17, 0.135, 0.095],
  threadMix: 0.75,
  groove: 0.3,
};
const SHOULDER_GLSL = `
  float shHue(vec3 c) { return smoothstep(1.08, 1.25, c.r / max(c.g, 1e-3)) * smoothstep(1.05, 1.2, c.g / max(c.b, 1e-3)); }
  float shLames(vec3 p) { return 1.0 - smoothstep(${(SH_LAME_TOP - 0.01).toFixed(3)}, ${(SH_LAME_TOP + 0.02).toFixed(3)}, p.y); }
  // 0 at a lame's lower (proud) edge rising to 1 where it tucks under the lame above
  float shLameS(vec3 p) {
    return fract((p.y + (vnoise(vec2(p.x * 20.0 + 3.0, p.z * 20.0)) - 0.5) * 0.008 - ${SH_LAME_TOP.toFixed(3)}) / ${SH_LAME_PER.toFixed(3)});
  }
  // (v17: ~2.8 cm and wider lines, was ~1.4 cm: read at ~1 cm a pixel)
  float shCrease(vec3 p) { return 1.0 - abs(vnoise(vec2(p.x * 35.0 + p.z * 20.0, p.y * 35.0 - p.z * 15.0) + 19.0) * 2.0 - 1.0); }
  float shH(vec3 p, float lf, float cf) {
    return (1.0 - shLameS(p)) * ${SH_LAME_STEP.toFixed(4)} * shLames(p) * lf - smoothstep(0.75, 0.95, shCrease(p)) * 0.0012 * cf;
  }`;
const COAT_TWILL = 0.004;
const COAT_WEAVE = 0.006;
const COAT_FOLDS = 7.0;
const COAT_HEM = 0.04;
const COAT_SLUB = 0.25;
const COAT_SLUB_FADE = [0.015, 0.03];
const COAT_IRR_SPACING = 0.9;
const COAT_IRR_SHALLOW = 0.45;
const COAT_IRR_END = 0.15;
const COAT_IRR_WANDER = 0.9;
const COAT_DRAPE_PER = [0.06, 0.13];
const COAT_FOLD_WIDTH = [0.75, 2.0];
const COAT_HEM_FADE = [0.03, 0.3, 0.4];
const COAT_PAINT_BUMP = 1.4;
const COAT_HEATHER = 0.16;
const COAT_FELT = 0.18;
const COAT_MUD_TOP = [0.1, 0.15];
const COAT_FRAY = 0.45;
const COAT_HEM_DARK = 0.2;
const COAT_PANEL_PHI = 0.95;
const COAT_SEAM_LINE = 0.15;
const COAT_PUCKER = 0.12;
const COAT_DYE = 0.14;
const COAT_SUN = 0.32;
const COAT_DAMP = 0.35;
const CLOTH_DETAIL = 0.65;
const CLOTH_DETAIL_LOD = 5.0;
const COAT_TWILL_MOTTLE = 0.15;
const COAT_TWILL_FADE = [0.025, 0.045];
const COAT_SIDE_PHI = 1.57;
const COAT_SEAM_RIDGE = 0.22;
const COAT_HEM_STITCH = 0.25;
const COAT_FRONT_EDGE = 0.5;
const COAT_CREASE = 1.0;
const COAT_CREASE_GRIME = 0.3;
const COAT_STAIN = 0.18;
const COAT_SPLASH_TOP = 0.25;
const SLEEVE_ELBOW = 0.5;
const SLEEVE_CUFF = 0.5;
const COAT_BELT_Y = 1.02;
const COAT_BACK_BAND = 0.25;
const COAT_BACK_FADE = [0.02, 0.035];
const COAT_BACK_DEPTH = 0.014;
const COAT_PULL = 0.3;
const COAT_PULL_PER = 0.05;
const COAT_PULL_H = 0.22;
const COAT_PULL_DEPTH = 0.004;
const COAT_BLOUSE_DARK = 0.35;
const COAT_BLOUSE_LIGHT = 0.18;
const COAT_VENT_H = 0.22;
const COAT_VENT_OPEN = 0.014;
const COAT_VENT_DARK = 0.6;
const COAT_RIPPLE = 0.005;
const COAT_RIPPLE_H = 0.3;
const COAT_PANEL = {
  gradY: [0.7, 1.35],
  gradLow: 0.82,
  gradTop: 1.05,
  gradTopGrey: 0.15,
  panelTone: 0.07,
  seamShadow: 0.08,
  seamShadowW: 0.015,
  hemDust: 0.2,
  hemDustH: [0.1, 0.15],
  hemDustC: [0.13, 0.115, 0.09],
};
const COAT_WEAR = {
  grimeH: [0.15, 0.25],
  grime: 0.75,
  grimeDark: 0.4,
  grimeDesat: 0.65,
  grimeTint: [1.1, 1.0, 0.82],
  grimeSide: 0.55,
  grimeLegs: 0.35,
  splash: 0.7,
  grimeSheen: 0.7,
  seamInset: 0.14,
  seamInsetW: 0.012,
  seamLine: 0.3,
  thread: 0.35,
  hemRoll: 0.3,
  hemTop: 0.25,
  strapLod: 4.5,
  strap: 0.45,
  shoulder: 0.3,
  side: 0.3,
  ridge: 0.25,
  sleeveDust: 0.18,
};
const COAT_WOOL = {
  hue: [0.84, 1.0, 0.82],
  match: 0.85,
  value: 0.76,
  sunLift: 1.5,
  sun: [0.15, 0.6],
  skyNeutral: 0.55,
  skyTint: [1.03, 1.0, 0.95],
  specCut: 0.8,
};
const COAT_TWILL_READ = {
  per: 0.011,
  amp: 0.15,
  wander: 0.5,
  fade: [0.22, 0.4],
};
const COAT_NAP = {
  sun: 0.55,
  pow: 2.0,
  sky: 0.22,
  desat: 0.55,
  pale: 1.25,
  breakup: 0.5,
};
const SUN_FACE_GATE = [0.0, 0.25];
const BACKLIT_RIM = {
  behind: [0.05, 0.7],
  gate: [-0.1, 0.15],
  clothK: 0.55,
  clothPow: 2.5,
  clothWrap: 0.5,
  clothLum: 0.2,
  clothDesat: 0.6,
  clothTint: [1.05, 1.0, 0.9],
  clothFuzz: 0.45,
  scarf: 0.6,
  leatherK: 0.55,
  leatherShine: 36.0,
  leatherF0: 0.05,
  leatherSmooth: 0.5,
  leatherEdge: 1.5,
  leatherTint: [1.0, 0.8, 0.58],
  pale: 0.6,
};
const SHADE_SEP = {
  leatherLift: 1.18,
  leatherWarm: [1.08, 0.98, 0.86],
  leatherSheen: 0.35,
  leatherSheenPow: 4.0,
};
const CONTACT_AO = {
  hood: 0.38, hoodY: [1.29, 1.41],
  paul: 0.32, paulY: [1.08, 1.19, 1.23],
  belt: 0.18, beltW: [0.09, 0.025],
  directShare: 0.5,
};
const HOOD_INNER = 0.62;
export const HUNTER_READ = {
  clothLift: 1.1,
  hoodLift: 1.12,
  sunShare: 0.35,
  fillK: 0.6,
  fillBase: 0.15,
  fillWrap: 0.5,
  fillPow: 2.0,
  fillUp: 0.78,
  fillSide: 0.62,
  fillCam: 0.6,
  foldK: 0.35,
  seamK: 0.4,
  weaveK: 0.4,
  macro: 0.12,
  macroScale: [0.08, 0.18],
  macroTint: [1.02, 1.0, 0.97],
  bevel: 0.6,
  bevelW: [0.0035, 0.005],
  bevelPx: 1.4,
  bevelPatch: 0.45,
  bevelC: [0.23, 0.13, 0.068],
  glossBase: 0.35,
  glossEdge: 1.6,
  glossSmooth: 0.6,
  glossSky: 0.1,
  glossSkyPow: 40.0,
  glossSkyDir: [0.6, 0.8],
  glossSun: 0.06,
  glossSunPow: 80.0,
  glossTint: [1.0, 0.86, 0.68],
};
export const PASS39 = {
  twillRelief: 0.0004,
  hoodTwillPer: 0.012,
  hoodTwillAmp: 0.12,
  hoodTwillRelief: 0.00035,
  hoodTwillWander: 0.5,
  hoodTwillFade: [0.22, 0.4],
  weaveSlopeMax: 0.3,
  drapeRelief: 0.4,
  drapeSlopeMax: 0.7,
  hemStitchP: 0.02,
  hemThread: [0.12, 0.108, 0.088],
  hemThreadMix: 0.6,
  bevelKeep: 0.3,
  edgeWearKeep: 0.35,
  burntAmt: 0.8,
  strapBurnt: 0.42,
  strapBurntW: 0.0035,
  burnRough: 0.4,
  burnGloss: 0.7,
  topRough: -0.06,
  topGloss: 0.5,
};
export const PASS42 = {
  boot: { scale: 0.8, cap: 0.45, fade: [0.007, 0.014] },
  glove: { scale: 0.55, cap: 0.5, fade: [0.007, 0.014] },
  bladeBroad: { scale: 1.0, cap: 0.45 },
  bladeFine: { scale: 0.6, fade: [0.006, 0.016] },
};
export const PASS46 = {
  bone: {
    tone: [0.56, 0.54, 0.6],
    edgeTone: [0.86, 0.85, 0.88],
    pit: 0.6,
    pitC: [0.42, 0.36, 0.3],
    rough: 0.68,
    edgeRough: 0.36,
    rim: 0.35,
    sky: 0.3,
    sheen: 0.25,
    falloff: 0.6,
    ambient: 0.8,
    aoSpine: 0.45,
    aoSpineW: 0.3,
    aoGuard: 0.5,
    aoGuardLen: 0.12,
    aoDirect: 0.35,
  },
  steel: {
    f0: [0.12, 0.125, 0.13],
    f0Var: 0.4,
    pit: 0.5,
    grip: 0.25,
    edgeF0: [0.38, 0.37, 0.35],
    edgeW: 0.012,
    metal: 1.0,
    rough: 0.48,
    roughVar: 0.12,
    edgeRough: 0.28,
    env: 1.0,
    envCap: 0.75,
    fresnel: 0.35,
    shadeEnv: 0.45,
    ambient: 0.85,
    aoSpine: 0.4,
    aoSpineW: 0.25,
    aoGuard: 0.55,
    aoGuardY: 0.27,
    aoGuardLen: 0.1,
    aoDirect: 0.3,
  },
};
export const BLADE94 = {
  tier: { hunter: 0, fang: 0.55, blaze: [0.7, 0.8, 0.9, 1.0], gouka: 1.0, todoroki: 1.0, hayase: 0.9, ugachi: 0.9, sazanami: 0.9, shizumi: 0.9 },
  steel: {
    scaleThr: [0.56, 0.97],
    scaleF0: [0.05, 0.049, 0.05],
    scaleRough: 0.62,
    rust: [0.07, 0.034, 0.016],
    rustAmt: 0.55,
    flatNew: [0.34, 0.335, 0.325],
    roughWorn: 0.46, roughNew: 0.24,
    hamCell: 0.021,
    hamDepth: [0.0016, 0.0005],
    hamFade: [0.0045, 0.011],
    hamF0: 0.16,
    fuller: { u: 0.28, hw: 0.11, depth: 0.0028, y: [0.34, 0.84], dark: 0.38 },
    temper: { blue: [0.06, 0.075, 0.15], straw: [0.24, 0.16, 0.07], amt: 0.6 },
  },
  edge: {
    bevelWorn: [0.36, 0.355, 0.345], bevelNew: [0.52, 0.52, 0.5],
    apexWorn: [0.68, 0.67, 0.64], apexNew: [0.85, 0.84, 0.81],
    roughBevel: [0.3, 0.2], roughApex: [0.36, 0.28],
    scatter: [0.7, 1.0],
    apexW: 0.0022, apexPx: 1.4,
    chipLen: 0.022, chipThr: 0.6,
    stain: 0.4,
    glint: 0.6,
  },
  canopy: { scale: 2.3, leaf: [0.3, 0.33, 0.28], gap: 1.2, wall: 0.12 },
  grip: { y: [-0.06, 0.148], guardTop: 0.258, pitch: 0.024, worn: [0.085, 0.06, 0.04], new: [0.05, 0.028, 0.015],
    hand: [0.022, 0.014, 0.009], roughWorn: 0.84, roughNew: 0.66, roughHand: 0.4, iron: [0.045, 0.043, 0.042] },
  bone: { chip: 0.85, grime: 0.6, blood: 0.5, grind: 0.45, hi: 0.9, polish: 0.1, grip: 0.5 },
};
export const B94_ON = { value: 1 };
if (typeof window !== 'undefined') {
  try { if (new URLSearchParams(window.location.search).get('blade94') === '0') B94_ON.value = 0; } catch (e) {   }
  window.__blade94 = (v) => { if (v !== undefined) B94_ON.value = v ? 1 : 0; return B94_ON.value; };
}
const BLADE138_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const BLADE138 = {
  on: BLADE138_Q && BLADE138_Q.get('blade138') === '0' ? 0 : 1,
  envK: 0.36,
  sunSky: 0.08,
  flatK: 1.0,
  crown: 0.0035,
  taper: 0.22,
  facet: 0.0022,
  scale: 0.16,
  streak: 0.12,
  scratch: 0.6,
  glint: 0.3,
  edgeGlint: 0.5,
  edgeFan: 0.14,
  edgeWave: 0.05,
  apexSky: 0.4,
  wetDark: 0.22,
  bead: 0.5,
  boneValue: 0.62,
  charK: 1.0,
  emberKnee: 0.55,
  emberCap: 1.45,
  emberRest: 12.0,
  emberRestHot: 8.0,
  steel: {
    f0: [0.105, 0.105, 0.11],
    spine: 0.28,
    scratchF0: [0.3, 0.3, 0.29],
    rough: 0.4, roughScratch: 0.3, roughScale: 0.6,
    glintPow: 220.0,
    wall: [1.3, 0.07],
    canopy: 0.7,
    skySat: 0.45,
    sunHue: 0.45,
    craftEnv: 2.6,
    craftBox: 1.3,
    iron: [0.075, 0.068, 0.06],
    ironWear: [0.2, 0.19, 0.175],
    ironRust: [0.075, 0.04, 0.02],
    ironRough: [0.52, 0.34],
  },
  grip: { pitch: 0.032, groove: 0.6, hand: [0.15, 0.11, 0.072], handAmt: 0.7, handW: 0.05, rough: [0.82, 0.5], relief: 0.0016 },
  bone: {
    mid: [0.50, 0.44, 0.33], tip: [0.74, 0.70, 0.60], tipT: [0.5, 0.97], ramp: [0.72, 1.04],
    stain: [0.19, 0.115, 0.05], stainT: [0.07, 0.36], stainRag: 0.07, stainAmt: 0.75,
    dirt: [0.075, 0.055, 0.035], dirtT: [0.0, 0.14], dirtAmt: 0.6,
    crack: [0.3, 0.22, 0.15],
    soot: 0.3,
    rough: 0.5, roughEdge: 0.36,
    char: [0.013, 0.0105, 0.0095],
    charWarm: [0.024, 0.012, 0.009],
    ash: [0.2, 0.185, 0.17], ashAmt: 0.55,
    charRough: 0.78,
    charEmber: 0.4,
    iron: [0.034, 0.029, 0.025], ironWear: [0.1, 0.094, 0.088],
    hand: 1.45,
  },
  ember: { col: [1.0, 0.27, 0.035], hot: [1.0, 0.42, 0.07],
    patch: [0.5, 0.74], patchHot: 0.1, patchMean: 0.3,
    crust: 0.1,
    crustDark: 0.5 },
};
const b138A = new THREE.Vector4(), b138B = new THREE.Vector4(), b138C = new THREE.Vector4(), b138D = new THREE.Vector4(), b138E = new THREE.Vector4();
const b138n = (v, d) => (Number.isFinite(+v) ? +v : d);
const B138_U = {
  uB138a: { get value() { return b138A.set(BLADE138.on ? 1 : 0, b138n(BLADE138.envK, 0.36), b138n(BLADE138.sunSky, 0.05), b138n(BLADE138.flatK, 1)); }, set value(v) {   } },
  uB138b: { get value() { return b138B.set(b138n(BLADE138.crown, 0), b138n(BLADE138.taper, 0), b138n(BLADE138.facet, 0), b138n(BLADE138.scratch, 0)); }, set value(v) {   } },
  uB138c: { get value() { return b138C.set(b138n(BLADE138.scale, 0), b138n(BLADE138.streak, 0), b138n(BLADE138.glint, 0), b138n(BLADE138.edgeGlint, 0)); }, set value(v) {   } },
  uB138d: { get value() { return b138D.set(b138n(BLADE138.edgeFan, 0), b138n(BLADE138.edgeWave, 0), b138n(BLADE138.apexSky, 1), b138n(BLADE138.bead, 0)); }, set value(v) {   } },
  uB138e: { get value() { return b138E.set(b138n(BLADE138.wetDark, 0), b138n(BLADE138.boneValue, 0.62), b138n(BLADE138.charK, 1), b138n(BLADE138.emberRestHot, 1)); }, set value(v) {   } },
};
const B138_KIND0 = { value: 0 };
const b138F = new THREE.Vector4();
const B138_EMBER_U = {
  uB138f: { get value() { const k = Math.min(4, Math.max(0.05, b138n(BLADE138.emberKnee, 0.55))); return b138F.set(BLADE138.on ? 1 : 0, k, Math.min(8, Math.max(k + 0.05, b138n(BLADE138.emberCap, 1.45))), b138n(BLADE138.emberRest, 1)); }, set value(v) {   } },
};
if (typeof window !== 'undefined') {
  window.__blade138 = Object.assign((v) => { if (v !== undefined) BLADE138.on = v ? 1 : 0; return BLADE138.on; }, { table: BLADE138 });
}
export const CLOTH63 = {
  weaveP: 0.009,
  weaveAmp: 0.09,
  weaveRelief: 0.0005,
  weaveWander: 0.22,
  weaveFade: [0.2, 0.34],
  pickP: 0.02,
  pickLen: 0.16,
  pickAmp: 0.06,
  pickFade: [0.18, 0.3],
  sheen: 0.38,
  sheenPow: 2.0,
  sheenTint: [1.06, 1.0, 0.9],
  sheenOwn: 0.5,
  sheenSmooth: 0.5,
  wick: 0.16,
  wickTop: [1.45, 2.0],
  tide: 0.12,
  oil: 0.7,
  oilC: [0.74, 0.66, 0.56],
  oilScale: [0.07, 0.028],
  oilCut: [0.52, 0.72],
  oilRough: 0.14,
  rough: 0.06,
  roughMin: 0.3,
  scuff: 0.35,
  row: 0.4,
  glossSky: 0.13,
  glossSkyPow: 26.0,
  glossSun: 0.1,
  glossSunPow: 70.0,
  glossOil: 0.9,
  glossEdge: 0.6,
  glossSmooth: 0.45,
  glossTint: [1.0, 0.88, 0.72],
};
const CLOTH63_OFF = 8388608;
const CLOTH63_MAP = (f) => {
  const C = CLOTH63;
  const q = f.coat ? 'vec2(cphi * 0.19, vCp.y)' : f.hood ? 'hs' : f.sp0 ? 'vec2((vSp.x + vSp.z) * 0.7071, vSp.y)' : 'tx * 0.0012';
  return `
        // (big pass 63, CLOTH63; off with 'nocloth63')
        c63 = cdb(${CLOTH63_OFF.toFixed(1)}) ? 0.0 : 1.0;
        {
          float c63C = clamp(cloth, 0.0, 1.0) * c63;
          vec2 c63q = ${q};
          // hopsack: sin x sin (two diagonal wave vectors), faded by the phase's own screen derivative
          vec2 c63w = c63q / ${C.weaveP.toFixed(4)} + (vnoise(c63q / 0.05 + 1401.0) - 0.5) * ${C.weaveWander.toFixed(2)};
          vec2 c63wd = fwidth(c63w);
          float c63wF = 1.0 - smoothstep(${C.weaveFade[0].toFixed(2)}, ${C.weaveFade[1].toFixed(2)}, max(c63wd.x, c63wd.y) * 1.414);
          float c63yn = 0.7 + 0.6 * vnoise(c63q / 0.02 + 1423.0);
          float c63a = c63w.x * 6.2832, c63b = c63w.y * 6.2832;
          float c63wv = sin(c63a) * sin(c63b) * c63wF * c63yn;
          // weft bars: uneven picks, ~2 cm bands, long along the weft
          vec2 c63pq = vec2(c63q.x / ${C.pickLen.toFixed(3)}, c63q.y / ${C.pickP.toFixed(4)});
          vec2 c63pd = fwidth(c63pq);
          float c63pF = 1.0 - smoothstep(${C.pickFade[0].toFixed(2)}, ${C.pickFade[1].toFixed(2)}, max(c63pd.x, c63pd.y));
          float c63pk = (vnoise(c63pq + 1447.0) - 0.5) * 2.0 * c63pF;
          diffuseColor.rgb *= max(0.5, 1.0 + c63C * (c63wv * ${C.weaveAmp.toFixed(3)} + c63pk * ${C.pickAmp.toFixed(3)}));
          ${f.relief ? `
          // its relief as a true slope (height change a pixel / metres a pixel), as PASS39's twill
          vec2 c63dA = vec2(dFdx(c63w.x), dFdy(c63w.x)), c63dB = vec2(dFdx(c63w.y), dFdy(c63w.y));
          wvDH += c63C * ${(2 * Math.PI * C.weaveRelief).toFixed(6)} * c63wF * c63yn * (cos(c63a) * sin(c63b) * c63dA + sin(c63a) * cos(c63b) * c63dB) / wvPx;` : ''}
        }
        ${f.coat ? `
        {
          // cloak hem: wet wool wicking above the mud line, ragged top, darker tide line (>= ~1.5 px)
          float c63mt = ${COAT_MUD_TOP[0].toFixed(3)} + ${(COAT_MUD_TOP[1] - COAT_MUD_TOP[0]).toFixed(3)} * vnoise(vec2(cphi * 5.0, 7.0));
          float c63top = c63mt * mix(${C.wickTop[0].toFixed(2)}, ${C.wickTop[1].toFixed(2)}, vnoise(vec2(cphi * 0.19 / 0.06, 1531.0)))
            + 0.015 * (vnoise(vec2(cphi * 0.19 / 0.02, 1543.0)) - 0.5);
          float c63wz = (1.0 - smoothstep(c63top * 0.7, c63top, vHem)) * smoothstep(-0.03, 0.0, vHem);
          float c63tw = max(0.006, cpx * 1.5);
          float c63tz = (vHem - c63top * 0.93) / c63tw;
          float c63tl = exp(-c63tz * c63tz) * min(1.0, 0.009 / c63tw);
          diffuseColor.rgb *= 1.0 - coat * c63 * (c63wz * ${C.wick.toFixed(2)} + c63tl * ${C.tide.toFixed(2)});
        }` : ''}
        {
          // leather: oiled patches (model space, the fine octave faded to its mean), scuff line, stitch line
          c63L = clamp(max(max(leather * (1.0 - clamp(cloth, 0.0, 1.0)), ${f.hard ? 'pale' : '0.0'}), ${f.boots ? 'boot' : '0.0'}), 0.0, 1.0) * c63;
          vec2 c63oq = vec2(vMk.x + vMk.z * 0.6, vMk.y - vMk.z * 0.4);
          float c63opx = length(fwidth(vMk));
          float c63on = vnoise(c63oq / ${C.oilScale[0].toFixed(3)} + 1301.0) * 0.65
            + mix(0.5, vnoise(c63oq / ${C.oilScale[1].toFixed(3)} + 1319.0), 1.0 - smoothstep(0.009, 0.014, c63opx)) * 0.35;
          c63Oil = smoothstep(${C.oilCut[0].toFixed(2)}, ${C.oilCut[1].toFixed(2)}, c63on);
          diffuseColor.rgb *= mix(vec3(1.0), ${v3(C.oilC)}, c63L * c63Oil * ${C.oil.toFixed(2)});
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SH_RUB)} * 0.9, clamp(c63Scuff, 0.0, 1.0) * c63 * ${C.scuff.toFixed(2)});
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SH_B1.thread)}, clamp(c63Row, 0.0, 1.0) * c63 * ${C.row.toFixed(2)});
        }`;
};
const CLOTH63_LIGHT = (own) => {
  const C = CLOTH63;
  const mean = 2 / ((C.sheenPow + 1) * (C.sheenPow + 2));
  return `
        if (c63 > 0.5) {
          const vec3 cLw63 = vec3(0.3, 0.59, 0.11);
          vec3 cV63 = normalize(vViewPosition);
          // cloth: velvet-like redistribution (mean-neutral), warm on the bright side
          vec3 cNs63 = normalize(mix(normal, normalize(nPre), ${C.sheenSmooth.toFixed(2)}));
          float cS63 = pow(1.0 - clamp(dot(cNs63, cV63), 0.0, 1.0), ${C.sheenPow.toFixed(1)}) - ${mean.toFixed(4)};
          float cCl63 = clamp(cloth, 0.0, 1.0) * (1.0 - clamp(coatWet * 1.5, 0.0, 1.0)) * (1.0 - ${C.sheenOwn.toFixed(2)} * clamp(${own}, 0.0, 1.0));
          vec3 cSh63 = vec3(1.0 + cCl63 * ${C.sheen.toFixed(2)} * cS63) * mix(vec3(1.0), ${v3(C.sheenTint)}, cCl63 * clamp(cS63 * 4.0, 0.0, 1.0));
          reflectedLight.indirectDiffuse *= cSh63;
          reflectedLight.directDiffuse *= cSh63;
          // leather: a tight sky reflection (sun-tied direction) and a sun glint, strongest on the oil and edges
          if (c63L > 0.001) {
            vec3 cUp63 = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            float cIrr63 = dot(reflectedLight.indirectDiffuse, cLw63) / max(dot(diffuseColor.rgb, cLw63), 1e-3);
            vec3 cN63 = normalize(mix(normal, normalize(nPre), ${C.glossSmooth.toFixed(2)}));
            float cNv63 = clamp(dot(cN63, cV63), 0.0, 1.0);
            float cFr63 = mix(0.35, 1.0, pow(1.0 - cNv63, 3.0));
            float cG63 = c63L * (1.0 + ${C.glossOil.toFixed(2)} * c63Oil + ${C.glossEdge.toFixed(2)} * clamp(shEdge + shBurn39 + shBev22, 0.0, 1.0));
            vec3 cAway63 = vec3(0.0);
            #if NUM_DIR_LIGHTS > 0
              cAway63 = -(directLight.direction - cUp63 * dot(directLight.direction, cUp63));
              cAway63 = cAway63 / max(length(cAway63), 1e-3) * min(1.0, length(cAway63) * 4.0);
            #endif
            vec3 cSkyD63 = normalize(cUp63 * 0.8 + cAway63 * 0.6);
            float cSkyL63 = pow(clamp(dot(reflect(-cV63, cN63), cSkyD63), 0.0, 1.0), ${C.glossSkyPow.toFixed(1)});
            reflectedLight.indirectSpecular += cG63 * ${C.glossSky.toFixed(3)} * cSkyL63 * cFr63 * cIrr63 * ${v3(C.glossTint)};
            #if NUM_DIR_LIGHTS > 0
              vec3 cH63 = normalize(directLight.direction + cV63);
              float cNdl63 = clamp(dot(cN63, directLight.direction), 0.0, 1.0);
              reflectedLight.directSpecular += cG63 * ${C.glossSun.toFixed(3)} * pow(clamp(dot(cN63, cH63), 0.0, 1.0), ${C.glossSunPow.toFixed(1)}) * cNdl63 * cFr63
                * ${v3(C.glossTint)} * directLight.color;
            #endif
          }
        }`;
};
export const RIM83H = {
  smooth: 0.65,
  cloth: { pow: 2.6, sky: 0.32, sun: 0.6, tipMix: 0.3, wet: 0.5 },
  leather: { pow: 4.5, sky: 0.55, sun: 1.0 },
  side: 0.45, down: 0.1, skySat: 0.55,
  back: [-0.25, 0.85], wrap: 0.5, gate: [-0.45, 0.0],
  warmCol: [1.18, 0.9, 0.66], coolCol: [0.9, 0.98, 1.12],
  scarf: 0.7, pale: 0.6,
};
const RIM83H_LIGHT = (hoodCut) => {
  const R = RIM83H, C = R.cloth, L = R.leather;
  return `
        // (big pass 83, RIM83H) sky / sun back-light rim near the silhouette
        if (uRim83.x + uRim83.y > 0.001) {
          const vec3 qLw = vec3(0.3, 0.59, 0.11);
          vec3 qV = normalize(vViewPosition);
          vec3 qN = normalize(mix(normal, normalize(nPre), ${R.smooth.toFixed(2)}));
          float qSil = 1.0 - clamp(dot(qN, qV), 0.0, 1.0);
          float qWet = clamp(coatWet * 1.5, 0.0, 1.0);
          float qCloth = clamp(cloth + scarf * ${R.scarf.toFixed(2)}, 0.0, 1.0) * (1.0 - qWet * ${(1 - C.wet).toFixed(2)})${hoodCut};
          float qLth = clamp(leather + pale * ${R.pale.toFixed(2)}, 0.0, 1.0) * (1.0 - clamp(cloth, 0.0, 1.0));
          float qFc = pow(qSil, ${C.pow.toFixed(2)}) * qCloth;
          float qFl = pow(qSil, ${L.pow.toFixed(2)}) * qLth;
          vec3 qUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          float qUpN = dot(qN, qUp);
          float qSkyW = mix(${R.side.toFixed(2)}, 1.0, smoothstep(0.0, 0.8, qUpN)) * mix(${R.down.toFixed(2)}, 1.0, smoothstep(-0.7, 0.0, qUpN));
          #if NUM_HEMI_LIGHTS > 0
            vec3 qSkyC = hemisphereLights[0].skyColor;
          #else
            vec3 qSkyC = vec3(0.5);
          #endif
          vec3 qTint = mix(mix(vec3(1.0), qSkyC / max(dot(qSkyC, qLw), 1e-4), ${R.skySat.toFixed(2)}), ${v3(R.coolCol)}, clamp(uRim83.w, 0.0, 1.0));
          float qDl = dot(diffuseColor.rgb, qLw);
          vec3 qFib = mix(vec3(1.0), diffuseColor.rgb / max(qDl, 0.02), ${C.tipMix.toFixed(2)});
          #if defined( RE_IndirectDiffuse )
            float qAmb = dot(irradiance + iblIrradiance, qLw) * RECIPROCAL_PI;
          #else
            float qAmb = 0.0;
          #endif
          float qSky = qAmb * qSkyW * uRim83.x;
          reflectedLight.indirectDiffuse += qFc * ${C.sky.toFixed(3)} * qSky * qTint * qFib;
          reflectedLight.indirectSpecular += qFl * ${L.sky.toFixed(3)} * qSky * qTint;
          #if NUM_DIR_LIGHTS > 0
            vec3 qL = directLight.direction;
            float qBack = smoothstep(${R.back[0].toFixed(2)}, ${R.back[1].toFixed(2)}, dot(qL, -qV));
            float qWrap = clamp((dot(qN, qL) + ${R.wrap.toFixed(2)}) / ${(1 + R.wrap).toFixed(2)}, 0.0, 1.0)
              * smoothstep(${R.gate[0].toFixed(2)}, ${R.gate[1].toFixed(2)}, dot(normalize(nPre), qL));
            vec3 qSunC = directLight.color * RECIPROCAL_PI * qBack * qWrap * uRim83.y * mix(vec3(1.0), ${v3(R.warmCol)}, clamp(uRim83.z, 0.0, 1.0));
            reflectedLight.directDiffuse += qFc * ${C.sun.toFixed(3)} * qSunC * qFib;
            reflectedLight.directSpecular += qFl * ${L.sun.toFixed(3)} * qSunC;
          #endif
        }`;
};
export const HOOD90 = {
  depth: 0.022,
  vDepth: 0.009,
  fanY: 0.38,
  fanX: 0.012,
  step: 0.3,
  wander: 0.3,
  y: [-0.06, 0.0, 0.13, 0.22, 0.25, 0.3],
  crownKeep: 0.45,
  backZ: [-0.03, 0.06],
  fade: [0.025, 0.045],
  slopeMax: 1.2,
  cavI: 0.6,
  cavD: 0.45,
  ridge: 0.2,
  form: 0.42,
  formUp: [-0.45, 0.85],
  skyDesat: 0.5,
  contact: 0.4,
  contactY: [-0.07, 0.035],
  tip: [0.013, -0.009, -0.003],
  tipY: [0.17, 0.29],
};
export const HOOD90_U = { value: 1 };
if (typeof window !== 'undefined') {
  try { if (new URLSearchParams(window.location.search).get('hood90') === '0') HOOD90_U.value = 0; } catch (e) {   }
  window.__hood90 = (v) => { if (v !== undefined) HOOD90_U.value = v === 2 ? 2 : v ? 1 : 0; return HOOD90_U.value; };
}
export const WEAVE112 = {
  warpW: 0.013,
  warpL: 0.09,
  weftW: 0.011,
  weftL: 0.075,
  fine: [0.011, 0.02],
  coarseW: 0.032,
  coarse: [0.024, 0.04],
  near: [0.0028, 0.0055],
  nearKeep: 0.35,
  amp: 0.55,
  cross: 0,
  weft: 0.3,
  lenVar: [0.45, 1.9],
  wander: [0.014, 0.022, 0.03],
  slub: [0.74, 0.93],
  slubW: 0.017,
  slubL: 0.046,
  slubAmp: 0.32,
  coarseAmp: 0.55,
  hoodAmp: 0.85,
  sleeveAmp: 0.8,
  relief: 0.0007,
  nap: 0.6,
  roughLo: 0.88,
  roughHi: 1.0,
  seamDark: 0.3,
  seamRidge: 0.16,
  seamW: 1.2,
  stitchP: 0.024,
  stitchMix: 0.5,
  hemDark: 0.22,
};
export const WEAVE112_U = { value: 1 };
if (typeof window !== 'undefined') {
  try { if (new URLSearchParams(window.location.search).get('weave112') === '0') WEAVE112_U.value = 0; } catch (e) {   }
  window.__weave112 = (v) => { if (v !== undefined) WEAVE112_U.value = v ? 1 : 0; return WEAVE112_U.value; };
}
const WEAVE112_GLSL = () => {
  const W = WEAVE112;
  return `
  // (TIP121) one yarn's unevenness along its length: 1D value noise at t for yarn c
  float w112Yarn(float t, float c) { float i = floor(t), f = fract(t); f = f * f * (3.0 - 2.0 * f); return mix(hh(vec2(i, c)), hh(vec2(i + 1.0, c)), f) - 0.5; }
  // (TIP121) streaks along s.y of yarns w wide: each yarn has its own streak length (len x lenVar) and phase, so the
  // streak ends of neighbouring yarns never line up across the cloth (2D value noise put them all on one lattice row)
  float w112Streak(vec2 s, float w, float len, float seed) {
    float x = s.x / w, c = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    vec2 r0 = vec2(hh(vec2(c, seed)), hh(vec2(c, seed + 3.0))), r1 = vec2(hh(vec2(c + 1.0, seed)), hh(vec2(c + 1.0, seed + 3.0)));
    return mix(w112Yarn(s.y / (len * mix(${W.lenVar[0].toFixed(2)}, ${W.lenVar[1].toFixed(2)}, r0.x)) + r0.y * 31.0, c + seed),
      w112Yarn(s.y / (len * mix(${W.lenVar[0].toFixed(2)}, ${W.lenVar[1].toFixed(2)}, r1.x)) + r1.y * 31.0, c + 1.0 + seed), f);
  }
  float w112Weave(vec2 s, float px, float seed) {
    // (in close, where the twill wales resolve, the read-scale streaks hand over to them: no tartan up close)
    float ff = (1.0 - smoothstep(${W.fine[0].toFixed(4)}, ${W.fine[1].toFixed(4)}, px)) * mix(${W.nearKeep.toFixed(2)}, 1.0, smoothstep(${W.near[0].toFixed(4)}, ${W.near[1].toFixed(4)}, px));
    float fc = 1.0 - smoothstep(${W.coarse[0].toFixed(4)}, ${W.coarse[1].toFixed(4)}, px);
    // (TIP121) the yarns wander (domain warp): no ruler-straight warp or weft line
    vec2 q = s + (vec2(vnoise(s / vec2(0.047, 0.113) + seed + 5.0), vnoise(s / vec2(0.127, 0.043) + seed + 9.0)) - 0.5) * vec2(${W.wander[0].toFixed(4)}, ${W.wander[1].toFixed(4)});
    float wa = w112Streak(q, ${W.warpW.toFixed(4)}, ${W.warpL.toFixed(4)}, seed);
    float we = w112Streak(q.yx, ${W.weftW.toFixed(4)}, ${W.weftL.toFixed(4)}, seed + 37.0);
    float wc = w112Streak(q + (vnoise(s / vec2(0.09, 0.21) + seed + 13.0) - 0.5) * vec2(${W.wander[2].toFixed(4)}, 0.0), ${W.coarseW.toFixed(4)}, ${(W.warpL * 1.8).toFixed(4)}, seed + 71.0);
    // slubs: sparse thick spots of yarn, a little longer down the warp
    float sl = smoothstep(${W.slub[0].toFixed(2)}, ${W.slub[1].toFixed(2)}, vnoise(q / vec2(${W.slubW.toFixed(4)}, ${W.slubL.toFixed(4)}) + seed + 91.0));
    float v = (wa * 0.9 + we * ${W.weft.toFixed(2)} + wa * we * ${W.cross.toFixed(2)} + sl * ${W.slubAmp.toFixed(2)}) * ff + wc * ${W.coarseAmp.toFixed(2)} * fc;
    return clamp(v, -0.6, 0.6);
  }`;
};
const HOOD90_FN = () => {
  const F = HOOD90;
  return `
  vec2 hood90F(vec3 p) {
    float ang = atan(p.x - ${F.fanX.toFixed(3)}, ${F.fanY.toFixed(3)} - p.y);
    float k = ang / ${F.step.toFixed(3)} + 0.3 + ${F.wander.toFixed(2)} * sin(p.y * 11.0 + p.x * 7.0) + 0.12 * sin(p.y * 23.0 - p.x * 13.0);
    float c = cos(6.2832 * k);
    float prof = 1.0 - 0.7071 * pow(max(1.0 - c, 0.0), 1.5) - 0.15;
    float amp = 0.62 + 0.38 * sin(k * 2.3 + 1.7);
    float hgt = smoothstep(${F.y[0].toFixed(3)}, ${F.y[1].toFixed(3)}, p.y) * mix(1.0, ${F.crownKeep.toFixed(2)}, smoothstep(${F.y[2].toFixed(3)}, ${F.y[3].toFixed(3)}, p.y))
      * (1.0 - smoothstep(${F.y[4].toFixed(3)}, ${F.y[5].toFixed(3)}, p.y));
    float back = 1.0 - smoothstep(${F.backZ[0].toFixed(3)}, ${F.backZ[1].toFixed(3)}, p.z);
    return vec2(prof, amp * hgt * back);
  }
  float hood90H(vec3 p) { vec2 f = hood90F(p); return f.x * f.y; }`;
};
export const COAT92 = {
  roll: {
    lift: 2.2,
    under: 0.5, top: 0.5,
    edgeE: 0.42,
    edgeW: 0.075,
    edgeShade: 0.55, edgeRim: 0.35,
    spiralN: 4.5,
    spiralDark: 0.5, core: 0.6,
    strapX: 0.1,
    strapW: 0.03,
    pinch: 0.12,
    pinchW: 0.045,
    crease: 0.5,
    fuzz: 0.3,
    skyDesat: 0.4,
    strapRough: 0.55,
  },
  coat: {
    turn: 0.32,
    down: 0.25,
    cav: 0.55, cavD: 0.3, ridge: 0.14,
    belt: 0.38, beltW: 0.045,
    shoulder: 0.3, shoulderY: 1.165, shoulderW: 0.035,
    roll: 0.35, rollY: 1.19, rollW: 0.035, rollX: [0.17, 0.25],
    seam: 0.35,
    hemDirt: 0.3, hemH: 0.32, hemTint: [0.93, 0.87, 0.78],
    lowBack: 0.1,
    skyDesat: 0.35,
  },
};
export const COAT92_U = { value: 1 };
if (typeof window !== 'undefined') {
  try { if (new URLSearchParams(window.location.search).get('coat92') === '0') COAT92_U.value = 0; } catch (e) {   }
  window.__coat92 = (v) => { if (v !== undefined) COAT92_U.value = v ? 1 : 0; return COAT92_U.value; };
}
export const COAT141 = {
  on: true,
  far: [0.0032, 0.0058],
  leather: 1.0,
  paulLum: 0.05,
  strapLum: 0.036,
  paulRef: 0.13,
  strapRef: 0.075,
  lumKeep: 0.4,
  paulHue: [1.0, 0.5, 0.24],
  strapHue: [1.0, 0.47, 0.22],
  hueMatch: 0.8,
  lameDark: 0.5,
  lameLip: 0.38,
  patch: 0.24,
  topRub: 0.3,
  rub: [0.15, 0.085, 0.045],
  sheenSky: 0.07,
  sheenSun: 0.05,
  sheenPow: [5.0, 12.0],
  sheenWetPow: [14.0, 40.0],
  sheenTint: [1.0, 0.93, 0.82],
  sheenSmooth: 0.7,
  dome: [0.26, 1.34, 0.03],
  domeMix: 0.65,
  wetDark: 0.3,
  wetSheen: 1.6,
  amb: 1.0,
  specKeep: 0.3,
  hoodKeep: 0.6,
  hoodNrm: 0.3,
  hoodValue: 0.88,
  hoodForm: 0.3,
  hoodCav: 0.75,
  hemMud: 0.6,
  hemH: [0.09, 0.2],
  mudDry: [0.24, 0.2, 0.15],
  mudWet: [0.03, 0.022, 0.014],
  rollWet: [0.42, 0.3],
};
const c141A = new THREE.Vector4(), c141B = new THREE.Vector4(), c141C = new THREE.Vector4(), c141D = new THREE.Vector4(), c141E = new THREE.Vector4();
const c141n = (v, d) => (Number.isFinite(+v) ? +v : d);
const C141_U = {
  uC141a: { get value() { return c141A.set(COAT141.on ? 1 : 0, c141n(COAT141.leather, 1), c141n(COAT141.paulLum, 0.06), c141n(COAT141.strapLum, 0.036)); }, set value(v) {   } },
  uC141b: { get value() { return c141B.set(c141n(COAT141.lameDark, 0), c141n(COAT141.lameLip, 0), c141n(COAT141.patch, 0), c141n(COAT141.topRub, 0)); }, set value(v) {   } },
  uC141c: { get value() { return c141C.set(c141n(COAT141.sheenSky, 0), c141n(COAT141.sheenSun, 0), c141n(COAT141.wetDark, 0), c141n(COAT141.wetSheen, 0)); }, set value(v) {   } },
  uC141d: { get value() { return c141D.set(c141n(COAT141.hoodKeep, 1), c141n(COAT141.hoodNrm, 1), c141n(COAT141.hoodValue, 1), c141n(COAT141.hoodForm, 0)); }, set value(v) {   } },
  uC141e: { get value() { return c141E.set(c141n(COAT141.hoodCav, 1), c141n(COAT141.hemMud, 0), c141n(COAT141.amb, 1), c141n(COAT141.specKeep, 1)); }, set value(v) {   } },
};
if (typeof window !== 'undefined') {
  try { if (new URLSearchParams(window.location.search).get('coat141') === '0') COAT141.on = false; } catch (e) {   }
  window.__coat141 = Object.assign((v) => { if (v !== undefined) COAT141.on = !!v; return COAT141.on ? 1 : 0; }, { table: COAT141 });
}
const COAT141_MAP = (f) => {
  const C = COAT141;
  return `
        {
          // (big pass 141, COAT141) leather: value / hue, the pauldron's lames, patches and rubbed top
          const vec3 c141W = vec3(0.3, 0.59, 0.11);
          c141L = clamp(leather, 0.0, 1.0) * (1.0 - clamp(cloth, 0.0, 1.0)) * (1.0 - clamp(pale, 0.0, 1.0)) * c141On;
          float c141l0 = max(dot(diffuseColor.rgb, c141W), 1e-4);
          float c141sh = clamp(sh, 0.0, 1.0);
          float c141tl = mix(uC141a.w * pow(c141l0 / ${C.strapRef.toFixed(3)}, ${C.lumKeep.toFixed(2)}), uC141a.z * pow(c141l0 / ${C.paulRef.toFixed(3)}, ${C.lumKeep.toFixed(2)}), c141sh);
          vec3 c141hue = mix(${v3(C.strapHue)} / ${lumOf(C.strapHue).toFixed(4)}, ${v3(C.paulHue)} / ${lumOf(C.paulHue).toFixed(4)}, c141sh);
          vec3 c141c = mix(diffuseColor.rgb / c141l0, c141hue, ${C.hueMatch.toFixed(2)}) * min(c141tl, 0.3);
          float c141scuff = smoothstep(0.55, 0.8, c141Patch) * c141sh;
          c141c *= max(0.4, 1.0 + (c141Patch - 0.5) * 2.0 * uC141b.z * c141sh);
          c141c = mix(c141c, vec3(dot(c141c, c141W)) * vec3(1.12, 1.0, 0.86), c141scuff * 0.35);
          c141c *= 1.0 - clamp(uC141b.x * c141Lame, 0.0, 0.9);
          c141c = mix(c141c, ${v3(C.rub)} * (0.8 + 0.4 * c141Patch), clamp(uC141b.y * c141Lip + uC141b.w * c141Top, 0.0, 0.9));
          diffuseColor.rgb = mix(diffuseColor.rgb, c141c, clamp(c141L * uC141a.y, 0.0, 1.0));
          c141Sc = c141scuff;
        }
        ${f.hood ? `
        {
          // (big pass 141, COAT141) the hood wool at read distance: the stacked fold / seam / grime albedo layers
          // compressed toward the dyed base (ratio of the two luminances, to the power hoodKeep), the fine normal
          // detail (gathers, drape, weave) faded to its mean; a step darker at all distances
          float c141r = clamp(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / c141H0, 0.05, 8.0);
          float c141hc = clamp(hc, 0.0, 1.0);
          diffuseColor.rgb *= pow(c141r, -c141hc * c141F * (1.0 - clamp(uC141d.x, 0.0, 1.0)));
          diffuseColor.rgb *= 1.0 - c141hc * c141On * (1.0 - uC141d.z);
          float c141hn = 1.0 - c141hc * c141F * (1.0 - clamp(uC141d.y, 0.0, 1.0));
          hoodGrad *= c141hn;
          hDr *= c141hn;
          wvDH *= c141hn;
        }` : ''}
        ${f.coat ? `
        {
          // (big pass 141, COAT141) the hem: a ragged band of dried mud and dust (paler than the wool), ~4 cm
          // splashes above it; soaked dark in rain. Model space (round the hem / metres above it): >= 10 px high at 8 m
          float c141q = cphi * 0.19;
          float c141mt = ${C.hemH[0].toFixed(3)} + ${(C.hemH[1] - C.hemH[0]).toFixed(3)} * vnoise(vec2(c141q / 0.11, 1451.0))
            + 0.03 * (vnoise(vec2(c141q / 0.028, 1457.0)) - 0.5);
          float c141bd = (1.0 - smoothstep(c141mt * 0.4, c141mt, vHem)) * smoothstep(-0.03, 0.0, vHem);
          float c141sp = smoothstep(0.6, 0.78, vnoise(vec2(c141q / 0.045, vHem / 0.045) + 1463.0)) * (1.0 - smoothstep(c141mt, c141mt * 2.4, vHem)) * smoothstep(-0.03, 0.0, vHem);
          float c141mn = vnoise(vec2(c141q / 0.06, vHem / 0.045) + 1471.0);
          float c141m = clamp(max(c141bd * (0.5 + 0.6 * c141mn), c141sp * 0.75), 0.0, 1.0) * coat * c141On * uC141e.y;
          float c141wet = clamp(uHkWet * 1.4, 0.0, 1.0);
          vec3 c141mc = mix(${v3(C.mudDry)}, ${v3(C.mudWet)}, c141wet) * (0.82 + 0.36 * vnoise(vec2(c141q / 0.02, vHem / 0.02) + 1481.0) * (1.0 - smoothstep(0.008, 0.014, cpx)) + 0.18 * smoothstep(0.008, 0.014, cpx));
          diffuseColor.rgb = mix(diffuseColor.rgb, c141mc, clamp(c141m, 0.0, 0.9));
          coatWet = max(coatWet, c141m * c141wet * 0.5);
        }` : ''}`;
};
const COAT141_LIGHT = (f) => {
  const C = COAT141;
  return `
        vec3 c141N = normalize(mix(normal, normalize(nPre), ${C.sheenSmooth.toFixed(2)}));
        ${f.shoulder ? `
        {
          // the pauldron's highlight normal leans to a smooth dome about the shoulder (model space, posed by the
          // part's normalMatrix): the mesh's flat facets held the highlight as one pale patch a facet
          vec3 c141dn = normalMatrix * normalize(vSp - vec3(sign(vSp.x) * ${C.dome[0].toFixed(3)}, ${C.dome[1].toFixed(3)}, ${C.dome[2].toFixed(3)}));
          c141N = normalize(mix(c141N, c141dn / max(length(c141dn), 1e-4), ${C.domeMix.toFixed(2)} * clamp(sh, 0.0, 1.0) * c141On));
        }` : ''}
        float c141Var = 0.5 * (dot(dFdx(c141N), dFdx(c141N)) + dot(dFdy(c141N), dFdy(c141N)));
        if (c141On > 0.5) {
          const vec3 c141Lw = vec3(0.3, 0.59, 0.11);
          vec3 c141V = normalize(vViewPosition);
          vec3 c141Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          if (c141L > 0.001) {
            // leather: rain-dark, then a broad highlight of the sky (toward the open sky, away from the sun) and of
            // the sun on the smoothed normal; soaked: tighter and brighter. Lobes widened by the normal's change a
            // pixel and scaled to keep their energy (as b138Lobe): no sparkle off the grain at 7 mm a pixel
            float c141wet = cdb(${RAIN_OFF}.0) ? 0.0 : clamp(uHkWet, 0.0, 1.0) * mix(0.55, 1.0, smoothstep(-0.3, 0.6, dot(c141N, c141Up)));
            float c141dk = 1.0 - c141L * uC141c.z * c141wet;
            reflectedLight.indirectDiffuse *= c141dk * mix(1.0, uC141e.z, c141L);
            reflectedLight.directDiffuse *= c141dk;
            // the earlier tight sun glints sit on the bumped normal and on an edge mask that covers the whole piece
            // (see COAT141): single white pixels on the lames at 7 mm a pixel. Cut at read distance; the lobes below replace them
            reflectedLight.directSpecular *= 1.0 - c141L * c141F * (1.0 - clamp(uC141e.w, 0.0, 1.0));
            float c141irr = dot(reflectedLight.indirectDiffuse, c141Lw) / max(dot(diffuseColor.rgb, c141Lw) * c141dk, 1e-3);
            float c141g = c141L * (1.0 + uC141c.w * c141wet) * (1.0 - 0.55 * c141Sc * (1.0 - c141wet));
            float c141nv = clamp(dot(c141N, c141V), 0.0, 1.0);
            float c141fr = mix(0.45, 1.0, pow(1.0 - c141nv, 3.0));
            vec3 c141away = vec3(0.0);
            #if NUM_DIR_LIGHTS > 0
              c141away = -(directLight.direction - c141Up * dot(directLight.direction, c141Up));
              c141away = c141away / max(length(c141away), 1e-3) * min(1.0, length(c141away) * 4.0);
            #endif
            vec3 c141sd = normalize(c141Up * 0.85 + c141away * 0.45);
            float c141n1 = mix(${C.sheenPow[0].toFixed(1)}, ${C.sheenWetPow[0].toFixed(1)}, c141wet);
            float c141e1 = c141n1 / (1.0 + c141n1 * c141Var * 4.0);
            float c141sk = pow(max(dot(reflect(-c141V, c141N), c141sd) * 0.5 + 0.5, 1e-4), c141e1 * 2.0) * (c141e1 + 2.0) / (c141n1 + 2.0);
            reflectedLight.indirectSpecular += c141g * uC141c.x * c141sk * c141fr * c141irr * ${v3(C.sheenTint)};
            #if NUM_DIR_LIGHTS > 0
              vec3 c141H = normalize(directLight.direction + c141V);
              float c141n2 = mix(${C.sheenPow[1].toFixed(1)}, ${C.sheenWetPow[1].toFixed(1)}, c141wet);
              float c141e2 = c141n2 / (1.0 + c141n2 * c141Var);
              float c141sn = pow(max(dot(c141N, c141H), 1e-4), c141e2) * (c141e2 + 2.0) / ${(C.sheenPow[1] + 2).toFixed(1)};
              reflectedLight.directSpecular += c141g * uC141c.y * c141sn * clamp(dot(c141N, directLight.direction), 0.0, 1.0) * c141fr
                * ${v3(C.sheenTint)} * directLight.color;
            #endif
          }
          ${f.hood ? `
          {
            // the hood: sky light from the crown down (lighter top, darker sides and nape), at read distance
            float c141hk = clamp(hc, 0.0, 1.0) * c141F * uC141d.w;
            float c141up = dot(normalize(mix(normal, normalize(nPre), 0.6)), c141Up);
            reflectedLight.indirectDiffuse *= 1.0 + c141hk * (smoothstep(-0.5, 0.9, c141up) * 1.5 - 1.0);
          }` : ''}
        }`;
};
const H145_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const H145_BAKE = !(H145_Q && H145_Q.get('hunter145') === '0');
export const HUNTER145 = {
  on: H145_BAKE,
  far: [0.0032, 0.0058],
  level: 1.5,
  bounce: 1.2,
  env: 0.9,
  sky: 0.35,
  cap: 1.8,
  debug: 0,
  knee: [0.6, 1.9],
  add: 0.6,
  foldSoft: 0.6,
  base: 2.6,
  gnd: [0.34, 0.29, 0.16],
  envCol: [0.2, 0.2, 0.13],
  envWrap: 0.6,
  envPow: 1.3,
  hue: 0.45,
  sunRef: [3.9, 0.69],
  skyShare: 0.3,
  skyRef: 0.45,
  front: 0.6,
  rainCut: 0.35,
  duskCut: 0.5,
  duskEl: [0.32, 0.6],
  cloth: 1.0,
  hood: 0.6,
  leather: 0.55,
  other: 0.9,
  roll: 0.5,
  albRef: 0.08,
  rim: 0.3,
  rimLeather: 0.5,
  rimPow: 4.0,
  rimBack: [0.0, 0.7],
  rimTint: [1.14, 0.94, 0.72],
  sheen: 0.8,
  sheenPow: 7.0,
  sheenTint: [1.0, 0.94, 0.84],
  seam: 0.42,
  lip: 0.4,
  seamPx: 1.3,
  weft: 0.06,
  weftPer: 0.04,
  leatherDark: 0.0,
};
const h145A = new THREE.Vector4(), h145B = new THREE.Vector4(), h145C = new THREE.Vector4(), h145D = new THREE.Vector4(), h145E = new THREE.Vector4(), h145G = new THREE.Vector4();
const h145n = (v, d) => (Number.isFinite(+v) ? +v : d);
const H145_U = {
  uH145a: { get value() { return h145A.set(HUNTER145.on ? 1 : 0, h145n(HUNTER145.bounce, 0), h145n(HUNTER145.env, 0), h145n(HUNTER145.sky, 0)); }, set value(v) {   } },
  uH145b: { get value() { return h145B.set(h145n(HUNTER145.cap, 0), h145n(HUNTER145.rainCut, 0), h145n(HUNTER145.duskCut, 0), h145n(HUNTER145.leatherDark, 0)); }, set value(v) {   } },
  uH145c: { get value() { return h145C.set(h145n(HUNTER145.cloth, 0), h145n(HUNTER145.hood, 0), h145n(HUNTER145.leather, 0), h145n(HUNTER145.other, 0)); }, set value(v) {   } },
  uH145d: { get value() { return h145D.set(h145n(HUNTER145.rim, 0), h145n(HUNTER145.rimLeather, 0), h145n(HUNTER145.sheen, 0), h145n(HUNTER145.weft, 0)); }, set value(v) {   } },
  uH145e: { get value() { return h145E.set(h145n(HUNTER145.seam, 0), h145n(HUNTER145.lip, 0), h145n(HUNTER145.add, 0), h145n(HUNTER145.foldSoft, 0)); }, set value(v) {   } },
  uH145f: { get value() { const k = HUNTER145.knee || []; return h145G.set(h145n(k[0], 1), h145n(k[1], 4), h145n(HUNTER145.level, 0), HUNTER145.debug ? 1 : 0); }, set value(v) {   } },
};
const C156_BAKE = H145_BAKE && !(H145_Q && H145_Q.get('coat156') === '0');
export const COAT156 = {
  on: C156_BAKE,
  sat: 1.9,
  hue: 0.25,
  cap: 0.02,
  slope: 0.3,
  full: [0.09, 0.22],
  dusk: 0.6,
  duskCap: 0.55,
};
const c156A = new THREE.Vector4(), c156B = new THREE.Vector4();
H145_U.uC156a = { get value() { return c156A.set(COAT156.on ? 1 : 0, h145n(COAT156.sat, 1), h145n(COAT156.hue, 1), h145n(COAT156.cap, 1)); }, set value(v) {   } };
H145_U.uC156b = { get value() { const k = COAT156.full || []; return c156B.set(h145n(k[0], 0), h145n(k[1], 0), h145n(COAT156.dusk, 0), h145n(COAT156.duskCap, 1)); }, set value(v) {   } };
const D160_BAKE = C156_BAKE && !(H145_Q && H145_Q.get('dusk160') === '0');
export const DUSK160 = {
  on: D160_BAKE,
  hold: 0.9,
  holdOther: 0.35,
  sat: 1.4,
  gain: 1.6,
  top: [0.06, 0.16],
  back: [-0.6, 0.3],
};
const d160A = new THREE.Vector4(), d160B = new THREE.Vector4();
H145_U.uD160a = { get value() { return d160A.set(DUSK160.on ? 1 : 0, h145n(DUSK160.hold, 0), h145n(DUSK160.holdOther, 0), h145n(DUSK160.sat, 1)); }, set value(v) {   } };
H145_U.uD160b = { get value() { const k = DUSK160.top || []; return d160B.set(h145n(DUSK160.gain, 1), h145n(k[0], 0), h145n(k[1], 0), 0); }, set value(v) {   } };
const H145_DECL = H145_BAKE ? 'uniform vec4 uH145a; uniform vec4 uH145b; uniform vec4 uH145c; uniform vec4 uH145d; uniform vec4 uH145e; uniform vec4 uH145f;' + (C156_BAKE ? ' uniform vec4 uC156a; uniform vec4 uC156b;' : '') + (D160_BAKE ? ' uniform vec4 uD160a; uniform vec4 uD160b;' : '') : '';
if (typeof window !== 'undefined') {
  window.__dusk160 = Object.assign((v) => { if (v !== undefined) DUSK160.on = !!v && D160_BAKE; return DUSK160.on ? 1 : 0; }, { table: DUSK160, compiled: D160_BAKE });
  window.__hunter145 = Object.assign((v) => { if (v !== undefined) HUNTER145.on = !!v && H145_BAKE; return HUNTER145.on ? 1 : 0; }, { table: HUNTER145, compiled: H145_BAKE });
  window.__coat156 = Object.assign((v) => { if (v !== undefined) COAT156.on = !!v && C156_BAKE; return COAT156.on ? 1 : 0; }, { table: COAT156, compiled: C156_BAKE });
}
const HUNTER145_MAP = (f) => {
  const C = HUNTER145;
  if (!H145_BAKE) return '';
  return `
        float h145F = uH145a.x * smoothstep(${C.far[0].toFixed(4)}, ${C.far[1].toFixed(4)}, min(wvPx.x, wvPx.y));
        diffuseColor.rgb *= 1.0 - clamp(uH145b.w, 0.0, 0.9) * h145F * clamp(leather, 0.0, 1.0) * (1.0 - clamp(cloth, 0.0, 1.0));
        ${f.coat ? `
        {
          // (big pass 145, HUNTER145) the coat back: broad weft bands of uneven yarn (soft sine across the warp,
          // wandering, each band its own strength; faded by the phase's own change a pixel), then the seams
          float h145k = clamp(coat, 0.0, 1.0) * uH145a.x;
          vec2 h145cs = vec2(cphi * 0.19, vCp.y);
          float h145wp = h145cs.y / ${C.weftPer.toFixed(4)} + (vnoise(vec2(h145cs.x / 0.11, h145cs.y / 0.3) + 1501.0) - 0.5) * 1.3;
          float h145wf = 1.0 - smoothstep(0.24, 0.4, length(vec2(dFdx(h145wp), dFdy(h145wp))));
          float h145wv = sin(h145wp * 6.2832) * h145wf * (0.35 + 1.3 * vnoise(vec2(h145cs.x / 0.07, h145cs.y / 0.04) + 1511.0));
          diffuseColor.rgb *= 1.0 + h145k * clamp(uH145d.w, 0.0, 0.5) * h145wv;
          // seams at read distance: a dark line (never under ~${C.seamPx.toFixed(1)} px) and a lighter pressed lip either side
          float h145w = max(0.004, cpx * ${C.seamPx.toFixed(2)});
          float h145bk = smoothstep(-0.02, -0.08, vCp.z);
          float h145a = abs(vCp.x) / h145w;
          float h145b = abs((abs(cphi) - ${COAT_PANEL_PHI.toFixed(2)}) * 0.19) / h145w;
          float h145c = abs((abs(cphi) - ${COAT_SIDE_PHI.toFixed(2)}) * 0.19) / h145w;
          float h145sl = exp(-h145a * h145a) * h145bk + exp(-h145b * h145b) + exp(-h145c * h145c);
          float h145sr = exp(-(h145a - 1.8) * (h145a - 1.8)) * h145bk + exp(-(h145b - 1.8) * (h145b - 1.8)) + exp(-(h145c - 1.8) * (h145c - 1.8));
          float h145sk = h145k * h145F * smoothstep(-0.02, 0.02, vHem) * (1.0 - smoothstep(1.3, 1.4, vCp.y));
          diffuseColor.rgb *= (1.0 - clamp(uH145e.x, 0.0, 0.9) * h145sk * clamp(h145sl, 0.0, 1.0)) * (1.0 + clamp(uH145e.y, 0.0, 2.0) * h145sk * clamp(h145sr, 0.0, 1.0));
        }` : ''}`;
};
const HUNTER145_LIGHT = (f) => {
  const C = HUNTER145;
  if (!H145_BAKE) return '';
  return `
        #if NUM_DIR_LIGHTS > 0 && defined( RE_IndirectDiffuse )
        if (uH145a.x > 0.5) {
          const vec3 h145Lw = vec3(0.3, 0.59, 0.11);
          vec3 h145V = normalize(vViewPosition);
          vec3 h145Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          vec3 h145Sd = directionalLights[ NUM_DIR_LIGHTS - 1 ].direction;
          vec3 h145Sc = directionalLights[ NUM_DIR_LIGHTS - 1 ].color;
          float h145El = clamp(dot(h145Sd, h145Up), 0.0, 1.0);
          vec3 h145Aw = -(h145Sd - h145Up * dot(h145Sd, h145Up));
          h145Aw = h145Aw / max(length(h145Aw), 1e-3) * min(1.0, length(h145Aw) * 4.0);
          vec3 h145N = ${f.roll ? 'normalize(mix(normal, r92nPre, 0.5))' : 'c141N'};
          float h145UpN = dot(h145N, h145Up);
          // faces the sun does not reach (in a shadow, or turned from it): 0 in full sun
          float h145Sh = 1.0 - ${f.roll ? `clamp(dot(directLight.color, h145Lw) / max(dot(h145Sc, h145Lw), 1e-4), 0.0, 1.0) * smoothstep(${SUN_FACE_GATE[0].toFixed(2)}, ${SUN_FACE_GATE[1].toFixed(2)}, dot(r92nPre, h145Sd))` : 'clamp(dbgVis, 0.0, 1.0) * sunFace'};
          // weather: soaked (rain), and the low sun of dusk (its height)
          float h145Wx = (1.0 - clamp(uH145b.y, 0.0, 1.0) * clamp(${f.roll ? 'uR141Wet' : 'uHkWet'}, 0.0, 1.0)) * (1.0 - clamp(uH145b.z, 0.0, 1.0) * (1.0 - smoothstep(${C.duskEl[0].toFixed(2)}, ${C.duskEl[1].toFixed(2)}, h145El)));
          #if NUM_HEMI_LIGHTS > 0
            vec3 h145Sk = hemisphereLights[0].skyColor;
          #else
            vec3 h145Sk = vec3(0.0);
          #endif
          // the fill by direction: sunlit ground below (1 down, 0.5 on a wall, 0 up), sunlit scene behind the
          // viewer (wrapped about the direction away from the sun), sky above; each in its own hue
          vec3 h145Ir = uH145a.y * ${v3(C.gnd.map((x) => x / lumOf(C.gnd)))} * clamp(0.5 - 0.5 * h145UpN, 0.0, 1.0)
            + uH145a.z * ${v3(C.envCol.map((x) => x / lumOf(C.envCol)))} * pow(clamp((dot(h145N, h145Aw) + ${C.envWrap.toFixed(2)}) / ${(1 + C.envWrap).toFixed(2)}, 0.0, 1.0), ${C.envPow.toFixed(2)})
            + uH145a.w * h145Sk / max(dot(h145Sk, h145Lw), 1e-3) * smoothstep(-0.1, 0.9, h145UpN);
          float h145Il = dot(h145Ir, h145Lw);
          vec3 h145Tn = mix(vec3(1.0), h145Ir / max(h145Il, 1e-4), ${C.hue.toFixed(2)});
          // its strength follows the sun (luminance x height against the clear afternoon's) and, for a share
          // (skyShare), the sky's luminance: weaker by itself in rain and at dusk, not gone under an overcast sky;
          // less when the sun is behind the viewer (the figure's own form shadow is kept)
          float h145Ss = clamp(dot(h145Sc, h145Lw) / ${C.sunRef[0].toFixed(2)}, 0.0, 1.2);
          float h145Sn = clamp(${(1 - C.skyShare).toFixed(2)} * h145Ss * (0.4 + 0.6 * h145El / ${C.sunRef[1].toFixed(2)}) + ${C.skyShare.toFixed(2)} * dot(h145Sk, h145Lw) / ${C.skyRef.toFixed(2)}, 0.0, 1.2)
            * mix(${C.front.toFixed(2)}, 1.0, smoothstep(-0.6, 0.2, dot(h145Sd, -h145V)));
          h145Sh = mix(1.0, h145Sh, clamp(h145Ss, 0.0, 1.0)); // under a weak sun (overcast) every face is in shade
          float h145Cl = clamp(${f.roll ? 'r92wool' : 'cloth'}, 0.0, 1.0);
          float h145Lt = clamp(${f.roll ? 'r92strap' : 'leather'}, 0.0, 1.0) * (1.0 - h145Cl);
          float h145Mt = mix(mix(uH145c.w, uH145c.z, h145Lt), ${f.hood ? 'mix(uH145c.x, uH145c.y, clamp(hc, 0.0, 1.0))' : 'uH145c.x'}, h145Cl)${f.roll ? ` * ${C.roll.toFixed(2)}` : ''};
          // only what is still dark takes it: the light this texel already has (all lights and the earlier lifts, as
          // an irradiance) against knee; lit by a shaft, the fire or the forest's own bounce it is left alone. Pale
          // albedo (dried mud, bleached wool, the blanket) counts as lighter (x its albedo over albRef; darker: x sqrt)
          float h145Al = max(dot(diffuseColor.rgb, h145Lw), 1e-3);
          float h145Ar = clamp(h145Al / ${C.albRef.toFixed(3)}, 0.25, 6.0);
          float h145En = PI * dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, h145Lw) / h145Al * max(sqrt(h145Ar), h145Ar);
          float h145Kn = 1.0 - smoothstep(uH145f.x, max(uH145f.y, uH145f.x + 1e-3), h145En);
          // the fill as an irradiance (not a share of the ambient: under the canopy the hemisphere is already raised)
          float h145K = clamp(h145Il * h145Sn * h145Sh * h145Wx * h145Mt * h145Kn, 0.0, max(uH145b.x, 0.0)) * max(uH145f.z, 0.0);
          // a share of it follows the shade the earlier passes put on the ambient (folds, cavities, contact: the
          // ambient now against the bare ambient x base), the rest (add) falls on the bare albedo: it reaches into
          // the fold valleys and under the overlaps, as light from below and behind does, and lifts the valleys'
          // painted shade a little
          float h145Ad = ${f.roll ? '0.0' : 'clamp(uH145e.z, 0.0, 1.0)'};
          float h145Vl = ${f.coat ? 'clamp(-coatFold22, 0.0, 0.8)' : f.hood ? 'clamp(-hDrF, 0.0, 0.8) * clamp(hc, 0.0, 1.0)' : '0.0'};
          float h145St = clamp(PI * dot(reflectedLight.indirectDiffuse, h145Lw) / (h145Al * max(dot(irradiance + iblIrradiance, h145Lw) * ${C.base.toFixed(2)}, 1e-3)), 0.15, 1.5);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * (RECIPROCAL_PI * h145K * mix(h145St, 1.0 + uH145e.w * h145Vl, h145Ad)) * h145Tn;
          ${C156_BAKE ? `
          if (uC156a.x > 0.5) {
            // (pass 156, COAT156) the still-dark texel's diffuse light re-coloured as albedo x light: the albedo's
            // chroma (raised), a capped share of the light's hue (warm at dusk), value soft-capped out of the sun
            vec3 c156D = max(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(0.0));
            float c156L = dot(c156D, h145Lw);
            if (c156L > 1e-6) {
              vec3 c156Ch = max(mix(vec3(1.0), diffuseColor.rgb / h145Al, clamp(uC156a.y, 0.0, 3.0)), vec3(0.02));
              vec3 c156E = c156D / max(diffuseColor.rgb, vec3(1e-3));
              c156E = clamp(c156E / max(dot(c156E, h145Lw), 1e-5), 0.0, 3.0);
              float c156Dk = 1.0 - smoothstep(${C.duskEl[0].toFixed(2)}, ${C.duskEl[1].toFixed(2)}, h145El);
              vec3 c156Sn = h145Sc / max(dot(h145Sc, h145Lw), 1e-3);
              vec3 c156T = c156Ch * mix(vec3(1.0), mix(c156E, c156Sn, clamp(uC156b.z, 0.0, 1.0) * c156Dk), clamp(uC156a.z, 0.0, 1.0));
              c156T /= max(dot(c156T, h145Lw), 1e-4);
              float c156W = 1.0 - smoothstep(uC156b.x, max(uC156b.y, uC156b.x + 1e-4), c156L);
              float c156Cp = max(uC156a.w, 1e-4) * mix(1.0, clamp(uC156b.w, 0.05, 2.0), c156Dk);
              float c156Lc = mix(c156L, min(c156L, c156Cp + max(c156L - c156Cp, 0.0) * ${COAT156.slope.toFixed(2)}), clamp(h145Sh, 0.0, 1.0));
              reflectedLight.indirectDiffuse += mix(c156D * (c156Lc / c156L), c156T * c156Lc, c156W) - c156D;
            }
          }` : ''}
          ${D160_BAKE ? `
          if (uD160a.x > 0.5) {
            // (pass 160, DUSK160) dusk: the diffuse light's hue pulled to the albedo's own chroma at the same value
            // (teal wool stays teal under the orange sun; the rim below keeps the warm key); back-lit clear sun: the
            // shaded faces' value scaled while still dark
            vec3 d160D = max(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(0.0));
            float d160L = dot(d160D, h145Lw);
            if (d160L > 1e-6) {
              float d160Dk = 1.0 - smoothstep(${C.duskEl[0].toFixed(2)}, ${C.duskEl[1].toFixed(2)}, h145El);
              vec3 d160T = max(mix(vec3(1.0), diffuseColor.rgb / h145Al, clamp(uD160a.w, 0.0, 3.0)), vec3(0.02));
              d160T /= max(dot(d160T, h145Lw), 1e-4);
              float d160H = clamp(mix(uD160a.z, uD160a.y, h145Cl), 0.0, 1.0) * d160Dk;
              float d160Bk = smoothstep(${DUSK160.back[0].toFixed(2)}, ${DUSK160.back[1].toFixed(2)}, dot(h145Sd, -h145V)) * clamp(h145Ss, 0.0, 1.0) * (1.0 - d160Dk) * clamp(h145Sh, 0.0, 1.0);
              float d160G = 1.0 + max(uD160b.x - 1.0, 0.0) * d160Bk * (1.0 - smoothstep(uD160b.y, max(uD160b.z, uD160b.y + 1e-4), d160L));
              reflectedLight.indirectDiffuse += mix(d160D, d160T * d160L, d160H) * d160G - d160D;
            }
          }` : ''}
          if (uH145f.w > 0.5) {
            // __hunter145.table.debug = 1: the light each texel had before the fill (the knee's input) in bands:
            // < 0.5 blue, < 1 cyan, < 2 green, < 4 yellow, over red
            reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);
            reflectedLight.indirectDiffuse = 0.3 * (h145En < 0.5 ? vec3(0.0, 0.0, 1.0) : h145En < 1.0 ? vec3(0.0, 1.0, 1.0) : h145En < 2.0 ? vec3(0.0, 1.0, 0.0) : h145En < 4.0 ? vec3(1.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0));
          }
          ${f.roll ? '' : `
          // the thin warm rim on the sun side when back-lit (directLight: the sun through its shadow map)
          float h145Nv = clamp(dot(c141N, h145V), 0.0, 1.0);
          float h145Bk = smoothstep(${C.rimBack[0].toFixed(2)}, ${C.rimBack[1].toFixed(2)}, dot(h145Sd, -h145V));
          float h145Wr = clamp((dot(c141N, h145Sd) + 0.45) / 1.45, 0.0, 1.0) * smoothstep(-0.45, 0.0, dot(normalize(nPre), h145Sd));
          vec3 h145Rc = directLight.color * RECIPROCAL_PI * h145Bk * pow(1.0 - h145Nv, ${C.rimPow.toFixed(1)}) * h145Wr * h145Wx * ${v3(C.rimTint)};
          vec3 h145Fb = mix(vec3(1.0), diffuseColor.rgb / max(dot(diffuseColor.rgb, h145Lw), 0.02), 0.35);
          reflectedLight.directDiffuse += (1.0 - h145Lt) * (1.0 - 0.5 * clamp(coatWet * 1.5, 0.0, 1.0)) * uH145d.x * h145Rc * h145Fb;
          reflectedLight.directSpecular += h145Lt * uH145d.y * h145Rc;
          if (h145Lt > 0.001) {
            // leather: the bright sky on the sun's side as a broad glossy reflection (energy kept as the lobe widens)
            vec3 h145Rd = normalize(h145Up * 0.7 - h145Aw * 0.7);
            float h145e = ${C.sheenPow.toFixed(1)} / (1.0 + ${C.sheenPow.toFixed(1)} * c141Var * 4.0);
            float h145Lb = pow(max(dot(reflect(-h145V, c141N), h145Rd) * 0.5 + 0.5, 1e-4), h145e * 2.0) * (h145e + 2.0) / ${(C.sheenPow + 2).toFixed(1)};
            reflectedLight.indirectSpecular += h145Lt * uH145d.z * h145Lb * mix(0.4, 1.0, pow(1.0 - h145Nv, 3.0)) * mix(0.35, 1.0, h145Sh) * h145Wx
              * (h145Sk + h145Sc * 0.1) * RECIPROCAL_PI * ${v3(C.sheenTint)};
          }`}
        }
        #endif`;
};
function roll92(m) {
  const R = COAT92.roll;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uCoat92 = COAT92_U;
    shader.uniforms.uC141a = C141_U.uC141a;
    shader.uniforms.uR141Wet = WX_UNIFORMS.uWxWet;
    if (H145_BAKE) Object.assign(shader.uniforms, H145_U);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `uniform float uCoat92;
varying vec3 vR92p;
varying vec3 vR92n;
varying vec3 vR92ax;
float r92pinch(float x) { float d = (abs(x) - ${R.strapX.toFixed(3)}) / ${R.pinchW.toFixed(3)}; return exp(-d * d); }
void main() {`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vR92p = position;
  vR92n = normal;
  vR92ax = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  if (uCoat92 > 0.5) transformed.yz *= 1.0 - ${R.pinch.toFixed(3)} * r92pinch(position.x) * (1.0 - smoothstep(0.6, 0.9, abs(normal.x)));`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `uniform float uCoat92;
uniform vec4 uC141a;
uniform float uR141Wet;
${H145_DECL}
varying vec3 vR92p;
varying vec3 vR92n;
varying vec3 vR92ax;
float r92h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float r92n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(r92h(i), r92h(i + vec2(1, 0)), f.x), mix(r92h(i + vec2(0, 1)), r92h(i + vec2(1, 1)), f.x), f.y); }
void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  // (big pass 92, COAT92) the strap leather (its hue), the end caps, the spiral (screen derivatives outside branches)
  vec3 r92c = diffuseColor.rgb;
  float r92strap = smoothstep(1.08, 1.25, r92c.r / max(r92c.g, 1e-3)) * smoothstep(1.05, 1.2, r92c.g / max(r92c.b, 1e-3));
  float r92cap = smoothstep(0.6, 0.85, abs(vR92n.x));
  float r92rr = length(vR92p.yz) / 0.118;
  float r92sp = r92rr * ${R.spiralN.toFixed(2)} - atan(vR92p.z, vR92p.y) / 6.2832;
  float r92spw = fwidth(r92sp);
  // the dark line between two layers (a band of ~30% of a layer, widened with the pixel, gone once under ~2 px)
  float r92sl = clamp((abs(fract(r92sp) - 0.5) * 2.0 - 0.7) / max(0.3, r92spw * 2.0), 0.0, 1.0) * (1.0 - smoothstep(0.35, 0.6, r92spw));
  float r92dx = abs(vR92p.x) - ${R.strapX.toFixed(3)};
  float r92ce = (abs(r92dx) - ${R.strapW.toFixed(3)}) / 0.009;
  float r92crease = exp(-r92ce * r92ce) * (1.0 - r92cap) * (1.0 - r92strap);
  float r92wool = 1.0 - r92strap;
  // (big pass 141, COAT141) in rain the roll stayed the palest, driest thing on the figure: the soaked blanket
  // darkens (the top of the roll most, in ~6 cm blotches), its straps like the other leather
  float r141w = uC141a.x * clamp(uR141Wet, 0.0, 1.0);
  float r141up = smoothstep(-0.6, 0.5, (vec4(normalize(vNormal), 0.0) * viewMatrix).y);
  diffuseColor.rgb *= 1.0 - r141w * mix(${COAT141.rollWet[1].toFixed(2)}, ${COAT141.rollWet[0].toFixed(2)} * (0.45 + 0.55 * r141up) * (0.8 + 0.4 * r92n(vR92p.xy / 0.06 + vR92p.z * 9.0 + 1491.0)), r92wool);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  if (uCoat92 > 0.5) roughnessFactor = mix(roughnessFactor, ${R.strapRough.toFixed(2)}, r92strap);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  vec3 r92nPre = normal;
  if (uCoat92 > 0.5) {
    // the pinched radius r(x) = r0 (1 - pinch e^-(d/w)^2): the outward normal leans by -dr/dx along the axis
    float d = r92dx / ${R.pinchW.toFixed(3)};
    float drdx = ${(R.pinch * 0.118 * 2 / R.pinchW).toFixed(4)} * d * exp(-d * d) * sign(vR92p.x);
    normal = normalize(normal - vR92ax * drdx * (1.0 - r92cap));
  }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  if (uCoat92 > 0.5) {
    const vec3 r92Lw = vec3(0.3, 0.59, 0.11);
    vec3 r92V = normalize(vViewPosition);
    vec3 r92nW = (vec4(normalize(mix(normal, r92nPre, 0.5)), 0.0) * viewMatrix).xyz;
    float r92e = r92nW.y;
    // the outer layer's edge: a lighter lip, then the layer under it in its shadow (wavering along the roll)
    float e0 = ${R.edgeE.toFixed(2)} + 0.06 * sin(vR92p.x * 19.0 + 1.3) + 0.03 * sin(vR92p.x * 47.0);
    float eu = (r92e - e0) / ${R.edgeW.toFixed(3)};
    float r92sh = smoothstep(0.0, 0.25, eu) * (1.0 - smoothstep(0.6, 1.6, eu));
    float r92lip = exp(-(eu + 0.35) * (eu + 0.35) * 8.0);
    float r92ed = (1.0 - r92cap) * r92wool;
    float sky = ${R.lift.toFixed(2)} * mix(${R.under.toFixed(2)}, ${(1 + R.top).toFixed(2)}, smoothstep(-0.5, 0.9, r92e));
    float fz = 1.0 + ${R.fuzz.toFixed(2)} * pow(1.0 - clamp(dot(normal, r92V), 0.0, 1.0), 2.0) * r92wool;
    float occ = (1.0 - ${R.edgeShade.toFixed(2)} * r92sh * r92ed) * (1.0 - ${R.crease.toFixed(2)} * r92crease)
      * (1.0 - r92cap * (${R.spiralDark.toFixed(2)} * r92sl + ${R.core.toFixed(2)} * (1.0 - smoothstep(0.1, 0.55, r92rr))));
    float rim = 1.0 + ${R.edgeRim.toFixed(2)} * r92lip * r92ed;
    reflectedLight.indirectDiffuse *= sky * fz * occ * rim;
    reflectedLight.directDiffuse *= mix(1.0, occ, 0.7) * rim;
    vec3 r92Ir = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(1e-3));
    reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb * dot(r92Ir, r92Lw), ${R.skyDesat.toFixed(2)});
  }
  // (big pass 145, HUNTER145) the same shade / back-light fill as the coat it sits on
  ${HUNTER145_LIGHT({ roll: true })}`);
  };
  m.customProgramCacheKey = () => (H145_BAKE ? 'gearRoll92c141h145' : 'gearRoll92c141') + (C156_BAKE ? 'c156' : '') + (D160_BAKE ? 'd160' : '');
  m.needsUpdate = true;
}
const OLD46 = 4194304;
const STEEL_ENV46 = (mask, ao) => {
  const S = PASS46.steel;
  return `{
            vec3 sV46 = normalize(vViewPosition);
            float sKf46 = 1.0 - clamp(dot(normal, sV46), 0.0, 1.0);
            vec3 sR46 = reflect(-sV46, normal);
            float sUp46 = dot(sR46, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
            vec3 sSky46 = vec3(0.45, 0.52, 0.55), sGnd46 = vec3(0.03, 0.025, 0.015);
            #if NUM_HEMI_LIGHTS > 0
              sSky46 = hemisphereLights[0].skyColor; sGnd46 = hemisphereLights[0].groundColor;
            #endif
            const vec3 sLw46 = vec3(0.3, 0.59, 0.11);
            #if NUM_DIR_LIGHTS > 0 && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
              float sSun46 = clamp(dot(directLight.color, sLw46) / max(dot(directionalLights[ NUM_DIR_LIGHTS - 1 ].color, sLw46), 1e-4), 0.0, 1.0);
            #elif NUM_DIR_LIGHTS > 0
              float sSun46 = 1.0;
            #else
              float sSun46 = 0.0;
            #endif
            float sW46 = 0.12 + 0.8 * material.roughness;
            vec3 sEnv46 = mix(sGnd46, sSky46, smoothstep(-sW46, sW46, sUp46 + 0.05));
            if (uB94On > 0.5) {
              // (big pass 94, BLADE94) canopy leaves / gaps and the tree wall in the reflected sky (world space),
              // blurred to its mean on rough metal
              vec3 b94R = normalize((vec4(sR46, 0.0) * viewMatrix).xyz);
              vec2 b94Cp = b94R.xz / max(b94R.y + 0.4, 0.12) * ${BLADE94.canopy.scale.toFixed(2)};
              float b94Cn = bn2(b94Cp + 501.0) * 0.6 + bn2(b94Cp * 2.7 + 511.0) * 0.4;
              float b94Gap = mix(0.45, smoothstep(0.48, 0.7, b94Cn), 1.0 - smoothstep(0.2, 0.6, material.roughness));
              vec3 b94Sky = sSky46 * mix(${v3(BLADE94.canopy.leaf)}, vec3(${BLADE94.canopy.gap.toFixed(2)}), b94Gap);
              b94Sky = mix(sGnd46 * 2.0 + sSky46 * ${BLADE94.canopy.wall.toFixed(2)}, b94Sky, smoothstep(0.0, 0.3, b94R.y));
              sEnv46 = mix(sGnd46, b94Sky, smoothstep(-sW46, sW46, b94R.y + 0.05));
            }
            if (uB138a.x > 0.5) {
              // (big pass 138, BLADE138) the surroundings as radiance (envK of the hemisphere colours): the sky through
              // the canopy overhead, the tree wall at the horizon, the ground below, no leaf pattern; the sky brighter
              // toward the sun (its colour: warm at dusk)
              vec3 b138R = normalize((vec4(sR46, 0.0) * viewMatrix).xyz);
              float b138W = 0.1 + 0.7 * material.roughness;
              vec3 b138Sk = mix(vec3(dot(sSky46, sLw46)), sSky46, ${BLADE138.steel.skySat.toFixed(2)});
              #if NUM_DIR_LIGHTS > 0
                // part of the sky's hue from the sun's (same value): the dusk hemisphere is violet and the blade read
                // lilac, where low sun warms steel
                vec3 b138Sc = directionalLights[ NUM_DIR_LIGHTS - 1 ].color;
                float b138Sl = dot(b138Sc, sLw46);
                if (b138Sl > 1e-3) b138Sk = mix(b138Sk, b138Sc * (dot(b138Sk, sLw46) / b138Sl), ${BLADE138.steel.sunHue.toFixed(2)});
              #endif
              vec3 b138Wall = sGnd46 * ${BLADE138.steel.wall[0].toFixed(3)} + b138Sk * ${BLADE138.steel.wall[1].toFixed(3)};
              vec3 b138E = mix(b138Wall, b138Sk * ${BLADE138.steel.canopy.toFixed(3)}, smoothstep(0.1 - b138W * 0.4, 0.1 + b138W, b138R.y));
              b138E = mix(sGnd46, b138E, smoothstep(-b138W, b138W * 0.4, b138R.y + 0.08));
              #ifdef USE_ENVMAP
                // the forge preview (the only scene with an environment map; a dark room): the room's light as it
                // is, and a broad soft box round the key light, so the flats show a sheen that travels as the
                // blade is turned instead of a black shape
                b138E = (b138E + b138Sk * 0.2) * ${BLADE138.steel.craftEnv.toFixed(3)}; // + a floor: the room's dark walls are not black
                #if NUM_DIR_LIGHTS > 0
                  float b138Bx = clamp(dot(sR46, directionalLights[0].direction), 0.0, 1.0);
                  b138E += directionalLights[0].color * (${BLADE138.steel.craftBox.toFixed(3)} * b138Bx * b138Bx * mix(b138Bx * b138Bx, 1.0, material.roughness));
                #endif
              #else
                b138E *= uB138a.y;
              #endif
              #if NUM_DIR_LIGHTS > 0
                float b138Sd = clamp(dot(sR46, directionalLights[ NUM_DIR_LIGHTS - 1 ].direction), 0.0, 1.0);
                b138E += directionalLights[ NUM_DIR_LIGHTS - 1 ].color * (uB138a.z * b138Sd * b138Sd * b138Sd * smoothstep(-0.2, 0.3, b138R.y));
              #endif
              sEnv46 = b138E;
            }
            sEnv46 *= min(1.0, ${S.envCap.toFixed(3)} / max(dot(sEnv46, sLw46), 1e-4));
            float sLit46 = mix(${S.shadeEnv.toFixed(2)}, 1.0, smoothstep(0.2, 0.8, sSun46))
              * mix(${BONE_AMB_MIN.toFixed(2)}, 1.0, clamp(dot(sSky46, sLw46) / ${BONE_AMB_REF.toFixed(2)}, 0.0, 1.0));
            float sRg46 = 1.0 - material.roughness;
            vec3 sF46 = material.specularColor + (1.0 - material.specularColor) * (sKf46 * sKf46 * sKf46 * sKf46 * sKf46) * ${S.fresnel.toFixed(2)} * sRg46 * sRg46;
            reflectedLight.indirectSpecular += (${mask}) * (${ao}) * ${S.env.toFixed(2)} * sLit46 * sEnv46 * sF46;
          }`;
};
const COAT_DBG_BITS = {
  nap: 1,
  skyrim: 2,
  shaderim: 4,
  oldgate: 8,
  spec: 16,
  env: 32,
  bump: 64,
  fold: 128,
  mip: 256,
  ledge: 512,
  mask: 1024,
  sun: 2048,
  forest: 4096,
  lift: 8192,
  backlit: 16384,
  sep: 32768,
  read: 65536,
  marks: 131072,
  rain: 262144,
  noweave: 524288,
  noburnish: 1048576,
  p39: 1572864,
  norelief42: 2097152,
  oldblade46: 4194304,
  nocloth63: 8388608,
};
const coatDbgU = { value: 0 };
function setCoatDbg(s) {
  let v = 0;
  for (const k of String(s || '').split(/[\s,+|]+/)) if (COAT_DBG_BITS[k]) v |= COAT_DBG_BITS[k];
  coatDbgU.value = v;
  return Object.keys(COAT_DBG_BITS).filter((k) => v & COAT_DBG_BITS[k]);
}
if (typeof window !== 'undefined') {
  window.__coatDbg = setCoatDbg;
  try { setCoatDbg(new URLSearchParams(window.location.search).get('coatdbg')); } catch (e) {   }
}
const COAT_GLSL = `
  varying vec3 vCp;
  varying float vHem;
  uniform mat3 normalMatrix;
  float coatFoldDepth(float y) { return mix(0.008, 0.016, 1.0 - smoothstep(0.95, 1.2, y)) * (1.0 - smoothstep(1.32, 1.44, y)); }
  // -0.6 (valley) .. 0.4 (ridge): rounded ridges, narrower valleys, wandering a little as they fall
  // v12: the coat's folds below the belt read as evenly spaced corduroy stripes at 4 m. Irregular folds
  // instead (as the hood's v15): k counts folds, a runs along them. Per-fold spacing (k warped by a slow
  // noise of itself, ~0.6-1.5x, kept monotonic), per-fold depth (a few deep, several shallow), folds that
  // fade out partway down and merge, and a low-frequency wander along the height.
  float coatFoldIrr(float k, float a, float seed) {
    float k2 = k + (vnoise(vec2(k * 0.7 + seed, seed * 3.0)) - 0.5) * ${COAT_IRR_SPACING.toFixed(2)};
    float f = 0.5 + 0.5 * sin(k2 * 6.2832);
    float dn = vnoise(vec2(k2 * 1.1 + seed + 5.0, seed + 2.0));
    float deep = ${COAT_IRR_SHALLOW.toFixed(2)} + ${(1.4 - COAT_IRR_SHALLOW).toFixed(2)} * smoothstep(0.45, 0.8, dn);
    float run = mix(${COAT_IRR_END.toFixed(2)}, 1.0, smoothstep(0.3, 0.6, vnoise(vec2(k2 * 1.3 + seed + 9.0, a * 3.0 + seed))));
    // w1: each fold its own valley width (shallow folds broad and soft, deep ones a narrower crease)
    float wv = mix(${COAT_FOLD_WIDTH[0].toFixed(2)}, ${COAT_FOLD_WIDTH[1].toFixed(2)}, dn);
    return (1.0 - pow(max(1.0 - f, 0.0), wv) - 0.6) * deep * run;
  }
  float coatShape(vec3 p) {
    float phi = atan(p.x, -p.z);
    float k = phi * ${(COAT_FOLDS / 6.2832).toFixed(4)} + (vnoise(vec2(p.y * 1.6, phi * 2.0)) - 0.5) * ${COAT_IRR_WANDER.toFixed(2)};
    return coatFoldIrr(k, p.y, 41.0);
  }
  // v5: the back panel's drape: folds hanging down from the belt and fanning out toward the hem. v12: the
  // period itself drifts with a slow noise along the height (not a fixed frequency), the lines wander, and
  // each fold has its own width and depth (coatFoldIrr).
  float coatDrape(vec3 p) {
    float low = 1.0 - smoothstep(0.55, 1.05, p.y);
    float per = mix(${COAT_DRAPE_PER[0].toFixed(3)}, ${COAT_DRAPE_PER[1].toFixed(3)}, low) * (0.85 + 0.3 * vnoise(vec2(p.y * 1.5, 13.0)));
    float k = p.x / per + (vnoise(vec2(p.y * 2.5, p.x * 3.0 + 4.0)) - 0.5) * ${COAT_IRR_WANDER.toFixed(2)};
    return coatFoldIrr(k, p.y, 0.0);
  }
  // the back takes the drape, the sides keep the folds that run round the body
  float coatFold(vec3 p) {
    float bw = 1.0 - smoothstep(0.9, 1.5, abs(atan(p.x, -p.z)));
    return mix(coatShape(p), coatDrape(p), bw);
  }
  // c4: the back below the belt (0..1), and the drape's depth there growing toward the hem
  float coatBackLow(vec3 p) {
    return (1.0 - smoothstep(0.9, 1.4, abs(atan(p.x, -p.z)))) * (1.0 - smoothstep(${(COAT_BELT_Y - 0.03).toFixed(3)}, ${(COAT_BELT_Y + 0.01).toFixed(3)}, p.y));
  }
  float coatDepthC4(vec3 p, float hd) {
    return mix(coatFoldDepth(p.y), mix(coatFoldDepth(p.y), ${COAT_BACK_DEPTH.toFixed(4)}, 1.0 - smoothstep(0.0, 0.35, hd)), coatBackLow(p));
  }
  // c4: above the belt at the back: diagonal pull creases in a V toward the centre (-0.6 valley .. 0.4 ridge,
  // times its mask), and the blousing at the belt: a pulled-in hollow just under / over it, a roll below
  vec2 coatPull(vec3 p) {
    float back = 1.0 - smoothstep(0.7, 1.2, abs(atan(p.x, -p.z)));
    float dy = p.y - ${COAT_BELT_Y.toFixed(3)};
    float m = smoothstep(0.0, 0.03, dy) * (1.0 - smoothstep(${(COAT_PULL_H * 0.5).toFixed(3)}, ${COAT_PULL_H.toFixed(3)}, dy)) * back
      * (1.0 - exp(-p.x * p.x / 0.0004));                  // (not over the centre seam)
    float u = (abs(p.x) * 0.75 + dy) / ${COAT_PULL_PER.toFixed(3)} + 0.3 * sin(p.x * 23.0 + 1.0) + 0.2 * sin(dy * 31.0);
    float f = 0.5 + 0.5 * sin(u * 6.2832);
    float amp = 0.55 + 0.45 * sin(floor(u) * 2.7 + 0.8);  // creases of different depth
    float crease = (f * (2.0 - f) - 0.6) * amp * m;
    float b1 = (dy + 0.012) / 0.012, b2 = (dy + 0.045) / 0.018, b3 = (dy - 0.012) / 0.01;
    float blouse = (-exp(-b1 * b1) - 0.6 * exp(-b3 * b3)) * ${COAT_BLOUSE_DARK.toFixed(2)} + exp(-b2 * b2) * ${COAT_BLOUSE_LIGHT.toFixed(2)};
    return vec2(crease, blouse * back);
  }
  float coatH(vec3 p, float hd, float w, float ff) {
    float ax = abs(p.x);
    float sb = smoothstep(-0.02, -0.08, p.z); // the seam runs down the back only
    float sa = (ax - 2.4 * w) / w; // (squared by hand: pow() of a negative base is undefined in GLSL)
    float seam = (-0.0026 * exp(-ax * ax / (w * w)) + 0.0011 * exp(-sa * sa)) * (0.0045 / w) * sb;
    float band = 1.0 - smoothstep(${COAT_HEM.toFixed(3)} - 0.005, ${COAT_HEM.toFixed(3)} + max(0.005, w), hd);
    vec2 pl = coatPull(p);
    return coatDepthC4(p, hd) * ff * coatFold(p) + seam + 0.0025 * band
      + (pl.x * ${COAT_PULL_DEPTH.toFixed(4)} + pl.y * 0.012) * ff;
  }`;
function coatHemTable(hips, y0, map) {
  const S = 512, N = 24;
  let px;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(map.image, 0, 0, S, S);
    px = g.getImageData(0, 0, S, S).data;
  } catch (e) { return null; }
  const lin = (c) => Math.pow(c / 255, 2.2);
  const pos = hips.geometry.attributes.position, uv = hips.geometry.attributes.uv;
  const bins = Array.from({ length: N }, () => []);
  const sector = (x, z) => ((Math.atan2(x, -z) + Math.PI) / (2 * Math.PI)) * N;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) + y0;
    if (y > 1.0) continue;
    const u = uv.getX(i) - Math.floor(uv.getX(i)), v = uv.getY(i) - Math.floor(uv.getY(i));
    const k = (Math.min(S - 1, Math.floor(v * S)) * S + Math.min(S - 1, Math.floor(u * S))) * 4;
    const r = lin(px[k]), gr = lin(px[k + 1]), b = lin(px[k + 2]);
    if (gr > 0.004 && r < 0.8 * gr && b > r) bins[Math.floor(sector(pos.getX(i), pos.getZ(i))) % N].push(y);
  }
  let hem = bins.map((b) => (b.length ? b.sort((a, c) => a - c)[Math.min(2, b.length - 1)] : null));
  if (hem.every((h) => h === null)) return null;
  for (let pass = 0; pass < N && hem.includes(null); pass++)
    hem = hem.map((h, i) => (h !== null ? h : hem[(i + 1) % N] ?? hem[(i + N - 1) % N]));
  hem = hem.map((h, i) => (hem[(i + N - 1) % N] + 2 * h + hem[(i + 1) % N]) / 4);
  return (x, z) => {
    const s = sector(x, z) - 0.5, i = Math.floor(s), f = s - i;
    return hem[(i + N) % N] * (1 - f) + hem[(i + 1 + N) % N] * f;
  };
}
const MASK_PEAK = [0.125, 0.105, 0.08];
const MASK_GRIME = [0.028, 0.023, 0.018];
const MASK_RUB = [0.2, 0.17, 0.13];
const HL_PEAK = [0.075, 0.056, 0.04];
const HL_GRIME = [0.045, 0.034, 0.024];
const HL_RUB = [0.15, 0.12, 0.085];
const HL_STRAP = [0.035, 0.019, 0.011];
const HL_CENTRE = 0.4;
const HL_DENT = 0.3;
const HL_EDGE_BUMP = 0.003;
const HL_ROUGH = [0.7, 0.46];
const HL_HI = 0.3;
const HL_FOREARM_TOP = 1.18;
const PALE_GLSL = `
  varying vec3 vPp;
  varying vec3 vPn;
  float paleCov(vec3 c) {
    float l = dot(c, vec3(0.3, 0.59, 0.11));
    float s = (max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) / max(max(c.r, max(c.g, c.b)), 1e-3);
    return smoothstep(0.2, 0.35, l) * (1.0 - smoothstep(0.35, 0.55, s));
  }`;
const v3 = (c) => `vec3(${c.map((x) => x.toFixed(3)).join(', ')})`;
const BOOT_TOP = 0.3;
const BOOT_SOLE_TOP = 0.03;
const BOOT_LEATHER = [0.035, 0.024, 0.016];
const BOOT_SCUFF = [0.11, 0.085, 0.06];
const BOOT_SOLE = [0.016, 0.013, 0.011];
const BOOT_PAINT_KEEP = 0.4;
const BOOT_CREASE = 0.45;
const BOOT_SCUFF_AMT = 0.6;
const BOOT_MUD = 0.85;
const BOOT_MUD_TOP = 0.1;
const BOOT_SPLASH_TOP = 0.26;
const BOOT_MUD_WET = [0.03, 0.022, 0.014];
const BOOT_MUD_DRY = [0.1, 0.082, 0.058];
const LEG_WRAP = 1.0;
const WRAP_TOP = 0.46;
const WRAP_PITCH = 0.04;
const WRAP_WOOL = [0.06, 0.054, 0.04];
const TR_KNEE = 0.5;
const TR_KNEE_PER = 0.024;
const TR_KNEE_AO = 0.45;
const TR_KNEE_RIDGE = 0.18;
const TR_STACK_H = 0.09;
const TR_STACK_PER = 0.017;
const TR_KNEE_RUB = 0.55;
const TR_MUD_H = 0.24;
const TR_MUD_WET = [0.026, 0.019, 0.012];
const TR_MUD_DRY = [0.13, 0.108, 0.08];
const TR_MUD = 0.85;
const BOOT_G1 = {
  leather: [0.042, 0.028, 0.017],
  scuff: [0.14, 0.106, 0.072],
  scuffAmt: 0.75,
  foldPer: 0.022,
  foldDark: 0.5, foldRub: 0.45,
  rimMud: 0.9,
  cake: 0.7,
  thread: [0.1, 0.085, 0.064],
  topRub: 0.6,
  rough: [0.62, 0.52, 0.8],
};
const HL_G1 = {
  burnt: [0.026, 0.018, 0.012],
  burntAmt: 0.65, burntW: 0.008,
  knuckle: 0.75,
  gloveCentre: 0.35,
  lace: [0.13, 0.095, 0.058],
  lacePer: 0.028, laceHalfW: 0.011,
};
export const GRIME = {
  cap: 0.85,
  land: 0.22,
  landSide: 1.3,
  slide: 0.04,
  kneel: 0.35,
  gatherKneel: 0.035,
  dryS: 60,
  cleanS: 3,
  wallow: [-4.5, 2.5, 3.45],
  rainMud: 0.3,
  rainWet: 0.75,
  rainToMud: 20,
  kneeY: 0.5,
  dust: [0.2, 0.18, 0.15],
  dustA: 0.55,
  mudWet: [0.026, 0.019, 0.012],
  mudDry: [0.115, 0.095, 0.07],
  mudA: 0.9,
  mudWetRough: 0.34, crustRough: 0.96, dustRough: 0.94,
  halo: 0.3,
  blood: {
    cap: 0.9, dryS: 40,
    blade: 0.12, bladeCharge: 1.2,
    sleeve: 0.1, chest: 0.06,
    gatherHand: 0.14, gatherBlade: 0.06,
    feel: { hunter: 1, fang: 1.2, blaze: 1.4 },
    dark: { hunter: 0, fang: 0.3, blaze: 0.55 }, darkCharge: 0.35,
    fresh: [0.2, 0.012, 0.008],
    dry: [0.042, 0.017, 0.011],
    freshRough: 0.16, dryRough: 0.58, clothDark: 0.5, clothRough: 0.5,
  },
  rain: { side: 0.45, top: 0.25, clothDark: 0.36, clothRough: 0.62, clothFuzzCut: 0.8, clothSheen: 0.08,
    leatherDark: 0.22, leatherRough: 0.26, leatherSheen: 0.35, bladeRough: 0.3 },
};
const MARKS_U = {
  uGrA: { value: new THREE.Vector4() },
  uGrW: { value: new THREE.Vector4() },
  uGrM: { value: new THREE.Vector4() },
  uBlA: { value: new THREE.Vector4() },
  uBlF: { value: new THREE.Vector4() },
  uBlD: { value: 0 },
  uMkRX: { value: 1 },
  uHkWet: WX_UNIFORMS.uWxWet,
  uHkSheen: WX_UNIFORMS.uWxSheen,
  uG72H: { value: new THREE.Vector2() },
};
const MARKS_OFF = 131072, RAIN_OFF = 262144;
export const GORE72 = {
  on: true,
  bins: 8,
  span: { steel: [0.29, 0.97], bone: [0.49, 1.45] },
  hit: 0.3,
  hitCharge: 1.5,
  hitW: 0.2,
  spread: 0.12,
  cap: 1.1,
  dryS: 60,
  film: 0.22,
  run: 0.7,
  swingRun: 1.6,
  dripRate: 3.2,
  dripPool: 6,
  dripMax: 3,
  dripTake: 0.012,
  dripMinFresh: 0.15,
  flick: 7,
  flickTake: 0.35,
  washBrook: 1.2,
  washCamp: 1.0,
  washRain: 45,
  glove: { min: 0.5, add: 0.3, cap: 0.75, dryS: 60 },
  fresh: [0.08, 0.006, 0.0045],
  dry: [0.028, 0.012, 0.008],
  freshRough: 0.12, dryRough: 0.82,
  edgeShow: 0.7,
};
const G72_U = { uG72A: { value: new Float32Array(8) }, uG72F: { value: new Float32Array(8) }, uG72On: { value: 0 } };
const G72_GLSL = (steel, across, edge, post) => {
  const P = GORE72, s = steel ? P.span.steel : P.span.bone, f = (x) => x.toFixed(3);
  return `
  {
    float g72C = 0.0;
    if (uG72On > 0.5 && !bkDbg(${MARKS_OFF}.0)) {
      float g72s = clamp((vBp.y - ${f(s[0])}) / ${f(s[1] - s[0])}, 0.0, 1.0) * 7.0;
      int g72i = int(min(floor(g72s), 6.0));
      float g72t = g72s - float(g72i);
      float g72A = mix(uG72A[g72i], uG72A[g72i + 1], g72t) * smoothstep(${f(s[0] - 0.02)}, ${f(s[0] + 0.02)}, vBp.y);
      if (g72A > 0.003) {
        float g72Fr0 = mix(uG72F[g72i], uG72F[g72i + 1], g72t);
        float g72x = ${across};
        float g72px = length(fwidth(vBp));
        // patches (thickest toward the cutting side, which went into the beast), finer beads up close, and
        // runs: long streaks along the blade
        float g72n = bn2(vec2(g72x * 5.0, vBp.y / 0.05) + 301.0) * 0.6
          + mix(0.5, bn2(vec2(g72x * 16.0, vBp.y / 0.012) + 307.0), 1.0 - smoothstep(0.003, 0.008, g72px)) * 0.4;
        float g72run = smoothstep(0.55, 0.85, bn2(vec2(g72x * 20.0, vBp.y * 1.3) + 313.0));
        float g72F = (0.25 + 0.75 * smoothstep(0.1, 0.85, g72x)) * (0.3 + 0.7 * g72n) + 0.3 * g72run;
        float g72T = 1.0 - min(g72A, 1.0) * 0.86;                     // even a full coat leaves bare steel / bone toward the spine
        g72C = smoothstep(g72T, g72T + 0.12, g72F);
        float g72D = clamp((g72F - g72T) * 3.5, 0.0, 1.0);           // depth: the thin film at a patch's rim
        g72C *= 1.0 - (${edge}) * ${P.edgeShow.toFixed(2)} * (1.0 - smoothstep(0.45, 0.95, g72A)); // the honed band through a thin coat
        float g72Fr = clamp(g72Fr0 * (0.55 + 0.6 * g72D), 0.0, 1.0);  // the thin film dries first
        vec3 g72Col = mix(${v3(P.dry)}, ${v3(P.fresh)}, g72Fr) * (0.85 + 0.3 * g72n);
        diffuseColor.rgb = mix(diffuseColor.rgb, g72Col, g72C * mix(0.62, 0.97, g72D));
        roughnessFactor = mix(roughnessFactor, mix(${P.dryRough.toFixed(2)}, ${P.freshRough.toFixed(2)}, g72Fr), g72C);
      }
    }
    ${post}
  }`;
};
const MARKS_DECL = `
  uniform vec4 uGrA; uniform vec4 uGrW; uniform vec4 uGrM; uniform vec4 uBlA; uniform vec4 uBlF;
  uniform float uMkPart; uniform float uMkRX; uniform float uHkWet; uniform vec3 uHkSheen; uniform vec2 uG72H;
  varying vec3 vMk; varying vec3 vMkN;
  float mkIs(float k) { return 1.0 - step(0.5, abs(uMkPart - k)); }
  // value noise on the part's rest surface, blended by the rest normal (no seam round a limb)
  float mkN(vec3 p, vec3 n, float s) {
    vec3 a = abs(n);
    float sd = mix(vnoise(p.zy / s + 37.0), vnoise(p.xy / s + 11.0), smoothstep(0.35, 0.65, a.z));
    return mix(sd, vnoise(p.xz / s + 73.0), smoothstep(0.55, 0.8, a.y));
  }
  // one grime region: A amount, W wetness, M mud share, w the region weight here, gN blotches, gF fleck
  void mkLayer(inout vec3 col, inout float rough, inout float wet, float A, float W, float M, float w, float gN, float gF, float clo) {
    if (A < 0.002 || w < 0.01) return;
    float F = w * (0.3 + 0.7 * gN) + (gF - 0.5) * 0.14;
    float thr = 1.0 - A;
    float c = smoothstep(thr, thr + 0.1, F);
    float t = clamp((F - thr) * 4.0, 0.0, 1.0);              // depth inside the patch: thin edges dry first
    float lw = clamp(W * (0.5 + 0.9 * t), 0.0, 1.0);
    float halo = smoothstep(thr - 0.14, thr, F) * (1.0 - c) * W * M * clo;
    col *= 1.0 - ${GRIME.halo.toFixed(2)} * halo;
    vec3 dustC = ${v3(GRIME.dust)} * (0.82 + 0.36 * gF);
    vec3 mudC = mix(${v3(GRIME.mudDry)} * (0.8 + 0.4 * gF), ${v3(GRIME.mudWet)}, lw);
    float a = c * mix(${GRIME.dustA.toFixed(2)} * (0.55 + 0.45 * t), ${GRIME.mudA.toFixed(2)}, M);
    col = mix(col, mix(dustC, mudC, M), a);
    rough = mix(rough, mix(${GRIME.dustRough.toFixed(2)}, mix(${GRIME.crustRough.toFixed(2)}, ${GRIME.mudWetRough.toFixed(2)}, lw), M), a);
    wet = max(wet, max(a * lw * M, halo * 0.6));
  }`;
const MARKS_GLSL = () => {
  const B = GRIME.blood, R = GRIME.rain;
  return `
  {
    vec3 mp = vMk, mn = normalize(vMkN);
    float mpx = length(fwidth(mp));                            // metres of the part under one pixel
    float mNear = 1.0 - smoothstep(0.004, 0.01, mpx);
    float mClo = clamp(cloth + scarf, 0.0, 1.0);
    float pArmL = mkIs(1.0), pArmR = mkIs(2.0), pHandL = mkIs(3.0), pHandR = mkIs(4.0);
    float pLegL = mkIs(5.0), pLegR = mkIs(6.0), pHead = mkIs(7.0), pTrunk = mkIs(0.0);
    float msx = mn.x * uMkRX;                                  // + facing the hunter's right
    if (!cdb(${RAIN_OFF}.0) && uHkWet > 0.001) {
      // rain: shoulders / hood and up-facing folds the wettest, streaks running down the cloth
      float wxUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
      float top = smoothstep(1.15, 1.5, mp.y) * (pTrunk + pHead + pArmL + pArmR);
      float wr = uHkWet * clamp(mix(${R.side.toFixed(2)}, 1.0, smoothstep(-0.2, 0.7, wxUp)) + ${R.top.toFixed(2)} * top, 0.0, 1.0);
      float streak = vnoise(vec2((mp.x + mp.z) / 0.025, mp.y / 0.3) + 51.0);
      float wc = wr * mClo * (0.8 + 0.4 * streak);
      float wl = wr * (1.0 - mClo);
      diffuseColor.rgb *= 1.0 - ${R.clothDark.toFixed(2)} * wc - ${R.leatherDark.toFixed(2)} * wl;
      roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${R.clothRough.toFixed(2)}), wc);
      roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${R.leatherRough.toFixed(2)}), wl);
      coatWet = max(coatWet, wc * ${R.clothFuzzCut.toFixed(2)});
      float wxF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
      totalEmissiveRadiance += uHkSheen * (0.03 + 0.6 * wxF) * (wl * ${R.leatherSheen.toFixed(2)} + wc * ${R.clothSheen.toFixed(2)}) * smoothstep(-0.4, 0.5, wxUp);
    }
    if (!cdb(${MARKS_OFF}.0) && dot(uGrA, vec4(1.0)) > 0.002) {
      float gN = mkN(mp, mn, 0.07) * 0.6 + mkN(mp + 3.1, mn, 0.025) * 0.4;
      float gF = mix(0.5, mkN(mp + 7.7, mn, 0.008), mNear);
      float back = 1.0 - smoothstep(-0.45, 0.15, mn.z);
      float wBack = back * (pTrunk * (0.75 + 0.25 * (1.0 - smoothstep(0.95, 1.15, mp.y))) + pHead * 0.8 + (pArmL + pArmR) * 0.55 + (pLegL + pLegR) * 0.6)
        + pTrunk * (1.0 - smoothstep(0.62, 0.9, mp.y)) * (1.0 - smoothstep(-0.1, 0.5, mn.z)) * 0.5; // the lower cloak drags
      float wL = (pArmL + pHandL * 0.5) * smoothstep(-0.2, 0.5, -msx - 0.4 * mn.z) + (pTrunk + pLegL * 0.7) * smoothstep(0.3, 0.85, -msx) * 0.6;
      float wR = (pArmR + pHandR * 0.5) * smoothstep(-0.2, 0.5, msx - 0.4 * mn.z) + (pTrunk + pLegR * 0.7) * smoothstep(0.3, 0.85, msx) * 0.6;
      float kz = (mp.y - ${GRIME.kneeY.toFixed(3)}) / 0.1;
      float wK = (pLegL * 0.7 + pLegR) * smoothstep(-0.15, 0.45, mn.z)
        * (exp(-kz * kz) + 0.35 * smoothstep(0.26, 0.32, mp.y) * (1.0 - smoothstep(0.42, 0.5, mp.y)));
      vec3 mkCol = diffuseColor.rgb;
      mkLayer(mkCol, roughnessFactor, coatWet, uGrA.x, uGrW.x, uGrM.x, wBack, gN, gF, mClo);
      mkLayer(mkCol, roughnessFactor, coatWet, uGrA.y, uGrW.y, uGrM.y, wL, gN, gF, mClo);
      mkLayer(mkCol, roughnessFactor, coatWet, uGrA.z, uGrW.z, uGrM.z, wR, gN, gF, mClo);
      mkLayer(mkCol, roughnessFactor, coatWet, uGrA.w, uGrW.w, uGrM.w, wK, gN, gF, mClo);
      diffuseColor.rgb = mkCol;
    }
    if (!cdb(${MARKS_OFF}.0) && dot(uBlA.xyz, vec3(1.0)) > 0.002) {
      // droplets on the right forearm / sleeve (front and outer side) and the chest (right of centre more)
      float bS = pArmR * mix(0.35, 1.0, 1.0 - smoothstep(${(HL_FOREARM_TOP - 0.04).toFixed(3)}, ${(HL_FOREARM_TOP + 0.04).toFixed(3)}, mp.y)) * smoothstep(-0.3, 0.4, mn.z + 0.5 * msx);
      float bC = pTrunk * smoothstep(0.1, 0.5, mn.z) * smoothstep(1.0, 1.12, mp.y) * (1.0 - smoothstep(1.42, 1.5, mp.y)) * (0.6 + 0.4 * smoothstep(-0.15, 0.2, mp.x * uMkRX))
        + pHead * smoothstep(0.3, 0.7, mn.z) * 0.4;
      float dAmt = clamp(max(uBlA.x * bS, uBlA.y * bC), 0.0, 1.0);
      float dFr = (uBlA.x * bS >= uBlA.y * bC) ? uBlF.x : uBlF.y;
      float dB = mkN(mp + 9.1, mn, 0.05);
      float dThr = 0.93 - 0.32 * dAmt * (0.55 + 0.45 * dB);
      float drops = smoothstep(dThr, dThr + 0.04, mkN(mp + 5.3, mn, 0.011)) * step(0.005, dAmt);
      drops = mix(drops, min(dAmt * 0.25, 0.3), smoothstep(0.005, 0.012, mpx)); // under ~2 px: a faint stain, no sparkle
      // the right glove: a smear from carving, darker in the creases of its blotch pattern
      float hF = pHandR * (0.35 + 0.65 * mkN(mp + 2.2, mn, 0.03));
      float smear = smoothstep(1.0 - uBlA.z, 1.1 - uBlA.z, hF) * step(0.005, uBlA.z);
      float hT = clamp((hF - (1.0 - uBlA.z)) * 4.0, 0.0, 1.0);
      float lfD = clamp(dFr * 1.15 - 0.15 * dB, 0.0, 1.0);
      float lfH = clamp(uBlF.z * (0.6 + 0.6 * hT), 0.0, 1.0);
      vec3 cD = mix(${v3(B.dry)}, ${v3(B.fresh)}, lfD) * mix(1.0, ${B.clothDark.toFixed(2)}, mClo);
      vec3 cH = mix(${v3(B.dry)}, ${v3(B.fresh)}, lfH);
      float aD = drops * 0.9, aH = smear * 0.85;
      diffuseColor.rgb = mix(mix(diffuseColor.rgb, cD, aD), cH, aH);
      roughnessFactor = mix(roughnessFactor, mix(${B.dryRough.toFixed(2)}, mix(${B.freshRough.toFixed(2)}, ${B.clothRough.toFixed(2)}, mClo), lfD), aD);
      roughnessFactor = mix(roughnessFactor, mix(${B.dryRough.toFixed(2)}, ${B.freshRough.toFixed(2)}, lfH), aH);
      coatWet = max(coatWet, aD * lfD);
    }
    if (!cdb(${MARKS_OFF}.0) && uG72H.x > 0.002) {
      // (big pass 72, GORE72) heavy hits: a light spatter of fine drops on the weapon glove (back and knuckles),
      // a faint stain once a drop is under ~2 px
      float g72h = pHandR * (0.45 + 0.55 * smoothstep(-0.3, 0.6, mn.z + 0.4 * msx));
      float g72T = 0.95 - 0.22 * uG72H.x;
      float g72d = smoothstep(g72T, g72T + 0.03, mkN(mp + 13.7, mn, 0.011) * (0.8 + 0.2 * mkN(mp + 4.4, mn, 0.04))) * g72h;
      g72d = mix(g72d, g72h * uG72H.x * 0.15, smoothstep(0.005, 0.012, mpx));
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(${v3(GORE72.dry)}, ${v3(GORE72.fresh)}, uG72H.y), g72d * 0.9);
      roughnessFactor = mix(roughnessFactor, mix(${GORE72.dryRough.toFixed(2)}, ${GORE72.freshRough.toFixed(2)}, uG72H.y), g72d);
      coatWet = max(coatWet, g72d * uG72H.y);
    }
  }`;
};
const BLADE_MARKS_DECL = `
  uniform vec4 uBlA; uniform vec4 uBlF; uniform float uBlD; uniform float uCoatDbg; uniform float uHkWet;
  uniform float uG72A[8]; uniform float uG72F[8]; uniform float uG72On;
  uniform float uB94On; uniform float uB94T;
  uniform vec4 uB138a; uniform vec4 uB138b; uniform vec4 uB138c; uniform vec4 uB138d; uniform vec4 uB138e; uniform float uB138Kind;
  // (big pass 138) a tight lobe pow(ndh, n), widened by the normal's change a pixel (var: squared, radians) and
  // scaled down to keep its energy: no sparkle where the normal turns faster than the lobe is wide
  float b138Lobe(float ndh, float n, float var) {
    float ne = n / (1.0 + n * max(var, 0.0));
    return pow(max(ndh, 1e-4), ne) * (ne + 2.0) / (n + 2.0);
  }
  float b138Var(vec3 n) { vec3 dx = dFdx(n), dy = dFdy(n); return 0.5 * (dot(dx, dx) + dot(dy, dy)); }
  bool bkDbg(float b) { return mod(floor(uCoatDbg / b + 0.5 / b), 2.0) > 0.5; }`;
const BLADE_MARKS_GLSL = (steel) => {
  const B = GRIME.blood;
  return `
  {
    float bkA = bkDbg(${MARKS_OFF}.0) ? 0.0 : uBlA.w;
    float bkC = 0.0;
    if (bkA > 0.002) {
      float bkBlade = smoothstep(${steel ? '0.27, 0.31' : '0.47, 0.52'}, vBp.y);
      float bkpx = length(fwidth(vBp));
      float bkE = 1.0 - smoothstep(0.006, 0.03 + 0.05 * bkA, vBd.y);          // the edge band, widening with use
      float bkU = (vBd.x - 0.42) / 0.12;
      float bkFul = exp(-bkU * bkU);                                        // the fuller / mid-blade
      float bkRun = smoothstep(0.55, 0.8, bn2(vec2(vBd.x * 9.0, vBp.y * 2.5) + 221.0)); // runs toward the guard
      float bkN = bn2(vec2(vBd.y / 0.018, vBp.y / 0.07) + 201.0) * 0.65
        + mix(0.5, bn2(vec2(vBd.y / 0.006, vBp.y / 0.02) + 211.0), 1.0 - smoothstep(0.003, 0.008, bkpx)) * 0.35;
      float bkF = max(bkE, bkFul * 0.7 + bkRun * 0.25) * (0.35 + 0.65 * bkN) * bkBlade;
      float bkT = 1.0 - bkA;
      bkC = smoothstep(bkT, bkT + 0.08, bkF);
      float bkDep = clamp((bkF - bkT) * 5.0, 0.0, 1.0);
      float bkFr = clamp(uBlF.w * (0.6 + 0.6 * bkDep), 0.0, 1.0);          // the thin film dries first
      vec3 bkCol = mix(${v3(B.dry)}, ${v3(B.fresh)} * (1.0 - 0.35 * uBlD), bkFr) * (1.0 - 0.4 * uBlD);
      diffuseColor.rgb = mix(diffuseColor.rgb, bkCol, bkC * 0.92);
      roughnessFactor = mix(roughnessFactor, mix(${B.dryRough.toFixed(2)}, ${B.freshRough.toFixed(2)}, bkFr), bkC);
      ${steel ? 'hard *= 1.0 - bkC * 0.85; // no steel mirror under the blood' : 'blood = max(blood, bkC); // no bone rim / sky / honed glint under it'}
    }
    ${G72_GLSL(steel, 'vBd.x', steel ? 'sEdge46' : 'bevelD', steel ? 'hard *= 1.0 - g72C * 0.9; bkC = max(bkC, g72C);' : 'blood = max(blood, g72C); bkC = max(bkC, g72C);')}
    if (!bkDbg(${RAIN_OFF}.0) && uHkWet > 0.001) {
      diffuseColor.rgb *= 1.0 - 0.15 * uHkWet * (1.0 - bkC);
      roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${GRIME.rain.bladeRough.toFixed(2)}), uHkWet * 0.8);
      ${steel ? `if (s138On > 0.5) {
        // (big pass 138, BLADE138) wet steel: darker and smoother in runs along the blade; beads up close (cells of
        // 7 mm, gone before one is under ~2 px), each a dark rim and the sky's point
        float w138px = length(fwidth(vBp));
        float w138Run = bn2(vec2(vBp.x / 0.012, vBp.y / 0.4) + 881.0);
        diffuseColor.rgb *= 1.0 - uB138e.x * uHkWet * s138Bl * (0.6 + 0.8 * w138Run) * (1.0 - bkC);
        roughnessFactor *= 1.0 - 0.3 * w138Run * uHkWet * s138Bl;
        vec2 w138q = vBp.xy / 0.007;
        vec2 w138i = floor(w138q), w138f = fract(w138q);
        vec2 w138o = 0.3 + 0.4 * vec2(bh2(w138i + 889.0), bh2(w138i + 893.0));
        float w138r = mix(0.14, 0.3, bh2(w138i + 897.0));
        float w138d = length(w138f - w138o) / w138r;
        float w138B = step(0.55, bh2(w138i + 887.0)) * (1.0 - smoothstep(0.75, 1.0, w138d)) * (1.0 - smoothstep(0.0012, 0.003, w138px))
          * uHkWet * s138Bl * uB138d.w * (1.0 - bkC);
        s138Bead = w138B * (1.0 - smoothstep(0.0, 0.5, length(w138f - w138o - vec2(-0.25, 0.25) * w138r) / w138r));
        diffuseColor.rgb *= 1.0 - 0.45 * w138B * smoothstep(0.45, 0.95, w138d);
        roughnessFactor = mix(roughnessFactor, 0.14, w138B * 0.6);
      }` : ''}
    }
  }`;
};
function steelEdgeBlood(e) {
  e.userData.u94 ??= { value: 0 };
  const E = BLADE94.edge;
  e.onBeforeCompile = (shader) => {
    for (const k of ['uBlA', 'uBlF', 'uBlD', 'uHkWet']) shader.uniforms[k] = MARKS_U[k];
    Object.assign(shader.uniforms, G72_U);
    shader.uniforms.uB94On = B94_ON; shader.uniforms.uB94T = e.userData.u94;
    shader.uniforms.uCoatDbg = coatDbgU;
    Object.assign(shader.uniforms, B138_U); shader.uniforms.uB138Kind = B138_KIND0;
    shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec3 vBp;\nvarying vec3 vBy138;\nvoid main() {\n  vBp = position;\n  vBy138 = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `varying vec3 vBp;
        varying vec3 vBy138;
        float bh2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(bh2(i), bh2(i + vec2(1, 0)), f.x), mix(bh2(i + vec2(0, 1)), bh2(i + vec2(1, 1)), f.x), f.y); }
        ${BLADE_MARKS_DECL}
        void main() {`)
      .replace('#include <lights_physical_fragment>', `
        bool o46 = bkDbg(${OLD46}.0);
        float bkC46 = 0.0;
        float e94Ap = 0.0;
        if (!o46) {
          // (big pass 46) the honed strip: lighter worn steel, metal, the only narrow highlight (was the Meshy colour x 1.8)
          diffuseColor.rgb = ${v3(PASS46.steel.edgeF0)} * (0.85 + 0.3 * bn2(vec2(vBp.x / 0.004, vBp.y / 0.03) + 251.0));
          roughnessFactor = ${PASS46.steel.edgeRough.toFixed(2)};
          metalnessFactor = ${PASS46.steel.metal.toFixed(2)};
          if (uB94On > 0.5) {
            // (big pass 94, BLADE94) the bevel: |z| 0.9 mm at the apex .. 8 mm at the shoulder, ~2.7 cm across
            float eT94 = uB94T;
            float ePx94 = length(fwidth(vBp));
            float eD94 = clamp((abs(vBp.z) - 0.0009) / 0.0072, 0.0, 1.0) * 0.027;  // m from the apex
            float eW94 = max(${E.apexW.toFixed(4)}, ePx94 * ${E.apexPx.toFixed(2)});
            float eChN94 = bn2(vec2(vBp.y / ${E.chipLen.toFixed(3)}, 7.0) + 401.0);
            float e138 = step(0.5, uB138a.x); // (big pass 138, BLADE138) a few nicks, not a notch every other segment; fewer stains
            float eChip94 = smoothstep(${E.chipThr.toFixed(2)} + 0.17 * e138, ${(E.chipThr + 0.1).toFixed(2)} + 0.17 * e138, eChN94)
              * (1.0 - smoothstep(eW94, eW94 + 0.002 + 0.008 * eChN94, eD94)) * (1.0 - eT94);
            e94Ap = (1.0 - smoothstep(eW94 * 0.55, eW94, eD94)) * pow(${E.apexW.toFixed(4)} / eW94, 0.35) * (1.0 - eChip94);
            // grinding scratches across the bevel (only up close), stains / scale specks left on the worn bevel
            float eBr94 = mix(0.5, bn2(vec2(vBp.y / 0.0012, eD94 / 0.02) + 411.0), 1.0 - smoothstep(0.001, 0.003, ePx94));
            float eSt94 = smoothstep(0.56, 0.7, bn2(vBp.xy / 0.012 + 421.0) * 0.7 + bn2(vBp.xy / 0.004 + 431.0) * 0.3)
              * (1.0 - eT94) * smoothstep(0.004, 0.012, eD94) * ${E.stain.toFixed(2)} * (1.0 - 0.6 * e138);
            vec3 eC94 = mix(${v3(E.bevelWorn)}, ${v3(E.bevelNew)}, eT94) * (0.88 + 0.24 * eBr94);
            eC94 = mix(eC94, ${v3(BLADE94.steel.scaleF0)} * 1.4, eSt94);
            eC94 = mix(eC94, mix(${v3(E.apexWorn)}, ${v3(E.apexNew)}, eT94), e94Ap);
            eC94 = mix(eC94, ${v3(BLADE94.steel.scaleF0)}, eChip94);
            diffuseColor.rgb = eC94;
            roughnessFactor = mix(mix(${E.roughBevel[0].toFixed(2)}, ${E.roughBevel[1].toFixed(2)}, eT94) + 0.08 * (eBr94 - 0.5), 0.62, eSt94);
            roughnessFactor = mix(roughnessFactor, mix(${E.roughApex[0].toFixed(2)}, ${E.roughApex[1].toFixed(2)}, eT94), e94Ap);
            roughnessFactor = mix(roughnessFactor, 0.66, eChip94);
          }
        }
        {
          float bkA = bkDbg(${MARKS_OFF}.0) ? 0.0 : uBlA.w;
          if (bkA > 0.002) {
            float bkF = (0.35 + 0.65 * bn2(vec2(vBp.x / 0.01, vBp.y / 0.06) + 231.0)) * smoothstep(0.27, 0.31, vBp.y);
            float bkC = smoothstep(1.0 - bkA * 1.2, 1.08 - bkA * 1.2, bkF);
            bkC46 = bkC;
            float bkFr = clamp(uBlF.w, 0.0, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(${v3(GRIME.blood.dry)}, ${v3(GRIME.blood.fresh)}, bkFr) * (1.0 - 0.4 * uBlD), bkC * 0.92);
            roughnessFactor = mix(roughnessFactor, mix(${GRIME.blood.dryRough.toFixed(2)}, ${GRIME.blood.freshRough.toFixed(2)}, bkFr), bkC);
            totalEmissiveRadiance *= 1.0 - 0.6 * bkC;
          }
          ${G72_GLSL(true, '1.0', '1.0', 'bkC46 = max(bkC46, g72C); totalEmissiveRadiance *= 1.0 - 0.6 * g72C;')}
          if (!bkDbg(${RAIN_OFF}.0) && uHkWet > 0.001) roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${GRIME.rain.bladeRough.toFixed(2)}), uHkWet * 0.8);
        }
        if (!o46) metalnessFactor *= 1.0 - bkC46; // no metal under the blood
        float e138On = (!o46 && uB138a.x > 0.5) ? 1.0 : 0.0;
        if (e138On > 0.5) {
          // (big pass 138, BLADE138) the hand-honed bevel: its normal fans along the length (the belly) and waves a
          // little, so the highlight sits on one stretch of the edge and travels as the blade or the camera turns
          float e138y = clamp((vBp.y - 0.56) / 0.33, -1.2, 1.2);
          float e138t = uB138d.x * e138y + uB138d.y * (bn2(vec2(vBp.y / 0.2, 2.0) + 905.0) - 0.5) * 2.0;
          vec3 e138a = vBy138 / max(length(vBy138), 1e-4);
          normal = normalize(normal + e138a * e138t);
        }
        #include <lights_physical_fragment>`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (!o46) {
          // (big pass 46) round the guard a little occluded; the shaded sky / ground reflection
          float eGz46 = (vBp.y - ${PASS46.steel.aoGuardY.toFixed(3)}) / ${PASS46.steel.aoGuardLen.toFixed(3)};
          float eAo46 = clamp(1.0 - ${PASS46.steel.aoGuard.toFixed(2)} * exp(-eGz46 * eGz46), 0.2, 1.0);
          reflectedLight.indirectSpecular *= eAo46;
          reflectedLight.indirectDiffuse *= eAo46;
          ${STEEL_ENV46('1.0 - bkC46', 'eAo46')}
          if (uB94On > 0.5) {
            // (big pass 94, BLADE94) the honing scratches scatter: the apex line takes the sky light from any angle
            // (x its F0, less in the sun's shadow), so the edge reads as a thin light line, not only at the glint
            vec3 eSky94 = vec3(0.45, 0.52, 0.55);
            #if NUM_HEMI_LIGHTS > 0
              eSky94 = hemisphereLights[0].skyColor;
            #endif
            eSky94 *= min(1.0, ${PASS46.steel.envCap.toFixed(2)} / max(dot(eSky94, vec3(0.3, 0.59, 0.11)), 1e-4));
            float eSun94 = 0.6;
            #if NUM_DIR_LIGHTS > 0 && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
              eSun94 = clamp(dot(directLight.color, vec3(0.3, 0.59, 0.11)) / max(dot(directionalLights[ NUM_DIR_LIGHTS - 1 ].color, vec3(0.3, 0.59, 0.11)), 1e-4), 0.0, 1.0);
            #endif
            reflectedLight.indirectSpecular += e94Ap * (1.0 - bkC46) * eAo46 * mix(${E.scatter[0].toFixed(2)}, ${E.scatter[1].toFixed(2)}, uB94T)
              * (0.45 + 0.55 * eSun94) * diffuseColor.rgb * eSky94 * (e138On > 0.5 ? uB138d.z : 1.0);
            #if NUM_DIR_LIGHTS > 0
              // ... and catches the sun as a thin line as the blade turns
              vec3 eV94 = normalize(vViewPosition);
              float eDh94 = clamp(dot(normal, normalize(directLight.direction + eV94)), 0.0, 1.0);
              float eDh2 = eDh94 * eDh94, eDh4 = eDh2 * eDh2, eDh8 = eDh4 * eDh4;
              reflectedLight.directSpecular += e94Ap * (1.0 - bkC46) * ${E.glint.toFixed(2)} * eDh8
                * clamp(dot(normal, directLight.direction), 0.0, 1.0) * directLight.color;
              // (big pass 138, BLADE138) the whole bevel's tight sun highlight (pow 90, x 3.9 to keep its energy),
              // widened by the normal's change a pixel
              if (e138On > 0.5) reflectedLight.directSpecular += (1.0 - bkC46) * uB138c.w * 3.9 * b138Lobe(eDh94, 90.0, b138Var(normal))
                * clamp(dot(normal, directLight.direction), 0.0, 1.0) * material.specularColor * directLight.color;
            #endif
          }
        }`);
    look226Blade(shader, PASS46.steel.shadeEnv);
  };
  e.customProgramCacheKey = () => 'bladeEdge138';
  e.needsUpdate = true;
}
export const DRAPE68 = {
  on: 1,
  beltY: 1.0, hemY: 0.34, ring: [0.17, 0.27],
  hz: 1.5, zeta: 0.38, air: 0.5, yK: 0.6, yMax: 0.03,
  hang: 0.55, hangMax: 1.1, max: 0.18,
  kickSwing: 1.1, kickDodge: 0.8, kickPlant: 0.25,
  wind: 4.0, windDir: [0.912, 0.41],
  flutter: 0.006, breathe: 0.0025,
  leg: { r: 0.1, top: 0.06 },
  hood: { hz: 3.2, zeta: 0.4, max: 0.035, tip: [0, 0.24, -0.12], y: [0.1, 0.27], z: [-0.12, 0.02] },
  shoulder: { hz: 4.5, zeta: 0.22, max: 0.004 },
  key: 1,
};
const DRAPE68_U = {
  uDr68D: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
  uDr68W: { value: new THREE.Vector4(0, 0, 1, 0) },
  uDr68LA: { value: [new THREE.Vector3(), new THREE.Vector3()] },
  uDr68LB: { value: [new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, -1, 0)] },
  uDr68LA0: { value: [new THREE.Vector3(), new THREE.Vector3()] },
  uDr68LB0: { value: [new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, -1, 0)] },
  uDr68H: { value: new THREE.Vector3() },
  uDr68C: { value: new THREE.Vector3() },
  uDr68S: { value: 0 },
};
const DR68_TMP = {
  qH: new THREE.Quaternion(), qc: new THREE.Quaternion(), qU: new THREE.Quaternion(),
  down: new THREE.Vector3(0, -1, 0), hipDown: new THREE.Vector3(),
  anchors: Array.from({ length: 8 }, () => new THREE.Vector3()), radials: Array.from({ length: 8 }, () => new THREE.Vector3()),
  B: new THREE.Vector3(), acc: new THREE.Vector3(), aS: new THREE.Vector3(), vA: new THREE.Vector3(), dv: new THREE.Vector3(),
  tmp: new THREE.Vector3(), ax: new THREE.Vector3(), ax0: new THREE.Vector3(), tipL: new THREE.Vector3(), a: new THREE.Vector3(),
  d: new THREE.Vector3(), inv: new THREE.Matrix4(), invHd: new THREE.Matrix4(),
};
const DR68_LEGS = ['LegL', 'LegR'];
export const GEAR79 = {
  on: 1,
  items: {
    pouch: { node: 'GearPouch', part: 'Hips', ang: 136, y: 0.05, gap: 0.012, L: 0.12, roll: 0.06, pitch: 0.08, flip: 0,
      hz: 1.8, zeta: 0.3, grav: 0.55, max: 0.38, inMax: 0.08, lift: 1.4, liftReal: 1.05, rough: 0.52, s: 1 },
    horn: { node: 'GearHorn', part: 'Hips', ang: 206, y: 0.03, gap: 0.03, L: 0.2, roll: -0.35, pitch: 0.12, flip: 1,
      hz: 1.1, zeta: 0.22, grav: 0.7, max: 0.5, inMax: 0.08, lift: 1.2, liftReal: 1.0, rough: 0.42, s: 1 },
    knife: { node: 'GearKnife', part: 'Hips', ang: 182, y: 0.07, gap: 0.01, L: 0.15, roll: 0.12, pitch: 0.05, flip: 0,
      hz: 2.4, zeta: 0.35, grav: 0.4, max: 0.3, inMax: 0.04, lift: 1.25, liftReal: 1.0, rough: 0.48, s: 1 },
    roll: { node: 'GearRoll', part: 'Torso', ang: 180, y: 0.13, gap: -0.03, L: 0.12, roll: 0, pitch: 0, flip: 0, foot: 0.5,
      hz: 3.0, zeta: 0.3, grav: 0.3, max: 0.07, inMax: 0.02, lift: 1.2, liftReal: 0.75, rough: 0.95, s: 0.74 },
  },
};
const G79_TMP = {
  P: new THREE.Vector3(), A: new THREE.Vector3(), q: new THREE.Quaternion(), qi: new THREE.Quaternion(),
  down: new THREE.Vector3(), wdown: new THREE.Vector3(0, -1, 0), vA: new THREE.Vector3(), acc: new THREE.Vector3(), b: new THREE.Vector3(),
};
const f4 = (v) => v.toFixed(4);
function drape68Glsl(kind, y0 = 0) {
  const D = DRAPE68;
  const head = `uniform vec3 uDr68D[8];
uniform vec4 uDr68W;
uniform vec3 uDr68LA[2];
uniform vec3 uDr68LB[2];
uniform vec3 uDr68LA0[2];
uniform vec3 uDr68LB0[2];
uniform vec3 uDr68H;
uniform vec3 uDr68C;
uniform float uDr68S;
`;
  if (kind === 'skirt') return head + `
float dr68W(float my) { float t = clamp((${f4(D.beltY)} - my) / ${f4(D.beltY - D.hemY)}, 0.0, 1.0); return t * t * (2.0 - t); }
vec3 dr68F(vec3 p) {
  float my = p.y + ${f4(y0)};
  float w = dr68W(my);
  float a = atan(p.x, -p.z);
  float fi = mod(a / 0.7853982 + 8.0, 8.0);
  int i0 = min(int(floor(fi)), 7);
  int i1 = i0 == 7 ? 0 : i0 + 1;
  float f = fract(fi); f = f * f * (3.0 - 2.0 * f);
  vec3 d = mix(uDr68C, mix(uDr68D[i0], uDr68D[i1], f), smoothstep(0.03, 0.09, length(p.xz)));
  vec3 rd = vec3(sin(a), 0.0, -cos(a));
  float fl = ${f4(D.flutter)} * (0.3 + uDr68W.x) * sin(a * 5.0 + my * 11.0 - uDr68W.y * 7.0)
    + ${f4(D.breathe)} * sin(uDr68W.y * 1.6);
  return (w * d + rd * (w * w * fl)) * uDr68W.z;
}
vec3 dr68Push(vec3 p, vec3 q) {
  vec3 o = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    vec3 A = uDr68LA[k];
    vec3 ab = uDr68LB[k] - A;
    vec3 A0 = uDr68LA0[k];
    vec3 ab0 = uDr68LB0[k] - A0;
    vec3 c0 = A0 + ab0 * clamp(dot(p - A0, ab0) / dot(ab0, ab0), 0.0, 1.0);
    vec3 c = A + ab * clamp(dot(q + o - A, ab) / dot(ab, ab), 0.0, 1.0);
    vec3 dv = q + o - c;
    float d = length(dv);
    float pen = max(0.0, ${f4(D.leg.r)} - d) - max(0.0, ${f4(D.leg.r)} - length(p - c0));
    if (pen > 0.0 && d > 1e-4) o += dv / d * pen;
  }
  return o * smoothstep(0.0, 0.06, dr68W(p.y + ${f4(y0)})) * uDr68W.z;
}
`;
  if (kind === 'hood') return head + `
vec3 dr68F(vec3 p) {
  float w = smoothstep(${f4(D.hood.y[0])}, ${f4(D.hood.y[1])}, p.y) * (1.0 - smoothstep(${f4(D.hood.z[0])}, ${f4(D.hood.z[1])}, p.z));
  return uDr68H * (w * w * uDr68W.z);
}
vec3 dr68Push(vec3 p, vec3 q) { return vec3(0.0); }
`;
  return head + `
vec3 dr68F(vec3 p) {
  vec3 a = p - vec3(0.12, 0.40, 0.0);
  vec3 b = p - vec3(-0.12, 0.40, 0.0);
  return vec3(0.0, uDr68S * (exp(-dot(a, a) / 0.0036) + exp(-dot(b, b) / 0.0036)) * uDr68W.z, 0.0);
}
vec3 dr68Push(vec3 p, vec3 q) { return vec3(0.0); }
`;
}
const DRAPE68_NORMAL = `#include <beginnormal_vertex>
  vec3 dr68 = vec3(0.0);
  if (uDr68W.z > 0.5) {
    vec3 dr68P = position;
    vec3 dr68D0 = dr68F(dr68P);
    vec3 dr68Jx = (dr68F(dr68P + vec3(0.006, 0.0, 0.0)) - dr68D0) / 0.006;
    vec3 dr68Jy = (dr68F(dr68P + vec3(0.0, 0.006, 0.0)) - dr68D0) / 0.006;
    vec3 dr68Jz = (dr68F(dr68P + vec3(0.0, 0.0, 0.006)) - dr68D0) / 0.006;
    objectNormal = normalize(objectNormal - vec3(dot(dr68Jx, objectNormal), dot(dr68Jy, objectNormal), dot(dr68Jz, objectNormal)));
    dr68 = dr68D0 + dr68Push(dr68P, dr68P + dr68D0);
  }`;
function drape68Inject(shader, kind, y0) {
  Object.assign(shader.uniforms, DRAPE68_U);
  shader.vertexShader = shader.vertexShader
    .replace('void main() {', `${drape68Glsl(kind, y0)}\nvoid main() {`)
    .replace('#include <beginnormal_vertex>', DRAPE68_NORMAL)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += dr68;');
}
function drape68Depth(kind, y0) {
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, DRAPE68_U);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `${drape68Glsl(kind, y0)}\nvoid main() {`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  { vec3 dr68D0 = dr68F(position); transformed += dr68D0 + dr68Push(position, position + dr68D0); }');
  };
  d.customProgramCacheKey = () => `dr68depth_${kind}_${f4(y0)}_k${DRAPE68.key}`;
  return d;
}
export const FACE173 = { lift: 1.0, rough: 0.62 };
export const FACE178 = { wetDark: 0.1, wetRough: 0.38, wetSheen: 0.12, lipRG: [2.5, 3.6], lipPull: 0.6, skinHue: [1.0, 0.52, 0.36] };
function face173(o) {
  for (const m of [o.material].flat()) {
    m.color.setScalar(FACE173.lift);
    m.roughness = FACE173.rough;
    m.metalness = 0;
    m.roughnessMap = null; m.metalnessMap = null;
    if (m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.sheen = 0; m.iridescence = 0; }
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uHood90 = HOOD90_U;
      shader.uniforms.uHkWet = WX_UNIFORMS.uWxWet;
      shader.uniforms.uHkSheen = WX_UNIFORMS.uWxSheen;
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'uniform float uHood90;\nvoid main() {')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  {
    float tip = smoothstep(${HOOD_TIP_Y[0].toFixed(3)}, ${HOOD_TIP_Y[1].toFixed(3)}, position.y);
    transformed += vec3(0.0, -${HOOD_TIP_DROP.toFixed(4)}, -${HOOD_TIP_BACK.toFixed(4)}) * tip * tip;
    if (uHood90 > 0.5) {
      float t90 = smoothstep(${HOOD90.tipY[0].toFixed(3)}, ${HOOD90.tipY[1].toFixed(3)}, position.y);
      transformed += ${v3(HOOD90.tip)} * t90 * t90;
    }
  }`);
      const F = FACE178;
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform float uHkWet;\nuniform vec3 uHkSheen;\nvoid main() {')
        .replace('#include <map_fragment>', `#include <map_fragment>
  {
    // (LEATHER178) lips toward the skin's hue (luminance kept)
    vec3 fc = diffuseColor.rgb;
    float fl = dot(fc, vec3(0.3, 0.59, 0.11));
    float lip = smoothstep(${F.lipRG[0].toFixed(2)}, ${F.lipRG[1].toFixed(2)}, fc.r / max(fc.g, 1e-4));
    const vec3 SKH = ${v3(F.skinHue)};
    diffuseColor.rgb = mix(fc, SKH * (fl / dot(SKH, vec3(0.3, 0.59, 0.11))), lip * ${F.lipPull.toFixed(2)});
  }`)
        .replace('#include <lights_physical_fragment>', `
  if (uHkWet > 0.001) {
    // (LEATHER178) a light rain wetness on the face
    float fw = clamp(uHkWet, 0.0, 1.0);
    diffuseColor.rgb *= 1.0 - ${F.wetDark.toFixed(2)} * fw;
    roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${F.wetRough.toFixed(2)}), fw);
    float fF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);
    totalEmissiveRadiance += uHkSheen * fF * fw * ${F.wetSheen.toFixed(2)};
  }
#include <lights_physical_fragment>`);
    };
    m.customProgramCacheKey = () => 'face173w178';
    m.needsUpdate = true;
  }
}
export const REAL178 = { on: 1, lift: 1.15, woolLift: 1.7, sat: 0.8, value: 0.92, rough: [0.56, 0.78], woolRough: 0.93,
  scarfRough: 0.95, scarfSat: 0.6, fuzz: 0.35, leatherRG: [1.12, 1.35], scarfRG: [3.4, 4.6], dbg: 0 };
const R178_U = { uR178a: { value: new THREE.Vector4() }, uR178b: { value: new THREE.Vector4() }, uR178c: { value: new THREE.Vector4() } };
function r178Sync() {
  const R = REAL178, n = (v, d) => (Number.isFinite(+v) ? +v : d);
  R178_U.uR178a.value.set(n(R.lift, 1), n(R.sat, 0.8), n(R.value, 0.92), n(R.woolRough, 0.93));
  R178_U.uR178b.value.set(n(R.rough[0], 0.56), n(R.rough[1], 0.78), n(R.fuzz, 0.35), n(R.dbg, 0));
  R178_U.uR178c.value.set(n(R.woolLift, 1), n(R.scarfSat, 1), 0, 0);
}
r178Sync();
if (typeof window !== 'undefined') {
  try { if (new URLSearchParams(window.location.search).get('real178') === '0') REAL178.on = 0; } catch (e) {   }
  window.__real178 = (v) => {
    if (v && typeof v === 'object') Object.assign(REAL178, v);
    r178Sync();
    return { ...REAL178 };
  };
}
const H288_BAKE = typeof location === 'undefined' || hunter288On(location.search);
HUNTER288.on = H288_BAKE;
const H288_U = { uH288a: { value: new THREE.Vector4() }, uH288b: { value: new THREE.Vector4() }, uH288c: { value: new THREE.Vector4() },
  uH288d: { value: new THREE.Vector4() }, uH288e: { value: new THREE.Vector4() } };
function h288Sync() {
  const P = pack288(HUNTER288, H288_BAKE);
  H288_U.uH288a.value.fromArray(P.a); H288_U.uH288b.value.fromArray(P.b); H288_U.uH288c.value.fromArray(P.c);
  H288_U.uH288d.value.fromArray(P.d); H288_U.uH288e.value.fromArray(P.e);
}
h288Sync();
if (typeof window !== 'undefined') {
  window.__hunter288 = Object.assign((v) => {
    if (v && typeof v === 'object') Object.assign(HUNTER288, v);
    else if (v !== undefined) HUNTER288.on = !!v && H288_BAKE;
    h288Sync();
    return { ...HUNTER288 };
  }, { table: HUNTER288, compiled: H288_BAKE });
}
const H288_DECL = H288_BAKE ? '\n        uniform vec4 uH288a; uniform vec4 uH288b; uniform vec4 uH288c; uniform vec4 uH288d; uniform vec4 uH288e;' : '';
const H288_LIGHT = !H288_BAKE ? '' : `
        if (uH288a.x > 0.5) {
          const vec3 h288Lw = vec3(0.3, 0.59, 0.11);
          vec3 h288Ng = normalize(vNormal);
          #ifdef DOUBLE_SIDED
            h288Ng *= faceDirection;
          #endif
          float h288Cl = clamp(cloth, 0.0, 1.0), h288Le = clamp(leather, 0.0, 1.0), h288Sc = clamp(scarf, 0.0, 1.0);
          float h288Hd = mkIs(7.0), h288Lg = clamp(mkIs(5.0) + mkIs(6.0), 0.0, 1.0);
          // faces the sun does not reach (in a shadow, or turned from it); under a weak sun every face
          float h288Sh = 1.0, h288Sun = 0.0, h288Day = 0.0;
          vec3 h288Sc3 = vec3(1.0);
          #if NUM_DIR_LIGHTS > 0
          {
            h288Sc3 = directionalLights[ NUM_DIR_LIGHTS - 1 ].color;
            h288Sun = dot(h288Sc3, h288Lw);
            h288Day = clamp(h288Sun / 2.0, 0.0, 1.0);
            float h288Vis = clamp(dot(directLight.color, h288Lw) / max(h288Sun, 1e-4), 0.0, 1.0);
            h288Sh = 1.0 - h288Vis * smoothstep(${SUN_FACE_GATE[0].toFixed(2)}, ${SUN_FACE_GATE[1].toFixed(2)}, dot(h288Ng, directionalLights[ NUM_DIR_LIGHTS - 1 ].direction));
            h288Sh = mix(1.0, h288Sh, h288Day);
            h288Sc3 /= max(h288Sun, 1e-4);
          }
          #endif
          // the lift by part and class (the classes sum to 1), only while the texel is still dark; a share of it
          // (night) under the moon, so the night stays the night and the fire in his hand is the light that reads
          float h288K = h288Cl * mix(mix(uH288a.y, uH288a.w, h288Lg), uH288a.z, h288Hd) + h288Le * uH288b.x + h288Sc * uH288b.y;
          h288K = 1.0 + (h288K - 1.0) * mix(uH288e.y, 1.0, h288Day);
          float h288L0 = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, h288Lw);
          // (the hood's sunlit crown takes none: it is the brightest cloth on him already, and the hood sits a step under the coat)
          float h288W = mix(uH288b.z * (1.0 - h288Hd * h288Cl), 1.0, h288Sh) * (1.0 - smoothstep(uH288c.x, uH288c.y, h288L0));
          reflectedLight.indirectDiffuse *= 1.0 + (h288K - 1.0) * h288W;
          // the fill that follows the sun (light off the sunlit ground and scene around him), by the part's lift
          reflectedLight.indirectDiffuse += diffuseColor.rgb * RECIPROCAL_PI * mix(vec3(1.0), h288Sc3, uH288e.x)
            * (uH288b.w * h288Sun * h288Sh * h288W * clamp((h288K - 1.0) / max(uH288a.y - 1.0, 1e-3), 0.0, 2.0));
          {
            // the ambient's hue held to the texel's own chroma (cloth and leather); the sun and the fire keep theirs
            vec3 h288D = max(reflectedLight.indirectDiffuse, vec3(0.0));
            vec3 h288T = max(mix(vec3(1.0), diffuseColor.rgb / max(dot(diffuseColor.rgb, h288Lw), 1e-4), uH288c.z), vec3(0.02));
            h288T /= max(dot(h288T, h288Lw), 1e-4);
            reflectedLight.indirectDiffuse = mix(h288D, h288T * dot(h288D, h288Lw), uH288c.w * (h288Cl + h288Le) * h288W);
          }
          #if NUM_POINT_LIGHTS > 0
          {
            // firelight (torch, lantern, camp fire): wrapped past the terminator through the nap, and on the
            // silhouette of the light's own side; capped
            float h288Rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), uH288d.z);
            vec3 h288Tip = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, h288Lw)), 0.4);
            vec3 h288F = vec3(0.0);
            IncidentLight h288Pl;
            for (int h288i = 0; h288i < NUM_POINT_LIGHTS; h288i++) {
              getPointLightInfo(pointLights[h288i], geometryPosition, h288Pl);
              float h288Nl = dot(normal, h288Pl.direction);
              float h288Wr = clamp((h288Nl + ${HUNTER288.wrapW.toFixed(2)}) / ${(1 + HUNTER288.wrapW).toFixed(2)}, 0.0, 1.0);
              h288F += h288Pl.color * (uH288d.x * max(h288Wr * h288Wr - clamp(h288Nl, 0.0, 1.0), 0.0) * diffuseColor.rgb
                + uH288d.y * h288Rim * clamp((h288Nl + 0.9) / 1.9, 0.0, 1.0) * h288Tip);
            }
            h288F *= RECIPROCAL_PI;
            reflectedLight.directDiffuse += h288F * min(1.0, uH288d.w / max(dot(h288F, h288Lw), 1e-5));
          }
          #endif
        }`;
function real178(m, head) {
  const R = REAL178;
  m.color.setScalar(1);
  m.metalness = 0;
  m.bumpMap = null;
  m.roughnessMap = null; m.metalnessMap = null;
  if (m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.sheen = 0; m.iridescence = 0; }
  const dr = m.userData.dr68 || '', drY0 = m.userData.dr68Y0 || 0;
  m.onBeforeCompile = (shader) => {
    const mk = m.userData.mk || { part: 0, off: [0, 0, 0] };
    for (const [k, u] of Object.entries(MARKS_U)) shader.uniforms[k] = u;
    Object.assign(shader.uniforms, R178_U);
    if (H288_BAKE) Object.assign(shader.uniforms, H288_U);
    shader.uniforms.uMk0 = { value: new THREE.Vector3(...mk.off) };
    shader.uniforms.uMkPart = { value: mk.part };
    shader.uniforms.uCoatDbg = coatDbgU;
    shader.uniforms.uHood90 = HOOD90_U;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'uniform vec3 uMk0;\nuniform float uHood90;\nvarying vec3 vMk;\nvarying vec3 vMkN;\nvoid main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vMk = position + uMk0;
  vMkN = normal;${head ? `
  {
    // the hood's crown slumps as before (the face under it follows the same numbers: face173)
    float tip = smoothstep(${HOOD_TIP_Y[0].toFixed(3)}, ${HOOD_TIP_Y[1].toFixed(3)}, position.y);
    transformed += vec3(0.0, -${HOOD_TIP_DROP.toFixed(4)}, -${HOOD_TIP_BACK.toFixed(4)}) * tip * tip;
    if (uHood90 > 0.5) {
      float t90 = smoothstep(${HOOD90.tipY[0].toFixed(3)}, ${HOOD90.tipY[1].toFixed(3)}, position.y);
      transformed += ${v3(HOOD90.tip)} * t90 * t90;
    }
  }` : ''}`);
    if (dr) drape68Inject(shader, dr, drY0);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `
        uniform float uCoatDbg;
        uniform vec4 uR178a; uniform vec4 uR178b; uniform vec4 uR178c;${H288_DECL}
        bool cdb(float b) { return mod(floor(uCoatDbg / b + 0.5 / b), 2.0) > 0.5; }
        float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
        ${MARKS_DECL}
        void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 r178t = diffuseColor.rgb;
        float r178rg = r178t.r / max(r178t.g, 1e-4);
        float scarf = smoothstep(${R.scarfRG[0].toFixed(2)}, ${R.scarfRG[1].toFixed(2)}, r178rg);
        float leather = (1.0 - scarf) * smoothstep(${R.leatherRG[0].toFixed(2)}, ${R.leatherRG[1].toFixed(2)}, r178rg)
          * smoothstep(0.95, 1.2, r178t.g / max(r178t.b, 1e-4));
        float cloth = clamp(1.0 - scarf - leather, 0.0, 1.0);
        float coatWet = 0.0;
        float r178l = dot(r178t, vec3(0.3, 0.59, 0.11));
        // the texel against its ~2 cm surroundings: scuffs / worn crowns lighter, oiled grain and creases darker
        float r178lb = dot(textureLod(map, vMapUv, 4.0).rgb, vec3(0.3, 0.59, 0.11));
        float r178v = clamp(r178l / max(r178lb, 1e-4), 0.5, 1.6);
        vec3 r178lc = mix(vec3(r178l), r178t, uR178a.y) * uR178a.z;
        vec3 r178sc = mix(vec3(r178l), r178t, uR178c.y);
        diffuseColor.rgb = (mix(r178t, r178lc, leather) * (1.0 + (uR178c.x - 1.0) * cloth) * (1.0 - scarf) + r178sc * scarf) * uR178a.x;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = uR178a.w;
        roughnessFactor = mix(roughnessFactor, ${R.scarfRough.toFixed(2)}, scarf);
        roughnessFactor = mix(roughnessFactor, mix(uR178b.x, uR178b.y, smoothstep(0.85, 1.25, r178v)), leather);`)
      .replace('#include <lights_physical_fragment>', `${MARKS_GLSL()}\n#include <lights_physical_fragment>`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>${H288_LIGHT}
        {
          // the wool's fibre fuzz at grazing angles (the lit diffuse, so it never glows in the dark); flat when wet
          float r178nv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          float r178f = 1.0 + uR178b.z * clamp(cloth + scarf, 0.0, 1.0) * pow(1.0 - r178nv, 3.0) * (1.0 - clamp(coatWet, 0.0, 1.0));
          reflectedLight.indirectDiffuse *= r178f;
          reflectedLight.directDiffuse *= mix(1.0, r178f, 0.5);
          if (uR178b.w > 0.5) {
            reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);
            reflectedLight.indirectDiffuse = vec3(leather, cloth, scarf) * 0.5;
            totalEmissiveRadiance = vec3(0.0);
          }
        }`);
  };
  m.customProgramCacheKey = () => `real178_${head ? 'h' : 'b'}${dr ? `_dr68${dr}${f4(drY0)}k${DRAPE68.key}` : ''}${H288_BAKE ? '_h288' : ''}`; 
  m.needsUpdate = true;
}
function clothAndLeather(m, hood = false, coatY0 = null, hand = false, sp0 = null, arm = false, leg = false, hoodBox = null) {
  const coat = coatY0 !== null;
  const pale = hood || hand || (arm && !!sp0);
  const hard = pale && !hood;
  const boots = leg && !!sp0;
  const shoulder = !!sp0 && !hood && !hand && !boots;
  const hb = hoodBox || { min: [-0.15, -0.06, -0.16], size: [0.3, 0.34, 0.28] };
  m.bumpMap = m.map;
  m.bumpScale = coat ? COAT_PAINT_BUMP : 2.2;
  m.metalness = 0;
  if (hood && m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.sheen = 0; m.iridescence = 0; }
  if ((coat || (arm && sp0)) && m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.sheen = 0; m.iridescence = 0; }
  m.onBeforeCompile = (shader) => {
    const mk = m.userData.mk || { part: 0, off: [0, 0, 0] };
    for (const [k, u] of Object.entries(MARKS_U)) shader.uniforms[k] = u;
    shader.uniforms.uMk0 = { value: new THREE.Vector3(...mk.off) };
    shader.uniforms.uMkPart = { value: mk.part };
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'uniform vec3 uMk0;\nvarying vec3 vMk;\nvarying vec3 vMkN;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vMk = position + uMk0;\n  vMkN = normal;');
    if (hood) shader.vertexShader = shader.vertexShader
      .replace('void main() {', `varying vec3 vHp;\nuniform float uHood90;\n${HOOD90_FN()}\nvoid main() {`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vHp = position;
  if (uHood90 > 0.5) {
    // (big pass 90, HOOD90) the big back folds ripple the outline; the peak slumps a little to one side
    transformed += normal * ${HOOD90.vDepth.toFixed(4)} * hood90H(position);
    float t90 = smoothstep(${HOOD90.tipY[0].toFixed(3)}, ${HOOD90.tipY[1].toFixed(3)}, position.y);
    transformed += ${v3(HOOD90.tip)} * t90 * t90;
  }
  {
    // v20: the back's big folds ripple the outline (same spacing / lean as the drape), and the pointed
    // crown slumps down and back. The fragment side keeps the rest position (vHp).
    vec3 p = position;
    float bk = 1.0 - smoothstep(-0.04, 0.02, p.z);
    float per = mix(${HOOD_DRAPE_PER[1].toFixed(3)}, ${HOOD_DRAPE_PER[0].toFixed(3)}, smoothstep(0.0, 0.2, p.y));
    float sx = p.x / sqrt(p.x * p.x + 0.0009);
    float px2 = p.x - sx * ${HOOD_DRAPE_LEAN.toFixed(2)} * max(0.0, 0.2 - p.y);
    float rk = px2 / per + 0.2 + 0.25 * sin(p.y * 9.0 + 1.3);
    float rip = sin(rk * 6.2832) * bk * smoothstep(-0.02, 0.04, p.y) * (1.0 - smoothstep(${HOOD_DRAPE_TOP[0].toFixed(3)}, ${HOOD_DRAPE_TOP[1].toFixed(3)}, p.y))
      * (1.0 - exp(-p.x * p.x / 0.0002));
    transformed += normal * ${HOOD_RIPPLE.toFixed(4)} * rip;
    float tip = smoothstep(${HOOD_TIP_Y[0].toFixed(3)}, ${HOOD_TIP_Y[1].toFixed(3)}, p.y);
    transformed += vec3(0.0, -${HOOD_TIP_DROP.toFixed(4)}, -${HOOD_TIP_BACK.toFixed(4)}) * tip * tip;
  }`);
    if (pale) shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vPp;\nvarying vec3 vPn;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vPp = position;\n  vPn = normal;');
    if (boots) shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vLn;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLn = normal;');
    if (coat) shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'attribute float coatHem;\nvarying vec3 vCp;\nvarying float vHem;\nvoid main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  vCp = position + vec3(0.0, ${coatY0.toFixed(4)}, 0.0);\n  vHem = coatHem;
  {
    // c4: the lower back ripples in and out with the drape (along the normals), growing toward the hem, so
    // the hem's outline waves; the fragment side keeps the rest position (vCp)
    vec3 p = vCp;
    float bk = (1.0 - smoothstep(0.9, 1.4, abs(atan(p.x, -p.z)))) * (1.0 - smoothstep(${(COAT_BELT_Y - 0.15).toFixed(3)}, ${(COAT_BELT_Y - 0.03).toFixed(3)}, p.y));
    float g = 1.0 - smoothstep(0.0, ${COAT_RIPPLE_H.toFixed(3)}, max(coatHem, 0.0));
    float per = mix(${COAT_DRAPE_PER[0].toFixed(3)}, ${COAT_DRAPE_PER[1].toFixed(3)}, 1.0 - smoothstep(0.55, 1.05, p.y));
    float rk = p.x / per + 0.35 * sin(p.y * 7.0 + 0.4) + 0.2 * sin(p.x * 17.0);
    transformed += normal * ${COAT_RIPPLE.toFixed(4)} * sin(rk * 6.2832) * bk * g * (1.0 - exp(-p.x * p.x / 0.0003));
  }`);
    if (sp0) shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vSp;\nvoid main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n  vSp = position + ${v3(sp0)};`);
    if (m.userData.dr68) drape68Inject(shader, m.userData.dr68, m.userData.dr68Y0 || 0);
    shader.uniforms.uCoatDbg = coatDbgU;
    shader.uniforms.uRim83 = WX_UNIFORMS.uRim83;
    shader.uniforms.uHood90 = HOOD90_U;
    shader.uniforms.uCoat92 = COAT92_U;
    shader.uniforms.uWeave112 = WEAVE112_U;
    Object.assign(shader.uniforms, C141_U);
    if (H145_BAKE) Object.assign(shader.uniforms, H145_U);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `
        uniform float uCoatDbg;
        uniform vec4 uRim83;
        uniform float uHood90;
        uniform float uCoat92;
        uniform float uWeave112;
        uniform vec4 uC141a; uniform vec4 uC141b; uniform vec4 uC141c; uniform vec4 uC141d; uniform vec4 uC141e;
        ${H145_DECL}
        bool cdb(float b) { return mod(floor(uCoatDbg / b + 0.5 / b), 2.0) > 0.5; }
        float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
        ${hood || coat || (arm && sp0) ? WEAVE112_GLSL() : ''}
        ${hood ? HOOD_GLSL : ''}
        ${hood ? HOOD90_FN() : ''}
        ${coat ? COAT_GLSL : ''}
        ${WOOL_GLSL}
        ${pale ? PALE_GLSL : ''}
        ${sp0 ? SCARF_GLSL(!hood && !coat) : ''}
        ${shoulder ? SHOULDER_GLSL : ''}
        ${boots ? `varying vec3 vLn;
        // g1: value noise on the leg's surface (projected along the rest normal's dominant side axis), so
        // patterns that go round the leg have no seam where an azimuth would wrap
        float legN(vec3 p, vec3 n, float s) { return mix(vnoise(p.zy / s + 37.0), vnoise(p.xy / s), smoothstep(0.35, 0.65, abs(n.z))); }` : ''}
        void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 tc = diffuseColor.rgb;
        float lum = dot(tc, vec3(0.3, 0.59, 0.11));
        // (linear light: ratios are wider than in the sRGB image; scarf r/g ~10, leather ~1.3-1.7, teal ~0.45)
        float scarf = smoothstep(2.4, 3.6, tc.r / max(tc.g, 1e-3));
        float leather = (1.0 - scarf) * smoothstep(1.08, 1.25, tc.r / max(tc.g, 1e-3)) * smoothstep(1.05, 1.2, tc.g / max(tc.b, 1e-3))
          * (1.0 - smoothstep(0.55, 0.8, lum)); // skin is brighter than any leather
        float cloth = clamp(1.0 - scarf - leather, 0.0, 1.0) * (1.0 - smoothstep(0.55, 0.8, lum));
        // mask / glove: the pale texels of this part (unlifted sRGB above ~125-160), taken out of cloth and leather
        float pale = ${pale ? '(1.0 - scarf) * smoothstep(0.2, 0.35, dot(sampledDiffuseColor.rgb, vec3(0.3, 0.59, 0.11)))' : '0.0'};
        ${hood ? `
        {
          // the mask only: unsaturated (not the scarf, not tinted cloth), in front of the face opening's back
          // (z > ~0.02 m) and above the scarf knot at the neck
          vec3 sc = sampledDiffuseColor.rgb;
          float sat = (max(sc.r, max(sc.g, sc.b)) - min(sc.r, min(sc.g, sc.b))) / max(max(sc.r, max(sc.g, sc.b)), 1e-3);
          pale *= (1.0 - smoothstep(0.35, 0.55, sat)) * smoothstep(0.0, 0.04, vPp.z) * smoothstep(-0.08, -0.03, vPp.y)
            * (1.0 - smoothstep(0.19, 0.23, vPp.y));            // (hood pass, 11:35: not on the crown; was no top limit)
          // (hood pass, 11:35) the hood wool regardless of brightness: behind the face opening, teal / grey hue
          // (r/g under ~1), not the scarf or the mask. The brightness cut dropped the crown's bright paint out
          // of the wool (it kept the GLB roughness, full specular and the baked highlight). (was: cloth only)
          cloth = max(cloth, (1.0 - scarf) * (1.0 - pale) * (1.0 - smoothstep(0.9, 1.05, tc.r / max(tc.g, 1e-3)))
            * (1.0 - smoothstep(0.05, 0.08, vPp.z)) * smoothstep(-0.05, -0.02, vPp.y));
        }` : ''}
        ${arm && sp0 ? `
        // the bracer: unsaturated pale paint on the forearm, below the shoulder leather
        pale = (1.0 - scarf) * paleCov(sampledDiffuseColor.rgb) * (1.0 - smoothstep(${(HL_FOREARM_TOP - 0.04).toFixed(3)}, ${(HL_FOREARM_TOP + 0.04).toFixed(3)}, vSp.y));` : ''}
        cloth *= 1.0 - pale;
        leather *= 1.0 - pale;
        // the shoulder leather: its hue (no brightness cut: the bright ochre paint must not drop out) in the
        // shoulder box, taken out of the cloth so the coat's finish skips it
        float sh = 0.0, shEdge = 0.0, shOil = 0.0, shRim = 0.0, shL = 0.0, shTop = 0.0, shPeb = 0.0; // (b1: shPeb, the pebble grain for the roughness)
        float shBev22 = 0.0;                                    // p22: the leather's worn bevel (HUNTER_READ)
        float coatNap = 0.0;                                    // b1: the twill / heather breakup of the wool's fuzz rim (-0.5 .. 0.5)
        // p39 (PASS39): the weave's relief as a true slope for perturbNormalArb (height change a pixel / metres
        // a pixel), the metres a pixel on screen x / y, and the leather's burnished-edge mask
        vec2 wvDH = vec2(0.0);
        vec2 wvPx = max(vec2(length(dFdx(vViewPosition)), length(dFdy(vViewPosition))), vec2(1e-5));
        float w112 = 0.0, w112M = 0.0;                          // (big pass 112) the homespun weave value and its cloth mask (roughness)
        float shBurn39 = 0.0;
        // (big pass 63, CLOTH63) pass switch, leather mask / oil, the strap scuff line and stitch-row mean
        float c63 = 0.0, c63L = 0.0, c63Oil = 0.0, c63Scuff = 0.0, c63Row = 0.0;
        // (big pass 141, COAT141) the switch, the switch x the read-distance ramp (metres a pixel across the view
        // ray: the smaller screen axis), the leather mask / scuff, the pauldron's lame shadow / lip / rubbed top /
        // patches, the hood wool's dyed base luminance
        float c141On = uC141a.x;
        float c141F = c141On * smoothstep(${COAT141.far[0].toFixed(4)}, ${COAT141.far[1].toFixed(4)}, min(wvPx.x, wvPx.y));
        float c141L = 0.0, c141Sc = 0.0, c141Lame = 0.0, c141Lip = 0.0, c141Top = 0.0, c141Patch = 0.5, c141H0 = 1.0;
        ${shoulder ? `
        sh = (1.0 - scarf) * shHue(tc) * smoothstep(0.14, 0.19, abs(vSp.x)) * (1.0 - smoothstep(0.47, 0.52, abs(vSp.x)))
          * smoothstep(1.18, 1.24, vSp.y) * (1.0 - smoothstep(1.56, 1.62, vSp.y));
        sh *= 1.0 - pale;
        leather = max(leather, sh);
        cloth *= 1.0 - sh;
        vec3 shGrad = vec3(0.0);` : ''}
        ${coat ? `
        // the back and sides of the coat (not its front), above the hem, below the hood's drape
        float cphi = atan(vCp.x, -vCp.z);
        float coat = cloth * (1.0 - smoothstep(1.7, 2.2, abs(cphi))) * smoothstep(-0.03, -0.005, vHem)
          * (1.0 - smoothstep(1.36, 1.44, vCp.y));` : 'const float coat = 0.0;'}
        // In the atlas a texel is ~1.2 mm of coat, and at the play camera a pixel covers 2-4 texels. Uneven
        // hand-dyed wool (~8 cm and ~2.5 cm blotches, thread-wise streaks) reads there; the plain weave (~5 mm, threads ~2.5 mm) shows when the camera is close and fades out
        // once a pixel covers more than half a thread, so it never shimmers.
        vec2 tx = vMapUv * 2048.0;
        float mott = vnoise(tx / 64.0) * 0.5 + vnoise(tx / 20.0 + 17.0) * 0.3 + vnoise(vec2(tx.x / 5.0, tx.y / 48.0) + 41.0) * 0.2;
        float foot = length(fwidth(tx));
        vec2 w = abs(fract(tx / 4.0) - 0.5) * 2.0;
        float weave = (mod(floor(tx.x / 4.0) + floor(tx.y / 4.0), 2.0) < 0.5 ? w.y : w.x);
        weave = (1.0 - weave * weave) * (1.0 - smoothstep(1.2, 2.4, foot));
        diffuseColor.rgb *= 1.0 + cloth * ((mott - 0.5) * 0.55 + (weave - 0.6) * 0.22 * (1.0 - coat)); // the coat has its twill below; the scarf has its own wool below
        // Leather: worn, lighter edges where a strap, belt or shoulder piece meets the cloth beside it, and a
        // grain of small dark pores.
        // (p39: off unless 'noburnish': screen-space, it lit a crawling pale outline round every leather piece)
        float edge = clamp(fwidth(leather) * 2.5, 0.0, 1.0) * step(0.3, leather) * ((cdb(512.0) || !cdb(1048576.0)) ? 0.0 : 1.0);
        diffuseColor.rgb *= 1.0 + edge * 0.7 - leather * (vnoise(tx / 3.0) - 0.5) * 0.25;
        {
          // s2: weathered slate wool at ~0.1 luminance (see CLOTH_LUM); straps / belt darker and warmer
          float cl0 = max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-4);
          ${coat || (arm && sp0) ? `
          // c3 (coat / sleeves): the remap on the ~4 cm blurred paint, the paint's local variation (and the
          // mottle above) put back on top at full strength, so the clamp no longer flattens it
          float cb0 = max(dot(textureLod(map, vMapUv, ${CLOTH_DETAIL_LOD.toFixed(1)}).rgb * diffuse, vec3(0.3, 0.59, 0.11)), 1e-4);
          if (cdb(256.0)) cb0 = cl0; // d1 debug: no coarse-mip remap
          float tl = clamp(${CLOTH_LUM.toFixed(3)} * pow(cb0 / ${CLOTH_REF.toFixed(3)}, ${CLOTH_CONTRAST.toFixed(2)}), ${CLOTH_LUM_RANGE[0].toFixed(3)}, ${CLOTH_LUM_RANGE[1].toFixed(3)});
          tl = clamp(tl * pow(clamp(cl0 / cb0, 0.5, 2.0), ${CLOTH_DETAIL.toFixed(2)}), 0.03, 0.15);` : `
          float tl = clamp(${CLOTH_LUM.toFixed(3)} * pow(cl0 / ${CLOTH_REF.toFixed(3)}, ${CLOTH_CONTRAST.toFixed(2)}), ${CLOTH_LUM_RANGE[0].toFixed(3)}, ${CLOTH_LUM_RANGE[1].toFixed(3)});`}
          const vec3 CHUE = ${v3(CLOTH_HUE)};
          vec3 fcl = mix(diffuseColor.rgb * (tl / cl0), CHUE * (tl / dot(CHUE, vec3(0.3, 0.59, 0.11))), ${CLOTH_HUE_MATCH.toFixed(2)});
          diffuseColor.rgb = mix(diffuseColor.rgb, fcl, cloth);
          // L1: straps / belt pulled to a warm brown, a step darker (luminance kept x LEATHER_VALUE)
          const vec3 LHUE = ${v3(LEATHER_HUE)};
          float ll0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          vec3 lcl = mix(diffuseColor.rgb, LHUE * (ll0 / dot(LHUE, vec3(0.3, 0.59, 0.11))), ${LEATHER_HUE_MATCH.toFixed(2)}) * ${LEATHER_VALUE.toFixed(2)};
          diffuseColor.rgb = mix(diffuseColor.rgb, lcl, leather * (1.0 - sh));
          ${coat || (arm && sp0) ? `
          // b1 (COAT_WOOL): the coat / sleeve wool a drab slate, darker (the paint's local variation kept as value)
          const vec3 WHUE = ${v3(COAT_WOOL.hue)};
          float wl0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          vec3 wcl = mix(diffuseColor.rgb, WHUE * (wl0 / ${lumOf(COAT_WOOL.hue).toFixed(4)}), ${COAT_WOOL.match.toFixed(2)}) * ${COAT_WOOL.value.toFixed(2)};
          diffuseColor.rgb = mix(diffuseColor.rgb, wcl, cloth);` : ''}
        }
        ${arm && sp0 ? `
        {
          // c3: the sleeve wool: the coat's coarse twill mottle (two octaves, each faded by its own size) and a
          // rubbed, lighter cuff just above the bracer with a stitch line kept to >= ~1 px
          float spx = length(fwidth(vSp));
          vec2 sdg = vec2(vSp.x + vSp.z + vSp.y, vSp.x + vSp.z - vSp.y) * 0.7071;
          float stm = (vnoise(vec2(sdg.x / 0.01, sdg.y / 0.045) + 261.0) - 0.5) * (1.0 - smoothstep(0.006, 0.011, spx))
            + (vnoise(vec2(sdg.x / 0.03, sdg.y / 0.13) + 281.0) - 0.5) * 0.9
              * (1.0 - smoothstep(${COAT_TWILL_FADE[0].toFixed(4)}, ${COAT_TWILL_FADE[1].toFixed(4)}, spx));
          float cuff = smoothstep(${(HL_FOREARM_TOP - 0.01).toFixed(3)}, ${HL_FOREARM_TOP.toFixed(3)}, vSp.y)
            * (1.0 - smoothstep(${(HL_FOREARM_TOP + 0.025).toFixed(3)}, ${(HL_FOREARM_TOP + 0.045).toFixed(3)}, vSp.y))
            * (0.55 + 0.45 * vnoise(vec2((vSp.x + vSp.z) / 0.03, 9.0) + 361.0));
          float csw = max(0.0015, spx * 0.8);
          float csd = (vSp.y - ${(HL_FOREARM_TOP + 0.03).toFixed(3)}) / csw;
          float cst = exp(-csd * csd) * min(1.0, 0.003 / csw);
          // b1 (COAT_TWILL_READ): the coat's readable twill on the sleeves too (diagonal wales, wavering)
          float stp = sdg.x / ${COAT_TWILL_READ.per.toFixed(4)} + (vnoise(sdg / 0.05 + 811.0) - 0.5) * ${COAT_TWILL_READ.wander.toFixed(2)};
          float stf = 1.0 - smoothstep(${COAT_TWILL_READ.fade[0].toFixed(2)}, ${COAT_TWILL_READ.fade[1].toFixed(2)}, length(vec2(dFdx(stp), dFdy(stp))));
          float stw = sin(stp * 6.2832) * stf * (0.65 + 0.7 * vnoise(sdg / 0.03 + 829.0));
          coatNap = clamp(stw * 0.4 + stm * 0.6, -0.5, 0.5);
          diffuseColor.rgb *= max(0.3, 1.0 + cloth * (stm * ${COAT_TWILL_MOTTLE.toFixed(2)} - cst * ${(SLEEVE_CUFF * 0.5).toFixed(2)} + stw * ${COAT_TWILL_READ.amp.toFixed(2)}));
          // p39: the sleeve twill's wales as relief (true slope, faded with the wales)
          wvDH += cloth * (cdb(524288.0) ? 0.0 : 1.0) * ${(2 * Math.PI * PASS39.twillRelief).toFixed(6)} * cos(stp * 6.2832) * stf * vec2(dFdx(stp), dFdy(stp)) / wvPx;
          {
            // (big pass 112, WEAVE112) the homespun read-scale weave on the sleeve wool too
            float w112k = step(0.5, uWeave112);
            float wv112 = w112Weave(vec2((vSp.x + vSp.z) * 0.7071, vSp.y), spx, 1401.0);
            diffuseColor.rgb *= max(0.3, 1.0 + cloth * w112k * wv112 * ${(WEAVE112.amp * WEAVE112.sleeveAmp).toFixed(3)});
            wvDH += cloth * w112k * ${WEAVE112.relief.toFixed(5)} * vec2(dFdx(wv112), dFdy(wv112)) / wvPx;
            coatNap = mix(coatNap, clamp(wv112 * 1.2, -0.5, 0.5), clamp(cloth * w112k * ${WEAVE112.nap.toFixed(2)}, 0.0, 1.0));
            w112 = mix(w112, wv112, clamp(cloth * w112k, 0.0, 1.0));
            w112M = max(w112M, clamp(cloth * w112k, 0.0, 1.0));
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), cloth * cuff * ${SLEEVE_CUFF.toFixed(2)});
          // c6: faint dust on the lower sleeve (~12 cm above the bracer), in ~5 cm patches
          float sdu = (1.0 - smoothstep(${(HL_FOREARM_TOP + 0.04).toFixed(3)}, ${(HL_FOREARM_TOP + 0.14).toFixed(3)}, vSp.y)) * smoothstep(${(HL_FOREARM_TOP - 0.01).toFixed(3)}, ${(HL_FOREARM_TOP + 0.01).toFixed(3)}, vSp.y)
            * (0.4 + 0.6 * smoothstep(0.3, 0.7, vnoise(vec2((vSp.x + vSp.z) / 0.05, vSp.y / 0.05) + 611.0)));
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(COAT_PANEL.hemDustC)}, cloth * sdu * ${COAT_WEAR.sleeveDust.toFixed(2)});
          // w1: the rubbed elbow: just above the bracer, on the back of the arm (rest normal facing back), a
          // ragged ~6 cm patch of paler, greyed, thinned wool (patchiness from the twill mottle: no new noise)
          float elb = smoothstep(${(HL_FOREARM_TOP + 0.01).toFixed(3)}, ${(HL_FOREARM_TOP + 0.04).toFixed(3)}, vSp.y)
            * (1.0 - smoothstep(${(HL_FOREARM_TOP + 0.09).toFixed(3)}, ${(HL_FOREARM_TOP + 0.13).toFixed(3)}, vSp.y))
            * smoothstep(0.1, 0.6, -normalize(vPn).z) * smoothstep(-0.25, 0.2, stm);
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb) * vec3(1.0, 0.98, 0.94), cloth * elb * ${SLEEVE_ELBOW.toFixed(2)});
        }` : ''}
        ${shoulder ? `
        {
          // the shoulder leather (see SHOULDER_GLSL); derivatives and map samples outside the branch
          const vec3 W = vec3(0.3, 0.59, 0.11);
          vec3 p = vSp;
          float px = length(fwidth(vSp));                       // metres under one pixel
          vec2 dtx = dFdx(tx), dty = dFdy(tx);
          float lod0 = 0.5 * log2(max(max(dot(dtx, dtx), dot(dty, dty)), 1e-6));
          vec3 m3 = textureLod(map, vMapUv, max(3.0, lod0)).rgb;  // ~8 texels (~1 cm) box
          vec3 m4 = textureLod(map, vMapUv, max(4.0, lod0)).rgb;  // ~2 cm
          vec3 m5 = textureLod(map, vMapUv, max(5.0, lod0)).rgb;  // ~4 cm
          float d3 = clamp((shHue(m3) - 0.5) * 2.0, 0.0, 1.0) * 0.0048;  // metres in from the piece's edge (to ~5 mm)
          // v17: distance from the edge read from mips 4 and 5 at the level actually sampled (a box of 2^L
          // texels: coverage 0.5 at the edge, 1 half a box in), so it holds when the pixel is coarser too
          float L4 = max(4.0, lod0), L5 = max(5.0, lod0);
          float d4 = clamp(shHue(m4) - 0.5, 0.0, 0.5) * exp2(L4) * ${SH_TEXEL.toFixed(4)};  // (to ~1 cm)
          float d5 = clamp(shHue(m5) - 0.5, 0.0, 0.5) * exp2(L5) * ${SH_TEXEL.toFixed(4)};  // (to ~2 cm)
          // the pauldron (wide pieces) uses the 2 cm estimate; straps / belt (narrower) the 1 cm one
          float isSh = sh / max(leather, 1e-3);
          float dE = mix(d4, d5, isSh);
          float bandW = mix(${SH_STRAP_EDGE_W.toFixed(3)}, ${SH_EDGE_W.toFixed(3)}, isSh);
          float edgeBand = 1.0 - smoothstep(bandW * 0.8, bandW * 1.1, dE);   // the burnished, darker edge band
          float lw2 = max(0.003, px * 0.8);                      // lines >= ~1 px, fainter instead of thinner
          float scz = (dE - bandW * 1.25) / lw2;
          float scuffLine = exp(-scz * scz) * min(1.0, 0.004 / lw2); // the lighter scuffed line just inside it
          float stz = (dE - mix(0.005, ${SH_STITCH_IN.toFixed(3)}, isSh)) / max(0.002, px * 0.6);
          vec3 sq = floor(p / ${SH_STITCH_SP.toFixed(3)});
          float stRow = exp(-stz * stz) * (1.0 - smoothstep(${(SH_STITCH_SP * 0.42).toFixed(4)}, ${(SH_STITCH_SP * 0.55).toFixed(4)}, px)); // gone below ~2 px (b1: the row itself, for the groove)
          float stitch = stRow * step(0.5, mod(sq.x + sq.y + sq.z, 2.0));   // pale thread, a stitch per ~1.3 cm
          float bevel = 1.0 - smoothstep(0.0005, 0.0028, d3);   // the chamfered edge (gloss only, v17)
          float lf = 1.0 - smoothstep(0.012, 0.02, px);         // lames fade when under ~2.5 px
          float cf = 1.0 - smoothstep(0.008, 0.014, px);        // creases (v17: ~2.8 cm, kept to ~1.4 cm a pixel)
          float s = shLameS(p);
          float lw = shLames(p) * lf;
          float lameEdge = (1.0 - smoothstep(0.0, 0.12, s)) * lw;
          float lameShadow = smoothstep(0.78, 1.0, s) * lw;
          float crease = smoothstep(0.75, 0.95, shCrease(p)) * cf;
          float grain = (vnoise(p.xy * 420.0 + p.z * 260.0) - 0.5) * (1.0 - smoothstep(0.0012, 0.0025, px));
          vec3 sp3 = p * 350.0;
          float scr = smoothstep(0.87, 0.94, vnoise(vec2(sp3.x * 0.7 + sp3.y * 0.7, (sp3.y * 0.7 - sp3.x * 0.7) * 0.06 + sp3.z * 0.05)))
            * (1.0 - smoothstep(0.0015, 0.003, px));
          float spot = vnoise(p.xy * 25.0 + p.z * 13.0 + 7.0);  // ~4 cm variation
          // v17: broad wear. Large mottled oil stains (~14 cm, not speckle); the top of the shoulder rubbed
          // lighter and matte where the strap and the hand go
          shOil = smoothstep(0.5, 0.72, vnoise(p.xy * 7.0 + p.z * 5.0 + 7.0)) * (1.0 - edgeBand * 0.5) * ${SH_OIL_PATCH.toFixed(2)};
          shTop = smoothstep(1.38, 1.46, p.y) * isSh * (0.5 + 0.5 * vnoise(p.xz * 15.0 + 3.0)) * (1.0 - edgeBand);
          shRim = edgeBand * leather;
          float rub = clamp(scuffLine * ${SH_SCUFF.toFixed(2)} * 2.0 + shTop * ${SH_TOP_WEAR.toFixed(2)} * 2.0 + lameEdge * 0.6 + scr * 0.5, 0.0, 1.0) * (0.75 + 0.25 * spot);
          float tone = clamp(dot(sampledDiffuseColor.rgb, W) / max(dot(m4, W), 1e-3), 0.7, 1.25);
          vec3 shC = mix(${v3(SH_BASE)}, ${v3(SH_OILED)}, shOil);
          shC = mix(shC, ${v3(SH_RUB)}, rub * ${SH_RUB_AMT.toFixed(2)});
          // b1 (SH_B1): pebble grain, ~6 mm cells whose borders (the noise's 0.5 crossings) are dark creases,
          // faded by the pixel; and a ~1.2 cm grain mottle that holds to ~8 mm a pixel
          vec2 pq = vec2(p.x * 0.8 + p.z * 0.6, p.y + p.z * 0.3) / ${SH_B1.pebbleCell.toFixed(4)};
          float pn = vnoise(pq + 53.0) * 0.65 + vnoise(pq * 2.1 + 97.0) * 0.35;
          // (the creased cells only while a cell is >= ~3 px; then a soft cell mottle to ~2 px; nothing finer, so it
          // never sparkles as the shoulder moves)
          float peb = (smoothstep(0.06, 0.28, abs(pn * 2.0 - 1.0)) - 0.6) * (1.0 - smoothstep(${(SH_B1.pebbleCell * 0.3).toFixed(4)}, ${(SH_B1.pebbleCell * 0.5).toFixed(4)}, px))
            + (pn - 0.5) * 1.2 * smoothstep(${(SH_B1.pebbleCell * 0.3).toFixed(4)}, ${(SH_B1.pebbleCell * 0.5).toFixed(4)}, px) * (1.0 - smoothstep(${SH_B1.grainFade[0].toFixed(4)}, ${SH_B1.grainFade[1].toFixed(4)}, px));
          float gmt = (vnoise(p.xy * 83.0 + p.z * 47.0 + 61.0) - 0.5) * (1.0 - smoothstep(0.006, 0.01, px));
          shPeb = peb * sh;
          shC *= tone * (1.0 - lameShadow * ${SH_LAME_SHADOW.toFixed(2)}) * (1.0 - crease * ${SH_CREASE.toFixed(2)})
            * (1.0 + grain * 0.25) * (1.0 - edgeBand * ${SH_EDGE_DARK.toFixed(2)})
            * (1.0 + peb * ${SH_B1.pebble.toFixed(2)} + gmt * ${(SH_B1.mottle * 2).toFixed(2)}); // (b1: the stitch's light multiplier moved below as thread colour)
          // b1: the scorched / dyed edge (~8 mm, >= 2 px), its tone varying along the edge
          float bw = max(${(SH_EDGE_W * 0.55).toFixed(4)}, px * 2.0);
          float burnt = (1.0 - smoothstep(bw * 0.6, bw, dE)) * min(1.0, ${(SH_EDGE_W * 0.55).toFixed(4)} / bw);
          shC = mix(shC, ${v3(SH_B1.burnt)} * (0.8 + 0.4 * spot), burnt * (cdb(1048576.0) ? ${SH_B1.burntAmt.toFixed(2)} : ${PASS39.burntAmt.toFixed(2)})); // (p39: darker)
          float p39L = cdb(1048576.0) ? 0.0 : 1.0;              // p39 leather on (not 'noburnish')
          // L1: the outermost few mm of every piece rubbed lighter, in patches, kept to >= ~1 px (fainter instead)
          float ewW = mix(${SH_EDGE_WEAR_W[0].toFixed(4)}, ${SH_EDGE_WEAR_W[1].toFixed(4)}, isSh);
          float ewS = max(ewW, px * 0.9);
          float edgeWear = (1.0 - smoothstep(ewS * 0.6, ewS, dE)) * min(1.0, ewW / ewS) * (0.6 + 0.4 * spot) * ${SH_EDGE_WEAR.toFixed(2)};
          // b1: on the pauldrons the light lip only in ~4 cm runs (the burnt edge shows between them)
          edgeWear *= mix(1.0, smoothstep(${SH_B1.wearPatch[0].toFixed(2)}, ${SH_B1.wearPatch[1].toFixed(2)}, spot), isSh);
          edgeWear *= mix(1.0, ${PASS39.edgeWearKeep.toFixed(2)}, p39L); // p39: the pale lip only as faint broken runs
          shC = mix(shC, ${v3(SH_RUB)} * (0.85 + 0.3 * spot), edgeWear);
          // p22 (HUNTER_READ): the worn bevel, the outer few mm worn through to the paler core, >= bevelPx
          // pixels (fainter instead of thinner), partly in runs; on the pauldrons here, the straps below
          float bvW = mix(${HUNTER_READ.bevelW[0].toFixed(4)}, ${HUNTER_READ.bevelW[1].toFixed(4)}, isSh);
          float bvS = max(bvW, px * ${HUNTER_READ.bevelPx.toFixed(2)});
          float bvA = (1.0 - smoothstep(bvS * 0.55, bvS, dE)) * min(1.0, bvW / bvS)
            * (1.0 - ${HUNTER_READ.bevelPatch.toFixed(2)} * (1.0 - smoothstep(0.3, 0.6, spot)));
          shBev22 = bvA * leather;
          vec3 bvC = ${v3(HUNTER_READ.bevelC)} * (0.85 + 0.3 * spot);
          float bvK39 = mix(1.0, ${PASS39.bevelKeep.toFixed(2)}, p39L); // p39: the pale worn-through bevel kept faint (its gloss stays)
          if (!cdb(65536.0)) shC = mix(shC, bvC, bvA * ${HUNTER_READ.bevel.toFixed(2)} * bvK39);
          // b1: the stitch groove (continuous, darker) and the pale waxed-linen thread on it
          shC *= 1.0 - stRow * ${SH_B1.groove.toFixed(2)};
          shC = mix(shC, ${v3(SH_B1.thread)} * (0.85 + 0.3 * spot), stitch * ${SH_B1.threadMix.toFixed(2)});
          {
            // (big pass 141, COAT141) the lames at read distance, in model space: the shadow under the lame above
            // (s -> 1) and the proud lower edge's lip (s -> 0), each >= ~1.6 px, gone before a lame is under ~3 px;
            // the shoulder top; ~11 cm / ~4 cm oil and scuff patches (applied in COAT141_MAP)
            float c141w = clamp(1.6 * px / ${SH_LAME_PER.toFixed(3)}, 0.14, 0.5);
            float c141lf = shLames(p) * (1.0 - smoothstep(${(SH_LAME_PER / 3.2).toFixed(4)}, ${(SH_LAME_PER / 2.2).toFixed(4)}, px));
            c141Lame = smoothstep(1.0 - c141w, 1.0, s) * c141lf * sh;
            c141Lip = (1.0 - smoothstep(0.0, c141w, s)) * c141lf * sh;
            c141Top = smoothstep(1.4, 1.48, p.y) * (0.45 + 0.55 * vnoise(p.xz * 15.0 + 3.0)) * sh;
            c141Patch = vnoise(p.xy * 9.0 + p.z * 6.0 + 1411.0) * 0.65 + spot * 0.35;
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, shC, sh);
          // the chest strap / belt (the same leather in this program): their own paint, with the same edge,
          // stitches, stains and creases
          float strap = max(leather - sh, 0.0);
          diffuseColor.rgb *= 1.0 + strap * (-edgeBand * ${SH_EDGE_DARK.toFixed(2)} * 0.8 + scuffLine * ${SH_SCUFF.toFixed(2)}
            + stitch * ${SH_STITCH_LIGHT.toFixed(2)} * 0.8 - shOil * 0.3 - crease * ${SH_CREASE.toFixed(2)} * 0.6);
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SH_RUB)} * (0.7 + 0.3 * spot), strap * edgeWear * 0.8);
          // p39: the straps' / belt's own burnt, burnished edge (>= ~1.5 px, fainter instead of thinner)
          float bwS39 = max(${PASS39.strapBurntW.toFixed(4)}, px * 1.5);
          float burntS39 = (1.0 - smoothstep(bwS39 * 0.6, bwS39, dE)) * min(1.0, ${PASS39.strapBurntW.toFixed(4)} / bwS39);
          diffuseColor.rgb *= 1.0 - strap * burntS39 * ${PASS39.strapBurnt.toFixed(2)} * (0.8 + 0.4 * spot) * p39L;
          shBurn39 = clamp(sh * burnt + strap * burntS39, 0.0, 1.0) * p39L;
          // (big pass 63) the scuff line just inside the burnished edge, and the stitch row as its dashes' mean
          // once they fade (stRow's own fade, complemented; >= ~1 px, fainter instead of thinner)
          c63Scuff = scuffLine * smoothstep(0.3, 0.65, spot) * leather; // in broken ~4 cm runs (no even pale outline, see PASS39)
          c63Row = exp(-stz * stz) * min(1.0, 0.0025 / max(0.002, px * 0.6)) * leather
            * smoothstep(${(SH_STITCH_SP * 0.42).toFixed(4)}, ${(SH_STITCH_SP * 0.55).toFixed(4)}, px) * 0.5;
          if (!cdb(65536.0)) diffuseColor.rgb = mix(diffuseColor.rgb, bvC * 0.9, strap * bvA * ${HUNTER_READ.bevel.toFixed(2)} * bvK39); // p22: the straps' / belt's worn bevel (p39: x bvK39)
          shL = leather;
          // glossy: the burnished edge band, the bevel and the lames' proud edges (the high points)
          shEdge = clamp(edgeBand + bevel * 0.5 + lameEdge, 0.0, 1.0) * leather;
          if (sh > 0.002) {
            float se = max(0.0015, px * 0.75);                   // bevel the lame steps over >= 1.5 px
            shGrad = vec3(shH(p + vec3(se, 0, 0), lf, cf) - shH(p - vec3(se, 0, 0), lf, cf),
              shH(p + vec3(0, se, 0), lf, cf) - shH(p - vec3(0, se, 0), lf, cf),
              shH(p + vec3(0, 0, se), lf, cf) - shH(p - vec3(0, 0, se), lf, cf)) / (2.0 * se) * sh;
          }
        }` : ''}
        // The scarf: faded madder wool (see SCARF_GLSL). Everything that takes a derivative or samples the
        // map is outside the branch; the fold field is evaluated only on scarf pixels.
        float scarfGrime = 0.0;
        ${sp0 ? 'vec3 scarfGrad = vec3(0.0);' : ''}
        {
          const vec3 W = vec3(0.3, 0.59, 0.11);
          float sl = dot(sampledDiffuseColor.rgb, W);
          vec3 bc = texture2D(map, vMapUv, 4.0).rgb;                 // ~16 texels (~2 cm) round it
          float bl = dot(bc, W);
          float bScarf = smoothstep(2.0, 3.6, bc.r / max(bc.g, 1e-3)); // how much of its surroundings is scarf
          float tone = mix(1.0, clamp(sl / max(bl, 1e-3), 0.65, 1.3), ${SCARF_PAINT_KEEP.toFixed(2)}); // painted shading, relative to its surroundings (v12: partly)
          float srec = clamp((1.0 - sl / max(bl, 1e-3)) * 1.6, 0.0, 1.0) * ${SCARF_PAINT_KEEP.toFixed(2)};
          ${sp0 ? `
          vec3 sp = vSp;
          float spx = length(fwidth(vSp));                          // metres of scarf under one pixel
          float sww = smoothstep(${SCARF_NECK[0].toFixed(3)}, ${SCARF_NECK[1].toFixed(3)}, sp.y);
          vec2 sd = vec2(mix(sp.x, sp.y, sww), mix(sp.y, atan(sp.x, -sp.z) * 0.08, sww)); // metres across / along the scarf
          float tailEnd = (1.0 - sww) * smoothstep(1.3, 0.95, sp.y);` : `
          float spx = length(fwidth(tx)) * 0.0012;                  // (a texel is ~1.2 mm; direction unknown here)
          vec2 sd = tx * 0.0012;
          float tailEnd = 0.0;`}
          // dye: ~9 cm blotches, yarn-wise streaks ~3 cm wide, sun-faded patches
          float dye = vnoise(sd / 0.09 + 13.0) * 0.6 + vnoise(vec2(sd.x / 0.03, sd.y / 0.25) + 71.0) * 0.4;
          vec3 scC = mix(${v3(SCARF_DEEP)}, ${v3(SCARF_MADDER)}, smoothstep(0.25, 0.75, dye));
          scC = mix(scC, ${v3(SCARF_FADED)}, smoothstep(0.62, 0.85, vnoise(sd / 0.14 + 37.0)) * 0.6);
          // chunky k2p2 rib along the scarf (2 cm repeat), faded once a repeat is under ~2.5 px; thread slubs
          // (uneven yarn) that still read at the play camera; fibre fuzz and knit rows only up close
          // (v12: the rib 1.2 cm and only up close; a heathered ~1.5 cm knit mottle instead at play distance)
          float rib = 1.0 - smoothstep(${(SCARF_RIB_REP * 0.21).toFixed(4)}, ${(SCARF_RIB_REP * 0.33).toFixed(4)}, spx);
          float rb = cos(sd.x / ${SCARF_RIB_REP.toFixed(3)} * 6.2832);
          float sheath = (vnoise(sd / 0.015 + 47.0) - 0.5) * (1.0 - smoothstep(0.02, 0.035, spx));
          float slub = (vnoise(vec2(sd.x / 0.02, sd.y / 0.18) + 5.0) - 0.5) * (1.0 - smoothstep(0.012, 0.02, spx));
          float rw = abs(fract(sd.y / 0.007) - 0.5) * 2.0;
          float rows = (1.0 - rw * rw - 0.6) * (1.0 - smoothstep(0.002, 0.0035, spx));
          float fuzz = (vnoise(sd / 0.0025 + 3.0) - 0.5) * (1.0 - smoothstep(0.0015, 0.003, spx));
          scC *= tone * (1.0 - srec * 0.45) * mix(0.5, 1.0, bScarf)
            * (1.0 + rb * ${SCARF_RIB.toFixed(3)} * rib + slub * 0.35 + rows * 0.15 + fuzz * 0.2 + sheath * ${(SCARF_HEATHER * 2).toFixed(2)});
          // grime: the tail's end drags and is handled, in ~5 cm patches
          scarfGrime = clamp(tailEnd * (0.45 + 0.55 * vnoise(sd / 0.05 + 3.0)), 0.0, 1.0) * ${SCARF_GRIME.toFixed(3)};
          scC = mix(scC, ${v3(SCARF_DIRT)} * (0.8 + 0.4 * vnoise(sd / 0.03 + 8.0)), scarfGrime);
          ${sp0 ? `
          float sf = 0.0;
          if (scarf > 0.002) {
            vec2 sff = vec2(1.0 - smoothstep(${SCARF_TAIL_FADE[0].toFixed(3)}, ${SCARF_TAIL_FADE[1].toFixed(3)}, spx),
              1.0 - smoothstep(${SCARF_WRAP_FADE[0].toFixed(3)}, ${SCARF_WRAP_FADE[1].toFixed(3)}, spx));
            sf = scarfFold(sp, sff);
            const float se = 0.0015;
            scarfGrad = vec3(scarfH(sp + vec3(se, 0, 0), sff, rib) - scarfH(sp - vec3(se, 0, 0), sff, rib),
              scarfH(sp + vec3(0, se, 0), sff, rib) - scarfH(sp - vec3(0, se, 0), sff, rib), 0.0) / (2.0 * se) * scarf;
          }
          // fold valleys hold shadow (darker than ridges lift); wrap valleys are the crevices between layers
          // (sc13: the wraps' roll tops lit more, the deepest grooves between them darker still)
          float sshade = sf < 0.0 ? sf * mix(1.1, 1.3, sww) : sf * mix(0.5, ${SCARF_WRAP_TOP.toFixed(2)}, sww);
          sshade -= smoothstep(0.3, 0.55, -sf) * sww * ${SCARF_WRAP_GROOVE.toFixed(2)};
          scC *= max(0.25, 1.0 + sshade * ${SCARF_FOLD_SHADE.toFixed(2)});
          if (sww > 0.01) {
            // sc14: the wraps overlap. t runs 0 -> 1 up each wrap from the groove of scarfFold (same phase):
            // just above 0 the upper layer's thick lower edge, then its belly, then (t -> 1) its top tucked
            // under the next layer, with a dark line where that layer's edge shades it. The line is at least
            // ~1.5 px wide and the whole pattern fades with the wraps (SCARF_WRAP_FADE).
            float wn = vnoise(vec2(atan(sp.x, -sp.z) * 3.0, sp.y * 8.0 + 9.0));
            float wt = fract(sp.y / ${SCARF_WRAP_PER.toFixed(3)} + (wn - 0.5) / 3.14159 + 0.25);
            float wdt = spx / ${SCARF_WRAP_PER.toFixed(3)};
            float wk = (1.0 - smoothstep(${SCARF_WRAP_FADE[0].toFixed(3)}, ${SCARF_WRAP_FADE[1].toFixed(3)}, spx)) * sww;
            float lw = max(0.1, wdt * 1.5);
            float lap = smoothstep(1.0 - lw * 1.8, 1.0 - lw * 0.3, wt);
            float belly = sin(3.14159 * clamp(wt * 1.15, 0.0, 1.0)) - 0.55 * smoothstep(0.55, 0.95, wt);
            float edgeLit = smoothstep(0.0, 0.03 + wdt, wt) * (1.0 - smoothstep(0.05, 0.1 + wdt, wt)) * (1.0 - smoothstep(0.004, 0.008, spx));
            scC *= max(0.3, 1.0 + wk * (belly * ${SCARF_SC14.lapBelly.toFixed(2)} - lap * ${SCARF_SC14.lapLine.toFixed(2)} + edgeLit * 0.15));
          }
          {
            // sc13: a few dust / dried-mud marks (~4 cm), more toward the tail's end and the lower wrap
            float dm = smoothstep(0.72, 0.86, vnoise(sd / 0.04 + 401.0)) * (0.5 + 0.5 * vnoise(sd / 0.015 + 411.0));
            scC = mix(scC, ${v3(SCARF_DUST)}, dm * ${SCARF_STAIN.toFixed(2)} * (0.6 + 0.4 * tailEnd));
          }
          {
            // v12: the frayed fringe at the tail's end. How far in from the scarf's painted edge a texel is,
            // from the scarf coverage of mip 6 at the level sampled (box 2^L texels of ~1.2 mm: up to ~4 cm);
            // the lower edge is where that coverage rises with height (screen derivatives of both). There,
            // a ragged 2-3.5 cm band of unravelled yarn: tassels ~1.5 cm apart with dark gaps up close; at
            // play distance a ragged, slightly paler band with a darker, grimy tip.
            vec2 fdx = dFdx(tx), fdy = dFdy(tx);
            float flod = max(6.0, 0.5 * log2(max(max(dot(fdx, fdx), dot(fdy, fdy)), 1e-6)));
            vec3 fm = textureLod(map, vMapUv, flod).rgb;
            float fcov = smoothstep(2.0, 3.6, fm.r / max(fm.g, 1e-3));
            float fd = clamp(fcov - 0.5, 0.0, 0.5) * exp2(flod) * 0.0012;  // metres in from the scarf's edge
            vec2 dcv = vec2(dFdx(fcov), dFdy(fcov)), dyv = vec2(dFdx(sp.y), dFdy(sp.y));
            float bottom = smoothstep(0.3, 0.8, dot(dcv, dyv) / (length(dcv) * length(dyv) + 1e-8)) * (1.0 - sww);
            float flen = ${SCARF_FRINGE[0].toFixed(3)} + ${(SCARF_FRINGE[1] - SCARF_FRINGE[0]).toFixed(3)} * vnoise(vec2(sd.x / 0.02, 5.0));
            float fringe = (1.0 - smoothstep(flen * 0.85, flen, fd)) * bottom;
            float ft = abs(fract(sd.x / 0.015 + 0.3 * vnoise(vec2(sd.x / 0.03, 9.0))) - 0.5);
            float gap = smoothstep(0.3, 0.45, ft) * (1.0 - smoothstep(0.004, 0.007, spx));
            float tip = 1.0 - smoothstep(0.0, 0.006, fd);
            vec3 yarn = mix(scC, ${v3(SCARF_FADED)} * 0.9, 0.35) * (1.0 - gap * ${SCARF_FRINGE_GAP.toFixed(2)}) * (1.0 - tip * 0.35);
            // sc13: at play distance the hem band darker, with coarse (~3 cm) light / dark fraying streaks
            float far = smoothstep(0.004, 0.012, spx);
            float fst = (vnoise(vec2(sd.x / 0.03, fd / 0.02) + 421.0) - 0.5) * 2.0 * (1.0 - smoothstep(0.03, 0.05, spx));
            yarn *= (1.0 - far * ${SCARF_HEM_DARK.toFixed(2)}) * (1.0 + fst * ${SCARF_FRAY.toFixed(2)});
            // sc14: ragged dark nicks (~2.5 cm, uneven depth) eaten into the tail's end, kept at play distance
            float nk = smoothstep(0.5, 0.72, vnoise(vec2(sd.x / 0.025, 31.0)));
            yarn *= 1.0 - ${SCARF_SC14.nick.toFixed(2)} * nk * (1.0 - smoothstep(0.0, 0.004 + 0.012 * nk, fd));
            scC = mix(scC, yarn, fringe);
            // sc14: the turned hem down the tail's long sides: a thin dark stitch line ~7 mm in (>= 1.5 px,
            // dashed only up close, gone past ~6 mm a pixel), and the doubled edge a little darker at distance
            float cside = abs(dot(dcv, dyv)) / (length(dcv) * length(dyv) + 1e-8);
            float side = (1.0 - smoothstep(0.35, 0.7, cside)) * step(1e-5, length(dcv)) * (1.0 - sww) * (1.0 - fringe);
            float hw = max(0.0015, spx * 0.75);
            float stitch = (1.0 - smoothstep(hw * 0.5, hw, abs(fd - ${SCARF_SC14.hemAt.toFixed(4)})))
              * (1.0 - smoothstep(0.004, 0.006, spx))
              * mix(1.0, step(0.35, fract(sd.y / 0.006)), 1.0 - smoothstep(0.0015, 0.0025, spx));
            float hband = (1.0 - smoothstep(${SCARF_SC14.hemAt.toFixed(4)}, ${(SCARF_SC14.hemAt + 0.004).toFixed(4)}, fd)) * step(0.0005, fd);
            scC *= 1.0 - side * (stitch * ${SCARF_SC14.hemStitch.toFixed(2)} + hband * ${SCARF_SC14.hemBand.toFixed(2)});
          }` : ''}
          diffuseColor.rgb = mix(diffuseColor.rgb, scC, scarf);
        }
        ${pale ? `
        float paleRecess = 0.0;
        float paleRub = 0.0;
        float hlH = 0.0, hlStrap = 0.0;                          // (glove / bracer only)
        {
          const vec3 W = vec3(0.3, 0.59, 0.11);
          float sl = dot(sampledDiffuseColor.rgb, W);
          float bl = dot(texture2D(map, vMapUv, 4.0).rgb, W); // ~16 texels round it: what it sits in
          float recess = clamp((1.0 - sl / max(bl, 1e-3)) * 1.8, 0.0, 1.0);
          float tone = mix(0.62, 1.0, smoothstep(0.2, 0.75, sl)); // the painted shading, kept as tone
          float ppx = length(fwidth(vPp));                          // metres under one pixel
          float stain = vnoise(vPp.xy * 25.0 + vPp.z * 11.0) * 0.6 + vnoise(vPp.yz * 60.0 + 3.0) * 0.4;
          float under = smoothstep(0.1, -0.6, vPn.y);               // faces turned down
          float rimBand = 1.0 - smoothstep(0.55, 0.95, pale);       // where the pale meets hood / cuff
          ${hood ? `
          // the mask: the face opening is at z ~0.1, so what sits back under the hood is in its shadow
          float ao = mix(0.62, 1.0, smoothstep(0.06, 0.14, vPp.z));
          // soot: eye holes / beak root (darker than their surroundings in the image), the beak's underside,
          // the rim where it meets the hood, and ~4 cm smudges
          float smudge = smoothstep(0.55, 0.8, vnoise(vPp.xy * 22.0 + vPp.z * 9.0 + 31.0));
          float dirt = clamp(recess * 1.0 + under * 0.5 + rimBand * 0.6 + smudge * 0.25, 0.0, 0.9);
          // rubbed edges: tight geometric curvature (radius under ~3 cm) and what the painted shading raises
          float curv = length(fwidth(vPn)) / max(length(fwidth(vPp)), 1e-5); // 1/m
          float raised = clamp((sl / max(bl, 1e-3) - 1.0) * 2.0, 0.0, 1.0);
          float rub = clamp(smoothstep(25.0, 70.0, curv) * 0.6 + raised * 0.6, 0.0, 1.0) * (1.0 - dirt) * (0.6 + 0.4 * stain);
          // fine scratches in two directions (~2.5 mm cells), only while a pixel is under ~3 mm
          vec3 sp = vPp * 400.0;
          float scr = max(smoothstep(0.86, 0.93, vnoise(vec2(sp.x * 0.8 + sp.y * 0.6, (sp.y * 0.8 - sp.x * 0.6) * 0.06 + sp.z * 0.05))),
                          smoothstep(0.88, 0.94, vnoise(vec2(sp.x * 0.5 - sp.y * 0.87 + 7.0, (sp.y * 0.5 + sp.x * 0.87) * 0.05 + sp.z * 0.05))))
                      * (1.0 - smoothstep(0.0015, 0.003, ppx)) * (1.0 - dirt * 0.7);
          vec3 pc = mix(${v3(MASK_PEAK)} * tone, ${v3(MASK_GRIME)}, dirt);
          pc = mix(pc, ${v3(MASK_RUB)} * tone, rub * 0.7);
          pc *= ao * (0.8 + 0.36 * stain) * (1.0 + 0.35 * scr);
          paleRub = max(rub, scr * 0.5);` : `
          // the glove / bracer: hardened leather (see HL_PEAK). Distance from the piece's edge from the pale
          // coverage of coarser mips (absolute levels, never finer than the pixel's own)
          vec2 qx = dFdx(tx), qy = dFdy(tx);
          float lod0 = 0.5 * log2(max(max(dot(qx, qx), dot(qy, qy)), 1e-6));
          float d3 = clamp((paleCov(textureLod(map, vMapUv, max(3.0, lod0)).rgb) - 0.5) * 2.0, 0.0, 1.0) * 0.0048;
          float d4 = clamp((paleCov(textureLod(map, vMapUv, max(4.0, lod0)).rgb) - 0.5) * 2.0, 0.0, 1.0) * 0.0096;
          float c5 = paleCov(textureLod(map, vMapUv, max(5.0, lod0)).rgb);
          float chamf = 1.0 - smoothstep(0.0005, 0.004, d3);       // the rounded, rubbed edge
          float sdz = (d4 - 0.0065) / 0.0012;
          float seam = exp(-sdz * sdz) * (1.0 - smoothstep(0.006, 0.012, ppx)); // the sunken stitch line
          float stitch = seam * step(0.5, fract((vPp.x + vPp.y + vPp.z) / 0.005)) * (1.0 - smoothstep(0.0012, 0.0024, ppx));
          chamf *= 1.0 - smoothstep(0.002, 0.004, ppx);            // g1: the pale chamfer only up close
          float centre = smoothstep(0.75, 1.0, c5);                 // far from every edge: the handled middle
          // vertical dents: ~7 mm round (azimuth of the rest normal x ~4.5 cm radius) by ~5 cm along the arm
          float au = atan(vPn.x, vPn.z) * 0.045;
          float dent = smoothstep(0.72, 0.9, vnoise(vec2(au / 0.007, vPp.y / 0.05) + 61.0)) * (1.0 - smoothstep(0.008, 0.014, ppx));
          float pebble = (vnoise(vPp.xy * 500.0 + vPp.z * 300.0) - 0.5) * (1.0 - smoothstep(0.0012, 0.0025, ppx));
          float scuff = smoothstep(0.62, 0.8, vnoise(vPp.xy * 50.0 + vPp.z * 23.0 + 5.0)) * (1.0 - smoothstep(0.002, 0.005, ppx));
          float grimeP = vnoise(vPp.xy * 18.0 + vPp.z * 9.0 + 13.0); // ~5 cm patches of hand grime
          float dirt = clamp(recess * 0.9 + under * 0.35 + centre * ${(hand ? HL_CENTRE * HL_G1.gloveCentre : HL_CENTRE).toFixed(2)} * (0.5 + grimeP) + seam * 0.4, 0.0, 0.9);
          // g1: the dark burnished edge band (~8 mm, from the 2 cm coverage: holds at the play camera)
          // (gloves: a ~4.5 mm band from the 1 cm coverage, so the narrow finger islands do not all go dark)
          float hBurnt = (1.0 - ${hand ? 'smoothstep(0.0015, 0.0045, d3)' : `smoothstep(${(HL_G1.burntW * 0.35).toFixed(4)}, ${HL_G1.burntW.toFixed(4)}, d4)`}) * (0.75 + 0.25 * stain);
          float knk = 0.0;
          ${hand ? `
          // g1 (gloves): what the paint raises against its ~4 cm surroundings (knuckles, finger joints, the
          // back of the hand) rubbed paler, in patches; texture-only so it never shimmers
          float hl2 = dot(textureLod(map, vMapUv, max(2.0, lod0)).rgb, W);
          float hl5 = dot(textureLod(map, vMapUv, max(5.0, lod0)).rgb, W);
          knk = clamp((hl2 / max(hl5, 1e-3) - 1.0) * 2.5, 0.0, 1.0) * (1.0 - recess) * (0.6 + 0.4 * grimeP) * (1.0 - hBurnt);` : ''}
          float rub = clamp(chamf * 0.85 + scuff * 0.3 + knk * ${HL_G1.knuckle.toFixed(2)}, 0.0, 1.0) * (1.0 - dirt * 0.6) * (0.7 + 0.3 * stain);
          vec3 pc = mix(${v3(HL_PEAK)} * tone, ${v3(HL_GRIME)}, dirt);
          pc = mix(pc, ${v3(HL_RUB)} * tone, rub * 0.7);
          pc = mix(pc, ${v3(HL_G1.burnt)} * tone, hBurnt * ${HL_G1.burntAmt.toFixed(2)} * (1.0 - chamf));
          pc *= (0.86 + 0.2 * stain) * (1.0 - dent * ${HL_DENT.toFixed(2)}) * (1.0 + pebble * 0.2) * (1.0 - stitch * 0.4);
          paleRub = max(rub, hBurnt * 0.5);
          float hLace = 0.0, hSlit = 0.0;
          ${arm ? `
          {
            // g1 (bracers): a rawhide lace criss-crossing a dark slit down the back of the forearm (the side
            // the follow camera sees), on the rest normal's azimuth; lines never under ~1 px (fainter instead)
            float lab = atan(vPn.x, -vPn.z);
            float lu = lab * 0.04;                                  // m across, ~4 cm forearm radius
            float lz = (1.0 - smoothstep(${(HL_G1.laceHalfW + 0.003).toFixed(4)}, ${(HL_G1.laceHalfW + 0.008).toFixed(4)}, abs(lu)))
              * smoothstep(0.004, 0.008, d4) * smoothstep(0.0, 0.4, -normalize(vPn).z);
            float lt = fract(vPp.y / ${HL_G1.lacePer.toFixed(4)});
            float lc = abs(lt - 0.5) * 4.0 - 1.0;
            float lw = max(0.0025, ppx * 1.3);
            float ld1 = (lu - ${HL_G1.laceHalfW.toFixed(4)} * lc) / lw, ld2 = (lu + ${HL_G1.laceHalfW.toFixed(4)} * lc) / lw;
            hLace = max(exp(-ld1 * ld1), exp(-ld2 * ld2)) * min(1.0, 0.0025 / lw) * lz;
            float sw = max(0.004, ppx * 1.5);
            hSlit = exp(-lu * lu / (sw * sw)) * min(1.0, 0.004 / sw) * lz * (1.0 - hLace);
            // eyelets: dark holes at the closure's edges where the lace turns (up close only)
            float le = length(vec2(abs(lu) - ${HL_G1.laceHalfW.toFixed(4)}, min(lt, 1.0 - lt) * ${HL_G1.lacePer.toFixed(4)}));
            hSlit = max(hSlit, (1.0 - smoothstep(0.0015, 0.0025, le)) * lz * (1.0 - smoothstep(0.002, 0.004, ppx)));
            pc = mix(pc, ${v3(HL_STRAP)} * 0.7, hSlit * 0.85);
            pc = mix(pc, ${v3(HL_G1.lace)} * (0.8 + 0.3 * stain), hLace * 0.9);
          }` : ''}
          // relief for the screen-space bump below: the edge rounds over ~3 mm, the dents sink ~1 mm
          hlH = (min(d3, 0.003) / 0.003 * ${HL_EDGE_BUMP.toFixed(4)} * (1.0 - smoothstep(0.003, 0.006, ppx)) - dent * 0.001
            + hLace * 0.0012 - hSlit * 0.001) * pale;
          // laces / straps / buckle bands: leather painted in among the pale, pulled dark and tight
          hlStrap = leather * (1.0 - sh) * smoothstep(0.3, 0.55, c5);
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(HL_STRAP)} * tone * (0.85 + 0.3 * stain), hlStrap);`}
          diffuseColor.rgb = mix(diffuseColor.rgb, pc, pale);
          paleRecess = dirt;
        }` : ''}
        ${hood ? `
        float hpx = length(fwidth(vHp));                       // metres of hood under one pixel
        float hw = max(0.0045, hpx * 1.6);
        float hc = cloth * smoothstep(-0.05, -0.02, vHp.y);     // the wool of the hood, not the mask or the scarf knot
        // (big pass 90, HOOD90) the big back folds: value (-1 valley .. 1 ridge, x weight x fade) and the model-space
        // slope of their relief (central differences, metres / metre), both 0 with ?hood90=0
        float h90v = 0.0;
        vec3 h90g = vec3(0.0);
        if (uHood90 > 0.5) {
          float h90fd = 1.0 - smoothstep(${HOOD90.fade[0].toFixed(3)}, ${HOOD90.fade[1].toFixed(3)}, hpx);
          vec2 h90f = hood90F(vHp);
          h90v = h90f.x * h90f.y * h90fd;
          const float h90e = 0.004;
          h90g = vec3(hood90H(vHp + vec3(h90e, 0.0, 0.0)) - hood90H(vHp - vec3(h90e, 0.0, 0.0)),
            hood90H(vHp + vec3(0.0, h90e, 0.0)) - hood90H(vHp - vec3(0.0, h90e, 0.0)),
            hood90H(vHp + vec3(0.0, 0.0, h90e)) - hood90H(vHp - vec3(0.0, 0.0, h90e))) * (${HOOD90.depth.toFixed(4)} / (2.0 * h90e)) * h90fd;
          h90g *= min(1.0, ${HOOD90.slopeMax.toFixed(2)} / max(length(h90g), 1e-5));
        }
        // folds under ~2 px go flat: x the big drape / side folds, y the nape gathers (v19)
        // h26: z, the seam's stitch puckers, gone once a pucker is under ~4 px
        vec3 hff = vec3(1.0 - smoothstep(${HOOD_DRAPE_FADE[0].toFixed(4)}, ${HOOD_DRAPE_FADE[1].toFixed(4)}, hpx),
          1.0 - smoothstep(${HOOD_FOLD_FADE[0].toFixed(4)}, ${HOOD_FOLD_FADE[1].toFixed(4)}, hpx),
          1.0 - smoothstep(${(HOOD_PUCKER_P * 0.2).toFixed(4)}, ${(HOOD_PUCKER_P * 0.3).toFixed(4)}, hpx));
        // (big pass 141, COAT141) the ~3 cm nape gathers have ~1 px valleys at the normal camera (their own fade starts
        // at 25 mm a pixel): a pixel checker on the nape that crawled while walking. Gone to their mean at read distance.
        float c141G = 1.0 - c141F;
        hff.y *= c141G;
        // (the twill / slub coordinates take derivatives, so they sit outside any branch)
        float hphi = atan(vHp.x, 0.02 - vHp.z);
        vec2 hs = vec2(hphi * 0.1, vHp.y);                    // metres round / down the hood
        vec3 hoodGrad = vec3(0.0);
        float hRidge = 0.0, hCollar = 0.0;
        // (hood drape pass, 12:10) drape folds / gathers / crown sag / rolled hem in the mesh's own bounding
        // box (see HOOD_DRAPE_*); the height hDr (metres) is bumped in the normal stage, its folds shade the
        // albedo below. Everything here is outside branches (screen derivatives).
        vec3 hn = (vHp - ${v3(hb.min)}) / ${v3(hb.size)};
        float hphn = atan(hn.x - 0.5, 0.5 - hn.z);              // 0 at the back centre
        float hfront = 1.0 - smoothstep(${HOOD_DRAPE_FRONT[0].toFixed(2)}, ${HOOD_DRAPE_FRONT[1].toFixed(2)}, hn.z);
        float dk = hphn * ${(HOOD_DRAPE_N / 6.2832).toFixed(4)} + (vnoise(vec2(hphn * 1.5, hn.y * 2.0) + 501.0) - 0.5) * 0.8;
        float dfw = 0.5 + 0.5 * sin(dk * 6.2832);
        float ddp = 0.5 + 0.9 * vnoise(vec2(dk * 0.9, 3.0) + 511.0);
        float dFade = 1.0 - smoothstep(0.25, 0.45, fwidth(dk));
        float dRamp = smoothstep(0.0, 0.15, hn.y) * (1.0 - smoothstep(0.6, 0.95, hn.y));
        float dFold = (dfw * (2.0 - dfw) - 0.6) * ddp * dRamp * dFade * hfront;
        float gk = hphn * ${(HOOD_GATHER_N / 6.2832).toFixed(4)} + (vnoise(vec2(hphn * 4.0, hn.y * 6.0) + 521.0) - 0.5) * 0.6;
        float gfw = 0.5 + 0.5 * sin(gk * 6.2832);
        float gTop = 0.12 + 0.18 * smoothstep(0.35, 0.65, vnoise(vec2(gk * 1.3, 7.0) + 531.0)); // creases of different length
        float gRamp = smoothstep(0.0, 0.04, hn.y) * (1.0 - smoothstep(gTop * 0.5, gTop, hn.y));
        float gFade = 1.0 - smoothstep(0.25, 0.45, fwidth(gk));
        float gFold = (gfw * (2.0 - gfw) - 0.6) * gRamp * gFade * hfront * c141G; // (big pass 141: x c141G)
        float hrz = (hn.y - ${HOOD_HEM_ROLL_Y.toFixed(3)}) / 0.025;
        float hRoll = exp(-hrz * hrz) * hfront;
        float hDr = (dFold * ${HOOD_DRAPE_H.toFixed(4)} + gFold * ${HOOD_GATHER_H.toFixed(4)}
          - smoothstep(0.8, 1.0, hn.y) * ${HOOD_CROWN_SAG.toFixed(4)} + hRoll * ${HOOD_HEM_ROLL_H.toFixed(4)}) * ${HOOD_DRAPE_BUMP.toFixed(2)};
        float hDrF = dFold + gFold * 0.8;                       // -0.8 .. 0.5: the folds' albedo shading
        // h26 (HOOD_SLACK_*): the three big slack wrinkles at the back, bumped with the drape (screen
        // derivatives of hDr), faded once a wrinkle is under ~2 px
        vec2 hSl = hoodSlack(vHp) * (1.0 - smoothstep(${HOOD_SLACK_FADE[0].toFixed(3)}, ${HOOD_SLACK_FADE[1].toFixed(3)}, hpx));
        hDr += hSl.x;
        // h26: the nap patches (-1 .. 1, ~5 cm, lit by the sun in the light pass) and the fuzz rim's grain (-0.5 .. 0.5)
        float hNap = (vnoise(hs / 0.05 + 901.0) - 0.5) * 2.0 * (1.0 - smoothstep(${HOOD_NAPL_FADE[0].toFixed(3)}, ${HOOD_NAPL_FADE[1].toFixed(3)}, hpx));
        float hFzN = (vnoise(hs / 0.015 + 919.0) - 0.5) * (1.0 - smoothstep(0.006, 0.011, hpx));
        // h26: stitch-row phases, their screen derivatives outside any branch: the seam rows (along z - y), the
        // turned face band (round the opening, a ring about y = HOOD_FACE_C), the lower hem (round the head)
        float hSph = (vHp.z - vHp.y) / ${HOOD_STITCH_P.toFixed(3)};
        float hSfp = fwidth(hSph);
        float hFph = atan(vHp.x, vHp.y - ${HOOD_FACE_C.toFixed(3)}) * ${(0.1 / HOOD_STITCH_P).toFixed(3)};
        float hFfp = fwidth(hFph);                               // (huge across atan's seam below the chin: the row fades there)
        float hHph = hs.x / ${HOOD_STITCH_P.toFixed(3)};
        float hHfp = fwidth(hHph);
        // p39 (PASS39): a soft diagonal hood twill (sinusoidal wales, wavering, yarn-varied), faded by the wale
        // phase's own derivative (gone before ~2.5 px a wale; also where atan wraps at the face), as albedo
        // below and as a true-slope relief (wvDH). Outside any branch (derivatives).
        float hTwp39 = (hs.x + hs.y) * 0.7071 / ${PASS39.hoodTwillPer.toFixed(4)} + (vnoise(hs / 0.05 + 851.0) - 0.5) * ${PASS39.hoodTwillWander.toFixed(2)};
        vec2 hTwd39 = vec2(dFdx(hTwp39), dFdy(hTwp39));
        float hTwf39 = (1.0 - smoothstep(${PASS39.hoodTwillFade[0].toFixed(2)}, ${PASS39.hoodTwillFade[1].toFixed(2)}, length(hTwd39))) * (cdb(524288.0) ? 0.0 : 1.0);
        float hTwy39 = 0.65 + 0.7 * vnoise(hs / 0.03 + 869.0);
        float hTw39 = sin(hTwp39 * 6.2832) * hTwf39 * hTwy39;
        wvDH += hc * ${(2 * Math.PI * PASS39.hoodTwillRelief).toFixed(6)} * cos(hTwp39 * 6.2832) * hTwf39 * hTwy39 * hTwd39 / wvPx;
        if (hc > 0.002) {
          const float he = 0.0015;
          hoodGrad = vec3(hoodH(vHp + vec3(he, 0, 0), hw, hff) - hoodH(vHp - vec3(he, 0, 0), hw, hff),
            hoodH(vHp + vec3(0, he, 0), hw, hff) - hoodH(vHp - vec3(0, he, 0), hw, hff),
            hoodH(vHp + vec3(0, 0, he), hw, hff) - hoodH(vHp - vec3(0, 0, he), hw, hff)) / (2.0 * he) * hc;
        }
        {
          {
            // v11: weathered dyed wool: the teal desaturated toward slate grey-green, sun-faded on the crown
            vec3 c0 = diffuseColor.rgb;
            float l0 = dot(c0, vec3(0.3, 0.59, 0.11));
            vec3 wc = mix(vec3(l0) * vec3(0.92, 1.0, 0.97), c0, ${HOOD_SAT.toFixed(2)});
            // v16: hue pulled to the coat's teal-blue dye, luminance kept
            const vec3 HUE = ${v3(HOOD_HUE)};
            wc = mix(wc, HUE * (dot(wc, vec3(0.3, 0.59, 0.11)) / dot(HUE, vec3(0.3, 0.59, 0.11))), ${HOOD_HUE_MATCH.toFixed(2)}) * ${HOOD_VALUE.toFixed(2)};
            // v19: the crown faded in weathered patches (~8 cm), greyer rather than brighter (an even pale cap read as a sheen)
            float crown = smoothstep(0.1, 0.24, vHp.y) * (0.2 + 0.8 * smoothstep(0.3, 0.7, vnoise(vHp.xz * 9.0 + vHp.y * 4.0 + 5.0)));
            wc = mix(wc, vec3(dot(wc, vec3(0.3, 0.59, 0.11))) * vec3(1.06, 1.04, 0.98) * 1.12, crown * ${HOOD_FADE.toFixed(2)});
            diffuseColor.rgb = mix(diffuseColor.rgb, wc, hc);
            c141H0 = max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-4); // (big pass 141) the dyed base, before the fold / seam / grime layers
          }
          float ax = abs(vHp.x);
          float up = smoothstep(-0.03, 0.03, vHp.y) * (1.0 - smoothstep(0.08, 0.1, vHp.z));
          // v19: the seam's lines get fainter, not just wider, once they pass HOOD_SEAM_FAR (the crisp helmet ridge)
          float sfar = min(1.0, ${HOOD_SEAM_FAR.toFixed(4)} / hw);
          float groove = exp(-ax * ax / (hw * hw)) * up * sfar;
          float sa = (ax - 2.4 * hw) / hw;
          float allow = exp(-sa * sa) * up * sfar;              // the raised seam allowances either side
          float open = smoothstep(0.08, 0.1, vHp.z);
          float htz = (ax - ${HOOD_TUCK_X.toFixed(4)}) / ${HOOD_TUCK_W.toFixed(4)};
          float tuck = exp(-htz * htz) * up * (1.0 - open);     // v19: the soft tuck either side of the seam
          // fold valleys hold shadow (darker than ridges lift), shallower toward the crown; the slumped
          // folds at the nape deepest
          float sg = hoodSag(vHp);
          float fs = (hoodShape(vHp) * min(1.0, hoodFoldDepth(vHp) / 0.009) * (1.0 - 0.6 * sg) * hff.x + hoodSagShape(vHp) * sg * hff.y)
            * (1.0 - open) * (1.0 - groove);
          float shade = (fs < 0.0 ? fs * ${HOOD_CREASE.toFixed(2)} : fs * 0.5) * ${HOOD_FOLD_SHADE.toFixed(2)}; // (hood pass, 11:35: valleys HOOD_CREASE; was 1.0)
          float low = (1.0 - smoothstep(0.0, 0.1, vHp.y)) * (1.0 - open) * 0.25 // gathered at the neck
            // v20: contact shadow against the scarf / neck at the back (bottom ~4 cm), and the slumped, dented top
            + (1.0 - smoothstep(-0.01, 0.04, vHp.y)) * hoodBack(vHp) * ${HOOD_NECK_SHADOW.toFixed(2)}
            + smoothstep(0.2, 0.28, vHp.y) * (0.6 + 0.4 * vnoise(vHp.xz * 20.0 + 77.0)) * ${HOOD_CROWN_DARK.toFixed(2)};
          // grime toward the lower edge, in ~4 cm patches
          float lowGrime = (1.0 - smoothstep(0.0, 0.09, vHp.y)) * (0.5 + 0.5 * vnoise(vec2(hphi * 4.0, vHp.y * 20.0) + 41.0)) * ${HOOD_GRIME.toFixed(2)};
          // the rolled lower hem: a darker band, its stitch line ~2.2 cm up, widened to >= ~1 px (fainter instead)
          float hmz = (vHp.y - ${HOOD_HEM_Y.toFixed(3)}) / ${HOOD_HEM_W.toFixed(4)};
          float hemB = exp(-hmz * hmz) * (1.0 - open);
          float slw = max(0.002, hpx * 0.8);
          float hsz = (vHp.y - ${(HOOD_HEM_Y + HOOD_HEM_W).toFixed(4)}) / slw;
          float hemLine = exp(-hsz * hsz) * min(1.0, 0.003 / slw) * (1.0 - open);
          float osz = (vHp.z - 0.072) / slw;                    // (v12: on the band's stitched inner edge)
          float openLine = exp(-osz * osz) * min(1.0, 0.003 / slw);
          // v12: the turned band round the face opening (~3 cm, from z ~0.07 to the edge) darker and thicker
          float hemBand = smoothstep(0.064, 0.074, vHp.z);
          // ~2 cm heathered mottle of the coarse wool, held to ~3 cm a pixel
          // v19: replaced by a coarse diagonal weave mottle in two octaves, each faded by its own size so it
          // stays a value variation at 5-6 m without crawling: ~1.2 cm twill wales, ~3.5 cm yarn-lot streaks
          vec2 hdg = vec2(hs.x + hs.y, hs.x - hs.y) * 0.7071;
          float heather = (vnoise(vec2(hdg.x / 0.012, hdg.y / 0.05) + 71.0) - 0.5) * (1.0 - smoothstep(0.008, 0.014, hpx))
            + (vnoise(vec2(hdg.x / 0.035, hdg.y / 0.15) + 211.0) - 0.5) * 0.9
              * (1.0 - smoothstep(${HOOD_WEAVE_FADE[0].toFixed(4)}, ${HOOD_WEAVE_FADE[1].toFixed(4)}, hpx))
            // (hood pass, 11:35: a ~7 cm nap / yarn-lot octave for 8-15 m, a few px a streak, faded by its own size; was none)
            + (vnoise(vec2(hdg.x / 0.07, hdg.y / 0.25) + 491.0) - 0.5) * 0.8
              * (1.0 - smoothstep(${HOOD_NAP_FADE[0].toFixed(3)}, ${HOOD_NAP_FADE[1].toFixed(3)}, hpx));
          // (hood pass, 11:35) stitch dashes beside the seam (~8 mm out, ~1.2 cm a dash) that hold at the follow
          // camera: >= ~1 px wide (fainter instead), gone once a dash is under ~2 px
          float smw = max(0.0015, hpx * 0.8);
          float smx = (ax - 0.008) / smw;
          // (h26: anti-aliased ~1 cm thick-thread stitches (hoodDash, HOOD_STITCH_P), faded by their own period a
          // pixel; was hard-edged 6 mm dashes cut at 4-8 mm a pixel)
          float stM = exp(-smx * smx) * min(1.0, 0.002 / smw) * hoodDash(hSph, hSfp) * up;
          // h26: the flat-felled lap: a lighter, rubbed raised band on the +x side, a shadow line at its edge
          // (both as wide as ~1 px at least, fainter instead)
          float lapL = max(${HOOD_LAP_W.toFixed(4)}, 1.5 * hw), lpe = max(0.002, 0.5 * hw);
          float lapB = smoothstep(-0.002, 0.002, vHp.x) * (1.0 - smoothstep(lapL - lpe, lapL, vHp.x)) * up * (1.0 - open);
          float lez = (vHp.x - lapL - 0.5 * lpe) / max(0.002, hpx * 0.8);
          float lapE = exp(-lez * lez) * min(1.0, 0.0025 / max(0.002, hpx * 0.8)) * up * (1.0 - open);
          // h26: dotted thread rows on the turned face band and the lower hem (pale waxed thread over the dark line)
          float fsz = (vHp.z - ${HOOD_FACE_STITCH_Z.toFixed(3)}) / slw;
          float faceSt = exp(-fsz * fsz) * min(1.0, 0.003 / slw) * hoodDash(hFph, hFfp) * smoothstep(0.03, 0.06, vHp.y);
          float hemSt = exp(-hsz * hsz) * min(1.0, 0.003 / slw) * hoodDash(hHph, hHfp) * (1.0 - open);
          // h26: sweat / sebum / mud soiling from the neck edge up (ragged, ~2 cm streaks round the head)
          float soilY = vHp.y + 0.03 * (vnoise(vec2(hphi * 6.0, 5.0) + 931.0) - 0.5) + 0.02 * (vnoise(hs / 0.03 + 941.0) - 0.5);
          float hSoil = (1.0 - smoothstep(0.0, ${HOOD_SOIL_TOP.toFixed(3)}, soilY)) * (1.0 - open);
          // v12: the coat's mid-scale dye blotches (~12 / ~5 cm) and ~6 cm grime smudges
          float hdye = (vnoise(hs / 0.12 + 101.0) - 0.5) * 0.7 + (vnoise(hs / 0.05 + 131.0) - 0.5) * 0.3;
          float hdirt = smoothstep(0.55, 0.8, vnoise(hs / 0.06 + 181.0)) * (0.4 + 0.6 * (1.0 - smoothstep(0.02, 0.15, vHp.y)));
          hRidge = max(fs, 0.0) * hc;                           // (the fold tops' faint sheen, in the light pass)
          // v16: the worn, oily band where the hood meets the shoulders and the scarf (~6 cm, ragged top),
          // and lightly sun-bleached fold tops on the upper hood
          hCollar = (1.0 - smoothstep(0.02, 0.07 + 0.02 * vnoise(vec2(hphi * 5.0, 3.0)), vHp.y)) * (1.0 - open)
            * (0.7 + 0.3 * vnoise(vec2(hphi * 8.0, vHp.y * 25.0) + 61.0)) * hc;
          float rbleach = max(fs, 0.0) * smoothstep(0.08, 0.2, vHp.y);
          // the turned-back edge: a shadow line where the band is stitched down, the bead's crest lit
          float rz = (vHp.z - 0.088) / ${HOOD_RIM_W.toFixed(4)};
          float bead = exp(-rz * rz);
          float lz = (vHp.z - 0.072) / max(0.003, hw * 0.5);
          float tline = exp(-lz * lz) * min(1.0, 0.006 / hw);
          // running stitches beside the seam and along the turned band, ~6 mm apart, only up close
          float stA = 1.0 - smoothstep(0.0012, 0.0022, hpx);
          float stx = (ax - 0.0075) / 0.0012;
          float st = exp(-stx * stx) * step(0.45, fract((vHp.z - vHp.y) / 0.006)) * up * stA;
          float srz = (vHp.z - 0.079) / 0.0012;
          float st2 = exp(-srz * srz) * step(0.45, fract(hs.x / 0.006)) * stA;
          // coarse wool: a 6 mm twill up close, thread slubs running down the drape at the play camera
          vec2 hw6 = hs / 0.006;
          float tw = abs(fract(hw6.x + hw6.y) - 0.5) * 2.0;
          float twill = (1.0 - tw * tw - 0.6) * (1.0 - smoothstep(0.0018, 0.003, hpx));
          // w1: the slubs (vertical 2 cm x 16 cm streaks) replaced by an isotropic heathered grain (~1.8 cm,
          // ~4 cm), each octave faded by its own size, so the weave reads as a grain at the follow camera
          // without crawling (same two noise lookups)
          float slub = (vnoise(hs / 0.018 + 723.0) - 0.5) * (1.0 - smoothstep(0.009, 0.016, hpx))
            + (vnoise(hs / 0.04 + 743.0) - 0.5) * 0.8 * (1.0 - smoothstep(0.026, 0.042, hpx));
          // (hood pass, 11:35: seam groove HOOD_SEAM_GROOVE, ridges HOOD_SEAM_RIDGE, + stitch dashes; was groove 0.5, ridges 0.12)
          diffuseColor.rgb *= max(0.3, 1.0 + hc * (shade - groove * ${HOOD_SEAM_GROOVE.toFixed(2)} * ${HOOD_SEAM.toFixed(2)} + allow * ${HOOD_SEAM_RIDGE.toFixed(2)} * ${HOOD_SEAM.toFixed(2)}
            + stM * ${HOOD_SEAM_STITCH.toFixed(2)} - low
            - tline * 0.45 - bead * ${HOOD_RIM_DARK.toFixed(2)} - hemB * ${HOOD_HEM_DARK.toFixed(2)} - hemLine * 0.3 - openLine * 0.35 - lowGrime
            - hemBand * ${HOOD_HEM_BAND.toFixed(2)} + hdye * ${(HOOD_DYE * 2).toFixed(2)} - hdirt * ${HOOD_DIRT.toFixed(2)}
            - tuck * ${HOOD_TUCK_SHADE.toFixed(2)}
            + lapB * ${HOOD_LAP_LIGHT.toFixed(2)} - lapE * ${HOOD_LAP_EDGE.toFixed(2)} + (faceSt + hemSt) * ${HOOD_STITCH_LIGHT.toFixed(2)} // h26
            + st * 0.45 + st2 * 0.4 + twill * 0.25 + slub * ${HOOD_SLUB.toFixed(2)} + heather * ${HOOD_WEAVE.toFixed(2)} + hTw39 * ${PASS39.hoodTwillAmp.toFixed(2)}
            - hCollar / max(hc, 1e-3) * ${HOOD_COLLAR.toFixed(2)} + rbleach * ${HOOD_RIDGE_BLEACH.toFixed(2)}));
          {
            // (big pass 112, WEAVE112) the homespun read-scale weave on the hood wool (not round the face opening)
            // and its centre seam / lower hem stitch lines >= ~1.5 px wide, fainter (sqrt) with distance
            float w112k = step(0.5, uWeave112) * (1.0 - open);
            float wv112 = w112Weave(hs, hpx, 1301.0);
            diffuseColor.rgb *= max(0.3, 1.0 + hc * w112k * wv112 * ${(WEAVE112.amp * WEAVE112.hoodAmp).toFixed(3)});
            wvDH += hc * w112k * ${WEAVE112.relief.toFixed(5)} * vec2(dFdx(wv112), dFdy(wv112)) / wvPx;
            w112 = mix(w112, wv112, clamp(hc * w112k, 0.0, 1.0));
            w112M = max(w112M, clamp(hc * w112k, 0.0, 1.0));
            float hsw2 = max(0.0025, hpx * ${WEAVE112.seamW.toFixed(2)});
            float hsk2 = min(1.0, sqrt(0.004 / hsw2));
            float hca2 = ax / hsw2;
            float hhy2 = (vHp.y - ${(HOOD_HEM_Y + HOOD_HEM_W).toFixed(4)}) / hsw2;
            float hln2 = clamp(exp(-hca2 * hca2) * up + exp(-hhy2 * hhy2), 0.0, 1.0) * hsk2;
            diffuseColor.rgb *= max(0.3, 1.0 - hc * w112k * hln2 * ${WEAVE112.hemDark.toFixed(2)});
          }
          // rubbed, faded wool: the seam allowances and the fold ridges, in ~3 cm patches (v11: the rolled
          // edges are darker and rougher, not rubbed pale; v16: scaled by HOOD_WEAR)
          float wpat = 0.55 + 0.45 * vnoise(vHp.xy * 30.0 + vHp.z * 17.0); // ('patch' is reserved in GLSL ES 3.0)
          float wear = clamp(bead * 0.15 + allow * 0.35 + max(fs, 0.0) * 0.5, 0.0, 0.7) * wpat * ${HOOD_WEAR.toFixed(2)};
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), hc * wear);
          // w1: the turned-back face edge reads as a thick, rubbed, paler roll (its crest), the stitched line
          // behind it (tline) staying dark, so the fold has a lit top and a shadowed foot
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), hc * bead * (1.0 - groove) * ${HOOD_RIM_RUB.toFixed(2)});
          // w1: the grain's light flecks warmer / greyer, the dark ones cooler (mixed fleece)
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.97, 1.0, 1.03), vec3(1.05, 1.02, 0.94), smoothstep(-0.25, 0.25, slub)), hc * min(1.0, abs(slub) * 2.5));
          // (hood drape pass, 12:10) the drape folds' albedo: valleys darker, ridges catching a little light;
          // the rolled hem lighter, rubbed wool
          diffuseColor.rgb *= max(0.35, 1.0 + hc * (hDrF < 0.0 ? hDrF * ${HOOD_DRAPE_AO.toFixed(2)} : hDrF * ${HOOD_DRAPE_RIDGE.toFixed(2)}));
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), hc * hRoll * ${HOOD_HEM_ROLL_LIGHT.toFixed(2)});
          // h26: the slack wrinkles' valleys hold shadow, their ridges a little lighter; the lap rubbed greyer;
          // the soiling a warm brown-grey toward the neck edge
          diffuseColor.rgb *= max(0.4, 1.0 + hc * (hSl.y < 0.0 ? hSl.y * ${HOOD_SLACK_AO.toFixed(2)} : hSl.y * ${HOOD_SLACK_RIDGE.toFixed(2)}));
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), hc * lapB * 0.25);
          diffuseColor.rgb *= mix(vec3(1.0), ${v3(HOOD_SOIL_TINT)}, hc * hSoil * ${HOOD_SOIL.toFixed(2)});
        }` : ''}
        ${boots ? `
        // the boots and shin wraps (see BOOT_TOP); derivatives and map samples outside any branch
        float boot = 0.0, bootW = 0.0, bootH = 0.0, bootR = 0.6, trWet = 0.0; // (g1: trWet, the trousers' wet mud)
        {
          const vec3 W = vec3(0.3, 0.59, 0.11);
          vec3 p = vSp;
          vec3 n = normalize(vLn);
          float lpx = length(fwidth(vSp));                     // metres under one pixel
          float y = p.y;
          boot = (1.0 - smoothstep(${(BOOT_TOP - 0.02).toFixed(3)}, ${(BOOT_TOP + 0.01).toFixed(3)}, y)) * (1.0 - scarf);
          float pl = dot(sampledDiffuseColor.rgb, W);
          bootW = smoothstep(${(BOOT_TOP - 0.01).toFixed(3)}, ${(BOOT_TOP + 0.01).toFixed(3)}, y) * (1.0 - smoothstep(${(WRAP_TOP - 0.02).toFixed(3)}, ${WRAP_TOP.toFixed(3)}, y))
            * smoothstep(0.12, 0.22, pl) * (1.0 - scarf) * ${LEG_WRAP.toFixed(2)};
          float tone = mix(1.0, clamp(pl / max(dot(texture2D(map, vMapUv, 4.0).rgb, W), 1e-3), 0.7, 1.3), ${BOOT_PAINT_KEEP.toFixed(2)});
          // the sole, and the welt's stitched groove just above it (a line >= ~1 px; stitches up close)
          float sole = 1.0 - smoothstep(${(BOOT_SOLE_TOP - 0.003).toFixed(3)}, ${(BOOT_SOLE_TOP + 0.002).toFixed(3)}, y);
          float lw = max(0.002, lpx * 0.8);
          float wz = (y - ${(BOOT_SOLE_TOP + 0.006).toFixed(3)}) / lw;
          float welt = exp(-wz * wz) * min(1.0, 0.003 / lw);
          float taz = atan(n.x, n.z);                          // round the leg: 0 front, +-pi back
          float stF = 1.0 - smoothstep(0.0025, 0.0045, lpx);   // g1: thread dashes once a 7 mm stitch is >= ~2 px
          float wz2 = (y - ${(BOOT_SOLE_TOP + 0.006).toFixed(3)}) / 0.0012;
          float wst = exp(-wz2 * wz2) * step(0.5, fract((p.x + p.z) / 0.007)) * stF;
          // g1: a stitch row round the shaft ~1.2 cm under its top (groove >= ~1 px, thread up close)
          float tsz = (y - ${(BOOT_TOP - 0.012).toFixed(3)}) / lw;
          float tsg = exp(-tsz * tsz) * min(1.0, 0.003 / lw);
          float tsz2 = (y - ${(BOOT_TOP - 0.012).toFixed(3)}) / 0.0012;
          float tst = exp(-tsz2 * tsz2) * step(0.5, fract(taz * ${(20 / Math.PI).toFixed(4)})) * stF; // 40 stitches round (no seam at +-pi)
          // g1: the heel seam up the back of the shaft (on the rest normal's azimuth), a groove with thread
          float hb = atan(n.x, -n.z);
          float hsw = max(0.08, fwidth(hb) * 1.2);
          float hsd = hb / hsw;
          float hsm = smoothstep(${(BOOT_SOLE_TOP + 0.01).toFixed(3)}, ${(BOOT_SOLE_TOP + 0.03).toFixed(3)}, y) * (1.0 - smoothstep(${(BOOT_TOP - 0.01).toFixed(3)}, ${BOOT_TOP.toFixed(3)}, y)) * smoothstep(0.3, 0.7, -n.z);
          float hsg = exp(-hsd * hsd) * min(1.0, 0.08 / hsw) * hsm;
          float hsd2 = hb / 0.06;
          float hst = exp(-hsd2 * hsd2) * step(0.5, fract(y / 0.007)) * stF * hsm;
          // g1: the ankle flex folds: broad (~2.2 cm), across the front and round the sides, curving down to
          // the sides; dark valley, rubbed lit ridge, fading to an even crease shade below ~4 px a fold
          float ankle = smoothstep(0.06, 0.085, y) * (1.0 - smoothstep(0.15, 0.18, y)) * smoothstep(-0.4, 0.3, n.z);
          float ak = y / ${BOOT_G1.foldPer.toFixed(4)} + n.x * n.x * 0.7 + (legN(p, n, 0.03) - 0.5) * 0.9;
          float akF = 1.0 - smoothstep(${(BOOT_G1.foldPer / 5).toFixed(4)}, ${(BOOT_G1.foldPer / 3).toFixed(4)}, lpx);
          float akS = sin(ak * 6.2832) * (0.6 + 0.4 * legN(p + 0.7, n, 0.04));
          float aFold = ankle * akF * akS;                      // -1 valley .. 1 ridge
          // the toe's vamp creases (~1 cm, up close)
          float vamp = smoothstep(0.3, 0.7, n.y) * (1.0 - smoothstep(0.07, 0.1, y));
          float tk = p.z / 0.01 + (vnoise(vec2(p.x * 50.0, 4.0)) - 0.5) * 0.8;
          float cwt = max(0.12, lpx * 1.5 / 0.01);
          float crs = (1.0 - smoothstep(0.0, cwt * 0.5, abs(fract(tk + 0.5) - 0.5))) * min(1.0, 0.12 / cwt) * vamp
            * (0.5 + 0.5 * vnoise(vec2(p.x * 30.0 + p.z * 20.0, y * 25.0) + 7.0));
          crs = clamp(crs + max(-aFold, 0.0) * ${(BOOT_G1.foldDark / BOOT_CREASE).toFixed(2)} + ankle * (1.0 - akF) * 0.25, 0.0, 1.0);
          // scuffed toe cap and heel (faces turned forward / back, low on the boot), larger ~2 cm patches
          float toe = smoothstep(0.2, 0.7, n.z) * (1.0 - smoothstep(0.07, 0.11, y));
          float heel = smoothstep(0.3, 0.75, -n.z) * (1.0 - smoothstep(0.08, 0.13, y));
          float scuff = clamp((toe + heel) * (0.35 + 0.65 * smoothstep(0.25, 0.7, vnoise(p.xz * 45.0 + y * 30.0))), 0.0, 1.0) * (1.0 - sole);
          scuff = max(scuff, max(aFold, 0.0) * ${BOOT_G1.foldRub.toFixed(2)});
          // the rolled shaft top rubbed lighter
          float topR = (1.0 - smoothstep(max(0.004, lpx * 1.2), max(0.008, lpx * 2.0), ${BOOT_TOP.toFixed(3)} - y)) * smoothstep(${(BOOT_TOP - 0.015).toFixed(3)}, ${(BOOT_TOP - 0.008).toFixed(3)}, y);
          scuff = max(scuff, topR * ${BOOT_G1.topRub.toFixed(2)} * (0.6 + 0.4 * legN(p + 6.1, n, 0.02)));
          // g1 mud: packed along the welt and sole edge (wet in the groove, a pale dried crust on its top), patchy
          // caking above it instead of an even lower third; flecks up the shaft
          float rimTop = ${(BOOT_SOLE_TOP + 0.018).toFixed(3)} + 0.012 * (legN(vec3(p.x, 0.0, p.z) + 7.1, n, 0.03) - 0.5);
          float rimM = (1.0 - smoothstep(rimTop - 0.006, rimTop, y)) * (0.75 + 0.25 * vnoise(p.xz * 40.0 + 81.0));
          float mudTop = ${BOOT_MUD_TOP.toFixed(3)} * 0.8 + 0.025 * (vnoise(vec2(p.x * 25.0 + p.z * 25.0, 3.0)) - 0.5);
          float cake = (1.0 - smoothstep(mudTop * 0.6, mudTop, y)) * smoothstep(0.42, 0.62, legN(p + 9.1, n, 0.025))
            * (1.0 - toe * 0.6);
          float mud = max(rimM * ${BOOT_G1.rimMud.toFixed(2)}, cake * ${BOOT_G1.cake.toFixed(2)});
          float dryM = max(smoothstep(rimTop - 0.012, rimTop - 0.002, y) * rimM, cake * smoothstep(mudTop * 0.3, mudTop * 0.8, y));
          dryM = clamp(dryM * (0.7 + 0.5 * vnoise(p.xz * 35.0 + y * 25.0 + 101.0)), 0.0, 1.0);
          float fleck = smoothstep(0.72, 0.85, vnoise(vec2(p.x * 60.0 + p.z * 55.0, y * 60.0) + 9.0))
            * (1.0 - smoothstep(mudTop, ${BOOT_SPLASH_TOP.toFixed(3)}, y)) * smoothstep(mudTop * 0.8, mudTop, y);
          float mudA = clamp(max(mud, fleck * 0.85), 0.0, 1.0) * ${BOOT_MUD.toFixed(2)};
          vec3 mudC = mix(${v3(BOOT_MUD_WET)}, ${v3(TR_MUD_DRY)}, max(dryM, fleck)) * (0.85 + 0.3 * vnoise(p.xz * 45.0 + y * 30.0));
          vec3 bc = ${v3(BOOT_G1.leather)} * tone * (1.0 - crs * ${BOOT_CREASE.toFixed(2)});
          bc = mix(bc, ${v3(BOOT_G1.scuff)}, scuff * ${BOOT_G1.scuffAmt.toFixed(2)});
          bc *= (1.0 - welt * 0.5) * (1.0 - tsg * 0.45) * (1.0 - hsg * 0.45);
          bc = mix(bc, ${v3(BOOT_G1.thread)}, max(wst, max(tst, hst)) * 0.7);
          bc = mix(bc, ${v3(BOOT_SOLE)}, sole * (1.0 - rimM * 0.5));
          bc = mix(bc, mudC, mudA);
          float oilP = smoothstep(0.5, 0.75, legN(p + 11.1, n, 0.05)) * (1.0 - scuff);
          // the shin wraps: coarse wool bands spiralling up the shin (around the rest normal's azimuth),
          // rounded, darker where one band overlaps the next, heathered, splashed
          float ws = y / ${WRAP_PITCH.toFixed(3)} + atan(n.x, n.z) / 6.2832;
          float wb = abs(fract(ws) - 0.5) * 2.0;
          float wedW = max(0.15, lpx * 2.4 / ${WRAP_PITCH.toFixed(3)});
          float wedge = smoothstep(1.0 - wedW, 1.0, wb) * min(1.0, 0.15 / wedW);
          vec3 wc = ${v3(WRAP_WOOL)} * (0.8 + 0.35 * (1.0 - wb * wb)) * (1.0 - wedge * 0.5)
            * (0.85 + 0.3 * vnoise(vec2(ws * 3.0, y * 80.0) + 21.0));
          wc = mix(wc, mudC, fleck * 0.6);
          diffuseColor.rgb = mix(diffuseColor.rgb, bc, boot);
          diffuseColor.rgb = mix(diffuseColor.rgb, wc, bootW);
          bootH = boot * (-crs * 0.0004 + aFold * 0.0012 - welt * 0.0005 - (tsg + hsg) * 0.0003 + mud * 0.0008) + bootW * ((1.0 - wb * wb) * 0.0012 - wedge * 0.0006);
          // g1: a dull oil sheen in patches, scuffs and the sole matte, wet / dry mud 0.6 / 0.95
          bootR = mix(mix(mix(mix(${BOOT_G1.rough[0].toFixed(2)}, ${BOOT_G1.rough[1].toFixed(2)}, oilP), ${BOOT_G1.rough[2].toFixed(2)}, scuff), 0.9, sole), mix(0.6, 0.95, dryM), mudA);
          // (not cloth / leather any more: no view-only rim, no generic finish)
          cloth *= 1.0 - clamp(boot + bootW, 0.0, 1.0);
          leather *= 1.0 - clamp(boot + bootW, 0.0, 1.0);
          // g1: the trousers (see TR_KNEE): the cloth left above the boot
          float tr = clamp(cloth, 0.0, 1.0) * smoothstep(${(BOOT_TOP - 0.005).toFixed(3)}, ${(BOOT_TOP + 0.01).toFixed(3)}, y);
          float tbk = smoothstep(0.1, 0.55, -n.z);              // faces turned back
          // 3-4 sagging folds behind the knee, curving with the leg's sides
          float kb = tbk * smoothstep(${(TR_KNEE - 0.075).toFixed(3)}, ${(TR_KNEE - 0.04).toFixed(3)}, y) * (1.0 - smoothstep(${(TR_KNEE + 0.025).toFixed(3)}, ${(TR_KNEE + 0.06).toFixed(3)}, y));
          float kph = y / ${TR_KNEE_PER.toFixed(4)} - n.x * n.x * 0.9 + (legN(p + 2.1, n, 0.04) - 0.5);
          float kF = 1.0 - smoothstep(${(TR_KNEE_PER / 5).toFixed(4)}, ${(TR_KNEE_PER / 3).toFixed(4)}, lpx);
          float kS = sin(kph * 6.2832) * kF * kb * (0.65 + 0.35 * legN(p + 3.3, n, 0.05));
          // the slack stacked over the boot top: irregular, tighter folds all round
          float sb = smoothstep(${BOOT_TOP.toFixed(3)}, ${(BOOT_TOP + 0.01).toFixed(3)}, y) * (1.0 - smoothstep(${(BOOT_TOP + TR_STACK_H * 0.5).toFixed(3)}, ${(BOOT_TOP + TR_STACK_H).toFixed(3)}, y));
          float sph = (y - ${BOOT_TOP.toFixed(3)}) / ${TR_STACK_PER.toFixed(4)} + (legN(p + 4.7, n, 0.025) - 0.5) * 1.6 + n.x * 0.5;
          float sF = 1.0 - smoothstep(${(TR_STACK_PER / 5).toFixed(4)}, ${(TR_STACK_PER / 3).toFixed(4)}, lpx);
          float sS = sin(sph * 6.2832) * sF * sb;
          float tFold = kS + sS * 0.8;                          // -1 valley .. 1 ridge
          // folds too fine for the pixel leave an even crease shade
          diffuseColor.rgb *= max(0.4, 1.0 + tr * ((tFold < 0.0 ? tFold * ${TR_KNEE_AO.toFixed(2)} : tFold * ${TR_KNEE_RIDGE.toFixed(2)})
            - (kb * (1.0 - kF) + sb * (1.0 - sF)) * 0.12));
          // the knee front rubbed paler and greyer, in patches
          float kd = (y - ${(TR_KNEE + 0.01).toFixed(3)}) / 0.045;
          float kRub = smoothstep(0.2, 0.65, n.z) * exp(-kd * kd) * (0.5 + 0.5 * smoothstep(0.3, 0.7, legN(p + 5.9, n, 0.02)));
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), tr * kRub * ${TR_KNEE_RUB.toFixed(2)});
          // mud: a soaked dark band over the boot top; ~3 cm splashes thinning up to TR_MUD_H, more on the back,
          // wet and dark low, a pale dried crust higher; ~8 mm flecks only up close, a faint dust haze instead
          float th = clamp((y - ${BOOT_TOP.toFixed(3)}) / ${TR_MUD_H.toFixed(3)}, 0.0, 1.0);
          float sThr = mix(0.5, 0.84, th) - tbk * 0.08;
          float spl = smoothstep(sThr, sThr + 0.1, legN(p + 13.1, n, 0.03)) * (1.0 - smoothstep(0.85, 1.0, th));
          float tfF = 1.0 - smoothstep(0.003, 0.006, lpx);
          float sFine = smoothstep(0.75, 0.86, legN(p + 15.3, n, 0.008)) * tfF * (1.0 - th);
          float soak = 1.0 - smoothstep(0.02, 0.05 + 0.025 * legN(p + 17.7, n, 0.03), y - ${BOOT_TOP.toFixed(3)});
          float tMud = clamp(max(max(spl, sFine), soak * 0.9), 0.0, 1.0) * ${TR_MUD.toFixed(2)} * (0.75 + 0.25 * tbk);
          float tDry = clamp(th * 1.6 + legN(p + 19.3, n, 0.02) - 0.5, 0.0, 1.0) * (1.0 - soak);
          vec3 tMudC = mix(${v3(TR_MUD_WET)}, ${v3(TR_MUD_DRY)}, tDry) * (0.85 + 0.3 * legN(p + 21.9, n, 0.012));
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(TR_MUD_DRY)} * 0.8, tr * (1.0 - th) * (1.0 - tMud) * (0.15 + 0.15 * (1.0 - tfF)));
          diffuseColor.rgb = mix(diffuseColor.rgb, tMudC, tr * tMud);
          trWet = tr * tMud * (1.0 - tDry);
          bootH += tr * (kS * 0.0025 + sS * 0.0018 + spl * 0.0004);
        }` : ''}
        float coatWet = 0.0;                                    // (read by the roughness below)
        float coatGrime = 0.0;                                  // c6: (read by the coat's sun sheen below)
        float coatFold22 = 0.0, coatSeam22 = 0.0;               // p22: the coat's fold value / seam groove for the sky fill (HUNTER_READ)
        ${coat ? `
        float cpx = length(fwidth(vCp));                        // metres of coat under one pixel
        float cw = max(0.0045, cpx * 1.6);
        float cff = 1.0 - smoothstep(0.9, 1.8, fwidth(cphi) * ${COAT_FOLDS.toFixed(1)}); // folds finer than ~2 px go flat
        const float ce = 0.0015;
        vec3 coatGrad = vec3(coatH(vCp + vec3(ce, 0, 0), vHem, cw, cff) - coatH(vCp - vec3(ce, 0, 0), vHem, cw, cff),
          coatH(vCp + vec3(0, ce, 0), vHem + ce, cw, cff) - coatH(vCp - vec3(0, ce, 0), vHem - ce, cw, cff),
          coatH(vCp + vec3(0, 0, ce), vHem, cw, cff) - coatH(vCp - vec3(0, 0, ce), vHem, cw, cff)) / (2.0 * ce) * coat;
        {
          float ax = abs(vCp.x);
          // fold valleys hold shadow (darker than ridges lift), a little less over the shoulder blades
          float fold0 = coatFold(vCp);
          float fn = fold0 * cff * min(1.0, coatFoldDepth(vCp.y) / 0.011);
          // v5: deeper valleys and brighter ridges, so the drape reads in the coat's own shadow too
          float shade = fn < 0.0 ? fn * ${COAT_CREASE.toFixed(2)} : fn * 0.6; // (0.75/0.45 still read faint from 3-4.5 m behind; c3 valleys COAT_CREASE)
          // w1: the fold shade spreads and fades out toward the hem (COAT_HEM_FADE)
          float hemFade = mix(${COAT_HEM_FADE[2].toFixed(2)}, 1.0, smoothstep(${COAT_HEM_FADE[0].toFixed(3)}, ${COAT_HEM_FADE[1].toFixed(3)}, vHem));
          shade *= hemFade;
          {
            // c4: the back's drape below the belt as broad light / dark bands, faded by the metres a pixel only,
            // stronger toward the hem; the pull creases and the blousing at the belt above it
            float bfade = 1.0 - smoothstep(${COAT_BACK_FADE[0].toFixed(3)}, ${COAT_BACK_FADE[1].toFixed(3)}, cpx);
            float bl = coatBackLow(vCp) * bfade * hemFade; // (w1: faded toward the hem; was 0.6 + 0.4 x toward the hem)
            shade += (fold0 < 0.0 ? fold0 : fold0 * 0.6) * bl * ${COAT_BACK_BAND.toFixed(2)};
            vec2 pl = coatPull(vCp);
            shade += (pl.x * ${COAT_PULL.toFixed(2)} + pl.y) * bfade;
            // c4: the centre back vent: a gap opening toward the hem, its lapped edges a little lighter
            float vh = 1.0 - smoothstep(0.0, ${COAT_VENT_H.toFixed(3)}, vHem);
            float vgap = ${(COAT_VENT_OPEN * 0.5).toFixed(4)} * vh * vh;
            float vw = max(0.002, cpx * 0.8);
            float vback = smoothstep(-0.02, -0.08, vCp.z) * smoothstep(0.0, 0.15, vh);
            float vent = (1.0 - smoothstep(vgap, vgap + vw, ax)) * vback * min(1.0, (vgap + 0.002) / vw);
            float vez = (ax - vgap - vw * 1.5) / vw;
            shade += -vent * ${COAT_VENT_DARK.toFixed(2)} + exp(-vez * vez) * vback * 0.2;
          }
          coatFold22 = coat * clamp(shade, -0.8, 0.5);          // p22: ridges catch the sky fill, valleys do not
          float groove = exp(-ax * ax / (cw * cw)) * smoothstep(-0.02, -0.08, vCp.z);
          float sa = (ax - 2.4 * cw) / cw;
          float allow = exp(-sa * sa) * smoothstep(-0.02, -0.08, vCp.z);
          float band = 1.0 - smoothstep(${COAT_HEM.toFixed(3)} - 0.005, ${COAT_HEM.toFixed(3)} + max(0.005, cw), vHem);
          // v5: coarse plain-woven wool (6 mm cells, 3 mm threads) instead of the fine twill, faded once a
          // pixel covers more than ~2/3 of a thread; and thread-wise slubs (uneven yarn: ~2 cm wide streaks,
          // long along the warp / weft) that still read at the play camera (~9 mm a pixel) and fade only when
          // a streak would be under ~2 px. A running stitch 1.2 cm above the hem band, only up close.
          vec2 cs = vec2(cphi * 0.19, vCp.y);                   // metres across / down the cloth
          // v12: a 2/2 wool twill (diagonal ribs, 6 mm repeat) and a felted fuzz mottle (~4 mm), both only up
          // close: gone once a pixel covers ~half a rib (twill) / ~4 mm (felt)
          vec2 cw6 = cs / ${(COAT_WEAVE / 2).toFixed(4)};
          float tw = abs(fract((cw6.x + cw6.y) * 0.5) - 0.5) * 2.0;
          float cweave = (1.0 - tw * tw - 0.6) * (1.0 - smoothstep(${(COAT_WEAVE * 0.3).toFixed(4)}, ${(COAT_WEAVE * 0.5).toFixed(4)}, cpx))
            + (vnoise(cs / 0.004 + 7.0) - 0.5) * ${(COAT_FELT / 0.28).toFixed(3)} * (1.0 - smoothstep(0.002, 0.004, cpx));
          // w1: the vertical slubs (2 cm x 16 cm streaks: part of the pinstripe) replaced by an isotropic heathered
          // grain in two octaves (~2 cm, ~4.5 cm), each faded by its own size so it holds at play distance
          // without crawling (same two noise lookups as the slubs had)
          float heath = (vnoise(cs / 0.02 + 711.0) - 0.5) * (1.0 - smoothstep(0.01, 0.018, cpx))
            + (vnoise(vec2(cs.x / 0.045, cs.y / 0.038) + 733.0) - 0.5) * 0.8 * (1.0 - smoothstep(0.028, 0.045, cpx));
          const float slub = 0.0;
          float sd = (vHem - ${(COAT_HEM + 0.012).toFixed(3)}) / 0.0015;
          float st = exp(-sd * sd) * step(0.45, fract(cphi * 0.19 / 0.007))
            * (1.0 - smoothstep(0.0012, 0.0022, cpx));
          // c3: a coarse twill mottle that stays at 4-8 m as value, not texels: diagonal ~1 cm wales and
          // ~3 cm yarn-lot streaks, each faded by its own size
          vec2 cdg = vec2(cs.x + cs.y, cs.x - cs.y) * 0.7071;
          float ctm = (vnoise(vec2(cdg.x / 0.01, cdg.y / 0.045) + 261.0) - 0.5) * (1.0 - smoothstep(0.006, 0.011, cpx))
            + (vnoise(vec2(cdg.x / 0.03, cdg.y / 0.13) + 281.0) - 0.5) * 0.9
              * (1.0 - smoothstep(${COAT_TWILL_FADE[0].toFixed(4)}, ${COAT_TWILL_FADE[1].toFixed(4)}, cpx));
          // c3: the hem's stitch line kept to >= ~1 px at play distance (fainter instead of thinner)
          float hsw = max(0.0015, cpx * 0.8);
          float hsd = (vHem - ${(COAT_HEM + 0.012).toFixed(3)}) / hsw;
          float hemSt = exp(-hsd * hsd) * min(1.0, 0.003 / hsw);
          // b1 (COAT_TWILL_READ): a heavy 2/2 twill that reads at the follow camera: soft sinusoidal diagonal
          // wales (no harmonics), wavering a little, faded by the wale phase's own screen derivative so it is
          // gone before ~2.5 px a wale (no crawl while walking); its strength varies with the yarn (~3 cm)
          float twp = (cs.x + cs.y) * 0.7071 / ${COAT_TWILL_READ.per.toFixed(4)} + (vnoise(cs / 0.05 + 801.0) - 0.5) * ${COAT_TWILL_READ.wander.toFixed(2)};
          float twf = 1.0 - smoothstep(${COAT_TWILL_READ.fade[0].toFixed(2)}, ${COAT_TWILL_READ.fade[1].toFixed(2)}, length(vec2(dFdx(twp), dFdy(twp))));
          float twr = sin(twp * 6.2832) * twf * (0.65 + 0.7 * vnoise(cs / 0.03 + 819.0));
          coatNap = mix(coatNap, clamp(twr * 0.4 + heath * 0.6, -0.5, 0.5), coat);
          diffuseColor.rgb *= max(0.3, 1.0 + coat * (shade - groove * 0.45 + allow * 0.08 - band * ${COAT_HEM_DARK.toFixed(2)} + cweave * 0.28 + slub * 0.32 + st * 0.4
            + ctm * ${COAT_TWILL_MOTTLE.toFixed(2)} - hemSt * ${COAT_HEM_STITCH.toFixed(2)} + heath * ${COAT_HEATHER.toFixed(2)} + twr * ${COAT_TWILL_READ.amp.toFixed(2)}));
          {
            // (big pass 112, WEAVE112) the homespun read-scale weave (albedo, true-slope relief, fuzz-rim breakup);
            // computed outside any branch (derivatives), switched by the uniform
            float w112k = step(0.5, uWeave112);
            float wv112 = w112Weave(cs, cpx, 1201.0);
            diffuseColor.rgb *= max(0.3, 1.0 + coat * w112k * wv112 * ${WEAVE112.amp.toFixed(2)});
            wvDH += coat * w112k * ${WEAVE112.relief.toFixed(5)} * vec2(dFdx(wv112), dFdy(wv112)) / wvPx;
            coatNap = mix(coatNap, clamp(wv112 * 1.2, -0.5, 0.5), clamp(coat * w112k * ${WEAVE112.nap.toFixed(2)}, 0.0, 1.0));
            w112 = mix(w112, wv112, clamp(coat * w112k, 0.0, 1.0));
            w112M = max(w112M, clamp(coat * w112k, 0.0, 1.0));
          }
          {
            // p39 (PASS39, off with 'noweave'): the twill's wales as a true-slope relief, and pale thick-thread
            // dashes on the hem's stitch line (anti-aliased, gone once a stitch period is under ~3 px)
            float p39W = cdb(524288.0) ? 0.0 : 1.0;
            vec2 twd39 = vec2(dFdx(twp), dFdy(twp));
            wvDH += coat * p39W * ${(2 * Math.PI * PASS39.twillRelief).toFixed(6)} * cos(twp * 6.2832) * twf * (0.65 + 0.7 * vnoise(cs / 0.03 + 819.0)) * twd39 / wvPx;
            float hdP39 = cs.x / ${PASS39.hemStitchP.toFixed(4)};
            float hdF39 = fwidth(hdP39);
            float hdT39 = abs(fract(hdP39) - 0.5) * 2.0;
            float hdE39 = hdF39 * 2.0 + 1e-3;
            float hemDash39 = hemSt * (1.0 - smoothstep(0.5 - hdE39, 0.5 + hdE39, hdT39)) * (1.0 - smoothstep(0.2, 0.34, hdF39));
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(PASS39.hemThread)} * (0.85 + 0.3 * vnoise(cs / 0.03 + 877.0)), coat * hemDash39 * ${PASS39.hemThreadMix.toFixed(2)} * p39W);
          }
          // w1: the light flecks of the heather a little warmer / greyer (mixed fleece), the dark ones cooler
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.97, 1.0, 1.03), vec3(1.05, 1.02, 0.94), smoothstep(-0.25, 0.25, heath)), coat * min(1.0, abs(heath) * 2.5));
          // c3: grime in the deepest creases (warm, dark), not only shade
          float cgr = smoothstep(0.25, 0.6, -fn) * (0.6 + 0.4 * vnoise(cs / 0.05 + 301.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.58, 0.52), coat * cgr * ${COAT_CREASE_GRIME.toFixed(2)});
          {
            // v11: mid-scale structure for the hunt camera. Stitched seam lines down the centre back and the
            // two side-back panels, never thinner than ~1 px (fainter instead), with puckered shade beside
            // them; uneven dye; sun-bleached shoulders / upper back; a darker damp lower third.
            float slw = max(0.003, cpx * 1.0);
            float lineK = min(1.0, 0.004 / slw);
            float back = smoothstep(-0.02, -0.08, vCp.z);
            float dc = ax / slw;                                // the centre back seam
            float dp = (abs(cphi) - ${COAT_PANEL_PHI.toFixed(2)}) * 0.19; // metres from a panel seam
            float dpl = dp / slw;
            float ds = (abs(cphi) - ${COAT_SIDE_PHI.toFixed(2)}) * 0.19; // c3: metres from a side seam
            float dsl = ds / slw;
            float seamL = (exp(-dc * dc) * back + exp(-dpl * dpl) + exp(-dsl * dsl)) * lineK * smoothstep(-0.02, 0.02, vHem);
            // c3: the raised, lighter ridge either side of every seam (the pressed allowances), ~1.5 line widths out
            float ro = slw * 1.6 + 0.002;
            float rc = (ax - ro) / slw, rp = (abs(dp) - ro) / slw, rs = (abs(ds) - ro) / slw;
            float seamR = (exp(-rc * rc) * back + exp(-rp * rp) + exp(-rs * rs)) * lineK * smoothstep(-0.02, 0.02, vHem);
            coatSeam22 = coat * clamp(seamL - 0.5 * seamR, -1.0, 1.0); // p22: (>= ~1 px lines, fainter instead)
            float near = exp(-ax * ax / 0.0006) * back + exp(-dp * dp / 0.0006) + exp(-ds * ds / 0.0006); // within ~2.5 cm of a seam
            float pucker = near * sin(vCp.y / 0.03 * 6.2832 + vnoise(vec2(cphi * 4.0, vCp.y * 8.0)) * 3.0);
            float dye = (vnoise(cs / 0.12 + 101.0) - 0.5) * 0.7 + (vnoise(cs / 0.05 + 131.0) - 0.5) * 0.3;
            float damp = (1.0 - smoothstep(0.15, 0.4, vHem)) * (0.6 + 0.4 * vnoise(cs / 0.08 + 151.0));
            // c3: water tide-marks on the lower two-thirds: ~15-20 cm blotches, a little darker inside, with a
            // darker dried rim (the rim ~1.5 cm wide, so it holds at play distance)
            float tn = vnoise(cs / 0.17 + 321.0);
            float tdz = (tn - 0.62) / 0.035;
            float stain = (exp(-tdz * tdz) + smoothstep(0.62, 0.75, tn) * 0.4) * (1.0 - smoothstep(0.55, 0.85, vCp.y));
            diffuseColor.rgb *= max(0.3, 1.0 + coat * (-seamL * ${COAT_SEAM_LINE.toFixed(2)} + seamR * ${COAT_SEAM_RIDGE.toFixed(2)} + pucker * ${COAT_PUCKER.toFixed(2)}
              + dye * ${(COAT_DYE * 2).toFixed(2)} - damp * ${COAT_DAMP.toFixed(2)} - stain * ${COAT_STAIN.toFixed(2)}));
            {
              // (big pass 112, WEAVE112) the seams at the follow camera: a stitched line >= ~1.5 px wide whose
              // strength falls with the sqrt of its width (fainter, not thinner), a lighter pressed ridge beside it,
              // pale thick-thread dashes on it (anti-aliased, gone once a stitch is under ~3 px); and the hem's
              // stitch line the same way. Phases / derivatives outside any branch.
              float w112k = step(0.5, uWeave112);
              float sw2 = max(0.0025, cpx * ${WEAVE112.seamW.toFixed(2)});
              float sk2 = min(1.0, sqrt(0.004 / sw2));
              float a2 = ax / sw2, p2 = dp / sw2, s2 = ds / sw2;
              float hy2 = (vHem - ${(COAT_HEM + 0.012).toFixed(3)}) / sw2;
              float on2 = smoothstep(-0.02, 0.02, vHem);
              float ln2 = (exp(-a2 * a2) * back + exp(-p2 * p2) + exp(-s2 * s2)) * on2 + exp(-hy2 * hy2);
              float ro2 = sw2 * 1.8 + 0.002;
              float ra2 = (ax - ro2) / sw2, rp2 = (abs(dp) - ro2) / sw2, rs2 = (abs(ds) - ro2) / sw2;
              float rg2 = (exp(-ra2 * ra2) * back + exp(-rp2 * rp2) + exp(-rs2 * rs2)) * on2;
              float stP2 = vCp.y / ${WEAVE112.stitchP.toFixed(4)};
              float stF2 = fwidth(stP2);
              float stT2 = abs(fract(stP2) - 0.5) * 2.0;
              float stE2 = stF2 * 2.0 + 1e-3;
              float dash2 = (1.0 - smoothstep(0.5 - stE2, 0.5 + stE2, stT2)) * (1.0 - smoothstep(0.2, 0.34, stF2));
              float ln2c = clamp(ln2, 0.0, 1.0) * sk2 * coat * w112k;
              diffuseColor.rgb *= max(0.3, 1.0 - ln2c * ${WEAVE112.seamDark.toFixed(2)} + clamp(rg2, 0.0, 1.0) * sk2 * coat * w112k * ${WEAVE112.seamRidge.toFixed(2)});
              float sl2 = clamp(exp(-a2 * a2) * back + exp(-p2 * p2) + exp(-s2 * s2), 0.0, 1.0) * on2;
              diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(PASS39.hemThread)} * (0.85 + 0.3 * vnoise(vCp.xy / 0.03 + 887.0)), clamp(sl2 * dash2 * sk2 * coat * w112k * ${WEAVE112.stitchMix.toFixed(2)}, 0.0, 1.0));
            }
            // (c3: the sun-fade in blotches, not an even band)
            float sun = smoothstep(1.05, 1.35, vCp.y) * (0.15 + 0.85 * smoothstep(0.3, 0.7, vnoise(cs / 0.09 + 171.0)));
            diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), coat * sun * ${COAT_SUN.toFixed(2)});
          }
          // rubbed, faded wool: the bottom ~3.5 cm of the hem, the seam allowances, and the fold ridges below
          // the belt where the legs brush them, in ~3 cm patches
          float wpat = 0.55 + 0.45 * vnoise(vec2(cphi * 9.0, vCp.y * 30.0));
          float wear = clamp((1.0 - smoothstep(0.0, 0.035, vHem)) * 0.7 + allow * 0.3
            + max(fn, 0.0) * 0.45 * (1.0 - smoothstep(0.9, 1.15, vCp.y)), 0.0, 0.7) * wpat;
          diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), coat * wear);
          {
            // c5: big shapes (COAT_PANEL). A gentle vertical gradient: lighter, greyer shoulders, darker skirt.
            float gy = smoothstep(${COAT_PANEL.gradY[0].toFixed(3)}, ${COAT_PANEL.gradY[1].toFixed(3)}, vCp.y);
            diffuseColor.rgb *= 1.0 + coat * (mix(${COAT_PANEL.gradLow.toFixed(3)}, ${COAT_PANEL.gradTop.toFixed(3)}, gy) - 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), coat * gy * gy * ${COAT_PANEL.gradTopGrey.toFixed(2)});
            // each cut panel its own dye lot: split at the centre back, the panel seams and the side seams
            // (index from |phi| and the side), blended over ~1 cm either side of a seam
            float aphi = abs(cphi);
            float pb = 0.05 / 0.19;                               // ~1 cm of blend, in radians
            float pIdx = smoothstep(-pb, pb, aphi - ${COAT_PANEL_PHI.toFixed(2)}) + smoothstep(-pb, pb, aphi - ${COAT_SIDE_PHI.toFixed(2)});
            float pSide = smoothstep(-0.01, 0.01, vCp.x);
            float pt = sin(pIdx * 2.1 + pSide * 1.3 + 0.7);       // a fixed tone per panel, -1..1
            diffuseColor.rgb *= 1.0 + coat * pt * ${COAT_PANEL.panelTone.toFixed(3)};
            // a soft shadow on one side of every seam (the lapped allowance)
            float sw = ${COAT_PANEL.seamShadowW.toFixed(3)};
            float d1 = (aphi - ${COAT_PANEL_PHI.toFixed(2)}) * 0.19, d2 = (aphi - ${COAT_SIDE_PHI.toFixed(2)}) * 0.19;
            float ssh = (smoothstep(0.0, 0.004, d1) * (1.0 - smoothstep(0.0, sw, d1)) + smoothstep(0.0, 0.004, d2) * (1.0 - smoothstep(0.0, sw, d2))
              + smoothstep(0.0, 0.004, vCp.x) * (1.0 - smoothstep(0.0, sw, vCp.x)) * smoothstep(-0.02, -0.08, vCp.z))
              * smoothstep(-0.02, 0.02, vHem);
            diffuseColor.rgb *= 1.0 - coat * ssh * ${COAT_PANEL.seamShadow.toFixed(2)};
          }
          {
            // c6 construction (COAT_WEAR): the seams' soft inset shadow and a dark line that hold at play
            // distance, the thread line only up close; the turned hem band's rolled edge and its top line
            float back = smoothstep(-0.02, -0.08, vCp.z);
            float dpm = (abs(cphi) - ${COAT_PANEL_PHI.toFixed(2)}) * 0.19;   // metres from a panel seam
            float above = smoothstep(-0.02, 0.03, vHem);
            const float iw2 = ${(COAT_WEAR.seamInsetW * COAT_WEAR.seamInsetW).toFixed(6)};
            float ins = (exp(-ax * ax / iw2) * back + exp(-dpm * dpm / iw2)) * above;
            float lw = max(0.0025, cpx * 1.2);
            float lk = min(1.0, 0.009 / lw);
            float lc = ax / lw, lp = dpm / lw;
            float sln = (exp(-lc * lc) * back + exp(-lp * lp)) * lk * above;
            float tnear = 1.0 - smoothstep(0.0006, 0.0012, cpx);
            float tc0 = (ax - 0.004) / 0.0008, tp0 = (abs(dpm) - 0.004) / 0.0008;
            float thr = (exp(-tc0 * tc0) * back + exp(-tp0 * tp0)) * step(0.4, fract(vCp.y / 0.006)) * tnear * above;
            float hRoll = smoothstep(0.002, 0.007, vHem) * (1.0 - smoothstep(0.012, 0.022, vHem));
            float htw = max(0.006, cpx);
            float htd = (vHem - ${COAT_HEM.toFixed(3)}) / htw;
            float hTop = exp(-htd * htd) * min(1.0, 0.012 / htw);
            diffuseColor.rgb *= max(0.3, 1.0 - coat * (ins * ${COAT_WEAR.seamInset.toFixed(2)} + sln * ${COAT_WEAR.seamLine.toFixed(2)} + hTop * ${COAT_WEAR.hemTop.toFixed(2)}));
            diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), coat * clamp(thr * ${COAT_WEAR.thread.toFixed(2)} + hRoll * ${COAT_WEAR.hemRoll.toFixed(2)}, 0.0, 0.8));
            // c6 abrasion: next to the leather (its halo in a coarse mip of the paint; not the scarf), the outer
            // shoulder tops, under the arms at the side seams, fold ridges; in ~4 cm patches
            vec3 nb = textureLod(map, vMapUv, ${COAT_WEAR.strapLod.toFixed(1)}).rgb;
            float nrg = nb.r / max(nb.g, 1e-3);
            float nStrap = smoothstep(0.62, 0.95, nrg) * (1.0 - smoothstep(1.8, 2.4, nrg)) * (cdb(256.0) ? 0.0 : 1.0);
            float aphi2 = abs(cphi);
            float shTopW = smoothstep(1.22, 1.34, vCp.y) * smoothstep(0.45, 0.9, aphi2);
            float sideW = smoothstep(0.98, 1.08, vCp.y) * (1.0 - smoothstep(1.28, 1.36, vCp.y)) * exp(-(aphi2 - ${COAT_SIDE_PHI.toFixed(2)}) * (aphi2 - ${COAT_SIDE_PHI.toFixed(2)}) / 0.06);
            float wp2 = smoothstep(0.25, 0.65, vnoise(cs / 0.04 + 631.0));
            float wear2 = clamp(nStrap * ${COAT_WEAR.strap.toFixed(2)} + shTopW * ${COAT_WEAR.shoulder.toFixed(2)} + sideW * ${COAT_WEAR.side.toFixed(2)}
              + max(fn, 0.0) * ${COAT_WEAR.ridge.toFixed(2)}, 0.0, 0.7) * wp2;
            diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb) * vec3(0.97, 0.98, 1.0), coat * wear2);
          }
          {
            // c6 grime (COAT_WEAR): darker, desaturated warm grey rising 15-25 cm from the hem, ragged, stronger
            // at the back and between the legs, with splash blotches above; the fine octave fades by the pixel
            float gLeg = exp(-ax * ax / 0.004) * smoothstep(-0.02, -0.08, vCp.z);   // ~6 cm either side of the centre back
            float gTop = (${COAT_WEAR.grimeH[0].toFixed(3)} + ${(COAT_WEAR.grimeH[1] - COAT_WEAR.grimeH[0]).toFixed(3)} * vnoise(vec2(cphi * 3.0, 61.0))
              + 0.03 * (vnoise(vec2(cphi * 12.0, 67.0)) - 0.5)) * (1.0 + 0.3 * gLeg);
            float gz = max(vHem, 0.0) / gTop;
            float gn = vnoise(vec2(cphi * 0.19 / 0.07, vHem / 0.06) + 501.0)
              + (vnoise(vec2(cphi * 0.19 / 0.025, vHem / 0.025) + 523.0) - 0.5) * 0.5 * (1.0 - smoothstep(0.006, 0.012, cpx));
            float gb = clamp((1.0 - smoothstep(0.3, 1.0, gz)) * (0.45 + gn), 0.0, 1.0);
            float gs = smoothstep(0.66, 0.78, vnoise(vec2(cphi * 0.19 / 0.05, vHem / 0.05) + 547.0)) * (1.0 - smoothstep(0.7, 1.6, gz));
            float gBack = mix(${COAT_WEAR.grimeSide.toFixed(2)}, 1.0, 1.0 - smoothstep(0.4, 1.4, abs(cphi)));
            float grime = clamp(max(gb, gs * ${COAT_WEAR.splash.toFixed(2)}) * gBack * (1.0 + ${COAT_WEAR.grimeLegs.toFixed(2)} * gLeg), 0.0, 1.0) * smoothstep(-0.03, 0.0, vHem);
            float gl0 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
            vec3 gcol = mix(diffuseColor.rgb, vec3(gl0) * ${v3(COAT_WEAR.grimeTint)}, ${COAT_WEAR.grimeDesat.toFixed(2)}) * ${(1 - COAT_WEAR.grimeDark).toFixed(2)};
            diffuseColor.rgb = mix(diffuseColor.rgb, gcol, coat * grime * ${COAT_WEAR.grime.toFixed(2)});
            coatGrime = coat * grime;
          }
          // v5: the hem drags through the forest floor: the bottom 15-25 cm (ragged top line) is soaked dark
          // brown, wettest and darkest at the edge, with dried paler crust patches and ~3-4 cm splashes above
          // the line. Also frayed: the last ~1 cm darker in uneven tufts.
          // (v12: the mud line at COAT_MUD_TOP, 10-15 cm, was 15-25 cm)
          float mudTop = ${COAT_MUD_TOP[0].toFixed(3)} + ${(COAT_MUD_TOP[1] - COAT_MUD_TOP[0]).toFixed(3)} * vnoise(vec2(cphi * 5.0, 7.0)) + 0.02 * (vnoise(vec2(cphi * 22.0, 3.0)) - 0.5);
          float mud = 1.0 - smoothstep(mudTop * 0.45, mudTop, vHem);
          // (c3: splashes up to COAT_SPLASH_TOP, thinning with height)
          float splash = smoothstep(0.6 + 0.12 * smoothstep(mudTop, ${COAT_SPLASH_TOP.toFixed(3)}, vHem), 0.8, vnoise(vec2(cphi * 0.19 / 0.035, vCp.y / 0.035) + 91.0))
            * (1.0 - smoothstep(mudTop, ${COAT_SPLASH_TOP.toFixed(3)}, vHem));
          float mudA = clamp(max(mud, splash * 0.8), 0.0, 1.0) * smoothstep(-0.03, 0.0, vHem);
          float dry = smoothstep(0.45, 0.75, vnoise(vec2(cphi * 0.19 / 0.05, vCp.y / 0.04) + 33.0)) * smoothstep(0.02, 0.06, vHem);
          vec3 mudC = mix(vec3(0.03, 0.021, 0.013), vec3(0.075, 0.056, 0.035), dry);
          float fray = (1.0 - smoothstep(0.0, 0.012, vHem)) * (0.5 + 0.5 * step(0.5, fract(cphi * 0.19 / 0.008 + vnoise(vec2(cphi * 30.0, 1.0)))));
          diffuseColor.rgb = mix(diffuseColor.rgb, mudC * (0.85 + 0.3 * vnoise(vec2(cphi * 0.19 / 0.03, vCp.y / 0.03))), coat * mudA * 0.85);
          {
            // c5: the bottom ~10-15 cm (ragged top) dusted lighter and greyer over the cloth and the dried mud,
            // less over the wet mud at the very edge; the fray below stays on top
            float dTop = ${COAT_PANEL.hemDustH[0].toFixed(3)} + ${(COAT_PANEL.hemDustH[1] - COAT_PANEL.hemDustH[0]).toFixed(3)} * vnoise(vec2(cphi * 4.0, 41.0));
            float dust = (1.0 - smoothstep(dTop * 0.6, dTop, vHem)) * smoothstep(-0.03, 0.0, vHem)
              * (0.7 + 0.3 * vnoise(vec2(cphi * 0.19 / 0.06, vHem / 0.05) + 431.0)) * (1.0 - mudA * (1.0 - dry) * 0.7);
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(COAT_PANEL.hemDustC)}, coat * dust * ${COAT_PANEL.hemDust.toFixed(2)});
          }
          diffuseColor.rgb *= 1.0 - coat * fray * 0.35 * (1.0 - smoothstep(0.0015, 0.004, cpx));
          // v12: the frayed edge itself: a ragged band 0.5-2 cm high (its height wandering every ~3 cm round
          // the hem) of lighter, greyed, mud-dusted loose fibres, over the mud; reads at play distance
          float frayH = 0.005 + 0.015 * vnoise(vec2(cphi * 0.19 / 0.03, 17.0));
          float frayE = (1.0 - smoothstep(frayH * 0.6, frayH, vHem)) * smoothstep(-0.03, 0.0, vHem);
          vec3 frayC = mix(wornWool(diffuseColor.rgb), vec3(0.09, 0.075, 0.058), 0.45);
          diffuseColor.rgb = mix(diffuseColor.rgb, frayC, coat * frayE * ${COAT_FRAY.toFixed(2)});
          coatWet = coat * mudA * (1.0 - dry) * (1.0 - smoothstep(0.02, 0.1, vHem)) * (1.0 - frayE);
          {
            // c3: the front opening (the cloth of these parts at the centre front, which the coat mask leaves
            // out): a rubbed, lighter ~1.5 cm band either side of a dark gap line, in patches, above the hem
            float cf = cloth * smoothstep(2.4, 2.8, abs(cphi)) * smoothstep(0.02, 0.05, vCp.z) * (1.0 - smoothstep(1.3, 1.38, vCp.y));
            float fgw = max(0.002, cpx * 0.8);
            float fgd = ax / fgw;
            float gap = exp(-fgd * fgd) * min(1.0, 0.004 / fgw);
            float fe = exp(-ax * ax / 0.00022) * (1.0 - gap) * (0.5 + 0.5 * vnoise(vec2(vCp.y / 0.04, 5.0) + 341.0));
            diffuseColor.rgb = mix(diffuseColor.rgb, wornWool(diffuseColor.rgb), cf * fe * ${COAT_FRONT_EDGE.toFixed(2)});
            diffuseColor.rgb *= 1.0 - cf * gap * ${(COAT_FRONT_EDGE * 0.9).toFixed(2)};
          }
        }` : ''}
        ${CLOTH63_MAP({ coat, hood, sp0: !!sp0, hard, boots, relief: hood || coat || (arm && !!sp0) })}
        ${COAT141_MAP({ hood, coat })}
        ${HUNTER145_MAP({ coat })}`)
      .replace('#include <normal_fragment_maps>', `vec3 nPre = normal; // d1: the vertex normal before any bump (the sun-facing gate, the bump switch)
        #include <normal_fragment_maps>
        if (cdb(64.0)) normal = nPre;
        ${boots ? `
        {
          // boots: creases, welt, caked mud; wrap bands; trouser folds
          // p42 (PASS42): a true slope (height change a pixel / vSp metres a pixel) x scale, faded once a pixel
          // is coarse, clamped; 'norelief42' is the old metre derivative (no visible relief)
          vec2 bD42 = vec2(dFdx(bootH), dFdy(bootH));
          vec2 bPx42 = max(vec2(length(dFdx(vSp)), length(dFdy(vSp))), vec2(1e-5));
          vec2 bS42 = bD42 / bPx42 * ${PASS42.boot.scale.toFixed(3)} * (1.0 - smoothstep(${PASS42.boot.fade[0].toFixed(4)}, ${PASS42.boot.fade[1].toFixed(4)}, max(bPx42.x, bPx42.y)));
          bS42 *= min(1.0, ${PASS42.boot.cap.toFixed(3)} / max(length(bS42), 1e-5));
          normal = perturbNormalArb(-vViewPosition, normal, cdb(2097152.0) ? bD42 : bS42, faceDirection);
        }` : ''}
        ${hard ? `
        {
          // glove / bracer: the rounded edge and the dents as a screen-space bump (three's own bump routine)
          // p42 (PASS42): as the boots, a true slope over vPp metres a pixel ('norelief42': the old one)
          vec2 dH = vec2(dFdx(hlH), dFdy(hlH));
          vec2 gPx42 = max(vec2(length(dFdx(vPp)), length(dFdy(vPp))), vec2(1e-5));
          vec2 gS42 = dH / gPx42 * ${PASS42.glove.scale.toFixed(3)} * (1.0 - smoothstep(${PASS42.glove.fade[0].toFixed(4)}, ${PASS42.glove.fade[1].toFixed(4)}, max(gPx42.x, gPx42.y)));
          gS42 *= min(1.0, ${PASS42.glove.cap.toFixed(3)} / max(length(gS42), 1e-5));
          normal = perturbNormalArb(-vViewPosition, normal, cdb(2097152.0) ? dH : gS42, faceDirection);
        }` : ''}
        ${coat ? `
        {
          float gl = length(coatGrad);
          if (gl > 1e-5 && !cdb(128.0)) {
            vec3 gv = normalize(normalMatrix * coatGrad) * gl;
            normal = normalize(normal - (gv - normal * dot(gv, normal)));
          }
        }` : ''}
        ${hood ? `
        {
          float gl = length(hoodGrad);
          if (gl > 1e-5) {
            vec3 gv = normalize(normalMatrix * hoodGrad) * gl;
            normal = normalize(normal - (gv - normal * dot(gv, normal)));
          }
          // (hood drape pass, 12:10) the drape folds as a screen-derivative bump (metres), on the hood wool only
          // p39: perturbNormalArb normalises its screen basis, so a metre height's derivative tilted the normal
          // by the metres a pixel only; now a true slope (x drapeRelief, clamped), unless 'noweave'
          vec2 hdD = vec2(dFdx(hDr), dFdy(hDr));
          vec2 hdT = hdD / wvPx * ${PASS39.drapeRelief.toFixed(2)};
          hdT *= min(1.0, ${PASS39.drapeSlopeMax.toFixed(2)} / max(length(hdT), 1e-5));
          normal = perturbNormalArb(-vViewPosition, normal, (cdb(524288.0) ? hdD : hdT) * hc, faceDirection);
          // (big pass 90, HOOD90) the big back folds' model-space slope (as hoodGrad)
          float g90 = length(h90g) * clamp(hc, 0.0, 1.0);
          if (g90 > 1e-5) {
            vec3 gv90 = normalize(normalMatrix * h90g) * g90;
            normal = normalize(normal - (gv90 - normal * dot(gv90, normal)));
          }
        }` : ''}
        ${hood || coat || (arm && sp0) ? `
        {
          // p39 (PASS39): the weave's relief (coat / sleeve / hood twill), slope clamped; zero where faded
          vec2 wd = wvDH * min(1.0, ${PASS39.weaveSlopeMax.toFixed(2)} / max(length(wvDH), 1e-5));
          vec3 nW = perturbNormalArb(-vViewPosition, normal, wd, faceDirection);
          if (length(wvDH) > 1e-6 && !cdb(524288.0)) normal = nW;
        }` : ''}
        ${shoulder ? `
        {
          float gl = length(shGrad);
          if (gl > 1e-5) {
            vec3 gv = normalize(normalMatrix * shGrad) * gl;
            normal = normalize(normal - (gv - normal * dot(gv, normal)));
          }
        }` : ''}
        ${sp0 ? `
        {
          float gl = length(scarfGrad);
          if (gl > 1e-5) {
            vec3 gv = normalize(normalMatrix * scarfGrad) * gl;
            normal = normalize(normal - (gv - normal * dot(gv, normal)));
          }
        }` : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.97, cloth);
        ${hood ? `roughnessFactor = mix(roughnessFactor, ${HOOD_ROUGH.toFixed(2)}, hc); // the hood wool, matte (hood pass, 11:35: HOOD_ROUGH; was 1.0)
        roughnessFactor = mix(roughnessFactor, ${HOOD_COLLAR_ROUGH.toFixed(2)}, hCollar); // the worn, oily band (hood pass, 11:35; was 0.8)` : ''}
        roughnessFactor = mix(roughnessFactor, 0.98 - 0.06 * scarfGrime, scarf); // wool: no glare; grime a little greasy (sc14: was 0.94)
        roughnessFactor = mix(roughnessFactor, ${LEATHER_ROUGH.toFixed(2)}, leather); // (L1; was 0.4)
        roughnessFactor = mix(roughnessFactor, mix(${SH_ROUGH[0].toFixed(2)} - 0.08 * shOil + (cdb(1048576.0) ? 0.2 : ${PASS39.topRough.toFixed(2)}) * shTop, ${SH_ROUGH[1].toFixed(2)}, shEdge / max(shL, 1e-3)), shL); // v17: ~0.55-0.6, burnished edges 0.35; (p39) the rubbed top a slight sheen (was matte, 'noburnish')
        roughnessFactor = clamp(roughnessFactor - shPeb * ${SH_B1.pebbleRough.toFixed(2)}, 0.0, 1.0); // b1: pebble valleys duller, tops a little oilier
        roughnessFactor = mix(roughnessFactor, ${PASS39.burnRough.toFixed(2)}, shBurn39); // p39: the burnt edge burnished
        roughnessFactor = mix(roughnessFactor, 1.0, coat);
        // (big pass 112, WEAVE112) the wool's roughness spread by the yarn: packed weft bars / warp streaks a little
        // smoother, fluffy slubs fully matte (w112M is 0 with ?weave112=0)
        roughnessFactor = mix(roughnessFactor, mix(${WEAVE112.roughLo.toFixed(2)}, ${WEAVE112.roughHi.toFixed(2)}, smoothstep(-0.25, 0.25, -w112)), clamp(w112M, 0.0, 1.0));
        roughnessFactor = mix(roughnessFactor, 0.78, coatWet); // the soaked hem edge: a dull damp sheen that moves with the sun
        ${boots ? 'roughnessFactor = mix(roughnessFactor, bootR, boot); roughnessFactor = mix(roughnessFactor, 1.0, bootW); roughnessFactor = mix(roughnessFactor, 0.65, trWet); // oiled leather 0.52-0.62, scuffs 0.8, sole 0.9, wet / dry mud 0.6 / 0.95; wool wraps 1; g1: wet mud on the trousers 0.65' : ''}
        ${pale ? `roughnessFactor = mix(roughnessFactor, ${hood ? '0.67 + 0.09 * paleRecess - 0.06 * paleRub' : `${HL_ROUGH[0].toFixed(2)} + 0.08 * paleRecess - ${(HL_ROUGH[0] - HL_ROUGH[1]).toFixed(2)} * paleRub`}, pale); // ${hood ? 'hardened leather 0.61-0.76: soot duller, rubbed edges a little burnished' : 'hardened leather: low gloss, rubbed edges burnished'}` : ''}
        ${hard ? 'roughnessFactor = mix(roughnessFactor, 0.55, hlStrap); // laces / straps' : ''}
        // (big pass 63, CLOTH63) leather a little smoother, the oiled patches more (c63L is 0 with 'nocloth63')
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, max(${CLOTH63.roughMin.toFixed(2)}, roughnessFactor - ${CLOTH63.rough.toFixed(2)} - ${CLOTH63.oilRough.toFixed(2)} * c63Oil)), c63L);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // under the forest's trees the hunter fell to a near-black figure: the sky / bounce light alone is
        // lifted (the sun-lit side is unchanged), as the bark's shade lift does for the trunks
        // b1 (COAT_WOOL): on the coat / sleeve wool the lift drops to COAT_WOOL.sunLift where the sun reaches it
        // (in shade it stays), part of its sky light is made neutral-warm, and its specular is cut
        float wool = ${coat || (arm && sp0) ? 'clamp(cloth, 0.0, 1.0)' : '0.0'};
        float woolSun = 0.0;
        // d1: the shadow map's visibility counts only on faces turned to the sun (SUN_FACE_GATE, vertex normal);
        // on averted faces it flips in texel blocks (acne / bias leaks), which lit angular patches on the hem
        float dbgVis = 1.0, sunFace = 1.0;
        #if NUM_DIR_LIGHTS > 0
          dbgVis = dot(directLight.color, vec3(0.3, 0.59, 0.11)) / max(dot(directionalLights[ NUM_DIR_LIGHTS - 1 ].color, vec3(0.3, 0.59, 0.11)), 1e-4);
          sunFace = cdb(8.0) ? 1.0 : smoothstep(${SUN_FACE_GATE[0].toFixed(2)}, ${SUN_FACE_GATE[1].toFixed(2)}, dot(normalize(nPre), directLight.direction));
        #endif
        ${coat || (arm && sp0) ? `
        #if NUM_DIR_LIGHTS > 0
          #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
            woolSun = dbgVis;
          #else
            woolSun = smoothstep(0.05, 0.3, dot(reflectedLight.directDiffuse, vec3(0.3, 0.59, 0.11)) / max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-3));
          #endif
          woolSun = smoothstep(${COAT_WOOL.sun[0].toFixed(2)}, ${COAT_WOOL.sun[1].toFixed(2)}, woolSun) * sunFace;
        #endif` : ''}
        if (!cdb(8192.0)) reflectedLight.indirectDiffuse *= ${HUNTER_SHADE_LIFT.toFixed(2)} * (1.0 - wool * woolSun * ${(1 - COAT_WOOL.sunLift / HUNTER_SHADE_LIFT).toFixed(3)});
        ${coat || (arm && sp0) ? `
        if (!cdb(8192.0)) reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse,
          vec3(dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.59, 0.11))) * ${v3(COAT_WOOL.skyTint)} / ${lumOf(COAT_WOOL.skyTint).toFixed(4)}, wool * ${COAT_WOOL.skyNeutral.toFixed(2)});
        {
          float wSpec = 1.0 - wool * ${COAT_WOOL.specCut.toFixed(2)} * (1.0 - clamp(coatWet * 1.5, 0.0, 1.0)); // (the damp hem keeps its sheen)
          reflectedLight.directSpecular *= wSpec;
          reflectedLight.indirectSpecular *= wSpec;
        }` : ''}
        // L1: the sky reflection on leather cut and warmed, so it no longer greys the brown out
        reflectedLight.indirectSpecular *= mix(vec3(1.0), ${v3(LEATHER_ENV_TINT)} * ${LEATHER_ENV.toFixed(2)}, clamp(leather, 0.0, 1.0));
        #if defined( RE_IndirectDiffuse )
        {
          // s2: a faint sky rim on every cloth silhouette, facing up more than down (the ambient /
          // hemisphere irradiance, so it follows the scene's sky and stays dim under the trees)
          float srim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          float sup = 0.35 + 0.65 * clamp(0.5 + 0.5 * dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0);
          if (!cdb(2.0)) reflectedLight.indirectDiffuse += cloth${hood ? ` * (1.0 - hc * ${HOOD_SKY_RIM_CUT.toFixed(2)})` : ''} * srim * srim * srim * sup * ${CLOTH_SKY_RIM.toFixed(2)} * (irradiance + iblIrradiance) * wornWool(diffuseColor.rgb);
        }
        #endif
        #if NUM_DIR_LIGHTS > 0
        {
          // s4 (SHADE_RIM): the open sky caught by the fibre fuzz on the silhouette, only in the sun's shadow
          const vec3 kLw = vec3(0.3, 0.59, 0.11);
          // f1 (FOREST_SHADE): the forest-interior zone, the same numbers as world.js's CANOPY_BOUNCE
          vec3 fsPos = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
          float fsZone = smoothstep(${FOREST_SHADE.z[0].toFixed(1)}, ${FOREST_SHADE.z[1].toFixed(1)}, fsPos.z)
            * smoothstep(${FOREST_SHADE.clearR[0].toFixed(1)}, ${FOREST_SHADE.clearR[1].toFixed(1)}, length(fsPos.xz - vec2(${FOREST_SHADE.clearing[0].toFixed(1)}, ${FOREST_SHADE.clearing[1].toFixed(1)})));
          float kr = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          float kUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          float kDir = mix(${SHADE_RIM.side.toFixed(2)}, 1.0, smoothstep(0.0, 0.8, kUp)) * smoothstep(-0.35, 0.05, kUp);
          #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
            // after the light loop directLight is the last directional light with its shadow applied
            float kSun = dot(directLight.color, kLw) / max(dot(directionalLights[ NUM_DIR_LIGHTS - 1 ].color, kLw), 1e-4);
          #else
            float kSun = smoothstep(0.05, 0.3, dot(reflectedLight.directDiffuse, kLw) / max(dot(diffuseColor.rgb, kLw), 1e-3));
          #endif
          float kShade = 1.0 - smoothstep(${SHADE_RIM.sun[0].toFixed(2)}, ${SHADE_RIM.sun[1].toFixed(2)}, kSun) * sunFace; // (d1: x sunFace, averted faces are shade)
          float kMask = clamp(cloth + leather * ${SHADE_RIM.leather.toFixed(2)} + scarf * ${SHADE_RIM.scarf.toFixed(2)} + pale * ${SHADE_RIM.pale.toFixed(2)}, 0.0, 1.0);
          vec3 kTint = ${v3(SHADE_RIM.tint)} / ${(SHADE_RIM.tint[0] * 0.3 + SHADE_RIM.tint[1] * 0.59 + SHADE_RIM.tint[2] * 0.11).toFixed(4)};
          float fsK = fsZone * kShade;
          {
            // f1: in the forest's shade only. The coat / hood wool's sky + bounce light raised and nudged blue
            // (its blue-grey parts from the brown-grey bark); the leather picks up a warm red-brown sheen of the
            // green-brown bounce (broad, stronger toward grazing); the red scarf keeps its saturation.
            vec3 fsD = reflectedLight.indirectDiffuse;
            float fsL = dot(fsD, kLw);
            vec3 fsWool = fsD * ${FOREST_SHADE.wool.toFixed(2)} * ${v3(FOREST_SHADE.woolTint)} / ${lumOf(FOREST_SHADE.woolTint).toFixed(4)};
            fsD = mix(fsD, fsWool, clamp(cloth, 0.0, 1.0) * fsK);
            vec3 fsScarf = max(mix(vec3(fsL), reflectedLight.indirectDiffuse, ${SCARF_SC14.forestSat.toFixed(2)}), 0.0) * ${FOREST_SHADE.scarfLift.toFixed(2)}; // (sc14: FOREST_SHADE.scarfSat 1.3 -> SCARF_SC14.forestSat)
            fsD = mix(fsD, fsScarf, clamp(scarf, 0.0, 1.0) * fsK);
            fsD += clamp(leather, 0.0, 1.0) * (1.0 - clamp(cloth, 0.0, 1.0)) * fsK * (${FOREST_SHADE.leatherBase.toFixed(2)} + ${FOREST_SHADE.leatherK.toFixed(2)} * pow(kr, ${FOREST_SHADE.leatherPow.toFixed(1)}))
              * fsL * ${v3(FOREST_SHADE.leatherTint)} / ${lumOf(FOREST_SHADE.leatherTint).toFixed(4)};
            if (!cdb(4096.0)) reflectedLight.indirectDiffuse = fsD;
          }
          // f1: the rim's gain goes from SHADE_RIM.k to FOREST_SHADE.rimK inside the forest
          float kGain = mix(${SHADE_RIM.k.toFixed(2)}, ${FOREST_SHADE.rimK.toFixed(2)}, fsZone);
          if (!cdb(4.0)) reflectedLight.indirectDiffuse += kMask * kShade * kDir * pow(kr, ${SHADE_RIM.pow.toFixed(1)}) * kGain * dot(reflectedLight.indirectDiffuse, kLw) * kTint;
        }
        #endif
        #if NUM_DIR_LIGHTS > 0
          float rim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
          reflectedLight.directDiffuse += (cloth * (1.0 - coat) * (1.0 - wool)${hood ? ' * (1.0 - hc)' : ''} + scarf * 0.1) * rim * rim * rim * ${CLOTH_SUN_RIM.toFixed(2)} * diffuseColor.rgb * directionalLights[0].color;
          ${shoulder ? `
          {
            // the shoulder leather: a thin, oily highlight on the rubbed edges, sun-lit and shadowed
            vec3 lv = normalize(vViewPosition);
            vec3 lh = normalize(directLight.direction + lv);
            float ndl = clamp(dot(normal, directLight.direction), 0.0, 1.0);
            float ndh = clamp(dot(normal, lh), 0.0, 1.0);
            float ndh2 = ndh * ndh, ndh4 = ndh2 * ndh2, ndh8 = ndh4 * ndh4, ndh16 = ndh8 * ndh8;
            // v17: the leather's specular kept mainly on the burnished edges and the high points
            float specKeep = 1.0 - shL * ${(1 - SH_SPEC_FLAT).toFixed(2)} * (1.0 - shEdge / max(shL, 1e-3));
            reflectedLight.directSpecular *= specKeep;
            reflectedLight.indirectSpecular *= specKeep;
            reflectedLight.directSpecular += shEdge * ${SH_OIL_HI.toFixed(2)} * ndh16 * ndh8 * ndl * vec3(1.0, 0.92, 0.8) * directLight.color;
            // v11: the burnished rim's top edge (faces turned up) catches the sun as a thin lit line
            float rup = smoothstep(0.2, 0.8, dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)));
            reflectedLight.directSpecular += shRim * rup * ndl * ${SH_RIM_TOP.toFixed(2)} * vec3(1.0, 0.9, 0.75) * directLight.color;
          }` : ''}
          ${hard ? `
          {
            // glove / bracer: a thin, sun-lit highlight on the rubbed edges
            vec3 lv = normalize(vViewPosition);
            vec3 lh = normalize(directLight.direction + lv);
            float ndl = clamp(dot(normal, directLight.direction), 0.0, 1.0);
            float ndh = clamp(dot(normal, lh), 0.0, 1.0);
            float ndh2 = ndh * ndh, ndh4 = ndh2 * ndh2, ndh8 = ndh4 * ndh4, ndh16 = ndh8 * ndh8;
            reflectedLight.directSpecular += pale * paleRub * ${HL_HI.toFixed(2)} * ndh16 * ndh8 * ndl * vec3(1.0, 0.95, 0.85) * directLight.color;
          }` : ''}
          ${hood ? `
          {
            // the hood's fibre fuzz: sun-lit, wrapped past the terminator, strongest against the light so the
            // outline glows when backlit; a paler, greyer tint of the wool
            vec3 hv = normalize(vViewPosition);
            float hwl = clamp((dot(normal, directLight.direction) + 0.45) / 1.45, 0.0, 1.0);
            float hbh = clamp(dot(directLight.direction, -hv), 0.0, 1.0);
            float hr = 1.0 - clamp(dot(normal, hv), 0.0, 1.0);
            // v12: matte wool: the GGX specular (the soft plastic sheen at grazing angles) cut to HOOD_SPEC, and
            // the fuzz kept only as a faint sun-lit sheen on the fold tops (HOOD_SHEEN)
            reflectedLight.directSpecular *= 1.0 - hc * ${(1 - HOOD_SPEC).toFixed(2)} + hCollar * ${HOOD_COLLAR_SPEC.toFixed(2)}; // (v16: some back on the oily band; v20 HOOD_COLLAR_SPEC)
            reflectedLight.indirectSpecular *= 1.0 - hc * ${(1 - HOOD_SPEC).toFixed(2)} + hCollar * ${(HOOD_COLLAR_SPEC * 0.5).toFixed(2)};
            reflectedLight.directDiffuse += hc * (${HOOD_FUZZ.toFixed(2)} * ${(1 - HOOD_SKY_RIM_CUT).toFixed(2)} * hr * hr * (0.15 + 0.85 * hbh) * 0.5
              + ${HOOD_SHEEN.toFixed(2)} * hRidge * hr) * hwl * wornWool(diffuseColor.rgb) * directLight.color;
            // (hood pass, 11:35) the fabric sheen only at grazing angles: a thin soft rim (hr^4) on the silhouette,
            // not on faces turned up (the crown); and the sky light on the up-facing crown damped. (was: none)
            float hup = smoothstep(0.4, 0.85, dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)));
            // h26: the nap. Fibres brushed down the hood: where the sun comes along the nap a patch dims, against
            // it the fibre tips light up, and the patches (hNap) lie differently, so the crown's light breaks up
            // and moves with the sun instead of one even cap; the up-facing crown's direct light flattened a
            // little (dense wool, not a smooth shell). Down the hood in view space, on the surface:
            vec3 hdn = normalize(normalMatrix * vec3(0.0, -1.0, 0.0));
            vec3 hnt = hdn - normal * dot(hdn, normal);
            float hntl = length(hnt);
            float hnapL = dot(directLight.direction, hnt / max(hntl, 1e-3)) * min(1.0, hntl * 3.0);
            reflectedLight.directDiffuse *= max(0.0, 1.0 + hc * (${HOOD_NAP_LIGHT.toFixed(2)} * hNap * hnapL - ${HOOD_CROWN_FLAT.toFixed(2)} * hup));
            float hr2 = hr * hr;
            reflectedLight.directDiffuse += hc * ${HOOD_GRAZE.toFixed(2)} * hr2 * hr2 * (1.0 - hup) * hwl * wornWool(diffuseColor.rgb) * directLight.color;
            reflectedLight.indirectDiffuse *= 1.0 - hc * hup * ${HOOD_CROWN_SKY.toFixed(2)};
            // w1 (HOOD_FUZZ_RIM): the wool's fibre fuzz as a soft, broad rim on the silhouette (not the crown):
            // sun-lit (wrapped past the terminator, stronger backlit) and a share of the sky light
            float hfz = pow(hr, ${HOOD_FUZZ_RIM.pow.toFixed(1)}) * (1.0 - 0.8 * hup) * (1.0 + ${HOOD_FUZZ_RIM.grain.toFixed(2)} * hFzN); // (h26: broken by the grain)
            reflectedLight.directDiffuse += hc * ${HOOD_FUZZ_RIM.sun.toFixed(2)} * hfz * hwl * (0.5 + 0.5 * hbh) * wornWool(diffuseColor.rgb) * directLight.color;
            reflectedLight.indirectDiffuse *= 1.0 + hc * ${HOOD_FUZZ_RIM.sky.toFixed(2)} * hfz;
          }` : ''}
          {
            // the scarf's fibre fuzz: sun-lit (shadowed, wrapped past the terminator, strongest with the sun
            // behind), broader than the rim, paler and less saturated than the dye
            vec3 sv = normalize(vViewPosition);
            // sc14: as an albedo ratio on the diffuse light: tops turned to the sky sun-bleached (paler, greyer),
            // faces turned down and the back faces (inner turn-backs) darker; the wool's gloss cut
            float sUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
            vec3 sAlb = mix(vec3(1.0), ${v3(SCARF_SC14.sunTint)}, smoothstep(0.1, 0.8, sUp) * ${SCARF_SC14.sunFade.toFixed(2)})
              * (1.0 - smoothstep(-0.1, -0.7, sUp) * ${SCARF_SC14.under.toFixed(2)}) * (faceDirection < 0.0 ? ${(1 - SCARF_SC14.inner).toFixed(2)} : 1.0);
            sAlb = mix(vec3(1.0), sAlb, clamp(scarf, 0.0, 1.0));
            reflectedLight.directDiffuse *= sAlb;
            reflectedLight.indirectDiffuse *= sAlb;
            float sSpec = 1.0 - clamp(scarf, 0.0, 1.0) * ${(1 - SCARF_SC14.spec).toFixed(2)};
            reflectedLight.directSpecular *= sSpec;
            reflectedLight.indirectSpecular *= sSpec;
            float swl = clamp((dot(normal, directLight.direction) + 0.4) / 1.4, 0.0, 1.0);
            float sbh = clamp(dot(directLight.direction, -sv), 0.0, 1.0);
            float sfz = 1.0 - clamp(dot(normal, sv), 0.0, 1.0);
            vec3 fzC = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) * vec3(1.6, 1.1, 0.8), 0.4); // (sc13: warmer, not pink; was 1.7/1.05/0.9)
            // sc14: an edge-only rim (sfz^3, was ^2 across the whole scarf), a little stronger to stay readable
            reflectedLight.directDiffuse += scarf * ${(SCARF_FUZZ * 1.3).toFixed(2)} * pow(sfz, ${SCARF_SC14.rimPow.toFixed(1)}) * swl * (0.3 + 0.7 * sbh) * fzC * directLight.color;
          }
          ${coat || (arm && sp0) ? `
          {
            // b1 (COAT_NAP): the wool's nap, replacing the coat's rim^3 x albedo sun rim (and the sleeves' generic
            // one): a broader soft rim of paler, greyer fibre tips, sun-lit (wrapped past the terminator, stronger
            // backlit; after the light loop directLight is the sun with its shadow applied) plus a share of the
            // sky light, broken up by the twill / heather (coatNap); grime and mud dull it
            vec3 cv = normalize(vViewPosition);
            float wrapL = clamp((dot(normal, directLight.direction) + 0.35) / 1.35, 0.0, 1.0);
            float behind = clamp(dot(directLight.direction, -cv), 0.0, 1.0);
            float napR = pow(rim, ${COAT_NAP.pow.toFixed(1)}) * (1.0 + coatNap * ${(COAT_NAP.breakup * 2).toFixed(2)}) * wool
              * (1.0 - coatGrime * ${COAT_WEAR.grimeSheen.toFixed(2)}) * (1.0 - clamp(coatWet * 1.5, 0.0, 1.0));
            float napL = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
            vec3 napC = mix(diffuseColor.rgb, vec3(napL) * vec3(1.06, 1.03, 0.97), ${COAT_NAP.desat.toFixed(2)}) * ${COAT_NAP.pale.toFixed(2)};
            // d1: the sun term only on faces turned to the sun (past the terminator the shadow map leaks in blocks)
            float napSun = cdb(8.0) ? 1.0 : smoothstep(-0.05, 0.2, dot(normalize(nPre), directLight.direction));
            if (cdb(1.0)) napR = 0.0;
            reflectedLight.directDiffuse += napR * napSun * wrapL * (0.35 + 0.65 * behind) * ${COAT_NAP.sun.toFixed(2)} * napC * directLight.color;
            reflectedLight.indirectDiffuse *= 1.0 + napR * ${COAT_NAP.sky.toFixed(2)};
          }` : ''}
        #endif
        {
          // k1: the backlit figure (BACKLIT_RIM), leather / cloth separation in shade (SHADE_SEP), contact
          // shadow under the overlaps (CONTACT_AO) and the hood's deep inside (HOOD_INNER)
          const vec3 bLw = vec3(0.3, 0.59, 0.11);
          vec3 bv = normalize(vViewPosition);
          float bR = 1.0 - clamp(dot(normal, bv), 0.0, 1.0);
          float bLeather = clamp(leather, 0.0, 1.0) * (1.0 - clamp(cloth, 0.0, 1.0));
          #if NUM_DIR_LIGHTS > 0
          if (!cdb(16384.0)) {
            vec3 bl = directLight.direction;
            float bAmt = smoothstep(${BACKLIT_RIM.behind[0].toFixed(2)}, ${BACKLIT_RIM.behind[1].toFixed(2)}, dot(bl, -bv))
              * (cdb(8.0) ? 1.0 : smoothstep(${BACKLIT_RIM.gate[0].toFixed(2)}, ${BACKLIT_RIM.gate[1].toFixed(2)}, dot(normalize(nPre), bl)));
            if (bAmt > 0.0) {
              // cloth: soft, broad fuzz glow of fibre tips lit through
              float bLum = dot(diffuseColor.rgb, bLw);
              float bCloth = clamp(cloth + scarf * ${BACKLIT_RIM.scarf.toFixed(2)}, 0.0, 1.0) * (1.0 - clamp(coatWet * 1.5, 0.0, 1.0));
              float bFz = 1.0 + ${(BACKLIT_RIM.clothFuzz * 2).toFixed(2)} * (vnoise(tx / 24.0 + 977.0) - 0.5) * (1.0 - smoothstep(6.0, 12.0, foot));
              float bWrap = clamp((dot(normal, bl) + ${BACKLIT_RIM.clothWrap.toFixed(2)}) / ${(1 + BACKLIT_RIM.clothWrap).toFixed(2)}, 0.0, 1.0);
              vec3 bTip = mix(diffuseColor.rgb, vec3(bLum) * ${v3(BACKLIT_RIM.clothTint)}, ${BACKLIT_RIM.clothDesat.toFixed(2)}) * (${BACKLIT_RIM.clothLum.toFixed(3)} / max(bLum, 0.02));
              reflectedLight.directDiffuse += bCloth * ${BACKLIT_RIM.clothK.toFixed(2)} * pow(bR, ${BACKLIT_RIM.clothPow.toFixed(1)}) * bFz * bWrap * bAmt * bTip * directLight.color;
              // leather: a sharp, thin glossy edge (tight lobe on a smoothed normal, Schlick Fresnel)
              float bLth = clamp(bLeather + pale * ${BACKLIT_RIM.pale.toFixed(2)}, 0.0, 1.0);
              vec3 bN = normalize(mix(normal, normalize(nPre), ${BACKLIT_RIM.leatherSmooth.toFixed(2)}));
              vec3 bH = normalize(bl + bv);
              float bF = ${BACKLIT_RIM.leatherF0.toFixed(2)} + ${(1 - BACKLIT_RIM.leatherF0).toFixed(2)} * pow(1.0 - clamp(dot(bv, bH), 0.0, 1.0), 5.0);
              float bLobe = pow(clamp(dot(bN, bH), 0.0, 1.0), ${BACKLIT_RIM.leatherShine.toFixed(1)}) * clamp((dot(bN, bl) + 0.1) / 1.1, 0.0, 1.0);
              reflectedLight.directSpecular += bLth * ${BACKLIT_RIM.leatherK.toFixed(2)} * (1.0 + ${BACKLIT_RIM.leatherEdge.toFixed(2)} * clamp(shEdge, 0.0, 1.0))
                * bLobe * bF * bAmt * ${v3(BACKLIT_RIM.leatherTint)} * directLight.color;
            }
          }
          #endif
          if (!cdb(32768.0)) {
            // SHADE_SEP: the leather's shaded light warmer, a step higher, with a warm grazing sheen; cloth untouched
            float sL = dot(reflectedLight.indirectDiffuse, bLw);
            vec3 sW = ${v3(SHADE_SEP.leatherWarm)} / ${lumOf(SHADE_SEP.leatherWarm).toFixed(4)};
            reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, reflectedLight.indirectDiffuse * ${SHADE_SEP.leatherLift.toFixed(2)} * sW, bLeather)
              + bLeather * ${SHADE_SEP.leatherSheen.toFixed(2)} * pow(bR, ${SHADE_SEP.leatherSheenPow.toFixed(1)}) * sL * sW;
            // CONTACT_AO (model space): cloth under the hood's hem, the pauldrons and the belt
            float bAo = 0.0;
            ${coat ? `
            {
              float aj = (vnoise(vec2(atan(vCp.x, -vCp.z) * 6.0, 3.0) + 961.0) - 0.5) * 0.03;
              bAo += ${CONTACT_AO.hood.toFixed(2)} * smoothstep(${CONTACT_AO.hoodY[0].toFixed(3)}, ${CONTACT_AO.hoodY[1].toFixed(3)}, vCp.y + aj);
              float by = ${COAT_BELT_Y.toFixed(3)} - vCp.y + aj * 0.5;
              bAo += ${CONTACT_AO.belt.toFixed(2)} * (1.0 - smoothstep(${CONTACT_AO.beltW[1].toFixed(3)}, ${CONTACT_AO.beltW[0].toFixed(3)}, by)) * smoothstep(-0.005, ${CONTACT_AO.beltW[1].toFixed(3)}, by);
            }` : ''}
            ${shoulder ? `
            bAo += ${CONTACT_AO.paul.toFixed(2)} * smoothstep(0.14, 0.19, abs(vSp.x)) * (1.0 - smoothstep(0.47, 0.52, abs(vSp.x)))
              * smoothstep(${CONTACT_AO.paulY[0].toFixed(3)}, ${CONTACT_AO.paulY[1].toFixed(3)}, vSp.y) * (1.0 - smoothstep(${CONTACT_AO.paulY[1].toFixed(3)}, ${CONTACT_AO.paulY[2].toFixed(3)}, vSp.y));` : ''}
            bAo = min(bAo * clamp(cloth, 0.0, 1.0), 0.6);
            float bIn = 0.0;
            ${hood ? `
            {
              // HOOD_INNER: hood wool whose (model-space, faceDirection-flipped) normal turns to the hood's axis
              vec3 hnM = transpose(normalMatrix) * normalize(nPre);
              vec2 hrv = vHp.xz - vec2(${(hb.min[0] + hb.size[0] * 0.5).toFixed(3)}, ${(hb.min[2] + hb.size[2] * 0.5).toFixed(3)});
              float hxl = length(hnM.xz);
              float hin = smoothstep(0.1, 0.5, -dot(hnM.xz / max(hxl, 1e-4), hrv / max(length(hrv), 1e-4)))
                * smoothstep(0.25, 0.55, hxl / max(length(hnM), 1e-4)) * clamp(hc, 0.0, 1.0)
                * mix(0.6, 1.0, 1.0 - smoothstep(0.04, 0.095, vHp.z)); // a little light just inside the opening's edge
              bIn = ${HOOD_INNER.toFixed(2)} * hin;
            }` : ''}
            float bAoD = max(bAo * ${CONTACT_AO.directShare.toFixed(2)}, bIn);
            bAo = max(bAo, bIn);
            reflectedLight.indirectDiffuse *= 1.0 - bAo;
            reflectedLight.indirectSpecular *= 1.0 - bAo;
            reflectedLight.directDiffuse *= 1.0 - bAoD;
            reflectedLight.directSpecular *= 1.0 - bAoD;
          }
        }
        // p22 (HUNTER_READ): the back read at the follow camera, cloth shade lift / directional sky fill /
        // macro patches, the leather's tight gloss (its worn bevel is in the albedo above)
        if (!cdb(65536.0)) {
          const vec3 rLw = vec3(0.3, 0.59, 0.11);
          vec3 rv = normalize(vViewPosition);
          vec3 rUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          float rCloth = clamp(cloth, 0.0, 1.0) * (1.0 - clamp(coatWet * 1.5, 0.0, 1.0));
          float rLth = clamp(leather, 0.0, 1.0) * (1.0 - clamp(cloth, 0.0, 1.0));
          // the light's horizontal direction away from the sun, and the shade share (sun-facing gate as d1)
          vec3 rAway = vec3(0.0);
          float rShade = 1.0;
          #if NUM_DIR_LIGHTS > 0
            rAway = -(directLight.direction - rUp * dot(directLight.direction, rUp));
            rAway = rAway / max(length(rAway), 1e-3) * min(1.0, length(rAway) * 4.0);
            rShade = 1.0 - clamp(dbgVis, 0.0, 1.0) * sunFace;
          #endif
          // the leather's sky light (scene-adaptive scale for its sky gloss), before the cloth changes
          float rSkyL = dot(reflectedLight.indirectDiffuse, rLw) / max(dot(diffuseColor.rgb, rLw), 1e-3);
          // cloth: shade lift (the hood a step lower than the cape)
          float rLift = ${hood ? `mix(${HUNTER_READ.clothLift.toFixed(3)}, ${HUNTER_READ.hoodLift.toFixed(3)}, clamp(hc, 0.0, 1.0))` : HUNTER_READ.clothLift.toFixed(3)};
          float rLiftK = 1.0 + (rLift - 1.0) * mix(${HUNTER_READ.sunShare.toFixed(2)}, 1.0, rShade);
          // directional sky fill: up, and sideways between away-from-sun and toward-camera
          vec3 rCam = rv - rUp * dot(rv, rUp);
          rCam = rCam / max(length(rCam), 1e-3);
          vec3 rSide = mix(rAway, rCam, ${HUNTER_READ.fillCam.toFixed(2)});
          vec3 rFillD = normalize(rUp * ${HUNTER_READ.fillUp.toFixed(2)} + rSide * ${HUNTER_READ.fillSide.toFixed(2)});
          float rLob = pow(clamp((dot(normal, rFillD) + ${HUNTER_READ.fillWrap.toFixed(2)}) / ${(1 + HUNTER_READ.fillWrap).toFixed(2)}, 0.0, 1.0), ${HUNTER_READ.fillPow.toFixed(1)});
          float rFold = coatFold22${hood ? ` + clamp(hDrF, -0.8, 0.5) * clamp(hc, 0.0, 1.0)` : ''};
          float rStruct = max(0.2, 1.0 + rFold * ${HUNTER_READ.foldK.toFixed(2)} - coatSeam22 * ${HUNTER_READ.seamK.toFixed(2)} + coatNap * ${HUNTER_READ.weaveK.toFixed(2)});
          float rFill = 1.0 + ${HUNTER_READ.fillK.toFixed(2)} * (rLob * rStruct - ${HUNTER_READ.fillBase.toFixed(2)});
          // macro wear / fold patches in model space (~8 / ~18 cm)
          vec3 rP = ${coat ? 'vCp' : hood ? 'vHp' : sp0 ? 'vSp' : 'vec3(tx / 830.0, 0.0)'};
          vec2 rQ = vec2(rP.x + rP.z * 0.7, rP.y - rP.z * 0.3);
          float rMac = (vnoise(rQ / ${HUNTER_READ.macroScale[0].toFixed(3)} + 1201.0) - 0.5) * 0.6 + (vnoise(rQ / ${HUNTER_READ.macroScale[1].toFixed(3)} + 1237.0) - 0.5) * 0.9;
          vec3 rMacM = vec3(1.0 + rMac * ${(HUNTER_READ.macro * 2).toFixed(3)}) * mix(vec3(1.0), ${v3(HUNTER_READ.macroTint)}, clamp(rMac * 3.0, -1.0, 1.0));
          vec3 rClothI = rLiftK * rFill * rMacM;
          reflectedLight.indirectDiffuse *= mix(vec3(1.0), rClothI, rCloth);
          reflectedLight.directDiffuse *= mix(vec3(1.0), rMacM, rCloth);
          // leather: tight gloss on a smoothed normal, strongest on the bevel / burnished edge
          vec3 rN = normalize(mix(normal, normalize(nPre), ${HUNTER_READ.glossSmooth.toFixed(2)}));
          float rG = rLth * (${HUNTER_READ.glossBase.toFixed(2)} + ${HUNTER_READ.glossEdge.toFixed(2)} * clamp(shEdge + shBev22 * 1.5, 0.0, 1.0)
            + (cdb(1048576.0) ? 0.0 : ${PASS39.burnGloss.toFixed(2)} * shBurn39 + ${PASS39.topGloss.toFixed(2)} * shTop)); // p39: burnished edge, worn high points
          if (rG > 0.0) {
            float rNv = clamp(dot(rN, rv), 0.0, 1.0);
            float rFr = mix(0.3, 1.0, pow(1.0 - rNv, 3.0));
            vec3 rSkyD = normalize(rUp * ${HUNTER_READ.glossSkyDir[1].toFixed(2)} + rAway * ${HUNTER_READ.glossSkyDir[0].toFixed(2)});
            float rSkyLob = pow(clamp(dot(reflect(-rv, rN), rSkyD), 0.0, 1.0), ${HUNTER_READ.glossSkyPow.toFixed(1)});
            reflectedLight.indirectSpecular += rG * ${HUNTER_READ.glossSky.toFixed(3)} * rSkyLob * rFr * rSkyL * mix(0.5, 1.0, rShade) * ${v3(HUNTER_READ.glossTint)};
            #if NUM_DIR_LIGHTS > 0
              vec3 rH = normalize(directLight.direction + rv);
              float rNdl = clamp(dot(rN, directLight.direction), 0.0, 1.0);
              reflectedLight.directSpecular += rG * ${HUNTER_READ.glossSun.toFixed(3)} * pow(clamp(dot(rN, rH), 0.0, 1.0), ${HUNTER_READ.glossSunPow.toFixed(1)}) * rNdl * rFr
                * ${v3(HUNTER_READ.glossTint)} * directLight.color;
            #endif
          }
        }
        ${hood ? `
        if (uHood90 > 0.5) {
          // (big pass 90, HOOD90) fold cavities / ridges, form falloff of the sky light, contact at the lower edge
          float h90c = clamp(hc, 0.0, 1.0);
          float h90val = clamp(-h90v, 0.0, 1.0), h90rid = clamp(h90v, 0.0, 1.0);
          vec3 h90Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          float h90n = dot(normalize(mix(normal, normalize(nPre), 0.4)), h90Up);
          float h90form = 1.0 - ${HOOD90.form.toFixed(2)} * (1.0 - smoothstep(${HOOD90.formUp[0].toFixed(2)}, ${HOOD90.formUp[1].toFixed(2)}, h90n));
          float h90ct = 1.0 - ${HOOD90.contact.toFixed(2)} * (1.0 - smoothstep(${HOOD90.contactY[0].toFixed(3)}, ${HOOD90.contactY[1].toFixed(3)}, vHp.y));
          float h90k141 = 1.0 - c141F * (1.0 - clamp(uC141e.x, 0.0, 1.0)); // (big pass 141) softer fold cavities at read distance (1 with ?coat141=0)
          float h90I = (1.0 - ${HOOD90.cavI.toFixed(2)} * h90val * h90k141 + ${HOOD90.ridge.toFixed(2)} * h90rid * h90k141) * h90form * h90ct;
          float h90D = (1.0 - ${HOOD90.cavD.toFixed(2)} * h90val * h90k141) * mix(1.0, h90ct, 0.5);
          reflectedLight.indirectDiffuse *= mix(1.0, h90I, h90c);
          reflectedLight.directDiffuse *= mix(1.0, h90D, h90c);
          // the sky's hue on the wool cut toward the dye's own colour (the dusk sky lit it as a blue shell)
          const vec3 h90Lw = vec3(0.3, 0.59, 0.11);
          vec3 h90Ir = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(1e-3));
          reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb * dot(h90Ir, h90Lw), ${HOOD90.skyDesat.toFixed(2)} * h90c);
          if (uHood90 > 1.5) { reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = vec3(h90val, h90rid, h90c * 0.3) * 0.5; } // __hood90(2): the fold field (r valley, g ridge, b wool)
        }` : ''}
        ${coat ? (() => {
          const C = COAT92.coat;
          return `
        if (uCoat92 > 0.5) {
          // (big pass 92, COAT92) the coat back's form, fold / contact occlusion, seam, hem damp and dirt
          float c92 = clamp(coat, 0.0, 1.0);
          vec3 c92V = normalize(vViewPosition);
          vec3 c92Up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          vec3 c92N = normalize(mix(normal, normalize(nPre), 0.5));
          float c92turn = 1.0 - ${C.turn.toFixed(2)} * (1.0 - smoothstep(0.15, 0.85, dot(c92N, c92V)));
          float c92dn = 1.0 - ${C.down.toFixed(2)} * (1.0 - smoothstep(-0.6, 0.1, dot(c92N, c92Up)));
          float c92f = coatFold22 / max(coat, 1e-3);
          float c92val = clamp(-c92f / 0.8, 0.0, 1.0), c92rid = clamp(c92f / 0.5, 0.0, 1.0);
          float c92ax = abs(vCp.x);
          float bz = (vCp.y - ${COAT_BELT_Y.toFixed(3)}) / ${C.beltW.toFixed(3)};
          float sz = (vCp.y - ${C.shoulderY.toFixed(3)}) / ${C.shoulderW.toFixed(3)};
          float rz = (vCp.y - ${C.rollY.toFixed(3)}) / ${C.rollW.toFixed(3)};
          float c92ct = (1.0 - ${C.belt.toFixed(2)} * exp(-bz * bz))
            * (1.0 - ${C.shoulder.toFixed(2)} * exp(-sz * sz) * smoothstep(0.12, 0.2, c92ax))
            * (1.0 - ${C.roll.toFixed(2)} * exp(-rz * rz) * (1.0 - smoothstep(${C.rollX[0].toFixed(3)}, ${C.rollX[1].toFixed(3)}, c92ax)));
          float c92sm = 1.0 - ${C.seam.toFixed(2)} * clamp(coatSeam22 / max(coat, 1e-3), 0.0, 1.0);
          // damp, dirty wool rising raggedly from the hem; the lower back a little duller
          float c92hh = ${C.hemH.toFixed(3)} * (0.7 + 0.6 * vnoise(vec2(cphi * 0.19 / 0.07, 9.0) + 2201.0)) + 0.03 * (vnoise(vec2(cphi * 0.19 / 0.02, vCp.y / 0.05) + 2213.0) - 0.5);
          float c92hd = 1.0 - smoothstep(c92hh * 0.25, c92hh, vHem);
          vec3 c92alb = mix(vec3(1.0), ${v3(C.hemTint)} * (1.0 - ${C.hemDirt.toFixed(2)}), c92hd)
            * (1.0 - ${C.lowBack.toFixed(2)} * (1.0 - smoothstep(0.6, ${COAT_BELT_Y.toFixed(2)}, vCp.y)));
          float c92I = (1.0 - ${C.cav.toFixed(2)} * c92val + ${C.ridge.toFixed(2)} * c92rid) * c92turn * c92dn * c92ct * c92sm;
          float c92D = (1.0 - ${C.cavD.toFixed(2)} * c92val) * mix(1.0, c92ct * c92sm, 0.6);
          reflectedLight.indirectDiffuse *= mix(vec3(1.0), c92alb * c92I, c92);
          reflectedLight.directDiffuse *= mix(vec3(1.0), c92alb * c92D, c92);
          const vec3 c92Lw = vec3(0.3, 0.59, 0.11);
          vec3 c92Ir = reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(1e-3));
          reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, diffuseColor.rgb * dot(c92Ir, c92Lw), ${C.skyDesat.toFixed(2)} * c92);
        }`;
        })() : ''}
        ${CLOTH63_LIGHT(hood ? 'max(wool, hc)' : 'wool')}
        ${RIM83H_LIGHT(hood ? ` * (1.0 - clamp(hc, 0.0, 1.0) * ${(HOOD_SKY_RIM_CUT * 0.5).toFixed(2)})` : '')}
        ${COAT141_LIGHT({ hood, shoulder })}
        ${HUNTER145_LIGHT({ hood, coat })}
        // d1 debug (COAT_DBG_BITS): specular switches and the unlit mask / sun views
        if (cdb(16.0)) { reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0); }
        if (cdb(32.0)) reflectedLight.indirectSpecular = vec3(0.0);
        if (cdb(1024.0) || cdb(2048.0)) {
          reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);
          reflectedLight.indirectDiffuse = cdb(1024.0) ? vec3(clamp(leather, 0.0, 1.0), clamp(cloth, 0.0, 1.0), coat) * 0.5
            : vec3(clamp(dbgVis, 0.0, 1.0), sunFace, woolSun) * 0.5;
          totalEmissiveRadiance = vec3(0.0);
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `${MARKS_DECL}\nvoid main() {`)
      .replace('#include <lights_physical_fragment>', `${MARKS_GLSL()}\n#include <lights_physical_fragment>`);
  };
  const spk = sp0 ? `_${sp0.map((x) => x.toFixed(3)).join('_')}` : '';
  m.customProgramCacheKey = () => (coat ? `hunterCoat21c92_${coatY0.toFixed(4)}${spk}` : hood ? `hunterHood26h90_${hb.min.map((v) => v.toFixed(3)).join('_')}_${hb.size.map((v) => v.toFixed(3)).join('_')}${spk}`  
    : hand ? `hunterGlove15${spk}` : arm && sp0 ? `hunterArm19${spk}` : boots ? `hunterLeg3${spk}` : `hunterClothLeather14${spk}`) + 's4_r4_f1_w1_b1_d1_k1_p22_m35_p42_c63_q83_w112_c141' + (H145_BAKE ? '_h145' : '') + (C156_BAKE ? '_c156' : '') + (D160_BAKE ? '_d160' : '') 
    + (m.userData.dr68 ? `_dr68${m.userData.dr68}k${DRAPE68.key}` : ''); 
  m.needsUpdate = true;
}
const BONE = [0.18, 0.14, 0.075];
const BONE_DARK = [0.115, 0.085, 0.045];
const BONE_HONED = [0.2, 0.165, 0.1];
const BONE_BLOOD = [0.045, 0.018, 0.012];
const BONE_BLOOD_AMT = 0.8;
const BONE_CRACK = 0.5;
const BONE_RELIEF = 1.0;
const BONE_HI = 0.25;
const BONE_TRANS = 0.2;
const BONE_TINT_KEEP = 0.8;
const BONE_BEVEL_W = 0.0125;
const BONE_BEVEL_LIGHT = 0.7;
const BONE_BEVEL_ROUGH = 0.45;
const BONE_GROWTH_N = 9.0;
const BONE_GROWTH = 0.25;
const BONE_SPINE = [0.07, 0.048, 0.03];
const BONE_SPINE_AMT = 0.6;
const BONE_SCORCH_BODY = 0.12;
const BONE_EDGE_SCORCH = 0.5;
const BONE_GRAIN = 0.2;
const BONE_GRAIN_FADE = [[0.004, 0.007], [0.012, 0.02]];
const BONE_ROOT_WARM = [1.08, 1.0, 0.8];
const BONE_SOOT = [0.42, 0.33, 0.27];
const BONE_SOOT_AMT = 0.65;
const BONE_SOOT_Y = [0.75, 1.45];
const BONE_FLAT_ROUGH = 0.56;
const BONE_EDGE_HI = 0.35;
const BONE_EDGE_GLINT = 0.15;
const BONE_CAVITY = 0.35;
const BARB_DARK = [0.028, 0.007, 0.006];
const BARB_TIP = [0.14, 0.045, 0.03];
const BARB_ROUGH = [0.3, 0.45];
const HILT_TOP = 0.3;
const HILT_BOTTOM = -0.25;
const HILT_PITCH = 0.025;
const HILT_CORD = [0.22, 0.29];
const HILT_LEATHER = [0.05, 0.03, 0.018];
const HILT_CORD_C = [0.15, 0.11, 0.07];
const HILT_GRIP_DARK = 0.35;
const BONE_LIFT = 1.05;
const BONE_FAR_PX = [0.006, 0.02];
const BONE_FAR = { spine: 0.4, blood: 0.4, soot: 0.3, scorchBody: 0.05, edgeTint: 0.25, rim: 0.0 };
const BONE_HONED_PX = 1.3;
const BONE_HONED_LIFT = 1.15;
const BONE_SOOT_ROUGH = 0.6;
const BONE_SHEEN = 0.07;
const HILT_FAR_DARK = 0.25;
const WEAPON_GUARD_Y = [0.44, 0.465];
const BONE_SKY = 0.05;
const BONE_RIM = [0.09, 0.08, 0.06];
const BONE_BANDS_N = 4.0;
const BONE_BANDS = 0.16;
const BONE_BANDS_PX = [0.8, 2.0];
const BONE_LCRACK_N = 3.0;
const BONE_LCRACK = 0.45;
const BONE_LCRACK_W = 0.0015;
const BONE_LCRACK_FLOOR = 0.3;
const BONE_CROWN = 0.0025;
const BONE_GRIME = [0.55, 0.46, 0.38];
const BONE_GRIME_Y = [0.5, 0.92];
const BONE_GRIME_ROUGH = 0.5;
const BONE_HONE_BAND = 0.03;
const BONE_HONE_BAND_LIFT = 1.15;
const BONE_HONE_BAND_ROUGH = 0.46;
const BONE_HONE_BAND_HI = 0.12;
const BONE_HONE_BAND_SLOPE = 0.05;
const BONE_GRIND_W = 0.0018;
const BONE_GRIND_PX = 1.2;
const BONE_GRIND_LIFT = 1.4;
const BONE_GRIND_CHIP = 0.03;
const BONE_ROUGH_RANGE = [0.45, 0.6];
const BONE_SHADE_SPEC = 0.3;
const BONE_AMB_REF = 0.35;
const BONE_AMB_MIN = 0.4;
const HILT_BAND_PITCH = 0.11;
const HILT_BAND_SHARE = 0.4;
const HILT_BAND_C = [0.13, 0.1, 0.065];
const HILT_BAND_MIN_PX = 3.0;
const HILT_ROUGH = [0.78, 0.66];
const FIT_IRON = [0.03, 0.028, 0.026];
const FIT_ROUGH = 0.3;
const FIT_ENV = 0.1;
const FIT_SPEC = 1.0;
const FIT_POMMEL = 1.0;
const BLADE_BUMP_FADE = [1.0, 3.0];
function fadeBladeBump(shader, mapSize) {
  const src = THREE.ShaderChunk.bumpmap_pars_fragment, key = 'return vec2( dBx, dBy );';
  if (!src.includes(key)) { console.warn('fadeBladeBump: bumpmap_pars_fragment changed, bump not faded'); return; }
  shader.fragmentShader = shader.fragmentShader.replace('#include <bumpmap_pars_fragment>', src.replace(key,
    `float bfTexels = max(length(dSTdx), length(dSTdy)) * ${mapSize.toFixed(1)};
		return vec2( dBx, dBy ) * (1.0 - smoothstep(${BLADE_BUMP_FADE[0].toFixed(2)}, ${BLADE_BUMP_FADE[1].toFixed(2)}, bfTexels));`));
}
function bladeFinish(m, steel) {
  m.bumpMap = m.map;
  m.bumpScale = 1.4;
  m.metalness = 0;
  m.userData.u94 ??= { value: 0 };
  const S94 = BLADE94.steel, G94 = BLADE94.grip, B94 = BLADE94.bone;
  m.userData.k138 ??= { value: 0 };
  m.userData.k258 ??= { value: new THREE.Vector4(0, 0, 0, 0) };
  if (!(m.userData.t203 && m.userData.t203.value && m.userData.t203.value.isVector3)) m.userData.t203 = { value: new THREE.Vector3(1, 1, 1) };
  const S138 = BLADE138.steel, G138 = BLADE138.grip, N138 = BLADE138.bone;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uB94On = B94_ON; shader.uniforms.uB94T = m.userData.u94;
    shader.uniforms.uTint203 = m.userData.t203;
    Object.assign(shader.uniforms, B138_U); shader.uniforms.uB138Kind = m.userData.k138;
    shader.uniforms.uK258 = m.userData.k258;
    fadeBladeBump(shader, width363(m.bumpMap) || 1024);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `varying vec3 vBp;${steel ? '\nattribute vec2 bladeD;\nvarying vec2 vBd;' : '\nvarying vec3 vBn;\nattribute vec2 bladeD;\nvarying vec2 vBd;'}\nvoid main() {\n  vBp = position;${steel ? '\n  vBd = bladeD;' : '\n  vBn = normal;\n  vBd = bladeD;'}`);
    for (const k of ['uBlA', 'uBlF', 'uBlD', 'uHkWet']) shader.uniforms[k] = MARKS_U[k];
    Object.assign(shader.uniforms, G72_U);
    shader.uniforms.uCoatDbg = coatDbgU;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <lights_physical_fragment>', `diffuseColor.rgb *= mix(vec3(1.0), uTint203, hard); // BRANCH203\n${BLADE_MARKS_GLSL(steel)}\n${steel
        ? `if (!o46) metalnessFactor = mix(metalnessFactor, ${PASS46.steel.metal.toFixed(2)}, hard); // (big pass 46) forged steel; less under the blood (hard is cut there)`
        : ''}\n#include <lights_physical_fragment>`)
      .replace('void main() {', `
        varying vec3 vBp;
        uniform vec3 uTint203;
        uniform vec4 uK258;
        ${steel ? 'varying vec2 vBd;' : 'varying vec3 vBn;\nvarying vec2 vBd;'}
        ${BLADE_MARKS_DECL}
        float bh2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(bh2(i), bh2(i + vec2(1, 0)), f.x), mix(bh2(i + vec2(0, 1)), bh2(i + vec2(1, 1)), f.x), f.y); }
        void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 kc = sampledDiffuseColor.rgb; // the texel alone: the scorched blade's red tint must not move it into the grip class
        float klum = dot(kc, vec3(0.3, 0.59, 0.11));
        float ksat = (max(kc.r, max(kc.g, kc.b)) - min(kc.r, min(kc.g, kc.b))) / max(max(kc.r, max(kc.g, kc.b)), 1e-3);
        float hard = smoothstep(0.75, 0.45, ksat) * smoothstep(0.08, 0.2, klum);
        float wrap = 1.0 - hard;
        // grain runs along the blade (local y): ~7 mm streaks ~15 cm long, plus ~3 cm growth bands, so it
        // still reads at the play camera where a pixel covers ~1 cm of blade
        float kg = bn2(vec2(vBp.x * 150.0 + vBp.z * 100.0, vBp.y * 6.0)) * 0.5 + bn2(vec2(vBp.x * 35.0 + vBp.z * 20.0, vBp.y * 1.6) + 7.0) * 0.5;
        float cav = smoothstep(0.15, 0.7, klum); // painted hollows and chips go darker, raised faces stay pale
        float grime = smoothstep(0.75, 0.35, vBp.y); // handled and bloodied toward the guard
        bool o46 = bkDbg(${OLD46}.0); // (big pass 46) 'oldblade46': the look before the pass
        ${steel
          ? `float sEdge46 = 0.0, sPit46 = 0.0;
        if (o46) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(klum) * (0.22 + 0.1 * kg) * vec3(0.95, 0.97, 1.0), hard);
        else {
          // (big pass 46) dark forged steel (metal F0), forge mottling, grime in the painted hollows and toward the
          // guard, a lighter honed band along the cutting side (chipped in places)
          float sTone46 = clamp(klum / max(dot(texture2D(map, vMapUv, 4.0).rgb, vec3(0.3, 0.59, 0.11)), 1e-3), 0.5, 1.5);
          sPit46 = smoothstep(0.92, 0.6, sTone46);
          sEdge46 = (1.0 - smoothstep(${(PASS46.steel.edgeW * 0.5).toFixed(4)}, ${PASS46.steel.edgeW.toFixed(4)}, vBd.y))
            * (0.6 + 0.4 * smoothstep(0.3, 0.55, bn2(vec2(vBp.y / 0.03, 5.0) + 261.0)));
          vec3 sC46 = ${v3(PASS46.steel.f0)} * (1.0 + (kg - 0.5) * 2.0 * ${PASS46.steel.f0Var.toFixed(2)})
            * (1.0 - sPit46 * ${PASS46.steel.pit.toFixed(2)}) * (1.0 - grime * ${PASS46.steel.grip.toFixed(2)});
          sC46 = mix(sC46, ${v3(PASS46.steel.edgeF0)}, sEdge46 * (1.0 - 0.5 * sPit46));
          diffuseColor.rgb = mix(diffuseColor.rgb, sC46, hard);
        }
        // (big pass 94, BLADE94) forge scale, rust, hammer marks, fuller, temper (forged); the grip wrap and the
        // iron guard / pommel by place (HunterBlade: grip y -0.06 .. 0.148, guard .. 0.258, blade .. 0.97)
        float b94H = 0.0, b94Rgh = 0.5, b94Bl = 0.0, b94Hilt = 0.0, b94Fit = 0.0, b94Pol = 0.0, b94T = uB94T;
        if (!o46 && uB94On > 0.5) {
          float b94Px = length(fwidth(vBp));
          b94Bl = smoothstep(${(G94.guardTop - 0.006).toFixed(3)}, ${(G94.guardTop + 0.02).toFixed(3)}, vBp.y) * hard;
          // hammer marks: Voronoi bowls (ridges between strikes), each strike its own F0
          vec2 b94Hp = vBp.xy / ${S94.hamCell.toFixed(4)};
          vec2 b94Hi = floor(b94Hp), b94Hf = fract(b94Hp);
          float b94D1 = 8.0, b94Id = 0.5;
          for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 r = g + vec2(bh2(b94Hi + g + 601.0), bh2(b94Hi + g + 613.0)) * 0.8 + 0.1 - b94Hf;
            float d = dot(r, r);
            if (d < b94D1) { b94D1 = d; b94Id = bh2(b94Hi + g + 627.0); }
          }
          float b94HamF = 1.0 - smoothstep(${S94.hamFade[0].toFixed(4)}, ${S94.hamFade[1].toFixed(4)}, b94Px);
          b94H += mix(${S94.hamDepth[0].toFixed(5)}, ${S94.hamDepth[1].toFixed(5)}, b94T) * min(b94D1, 1.2) * b94HamF * b94Bl;
          float b94IdK = smoothstep(1.0, 1.5, ${S94.hamCell.toFixed(4)} / max(b94Px, 1e-5));
          // forge scale in blotches: more along the spine, none on the honed side
          // (domain-warped, three octaves, flaked edges; tone varies blue-black .. brown-black)
          vec2 b94Sq = vBp.xy / vec2(0.02, 0.05);
          b94Sq += vec2(bn2(b94Sq * 0.7 + 691.0), bn2(b94Sq * 0.7 + 701.0)) * 1.6;
          float b94Sn = bn2(b94Sq + 631.0) * 0.55 + bn2(b94Sq * 2.3 + 711.0) * 0.27
            + mix(0.5, bn2(vBp.xy / 0.004 + 641.0), 1.0 - smoothstep(0.002, 0.006, b94Px)) * 0.18;
          float b94Thr = mix(${S94.scaleThr[0].toFixed(2)}, ${S94.scaleThr[1].toFixed(2)}, b94T)
            - 0.1 * (1.0 - smoothstep(0.0, 0.35, vBd.x)) - 0.06 * (1.0 - smoothstep(0.3, 0.45, vBp.y)) + 0.25 * (1.0 - smoothstep(0.006, 0.022, vBd.y));
          float b94Sc = smoothstep(b94Thr, b94Thr + 0.035, b94Sn) * b94Bl * (0.55 + 0.45 * smoothstep(0.0, 0.12, b94Sn - b94Thr));
          // the fuller along the spine side: relief, its floor darker
          float b94Fu = (vBd.x - ${S94.fuller.u.toFixed(3)}) / ${S94.fuller.hw.toFixed(3)};
          float b94Fy = smoothstep(${S94.fuller.y[0].toFixed(3)}, ${(S94.fuller.y[0] + 0.06).toFixed(3)}, vBp.y)
            * (1.0 - smoothstep(${(S94.fuller.y[1] - 0.1).toFixed(3)}, ${S94.fuller.y[1].toFixed(3)}, vBp.y));
          float b94Fg = max(0.0, 1.0 - b94Fu * b94Fu);
          b94Fg *= b94Fg * b94Fy * b94Bl;
          b94H -= ${S94.fuller.depth.toFixed(5)} * b94Fg;
          vec3 b94C = mix(diffuseColor.rgb, ${v3(S94.flatNew)} * (0.92 + 0.16 * kg), b94T * b94Bl);
          b94C *= 1.0 + (b94Id - 0.5) * 2.0 * ${S94.hamF0.toFixed(2)} * b94IdK * b94Bl * (1.0 - 0.6 * b94T);
          // temper colours along the spine (blue at the spine, straw toward the middle), forged only
          float b94Tp = (1.0 - smoothstep(0.05, 0.24, vBd.x)) * b94Bl * b94T * ${S94.temper.amt.toFixed(2)}
            * (0.7 + 0.3 * bn2(vec2(vBp.y / 0.05, 3.0) + 651.0));
          b94C = mix(b94C, mix(${v3(S94.temper.blue)}, ${v3(S94.temper.straw)}, smoothstep(0.03, 0.16, vBd.x)), b94Tp);
          b94C *= 1.0 - ${S94.fuller.dark.toFixed(2)} * b94Fg * (1.0 - 0.5 * b94T);
          b94C = mix(b94C, ${v3(S94.rust)}, sPit46 * ${S94.rustAmt.toFixed(2)} * (1.0 - b94T) * b94Bl);
          b94C = mix(b94C, ${v3(S94.scaleF0)} * mix(vec3(0.85, 0.95, 1.15), vec3(1.3, 1.0, 0.75), bn2(b94Sq * 1.3 + 671.0)) * (0.8 + 0.4 * bn2(vBp.xy / 0.006 + 681.0)), b94Sc);
          // the fuller's ground shoulder on the edge side: a thin brighter line (>= ~1 px, fainter instead)
          float b94FlW = max(0.0015, b94Px * 1.1);
          float b94Fl = (1.0 - smoothstep(b94FlW * 0.5, b94FlW, abs((vBd.x - ${(S94.fuller.u + S94.fuller.hw).toFixed(3)}) * (vBd.y / max(1.0 - vBd.x, 0.05)))))
            * sqrt(0.0015 / b94FlW) * b94Fy * b94Bl * (1.0 - b94Sc);
          b94C = mix(b94C, mix(${v3(BLADE94.edge.bevelWorn)}, ${v3(BLADE94.edge.bevelNew)}, b94T), b94Fl * 0.7);
          diffuseColor.rgb = mix(diffuseColor.rgb, b94C, b94Bl);
          b94Rgh = mix(mix(${S94.roughWorn.toFixed(2)}, ${S94.roughNew.toFixed(2)}, b94T) + (kg - 0.5) * 0.12 + 0.1 * sPit46 * (1.0 - b94T), ${S94.scaleRough.toFixed(2)}, b94Sc);
          // the grip: a spiral leather wrap, hand-darkened and polished; the guard and pommel blackened iron
          b94Hilt = smoothstep(${(G94.y[0] - 0.012).toFixed(3)}, ${G94.y[0].toFixed(3)}, vBp.y) * (1.0 - smoothstep(${(G94.y[1] - 0.008).toFixed(3)}, ${G94.y[1].toFixed(3)}, vBp.y));
          b94Fit = 1.0 - smoothstep(${(G94.y[0] - 0.012).toFixed(3)}, ${G94.y[0].toFixed(3)}, vBp.y);
          float b94Th = atan(vBp.z, vBp.x);
          float b94Sp = vBp.y / ${G94.pitch.toFixed(3)} + b94Th / 6.2832;
          float b94Sw = abs(fract(b94Sp) - 0.5) * 2.0;
          float b94SeW = max(0.12, b94Px * 2.4 / ${G94.pitch.toFixed(3)});
          float b94Se = smoothstep(1.0 - b94SeW, 1.0, b94Sw) * min(1.0, 0.12 / b94SeW);
          float b94Bu = 1.0 - b94Sw * b94Sw;
          float b94Hand = exp(-vBp.y * vBp.y / 0.0025);
          vec3 b94L = mix(${v3(G94.worn)}, ${v3(G94.new)}, b94T) * (0.8 + 0.35 * b94Bu) * (1.0 - b94Se * 0.55)
            * (0.88 + 0.24 * bn2(vec2(b94Sp * 6.0, b94Th * 5.0) + 681.0));
          b94L *= 1.0 + (1.0 - b94T) * (1.0 - b94Hand) * 0.45 * smoothstep(0.6, 0.85, bn2(vec2(b94Sp * 3.0, b94Th * 4.0) + 661.0)); // scuffed, dusty
          b94L = mix(b94L, ${v3(G94.hand)}, b94Hand * 0.8);
          diffuseColor.rgb = mix(diffuseColor.rgb, b94L, b94Hilt);
          b94Pol = b94Hand * b94Hilt;
          b94H += b94Hilt * (b94Bu * 0.0008 - b94Se * 0.0006);
          // the pommel: blackened iron (the Meshy guard keeps its own brass)
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(G94.iron)} * (0.75 + 0.5 * bn2(vBp.xy * 60.0 + vBp.z * 40.0)), b94Fit);
          hard = mix(hard, 0.0, b94Hilt);
          hard = mix(hard, 1.0, b94Fit);
        }
        // (big pass 138, BLADE138) the whole cleaver by place along its axis: blade (dark forged steel), guard and
        // pommel (worn iron), grip (leather wrap). s138H: smooth relief in metres, s138R: roughness
        float s138On = (!o46 && uB138a.x > 0.5) ? 1.0 : 0.0, s138Bl = 0.0, s138H = 0.0, s138R = 0.5, s138Bead = 0.0;
        if (s138On > 0.5) {
          const vec3 s138Lw = vec3(0.3, 0.59, 0.11);
          float s138px = length(fwidth(vBp));
          float s138u = clamp(vBd.x, 0.0, 1.0);
          float s138bl = smoothstep(${(G94.guardTop - 0.006).toFixed(3)}, ${(G94.guardTop + 0.02).toFixed(3)}, vBp.y);
          float s138gr = smoothstep(${(G94.y[0] - 0.012).toFixed(3)}, ${G94.y[0].toFixed(3)}, vBp.y) * (1.0 - smoothstep(${(G94.y[1] - 0.008).toFixed(3)}, ${G94.y[1].toFixed(3)}, vBp.y));
          float s138ir = clamp(1.0 - s138bl - s138gr, 0.0, 1.0);
          // fine forge scale (5 / 2 mm) and lengthwise streaks (5 mm x 22 cm, 16 mm x 50 cm): each goes to its mean
          // before it is under ~2 px
          float s138fs = mix(0.5, bn2(vBp.xy / 0.005 + 811.0) * 0.6 + bn2(vBp.xy / 0.0021 + 823.0) * 0.4, 1.0 - smoothstep(0.0015, 0.004, s138px));
          float s138s1 = mix(0.5, bn2(vec2(vBp.x / 0.005, vBp.y / 0.22) + 831.0), 1.0 - smoothstep(0.003, 0.007, s138px));
          float s138s2 = mix(0.5, bn2(vec2(vBp.x / 0.016, vBp.y / 0.5) + 841.0), 1.0 - smoothstep(0.009, 0.02, s138px));
          vec3 s138c = ${v3(S138.f0)} * uB138a.w * (1.0 + (s138fs - 0.5) * 2.0 * uB138c.x + ((s138s1 - 0.5) * 1.2 + (s138s2 - 0.5) * 0.8) * 2.0 * uB138c.y);
          s138c = mix(s138c, ${v3(S94.flatNew)} * (0.94 + 0.12 * s138fs), b94T * 0.85);
          s138c *= (1.0 - ${S138.spine.toFixed(2)} * (1.0 - smoothstep(0.0, 0.25, s138u)) * (1.0 - 0.6 * b94T)) * (1.0 - 0.2 * grime);
          // scale left on along the spine and by the guard, in drawn-out flakes (their mean once minified)
          float s138fz = max(1.0 - smoothstep(0.04, 0.28, s138u), 1.0 - smoothstep(${(G94.guardTop + 0.02).toFixed(3)}, ${(G94.guardTop + 0.13).toFixed(3)}, vBp.y)) * (1.0 - b94T);
          float s138fl = mix(smoothstep(0.52, 0.68, bn2(vec2(vBp.x / 0.007, vBp.y / 0.07) + 851.0)), 0.35, smoothstep(0.004, 0.009, s138px)) * s138fz;
          s138c = mix(s138c, ${v3(S94.scaleF0)}, s138fl * 0.7);
          // a few long scratches along the blade (>= ~1 px wide, fainter instead; in broken stretches)
          float s138sn = vBp.x / 0.012 + (bn2(vec2(vBp.y / 0.35, 3.0) + 861.0) - 0.5) * 1.6;
          float s138sw = max(0.0005, s138px * 1.1);
          float s138ln = (1.0 - smoothstep(s138sw * 0.5, s138sw, abs(fract(s138sn) - 0.5) * 0.012)) * max(sqrt(0.0005 / s138sw), 0.22)
            * smoothstep(0.45, 0.6, bn2(vec2(vBp.y / 0.16, floor(s138sn) * 7.3) + 871.0)) * (1.0 - s138fl);
          s138c = mix(s138c, ${v3(S138.scratchF0)}, s138ln * uB138b.w);
          // the honed band on the body against the bevel
          s138c = mix(s138c, mix(${v3(BLADE94.edge.bevelWorn)}, ${v3(BLADE94.edge.bevelNew)}, b94T), sEdge46 * 0.7);
          float s138rb = mix(${S138.rough.toFixed(2)} + (s138fs - 0.5) * 0.1, ${S94.roughNew.toFixed(2)}, b94T);
          s138rb = mix(mix(mix(s138rb, ${S138.roughScale.toFixed(2)}, s138fl * 0.7), ${S138.roughScratch.toFixed(2)}, s138ln), ${PASS46.steel.edgeRough.toFixed(2)}, sEdge46);
          // relief: the BLADE94 hammer bowls and fuller (fainter), a crown across the width, a taper along the length,
          // hammer facets ~8 cm long: all smooth, so the sheen is a band that moves
          s138H = s138bl * (b94H * 0.4 + uB138b.x * 4.0 * s138u * (1.0 - s138u)
            - 0.5 * uB138b.y * (vBp.y - 0.62) * (vBp.y - 0.62)
            + uB138b.z * 2.0 * (bn2(vec2(vBp.y / 0.08, s138u * 1.3) + 901.0) - 0.5));
          // REVISIT258 (STEEL258) 「片牙」's forged steel over the whole flat: blue-black, each hammer strike its own F0
          // and roughness and a real bowl (the sheen breaks into facets), forge scale in drawn-out patches, a wide
          // ground bevel along the edge far brighter and smoother than the flat, a bright honed line at the apex
          if (uK258.x > 0.5) {
            vec2 k8p = vBp.xy / ${STEEL258.ham.toFixed(4)};
            vec2 k8i = floor(k8p), k8f = fract(k8p);
            float k8d = 8.0, k8id = 0.5;
            for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 r = g + vec2(bh2(k8i + g + 971.0), bh2(k8i + g + 977.0)) * 0.8 + 0.1 - k8f;
              float d = dot(r, r);
              if (d < k8d) { k8d = d; k8id = bh2(k8i + g + 983.0); }
            }
            float k8fade = 1.0 - smoothstep(0.004, 0.014, s138px);
            float k8bev = 1.0 - smoothstep(${(STEEL258.bevelW * 0.8).toFixed(4)}, ${STEEL258.bevelW.toFixed(4)}, vBd.y);
            float k8aw = max(${STEEL258.apexW.toFixed(4)}, s138px * 1.4);
            float k8apx = (1.0 - smoothstep(k8aw * 0.5, k8aw, vBd.y)) * min(1.0, ${STEEL258.apexW.toFixed(4)} / k8aw + 0.35);
            float k8sn = bn2(vec2(vBp.x / 0.03, vBp.y / 0.13) + 951.0) * 0.62 + bn2(vec2(vBp.x / 0.011, vBp.y / 0.045) + 961.0) * 0.38;
            float k8sc = smoothstep(${(1 - STEEL258.scaleAmt - 0.04).toFixed(3)}, ${(1 - STEEL258.scaleAmt + 0.04).toFixed(3)}, k8sn) * (1.0 - k8bev);
            float k8idK = mix(0.5, k8id, smoothstep(1.0, 2.0, ${STEEL258.ham.toFixed(4)} / max(s138px, 1e-5)));
            vec3 k8c = ${v3(STEEL258.flat)} * (1.0 + (k8idK - 0.5) * 2.0 * ${STEEL258.flatVar.toFixed(2)});
            k8c = mix(k8c, ${v3(STEEL258.scale)} * (0.8 + 0.4 * bn2(vBp.xy / 0.006 + 991.0)), k8sc);
            k8c = mix(k8c, ${v3(STEEL258.bevel)} * (0.9 + 0.2 * s138s1), k8bev);
            k8c = mix(k8c, ${v3(STEEL258.apex)}, k8apx);
            s138c = mix(s138c, k8c, s138bl);
            float k8r = mix(${STEEL258.rough[0].toFixed(2)} + (k8idK - 0.5) * 2.0 * ${STEEL258.roughVar.toFixed(2)}, ${STEEL258.rough[1].toFixed(2)}, k8sc);
            k8r = mix(k8r, mix(${STEEL258.rough[2].toFixed(2)}, ${STEEL258.rough[3].toFixed(2)}, k8apx), k8bev);
            s138rb = mix(s138rb, k8r, s138bl);
            s138H += s138bl * (${STEEL258.hamDepth.toFixed(5)} * (min(k8d, 1.0) - 0.5) * k8fade * (1.0 - k8bev)
              - k8bev * (${STEEL258.bevelW.toFixed(4)} - vBd.y) * 0.16);
          }
          // the grip: wider turns, darker grooves, worn lighter and smoother where the hand sits
          float s138th = atan(vBp.z, vBp.x);
          float s138sp = vBp.y / ${G138.pitch.toFixed(3)} + s138th / 6.2832;
          float s138tw = abs(fract(s138sp) - 0.5) * 2.0;
          float s138gw = max(0.16, s138px * 2.4 / ${G138.pitch.toFixed(3)});
          float s138gv = smoothstep(1.0 - s138gw, 1.0, s138tw) * sqrt(min(1.0, 0.16 / s138gw));
          float s138bu = 1.0 - s138tw * s138tw;
          float s138hd = exp(-vBp.y * vBp.y / ${(G138.handW * G138.handW).toFixed(5)});
          vec3 s138L = mix(${v3(G94.worn)}, ${v3(G94.new)}, b94T) * (0.8 + 0.35 * s138bu) * (0.88 + 0.24 * bn2(vec2(s138sp * 6.0, s138th * 5.0) + 681.0));
          s138L = mix(s138L, ${v3(G138.hand)} * (0.85 + 0.25 * s138bu), s138hd * ${G138.handAmt.toFixed(2)});
          s138L *= 1.0 - s138gv * ${G138.groove.toFixed(2)};
          s138H += s138gr * ${G138.relief.toFixed(4)} * (s138bu - 0.6 * s138gv);
          // guard and pommel: worn iron, rust in the pits, bare metal where the painted relief stands proud
          float s138tn = clamp(klum / max(dot(texture2D(map, vMapUv, 4.0).rgb, s138Lw), 1e-3), 0.5, 1.5);
          float s138wr = smoothstep(1.03, 1.3, s138tn);
          vec3 s138I = ${v3(S138.iron)} * (0.75 + 0.5 * bn2(vBp.xy * 70.0 + vBp.z * 50.0));
          s138I = mix(s138I, ${v3(S138.ironRust)} * (0.7 + 0.6 * bn2(vBp.xy * 160.0 + vBp.z * 90.0 + 891.0)),
            clamp(sPit46 * 0.6 + 0.3 * smoothstep(0.55, 0.8, bn2(vBp.xy * 35.0 + vBp.z * 25.0 + 895.0)), 0.0, 1.0));
          s138I = mix(s138I, ${v3(S138.ironWear)}, s138wr * 0.7);
          diffuseColor.rgb = s138c * s138bl + s138L * s138gr + s138I * s138ir;
          s138R = s138rb * s138bl + mix(mix(${G138.rough[0].toFixed(2)}, ${G94.roughNew.toFixed(2)}, b94T), ${G138.rough[1].toFixed(2)}, s138hd) * s138gr
            + mix(${S138.ironRough[0].toFixed(2)}, ${S138.ironRough[1].toFixed(2)}, s138wr) * s138ir;
          hard = s138bl + s138ir;
          wrap = s138gr;
          s138Bl = s138bl;
        }`
          : `
        float b94Tb = uB94On > 0.5 ? uB94T : 0.0; // (big pass 94, BLADE94) the forged tier on the bone blades
        // the carved tusk (see BONE)
        // (materials pass) classes by place along the weapon's axis, not texel colour (see WEAPON_GUARD_Y)
        hard = smoothstep(${WEAPON_GUARD_Y[0].toFixed(3)}, ${WEAPON_GUARD_Y[1].toFixed(3)}, vBp.y);
        wrap = 1.0 - hard;
        float bpx = length(fwidth(vBp));                         // metres of blade under one pixel
        float bfar = smoothstep(${BONE_FAR_PX[0].toFixed(4)}, ${BONE_FAR_PX[1].toFixed(4)}, bpx); // (cleaver read pass) 0 near .. 1 minified
        float btone = clamp(klum / max(dot(texture2D(map, vMapUv, 4.0).rgb, vec3(0.3, 0.59, 0.11)), 1e-3), 0.7, 1.3);
        float bblade = smoothstep(0.46, 0.52, vBp.y);
        // v3: where across the blade (vBd from bladeFrame: x 0 spine .. 1 edge, y metres to the cutting edge).
        // The honed bevel is now a distinct 1.25 cm band along the cutting edge (BONE_BEVEL_W), not just the
        // faces the normal turns off; the old normal test stays on the spine side at half strength.
        float bu = vBd.x, bde = vBd.y;
        float bW = bde / max(1.0 - bu, 0.05);                   // the blade's width here (m)
        float bevelD = (1.0 - smoothstep(${(BONE_BEVEL_W * 0.85).toFixed(4)}, ${BONE_BEVEL_W.toFixed(4)}, bde)) * bblade;
        float bevel = max(bevelD, smoothstep(0.35, 0.65, 1.0 - abs(normalize(vBn).z)) * bblade * 0.5);
        float broot = 1.0 - smoothstep(0.5, 0.85, vBp.y);        // toward the guard
        float btip = smoothstep(1.0, 1.4, vBp.y);
        // (bone8) the ~6 mm layer term fades to its mean once a pixel is past ~3 mm (it shimmered while walking)
        float layer = bn2(vec2(vBp.x * 55.0 + vBp.z * 30.0, vBp.y * 2.0)) * 0.6
          + mix(bn2(vec2(vBp.x * 160.0 + vBp.z * 90.0, vBp.y * 5.0) + 7.0), 0.5, smoothstep(0.003, 0.008, bpx)) * 0.4;
        // cracks along the grain, in patches: lines at the noise's mid-crossings, >= ~1.2 px wide and fainter when widened
        float cw = max(0.0012, bpx * 1.2);
        float cn = bn2(vec2(vBp.x * 90.0 + vBp.z * 50.0, vBp.y * 3.0) + 31.0);
        float bcrack = (1.0 - smoothstep(0.0, cw * 45.0, abs(cn - 0.5))) * min(1.0, 0.0012 / cw)
          * smoothstep(0.5, 0.7, bn2(vec2(vBp.x * 20.0, vBp.y * 4.0) + 3.0));
        // the carving's shallow diagonal scoops (~2.2 cm), faded once under ~3 px
        float sa = (vBp.x * 0.5 + vBp.y * 0.87) / 0.022 + bn2(vBp.xy * 30.0) * 1.5;
        float sf = abs(fract(sa) - 0.5) * 2.0;
        float scoop = (1.0 - sf * sf) * (1.0 - smoothstep(0.006, 0.012, bpx));
        // v3: growth lines running along the curve (lines of constant bu, ~9 across the blade, wandering),
        // never thinner than ~1.2 px (fainter instead), over broad growth bands of the same orientation
        float gl = bu * ${BONE_GROWTH_N.toFixed(1)} + (bn2(vec2(bu * 4.0, vBp.y * 2.0) + 51.0) - 0.5) * 1.2;
        float gw = max(0.06, bpx * 1.2 * ${BONE_GROWTH_N.toFixed(1)} / max(bW, 0.02));
        float gline = (1.0 - smoothstep(0.0, gw * 0.5, abs(fract(gl + 0.5) - 0.5))) * min(1.0, 0.06 / gw) * bblade;
        float gband = smoothstep(0.3, 0.7, bn2(vec2(gl * 0.8, vBp.y * 1.2) + 61.0));
        // a darker, stained spine; a few chips along the cutting edge (porous, darker, rough, dented)
        float spine = (1.0 - smoothstep(0.08, 0.32, bu)) * bblade * (0.6 + 0.4 * bn2(vec2(vBp.y * 8.0, 3.0)));
        float chipN = bn2(vec2(vBp.y / 0.035, 3.0));
        float chip = smoothstep(0.78, 0.9, chipN) * (1.0 - smoothstep(0.002, 0.003 + 0.007 * chipN, bde)) * bblade;
        chip *= 1.0 - ${B94.chip.toFixed(2)} * b94Tb; // (big pass 94) a freshly forged edge has few chips
        // fine grind scratches across the bevel (perpendicular to the edge), only up close
        float grind = smoothstep(0.55, 0.85, bn2(vec2(vBp.y / 0.0012, bde / 0.02) + 71.0)) * bevelD * (1.0 - smoothstep(0.0012, 0.0025, bpx));
        // the bevel is a ground facet: the surface falls toward the edge across it (relief for the light)
        float facet = bevelD * (${BONE_BEVEL_W.toFixed(4)} - min(bde, ${BONE_BEVEL_W.toFixed(4)})) * 0.25;
        float boneH = ((layer - 0.5) * 0.0005 * (1.0 - smoothstep(0.004, 0.012, bpx)) - bcrack * 0.0004 - scoop * 0.0006 * (1.0 - bevelD) - gline * 0.0002
          - chip * 0.002 - facet) * ${BONE_RELIEF.toFixed(2)} * hard;
        float boneB42 = -facet * ${BONE_RELIEF.toFixed(2)} * hard; // p42: the broad, smooth share of boneH (never faded)
        vec3 bc = mix(${v3(BONE_DARK)}, ${v3(BONE)}, smoothstep(0.25, 0.75, layer * 0.5 + gband * 0.5)) * btone * ${BONE_LIFT.toFixed(2)};
        bc *= 1.0 - gline * ${BONE_GROWTH.toFixed(2)};
        bc = mix(bc, ${v3(BONE_SPINE)}, spine * mix(${BONE_SPINE_AMT.toFixed(2)}, ${BONE_FAR.spine.toFixed(2)}, bfar));
        // (fang pass, 11:45) lengthwise grain streaks along the curve (lines of constant bu): ~1 cm and ~3 cm
        // wide, each faded by its own size; was only the ~1 px growth lines
        float gs1 = (bn2(vec2(gl * 4.0, vBp.y * 0.8) + 81.0) - 0.5) * (1.0 - smoothstep(${BONE_GRAIN_FADE[0][0].toFixed(4)}, ${BONE_GRAIN_FADE[0][1].toFixed(4)}, bpx));
        float gs2 = (bn2(vec2(gl * 1.3, vBp.y * 0.4) + 91.0) - 0.5) * (1.0 - smoothstep(${BONE_GRAIN_FADE[1][0].toFixed(4)}, ${BONE_GRAIN_FADE[1][1].toFixed(4)}, bpx));
        bc *= 1.0 + (gs1 * 0.8 + gs2 * 1.2) * ${BONE_GRAIN.toFixed(2)} * bblade;
        // (fang pass, 11:45) warm yellowed ivory at the grip, soot / ember scorch growing toward the tip, in patches
        float bsoot = smoothstep(${BONE_SOOT_Y[0].toFixed(3)}, ${BONE_SOOT_Y[1].toFixed(3)}, vBp.y);
        bsoot *= bsoot * (0.55 + 0.45 * bn2(vec2(vBp.x * 25.0 + vBp.z * 15.0, vBp.y * 7.0) + 101.0));
        bc *= mix(mix(vec3(1.0), ${v3(BONE_ROOT_WARM)}, bblade * (1.0 - smoothstep(0.5, 0.9, vBp.y))), ${v3(BONE_SOOT)}, bsoot * mix(${BONE_SOOT_AMT.toFixed(2)}, ${BONE_FAR.soot.toFixed(2)}, bfar));
        // (fang pass, 11:45) cavity along the spine where the barbs grow out
        bc *= 1.0 - (1.0 - smoothstep(0.0, 0.07, bu)) * bblade * ${BONE_CAVITY.toFixed(2)} * (1.0 - 0.5 * bfar);
        // (bone8) broad lengthwise growth bands (wandering lines of constant bu), faded to the mean under ~1-2 px
        float bbN = bu * ${BONE_BANDS_N.toFixed(1)} + (bn2(vec2(bu * 3.0, vBp.y * 1.5) + 121.0) - 0.5) * 0.8;
        float bbPx = bW / ${BONE_BANDS_N.toFixed(1)} / max(bpx, 1e-5);
        float bband = (bn2(vec2(bbN, vBp.y * 0.5) + 131.0) - 0.5) * smoothstep(${BONE_BANDS_PX[0].toFixed(2)}, ${BONE_BANDS_PX[1].toFixed(2)}, bbPx);
        bc *= 1.0 + bband * 2.0 * ${BONE_BANDS.toFixed(2)} * bblade;
        // (bone8) a few long cracks along the grain, in broken segments, kept off the spine and the edge
        float lcN = bu * ${BONE_LCRACK_N.toFixed(1)} + (bn2(vec2(vBp.y * 2.5, bu * 2.0) + 141.0) - 0.5) * 0.5;
        float lcD = abs(fract(lcN + 0.5) - 0.5) * bW / ${BONE_LCRACK_N.toFixed(1)};   // m to the nearest crack
        float lcW = max(${BONE_LCRACK_W.toFixed(4)}, bpx * 1.5);
        float lcrack = (1.0 - smoothstep(lcW * 0.3, lcW, lcD)) * max(sqrt(${BONE_LCRACK_W.toFixed(4)} / lcW), ${BONE_LCRACK_FLOOR.toFixed(2)})
          * smoothstep(0.45, 0.65, bn2(vec2(vBp.y * 3.0, floor(lcN + 0.5) * 7.0) + 151.0))
          * smoothstep(0.12, 0.22, bu) * (1.0 - smoothstep(0.72, 0.82, bu)) * bblade;
        bc *= 1.0 - lcrack * ${BONE_LCRACK.toFixed(2)};
        boneH -= lcrack * 0.0005 * (1.0 - smoothstep(0.003, 0.008, bpx)) * hard;
        // (bone8) a slight crown across the width (the tusk is rounder than the flat mesh): form shading
        boneH += ${BONE_CROWN.toFixed(4)} * 4.0 * bu * (1.0 - bu) * bblade * hard;
        boneB42 += ${BONE_CROWN.toFixed(4)} * 4.0 * bu * (1.0 - bu) * bblade * hard;
        // (bone8) grime and hand oil toward the guard, in patches; kept at every distance
        float bgr = (1.0 - smoothstep(${BONE_GRIME_Y[0].toFixed(3)}, ${BONE_GRIME_Y[1].toFixed(3)}, vBp.y))
          * (0.7 + 0.3 * bn2(vec2(vBp.x * 12.0 + vBp.z * 8.0, vBp.y * 5.0) + 161.0)) * bblade * (1.0 - ${B94.grime.toFixed(2)} * b94Tb);
        bc *= mix(vec3(1.0), ${v3(BONE_GRIME)}, bgr);
        // (bone8) the ~3 cm honed band along the cutting edge: a little paler, glossier, faceted toward the edge
        float hb = (1.0 - smoothstep(${(BONE_HONE_BAND * 0.6).toFixed(4)}, ${BONE_HONE_BAND.toFixed(4)}, bde)) * bblade * (1.0 - 0.5 * bsoot) * (1.0 - 0.7 * bgr);
        bc *= mix(1.0, ${BONE_HONE_BAND_LIFT.toFixed(2)}, hb);
        boneH -= (${BONE_HONE_BAND.toFixed(4)} - min(bde, ${BONE_HONE_BAND.toFixed(4)})) * ${BONE_HONE_BAND_SLOPE.toFixed(3)} * bblade * hard;
        boneB42 -= (${BONE_HONE_BAND.toFixed(4)} - min(bde, ${BONE_HONE_BAND.toFixed(4)})) * ${BONE_HONE_BAND_SLOPE.toFixed(3)} * bblade * hard;
        // (fang pass, 11:45: the tip no longer paler, it is sooted; was btip * 0.2)
        // (cleaver read pass) the honed line: >= BONE_HONED_PX px wide once minified, fainter by sqrt(coverage)
        // (bone8) chipped segments along the edge make it irregular (bgch, also on the grind line below)
        float bgch = smoothstep(0.25, 0.5, bn2(vec2(vBp.y / ${BONE_GRIND_CHIP.toFixed(3)}, 5.0) + 171.0))
          * mix(0.55 + 0.45 * bn2(vec2(vBp.y / 0.007, 9.0) + 181.0), 0.8, smoothstep(0.003, 0.008, bpx));
        bgch = mix(bgch, 1.0, 0.7 * b94Tb); // (big pass 94) the forged grind line unbroken
        float bhW = max(${BONE_BEVEL_W.toFixed(4)}, bpx * ${BONE_HONED_PX.toFixed(2)});
        float bhon = (1.0 - smoothstep(bhW * 0.7, bhW, bde)) * sqrt(${BONE_BEVEL_W.toFixed(4)} / bhW) * bblade * (0.6 + 0.4 * bgch);
        bc = mix(bc, ${v3(BONE_HONED)} * ${BONE_HONED_LIFT.toFixed(2)}, clamp(max(bevelD, bhon) * ${BONE_BEVEL_LIGHT.toFixed(2)} + bevel * 0.3, 0.0, 1.0));
        bc *= (1.0 - bcrack * ${BONE_CRACK.toFixed(2)}) * (1.0 + grind * 0.2);
        bc = mix(bc, ${v3(BONE_DARK)} * 0.6, chip);
        float blood = clamp(broot * (0.5 + 0.6 * bn2(vec2(vBp.x * 40.0, vBp.y * 6.0) + 11.0)), 0.0, 1.0) * mix(${BONE_BLOOD_AMT.toFixed(2)}, ${BONE_FAR.blood.toFixed(2)}, bfar)
          * (1.0 - ${B94.blood.toFixed(2)} * b94Tb); // (big pass 94) less old blood on a fresh blade
        bc = mix(bc, ${v3(BONE_BLOOD)} * (0.8 + 0.4 * kg), blood);
        // the forged / scorched tint (v3: full near the ember edge, BONE_SCORCH_BODY of it on the rest, so the
        // blaze blade stays bone with a scorched edge rather than a uniform dark grey)
        // (cleaver read pass) once minified the reddened 1-5 cm edge band and the body tint shrink (BONE_FAR),
        // and the honed line is kept out of it, so the edge reads pale line + thin ember, not a red band
        float nearEdge = (1.0 - smoothstep(0.01, 0.05, bde)) * mix(1.0, ${BONE_FAR.edgeTint.toFixed(2)}, bfar) * (1.0 - bhon * bfar);
        bc *= mix(vec3(1.0), diffuse / 1.8, ${BONE_TINT_KEEP.toFixed(2)} * mix(mix(${BONE_SCORCH_BODY.toFixed(2)}, ${BONE_FAR.scorchBody.toFixed(2)}, bfar), 1.0, nearEdge));
        // the scorched rim right against the ember strip (sub-pixel once minified: faded to BONE_FAR.rim)
        bc *= 1.0 - (1.0 - smoothstep(0.0, 0.004, bde)) * bblade * mix(${BONE_EDGE_SCORCH.toFixed(2)}, ${BONE_FAR.rim.toFixed(2)}, bfar);
        // (bone8) the grind line right on the edge: thin, pale, broken by chips; >= BONE_GRIND_PX px, fainter by sqrt(coverage)
        float bglW = max(${BONE_GRIND_W.toFixed(4)}, bpx * ${BONE_GRIND_PX.toFixed(2)});
        float bgl = (1.0 - smoothstep(bglW * 0.6, bglW, bde)) * sqrt(${BONE_GRIND_W.toFixed(4)} / bglW) * bblade * bgch * (1.0 - chip) * (1.0 - 0.6 * bsoot);
        bc = mix(bc, ${v3(BONE_HONED)} * ${BONE_GRIND_LIFT.toFixed(2)} * (1.0 + ${B94.grind.toFixed(2)} * b94Tb) * mix(vec3(1.0), diffuse / 1.8, 0.3), bgl * 0.85);
        // (big pass 46) smoke-darkened old bone / horn, the honed edge and grind line kept lighter (worn), grime
        // in the pits (cracks, growth lines, scoops, chips; each already faded by its own size)
        float edge46 = clamp(max(max(bevelD, bhon), bgl), 0.0, 1.0);
        if (!o46) {
          float pit46 = clamp(bcrack + lcrack + gline * 0.6 + scoop * 0.35 * (1.0 - bevelD) + chip, 0.0, 1.0) * bblade;
          bc *= mix(${v3(PASS46.bone.tone)}, ${v3(PASS46.bone.edgeTone)}, edge46);
          bc *= mix(vec3(1.0), ${v3(PASS46.bone.pitC)}, pit46 * ${PASS46.bone.pit.toFixed(2)});
        }
        // (big pass 138, BLADE138) the tusk as ivory on the boar's tusk ramp (stained root -> yellowed middle -> paler
        // worn tip), the blade's own structure kept on it; the scorched blade (uB138Kind 1): char, ash in the cracks,
        // scorched thin and warm toward the edge, the honed line still pale
        float n138On = (!o46 && uB138a.x > 0.5) ? 1.0 : 0.0;
        if (n138On > 0.5) {
          float n138t = clamp((vBp.y - 0.48) / 0.97, 0.0, 1.0);
          float n138rag = (bn2(vec2(bu * 5.0, vBp.y * 9.0) + 911.0) - 0.5) * 2.0 * ${N138.stainRag.toFixed(3)};
          vec3 n138iv = mix(${v3(N138.mid)}, ${v3(N138.tip)}, smoothstep(${N138.tipT[0].toFixed(2)}, ${N138.tipT[1].toFixed(2)}, n138t)) * mix(${N138.ramp[0].toFixed(2)}, ${N138.ramp[1].toFixed(2)}, n138t);
          n138iv = mix(n138iv, ${v3(N138.stain)}, (1.0 - smoothstep(${N138.stainT[0].toFixed(2)}, ${N138.stainT[1].toFixed(2)}, n138t + n138rag)) * ${N138.stainAmt.toFixed(2)});
          n138iv = mix(n138iv, ${v3(N138.dirt)}, (1.0 - smoothstep(${N138.dirtT[0].toFixed(2)}, ${N138.dirtT[1].toFixed(2)}, n138t + n138rag * 0.5)) * ${N138.dirtAmt.toFixed(2)});
          n138iv *= mix(0.84, 1.06, smoothstep(0.25, 0.75, layer * 0.5 + gband * 0.5)) * btone;
          n138iv *= (1.0 + (gs1 * 0.8 + gs2 * 1.2) * ${BONE_GRAIN.toFixed(2)} * bblade) * (1.0 + bband * 2.0 * ${BONE_BANDS.toFixed(2)} * bblade);
          n138iv = mix(n138iv, n138iv * vec3(0.55, 0.47, 0.38), spine * mix(0.6, 0.4, bfar));
          n138iv *= 1.0 - (1.0 - smoothstep(0.0, 0.07, bu)) * bblade * ${BONE_CAVITY.toFixed(2)} * (1.0 - 0.5 * bfar);
          n138iv *= mix(vec3(1.0), ${v3(BONE_SOOT)}, bsoot * ${N138.soot.toFixed(2)});
          n138iv *= mix(vec3(1.0), ${v3(BONE_GRIME)}, bgr * 0.5);
          float n138pit = clamp(bcrack + lcrack + gline * 0.5 + scoop * 0.25 * (1.0 - bevelD), 0.0, 1.0) * bblade;
          n138iv *= mix(vec3(1.0), ${v3(N138.crack)}, n138pit);
          float n138eg = clamp(max(max(bevelD, bhon), bgl), 0.0, 1.0);
          n138iv = mix(n138iv * mix(1.0, 1.12, hb), ${v3(N138.tip)}, n138eg * 0.6);
          n138iv = mix(n138iv, n138iv * 0.35, chip);
          n138iv *= uB138e.y;
          n138iv = mix(n138iv, ${v3(BONE_BLOOD)} * (0.8 + 0.4 * kg), blood * 0.45);
          vec3 n138ch = ${v3(N138.char)} * (0.7 + 0.6 * layer) * btone;
          n138ch = mix(n138ch, ${v3(N138.charWarm)} * (0.8 + 0.4 * gband), (1.0 - smoothstep(0.01, 0.05, bde)) * bblade * 0.7);
          n138ch = mix(n138ch, ${v3(N138.ash)} * (0.8 + 0.4 * kg), clamp(bcrack + lcrack * 0.8 + gline * 0.35, 0.0, 1.0) * ${N138.ashAmt.toFixed(2)} * bblade);
          n138ch *= uB138e.z;
          n138ch = mix(n138ch, n138iv * vec3(0.8, 0.66, 0.55), n138eg * 0.75);
          n138ch = mix(n138ch, n138ch * 0.4, chip);
          bc = mix(n138iv, n138ch, uB138Kind);
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, bc, hard);
        // v3: the hilt (below HILT_TOP, the painted grip texels): leather strips wrapped in a spiral
        // (diagonal seams, rounded strips), a darker, hand-polished grip in the middle, and cord binding
        // just below the guard. The handle's axis is the blade-local y axis (bladeFrame / weapons.py).
        // (materials pass) by place only (was wrap * place: pale / mip-blended grip texels fell to bone)
        float hilt = (1.0 - smoothstep(${(HILT_TOP - 0.02).toFixed(3)}, ${HILT_TOP.toFixed(3)}, vBp.y))
          * mix(step(${HILT_BOTTOM.toFixed(3)}, vBp.y), 1.0, ${(1 - FIT_POMMEL).toFixed(2)});
        float hth = atan(vBp.z, vBp.x);
        float hsp = vBp.y / ${HILT_PITCH.toFixed(3)} + hth / 6.2832;
        float hsw = abs(fract(hsp) - 0.5) * 2.0;                 // 0 mid-strip .. 1 at the seam
        float hseamW = max(0.12, bpx * 2.4 / ${HILT_PITCH.toFixed(3)});
        float hseam = smoothstep(1.0 - hseamW, 1.0, hsw) * min(1.0, 0.12 / hseamW);
        float hbulge = 1.0 - hsw * hsw;
        float hgrip = exp(-vBp.y * vBp.y / 0.006);               // the hand zone (~±8 cm round the grip point)
        float cord = smoothstep(${HILT_CORD[0].toFixed(3)}, ${(HILT_CORD[0] + 0.004).toFixed(3)}, vBp.y)
          * (1.0 - smoothstep(${(HILT_CORD[1] - 0.004).toFixed(3)}, ${HILT_CORD[1].toFixed(3)}, vBp.y));
        float cr = abs(fract(vBp.y / 0.004) - 0.5) * 2.0;
        float cordR = (1.0 - cr * cr) * (1.0 - smoothstep(0.0015, 0.003, bpx));
        // (materials pass) coarse two-tone spiral: dark leather / paler rawhide strap, edges ~1 px soft,
        // faded to its mean once a turn is under HILT_BAND_MIN_PX pixels
        float hbd = abs(fract(vBp.y / ${HILT_BAND_PITCH.toFixed(3)} + hth / 6.2832) - 0.5) * 2.0;
        float hbw = max(0.02, bpx / ${HILT_BAND_PITCH.toFixed(3)});
        float hband = 1.0 - smoothstep(${HILT_BAND_SHARE.toFixed(2)} - hbw, ${HILT_BAND_SHARE.toFixed(2)} + hbw, hbd);
        hband = mix(${HILT_BAND_SHARE.toFixed(2)}, hband, smoothstep(${(HILT_BAND_MIN_PX * 0.6).toFixed(2)}, ${HILT_BAND_MIN_PX.toFixed(2)}, ${HILT_BAND_PITCH.toFixed(3)} / max(bpx, 1e-5)));
        vec3 hc3 = mix(${v3(HILT_LEATHER)}, ${v3(HILT_BAND_C)}, hband) * (0.8 + 0.35 * hbulge) * (1.0 - hseam * 0.55) * (1.0 - hgrip * ${HILT_GRIP_DARK.toFixed(2)} * (1.0 - ${B94.grip.toFixed(2)} * b94Tb))
          * (1.0 + 0.2 * b94Tb * hband) // (big pass 94) a fresher wrap on the forged blade
          * (0.85 + 0.3 * bn2(vBp.xy * 300.0 + vBp.z * 200.0)) * (1.0 - bfar * ${HILT_FAR_DARK.toFixed(2)});
        hc3 = mix(hc3, ${v3(HILT_CORD_C)} * (0.75 + 0.35 * cordR) * (0.85 + 0.3 * bn2(vec2(vBp.y * 250.0, hth * 3.0))), cord);
        if (n138On > 0.5) hc3 *= mix(1.0, ${(N138.hand / (1 - HILT_GRIP_DARK)).toFixed(3)}, hgrip * (1.0 - cord)) * (1.0 - hseam * 0.3); // (big pass 138) worn lighter where the hand sits, darker grooves
        diffuseColor.rgb = mix(diffuseColor.rgb, hc3, hilt);
        // (materials pass) the rest (guard collar, pommel): blackened iron
        float kfit = clamp(1.0 - hard - hilt, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FIT_IRON)} * (0.8 + 0.4 * bn2(vBp.xy * 60.0 + vBp.z * 40.0)), kfit);
        float n138wr = 0.0;
        if (n138On > 0.5) {
          // (big pass 138, BLADE138) worn iron: rust in patches, bare metal where the painted relief stands proud
          n138wr = smoothstep(1.08, 1.28, btone);
          vec3 n138I = ${v3(N138.iron)} * (0.75 + 0.5 * bn2(vBp.xy * 70.0 + vBp.z * 50.0));
          n138I = mix(n138I, ${v3(S138.ironRust)} * (0.7 + 0.6 * bn2(vBp.xy * 160.0 + vBp.z * 90.0 + 891.0)), 0.45 * smoothstep(0.5, 0.75, bn2(vBp.xy * 35.0 + vBp.z * 25.0 + 895.0)));
          n138I = mix(n138I, ${v3(N138.ironWear)}, n138wr * 0.7);
          diffuseColor.rgb = mix(diffuseColor.rgb, n138I, kfit);
        }
        boneH += hilt * ((hbulge * 0.0008 - hseam * 0.0006) * (1.0 - cord) + cordR * 0.0006 * cord);`}
        diffuseColor.rgb *= 1.0 - wrap * (bn2(vBp.xy * 900.0) - 0.5) * 0.35 * (1.0 - smoothstep(0.0008, 0.002, length(fwidth(vBp)))); // (cleaver read pass: 1 mm noise faded once sub-pixel)`)
      .replace('#include <normal_fragment_maps>', steel ? `#include <normal_fragment_maps>
        // (big pass 94, BLADE94) hammer marks, fuller, grip wrap: true-slope relief from b94H (metres)
        if (!o46 && uB94On > 0.5 && s138On < 0.5) normal = perturbNormalArb(-vViewPosition, normal, vec2(dFdx(b94H), dFdy(b94H)), faceDirection);
        if (s138On > 0.5) {
          // (big pass 138, BLADE138) the painted map's bump off the flat (its blobs broke the sheen into patches),
          // then the smooth relief (crown, taper, facets, the fainter hammer bowls and fuller, the grip's turns)
          normal = normalize(mix(normal, nonPerturbedNormal, 0.85 * s138Bl));
          normal = perturbNormalArb(-vViewPosition, normal, vec2(dFdx(s138H), dFdy(s138H)), faceDirection);
        }` : `#include <normal_fragment_maps>
        {
          // layers, cracks, scoops, chips, hilt wrap / cord; bevel facet, honed band, crown
          // p42 (PASS42): a true slope over vBp a pixel; the broad share (boneB42) unfaded, the fine share faded
          // once a pixel is coarse; clamped. 'norelief42': the old metre derivative (no visible relief)
          vec2 kD42 = vec2(dFdx(boneH), dFdy(boneH));
          vec2 kB42 = vec2(dFdx(boneB42), dFdy(boneB42));
          vec2 kPx42 = max(vec2(length(dFdx(vBp)), length(dFdy(vBp))), vec2(1e-5));
          vec2 kS42 = (kB42 * ${PASS42.bladeBroad.scale.toFixed(3)} + (kD42 - kB42) * ${PASS42.bladeFine.scale.toFixed(3)}
            * (1.0 - smoothstep(${PASS42.bladeFine.fade[0].toFixed(4)}, ${PASS42.bladeFine.fade[1].toFixed(4)}, max(kPx42.x, kPx42.y)))) / kPx42;
          kS42 *= min(1.0, ${PASS42.bladeBroad.cap.toFixed(3)} / max(length(kS42), 1e-5));
          normal = perturbNormalArb(-vViewPosition, normal, bkDbg(2097152.0) ? kD42 : kS42, faceDirection);
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, ${steel ? `(o46 ? 0.28 + 0.2 * kg : mix(${PASS46.steel.rough.toFixed(2)} + (kg - 0.5) * 2.0 * ${PASS46.steel.roughVar.toFixed(2)} + 0.1 * sPit46, ${PASS46.steel.edgeRough.toFixed(2)}, sEdge46))` : 'mix(mix(mix(mix(mix(mix(' + BONE_FLAT_ROUGH.toFixed(2) + ', ' + BONE_SOOT_ROUGH.toFixed(2) + ', bsoot) + 0.12 * bcrack + 0.06 * lcrack, ' + BONE_GRIME_ROUGH.toFixed(2) + ', bgr * 0.6), ' + BONE_HONE_BAND_ROUGH.toFixed(2) + ', hb * 0.8), 0.5, bevel), ' + BONE_BEVEL_ROUGH.toFixed(2) + ', max(bevelD, bgl)), 0.62, blood) + chip * 0.3'}, hard);${steel ? '' : ` // (fang pass, 11:45: flat BONE_FLAT_ROUGH; was 0.55)
        roughnessFactor = mix(roughnessFactor, clamp(roughnessFactor, ${BONE_ROUGH_RANGE[0].toFixed(2)}, ${BONE_ROUGH_RANGE[1].toFixed(2)}), hard * bblade); // (bone8) a dull, damp bone sheen
        // (big pass 46) a matte flat, only the honed edge smoother (the narrow highlight lives there)
        if (!o46) roughnessFactor = mix(roughnessFactor, mix(mix(${PASS46.bone.rough.toFixed(2)}, ${PASS46.bone.edgeRough.toFixed(2)}, edge46), 0.62, blood) + chip * 0.2, hard * bblade);
        roughnessFactor -= ${B94.polish.toFixed(2)} * b94Tb * hard * bblade * (1.0 - blood); // (big pass 94) a more polished forged flat`}
        roughnessFactor = mix(roughnessFactor, 0.62, wrap);
        ${steel ? `if (!o46 && uB94On > 0.5) { // (big pass 94, BLADE94) flat / scale, the honed band kept; grip; iron fittings
          roughnessFactor = mix(roughnessFactor, b94Rgh, b94Bl * (1.0 - sEdge46));
          roughnessFactor = mix(roughnessFactor, mix(mix(${G94.roughWorn.toFixed(2)}, ${G94.roughNew.toFixed(2)}, b94T), ${G94.roughHand.toFixed(2)}, b94Pol), b94Hilt);
          roughnessFactor = mix(roughnessFactor, 0.42, b94Fit);
        }
        if (s138On > 0.5) roughnessFactor = s138R; // (big pass 138, BLADE138) by place: flat / scale / scratch / honed band, grip, iron` :`roughnessFactor = mix(roughnessFactor, mix(mix(${HILT_ROUGH[0].toFixed(2)}, ${HILT_ROUGH[1].toFixed(2)}, hgrip), 0.85, cord), hilt); // v3: leather wrap, hand-worn grip, cord (materials pass: matte HILT_ROUGH)
        roughnessFactor = mix(roughnessFactor, ${FIT_ROUGH.toFixed(2)}, kfit); // (materials pass) iron fittings
        if (n138On > 0.5) { // (big pass 138, BLADE138) ivory: a soft sheen, the honed edge smoother; char: matte; worn iron
          roughnessFactor = mix(roughnessFactor, mix(mix(${N138.rough.toFixed(2)}, ${N138.roughEdge.toFixed(2)}, edge46), ${N138.charRough.toFixed(2)}, uB138Kind * (1.0 - edge46)), hard * bblade * (1.0 - blood));
          roughnessFactor = mix(roughnessFactor, mix(0.55, 0.36, n138wr), kfit);
        }`}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {
          vec3 kv = normalize(vViewPosition);
          float kf = 1.0 - clamp(dot(normal, kv), 0.0, 1.0);
          ${steel ? `
          vec3 kr = reflect(-kv, normal);
          float kup = dot(kr, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          vec3 env = mix(vec3(0.09, 0.08, 0.06), vec3(0.62, 0.7, 0.78), smoothstep(-0.25, 0.35, kup));
          env *= 0.75 + 0.5 * kg;
          if (o46) reflectedLight.indirectSpecular += hard * env * (0.55 + 0.45 * kf * kf);
          else {
            // (big pass 46) occluded along the spine and round the guard; the reflection x F, shaded (STEEL_ENV46)
            float sGz46 = (vBp.y - ${PASS46.steel.aoGuardY.toFixed(3)}) / ${PASS46.steel.aoGuardLen.toFixed(3)};
            float sAo46 = clamp(1.0 - ${PASS46.steel.aoSpine.toFixed(2)} * (1.0 - smoothstep(0.0, ${PASS46.steel.aoSpineW.toFixed(2)}, vBd.x)) * hard
              - ${PASS46.steel.aoGuard.toFixed(2)} * exp(-sGz46 * sGz46), 0.2, 1.0);
            reflectedLight.indirectSpecular *= sAo46;
            reflectedLight.indirectDiffuse *= sAo46 * mix(1.0, ${PASS46.steel.ambient.toFixed(2)}, hard);
            reflectedLight.directDiffuse *= 1.0 - ${PASS46.steel.aoDirect.toFixed(2)} * (1.0 - sAo46);
            reflectedLight.directSpecular *= 1.0 - ${PASS46.steel.aoDirect.toFixed(2)} * (1.0 - sAo46);
            ${STEEL_ENV46('hard', 'sAo46')}
            if (s138On > 0.5) {
              // (big pass 138, BLADE138) the flat's tight sun glint (pow ${S138.glintPow.toFixed(0)}, energy kept), widened by the normal's
              // change a pixel; the sky's point in each rain bead
              #if NUM_DIR_LIGHTS > 0
                float s138Dh = clamp(dot(normal, normalize(directLight.direction + kv)), 0.0, 1.0);
                reflectedLight.directSpecular += hard * s138Bl * uB138c.z * ${((S138.glintPow + 8) / (8 * Math.PI)).toFixed(3)}
                  * b138Lobe(s138Dh, ${S138.glintPow.toFixed(1)}, b138Var(normal)) * clamp(dot(normal, directLight.direction), 0.0, 1.0)
                  * (1.0 - ${PASS46.steel.aoDirect.toFixed(2)} * (1.0 - sAo46)) * material.specularColor * directLight.color;
              #endif
              vec3 s138Sky = vec3(0.45, 0.52, 0.55);
              #if NUM_HEMI_LIGHTS > 0
                s138Sky = hemisphereLights[0].skyColor;
              #endif
              reflectedLight.indirectSpecular += s138Bead * 0.5 * s138Sky;
            }
          }` : `
          // (big pass 46) real shading on the bone: AO along the spine and round the guard (on the ambient and
          // the reflections, aoDirect of it on the sun), a steeper sun falloff (x ndl^falloff), less ambient
          float bAo46 = 1.0;
          if (!o46) {
            float bGz46 = (vBp.y - ${WEAPON_GUARD_Y[1].toFixed(3)}) / ${PASS46.bone.aoGuardLen.toFixed(3)};
            bAo46 = clamp(1.0 - ${PASS46.bone.aoSpine.toFixed(2)} * (1.0 - smoothstep(0.0, ${PASS46.bone.aoSpineW.toFixed(2)}, bu)) * bblade
              - ${PASS46.bone.aoGuard.toFixed(2)} * exp(-bGz46 * bGz46), 0.2, 1.0);
            reflectedLight.indirectDiffuse *= bAo46 * mix(1.0, ${PASS46.bone.ambient.toFixed(2)}, hard * bblade);
            reflectedLight.indirectSpecular *= bAo46;
            reflectedLight.directDiffuse *= 1.0 - ${PASS46.bone.aoDirect.toFixed(2)} * (1.0 - bAo46);
            #if NUM_DIR_LIGHTS > 0
              float bNdl46 = clamp(dot(normal, directLight.direction), 0.0, 1.0);
              reflectedLight.directDiffuse *= mix(1.0, pow(max(bNdl46, 1e-4), ${PASS46.bone.falloff.toFixed(2)}), hard * bblade);
            #endif
          }
          float bRim46 = o46 ? 1.0 : ${PASS46.bone.rim.toFixed(2)} * bAo46;
          float bSky46 = o46 ? 1.0 : ${PASS46.bone.sky.toFixed(2)} * bAo46;
          float bSheen46 = o46 ? 1.0 : ${PASS46.bone.sheen.toFixed(2)};
          // (materials pass) the sky in the bone flat and the iron fittings: the reflected ray's up component
          // picks hemisphere sky / ground colour (no env map in the scene); broad ramp on bone, sharper on iron
          vec3 kr = reflect(-kv, normal);
          float kup = dot(kr, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          vec3 kSky = vec3(0.45, 0.52, 0.55), kGnd = vec3(0.03, 0.025, 0.015);
          #if NUM_HEMI_LIGHTS > 0
            kSky = hemisphereLights[0].skyColor; kGnd = hemisphereLights[0].groundColor;
          #endif
          // (bone7) the rim and sky reflection shaded: sun visibility (BONE_SHADE_SPEC in full shade) x sky brightness
          const vec3 kLwB = vec3(0.3, 0.59, 0.11);
          #if NUM_DIR_LIGHTS > 0 && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
            float kSunB = clamp(dot(directLight.color, kLwB) / max(dot(directionalLights[ NUM_DIR_LIGHTS - 1 ].color, kLwB), 1e-4), 0.0, 1.0);
          #elif NUM_DIR_LIGHTS > 0
            float kSunB = smoothstep(0.05, 0.3, dot(reflectedLight.directDiffuse, kLwB) / max(dot(diffuseColor.rgb, kLwB), 1e-3));
          #else
            float kSunB = 0.0;
          #endif
          float kLitB = mix(${BONE_SHADE_SPEC.toFixed(2)}, 1.0, smoothstep(0.2, 0.8, kSunB))
            * mix(${BONE_AMB_MIN.toFixed(2)}, 1.0, clamp(dot(kSky, kLwB) / ${BONE_AMB_REF.toFixed(2)}, 0.0, 1.0));
          reflectedLight.indirectSpecular += hard * (1.0 - blood) * kf * kf * kf * ${v3(BONE_RIM)} * kLitB * bRim46; // (big pass 46: x bRim46) (bone8: BONE_RIM, was 0.16 / 0.145 / 0.12)
          reflectedLight.indirectSpecular += hard * bblade * (1.0 - blood) * (1.0 - 0.7 * bsoot) * ${BONE_SKY.toFixed(2)} * kLitB * bSky46
            * (0.25 + 0.75 * kf * kf * kf) * mix(kGnd, kSky, smoothstep(-0.3, 0.5, kup));
          reflectedLight.indirectSpecular += kfit * ${FIT_ENV.toFixed(2)} * (0.6 + 0.4 * kf * kf) * mix(kGnd, kSky, smoothstep(-0.1, 0.25, kup))
            * (n138On > 0.5 ? uB138a.y * kLitB : 1.0); // (big pass 138) as radiance (envK), shaded: the guard was a pale sky-blue horn
          if (n138On > 0.5 && uB138Kind > 0.5) {
            // (big pass 138, BLADE138) the scorched blade: ember still alive in its long cracks, more toward the edge
            // (in stretches: a line glowing end to end read as drawn on); the soot's own sheen cut (the unshadowed
            // fill lights gave the black body the value of brown wood)
            totalEmissiveRadiance += ${v3(BLADE138.ember.col)} * (${N138.charEmber.toFixed(2)} * clamp(lcrack * 1.2 + bcrack * 0.5, 0.0, 1.0) * bblade
              * mix(0.2, 1.0, smoothstep(0.35, 0.85, bu)) * smoothstep(0.42, 0.7, bn2(vec2(vBp.y * 6.0, bu * 3.0) + 921.0)) * (1.0 - blood));
            reflectedLight.directSpecular *= 1.0 - 0.8 * hard * bblade * (1.0 - edge46);
          }
          #if NUM_DIR_LIGHTS > 0
            // the honed bevel: a thin sun-lit highlight; bevel and tip lit through when the sun is behind
            vec3 kh = normalize(directLight.direction + kv);
            float kdl = clamp(dot(normal, directLight.direction), 0.0, 1.0);
            float kdh = clamp(dot(normal, kh), 0.0, 1.0);
            float kdh2 = kdh * kdh, kdh4 = kdh2 * kdh2, kdh8 = kdh4 * kdh4, kdh16 = kdh8 * kdh8;
            reflectedLight.directSpecular += hard * bevel * ${BONE_HI.toFixed(2)} * kdh16 * kdh8 * kdl * directLight.color;
            // (fang pass, 11:45) the honed band: a broader sun highlight (catches as the blade turns) and a
            // grazing glint along it; was the tight lobe above only
            reflectedLight.directSpecular += hard * max(max(bevelD, bhon), bgl) * (1.0 - blood) * (1.0 + ${B94.hi.toFixed(2)} * b94Tb) * (${BONE_EDGE_HI.toFixed(2)} * kdh8 + ${BONE_EDGE_GLINT.toFixed(2)} * kf * kf) * kdl * vec3(1.0, 0.96, 0.88) * directLight.color;
            // (bone8) the honed band's broad, dull lobe: it catches the sun as a band when the blade turns
            reflectedLight.directSpecular += hard * hb * (1.0 - blood) * ${BONE_HONE_BAND_HI.toFixed(2)} * kdh8 * kdl * vec3(1.0, 0.95, 0.85) * directLight.color;
            // (cleaver read pass) a broad soft sheen on the flat (form cue as the blade turns), none on soot / blood
            reflectedLight.directSpecular += hard * bblade * (1.0 - blood) * (1.0 - bsoot) * ${BONE_SHEEN.toFixed(2)} * bSheen46 * kdh4 * kdl * vec3(1.0, 0.95, 0.85) * directLight.color;
            reflectedLight.directSpecular += kfit * ${FIT_SPEC.toFixed(2)} * kdh16 * kdh16 * kdl * directLight.color; // (materials pass) iron glint
            float kback = clamp(dot(directLight.direction, -kv), 0.0, 1.0);
            reflectedLight.directDiffuse += hard * (1.0 - blood) * clamp(bevel * 0.6 + btip * 0.25, 0.0, 1.0) * kback * kback
              * ${BONE_TRANS.toFixed(2)} * vec3(0.45, 0.3, 0.16) * directLight.color;
          #endif`}
        }`);
    look226Blade(shader, PASS46.steel.shadeEnv);
  };
  m.customProgramCacheKey = () => (steel ? 'bladeSteel138' : 'bladeBone138');
  m.needsUpdate = true;
}
const K259_U = { uK259: { value: new THREE.Vector4(1, 0, 0, 0) } };
const B94T0_259 = { value: 0 };
function finish259(m, blade) {
  const M = mat259();
  K259_U.uK259.value.x = M.env;
  if (m.color) m.color.setScalar(blade ? M.lift : M.hiltLift);
  m.metalness = M.metal;
  m.roughness = blade ? M.rough : M.hiltRough;
  if (m.normalMap && m.normalScale) m.normalScale.multiplyScalar(M.normal);
  m.userData.k259 = true;
  m.onBeforeCompile = (shader) => {
    for (const k of ['uBlA', 'uBlF', 'uBlD', 'uHkWet']) shader.uniforms[k] = MARKS_U[k];
    Object.assign(shader.uniforms, G72_U, B138_U, K259_U);
    shader.uniforms.uCoatDbg = coatDbgU; shader.uniforms.uB94On = B94_ON; shader.uniforms.uB94T = B94T0_259; shader.uniforms.uB138Kind = B138_KIND0;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vBp;\nattribute vec2 bladeD;\nvarying vec2 vBd;\nvoid main() {\n  vBp = position;\n  vBd = bladeD;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `
        varying vec3 vBp;
        varying vec2 vBd;
        uniform vec4 uK259;
        ${BLADE_MARKS_DECL}
        float bh2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(bh2(i), bh2(i + vec2(1, 0)), f.x), mix(bh2(i + vec2(0, 1)), bh2(i + vec2(1, 1)), f.x), f.y); }
        void main() {`)
      .replace('#include <lights_physical_fragment>', `
        float hard = 1.0, s138On = 0.0, s138Bl = 0.0, s138Bead = 0.0, sEdge46 = 0.0;
        ${blade ? BLADE_MARKS_GLSL(true) : ''}
        metalnessFactor *= clamp(hard, 0.0, 1.0); // KATAKIBA259 no metal under the blood
        float k259M = metalnessFactor * uK259.x;
        #include <lights_physical_fragment>`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        ${STEEL_ENV46('k259M', '1.0')}`);
    look226Blade(shader, PASS46.steel.shadeEnv);
  };
  m.customProgramCacheKey = () => (blade ? 'katakiba259b' : 'katakiba259h');
  m.needsUpdate = true;
}
const EMBER_CHAR = [0.016, 0.012, 0.01];
const EMBER_CRUST = [0.07, 0.024, 0.012];
const EMBER_HEAT = [0.006, 0.04];
const EMBER_VEIN = 0.6;
const EMBER_CHANNEL = [0.003, 0.007];
const EMBER_CHANNEL_GLOW = 1.0;
const EMBER_SCORCH = [0.04, 0.03, 0.024];
const EMBER_COV_W = 0.005;
const EMBER_COV_MIN = 0.25;
const EMBER_SAT = [0.85, 0.62];
const EMBER_CAP = [8.0, 1.2];
const EMBER_CAP_CHARGE = 3.5;
const EMBER_FAR_PX = [0.004, 0.015];
const EMBER_IDLE_K = 0.35;
const EMBER_CAP_IDLE = [1.5, 0.45];
const EMBER_IDLE_LIGHT_K = 0.35;
const EMBER_HEAT_RATE = [12.0, 2.5];
const SWING_GLOW = 1.2;
const SWING_LIGHT = 1.5;
function emberDistance(root, edges) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const rel = new THREE.Matrix4(), v = new THREE.Vector3();
  const body = [], edgeMeshes = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = [o.material].flat();
    if (mats.length === 1 && edges.includes(mats[0])) edgeMeshes.push(o);
    else if (mats.some((mm) => edges.includes(mm))) {
      if (!o.geometry.attributes.emberD) o.geometry.setAttribute('emberD', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count).fill(0.03), 1));
    } else if (!mats.some((mm) => edges.includes(mm))) {
      rel.multiplyMatrices(inv, o.matrixWorld);
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(rel); body.push(v.x, v.y, v.z); }
    }
  });
  for (const o of edgeMeshes) {
    const g = o.geometry, p = g.attributes.position;
    if (g.attributes.emberD) continue;
    const d = new Float32Array(p.count).fill(0.03);
    if (body.length) {
      rel.multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(rel);
        let best = Infinity;
        for (let j = 0; j < body.length; j += 3) {
          const dx = body[j] - v.x, dy = body[j + 1] - v.y, dz = body[j + 2] - v.z;
          const q = dx * dx + dy * dy + dz * dz;
          if (q < best) best = q;
        }
        d[i] = Math.sqrt(best);
      }
    }
    g.setAttribute('emberD', new THREE.BufferAttribute(d, 1));
  }
}
function bladeFrame(root, edges) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const rel = new THREE.Matrix4(), v = new THREE.Vector3();
  const bodies = [], edgePts = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = [o.material].flat();
    rel.multiplyMatrices(inv, o.matrixWorld);
    const p = o.geometry.attributes.position, pts = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(rel); pts.push(v.x, v.y); }
    if (mats.every((mm) => edges.includes(mm))) edgePts.push(...pts);
    else if (!mats.some((mm) => edges.includes(mm))) bodies.push({ o, pts });
  });
  const BIN = 0.02, lo = new Map(), hi = new Map();
  for (const { pts } of bodies) for (let i = 0; i < pts.length; i += 2) {
    const b = Math.floor(pts[i + 1] / BIN);
    lo.set(b, Math.min(lo.get(b) ?? Infinity, pts[i])); hi.set(b, Math.max(hi.get(b) ?? -Infinity, pts[i]));
  }
  let side = 0;
  for (let i = 0; i < edgePts.length; i += 2) {
    const b = Math.floor(edgePts[i + 1] / BIN);
    if (lo.has(b)) side += Math.sign(edgePts[i] - (lo.get(b) + hi.get(b)) / 2);
  }
  side = side >= 0 ? 1 : -1;
  for (const { o, pts } of bodies) {
    const g = o.geometry;
    if (g.attributes.bladeD) continue;
    const d = new Float32Array(pts.length);
    for (let i = 0; i < pts.length; i += 2) {
      const b = Math.floor(pts[i + 1] / BIN), x0 = lo.get(b), x1 = hi.get(b), w = Math.max(1e-3, x1 - x0);
      const toEdge = side > 0 ? x1 - pts[i] : pts[i] - x0;
      d[i] = 1 - toEdge / w; d[i + 1] = toEdge;
    }
    g.setAttribute('bladeD', new THREE.BufferAttribute(d, 2));
  }
}
export const BRANCH203_LOOK = {
  gouka: { glow: 1.65, light: 0xffb868 },
  todoroki: { charge: 0xff6a24, light: 0xff8a40 },
  hayase: { charge: 0x9cc6ff, light: 0xa6c8ff },
  ugachi: { charge: 0x9cc6ff, light: 0xa6c8ff },
  sazanami: { charge: 0x62dccb, light: 0x86dccf },
  shizumi: { charge: 0x62dccb, light: 0x86dccf },
};
const HAND_LIGHT = 0xff9a40;
const MODEL203 = { TodorokiBlade: { tip: 1.48, base: 0.42 }, UgachiBlade: { tip: 1.01, base: 0.27 }, SazanamiBlade: { tip: 1.21, base: 0.32 } };
MODEL203.KuzureBlade = { tip: 1.45, base: 0.34 };
MODEL203.ShinobiBlade = { tip: 1.0, base: 0.22 };
MODEL203.SatsuBlade = { tip: 1.05, base: 0.22 };
MODEL203.GouBlade = { tip: 1.5, base: 0.27 };
const ARMOR220 = { on: !(typeof location !== 'undefined' && /[?&]oni220=0\b/.test(location.search)) };
MODEL203.MakamiBlade = { tip: 1.25, base: 0.26 };
MODEL203.MusubiBlade = { tip: 1.2, base: 0.15 };
MODEL203.GamaBlade = { tip: 1.2, base: 0.19 };
MODEL203.KatakibaBlade = { tip: 1.2, base: 0.23 }; MODEL203.ShigureBlade = { tip: 1.3, base: 0.15 };
if (REVISIT235.on) MODEL203.KatakibaBlade = { tip: KATAKIBA235.tip, base: KATAKIBA235.base };
MODEL203.KatakibaBlade = katakibaModel259(MODEL203.KatakibaBlade);
MODEL203.OikakuBlade = { tip: 1.32, base: 0.15 };
MODEL203.TsunoBlade = { tip: 1.2, base: 0.15 };
MODEL203.GenzoBlade = { tip: 0.95, base: 0.22 };
MODEL203.UwabamiBlade = { tip: 1.3, base: 0.2 }; MODEL203.OroshiBlade = { tip: 1.3, base: 0.23 };
const GRIP221 = { HomuraBlade: { dy: -0.09 }, GoukaBlade: { dy: -0.09 }, ShizumiBlade: { dy: -0.085 }, GouBlade: { dy: -0.05 }, MakamiBlade: { dy: -0.04 }, HayaseBlade: { dy: 0, flip: true } };
const HILT219 = { lift: 1.15, rough: 0.82 };
function hiltFinish219(mm) {
  mm.metalness = 0;
  mm.roughness = HILT219.rough;
  if (mm.color) mm.color.setScalar(HILT219.lift);
  mm.needsUpdate = true;
}
const TINT203 = { ref: 0.55, min: 0.45, max: 1.1, cap: 1.6 };
const _t203 = new THREE.Vector3();
function tintOf(hex) {
  const r = ((hex >> 16) & 255) / 255, g = ((hex >> 8) & 255) / 255, b = (hex & 255) / 255;
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  if (!(l > 1e-3)) return _t203.set(1, 1, 1);
  const k = Math.min(TINT203.max, Math.max(TINT203.min, l / TINT203.ref)) / l;
  return _t203.set(Math.min(TINT203.cap, r * k), Math.min(TINT203.cap, g * k), Math.min(TINT203.cap, b * k));
}
function edgeStart203(root, edges, def) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), rel = new THREE.Matrix4(), v = new THREE.Vector3();
  let lo = Infinity;
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    if (![o.material].flat().every((mm) => edges.includes(mm))) return;
    rel.multiplyMatrices(inv, o.matrixWorld);
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(rel); if (v.y < lo) lo = v.y; }
  });
  return Number.isFinite(lo) && lo > 0.12 && lo < def.tip * 0.6 ? lo : def.base;
}
function edgePrims221(root, edges) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), rel = new THREE.Matrix4(), v = new THREE.Vector3(), out = [];
  root.traverse((o) => {
    const g = o.isMesh && o.geometry, p = g && g.attributes.position;
    if (!p) return;
    rel.multiplyMatrices(inv, o.matrixWorld);
    const pos = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(rel); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; }
    const mats = [o.material].flat(), I = g.index ? g.index.array : null, n = I ? I.length : p.count;
    const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }];
    for (const gr of groups) {
      const s = Math.max(0, gr.start | 0), e = Math.min(n, s + (Number.isFinite(gr.count) ? gr.count : n));
      const idx = new Uint32Array(Math.max(0, e - s));
      for (let k = s; k < e; k++) idx[k - s] = I ? I[k] : k;
      out.push({ pos, idx, edge: edges.includes(mats[gr.materialIndex || 0] || mats[0]) });
    }
  });
  return out;
}
export const RIDE238 = {
  torso: 0.1, lean: 0.22, head: -0.1, bob: 0.06,
  armL: [-0.95, 0.32], armR: [-0.35, 0.55], handR: [0.1, Math.PI - 0.35],
  splay: 0.5, fwd: -0.42, legS: 0.86, pose: {},
};
export class Hunter {
  constructor(assets, scene) {
    this.root = part(assets, 'hunter', 'Hunter');
    scene.add(this.root);
    this.p = {};
    for (const n of PARTS) {
      const o = this.root.getObjectByName(n);
      this.p[n] = o;
      o.userData.rest = { pos: o.position.clone(), rot: o.rotation.clone() };
    }
    for (const n of ['Head', 'HandL', 'HandR'])
      this.p[n].traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); });
    const coatY0 = new Map([[this.p.Hips, this.p.Hips.position.y],
      [this.p.Torso, this.p.Hips.position.y + this.p.Torso.position.y]]);
    const hemAt = coatHemTable(this.p.Hips, coatY0.get(this.p.Hips), [this.p.Hips.material].flat()[0].map)
      || (() => 0.58);
    for (const [o, y0] of coatY0) {
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      const pos = o.geometry.attributes.position, hd = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) hd[i] = pos.getY(i) + y0 - hemAt(pos.getX(i), pos.getZ(i));
      o.geometry.setAttribute('coatHem', new THREE.BufferAttribute(hd, 1));
    }
    const armMesh = new Set();
    for (const n of ['ArmL', 'ArmR']) {
      const o = this.p[n];
      if (!o.isMesh) continue;
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      armMesh.add(o);
    }
    const real178On = !!REAL178.on && !!this.root.getObjectByName('HunterFace');
    this.real178 = real178On;
    const legMesh = new Set();
    for (const n of ['LegL', 'LegR']) {
      const o = this.p[n];
      if (!o.isMesh) continue;
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      legMesh.add(o);
    }
    this.root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.name === 'HunterFace') { face173(o); return; }
      let head = false, hand = false;
      for (let a = o; a; a = a.parent) { if (a === this.p.Head) head = true; if (a === this.p.HandL || a === this.p.HandR) hand = true; }
      let sp0 = null;
      if (head || coatY0.has(o) || armMesh.has(o) || legMesh.has(o)) {
        sp0 = [0, 0, 0];
        for (let a = o; a && a !== this.root; a = a.parent) { sp0[0] += a.position.x; sp0[1] += a.position.y; sp0[2] += a.position.z; }
      }
      let hoodBox = null;
      if (head) {
        o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        hoodBox = { min: [bb.min.x, bb.min.y, bb.min.z], size: [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z].map((s) => Math.max(s, 1e-4)) };
      }
      let mkPart = 0;
      for (let a = o; a && a !== this.root; a = a.parent) {
        const c = a === this.p.Head ? 7 : a === this.p.HandL ? 3 : a === this.p.HandR ? 4 : a === this.p.ArmL ? 1 : a === this.p.ArmR ? 2
          : a === this.p.LegL ? 5 : a === this.p.LegR ? 6 : 0;
        if (c) { mkPart = c; break; }
      }
      const mkOff = [0, 0, 0];
      for (let a = o; a && a !== this.root; a = a.parent) { mkOff[0] += a.position.x; mkOff[1] += a.position.y; mkOff[2] += a.position.z; }
      const dr68 = o === this.p.Hips ? 'skirt' : o === this.p.Torso ? 'torso' : o === this.p.Head ? 'hood' : null;
      const dr68Y0 = o === this.p.Hips ? coatY0.get(o) : 0;
      if (dr68) o.customDepthMaterial = drape68Depth(dr68, dr68Y0);
      for (const m of [o.material].flat()) if (m.map) {
        m.userData.mk = { part: mkPart, off: mkOff };
        if (dr68) { m.userData.dr68 = dr68; m.userData.dr68Y0 = dr68Y0; }
        if (real178On) { real178(m, head); continue; }
        m.color.setScalar(1.6); clothAndLeather(m, head, coatY0.get(o) ?? null, hand && !head, sp0, armMesh.has(o), legMesh.has(o), hoodBox);
      }
    });
    {
      let x = 0;
      for (let a = this.p.ArmR; a && a !== this.root; a = a.parent) x += a.position.x;
      MARKS_U.uMkRX.value = x < 0 ? -1 : 1;
    }
    this.gear79Init(assets);
    this.marks = { gA: [0, 0, 0, 0], gW: [0, 0, 0, 0], gM: [0, 0, 0, 0], bA: [0, 0, 0, 0], bF: [0, 0, 0, 0], bD: 0, side: 1, inCamp: true, clean: null };
    this.g72 = { per: {}, glove: { a: 0, f: 0 }, pool: 0, dripAcc: 0, drips: 0, flicks: 0, hits: 0, events: [], washing: '',
      b: new THREE.Vector3(), t: new THREE.Vector3(), tmp: new Float32Array(GORE72.bins), tmpF: new Float32Array(GORE72.bins) };
    this.socket = new THREE.Group();
    this.socket.position.set(0, -0.06, 0.01);
    this.socket.rotation.x = Math.PI / 2;
    this.p.HandR.add(this.socket);
    this.root.updateMatrixWorld(true);
    {
      const sh = this.p.ArmR.getWorldPosition(new THREE.Vector3()), gr = this.socket.getWorldPosition(new THREE.Vector3());
      this.shoulderY = sh.y - this.root.position.y;
      this.armDrop = sh.y - gr.y;
      this.hipsRestY = this.p.Hips.getWorldPosition(new THREE.Vector3()).y - this.root.position.y;
    }
    this.gaitMeasure();
    this.weapons = {};
    for (const [id, w] of Object.entries(WEAPONS)) {
      const src = bladeModel(w, assets), inFile = src.inFile;
      const mName = src.name;
      const m = part(assets, src.file, mName, { cloneMaterials: true });
      m.visible = false;
      this.socket.add(m);
      const m220 = inFile && w.file === WEAPON220.file ? WEAPON220.models[mName] || null : null;
      const fangLike = mName === 'FangBlade' || !!(m220 && m220.fang);
      const sc = w.scale || 1;
      m.scale.setScalar(sc);
      m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (mm.map) mm.color.setScalar(1.8); });
      const edges = materialsNamed(m, fangLike ? 'Fang Edge' : 'Blade Edge');
      const k259 = (KATAKIBA259.on && inFile && w.file === KATAKIBA259.file) || (OIKAKU260.on && inFile && w.file === OIKAKU260.bladeFile);
      m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (mm.map && !edges.includes(mm)) { if (k259) finish259(mm, !/ Hilt$/.test(mm.name)); else if (inFile && / Hilt$/.test(mm.name)) hiltFinish219(mm); else bladeFinish(mm, m220 ? m220.steel : !fangLike && mName !== 'OriBlade'); } });
      if (!fangLike) { bladeFrame(m, edges); for (const e of edges) steelEdgeBlood(e); }
      if (REVISIT258.on && id === 'katakiba') m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (mm.userData.k258 && mm.name === 'Katakiba Steel') mm.userData.k258.value.x = 1; });
      const hot = id === 'blaze' || id === 'gouka';
      const br = BRANCH203_LOOK[id];
      const baseGlow = br && Number.isFinite(br.glow) ? br.glow : hot ? 1.3 : fangLike ? 0.6 : 0;
      const edgeHex = Number.isFinite(w.edge) ? w.edge : br && Number.isFinite(br.charge) ? br.charge : hot ? 0xff3a00 : fangLike ? 0xff5a10 : 0xffa050;
      for (const e of edges) { e.emissiveMap = null; e.needsUpdate = true; e.emissive = new THREE.Color(edgeHex); e.userData.base = baseGlow; e.userData.heatU = { value: 0 }; e.userData.k138 = { value: 0 }; }
      const tint = m220 ? m220.tint : w.tint;
      if (Number.isFinite(tint)) {
        const tv = tintOf(tint);
        m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (mm.userData.t203 && mm.userData.t203.value && mm.userData.t203.value.isVector3) mm.userData.t203.value.copy(tv); });
      }
      if (fangLike) {
        emberDistance(m, edges);
        bladeFrame(m, edges);
        for (const e of edges) {
          e.onBeforeCompile = (shader) => {
            shader.uniforms.emberHeat = e.userData.heatU;
            shader.uniforms.uB138e = B138_U.uB138e; shader.uniforms.uB138f = B138_EMBER_U.uB138f; shader.uniforms.uB138Kind = e.userData.k138;
            shader.vertexShader = shader.vertexShader
              .replace('void main() {', 'attribute float emberD;\nvarying float vEd;\nvarying vec3 vEp;\nvoid main() {\n  vEd = emberD;\n  vEp = position;');
            shader.fragmentShader = shader.fragmentShader
              .replace('void main() {', `
              uniform float emberHeat;
              uniform vec4 uB138e; uniform vec4 uB138f; uniform float uB138Kind;
              varying float vEd;
              varying vec3 vEp;
              float eh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
              float en(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
                return mix(mix(eh(i), eh(i + vec2(1, 0)), f.x), mix(eh(i + vec2(0, 1)), eh(i + vec2(1, 1)), f.x), f.y); }
              void main() {`)
              .replace('#include <map_fragment>', `#include <map_fragment>
              const vec3 EW = vec3(0.3, 0.59, 0.11);
              float esl = dot(sampledDiffuseColor.rgb, EW);
              float etone = clamp(esl / max(dot(texture2D(map, vMapUv, 4.0).rgb, EW), 1e-3), 0.7, 1.3);
              float heat = smoothstep(${EMBER_HEAT[0].toFixed(3)}, ${EMBER_HEAT[1].toFixed(3)}, vEd);
              float epx = length(fwidth(vEp));
              float ew = max(0.001, epx * 1.2);
              float evn = en(vec2(vEp.x * 110.0 + vEp.z * 70.0, vEp.y * 60.0 + vEp.z * 40.0) + 5.0);
              float vein = (1.0 - smoothstep(0.0, ew * 55.0, abs(evn - 0.5))) * min(1.0, 0.001 / ew);
              float pcrack = smoothstep(0.23, 0.07, esl);               // the painted dark cracks
              // v3: the strip along the cutting edge (close to the bone, unlike the spikes) read as a flat
              // painted red stripe. On it the ember lives only in a thin, irregular crack-like channel that
              // wanders along the edge (EMBER_CHANNEL m from the bone, breaking off in places; >= ~1.2 px
              // wide, fainter instead), in scorched black char that greys out away from the channel.
              float spike = smoothstep(0.015, 0.03, vEd);
              float ecc = ${EMBER_CHANNEL[0].toFixed(4)} + ${(EMBER_CHANNEL[1] - EMBER_CHANNEL[0]).toFixed(4)} * en(vec2(vEp.y * 25.0, 3.0))
                + (en(vec2(vEp.y * 90.0, 7.0)) - 0.5) * 0.0015;
              float ecw = max(0.0012, epx * 0.6);
              float ecz = (vEd - ecc) / ecw;
              float chan = exp(-ecz * ecz) * min(1.0, 0.0012 / ecw) * (0.6 + 0.4 * en(vec2(vEp.y * 40.0, 11.0)))
                * smoothstep(0.25, 0.4, en(vec2(vEp.y * 18.0, 13.0)));
              float erz = (vEd - ecc) / 0.004;
              float erim = exp(-erz * erz);                             // the scorched rim round the channel
              vec3 stripC = mix(${v3(EMBER_SCORCH)}, ${v3(EMBER_CHAR)}, erim) * etone;
              // (fang pass, 11:45) the barbs: glossy red-black lacquer / dried blood, the tip lighter and worn;
              // was char EMBER_CHAR -> crust EMBER_CRUST. The edge strip and the glow are unchanged.
              float btp = heat * heat;
              vec3 barbC = mix(${v3(BARB_DARK)}, ${v3(BARB_TIP)}, btp) * etone * (0.85 + 0.3 * en(vec2(vEp.y * 70.0, vEp.x * 50.0) + 17.0));
              diffuseColor.rgb = mix(stripC, barbC, spike) * (1.0 - vein * 0.5);
              // (bone8) the bone's grind line carries on onto the strip where it meets the bone: thin, pale,
              // broken by chips (same pattern as the bone's bgch); albedo only, clamped narrow so it never
              // covers the ember channel, and faded by coverage once minified (the bone side carries it there)
              float egW = clamp(epx * ${BONE_GRIND_PX.toFixed(2)}, ${BONE_GRIND_W.toFixed(4)}, 0.0025);
              float egch = smoothstep(0.25, 0.5, en(vec2(vEp.y / ${BONE_GRIND_CHIP.toFixed(3)}, 5.0) + 171.0))
                * mix(0.55 + 0.45 * en(vec2(vEp.y / 0.007, 9.0) + 181.0), 0.8, smoothstep(0.003, 0.008, epx));
              float egl = (1.0 - smoothstep(egW * 0.6, egW, vEd)) * (1.0 - spike) * egch * min(1.0, sqrt(${BONE_GRIND_W.toFixed(4)} / max(epx, 1e-5)));
              diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(BONE_HONED)} * ${BONE_GRIND_LIFT.toFixed(2)} * etone, egl * 0.8);
              if (uB138f.x > 0.5) diffuseColor.rgb *= mix(1.0, ${BLADE138.ember.crustDark.toFixed(2)}, spike * (1.0 - egl)); // (big pass 138) a darker crust`)
              .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
              // (fang pass, 11:45: barbs glossy BARB_ROUGH, the strip still dry char 0.9; was mix(0.9, 0.7, heat) everywhere)
              roughnessFactor = mix(0.9, mix(${BARB_ROUGH[0].toFixed(2)}, ${BARB_ROUGH[1].toFixed(2)}, btp), spike);
              roughnessFactor = mix(roughnessFactor, ${BONE_BEVEL_ROUGH.toFixed(2)}, egl); // (bone8) the honed grind line`)
              .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
              {
                float ndv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
                float core = heat * (0.25 + 0.75 * ndv * ndv);
                float glowM = clamp(core + vein * ${EMBER_VEIN.toFixed(2)} * (0.3 + 0.7 * heat) + pcrack * 0.4 * heat, 0.0, 1.0);
                // v3: on the edge strip only the channel glows (plus a few veins), its core yellower
                float glowS = clamp(chan * ${EMBER_CHANNEL_GLOW.toFixed(2)} + vein * ${EMBER_VEIN.toFixed(2)} * 0.3, 0.0, 1.0);
                glowM = mix(glowS, glowM, spike);
                vec3 tint = mix(vec3(0.7, 0.35, 0.25), vec3(1.0, 1.35, 1.7), mix(chan, core * ndv, spike)); // red rim, yellow core
                float charge = smoothstep(3.0, 4.5, max(max(emissive.r, emissive.g), emissive.b));
                // a full charge lights the spikes (roots at half) and widens the strip's glow into the scorched rim
                float chargeM = mix(max(chan, 0.35 * erim), mix(0.5, 1.0, heat), spike);
                // (cleaver read pass) footprint: barb glow by coverage (the strip's channel already is), the
                // charge glow by its square root so the charge tell still reads at the play camera
                float ecov = clamp(${EMBER_COV_W.toFixed(4)} / max(epx, 1e-5), ${EMBER_COV_MIN.toFixed(2)}, 1.0);
                float efar = smoothstep(${EMBER_FAR_PX[0].toFixed(4)}, ${EMBER_FAR_PX[1].toFixed(4)}, epx);
                glowM *= mix(1.0, ecov, spike);
                chargeM *= mix(1.0, sqrt(ecov), spike);
                totalEmissiveRadiance *= mix(glowM * tint, chargeM * mix(tint, vec3(1.0), 0.5), charge);
                float erl = dot(totalEmissiveRadiance, vec3(0.3, 0.59, 0.11));
                totalEmissiveRadiance = mix(erl * vec3(1.54, 0.85, 0.38), totalEmissiveRadiance, mix(${EMBER_SAT[0].toFixed(2)}, ${EMBER_SAT[1].toFixed(2)}, efar));
                // (bone7) at rest the lower EMBER_CAP_IDLE; heat 1 (charge / swing) is the old EMBER_CAP
                float ecap = mix(mix(mix(${EMBER_CAP_IDLE[0].toFixed(2)}, ${EMBER_CAP[0].toFixed(2)}, emberHeat), mix(${EMBER_CAP_IDLE[1].toFixed(2)}, ${EMBER_CAP[1].toFixed(2)}, emberHeat), efar), ${EMBER_CAP_CHARGE.toFixed(2)}, charge);
                totalEmissiveRadiance *= min(1.0, ecap / max(max(totalEmissiveRadiance.r, max(totalEmissiveRadiance.g, totalEmissiveRadiance.b)), 1e-4));
                if (uB138f.x > 0.5) {
                  // (big pass 138, BLADE138) at rest the core shows (x emberRest, the scorched blade's emberRestHot) in the
                  // ember's own hue; above knee the peak channel is compressed toward cap on an ember hue (as MANE132
                  // on the boar's quills): the charge burns orange with an orange bloom, never white
                  // (a ribbon glowing evenly read as a painted red stripe) at rest the ember shows in patches of the
                  // crust (~1-3 cm, their mean once under ~2 px), each brighter and yellower toward its middle
                  float e138h = max(emberHeat, charge);
                  float e138n = en(vec2(vEp.y * 38.0, vEp.x * 22.0 + vEp.z * 30.0) + 931.0) * 0.65 + en(vec2(vEp.y * 95.0, vEp.x * 60.0 + vEp.z * 40.0) + 937.0) * 0.35;
                  float e138t = ${BLADE138.ember.patch[0].toFixed(2)} - ${BLADE138.ember.patchHot.toFixed(2)} * uB138Kind;
                  float e138hot = mix(smoothstep(e138t, e138t + ${(BLADE138.ember.patch[1] - BLADE138.ember.patch[0]).toFixed(2)}, e138n), ${BLADE138.ember.patchMean.toFixed(2)} + 0.15 * uB138Kind, smoothstep(0.012, 0.03, epx));
                  vec3 e138 = totalEmissiveRadiance * mix(mix(uB138f.w, uB138e.w, uB138Kind) * (${BLADE138.ember.crust.toFixed(2)} + e138hot), 1.0, e138h);
                  float e138pk = max(e138.r, max(e138.g, e138.b));
                  e138 = mix(e138, e138pk * mix(${v3(BLADE138.ember.col)}, ${v3(BLADE138.ember.hot)}, smoothstep(0.25, 0.8, e138pk)), 0.7 * (1.0 - e138h));
                  if (e138pk > uB138f.y) {
                    float e138s = max(uB138f.z - uB138f.y, 1e-3);
                    float e138o = uB138f.y + e138s * (1.0 - exp(-(e138pk - uB138f.y) / e138s));
                    float e138w = smoothstep(uB138f.y, uB138f.y + 2.0 * e138s, e138pk);
                    vec3 e138hue = mix(e138 / e138pk, mix(${v3(BLADE138.ember.col)}, ${v3(BLADE138.ember.hot)}, smoothstep(0.5, 1.0, (e138o - uB138f.y) / e138s)), e138w);
                    e138 = e138o * e138hue;
                  }
                  totalEmissiveRadiance = e138;
                }
              }`);
          };
          e.customProgramCacheKey = () => 'fangEmber138';
          e.needsUpdate = true;
        }
      }
      if (hot) m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (mm.userData.k138 && (!m220 || m220.char || edges.includes(mm))) mm.userData.k138.value = 1; });
      if (hot && !m220) m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (!edges.includes(mm) && mm.color) mm.color.multiply(new THREE.Color(0.3, 0.2, 0.17)); });
      const m203 = MODEL203[mName] || m220;
      const len0 = m203 ? m203.tip : fangLike ? 1.45 : 0.97, base0 = m203 ? edgeStart203(m, edges, m203) : fangLike ? 0.48 : 0.27;
      this.weapons[id] = { mesh: m, edges, length: len0 * sc, base: base0 * sc, baseGlow, idleLight: 0 };
      const g221 = GRIP221[mName];
      if (g221 && Number.isFinite(g221.dy)) m.position.y = g221.dy;
      const a221 = edgeAngle221(edgePrims221(m, edges), base0);
      const roll221 = edgeRoll221(a221, EDGE221.on, !!(g221 && g221.flip));
      m.rotation.y = roll221;
      m.userData.edge221 = EDGE221.on && Number.isFinite(a221) ? a221 : null;
      this.weapons[id].roll221 = roll221; this.weapons[id].edge221 = a221;
      this.weapons[id].hull121 = bladeHull121(m, this.socket, this.weapons[id].length, roll221);
      const u94 = this.weapons[id].u94 = [];
      m.traverse((o) => { if (o.isMesh) for (const mm of [o.material].flat()) if (mm.userData.u94 && !u94.includes(mm.userData.u94)) u94.push(mm.userData.u94); });
      this.blade94Tier(id, 0);
    }
    this.glow = new THREE.PointLight(0xff9a40, 0, 4, 2);
    this.socket.add(this.glow);
    this.glow.position.set(0, 0.7, 0);
    this.pos = this.root.position;
    this.vel = new THREE.Vector3();
    this.knock = new THREE.Vector3();
    this.facing = 0;
    this.maxHp = 100; this.hp = 100;
    this.maxSt = 100; this.st = 100; this.stDelay = 0;
    this.state = 'move'; this.t = 0;
    this.charge = 0; this.chargedFull = false;
    this.revealGlow = 0;
    this.emberHeat = 0;
    this.runPhase = 0; this.speed = 0;
    this.pose = { ...CARRY };
    this.out = { ...CARRY, legY: 0, legLS: 1, legRS: 1 };
    this.plant = 0; this.footF = 0; this.footB = 0; this.footF0 = 0; this.footBh = null; this.settle0 = null;
    this.legMode = 'move'; this.frameTravel = 0;
    this.p.LegL.rotation.order = 'YXZ'; this.p.LegR.rotation.order = 'YXZ';
    this.invuln = 0;
    this.e221 = { has: false, serial: -1, prev: new THREE.Vector3(), i: -1,
      recs: Array.from({ length: 8 }, () => ({ serial: -1, id: '', kind: '', charge: 0, hit: null, hitSpeed: 0, sum: 0, w: 0, min: 1 })) };
    this.equip('hunter');
  }
  coatDbg(s = '') { return setCoatDbg(s); }
  groundGrime() {
    const G = GRIME, c = LAYOUT.clearing, rain = WX_UNIFORMS.uWxWet.value;
    if (Math.hypot(this.pos.x - (c.x + G.wallow[0]), this.pos.z - (c.z + G.wallow[1])) < G.wallow[2]) return { mud: 1, wet: 1, where: 'wallow' };
    if (rain > G.rainMud) return { mud: Math.min(1, rain / 0.6), wet: G.rainWet * Math.min(1, rain), where: 'rain' };
    return { mud: 0, wet: 0, where: 'dust' };
  }
  addGrime(kind = 'auto', amount = GRIME.land, opt = {}) {
    const M = this.marks, G = GRIME;
    if (kind === 'clean') { this.cleanMarks(!!opt.instant); return this.marksState(); }
    const g = kind === 'mud' ? { mud: 1, wet: 1 } : kind === 'dust' ? { mud: 0, wet: 0 } : this.groundGrime();
    const region = opt.region || 'all';
    if (region === 'land') M.side = opt.side ?? (DODGE55.on && this.d55side ? this.d55side : Math.random() < 0.5 ? -1 : 1);
    const side = opt.side ?? M.side;
    const w = [0, 0, 0, 0], si = side < 0 ? 1 : 2;
    if (region === 'land') { w[0] = 1; w[si] = G.landSide; }
    else if (region === 'slide') { w[0] = 1; w[si] = 0.4; }
    else if (region === 'knee') w[3] = 1;
    else { w[0] = 1; w[1] = 0.7; w[2] = 0.7; w[3] = 1; }
    for (let i = 0; i < 4; i++) {
      const add = amount * w[i];
      if (add <= 0) continue;
      const A0 = M.gA[i], A1 = Math.min(G.cap, A0 + add);
      const d = A1 - A0 + add * 0.25;
      const s = d / (A0 + d);
      M.gM[i] = M.gM[i] * (1 - s) + g.mud * s;
      M.gW[i] = Math.max(M.gW[i] * (1 - s) + g.wet * s, g.wet * Math.min(1, d / 0.12));
      M.gA[i] = A1;
    }
    M.clean = null;
    return this.marksState();
  }
  addBlood(kind = 'hit', amount = 1, opt = {}) {
    const M = this.marks, B = GRIME.blood, id = opt.weapon || this.weaponId, c = Math.max(0, Math.min(1, opt.charge ?? 0));
    const k = amount * (B.feel[id] ?? 1);
    const add = [0, 0, 0, 0];
    if (kind === 'gather') { add[2] = B.gatherHand * k; add[3] = B.gatherBlade * k; }
    else {
      add[3] = B.blade * k * (1 + B.bladeCharge * c);
      add[0] = B.sleeve * k * (0.5 + c);
      add[1] = B.chest * k * (0.5 + c);
      const dark = Math.min(1, (B.dark[id] ?? 0) + B.darkCharge * c);
      M.bD = M.bA[3] + add[3] > 0 ? (M.bD * M.bA[3] + dark * add[3]) / (M.bA[3] + add[3]) : dark;
    }
    for (let i = 0; i < 4; i++) {
      if (add[i] <= 0) continue;
      const A0 = M.bA[i];
      M.bF[i] = Math.max((M.bF[i] * A0 + add[i]) / (A0 + add[i]), Math.min(1, add[i] / 0.05));
      M.bA[i] = Math.min(B.cap, A0 + add[i]);
    }
    M.clean = null;
    return this.marksState();
  }
  cleanMarks(instant = false) {
    const M = this.marks;
    if (instant) {
      for (const a of [M.gA, M.gW, M.gM, M.bA, M.bF]) a.fill(0);
      M.bD = 0; M.clean = null;
    } else M.clean = { t: 0, gA: M.gA.slice(), bA: M.bA.slice() };
  }
  marksState() {
    const M = this.marks, r = (a) => a.map((v) => +v.toFixed(2));
    return { grime: { back: r(M.gA)[0], left: r(M.gA)[1], right: r(M.gA)[2], knees: r(M.gA)[3], wet: r(M.gW), mud: r(M.gM) },
      blood: { sleeve: r(M.bA)[0], chest: r(M.bA)[1], hand: r(M.bA)[2], blade: r(M.bA)[3], fresh: r(M.bF), dark: +M.bD.toFixed(2) },
      ground: this.groundGrime().where, washing: !!M.clean, inCamp: M.inCamp };
  }
  updateMarks(dt) {
    const M = this.marks, G = GRIME, rain = WX_UNIFORMS.uWxWet.value;
    const inCamp = atHome299(this.pos.x, this.pos.z, LAYOUT.gateZ - 3);
    if (inCamp && !M.inCamp && (M.gA.some((v) => v > 0) || M.bA.some((v) => v > 0))) this.cleanMarks(false);
    M.inCamp = inCamp;
    if (M.clean) {
      M.clean.t += dt;
      const u = Math.min(1, M.clean.t / G.cleanS), k = 1 - u * u * (3 - 2 * u);
      for (let i = 0; i < 4; i++) { M.gA[i] = M.clean.gA[i] * k; M.bA[i] = M.clean.bA[i] * k; }
      if (u >= 1) this.cleanMarks(true);
    }
    for (let i = 0; i < 4; i++) {
      M.gW[i] = Math.max(0, M.gW[i] - dt / G.dryS);
      if (rain > 0.001 && M.gA[i] > 0) {
        M.gW[i] = Math.max(M.gW[i], G.rainWet * rain);
        M.gM[i] = Math.min(1, M.gM[i] + dt * rain / G.rainToMud);
      }
      M.bF[i] = Math.max(0, M.bF[i] - dt / G.blood.dryS);
    }
    MARKS_U.uGrA.value.fromArray(M.gA); MARKS_U.uGrW.value.fromArray(M.gW); MARKS_U.uGrM.value.fromArray(M.gM);
    MARKS_U.uBlA.value.fromArray(M.bA); MARKS_U.uBlF.value.fromArray(M.bF); MARKS_U.uBlD.value = M.bD;
    this.gore72Step(dt, inCamp, rain);
  }
  g72Coat(id = this.weaponId) {
    return this.g72.per[id] ??= { a: new Float32Array(GORE72.bins), f: new Float32Array(GORE72.bins) };
  }
  gore72Hit(charge = 0, u = 0.6, id = this.weaponId) {
    const P = GORE72, C = this.g72Coat(id), n = P.bins, c = Math.max(0, Math.min(1, charge));
    const k = P.hit * (GRIME.blood.feel[id] ?? 1) * (1 + P.hitCharge * c);
    for (let i = 0; i < n; i++) {
      const z = (i / (n - 1) - u) / P.hitW;
      const add = k * ((1 - P.spread) * Math.exp(-0.5 * z * z) + P.spread);
      const a0 = C.a[i];
      C.f[i] = a0 + add > 0 ? (C.f[i] * a0 + add) / (a0 + add) : 1;
      C.a[i] = Math.min(P.cap, a0 + add);
    }
    if (c >= P.glove.min) {
      const G = this.g72.glove;
      G.a = Math.min(P.glove.cap, G.a + P.glove.add * (0.5 + 0.5 * (c - P.glove.min) / (1 - P.glove.min)));
      G.f = 1;
    }
    this.g72.hits++;
  }
  gore72Flick() {
    const P = GORE72, C = this.g72Coat(), n = P.bins;
    if (!P.on) return 0;
    let ex = 0, fr = 0;
    for (let i = n >> 1; i < n; i++) {
      const e = Math.max(0, C.a[i] - P.film * 0.5) * P.flickTake;
      ex += e; fr = Math.max(fr, C.f[i]);
      C.a[i] -= e;
    }
    const cnt = Math.round(P.flick * Math.min(1.5, ex * 2) * fr * fr);
    this.g72.flicks += cnt;
    return cnt;
  }
  gore72Clean(k = 1) {
    const keep = 1 - Math.max(0, Math.min(1, k));
    const per = this.g72.per;
    for (const id in per) { const C = per[id]; for (let i = 0; i < C.a.length; i++) { C.a[i] *= keep; if (C.a[i] < 0.004) C.a[i] = 0; } }
    this.g72.glove.a *= keep; if (this.g72.glove.a < 0.004) this.g72.glove.a = 0;
    if (keep === 0) { this.g72.pool = 0; this.g72.dripAcc = 0; }
  }
  gore72Step(dt, inCamp, rain) {
    const P = GORE72, S = this.g72, n = P.bins;
    for (const id in S.per) { const C = S.per[id]; for (let i = 0; i < n; i++) C.f[i] = Math.max(0, C.f[i] - dt / P.dryS); }
    S.glove.f = Math.max(0, S.glove.f - dt / P.glove.dryS);
    let wash = 0; S.washing = '';
    const brook = typeof window !== 'undefined' && window.__brook65 ? !!window.__brook65.wading : false;
    if (brook) { wash += 1 / P.washBrook; S.washing = 'brook'; }
    if (inCamp) { wash += 1 / P.washCamp; S.washing = 'camp'; }
    if (rain > 0.01) { wash += rain / P.washRain; S.washing ||= 'rain'; }
    if (wash > 0 && dt > 0) this.gore72Clean(1 - Math.exp(-wash * dt));
    if (!this.weapon) return;
    const C = this.g72Coat();
    this.bladePoints(S.b, S.t);
    S.t.sub(S.b);
    const along = S.t.lengthSq() > 1e-8 ? -S.t.normalize().y : 0;
    const cut = this.state === 'swing' && this.sw && this.swT >= this.sw.strikeStart && this.swT < this.sw.followEnd;
    const v = P.run * along + (cut ? P.swingRun : 0);
    const A = S.tmp, F = S.tmpF;
    A.set(C.a); F.set(C.f);
    if (Math.abs(v) > 1e-3 && dt > 0) {
      const share = Math.min(0.5, Math.abs(v) * dt), dir = v > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const fr = C.f[i], m = Math.max(0, C.a[i] - P.film) * fr * fr * share;
        if (m <= 0) continue;
        A[i] -= m;
        const j = i + dir;
        if (j >= n) S.pool += m;
        else if (j >= 0) { F[j] = (F[j] * A[j] + fr * m) / Math.max(1e-6, A[j] + m); A[j] += m; }
      }
      C.a.set(A); C.f.set(F);
    }
    S.pool = Math.max(0, S.pool - dt * 0.5);
    const ft = C.f[n - 1];
    if (P.on && along > 0.2 && ft > P.dripMinFresh) {
      const ex = Math.max(0, C.a[n - 1] - P.film * 0.6);
      const rate = Math.min(P.dripMax, (P.dripRate * Math.min(1, ex * 2.5) + P.dripPool * S.pool) * ft * ft * Math.min(1, along * 1.5));
      S.dripAcc += rate * dt;
      if (S.dripAcc >= 1) {
        S.dripAcc -= 1 + Math.random() * 0.6;
        C.a[n - 1] = Math.max(0, C.a[n - 1] - P.dripTake);
        S.pool = Math.max(0, S.pool - 0.04);
        this.bladePoints(S.b, S.t);
        S.events.push({ type: 'drip', pos: S.t.clone(), size: 0.04 + 0.05 * ft });
        S.drips++;
        if (S.events.length > 8) S.events.shift();
      }
    } else S.dripAcc = Math.min(S.dripAcc, 0.5);
    G72_U.uG72On.value = P.on ? 1 : 0;
    G72_U.uG72A.value.set(C.a); G72_U.uG72F.value.set(C.f);
    MARKS_U.uG72H.value.set(P.on ? S.glove.a : 0, S.glove.f);
    if (P.on) MARKS_U.uBlA.value.w = 0;
  }
  gore72State() {
    const S = this.g72, C = this.g72Coat(), r = (x) => +x.toFixed(3);
    let a = 0, f = 0;
    for (let i = 0; i < C.a.length; i++) { a += C.a[i]; f += C.a[i] * C.f[i]; }
    return { on: GORE72.on, weapon: this.weaponId, coat: r(a / C.a.length), fresh: a > 0 ? r(f / a) : 0, mask: Array.from(C.a, r), freshMask: Array.from(C.f, r),
      drips: S.drips, flicks: S.flicks, hits: S.hits, pool: r(S.pool), glove: { a: r(S.glove.a), fresh: r(S.glove.f) }, washing: S.washing };
  }
  equip(id) {
    if (id !== this.weaponId && this.g72) this.g72.pool = 0;
    this.weaponId = id;
    for (const [k, w] of Object.entries(this.weapons)) {
      w.mesh.visible = k === id;
      if (Number.isFinite(w.roll221)) w.mesh.rotation.y = w.roll221 + this.carry222(w);
    }
    if (this.e221) this.e221.has = false;
    this.weapon = this.weapons[id];
    this.feel = WEAPON_FEEL[id] || WEAPON_FEEL.hunter;
    const lk = BRANCH203_LOOK[id];
    if (this.glow) this.glow.color.setHex(lk && Number.isFinite(lk.light) ? lk.light : HAND_LIGHT);
  }
  aim345(ctx) {
    const k = SET345.on ? EASE345.aim : 1, S = k > 1 ? 1 : 0;
    this.d345 = 0;
    if (!ctx.aimAt || (!k && !ctx.lock345)) return NaN;
    const x = ctx.aimAt.x - this.pos.x, z = ctx.aimAt.z - this.pos.z, d = Math.hypot(x, z), to = Math.atan2(x, z), a = to - this.facing;
    if (!ctx.lock345 && !(d < WEAPONS[this.weaponId].reach + AIM345.far[S] && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < AIM345.arc[S])) return NaN;
    if (S) this.d345 = d;
    return to;
  }
  beginSwing(ctx, step, ev, at = 0) {
    const F = this.feel = WEAPON_FEEL[this.weaponId] || WEAPON_FEEL.hunter;
    const st = step > 0 ? F.chain.steps[step - 1] : null;
    const c = st ? 0 : this.charge;
    this.state = 'swing'; this.t = 0; this.hitDone = false; this.slammed = false; this.swingCharge = c;
    this.attackReady = false;
    this.chainN = step; this.chainQueued = false; this.chainStep = st;
    this.swingSerial = (this.swingSerial || 0) + 1;
    this.cut258 = 0;
    const facing0 = this.facing;
    const to345 = this.aim345(ctx); this.turn345 = NaN;
    if (Number.isFinite(to345)) {
      const a = Math.atan2(Math.sin(to345 - facing0), Math.cos(to345 - facing0));
      if (Math.abs(a) <= AIM345.snap) this.facing = to345; else { this.facing += Math.sign(a) * AIM345.snap; this.turn345 = to345; }
    }
    this.s50snap = Math.atan2(Math.sin(this.facing - facing0), Math.cos(this.facing - facing0));
    this.sw = swingTimes(F, st);
    this.trailLook = { ...F.trail, swing: this.swingSerial, peak: this.sw.strikeScale };
    this.lungeDist = st ? st.lunge : F.lunge[0] + (F.lunge[1] - F.lunge[0]) * c;
    if (this.d345 > 0) this.lungeDist = stepIn345(this.lungeDist, this.d345, WEAPONS[this.weaponId].reach);
    this.recoverDist = null; this.stomped = false;
    this.swDelay = st?.rewind || 0; this.swT = -this.swDelay;
    this.footF0 = null; this.footBh = null; this.backStepped = 0;
    this.swingFrom = { ...this.pose };
    this.strikeFrom = this.swDelay > 0 ? RAISE : this.swingFrom;
    if (st?.kind === 'sweep') {
      this.impactPose = { ...SWEEP_IMPACT }; this.followPose = { ...SWEEP_FOLLOW };
    } else {
      const drop = st ? st.drop || 0 : F.impactDrop * c, lean = st ? st.lean || 0 : F.impactLean * c;
      this.impactPose = { ...IMPACT, hipsY: IMPACT.hipsY - drop, torsoX: IMPACT.torsoX + lean };
      this.followPose = { ...FOLLOW, hipsY: FOLLOW.hipsY - drop };
      if (SLASH102.on && !st) { const k = 0.6 + 0.4 * c; for (const key in SLASH102.follow) this.followPose[key] += SLASH102.follow[key] * k; }
    }
    const f114 = this.follow114 || (this.follow114 = {});
    for (const key of KEYS) f114[key] = this.followPose[key];
    if (!st) { const k = SWING114.followK[0] + SWING114.followK[1] * c; for (const key in SWING114.follow) f114[key] += SWING114.follow[key] * k; }
    this.released = false;
    if (at > 0) { this.released = true; this.t = at; this.lungeDist = 0; }
    else if (this.swDelay <= 0) this.releaseCue(ctx, ev);
  }
  plungeUp295(ctx) { this.feel = WEAPON_FEEL[this.weaponId] || WEAPON_FEEL.hunter; this.sw = swingTimes(this.feel, null); ctx.sfx.weaponVoice?.(this.feel.sound); }
  plungeCut295(ctx, ev) {
    this.swingSerial = (this.swingSerial || 0) + 1; this.chainStep = null; this.swingCharge = 1;
    this.trailLook = { ...this.feel.trail, swing: this.swingSerial, peak: this.sw.strikeScale };
    this.releaseCue(ctx, ev);
  }
  plungePose295(P, t, cut) {
    const a = smooth(clamp01(t / 0.18)), b = cut * cut;
    for (const key in PLUNGE295.up) { const u = PLUNGE295.up[key], v = P[key] + (u - P[key]) * a; P[key] = v + ((PLUNGE295.cut[key] ?? u) - v) * b; }
  }
  plungeHit295(ctx, ev, mul, h) {
    const L = this.trailLook, n = this.swingSerial;
    this.charge = 1;
    this.beginSwing(ctx, 0, ev, this.sw ? this.sw.hitAt : 0.01);
    this.swingSerial = n; this.trailLook = L;
    this.plunge295 = { mul, h };
    this.stomped = false;
  }
  releaseCue(ctx, ev) {
    this.released = true;
    const st = this.chainStep, c = st ? st.whoosh : this.swingCharge;
    ctx.sfx.weaponVoice?.(this.feel.sound);
    ctx.sfx.whoosh(c);
    ev.push({ type: 'release', charge: c });
  }
  setForgeLevel(id, lv) {
    const w = this.weapons[id];
    if (!w) return;
    const l = Math.max(0, Math.min(3, Math.floor(Number(lv)) || 0));
    for (const e of w.edges) e.userData.base = w.baseGlow + l * 0.45;
    w.idleLight = [0, 0, 0.35, 0.8][l];
    this.blade94Tier(id, l);
  }
  blade94Tier(id, lv = 0, t) {
    const w = this.weapons[id];
    if (!w?.u94) return null;
    const tt = BLADE94.tier[id];
    const v = t ?? (Array.isArray(tt) ? tt[Math.max(0, Math.min(tt.length - 1, lv | 0))] : (tt ?? 0));
    for (const u of w.u94) u.value = v;
    return v;
  }
  bladePoints(base, tip) {
    this.root.updateMatrixWorld(true);
    base.set(0, this.weapon.base, 0); this.socket.localToWorld(base);
    tip.set(0, this.weapon.length, 0); this.socket.localToWorld(tip);
  }
  carryHandRX(P, reclined = false) {
    const L = this.weapon.length, c = Math.max(0.5, Math.abs(Math.cos(P.handRY)));
    const body = reclined ? P.hipsRX + P.torsoX : 0;
    const pitch = P.armRX + P.torsoX + (reclined ? P.hipsRX : 0);
    const grip = reclined
      ? this.hipsRestY + P.hipsY + (this.shoulderY - this.hipsRestY) * Math.cos(body) - this.armDrop * Math.cos(pitch)
      : this.shoulderY + P.hipsY - this.armDrop * Math.cos(pitch);
    const sf = Math.sin(this.facing), cf = Math.cos(this.facing), back = 0.9 * L;
    const dB = Math.max(-0.3, Math.min(0.5, heightAt(this.pos.x + 0.3 * cf - back * sf, this.pos.z - 0.3 * sf - back * cf) - this.pos.y));
    const drop = Math.asin(Math.max(0.12, Math.min(0.85, (grip - CARRY_CLEAR - dB) / (L * c))));
    return -drop - pitch;
  }
  carryArm(P) {
    P.armRX = CARRY.armRX; P.armRZ = CARRY.armRZ; P.handRY = CARRY.handRY;
    P.handRX = this.carryHandRX(P);
    return P;
  }
  chainPose(A, B, t, stage, strike, coil = CHAIN.coil, tcoil = 0, hipsLead = 0) {
    const out = {};
    for (const g in GROUP) {
      const [t0, t1] = stage[g];
      const u = clamp01((t - t0) / (t1 - t0));
      let e;
      if (!strike) e = easeOut(u);
      else if (g === 'hips') e = smooth(u) + (easeOut(u) - smooth(u)) * hipsLead;
      else if (g === 'torso') e = u * u * (2 - u);
      else e = u * u;
      if (strike && (g === 'arm' || g === 'hand') && t < t0) e = -coil * Math.sin(Math.PI * t / t0);
      if (strike && g === 'torso' && tcoil > 0 && t < t0) e = -tcoil * Math.sin(Math.PI * t / t0);
      for (const k of GROUP[g]) out[k] = A[k] + (B[k] - A[k]) * e;
    }
    return out;
  }
  bladeFloorHandRX(P, clear = SLASH_BODY.floorClear) {
    const L = this.weapon.length;
    const shoulder = this.hipsRestY + P.hipsY - STANCE.sinkMax + (this.shoulderY - this.hipsRestY) * Math.cos(P.torsoX);
    const grip = shoulder - this.armDrop * Math.cos(P.torsoX + P.armRX) * Math.cos(P.armRZ);
    const sf = Math.sin(this.facing), cf = Math.cos(this.facing), a = 0.6 * L + 0.4;
    const dG = Math.max(-0.3, Math.min(0.5, heightAt(this.pos.x + a * sf, this.pos.z + a * cf) - this.pos.y));
    const Tmax = Math.asin(Math.max(-1, Math.min(1, (grip - clear - dG) / L)));
    return Tmax - P.torsoX - P.armRX;
  }
  forward(out = new THREE.Vector3()) { return out.set(Math.sin(this.facing), 0, Math.cos(this.facing)); }
  get busy() { return this.state !== 'move'; }
  startForge58(face, T, t = 0) {
    this.state = 'forge'; this.t = 0; this.charge = 0; this.chargedFull = false;
    this.f58 = { face, T, t, t0: null, from: { ...this.pose } };
  }
  endForge58() {
    if (this.state === 'forge') { this.state = 'move'; this.t = 0; }
    this.f58 = null;
  }
  startFish223(face, phase = 'cast') {
    if (this.state === 'dead') return null;
    this.state = 'fish223'; this.t = 0; this.charge = 0; this.chargedFull = false;
    this.f223 = { face: Number.isFinite(face) ? face : this.facing, phase, pt: 0, jerk: 0, reel: 0, strain: 0, exit: '', dur: 0 };
    return this.f223;
  }
  startEat223(dur) {
    if (this.state !== 'move') return null;
    this.state = 'eat223'; this.t = 0; this.charge = 0; this.chargedFull = false;
    this.f223 = { face: NaN, phase: 'eat', pt: 0, jerk: 0, reel: 0, strain: 0, exit: '', dur: Number.isFinite(dur) && dur > 0 ? dur : 1.2 };
    return this.f223;
  }
  endFish223() {
    if (this.state === 'fish223' || this.state === 'eat223') { this.state = 'move'; this.t = 0; }
  }
  ridePose238(R) {
    const P = this.rp238 || (this.rp238 = { ...CARRY }), A = RIDE238;
    for (const k of KEYS) P[k] = CARRY[k];
    const g = R && Number.isFinite(R.lean) ? Math.max(0, Math.min(1, R.lean)) : 0;
    const pitch = R && Number.isFinite(R.pitch) ? R.pitch : 0, roll = R && Number.isFinite(R.roll) ? R.roll : 0;
    const bob = Math.sin(this.t * (4 + g * 9)) * A.bob * g;
    P.hipsRX = pitch * 0.8; P.hipsY = 0; P.hipsZ = 0;
    P.torsoX = A.torso + A.lean * g + bob; P.torsoZ = -roll * 0.6;
    P.headX = A.head - A.lean * g * 0.6 - bob * 0.5;
    P.armLX = A.armL[0] + bob * 0.5; P.armLZ = A.armL[1];
    P.armRX = A.armR[0] + bob * 0.3; P.armRZ = A.armR[1];
    P.handRX = A.handR[0]; P.handRY = A.handR[1];
    if (this.onBack239) { const Bk = MOVE239.back; P.armRX = Bk.armR[0] + bob * 0.5; P.armRZ = Bk.armR[1]; P.handRX = 0; P.handRY = 0; }
    const fl = this.f239 && this.f239.flinch > 0 ? Math.min(1, this.f239.flinch / MOVE239.fair.flinch) : 0;
    if (fl > 0 && Number.isFinite(fl)) { P.torsoX -= 0.32 * fl; P.headX += 0.2 * fl; P.torsoZ += 0.12 * fl; }
    P.legLX = A.fwd; P.legRX = A.fwd; P.legLZ = -A.splay; P.legRZ = A.splay; P.heel = 0; P.hipTwist = 0;
    for (const k in A.pose) if (Number.isFinite(A.pose[k]) && k in P) P[k] += A.pose[k];
    if (this.boat248) boatPose248(P, this.boat248);
    return P;
  }
  rideLegs238() {
    const O = this.out, A = RIDE238;
    O.hipsX = 0; O.legY = 0; O.legLY97 = 0; O.legRY97 = 0;
    O.legLX = this.pose.legLX; O.legRX = this.pose.legRX; O.legLZ = this.pose.legLZ; O.legRZ = this.pose.legRZ;
    O.legLS = A.legS; O.legRS = A.legS;
    O.hipsY = this.pose.hipsY; O.hipsZ = this.pose.hipsZ;
  }
  back239(on) {
    const want = !!on && !this.stow249;
    if (!!this.onBack239 === want || !this.socket) return;
    this.onBack239 = want;
    const s = this.socket, Bk = MOVE239.back;
    if (want) { this.p.Torso.add(s); s.position.set(Bk.pos[0], Bk.pos[1], Bk.pos[2]); s.rotation.set(Bk.rot[0], Bk.rot[1], Bk.rot[2]); MOVE239.n.backs++; }
    else { this.p.HandR.add(s); s.position.set(0, -0.06, 0.01); s.rotation.set(Math.PI / 2, 0, 0); }
  }
  seat238() {
    const R = this.ride238;
    if (R && Number.isFinite(R.x + R.y + R.z)) this.pos.set(R.x, R.y, R.z);
    this.drop238 = 0;
  }
  pose223(s, F) {
    const t = this.t;
    if (s === 'eat223') {
      const P = { ...CARRY };
      const up = smooth(clamp01(t / 0.3)) * (1 - smooth(clamp01((t - (F ? F.dur : 1.2) + 0.3) / 0.3)));
      const bite = Math.max(0, Math.sin(Math.PI * clamp01((t - 0.45) / 0.3))) + Math.max(0, Math.sin(Math.PI * clamp01((t - 0.78) / 0.3)));
      P.armLX = 0.1 + (-2.35 - 0.1) * up; P.armLZ = -0.1 + (0.5 + 0.1) * up;
      P.headX = 0.12 * up + 0.12 * bite; P.torsoX = 0.05 + 0.08 * up;
      P.handRX = this.carryHandRX(P);
      return P;
    }
    const P = { ...GATHER_KNEEL, torsoX: 0.3, torsoY: 0.06, headX: 0.16, armRX: -0.3, armRZ: 0.2, armLX: -0.9, armLZ: 0.05 };
    const ph = F ? F.phase : 'wait', pt = F ? F.pt : t;
    if (ph === 'cast') {
      const a = smooth(clamp01(pt / 0.28)), b = smooth(clamp01((pt - 0.3) / 0.18));
      P.armLX = -0.9 + (-2.0 + 0.9) * a * (1 - b); P.torsoX -= 0.12 * a * (1 - b); P.torsoY -= 0.12 * a * (1 - b);
    } else if (ph === 'wait' || ph === 'bite') {
      P.armLX += 0.03 * Math.sin(t * 1.3); P.headX += ph === 'bite' ? 0.1 : 0.02 * Math.sin(t * 0.7);
    } else if (ph === 'reel') {
      const k = F ? clamp01(F.strain) : 0, r = F ? F.reel : 0;
      P.armLX = -1.15 - 0.2 * k + 0.08 * Math.sin(r * Math.PI * 2); P.armLZ = 0.1;
      P.torsoX = 0.18 - 0.16 * k; P.headX = 0.08; P.torsoY = 0.1;
    } else if (ph === 'land') {
      const u = smooth(clamp01(pt / 0.35));
      P.armLX = -1.2 + (-1.5 + 1.2) * u; P.torsoX = 0.12; P.headX = 0.02;
    } else if (ph === 'cook') {
      P.torsoX = 0.45; P.headX = 0.2; P.armLX = -0.7 + 0.06 * Math.sin(t * 2.2); P.armLZ = 0.15;
      if (F.roast286) roastPose286(P, t, F.roast286.spin);
    } else if (ph === 'set264') {
      const tug = Math.max(0, Math.sin(Math.PI * clamp01((pt - 0.25) / 0.25))) + Math.max(0, Math.sin(Math.PI * clamp01((pt - 0.55) / 0.25)));
      P.torsoX = 0.72; P.torsoY = 0.04; P.headX = 0.34; P.armLX = -1.05 + 0.18 * tug; P.armLZ = 0.12; P.armRX = -0.55;
    } else if (ph === 'read264') {
      const u = smooth(clamp01(pt / 0.35));
      P.torsoX = 0.4 + 0.3 * u; P.headX = 0.2 + 0.32 * u; P.armLX = -0.4 - 0.75 * u; P.armLZ = 0.1;
    } else if (ph === 'drink302') {
      const u = smooth(clamp01(pt / 0.35)), m = SPRING302.drink.sips.reduce((k, s) => Math.max(k, 1 - clamp01((Math.abs(pt - s - 0.06) - 0.1) / 0.2)), 0), b = smooth(m);
      P.torsoX = 0.4 + 0.4 * u - 0.28 * b; P.torsoY = 0.04; P.headX = 0.2 + 0.2 * u - 0.12 * b;
      P.armLX = -0.5 - 0.6 * u - 1.1 * b; P.armLZ = 0.1 + 0.4 * b; P.armRX = -0.5;
    } else if (ph === 'hide264') {
      P.torsoX = 0.32; P.torsoY = 0.02; P.headX = -0.16 + 0.02 * Math.sin(t * 0.8); P.armLX = -0.55; P.armLZ = 0.08; P.armRX = -0.35;
    }
    if (F && F.jerk > 0) { P.armLX -= 0.6 * F.jerk; P.torsoX -= 0.12 * F.jerk; }
    P.handRX = this.braceHandRX(P, 0.04);
    if (!Number.isFinite(P.handRX)) P.handRX = 0;
    return P;
  }
  forgePose58() {
    const F5 = this.f58, P = FORGE58_POSE;
    if (!F5) return { pose: IDLE, rate: 12 };
    const T = F5.T, t = F5.t;
    if (F5.t0 === null) F5.t0 = t;
    const set = P.set;
    const scaled = (k, key) => { const o = {}; for (const q of KEYS) o[q] = set[q] + (P[key][q] - set[q]) * k; return o; };
    if (t >= T.reveal) {
      const u = smooth(clamp01((t - T.reveal) / 0.35));
      return { pose: lerpPose(P.quench, P.show, u), rate: 14 };
    }
    if (t >= T.quench - 0.12) return { pose: P.quench, rate: 10 };
    const hits = T.hits, n = hits.length;
    for (let i = 0; i < n; i++) {
      const h = hits[i], k = i === n - 1 ? P.lastK : 1, raise = T.raise * (i === n - 1 ? 1.2 : 1);
      const a = h - raise, b = h - T.strike;
      if (t < a) break;
      const up = scaled(k, 'up'), hit = scaled(k, 'hit');
      if (t < b) return { pose: lerpPose(set, up, smooth(clamp01((t - a) / (b - a)))), rate: 22 };
      if (t < h) { const u = clamp01((t - b) / (h - b)); return { pose: lerpPose(up, hit, u * u), rate: 60 }; }
      const nextA = i + 1 < n ? hits[i + 1] - T.raise * (i + 1 === n - 1 ? 1.2 : 1) : Infinity;
      if (t < h + P.hitHold) {
        const o = { ...hit }; o.hipsY -= 0.03 * k * Math.sin(Math.PI * (t - h) / P.hitHold);
        return { pose: o, rate: 60 };
      }
      if (t < nextA) return { pose: lerpPose(hit, set, smooth(clamp01((t - h - P.hitHold) / P.back))), rate: 18 };
    }
    const u = smooth(clamp01((t - F5.t0) / 0.4));
    return { pose: lerpPose(F5.from, set, u), rate: 14 };
  }
  setHeat58(h) {
    h = Math.max(0, Math.min(1.2, h || 0));
    const w = this.weapon, P = FORGE58_POSE;
    if (this.h58 && (this.h58.w !== w || h <= 1e-3)) {
      for (const [m, o] of this.h58.orig) { m.emissive.copy(o.e); m.emissiveIntensity = o.i; }
      this.h58 = null;
    }
    this.heat58 = h;
    if (h <= 1e-3 || !w) return;
    if (!this.h58) {
      const orig = new Map();
      w.mesh.traverse((o) => {
        if (!o.isMesh) return;
        for (const m of [o.material].flat()) if (m && m.emissive && !w.edges.includes(m) && !orig.has(m)) orig.set(m, { e: m.emissive.clone(), i: m.emissiveIntensity });
      });
      this.h58 = { w, orig, c: new THREE.Color() };
    }
    const C = P.heatColor, u = Math.min(1, h), c = this.h58.c;
    if (u < 0.5) c.setRGB(...C[0]).lerp(_c58.setRGB(...C[1]), u / 0.5);
    else c.setRGB(...C[1]).lerp(_c58.setRGB(...C[2]), (u - 0.5) / 0.5);
    const k = P.heatK * Math.pow(h, 1.5);
    for (const [m, o] of this.h58.orig) { m.emissive.copy(o.e).lerp(c, Math.min(1, h * 1.5)); m.emissiveIntensity = Math.max(o.i, k); }
  }
  startGather(to, { hide = false, rare = false } = {}) {
    const d = to.clone().sub(this.pos).setY(0), dist = d.length();
    if (dist > 1e-3) this.facing = Math.atan2(d.x, d.z);
    this.state = 'gather'; this.t = 0; this.charge = 0;
    this.gather = { to: to.clone(), hide, rare, hurry: false, shift: Math.max(-GATHER.shiftMax[0], Math.min(GATHER.shiftMax[1], dist - GATHER.kneelDist)),
      bites: 0, kneeled: false, glinted: false, took: false, tied: false, rise: null };
    this.gatherExit = null;
  }
  startCarve(to) {
    const T = CARVE81, d = to.clone().sub(this.pos).setY(0), dist = d.length();
    if (dist > 1e-3) this.facing = Math.atan2(d.x, d.z);
    this.state = 'gather'; this.t = 0; this.charge = 0;
    this.gather = { to: to.clone(), hide: false, rare: false, hurry: false, carve: true, T,
      shift: Math.max(-T.shiftMax[0], Math.min(T.shiftMax[1], dist - T.kneelDist)),
      bites: 0, kneeled: false, glinted: false, took: false, tied: false, rise: null };
    this.gatherExit = null;
  }
  startMine176(to) {
    const T = MINE176, d = to.clone().sub(this.pos).setY(0), dist = d.length();
    if (dist > 1e-3) this.facing = Math.atan2(d.x, d.z);
    this.state = 'gather'; this.t = 0; this.charge = 0;
    this.gather = { to: to.clone(), hide: false, rare: false, hurry: false, mine: true, T,
      shift: Math.max(-T.shiftMax[0], Math.min(T.shiftMax[1], dist - T.kneelDist)),
      bites: 0, kneeled: false, glinted: false, took: false, tied: false, rise: null };
    this.gatherExit = null;
  }
  minePose176(t, P) {
    const GT = MINE176, S = GT.strike, ss = (a, b, v) => smooth(clamp01((v - a) / Math.max(1e-3, b - a)));
    let arm = S.rest, cockK = 0, lean = 0, dip = 0, twist = 0;
    const b = GT.strokeBite;
    for (let i = 0; i < GT.strokes.length; i++) {
      const u = (t - GT.strokes[i]) / GT.strokeLen;
      if (u < 0 || u > 1.25) continue;
      if (u < GT.cock) { const k = 1 - (1 - u / GT.cock) * (1 - u / GT.cock); arm = S.rest + (S.raise - S.rest) * k; cockK = k; lean = S.leanBack * k; twist = -S.twist * k; }
      else if (u < b) { const k = (u - GT.cock) / (b - GT.cock), kk = k * k; arm = S.raise + (S.hit - S.raise) * kk; cockK = 1 - kk; lean = S.leanBack + (S.leanIn - S.leanBack) * kk; twist = -S.twist + 2 * S.twist * kk; }
      else if (u < 0.8) { const k = ss(b, 0.8, u); arm = S.hit + (S.rebound - S.hit) * Math.sin(Math.PI * k); lean = S.leanIn; dip = S.dip * (1 - k); twist = S.twist; }
      else { const k = ss(0.8, 1.25, u); arm = S.hit + (S.rest - S.hit) * k; lean = S.leanIn * (1 - k); twist = S.twist * (1 - k); }
    }
    P.torsoX += lean; P.hipsY -= dip; P.torsoY += twist; P.headX -= lean * 0.4;
    P.armRX = arm;
    const pitch = (P.hipsRX || 0) + P.torsoX + P.armRX;
    const brace = this.braceHandRX(P, S.clearHit);
    P.handRX = brace + (S.bladeUp - (brace + pitch)) * cockK;
    if (!Number.isFinite(P.handRX)) P.handRX = 0;
    return P;
  }
  gatherPose(t) {
    const g = this.gather, GT = g.T || GATHER, S = GT.stroke, R = g.rare ? GT.rareHold : 0;
    const P = { ...GATHER_KNEEL };
    if (g.mine) { for (const k in MINE176.pose) P[k] += MINE176.pose[k]; return this.minePose176(t, P); }
    if (g.carve && GT.pose) for (const k in GT.pose) P[k] += GT.pose[k];
    let arm = S.draw, clear = S.clearUp, pulse = 0;
    const n = g.hide ? Math.min(2, GT.strokes.length) : GT.strokes.length;
    for (let i = 0; i < n; i++) {
      const u = (t - GT.strokes[i]) / GT.strokeLen, b = GT.strokeBite;
      if (u < 0 || u > 1) continue;
      if (u < 0.3) { arm = S.draw + (S.reach - S.draw) * smooth(u / 0.3); clear = S.clearUp; }
      else if (u < b) { arm = S.reach; clear = S.clearUp + (S.clearBite - S.clearUp) * smooth((u - 0.3) / (b - 0.3)); }
      else if (u < 0.9) { arm = S.reach + (S.draw - S.reach) * smooth((u - b) / (0.9 - b)); clear = S.clearBite; }
      else { arm = S.draw; clear = S.clearBite + (S.clearUp - S.clearBite) * smooth((u - 0.9) / 0.1); }
      pulse = Math.max(pulse, Math.sin(Math.PI * clamp01((u - 0.3) / 0.6)));
    }
    P.torsoX += S.lean * pulse; P.hipsY -= S.dip * pulse; P.torsoY += S.twist * pulse;
    const ramp = (a, b) => smooth(clamp01((t - a) / Math.max(1e-3, b - a)));
    if (g.hide) {
      const lift = GT.hideLift + R, tie = GT.hideTie + R;
      const up = ramp(lift - 0.08, lift + 0.04), down = ramp(tie - 0.06, tie + 0.04);
      P.armLX += (-1.4 - P.armLX) * up * (1 - down) + (0.3 - P.armLX) * down;
      P.armLZ += (-0.45 - P.armLZ) * down;
      P.torsoX -= 0.18 * up * (1 - down);
      P.torsoY += 0.14 * down;
      clear = Math.max(clear, 0.1 * up);
    } else {
      const take = GT.take + R;
      const reach = ramp(take - 0.12 - R, take), back = ramp(take, take + 0.16);
      P.armLX += (-0.75 - P.armLX) * reach * (1 - back) + (0.25 - P.armLX) * back;
      P.armLZ += (-0.35 - P.armLZ) * back;
      clear = Math.max(clear, 0.1 * back);
    }
    if (g.rare) { const h = ramp(GT.take - 0.04, GT.take + 0.04) * (1 - ramp(GT.take + R, GT.take + R + 0.08)); P.headX += 0.12 * h; P.torsoX += 0.05 * h; }
    P.armRX = arm;
    P.handRX = this.braceHandRX(P, clear);
    return P;
  }
  reset(pos) {
    this.pos.copy(pos); this.vel.set(0, 0, 0); this.hp = this.maxHp; this.st = this.maxSt;
    this.state = 'move'; this.t = 0; this.charge = 0; this.facing = 0; this.invuln = 0;
    if (this.sw238) { this.sw238.climb = 0; this.sw238.y = NaN; this.sw238.tired = false; SWIM238.live = false; }
  }
  swimCheck238(ev) {
    const S = SWIM238;
    const w = this.sw238 || (this.sw238 = { phase: 0, y: NaN, tired: false, surgeCd: 0, surgeT: 0, hit: 0, climb: 0, climbOff: 0, depth: 0, surface: 0, k: 0, pose: {} });
    const q = waterAt238(this.pos.x, this.pos.z);
    const st = this.state;
    if (st === 'swim') {
      if (swimMode238('swim', q.depth) !== 'swim') this.swimLeave238(ev, q);
    } else if (q.depth > S.enter && !(LOOK242.on && this.pos.y > q.surface + 0.02) && (st === 'move' || st === 'dodge' || st === 'hurt' || st === 'down' || st === 'tech' || st === 'pick')
      && !(ROPE243.on && this.v238 && this.v238.onTop && this.pos.y > q.surface - 0.1)) {
      this.swimEnter238(ev, q);
    }
    if (this.v238) this.v238.splash330 = 0;
    if (this.state !== 'swim' && (LIVE330.d > 0 || LIVE330.k > 0)) diveReset330();
    w.depth = q.depth; w.surface = q.surface;
    S.live = this.state === 'swim';
    S.mode = S.live ? 'swim' : swimMode238('walk', q.depth);
    S.depth = q.depth; S.surface = q.surface; S.stamina = this.st; S.tired = w.tired; S.speedNow = this.speed || 0;
  }
  swimEnter238(ev, q) {
    const S = SWIM238, w = this.sw238;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    this.state = 'swim'; this.t = 0; this.charge = 0; this.d55 = null;
    w.y = Number.isFinite(this.pos.y) ? this.pos.y : q.ground; w.phase = 0.8; w.hit = 0; w.surgeCd = 0.3;
    w.tired = this.st < 1; w.climb = 0;
    diveReset330(); if (DIVE330.on && this.v238) divePlunge330(Math.min(this.v238.vy || 0, this.v238.splash330 || 0), q.depth);
    if (!(sp < 6)) this.vel.multiplyScalar(6 / Math.max(sp, 1e-3));
    S.n.enters++;
    ev.push({ type: 'swim238', kind: 'enter', x: this.pos.x, z: this.pos.z, W: q.surface, k: Math.min(1, 0.35 + sp / 5) });
  }
  swimLeave238(ev, q) {
    const S = SWIM238, w = this.sw238;
    this.state = 'move'; this.t = 0; diveReset330();
    const last = Number.isFinite(w.y) ? w.y : q.ground;
    const off = last - q.ground;
    w.climbOff = Number.isFinite(off) ? Math.min(0, off) : 0;
    w.climb = w.climbOff < -0.05 ? S.climbT : 0;
    const bank = q.ground > w.surface - 0.15 || q.depth < 0.05;
    if (bank && w.climb > 0) S.n.climbs++;
    S.n.leaves++;
    w.y = NaN; this.attackReady = false;
    const a = this.pose.armLX;
    if (Number.isFinite(a)) this.pose.armLX = Math.atan2(Math.sin(a), Math.cos(a));
    ev.push({ type: 'swim238', kind: 'out', x: this.pos.x, z: this.pos.z, W: q.surface, k: bank ? 1 : 0.5 });
  }
  swimStep238(dt, input, ev, wish, hasMove, turnTo) {
    const S = SWIM238, w = this.sw238;
    const fast = !!input.sprint && hasMove && this.st > 1 && !w.tired;
    if (fast) { this.st -= S.drain * FX229.st * WALK307.st * dt; this.stDelay = 0.6; }
    if (this.st <= 0.5) w.tired = true;
    else if (w.tired && this.st >= S.tiredUntil) w.tired = false;
    const L3 = LIVE330; if (DIVE330.on) { const e3 = diveStep330(dt, w.depth, !!input.dive, !!input.rise, fast); if (e3) ev.push({ type: 'dive330', kind: e3, x: this.pos.x, z: this.pos.z, W: w.surface }); }
    const under = DIVE330.on && L3.under;
    let top = hasMove ? swimSpeed238(fast, w.tired) : 0;
    if (under && hasMove) { const a3 = Math.sin(this.facing) * 0.7, b3 = Math.cos(this.facing) * 0.7, r3 = (heightAt(this.pos.x + a3, this.pos.z + b3) - heightAt(this.pos.x, this.pos.z)) / 0.7; top = diveSpeed330(fast, L3.room - L3.d < 0.6 ? r3 : 0); }
    if (hasMove) turnTo(wish, S.turn);
    const sp = Math.hypot(this.vel.x, this.vel.z);
    w.k = Number.isFinite(sp) ? Math.min(1.6, sp / S.speed) : 0;
    const p0 = w.phase;
    w.phase += swimHz238(w.k, fast, w.tired) * dt;
    if (!Number.isFinite(w.phase) || w.phase > 1e6) w.phase = 0;
    const fx = Math.sin(this.facing), fz = Math.cos(this.facing);
    if (Math.floor(p0 - 0.04) !== Math.floor(w.phase - 0.04)) {
      S.n.strokes++;
      if (under) ev.push({ type: 'dive330', kind: 'stroke', x: this.pos.x + fx * 0.6, z: this.pos.z + fz * 0.6, W: w.surface, k: w.k });
      else ev.push({ type: 'swim238', kind: 'stroke', x: this.pos.x + fx * 0.75, z: this.pos.z + fz * 0.75, W: w.surface, k: Math.min(1.4, 0.3 + w.k * 0.7), fast, tired: w.tired });
    }
    const want = top * (0.75 + 0.5 * swimPull238(w.phase + 0.26));
    const k = 1 - Math.exp(-S.accel * dt);
    this.vel.x += (fx * want - this.vel.x) * k; this.vel.z += (fz * want - this.vel.z) * k; this.vel.y = 0;
    w.surgeCd -= dt; w.surgeT = Math.max(0, (w.surgeT || 0) - dt);
    if (input.dodge && !under && !(L3.d > 0.1) && w.surgeCd <= 0 && this.st >= S.surge.cost) {
      this.st -= S.surge.cost; this.stDelay = 0.6; w.surgeCd = S.surge.cd; w.surgeT = 0.35;
      this.vel.x += fx * S.surge.speed; this.vel.z += fz * S.surge.speed;
      w.phase = Math.floor(w.phase) + 0.97; S.n.surges++;
      ev.push({ type: 'swim238', kind: 'surge', x: this.pos.x + fx * 0.75, z: this.pos.z + fz * 0.75, W: w.surface, k: 1.2 });
    }
    w.thCd = Math.max(0, (w.thCd || 0) - dt);
    if (under && input.attack && !(w.th >= 0) && w.thCd <= 0) { w.th = 0; w.thCd = THRUST330.cd; this.vel.x += fx * THRUST330.lunge; this.vel.z += fz * THRUST330.lunge; ev.push({ type: 'dive330', kind: 'thrust', x: this.pos.x, z: this.pos.z, W: w.surface }); }
    if (w.th >= 0) { const a3 = w.th; w.th += dt; if (a3 < THRUST330.hit && w.th >= THRUST330.hit) ev.push({ type: 'dive330', kind: 'stab', x: this.pos.x, z: this.pos.z, W: w.surface }); if (w.th > THRUST330.t) w.th = -1; }
    if (w.hit > 0) { const h = w.hit / S.hitT; this.vel.addScaledVector(this.knock, Math.min(dt, w.hit) * 1.5 * h); w.hit = Math.max(0, w.hit - dt); }
    if (!Number.isFinite(this.vel.x + this.vel.z)) this.vel.set(0, 0, 0);
    this.attackReady = false;
    const T = swimPose238(w.pose, w.phase, w.k, w.depth, w.tired ? 1 : 0, w.hit / S.hitT);
    if (DIVE330.on && L3.k > 0) divePose330(T, w.phase, hasMove ? w.k : w.k * 0.6);
    if (w.th >= 0) thrustPose330(T, w.th);
    const dA = this.pose.armLX - T.armLX;
    if (Number.isFinite(dA)) this.pose.armLX = T.armLX + Math.atan2(Math.sin(dA), Math.cos(dA));
    return T;
  }
  swimHurt238(dmg, from, heavy) {
    const S = SWIM238, w = this.sw238;
    this.hp = Math.max(0, this.hp - dmg);
    const ax = this.pos.x - (from ? from.x : this.pos.x), az = this.pos.z - (from ? from.z : this.pos.z), l = Math.hypot(ax, az);
    if (l > 1e-4 && Number.isFinite(l)) this.knock.set(ax / l, 0, az / l).multiplyScalar(heavy ? 9 : 5); else this.knock.set(0, 0, 0);
    this.invuln = heavy ? 1.2 : 0.5; this.charge = 0;
    if (w) w.hit = S.hitT;
    S.n.hits++;
    return true;
  }
  swimY238(dt) {
    const w = this.sw238;
    if (!w) return;
    if (this.state === 'swim') {
      const S = SWIM238, P = this.pose, q = waterAt238(this.pos.x, this.pos.z);
      const bob = S.bob * (2 * swimPull238(w.phase + 0.26) - 1) * Math.min(1, w.k);
      const yT = swimRootY238(q.surface, this.hipsRestY, this.shoulderY, P.hipsY, P.hipsRX + P.torsoX, bob * (1 - LIVE330.k)) - LIVE330.d;
      if (!Number.isFinite(w.y)) w.y = this.pos.y;
      if (Number.isFinite(yT)) w.y += (yT - w.y) * (1 - Math.exp(-(LIVE330.d > 0 ? 14 : 8) * dt));
      if (Number.isFinite(w.y)) this.pos.y = w.y;
      w.depth = q.depth; w.surface = q.surface;
    } else if (w.climb > 0) {
      w.climb = Math.max(0, w.climb - dt);
      const e = smooth(clamp01(w.climb / SWIM238.climbT)), off = w.climbOff * e;
      if (Number.isFinite(off)) this.pos.y += off;
    }
    if (!Number.isFinite(this.pos.y)) this.pos.y = heightAt(this.pos.x, this.pos.z);
  }
  climbPose238(P) {
    const w = this.sw238, e = w && w.climb > 0 ? smooth(clamp01(w.climb / SWIM238.climbT)) : 0;
    if (!(e > 0)) return;
    P.torsoX += 0.55 * e; P.hipsY -= 0.2 * e; P.headX -= 0.25 * e;
    P.armLX += (-0.9 - P.armLX) * e; P.armLZ += (-0.35 - P.armLZ) * e;
    P.legLX -= 0.5 * e; P.legRX += 0.2 * e;
  }
  swimOut238() {
    const O = this.out, P = this.pose;
    for (const key of KEYS) O[key] = P[key];
    O.hipsX = 0; O.legY = 0; O.legLS = 1; O.legRS = 1; O.legLY97 = 0; O.legRY97 = 0;
  }
  hurt(dmg, from, heavy) {
    const kind252 = takeBlow252();
    if (aloftMiss249(this.pos, from)) return false;
    if (this.invuln > 0 || this.state === 'dead' || this.state === 'dodge' && this.t > 0.03 && this.t < 0.36 + FX229.dodge + EASE345.dodge) return false;
    if (FIX252.on && this.state === 'rope241' && this.r241 && from) {
      const ph = this.r241.phase;
      if (ph === 'windup' || ph === 'fly' || ph === 'taut' || ph === 'travel' || ph === 'rappel') {
        const g0 = waterAt238(this.pos.x, this.pos.z).surface;
        let gA = Math.abs(from.y - this.pos.y) > 0.02 && kind252 !== 'pebble' ? from.y : waterAt238(from.x, from.z).surface;
        if (!Number.isFinite(gA)) gA = g0;
        const v = blowRule252(true, this.pos.y - g0, this.pos.y - gA, kind252, !!heavy, dmg);
        if (v === 1) { FIX252.n.ropeMiss++; return false; }
        if (v === 2) {
          const d = hurt229(dmg, false);
          this.hp = Math.max(1, this.hp - (Number.isFinite(d) ? d : 0)); this.invuln = FIX252.rope.invuln; this.flinch252 = 0.4;
          FIX252.n.ropeFlinch++;
          return true;
        }
        if (Number.isFinite(this.pos.y - g0) && this.pos.y - g0 >= FIX252.rope.up) FIX252.n.ropeBig++;
      }
    }
    if (FIX252.on && this.state === 'vert' && from && !heavy && !kind252) {
      const g1 = waterAt238(this.pos.x, this.pos.z).surface, gB = waterAt238(from.x, from.z).surface;
      if (blowRule252(true, this.pos.y - g1, this.pos.y - gB, '', false, dmg) === 1) { FIX252.n.ropeMiss++; return false; }
    }
    const ride252 = this.state === 'ride238';
    if (ride252 && FIX256.on && !this.boat248 && this.shy256 > 0) { FIX256.n.shyMiss++; return false; }
    if (this.state === 'ride238' && MOVE239.on) {
      const F = this.f239 || (this.f239 = fairState239()), v = rideBlow239(F, dmg, heavy, this.hp);
      if (v === 'spare') return false;
      if (v === 'flinch') {
        const d = hurt229(dmg, false);
        this.hp = Math.max(1, this.hp - (Number.isFinite(d) ? d : 0)); this.invuln = MOVE239.fair.invuln; F.ask = 2;
        return true;
      }
    }
    if (this.state === 'ride238') heavy = true;
    dmg = hurt229(dmg, heavy);
    const ar220 = this.state === 'charge' && ARMOR220.on ? WEAPONS[this.weaponId] && WEAPONS[this.weaponId].trait && WEAPONS[this.weaponId].trait.armor : null;
    if (ar220 && Number.isFinite(ar220.mul) && Number.isFinite(dmg)) {
      const d = dmg > 0 ? Math.max(1, Math.round(dmg * ar220.mul)) : 0;
      if (this.hp - d > 0) {
        this.hp -= d; this.invuln = heavy ? 0.9 : 0.5; this.knock.set(0, 0, 0);
        this.armor220 = { dmg: d, n: ((this.armor220 && this.armor220.n) || 0) + 1 };
        return true;
      }
    }
    if (this.state === 'swim' && Number.isFinite(dmg) && this.hp - dmg > 0) return this.swimHurt238(dmg, from, heavy);
    this.hp = Math.max(0, this.hp - dmg);
    const feet55 = this.feetWorld55(this.out);
    const away = this.pos.clone().sub(from).setY(0).normalize();
    const ax = away.x, az = away.z;
    this.knock = away.multiplyScalar(heavy ? 9 : 5);
    const f125 = this.facing;
    this.facing = Math.atan2(-ax, -az);
    let yaw125 = Math.atan2(Math.sin(f125 - this.facing), Math.cos(f125 - this.facing));
    if (!DODGE125.on || !Number.isFinite(yaw125)) yaw125 = 0;
    this.yaw125 = yaw125; this.heavy125 = !!heavy; this.clr125 = DODGE125.blade.clear; this.lie125 = 0;
    if (Number.isFinite(this.pose.hipsRY)) this.pose.hipsRY += yaw125;
    this.state = this.hp <= 0 ? 'dead' : heavy ? 'down' : 'hurt';
    this.d55 = null;
    if (this.state === 'hurt' && feet55) {
      const pr = feet55.map((F) => (F.x - this.pos.x) * ax + (F.z - this.pos.z) * az), step = pr[0] >= pr[1] ? 0 : 1;
      this.d55 = { kind: 'hurt', step, plant: 1 - step, sd: Math.random() < 0.5 ? -1 : 1, trav: 0, hand: null, yaw0: yaw125,
        feet: feet55.map((F) => ({ x: F.x, z: F.z, h: 0, planted: true, cap: true, w: 1, mv: null, done: false, yaw: yaw125 })) };
      this.d55last = { kind: 'hurt', stepLeg: step ? 'R' : 'L', stepPlantMs: null, frontBackMs: null, slipMaxCm: 0, drags: 0, handOffRestCm: null };
    } else if (this.state !== 'hurt') {
      this.d55side = Math.random() < 0.5 ? -1 : 1;
      this.d55 = { kind: 'down', hand: null };
    }
    this.t = 0;
    this.charge = 0;
    this.invuln = heavy ? 1.6 : 0.5;
    if (ride252 && FIX252.on && this.state !== 'dead') { this.invuln = Math.max(this.invuln, FIX252.thrown.invuln); FIX252.n.thrownSafe++; }
    this.fallFrom = { ...this.pose }; this.landed = false; this.kneeled = false; this.slideDustT = 0;
    this.fallFrom.hipsRY -= yaw125;
    return true;
  }
  braceHandRX(P, clear) {
    const L = this.weapon.length, body = P.hipsRX + P.torsoX, pitch = body + P.armRX;
    const shoulder = this.hipsRestY + P.hipsY + (this.shoulderY - this.hipsRestY) * Math.cos(body);
    const grip = shoulder - this.armDrop * Math.cos(pitch) * Math.cos(P.armRZ);
    const sf = Math.sin(this.facing), cf = Math.cos(this.facing), a = 0.6 + 0.8 * L;
    const dG = Math.max(-0.3, Math.min(0.5, heightAt(this.pos.x + a * sf, this.pos.z + a * cf) - this.pos.y));
    return Math.asin(Math.max(-1, Math.min(1, (grip - clear - dG) / L))) - pitch;
  }
  throwSpeed(t) {
    const D = DOWN;
    if (t < D.land) return DOWN_A * Math.exp(-D.airDecay * t);
    if (t < D.land + D.slide) return DOWN_A * Math.exp(-D.airDecay * D.land) * (1 - (t - D.land) / D.slide);
    return 0;
  }
  flowAround100(dt, ctx, x0, z0) {
    const F = FLOW100;
    this.flow100T = (this.flow100T || 0) + dt;
    if (!F.on || !(dt > 0)) return;
    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (!(sp > F.minSpeed)) return;
    const mx = this.vel.x / sp, mz = this.vel.z / sp;
    const R = SEP.hunterR, px = this.pos.x, pz = this.pos.z;
    let nx = 0, nz = 0, live = false, mx0 = px, mz0 = pz;
    const B = ctx.bodies;
    if (B && B.length) {
      let touching = false;
      for (const c of B) if (Math.hypot(px - c.x, pz - c.z) - c.r - R < F.touch) { touching = true; break; }
      if (touching) {
        let bd = Infinity, span = -1;
        for (let i = 0; i < B.length; i++) for (let j = i; j < B.length; j++) {
          const a = B[i], b = B[j], ex = b.x - a.x, ez = b.z - a.z, l2 = ex * ex + ez * ez;
          const t = l2 > 1e-8 ? Math.max(0, Math.min(1, ((px - a.x) * ex + (pz - a.z) * ez) / l2)) : 0;
          const dx = px - (a.x + ex * t), dz = pz - (a.z + ez * t), d = Math.hypot(dx, dz);
          if (d > 1e-4 && d < bd) { bd = d; nx = dx / d; nz = dz / d; }
          if (l2 > span) { span = l2; mx0 = a.x + ex * 0.5; mz0 = a.z + ez * 0.5; }
        }
      }
    }
    const cap = ctx.capsule;
    if (cap && !(ctx.capsuleOpt && ctx.capsuleOpt.lateral)) {
      const ex = cap.ax - cap.bx, ez = cap.az - cap.bz, l2 = ex * ex + ez * ez;
      const t = l2 > 1e-8 ? Math.max(0, Math.min(1, ((px - cap.bx) * ex + (pz - cap.bz) * ez) / l2)) : 0;
      const dx = px - (cap.bx + ex * t), dz = pz - (cap.bz + ez * t), d = Math.hypot(dx, dz);
      if (d > 1e-4 && d - cap.r - R < F.touch) { nx += dx / d; nz += dz / d; live = true; mx0 = cap.bx + ex * 0.5; mz0 = cap.bz + ez * 0.5; }
    }
    const nl = Math.hypot(nx, nz);
    if (!(nl > 1e-3)) return;
    nx /= nl; nz /= nl;
    const dot = mx * nx + mz * nz;
    if (!(dot < -F.cone)) return;
    const tx = -nz, tz = nx, lean = mx * tx + mz * tz;
    const offset = (px - mx0) * tx + (pz - mz0) * tz;
    if (Math.abs(lean) > F.lean) this.flow100Side = Math.sign(lean);
    else if (Math.abs(offset) > F.offset) this.flow100Side = Math.sign(offset);
    else if (!this.flow100Side || this.flow100T > F.forget) this.flow100Side = 1;
    this.flow100T = 0;
    const step = Math.max(Math.abs(lean), F.slide * (live ? F.live : 1)) * sp * dt;
    if (!(step > 0) || !Number.isFinite(step) || !Number.isFinite(x0) || !Number.isFinite(z0)) return;
    const s = this.flow100Side;
    this.pos.x = x0 + tx * s * step; this.pos.z = z0 + tz * s * step;
    resolveCircle(this.pos, 0.38, ctx.colliders);
    if (ctx.bodies) resolveCircle(this.pos, 0.38, ctx.bodies);
    if (cap && capsulePush(this.pos, SEP.hunterR, cap, ctx.capsuleOpt || {}) < 0) {
      const q = FLOW100_Q.copy(this.pos); resolveCircle(q, 0.38, ctx.colliders, true); this.pos.x = q.x; this.pos.z = q.z;
    }
    if (!Number.isFinite(this.pos.x) || !Number.isFinite(this.pos.z)) { this.pos.x = px; this.pos.z = pz; }
  }
  update(dt, input, ctx) {
    const ev = [];
    this.ctx55 = ctx;
    this.t += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    if (Number.isFinite(dt) && dt > 0) this.dodge219 = (Number.isFinite(this.dodge219) ? this.dodge219 : 99) + dt;
    const fwd = new THREE.Vector3(-Math.sin(input.yaw), 0, -Math.cos(input.yaw));
    const right = new THREE.Vector3(Math.cos(input.yaw), 0, -Math.sin(input.yaw));
    const wish = new THREE.Vector3().addScaledVector(fwd, input.move.y).addScaledVector(right, input.move.x);
    if (wish.lengthSq() > 1) wish.normalize();
    const hasMove = wish.lengthSq() > 0.01;
    const turnTo = (dir, rate) => {
      const target = Math.atan2(dir.x, dir.z);
      let d = target - this.facing;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.facing += Math.sign(d) * Math.min(Math.abs(d), rate * dt);
    };
    if (VERT238.on) vertBegin238(this, dt, input, wish, hasMove, ctx, ev, heightAtW);
    if (ROPE241.on) ropeBegin241(this, dt, input, ev, heightAtW);
    let target = IDLE;
    let poseRate = 12;
    let snap102 = false;
    this.p114 = false;
    if (SWIM238.on) this.swimCheck238(ev);
    const s = this.state;
    if (s === 'swim') { target = this.swimStep238(dt, input, ev, wish, hasMove, turnTo); poseRate = 6; }
    if (s === 'move') {
      const sprint = input.sprint && hasMove && this.st > 1;
      const maxSpeed = (sprint ? 6.6 : 4.3) * FX229.run * FEET316.v;
      if (sprint) { this.st -= 16 * dt * FX229.st * WALK307.st * FEET316.k * FEET316.s; this.stDelay = 0.6; }
      const desired = wish.clone().multiplyScalar(maxSpeed);
      this.vel.lerp(desired, 1 - Math.exp(-(hasMove ? 9 : 12) * dt));
      if (hasMove) turnTo(wish, 13);
      this.speed = Math.hypot(this.vel.x, this.vel.z);
      if (input.attack && this.attackReady !== false) {
        this.state = 'charge'; this.t = 0; this.charge = 0; this.chargedFull = false; this.chargedHalf = false;
        const w219 = WEAPONS[this.weaponId];
        this.quick219 = quickCharge(w219 && w219.trait, this.dodge219);
        if (this.quick219) { this.quick219n = (this.quick219n || 0) + 1; ev.push({ type: 'quick219' }); }
        ctx.sfx.chargeStart();
        ev.push({ type: 'chargeStart' });
      } else if (input.dodge && this.st >= 20) this.startDodge(wish, hasMove, ctx);
    }
    if (s === 'charge') {
      this.vel.multiplyScalar(Math.exp(-14 * dt));
      const to345 = ctx.lock345 || SET345.on && EASE345.aim > 1 ? this.aim345(ctx) : NaN;
      if (Number.isFinite(to345)) turnTo({ x: Math.sin(to345), z: Math.cos(to345) }, AIM345.turn);
      else if (hasMove) turnTo(wish, 2.6);
      const ct = chargeTimeOf(this.weaponId, this.quick219 ? 0 : Infinity);
      this.charge = clamp01((this.t - 0.1) / ct);
      ctx.sfx.chargeLevel(this.charge);
      if (this.charge >= 0.5 && !this.chargedHalf) { this.chargedHalf = true; ctx.sfx.chargeTick(); ev.push({ type: 'chargeStage', stage: 1 }); }
      if (this.charge >= 1 && !this.chargedFull) {
        this.chargedFull = true;
        this.fullAt102 = this.t;
        ctx.sfx.chargeFull(SLASH102.on);
        ev.push({ type: 'chargeFull' });
      }
      const FL = this.feel || WEAPON_FEEL.hunter, sc = smooth(this.charge);
      target = lerpPose(WINDUP, COIL, sc);
      if (FL.coil) for (const k in FL.coil) target[k] += FL.coil[k] * sc;
      if (SWING50.on) this.chargePose50(target, sc);
      if (this.chargedFull) { target.torsoZ += Math.sin(this.t * 60) * 0.01; target.armRX += Math.sin(this.t * 47) * 0.02; }
      poseRate = FL.chargeRate;
      const u102 = this.t - this.fullAt102;
      if (SLASH102.on && this.chargedFull && Number.isFinite(u102) && u102 >= 0) {
        const F2 = SLASH102.fullSet, e = u102 < F2.rise ? u102 / F2.rise : F2.hold + (1 - F2.hold) * Math.exp(-(u102 - F2.rise) / F2.decay);
        for (const key in F2.pose) target[key] += F2.pose[key] * e;
        if (u102 < F2.fastFor) poseRate = Math.max(poseRate, F2.rate);
      }
      if (SWING114.on) for (const key in SWING114.charge) target[key] += SWING114.charge[key] * sc;
      this.head50(target);
      if (input.dodge && this.st >= 20) { ctx.sfx.chargeStop(); this.startDodge(wish, hasMove, ctx); }
      else if (!input.attack && this.t >= FL.minHold) {
        ctx.sfx.chargeStop();
        this.beginSwing(ctx, 0, ev);
      }
    }
    if (s === 'swing') {
      let t = this.t - this.swDelay;
      let S = this.sw;
      const CH = this.feel.chain;
      if (CH && t >= 0 && this.chainN < CH.steps.length) {
        if (!this.chainQueued && input.attack && this.attackReady !== false && t >= S.strikeStart + CH.window[0] && t < S.hold + CH.window[1]) {
          this.chainQueued = true; this.attackReady = false;
        }
        if (this.chainQueued && t >= S.followEnd) {
          this.beginSwing(ctx, this.chainN + 1, ev);
          t = this.t - this.swDelay; S = this.sw;
        }
      }
      this.swT = t;
      if (t < 0) {
        this.vel.multiplyScalar(Math.exp(-14 * dt));
        target = lerpPose(this.swingFrom, RAISE, smooth(clamp01(this.t / this.swDelay)));
        this.head50(target);
        poseRate = 30;
        ev.push({ type: 'trail', active: false, strength: 0.4 });
      } else {
      if (!this.released) this.releaseCue(ctx, ev);
      const st = this.chainStep, fx = st ? st.trailCharge : this.swingCharge;
      if (this.turn345 === this.turn345) { if (t < S.strikeEnd) turnTo({ x: Math.sin(this.turn345), z: Math.cos(this.turn345) }, AIM345.turn * 1.3); else this.turn345 = NaN; }
      const lunge = t < S.stepEnd ? (this.lungeDist / S.stepEnd) * 2 * (1 - t / S.stepEnd) : 0;
      this.vel.copy(this.forward()).multiplyScalar(lunge);
      if (!this.stomped && t >= S.stepT) { this.stomped = true; ctx.sfx.stomp(st ? fx : this.swingCharge); }
      if (t >= S.hold && this.recoverDist === null) {
        this.recoverDist = Math.max(0, Math.min(0.45, this.footF - STANCE.restAhead));
        if (ctx.aimAt && Math.hypot(ctx.aimAt.x - this.pos.x, ctx.aimAt.z - this.pos.z) < 2.2 * BEAST_SCALE) this.recoverDist = 0;
      }
      if (t >= S.hold && t < S.hold + S.recover) {
        const u = (t - S.hold) / S.recover;
        this.vel.copy(this.forward()).multiplyScalar((this.recoverDist / S.recover) * 6 * u * (1 - u));
      }
      const p114 = this.p114 = SWING114.on && !st && this.hitDone && !!this.follow114;
      const imp = this.impactPose, fol = p114 ? this.follow114 : this.followPose;
      if (t < S.strikeEnd) target = this.chainPose(this.strikeFrom, imp, t, S.cs, true, S.coil, SWING50.on ? SWING50.torsoCoil : 0, SWING114.on && !st ? SWING114.hipsLead : 0);
      else if (t < S.followEnd) target = this.chainPose(imp, fol, t, S.cf, false);
      else if (t < S.hold) {
        const b = Math.sin(Math.PI * clamp01((t - S.followEnd) / (S.hold - S.followEnd)));
        const sk = S.settle + (SLASH102.on && !st ? SLASH102.settle * (0.5 + 0.5 * this.swingCharge) : 0);
        target = { ...fol, hipsY: fol.hipsY - sk * b, torsoX: fol.torsoX + sk * 1.3 * b };
      } else {
        const u = smooth(clamp01((t - S.hold) / (S.end - S.hold)));
        target = lerpPose(fol, CARRY, u);
        if (SLASH102.on && !st) {
          const L = SLASH102.heaveLag, ua = smooth(clamp01(((t - S.hold) / (S.end - S.hold) - L) / (1 - L)));
          for (const key of GROUP.arm) target[key] = fol[key] + (CARRY[key] - fol[key]) * ua;
        }
        const w = smooth(clamp01((u - 0.6) / 0.4));
        target.handRY = CARRY.handRY * w;
        let h0 = p114 ? fol.handRX : Math.min(fol.handRX, this.bladeFloorHandRX(target, SLASH102.on && !st ? SLASH102.floorClear : SLASH_BODY.floorClear));
        if (p114 && TIP121.on) {
          const hF = Math.min(h0, this.bladeFloorHandRX(target, SLASH102.on ? SLASH102.floorClear : SLASH_BODY.floorClear));
          if (Number.isFinite(hF)) h0 += (hF - h0) * smooth(clamp01((t - S.hold) / (S.end - S.hold) / TIP121.unroll));
        }
        target.handRX = h0 + (this.carryHandRX(target) - h0) * w;
      }
      if (SWING114.on && !st) {
        const a0 = SWING114.surgeT[0] * S.stepT, a1 = S.hitAt - SWING114.surgeT[1] * S.strikeScale;
        if (t > a0 && t < a1) target.hipsZ += SWING114.surge * (0.5 + 0.5 * this.swingCharge) * Math.sin(Math.PI * (t - a0) / (a1 - a0));
      }
      if (SWING50.on) this.swingPose50(target, t, S);
      this.head50(target, t >= S.hold ? 1 - smooth(clamp01((t - S.hold) / (S.end - S.hold))) : 1);
      if (t >= S.strikeEnd && target.handRY < 0.8 && !p114) target.handRX = Math.min(target.handRX, this.bladeFloorHandRX(target, SLASH102.on && !st ? SLASH102.floorClear : SLASH_BODY.floorClear));
      poseRate = t < S.followEnd ? 60 : 20;
      if (!this.hitDone && t >= S.hitAt) {
        this.hitDone = true;
        snap102 = SLASH102.on;
        const F = this.feel, c = this.swingCharge;
        const p5 = this.plunge295; this.plunge295 = null;
        ev.push({ type: 'hitCheck', charge: c, reach: WEAPONS[this.weaponId].reach + (p5 ? TREE295.plunge.reach : 0), chain: this.chainN,
          dmgMul: (st ? st.dmgMul : 1) * (p5 ? p5.mul : 1), hitstopMul: F.hitstopMul * (st ? st.hitstopMul : 1),
          hitstopAdd: F.hitstopAdd * (0.4 + 0.6 * c), shake: F.shake, push: F.push, above295: p5 ? p5.h : 0 });
      }
      if (!this.slammed && t >= S.slamAt && (st ? st.slam : this.swingCharge >= 0.5)) { this.slammed = true; ev.push({ type: 'slam', charge: Math.max(0.5, fx) }); }
      ev.push({ type: 'trail', active: t > S.strikeStart - 0.02 && t < S.followEnd + 0.05, strength: 0.4 + fx * 0.45, look: this.trailLook });
      const c258 = this.cut258 > 0 ? this.cut258 : 0;
      if (t > S.dodgeCancel - c258 && input.dodge && this.st >= 20) this.startDodge(wish, hasMove, ctx);
      else if (t >= S.lock - c258 && (hasMove || input.attack)) { this.state = 'move'; this.t = 0; }
      else if (t >= S.end) { this.state = 'move'; this.t = 0; }
      }
    }
    if (s === 'dodge') {
      const T = DODGE_T;
      const k = clamp01(this.t / T);
      const spd = (DODGE_DIST / T) * 2 * (1 - k) * (k < 0.8 ? 1 : 0.6);
      this.vel.copy(this.dodgeDir).multiplyScalar(spd);
      const p55 = DODGE55.on && this.d55?.kind === 'dodge' && !!this.gJl;
      if (p55) { target = DODGE125.on ? this.dodgePose125(this.t) : this.dodgePose55(this.t); poseRate = 40; }
      else {
        const roll = easeOut(clamp01(this.t / 0.42));
        target = this.carryArm({ ...IDLE, hipsY: -0.55 * Math.sin(Math.PI * clamp01(this.t / 0.45)), hipsRX: roll * Math.PI * 2, torsoX: 0.6, headX: 0.4,
          armLX: -1.0, legLX: -1.2, legRX: -1.0 });
        poseRate = 30;
      }
      if (this.t >= T) { if (p55) this.handOff55(); this.state = 'move'; this.t = 0; }
    }
    if (s === 'hurt') {
      this.vel.copy(this.knock).multiplyScalar(Math.exp(-8 * this.t));
      const [t0, t1] = STAGGER_T;
      const p55 = DODGE55.on && this.d55?.kind === 'hurt' && !!this.gJl;
      if (p55) { target = DODGE125.on ? this.hurtPose125(this.t) : this.hurtPose55(this.t); poseRate = 40; }
      else {
        target = this.carryArm(this.t < t0 ? { ...STAGGER } : lerpPose(STAGGER, IDLE, smooth(clamp01((this.t - t0) / (t1 - t0)))));
        poseRate = this.t < t0 ? 22 : 12;
      }
      if (this.t > t1) { if (p55) this.handOff55(); this.state = 'move'; this.t = 0; }
    }
    if (s === 'down' || s === 'dead') {
      const D = DODGE55.on ? { ...DOWN, ...DODGE55.down.time } : DOWN, t = this.t, dead = s === 'dead';
      const back = this.forward().negate();
      this.vel.copy(this.knock).multiplyScalar(this.throwSpeed(t));
      const ramp = (v, a, b) => smooth(clamp01((v - a) / (b - a)));
      const tp = ROLL131.on && DODGE125.on && !dead ? this.getUpT131(t, D) : t;
      this.tp131 = tp;
      this.D136 = D;
      poseRate = 40;
      if (t < D.fold) target = lerpPose(this.fallFrom || IDLE, FALL_FOLD, easeOut(t / D.fold));
      else if (t < D.air) target = lerpPose(FALL_FOLD, FALL_AIR, smooth((t - D.fold) / (D.air - D.fold)));
      else if (t < D.land) { const u = (t - D.air) / (D.land - D.air); target = lerpPose(FALL_AIR, FALL_LAND, u * u); }
      if (t < D.land) target.hipsY += D.liftH * Math.sin(Math.PI * t / D.land);
      else if (t < D.land + D.settle) {
        target = lerpPose(FALL_LAND, DOWN_LIE, smooth((t - D.land) / D.settle));
        target.hipsY += D.bounce * Math.sin(Math.PI * clamp01((t - D.land) / D.bounceT));
        poseRate = 30;
      } else if (dead || tp < D.lieEnd) {
        target = { ...DOWN_LIE };
        if (dead) target.headX = -0.3;
        else target.headX += 0.4 * ramp(tp, D.lieEnd - (D.headLift ?? 0.2), D.lieEnd);
        poseRate = 12;
      } else if (tp < D.kneelAt) {
        const u = (tp - D.lieEnd) / (D.kneelAt - D.lieEnd);
        target = u < 0.45 ? lerpPose(DOWN_LIE, DOWN_SIT, smooth(u / 0.45)) : lerpPose(DOWN_SIT, DOWN_KNEEL, smooth((u - 0.45) / 0.55));
        target.headX = u < 0.45 ? 0.3 + (DOWN_SIT.headX - 0.3) * smooth(u / 0.45) : target.headX;
        target.handRY = DOWN_LIE.handRY + (Math.PI / 2 - DOWN_LIE.handRY) * ramp(u, 0, 0.25) - (Math.PI / 2) * ramp(u, 0.5, 1);
        target.handRX = DOWN_LIE.handRX + (this.braceHandRX(target, D.braceClear) - DOWN_LIE.handRX) * ramp(u, 0.1, 0.45);
        poseRate = 14;
      } else if (tp < D.riseAt) {
        target = { ...DOWN_KNEEL, hipsY: DOWN_KNEEL.hipsY - 0.025 * Math.sin(Math.PI * (tp - D.kneelAt) / (D.riseAt - D.kneelAt)) };
        target.handRX = this.braceHandRX(target, D.braceClear);
        poseRate = 16;
      } else {
        const lu = clamp01((tp - D.riseAt) / (D.end - D.riseAt)), u = smooth(lu);
        const kb = { ...DOWN_KNEEL };
        kb.handRX = this.braceHandRX(kb, D.braceClear);
        target = lerpPose(kb, CARRY, u);
        const w = smooth(clamp01((u - 0.6) / 0.4));
        target.handRY = CARRY.handRY * w;
        const h0 = Math.min(kb.handRX, this.braceHandRX(target, D.liftClear));
        target.handRX = h0 + (this.carryHandRX(target) - h0) * w;
        poseRate = 16;
      }
      if (!dead && t >= D.land + D.settle && t >= D.lieEnd && t >= D.kneelAt && t >= D.riseAt) {
        const lu = clamp01((t - D.riseAt) / (D.end - D.riseAt));
        this.vel.addScaledVector(back, -(D.riseFwd / (D.end - D.riseAt)) * 6 * lu * (1 - lu));
      }
      if (DODGE125.on && dead && !this.heavy125) {
        if (DODGE55.on) this.downOverlay55(target, t, D, dead);
        this.downOverlay125(target, Math.max(D.land, t - (DODGE125.dead.toppleEnd - D.land)), D, dead);
        target = this.deadPose125(t, D, target); poseRate = 30;
      } else {
        if (DODGE55.on) this.downOverlay55(target, tp, D, dead);
        if (DODGE125.on) this.downOverlay125(target, tp, D, dead);
      }
      if (!this.landed && t >= D.land) { this.landed = true; ev.push({ type: 'downLand', pos: this.pos.clone(), dir: back.clone() }); }
      if (t >= D.land && t < D.land + D.slide) {
        this.slideDustT -= dt;
        if (this.slideDustT <= 0) { this.slideDustT = D.dustEvery; ev.push({ type: 'downSlide', pos: this.pos.clone(), dir: back.clone(), k: 1 - (t - D.land) / D.slide }); }
      }
      if (!dead && !this.kneeled && t >= D.kneelAt - 0.04) {
        this.kneeled = true;
        const k = this.pos.clone().addScaledVector(back, 0.4);
        ev.push({ type: 'downKneel', pos: k, dir: back.clone() });
      }
      if (!dead && t >= D.techFrom && t < D.riseAt && input.dodge && this.st >= D.techSt) {
        this.state = 'tech'; this.t = 0; this.techDir = back.clone(); this.techRX = this.pose.hipsRX;
        this.st -= 22 * FX229.st * WALK307.st; this.stDelay = 0.7;
        ctx.sfx.dodge();
        ev.push({ type: 'tech' });
      } else if (!dead && t >= D.end) {
        this.state = 'move'; this.t = 0;
        if (PLANT136.on) this.handOff136();
      }
    }
    if (s === 'tech') {
      const D = DOWN, k = clamp01(this.t / D.techT);
      this.vel.copy(this.techDir).multiplyScalar((D.techDist / D.techT) * 2 * (1 - k));
      const rx = this.techRX + (-Math.PI * 2 - this.techRX) * easeOut(k);
      const open = smooth(clamp01((k - 0.65) / 0.35));
      target = this.carryArm({ ...IDLE, hipsRX: rx, torsoX: 0.7 * (1 - open) + 0.05 * open, headX: 0.4 * (1 - open),
        armLX: -1.0 * (1 - open), legLX: -1.3 * (1 - open), legRX: -1.1 * (1 - open) });
      const hH = Math.max(0.22, 0.15 + 0.6 * Math.max(0, -Math.cos(rx + target.torsoX)));
      target.hipsY = hH + (LEG - hH) * open - LEG;
      poseRate = 30;
      if (this.t >= D.techT) { this.state = 'move'; this.t = 0; this.invuln = Math.min(this.invuln, D.techInvuln); }
    }
    if (s === 'gather') {
      const g = this.gather, GT = g.T || GATHER, t = this.t, R = g.rare ? GT.rareHold : 0;
      if (t < GT.kneel) { const u = t / GT.kneel; this.vel.copy(this.forward()).multiplyScalar((g.shift / GT.kneel) * 6 * u * (1 - u)); }
      else this.vel.multiplyScalar(Math.exp(-20 * dt));
      const stand = GT.stand + R, end = GT.end + R;
      if (t < stand) {
        target = this.gatherPose(t);
        poseRate = t < GT.kneel ? 16 : 30;
      } else {
        if (!g.rise) g.rise = this.gatherPose(stand);
        const kb = g.rise, u = smooth(clamp01((t - stand) / (end - stand)));
        target = lerpPose(kb, CARRY, u);
        const w = smooth(clamp01((u - 0.6) / 0.4));
        target.handRY = CARRY.handRY * w;
        const h0 = Math.min(kb.handRX, this.braceHandRX(target, DOWN.liftClear));
        target.handRX = h0 + (this.carryHandRX(target) - h0) * w;
        poseRate = 16;
      }
      if (!g.kneeled && t >= GT.kneel * 0.85) { g.kneeled = true; ev.push({ type: 'gatherKneel', pos: this.pos.clone().addScaledVector(this.forward(), -0.35) }); }
      const n = g.hide ? Math.min(2, GT.strokes.length) : GT.strokes.length;
      if (g.bites < n && t >= GT.strokes[g.bites] + GT.strokeLen * GT.strokeBite) { ev.push({ type: 'gatherStroke', i: g.bites, n }); g.bites++; }
      if (g.rare && !g.glinted && t >= (g.hide ? GT.hideLift : GT.take)) { g.glinted = true; ev.push({ type: 'gatherGlint' }); }
      if (!g.took && t >= (g.hide ? GT.hideLift : GT.take) + R) {
        g.took = true;
        ev.push({ type: 'gatherTake', fly: g.hide ? GT.hideTie - GT.hideLift + 0.06 : GT.fly });
      }
      if (g.hide && !g.tied && t >= GT.hideTie + R) { g.tied = true; ev.push({ type: 'gatherTie' }); }
      if (input.dodge && this.st >= 20) this.startDodge(wish, hasMove, ctx);
      else if (t > GT.cancelAfter && (hasMove || (input.attack && this.attackReady !== false))) { this.state = 'move'; this.t = 0; }
      else if (t >= (g.hurry ? Math.min(end, GT.hurryEnd + R) : end)) { this.state = 'move'; this.t = 0; this.gatherExit = 'done'; }
      this.gatherFit = 1;
    } else if (this.gatherFit > 0) this.gatherFit = Math.max(0, this.gatherFit - dt / GATHER.legFitFade);
    if (s === 'pick') {
      this.vel.multiplyScalar(Math.exp(-15 * dt));
      const k = Math.sin(Math.PI * clamp01(this.t / 0.5));
      const c = { ...CARRY, handRX: this.carryHandRX(CARRY) };
      target = lerpPose(c, { ...c, hipsY: -0.4, torsoX: 0.8, headX: 0.3, armLX: -1.1, legLX: -0.9, legRX: 0.5 }, k);
      if (this.t > 0.5) { this.state = 'move'; this.t = 0; }
    }
    if (s === 'forge') {
      this.vel.multiplyScalar(Math.exp(-15 * dt));
      const F5 = this.f58;
      if (F5 && F5.face != null) {
        let d = F5.face - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
        this.facing += Math.sign(d) * Math.min(Math.abs(d), FORGE58_POSE.turnRate * dt);
      }
      const r = this.forgePose58();
      target = r.pose; poseRate = r.rate;
    }
    if (s === 'fish223' || s === 'eat223') {
      this.vel.multiplyScalar(Math.exp(-15 * dt));
      const F3 = this.f223;
      if (F3 && Number.isFinite(F3.face)) {
        let d = F3.face - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
        this.facing += Math.sign(d) * Math.min(Math.abs(d), 6 * dt);
      }
      target = this.pose223(s, F3); poseRate = s === 'eat223' ? 12 : F3 && F3.jerk > 0.05 ? 30 : 10;
      if (s === 'fish223') this.gatherFit = 1;
      if (input.dodge && this.st >= 20) { if (F3) F3.exit = 'dodge'; this.startDodge(wish, hasMove, ctx); }
      else if (s === 'fish223' && hasMove && this.t > 0.2) { if (F3) F3.exit = 'move'; this.state = 'move'; this.t = 0; }
      else if (s === 'eat223' && (!F3 || this.t >= F3.dur)) { if (F3) F3.exit = 'done'; this.state = 'move'; this.t = 0; }
      this.attackReady = false;
    }
    if (s === 'vert' && VERT238.on) { target = vertPose238(this, dt, input, wish, hasMove, ctx, ev, CARRY); poseRate = this.v238.rate; }
    if (s === 'rope241' && ROPE241.on) { target = ropePose241(this, dt, input, ctx, ev, CARRY, heightAtW); poseRate = this.r241.rate; this.attackReady = false; }
    if (s === 'ride238') {
      this.vel.set(0, 0, 0);
      const R = this.ride238;
      if (R && Number.isFinite(R.yaw)) this.facing = R.yaw;
      target = this.ridePose238(R); poseRate = 12;
      this.attackReady = false;
    }
    if (!input.attack) this.attackReady = true;
    if (this.f239) fairTick239(this.f239, dt);
    this.stDelay -= dt;
    if (this.stDelay <= 0) this.st = Math.min(this.maxSt, this.st + (this.state === 'swim' ? SWIM238.regen : 24) * REST319.k * dt);
    this.st = Math.max(0, this.st);
    const px = this.pos.x, pz = this.pos.z, py238 = this.pos.y;
    if (VERT238.on) vertPreMove238(this);
    this.pos.addScaledVector(this.vel, dt);
    resolveCircle(this.pos, 0.38, ctx.colliders);
    if (ctx.bodies) resolveCircle(this.pos, 0.38, ctx.bodies);
    if (ctx.capsule && capsulePush(this.pos, SEP.hunterR, ctx.capsule, ctx.capsuleOpt || {}) < 0) {
      const q = this.pos.clone(); resolveCircle(q, 0.38, ctx.colliders, true); this.pos.x = q.x; this.pos.z = q.z;
    }
    if (ctx.flow && this.state === 'move') this.flowAround100(dt, ctx, px, pz);
    const afloat238 = (SWIM238.on && (this.state === 'swim' || (this.sw238 && this.sw238.climb > 0))) || this.state === 'ride238' || this.drop238 > 0
      || (ROPE241.on && this.state === 'rope241');
    if (VERT238.on && !afloat238) {
      vertAfter238(this, dt, px, pz, py238, ctx, ev, heightAtW);
      if (WADE65.target === this.pos && WADE65.last) WADE65.last.copy(this.pos);
    } else {
      this.pos.y = heightAt(this.pos.x, this.pos.z);
      if (VERT238.on) { VRC238.free = false; VRC238.standY = NaN; VRC238.dropOK = false; if (this.v238) { this.v238.air = false; this.v238.vy = 0; } }
    }
    if (SWIM238.on) this.swimY238(dt);
    if (this.state === 'ride238' && this.ride238) this.seat238();
    else if (this.drop238 > 0 && Number.isFinite(this.drop238)) {
      this.drop238v = (Number.isFinite(this.drop238v) ? this.drop238v : 0) + 9.8 * dt;
      this.drop238 = Math.max(0, this.drop238 - this.drop238v * dt);
      this.pos.y += this.drop238;
    }
    if (ROPE241.on && (this.state === 'rope241' || (this.r241 && this.r241.phase === 'done' && this.r241.t === 0))) {
      if (this.state === 'rope241') ropeAfter241(this, dt, px, pz, py238, ev, heightAtW);
      if (WADE65.target === this.pos && WADE65.last) WADE65.last.copy(this.pos);
    }
    if (afloat238 && VERT238.on && this.v238 && Number.isFinite(this.pos.y)) this.v238.y = this.pos.y;
    this.frameTravel = (this.pos.x - px) * Math.sin(this.facing) + (this.pos.z - pz) * Math.cos(this.facing);
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    if (this.state === 'move') {
      const sp = this.speed;
      const prev = this.runPhase;
      this.runPhase += dt * (4 + sp * 1.55);
      const gaitOn = HUNTER_GAIT.on;
      if (!gaitOn && Math.floor(prev / Math.PI) !== Math.floor(this.runPhase / Math.PI) && sp > 0.8) ctx.sfx.step(0.05 + sp * 0.012);
      const a = Math.min(1, sp / 5);
      const ph = Math.sin(this.runPhase);
      const al = a * (1 - this.plant);
      const carry = target === IDLE;
      if (carry) target = { ...CARRY };
      this.gCarry = carry;
      if (gaitOn) {
        target.torsoX += 0.16 * a;
        target.hipsY += Math.sin(this.t * 2.2) * 0.008;
      } else {
        target.legLX += ph * 0.85 * al;
        target.legRX -= ph * 0.85 * al;
        target.armLX -= ph * 0.65 * a;
        target.armRX += ph * (carry ? 0.1 : 0.25) * a;
        target.torsoX += 0.16 * a;
        target.hipsY += -Math.abs(Math.cos(this.runPhase)) * 0.07 * a + Math.sin(this.t * 2.2) * 0.008;
        target.hipsRY += ph * 0.12 * a;
        target.torsoY -= ph * 0.15 * a;
      }
      if (carry) target.handRX = this.carryHandRX(target);
      const wt239 = carry && this.v238 ? wallTouch239(this.v238.w239) : 0;
      if (wt239 > 0) { target.armLX += (-1.75 - target.armLX) * wt239; target.armLZ += (-0.12 - target.armLZ) * wt239; target.torsoX += 0.1 * wt239; target.headX -= 0.38 * wt239; }
      if (this.sw238 && this.sw238.climb > 0) { this.climbPose238(target); this.vel.multiplyScalar(0.55); }
    }
    this.gaitStep(dt, ctx, wish, hasMove);
    const k = snap102 ? 1 : 1 - Math.exp(-poseRate * dt);
    for (const key of KEYS) {
      let v = this.pose[key] + (target[key] - this.pose[key]) * k;
      if (key === 'hipsRX' && this.state !== 'dodge' && this.state !== 'tech' && Math.abs(this.pose[key]) > 3) v = 0;
      this.pose[key] = v;
    }
    if (this.state === 'dodge' || this.state === 'tech') this.pose.hipsRX = target.hipsRX;
    this.legLayer(dt);
    this.legs55(dt);
    if (VERT238.on && this.state === 'vert') vertLegs238(this, dt);
    if (ROPE241.on && this.state === 'rope241') ropeLegs241(this, dt);
    if (DODGE55.on && (this.state === 'down' || this.state === 'dead')) {
      const O = this.out, fit = this.groundFit55(O);
      O.legLS = Math.min(O.legLS ?? 1, fit(0, O.legLX, O.legLZ));
      O.legRS = Math.min(O.legRS ?? 1, fit(1, O.legRX, O.legRZ));
      if (DODGE125.on && this.lie125 > 0 && Number.isFinite(this.lie125)) O.legLS = Math.min(O.legLS, 1 - (1 - DODGE125.down.kneeS) * this.lie125);
    } else if (this.state === 'down' || this.state === 'dead' || this.state === 'tech') {
      const O = this.out, hipH = LEG + O.hipsY;
      const fit = (rx, rz) => { const c = Math.cos(O.hipsRX + rx) * Math.cos(rz); return c > 0.05 ? Math.max(DOWN.legMin, Math.min(1, (hipH - DOWN.footClear) / (LEG * c))) : 1; };
      O.legLS = Math.min(O.legLS ?? 1, fit(O.legLX, O.legLZ));
      O.legRS = Math.min(O.legRS ?? 1, fit(O.legRX, O.legRZ));
    } else if (this.gatherFit > 0) {
      const O = this.out, hipH = LEG + O.hipsY, w = this.gatherFit;
      const fit = (rx, rz) => { const c = Math.cos(O.hipsRX + rx) * Math.cos(rz); return c > 0.05 ? Math.max(DOWN.legMin, Math.min(1, (hipH - DOWN.footClear) / (LEG * c))) : 1; };
      O.legLS = Math.min(O.legLS ?? 1, 1 + (fit(O.legLX, O.legLZ) - 1) * w);
      O.legRS = Math.min(O.legRS ?? 1, 1 + (fit(O.legRX, O.legRZ) - 1) * w);
    }
    if (PLANT136.on || this.u136) this.getUp136(dt);
    if (this.state === 'swim') this.swimOut238();
    if (this.state === 'ride238') this.rideLegs238();
    this.back239((MOVE239.on && this.state === 'ride238' && this.t > MOVE239.back.after) || (TREE295.on && this.state === 'vert' && !!this.v238 && (this.v238.phase === 'climb' || (this.v238.phase === 'mantle' && this.v238.m.fromClimb))));
    this.applyPose();
    this.root.rotation.y = this.facing;
    this.edge221Step(dt);
    this.floor114(dt);
    this.track50(dt);
    this.drape68Step(dt);
    this.gear79Step(dt);
    const glow = this.state === 'charge' ? this.charge : this.state === 'swing' && this.t < 0.3 ? this.swingCharge * (1 - this.t / 0.3) : 0;
    const gk = this.state === 'swing' ? SWING_GLOW : 3;
    const hot = this.state === 'charge' || this.state === 'swing';
    this.emberHeat += ((hot ? 1 : 0) - this.emberHeat) * (1 - Math.exp(-(hot ? EMBER_HEAT_RATE[0] : EMBER_HEAT_RATE[1]) * dt));
    const rest = EMBER_IDLE_K + (1 - EMBER_IDLE_K) * this.emberHeat;
    for (const e of this.weapon.edges) {
      e.emissiveIntensity = e.userData.base * rest + glow * gk + (this.chargedFull && this.state === 'charge' ? Math.sin(this.t * 30) * 0.8 + 0.8 : 0)
        + this.revealGlow;
      if (e.userData.heatU) e.userData.heatU.value = this.emberHeat;
    }
    this.glow.intensity = this.weapon.idleLight * (EMBER_IDLE_LIGHT_K + (1 - EMBER_IDLE_LIGHT_K) * this.emberHeat) + glow * (this.state === 'swing' ? SWING_LIGHT : 3) + (this.chargedFull && this.state === 'charge' ? 2 : 0)
      + this.revealGlow * 0.8 + (this.heat58 || 0) * FORGE58_POSE.heatLight;
    this.glow.position.y = this.weapon.length * 0.7;
    this.updateMarks(dt);
    return ev;
  }
  edge221Step(dt) {
    const W = this.weapon, E = this.e221;
    if (!W || !E || !Number.isFinite(W.roll221)) return;
    const S = this.sw, st = this.state === 'swing' ? this.chainStep : null;
    const c222 = this.carry222(W);
    let want = W.roll221 + c222;
    if (EDGE221.on && st && st.kind === 'sweep' && S && Number.isFinite(this.swT) && this.swT < (this.chainQueued ? S.followEnd : S.hold)) want += EDGE221.sweep;
    const cur = Number.isFinite(W.mesh.rotation.y) ? W.mesh.rotation.y : W.roll221;
    const k = dt > 0 ? 1 - Math.exp(-(c222 !== 0 ? CARRY222.rateIn : EDGE221.rate) * dt) : 0;
    const nr = cur + (want - cur) * k;
    W.mesh.rotation.y = Number.isFinite(nr) ? nr : W.roll221;
    if (this.state !== 'swing' || !S || !Number.isFinite(W.edge221) || !Number.isFinite(this.swT)) { E.has = false; return; }
    this.bladePoints(_b221, _t221);
    if (E.serial !== this.swingSerial) {
      E.i = (E.i + 1) % E.recs.length;
      const r = E.recs[E.i];
      r.serial = this.swingSerial; r.id = this.weaponId; r.kind = this.chainStep ? this.chainStep.kind : this.swingCharge >= 0.9 ? 'full' : 'light';
      r.charge = this.swingCharge || 0; r.hit = null; r.hitSpeed = 0; r.sum = 0; r.w = 0; r.min = 1;
      E.serial = this.swingSerial; E.has = false;
    }
    if (E.has && dt > 0) {
      const r = E.recs[E.i], a = W.edge221 - W.mesh.rotation.y;
      _e221.set(Math.cos(a), 0, Math.sin(a)).transformDirection(this.socket.matrixWorld);
      _v221.subVectors(_t221, E.prev); _a221.subVectors(_t221, _b221);
      const al = _a221.length(), vd = al > 1e-6 ? _v221.dot(_a221) / al : 0;
      const sp = Math.sqrt(Math.max(0, _v221.lengthSq() - vd * vd)) / dt;
      if (Number.isFinite(sp) && sp > 0.5) {
        const lead = edgeLead221(_e221.x, _e221.y, _e221.z, _v221.x, _v221.y, _v221.z, _a221.x, _a221.y, _a221.z);
        if (this.swT >= S.strikeStart && this.swT <= S.followEnd) { r.sum += lead * sp; r.w += sp; if (sp > 3) r.min = Math.min(r.min, lead); }
        if (r.hit === null && this.hitDone) { r.hit = lead; r.hitSpeed = sp; }
      }
    }
    E.prev.copy(_t221); E.has = true;
  }
  carry222(w) {
    if (!CARRY222.on || !EDGE221.on || !w || !Number.isFinite(w.edge221) || !Number.isFinite(w.roll221)) return 0;
    if (this.state === 'charge' || this.state === 'swing') return 0;
    const d = EDGE221.ang - CARRY222.face, r = Math.atan2(Math.sin(d), Math.cos(d)) * CARRY222.flat;
    return Number.isFinite(r) ? r : 0;
  }
  edge221State() {
    const E = this.e221, r2 = (x) => (Number.isFinite(x) ? +x.toFixed(2) : null), deg = (x) => (Number.isFinite(x) ? Math.round((x * 180) / Math.PI) : null);
    const swings = [];
    for (let j = 1; j <= E.recs.length; j++) {
      const r = E.recs[(E.i + j) % E.recs.length];
      if (r.serial < 0) continue;
      swings.push({ id: r.id, kind: r.kind, hit: r2(r.hit), mean: r.w > 0 ? r2(r.sum / r.w) : null, min: r2(r.min), hitSpeed: r2(r.hitSpeed) });
    }
    const mount = {};
    for (const [id, w] of Object.entries(this.weapons)) mount[id] = { strip: deg(w.edge221), roll: deg(w.roll221) };
    return { on: !!EDGE221.on, ang: deg(EDGE221.ang), sweep: deg(EDGE221.sweep), swings, mount };
  }
  weight50() { return SWING50.weight[this.weaponId] ?? 1; }
  head50(P, k = 1) {
    if (!SWING50.on) { P.headY = -(P.hipsRY + P.torsoY) * HEAD_TRACK; return; }
    const S5 = SWING50;
    P.headY = -(P.hipsRY + P.torsoY) * (HEAD_TRACK + (S5.headTrack - HEAD_TRACK) * k);
    const want = S5.headPitch - P.torsoX - P.hipsRX;
    P.headX = Math.max(-0.5, Math.min(0.5, P.headX + (want - P.headX) * S5.headLevel * k));
  }
  floor114(dt) {
    const S = SWING114;
    if (TIP121.on) { this.lift114 = 0; this.tip121Step(dt); return; }
    if (DODGE125.on && this.state !== 'swing') { this.lift114 = 0; this.tip121Step(dt); return; }
    if (DODGE125.on && this.t121) { this.t121.c = 0; this.t121.z = 0; this.t121.lift = 0; }
    if (!this.p114 || this.state !== 'swing') { this.lift114 = 0; return; }
    this.bladePoints(_b114, _t114);
    const need = heightAt(_t114.x, _t114.z) + S.tipClear - _t114.y;
    let want = Math.max(0, Math.min(S.liftMax, need / S.lever));
    if (!Number.isFinite(want)) want = 0;
    const cur = Number.isFinite(this.lift114) ? this.lift114 : 0;
    this.lift114 = want >= cur ? want : cur + (want - cur) * (1 - Math.exp(-S.liftDecay * dt));
    if (!Number.isFinite(this.lift114)) this.lift114 = 0;
    if (this.lift114 > 1e-4) { this.out.armRX -= this.lift114; this.applyPose(); }
  }
  tip121Step(dt) {
    const T = TIP121, st = this.state, O = this.out, hull = this.weapon ? this.weapon.hull121 : null;
    const A = this.t121 || (this.t121 = { c: 0, z: 0, lift: 0, side: 0, sideZ: 0, tail: 0, live: 0, min: 0, low: 0, gx: 0, gz: 0, passes: 0, rx: NaN, ry: NaN,
      W: new Float32Array(MAX121 * 3), F: new Float32Array(MAX121) });
    if (!Number.isFinite(A.c)) A.c = 0;
    if (!Number.isFinite(A.z)) A.z = 0;
    if (!Number.isFinite(A.lift)) A.lift = 0;
    if (!Number.isFinite(A.tail)) A.tail = 0;
    let live = 0;
    if (!T.on) A.tail = 0;
    else if (st === 'swing' && this.p114 && this.sw) { live = smooth(clamp01((this.swT - this.sw.hitAt) / T.ramp)); A.tail = T.tail; }
    else if (st === 'move' && A.tail > 0) { live = Math.min(1, A.tail / T.tailFade); A.tail -= dt; }
    else A.tail = 0;
    if (!Number.isFinite(live)) live = 0;
    const live121 = live;
    A.clr = T.clear;
    if (DODGE125.on) {
      const B5 = DODGE125.blade, fall = st === 'down' || st === 'dead';
      const want = st === 'move' ? (this.gCarry ? 1 : 0) : st === 'dodge' || st === 'hurt' || st === 'tech' || fall ? 1 : 0;
      let w5 = Number.isFinite(A.w125) ? A.w125 : 0;
      w5 += (want - w5) * (1 - Math.exp(-(want > w5 ? B5.in : B5.out) * dt));
      A.w125 = Number.isFinite(w5) && w5 > 1e-3 ? w5 : 0;
      if (A.w125 > live) live = A.w125;
      if (fall && Number.isFinite(this.clr125)) A.clr = this.clr125;
    } else A.w125 = 0;
    const P6 = PLANT136.on && T.on;
    if (P6) {
      const B6 = PLANT136.blade, want6 = st === 'charge' || st === 'swing' ? 1 : 0;
      let w6 = Number.isFinite(A.w136) ? A.w136 : 0;
      if (want6) w6 = w6 > B6.again ? 1 : Math.max(w6, live);
      w6 += (want6 - w6) * (1 - Math.exp(-(want6 ? B6.in : B6.out) * dt));
      A.w136 = Number.isFinite(w6) && w6 > 1e-3 ? w6 : 0;
      if (A.w136 > live) {
        if (want6) A.clr = B6.clear + (T.clear - B6.clear) * live121;
        live = A.w136;
      }
    } else A.w136 = 0;
    A.live = live;
    let sag = DODGE125.on && st === 'dead' && Number.isFinite(A.sag) ? A.sag : 0;
    if (sag > 0) { O.armRX += sag; this.p.ArmR.rotation.x = O.armRX; }
    A.sag = sag;
    let wantC = 0, wantZ = 0, wantL = 0;
    if (live > 0 && hull) {
      const n = Math.min(MAX121, hull.length / 3), hand = this.p.HandR, arm = this.p.ArmR;
      this.root.updateMatrixWorld(true);
      let fmin = this.tipMeasure121(hull, n, A);
      if (DODGE125.on && st === 'dead' && this.lie125 > 0.6) {
        const M5 = DODGE125.dead, he = hand.matrixWorld.elements;
        const room = Math.min(fmin, he[13] - heightAt(he[12], he[14]) - M5.sagHand);
        if (room > 0.015) sag = Math.min(M5.sagMax, sag + M5.sagRate * dt * Math.min(1, room / 0.08));
        else if (room < 0) sag = Math.max(0, sag + room * 1.5);
        A.sag = Number.isFinite(sag) ? sag : 0;
      }
      A.passes = 0;
      if (fmin >= 0) { A.side = 0; A.sideZ = 0; }
      else {
        const lx = A.W[A.low * 3], lz = A.W[A.low * 3 + 2], e = 0.2;
        A.gx = Math.max(-1, Math.min(1, (heightAt(lx + e, lz) - heightAt(lx - e, lz)) / (2 * e))) || 0;
        A.gz = Math.max(-1, Math.min(1, (heightAt(lx, lz + e) - heightAt(lx, lz - e)) / (2 * e))) || 0;
        const capC = T.maxTurn * smooth(clamp01((Math.abs(Math.cos(O.handRY)) - T.axisFade[0]) / (T.axisFade[1] - T.axisFade[0])));
        if (P6) {
          const cy = Math.cos(O.handRY) >= 0 ? 1 : -1;
          if (A.side && A.cy136 !== cy) A.side = 0;
          A.cy136 = cy;
          if (!A.side && fmin < -1e-3 && capC > 1e-3) {
            const hm = hand.matrixWorld.elements, pm = hand.parent.matrixWorld.elements;
            const dn = this.tipHinge121(n, A, hm, pm, 0, -1), up = this.tipHinge121(n, A, hm, pm, 0, 1);
            const okD = -dn <= capC, okU = up <= capC;
            if (okD !== okU) A.side = okD ? -1 : 1;
            else if (!okD) {
              hand.rotation.x = O.handRX - capC; hand.updateMatrixWorld(true);
              const fD = this.tipMeasure121(hull, n, A);
              hand.rotation.x = O.handRX + capC; hand.updateMatrixWorld(true);
              const fU = this.tipMeasure121(hull, n, A);
              hand.rotation.x = O.handRX; hand.updateMatrixWorld(true);
              fmin = this.tipMeasure121(hull, n, A);
              A.side = fD > fU ? -1 : 1;
            }
          }
        }
        for (let it = 0; it < 3 && fmin < -1e-3 && capC > 1e-3; it++) {
          const d = this.tipHinge121(n, A, hand.matrixWorld.elements, hand.parent.matrixWorld.elements, 0, A.side);
          if (!(Math.abs(d) > 1e-5)) break;
          if (!A.side) A.side = d < 0 ? -1 : 1;
          const c1 = Math.max(-capC, Math.min(capC, wantC + d)), capped = c1 !== wantC + d;
          wantC = c1;
          hand.rotation.x = O.handRX + wantC; hand.updateMatrixWorld(true);
          fmin = this.tipMeasure121(hull, n, A);
          A.passes++;
          if (capped) break;
        }
        if (!(fmin < -3e-3)) A.sideZ = 0;
        for (let it = 0; it < 2 && fmin < -3e-3; it++) {
          const d = this.tipHinge121(n, A, arm.matrixWorld.elements, arm.matrixWorld.elements, 2, A.sideZ);
          if (!(Math.abs(d) > 1e-5)) break;
          if (!A.sideZ) A.sideZ = d < 0 ? -1 : 1;
          const z1 = Math.max(-T.spreadMax, Math.min(T.spreadMax, wantZ + d)), capped = z1 !== wantZ + d;
          wantZ = z1;
          arm.rotation.z = O.armRZ + wantZ; arm.updateMatrixWorld(true);
          fmin = this.tipMeasure121(hull, n, A);
          A.passes++;
          if (capped) break;
        }
        for (let it = 0; it < 2 && fmin < -3e-3 && wantL < T.liftMax; it++) {
          const d = this.tipHinge121(n, A, arm.matrixWorld.elements, arm.parent.matrixWorld.elements, 0, -1);
          if (!(d < -1e-5)) break;
          wantL = Math.min(T.liftMax, wantL - d);
          arm.rotation.x = O.armRX - wantL; arm.updateMatrixWorld(true);
          fmin = this.tipMeasure121(hull, n, A);
          A.passes++;
        }
        if (P6 && fmin < -PLANT136.blade.repick) { A.side = 0; A.sideZ = 0; }
      }
      A.min = fmin + A.clr;
      if (!Number.isFinite(wantC + wantZ + wantL)) { wantC = 0; wantZ = 0; wantL = 0; A.side = 0; A.sideZ = 0; }
      wantC *= live; wantZ *= live; wantL *= live;
      let step = T.rate * dt;
      if (P6 && (st === 'charge' || st === 'swing')) step = Math.max(step, PLANT136.blade.rate * dt);
      if (dt > 0 && Number.isFinite(A.rx + A.ry)) step = Math.max(step, T.follow * (Math.abs(O.handRX - A.rx) + Math.abs(O.handRY - A.ry)));
      A.rx = O.handRX; A.ry = O.handRY;
      const back = 1 - Math.exp(-T.liftDecay * dt);
      A.c += Math.max(-step, Math.min(step, wantC - A.c));
      A.z = Math.abs(wantZ) >= Math.abs(A.z) || wantZ * A.z < 0 ? A.z + Math.max(-step, Math.min(step, wantZ - A.z)) : A.z + (wantZ - A.z) * back;
      A.lift = wantL >= A.lift ? A.lift + Math.min(step, wantL - A.lift) : A.lift + (wantL - A.lift) * back;
    } else {
      const k = Math.exp(-T.decay * dt);
      A.c *= k; A.z *= k; A.lift *= k; A.side = 0; A.sideZ = 0; A.rx = NaN; A.ry = NaN;
      if (Math.abs(A.c) < 1e-4 && Math.abs(A.z) < 1e-4 && A.lift < 1e-4) { A.c = 0; A.z = 0; A.lift = 0; return; }
    }
    if (!Number.isFinite(A.c + A.z + A.lift)) { A.c = 0; A.z = 0; A.lift = 0; }
    O.handRX += A.c; O.armRZ += A.z; O.armRX -= A.lift;
    this.applyPose();
    this.p.ArmR.updateMatrixWorld(true);
  }
  tipMeasure121(hull, n, A) {
    const W = A.W, F = A.F, clear = Number.isFinite(A.clr) ? A.clr : TIP121.clear;
    let min = Infinity;
    A.low = 0;
    const Wp = this.weapon, dr = Wp && Number.isFinite(Wp.roll221) ? Wp.mesh.rotation.y - Wp.roll221 : 0;
    const rc = Number.isFinite(dr) ? Math.cos(dr) : 1, rs = Number.isFinite(dr) ? Math.sin(dr) : 0;
    for (let i = 0; i < n; i++) {
      const hx = hull[i * 3], hz = hull[i * 3 + 2];
      _v121.set(hx * rc + hz * rs, hull[i * 3 + 1], hz * rc - hx * rs);
      this.socket.localToWorld(_v121);
      W[i * 3] = _v121.x; W[i * 3 + 1] = _v121.y; W[i * 3 + 2] = _v121.z;
      let f = _v121.y - heightAt(_v121.x, _v121.z) - clear;
      if (!Number.isFinite(f)) f = 0;
      F[i] = f;
      if (f < min) { min = f; A.low = i; }
    }
    return min;
  }
  tipHinge121(n, A, pe, ae, col, dir) {
    let ax = ae[col * 4], ay = ae[col * 4 + 1], az = ae[col * 4 + 2];
    const al = Math.hypot(ax, ay, az);
    if (!(al > 1e-8)) return 0;
    ax /= al; ay /= al; az /= al;
    const nx = -A.gx, nz = -A.gz, na = nx * ax + ay + nz * az;
    const mx = az - nz * ay, my = nz * ax - nx * az, mz = nx * ay - ax;
    const cx = pe[12], cy = pe[13], cz = pe[14];
    const W = A.W, F = A.F;
    let dn = 0, up = 0, any = false;
    for (let i = 0; i < n; i++) {
      const f = F[i];
      if (f >= 0) continue;
      const ux = W[i * 3] - cx, uy = W[i * 3 + 1] - cy, uz = W[i * 3 + 2] - cz;
      const P = nx * ux + uy + nz * uz - na * (ax * ux + ay * uy + az * uz), Q = mx * ux + my * uy + mz * uz, R = Math.hypot(P, Q);
      if (!(R > 1e-5)) continue;
      const q = (P - f) / R, b = Math.atan2(Q, P), g = q >= 1 ? 0 : Math.acos(Math.max(-1, q));
      let lo = b + g, hi = b - g;
      lo -= Math.ceil(lo / TAU121) * TAU121;
      hi -= Math.floor(hi / TAU121) * TAU121;
      if (lo < dn) dn = lo;
      if (hi > up) up = hi;
      any = true;
    }
    if (!any || !Number.isFinite(dn + up)) return 0;
    if (!dir) dir = -dn <= up ? -1 : 1;
    return dir < 0 ? dn : up;
  }
  chargePose50(P, sc) {
    const S5 = SWING50, w = this.weight50();
    P.hipsY -= S5.chargeSink * sc * w;
    for (const k in S5.chargeDraw) P[k] += S5.chargeDraw[k] * sc * w;
    P.hipsY -= S5.chargeBreath[0] * (0.5 - 0.5 * Math.cos(2 * Math.PI * S5.chargeBreath[1] * this.t)) * sc;
  }
  swingPose50(P, t, S) {
    const S5 = SWING50, st = this.chainStep;
    const k = (0.5 + 0.5 * (st ? st.trailCharge : this.swingCharge)) * this.weight50();
    let o = 0;
    if (t >= S.strikeEnd && t < S.followEnd) o = easeOut(clamp01((t - S.strikeEnd) / (S.followEnd - S.strikeEnd)));
    else if (t >= S.followEnd && t < S.hold) o = 1 - S5.overBack * smooth(clamp01((t - S.followEnd) / Math.max(1e-3, S.hold - S.followEnd)));
    else if (t >= S.hold) o = (1 - S5.overBack) * (1 - smooth(clamp01((t - S.hold) / Math.max(1e-3, S.end - S.hold))));
    if (o > 0 && st?.kind !== 'sweep') for (const key in S5.over) P[key] += S5.over[key] * o * k;
    const lt = (t - S.stepT) / (S5.landT * S.strikeScale);
    if (lt > 0 && lt < 1) P.hipsY -= S5.landDip * k * Math.sin(Math.PI * lt);
  }
  legs50(dt, O, prevW) {
    const S5 = SWING50, st = this.state, f = this.facing, sf = Math.sin(f), cf = Math.cos(f), y0 = this.pos.y;
    const L2W = (lx, lz) => [this.pos.x + lx * cf + lz * sf, this.pos.z - lx * sf + lz * cf];
    const W2L = (x, z) => { const dx = x - this.pos.x, dz = z - this.pos.z; return [dx * cf - dz * sf, dx * sf + dz * cf]; };
    const sL = Math.sign(this.gHip.x + this.gJl[0].x) || -1;
    const restX = (i) => this.gHip.x + this.gJl[i].x, restZ = (i) => this.gHip.z + this.gJl[i].z;
    const stanceX = (i) => restX(i) + (i ? -sL * S5.width[1] : sL * S5.width[0]);
    const w5 = this.weight50();
    let A = this.f50;
    if (!A || !A.live) {
      A = this.f50 = { live: true, mode: null, serial: -1, shiftX: 0, trav: 0, plantAt: -1, slipMax: 0, drags: 0, heel: 0, heelMax: 0,
        feet: [0, 1].map((i) => ({ x: prevW[i][0], z: prevW[i][1], h: 0, step: null, lx: 0, lz: 0 })), settle: [true, true], frontAt: 0, pk: null };
    }
    const startStep = (F, T, lift, tgt, uOf = null) => {
      F.step = { sx: F.x, sz: F.z, h0: F.h + (F === A.feet[1] && !F.step ? A.heel : 0), u: 0, T: Math.max(1e-3, T), lift, tgt, uOf };
    };
    const t = st === 'swing' ? (this.swT ?? this.t) : this.t;
    if (st !== A.mode) {
      if (st === 'charge' || st === 'forge') {
        const g = this.g, gOk = g && g.active && g.w > 0.5;
        A.feet.forEach((F, i) => {
          if (gOk) { F.x = g.feet[i].x; F.z = g.feet[i].z; F.h = (g.feet[i].h || 0) * g.w; } else { F.x = prevW[i][0]; F.z = prevW[i][1]; F.h = 0; }
          F.step = null;
        });
        A.settle = [false, false]; A.frontAt = 0;
        A.order = A.feet[0].h > A.feet[1].h + 0.005 ? [0, 1] : [1, 0];
      } else if (st !== 'swing' && st !== 'move') {
        for (const F of A.feet) { [F.lx, F.lz] = W2L(F.x, F.z); F.step = null; F.h = 0; }
      } else if (st === 'move') for (const F of A.feet) { F.step = null; F.h = 0; [F.lx, F.lz] = W2L(F.x, F.z); }
      A.mode = st;
    }
    if (st === 'charge' || st === 'forge') {
      const tgt = (i) => () => L2W(stanceX(i), this.gHip.z + (i ? STANCE.back : STANCE.front));
      const need = (F, i) => { const [tx, tz] = tgt(i)(); return Math.hypot(F.x - tx, F.z - tz); };
      const [i0, i1] = A.order || [1, 0];
      if (!A.settle[i0]) {
        const F = A.feet[i0], d = need(F, i0);
        if (d > 0.04 || F.h > 0.005) startStep(F, S5.settleT[0], Math.min(STANCE.settleLift, d * 0.4 + 0.015), tgt(i0));
        A.settle[i0] = true; A.frontAt = F.step ? S5.settleT[1] : 0;
      }
      if (!A.settle[i1] && t >= A.frontAt && !A.feet[i0].step) {
        const F = A.feet[i1], d = need(F, i1);
        if (d > 0.04 || F.h > 0.005) startStep(F, S5.settleT[2], Math.min(STANCE.settleLift, d * 0.4 + 0.015), tgt(i1));
        A.settle[i1] = true;
      }
      if (A.settle[0] && A.settle[1] && !A.feet[0].step && !A.feet[1].step) {
        for (const i of [1, 0]) if (need(A.feet[i], i) > S5.restep) { startStep(A.feet[i], S5.restepT, S5.restepLift, tgt(i)); break; }
      }
    } else if (st === 'swing') {
      const W = this.sw;
      if (A.serial !== this.swingSerial) {
        A.serial = this.swingSerial; A.trav = 0; A.stepped = false; A.backStarted = false; A.recB = false; A.recF = false; A.plantAt = -1; A.heelMax = 0;
      }
      if (t >= 0) {
        A.trav += this.frameTravel || 0;
        if (!A.stepped) {
          A.stepped = true;
          const plan = (tt) => { const u = Math.min(1, Math.max(0, tt) / W.stepEnd); return this.lungeDist * (2 * u - u * u); };
          const tgtF = () => {
            const p = plan(this.swT), r = p > 1e-3 ? clamp01(A.trav / p) : 1;
            return L2W(stanceX(0), this.gHip.z + W.plant + (plan(W.stepT) - p) * r);
          };
          startStep(A.feet[0], W.stepT, W.stepLift, tgtF, () => clamp01((this.swT ?? 0) / W.stepT));
          const d = this.s50snap || 0; this.s50snap = 0;
          if (Math.abs(d) > S5.pivotMin) {
            const B = A.feet[1], fo = f - d, so = Math.sin(fo), co = Math.cos(fo), dx = B.x - this.pos.x, dz = B.z - this.pos.z;
            const lx = dx * co - dz * so, lz = dx * so + dz * co;
            startStep(B, W.stepT, S5.pivotLift, () => L2W(lx, lz));
          }
        }
        if (W.backStep > 0 && t >= W.stepT && t < W.hold && !A.backStarted) {
          A.backStarted = true;
          const B = A.feet[1], bx = B.x + sf * W.backStep, bz = B.z + cf * W.backStep;
          startStep(B, BACK_STEP_T, Math.min(0.06, W.backStep * 0.3), () => [bx, bz]);
        }
        if (t >= W.hold && !A.recB) { A.recB = true; startStep(A.feet[1], W.recover, W.stepLift * 0.7, () => L2W(restX(1), restZ(1))); }
        const fA = W.hold + S5.frontSettle[0] * (W.end - W.hold);
        if (t >= fA && A.recB && !A.recF && !A.feet[1].step) {
          A.recF = true;
          const F = A.feet[0], [tx, tz] = L2W(restX(0), restZ(0));
          if (Math.hypot(F.x - tx, F.z - tz) > 0.03) startStep(F, Math.max(0.08, (S5.frontSettle[1] - S5.frontSettle[0]) * (W.end - W.hold)), S5.recoverLift, () => L2W(restX(0), restZ(0)));
        }
      }
    } else if (st !== 'move' || !(this.g && this.g.active)) {
      for (const F of A.feet) [F.x, F.z] = L2W(F.lx, F.lz);
    }
    A.feet.forEach((F, i) => {
      const s = F.step;
      if (!s) return;
      s.u = s.uOf ? Math.max(s.u, s.uOf()) : Math.min(1, s.u + dt / s.T);
      const [tx, tz] = s.tgt(), e = smooth(s.u);
      F.x = s.sx + (tx - s.sx) * e; F.z = s.sz + (tz - s.sz) * e;
      F.h = s.h0 * (1 - s.u) + s.lift * Math.sin(Math.PI * s.u);
      if (s.u >= 1) { F.step = null; F.h = 0; if (i === 0 && st === 'swing' && A.plantAt < 0) A.plantAt = t; }
    });
    let sx = 0, rate = 25;
    if (st === 'charge') { sx = -sL * S5.shiftX[0] * smooth(this.charge) * w5; rate = 6; }
    else if (st === 'swing' && t >= 0) {
      const W = this.sw, k = smooth(clamp01(t / Math.max(1e-3, W.cs.hips[1])));
      const r = t >= W.hold ? 1 - smooth(clamp01((t - W.hold) / Math.max(1e-3, W.end - W.hold))) : 1;
      const c = this.chainStep ? this.chainStep.trailCharge : this.swingCharge;
      sx = sL * S5.shiftX[1] * (0.5 + 0.5 * c) * w5 * k * r;
    } else if (st === 'swing') sx = A.shiftX;
    A.shiftX += (sx - A.shiftX) * (1 - Math.exp(-rate * dt));
    const w = this.plant;
    O.hipsX = A.shiftX * w;
    const lzF = W2L(A.feet[0].x, A.feet[0].z)[1], lzB = W2L(A.feet[1].x, A.feet[1].z)[1];
    this.footF = lzF; this.footB = lzB;
    if (w < 1e-4) return;
    const poseH = LEG + O.hipsY, Lb = LEG * S5.backStretch;
    const legs = A.feet.map((F, i) => {
      const [jx, jz] = this.gaitJoint(i, O), [lx, lz] = W2L(F.x, F.z);
      const gH = Math.max(-0.4, Math.min(0.4, heightAt(F.x, F.z) - y0));
      return { F, i, jx, jz, dx: lx - jx, dz: lz - jz, gH, lift: F.h, planted: !F.step };
    });
    let H = poseH;
    for (const l of legs) {
      if (!l.planted) continue;
      const Lm = l.i ? Lb : LEG, d2 = l.dx * l.dx + l.dz * l.dz;
      const cap = l.gH + l.lift + (l.i ? S5.heelMax : 0) + Math.sqrt(Math.max(0, Lm * Lm - d2));
      H = Math.min(H, Math.max(cap, poseH - (l.i ? STANCE.sinkMax : S5.frontSink)));
    }
    A.heel = 0;
    for (const l of legs) {
      if (!l.planted) continue;
      const Lm = l.i ? Lb : LEG;
      if (l.i) {
        const d2 = l.dx * l.dx + l.dz * l.dz, need = d2 < Lm * Lm ? H - l.gH - Math.sqrt(Lm * Lm - d2) : S5.heelMax;
        const pose = S5.heelPose * clamp01((O.heel || 0) / 0.18) * clamp01(-l.dz / 0.3) * w5;
        A.heel = Math.max(0, Math.min(S5.heelMax, Math.max(need, pose)));
        l.lift += A.heel;
        A.heelMax = Math.max(A.heelMax, A.heel);
      }
      const vv = H - l.gH - l.lift, r2 = Lm * Lm - vv * vv, d2 = l.dx * l.dx + l.dz * l.dz;
      if (r2 > 0 && d2 > r2 + 1e-6) {
        const s = Math.sqrt(r2 / d2);
        l.dx *= s; l.dz *= s;
        [l.F.x, l.F.z] = L2W(l.jx + l.dx, l.jz + l.dz);
        A.drags++;
      }
    }
    O.heel = 0;
    for (const l of legs) {
      let roll = 0;
      if (PLANT136.on) {
        const R = PLANT136.stance, up = l.i && l.planted ? A.heel : 0;
        for (let it = 0; it < 2; it++) {
          const a = Math.atan2(-l.dz, Math.max(0.15, H - l.gH - l.lift - roll)), sa = Math.sin(a), tc = R.toe * Math.cos(a), hc = R.heel * Math.cos(a);
          const gT = Math.max(-0.4, Math.min(0.4, heightAt(l.F.x + sf * tc, l.F.z + cf * tc) - y0)) - l.gH;
          const gB = Math.max(-0.4, Math.min(0.4, heightAt(l.F.x - sf * hc, l.F.z - cf * hc) - y0)) - l.gH;
          roll = Math.max(0, Math.min(R.liftMax, Math.max(gT + R.toe * sa, gB - R.heel * sa) - up));
        }
        if (!Number.isFinite(roll)) roll = 0;
      }
      const v = Math.max(0.15, H - l.gH - l.lift - roll), len = Math.hypot(l.dx, v, l.dz);
      const S = Math.max(PLANT136.on ? PLANT136.stance.minScale : SWING114.on ? SWING114.minScale : STANCE.minScale, Math.min(l.i ? S5.backStretch : 1, len / LEG));
      const ax = Math.atan2(-l.dz, v), az = Math.asin(Math.max(-1, Math.min(1, l.dx / len)));
      if (l.i === 0) { O.legLX += (ax - O.legLX) * w; O.legLZ += (az - O.legLZ) * w; O.legLS = 1 + (S - 1) * w; }
      else { O.legRX += (ax - O.legRX) * w; O.legRZ += (az - O.legRZ) * w; O.legRS = 1 + (S - 1) * w; }
    }
    O.hipsY += (H - LEG - O.hipsY) * w;
    O.legY = -(O.hipsRY + O.hipTwist) * w;
    if (w > 0.99 && (st === 'charge' || st === 'swing')) {
      for (const l of legs) {
        if (!l.planted) continue;
        const [lx, lz] = this.gaitFootLocal(l.i, O), [wx, wz] = L2W(lx, lz);
        A.slipMax = Math.max(A.slipMax, Math.hypot(wx - l.F.x, wz - l.F.z));
      }
    }
  }
  track50(dt) {
    const A = this.f50;
    if (!A || !SWING50.on || this.state !== 'swing' || dt < 1e-5) return;
    const t = this.swT;
    if (t == null || t < 0) return;
    if (!A.pk || A.pk.serial !== this.swingSerial) {
      A.pk = { serial: this.swingSerial, weapon: this.weaponId, charge: this.swingCharge, chain: this.chainN || 0, hitAt: this.sw.hitAt,
        stepT: this.sw.stepT, prev: null, peaks: { hips: [0, 0], shoulders: [0, 0], arm: [0, 0], hand: [0, 0] } };
    }
    const P = this.pose, pk = A.pk;
    const v = { hips: P.hipsRY + P.hipTwist, shoulders: P.hipsRY + P.torsoY, arm: P.armRX, hand: P.armRX + P.handRX };
    if (pk.prev && t <= this.sw.strikeEnd + 0.03) {
      for (const k in v) { const s = Math.abs(v[k] - pk.prev[k]) / dt; if (s > pk.peaks[k][0]) pk.peaks[k] = [s, t]; }
    }
    pk.prev = v;
  }
  swing50Info() {
    const A = this.f50, r = (v, n = 1) => +(v || 0).toFixed(n), ms = (s) => Math.round((s || 0) * 1000);
    const out = { on: SWING50.on, state: this.state, weapon: this.weaponId, weight: this.weight50() };
    if (!A) return out;
    const sf = Math.sin(this.facing), cf = Math.cos(this.facing);
    out.feet = A.feet.map((F, i) => {
      const dx = F.x - this.pos.x, dz = F.z - this.pos.z;
      return { leg: i ? 'R back' : 'L front', planted: !F.step, ahead: r(dx * sf + dz * cf, 2), side: r(dx * cf - dz * sf, 2), liftCm: r(F.h * 100) };
    });
    out.heelCm = r(A.heel * 100); out.pelvisShiftCm = r(A.shiftX * 100);
    out.slipMaxCm = r(A.slipMax * 100); out.drags = A.drags; A.slipMax = 0;
    const p = A.pk;
    if (p) {
      const k = p.peaks, h = ms(k.hips[1]), s = ms(k.shoulders[1]), a = ms(k.arm[1]), b = ms(k.hand[1]);
      out.last = { weapon: p.weapon, charge: r(p.charge, 2), chain: p.chain, plantMs: A.plantAt >= 0 ? ms(A.plantAt) : null, stepTMs: ms(p.stepT), hitMs: ms(p.hitAt),
        peakMs: { hips: h, shoulders: s, arm: a, hand: b }, lagMs: { shouldersAfterHips: s - h, armAfterShoulders: a - s, handAfterArm: b - a },
        heelMaxCm: r(A.heelMax * 100) };
    }
    return out;
  }
  startDodge(wish, hasMove, ctx) {
    const feet55 = this.feetWorld55(this.out);
    const f125 = this.facing;
    this.state = 'dodge'; this.t = 0;
    this.dodge219 = 0;
    this.st -= 22 * FX229.st * WALK307.st; this.stDelay = 0.7;
    this.dodgeDir = hasMove ? wish.clone().normalize() : this.forward().negate();
    if (hasMove) this.facing = Math.atan2(this.dodgeDir.x, this.dodgeDir.z);
    else this.dodgeDir = this.forward().negate();
    this.charge = 0;
    ctx.sfx.dodge();
    this.d55 = null;
    if (feet55) {
      const dx = this.dodgeDir.x, dz = this.dodgeDir.z, sig = hasMove ? 1 : -1;
      const pr = feet55.map((F) => (F.x - this.pos.x) * dx + (F.z - this.pos.z) * dz), push = pr[0] <= pr[1] ? 0 : 1;
      this.d55 = { kind: 'dodge', sig, push, lead: 1 - push, trav: 0, y0: this.pose.hipsY, hand: null,
        feet: feet55.map((F, i) => ({ x: F.x, z: F.z, h: 0, planted: i === push, cap: i === push, w: 1, offT: i === push ? -1 : 0, onT: -1 })) };
      this.d55last = { kind: 'dodge', roll: sig > 0 ? 'forward' : 'backward', pushLeg: push ? 'R' : 'L', pushOffMs: null, leadPlantMs: null,
        trailPlantMs: null, lagMaxCm: 0, slipMaxCm: 0, drags: 0, handOffRestCm: null };
      let yaw0 = Math.atan2(Math.sin(f125 - this.facing), Math.cos(f125 - this.facing));
      if (!DODGE125.on || !Number.isFinite(yaw0)) yaw0 = 0;
      this.d55.yaw0 = yaw0;
      this.d55.feet[0].yaw = yaw0; this.d55.feet[1].yaw = yaw0;
      if (Number.isFinite(this.pose.hipsRY)) this.pose.hipsRY += yaw0;
    }
  }
  sL55() { return this.gJl ? (Math.sign(this.gHip.x + this.gJl[0].x) || -1) : -1; }
  feetWorld55(O, f = this.facing) {
    if (!this.gJl || !O) return null;
    const s = Math.sin(f), c = Math.cos(f);
    return [0, 1].map((i) => { const [lx, lz] = this.gaitFootLocal(i, O); return { x: this.pos.x + lx * c + lz * s, z: this.pos.z - lx * s + lz * c }; });
  }
  restWorld55(i, dz = 0) {
    const f = this.facing, s = Math.sin(f), c = Math.cos(f), lx = this.gHip.x + this.gJl[i].x, lz = this.gHip.z + this.gJl[i].z + dz;
    return [this.pos.x + lx * c + lz * s, this.pos.z - lx * s + lz * c];
  }
  handOff55() {
    const A = this.d55;
    if (!A || !A.feet || !this.gJl) return;
    A.hand = A.feet.map((F, i) => {
      if (F.planted) return { x: F.x, z: F.z };
      const [x, z] = this.restWorld55(i);
      return { x, z };
    });
    if (this.d55last) this.d55last.handOffRestCm = A.hand.map((F, i) => { const [x, z] = this.restWorld55(i); return +(Math.hypot(F.x - x, F.z - z) * 100).toFixed(1); });
  }
  dodgePose55(t) {
    const D = DODGE55.dodge, A = this.d55, sig = A.sig, sL = this.sL55(), T = DODGE_T, fw = sig > 0;
    const PUSH = { torsoX: fw ? D.pushLean : D.pushLean * 0.35, headX: fw ? -0.12 : 0.3, armLX: fw ? D.reach : 0.6, armLZ: -0.25, legLX: 0, legRX: 0 };
    const TUCK = { torsoX: D.tuck.torsoX, headX: D.tuck.headX, armLX: D.tuck.armLX, armLZ: -0.35, legLX: D.tuck.legX, legRX: D.tuck.legX * 0.9 };
    const LAND = { torsoX: D.landLean, headX: -0.12, armLX: fw ? -0.55 : -0.8, armLZ: -0.4, legLX: 0, legRX: 0 };
    const END = { torsoX: CARRY.torsoX, headX: 0, armLX: CARRY.armLX, armLZ: CARRY.armLZ, legLX: 0, legRX: 0 };
    const t1 = D.rollStart + 0.01, t2 = t1 + D.tuckT, t3 = D.landAt - D.reachT, t4 = D.landAt;
    let a = PUSH, b = PUSH, u = 0;
    if (t >= t1 && t < t2) { b = TUCK; u = smooth((t - t1) / (t2 - t1)); }
    else if (t >= t2 && t < t3) { a = TUCK; b = TUCK; }
    else if (t >= t3 && t < t4) { a = TUCK; b = LAND; u = smooth((t - t3) / (t4 - t3)); }
    else if (t >= t4) { a = LAND; b = END; u = smooth(clamp01((t - t4) / (T - t4))); }
    const rise = t >= t4 ? smooth(clamp01((t - t4) / (T - t4))) : 0;
    const P = { ...CARRY, hipsY: this.pose.hipsY, hipsZ: 0 };
    for (const k in a) P[k] = a[k] + (b[k] - a[k]) * u;
    const ru = clamp01((t - D.rollStart) / (D.rollEnd - D.rollStart)), bell = Math.sin(Math.PI * ru);
    P.hipsRX = sig * Math.PI * 2 * smooth(ru);
    P.torsoZ += -sL * D.shoulder * bell;
    P.hipsRY = -sL * D.shoulderYaw * bell;
    P.armRX = CARRY.armRX + D.bladeArmRX * (1 - rise);
    P.armRZ = D.bladeArmRZ + (CARRY.armRZ - D.bladeArmRZ) * rise;
    P.handRY = CARRY.handRY;
    const tight = this.carryHandRX({ ...P, hipsY: 0, torsoX: CARRY.torsoX });
    P.handRX = tight + (this.carryHandRX(P) - tight) * rise;
    return P;
  }
  hurtPose55(t) {
    const H5 = DODGE55.hurt, sd = this.d55.sd, hold = STAGGER_T[0], t1 = STAGGER_T[1];
    const back = 1 - smooth(clamp01((t - hold) / (t1 - hold)));
    const env = (t0, rise) => smooth(clamp01((t - t0) / rise)) * back;
    const eH = env(0, H5.headT), eT = env(H5.torsoLag, H5.snapT), eP = env(H5.hipsLag, H5.snapT * 1.4), eA = env(H5.torsoLag, H5.snapT);
    const catchF = Math.sin(Math.PI * clamp01((t - hold) / (t1 - hold)));
    const P = { ...CARRY };
    P.headX = H5.head * eH;
    P.torsoX = CARRY.torsoX + H5.torsoX * eT + H5.catchLean * catchF;
    P.torsoZ = CARRY.torsoZ + sd * H5.torsoZ * eT;
    P.torsoY = sd * H5.torsoY * eT;
    P.hipsZ = H5.hipsZ * eP; P.hipsRX = H5.hipsRX * eP; P.hipsY = H5.hipsY * eP;
    P.armLX = CARRY.armLX + H5.armLX * eA; P.armLZ = CARRY.armLZ + H5.armLZ * eA;
    P.armRZ = CARRY.armRZ + H5.armRZ * eA;
    P.handRX = this.carryHandRX(P);
    return P;
  }
  ballH125(O, wL, wR, S) {
    const B = DODGE125.body, a0 = O.hipsRX, a1 = a0 + O.torsoX, a2 = a1 + O.headX;
    const yT = B.torsoUp * Math.cos(a0), yC = yT + B.chest * Math.cos(a1), yH = yT + B.neck * Math.cos(a1) + B.head * Math.cos(a2);
    let H = Math.max(B.rHips, B.rChest - yC + B.tilt * Math.abs(O.torsoZ), B.rHead - yH);
    H = Math.max(H, (B.foot + LEG * S * Math.cos(a0 + O.legLX)) * wL, (B.foot + LEG * S * Math.cos(a0 + O.legRX)) * wR);
    return Number.isFinite(H) ? H : 0.5;
  }
  dodgePose125(t) {
    const D = DODGE55.dodge, N = DODGE125.dodge, A = this.d55, sig = A.sig, sL = this.sL55(), T = DODGE_T, fw = sig > 0;
    const P = D125_TMP.P;
    for (const k of KEYS) P[k] = CARRY[k];
    P.hipsY = this.pose.hipsY; P.hipsZ = 0;
    const t1 = N.rollT[0] + 0.01, t2 = t1 + D.tuckT, t3 = N.landAt - N.reachT, t4 = N.landAt;
    const wL = smooth(clamp01((t - t3) / (t4 - t3))), wT = smooth(clamp01((t - t1) / (t2 - t1))) * (1 - wL), wP = 1 - wT - wL;
    const rise = smooth(clamp01((t - t4) / (T - t4)));
    P.torsoX = (fw ? N.pushLean : 0.3) * wP + N.tuck.torsoX * wT + (0.6 + (N.endLean - 0.6) * rise) * wL;
    P.headX = (fw ? -0.25 : 0.3) * wP + N.tuck.headX * wT + (-0.3 + 0.15 * rise) * wL;
    P.armLX = (fw ? N.armL.reach : 0.6) * wP + N.armL.tuck * wT + (N.armL.land + (-0.2 - N.armL.land) * rise) * wL;
    P.armLZ = -0.25 * wP - 0.35 * wT + (N.armL.landZ + (-0.3 - N.armL.landZ) * rise) * wL;
    P.legLX = N.tuck.legX * wT; P.legRX = N.tuck.legX * 0.9 * wT;
    const ru = clamp01((t - N.rollT[0]) / (N.rollT[1] - N.rollT[0])), bell = Math.sin(Math.PI * ru);
    P.hipsRX = sig * Math.PI * 2 * smooth(ru);
    P.torsoZ += -sL * D.shoulder * bell;
    P.hipsRY = -sL * D.shoulderYaw * bell + (A.yaw0 || 0) * (1 - easeOut(clamp01(t / N.turnT)));
    const back = smooth(clamp01((t - t4 + 0.05) / (T - t4 + 0.03)));
    const hold = smooth(clamp01(t / N.bladeIn)) * (1 - back);
    P.handRY = CARRY.handRY + (N.bladeRY - CARRY.handRY) * hold;
    P.armRZ = CARRY.armRZ + (N.bladeRZ - CARRY.armRZ) * hold;
    P.armRX = CARRY.armRX + (N.bladeRX - CARRY.armRX) * hold;
    P.handRX = this.carryHandRX(P) * (1 - hold);
    for (const k of KEYS) if (!Number.isFinite(P[k])) P[k] = CARRY[k];
    return P;
  }
  hurtPose125(t) {
    const N = DODGE125.hurt, A = this.d55, t1 = STAGGER_T[1], P = D125_TMP.P;
    for (const k of KEYS) P[k] = CARRY[k];
    const yaw = (A.yaw0 || 0) * (1 - smooth(clamp01(t / N.turnT))), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const lean = lean125;
    const out = 1 - smooth(clamp01((t - 0.2) / (t1 - 0.2)));
    const e1 = smooth(clamp01(t / 0.05)) * out, eA = smooth(clamp01((t - N.armLag) / 0.07)) * out;
    const e2 = smooth(clamp01(t / N.sinkAt)) * (1 - smooth(clamp01((t - N.sinkAt) / (t1 - N.sinkAt))));
    const L1 = lean(t), Lh = lean(t - N.headLag) * N.head / N.fold;
    P.torsoX = CARRY.torsoX + L1 * cy;
    P.torsoZ = CARRY.torsoZ + L1 * sy;
    P.headX = Lh * cy;
    P.torsoY = -N.twist * sy * e1 + A.sd * 0.1 * cy * e1;
    P.hipsRY = yaw;
    P.hipsZ = N.hipsZ * e1; P.hipsRX = N.hipsRX * e1; P.hipsY = N.hipsY * e2;
    P.armLX = CARRY.armLX + N.armLX * eA; P.armLZ = CARRY.armLZ + N.armLZ * eA;
    P.armRZ = CARRY.armRZ + N.armRZ * eA;
    P.handRX = this.carryHandRX(P);
    const F = this.fallFrom, w0 = ROLL131.on && F ? 1 - smooth(clamp01(t / ROLL131.hurt.blendT)) : 0;
    if (w0 > 0) {
      for (const k of KEYS) {
        if (!Number.isFinite(F[k])) continue;
        const o = k === 'hipsRY' ? yaw : 0;
        P[k] += (F[k] + o - P[k]) * w0;
      }
    }
    for (const k of KEYS) if (!Number.isFinite(P[k])) P[k] = CARRY[k];
    return P;
  }
  getUpT131(t, D) {
    const G = ROLL131.getUp, a0 = D.land + D.settle;
    if (!(t > a0) || !(t < D.end) || !(D.lieEnd > a0)) return t;
    const r0 = Math.min(D.lieEnd, Math.max(a0 + 0.02, G.lieEnd)), r1 = Math.max(r0 + 0.1, Math.min(D.end - 0.1, G.kneelAt));
    const r2 = Math.max(r1 + 0.02, Math.min(D.end - 0.05, G.riseAt));
    const pS = D.lieEnd + 0.45 * (D.kneelAt - D.lieEnd), rS = Math.max(r0 + 0.05, Math.min(r1 - 0.05, G.sitAt));
    let tp = t;
    if (t < r0) tp = a0 + (t - a0) / (r0 - a0) * (D.lieEnd - a0);
    else if (t < rS) tp = D.lieEnd + (t - r0) / (rS - r0) * (pS - D.lieEnd);
    else if (t < r1) tp = pS + (t - rS) / (r1 - rS) * (D.kneelAt - pS);
    else if (t < r2) tp = D.kneelAt + (t - r1) / (r2 - r1) * (D.riseAt - D.kneelAt);
    else tp = D.riseAt + (t - r2) / (D.end - r2) * (D.end - D.riseAt);
    return Number.isFinite(tp) ? tp : t;
  }
  getUp136(dt) {
    const G = PLANT136.getUp, D = this.D136, st = this.state, O = this.out;
    const run = PLANT136.on && DODGE55.on && st === 'down' && !!this.gJl && !!D && Number.isFinite(this.tp131);
    let U = this.u136;
    if (!U) {
      if (!run) return;
      U = this.u136 = { w: 0, g: 0, key: null, planned: false, drop: 0,
        feet: [0, 1].map(() => ({ x: 0, z: 0, h: 0, sx: 0, sz: 0, h0: 0, px: 0, pz: 0, on: false, cap: false, ph: 0, roll: 0 })),
        hand: [{ x: 0, z: 0 }, { x: 0, z: 0 }] };
    }
    if (run && U.key !== this.fallFrom) { U.key = this.fallFrom; U.planned = false; U.w = 0; }
    let g = 0;
    if (run) {
      const tp = this.tp131, pS = D.lieEnd + 0.45 * (D.kneelAt - D.lieEnd);
      if (tp > D.lieEnd) {
        g = clamp01((tp - D.lieEnd) / (pS - D.lieEnd)) + clamp01((tp - pS) / (D.kneelAt - pS))
          + clamp01((tp - D.kneelAt) / (D.riseAt - D.kneelAt)) + clamp01((tp - D.riseAt) / (D.end - D.riseAt));
      }
      if (!Number.isFinite(g)) g = 0;
    }
    U.g = g;
    if (run && g > 0) U.w = smooth(clamp01(g / G.ikIn));
    else if (run || st === 'move' || !U.planned) U.w = 0;
    else U.w *= Math.exp(-G.out * dt);
    if (!(U.w > 1e-3) || !Number.isFinite(U.w)) { U.w = 0; return; }
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f), px = this.pos.x, pz = this.pos.z;
    const rx0 = this.gHip.x + this.gJl[0].x, rz0 = this.gHip.z + this.gJl[0].z, rx1 = this.gHip.x + this.gJl[1].x, rz1 = this.gHip.z + this.gJl[1].z;
    this.applyPose();
    this.root.rotation.y = f;
    const hips = this.p.Hips, F0 = U.feet[0], F1 = U.feet[1];
    hips.updateWorldMatrix(true, false);
    const he = hips.matrixWorld.elements, sc = Math.hypot(he[0], he[1], he[2]) || 1;
    if (run) {
      if (!U.planned) {
        U.planned = true;
        for (let i = 0; i < 2; i++) {
          const leg = i ? this.p.LegR : this.p.LegL, F = U.feet[i];
          leg.updateWorldMatrix(false, false);
          _v136.set(0, -LEG, 0).applyMatrix4(leg.matrixWorld);
          let h0 = _v136.y - heightAt(_v136.x, _v136.z);
          if (!Number.isFinite(_v136.x + _v136.z + h0)) { _v136.set(px, 0, pz); h0 = 0; }
          F.x = F.sx = _v136.x; F.z = F.sz = _v136.z; F.h = F.h0 = Math.max(0, Math.min(0.6, h0));
          F.on = false; F.cap = false; F.ph = 0; F.roll = 0;
        }
        let lz = rz0 + G.front;
        F0.px = px + rx0 * cf + lz * sf; F0.pz = pz - rx0 * sf + lz * cf;
        lz = rz1 + G.knee;
        F1.px = px + rx1 * cf + lz * sf; F1.pz = pz - rx1 * sf + lz * cf;
      }
      if (!F0.on) {
        const u = clamp01((g - G.frontT[0]) / (G.frontT[1] - G.frontT[0])), e = smooth(clamp01(u / G.over));
        F0.x = F0.sx + (F0.px - F0.sx) * e; F0.z = F0.sz + (F0.pz - F0.sz) * e;
        F0.h = F0.h0 * (1 - e) + G.frontLift * Math.sin(Math.PI * u);
        if (u >= 1) { F0.on = true; F0.cap = true; F0.h = 0; }
      }
      if (F1.ph === 0 && g >= G.kneeT[0]) F1.ph = 1;
      if (F1.ph === 1) {
        const u = clamp01((g - G.kneeT[0]) / (G.kneeT[1] - G.kneeT[0])), ue = clamp01(u / G.over), e = smooth(ue), b = Math.sin(Math.PI * u);
        const o = G.kneeOut * Math.sin(Math.PI * ue) * (Math.sign(rx1) || 1);
        F1.x = F1.sx + (F1.px - F1.sx) * e + o * cf; F1.z = F1.sz + (F1.pz - F1.sz) * e - o * sf;
        F1.h = F1.h0 * (1 - e) + G.kneeLift * b;
        if (u >= 1) { F1.ph = 2; F1.on = true; F1.cap = true; F1.h = 0; }
      }
      if (F1.ph === 2 && g >= G.stepT[0]) { F1.ph = 3; F1.sx = F1.x; F1.sz = F1.z; F1.on = false; F1.cap = false; }
      if (F1.ph === 3) {
        const u = clamp01((g - G.stepT[0]) / (G.stepT[1] - G.stepT[0])), e = smooth(clamp01(u / G.over));
        const lu = clamp01((this.t - D.riseAt) / (D.end - D.riseAt)), lz = rz1 + G.rear + D.riseFwd * (1 - smooth(lu));
        const tx = px + rx1 * cf + lz * sf, tz = pz - rx1 * sf + lz * cf;
        F1.x = F1.sx + (tx - F1.sx) * e; F1.z = F1.sz + (tz - F1.sz) * e;
        F1.h = G.stepLift * Math.sin(Math.PI * u);
        if (u >= 1) { F1.ph = 4; F1.on = true; F1.cap = true; F1.h = 0; }
      }
      if (!Number.isFinite(F0.x + F0.z + F0.h + F1.x + F1.z + F1.h)) { U.w = 0; U.planned = false; U.key = null; return; }
    }
    let gP = heightAt(he[12], he[14]);
    if (!Number.isFinite(gP)) gP = this.pos.y;
    const Lm = LEG * sc * G.lMax, room = Math.max(0, Math.min(G.sink, he[13] - gP - G.pelvis));
    let drop = 0;
    for (let i = 0; i < 2 && run; i++) {
      const F = U.feet[i];
      if (!F.cap) continue;
      const lp = (i ? this.p.LegR : this.p.LegL).position;
      const jx = he[0] * lp.x + he[4] * lp.y + he[8] * lp.z + he[12], jy = he[1] * lp.x + he[5] * lp.y + he[9] * lp.z + he[13];
      const jz = he[2] * lp.x + he[6] * lp.y + he[10] * lp.z + he[14];
      const v = jy - (heightAt(F.x, F.z) + G.clear + F.roll), r2 = (F.x - jx) * (F.x - jx) + (F.z - jz) * (F.z - jz);
      if (r2 + v * v > Lm * Lm) drop = Math.max(drop, r2 < Lm * Lm ? v - Math.sqrt(Lm * Lm - r2) : room);
    }
    drop = Math.min(room, drop) * U.w;
    if (!Number.isFinite(drop)) drop = 0;
    U.drop = drop;
    O.hipsY -= drop / sc;
    for (let i = 0; i < 2; i++) this.legAim136(i, U.feet[i], he, sc, drop, U.w, run);
  }
  legAim136(i, F, he, sc, drop, w, drag) {
    const G = PLANT136.getUp, O = this.out, lp = (i ? this.p.LegR : this.p.LegL).position;
    const jx = he[0] * lp.x + he[4] * lp.y + he[8] * lp.z + he[12], jy = he[1] * lp.x + he[5] * lp.y + he[9] * lp.z + he[13] - drop;
    const jz = he[2] * lp.x + he[6] * lp.y + he[10] * lp.z + he[14];
    const sf = Math.sin(this.facing), cf = Math.cos(this.facing), L0 = LEG * sc, Lm = L0 * G.lMax;
    const bx = G.bootX * (Math.sign(this.gJl[i].x) || 1) * sc, toe = G.toe * sc, heel = G.heel * sc;
    let g0 = heightAt(F.x, F.z);
    if (!Number.isFinite(g0)) g0 = this.pos.y;
    let lift = Number.isFinite(F.roll) ? F.roll : 0;
    if (drag && F.on) {
      const v = g0 + G.clear + lift - jy, r2 = (F.x - jx) * (F.x - jx) + (F.z - jz) * (F.z - jz);
      if (r2 > 1e-6 && r2 + v * v > Lm * Lm) {
        const k = Math.sqrt(Math.max(0, Lm * Lm - v * v) / r2);
        if (Number.isFinite(k) && k < 1) {
          F.x = jx + (F.x - jx) * k; F.z = jz + (F.z - jz) * k;
          g0 = heightAt(F.x, F.z);
          if (!Number.isFinite(g0)) g0 = this.pos.y;
        }
      }
    }
    let Xx = 1, Xy = 0, Xz = 0, Yx = 0, Yy = 1, Yz = 0, Zx = 0, Zy = 0, Zz = 1, len = L0;
    for (let it = 0; it < 3; it++) {
      const ty = g0 + G.clear + F.h + lift;
      let dx = F.x - jx, dy = ty - jy, dz = F.z - jz;
      len = Math.hypot(dx, dy, dz);
      if (!(len > 1e-4)) return;
      dx /= len; dy /= len; dz /= len;
      const k = sf * dx + G.toeUp * dy + cf * dz;
      Zx = sf - k * dx; Zy = G.toeUp - k * dy; Zz = cf - k * dz;
      const zl = Math.hypot(Zx, Zy, Zz);
      if (!(zl > 1e-4)) return;
      Zx /= zl; Zy /= zl; Zz /= zl;
      Yx = -dx; Yy = -dy; Yz = -dz;
      Xx = Yy * Zz - Yz * Zy; Xy = Yz * Zx - Yx * Zz; Xz = Yx * Zy - Yy * Zx;
      if (it === 2) break;
      const ox = F.x + Xx * bx, oy = ty - F.h + Xy * bx, oz = F.z + Xz * bx;
      const nT = heightAt(ox + Zx * toe, oz + Zz * toe) + G.clear - (oy + Zy * toe);
      const nB = heightAt(ox - Zx * heel, oz - Zz * heel) + G.clear - (oy - Zy * heel);
      let l1 = Math.max(0, Math.min(G.rollMax, lift + Math.max(nT, nB)));
      if (!Number.isFinite(l1)) l1 = 0;
      const same = Math.abs(l1 - lift) < 1e-4;
      lift = l1;
      if (same) break;
    }
    F.roll = lift;
    const m11 = (he[0] * Xx + he[1] * Xy + he[2] * Xz) / sc, m12 = (he[0] * Yx + he[1] * Yy + he[2] * Yz) / sc, m13 = (he[0] * Zx + he[1] * Zy + he[2] * Zz) / sc;
    const m21 = (he[4] * Xx + he[5] * Xy + he[6] * Xz) / sc, m22 = (he[4] * Yx + he[5] * Yy + he[6] * Yz) / sc, m23 = (he[4] * Zx + he[5] * Zy + he[6] * Zz) / sc;
    const m31 = (he[8] * Xx + he[9] * Xy + he[10] * Xz) / sc, m32 = (he[8] * Yx + he[9] * Yy + he[10] * Yz) / sc, m33 = (he[8] * Zx + he[9] * Zy + he[10] * Zz) / sc;
    let ax, ay, az;
    if ((i ? this.p.LegR : this.p.LegL).rotation.order === 'YXZ') {
      ax = Math.asin(-Math.max(-1, Math.min(1, m23)));
      if (Math.abs(m23) < 0.99999) { ay = Math.atan2(m13, m33); az = Math.atan2(m21, m22); } else { ay = Math.atan2(-m31, m11); az = 0; }
    } else {
      ay = Math.asin(Math.max(-1, Math.min(1, m13)));
      if (Math.abs(m13) < 0.99999) { ax = Math.atan2(-m23, m33); az = Math.atan2(-m12, m11); } else { ax = Math.atan2(m32, m22); az = 0; }
    }
    const S = Math.max(G.lMin, Math.min(G.lMax, len / L0)), ly = O.legY || 0;
    if (!Number.isFinite(ax + ay + az + S)) return;
    if (i === 0) {
      O.legLX += wrapA97(ax - O.legLX) * w; O.legLZ += wrapA97(az - O.legLZ) * w;
      O.legLY97 = (O.legLY97 || 0) + wrapA97(ay - ly - (O.legLY97 || 0)) * w;
      O.legLS = (O.legLS ?? 1) + (S - (O.legLS ?? 1)) * w;
    } else {
      O.legRX += wrapA97(ax - O.legRX) * w; O.legRZ += wrapA97(az - O.legRZ) * w;
      O.legRY97 = (O.legRY97 || 0) + wrapA97(ay - ly - (O.legRY97 || 0)) * w;
      O.legRS = (O.legRS ?? 1) + (S - (O.legRS ?? 1)) * w;
    }
  }
  handOff136() {
    const U = this.u136, A = this.d55;
    if (!U || !U.planned || !(U.w > 0.5) || !A || A.kind !== 'down' || U.key !== this.fallFrom) return;
    for (let i = 0; i < 2; i++) { U.hand[i].x = U.feet[i].x; U.hand[i].z = U.feet[i].z; }
    if (Number.isFinite(U.hand[0].x + U.hand[0].z + U.hand[1].x + U.hand[1].z)) A.hand = U.hand;
  }
  downOverlay125(P, t, D, dead) {
    const N = DODGE125.down, M = DODGE125.dead, B = DODGE125.blade, side = this.d55side || 1;
    P.hipsRY += (this.yaw125 || 0) * (1 - smooth(clamp01(t / N.turnT)));
    let w = 0;
    if (t >= D.land) {
      w = smooth(clamp01((t - D.land) / N.lieT));
      if (!dead) w *= 1 - smooth(clamp01((t - D.lieEnd) / (0.35 * (D.kneelAt - D.lieEnd))));
      const L = N.lie;
      P.armLX += (L.armLX - P.armLX) * w; P.armLZ += (L.armLZ - P.armLZ) * w;
      P.legLX += (L.legLX - P.legLX) * w; P.legLZ += (L.legLZ - P.legLZ) * w;
      P.legRX += (L.legRX - P.legRX) * w; P.legRZ += (L.legRZ - P.legRZ) * w;
      P.headY += side * L.headY * w; P.torsoY += side * L.torsoY * w;
      if (dead) {
        const wd = smooth(clamp01((t - D.land - 0.12) / M.limpT)), Q = M.pose;
        P.armLX += (Q.armLX - P.armLX) * wd; P.armLZ += (Q.armLZ - P.armLZ) * wd; P.armRZ += (Q.armRZ - P.armRZ) * wd;
        P.legLX += (Q.legLX - P.legLX) * wd; P.legLZ += (Q.legLZ - P.legLZ) * wd;
        P.legRX += (Q.legRX - P.legRX) * wd; P.legRZ += (Q.legRZ - P.legRZ) * wd;
        P.headX += (Q.headX - P.headX) * wd; P.headY += (side * Q.headY - P.headY) * wd;
        P.torsoY += (side * Q.torsoY - P.torsoY) * wd; P.torsoX += (Q.torsoX - P.torsoX) * wd;
        const tb = (t - D.land - M.breathAt) / M.breathT;
        if (tb > 0 && tb < 1) P.torsoX -= M.breath * Math.sin(Math.PI * tb) * (1 - tb);
      }
    }
    if (!dead) this.bladeLevel125(P, smooth(clamp01((t - D.lieEnd) / 0.08)));
    this.lie125 = w;
    this.clr125 = t < D.land ? B.clear : dead || t < D.lieEnd ? N.lieClear
      : t < D.riseAt ? N.brace : N.brace + (B.clear - N.brace) * smooth(clamp01((t - D.riseAt) / 0.15));
  }
  bladeLevel125(P, w) {
    const sx = Math.sin(P.hipsRX), xY = Math.sin(P.hipsRY) * sx, zY = -Math.cos(P.hipsRY) * sx;
    if (!(w > 0) || !(xY < 0) || !(zY > 0)) return;
    const cap = Math.atan2(zY, -xY) - 0.12, k = w * clamp01(-xY / 0.2);
    if (P.handRY > cap && Number.isFinite(cap * k)) P.handRY += (cap - P.handRY) * k;
  }
  deadPose125(t, D, L) {
    const M = DODGE125.dead, B = DODGE125.blade, P = D125_TMP.P, F = this.fallFrom || CARRY, side = this.d55side || 1, sL = this.sL55();
    for (const k of KEYS) P[k] = CARRY[k];
    const ka = clamp01(t / M.kneesAt), kb = clamp01((t - M.kneesAt) / (D.land - M.kneesAt));
    const kc = clamp01((t - M.toppleAt) / (M.toppleEnd - M.toppleAt));
    const rec = easeOut(ka), drop = kb * kb, slump = smooth(kb), top = kc * kc;
    P.torsoX = CARRY.torsoX - 0.2 * rec * (1 - slump) + M.slump * slump;
    P.headX = -0.25 * rec * (1 - slump) + M.slumpHead * smooth(clamp01((t - M.kneesAt - 0.05) / (D.land - M.kneesAt)));
    P.hipsZ = -0.06 * rec * (1 - top);
    P.hipsY = M.kneel * drop + 0.03 * Math.sin(Math.PI * clamp01((t - D.land) / 0.12)) * (t >= D.land ? 1 : 0);
    const st = M.stagger * Math.sin(2 * Math.PI * M.staggerHz * t) * rec * (1 - drop);
    P.legLX = st - 0.15 * slump; P.legRX = -st + 0.25 * slump;
    P.armLX = CARRY.armLX - 0.4 * rec * (1 - slump) + 0.12 * slump; P.armLZ = CARRY.armLZ - 0.3 * rec * (1 - slump);
    P.armRZ = CARRY.armRZ + 0.2 * rec * (1 - slump);
    const sway = smooth(clamp01((t - D.land) / (M.toppleAt - D.land)));
    P.torsoZ = CARRY.torsoZ - side * sL * 0.14 * sway * (1 - top);
    const N = DODGE125.dodge, out = smooth(clamp01((t - M.toppleAt + 0.12) / 0.2));
    P.handRX = (this.carryHandRX(P) - 0.5 * slump) * (1 - out);
    P.handRY = CARRY.handRY + (N.bladeRY - CARRY.handRY) * out;
    P.armRZ += (N.bladeRZ - P.armRZ) * out;
    const lay = smooth(clamp01((kc - 0.6) / 0.4));
    if (top > 0 && L) {
      for (const k of KEYS) {
        if (!Number.isFinite(L[k])) continue;
        P[k] += (L[k] - P[k]) * (k === 'handRX' || k === 'handRY' || k === 'armRZ' || k === 'armRX' ? lay : top);
      }
      if (t > M.toppleEnd) P.hipsY += M.bounce * Math.sin(Math.PI * clamp01((t - M.toppleEnd) / M.bounceT));
    }
    const w0 = 1 - smooth(clamp01(t / 0.08));
    if (w0 > 0) for (const k of KEYS) if (k !== 'hipsY' && Number.isFinite(F[k])) P[k] += (F[k] - P[k]) * w0;
    P.hipsRY += (this.yaw125 || 0) * (1 - smooth(clamp01(t / DODGE125.down.turnT)));
    this.bladeLevel125(P, Math.min(1, top * 4) * (1 - smooth(clamp01((t - M.toppleEnd) / 0.25))));
    this.lie125 *= top;
    this.clr125 = t < D.land ? B.clear + (DODGE125.down.lieClear - B.clear) * slump : DODGE125.down.lieClear;
    for (const k of KEYS) if (!Number.isFinite(P[k])) P[k] = CARRY[k];
    return P;
  }
  downOverlay55(P, t, D, dead) {
    const K = DODGE55.down, side = this.d55side || 1, sL = this.sL55(), free = -1;
    let yaw = 0;
    if (t < D.land) yaw = side * K.side * smooth(clamp01((t - D.fold) / (D.land - D.fold)));
    else if (dead || t < D.lieEnd) yaw = side * K.side * (1 - K.sideBack * smooth(clamp01((t - D.land) / D.settle)));
    else if (t < D.kneelAt) {
      const u = (t - D.lieEnd) / (D.kneelAt - D.lieEnd), y0 = side * K.side * (1 - K.sideBack);
      yaw = u < K.rollPeak ? y0 + (free * K.rollYaw - y0) * smooth(u / K.rollPeak) : free * K.rollYaw * (1 - smooth((u - K.rollPeak) / (1 - K.rollPeak)));
      const hb = Math.sin(Math.PI * u);
      P.armLX += K.handReach * hb; P.armLZ -= 0.3 * hb;
    }
    P.hipsRY += yaw * sL;
    if (t >= D.land) {
      const u1 = (t - D.land) / 0.12;
      if (u1 < 1) P.headX += K.headWhip * Math.sin(Math.PI * u1);
      const u2 = (t - D.land - D.bounceT) / (0.7 * D.bounceT);
      if (u2 > 0 && u2 < 1) P.hipsY += K.bounce2 * D.bounce * Math.sin(Math.PI * u2);
      const tb = t - D.land - D.settle;
      if (!dead && tb > 0 && t < D.lieEnd) P.torsoX -= K.breath * Math.max(0, Math.sin(2 * Math.PI * K.breathHz * tb));
    }
  }
  groundFit55(O) {
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f), y0 = this.pos.y;
    const gAt = (lx, lz) => Math.max(-0.5, Math.min(0.5, heightAt(this.pos.x + lx * cf + lz * sf, this.pos.z - lx * sf + lz * cf) - y0));
    const r = clamp01(-Math.sin(O.hipsRX) * 1.2);
    if (r > 0.01) {
      const Ls = (this.shoulderY ?? 1.4) - (this.hipsRestY ?? LEG), a = O.hipsRX + O.torsoX, dz = Ls * Math.sin(a);
      const gH = gAt(0, O.hipsZ), gS = gAt(0, O.hipsZ + dz);
      const al = Math.max(-DODGE55.down.slopeMax, Math.min(DODGE55.down.slopeMax, Math.atan2(gS - gH, Math.max(0.2, Math.abs(dz)))));
      O.hipsRX += -Math.sign(dz) * al * r;
      O.hipsY += gH * r;
    }
    const hipH = LEG + O.hipsY;
    return (i, rx, rz) => {
      const a = O.hipsRX + rx, c = Math.cos(a) * Math.cos(rz);
      if (c <= 0.05) return 1;
      const gF = gAt(this.gJl ? this.gHip.x + this.gJl[i].x : 0, O.hipsZ - LEG * Math.sin(a));
      return Math.max(DOWN.legMin, Math.min(1, (hipH - DOWN.footClear - gF) / (LEG * c)));
    };
  }
  legsIK55(O, feet, H, Hmin, Lmax, minS) {
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f), y0 = this.pos.y, S5 = this.d55last;
    const hp = Math.atan2(Math.sin(O.hipsRX), Math.cos(O.hipsRX));
    const legs = feet.map((F, i) => {
      const [jx, jz] = this.gaitJoint(i, O), dx0 = F.x - this.pos.x, dz0 = F.z - this.pos.z;
      const lx = dx0 * cf - dz0 * sf, lz = dx0 * sf + dz0 * cf;
      const gH = Math.max(-0.4, Math.min(0.4, heightAt(F.x, F.z) - y0));
      return { F, i, jx, jz, dx: lx - jx, dz: lz - jz, gH };
    });
    for (const l of legs) {
      if (!l.F.cap || l.F.w < 0.5) continue;
      const cap = l.gH + l.F.h + Math.sqrt(Math.max(0, Lmax * Lmax - l.dx * l.dx - l.dz * l.dz));
      H = Math.min(H, Math.max(cap, Hmin));
    }
    let wMax = 0;
    for (const l of legs) {
      const F = l.F, w = F.w;
      if (w < 1e-4) continue;
      wMax = Math.max(wMax, w);
      if (F.planted) {
        const vv = H - l.gH - F.h, r2 = Lmax * Lmax - vv * vv, d2 = l.dx * l.dx + l.dz * l.dz;
        if (r2 > 0 && d2 > r2 + 1e-6) {
          const s = Math.sqrt(r2 / d2);
          l.dx *= s; l.dz *= s;
          const lx = l.jx + l.dx, lz = l.jz + l.dz;
          F.x = this.pos.x + lx * cf + lz * sf; F.z = this.pos.z - lx * sf + lz * cf;
          if (S5) S5.drags++;
        }
      }
      const v = Math.max(0.12, H - l.gH - F.h), len = Math.hypot(l.dx, v, l.dz);
      const S = Math.max(minS, Math.min(Lmax / LEG, len / LEG));
      const fy = Number.isFinite(F.yaw) ? F.yaw : 0, cy = Math.cos(fy), sy = Math.sin(fy);
      const ox = l.dx * cy - l.dz * sy, oz = l.dx * sy + l.dz * cy;
      const ax = Math.atan2(-oz, v) - hp, az = Math.asin(Math.max(-1, Math.min(1, ox / len)));
      if (l.i === 0) { O.legLX += (ax - O.legLX) * w; O.legLZ += (az - O.legLZ) * w; O.legLS = (O.legLS ?? 1) + (S - (O.legLS ?? 1)) * w; if (fy) O.legLY97 = fy * w; }
      else { O.legRX += (ax - O.legRX) * w; O.legRZ += (az - O.legRZ) * w; O.legRS = (O.legRS ?? 1) + (S - (O.legRS ?? 1)) * w; if (fy) O.legRY97 = fy * w; }
    }
    O.legY = (O.legY || 0) + (-(O.hipsRY + O.hipTwist) - (O.legY || 0)) * wMax;
    O.hipsY = H - LEG;
    if (S5) {
      const Q = { ...O, legLX: O.legLX + hp, legRX: O.legRX + hp };
      for (const l of legs) {
        if (!l.F.planted || l.F.w < 0.99) continue;
        const [lx, lz] = this.gaitFootLocal(l.i, Q);
        const d = Math.hypot(this.pos.x + lx * cf + lz * sf - l.F.x, this.pos.z - lx * sf + lz * cf - l.F.z) * 100;
        S5.slipMaxCm = Math.max(S5.slipMaxCm, +d.toFixed(1));
      }
    }
    return H;
  }
  legs55(dt) {
    const A = this.d55;
    if (!A || !DODGE55.on || !this.gJl || !A.feet) return;
    if (A.kind === 'dodge' && this.state === 'dodge') this.dodgeLegs55(dt, this.out, A);
    else if (A.kind === 'hurt' && this.state === 'hurt') this.hurtLegs55(dt, this.out, A);
  }
  dodgeLegs55(dt, O, A) {
    const D = DODGE55.dodge, t = this.t, sig = A.sig, T = DODGE_T, S5 = this.d55last;
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f), y0 = this.pos.y;
    A.trav += (this.frameTravel || 0) * sig;
    const plan = dodgeTravel55(t), ratio = plan > 0.05 ? Math.max(0, Math.min(1.2, A.trav / plan)) : 1;
    const lag = Math.min(Math.max(0, A.trav), D.lagMax) * (1 - smooth(clamp01(t / D.lagEnd)));
    if (S5) S5.lagMaxCm = Math.max(S5.lagMaxCm, Math.round(lag * 100));
    O.hipsZ = this.pose.hipsZ - sig * lag;
    const N = DODGE125.on ? DODGE125.dodge : null;
    const landAt = N ? N.landAt : D.landAt, reachT = N ? N.reachT : D.reachT, trailAt = N ? N.trailAt : D.trailAt, trailT = N ? N.trailT : D.trailT;
    const rollStart = N ? N.rollT[0] : D.rollStart, endDrop = N ? N.endDrop : D.endDrop, absorb = N ? N.absorb : D.absorb, absorbT = N ? N.absorbT : D.absorbT;
    const tuckScale = N ? N.tuckScale : D.tuckScale;
    const wRoll = smooth(clamp01((t - rollStart) / 0.07)) * (1 - smooth(clamp01((t - landAt + 0.05) / 0.08)));
    const inv = Math.max(0, -Math.cos(O.hipsRX + 0.5 * O.torsoX));
    const ball = N ? this.ballH125(O, 1 - A.feet[0].w, 1 - A.feet[1].w, 1 - (1 - tuckScale) * wRoll) : D.ballH[0] + (D.ballH[1] - D.ballH[0]) * inv;
    const low = LEG - D.crouch;
    let base;
    if (t < landAt) base = LEG + A.y0 + (low - LEG - A.y0) * easeOut(clamp01(t / D.pushT));
    else {
      const r = smooth(clamp01((t - landAt) / (T - landAt)));
      base = low + (LEG - endDrop - low) * r - absorb * Math.sin(Math.PI * clamp01((t - landAt) / absorbT));
    }
    const hx = this.pos.x + O.hipsZ * sf, hz = this.pos.z + O.hipsZ * cf;
    const gHip = Math.max(-0.4, Math.min(0.4, heightAt(hx, hz) - y0));
    const H = base * (1 - wRoll) + (ball + gHip) * wRoll;
    const endSpot = (i) => this.restWorld55(i, sig * Math.max(0, dodgeTravel55(T) - plan) * ratio);
    const tuck = wRoll;
    A.feet.forEach((F, i) => {
      if (F.onT >= 0) { F.w = 1; F.cap = true; F.planted = true; F.h = 0; return; }
      const tp = i === A.lead ? landAt : trailAt, win = i === A.lead ? reachT : trailT;
      if (i === A.push && F.offT < 0) {
        const dx0 = F.x - this.pos.x, dz0 = F.z - this.pos.z, lx = dx0 * cf - dz0 * sf, lz = dx0 * sf + dz0 * cf;
        const [jx, jz] = this.gaitJoint(i, O), gH = heightAt(F.x, F.z) - y0;
        if (t > D.pushT || Math.hypot(lx - jx, lz - jz, H - gH) > LEG * D.pushStretch) {
          F.offT = t; F.planted = false; F.cap = false;
          if (S5) S5.pushOffMs = Math.round(t * 1000);
        } else { F.planted = true; F.cap = true; F.w = 1; F.h = 0; return; }
      }
      if (t >= tp) {
        [F.x, F.z] = endSpot(i); F.h = 0; F.planted = true; F.cap = true; F.w = 1; F.onT = t;
        const lead = i === A.lead;
        if (S5) { if (lead) S5.leadPlantMs = Math.round(t * 1000); else S5.trailPlantMs = Math.round(t * 1000); }
        this.ctx55?.sfx?.step?.(D.stepVol[lead ? 0 : 1]);
      } else if (t >= tp - win) {
        const u = (t - (tp - win)) / win;
        [F.x, F.z] = endSpot(i); F.h = D.landLift * (1 - smooth(u)); F.w = smooth(u); F.cap = u > 0.5; F.planted = false;
      } else {
        F.planted = false; F.cap = false;
        F.w = 1 - smooth(clamp01((t - F.offT) / D.liftT));
        F.h = 0.08 * (1 - F.w);
      }
    });
    O.legLS = 1 - (1 - tuckScale) * tuck; O.legRS = O.legLS;
    if (N && A.yaw0) for (let i = 0; i < 2; i++) { const F = A.feet[i]; F.yaw = F.onT >= 0 ? 0 : i === A.push && F.offT < 0 ? A.yaw0 : A.yaw0 * F.w; }
    const Hd = this.legsIK55(O, A.feet, H, D.hMin, LEG * 1.04, D.legMin);
    if (N) {
      const B = DODGE125.body, room = Hd - gHip - B.foot;
      for (let i = 0; i < 2; i++) {
        if (A.feet[i].w > 0.999) continue;
        const la = O.hipsRX + (i ? O.legRX : O.legLX), c = Math.cos(la) * Math.cos(i ? O.legRZ : O.legLZ);
        if (!(c > 0.05)) continue;
        const sMax = Math.max(B.legMin, (room - B.toe * Math.max(0, Math.sin(la))) / (LEG * c));
        if (i) { if (!(O.legRS <= sMax)) O.legRS = sMax; } else if (!(O.legLS <= sMax)) O.legLS = sMax;
      }
    }
    this.pose.hipsY = O.hipsY;
  }
  hurtLegs55(dt, O, A) {
    const H5 = DODGE125.on ? DODGE125.hurt : DODGE55.hurt, t = this.t, S5 = this.d55last, kn = Math.hypot(this.knock.x, this.knock.z);
    A.trav -= this.frameTravel || 0;
    const plan = (kn / 8) * (1 - Math.exp(-8 * t)), ratio = plan > 0.03 ? Math.max(0, Math.min(1.2, A.trav / plan)) : 1;
    const rem = (kn / 8) * Math.exp(-8 * t) * ratio;
    const go = (F, i, t0, t1, lift, extra) => {
      if (F.done || t < t0) return;
      if (!F.mv) { F.mv = { sx: F.x, sz: F.z }; F.planted = false; }
      const u = clamp01((t - t0) / (t1 - t0)), e = smooth(u), [tx, tz] = this.restWorld55(i, -extra - rem);
      F.x = F.mv.sx + (tx - F.mv.sx) * e; F.z = F.mv.sz + (tz - F.mv.sz) * e;
      F.h = lift * Math.sin(Math.PI * u); F.cap = u > 0.7;
      if (F.yaw) F.yaw = (A.yaw0 || 0) * (1 - e);
      if (u >= 1) { F.planted = true; F.cap = true; F.h = 0; F.done = true; F.yaw = 0; return true; }
      return false;
    };
    if (go(A.feet[A.step], A.step, H5.stepAt, H5.stepEnd, H5.stepLift, H5.wide)) {
      if (S5) S5.stepPlantMs = Math.round(t * 1000);
      this.ctx55?.sfx?.step?.(H5.stepVol);
    }
    if (go(A.feet[A.plant], A.plant, H5.recAt, H5.recEnd, H5.recLift, 0) && S5) S5.frontBackMs = Math.round(t * 1000);
    const H = LEG + O.hipsY;
    this.legsIK55(O, A.feet, H, H - H5.sinkMax, LEG * 1.04, 0.74);
    this.pose.hipsY = O.hipsY;
  }
  dodge55Info() {
    const A = this.d55, r = (v, n = 2) => +(v || 0).toFixed(n);
    return {
      on: DODGE55.on, state: this.state, t: r(this.t, 3), kind: A ? A.kind : null,
      feet: A && A.feet ? A.feet.map((F, i) => ({ leg: i ? 'R' : 'L', planted: F.planted, w: r(F.w), liftCm: r(F.h * 100, 1) })) : null,
      last: this.d55last || null,
    };
  }
  legLayer(dt) {
    const O = this.out, st = this.state, S = SWING, F = STANCE;
    const prevF = O.hipsZ - LEG * (O.legLS ?? 1) * Math.sin(O.legLX), prevB = O.hipsZ - LEG * (O.legRS ?? 1) * Math.sin(O.legRX);
    const use50 = SWING50.on && !!this.gJl;
    const prevW = use50 ? [0, 1].map((i) => {
      const [lx, lz] = this.gaitFootLocal(i, O), s = Math.sin(this.facing), c = Math.cos(this.facing);
      return [this.pos.x + lx * c + lz * s, this.pos.z - lx * s + lz * c];
    }) : null;
    Object.assign(O, this.pose);
    O.hipsX = 0;
    O.legLY97 = 0; O.legRY97 = 0;
    const want = st === 'charge' || st === 'swing' || (st === 'forge' && use50) ? 1 : 0;
    this.plant += (want - this.plant) * (1 - Math.exp(-(want ? 14 : st === 'move' ? 8 : 30) * dt));
    if (use50) {
      this.legMode = null;
      O.legY = 0; O.legLS = 1; O.legRS = 1;
      this.legs50(dt, O, prevW);
      this.gaitLegs(O);
      return;
    }
    if (this.f50) this.f50.live = false;
    const tr = this.frameTravel || 0;
    if (st !== this.legMode) {
      if (st === 'charge') this.settle0 = [prevF, prevB];
      if (st === 'swing') { this.footF0 = null; this.footBh = null; }
      this.legMode = st;
    }
    let liftF = 0, liftB = 0;
    if (st === 'charge') {
      const u = clamp01(this.t / F.settle);
      if (u < 1) {
        const [f0, b0] = this.settle0, uf = clamp01((u - 0.35) / 0.65);
        this.footB = b0 + (F.back - b0) * smooth(u);
        this.footF = f0 + (F.front - f0) * smooth(uf);
        liftB = Math.min(F.settleLift, Math.abs(F.back - b0) * 0.4) * Math.sin(Math.PI * u);
        liftF = Math.min(F.settleLift, Math.abs(F.front - f0) * 0.4) * Math.sin(Math.PI * uf);
      } else { this.footF -= tr; this.footB -= tr; }
    } else if (st === 'swing') {
      const W = this.sw, t = this.swT ?? this.t;
      if (t < 0) { this.footF -= tr; this.footB -= tr; }
      else {
        if (this.footF0 === null) { this.footF0 = this.footF; this.footBh = null; this.backStepped = 0; }
        if (t < W.stepT) {
          const u = t / W.stepT;
          this.footF = this.footF0 + (W.plant - this.footF0) * smooth(u);
          liftF = W.stepLift * Math.sin(Math.PI * u);
        } else this.footF = Math.min(W.plant + 0.15, this.footF - tr);
        if (t >= W.hold) {
          if (this.footBh === null) this.footBh = this.footB;
          const u = clamp01((t - W.hold) / W.recover);
          this.footB = this.footBh + (F.restBack - this.footBh) * smooth(u);
          liftB = W.stepLift * 0.7 * Math.sin(Math.PI * u);
        } else {
          this.footB -= tr;
          if (W.backStep > 0 && t >= W.stepT && this.backStepped < 1) {
            const u = clamp01((t - W.stepT) / BACK_STEP_T), s = smooth(u);
            this.footB += W.backStep * (s - this.backStepped); this.backStepped = s;
            liftB = Math.min(0.06, W.backStep * 0.3) * Math.sin(Math.PI * u);
          }
        }
      }
    }
    O.legY = 0; O.legLS = 1; O.legRS = 1;
    const w = this.plant;
    if (w < 1e-4) { this.gaitLegs(O); return; }
    const fx = Math.sin(this.facing), fz = Math.cos(this.facing), y0 = this.pos.y;
    const gF = heightAt(this.pos.x + fx * this.footF, this.pos.z + fz * this.footF) - y0;
    const gB = heightAt(this.pos.x + fx * this.footB, this.pos.z + fz * this.footB) - y0;
    const lf = LEG * Math.cos(O.legLZ), lb = LEG * Math.cos(O.legRZ);
    const poseH = LEG + O.hipsY;
    let hipH = poseH;
    const dzF = this.footF - O.hipsZ;
    if (liftF < 1e-3) hipH = Math.min(hipH, gF + Math.sqrt(Math.max(0, lf * lf - dzF * dzF)));
    let dzB = this.footB - O.hipsZ;
    if (liftB < 1e-3) {
      const capB = gB + Math.sqrt(Math.max(0, lb * lb - dzB * dzB));
      if (hipH > capB) {
        hipH = Math.min(hipH, Math.max(capB, poseH - F.sinkMax));
        const reach = Math.sqrt(Math.max(0, lb * lb - (hipH - gB) * (hipH - gB)));
        if (Math.abs(dzB) > reach) { dzB = Math.sign(dzB) * reach; this.footB = O.hipsZ + dzB; }
      }
    }
    const vF = Math.max(0.2, hipH - gF - liftF), vB = Math.max(0.2, hipH - gB - liftB);
    const aF = -Math.atan2(dzF, vF), aB = -Math.atan2(dzB, vB) + O.heel;
    const sF = Math.max(F.minScale, Math.min(1, Math.hypot(dzF, vF) / lf));
    const sB = Math.max(F.minScale, Math.min(1, Math.hypot(dzB, vB) / lb));
    O.hipsY += (hipH - LEG - O.hipsY) * w;
    O.legLX += (aF - O.legLX) * w;
    O.legRX += (aB - O.legRX) * w;
    O.legLS = 1 + (sF - 1) * w; O.legRS = 1 + (sB - 1) * w;
    O.legY = -(O.hipsRY + O.hipTwist) * w;
    this.gaitLegs(O);
  }
  gaitMeasure() {
    this.root.updateMatrixWorld(true);
    const H = this.p.Hips;
    const hp = H.parent === this.root ? H.position.clone() : this.root.worldToLocal(H.getWorldPosition(new THREE.Vector3()));
    this.gHip = { x: hp.x, z: hp.z };
    this.gJl = ['LegL', 'LegR'].map((n) => {
      const o = this.p[n], q = o.parent === H ? o.position.clone() : H.worldToLocal(o.getWorldPosition(new THREE.Vector3()));
      return { x: q.x, z: q.z };
    });
    this.g = null;
  }
  gaitJoint(i, O) {
    const yaw = O.hipsRY + O.hipTwist, c = Math.cos(yaw), s = Math.sin(yaw), l = this.gJl[i];
    return [this.gHip.x + (O.hipsX || 0) + l.x * c + l.z * s, this.gHip.z + O.hipsZ - l.x * s + l.z * c];
  }
  gaitFootLocal(i, O) {
    const [jx, jz] = this.gaitJoint(i, O), L = LEG * ((i ? O.legRS : O.legLS) ?? 1);
    const ax = i ? O.legRX : O.legLX, az = i ? O.legRZ : O.legLZ;
    const psi = O.hipsRY + O.hipTwist + (O.legY || 0) + ((i ? O.legRY97 : O.legLY97) || 0);
    const ox = L * Math.sin(az), oz = -L * Math.cos(az) * Math.sin(ax), c = Math.cos(psi), s = Math.sin(psi);
    return [jx + ox * c + oz * s, jz - ox * s + oz * c];
  }
  gaitHook() {
    if (this.gaitHooked || typeof window === 'undefined' || !window.__hunt) return;
    this.gaitHooked = true;
    window.__hunt.HUNTER_GAIT = HUNTER_GAIT;
    window.__hunt.RIDE238 = RIDE238;
    window.__hunt.K259_U = K259_U;
    window.__hunt.hgait =(a) => { if (a === false || a === true) HUNTER_GAIT.on = a; return this.gaitInfo(); };
    window.__hunt.STRIDE97 = STRIDE97;
    window.__hunt.stride97 = () => {
      const g = this.g, out = { on: STRIDE97.on, liftMaxCm: +((this.lift97Max || 0) * 100).toFixed(1),
        boost: g ? +(g.boost97 || 1).toFixed(2) : 1, bladeDeg: g ? +((g.bl || 0) * 57.3).toFixed(1) : 0, drags: g ? g.drags : 0 };
      this.lift97Max = 0;
      return out;
    };
    window.__hunt.SWING50 = SWING50;
    window.__hunt.swing50 = (a) => { if (a === false || a === true) SWING50.on = a; return this.swing50Info(); };
    window.__hunt.SLASH102 = SLASH102;
    window.__hunt.DODGE55 = DODGE55;
    window.__hunt.dodge55 = (a) => { if (a === false || a === true) DODGE55.on = a; return this.dodge55Info(); };
    window.__hunt.DODGE125 = DODGE125;
    window.__hunt.dodge125 = (a) => {
      if (a === false || a === true) DODGE125.on = a;
      const A = this.t121, K = this.sk125, r = (v) => +(+v || 0).toFixed(3);
      return { on: DODGE125.on, state: this.state, yaw: r(this.yaw125), heavy: !!this.heavy125, lie: r(this.lie125),
        blade: A ? { w: r(A.w125), live: r(A.live), clear: r(A.clr), min: r(A.min), wrist: r(A.c), spread: r(A.z), lift: r(A.lift) } : null,
        skirt: K ? { fold: r(K.fold), lift: Array.from(K.lift, r), ground: K.n } : null,
        hem: DRAPE68_U.uDr68D.value.map((v) => [r(v.x), r(v.y), r(v.z)]) };
    };
    window.__hunt.ROLL131 = ROLL131;
    window.__hunt.roll131 = (a) => {
      if (a === false || a === true) ROLL131.on = a;
      return { on: ROLL131.on, gather: +((this.sk125 && this.sk125.g131) || 0).toFixed(3), tp: +(this.tp131 || 0).toFixed(3) };
    };
    window.__hunt.PLANT136 = PLANT136;
    window.__hunt.plant136 = (a) => {
      if (a === false || a === true) PLANT136.on = a;
      const U = this.u136, A = this.t121 || {}, r = (v, n = 3) => +(+v || 0).toFixed(n);
      return { on: PLANT136.on, state: this.state, w: U ? r(U.w) : 0, phase: U ? r(U.g) : 0, dropCm: U ? r(U.drop * 100, 1) : 0,
        feet: U ? U.feet.map((F, i) => ({ leg: i ? 'R' : 'L', x: r(F.x), z: r(F.z), liftCm: r(F.h * 100, 1), rollCm: r(F.roll * 100, 1), on: F.on, ph: F.ph })) : null,
        blade: { w: r(A.w136), live: r(A.live), clear: r(A.clr), minCm: r((A.min || 0) * 100, 1), side: A.side || 0 } };
    };
    window.__hunt.DRAPE68 = DRAPE68;
    window.__hunt.drape68 = () => this.drape68Info();
    window.__drape68 = (v) => {
      DRAPE68.on = v === undefined ? (DRAPE68.on ? 0 : 1) : (v ? 1 : 0);
      DRAPE68_U.uDr68W.value.z = DRAPE68.on;
      if (!DRAPE68.on) this.dr68 = null;
      return { on: DRAPE68.on };
    };
    window.__hunt.GEAR79 = GEAR79;
    window.__hunt.gear79 = () => this.gear79Info();
    window.__gear79 = (v) => {
      GEAR79.on = v === undefined ? (GEAR79.on ? 0 : 1) : (v ? 1 : 0);
      if (GEAR79.on) this.gear79Place();
      for (const g of this.g79 || []) { g.pivot.visible = !!GEAR79.on; g.init = false; }
      return { on: GEAR79.on, items: (this.g79 || []).map((g) => g.key) };
    };
  }
  gear79Init(assets) {
    this.g79 = [];
    for (const [key, it] of Object.entries(GEAR79.items)) {
      const src = assets.hunter.getObjectByName(it.node), par = this.p[it.part];
      if (!src || !par) continue;
      const mesh = part(assets, 'hunter', it.node, { cloneMaterials: true });
      mesh.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        for (const m of [o.material].flat()) {
          m.color.setScalar(this.real178 && it.liftReal !== undefined ? it.liftReal : it.lift); m.metalness = 0; m.roughness = it.rough;
          m.userData.gear79 = key;
          if (key === 'roll' && m.map) roll92(m);
        }
      });
      const pivot = new THREE.Group(), swing = new THREE.Group(), face = new THREE.Group(), tilt = new THREE.Group();
      pivot.name = 'Gear79_' + key;
      tilt.add(mesh); face.add(tilt); swing.add(face); pivot.add(swing); par.add(pivot);
      this.g79.push({ key, it, par, pivot, swing, face, tilt, mesh, init: false,
        p: new THREE.Vector3(), v: new THREE.Vector3(), A0: new THREE.Vector3(), ang: [0, 0], peak: 0, dir: [0, 1] });
    }
    this.gear79Place();
  }
  gear79Place() {
    const box = new THREE.Box3();
    for (const g of this.g79 || []) {
      const it = g.it, a = it.ang * Math.PI / 180, dx = Math.sin(a), dz = Math.cos(a);
      g.dir = [dx, dz];
      g.mesh.scale.setScalar(it.s || 1);
      g.tilt.position.set(0, 0, 0);
      g.tilt.rotation.set(it.pitch || 0, 0, (it.roll || 0) + (it.flip ? Math.PI : 0), 'ZXY');
      g.tilt.updateMatrixWorld(true);
      const parent = g.tilt.parent;
      g.tilt.removeFromParent();
      g.tilt.updateMatrixWorld(true);
      box.setFromObject(g.tilt, true);
      parent.add(g.tilt);
      const hanging = it.part === 'Hips';
      const top = hanging ? box.max.y : (box.max.y + box.min.y) / 2;
      const pos = g.par.geometry && g.par.geometry.attributes.position;
      let R = 0.15;
      if (pos) {
        const f = it.foot || 1, y0 = it.y + box.min.y - top, y1 = it.y + box.max.y - top, w0 = box.min.x * f - 0.01, w1 = box.max.x * f + 0.01;
        let best = 0;
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i);
          if (y < y0 || y > y1) continue;
          const x = pos.getX(i), z = pos.getZ(i), r = x * dx + z * dz, t = x * dz - z * dx;
          if (r > best && t > w0 && t < w1) best = r;
        }
        if (best > 0) R = Math.min(0.32, best);
      }
      g.R = R;
      g.pivot.position.set(dx * (R + it.gap), it.y, dz * (R + it.gap));
      g.face.rotation.set(0, Math.atan2(dx, dz), 0);
      g.tilt.position.set(0, -top, -box.min.z);
      g.init = false;
    }
  }
  gear79Step(dt) {
    if (!this.g79 || !this.g79.length) return;
    const on = !!GEAR79.on;
    for (const g of this.g79) if (g.pivot.visible !== on) g.pivot.visible = on;
    if (!on || !(dt > 0)) return;
    dt = Math.min(dt, 0.05);
    const Z = G79_TMP;
    for (const g of this.g79) {
      const it = g.it;
      g.pivot.updateWorldMatrix(true, false);
      const P = Z.P.setFromMatrixPosition(g.pivot.matrixWorld), q = g.pivot.getWorldQuaternion(Z.q);
      const down = Z.down.set(0, -1, 0).applyQuaternion(q).lerp(Z.wdown, it.grav).normalize();
      const A = Z.A.copy(P).addScaledVector(down, it.L);
      if (!g.init || !(g.p.distanceTo(A) <= 1) || !Number.isFinite(g.v.x + g.v.y + g.v.z)) {
        g.p.copy(A); g.v.set(0, 0, 0); g.A0.copy(A); g.init = true;
      }
      const vA = Z.vA.subVectors(A, g.A0).divideScalar(dt);
      g.A0.copy(A);
      const w = 2 * Math.PI * it.hz, K = w * w, C = 2 * it.zeta * w;
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
      for (let s = 0; s < n; s++) {
        const acc = Z.acc.subVectors(A, g.p).addScaledVector(vA, -(n - 1 - s) * h).multiplyScalar(K);
        acc.addScaledVector(Z.b.subVectors(vA, g.v), C);
        g.v.addScaledVector(acc, h);
        g.p.addScaledVector(g.v, h);
      }
      const b = Z.b.subVectors(g.p, P).applyQuaternion(Z.qi.copy(q).invert());
      const len = Math.max(1e-4, b.length());
      const [dx, dz] = g.dir, out = (b.x * dx + b.z * dz) / len;
      if (out < -it.inMax) { const k = (-it.inMax - out) * len; b.x += k * dx; b.z += k * dz; }
      const cl = (v) => Math.max(-it.max, Math.min(it.max, v));
      const ax = cl(Math.atan2(-b.z, Math.max(1e-4, -b.y))), az = cl(Math.atan2(b.x, Math.max(1e-4, -b.y)));
      if (!Number.isFinite(ax + az)) { g.init = false; g.swing.rotation.set(0, 0, 0); continue; }
      g.swing.rotation.set(ax, 0, az);
      g.ang[0] = ax; g.ang[1] = az;
      g.peak = Math.max(g.peak, Math.hypot(ax, az));
    }
  }
  gear79Info() {
    const d = (r) => Math.round(r * 1800 / Math.PI) / 10;
    const out = { on: GEAR79.on };
    for (const g of this.g79 || []) {
      out[g.key] = { R: Math.round(g.R * 1000) / 10, pivot: g.pivot.position.toArray().map((v) => Math.round(v * 1000) / 10),
        swing: g.ang.map(d), peak: d(g.peak) };
      g.peak = 0;
    }
    return out;
  }
  drape68Step(dt) {
    const D = DRAPE68, U = DRAPE68_U;
    U.uDr68W.value.z = D.on ? 1 : 0;
    if (!D.on || !(dt > 0)) return;
    dt = Math.min(dt, 0.05);
    const H = this.p.Hips, Hd = this.p.Head, T = this.p.Torso;
    this.root.updateMatrixWorld(true);
    const Z = DR68_TMP;
    const Hm = H.matrixWorld, qH = H.getWorldQuaternion(Z.qH);
    const hy0 = H.userData.rest.pos.y;
    let S = this.dr68;
    const anchors = Z.anchors, radials = Z.radials;
    const down = Z.down, hipDown = Z.hipDown.copy(down).applyQuaternion(qH);
    const tilt = Math.acos(Math.max(-1, Math.min(1, -hipDown.y)));
    const hangK = D.hang * (1 - smooth(clamp01((tilt - D.hangMax * 0.6) / (D.hangMax * 0.4))));
    const qc = Z.qc.identity().slerp(Z.qU.setFromUnitVectors(hipDown, down), hangK);
    if (!S) {
      S = this.dr68 = { hemL: [], beltL: [], x: [], v: [], A: [], d: [], hood: null, sh: null, clk: 0, peak: {}, prevState: this.state,
        planted: [true, true], yawPrev: this.facing, yawRate: 0, gustNow: 0 };
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, s = Math.sin(a), c = -Math.cos(a);
        S.hemL.push(new THREE.Vector3(s * D.ring[1], D.hemY - hy0, c * D.ring[1]));
        S.beltL.push(new THREE.Vector3(s * D.ring[0], D.beltY - hy0, c * D.ring[0]));
        S.d.push(new THREE.Vector3());
      }
    }
    const L = S.hemL[0].distanceTo(S.beltL[0]);
    for (let i = 0; i < 8; i++) {
      const B = Z.B.copy(S.beltL[i]).applyMatrix4(Hm);
      anchors[i].copy(S.hemL[i]).applyMatrix4(Hm).sub(B).applyQuaternion(qc).add(B);
      radials[i].set(S.hemL[i].x, 0, S.hemL[i].z).normalize().applyQuaternion(qH);
    }
    let fresh = !S.x.length;
    for (let i = 0; !fresh && i < 8; i++) if (anchors[i].distanceTo(S.A[i]) > 1.5) fresh = true;
    if (fresh) {
      S.x = anchors.map((a) => a.clone()); S.v = anchors.map(() => new THREE.Vector3()); S.A = anchors.map((a) => a.clone());
    }
    const st = this.state;
    if (st !== S.prevState) {
      if (st === 'swing') { const k = D.kickSwing * (0.5 + 0.5 * (this.swingCharge || 0)); S.v.forEach((v, i) => v.addScaledVector(radials[i], k)); }
      if (st === 'dodge') S.v.forEach((v, i) => { v.addScaledVector(radials[i], D.kickDodge); v.y += D.kickDodge * 0.5; });
      S.prevState = st;
    }
    const g = this.g;
    if (g && g.active && g.feet) for (let i = 0; i < g.feet.length; i++) {
      const F = g.feet[i];
      if (F.planted && !S.planted[i]) { const k = D.kickPlant * Math.min(1.5, (this.speed || 0) / 4.3); for (const v of S.v) v.y -= k; }
      S.planted[i] = !!F.planted;
    }
    const gust = typeof window !== 'undefined' && window.__wind56 && window.__wind56.cfg && window.__wind56.cfg.on ? (window.__wind56.gust || 0) : 0;
    S.gustNow = gust;
    S.clk += dt;
    const K = (2 * Math.PI * D.hz) ** 2, C = 2 * D.zeta * 2 * Math.PI * D.hz;
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    const acc = Z.acc, aS = Z.aS, vA = Z.vA, dv = Z.dv;
    for (let i = 0; i < 8; i++) {
      vA.subVectors(anchors[i], S.A[i]).divideScalar(dt);
      const wf = gust * D.wind * (0.75 + 0.25 * Math.sin(S.clk * 2.3 + i * 1.7));
      for (let j = 1; j <= n; j++) {
        aS.lerpVectors(S.A[i], anchors[i], j / n);
        acc.subVectors(aS, S.x[i]).multiplyScalar(K)
          .addScaledVector(dv.subVectors(S.v[i], vA), -C).addScaledVector(S.v[i], -D.air);
        acc.x += D.windDir[0] * wf; acc.z += D.windDir[1] * wf;
        S.v[i].addScaledVector(acc, h);
        S.x[i].addScaledVector(S.v[i], h);
      }
    }
    const inv = Z.inv.copy(Hm).invert(), tmp = Z.tmp;
    let mx = 0;
    for (let i = 0; i < 8; i++) {
      const d = tmp.copy(S.x[i]).applyMatrix4(inv).sub(S.hemL[i]);
      let dh = Math.hypot(d.x, d.z);
      if (dh > D.max * 1.6) {
        d.x *= D.max * 1.6 / dh; d.z *= D.max * 1.6 / dh; dh = D.max * 1.6;
        S.x[i].copy(S.hemL[i]).add(d).applyMatrix4(Hm); S.v[i].multiplyScalar(0.6);
      }
      const ds = dh > 1e-6 ? D.max * Math.tanh(dh / D.max) / dh : 1;
      dh *= ds;
      const rise = L - Math.sqrt(Math.max(0, L * L - dh * dh));
      S.d[i].set(d.x * ds, Math.max(-D.yMax, Math.min(D.yMax, d.y * D.yK)) + rise, d.z * ds);
      U.uDr68D.value[i].copy(S.d[i]);
      mx = Math.max(mx, S.d[i].length());
      S.A[i].copy(anchors[i]);
    }
    if (DODGE125.on) this.skirt125(dt, S, Hm, qH);
    else DRAPE68_U.uDr68C.value.set(0, 0, 0);
    let yr = this.facing - S.yawPrev; yr = Math.atan2(Math.sin(yr), Math.cos(yr)) / dt; S.yawPrev = this.facing;
    S.yawRate += (yr - S.yawRate) * (1 - Math.exp(-12 * dt));
    const tag = st === 'move' ? (Math.abs(S.yawRate) > 2 ? 'turn' : (this.speed || 0) > 3 ? 'run' : (this.speed || 0) > 0.3 ? 'walk' : 'idle') : st;
    S.peak[tag] = Math.max(S.peak[tag] || 0, mx);
    S.maxNow = mx;
    for (let k = 0; k < 2; k++) {
      const o = this.p[DR68_LEGS[k]], ax = Z.ax.set(0, -1, 0).applyQuaternion(o.quaternion), r = o.userData.rest;
      const ax0 = Z.ax0.set(0, -1, 0).applyEuler(r.rot);
      U.uDr68LA.value[k].copy(o.position).addScaledVector(ax, D.leg.top);
      U.uDr68LB.value[k].copy(o.position).addScaledVector(ax, LEG * o.scale.y);
      U.uDr68LA0.value[k].copy(r.pos).addScaledVector(ax0, D.leg.top);
      U.uDr68LB0.value[k].copy(r.pos).addScaledVector(ax0, LEG);
    }
    {
      const HH = D.hood, tipL = Z.tipL.set(HH.tip[0], HH.tip[1], HH.tip[2]), a = Z.a.copy(tipL).applyMatrix4(Hd.matrixWorld);
      if (!S.hood || fresh || a.distanceTo(S.hood.A) > 1.5) S.hood = { x: a.clone(), v: new THREE.Vector3(), A: a.clone() };
      const P = S.hood, Kh = (2 * Math.PI * HH.hz) ** 2, Ch = 2 * HH.zeta * 2 * Math.PI * HH.hz;
      vA.subVectors(a, P.A).divideScalar(dt);
      for (let j = 1; j <= n; j++) {
        aS.lerpVectors(P.A, a, j / n);
        acc.subVectors(aS, P.x).multiplyScalar(Kh).addScaledVector(dv.subVectors(P.v, vA), -Ch);
        acc.x += D.windDir[0] * gust * D.wind * 0.3; acc.z += D.windDir[1] * gust * D.wind * 0.3;
        P.v.addScaledVector(acc, h); P.x.addScaledVector(P.v, h);
      }
      P.A.copy(a);
      const d = Z.d.copy(P.x).applyMatrix4(Z.invHd.copy(Hd.matrixWorld).invert()).sub(tipL);
      if (d.length() > HH.max * 1.6) { d.setLength(HH.max * 1.6); P.x.copy(tipL).add(d).applyMatrix4(Hd.matrixWorld); P.v.multiplyScalar(0.6); }
      d.y *= 0.5;
      const dl = d.length();
      if (dl > 1e-6) d.multiplyScalar(HH.max * Math.tanh(dl / HH.max) / dl);
      U.uDr68H.value.copy(d);
      S.hoodNow = d.length();
    }
    {
      const SH = D.shoulder, y = T.getWorldPosition(tmp).y;
      if (!S.sh || fresh) S.sh = { x: y, v: 0, A: y };
      const P = S.sh, Ks = (2 * Math.PI * SH.hz) ** 2, Cs = 2 * SH.zeta * 2 * Math.PI * SH.hz, va = (y - P.A) / dt;
      for (let j = 1; j <= n; j++) {
        const ay = P.A + (y - P.A) * j / n;
        P.v += (Ks * (ay - P.x) - Cs * (P.v - va)) * h; P.x += P.v * h;
      }
      P.A = y;
      const s = Math.max(-SH.max, Math.min(SH.max, P.x - y));
      if (s !== P.x - y) { P.x = y + s; P.v *= 0.6; }
      U.uDr68S.value = s;
    }
    U.uDr68W.value.x = gust; U.uDr68W.value.y = S.clk;
  }
  skirt125(dt, S, Hm, qH) {
    const K = DODGE125.skirt, U = DRAPE68_U.uDr68D.value, Z = D125_TMP, st = this.state;
    const A = this.sk125 || (this.sk125 = { fold: 0, lift: new Float32Array(8), n: 0 });
    const lx = this.p.LegL.rotation.x, rx = this.p.LegR.rotation.x;
    let want = 0;
    if (st === 'dodge' || st === 'tech' || st === 'down' || st === 'dead') {
      if (lx < -K.foldMin && rx < -K.foldMin) want = Math.max(lx, rx) + K.foldMin;
      else if (lx > K.foldMin && rx > K.foldMin) want = Math.min(lx, rx) - K.foldMin;
    }
    if (!Number.isFinite(want)) want = 0;
    A.fold += (want - A.fold) * (1 - Math.exp(-K.foldRate * dt));
    if (!Number.isFinite(A.fold)) A.fold = 0;
    let ks = 1 - (1 - Math.min(1, Math.min(this.p.LegL.scale.y, this.p.LegR.scale.y) + K.over)) * clamp01(Math.abs(A.fold) / K.foldFull);
    if (!Number.isFinite(ks)) ks = 1;
    const R = ROLL131.skirt, roll = st === 'dodge' || st === 'tech';
    let g = A.g131 || 0;
    g += ((ROLL131.on && roll ? smooth(clamp01(Math.abs(A.fold) / R.full)) : 0) - g) * (1 - Math.exp(-R.rate * dt));
    if (!Number.isFinite(g) || g < 1e-4) g = 0;
    A.g131 = g;
    const kl = ks + (Math.min(ks, R.len) - ks) * g, kw = ks + (Math.min(ks, R.squeeze) - ks) * g, kx = 1 + (R.squeeze - 1) * g;
    const sw = 1 + (R.swing - 1) * g, liftMax = K.liftMax + (Math.min(K.liftMax, R.liftMax) - K.liftMax) * g;
    const c = Math.cos(A.fold), s = Math.sin(A.fold), kG = 1 - Math.exp(-K.groundRate * dt);
    const up = Z.up.set(0, 1, 0).applyQuaternion(Z.q.copy(qH).invert()), py = this.p.LegL.position.y, pz = this.p.LegL.position.z;
    let n = 0, mx = 0, my = 0, mz = 0;
    for (let i = 0; i < 8; i++) {
      const h = S.hemL[i], y = h.y - py, z = h.z - pz, yk = y * kl, zk = z * kw;
      const fy = yk * c - zk * s - y, fz = yk * s + zk * c - z, fx = h.x * (kx - 1);
      if (g > 0) U[i].multiplyScalar(sw);
      const v = Z.v.set(h.x + U[i].x + fx, h.y + U[i].y + fy, h.z + U[i].z + fz).applyMatrix4(Hm);
      let need = 0;
      if (v.y - this.pos.y < 0.3) { need = Math.max(0, Math.min(liftMax, heightAt(v.x, v.z) + K.ground - v.y)); n++; }
      if (!Number.isFinite(need)) need = 0;
      let l = A.lift[i] + (need - A.lift[i]) * kG;
      if (!Number.isFinite(l) || l < 1e-4) l = 0;
      A.lift[i] = l;
      U[i].x += fx + up.x * l; U[i].y += fy + up.y * l; U[i].z += fz + up.z * l;
      mx += fx + up.x * l; my += fy + up.y * l; mz += fz + up.z * l;
    }
    const C = DRAPE68_U.uDr68C.value;
    if (ROLL131.on && Number.isFinite(mx + my + mz)) C.set(mx / 8, my / 8, mz / 8); else C.set(0, 0, 0);
    A.n = n;
  }
  drape68Info() {
    const S = this.dr68, r = (v, k = 1) => +(v || 0).toFixed(k);
    if (!S) return { on: DRAPE68.on, active: false };
    const D = DRAPE68, U = DRAPE68_U, P = this.p.Hips.geometry.attributes.position, y0 = this.p.Hips.userData.rest.pos.y;
    const sm = (t) => t * t * (3 - 2 * t), q = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Vector3();
    let pen = 0, pen0 = 0;
    const seg = (v, A, B) => { const ab = B.clone().sub(A); const t = clamp01(v.clone().sub(A).dot(ab) / ab.lengthSq()); return c.copy(A).addScaledVector(ab, t).distanceTo(v); };
    for (let i = 0; i < P.count; i += 2) {
      p.fromBufferAttribute(P, i);
      const t = clamp01((D.beltY - (p.y + y0)) / (D.beltY - D.hemY)), w = t * t * (2 - t);
      if (w < 0.02) continue;
      const a = Math.atan2(p.x, -p.z), fi = ((a / (Math.PI / 4)) % 8 + 8) % 8, i0 = Math.min(7, Math.floor(fi)), i1 = i0 === 7 ? 0 : i0 + 1, f = sm(fi - Math.floor(fi));
      const d = U.uDr68D.value[i0].clone().lerp(U.uDr68D.value[i1], f).multiplyScalar(w * sm(clamp01((Math.hypot(p.x, p.z) - 0.03) / 0.06)));
      q.copy(p).add(d);
      for (let k = 0; k < 2; k++) {
        const rest = Math.max(0, D.leg.r - seg(p, U.uDr68LA0.value[k], U.uDr68LB0.value[k]));
        pen = Math.max(pen, Math.max(0, D.leg.r - seg(q, U.uDr68LA.value[k], U.uDr68LB.value[k])) - rest);
        pen0 = Math.max(pen0, Math.max(0, D.leg.r - seg(p, U.uDr68LA.value[k], U.uDr68LB.value[k])) - rest);
      }
    }
    const peak = {};
    for (const [k, v] of Object.entries(S.peak)) peak[k] = r(v * 100);
    S.peak = {};
    return {
      on: D.on, state: this.state, gust: r(S.gustNow, 2), maxHemCm: r(S.maxNow * 100), peakCm: peak,
      hem: S.d.map((d) => [r(d.x * 100), r(d.y * 100), r(d.z * 100)]),
      hoodCm: r(S.hoodNow * 100, 2), shoulderMm: r(U.uDr68S.value * 1000, 2),
      legPenCm: r(pen * 100), legPenRigidCm: r(pen0 * 100),
    };
  }
  gaitInfo() {
    const g = this.g, r = (v, n = 2) => +(v || 0).toFixed(n);
    if (!g) return { on: HUNTER_GAIT.on, active: false };
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f), O = this.out;
    const info = {
      on: HUNTER_GAIT.on, active: g.active, state: this.state, mode: g.mode, w: r(g.w), speed: r(g.speed), hz: r(g.hz),
      duty: r(g.duty), phase: r(g.phase, 3), run: r(g.run),
      feet: g.feet.map((F, i) => {
        const dx = F.x - this.pos.x, dz = F.z - this.pos.z;
        return { leg: i ? 'R' : 'L', planted: F.planted, ahead: r(dx * sf + dz * cf), side: r(dx * cf - dz * sf), lift: r(F.h, 3), slipCm: r(F.slip * 100, 1) };
      }),
      pelvisCm: r(O.hipsY * 100, 1), swayCm: r((O.hipsX || 0) * 100, 1), leanDeg: r(O.torsoX * 57.3, 1), bankDeg: r(O.torsoZ * 57.3, 1),
      turnPlant: g.plantT >= 0, breath: g.breathT >= 0, steps: g.steps, settleSteps: g.settleSteps, drags: g.drags,
      slipMaxCm: r(g.slipMax * 100, 1),
    };
    g.slipMax = 0;
    return info;
  }
  gaitStep(dt, ctx, wish, hasMove) {
    const G = HUNTER_GAIT;
    this.gaitHook();
    if (!this.gJl) return;
    let g = this.g;
    if (!g) {
      const foot = () => ({ planted: true, x: this.pos.x, z: this.pos.z, sx: 0, sz: 0, h0: 0, h: 0, u: 1, lift: 0, over: false, slip: 0,
        yaw: this.facing, y0: this.facing, strain: 0, sh97: 0 });
      g = this.g = {
        feet: [foot(), foot()], phase: 0, hz: 0, duty: G.duty[0], run: 0, mode: 'stand', w: 0, active: false,
        vx: 0, vz: 0, speed: 0, fwdV: 0, acc: 0, yawRate: 0, lastFacing: this.facing, px: this.pos.x, pz: this.pos.z,
        bobY: 0, bobV: 0, plantT: -1, plantDir: 0, plantCool: 0, breathT: -1, breathPending: false,
        nL: 0, nR: 0, steps: 0, settleSteps: 0, drags: 0, slipMax: 0, prevState: null, off: {},
      };
    }
    const want = G.on && this.state === 'move';
    g.dt = dt; g.n97 = (g.n97 || 0) + 1;
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f);
    const mdx = this.pos.x - g.px, mdz = this.pos.z - g.pz, jump = mdx * mdx + mdz * mdz > 2.25;
    g.px = this.pos.x; g.pz = this.pos.z;
    if (dt > 1e-5) {
      const k = 1 - Math.exp(-20 * dt);
      g.vx += ((jump ? 0 : mdx / dt) - g.vx) * k; g.vz += ((jump ? 0 : mdz / dt) - g.vz) * k;
      let dy = f - g.lastFacing; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      g.yawRate += (dy / dt - g.yawRate) * (1 - Math.exp(-10 * dt));
      const fv = g.vx * sf + g.vz * cf;
      g.acc += ((fv - g.fwdV) / dt - g.acc) * (1 - Math.exp(-8 * dt));
      g.fwdV = fv;
      if (!Number.isFinite(g.vx + g.vz + g.yawRate + g.acc + g.fwdV)) { g.vx = 0; g.vz = 0; g.yawRate = 0; g.acc = 0; g.fwdV = 0; }
    }
    g.lastFacing = f;
    const h55 = want && !jump && this.d55 && this.d55.hand ? this.d55.hand : null;
    if (h55) { g.vx = 0; g.vz = 0; g.acc = 0; g.fwdV = 0; g.yawRate = 0; }
    else if (!G.on && this.d55 && this.d55.hand) this.d55.hand = null;
    g.speed = Math.hypot(g.vx, g.vz);
    const sp = g.speed;
    const rm = THREE.MathUtils.smoothstep(sp, G.walkTo[0], G.walkTo[1]);
    g.run = rm;
    const track = G.track[0] + (G.track[1] - G.track[0]) * rm;
    const restL = (i) => [(this.gHip.x + this.gJl[i].x) * track, this.gHip.z + this.gJl[i].z];
    const W = (lx, lz) => [this.pos.x + lx * cf + lz * sf, this.pos.z - lx * sf + lz * cf];
    if (want && (!g.active || jump || (g.prevState !== 'move' && (this.plant > 0.5 || h55)))) {
      const fromDrawn = this.plant > 0.5 && !jump;
      for (let i = 0; i < 2; i++) {
        const F = g.feet[i];
        if (h55) { F.x = h55[i].x; F.z = h55[i].z; }
        else { const [lx, lz] = fromDrawn ? this.gaitFootLocal(i, this.out) : restL(i); [F.x, F.z] = W(lx, lz); }
        F.planted = true; F.u = 1; F.h = 0; F.h0 = 0; F.over = false; F.slip = 0; F.yaw = f;
      }
      if (fromDrawn || jump || h55) g.w = 1;
      g.active = true; g.mode = 'stand'; g.bobY = 0; g.bobV = 0; g.plantT = -1; g.breathT = -1; g.breathPending = !!h55;
    }
    if (h55) this.d55.hand = null;
    g.prevState = this.state;
    if (!g.active) { g.off = {}; return; }
    if (!want) {
      const r = this.state === 'charge' || this.state === 'swing' || this.state === 'forge' ? G.blendOut[0] : G.blendOut[1];
      g.w *= Math.exp(-r * dt);
      for (const F of g.feet) if (!F.planted) { F.planted = true; F.h = 0; F.u = 1; }
      g.off = {}; g.plantT = -1; g.breathT = -1; g.breathPending = false;
      if (g.w < 1e-3) { g.w = 0; g.active = false; }
      return;
    }
    g.w = Math.min(1, g.w + G.blendIn * dt);
    const [v0, v1, v2] = G.dutyV;
    g.duty = sp <= v0 ? G.duty[0]
      : sp <= v1 ? G.duty[0] + (G.duty[1] - G.duty[0]) * (sp - v0) / (v1 - v0)
        : G.duty[1] + (G.duty[2] - G.duty[1]) * Math.min(1, (sp - v1) / (v2 - v1));
    g.hz = G.hz[0] + G.hz[1] * sp;
    const liftA = (G.lift[0] + (G.lift[1] - G.lift[0]) * rm) * (1 + 0.15 * clamp01((sp - v1) / (v2 - v1)));
    const contact = sp * g.duty / g.hz;
    const dirx = sp > 0.1 ? g.vx / sp : sf, dirz = sp > 0.1 ? g.vz / sp : cf;
    const vol = G.stepVol[0] + G.stepVol[1] * sp;
    const land = (F, v) => {
      F.planted = true; F.u = 1; F.h = 0; F.over = false; g.steps++;
      g.bobV -= G.landSink * Math.min(1.2, sp / v1);
      if (g.w > 0.3) ctx.sfx?.step?.(v);
    };
    const liftOff = (F, amp) => { F.planted = false; F.sx = F.x; F.sz = F.z; F.h0 = 0; F.u = 0; F.u0 = 0; F.lift = amp; F.over = false; F.y0 = F.yaw; };
    const s97 = STRIDE97.on, wrap = wrapA97;
    for (const F of g.feet) {
      if (!s97) { F.yaw = f; continue; }
      if (!F.planted) continue;
      const d = wrap(F.yaw - f), m = STRIDE97.twistMax;
      if (Math.abs(d) <= m) continue;
      const ny = f + Math.sign(d) * m, t = STRIDE97.toe;
      F.x += t * (Math.sin(F.yaw) - Math.sin(ny)); F.z += t * (Math.cos(F.yaw) - Math.cos(ny));
      F.yaw = ny;
    }
    g.plantCool = Math.max(0, g.plantCool - dt);
    if (g.plantT >= 0) { g.plantT += dt; if (g.plantT >= G.plantT) g.plantT = -1; }
    if (hasMove && g.plantT < 0 && g.plantCool <= 0 && sp > G.sharpMinV) {
      let d = Math.atan2(wish.x, wish.z) - f; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > G.sharpTurn) {
        g.plantT = 0; g.plantDir = Math.sign(d); g.plantCool = G.plantT + 0.3;
        if (g.w > 0.3) ctx.sfx?.step?.(vol * 1.5);
      }
    }
    const pb = g.plantT >= 0 ? Math.sin(Math.PI * g.plantT / G.plantT) : 0;
    if (g.mode === 'stand' && sp > G.startV) {
      g.mode = 'cycle'; g.breathT = -1; g.breathPending = false;
      const sw = g.feet.findIndex((F) => !F.planted);
      const fp = Math.max(0.5, g.duty);
      let lead;
      if (sw >= 0) {
        const F = g.feet[sw];
        lead = sw; F.sx = F.x; F.sz = F.z; F.h0 = F.h; F.u = 0; F.u0 = Math.min(0.8, (fp - g.duty) / (1 - g.duty)); F.y0 = F.yaw;
      } else {
        const pr = g.feet.map((F) => (F.x - this.pos.x) * dirx + (F.z - this.pos.z) * dirz);
        lead = pr[0] <= pr[1] ? 0 : 1;
      }
      g.phase = lead === 0 ? fp % 1 : (fp + 0.5) % 1;
    } else if (g.mode === 'cycle' && sp < G.stopV) {
      g.mode = 'stand'; g.breathPending = true;
      if (STRIDE97.on) g.tpV = (g.tpV || 0) + STRIDE97.stopNod * (g.vRecent || 0);
      for (const F of g.feet) if (!F.planted) { F.sx = F.x; F.sz = F.z; F.h0 = F.h; F.u = 0; F.lift = G.settleLift; F.y0 = F.yaw; }
    }
    let stanceSin = 0;
    if (g.mode === 'cycle') {
      const boost97 = s97 ? 1 + STRIDE97.boostMax * clamp01((Math.max(g.feet[0].strain || 0, g.feet[1].strain || 0) - STRIDE97.boostFrom) / (1 - STRIDE97.boostFrom)) : 1;
      g.boost97 = boost97;
      g.phase = (g.phase + g.hz * dt * boost97 * (pb > 0 ? (s97 ? STRIDE97.plantCadence97 : G.plantCadence) : 1)) % 1;
      for (let i = 0; i < 2; i++) {
        const F = g.feet[i], fp = (g.phase + i * 0.5) % 1, inSwing = fp >= g.duty;
        if (F.planted && inSwing) liftOff(F, liftA);
        else if (!F.planted && !inSwing) land(F, vol);
        if (F.planted) { stanceSin = Math.max(stanceSin, Math.sin(Math.PI * clamp01(fp / g.duty))); continue; }
        const u0 = F.u0 || 0;
        F.u = Math.max(F.u, clamp01(((fp - g.duty) / (1 - g.duty) - u0) / (1 - u0)));
        const tl = (1 - fp) / Math.max(0.3, g.hz), rl = restL(i), [tx, tz] = W(rl[0], rl[1]);
        const ax = tx + g.vx * tl + dirx * G.ahead * contact, az = tz + g.vz * tl + dirz * G.ahead * contact;
        const e = smooth(F.u);
        F.x = F.sx + (ax - F.sx) * e; F.z = F.sz + (az - F.sz) * e;
        F.h = F.h0 * (1 - F.u) + F.lift * Math.sin(Math.PI * F.u);
        swingYaw97(F, f, e);
      }
    } else {
      let swinging = false;
      for (let i = 0; i < 2; i++) {
        const F = g.feet[i];
        if (F.planted) continue;
        swinging = true;
        F.u = Math.min(1, F.u + dt / G.settleT);
        const rl = restL(i), [tx, tz] = W(rl[0], rl[1]), e = smooth(F.u);
        F.x = F.sx + (tx - F.sx) * e; F.z = F.sz + (tz - F.sz) * e;
        F.h = F.h0 * (1 - F.u) + F.lift * Math.sin(Math.PI * F.u);
        swingYaw97(F, f, e);
        if (F.u >= 1) land(F, G.stepVol[0] * 0.7);
      }
      if (!swinging) {
        let best = -1, bd = G.settleTol;
        for (let i = 0; i < 2; i++) {
          const F = g.feet[i], rl = restL(i), [tx, tz] = W(rl[0], rl[1]), tw = s97 ? Math.abs(wrap(F.yaw - f)) : 0;
          const d = F.over ? Infinity : Math.max(Math.hypot(F.x - tx, F.z - tz), tw > STRIDE97.twistTol ? G.settleTol + tw : 0);
          if (d > bd) { best = i; bd = d; }
        }
        if (best >= 0) { liftOff(g.feet[best], G.settleLift); g.settleSteps++; }
        else if (g.breathPending) { g.breathPending = false; g.breathT = 0; }
      }
    }
    if (g.breathT >= 0) { g.breathT += dt; if (g.breathT >= G.breathT) g.breathT = -1; }
    const bb = g.breathT >= 0 ? Math.sin(Math.PI * g.breathT / G.breathT) : 0;
    const [ks, kd] = G.spring;
    g.bobV += (-ks * g.bobY - kd * g.bobV) * dt;
    g.bobY = Math.max(-0.08, Math.min(0.04, g.bobY + g.bobV * dt));
    const mv = THREE.MathUtils.smoothstep(sp, 0.15, 1.2), norm = Math.max(0.15, contact * 0.5 + 0.1), kf = 1 - Math.exp(-18 * dt);
    for (let i = 0; i < 2; i++) {
      const F = g.feet[i], lz = (F.x - this.pos.x) * sf + (F.z - this.pos.z) * cf - restL(i)[1];
      const n = Math.max(-1.2, Math.min(1.2, lz / norm));
      if (i) g.nR += (n - g.nR) * kf; else g.nL += (n - g.nL) * kf;
    }
    const lerp = (p) => p[0] + (p[1] - p[0]) * rm;
    const dYaw = (g.nR - g.nL) * 0.5 * mv;
    const bank = Math.max(-G.turnLeanMax, Math.min(G.turnLeanMax, G.turnLean * Math.atan(sp * g.yawRate / 9.81)));
    const sL = Math.sign(this.gHip.x + this.gJl[0].x) || -1;
    const sway = lerp(G.sway) * sL * Math.cos(2 * Math.PI * (g.phase - g.duty / 2)) * mv;
    const hipsRY = lerp(G.hipYaw) * dYaw, torsoY = -lerp(G.torsoYaw) * dYaw;
    const accT = Math.max(G.accLeanMax[0], Math.min(G.accLeanMax[1], (g.acc * G.accLean) || 0));
    g.vRecent = Math.max(sp, (g.vRecent || 0) * Math.exp(-1.5 * dt)) || 0;
    if (STRIDE97.on) {
      const wT = 2 * Math.PI * STRIDE97.torsoHz;
      g.tpV = (g.tpV || 0) + (wT * wT * (accT - (g.tp || 0)) - 2 * STRIDE97.torsoZeta * wT * g.tpV) * dt;
      g.tp = Math.max(-0.2, Math.min(0.25, (g.tp || 0) + g.tpV * dt));
      if (!Number.isFinite(g.tp + g.tpV)) { g.tp = 0; g.tpV = 0; }
    } else { g.tp = accT; g.tpV = 0; }
    g.off = {
      hipsY: -lerp(G.crouch) * mv - rm * G.dropRun * stanceSin * mv + g.bobY - G.plantDip * pb - G.breath * bb,
      hipsX: sway - 0.05 * bank,
      hipsRY,
      torsoX: (STRIDE97.on ? g.tp : Math.max(G.accLeanMax[0], Math.min(G.accLeanMax[1], g.acc * G.accLean))) + 0.05 * pb - 0.02 * bb,
      torsoY,
      torsoZ: -bank - g.plantDir * G.plantLean * pb,
      headY: -(hipsRY + torsoY) * G.headSteady + g.plantDir * G.plantHead * pb,
      armLX: lerp(G.armL) * g.nL * mv,
      armRX: lerp(G.armR) * g.nR * mv,
    };
  }
  gaitLegs(O) {
    const g = this.g;
    if (!g || !g.active || g.w < 1e-4) return;
    const G = HUNTER_GAIT, w = g.w, moving = this.state === 'move';
    const carry = moving && this.gCarry;
    const before = carry ? { armRX: O.armRX, torsoX: O.torsoX, hipsY: O.hipsY, handRY: O.handRY } : null;
    for (const k in g.off) O[k] = (O[k] || 0) + g.off[k] * w;
    const f = this.facing, sf = Math.sin(f), cf = Math.cos(f), y0 = this.pos.y;
    const yaw = O.hipsRY + O.hipTwist, H0 = LEG + O.hipsY, Lmax = LEG * G.maxScale;
    const legs = [];
    let low = 0;
    for (let i = 0; i < 2; i++) {
      const F = g.feet[i], [jx, jz] = this.gaitJoint(i, O);
      const dx = F.x - this.pos.x, dz = F.z - this.pos.z;
      const lx = dx * cf - dz * sf, lz = dx * sf + dz * cf;
      const gH = Math.max(-0.4, Math.min(0.4, heightAt(F.x, F.z) - y0));
      const wc = F.planted ? 1 : Math.max(1 - smooth(clamp01(F.u / 0.2)), smooth(clamp01((F.u - 0.75) / 0.25)));
      if (F.planted) low = Math.max(low, -gH);
      legs.push({ F, jx, jz, dx: lx - jx, dz: lz - jz, gH, wc });
    }
    let H = H0;
    for (const l of legs) {
      const cap = l.gH + l.F.h + Math.sqrt(Math.max(0, Lmax * Lmax - l.dx * l.dx - l.dz * l.dz));
      if (H > cap) H -= l.wc * (H - cap);
    }
    H = Math.max(H, H0 - G.sinkMax - low);
    const s97 = STRIDE97.on, S7 = STRIDE97;
    for (let i = 0; i < 2; i++) {
      const l = legs[i], F = l.F;
      F.strain = 0;
      F.sh97 = 0;
      if (F.planted && moving) {
        const vv = H - l.gH, r2 = Lmax * Lmax - vv * vv, d2 = l.dx * l.dx + l.dz * l.dz;
        if (g.mode === 'cycle') {
          const vlx = (g.vx * cf - g.vz * sf) / 30, vlz = (g.vx * sf + g.vz * cf) / 30;
          const px = l.dx - vlx, pz = l.dz - vlz, p2 = px * px + pz * pz;
          F.strain = p2 <= d2 ? 0 : r2 > 0 ? Math.sqrt(p2 / r2) : 1;
        }
        if (r2 > 0 && d2 > r2 + 1e-6) {
          const s = Math.sqrt(r2 / d2);
          l.dx *= s; l.dz *= s;
          const lx = l.jx + l.dx, lz = l.jz + l.dz;
          F.x = this.pos.x + lx * cf + lz * sf; F.z = this.pos.z - lx * sf + lz * cf;
          g.drags++;
          if (g.mode === 'stand') F.over = true;
        }
      }
      let lift = 0, ex = l.dx, ez = l.dz;
      if (s97) {
        let dl = F.yaw - f;
        dl = Math.atan2(Math.sin(dl), Math.cos(dl));
        const cd = Math.cos(dl), sd = Math.sin(dl), bs = Math.sin(f + dl), bc = Math.cos(f + dl);
        ex = l.dx * cd - l.dz * sd; ez = l.dx * sd + l.dz * cd;
        if (F.planted && g.mode === 'cycle') F.strain = Math.max(F.strain, Math.abs(dl) / S7.twistMax);
        if (i) O.legRY97 = dl * w; else O.legLY97 = dl * w;
        const gT = Math.max(-0.4, Math.min(0.4, heightAt(F.x + bs * S7.toe, F.z + bc * S7.toe) - y0)) - l.gH;
        const gB = Math.max(-0.4, Math.min(0.4, heightAt(F.x - bs * S7.heel, F.z - bc * S7.heel) - y0)) - l.gH;
        let nT = 0, nB = 0, ca = 1;
        for (let it = 0; it < 2; it++) {
          const a = Math.atan2(-ez, Math.max(0.15, H - l.gH - F.h - lift)), sa = Math.sin(a);
          ca = Math.cos(a);
          nT = gT + S7.toe * sa; nB = gB - S7.heel * sa;
          lift = Math.max(0, Math.min(S7.liftMax, Math.max(nT, nB)));
        }
        const sh = nT >= nB ? S7.toe * (1 - ca) * smooth(clamp01(nT / S7.pivot)) : -S7.heel * (1 - ca) * smooth(clamp01(nB / S7.pivot));
        ez += sh;
        F.sh97 = sh;
        this.lift97Max = Math.max(this.lift97Max || 0, lift);
      }
      const v = Math.max(0.15, H - l.gH - F.h - lift), len = Math.hypot(ex, v, ez);
      const S = Math.max(G.minScale, Math.min(G.maxScale, len / LEG));
      const ax = Math.atan2(-ez, v), az = Math.asin(Math.max(-1, Math.min(1, ex / len)));
      if (i === 0) {
        O.legLX += (ax - O.legLX) * w; O.legLZ += (az - O.legLZ) * w;
        O.legLS = (O.legLS ?? 1) + (S - (O.legLS ?? 1)) * w;
      } else {
        O.legRX += (ax - O.legRX) * w; O.legRZ += (az - O.legRZ) * w;
        O.legRS = (O.legRS ?? 1) + (S - (O.legRS ?? 1)) * w;
      }
    }
    O.hipsY += (H - LEG - O.hipsY) * w;
    O.legY = (O.legY || 0) + (-yaw - (O.legY || 0)) * w;
    for (let i = 0; i < 2; i++) {
      const F = g.feet[i];
      if (!F.planted || w < 0.99 || !moving) { F.slip = 0; continue; }
      const [lx, lz] = this.gaitFootLocal(i, O), sh = F.sh97 || 0, by = STRIDE97.on ? F.yaw : f;
      F.slip = Math.hypot(this.pos.x + lx * cf + lz * sf - F.x - Math.sin(by) * sh, this.pos.z - lx * sf + lz * cf - F.z - Math.cos(by) * sh);
      g.slipMax = Math.max(g.slipMax, F.slip);
    }
    if (carry) O.handRX += this.carryHandRX(O) - this.carryHandRX(before);
    const B7 = STRIDE97.blade, dt7 = g.dt || 0;
    const hy = this.pos.y + O.hipsY;
    const cont = g.l97 === g.n97 - 1;
    g.l97 = g.n97;
    if (!carry || !STRIDE97.on || !(dt7 > 0) || !cont) {
      g.bl = 0; g.blv = 0; g.hy2 = hy; g.hy1 = hy; g.bw97 = 0;
    } else if (g.bw97++ < 1) {
      g.hy2 = g.hy1; g.hy1 = hy;
    } else {
      const ay = Math.max(-40, Math.min(40, (hy - 2 * g.hy1 + g.hy2) / (dt7 * dt7)));
      g.hy2 = g.hy1; g.hy1 = hy;
      const tgt = (-B7.vert * ay - B7.fwd * g.acc) || 0;
      const wB = 2 * Math.PI * B7.hz;
      g.blv += (wB * wB * (tgt - g.bl) - 2 * B7.zeta * wB * g.blv) * dt7;
      g.bl += g.blv * dt7;
      g.bl = Math.max(-B7.max, Math.min(B7.max, g.bl));
      if (!Number.isFinite(g.bl + g.blv)) { g.bl = 0; g.blv = 0; g.bw97 = 0; }
      O.handRX += Math.max(-0.3 * B7.max, g.bl) * w;
    }
  }
  applyPose() {
    const P = this.out, p = this.p;
    const r = (o) => o.userData.rest;
    p.Hips.position.x = r(p.Hips).pos.x + (P.hipsX || 0);
    p.Hips.position.y = r(p.Hips).pos.y + P.hipsY;
    p.Hips.position.z = r(p.Hips).pos.z + P.hipsZ;
    p.Hips.rotation.set(P.hipsRX, P.hipsRY + P.hipTwist, 0);
    p.Torso.quaternion.setFromAxisAngle(_Y, -P.hipTwist).multiply(_qe.setFromEuler(_e.set(P.torsoX, P.torsoY, P.torsoZ)));
    p.Head.rotation.set(P.headX, P.headY, 0);
    p.ArmR.rotation.set(P.armRX, 0, P.armRZ);
    p.HandR.rotation.set(P.handRX, P.handRY, 0);
    p.ArmL.rotation.set(P.armLX, 0, P.armLZ);
    if (LIVE330.k > 0 || this.slip330) { const k = LIVE330.k; this.slip330 = k > 0; slip330(p.ArmL, P.armLX, k); slip330(p.ArmR, P.armRX, k); p.Head.position.copy(r(p.Head).pos); p.Head.position.y += 0.03 * k; p.Head.position.z -= 0.025 * k; }
    p.LegL.rotation.set(P.legLX, P.legY + (P.legLY97 || 0), P.legLZ);
    p.LegR.rotation.set(P.legRX, P.legY + (P.legRY97 || 0), P.legRZ);
    p.LegL.scale.y = P.legLS ?? 1;
    p.LegR.scale.y = P.legRS ?? 1;
  }
}
function slip330(arm, x, k) {
  const R = arm.userData.rest.pos, a = Math.min(1, Math.max(0, (Math.abs(x) - 0.45) / 0.8)), s = 0.1 * k * a * a * (3 - 2 * a);
  arm.position.copy(R); if (s > 0) arm.position.addScaledVector(_up330.set(0, 1, 0).applyEuler(arm.rotation), s);
}
const _up330 = new THREE.Vector3();
