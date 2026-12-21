import * as THREE from 'three';
import { part, materialsNamed } from './assets.js';
import { BEAST, traitOf } from './rules.js';
import { aloft249 } from './limb249.js';
import { rope252 } from './fix252.js';
import { BOW278 } from './bow278-data.js';
import { TEMPER203, BOAR_BREAK_TELLS, breaksTell, TEMPER214, temperDmg } from './branch203.js';
import { OLD234, oldDmg234 } from './revisit234-data.js';
import { REVISIT235, TUSK235, snapTusk235 } from './revisit235-data.js';
import { REVISIT257, SNAP257, staggerMul257, capRadii257 } from './revisit257-data.js';
import { REVISIT258, BREAK258, breakMesh258, stun258 } from './revisit258-data.js';
import { CRAFT219, boarFells } from './craft219.js';
import { LAYOUT, resolveCircle, heightAt, brook65At, walkBounds218 } from './world.js';
import { BOAR210, valleyBodyStep, riseClamp } from './valley-data.js';
import { over295 } from './tree295-data.js';
import { BOAR216, newMemory216, crash216, mustCircle216, circleAim216, circleDir216 } from './boar216.js';
import { BOAR220 } from './boar220.js';
import { buildCrest220, flattenSpikes220 } from './crest220.js';
import { hide363 } from './hide363.js';
import { PHONE362 } from './phone362.js';
import { MAT221, TUSK223 } from './boar221.js';
import { WX_UNIFORMS, WX_WORLD } from './weather.js';
import { QUALITY } from './quality.js';
import { refugePenalty232 } from './ux232.js';
import { refugePenalty235 } from './qafix235.js';
export const BEAST_SCALE = 1.3;
const BS = BEAST_SCALE;
export const SEP = {
  on: true,
  front: 0.85,
  back: -0.77,
  r: 0.43,
  hunterR: 0.38,
  push: 20,
  chargeShove: 15,
};
export function capsulePush(pos, radius, cap, opt = {}) {
  if (aloft249(pos)) return capsuleClear(pos, radius, cap);
  if (rope252(pos)) return capsuleClear(pos, radius, cap);
  const ex = cap.ax - cap.bx, ez = cap.az - cap.bz, l2 = ex * ex + ez * ez;
  const min = cap.r + radius;
  let t = l2 > 1e-8 ? ((pos.x - cap.bx) * ex + (pos.z - cap.bz) * ez) / l2 : 0;
  if (opt.lateral) {
    const before = capsuleClear(pos, radius, cap);
    if (before >= 0) return before;
    const l = Math.sqrt(l2) || 1, ux = ex / l, uz = ez / l;
    const da = t > 1 ? (t - 1) * l : t < 0 ? -t * l : 0;
    const want = Math.sqrt(Math.max(0, min * min - da * da));
    const tc = Math.max(0, Math.min(1, t)), rx = pos.x - (cap.bx + ex * tc), rz = pos.z - (cap.bz + ez * tc);
    const a = rx * ux + rz * uz;
    let sx = rx - ux * a, sz = rz - uz * a, s = Math.hypot(sx, sz);
    if (s < 1e-4) { sx = uz * (opt.side || 1); sz = -ux * (opt.side || 1); s = 0; } else { sx /= s; sz /= s; }
    let push = want - s;
    if (opt.maxStep != null) push = Math.min(push, opt.maxStep);
    if (push > 0) { pos.x += sx * push; pos.z += sz * push; }
    return before;
  }
  t = Math.max(0, Math.min(1, t));
  const cx = cap.bx + ex * t, cz = cap.bz + ez * t;
  let dx = pos.x - cx, dz = pos.z - cz;
  let d = Math.hypot(dx, dz);
  const clear = d - min;
  if (clear >= 0) return clear;
  if (d < 1e-4) {
    const l = Math.sqrt(l2) || 1, s = opt.side || 1;
    dx = (ez / l) * s; dz = (-ex / l) * s; d = 1;
    let push = min;
    if (opt.maxStep != null) push = Math.min(push, opt.maxStep);
    pos.x += dx * push; pos.z += dz * push;
    return -min;
  }
  let push = min - d;
  if (opt.maxStep != null) push = Math.min(push, opt.maxStep);
  pos.x += (dx / d) * push; pos.z += (dz / d) * push;
  return clear;
}
export function capsuleClear(pos, radius, cap) {
  const ex = cap.ax - cap.bx, ez = cap.az - cap.bz, l2 = ex * ex + ez * ez;
  const t = l2 > 1e-8 ? Math.max(0, Math.min(1, ((pos.x - cap.bx) * ex + (pos.z - cap.bz) * ez) / l2)) : 0;
  return Math.hypot(pos.x - (cap.bx + ex * t), pos.z - (cap.bz + ez * t)) - cap.r - radius;
}
const FORAGE = { x: LAYOUT.clearing.x + 1.2, z: LAYOUT.clearing.z + 4, heading: Math.PI / 2, leash: 1.4 };
const NOTICE_R = 16;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const angleTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const JOLT = { shove: 0.11, roll: 0.16, twist: 0.07, drop: 0.04 };
const JOLT_RISE = 0.04, JOLT_LEN = 0.17;
const joltEnv = (t) => t < JOLT_RISE ? 0.6 + 0.4 * t / JOLT_RISE : Math.pow(Math.max(0, 1 - (t - JOLT_RISE) / (JOLT_LEN - JOLT_RISE)), 2);
export { JOLT };
export const DEATH = {
  stumble: 0.5,
  carry: 3.2,
  runCarry: 0.45,
  maxCarry: 7,
  lean: 0.2,
  buckle: [0.22, 0.62],
  kneel: 1.15,
  brace: 0.35,
  pitch: 0.3,
  kneelDrop: 0.16,
  fall: [0.58, 1.02],
  roll: 1.45, drop: 0.54,
  bounce: 0.07,
  twitch: 0.45,
  heaves: 3,
  heavePeriod: 1.25,
  heave: 0.05,
  glowFade: 1.0,
  lootDelay: 0.3,
};
export const DEATH53 = {
  on: true,
  ploughFrom: 2.5,
  ploughPer: 0.17,
  ploughMax: 2.6,
  ploughTime: 0.85,
  ploughBend: 0.45,
  ploughYaw: 0.3,
  ploughEvery: 0.07,
  ploughDust: 4, ploughClods: 2,
  scarLife: 9,
  frontArc: 0.6,
  rearArc: 0.75,
  frontPitch: 0.4,
  hindDrop: [0.42, 0.78],
  hindFold: 0.75,
  hindSink: 0.2,
  headLag: 0.22,
  headHit: 0.14,
  headDown: 0.34,
  headBounce: 0.1,
  breaths: [0.45, 1.5, 2.8, 4.35],
  breathLen: [0.85, 1.05, 1.3, 1.75],
  breathLift: 0.055,
  twitches: [[0.22, 2, 0.5, 0.6], [2.2, 1, -0.32, 0.38], [3.75, 3, 0.2, 0.32]],
  eyeClose: [4.9, 5.6],
  lidCol: [0.05, 0.035, 0.028],
  tailDroop: 0.55,
  sinkTol: 0.04,
  lieShift: 0.3,
};
const FELL91_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FELL91 = {
  on: FELL91_Q && FELL91_Q.get('fell91') === '0' ? 0 : 1,
  knees: [0.1, 0.34],
  headJerk: 0.3,
  jerkLen: 0.24,
  sway: 0.1,
  stumble: 0.38,
  splay: 0.22,
  slide: 0.34,
  slideSide: 0.65,
  slideTime: 0.26,
  slideDust: 3,
  stopAdd: 0.045,
  trauma: 0.22,
  fov: -2.2,
  push: 1.45,
  blood: 16, mist: 5,
  gush: 1.8,
  smear: 1.5,
  look: 0.55,
  skipAfter: 0.25,
  fallLeaves: 14, fallTurf: 8, fallFov: 1.6,
};
const WARN_IGNITE = 0.3;
export const RUSH = {
  rakes: [0.14, 0.38, 0.62],
  rakeLift: 0.75,
  rakeBack: 0.38,
  rakeClods: 5, rakeDust: 5,
  snorts: [0.3, 0.78],
  snortPuffs: 5,
  crouch: 0.13,
  pitch: 0.12,
  growl: 1,
  stepHz: 7,
  stepDust: 2, stepClods: 2,
  furrowLen: 0.85, furrowW: 0.3,
  scarLife: 7,
  stepShake: 0.22, shakeNear: 9,
  launchDust: 8,
  skidPitch: 0.14,
  skidDust: 2, skidClods: 1,
  dazeTime: 1.1,
  dazeShake: 0.5,
  dazeRoll: 0.13,
  dazeDrift: 0.7,
  knockMul: 1.45, knockCarry: 3.5,
  crashSplinters: 14, crashLeaves: 10, crashDust: 10,
};
const CHARGE89_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const CHARGE89 = {
  on: CHARGE89_Q && CHARGE89_Q.get('charge89') === '0' ? 0 : 1,
  tail: 1,
  rakeTurf: 4, rakeWake: 2,
  stepTurf: 0.7,
  wakeEvery: 1,
  near: 3,
  nearShake: 0.3,
  drum: [8, 2.5],
  drumBoost: 0.6,
  passBy: 1,
  stopAt: 0.3,
  stopDust: 9, stopClods: 5, stopTurf: 5,
  crashLeaves: 16,
  crashThud: 1,
};
export const RAGE = {
  at: 0.5,
  brace: 0.35,
  roarAt: 0.4,
  rearLen: 1.3,
  rearHeight: 1.15,
  shakeFrom: 1.75, shakeTo: 2.6,
  shakeAmp: 0.55,
  time: 3.7,
  openMul: 1.25,
  roarLen: 1.6, roarPitch: 0.8,
  shake: 0.75,
  ringSize: 1.9, ringDust: 26,
  tempo: 1.25,
  move: 1.15,
  restGlow: 1.1,
  steamEvery: [1.6, 2.6],
  steamPuffs: 4, steamSize: 1.6,
  eyeRed: [1, 0.12, 0.04], eyeGlow: 2.2,
  scoopReach: 3.0,
  scoopSide: [0.45, 2.1],
  scoopChance: 0.65,
  scoopCalm: 0.12,
  scoopCd: 3.5,
  scoopTell: 0.72,
  lockAt: 0.22,
  tellTurn: 0.6,
  tellDrop: 0.62,
  paws: [0.22, 0.5],
  swingLen: 0.26,
  hitFrom: 0.05, hitTo: 0.2,
  yaw: 0.95,
  neck: 0.6, tip: 1.0,
  hitR: 0.8,
  dmg: 24,
  knockMul: 1.25, knockCarry: 2.5,
  open: 1.35,
  counterMul: 1.5,
};
const REMATCH98_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const REMATCH98 = {
  on: REMATCH98_Q && REMATCH98_Q.get('rematch98') === '0' ? 0 : 1,
  from: 2,
  scars: 4,
  maxScars: 5,
  scarAge: 1e5,
  scarLen: 1.2, scarWid: 1.8,
  scarCol: [0.5, 0.33, 0.28],
  scarBand: [0.03, 0.019, 0.016],
  scarMix: 0.92,
  scarRidge: 0.0022,
  wary: 1.35,
  double: { chance: 0.45, recoverMul: 1.4, minDist: 5, maxDist: 24 },
  feint: { chance: 0.4, lurch: 0.16, lurchSpeed: 4.5, hold: 0.55 },
};
const SCAR106_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const SCAR106 = {
  on: SCAR106_Q && SCAR106_Q.get('scar106') === '0' ? 0 : 1,
  len: 0.85,
  endRag: 0.28,
  bow: 0.14,
  wander: 0.007,
  ridgeW: 0.0145,
  marginW: 0.026,
  ridgeHue: [1.0, 0.8, 0.76],
  ridgeGain: 4.5,
  ridgeMin: 0.05, ridgeMax: 0.3,
  dbg: 0,
  crustCol: [0.022, 0.014, 0.011],
  crustMix: 1.0,
  marginDark: 1.25,
  marginHue: [0.95, 0.88, 0.84],
  marginMix: 0.35,
  nickFrom: 0.15,
  nickStep: 0.045,
  nickW: 0.0028,
  nickCol: [1.0, 0.88, 0.84],
  ridgeH: 0.0006,
  crustH: 0.0003,
  rough: 0.62,
  cardShort: 0.75,
  cardLean: 0.6,
  max: 6,
};
REMATCH98.scar106 = SCAR106;
export const LIFE = {
  spots: [[1.2, 64], [-1.5, 67.5], [4.5, 66.5], [-4, 70.5], [-7.5, 66.5], [8.5, 66], [-9, 61]],
  roam: 10,
  wallowAt: [LAYOUT.clearing.x - 4.5, LAYOUT.clearing.z + 2.5],
  len: { root: [7, 12], graze: [6, 10], idle: [3, 5.5] },
  weight: { root: 0.36, graze: 0.3, wallow: 0.2, idle: 0.14, shake: 0.07 },
  firstWallow: 3,
  wallowCd: 45,
  firstAct: [6, 9],
  walk: 0.6,
  turn: 0.9,
  rootDrop: 0.42,
  rootBob: [2.1, 0.08],
  rootPush: [5.3, 0.06],
  dirtEvery: [0.5, 1.2],
  dirt: { clod: 2, dust: 2 },
  patchEvery: 3,
  patch: [0.55, 0.42, 40],
  snuffleEvery: [1.6, 3.2],
  gruntEvery: [6, 12],
  grazeDrop: 0.4, nibbleEvery: [0.6, 1.1], grazePause: [1.2, 3],
  wallow: { down: 1.0, roll: 1.7, rolls: [1, 2], soak: [2, 4], up: 0.8, reach: 0.9,
    sink: 0.3, rollSink: 0.16, roll: 1.25, legFold: [1.05, -0.85],
    splash: { mud: 10, clod: 4 }, muddy: 50,
    tint: [0.6, 0.54, 0.46] },
  shake: { len: 1.5, roll: 0.16, head: 0.4, hz: 19, mud: 3, dust: 3 },
  flickEvery: [2, 5],
  sense: {
    hearR: 16, bumpR: 4.0,
    rate: 2.7,
    still: 0.1, walk: 1, run: 2.2, swing: 1.6, roll: 2.5, retreat: 0.25,
    stillSpeed: 0.6, runSpeed: 5.2, runReach: 1.25,
    sightR: 22, sightCone: 1.15, sightRate: 0.5, stillSeen: 0.3,
    look: { root: 0.35, graze: 0.7, wallow: 0.4, shake: 0.5, idle: 1, alert: 1.3 },
    forget: 0.1,
    alertAt: 0.4,
  },
  alert: { min: [1.0, 1.5], max: 5, headUp: -0.2, headTurn: 0.75, turn: 0.8, sniffEvery: 0.42, sniffBob: [9, 0.03],
    hearMul: 1.5, relax: 0.4, relaxAt: 0.25, giveUp: 0.7 },
  sneakMul: 1.5,
  signs: {
    root: [[36.5, 1, 1.5, 1.1], [40.5, -1, 1.7, 0.85], [44.5, 1, 1.3, 1.3], [48, -1, 1.55, 1.0], [51.5, 1, 1.8, 1.2], [55.5, -1, 2.1, 0.95]],
    clods: 14,
    smear: { from: 40, step: 1.7, wob: 0.35, len: [0.32, 0.5], w: [0.16, 0.24], toWallow: 1.35, stopR: 3.9 },
    fadeFrom: 0.35,
  },
};
const WILD165_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const WILD165 = {
  on: !(WILD165_Q && WILD165_Q.get('wild165') === '0'),
  homeR: 13,
  leashAdd: 14,
  edge: 1,
  stray: 2,
  spots: 6,
  spotShare: 0.7,
  waterMax: 0.22,
  clear: 1.6,
  blockedAt: null,
  avoid: { look: 3.5, side: 0.4, max: 1.1 },
  accel: 1.5,
  decel: 3.5,
  weight: { listen: 0.16, trot: 0.11 },
  len: { listen: [3.5, 6] },
  listenHead: -0.14,
  listenTurn: 0.5,
  trotSpeed: 2.3,
  trotAccel: 1.4,
  trotMin: 5,
  trotMax: 14,
  noticeR: 15,
  pressR: 10,
  engageR: 6.5,
  engageShare: 0.5,
  mul: { still: 0.6, slow: 0.72, walk: 1, run: 1.3, loud: 1.25, seen: 0.85, behind: 0.7, rain: 0.8, headDown: 0.9, headUp: 1.1, wary: 1.12 },
  speeds: { still: 0.6, slow: 2.4, run: 5.2 },
  cone: 1.15,
  coneSoft: 0.6,
  mulEase: 4,
  react: 0.45,
  reactDeep: 3,
  alertMin: 0.6,
  alertFace: 0.22,
  alertQuill: 0.45,
  linger: 6,
  pressApproach: 1.6,
  pressBack: 1.5,
  pressCool: 0.5,
  closing: 0.5,
  relaxAfter: 3.5,
  relaxFast: 2,
  relaxOut: 1.1,
  usedOut: 1.15,
  leashLead: 6,
  leashGap: 7,
  leashHold: 0.8,
  safeAt: null,
  loseDist: 20,
  loseTime: 5,
  watch: [2.4, 3.2],
  returnSpeed: 1.4,
  returnDepth: 0.45,
  returnMax: 60,
  returnEngage: 0.85,
  leashOut: !(WILD165_Q && WILD165_Q.get('leash169') === '0'),
  leashSkid: 0.5,
  leashBack: 3,
  leashProvoke: 8,
  leashHard: 10,
  leashFar: 4,
};
const BACK169_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const BACK169 = {
  on: !(BACK169_Q && BACK169_Q.get('back169') === '0'),
  cd: 7,
  cdRage: 5,
  needAttack: true,
  noSwing: true,
  holdAt: 0.35,
  wait: 0.8,
  waitMax: 1.6,
};
if (typeof window !== 'undefined') window.__back169 = BACK169;
const W165_R ={ n: 15, p: 10, e: 6.5 };
const W165_HOOK = { beast: null };
if (typeof window !== 'undefined') {
  window.__wild165 = {
    T: WILD165,
    get on() { return WILD165.on; },
    set on(v) { WILD165.on = !!v; },
    info: () => (W165_HOOK.beast ? W165_HOOK.beast.wildInfo() : null),
    awareness: () => (W165_HOOK.beast ? W165_HOOK.beast.awareness : null),
    setHome: (x, z, r, o) => (W165_HOOK.beast ? W165_HOOK.beast.setHome(x, z, r, o) : null),
    forceCalm: () => (W165_HOOK.beast ? W165_HOOK.beast.forceCalm() : null),
    act: (name) => (W165_HOOK.beast ? W165_HOOK.beast.wildAct(name) : null),
  };
}
export const GAIT = {
  walkTo: [1.1, 1.8],
  gallopFrom: [4.4, 6.0],
  moveMin: 0.12,
  walk:   { duty: 0.68, off: { LegBL: 0, LegFL: 0.25, LegBR: 0.5, LegFR: 0.75 }, reach: 0.34, lift: 0.09, fMin: 0.75, fMax: 1.7, heavy: 0.35, nod: 0.06, roll: 0.035 },
  trot:   { duty: 0.5, off: { LegBL: 0, LegFL: 0.5, LegBR: 0.5, LegFR: 1.0 }, reach: 0.45, lift: 0.13, fMin: 1.5, fMax: 3.4, heavy: 0.6, nod: 0.035, roll: 0.03 },
  gallop: { duty: 0.28, off: { LegBL: 0, LegFL: 0.42, LegBR: 0.9, LegFR: 1.3 }, reach: 0.6, lift: 0.22, fMin: 2.3, fMax: 6, heavy: 1, nod: 0, roll: 0.018 },
  foreReach: 1.18, hindReach: 0.9,
  place: 0.5,
  overReach: 1.3,
  swingMin: 0.08,
  stretch: [0.72, 1.03],
  maxSplay: 0.3, maxPitch: 1.15,
  shuffleErr: 0.22, settleErr: 0.1, settleAfter: 0.35, shuffleT: 0.28, shuffleLift: 0.07,
  pivot: 0.75, pivotBelow: 1.5,
  bobW: 15, bobZeta: 0.5,
  plantKick: 0.75, hindKick: 0.5,
  flight: 0.035,
  gallopPitch: 0.055,
  headSteady: 0.85,
  tailUp: 0.6,
  rollW: 8, rollZeta: 0.35,
  swayShift: 0.35,
  wRate: 10,
  limpDuty: 0.3, limpLift: 0.5, limpReach: 0.35,
  dust: [0.35, 1, 2], sound: [0.22, 0.42, 0.8], stepGap: 0.05,
};
const LEGS = ['LegFL', 'LegFR', 'LegBL', 'LegBR'];
const GAIT95_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const GAIT95 = {
  on: GAIT95_Q && GAIT95_Q.get('gait95') === '0' ? 0 : 1,
  yawRate: 14,
  turnFoot: 1.0,
  yawLead: 0.7,
  reachLift: 1.15,
  missLift: 0.035,
  dropMax: 0.04,
  dropRise: 20, dropFall: 2.5,
  vaultY: [0.03, 0.034, 0.006],
  vaultPitch: [0.03, 0.022, 0],
  vaultMean: 0.65,
  crabMax: 0.32,
  crabRate: 4,
  crabHead: 0.85,
  idleShift: [0.012, 0.016, 0.02],
  idleRate: [0.21, 0.13],
};
export const TELL54 = {
  on: true,
  rageMul: 1.3,
  slack: 0.2,
  rate: { tell: 16, strike: 30, rest: 9 },
  quillLen: 0.3,
  quillTilt: 0.3,
  quillRest: 0.22,
  charge: { gatherZ: 0.035, head: 0.12, rockFrom: 0.7, rockTo: 0.94, rockPitch: 0.18, rockLift: 0.04, rockZ: 0.06, shiver: 0.014, tail: 0.5 },
  sweep: { coil: 0.22, lean: 0.06, head: 0.12, headTurn: 0.25, over: 1.15, sink: 0.04, pitch: 0.04, dip: 0.03 },
  gore: { turn: 0.28, roll: 0.18, lean: 0.06, shift: 0.03, head: 0.1, sink: 0.05, rockPitch: 0.08, rockZ: 0.05, hook: 0.15, drive: 0.07, lift: 0.1 },
  scoop: { head: 0.08, turn: 0.15, lean: 0.05, shift: 0.04, coil: 0.1, sink: 0.03, pitch: 0.05, cock: 0.15, twist: 0.45, lift: 0.1, rise: 0.05, swing: 0.15, throwRoll: 0.06 },
  kick: { fwd: 0.05, pitch: 0.08, head: 0.1, sink: 0.03, buck: 0.06 },
  pant: { hz: 2.3, sink: 0.03, head: 0.12, nod: 0.04, pitch: 0.015, puffEvery: 2, puffs: 2 },
};
const TELL110_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const TELL110 = {
  on: TELL110_Q && TELL110_Q.get('tell110') === '0' ? 0 : 1,
  gore: { in: 0.22, cock: 0.45, turn: 0.18, drop: 0.18, haunch: 0.12, sink: 0.035, back: 0.05, champ: 0.05, champHz: 9, champTo: 0.32, grunt: 0.05 },
  sweep: { turn: 0.22, lift: 0.2, roll: 0.16, coil: 0.12, sink: 0.03, fore: 0.06, splay: 0.16, splayRate: 14 },
  open: { hang: 0.12, sink: 0.03, every: 0.36, first: 0.05, puffs: 5, size: 1.5, speed: 1.1, pant: 1 },
};
const T110_V = new THREE.Vector3(), T110_F = new THREE.Vector3();
const TELL_U ={ uQuillRaise: { value: new THREE.Vector2(0, 0) } };
export const FLINCH64 = {
  on: true,
  hz: 2.4, zeta: 0.5,
  headHz: 3.2, headZeta: 0.42,
  shift: [0.05, 0.15],
  roll: 0.1,
  sink: 0.04,
  yaw: 0.09,
  head: 0.3, headRoll: 0.12, headPitch: 0.09,
  headMul: 1.5,
  slide: 0.2,
  dmg: [20, 140],
  ampMin: 0.3,
  heavyAt: 0.78,
  stumble: [0.1, 0.22],
  heavy2: 0.9,
  stumbleKick: 0.4,
  committed: 0.45,
  killDamp: 30,
  ripple: { amp: 0.016, len: 0.4, speed: 2.6, wave: 0.2, fall: 0.75, decay: 8 },
};
const FL64_U = { uFl64P: { value: new THREE.Vector4(0, -100, 0, 9) }, uFl64A: { value: new THREE.Vector4(0, 0, 0, 0) } };
const FL64_COMMITTED = new Set(['charging', 'gore', 'sweep', 'scoop', 'kick']);
const springPeak = (w, z) => { const wd = w * Math.sqrt(1 - z * z), t = Math.atan2(wd, z * w) / wd; return Math.exp(-z * w * t) * Math.sin(wd * t) / wd; };
if (typeof window !== 'undefined') window.__flinch64 = (v) => { if (v === 0 || v === 1 || v === true || v === false) FLINCH64.on = !!v; return 'FLINCH64 ' + (FLINCH64.on ? 'on' : 'off'); };
const T54_KEYS = ['hp', 'hy', 'hr', 'bp', 'bs', 'br', 'by', 'bx', 'bz'];
const PIVOT_STATES = new Set(['wander', 'alert', 'stalk', 'recover', 'sweepRecover', 'goreRecover', 'kickRecover', 'scoopRecover', 'bay']);
const HAIR_FLOW = {
  Body: [0, -0.6, -1], Head: [0, -0.25, -1], Tail: [0, -1, -0.3],
  LegFL: [0, -1, -0.2], LegFR: [0, -1, -0.2], LegBL: [0, -1, -0.2], LegBR: [0, -1, -0.2],
};
const FUR = {
  desat: 0.10,
  darken: 0.12,
  mane: 0.26,
  flank: 0.12,
  tip: 0.12,
  rim: 1.0,
  rimFar: 0.7,
  rimLift: [0.04, 0.03, 0.022],
  tuskFar: 1.0,
  sunRim: 0.32,
  tipGlint: 0.5,
  glintCol: [0.22, 0.15, 0.09],
  lockBump: 0.0045,
  clumpBump: 0.010,
  lockTone: 0.32,
  lockTip: 0.18,
  lockGloss: 0.03,
  warm: 0.15,
  neck: [0.6, 0.74, 0.84, 0.94],
  collar: 0.2,
  face: 0.2,
  faceZ: [0.92, 1.02],
  snoutZ: [1.07, 1.13],
  snoutMidX: [0.035, 0.07],
  snoutSkinZ: 1.02,
  snoutSkin: [0.11, 0.086, 0.072],
  noseDark: 0.55,
  noseRough: 0.4,
  noseWet: 0.3,
  snoutSkinMix: 0.85,
  faceCap: 0.17,
  snoutRough: 0.82,
  snoutWet: 0.0,
  noseFacing: [0.3, 0.7],
  noseCol: [0.042, 0.036, 0.033],
  noseMix: 0.85,
  nosePore: 260,
  nostrilX: 0.022,
  nostrilR: [0.011, 0.008],
  nostrilDark: 0.85,
  snoutSpec: 0.35,
  faceAcross: 70,
  faceAlong: 16,
  faceTone: 0.28,
  faceBump: 0.0012,
  faceSheen: 0.04,
  chestZ: [0.35, 0.65],
  chestKeep: 0.7,
  maneSmooth: 0.75,
  maneUnbump: 0.85,
  maneFlat: 0.75,
  maneFlatTo: 0.08,
  maneMix: 0.9,
  maneCol: [0.055, 0.032, 0.02],
  maneTipCol: [0.17, 0.142, 0.112],
  maneTip: 0.55,
  maneGap: 0.75,
  maneBump: 0.016,
  maneGraze: 0.45,
  maneWrap: 0.5,
  maneFlow: 0.6,
  maneHackle: 0.7,
  maneHackZ: [0.45, 0.78],
  maneStreak: 2.0,
  maneStrandBump: 0.006,
  maneCrev: 0.18,
  maneRag: 0.8,
  maneFine: 0.45,
  maneFineFreq: 70,
  maneFineBump: 0.002,
  maneCrease: [0.1, 0.45],
  maneEdgeRag: 0.8,
  maneCarry: 0.25,
  grainCut: 0.7,
  tuft: 0.5,
  tuftTip: 0.12,
  tuftBump: 0.006,
  region: 0.85,
  regFlank: [0.088, 0.064, 0.046],
  regDark: [0.032, 0.024, 0.018],
  regSpine: [0.048, 0.028, 0.017],
  regTip: [0.17, 0.12, 0.08],
  mud: 0.5,
  mudCol: [0.085, 0.070, 0.055],
  mudLegY: [0.42, 0.12],
  warpAmp: 0.045,
  warpFreq: 5.0,
  partFloor: 0.65,
  lockToneOff: 0.6,
  tuftAcross: 26,
  tuftAlong: 4.5,
  sheen: 0.022,
  sheenLobe: 28.0,
  sheenCrest: 0.006,
  sheenGuard: 0.008,
  furSpec: 0.06,
  fillFloor: 0.015,
  partPx: [4, 6],
  bodyValue: [0.03, 0.10],
  streakVal: 0.22,
  streakLight: 0.08,
  grizzle: [0.55, 0.8],
  grizzleCol: [0.12, 0.105, 0.085],
  grizzleMix: 0.25,
  streakCell: [0.015, 0.12],
  streakFade: [0.013, 0.022],
  streakGrey: 0.0,
  guard: 0.45,
  guardCell: [0.016, 0.25],
  guardSparse: [0.66, 0.8],
  humpZ: [0.25, 0.5, 0.75, 0.9],
  band: 0.18,
  bandAcross: 14,
  bandAlong: 2.8,
  bandBump: 0.006,
  spineShag: 0.2,
  shagY: [0.0, 0.55],
  bandGlint: 1.0,
  rootShade: 0.35,
  jDirt: 0.35,
  jDirtCol: [0.05, 0.038, 0.028],
  jDepth: 0.8,
  jY: [0.35, 0.5, 0.75, 0.95],
  jHindZ: [-0.4, -0.2],
  strandAcross: 40,
  strandAlong: 6,
  strandTone: 0.48,
  strandTip: 0.36,
  sheenTip: 1.0,
  clumpAcross: 16,
  clumpAlong: 3.5,
  clumpHollow: 0.3,
  clumpBumpH: 0.004,
  coatRoughMin: 0.9,
  mapValue: 0.25,
  regPatch: 0.2,
  tipRim: 0.25,
  tipRimCol: [0.16, 0.12, 0.085],
  silRag: 0.9,
  cbAcross: [12, 20],
  cbAlong: [1.3, 2.4],
  cbFade: [0.4, 0.8],
  cbGuard: 0.5,
  cbGuardTh: [0.56, 0.8],
  cbTip: 0.6,
  cbTipTh: [0.55, 0.8],
  cbTipAlong: 2.6,
  cbTipCol: [0.17, 0.148, 0.118],
  cbTipMean: 0.08,
  cbGrey: 0.3,
  cbBump: 0.004,
  cbSheen: 0.02,
  cbGlint: 1.0,
  sheenExp: 40,
  sheenShift: 0.6,
  sheenStrand: [0.55, 0.75],
  sheenFar: 0.35,
  cbTaper: 0.1,
  cbTipStrand: 0.55,
  cbRoot: 0.3,
  cbGlintFloor: 0.2,
  fuzz: 0.6,
  fuzzCol: [0.045, 0.038, 0.03],
  silSide: 0.7,
  maneCrestLift: 0.35,
  tuskBase: [0.52, 0.41, 0.23],
  tuskStain: [0.22, 0.13, 0.05],
  tuskRoot: [0.11, 0.07, 0.04],
  tuskTip: [0.62, 0.55, 0.40],
  tuskTipRough: 0.22,
  tuskFarCol: [0.56, 0.46, 0.28],
  tuskRootT: [0.08, 0.42],
  tuskRamp: [0.8, 1.06],
  tuskUnder: 0.22,
  tuskGrain: 0.07,
  tuskGrainFreq: 7.0,
  tuskGrainRough: 0.14,
  tuskTipWet: 0.25,
  tuskTrans: 0.4,
  tuskTransCol: [1.0, 0.75, 0.45],
  tuskGumT: 0.08,
  tuskGumWet: 0.25,
  tuskBevelT: 0.6,
  tuskBevel: [0.5, 0.58],
  tuskBevelDir: [0.55, 0.35, -0.75],
  tuskBevelCol: [0.62, 0.56, 0.44],
  tuskDirtT: [0.2, 0.38],
  tuskDirt: 0.45,
  tuskDirtCol: [0.13, 0.10, 0.07],
  tuskCrack: 0.6,
  tuskLines: 0.16,
  tuskRough: 0.48,
  tuskRoughRoot: 0.85,
  tuskRoughBevel: 0.2,
  tuskWet: 0.06,
  smoothN: 0.85,
  smoothIter: 2,
  termWrap: 0.35,
  tuskSeed: [0.2, 0.55],
  tuskMinLen: 0.1,
  tuskMinStrict: 0.15,
  tuskSky: 0.28,
};
const v3 = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(', ')})`;
const FUR_UNDER = {
  downY: [0.15, 0.7],
  fwdZ: [0.2, 0.75],
  albedoLift: 0.45,
  fill: 0.55,
  sheen: 0.35,
  sheenCol: [0.03, 0.022, 0.015],
  wrap: 0.3,
};
const HEAD_FUR = {
  neckZ: [0.55, 0.7],
  neckY: [-0.35, 0.05],
  pollZ: [0.86, 0.95],
  crownY: [0.3, 0.6],
  crownZ: [0.95, 1.0],
  smooth: 0.9,
  ell: 0.6,
  unbump: 0.85,
  shadowLift: 0.45,
  wrap: 0.4,
  maneAcross: 50,
  maneAlong: 4,
  maneStr: 0.3,
  maneRoot: 0.22,
  maneGap: 0.25,
  maneTipLift: 0.15,
  shortAcross: 65,
  shortAlong: 13,
  shortTone: 0.24,
  shortTip: 0.18,
  shortBump: 0.0012,
  shortSheen: 0.03,
  trans: 0.8,
  transCol: [1.0, 0.72, 0.45],
};
const COAT = {
  coarseAcross: 22, coarseAlong: 2.4,
  fineAcross: 40, fineAlong: 8,
  backY: [0.3, 0.7],
  bellyY: [0.15, 0.6],
  headCut: 0.6,
  backDark: 0.22,
  bellyGrey: 0.35,
  bellyLift: 0.3,
  skinCol: [0.085, 0.068, 0.058],
  skinShow: 0.45,
  var1: 0.2, root1: 0.62, part1: 0.55, con1: 0.6,
  var2: 0.25, root2: 0.75, part2: 0.4, con2: 0.8,
  tipCol: [0.21, 0.165, 0.115],
  tipBack: 0.16, tipFlank: 0.1, tipShort: 0.06,
  tilt1: 0.28, tilt2: 0.26,
  tiltAlong: 0.12,
  bellyFlat: 0.5,
  tiltFade: [0.18, 0.4],
  sheenBreak: 0.7,
  shiftLock: 0.5,
  backlit: 1.2,
  backCol: [0.75, 0.52, 0.32],
  mudAcross: 30, mudAlong: 6,
  mudClump: 0.9,
  mudGap: 0.45,
  mudCrust: 0.5,
  mudCrustCol: [0.135, 0.116, 0.092],
  mudTilt: 0.5,
};
const TUSK = {
  slices: 10,
  mix: 0.9,
  midCol: [0.50, 0.42, 0.27], tipCol: [0.64, 0.58, 0.45], stainCol: [0.27, 0.16, 0.06],
  stainT: [0.12, 0.45],
  tipT: 0.55,
  wearT: 0.8, wear: 0.6, wearCol: [0.66, 0.61, 0.50],
  streakR: [1.6, 4.0],
  streakAlong: [1.2, 2.5],
  streak: 0.14,
  line: 0.3,
  filmT: [0.1, 0.22], filmDark: 0.15, filmWet: 0.25, filmRough: 0.2,
  gumT: 0.07, gumCol: [0.06, 0.03, 0.025], gumMix: 0.75, gumRough: 0.15, gumWet: 0.3,
  rough: 0.5, roughStain: 0.8, roughVar: 0.14, wearRough: 0.16, tipWet: 0.15,
  chipT: [0.84, 0.78],
  chipDirL: [0.6, 0.8], chipDirR: [-0.5, 0.85],
  chipLen: 0.05, chipWid: 0.4,
  chipCol: [0.58, 0.54, 0.46], chipEdge: 0.45, chipRough: 0.7,
  ringsCoarse: 7, ringsFine: 19,
  ringWarp: 0.35,
  ringDark: 0.22,
  ringFine: 0.12,
  ringBump: 0.0007,
  ringRough: 0.12,
  wetRough: 0.2,
  wetGlint: 0.35,
  wetDark: 0.07,
};
export const COAT_WET = {
  mudBodyLine: -0.25,
  mudDownUp: 0.45,
  mudRollUp: 0.6,
  mudHeadLine: -0.4,
  mudHead: 0.8,
  mudLegLine: 0.82,
  mudTailLine: 0.1,
  mudRagged: 0.55,
  mudAmount: 1.0,
  mudFade: 0.3,
  mudFlakeDrop: 1.2,
  mudFlakeFreq: 9,
  mudDryAt: [0.06, 0.6],
  mudDryRate: 1.45, mudDeepLag: 0.5,
  mudFreshCol: [0.032, 0.025, 0.018],
  mudCrustCol: [0.1, 0.088, 0.07],
  mudFreshRough: 0.24, mudCrustRough: 0.97,
  mudFreshGlint: 0.18,
  crackFreq: [13, 36],
  crackW: 0.07,
  crackMean: 0.1,
  crackCol: [0.03, 0.024, 0.018],
  crackDepth: 0.003,
  plateCurl: 0.18,
  plateVar: 0.12,
  rollFlip: false,
  wetSide: 0.65,
  wetDark: 0.32,
  wetSpike: 0.45,
  wetTilt: 0.6,
  wetTipCut: 0.6,
  wetFuzz: 0.7,
  wetBackY: [0.15, 0.75],
  wetRough: 0.36,
  wetRoughAll: 0.12,
  wetLockFloor: 0.35,
  wetSpec: 0.85,
  wetSheen: 0.22,
  wetGlint: 0.06,
  mudRewet: 0.75,
  dropFreq: 55,
  dropQuillFreq: 85,
  dropDens: 0.4,
  dropTilt: 1.3,
  dropPow: 48,
  dropSun: 2.2,
  dropSky: 0.9,
  dropBack: 0.5,
};
export const BRISTLE = {
  across: [30, 75],
  along: [2.2, 5.0],
  fade: [0.3, 0.6],
  layerMix: 0.6,
  lift: 0.32,
  crestLift: 0.6,
  jitter: 0.35,
  mask: [0.3, 0.7],
  expNear: 80,
  rShift: -0.08,
  ttShift: 0.14,
  ttExpK: 0.45,
  tt: 0.45,
  rCol: [0.95, 0.9, 0.82],
  str: 0.06,
  zBack: 1.0, zCrest: 1.45, zFlank: 0.75, zBelly: 0.3, zLeg: 0.45, zHead: 0.55,
  crestY: [0.8, 0.96],
  replaceOld: 0.7,
  wetLie: 0.6,
  wetJit: 0.4,
  wetGain: 0.3,
  graze: 0.6,
};
export const ENAMEL = {
  str: 0.8,
  expMax: 320,
  aa: 2.0,
  f0: 0.045,
  rootCut: 0.85, dirtCut: 0.8,
  sss: 1.0,
  sssTint: [1.12, 1.0, 0.82],
  edge: 0.35,
  edgeCol: [1.0, 0.8, 0.55],
};
const TUSK84_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const TUSK84 = {
  on: !(TUSK84_Q && TUSK84_Q.get('tusk84') === '0'),
  sheen: 1.0,
  lines: 1.0,
  warm: 1.0,
  mapMean: 0.45,
  mapKeep: 0.35,
  stainT: [0.06, 0.34],
  stainRag: 0.14,
  stain: 0.7, stainCol: [0.17, 0.10, 0.04],
  gumT: 0.05, gum: 0.6, gumCol: [0.05, 0.03, 0.02],
  tipT: 0.6, tip: 0.5, tipCol: [0.70, 0.65, 0.54],
  ramp: [0.62, 1.06],
  lineR: [1.1, 2.6],
  lineAlong: [0.6, 1.4],
  lineDark: 0.72,
  band: 0.19,
  lineBump: 0.0004,
  rough: 0.3, roughTip: 0.2, roughStain: 0.62, roughGum: 0.18, lineRough: 0.25,
  expMax: 300, aa: 2.0,
  sunSheen: 0.35,
  sky: 4.0,
  horizon: 0.3,
  ground: 0.5,
  gap: 0.6,
  skyTint: [1.0, 0.98, 0.93],
  saliva: 0.8,
  stainSheen: 0.5,
  warmCol: [1.0, 0.72, 0.45], warmK: 0.12,
};
const tk84V = new THREE.Vector4();
const TUSK84_U = { uTk84: { get value() { return tk84V.set(TUSK84.on ? 1 : 0, TUSK84.sheen, TUSK84.lines, TUSK84.warm); }, set value(v) {   } } };
const FUR_A2C = !(QUALITY.level === 'low' && !(TUSK84_Q && TUSK84_Q.get('lowfur84') === '0'));
if (typeof window !== 'undefined') window.__tusk84 = TUSK84;
const COAT103_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const COAT103 = {
  on: !(COAT103_Q && COAT103_Q.get('coat103') === '0'),
  dbg: 0,
  unbump: 0.9,
  depthK: 0.15,
  meander: [0.022, 9.0],
  drift: [0.06, 2.6],
  tuftAcross: 24,
  tuftAlong: 5.0,
  taper: 0.65,
  strands: 5,
  strandTone: 0.55,
  root: 0.35,
  tipDark: 0.3,
  gap: 0.5,
  grizzle: 0.55,
  grizzleTh: 0.45,
  grizzleCol: [0.15, 0.125, 0.092],
  guardAcross: 9,
  guardAlong: 1.8,
  guardKeep: 0.72,
  guardW: 0.11,
  guard: 0.55,
  tuftBump: 0.005,
  strandBump: 0.0012,
  sheenBreak: 0.8,
  shift: 0.35,
  legK: 0.75,
  cardCap: 0.032,
  cardTipCol: [0.11, 0.09, 0.068],
  cardTipAmt: 0.35,
};
{
  const C = COAT103, inside = 1 - C.taper / 3;
  C.mean = inside * (1 - C.root * 0.15 - C.tipDark * 0.12) + (1 - inside) * C.gap;
}
const co103V = new THREE.Vector4();
const COAT103_U = { uCo103: { get value() { return co103V.set(COAT103.on ? 1 : 0, COAT103.dbg || 0, COAT103.cardCap, COAT103.cardTipAmt); }, set value(v) {   } } };
if (typeof window !== 'undefined') window.__coat103 = COAT103;
const HIDE115_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const HIDE115 = {
  on: HIDE115_Q && HIDE115_Q.get('hide115') === '0' ? 0 : 1,
  toneFreq: 9.0,
  lockKeep: 0.3,
  streakKeep: 0.4,
  endKeep: 0.4,
  endJit: 0.6,
  shadeKeep: 0.25,
  shadeKeepDay: 0.6,
  sunSat: [0.65, 0.9],
  envReach: 1.5,
  cardCarry: 1.0,
  skyWarm: 0.85,
  skyWarmCol: [1.08, 0.98, 0.84],
  skySat: [0.42, 0.6],
  dbg: 0,
};
const h115A = new THREE.Vector4(), h115B = new THREE.Vector4(), h115C = new THREE.Vector4();
const nz115 = (v, d) => (Number.isFinite(v) ? v : d);
const cl115 = (v, d) => Math.max(0, Math.min(1, nz115(v, d)));
const DUSK130_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const DUSK130 = {
  on: DUSK130_Q && DUSK130_Q.get('dusk130') === '0' ? 0 : 1,
  back: 0.06,
};
if (typeof window !== 'undefined') window.__dusk130 = DUSK130;
const HIDE115_U = {
  uH115a: { get value() { return h115A.set(HIDE115.on ? 1 : 0, HIDE115.on ? cl115(HIDE115.shadeKeep, 0.25) : 1, HIDE115.on ? Math.min(2, Math.max(0, nz115(HIDE115.cardCarry, 1))) : 0, nz115(HIDE115.dbg, 0)); }, set value(v) {   } },
  uH115b: { get value() { return h115B.set(cl115(HIDE115.lockKeep, 0.3), cl115(HIDE115.streakKeep, 0.4), cl115(HIDE115.endKeep, 0.4), cl115(HIDE115.endJit, 0.6)); }, set value(v) {   } },
  uH115c: { get value() { return h115C.set(HIDE115.on ? cl115(HIDE115.skyWarm, 0.85) : 0, HIDE115.on ? cl115(HIDE115.shadeKeepDay, 0.6) : 1, DUSK130.on ? 1 : 0, cl115(DUSK130.back, 0.06)); }, set value(v) {   } },
};
const H115_SKY_GLSL = `
  vec3 h115SkyC(vec3 sky, float k) {
    float mx = max(sky.r, max(sky.g, sky.b)), mn = min(sky.r, min(sky.g, sky.b));
    float w = k * smoothstep(${HIDE115.skySat[0].toFixed(3)}, ${HIDE115.skySat[1].toFixed(3)}, 1.0 - mn / max(mx, 1e-4)) * smoothstep(0.0, 0.1, (sky.b - sky.r) / max(mx, 1e-4));
    vec3 n = sky / max(dot(sky, vec3(0.3, 0.59, 0.11)), 1e-4);
    return mix(vec3(1.0), vec3(${HIDE115.skyWarmCol.map((x) => x.toFixed(3)).join(', ')}) / max(n, vec3(0.05)), clamp(w, 0.0, 1.0));
  }
  // (see HIDE115.shadeKeep) share of the unshadowed sun terms kept in shade: kDay under a near-white sun .. kLow
  // under a saturated low sun; lit = the shadow map's answer envReach m toward the sun (1 = the sun reaches there)
  float h115Keep(vec3 sunC, float kDay, float kLow, float lit) {
    float mx = max(sunC.r, max(sunC.g, sunC.b)), mn = min(sunC.r, min(sunC.g, sunC.b));
    float k = mix(kDay, kLow, smoothstep(${HIDE115.sunSat[0].toFixed(3)}, ${HIDE115.sunSat[1].toFixed(3)}, 1.0 - mn / max(mx, 1e-4)));
    return mix(clamp(k, 0.0, 1.0), 1.0, clamp(lit, 0.0, 1.0));
  }`;
if (typeof window !== 'undefined') window.__hide115 = HIDE115;
const BRISTLE122_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const BRISTLE122 = {
  on: BRISTLE122_Q && BRISTLE122_Q.get('bristle122') === '0' ? 0 : 1,
  amt: 1.0,
  rim: 1.0,
  dbg: 0,
  across: [150, 75, 36],
  along: [18, 11, 6.5],
  mix: [0.7, 0.8, 0.6],
  fade: [0.22, 0.45],
  width: 0.66,
  taper: 0.9,
  lenVar: 0.35,
  lean: 0.5,
  root: 0.62,
  tip: 1.22,
  gap: 0.44,
  mixK: 1.15,
  flowWarp: 0.2,
  phaseKeep: 0.2,
  tone: 0.3,
  maneK: 0.45,
  faceK: 0.5,
  bump: 0.0011,
  toneKeep: 0.55,
  bodyAxisY: -0.28,
  ragPx: [0.1, 0.2],
  card: {
    w: 256, h: 128,
    lockN: 11, fringeN: 15,
    w0: 0.034,
    taper: 0.8,
    minTexel: 1.25,
    perStrand: 3.2,
    tipFade: 0.4,
    th: 0.42, thTip: 0.94,
    tipRamp: 0.85,
    lowBias: 0.6,
  },
  tusk: {
    mid: [0.50, 0.44, 0.33],
    tip: [0.74, 0.70, 0.60],
    tipT: [0.5, 0.97],
    ramp: [0.72, 1.04],
    stain: [0.19, 0.115, 0.05], stainT: [0.07, 0.36], stainRag: 0.07, stainAmt: 0.75,
    dirt: [0.075, 0.055, 0.035], dirtT: [0.03, 0.2], dirtAmt: 0.6,
    gum: [0.045, 0.028, 0.02], gumT: 0.05, gumAmt: 0.7,
    ring: 1.5,
    ringDirt: 0.9,
    line: 0.2,
    under: 0.14,
  },
  rimSat: [0.72, 0.92], rimPow: 4.0, rimSun: 0.4, rimCrest: 0.3, rimCol: [1.0, 0.62, 0.34],
};
const b122V = new THREE.Vector4(), b122Vb = new THREE.Vector4(), b122Vc = new THREE.Vector4();
function b122HeadAxis(hair) {
  const ax = new THREE.Vector3();
  if (!hair || hair.part !== 'Head' || !hair.box || !hair.face || !hair.face.nose) return ax;
  ax.copy(hair.box.getCenter(new THREE.Vector3())).sub(hair.face.nose);
  ax.x = 0;
  const l = ax.length();
  if (!(l > 1e-3) || !Number.isFinite(l)) return ax.set(0, 0, 0);
  return ax.multiplyScalar(1 / l);
}
const B122_M = { in: 0.4, a: 0.1, b: 0.3, c: 0.02, d: 0.15 };
{
  const B = BRISTLE122, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let n = 0, m0 = 0, ma = 0, mb = 0, mc = 0, md = 0;
  for (let zi = 0; zi < 5; zi++) for (let wi = 0; wi < 5; wi++) {
    const z = (zi + 0.5) / 5, w = (wi + 0.5) / 5;
    for (let yi = 0; yi < 40; yi++) for (let xi = 0; xi < 40; xi++) {
      const t = ((yi + 0.5) / 40) / (1 - B.lenVar * w), tc = Math.min(t, 1);
      const x = (xi + 0.5) / 20 - 1 + (z - 0.5) * 2 * B.lean * tc;
      const hw = B.width * (0.8 + 0.4 * z) * (1 - B.taper * tc * tc);
      const inS = (Math.abs(x) < hw ? 1 : 0) * ss(0, 0.1, t) * (1 - ss(0.94, 1, t));
      const s1 = ss(0, 0.35, t), s2 = ss(0.55, 1, t);
      m0 += inS; ma += inS * (1 - s1); mb += inS * s1; mc += inS * (1 - s1) * s2; md += inS * s1 * s2; n++;
    }
  }
  if (n > 0 && Number.isFinite(m0)) { B122_M.in = m0 / n; B122_M.a = ma / n; B122_M.b = mb / n; B122_M.c = mc / n; B122_M.d = md / n; }
}
const b122Mean = (gap, root, tip) => Math.max(0.2, (1 - B122_M.in) * gap + root * B122_M.a + B122_M.b + (tip - 1) * (root * B122_M.c + B122_M.d));
const FUR126_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FUR126 = {
  on: FUR126_Q && FUR126_Q.get('fur126') === '0' ? 0 : 1,
  far: 24,
  farMane: 2.5,
  across: [170, 90, 48],
  along: [24, 15, 9.5],
  value: 0.8,
  wetValue: 0.12,
  tuskWeave: 1.0,
  tuskPx: [0.0012, 0.0026],
  coarse: 0.6,
  coarseWet: 1.0,
  wetGap: 0.3,
  legK: 0.45,
  gap: 0.5, root: 0.68, tip: 1.22,
  fade: 0.8,
  tipGlint: 0.12,
  dropSky: 0.1,
  dropCatch: 0.55,
  dropShare: 0.22,
};
const FUR127_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FUR127 = {
  on: FUR127_Q && FUR127_Q.get('fur127') === '0' ? 0 : 1,
};
if (typeof window !== 'undefined') window.__fur127 = FUR127;
const f126V = new THREE.Vector4(), f126Vb = new THREE.Vector4(), f126Vc = new THREE.Vector4(), f126Vd = new THREE.Vector4();
const f126On = () => !!(FUR126.on && BRISTLE122.on);
const FUR126_U = {
  uF126: { get value() { const on = f126On(); return f126V.set(on ? 1 : 0, on ? Math.min(200, Math.max(1, nz115(FUR126.far, 24))) : 1, on ? Math.min(200, Math.max(1, nz115(FUR126.farMane, 2.5))) : 1, cl115(FUR126.legK, 0.45)); }, set value(v) {   } },
  uF126b: { get value() { return f126Vb.set(Math.min(1.5, Math.max(0, nz115(FUR126.coarse, 0.45))), Math.min(1.5, Math.max(0, nz115(FUR126.coarseWet, 1))), Math.min(3, Math.max(0.3, nz115(FUR126.fade, 1))), cl115(FUR126.tipGlint, 0.5)); }, set value(v) {   } },
  uF126c: { get value() { return f126Vc.set(cl115(FUR126.wetGap, 0.3), cl115(FUR126.dropSky, 0.1), Math.min(2, Math.max(0, nz115(FUR126.dropCatch, 0.55))), cl115(FUR126.dropShare, 0.22)); }, set value(v) {   } },
  uF126d: { get value() { return f126Vd.set(Math.min(1.5, Math.max(0.2, nz115(FUR126.value, 0.8))), cl115(FUR126.wetValue, 0.12), f126On() ? cl115(FUR126.tuskWeave, 1) : 0, FUR127.on ? 1 : 0); }, set value(v) {   } },
};
const b122Gap = () => (f126On() ? cl115(FUR126.gap, 0.6) : cl115(BRISTLE122.gap, 0.5));
const b122Root = () => (f126On() ? cl115(FUR126.root, 0.76) : cl115(BRISTLE122.root, 0.62));
const b122Tip = () => Math.min(2, Math.max(0.5, f126On() ? nz115(FUR126.tip, 1.3) : nz115(BRISTLE122.tip, 1.2)));
const B122_U = {
  uB122: { get value() { return b122V.set(BRISTLE122.on ? 1 : 0, BRISTLE122.on ? Math.min(2, Math.max(0, nz115(BRISTLE122.amt, 1))) : 0, BRISTLE122.on ? Math.min(3, Math.max(0, nz115(BRISTLE122.rim, 1))) : 0, nz115(BRISTLE122.dbg, 0)); }, set value(v) {   } },
  uB122b: { get value() { return b122Vb.set(cl115(BRISTLE122.phaseKeep, 0.2), b122Gap(), b122Root(), b122Tip()); }, set value(v) {   } },
  uB122c: { get value() { return b122Vc.set(b122Mean(b122Gap(), b122Root(), b122Tip()), Math.min(1.5, Math.max(0, nz115(BRISTLE122.mixK, 1))), cl115(BRISTLE122.flowWarp, 0.2), 0); }, set value(v) {   } },
};
if (typeof window !== 'undefined') { window.__bristle122 = BRISTLE122; window.__fur126 = FUR126; }
const MANE132_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const MANE132 = {
  on: MANE132_Q && MANE132_Q.get('mane132') === '0' ? 0 : 1,
  farDist: [11, 16.5],
  farSun: 0.4,
  farTop: 0.95,
  farBelly: 0.4,
  farSunSat: [0.6, 0.85],
  farSunMin: [1.0, 2.5],
  glowKnee: 0.45,
  glowCap: 0.85,
  glowCol: [1.0, 0.13, 0.015],
  glowHot: [1.0, 0.22, 0.03],
  ruff: 1.0,
  ruffAcross: 16,
  ruffAlong: 6.5,
  ruffWave: 0.08,
  ruffSlab: 9.0,
  ruffFace: [0.35, 0.7],
  ruffBack: [0.0, 0.25],
  ruffFade: [0.3, 0.6],
  ruffGap: 0.38,
  ruffRoot: 0.58,
  ruffTip: 1.3,
  ruffFray: 0.75,
  ruffCut: 0,
  ruffTone: 0.35,
  ruffMean: 0.7,
  ruffBump: 0.006,
  legJoin: 1.0,
  legJoinY: [0.36, 0.58],
  dbg: 0,
};
const m132V = new THREE.Vector4(), m132Vb = new THREE.Vector4(), m132Vc = new THREE.Vector4(), m132Vd = new THREE.Vector4();
const M132_U = {
  uM132: { get value() { return m132V.set(MANE132.on ? 1 : 0, cl115(MANE132.farSun, 0.4), cl115(MANE132.farBelly, 0.4), cl115(MANE132.farTop, 0.95)); }, set value(v) {   } },
  uM132b: { get value() { const k = Math.min(4, Math.max(0.05, nz115(MANE132.glowKnee, 0.45))); return m132Vb.set(k, Math.min(8, Math.max(k + 0.05, nz115(MANE132.glowCap, 0.85))), cl115(MANE132.ruff, 1), nz115(MANE132.dbg, 0)); }, set value(v) {   } },
  uM132c: { get value() { return m132Vc.set(cl115(MANE132.ruffGap, 0.38), cl115(MANE132.ruffRoot, 0.58), Math.min(2, Math.max(0.5, nz115(MANE132.ruffTip, 1.3))), cl115(MANE132.ruffFray, 0.75)); }, set value(v) {   } },
  uM132d: { get value() { return m132Vd.set(cl115(BEAST144.sunKeep, 0.55), cl115(MANE132.legJoin, 1), cl115(MANE132.ruffCut, 0), cl115(BEAST144.topKeep, 0.85)); }, set value(v) {   } },
};
const M132_GLOW_GLSL = `
  vec3 m132Glow(vec3 e, vec4 on, vec4 k) {
    float pk = max(e.r, max(e.g, e.b));
    if (on.x < 0.5 || !(pk > k.x)) return e;
    float span = max(k.y - k.x, 1e-3);
    float o = k.x + span * (1.0 - exp(-(pk - k.x) / span));
    float w = smoothstep(k.x, k.x + 2.0 * span, pk);
    vec3 hue = mix(e / pk, mix(vec3(${MANE132.glowCol.map((x) => x.toFixed(3)).join(', ')}), vec3(${MANE132.glowHot.map((x) => x.toFixed(3)).join(', ')}), smoothstep(0.5, 1.0, (o - k.x) / span)), w);
    return o * hue;
  }`;
if (typeof window !== 'undefined') window.__mane132 = MANE132;
export const SNOUT86 = {
  on: !(TUSK84_Q && TUSK84_Q.get('snout86') === '0'),
  discDepth: [0.1, 0.06],
  discFacing: [0.35, 0.6],
  noseCol: [0.062, 0.044, 0.042],
  noseCol2: [0.045, 0.034, 0.033],
  noseMix: 0.85,
  noseKeep: 0.4,
  noseRough: 0.4,
  noseWetK: 0.6,
  skyTint: [1.0, 0.97, 0.93],
  wallFacing: [0.25, 0.45],
  wallEll: [1.0, 1.8],
  recess: [0.06, 0.04],
  wallDepth: 0.18,
  backZ: [0.54, 0.5],
  plug: { r: [0.8, 1.4, 0.06], back: 0.12, dy: -0.01, col: [0.012, 0.009, 0.008] },
  lidGloss: 0.6,
  wallCol: [0.012, 0.008, 0.007],
  skinMix: 0.4,
  skinSpec: 0.4,
  brAcross: 90,
  brAlong: 16,
  brDark: 0.45,
  brTipCol: [0.2, 0.17, 0.14],
  brTip: 0.5,
  brBump: 0.0012,
  toothY: [0.08, 0.14],
  toothLum: [0.2, 0.32],
  lipLum: [0.13, 0.2],
  toothCol: [0.095, 0.08, 0.058],
  gumCol: [0.035, 0.02, 0.017],
  lipCol: [0.028, 0.016, 0.014],
  toothRough: 0.55, lipRough: 0.35, toothSpec: 0.5,
  eyeSat: 0.4,
  eyeR: 0.55, eyeG: 0.3,
  eyeBehind: 0.25,
  eyeAbove: 0.15,
  lash: 0.55,
  lashR: 2.2,
  lashN: 28,
};
if (typeof window !== 'undefined') window.__snout86 = SNOUT86;
export const BEAST139 = { on: !(TUSK84_Q && TUSK84_Q.get('beast139') === '0') };
if (BEAST139.on) {
  Object.assign(SNOUT86, { wallEll: [0.85, 0.85], discFacing: [0.6, 0.8], discDepth: [0.05, 0.025], noseKeep: 0.8 });
  FUR.smoothIter = 8;
}
export const BEAST144 = {
  sunKeep: 0.55,
  topKeep: 0.85,
};
if (typeof window !== 'undefined') window.__beast144 = BEAST144;
export const BEAST150 = {
  hurt: [[0, -0.12, 0.33, 0.58], [0, -0.12, -0.33, 0.58], [0, -0.1, -0.88, 0.52]],
  head: [0, -0.12, 0.4, 0.55],
  sepFront: 0.98,
  roll: 1.2,
  drop: 0.51,
  headDown: 0.26,
  headTuck: 0.3,
  tuskIn: 0.012,
  headFit: 0.3,
  headFitRate: 0.2,
  headFitFor: 6.5,
  headLever: 0.73,
  legLie: 0.28,
  soleTol: 0.02,
  legMin: 0.78,
  legMax: 1.15,
  wetCol: [0.075, 0.078, 0.086],
  wetAmt: 0.9,
  wetEdge: 0.45,
  wetTop: 0.1,
};
if (BEAST139.on) SEP.front = BEAST150.sepFront;
if (typeof window !== 'undefined') window.__beast150 = BEAST150;
const HIDE157_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const HIDE157 = {
  on: HIDE157_Q && HIDE157_Q.get('hide157') === '0' ? 0 : 1,
  near: [5, 8],
  specKeep: 0.55,
  specBreak: 1.0,
  albedo: 0.8,
};
const h157V = new THREE.Vector4();
const HIDE157_U = {
  uH157: { get value() { return h157V.set(HIDE157.on ? 1 : 0, cl115(HIDE157.specKeep, 0.55), cl115(HIDE157.albedo, 0.8), cl115(HIDE157.specBreak, 1)); }, set value(v) {   } },
};
if (typeof window !== 'undefined') window.__hide157 = HIDE157;
const m221F = new THREE.Vector4(), m221Fb = new THREE.Vector4(), m221R = new THREE.Vector4();
const MAT221_U = {
  uF221: { get value() { const F = MAT221.face; return m221F.set(MAT221.on ? cl115(F.albedo, 0.85) : 0, cl115(F.normal, 0.85), cl115(F.sheen, 0.45), nz115(F.dbg, 0)); }, set value(v) {   } },
  uF221b: { get value() { return m221Fb.set(Math.min(2, Math.max(0.2, nz115(MAT221.face.gain, 0.78))), 0, 0, 0); }, set value(v) {   } },
  uR221: { get value() { const R = MAT221.ridge; return m221R.set(MAT221.on && R.on ? cl115(R.mix, 0.85) : 0, cl115(R.light, 0.3), 0, 0); }, set value(v) {   } },
};
if (typeof window !== 'undefined') window.__mat221 = MAT221;
const t223B = new THREE.Vector4();
const TUSK223_U = {
  uTk223b: { get value() { const T = TUSK223; return t223B.set(cl115(T.ring, 0.05), cl115(T.grain, 0.06), cl115(T.warm, 0.35), nz115(T.dbg, 0)); }, set value(v) {   } },
};
function tusk223Line(list, tW, wp, aW, ax) {
  const N = TUSK223.n, src = ax.pts;
  if (!src || src.length < 2) return null;
  const sm = src.map((p, i) => (i === 0 || i === src.length - 1) ? p.clone() : p.clone().multiplyScalar(0.5).addScaledVector(src[i - 1], 0.25).addScaledVector(src[i + 1], 0.25));
  const acc = [0];
  for (let i = 1; i < sm.length; i++) acc.push(acc[i - 1] + sm[i].distanceTo(sm[i - 1]));
  const L = acc[acc.length - 1];
  if (!(L > 1e-3)) return null;
  const P = [];
  for (let j = 0, i = 1; j < N; j++) {
    const s = L * j / (N - 1);
    while (i < sm.length - 1 && acc[i] < s) i++;
    const f = clamp01((s - acc[i - 1]) / Math.max(acc[i] - acc[i - 1], 1e-6));
    P.push(sm[i - 1].clone().lerp(sm[i], f));
  }
  const seg = [];
  for (let j = 0; j + 1 < N; j++) seg.push(new THREE.Vector3().subVectors(P[j + 1], P[j]).normalize());
  const Nn = P.map((p, j) => (j === 0 ? seg[0].clone() : j === N - 1 ? seg[N - 2].clone() : seg[j - 1].clone().add(seg[j]).normalize()));
  if (Nn.some((v) => !(v.lengthSq() > 0.5))) return null;
  const d = new THREE.Vector3();
  const rL = Array.from({ length: N }, () => []);
  for (const w of list) {
    const j = Math.min(N - 1, Math.max(0, Math.round(tW[w] * (N - 1))));
    d.subVectors(wp[w], P[j]); d.addScaledVector(Nn[j], -d.dot(Nn[j]));
    rL[j].push(d.length());
  }
  const R = [];
  for (let j = 0; j < N; j++) { const s = rL[j].sort((x, y) => x - y); R.push(s.length ? s[Math.floor(s.length / 2)] : NaN); }
  for (let j = 0; j < N; j++) if (!Number.isFinite(R[j])) { let a = j - 1, b = j + 1; while (a >= 0 && !Number.isFinite(R[a])) a--; while (b < N && !Number.isFinite(R[b])) b++; R[j] = a >= 0 && b < N ? (R[a] + R[b]) / 2 : a >= 0 ? R[a] : b < N ? R[b] : 0.01; }
  for (let j = 0; j < N; j++) R[j] = Math.max(R[j], 0.004);
  const F = [];
  let r = Math.abs(Nn[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  for (let j = 0; j < N; j++) { r = r.clone().addScaledVector(Nn[j], -r.dot(Nn[j])).normalize(); F.push(r); }
  let sx = 0, sy = 0;
  const b = new THREE.Vector3();
  for (const w of list) {
    const ca = aW[w * 2], sa = aW[w * 2 + 1];
    if (ca * ca + sa * sa < 0.25) continue;
    const j = Math.min(N - 1, Math.max(0, Math.round(tW[w] * (N - 1))));
    d.subVectors(wp[w], P[j]); d.addScaledVector(Nn[j], -d.dot(Nn[j]));
    if (d.lengthSq() < 1e-10) continue;
    b.crossVectors(Nn[j], F[j]);
    const dn = Math.atan2(d.dot(b), d.dot(F[j])) - Math.atan2(sa, ca);
    sx += Math.cos(dn); sy += Math.sin(dn);
  }
  if (sx * sx + sy * sy > 1e-8) {
    const da = Math.atan2(sy, sx), c = Math.cos(da), s = Math.sin(da);
    for (let j = 0; j < N; j++) { b.crossVectors(Nn[j], F[j]); F[j] = F[j].clone().multiplyScalar(c).addScaledVector(b, s).normalize(); }
  }
  return { P, N: Nn, F, R, len: L };
}
function tusk223Uniforms(hair) {
  if (!(MAT221.on && TUSK223.on)) return {};
  const N = TUSK223.n, far = 1e4;
  const P = Array.from({ length: 4 * N }, () => new THREE.Vector4(far, far, far, 0));
  const Nn = Array.from({ length: 4 * N }, () => new THREE.Vector4(0, 0, 1, 0.01));
  const F = Array.from({ length: 4 * N }, () => new THREE.Vector4(1, 0, 0, 0));
  const lines = hair.part === 'Head' && hair.on !== false && Array.isArray(hair.tk223) ? [...hair.tk223].sort((a, b) => b.len - a.len).slice(0, 4) : [];
  lines.forEach((l, k) => {
    for (let j = 0; j < N; j++) {
      const i = k * N + j;
      P[i].set(l.P[j].x, l.P[j].y, l.P[j].z, j / (N - 1));
      Nn[i].set(l.N[j].x, l.N[j].y, l.N[j].z, l.R[j]);
      F[i].set(l.F[j].x, l.F[j].y, l.F[j].z, 0);
    }
  });
  if (PHONE362.on) {
    const d = new Float32Array(4 * N * 3 * 4); [P, Nn, F].forEach((A, r) => A.forEach((v, i) => v.toArray(d, (r * 4 * N + i) * 4)));
    const t = new THREE.DataTexture(d, 4 * N, 3, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true;
    return { uTk223: { value: new THREE.Vector4(lines.length ? 1 : 0, lines.length, 0, 0) }, uTk223T: { value: t }, uTk223b: TUSK223_U.uTk223b };
  }
  return {
    uTk223: { value: new THREE.Vector4(lines.length ? 1 : 0, lines.length, 0, 0) },
    uTk223P: { value: P },
    uTk223N: { value: Nn },
    uTk223F: { value: F },
    uTk223b: TUSK223_U.uTk223b,
  };
}
export const RELIEF43 = {
  furScale: 0.45,
  hardScale: 0.8,
  maneKeep: 0.55,
  capFur: 0.35,
  capHard: 0.55,
  fade: [0.012, 0.026],
  sky: 0.45,
  skyExp: 18,
  skyTint: 0.45,
  skySee: [-0.25, 0.75],
};
const relV43 = new THREE.Vector4();
export const FACE59 = {
  irisCol: [0.05, 0.028, 0.015],
  iris: [0.5, 0.95],
  irisMix: 0.75,
  lidCol: [0.07, 0.03, 0.026],
  lidMix: 0.65,
  moistR: 1.8,
  moistRough: 0.3,
  moistWet: 0.3,
  catchPow: 64,
  catchI: 1.2,
  catchMax: 0.5,
  rageCol: [0.17, 0.022, 0.016],
  rageRim: 0.6,
  rageVein: 0.45,
  veinFreq: 1100,
  rageRate: 1.5,
  noseDark: 0.18,
  noseRough: 0.32,
  noseWet: 0.35,
  noseSky: 0.25,
  noseSkyPow: 12,
  nostrilAO: 0.45,
  nostrilAOR: 1.9,
  grooveW: 0.0018,
  groove: 0.5,
  wrinkleFreq: 380,
  wrinkle: 0.25,
  wrinkleBump: 0.0005,
  pantRough: 0.1,
  pantWet: 0.6,
  pantDark: 0.1,
  pantSky: 0.8,
  pantRise: 1.2,
  pantFall: 8,
  lipRG: [1.9, 2.4],
  lipLum: [0.035, 0.09],
  lipCol: [0.045, 0.02, 0.018],
  lipMix: 0.75,
  lipGeo: 0.6,
  lipRough: 0.4,
  lipWet: 0.3,
  whiskFreq: 160,
  whiskDens: 0.22,
  whiskW: 0.0007,
  whiskLen: [0.015, 0.035],
  whiskSlant: 0.6,
  whiskCol: [0.2, 0.18, 0.16],
  whisk: 0.45,
  earMinX: 0.035,
  earZ: [0.28, 0.0],
  earAboveEye: 0.035,
  earMirror: 0.05,
  earR: [0.04, 0.075, 0.045],
  earDrop: 0.05,
  earInner: 0.4,
  earInnerDir: [0.6, 0.1, 1.0],
  earCol: [1.0, 0.42, 0.34],
  earTrans: 0.035,
  earPow: 4,
  hoofCake: [0.55, 0.85],
  cakeAmt: 0.8,
  cakeFreq: 70,
  cakeDry: [0.1, 0.087, 0.07],
  cakeWet: [0.05, 0.04, 0.03],
  cakeCrust: 0.0012,
  cakeRough: 0.93,
  toeT: 0.3,
  toeCol: [0.16, 0.14, 0.115],
  toeMix: 0.55,
  toeRough: 0.4,
  hoofWetRough: 0.22,
  hoofWetGlint: 0.35,
  hoofWetDark: 0.15,
};
const face59V = new THREE.Vector4(1, 1, 0, 0), face59Out = new THREE.Vector4();
const BR_EXP_FAR = 1 / (1 / BRISTLE.expNear + BRISTLE.jitter * BRISTLE.jitter / 3 + BRISTLE.lift * BRISTLE.lift / 12);
const BR_MASK_MEAN = 0.5 * (2 / 3) * (1 - 0.06 - 0.075);
const coatWetDbg = { wet: -1, off: false, nofur: false, norelief43: false, nosky43: false, noface59: false };
const brFurV = new THREE.Vector4();
const BEAST_COAT_U = {
  uBMud: { value: new THREE.Vector4(0, 0, 0, 0) },
  uBWet: { get value() { return coatWetDbg.off ? 0 : coatWetDbg.wet >= 0 ? coatWetDbg.wet : WX_UNIFORMS.uWxWet.value; }, set value(v) {   } },
  uBView: { value: 0 },
  uBFur: { get value() { return brFurV.set(coatWetDbg.nofur ? 0 : 1, BRISTLE.str, ENAMEL.str, ENAMEL.sss); }, set value(v) {   } },
  uBRel: { get value() { return relV43.set(coatWetDbg.norelief43 ? 0 : 1, RELIEF43.furScale, RELIEF43.hardScale, (coatWetDbg.norelief43 || coatWetDbg.nosky43) ? 0 : RELIEF43.sky); }, set value(v) {   } },
  uFace59: { get value() { return face59Out.copy(face59V).setX(coatWetDbg.noface59 ? 0 : 1); }, set value(v) {   } },
};
function setBeastCoatDbg(s) {
  coatWetDbg.wet = -1; coatWetDbg.off = false; coatWetDbg.nofur = false; BEAST_COAT_U.uBView.value = 0;
  coatWetDbg.norelief43 = false; coatWetDbg.nosky43 = false; coatWetDbg.noface59 = false;
  for (const k of String(s || '').split(/[\s,+|]+/)) {
    if (k === 'rain') coatWetDbg.wet = 1;
    else if (k === 'dry') coatWetDbg.wet = 0;
    else if (/^wet=/.test(k)) coatWetDbg.wet = Math.max(0, Math.min(1, parseFloat(k.slice(4)) || 0));
    else if (k === 'off') coatWetDbg.off = true;
    else if (k === 'mask') BEAST_COAT_U.uBView.value = 1;
    else if (k === 'nofur') coatWetDbg.nofur = true;
    else if (k === 'furmask') BEAST_COAT_U.uBView.value = 2;
    else if (k === 'norelief43') coatWetDbg.norelief43 = true;
    else if (k === 'nosky43') coatWetDbg.nosky43 = true;
    else if (k === 'noface59') coatWetDbg.noface59 = true;
    else if (k === 'facemask59') BEAST_COAT_U.uBView.value = 3;
    else if (k === 'snoutmask86') BEAST_COAT_U.uBView.value = 4;
    else if (k === 'paint220') BEAST_COAT_U.uBView.value = 5;
  }
  return { wet: BEAST_COAT_U.uBWet.value, forced: coatWetDbg.wet, off: coatWetDbg.off, fur: !coatWetDbg.nofur, relief43: !coatWetDbg.norelief43, sky43: !(coatWetDbg.norelief43 || coatWetDbg.nosky43), face59: !coatWetDbg.noface59, face59State: face59V.toArray().slice(1).map((v) => +v.toFixed(2)), view: BEAST_COAT_U.uBView.value, mud: BEAST_COAT_U.uBMud.value.toArray().map((v) => +v.toFixed(2)) };
}
if (typeof window !== 'undefined') { window.__beastCoatDbg = setBeastCoatDbg; window.__beastFur = { BRISTLE, ENAMEL, RELIEF43, FACE59 }; }
export const WOUNDS = {
  max: 12,
  size: {
    hunter: { len: [0.2, 0.15], wid: [0.02, 0.016] },
    fang: { len: [0.16, 0.08], wid: [0.014, 0.01] },
    blaze: { len: [0.28, 0.2], wid: [0.03, 0.026] },
  },
  headMul: 0.7,
  jitter: [0.32, 0.3],
  open: 0.08,
  darken: 60,
  matW: 2.4,
  matAdd: 0.03,
  run: 0.1,
  runTime: 3.0,
  coreFresh: [0.32, 0.03, 0.02],
  coreOld: [0.13, 0.022, 0.014],
  deepCol: [0.022, 0.003, 0.002],
  lipCol: [0.16, 0.035, 0.025],
  matCol: [0.07, 0.012, 0.009],
  matMix: 0.62,
  roughFresh: 0.18, roughOld: 0.6, matRoughFresh: 0.36, matRoughOld: 0.78,
  wet: 0.5, matWet: 0.2,
  depth: 0.004, lip: 0.0016,
  hurtAt: 0.35,
  drip: [0.7, 2.4],
  dripFrom: 3,
  dripDecals: 10,
  dripWindow: 20,
  dripSize: [0.045, 0.09],
  breathe: 0.75,
  pantRate: 5.6,
  steamMul: 0.65,
  limp: 0.6,
  recoverMul: 1.12,
  react: {
    head: { len: 0.22, yaw: 0.4, roll: 0.2, pitch: 0.16 },
    flank: { len: 0.28, roll: 0.1, shift: 0.07, yaw: 0.08, sink: 0.03 },
    rear: { len: 0.3, hop: 0.07, pitch: 0.13, tuck: 0.5, yaw: 0.2, turn: 0.45, tail: 1.0 },
  },
  headZ: 0.62,
  rearZ: -0.6,
};
export const FLEE = {
  at: 0.2,
  chance: 0.7,
  refuges: [[-29, 66], [29, 64], [-21, 83], [22, 82], [-6, 89]],
  dist: [25, 45],
  campZ: 50,
  jitter: 0.5,
  squealT: 0.55,
  wheel: 5,
  speed: 5.8,
  ramp: 0.8,
  turn: 3.4,
  bodyR: 0.55,
  probe: [1.2, 2.4, 3.6],
  steer: [0.3, 0.6, 0.9, 1.25, 1.6, 2.0],
  reach: 1.6,
  giveUp: 7,
  stuck: [2.5, 0.6],
  drip: 7,
  bayDrip: 1.6,
  dripSize: [0.09, 0.17],
  splashEvery: [2.2, 3.8],
  splash: [0.38, 0.7, 0.16, 0.26],
  trunkR: 0.55,
  trunkSmear: [0.22, 0.36, 0.34, 0.55],
  trailStep: 1.5,
  brushEvery: [0.22, 0.45],
  brushLeaves: 3,
  bayR: 8,
  bayTell: 0.6,
  bayTurn: 1.4,
  bayLook: 25,
  pawEvery: [2.5, 4.5],
  standR: 16,
  lostR: 18, lostAfter: 7, lostHold: 4,
  arrowR: 30, arrowShow: 4, arrowEvery: 12, arrowAhead: 8,
};
const hash1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const WOUND_U = {
  uWoundN: { value: 0 },
  uWP: { value: Array.from({ length: WOUNDS.max }, () => new THREE.Vector4()) },
  uWD: { value: Array.from({ length: WOUNDS.max }, () => new THREE.Vector4()) },
  uWN: { value: Array.from({ length: WOUNDS.max }, () => new THREE.Vector4()) },
};
const s106V = new THREE.Vector4(), s106B = new THREE.Vector4();
const S106_U = {
  uS106: { get value() { return s106V.set(SCAR106.on ? 1 : 0, SCAR106.ridgeGain, SCAR106.ridgeMax, SCAR106.dbg || 0); }, set value(v) {   } },
  uS106b: { get value() { return s106B.set(SCAR106.ridgeW, SCAR106.marginW, SCAR106.marginMix, SCAR106.crustMix); }, set value(v) {   } },
  n: 0,
  uS106N: { get value() { return SCAR106.on ? S106_U.n : 0; }, set value(v) {   } },
  uS106P: { value: Array.from({ length: SCAR106.max }, () => new THREE.Vector4()) },
  uS106D: { value: Array.from({ length: SCAR106.max }, () => new THREE.Vector4()) },
  uS106M: { value: Array.from({ length: SCAR106.max }, () => new THREE.Vector4()) },
};
const dropGLSL = (h3, name) => `
  vec4 ${name}(vec3 p, float F, float px, float dens) {
    vec3 c = floor(p * F), f = fract(p * F);
    vec3 ctr = 0.3 + 0.4 * vec3(${h3}(c + 1.7), ${h3}(c + 3.1), ${h3}(c + 5.3));
    float r = 0.16 + 0.14 * ${h3}(c + 7.9);
    float pc = px * F;
    float rE = max(r, 0.7 * pc);
    float m = (1.0 - smoothstep(rE - 0.4 * pc, rE + 0.4 * pc, length(f - ctr))) * step(1.0 - dens, ${h3}(c + 0.37)) * (r * r) / (rE * rE);
    m = mix(dens * 0.05, m, 1.0 - smoothstep(0.35, 0.7, pc));
    return vec4(m, ${h3}(c + 9.1), ${h3}(c + 11.3), ${h3}(c + 13.7));
  }`;
function tuskFrame(o, m, off, cxm, thr = 0.5, minN = 6) {
  const img = m.map && m.map.image, uv = o.geometry.attributes.uv, pos = o.geometry.attributes.position;
  if (!img || !uv || !img.width) return null;
  const W = 256, H = Math.max(1, Math.round(256 * img.height / img.width));
  let px;
  try {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H); px = cx.getImageData(0, 0, W, H).data;
  } catch { return null; }
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const sst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const s = [{ y0: Infinity, y1: -Infinity, n: 0 }, { y0: Infinity, y1: -Infinity, n: 0 }];
  for (let i = 0; i < pos.count; i++) {
    let u = uv.getX(i) % 1, v = uv.getY(i) % 1; if (u < 0) u += 1; if (v < 0) v += 1;
    const ix = Math.min(W - 1, Math.floor(u * W)), iy = Math.min(H - 1, Math.floor((m.map.flipY ? 1 - v : v) * H));
    const k = (iy * W + ix) * 4, r = lin(px[k]) * 1.7, g = lin(px[k + 1]) * 1.7, b = lin(px[k + 2]) * 1.7;
    const lum = 0.3 * r + 0.59 * g + 0.11 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const ivory = sst(0.3, 0.5, lum) * (1 - sst(0.45, 0.65, (mx - mn) / Math.max(mx, 1e-3)));
    const x = pos.getX(i) + off.x, y = pos.getY(i) + off.y;
    if (ivory < thr || y < 0.18 || Math.abs(x - cxm) < FUR.snoutMidX[1]) continue;
    const e = s[x > cxm ? 1 : 0]; e.y0 = Math.min(e.y0, y); e.y1 = Math.max(e.y1, y); e.n++;
  }
  if (s[0].n < minN || s[1].n < minN) return null;
  return { f: new THREE.Vector4(s[0].y0, s[0].y1, s[1].y0, s[1].y1), n: s[0].n + s[1].n };
}
function smoothFurNormals(g, furTri) {
  const pos = g.attributes.position, n = pos.count, idx = g.index ? g.index.array : null, nI = idx ? idx.length : n;
  const keyOf = new Map(), wid = new Int32Array(n), wp = [];
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    let w = keyOf.get(k);
    if (w === undefined) { w = wp.length; keyOf.set(k, w); wp.push(new THREE.Vector3().fromBufferAttribute(pos, i)); }
    wid[i] = w;
  }
  const W = wp.length, nw = new Float32Array(W * 3), nb = Array.from({ length: W }, () => new Set());
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const tris = [], fns = [], ec = new Map();
  for (let t = 0; t + 2 < nI; t += 3) {
    if (!furTri(t)) continue;
    const w = [0, 1, 2].map((e) => wid[idx ? idx[t + e] : t + e]);
    if (w[0] === w[1] || w[1] === w[2] || w[0] === w[2]) continue;
    e1.subVectors(wp[w[1]], wp[w[0]]); e2.subVectors(wp[w[2]], wp[w[0]]); fn.crossVectors(e1, e2);
    if (fn.lengthSq() < 1e-16) continue;
    fn.normalize();
    const nrm0 = g.attributes.normal;
    if (nrm0) {
      let d = 0; for (let e = 0; e < 3; e++) { const i = idx ? idx[t + e] : t + e; d += fn.x * nrm0.getX(i) + fn.y * nrm0.getY(i) + fn.z * nrm0.getZ(i); }
      if (d < 0) fn.negate();
    }
    tris.push(w[0], w[1], w[2]); fns.push(fn.x, fn.y, fn.z);
    for (let c = 0; c < 3; c++) { const p = w[c], q = w[(c + 1) % 3], k = p < q ? p * W + q : q * W + p; ec.set(k, (ec.get(k) || 0) + 1); }
    for (let c = 0; c < 3; c++) {
      a.subVectors(wp[w[(c + 1) % 3]], wp[w[c]]).normalize(); b.subVectors(wp[w[(c + 2) % 3]], wp[w[c]]).normalize();
      const ang = Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
      nw[w[c] * 3] += fn.x * ang; nw[w[c] * 3 + 1] += fn.y * ang; nw[w[c] * 3 + 2] += fn.z * ang;
      nb[w[c]].add(w[(c + 1) % 3]); nb[w[c]].add(w[(c + 2) % 3]);
    }
  }
  const norm = (arr) => { for (let w = 0; w < W; w++) { const l = Math.hypot(arr[w * 3], arr[w * 3 + 1], arr[w * 3 + 2]); if (l > 1e-8) { arr[w * 3] /= l; arr[w * 3 + 1] /= l; arr[w * 3 + 2] /= l; } } };
  norm(nw);
  let cur = nw;
  for (let it = 0; it < FUR.smoothIter; it++) {
    const nx = new Float32Array(cur);
    for (let w = 0; w < W; w++) {
      if (!nb[w].size) continue;
      let sx = 0, sy = 0, sz = 0;
      for (const v of nb[w]) { sx += cur[v * 3]; sy += cur[v * 3 + 1]; sz += cur[v * 3 + 2]; }
      const k = 1 / nb[w].size;
      nx[w * 3] = cur[w * 3] + sx * k; nx[w * 3 + 1] = cur[w * 3 + 1] + sy * k; nx[w * 3 + 2] = cur[w * 3 + 2] + sz * k;
    }
    norm(nx); cur = nx;
  }
  const crease = new Float32Array(W);
  for (let j = 0; j < tris.length; j += 3) for (let c = 0; c < 3; c++) {
    const w = tris[j + c], d = fns[j] * cur[w * 3] + fns[j + 1] * cur[w * 3 + 1] + fns[j + 2] * cur[w * 3 + 2];
    crease[w] = Math.max(crease[w], 1 - d);
  }
  const [c0, c1] = FUR.maneCrease, sst = (x) => { const u = Math.min(1, Math.max(0, (x - c0) / (c1 - c0))); return u * u * (3 - 2 * u); };
  for (let w = 0; w < W; w++) crease[w] = sst(crease[w]);
  let open = 0;
  for (const [k, cnt] of ec) if (cnt === 1) { crease[Math.floor(k / W)] = 1; crease[k % W] = 1; open++; }
  const out = new Float32Array(n * 4), nrm = g.attributes.normal;
  for (let i = 0; i < n; i++) {
    const w = wid[i], l = Math.hypot(cur[w * 3], cur[w * 3 + 1], cur[w * 3 + 2]);
    if (l > 0.5) { out[i * 4] = cur[w * 3]; out[i * 4 + 1] = cur[w * 3 + 1]; out[i * 4 + 2] = cur[w * 3 + 2]; out[i * 4 + 3] = crease[w]; }
    else if (nrm) { out[i * 4] = nrm.getX(i); out[i * 4 + 1] = nrm.getY(i); out[i * 4 + 2] = nrm.getZ(i); }
    else out[i * 4 + 1] = 1;
  }
  g.setAttribute('aSmoothN', new THREE.BufferAttribute(out, 4));
  return `${W}/${open}e`;
}
function tuskGeodesic(adj, W, src) {
  const d = new Float64Array(W).fill(Infinity), heap = [[0, src]]; d[src] = 0;
  while (heap.length) {
    let bi = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
    const [dd, a] = heap[bi]; heap[bi] = heap[heap.length - 1]; heap.pop();
    if (dd > d[a]) continue;
    for (const [b, e] of adj[a]) if (dd + e < d[b]) { d[b] = dd + e; heap.push([d[b], b]); }
  }
  return d;
}
function tuskAround(list, tW, wp, aW) {
  const K = TUSK.slices, cen = Array.from({ length: K }, () => new THREE.Vector3()), cnt = new Float32Array(K);
  for (const w of list) { const k = Math.min(K - 1, Math.floor(tW[w] * K)); cen[k].add(wp[w]); cnt[k]++; }
  const cs = [];
  for (let k = 0; k < K; k++) if (cnt[k]) cs.push({ t: (k + 0.5) / K, c: cen[k].multiplyScalar(1 / cnt[k]) });
  if (cs.length < 2) return;
  const ax = cs.map((s, i) => new THREE.Vector3().subVectors(cs[Math.min(cs.length - 1, i + 1)].c, cs[Math.max(0, i - 1)].c).normalize());
  const ref = []; let r = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < cs.length; i++) {
    let rr = r.clone().addScaledVector(ax[i], -r.dot(ax[i]));
    if (rr.lengthSq() < 1e-6) rr = new THREE.Vector3(1, 0, 0).addScaledVector(ax[i], -ax[i].x);
    r = rr.normalize(); ref.push(r.clone());
  }
  const c = new THREE.Vector3(), a = new THREE.Vector3(), rf = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  for (const w of list) {
    const t = tW[w]; let i = 0;
    while (i < cs.length - 2 && cs[i + 1].t < t) i++;
    const f = clamp01((t - cs[i].t) / Math.max(cs[i + 1].t - cs[i].t, 1e-4));
    c.copy(cs[i].c).lerp(cs[i + 1].c, f); a.copy(ax[i]).lerp(ax[i + 1], f).normalize();
    rf.copy(ref[i]).lerp(ref[i + 1], f); rf.addScaledVector(a, -rf.dot(a));
    if (rf.lengthSq() < 1e-8 || a.lengthSq() < 0.5) continue;
    rf.normalize(); b.crossVectors(a, rf);
    d.subVectors(wp[w], c); d.addScaledVector(a, -d.dot(a));
    if (d.lengthSq() < 1e-10) continue;
    const th = Math.atan2(d.dot(b), d.dot(rf));
    aW[w * 2] = Math.cos(th); aW[w * 2 + 1] = Math.sin(th);
  }
}
function tuskAxisT(list, tW, wp) {
  const K = 8, cen = Array.from({ length: K }, () => new THREE.Vector3()), cnt = new Float32Array(K);
  const base = new THREE.Vector3(); let nb = 0, tip = list[0];
  for (const w of list) {
    const k = Math.min(K - 1, Math.floor(tW[w] * K)); cen[k].add(wp[w]); cnt[k]++;
    if (tW[w] < 0.06) { base.add(wp[w]); nb++; }
    if (tW[w] > tW[tip]) tip = w;
  }
  if (!nb) return;
  const pts = [base.multiplyScalar(1 / nb)];
  for (let k = 1; k < K - 1; k++) if (cnt[k]) pts.push(cen[k].multiplyScalar(1 / cnt[k]));
  pts.push(wp[tip].clone());
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = acc[acc.length - 1];
  if (!(L > 1e-3)) return;
  const seg = new THREE.Vector3(), q = new THREE.Vector3();
  for (const w of list) {
    let best = Infinity, bs = tW[w] * L;
    for (let i = 1; i < pts.length; i++) {
      seg.subVectors(pts[i], pts[i - 1]);
      const l2 = Math.max(seg.lengthSq(), 1e-10), f = clamp01(q.subVectors(wp[w], pts[i - 1]).dot(seg) / l2);
      const dd = q.copy(pts[i - 1]).addScaledVector(seg, f).distanceToSquared(wp[w]);
      if (dd < best) { best = dd; bs = acc[i - 1] + f * Math.sqrt(l2); }
    }
    tW[w] = clamp01(bs / L);
  }
  return { pts, L };
}
const TUSK222 = { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('tusk222') === '0'), root: 0.02 };
function tuskLipBranches(list, adj, W, lip, P, root = 0) {
  const out = tuskLipPass(list, adj, W, lip, P);
  if (!out || !(root > 0)) return out;
  const inBr = new Uint8Array(W);
  let nLip = 0, nRing = 0;
  for (const br of out) {
    for (const w of br.list) inBr[w] = 1;
    const dt = tuskGeodesicIn(adj, W, [br.tip], inBr);
    let far = -Infinity;
    for (const w of br.list) if (lip[w] && Number.isFinite(dt[w]) && dt[w] > far) far = dt[w];
    const seeds = Number.isFinite(far) ? br.list.filter((w) => lip[w] && dt[w] >= far - root) : [];
    const dd = seeds.length ? tuskGeodesicIn(adj, W, seeds, inBr) : null;
    for (const w of br.list) inBr[w] = 0;
    let len = dd && Number.isFinite(dd[br.tip]) ? dd[br.tip] : NaN;
    if (Number.isFinite(len)) for (const w of br.list) if (dd[w] > len && Number.isFinite(dd[w])) len = dd[w];
    if (!(len >= P.minLen)) continue;
    br.dd = dd; br.len = len; nRing += seeds.length;
    for (const w of br.list) if (lip[w]) nLip++;
  }
  if (nRing) out.ring = `${nRing}/${nLip}`;
  return out;
}
function tuskGeodesicIn(adj, W, seeds, mask) {
  const d = new Float64Array(W).fill(Infinity), heap = [];
  for (const s of seeds) { d[s] = 0; heap.push([0, s]); }
  while (heap.length) {
    let bi = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
    const [dd, a] = heap[bi]; heap[bi] = heap[heap.length - 1]; heap.pop();
    if (dd > d[a]) continue;
    for (const [b, e] of adj[a]) if (mask[b] && dd + e < d[b]) { d[b] = dd + e; heap.push([d[b], b]); }
  }
  return d;
}
function tuskLipPass(list, adj, W, lip, P) {
  const d = new Float64Array(W).fill(Infinity), heap = [];
  for (const w of list) if (lip[w]) { d[w] = 0; heap.push([0, w]); }
  if (!heap.length) return null;
  while (heap.length) {
    let bi = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
    const [dd, a] = heap[bi]; heap[bi] = heap[heap.length - 1]; heap.pop();
    if (dd > d[a]) continue;
    for (const [b, e] of adj[a]) if (dd + e < d[b]) { d[b] = dd + e; heap.push([d[b], b]); }
  }
  const order = list.filter((w) => Number.isFinite(d[w])).sort((x, y) => d[y] - d[x]);
  if (!order.length || !(d[order[0]] >= P.minLen)) return null;
  const lab = new Int32Array(W).fill(-1), par = new Int32Array(W).fill(-1), peak = new Float64Array(W);
  const find = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const roots = [];
  for (const w of order) {
    roots.length = 0;
    for (const [b] of adj[w]) if (lab[b] >= 0) { const r = find(lab[b]); if (!roots.includes(r)) roots.push(r); }
    if (!roots.length) { lab[w] = w; par[w] = w; peak[w] = d[w]; continue; }
    let main = roots[0];
    for (const r of roots) if (peak[r] > peak[main]) main = r;
    lab[w] = main;
    for (const r of roots) if (r !== main && (peak[r] - d[w] < P.persist || peak[r] < P.minLen)) par[r] = main;
  }
  const by = new Map();
  for (const w of order) {
    const r = find(lab[w]);
    if (!by.has(r)) by.set(r, { list: [], len: peak[r], tip: r });
    by.get(r).list.push(w);
  }
  const out = [...by.values()].filter((br) => br.list.length >= 4 && br.len >= P.minLen);
  if (!out.length) return null;
  out.d = d;
  return out;
}
function tuskAttributes(o, m, off, headCX) {
  const g = o.geometry, pos = g.attributes.position, uv = g.attributes.uv, n = pos.count;
  const out = new Float32Array(n * 2), outA = new Float32Array(n * 2), log = [];
  g.setAttribute('aTusk', new THREE.BufferAttribute(out, 2));
  g.setAttribute('aTuskA', new THREE.BufferAttribute(outA, 2));
  const img = m.map && m.map.image;
  if (!img || !uv || !img.width) return 'no texture / uv';
  const TW = 256, TH = Math.max(1, Math.round(256 * img.height / img.width));
  let px;
  try {
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, TW, TH); px = cx.getImageData(0, 0, TW, TH).data;
  } catch { return 'texture not readable'; }
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const sst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const keyOf = new Map(), wid = new Int32Array(n), wp = [];
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(pos.getX(i) * 1e4)},${Math.round(pos.getY(i) * 1e4)},${Math.round(pos.getZ(i) * 1e4)}`;
    let w = keyOf.get(k);
    if (w === undefined) { w = wp.length; keyOf.set(k, w); wp.push(new THREE.Vector3(pos.getX(i) + off.x, pos.getY(i) + off.y, pos.getZ(i) + off.z)); }
    wid[i] = w;
  }
  const W = wp.length, loose = new Uint8Array(W), strict = new Uint8Array(W);
  for (let i = 0; i < n; i++) {
    let u = uv.getX(i) % 1, v = uv.getY(i) % 1; if (u < 0) u += 1; if (v < 0) v += 1;
    const ix = Math.min(TW - 1, Math.floor(u * TW)), iy = Math.min(TH - 1, Math.floor((m.map.flipY ? 1 - v : v) * TH));
    const k = (iy * TW + ix) * 4, r = lin(px[k]) * 1.7, gg = lin(px[k + 1]) * 1.7, b = lin(px[k + 2]) * 1.7;
    const lum = 0.3 * r + 0.59 * gg + 0.11 * b, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), sat = (mx - mn) / Math.max(mx, 1e-3);
    const p = wp[wid[i]];
    if (p.y < 0.18 || Math.abs(p.x - headCX) < FUR.snoutMidX[0]) continue;
    if (lum > FUR.tuskSeed[0] && sat < FUR.tuskSeed[1]) loose[wid[i]] = 1;
    if (sst(0.3, 0.5, lum) * (1 - sst(0.45, 0.65, sat)) > 0.5) strict[wid[i]] = 1;
  }
  const adj = Array.from({ length: W }, () => []);
  const idx = g.index ? g.index.array : null, nI = idx ? idx.length : n;
  const lipW = MAT221.on ? new Uint8Array(W) : null;
  for (let t = 0; t + 2 < nI; t += 3) for (let e = 0; e < 3; e++) {
    const a = wid[idx ? idx[t + e] : t + e], b = wid[idx ? idx[t + (e + 1) % 3] : t + (e + 1) % 3];
    if (a !== b && loose[a] && loose[b]) { const d = wp[a].distanceTo(wp[b]); adj[a].push([b, d]); adj[b].push([a, d]); }
    else if (lipW && a !== b && loose[a] !== loose[b]) lipW[loose[a] ? a : b] = 1;
  }
  const comp = new Int32Array(W).fill(-1), tW = new Float32Array(W), mW = new Float32Array(W), aW = new Float32Array(W * 2);
  const t223 = MAT221.on && TUSK223.on ? [] : null;
  if (t223) g.userData.tk223 = t223;
  for (let s = 0; s < W; s++) {
    if (!loose[s] || comp[s] >= 0) continue;
    const list = [s]; comp[s] = s;
    for (let i = 0; i < list.length; i++) for (const [b] of adj[list[i]]) if (comp[b] < 0) { comp[b] = s; list.push(b); }
    if (list.length < 8) continue;
    const share = list.reduce((a, w) => a + strict[w], 0) / list.length;
    const d0 = tuskGeodesic(adj, W, list[0]);
    const e1 = list.reduce((a, w) => (d0[w] > d0[a] ? w : a), list[0]);
    const d1 = tuskGeodesic(adj, W, e1);
    const e2 = list.reduce((a, w) => (d1[w] > d1[a] ? w : a), list[0]);
    const len = d1[e2];
    const box = new THREE.Box3(); for (const w of list) box.expandByPoint(wp[w]);
    const diag = box.getSize(new THREE.Vector3()).length();
    if (len < FUR.tuskMinLen || share < FUR.tuskMinStrict || len < 0.6 * diag) continue;
    const lipB = lipW ? tuskLipBranches(list, adj, W, lipW, MAT221.tusk, TUSK222.on ? TUSK222.root : 0) : null;
    if (lipB) {
      const top = Math.max(...lipB.map((br) => br.len));
      for (const w of list) { tW[w] = Number.isFinite(lipB.d[w]) ? Math.min(1, lipB.d[w] / Math.max(top, 1e-4)) : 0; mW[w] = 1; }
      for (const br of lipB) {
        for (const w of br.list) { const dw = br.dd && Number.isFinite(br.dd[w]) ? br.dd[w] : lipB.d[w]; tW[w] = Math.min(1, dw / Math.max(br.len, 1e-4)); mW[w] = 1; }
        const axL = tuskAxisT(br.list, tW, wp);
        tuskAround(br.list, tW, wp, aW);
        if (t223 && axL) { const ln = tusk223Line(br.list, tW, wp, aW, axL); if (ln) t223.push(ln); }
        log.push(`${wp[br.tip].x > headCX ? 'R' : 'L'} lip n=${br.list.length} len=${br.len.toFixed(2)} tip ${wp[br.tip].toArray().map((v) => v.toFixed(2)).join(',')} strict=${share.toFixed(2)}${lipB.ring ? ` root ring ${lipB.ring}` : ''}`);
      }
      continue;
    }
    const score = (w) => wp[w].y + 0.5 * Math.abs(wp[w].x - headCX);
    const root = score(e1) <= score(e2) ? e1 : e2;
    const dr = root === e1 ? d1 : tuskGeodesic(adj, W, e2);
    for (const w of list) { tW[w] = Math.min(1, dr[w] / Math.max(len, 1e-4)); mW[w] = 1; }
    tuskAround(list, tW, wp, aW);
    log.push(`${wp[root].x > headCX ? 'R' : 'L'} n=${list.length} len=${len.toFixed(2)} root y=${wp[root].y.toFixed(2)} tip y=${wp[root === e1 ? e2 : e1].y.toFixed(2)} strict=${share.toFixed(2)}`);
  }
  for (let i = 0; i < n; i++) { out[i * 2] = tW[wid[i]]; out[i * 2 + 1] = mW[wid[i]]; outA[i * 2] = aW[wid[i] * 2]; outA[i * 2 + 1] = aW[wid[i] * 2 + 1]; }
  g.attributes.aTusk.needsUpdate = true;
  g.attributes.aTuskA.needsUpdate = true;
  if (t223) log.push(`TUSK223 lines ${t223.map((l) => `${l.len.toFixed(3)}m r${l.R.map((v) => (v * 100).toFixed(1)).join('/')}cm`).join(', ')}`);
  return log.length ? log.join('; ') : 'no tusk pieces';
}
function faceLandmarks(heads, headCX, isFur, eyeFix = null) {
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const texOf = new Map(), pts = [];
  let tuskGeo = false;
  const tex = (m) => {
    const img = m && m.map && m.map.image;
    if (!img || !img.width) return null;
    if (texOf.has(img)) return texOf.get(img);
    let t = null;
    try {
      const W = 512, H = Math.max(1, Math.round(512 * img.height / img.width));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, W, H); t = { px: cx.getImageData(0, 0, W, H).data, W, H, flipY: m.map.flipY };
    } catch { t = null; }
    texOf.set(img, t);
    return t;
  };
  for (const { o, off } of heads) {
    const g = o.geometry, pos = g.attributes.position, nrm = g.attributes.normal, uv = g.attributes.uv, tk = g.attributes.aTusk;
    const t = tex([o.material].flat().find(isFur));
    for (let i = 0; i < pos.count; i++) {
      if (tk && tk.getY(i) > 0.5) { tuskGeo = true; continue; }
      let lum = -1, c = null;
      if (t && uv) {
        let u = uv.getX(i) % 1, v = uv.getY(i) % 1; if (u < 0) u += 1; if (v < 0) v += 1;
        const ix = Math.min(t.W - 1, Math.floor(u * t.W)), iy = Math.min(t.H - 1, Math.floor((t.flipY ? 1 - v : v) * t.H)), k = (iy * t.W + ix) * 4;
        lum = 1.7 * (0.3 * lin(t.px[k]) + 0.59 * lin(t.px[k + 1]) + 0.11 * lin(t.px[k + 2]));
        c = [t.px[k] / 255, t.px[k + 1] / 255, t.px[k + 2] / 255];
      }
      pts.push({ p: new THREE.Vector3(pos.getX(i) + off.x, pos.getY(i) + off.y, pos.getZ(i) + off.z), n: nrm ? new THREE.Vector3(nrm.getX(i), nrm.getY(i), nrm.getZ(i)) : null, lum, c });
    }
  }
  const out = { tuskGeo, log: [] };
  const mid = pts.filter((q) => Math.abs(q.p.x - headCX) < 0.04);
  if (!mid.length) { out.log.push('no nose'); return out; }
  const zF = mid.reduce((a, q) => Math.max(a, q.p.z), -Infinity);
  const nv = mid.filter((q) => q.p.z > zF - 0.02);
  out.nose = new THREE.Vector3(headCX, nv.reduce((a, q) => a + q.p.y, 0) / nv.length, zF);
  out.log.push(`nose y=${out.nose.y.toFixed(3)} z=${zF.toFixed(3)}`);
  const gy = out.nose.y + EYE.yAboveNose, gz = zF - EYE.zFromNose;
  const side = (s) => {
    const cand = pts.filter((q) => q.n && s * (q.p.x - headCX) > 0.03 && s * q.n.x > 0.3);
    if (!cand.length) return null;
    let guess;
    const fixed = eyeFix || EYE.pos;
    if (eyeFix) guess = new THREE.Vector3(eyeFix[s < 0 ? 0 : 3], eyeFix[s < 0 ? 1 : 4], eyeFix[s < 0 ? 2 : 5]);
    else if (EYE.pos) guess = new THREE.Vector3(headCX + s * EYE.pos[0], EYE.pos[1], EYE.pos[2]);
    else guess = cand.reduce((a, q) => ((q.p.y - gy) ** 2 + (q.p.z - gz) ** 2 < (a.p.y - gy) ** 2 + (a.p.z - gz) ** 2 ? q : a)).p.clone();
    let snap = guess, how = eyeFix ? 'glb eye139' : EYE.pos ? 'fixed' : 'guess';
    if (!fixed) {
      const near = cand.filter((q) => q.lum >= 0 && q.p.distanceTo(guess) < EYE.searchR);
      if (near.length > 4) {
        const M = near.reduce((a, q) => a + q.lum, 0) / near.length;
        let best = null, bs = 0;
        for (const q of near) { const d = q.p.distanceTo(guess) / EYE.searchR, sc = Math.abs(q.lum - M) * (1 - 0.5 * d * d); if (sc > bs) { bs = sc; best = q; } }
        if (best && Math.abs(best.lum - M) >= EYE.snapMin) { snap = best.p.clone(); how = `snap ${(best.lum - M).toFixed(3)}`; }
      }
    }
    const nn = new THREE.Vector3();
    for (const q of cand) if (q.p.distanceTo(snap) < 0.02) nn.add(q.n);
    if (nn.lengthSq() < 1e-8) nn.set(s, 0, 0);
    return { guess, p: snap, n: nn.normalize(), how };
  };
  const L = side(-1), R = side(1);
  if (!L || !R) { out.log.push('no eye surface'); return out; }
  const mirr = (a, b) => Math.hypot((a.x - headCX) + (b.x - headCX), a.y - b.y, a.z - b.z);
  const mSnap = mirr(L.p, R.p);
  if (mSnap > 0.03) { L.p = L.guess; R.p = R.guess; L.how = R.how = `guess (snaps ${mSnap.toFixed(3)} off mirror)`; }
  out.eyeL = L.p; out.eyeR = R.p; out.eyeNL = L.n; out.eyeNR = R.n;
  const f = (v) => v.toArray().map((x) => x.toFixed(3)).join(' ');
  out.log.push(`eye L ${f(L.p)} n ${f(L.n)} (${L.how}); R ${f(R.p)} n ${f(R.n)} (${R.how})`, `geometric tusks ${tuskGeo}`);
  const fr = pts.filter((q) => q.n && q.p.z > zF - 0.06 && q.n.z > 0.6 && Math.abs(q.p.x - headCX) < 0.25);
  if (fr.length > 4) {
    let y0 = Infinity, y1 = -Infinity, rx = 0;
    for (const q of fr) { y0 = Math.min(y0, q.p.y); y1 = Math.max(y1, q.p.y); rx = Math.max(rx, Math.abs(q.p.x - headCX)); }
    out.disc86 = new THREE.Vector4(headCX, (y0 + y1) / 2, Math.max(rx, 0.02), Math.max((y1 - y0) / 2, 0.02));
    out.log.push(`nose front (86) ${out.disc86.toArray().map((x) => x.toFixed(3)).join(' ')}`);
  }
  const iris = (s) => {
    const c = pts.filter((q) => {
      if (!q.c || !q.n || s * (q.p.x - headCX) < 0.05 || s * q.n.x < 0.2) return false;
      if (q.p.z > zF - SNOUT86.eyeBehind || q.p.y < out.nose.y + SNOUT86.eyeAbove) return false;
      const [r, g, b] = q.c, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      return r >= SNOUT86.eyeR && g >= SNOUT86.eyeG && r > g && g > b && (mx - mn) / Math.max(mx, 1e-3) >= SNOUT86.eyeSat;
    });
    if (!c.length) return null;
    let p = c.reduce((a, q) => a.add(q.p), new THREE.Vector3()).multiplyScalar(1 / c.length);
    const hits = [];
    for (const { o, off } of heads) {
      const g = o.geometry, pos = g.attributes.position, uv = g.attributes.uv, idx = g.index ? g.index.array : null;
      const t = tex([o.material].flat().find(isFur));
      if (!t || !uv) continue;
      const nTri = (idx ? idx.length : pos.count) / 3;
      const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3();
      for (let tI = 0; tI < nTri; tI++) {
        const i0 = idx ? idx[tI * 3] : tI * 3, i1 = idx ? idx[tI * 3 + 1] : tI * 3 + 1, i2 = idx ? idx[tI * 3 + 2] : tI * 3 + 2;
        a.fromBufferAttribute(pos, i0).add(off); b.fromBufferAttribute(pos, i1).add(off); d.fromBufferAttribute(pos, i2).add(off);
        if (a.distanceTo(p) > 0.05 && b.distanceTo(p) > 0.05 && d.distanceTo(p) > 0.05) continue;
        for (let s1 = 0; s1 < 5; s1++) for (let s2 = 0; s1 + s2 < 5; s2++) {
          const w1 = (s1 + 0.33) / 5.5, w2 = (s2 + 0.33) / 5.5, w0 = 1 - w1 - w2;
          let u = (uv.getX(i0) * w0 + uv.getX(i1) * w1 + uv.getX(i2) * w2) % 1, v = (uv.getY(i0) * w0 + uv.getY(i1) * w1 + uv.getY(i2) * w2) % 1;
          if (u < 0) u += 1; if (v < 0) v += 1;
          const ix = Math.min(t.W - 1, Math.floor(u * t.W)), iy = Math.min(t.H - 1, Math.floor((t.flipY ? 1 - v : v) * t.H)), k = (iy * t.W + ix) * 4;
          const r = t.px[k] / 255, gg = t.px[k + 1] / 255, bb = t.px[k + 2] / 255, mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb);
          if (!(r >= SNOUT86.eyeR && gg >= SNOUT86.eyeG && r > gg && gg > bb && (mx - mn) / Math.max(mx, 1e-3) >= SNOUT86.eyeSat)) continue;
          q.set(0, 0, 0).addScaledVector(a, w0).addScaledVector(b, w1).addScaledVector(d, w2);
          hits.push(q.clone());
        }
      }
    }
    if (hits.length > 3) {
      const cm = hits.reduce((acc, h) => acc.add(h), new THREE.Vector3()).multiplyScalar(1 / hits.length);
      p = hits.reduce((best, h) => (h.distanceTo(cm) < best.distanceTo(cm) ? h : best)).clone();
    }
    const nn = new THREE.Vector3();
    for (const q of pts) if (q.n && s * q.n.x > 0.2 && q.p.distanceTo(p) < 0.02) nn.add(q.n);
    if (nn.lengthSq() < 1e-8) nn.set(s, 0, 0);
    return { p, n: nn.normalize(), k: `${c.length} verts, ${hits.length} samples` };
  };
  const iL = eyeFix ? null : iris(-1), iR = eyeFix ? null : iris(1);
  if (iL && iR && mirr(iL.p, iR.p) < 0.04) {
    out.eyeL86 = iL.p; out.eyeR86 = iR.p; out.eyeNL86 = iL.n; out.eyeNR86 = iR.n;
    out.log.push(`eye (86, painted iris) L ${f(iL.p)} (${iL.k}) R ${f(iR.p)} (${iR.k})`);
  } else out.log.push(`eye (86): no mirrored painted iris (${iL ? f(iL.p) : '-'} / ${iR ? f(iR.p) : '-'})`);
  const ear = (s, e) => {
    const zMin = e.z - FACE59.earZ[0];
    const c = pts.filter((q) => s * (q.p.x - headCX) > FACE59.earMinX && q.p.z > zMin && q.p.z < e.z + FACE59.earZ[1] && q.p.y > e.y + FACE59.earAboveEye);
    if (!c.length) return null;
    const tip = c.reduce((a, q) => (q.p.y > a.p.y ? q : a)).p.clone();
    return tip.z > zMin + 0.02 ? tip : null;
  };
  const eaL = ear(-1, L.p), eaR = ear(1, R.p);
  if (eaL && eaR && mirr(eaL, eaR) < FACE59.earMirror) { out.earL = eaL; out.earR = eaR; out.log.push(`ears L ${f(eaL)} R ${f(eaR)}`); }
  else out.log.push(`no ears (${eaL ? f(eaL) : '-'} / ${eaR ? f(eaR) : '-'})`);
  return out;
}
const PAINTED_QUILL = {
  rg: [2.0, 2.8],
  sat: [0.62, 0.78],
  lum: [0.04, 0.1],
  backY: [0.15, 0.45],
  faceZ: 0.12,
  rootCol: [0.036, 0.024, 0.016],
  midCol: [0.085, 0.055, 0.035],
  tipCol: [0.25, 0.23, 0.2],
  rustCol: [0.19, 0.155, 0.125],
  rust: 0.5,
  tipY: [0.35, 0.95],
  chroma: 0.32,
  rough: 0.65,
  glow: 0.7,
  burnFront: [0.15, 1.05],
};
if (BOAR220.on && BEAST139.on) {
  PAINTED_QUILL.midCol = [0.045, 0.032, 0.022];
  PAINTED_QUILL.tipCol = [0.05, 0.038, 0.028];
  PAINTED_QUILL.rustCol = [0.055, 0.036, 0.024];
  PAINTED_QUILL.glow = 0.3;
}
const HOOF = {
  probe: 0.03,
  h: 0.105,
  base: [0.030, 0.026, 0.023],
  wear: [0.10, 0.088, 0.074],
  wearH: 0.014,
  topDark: 0.18,
  lines: 0.16,
  lineFreq: [55, 120],
  cleftW: 0.0045,
  cleftDark: 0.85,
  cleftAO: 0.3,
  rough: 0.5,
  fringeDrop: 0.024,
  fringeH: 0.07,
  tuftFreq: 45,
  strandFreq: 110,
  tuftTone: 0.45,
  tipCol: [0.11, 0.088, 0.068],
  tip: 0.45,
  shadow: 0.5,
  dew: 1.0,
  dewX: 0.016, dewY: 0.04, dewR: [0.011, 0.018],
};
const MUD = {
  legTop: 0.45,
  amount: 0.9,
  edge: 0.42,
  wetTop: 0.13,
  wetCol: [0.040, 0.032, 0.024],
  dryCol: [0.095, 0.082, 0.066],
  bellyWet: 0.3,
  streakAcross: 38, streakAlong: 3.5,
  hoofCover: 0.45,
  splat: 0.7,
  splatFreq: 26,
  wetRough: 0.42, dryRough: 0.95,
  crust: 0.003,
};
function hoofFrame(o, off) {
  const pos = o.geometry && o.geometry.attributes.position;
  if (!pos || !pos.count) return null;
  let minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + off.y; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, n = 0;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) + off.y > minY + HOOF.probe) continue;
    const x = pos.getX(i) + off.x, z = pos.getZ(i) + off.z;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); n++;
  }
  return n ? { x: (x0 + x1) / 2, y: minY, z: (z0 + z1) / 2, n, w: x1 - x0, d: z1 - z0, legH: maxY - minY } : null;
}
function eye86U(face, key, fallback) {
  const old = face && face[key] ? face[key].clone() : fallback;
  const neu = face && face[key + '86'] ? face[key + '86'].clone() : old;
  return { get value() { return SNOUT86.on ? neu : old; }, set value(v) {   } };
}
function sn86U(noseZ, part) {
  const v = new THREE.Vector4(0, noseZ, part, 0);
  return { get value() { return v.setX(SNOUT86.on && part ? 1 : 0); }, set value(x) {   } };
}
function furAndTusk(m, hair = {}) {
  if (PHONE362.on) return hide363(m, hair, { wounds: WOUNDS, wound: WOUND_U, mud: BEAST_COAT_U.uBMud, wet: BEAST_COAT_U.uBWet, face: BEAST_COAT_U.uFace59, flP: FL64_U.uFl64P, flA: FL64_U.uFl64A, sun: M132_U.uM132d, day: MANE132, ripple: FLINCH64.ripple, scarAge: REMATCH98.scarAge, scarBand: REMATCH98.scarBand, scarCol: REMATCH98.scarCol });
  m.bumpMap = m.map;
  m.bumpScale = 1.6;
  m.metalness = 0;
  const hu = {
    uFurOff: { value: (hair.off || new THREE.Vector3()).clone() },
    uFlow: { value: new THREE.Vector3(...(hair.flow || HAIR_FLOW.Body)).normalize() },
    uFurLow: { value: hair.part === 'Body' ? 1 : 0 },
    uFurLeg: { value: /^Leg|Tail/.test(hair.part || '') ? 1 : 0 },
    uTailK: { value: hair.part === 'Tail' ? 1 : 0 },
    uBackOn: { value: hair.box && hair.on !== false && /^(Body|Head)$/.test(hair.part || 'Body') ? 1 : 0 },
    uSpineGlow: { value: 0 },
    uFurOn: { value: hair.on === false ? 0 : 1 },
    uManeC: { value: hair.box ? hair.box.getCenter(new THREE.Vector3()) : new THREE.Vector3() },
    uManeR: { value: hair.box ? hair.box.getSize(new THREE.Vector3()).multiplyScalar(0.5).max(new THREE.Vector3(0.05, 0.05, 0.05)) : new THREE.Vector3(1e3, 1e3, 1e3) },
    uManeOn: { value: hair.box && hair.on !== false && /^(Body|Head)$/.test(hair.part || 'Body') ? 1 : 0 },
    uTusk: { value: hair.tusk ? hair.tusk.clone() : new THREE.Vector4(0, 1, 0, 1) },
    uTuskOn: { value: hair.tusk ? 1 : 0 },
    uHeadCX: { value: hair.headCX !== undefined ? hair.headCX : (hair.box ? (hair.box.min.x + hair.box.max.x) / 2 : 0) },
    uEyeL: eye86U(hair.face, 'eyeL', new THREE.Vector3(0, -1e3, 0)),
    uEyeR: eye86U(hair.face, 'eyeR', new THREE.Vector3(0, -1e3, 0)),
    uEyeNL: eye86U(hair.face, 'eyeNL', new THREE.Vector3(-1, 0, 0)),
    uEyeNR: eye86U(hair.face, 'eyeNR', new THREE.Vector3(1, 0, 0)),
    uSn86: sn86U(hair.face && hair.face.nose ? hair.face.nose.z : 1e3, hair.face && hair.face.nose && hair.part === 'Head' && hair.on !== false ? 1 : 0),
    uSn86E: { value: hair.face && hair.face.disc86 ? hair.face.disc86.clone() : new THREE.Vector4(0, -1e3, 0.02, 0.02) },
    uEyeOn: { value: hair.face && hair.face.eyeL && hair.part === 'Head' && hair.on !== false ? 1 : 0 },
    uNose: { value: new THREE.Vector2(hair.face && hair.face.nose ? hair.face.nose.y : 0, hair.face && hair.face.nose && hair.part === 'Head' ? 1 : 0) },
    uTuskGeo: { value: hair.face && hair.face.tuskGeo ? 1 : 0 },
    uEar59L: { value: hair.face && hair.face.earL && hair.part === 'Head' && hair.on !== false ? new THREE.Vector4(hair.face.earL.x, hair.face.earL.y, hair.face.earL.z, 1) : new THREE.Vector4(0, -1e3, 0, 0) },
    uEar59R: { value: hair.face && hair.face.earR && hair.part === 'Head' && hair.on !== false ? new THREE.Vector4(hair.face.earR.x, hair.face.earR.y, hair.face.earR.z, 1) : new THREE.Vector4(0, -1e3, 0, 0) },
    uFace59: BEAST_COAT_U.uFace59,
    uHoof: { value: hair.hoof && hair.on !== false ? new THREE.Vector4(hair.hoof.x, hair.hoof.z, hair.hoof.y, 1) : new THREE.Vector4(0, 0, -1e3, 0) },
    uBMud: BEAST_COAT_U.uBMud, uBWet: BEAST_COAT_U.uBWet, uBView: BEAST_COAT_U.uBView,
    uBFur: BEAST_COAT_U.uBFur,
    uBRel: BEAST_COAT_U.uBRel,
    uWoundN: WOUND_U.uWoundN, uWP: WOUND_U.uWP, uWD: WOUND_U.uWD, uWN: WOUND_U.uWN,
    uS106: S106_U.uS106, uS106b: S106_U.uS106b,
    uFl64P: FL64_U.uFl64P, uFl64A: FL64_U.uFl64A,
    uRim83: WX_UNIFORMS.uRim83,
    uTk84: TUSK84_U.uTk84,
    uCo103: COAT103_U.uCo103,
    uH115a: HIDE115_U.uH115a, uH115b: HIDE115_U.uH115b, uH115c: HIDE115_U.uH115c,
    uH157: HIDE157_U.uH157,
    uB122: B122_U.uB122, uB122b: B122_U.uB122b, uB122c: B122_U.uB122c,
    uB122Ax: { value: b122HeadAxis(hair) },
    uF126: FUR126_U.uF126, uF126b: FUR126_U.uF126b, uF126c: FUR126_U.uF126c, uF126d: FUR126_U.uF126d,
    uM132: M132_U.uM132, uM132b: M132_U.uM132b, uM132c: M132_U.uM132c, uM132d: M132_U.uM132d,
    uF221: MAT221_U.uF221, uF221b: MAT221_U.uF221b,
    uF221P: { value: new THREE.Vector4(MAT221.on && hair.part === 'Head' && hair.on !== false ? 1 : 0, MAT221.face.z[0], MAT221.face.z[1], 0) },
    ...tusk223Uniforms(hair),
  };
  m.userData.spineGlowU = hu.uSpineGlow;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, hu);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uFurOff; uniform vec3 uFlow; uniform float uFurLow; uniform float uFurLeg;
        uniform vec3 uManeC; uniform vec3 uManeR; uniform float uManeOn; uniform float uHeadCX;
        varying vec3 vFurP; varying vec3 vFurN; varying vec3 vFlowO; varying vec3 vHairT;
        varying vec3 vManeN; varying float vManeK; ${PHONE362.on ? 'vec3 vTuskBev, vTuskBevM;' : 'varying vec3 vTuskBev; varying vec3 vTuskBevM;'}
        attribute vec2 aTusk; varying vec2 vTusk; attribute vec2 aTuskA; varying vec2 vTuskA;
        attribute vec4 aSmoothN; varying vec3 vSmoothN; varying float vSmoothE;
        uniform vec3 uEyeL; uniform vec3 uEyeR; uniform vec3 uEyeNL; uniform vec3 uEyeNR; varying vec3 vEyeD; varying vec3 vEyeV;
        uniform vec4 uFl64P; uniform vec4 uFl64A;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vFurP = position + uFurOff;
        if (uFl64A.x > 0.0 && uFl64P.w < ${FLINCH64.ripple.len.toFixed(3)}) {
          // big pass 64 (see FLINCH64.ripple): a ring of skin travelling out from the blow along the normal, fading
          float flD = distance(vFurP, uFl64P.xyz), flFront = uFl64P.w * ${FLINCH64.ripple.speed.toFixed(3)};
          float flEnv = exp(-uFl64P.w * ${FLINCH64.ripple.decay.toFixed(3)}) * exp(-flD / ${FLINCH64.ripple.fall.toFixed(3)})
            * (1.0 - smoothstep(0.0, ${FLINCH64.ripple.wave.toFixed(3)}, flD - flFront)) * (1.0 - smoothstep(${(FLINCH64.ripple.len * 0.6).toFixed(3)}, ${FLINCH64.ripple.len.toFixed(3)}, uFl64P.w));
          transformed += normal * (uFl64A.x * flEnv * sin((flD - flFront) * ${(2 * Math.PI / FLINCH64.ripple.wave).toFixed(3)} - 1.5708));
        }
        vTusk = aTusk; // (see tuskAttributes) along the tusk's own curve, tusk mask
        vTuskA = aTuskA; // v43 (see TUSK): cos / sin round the tusk
        bool vSNok = dot(aSmoothN.xyz, aSmoothN.xyz) > 0.25; // (see smoothFurNormals; a missing attribute reads 0,0,0,1)
        vec3 vSN = vSNok ? normalize(aSmoothN.xyz) : normal;
        vSmoothE = vSNok ? aSmoothN.w : 0.0; // crease / open plate edge (see FUR.maneCrease)
        vSmoothN = normalize(normalMatrix * vSN);
        // tusk wear bevel direction (see FUR.tuskBevel): back, inward and a little up, where the upper tusk grinds
        vTuskBevM = normalize(vec3(-sign(vFurP.x - uHeadCX) * ${FUR.tuskBevelDir[0].toFixed(3)}, ${FUR.tuskBevelDir[1].toFixed(3)}, ${FUR.tuskBevelDir[2].toFixed(3)}));
        vTuskBev = normalize(normalMatrix * vTuskBevM);
        // mane band (see FUR.maneSmooth): a smooth normal from an ellipsoid on the part's bounds, its length
        // axis flattened so the neck and rump stay "up", and a mask on its top that stops short of the face
        vec3 vmq = (vFurP - uManeC) / uManeR;
        vec3 vEll = normalize(vec3(vmq.x / uManeR.x, vmq.y / uManeR.y + 1e-4, 0.25 * vmq.z / uManeR.z));
        vManeK = uManeOn * smoothstep(0.3, 0.7, vEll.y) * smoothstep(-0.1, 0.3, vmq.y)
               * (1.0 - smoothstep(${(FUR.faceZ[0] - 0.12).toFixed(3)}, ${FUR.faceZ[0].toFixed(3)}, vFurP.z));
        vManeN = normalize(normalMatrix * vEll);
        vFurN = normalize(mix(vSN, vEll, vManeK * 0.8)); // the masks below (mane band, flank, belly) no longer step per facet (smooth normal, v28)
        vFlowO = normalize(mix(uFlow, vec3(0.0, -1.0, -0.25), uFurLow * smoothstep(0.85, 0.45, vFurP.y)));
        // collar: the hair turns straight down round the neck, so the lock direction breaks between head and chest
        float vCol = (1.0 - uFurLeg) * smoothstep(${FUR.neck[0].toFixed(3)}, ${FUR.neck[1].toFixed(3)}, vFurP.z) * (1.0 - smoothstep(${FUR.neck[2].toFixed(3)}, ${FUR.neck[3].toFixed(3)}, vFurP.z));
        vFlowO = normalize(mix(vFlowO, vec3(0.0, -1.0, -0.12), vCol * 0.6));
        vFlowO = normalize(mix(vFlowO, vec3(0.0, 0.05, -1.0), vManeK * ${FUR.maneFlow.toFixed(3)})); // mane: back along the spine
        float vHack = vManeK * smoothstep(${FUR.maneHackZ[0].toFixed(3)}, ${FUR.maneHackZ[1].toFixed(3)}, vFurP.z);
        vFlowO = normalize(mix(vFlowO, vec3(0.0, 0.8, -0.6), vHack * ${FUR.maneHackle.toFixed(3)})); // hackles: up and back
        vHairT = mat3(modelViewMatrix) * vFlowO;
        // v37 eye (see EYE): offset from this side's eye point (linear in position, so exact per fragment) and the
        // view-space dome vector for the eyeball normal
        bool vEyeSR = vFurP.x > uHeadCX;
        vEyeD = vFurP - (vEyeSR ? uEyeR : uEyeL);
        vEyeV = mat3(modelViewMatrix) * (vEyeD + (vEyeSR ? uEyeNR : uEyeNL) * ${EYE.dome.toFixed(4)});`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uFurLeg; uniform float uFurOn; uniform float uFurLow; uniform vec3 uManeC;
        varying vec3 vFurP; varying vec3 vFurN; varying vec3 vFlowO; varying vec3 vHairT;
        varying vec3 vManeN; varying float vManeK; ${PHONE362.on ? '' : 'varying vec3 vTuskBev; varying vec3 vTuskBevM;'}
        uniform vec4 uTusk; uniform float uTuskOn; uniform float uHeadCX;${PHONE362.on ? `
        uniform mat3 normalMatrix;
        #define vTuskBevM normalize(vec3(-sign(vFurP.x - uHeadCX) * ${FUR.tuskBevelDir[0].toFixed(3)}, ${FUR.tuskBevelDir[1].toFixed(3)}, ${FUR.tuskBevelDir[2].toFixed(3)}))
        #define vTuskBev normalize(normalMatrix * vTuskBevM)
       ` : ''} varying vec2 vTusk; varying vec3 vSmoothN; varying float vSmoothE;
        uniform float uEyeOn; uniform vec2 uNose; uniform float uTuskGeo; varying vec3 vEyeD; varying vec3 vEyeV;
        uniform vec3 uManeR; uniform float uTailK; uniform float uBackOn; uniform vec4 uHoof; uniform float uSpineGlow;
        vec3 gHairT; vec3 gHairN; float gSheen; float gTip; float gWet; float gMane; float gWrap; float gMud; float gTerm; vec3 gWrapN; float gGlint; float gRoot; float gTrans; float gShift; float gStrand; float gFuzz;
        float gHnK = 0.0; float gShLift = 0.0; float gHnTr = 0.0; // v42 head / neck / mane zone (see HEAD_FUR)
        varying vec2 vTuskA; float gCtX = 0.0; float gCtY = 0.0; float gCoatTip = 0.0; // v43 coat relief / tips (see COAT), tusk angle (see TUSK)
        uniform vec4 uBMud; uniform float uBWet; uniform float uBView; // big pass 29 (see COAT_WET)
        uniform int uWoundN; uniform vec4 uWP[${WOUNDS.max}]; uniform vec4 uWD[${WOUNDS.max}]; uniform vec4 uWN[${WOUNDS.max}]; // big pass 32 (see WOUNDS)
        uniform vec4 uS106; uniform vec4 uS106b; // big pass 106 (see SCAR106): on, ridge gain, ridge max, debug / ridge w, margin w, margin mix, crust mix
        float gRainK = 0.0; float gWetBack = 0.0; float gWetLock = 0.4; float gDrop = 0.0; vec3 gDropN = vec3(0.0, 0.0, 1.0);
        uniform vec4 uBFur; // big pass 41 (see BRISTLE / ENAMEL): on, bristle strength, enamel strength, ivory subsurface
        float gBrK = 0.0; float gBrTilt = 0.0; float gBrJit = 0.0; float gBrExp = 16.0; vec3 gBrT = vec3(0.0, 1.0, 0.0); vec3 gBrTT = vec3(0.0);
        float gEnam = 0.0; float gEnamExp = 64.0; float gTkSss = 0.0;
        uniform vec4 uRim83;
        uniform vec4 uCo103; uniform vec3 uFlow; float gC103 = 0.0; // big pass 103 (see COAT103)
        uniform vec4 uH115a; uniform vec4 uH115b; uniform vec4 uH115c; // big pass 115 (see HIDE115)
        ${H115_SKY_GLSL}
        uniform vec4 uB122; uniform vec4 uB122b; uniform vec4 uB122c; uniform vec3 uB122Ax; float gB22Rim = 0.0; // big pass 122 (see BRISTLE122)
        uniform vec4 uF126; uniform vec4 uF126b; uniform vec4 uF126c; uniform vec4 uF126d; float gF6Drop = 1.0; // pass 126 (see FUR126)
        uniform vec4 uM132; uniform vec4 uM132b; uniform vec4 uM132c; uniform vec4 uM132d; // big pass 132 (see MANE132)
        ${BEAST139.on ? 'uniform vec4 uH157; // pass 157 (see HIDE157)' : ''}
        ${M132_GLOW_GLSL}
        uniform vec4 uTk84; float gTk84 = 0.0; float gTk84Exp = 32.0; float gTk84R = 0.5; // big pass 84 (see TUSK84)
        uniform vec4 uSn86; uniform vec4 uSn86E; // big pass 86 (see SNOUT86): on, nose front z, head part; nose front ellipse
        uniform vec4 uBRel; // big pass 43 (see RELIEF43): relief on, coat scale, hard scale, sky strand sheen
        uniform vec4 uFace59; uniform vec4 uEar59L; uniform vec4 uEar59R; // big pass 59 (see FACE59)
        float gEar59 = 0.0; float gNose59 = 0.0;
        ${MAT221.on ? 'uniform vec4 uF221; uniform vec4 uF221b; uniform vec4 uF221P; float gF221 = 0.0; vec3 gF221N = vec3(0.0, 0.0, 1.0); // MAT221 (see boar221.js)' : ''}
        ${MAT221.on && TUSK223.on ? `// TUSK223 (see boar221.js, tusk223Line): per pixel, along and round the nearest tusk centre line
        uniform vec4 uTk223; uniform vec4 uTk223b; ${PHONE362.on ? 'uniform highp sampler2D uTk223T;' : `uniform vec4 uTk223P[${4 * TUSK223.n}]; uniform vec4 uTk223N[${4 * TUSK223.n}]; uniform vec4 uTk223F[${4 * TUSK223.n}];`}
        float gTk223 = 0.0; float gTk223Q = 1e4; float gTk223L = 0.0; vec3 gTk223D = vec3(0.0, 1.0, 0.0); float gTk223B = 0.0; float gTk223Q2 = 1e4;
        // x along (0 root, 1 tip), yz cos / sin round it, w the distance off the line / the tusk's radius there (1e4: none);
        // also gTk223D the unit direction off the line (model space), gTk223B how far behind the root plane (m) and
        // gTk223Q2 the same distance ratio to the nearest other tusk (the web between two tusks that meet at the lip).
        // Each segment is a slab between its end points' bisector planes; the point sits along it by its distances
        // to the two (continuous across the joints); the first slab runs on behind the root, the last past the tip (there
        // the distance is to the end point)
        vec4 tk223At(vec3 p) {
          vec4 best = vec4(0.0, 1.0, 0.0, 1e4);
          float q1 = 1e4;
          gTk223Q2 = 1e4;
          for (int k = 0; k < 4; k++) {
            float qk = 1e4;
            for (int i = 0; i < ${TUSK223.n - 1}; i++) {
              int a = k * ${TUSK223.n} + i;
              ${PHONE362.on ? 'vec4 P0 = texelFetch(uTk223T, ivec2(a, 0), 0); vec4 P1 = texelFetch(uTk223T, ivec2(a + 1, 0), 0); vec4 N0 = texelFetch(uTk223T, ivec2(a, 1), 0); vec4 N1 = texelFetch(uTk223T, ivec2(a + 1, 1), 0);' : 'vec4 P0 = uTk223P[a]; vec4 P1 = uTk223P[a + 1]; vec4 N0 = uTk223N[a]; vec4 N1 = uTk223N[a + 1];'}
              float da = dot(p - P0.xyz, N0.xyz), db = dot(p - P1.xyz, N1.xyz);
              if ((i > 0 && da < 0.0) || (i < ${TUSK223.n - 2} && db > 0.0)) continue;
              float f = clamp(da / max(da - db, 1e-6), 0.0, 1.0);
              vec3 ax = normalize(mix(N0.xyz, N1.xyz, f));
              vec3 dv = p - mix(P0.xyz, P1.xyz, f);
              dv -= ax * dot(dv, ax);
              // past either end the distance counts from the end point (the axis' extension is not the tusk)
              float ext = (i == 0 ? max(-da, 0.0) : 0.0) + (i == ${TUSK223.n - 2} ? max(db, 0.0) : 0.0);
              float q = sqrt(dot(dv, dv) + ext * ext) / max(mix(N0.w, N1.w, f), 1e-3);
              qk = min(qk, q);
              if (q < best.w) {
                vec3 rf = ${PHONE362.on ? 'mix(texelFetch(uTk223T, ivec2(a, 2), 0).xyz, texelFetch(uTk223T, ivec2(a + 1, 2), 0).xyz, f)' : 'mix(uTk223F[a].xyz, uTk223F[a + 1].xyz, f)'};
                rf = normalize(rf - ax * dot(rf, ax) + 1e-6);
                vec2 cs = vec2(dot(dv, rf), dot(dv, cross(ax, rf)));
                best = vec4(mix(P0.w, P1.w, f), cs / max(length(cs), 1e-6), q);
                gTk223D = dv / max(length(dv), 1e-6);
                gTk223B = i == 0 ? max(-da, 0.0) : 0.0;
              }
            }
            if (qk < q1) { gTk223Q2 = q1; q1 = qk; } else gTk223Q2 = min(gTk223Q2, qk);
          }
          return best;
        }` : ''}`)
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(
        'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
        `reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
        if (gWrap > 0.0) { // mane: wrapped diffuse, the light runs on past the terminator so neighbouring facets shade alike
          float wNL = dot(gWrapN, directLight.direction); // smooth normal (v28), not the faceted geometryNormal
          float wW = clamp((wNL + gWrap) / (1.0 + gWrap), 0.0, 1.0);
          reflectedLight.directDiffuse += directLight.color * max(wW - max(wNL, 0.0), 0.0) * 0.8 * BRDF_Lambert( material.diffuseColor );
        }
        if (gGlint > 0.0) { // sunlit bristle tips (see FUR.tipGlint): in the shadowed sun only, so never in shade
          float lgNL = clamp(dot(gWrapN, directLight.direction), 0.0, 1.0);
          float lgNV = 1.0 - clamp(dot(gWrapN, geometryViewDir), 0.0, 1.0);
          reflectedLight.directDiffuse += directLight.color * lgNL * (0.35 + 0.65 * lgNV * lgNV) * gGlint * ${v3(FUR.glintCol)} * RECIPROCAL_PI;
        }
        if (gTerm > 0.0) { // body (see FUR.termWrap): light spills past the terminator by a per-tuft amount, so the
          // light-to-shadow edge is feathered by hair; only around the terminator (lit side keeps its value)
          float tNL = dot(gWrapN, directLight.direction);
          float tW = clamp((tNL + gTerm) / (1.0 + gTerm), 0.0, 1.0);
          reflectedLight.directDiffuse += directLight.color * max(tW - max(tNL, 0.0), 0.0) * (1.0 - smoothstep(0.0, 0.3, tNL)) * 0.8 * BRDF_Lambert( material.diffuseColor );
        }
        if (gSheen > 0.0) { // sheen along the bristle: tangent taken on the unbumped normal so it does not sparkle
          vec3 hT = normalize(gHairT - gHairN * dot(gHairN, gHairT));
          hT = normalize(hT + gHairN * gShift); // v36 per-strand tangent shift (see FUR.sheenShift): neighbouring strands catch the light at different angles
          vec3 hHv = normalize(directLight.direction + geometryViewDir);
          float hTH = dot(hT, hHv);
          // (see FUR.sheenLobe) the flow tangent is nearly constant over the flank, so sin^24(T,H) alone was ~1 over the
          // whole sunlit side: a taupe wash that ignored the albedo. An N.H lobe keeps it to a band that moves with the light.
          float hNH = max(dot(geometryNormal, hHv), 0.0);
          reflectedLight.directSpecular += directLight.color * smoothstep(0.0, 0.35, dotNL) * pow(max(1.0 - hTH * hTH, 0.0), ${FUR.sheenExp.toFixed(1)}) * pow(hNH, ${FUR.sheenLobe.toFixed(1)}) * gSheen * gStrand * vec3(0.95, 0.88, 0.78);
        }
        if (gWet > 0.0) { // wet tusk / snout: a small hard highlight on top of the GGX one, follows the light
          float wNH = max(dot(geometryNormal, normalize(directLight.direction + geometryViewDir)), 0.0);
          reflectedLight.directSpecular += directLight.color * dotNL * pow(wNH, 90.0) * gWet * 1.4;
        }
        if (gDrop > 0.0) { // big pass 29 water drops (see COAT_WET.dropSun): each drop its own facet, so they glint one by one
          float dNH = max(dot(gDropN, normalize(directLight.direction + geometryViewDir)), 0.0);
          reflectedLight.directSpecular += directLight.color * smoothstep(-0.1, 0.3, dotNL) * pow(dNH, ${COAT_WET.dropPow.toFixed(1)}) * gDrop * ${COAT_WET.dropSun.toFixed(3)};
        }
        if (gTrans > 0.0) { // v35 tusk ivory (see FUR.tuskTrans): warm light carried past the terminator and a little
          // through the edges when the sun is behind the tusk, so it is not an opaque plastic shell
          float trNL = dot(geometryNormal, directLight.direction);
          float trW = clamp((trNL + 0.5) / 1.5, 0.0, 1.0);
          float trB = pow(clamp(dot(geometryViewDir, -directLight.direction), 0.0, 1.0), 4.0) * (1.0 - abs(trNL));
          reflectedLight.directDiffuse += directLight.color * gTrans * ${v3(FUR.tuskTransCol)} * (max(trW - max(trNL, 0.0), 0.0) + 0.5 * trB) * BRDF_Lambert( material.diffuseColor );
        }
        if (gHnTr > 0.0) { // v42 head / mane tips (see HEAD_FUR.trans): light carried past the terminator and through
          // the tips when the sun is behind them, on the zone's smooth normal (no facet steps)
          float hnNL = dot(gWrapN, directLight.direction);
          float hnBk = pow(clamp(dot(geometryViewDir, -directLight.direction), 0.0, 1.0), 3.0);
          reflectedLight.directDiffuse += directLight.color * gHnTr * ${v3(HEAD_FUR.transCol)} * (0.3 * (1.0 - abs(hnNL)) + hnBk * clamp(0.3 - hnNL, 0.0, 1.0)) * BRDF_Lambert( material.diffuseColor + 0.02 );
        }
        if (gBrK > 0.0) { // big pass 41 bristle lobes (see BRISTLE): primary toward the root, hair-tinted secondary toward
          // the tip, on the per-strand tangent gBrT (lifted / jittered per strand, widened by footprint); gated on the
          // unbumped smooth normal so the lock relief does not make the gate sparkle
          vec3 brH = normalize(directLight.direction + geometryViewDir);
          vec3 brT1 = normalize(gBrT + geometryNormal * ${BRISTLE.rShift.toFixed(3)});
          vec3 brT2 = normalize(gBrT + geometryNormal * ${BRISTLE.ttShift.toFixed(3)});
          float brC1 = dot(brT1, brH), brC2 = dot(brT2, brH);
          float brL1 = pow(max(1.0 - brC1 * brC1, 0.0), 0.5 * gBrExp) * smoothstep(-1.0, 0.0, brC1);
          float brL2 = pow(max(1.0 - brC2 * brC2, 0.0), ${(0.5 * BRISTLE.ttExpK).toFixed(3)} * gBrExp);
          float brNL = smoothstep(-0.05, 0.35, dot(gWrapN, directLight.direction)) * smoothstep(0.0, 0.2, dotNL + 0.1);
          reflectedLight.directSpecular += directLight.color * brNL * gBrK * (brL1 * ${v3(BRISTLE.rCol)} + brL2 * gBrTT);
        }
        if (gEnam > 0.0) { // big pass 41 tusk enamel (see ENAMEL): tight normalized Blinn x Fresnel, exponent from the
          // normal's change per pixel (specular AA)
          vec3 enH = normalize(directLight.direction + geometryViewDir);
          float enNH = max(dot(geometryNormal, enH), 0.0);
          float enVH = max(dot(geometryViewDir, enH), 0.0);
          float enF = ${ENAMEL.f0.toFixed(3)} + ${(1 - ENAMEL.f0).toFixed(3)} * pow(1.0 - enVH, 5.0);
          reflectedLight.directSpecular += directLight.color * dotNL * gEnam * enF * (gEnamExp + 8.0) * 0.0398 * pow(enNH, gEnamExp);
        }
        if (gTk84 > 0.0) { // big pass 84 (see TUSK84.sunSheen): a broad clearcoat-like sun lobe over the enamel's tight one
          vec3 k84H = normalize(directLight.direction + geometryViewDir);
          float k84NH = max(dot(geometryNormal, k84H), 0.0);
          float k84F = 0.04 + 0.96 * pow(1.0 - max(dot(geometryViewDir, k84H), 0.0), 5.0);
          reflectedLight.directSpecular += directLight.color * dotNL * gTk84 * k84F * (gTk84Exp + 8.0) * 0.0398 * pow(k84NH, gTk84Exp) * ${TUSK84.sunSheen.toFixed(3)};
        }`))
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(
        /(getShadow\( directionalShadowMap\[ i \][^;]*?\)) : 1\.0;/, 'mix( $1, 1.0, gShLift ) : 1.0;'))
      .replace('void main() {', `
        float bh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float bnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(bh(i), bh(i + vec2(1, 0)), f.x), mix(bh(i + vec2(0, 1)), bh(i + vec2(1, 1)), f.x), f.y); }
        float bh3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float bnoise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(bh3(i), bh3(i + vec3(1, 0, 0)), f.x), mix(bh3(i + vec3(0, 1, 0)), bh3(i + vec3(1, 1, 0)), f.x), f.y),
                     mix(mix(bh3(i + vec3(0, 0, 1)), bh3(i + vec3(1, 0, 1)), f.x), mix(bh3(i + vec3(0, 1, 1)), bh3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
        // v43 coat lock (see COAT): x across the lock 0..1, y along it 0 root -> 1 tip, z per-lock random, w per-segment
        // random; the column wavers along the flow and each column's lock ends are staggered
        vec4 coatLock(float cw, float al, float fA, float fL, float sd) {
          float c = cw * fA + (bnoise(vec2(al * 2.5, sd)) - 0.5) * 0.9;
          float i = floor(c);
          float s = al * fL + bh(vec2(i, sd + 1.7)) * 7.0;
          float j = floor(s);
          return vec4(fract(c), fract(s), bh(vec2(i, sd + 3.1)), bh(vec2(i * 1.37 + j * 7.13, sd + 5.9)));
        }
        // big pass 29 crust cracks (see COAT_WET.crackFreq): x nearest cell distance, y F2 - F1 (0 on a crack), z cell random
        vec3 bVor(vec3 p) {
          vec3 i = floor(p), f = fract(p);
          float d1 = 8.0, d2 = 8.0, id = 0.0;
          for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec3 g = vec3(float(x), float(y), float(z));
            vec3 o = vec3(bh3(i + g), bh3(i + g + 17.3), bh3(i + g + 31.7));
            float d = length(g + o - f);
            if (d < d1) { d2 = d1; d1 = d; id = bh3(i + g + 5.1); } else if (d < d2) { d2 = d; }
          }
          return vec3(d1, d2 - d1, id);
        }
        ${dropGLSL('bh3', 'bDrop')}
        void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 bc = diffuseColor.rgb;
        float blum = dot(bc, vec3(0.3, 0.59, 0.11));
        float bsat = (max(bc.r, max(bc.g, bc.b)) - min(bc.r, min(bc.g, bc.b))) / max(max(bc.r, max(bc.g, bc.b)), 1e-3);
        float ivory = smoothstep(0.3, 0.5, blum) * (1.0 - smoothstep(0.45, 0.65, bsat));
        float ember = smoothstep(3.0, 5.0, bc.r / max(bc.g, 1e-3)) * smoothstep(0.08, 0.2, blum);
        // mane: pale painted plates were caught as ivory (wet hard gloss) or dropped out of the fur grade, so
        // they stood out bright; on the mane band the hide is all fur (the painted ember spots stay ember)
        float mBand = smoothstep(0.05, 0.3, vManeK);
        ivory *= 1.0 - mBand;
        // carcass: the Meshy belly / inner-leg paint is a pale cream. It was caught as ivory (tuskK: cream ivory,
        // stretched grain streaks, sky lift) and dropped out of the fur grade; hidden face-down on the live boar,
        // it lit up as a bleached ghost once the dead pose rolled the body. Ivory only on the head part or the
        // snout front (model z), and the body and legs (above the hooves) are fur whatever the paint.
        float bBodyFur = max(uFurLow, uFurLeg * smoothstep(0.1, 0.18, vFurP.y)) * (1.0 - smoothstep(0.78, 0.88, vFurP.z));
        ivory *= 1.0 - bBodyFur;
        // face midline (see FUR.snoutMidX): the pale snout ridge / lip / chin paint is not tusk
        float sHead = (1.0 - uFurLow) * (1.0 - uFurLeg);
        float sFace = sHead * smoothstep(${FUR.faceZ[0].toFixed(3)}, ${FUR.faceZ[1].toFixed(3)}, vFurP.z);
        float sMid = 1.0 - smoothstep(${FUR.snoutMidX[0].toFixed(3)}, ${FUR.snoutMidX[1].toFixed(3)}, abs(vFurP.x - uHeadCX));
        ivory *= 1.0 - sFace * sMid;
        float fur = clamp(1.0 - ivory - ember, 0.0, 1.0) * (1.0 - smoothstep(0.25, 0.45, blum));
        fur = max(fur, mBand * (1.0 - ember));
        fur = max(fur, bBodyFur * (1.0 - ember));
        // geometric tusks (see tuskAttributes): ivory whatever the paint, never fur
        float tM = smoothstep(0.3, 0.7, vTusk.y);
        ivory = max(ivory, tM);
        fur = min(fur, 1.0 - tM);
        // v37 (see FUR.noseFacing): once the tusks were found as geometry, the whole face off them is hide (pale ridge
        // paint was caught as ivory, or dropped out of the fur grade, and lit as porcelain); else the midline only
        float sFaceFur = sFace * uFurOn * (1.0 - tM) * mix(sMid, 1.0, uTuskGeo) * (1.0 - ember);
        // eye (see EYE): socket / lid / ball masks on the head; the ball is not fur, the socket is
        float eyeD = length(vEyeD);
        float eyeAA = fwidth(eyeD) + 1e-4;
        float eyeOn = uEyeOn * sHead * uFurOn * (1.0 - tM);
        float eyeBall = eyeOn * (1.0 - smoothstep(${EYE.ball.toFixed(4)} - eyeAA, ${EYE.ball.toFixed(4)} + eyeAA, eyeD));
        float eyeLid = eyeOn * (1.0 - smoothstep(${EYE.lid.toFixed(4)} - eyeAA, ${EYE.lid.toFixed(4)} + eyeAA, eyeD)) * (1.0 - eyeBall / max(eyeOn, 1e-3));
        float eyeSock = eyeOn * (1.0 - smoothstep(${EYE.ball.toFixed(4)}, ${EYE.socket.toFixed(4)}, eyeD));
        float faceHide = max(sFaceFur, eyeSock * (1.0 - ember));
        ivory *= 1.0 - faceHide;
        fur = max(fur, faceHide);
        fur *= 1.0 - eyeBall;
        // flatten the painted plate-to-plate tone steps (see FUR.maneFlat), hue kept
        diffuseColor.rgb *= mix(1.0, min(mix(blum, ${FUR.maneFlatTo.toFixed(3)}, 0.6) / max(blum, 1e-3), 2.0), vManeK * fur * ${FUR.maneFlat.toFixed(3)});
        vec2 bt = vMapUv * 2048.0;
        float bfw = length(fwidth(bt)); // texels per pixel
        float fineK = 1.0 - smoothstep(0.75, 1.6, bfw);
        float strand = bnoise(vec2(bt.x / 1.5, bt.y / 14.0)) * 0.6 * fineK + bnoise(vec2(bt.x / 4.0, bt.y / 40.0) + 9.0) * 0.4 + 0.3 * (1.0 - fineK);
        float tone = bnoise(bt / 70.0 + 3.0);
        // big pass 115 (see HIDE115.tone): on the body and legs the UV tone stepped at every atlas island seam (a
        // patchwork of light / dark plates); a surface-continuous model-space tone instead (same 0..1 range)
        // big pass 122 (see BRISTLE122): the head part (head, neck, jowl) joins the body's coat frame and tone
        float b22Hd = 1.0 - sHead * (1.0 - uB122.x);
        float h5K = uH115a.x * b22Hd * fur;
        tone = mix(tone, bnoise3(vFurP * ${HIDE115.toneFreq.toFixed(2)} + 3.0), h5K);
        // ... and the broad smooth tone blobs are cut (they read as marble under the strands)
        tone = mix(tone, 0.5 + (tone - 0.5) * ${BRISTLE122.toneKeep.toFixed(3)}, uB122.x * h5K);
        // ... and on the mane band the UV strand / lock columns go (they crossed the model-space strands into a weave)
        float b22Uv = 1.0 - uB122.x * uH115a.x * uCo103.x * step(0.5, fur);
        // locks: thin UV streaks ~10 x 72 texels (1:7), each with its own random tone and phase; no bright
        // tip or end drop here (the old 16 x 48 cells with a lit end and a dark gap tiled the hide into scales)
        float lx = bt.x / 10.0 + (bnoise(vec2(bt.y / 90.0, 1.3)) - 0.5) * 0.8 + (bnoise(bt / 37.0 + 4.4) - 0.5) * 2.2; // 2D warp: the columns no longer run as even stripes
        float li = floor(lx);
        float ly = bt.y / 72.0 + bh(vec2(li, 7.1)) * 5.0;
        float lf = fract(ly);
        float lseed = bh(vec2(li, floor(ly)) + 2.3);
        float lprof = 1.0 - pow(abs(fract(lx) - 0.5) * 2.0, 2.0);
        float blk = (0.3 + 0.7 * lseed) * (0.75 + 0.25 * lprof) * (0.85 + 0.15 * lf); // mean ~0.55
        float lockK = 1.0 - smoothstep(6.0, 12.0, bfw); // past ~12 m a lock is under two pixels
        // off the mane the long parallel streak layers read as wood grain (see FUR.grainCut): their tone is cut
        float gc = 1.0 - ${FUR.grainCut.toFixed(3)} * (1.0 - vManeK);
        // the UV strand / lock columns follow the texture's v axis, not the hair flow: off the mane they crossed the
        // model-space partings into a basketweave, so they are kept on the mane only (mean darkening unchanged)
        diffuseColor.rgb *= 1.0 + fur * ((strand - 0.5) * 0.3 * vManeK * b22Uv + (tone - 0.5) * 0.35); // UV strands 0.5 -> 0.3: they crossed the model-space bristle
        diffuseColor.rgb *= 1.0 + fur * lockK * ((blk - 0.55) * vManeK * b22Uv - 0.2) * 0.4; // same mean darkening (~-8%)
        // grade (see FUR): less saturated and darker, toward a black-brown skin
        float gfl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gfl) * vec3(1.10, 0.97, 0.84), fur * ${FUR.desat.toFixed(3)}) * (1.0 - fur * ${FUR.darken.toFixed(3)});
        // model-space bristle (see HAIR_FLOW): frame along the flow, ~70 strands per metre across, ~6 along
        // v40 hoof mask (see HOOF): horn below a ragged fetlock fringe, plus the two dewclaws; legs with a hoof frame only
        float hfOn = uHoof.w * uFurLeg * uFurOn;
        float hfY = vFurP.y - uHoof.z; // above the sole
        vec2 hfD = vFurP.xz - uHoof.xy; // from the hoof's centre (x across, y = model z forward)
        float hfPx = length(fwidth(vFurP));
        float hoofK = 0.0, hfDew = 0.0, hfEdge = -1.0, hfTuft = 0.5, hfStr = 0.5;
        // dewclaw distance and its derivative outside the branch (derivatives in uniform control flow)
        vec2 dq = vec2((abs(hfD.x) - ${HOOF.dewX.toFixed(4)}) / ${HOOF.dewR[0].toFixed(4)}, (hfY - ${(HOOF.h + HOOF.dewY).toFixed(4)}) / ${HOOF.dewR[1].toFixed(4)});
        float dl = length(dq), dAA = fwidth(dl) + 0.05;
        if (hfOn > 0.0 && hfY < ${(HOOF.h + HOOF.fringeH + 0.08).toFixed(3)}) {
          float hfTK = 1.0 - smoothstep(0.3, 0.6, hfPx * ${HOOF.tuftFreq.toFixed(1)});
          hfTuft = mix(0.5, bnoise3(vec3(hfD.x * ${HOOF.tuftFreq.toFixed(1)}, hfY * 4.0, hfD.y * ${HOOF.tuftFreq.toFixed(1)}) + 421.0), hfTK);
          float hfSK = 1.0 - smoothstep(0.3, 0.6, hfPx * ${HOOF.strandFreq.toFixed(1)});
          hfStr = mix(0.5, bnoise3(vec3(hfD.x * ${HOOF.strandFreq.toFixed(1)}, hfY * 6.0, hfD.y * ${HOOF.strandFreq.toFixed(1)}) + 439.0), hfSK);
          // tufts hang lower at their centres; the strands make the edge jagged (both already at their mean when far)
          hfEdge = ${(HOOF.h + 0.006).toFixed(4)} - ${HOOF.fringeDrop.toFixed(4)} * smoothstep(0.3, 0.8, hfTuft) - 0.008 * (hfStr - 0.5);
          float hfAA = hfPx + 0.0015;
          hoofK = hfOn * (1.0 - smoothstep(hfEdge - hfAA, hfEdge + hfAA, hfY));
          // dewclaws: two small horn ovals on the back of the pastern, either side of the centre line
          hfDew = hfOn * ${HOOF.dew.toFixed(3)} * smoothstep(-0.25, -0.6, normalize(vFurN).z) * (1.0 - smoothstep(1.0 - dAA, 1.0 + dAA, dl));
          hoofK = max(hoofK, hfDew);
        }
        float furO = fur * uFurOn * mix(smoothstep(0.06, 0.14, vFurP.y), 1.0 - hoofK, uHoof.w * uFurLeg); // not on the hooves
        vec3 hff = normalize(vFlowO);
        vec3 ha1 = normalize(cross(hff, abs(hff.x) < 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
        vec3 hq = vec3(dot(vFurP, ha1), dot(vFurP, cross(hff, ha1)), dot(vFurP, hff));
        float hpx = length(fwidth(vFurP)); // model metres per pixel
        // domain-warped cross-flow coordinates for the cell layers (see FUR.warpAmp): the warp varies over the
        // surface, not just along the flow, so neighbouring columns drift apart and the lattice never shows
        // (warp noise stretched ~3x along the flow so a column bends slowly instead of every ~20 cm: no round cells)
        vec3 hwp = vec3(hq.xy * ${FUR.warpFreq.toFixed(3)}, hq.z * ${(FUR.warpFreq * 0.33).toFixed(3)});
        // ONE cross-flow direction for every parting (see FUR.partPx): the old cells cut the surface with two
        // families of planes (across ha1 and across ha2); where the flow was not tangent to the surface the two
        // traces crossed at 60-90 deg, a basketweave. Now the flow is projected into the surface (smooth normal)
        // and the only cross coordinate is along the in-surface perpendicular, from the part's centre.
        vec3 hN = normalize(vFurN);
        vec3 hT = hff - hN * dot(hN, hff);
        hT = dot(hT, hT) > 1e-6 ? normalize(hT) : ha1;
        vec3 hB = normalize(cross(hN, hT));
        float hsw = dot(vFurP - uManeC, hB) + (bnoise3(hwp + 1.3) - 0.5) * ${(2 * FUR.warpAmp).toFixed(4)};
        // big pass 103 (see COAT103): dot(P - C, hB) is not a surface coordinate (on a round part P - C runs along the
        // normal, so it is ~0 and only the sculpted folds' normal swings move it: the swirls). On the body and legs the
        // hair coordinates are now a cylinder round the part's flow axis through its centre: across = angle x a smooth
        // radius (seam under the belly / on the inner leg), along = the axis, depth = the radius at a low frequency.
        gC103 = uCo103.x * b22Hd * fur; // (big pass 122: the head part too, see BRISTLE122)
        float c3Al = 0.0, c3Dp = 0.0;
        float m32Ang = 0.0, m32Rad = 0.0; vec3 m32Ax = vec3(0.0, 0.0, -1.0); // big pass 132 (see MANE132.ruff): angle round / radius from / the part's coat axis
        if (gC103 > 0.5) {
          vec3 c3ax = normalize(uFlow);
          // big pass 122 (see BRISTLE122): the body's flow axis (0 -0.6 -1) through its centre comes out of the body on
          // top of the shoulder hump: a pole of the cylinder coordinates in plain view, every hair layer wound round it
          // (the big swirl on the shoulder). A flatter axis leaves through the neck joint and under the tail instead.
          if (uB122.x > 0.5 && uFurLow > 0.5) c3ax = normalize(vec3(0.0, ${BRISTLE122.bodyAxisY.toFixed(3)}, -1.0));
          if (uB122.x > 0.5 && dot(uB122Ax, uB122Ax) > 0.5) c3ax = uB122Ax; // the head: nose -> centre (the pole in the nose disc)
          vec3 c3d = vFurP - uManeC;
          vec3 c3s = uFurLeg > 0.5 ? vec3(-sign(uManeC.x + 1e-4), 0.0, 0.0) : vec3(0.0, -1.0, 0.0); // the seam
          vec3 c3a1 = c3s - c3ax * dot(c3s, c3ax);
          c3a1 = dot(c3a1, c3a1) > 1e-6 ? normalize(c3a1) : ha1;
          vec3 c3a2 = cross(c3ax, c3a1);
          vec2 c3p = vec2(-dot(c3d, c3a1), dot(c3d, c3a2));
          float c3rS = 0.5 * dot(uManeR, vec3(1.0) - abs(c3ax)); // smooth radius (no folds)
          c3Al = dot(c3d, c3ax);
          // the columns meander (two smooth warps, slope kept under ~0.5 so they never fold back into rings) and the
          // lie direction drifts in broad patches, so the parallel layers do not comb into corduroy
          // big pass 122 (see BRISTLE122): hq is P in a frame built on the per-vertex flow direction, and that direction
          // turns over the collar, the low flank and the mane, so hq is not rigid there: the warp / meander / drift
          // noises read through it changed many times over a few centimetres and bent every hair layer into swirls
          // on the shoulder and neck (the marble that outlived COAT103 / HIDE115). The cylinder's own fixed frame now.
          if (uB122.x > 0.5) {
            hq = vec3(c3p, c3Al);
            hwp = vec3(hq.xy * ${FUR.warpFreq.toFixed(3)}, hq.z * ${(FUR.warpFreq * 0.33).toFixed(3)});
          }
          vec3 c3w = vec3(hq.xy, c3Al);
          // (big pass 122: the three warps together bent the lie up to ~35 deg over a hand's width - at 3 m the shoulder
          // read as wood grain wound in arcs. BRISTLE122.flowWarp is the share kept: the hair lies along the body.)
          float b22Wk = mix(1.0, uB122c.z, uB122.x);
          hsw = atan(c3p.y, c3p.x) * c3rS + ((bnoise3(hwp + 1.3) - 0.5) * ${(2 * FUR.warpAmp).toFixed(4)}
              + (bnoise3(vec3(c3w.xy * ${COAT103.meander[1].toFixed(2)}, c3w.z * ${(COAT103.meander[1] * 0.35).toFixed(2)}) + 77.0) - 0.5) * ${(2 * COAT103.meander[0]).toFixed(4)}
              + (bnoise3(vec3(c3w.xy * ${COAT103.drift[1].toFixed(2)}, c3w.z * ${(COAT103.drift[1] * 0.5).toFixed(2)}) + 97.0) - 0.5) * ${(2 * COAT103.drift[0]).toFixed(4)}) * b22Wk;
          c3Dp = length(c3p) * ${COAT103.depthK.toFixed(3)};
          m32Ang = dot(c3p, c3p) > 1e-10 ? atan(c3p.y, c3p.x) : 0.0; m32Rad = length(c3p); m32Ax = c3ax;
        }
        // big pass 122 (see BRISTLE122): the cylinder's across coordinate is angle x a fixed radius, so where the
        // surface sits nearer the axis than that radius (snout, shins, the withers) its cells are squeezed 2-3x and the
        // layers' footprint fades (hpx: model metres a pixel) let them through as moire. The footprint the hair layers
        // read is now the across coordinate's own change a pixel where that is larger (capped: the atan seam).
        float b22Fw = fwidth(hsw);
        hpx = mix(hpx, clamp(b22Fw, hpx, 4.0 * hpx), uB122.x * step(0.5, gC103));
        // pass 126 (see FUR126.far): the older hair layers below read a footprint x far, so each gives way to the mean
        // it keeps at range (their 3-7 cm x 20-40 cm value bands were the tiger stripes); f6Hp is the true footprint,
        // put back for the bristle layer and everything after it
        float f6Hp = hpx;
        float f6On = uF126.x * step(0.5, gC103);
        hpx *= mix(1.0, mix(uF126.y, uF126.z, clamp(vManeK, 0.0, 1.0)), f6On);
        // a parting fades out once its spacing is under ~partPx pixels (hpx: model metres per pixel)
        #define PART_K(f) smoothstep(${FUR.partPx[0].toFixed(1)}, ${FUR.partPx[1].toFixed(1)}, 1.0 / ((f) * hpx))
        float hFineK = 1.0 - smoothstep(0.25, 0.5, hpx * 70.0); // a strand cell under ~2 px fades out
        float hCoarseK = 1.0 - smoothstep(0.25, 0.5, hpx * 26.0);
        float hClumpK = 1.0 - smoothstep(0.25, 0.5, hpx * 11.0);
        // + a ~9 cm clump layer: at the play camera (4-6 m) the two strand layers had already faded and the flank
        // still read as felt; hair clumps of this size still show there as long dark/pale streaks
        // big pass 115 (see HIDE115): on the body / legs the strand and clump noise runs in COAT103's cylinder frame
        // (across, depth, along) - in the fixed flow-plane frame hq the stretched noise was sliced by the sculpted
        // shoulder / haunch into soft round blobs instead of streaks along the hair
        vec3 hqH = (uH115a.x > 0.5 && gC103 > 0.5) ? vec3(hsw, c3Dp, c3Al) : hq;
        vec3 b22Q = uB122.x > 0.5 ? hqH : hq; // big pass 122 (see BRISTLE122): the mane's strand noise in the same frame
        // big pass 122: the outline discards only where a strand cell is several pixels wide (a per-pixel discard on a
        // ~2 px noise is a checker of holes that MSAA cannot resolve)
        // big pass 122 (see BRISTLE122.phaseKeep): share kept of the root -> tip ramps whose phase is a smooth noise
        float b22Ph = mix(1.0, uB122b.x, uB122.x * step(0.5, gC103));
        float b22Rag = mix(1.0, 1.0 - smoothstep(${BRISTLE122.ragPx[0].toFixed(3)}, ${BRISTLE122.ragPx[1].toFixed(3)}, hpx * ${FUR.strandAcross.toFixed(1)}), uB122.x);
        float hair = (smoothstep(0.25, 0.75, bnoise3(vec3(hqH.xy * 70.0, hqH.z * 6.0))) - 0.5) * 0.6 * hFineK * gc
                   + (smoothstep(0.2, 0.8, bnoise3(vec3(hqH.xy * 26.0, hqH.z * 2.5) + 17.0)) - 0.5) * 0.5 * hCoarseK * gc
                   + (smoothstep(0.2, 0.8, bnoise3(vec3(hqH.xy * 11.0, hqH.z * 1.2) + 41.0)) - 0.5) * 0.45 * hClumpK;
        float hClN = smoothstep(0.2, 0.8, bnoise3(vec3(hqH.xy * 11.0, hqH.z * 1.2) + 41.0)); // same clump, reused as relief
        float hGuard = max(hair, 0.0) * 2.0, hGap = max(-hair, 0.0) * 2.0;
        float hny = normalize(vFurN).y;
        float hSpine = smoothstep(0.3, 0.8, hny) * (1.0 - uFurLeg); // the mane band (was 0.4-0.85)
        float hBelly = max(smoothstep(0.15, -0.55, hny), smoothstep(0.8, 0.45, vFurP.y) * 0.7) * (1.0 - uFurLeg);
        float hFlank = (1.0 - smoothstep(0.15, 0.6, abs(hny))) * (1.0 - uFurLeg);
        float hl = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        vec3 hUnder = vec3(hl) * vec3(1.06, 1.0, 0.9) * 1.15; // grey-brown underfur (x1.6 lifted the belly and gaps toward beige)
        diffuseColor.rgb = mix(diffuseColor.rgb, hUnder, furO * (hGap * (0.25 + 0.3 * hBelly) + hBelly * 0.18 + hFlank * ${FUR.flank.toFixed(3)}));
        diffuseColor.rgb *= 1.0 - furO * (hGuard * 0.38 + hSpine * ${FUR.mane.toFixed(3)} + uFurLeg * 0.15);
        // dark mane -> lighter, warmer lower flank and belly (see FUR.warm)
        float hWarm = (1.0 - smoothstep(-0.25, 0.5, hny)) * (1.0 - uFurLeg);
        diffuseColor.rgb *= 1.0 + furO * hWarm * vec3(1.0, 0.55, 0.1) * ${FUR.warm.toFixed(3)};
        // head / neck / body parting in model z (see FUR.neck): dark collar, greyer paler face, wet dark snout
        float hBodyP = 1.0 - uFurLeg;
        float hCollar = hBodyP * smoothstep(${FUR.neck[0].toFixed(3)}, ${FUR.neck[1].toFixed(3)}, vFurP.z) * (1.0 - smoothstep(${FUR.neck[2].toFixed(3)}, ${FUR.neck[3].toFixed(3)}, vFurP.z));
        float hFace = hBodyP * smoothstep(${FUR.faceZ[0].toFixed(3)}, ${FUR.faceZ[1].toFixed(3)}, vFurP.z);
        float snoutK = fur * hBodyP * smoothstep(${FUR.snoutZ[0].toFixed(3)}, ${FUR.snoutZ[1].toFixed(3)}, vFurP.z)
                     * smoothstep(${FUR.noseFacing[0].toFixed(3)}, ${FUR.noseFacing[1].toFixed(3)}, normalize(vFurN).z); // v37: the forward-facing disc only (the ridge is bristled skin)
        // big pass 86 (see SNOUT86): the disc is the front of the snout only (back from the measured nose front), so
        // the sloping snout top is bristled skin; the nostril walls inside the front's ellipse, not facing forward
        float sn86 = uSn86.x * uSn86.z;
        float sn86Z = smoothstep(uSn86.y - ${SNOUT86.discDepth[0].toFixed(3)}, uSn86.y - ${SNOUT86.discDepth[1].toFixed(3)}, vFurP.z);
        float sn86Nz = normalize(vFurN).z;
        snoutK = mix(snoutK, fur * sHead * sn86Z * smoothstep(${SNOUT86.discFacing[0].toFixed(3)}, ${SNOUT86.discFacing[1].toFixed(3)}, sn86Nz), sn86);
        float sn86E = length((vFurP.xy - uSn86E.xy) / (uSn86E.zw * vec2(${SNOUT86.wallEll[0].toFixed(2)}, ${SNOUT86.wallEll[1].toFixed(2)})));
        float sn86Wall = sn86 * sHead * uFurOn * smoothstep(uSn86.y - ${SNOUT86.wallDepth.toFixed(3)}, uSn86.y - ${(SNOUT86.wallDepth - 0.02).toFixed(3)}, vFurP.z) * (1.0 - smoothstep(0.8, 1.0, sn86E))
                       * (1.0 - smoothstep(uSn86E.y + 0.5 * uSn86E.w, uSn86E.y + uSn86E.w, vFurP.y)) // the nostrils sit low: not the rim over the disc
                       // (no tusk exclusion: Meshy left ivory-tagged slivers inside the nostrils, lit as white specks)
                       * max(1.0 - smoothstep(${SNOUT86.wallFacing[0].toFixed(3)}, ${SNOUT86.wallFacing[1].toFixed(3)}, sn86Nz), // walls
                             1.0 - smoothstep(-0.012, 0.0, vFurP.z - (uSn86.y - ${SNOUT86.recess[0].toFixed(3)} - ${SNOUT86.recess[1].toFixed(3)} * sn86E * sn86E))); // the recessed back of a nostril (behind the rounded front)
        // the head is double-sided: through the nostrils (and gaps round the eyes / mouth) the inside of the far wall
        // showed, shaded as outer hide with pale bristle tips (the pale speckle in the nostrils). Seen from inside = a cavity.
        sn86Wall = max(sn86Wall, sn86 * sHead * uFurOn * (1.0 - tM) * (gl_FrontFacing ? 0.0 : 1.0) * smoothstep(uSn86.y - ${SNOUT86.backZ[0].toFixed(3)}, uSn86.y - ${SNOUT86.backZ[1].toFixed(3)}, vFurP.z));
        snoutK *= 1.0 - sn86Wall;
        float hChest = uFurLow * smoothstep(${FUR.chestZ[0].toFixed(3)}, ${FUR.chestZ[1].toFixed(3)}, vFurP.z) * ${FUR.chestKeep.toFixed(3)};
        diffuseColor.rgb *= 1.0 - furO * hCollar * ${FUR.collar.toFixed(3)} * (1.0 - hChest * smoothstep(0.1, -0.4, hny));
        diffuseColor.rgb = mix(diffuseColor.rgb, hUnder * vec3(0.98, 0.97, 0.95), furO * hFace * (1.0 - snoutK) * ${FUR.face.toFixed(3)});
        diffuseColor.rgb *= 1.0 - snoutK * ${FUR.noseDark.toFixed(3)}; // dark wet nose disc (see FUR.noseDark)
        // pale non-ivory face paint (lip, chin) capped in luminance, hue kept; the snout itself dark moist leather
        float sLum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb *= mix(1.0, min(1.0, ${FUR.faceCap.toFixed(3)} / max(sLum, 1e-3)), sFace * uFurOn * (1.0 - ivory) * (1.0 - ember));
        float sSkin = uFurOn * sHead * smoothstep(${FUR.snoutSkinZ.toFixed(3)}, ${FUR.snoutZ[1].toFixed(3)}, vFurP.z) * (1.0 - ivory) * (1.0 - ember);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.snoutSkin)} * (0.85 + 0.3 * tone), sSkin * mix(${FUR.snoutSkinMix.toFixed(3)}, ${SNOUT86.skinMix.toFixed(3)}, sn86 * (1.0 - snoutK)));
        // v37 nose disc (see FUR.noseCol): dark wet grey-brown over the snout skin, two dark nostrils on its front
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.noseCol)} * (0.9 + 0.2 * tone), snoutK * ${FUR.noseMix.toFixed(3)});
        vec2 nsQ = vec2(abs(vFurP.x - uHeadCX) - ${FUR.nostrilX.toFixed(4)}, vFurP.y - uNose.x) / vec2(${FUR.nostrilR[0].toFixed(4)}, ${FUR.nostrilR[1].toFixed(4)});
        float nsL = length(nsQ), nsAA = fwidth(nsL) + 0.05;
        float nostril = snoutK * uNose.y * (1.0 - smoothstep(1.0 - nsAA, 1.0 + nsAA, nsL)) * (1.0 - sn86); // (86: the geometric nostrils, sn86Wall)
        diffuseColor.rgb *= 1.0 - nostril * ${FUR.nostrilDark.toFixed(3)};
        // regional wild-boar colour (see FUR.region): near black-brown legs (darkest low) and lower belly, a darker
        // stripe along the back under the crest, grizzled grey-brown / ochre flank and shoulder in broad patches;
        // the painted tone and the tone noise still vary it, so it is not one flat fill
        float rLeg = uFurLeg * (0.65 + 0.35 * smoothstep(0.6, 0.2, vFurP.y));
        float rBelly = uFurLow * max(smoothstep(-0.1, -0.6, hny), smoothstep(0.62, 0.42, vFurP.y) * 0.55);
        float rDark = max(rLeg, rBelly * (1.0 - hChest)); // chest/throat stays mid-dark brown (see FUR.chestKeep)
        float rSpine = hSpine * (1.0 - uFurLeg) * 0.8;
        float rPatch = bnoise3(vFurP * 3.5 + 7.7);
        // (fur pass, 11:40: patches x FUR.regPatch; was full strength, read as brush smears)
        vec3 rCol = ${v3(FUR.regFlank)} * mix(vec3(0.88, 0.92, 1.0), vec3(1.1, 1.0, 0.8), mix(0.5, rPatch, ${FUR.regPatch.toFixed(3)})); // greyer <-> ochre patches
        rCol = mix(rCol, ${v3(FUR.regSpine)}, rSpine);
        rCol = mix(rCol, ${v3(FUR.regDark)}, rDark);
        // (fur pass, 11:40: the painted value swings x FUR.mapValue; was x1, the map's swirls)
        rCol *= mix(1.0, (0.8 + 0.4 * tone) * clamp(0.75 + 2.0 * (hl - 0.12), 0.75, 1.25), ${FUR.mapValue.toFixed(3)});
        float rK = furO * (1.0 - vManeK) * (1.0 - snoutK) * (1.0 - 0.7 * hFace);
        diffuseColor.rgb = mix(diffuseColor.rgb, rCol, rK * ${FUR.region.toFixed(3)});
        // locks for the play camera (see FUR.lockBump): ~5.5 cm across the flow, wavering along it; a ridge per
        // lock (height 0 at the parting, so the relief is continuous), crest light / valley dark, and along the
        // flow a dark root rising to a pale tip, staggered per lock so they never line up into scales
        float hLockK = 1.0 - smoothstep(0.25, 0.5, hpx * 18.0);
        float hkc = hsw * 18.0 + (bnoise(vec2(hq.z * 2.0, 2.2)) - 0.5) * 0.6;
        float hki = floor(hkc);
        float hkp = abs(fract(hkc) - 0.5) * 2.0;
        float hkv = bh(vec2(hki, 1.9));
        float hka = bnoise(vec2(hq.z * 3.0, hki * 3.1));
        float hLk = 1.0 - smoothstep(0.6, 1.0, hkp) * PART_K(18.0); // flat crest, thin parting (0.15-1.0: a rounded swell)
        float hkf = fract(hq.z * 1.6 + hkv * 5.0); // root -> tip every ~60 cm (3.3: a line across every 30 cm)
        float gCrest = furO * hLockK * (1.0 - snoutK) * hLk * (0.55 + 0.45 * hkv) * (0.6 + 0.4 * hka);
        diffuseColor.rgb *= 1.0 + furO * hLockK * (1.0 - snoutK) * gc * ((hLk * (0.55 + 0.45 * hkv) - 0.45) * ${FUR.lockTone.toFixed(3)} * mix(${FUR.lockToneOff.toFixed(3)}, 1.0, vManeK)
                          + (smoothstep(0.0, 1.0, hkf) - 0.5) * ${FUR.lockTip.toFixed(3)} * (1.0 - 0.5 * hSpine))
                          * mix(1.0, uH115b.x, h5K * (1.0 - vManeK)); // big pass 115 (see HIDE115.lockKeep): the wide lock bands read as wood grain
        float gBumpH = gCrest * ${(FUR.lockBump * BS).toFixed(5)}
                     + furO * hClumpK * (1.0 - snoutK) * hClN * ${(FUR.clumpBump * BS).toFixed(5)};
        // bristle streaks: ~3.6 cm across the flow, ~25 cm along it (1:7), the cross index wavering along the
        // flow; each streak gets its own tone and phase so neighbours never line up into rows. The pale tip is a
        // thin ~2 cm sliver at the streak's end, not a lit rim (the old 9 x 20 cm tufts read as pangolin scales)
        float hStreakK = 1.0 - smoothstep(0.25, 0.5, hpx * 28.0);
        float htc = hsw * 28.0 + (bnoise(vec2(hq.z * 3.0, 4.1)) - 0.5) * 0.7;
        float htci = floor(htc);
        float hts = hq.z * 4.0 + bh(vec2(htci, 3.7)) * 7.0;
        float htf = fract(hts);
        float hsv = bh(vec2(htci * 1.7, floor(hts) * 2.9) + 5.3) - 0.5;
        float htp = abs(fract(htc) - 0.5) * 2.0;
        float hsep = smoothstep(0.82, 1.0, htp) * PART_K(28.0); // thin dark parting between streaks (0.55: wide rims)
        diffuseColor.rgb *= 1.0 + furO * (0.1 + hStreakK * gc * (hsv * 0.22 * mix(1.0, uH115b.y, h5K * (1.0 - vManeK)) - hsep * ${(0.1 * (1 - FUR.partFloor) / 0.55).toFixed(3)} -(1.0 - htf) * 0.04 + 0.02));
        gTip = furO * hStreakK * smoothstep(0.86, 0.95, htf) * (1.0 - smoothstep(0.95, 1.0, htf)) * (0.4 + 0.6 * bh(vec2(htci, floor(hts)) + 8.1)) * (1.0 - hsep);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.11, 0.085) * (0.85 + 0.3 * tone), gTip * ${FUR.tip.toFixed(3)} * (1.0 - 0.6 * hSpine)); // (0.19 0.155 0.11 against the darker hide)
        // body bristle tufts (see FUR.tuft): ~4.5 cm across / ~12 cm along the flow, each column staggered and
        // wavering; a tuft is wide at its dark root and narrows to a pale tip, with dark partings round it, so the
        // hide groups into coarse locks instead of parallel grain. Fades by pixel footprint (~1.4-2.7 cm/px).
        float tbK = furO * (1.0 - vManeK) * (1.0 - snoutK) * (1.0 - 0.6 * hFace);
        // (see FUR.tuftAcross): long locks ~6:1, a thin parting along the flow only, a barely-there root/tip step
        float tfK = 1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.tuftAcross.toFixed(1)});
        float tfc = hsw * ${FUR.tuftAcross.toFixed(1)} + (bnoise(vec2(hq.z * 2.0, 21.7)) - 0.5) * 0.8;
        float tfi = floor(tfc);
        float tfs = hq.z * ${FUR.tuftAlong.toFixed(2)} + bh(vec2(tfi, 13.1)) * 9.0;
        float tfv = fract(tfs); // 0 root -> 1 tip
        float tfr = bh(vec2(tfi * 1.3, floor(tfs) * 2.7) + 17.9);
        float tfu = abs(fract(tfc) - 0.5) * 2.0; // 0 centre -> 1 parting (across the flow only)
        float tfIn = 1.0 - smoothstep(0.8 - 0.15 * tfv * tfv, 1.0, tfu) * PART_K(${FUR.tuftAcross.toFixed(1)}); // thin parting, a slight taper (no closed tip)
        float tfTip = smoothstep(0.7, 0.98, tfv) * tfIn;
        float tShade = (0.92 + 0.16 * tfr) * mix(${FUR.partFloor.toFixed(3)}, 1.0, tfIn) * (0.93 + 0.07 * smoothstep(0.0, 0.45, tfv));
        diffuseColor.rgb *= mix(1.0, tShade, tbK * tfK * ${FUR.tuft.toFixed(3)});
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.regTip)} * (0.85 + 0.3 * tfr), tbK * tfK * tfTip * (0.4 + 0.6 * tfr) * ${FUR.tuftTip.toFixed(3)} * (1.0 - 0.5 * uFurLeg));
        gBumpH += tbK * tfK * tfIn * (1.0 - tfu * tfu) * ${(FUR.tuftBump * BS).toFixed(5)};
        gTip = max(gTip, tbK * tfK * tfTip * 0.6);
        // body value back to v19 near, a little less at range (see FUR.bodyValue)
        diffuseColor.rgb *= 1.0 - tbK * (${FUR.bodyValue[0].toFixed(3)} + ${(FUR.bodyValue[1] - FUR.bodyValue[0]).toFixed(3)} * tfK);
        // grizzled colour streaks along the flow (see FUR.streakVal): 3D value noise in the in-surface flow frame
        // (across hsw, along hT, depth hN), ~1.5 x 12 cm; tone only, no partings. Dark streaks warmer and more
        // saturated, light ones greyer. Fades only past ~10 m.
        vec3 hC = vFurP - uManeC;
        float hAl = dot(hC, hT), hDp = dot(hC, hN);
        if (gC103 > 0.5) { hAl = c3Al; hDp = c3Dp; } // big pass 103: the cylinder frame (no contour rings round the folds)
        float hsK = 1.0 - smoothstep(${FUR.streakFade[0].toFixed(4)}, ${FUR.streakFade[1].toFixed(4)}, hpx);
        float hsS = (bnoise3(vec3(hsw / ${FUR.streakCell[0].toFixed(4)}, hAl / ${FUR.streakCell[1].toFixed(4)}, hDp / ${FUR.streakCell[0].toFixed(4)}) + 61.0) - 0.5) * 2.0 * hsK;
        float hsW = furO * (1.0 - 0.5 * vManeK) * (1.0 - snoutK);
        float hsD = max(-hsS, 0.0) * hsW, hsL = max(hsS, 0.0) * hsW;
        diffuseColor.rgb *= 1.0 - hsD * ${FUR.streakVal.toFixed(3)} * vec3(0.8, 1.0, 1.25);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), hsL * ${FUR.streakGrey.toFixed(3)}) * (1.0 + hsL * ${FUR.streakLight.toFixed(3)});
        // sparse grizzled tips on the streak peaks only (see FUR.grizzle), not a grey wash
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.grizzleCol)}, hsW * smoothstep(${FUR.grizzle[0].toFixed(3)}, ${FUR.grizzle[1].toFixed(3)}, hsS) * ${FUR.grizzleMix.toFixed(3)} * (1.0 - uFurLeg));
        // sparse long dark guard hairs on the shoulder hump and along the back (see FUR.guard): ~1.6 x 25 cm,
        // only the noise peaks; past their footprint a flat mean darkening stands in
        float gHump = smoothstep(${FUR.humpZ[0].toFixed(3)}, ${FUR.humpZ[1].toFixed(3)}, vFurP.z) * (1.0 - smoothstep(${FUR.humpZ[2].toFixed(3)}, ${FUR.humpZ[3].toFixed(3)}, vFurP.z));
        float gArea = furO * (1.0 - uFurLeg) * (1.0 - snoutK) * max(smoothstep(0.15, 0.6, hny), gHump * smoothstep(-0.2, 0.3, hny));
        float gK = 1.0 - smoothstep(${(FUR.guardCell[0] * 0.4).toFixed(4)}, ${(FUR.guardCell[0] * 0.67).toFixed(4)}, hpx); // gone under ~1.5 px across
        float gHair = smoothstep(${FUR.guardSparse[0].toFixed(3)}, ${FUR.guardSparse[1].toFixed(3)}, bnoise3(vec3(hsw / ${FUR.guardCell[0].toFixed(4)}, hAl / ${FUR.guardCell[1].toFixed(4)}, hDp / ${FUR.guardCell[0].toFixed(4)}) + 83.0));
        float gGuardS = gArea * mix(0.12, gHair, gK);
        diffuseColor.rgb *= 1.0 - gGuardS * ${FUR.guard.toFixed(3)} * vec3(0.92, 1.0, 1.1);
        // coat bands (see FUR.band): at 8-12 m the strand / tuft / streak layers have faded and the region colour
        // (0.85 weight, applied after the early hair tone) left a smooth leather. Light/dark bands ~7 cm across and
        // ~35 cm along the flow (back -> down to the belly and hind legs) hold to ~25 m, as tone and relief; long and
        // dense on the upper flank under the crest, shorter and thinner toward the belly (two noises blended).
        float bdK = tbK * (1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.bandAcross.toFixed(1)}));
        float bdShag = smoothstep(${FUR.shagY[0].toFixed(3)}, ${FUR.shagY[1].toFixed(3)}, hny) * (1.0 - uFurLeg);
        float bdN1 = bnoise3(vec3(hsw * ${FUR.bandAcross.toFixed(2)}, hAl * ${FUR.bandAlong.toFixed(2)}, hDp * ${FUR.bandAcross.toFixed(2)}) + 113.0);
        float bdN2 = bnoise3(vec3(hsw * ${(FUR.bandAcross * 1.4).toFixed(2)}, hAl * ${(FUR.bandAlong * 2.0).toFixed(2)}, hDp * ${(FUR.bandAcross * 1.4).toFixed(2)}) + 131.0);
        float bdS = smoothstep(0.25, 0.75, mix(bdN2, bdN1, bdShag)) - 0.5; // -0.5 dark root band .. 0.5 light tip band
        diffuseColor.rgb *= 1.0 + bdK * bdS * ${(2 * FUR.band).toFixed(3)} * (1.0 + 0.5 * bdShag) * (bdS > 0.0 ? vec3(1.05, 1.0, 0.9) : vec3(0.95, 1.0, 1.1));
        diffuseColor.rgb *= 1.0 - tbK * bdShag * ${FUR.spineShag.toFixed(3)}; // darker dense shag along the spine line
        // dirt and uneven depth where the legs meet the body: hind haunch / belly junction, shoulder, leg tops
        float jY = smoothstep(${FUR.jY[0].toFixed(3)}, ${FUR.jY[1].toFixed(3)}, vFurP.y) * (1.0 - smoothstep(${FUR.jY[2].toFixed(3)}, ${FUR.jY[3].toFixed(3)}, vFurP.y));
        float jSide = 1.0 - smoothstep(0.2, 0.6, hny);
        float jK = tbK * max(max((1.0 - uFurLeg) * (1.0 - smoothstep(${FUR.jHindZ[0].toFixed(3)}, ${FUR.jHindZ[1].toFixed(3)}, vFurP.z)) * jY * jSide,
                                 (1.0 - uFurLeg) * gHump * jY * jSide), uFurLeg * smoothstep(0.42, 0.62, vFurP.y));
        float jN = bnoise3(vFurP * 9.0 + 171.0);
        diffuseColor.rgb *= 1.0 - jK * 0.15 * (1.0 - jN); // deeper, shadowed hair
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.jDirtCol)} * (0.8 + 0.4 * jN), jK * smoothstep(0.4, 0.65, jN) * ${FUR.jDirt.toFixed(3)});
        gBumpH += bdK * bdS * ${(FUR.bandBump * BS).toFixed(5)} * (1.0 + 0.5 * bdShag) * (1.0 + ${FUR.jDepth.toFixed(3)} * jK);
        gRoot = bdK * max(-bdS, 0.0) * 2.0 * ${FUR.rootShade.toFixed(3)}; // dark roots in the shade (sky / bounce light)
        // (fur pass, 11:40) coat strands and clumps (see FUR.strandAcross), after the region colour so they are not
        // wiped out: elongated value noise along the flow (head -> tail, down the flanks), a dark root -> light tip
        // ramp per strand with a noise phase (no floor() columns: no corduroy), clump hollows darkened; all fade by footprint
        float cK = furO * (1.0 - snoutK) * (1.0 - 0.6 * vManeK) * (1.0 - 0.5 * hFace);
        float csK = 1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.strandAcross.toFixed(1)});
        float csN = mix(0.5, bnoise3(vec3(hsw * ${FUR.strandAcross.toFixed(1)}, hAl * ${FUR.strandAlong.toFixed(2)}, hDp * ${FUR.strandAcross.toFixed(1)}) + 191.0), csK);
        float csRamp = fract(hAl * ${FUR.strandAlong.toFixed(2)} + bnoise3(vec3(hsw * ${(FUR.strandAcross * 0.5).toFixed(1)}, 3.3, hDp * ${(FUR.strandAcross * 0.5).toFixed(1)})) * 3.0);
        float csTip = mix(0.5, smoothstep(0.0, 0.85, csRamp) * (1.0 - smoothstep(0.9, 1.0, csRamp)), csK); // root 0 -> tip 1
        diffuseColor.rgb *= 1.0 + cK * csK * ((smoothstep(0.2, 0.8, csN) - 0.5) * ${(2 * FUR.strandTone).toFixed(3)} + (csTip - 0.5) * ${(2 * FUR.strandTip).toFixed(3)} * b22Ph);
        float ccK = 1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.clumpAcross.toFixed(1)});
        float ccN = bnoise3(vec3(hsw * ${FUR.clumpAcross.toFixed(1)}, hAl * ${FUR.clumpAlong.toFixed(2)}, hDp * ${FUR.clumpAcross.toFixed(1)}) + 211.0);
        diffuseColor.rgb *= 1.0 - cK * ccK * (1.0 - smoothstep(0.2, 0.5, ccN)) * ${FUR.clumpHollow.toFixed(3)}; // hollows between clumps
        gBumpH += cK * (ccK * (ccN - 0.5) * ${(FUR.clumpBumpH * BS).toFixed(5)} + csK * (csN - 0.5) * ${(0.0015 * BS).toFixed(5)});
        // v35 coarse bristle for the fight camera (see FUR.cbAcross): dark guard-hair streaks and grizzled pale tips
        // long along the flow, sized to stay 3+ px wide at ~9 m; thresholds widened by fwidth, layers fade to their mean
        float cbW = furO * (1.0 - snoutK) * (1.0 - 0.75 * vManeK) * (1.0 - 0.6 * hFace);
        float cbK1 = 1.0 - smoothstep(${FUR.cbFade[0].toFixed(3)}, ${FUR.cbFade[1].toFixed(3)}, hpx * ${FUR.cbAcross[0].toFixed(1)});
        float cbK2 = 1.0 - smoothstep(${FUR.cbFade[0].toFixed(3)}, ${FUR.cbFade[1].toFixed(3)}, hpx * ${FUR.cbAcross[1].toFixed(1)});
        float cbN1 = bnoise3(vec3(hsw * ${FUR.cbAcross[0].toFixed(1)}, hAl * ${FUR.cbAlong[0].toFixed(2)}, hDp * ${FUR.cbAcross[0].toFixed(1)}) + 233.0);
        float cbN2 = bnoise3(vec3(hsw * ${FUR.cbAcross[1].toFixed(1)}, hAl * ${FUR.cbAlong[1].toFixed(2)}, hDp * ${FUR.cbAcross[1].toFixed(1)}) + 251.0);
        float cbF1 = fwidth(cbN1), cbF2 = fwidth(cbN2);
        float cbGd = smoothstep(${FUR.cbGuardTh[0].toFixed(3)} - cbF1, ${FUR.cbGuardTh[1].toFixed(3)} + cbF1, cbN1) * cbK1; // guard streak
        float cbPh = fract(hAl * ${FUR.cbTipAlong.toFixed(2)} + bnoise3(vec3(hsw * ${(FUR.cbAcross[1] * 0.5).toFixed(1)}, 5.3, hDp * ${(FUR.cbAcross[1] * 0.5).toFixed(1)})) * 3.0); // 0 root -> 1 tip
        // v36 (see FUR.cbTaper): the threshold rises toward the tip, so each pale patch narrows into a pointed tuft,
        // and inside it the fine strands (csN) leave dark gaps: a bundle of hairs, not a flat grain
        float cbTp = cbPh * ${FUR.cbTaper.toFixed(3)};
        float cbGz = smoothstep(${FUR.cbTipTh[0].toFixed(3)} + cbTp - cbF2, ${FUR.cbTipTh[1].toFixed(3)} + cbTp + cbF2, cbN2)
                   * mix(0.42, smoothstep(0.35, 0.8, cbPh) * (1.0 - smoothstep(0.88, 1.0, cbPh)), b22Ph) * (1.0 - cbGd); // (122: the window's mean where its bands go)
        cbGz *= mix(1.0, ${(1 - FUR.cbTipStrand).toFixed(3)} + ${(2 * FUR.cbTipStrand).toFixed(3)} * smoothstep(0.35, 0.65, csN), csK);
        float cbRt = smoothstep(${FUR.cbTipTh[0].toFixed(3)} - cbF2, ${FUR.cbTipTh[1].toFixed(3)} + cbF2, cbN2)
                   * mix(0.2, smoothstep(0.12, 0.3, cbPh) * (1.0 - smoothstep(0.3, 0.42, cbPh)), b22Ph) * (1.0 - cbGd) * cbK2; // dark root under the tuft
        cbGz = mix(${FUR.cbTipMean.toFixed(3)}, cbGz, cbK2);
        float cbL = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(cbL) * vec3(1.06, 1.0, 0.9), cbW * ${FUR.cbGrey.toFixed(3)} * (1.0 - 0.5 * rDark)); // grey-brown underfur
        diffuseColor.rgb *= 1.0 - cbW * cbGd * ${FUR.cbGuard.toFixed(3)} * vec3(1.08, 1.0, 0.9) * (1.0 - 0.4 * rDark); // near-black guard hair (red goes first)
        diffuseColor.rgb *= 1.0 - cbW * cbRt * ${FUR.cbRoot.toFixed(3)}; // v36 dark root under each grizzled tuft (see FUR.cbRoot)
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.cbTipCol)} * (0.85 + 0.3 * cbN1), cbW * cbGz * ${FUR.cbTip.toFixed(3)} * (1.0 - 0.6 * rDark) * (1.0 - 0.5 * uFurLeg));
        gBumpH += cbW * (cbK2 * cbGz * 0.5 - cbK1 * cbGd) * ${(FUR.cbBump * BS).toFixed(5)};
        gTip = max(gTip, cbW * cbK2 * cbGz * 0.5);
        // ragged outline on the back and neck (see FUR.silRag): strand-shaped bites where the coat turns edge-on
        float cBack = smoothstep(0.1, 0.5, hny) * (1.0 - uFurLeg);
        float cFzB = 1.0 - abs(dot(normalize(vSmoothN), normalize(vViewPosition)));
        float cGrz = smoothstep(0.8, 0.97, cFzB);
        float cSil = max(cBack, ${FUR.silSide.toFixed(3)} * (1.0 - uFurLeg)); // v36: flank / belly outline too (see FUR.silSide)
        if (cK * csK * cSil * cGrz * b22Rag * ${FUR.silRag.toFixed(3)} > csN * 0.8 + 0.3) discard;
        // v36 strand masks for the lighting (see FUR.sheenShift / FUR.fuzz); csN / cbN1 already fade by footprint
        gShift = ((csN - 0.5) + (cbN1 - 0.5) * 0.5 * cbK1) * ${FUR.sheenShift.toFixed(3)};
        gStrand = mix(${FUR.sheenFar.toFixed(3)}, 0.1 + 1.9 * smoothstep(${FUR.sheenStrand[0].toFixed(3)}, ${FUR.sheenStrand[1].toFixed(3)}, csN), csK);
        gStrand *= mix(1.0, 0.3 + 1.1 * csTip, csK * ${FUR.sheenTip.toFixed(3)}); // v38 (see FUR.sheenTip): soft highlight on the strand tips, roots stay dull
        gFuzz = mix(0.6, 0.25 + 1.5 * smoothstep(0.4, 0.7, csN), csK);
        // mane bristle (see FUR.maneSmooth): clumps ~7.7 cm across the flow, ~38 cm along it, wavering; a dark
        // parting between clumps (across the flow only, so no rows of scales), ~3 cm strands inside, dark root
        // to a ragged pale split tip staggered per strand. Clumps and strands fade by pixel footprint.
        float mK = vManeK * furO * (1.0 - snoutK);
        float mc = hsw * 13.0 + (bnoise(vec2(hq.z * 2.2, 12.3)) - 0.5) * 0.9; // same single cross-flow direction
        float mci = floor(mc);
        float mEdge = abs(fract(mc) - 0.5) * 2.0;
        float mcv = bh(vec2(mci, 11.3));
        float mClK = 1.0 - smoothstep(0.3, 0.6, hpx * 13.0);
        float mStrK = 1.0 - smoothstep(0.3, 0.6, hpx * 32.0);
        float mStr = mix(0.5, bnoise3(vec3(b22Q.xy * 32.0, b22Q.z * 5.0) + 23.0), mStrK);
        float mJit = mix(0.5, bnoise3(vec3(b22Q.xy * 32.0, 0.0) + 31.0), mStrK); // per-strand stagger of the tip
        // fine dark bristle strands on each plate face (see FUR.maneFine): in the in-surface cross / along frame
        float mFineK = mK > 0.0 ? 1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.maneFineFreq.toFixed(1)}) : 0.0;
        float mFn = mix(0.5, bnoise3(vec3(hsw * ${FUR.maneFineFreq.toFixed(1)}, hAl * 3.0, hDp * ${FUR.maneFineFreq.toFixed(1)}) + 91.0), mFineK);
        float mFine = mFineK * smoothstep(0.45, 0.7, mFn);
        float ms = hq.z * 2.6 + mcv * 6.0 + (mJit - 0.5) * 0.35;
        float mf = fract(ms);
        float mid = mix(0.5, bh(vec2(mci * 2.3, floor(ms) * 1.1) + 4.4), mClK);
        float mGap = smoothstep(0.55, 0.95, mEdge) * mClK * PART_K(13.0);
        float mTip = mClK * smoothstep(0.66, 0.9, mf) * (1.0 - smoothstep(0.95, 1.0, mf)) * smoothstep(0.4, 0.65, mStr) * (1.0 - mGap) * (0.45 + 0.55 * mid);
        // black-brown only at the root; the clump body is a dark rust (the near-black 0.06 clumps blacked out the
        // back at 12 m); far away the procedural colour gives most of the way back to the graded hide
        float mRoot = mix(1.0, 0.5 + 0.8 * smoothstep(0.0, 0.5, mf) * (1.0 - 0.4 * smoothstep(0.9, 1.0, mf)), mClK);
        // plate steps: where the facet normal turns far off the smooth mane normal (a plate's steep side or the
        // underside of the one above) is where the roots sit, so it goes dark instead of a hard light/dark slab edge
        // v29: the per-vertex crease (smooth gradient, see FUR.maneCrease) instead of the facet normal (one flat tone
        // per facet = a regular stair), broken up by the fine strands
        float mCrev = clamp(vSmoothE, 0.0, 1.0) * (0.5 + mFn);
        vec3 mCol = ${v3(FUR.maneCol)} * (0.7 + 0.6 * mid) * (1.0 + (mStr - 0.5) * ${FUR.maneStreak.toFixed(3)}) * mRoot * (1.0 - mGap * ${FUR.maneGap.toFixed(3)});
        mCol *= 1.0 + ${FUR.maneCrestLift.toFixed(3)} * mClK * (1.0 - mEdge * mEdge) * (0.5 + 0.5 * mStr); // v36 lighter bundle crest against the dark groove
        mCol = mix(mCol, ${v3(FUR.maneTipCol)} * (0.85 + 0.3 * mid), mTip * ${FUR.maneTip.toFixed(3)} * (1.0 - mCrev));
        mCol *= 1.0 - mCrev * ${FUR.maneCrev.toFixed(3)};
        mCol *= 1.0 - mFine * ${FUR.maneFine.toFixed(3)} * (1.0 - 0.6 * mTip);
        diffuseColor.rgb = mix(diffuseColor.rgb, mCol, mK * mix(0.2, 1.0, mClK) * ${FUR.maneMix.toFixed(3)});
        gBumpH += mK * mClK * (1.0 - mEdge * mEdge) * (0.6 + 0.4 * mcv) * ${(FUR.maneBump * BS).toFixed(5)}; // a swell per clump, 0 at the partings
        gBumpH += mK * mStrK * (mStr - 0.5) * ${(FUR.maneStrandBump * BS).toFixed(5)}; // strand ridges along the flow
        gBumpH -= mK * mFine * ${(FUR.maneFineBump * BS).toFixed(5)}; // fine strands sit a little lower (dark grooves)
        // ragged outline: where a plate turns edge-on to the camera, strand-shaped bites (long along the flow) are
        // cut out, more in the partings, so its clean slab edge breaks into bristle. Model-space noise, close only.
        float mGrz = smoothstep(0.65, 0.95, 1.0 - abs(dot(normalize(vSmoothN), normalize(vViewPosition)))); // smooth normal (v29), not per facet
        float mRagN = bnoise3(vec3(b22Q.xy * 40.0, b22Q.z * 4.0) + 57.0);
        if (mK * mClK * mGrz * b22Rag * ${FUR.maneRag.toFixed(3)} * (0.7 + 0.6 * mGap) > mRagN + 0.15) discard;
        // plate edges and creases (see FUR.maneEdgeRag): strand-shaped bites, long along the growth, so a plate's
        // free edge ends in bristle instead of a clean leaf outline; fades with the fine strands (no far popping)
        if (mK * mFineK * b22Rag * clamp(vSmoothE, 0.0, 1.0) * ${FUR.maneEdgeRag.toFixed(3)} > 0.35 + 0.7 * mFn) discard;
        gTip = max(gTip, mK * mTip);
        gMane = mK;
        gWrap = mK * ${FUR.maneWrap.toFixed(3)};
        // body terminator feather (see FUR.termWrap): per colour streak and tuft parting; uniform where those fade (far)
        gTerm = furO * (1.0 - vManeK) * (1.0 - snoutK) * ${FUR.termWrap.toFixed(3)} * clamp(0.5 + 0.6 * hsS + 0.3 * (tfIn - 0.5), 0.0, 1.5);
        gHairT = vHairT; gHairN = normalize(mix(normalize(vSmoothN), normalize(vManeN), vManeK * ${FUR.maneSmooth.toFixed(3)})); // smooth across facets: the sheen stepped per plate
        // streaky sheen (see FUR.sheen): the Kajiya band along the flow broken per lock and per guard strand, so
        // the sunlit side shows raking streaks; near-uniform again where the tufts fade (far)
        float shStreak = mix(0.6, (0.2 + 0.8 * tfIn * (0.3 + 0.7 * tfr)) * (0.6 + 0.8 * min(hGuard, 1.0)), tfK);
        gSheen = furO * ${FUR.sheen.toFixed(3)} * shStreak * (0.4 + 0.6 * max(hGuard, gTip)) + ${FUR.sheenCrest.toFixed(3)} * gCrest + furO * ${FUR.sheenGuard.toFixed(3)} * gGuardS; /* v36: per-strand breakup moved to gStrand (see FUR.sheenStrand); was x mix(1, 0.15 + 1.7 * smoothstep(0.5, 0.8, csN), cK * csK) */ // (fur pass, 11:40: broken per strand; was even) guard hairs a touch glossier /* 0.12/0.16: with the sun behind the camera the whole sunlit flank (and a rolled carcass) went pale grey-cream */ // the sheen rides the lock crests
        // v43 coat (see COAT): locks along the flow, laid last over the hide colour; region tone not faded (back dark
        // coarse, belly lighter grey thin), lock structure / relief / tips faded by footprint to their mean
        float ctW = furO * (1.0 - snoutK) * (1.0 - 0.7 * hFace) * (1.0 - ${COAT.headCut.toFixed(3)} * sHead) * (1.0 - eyeSock);
        float ctBack = (1.0 - uFurLeg) * clamp(max(smoothstep(${COAT.backY[0].toFixed(3)}, ${COAT.backY[1].toFixed(3)}, hny), vManeK), 0.0, 1.0);
        float ctBelly = (1.0 - uFurLeg) * uFurLow * smoothstep(${COAT.bellyY[0].toFixed(3)}, ${COAT.bellyY[1].toFixed(3)}, -hny) * (1.0 - 0.5 * hChest);
        float ctFlank = (1.0 - uFurLeg) * clamp(1.0 - ctBack - ctBelly, 0.0, 1.0);
        float ctCo = ctBack + 0.55 * ctFlank;          // coarse bristle share
        float ctFi = ctBelly + uFurLeg + 0.45 * ctFlank; // short hair share
        float ctK1 = 1.0 - smoothstep(0.3, 0.6, hpx * ${COAT.coarseAcross.toFixed(1)});
        float ctK2 = 1.0 - smoothstep(0.3, 0.6, hpx * ${COAT.fineAcross.toFixed(1)});
        float ctR1 = 1.0 - smoothstep(${COAT.tiltFade[0].toFixed(3)}, ${COAT.tiltFade[1].toFixed(3)}, hpx * ${COAT.coarseAcross.toFixed(1)});
        float ctR2 = 1.0 - smoothstep(${COAT.tiltFade[0].toFixed(3)}, ${COAT.tiltFade[1].toFixed(3)}, hpx * ${COAT.fineAcross.toFixed(1)});
        // big pass 29 rain (see COAT_WET.wetSide): how soaked this face is; top faces the most
        gRainK = uBWet * uFurOn * mix(${COAT_WET.wetSide.toFixed(3)}, 1.0, smoothstep(-0.3, 0.7, hny));
        diffuseColor.rgb *= 1.0 - ctW * ctBack * ${COAT.backDark.toFixed(3)};
        float ctL =dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(ctL) * vec3(1.06, 1.0, 0.92), ctW * ctBelly * ${COAT.bellyGrey.toFixed(3)}) * (1.0 + ctW * ctBelly * ${COAT.bellyLift.toFixed(3)});
        if (ctW > 0.0) {
          vec4 cL1 = coatLock(hsw, hAl, ${COAT.coarseAcross.toFixed(1)}, ${COAT.coarseAlong.toFixed(2)}, 811.0);
          vec4 cL2 = coatLock(hsw, hAl, ${COAT.fineAcross.toFixed(1)}, ${COAT.fineAlong.toFixed(2)}, 829.0);
          float cu1 = cL1.x * 2.0 - 1.0, cu2 = cL2.x * 2.0 - 1.0; // -1 .. 1 across the lock
          float cp1 = smoothstep(0.75, 1.0, abs(cu1)) * PART_K(${COAT.coarseAcross.toFixed(1)});
          float cp2 = smoothstep(0.75, 1.0, abs(cu2)) * PART_K(${COAT.fineAcross.toFixed(1)});
          // per-lock value x dark root -> tip x parting, divided by its mean so the fade by footprint does not pop
          // big pass 122 (see BRISTLE122): a lock's value and its dark root began and stopped on a straight line across
          // the hair, so at 3 m the coat was built of square-ended bars. The per-lock value now fades in and out along
          // the lock and the root -> tip ramp gives way to its mean (the bristle layer carries the ragged ends).
          float b22On = uB122.x * step(0.5, gC103);
          float b22E1 = mix(1.0, smoothstep(0.0, 0.3, cL1.y) * (1.0 - smoothstep(0.7, 1.0, cL1.y)) * (1.0 - smoothstep(0.5, 1.0, abs(cu1))), b22On);
          float b22E2 = mix(1.0, smoothstep(0.0, 0.3, cL2.y) * (1.0 - smoothstep(0.7, 1.0, cL2.y)) * (1.0 - smoothstep(0.5, 1.0, abs(cu2))), b22On);
          float cv1 = (1.0 + ${(2 * COAT.var1).toFixed(3)} * (cL1.w - 0.5) * b22E1) * mix(${(COAT.root1 + (1 - COAT.root1) * 0.725).toFixed(4)}, mix(${COAT.root1.toFixed(3)}, 1.0, smoothstep(0.0, 0.55, cL1.y)), b22Ph) * (1.0 - cp1 * ${COAT.part1.toFixed(3)})
                    / ${((1 - 0.125 * COAT.part1) * (COAT.root1 + (1 - COAT.root1) * 0.725)).toFixed(4)};
          float cv2 = (1.0 + ${(2 * COAT.var2).toFixed(3)} * (cL2.w - 0.5) * b22E2) * mix(${(COAT.root2 + (1 - COAT.root2) * 0.75).toFixed(4)}, mix(${COAT.root2.toFixed(3)}, 1.0, smoothstep(0.0, 0.5, cL2.y)), b22Ph) * (1.0 - cp2 * ${COAT.part2.toFixed(3)})
                    / ${((1 - 0.125 * COAT.part2) * (COAT.root2 + (1 - COAT.root2) * 0.75)).toFixed(4)};
          float cw1 = ctW * ctK1 * ctCo, cw2 = ctW * ctK2 * ctFi;
          diffuseColor.rgb *= mix(1.0, cv1, cw1 * ${COAT.con1.toFixed(3)}) * mix(1.0, cv2, cw2 * ${COAT.con2.toFixed(3)} * (1.0 - 0.4 * ctBelly));
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(COAT.skinCol)} * (0.85 + 0.3 * tone), cw2 * ctBelly * cp2 * ${COAT.skinShow.toFixed(3)}); // thin belly hair: skin in the partings
          // tapered pale tip at each lock's end (narrows toward the point), only on some locks
          float ct1 = smoothstep(0.7, 0.93, cL1.y) * (1.0 - smoothstep(0.97, 1.0, cL1.y)) * (1.0 - smoothstep(0.2, 0.6, abs(cu1) * (0.5 + cL1.y))) * smoothstep(0.3, 0.6, cL1.z);
          float ct2 = smoothstep(0.7, 0.93, cL2.y) * (1.0 - smoothstep(0.97, 1.0, cL2.y)) * (1.0 - smoothstep(0.2, 0.6, abs(cu2) * (0.5 + cL2.y))) * smoothstep(0.3, 0.6, cL2.z);
          float ctAmt = ${COAT.tipBack.toFixed(3)} * ctBack + ${COAT.tipFlank.toFixed(3)} * ctFlank + ${COAT.tipShort.toFixed(3)} * (ctBelly + uFurLeg);
          gCoatTip = clamp((cw1 * ct1 + cw2 * ct2 * 0.7) * ctAmt, 0.0, 1.0) * (1.0 - gRainK * ${COAT_WET.wetTipCut.toFixed(3)}); // pass 29: wet tips lose the grizzle
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(COAT.tipCol)} * (0.85 + 0.3 * tone), gCoatTip);
          // relief: sin profile across a lock (flat at the crown and the parting, continuous), a root -> tip wave along
          float ctFlat = 1.0 - ${COAT.bellyFlat.toFixed(3)} * ctBelly;
          float cr1 = ctW * ctR1 * ctCo, cr2 = ctW * ctR2 * ctFi;
          gCtX = (cr1 * sin(3.1416 * cu1) * ${COAT.tilt1.toFixed(3)} + cr2 * sin(3.1416 * cu2) * ${COAT.tilt2.toFixed(3)}) * ctFlat;
          gCtY = (cr1 * sin(6.2832 * cL1.y) + cr2 * sin(6.2832 * cL2.y) * 0.7) * ${COAT.tiltAlong.toFixed(3)} * ctFlat;
          // the sheen rides the coarse lock crowns and shifts per lock, so the highlight streaks along the flow
          gShift += (cw1 * (cL1.z - 0.5) + cw2 * (cL2.z - 0.5) * 0.6) * ${COAT.shiftLock.toFixed(3)};
          gStrand *= mix(1.0, 0.35 + 1.3 * (1.0 - cu1 * cu1) * smoothstep(0.15, 0.8, cL1.y), cw1 * ${COAT.sheenBreak.toFixed(3)});
          // big pass 29 rain (see COAT_WET.wetSpike): wet hair sticks into spikes: the partings open darker (their
          // mean where the locks fade by footprint), the relief steeper; the back sheen rides the spike crowns
          if (gRainK > 0.0) {
            float wsp1 = mix(0.4, smoothstep(0.35, 0.85, abs(cu1)), ctK1);
            float wsp2 = mix(0.4, smoothstep(0.35, 0.85, abs(cu2)), ctK2);
            diffuseColor.rgb *= 1.0 - gRainK * ${COAT_WET.wetSpike.toFixed(3)} * ctW * min(ctCo * wsp1 + 0.7 * ctFi * wsp2, 1.0);
            gCtX *= 1.0 + gRainK * ${COAT_WET.wetTilt.toFixed(3)};
            gCtY *= 1.0 + gRainK * ${COAT_WET.wetTilt.toFixed(3)};
            gWetLock = mix(0.4, (1.0 - cu1 * cu1) * smoothstep(0.1, 0.7, cL1.y), ctK1 * clamp(ctCo, 0.0, 1.0));
          }
        }
        gTip = max(gTip, min(1.0, gCoatTip * 1.5));
        // big pass 103 (see COAT103): bristle tufts laid along the hair (back -> belly, head -> tail), each a bundle
        // of strands converging on its tip with a dark root, a pale agouti band on some and a dark tip, shadowed
        // underfur in the V gaps, sparse long guard bristles; relief rises toward the tip, the sheen rides the strand
        // crowns. Everything fades by footprint to its mean (value kept at range); mud and cuts go on after this.
        float c3W = gC103 * furO * (1.0 - vManeK) * (1.0 - snoutK) * (1.0 - hFace) * (1.0 - hoofK) * mix(1.0, ${COAT103.legK.toFixed(3)}, uFurLeg);
        if (c3W > 0.0) {
          float c3TK = 1.0 - smoothstep(0.3, 0.65, hpx * ${COAT103.tuftAcross.toFixed(1)});
          float c3SK = 1.0 - smoothstep(0.3, 0.65, hpx * ${(COAT103.tuftAcross * COAT103.strands).toFixed(1)});
          vec4 c3L = coatLock(hsw, hAl, ${COAT103.tuftAcross.toFixed(1)}, ${COAT103.tuftAlong.toFixed(2)}, 1031.0);
          float c3y = c3L.y, c3x = c3L.x * 2.0 - 1.0;
          float c3hw = 1.0 - ${COAT103.taper.toFixed(3)} * (0.55 + 0.9 * c3L.w) * c3y * c3y; // taper varies per tuft
          float c3aa = clamp(hpx * ${(COAT103.tuftAcross * 2).toFixed(1)}, 0.06, 0.6);
          float c3In = 1.0 - smoothstep(c3hw - c3aa, c3hw + 0.5 * c3aa, abs(c3x));
          float c3s = bnoise(vec2(c3x / max(c3hw, 0.25) * ${(COAT103.strands * 0.5).toFixed(2)} + c3L.z * 37.0, c3y * 1.2 + c3L.w * 11.0));
          float c3Str = mix(0.5, smoothstep(0.25, 0.75, c3s), c3SK);
          // big pass 115 (see HIDE115.endKeep): the dark root / dark tip / V-gap row at every tuft end lined up across
          // the hair into thin dark contour lines curling round shoulder and haunch (wood grain / marble). Each strand
          // now ends at its own place along the tuft (ragged ends, overlapping like real bristle) and the across-hair
          // value steps are cut; the mean is renormalised so the coat keeps its value.
          float h5E = mix(1.0, uH115b.z, h5K);
          float c3yR = clamp(c3y + (bnoise(vec2(c3x * ${(COAT103.strands * 0.85).toFixed(2)} + c3L.z * 53.0, c3L.w * 17.0 + 3.1)) - 0.5) * uH115b.w * h5K, 0.0, 1.0);
          float c3Root = 1.0 - smoothstep(0.0, 0.3, c3yR);
          float c3Tip = smoothstep(0.78, 0.97, c3yR);
          float c3Gap = 1.0 - ${(1 - COAT103.gap).toFixed(3)} * h5E;
          float c3Mean = ${(1 - COAT103.taper / 3).toFixed(4)} * (1.0 - (${(COAT103.root * 0.15).toFixed(4)} + ${(COAT103.tipDark * 0.12).toFixed(4)}) * h5E) + ${(COAT103.taper / 3).toFixed(4)} * c3Gap;
          float b22E3 = mix(1.0, smoothstep(0.0, 0.3, c3yR) * (1.0 - smoothstep(0.7, 1.0, c3yR)), uB122.x); // (122: no square tuft ends)
          float c3v = (1.0 + 0.3 * (c3L.z - 0.5) * b22E3) * (1.0 + (c3Str - 0.5) * ${(2 * COAT103.strandTone).toFixed(3)})
                    * (1.0 - ${COAT103.root.toFixed(3)} * h5E * c3Root) * (1.0 - ${COAT103.tipDark.toFixed(3)} * h5E * c3Tip);
          c3v = mix(c3Gap, c3v, c3In);
          diffuseColor.rgb *= mix(1.0, mix(c3Mean, c3v, c3TK) / max(c3Mean, 0.1), c3W);
          // pale agouti band mid-hair on some tufts, broken into strands (the grizzle)
          float c3Grz = smoothstep(0.32, 0.47, c3y) * (1.0 - smoothstep(0.6, 0.76, c3y)) * smoothstep(${COAT103.grizzleTh.toFixed(3)}, ${(COAT103.grizzleTh + 0.2).toFixed(3)}, c3L.w)
                      * c3In * smoothstep(0.35, 0.7, c3Str) * c3TK;
          // (big pass 122: the band was a pale rectangle on every other tuft; each strand now carries it at its own
          // place along the tuft, fading in and out, and it thins toward the tuft's edge)
          if (uB122.x > 0.5) c3Grz = smoothstep(0.2, 0.48, c3yR) * (1.0 - smoothstep(0.52, 0.88, c3yR)) * smoothstep(${COAT103.grizzleTh.toFixed(3)}, ${(COAT103.grizzleTh + 0.2).toFixed(3)}, c3L.w)
                      * c3In * (1.0 - smoothstep(0.35, 1.0, abs(c3x) / max(c3hw, 0.25))) * smoothstep(0.35, 0.7, c3Str) * c3TK;
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(COAT103.grizzleCol)} * (0.8 + 0.4 * c3L.z), c3W * c3Grz * ${COAT103.grizzle.toFixed(3)} * (1.0 - 0.5 * uFurLeg));
          // sparse long guard bristles (dark, glossy), one per kept cell, along its centre line
          vec4 c3G = coatLock(hsw, hAl, ${COAT103.guardAcross.toFixed(1)}, ${COAT103.guardAlong.toFixed(2)}, 1061.0);
          float c3GK = 1.0 - smoothstep(0.3, 0.65, hpx * ${(COAT103.guardAcross / (2 * COAT103.guardW)).toFixed(1)});
          float c3Gaa = clamp(hpx * ${(COAT103.guardAcross * 2).toFixed(1)}, 0.02, 0.3);
          float c3Gd = (1.0 - smoothstep(${(2 * COAT103.guardW).toFixed(3)} * (1.0 - 0.6 * c3G.y) - c3Gaa, ${(2 * COAT103.guardW).toFixed(3)} * (1.0 - 0.6 * c3G.y) + c3Gaa, abs(c3G.x * 2.0 - 1.0)))
                     * step(${COAT103.guardKeep.toFixed(3)}, c3G.w) * smoothstep(0.0, 0.1, c3G.y) * (1.0 - smoothstep(0.85, 1.0, c3G.y)) * (1.0 - uFurLeg);
          diffuseColor.rgb *= 1.0 - c3W * mix(${((1 - COAT103.guardKeep) * COAT103.guardW * 0.8).toFixed(4)}, c3Gd, c3GK) * ${COAT103.guard.toFixed(3)};
          gBumpH += c3W * (c3TK * c3In * (0.35 + 0.65 * c3y) * ${(COAT103.tuftBump * BS).toFixed(5)} + c3SK * c3In * (c3Str - 0.5) * ${(COAT103.strandBump * BS).toFixed(5)}
                         + c3GK * c3Gd * ${(0.002 * BS).toFixed(5)});
          // the sheen rides the strand crowns toward the tip and the guard bristles; shifted per tuft
          gStrand *= mix(1.0, (0.25 + 1.5 * c3In * smoothstep(0.4, 0.75, c3Str)) * (0.6 + 0.8 * c3y) + 1.2 * c3Gd * c3GK, c3W * c3TK * ${COAT103.sheenBreak.toFixed(3)});
          gShift += c3W * c3TK * (c3L.z - 0.5) * ${COAT103.shift.toFixed(3)};
          gTip = max(gTip, c3W * c3Grz * 0.5);
          if (uCo103.y > 0.5) diffuseColor.rgb = 0.2 * (uCo103.y > 1.5 ? vec3(c3In, c3y, c3TK) : vec3(c3v * c3TK, c3W, c3Gd)); // debug: __coat103.dbg = 1 | 2
        }
        // big pass 122 (see BRISTLE122): single bristles at three sizes in the coat frame (across hsw, along hAl). One
        // bristle per cell: it comes out dark from under the row before, narrows to a paler point at its own length and
        // lean, shadowed underfur between; each size gives way to its mean under ~2.5 px (no shimmer, no value step)
        // pass 126 (see FUR126): the true footprint again; shorter, finer cells, the coarse size at a low weight (up on a
        // soaked coat: wet matted clumps with darker gaps) and none on the legs, pale glints on some bristle ends
        hpx = f6Hp;
        // (the older layers' means sit lighter and greyer than the dark, streaked coat they stood for: FUR126.value)
        diffuseColor.rgb *= mix(vec3(1.0), uF126d.x * (1.0 - uF126d.y * gRainK) * vec3(1.03, 1.0, 0.94), f6On * furO * (1.0 - snoutK) * (1.0 - hoofK) * (1.0 - eyeSock) * (1.0 - 0.5 * vManeK));
        // big pass 132 (see MANE132.legJoin): the legs are their own meshes with their own bristle settings (weaker, no
        // coarse size, no wet clumps), so the coat changed in one step along the mesh boundary where a leg meets the
        // body, plainest in rain. The top of a leg now eases into the body's settings over legJoinY (model height).
        float m32Lg = uFurLeg * mix(1.0, 1.0 - smoothstep(${MANE132.legJoinY[0].toFixed(3)}, ${MANE132.legJoinY[1].toFixed(3)}, vFurP.y), uM132.x * uM132d.y);
        float b22W =uB122.y * step(0.5, gC103) * furO * (1.0 - snoutK) * (1.0 - hoofK) * (1.0 - eyeSock)
                   * (1.0 - ${(1 - BRISTLE122.maneK).toFixed(3)} * vManeK) * (1.0 - ${(1 - BRISTLE122.faceK).toFixed(3)} * hFace) * mix(1.0, mix(0.8, uF126.w, f6On), m32Lg);
        vec3 b22D = vec3(1.0);
        if (b22W > 0.0) {
          float b22V = 1.0, b22H = 0.0, f6Tp = 0.0, f6Cl = 0.4;
          ${BRISTLE122.across.map((A, i) => `{
            float fA = mix(${A.toFixed(1)}, ${FUR126.across[i].toFixed(1)}, f6On), fL = mix(${BRISTLE122.along[i].toFixed(2)}, ${FUR126.along[i].toFixed(2)}, f6On);
            float bK = 1.0 - smoothstep(${BRISTLE122.fade[0].toFixed(3)}, ${BRISTLE122.fade[1].toFixed(3)}, hpx * fA * mix(1.0, uF126b.z, f6On));
            vec4 bL = coatLock(hsw, hAl, fA, fL, ${(1223 + 31 * i).toFixed(1)});
            float bT = bL.y / (1.0 - ${BRISTLE122.lenVar.toFixed(3)} * bL.w); // 0 root -> 1 this bristle's own end
            float bTc = min(bT, 1.0);
            float bX = bL.x * 2.0 - 1.0 + (bL.z - 0.5) * ${(2 * BRISTLE122.lean).toFixed(3)} * bTc;
            float bHw = ${BRISTLE122.width.toFixed(3)} * (0.8 + 0.4 * bL.z) * (1.0 - ${BRISTLE122.taper.toFixed(3)} * bTc * bTc);
            float bAa = clamp(hpx * 2.0 * fA, 0.04, 0.8);
            float bIn = (1.0 - smoothstep(bHw - bAa, bHw + bAa, abs(bX))) * smoothstep(0.0, 0.1, bT) * (1.0 - smoothstep(0.94, 1.0, bT));
            float bVal = (1.0 + (fract(bL.w * 7.31) - 0.5) * ${(2 * BRISTLE122.tone).toFixed(3)}) * mix(uB122b.z, 1.0, smoothstep(0.0, 0.35, bT))
                       * mix(1.0, uB122b.w, smoothstep(0.55, 1.0, bT));
            float bV = mix(uB122c.x, mix(uB122b.y${i === 2 ? ' * (1.0 - uF126c.x * gRainK * f6On)' : ''}, bVal, bIn), bK) / uB122c.x;
            b22V *= mix(1.0, bV, min(1.0, ${BRISTLE122.mix[i].toFixed(3)} * uB122c.y${i === 2 ? ' * mix(1.0, mix(uF126b.x, uF126b.y, gRainK) * (1.0 - m32Lg), f6On)' : ''}));
            b22H += bK * bIn * (1.0 - bX * bX / max(bHw * bHw, 0.01)) * ${(1 / (1 + i * 0.5)).toFixed(3)};
            b22D[${i}] = bV;
            ${i === 2 ? 'f6Cl = mix(0.4, bIn * (1.0 - bX * bX / max(bHw * bHw, 0.01)) * smoothstep(0.05, 0.5, bT), bK);'
    : 'f6Tp = max(f6Tp, bK * bIn * smoothstep(0.6, 0.9, bTc) * step(0.55, fract(bL.w * 3.71)));'}
          }`).join('\n          ')}
          diffuseColor.rgb *= mix(1.0, b22V, b22W);
          if (f6On > 0.5) {
            gTip = max(gTip, b22W * f6Tp * uF126b.w * (1.0 - 0.7 * gRainK));
            gWetLock = mix(gWetLock, f6Cl, 0.85 * step(0.001, gRainK) * (1.0 - m32Lg));
          }
          gBumpH += b22W * clamp(b22H, -1.0, 2.0) * ${(BRISTLE122.bump * BS).toFixed(5)};
          if (uB122.w > 0.5) diffuseColor.rgb = 0.12 * b22D; // debug: __bristle122.dbg = 1
        }
        ${BEAST139.on ? `// pass 157 (see HIDE157): close up the fur's specular is cut and broken into short clumps (h57S, applied
        // after the lights), and the albedo carries short bristles, dark at the root and pale at the tip. Each size
        // gives way to its mean under ~2 px (no shimmer at the grazing view); nothing past HIDE157.near[1].
        float h57S = 1.0;
        if (uH157.x > 0.0) {
          float h57K = uH157.x * clamp(furO, 0.0, 1.0) * (1.0 - snoutK) * (1.0 - hoofK) * (1.0 - eyeSock)
                     * (1.0 - smoothstep(${HIDE157.near[0].toFixed(2)}, ${HIDE157.near[1].toFixed(2)}, length(vViewPosition)));
          if (h57K > 0.0) {
            float h57Px = length(fwidth(vFurP));
            float h57A = mix(0.5, smoothstep(0.3, 0.7, bnoise3(vFurP * 17.0 + 157.0)), 1.0 - smoothstep(0.3, 0.7, h57Px * 17.0));
            float h57B = mix(0.5, smoothstep(0.25, 0.75, bnoise3(vFurP * 41.0 + 57.0)), 1.0 - smoothstep(0.3, 0.7, h57Px * 41.0));
            vec4 h57L = coatLock(hsw, hAl, 64.0, 26.0, 1571.0);
            float h57Ck = 1.0 - smoothstep(0.3, 0.6, f6Hp * 64.0);
            float h57T = smoothstep(0.05, 0.9, h57L.y);
            float h57In = 1.0 - smoothstep(0.45, 0.95, abs(h57L.x * 2.0 - 1.0));
            float h57V = mix(1.0, mix(0.74, mix(0.8, 1.28, h57T), h57In) * (0.85 + 0.3 * h57L.z), h57Ck);
            diffuseColor.rgb *= mix(1.0, h57V * (0.86 + 0.28 * h57B) * (0.92 + 0.16 * h57A), h57K * uH157.z);
            float h57Br = (0.25 + 1.5 * h57A) * (0.4 + 1.2 * h57B) * mix(1.0, 0.35 + 1.5 * h57In * h57T, h57Ck);
            h57S = mix(1.0, uH157.y * mix(1.0, h57Br, uH157.w), h57K);
          }
        }` : ''}
        // big pass 132 (see MANE132.ruff): the ruff's plates (faces standing off the body: their facet normal runs
        // along the part's coat axis) as overlapping bristle clumps. The coat frame is a cylinder round that axis, so
        // on such a plate every hair layer above is nearly constant (the plate runs along the radius): a few large
        // flat shards head-on. Here the clumps run along the radius (root toward the body, tip at the plate's free
        // edge) in columns round the axis: each comes out dark from under the row before, widens, then splits into
        // frayed points at its own length; shadowed gaps between; its own value. Fades to its mean under ~2 px.
        vec3 m32Fn = cross(dFdx(vFurP), dFdy(vFurP));
        m32Fn = dot(m32Fn, m32Fn) > 1e-16 ? normalize(m32Fn) : vec3(0.0, 1.0, 0.0);
        float m32Fc = smoothstep(${MANE132.ruffFace[0].toFixed(3)}, ${MANE132.ruffFace[1].toFixed(3)}, abs(dot(m32Fn, m32Ax)));
        float m32W = uM132.x * uM132b.z * step(0.5, gC103) * (1.0 - uFurLeg) * furO * (1.0 - snoutK) * (1.0 - hoofK) * (1.0 - eyeSock) * (1.0 - hFace) * m32Fc
                   * mix(1.0, 1.0 - smoothstep(${MANE132.ruffBack[0].toFixed(3)}, ${MANE132.ruffBack[1].toFixed(3)}, c3Al), uFurLow);
        float m32In = 0.0, m32Tc = 0.0, m32K = 0.0;
        float m32Px = length(fwidth(vFurP)); // the true footprint (hpx above is widened by the cylinder's across coordinate, which runs wild on a plate)
        if (m32W > 0.0) {
          float m32Sl = floor(c3Al * ${MANE132.ruffSlab.toFixed(2)}); // the plate's station along the body: its own rows and columns
          const float m32Cm = ${MANE132.ruffAcross.toFixed(2)}; // clumps per model metre across
          m32K = 1.0 - smoothstep(${MANE132.ruffFade[0].toFixed(3)}, ${MANE132.ruffFade[1].toFixed(3)}, m32Px * m32Cm);
          // rows along the radius (wavering round the axis, so they are not rings), each with its own number of columns
          // round the axis: a clump keeps its width at every radius and runs straight out along the radius
          float m32S = (m32Rad + (bnoise(vec2(m32Ang * 2.3 + m32Sl * 1.7, 7.7)) - 0.5) * ${MANE132.ruffWave.toFixed(3)}) * ${MANE132.ruffAlong.toFixed(2)} + bh(vec2(m32Sl, 9.1));
          float m32J = floor(m32S);
          float m32C = m32Ang * max(m32J + 0.5, 0.5) * ${(MANE132.ruffAcross / MANE132.ruffAlong).toFixed(4)} + bh(vec2(m32J, 3.3 + m32Sl)) * 7.0;
          float m32I = floor(m32C);
          vec4 m32L = vec4(fract(m32C), fract(m32S), bh(vec2(m32I, m32J * 1.31 + m32Sl + 3.1)), bh(vec2(m32I * 1.37 + m32J * 7.13, m32Sl + 5.9)));
          float m32T = m32L.y / (1.0 - 0.3 * m32L.w); // 0 root -> 1 this clump's own end
          m32Tc = min(m32T, 1.0);
          float m32X = m32L.x * 2.0 - 1.0 + (m32L.z - 0.5) * 0.8 * m32Tc;
          float m32Aa = clamp(m32Px * 1.2 * m32Cm, 0.05, 0.8);
          float m32Hw = 0.86 * (1.0 - 0.45 * m32Tc * m32Tc);
          // the frayed end: three points across the clump, the notches between them deeper toward the tip
          float m32Cb = abs(fract(m32X * 1.5 + m32L.z * 3.0) - 0.5) * 2.0;
          float m32Fy = 1.0 - uM132c.w * smoothstep(0.45, 1.0, m32Tc);
          m32In = (1.0 - smoothstep(m32Hw - m32Aa, m32Hw + m32Aa, abs(m32X))) * smoothstep(0.0, 0.08, m32T) * (1.0 - smoothstep(0.93, 1.0, m32T))
                * (1.0 - smoothstep(m32Fy - m32Aa, m32Fy + m32Aa, m32Cb));
          float m32Vl = (1.0 + (fract(m32L.w * 7.31) - 0.5) * ${(2 * MANE132.ruffTone).toFixed(3)}) * mix(uM132c.y, 1.0, smoothstep(0.0, 0.5, m32T)) * mix(1.0, uM132c.z, smoothstep(0.5, 1.0, m32T));
          diffuseColor.rgb *= mix(1.0, mix(${MANE132.ruffMean.toFixed(3)}, mix(uM132c.x, m32Vl, m32In), m32K), m32W);
          gBumpH += m32W * m32K * m32In * (0.25 + 0.75 * m32Tc) * ${(MANE132.ruffBump * BS).toFixed(5)}; // each clump rises toward its tip, over the next root
          gTip = max(gTip, m32W * m32K * m32In * smoothstep(0.7, 0.95, m32Tc) * 0.4);
          // the plate's free edge (the per-vertex crease / open edge weight): the notches and gaps between the clumps
          // are cut out there, so the shard ends in separate points instead of one straight blade edge (clump-sized
          // bites, several pixels each: no per-pixel checker)
          // (on the whole crease gradient the bites ate dark holes into the middle of every plate: the last of it only)
          // Off by default (ruffCut 0): in rain the holes showed what is behind the plate as yellow specks by the ear.
          if (m32W * m32K * smoothstep(0.6, 1.0, vSmoothE) * uM132d.z > 0.45 + 0.6 * m32In) discard;
        }
        if (uM132b.w > 0.5) diffuseColor.rgb = 0.15 * (uM132b.w > 1.5 ? vec3(m32K, m32Rad, fract(m32Ang * 1.5915)) : vec3(m32W, m32In * m32K, m32Fc)); // debug: __mane132.dbg = 1 | 2
        // v40 fetlock fringe (see HOOF): short stiff hair in tufts over the coronet, dark partings, lighter tips at
        // the ragged edge; tuft / strand noise already at its mean where it would be under ~2 px
        float hfFr = hfOn * (1.0 - hoofK) * step(0.0, hfEdge) * (1.0 - smoothstep(0.0, ${HOOF.fringeH.toFixed(3)}, hfY - hfEdge));
        diffuseColor.rgb *= 1.0 + hfFr * ((smoothstep(0.25, 0.75, hfTuft) - 0.5) * ${(2 * HOOF.tuftTone).toFixed(3)} + (hfStr - 0.5) * 0.3);
        float hfTip = hfFr * (1.0 - smoothstep(0.0, 0.018, hfY - hfEdge)) * smoothstep(0.4, 0.7, hfStr) * smoothstep(0.35, 0.7, hfTuft);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(HOOF.tipCol)} * (0.85 + 0.3 * tone), hfTip * ${HOOF.tip.toFixed(3)});
        gBumpH += hfFr * ((hfTuft - 0.5) * ${(0.004 * BS).toFixed(5)} + (hfStr - 0.5) * ${(0.0012 * BS).toFixed(5)});
        gTip = max(gTip, hfTip * 0.6);
        // v40 hoof horn (see HOOF): dark keratin, growth lines, cleft, worn rim / toe, fringe shadow
        float hfL = 0.5, hfRim = 0.0;
        float h59Cake = 0.0, h59Toe = 0.0; // big pass 59 (see FACE59.hoofCake / toeT)
        if (hoofK > 0.0) {
          vec3 hfN = normalize(vFurN);
          float hfL1K = 1.0 - smoothstep(0.3, 0.6, hpx * ${HOOF.lineFreq[0].toFixed(1)});
          float hfL2K = 1.0 - smoothstep(0.3, 0.6, hpx * ${HOOF.lineFreq[1].toFixed(1)});
          // stretched along y: lines that run down the horn, varying round it (no atan seam)
          hfL = 0.6 * mix(0.5, bnoise3(vec3(hfD.x * ${HOOF.lineFreq[0].toFixed(1)}, hfY * 5.0, hfD.y * ${HOOF.lineFreq[0].toFixed(1)}) + 457.0), hfL1K)
              + 0.4 * mix(0.5, bnoise3(vec3(hfD.x * ${HOOF.lineFreq[1].toFixed(1)}, hfY * 8.0, hfD.y * ${HOOF.lineFreq[1].toFixed(1)}) + 463.0), hfL2K);
          float hfT = clamp(hfY / ${HOOF.h.toFixed(4)}, 0.0, 1.0); // 0 sole -> 1 coronet
          // cleft between the two toes along the forward axis, opening toward the sole; widened to >= ~1 px with the
          // same mean darkening (core x width / effective width) so it never flickers
          float hfCw = ${HOOF.cleftW.toFixed(4)} * (1.0 + 0.8 * (1.0 - hfT));
          float hfCe = max(hfCw, hpx * 0.9);
          float hfCx = abs(hfD.x);
          float hfCl = (1.0 - smoothstep(0.0, hfCe, hfCx)) * (hfCw / hfCe) * (1.0 - hfDew);
          float hfAO = (1.0 - smoothstep(hfCe, hfCe * 3.5, hfCx)) * (1.0 - hfDew);
          // worn rim at the sole and the toe fronts, lighter (scuffed through the dirt), broken by the growth lines
          hfRim = (1.0 - smoothstep(${(HOOF.wearH * 0.3).toFixed(4)}, ${HOOF.wearH.toFixed(4)}, hfY + 0.006 * (hfL - 0.5)))
                + 0.6 * smoothstep(0.4, 0.9, hfN.z) * (1.0 - smoothstep(0.0, 0.35, hfT));
          hfRim = clamp(hfRim, 0.0, 1.0) * (1.0 - hfCl) * (1.0 - hfDew) * (0.6 + 0.4 * hfL);
          vec3 hfC = ${v3(HOOF.base)} * (0.9 + 0.2 * tone) * (1.0 + (hfL - 0.5) * ${(2 * HOOF.lines).toFixed(3)});
          hfC *= 1.0 - ${HOOF.topDark.toFixed(3)} * hfT;
          hfC = mix(hfC, ${v3(HOOF.wear)} * (0.85 + 0.3 * hfL), hfRim * 0.8);
          hfC *= 1.0 - ${HOOF.shadow.toFixed(3)} * (1.0 - smoothstep(0.0, 0.016, hfEdge - hfY)) * (1.0 - hfDew); // the fringe's shadow on the horn
          hfC *= (1.0 - ${HOOF.cleftDark.toFixed(3)} * hfCl) * (1.0 - ${HOOF.cleftAO.toFixed(3)} * hfAO);
          if (uFace59.x > 0.0) {
            // big pass 59 (see FACE59.hoofCake): dried mud caked round the top of the horn under the fringe (ragged,
            // wetter in the deeper lumps), a worn lighter toe tip, the clean horn darker and glossier in rain
            float h59K = 1.0 - smoothstep(0.3, 0.6, hpx * ${FACE59.cakeFreq.toFixed(1)});
            float h59N = mix(0.5, bnoise3(vFurP * ${FACE59.cakeFreq.toFixed(1)} + 977.0), h59K);
            h59Cake = smoothstep(${FACE59.hoofCake[0].toFixed(3)}, ${FACE59.hoofCake[1].toFixed(3)}, hfT + 0.35 * (h59N - 0.5) + 0.15 * (hfL - 0.5)) * (1.0 - hfDew) * ${FACE59.cakeAmt.toFixed(3)};
            vec3 h59C = mix(${v3(FACE59.cakeWet)}, ${v3(FACE59.cakeDry)}, smoothstep(0.3, 0.7, h59N)) * (0.85 + 0.3 * hfL);
            hfC = mix(hfC, h59C, h59Cake);
            h59Toe = smoothstep(0.45, 0.9, hfN.z) * (1.0 - smoothstep(0.0, ${FACE59.toeT.toFixed(3)}, hfT)) * (1.0 - hfCl) * (1.0 - hfDew) * (0.6 + 0.4 * hfL);
            hfC = mix(hfC, ${v3(FACE59.toeCol)} * (0.85 + 0.3 * hfL), h59Toe * ${FACE59.toeMix.toFixed(3)});
            hfC *= 1.0 - ${FACE59.hoofWetDark.toFixed(3)} * uBWet * (1.0 - h59Cake);
            gBumpH += hoofK * h59Cake * h59K * (h59N - 0.5) * ${(FACE59.cakeCrust * BS).toFixed(5)};
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, hfC, hoofK);
          gBumpH += hoofK * ((hfL - 0.5) * ${(0.0012 * BS).toFixed(5)} - hfCl * ${(0.004 * BS).toFixed(5)} - hfAO * ${(0.0015 * BS).toFixed(5)});
        }
        // v40 wallow mud (see MUD): lower legs (ramp on the leg's height from the sole) and belly underside; ragged
        // edge from blotch noise and streaks along the hair flow; wet and dark low, dry and pale grey-brown higher;
        // splashes on the flank and upper legs. Covers the bristle (no sheen, no tips) and partly the hooves.
        float mudLT = (vFurP.y - uHoof.z) / max(2.0 * uManeR.y, 1e-3); // 0 sole -> 1 leg top (legs with a hoof frame)
        float mudLeg = uFurLeg * uHoof.w * clamp(1.0 - mudLT / ${MUD.legTop.toFixed(3)}, 0.0, 1.0);
        float mudBel = uFurLow * smoothstep(-0.2, -0.75, hny) * smoothstep(0.75, 0.5, vFurP.y);
        float mudFK = 1.0 - smoothstep(0.3, 0.6, hpx * 23.0);
        float mudN2 = mix(0.5, bnoise3(vFurP * 23.0 + 8.4), mudFK);
        float mudBl = bnoise3(vFurP * 7.0 + 3.1);
        float msK = 1.0 - smoothstep(0.3, 0.6, hpx * ${MUD.streakAcross.toFixed(1)});
        float mudSt = mix(0.5, bnoise3(vec3(hsw * ${MUD.streakAcross.toFixed(1)}, hAl * ${MUD.streakAlong.toFixed(2)}, hDp * ${MUD.streakAcross.toFixed(1)}) + 281.0), msK);
        float mudX = max(mudLeg, mudBel * 0.85) + 0.32 * (mudBl - 0.5) + 0.28 * (mudSt - 0.5) + 0.12 * (mudN2 - 0.5);
        float mudW = fwidth(mudX) + 0.015;
        float mudC = smoothstep(${MUD.edge.toFixed(3)} - mudW, ${MUD.edge.toFixed(3)} + mudW, mudX) * step(0.001, max(mudLeg, mudBel));
        // on the horn: patches only, the worn rim scraped clean
        mudC *= mix(1.0, smoothstep(0.45, 0.65, 0.6 * mudBl + 0.4 * mudN2) * ${MUD.hoofCover.toFixed(3)} * 2.0 * (1.0 - 0.7 * hfRim), hoofK * (1.0 - hfDew));
        // splashes: sparse drops on the lower flank / haunch and the upper legs, a thin mean where they fade (range)
        float spA = uFurLow * (1.0 - smoothstep(0.2, 0.6, hny)) * smoothstep(0.85, 0.45, vFurP.y)
                  + uFurLeg * uHoof.w * smoothstep(0.15, 0.3, mudLT) * (1.0 - smoothstep(0.5, 0.7, mudLT));
        float spF = 1.0 - smoothstep(0.3, 0.6, hpx * ${MUD.splatFreq.toFixed(1)});
        float spN = bnoise3(vFurP * ${MUD.splatFreq.toFixed(1)} + 331.0);
        float spW = fwidth(spN) + 0.01;
        float spot = mix(0.04, smoothstep(0.76 - spW, 0.8 + spW, spN), spF) * smoothstep(0.45, 0.7, bnoise3(vFurP * 3.0 + 347.0));
        float gSplat = clamp(spA, 0.0, 1.0) * spot * ${MUD.splat.toFixed(3)};
        float mudFur = max(fur, hoofK);
        gMud = mudFur * uFurOn * (1.0 - vManeK) * clamp(max(mudC * ${MUD.amount.toFixed(3)}, gSplat), 0.0, 1.0);
        // wet near the hooves (ragged), damp patches on the belly, splashes half-dry
        float mudWet = uFurLeg * (1.0 - smoothstep(0.0, ${MUD.wetTop.toFixed(3)}, mudLT + 0.08 * (mudBl - 0.5) + 0.06 * (mudSt - 0.5)));
        mudWet = max(mudWet, uFurLow * mudBel * smoothstep(0.55, 0.75, mudBl) * ${MUD.bellyWet.toFixed(3)});
        mudWet = mix(mudWet, 0.35, gSplat * (1.0 - mudC));
        // big pass 29 wallow mud (see COAT_WET.mud*): after the wallow, caked on the legs, belly and lower flanks (up
        // the flank it rolled on), on the jaw; ragged by the same blotch / flow-streak noise; dark wet and glossy when
        // fresh, drying from the thin edges in to a pale crust, flaking off (line sinks, patches drop) at the end.
        // Not on the mane crest, the eyes, the nose disc or the tusks (mudFur is 0 on the ivory).
        float wlC = 0.0, wlDry = 0.0;
        if (uBMud.x > 0.0) {
          vec3 wlN = normalize(vFurN);
          float wlBh = (vFurP.y - uManeC.y) / max(uManeR.y, 1e-3); // -1 bottom .. 1 top of this part
          float wlOut = smoothstep(0.05, 0.5, sign(vFurP.x - uHeadCX + 1e-5) * wlN.x); // facing out on its own side
          float wlRoll = mix(uBMud.z, uBMud.w, step(uHeadCX, vFurP.x)) * wlOut;
          float wlXb = ${COAT_WET.mudBodyLine.toFixed(3)} + ${COAT_WET.mudDownUp.toFixed(3)} * max(-wlN.y, 0.0) + ${COAT_WET.mudRollUp.toFixed(3)} * wlRoll - wlBh;
          float wlXh = ${COAT_WET.mudHeadLine.toFixed(3)} + ${COAT_WET.mudDownUp.toFixed(3)} * max(-wlN.y, 0.0) - wlBh;
          float wlXl = uHoof.w > 0.5 ? 2.0 * (${COAT_WET.mudLegLine.toFixed(3)} - mudLT) : ${COAT_WET.mudTailLine.toFixed(3)} - wlBh;
          float wlX = uFurLeg > 0.5 ? wlXl : (uFurLow > 0.5 ? wlXb : wlXh);
          wlX += ${COAT_WET.mudRagged.toFixed(3)} * ((mudBl - 0.5) + 0.8 * (mudSt - 0.5) + 0.4 * (mudN2 - 0.5));
          wlX -= (1.0 - uBMud.x) * ${COAT_WET.mudFlakeDrop.toFixed(3)};
          float wlW = fwidth(wlX) + 0.02;
          float wlFl = 0.15 + 0.85 * bnoise3(vFurP * ${COAT_WET.mudFlakeFreq.toFixed(1)} + 91.0);
          wlC = smoothstep(-wlW, wlW, wlX) * smoothstep(1.0 - uBMud.x - 0.08, 1.0 - uBMud.x + 0.08, wlFl);
          wlC *= mix(1.0, ${COAT_WET.mudHead.toFixed(3)}, sHead) * ${COAT_WET.mudAmount.toFixed(3)};
          wlC = clamp(wlC, 0.0, 1.0) * mudFur * uFurOn * (1.0 - vManeK) * (1.0 - eyeSock) * (1.0 - eyeLid) * (1.0 - snoutK);
          // thick mud (deep inside the line) dries last, the thin edges and splashes first; rain keeps it wet
          float wlDeep = clamp(wlX * 1.2, 0.0, 1.0);
          wlDry = clamp(uBMud.y * ${COAT_WET.mudDryRate.toFixed(3)} - ${COAT_WET.mudDeepLag.toFixed(3)} * wlDeep + 0.5 * (mudBl - 0.5) + 0.2 * (mudSt - 0.5), 0.0, 1.0);
          wlDry = smoothstep(0.0, 1.0, wlDry) * (1.0 - uBWet * ${COAT_WET.mudRewet.toFixed(3)});
        }
        gMud = max(gMud, wlC);
        mudWet = mix(mudWet, 1.0 - wlDry, wlC);
        mudWet = max(mudWet, uBWet * ${COAT_WET.mudRewet.toFixed(3)}); // pass 29: rain re-wets the old dry mud too
        vec3 mudCol = mix(${v3(MUD.dryCol)}, ${v3(MUD.wetCol)}, mudWet) * (0.82 + 0.36 * mudSt) * (0.9 + 0.2 * mudN2);
        mudCol = mix(mudCol, mix(${v3(COAT_WET.mudFreshCol)}, ${v3(COAT_WET.mudCrustCol)}, wlDry) * (0.85 + 0.3 * mudSt) * (0.9 + 0.2 * mudN2), wlC);
        // v43 caked clumps (see COAT.mudAcross): the hair under the mud stuck into tapering clumps with dark gaps,
        // a lighter dry crust on their crowns; relief on the clumps (less where wet)
        float mdK = (1.0 - smoothstep(0.3, 0.6, hpx * ${COAT.mudAcross.toFixed(1)})) * (1.0 - hoofK);
        float mdKt = (1.0 - smoothstep(${COAT.tiltFade[0].toFixed(3)}, ${COAT.tiltFade[1].toFixed(3)}, hpx * ${COAT.mudAcross.toFixed(1)})) * (1.0 - hoofK);
        float mdTX = 0.0, mdTY = 0.0;
        if (gMud > 0.0) {
          vec4 mdL = coatLock(hsw, hAl, ${COAT.mudAcross.toFixed(1)}, ${COAT.mudAlong.toFixed(2)}, 853.0);
          float mdU = mdL.x * 2.0 - 1.0;
          float mdTap = 0.92 - 0.5 * mdL.y * mdL.y; // a clump narrows to its point
          float mdIn = 1.0 - smoothstep(mdTap - 0.2, mdTap, abs(mdU));
          float mdCr = 1.0 - mdU * mdU;
          mudCol *= mix(1.0, (0.8 + 0.4 * mdL.w) * (0.78 + 0.4 * mdCr) * mix(${(1 - COAT.mudGap).toFixed(3)}, 1.0, mdIn), mdK * ${COAT.mudClump.toFixed(3)});
          mudCol = mix(mudCol, ${v3(COAT.mudCrustCol)} * (0.9 + 0.2 * mdL.z), mdK * mdCr * mdIn * (1.0 - mudWet) * smoothstep(0.45, 0.85, mdL.w) * ${COAT.mudCrust.toFixed(3)} * (1.0 - 0.5 * uFurLow));
          mdTX = sin(3.1416 * mdU) * mdIn * mdKt * ${COAT.mudTilt.toFixed(3)} * (1.0 - 0.5 * mudWet);
          mdTY = sin(6.2832 * mdL.y) * mdKt * ${(COAT.mudTilt * 0.4).toFixed(3)} * (1.0 - 0.5 * mudWet);
        }
        // big pass 29 crust cracks (see COAT_WET.crackFreq): the dried wallow crust breaks into plates, dark damp mud
        // in the cracks, the plate edges curl up lighter; both scales fade by footprint to their mean
        float wlCrK = wlC * smoothstep(0.45, 0.85, wlDry) * (1.0 - hoofK);
        float wlCrH = 0.0;
        if (wlCrK > 0.0) {
          float cpx1 = hpx * ${COAT_WET.crackFreq[0].toFixed(1)}, cpx2 = hpx * ${COAT_WET.crackFreq[1].toFixed(1)};
          float cfk1 = 1.0 - smoothstep(0.25, 0.5, cpx1), cfk2 = 1.0 - smoothstep(0.25, 0.5, cpx2);
          vec3 cv1 = bVor(vFurP * ${COAT_WET.crackFreq[0].toFixed(1)} + 41.0);
          float cwE1 = max(${COAT_WET.crackW.toFixed(3)}, 0.6 * cpx1);
          float ccr1 = (1.0 - smoothstep(cwE1 - 0.5 * cpx1, cwE1 + 0.5 * cpx1, cv1.y)) * ${COAT_WET.crackW.toFixed(3)} / cwE1;
          float ccr2 = ${(COAT_WET.crackMean * 0.6).toFixed(3)};
          if (cfk2 > 0.0) {
            vec3 cv2 = bVor(vFurP * ${COAT_WET.crackFreq[1].toFixed(1)} + 67.0);
            float cwE2 = max(${(COAT_WET.crackW * 0.7).toFixed(3)}, 0.6 * cpx2);
            ccr2 = mix(ccr2, 0.6 * (1.0 - smoothstep(cwE2 - 0.5 * cpx2, cwE2 + 0.5 * cpx2, cv2.y)) * ${(COAT_WET.crackW * 0.7).toFixed(3)} / cwE2, cfk2);
          }
          float ccr = clamp(mix(${COAT_WET.crackMean.toFixed(3)}, ccr1, cfk1) + ccr2, 0.0, 1.0);
          float cplE = mix(0.5, 1.0 - smoothstep(0.0, 0.22, cv1.y), cfk1); // plate edge 1 -> centre 0
          mudCol *= 1.0 + cfk1 * ((cv1.z - 0.5) * ${(2 * COAT_WET.plateVar).toFixed(3)} + (cplE - 0.5) * ${(2 * COAT_WET.plateCurl).toFixed(3)}) * wlCrK;
          mudCol = mix(mudCol, ${v3(COAT_WET.crackCol)}, ccr * wlCrK);
          wlCrH = wlCrK * (cfk1 * (cplE - 0.5) * 0.4 - (ccr - ${COAT_WET.crackMean.toFixed(3)})) * ${(COAT_WET.crackDepth * BS).toFixed(5)};
        }
        gCtX = mix(gCtX, mdTX, gMud); gCtY = mix(gCtY, mdTY, gMud);
        gCoatTip *= 1.0 - gMud;
        diffuseColor.rgb = mix(diffuseColor.rgb, mudCol, gMud);
        // big pass 29 rain (see COAT_WET.wetDark): the soaked coat darkens (the mud darkens through mudWet instead)
        diffuseColor.rgb *= 1.0 - ${COAT_WET.wetDark.toFixed(3)} * gRainK * furO * (1.0 - gMud);
        // dry crust relief and streaks; wet mud smooth (the horn's own relief kept under thin wet mud)
        gBumpH = gBumpH * (1.0 - 0.8 * gMud * (1.0 - 0.5 * mudWet)) + gMud * (1.0 - mudWet) * (mudN2 * ${(MUD.crust * BS).toFixed(5)} + mudSt * ${(0.0015 * BS).toFixed(5)});
        gBumpH += wlCrH; // pass 29 crust plates and cracks
        gSheen *= 1.0 - gMud;
        gTip *= 1.0 - gMud;
        // sun-side tip glints (see FUR.tipGlint): on the bristle tips near, a thin even share where the tips fade (range)
        gGlint = furO * (1.0 - gMud) * (1.0 - 0.6 * uFurLeg) * mix(0.35, clamp(gTip * 2.5, 0.0, 1.0), tfK) * ${FUR.tipGlint.toFixed(3)};
        // toothed: the light catches the light (tip) coat bands, not the dark root bands (see FUR.bandGlint)
        gGlint *= mix(1.0, 0.4 + 1.5 * smoothstep(0.0, 0.3, bdS), bdK * ${FUR.bandGlint.toFixed(3)});
        gGlint *= mix(1.0, 0.3 + 1.4 * csTip * smoothstep(0.35, 0.7, csN), cK * csK); // (fur pass, 11:40) on the strand tips
        gGlint *= mix(1.0, ${FUR.cbGlintFloor.toFixed(3)} + 2.4 * cbGz, cbW * cbK2 * ${FUR.cbGlint.toFixed(3)}); // v35: on the grizzled tips (v36: 0.35 + 2.0 -> floor + 2.4)
        gSheen += (1.0 - gMud) * cbW * cbGd * ${FUR.cbSheen.toFixed(3)}; // v35: streaky sheen on the guard hair, moves with the light
        gGlint *= 1.0 - ${COAT_WET.wetFuzz.toFixed(3)} * gRainK; // pass 29: wet hair lies flat (no dry tip glints)
        gFuzz *= 1.0 - ${COAT_WET.wetFuzz.toFixed(3)} * gRainK;
        // underside / chest / throat (see FUR_UNDER): mask on the smooth model normal
        float uDown = smoothstep(${FUR_UNDER.downY[0].toFixed(3)}, ${FUR_UNDER.downY[1].toFixed(3)}, -hny);
        float uFwd = (1.0 - uFurLeg) * smoothstep(${FUR_UNDER.fwdZ[0].toFixed(3)}, ${FUR_UNDER.fwdZ[1].toFixed(3)}, normalize(vFurN).z) * (1.0 - smoothstep(0.3, 0.8, hny));
        float uK = furO * (1.0 - vManeK) * (1.0 - snoutK) * (1.0 - hFace) * (1.0 - 0.5 * gMud) * max(uDown, uFwd);
        diffuseColor.rgb *= 1.0 + uK * ${FUR_UNDER.albedoLift.toFixed(3)};
        gTerm = max(gTerm, uK * ${FUR_UNDER.wrap.toFixed(3)});
        // what the shadow-side fill lights: near-black fur lifted to a dark-brown floor, keeping the lock pattern
        float flum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        vec3 furFill = diffuseColor.rgb + vec3(1.0, 0.8, 0.62) * 1.28 * max(0.0, ${FUR.fillFloor.toFixed(3)} - flum) * (1.0 + lockK * (blk - 0.55) * 0.9 - furO * hair * 0.9); // the lift would fill the dark guard strands back in (floor 0.07 -> 0.05 with the darker grade)
        float grain = bnoise(vec2(bt.x / 2.0, bt.y / 26.0) + 5.0);
        diffuseColor.rgb *= 1.0 + ivory * (grain - 0.5) * 0.22;
        // tusks: ivory with a hard gloss, dirtied toward the root where the paint darkens into the gum (not the hooves)
        float tuskK = ivory * smoothstep(0.18, 0.3, vFurP.y);
        // at range (see FUR.tuskFar) the dirty root shrinks and the ivory goes paler, so each tusk stays a point
        float tFar = smoothstep(0.008, 0.02, hpx) * ${FUR.tuskFar.toFixed(3)};
        // root -> tip (see tuskFrame): model height within this tusk's range; without a frame, the painted value
        float tPaint = 1.0 - smoothstep(0.32, 0.48, blum);
        vec2 tYR = mix(uTusk.xy, uTusk.zw, step(uHeadCX, vFurP.x));
        float tAlong = mix(1.0 - tPaint, clamp((vFurP.y - tYR.x) / max(tYR.y - tYR.x, 1e-3), 0.0, 1.0), uTuskOn);
        tAlong = mix(tAlong, clamp(vTusk.x / max(vTusk.y, 1e-3), 0.0, 1.0), tM); // the tusk's own curve where it was found
        ${MAT221.on && TUSK223.on ? `// TUSK223 (see tk223At): along / round the tusk per pixel on the tusk's own centre line (the per-vertex
        // measure bent the rings at every edge of the low-poly tusk); uniform branch (the head material)
        vec4 tk223 = vec4(0.0, 1.0, 0.0, 1e4);
        if (uTk223.x > 0.5) tk223 = tk223At(vFurP);
        gTk223 = uTk223.x * tM * step(tk223.w, 1e3);
        gTk223Q = tk223.w;
        // the flaps the ivory search took with the tusk (TUSK223.flap): in front of the root plane or well off the tube
        // near the root - drawn as the matte stained root, not glossy gum
        gTk223L = gTk223 * max(smoothstep(${TUSK223.flap.behind[0].toFixed(4)}, ${TUSK223.flap.behind[1].toFixed(4)}, gTk223B),
                               smoothstep(${TUSK223.flap.off[0].toFixed(3)}, ${TUSK223.flap.off[1].toFixed(3)}, tk223.w) * (1.0 - smoothstep(${TUSK223.flap.t[0].toFixed(3)}, ${TUSK223.flap.t[1].toFixed(3)}, tk223.x)));
        tAlong = mix(tAlong, tk223.x, gTk223);` : ''}
        float tFrameOn = max(uTuskOn, tM);
        float tRoot = max(1.0 - smoothstep(${FUR.tuskRootT[0].toFixed(3)}, ${FUR.tuskRootT[1].toFixed(3)}, tAlong), tPaint * 0.6) * (1.0 - 0.6 * tFar); // stained root sunk in the gum
        float tGum = (1.0 - smoothstep(0.0, ${FUR.tuskGumT.toFixed(3)}, tAlong)) * tFrameOn; // wet band at the gum line
        float tTip = smoothstep(0.65, 1.0, tAlong) * (1.0 - tRoot);
        // wear bevel: a sharp-edged flat facet on the back / inner / upper side of the tip half, brighter and glossy
        float tBev = smoothstep(${FUR.tuskBevelT.toFixed(3)}, ${(FUR.tuskBevelT + 0.08).toFixed(3)}, tAlong)
                   * smoothstep(${FUR.tuskBevel[0].toFixed(3)}, ${FUR.tuskBevel[1].toFixed(3)}, dot(normalize(vFurN), vTuskBevM)) * (1.0 - tFar) * tFrameOn;
        // growth lines (UV grain sharpened into lines) and a few thin dark cracks along them; dirt in the lower third
        float tLine = mix(0.5, smoothstep(0.35, 0.65, bnoise(vec2(bt.x / 1.2, bt.y / 40.0) + 13.0)), fineK);
        float tCrN = bnoise(vec2(bt.x / 5.0, bt.y / 55.0) + 31.0);
        float tCr = (1.0 - smoothstep(0.0, 0.025 + fwidth(tCrN), abs(tCrN - 0.5))) * smoothstep(0.55, 0.7, bnoise(bt / 90.0 + 7.0)) * (1.0 - smoothstep(2.0, 5.0, bfw)) * (1.0 - tBev);
        float tDirt = (1.0 - smoothstep(${FUR.tuskDirtT[0].toFixed(3)}, ${FUR.tuskDirtT[1].toFixed(3)}, tAlong)) * smoothstep(0.4, 0.62, bnoise(bt / 14.0 + 19.0)) * tFrameOn * (1.0 - 0.7 * tGum);
        vec3 tIvory = ${v3(FUR.tuskBase)} * (0.92 + 0.16 * grain); // warm dirty ivory (mid)
        tIvory = mix(tIvory, ${v3(FUR.tuskStain)}, tRoot);
        tIvory = mix(tIvory, ${v3(FUR.tuskRoot)}, tGum * 0.7);
        tIvory = mix(tIvory, ${v3(FUR.tuskTip)}, tTip);
        tIvory *= 1.0 + (tLine - 0.5) * ${(2 * FUR.tuskLines).toFixed(3)} * (1.0 - tBev);
        tIvory = mix(tIvory, ${v3(FUR.tuskBevelCol)}, tBev);
        tIvory = mix(tIvory, ${v3(FUR.tuskDirtCol)} * (0.85 + 0.3 * grain), tDirt * ${FUR.tuskDirt.toFixed(3)});
        tIvory *= 1.0 - tCr * ${FUR.tuskCrack.toFixed(3)};
        // v35 (see FUR.tuskRamp): value ramp root -> tip, shaded underside, longitudinal grain on the model normal
        // (constant along a tusk, varying round it; fades by footprint so it never shimmers)
        vec3 tNm = normalize(vFurN);
        float tgK = (1.0 - smoothstep(0.3, 0.6, length(fwidth(tNm)) * ${FUR.tuskGrainFreq.toFixed(2)})) * tFrameOn;
        float tgN = mix(0.5, bnoise3(tNm * ${FUR.tuskGrainFreq.toFixed(2)} + vec3(0.0, tAlong * 2.0, 0.0) + 307.0), tgK);
        tIvory *= mix(${FUR.tuskRamp[0].toFixed(3)}, ${FUR.tuskRamp[1].toFixed(3)}, mix(0.7, smoothstep(0.1, 0.95, tAlong), tFrameOn));
        tIvory *= 1.0 + (tgN - 0.5) * ${(2 * FUR.tuskGrain).toFixed(3)} * (1.0 - tBev);
        tIvory *= 1.0 - ${FUR.tuskUnder.toFixed(3)} * (1.0 - smoothstep(-0.7, 0.1, tNm.y)) * (1.0 - tFar);
        tIvory = mix(tIvory, ${v3(FUR.tuskFarCol)}, tFar * 0.7); // at range: one paler point (see FUR.tuskFar)
        // v43 tusk (see TUSK): on the geometric tusks with an around-angle; derivatives taken outside the branch
        float tkA = length(vTuskA);
        vec2 tkCS = vTuskA / max(tkA, 1e-3);
        ${MAT221.on && TUSK223.on ? `vec2 tk223CS = mix(tkCS, tk223.yz, gTk223); // TUSK223: round the tusk per pixel too
        tkCS = tk223CS / max(length(tk223CS), 1e-3);
        tkA = max(tkA, gTk223);` : ''}
        float tkOn = tM * smoothstep(0.3, 0.6, tkA) * (1.0 - tFar) * ${TUSK.mix.toFixed(3)};
        vec3 tkQ1 = vec3(tkCS * ${TUSK.streakR[0].toFixed(2)}, tAlong * ${TUSK.streakAlong[0].toFixed(2)});
        vec3 tkQ2 = vec3(tkCS * ${TUSK.streakR[1].toFixed(2)}, tAlong * ${TUSK.streakAlong[1].toFixed(2)});
        float tkSK1 = 1.0 - smoothstep(0.3, 0.6, length(fwidth(tkQ1)));
        float tkSK2 = 1.0 - smoothstep(0.3, 0.6, length(fwidth(tkQ2)));
        float tkSide = step(uHeadCX, vFurP.x);
        vec2 tkCD = normalize(mix(vec2(${TUSK.chipDirL[0].toFixed(3)}, ${TUSK.chipDirL[1].toFixed(3)}), vec2(${TUSK.chipDirR[0].toFixed(3)}, ${TUSK.chipDirR[1].toFixed(3)}), tkSide));
        float tkCT = mix(${TUSK.chipT[0].toFixed(3)}, ${TUSK.chipT[1].toFixed(3)}, tkSide);
        float tkCd = length(vec2((tAlong - tkCT) / ${TUSK.chipLen.toFixed(3)}, (1.0 - dot(tkCS, tkCD)) / ${TUSK.chipWid.toFixed(3)}));
        float tkRgh = ${TUSK.rough.toFixed(3)}, tkWet = 0.0;
        if (tuskK > 0.0 && tkOn > 0.0) {
          float tkN1 = mix(0.5, bnoise3(tkQ1 + 907.0), tkSK1);
          float tkN2 = mix(0.5, bnoise3(tkQ2 + 919.0), tkSK2);
          float tkLine = (1.0 - smoothstep(0.0, 0.08, abs(tkN2 - 0.5))) * tkSK2; // thin dark lines along the tusk
          float tkSt = 1.0 - smoothstep(${TUSK.stainT[0].toFixed(3)}, ${TUSK.stainT[1].toFixed(3)}, tAlong + (tkN1 - 0.5) * 0.18); // ragged stain edge
          float tkTp = smoothstep(${TUSK.tipT.toFixed(3)}, 1.0, tAlong);
          float tkWr = smoothstep(${TUSK.wearT.toFixed(3)}, 0.98, tAlong);
          float tkFilm = 1.0 - smoothstep(${TUSK.filmT[0].toFixed(3)}, ${TUSK.filmT[1].toFixed(3)}, tAlong + (tkN1 - 0.5) * 0.05);
          float tkGum = 1.0 - smoothstep(0.0, ${TUSK.gumT.toFixed(3)}, tAlong);
          float tkChip = 1.0 - smoothstep(0.75, 1.0, tkCd);
          float tkChipE = smoothstep(0.6, 0.95, tkCd) * (1.0 - smoothstep(0.95, 1.15, tkCd));
          vec3 tkC = mix(${v3(TUSK.midCol)}, ${v3(TUSK.tipCol)}, tkTp);
          tkC = mix(tkC, ${v3(TUSK.stainCol)} * (0.85 + 0.3 * tkN1), tkSt);
          tkC *= 1.0 + (tkN1 - 0.5) * ${(2 * TUSK.streak).toFixed(3)} * (1.0 - 0.6 * tkWr);
          tkC *= 1.0 - tkLine * ${TUSK.line.toFixed(3)} * (1.0 + tkSt) * (1.0 - 0.7 * tkWr);
          tkC = mix(tkC, ${v3(TUSK.wearCol)}, tkWr * ${TUSK.wear.toFixed(3)} * (0.6 + 0.4 * tkN2)); // polished worn tip
          tkC *= 1.0 - tkFilm * ${TUSK.filmDark.toFixed(3)};
          tkC = mix(tkC, ${v3(TUSK.gumCol)}, tkGum * ${TUSK.gumMix.toFixed(3)});
          // chip: a fresh lighter break, its lower lip in shadow, the upper lip catching the light
          tkC = mix(tkC, ${v3(TUSK.chipCol)}, tkChip);
          tkC *= 1.0 - tkChipE * ${TUSK.chipEdge.toFixed(3)} * (tAlong < tkCT ? 1.0 : -0.4);
          tkC *= 1.0 - ${FUR.tuskUnder.toFixed(3)} * (1.0 - smoothstep(-0.7, 0.1, tNm.y));
          tIvory = mix(tIvory, tkC, tkOn);
          tkRgh = mix(${TUSK.rough.toFixed(3)}, ${TUSK.roughStain.toFixed(3)}, tkSt) + (0.5 - tkN2) * ${(2 * TUSK.roughVar).toFixed(3)};
          tkRgh = mix(tkRgh, ${TUSK.wearRough.toFixed(3)}, tkWr);
          tkRgh = mix(tkRgh, ${TUSK.filmRough.toFixed(3)}, tkFilm);
          tkRgh = mix(tkRgh, ${TUSK.gumRough.toFixed(3)}, tkGum);
          tkRgh = clamp(mix(tkRgh, ${TUSK.chipRough.toFixed(3)}, tkChip), 0.12, 1.0);
          tkWet = tkFilm * ${TUSK.filmWet.toFixed(3)} + tkWr * ${TUSK.tipWet.toFixed(3)} + tkGum * ${TUSK.gumWet.toFixed(3)};
        }
        // big pass 29 growth rings (see TUSK.ringsCoarse): transverse rings along the tusk, irregular spacing, a slight
        // tilt round it; strongest on the stained base, polished away on the worn tip; each set fades by its footprint
        float trWarp = (bnoise(vec2(tAlong * 6.0, 3.7)) - 0.5) * ${(2 * TUSK.ringWarp).toFixed(3)} + 0.12 * tkCS.x;
        float trC = tAlong * ${TUSK.ringsCoarse.toFixed(1)} + trWarp;
        float trF = tAlong * ${TUSK.ringsFine.toFixed(1)} + trWarp * 1.7 + 0.31;
        float trPC = fwidth(trC) + 1e-4, trPF = fwidth(trF) + 1e-4;
        float trDC = min(fract(trC), 1.0 - fract(trC)), trDF = min(fract(trF), 1.0 - fract(trF));
        float trWC = max(0.1, 0.7 * trPC), trWF = max(0.08, 0.7 * trPF);
        float trKC = 1.0 - smoothstep(0.25, 0.5, trPC), trKF = 1.0 - smoothstep(0.25, 0.5, trPF);
        float trLC = mix(0.2, (1.0 - smoothstep(trWC - 0.5 * trPC, trWC + 0.5 * trPC, trDC)) * 0.1 / trWC, trKC);
        float trLF = mix(0.16, (1.0 - smoothstep(trWF - 0.5 * trPF, trWF + 0.5 * trPF, trDF)) * 0.08 / trWF, trKF);
        float trStr = tFrameOn * (1.0 - tFar) * (1.0 + 0.4 * (1.0 - smoothstep(${TUSK.stainT[0].toFixed(3)}, ${TUSK.stainT[1].toFixed(3)}, tAlong)))
                    * (1.0 - 0.85 * smoothstep(${TUSK.wearT.toFixed(3)}, 0.98, tAlong)) * (1.0 - tBev);
        float trLine = trStr * (trLC * ${TUSK.ringDark.toFixed(3)} + trLF * ${TUSK.ringFine.toFixed(3)});
        tIvory *= 1.0 - trLine;
        gBumpH += tuskK * trStr * (cos(6.2832 * trC) * trKC + 0.5 * cos(6.2832 * trF) * trKF) * ${(TUSK.ringBump * BS).toFixed(5)}${MAT221.on && TUSK223.on ? ' * (1.0 - 0.8 * gTk223) /* TUSK223: faint on the measured tusks */' : ''};
        tIvory *= 1.0 - ${TUSK.wetDark.toFixed(3)} * uBWet; // pass 29 rain: wet ivory a touch darker
        // big pass 84 (see TUSK84): the Meshy paint's value swings kept, amber stain at the lip -> yellowed mid ->
        // off-white worn tip on a wider ramp, lengthwise growth lines round the tusk; derivatives outside the branch
        float tk84G = smoothstep(0.3, 0.6, tkA) * tM; // the around-angle is valid (geometric tusks)
        vec3 tk84Q1 = vec3(tkCS * ${TUSK84.lineR[0].toFixed(2)}, tAlong * ${TUSK84.lineAlong[0].toFixed(2)});
        vec3 tk84Q2 = vec3(tkCS * ${TUSK84.lineR[1].toFixed(2)}, tAlong * ${TUSK84.lineAlong[1].toFixed(2)});
        float tk84F1 = length(fwidth(tk84Q1)), tk84F2 = length(fwidth(tk84Q2));
        float tk84Ln = 0.2; // growth-line value (0.2: its mean; read by the roughness)
        float tk84St = 1.0 - smoothstep(${TUSK84.stainT[0].toFixed(3)}, ${TUSK84.stainT[1].toFixed(3)}, tAlong);
        if (uTk84.x > 0.5 && tuskK > 0.0 && tFrameOn > 0.0) {
          float n84 = bnoise3(vec3(tkCS * 1.3, tAlong * 3.0) + 1201.0);
          vec3 c84 = tIvory * mix(1.0, clamp(blum / ${TUSK84.mapMean.toFixed(3)}, 0.6, 1.45), ${TUSK84.mapKeep.toFixed(3)});
          tk84St = 1.0 - smoothstep(${TUSK84.stainT[0].toFixed(3)}, ${TUSK84.stainT[1].toFixed(3)}, tAlong + (n84 - 0.5) * ${TUSK84.stainRag.toFixed(3)});
          c84 = mix(c84, ${v3(TUSK84.stainCol)} * (0.75 + 0.5 * n84), tk84St * ${TUSK84.stain.toFixed(3)});
          c84 = mix(c84, ${v3(TUSK84.gumCol)}, (1.0 - smoothstep(0.0, ${TUSK84.gumT.toFixed(3)}, tAlong)) * ${TUSK84.gum.toFixed(3)});
          float tp84 = smoothstep(${TUSK84.tipT.toFixed(3)}, 1.0, tAlong);
          c84 = mix(c84, ${v3(TUSK84.tipCol)} * (0.92 + 0.16 * n84), tp84 * ${TUSK84.tip.toFixed(3)});
          c84 *= mix(${TUSK84.ramp[0].toFixed(3)}, ${TUSK84.ramp[1].toFixed(3)}, smoothstep(0.05, 0.9, tAlong));
          // growth lines: thin contours of a noise stretched along the tusk, two scales, each faded by its footprint
          float k84a = (1.0 - smoothstep(0.35, 0.7, tk84F1)) * tk84G, k84b = (1.0 - smoothstep(0.35, 0.7, tk84F2)) * tk84G;
          float m84a = bnoise3(tk84Q1 + 1307.0), m84b = bnoise3(tk84Q2 + 1409.0);
          float l84a = 1.0 - smoothstep(0.0, 0.05 + 0.5 * tk84F1, abs(m84a - 0.5));
          float l84b = 1.0 - smoothstep(0.0, 0.05 + 0.5 * tk84F2, abs(m84b - 0.5));
          tk84Ln = 0.6 * mix(0.2, l84a, k84a) + 0.4 * mix(0.2, l84b, k84b);
          c84 *= 1.0 - (tk84Ln - 0.2) * ${TUSK84.lineDark.toFixed(3)} * uTk84.z * (1.0 - 0.75 * tp84) * (1.0 + 0.6 * tk84St);
          c84 *= 1.0 + (mix(0.5, m84a, k84a) - 0.5) * ${(2 * TUSK84.band).toFixed(3)} * uTk84.z;
          tIvory = mix(tIvory, max(c84, 0.0), 1.0 - 0.7 * tFar);
          gBumpH -= tuskK * (tk84Ln - 0.2) * uTk84.z * ${(TUSK84.lineBump * BS).toFixed(5)}${MAT221.on && TUSK223.on ? ' * (1.0 - gTk223) /* TUSK223: the noise-contour lines drew agate bands */' : ''};
        }
        // big pass 122 (see BRISTLE122.tusk): the dark blocks at 5-8 m were the pass-84 band noise (cells a third of the
        // way round a tusk), the kept Meshy paint swings and the coarse lengthwise line set. The colour is rebuilt on
        // the tusk's own frame: yellowed ivory on a root -> tip ramp, a worn paler tip, a ragged amber stain and packed
        // earth toward the gum, a wet dark gum line, fine transverse growth rings (anti-aliased by their own
        // footprint, darker where dirt sits in them near the root, polished away on the tip), a faint share of the
        // fine lengthwise lines; the wear bevel, the chip, the underside shade and the range colour as before
        float b22TkK = (1.0 - smoothstep(0.35, 0.7, tk84F2)) * tk84G; // (derivative taken above, outside the branches)
        if (uB122.x > 0.5 && tuskK > 0.0 && tFrameOn > 0.0) {
          float n22 = mix(0.5, bnoise3(vec3(tkCS * 2.6, tAlong * 7.0) + 1511.0), b22TkK);
          float tp22 = smoothstep(${BRISTLE122.tusk.tipT[0].toFixed(3)}, ${BRISTLE122.tusk.tipT[1].toFixed(3)}, tAlong);
          vec3 c22 = mix(${v3(BRISTLE122.tusk.mid)}, ${v3(BRISTLE122.tusk.tip)}, tp22);
          c22 *= mix(${BRISTLE122.tusk.ramp[0].toFixed(3)}, ${BRISTLE122.tusk.ramp[1].toFixed(3)}, smoothstep(0.05, 0.9, tAlong));
          float st22 = 1.0 - smoothstep(${BRISTLE122.tusk.stainT[0].toFixed(3)}, ${BRISTLE122.tusk.stainT[1].toFixed(3)}, tAlong + (n22 - 0.5) * ${(2 * BRISTLE122.tusk.stainRag).toFixed(3)});
          c22 = mix(c22, ${v3(BRISTLE122.tusk.stain)}, st22 * ${BRISTLE122.tusk.stainAmt.toFixed(3)});
          float dt22 = 1.0 - smoothstep(${BRISTLE122.tusk.dirtT[0].toFixed(3)}, ${BRISTLE122.tusk.dirtT[1].toFixed(3)}, tAlong + (n22 - 0.5) * 0.06);
          c22 = mix(c22, ${v3(BRISTLE122.tusk.dirt)}, dt22 * ${BRISTLE122.tusk.dirtAmt.toFixed(3)});
          c22 = mix(c22, ${v3(BRISTLE122.tusk.gum)}, (1.0 - smoothstep(0.0, ${BRISTLE122.tusk.gumT.toFixed(3)}, tAlong)) * ${BRISTLE122.tusk.gumAmt.toFixed(3)});
          c22 *= 1.0 - clamp(trLine * ${BRISTLE122.tusk.ring.toFixed(3)} * (1.0 + ${BRISTLE122.tusk.ringDirt.toFixed(3)} * st22), 0.0, 0.6);
          float l22 = (1.0 - smoothstep(0.0, 0.05 + 0.5 * tk84F2, abs(bnoise3(tk84Q2 + 1409.0) - 0.5))) * b22TkK;
          c22 *= 1.0 - (l22 - 0.2 * b22TkK) * ${(TUSK84.lineDark * BRISTLE122.tusk.line).toFixed(3)} * (1.0 - 0.75 * tp22);
          c22 = mix(c22, ${v3(FUR.tuskBevelCol)}, tBev);
          c22 = mix(c22, ${v3(TUSK.chipCol)}, (1.0 - smoothstep(0.75, 1.0, tkCd)) * tkOn);
          c22 *= 1.0 - ${BRISTLE122.tusk.under.toFixed(3)} * (1.0 - smoothstep(-0.7, 0.1, tNm.y)) * (1.0 - tFar);
          c22 = mix(c22, ${v3(FUR.tuskFarCol)}, tFar * 0.7);
          c22 *= 1.0 - ${TUSK.wetDark.toFixed(3)} * uBWet;
          // the pass-84 line relief goes with its lines (its share kept); the roughness reads the new stain / lines
          if (uTk84.x > 0.5) gBumpH += tuskK * (tk84Ln - 0.2) * uTk84.z * ${(TUSK84.lineBump * BS * (1 - BRISTLE122.tusk.line)).toFixed(6)}${MAT221.on && TUSK223.on ? ' * (1.0 - gTk223)' : ''};
          tk84Ln = 0.2 + (l22 - 0.2 * b22TkK) * ${BRISTLE122.tusk.line.toFixed(3)};
          tk84St = st22;
          tIvory = max(c22, 0.0);
        }
        ${MAT221.on && TUSK223.on ? `// TUSK223 (see boar221.js TUSK223): the ivory rebuilt on the per-pixel measure - warm stained base, creamy
        // middle, pale worn tip, faint fine rings (a soft cosine, faded to its mean by its own footprint) and faint
        // lengthwise grain; the wear bevel, the underside shade, the range colour and the rain as before. Derivatives
        // outside the branch
        float t3Rq = tAlong * ${TUSK223.ringF.toFixed(1)} + 0.6 * (bnoise(vec2(tAlong * 4.0, 7.3)) - 0.5);
        float t3RK = 1.0 - smoothstep(0.2, 0.45, fwidth(t3Rq));
        vec3 t3Gq = vec3(tkCS * 2.2, tAlong * 0.9);
        float t3GK = 1.0 - smoothstep(0.25, 0.5, length(fwidth(t3Gq)));
        if (gTk223 > 0.0 && tuskK > 0.0) {
          float t3N = bnoise3(vec3(tkCS * 1.3, tAlong * 2.2) + 1601.0);
          float t3St = 1.0 - smoothstep(${TUSK223.baseT[0].toFixed(3)}, ${TUSK223.baseT[1].toFixed(3)}, tAlong + (t3N - 0.5) * ${(2 * TUSK223.rag).toFixed(3)});
          float t3Tp = smoothstep(${TUSK223.tipT[0].toFixed(3)}, ${TUSK223.tipT[1].toFixed(3)}, tAlong);
          vec3 t3C = mix(${v3(TUSK223.mid)}, ${v3(TUSK223.tip)}, t3Tp);
          t3C = mix(t3C, ${v3(TUSK223.base)}, t3St);
          t3C *= 0.95 + 0.1 * t3N;
          float t3R = mix(0.5, 0.5 - 0.5 * cos(6.2832 * t3Rq), t3RK);
          t3C *= 1.0 - uTk223b.x * (t3R - 0.5) * 2.0 * (1.0 - 0.7 * t3Tp);
          t3C *= 1.0 + uTk223b.y * (mix(0.5, bnoise3(t3Gq + 1613.0), t3GK) - 0.5) * 2.0;
          t3C = mix(t3C, ${v3(TUSK223.tip)} * 1.05, tBev * 0.6);
          t3C *= 1.0 - ${TUSK223.under.toFixed(3)} * (1.0 - smoothstep(-0.7, 0.1, normalize(mix(tNm, gTk223D, 0.7)).y)) * (1.0 - tFar);
          t3C = mix(t3C, ${v3(FUR.tuskFarCol)}, tFar * 0.7);
          t3C *= 1.0 - ${TUSK.wetDark.toFixed(3)} * uBWet;
          t3C = mix(t3C, ${v3(TUSK223.flap.col)} * (0.9 + 0.2 * t3N), gTk223L); // the flaps (see TUSK223.flap)
          tIvory = mix(tIvory, max(t3C, 0.0), gTk223);
        }` : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, tIvory, tuskK * mix(0.9, 1.0, uB122.x));
        gTrans = tuskK * (1.0 - tRoot) * (1.0 - tDirt) * (1.0 - 0.5 * tFar) * ${FUR.tuskTrans.toFixed(3)};
        // v37 face short hair (see FUR.faceAcross): the v36 strand method at face scale, one noise, fades by footprint
        float fcK = furO * sHead * hFace * (1.0 - snoutK) * (1.0 - eyeSock) * (1.0 - tuskK) * (1.0 - gMud);
        float fcS = 1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.faceAcross.toFixed(1)});
        float fcN = 0.5;
        if (fcK * fcS > 0.0) fcN = mix(0.5, bnoise3(vec3(hsw * ${FUR.faceAcross.toFixed(1)}, hAl * ${FUR.faceAlong.toFixed(2)}, hDp * ${FUR.faceAcross.toFixed(1)}) + 271.0), fcS);
        diffuseColor.rgb *= 1.0 + fcK * fcS * (smoothstep(0.25, 0.75, fcN) - 0.5) * ${(2 * FUR.faceTone).toFixed(3)};
        gBumpH += fcK * fcS * (fcN - 0.5) * ${(FUR.faceBump * BS).toFixed(5)};
        gShift = mix(gShift, (fcN - 0.5) * ${FUR.sheenShift.toFixed(3)}, fcK);
        gStrand = mix(gStrand, mix(${FUR.sheenFar.toFixed(3)}, 0.1 + 1.9 * smoothstep(${FUR.sheenStrand[0].toFixed(3)}, ${FUR.sheenStrand[1].toFixed(3)}, fcN), fcS), fcK);
        gSheen += fcK * ${FUR.faceSheen.toFixed(3)};
        // big pass 86 (see SNOUT86.brAcross): coarse bristles on the snout skin off the disc, dark roots and grizzled
        // tips lying back along the flow into the mane; at their mean (a slight darkening) once under ~2 px
        float sb86K = sn86 * sSkin * (1.0 - snoutK) * (1.0 - tuskK) * (1.0 - sn86Wall) * furO;
        if (sb86K > 0.0) {
          float sb86S = 1.0 - smoothstep(0.3, 0.6, hpx * ${SNOUT86.brAcross.toFixed(1)});
          float sb86N = 0.5, sb86T = 0.5;
          if (sb86S > 0.0) {
            sb86N = mix(0.5, bnoise3(vec3(hsw * ${SNOUT86.brAcross.toFixed(1)}, hAl * ${SNOUT86.brAlong.toFixed(2)}, hDp * ${SNOUT86.brAcross.toFixed(1)}) + 953.0), sb86S);
            sb86T = mix(0.5, fract(hAl * ${SNOUT86.brAlong.toFixed(2)} + bnoise3(vec3(hsw * ${(SNOUT86.brAcross * 0.5).toFixed(1)}, 9.3, hDp * ${(SNOUT86.brAcross * 0.5).toFixed(1)})) * 3.0), sb86S);
          }
          float sb86On = mix(0.4, smoothstep(0.5, 0.72, sb86N), sb86S);  // a bristle here (mean 0.4)
          float sb86Tip = smoothstep(0.55, 0.95, sb86T) * sb86On;
          diffuseColor.rgb *= 1.0 - sb86K * sb86On * (1.0 - sb86Tip) * ${SNOUT86.brDark.toFixed(3)};
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SNOUT86.brTipCol)} * (0.85 + 0.3 * tone), sb86K * sb86Tip * ${SNOUT86.brTip.toFixed(3)});
          gBumpH += sb86K * sb86S * (sb86On - 0.4) * ${(SNOUT86.brBump * BS).toFixed(5)};
          gShift = mix(gShift, (sb86N - 0.5) * ${FUR.sheenShift.toFixed(3)}, sb86K * sb86S);
          gStrand = mix(gStrand, mix(${FUR.sheenFar.toFixed(3)}, 0.1 + 2.0 * sb86Tip, sb86S), sb86K);
        }
        // v37 nose pores: a fine relief and a broken moist sparkle on the disc (fades by footprint)
        float npK = 1.0 - smoothstep(0.3, 0.6, hpx * ${FUR.nosePore.toFixed(1)});
        float npS = 0.5;
        if (snoutK * npK > 0.0) {
          float npN = bnoise3(vFurP * ${FUR.nosePore.toFixed(1)} + 401.0);
          gBumpH -= snoutK * npK * (npN - 0.5) * ${(0.0006 * BS).toFixed(5)} * (1.0 - 0.6 * sn86); // (86: shallower, no sparkle)
          npS = mix(0.5, smoothstep(0.45, 0.8, npN), npK);
        }
        // v39 painted quills (see PAINTED_QUILL): the vivid orange spine / tail-tuft paint, by colour AND place,
        // to dark keratin at the root -> dusty bone / grey-brown toward the tip, chroma capped
        float pqY = (vFurP.y - uManeC.y) / max(uManeR.y, 1e-3);
        float pqCol = smoothstep(${PAINTED_QUILL.rg[0].toFixed(3)}, ${PAINTED_QUILL.rg[1].toFixed(3)}, bc.r / max(bc.g, 1e-3))
                    * smoothstep(${PAINTED_QUILL.sat[0].toFixed(3)}, ${PAINTED_QUILL.sat[1].toFixed(3)}, bsat)
                    * smoothstep(${PAINTED_QUILL.lum[0].toFixed(3)}, ${PAINTED_QUILL.lum[1].toFixed(3)}, blum);
        float pqBack = uBackOn * smoothstep(${PAINTED_QUILL.backY[0].toFixed(3)}, ${PAINTED_QUILL.backY[1].toFixed(3)}, pqY)
                     * (1.0 - smoothstep(${(FUR.faceZ[0] - PAINTED_QUILL.faceZ).toFixed(3)}, ${FUR.faceZ[0].toFixed(3)}, vFurP.z));
        float pqK = pqCol * max(pqBack, uTailK) * uFurOn * (1.0 - tuskK) * (1.0 - tM) * (1.0 - eyeSock) * (1.0 - max(snoutK, sSkin));
        float pqT = 0.0; // root 0 -> tip 1 (v41: also read by the charge ember below the lights)
        if (pqK > 0.0) {
          // root -> tip: half the height (Body / Head: up the box; Tail: down to the hanging tip), half the painted value
          float pqH = mix(smoothstep(${PAINTED_QUILL.tipY[0].toFixed(3)}, ${PAINTED_QUILL.tipY[1].toFixed(3)}, pqY), 1.0 - smoothstep(-0.9, 0.3, pqY), uTailK);
          pqT = clamp(0.5 * pqH + 0.5 * smoothstep(0.08, 0.3, blum), 0.0, 1.0);
          vec3 pqC = mix(mix(${v3(PAINTED_QUILL.rootCol)}, ${v3(PAINTED_QUILL.midCol)}, smoothstep(0.0, 0.45, pqT)), ${v3(PAINTED_QUILL.tipCol)}, smoothstep(0.35, 1.0, pqT));
          float pqRust = smoothstep(0.62, 0.85, bnoise3(vFurP * 9.0 + 517.0)) * smoothstep(0.4, 1.0, pqT) * ${PAINTED_QUILL.rust.toFixed(3)};
          pqC = mix(pqC, ${v3(PAINTED_QUILL.rustCol)}, pqRust);
          pqC *= 0.85 + 0.3 * tone;
          float pqMx = max(pqC.r, max(pqC.g, pqC.b)), pqMn = min(pqC.r, min(pqC.g, pqC.b));
          float pqL = dot(pqC, vec3(0.3, 0.59, 0.11));
          pqC = mix(vec3(pqL), pqC, min(1.0, ${PAINTED_QUILL.chroma.toFixed(3)} / max((pqMx - pqMn) / max(pqMx, 1e-4), 1e-4)));
          diffuseColor.rgb = mix(diffuseColor.rgb, pqC, pqK);
          gSheen *= 1.0 - pqK; gTip *= 1.0 - pqK; gGlint *= 1.0 - pqK; gWrap *= 1.0 - pqK; gMane *= 1.0 - pqK;
        }
        // v42 head / neck / mane zone (see HEAD_FUR): crown, poll and cheeks on the head part, the neck on the body,
        // the mane band; never the face features, the painted quills or mud
        float hnMane = smoothstep(0.05, 0.3, vManeK);
        float hnNeck = uFurLow * smoothstep(${HEAD_FUR.neckZ[0].toFixed(3)}, ${HEAD_FUR.neckZ[1].toFixed(3)}, vFurP.z) * smoothstep(${HEAD_FUR.neckY[0].toFixed(3)}, ${HEAD_FUR.neckY[1].toFixed(3)}, hny);
        float hnPoll = sHead * (1.0 - smoothstep(${HEAD_FUR.pollZ[0].toFixed(3)}, ${HEAD_FUR.pollZ[1].toFixed(3)}, vFurP.z));
        float hnCrown = sHead * smoothstep(${HEAD_FUR.crownY[0].toFixed(3)}, ${HEAD_FUR.crownY[1].toFixed(3)}, hny) * (1.0 - smoothstep(${HEAD_FUR.crownZ[0].toFixed(3)}, ${HEAD_FUR.crownZ[1].toFixed(3)}, vFurP.z));
        gHnK = clamp(max(max(hnMane, hnNeck), max(hnPoll, hnCrown)), 0.0, 1.0) * furO
             * (1.0 - snoutK) * (1.0 - sSkin) * (1.0 - tuskK) * (1.0 - eyeSock) * (1.0 - eyeLid) * (1.0 - pqK) * (1.0 - gMud);
        float hnWM = gHnK * hnMane;         // mane tufts
        float hnWS = gHnK * (1.0 - hnMane); // crown / neck short stiff hair
        // mane: ~2 cm strand stripes along the flow on the existing clumps (mc / mf), deeper roots, darker partings,
        // strand-broken lighter tips
        float hnMk = 1.0 - smoothstep(0.3, 0.6, hpx * ${HEAD_FUR.maneAcross.toFixed(1)});
        float hnMn = 0.5;
        if (hnWM * hnMk > 0.0) hnMn = mix(0.5, bnoise3(vec3(hsw * ${HEAD_FUR.maneAcross.toFixed(1)}, hAl * ${HEAD_FUR.maneAlong.toFixed(2)}, hDp * ${HEAD_FUR.maneAcross.toFixed(1)}) + 701.0), hnMk);
        diffuseColor.rgb *= 1.0 + hnWM * (smoothstep(0.25, 0.75, hnMn) - 0.5) * ${(2 * HEAD_FUR.maneStr).toFixed(3)} * (1.0 - 0.5 * mGap);
        diffuseColor.rgb *= 1.0 - hnWM * mClK * (1.0 - smoothstep(0.0, 0.35, mf)) * ${HEAD_FUR.maneRoot.toFixed(3)};
        diffuseColor.rgb *= 1.0 - hnWM * mGap * ${HEAD_FUR.maneGap.toFixed(3)};
        float hnMTip = mTip * mix(1.0, 1.6 * smoothstep(0.4, 0.7, hnMn), hnMk);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.maneTipCol)} * (0.9 + 0.2 * tone), clamp(hnWM * hnMTip * ${HEAD_FUR.maneTipLift.toFixed(3)}, 0.0, 1.0));
        gBumpH += hnWM * hnMk * (hnMn - 0.5) * ${(0.0015 * BS).toFixed(5)};
        // crown / neck: short stiff hair, the v38 strand method at a finer scale, sheen on the tips only
        float hnSk = 1.0 - smoothstep(0.3, 0.6, hpx * ${HEAD_FUR.shortAcross.toFixed(1)});
        float hnSn = 0.5, hnSt = 0.5;
        if (hnWS * hnSk > 0.0) {
          hnSn = bnoise3(vec3(hsw * ${HEAD_FUR.shortAcross.toFixed(1)}, hAl * ${HEAD_FUR.shortAlong.toFixed(2)}, hDp * ${HEAD_FUR.shortAcross.toFixed(1)}) + 733.0);
          hnSt = fract(hAl * ${HEAD_FUR.shortAlong.toFixed(2)} + bnoise3(vec3(hsw * ${(HEAD_FUR.shortAcross * 0.5).toFixed(1)}, 7.7, hDp * ${(HEAD_FUR.shortAcross * 0.5).toFixed(1)})) * 3.0);
        }
        hnSn = mix(0.5, hnSn, hnSk);
        float hnSTip = mix(0.5, smoothstep(0.0, 0.85, hnSt) * (1.0 - smoothstep(0.9, 1.0, hnSt)), hnSk); // root 0 -> tip 1
        diffuseColor.rgb *= 1.0 + hnWS * hnSk * ((smoothstep(0.25, 0.75, hnSn) - 0.5) * ${(2 * HEAD_FUR.shortTone).toFixed(3)} + (hnSTip - 0.5) * ${(2 * HEAD_FUR.shortTip).toFixed(3)});
        gBumpH += hnWS * hnSk * (hnSn - 0.5) * ${(HEAD_FUR.shortBump * BS).toFixed(5)};
        float hnTipM = hnSk * hnSTip * smoothstep(0.4, 0.7, hnSn);
        gShift = mix(gShift, (hnSn - 0.5) * ${FUR.sheenShift.toFixed(3)}, hnWS * hnSk);
        gStrand = mix(gStrand, mix(${FUR.sheenFar.toFixed(3)}, 0.1 + 2.2 * hnTipM, hnSk), hnWS);
        gSheen += hnWS * ${HEAD_FUR.shortSheen.toFixed(3)};
        gTip = max(gTip, max(hnWS * hnTipM * 0.5, hnWM * hnMTip));
        // lighting on the zone: tip translucency, wrapped terminator, lifted self-shadow, sheen frame on the smooth target
        gHnTr = (hnWM * hnMTip + hnWS * hnTipM * 0.5) * ${HEAD_FUR.trans.toFixed(3)};
        gWrap = max(gWrap, gHnK * ${HEAD_FUR.wrap.toFixed(3)});
        gShLift = gHnK * ${HEAD_FUR.shadowLift.toFixed(3)};
        gHairN = normalize(mix(gHairN, normalize(mix(normalize(vSmoothN), normalize(vManeN), ${HEAD_FUR.ell.toFixed(3)})), gHnK));
        // v37 eye (see EYE): darker socket, dark lid rim, near-black wet ball (domed normal below)
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(EYE.socketCol)}, eyeSock * ${EYE.socketMix.toFixed(3)});
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(EYE.lidCol)}, eyeLid);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(EYE.ballCol)}, eyeBall);
        ${EYE.debug ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.0, 0.0), eyeSock * 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.0, 0.8), eyeLid); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.8, 0.0), eyeBall);' : ''}
        gWet = tuskK * ((1.0 - tRoot) * ${FUR.tuskWet.toFixed(3)} + tGum * ${FUR.tuskGumWet.toFixed(3)}
                        + smoothstep(0.6, 0.95, tAlong) * tFrameOn * (1.0 - tDirt) * (1.0 - tFar) * ${FUR.tuskTipWet.toFixed(3)}) + max(snoutK, sSkin) * (1.0 - tuskK) * ${FUR.snoutWet.toFixed(3)}
             + snoutK * (1.0 - tuskK) * (1.0 - nostril) * mix(0.3 + 1.4 * npS, ${SNOUT86.noseWetK.toFixed(3)} * (0.85 + 0.3 * npS), sn86) * ${FUR.noseWet.toFixed(3)} + eyeBall * ${EYE.wet.toFixed(3)}; // (86: a broad film, the pores only nudge it)
        gWet += tuskK * tkOn * tkWet; // v43 (see TUSK): saliva film, gum, polished tip
        ${MAT221.on && TUSK223.on ? `// TUSK223: on the measured tusks the glints above give way to a wet film at the lip (fading up the shaft),
        // a dry shaft, and a small one on the polished tip facet
        gWet -= gTk223 * tuskK * ((1.0 - tRoot) * ${FUR.tuskWet.toFixed(3)} + tGum * ${FUR.tuskGumWet.toFixed(3)}
                + smoothstep(0.6, 0.95, tAlong) * tFrameOn * (1.0 - tDirt) * (1.0 - tFar) * ${FUR.tuskTipWet.toFixed(3)} + tkOn * tkWet);
        gWet += gTk223 * tuskK * (1.0 - tFar) * (1.0 - 0.7 * gTk223L) * ((1.0 - smoothstep(${TUSK223.wetT[0].toFixed(3)}, ${TUSK223.wetT[1].toFixed(3)}, tAlong)) * ${TUSK223.wetGlint.toFixed(3)}
                + smoothstep(${TUSK223.polish[0].toFixed(3)}, ${TUSK223.polish[1].toFixed(3)}, tAlong) * (0.3 + 0.7 * tBev) * 0.08);` : ''}
        // big pass 29 (see COAT_WET / TUSK.wetGlint): wet tusks in rain, a hard glint on fresh wallow mud and a little on
        // the wet back
        gWet += tuskK * uBWet * ${TUSK.wetGlint.toFixed(3)} + gMud * wlC * (1.0 - wlDry) * ${COAT_WET.mudFreshGlint.toFixed(3)};
        // water drops (see COAT_WET.dropFreq) on the mane crest bristle and, fewer, the back band; each drop its own facet
        // (the facet tilt fades with the drops by footprint, so the far coat does not sparkle)
        float wdMask = uBWet * uFurOn * max(smoothstep(0.05, 0.4, vManeK), ${COAT_WET.dropBack.toFixed(3)} * ctBack)
                     * (1.0 - gMud) * (1.0 - snoutK) * (1.0 - tuskK) * (1.0 - eyeSock);
        if (wdMask > 0.001) {
          vec4 wd = bDrop(vFurP, ${COAT_WET.dropFreq.toFixed(1)}, hpx, ${COAT_WET.dropDens.toFixed(3)});
          float wdK = 1.0 - smoothstep(0.35, 0.7, hpx * ${COAT_WET.dropFreq.toFixed(1)});
          gDrop = wd.x * wdMask;
          gDropN = normalize(normalize(vSmoothN) * (gl_FrontFacing ? 1.0 : -1.0) +(wd.yzw - 0.5) * ${COAT_WET.dropTilt.toFixed(3)} * wdK);
          diffuseColor.rgb *= 1.0 - 0.3 * gDrop;
          // pass 126 (see FUR126.dropSky): every drop mirrored the whole overcast sky over its whole disc, 2-3 px of
          // flat white on a dark coat (white dots along the back). A bead on bristle is dark; a few catch the sky.
          gF6Drop = mix(1.0, mix(uF126c.y, uF126c.z, step(1.0 - uF126c.w, fract(wd.z * 5.31 + wd.w * 3.17)) * wdK), uF126.x);
        }
        // big pass 32 cuts (see WOUNDS): per cut, the blade direction laid on this fragment's tangent plane; across it a
        // lens-shaped open cut (ragged, never thinner than ~a pixel), raised lips of parted hair, a blood-matted halo
        // and a few trickles running down under it. Only on the same side of the body (normal) and near the surface.
        float wCore = 0.0, wDeep = 0.0, wLip = 0.0, wMat = 0.0, wFrS = 0.0, wFr = 0.0;
        float wScr = 0.0, wScrR = 0.0; // big pass 98 healed scars (see REMATCH98): pale tissue, raised ridge
        float s6R = 0.0, s6C = 0.0, s6M = 0.0, s6N = 0.0, s6H = 0.0; // big pass 106 (see SCAR106): ridge, crust, margin, nicks, relief
        float s6On = step(0.5, uS106.x);
        float wMask = uFurOn * (1.0 - tuskK) * (1.0 - eyeBall) * (1.0 - hoofK) * (1.0 - 0.7 * pqK);
        if (uWoundN > 0 && wMask > 0.01) {
          vec3 wFn = normalize(vFurN);
          vec3 wHz = cross(vec3(0.0, 1.0, 0.0), wFn);
          float wHzL = length(wHz);
          wHz /= max(wHzL, 1e-4);
          for (int i = 0; i < ${WOUNDS.max}; i++) {
            if (i >= uWoundN) break;
            vec4 wp = uWP[i]; vec4 wdv = uWD[i]; vec4 wnv = uWN[i];
            vec3 wq = vFurP - wp.xyz;
            float wHL = wp.w, wHW = wdv.w, wAge = wnv.w;
            float wReach = wHL * 1.3 + wHW * ${WOUNDS.matW.toFixed(3)} + ${(WOUNDS.matAdd + WOUNDS.run).toFixed(4)};
            if (dot(wq, wq) > wReach * wReach) continue;
            float wOn = smoothstep(0.1, 0.45, dot(wFn, wnv.xyz)) * (1.0 - smoothstep(0.04, 0.09, abs(dot(wq, wnv.xyz))));
            if (wOn <= 0.0) continue;
            vec3 wT = wdv.xyz - wFn * dot(wdv.xyz, wFn);
            wT = dot(wT, wT) > 1e-6 ? normalize(wT) : wdv.xyz;
            vec3 wB = cross(wFn, wT);
            float wSd = fract(dot(wp.xyz, vec3(17.13, 31.7, 7.31)));
            float wA = dot(wq, wT), wX = dot(wq, wB);
            float wU = wA / max(wHL, 1e-4);
            // ragged: the cut line wanders and its width breathes along it
            wX += (bnoise(vec2(wA * 70.0, wSd * 40.0)) - 0.5) * wHW * 1.1 + (bnoise(vec2(wA * 210.0, wSd * 13.0)) - 0.5) * wHW * 0.5;
            float wLens = sqrt(max(1.0 - wU * wU, 0.0));
            float wOpen = smoothstep(0.0, ${WOUNDS.open.toFixed(3)}, wAge);
            float wW = wHW * (0.2 + 0.8 * pow(wLens, 0.7)) * (0.8 + 0.4 * bnoise(vec2(wA * 35.0, wSd * 9.0))) * wOpen;
            float wWe = max(wW, 0.6 * hpx);
            float wK = min(wW / max(wWe, 1e-6), 1.0); // the widened line keeps the same ink
            float wV = abs(wX) / max(wWe, 1e-6);
            float wE = 1.0 - smoothstep(0.85, 1.0, abs(wU));
            float core = (1.0 - smoothstep(0.55, 1.0, wV)) * wE * wK;
            float deep = (1.0 - smoothstep(0.0, 0.45, wV)) * wE * wK;
            float lip = smoothstep(0.7, 1.05, wV) * (1.0 - smoothstep(1.05, 1.9, wV)) * smoothstep(0.0, 0.5, wLens) * wOpen * wK;
            // blood-matted fur round the cut, a ragged ellipse a little past its ends
            float wMn = bnoise3(vFurP * 140.0 + wSd * 50.0);
            float wMatR = max(wW, 0.4 * wHW) * ${WOUNDS.matW.toFixed(3)} + ${WOUNDS.matAdd.toFixed(4)} * wOpen;
            float wEl = length(vec2(max(abs(wA) - wHL * 0.8, 0.0) * 0.8, wX));
            float mat = 1.0 - smoothstep(wMatR * (0.45 + 0.5 * wMn), wMatR * (0.8 + 0.6 * wMn), wEl);
            // trickles: narrow streaks below the cut (model down), growing over runTime; none on near-flat tops
            float wS = dot(wq, wHz);
            float wSpan = wHL * abs(dot(wT, wHz)) + 2.0 * wHW;
            float wDn = -wq.y - 0.5 * wHW;
            float wRl = max(${WOUNDS.run.toFixed(3)} * (0.25 + 0.75 * bnoise(vec2(wS * 90.0, wSd * 3.0 + 5.0))) * smoothstep(0.0, ${WOUNDS.runTime.toFixed(2)}, wAge), 1e-4);
            float wSt = smoothstep(0.5, 0.72, bnoise(vec2(wS * 160.0, wSd * 21.0)));
            float run = wSt * smoothstep(0.3, 0.6, wHzL) * (1.0 - smoothstep(wSpan * 0.8, wSpan, abs(wS)))
                      * smoothstep(-wHW, 0.0, wDn) * (1.0 - smoothstep(wRl * 0.5, wRl, wDn));
            mat = max(mat, 0.85 * run);
            float fresh = 1.0 - smoothstep(0.0, ${WOUNDS.darken.toFixed(1)}, wAge);
            // big pass 98: a healed scar (age >= REMATCH98.scarAge): no open cut, no blood; a pale hairless band, ridged
            float wSc = step(${REMATCH98.scarAge.toFixed(1)}, wAge);
            wScr = max(wScr, (1.0 - smoothstep(1.0, 1.6, wV)) * wE * wK * wOn * wSc * (1.0 - s6On));
            wScrR = max(wScrR, (1.0 - smoothstep(0.5, 0.95, wV)) * wE * wK * wOn * wSc * (1.0 - s6On));
            // big pass 106 (see SCAR106): a healed slash along the cut - a narrow bowed, wandering ridge tapering to
            // ragged ends, a dark crusted edge, a hairless margin, healed nicks across a long one
            if (wSc * s6On > 0.0) {
              float sHL = wHL * ${SCAR106.len.toFixed(3)};
              float sU = wA / max(sHL, 1e-4);
              float sEnd = 1.0 - ${SCAR106.endRag.toFixed(3)} * bnoise(vec2((sU < 0.0 ? 3.7 : 9.1) + wSd * 23.0, wSd * 7.0));
              float sUe = sU / max(sEnd, 0.3);
              float sL = sqrt(max(1.0 - sUe * sUe, 0.0));
              float sC = (sU * sU - 0.33) * sHL * ${SCAR106.bow.toFixed(3)} * (wSd > 0.5 ? 1.0 : -1.0)
                       + (bnoise(vec2(wA * 18.0, wSd * 31.0)) - 0.5) * ${(2 * SCAR106.wander).toFixed(4)};
              float sX = abs(dot(wq, wB) - sC);
              float sRw = uS106b.x * pow(sL, 0.6) * (0.7 + 0.6 * bnoise(vec2(wA * 45.0, wSd * 11.0)));
              float sRe = max(sRw, 0.7 * hpx);
              float sInk = min(sRw / max(sRe, 1e-6), 1.0);
              float sV = sX / max(sRe, 1e-6);
              float sRid = (1.0 - smoothstep(0.5, 1.0, sV)) * sInk;
              float sCr = smoothstep(0.7, 1.0, sV) * (1.0 - smoothstep(1.25, 1.8 + 0.8 * bnoise(vec2(wA * 90.0, wSd * 5.0)), sV)) * sInk;
              // the margin: bristles part a few cm round it (ragged edge, a little past the ends)
              float sMw = sRw + uS106b.y * (0.45 + 0.55 * sqrt(sL)) * (0.65 + 0.7 * bnoise(vec2(wA * 60.0, wSd * 17.0 + 3.0)));
              float sMar = (1.0 - smoothstep(sMw * 0.5, sMw + hpx, sX)) * (1.0 - smoothstep(0.9, 1.15, abs(sUe)));
              // healed nicks: short pale ticks across a long scar, about every other slot
              float sNk = 0.0;
              if (wHL > ${SCAR106.nickFrom.toFixed(3)}) {
                float sNs = wA / ${SCAR106.nickStep.toFixed(4)};
                float sNd = abs(fract(sNs) - 0.5) * ${SCAR106.nickStep.toFixed(4)};
                float sNsel = step(0.45, fract(sin(floor(sNs) * 12.9898 + wSd * 78.233) * 43758.5453));
                sNk = (1.0 - smoothstep(${SCAR106.nickW.toFixed(4)}, ${(SCAR106.nickW * 1.8).toFixed(4)} + 0.5 * hpx, sNd))
                    * (1.0 - smoothstep(uS106b.x * 1.2, uS106b.x * 2.1, sX)) * smoothstep(0.25, 0.6, sL) * sNsel
                    * (1.0 - smoothstep(0.004, 0.01, hpx));
              }
              s6R = max(s6R, sRid * wOn); s6C = max(s6C, sCr * wOn); s6M = max(s6M, max(sMar, sRid) * wOn);
              s6N = max(s6N, sNk * wOn); s6H = max(s6H, (1.0 - sV * sV) * sInk * wOn);
            }
            core *= 1.0 - wSc; deep *= 1.0 - wSc; lip *= 1.0 - wSc; mat *= 1.0 - wSc;
            wCore = max(wCore, core * wOn); wDeep = max(wDeep, deep * wOn); wLip = max(wLip, lip * wOn);
            wMat = max(wMat, mat * wOn);
            wFrS = max(wFrS, fresh * max(core, mat) * wOn);
          }
          wCore *= wMask; wDeep *= wMask; wLip *= wMask * (1.0 - wCore); wMat *= wMask * (1.0 - wCore);
          wFr = clamp(wFrS / max(max(wCore, wMat), 1e-3), 0.0, 1.0);
          float wMn2 = bnoise3(vFurP * 260.0 + 3.0);
          // matted fur: darker and redder, stuck in clumps (no dry tips, glints or fuzz)
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(WOUNDS.matCol)} * (0.75 + 0.5 * wMn2) * (0.8 + 0.25 * wFr), wMat * ${WOUNDS.matMix.toFixed(3)});
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(WOUNDS.lipCol)} * (0.8 + 0.4 * wMn2), wLip * 0.75);
          vec3 wFl = mix(${v3(WOUNDS.coreOld)}, ${v3(WOUNDS.coreFresh)}, wFr) * (0.85 + 0.3 * wMn2);
          wFl = mix(wFl, ${v3(WOUNDS.deepCol)}, wDeep * 0.75);
          diffuseColor.rgb = mix(diffuseColor.rgb, wFl, wCore);
          float wFurCut = max(wCore, 0.8 * wMat);
          gSheen *= 1.0 - wFurCut; gGlint *= 1.0 - wFurCut; gTip *= 1.0 - wFurCut; gFuzz *= 1.0 - wFurCut;
          gCoatTip *= 1.0 - wFurCut; gHnTr *= 1.0 - wCore;
          gCtX *= 1.0 - wCore; gCtY *= 1.0 - wCore;
          gWet += wCore * (0.2 + 0.8 * wFr) * ${WOUNDS.wet.toFixed(3)} + wMat * wFr * ${WOUNDS.matWet.toFixed(3)};
          // relief: the core sunk, the lips raised (faded by pixel footprint so the far cut does not sparkle)
          gBumpH += (1.0 - smoothstep(0.004, 0.012, hpx)) * (wLip * ${(WOUNDS.lip * BS).toFixed(5)} - wCore * (0.5 + 0.5 * wDeep) * ${(WOUNDS.depth * BS).toFixed(5)});
          // big pass 98 scars: pale pinkish-grey tissue where the hair never grew back, a raised ridge down the middle
          wScr *= wMask * (1.0 - wCore); wScrR *= wMask * (1.0 - wCore);
          if (wScr > 0.0) {
            // pale healed tissue (reads on the dark coat) inside a dark puckered edge (keeps it reading on the sunlit coat)
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(REMATCH98.scarBand)} * (0.82 + 0.36 * wMn2), wScr * ${REMATCH98.scarMix.toFixed(3)});
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(REMATCH98.scarCol)} * (0.85 + 0.3 * wMn2), wScrR * ${REMATCH98.scarMix.toFixed(3)});
            gSheen *= 1.0 - wScr; gGlint *= 1.0 - wScr; gTip *= 1.0 - wScr; gFuzz *= 1.0 - wScr; gCoatTip *= 1.0 - wScr;
            gCtX *= 1.0 - wScr; gCtY *= 1.0 - wScr;
            gBumpH += (1.0 - smoothstep(0.004, 0.012, hpx)) * wScrR * ${(REMATCH98.scarRidge * BS).toFixed(5)};
          }
          // big pass 106 (see SCAR106): the healed slash, its value tied to the coat under it (never a pale block)
          float s6K = wMask * (1.0 - wCore);
          s6R *= s6K; s6C *= s6K * (1.0 - s6R); s6M *= s6K; s6N *= s6K; s6H *= s6K;
          if (s6M > 0.0) {
            float s6L = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
            float s6Mn = bnoise3(vFurP * 300.0 + 17.0);
            // bare margin: the parted coat shows grey-brown skin, a touch darker, no tuft tone / tips / sheen
            vec3 s6Skin = ${v3(SCAR106.marginHue)} * s6L * ${SCAR106.marginDark.toFixed(3)} * (0.85 + 0.3 * s6Mn);
            diffuseColor.rgb = mix(diffuseColor.rgb, s6Skin, s6M * uS106b.z * (0.6 + 0.4 * s6Mn));
            // crusted dark edge, then the raised pinkish-grey ridge (a little above the coat), pale nicks across it
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SCAR106.crustCol)} * (0.8 + 0.4 * s6Mn), s6C * uS106b.w);
            vec3 s6Rc = ${v3(SCAR106.ridgeHue)} * clamp(s6L * uS106.y, ${SCAR106.ridgeMin.toFixed(3)}, uS106.z) * (0.8 + 0.4 * s6Mn);
            diffuseColor.rgb = mix(diffuseColor.rgb, s6Rc, s6R * 0.92);
            diffuseColor.rgb = mix(diffuseColor.rgb, s6Rc * ${v3(SCAR106.nickCol)}, s6N * 0.8);
            if (uS106.w > 0.5) diffuseColor.rgb = vec3(s6R, s6M * 0.5, s6C);
            gSheen *= 1.0 - s6M; gGlint *= 1.0 - s6M; gTip *= 1.0 - s6M; gFuzz *= 1.0 - s6M; gCoatTip *= 1.0 - s6M;
            gCtX *= 1.0 - s6M; gCtY *= 1.0 - s6M; gHnTr *= 1.0 - s6M;
            gBumpH += (1.0 - smoothstep(0.004, 0.012, hpx)) * (s6H * ${(SCAR106.ridgeH * BS).toFixed(5)} - s6C * ${(SCAR106.crustH * BS).toFixed(5)} + s6N * ${(0.4 * SCAR106.ridgeH * BS).toFixed(5)});
          }
        }
        // big pass 59 face (see FACE59). uFace59: x on, y eye life (0 closed), z rage, w nose wet after panting
        float f59 = uFace59.x;
        float f59Life = mix(1.0, uFace59.y, f59);
        float f59Rage = uFace59.z * f59;
        float f59Pant = uFace59.w * f59;
        float e59Moist = 0.0, e59Shut = 0.0, n59Wr = 0.0, n59G = 0.0, n59Lip = 0.0, w59 = 0.0, f59Ear = 0.0;
        if (f59 > 0.0 && eyeOn > 0.0) {
          float e59R = eyeD / ${EYE.ball.toFixed(4)};
          // iris: a dark brown ring at the ball's edge round the near-black pupil
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FACE59.irisCol)}, eyeBall * smoothstep(${FACE59.iris[0].toFixed(3)}, ${FACE59.iris[1].toFixed(3)}, e59R) * ${FACE59.irisMix.toFixed(3)});
          // pinkish-dark moist lid rim
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FACE59.lidCol)}, eyeLid * ${FACE59.lidMix.toFixed(3)});
          // rage: rim and ball edge blood-shot, broken veins (albedo only), the veins at their mean under a pixel
          float e59VK = 1.0 - smoothstep(0.3, 0.6, hpx * ${FACE59.veinFreq.toFixed(1)});
          float e59V = mix(0.5, smoothstep(0.45, 0.75, bnoise3(vEyeD * ${FACE59.veinFreq.toFixed(1)} + 613.0)), e59VK);
          float e59RM = f59Rage * (eyeLid * ${FACE59.rageRim.toFixed(3)} + eyeBall * smoothstep(0.55, 1.0, e59R) * ${FACE59.rageVein.toFixed(3)} * (0.4 + 1.2 * e59V));
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FACE59.rageCol)}, clamp(e59RM, 0.0, 1.0));
          // the wet film round the eye (lid rim and just outside it)
          e59Moist = eyeOn * (1.0 - smoothstep(${EYE.lid.toFixed(4)}, ${(EYE.lid * FACE59.moistR).toFixed(4)}, eyeD)) * (1.0 - eyeBall / max(eyeOn, 1e-3));
          // dead (DEATH53.eyeClose): the eye takes the lid's dark hide, matte, no glint
          e59Shut = clamp((1.0 - f59Life) * (eyeBall + eyeLid), 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(DEATH53.lidCol)}, e59Shut);
          gWet += e59Moist * ${FACE59.moistWet.toFixed(3)} * f59Life * (1.0 - ${SNOUT86.lidGloss.toFixed(3)} * sn86) - eyeBall * ${EYE.wet.toFixed(3)} * (1.0 - f59Life);
        }
        float n59Disc = f59 * snoutK * (1.0 - tuskK);
        if (n59Disc > 0.0 || f59 * sSkin > 0.0) {
          // nose disc: darker and wetter, a shaded rim round each nostril, a midline groove below the nostril line
          float n59Ao = snoutK * uNose.y * smoothstep(1.0, 1.15, nsL) * (1.0 - smoothstep(1.15, ${FACE59.nostrilAOR.toFixed(3)}, nsL)) * (1.0 - sn86);
          diffuseColor.rgb *= 1.0 - f59 * n59Ao * ${FACE59.nostrilAO.toFixed(3)};
          diffuseColor.rgb *= 1.0 - n59Disc * (${FACE59.noseDark.toFixed(3)} + ${FACE59.pantDark.toFixed(3)} * f59Pant);
          float n59Gw = max(${FACE59.grooveW.toFixed(4)}, hpx * 0.9);
          n59G = n59Disc * uNose.y * (1.0 - smoothstep(0.0, n59Gw, abs(vFurP.x - uHeadCX))) * (${FACE59.grooveW.toFixed(4)} / n59Gw) * (1.0 - smoothstep(uNose.x - 0.004, uNose.x + 0.004, vFurP.y));
          diffuseColor.rgb *= 1.0 - n59G * ${FACE59.groove.toFixed(3)};
          // transverse wrinkles on the snout leather behind the disc (top and upper sides), in patches; at their mean
          // once a wrinkle is under ~2 px
          float n59WK = 1.0 - smoothstep(0.3, 0.6, hpx * ${FACE59.wrinkleFreq.toFixed(1)});
          float n59Wc = vFurP.z * ${FACE59.wrinkleFreq.toFixed(1)} + (bnoise3(vFurP * 40.0 + 811.0) - 0.5) * 1.6;
          float n59Wd = min(fract(n59Wc), 1.0 - fract(n59Wc));
          float n59Wg = mix(0.3, 1.0 - smoothstep(0.06, 0.25, n59Wd), n59WK);
          float n59WM = f59 * sSkin * (1.0 - snoutK) * (1.0 - tuskK) * smoothstep(-0.2, 0.3, hny) * smoothstep(0.35, 0.65, bnoise3(vFurP * 25.0 + 829.0));
          n59Wr = n59WM * n59Wg;
          diffuseColor.rgb *= 1.0 - n59Wr * ${FACE59.wrinkle.toFixed(3)};
          gBumpH -= n59WM * n59WK * (n59Wg - 0.3) * ${(FACE59.wrinkleBump * BS).toFixed(5)};
          // the wet disc: extra glint broken by the pores, wetter after panting, and a sky sheen (gNose59, below)
          float n59Wet = n59Disc * (1.0 - nostril) * mix(0.3 + 1.4 * npS, ${SNOUT86.noseWetK.toFixed(3)} * (0.85 + 0.3 * npS), sn86) * (1.0 - n59G) * (1.0 - sn86Wall);
          gWet += n59Wet * (${FACE59.noseWet.toFixed(3)} + ${FACE59.pantWet.toFixed(3)} * f59Pant);
          gNose59 = n59Wet * (1.0 + ${FACE59.pantSky.toFixed(3)} * f59Pant);
          // coarse whiskers on the lower snout sides, hanging below the nostril line (a strand >= ~1 px, same mean)
          float w59Mk = f59 * sSkin * (1.0 - snoutK) * (1.0 - tuskK) * uNose.y * smoothstep(0.25, 0.6, abs(normalize(vFurN).x));
          if (w59Mk > 0.0) {
            float w59c = (vFurP.z + (vFurP.y - uNose.x) * ${FACE59.whiskSlant.toFixed(3)}) * ${FACE59.whiskFreq.toFixed(1)};
            float w59i = floor(w59c);
            float w59side = step(uHeadCX, vFurP.x);
            float w59on = step(${(1 - FACE59.whiskDens).toFixed(3)}, bh(vec2(w59i, 51.7 + 13.0 * w59side)));
            float w59len = mix(${FACE59.whiskLen[0].toFixed(4)}, ${FACE59.whiskLen[1].toFixed(4)}, bh(vec2(w59i, 77.1 + 13.0 * w59side)));
            float w59y = uNose.x - vFurP.y;
            float w59al = smoothstep(0.0, 0.004, w59y) * (1.0 - smoothstep(w59len * 0.7, w59len, w59y));
            float w59d = abs(fract(w59c) - 0.5) / ${FACE59.whiskFreq.toFixed(1)};
            float w59We = max(${FACE59.whiskW.toFixed(5)}, hpx * 0.8);
            w59 = w59Mk * w59on * w59al * (1.0 - smoothstep(0.5 * w59We, w59We, w59d)) * (${FACE59.whiskW.toFixed(5)} / w59We);
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FACE59.whiskCol)}, w59 * ${FACE59.whisk.toFixed(3)});
          }
        }
        // darker moist lips: the painted dark-red mouth on the lower face, plus the snout leather's underside
        float n59LP = smoothstep(${FACE59.lipRG[0].toFixed(3)}, ${FACE59.lipRG[1].toFixed(3)}, bc.r / max(bc.g, 1e-3)) * (1.0 - smoothstep(${FACE59.lipLum[0].toFixed(3)}, ${FACE59.lipLum[1].toFixed(3)}, blum))
                    * sFace * (1.0 - smoothstep(uNose.x, uNose.x + 0.02, vFurP.y));
        float n59LG = sSkin * smoothstep(-0.05, -0.5, hny) * ${FACE59.lipGeo.toFixed(3)};
        n59Lip = f59 * uNose.y * clamp(max(n59LP, n59LG), 0.0, 1.0) * (1.0 - snoutK) * (1.0 - tuskK) * (1.0 - tM) * (1.0 - eyeSock);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FACE59.lipCol)} * (0.85 + 0.3 * tone), n59Lip * ${FACE59.lipMix.toFixed(3)});
        gWet += n59Lip * (${FACE59.lipWet.toFixed(3)} + 0.3 * f59Pant);
        // big pass 86 (see SNOUT86): the nose disc as wet pinkish grey-brown leather (the paint's value swings kept, a
        // low mottling), wetter / darker after panting; the nostril walls near-black
        float n86 = sn86 * snoutK * (1.0 - tuskK);
        float t86T = 0.0, t86L = 0.0;
        if (sn86 > 0.0) {
          vec3 n86C = mix(${v3(SNOUT86.noseCol)}, ${v3(SNOUT86.noseCol2)}, smoothstep(0.3, 0.7, bnoise3(vFurP * 45.0 + 977.0)));
          n86C *= mix(1.0, clamp(blum / 0.06, 0.6, 1.5), ${SNOUT86.noseKeep.toFixed(3)}) * (1.0 - ${FACE59.pantDark.toFixed(3)} * f59Pant);
          diffuseColor.rgb = mix(diffuseColor.rgb, n86C, n86 * ${SNOUT86.noseMix.toFixed(3)});
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SNOUT86.wallCol)}, sn86Wall * 0.9);
          // pale lip paint (painted teeth / tusk roots off the tusk geometry, below the nostril line + toothY): dull
          // stained teeth in the mouth's shade behind a dark wet lip line along the paint's edge
          float t86P = sn86 * sFace * uFurOn * (1.0 - tM) * (1.0 - ember) * (1.0 - snoutK) * (1.0 - eyeSock) * (1.0 - sn86Wall)
                     * (1.0 - smoothstep(uNose.x + ${SNOUT86.toothY[0].toFixed(3)}, uNose.x + ${SNOUT86.toothY[1].toFixed(3)}, vFurP.y));
          t86T = t86P * smoothstep(${SNOUT86.toothLum[0].toFixed(3)}, ${SNOUT86.toothLum[1].toFixed(3)}, blum);
          t86L = t86P * smoothstep(${SNOUT86.lipLum[0].toFixed(3)}, ${SNOUT86.lipLum[1].toFixed(3)}, blum) * (1.0 - smoothstep(${SNOUT86.toothLum[0].toFixed(3)}, ${SNOUT86.toothLum[1].toFixed(3)}, blum));
          vec3 t86C = mix(${v3(SNOUT86.gumCol)}, ${v3(SNOUT86.toothCol)} * (0.85 + 0.3 * tone), smoothstep(${SNOUT86.toothLum[1].toFixed(3)}, 0.45, blum));
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(SNOUT86.lipCol)} * (0.85 + 0.3 * tone), t86L * 0.85);
          diffuseColor.rgb = mix(diffuseColor.rgb, t86C, t86T * 0.92);
          float t86M = max(t86T, t86L);
          gSheen *= 1.0 - t86M; gGlint *= 1.0 - t86M; gTip *= 1.0 - t86M; gFuzz *= 1.0 - t86M; gCoatTip *= 1.0 - t86M; gHnTr *= 1.0 - t86M;
          gSheen *= 1.0 - sn86Wall; gGlint *= 1.0 - sn86Wall; gTip *= 1.0 - sn86Wall; gFuzz *= 1.0 - sn86Wall;
          gWet = gWet * (1.0 - sn86Wall) + t86L * 0.25 + t86T * 0.06;
          // eye (found on the painted iris): the amber paint round the ball taken to the dark socket, and a dark lid fur
          // / lash band above the lid ring (strands round the eye while they are over ~1.5 px)
          float e86Amb = eyeSock * (1.0 - eyeBall) * max(smoothstep(0.35, 0.6, bsat) * smoothstep(1.25, 1.6, bc.r / max(bc.g, 1e-3)) * smoothstep(0.05, 0.15, blum),
                                                          smoothstep(0.1, 0.3, blum)); // amber iris paint, and the pale painted lid crescent
          diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(EYE.socketCol)} * 0.8, sn86 * e86Amb);
          float e86Up = smoothstep(-0.2, 0.5, vEyeD.y / max(eyeD, 1e-4));
          float e86Band = smoothstep(${EYE.lid.toFixed(4)} * 0.95, ${EYE.lid.toFixed(4)} * 1.1, eyeD) * (1.0 - smoothstep(${EYE.lid.toFixed(4)} * ${(SNOUT86.lashR * 0.6).toFixed(3)}, ${EYE.lid.toFixed(4)} * ${SNOUT86.lashR.toFixed(3)}, eyeD));
          float e86LK = 1.0 - smoothstep(0.5, 1.0, hpx * ${SNOUT86.lashN.toFixed(1)} / ${(2 * Math.PI * EYE.lid * SNOUT86.lashR).toFixed(4)});
          float e86Ln = mix(0.6, smoothstep(0.3, 0.7, bnoise(vec2(atan(vEyeD.y, vEyeD.z) * ${(SNOUT86.lashN / (2 * Math.PI)).toFixed(3)}, eyeD * 300.0))), e86LK);
          diffuseColor.rgb *= 1.0 - sn86 * eyeOn * (1.0 - eyeBall / max(eyeOn, 1e-3)) * e86Up * e86Band * e86Ln * ${SNOUT86.lash.toFixed(3)};
        }
        // ears: an ellipsoid hanging from each found tip; inner side (out and forward) darker hair; the sun through
        // them when it is behind (gEar59, below the lights)
        vec4 a59T = vFurP.x > uHeadCX ? uEar59R : uEar59L;
        if (f59 * a59T.w * sHead > 0.0) {
          vec3 a59Q = (vFurP - (a59T.xyz - vec3(0.0, ${FACE59.earDrop.toFixed(4)}, 0.0))) / vec3(${FACE59.earR.map((x) => x.toFixed(4)).join(', ')});
          f59Ear = f59 * a59T.w * sHead * uFurOn * (1.0 - tM) * (1.0 - eyeSock) * (1.0 - smoothstep(0.7, 1.0, length(a59Q)));
          vec3 a59In = normalize(vec3(sign(vFurP.x - uHeadCX) * ${FACE59.earInnerDir[0].toFixed(3)}, ${FACE59.earInnerDir[1].toFixed(3)}, ${FACE59.earInnerDir[2].toFixed(3)}));
          float a59Inner = smoothstep(0.1, 0.5, dot(normalize(vFurN), a59In));
          diffuseColor.rgb *= 1.0 - f59Ear * a59Inner * ${FACE59.earInner.toFixed(3)};
          gEar59 = f59Ear * ${FACE59.earTrans.toFixed(3)};
        }
        // big pass 41 bristle (see BRISTLE): per-strand gloss mask, lift and jitter for the strand lobes; two layers in the
        // in-surface flow frame, each fading by footprint to its mean (lift 0.5, jitter 0, mask mean) while the lobe
        // widens with the same energy. The tangent itself is built on the final normal (normal_fragment_maps).
        float brCrest = (1.0 - uFurLeg) * clamp(max(smoothstep(${BRISTLE.crestY[0].toFixed(3)}, ${BRISTLE.crestY[1].toFixed(3)}, hny), vManeK), 0.0, 1.0);
        float brZone = ${BRISTLE.zBack.toFixed(3)} * ctBack + ${BRISTLE.zFlank.toFixed(3)} * ctFlank + ${BRISTLE.zBelly.toFixed(3)} * ctBelly + ${BRISTLE.zLeg.toFixed(3)} * uFurLeg;
        brZone = mix(brZone, ${BRISTLE.zCrest.toFixed(3)}, brCrest);
        brZone = mix(brZone, ${BRISTLE.zHead.toFixed(3)}, sHead * (1.0 - brCrest));
        float brW = uBFur.x * ctW * (1.0 - gMud) * (1.0 - pqK) * (1.0 - max(wCore, 0.8 * wMat)) * (1.0 - snoutK) * (1.0 - eyeBall);
        float brK1 = 1.0 - smoothstep(${BRISTLE.fade[0].toFixed(3)}, ${BRISTLE.fade[1].toFixed(3)}, hpx * ${BRISTLE.across[0].toFixed(1)});
        float brK2 = 1.0 - smoothstep(${BRISTLE.fade[0].toFixed(3)}, ${BRISTLE.fade[1].toFixed(3)}, hpx * ${BRISTLE.across[1].toFixed(1)});
        float brM = ${BR_MASK_MEAN.toFixed(4)};
        float brMask = brM, brJ = 0.0, brLiftP = 0.5;
        if (brW > 0.0) {
          vec4 bL1 = coatLock(hsw, hAl, ${BRISTLE.across[0].toFixed(1)}, ${BRISTLE.along[0].toFixed(2)}, 941.0);
          vec4 bL2 = coatLock(hsw, hAl, ${BRISTLE.across[1].toFixed(1)}, ${BRISTLE.along[1].toFixed(2)}, 967.0);
          float bu1 = bL1.x * 2.0 - 1.0, bu2 = bL2.x * 2.0 - 1.0;
          // gloss mask: half the segments, a rounded profile across (0 at the partings), 0 at the segment ends, so the
          // per-strand tangent steps at the cell edges never show as a step in the highlight
          float bm1 = smoothstep(${BRISTLE.mask[0].toFixed(3)}, ${BRISTLE.mask[1].toFixed(3)}, bL1.w) * (1.0 - bu1 * bu1) * smoothstep(0.0, 0.12, bL1.y) * (1.0 - smoothstep(0.85, 1.0, bL1.y));
          float bm2 = smoothstep(${BRISTLE.mask[0].toFixed(3)}, ${BRISTLE.mask[1].toFixed(3)}, bL2.w) * (1.0 - bu2 * bu2) * smoothstep(0.0, 0.12, bL2.y) * (1.0 - smoothstep(0.85, 1.0, bL2.y));
          float bA = ${BRISTLE.layerMix.toFixed(3)}, bB = ${(1 - BRISTLE.layerMix).toFixed(3)};
          brMask = bA * mix(brM, bm1, brK1) + bB * mix(brM, bm2, brK2);
          // jitter per segment, decorrelated from the gloss mask (which reads .w)
          brJ = bA * brK1 * (fract(bL1.z * 3.7 + bL1.w * 5.3) * 2.0 - 1.0) + bB * brK2 * (fract(bL2.z * 3.7 + bL2.w * 5.3) * 2.0 - 1.0);
          brLiftP = bA * mix(0.5, 1.0 - bL1.y, brK1) + bB * mix(0.5, 1.0 - bL2.y, brK2); // root stands up, tip lies down
        }
        float brKE = ${BRISTLE.layerMix.toFixed(3)} * brK1 + ${(1 - BRISTLE.layerMix).toFixed(3)} * brK2;
        gBrExp = mix(${BR_EXP_FAR.toFixed(2)}, ${BRISTLE.expNear.toFixed(1)}, brKE);
        gBrTilt = mix(${BRISTLE.lift.toFixed(3)}, ${BRISTLE.crestLift.toFixed(3)}, brCrest) * brLiftP * (1.0 - ${BRISTLE.wetLie.toFixed(3)} * gRainK);
        gBrJit = ${BRISTLE.jitter.toFixed(3)} * brJ * (1.0 - ${BRISTLE.wetJit.toFixed(3)} * gRainK);
        gBrK = uBFur.y * brW * brZone * brMask * sqrt(gBrExp / ${BRISTLE.expNear.toFixed(1)}) * (1.0 + ${BRISTLE.wetGain.toFixed(3)} * gRainK);
        gBrK *= (1.0 - max(t86T, t86L)) * (1.0 - sn86Wall); // big pass 86: no bristle lobes on the teeth, lip line, nostril walls
        float brHmax = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
        gBrTT = mix(vec3(1.0), diffuseColor.rgb / max(brHmax, 1e-4), 0.85) * ${BRISTLE.tt.toFixed(3)}; // secondary takes the hair's hue
        gSheen *= 1.0 - ${BRISTLE.replaceOld.toFixed(3)} * clamp(brW, 0.0, 1.0); // the old N.H-gated sheen mostly replaced
        // big pass 41 tusk enamel / subsurface (see ENAMEL); derivative taken in uniform control flow
        float enDn = length(fwidth(normalize(vFurN)));
        gEnamExp = 1.0 / (${(1 / ENAMEL.expMax).toFixed(6)} + ${ENAMEL.aa.toFixed(3)} * enDn * enDn);
        gEnam = uBFur.x * uBFur.z * tuskK * (1.0 - ${ENAMEL.rootCut.toFixed(3)} * tRoot) * (1.0 - ${ENAMEL.dirtCut.toFixed(3)} * tDirt) * (1.0 - tGum) * (1.0 - 0.5 * tFar);
        gTkSss = uBFur.x * uBFur.w * tuskK * (1.0 - 0.7 * tRoot) * (1.0 - tDirt) * (1.0 - tGum);
        ${MAT221.on ? `// MAT221 (see boar221.js MAT221.face): on the remade boar's face the Meshy paint (graded like the coat) comes back
        // over the hide shader's head layers; the eyes, tusks, cuts, scars and mud keep their own look; the coat's sheen,
        // fuzz and bristle lobes are cut there (the normal map below carries the relief)
        gF221 = uF221P.x * sHead * uFurOn * smoothstep(uF221P.y, uF221P.z, vFurP.z) * (1.0 - tM) * (1.0 - eyeBall) * (1.0 - eyeLid)
              * (1.0 - clamp(max(wCore, wMat), 0.0, 1.0)) * (1.0 - clamp(s6R, 0.0, 1.0)) * (1.0 - clamp(wlC, 0.0, 1.0)) * (1.0 - clamp(gMud, 0.0, 1.0)) * (1.0 - ember);
        gF221 = clamp(gF221, 0.0, 1.0);
        vec3 f2Dbg = vec3(gF221, 0.0, 0.0);
        if (gF221 > 0.0) {
          float f2L = dot(bc, vec3(0.3, 0.59, 0.11));
          vec3 f2C = mix(bc, vec3(f2L) * vec3(1.10, 0.97, 0.84), ${MAT221.face.desat.toFixed(3)}) * uF221b.x;
          diffuseColor.rgb = mix(diffuseColor.rgb, f2C, gF221 * uF221.x);
          // the snout leather's wrinkles: broken transverse grooves round the barrel (two sizes, each at its mean once
          // a groove is under ~2 px), darker in the groove, relief into the shading normal
          float f2Lt = gF221 * sSkin * (1.0 - snoutK) * (1.0 - sn86Wall) * smoothstep(-0.35, 0.2, hny);
          if (f2Lt > 0.0) {
            ${MAT221.fold.on ? `// BAKE221 (see boar221.js MAT221.fold): folds, not stripes - the point is pushed by a 3D noise first
            // (domain warp), the grooves sweep back down the snout's sides, two groove sets at different spacing and warp
            // take over from each other through a noise mask (so grooves end, fork and merge), each groove's width wanders
            vec3 f2Q = vFurP + (vec3(bnoise3(vFurP * ${MAT221.fold.qf.toFixed(1)} + 601.0), bnoise3(vFurP * ${MAT221.fold.qf.toFixed(1)} + 613.0), bnoise3(vFurP * ${MAT221.fold.qf.toFixed(1)} + 629.0)) - 0.5) * ${MAT221.fold.q.toFixed(4)};
            float f2Zq = f2Q.z - ${MAT221.fold.bend.toFixed(3)} * f2Q.x * f2Q.x;
            float f2Wp = (bnoise3(f2Q * 14.0 + 517.0) - 0.5) * ${MAT221.face.wrinkle.warp.toFixed(3)} + (bnoise3(f2Q * 41.0 + 533.0) - 0.5) * 0.35;
            float f2Wq = (bnoise3(f2Q * 11.0 + 701.0) - 0.5) * ${(MAT221.face.wrinkle.warp * 1.3).toFixed(3)} + (bnoise3(f2Q * 37.0 + 719.0) - 0.5) * 0.45;
            float f2Ca = f2Zq * ${MAT221.face.wrinkle.freq[0].toFixed(1)} + f2Wp, f2Cb = f2Zq * ${(MAT221.face.wrinkle.freq[0] * MAT221.fold.setK).toFixed(1)} + f2Wq + 0.5;
            float f2M = smoothstep(0.38, 0.62, bnoise3(f2Q * ${MAT221.fold.setF.toFixed(1)} + 733.0));
            float f2C2 = dot(f2Q, vec3(${MAT221.fold.fine.map((x) => x.toFixed(3)).join(', ')})) * ${MAT221.face.wrinkle.freq[1].toFixed(1)} + f2Wq * 1.7 + 0.37;
            float f2Wv = 1.0 - ${MAT221.fold.wVar.toFixed(3)} * (bnoise3(f2Q * 30.0 + 743.0) - 0.5) * 2.0;
            float f2Ga = 1.0 - smoothstep(${MAT221.face.wrinkle.width[0].toFixed(3)}, ${MAT221.face.wrinkle.width[1].toFixed(3)} * f2Wv, min(fract(f2Ca), 1.0 - fract(f2Ca)));
            float f2Gb = 1.0 - smoothstep(${MAT221.face.wrinkle.width[0].toFixed(3)}, ${MAT221.face.wrinkle.width[1].toFixed(3)} * f2Wv, min(fract(f2Cb), 1.0 - fract(f2Cb)));
            float f2G1 = mix(f2Ga, f2Gb, f2M);
            float f2G2 = 1.0 - smoothstep(${MAT221.face.wrinkle.width[0].toFixed(3)}, ${(MAT221.face.wrinkle.width[1] * 0.8).toFixed(3)} * f2Wv, min(fract(f2C2), 1.0 - fract(f2C2)));
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(MAT221.face.wrinkle.leatherCol)} * (0.8 + 0.4 * bnoise3(f2Q * 18.0 + 571.0)), f2Lt * ${MAT221.face.wrinkle.leather.toFixed(3)});
            float f2Sa = smoothstep(${MAT221.fold.seg[0].toFixed(3)}, ${MAT221.fold.seg[1].toFixed(3)}, bnoise3(vec3(f2Q.x * 22.0, f2Q.y * 22.0, floor(f2Ca) * 1.73) + 541.0));
            float f2Sb = smoothstep(${MAT221.fold.seg[0].toFixed(3)}, ${MAT221.fold.seg[1].toFixed(3)}, bnoise3(vec3(f2Q.x * 19.0, f2Q.y * 19.0, floor(f2Cb) * 1.37) + 547.0));
            float f2S1 = mix(f2Sa, f2Sb, f2M);
            float f2S2 = smoothstep(0.42, 0.66, bnoise3(vec3(f2Q.x * 40.0, f2Q.y * 40.0, floor(f2C2) * 1.31) + 557.0));` : `
            float f2Wp = (bnoise3(vFurP * 14.0 + 517.0) - 0.5) * ${MAT221.face.wrinkle.warp.toFixed(3)} + (bnoise3(vFurP * 41.0 + 533.0) - 0.5) * 0.35;
            float f2C1 = vFurP.z * ${MAT221.face.wrinkle.freq[0].toFixed(1)} + f2Wp, f2C2 = vFurP.z * ${MAT221.face.wrinkle.freq[1].toFixed(1)} + f2Wp * 1.7 + 0.37;
            float f2G1 = 1.0 - smoothstep(${MAT221.face.wrinkle.width[0].toFixed(3)}, ${MAT221.face.wrinkle.width[1].toFixed(3)}, min(fract(f2C1), 1.0 - fract(f2C1)));
            float f2G2 = 1.0 - smoothstep(${MAT221.face.wrinkle.width[0].toFixed(3)}, ${(MAT221.face.wrinkle.width[1] * 0.8).toFixed(3)}, min(fract(f2C2), 1.0 - fract(f2C2)));
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(MAT221.face.wrinkle.leatherCol)} * (0.8 + 0.4 * bnoise3(vFurP * 18.0 + 571.0)), f2Lt * ${MAT221.face.wrinkle.leather.toFixed(3)});
            float f2S1 = smoothstep(0.3, 0.55, bnoise3(vec3(vFurP.x * 22.0, vFurP.y * 22.0, floor(f2C1) * 1.73) + 541.0));
            float f2S2 = smoothstep(0.42, 0.66, bnoise3(vec3(vFurP.x * 40.0, vFurP.y * 40.0, floor(f2C2) * 1.31) + 557.0));`}
            float f2K1 = 1.0 - smoothstep(0.6, 1.1, hpx * ${MAT221.face.wrinkle.freq[0].toFixed(1)});
            float f2K2 = 1.0 - smoothstep(0.6, 1.1, hpx * ${MAT221.face.wrinkle.freq[1].toFixed(1)});
            float f2Wr = mix(0.17, f2G1 * f2S1, f2K1) + 0.5 * mix(0.12, f2G2 * f2S2, f2K2); // (the faded means: groove share x segment share)
            diffuseColor.rgb *= (1.0 - f2Lt * ${(MAT221.face.wrinkle.dark * (MAT221.fold.on ? MAT221.fold.fade : 1)).toFixed(3)} * f2Wr) * (1.0 + f2Lt * ${MAT221.face.wrinkle.lightK.toFixed(3)} * f2K1 * f2S1 * (1.0 - f2G1));
            gBumpH -= f2Lt * ${(MAT221.face.wrinkle.bump * (MAT221.fold.on ? MAT221.fold.fade : 1) * BS).toFixed(5)} * (f2K1 * f2G1 * f2S1 + 0.5 * f2K2 * f2G2 * f2S2);
            f2Dbg.g = f2Lt * f2Wr;
          }
          // coarse face bristle: sparse stiff guard hairs lying back along the head's hair frame (one per cell, its own
          // lean), dark root, grizzled tip; fewer on the snout leather, none on the disc
          float f2BK = 1.0 - smoothstep(0.5, 0.95, hpx * ${MAT221.face.bristle.across.toFixed(1)});
          float f2BW = gF221 * f2BK * (1.0 - snoutK) * (1.0 - sn86Wall) * (1.0 - eyeSock) * mix(1.0, ${MAT221.face.bristle.snout.toFixed(3)}, sSkin);
          if (f2BW > 0.0) {
            vec4 f2Bl = coatLock(hsw, hAl, ${MAT221.face.bristle.across.toFixed(1)}, ${MAT221.face.bristle.along.toFixed(2)}, 2210.0);
            float f2By = f2Bl.y, f2Bx = f2Bl.x - 0.5 - ${MAT221.face.bristle.lean.toFixed(3)} * (f2Bl.z - 0.5) * f2By;
            float f2Hw = ${MAT221.face.bristle.w.toFixed(3)} * (1.0 - 0.75 * f2By), f2Aa = 0.5 * hpx * ${MAT221.face.bristle.across.toFixed(1)} + 1e-3;
            float f2Ln = step(${(1 - MAT221.face.bristle.keep).toFixed(3)}, f2Bl.w) * (1.0 - smoothstep(f2Hw - f2Aa, f2Hw + f2Aa, abs(f2Bx)))
                       * smoothstep(0.0, 0.1, f2By) * (1.0 - smoothstep(0.85, 1.0, f2By)) * f2BW;
            vec3 f2Bc = mix(diffuseColor.rgb * ${MAT221.face.bristle.root.toFixed(3)}, ${v3(MAT221.face.bristle.tipCol)}, smoothstep(0.35, 0.95, f2By) * ${MAT221.face.bristle.tip.toFixed(3)});
            diffuseColor.rgb = mix(diffuseColor.rgb, f2Bc, f2Ln);
            gBumpH += f2Ln * ${(MAT221.face.bristle.bump * BS).toFixed(5)} * (1.0 - 0.5 * f2By);
            f2Dbg.b = f2Ln;
          }
          float f2S = mix(1.0, uF221.z, gF221);
          gSheen *= f2S; gFuzz *= f2S; gTip *= f2S; gCoatTip *= f2S; gGlint *= f2S; gBrK *= f2S; gHnTr *= f2S;
        }
        if (uF221.w > 0.5) diffuseColor.rgb = f2Dbg * 0.5; // the face mask (r), wrinkles (g), bristles (b)` : ''}
        ${MAT221.on && TUSK223.on ? `if (uTk223b.w > 0.5) { // TUSK223 debug views (see boar221.js TUSK223.dbg), drawn as emission
          vec3 t3Dbg = uTk223b.w < 1.5 ? vec3(tM * (1.0 - gTk223L), gTk223L, gl_FrontFacing ? 0.0 : 1.0)
                     : uTk223b.w < 2.5 ? mix(vec3(0.03), vec3(step(0.5, fract(tAlong * 12.0)), tAlong, 0.15), gTk223)
                     : uTk223b.w < 3.5 ? mix(vec3(0.03), vec3(0.5 + 0.5 * tkCS, 0.0), gTk223)
                     : uTk223b.w > 5.5 ? tM * vec3(1.0 - smoothstep(1.0, 2.5, gTk223Q2), smoothstep(1.4, 2.2, gTk223Q), 0.3) + (gl_FrontFacing ? vec3(0.0) : vec3(0.0, 0.0, 1.0))
                     : uTk223b.w > 4.5 ? vec3(step(dot(normalize(vNormal), normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)))), 0.0), 0.6 * tM, gl_FrontFacing ? 0.0 : 1.0)
                     : tM * (gTk223Q < 1.0 ? vec3(0.0, 1.0, 0.0) : gTk223Q < 1.4 ? vec3(0.8, 1.0, 0.0) : gTk223Q < 2.0 ? vec3(1.0, 0.5, 0.0) : gTk223Q < 3.0 ? vec3(1.0, 0.0, 0.0) : vec3(1.0, 0.0, 1.0)) + (gl_FrontFacing ? vec3(0.0) : vec3(0.0, 0.0, 1.0));
          diffuseColor.rgb = vec3(0.0); totalEmissiveRadiance = t3Dbg * 0.6;
        }` : ''}
        if (uBView > 0.5 && uBView < 1.5) diffuseColor.rgb = vec3(wlC * (1.0 - 0.6 * wlDry), gRainK * furO, max(gDrop * 4.0, wlCrK));
        if (uBView > 1.5 && uBView < 2.5) diffuseColor.rgb = vec3(brW * brMask / ${BR_MASK_MEAN.toFixed(4)} * 0.25, brCrest * brW * 0.25, gEnam * 0.5);
        if (uBView > 2.5 && uBView < 3.5) diffuseColor.rgb = vec3(f59Ear + 0.5 * e59Moist, max(n59Lip, w59 * 4.0), max(0.3 * f59 * snoutK, n59Wr)) * 0.5; // big pass 59 masks
        if (uBView > 3.5 && uBView < 4.5) diffuseColor.rgb = vec3(sn86Wall, n86, max(t86T, 0.5 * t86L)) * 0.5; // big pass 86 masks
        if (uBView > 4.5) diffuseColor.rgb = vec3(ivory, pqK, ember) * 0.5; // BOAR220 paint masks`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.95, fur);
        roughnessFactor = mix(roughnessFactor, 0.86 + 0.12 * hGap - ${FUR.lockGloss.toFixed(3)} * gCrest / max(furO, 1e-3), furO); // guard strands and lock crests glossier than the underfur
        roughnessFactor = mix(roughnessFactor, max(roughnessFactor, ${FUR.coatRoughMin.toFixed(3)}), furO * (1.0 - snoutK)); // (fur pass, 11:40: coat floor; was ~0.6 on crests)
        roughnessFactor = mix(roughnessFactor, 0.3, ivory);
        // big pass 29 rain (see COAT_WET.wetRough): water on the coat; the back's top faces gloss up, broken by the wet
        // spikes (gWetLock), the rest of the coat a little glossier
        float wxFur = gRainK * furO * (1.0 - gMud) * (1.0 - snoutK);
        gWetBack = wxFur * smoothstep(${COAT_WET.wetBackY[0].toFixed(3)}, ${COAT_WET.wetBackY[1].toFixed(3)}, hny) * mix(${COAT_WET.wetLockFloor.toFixed(3)}, 1.0, gWetLock);
        roughnessFactor = mix(roughnessFactor, max(roughnessFactor - ${COAT_WET.wetRoughAll.toFixed(3)}, 0.3), wxFur);
        roughnessFactor = mix(roughnessFactor, ${COAT_WET.wetRough.toFixed(3)}, gWetBack);
        gWet += gWetBack * ${COAT_WET.wetGlint.toFixed(3)};
        // tusk (see FUR.tuskRough): matte stained root, satin mid, wet gum band, matte dirt, glossy wear bevel
        float tRgh = mix(${FUR.tuskRough.toFixed(3)}, ${FUR.tuskRoughRoot.toFixed(3)}, tRoot);
        tRgh = mix(tRgh, 0.35, tGum);
        tRgh = mix(tRgh, 0.92, tDirt);
        tRgh = mix(tRgh, ${FUR.tuskTipRough.toFixed(3)}, smoothstep(0.6, 0.9, tAlong) * tFrameOn * (1.0 - tDirt)); // wet glossy tip (see FUR.tuskTipRough)
        tRgh = mix(tRgh, ${FUR.tuskRoughBevel.toFixed(3)}, tBev);
        tRgh = clamp(tRgh + (0.5 - tgN) * ${(2 * FUR.tuskGrainRough).toFixed(3)} * (1.0 - tBev), 0.15, 1.0); // v35 grain breaks the highlight
        tRgh = mix(tRgh, tkRgh, tkOn); // v43 (see TUSK)
        tRgh = clamp(tRgh + trLine * ${(TUSK.ringRough / Math.max(TUSK.ringDark, 1e-3)).toFixed(3)}, 0.12, 1.0); // pass 29 growth rings a little duller
        tRgh = mix(tRgh, min(tRgh, ${TUSK.wetRough.toFixed(3)}), uBWet * (1.0 - 0.5 * tDirt)); // pass 29 rain: wet ivory
        // big pass 84 (see TUSK84): polished ivory, matte stained base, wet gum, duller in the growth lines; the
        // sheen weight and its lobe exponent (from the roughness, lowered by the normal's change a pixel)
        if (uTk84.x > 0.5) {
          float r84 = mix(${TUSK84.rough.toFixed(3)}, ${TUSK84.roughTip.toFixed(3)}, smoothstep(${TUSK84.tipT.toFixed(3)}, 1.0, tAlong));
          r84 = mix(r84, ${TUSK84.roughStain.toFixed(3)}, tk84St * 0.8);
          r84 = mix(r84, ${TUSK84.roughGum.toFixed(3)}, 1.0 - smoothstep(0.0, ${TUSK84.gumT.toFixed(3)}, tAlong));
          r84 = mix(r84, 0.9, tDirt) + (tk84Ln - 0.2) * ${TUSK84.lineRough.toFixed(3)};
          r84 = mix(r84, min(r84, ${TUSK.wetRough.toFixed(3)}), uBWet * (1.0 - 0.5 * tDirt));
          tRgh = mix(tRgh, clamp(r84, 0.12, 1.0), tFrameOn);
          float a84 = tRgh * tRgh;
          gTk84Exp = 1.0 / (1.0 / clamp(2.0 / (a84 * a84) - 2.0, 4.0, ${TUSK84.expMax.toFixed(1)}) + ${TUSK84.aa.toFixed(3)} * enDn * enDn);
          gTk84 = tuskK * tFrameOn * (1.0 - 0.8 * tDirt) * (1.0 - ${TUSK84.stainSheen.toFixed(3)} * tk84St) * (1.0 - 0.5 * tFar)
                * (1.0 + ${TUSK84.saliva.toFixed(3)} * (1.0 - smoothstep(0.05, 0.3, tAlong)));
          gTk84R = tRgh;
        }
        roughnessFactor = mix(roughnessFactor, tRgh, tuskK); // (0.15 mirrored the grey sky: blue-white chrome tusks at 4-5 m)
        ${MAT221.on && TUSK223.on ? `// TUSK223 (see boar221.js TUSK223): wet at the lip -> dry dusty shaft, a small polished facet at the very tip;
        // the sheen lobes follow it; warmth through the ivory from the lip to the tip
        float t3Lip = 1.0 - smoothstep(${TUSK223.wetT[0].toFixed(3)}, ${TUSK223.wetT[1].toFixed(3)}, tAlong);
        float t3Pol = smoothstep(${TUSK223.polish[0].toFixed(3)}, ${TUSK223.polish[1].toFixed(3)}, tAlong) * (0.4 + 0.6 * tBev);
        float t3Rg = mix(${TUSK223.wet[1].toFixed(3)}, ${TUSK223.wet[0].toFixed(3)}, t3Lip);
        t3Rg = mix(t3Rg, ${TUSK223.polishRough.toFixed(3)}, t3Pol);
        t3Rg = mix(t3Rg, min(t3Rg, ${TUSK.wetRough.toFixed(3)}), uBWet);
        t3Rg = mix(t3Rg, ${TUSK223.flap.rough.toFixed(3)}, gTk223L);
        roughnessFactor = mix(roughnessFactor, t3Rg, tuskK * gTk223);
        float t3Sh = mix(${TUSK223.sheen[0].toFixed(3)}, ${TUSK223.sheen[1].toFixed(3)}, max(t3Lip, t3Pol)) * (1.0 - gTk223L);
        float t3A = t3Rg * t3Rg;
        gTk84Exp = mix(gTk84Exp, 1.0 / (1.0 / clamp(2.0 / (t3A * t3A) - 2.0, 4.0, ${TUSK84.expMax.toFixed(1)}) + ${TUSK84.aa.toFixed(3)} * enDn * enDn), gTk223);
        gTk84 *= mix(1.0, t3Sh, gTk223);
        gTk84R = mix(gTk84R, t3Rg, gTk223);
        gEnam *= mix(1.0, t3Sh, gTk223);
        gTrans = mix(gTrans, tuskK * (1.0 - 0.5 * tFar) * uTk223b.z * (0.6 + 0.4 * smoothstep(0.1, 0.5, tAlong)) * (1.0 - gTk223L), gTk223);
        gTkSss = mix(gTkSss, tuskK * (1.0 - gTk223L), gTk223);` : ''}
        roughnessFactor = mix(roughnessFactor, ${FUR.snoutRough.toFixed(3)}, max(snoutK, sSkin) * (1.0 - tuskK)); // moist nose leather, soft sheen (0.34 mirrored the sky as a white streak)
        roughnessFactor = mix(roughnessFactor, ${FUR.noseRough.toFixed(3)} + 0.12 * (0.5 - npS), snoutK * (1.0 - tuskK)); // wet nose disc (see FUR.noseRough), varied by the pores
        roughnessFactor = mix(roughnessFactor, 0.92, nostril); // v37 nostrils: dull holes
        roughnessFactor = mix(roughnessFactor, ${EYE.ballRough.toFixed(3)}, eyeBall); // v37 wet eyeball
        // big pass 59 (see FACE59): wet film round the eye, closed eye matte, wetter disc (pores / groove break it,
        // panting glossier), moist lips, duller wrinkle grooves
        roughnessFactor = mix(roughnessFactor, mix(${FACE59.moistRough.toFixed(3)}, 0.5, sn86), e59Moist * f59Life);
        roughnessFactor = mix(roughnessFactor, 0.95, e59Shut);
        roughnessFactor = mix(roughnessFactor, ${FACE59.noseRough.toFixed(3)} + 0.14 * (0.5 - npS) + 0.3 * n59G - ${FACE59.pantRough.toFixed(3)} * f59Pant, n59Disc * (1.0 - nostril));
        roughnessFactor = mix(roughnessFactor, ${FACE59.lipRough.toFixed(3)} - 0.08 * f59Pant, n59Lip);
        roughnessFactor = min(roughnessFactor + 0.12 * n59Wr, 1.0);
        // big pass 86 (see SNOUT86): a broad wet disc (pores only nudge it; widened by the normal's change a pixel, no
        // sparkle), dull nostril walls, dull stained teeth, a wet lip line
        roughnessFactor = mix(roughnessFactor, max(${SNOUT86.noseRough.toFixed(3)} + 0.1 * (0.5 - npS) - ${FACE59.pantRough.toFixed(3)} * f59Pant, min(0.75, ${SNOUT86.noseRough.toFixed(3)} + 2.0 * enDn)), n86);
        roughnessFactor = mix(roughnessFactor, 0.92, sn86Wall);
        roughnessFactor = mix(roughnessFactor, ${SNOUT86.toothRough.toFixed(3)}, t86T);
        roughnessFactor = mix(roughnessFactor, ${SNOUT86.lipRough.toFixed(3)}, t86L);
        roughnessFactor = mix(roughnessFactor, 0.6, ember);
        roughnessFactor = mix(roughnessFactor, ${PAINTED_QUILL.rough.toFixed(3)}, pqK); // v39 painted quills: dry keratin
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.32), pqK * uBWet); // pass 29: wet keratin in rain
        // v40 hoof horn (see HOOF.rough): damp dull gloss, the growth lines break the highlight, the worn rim a bit duller
        roughnessFactor = mix(roughnessFactor, ${HOOF.rough.toFixed(3)} + 0.16 * (0.5 - hfL) + 0.12 * hfRim, hoofK);
        // big pass 59 (see FACE59): caked mud matte, worn toe a little polished, clean horn wet in rain
        roughnessFactor = mix(roughnessFactor, ${FACE59.toeRough.toFixed(3)}, hoofK * h59Toe);
        roughnessFactor = mix(roughnessFactor, ${FACE59.cakeRough.toFixed(3)}, hoofK * h59Cake);
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${FACE59.hoofWetRough.toFixed(3)}), hoofK * uFace59.x * uBWet * (1.0 - h59Cake));
        gWet += hoofK * uFace59.x * (uBWet * ${FACE59.hoofWetGlint.toFixed(3)} * (1.0 - h59Cake) + 0.08 * h59Toe);
        // v40 mud (see MUD): dry crust matte, wet mud a soft gloss
        roughnessFactor = mix(roughnessFactor, mix(${MUD.dryRough.toFixed(3)}, ${MUD.wetRough.toFixed(3)}, mudWet), gMud);
        // big pass 29 wallow mud (see COAT_WET.mudFreshRough): fresh a wet gloss, crust bone dry, the cracks a bit damp
        roughnessFactor = mix(roughnessFactor, mix(${COAT_WET.mudFreshRough.toFixed(3)}, ${COAT_WET.mudCrustRough.toFixed(3)}, wlDry), wlC);
        // big pass 32 cuts (see WOUNDS.roughFresh): wet fresh flesh and blood-matted fur, drying duller
        roughnessFactor = mix(roughnessFactor, mix(${WOUNDS.roughOld.toFixed(3)}, ${WOUNDS.roughFresh.toFixed(3)}, wFr), wCore);
        roughnessFactor = mix(roughnessFactor, ${SCAR106.rough.toFixed(3)}, s6R); // big pass 106 (see SCAR106): healed skin
        roughnessFactor = mix(roughnessFactor, mix(${WOUNDS.matRoughOld.toFixed(3)}, ${WOUNDS.matRoughFresh.toFixed(3)}, wFr), wMat * 0.85);`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        // (see FUR.furSpec) the GGX lobe of a rough dielectric (F0 0.04, F90 1) is a grey sheen of about the same size
        // as the light from a 0.05 albedo, and it ignores the albedo: on dark fur it set the value. Fur scatters
        // most of it into the dark hair, so F0 and F90 are cut on the fur (not the tusks, snout or quills).
        float gSpecK = mix(1.0, ${FUR.furSpec.toFixed(3)}, fur * (1.0 - tuskK) * (1.0 - max(snoutK, sSkin)));
        gSpecK *= mix(1.0, ${FUR.snoutSpec.toFixed(3)}, sSkin * (1.0 - snoutK) * (1.0 - tuskK)); // v37 matte snout skin (see FUR.snoutSpec)
        gSpecK *= 1.0 - 0.9 * nostril;
        gSpecK = mix(gSpecK, 1.0, max(hoofK * (1.0 - gMud), gMud * mudWet)); // v40 horn and wet mud keep a plain dielectric gloss
        gSpecK *= 1.0 - 0.8 * gMud * (1.0 - mudWet); // dry mud: no grey sheen
        gSpecK = mix(gSpecK, 1.0, gWetBack * ${COAT_WET.wetSpec.toFixed(3)}); // pass 29: a water film on the wet back reflects as water
        gSpecK = mix(gSpecK, 1.0, max(wCore, wMat * wFr * 0.7)); // pass 32: blood on the cut reflects as a liquid (see WOUNDS)
        gSpecK = mix(gSpecK, 1.0, max(n59Lip, e59Moist * f59Life * (1.0 - ${SNOUT86.lidGloss.toFixed(3)} * sn86))); // pass 59: moist lips and the film round the eye (see FACE59; 86: less on the film)
        gSpecK *= 1.0 - 0.8 * hoofK * h59Cake; // pass 59: caked dry mud on the hoof top
        gSpecK *= mix(1.0, ${SNOUT86.skinSpec.toFixed(3)}, sn86 * sSkin * (1.0 - snoutK) * (1.0 - tuskK)); // pass 86: bristled snout skin
        gSpecK *= 1.0 - 0.9 * sn86Wall;
        gSpecK = mix(gSpecK, ${SNOUT86.toothSpec.toFixed(3)}, t86T);
        gSpecK = mix(gSpecK, 1.0, t86L);
        material.specularColor *= gSpecK;
        material.specularF90 *= gSpecK;`)
      .replace('#include <normal_fragment_maps>', `// fur shades on the rebuilt smooth normal (see FUR.smoothN): no facet steps; the painted bump and the hair
        // relief still go on top. Tusks, eyes and hooves (furO 0) keep their own normals and hard edges.
        normal = normalize(mix(normal, normalize(vSmoothN) * faceDirection, max(furO * ${FUR.smoothN.toFixed(3)}, hoofK * 0.5))); // v40: horn facets half smoothed
        vec3 gPreBump = normal;
        gWrapN = normal; // the wraps read the unbumped smooth normal
        #include <normal_fragment_maps>
        ${MAT221.on ? 'gF221N = normal; // MAT221: the Meshy normal map (+ the painted relief) as it is, for the face (below)' : ''}
        // mane: undo most of the painted (albedo) bump, which drew the plate edges, then pull the facets toward
        // the smooth ellipsoid normal so neighbouring plates shade alike (see FUR.maneSmooth)
        normal = normalize(mix(normal, gPreBump, vManeK * fur * ${FUR.maneUnbump.toFixed(3)}));
        // big pass 103 (see COAT103.unbump): the painted brush swirls of the colour map are not relief on the coat
        // (tusks, hooves, mud crust and cuts keep it)
        normal = normalize(mix(normal, gPreBump, gC103 * furO * (1.0 - hoofK) * ${COAT103.unbump.toFixed(3)}));
        // v29: the target is half the rebuilt smooth normal, half the ellipsoid (the ellipsoid alone ignored the crest's shape)
        normal = normalize(mix(normal, normalize(normalize(vSmoothN) + normalize(vManeN)) * faceDirection, vManeK * fur * ${FUR.maneSmooth.toFixed(3)}));
        gWrapN = normalize(mix(gWrapN, normal, vManeK * fur)); // the mane wrap / carry read this smooth normal
        // v42 head / neck / mane zone (see HEAD_FUR.smooth): painted bump undone, the normal pulled to the smooth
        // vertex normal blended with the ellipsoid normal (position based, so the plates no longer step); the hair
        // relief (gBumpH, footprint-faded) still goes on below
        vec3 hnTgt = normalize(mix(normalize(vSmoothN), normalize(vManeN), ${HEAD_FUR.ell.toFixed(3)})) * faceDirection;
        normal = normalize(mix(normal, gPreBump, gHnK * ${HEAD_FUR.unbump.toFixed(3)}));
        normal = normalize(mix(normal, hnTgt, gHnK * ${HEAD_FUR.smooth.toFixed(3)}));
        gWrapN = normalize(mix(gWrapN, hnTgt, gHnK));
        // tusk wear bevel: flatten toward the facet direction so it catches the light as one flat plane with a crisp edge
        normal = normalize(mix(normal, normalize(vTuskBev) * faceDirection, tuskK * tBev * 0.7));
        ${MAT221.on && TUSK223.on ? `// TUSK223 (see TUSK223.round): the measured tusk shades mostly on its welded smooth vertex normal (the low-poly
        // shell's own normals and its normal map drew flat facets); not on the wear bevel or the tip cap; all of it on the lip flaps
        normal = normalize(mix(normal, normalize(vSmoothN) * faceDirection, gTk223 * tuskK * max(${TUSK223.round.toFixed(3)} * (1.0 - tBev) * (1.0 - smoothstep(0.88, 0.99, tAlong)), gTk223L)));` : ''}
        ${MAT221.on ? 'normal = normalize(mix(normal, gF221N, gF221 * uF221.y)); // MAT221 (see boar221.js): the face keeps the Meshy relief (the wrinkle / bristle relief goes on below)' : ''}
        #ifdef USE_BUMPMAP
          // lock relief (gBumpH, model m x BS) on top of the painted bump; fades with the locks by pixel footprint.
          // big pass 43 (see RELIEF43): a true slope = height change a pixel / (BS x model metres a pixel on that axis),
          // x coat or hard-part scale, less on the mane band, faded on hpx, clamped; uBRel.x 0 ('norelief43') is the
          // old metre derivative (no visible relief)
          vec2 rlD43 = vec2(dFdx(gBumpH), dFdy(gBumpH));
          vec2 rlPx43 = max(vec2(length(dFdx(vFurP)), length(dFdy(vFurP))) * ${BS.toFixed(4)}, vec2(1e-5));
          float rlHard43 = clamp(max(max(tuskK, hoofK), max(gMud, max(wCore, wLip))), 0.0, 1.0);
          float rlK43 = mix(uBRel.y * mix(1.0, ${RELIEF43.maneKeep.toFixed(3)}, vManeK * fur), uBRel.z, rlHard43)
                      * (1.0 - smoothstep(${RELIEF43.fade[0].toFixed(4)}, ${RELIEF43.fade[1].toFixed(4)}, hpx));
          vec2 rlS43 = rlD43 / rlPx43 * rlK43;
          rlS43 *= min(1.0, mix(${RELIEF43.capFur.toFixed(3)}, ${RELIEF43.capHard.toFixed(3)}, rlHard43) / max(length(rlS43), 1e-5));
          // pass 126 (see FUR126.tuskWeave): the tusks' ring relief is a slope from screen derivatives of rings that are
          // 1-3 px apart at 3-5 m: a 2 x 2 px checker, the diagonal weave on the shaded tusk faces (measured: gone with
          // the relief off, not in the albedo). The relief gives way by footprint (close-ups keep it; the rings stay
          // in the colour and the roughness).
          rlS43 *= 1.0 - tuskK * uF126d.z * smoothstep(${FUR126.tuskPx[0].toFixed(4)}, ${FUR126.tuskPx[1].toFixed(4)}, hpx);
          normal = perturbNormalArb(-vViewPosition, normal, uBRel.x > 0.5 ? rlS43 : rlD43, faceDirection);
        #endif
        { // v43 coat / mud clump relief (see COAT.tilt1): the normal turned across / along the flow per lock, in view
          // space from the flow varying; not on tusks, painted quills, eyes, the v42 head zone (mostly) or bare horn
          float ctM = (1.0 - tuskK) * (1.0 - pqK) * (1.0 - eyeBall) * (1.0 - eyeSock) * (1.0 - 0.6 * gHnK) * (1.0 - hoofK * (1.0 - gMud));
          vec3 ctT = vHairT - normal * dot(normal, vHairT);
          if (ctM * (abs(gCtX) + abs(gCtY)) > 0.0 && dot(ctT, ctT) > 1e-8) {
            ctT = normalize(ctT);
            normal = normalize(normal + (cross(normal, ctT) * gCtX + ctT * gCtY) * ctM);
          }
        }
        normal = normalize(mix(normal, normalize(vEyeV), eyeBall)); // v37 domed eyeball (see EYE.dome)
        { // big pass 41 strand tangent (see BRISTLE): the flow laid into the final shading normal (it follows the lock
          // relief), lifted off the skin toward each lock's root and jittered per strand
          vec3 brT0 = vHairT - normal * dot(normal, vHairT);
          brT0 = dot(brT0, brT0) > 1e-8 ? normalize(brT0) : normalize(cross(normal, vec3(1.0, 0.0, 0.0)) + 1e-4);
          gBrT = normalize(brT0 + normal * (gBrTilt + gBrJit));
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float brim = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float brim3 = brim * brim * brim;
        // mane outline: the gaps and roots go dark at grazing angles while the pale tips keep (and below take the
        // rim) light, so the edge reads as ragged bristle rather than a hard plate edge (see FUR.maneGraze)
        // rFar: the boar is getting small on screen (~8 m -> ~14 m); the outline then needs light, not dark
        float rFar = smoothstep(0.008, 0.022, hpx);
        float mGraze = gMane * smoothstep(0.5, 0.95, brim) * ${FUR.maneGraze.toFixed(3)} * (1.0 - clamp(gTip * 1.5, 0.0, 1.0)) * (1.0 - rFar);
        reflectedLight.directDiffuse *= 1.0 - mGraze;
        // big pass 115 (see HIDE115.shadeKeep): does the sun reach the boar's surroundings? The shadow map asked
        // envReach m toward the sun from this fragment (same shadow-map texel, nearer the light: past the boar's own
        // body). The sun terms below that skip the shadow map keep only uH115a.y of themselves where it does not.
        float h5Car = 1.0;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
          if (uH115a.x > 0.5 && receiveShadow) {
            DirectionalLightShadow h5Sh = directionalLightShadows[0];
            h5Car = h115Keep(directionalLights[0].color, uH115c.y, uH115a.y, getShadow(directionalShadowMap[0], h5Sh.shadowMapSize, h5Sh.shadowIntensity, ${(-HIDE115.envReach / 130).toFixed(5)}, h5Sh.shadowRadius, vDirectionalShadowCoord[0]));
          }
        #endif
        // pass 130 (see DUSK130): how much of a dusk sun this is (0 clear / rain), the share the toward-the-sun terms keep,
        // and the turn of the real smooth surface per pixel (outside any branch: a screen derivative)
        float d30Dk = 0.0;
        float d30D = fwidth(dot(gPreBump, normalize(vViewPosition)));
        #if NUM_DIR_LIGHTS > 0
          if (uH115c.z > 0.5) {
            vec3 d30Sc = directionalLights[0].color;
            float d30Mx = max(d30Sc.r, max(d30Sc.g, d30Sc.b)), d30Mn = min(d30Sc.r, min(d30Sc.g, d30Sc.b));
            d30Dk = smoothstep(${BRISTLE122.rimSat[0].toFixed(3)}, ${BRISTLE122.rimSat[1].toFixed(3)}, 1.0 - d30Mn / max(d30Mx, 1e-4));
          }
        #endif
        float d30Bk = mix(1.0, uH115c.w, d30Dk);
        // ... and the carried (unshadowed) sun terms, only as the lens turns toward that sun: the side it sees is the boar's own shade
        float d30Cr = 1.0;
        #if NUM_DIR_LIGHTS > 0
          d30Cr = mix(1.0, uH115c.w, d30Dk * smoothstep(0.1, 0.7, dot(-normalize(vViewPosition), directionalLights[0].direction)));
        #endif
        #if NUM_DIR_LIGHTS > 0
          // mane carried sun (see FUR.maneCarry): wrapped on the smooth normal and not masked by the shadow map, so
          // the plates' hard shadows on each other soften instead of drawing light/dark steps
          float mcNL = clamp((dot(gWrapN, directionalLights[0].direction) + 0.4) / 1.4, 0.0, 1.0);
          reflectedLight.directDiffuse += gMane * BRDF_Lambert(diffuseColor.rgb) * directionalLights[0].color * mcNL * ${FUR.maneCarry.toFixed(3)} * h5Car * d30Cr;
        #endif
        reflectedLight.indirectDiffuse *= (1.0 - mGraze * 0.6) * (1.0 - gRoot);
        vec3 bwn = inverseTransformDirection(normal, viewMatrix);
        // sky on the outline bristle: hemisphere sky colour (not shadowed, so it holds in shade), brighter on
        // the pale tips and on faces turned up, and only partly tinted by the fur so it is not a red halo
        #if NUM_HEMI_LIGHTS > 0
          vec3 bSky = hemisphereLights[0].skyColor;
        #else
          vec3 bSky = vec3(0.8);
        #endif
        reflectedLight.indirectDiffuse += fur * bSky * (diffuseColor.rgb * 1.2 + ${v3(FUR.rimLift)}) /* FUR.rimLift; 0.040: a grey-beige outline on the darker hide */ * brim3 * (0.7 * (1.0 - 0.4 * gMane) + 0.6 * gTip * (1.0 + 0.3 * gMane)) /* mane tip boost 1.0 -> 0.3: pale halos head-on */ * (0.55 + 0.45 * clamp(bwn.y, 0.0, 1.0)) * ${FUR.rim.toFixed(3)};
        // at range a wider (brim^2), brighter, less fur-tinted sky outline so the silhouette cuts from dark trunks (see FUR.rimFar)
        if (eyeBall > 0.0) { // v37 sky catchlight on the domed eyeball (see EYE.catchI): a small sharp point, also in shade
          vec3 eR = reflect(-normalize(vViewPosition), normal);
          vec3 eUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          float eCt = dot(eR, eUp);
          // big pass 59 (see FACE59.catchPow): tighter and capped, gone as the eye closes; the v37 lobe when off
          vec3 eCv = f59 > 0.5 ? min(bSky * pow(max(eCt, 0.0), ${FACE59.catchPow.toFixed(1)}) * ${FACE59.catchI.toFixed(3)}, vec3(${FACE59.catchMax.toFixed(3)})) * f59Life
                               : bSky * pow(max(eCt, 0.0), ${EYE.catchPow.toFixed(1)}) * ${EYE.catchI.toFixed(3)};
          reflectedLight.indirectSpecular += eyeBall * mix(eCv, vec3(dot(eCv, vec3(0.3, 0.59, 0.11))) * ${v3(SNOUT86.skyTint)}, sn86); // (86: neutral)
        }
        if (gNose59 > 0.0) { // big pass 59 (see FACE59.noseSky): the sky in the wet nose disc, also in shade
          vec3 nR59 = reflect(-normalize(vViewPosition), normal);
          vec3 nUp59 = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          vec3 nSk86 = mix(bSky, vec3(dot(bSky, vec3(0.3, 0.59, 0.11))) * ${v3(SNOUT86.skyTint)}, sn86); // (86: the sky's value, not its blue)
          reflectedLight.indirectSpecular += gNose59 * nSk86 * (0.04 + pow(max(dot(nR59, nUp59), 0.0), ${FACE59.noseSkyPow.toFixed(1)})) * ${FACE59.noseSky.toFixed(3)};
        }
        #if NUM_DIR_LIGHTS > 0
          if (gEar59 > 0.0) { // big pass 59 (see FACE59.earTrans): pinkish sun through the thin ears when the sun is behind
            // them (unshadowed, like the backlit coat tips), strongest on the side turned away from the sun
            vec3 eaL59 = directionalLights[0].direction;
            float eaBk59 = pow(max(dot(-normalize(vViewPosition), eaL59), 0.0), ${FACE59.earPow.toFixed(1)});
            float eaNL59 = dot(gWrapN, eaL59);
            reflectedLight.directDiffuse += gEar59 * ${v3(FACE59.earCol)} * directionalLights[0].color * eaBk59 * (0.35 + 0.65 * clamp(0.2 - eaNL59, 0.0, 1.0)) * h5Car;
          }
        #endif
        // big pass 29 rain (see COAT_WET.wetSheen / dropSky): the overcast sky in the water on the back (more at grazing
        // angles, on faces turned up), and a small sky catchlight in each drop; both hold in shade
        reflectedLight.indirectSpecular += bSky * gWetBack * (0.04 + 0.6 * brim3 * brim) * clamp(bwn.y + 0.2, 0.0, 1.0) * ${COAT_WET.wetSheen.toFixed(3)};
        reflectedLight.indirectSpecular += bSky * gDrop * gF6Drop * (0.4 + 0.6 * clamp(dot(gDropN, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0)) * ${COAT_WET.dropSky.toFixed(3)};
        if (gBrK > 0.0 && uBRel.w > 0.0) { // big pass 43 sky strand sheen (see RELIEF43.sky): a wide strand lobe toward the
          // sky on the per-strand tangent and gloss mask (gBrT, gBrK), so the coat flow reads in shade; not shadowed by
          // the sun's map, weighted to faces that see the sky (smooth normal), warm-neutral at the sky's value
          #if NUM_HEMI_LIGHTS > 0
            vec3 skD43 = normalize(hemisphereLights[0].direction);
          #else
            vec3 skD43 = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          #endif
          vec3 skH43 = normalize(skD43 + geometryViewDir);
          float skC43 = dot(normalize(gBrT + geometryNormal * ${BRISTLE.rShift.toFixed(3)}), skH43);
          float skL43 = pow(max(1.0 - skC43 * skC43, 0.0), 0.5 * min(gBrExp, ${RELIEF43.skyExp.toFixed(1)}));
          float skSee43 = smoothstep(${RELIEF43.skySee[0].toFixed(3)}, ${RELIEF43.skySee[1].toFixed(3)}, dot(gWrapN, skD43));
          vec3 skHue43 = gBrTT / ${BRISTLE.tt.toFixed(3)};
          vec3 skCol43 = vec3(dot(bSky, vec3(0.3, 0.59, 0.11))) * mix(${v3(BRISTLE.rCol)}, skHue43, ${RELIEF43.skyTint.toFixed(3)});
          reflectedLight.indirectSpecular += skCol43 * gBrK * uBRel.w * skL43 * skSee43 * smoothstep(0.0, 0.25, dot(geometryNormal, geometryViewDir));
        }
        reflectedLight.indirectDiffuse += fur * rFar * bSky * (diffuseColor.rgb * 1.2 + vec3(0.02, 0.016, 0.012)) * brim * brim * (0.6 + 0.4 * clamp(bwn.y, 0.0, 1.0)) * ${FUR.rimFar.toFixed(3)};
        // (fur pass, 11:40) lighter bristle tips at grazing angles on the back and neck (see FUR.tipRim), sky lit
        reflectedLight.indirectDiffuse += cK * cBack * bSky * ${v3(FUR.tipRimCol)} * (brim3 * brim) * mix(0.6, 0.3 + 1.4 * csTip * csN, csK) * ${FUR.tipRim.toFixed(3)};
        // v36 silhouette fuzz (see FUR.fuzz): sky light on the outline bristle, on the smooth normal (no bump sparkle),
        // broken per strand; a soft sheen-like lift, not a lit outline
        float fzB = cFzB * cFzB; fzB *= fzB;
        reflectedLight.indirectDiffuse += furO * (1.0 - snoutK) * (1.0 - gMud) * (1.0 - 0.5 * gMane) * fzB * gFuzz * bSky * (diffuseColor.rgb + ${v3(FUR.fuzzCol)}) * ${FUR.fuzz.toFixed(3)};
        { // underside / chest fill and grazing sheen (see FUR_UNDER); unshadowed hemisphere light, x albedo
          #if NUM_HEMI_LIGHTS > 0
            vec3 uGnd = hemisphereLights[0].groundColor;
          #else
            vec3 uGnd = vec3(0.3);
          #endif
          vec3 uLight = mix(bSky, uGnd, uDown);
          float uLock = clamp(0.6 + 1.2 * bdS + gTip, 0.2, 2.0); // the coat bands and tips carry the sheen
          reflectedLight.indirectDiffuse += uK * diffuseColor.rgb * uLight * ${FUR_UNDER.fill.toFixed(3)};
          reflectedLight.indirectDiffuse += uK * (diffuseColor.rgb * 1.5 + ${v3(FUR_UNDER.sheenCol)}) * uLight * brim * brim * uLock * ${FUR_UNDER.sheen.toFixed(3)};
        }
        #if NUM_DIR_LIGHTS > 0
          reflectedLight.directDiffuse += fur * diffuseColor.rgb * directionalLights[0].color * (brim3 * ${FUR.sunRim.toFixed(3)}) * mix(1.0, gFuzz, 0.7 * furO) * h5Car * d30Cr; // v36 broken per strand; (0.6 lit the hide into a red halo)
          // carried light: ~0.06 x sun on the lit back (the old flat 0.05; 0.12 everywhere washed it pale),
          // up to 0.14 x sun on faces turned fully away, not masked by the cast shadow
          float bndl = clamp(dot(normal, directionalLights[0].direction), 0.0, 1.0);
          // (0.06 + 0.08 away from the sun gave the whole face ~40% of full sun with no shading: seen head-on
          // with the sun behind it, the charging boar read as a pale beige clay figure)
          reflectedLight.directDiffuse += fur * furFill * directionalLights[0].color * (0.035 + 0.025 * (1.0 - bndl)) * h5Car * d30Cr;
          // backlight: with the sun behind the boar it read as a flat black cut-out. The outline bristles let
          // the sun through, so a warm halo runs along the back, the ears and the snout only when the camera
          // looks toward the sun, brightest on the pale tips
          // (^3 already lit the head-on mane half-way to the sun, so the boar's face and mane read pale tan)
          float bBack = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0), 8.0);
          reflectedLight.directDiffuse += fur * vec3(0.62, 0.46, 0.30) * directionalLights[0].color * bBack * brim * brim * (0.55 * (1.0 - 0.5 * gMane) + 0.6 * gTip * (1.0 + 0.4 * gMane)) * 0.9 * h5Car * d30Bk; // mane: the rim sits on the split tips (boost 1.2 -> 0.4: pale halos)
          // v43 (see COAT.backlit): sun through the coat lock tips toward the sun (wider than bBack, on the tips only)
          reflectedLight.directDiffuse += gCoatTip * ${v3(COAT.backCol)} * directionalLights[0].color * sqrt(bBack) * (0.35 + 0.65 * brim * brim) * ${COAT.backlit.toFixed(3)} * h5Car * d30Bk;
          // big pass 122 (see BRISTLE122.rim): the dusk outline. Under the saturated low sun only, a thin amber line on
          // the outline bristle of the sun side and the crest (smooth normal), held in the trees' shade, broken per
          // strand: the lowered or lifted head parts from dark trunks. Outline only (brim^rimPow): no wash on the coat.
          float b27D = fwidth(dot(gPreBump, normalize(vViewPosition))); // pass 127 (see FUR127; outside the branch: a screen derivative)
          if (uB122.x > 0.5 && uB122.z > 0.0 && fur > 0.0) {
            vec3 b22Sc = directionalLights[0].color;
            float b22Mx = max(b22Sc.r, max(b22Sc.g, b22Sc.b)), b22Mn = min(b22Sc.r, min(b22Sc.g, b22Sc.b));
            float b22Dk = smoothstep(${BRISTLE122.rimSat[0].toFixed(3)}, ${BRISTLE122.rimSat[1].toFixed(3)}, 1.0 - b22Mn / max(b22Mx, 1e-4));
            float b22Sd = clamp(0.5 + 0.5 * dot(gWrapN, directionalLights[0].direction), 0.0, 1.0);
            float b22Br = 1.0 - clamp(dot(normalize(gWrapN), normalize(vViewPosition)), 0.0, 1.0); // smooth normal: no bump stripes
            // pass 127 (see FUR127): ... and an outline of the real smooth surface too (head-on, the mane ellipsoid's normal is edge-on over the whole ruff)
            // (the shoulders and back seen from the front at 55-75 degrees still took it as a broad pale sheet: the line stays on the last ~15 degrees)
            // (and the flank receding from a head-on lens is edge-on over a broad band, a pale sheet with the dark cards as flecks:
            // a true outline turns away within a few pixels, b27D per pixel; that band does not)
            float b27G = 1.0 - clamp(dot(gPreBump, normalize(vViewPosition)), 0.0, 1.0);
            b22Br = mix(b22Br, min(b22Br, b27G) * smoothstep(0.5, 0.9, b27G) * smoothstep(0.003, 0.012, b27D), uF126d.w);
            gB22Rim = fur * b22Dk * pow(b22Br, ${BRISTLE122.rimPow.toFixed(2)}) * (${BRISTLE122.rimSun.toFixed(3)} * b22Sd * b22Sd * smoothstep(-0.35, 0.3, bwn.y) + ${BRISTLE122.rimCrest.toFixed(3)} * clamp(bwn.y, 0.0, 1.0)) * uB122.z;
            reflectedLight.directDiffuse += gB22Rim * ${v3(BRISTLE122.rimCol)} * min(dot(b22Sc, vec3(0.3, 0.59, 0.11)), 2.0) * mix(1.0, gFuzz, 0.3 * furO);
          }
        #endif
        // big pass 115 (see HIDE115.skyWarm): the sky light gathered on the fur so far (ambient, sky rims, fuzz, under
        // fill) keeps its luminance, its blue-violet dusk hue goes warm-neutral; the floor bounce below is not sky
        if (uH115c.x > 0.0) reflectedLight.indirectDiffuse *= mix(vec3(1.0), h115SkyC(bSky, uH115c.x), clamp(max(fur, tuskK), 0.0, 1.0)); // the ivory too: it read blue-lavender
        // bounce from the sunlit forest floor: the hemisphere's ground colour is far darker than lit grass
        reflectedLight.indirectDiffuse += fur * vec3(0.40, 0.36, 0.24) * (0.5 - 0.5 * bwn.y) * BRDF_Lambert(furFill);
        // tusks stand off the dark face: a little sky light kept on the clean ivory even in the head's shadow
        // (v26: the raw sky colour turned the big outer tusks a cool grey-blue; the lift keeps the sky's value, warm-neutral)
        reflectedLight.indirectDiffuse += tuskK * (1.0 - tRoot) * diffuseColor.rgb * vec3(dot(bSky, vec3(0.3, 0.59, 0.11))) * vec3(1.05, 0.98, 0.88) * (0.12 + 0.18 * brim + 0.22 * tFar) * ${FUR.tuskSky.toFixed(3)}; // (FUR.tuskSky: x1 clipped to white in sun) +0.22 only at range, where a tusk is a few pixels (flat 0.3-0.6: in the trees' shade the tusks glowed like white neon crescents)
        if (gTkSss > 0.0) { // big pass 41 ivory subsurface (see ENAMEL.sss): the shade light on the clean ivory warmer,
          // and a little warm sky light through the thin edges toward the tip (not the sun: it would glow in shadow)
          reflectedLight.indirectDiffuse *= mix(vec3(1.0), ${v3(ENAMEL.sssTint)}, clamp(gTkSss, 0.0, 1.0));
          reflectedLight.indirectDiffuse += gTkSss * ${v3(ENAMEL.edgeCol)} * diffuseColor.rgb * dot(bSky, vec3(0.3, 0.59, 0.11)) * brim * brim * smoothstep(0.3, 0.9, tAlong) * ${ENAMEL.edge.toFixed(3)};
        }
        if (gTk84 > 0.0) { // big pass 84 (see TUSK84.sky): the wet sheen in shade - the sky / canopy reflected with Fresnel
          // (dark tree wall at the horizon, the floor below, a bright gap overhead), blurred by the roughness
          vec3 k84V = normalize(vViewPosition);
          vec3 k84R = reflect(-k84V, normal);
          float k84T = dot(k84R, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          float k84F = 0.04 + 0.96 * pow(1.0 - clamp(dot(normal, k84V), 0.0, 1.0), 5.0);
          #if NUM_HEMI_LIGHTS > 0
            vec3 k84G = hemisphereLights[0].groundColor;
          #else
            vec3 k84G = vec3(0.3);
          #endif
          float k84W = 0.15 + 0.6 * gTk84R;
          // the sky's value, warm-neutral (the raw hemisphere sky colour mirrored a cool blue-grey, see FUR.tuskSky)
          vec3 k84S = vec3(dot(bSky, vec3(0.3, 0.59, 0.11))) * ${v3(TUSK84.skyTint)};
          vec3 k84E = mix(vec3(dot(k84G, vec3(0.3, 0.59, 0.11))) * ${TUSK84.ground.toFixed(3)}, k84S * ${TUSK84.horizon.toFixed(3)}, smoothstep(-k84W, 0.5 * k84W, k84T));
          k84E = mix(k84E, k84S, smoothstep(0.0, 0.5 + k84W, k84T));
          k84E += k84S * ${TUSK84.gap.toFixed(3)} * pow(max(k84T, 0.0), max(0.25 * gTk84Exp, 1.0));
          reflectedLight.indirectSpecular += gTk84 * uTk84.y * k84F * k84E * RECIPROCAL_PI * ${TUSK84.sky.toFixed(3)};
          // warm light carried into the thin tip half (subsurface), more toward the outline
          reflectedLight.indirectDiffuse += gTk84 * uTk84.w * ${v3(TUSK84.warmCol)} * diffuseColor.rgb * dot(bSky, vec3(0.3, 0.59, 0.11))
            * smoothstep(0.35, 1.0, tAlong) * (0.4 + 0.6 * brim) * ${TUSK84.warmK.toFixed(3)};
        }
        // v41 charge ember on the painted quills (see PAINTED_QUILL.glow): same restGate as the quill mesh, so none at
        // rest; as spineGlow rises the burning front climbs from the root to the tip, orange -> yellow when hotter,
        // broken by a static ember noise (model space, no shimmer). Added to the emission after the lights.
        if (pqK > 0.0) {
          float pgG = uSpineGlow;
          float pgGate = smoothstep(${QUILL.restGate[0].toFixed(3)}, ${QUILL.restGate[1].toFixed(3)}, pgG);
          float pgFront = mix(${PAINTED_QUILL.burnFront[0].toFixed(3)}, ${PAINTED_QUILL.burnFront[1].toFixed(3)}, smoothstep(0.3, 3.0, pgG));
          float pgBurn = 1.0 - smoothstep(pgFront - 0.2, pgFront, pqT);
          float pgN = bnoise3(vFurP * 14.0 + 613.0);
          vec3 pgHot = mix(vec3(1.0, 0.28, 0.05), vec3(1.0, 0.55, 0.18), clamp(smoothstep(1.0, 4.0, pgG) + 0.35 * pqT, 0.0, 1.0));
          // big pass 132 (see MANE132.glowCap): compressed like the quill mesh's ember, so it stays orange in the charge
          totalEmissiveRadiance += m132Glow(pqK * pgGate * pgBurn * pgG * ${PAINTED_QUILL.glow.toFixed(3)} * (0.55 + 0.45 * pqT) * (0.5 + 0.7 * pgN) * pgHot, uM132, uM132b);
        }
        if (uRim83.x + uRim83.y > 0.001) { // big pass 83 (see RIM83B.hide): sky / sun back-light rim near the silhouette
          const vec3 qLw = vec3(0.3, 0.59, 0.11);
          vec3 qV = normalize(vViewPosition);
          vec3 qN = normalize(mix(normal, gWrapN, ${RIM83B.hide.smooth.toFixed(2)}));
          float qSil = 1.0 - clamp(dot(qN, qV), 0.0, 1.0);
          float qM = (1.0 - clamp(tuskK, 0.0, 1.0)) * (1.0 - clamp(eyeBall, 0.0, 1.0));
          float qF = pow(qSil, ${RIM83B.hide.pow.toFixed(2)}) * qM;
          vec3 qUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
          float qUpN = dot(qN, qUp);
          float qSkyW = mix(${RIM83B.side.toFixed(2)}, 1.0, smoothstep(0.0, 0.8, qUpN)) * mix(${RIM83B.down.toFixed(2)}, 1.0, smoothstep(-0.7, 0.0, qUpN));
          vec3 qTint = mix(mix(vec3(1.0), bSky / max(dot(bSky, qLw), 1e-4), ${RIM83B.skySat.toFixed(2)}), ${v3(RIM83B.coolCol)}, clamp(uRim83.w, 0.0, 1.0));
          vec3 qFib = mix(vec3(1.0), diffuseColor.rgb / max(dot(diffuseColor.rgb, qLw), 0.02), ${RIM83B.hide.tipMix.toFixed(2)});
          float qAmb = dot(irradiance + iblIrradiance, qLw) * RECIPROCAL_PI;
          // pass 130 (see DUSK130): under the dusk sun both rims stay on a true outline of the fur (the flank receding from
          // a head-on lens is edge-on over a broad band: a pale lilac sheet with the dark cards as flecks)
          float d30Ol = mix(1.0, smoothstep(0.5, 0.9, 1.0 - clamp(dot(gPreBump, qV), 0.0, 1.0)) * smoothstep(0.003, 0.012, d30D), d30Dk * clamp(fur, 0.0, 1.0));
          reflectedLight.indirectDiffuse += qF * ${RIM83B.hide.sky.toFixed(3)} * qAmb * qSkyW * uRim83.x * qTint * qFib * d30Ol;
          #if NUM_DIR_LIGHTS > 0
            vec3 qL = directLight.direction; // after the loop: the sun with its shadow applied
            float qBack = smoothstep(${RIM83B.back[0].toFixed(2)}, ${RIM83B.back[1].toFixed(2)}, dot(qL, -qV));
            float qWrap = clamp((dot(qN, qL) + ${RIM83B.wrap.toFixed(2)}) / ${(1 + RIM83B.wrap).toFixed(2)}, 0.0, 1.0)
              * smoothstep(${RIM83B.gate[0].toFixed(2)}, ${RIM83B.gate[1].toFixed(2)}, dot(gWrapN, qL));
            reflectedLight.directDiffuse += qF * ${RIM83B.hide.sun.toFixed(3)} * directLight.color * RECIPROCAL_PI * qBack * qWrap * uRim83.y
              * mix(vec3(1.0), ${v3(RIM83B.warmCol)}, clamp(uRim83.z, 0.0, 1.0)) * qFib * d30Ol * mix(1.0, d30Bk, clamp(fur, 0.0, 1.0));
          #endif
        }
        // big pass 132 (see MANE132.farSun / farBelly): at range the bristle's own dark gaps are under a pixel and the
        // sunlit coat was a flat ochre shape at the ground's value. By lens distance, under a near-white sun, the sun's
        // share on the fur is cut and every light falls off toward faces turned down (the smooth unbumped normal): a
        // dark mass with a lit back and a dark belly. The ivory, hooves and eyes keep their light.
        #if NUM_DIR_LIGHTS > 0
          if (uM132.x > 0.5) {
            vec3 m32Sc = directionalLights[NUM_DIR_LIGHTS - 1].color;
            float m32Mx = max(m32Sc.r, max(m32Sc.g, m32Sc.b)), m32Mn = min(m32Sc.r, min(m32Sc.g, m32Sc.b));
            float m32Day = (1.0 - smoothstep(${MANE132.farSunSat[0].toFixed(3)}, ${MANE132.farSunSat[1].toFixed(3)}, 1.0 - m32Mn / max(m32Mx, 1e-4)))
                         * smoothstep(${MANE132.farSunMin[0].toFixed(3)}, ${MANE132.farSunMin[1].toFixed(3)}, m32Mx); // a strong, near-white sun only: not dusk, not overcast rain
            float m32F = smoothstep(${MANE132.farDist[0].toFixed(2)}, ${MANE132.farDist[1].toFixed(2)}, length(vViewPosition)) * clamp(fur, 0.0, 1.0) * m32Day;
            float m32Ny = inverseTransformDirection(gPreBump + vec3(0.0, 0.0, 1e-6), viewMatrix).y;
            float m32Up = mix(uM132.z, 1.0, smoothstep(-0.75, 0.1, m32Ny)); // (-0.6 .. 0.6 took a quarter of every light off the upright flank too, also in rain)
            float m32S = mix(1.0, mix(uM132.y, uM132.w, smoothstep(0.35, 0.9, m32Ny)) * m32Up, m32F), m32I = mix(1.0, m32Up, m32F);
            reflectedLight.directDiffuse *= m32S; reflectedLight.directSpecular *= m32S;
            reflectedLight.indirectDiffuse *= m32I; reflectedLight.indirectSpecular *= m32I;
          }
        #endif
        ${BEAST139.on ? `// big pass 144 (see BEAST144.sunKeep): under the strong near-white afternoon sun the fur keeps only this share
        // of the sun's direct light at any distance (more on faces turned up: the lit line along the back)
        #if NUM_DIR_LIGHTS > 0
          {
            vec3 b44Sc = directionalLights[NUM_DIR_LIGHTS - 1].color;
            float b44Mx = max(b44Sc.r, max(b44Sc.g, b44Sc.b)), b44Mn = min(b44Sc.r, min(b44Sc.g, b44Sc.b));
            float b44Day = (1.0 - smoothstep(${MANE132.farSunSat[0].toFixed(3)}, ${MANE132.farSunSat[1].toFixed(3)}, 1.0 - b44Mn / max(b44Mx, 1e-4)))
                         * smoothstep(${MANE132.farSunMin[0].toFixed(3)}, ${MANE132.farSunMin[1].toFixed(3)}, b44Mx);
            float b44Ny = inverseTransformDirection(gPreBump + vec3(0.0, 0.0, 1e-6), viewMatrix).y;
            float b44S = mix(1.0, mix(uM132d.x, uM132d.w, smoothstep(0.35, 0.9, b44Ny)), b44Day * clamp(fur, 0.0, 1.0));
            reflectedLight.directDiffuse *= b44S; reflectedLight.directSpecular *= b44S;
          }
        #endif` : ''}
        // big pass 86 (see SNOUT86): the nostril cavities are occluded - the grazing rims / sky terms above lit their
        // walls as pale specks; the sky barely reaches in, the sun only partly
        reflectedLight.indirectDiffuse *= 1.0 - 0.85 * sn86Wall;
        reflectedLight.directDiffuse *= 1.0 - 0.6 * sn86Wall;
        reflectedLight.indirectSpecular *= 1.0 - sn86Wall;
        reflectedLight.directSpecular *= 1.0 - sn86Wall;
        ${BEAST139.on ? `// pass 157 (see HIDE157): the fur's specular close up, cut and broken into short clumps
        reflectedLight.directSpecular *= h57S; reflectedLight.indirectSpecular *= h57S;` : ''}
        if (uH115a.w > 3.5) { // big pass 115 debug (see HIDE115.dbg): 4 albedo, 5 diffuse light / albedo, 6 specular only
          vec3 h5Alb = max(diffuseColor.rgb, vec3(1e-3));
          vec3 h5Dif = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / h5Alb;
          vec3 h5Spe = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
          vec3 h5Dir = reflectedLight.directDiffuse, h5Ind = reflectedLight.indirectDiffuse;
          reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular = vec3(0.0); reflectedLight.indirectSpecular = vec3(0.0);
          reflectedLight.indirectDiffuse = uH115a.w > 5.5 ? h5Spe : uH115a.w > 4.5 ? 0.12 * h5Dif : 2.0 * diffuseColor.rgb;
          if (uH115a.w > 8.5) reflectedLight.indirectDiffuse = 0.12 * (uH115a.w > 9.5 ? h5Ind : h5Dir) / h5Alb;
          else if (uH115a.w > 6.5) reflectedLight.indirectDiffuse = 0.25 * (uH115a.w > 7.5 ? vec3(hLk * (0.55 + 0.45 * hkv), hsv + 0.5, hl * 4.0) : vec3(hair + 0.5, tone, rPatch));
        }`);
  };
  m.customProgramCacheKey = () => (EYE.debug ? 'beastFurHide132dbg' : 'beastFurHide132') + (BEAST139.on ? 'b144h157' : '');
  m.needsUpdate = true;
}
const QUILL = {
  bump: 0.0015,
  crackGlow: 1.6,
  tipGlow: 1.4,
  heat: 0.18,
  charEnd: 0.12,
  restTip: 0.0,
  edgeGlow: 0.45,
  restEdge: 0.0,
  farTip: 0.9,
  baseCol: [0.03, 0.02, 0.014],
  hornRoot: [0.036, 0.024, 0.016],
  hornMid: [0.085, 0.055, 0.035],
  tipBone: [0.25, 0.23, 0.2],
  tipRust: [0.19, 0.155, 0.125],
  rustShare: [0.62, 0.92],
  tipChroma: 0.32,
  gradT: [0.12, 0.92],
  rimLight: 0.1,
  rimCol: [1.0, 0.94, 0.85],
  shadeLift: 1.25,
  streak: 0.3,
  wear: 0.55,
  wearCol: [0.4, 0.36, 0.3],
  wearT: [0.72, 0.95],
  restGate: [0.4, 1.2],
  hueVar: 0.6,
  valVar: 0.4,
  tipStart: 0.86,
  glowShare: 0.45,
  dullGlow: 0.25,
  chipShare: 0.35,
  chipCut: 0.06,
  mud: 0.35,
  mudT: [0.18, 0.4],
  rootHair: 0.2,
  rough: 0.6,
  sunRim: 0.2,
  carry: 0.16,
  carryFloor: 0.02,
  debugT: false,
};
const EYE = {
  col: [0.03, 0.022, 0.018],
  rough: 0.12,
  restGlow: 1.0,
  pos: null,
  zFromNose: 0.19,
  yAboveNose: 0.12,
  searchR: 0.05,
  snapMin: 0.06,
  ball: 0.012,
  lid: 0.0165,
  socket: 0.042,
  dome: 0.012,
  ballCol: [0.016, 0.011, 0.008],
  lidCol: [0.012, 0.009, 0.007],
  socketCol: [0.03, 0.024, 0.019],
  socketMix: 0.6,
  ballRough: 0.1,
  wet: 1.4,
  catchI: 0.9,
  catchPow: 24.0,
  debug: false,
};
function quillAttributes(geo, groups) {
  if (geo.attributes.aQuill) return geo.userData.quillInfo;
  const pos = geo.attributes.position, n = pos.count, idx = geo.index ? geo.index.array : null;
  const tri = [];
  for (const g of groups) for (let i = g.start; i < g.start + g.count; i++) tri.push(idx ? idx[i] : i);
  const keyOf = new Map(), wid = new Int32Array(n).fill(-1), wp = [];
  for (const v of tri) {
    if (wid[v] >= 0) continue;
    const k = `${Math.round(pos.getX(v) * 1e4)},${Math.round(pos.getY(v) * 1e4)},${Math.round(pos.getZ(v) * 1e4)}`;
    let w = keyOf.get(k);
    if (w === undefined) { w = wp.length; keyOf.set(k, w); wp.push(new THREE.Vector3().fromBufferAttribute(pos, v)); }
    wid[v] = w;
  }
  const W = wp.length, adj = Array.from({ length: W }, () => new Map()), use = new Map();
  for (let i = 0; i + 2 < tri.length; i += 3) for (let e = 0; e < 3; e++) {
    const a = wid[tri[i + e]], b = wid[tri[i + (e + 1) % 3]];
    if (a === b) continue;
    const d = wp[a].distanceTo(wp[b]); adj[a].set(b, d); adj[b].set(a, d);
    const k = Math.min(a, b) * W + Math.max(a, b); use.set(k, (use.get(k) || 0) + 1);
  }
  const isSrc = new Uint8Array(W);
  for (const [k, c] of use) if (c === 1) { isSrc[Math.floor(k / W)] = 1; isSrc[k % W] = 1; }
  const comp = new Int32Array(W).fill(-1); let nc = 0;
  for (let s = 0; s < W; s++) {
    if (comp[s] >= 0) continue;
    const stack = [s]; comp[s] = nc; let hasSrc = false, low = s;
    while (stack.length) {
      const a = stack.pop(); if (isSrc[a]) hasSrc = true; if (wp[a].y < wp[low].y) low = a;
      for (const b of adj[a].keys()) if (comp[b] < 0) { comp[b] = nc; stack.push(b); }
    }
    if (!hasSrc) isSrc[low] = 1;
    nc++;
  }
  let srcN = 0; for (let v = 0; v < W; v++) srcN += isSrc[v];
  if (srcN > W * 0.5) {
    const lowOf = new Int32Array(nc).fill(-1), tipOf = new Int32Array(nc).fill(-1);
    for (let v = 0; v < W; v++) { const c = comp[v]; if (lowOf[c] < 0 || wp[v].y < wp[lowOf[c]].y) lowOf[c] = v; }
    for (let v = 0; v < W; v++) { const c = comp[v]; if (tipOf[c] < 0 || wp[v].distanceToSquared(wp[lowOf[c]]) > wp[tipOf[c]].distanceToSquared(wp[lowOf[c]])) tipOf[c] = v; }
    const ax = [], len = [];
    for (let c = 0; c < nc; c++) { const d = wp[tipOf[c]].clone().sub(wp[lowOf[c]]); len.push(Math.max(d.length(), 1e-5)); ax.push(d.lengthSq() > 1e-10 ? d.normalize() : new THREE.Vector3(0, 1, 0)); }
    const aQ = new Float32Array(n * 4), aB = new Float32Array(n * 3);
    for (const v of tri) {
      const w = wid[v], c = comp[w], b = wp[lowOf[c]];
      const t = Math.min(1, Math.max(0, wp[w].clone().sub(b).dot(ax[c]) / len[c]));
      aQ.set([ax[c].x, ax[c].y, ax[c].z, t], v * 4);
      aB.set([b.x, b.y, b.z], v * 3);
    }
    geo.setAttribute('aQuill', new THREE.BufferAttribute(aQ, 4));
    geo.setAttribute('aQuillBase', new THREE.BufferAttribute(aB, 3));
    geo.userData.quillInfo = { pieces: nc, quills: nc, verts: W, open: true };
    return geo.userData.quillInfo;
  }
  const dist = new Float64Array(W).fill(Infinity), src = new Int32Array(W), heap = [];
  const push = (d, v) => { heap.push([d, v]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (let v = 0; v < W; v++) if (isSrc[v]) { dist[v] = 0; src[v] = v; push(0, v); }
  while (heap.length) {
    const [d, a] = pop(); if (d > dist[a]) continue;
    for (const [b, e] of adj[a]) if (d + e < dist[b]) { dist[b] = d + e; src[b] = src[a]; push(d + e, b); }
  }
  const compTop = new Int32Array(nc).fill(-1);
  for (let v = 0; v < W; v++) if (compTop[comp[v]] < 0 || dist[v] > dist[compTop[comp[v]]]) compTop[comp[v]] = v;
  const peak = new Int32Array(W).fill(-1);
  for (let v = 0; v < W; v++) {
    const path = []; let c = v;
    while (peak[c] < 0) {
      path.push(c); let nx = -1;
      for (const b of adj[c].keys()) if (dist[b] > dist[c] && (nx < 0 || dist[b] > dist[nx])) nx = b;
      if (nx < 0) { peak[c] = dist[c] < 0.35 * dist[compTop[comp[c]]] ? compTop[comp[c]] : c; break; }
      c = nx;
    }
    for (const p of path) peak[p] = peak[c];
  }
  const base = new Map();
  for (let v = 0; v < W; v++) { const b = base.get(peak[v]) || { s: new THREE.Vector3(), n: 0 }; b.s.add(wp[src[v]]); b.n++; base.set(peak[v], b); }
  for (const [p, b] of base) { b.s.multiplyScalar(1 / b.n); b.ax = wp[p].clone().sub(b.s); if (b.ax.lengthSq() < 1e-10) b.ax.set(0, 1, 0); b.ax.normalize(); }
  const aQ = new Float32Array(n * 4), aB = new Float32Array(n * 3);
  for (const v of tri) {
    const w = wid[v], b = base.get(peak[w]);
    aQ.set([b.ax.x, b.ax.y, b.ax.z, Math.min(1, dist[w] / Math.max(dist[peak[w]], 1e-5))], v * 4);
    aB.set([b.s.x, b.s.y, b.s.z], v * 3);
  }
  geo.setAttribute('aQuill', new THREE.BufferAttribute(aQ, 4));
  geo.setAttribute('aQuillBase', new THREE.BufferAttribute(aB, 3));
  geo.userData.quillInfo = { pieces: nc, quills: base.size, verts: W };
  return geo.userData.quillInfo;
}
function emberQuill(m) {
  m.metalness = 0;
  m.shadowSide = THREE.BackSide;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uBWet = BEAST_COAT_U.uBWet;
    shader.uniforms.uBView = BEAST_COAT_U.uBView;
    shader.uniforms.uQuillRaise = TELL_U.uQuillRaise;
    shader.uniforms.uM132 = M132_U.uM132; shader.uniforms.uM132b = M132_U.uM132b;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aQuill; attribute vec3 aQuillBase; uniform vec2 uQuillRaise;
        varying vec3 vQP; varying vec3 vQBase; varying vec3 vQAx; varying float vQT;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vQP = position; vQBase = aQuillBase; vQAx = aQuill.xyz; vQT = aQuill.w;
        {
          // TELL54 bristle: the quill lengthens from its base and swings up, more toward the tip
          vec3 qr0 = transformed - aQuillBase;
          transformed = aQuillBase + qr0 * (1.0 + uQuillRaise.x) + vec3(0.0, 1.0, 0.0) * max(dot(qr0, aQuill.xyz), 0.0) * uQuillRaise.y;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vQP; varying vec3 vQBase; varying vec3 vQAx; varying float vQT;
        uniform float uBWet; uniform float uBView; float qDrop = 0.0; vec4 qWd = vec4(0.0, 0.5, 0.5, 0.5); float qWdK = 0.0;
        uniform vec4 uM132; uniform vec4 uM132b; // big pass 132 (see MANE132)
        ${M132_GLOW_GLSL}`)
      .replace('void main() {', `
        float qh3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float qnoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(qh3(i), qh3(i + vec3(1, 0, 0)), f.x), mix(qh3(i + vec3(0, 1, 0)), qh3(i + vec3(1, 1, 0)), f.x), f.y),
                     mix(mix(qh3(i + vec3(0, 0, 1)), qh3(i + vec3(1, 0, 1)), f.x), mix(qh3(i + vec3(0, 1, 1)), qh3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
        ${dropGLSL('qh3', 'qDropF')}
        void main() {`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float qlum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); // the painted orange: kept only as tone variation
        vec3 qa = dot(vQAx, vQAx) > 1e-8 ? normalize(vQAx) : vec3(0.0, 1.0, 0.0);
        vec3 qb1 = normalize(cross(qa, abs(qa.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
        vec3 qrel = vQP - vQBase;
        vec3 q = vec3(dot(qrel, qb1), dot(qrel, cross(qa, qb1)), dot(qrel, qa)); // across, across, along the quill
        float qt = clamp(vQT, 0.0, 1.0);
        float qseed = qh3(floor(vQBase * 53.0)) * 37.0;
        float qpx = length(fwidth(vQP)); // model metres per pixel
        float qkC = 1.0 - smoothstep(0.25, 0.5, qpx * 90.0);  // ~1 cm ridges: hold at the play camera
        float qkF = 1.0 - smoothstep(0.25, 0.5, qpx * 300.0); // ~3 mm grain: close up only
        // lengthwise ridges and grain: noise stretched ~12x along the quill
        float qrC = qnoise(vec3(q.xy * 90.0, q.z * 7.0) + qseed);
        float qrF = qnoise(vec3(q.xy * 300.0, q.z * 22.0) + qseed + 11.0);
        // fissures: thin lines on a stretched noise, at least ~1 px wide, a finer branching set on the tip half
        float qn1 = qnoise(vec3(q.xy * 38.0, q.z * 5.0) + qseed + 23.0);
        float qn2 = qnoise(vec3(q.xy * 75.0, q.z * 11.0) + qseed + 47.0);
        float qw1 = fwidth(qn1), qw2 = fwidth(qn2);
        float qcr = max((1.0 - smoothstep(0.0, 0.02 + qw1, abs(qn1 - 0.5))) * (1.0 - 0.5 * smoothstep(0.04, 0.12, qw1)),
                        (1.0 - smoothstep(0.0, 0.012 + qw2, abs(qn2 - 0.5))) * (1.0 - smoothstep(0.03, 0.09, qw2)) * 0.7 * smoothstep(0.5, 0.8, qt));
        float qchar = 1.0 - smoothstep(0.06, ${QUILL.charEnd.toFixed(3)}, qt + (qnoise(vec3(q.xy * 40.0, q.z * 14.0) + qseed) - 0.5) * 0.12);
        float qG = max(emissive.r, max(emissive.g, emissive.b)); // = spineGlow (emissive colour x intensity)
        float qspread = smoothstep(0.3, 3.0, qG);
        // at rest the fissures glow only in the tip; at a charge they run down the quill as before
        float qcm = smoothstep(0.8 - 0.65 * qspread, 0.97 - 0.67 * qspread, qt) * (1.0 - qchar);
        // per quill (see QUILL.glowShare): hue, value, and a glowing / dull / chipped tip
        float qs1 = qh3(floor(vQBase * 53.0) + 3.1), qs2 = qh3(floor(vQBase * 53.0) + 5.7), qs3 = qh3(floor(vQBase * 53.0) + 9.3);
        float qChip = step(qs3, ${QUILL.chipShare.toFixed(3)});
        float qGlowV = (1.0 - qChip) * mix(${QUILL.dullGlow.toFixed(3)}, 1.0, step(${(1 - QUILL.glowShare).toFixed(3)}, qs3));
        float qVal = 1.0 + (qs2 - 0.5) * ${QUILL.valVar.toFixed(3)};
        // v9 per quill (see QUILL.tipBone / tipRust): a dull bone or a dusty red-brown tip
        // v10: only a few quills, and only faintly (see QUILL.rustShare)
        vec3 qTipCol = mix(${v3(QUILL.tipBone)}, ${v3(QUILL.tipRust)}, smoothstep(${QUILL.rustShare[0].toFixed(3)}, ${QUILL.rustShare[1].toFixed(3)}, qs1) * ${QUILL.hueVar.toFixed(3)});
        // shaft (see QUILL.gradT): dark keratin at the root -> dark brown -> the tip colour, with fine lengthwise
        // striations (~1.8 cm across, stretched ~20x) as a value swing all the way up (fade by footprint)
        float qkS = 1.0 - smoothstep(0.25, 0.5, qpx * 55.0);
        float qStreak = mix(0.5, qnoise(vec3(q.xy * 55.0, q.z * 2.5) + qseed + 71.0), qkS);
        float qUp = smoothstep(${QUILL.gradT[0].toFixed(3)}, ${QUILL.gradT[1].toFixed(3)}, qt + (qStreak - 0.5) * 0.12);
        vec3 qshaft = mix(mix(${v3(QUILL.hornRoot)}, ${v3(QUILL.hornMid)}, smoothstep(0.0, 0.45, qUp)), qTipCol, smoothstep(0.35, 1.0, qUp)) * qVal;
        qshaft *= 1.0 + (qStreak - 0.5) * ${(2 * QUILL.streak).toFixed(3)};
        qshaft *= (0.85 + 0.3 * mix(0.5, qrC, qkC)) * (1.0 + (qrF - 0.5) * 0.35 * qkF) * clamp(0.85 + 0.3 * qlum, 0.85, 1.0);
        vec3 qbaseC = ${v3(QUILL.baseCol)} * (0.8 + 0.4 * qnoise(vec3(q.xy * 120.0, q.z * 30.0) + qseed + 5.0));
        // tip zone: a chipped quill shows a paler dull break, its last few percent cut off raggedly (see QUILL.chipCut)
        float qTipZ = smoothstep(${(QUILL.tipStart - 0.06).toFixed(3)}, ${(QUILL.tipStart + 0.04).toFixed(3)}, qt + (qnoise(vec3(q.xy * 40.0, q.z * 14.0) + qseed + 61.0) - 0.5) * 0.06);
        // v9 worn chips (see QUILL.wear): pale dry flecks on the tip third, thresholds widened by fwidth; past their
        // footprint a flat mean share (no shimmer)
        float qkW = 1.0 - smoothstep(0.25, 0.5, qpx * 70.0);
        float qWN = qnoise(vec3(q.xy * 70.0, q.z * 16.0) + qseed + 31.0);
        float qWw = fwidth(qWN);
        float qWear = mix(0.3, smoothstep(0.6 - qWw, 0.68 + qWw, qWN), qkW) * smoothstep(${QUILL.wearT[0].toFixed(3)}, ${QUILL.wearT[1].toFixed(3)}, qt) * ${QUILL.wear.toFixed(3)};
        qWear = max(qWear, qTipZ * qChip * 0.6);
        if (qChip > 0.5 && qt > 1.0 - ${QUILL.chipCut.toFixed(3)} * (0.6 + 0.8 * qnoise(vec3(q.xy * 60.0, 0.0) + qseed + 13.0))) discard;
        diffuseColor.rgb = mix(qshaft, qbaseC, qchar);
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(QUILL.wearCol)} * qVal * (0.9 + 0.2 * qWN), qWear);
        diffuseColor.rgb *= 1.0 - qcr * (1.0 - qchar) * 0.5; // the fissures are dark where they do not glow
        { // v10 chroma cap on the tip half (see QUILL.tipChroma): pull toward its own grey, keep the value; the dark
          // root -> tip gradient is untouched below the tip half
          vec3 qc = diffuseColor.rgb;
          float qMx = max(qc.r, max(qc.g, qc.b)), qMn = min(qc.r, min(qc.g, qc.b));
          float qCh = (qMx - qMn) / max(qMx, 1e-4);
          float qL = dot(qc, vec3(0.3, 0.59, 0.11));
          float qKeep = min(1.0, ${QUILL.tipChroma.toFixed(3)} / max(qCh, 1e-4));
          diffuseColor.rgb = mix(qc, mix(vec3(qL), qc, qKeep), smoothstep(0.35, 0.8, qUp));
        }
        // dried mud and dirt on the lower third (see QUILL.mud), blotchy, matte
        float qMudN = qnoise(vec3(q.xy * 45.0, q.z * 9.0) + qseed + 83.0);
        float qMud = (1.0 - smoothstep(${QUILL.mudT[0].toFixed(3)}, ${QUILL.mudT[1].toFixed(3)}, qt + (qMudN - 0.5) * 0.15)) * smoothstep(0.4, 0.58, qMudN) * ${QUILL.mud.toFixed(3)};
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.mudCol)} * (0.85 + 0.3 * qMudN), qMud);
        // mane bristle over the root (see QUILL.rootHair): thin strands up the quill, each ending at its own height;
        // past their footprint a ragged band at the mean height
        float qkH = 1.0 - smoothstep(0.25, 0.5, qpx * 120.0);
        float qhN = mix(0.5, qnoise(vec3(q.xy * 120.0, qseed)), qkH);
        float qhEnd = ${QUILL.rootHair.toFixed(3)} * (0.4 + 1.2 * qhN);
        float qhW = 0.01 + fwidth(qt);
        float qHair = (1.0 - smoothstep(qhEnd - qhW, qhEnd + qhW, qt)) * step(0.001, ${QUILL.rootHair.toFixed(3)});
        diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(FUR.maneCol)} * (0.7 + 0.6 * qhN), qHair);
        ${QUILL.debugT ? 'diffuseColor.rgb = vec3(qt);' : ''}
        float qH = ((qrC - 0.5) * qkC + (qrF - 0.5) * 0.35 * qkF - qcr * 0.8) * ${QUILL.bump.toFixed(5)} * (1.0 - qHair);
        // big pass 29 rain (see COAT_WET.dropQuillFreq): wet keratin a little darker, water beads on the shaft
        ${BEAST139.on ? `// big pass 150 (see BEAST150.wet*): the photoreal boar's fan in rain was near black against the dark wet body
        // (dark dry root x 0.85 under the overcast). Wet horn is a dark slate grey, lighter toward the tip and streaked
        // along the quill; the pale tip, the mud and the mane hair keep theirs.
        {
          vec3 q150 = ${v3(BEAST150.wetCol)} * (0.8 + 0.5 * qUp) * (0.85 + 0.3 * qStreak);
          diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb * 0.85, q150), uBWet * ${BEAST150.wetAmt.toFixed(3)} * (1.0 - qHair) * (1.0 - 0.6 * qMud));
        }` : 'diffuseColor.rgb *= 1.0 - 0.15 * uBWet;'}
        if (uBWet > 0.001) {
          qWd = qDropF(vQP, ${COAT_WET.dropQuillFreq.toFixed(1)}, qpx, ${COAT_WET.dropDens.toFixed(3)});
          qWdK = 1.0 - smoothstep(0.35, 0.7, qpx * ${COAT_WET.dropQuillFreq.toFixed(1)});
          qDrop = qWd.x * uBWet * smoothstep(0.1, 0.25, qt) * (1.0 - smoothstep(0.92, 0.99, qt)) * (1.0 - qHair);
          diffuseColor.rgb *= 1.0 - 0.3 * qDrop;
        }
        if (uBView > 0.5) diffuseColor.rgb = vec3(0.0, uBWet, qDrop * 4.0);`)
      .replace('#include <color_fragment>', '// (quills: vertex colour not applied)')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(${QUILL.rough.toFixed(3)} + 0.12 * (qrC - 0.5) * qkC, 0.88, qchar); // waxy keratin, dull base
        roughnessFactor = mix(roughnessFactor, 0.9, max(qTipZ * qChip, qWear)); // chipped break and worn chips: dull
        roughnessFactor = mix(roughnessFactor, 0.85, qcr * (1.0 - qchar));
        roughnessFactor = mix(roughnessFactor, 0.95, max(qMud, qHair)); // mud and hair: matte
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.3), uBWet * (1.0 - 0.6 * max(qMud, qHair))); // pass 29: wet keratin`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // the crest is mostly seen on its shaded side: sky light alone left every quill near-black
        reflectedLight.indirectDiffuse *= ${QUILL.shadeLift.toFixed(2)};
        { // thin rim highlight on the quill outline (see QUILL.rimLight): sky-tinted, so it holds in the shade
          #if NUM_HEMI_LIGHTS > 0
            vec3 qSky = hemisphereLights[0].skyColor;
          #else
            vec3 qSky = vec3(0.8);
          #endif
          float qRV = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0);
          reflectedLight.indirectDiffuse += qSky * ${v3(QUILL.rimCol)} * (qRV * qRV * qRV * qRV) * ${QUILL.rimLight.toFixed(3)} * (1.0 - qHair) * (1.0 - qchar);
          ${BEAST139.on ? `if (uBWet > 0.001) { // big pass 150 (see BEAST150.wetEdge / wetTop): the wet film's sky sheen, a pale line down each
            // quill's outline (wider than the dry rim) and a soft gloss on the faces turned to the sky
            float q150T = clamp(dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) * 0.5 + 0.5, 0.0, 1.0);
            reflectedLight.indirectSpecular += qSky * uBWet * (1.0 - qHair) * (qRV * qRV * (0.4 + 0.6 * q150T) * ${BEAST150.wetEdge.toFixed(3)} + q150T * q150T * q150T * ${BEAST150.wetTop.toFixed(3)});
          }` : ''}
          if (qDrop > 0.0) { // big pass 29 water beads (see COAT_WET.dropSky / dropSun): a sky catchlight; a sun glint per bead facet
            vec3 qDN = normalize(normal + (qWd.yzw - 0.5) * ${COAT_WET.dropTilt.toFixed(3)} * qWdK);
            vec3 qUpV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            reflectedLight.indirectSpecular += qSky * qDrop * (0.4 + 0.6 * clamp(dot(qDN, qUpV), 0.0, 1.0)) * ${COAT_WET.dropSky.toFixed(3)};
            #if NUM_DIR_LIGHTS > 0
              float qDH = max(dot(qDN, normalize(directionalLights[0].direction + normalize(vViewPosition))), 0.0);
              reflectedLight.directSpecular += directionalLights[0].color * pow(qDH, ${COAT_WET.dropPow.toFixed(1)}) * qDrop * ${(COAT_WET.dropSun * 0.5).toFixed(3)};
            #endif
          }
        }
        #if NUM_DIR_LIGHTS > 0
          { // faint rim on the edges turned to the sun (see QUILL.sunRim)
            float qNV = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
            float qNL = clamp(dot(normal, directionalLights[0].direction), 0.0, 1.0);
            reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * qNV * qNV * qNV * qNL * ${QUILL.sunRim.toFixed(3)};
            // carried sun (see QUILL.carry): wrapped, not masked by the shadow map, like the fur's carried light
            float qNLw = clamp((dot(normal, directionalLights[0].direction) + 0.35) / 1.35, 0.0, 1.0);
            reflectedLight.directDiffuse += BRDF_Lambert(diffuseColor.rgb) * directionalLights[0].color * (${QUILL.carry.toFixed(3)} * qNLw + ${QUILL.carryFloor.toFixed(3)});
          }
        #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { // ridges and fissures as a bump from the procedural height
          vec3 qsx = dFdx(-vViewPosition), qsy = dFdy(-vViewPosition);
          vec3 qR1 = cross(qsy, normal), qR2 = cross(normal, qsx);
          float qdet = dot(qsx, qR1) * faceDirection;
          vec3 qgrad = sign(qdet) * (dFdx(qH) * qR1 + dFdy(qH) * qR2);
          normal = normalize(abs(qdet) * normal - qgrad);
        }`)
      .replace('#include <emissivemap_fragment>', `
        // the ember from inside: fissures on the tip half (further down as the glow rises), the thin tip, and a
        // red heat through the whole quill at charge strength; yellower as it gets hotter
        vec3 qhot = mix(vec3(1.0, 0.28, 0.05), vec3(1.0, 0.55, 0.18), smoothstep(1.0, 4.0, qG));
        // qFar: the quill is a few pixels (~8 m -> ~14 m); the glowing tip grows longer and brighter so the row
        // still reads as orange points (emission, so it holds on the backlit side too; see QUILL.farTip)
        float qFar = smoothstep(0.008, 0.022, qpx);
        // per-quill glow (glowing / dull / chipped); a charge lights them all, and at range half-way so the row still reads
        float qGlowS = mix(qGlowV, 1.0, max(qspread, 0.5 * qFar));
        float qtip = smoothstep(${QUILL.tipStart.toFixed(3)} - 0.3 * qFar - 0.3 * qspread, 1.0, qt); // a narrow rim at the very end at rest
        float qedge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0) * smoothstep(${(QUILL.tipStart - 0.1).toFixed(3)} - 0.4 * qspread, 0.98, qt) * (1.0 - qchar);
        // at rest only the thin crack lines near the tips glow (see QUILL.restTip / restEdge); a charge brings back
        // the tip, outline and heat; at range (qFar) part of the tip so the row still shows as points
        // v9 (see QUILL.restGate): no ember at all at rest (spineGlow ~0.35), half in the enraged idle, full in a charge
        totalEmissiveRadiance = (1.0 - qHair) * smoothstep(${QUILL.restGate[0].toFixed(3)}, ${QUILL.restGate[1].toFixed(3)}, qG) * qhot * qG * (qcr * qcm * ${QUILL.crackGlow.toFixed(3)} * mix(qGlowS, 1.0, qspread)
          + qtip * qtip * ${QUILL.tipGlow.toFixed(3)} * (0.6 + 0.4 * mix(0.5, qrC, qkC)) * mix(${QUILL.restTip.toFixed(3)}, 1.0, max(qspread, 0.5 * qFar)) * (1.0 + qFar * ${QUILL.farTip.toFixed(3)}) * qGlowS
          + qedge * ${QUILL.edgeGlow.toFixed(3)} * mix(${QUILL.restEdge.toFixed(3)}, 1.0, qspread) * qGlowS
          + smoothstep(1.2, 4.0, qG) * ${QUILL.heat.toFixed(3)} * smoothstep(0.15, 0.8, qt));
        // big pass 132 (see MANE132.glowCap): the charge ember compressed on its peak channel, with an ember hue, so
        // the crest burns orange instead of clipping to a white blob through ACES and the bloom
        totalEmissiveRadiance = m132Glow(totalEmissiveRadiance, uM132, uM132b);`);
  };
  m.customProgramCacheKey = () => 'beastEmberQuill13' + (BEAST139.on ? '_w150' : '');
  m.needsUpdate = true;
}
export const MANE66 = {
  on: 1,
  seed: 66,
  zones: {
    crest: { n: 900, len: [0.075, 0.135], w: 0.05, stand: 0.68, hang: 0, bend: 0.28, cross: 2, raise: 1, mix: 0.45, dark: 0.3, keep: 0.55 },
    crown: { n: 230, len: [0.055, 0.095], w: 0.045, stand: 0.6, hang: 0, bend: 0.25, cross: 2, raise: 0.8, mix: 0.5, dark: 0.25, keep: 0.45 },
    flank: { n: 1150, len: [0.035, 0.065], w: 0.036, stand: 0.3, hang: 0.1, bend: 0.2, cross: 1, raise: 0.12, mix: 0.75, dark: 0, keep: 0.08 },
    belly: { n: 460, len: [0.05, 0.1], w: 0.04, stand: 0.15, hang: 0.75, bend: 0.2, cross: 2, raise: 0, mix: 0.65, dark: 0.05, keep: 0.3 },
    cheek: { n: 200, len: [0.045, 0.08], w: 0.04, stand: 0.35, hang: 0.35, bend: 0.25, cross: 2, raise: 0.2, mix: 0.6, dark: 0.05, keep: 0.25 },
    leg: { n: 160, len: [0.022, 0.04], w: 0.03, stand: 0.25, hang: 0.3, bend: 0.15, cross: 1, raise: 0, mix: 0.75, dark: 0, keep: 0.1 },
    tail: { n: 70, len: [0.09, 0.15], w: 0.04, stand: 0.2, hang: 0.6, bend: 0.25, cross: 2, raise: 0.3, mix: 0, dark: 0.35, keep: 0.7 },
  },
  finFace: [0.3, 0.75],
  crestNY: 0.6,
  crestX: 0.2,
  bellyNY: -0.4,
  crownNY: 0.45,
  faceBack: 0.08,
  cheekNX: 0.4,
  cheekZ: [-0.3, 0.03],
  eyeClear: 0.1,
  earClear: 0.12,
  quillClear: 0.03,
  legTop: -0.25,
  tailBack: -0.06,
  sink: 0.004,
  colRoot: [0.03, 0.02, 0.013],
  colMid: [0.12, 0.085, 0.06],
  colTip: [0.32, 0.29, 0.24],
  tipAmt: 0.55,
  hideGain: 1.7,
  hideChroma: 0.3,
  gain: 1.6,
  rough: 0.82,
  trans: 1.1,
  transPow: 3.0,
  transWrap: 0.25,
  rim: 0.6,
  mip: 0.3,
  alphaTest: 0.45,
  wind: 0.55,
  windDir: [0.8, 0.6],
  trail: 0.05,
  accel: 0.012,
  swayMax: 0.6,
  flutter: 0.12,
  flutterHz: 1.6,
  idle: 0.04,
  rageRaise: 0.55,
  raiseRate: 6,
  dead: 0.85,
  deadLie: 0.6,
  key: 1,
};
const M66_U = {
  uM66: { value: new THREE.Vector4(1, 0, 0, 1) },
  uC66: { value: new THREE.Vector4(MANE66.trans, MANE66.transPow, MANE66.transWrap, MANE66.rim) },
  uG66: { value: new THREE.Vector4(MANE66.gain, 0, 0, 0) },
};
const M66_TEX = { tex: null };
const M66_TMP = { v: new THREE.Vector3(), a: new THREE.Vector3(), inv: new THREE.Matrix4(), dl: new THREE.Vector3() };
function mane66Texture() {
  if (M66_TEX.tex) return M66_TEX.tex;
  const W = 64, H = 128, data = new Uint8Array(W * H * 4);
  let s = 6601;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const strands = [];
  for (let i = 0; i < 7; i++) {
    const x0 = 0.12 + 0.76 * (i + 0.5 + (rnd() - 0.5) * 0.7) / 7;
    strands.push({ x0: x0 * W, lean: (rnd() - 0.5) * 0.22 * W + (x0 - 0.5) * 0.25 * W, L: 0.62 + 0.38 * rnd(), w0: 2.0 + 1.6 * rnd(), tone: 0.55 + 0.45 * rnd(), curl: (rnd() - 0.5) * 0.12 * W });
  }
  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    for (let x = 0; x < W; x++) {
      let a = 0, tone = 0, tip = 0;
      for (const st of strands) {
        if (v > st.L) continue;
        const t = v / st.L, cx = st.x0 + st.lean * t + st.curl * t * t;
        const hw = st.w0 * (1 - 0.82 * t);
        const c = Math.max(0, Math.min(1, hw + 0.6 - Math.abs(x + 0.5 - cx))) * Math.min(1, (st.L - v) * H / 2 + 0.3);
        if (c > a) { a = c; tone = st.tone; tip = Math.max(0, Math.min(1, (t - 0.62) / 0.3)); }
      }
      const k = (y * W + x) * 4;
      data[k] = Math.round(255 * tone); data[k + 1] = Math.round(255 * tip); data[k + 2] = 0; data[k + 3] = Math.round(255 * a);
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
  M66_TEX.tex = tex;
  return tex;
}
function mane66HideSampler(m) {
  const img = m && m.map && m.map.image;
  if (!img || !img.width) return null;
  try {
    const W = 512, H = Math.max(1, Math.round(512 * img.height / img.width));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, W, H);
    const px = cx.getImageData(0, 0, W, H).data, flipY = m.map.flipY;
    const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    return (u, v, out) => {
      u %= 1; v %= 1; if (u < 0) u += 1; if (v < 0) v += 1;
      const ix = Math.min(W - 1, Math.floor(u * W)), iy = Math.min(H - 1, Math.floor((flipY ? 1 - v : v) * H)), k = (iy * W + ix) * 4;
      return out.set(lin(px[k]), lin(px[k + 1]), lin(px[k + 2]));
    };
  } catch { return null; }
}
function mane66Material() {
  const T = MANE66;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: T.rough, metalness: 0, side: THREE.DoubleSide, alphaTest: T.alphaTest, alphaToCoverage: FUR_A2C, depthWrite: false });
  m.name = 'Beast Fur Cards 66';
  const uW = { value: new THREE.Vector4(0, 0, 0, 0) };
  m.userData.uW66 = uW;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uM66 = M66_U.uM66; shader.uniforms.uC66 = M66_U.uC66; shader.uniforms.uG66 = M66_U.uG66; shader.uniforms.uW66 = uW;
    shader.uniforms.uTex66 = { value: mane66Texture() };
    shader.uniforms.uBWet66 = BEAST_COAT_U.uBWet;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aR66; attribute vec4 aD66; attribute vec4 aN66; attribute vec4 aU66; attribute vec3 aC66;
        uniform vec4 uM66; uniform vec4 uW66;
        varying vec4 vU66; varying vec3 vC66; varying vec3 vNv66; varying float vK66;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec3 rel = transformed - aR66.xyz;
          float v = aU66.y, len = aR66.w;
          // raise (crest / crown): the tuft turns from its growth direction toward the surface normal; < 0 lies it down
          float rk = uM66.y * aU66.w;
          vec3 ax = cross(aD66.xyz, aN66.xyz); float sa = length(ax);
          if (abs(rk) > 1e-3 && sa > 1e-4) {
            ax /= sa;
            float ang = atan(sa, dot(aD66.xyz, aN66.xyz)) * rk;
            float c = cos(ang), s = sin(ang);
            rel = rel * c + cross(ax, rel) * s + ax * dot(ax, rel) * (1.0 - c);
          }
          // sway: wind + motion trail (part-local, x length), flutter, idle; grows with v^2 (the root stays put)
          float vv = v * v;
          float ph = aU66.z * 37.0 + aR66.x * 9.0 + aR66.z * 7.0;
          float fl = sin(uM66.z * ${(2 * Math.PI * T.flutterHz).toFixed(3)} * (0.8 + 0.4 * aU66.z) + ph);
          vec3 sway = uW66.xyz * (1.0 + ${T.flutter.toFixed(3)} * fl * 3.0);
          sway += aN66.xyz * ${T.idle.toFixed(3)} * sin(uM66.z * 1.7 + ph) * uM66.x;
          transformed = aR66.xyz + rel + sway * vv * len;
          vU66 = aU66; vC66 = aC66; vK66 = aD66.w;
        }`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        vNv66 = normalize(normalMatrix * aN66.xyz);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec4 uM66; uniform vec4 uC66; uniform vec4 uG66; uniform sampler2D uTex66; uniform float uBWet66;
        varying vec4 vU66; varying vec3 vC66; varying vec3 vNv66; varying float vK66;`)
      .replace('#include <map_fragment>', `
        {
          vec4 t66 = texture2D(uTex66, vU66.xy);
          vec2 dx = dFdx(vU66.xy * vec2(64.0, 128.0)), dy = dFdy(vU66.xy * vec2(64.0, 128.0));
          float lod = max(0.0, 0.5 * log2(max(max(dot(dx, dx), dot(dy, dy)), 1e-8)));
          float a = clamp(t66.a * (1.0 + lod * ${T.mip.toFixed(3)}), 0.0, 1.0);
          // fins: full where the hide turns edge-on (the silhouette), thinned where it faces the camera (vK66 kept)
          float face66 = abs(dot(vNv66, normalize(vViewPosition)));
          a *= mix(vK66, 1.0, 1.0 - smoothstep(${T.finFace[0].toFixed(3)}, ${T.finFace[1].toFixed(3)}, face66));
          vec3 c = mix(vec3(${T.colRoot.map((x) => x.toFixed(4)).join(', ')}), vC66, smoothstep(0.0, 0.25, vU66.y));
          c = mix(c, vec3(${T.colTip.map((x) => x.toFixed(4)).join(', ')}), t66.g * ${T.tipAmt.toFixed(3)} * (0.6 + 0.4 * vU66.z));
          c *= 0.7 + 0.6 * t66.r;
          c *= mix(${T.dead.toFixed(3)}, 1.0, uM66.x) * (1.0 - 0.4 * uBWet66);
          diffuseColor.rgb *= c * uG66.x;
          diffuseColor.a *= a;
        }`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(vNormal); // lit by the hide's normal on both faces of the card`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        {
          // sun through the thin tips toward the camera, and a sky rim at the silhouette (MANE66 trans / rim)
          float thin = smoothstep(0.15, 1.0, vU66.y) * uM66.x;
          float edge = 1.0 - abs(dot(vNv66, geometryViewDir));
          #if NUM_DIR_LIGHTS > 0
            float back = pow(clamp(dot(-geometryViewDir, directLight.direction), 0.0, 1.0), uC66.y);
            float behind = clamp(-dot(vNv66, directLight.direction) + 0.3, 0.0, 1.0);
            reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * thin * uC66.x * (back * (0.4 + 0.6 * edge) + uC66.z * behind * edge);
          #endif
          #if defined( RE_IndirectDiffuse )
            reflectedLight.indirectDiffuse += irradiance * diffuseColor.rgb * thin * uC66.w * edge * edge;
          #endif
        }`);
  };
  m.customProgramCacheKey = () => 'beastMane66k' + MANE66.key;
  return m;
}
function mane66Grow(e, ctx) {
  const T = MANE66, { o, off, part } = e;
  const g = o.geometry, pos = g.attributes.position, sn = g.attributes.aSmoothN, nrm = g.attributes.normal, uv = g.attributes.uv, tk = g.attributes.aTusk;
  const idx = g.index ? g.index.array : null, triN = (idx ? idx.length : pos.count) / 3;
  const vi = (t, k) => (idx ? idx[t * 3 + k] : t * 3 + k);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3(), tmp = new THREE.Vector3();
  const nOf = (i, out) => { if (sn) { out.set(sn.getX(i), sn.getY(i), sn.getZ(i)); if (out.lengthSq() > 0.25) return out.normalize(); } return nrm ? out.fromBufferAttribute(nrm, i).normalize() : out.set(0, 1, 0); };
  const face = ctx.face || {};
  const eyes = [face.eyeL, face.eyeR].filter(Boolean), ears = [face.earL, face.earR].filter(Boolean);
  const eyeZ = eyes.length ? eyes.reduce((a, q) => a + q.z, 0) / eyes.length : (face.nose ? face.nose.z - 0.19 : 1.2);
  const eyeY = eyes.length ? eyes.reduce((a, q) => a + q.y, 0) / eyes.length : 1.2;
  const zoneOf = (p, n, local) => {
    if (part === 'Body') return n.y > T.crestNY && Math.abs(p.x) < T.crestX ? 'crest' : n.y < T.bellyNY ? 'belly' : 'flank';
    if (part === 'Head') {
      for (const q of eyes) if (p.distanceTo(q) < T.eyeClear) return null;
      for (const q of ears) if (p.distanceTo(q) < T.earClear) return null;
      const dz = p.z - eyeZ;
      if (Math.abs(n.x) > T.cheekNX && p.y < eyeY - 0.03 && dz > T.cheekZ[0] && dz < T.cheekZ[1]) return 'cheek';
      if (dz > -T.faceBack) return null;
      return n.y > T.crownNY ? 'crown' : 'flank';
    }
    if (part === 'Tail') return local.z < T.tailBack ? 'tail' : null;
    if (/^Leg/.test(part)) return local.y > T.legTop ? 'leg' : null;
    return null;
  };
  const byZone = {};
  for (let t = 0; t < triN; t++) {
    const i0 = vi(t, 0), i1 = vi(t, 1), i2 = vi(t, 2);
    if (tk && (tk.getY(i0) > 0.5 || tk.getY(i1) > 0.5 || tk.getY(i2) > 0.5)) continue;
    A.fromBufferAttribute(pos, i0); B.fromBufferAttribute(pos, i1); C.fromBufferAttribute(pos, i2);
    const area = tmp.subVectors(B, A).cross(P.subVectors(C, A)).length() * 0.5;
    if (!(area > 0)) continue;
    P.copy(A).add(B).add(C).multiplyScalar(1 / 3);
    const local = P.clone();
    P.add(off);
    nOf(i0, N); tmp.copy(N); nOf(i1, N); tmp.add(N); nOf(i2, N); tmp.add(N).normalize();
    const z = zoneOf(P, tmp, local);
    if (!z) continue;
    (byZone[z] ||= { tris: [], cdf: [], sum: 0 });
    const Z = byZone[z]; Z.sum += area; Z.tris.push(t); Z.cdf.push(Z.sum);
  }
  if (ctx.measure) { for (const z in byZone) ctx.zoneArea[z] = (ctx.zoneArea[z] || 0) + byZone[z].sum; return null; }
  const tufts = [];
  const rnd = ctx.rnd, flow = new THREE.Vector3(...(HAIR_FLOW[part] || HAIR_FLOW.Body)).normalize();
  const hideCol = new THREE.Color(), sample = ctx.hideSampler;
  for (const z in byZone) {
    const Z = byZone[z], Zc = T.zones[z];
    const share = ctx.zoneArea[z] ? Z.sum / ctx.zoneArea[z] : 1;
    const n = Math.round(Zc.n * share);
    for (let k = 0; k < n; k++) {
      const r = rnd() * Z.sum;
      let lo = 0, hi = Z.cdf.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (Z.cdf[mid] < r) lo = mid + 1; else hi = mid; }
      const t = Z.tris[lo], i0 = vi(t, 0), i1 = vi(t, 1), i2 = vi(t, 2);
      let b1 = rnd(), b2 = rnd(); if (b1 + b2 > 1) { b1 = 1 - b1; b2 = 1 - b2; }
      const b0 = 1 - b1 - b2;
      A.fromBufferAttribute(pos, i0); B.fromBufferAttribute(pos, i1); C.fromBufferAttribute(pos, i2);
      const p = new THREE.Vector3().addScaledVector(A, b0).addScaledVector(B, b1).addScaledVector(C, b2);
      const nn = new THREE.Vector3();
      nOf(i0, N); nn.addScaledVector(N, b0); nOf(i1, N); nn.addScaledVector(N, b1); nOf(i2, N); nn.addScaledVector(N, b2); nn.normalize();
      let lenK = 1;
      if (part === 'Body' && ctx.spineGrid) {
        const d = ctx.spineDist(p);
        if (d < T.quillClear) continue;
        lenK = 0.45 + 0.55 * Math.min(1, (d - T.quillClear) / (2 * T.quillClear));
      }
      let col = null;
      if (sample && uv) {
        const u = uv.getX(i0) * b0 + uv.getX(i1) * b1 + uv.getX(i2) * b2, v = uv.getY(i0) * b0 + uv.getY(i1) * b1 + uv.getY(i2) * b2;
        col = sample(u, v, hideCol).clone();
        const mx = Math.max(col.r, col.g, col.b), mn = Math.min(col.r, col.g, col.b), ch = mx > 1e-5 ? (mx - mn) / mx : 0;
        if (ch > T.hideChroma) { const l = 0.3 * col.r + 0.59 * col.g + 0.11 * col.b, k = T.hideChroma / ch; col.setRGB(l + (col.r - l) * k, l + (col.g - l) * k, l + (col.b - l) * k); }
      }
      tufts.push({ p, n: nn, z, lenK, col });
    }
  }
  const Zs = T.zones, verts = [];
  const down = new THREE.Vector3(0, -1, 0);
  for (const tf of tufts) {
    const Zc = Zs[tf.z], n = tf.n;
    let fl = flow.clone();
    if (tf.z === 'crest') fl.set(0, 0.05, -1).normalize();
    else if (tf.z === 'crown') fl.set(0, 0.35, -1).normalize();
    else if (tf.z === 'cheek') fl.set(0, -0.6, -1).normalize();
    const tng = fl.clone().addScaledVector(n, -fl.dot(n));
    if (tng.lengthSq() < 1e-4) tng.set(1, 0, 0).addScaledVector(n, -n.x);
    tng.normalize();
    const d = n.clone().multiplyScalar(Zc.stand).addScaledVector(tng, 1 - Zc.stand).normalize();
    if (Zc.hang > 0) d.lerp(down, Zc.hang).normalize();
    if (d.dot(n) < 0.12) d.addScaledVector(n, 0.12 - d.dot(n)).normalize();
    const len = (Zc.len[0] + (Zc.len[1] - Zc.len[0]) * rnd()) * tf.lenK;
    const bendDir = tng.clone().addScaledVector(down, 0.5).normalize();
    const bend = Zc.bend * (0.6 + 0.8 * rnd());
    const root = tf.p.clone().addScaledVector(n, -T.sink);
    const mid = root.clone().addScaledVector(d, len * 0.5).addScaledVector(bendDir, len * bend * 0.15);
    const tip = root.clone().addScaledVector(d, len).addScaledVector(bendDir, len * bend * 0.6);
    const tone = rnd();
    const hc = tf.col ? [tf.col.r * T.hideGain, tf.col.g * T.hideGain, tf.col.b * T.hideGain] : null;
    const pal = T.colMid, dk = 1 - Zc.dark;
    const cc = [0, 1, 2].map((j) => ((hc ? hc[j] * Zc.mix : 0) + pal[j] * (hc ? 1 - Zc.mix : 1)) * dk * (0.75 + 0.5 * tone));
    const sh = n.clone().lerp(d, 0.3).normalize();
    const w1 = new THREE.Vector3().crossVectors(d, n);
    if (w1.lengthSq() < 1e-6) w1.crossVectors(d, tng);
    w1.normalize();
    const w2 = new THREE.Vector3().crossVectors(d, w1).normalize();
    const spin = (rnd() - 0.5) * 0.9, cs = Math.cos(spin), sn2 = Math.sin(spin);
    const a1 = w1.clone().multiplyScalar(cs).addScaledVector(w2, sn2), a2 = w2.clone().multiplyScalar(cs).addScaledVector(w1, -sn2);
    const flipU = rnd() < 0.5;
    const cards = Zc.cross === 2 ? [a2, a1] : [a2];
    for (const ax of cards) {
      const w = Zc.w * (0.8 + 0.4 * rnd());
      const rows = [[root, 1.0, 0], [mid, 0.85, 0.5], [tip, 0.6, 1]];
      const base = verts.length;
      for (const [q, ws, v] of rows) for (const s of [-0.5, 0.5]) {
        verts.push({ p: q.clone().addScaledVector(ax, s * w * ws), u: flipU ? 0.5 - s : 0.5 + s, v, root, len, d, n, sh, tone, raise: Zc.raise, keep: Zc.keep, cc });
      }
    }
  }
  if (!verts.length) return null;
  const nV = verts.length, P3 = new Float32Array(nV * 3), N3 = new Float32Array(nV * 3), R4 = new Float32Array(nV * 4), D4 = new Float32Array(nV * 4), NN4 = new Float32Array(nV * 4), U4 = new Float32Array(nV * 4), C3 = new Float32Array(nV * 3);
  verts.forEach((q, i) => {
    P3.set([q.p.x, q.p.y, q.p.z], i * 3); N3.set([q.sh.x, q.sh.y, q.sh.z], i * 3);
    R4.set([q.root.x, q.root.y, q.root.z, q.len], i * 4); D4.set([q.d.x, q.d.y, q.d.z, q.keep], i * 4);
    NN4.set([q.n.x, q.n.y, q.n.z, 0], i * 4); U4.set([q.u, q.v, q.tone, q.raise], i * 4); C3.set(q.cc, i * 3);
  });
  const ind = [];
  for (let b = 0; b < nV; b += 6) for (const r of [0, 2]) { const a = b + r; ind.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P3, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N3, 3));
  geo.setAttribute('aR66', new THREE.BufferAttribute(R4, 4)); geo.setAttribute('aD66', new THREE.BufferAttribute(D4, 4));
  geo.setAttribute('aN66', new THREE.BufferAttribute(NN4, 4)); geo.setAttribute('aU66', new THREE.BufferAttribute(U4, 4));
  geo.setAttribute('aC66', new THREE.BufferAttribute(C3, 3));
  geo.setIndex(ind);
  geo.computeBoundingSphere(); geo.boundingSphere.radius += 0.08;
  const counts = {};
  for (const tf of tufts) counts[tf.z] = (counts[tf.z] || 0) + 1;
  return { geo, tufts: tufts.length, cards: nV / 6, tris: ind.length / 3, counts };
}
export const FUR70 = {
  on: 1,
  seed: 70,
  zones: {
    crest: { n: 760, len: [0.075, 0.135], w: 0.055, stand: 0.66, hang: 0, bend: 0.28, cross: 2, raise: 1, mix: 0.5, dark: 0.2, keep: 0.55, atlas: 0.5, clumpR: 0.035, clump: 0.45, spin: 0.7, twist: 0.3, shadeOut: 0, gain: 1, mud: 0, wall: 0, curve: 0, farW: 1.3, env: 1 },
    crown: { n: 210, len: [0.055, 0.095], w: 0.05, stand: 0.6, hang: 0, bend: 0.25, cross: 2, raise: 0.8, mix: 0.55, dark: 0.18, keep: 0.45, atlas: 0.4, clumpR: 0.03, clump: 0.45, spin: 0.6, twist: 0.3, shadeOut: 0, gain: 1, mud: 0, wall: 0, curve: 0, farW: 1.3, env: 1 },
    flank: { n: 950, len: [0.038, 0.07], w: 0.044, stand: 0.26, hang: 0.08, bend: 0.22, cross: 1, raise: 0.12, mix: 0.8, dark: 0, keep: 0.1, atlas: 0.15, clumpR: 0.032, clump: 0.55, spin: 0.25, twist: 0.5, shadeOut: 0, gain: 1, mud: 0.25, wall: 0.7, curve: 0, farW: 1, env: 0 },
    belly: { n: 760, len: [0.06, 0.12], w: 0.075, stand: 0.12, hang: 0.8, bend: 0.18, cross: 1.25, raise: 0, mix: 0.75, dark: 0, keep: 0.55, atlas: 0.85, clumpR: 0.03, clump: 0.35, spin: 0.2, twist: 0.25, shadeOut: 0.55, gain: 1.15, mud: 0.45, wall: 1, curve: 0.45, farW: 2.2, env: 1 },
    cheek: { n: 190, len: [0.045, 0.08], w: 0.045, stand: 0.35, hang: 0.35, bend: 0.25, cross: 2, raise: 0.2, mix: 0.65, dark: 0.05, keep: 0.25, atlas: 0.5, clumpR: 0.025, clump: 0.4, spin: 0.5, twist: 0.3, shadeOut: 0.2, gain: 1, mud: 0, wall: 0.4, curve: 0, farW: 1.3, env: 1 },
    leg: { n: 160, len: [0.024, 0.042], w: 0.034, stand: 0.25, hang: 0.3, bend: 0.15, cross: 1, raise: 0, mix: 0.8, dark: 0, keep: 0.12, atlas: 0.2, clumpR: 0.025, clump: 0.55, spin: 0.3, twist: 0.5, shadeOut: 0.3, gain: 1, mud: 0.5, wall: 1, curve: 0, farW: 1, env: 0 },
    shin: { n: 230, len: [0.016, 0.03], w: 0.03, stand: 0.2, hang: 0.4, bend: 0.12, cross: 1, raise: 0, mix: 0.8, dark: 0.05, keep: 0.2, atlas: 0, clumpR: 0.022, clump: 0.7, spin: 0.3, twist: 0.5, shadeOut: 0.3, gain: 1, mud: 0.9, wall: 1, curve: 0, farW: 1, env: 0 },
    tail: { n: 70, len: [0.09, 0.15], w: 0.045, stand: 0.2, hang: 0.6, bend: 0.25, cross: 2, raise: 0.3, mix: 0, dark: 0.3, keep: 0.7, atlas: 0.6, clumpR: 0.03, clump: 0.5, spin: 0.6, twist: 0.3, shadeOut: 0, gain: 1, mud: 0.2, wall: 0.5, curve: 0, farW: 1.4, env: 1 },
  },
  shinFloor: 0.16,
  flowDown: [0.15, 1.1],
  clumpSpread: 0.3,
  wetPull: 0.85,
  wetSpread: 0.1,
  lenWave: 0.35,
  rootK: 0.85,
  colTip: [0.36, 0.33, 0.29],
  tipAmt: 0.5,
  toneVar: 0.3,
  farDist: [5, 13],
  envLod: [1.8, 3.0],
  mip: 0.15,
  kk: [-0.12, 0.14, 90, 28],
  kkAmt: [0.05, 0.14],
  twist: 1,
  wetClump: 1,
  mudStiff: 0.65,
  mudAmt: 0.85,
  tipMud: 0.45,
  key: 1,
};
const F70_U = {
  uK70: { value: new THREE.Vector4(...FUR70.kk) },
  uE70: { value: new THREE.Vector4(FUR70.kkAmt[0], FUR70.kkAmt[1], FUR70.mudAmt, FUR70.tipMud) },
  uF70: { value: new THREE.Vector4(FUR70.twist, FUR70.wetClump, FUR70.mudStiff, 0) },
};
export const RIM83B = {
  hide: { smooth: 0.6, pow: 3.5, sky: 0.3, sun: 0.7, tipMix: 0.4 },
  fur: { sky: 0.36, trans: 0.7, transPow: 2.0, transCol: [1.0, 0.72, 0.45], transMix: 0.6 },
  side: 0.45, down: 0.1, skySat: 0.55,
  back: [-0.25, 0.85], wrap: 0.5, gate: [-0.45, 0.0],
  warmCol: [1.18, 0.9, 0.66], coolCol: [0.9, 0.98, 1.12],
};
const F70_TEX = { tex: null };
function fur70Texture() {
  if (F70_TEX.tex) return F70_TEX.tex;
  const W = 128, H = 128, HW = 64, cov = new Float32Array(W * H), tone = new Float32Array(W * H), tipM = new Float32Array(W * H);
  let s = 7001;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const draw = (x0h, strands) => {
    for (let y = 0; y < H; y++) {
      const v = (y + 0.5) / H;
      for (let x = 0; x < HW; x++) {
        let a = 0, tn = 0, tp = 0;
        for (const st of strands) {
          if (v > st.L) continue;
          const t = v / st.L, cx = st.cx(t);
          const hw = st.w0 * (1 - 0.8 * t);
          const c = Math.max(0, Math.min(1, hw + 0.6 - Math.abs(x + 0.5 - cx))) * Math.min(1, (st.L - v) * H / 2 + 0.3);
          if (c > a) { a = c; tn = st.tone; tp = Math.max(0, Math.min(1, (t - 0.58) / 0.32)); }
        }
        const k = y * W + x0h + x;
        cov[k] = a; tone[k] = tn; tipM[k] = tp;
      }
    }
  };
  const lock = [];
  const tipX = HW * (0.5 + (rnd() - 0.5) * 0.1);
  for (let i = 0; i < 9; i++) {
    const x0 = 6 + (HW - 12) * (i + 0.5 + (rnd() - 0.5) * 0.6) / 9, conv = 0.65 + 0.3 * rnd(), wob = (rnd() - 0.5) * 3;
    lock.push({ L: 0.72 + 0.28 * rnd(), w0: 1.7 + 1.0 * rnd(), tone: 0.6 + 0.4 * rnd(), cx: (t) => x0 + (tipX + wob - x0) * conv * Math.pow(t, 1.2) });
  }
  draw(0, lock);
  const fr = [];
  for (let i = 0; i < 13; i++) {
    const x0 = 5 + (HW - 10) * (i + 0.5 + (rnd() - 0.5) * 0.7) / 13, lean = (rnd() - 0.5) * 8 + (x0 - HW / 2) * 0.12, curl = (rnd() - 0.5) * 5;
    fr.push({ L: 0.45 + 0.55 * Math.pow(rnd(), 0.6), w0: 1.4 + 0.9 * rnd(), tone: 0.6 + 0.4 * rnd(), cx: (t) => x0 + lean * t + curl * t * t });
  }
  draw(HW, fr);
  const env = new Float32Array(W * H), tmpA = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h0 = x < HW ? 0 : HW; let sum = 0, n = 0;
    for (let d = -7; d <= 7; d++) { const xx = x + d; if (xx < h0 || xx >= h0 + HW) continue; sum += cov[y * W + xx]; n++; }
    tmpA[y * W + x] = sum / Math.max(1, n);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let sum = 0, n = 0;
    for (let d = -4; d <= 4; d++) { const yy = y + d; if (yy < 0 || yy >= H) continue; sum += tmpA[yy * W + x]; n++; }
    env[y * W + x] = Math.min(1, (sum / Math.max(1, n)) * 2.4);
  }
  const data = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const xh = i % W % HW;
    const edge = xh < 2 || xh > HW - 3 ? 0 : 1;
    data[i * 4] = Math.round(255 * tone[i]); data[i * 4 + 1] = Math.round(255 * tipM[i]);
    data[i * 4 + 2] = Math.round(255 * env[i] * edge); data[i * 4 + 3] = Math.round(255 * cov[i] * edge);
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
  F70_TEX.tex = tex;
  return tex;
}
const F122_TEX = { tex: null };
function fur122Texture() {
  if (F122_TEX.tex) return F122_TEX.tex;
  const C = BRISTLE122.card, c01 = (x) => Math.max(0, Math.min(1, x));
  let s = 12201;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const lock = [], fringe = [];
  const tipX = 0.5 + (rnd() - 0.5) * 0.1;
  for (let i = 0; i < C.lockN; i++) {
    const x0 = 0.1 + 0.8 * (i + 0.5 + (rnd() - 0.5) * 0.6) / C.lockN, conv = 0.62 + 0.3 * rnd(), wob = (rnd() - 0.5) * 0.05;
    lock.push({ L: (0.6 + 0.4 * (1 - Math.abs(x0 - 0.5) * 1.5)) * (0.82 + 0.18 * rnd()), w0: C.w0 * (0.75 + 0.5 * rnd()), tone: 0.6 + 0.4 * rnd(), cx: (t) => x0 + (tipX + wob - x0) * conv * Math.pow(t, 1.2) });
  }
  for (let i = 0; i < C.fringeN; i++) {
    const x0 = 0.08 + 0.84 * (i + 0.5 + (rnd() - 0.5) * 0.7) / C.fringeN, lean = (rnd() - 0.5) * 0.12 + (x0 - 0.5) * 0.12, curl = (rnd() - 0.5) * 0.08;
    fringe.push({ L: 0.45 + 0.55 * Math.pow(rnd(), 0.6), w0: C.w0 * (0.65 + 0.45 * rnd()), tone: 0.6 + 0.4 * rnd(), cx: (t) => x0 + lean * t + curl * t * t });
  }
  const level = (w, h) => {
    const data = new Uint8Array(w * h * 4), hwT = Math.max(1, w >> 1);
    for (let half = 0; half < (w > 1 ? 2 : 1); half++) {
      const all = half ? fringe : lock, N = all.length;
      const n = Math.max(1, Math.min(N, Math.floor(hwT / C.perStrand)));
      const keep = [];
      for (let k = 0; k < n; k++) keep.push(all[Math.min(N - 1, Math.floor((k + 0.5) * N / n))]);
      const widen = Math.pow(N / n, 0.6), minHw = C.minTexel / hwT;
      for (let y = 0; y < h; y++) for (let x = 0; x < hwT; x++) {
        let aS = 0, rS = 0, gS = 0, bS = 0;
        for (let q = 0; q < 4; q++) {
          const xn = (x + 0.25 + 0.5 * (q & 1)) / hwT, v = (y + 0.25 + 0.5 * (q >> 1)) / h;
          let bp = -1e9, bt = 0.8, bg = 0, bb = 0;
          for (const st of keep) {
            const t = Math.min(1, v / st.L);
            const hw = Math.max(st.w0 * widen * (1 - C.taper * Math.pow(t, 1.3)), minHw);
            let p = 1 - Math.abs(xn - st.cx(t)) / hw;
            if (v > st.L) p -= (v - st.L) * 14;
            if (p > bp) { bp = p; bt = st.tone; bg = c01((t - 0.58) / 0.32); bb = c01((st.L - v) / (C.tipFade * st.L)); }
          }
          aS += c01(bp) * c01(Math.min(xn, 1 - xn) / 0.05);
          rS += bt; gS += bg; bS += bb;
        }
        const k = (y * w + half * hwT + x) * 4;
        data[k] = Math.round(255 * rS / 4); data[k + 1] = Math.round(255 * gS / 4); data[k + 2] = Math.round(255 * bS / 4);
        data[k + 3] = w > 1 ? Math.round(255 * aS / 4) : 0;
      }
    }
    return { data, width: w, height: h };
  };
  const mips = [];
  for (let w = C.w, h = C.h, guard = 0; guard < 16; guard++) {
    mips.push(level(w, h));
    if (w === 1 && h === 1) break;
    w = Math.max(1, w >> 1); h = Math.max(1, h >> 1);
  }
  const tex = new THREE.DataTexture(mips[0].data, C.w, C.h, THREE.RGBAFormat);
  tex.mipmaps = mips; tex.generateMipmaps = false;
  tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 1;
  tex.needsUpdate = true;
  F122_TEX.tex = tex;
  return tex;
}
const F70_TEXU = { get value() { return BRISTLE122.on ? fur122Texture() : fur70Texture(); }, set value(v) {   } };
function fur70Material() {
  const T = FUR70, T6 = MANE66;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: T6.rough, metalness: 0, side: THREE.DoubleSide, alphaTest: T6.alphaTest, alphaToCoverage: FUR_A2C, depthWrite: false });
  m.name = 'Beast Fur Cards 70';
  m.userData.uW66 = { value: new THREE.Vector4(0, 0, 0, 0) };
  m.userData.uCam70 = { value: new THREE.Vector4(0, 0, 0, 0) };
  m.userData.uOff106 = { value: new THREE.Vector3() };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uM66 = M66_U.uM66; shader.uniforms.uC66 = M66_U.uC66; shader.uniforms.uG66 = M66_U.uG66;
    shader.uniforms.uW66 = m.userData.uW66; shader.uniforms.uCam70 = m.userData.uCam70;
    shader.uniforms.uK70 = F70_U.uK70; shader.uniforms.uE70 = F70_U.uE70; shader.uniforms.uF70 = F70_U.uF70;
    shader.uniforms.uTex70 = F70_TEXU;
    shader.uniforms.uB122 = B122_U.uB122;
    shader.uniforms.uRim83 = WX_UNIFORMS.uRim83;
    shader.uniforms.uCo103 = COAT103_U.uCo103;
    shader.uniforms.uH115a = HIDE115_U.uH115a; shader.uniforms.uH115c = HIDE115_U.uH115c;
    shader.uniforms.uM132 = M132_U.uM132;
    if (BEAST139.on) shader.uniforms.uM132d = M132_U.uM132d;
    if (MAT221.on) shader.uniforms.uR221 = MAT221_U.uR221;
    shader.uniforms.uS106N = S106_U.uS106N; shader.uniforms.uS106P = S106_U.uS106P;
    shader.uniforms.uS106D = S106_U.uS106D; shader.uniforms.uS106M = S106_U.uS106M;
    shader.uniforms.uOff106 = m.userData.uOff106;
    shader.uniforms.uBWet66 = BEAST_COAT_U.uBWet; shader.uniforms.uBMud70 = BEAST_COAT_U.uBMud;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aR66; attribute vec4 aD66; attribute vec4 aN66; attribute vec4 aU66; attribute vec4 aC66;
        attribute vec4 aA70; attribute vec4 aT70; attribute vec4 aK70;
        uniform vec4 uM66; uniform vec4 uW66; uniform vec4 uCam70; uniform vec4 uF70; uniform float uBWet66;
        uniform int uS106N; uniform vec4 uS106P[${SCAR106.max}]; uniform vec4 uS106D[${SCAR106.max}]; uniform vec4 uS106M[${SCAR106.max}]; uniform vec3 uOff106; // big pass 106 (see SCAR106)
        varying vec4 vU66; varying vec3 vC66; varying vec3 vNv66; varying float vK66; varying vec3 vT70; varying vec2 vM70; varying float vEnv70;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          // (FUR70) twist the card partly toward the camera round the strand (thickness close up)
          vec3 ctr = transformed - aA70.xyz * aA70.w;
          vec3 bb = cross(aT70.xyz, uCam70.xyz - ctr);
          float bl = length(bb);
          // at range the cards widen (zone farW) so neighbours overlap into one soft edge instead of dots
          float far70 = smoothstep(${T.farDist[0].toFixed(2)}, ${T.farDist[1].toFixed(2)}, length(uCam70.xyz - aR66.xyz) * uCam70.w);
          float wk70 = mix(1.0, abs(aC66.w), far70);
          vEnv70 = aC66.w > 0.0 ? 1.0 : 0.0;
          vec3 ax70 = aA70.xyz;
          if (bl > 1e-6 && aN66.w > 0.0) {
            bb /= bl; bb *= dot(bb, aA70.xyz) < 0.0 ? -1.0 : 1.0;
            ax70 = normalize(mix(aA70.xyz, bb, clamp(aN66.w * uF70.x * (1.0 - far70), 0.0, 1.0)) + 1e-5); // close range only (at range it speckled the silhouette)
          }
          transformed = ctr + ax70 * aA70.w * wk70;
          // (FUR70) rain pulls the clumps into wet spikes
          transformed += aK70.xyz * aU66.y * aU66.y * uBWet66 * uF70.y;
          vec3 rel = transformed - aR66.xyz;
          float v = aU66.y, len = aR66.w;
          float rk = uM66.y * aU66.w;
          vec3 ax = cross(aD66.xyz, aN66.xyz); float sa = length(ax);
          if (abs(rk) > 1e-3 && sa > 1e-4) {
            ax /= sa;
            float ang = atan(sa, dot(aD66.xyz, aN66.xyz)) * rk;
            float c = cos(ang), s = sin(ang);
            rel = rel * c + cross(ax, rel) * s + ax * dot(ax, rel) * (1.0 - c);
          }
          float vv = v * v;
          float ph = aU66.z * 37.0 + aR66.x * 9.0 + aR66.z * 7.0;
          float fl = sin(uM66.z * ${(2 * Math.PI * T6.flutterHz).toFixed(3)} * (0.8 + 0.4 * aU66.z) + ph);
          vec3 sway = uW66.xyz * (1.0 + ${T6.flutter.toFixed(3)} * fl * 3.0);
          sway += aN66.xyz * ${T6.idle.toFixed(3)} * sin(uM66.z * 1.7 + ph) * uM66.x;
          sway *= 1.0 - uF70.z * aT70.w;
          transformed = aR66.xyz + rel + sway * vv * len;
          // big pass 106 (see SCAR106): cards rooted in a healed scar's margin shorten and lean away from its line
          // (the bristles part round the scar instead of covering it). Root, middle and tip of the lying card are
          // tested: a card rooted outside the margin but lying across the scar is cut back too.
          if (uS106N > 0) {
            vec3 r6 = aR66.xyz + uOff106;
            vec3 t6 = aD66.xyz * aR66.w;
            float k6 = 0.0; vec3 lean6 = vec3(0.0);
            for (int i = 0; i < ${SCAR106.max}; i++) {
              if (i >= uS106N) break;
              vec3 q6 = r6 - uS106P[i].xyz;
              vec3 n6 = uS106M[i].xyz;
              if (abs(dot(q6, n6)) > 0.09) continue;
              vec3 d6 = uS106D[i].xyz;
              vec3 b6 = normalize(cross(n6, d6) + 1e-6);
              float hl6 = uS106P[i].w * ${SCAR106.len.toFixed(3)};
              float sg6 = fract(dot(uS106P[i].xyz, vec3(17.13, 31.7, 7.31))) > 0.5 ? 1.0 : -1.0;
              float m6 = 0.0, xr6 = 0.0;
              for (int j = 0; j < 3; j++) {
                vec3 qj = q6 + t6 * (float(j) * 0.45);
                float uj = dot(qj, d6) / max(hl6, 1e-4);
                float xj = dot(qj, b6) - (uj * uj - 0.33) * hl6 * ${SCAR106.bow.toFixed(3)} * sg6;
                if (j == 0) xr6 = xj;
                m6 = max(m6, (1.0 - smoothstep(uS106D[i].w * 0.55, uS106D[i].w * 1.25, abs(xj))) * (1.0 - smoothstep(0.85, 1.1, abs(uj))));
              }
              if (m6 > k6) { k6 = m6; lean6 = b6 * (xr6 < 0.0 ? -1.0 : 1.0); }
            }
            if (k6 > 0.0) {
              vec3 rel6 = transformed - aR66.xyz;
              transformed = aR66.xyz + rel6 * (1.0 - ${SCAR106.cardShort.toFixed(3)} * k6) + lean6 * ${SCAR106.cardLean.toFixed(3)} * k6 * vv * len;
            }
          }
          vU66 = aU66; vC66 = aC66.rgb; vK66 = aD66.w; vM70 = vec2(aT70.w, aK70.w);
        }`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
        vNv66 = normalize(normalMatrix * aN66.xyz);
        vT70 = normalMatrix * aT70.xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec4 uM66; uniform vec4 uC66; uniform vec4 uG66; uniform sampler2D uTex70; uniform float uBWet66; uniform vec4 uBMud70;
        uniform vec4 uK70; uniform vec4 uE70; uniform vec4 uRim83; uniform vec4 uCo103; uniform vec4 uH115a; uniform vec4 uH115c; uniform vec4 uB122;
        uniform vec4 uM132; // big pass 132 (see MANE132)
        ${BEAST139.on ? 'uniform vec4 uM132d; // big pass 144 (see BEAST144)' : ''}
        ${MAT221.on ? 'uniform vec4 uR221; float gR221 = 0.0; float gR221L = 1.0; // MAT221 (see boar221.js MAT221.ridge)' : ''}
        ${H115_SKY_GLSL}
        varying vec4 vU66; varying vec3 vC66; varying vec3 vNv66; varying float vK66; varying vec3 vT70; varying vec2 vM70; varying float vEnv70;`)
      .replace('#include <map_fragment>', `
        float spk70 = 0.0;
        {
          // (big pass 122: without MSAA a coarser level - fewer, thicker spikes instead of 1-px stair lines)
          vec4 t70 = texture2D(uTex70, vU66.xy, uB122.x * ${(FUR_A2C ? 0 : BRISTLE122.card.lowBias).toFixed(2)});
          vec2 dx = dFdx(vU66.xy * 128.0), dy = dFdy(vU66.xy * 128.0);
          float lod = max(0.0, 0.5 * log2(max(max(dot(dx, dx), dot(dy, dy)), 1e-8)));
          float aS = clamp(t70.a * (1.0 + lod * ${T.mip.toFixed(3)}), 0.0, 1.0);
          // at range the strands give way to the card's soft envelope: neighbouring cards merge into one ragged edge
          float a = mix(aS, max(aS, t70.b), vEnv70 * smoothstep(${T.envLod[0].toFixed(3)}, ${T.envLod[1].toFixed(3)}, lod));
          float face66 = abs(dot(vNv66, normalize(vViewPosition)));
          float fin66 = mix(vK66, 1.0, 1.0 - smoothstep(${T6.finFace[0].toFixed(3)}, ${T6.finFace[1].toFixed(3)}, face66));
          a *= fin66;
          // big pass 122 (see BRISTLE122.card): a = the profile across a strand, b = the fade toward its own end. The
          // threshold rises along that fade (the strand narrows to a point); the edge is one pixel wide, from the
          // profile's own screen derivative (coverage for alpha-to-coverage; cut at 0.5 without MSAA)
          float p22 = t70.a * fin66;
          float fw22 = max(fwidth(p22), 0.03);
          if (uB122.x > 0.5) {
            float th22 = mix(${BRISTLE122.card.thTip.toFixed(3)}, ${BRISTLE122.card.th.toFixed(3)}, smoothstep(0.0, ${BRISTLE122.card.tipRamp.toFixed(3)}, t70.b));
            a = clamp((p22 - th22) / fw22 + 0.5, 0.0, 1.0);
          }
          // roots take the hide colour under them, tips grizzle to silver-brown
          // big pass 103 (see COAT103.cardCap): the card colour sampled from the painted map is capped to the graded
          // hide's value (pale painted patches made pale cards: a beige boar with the dark hide showing as spots)
          vec3 c66 = vC66 * mix(1.0, min(1.0, uCo103.z / max(dot(vC66, vec3(0.3, 0.59, 0.11)), 1e-4)), uCo103.x);
          vec3 c = mix(c66 * ${T.rootK.toFixed(3)}, c66, smoothstep(0.0, 0.3, vU66.y));
          c = mix(c, mix(vec3(${T.colTip.map((x) => x.toFixed(4)).join(', ')}), ${v3(COAT103.cardTipCol)}, uCo103.x),
                  t70.g * mix(${T.tipAmt.toFixed(3)}, uCo103.w, uCo103.x) * (0.6 + 0.4 * vU66.z));
          ${MAT221.on ? `// MAT221 (see boar221.js MAT221.ridge): the crest cards (zone raise ~1; the crown's at half) dark brown-black,
          // a dark tip, little rim / lit-through light (below)
          gR221 = uR221.x * max(smoothstep(${MAT221.ridge.raise[0].toFixed(3)}, ${MAT221.ridge.raise[1].toFixed(3)}, vU66.w), ${MAT221.ridge.crownK.toFixed(3)} * smoothstep(0.7, 0.8, vU66.w));
          gR221L = mix(1.0, uR221.y, gR221);
          c = mix(c, mix(${v3(MAT221.ridge.col)}, ${v3(MAT221.ridge.tip)}, t70.g) * (0.8 + 0.4 * vU66.z), gR221);` : ''}
          c *= ${(1 - T.toneVar / 2).toFixed(3)} + ${T.toneVar.toFixed(3)} * t70.r;
          c *= mix(${T6.dead.toFixed(3)}, 1.0, uM66.x) * (1.0 - 0.4 * uBWet66);
          diffuseColor.rgb *= c * uG66.x;
          // caked mud: static dried (vM70.x) + the wallow (vM70.y x cover), from the root, thinner at the tip
          float wl = vM70.y * uBMud70.x;
          float md = clamp(vM70.x + wl, 0.0, 1.0) * mix(uE70.z, uE70.w, smoothstep(0.3, 1.0, vU66.y));
          vec3 wlCol = mix(${v3(COAT_WET.mudFreshCol)}, ${v3(COAT_WET.mudCrustCol)}, uBMud70.y);
          vec3 mdCol = mix(mix(${v3(MUD.dryCol)}, ${v3(MUD.wetCol)}, uBWet66 * ${COAT_WET.mudRewet.toFixed(3)}), wlCol, clamp(wl / max(1e-3, vM70.x + wl), 0.0, 1.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, mdCol * (0.85 + 0.3 * t70.r), md);
          diffuseColor.a *= a;
          // strand sheen mask: per strand (tone), none on caked mud (fresh wallow mud and rain: wet glint)
          spk70 = (0.5 + t70.r) * (1.0 - md) + md * (1.0 - uBMud70.y) * step(0.001, wl) * 0.6;
          spk70 *= 1.0 + 1.2 * uBWet66;
        }`)
      .replace('#include <alphatest_fragment>', `
        #ifdef USE_ALPHATEST
          if (uB122.x > 0.5) {
            #ifdef ALPHA_TO_COVERAGE
              if (diffuseColor.a < 0.02) discard;
            #else
              if (diffuseColor.a < 0.5) discard;
            #endif
          } else {
            #include <alphatest_fragment>
          }
        #endif`)
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        normal = normalize(vNormal); // lit by the (turned) hide normal on both faces of the card`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        {
          #if defined( RE_IndirectDiffuse ) && NUM_HEMI_LIGHTS > 0
            // big pass 115 (see HIDE115.skyWarm): the cards' sky fill takes the same warm-neutral hue as the hide's
            if (uH115c.x > 0.0) irradiance *= h115SkyC(hemisphereLights[0].skyColor, uH115c.x);
          #endif
          float thin = smoothstep(0.15, 1.0, vU66.y) * uM66.x;
          float edge = 1.0 - abs(dot(vNv66, geometryViewDir));
          #if NUM_DIR_LIGHTS > 0
            float back = pow(clamp(dot(-geometryViewDir, directLight.direction), 0.0, 1.0), uC66.y);
            float behind = clamp(-dot(vNv66, directLight.direction) + 0.3, 0.0, 1.0);
            reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * thin * uC66.x * (back * (0.4 + 0.6 * edge) + uC66.z * behind * edge)${MAT221.on ? ' * gR221L' : ''};
            // (FUR70) Kajiya-Kay along the strand: two lobes shifted along the normal
            vec3 Tv = normalize(vT70 + 1e-5);
            vec3 H70 = normalize(directLight.direction + geometryViewDir);
            vec3 T1 = normalize(Tv + uK70.x * normal), T2 = normalize(Tv + uK70.y * normal);
            float h1 = dot(T1, H70), h2 = dot(T2, H70);
            float s1 = pow(sqrt(max(0.0, 1.0 - h1 * h1)), uK70.z), s2 = pow(sqrt(max(0.0, 1.0 - h2 * h2)), uK70.w);
            float wrap = clamp(dot(normal, directLight.direction) * 0.5 + 0.5, 0.0, 1.0); wrap *= wrap;
            reflectedLight.directSpecular += directLight.color * wrap * spk70 * uM66.x * (uE70.x * s1 + uE70.y * s2 * diffuseColor.rgb * 3.0 * vec3(1.0, 0.92, 0.8))${MAT221.on ? ' * gR221L' : ''};
            if (uH115a.z > 0.0) { // big pass 115 (see HIDE115.cardCarry): the hide's carried light on the cards too (not
              // masked by the boar's own shadow, cut to shadeKeep where the sun does not reach its surroundings), so
              // the cards on the side away from the sun and in tree shade sit at the hide's value, not as black holes
              float h5Car = 1.0;
              #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
                if (receiveShadow) {
                  DirectionalLightShadow h5Sh = directionalLightShadows[0];
                  h5Car = h115Keep(directionalLights[0].color, uH115c.y, uH115a.y, getShadow(directionalShadowMap[0], h5Sh.shadowMapSize, h5Sh.shadowIntensity, ${(-HIDE115.envReach / 130).toFixed(5)}, h5Sh.shadowRadius, vDirectionalShadowCoord[0]));
                }
              #endif
              float h5Nl = clamp(dot(normal, directionalLights[0].direction), 0.0, 1.0);
              // pass 130 (see DUSK130): the same cut as the hide's carried light under the dusk sun, lens toward the sun
              vec3 c30Sc = directionalLights[0].color;
              float c30Mx = max(c30Sc.r, max(c30Sc.g, c30Sc.b)), c30Mn = min(c30Sc.r, min(c30Sc.g, c30Sc.b));
              float c30Cr = mix(1.0, uH115c.w, uH115c.z * smoothstep(${BRISTLE122.rimSat[0].toFixed(3)}, ${BRISTLE122.rimSat[1].toFixed(3)}, 1.0 - c30Mn / max(c30Mx, 1e-4)) * smoothstep(0.1, 0.7, dot(-normalize(vViewPosition), directionalLights[0].direction)));
              reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * (0.035 + 0.025 * (1.0 - h5Nl)) * h5Car * uH115a.z * uM66.x * c30Cr;
            }
          #endif
          #if defined( RE_IndirectDiffuse )
            reflectedLight.indirectDiffuse += irradiance * diffuseColor.rgb * thin * uC66.w * edge * edge;
          #endif
          if (uRim83.x + uRim83.y > 0.001) { // big pass 83 (see RIM83B.fur): sky rim and warm sun through the tips
            const vec3 qLw = vec3(0.3, 0.59, 0.11);
            float qE2 = edge * edge;
            vec3 qHue = diffuseColor.rgb / max(dot(diffuseColor.rgb, qLw), 0.02);
            #if NUM_HEMI_LIGHTS > 0
              vec3 qSkyC = hemisphereLights[0].skyColor;
            #else
              vec3 qSkyC = vec3(0.5);
            #endif
            vec3 qTint = mix(mix(vec3(1.0), qSkyC / max(dot(qSkyC, qLw), 1e-4), ${RIM83B.skySat.toFixed(2)}), ${v3(RIM83B.coolCol)}, clamp(uRim83.w, 0.0, 1.0));
            float qUpN = dot(vNv66, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
            float qSkyW = mix(${RIM83B.side.toFixed(2)}, 1.0, smoothstep(0.0, 0.8, qUpN)) * mix(${RIM83B.down.toFixed(2)}, 1.0, smoothstep(-0.7, 0.0, qUpN));
            #if defined( RE_IndirectDiffuse )
              reflectedLight.indirectDiffuse += dot(irradiance, qLw) * RECIPROCAL_PI * qE2 * qSkyW * ${RIM83B.fur.sky.toFixed(3)} * uRim83.x * uM66.x
                * qTint * mix(vec3(1.0), qHue, 0.4)${MAT221.on ? ' * gR221L' : ''};
            #endif
            #if NUM_DIR_LIGHTS > 0
              // pass 130 (see DUSK130): under the dusk sun the lit-through tips keep uH115c.w of themselves
              vec3 d30Sc = directionalLights[0].color;
              float d30Mx = max(d30Sc.r, max(d30Sc.g, d30Sc.b)), d30Mn = min(d30Sc.r, min(d30Sc.g, d30Sc.b));
              float d30Bk = mix(1.0, uH115c.w, uH115c.z * smoothstep(${BRISTLE122.rimSat[0].toFixed(3)}, ${BRISTLE122.rimSat[1].toFixed(3)}, 1.0 - d30Mn / max(d30Mx, 1e-4)));
              float qBk = pow(clamp(dot(-geometryViewDir, directLight.direction) * 0.5 + 0.5, 0.0, 1.0), ${RIM83B.fur.transPow.toFixed(2)});
              vec3 qTr = mix(${v3(RIM83B.fur.transCol)}, qHue * ${v3(RIM83B.fur.transCol)}, ${RIM83B.fur.transMix.toFixed(2)})
                * mix(vec3(1.0), ${v3(RIM83B.warmCol)}, clamp(uRim83.z, 0.0, 1.0));
              reflectedLight.directDiffuse += directLight.color * RECIPROCAL_PI * qTr * thin * (0.3 + 0.7 * edge) * qBk * ${RIM83B.fur.trans.toFixed(3)} * uRim83.y
                * smoothstep(-0.1, 0.4, dot(-geometryViewDir, directLight.direction)) * d30Bk${MAT221.on ? ' * gR221L' : ''};
            #endif
          }
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          if (uM132.x > 0.5) {
            vec3 m32Sc = directionalLights[NUM_DIR_LIGHTS - 1].color;
            float m32Mx = max(m32Sc.r, max(m32Sc.g, m32Sc.b)), m32Mn = min(m32Sc.r, min(m32Sc.g, m32Sc.b));
            float m32Day = (1.0 - smoothstep(${MANE132.farSunSat[0].toFixed(3)}, ${MANE132.farSunSat[1].toFixed(3)}, 1.0 - m32Mn / max(m32Mx, 1e-4)))
                         * smoothstep(${MANE132.farSunMin[0].toFixed(3)}, ${MANE132.farSunMin[1].toFixed(3)}, m32Mx);
            float m32F = smoothstep(${MANE132.farDist[0].toFixed(2)}, ${MANE132.farDist[1].toFixed(2)}, length(vViewPosition)) * m32Day;
            float m32Ny = dot(normalize(vNv66 + vec3(0.0, 0.0, 1e-6)), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
            float m32Up = mix(uM132.z, 1.0, smoothstep(-0.75, 0.1, m32Ny));
            float m32S = mix(1.0, mix(uM132.y, uM132.w, smoothstep(0.35, 0.9, m32Ny)) * m32Up, m32F), m32I = mix(1.0, m32Up, m32F);
            reflectedLight.directDiffuse *= m32S; reflectedLight.directSpecular *= m32S;
            reflectedLight.indirectDiffuse *= m32I; reflectedLight.indirectSpecular *= m32I;
          }
        #endif
        ${BEAST139.on ? `// big pass 144 (see BEAST144.sunKeep): the same share of the afternoon sun as the hide under the cards
        #if NUM_DIR_LIGHTS > 0
          {
            vec3 b44Sc = directionalLights[NUM_DIR_LIGHTS - 1].color;
            float b44Mx = max(b44Sc.r, max(b44Sc.g, b44Sc.b)), b44Mn = min(b44Sc.r, min(b44Sc.g, b44Sc.b));
            float b44Day = (1.0 - smoothstep(${MANE132.farSunSat[0].toFixed(3)}, ${MANE132.farSunSat[1].toFixed(3)}, 1.0 - b44Mn / max(b44Mx, 1e-4)))
                         * smoothstep(${MANE132.farSunMin[0].toFixed(3)}, ${MANE132.farSunMin[1].toFixed(3)}, b44Mx);
            float b44Ny = dot(normalize(vNv66 + vec3(0.0, 0.0, 1e-6)), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
            float b44S = mix(1.0, mix(uM132d.x, uM132d.w, smoothstep(0.35, 0.9, b44Ny)), b44Day);
            reflectedLight.directDiffuse *= b44S; reflectedLight.directSpecular *= b44S;
          }
        #endif` : ''}`);
  };
  m.customProgramCacheKey = () => 'beastFur70k' + FUR70.key + '_q83_c103_s106_h115_b122_m132' + (BEAST139.on ? '_b144' : '') + (MAT221.on ? '_m221' : '');
  return m;
}
function fur70Grow(e, ctx) {
  const T = FUR70, T6 = MANE66, { o, off, part } = e;
  const g = o.geometry, pos = g.attributes.position, sn = g.attributes.aSmoothN, nrm = g.attributes.normal, uv = g.attributes.uv, tk = g.attributes.aTusk;
  const idx = g.index ? g.index.array : null, triN = (idx ? idx.length : pos.count) / 3;
  const vi = (t, k) => (idx ? idx[t * 3 + k] : t * 3 + k);
  if (!g.boundingBox) g.computeBoundingBox();
  const minY = g.boundingBox.min.y, shinY = minY + T.shinFloor * (T6.legTop - minY);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), P = new THREE.Vector3(), tmp = new THREE.Vector3();
  const nOf = (i, out) => { if (sn) { out.set(sn.getX(i), sn.getY(i), sn.getZ(i)); if (out.lengthSq() > 0.25) return out.normalize(); } return nrm ? out.fromBufferAttribute(nrm, i).normalize() : out.set(0, 1, 0); };
  const face = ctx.face || {};
  const eyes = [face.eyeL, face.eyeR].filter(Boolean), ears = [face.earL, face.earR].filter(Boolean);
  const eyeZ = eyes.length ? eyes.reduce((a, q) => a + q.z, 0) / eyes.length : (face.nose ? face.nose.z - 0.19 : 1.2);
  const eyeY = eyes.length ? eyes.reduce((a, q) => a + q.y, 0) / eyes.length : 1.2;
  const zoneOf = (p, n, local) => {
    if (part === 'Body') return n.y > T6.crestNY && Math.abs(p.x) < T6.crestX ? 'crest' : n.y < T6.bellyNY ? 'belly' : 'flank';
    if (part === 'Head') {
      for (const q of eyes) if (p.distanceTo(q) < T6.eyeClear) return null;
      for (const q of ears) if (p.distanceTo(q) < T6.earClear) return null;
      const dz = p.z - eyeZ;
      if (Math.abs(n.x) > T6.cheekNX && p.y < eyeY - 0.03 && dz > T6.cheekZ[0] && dz < T6.cheekZ[1]) return 'cheek';
      if (dz > -T6.faceBack) return null;
      return n.y > T6.crownNY ? 'crown' : 'flank';
    }
    if (part === 'Tail') return local.z < T6.tailBack ? 'tail' : null;
    if (/^Leg/.test(part)) return local.y > T6.legTop ? 'leg' : local.y > shinY ? 'shin' : null;
    return null;
  };
  const byZone = {};
  for (let t = 0; t < triN; t++) {
    const i0 = vi(t, 0), i1 = vi(t, 1), i2 = vi(t, 2);
    if (tk && (tk.getY(i0) > 0.5 || tk.getY(i1) > 0.5 || tk.getY(i2) > 0.5)) continue;
    A.fromBufferAttribute(pos, i0); B.fromBufferAttribute(pos, i1); C.fromBufferAttribute(pos, i2);
    const area = tmp.subVectors(B, A).cross(P.subVectors(C, A)).length() * 0.5;
    if (!(area > 0)) continue;
    P.copy(A).add(B).add(C).multiplyScalar(1 / 3);
    const local = P.clone();
    P.add(off);
    nOf(i0, N); tmp.copy(N); nOf(i1, N); tmp.add(N); nOf(i2, N); tmp.add(N).normalize();
    const z = zoneOf(P, tmp, local);
    if (!z) continue;
    (byZone[z] ||= { tris: [], cdf: [], sum: 0 });
    const Z = byZone[z]; Z.sum += area; Z.tris.push(t); Z.cdf.push(Z.sum);
    if (ctx.measure) { const zz = (ctx.zoneZ[z] ||= [Infinity, -Infinity]); zz[0] = Math.min(zz[0], P.z); zz[1] = Math.max(zz[1], P.z); }
  }
  if (ctx.measure) { for (const z in byZone) ctx.zoneArea[z] = (ctx.zoneArea[z] || 0) + byZone[z].sum; return null; }
  const tufts = [];
  const rnd = ctx.rnd, flow = new THREE.Vector3(...(HAIR_FLOW[part] || HAIR_FLOW.Body)).normalize();
  const hideCol = new THREE.Color(), sample = ctx.hideSampler;
  for (const z in byZone) {
    const Z = byZone[z], Zc = T.zones[z];
    const share = ctx.zoneArea[z] ? Z.sum / ctx.zoneArea[z] : 1;
    const n = Math.round(Zc.n * share);
    for (let k = 0; k < n; k++) {
      const r = rnd() * Z.sum;
      let lo = 0, hi = Z.cdf.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (Z.cdf[mid] < r) lo = mid + 1; else hi = mid; }
      const t = Z.tris[lo], i0 = vi(t, 0), i1 = vi(t, 1), i2 = vi(t, 2);
      let b1 = rnd(), b2 = rnd(); if (b1 + b2 > 1) { b1 = 1 - b1; b2 = 1 - b2; }
      const b0 = 1 - b1 - b2;
      A.fromBufferAttribute(pos, i0); B.fromBufferAttribute(pos, i1); C.fromBufferAttribute(pos, i2);
      const p = new THREE.Vector3().addScaledVector(A, b0).addScaledVector(B, b1).addScaledVector(C, b2);
      const local = p.clone().sub(off);
      const nn = new THREE.Vector3();
      nOf(i0, N); nn.addScaledVector(N, b0); nOf(i1, N); nn.addScaledVector(N, b1); nOf(i2, N); nn.addScaledVector(N, b2); nn.normalize();
      let lenK = 1;
      if (part === 'Body' && ctx.spineGrid) {
        const d = ctx.spineDist(p);
        if (d < T6.quillClear) continue;
        lenK = 0.45 + 0.55 * Math.min(1, (d - T6.quillClear) / (2 * T6.quillClear));
      }
      if (z === 'belly' && ctx.zoneZ.belly) {
        const [z0, z1] = ctx.zoneZ.belly, tz = Math.max(0, Math.min(1, (p.z - z0) / Math.max(1e-3, z1 - z0)));
        const prof = Math.sqrt(Math.sin(Math.PI * tz));
        const wave = 0.5 + 0.3 * Math.sin(p.z * 23 + p.x * 5) + 0.2 * Math.sin(p.z * 61 + 2.1);
        lenK *= (1 - Zc.curve + Zc.curve * prof) * (1 - T.lenWave / 2 + T.lenWave * wave);
      }
      let col = null;
      if (sample && uv) {
        const u = uv.getX(i0) * b0 + uv.getX(i1) * b1 + uv.getX(i2) * b2, v = uv.getY(i0) * b0 + uv.getY(i1) * b1 + uv.getY(i2) * b2;
        col = sample(u, v, hideCol).clone();
        const mx = Math.max(col.r, col.g, col.b), mn = Math.min(col.r, col.g, col.b), ch = mx > 1e-5 ? (mx - mn) / mx : 0;
        if (ch > T6.hideChroma) { const l = 0.3 * col.r + 0.59 * col.g + 0.11 * col.b, k = T6.hideChroma / ch; col.setRGB(l + (col.r - l) * k, l + (col.g - l) * k, l + (col.b - l) * k); }
      }
      let mud = Zc.mud;
      if (z === 'leg') mud *= Math.max(0, Math.min(1, (0 - local.y) / Math.max(1e-3, 0 - T6.legTop))) ;
      if (z === 'flank') mud *= Math.max(0, Math.min(1, (0.1 - nn.y) / 0.45)) * (part === 'Body' ? 1 : 0);
      let wall = Zc.wall;
      if (z === 'flank') wall *= Math.max(0, Math.min(1, (0.3 - nn.y) / 0.6)) * (part === 'Body' ? 1 : 0);
      mud *= 0.75 + 0.5 * rnd();
      tufts.push({ p, n: nn, z, lenK, col, mud: Math.min(1, mud), wall });
    }
  }
  const down = new THREE.Vector3(0, -1, 0);
  for (const tf of tufts) {
    const Zc = T.zones[tf.z], n = tf.n;
    const fl = flow.clone();
    if (tf.z === 'crest') fl.set(0, 0.05, -1).normalize();
    else if (tf.z === 'crown') fl.set(0, 0.35, -1).normalize();
    else if (tf.z === 'cheek') fl.set(0, -0.6, -1).normalize();
    else if (part === 'Body') {
      const dn = Math.max(0, Math.min(1, (0.75 - n.y) / 1.1));
      fl.set(0, -(T.flowDown[0] + (T.flowDown[1] - T.flowDown[0]) * dn), -1).normalize();
    }
    const tng = fl.clone().addScaledVector(n, -fl.dot(n));
    if (tng.lengthSq() < 1e-4) tng.set(1, 0, 0).addScaledVector(n, -n.x);
    tng.normalize();
    const d = n.clone().multiplyScalar(Zc.stand).addScaledVector(tng, 1 - Zc.stand).normalize();
    if (Zc.hang > 0) d.lerp(down, Zc.hang).normalize();
    if (d.dot(n) < 0.12) d.addScaledVector(n, 0.12 - d.dot(n)).normalize();
    const lr = tf.z === 'belly' ? Math.pow(rnd(), 0.7) * 0.5 + 0.5 : rnd();
    tf.len = (Zc.len[0] + (Zc.len[1] - Zc.len[0]) * lr) * tf.lenK * (1 - 0.3 * tf.mud);
    tf.bendDir = tng.clone().addScaledVector(down, 0.5).normalize();
    tf.bend = Zc.bend * (0.6 + 0.8 * rnd());
    tf.root = tf.p.clone().addScaledVector(n, -T6.sink);
    tf.tip = tf.root.clone().addScaledVector(d, tf.len).addScaledVector(tf.bendDir, tf.len * tf.bend * 0.6);
    tf.spin = (rnd() - 0.5) * 2 * Zc.spin;
    tf.wet = new THREE.Vector3();
  }
  const seeds = new Map();
  for (const tf of tufts) {
    const Zc = T.zones[tf.z], R = Zc.clumpR, key = (a, b, c) => `${tf.z}|${a},${b},${c}`;
    const cx = Math.floor(tf.root.x / R), cy = Math.floor(tf.root.y / R), cz = Math.floor(tf.root.z / R);
    let best = null, bd = R * R;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const L = seeds.get(key(cx + a, cy + b, cz + c));
      if (L) for (const sd of L) { const dd = sd.root.distanceToSquared(tf.root); if (dd < bd) { bd = dd; best = sd; } }
    }
    if (!best) { const k = key(cx, cy, cz); (seeds.get(k) || seeds.set(k, []).get(k)).push(tf); continue; }
    const target = best.tip.clone().addScaledVector(tmp.subVectors(tf.root, best.root), T.clumpSpread);
    const amt = Math.min(1, Zc.clump * (0.7 + 0.6 * rnd()) + 0.35 * tf.mud);
    tf.tip.lerp(target, amt);
    tf.spin = best.spin + (tf.spin - best.spin) * 0.3;
    const wetT = best.tip.clone().addScaledVector(tmp.subVectors(tf.root, best.root), T.wetSpread);
    tf.wet.subVectors(wetT, tf.tip).multiplyScalar(T.wetPull);
  }
  const verts = [];
  for (const tf of tufts) {
    const Zc = T.zones[tf.z], n = tf.n, root = tf.root, tip = tf.tip, len = tf.len;
    const dl = tmp.subVectors(tip, root), out = dl.dot(n);
    if (out < 0.12 * len) tip.addScaledVector(n, 0.12 * len - out);
    const d = new THREE.Vector3().subVectors(tip, root).normalize();
    const mid = root.clone().lerp(tip, 0.5).addScaledVector(tf.bendDir, -len * tf.bend * 0.15);
    const tone = rnd();
    const hc = tf.col ? [tf.col.r * T6.hideGain, tf.col.g * T6.hideGain, tf.col.b * T6.hideGain] : null;
    const pal = T6.colMid, dk = (1 - Zc.dark) * Zc.gain;
    const cc = [0, 1, 2].map((j) => ((hc ? hc[j] * Zc.mix : 0) + pal[j] * (hc ? 1 - Zc.mix : 1)) * dk * (1 - T.toneVar / 2 + T.toneVar * tone));
    let sh = n.clone().lerp(d, 0.3).normalize();
    if (Zc.shadeOut > 0) {
      const hz = new THREE.Vector3(n.x, 0, n.z);
      if (hz.lengthSq() < 0.04) hz.set(tf.p.x >= 0 ? 1 : -1, 0, 0);
      hz.normalize().y = 0.25;
      sh.lerp(hz.normalize(), Zc.shadeOut).normalize();
    }
    const w1 = new THREE.Vector3().crossVectors(d, n);
    if (w1.lengthSq() < 1e-6) w1.crossVectors(d, new THREE.Vector3(0, 0, 1));
    if (w1.lengthSq() < 1e-6) w1.set(1, 0, 0);
    w1.normalize();
    const w2 = new THREE.Vector3().crossVectors(d, w1).normalize();
    const cs = Math.cos(tf.spin), sn2 = Math.sin(tf.spin);
    const a1 = w1.clone().multiplyScalar(cs).addScaledVector(w2, sn2), a2 = w2.clone().multiplyScalar(cs).addScaledVector(w1, -sn2);
    const flipU = rnd() < 0.5, variant = rnd() < Zc.atlas ? 1 : 0;
    const nCards = Zc.cross >= 2 ? 2 : 1 + (rnd() < Zc.cross - 1 ? 1 : 0);
    const cards = nCards === 2 ? [a2, a1] : [a2];
    const tg0 = new THREE.Vector3().subVectors(mid, root).normalize(), tg1 = d.clone(), tg2 = new THREE.Vector3().subVectors(tip, mid).normalize();
    for (const ax of cards) {
      const w = Zc.w * (0.8 + 0.4 * rnd());
      const rows = [[root, 1.0, 0, tg0], [mid, 0.85, 0.5, tg1], [tip, 0.6, 1, tg2]];
      for (const [q, ws, v, tg] of rows) for (const s of [-0.5, 0.5]) {
        const so = s * w * ws, u01 = flipU ? 0.5 - s : 0.5 + s;
        verts.push({ p: q.clone().addScaledVector(ax, so), u: 0.5 * variant + 0.01 + 0.48 * u01, v, root, len, d, n, sh, tone, raise: Zc.raise, keep: Zc.keep, cc, ax, so, tg, twist: Zc.twist, farW: Zc.farW || 1, env: Zc.env, mud: tf.mud, wet: tf.wet, wall: tf.wall });
      }
    }
  }
  if (!verts.length) return null;
  const nV = verts.length, F = (k) => new Float32Array(nV * k);
  const P3 = F(3), N3 = F(3), R4 = F(4), D4 = F(4), NN4 = F(4), U4 = F(4), C3 = F(4), A4 = F(4), T4 = F(4), K4 = F(4);
  verts.forEach((q, i) => {
    P3.set([q.p.x, q.p.y, q.p.z], i * 3); N3.set([q.sh.x, q.sh.y, q.sh.z], i * 3);
    R4.set([q.root.x, q.root.y, q.root.z, q.len], i * 4); D4.set([q.d.x, q.d.y, q.d.z, q.keep], i * 4);
    NN4.set([q.n.x, q.n.y, q.n.z, q.twist], i * 4); U4.set([q.u, q.v, q.tone, q.raise], i * 4); C3.set([q.cc[0], q.cc[1], q.cc[2], q.env ? q.farW : -q.farW], i * 4);
    A4.set([q.ax.x, q.ax.y, q.ax.z, q.so], i * 4); T4.set([q.tg.x, q.tg.y, q.tg.z, q.mud], i * 4); K4.set([q.wet.x, q.wet.y, q.wet.z, q.wall], i * 4);
  });
  const ind = [];
  for (let b = 0; b < nV; b += 6) for (const r of [0, 2]) { const a = b + r; ind.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P3, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N3, 3));
  geo.setAttribute('aR66', new THREE.BufferAttribute(R4, 4)); geo.setAttribute('aD66', new THREE.BufferAttribute(D4, 4));
  geo.setAttribute('aN66', new THREE.BufferAttribute(NN4, 4)); geo.setAttribute('aU66', new THREE.BufferAttribute(U4, 4));
  geo.setAttribute('aC66', new THREE.BufferAttribute(C3, 4));
  geo.setAttribute('aA70', new THREE.BufferAttribute(A4, 4)); geo.setAttribute('aT70', new THREE.BufferAttribute(T4, 4)); geo.setAttribute('aK70', new THREE.BufferAttribute(K4, 4));
  geo.setIndex(ind);
  geo.computeBoundingSphere(); geo.boundingSphere.radius += 0.08;
  const counts = {};
  for (const tf of tufts) counts[tf.z] = (counts[tf.z] || 0) + 1;
  return { geo, tufts: tufts.length, cards: nV / 6, tris: ind.length / 3, counts };
}
export class Beast {
  constructor(assets, scene, fx) {
    this.root = part(assets, 'beast', 'Thornback', { cloneMaterials: true });
    this.root.scale.multiplyScalar(BS);
    scene.add(this.root);
    this.p = {};
    for (const n of ['Body', 'Head', 'LegFL', 'LegFR', 'LegBL', 'LegBR', 'Tail']) {
      const o = this.root.getObjectByName(n);
      o.userData.rest = { pos: o.position.clone(), rot: o.rotation.clone() };
      this.p[n] = o;
    }
    this.spines = materialsNamed(this.root, 'Ember Spines');
    if (BOAR220.on && BOAR220.flatten && BEAST139.on) { try { console.info('[beast] BOAR220 hide spikes flattened', flattenSpikes220(this)); } catch (err) { console.warn('[beast] BOAR220 flatten failed', err); } }
    this.eyes = materialsNamed(this.root, 'Beast Eye');
    this.hideMats = [];
    this.root.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (!this.hideMats.includes(m)) this.hideMats.push(m); });
    const hairOf = new Map(), meshes = [], headBox = new THREE.Box3();
    this.root.traverse((o) => {
      if (!o.isMesh) return;
      const off = new THREE.Vector3(); let part = 'Body';
      for (let q = o; q && q !== this.root; q = q.parent) { off.add(q.position); if (part === 'Body' && HAIR_FLOW[q.name] && q.name !== 'Body') part = q.name; }
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const box = o.geometry.boundingBox.clone().translate(off);
      if (part === 'Head') headBox.union(box);
      meshes.push({ o, off, part, box });
    });
    const headCX = headBox.isEmpty() ? 0 : (headBox.min.x + headBox.max.x) / 2;
    const tuskOf = new Map();
    for (const { o, off, part } of meshes) for (const m of [o.material].flat()) {
      if (part !== 'Head' || !m.map || this.eyes.includes(m) || this.spines.includes(m)) continue;
      tuskOf.set(m, tuskFrame(o, m, off, headCX) || tuskFrame(o, m, off, headCX, 0.3, 3));
    }
    for (const { o, off, part } of meshes) {
      const m = [o.material].flat().find((mm) => mm.map && !this.eyes.includes(mm) && !this.spines.includes(mm));
      if (part === 'Head' && m) console.info('[beast] tusk pieces', o.name, tuskAttributes(o, m, off, headCX));
      else if (!o.geometry.attributes.aTusk) o.geometry.setAttribute('aTusk', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count * 2), 2));
      if (!o.geometry.attributes.aTuskA) o.geometry.setAttribute('aTuskA', new THREE.BufferAttribute(new Float32Array(o.geometry.attributes.position.count * 2), 2));
    }
    this.tusk235 = null;
    if (REVISIT235.on) {
      for (const { o, off, part } of meshes) {
        const g = o.geometry, pa = g.attributes.position, ta = g.attributes.aTusk;
        if (this.tusk235 || part !== 'Head' || !pa || pa.isInterleavedBufferAttribute || pa.itemSize !== 3 || !ta || !Array.isArray(g.userData.tk223)) continue;
        try {
          const r = snapTusk235(pa.array, ta.array, g.userData.tk223, off, headCX);
          if (r) { this.tusk235 = { pa, orig: Float32Array.from(pa.array), snapped: r.snapped, shown: false }; console.info('[beast] REVISIT235 snapped tusk', o.name, r.n, 'vertices, line', r.line, 'of', g.userData.tk223.length, 'len', r.len.toFixed(3)); }
          if (r && REVISIT257.on) { try { this.cap257 = this.makeCap257(o, off, this.tusk235.orig, r.snapped, g.userData.tk223[r.line].P); } catch (err) { console.warn('[beast] REVISIT257 tusk cap failed', err); } }
        } catch (err) { console.warn('[beast] REVISIT235 snapped tusk failed', err); }
      }
    }
    const furLog = [];
    for (const { o } of meshes) {
      const g = o.geometry; if (g.attributes.aSmoothN) continue;
      const mats = [o.material].flat(), isFur = (mm) => mm && mm.map && !this.eyes.includes(mm) && !this.spines.includes(mm);
      let furTri = () => isFur(mats[0]);
      if (Array.isArray(o.material) && g.groups.length) {
        const furRanges = g.groups.filter((gr) => isFur(o.material[gr.materialIndex])).map((gr) => [gr.start, gr.start + gr.count]);
        furTri = (t) => furRanges.some(([s, e]) => t >= s && t < e);
      }
      furLog.push(`${o.name}:${smoothFurNormals(g, furTri)}`);
    }
    console.info('[beast] smooth fur normals (welded verts)', furLog.join(' '));
    const eye139 = this.p.Head.userData.eye139;
    const face = faceLandmarks(meshes.filter((e) => e.part === 'Head'), headCX, (mm) => mm && mm.map && !this.eyes.includes(mm) && !this.spines.includes(mm),
      Array.isArray(eye139) && eye139.length === 6 && eye139.every(Number.isFinite) ? eye139 : null);
    console.info('[beast] face landmarks', face.log.join('; '));
    const headE = meshes.find((e) => e.part === 'Head');
    if (headE && face.disc86 && face.nose && !BEAST139.on) {
      const P = SNOUT86.plug;
      const pm = new THREE.MeshBasicMaterial({ color: new THREE.Color(...P.col) });
      Object.defineProperty(pm, 'visible', { get: () => SNOUT86.on, set: () => {} });
      const plug = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), pm);
      plug.name = 'Nose86Cavity';
      plug.position.set(face.disc86.x - headE.off.x, face.disc86.y + P.dy - headE.off.y, face.nose.z - P.back - headE.off.z);
      plug.scale.set(face.disc86.z * P.r[0], face.disc86.w * P.r[1], P.r[2]);
      plug.castShadow = false; plug.receiveShadow = false; plug.raycast = () => {};
      headE.o.add(plug);
    }
    const tuskAll = [...tuskOf.values()].filter(Boolean).reduce((a, t) => a ? new THREE.Vector4(Math.min(a.x, t.f.x), Math.max(a.y, t.f.y), Math.min(a.z, t.f.z), Math.max(a.w, t.f.w)) : t.f.clone(), null);
    const hoofOf = new Map();
    for (const { o, off, part } of meshes) if (/^Leg/.test(part)) hoofOf.set(o, hoofFrame(o, off));
    console.info('[beast] hoof frames', [...hoofOf].map(([o, f]) => f ? `${o.name}: sole ${f.y.toFixed(3)} centre ${f.x.toFixed(3)},${f.z.toFixed(3)} hoof ${f.w.toFixed(3)}x${f.d.toFixed(3)} leg ${f.legH.toFixed(3)} (${f.n})` : `${o.name}: none`).join('; '));
    for (const { o, off, part, box } of meshes) for (const m of [o.material].flat()) {
      let tusk = null, how = '';
      if (tuskOf.has(m)) { const t = tuskOf.get(m); tusk = t ? t.f : tuskAll; how = t ? `own (${t.n} hits)` : tuskAll ? 'head union' : 'none (fallback to the painted value)'; }
      if (tuskOf.has(m)) console.info('[beast] tusk frame', o.name, how, tusk ? tusk.toArray().map((v) => v.toFixed(3)).join(' ') : '');
      hairOf.set(m, { off, part, flow: HAIR_FLOW[part], on: !this.eyes.includes(m), box, tusk, headCX, face, hoof: hoofOf.get(o) || null, tk223: o.geometry.userData.tk223 || null });
    }
    for (const m of this.hideMats) if (m.map && !this.spines.includes(m)) { m.color.setScalar(1.7); furAndTusk(m, hairOf.get(m)); }
    this.woundMeshes = meshes.map((e) => e.o);
    this.woundOff = new Map(meshes.map((e) => [e.o, e.off]));
    this.ray = new THREE.Raycaster();
    this.wounds = [];
    const quillLog = [];
    this.root.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry, count = g.index ? g.index.count : g.attributes.position.count;
      const groups = Array.isArray(o.material)
        ? g.groups.filter((gr) => this.spines.includes(o.material[gr.materialIndex]))
        : this.spines.includes(o.material) ? [{ start: 0, count }] : [];
      if (groups.length) quillLog.push(`${o.name}: ${JSON.stringify(quillAttributes(g, groups))}`);
    });
    if (quillLog.length) console.info('[beast] ember quills', quillLog.join('; '));
    for (const m of this.spines) emberQuill(m);
    this.crest220 = null;
    if (BOAR220.on && BEAST139.on) {
      try {
        this.crest220 = buildCrest220(this, { raiseU: TELL_U.uQuillRaise, glowU: M132_U, glowGLSL: M132_GLOW_GLSL, wetU: BEAST_COAT_U.uBWet });
        console.info('[beast] BOAR220 crest', this.crest220 ? `${this.crest220.n} quills, ${this.crest220.hidden} old spine meshes hidden` : 'not built');
      } catch (err) { console.warn('[beast] BOAR220 crest failed', err); this.crest220 = null; }
    }
    for (const m of this.eyes) { if (m.color) m.color.setRGB(EYE.col[0], EYE.col[1], EYE.col[2]); m.roughness = EYE.rough; m.metalness = 0; m.needsUpdate = true; }
    console.info('[beast] eye materials', this.eyes.length);
    for (const m of this.hideMats) { if (!m.emissive) m.emissive = new THREE.Color(); m.userData.e0 = m.emissive.clone(); m.userData.i0 = m.emissiveIntensity; if (m.color) m.userData.c0 = m.color.clone(); }
    this.fx = fx;
    this.pos = this.root.position;
    this.warn = fx.warning;
    this.scene = scene;
    this.gaitGeo = this.measureLegs();
    console.info('[beast] gait legs', this.gaitGeo ? LEGS.map((n) => `${n}: hoof ${this.gaitGeo.legs[n].h.toArray().map((v) => v.toFixed(3)).join(',')} len ${this.gaitGeo.legs[n].len.toFixed(2)} m`).join('; ') + ` hind axle ${this.gaitGeo.hindZ.toFixed(2)} m` : 'none (gait IK off)');
    try { this.buildMane66(meshes, face); } catch (err) { console.warn('[beast] MANE66 fur cards failed', err); this.m66 = null; }
    this.reset(1, 1);
  }
  buildMane66(meshes, face) {
    const T = MANE66, t0 = performance.now();
    let s = T.seed * 7919 + 1;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const cell = 0.05, grid = new Map();
    for (const { o } of meshes) {
      const mats = [o.material].flat();
      if (!mats.some((m) => this.spines.includes(m)) || o.parent !== this.p.Body) continue;
      const pa = o.geometry.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        const x = pa.getX(i) + o.position.x, y = pa.getY(i) + o.position.y, z = pa.getZ(i) + o.position.z;
        const k = `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
        (grid.get(k) || grid.set(k, []).get(k)).push(x, y, z);
      }
    }
    const spineDist = (p) => {
      const cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell);
      let best = Infinity;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
        const L = grid.get(`${cx + a},${cy + b},${cz + c}`);
        if (L) for (let i = 0; i < L.length; i += 3) { const d = (L[i] - p.x) ** 2 + (L[i + 1] - p.y) ** 2 + (L[i + 2] - p.z) ** 2; if (d < best) best = d; }
      }
      return Math.sqrt(best);
    };
    const hide = meshes.filter((e) => { const m = [e.o.material].flat()[0]; return m && m.map && !this.spines.includes(m) && !this.eyes.includes(m) && !Array.isArray(e.o.material); });
    const samplers = new Map();
    const ctx = { rnd, face, zoneArea: {}, measure: true, spineGrid: grid.size > 0, spineDist };
    for (const e of hide) mane66Grow(e, ctx);
    ctx.measure = false;
    const mat0 = mane66Material();
    this.m66 = { meshes: [], mats: [], tufts: 0, cards: 0, tris: 0, counts: {}, raise: 0, life: 1, t: 0, prevPos: null, vel: new THREE.Vector3(), acc: new THREE.Vector3(), w: new THREE.Vector3() };
    for (const e of hide) {
      const m = [e.o.material].flat()[0];
      if (!samplers.has(m.map)) samplers.set(m.map, mane66HideSampler(m));
      ctx.hideSampler = samplers.get(m.map);
      const r = mane66Grow(e, ctx);
      if (!r) continue;
      const mat = mat0.clone();
      mat.onBeforeCompile = mat0.onBeforeCompile; mat.customProgramCacheKey = mat0.customProgramCacheKey;
      const uW = { value: new THREE.Vector4() };
      mat.userData.uW66 = uW;
      mat.onBeforeCompile = (shader) => { mat0.onBeforeCompile(shader); shader.uniforms.uW66 = uW; };
      const mesh = new THREE.Mesh(r.geo, mat);
      mesh.name = 'Fur66_' + e.o.name;
      mesh.castShadow = false; mesh.receiveShadow = true; mesh.renderOrder = 2;
      mesh.raycast = () => {};
      mesh.userData.part = this.p[e.part] || this.p.Body;
      e.o.add(mesh);
      this.m66.meshes.push(mesh); this.m66.mats.push(mat);
      this.m66.tufts += r.tufts; this.m66.cards += r.cards; this.m66.tris += r.tris;
      for (const k in r.counts) this.m66.counts[k] = (this.m66.counts[k] || 0) + r.counts[k];
    }
    this.m66.buildMs = +(performance.now() - t0).toFixed(1);
    try {
      const t1 = performance.now();
      let s70 = FUR70.seed * 7919 + 1;
      const rnd70 = () => { s70 = (s70 * 16807) % 2147483647; return (s70 - 1) / 2147483646; };
      const c70 = { rnd: rnd70, face, zoneArea: {}, zoneZ: {}, measure: true, spineGrid: grid.size > 0, spineDist };
      for (const e of hide) fur70Grow(e, c70);
      c70.measure = false;
      const f0 = fur70Material();
      this.f70 = { meshes: [], tufts: 0, cards: 0, tris: 0, counts: {} };
      const camW = new THREE.Vector3(), inv70 = new THREE.Matrix4();
      for (const e of hide) {
        const m = [e.o.material].flat()[0];
        c70.hideSampler = samplers.get(m.map) || null;
        const r = fur70Grow(e, c70);
        if (!r) continue;
        const mat = f0.clone();
        const uW = { value: new THREE.Vector4() }, uCam = { value: new THREE.Vector4() };
        const uOff = { value: (e.off || new THREE.Vector3()).clone() };
        mat.userData.uW66 = uW; mat.userData.uCam70 = uCam; mat.userData.uOff106 = uOff;
        mat.onBeforeCompile = (shader) => { f0.onBeforeCompile(shader); shader.uniforms.uW66 = uW; shader.uniforms.uCam70 = uCam; shader.uniforms.uOff106 = uOff; };
        mat.customProgramCacheKey = f0.customProgramCacheKey;
        const mesh = new THREE.Mesh(r.geo, mat);
        mesh.name = 'Fur70_' + e.o.name;
        mesh.castShadow = false; mesh.receiveShadow = true; mesh.renderOrder = 2;
        mesh.raycast = () => {};
        mesh.onBeforeRender = (rr, sc, cam) => {
          camW.setFromMatrixPosition(cam.matrixWorld);
          inv70.copy(mesh.matrixWorld).invert();
          camW.applyMatrix4(inv70);
          uCam.value.set(camW.x, camW.y, camW.z, mesh.matrixWorld.getMaxScaleOnAxis());
        };
        e.o.add(mesh);
        this.f70.meshes.push(mesh);
        this.f70.tufts += r.tufts; this.f70.cards += r.cards; this.f70.tris += r.tris;
        for (const k in r.counts) this.f70.counts[k] = (this.f70.counts[k] || 0) + r.counts[k];
      }
      this.f70.buildMs = +(performance.now() - t1).toFixed(1);
      console.info('[beast] FUR70 fur cards', JSON.stringify({ tufts: this.f70.tufts, cards: this.f70.cards, tris: this.f70.tris, meshes: this.f70.meshes.length, counts: this.f70.counts, ms: this.f70.buildMs }));
    } catch (err) { console.warn('[beast] FUR70 fur cards failed', err); this.f70 = null; }
    this.setMane66(T.on);
    console.info('[beast] MANE66 fur cards', JSON.stringify({ tufts: this.m66.tufts, cards: this.m66.cards, tris: this.m66.tris, meshes: this.m66.meshes.length, counts: this.m66.counts, ms: this.m66.buildMs }));
  }
  setMane66(on) {
    MANE66.on = on ? 1 : 0;
    this.furVis70();
    return this.mane66Info();
  }
  furVis70() {
    const use70 = !!(this.f70 && FUR70.on);
    if (this.m66) for (const m of this.m66.meshes) m.visible = !!MANE66.on && !use70;
    if (this.f70) for (const m of this.f70.meshes) m.visible = !!MANE66.on && use70;
  }
  setFur70(on) {
    FUR70.on = on ? 1 : 0;
    this.furVis70();
    return this.fur70Info();
  }
  fur70Info() {
    if (!this.f70) return 'FUR70 not built';
    const F = this.f70;
    return { on: FUR70.on, mane66On: MANE66.on, tufts: F.tufts, cards: F.cards, tris: F.tris, meshes: F.meshes.length, counts: F.counts, buildMs: F.buildMs,
      mane66: this.m66 ? { tufts: this.m66.tufts, tris: this.m66.tris, meshes: this.m66.meshes.length } : null };
  }
  mane66Info() {
    if (!this.m66) return 'MANE66 not built';
    const M = this.m66;
    return { on: MANE66.on, tufts: M.tufts, cards: M.cards, tris: M.tris, meshes: M.meshes.length, counts: M.counts, buildMs: M.buildMs,
      raise: +M.raise.toFixed(3), life: +M.life.toFixed(3), sway: +M.w.length().toFixed(3) };
  }
  updateMane66(dt, S) {
    const M = this.m66, T = MANE66;
    if (!M || !T.on || dt <= 0) return;
    M.t += dt;
    const quill = clamp01(TELL_U.uQuillRaise.value.x / Math.max(1e-3, TELL54.quillLen));
    const dead = !this.alive || S === 'dead';
    const raiseT = dead ? -T.deadLie : clamp01(quill + (this.enraged || S === 'rage' ? T.rageRaise : 0));
    M.raise += (raiseT - M.raise) * (1 - Math.exp(-(dead ? 1.5 : T.raiseRate) * dt));
    const lifeT = dead ? 0 : 1;
    M.life += (lifeT - M.life) * (1 - Math.exp(-(dead ? 0.8 : 4) * dt));
    M66_U.uM66.value.set(M.life, M.raise, M.t, 1);
    M66_U.uC66.value.set(T.trans, T.transPow, T.transWrap, T.rim);
    M66_U.uG66.value.x = T.gain;
    const p = this.pos;
    if (!M.prevPos) M.prevPos = p.clone();
    const v = M66_TMP.v.subVectors(p, M.prevPos).divideScalar(dt);
    if (v.lengthSq() > 400) v.set(0, 0, 0);
    M.prevPos.copy(p);
    const k = 1 - Math.exp(-8 * dt);
    const a = M66_TMP.a.subVectors(v, M.vel).divideScalar(dt);
    M.vel.lerp(v, k); M.acc.lerp(a.clampLength(0, 40), k);
    let gust = 0;
    try { const W = typeof window !== 'undefined' && window.__wind56; if (W && W.at) gust = W.at(p.x, p.z) || 0; else if (W) gust = W.gust || 0; } catch { gust = 0; }
    const wd = T.windDir, wl = Math.hypot(wd[0], wd[1]) || 1;
    const w = M.w.set(wd[0] / wl, 0, wd[1] / wl).multiplyScalar(gust * T.wind * M.life)
      .addScaledVector(M.vel, -T.trail).addScaledVector(M.acc, -T.accel);
    w.y = Math.min(w.y, 0.1);
    w.clampLength(0, T.swayMax);
    const inv = M66_TMP.inv, dl = M66_TMP.dl;
    F70_U.uK70.value.set(FUR70.kk[0], FUR70.kk[1], FUR70.kk[2], FUR70.kk[3]);
    F70_U.uE70.value.set(FUR70.kkAmt[0], FUR70.kkAmt[1], FUR70.mudAmt, FUR70.tipMud);
    F70_U.uF70.value.set(FUR70.twist, FUR70.wetClump, FUR70.mudStiff, 0);
    for (const mesh of (this.f70 && FUR70.on ? this.f70.meshes : M.meshes)) {
      const par = mesh.parent; if (!par) continue;
      inv.copy(par.matrixWorld).invert();
      const len = w.length();
      if (len < 1e-5) { mesh.material.userData.uW66.value.set(0, 0, 0, 0); continue; }
      dl.copy(w).transformDirection(inv).multiplyScalar(len);
      mesh.material.userData.uW66.value.set(dl.x, dl.y, dl.z, 0);
    }
  }
  reset(maxHp, huntNo, opts = null) {
    this.maxHp = maxHp; this.hp = maxHp; this.huntNo = huntNo; this.stun258 = 0;
    this.tempered = !!(opts && opts.tempered); this.temperNamed = false; this.temperPh = 0; this.breaks203 = 0;
    this.old234 = !!(opts && opts.old234);
    this.pos.set(FORAGE.x, heightAt(FORAGE.x, FORAGE.z), FORAGE.z);
    this.facing = FORAGE.heading; this.state = 'wander'; this.t = 0;
    this.foraging = true; this.forageHeading = FORAGE.heading; this.forageT = 0;
    this.forageStep = 0; this.forageWait = 2.5 + Math.random() * 2; this.suspicion = 0;
    this.noticed = false; this.stagger = 0; this.flash = 0; this.flinch = 0; this.flinchDir = 1;
    this.jolt = 0; this.joltT = 1;
    this.gait = 0; this.speed = 0; this.vel = new THREE.Vector3();
    this.wanderTarget = null; this.alive = true; this.lootDropped = false;
    this.d53 = null; this.deathRest = null;
    if (this.m66) { this.m66.life = 1; this.m66.raise = 0; this.m66.prevPos = null; }
    this.rage59 = 0; this.pant59 = 0; this.eyeShut = 0; this.b75 = null;
    this.root.visible = true;
    this.root.rotation.set(0, this.facing, 0);
    this.p.Body.rotation.set(0, 0, 0);
    this.p.Body.position.copy(this.p.Body.userData.rest.pos);
    this.headTurn = 0; this.headDrop = 0; this.spineGlow = 0.4;
    this.attackHit = false;
    this.roared = false; this.eyeFlash = 0; this.sweepSide = 0; this.chargeLen = 0; this.kickCd = 0; this.stalkTime = 1;
    this.sweepStreak = 0; this.sinceStagger = 99;
    this.b216 = newMemory216(); this.b216Aim = this.b216Aim || { want: 0, d: 0 };
    this.weakK = 0; this.breath = 0;
    this.raged = false; this.rageQueued = false; this.rageRoared = false; this.scoopCd = 0; this.scoopSide = 0; this.steamT = 1;
    this.scoopYaw = 0; this.scoopFacing0 = 0;
    if (this.tempered) this.raged = true;
    this.aware = 0; this.sneakUsed = false; this.lieK = 0; this.rollK = 0; this.rollSide = 1; this.mud = 0; this.mudT = 0; this.mudShown = -1; this.mudFlank = [0, 0]; this.digK = 0;
    this.wallowed = false; this.wallowCdT = 0; this.alertLen = 1.2; this.lifeDeaf = this.lifeDeaf || false;
    this.flickT = 2 + Math.random() * 2; this.flickKind = null; this.flickAge = 9; this.flickSide = 1;
    this.gruntT = 3 + Math.random() * 4; this.snuffleT = 0.8; this.dirtT = 0.6; this.dirtN = 0; this.nibbleT = 0.5;
    this.startAct('root', LIFE.firstAct, { spot: LIFE.spots[0] });
    this.applyMud();
    this.w165Reset();
    this.warn.visible = false;
    const prevCuts = this.wounds || [];
    this.wounds = []; this.react = null; this.hurtK = 0; this.limpLeg = null; this.breathPh = 0;
    this.dripQ = []; this.dripStamps = [];
    this.carved81 = false; this.carve81N = 0;
    this.r98 = { on: !!REMATCH98.on && ((huntNo || 1) >= REMATCH98.from || this.tempered || this.old234), charges: 0, doubles: 0, feints: 0, second: false, tired: false, scarsFrom: 'none' };
    const sc235 = REMATCH98.scars;
    if (this.old234 && REVISIT235.on) REMATCH98.scars = TUSK235.scars;
    const sl257 = REMATCH98.scarLen, sw257 = REMATCH98.scarWid, big257 = !!(this.old234 && REVISIT257.on);
    if (big257) { REMATCH98.scarLen = sl257 * SNAP257.scarLen; REMATCH98.scarWid = sw257 * SNAP257.scarWid; }
    if (this.r98.on) { try { this.scars98(this.old234 ? [] : prevCuts); } catch (e) { console.warn('[beast] scars98', e); this.wounds = []; } finally { REMATCH98.scars = sc235; } }
    REMATCH98.scars = sc235; REMATCH98.scarLen = sl257; REMATCH98.scarWid = sw257;
    const t235 = this.tusk235, snap235 = !!(this.old234 && REVISIT235.on);
    if (t235 && t235.shown !== snap235) { t235.pa.array.set(snap235 ? t235.snapped : t235.orig); t235.pa.needsUpdate = true; t235.shown = snap235; }
    if (this.cap257) this.cap257.visible = !!(snap235 && REVISIT257.on);
    if (this.old234) { const M = LIFE.wallow.muddy; this.mudT = M * (1 - COAT_WET.mudDryAt[1] - 0.02) * OLD234.mud * (REVISIT257.on ? SNAP257.mud : 1); this.mud = clamp01(this.mudT / (M * 0.5)); this.mudFlank = [1, 1]; this.applyMud(); }
    this.writeWounds();
    this.fleeRoll = hash1(huntNo || 1) < FLEE.chance;
    this.fled = false; this.lastStand = false; this.refuge = null; this.fleeTrail = []; this.bayAt = null; this.bayWhy = '';
    this.fx.bloodTrail?.clear(BOW278.on ? (m) => !!m.userData.b276 : undefined);
    this.feet = null; this.gPhase = 0; this.gHz = 0; this.gSpeed = 0; this.gVel = new THREE.Vector3(); this.gPrev = null;
    this.bobY = 0; this.bobV = 0; this.gRoll = 0; this.gRollV = 0; this.standT = 0; this.gStepT = 0; this.gFurrowT = 0;
    this.gMix = { walk: 1, trot: 0, gallop: 0 };
    this.gYawV = 0; this.gPrevF = null; this.g95Drop = 0; this.g95VaultY = 0; this.g95VaultP = 0; this.g95Crab = 0; this.g95IdleT = 0; this.g95Idle = 0;
    this.t54 = null; this.t54Prev = null; this.t54Slack = 0; this.t54Ph = 0; this.t54Cyc = -1; this.goreSide = 0;
    TELL_U.uQuillRaise.value.set(0, 0);
    this.fl64 = this.fl64Fresh(); this.fl64Last = null;
    FL64_U.uFl64A.value.x = 0; FL64_U.uFl64P.value.w = 9;
  }
  fl64Fresh() {
    const ch = {};
    for (const k of ['sx', 'roll', 'sink', 'yaw', 'hy', 'hr', 'hp']) ch[k] = { x: 0, v: 0 };
    return { ch, t: 9, steps: [], kick2: null, kill: false, sxOut: 0, slide: new THREE.Vector3() };
  }
  startFlinch64(dmg, fromPos, hit, zone) {
    const P = FLINCH64;
    if (!P.on || !this.alive) return;
    const F = this.fl64 || (this.fl64 = this.fl64Fresh());
    const charge = hit && Number.isFinite(hit.charge) ? clamp01(hit.charge) : 0;
    const dk = clamp01((dmg - P.dmg[0]) / (P.dmg[1] - P.dmg[0]));
    let amp = P.ampMin + (1 - P.ampMin) * clamp01(0.55 * charge + 0.45 * dk + (charge >= 1 ? 0.15 : 0));
    const heavy = amp >= P.heavyAt || charge >= 1;
    if (FL64_COMMITTED.has(this.state)) amp *= P.committed;
    const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing));
    const fwd = this.forwardVec();
    const b = hit && hit.blade && hit.blade.lengthSq() > 1e-6 ? hit.blade.clone().setY(0) : new THREE.Vector3();
    const bx = b.lengthSq() > 1e-6 ? b.normalize().dot(side) : 0;
    const fd = this.flinchDir || 1;
    let along = 0;
    if (hit && hit.at) along = Math.max(-1, Math.min(1, (hit.at.x - this.pos.x) * fwd.x / BS + (hit.at.z - this.pos.z) * fwd.z / BS));
    const head = zone === 'head';
    const w = 2 * Math.PI * P.hz, z = P.zeta, wh = 2 * Math.PI * P.headHz, zh = P.headZeta;
    const g = 1 / springPeak(w, z), gh = 1 / springPeak(wh, zh);
    const C = F.ch;
    const shiftM = (P.shift[0] + (P.shift[1] - P.shift[0]) * amp) / BS;
    C.sx.v += -fd * shiftM * g * (head ? 0.5 : 1);
    C.roll.v += -fd * P.roll * amp * g * (head ? 0.4 : 1);
    C.sink.v += P.sink * amp * g;
    C.yaw.v += -fd * P.yaw * amp * g * (Math.abs(along) > 0.15 ? Math.sign(along) : 0.4);
    const hs = head ? (Math.abs(bx) > 0.3 ? Math.sign(bx) : -fd) : fd;
    const hm = head ? P.headMul : 0.6;
    C.hy.v += hs * P.head * amp * hm * gh;
    C.hr.v += hs * P.headRoll * amp * hm * gh;
    C.hp.v += (head ? 1 : 0.5) * P.headPitch * amp * gh;
    F.t = 0; F.kill = false; F.sxOut = C.sx.x;
    F.steps = [];
    F.kick2 = null;
    if (heavy && !FL64_COMMITTED.has(this.state)) {
      const far = LEGS.filter((n) => Math.sign(this.p[n].userData.rest.pos.x) === -fd);
      const fore = far.find((n) => n[3] === 'F'), hind = far.find((n) => n[3] === 'B');
      if (fore) F.steps.push({ t: P.stumble[0], leg: fore });
      if (hind && amp >= P.heavy2) F.steps.push({ t: P.stumble[1], leg: hind });
      F.kick2 = { t: P.stumble[0], v: -fd * shiftM * g * P.stumbleKick };
    }
    this.fl64Ripple(hit, amp);
    this.fl64Last = { dir: -fd, side: fd > 0 ? 'hunter on +x (shoved to -x)' : 'hunter on -x (shoved to +x)', amp: +amp.toFixed(3), heavy, zone,
      along: +along.toFixed(2), headSnap: hs, charge: +charge.toFixed(2), dmg, state: this.state, steps: F.steps.map((s) => s.leg), t: 0, peak: {} };
  }
  fl64Ripple(hit, amp) {
    if (!FLINCH64.on || !hit || !hit.at) return;
    const lp = this.root.worldToLocal(hit.at.clone()), U = this.fl64U || FL64_U;
    U.uFl64P.value.set(lp.x, lp.y, lp.z, 0);
    U.uFl64A.value.x = FLINCH64.ripple.amp * (0.5 + 0.5 * amp);
  }
  killFlinch64(hit) {
    if (this.fl64) { this.fl64.kill = true; this.fl64.steps = []; this.fl64.kick2 = null; }
    this.fl64Ripple(hit, 1);
    if (this.fl64Last) this.fl64Last.killedAfter = true;
  }
  stepFlinch64(dt) {
    const P = FLINCH64, F = this.fl64;
    if (!F || dt <= 0) return;
    F.t += dt;
    const U = this.fl64U || FL64_U;
    U.uFl64P.value.w += dt;
    if (U.uFl64P.value.w > P.ripple.len) U.uFl64A.value.x = 0;
    const C = F.ch;
    if (F.kick2 && F.t >= F.kick2.t) { C.sx.v += F.kick2.v; F.kick2 = null; }
    const sx0 = C.sx.x;
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
    const w = 2 * Math.PI * P.hz, wh = 2 * Math.PI * P.headHz;
    for (let i = 0; i < n; i++) for (const k in C) {
      const s = C[k], hd = k[0] === 'h';
      const ww = hd ? wh : w, zz = F.kill ? 1 : hd ? P.headZeta : P.zeta, wk = F.kill ? Math.max(ww, P.killDamp) : ww;
      s.v += (-wk * wk * s.x - 2 * zz * wk * s.v) * h;
      s.x += s.v * h;
    }
    const d = C.sx.x - sx0;
    F.slide.set(0, 0, 0);
    if (d * C.sx.x > 0 && !F.kill) F.slide.set(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(d * BS * P.slide);
    if (this.fl64Last && F.t < 1) {
      const L = this.fl64Last, pk = L.peak;
      L.t = +F.t.toFixed(3);
      for (const k in C) if (Math.abs(C[k].x) > Math.abs(pk[k] || 0)) pk[k] = +C[k].x.toFixed(4);
      if (Math.abs(C.sx.x * BS) > Math.abs(L.shoveWorld || 0)) L.shoveWorld = +(C.sx.x * BS).toFixed(3);
      if (L.settleT === undefined && F.t > 0.15) {
        let still = true;
        for (const k in C) if (!(Math.abs(C[k].x) < 0.004 && Math.abs(C[k].v) < 0.05)) { still = false; break; }
        if (still) L.settleT = +F.t.toFixed(3);
      }
    }
  }
  measureLegs() {
    this.root.updateMatrixWorld(true);
    const legs = {}, v = new THREE.Vector3(), m = new THREE.Matrix4();
    let hindZ = 0;
    for (const n of LEGS) {
      const leg = this.p[n], inv = leg.matrixWorld.clone().invert(), pts = [];
      let minY = Infinity;
      leg.traverse((o) => {
        if (!o.isMesh || !o.geometry?.attributes?.position) return;
        const pa = o.geometry.attributes.position;
        m.multiplyMatrices(inv, o.matrixWorld);
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m); pts.push(v.x, v.y, v.z); if (v.y < minY) minY = v.y; }
      });
      if (!pts.length || !(minY < 0)) return null;
      const probe = -minY * 0.05;
      let sx = 0, sz = 0, c = 0;
      for (let i = 0; i < pts.length; i += 3) if (pts[i + 1] < minY + probe) { sx += pts[i]; sz += pts[i + 2]; c++; }
      const h = new THREE.Vector3(sx / c, minY, sz / c);
      const ws = leg.getWorldScale(new THREE.Vector3()).y;
      legs[n] = { h, s0: leg.scale.clone(), len: h.length() * ws, side: Math.sign(leg.position.x) || 1, fore: n[3] === 'F' };
      if (!legs[n].fore) hindZ -= this.root.worldToLocal(leg.localToWorld(h.clone())).z * this.root.scale.z / 2;
    }
    const L = LEGS.reduce((s, n) => s + legs[n].len, 0) / 4;
    return { legs, L, hindZ: Math.max(0.2, hindZ) };
  }
  gaitInfo() {
    const M = this.gMix || {}, name = Object.keys(M).reduce((a, b) => (M[a] >= M[b] ? a : b), 'walk');
    return {
      state: this.state, speed: +(this.gSpeed || 0).toFixed(2), gait: (this.gSpeed || 0) < GAIT.moveMin ? 'stand' : name,
      mix: Object.fromEntries(Object.entries(M).map(([k, x]) => [k, +x.toFixed(2)])),
      phase: +((this.gPhase || 0) % 1).toFixed(3), hz: +(this.gHz || 0).toFixed(2), legLen: this.gaitGeo ? +this.gaitGeo.L.toFixed(2) : null,
      gait95: { on: GAIT95.on, yawRate: +(this.gYawV || 0).toFixed(2), footSpeed: +(this.gSpeedT || 0).toFixed(2), drop: +(this.g95Drop || 0).toFixed(3), vault: +(this.g95VaultY || 0).toFixed(3), crab: +(this.g95Crab || 0).toFixed(2), idle: +(this.g95Idle || 0).toFixed(2) },
      feet: this.feet ? LEGS.map((n) => { const F = this.feet[n]; return { leg: n, planted: F.planted, w: +F.w.toFixed(2), pitch: +(F.th || 0).toFixed(2), len: +(F.sy || 1).toFixed(2) }; }) : null,
      markers: !!this.gaitDbg,
    };
  }
  toggleGaitDebug() {
    if (!this.gaitDbg) {
      this.gaitDbg = LEGS.map(() => {
        const mk = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0x33ff55, depthTest: false, transparent: true, opacity: 0.85 }));
        mk.renderOrder = 999; this.scene.add(mk); return mk;
      });
    } else {
      for (const mk of this.gaitDbg) { this.scene.remove(mk); mk.geometry.dispose(); mk.material.dispose(); }
      this.gaitDbg = null;
    }
    return this.gaitInfo();
  }
  get tracking() { return this.alive && (this.state === 'flee' || this.state === 'bay'); }
  pickRefuge(hunterPos, colliders) {
    const F = FLEE, p = this.pos;
    const away = new THREE.Vector3(p.x - hunterPos.x, 0, p.z - hunterPos.z);
    if (away.lengthSq() < 1e-4) away.copy(this.forwardVec());
    away.normalize();
    let best = F.refuges[0], bs = -Infinity;
    F.refuges.forEach(([x, z], i) => {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1;
      const range = d >= F.dist[0] && d <= F.dist[1] ? 0 : -0.08 * Math.min(Math.abs(d - F.dist[0]), Math.abs(d - F.dist[1]));
      const s = (dx * away.x + dz * away.z) / d + range + (z < F.campZ ? -2 : 0) + F.jitter * hash1((this.huntNo || 1) * 13.7 + i) - refugePenalty232(x, z) - refugePenalty235(x, z);
      if (s > bs) { bs = s; best = [x, z]; }
    });
    const t = new THREE.Vector3(best[0], 0, best[1]);
    for (let k = 0; k < 3; k++) resolveCircle(t, 1.0 * BS, colliders || []);
    return t;
  }
  startFlee(hunterPos, colliders) {
    if (!this.alive || this.state === 'dead') return false;
    this.noticed = true; this.foraging = false; this.fled = true; this.rageQueued = false;
    this.warn.visible = false; this.eyeFlash = 0;
    this.refuge = this.pickRefuge(hunterPos, colliders);
    this.fleeAway = angleTo(hunterPos, this.pos);
    this.fleeBest = Math.hypot(this.refuge.x - this.pos.x, this.refuge.z - this.pos.z); this.fleeNoGain = 0; this.fleeSide = 0;
    this.fleeRun = 0; this.fleeSq = false; this.fleeDist = 0; this.fleeBrushT = 0.1; this.fleeInWoods = false;
    this.fleeTrail = [this.pos.clone()]; this.fleeSmeared = new Set(); this.fleeDripT = 0; this.fleePrev = null; this.fleeSplashAt = 1.2;
    this.setState('flee');
    return true;
  }
  fleeHeading(near) {
    const F = FLEE, R = F.bodyR * BS + 0.1, b = walkBounds218(), p = this.pos;
    const base = angleTo(p, this.refuge);
    const clear = (a) => {
      for (const d of F.probe) {
        const x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d;
        if (x < b.minX + 1 || x > b.maxX - 1 || z < b.minZ + 1 || z > b.maxZ - 1) return false;
        for (const c of near) if (Math.hypot(x - c.x, z - c.z) < c.r + R) return false;
      }
      return true;
    };
    if (clear(base)) { this.fleeSide = 0; return base; }
    if (!this.fleeSide) {
      for (const o of F.steer) {
        const l = clear(base + o), r = clear(base - o);
        if (l || r) { this.fleeSide = l && r ? (Math.abs(wrap(base + o - this.facing)) <= Math.abs(wrap(base - o - this.facing)) ? 1 : -1) : l ? 1 : -1; break; }
      }
      if (!this.fleeSide) this.fleeSide = 1;
    }
    for (const o of F.steer) if (clear(base + o * this.fleeSide)) return base + o * this.fleeSide;
    return base + this.fleeSide * Math.PI / 2;
  }
  fleeStatus() {
    const r = this.refuge;
    return { state: this.state, roll: this.fleeRoll, fled: this.fled, raged: this.raged, hp: this.hp + ' / ' + this.maxHp,
      refuge: r ? [+r.x.toFixed(1), +r.z.toFixed(1)] : null, toRefuge: r ? +Math.hypot(r.x - this.pos.x, r.z - this.pos.z).toFixed(1) : null,
      run: +(this.fleeRun || 0).toFixed(1), trail: this.fleeTrail.length, bay: this.bayWhy || null, lastStand: this.lastStand };
  }
  startBay(colliders, why) {
    this.bayWhy = why;
    const R = 1.0 * BS, cols = (colliders || []).filter((c) => Math.abs(c.x - this.pos.x) < c.r + R + 4 && Math.abs(c.z - this.pos.z) < c.r + R + 4);
    const free = (x, z) => !cols.some((c) => Math.hypot(x - c.x, z - c.z) < c.r + R);
    this.bayAt = null;
    for (const r of [0, 0.6, 1.2, 1.8, 2.4, 3.0]) {
      for (let i = 0; i < (r ? 8 : 1); i++) {
        const a = this.facing + i * Math.PI / 4, x = this.pos.x + Math.sin(a) * r, z = this.pos.z + Math.cos(a) * r;
        if (free(x, z)) { this.bayAt = new THREE.Vector3(x, 0, z); break; }
      }
      if (this.bayAt) break;
    }
    this.bayPawT = 1.2; this.bayPaw = 9;
    this.setState('bay');
  }
  trailDrip() {
    const F = FLEE;
    const fresh = this.wounds.filter((w) => !w.scar).sort((a, b) => a.age - b.age).slice(0, WOUNDS.dripFrom);
    const w = fresh[Math.floor(Math.random() * fresh.length)];
    let p;
    if (w && w.mesh) { p = w.mesh.localToWorld(w.local.clone()); p.y -= 0.03 * BS; }
    else {
      const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar((Math.random() < 0.5 ? -1 : 1) * 0.4 * BS);
      p = this.pos.clone().addScaledVector(this.forwardVec(), (Math.random() - 0.4) * 1.2 * BS).add(side).setY(this.pos.y + 0.8 * BS);
    }
    const ground = heightAt(p.x, p.z);
    if (p.y < ground + 0.1) p.y = ground + 0.5 * BS;
    this.fx.particles.burst('drip', p, 1, { speed: 0.2, up: -0.3, spread: 0.12, size: 0.9 });
    const s = F.dripSize[0] + Math.random() * (F.dripSize[1] - F.dripSize[0]);
    this.dripQ.push({ p: new THREE.Vector3(p.x, ground, p.z), s, t: Math.sqrt(2 * (p.y - ground) / 13), trail: true });
  }
  get hurt() { return this.alive && this.hp < this.maxHp * WOUNDS.hurtAt; }
  addWound(o = {}) {
    const W = WOUNDS;
    if (!o.at || !this.woundMeshes) return null;
    this.root.updateMatrixWorld(true);
    const fwd = this.forwardVec(), up = new THREE.Vector3(0, 1, 0);
    const J = o.head ? 0.35 : 1;
    const target = o.at.clone();
    target.y += (Math.random() - 0.5) * W.jitter[0] * BS * J;
    target.addScaledVector(fwd, (Math.random() - 0.5) * W.jitter[1] * BS * J);
    const from = (o.from ? o.from.clone() : target.clone().addScaledVector(fwd, 2)).setY(target.y);
    let dir = target.clone().sub(from);
    if (dir.lengthSq() < 1e-6) dir.copy(fwd).negate();
    dir.normalize();
    const isHide = (mesh, face) => {
      const m = Array.isArray(mesh.material) ? mesh.material[face?.materialIndex ?? 0] : mesh.material;
      return m && !this.spines.includes(m) && !this.eyes.includes(m);
    };
    const cast = (origin, d) => {
      this.ray.set(origin, d); this.ray.far = 4 * BS;
      return this.ray.intersectObjects(this.woundMeshes, false).find((h) => h.face && isHide(h.object, h.face)) || null;
    };
    let hit = cast(target.clone().addScaledVector(dir, -1.6 * BS), dir);
    if (!hit) {
      const y = Math.min(target.y, this.pos.y + 0.95 * BS);
      const mid = this.pos.clone().setY(y);
      const d2 = mid.clone().sub(from.clone().setY(y)).normalize();
      hit = cast(mid.clone().addScaledVector(d2, -2.2 * BS), d2);
      if (hit) dir = d2;
    }
    if (!hit) return null;
    const mesh = hit.object, inv = mesh.matrixWorld.clone().invert();
    const local = mesh.worldToLocal(hit.point.clone());
    const p = local.clone().add(this.woundOff.get(mesh) || new THREE.Vector3());
    const n = hit.face.normal.clone().normalize();
    if (n.dot(dir.clone().transformDirection(inv)) > 0) n.negate();
    let b = (o.blade && o.blade.lengthSq() > 1e-6 ? o.blade.clone() : new THREE.Vector3(-fwd.z, 0, fwd.x)).normalize().transformDirection(inv);
    b.addScaledVector(n, -b.dot(n));
    if (b.lengthSq() < 0.04) b = new THREE.Vector3().crossVectors(n, up.clone().transformDirection(inv));
    if (b.lengthSq() < 1e-6) b.set(0, 0, 1);
    b.normalize();
    const S = W.size[o.weapon] || W.size.hunter, c = clamp01(o.charge ?? 0.5);
    const zone = o.head || p.z > W.headZ ? 'head' : p.z < W.rearZ ? 'rear' : 'flank';
    const hl = 0.5 * (S.len[0] + S.len[1] * c) * (zone === 'head' ? W.headMul : 1) * (0.85 + 0.3 * Math.random());
    const hw = (S.wid[0] + S.wid[1] * c) * (0.85 + 0.3 * Math.random());
    this.wounds.push({ mesh, local, p, d: b, n, hl, hw, age: 0, zone });
    while (this.wounds.length > W.max) {
      const i = this.wounds.findIndex((w) => !w.scar);
      this.wounds.splice(i >= 0 ? i : 0, 1);
    }
    this.updateLimpLeg();
    this.writeWounds();
    return zone;
  }
  writeWounds() {
    const U = this.woundU || WOUND_U, n = Math.min(this.wounds?.length || 0, WOUNDS.max);
    U.uWoundN.value = n;
    for (let i = 0; i < n; i++) {
      const w = this.wounds[i];
      U.uWP.value[i].set(w.p.x, w.p.y, w.p.z, w.hl);
      U.uWD.value[i].set(w.d.x, w.d.y, w.d.z, w.hw);
      U.uWN.value[i].set(w.n.x, w.n.y, w.n.z, w.age);
    }
    if (this.woundU) return;
    let s = 0;
    for (let i = 0; i < n && s < SCAR106.max; i++) {
      const w = this.wounds[i];
      if (!w.scar) continue;
      S106_U.uS106P.value[s].set(w.p.x, w.p.y, w.p.z, w.hl);
      S106_U.uS106D.value[s].set(w.d.x, w.d.y, w.d.z, SCAR106.ridgeW + SCAR106.marginW);
      S106_U.uS106M.value[s].set(w.n.x, w.n.y, w.n.z, 0);
      s++;
    }
    S106_U.n = s;
  }
  updateLimpLeg() {
    if (!this.wounds.some((w) => !w.scar)) { this.limpLeg = null; return; }
    let sx = 0, sz = 0, sw = 0;
    for (const w of this.wounds) { if (w.scar) continue; sx += w.p.x * w.hl; sz += w.p.z * w.hl; sw += w.hl; }
    sx /= sw; sz /= sw;
    const bp = this.p.Body.userData.rest.pos;
    let best = null, bd = Infinity;
    for (const leg of ['LegFL', 'LegFR', 'LegBL', 'LegBR']) {
      const lp = this.p[leg].userData.rest.pos;
      const d = Math.hypot(bp.x + lp.x - sx, bp.z + lp.z - sz);
      if (d < bd) { bd = d; best = leg; }
    }
    this.limpLeg = best;
  }
  testWounds(n = 1, weapon = 'hunter') {
    const out = [];
    for (let i = 0; i < n; i++) {
      const sph = this.hurtSpheres();
      const s = sph[Math.floor(Math.random() * sph.length)];
      const a = Math.random() * Math.PI * 2;
      const from = s.c.clone().add(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(3 * BS));
      const at = s.c.clone().addScaledVector(from.clone().sub(s.c).normalize(), s.r * 0.7);
      const blade = new THREE.Vector3(Math.random() - 0.5, (Math.random() - 0.5) * 0.8, Math.random() - 0.5);
      out.push(this.addWound({ at, blade, head: s.head, charge: Math.random(), weapon, from }) || 'miss');
    }
    return { added: out, wounds: this.wounds.length, limpLeg: this.limpLeg };
  }
  carve81Cut(at, blade, from, { lenMul = 2.2, widMul = 2.6 } = {}) {
    const jit = WOUNDS.jitter;
    WOUNDS.jitter = [0.04, 0.04];
    let zone = null;
    try { zone = this.addWound({ at, blade, from, charge: 1, weapon: 'blaze' }); } finally { WOUNDS.jitter = jit; }
    if (!zone) return null;
    const w = this.wounds[this.wounds.length - 1];
    w.hl *= lenMul; w.hw *= widMul; w.age = 0; w.carve = true;
    this.carve81N = (this.carve81N || 0) + 1;
    this.writeWounds();
    return zone;
  }
  scars98(prevCuts) {
    const R = REMATCH98, out = [];
    const cuts = prevCuts.filter((w) => !w.carve && !w.scar && w.mesh).sort((a, b) => b.hl - a.hl);
    const old = prevCuts.filter((w) => w.scar && w.mesh);
    for (const w of cuts) { if (out.length >= R.maxScars) break; out.push({ ...w, hl: w.hl * R.scarLen, hw: w.hw * R.scarWid, age: R.scarAge, scar: true }); }
    for (const w of old) { if (out.length >= R.maxScars) break; out.push({ ...w, age: R.scarAge }); }
    if (out.length) { this.wounds = out; this.r98.scarsFrom = cuts.length ? 'lastHunt' : 'kept'; return; }
    this.wounds = [];
    const jit = WOUNDS.jitter;
    WOUNDS.jitter = [0.12, 0.25];
    try {
      const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)), fwd = this.forwardVec();
      const pick = [0, 1, 3, 2, 1];
      for (let i = 0; i < R.scars; i++) {
        const s = this.hurtSpheres()[pick[i % pick.length]];
        const sg = i % 2 ? 1 : -1;
        const from = s.c.clone().addScaledVector(side, sg * 3 * BS).addScaledVector(fwd, (Math.random() - 0.5) * 0.6 * BS);
        const at = s.c.clone().addScaledVector(side, sg * s.r * 0.7);
        const blade = fwd.clone().multiplyScalar((Math.random() - 0.5) * 1.2).setY(-1).normalize();
        this.addWound({ at, blade, head: s.head, charge: 0.6 + 0.4 * Math.random(), weapon: 'hunter', from });
      }
    } finally { WOUNDS.jitter = jit; }
    for (const w of this.wounds) { w.hl *= R.scarLen; w.hw *= R.scarWid; w.age = R.scarAge; w.scar = true; }
    this.limpLeg = null;
    this.r98.scarsFrom = 'generated';
  }
  makeCap257(o, off, orig, snapped, P) {
    if (!o || !orig || !snapped || orig.length !== snapped.length || !Array.isArray(P) || P.length < 2) return null;
    const S = SNAP257;
    let n = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < orig.length; i += 3) {
      if (orig[i] === snapped[i] && orig[i + 1] === snapped[i + 1] && orig[i + 2] === snapped[i + 2]) continue;
      cx += snapped[i]; cy += snapped[i + 1]; cz += snapped[i + 2]; n++;
    }
    if (n < 6) return null;
    cx /= n; cy /= n; cz /= n;
    const mx = cx + off.x, my = cy + off.y, mz = cz + off.z;
    let best = Infinity, dx = 0, dy = 0, dz = 1;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z, l2 = ex * ex + ey * ey + ez * ez;
      if (!(l2 > 1e-12)) continue;
      const f = Math.max(0, Math.min(1, ((mx - a.x) * ex + (my - a.y) * ey + (mz - a.z) * ez) / l2));
      const qx = a.x + ex * f - mx, qy = a.y + ey * f - my, qz = a.z + ez * f - mz, d2 = qx * qx + qy * qy + qz * qz;
      if (d2 < best) { best = d2; const l = Math.sqrt(l2); dx = ex / l; dy = ey / l; dz = ez / l; }
    }
    let along = -Infinity, ring = 0;
    for (let i = 0; i < orig.length; i += 3) {
      if (orig[i] === snapped[i] && orig[i + 1] === snapped[i + 1] && orig[i + 2] === snapped[i + 2]) continue;
      const vx = snapped[i] - cx, vy = snapped[i + 1] - cy, vz = snapped[i + 2] - cz, t = vx * dx + vy * dy + vz * dz;
      if (t > along) along = t; ring += Math.hypot(vx - dx * t, vy - dy * t, vz - dz * t);
    }
    along *= 0.5; ring /= n;
    if (!Number.isFinite(along + ring + cx + cy + cz) || !(ring > 1e-4)) return null;
    const R = capRadii257(n), m = R.length, pos = new Float32Array((m + 1) * 3), idx = [];
    const rr = ring * S.cap;
    pos[2] = -rr * 0.18;
    for (let k = 0; k < m; k++) {
      const a = (k / m) * Math.PI * 2, r = rr * R[k];
      pos[(k + 1) * 3] = Math.cos(a) * r; pos[(k + 1) * 3 + 1] = Math.sin(a) * r; pos[(k + 1) * 3 + 2] = (R[k] - 1) * rr * 0.35;
      idx.push(0, k + 1, ((k + 1) % m) + 1);
    }
    let geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    let mat = new THREE.MeshStandardMaterial({ color: S.col, roughness: S.rough, metalness: 0, side: THREE.DoubleSide });
    const B8 = REVISIT258.on ? breakMesh258(rr, n) : null;
    if (B8) {
      geo.dispose();
      const gi = new THREE.BufferGeometry();
      gi.setAttribute('position', new THREE.Float32BufferAttribute(B8.pos, 3));
      gi.setAttribute('uv', new THREE.Float32BufferAttribute(B8.uv, 2));
      gi.setIndex(B8.idx);
      geo = gi.toNonIndexed(); gi.dispose();
      geo.computeVertexNormals();
      mat.dispose();
      mat = new THREE.MeshStandardMaterial({ map: breakTex258(n), roughness: BREAK258.rough, metalness: 0, side: THREE.DoubleSide, flatShading: true });
    }
    mat.name = 'Old Tusk Break';
    const cap = new THREE.Mesh(geo, mat);
    cap.name = 'TuskBreak257';
    cap.castShadow = false; cap.receiveShadow = true;
    cap.position.set(cx + dx * (along + S.lift), cy + dy * (along + S.lift), cz + dz * (along + S.lift));
    cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx, dy, dz));
    cap.visible = false;
    o.add(cap);
    console.info('[beast] REVISIT257 tusk break face', n, 'vertices, ring', ring.toFixed(4), 'along', along.toFixed(4));
    return cap;
  }
  rematch98Info() {
    const r = this.r98 || {};
    return { on: REMATCH98.on, huntNo: this.huntNo, active: !!r.on, charges: r.charges || 0, doubles: r.doubles || 0, feints: r.feints || 0,
      scars: (this.wounds || []).filter((w) => w.scar).length, scarsFrom: r.scarsFrom, state: this.state, stagger: Math.round(this.stagger || 0) };
  }
  startReact(zone, blade) {
    const R = WOUNDS.react[zone];
    if (!R || !this.alive) return;
    const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing));
    const b = blade && blade.lengthSq() > 1e-6 ? blade.clone().normalize() : new THREE.Vector3();
    const bx = b.dot(side), bz = b.dot(this.forwardVec());
    if (zone === 'head') this.flinch = 0;
    this.react = {
      kind: zone, t: 0, len: R.len,
      hs: Math.abs(bx) > 0.35 ? Math.sign(bx) : -this.flinchDir,
      down: Math.max(-1, Math.min(1, -b.y * 1.5)),
      along: Math.sign(bz) || 1,
    };
  }
  dripBlood() {
    const W = WOUNDS;
    const fresh = this.wounds.filter((w) => !w.scar).sort((a, b) => a.age - b.age).slice(0, W.dripFrom);
    const w = fresh[Math.floor(Math.random() * fresh.length)];
    if (!w || !w.mesh) return;
    const p = w.mesh.localToWorld(w.local.clone());
    p.y -= 0.03 * BS;
    const ground = heightAt(p.x, p.z);
    if (p.y < ground + 0.15) return;
    this.fx.particles.burst('drip', p, 1, { speed: 0.12, up: -0.3, spread: 0.08, size: 0.7 });
    const t = performance.now() / 1000;
    this.dripStamps = this.dripStamps.filter((s) => t - s < W.dripWindow);
    if (this.dripStamps.length >= W.dripDecals) return;
    this.dripStamps.push(t);
    const s = W.dripSize[0] + Math.random() * (W.dripSize[1] - W.dripSize[0]);
    this.dripQ.push({ p: new THREE.Vector3(p.x, ground, p.z), s, t: Math.sqrt(2 * (p.y - ground) / 13) });
  }
  startAct(act, len, opts = {}) {
    this.act = act; this.actT = 0; this.atSpot = false; this.grazeTarget = null; this.pauseT = 0; this.grazeWalkT = 0;
    const r = len || LIFE.len[act] || [3, 5];
    this.actLen = r[0] + Math.random() * (r[1] - r[0]);
    this.actSpot = opts.spot ? new THREE.Vector3(opts.spot[0], 0, opts.spot[1]) : null;
    if (act === 'wallow') { this.wPhase = 'go'; this.wT = 0; this.rollsLeft = LIFE.wallow.rolls[0] + Math.floor(Math.random() * (LIFE.wallow.rolls[1] - LIFE.wallow.rolls[0] + 1)); this.actSpot = new THREE.Vector3(LIFE.wallowAt[0], 0, LIFE.wallowAt[1]); }
    if (act === 'shake') { this.actLen = LIFE.shake.len; this.shook = false; }
  }
  nextAct(hunterPos) {
    const wild = WILD165.on && !!this.home;
    const W = wild ? { ...LIFE.weight, ...WILD165.weight } : LIFE.weight, opts = [];
    for (const a of Object.keys(W)) {
      if (a === this.act) continue;
      if (a === 'wallow' && (this.wallowCdT > 0 || (wild && !this.home.wallow))) continue;
      opts.push([a, W[a] * (a === 'wallow' && !this.wallowed ? LIFE.firstWallow : 1)]);
    }
    let r = Math.random() * opts.reduce((s, o) => s + o[1], 0), pick = opts[0][0];
    for (const [a, w] of opts) { r -= w; if (r <= 0) { pick = a; break; } }
    if (pick === 'root') {
      const spots = wild && this.home.spots ? this.home.spots : LIFE.spots;
      const cand = spots.filter(([x, z]) => Math.hypot(x - this.pos.x, z - this.pos.z) > 2 && (!hunterPos || Math.hypot(x - hunterPos.x, z - hunterPos.z) > 7));
      const s = cand.length ? cand[Math.floor(Math.random() * cand.length)] : spots[0];
      this.startAct('root', null, { spot: s });
    } else this.startAct(pick, wild ? WILD165.len[pick] : undefined);
  }
  forceLife(name, hunterPos) {
    if (!name) return { state: this.state, act: this.act, aware: +this.aware.toFixed(2), mud: +this.mud.toFixed(2), deaf: this.lifeDeaf, noticed: this.noticed };
    if (!this.alive) return 'no hunt / beast dead';
    if (name === 'deaf') { this.lifeDeaf = !this.lifeDeaf; this.aware = 0; return { deaf: this.lifeDeaf }; }
    if (name === 'muddy' || name === 'muddry') {
      const M = LIFE.wallow.muddy;
      this.mudT = name === 'muddy' ? M : M * (1 - COAT_WET.mudDryAt[1] - 0.02);
      this.mud = clamp01(this.mudT / (M * 0.5)); this.mudFlank = [1, 1]; this.applyMud();
      return { mud: +this.mud.toFixed(2), uBMud: BEAST_COAT_U.uBMud.value.toArray().map((v) => +v.toFixed(2)) };
    }
    if (name === 'clean') { this.mudT = 0; this.mud = 0; this.mudFlank = [0, 0]; this.applyMud(); return { mud: 0 }; }
    const toLife = () => { this.noticed = false; this.foraging = true; this.warn.visible = false; this.eyeFlash = 0; if (this.state !== 'wander') this.setState('wander'); };
    if (name === 'alert') { toLife(); this.aware = Math.max(this.aware, LIFE.sense.alertAt); this.setState('alert'); return this.forceLife(); }
    if (name === 'relax') { toLife(); this.aware = 0; this.startAct('idle'); return this.forceLife(); }
    if (!['root', 'graze', 'wallow', 'shake', 'idle'].includes(name)) return 'unknown: root / graze / wallow / shake / idle / alert / relax / muddy / muddry / clean / deaf';
    toLife(); this.aware = 0;
    if (name === 'root') {
      let best = LIFE.spots[0], bd = Infinity;
      for (const s of LIFE.spots) { const d = Math.hypot(s[0] - this.pos.x, s[1] - this.pos.z); if (d < bd) { bd = d; best = s; } }
      this.startAct('root', null, { spot: bd < 4 ? [this.pos.x, this.pos.z] : best });
    } else this.startAct(name);
    if (name === 'wallow') this.wallowCdT = 0;
    return this.forceLife();
  }
  applyMud() {
    const M = LIFE.wallow.muddy, C = COAT_WET, t = this.mudT || 0;
    let cover = 0, dry = 0;
    if (t > 0) {
      const age = (M - t) / M, s = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
      cover = clamp01(t / (M * C.mudFade));
      dry = s(C.mudDryAt[0], C.mudDryAt[1], age);
    } else if (this.mudFlank) this.mudFlank[0] = this.mudFlank[1] = 0;
    const f = this.mudFlank || [0, 0];
    BEAST_COAT_U.uBMud.value.set(coatWetDbg.off ? 0 : cover, dry, f[0], f[1]);
  }
  senseGain(hunter, dist, toHunter, look, hearMul = 1) {
    const L = LIFE.sense;
    if (hunter.state === 'dead' || this.lifeDeaf) return 0;
    const sp = hunter.speed || 0;
    const away = dist > 1e-3 && hunter.vel ? (hunter.vel.x * toHunter.x + hunter.vel.z * toHunter.z) / dist : 0;
    let noise = hunter.state === 'dodge' ? L.roll : hunter.state === 'swing' || hunter.state === 'charge' ? L.swing
      : sp > L.runSpeed ? L.run : sp > L.stillSpeed ? L.walk : L.still;
    if (away > 0.5 && hunter.state === 'move') noise = Math.min(noise, L.retreat);
    const hr = L.hearR * (noise > 1.5 ? L.runReach : 1);
    const k = clamp01((hr - dist) / (hr - L.bumpR));
    let g = L.rate * k * k * noise * hearMul;
    const rel = Math.abs(wrap(Math.atan2(toHunter.x, toHunter.z) - this.facing - this.headTurn));
    if (dist < L.sightR && rel < L.sightCone) g += L.sightRate * (1 - dist / L.sightR) * look * (sp > L.stillSpeed && away <= 0.5 ? 1 : L.stillSeen);
    return g;
  }
  snoutGround(ahead = 0.75) {
    const p = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(this.forwardVec(), ahead * BS);
    p.y = heightAt(p.x, p.z) + 0.06;
    return p;
  }
  pickGraze(hunterPos) {
    if (WILD165.on && this.home) return this.w165Pick(hunterPos, 2, 4.5, true);
    const c = LAYOUT.clearing, W = LIFE.wallowAt;
    for (let i = 0; i < 10; i++) {
      const a = this.facing + (Math.random() - 0.5) * (i < 5 ? 2 : 6.28), r = 2 + Math.random() * 2.5;
      const x = this.pos.x + Math.sin(a) * r, z = this.pos.z + Math.cos(a) * r;
      if (Math.hypot(x - c.x, z - c.z) > LIFE.roam || Math.hypot(x - W[0], z - W[1]) < 4.2) continue;
      if (hunterPos && Math.hypot(x - hunterPos.x, z - hunterPos.z) < 7) continue;
      return new THREE.Vector3(x, 0, z);
    }
    const s = LIFE.spots[Math.floor(Math.random() * LIFE.spots.length)];
    return new THREE.Vector3(s[0], 0, s[1]);
  }
  get awareness() {
    if (!this.alive) return 'dead';
    if (this.noticed) return 'engaged';
    if (this.state === 'alert') return 'alert';
    if (this.w165Back && this.foraging && (this.act === 'watch165' || this.act === 'home165')) return 'returning';
    return 'calm';
  }
  w165Reset() {
    W165_HOOK.beast = this;
    const W = WILD165, H = (this.home ||= { x: 0, z: 0, r: 0, leash: 0, custom: false, wallow: true, spots: null });
    if (!H.custom) { H.x = LAYOUT.clearing.x; H.z = LAYOUT.clearing.z; H.r = W.homeR; H.leash = H.r + W.leashAdd; H.wallow = true; H.spots = null; }
    this.w165V = 0; this.w165M = 1; this.w165Press = 0; this.w165Ease = 0; this.w165Used = false; this.w165Out = 0; this.w165Lost = 0;
    this.w165Away = 0; this.w165Look = 0; this.w165LookT = 0; this.w165Snort = false; this.w165Back = false; this.w165Spd = 0;
    this.w165Prev = 'calm'; this.w165Cols = this.w165Cols || null;
    this.w165Bd = 0; this.w165Prov = 0; this.w165NoRush = false; this.b169Cd = 0; this.b169Need = false;
    if (W.on && H.custom) {
      this.pos.set(H.x, heightAt(H.x, H.z), H.z);
      this.startAct('root', LIFE.firstAct, { spot: [H.x, H.z] });
    }
  }
  setHome(x, z, r, opts = {}) {
    const W = WILD165, H = this.home || (this.w165Reset(), this.home);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return this.wildInfo();
    H.x = x; H.z = z; H.r = Math.max(3, Number.isFinite(r) && r > 0 ? r : W.homeR);
    H.leash = opts.leash > 0 ? Math.max(opts.leash, H.r + 2) : H.r + W.leashAdd;
    H.custom = true;
    H.wallow = Math.hypot(LIFE.wallowAt[0] - x, LIFE.wallowAt[1] - z) < H.r - 1;
    H.spots = [];
    for (let i = 0; i < W.spots; i++) {
      const a = 0.7 + i * 2.399963, rad = H.r * W.spotShare * Math.sqrt((i + 0.5) / W.spots);
      H.spots.push([x + Math.sin(a) * rad, z + Math.cos(a) * rad]);
    }
    if (opts.place && this.alive) {
      this.pos.set(x, heightAt(x, z), z);
      if (Number.isFinite(opts.heading)) this.facing = opts.heading;
      this.feet = null; this.gPrev = null; this.gPrevF = null;
      this.forceCalm();
      this.startAct('root', LIFE.firstAct, { spot: [x, z] });
    }
    return this.wildInfo();
  }
  forceCalm() {
    if (!this.alive) return 'no hunt / beast dead';
    this.noticed = false; this.foraging = true; this.warn.visible = false; this.eyeFlash = 0; this.aware = 0;
    this.w165V = 0; this.w165Press = 0; this.w165Ease = 0; this.w165Used = false; this.w165Out = 0; this.w165Lost = 0; this.w165Back = false;
    if (this.state !== 'wander') this.setState('wander');
    this.startAct('idle');
    return this.wildInfo();
  }
  wildAct(name) {
    const r = this.forceCalm();
    if (typeof r === 'string') return r;
    if (!['root', 'graze', 'idle', 'shake', 'listen', 'trot', 'watch165', 'home165'].includes(name)) return 'unknown: root / graze / idle / shake / listen / trot / watch165 / home165';
    if (name === 'watch165' || name === 'home165') { this.w165Back = true; this.w165Snort = false; }
    this.startAct(name, name === 'watch165' ? WILD165.watch : WILD165.len[name]);
    return this.wildInfo();
  }
  wildInfo() {
    const H = this.home || (this.w165Reset(), this.home), f = (v) => +(v || 0).toFixed(2);
    return {
      on: WILD165.on, awareness: this.awareness, state: this.state, act: this.act, aware: f(this.aware),
      home: [f(H.x), f(H.z), f(H.r)], leash: f(H.leash), custom: !!H.custom, wallow: !!H.wallow,
      homeDist: f(Math.hypot(this.pos.x - H.x, this.pos.z - H.z)), rings: [f(W165_R.n), f(W165_R.p), f(W165_R.e)], mul: f(this.w165M),
      press: f(this.w165Press), ease: f(this.w165Ease), used: !!this.w165Used, out: f(this.w165Out), lost: f(this.w165Lost), hp: this.hp,
    };
  }
  w165Bad(x, z) {
    const W = WILD165;
    if (typeof W.blockedAt === 'function' && W.blockedAt(x, z)) return true;
    if (brook65At(x, z).depth > W.waterMax) return true;
    const cols = this.w165Cols;
    if (cols) {
      for (let i = 0; i < cols.length; i++) {
        const c = cols[i], dx = x - c.x, dz = z - c.z, rr = c.r + W.clear;
        if (dx * dx + dz * dz < rr * rr) return true;
      }
    }
    return false;
  }
  w165Pick(hunterPos, rMin, rMax, ahead) {
    const H = this.home, W = WILD165, lim = Math.max(1, H.r - W.edge);
    for (let i = 0; i < 16; i++) {
      const a = this.facing + (Math.random() - 0.5) * (ahead && i < 5 ? 2 : 6.28), r = rMin + Math.random() * (rMax - rMin);
      const x = this.pos.x + Math.sin(a) * r, z = this.pos.z + Math.cos(a) * r;
      if (Math.hypot(x - H.x, z - H.z) > lim) continue;
      if (H.wallow && Math.hypot(x - LIFE.wallowAt[0], z - LIFE.wallowAt[1]) < 4.2) continue;
      if (hunterPos && Math.hypot(x - hunterPos.x, z - hunterPos.z) < 7) continue;
      if (this.w165Bad(x, z)) continue;
      return new THREE.Vector3(x, 0, z);
    }
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * 6.28, r = Math.random() * lim * 0.6, x = H.x + Math.sin(a) * r, z = H.z + Math.cos(a) * r;
      if (!this.w165Bad(x, z)) return new THREE.Vector3(x, 0, z);
    }
    return new THREE.Vector3(H.x, 0, H.z);
  }
  w165HomePoint() {
    const H = this.home, dx = this.pos.x - H.x, dz = this.pos.z - H.z, d = Math.hypot(dx, dz);
    const r = Math.min(d, H.r * WILD165.returnDepth), k = d > 1e-3 ? r / d : 0;
    const x = H.x + dx * k, z = H.z + dz * k;
    return this.w165Bad(x, z) ? this.w165Pick(null, 0, 0.1, false) : new THREE.Vector3(x, 0, z);
  }
  w165Steer(want, d, cols) {
    const A = WILD165.avoid;
    if (!cols || !(d > 0) || !Number.isFinite(want)) return want;
    const fx = Math.sin(want), fz = Math.cos(want), body = 1.0 * BS + A.side, reach = Math.min(d, A.look);
    let best = Infinity, off = 0;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i], dx = c.x - this.pos.x, dz = c.z - this.pos.z;
      const along = dx * fx + dz * fz;
      if (along <= 0 || along > reach + c.r || along >= best) continue;
      const lat = dx * fz - dz * fx, gap = c.r + body - Math.abs(lat);
      if (gap <= 0) continue;
      best = along;
      off = (lat > 0 ? -1 : 1) * Math.min(A.max, Math.atan2(gap, Math.max(0.3, along)) + 0.15);
    }
    return want + off;
  }
  b216Crash(nx, nz, cols) { if (this.b216) crash216(this.b216, nx, nz, cols); }
  b216Miss() { if (this.b216) this.b216.n = 0; }
  b216Step(dt, hunter, ctx) {
    const P = BOAR216, B = this.b216, cols = ctx.colliders;
    if (!B) return false;
    if (!P.on || B.n < P.after || !B.c || !this.alive || hunter.state === 'dead') { B.circ = false; return false; }
    B.ck -= dt;
    if (B.ck <= 0 || !B.circ) { B.ck = P.check; B.clear = !mustCircle216(B, this.pos.x, this.pos.z, hunter.pos.x, hunter.pos.z, B.circ); }
    if (B.clear) {
      if (B.circ) { B.circ = false; P.n.cleared++; this.t = 0; this.stalkTime = 0.25 + Math.random() * 0.3; }
      return false;
    }
    const c = B.c;
    if (!B.circ) { B.circ = true; B.t = 0; B.snT = 0.35; B.dir = circleDir216(this.pos.x, this.pos.z, hunter.pos.x, hunter.pos.z, c); B.circles++; P.n.circles++; }
    B.t += dt;
    if (B.t > P.flip) { B.t = 0; B.dir = -B.dir; P.n.flips++; }
    const aim = circleAim216(this.pos.x, this.pos.z, c, B.dir, 1.0 * BS, this.b216Aim || (this.b216Aim = { want: 0, d: 0 }));
    let want = aim.want;
    if (WILD165.on) want = this.w165Steer(want, aim.d, cols);
    if (!Number.isFinite(want)) want = this.facing;
    const dh = wrap(want - this.facing);
    this.facing += Math.sign(dh) * Math.min(Math.abs(dh), P.turn * dt);
    this.b216Mv = P.trot * Math.max(0.35, clamp01(1.25 - Math.abs(dh) / 0.8));
    B.snT -= dt;
    if (B.snT <= 0) { B.snT = P.snort[0] + Math.random() * (P.snort[1] - P.snort[0]); ctx.sfx.snort(); }
    return true;
  }
  b216Info() {
    const B = this.b216 || {};
    return { on: BOAR216.on, n: B.n | 0, circ: !!B.circ, dir: B.dir || 0, crashes: B.crashes | 0, circles: B.circles | 0, spot: B.n ? [+B.x.toFixed(1), +B.z.toFixed(1)] : null,
      trunk: B.c ? [+B.c.x.toFixed(1), +B.c.z.toFixed(1), +B.c.r.toFixed(2)] : null, state: this.state, totals: { ...BOAR216.n } };
  }
  w165Mul(dt, hunter, dist, toHunter) {
    const W = WILD165, M = W.mul, V = W.speeds, sp = hunter.speed || 0;
    const away = dist > 1e-3 && hunter.vel ? (hunter.vel.x * toHunter.x + hunter.vel.z * toHunter.z) / dist : 0;
    this.w165Away = Number.isFinite(away) ? away : 0;
    const rel = Math.abs(wrap(Math.atan2(toHunter.x, toHunter.z) - this.facing - (this.headTurn || 0)));
    const back = smooth01((rel - W.cone) / W.coneSoft);
    const loud = hunter.state === 'dodge' || hunter.state === 'swing' || hunter.state === 'charge';
    let m = loud ? M.loud : sp > V.run ? M.run : sp > V.slow ? M.walk : sp > V.still ? M.slow : M.still;
    if (!loud && m < M.seen) m += (M.seen - m) * (1 - back);
    m *= 1 + (M.behind - 1) * back;
    m *= 1 + (M.rain - 1) * clamp01(WX_UNIFORMS.uWxWet.value || 0);
    const a = this.act;
    m *= this.state === 'alert' || a === 'listen' || a === 'idle' || a === 'watch165' ? M.headUp : (a === 'root' || a === 'graze' || this.lieK > 0.3) ? M.headDown : 1;
    if (this.r98 && this.r98.on) m *= M.wary;
    if (!Number.isFinite(m)) m = 1;
    if (!Number.isFinite(this.w165M)) this.w165M = 1;
    this.w165M += (m - this.w165M) * (1 - Math.exp(-W.mulEase * Math.min(dt, 0.1)));
    const k = this.w165M, R = W165_R;
    R.e = Math.max(LIFE.sense.bumpR, W.engageR * (1 + (k - 1) * W.engageShare));
    R.p = Math.max(R.e + 1, W.pressR * k);
    R.n = Math.max(R.p + 1.5, W.noticeR * k);
    return k;
  }
  w165Sense(dt, hunter, dist, toHunter) {
    const W = WILD165, L = LIFE.sense, d = Math.min(dt, 0.1);
    dist = over295(dist, hunter.pos.y - this.pos.y);
    if (hunter.state === 'dead' || this.lifeDeaf) { this.aware = Math.max(0, this.aware - L.forget * d); return; }
    this.w165Mul(dt, hunter, dist, toHunter);
    const R = W165_R, back = this.w165Back && (this.act === 'watch165' || this.act === 'home165');
    if (back) { if (!this.w165Safe(hunter) && dist < Math.max(L.bumpR, R.e * W.returnEngage) && !(W.leashOut && this.home && this.w165Bd > this.home.leash - W.leashBack)) this.notice(); return; }
    if (dist < L.bumpR) { this.notice(); return; }
    if (this.w165Used && dist > R.n * W.usedOut) this.w165Used = false;
    const reach = this.w165Used ? R.p : R.n;
    if (dist < reach) {
      const depth = clamp01((reach - dist) / Math.max(0.5, reach - R.e));
      this.aware = clamp01(this.aware + d * L.alertAt / W.react * (1 + W.reactDeep * depth));
    } else this.aware = Math.max(0, this.aware - L.forget * d);
    if (this.aware >= L.alertAt) { this.w165Press = 0; this.w165Ease = 0; this.setState('alert'); }
  }
  w165Alert(dt, hunter, dist, toHunter) {
    const W = WILD165, L = LIFE.sense, d = Math.min(dt, 0.1);
    dist = over295(dist, hunter.pos.y - this.pos.y);
    if (hunter.state === 'dead' || this.lifeDeaf) { this.w165Ease += d; return this.t >= this.alertLen && this.w165Ease >= W.relaxAfter ? 'relax' : ''; }
    this.w165Mul(dt, hunter, dist, toHunter);
    const R = W165_R, away = this.w165Away;
    if (dist < L.bumpR || (dist < R.e && this.t >= W.alertMin)) return 'engage';
    if (dist < R.p) this.w165Press += d * (away < -W.closing ? W.pressApproach : away > W.closing ? -W.pressBack : 1);
    else this.w165Press -= d * W.pressCool;
    this.w165Press = Math.max(0, this.w165Press);
    if (this.w165Press >= W.linger) return 'engage';
    const far = dist > R.n * W.relaxOut, quiet = far || (dist > R.p && away > -W.closing);
    this.w165Ease = quiet ? this.w165Ease + d * (far || away > W.closing ? W.relaxFast : 1) : Math.max(0, this.w165Ease - d);
    this.aware = clamp01(L.alertAt + (1 - L.alertAt) * Math.max(this.w165Press / W.linger, 0.8 * clamp01((R.p - dist) / Math.max(0.5, R.p - R.e))));
    if (this.t >= this.alertLen && this.w165Ease >= W.relaxAfter) { this.w165Used = true; return 'relax'; }
    return '';
  }
  w165Pre(dt, hunter, ctx, ev) {
    const W = WILD165, H = this.home || (this.w165Reset(), this.home);
    this.w165Cols = ctx.colliders || null;
    const now = this.awareness;
    if (now !== this.w165Prev) { ev.push({ type: 'wild165', state: now, from: this.w165Prev }); this.w165Prev = now; }
    const bd = Math.hypot(this.pos.x - H.x, this.pos.z - H.z), hd = Math.hypot(hunter.pos.x - H.x, hunter.pos.z - H.z);
    const sep = Math.hypot(hunter.pos.x - this.pos.x, hunter.pos.z - this.pos.z), d = Math.min(dt, 0.1);
    this.w165Bd = Number.isFinite(bd) ? bd : 0;
    this.w165Prov = Math.max(0, (this.w165Prov || 0) - d);
    const far = W.leashOut && bd > H.leash;
    this.w165NoRush = far && hd > bd;
    if (!this.alive || !this.noticed || this.fled || hunter.state === 'dead') { this.w165Out = 0; this.w165Lost = 0; return; }
    if (far && (!(this.w165Prov > 0) || bd > H.leash + W.leashHard) && this.state === 'stalk') { this.w165GiveUp(); return; }
    this.w165Out = hd > H.leash && (bd > H.leash - W.leashLead || hd > H.leash + W.leashFar) && hd > bd && sep > W.leashGap ? this.w165Out + d : 0;
    this.w165Lost = hd > H.leash && sep > W.loseDist ? this.w165Lost + d : Math.max(0, this.w165Lost - d);
    if (this.state === 'stalk' && (this.w165Out > W.leashHold || this.w165Lost > W.loseTime || this.w165Safe(hunter))) this.w165GiveUp();
  }
  w165Safe(hunter) {
    const W = WILD165;
    return typeof W.safeAt === 'function' ? !!W.safeAt(hunter.pos.x, hunter.pos.z) : hunter.pos.z < LAYOUT.forestStartZ - 2;
  }
  w165GiveUp() {
    this.noticed = false; this.foraging = true; this.warn.visible = false; this.eyeFlash = 0; this.aware = 0;
    this.sneakUsed = true;
    this.w165V = Math.min(this.speed || 0, 3.2);
    this.w165Out = 0; this.w165Lost = 0; this.w165Press = 0; this.w165Ease = 0; this.w165Used = false; this.w165Back = true; this.w165Snort = false;
    this.setState('wander');
    this.startAct('watch165', WILD165.watch);
  }
  get enraged() { return this.raged; }
  get tellRaged() { return this.raged && !(this.tempered && TEMPER214.on && TEMPER214.calmTells); }
  dmg214(d) { return oldDmg234(temperDmg(d, this.tempered), this.old234); }
  hitMul(head) {
    if (this.sneakReady) return LIFE.sneakMul;
    if (this.state === 'rage') return RAGE.openMul;
    if (this.state === 'scoopRecover' && head) return RAGE.counterMul;
    return 1;
  }
  get sneakReady() { return this.alive && !this.noticed && !this.sneakUsed && ((this.state === 'wander' && this.foraging) || this.state === 'alert'); }
  forceRage() {
    if (!this.alive) return false;
    this.noticed = true; this.foraging = false; this.raged = false; this.rageQueued = false;
    this.warn.visible = false; this.setState('rage');
    return true;
  }
  forceScoop(hunterPos) {
    if (!this.alive) return false;
    this.noticed = true; this.foraging = false; this.warn.visible = false;
    this.scoopSide = Math.sign(wrap(angleTo(this.pos, hunterPos) - this.facing)) || 1;
    this.setState('scoopTell');
    return true;
  }
  get weak() { return this.alive && this.hp < this.maxHp * 0.2; }
  hurtSpheres() {
    if (BEAST139.on) {
      const T = BEAST150, Bm = this.p.Body.matrixWorld, Hm = this.p.Head.matrixWorld, out = [];
      this.p.Head.updateWorldMatrix(true, false);
      for (const s of T.hurt) out.push({ c: new THREE.Vector3(s[0], s[1], s[2]).applyMatrix4(Bm), r: s[3] * BS, head: false });
      out.push({ c: new THREE.Vector3(T.head[0], T.head[1], T.head[2]).applyMatrix4(Hm), r: T.head[3] * BS, head: true });
      if (out.every((s) => Number.isFinite(s.c.x + s.c.y + s.c.z))) return out;
    }
    const f = new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing));
    const c = (z, y) => this.pos.clone().addScaledVector(f, z * BS).setY(this.pos.y + y * BS);
    return [
      { c: c(0.3, 1.0), r: 0.6 * BS, head: false },
      { c: c(-0.4, 1.0), r: 0.6 * BS, head: false },
      { c: c(-1.1, 0.95), r: 0.55 * BS, head: false },
      { c: c(0.9, 0.8), r: 0.55 * BS, head: true },
    ];
  }
  bodyColliders() {
    if (!this.alive && this.state !== 'dead') return [];
    const f = new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing));
    const a = this.pos.clone().addScaledVector(f, 0.4 * BS), b = this.pos.clone().addScaledVector(f, -0.7 * BS);
    if (this.state === 'dead') {
      const k = Math.min(1, this.t / DEATH.fall[1]), h =this.pos.clone().addScaledVector(f, 1.1 * BS);
      return [{ x: a.x, z: a.z, r: (0.55 + 0.25 * k) * BS }, { x: b.x, z: b.z, r: (0.5 + 0.25 * k) * BS }, { x: h.x, z: h.z, r: 0.4 * k * BS }];
    }
    return [{ x: a.x, z: a.z, r: 0.55 * BS }, { x: b.x, z: b.z, r: 0.5 * BS }];
  }
  bodyCapsule() {
    if (!SEP.on || !this.alive || !this.root.visible) return null;
    const sx = Math.sin(this.facing), sz = Math.cos(this.facing);
    return {
      ax: this.pos.x + sx * SEP.front * BS, az: this.pos.z + sz * SEP.front * BS,
      bx: this.pos.x + sx * SEP.back * BS, bz: this.pos.z + sz * SEP.back * BS,
      r: SEP.r * BS,
    };
  }
  takeHit(dmg, fromPos, hit = null) {
    if (!this.alive) return { killed: false };
    this.hp = Math.max(0, this.hp - dmg);
    this.flash = 1;
    this.flinch = Math.min(1, 0.4 + dmg / 80);
    this.flinchDir = Math.sign(wrap(angleTo(this.pos, fromPos) - this.facing)) || 1;
    let zone64 = hit && hit.head ? 'head' : 'flank';
    if (hit && hit.at) {
      let zone = null;
      try { zone = this.addWound({ ...hit, from: fromPos }); } catch (e) { console.warn('[beast] wound', e); }
      zone ||= hit.head ? 'head' : 'flank';
      zone64 = zone;
      if (this.hp > 0) this.startReact(zone, hit.blade);
    }
    try { if (this.hp > 0) this.startFlinch64(dmg, fromPos, hit, zone64); else this.killFlinch64(hit); } catch (e) { console.warn('[beast] flinch64', e); }
    this.stagger += dmg * staggerMul257(hit && hit.weapon);
    if (WILD165.on && WILD165.leashOut) this.w165Prov = WILD165.leashProvoke;
    if (!this.noticed) { this.sneakUsed = true; this.notice(); }
    if (this.hp <= 0) {
      const away = this.pos.clone().sub(fromPos).setY(0);
      if (away.lengthSq() < 1e-6) away.copy(this.forwardVec());
      away.normalize().multiplyScalar(DEATH.carry * BS).addScaledVector(this.forwardVec(), (this.speed || 0) * DEATH.runCarry);
      if (away.length() > DEATH.maxCarry) away.setLength(DEATH.maxCarry);
      this.deathVel = away;
      this.d53 = null; this.deathRest = null;
      if (DEATH53.on) this.startDeath53(fromPos);
      this.death0 = { roll: this.p.Body.rotation.z, pitch: this.p.Body.rotation.x, glow: Math.max(this.spineGlow, 1.4) };
      this.deathFell = false; this.deathKnelt = false; this.deathBreaths = 0;
      this.alive = false; this.state = 'dead'; this.t = 0; this.warn.visible = false; this.eyeFlash = 0;
      return { killed: true };
    }
    if (!this.raged && !this.rageQueued && this.state !== 'rage' && this.hp <= this.maxHp * RAGE.at) this.rageQueued = true;
    if (hit && breaksTell(traitOf(hit.weapon), hit.charge, this.state, BOAR_BREAK_TELLS)) {
      this.stagger = 0; this.warn.visible = false; this.eyeFlash = 0;
      this.breaks203 = (this.breaks203 || 0) + 1;
      this.setState('stagger');
      return { staggered: true, broke: true };
    }
    if (hit && boarFells(traitOf(hit.weapon), hit.charge, this.state, this.sinceStagger)) {
      this.stagger = 0; this.warn.visible = false; this.eyeFlash = 0;
      this.felled219 = (this.felled219 || 0) + 1;
      this.setState('stagger');
      this.fell219 = 1;
      return { staggered: true, felled: true };
    }
    if (this.stagger >= BEAST.staggerAt && this.state !== 'charging' && this.state !== 'rage' && this.sinceStagger > 1.5) {
      this.stagger = 0; this.setState('stagger');
      this.stun258 = stun258(hit && hit.weapon, this.old234 ? 'old' : 'boar');
      return { staggered: true };
    }
    return {};
  }
  startDeath53(fromPos) {
    const P = DEATH53, D = DEATH;
    const rel = wrap(angleTo(this.pos, fromPos) - this.facing);
    const kind = Math.abs(rel) < P.frontArc ? 'front' : Math.abs(rel) > Math.PI - P.rearArc ? 'rear' : 'side';
    const away = this.pos.clone().sub(fromPos).setY(0);
    if (away.lengthSq() < 1e-6) away.copy(this.forwardVec());
    const push = away.normalize().multiplyScalar(D.carry * BS * (kind === 'front' ? 0.45 : 1) * D.stumble / 3);
    const v = new THREE.Vector3(this.gVel?.x || 0, 0, this.gVel?.z || 0);
    const s = v.length();
    let d = Math.min(P.ploughMax, Math.max(0, (s - P.ploughFrom) * P.ploughPer));
    const dir = s > 1e-3 ? v.divideScalar(s) : this.forwardVec();
    if (d > 0) {
      const hx = fromPos.x - this.pos.x, hz = fromPos.z - this.pos.z;
      const along = hx * dir.x + hz * dir.z, lat = hx * dir.z - hz * dir.x;
      if (along > -0.5 && along < d + 2 * BS && Math.abs(lat) < 1.4 * BS) {
        const sg = Math.sign(lat) || 1, c = Math.cos(P.ploughBend), sn = Math.sin(P.ploughBend);
        const px = dir.z, pz = -dir.x;
        dir.set(dir.x * c - px * sg * sn, 0, dir.z * c - pz * sg * sn).normalize();
        d *= 0.8;
      }
    }
    this.d53 = {
      kind, push, plough: dir.clone().multiplyScalar(d), ploughD: d, dir: dir.clone(),
      yaw: -this.flinchDir * P.ploughYaw * d / P.ploughMax, doneX: 0, doneZ: 0, doneYaw: 0, dustT: 0, skidSfx: false, fallK: 0,
      speed0: s, headHit: false, twitchN: 0, lift: 0,
    };
    this.deathRest = this.pos.clone().add(push).addScaledVector(dir, d);
    this.deathRest.y = heightAt(this.deathRest.x, this.deathRest.z);
    this.deathVel = null;
  }
  death53Travel(t) {
    const P = DEATH53, D = DEATH, A = this.d53;
    const us = clamp01(t / D.stumble), up = clamp01(t / P.ploughTime);
    const es = 1 - Math.pow(1 - us, 3), ep = 1 - (1 - up) * (1 - up);
    return { x: A.push.x * es + A.plough.x * ep, z: A.push.z * es + A.plough.z * ep, yaw: A.yaw * ep, vp: A.ploughD * 2 * (1 - up) / P.ploughTime };
  }
  death53Hook(a, o = {}) {
    if (a === false || a === true) { DEATH53.on = a; return 'DEATH53 ' + (a ? 'on' : 'off (big pass 32 fall)'); }
    if (a === 'kill') {
      if (!this.alive) return 'beast already dead';
      const f = this.forwardVec(), r = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing));
      const dirOf = { front: f, rear: f.clone().negate(), side: r };
      const from = this.pos.clone().addScaledVector(dirOf[o.from] || r, 1.5 * BS);
      const sp = Number(o.speed) || 0;
      this.gVel.set(f.x * sp, 0, f.z * sp);
      this.hp = 1;
      this.takeHit(1, from, null);
      return { kind: this.d53?.kind || 'old', plough: +(this.d53?.ploughD || 0).toFixed(2), rest: this.deathRest?.toArray().map((x) => +x.toFixed(2)) };
    }
    const A = this.d53;
    return {
      on: DEATH53.on, state: this.state, t: +(this.t || 0).toFixed(2), kind: A?.kind || null,
      plough: A ? +A.ploughD.toFixed(2) : 0, speedAtKill: A ? +A.speed0.toFixed(1) : 0, lift: A ? +A.lift.toFixed(3) : 0,
      pos: this.pos.toArray().map((x) => +x.toFixed(2)), rest: this.deathRest?.toArray().map((x) => +x.toFixed(2)) || null,
      facing: +this.facing.toFixed(3), loot: !!this.lootDropped,
    };
  }
  notice() {
    this.noticed = true; this.foraging = false; this.aware = 0;
    this.w165Back = false; this.w165V = 0; this.w165Out = 0; this.w165Lost = 0;
    this.setState('roar');
  }
  setState(s) {
    this.state = s; this.t = 0; this.attackHit = false; this.scoopRolled = false; this.t110Inh = false; this.t110Open = -1;
    this.fell219 = 0;
    if (s !== 'chargeTell') this.lastStand = false;
    if (s === 'sweepTell' || s === 'chargeTell' || s === 'kickTell' || s === 'scoopTell') this.b169Need = false;
    this.b169Wait = 0;
    if (s !== 'sweepTell' && s !== 'sweep' && s !== 'goreTell' && s !== 'scoopTell') this.eyeFlash = 0;
  }
  update(dt, hunter, ctx) {
    const ev = [];
    this.t += dt;
    const facing0 = this.facing;
    if (!this.gaitHooked && typeof window !== 'undefined' && window.__hunt) {
      this.gaitHooked = true;
      window.__hunt.GAIT = GAIT;
      window.__hunt.gait = (a) => (a === 'feet' ? this.toggleGaitDebug() : this.gaitInfo());
      window.__hunt.GAIT95 = GAIT95;
      window.__hunt.DEATH53 = DEATH53;
      window.__hunt.death53 = (a, o) => this.death53Hook(a, o);
      window.__hunt.FLINCH64 = FLINCH64;
      if (!window.__mane66) {
        const f = (v) => (v === 0 || v === 1 || v === true || v === false ? this.setMane66(v) : this.mane66Info());
        f.T = MANE66;
        window.__mane66 = f;
      }
      if (!window.__fur70) {
        const f = (v) => (v === 0 || v === 1 || v === true || v === false ? this.setFur70(v) : this.fur70Info());
        f.T = FUR70;
        window.__fur70 = f;
      }
      window.__hunt.flinch64 = () => (this.fl64Last ? { ...this.fl64Last, on: FLINCH64.on, ripple: +FL64_U.uFl64A.value.x.toFixed(4), rippleAge: +Math.min(9, FL64_U.uFl64P.value.w).toFixed(3) } : { on: FLINCH64.on, last: null });
      window.__hunt.BREATH75 = BREATH75;
      window.__hunt.breath75 = () => this.breath75Info();
      window.__breath75 = (v) => {
        if (v === 0 || v === 1 || v === true || v === false) BREATH75.on = v ? 1 : 0;
        return this.breath75Info();
      };
      window.__hunt.CHARGE89 = CHARGE89;
      window.__hunt.charge89 = () => ({ on: CHARGE89.on, state: this.state, ...(this.c89 || {}) });
      window.__hunt.TELL110 = TELL110;
      window.__hunt.TEMPER214 = TEMPER214;
      window.__hunt.BOAR216 = BOAR216;
      window.__hunt.boar216 = () => this.b216Info();
      window.__hunt.tell110 = () => ({ on: TELL110.on, state: this.state, t: +this.t.toFixed(2), splay: +(this.t110Sp || 0).toFixed(3), puffs: this.t110Puffs || 0, sounds: this.t110Snd || 0 });
      window.__hunt.TELL54 = TELL54;
      window.__hunt.tell54 = (on) => {
        if (on === true || on === false) TELL54.on = on;
        const o = this.t54;
        return { on: TELL54.on, state: this.state, t: +this.t.toFixed(2), enraged: !!this.enraged, slack: this.t54Slack || 0,
          pose: o ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(3)])) : null };
      };
    }
    if (WILD165.on) this.w165Pre(dt, hunter, ctx, ev);
    if (this.rageQueued && this.alive && RAGE_ENTRY.has(this.state) && this.noticed && hunter.state !== 'dead') { this.rageQueued = false; this.warn.visible = false; this.setState('rage'); }
    if (!this.fled && this.fleeRoll && this.raged && this.alive && this.noticed && hunter.state !== 'dead' && this.hp <= this.maxHp * FLEE.at && FLEE_ENTRY.has(this.state)) this.startFlee(hunter.pos, ctx.colliders);
    const S = this.state;
    const speedUp = this.enraged ? RAGE.tempo : 1;
    const tired = 1 + (WOUNDS.recoverMul - 1) * (this.hurtK || 0);
    const toHunter = hunter.pos.clone().sub(this.pos).setY(0);
    const dist = toHunter.length();
    const face = (target, rate) => {
      const d = wrap(angleTo(this.pos, target) - this.facing);
      this.facing += Math.sign(d) * Math.min(Math.abs(d), rate * dt);
    };
    this.kickCd = (this.kickCd || 0) - dt;
    this.scoopCd = (this.scoopCd || 0) - dt;
    this.b169Cd = Math.max(0, (this.b169Cd || 0) - dt);
    this.sinceStagger += dt;
    const behind = dist < 3.6 * BS && Math.abs(wrap(Math.atan2(toHunter.x, toHunter.z) - this.facing)) > 2.2 && hunter.state !== 'dead';
    let moveSpeed = 0;
    let kickPitch = 0, hindTuck = 0, tailUp = 0, deadLegs = null;
    let headDrop = 0, headTurn = 0, glow = this.enraged ? RAGE.restGlow : 0.35, rear = 0, gaitRate = 1;
    let legFRAdd = 0, legFLAdd = 0;
    let poseLegs = null, bodyPitch = 0, bodySink = 0, bodyRoll = 0, drift = null, swingK = 1;
    let lieT = 0, rollT = 0, tailSwish = 0, headRoll = 0, headNod = 0;
    if (this.weak) glow = 0.12 + 0.55 * Math.max(0, Math.sin(this.t * 7.3) * Math.sin(this.t * 2.9 + 1));
    if (S === 'wander' && this.foraging) {
      if (WILD165.on && this.act !== 'home165' && this.act !== 'watch165' && this.act !== 'wallow' && Math.hypot(this.pos.x - this.home.x, this.pos.z - this.home.z) > this.home.r + WILD165.stray) { this.w165Back = false; this.startAct('home165', [1, 1]); }
      const L = LIFE, A = this.act, rr = (r) => r[0] + Math.random() * (r[1] - r[0]);
      this.forageT += dt; this.actT += dt; this.wallowCdT -= dt;
      this.digK = Math.max(0, (this.digK || 0) - dt * 4);
      const goTo = (p, reach = 0.6, speed = L.walk) => {
        const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
        if (d < reach) return true;
        if (WILD165.on && A !== 'home165' && A !== 'wallow' && brook65At(this.pos.x + Math.sin(this.facing) * 1.6 * BS, this.pos.z + Math.cos(this.facing) * 1.6 * BS).depth > WILD165.waterMax && Math.abs(wrap(angleTo(this.pos, p) - this.facing)) < 0.6) return true;
        const dh = wrap((WILD165.on ? this.w165Steer(angleTo(this.pos, p), d, ctx.colliders) : angleTo(this.pos, p)) - this.facing);
        this.facing += Math.sign(dh) * Math.min(Math.abs(dh), L.turn * dt);
        moveSpeed = WILD165.on ? Math.max(0.15, speed * Math.min(1, d / 1.2 + 0.3) * clamp01(1.25 - Math.abs(dh) / 0.8)) : Math.abs(dh) < 0.6 ? speed * Math.min(1, d / 1.2 + 0.3) : 0.15;
        return false;
      };
      if (A === 'root') {
        if (!this.atSpot && this.actSpot && this.actT > 12) this.nextAct(hunter.pos);
        else if (!this.atSpot && this.actSpot && !goTo(this.actSpot, 0.7)) {
          headDrop = 0.24 + Math.sin(this.forageT * 1.4) * 0.04;
        } else {
          if (!this.atSpot) { this.atSpot = true; this.actT = 0; this.forageHeading = this.facing; this.forageStep = 0; this.forageWait = 2 + Math.random() * 2; this.rootAnchor = this.pos.clone(); }
          this.forageWait -= dt;
          if (this.forageWait <= 0 && this.forageStep <= 0) {
            const off = Math.hypot(this.pos.x - this.rootAnchor.x, this.pos.z - this.rootAnchor.z);
            this.forageHeading = off > 1.4 ? angleTo(this.pos, this.rootAnchor) : wrap(this.forageHeading + (Math.random() - 0.5) * 1.2);
            this.forageStep = 0.9 + Math.random() * 0.8; this.forageWait = 3.5 + Math.random() * 3;
          }
          const want = this.forageHeading + 0.2 * Math.sin(this.forageT * 0.45);
          const dh = wrap(want - this.facing);
          this.facing += Math.sign(dh) * Math.min(Math.abs(dh), 0.5 * dt);
          if (this.forageStep > 0) { this.forageStep -= dt; if (Math.abs(dh) < 0.5) moveSpeed = 0.4; }
          headDrop = L.rootDrop + Math.sin(this.forageT * L.rootBob[0]) * L.rootBob[1] + Math.max(0, Math.sin(this.forageT * L.rootPush[0])) * L.rootPush[1] + 0.07 * this.digK;
          headTurn = Math.sin(this.forageT * 0.8) * 0.12 + this.flickSide * 0.12 * this.digK;
          bodyPitch = 0.04; bodySink = 0.02;
          this.dirtT -= dt;
          if (this.dirtT <= 0) {
            this.dirtT = rr(L.dirtEvery); this.dirtN++; this.digK = 1; this.flickSide = Math.random() < 0.5 ? -1 : 1;
            const sn = this.snoutGround(0.8), f = this.forwardVec();
            const toss = new THREE.Vector3(Math.cos(this.facing) * this.flickSide, 0.6, -Math.sin(this.facing) * this.flickSide).addScaledVector(f, 0.5);
            this.fx.particles.burst('clod', sn, L.dirt.clod, { speed: 1.6, up: 1.6, spread: 0.4, dir: toss });
            this.fx.particles.burst('dust', sn, L.dirt.dust, { speed: 0.6, up: 0.5, spread: 0.5, size: 0.45 });
            if (this.dirtN % L.patchEvery === 0) this.fx.scars?.spawn(sn, this.facing + (Math.random() - 0.5) * 1.2, L.patch[0], L.patch[1], L.patch[2]);
          }
          this.snuffleT -= dt;
          if (this.snuffleT <= 0) { this.snuffleT = rr(L.snuffleEvery); if (ctx.sfx.snuffle) ctx.sfx.snuffle(1); }
          if (this.actT > this.actLen) this.nextAct(hunter.pos);
        }
      } else if (A === 'graze') {
        if (this.pauseT > 0) {
          this.pauseT -= dt;
          this.nibbleT -= dt;
          if (this.nibbleT <= 0) { this.nibbleT = rr(L.nibbleEvery); this.digK = 1; if (Math.random() < 0.3 && ctx.sfx.snuffle) ctx.sfx.snuffle(0.5); }
          headDrop = L.grazeDrop + 0.09 * this.digK; headTurn = Math.sin(this.forageT * 0.6) * 0.18;
          if (this.actT > this.actLen) this.nextAct(hunter.pos);
        } else {
          if (!this.grazeTarget) this.grazeTarget = this.pickGraze(hunter.pos);
          this.grazeWalkT = (this.grazeWalkT || 0) + dt;
          if (goTo(this.grazeTarget, 0.6) || this.grazeWalkT > 8) { this.grazeTarget = null; this.grazeWalkT = 0; this.pauseT = rr(L.grazePause); }
          headDrop = L.grazeDrop - 0.1 + Math.sin(this.forageT * 3.1) * 0.03;
          headTurn = Math.sin(this.forageT * 0.9) * 0.1;
        }
      } else if (A === 'wallow') {
        const W = L.wallow, crossed = (at) => this.wT - dt < at && this.wT >= at;
        this.wT += dt;
        const bodyAt = () => this.pos.clone().setY(heightAt(this.pos.x, this.pos.z) + 0.15);
        const splash = (k, side) => {
          const p = bodyAt(), sideV = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(side || 0);
          p.addScaledVector(sideV, 0.5 * BS);
          this.fx.particles.burst('mud', p, Math.round(W.splash.mud * k), { speed: 2.2, up: 2.4, spread: 1, dir: sideV.clone().setY(0.4) });
          this.fx.particles.burst('clod', p, Math.round(W.splash.clod * k), { speed: 1.8, up: 2, spread: 0.8, dir: sideV.clone().setY(0.4) });
        };
        if (this.wPhase === 'go') {
          headDrop = 0.26 + Math.sin(this.forageT * 1.4) * 0.04;
          if (goTo(this.actSpot, W.reach)) { this.wPhase = 'down'; this.wT = 0; }
          else if (this.actT > 25) this.startAct('idle');
        } else if (this.wPhase === 'down') {
          lieT = 1; headDrop = 0.3;
          if (crossed(0.55)) { if (ctx.sfx.mudSlosh) ctx.sfx.mudSlosh(0.6); splash(0.4, 0); }
          if (this.wT >= W.down) { this.wPhase = 'roll'; this.wT = 0; this.rollSide = Math.random() < 0.5 ? -1 : 1; }
        } else if (this.wPhase === 'roll') {
          const u = clamp01(this.wT / W.roll);
          const rs = Math.sin(Math.PI * u);
          lieT = 1; rollT = this.rollSide * rs;
          headTurn = this.rollSide * 0.4 * rs; headDrop = 0.15;
          tailSwish = Math.sin(this.wT * 9) * 0.4 * rs;
          if (crossed(W.roll * 0.42)) { if (ctx.sfx.mudSlosh) ctx.sfx.mudSlosh(1); splash(1, -this.rollSide); this.mudT = W.muddy; this.wallowed = true; }
          if (crossed(W.roll * 0.9)) { if (ctx.sfx.mudSlosh) ctx.sfx.mudSlosh(0.5); splash(0.35, this.rollSide); }
          if (u >= 1) {
            this.rollsLeft--; this.wT = 0;
            if (this.rollsLeft > 0) this.rollSide = -this.rollSide;
            else { this.wPhase = 'soak'; this.soakLen = rr(W.soak); }
          }
        } else if (this.wPhase === 'soak') {
          lieT = 1; rollT = 0.14 * Math.sin(this.wT * 1.3);
          headDrop = 0.22 + Math.sin(this.wT * 0.9) * 0.05; headTurn = Math.sin(this.wT * 0.7) * 0.2;
          if (crossed(this.soakLen * 0.5) && ctx.sfx.mudSlosh) ctx.sfx.mudSlosh(0.35);
          if (this.wT >= this.soakLen) { this.wPhase = 'up'; this.wT = 0; }
        } else if (this.wPhase === 'up') {
          headDrop = 0.05;
          if (crossed(0.1)) { if (ctx.sfx.mudSlosh) ctx.sfx.mudSlosh(0.5); splash(0.3, 0); }
          if (this.wT >= W.up) {
            const c = LAYOUT.clearing, w = this.actSpot, dx = c.x - w.x, dz = c.z - w.z, l = Math.hypot(dx, dz) || 1;
            this.outTo = new THREE.Vector3(w.x + dx / l * 4.6, 0, w.z + dz / l * 4.6);
            this.wPhase = 'out'; this.wT = 0; this.wallowCdT = L.wallowCd;
          }
        } else if (this.wPhase === 'out') {
          headDrop = 0.15;
          if (goTo(this.outTo, 0.7) || this.wT > 10) this.startAct('shake');
        }
      } else if (A === 'shake') {
        const K = L.shake, u = clamp01(this.actT / K.len), env = Math.sin(Math.PI * u);
        poseLegs = [-0.12 * env, -0.12 * env, 0.1 * env, 0.1 * env];
        bodyRoll = Math.sin(this.actT * K.hz) * K.roll * env;
        headTurn = Math.sin(this.actT * K.hz + 0.6) * K.head * env; headDrop = 0.1;
        tailSwish = Math.sin(this.actT * K.hz * 1.3) * 0.5 * env;
        if (!this.shook && this.actT > 0.08) { this.shook = true; if (ctx.sfx.shakeOff) ctx.sfx.shakeOff(this.mud > 0.3 ? 1 : 0); else if (ctx.sfx.headShake) ctx.sfx.headShake(); }
        if (env > 0.4 && Math.floor((this.actT - dt) * 10) !== Math.floor(this.actT * 10)) {
          const top = this.pos.clone().addScaledVector(this.forwardVec(), (Math.random() - 0.4) * 1.2 * BS).setY(this.pos.y + 1.2 * BS);
          if (this.mud > 0.3) this.fx.particles.burst('mud', top, K.mud, { speed: 2.6, up: 0.8, spread: 1.4 });
          else { this.fx.particles.burst('dust', top, K.dust, { speed: 1.4, up: 0.3, spread: 1.2, size: 0.7 }); this.fx.particles.burst('hair', top, 1, { speed: 1.6, up: 0.8, spread: 1 }); }
        }
        if (u >= 1) this.nextAct(hunter.pos);
      } else if (A === 'listen') {
        const W = WILD165;
        this.w165LookT -= dt;
        if (this.w165LookT <= 0) { this.w165LookT = 1.4 + Math.random() * 1.8; this.w165Look = (Math.random() < 0.5 ? -1 : 1) * W.listenTurn * (0.45 + 0.55 * Math.random()); }
        const up = smooth01(this.actT / 0.5) * (1 - smooth01((this.actT - this.actLen + 0.6) / 0.6));
        headDrop = W.listenHead * up + 0.06 * (1 - up); headTurn = this.w165Look * up; bodySink = -0.015 * up; tailUp = 0.1 * up;
        if (this.actT > this.actLen) this.nextAct(hunter.pos);
      } else if (A === 'trot') {
        const W = WILD165;
        if (!this.grazeTarget) { this.grazeTarget = this.w165Pick(hunter.pos, W.trotMin, Math.max(W.trotMin + 1, this.home.r * 1.5), false); this.w165Spd = L.walk; }
        this.w165Spd = Math.min(W.trotSpeed, (this.w165Spd || 0) + W.trotAccel * dt);
        const left = Math.hypot(this.grazeTarget.x - this.pos.x, this.grazeTarget.z - this.pos.z);
        if (goTo(this.grazeTarget, 0.9, Math.min(this.w165Spd, 0.5 + left * 0.75)) || this.actT > W.trotMax) { this.grazeTarget = null; this.startAct('listen', W.len.listen); }
        headDrop = 0.05 + Math.sin(this.forageT * 5.2) * 0.02; headTurn = Math.sin(this.forageT * 0.7) * 0.06; tailUp = 0.25;
      } else if (A === 'watch165') {
        const W = WILD165, up = easeOut(clamp01(this.actT / 0.3));
        const rel = wrap(angleTo(this.pos, hunter.pos) - this.facing);
        headTurn = Math.max(-LIFE.alert.headTurn, Math.min(LIFE.alert.headTurn, rel)) * up;
        if (Math.abs(rel) > W.alertFace && this.actT > 0.3) this.facing += Math.sign(rel) * Math.min(Math.abs(rel) - W.alertFace, LIFE.alert.turn * dt);
        headDrop = LIFE.alert.headUp * up; bodySink = -0.03 * up; tailUp = 0.3 * up;
        if (!this.w165Snort && this.actT > 0.5) {
          this.w165Snort = true; ctx.sfx.snort();
          this.fx.particles.burst('breath', this.snoutGround(0.5).setY(this.pos.y + 0.6 * BS), 3, { speed: 0.9, up: 0.2, spread: 0.2, dir: this.forwardVec().setY(-0.3) });
        }
        if (this.actT > this.actLen) this.startAct('home165', [1, 1]);
      } else if (A === 'home165') {
        const W = WILD165, H = this.home;
        if (!this.grazeTarget) this.grazeTarget = this.w165HomePoint();
        const there = goTo(this.grazeTarget, 1.0, W.returnSpeed);
        headDrop = 0.1 + Math.sin(this.forageT * 3.1) * 0.03; headTurn = Math.sin(this.forageT * 0.5) * 0.12;
        if (there || (this.actT > W.returnMax && Math.hypot(this.pos.x - H.x, this.pos.z - H.z) < H.r)) { this.grazeTarget = null; this.w165Back = false; this.aware = 0; this.startAct('listen', W.len.listen); }
      } else {
        headDrop = 0.08 + Math.sin(this.forageT * 0.5) * 0.04;
        headTurn = Math.sin(this.forageT * 0.55) * 0.45;
        if (this.actT > this.actLen) this.nextAct(hunter.pos);
      }
      this.flickT -= dt; this.flickAge += dt;
      if (this.flickT <= 0) { this.flickT = rr(L.flickEvery); this.flickAge = 0; this.flickKind = Math.random() < 0.6 ? 'tail' : 'head'; }
      if (this.flickKind === 'tail') tailSwish += Math.sin(this.flickAge * 22) * 0.55 * Math.max(0, 1 - this.flickAge / 0.6);
      else if (this.flickKind === 'head') headRoll = Math.sin(this.flickAge * 26) * 0.14 * Math.max(0, 1 - this.flickAge / 0.4);
      this.gruntT -= dt;
      if (this.gruntT <= 0) { this.gruntT = rr(L.gruntEvery); if (ctx.sfx.lowGrunt) ctx.sfx.lowGrunt(1); }
      if (WILD165.on) {
        const dv = moveSpeed - (this.w165V || 0);
        this.w165V = (this.w165V || 0) + Math.max(-WILD165.decel * dt, Math.min(WILD165.accel * dt, dv));
        moveSpeed = this.w165V;
      }
      if (WILD165.on) this.w165Sense(dt, hunter, dist, toHunter);
      else {
        const look = (L.sense.look[this.act] ?? 1) * (1 - 0.5 * this.lieK);
        this.aware = clamp01(this.aware + (this.senseGain(hunter, dist, toHunter, look) * (this.r98?.on ? REMATCH98.wary : 1) - L.sense.forget) * dt);
        if (hunter.state !== 'dead' && !this.lifeDeaf && dist < L.sense.bumpR) this.notice();
        else if (this.aware >= L.sense.alertAt) this.setState('alert');
      }
    } else if (S === 'alert') {
      const L = LIFE, AL = L.alert;
      if (this.t - dt <= 1e-6) { this.alertLen = AL.min[0] + Math.random() * (AL.min[1] - AL.min[0]); this.sniffT = 0.3; this.sniffAge = 9; }
      const up = easeOut(clamp01(this.t / 0.3));
      const rel = wrap(angleTo(this.pos, hunter.pos) - this.facing);
      headTurn = Math.max(-AL.headTurn, Math.min(AL.headTurn, rel)) * up;
      const over = Math.abs(rel) - (WILD165.on ? WILD165.alertFace : AL.headTurn * 0.7);
      if (over > 0 && this.t > 0.35) this.facing += Math.sign(rel) * Math.min(over, AL.turn * dt);
      headDrop = AL.headUp * up; bodySink = -0.03 * up; tailUp = 0.2 * up;
      if (WILD165.on) {
        this.w165V = Math.max(0, (this.w165V || 0) - WILD165.decel * dt); moveSpeed = this.w165V;
        if (this.t - dt < 0.12 && this.t >= 0.12) {
          ctx.sfx.snort();
          this.fx.particles.burst('breath', this.snoutGround(0.5).setY(this.pos.y + 0.6 * BS), 3, { speed: 0.9, up: 0.2, spread: 0.2, dir: this.forwardVec().setY(-0.3) });
        }
      }
      this.sniffT -= dt; this.sniffAge += dt;
      if (this.sniffT <= 0) {
        this.sniffT = AL.sniffEvery * (0.8 + Math.random() * 0.5); this.sniffAge = 0;
        if (ctx.sfx.sniff) ctx.sfx.sniff(1);
      }
      if (this.sniffAge < 0.3) headNod = Math.sin(this.sniffAge * AL.sniffBob[0] * 2 * Math.PI) * AL.sniffBob[1];
      const sp = hunter.speed || 0;
      const away = dist > 1e-3 && hunter.vel ? (hunter.vel.x * toHunter.x + hunter.vel.z * toHunter.z) / dist : 0;
      const quiet = hunter.state === 'move' && (sp < L.sense.stillSpeed || away > 0.5);
      if (!WILD165.on) {
        const g = this.senseGain(hunter, dist, toHunter, L.sense.look.alert * up, AL.hearMul);
        this.aware = clamp01(this.aware + (g - L.sense.forget - (quiet ? AL.relax : 0)) * dt);
      }
      const relax = () => {
        this.setState('wander'); this.foraging = true; this.startAct('idle', [1.5, 2.5]);
        if (ctx.sfx.lowGrunt) ctx.sfx.lowGrunt(0.8);
        this.fx.particles.burst('breath', this.snoutGround(0.5).setY(this.pos.y + 0.6 * BS), 2, { speed: 0.6, up: 0.2, spread: 0.2, dir: this.forwardVec().setY(-0.3) });
      };
      if (WILD165.on) {
        const r = this.w165Alert(dt, hunter, dist, toHunter);
        if (r === 'engage') this.notice();
        else if (r === 'relax') { relax(); this.aware = 0; }
      } else if (hunter.state !== 'dead' && !this.lifeDeaf && dist < L.sense.bumpR) this.notice();
      else if (this.t >= this.alertLen && this.aware >= 1) this.notice();
      else if (this.t >= this.alertLen && this.aware <= AL.relaxAt) relax();
      else if (this.t >= AL.max) { if (this.aware >= AL.giveUp) this.notice(); else relax(); }
    } else if (S === 'wander') {
      if (!this.wanderTarget || this.pos.distanceTo(this.wanderTarget) < 1.5 || this.t > 7) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 12;
        this.wanderTarget = LAYOUT.clearing.clone().add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
        this.t = 0;
      }
      if (this.t > 1.2) { face(this.wanderTarget, 1.2); moveSpeed = 1.4; }
      headDrop = 0.35 + Math.sin(this.t * 1.3) * 0.1;
      if (dist < NOTICE_R && hunter.state !== 'dead') this.notice();
    } else if (S === 'roar') {
      face(hunter.pos, 3);
      rear = Math.sin(Math.PI * clamp01(this.t / 1.3));
      headDrop = -0.5 * rear;
      glow = 0.4 + rear * 1.5;
      if (this.t > 0.05 && !this.roared) { this.roared = true; ctx.sfx.roar(1.2, 1); ev.push({ type: 'roar' }); }
      if (this.t > 1.4) { this.roared = false; this.setState('stalk'); this.stalkTime = 0.8 + Math.random(); }
    } else if (S === 'stalk' && BOAR216.on && hunter.pos.z >= LAYOUT.forestStartZ - 2 && this.b216Step(dt, hunter, ctx)) {
      moveSpeed = this.b216Mv * (this.enraged ? RAGE.move : 1);
      this.vel.set(0, 0, 0);
      headDrop = 0.12;
    } else if (S === 'stalk') {
      if (hunter.pos.z < LAYOUT.forestStartZ - 2) { if (WILD165.on) this.w165GiveUp(); else { this.noticed = false; this.setState('wander'); this.wanderTarget = LAYOUT.clearing.clone(); } }
      face(hunter.pos, 2.4 * speedUp);
      const side = new THREE.Vector3(toHunter.z, 0, -toHunter.x).normalize();
      if (dist > 9) moveSpeed = 3.2; else if (dist < 5 * BS) moveSpeed = -1.2;
      const moveK = this.enraged ? RAGE.move : 1;
      moveSpeed *= moveK;
      this.vel.copy(side).multiplyScalar(1.3 * moveK * Math.sin(this.t * 0.9));
      headDrop = 0.15;
      const relA = wrap(Math.atan2(toHunter.x, toHunter.z) - this.facing), absA = Math.abs(relA);
      const scoopOk = dist < RAGE.scoopReach * BS && absA > RAGE.scoopSide[0] && absA < RAGE.scoopSide[1] && !(this.scoopCd > 0);
      const early = !this.scoopRolled && this.t > 0.12, decide = this.t > this.stalkTime * tired / speedUp;
      if (early) this.scoopRolled = true;
      if (this.state === 'stalk' && behind && this.t > 0.25 && !(this.kickCd > 0)) this.setState('kickTell');
      else if ((early || decide) && hunter.state !== 'dead' && scoopOk && !(this.b169Wait > 0) && Math.random() < (this.enraged ? RAGE.scoopChance : RAGE.scoopCalm)) {
        this.sweepStreak = 0; this.scoopSide = Math.sign(relA) || 1; this.setState('scoopTell');
      } else if (this.t > this.stalkTime * tired / speedUp && hunter.state !== 'dead') {
        if (dist < 4.2 * BS) {
          const roomBehind = !ctx.colliders.some((c) => Math.hypot(c.x - (this.pos.x - Math.sin(this.facing) * 3), c.z - (this.pos.z - Math.cos(this.facing) * 3)) < c.r + 1.2 * BS);
          const B9 = BACK169, waited = B9.on ? this.b169Wait || 0 : 0;
          const wantGore = waited > 0 || (this.sweepStreak || 0) >= 2 || Math.random() < (this.enraged ? 0.45 : 0.25);
          const backOk = !B9.on || (!(this.b169Cd > 0) && !(B9.needAttack && this.b169Need));
          const cutOut = B9.on && B9.noSwing && (hunter.state === 'swing' ? waited < B9.waitMax : hunter.state === 'charge' && (hunter.charge || 0) >= B9.holdAt && waited < B9.wait);
          if (roomBehind && wantGore && backOk && this.sinceStagger > 0.6) {
            if (cutOut) this.b169Wait = waited + Math.max(dt, 1e-3);
            else {
              this.sweepStreak = 0;
              if (B9.on) { this.b169Cd = this.enraged ? B9.cdRage : B9.cd; this.b169Need = true; }
              this.setState('backstep'); ctx.sfx.hoofScrape();
            }
          } else { this.sweepStreak = (this.sweepStreak || 0) + 1; this.setState('sweepTell'); }
        } else if (WILD165.on && this.w165NoRush) this.t = 0;
        else if (dist < 22) { this.sweepStreak = 0; if (this.r98) { this.r98.second = false; this.r98.feintDone = false; this.r98.seq = (this.r98.seq || 0) + 1; } this.setState('chargeTell'); }
        else this.t = 0;
      }
    } else if (S === 'chargeTell') {
      const T = this.tellLen();
      const k = clamp01(this.t / T);
      if (this.t < T - 0.3) { face(hunter.pos, 3.5); this.chargeLen = Math.max(10, Math.min(22, dist + 5)); }
      const R = RUSH, down = easeOut(clamp01(this.t / 0.3));
      glow = 0.7 + 3.3 * Math.pow(k, 1.3) + Math.sin(this.t * (14 + k * 20)) * (0.25 + 0.9 * k) * k;
      if (this.t - dt < 0.02 && this.t >= 0.02 && ctx.sfx.growl) ctx.sfx.growl(T, R.growl);
      const sc = T / 1.15, back = this.forwardVec().negate();
      let paw = 0, rakePulse = 0;
      for (const share of R.rakes) {
        const u = (this.t - share * T) / sc;
        if (u > -0.18 && u < 0) paw += -R.rakeLift * smooth01((u + 0.18) / 0.18);
        else if (u >= 0 && u < 0.08) paw += -R.rakeLift + (R.rakeLift + R.rakeBack) * smooth01(u / 0.08);
        else if (u >= 0.08 && u < 0.22) paw += R.rakeBack * (1 - smooth01((u - 0.08) / 0.14));
        if (u > -0.1 && u < 0.2) rakePulse = Math.max(rakePulse, Math.sin(Math.PI * (u + 0.1) / 0.3));
        if (this.t - dt < share * T && this.t >= share * T) {
          ctx.sfx.hoofScrape();
          const hoof = this.legWorld('LegFR');
          const throwDir = back.clone().setY(0.35);
          this.fx.particles.burst('dust', hoof, R.rakeDust, { speed: 1.8, up: 1.2, spread: 0.7, dir: throwDir });
          this.fx.particles.burst('clod', hoof, R.rakeClods, { speed: 3.2, up: 2.6, spread: 0.5, dir: throwDir });
          this.fx.scars?.spawn(hoof.clone().addScaledVector(back, 0.25), this.facing, 0.5, 0.22, R.scarLife);
          if (CHARGE89.on) {
            const C9 = CHARGE89;
            this.fx.particles.burst('turf', hoof, C9.rakeTurf, { speed: 2.6, up: 2.2, spread: 0.5, dir: throwDir });
            const sx = Math.cos(this.facing), sz = -Math.sin(this.facing);
            const ss = (hoof.x - this.pos.x) * sx + (hoof.z - this.pos.z) * sz >= 0 ? 1 : -1;
            hoof.addScaledVector(back, 0.8 * BS); hoof.x += sx * ss * 0.75 * BS; hoof.z += sz * ss * 0.75 * BS;
            hoof.y = heightAt(hoof.x, hoof.z) + 0.15;
            this.fx.particles.burst('wake', hoof, C9.rakeWake, { speed: 1.1, up: 0.35, spread: 0.9, dir: throwDir });
          }
        }
      }
      if (CHARGE89.on) tailUp = Math.max(tailUp, CHARGE89.tail * down);
      this.pawLeg = paw;
      headDrop = 0.55 * down + 0.08 * rakePulse;
      bodySink = R.crouch * down; bodyPitch = R.pitch * down; bodyRoll = -0.035 * rakePulse;
      for (const share of R.snorts) {
        if (this.t - dt < share * T && this.t >= share * T) {
          ctx.sfx.snort();
          const f = this.forwardVec();
          const snout = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(f, 0.75 * BS);
          snout.y = Math.max(snout.y - 0.25 * BS, heightAt(snout.x, snout.z) + 0.2);
          this.fx.particles.burst('snort', snout, R.snortPuffs, { speed: 1.1, up: 0.15, spread: 0.25, dir: f.clone().setY(-0.35) });
        }
      }
      this.warn.visible = true;
      this.warn.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z);
      this.warn.rotation.y = this.facing;
      this.warn.scale.set(2.2 * BS, 1, this.chargeLength());
      this.warn.userData.conform?.(heightAt);
      this.warn.material.opacity = 0.05 + k * 0.22 + (this.t > T - 0.3 ? Math.sin(this.t * 40) * 0.08 + 0.1 : 0);
      const prog = this.t / (T * WARN_IGNITE), prevProg = (this.t - dt) / (T * WARN_IGNITE);
      this.warn.userData.setProgress?.(prog);
      for (const at of [0.35, 0.75]) {
        if (prevProg < at && prog >= at) {
          const p = this.pos.clone().addScaledVector(this.forwardVec(), this.chargeLength() * at);
          p.y = heightAt(p.x, p.z) + 0.1;
          this.fx.particles.burst('dust', p, 3, { speed: 0.8, up: 0.8, spread: 0.8, size: 0.8 });
          this.fx.particles.burst('ember', p, 3, { speed: 0.6, up: 1.4, spread: 0.8 });
        }
      }
      const r98 = this.r98;
      const feint = this.t >= T && r98?.on && !this.lastStand && !r98.second && !r98.feintDone && hunter.state !== 'dead'
        && (r98.seq === 2 || (r98.seq > 2 && Math.random() < REMATCH98.feint.chance));
      if (feint) {
        r98.feintDone = true; r98.feints++;
        this.setState('feint98');
        ev.push({ type: 'rematch98', kind: 'feint', n: r98.feints });
      } else if (this.t >= T) {
        if (r98) r98.charges++;
        this.setState('charging'); this.chargeStart = this.pos.clone(); ctx.sfx.roar(0.5, 1.3);
        for (const leg of ['LegBL', 'LegBR']) {
          const p = this.legWorld(leg);
          this.fx.particles.burst('dust', p, Math.ceil(R.launchDust / 2), { speed: 2.4, up: 1, spread: 0.8, dir: back.clone().setY(0.25) });
          this.fx.particles.burst('clod', p, 3, { speed: 4, up: 2.4, spread: 0.5, dir: back.clone().setY(0.3) });
        }
        if (ctx.sfx.hoofPound) ctx.sfx.hoofPound(1.2);
      }
    } else if (S === 'feint98') {
      const F = REMATCH98.feint, T = F.lurch + F.hold, t = this.t, tp = t - dt;
      if (t < F.lurch) { moveSpeed = F.lurchSpeed * Math.sin(Math.PI * Math.min(1, t / F.lurch) * 0.5 + Math.PI * 0.5); gaitRate = 1.6; }
      else face(hunter.pos, 3.2);
      if (tp < 0.01 && t >= 0.01) {
        if (ctx.sfx.hoofPound) ctx.sfx.hoofPound(1);
        for (const leg of ['LegBL', 'LegBR']) this.fx.particles.burst('dust', this.legWorld(leg), 3, { speed: 2, up: 0.9, spread: 0.8 });
      }
      if (tp < F.lurch && t >= F.lurch) {
        ctx.sfx.hoofScrape(); ctx.sfx.snort();
        const f = this.forwardVec(), spray = f.clone().setY(0.4);
        for (const leg of ['LegFL', 'LegFR']) {
          const p = this.legWorld(leg);
          this.fx.particles.burst('dust', p, 5, { speed: 2.4, up: 1, spread: 0.8, dir: spray });
          this.fx.particles.burst('clod', p, 3, { speed: 3, up: 2, spread: 0.5, dir: spray });
          this.fx.scars?.spawn(p, this.facing, 0.6, 0.26, RUSH.scarLife);
        }
        const snout = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(f, 0.75 * BS);
        snout.y = Math.max(snout.y - 0.25 * BS, heightAt(snout.x, snout.z) + 0.2);
        this.fx.particles.burst('snort', snout, RUSH.snortPuffs, { speed: 1.3, up: 0.15, spread: 0.3, dir: f.setY(-0.3) });
      }
      const stop = clamp01((t - F.lurch) / 0.2);
      headDrop = 0.55 - 0.3 * Math.sin(Math.PI * stop) * (t > F.lurch ? 1 : 0);
      bodyPitch = t < F.lurch ? 0.08 : -RUSH.skidPitch * 0.6 * (1 - stop); bodySink = RUSH.crouch * 0.8;
      glow = 3 + Math.sin(t * 30) * 0.8;
      if (CHARGE89.on) tailUp = CHARGE89.tail;
      if (t >= F.lurch) this.chargeLen = Math.max(10, Math.min(22, dist + 5));
      this.warn.visible = true;
      this.warn.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z);
      this.warn.rotation.y = this.facing;
      this.warn.scale.set(2.2 * BS, 1, this.chargeLength());
      this.warn.userData.conform?.(heightAt);
      this.warn.material.opacity = t < F.lurch ? 0.3 : 0.12 + 0.12 * (0.5 + 0.5 * Math.sin(t * 26)) + 0.14 * clamp01((t - T + 0.2) / 0.2);
      if (t >= T) {
        this.setState('chargeTell'); this.t = this.tellLen();
      }
    } else if (S === 'charging') {
      const R = RUSH;
      moveSpeed = 15 * (this.enraged ? 1.1 : 1);
      gaitRate = 2.2;
      headDrop = 0.55 + Math.sin(this.gait * 2) * 0.02; glow = 4;
      bodyPitch = 0.05;
      this.warn.material.opacity = Math.max(0, this.warn.material.opacity - dt * 1.5);
      const f = this.forwardVec();
      if (!this.gaitGeo) {
        const n0 = Math.floor((this.t - dt) * R.stepHz), n1 = Math.floor(this.t * R.stepHz);
        if (n0 !== n1) this.rushStep(['LegBL', 'LegFR', 'LegBR', 'LegFL'][((n1 % 4) + 4) % 4], 1, ctx, ev);
      }
      if (CHARGE89.on) { tailUp = CHARGE89.tail; this.charge89Run(hunter, ctx, ev); }
      const nose = this.pos.clone().addScaledVector(f, 1.4 * BS);
      if (!this.attackHit && nose.distanceTo(hunter.pos) < 1.1 * BS + 0.4) {
        if (hunter.hurt(this.dmg214(28), this.pos, true)) { this.attackHit = true; ev.push({ type: 'hitPlayer', dmg: this.dmg214(28), heavy: true, rush: true, dir: f.clone() }); }
      }
      const travelled = this.pos.distanceTo(this.chargeStart);
      const blocked = ctx.colliders.some((c) => Math.hypot(c.x - nose.x, c.z - nose.z) < c.r + (c.thin ? 0.2 : 0.1));
      const out169 = WILD165.on && WILD165.leashOut && !!this.home && this.w165Bd > this.home.leash + WILD165.leashSkid
        && f.x * (this.pos.x - this.home.x) + f.z * (this.pos.z - this.home.z) > 0;
      if (travelled > this.chargeLength() || blocked || out169 || this.t > 2.2) {
        this.setState('skid');
        this.warn.visible = false;
        if (blocked) {
          this.b216Crash(nose.x, nose.z, ctx.colliders);
          ctx.sfx.impact(); if (ctx.sfx.crash) ctx.sfx.crash();
          ev.push({ type: 'shake', amount: 0.5 }, { type: 'treeCrash' }, { type: 'rushCrash', pos: nose.clone(), dir: f.clone() });
          this.setState('stagger');
        } else { this.b216Miss(); if (ctx.sfx.skid) ctx.sfx.skid(0.6); }
      }
    } else if (S === 'skid') {
      const R = RUSH, f = this.forwardVec();
      moveSpeed = 15 * Math.exp(-this.t * 5);
      const brake = Math.exp(-this.t * 3);
      gaitRate = 0.1; swingK = 0;
      headDrop = 0.15 - 0.25 * Math.sin(Math.PI * clamp01(this.t / 0.6)); glow = 2 - this.t;
      bodyPitch = -R.skidPitch * brake; bodySink = 0.05 * brake;
      poseLegs = [-0.5 * brake, -0.45 * brake, -0.4 * brake, -0.35 * brake];
      const n0 = Math.floor((this.t - dt) * 15), n1 = Math.floor(this.t * 15);
      if (n0 !== n1 && moveSpeed > 1.2) {
        for (const leg of ['LegFL', 'LegFR']) {
          const p = this.legWorld(leg);
          this.fx.particles.burst('dust', p, R.skidDust, { speed: 1.4 + moveSpeed * 0.12, up: 0.7, spread: 0.6, dir: f.clone().setY(0.2) });
          this.fx.particles.burst('clod', p, R.skidClods, { speed: 1 + moveSpeed * 0.18, up: 1.6, spread: 0.4, dir: f.clone().setY(0.25) });
          if (n1 % 2 === 0) this.fx.scars?.spawn(p.clone().addScaledVector(f, -moveSpeed / 15), this.facing, Math.max(0.35, moveSpeed / 7.5 + 0.1), 0.26, R.scarLife);
        }
      }
      const C9 = CHARGE89;
      if (C9.on && this.t - dt < C9.stopAt && this.t >= C9.stopAt) {
        const spray = f.clone().setY(0.45);
        for (const leg of ['LegFL', 'LegFR']) {
          const p = this.legWorld(leg);
          this.fx.particles.burst('dust', p, C9.stopDust, { speed: 3, up: 1.1, spread: 0.9, size: 1.5, dir: spray });
          this.fx.particles.burst('clod', p, C9.stopClods, { speed: 3.6, up: 2.4, spread: 0.6, dir: spray });
          this.fx.particles.burst('turf', p, C9.stopTurf, { speed: 3, up: 2.6, spread: 0.6, dir: spray });
          this.fx.scars?.spawn(p.addScaledVector(f, -0.45), this.facing, 1.1, 0.34, R.scarLife * 1.3);
        }
        const c = this.pos.clone().addScaledVector(f, 1.2 * BS); c.y = heightAt(c.x, c.z) + 0.2;
        this.fx.particles.burst('wake', c, 4, { speed: 1.6, up: 0.4, spread: 1.2, dir: spray });
        if (this.c89) this.c89.stops++;
      }
      if (this.t > 0.6) {
        const r98 = this.r98, D = REMATCH98.double;
        const dbl = r98?.on && !r98.second && !this.lastStand && hunter.state !== 'dead' && hunter.state !== 'down' && hunter.state !== 'tech' && dist > D.minDist && dist < D.maxDist
          && (r98.seq === 1 || (r98.seq > 2 && Math.random() < D.chance));
        if (dbl) {
          r98.second = true; r98.doubles++; r98.feintDone = true;
          ctx.sfx.snort();
          this.setState('chargeTell');
          ev.push({ type: 'rematch98', kind: 'double', n: r98.doubles });
        } else {
          if (r98) r98.tired = !!r98.second;
          this.dazeSide = Math.random() < 0.5 ? -1 : 1; this.setState('recover');
        }
      }
    } else if (S === 'recover') {
      const R = RUSH, dz = 1 - clamp01(this.t / R.dazeTime);
      headTurn = Math.sin(this.t * 15) * R.dazeShake * dz;
      headDrop = 0.25 + 0.1 * dz;
      bodyRoll = Math.sin(this.t * 5.5) * R.dazeRoll * dz;
      if (this.t < 0.45) {
        const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing));
        drift = side.multiplyScalar(R.dazeDrift * Math.sin(Math.PI * this.t / 0.45) * (this.dazeSide || 1));
      }
      if (dz > 0) poseLegs = [0.12 * Math.sin(this.t * 5.5) * dz, -0.12 * Math.sin(this.t * 5.5) * dz, 0, 0];
      if (this.t - dt < 0.12 && this.t >= 0.12 && ctx.sfx.headShake) ctx.sfx.headShake();
      if (this.t - dt < 0.25 && this.t >= 0.25 || this.t - dt < 0.6 && this.t >= 0.6) {
        const head = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(this.forwardVec(), 0.4 * BS);
        this.fx.particles.burst('dust', head, 3, { speed: 1.6, up: 0.4, spread: 0.8, size: 0.6 });
      }
      if (this.t > 0.6) face(hunter.pos, 1.2);
      glow = 0.3;
      if (this.t > 1.6 * tired / speedUp * (this.r98?.tired ? REMATCH98.double.recoverMul : 1)) {
        if (this.r98) { this.r98.tired = false; this.r98.second = false; }
        this.setState('stalk'); this.stalkTime = 0.5 + Math.random() * 0.8;
      }
    } else if (S === 'sweepTell') {
      const T = this.tellRaged ? 0.5 : 0.65;
      face(hunter.pos, 2.5);
      this.sweepSide = this.sweepSide || (Math.random() < 0.5 ? -1 : 1);
      headTurn = -0.7 * this.sweepSide * easeOut(clamp01(this.t / T));
      headDrop = 0.3;
      glow = 1.2 + 2 * clamp01(this.t / T);
      if (this.t - dt < 0.02 && this.t >= 0.02) {
        if (TELL110.on && TELL54.on && ctx.sfx.sweep110) { ctx.sfx.sweep110(T - 0.02); this.t110Snd = (this.t110Snd || 0) + 1; }
        else ctx.sfx.snort();
      }
      this.eyeFlash = clamp01(this.t / T);
      if (this.t >= T) { this.setState('sweep'); ctx.sfx.roar(0.35, 1.6); }
    } else if (S === 'sweep') {
      const k = clamp01(this.t / 0.22);
      headTurn = -0.7 * this.sweepSide + 1.5 * this.sweepSide * easeOut(k);
      headDrop = 0.2 - k * 0.3;
      moveSpeed = 4 * (1 - k);
      if (!this.attackHit && this.t > 0.07 && this.t < 0.2) {
        const ang = Math.abs(wrap(Math.atan2(toHunter.x, toHunter.z) - this.facing));
        if (dist < 3.4 * BS && ang < 1.3 && hunter.hurt(this.dmg214(17), this.pos, false)) { this.attackHit = true; ev.push({ type: 'hitPlayer', dmg: this.dmg214(17) }); }
      }
      if (this.t > 0.25) { this.setState('sweepRecover'); this.eyeFlash = 0; }
    } else if (S === 'sweepRecover') {
      headTurn = 0.8 * this.sweepSide * (1 - clamp01(this.t / 0.7));
      if (behind && this.t > 0.45 && !(this.kickCd > 0)) { this.sweepSide = 0; this.setState('kickTell'); }
      else if (this.t > 0.75 * tired / speedUp) { this.sweepSide = 0; this.setState('stalk'); this.stalkTime = 0.4 + Math.random() * 0.8; }
    } else if (S === 'kickTell') {
      const T = this.tellRaged ? 0.45 : 0.6;
      const k = easeOut(clamp01(this.t / T));
      tailUp = k; hindTuck = k; kickPitch = 0.1 * k; headDrop = 0.35 * k;
      glow = 1 + k * 1.5;
      if (this.t - dt < 0.02 && this.t >= 0.02) {
        ctx.sfx.snort();
        this.fx.particles.burst('dust', this.legWorld('LegFL'), 4, { speed: 1.2, up: 0.8 });
        this.fx.particles.burst('dust', this.legWorld('LegFR'), 4, { speed: 1.2, up: 0.8 });
      }
      if (this.t >= T) { this.setState('kick'); ctx.sfx.hoofScrape(); }
    } else if (S === 'kick') {
      const k = clamp01(this.t / 0.16);
      tailUp = 1; hindTuck = 1 - k * 3.2; kickPitch = 0.1 + 0.22 * Math.sin(Math.PI * clamp01(this.t / 0.35)); headDrop = 0.5;
      if (!this.attackHit && this.t > 0.05 && this.t < 0.2) {
        const rear = this.pos.clone().addScaledVector(this.forwardVec(), -1.6 * BS);
        if (rear.distanceTo(hunter.pos) < 1.9 * BS && hunter.hurt(this.dmg214(20), this.pos, false)) {
          this.attackHit = true; ev.push({ type: 'hitPlayer', dmg: this.dmg214(20) });
        }
      }
      if (this.t - dt < 0.08 && this.t >= 0.08) this.fx.particles.burst('dust', this.pos.clone().addScaledVector(this.forwardVec(), -1.8 * BS).setY(this.pos.y + 0.2), 8, { speed: 3, up: 1.5, dir: this.forwardVec().negate() });
      if (this.t > 0.35) { this.setState('kickRecover'); this.kickCd = 4; }
    } else if (S === 'kickRecover') {
      const k = clamp01(this.t / 0.9);
      hindTuck = -2.2 * (1 - k); tailUp = 1 - k; headDrop = 0.3;
      if (this.t > 0.4) face(hunter.pos, 1.5);
      if (this.t > 0.95 * tired / speedUp) { this.setState('stalk'); this.stalkTime = 0.4 + Math.random() * 0.6; }
    } else if (S === 'backstep') {
      const k = clamp01(this.t / 0.45);
      moveSpeed = -12 * (1 - k);
      headDrop = -0.3; tailUp = 0.6; kickPitch = -0.12 * Math.sin(Math.PI * k);
      face(hunter.pos, 2);
      if (this.t >= 0.45) {
        ctx.sfx.stomp(0.4);
        this.fx.particles.burst('dust', this.legWorld('LegFL'), 4, { speed: 1.2, up: 0.8 });
        this.fx.particles.burst('dust', this.legWorld('LegFR'), 4, { speed: 1.2, up: 0.8 });
        this.setState('goreTell');
      }
    } else if (S === 'goreTell') {
      const T = this.tellRaged ? 0.55 : 0.7;
      const k = clamp01(this.t / T);
      if (this.t < T - 0.25) face(hunter.pos, 3.5);
      headDrop = 0.55 * easeOut(clamp01(this.t / 0.25));
      glow = 1 + k * 2 + Math.sin(this.t * 30) * 0.5 * k;
      this.eyeFlash = k;
      if (this.t - dt < 0.05 && this.t >= 0.05) {
        if (TELL110.on && TELL54.on && ctx.sfx.gore110) { ctx.sfx.gore110(); this.t110Snd = (this.t110Snd || 0) + 1; }
        else ctx.sfx.snort();
      }
      if (this.t - dt < T * 0.3 && this.t >= T * 0.3) {
        ctx.sfx.hoofScrape();
        this.fx.particles.burst('dust', this.legWorld('LegFR'), 5, { speed: 1.4, up: 1.2, dir: this.forwardVec().negate() });
      }
      this.pawLeg = Math.sin(k * Math.PI * 2) * 0.5;
      this.warn.visible = true;
      this.warn.position.set(this.pos.x, this.pos.y + 0.06, this.pos.z);
      this.warn.rotation.y = this.facing;
      this.warn.scale.set(2.2 * BS, 1, 4.5 + 2.5 * BS);
      this.warn.userData.conform?.(heightAt);
      this.warn.material.opacity = 0.05 + k * 0.25 + (this.t > T - 0.25 ? Math.sin(this.t * 40) * 0.08 + 0.1 : 0);
      this.warn.userData.setProgress?.(this.t / (T * WARN_IGNITE));
      if (this.t >= T) { this.setState('gore'); this.eyeFlash = 0; ctx.sfx.roar(0.3, 1.5); ctx.sfx.gallop(); }
    } else if (S === 'gore') {
      const k = clamp01(this.t / 0.35);
      moveSpeed = 18 * (1 - k * k);
      headDrop = 0.55 - 0.6 * k; glow = 3; gaitRate = 2.2;
      this.warn.material.opacity = Math.max(0, this.warn.material.opacity - dt * 2);
      if (this.t - dt < 0.15 && this.t >= 0.15) ctx.sfx.gallop();
      const nose = this.pos.clone().addScaledVector(this.forwardVec(), 1.4 * BS);
      if (!this.attackHit && this.t > 0.04 && this.t < 0.25 && nose.distanceTo(hunter.pos) < 1.1 * BS) {
        if (hunter.hurt(this.dmg214(22), this.pos, false)) { this.attackHit = true; ev.push({ type: 'hitPlayer', dmg: this.dmg214(22) }); }
      }
      const blocked = ctx.colliders.some((c) => Math.hypot(c.x - nose.x, c.z - nose.z) < c.r + (c.thin ? 0.2 : 0.1));
      if (blocked && this.t > 0.08) { this.b216Crash(nose.x, nose.z, ctx.colliders); this.warn.visible = false; ctx.sfx.impact(); ev.push({ type: 'shake', amount: 0.4 }, { type: 'treeCrash' }); this.setState('stagger'); }
      else if (this.t > 0.35) { this.b216Miss(); this.warn.visible = false; this.setState('goreRecover'); }
    } else if (S === 'goreRecover') {
      headTurn = Math.sin(this.t * 14) * 0.3; headDrop = 0.45; glow = 0.3;
      if (this.t > 0.5) face(hunter.pos, 1.3);
      if (this.t > (this.enraged ? 0.95 : 1.2) * tired) { this.setState('stalk'); this.stalkTime = 0.4 + Math.random() * 0.6; }
    } else if (S === 'rage') {
      const R = RAGE, t = this.t;
      if (TELL110.on && !this.t110Inh && t < R.roarAt * 0.5 && ctx.sfx.inhale110) { this.t110Inh = true; ctx.sfx.inhale110(R.roarAt - t); this.t110Snd = (this.t110Snd || 0) + 1; }
      const bk = easeOut(clamp01(t / R.brace));
      const tr = (t - R.brace) / R.rearLen;
      rear = tr > 0 && tr < 1 ? R.rearHeight * Math.sin(Math.PI * tr) : 0;
      if (t < R.brace + 0.2) face(hunter.pos, 1.5);
      else if (t > R.time - 0.8) face(hunter.pos, 1.2);
      const sk = t > R.shakeFrom && t < R.shakeTo ? Math.sin(Math.PI * (t - R.shakeFrom) / (R.shakeTo - R.shakeFrom)) : 0;
      const pant = t > R.shakeTo ? clamp01((t - R.shakeTo) / 0.3) : 0;
      headDrop = tr <= 0 ? 0.3 * bk : tr < 1 ? -0.5 * rear : 0.25 + 0.2 * pant;
      headTurn = Math.sin(t * 17) * R.shakeAmp * sk;
      if (tr <= 0) { bodySink = 0.06 * bk; poseLegs = [-0.22 * bk, -0.22 * bk, 0.18 * bk, 0.18 * bk]; }
      bodyRoll = Math.sin(t * 8.5) * 0.06 * sk;
      if (pant) { bodySink = 0.03 * pant * (1 + Math.sin(t * 6)); }
      glow = 0.6 + rear * 2.6 + Math.sin(t * 23) * 0.4 * rear + (sk ? 1.2 : 0) + pant * 0.5;
      if (t >= R.roarAt && !this.rageRoared) {
        this.rageRoared = true; this.raged = true;
        if (ctx.sfx.rageRoar) ctx.sfx.rageRoar(R.roarLen, R.roarPitch); else ctx.sfx.roar(R.roarLen, R.roarPitch);
        ev.push({ type: 'rage', pos: this.pos.clone() });
      }
      const land = R.brace + R.rearLen;
      if (this.t - dt < land && this.t >= land) {
        if (ctx.sfx.hoofPound) ctx.sfx.hoofPound(1.4); else ctx.sfx.stomp(1);
        for (const leg of ['LegFL', 'LegFR']) this.fx.particles.burst('dust', this.legWorld(leg), 5, { speed: 1.8, up: 0.9, spread: 0.9 });
        ev.push({ type: 'shake', amount: 0.2 });
      }
      if (this.t - dt < R.shakeFrom && this.t >= R.shakeFrom && ctx.sfx.headShake) ctx.sfx.headShake();
      if (sk > 0.3 && Math.floor((this.t - dt) * 8) !== Math.floor(this.t * 8)) {
        const head = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(this.forwardVec(), 0.4 * BS);
        this.fx.particles.burst('dust', head, 2, { speed: 1.8, up: 0.5, spread: 0.9, size: 0.6 });
        this.fx.particles.burst('hair', head, 2, { speed: 2.2, up: 1.6, spread: 0.8 });
      }
      if (t > R.time) { this.raged = true; this.rageRoared = false; this.setState('stalk'); this.stalkTime = 0.3 + Math.random() * 0.4; this.steamT = 0.4; }
    } else if (S === 'scoopTell') {
      const R = RAGE, T = R.scoopTell, k = clamp01(this.t / T);
      if (this.t - dt <= 1e-6) this.scoopLeg = this.nearForeLeg(this.scoopSide);
      if (this.t < T - R.lockAt) {
        const relA = wrap(Math.atan2(toHunter.x, toHunter.z) - this.facing);
        if (Math.sign(relA) !== this.scoopSide && Math.abs(relA) > 0.3) { this.scoopSide = Math.sign(relA) || 1; this.scoopLeg = this.nearForeLeg(this.scoopSide); }
      }
      const side = this.scoopSide;
      headTurn = side * R.tellTurn * easeOut(clamp01(this.t / (T * 0.6)));
      headDrop = R.tellDrop * easeOut(clamp01(this.t / 0.25));
      bodySink = 0.08 * easeOut(clamp01(this.t / 0.3)); bodyPitch = 0.06 * k;
      bodyRoll = 0.05 * side * k;
      glow = 1 + 1.8 * k + Math.sin(this.t * 26) * 0.3 * k;
      this.eyeFlash = 0.8 * k;
      if (this.t - dt < 0.04 && this.t >= 0.04) { if (ctx.sfx.grunt) ctx.sfx.grunt(); else ctx.sfx.snort(); }
      let paw = 0;
      for (const share of R.paws) {
        const u = (this.t - share * T) / 0.16;
        if (u > 0 && u < 1) paw = Math.max(paw, Math.sin(Math.PI * u));
        if (this.t - dt < share * T + 0.08 && this.t >= share * T + 0.08) {
          ctx.sfx.hoofScrape();
          const hoof = this.legWorld(this.scoopLeg || 'LegFR');
          this.fx.particles.burst('dust', hoof, 4, { speed: 1.4, up: 1, spread: 0.6, dir: this.forwardVec().negate().setY(0.3) });
          this.fx.particles.burst('clod', hoof, 2, { speed: 2.4, up: 2, spread: 0.5, dir: this.forwardVec().negate().setY(0.3) });
        }
      }
      if ((this.scoopLeg || 'LegFR') === 'LegFR') legFRAdd = -0.6 * paw; else legFLAdd = -0.6 * paw;
      if (this.t >= T) {
        this.scoopFacing0 = this.facing; this.eyeFlash = 0;
        this.setState('scoop');
        if (ctx.sfx.tuskSwipe) ctx.sfx.tuskSwipe(); else ctx.sfx.roar(0.3, 1.7);
      }
    } else if (S === 'scoop') {
      const R = RAGE, side = this.scoopSide, k = clamp01(this.t / R.swingLen), e = easeOut(k);
      this.facing = this.scoopFacing0 + side * R.yaw * e;
      headTurn = side * (R.tellTurn + 0.35 * Math.sin(Math.PI * k));
      headDrop = R.tellDrop - 1.05 * e;
      bodyPitch = -0.1 * Math.sin(Math.PI * k); bodyRoll = -0.08 * side * Math.sin(Math.PI * k);
      moveSpeed = 2.5 * (1 - k);
      glow = 2.6;
      if (!this.attackHit && this.t > R.hitFrom && this.t < R.hitTo) {
        const a = this.facing + this.headTurn, hd = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
        const neck = this.pos.clone().addScaledVector(this.forwardVec(), R.neck * BS).setY(0);
        const u = Math.max(0, Math.min(R.tip * BS, toHunter.clone().add(this.pos).setY(0).sub(neck).dot(hd)));
        const near = neck.addScaledVector(hd, u).distanceTo(hunter.pos.clone().setY(0));
        if (near < R.hitR * BS + 0.4 && hunter.hurt(this.dmg214(R.dmg), this.pos, true)) {
          this.attackHit = true;
          const dir = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(side);
          ev.push({ type: 'hitPlayer', dmg: this.dmg214(R.dmg), heavy: true, scoop: true, dir });
        }
      }
      if (this.t - dt < 0.1 && this.t >= 0.1) {
        const p = this.legWorld(side > 0 ? this.nearForeLeg(1) : this.nearForeLeg(-1));
        this.fx.particles.burst('dust', p, 6, { speed: 2.4, up: 1.2, spread: 0.8, dir: new THREE.Vector3(Math.cos(this.facing), 0.3, -Math.sin(this.facing)).multiplyScalar(side) });
      }
      if (this.t >= R.swingLen) this.setState('scoopRecover');
    } else if (S === 'scoopRecover') {
      const R = RAGE, side = this.scoopSide, k = clamp01(this.t / R.open);
      headDrop = 0.58 - 0.1 * smooth01(k);
      headTurn = side * 0.75 * (1 - smooth01(k)) + Math.sin(this.t * 11) * 0.08 * (1 - k);
      bodySink = 0.05 * (1 - k);
      glow = 0.4;
      if (this.t - dt < 0.08 && this.t >= 0.08) {
        const head = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(this.forwardVec(), 0.6 * BS);
        head.y = heightAt(head.x, head.z) + 0.15;
        this.fx.particles.burst('dust', head, 4, { speed: 1.2, up: 0.6, spread: 0.8, size: 0.7 });
        ctx.sfx.hoofScrape();
      }
      if (this.t > R.open * 0.6) face(hunter.pos, 1.2);
      if (this.t > R.open * tired) { this.scoopCd = R.scoopCd; this.scoopSide = 0; this.setState('stalk'); this.stalkTime = 0.4 + Math.random() * 0.5; }
    } else if (S === 'flee') {
      const F = FLEE, rr = (r) => r[0] + Math.random() * (r[1] - r[0]);
      const cols = ctx.colliders || [];
      const near = cols.filter((c) => Math.abs(c.x - this.pos.x) < c.r + 6 && Math.abs(c.z - this.pos.z) < c.r + 6);
      if (!this.fleeSq && this.t >= 0.04) {
        this.fleeSq = true;
        if (ctx.sfx.squeal) ctx.sfx.squeal(1); else ctx.sfx.roar(0.5, 1.8);
        ev.push({ type: 'flee', pos: this.pos.clone(), refuge: this.refuge.clone() });
      }
      const step = this.fleePrev ? Math.hypot(this.pos.x - this.fleePrev.x, this.pos.z - this.fleePrev.z) : 0;
      (this.fleePrev ||= new THREE.Vector3()).copy(this.pos);
      this.fleeDist += Math.min(step, 1);
      const lastP = this.fleeTrail[this.fleeTrail.length - 1];
      if (!lastP || Math.hypot(this.pos.x - lastP.x, this.pos.z - lastP.z) >= F.trailStep) { this.fleeTrail.push(this.pos.clone()); if (this.fleeTrail.length > 80) this.fleeTrail.shift(); }
      if (this.t > 0.15) {
        this.fleeDripT += dt * F.drip;
        while (this.fleeDripT >= 1) { this.fleeDripT -= 0.7 + Math.random() * 0.6; this.trailDrip(); }
      }
      const fwd = this.forwardVec(), sideV = new THREE.Vector3(fwd.z, 0, -fwd.x);
      if (this.fleeDist >= this.fleeSplashAt) {
        this.fleeSplashAt = this.fleeDist + rr(F.splashEvery);
        if (this.fleeDist > 0.5) {
          const p = this.pos.clone().addScaledVector(fwd, -0.4 * BS).addScaledVector(sideV, (Math.random() - 0.5) * 0.5 * BS);
          this.fx.bloodTrail?.splash(p, this.facing + (Math.random() - 0.5) * 0.4, F.splash[0] + Math.random() * (F.splash[1] - F.splash[0]), F.splash[2] + Math.random() * (F.splash[3] - F.splash[2]));
        }
      }
      for (const c of near) {
        if (!c.thin || this.fleeSmeared.has(c)) continue;
        const dx = this.pos.x - c.x, dz = this.pos.z - c.z, d = Math.hypot(dx, dz) || 1;
        if (d > c.r + F.bodyR * BS + F.trunkR) continue;
        this.fleeSmeared.add(c);
        const nx = dx / d, nz = dz / d, gx = c.x + nx * c.r, gz = c.z + nz * c.r;
        const S2 = F.trunkSmear, w = S2[0] + Math.random() * (S2[1] - S2[0]), h = S2[2] + Math.random() * (S2[3] - S2[2]);
        this.fx.bloodTrail?.smear(gx, heightAt(gx, gz) + 0.45 + Math.random() * 0.35 + h * 0.5, gz, nx, nz, w, h);
        this.fx.particles.burst('splinter', new THREE.Vector3(gx, heightAt(gx, gz) + 0.9, gz), 2, { speed: 1.2, up: 1, spread: 0.6 });
        if (ctx.sfx.brush) ctx.sfx.brush(1.1);
      }
      const inWoods = Math.hypot(this.pos.x - LAYOUT.clearing.x, this.pos.z - LAYOUT.clearing.z) > LAYOUT.clearingRadius - 1;
      if (inWoods && !this.fleeInWoods) {
        this.fleeInWoods = true;
        if (ctx.sfx.brush) ctx.sfx.brush(1.4);
        this.fx.particles.burst('leaf', this.pos.clone().setY(this.pos.y + 1.0 * BS), 8, { speed: 1.6, up: 1.4, spread: 1.2 });
        ev.push({ type: 'fleeWoods', pos: this.pos.clone() });
      }
      if (inWoods && this.speed > 2 && (this.fleeBrushT -= dt) <= 0) {
        this.fleeBrushT = rr(F.brushEvery);
        if (ctx.sfx.brush) ctx.sfx.brush(0.6 + Math.random() * 0.5);
        const s = Math.random() < 0.5 ? -1 : 1;
        this.fx.particles.burst('leaf', this.pos.clone().addScaledVector(sideV, s * 0.6 * BS).setY(this.pos.y + 0.9 * BS), F.brushLeaves, { speed: 1.3, up: 1.2, spread: 0.8, dir: sideV.clone().multiplyScalar(s).setY(0.6) });
      }
      if (this.t < F.squealT) {
        const dh = wrap(this.fleeAway - this.facing);
        this.facing += Math.sign(dh) * Math.min(Math.abs(dh), F.wheel * dt);
        const k = Math.sin(Math.PI * clamp01(this.t / F.squealT));
        headDrop = -0.35 * k; headTurn = Math.sign(dh) * 0.4 * k; tailUp = 0.8; bodyRoll = -0.08 * Math.sign(dh) * k;
        moveSpeed = 1.2 * clamp01(this.t / F.squealT); gaitRate = 1.6;
        if (this.t - dt < 0.1 && this.t >= 0.1) for (const leg of ['LegBL', 'LegBR']) this.fx.particles.burst('dust', this.legWorld(leg), 3, { speed: 1.6, up: 0.8, spread: 0.7, dir: fwd.clone().negate().setY(0.2) });
      } else {
        this.fleeRun += dt;
        const want = this.fleeHeading(near);
        const dh = wrap(want - this.facing);
        this.facing += Math.sign(dh) * Math.min(Math.abs(dh), F.turn * dt);
        const ramp = clamp01(this.fleeRun / F.ramp);
        moveSpeed = F.speed * (0.35 + 0.65 * ramp) * (Math.abs(dh) < 1.1 ? 1 : 0.45);
        gaitRate = 1.25; headDrop = 0.12 + Math.sin(this.gait * 2) * 0.025; tailUp = 0.7;
        const d = Math.hypot(this.refuge.x - this.pos.x, this.refuge.z - this.pos.z);
        if (d < this.fleeBest - F.stuck[1]) { this.fleeBest = d; this.fleeNoGain = 0; }
        else if ((this.fleeNoGain += dt) > F.stuck[0]) { this.fleeNoGain = 0; this.fleeBest = d; this.fleeSide = -(this.fleeSide || 1); }
        if (d < F.reach) this.startBay(cols, 'refuge');
        else if (this.fleeRun > F.giveUp) this.startBay(cols, 'gave up (refuge unreachable)');
      }
    } else if (S === 'bay') {
      const F = FLEE, rr = (r) => r[0] + Math.random() * (r[1] - r[0]);
      if (this.t - dt <= 1e-6) ev.push({ type: 'bay', pos: this.pos.clone(), why: this.bayWhy });
      if (this.bayAt && this.t < 3) {
        const dx = this.bayAt.x - this.pos.x, dz = this.bayAt.z - this.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.15) drift = new THREE.Vector3(dx / d, 0, dz / d).multiplyScalar(Math.min(1.1, d * 2));
      }
      const back = this.fleeTrail.length > 3 ? this.fleeTrail[Math.max(0, this.fleeTrail.length - 5)] : null;
      if (this.t > 0.3) face(dist < F.bayLook || !back ? hunter.pos : back, F.bayTurn);
      const ph = Math.sin(this.t * 6.2);
      headDrop = 0.44 + 0.05 * ph; bodySink = 0.06 + 0.03 * ph; bodyPitch = 0.05; tailUp = 0.25;
      poseLegs = [-0.14, -0.14, 0.1, 0.1];
      glow = Math.max(glow, 0.5 + 0.3 * Math.max(0, ph));
      this.bayPawT -= dt; this.bayPaw += dt;
      if (this.bayPawT <= 0) {
        this.bayPawT = rr(F.pawEvery); this.bayPaw = 0;
        ctx.sfx.hoofScrape(); if (Math.random() < 0.5) ctx.sfx.snort();
        this.fx.particles.burst('dust', this.legWorld('LegFR'), 4, { speed: 1.4, up: 1, spread: 0.6, dir: this.forwardVec().negate().setY(0.3) });
      }
      if (this.bayPaw < 0.35) legFRAdd = -0.55 * Math.sin(Math.PI * this.bayPaw / 0.35);
      this.fleeDripT += dt * F.bayDrip;
      while (this.fleeDripT >= 1) { this.fleeDripT -= 0.7 + Math.random() * 0.6; this.trailDrip(); }
      if (hunter.state !== 'dead' && dist < F.bayR && this.t > 0.4) {
        if (this.r98) this.r98.second = false;
        this.setState('chargeTell'); this.lastStand = true;
        ev.push({ type: 'stand', pos: this.pos.clone() });
      }
    } else if (S === 'stagger') {
      const F219 = CRAFT219.fell, felled = this.fell219 === 1, T = felled ? F219.boarT : 1.6 + (this.stun258 > 0 ? this.stun258 : 0);
      const u = clamp01(this.t / T);
      const k = felled ? Math.sin(Math.PI * 0.5 * Math.min(1, u / 0.18)) * (u < 0.7 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * (u - 0.7) / 0.3)) : Math.sin(Math.PI * u);
      this.p.Body.rotation.z = k * (felled ? F219.boarRoll : 0.55) * this.flinchDir;
      this.p.Body.rotation.x *= Math.exp(-6 * dt);
      if (felled) this.p.Body.position.y = this.p.Body.userData.rest.pos.y - F219.boarSink * k;
      headDrop = (felled ? 0.75 : 0.6) * k; glow = 0.2;
      if (this.t > T) { this.p.Body.rotation.z = 0; this.p.Body.position.y = this.p.Body.userData.rest.pos.y; this.fell219 = 0; this.stun258 = 0; this.setState('stalk'); this.stalkTime = 0.3; this.sinceStagger = 0; }
    } else if (S === 'dead' && this.d53 && DEATH53.on) {
      const D = DEATH, P = DEATH53, A = this.d53, t = this.t, d0 = this.death0 || { roll: 0, pitch: 0, glow: 1.4 };
      const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
      const fd = this.flinchDir || 1;
      const tr = this.death53Travel(t), f = this.forwardVec();
      this.pos.x += tr.x - A.doneX; this.pos.z += tr.z - A.doneZ; this.facing += tr.yaw - A.doneYaw;
      A.doneX = tr.x; A.doneZ = tr.z; A.doneYaw = tr.yaw;
      if (t < Math.max(D.stumble, P.ploughTime) + 0.05) resolveCircle(this.pos, 1.0 * BS, ctx.colliders);
      if (A.ploughD > 0.3 && !A.skidSfx) { A.skidSfx = true; if (ctx.sfx.skid) ctx.sfx.skid(P.ploughTime); }
      if (A.ploughD > 0 && tr.vp > 1.0) {
        A.dustT -= dt;
        if (A.dustT <= 0) {
          A.dustT = P.ploughEvery;
          const chest = this.pos.clone().addScaledVector(f, 0.85 * BS);
          chest.y = heightAt(chest.x, chest.z) + 0.1;
          const dir = A.dir.clone().setY(0.25), sp = Math.min(1, tr.vp / 6);
          this.fx.particles.burst('dust', chest, Math.ceil(P.ploughDust * (0.4 + 0.6 * sp)), { speed: 1.2 + tr.vp * 0.25, up: 0.8, spread: 0.7, dir });
          this.fx.particles.burst('clod', chest, Math.ceil(P.ploughClods * sp), { speed: 1 + tr.vp * 0.3, up: 1.6, spread: 0.5, dir });
          const len = tr.vp * P.ploughEvery + 0.2;
          this.fx.scars?.spawn(chest.clone().addScaledVector(A.dir, -len * 0.5), Math.atan2(A.dir.x, A.dir.z), len, 0.45, P.scarLife);
        }
      }
      const F91 = FELL91.on ? FELL91 : null;
      const fW = A.kind === 'front' ? [0.12, 0.45] : A.kind === 'rear' ? [0.4, 0.75] : F91 ? F91.knees : D.buckle;
      const hW = A.kind === 'rear' ? [0.15, 0.5] : P.hindDrop;
      const frontK = sm(fW[0], fW[1], t), hindK = sm(hW[0], hW[1], t);
      const from = 1 - sm(0, 0.18, t);
      const staggerK = Math.sin(Math.PI * clamp01(t / (D.fall[0] + 0.1)));
      const ft = clamp01((t - D.fall[0]) / (D.fall[1] - D.fall[0]));
      const fallK = ft * ft;
      A.fallK = fallK;
      const after = t - D.fall[1];
      const bounce = after > 0 ? D.bounce * Math.exp(-7 * after) * Math.sin(after * 16) : 0;
      const ploughNose = A.ploughD > 0 ? 0.14 * clamp01(tr.vp / 5) * (A.ploughD / P.ploughMax) : 0;
      let heave = 0;
      for (let i = 0; i < P.breaths.length; i++) {
        const a = after - P.breaths[i], len = P.breathLen[i] || 1;
        if (a <= 0 || a >= len) continue;
        const u = a / len;
        heave = P.breathLift * (1 - 0.22 * i) * (u < 0.35 ? smooth01(u / 0.35) : 1 - smooth01((u - 0.35) / 0.65));
      }
      if (this.deathBreaths < P.breaths.length && after >= P.breaths[this.deathBreaths] + 0.35 * (P.breathLen[this.deathBreaths] || 1)) {
        this.deathBreaths++;
        ev.push({ type: 'beastBreath', n: this.deathBreaths, k: 1 - (this.deathBreaths - 1) / P.breaths.length });
      }
      const legAdd = [0, 0, 0, 0];
      P.twitches.forEach((w, i) => {
        const a = after - w[0];
        if (a <= 0 || a >= w[3]) return;
        const u = a / w[3];
        legAdd[w[1]] += w[2] * Math.sin(Math.PI * Math.sqrt(u)) * Math.exp(-1.5 * u);
        if (i >= A.twitchN) {
          A.twitchN = i + 1;
          if (i === 0) {
            this.fx.particles.burst('dust', this.legWorld(LEGS[w[1]] || 'LegBL'), 3, { speed: 0.9, up: 0.5, spread: 0.4 });
            if (ctx.sfx.hoofScrape) ctx.sfx.hoofScrape();
          }
        }
      });
      let sway91 = 0, jerk91 = 0;
      if (F91) {
        const st = Math.sin(Math.PI * clamp01(t / Math.max(0.05, fW[1]))) * (1 - frontK * 0.6);
        legAdd[fd > 0 ? 0 : 1] -= F91.stumble * st;
        legAdd[fd > 0 ? 1 : 0] += F91.splay * st;
        sway91 = -F91.sway * Math.sin(t * 17) * Math.exp(-5 * t) * (1 - fallK);
        jerk91 = F91.headJerk * Math.sin(Math.PI * clamp01(t / F91.jerkLen));
        if (after > 0 && A.slide91 === undefined) {
          const sd = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(-fd * F91.slideSide);
          if (A.push.lengthSq() > 1e-6) sd.addScaledVector(A.push.clone().normalize(), 1 - F91.slideSide);
          A.slide91 = sd.setLength(F91.slide * BS); A.slideDone91 = 0; A.slideDustT = 0;
        }
        if (A.slide91 && A.slideDone91 < 1) {
          const u = clamp01(after / F91.slideTime), e = 1 - (1 - u) * (1 - u), de = e - A.slideDone91;
          A.slideDone91 = e;
          this.pos.addScaledVector(A.slide91, de);
          resolveCircle(this.pos, 1.0 * BS, ctx.colliders);
          A.slideDustT -= dt;
          if (A.slideDustT <= 0 && u < 0.9) {
            A.slideDustT = 0.07;
            const lp = this.pos.clone().addScaledVector(A.slide91, 0.9 / Math.max(0.01, F91.slide));
            lp.y = heightAt(lp.x, lp.z) + 0.08;
            this.fx.particles.burst('dust', lp, F91.slideDust, { speed: 1.4, up: 0.35, spread: 0.6, dir: A.slide91.clone().normalize().setY(0.2) });
          }
        }
      }
      const B = this.p.Body;
      const fp = P.frontPitch * (A.kind === 'front' ? 1.4 : 1), hm = A.kind === 'rear' ? 0.7 : 0.9;
      const N150 = BEAST139.on, rollD = N150 ? BEAST150.roll : D.roll, dropD = N150 ? BEAST150.drop : D.drop;
      B.rotation.z = d0.roll * from + (D.lean * staggerK * (1 - fallK) + sway91 + rollD * fallK - bounce - heave * 0.8) * fd;
      B.rotation.x = d0.pitch * from + (fp * frontK - fp * hm * hindK + ploughNose) * (1 - 0.65 * fallK);
      B.position.y = B.userData.rest.pos.y - (D.kneelDrop * frontK + P.hindSink * hindK) * (1 - fallK) - dropD * fallK + Math.abs(bounce) * 0.25 + heave;
      const fold = D.kneel * frontK * (1 - 0.45 * fallK);
      const hind = -D.brace * staggerK * (1 - hindK) * (1 - fallK) - P.hindFold * hindK * (1 - 0.5 * fallK);
      deadLegs = [fold + legAdd[0], fold * 0.85 + legAdd[1], hind + legAdd[2], hind * 0.9 + legAdd[3]];
      const hk0 = clamp01((t - (D.fall[1] - 0.06)) / (P.headHit + 0.06)), hk = hk0 * hk0;
      const ah = after - P.headHit;
      const hb = ah > 0 ? Math.exp(-8 * ah) * Math.sin(ah * 20) : 0;
      headDrop = (N150 ? BEAST150.headTuck : 0.3) * fallK + 0.5 * frontK * (1 - fallK) + ploughNose - jerk91;
      headTurn = (-(N150 ? BEAST150.headDown : P.headDown) * hk + P.headLag * Math.sin(Math.PI * ft) * (1 - hk) + P.headBounce * hb) * fd;
      if (ah >= 0 && !A.headHit) {
        A.headHit = true;
        const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(-0.45 * BS * fd);
        const hp = this.pos.clone().addScaledVector(f, 1.05 * BS).add(side);
        hp.y = heightAt(hp.x, hp.z) + 0.1;
        this.fx.particles.burst('dust', hp, 4, { speed: 1.1, up: 0.5, spread: 0.5 });
        if (ctx.sfx.bodyFall) ctx.sfx.bodyFall(0.3);
      }
      glow = d0.glow * (1 - sm(0, D.glowFade, t));
      this.eyeShut = sm(P.eyeClose[0], P.eyeClose[1], after);
      if (!this.deathKnelt && t >= fW[0] + 0.12) { this.deathKnelt = true; ev.push({ type: 'beastKneel' }); }
      if (!this.deathFell && t >= D.fall[1]) {
        this.deathFell = true;
        const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(-0.6 * BS * fd);
        ev.push({ type: 'beastFall', pos: this.pos.clone().add(side), dir: this.forwardVec() });
      }
      if (t > D.fall[1] + D.lootDelay && !this.lootDropped) { this.lootDropped = true; ev.push({ type: 'dropLoot' }); }
    } else if (S === 'dead') {
      const D = DEATH, t = this.t, d0 = this.death0 || { roll: 0, pitch: 0, glow: 1.4 };
      const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
      if (t < D.stumble && this.deathVel) {
        const s = 1 - t / D.stumble;
        this.pos.addScaledVector(this.deathVel, s * s * dt);
        resolveCircle(this.pos, 1.0 * BS, ctx.colliders);
        this.pos.y = heightAt(this.pos.x, this.pos.z);
      }
      const from = 1 - sm(0, 0.18, t);
      const staggerK = Math.sin(Math.PI * clamp01(t / (D.fall[0] + 0.1)));
      const kneelK = sm(D.buckle[0], D.buckle[1], t);
      const ft = clamp01((t - D.fall[0]) / (D.fall[1] - D.fall[0]));
      const fallK = ft * ft;
      const after = t - D.fall[1];
      const bounce = after > 0 ? D.bounce * Math.exp(-7 * after) * Math.sin(after * 16) : 0;
      const hT = D.heaves * D.heavePeriod, ha = after - 0.35;
      const heave = ha > 0 && ha < hT ? D.heave * (1 - ha / hT) * 0.5 * (1 - Math.cos(2 * Math.PI * ha / D.heavePeriod)) : 0;
      const B = this.p.Body;
      const rollD = BEAST139.on ? BEAST150.roll : D.roll, dropD = BEAST139.on ? BEAST150.drop : D.drop;
      B.rotation.z = d0.roll * from + (D.lean * staggerK * (1 - fallK) + rollD * fallK - bounce - heave * 0.8) * this.flinchDir;
      B.rotation.x = d0.pitch * from + D.pitch * kneelK * (1 - 0.65 * fallK);
      B.position.y = B.userData.rest.pos.y - D.kneelDrop * kneelK * (1 - fallK) - dropD * fallK + Math.abs(bounce) * 0.25 + heave;
      const fold = D.kneel * kneelK * (1 - 0.45 * fallK);
      const kick = after > 0.2 && after < 0.9 ? D.twitch * Math.sin(Math.PI * (after - 0.2) / 0.7) * Math.exp(-2 * (after - 0.2)) : 0;
      const brace = -D.brace * staggerK * (1 - fallK);
      deadLegs = [fold, fold * 0.85, brace + kick, brace * 0.7];
      headDrop = 0.3 * fallK + 0.5 * kneelK * (1 - fallK);
      headTurn = -0.25 * fallK * this.flinchDir;
      glow = d0.glow * (1 - sm(0, D.glowFade, t));
      if (!this.deathKnelt && t >= D.buckle[0] + 0.12) { this.deathKnelt = true; ev.push({ type: 'beastKneel' }); }
      if (!this.deathFell && t >= D.fall[1]) {
        this.deathFell = true;
        const side = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing)).multiplyScalar(-0.6 * BS * this.flinchDir);
        ev.push({ type: 'beastFall', pos: this.pos.clone().add(side), dir: this.forwardVec() });
      }
      if (ha > 0 && this.deathBreaths < D.heaves && ha >= this.deathBreaths * D.heavePeriod + D.heavePeriod * 0.5) {
        this.deathBreaths++;
        ev.push({ type: 'beastBreath', n: this.deathBreaths, k: 1 - (this.deathBreaths - 1) / D.heaves });
      }
      if (t > D.fall[1] + D.lootDelay && !this.lootDropped) { this.lootDropped = true; ev.push({ type: 'dropLoot' }); }
    }
    if (S !== 'chargeTell' && S !== 'feint98' && S !== 'charging' && S !== 'goreTell' && S !== 'gore') this.warn.visible = false;
    const o54 = this.tell54Pose(dt, tired, speedUp, ctx);
    tailUp = Math.max(tailUp, o54.tail);
    if (S === 'dead') { this.lieK = 0; this.rollK = 0; }
    this.lieK += (lieT - this.lieK) * (1 - Math.exp(-(lieT > this.lieK ? 2.6 : 5) * dt));
    this.rollK += (rollT - this.rollK) * (1 - Math.exp(-(rollT === 0 ? 7 : 5) * dt));
    if (this.alive && (this.lieK > 0.002 || Math.abs(this.rollK) > 0.002)) {
      const W = LIFE.wallow, lk = smooth01(this.lieK), rk = this.rollK, ark = Math.abs(rk);
      bodySink += W.sink * lk + W.rollSink * ark;
      bodyRoll += W.roll * rk;
      const fold = 1 - 0.45 * ark, paddle = ark * Math.sin(this.forageT * 7) * 0.35;
      const add = [W.legFold[0] * lk * fold + paddle, W.legFold[0] * lk * fold - paddle, W.legFold[1] * lk * fold - paddle, W.legFold[1] * lk * fold + paddle];
      poseLegs = poseLegs ? poseLegs.map((v, i) => v + add[i]) : add;
      headDrop += 0.08 * lk;
      moveSpeed *= 1 - lk;
    }
    if (this.alive) {
      const f = this.forwardVec();
      if (S !== 'stalk') this.vel.set(0, 0, 0);
      if (this.gaitGeo && PIVOT_STATES.has(S) && this.lieK < 0.1) {
        const pk = GAIT.pivot * clamp01(1 - Math.abs(moveSpeed) / GAIT.pivotBelow), dpsi = wrap(this.facing - facing0);
        if (pk > 0 && Math.abs(dpsi) > 1e-5) {
          const hb = this.gaitGeo.hindZ * pk;
          this.pos.x += (Math.sin(this.facing) - Math.sin(facing0)) * hb;
          this.pos.z += (Math.cos(this.facing) - Math.cos(facing0)) * hb;
        }
      }
      this.pos.addScaledVector(f, moveSpeed * dt).addScaledVector(this.vel, dt);
      if (drift) this.pos.addScaledVector(drift, dt);
      resolveCircle(this.pos, (S === 'flee' || S === 'bay' ? FLEE.bodyR : 1.0) * BS, ctx.colliders);
      this.pos.y = heightAt(this.pos.x, this.pos.z);
      const d2 = Math.hypot(this.pos.x - LAYOUT.clearing.x, this.pos.z - LAYOUT.clearing.z);
      if (d2 > LAYOUT.clearingRadius + 8 && S !== 'charging') this.wanderTarget = LAYOUT.clearing.clone();
    }
    if (BOAR210.on && this.l210ok) {
      const want = Math.hypot(this.pos.x - this.l210x, this.pos.z - this.l210z);
      if (valleyBodyStep(this.pos, this.l210x, this.l210z, BOAR210.pushRate * Math.min(Math.max(dt, 0), 0.05))) this.pos.y = heightAt(this.pos.x, this.pos.z);
      if (S === 'charging' && this.state === 'charging' && this.t > 0.15) {
        const got = Math.hypot(this.pos.x - this.l210x, this.pos.z - this.l210z);
        this.w210T = want > 0.03 && got < want * 0.35 ? (this.w210T || 0) + dt : 0;
        if (this.w210T > 0.1) {
          this.w210T = 0; BOAR210.n.wallCrash++;
          const f = this.forwardVec();
          this.setState('skid'); this.warn.visible = false;
          ctx.sfx.impact(); if (ctx.sfx.crash) ctx.sfx.crash();
          ev.push({ type: 'shake', amount: 0.5 }, { type: 'rushCrash', pos: this.pos.clone().addScaledVector(f, 1.2 * BS).setY(this.pos.y + 0.9 * BS), dir: f.clone(), wall: true });
          this.setState('stagger');
        }
      } else this.w210T = 0;
    }
    if (Number.isFinite(this.pos.x + this.pos.z)) { this.l210x = this.pos.x; this.l210z = this.pos.z; this.l210ok = true; }
    this.speed = Math.abs(moveSpeed) + this.vel.length();
    if (this.gPrev && dt > 1e-5) {
      const dx = this.pos.x - this.gPrev.x, dz = this.pos.z - this.gPrev.z;
      if (Math.hypot(dx, dz) > 3) this.feet = null;
      else {
        const k = 1 - Math.exp(-14 * dt);
        this.gVel.x += (dx / dt - this.gVel.x) * k; this.gVel.z += (dz / dt - this.gVel.z) * k;
      }
    }
    (this.gPrev ||= new THREE.Vector3()).copy(this.pos);
    if (!this.alive) this.gVel.set(0, 0, 0);
    this.gSpeed = Math.hypot(this.gVel.x, this.gVel.z);
    if (this.gPrevF !== null && this.gPrevF !== undefined && dt > 1e-5 && this.alive) {
      const dpf = wrap(this.facing - this.gPrevF);
      this.gYawV ||= 0;
      if (Math.abs(dpf) < 1) this.gYawV += (dpf / dt - this.gYawV) * (1 - Math.exp(-GAIT95.yawRate * dt));
    } else this.gYawV = 0;
    this.gPrevF = this.facing;
    if (!this.alive) this.gYawV = 0;
    const dead53 = S === 'dead' && !!this.d53 && DEATH53.on;
    this.headDrop += (headDrop - this.headDrop) * (1 - Math.exp(-(S === 'scoop' ? 30 : dead53 ? 24 : 10) * dt));
    this.headTurn += (headTurn - this.headTurn) * (1 - Math.exp(-(S === 'sweep' || S === 'scoop' || dead53 ? 40 : S === 'rage' ? 22 : 10) * dt));
    if (this.tempered && this.alive) {
      const T3 = TEMPER203;
      this.temperPh = ((this.temperPh || 0) + dt) % 1000;
      const fl = (T3.glowFloor + T3.glowPulse * Math.sin(this.temperPh * T3.pulseHz * 2 * Math.PI)) * (this.weak ? T3.weakK : 1);
      if (Number.isFinite(fl) && glow < fl) glow = fl;
    }
    this.spineGlow += (glow - this.spineGlow) * (1 - Math.exp(-12 * dt));
    this.flinch = Math.max(0, this.flinch - dt * 4);
    this.joltT = (this.joltT ?? 1) + dt;
    const jk = this.jolt ? this.jolt * joltEnv(this.joltT) : 0;
    if (this.joltT > JOLT_LEN) this.jolt = 0;
    this.flash = Math.max(0, this.flash - dt * 6);
    const GA = GAIT, gs = this.alive ? this.gSpeed : 0, Lw = this.gaitGeo ? this.gaitGeo.L : 0.6;
    const ww = 1 - smooth01((gs - GA.walkTo[0]) / (GA.walkTo[1] - GA.walkTo[0]));
    const gw = smooth01((gs - GA.gallopFrom[0]) / (GA.gallopFrom[1] - GA.gallopFrom[0]));
    const tw = Math.max(0, 1 - ww - gw);
    const gmix = (k) => GA.walk[k] * ww + GA.trot[k] * tw + GA.gallop[k] * gw;
    const gArr = (a) => a[0] * ww + a[1] * tw + a[2] * gw;
    this.gMix = { walk: ww, trot: tw, gallop: gw };
    let gsT = gs;
    if (GAIT95.on && this.feet && this.alive && Math.abs(this.gYawV || 0) > 1e-3) {
      const w = this.gYawV;
      let m = 0;
      for (const n of LEGS) {
        const F = this.feet[n];
        if (F.w <= 0 || F.fresh) continue;
        const ox = F.neutral.x - this.pos.x, oz = F.neutral.z - this.pos.z;
        m = Math.max(m, Math.hypot(this.gVel.x + oz * w, this.gVel.z - ox * w));
      }
      gsT = Math.max(gs, m * GAIT95.turnFoot);
    }
    this.gSpeedT = gsT;
    const duty = gmix('duty'), reach = gmix('reach'), moving = gsT > GA.moveMin;
    this.gHz = moving ? Math.min(gmix('fMax'), Math.max(gmix('fMin') * clamp01(gsT / 0.6), gsT * duty / (2 * Lw * Math.sin(reach)))) : 0;
    this.gPhase = ((this.gPhase || 0) + this.gHz * dt) % 1000;
    this.gait = this.gPhase * Math.PI;
    const offs = {};
    for (const n of LEGS) offs[n] = GA.walk.off[n] * ww + GA.trot.off[n] * tw + GA.gallop.off[n] * gw;
    const Tst = this.gHz > 0 ? duty / this.gHz : 1;
    const g = this.alive ? Math.min(1, this.speed / 3) : 0;
    const swing = Math.sin(this.gait * 2) * 0.6 * g * swingK;
    this.weakK += ((this.weak ? 1 : 0) - this.weakK) * (1 - Math.exp(-3 * dt));
    const wk = this.weakK;
    this.hurtK = (this.hurtK || 0) + ((this.hurt ? 1 : 0) - (this.hurtK || 0)) * (1 - Math.exp(-2 * dt));
    const WD = WOUNDS, lk = Math.max(wk, this.hurtK * WD.limp), limpLeg = this.limpLeg || 'LegBL';
    const limpFore = limpLeg[3] === 'F', limpPlus = limpLeg === 'LegFL' || limpLeg === 'LegBR';
    const limpPhase = Math.max(0, (limpPlus ? -1 : 1) * Math.sin(this.gait * 2));
    const legX = (n) => this.p[n].userData.rest.pos.x;
    const limpRoll = (Math.sign(legX(limpLeg)) || 1) * (Math.sign(legX('LegBL')) || 1);
    let rHY = 0, rHR = 0, rHP = 0, rRoll = 0, rShift = 0, rYaw = 0, rPitch = 0, rLift = 0, rTuck = 0, rTail = 0;
    const RX = this.react;
    if (RX && this.alive) {
      RX.t += dt;
      const e = RX.t < 0.04 ? RX.t / 0.04 : Math.pow(Math.max(0, 1 - (RX.t - 0.04) / Math.max(RX.len - 0.04, 1e-3)), 2);
      const P = WD.react[RX.kind] || {};
      if (RX.kind === 'head') {
        rHY = RX.hs * P.yaw * e; rHR = RX.hs * P.roll * e; rHP = RX.down * P.pitch * e;
      } else if (RX.kind === 'flank') {
        rRoll = P.roll * this.flinchDir * e; rShift = -P.shift * this.flinchDir * e; rYaw = -P.yaw * this.flinchDir * RX.along * e;
        rLift = -P.sink * e; rHY = -0.4 * P.yaw * this.flinchDir * e;
      } else if (RX.kind === 'rear') {
        const hop = Math.sin(Math.PI * clamp01(RX.t / RX.len));
        rPitch = P.pitch * hop; rLift = P.hop * hop; rTuck = P.tuck * hop; rTail = P.tail * e;
        rYaw = P.yaw * this.flinchDir * e;
        if (FREE_TURN.has(S)) this.facing += this.flinchDir * P.turn * dt / RX.len;
      }
      if (RX.t >= RX.len) this.react = null;
    }
    if (!this.fl64) this.fl64 = this.fl64Fresh();
    this.stepFlinch64(dt);
    const FC = this.fl64.ch;
    const f64 = this.f64o || (this.f64o = { sx: 0, roll: 0, sink: 0, yaw: 0, hy: 0, hr: 0, hp: 0 });
    f64.sx = FC.sx.x; f64.roll = FC.roll.x; f64.sink = FC.sink.x; f64.yaw = FC.yaw.x; f64.hy = FC.hy.x; f64.hr = FC.hr.x; f64.hp = FC.hp.x;
    const legW = { LegFL: 1, LegFR: 1, LegBL: 1, LegBR: 1 };
    if (!this.gaitGeo || !this.alive || S === 'dead' || S === 'stagger' || S === 'skid' || S === 'backstep' || S === 'rage' || S === 'roar'
      || this.lieK > 0.03 || (S === 'wander' && this.foraging && this.act === 'shake')) for (const n of LEGS) legW[n] = 0;
    if (hindTuck || rTuck > 0.01) legW.LegBL = legW.LegBR = 0;
    if (S === 'chargeTell' || S === 'goreTell') legW.LegFR = 0;
    if (S === 'scoopTell') legW[this.scoopLeg || 'LegFR'] = 0;
    if (legFRAdd) legW.LegFR = 0;
    if (legFLAdd) legW.LegFL = 0;
    if (this.gaitGeo && !this.feet) {
      this.feet = {};
      for (const n of LEGS) this.feet[n] = { w: legW[n], planted: true, fresh: true, anchor: new THREE.Vector3(), from: new THREE.Vector3(), target: new THREE.Vector3(), hoof: new THREE.Vector3(), neutral: new THREE.Vector3(), t: 0, T: 0.3, stanceT: 0, shuffle: false, th: 0, sy: 1, cyc: -1 };
    }
    if (this.feet) for (const n of LEGS) {
      const F = this.feet[n];
      F.w += (legW[n] - F.w) * (1 - Math.exp(-GA.wRate * dt));
      if (legW[n] === 0 && F.w < 0.03) F.w = 0;
    }
    const wl = (n) => (this.feet ? this.feet[n].w : 0);
    const wm = (wl('LegFL') + wl('LegFR') + wl('LegBL') + wl('LegBR')) / 4;
    let nStance = 4, gRollT = 0, limpLoad = 0;
    if (this.feet) {
      nStance = 0;
      for (const n of LEGS) {
        const F = this.feet[n], GL = this.gaitGeo.legs[n];
        if (F.planted || F.w <= 0) nStance++;
        else gRollT -= GL.side * (GL.fore ? 1 : 0.5) * Math.sin(Math.PI * clamp01(F.t / F.T)) * F.w;
      }
      const Fl = this.feet[limpLeg];
      limpLoad = Fl.planted ? Math.sin(Math.PI * clamp01(Fl.stanceT / (Tst * (1 - GA.limpDuty * lk)))) : 0;
    }
    gRollT *= gmix('roll');
    {
      const sdt = Math.min(dt, 0.05), bobT = GA.flight * gw * (nStance === 0 ? 1 : 0);
      this.bobV += (-GA.bobW * GA.bobW * (this.bobY - bobT) - 2 * GA.bobZeta * GA.bobW * this.bobV) * sdt; this.bobY += this.bobV * sdt;
      this.gRollV += (-GA.rollW * GA.rollW * (this.gRoll - gRollT) - 2 * GA.rollZeta * GA.rollW * this.gRollV) * sdt; this.gRoll += this.gRollV * sdt;
      if (!this.alive) { this.bobY = this.bobV = this.gRoll = this.gRollV = 0; }
    }
    const gPitch = gw * GA.gallopPitch * Math.sin(2 * Math.PI * (this.gPhase - 0.25)) * clamp01(gs / 3);
    const gNod = (GA.walk.nod * ww + GA.trot.nod * tw) * Math.cos(4 * Math.PI * (this.gPhase - offs.LegFL - 0.05)) * clamp01(gs / 0.4);
    tailUp = Math.max(tailUp, gw * GA.tailUp * wm);
    const legSw = { LegFL: swing, LegBR: swing, LegFR: -swing, LegBL: -swing };
    legSw[limpLeg] *= 1 - 0.75 * lk;
    for (const n of LEGS) legSw[n] *= 1 - wl(n);
    this.p.LegFL.rotation.x = legSw.LegFL;
    this.p.LegBR.rotation.x = legSw.LegBR;
    this.p.LegFR.rotation.x = legSw.LegFR + (S === 'chargeTell' ? this.pawLeg : S === 'goreTell' ? -Math.abs(this.pawLeg) : 0);
    this.p.LegBL.rotation.x = legSw.LegBL;
    if (hindTuck) { this.p.LegBL.rotation.x = -0.55 * hindTuck; this.p.LegBR.rotation.x = -0.55 * hindTuck; }
    if (rTuck) { this.p.LegBL.rotation.x -= rTuck; this.p.LegBR.rotation.x -= rTuck; }
    if (deadLegs) { this.p.LegFL.rotation.x = deadLegs[0]; this.p.LegFR.rotation.x = deadLegs[1]; this.p.LegBL.rotation.x = deadLegs[2]; this.p.LegBR.rotation.x = deadLegs[3]; }
    if (poseLegs) { this.p.LegFL.rotation.x += poseLegs[0]; this.p.LegFR.rotation.x += poseLegs[1]; this.p.LegBL.rotation.x += poseLegs[2]; this.p.LegBR.rotation.x += poseLegs[3]; }
    this.p.LegFR.rotation.x += legFRAdd; this.p.LegFL.rotation.x += legFLAdd;
    const hk = Math.max(wk, this.hurtK * WD.breathe);
    this.breathPh = ((this.breathPh || 0) + dt * (wk > 0.5 ? 4.2 : WD.pantRate)) % (Math.PI * 2);
    const heave = this.alive ? hk * Math.sin(this.breathPh) * (1 - 0.6 * g) : 0;
    const b75 = this.breath75Update(dt, ctx, ev);
    const g95 = this.g95o || (this.g95o = { ix: 0, ir: 0, ip: 0 });
    g95.ix = 0; g95.ir = 0; g95.ip = 0;
    if (GAIT95.on && this.alive) {
      const C = GAIT95, sf = Math.sin(this.facing), cf = Math.cos(this.facing);
      const lat = this.gVel.x * cf - this.gVel.z * sf, fwd = this.gVel.x * sf + this.gVel.z * cf;
      const crabT = PIVOT_STATES.has(S) && Math.abs(lat) > 0.25 ? Math.max(-C.crabMax, Math.min(C.crabMax, Math.atan2(lat, Math.abs(fwd) + 1.2))) : 0;
      this.g95Crab = (this.g95Crab || 0) + (crabT - (this.g95Crab || 0)) * (1 - Math.exp(-C.crabRate * dt));
      const calm = (S === 'wander' || S === 'alert' || S === 'stalk' || S === 'bay') && this.lieK < 0.05 && (this.gSpeedT || 0) < GAIT.moveMin;
      this.g95Idle = (this.g95Idle || 0) + ((calm ? 1 : 0) - (this.g95Idle || 0)) * (1 - Math.exp(-1.5 * dt));
      if (calm) this.g95IdleT = (this.g95IdleT || 0) + dt;
      const T = this.g95IdleT || 0, ik = this.g95Idle;
      const s = Math.sin(2 * Math.PI * C.idleRate[0] * T) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.071 * T + 1.3));
      const fb = Math.sin(2 * Math.PI * C.idleRate[1] * T + 0.7);
      g95.ix = C.idleShift[0] * s * ik; g95.ir = -C.idleShift[1] * s * ik; g95.ip = C.idleShift[2] * fb * ik;
    } else this.g95Crab = 0;
    this.p.Head.rotation.set(this.headDrop + wk * 0.18 - rear * 0.2 + heave * 0.05 + headNod + rHP + wm * (gNod - gPitch * GA.headSteady) + o54.hp + f64.hp + b75.hp, this.headTurn + this.flinch * 0.3 * this.flinchDir + rHY + o54.hy + f64.hy + b75.hy - wm * this.g95Crab * GAIT95.crabHead, headRoll + rHR + o54.hr + f64.hr + b75.hr);
    if (S !== 'stagger' && S !== 'dead') {
      const limpG = g * clamp01((6 - this.speed) / 3);
      const limp = lk * ((1 - wm) * limpPhase + wm * limpLoad) * limpG;
      this.p.Body.rotation.x = kickPitch - rear * 0.35 + bodyPitch + (1 - wm) * Math.abs(Math.cos(this.gait * 2)) * 0.03 * g + wm * gPitch + limp * (limpFore ? 0.05 : -0.05) + rPitch + heave * 0.012 + o54.bp + wm * (this.g95VaultP + g95.ip);
      this.p.Body.rotation.z = jk * JOLT.roll * this.flinchDir + limp * 0.09 * limpRoll + bodyRoll + rRoll + wm * this.gRoll + o54.br + f64.roll + wm * g95.ir;
      this.p.Body.position.y = this.p.Body.userData.rest.pos.y + rear * 0.25 - bodySink + (1 - wm) * Math.abs(Math.sin(this.gait * 2)) * 0.05 * g + wm * this.bobY - limp * 0.07 + heave * 0.025 - jk * JOLT.drop + rLift - o54.bs - f64.sink + wm * (this.g95VaultY - this.g95Drop) / BS;
    } else if (S === 'stagger') {
      this.p.Body.rotation.z += f64.roll;
    }
    this.p.Body.position.x = this.p.Body.userData.rest.pos.x - jk * JOLT.shove * this.flinchDir + rShift + wm * this.gRoll * GA.swayShift + o54.bx + f64.sx + wm * g95.ix / BS;
    this.p.Body.rotation.y = -jk * JOLT.twist * this.flinchDir + rYaw + o54.by + f64.yaw + wm * this.g95Crab;
    this.p.Body.position.z = this.p.Body.userData.rest.pos.z + o54.bz;
    if (this.wounds.length) {
      for (const w of this.wounds) w.age += dt;
      this.writeWounds();
      if (this.hurtK > 0.5 && this.alive && dt > 0 && Math.random() < dt * (this.speed > 0.5 ? WD.drip[1] : WD.drip[0])) this.dripBlood();
    }
    if (this.dripQ.length) {
      for (let i = this.dripQ.length - 1; i >= 0; i--) {
        const q = this.dripQ[i];
        q.t -= dt;
        if (q.t > 0) continue;
        this.dripQ.splice(i, 1);
        if (q.trail && this.fx.bloodTrail) this.fx.bloodTrail.drop(q.p, q.s);
        else if (this.fx.stains?.drip) this.fx.stains.drip(q.p, q.s);
      }
    }
    if (!this.weak && !(this.hurt && !this.enraged)) this.breath = 0.7;
    else if (BREATH_STATES.has(S)) {
      this.breath -= dt;
      if (this.breath <= 0) {
        this.breath = Math.max(1.4, 1.8 / (1 + 0.6 * g));
        const snout = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(this.forwardVec(), 0.4 * BS);
        snout.y -= 0.15 * BS;
        this.fx.particles.burst('breath', snout, this.weak ? 3 : 2, { speed: 0.9, up: 0.25, spread: 0.15 });
        if (this.weak && ctx.sfx.wheeze) ctx.sfx.wheeze();
      }
    }
    if (this.alive && this.enraged && !this.weak && (BREATH_STATES.has(S) || S === 'scoopRecover' || (S === 'rage' && this.t > RAGE.shakeTo))) {
      this.steamT -= dt;
      if (this.steamT <= 0) {
        const R = RAGE;
        this.steamT = (R.steamEvery[0] + Math.random() * (R.steamEvery[1] - R.steamEvery[0])) * (1 - (1 - WOUNDS.steamMul) * (this.hurtK || 0));
        const f = this.forwardVec();
        const snout = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(f, 0.55 * BS);
        snout.y = Math.max(snout.y - 0.15 * BS, heightAt(snout.x, snout.z) + 0.2);
        this.fx.particles.burst('breath', snout, R.steamPuffs, { speed: 1.2, up: 0.35, spread: 0.2, size: R.steamSize, dir: f.clone().setY(-0.25) });
      }
    }
    this.p.Tail.rotation.x = 0.3 + Math.sin(this.t * 5) * 0.2 - tailUp * 1.3 + (tailUp > 0.5 ? Math.sin(this.t * 40) * 0.15 : 0) - rTail;
    if (dead53) {
      const lk = smooth01(this.t / 0.6), fa = this.t - DEATH.fall[1];
      this.p.Tail.rotation.x = this.p.Tail.rotation.x * (1 - lk) + DEATH53.tailDroop * lk - (fa > 0 ? 0.35 * Math.exp(-6 * fa) * Math.sin(fa * 14) : 0);
    }
    this.p.Tail.rotation.y = this.p.Tail.userData.rest.rot.y + tailSwish;
    if (this.mudT > 0) this.mudT -= dt;
    this.mud = clamp01((this.mudT || 0) / (LIFE.wallow.muddy * 0.5));
    if (this.mudT > 0 && Math.abs(this.rollK || 0) > 0.35) {
      this.mudFlank ||= [0, 0];
      this.mudFlank[(this.rollK > 0) !== COAT_WET.rollFlip ? 0 : 1] = 1;
    }
    this.applyMud();
    if (this.alive && this.mud > 0.6 && this.speed > 0.2 && Math.random() < dt * 2.5) {
      const p = this.pos.clone().addScaledVector(this.forwardVec(), (Math.random() - 0.5) * 1.4 * BS).setY(this.pos.y + 0.55 * BS);
      this.fx.particles.burst('mud', p, 1, { speed: 0.3, up: -0.5, spread: 0.6 });
    }
    if (this.alive && this.enraged && Math.random() < dt * 14) {
      const top = this.pos.clone().addScaledVector(this.forwardVec(), (Math.random() - 0.3) * 1.4 * BS).setY(this.pos.y + 1.9 * BS);
      this.fx.particles.burst('ember', top, 1, { speed: 0.4, up: 1.2, spread: 0.6 });
    }
    if (this.alive && S === 'chargeTell') {
      const T = this.tellLen(), k = clamp01(this.t / T);
      if (Math.random() < dt * (18 + 50 * k)) {
        const top = this.pos.clone().addScaledVector(this.forwardVec(), (Math.random() - 0.5) * 1.6 * BS).setY(this.pos.y + 1.8 * BS);
        this.fx.particles.burst('ember', top, 1 + (k > 0.6 ? 1 : 0), { speed: 0.6 + k, up: 2.2 + 2 * k, spread: 0.5 });
      }
    }
    this.root.rotation.order = 'YXZ';
    const fx = Math.sin(this.facing) * BS, fz = Math.cos(this.facing) * BS;
    let hf = heightAt(this.pos.x + fx, this.pos.z + fz), hb = heightAt(this.pos.x - fx, this.pos.z - fz);
    let hr = heightAt(this.pos.x + fz * 0.6, this.pos.z - fx * 0.6), hl = heightAt(this.pos.x - fz * 0.6, this.pos.z + fx * 0.6);
    if (BOAR210.on && this.pos.z > 109) {
      const hc = heightAt(this.pos.x, this.pos.z);
      hf = riseClamp(hf, hc, BS); hb = riseClamp(hb, hc, BS); hr = riseClamp(hr, hc, 0.6 * BS); hl = riseClamp(hl, hc, 0.6 * BS);
    }
    this.root.rotation.x = -Math.atan2(hf - hb, 2 * BS);
    this.root.rotation.z = Math.atan2(hr - hl, 1.2 * BS) * 0.8;
    this.root.rotation.y = this.facing;
    if (dead53) {
      const A = this.d53, k = A.fallK, P = DEATH53, fd = this.flinchDir || 1;
      const sx = Math.sin(this.facing), sz = Math.cos(this.facing), rx = sz, rz = -sx;
      const off = -P.lieShift * BS * fd * k;
      const cx = this.pos.x + rx * off, cz = this.pos.z + rz * off, L = BS, Wd = 0.6 * BS;
      const lf = heightAt(cx + sx * L, cz + sz * L), lb = heightAt(cx - sx * L, cz - sz * L);
      const lr = heightAt(cx + rx * Wd, cz + rz * Wd), ll = heightAt(cx - rx * Wd, cz - rz * Wd);
      const sF = (lf - lb) / (2 * L), sR = (lr - ll) / (2 * Wd), hc = (lf + lb + lr + ll) / 4;
      let lift = 0;
      for (const a of [-0.95, -0.5, 0, 0.5, 0.95]) for (const b of [-0.4, 0, 0.4]) {
        const px = cx + (sx * a + rx * b) * BS, pz = cz + (sz * a + rz * b) * BS;
        lift = Math.max(lift, heightAt(px, pz) - (hc + a * BS * sF + b * BS * sR));
      }
      lift = Math.max(0, lift - P.sinkTol);
      A.lift += (lift - A.lift) * (1 - Math.exp(-14 * dt));
      this.root.rotation.x += (-Math.atan(sF) - this.root.rotation.x) * k;
      this.root.rotation.z += (Math.atan(sR) - this.root.rotation.z) * k;
      const y0 = heightAt(this.pos.x, this.pos.z), yLie = hc - off * sR + A.lift;
      this.pos.y = y0 + (yLie - y0) * k;
    }
    if (this.feet) this.solveGait(dt, S, ctx, ev, { duty, reach, gw, ww, tw, moving, Tst, offs, lift: gmix('lift'), heavy: gmix('heavy'), dust: gArr(GA.dust), sound: gArr(GA.sound), lk, limpLeg });
    if (BEAST139.on && this.feet) this.ground150(S, dead53);
    for (const m of this.spines) m.emissiveIntensity = Math.max(0.05, this.spineGlow);
    if (this.crest220 && Number.isFinite(this.spineGlow)) this.crest220.uGlow.value = this.spineGlow;
    const eyeLife = S === 'dead' ? 1 - clamp01(this.t / DEATH.glowFade) : 1;
    {
      const life = S === 'dead' ? (dead53 ? 1 - (this.eyeShut || 0) : 1 - 0.6 * (1 - eyeLife)) : 1;
      const rageT = this.alive && (this.enraged || S === 'rage') ? 1 : 0;
      this.rage59 = (this.rage59 || 0) + (rageT - (this.rage59 || 0)) * (1 - Math.exp(-FACE59.rageRate * dt));
      const pantT = this.alive && (BREATH_STATES.has(S) && S !== 'wander' && S !== 'stalk' && S !== 'bay' || S === 'scoopRecover' || (S === 'rage' && this.t > RAGE.shakeTo) || (this.weak || this.hurt) && BREATH_STATES.has(S)) ? 1 : 0;
      const tau = pantT > (this.pant59 || 0) ? FACE59.pantRise : FACE59.pantFall;
      this.pant59 = (this.pant59 || 0) + (pantT - (this.pant59 || 0)) * (1 - Math.exp(-dt / Math.max(tau, 1e-3)));
      if (!this.alive && S !== 'dead') this.pant59 = 0;
      face59V.set(1, life, this.rage59, this.pant59);
    }
    for (const m of this.eyes) {
      if (m.emissive) {
        m.userData.eyeE0 ??= m.emissive.clone();
        if (this.enraged) m.emissive.setRGB(RAGE.eyeRed[0], RAGE.eyeRed[1], RAGE.eyeRed[2]); else m.emissive.copy(m.userData.eyeE0);
      }
      m.emissiveIntensity = (this.enraged ? RAGE.eyeGlow : EYE.restGlow) * eyeLife + (this.eyeFlash || 0) * 6;
      const shut = dead53 ? (this.eyeShut || 0) : 0;
      if (m.color && (shut > 0 || m.userData.shut53)) {
        m.userData.shut53 = shut > 0;
        m.userData.rough53 ??= m.roughness;
        const L = DEATH53.lidCol;
        m.color.setRGB(EYE.col[0] + (L[0] - EYE.col[0]) * shut, EYE.col[1] + (L[1] - EYE.col[1]) * shut, EYE.col[2] + (L[2] - EYE.col[2]) * shut);
        m.roughness = m.userData.rough53 + (0.95 - m.userData.rough53) * shut;
        m.emissiveIntensity *= 1 - shut;
      }
    }
    for (const m of this.hideMats) {
      if (this.spines.includes(m) || this.eyes.includes(m)) continue;
      if (m.userData.spineGlowU) m.userData.spineGlowU.value = this.spineGlow;
      m.emissive.setRGB(this.flash, this.flash * 0.7, this.flash * 0.5);
      m.emissiveIntensity = this.flash * (this.flashGain ?? 0.035);
    }
    this.updateMane66(dt, S);
    return ev;
  }
  chargeLength() { return this.chargeLen || 16; }
  tellLen() { return this.lastStand ? FLEE.bayTell : this.tellRaged ? 0.85 : 1.15; }
  forwardVec() { return new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing)); }
  tell110Pose(g, S, t, dt, pantLen, ctx) {
    const C = TELL110;
    let splay = 0;
    if (S === 'goreTell') {
      const P = C.gore, gs = this.goreSide || 1, c = easeOut(clamp01(t / P.in));
      const champ = t < P.champTo ? P.champ * Math.max(0, Math.sin(t * P.champHz * 2 * Math.PI)) : 0;
      g.hr += P.cock * gs * c; g.hy += P.turn * gs * c; g.hp += P.drop * c + champ;
      g.bp -= P.haunch * c; g.bs += P.sink * c; g.bz -= P.back * c;
    } else if (S === 'gore') {
      const P = C.gore, gs = this.goreSide || 1, e = easeOut(clamp01(t / 0.35));
      g.hr += P.cock * gs * (1 - 2 * e); g.hy += P.turn * gs * (1 - 1.8 * e); g.hp += P.drop * (1 - e);
      g.bp -= P.haunch * (1 - e) * (1 - e); g.bs += P.sink * (1 - e); g.bz -= P.back * (1 - e);
    } else if (S === 'sweepTell') {
      const P = C.sweep, T = this.tellRaged ? 0.5 : 0.65, s = this.sweepSide || 1, c = easeOut(clamp01(t / T));
      g.hy -= P.turn * s * c; g.hp -= P.lift * c; g.hr -= P.roll * s * c;
      g.by -= P.coil * s * c; g.bs += P.sink * c; g.bp += P.fore * c;
      splay = smooth01(t / (T * 0.5));
    } else if (S === 'sweep') {
      const P = C.sweep, s = this.sweepSide || 1, e = easeOut(clamp01(t / 0.22));
      g.hy += P.turn * s * (-1 + 1.8 * e); g.hp -= P.lift * (1 - e); g.hr += P.roll * s * (-1 + 2 * e);
      g.by += P.coil * s * (-1 + 2 * e); g.bs += P.sink; g.bp += P.fore * (1 - e);
      splay = 1;
    } else if (S === 'sweepRecover') {
      splay = 1 - smooth01(t / 0.35);
    }
    if (pantLen > 0 && (S === 'goreRecover' || S === 'sweepRecover')) {
      const P = C.open, down = 0.55 * pantLen;
      const env = smooth01(t / 0.2) * (1 - smooth01((t - down) / (0.45 * pantLen)));
      g.hp += P.hang * env; g.bs += P.sink * env;
      if (Number.isFinite(t) && dt > 0 && t < down) {
        const at = t - P.first, nPuff = at >= 0 ? Math.floor(at / P.every) : -1;
        if (nPuff >= 0 && nPuff !== this.t110Open) {
          this.t110Open = nPuff;
          if (this.fx.particles && this.p.Head) {
            const f = T110_F.set(Math.sin(this.facing), 0, Math.cos(this.facing));
            const snout = this.p.Head.getWorldPosition(T110_V).addScaledVector(f, 0.45 * BS);
            snout.y = Math.max(snout.y - 0.25 * BS, heightAt(snout.x, snout.z) + 0.12);
            f.y = -0.5;
            this.fx.particles.burst('breath', snout, P.puffs, { speed: P.speed, up: 0.25, spread: 0.35, size: P.size, dir: f });
            this.t110Puffs = (this.t110Puffs || 0) + 1;
          }
          if (nPuff === 0 && ctx && ctx.sfx && ctx.sfx.pant110) { ctx.sfx.pant110(P.pant, Math.max(2, Math.min(4, Math.round(down / 0.2)))); this.t110Snd = (this.t110Snd || 0) + 1; }
        }
      }
    }
    const k = 1 - Math.exp(-C.sweep.splayRate * Math.max(0, dt));
    this.t110Sp = (this.t110Sp || 0) + (splay - (this.t110Sp || 0)) * k;
    if (!Number.isFinite(this.t110Sp)) this.t110Sp = 0;
  }
  tell54Pose(dt, tired, speedUp, ctx) {
    const C = TELL54, S = this.state, t = this.t;
    const o = (this.t54 ||= { hp: 0, hy: 0, hr: 0, bp: 0, bs: 0, br: 0, by: 0, bx: 0, bz: 0, tail: 0, quill: 0 });
    const g = { hp: 0, hy: 0, hr: 0, bp: 0, bs: 0, br: 0, by: 0, bx: 0, bz: 0, tail: 0, quill: 0 };
    const first = this.t54Prev !== S;
    let rate = C.rate.rest, slack = 0, pantLen = 0, shape = false;
    if (C.on && this.alive) {
      g.quill = this.enraged ? C.quillRest : 0;
      if (S === 'chargeTell') {
        const P = C.charge, T = this.tellLen(), k = clamp01(t / T);
        const down = easeOut(clamp01(t / 0.3)), gather = smooth01(t / 0.35);
        const rock = smooth01((k - P.rockFrom) / (P.rockTo - P.rockFrom));
        g.bz = -P.gatherZ * gather - P.rockZ * rock;
        g.bp = -P.rockPitch * rock;
        g.bs = -P.rockLift * rock;
        g.hp = P.head * down + P.rockPitch * 0.9 * rock;
        g.br = P.shiver * Math.sin(t * 38) * rock;
        g.quill = Math.max(g.quill, 0.35 * down + 0.65 * smooth01(k / 0.8)) * (1 + 0.06 * Math.sin(t * 31) * k);
        g.tail = 0.4 * down + P.tail * rock;
        rate = C.rate.tell; slack = C.slack; shape = true;
      } else if (S === 'charging') {
        g.quill = 1; g.tail = 0.3;
      } else if (S === 'skid') {
        g.quill = 0.6;
      } else if (S === 'recover') {
        pantLen = 1.6 * tired / speedUp;
      } else if (S === 'sweepTell') {
        const P = C.sweep, T = this.tellRaged ? 0.5 : 0.65, c = easeOut(clamp01(t / T)), s = this.sweepSide || 1;
        const hold = smooth01((t / T - 0.7) / 0.25);
        g.by = -P.coil * s * c; g.br = P.lean * s * c + 0.01 * Math.sin(t * 36) * hold;
        g.hp = P.head * c; g.hy = -P.headTurn * s * c; g.bs = P.sink * c; g.bp = P.pitch * c;
        g.quill = Math.max(g.quill, 0.7 * c); g.tail = 0.3 * c;
        rate = C.rate.tell; slack = C.slack; shape = true;
      } else if (S === 'sweep') {
        const P = C.sweep, k = clamp01(t / 0.22), e = easeOut(k), arc = Math.sin(Math.PI * k), s = this.sweepSide || 1;
        g.by = P.coil * s * (-1 + (1 + P.over) * e);
        g.br = P.lean * s * (1 - 2 * e);
        g.hp = P.head * (1 - e) + 0.08 * arc; g.hy = P.headTurn * s * (0.8 * e - (1 - e));
        g.bs = P.sink + P.dip * arc; g.bp = P.pitch * (1 - e);
        g.quill = 1; g.tail = 0.5;
        rate = C.rate.strike; slack = C.slack; shape = true;
        if (t - dt < 0.09 && t >= 0.09) {
          const side = new THREE.Vector3(Math.cos(this.facing), 0.3, -Math.sin(this.facing)).multiplyScalar(s);
          this.fx.particles.burst('dust', this.legWorld(this.nearForeLeg(s)), 4, { speed: 1.8, up: 0.8, spread: 0.6, dir: side });
        }
      } else if (S === 'sweepRecover') {
        const P = C.sweep, s = this.sweepSide || 1;
        g.by = P.coil * s * P.over * (1 - smooth01(t / 0.45));
        g.hy = P.headTurn * 0.8 * s * (1 - smooth01(t / 0.35));
        g.hp = 0.06 * (1 - smooth01(t / 0.4));
        shape = true; pantLen = 0.75 * tired / speedUp;
      } else if (S === 'goreTell') {
        if (first || !this.goreSide) this.goreSide = this.nearForeLeg(1) === 'LegFR' ? 1 : -1;
        const P = C.gore, T = this.tellRaged ? 0.55 : 0.7, k = clamp01(t / T), gs = this.goreSide, c = easeOut(clamp01(t / 0.3));
        const rock = smooth01((k - 0.68) / 0.27);
        g.hy = P.turn * gs * c; g.hr = P.roll * gs * c; g.br = P.lean * gs * c; g.bx = -P.shift * gs * c;
        g.hp = P.head * c + P.rockPitch * 0.9 * rock; g.bs = P.sink * c; g.bp = -P.rockPitch * rock; g.bz = -P.rockZ * rock;
        g.quill = Math.max(g.quill, 0.4 + 0.6 * k); g.tail = 0.5 * c;
        rate = C.rate.tell; slack = C.slack; shape = true;
      } else if (S === 'gore') {
        const P = C.gore, k = clamp01(t / 0.35), e = easeOut(k), gs = this.goreSide || 1, hook = smooth01((k - 0.3) / 0.5);
        g.hy = P.turn * gs * (1 - 1.8 * e); g.hr = P.roll * gs * (1 - 2 * e); g.br = P.lean * gs * (1 - 2 * e);
        g.hp = -P.hook * hook;
        g.bp = P.drive * Math.sin(Math.PI * Math.min(1, k / 0.4)) - P.lift * hook;
        g.quill = 1; g.tail = 0.6;
        rate = C.rate.strike; shape = true;
      } else if (S === 'goreRecover') {
        pantLen = (this.enraged ? 0.95 : 1.2) * tired;
      } else if (S === 'scoopTell') {
        const P = C.scoop, T = RAGE.scoopTell, k = clamp01(t / T), s = this.scoopSide || 1, c = easeOut(clamp01(t / (T * 0.6)));
        const cock = smooth01((k - 0.7) / 0.25);
        g.hp = P.head * c; g.hy = P.turn * s * c; g.br = P.lean * s * c; g.bx = -P.shift * s * c; g.by = P.coil * s * c;
        g.bs = P.sink * c; g.bp = P.pitch * c; g.hr = P.cock * s * cock;
        g.quill = Math.max(g.quill, 0.5 + 0.5 * k); g.tail = 0.4 * c;
        rate = C.rate.tell; slack = C.slack; shape = true;
      } else if (S === 'scoop') {
        const P = C.scoop, k = clamp01(t / RAGE.swingLen), e = easeOut(k), arc = Math.sin(Math.PI * k), s = this.scoopSide || 1;
        g.hr = s * (P.cock - P.twist * e);
        g.bp = -P.lift * arc + P.pitch * (1 - e); g.bs = P.sink * (1 - e) - P.rise * arc;
        g.by = s * (P.coil * (1 - e) + P.swing * arc);
        g.br = P.lean * s * (1 - e) - P.throwRoll * s * arc; g.bx = P.shift * s * (arc - (1 - e));
        g.hp = P.head * (1 - e); g.hy = P.turn * s * (1 - e);
        g.quill = 1; g.tail = 0.6;
        rate = C.rate.strike; shape = true;
      } else if (S === 'scoopRecover') {
        pantLen = RAGE.open * tired;
      } else if (S === 'kickTell') {
        const P = C.kick, T = this.tellRaged ? 0.45 : 0.6, c = easeOut(clamp01(t / T));
        g.bz = P.fwd * c; g.bp = P.pitch * c; g.hp = P.head * c; g.bs = P.sink * c;
        g.quill = Math.max(g.quill, 0.5 * c);
        rate = C.rate.tell; slack = C.slack; shape = true;
      } else if (S === 'kick') {
        const P = C.kick;
        g.bz = P.fwd; g.bp = P.pitch + P.buck * Math.sin(Math.PI * clamp01(t / 0.35)); g.hp = P.head; g.bs = P.sink;
        g.quill = 1;
        rate = C.rate.strike; slack = C.slack; shape = true;
      } else if (S === 'kickRecover') {
        pantLen = 0.95 * tired / speedUp;
      } else if (S === 'rage') {
        g.quill = t < RAGE.brace ? 0.5 * t / RAGE.brace : 1;
      } else if (S === 'bay') {
        g.quill = 0.5;
      } else if (WILD165.on && (S === 'alert' || (S === 'wander' && this.foraging && this.act === 'watch165'))) {
        g.quill = Math.max(g.quill, WILD165.alertQuill);
      }
      if (shape) {
        const A = this.enraged ? C.rageMul : 1;
        for (const key of T54_KEYS) g[key] *= A;
      }
      if (TELL110.on) this.tell110Pose(g, S, t, dt, pantLen, ctx);
      if (pantLen > 0) {
        const P = C.pant, env = smooth01(t / 0.2) * (1 - smooth01((t - 0.55 * pantLen) / (0.45 * pantLen)));
        this.t54Ph = (this.t54Ph || 0) + dt * P.hz * (this.enraged ? 1.2 : 1) * 2 * Math.PI;
        const hv = 0.5 + 0.5 * Math.sin(this.t54Ph);
        g.bs += P.sink * hv * env; g.hp += (P.head + P.nod * hv) * env; g.bp += P.pitch * hv * env;
        const cyc = Math.floor(this.t54Ph / (2 * Math.PI));
        if (cyc !== this.t54Cyc) {
          this.t54Cyc = cyc;
          if (env > 0.3 && !this.weak && cyc % P.puffEvery === 0 && this.fx.particles) {
            const f = this.forwardVec();
            const snout = this.p.Head.getWorldPosition(new THREE.Vector3()).addScaledVector(f, 0.45 * BS);
            snout.y = Math.max(snout.y - 0.2 * BS, heightAt(snout.x, snout.z) + 0.15);
            this.fx.particles.burst('breath', snout, P.puffs, { speed: 0.8, up: 0.2, spread: 0.2, dir: f.clone().setY(-0.4) });
          }
        }
      }
    }
    const kk = 1 - Math.exp(-rate * dt);
    for (const key of T54_KEYS) o[key] += (g[key] - o[key]) * kk;
    o.tail += (g.tail - o.tail) * kk;
    o.quill += (g.quill - o.quill) * (1 - Math.exp(-Math.max(rate, 12) * dt));
    TELL_U.uQuillRaise.value.set(o.quill * C.quillLen, o.quill * C.quillTilt);
    this.t54Slack = C.on && this.alive ? slack : 0;
    this.t54Prev = S;
    return o;
  }
  legWorld(name) {
    const v = new THREE.Vector3(), F = this.feet?.[name];
    if (F && F.w > 0.5 && !F.fresh) v.copy(F.planted ? F.anchor : F.hoof); else this.p[name].getWorldPosition(v);
    v.y = heightAt(v.x, v.z) + 0.1; return v;
  }
  ground150(S, dead53) {
    const T = BEAST150, geo = this.gaitGeo, B = this.p.Body;
    if (!geo) return;
    const fit = (this.h150 ||= { c: 0 });
    if (dead53) {
      const fd = this.flinchDir || 1, k = (this.d53 && this.d53.fallK) || 0;
      for (const n of LEGS) {
        const leg = this.p[n];
        if (geo.legs[n].side * fd < 0) leg.rotation.z = leg.userData.rest.rot.z + fd * T.legLie * k;
      }
      const pts = (this.tk150 ||= this.tuskPts150()), side = fd > 0 ? pts.neg : pts.pos, Hd = this.p.Head;
      const after = this.t - (DEATH.fall[1] + DEATH53.headHit);
      Hd.rotation.y -= fd * fit.c;
      if (side.length && after >= 0 && after < T.headFitFor) {
        const v = (this._g150a ||= new THREE.Vector3());
        Hd.updateWorldMatrix(true, false);
        let low = Infinity;
        for (let i = 0; i < side.length; i += 3) {
          v.set(side[i], side[i + 1], side[i + 2]).applyMatrix4(Hd.matrixWorld);
          low = Math.min(low, v.y - heightAt(v.x, v.z));
        }
        if (Number.isFinite(low)) fit.c = Math.max(-T.headFit, Math.min(T.headFit, fit.c + T.headFitRate * (low + T.tuskIn) / Math.max(0.1, T.headLever)));
      }
      return;
    }
    fit.c = 0;
    if (!this.alive) return;
    B.updateWorldMatrix(true, false);
    const sole = (this._g150a ||= new THREE.Vector3()), hip = (this._g150b ||= new THREE.Vector3());
    for (const n of LEGS) {
      const G = geo.legs[n], leg = this.p[n];
      sole.copy(G.h).multiply(leg.scale).applyQuaternion(leg.quaternion).add(leg.position).applyMatrix4(B.matrixWorld);
      hip.copy(leg.position).applyMatrix4(B.matrixWorld);
      const gap = sole.y - heightAt(sole.x, sole.z), drop = hip.y - sole.y;
      if (!(drop > 0.15) || !Number.isFinite(gap)) continue;
      let k = 1;
      if (gap < -T.soleTol) k = (drop + gap + T.soleTol) / drop;
      else if (S === 'skid' && G.fore && gap > T.soleTol) k = (drop + gap - T.soleTol) / drop;
      if (k !== 1) leg.scale.y = Math.max(G.s0.y * T.legMin, Math.min(G.s0.y * T.legMax, leg.scale.y * k));
    }
  }
  tuskPts150() {
    const out = { neg: [], pos: [] }, g = this.p.Head.geometry, at = g && g.attributes.aTusk, pa = g && g.attributes.position;
    if (!at || !pa) return out;
    const idx = { neg: [], pos: [] };
    for (let i = 0; i < pa.count; i++) if (at.getX(i) > 0.5 || at.getY(i) > 0.5) (pa.getX(i) < 0 ? idx.neg : idx.pos).push(i);
    const N = 48;
    for (const s of ['neg', 'pos']) {
      const pick = new Set();
      for (let d = 0; d < N; d++) {
        const y = 1 - 2 * (d + 0.5) / N, r = Math.sqrt(Math.max(0, 1 - y * y)), a = d * 2.399963, dx = Math.cos(a) * r, dz = Math.sin(a) * r;
        let best = -1, bv = -Infinity;
        for (const i of idx[s]) { const v = pa.getX(i) * dx + pa.getY(i) * y + pa.getZ(i) * dz; if (v > bv) { bv = v; best = i; } }
        if (best >= 0) pick.add(best);
      }
      for (const i of pick) out[s].push(pa.getX(i), pa.getY(i), pa.getZ(i));
    }
    return out;
  }
  solveGait(dt, S, ctx, ev, P) {
    const GA = GAIT, geo = this.gaitGeo, B = this.p.Body, vel = this.gVel, G95 = !!GAIT95.on;
    this.root.updateMatrixWorld(true);
    const inv = (this._gInv ||= new THREE.Matrix4()).copy(B.matrixWorld).invert();
    const tgt = (this._gTgt ||= new THREE.Vector3()), d = (this._gD ||= new THREE.Vector3());
    const plants = [];
    let floatMax = 0, vF = 0, vH = 0;
    if (P.moving) this.standT = 0; else this.standT += dt;
    let swinging = 0;
    for (const n of LEGS) {
      const F = this.feet[n], G = geo.legs[n], leg = this.p[n];
      F.neutral.copy(G.h).multiply(G.s0).add(leg.userData.rest.pos).applyMatrix4(B.matrixWorld);
      F.neutral.y = heightAt(F.neutral.x, F.neutral.z);
      if (F.fresh || F.w <= 0) { F.fresh = false; F.planted = true; F.anchor.copy(F.neutral); F.stanceT = 0; F.hoof.copy(F.neutral); F.th = 0; F.sy = 1; }
      if (!F.planted) swinging++;
    }
    const lift = (F, T, shuffle) => { F.planted = false; F.from.copy(F.anchor); F.t = 0; F.T = Math.max(GA.swingMin, Math.min(0.5, T)); F.shuffle = shuffle; swinging++; };
    const F64 = this.fl64;
    if (F64 && this.alive) {
      if (F64.slide.lengthSq() > 0) for (const n of LEGS) {
        const F = this.feet[n];
        if (F.planted && F.w > 0) { F.anchor.add(F64.slide); F.anchor.y = heightAt(F.anchor.x, F.anchor.z); }
      }
      for (let i = F64.steps.length - 1; i >= 0; i--) {
        const s = F64.steps[i];
        if (F64.t < s.t) continue;
        F64.steps.splice(i, 1);
        const F = this.feet[s.leg];
        if (F && F.planted && F.w > 0.5) { lift(F, GA.shuffleT * 0.8, true); if (this.fl64Last) (this.fl64Last.stepped ||= []).push(s.leg); }
      }
    }
    if (P.moving) {
      for (const n of LEGS) {
        const F = this.feet[n];
        if (!F.planted || F.w <= 0 || F.stanceT < 0.06) continue;
        const duty = P.duty * (1 - GA.limpDuty * (n === P.limpLeg ? P.lk : 0));
        const ph = this.gPhase + P.offs[n], cyc = Math.floor(ph), u = ph - cyc;
        let over = (Math.abs(F.th) > P.reach * GA.overReach || F.sy <= GA.stretch[0] + 0.005) && swinging < 2;
        if (G95 && !over && swinging < 3) {
          const G = geo.legs[n], mx = G.len * Math.sin(P.reach) * GA.overReach * GAIT95.reachLift;
          const ex = Math.hypot(F.anchor.x - F.neutral.x, F.anchor.z - F.neutral.z) / mx, mi = (F.miss || 0) / GAIT95.missLift;
          over = (ex > 1 || mi > 1) && (swinging < 2 || ex > 1.6 || mi > 2 || F.w < 0.95 || P.gw > 0.3);
        }
        if (u >= duty && cyc !== F.cyc) { F.cyc = cyc; lift(F, (1 - u) / this.gHz, false); }
        else if (over) { F.cyc = cyc; lift(F, (1 - P.duty) / this.gHz, false); }
      }
    } else if (swinging === 0) {
      let best = null, be = ((this.standT > GA.settleAfter ? GA.settleErr : GA.shuffleErr) + (this.t54Slack || 0)) * geo.L;
      const err = (F) => (F.w < 0.5 ? 0 : Math.hypot(F.anchor.x - F.neutral.x, F.anchor.z - F.neutral.z) + (G95 ? 2 * (F.miss || 0) : 0));
      for (const n of LEGS) { const e = err(this.feet[n]); if (e > be) { be = e; best = n; } }
      if (best) {
        lift(this.feet[best], GA.shuffleT, true);
        const diag = { LegFL: 'LegBR', LegBR: 'LegFL', LegFR: 'LegBL', LegBL: 'LegFR' }[best], Fd = this.feet[diag];
        if (be > 2 * GA.shuffleErr * geo.L && Fd.planted && err(Fd) > GA.settleErr * geo.L) lift(Fd, GA.shuffleT, true);
      }
    }
    for (const n of LEGS) {
      const F = this.feet[n], G = geo.legs[n], leg = this.p[n], rest = leg.userData.rest;
      if (F.w <= 0) { leg.rotation.z = rest.rot.z; leg.scale.y = G.s0.y; continue; }
      const limp = n === P.limpLeg ? P.lk : 0;
      if (F.planted) { F.stanceT += dt; tgt.copy(F.anchor); }
      else {
        F.t += dt;
        const k = clamp01(F.t / F.T);
        F.target.copy(F.neutral);
        if (!F.shuffle) {
          const lead = Math.max(0, F.T - F.t) + P.Tst * GA.place * (1 - GA.limpReach * limp);
          const mx = G.len * Math.sin(P.reach) * (1 + P.gw * ((G.fore ? GA.foreReach : GA.hindReach) - 1)) * (1 - GA.limpReach * limp);
          let ox = vel.x * lead, oz = vel.z * lead;
          if (G95 && this.gYawV) {
            const a = Math.max(-GAIT95.yawLead, Math.min(GAIT95.yawLead, this.gYawV * lead)), c = Math.cos(a), s = Math.sin(a);
            const rx = F.neutral.x - this.pos.x, rz = F.neutral.z - this.pos.z;
            ox += rx * c + rz * s - rx; oz += -rx * s + rz * c - rz;
          }
          const ol = Math.hypot(ox, oz);
          if (ol > mx) { ox *= mx / ol; oz *= mx / ol; }
          F.target.x += ox; F.target.z += oz;
          F.target.y = heightAt(F.target.x, F.target.z);
        }
        const e = k * k * (3 - 2 * k);
        tgt.lerpVectors(F.from, F.target, e);
        tgt.y = heightAt(tgt.x, tgt.z) + (F.shuffle ? GA.shuffleLift : P.lift) * (1 - GA.limpLift * limp) * G.len * Math.sin(Math.PI * k);
        if (k >= 1) { F.planted = true; F.anchor.copy(F.target); F.stanceT = 0; tgt.copy(F.anchor); plants.push(n); }
      }
      d.copy(tgt).applyMatrix4(inv).sub(rest.pos);
      const hx = G.h.x * G.s0.x, hy = G.h.y * G.s0.y, hz = G.h.z * G.s0.z;
      const sy = Math.min(GA.stretch[1], Math.max(GA.stretch[0], Math.sqrt(Math.max(0, d.lengthSq() - hx * hx - hz * hz)) / -hy));
      const hy2 = hy * sy, R = Math.hypot(hx, hy2);
      const phi = Math.max(-GA.maxSplay, Math.min(GA.maxSplay, wrap(-Math.atan2(hy2, hx) - Math.acos(Math.max(-1, Math.min(1, d.x / R))))));
      const y1 = hx * Math.sin(phi) + hy2 * Math.cos(phi);
      const th = Math.max(-GA.maxPitch, Math.min(GA.maxPitch, wrap(Math.atan2(d.z, d.y) - Math.atan2(hz, y1))));
      F.th = th; F.sy = sy;
      leg.rotation.x += F.w * th;
      leg.rotation.z = rest.rot.z + F.w * phi;
      leg.scale.y = G.s0.y * (1 + F.w * (sy - 1));
      leg.updateMatrixWorld(true);
      F.hoof.copy(G.h).applyMatrix4(leg.matrixWorld);
      if (F.planted) {
        F.miss = Math.max(Math.hypot(F.hoof.x - tgt.x, F.hoof.z - tgt.z), F.hoof.y - tgt.y);
        if (F.w > 0.5) floatMax = Math.max(floatMax, F.hoof.y - tgt.y);
        if (F.w > 0.5 && !F.shuffle) {
          const cr = Math.cos(Math.max(P.reach, 0.15)), v = clamp01((Math.cos(F.th) - cr) / (1 - cr));
          if (G.fore) vF = Math.max(vF, v); else vH = Math.max(vH, v);
        }
      } else F.miss = 0;
    }
    const sp110 = TELL110.on && TELL54.on && this.alive ? (this.t110Sp || 0) : 0;
    if (sp110 > 1e-3) for (const n of LEGS) {
      const G = geo.legs[n];
      if (!G.fore || this.feet[n].w <= 0) continue;
      this.p[n].rotation.z += TELL110.sweep.splay * sp110 * (G.side < 0 ? -1 : 1) * this.feet[n].w;
    }
    if (G95) {
      const dk = floatMax > 0.004 ? 1 - Math.exp(-GAIT95.dropRise * dt) : 1 - Math.exp(-GAIT95.dropFall * dt);
      const dT = floatMax > 0.004 ? Math.min(GAIT95.dropMax, this.g95Drop + floatMax) : 0;
      this.g95Drop += (dT - this.g95Drop) * dk;
      const mk = P.moving && this.alive ? clamp01((this.gSpeedT || 0) / 0.35) : 0, raw = (vF + vH) / 2;
      this.g95VM = (this.g95VM ?? GAIT95.vaultMean) + (raw - (this.g95VM ?? GAIT95.vaultMean)) * (1 - Math.exp(-1.5 * dt));
      const vy = (GAIT95.vaultY[0] * P.ww + GAIT95.vaultY[1] * P.tw + GAIT95.vaultY[2] * P.gw) * (raw - this.g95VM) * mk;
      const vp = -(GAIT95.vaultPitch[0] * P.ww + GAIT95.vaultPitch[1] * P.tw + GAIT95.vaultPitch[2] * P.gw) * (vF - vH) * mk;
      const vk = 1 - Math.exp(-18 * dt);
      this.g95VaultY += (vy - this.g95VaultY) * vk; this.g95VaultP += (vp - this.g95VaultP) * vk;
    } else { this.g95Drop = 0; this.g95VaultY = 0; this.g95VaultP = 0; }
    if (this.gaitDbg) LEGS.forEach((n, i) => {
      const F = this.feet[n], mk = this.gaitDbg[i];
      mk.position.copy(F.w > 0 && F.planted ? F.anchor : F.hoof); mk.position.y += 0.03;
      mk.material.color.setHex(F.w <= 0 ? 0x888888 : F.planted ? 0x33ff55 : 0xffa020);
    });
    this.plantEffects(dt, plants, S, ctx, ev, P);
  }
  plantEffects(dt, plants, S, ctx, ev, P) {
    const GA = GAIT;
    this.gStepT -= dt; this.gFurrowT -= dt;
    for (const n of plants) {
      const F = this.feet[n], fore = n[3] === 'F', sh = F.shuffle;
      const heavy = P.heavy * (fore ? 1 : GA.hindKick) * (sh ? 0.4 : 1) * F.w;
      this.bobV -= GA.plantKick * heavy;
      if (F.w < 0.5 || !this.alive) continue;
      const p = F.anchor.clone(); p.y += 0.06;
      if (S === 'charging') { this.rushStep(n, ctx, ev, p); continue; }
      const nd = sh ? (Math.random() < 0.3 ? 1 : 0) : Math.floor(P.dust) + (Math.random() < P.dust % 1 ? 1 : 0);
      if (nd) this.fx.particles.burst('dust', p, nd, { speed: 0.5 + P.gw * 1.2, up: 0.4 + P.gw * 0.5, spread: 0.4 + P.gw * 0.4, size: 0.45 + 0.35 * P.gw, dir: this.forwardVec().negate().setY(0.3) });
      if (this.gStepT <= 0) {
        this.gStepT = GA.stepGap;
        const pw = P.sound * (fore ? 1 : 0.85) * (sh ? 0.5 : 1);
        if (P.gw > 0.5 && ctx.sfx.hoofPound) ctx.sfx.hoofPound(pw);
        else if (ctx.sfx.hoofStep) ctx.sfx.hoofStep(pw);
      }
    }
  }
  rushStep(leg, ctx, ev, at) {
    const R = RUSH, back = this.forwardVec().negate(), hind = leg[3] === 'B';
    const p = at ? at.clone() : this.legWorld(leg);
    if (!at || (this.gStepT || 0) <= 0) {
      this.gStepT = GAIT.stepGap;
      const drum = CHARGE89.on && this.c89 ? this.c89.drum : 1;
      if (ctx.sfx.hoofPound) ctx.sfx.hoofPound((hind ? 1 : 0.8) * drum); else ctx.sfx.gallop();
    }
    const share = at && this.gHz > 0 ? clamp01(R.stepHz / (4 * this.gHz)) : 1;
    const cnt = (x) => Math.floor(x * share) + (Math.random() < (x * share) % 1 ? 1 : 0);
    this.fx.particles.burst('dust', p, Math.max(1, cnt(R.stepDust)), { speed: 2.2, up: 0.9, spread: 0.8, dir: back.clone().setY(0.2) });
    const nc = cnt(R.stepClods);
    if (nc) this.fx.particles.burst('clod', p, nc, { speed: 3.5, up: 2.2, spread: 0.5, dir: back.clone().setY(0.3) });
    if (hind && (this.gFurrowT || 0) <= 0) {
      this.gFurrowT = at ? 1.6 / R.stepHz : 0;
      this.fx.scars?.spawn(p.clone().addScaledVector(back, R.furrowLen * 0.4), this.facing, R.furrowLen, R.furrowW, R.scarLife);
    }
    if (CHARGE89.on) {
      const C9 = CHARGE89, c9 = this.c89;
      const nt = Math.floor(C9.stepTurf) + (Math.random() < C9.stepTurf % 1 ? 1 : 0);
      back.setY(0.32);
      if (nt) this.fx.particles.burst('turf', p, nt, { speed: 3.2, up: 2, spread: 0.5, dir: back });
      if (c9 && (c9.steps++ % C9.wakeEvery) === 0) this.fx.particles.burst('wake', p, 1, { speed: 1.4, up: 0.3, spread: 0.8, dir: back });
    }
    ev.push({ type: 'rushStep', pos: p });
  }
  charge89Run(hunter, ctx, ev) {
    const C9 = CHARGE89;
    const c9 = this.c89 && this.c89.t0 === this.chargeStart ? this.c89
      : (this.c89 = Object.assign(this.c89 || {}, { t0: this.chargeStart, steps: 0, minD: 99, prevD: 99, passed: false, nearFrames: 0, stops: 0, drum: 1 }));
    const sx = Math.sin(this.facing), sz = Math.cos(this.facing);
    const ax = this.pos.x + sx * SEP.front * BS, az = this.pos.z + sz * SEP.front * BS;
    const bx = this.pos.x + sx * SEP.back * BS, bz = this.pos.z + sz * SEP.back * BS;
    const ex = ax - bx, ez = az - bz, l2 = ex * ex + ez * ez;
    const u = l2 > 1e-8 ? Math.max(0, Math.min(1, ((hunter.pos.x - bx) * ex + (hunter.pos.z - bz) * ez) / l2)) : 0;
    const d = Math.max(0, Math.hypot(hunter.pos.x - (bx + ex * u), hunter.pos.z - (bz + ez * u)) - SEP.r * BS);
    c9.drum = 1 + C9.drumBoost * smooth01((C9.drum[0] - d) / (C9.drum[0] - C9.drum[1]));
    c9.minD = Math.min(c9.minD, d);
    if (d < C9.near) {
      c9.nearFrames++;
      ev.push({ type: 'charge89Near', k: 1 - d / C9.near });
    }
    if (!c9.passed && !this.attackHit && d > c9.prevD && c9.prevD < C9.near + 0.5) {
      c9.passed = true;
      if (ctx.sfx.passBy89) ctx.sfx.passBy89(C9.passBy * (1.2 - 0.4 * c9.prevD / (C9.near + 0.5)));
    }
    c9.prevD = d;
  }
  nearForeLeg(side) {
    const sideV = new THREE.Vector3(Math.cos(this.facing), 0, -Math.sin(this.facing));
    const l = this.legWorld('LegFL').sub(this.pos).dot(sideV), r = this.legWorld('LegFR').sub(this.pos).dot(sideV);
    return (l - r) * side > 0 ? 'LegFL' : 'LegFR';
  }
  breath75Update(dt, ctx, ev) {
    const B = BREATH75, out = this.b75pose || (this.b75pose = { hp: 0, hy: 0, hr: 0 });
    if (dt > 0 || !B.on) { out.hp = 0; out.hy = 0; out.hr = 0; }
    const st = this.b75 || (this.b75 = { ph: Math.random(), ex: 0, exK: 0, exAcc: 0, side: 0, q: [], run: 0, toss: null,
      foamT: 0, glintT: 0, droolT: 1.5, n: { breaths: 0, puffs: 0, snorts: 0, blasts: 0, foam: 0, strings: 0, drool: 0, death: 0 }, last: null });
    if (!B.on || dt <= 0) { if (!B.on) { st.q.length = 0; st.ex = 0; st.toss = null; this.froth75(dt, 0); } return out; }
    const S = this.state, t = this.t, H = this.p.Head;
    const vis = Math.max(B.visFloor, Number(WX_WORLD.breath75 ?? 0.3));
    const V = B._v || (B._v = { a: new THREE.Vector3(), b: new THREE.Vector3(), d: new THREE.Vector3(), g: new THREE.Vector3() });
    H.updateWorldMatrix(true, false);
    const at = (arr, sx, o) => H.localToWorld(o.set(arr[0] * sx, arr[1], arr[2]));
    const noseDir = (o) => o.set(B.noseDir[0], B.noseDir[1], B.noseDir[2]).transformDirection(H.matrixWorld);
    const sfxOk = ctx && ctx.sfx && B.sound;
    const puff = (size, speed, alphaK, side) => {
      const p = at(B.nostril, side, V.a), d = noseDir(V.d);
      this.fx.particles.burst('vapour', p, 1, { speed, up: 0.04, spread: 0.12, dir: d, size, alpha: Math.min(1.6, alphaK) });
      st.n.puffs++;
    };
    const exhale = (k, len, sound = true) => {
      st.ex = len; st.exLen = len; st.exK = k; st.exAcc = 0; st.n.breaths++;
      if (sound && sfxOk && ctx.sfx.breath75) ctx.sfx.breath75(k);
    };
    const tossHead = (amp) => { st.toss = { age: 0, amp, len: B.snort.tossLen, side: Math.random() < 0.5 ? -1 : 1 }; };
    const flingStrings = (n) => {
      for (let i = 0; i < n; i++) {
        const sd = Math.random() < 0.5 ? -1 : 1, p = at(B.mouth, sd, V.a);
        const side = V.b.set(sd, 0.6, 0.2).transformDirection(H.matrixWorld);
        this.fx.particles.burst('saliva', p, 1, { speed: 1.6 + Math.random() * 1.4, up: 0.8, spread: 0.3, dir: side, size: 0.8 + Math.random() * 0.6 });
        st.n.strings++;
      }
    };
    const snort = (second) => {
      const N = B.snort, s = second ? 0.75 : 1;
      for (let i = 0; i < N.puffs; i++) puff(N.size * s * (0.8 + 0.4 * Math.random()), N.speed * s, Math.max(N.minAlpha, vis) * s, i % 2 ? 1 : -1);
      const p = at(B.nostril, 0, V.a), gy = heightAt(p.x, p.z), h = p.y - gy;
      if (h < N.groundH) {
        const d = noseDir(V.d), hz = V.b.set(d.x, 0, d.z);
        if (hz.lengthSq() < 1e-4) hz.set(Math.sin(this.facing), 0, Math.cos(this.facing)); else hz.normalize();
        const g = V.g.copy(p).addScaledVector(hz, Math.max(0.1, h * 0.7)); g.y = heightAt(g.x, g.z) + 0.05;
        const k = clamp01((N.groundH - h) / (N.groundH * 0.6)) * s;
        const nd = Math.round(N.dust * k), nl = Math.round(N.leaves * k);
        if (nd) this.fx.particles.burst('dust', g, nd, { speed: 1.3, up: 0.45, spread: 0.9, size: 0.55, dir: hz.clone().setY(0.25) });
        if (nl) this.fx.particles.burst('leaf', g, nl, { speed: 1.1, up: 1.6, spread: 0.8, dir: hz.clone().setY(0.6) });
      }
      tossHead(N.toss * s);
      if ((this.rage59 || 0) > B.foam.at) flingStrings(second ? 1 : B.foam.strings - 1);
      st.n.snorts++; st.last = (second ? 'snort2 ' : 'snort ') + S;
    };
    for (let i = st.q.length - 1; i >= 0; i--) {
      const e = st.q[i];
      e.t -= dt;
      if (e.t > 0) continue;
      st.q.splice(i, 1);
      if (!this.alive && e.kind !== 'death') continue;
      if (e.kind === 'snort2') snort(true);
      else if (e.kind === 'blast') {
        const X = B.blast;
        exhale(X.k * e.k, 0.5); st.blastK = e.k; st.n.blasts++; st.last = 'blast';
        for (let j = 0; j < X.puffs; j++) puff(X.size * e.k * (0.8 + 0.4 * Math.random()), X.speed, Math.max(X.minAlpha, vis), j % 2 ? 1 : -1);
        st.ph = 0;
      }
    }
    const cross = (t0) => t - dt < t0 && t >= t0;
    let snortAt = null;
    if (S === 'chargeTell') snortAt = RUSH.snorts.map((sh) => sh * this.tellLen());
    else if (S === 'goreTell') snortAt = [0.05];
    else if (S === 'sweepTell' || S === 'kickTell') snortAt = [0.02];
    else if (S === 'scoopTell') snortAt = [0.04];
    else if (S === 'roar') snortAt = [0.001];
    if (this.alive && snortAt) {
      for (const t0 of snortAt) {
        if (!cross(t0)) continue;
        if (S === 'roar' && sfxOk) ctx.sfx.snort();
        snort(false);
        st.q.push({ kind: 'snort2', t: B.snort.gap });
      }
    }
    if (S === 'charging') st.run = 1;
    else if (st.run && (S === 'recover' || S === 'stagger')) {
      st.run = 0;
      st.q.push({ kind: 'blast', t: B.blast.delay, k: 1 }, { kind: 'blast', t: B.blast.delay + B.blast.second, k: 0.75 });
    } else if (S !== 'skid') st.run = 0;
    if (S === 'dead') {
      for (const e of ev) {
        if (e.type !== 'beastBreath') continue;
        const k = Math.max(0.25, e.k ?? 1);
        exhale(0.5 + 0.5 * k, 0.55 + 0.3 * k, true);
        st.exK = k; st.n.death++; st.last = 'death breath ' + e.n;
        for (let j = 0; j < Math.round(B.death.puffs * k); j++) puff(B.death.size * (0.6 + 0.4 * k), 0.6 * k + 0.2, Math.max(0.5, vis) * k, j % 2 ? 1 : -1);
      }
    } else if (this.alive) {
      const R = B.rate, pant = this.pant59 || 0;
      let base = S === 'alert' ? R.alert : S === 'stalk' || S === 'bay' ? R.stalk : S === 'flee' ? R.flee : R.calm;
      let rate = base + (R.pant - base) * pant;
      if (this.enraged) rate *= B.rageRate;
      rate *= 1 + 0.3 * (this.hurtK || 0);
      st.rate = rate;
      const quiet = B.quiet.includes(S);
      st.ph += dt * rate;
      if (st.ph >= 1) {
        st.ph -= Math.floor(st.ph);
        if (!quiet && st.ex <= 0 && !st.q.some((e) => e.kind === 'blast')) {
          const k = Math.min(1, 0.35 + 0.65 * Math.max(pant, this.enraged ? 0.6 : 0, S === 'stalk' ? 0.35 : 0, this.hurtK || 0));
          exhale(k, Math.max(B.exhaleMin, B.exhale / Math.sqrt(rate / R.calm)), k > 0.45 || pant > 0.3);
        }
      }
    }
    if (st.ex > 0) {
      st.ex -= dt; st.exAcc += dt * B.puffHz;
      const u = 1 - Math.max(0, st.ex) / Math.max(1e-3, st.exLen || 0.4), k = st.exK, fall = 1 - 0.6 * u;
      while (st.exAcc >= 1) {
        st.exAcc -= 1; st.side = -st.side || 1;
        const sz = (B.puffSize[0] + (B.puffSize[1] - B.puffSize[0]) * Math.min(1, k)) * fall;
        const sp = (B.puffSpeed[0] + (B.puffSpeed[1] - B.puffSpeed[0]) * Math.min(1, k)) * fall;
        const al = (B.alpha[0] + (B.alpha[1] - B.alpha[0]) * Math.min(1, k)) * vis;
        puff(sz, sp, al, st.side);
      }
      if (st.ex <= 0) st.ex = 0;
    }
    const rg = this.rage59 || 0, F = B.foam;
    const frothK = this.alive ? clamp01((rg - F.at) / (1 - F.at)) : 0;
    this.froth75(dt, frothK);
    if (frothK > 0) {
      st.foamT -= dt;
      if (st.foamT <= 0) {
        st.foamT = F.every / frothK * (0.6 + 0.8 * Math.random()) * (BOAR220.on ? BOAR220.foamEvery : 1);
        const sd = Math.random() < 0.5 ? -1 : 1, p = at(B.mouth, sd, V.a);
        this.fx.particles.burst('foam', p, 1, { speed: 0.15, up: -0.1, spread: 0.2, size: 0.8 + 0.6 * Math.random() });
        st.n.foam++;
      }
      if (S === 'rage' && t > RAGE.shakeFrom && t < RAGE.shakeTo && Math.random() < dt / F.shakeStrings) flingStrings(1 + (Math.random() < 0.5 ? 1 : 0));
    }
    if (this.alive && (this.pant59 || 0) > B.drool.at && this.speed < 1.5) {
      st.droolT -= dt;
      if (st.droolT <= 0) {
        st.droolT = B.drool.every[0] + Math.random() * (B.drool.every[1] - B.drool.every[0]);
        const p = at(B.chin, (Math.random() - 0.5) * 2, V.a);
        this.fx.particles.burst('drool', p, 1, { speed: 0.25, up: -0.2, spread: 0.05, dir: V.d.set(0, -1, 0), size: 0.8 + 0.5 * Math.random() });
        st.n.drool++;
      }
    }
    if (st.toss) {
      const T = st.toss;
      T.age += dt;
      const u = T.age / T.len;
      if (u >= 1 || !this.alive) st.toss = null;
      else {
        const e = Math.sin(Math.PI * u);
        out.hp = -T.amp * e; out.hr = T.side * T.amp * 0.55 * Math.sin(2 * Math.PI * u) * (1 - u); out.hy = T.side * T.amp * 0.25 * e;
      }
    }
    return out;
  }
  froth75(dt, k) {
    const F = BREATH75.foam;
    if (BOAR220.on) { if (this.b75froth) this.b75froth.g.visible = false; return; }
    if (!this.b75froth) {
      if (!(k > 0) || !this.p?.Head) return;
      const geo = new THREE.SphereGeometry(1, 8, 6);
      const mat = new THREE.MeshStandardMaterial({ color: 0xe6e3d8, roughness: 0.16, metalness: 0, transparent: true, opacity: 0.85 });
      const glint = new THREE.MeshStandardMaterial({ color: 0xf0eee6, roughness: 0.08, metalness: 0, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0 });
      const g = new THREE.Group(); g.name = 'Froth75';
      const bubbles = [];
      const M = BREATH75.mouth;
      for (const sd of [-1, 1]) {
        for (let i = 0; i < F.bubbles; i++) {
          const m = new THREE.Mesh(geo, i % 4 === 0 ? glint : mat);
          m.castShadow = false; m.receiveShadow = false;
          m.position.set(M[0] * sd + (Math.random() - 0.5) * 0.03, M[1] + (Math.random() - 0.5) * 0.025, M[2] + (Math.random() - 0.7) * 0.08);
          m.userData.r = F.bubbleR[0] + Math.random() * (F.bubbleR[1] - F.bubbleR[0]);
          m.userData.ph = Math.random(); m.userData.w = 0.5 + Math.random();
          g.add(m); bubbles.push(m);
        }
      }
      this.p.Head.add(g);
      this.b75froth = { g, bubbles, glint, k: 0 };
    }
    const Fr = this.b75froth;
    Fr.k += (k - Fr.k) * (1 - Math.exp(-3 * Math.max(0, dt)));
    if (!BREATH75.on) Fr.k = 0;
    Fr.g.visible = Fr.k > 0.02;
    if (!Fr.g.visible) return;
    for (const m of Fr.bubbles) {
      const u = m.userData;
      u.ph = (u.ph + dt * u.w * F.bubbleRate) % 1;
      const life = u.ph < 0.85 ? Math.sqrt(u.ph / 0.85) : 1 - (u.ph - 0.85) / 0.15;
      m.scale.setScalar(Math.max(1e-4, u.r * Fr.k * (0.35 + 0.65 * life)));
    }
    if (Math.random() < dt * Fr.k / F.glintEvery) Fr.glint.emissiveIntensity = F.glint;
    Fr.glint.emissiveIntensity *= Math.exp(-dt * 22);
  }
  breath75Info() {
    const st = this.b75, H = this.p.Head;
    const nose = H ? H.localToWorld(new THREE.Vector3(0, BREATH75.nostril[1], BREATH75.nostril[2])) : null;
    return { on: BREATH75.on, state: this.state, vis: +Math.max(BREATH75.visFloor, Number(WX_WORLD.breath75 ?? 0.3)).toFixed(2),
      rate: st ? +(st.rate || 0).toFixed(2) : 0, phase: st ? +st.ph.toFixed(2) : 0, exhaling: st ? st.ex > 0 : false,
      rage59: +(this.rage59 || 0).toFixed(2), pant59: +(this.pant59 || 0).toFixed(2), counts: st ? { ...st.n } : null,
      last: st?.last || null, nose: nose ? nose.toArray().map((v) => +v.toFixed(2)) : null };
  }
}
export const BREATH75 = {
  on: 1,
  nostril: [0.045, -0.385, 0.75],
  noseDir: [0, -0.4, 1],
  mouth: [0.13, -0.49, 0.55],
  chin: [0.02, -0.53, 0.6],
  rate: { calm: 0.24, alert: 0.32, stalk: 0.45, pant: 1.15, flee: 1.3 },
  rageRate: 1.3,
  exhale: 0.5,
  exhaleMin: 0.22,
  puffHz: 14,
  puffSize: [0.9, 1.5],
  puffSpeed: [0.45, 1.2],
  alpha: [0.65, 1.3],
  visFloor: 0.25,
  quiet: ['chargeTell', 'feint98', 'charging', 'skid', 'goreTell', 'gore', 'sweepTell', 'sweep', 'kickTell', 'kick', 'scoopTell', 'scoop', 'backstep', 'roar'],
  blast: { delay: 0.25, second: 0.55, puffs: 8, size: 2.8, speed: 2.4, k: 1.6, minAlpha: 0.8 },
  snort: { gap: 0.28, puffs: 4, size: 1.9, speed: 2.4, minAlpha: 0.9, dust: 5, leaves: 3, groundH: 1.1, toss: 0.13, tossLen: 0.3 },
  death: { puffs: 5, size: 1.5 },
  foam: { at: 0.35, every: 0.45, bubbles: 14, bubbleR: [0.004, 0.012], bubbleRate: 0.7, glintEvery: 0.6, glint: 2.5, strings: 4, shakeStrings: 0.16 },
  drool: { at: 0.5, every: [1.4, 3.0] },
  sound: 1,
};
const BREATH_STATES =new Set(['wander', 'stalk', 'recover', 'sweepRecover', 'goreRecover', 'kickRecover', 'stagger', 'bay']);
const RAGE_ENTRY = new Set(['stalk', 'recover', 'sweepRecover', 'goreRecover', 'kickRecover', 'scoopRecover']);
const FLEE_ENTRY = RAGE_ENTRY;
const FREE_TURN = new Set(['stalk', 'recover', 'sweepRecover', 'goreRecover', 'kickRecover', 'scoopRecover', 'roar']);
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function smooth01(t) { const u = clamp01(t); return u * u * (3 - 2 * u); }
function breakTex258(seed = 1) {
  if (typeof document === 'undefined') return null;
  const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'), C = BREAK258.col, c = N / 2;
  let s = (Math.abs(Math.round(seed * 9973)) % 2147483646) + 1;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = C.ivory; g.fillRect(0, 0, N, N);
  const ring = (r, col, w, a) => {
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath();
    for (let i = 0; i <= 48; i++) { const t = (i / 48) * Math.PI * 2, rr = r * (1 + 0.05 * Math.sin(t * 3 + r) + 0.03 * Math.sin(t * 7)); g[i ? 'lineTo' : 'moveTo'](c + Math.cos(t) * rr, c + Math.sin(t) * rr); }
    g.stroke(); g.globalAlpha = 1;
  };
  g.fillStyle = C.dentine; g.beginPath();
  for (let i = 0; i <= 48; i++) { const t = (i / 48) * Math.PI * 2, rr = N * 0.4 * (1 + 0.06 * Math.sin(t * 5 + 1.3)); g[i ? 'lineTo' : 'moveTo'](c + Math.cos(t) * rr, c + Math.sin(t) * rr); }
  g.fill();
  for (let r = 7; r < N * 0.4; r += 3.2 + rnd() * 2.4) ring(r, C.ring, 0.8 + rnd() * 0.9, 0.35 + rnd() * 0.35);
  ring(N * 0.41, C.ring, 2.2, 0.55);
  g.fillStyle = C.pulp; g.beginPath(); g.ellipse(c + 1, c - 1, 6.5, 4.5, 0.6, 0, Math.PI * 2); g.fill();
  g.strokeStyle = C.crack; g.lineCap = 'round';
  for (let k = 0; k < 7; k++) {
    let a = (k / 7) * Math.PI * 2 + rnd() * 0.6, r = 4 + rnd() * 4, w = 1.8;
    const out = N * (0.34 + rnd() * 0.16);
    g.beginPath(); g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
    while (r < out) { r += 3 + rnd() * 4; a += (rnd() - 0.5) * 0.35; g.lineWidth = w; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); w = Math.max(0.7, w * 0.93); }
    g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * N * 0.5;
    g.globalAlpha = 0.12 + rnd() * 0.2; g.fillStyle = rnd() < 0.7 ? C.pulp : C.ivory;
    g.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, 1 + rnd() * 1.5, 1 + rnd() * 1.5);
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
