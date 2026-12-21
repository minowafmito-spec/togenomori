import { atHome299 } from './home299.js';
import { springDepth302 } from './spring302.js';
import { SEA329, inSea329, seaDepth329 } from './sea329.js';
import { OUT297, outerDepth297 } from './land297-run.js';
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt as worldHeight, brook65At, LAYOUT, FREE218, lakeDepthAt218, walkBounds218 } from './world.js';
import { free218Blocked } from './free218.js';
import { SOUTH361 } from './south361.js';
import { EDGE362 } from './coast361.js';
import { FIX252, blow252, small252 } from './fix252.js';
import { FIX256, small256, beach256, paddleBlow256, bearBluff256 } from './fix256.js';
import { NUSHI211W, NPCS } from './valley-data.js';
const ELDER211 = (NPCS.find((n) => n.id === 'elder') || { pos: [13, 258] }).pos;
import { refillZones } from './quests.js';
import { traitOf } from './rules.js';
import { toughMul } from './branch203.js';
import { CRAFT219, senseMul, ambushMul, fells } from './craft219.js';
import { WILD218, WILD218_ZONES } from './wild218.js';
import { WILD219, WILD219_ZONES } from './wild219.js';
import { makeAmbient219 } from './ambient219.js';
import { WX_WORLD } from './weather.js';
import { critterFile228 } from './model228.js';
import { RIVER254 } from './river254.js';
import { critterFile229 } from './model229.js';
import { fx233Critter } from './fx233.js';
import { critHold235 } from './qafix235.js';
import { BOW277 } from './bow277-data.js';
import { loadDeer277, attachDeer277, tickDeer277 } from './deer277.js';
import { TREE295, over295 } from './tree295-data.js';
import { WOLF310, createWolf310 } from './wolf310.js';
import { LIFE309, createLife309 } from './life309.js';
import { BOW278, isHind278, herdCount278, hindHide278 } from './bow278-data.js';
export const SENSE282 = { mul: null };
export const CRITTER166 = {
  on: true,
  valleyData: true,
  models: { wolf: true, serow: true, piglet: true, juvenile: true, crab: true, deer: true, hare: true, fox: true, pheasant: true, bear: true,
    tanuki: true, badger: true, macaque: true, heron: true, duck: true, owl: true },
  maxLive: 40,
  updateR: 60,
  cullR: 75,
  zoneWake: 95,
  dropAt: 0.75,
  carcassT: 25,
  splashDepth: 0.05,
  splashSpeed: 5,
  wolf181: { close: 6, ring: 10, closeRate: 0.6, lingerRate: 0.3, passRate: 0.03, passClose: 0.12, atCos: 0.87, atR: 3.5, giveWay: 5.2, pass: 2.2, cool: 0.35, leash: 22, ledge: 2.2, growl: [1.4, 2.8], keep: 8.5, roam: 7 },
  young181: { step: 1.2, bossR: 18, sinkAt: 1.2, sinkRate: 0.6 },
  young185: { near: 24, entrance: ['surface', 'emerge'], hold: 4.2, tell: 0.95, splash: 10, gap: [3.5, 5.5], cd: [4.5, 7] },
  brawl190: { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('fix190') === '0'), near: 30, ring: [7.5, 10], gap: [10, 14], first: 0.6 },
  testSpots: {
    wolf: { centre: [1, 41], radius: 5, count: 3 },
    piglet: { centre: [-9, 66], radius: 5, count: 3 },
    crab: { centre: [2.5, 29.6], radius: 3.5, count: 4 },
    serow: { centre: [23, 47], radius: 7, count: 2 },
    juvenile: { centre: [-7, 29.6], radius: 4.5, count: 5 },
    deer: { centre: [-16, 40], radius: 5, count: 3 },
    hare: { centre: [8, 36], radius: 4, count: 2 },
    fox: { centre: [-10, 30], radius: 3, count: 1 },
    pheasant: { centre: [9, 28], radius: 3, count: 2 },
    bear: { centre: [-18, 60], radius: 3, count: 1 },
    tanuki: { centre: [10, 40], radius: 3, count: 1 },
    badger: { centre: [-10, 44], radius: 3, count: 1 },
    macaque: { centre: [14, 50], radius: 4, count: 4 },
    heron: { centre: [-40, 59.2], radius: 3, count: 1 },
    duck: { centre: [-40, 48], radius: 5, count: 5 },
    owl: { centre: [-14, 34], radius: 8, count: 1 },
  },
};
export const KINDS = {
  wolf: {
    label: '狼', drop: 'wolfPelt', file: 'wolf', scale: 1, modelScale: 1, colour: 0x6d665d, place: 'dry', start: 'idle', home: 'pack', homeR: 7,
    hp: 55, radius: 0.4, hitR: 0.5, hitY: 0.55, knock: 2.4, hurtT: 0.3, gore: 'fur',
    walk: 1.5, run: 6.4, accel: 9, turn: 5.5, idle: [1.5, 4],
    sense: 22, giveUp: 42, alertT: 0.7, ring: [6, 8], prowl: 1.6, slotGain: 2.5, retreat: 4.6,
    lungeFrom: 4.2, tell: 0.6, lungeSpeed: 13, lungePast: 1.3, lungeLen: 5.6, lungeHop: 0.3, headReach: 0.55, biteR: 0.8, dmg: 10,
    backPause: 0.4, missPause: 0.8, backT: 0.42, backSpeed: 7.5, backHop: 0.22, cd: [1.3, 2.6],
    fleeSpeed: 8.6, fleeGone: 34, fleeT: 7,
    stepAt: 0.2, stepGain: 0.16, stepH: 0.09, stepT: [0.09, 0.26], stepLead: 0.04, bob: 0.012, legShift: 0.45, len: 0.75,
    headTurn: 1.1, jawOpen: 0.75, poseRate: 14, flinchD: 0.07, airLeg: [-0.75, 0.7], deadLeg: [-0.35, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: -0.05 }, wander: { head: 0.2 }, alert: { head: -0.3, tail: 0.25, track: 1 }, warn: { dy: -0.06, head: 0.05, jaw: 0.3, tail: -0.2, track: 1 },
      stalk: { dy: -0.04, head: 0.12, tail: -0.1, track: 1 }, close: { dy: -0.05, head: 0.1, track: 1 },
      tell: { dy: -0.15, pitch: 0.1, head: -0.12, jaw: 0.5, tail: -0.35, track: 1 },
      lunge: { pitch: -0.14, head: 0.12, jaw: 1, rate: 30 }, backoff: { dy: -0.06, jaw: 0.3, track: 1 },
      hurt: { dy: -0.06, head: 0.3, tail: -0.5 }, flee: { head: 0.1, tail: -0.6 }, dead: { dy: -0.44, head: 0.45, jaw: 0.3 },
    },
  },
  piglet: {
    label: 'ウリ坊', drop: 'pigletMeat', file: 'piglet', scale: 1, modelScale: 1, colour: 0x5e4737, place: 'dry', start: 'idle', home: 'pack', homeR: 5,
    hp: 20, radius: 0.2, hitR: 0.3, hitY: 0.2, knock: 3, hurtT: 0.2, gore: 'fur',
    walk: 1.7, run: 6.2, accel: 12, turn: 7, idle: [1.5, 4.5],
    scare: 7, calmAt: 15,
    tireT: 2.4, trot: 4,
    stepAt: 0.06, stepGain: 0.12, stepH: 0.035, stepT: [0.06, 0.18], stepLead: 0.03, bob: 0.006, legShift: 0.5, len: 0.3,
    headTurn: 0.5, jawOpen: 0, poseRate: 14, flinchD: 0.04, airLeg: [-0.6, 0.6], deadLeg: [-0.3, 0.3], deadRoll: 1.4,
    pose: {
      idle: { head: 0.55, nod: 0.18 }, wander: { head: 0.25, tail: 0.2 }, flee: { head: -0.1, tail: 0.8 },
      hurt: { dy: -0.03, head: 0.3 }, dead: { dy: -0.1, head: 0.3 },
    },
  },
  crab: {
    label: '沢ガニ', drop: 'crabShell', file: 'crab', scale: 1, modelScale: 1, colour: 0x5b4636, place: 'shore', start: 'idle', home: 'own', homeR: 3.5,
    hp: 70, radius: 0.42, hitR: 0.45, hitY: 0.22, knock: 1.2, hurtT: 0.15, gore: 'shell',
    walk: 1.1, wetSpeed: 2.2, wetAt: 0.03, accel: 8, turn: 1.5, idle: [1, 3],
    sense: 7, giveUp: 12, guardSpeed: 0.7, weave: 2.4,
    snapFrom: 2.0, snapArc: 0.5, tell: 0.7, tellTurn: 0.7, snapT: 0.24, snapSpeed: 3.2, snapR: 1.55, hitArc: 0.9, dmg: 12,
    recover: 1.2, recoverTurn: 0.45, cd: [1.2, 2.4], gang: 2,
    frontArc: 1.0, deflect: 0.15, flipCharge: 0.7, flipT: 3.5, flippedMul: 1.5,
    stepAt: 0.07, stepGain: 0.1, stepH: 0.05, stepT: [0.07, 0.2], stepLead: 0.03, bob: 0.004, legShift: 1.4, len: 0.4, sprawl: true,
    headTurn: 0, jawOpen: 0, clawRaise: 1.15, clawSpread: 0.35, pinchOpen: 0.7, poseRate: 12, flinchD: 0.04, airLeg: [0, 0], deadLeg: [0, 0], deadRoll: 0,
    pose: {
      idle: { claw: 0.05, pinch: 0.3 }, wander: { claw: 0.05, pinch: 0.3 }, guard: { claw: 0.3, pinch: 0.5 },
      tell: { dy: 0.03, pitch: -0.1, claw: 1, pinch: 1 }, snap: { pitch: 0.1, claw: -0.25, pinch: 0, rate: 34 },
      recover: { claw: 0, pinch: 0.2 }, flipped: { dy: 0.04, roll: Math.PI, claw: 0.6, pinch: 0.6 }, dead: { dy: -0.08, claw: -0.3 },
    },
  },
  serow: {
    label: 'カモシカ', drop: 'serowHorn', file: 'serow', scale: 1, modelScale: 1, colour: 0x4a443e, place: 'high', start: 'idle', home: 'own', homeR: 8,
    hp: 130, radius: 0.5, hitR: 0.6, hitY: 0.7, knock: 1, hurtT: 0.2, gore: 'fur',
    walk: 1.3, trot: 3.4, accel: 7, turn: 4, idle: [3, 7],
    watch: 28, wary: 12, waryOut: 17, space: 4.2, uphill: 3, lookUp: 16,
    tell: 1.0, chargeSpeed: 12.5, chargeLen: 10, chargeT: 0.95, steer: 0.7, headReach: 0.75, biteR: 1.0, dmg: 24, heavy: true, knockMul: 1.4, cd: 2,
    boundSpeed: 9, boundT: 3.2, boundFar: 26, boundPeriod: 0.46, boundHop: 0.4,
    paw: { leg: 'LegFL', amp: 0.16, freq: 9, lift: 0.07 },
    stepAt: 0.22, stepGain: 0.14, stepH: 0.1, stepT: [0.1, 0.3], stepLead: 0.04, bob: 0.014, legShift: 0.45, len: 0.8,
    headTurn: 1.2, jawOpen: 0, poseRate: 10, flinchD: 0.06, airLeg: [-0.7, 0.65], deadLeg: [-0.3, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: -0.2, track: 1 }, graze: { head: 0.95 }, wander: { head: 0.05, track: 0.5 }, moveoff: { head: -0.25, track: 0.6 },
      tell: { dy: -0.05, pitch: 0.1, head: 0.7, track: 0.4 }, charge: { pitch: 0.06, head: 0.5, rate: 20 },
      bound: { head: -0.3, tail: 0.6 }, hurt: { dy: -0.04, head: 0.2 }, dead: { dy: -0.5, head: 0.4 },
    },
  },
  juvenile: {
    label: '淵ノ子', drop: 'juvenileSkin', file: 'juvenile', scale: 0.9, modelScale: 1, colour: 0x2f2a24, place: 'water', start: 'lurk', home: 'own', homeR: 2,
    hp: 40, radius: 0.3, hitR: 0.45, hitY: 0.15, knock: 2, hurtT: 0.25, gore: 'slime',
    walk: 2.3, wetSpeed: 3.8, tiredSpeed: 1.3, wetAt: 0.03, accel: 7, turn: 3.2, idle: [1, 2],
    hear: 16, near: 2.8, sibling: 14, giveUp: 22, dryMax: 5,
    lungeFrom: 2.6, tell: 0.55, lungeSpeed: 10.5, lungePast: 0.8, lungeLen: 3.4, lungeHop: 0.1, headReach: 0.5, biteR: 0.72, dmg: 8,
    recover: 0.7, cd: [0.6, 1.5],
    tailAmp: 0.5, swimK: 2.2,
    stepAt: 0.07, stepGain: 0.1, stepH: 0.04, stepT: [0.08, 0.22], stepLead: 0.03, bob: 0.004, legShift: 1.2, len: 0.7, sprawl: true,
    headTurn: 0.5, jawOpen: 0.9, poseRate: 14, flinchD: 0.05, airLeg: [-0.5, 0.5], deadLeg: [0, 0], deadRoll: 2.8,
    pose: {
      lurk: { dy: -0.03 }, rouse: { head: -0.15, track: 0.6 }, approach: { track: 0.6 },
      tell: { dy: 0.04, pitch: -0.12, head: -0.35, jaw: 1, track: 0.7 }, lunge: { head: -0.2, jaw: 0.85, rate: 30 },
      recover: { jaw: 0.2 }, retreat: { head: 0.1 }, hurt: { head: 0.2 }, dead: { dy: 0.02, head: 0.2, jaw: 0.3 },
    },
  },
  deer: {
    label: '鹿', drop: ['deerHide', 'deerAntler'], file: 'deer', scale: 1, modelScale: BOW277.on ? BOW277.deer.modelScale : 1, colour: 0x8a5a36, place: 'dry', start: 'idle', home: 'pack', homeR: 8, wild: true, roam: 30,
    hp: 40, ambush: 2, radius: 0.45, hitR: 0.55, hitY: 0.75, knock: 1.2, hurtT: 0.15, gore: 'fur',
    walk: BOW278.on ? BOW278.gait.walk : 1.1, trot: 4.2, accel: 8, turn: 4.5, idle: [3, 7], grazeT: [3.5, 8], headUp: [1.8, 3.5],
    wary: 24, spook: 12, near: 3.5, grazeSpook: 1.5, stillSpeed: 0.6, calmT: 2, runSpook: 24, runSpeed: 4.8, stampAt: 1.2, stampT: 0.8, follow: [0.12, 0.45],
    boundSpeed: 10.5, boundT: 3, boundPeriod: 0.5, boundHop: 0.45, fleeFar: 42, uphill: 1.5,
    paw: { leg: 'LegFL', amp: 0.02, freq: 9, lift: 0.13, state: 'stamp' },
    stepAt: 0.25, stepGain: 0.13, stepH: 0.12, stepT: [0.1, 0.3], stepLead: 0.04, bob: 0.012, legShift: 0.4, len: 1.0,
    headTurn: 1.0, jawOpen: 0, poseRate: 8, flinchD: 0.06, airLeg: [-0.8, 0.75], deadLeg: [-0.3, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: -0.1, track: 0.4 }, graze: { pitch: 0.05, head: 1.45 }, wander: { head: 0.15 }, alert: { head: -0.3, track: 1 },
      stamp: { head: -0.22, track: 1 }, bound: { head: -0.15 }, flee: { head: 0.05 }, hurt: { dy: -0.04, head: 0.2 }, dead: { dy: -0.52, head: 0.5 },
    },
  },
  hare: {
    label: '野兎', drop: 'hareFur', file: 'hare', scale: 1, modelScale: 1, colour: 0x8a7458, place: 'dry', start: 'idle', home: 'own', homeR: 6, wild: true, roam: 26,
    hp: 14, radius: 0.15, hitR: 0.25, hitY: 0.18, knock: 3, hurtT: 0.1, gore: 'fur',
    walk: 0.9, run: 11, accel: 14, turn: 10, idle: [1.5, 4],
    freezeAt: 11, boltAt: 4.5, frozenBolt: 1.2, runBolt: 9, runSpeed: 4.8, freezeMax: 9, zigT: [0.3, 0.6], zigA: 0.85, calmAt: 32,
    hopPeriod: 0.36, hopH: 0.06, sprintPeriod: 0.3, sprintH: 0.14,
    stepAt: 0.08, stepGain: 0.12, stepH: 0.04, stepT: [0.06, 0.16], stepLead: 0.03, bob: 0.004, legShift: 0.5, len: 0.36,
    headTurn: 0.6, jawOpen: 0, poseRate: 14, flinchD: 0.03, airLeg: [-0.7, 0.8], deadLeg: [-0.3, 0.3], deadRoll: 1.4,
    pose: {
      idle: { head: 0.25, nod: 0.12 }, wander: { head: 0.1 }, freeze: { dy: -0.06, pitch: 0.05, head: 0.15, track: 0.3 },
      flee: { pitch: -0.08, head: -0.1 }, hurt: { head: 0.2 }, dead: { dy: -0.14, head: 0.3 },
    },
  },
  fox: {
    label: '狐', drop: 'foxPelt', file: 'fox', scale: 1, modelScale: 1, colour: 0xb4642a, place: 'dry', start: 'idle', home: 'own', homeR: 8, wild: true, roam: 34,
    hp: 35, radius: 0.25, hitR: 0.35, hitY: 0.3, knock: 2.5, hurtT: 0.15, gore: 'fur',
    walk: 1.3, trot: 3.4, run: 9.5, accel: 10, turn: 6, idle: [2, 5],
    notice: 26, keep: [9, 13], near: 6, shy: 13, rush: 4.2, fleeT: [2.5, 4], backT: [6, 10], giveUp: 40,
    stepAt: 0.16, stepGain: 0.15, stepH: 0.07, stepT: [0.08, 0.22], stepLead: 0.03, bob: 0.008, legShift: 0.45, len: 0.6,
    headTurn: 1.2, jawOpen: 0, poseRate: 12, flinchD: 0.05, airLeg: [-0.7, 0.7], deadLeg: [-0.3, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: 0.1, track: 0.5 }, wander: { head: 0.2, tail: -0.1 }, watch: { dy: -0.03, head: -0.2, tail: -0.25, track: 1 },
      follow: { head: 0.05, track: 0.6 }, flee: { head: 0.05, tail: 0.25 }, hurt: { head: 0.2 }, dead: { dy: -0.24, head: 0.4 },
    },
  },
  pheasant: {
    label: '雉', drop: 'pheasantFeather', file: 'pheasant', alt: 'pheasant-fly', scale: 1, modelScale: 1.22, colour: 0x3a4a3a, place: 'dry', start: 'idle', home: 'own', homeR: 5, wild: true, roam: 30,
    plumage: true,
    hp: 10, radius: 0.15, hitR: 0.25, hitY: 0.25, knock: 2, hurtT: 0.05, gore: 'fur',
    walk: 0.55, run: 2.6, accel: 10, turn: 6, idle: [1, 3],
    wary: 12, flushAt: 3.2, runFlush: 10, runSpeed: 4.8, flyH: 3.6, flyDist: [26, 38], flySpeed: 9, climb: 5,
    stepAt: 0.06, stepGain: 0.15, stepH: 0.04, stepT: [0.06, 0.15], stepLead: 0.02, bob: 0.006, legShift: 0.5, len: 0.3,
    headTurn: 0.8, jawOpen: 0, poseRate: 14, flinchD: 0.03, airLeg: [1.1, 1.1], deadLeg: [0.4, 0.4], deadRoll: 1.3,
    pose: {
      idle: { head: 0.35, nod: 0.3 }, wander: { head: 0.1, nod: 0.08 }, wary: { head: -0.2, tail: 0.1, track: 0.5 },
      fly: { pitch: -0.1, head: -0.15 }, hurt: { head: 0.2 }, dead: { dy: -0.18, head: 0.4 },
    },
  },
  bear: {
    label: '熊', drop: ['bearPelt', 'bearClaw'], file: 'bear', scale: 1, modelScale: 1, colour: 0x161412, place: 'dry', start: 'idle', home: 'own', homeR: 10, wild: true, roam: 26,
    hp: 300, radius: 0.6, hitR: 0.75, hitY: 0.6, knock: 0.45, hurtT: 0.2, gore: 'fur',
    walk: 1.0, trot: 3, run: 7.5, accel: 6, turn: 3, idle: [3, 7],
    notice: 20, warnR: 15, calmR: 24, chargeR: 8.5, pushR: 12, warnMax: 6, huff: [1.1, 2],
    tell: 0.9, chargeSpeed: 11, chargeLen: 11, chargeT: 1.2, steer: 0.6, headReach: 1.0, biteR: 1.25, dmg: 30, heavy: true, knockMul: 1.5,
    bluff: 0.5, bluffStop: 3.2, recover: 1.6, cd: 2.2, fleeAt: 0.3, fleeT: 7,
    paw: { leg: 'LegFL', amp: 0.1, freq: 5, lift: 0.14, state: 'warn' },
    stepAt: 0.26, stepGain: 0.12, stepH: 0.1, stepT: [0.14, 0.34], stepLead: 0.05, bob: 0.02, legShift: 0.4, len: 1.1,
    headTurn: 0.9, jawOpen: 0, poseRate: 8, flinchD: 0.05, airLeg: [-0.5, 0.5], deadLeg: [-0.3, 0.3], deadRoll: 1.4,
    pose: {
      fish: { dy: -0.06, pitch: 0.16, head: 0.35, nod: 0.12 }, graze: { dy: -0.04, pitch: 0.12, head: 0.75, nod: 0.06 },
      idle: { head: 0.15 }, wander: { head: 0.3 }, alert: { head: -0.25, track: 1, nod: 0.1 }, warn: { dy: -0.03, head: 0.05, track: 1, nod: 0.16 },
      tell: { dy: -0.1, pitch: 0.08, head: 0.35, track: 0.5 }, charge: { pitch: 0.05, head: 0.25, rate: 16 }, recover: { head: -0.1, track: 1 },
      flee: { head: 0.1 }, hurt: { dy: -0.04, head: 0.25 }, dead: { dy: -0.36, head: 0.4 },
      down: { dy: -0.3, pitch: 0.14, roll: 0.35, head: 0.55, rate: 14 },
    },
  },
  tanuki: {
    label: '狸', drop: 'tanukiPelt', file: 'tanuki', scale: 1, modelScale: 1, colour: 0x5a4a3a, place: 'dry', start: 'idle', home: 'own', homeR: 6, wild: true, roam: 22,
    hp: 30, radius: 0.22, hitR: 0.3, hitY: 0.22, knock: 2.2, hurtT: 0.12, gore: 'fur',
    walk: 0.5, trot: 1.5, run: 5.2, accel: 9, turn: 5, idle: [2, 5],
    notice: 11, near: 0.8, runNear: 9, runSpeed: 4.8, peekT: 2.2, restP: 0.5, restT: [6, 12], feign: true, playT: [4, 6], fleeT: [3, 4.5], calmAt: 24,
    stepAt: 0.06, stepGain: 0.14, stepH: 0.035, stepT: [0.07, 0.2], stepLead: 0.03, bob: 0.006, legShift: 0.5, len: 0.45,
    headTurn: 0.9, jawOpen: 0, poseRate: 10, flinchD: 0.04, airLeg: [-0.6, 0.6], deadLeg: [-0.3, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: 0.3, nod: 0.12 }, wander: { head: 0.35, nod: 0.06 }, rest: { dy: -0.1, head: 0.45, rate: 3 }, alert: { head: -0.1, track: 1 },
      wary: { head: 0.1, track: 0.4 }, flee: { head: 0.05 }, feign: { dy: -0.12, roll: 1.4, head: 0.5, limp: true, rate: 14 },
      hurt: { dy: -0.03, head: 0.2 }, dead: { dy: -0.12, head: 0.45 },
    },
  },
  badger: {
    label: '穴熊', drop: 'badgerPelt', file: 'badger', scale: 1, modelScale: 1, colour: 0x6a6660, place: 'dry', start: 'idle', home: 'own', homeR: 5, wild: true, roam: 20,
    hp: 60, radius: 0.24, hitR: 0.32, hitY: 0.2, knock: 1.4, hurtT: 0.15, gore: 'fur',
    walk: 0.6, run: 4.6, accel: 10, turn: 5.5, idle: [1.5, 3.5], digP: 0.6, digT: [3, 6],
    notice: 9, calmR: 13, chargeR: 4.5, grunt: [0.9, 1.6], tell: 0.55, chargeSpeed: 7, chargeLen: 3.2, chargeT: 0.65, headReach: 0.35, biteR: 0.65, dmg: 8,
    recover: 1.2, cd: [2, 3.2], fleeAt: 0.35, fleeT: 6,
    paw: { leg: 'LegFL', amp: 0.07, freq: 11, lift: 0.05, state: 'dig' },
    stepAt: 0.07, stepGain: 0.14, stepH: 0.04, stepT: [0.07, 0.2], stepLead: 0.03, bob: 0.006, legShift: 0.5, len: 0.5,
    headTurn: 0.9, jawOpen: 0, poseRate: 12, flinchD: 0.04, airLeg: [-0.6, 0.6], deadLeg: [-0.3, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: 0.2 }, wander: { head: 0.35, nod: 0.1 }, dig: { dy: -0.03, pitch: 0.14, head: 0.55, nod: 0.12 }, grumble: { dy: -0.02, head: -0.05, track: 1, nod: 0.07 },
      tell: { dy: -0.06, pitch: 0.1, head: 0.2, track: 0.8 }, charge: { pitch: 0.06, head: 0.25, rate: 20 }, recover: { head: -0.05, track: 1 },
      flee: { head: 0.05 }, hurt: { dy: -0.03, head: 0.2 }, dead: { dy: -0.12, head: 0.35 },
    },
  },
  macaque: {
    label: '猿', drop: 'macaqueFur', dropChance: 0.35, extra: 'pebble', file: 'macaque', scale: 1, modelScale: 1, colour: 0x6a6258, place: 'dry', start: 'idle', home: 'pack', homeR: 6, wild: true, roam: 24,
    hp: 20, radius: 0.22, hitR: 0.3, hitY: 0.3, knock: 2.2, hurtT: 0.12, gore: 'fur',
    walk: 0.8, run: 6.2, accel: 10, turn: 6, idle: [1.5, 4], sitP: 0.5, sitT: [4, 9],
    notice: 22, near: 4.5, runNear: 10, runSpeed: 4.8, throwR: 16, tell: 0.55, throwT: 0.4, throwCd: [3.6, 6], throws: [1, 2], shriek: [1.6, 3.2],
    pebbleSpeed: 14, pebbleR: 0.55, dmg: 3, fleeT: [3, 5], calmAt: 30, boundPeriod: 0.42, boundHop: 0.12,
    stepAt: 0.12, stepGain: 0.15, stepH: 0.06, stepT: [0.08, 0.22], stepLead: 0.03, bob: 0.008, legShift: 0.45, len: 0.55,
    headTurn: 1.2, jawOpen: 0, poseRate: 12, flinchD: 0.05, airLeg: [-0.7, 0.7], deadLeg: [-0.3, 0.3], deadRoll: 1.45,
    pose: {
      idle: { head: 0.1, track: 0.3 }, wander: { head: 0.2 }, sit: { dy: -0.1, pitch: -0.35, head: -0.2, track: 0.5, rate: 6 },
      watch: { dy: -0.02, pitch: -0.12, head: -0.2, track: 1 }, tell: { dy: 0.04, pitch: -0.55, head: -0.35, track: 1, rate: 12 },
      throw: { pitch: -0.2, head: 0.1, track: 0.6, rate: 20 }, flee: { head: -0.05 }, hurt: { dy: -0.03, head: 0.2 }, dead: { dy: -0.24, head: 0.4 },
    },
  },
  heron: {
    label: '青鷺', drop: null, noHit: true, flier: true, file: 'heron', alt: 'heron-fly', scale: 1, modelScale: 1, colour: 0x8a929a, place: 'wade', start: 'idle', home: 'own', homeR: 4, wild: true, roam: 30,
    hp: 20, radius: 0.18, hitR: 0.3, hitY: 0.6, knock: 1, hurtT: 0.05, gore: 'fur',
    walk: 0.3, run: 1.2, accel: 5, turn: 2.2, idle: [2.5, 6], strikeP: 0.35, strikeT: 0.6,
    wary: 18, waryT: 1.6, stillSpeed: 0.6, flushAt: 9, runFlush: 20, runSpeed: 4.8, flyH: 6.5, flySpeed: 7.5, climb: 3, flyAway: 14,
    stepAt: 0.16, stepGain: 0.2, stepH: 0.08, stepT: [0.22, 0.45], stepLead: 0.02, bob: 0.004, legShift: 0.5, len: 0.4,
    headTurn: 1.0, jawOpen: 0, poseRate: 6, flinchD: 0.03, airLeg: [1.1, 1.1], deadLeg: [0.4, 0.4], deadRoll: 1.3,
    pose: {
      idle: { head: -0.05, track: 0.25 }, wander: { pitch: 0.12, head: 0.35 }, strike: { pitch: 0.3, head: 1.0, rate: 26 },
      wary: { pitch: -0.08, head: -0.35, track: 0.7 }, fly: { pitch: -0.1 }, dead: { dy: -0.3, head: 0.4 },
    },
  },
  duck: {
    label: '鴨', drop: null, noHit: true, flier: true, swim: true, minDepth: 0.22, float: 0.07, file: 'duck', alt: 'duck-fly', scale: 1, modelScale: 1, colour: 0x5a5040, place: 'lake', start: 'idle', home: 'pack', homeR: 5, wild: true, roam: 14,
    hp: 10, radius: 0.16, hitR: 0.25, hitY: 0.12, knock: 1, hurtT: 0.05, gore: 'fur',
    walk: 0.35, run: 1.1, accel: 2.5, turn: 2, idle: [2, 5], dabbleP: 0.4, dabbleT: [1.5, 3],
    wary: 16, flushAt: 7.5, runFlush: 15, runSpeed: 4.8, flyH: 6, flySpeed: 11, climb: 4.5, flyAway: 8, follow: [0.1, 0.5],
    stepAt: 0.1, stepGain: 0.1, stepH: 0, stepT: [0.1, 0.2], stepLead: 0, bob: 0, legShift: 0.5, len: 0.4,
    headTurn: 0.8, jawOpen: 0, poseRate: 8, flinchD: 0.02, airLeg: [0, 0], deadLeg: [0, 0], deadRoll: 1.3,
    pose: {
      idle: { head: 0.05, nod: 0.05 }, wander: { head: 0.1 }, dabble: { dy: -0.04, pitch: 1.1, head: 0.6, rate: 5 }, wary: { head: -0.2, track: 0.5 },
      fly: { pitch: -0.1 }, dead: { dy: -0.05 },
    },
  },
  owl: {
    label: '梟', drop: null, noHit: true, flier: true, perch: true, extra: 'owl-branch', file: 'owl', alt: 'owl-fly', scale: 1, modelScale: 1, colour: 0x7a7266, place: 'perch', start: 'perch', home: 'own', homeR: 8, wild: true, roam: 30,
    hp: 10, radius: 0.06, hitR: 0.25, hitY: 0.25, knock: 0, hurtT: 0.05, gore: 'fur',
    walk: 0, accel: 4, turn: 3, idle: [1, 2],
    perchH: [2.3, 3.1], perches: 3, wary: 12, flushAt: 5.5, runFlush: 11, runSpeed: 4.8, flySpeed: 6.5, arc: 0.9, stay: [25, 45], hoot: [6, 12], hootR: 50, swivel: [1.5, 4],
    stepAt: 0.06, stepGain: 0.1, stepH: 0, stepT: [0.1, 0.2], stepLead: 0, bob: 0, legShift: 0.5, len: 0.3,
    headTurn: 2.4, jawOpen: 0, poseRate: 8, flinchD: 0.02, airLeg: [0, 0], deadLeg: [0, 0], deadRoll: 1.3,
    pose: { perch: { head: 0.08 }, look: { head: -0.05, track: 1 }, flit: { pitch: -0.05 }, dead: { dy: -0.1 } },
  },
};
export const CRITTER_ICONS = {
  wolfPelt: '<svg viewBox="0 0 40 40"><path d="M8 8 L16 11 L24 11 L32 8 L29 17 L33 30 L25 27 L20 34 L15 27 L7 30 L11 17 Z" fill="#8b8f93" stroke="#2c2f33" stroke-width="2"/><path d="M20 13 L20 29" stroke="#5c6066" stroke-width="2"/></svg>',
  pigletMeat: '<svg viewBox="0 0 40 40"><path d="M9 22 Q9 10 21 10 Q32 10 31 21 Q30 31 19 31 Q9 31 9 22 Z" fill="#b5503f" stroke="#4a1710" stroke-width="2"/><circle cx="21" cy="20" r="4" fill="#f0e2c8" stroke="#6b5a40" stroke-width="1.5"/></svg>',
  crabShell: '<svg viewBox="0 0 40 40"><path d="M5 22 Q8 9 20 9 Q32 9 35 22 Q28 31 20 31 Q12 31 5 22 Z" fill="#8a4a32" stroke="#2f140b" stroke-width="2"/><path d="M12 17 Q20 13 28 17" fill="none" stroke="#c98a62" stroke-width="2"/></svg>',
  serowHorn: '<svg viewBox="0 0 40 40"><path d="M10 33 Q9 16 26 6 Q19 19 18 33 Z" fill="#3b352f" stroke="#12100e" stroke-width="2"/><path d="M12 27 L18 27 M12.5 21 L19 21 M15 15 L20.5 15" stroke="#857868" stroke-width="1.5"/></svg>',
  juvenileSkin: '<svg viewBox="0 0 40 40"><path d="M7 14 Q20 7 33 14 Q36 22 31 29 Q20 34 9 29 Q4 22 7 14 Z" fill="#4c5a45" stroke="#161d14" stroke-width="2"/><circle cx="15" cy="18" r="2" fill="#8fa27f"/><circle cx="24" cy="23" r="2.5" fill="#8fa27f"/><circle cx="21" cy="15" r="1.5" fill="#8fa27f"/></svg>',
  deerHide: '<svg viewBox="0 0 40 40"><path d="M9 9 L17 12 L23 12 L31 9 L29 18 L33 31 L25 28 L20 34 L15 28 L7 31 L11 18 Z" fill="#9a6238" stroke="#3a2010" stroke-width="2"/><circle cx="15" cy="17" r="1.4" fill="#ecdcc0"/><circle cx="24" cy="20" r="1.4" fill="#ecdcc0"/><circle cx="19" cy="24" r="1.4" fill="#ecdcc0"/><circle cx="25" cy="14" r="1.2" fill="#ecdcc0"/></svg>',
  deerAntler: '<svg viewBox="0 0 40 40"><path d="M12 35 Q14 22 22 8 M15 26 Q21 23 25 16 M18 19 Q12 14 10 8 M21 12 Q27 9 30 5" fill="none" stroke="#3b2a1a" stroke-width="5" stroke-linecap="round"/><path d="M12 35 Q14 22 22 8 M15 26 Q21 23 25 16 M18 19 Q12 14 10 8 M21 12 Q27 9 30 5" fill="none" stroke="#a98a62" stroke-width="2.5" stroke-linecap="round"/></svg>',
  hareFur: '<svg viewBox="0 0 40 40"><path d="M8 24 Q8 12 20 11 Q32 12 32 23 Q31 32 20 32 Q9 32 8 24 Z" fill="#a08460" stroke="#3a2c1c" stroke-width="2"/><path d="M13 20 Q20 16 27 20 M12 25 Q20 22 28 25" fill="none" stroke="#6e5a40" stroke-width="1.5"/><circle cx="28" cy="13" r="3" fill="#f2ece0" stroke="#6e5a40" stroke-width="1"/></svg>',
  foxPelt: '<svg viewBox="0 0 40 40"><path d="M7 10 L15 13 L22 13 L29 10 L27 19 L30 27 L23 26 L18 33 L13 26 L6 27 L10 19 Z" fill="#c8662a" stroke="#3e1c08" stroke-width="2"/><path d="M27 24 Q35 26 35 34 Q30 31 26 29 Z" fill="#c8662a" stroke="#3e1c08" stroke-width="1.5"/><path d="M33 31 L35 34 L31 33 Z" fill="#f4efe6"/><path d="M14 18 L22 18 L18 25 Z" fill="#f1e6d6"/></svg>',
  pheasantFeather: '<svg viewBox="0 0 40 40"><path d="M9 35 Q14 20 30 5 Q33 14 26 22 Q20 29 9 35 Z" fill="#6f7a58" stroke="#262a1c" stroke-width="2"/><path d="M9 35 L29 7" stroke="#e4dcc4" stroke-width="1.5"/><path d="M15 26 L21 27 M18 21 L25 21 M21 16 L28 15" stroke="#2a2a20" stroke-width="2"/></svg>',
  bearPelt: '<svg viewBox="0 0 40 40"><path d="M6 9 L16 12 L24 12 L34 9 L31 19 L35 32 L25 29 L20 35 L15 29 L5 32 L9 19 Z" fill="#26221e" stroke="#000" stroke-width="2"/><path d="M14 16 Q20 22 26 16 Q20 20 14 16 Z" fill="#e9dcc0" stroke="#e9dcc0" stroke-width="1.5"/></svg>',
  bearClaw: '<svg viewBox="0 0 40 40"><path d="M12 8 Q30 10 30 32 Q26 22 14 17 Z" fill="#2c2620" stroke="#0c0a08" stroke-width="2"/><path d="M14 10 Q26 13 28 26" fill="none" stroke="#8a7d6a" stroke-width="1.5"/></svg>',
  tanukiPelt: '<svg viewBox="0 0 40 40"><path d="M8 10 L16 13 L24 13 L32 10 L30 19 L33 30 L25 27 L20 33 L15 27 L7 30 L10 19 Z" fill="#7a6248" stroke="#2a1e12" stroke-width="2"/><path d="M12 16 Q20 21 28 16 Q20 19 12 16 Z" fill="#241a12" stroke="#241a12" stroke-width="2.5"/><path d="M16 25 L24 25" stroke="#c9b89a" stroke-width="2"/></svg>',
  badgerPelt: '<svg viewBox="0 0 40 40"><path d="M8 10 L16 13 L24 13 L32 10 L30 19 L33 30 L25 27 L20 33 L15 27 L7 30 L10 19 Z" fill="#8a8680" stroke="#262422" stroke-width="2"/><path d="M15 12 L18 26 M25 12 L22 26" stroke="#2a2826" stroke-width="3"/><path d="M20 12 L20 27" stroke="#eeeae2" stroke-width="2.5"/></svg>',
  macaqueFur: '<svg viewBox="0 0 40 40"><path d="M8 30 Q9 18 16 12 Q20 7 25 11 Q33 16 32 29 Q26 25 21 31 Q15 26 8 30 Z" fill="#8a7c68" stroke="#2e261c" stroke-width="2"/><path d="M14 24 Q17 17 21 14 M20 26 Q23 19 26 16" fill="none" stroke="#b7a88e" stroke-width="1.5"/></svg>',
};
const MOOD = {
  idle: 'calm', wander: 'calm', graze: 'calm', lurk: 'calm',
  alert: 'alert', warn: 'alert', stalk: 'alert', guard: 'alert', rouse: 'alert', moveoff: 'alert', hurt: 'alert', flipped: 'alert',
  stamp: 'alert', freeze: 'alert', watch: 'alert', follow: 'alert', wary: 'alert', fly: 'fleeing',
  down: 'alert',
  close: 'attacking', tell: 'attacking', lunge: 'attacking', snap: 'attacking', charge: 'attacking', backoff: 'attacking', recover: 'attacking', approach: 'attacking',
  flee: 'fleeing', bound: 'fleeing', retreat: 'fleeing', dead: 'dead',
  rest: 'calm', dig: 'calm', sit: 'calm', dabble: 'calm', perch: 'calm', strike: 'calm',
  grumble: 'alert', feign: 'alert', look: 'alert', throw: 'attacking', flit: 'fleeing',
};
const W219_KINDS = ['tanuki', 'badger', 'macaque', 'heron', 'duck', 'owl'];
const NODES = ['Body','Head', 'Jaw', 'Tail', 'Tail1', 'Tail2', 'Tail3', 'ClawL', 'ClawR', 'PincerL', 'PincerR', 'LegsL', 'LegsR'];
const ZERO_POSE = {};
const TAU = Math.PI * 2, CELL = 4;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const ease = (cur, to, rate, dt) => cur + (to - cur) * (1 - Math.exp(-rate * dt));
const sm = (u) => u * u * (3 - 2 * u);
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const _m = new THREE.Matrix4(), _mB = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _sc = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), ONE = new THREE.Vector3(1, 1, 1);
function blob(r, p, s = [1, 1, 1], seg = 10) {
  const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2));
  return g.applyMatrix4(_m.compose(_v.set(p[0], p[1], p[2]), _q.identity(), _sc.set(s[0], s[1], s[2])));
}
function limb(r0, r1, a, b, seg = 7) {
  _v2.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = _v2.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg);
  _q.setFromUnitVectors(UP, _v2.normalize());
  return g.applyMatrix4(_m.compose(_v.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, ONE));
}
function merge(list) {
  let nv = 0, ni = 0;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3);
    const src = g.index.array;
    for (let i = 0; i < src.length; i++) idx[oi + i] = src[i] + ov;
    ov += g.attributes.position.count; oi += src.length;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
function nodeOf(name, parent, p, geos, mat, shadow) {
  const o = geos ? new THREE.Mesh(merge(geos), mat) : new THREE.Group();
  o.name = name; o.position.set(p[0], p[1], p[2]);
  if (geos) { o.castShadow = !!shadow; o.receiveShadow = true; }
  parent.add(o);
  return o;
}
function legOf(name, parent, p, foot, r0, r1, mat, geos) {
  const l = nodeOf(name, parent, p, geos || [limb(r0, r1, [0, 0, 0], foot)], mat, false);
  l.userData.foot = foot;
  return l;
}
function standQuad(mat, D) {
  const root = new THREE.Group();
  const body = nodeOf('Body', root, [0, D.h, 0], [
    blob(1, [0, 0, 0], [D.bw, D.bh, D.bl]),
    blob(1, [0, -0.02 * D.h, D.bl * 0.62], [D.bw * 1.05, D.bh * 1.04, D.bl * 0.5]),
    limb(D.bw * 0.72, D.hw * 0.8, [0, D.bh * 0.3, D.bl * 0.8], [0, D.head[0] - D.hw * 0.2, D.head[1] - D.hw * 0.4]),
  ], mat, true);
  const hg = [blob(1, [0, 0, 0], [D.hw * 0.95, D.hw * 0.9, D.hw * 1.15]), limb(D.hw * 0.62, D.hw * 0.4, [0, -0.02, D.hw * 0.5], [0, -D.hw * 0.35 * D.droop, D.hw * 0.5 + D.snout])];
  for (const s of [-1, 1]) {
    hg.push(limb(D.hw * 0.3, D.hw * 0.08, [s * D.hw * 0.6, D.hw * 0.55, -D.hw * 0.2], [s * D.hw * (0.75 + D.earOut), D.hw * 0.55 + D.ear, -D.hw * 0.35], 6));
    if (D.horn) hg.push(limb(D.hw * 0.2, D.hw * 0.05, [s * D.hw * 0.4, D.hw * 0.75, -D.hw * 0.1], [s * D.hw * 0.55, D.hw * 0.75 + D.horn, -D.hw * 0.1 - D.horn * 0.8], 6));
  }
  const head = nodeOf('Head', body, [0, D.head[0], D.head[1]], hg, mat, true);
  if (D.jaw) nodeOf('Jaw', head, [0, -D.hw * 0.45, D.hw * 0.55], [blob(1, [0, 0, D.snout * 0.5], [D.hw * 0.33, D.hw * 0.12, D.snout * 0.55], 8)], mat, false);
  for (const [n, x, z] of [['LegFL', -1, 1], ['LegFR', 1, 1], ['LegBL', -1, -1], ['LegBR', 1, -1]]) {
    legOf(n, body, [x * D.lx, D.ly, z > 0 ? D.lzF : -D.lzB], [0, -(D.h + D.ly), 0], D.lr, D.lr * 0.55, mat);
  }
  nodeOf('Tail', body, [0, D.bh * 0.35, -D.bl * 0.95], [limb(D.tr, D.tr * 0.4, [0, 0, 0], [0, -D.tail * 0.5, -D.tail * 0.87])], mat, false);
  return root;
}
const STAND = {
  wolf: (mat) => standQuad(mat, { h: 0.62, bw: 0.165, bh: 0.185, bl: 0.42, hw: 0.115, head: [0.2, 0.6], snout: 0.2, droop: 0.4, ear: 0.1, earOut: 0, horn: 0, jaw: true, lx: 0.12, ly: -0.08, lzF: 0.3, lzB: 0.32, lr: 0.055, tr: 0.05, tail: 0.42 }),
  serow: (mat) => standQuad(mat, { h: 0.74, bw: 0.225, bh: 0.25, bl: 0.47, hw: 0.11, head: [0.33, 0.66], snout: 0.2, droop: 1.6, ear: 0.03, earOut: 0.8, horn: 0.13, jaw: false, lx: 0.14, ly: -0.1, lzF: 0.3, lzB: 0.32, lr: 0.065, tr: 0.04, tail: 0.16 }),
  piglet: (mat) => standQuad(mat, { h: 0.2, bw: 0.1, bh: 0.105, bl: 0.19, hw: 0.08, head: [0.03, 0.2], snout: 0.09, droop: 0.5, ear: 0.045, earOut: 0.2, horn: 0, jaw: false, lx: 0.06, ly: -0.05, lzF: 0.11, lzB: 0.11, lr: 0.028, tr: 0.012, tail: 0.09 }),
  juvenile: (mat) => {
    const root = new THREE.Group();
    const body = nodeOf('Body', root, [0, 0.11, 0], [blob(1, [0, 0, 0], [0.156, 0.08, 0.3])], mat, true);
    const head = nodeOf('Head', body, [0, 0.005, 0.28], [blob(1, [0, 0.012, 0.12], [0.15, 0.05, 0.16]), blob(1, [0.09, 0.05, 0.16], [0.018, 0.014, 0.018], 6), blob(1, [-0.09, 0.05, 0.16], [0.018, 0.014, 0.018], 6)], mat, true);
    nodeOf('Jaw', head, [0, -0.012, 0.0], [blob(1, [0, -0.012, 0.12], [0.142, 0.03, 0.155])], mat, false);
    const t1 = nodeOf('Tail1', body, [0, 0, -0.26], [limb(0.085, 0.065, [0, 0, 0.03], [0, 0, -0.24], 8)], mat, true);
    const t2 = nodeOf('Tail2', t1, [0, 0, -0.24], [limb(0.065, 0.045, [0, 0, 0.01], [0, 0, -0.24], 8)], mat, false);
    nodeOf('Tail3', t2, [0, 0, -0.24], [limb(0.045, 0.012, [0, 0, 0.01], [0, 0, -0.26], 8)], mat, false);
    for (const [n, x, z] of [['LegFL', -1, 0.2], ['LegFR', 1, 0.2], ['LegBL', -1, -0.2], ['LegBR', 1, -0.2]]) legOf(n, body, [x * 0.13, -0.01, z], [x * 0.12, -0.1, 0.02], 0.036, 0.024, mat);
    return root;
  },
  crab: (mat) => {
    const root = new THREE.Group();
    const body = nodeOf('Body', root, [0, 0.2, 0], [
      blob(1, [0, 0, 0], [0.3, 0.105, 0.215]), blob(1, [0, -0.03, 0.02], [0.26, 0.07, 0.2]),
      limb(0.016, 0.013, [0.09, 0.06, 0.18], [0.1, 0.14, 0.22], 5), limb(0.016, 0.013, [-0.09, 0.06, 0.18], [-0.1, 0.14, 0.22], 5),
    ], mat, true);
    for (const [s, sd] of [[-1, 'L'], [1, 'R']]) {
      const claw = nodeOf('Claw' + sd, body, [s * 0.24, -0.02, 0.16], [limb(0.042, 0.036, [0, 0, 0], [s * 0.06, 0, 0.16]), blob(1, [s * 0.07, -0.01, 0.27], [0.065, 0.05, 0.12])], mat, true);
      nodeOf('Pincer' + sd, claw, [s * 0.07, 0.03, 0.25], [limb(0.03, 0.008, [0, 0, 0], [0, 0.005, 0.15], 6)], mat, false);
      const legs = nodeOf('Legs' + sd, body, [s * 0.27, -0.03, -0.03], null, mat, false);
      [0.13, 0.045, -0.045, -0.135].forEach((z, i) => {
        const foot = [s * 0.2, -0.17, z * 0.25];
        legOf('Leg' + sd + (i + 1), legs, [0, 0, z], foot, 0, 0, mat, [limb(0.022, 0.018, [0, 0, 0], [s * 0.12, 0.05, z * 0.12]), limb(0.018, 0.008, [s * 0.12, 0.05, z * 0.12], foot)]);
      });
    }
    return root;
  },
};
function measureLeg(leg, body) {
  body.updateWorldMatrix(true, true);
  _m.copy(body.matrixWorld).invert();
  let minY = Infinity, maxY = -Infinity;
  const each = (fn) => leg.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    _mB.multiplyMatrices(_m, o.matrixWorld);
    const p = o.geometry.attributes.position, step = Math.max(1, Math.floor(p.count / 4000));
    for (let i = 0; i < p.count; i += step) fn(_v.fromBufferAttribute(p, i).applyMatrix4(_mB));
  });
  each((v) => { if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y; });
  if (!(maxY > minY)) return null;
  const h = maxY - minY;
  let fx = 0, fz = 0, fn = 0, tx = 0, tz = 0, tn = 0;
  each((v) => { if (v.y < minY + 0.12 * h) { fx += v.x; fz += v.z; fn++; } if (v.y > maxY - 0.15 * h) { tx += v.x; tz += v.z; tn++; } });
  return [fx / fn, minY, fz / fn, tx / tn, maxY, tz / tn];
}
const restOf = (o) => ({ x: o.position.x, y: o.position.y, z: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z });
function rigTemplate(root, K, kind, warn) {
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.setScalar(1);
  root.updateMatrixWorld(true);
  let body = root.getObjectByName('Body');
  if (!body) { body = new THREE.Group(); body.name = 'Body'; for (const ch of [...root.children]) body.add(ch); root.add(body); warn(kind + ': no Body node (the whole model is used as the body)'); }
  if (body.parent !== root) root.attach(body);
  if (Math.abs(body.scale.x - 1) + Math.abs(body.scale.y - 1) + Math.abs(body.scale.z - 1) > 1e-3 || Math.abs(body.rotation.y) + Math.abs(body.rotation.z) > 1e-3) warn(kind + ': Body has a rotation or scale (feet will not plant exactly)');
  const legNodes = [];
  root.traverse((o) => { if (/^Leg([FB][LR]|[LR]\d)$/.test(o.name)) legNodes.push(o); });
  const rig = { body: null, legs: [], rest: {}, paw: -1 };
  for (const leg0 of legNodes) {
    let leg = leg0;
    const name = leg.name;
    if (leg.parent !== body) body.attach(leg);
    let foot = leg.userData.foot || null;
    if (!foot) {
      const ms = measureLeg(leg, body);
      if (!ms) continue;
      const h = ms[4] - ms[1];
      const plain = Math.abs(leg.rotation.x) + Math.abs(leg.rotation.y) + Math.abs(leg.rotation.z) < 1e-3 && Math.abs(leg.scale.x - 1) + Math.abs(leg.scale.y - 1) + Math.abs(leg.scale.z - 1) < 1e-3;
      if (!plain || leg.position.y < ms[1] + 0.55 * h) {
        const g = new THREE.Group();
        g.position.set(ms[3], ms[4] - 0.08 * h, ms[5]);
        body.add(g); g.updateWorldMatrix(true, false); g.attach(leg);
        leg.name = name + 'Mesh'; g.name = name; leg = g;
      }
      foot = [ms[0] - leg.position.x, ms[1] - leg.position.y, ms[2] - leg.position.z];
    }
    if (!(foot[1] < -1e-3)) continue;
    const mq = /^Leg([FB])([LR])$/.exec(name), mc = /^Leg([LR])(\d)$/.exec(name);
    const grp = mq ? ((mq[1] === 'F' ? 0 : 1) ^ (mq[2] === 'L' ? 0 : 1)) : ((Number(mc[2]) + (mc[1] === 'L' ? 0 : 1)) & 1);
    if (K.paw && K.paw.leg === name) rig.paw = rig.legs.length;
    rig.legs.push({ name, x: leg.position.x, y: leg.position.y, z: leg.position.z, fx: foot[0], fy: foot[1], fz: foot[2], grp, fore: mq ? mq[1] === 'F' : Number(mc[2]) <= 2, sprawl: !!K.sprawl && Math.abs(foot[0]) > 0.02 });
  }
  rig.body = restOf(body);
  for (const n of NODES) { const o = root.getObjectByName(n); if (o && o !== body) rig.rest[n] = restOf(o); }
  return rig;
}
let S = null;
const P = { x: 0, y: 0, z: 0, fx: 0, fz: 1, speed: 0, dead: false, depth: -9, wetT: 0, splash: false, obj: null, init: false, sense: 1 };
const _from = new THREE.Vector3(), _aim = new THREE.Vector3();
const noop = () => {};
function set(c, s) { c.state = s; c.t = 0; c.mood = MOOD[s] || 'calm'; }
const AV_C = [Math.cos(0.6), Math.cos(1.2), Math.cos(1.57)], AV_S = [Math.sin(0.6), Math.sin(1.2), Math.sin(1.57)];
function go(c, dx, dz, speed, dt, K) {
  c.want = speed;
  if (speed > 0.3 && S.grid) {
    const rad = K.radius * c.scale, look = rad + 0.9;
    c.avT -= dt; c.detT -= dt;
    if (c.stuck > 0.6) { c.stuck = 0; c.avS = -c.avS; c.detT = 1; c.avT = 1; }
    if (c.detT > 0) { const x = dx * AV_C[1] + dz * AV_S[1] * c.avS; dz = dz * AV_C[1] - dx * AV_S[1] * c.avS; dx = x; }
    if (blocked(c.x + dx * look, c.z + dz * look, rad)) {
      if (c.avT <= 0) c.avS = blocked(c.x + (dx * AV_C[0] + dz * AV_S[0]) * look, c.z + (dz * AV_C[0] - dx * AV_S[0]) * look, rad) ? -1 : 1;
      c.avT = 0.6;
      for (let k = 0; k < 3; k++) {
        const x = dx * AV_C[k] + dz * AV_S[k] * c.avS, z = dz * AV_C[k] - dx * AV_S[k] * c.avS;
        if (k === 2 || !blocked(c.x + x * look, c.z + z * look, rad)) { dx = x; dz = z; break; }
      }
    }
  }
  const a = 1 - Math.exp(-K.accel * dt); c.vx += (dx * speed - c.vx) * a; c.vz += (dz * speed - c.vz) * a;
}
function stop(c, dt, K) { const a = Math.exp(-(K.accel + 6) * dt); c.vx *= a; c.vz *= a; }
function face(c, to, rate, dt) { const d = wrap(to - c.facing), m = rate * dt; c.facing = wrap(c.facing + (d > m ? m : d < -m ? -m : d)); }
function pickHome(c) {
  const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * c.homeR;
  c.tx = c.homeX + Math.sin(a) * r; c.tz = c.homeZ + Math.cos(a) * r;
}
function release(c) {
  const pk = c.pack;
  if (pk.attacker === c) { pk.attacker = null; pk.cd = c.K.cd && c.K.cd.length ? rnd(c.K.cd) : 1; if (brawl190(pk)) pk.cd = Math.max(pk.cd, rnd(CRITTER166.brawl190.gap)); }
}
function brawl190(pk) { return S.brawl.on && pk.kind === 'wolf' && Math.hypot(pk.x - S.brawl.x, pk.z - S.brawl.z) < CRITTER166.brawl190.near + pk.r; }
function calm(c, K, dt, speed, sideways) {
  if (S.l9 && S.l9.step(c, K, dt)) return;
  if (c.state !== 'wander') {
    stop(c, dt, K);
    if (c.state === 'idle' && c.t > c.wait) { pickHome(c); c.side = Math.random() < 0.5 ? 1 : -1; set(c, 'wander'); }
    return;
  }
  const dx = c.tx - c.x, dz = c.tz - c.z, d = Math.hypot(dx, dz);
  if (d < 0.5 || c.t > 9) { c.wait = rnd(K.idle); set(c, 'idle'); return; }
  go(c, dx / d, dz / d, speed, dt, K);
  face(c, Math.atan2(dx, dz) + (sideways ? c.side * Math.PI / 2 : 0), K.turn, dt);
}
function bite(c, K) {
  if (c.bit || P.dead) return;
  const hx = c.x + Math.sin(c.facing) * K.headReach, hz = c.z + Math.cos(c.facing) * K.headReach;
  if (Math.hypot(P.x - hx, P.z - hz) > K.biteR) return;
  c.bit = true;
  strike(c, K);
}
function strike(c, K) {
  if (P.rope252 && small252(c.kind)) { FIX252.n.smallOff++; return; }
  let heavy256 = !!K.heavy;
  if (P.boat256) {
    const b = P.obj.boat248, v = paddleBlow256(c.kind, b && b.stroking ? 0 : P.strokeAgo256);
    if (v === 'off') { FIX256.n.smallOff++; return; }
    if (v === 'dodge') { FIX256.n.paddleDodge++; S.env.log(`critter ${c.kind}#${c.id} a stroke took the canoe out of its reach`); return; }
    if (v === 'seat') { FIX256.n.paddleSeat++; heavy256 = false; }
  }
  if (P.beach256 && c.kind === 'juvenile') { FIX256.n.beachOff++; return; }
  _from.set(c.x, c.y, c.z);
  if (!P.obj.hurt(K.dmg, _from, heavy256)) { S.env.log(`critter ${c.kind}#${c.id} attack avoided`); return; }
  if (K.knockMul && P.obj.knock) P.obj.knock.multiplyScalar(K.knockMul);
  S.env.playerHit(K.dmg, !!K.heavy);
  S.env.log(`critter ${c.kind}#${c.id} hit the hunter ${K.dmg}`);
}
function startLunge(c, K) {
  c.aim = c.ang; c.bit = false; c.air = true;
  c.lungeT = clamp((c.dist + K.lungePast) / K.lungeSpeed, 0.2, K.lungeLen / K.lungeSpeed);
  set(c, 'lunge');
}
function lunge(c, K) {
  const u = c.t / c.lungeT;
  c.vx = Math.sin(c.aim) * K.lungeSpeed; c.vz = Math.cos(c.aim) * K.lungeSpeed; c.facing = c.aim;
  c.hop = Math.sin(Math.PI * clamp(u, 0, 1)) * K.lungeHop;
  bite(c, K);
  if (u < 1) return false;
  c.hop = 0; c.air = false;
  return true;
}
const seen314 = (kind) => (S.h14 ? S.h14.mul(kind) : 1);
const THINK = {
  wolf(c, K, dt) {
    const pk = c.pack;
    switch (c.state) {
      case 'idle': case 'wander':
        calm(c, K, dt, K.walk, false);
        if (!P.dead && pk.alert) set(c, 'alert');
        else if (!P.dead && c.dist * seen314('wolf') < K.sense) set(c, 'warn');
        break;
      case 'warn': {
        if (pk.alert) { set(c, 'alert'); break; }
        if (P.dead || (c.dist * seen314('wolf') > K.sense + 4 && !(pk.anger > 0.05))) { c.wait = rnd(K.idle); set(c, 'idle'); break; }
        const W = CRITTER166.wolf181, base = Math.atan2(P.x - pk.x, P.z - pk.z);
        if (c.dist < W.keep && c.dist > 0.01) {
          const ax = -c.dx / c.dist, az = -c.dz / c.dist, al = ax * P.fx + az * P.fz;
          let sx = ax - al * P.fx, sz = az - al * P.fz, sl = Math.hypot(sx, sz);
          if (sl < 0.3) { const sg = c.seed < 0.5 ? 1 : -1; sx = P.fz * sg; sz = -P.fx * sg; sl = 1; }
          if (Math.hypot(c.x - pk.x, c.z - pk.z) < pk.r + W.roam) go(c, sx / sl, sz / sl, K.walk + (W.giveWay - K.walk) * Math.min(1, 2 * (1 - c.dist / W.keep)), dt, K); else stop(c, dt, K);
        } else {
          const a = base + (c.rank - (pk.n - 1) / 2) * 0.55 + Math.sin(c.t * 0.6 + c.seed * 6.28) * 0.4, R = Math.min(pk.r * 0.6, 4.5);
          const px = pk.x + Math.sin(a) * R, pz = pk.z + Math.cos(a) * R, tx = px - c.x, tz = pz - c.z, td = Math.hypot(tx, tz);
          if (td > 0.6 && Math.hypot(px - P.x, pz - P.z) > W.keep) go(c, tx / td, tz / td, K.walk * (td > 3 ? 1.6 : 1), dt, K); else stop(c, dt, K);
        }
        face(c, c.ang, K.turn * 0.7, dt);
        if (c.voiceT <= 0 && pk.anger > 0.25 && c.dist < W.ring + 4) { S.env.sound('critSnarl166', c.x, c.z, 0.55 + 0.45 * pk.anger); c.voiceT = rnd(W.growl) * (1.4 - pk.anger); }
        break;
      }
      case 'alert':
        stop(c, dt, K); face(c, c.ang, K.turn, dt);
        if (c.t > K.alertT + c.slot * 0.25) set(c, 'stalk');
        break;
      case 'stalk': {
        if (P.dead || c.dist > (S.w10 ? S.w10.tires(c, K.giveUp) : K.giveUp) || !pk.alert) { pk.alert = false; pickHome(c); set(c, 'wander'); break; }
        if (S.w10 && S.w10.step(c, K, dt)) break;
        const a = pk.ang + c.rank * TAU / Math.max(1, pk.n);
        const ring = pk.brawl ? CRITTER166.brawl190.ring : K.ring;
        let R = ring[0] + (ring[1] - ring[0]) * c.seed;
        if (blocked(P.x + Math.sin(a) * R, P.z + Math.cos(a) * R, K.radius + 0.3)) R -= 2;
        let hold = false; if (S.w10) { const r = S.w10.ring(a, R); if (r > 0) R = r; else { hold = true; R = Math.min(R, Math.max(3, c.dist)); } if (c.dist > R + 1 && Math.abs(P.y - c.y) > 1) hold = true; }
        const th = c.ang + Math.PI, da = hold ? 0 : wrap(a - th), er = R - c.dist;
        c.slotErr = Math.hypot(er, da * R);
        const vr = clamp(er * K.slotGain, -K.run, K.retreat), vt = clamp(da * R * K.slotGain, -K.run, K.run) + pk.spin * K.prowl;
        const sv = Math.hypot(vr, vt), k = sv > K.run ? K.run / sv : 1, sr = Math.sin(th), cr = Math.cos(th);
        const wx = (sr * vr + cr * vt) * k, wz = (cr * vr - sr * vt) * k, w = Math.hypot(wx, wz);
        if (w > 0.15) go(c, wx / w, wz / w, w, dt, K); else stop(c, dt, K);
        const sp = Math.hypot(c.vx, c.vz);
        face(c, sp > 1.2 ? Math.atan2(c.vx, c.vz) : c.ang, K.turn, dt);
        break;
      }
      case 'close':
        if (P.dead || P.y - c.y > CRITTER166.wolf181.ledge || (pk.brawl && S.brawl.busy)) { release(c); set(c, 'stalk'); break; }
        go(c, Math.sin(c.ang), Math.cos(c.ang), K.run, dt, K); face(c, c.ang, K.turn, dt);
        if (c.dist < K.lungeFrom) { set(c, 'tell'); S.env.sound('critSnarl166', c.x, c.z, 1); }
        else if (c.t > 3) { release(c); set(c, 'stalk'); }
        break;
      case 'tell':
        stop(c, dt, K); face(c, c.ang, K.turn * 0.8, dt);
        if (c.t >= K.tell) startLunge(c, K);
        break;
      case 'lunge':
        if (lunge(c, K)) set(c, 'backoff');
        break;
      case 'backoff': {
        const t = c.t - (c.bit ? K.backPause : K.missPause);
        if (t < 0) { stop(c, dt * 3, K); face(c, c.ang, K.turn, dt); break; }
        const u = t / K.backT;
        c.air = u < 1; c.hop = u < 1 ? Math.sin(Math.PI * u) * K.backHop : 0;
        c.vx = -Math.sin(c.ang) * K.backSpeed; c.vz = -Math.cos(c.ang) * K.backSpeed;
        face(c, c.ang, K.turn, dt);
        if (u >= 1) { release(c); set(c, 'stalk'); }
        break;
      }
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) set(c, 'stalk');
        break;
      case 'flee':
        go(c, -Math.sin(c.ang), -Math.cos(c.ang), K.fleeSpeed, dt, K); face(c, c.ang + Math.PI, K.turn, dt);
        if (c.dist > K.fleeGone || c.t > K.fleeT) { c.gone = true; S.env.log(`critter wolf#${c.id} fled`); }
        break;
      default: break;
    }
  },
  piglet(c, K, dt) {
    if (c.state === 'idle' || c.state === 'wander') {
      calm(c, K, dt, K.walk, false);
      if (!P.dead && c.dist < K.scare) startle(c, 0.7);
    } else if (c.state === 'flee') {
      const a = c.ang + Math.PI + Math.sin(c.t * 7 + c.seed * 9) * 0.6;
      go(c, Math.sin(a), Math.cos(a), c.t > K.tireT ? K.trot : K.run, dt, K);
      if (Math.hypot(c.vx, c.vz) > 0.5) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
      if (c.dist > K.calmAt && c.t > 1) { c.wait = 1 + Math.random() * 2; set(c, 'idle'); }
    } else if (c.state === 'hurt') {
      stop(c, dt, K);
      if (c.t > K.hurtT) startle(c, 1);
    }
  },
  crab(c, K, dt) {
    const sp = c.wet ? K.wetSpeed : K.walk, rel = wrap(c.ang - c.facing);
    switch (c.state) {
      case 'idle': case 'wander':
        calm(c, K, dt, sp, true);
        if (!P.dead && c.dist < K.sense) set(c, 'guard');
        break;
      case 'guard':
        if (P.dead || c.dist > K.giveUp) { c.wait = 1; set(c, 'idle'); break; }
        face(c, c.ang, K.turn, dt);
        c.sideT -= dt;
        if (c.sideT <= 0) { c.sideT = K.weave * (0.6 + Math.random() * 0.8); c.side = -c.side; }
        if (c.dist > K.snapFrom * 0.9) { const a = c.ang + c.side * 0.95; go(c, Math.sin(a), Math.cos(a), sp * K.guardSpeed, dt, K); } else stop(c, dt, K);
        c.cd -= dt;
        if (c.cd <= 0 && c.dist < K.snapFrom && Math.abs(rel) < K.snapArc && c.pack.busy < K.gang) { c.pack.busy++; set(c, 'tell'); }
        break;
      case 'tell':
        stop(c, dt, K); face(c, c.ang, K.tellTurn, dt);
        if (c.t >= K.tell) { c.aim = c.facing; c.bit = false; c.clacked = false; set(c, 'snap'); }
        break;
      case 'snap': {
        const u = c.t / K.snapT, v = u < 0.6 ? K.snapSpeed : 0;
        c.vx = Math.sin(c.aim) * v; c.vz = Math.cos(c.aim) * v;
        if (u > 0.4 && !c.clacked) { c.clacked = true; S.env.sound('critClack166', c.x, c.z, 1, false); }
        if (u > 0.3 && u < 0.85 && !c.bit && !P.dead && c.dist < K.snapR && Math.abs(rel) < K.hitArc) { c.bit = true; strike(c, K); }
        if (u >= 1) { c.cd = rnd(K.cd); set(c, 'recover'); }
        break;
      }
      case 'recover':
        stop(c, dt, K); face(c, c.ang, K.recoverTurn, dt);
        if (c.t > K.recover) set(c, 'guard');
        break;
      case 'flipped':
        stop(c, dt, K);
        if (c.t > K.flipT) { c.cd = 0.5; set(c, 'recover'); }
        break;
      default: break;
    }
  },
  serow(c, K, dt) {
    switch (c.state) {
      case 'idle': case 'wander': case 'graze':
        if (c.state === 'graze') { stop(c, dt, K); if (c.t > c.wait || (!P.dead && c.dist < (K.lookUp || 0))) { c.wait = rnd(K.idle); set(c, 'idle'); } }
        else if (c.state === 'idle' && c.t > c.wait && c.dist > K.wary + 5 && Math.random() < 0.5) { c.wait = 2 + Math.random() * 4; set(c, 'graze'); }
        else calm(c, K, dt, K.walk, false);
        if (!P.dead) {
          c.cd -= dt;
          if (c.dist < K.space && c.cd <= 0) serowTell(c);
          else if (c.dist < K.wary) set(c, 'moveoff');
        }
        break;
      case 'moveoff':
        if (P.dead || c.dist > K.waryOut) { c.wait = 2 + Math.random() * 3; set(c, 'idle'); break; }
        c.cd -= dt;
        if (c.dist < K.space && c.cd <= 0) { serowTell(c); break; }
        awayUphill(c, K, 0.6, dt);
        go(c, c.dirX, c.dirZ, K.trot, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        break;
      case 'tell':
        stop(c, dt, K); face(c, c.ang, K.turn, dt);
        if (c.t >= K.tell) { c.aim = c.ang; c.bit = false; c.runD = 0; set(c, 'charge'); }
        break;
      case 'charge': {
        if (c.t < 0.35) { const d = wrap(c.ang - c.aim), mx = K.steer * dt; c.aim += d > mx ? mx : d < -mx ? -mx : d; }
        const v = K.chargeSpeed * Math.min(1, c.t / 0.12 + 0.2);
        c.vx = Math.sin(c.aim) * v; c.vz = Math.cos(c.aim) * v; c.facing = c.aim;
        bite(c, K);
        c.runD += v * dt;
        if (c.runD > K.chargeLen || c.t > K.chargeT) { c.cd = K.cd; c.gradT = 0; set(c, 'bound'); }
        break;
      }
      case 'bound': {
        awayUphill(c, K, 1.2, dt);
        go(c, c.dirX, c.dirZ, K.boundSpeed, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        const ph = (c.t % K.boundPeriod) / K.boundPeriod;
        c.air = ph < 0.62; c.hop = c.air ? Math.sin(Math.PI * ph / 0.62) * K.boundHop : 0;
        if (c.t > K.boundT || (c.dist > K.boundFar && c.t > 1.2)) { c.air = false; c.hop = 0; c.homeX = c.x; c.homeZ = c.z; c.wait = 3; set(c, 'idle'); }
        break;
      }
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) serowTell(c);
        break;
      default: break;
    }
  },
  juvenile(c, K, dt) {
    const sp = c.wet ? K.wetSpeed : K.walk;
    if (!c.wet && c.state !== 'lurk') c.dry += dt; else c.dry = Math.max(0, c.dry - dt * 2);
    switch (c.state) {
      case 'lurk':
        stop(c, dt, K);
        if (!P.dead && ((P.splash && c.dist < K.hear) || (c.dist < CRITTER166.young181.step && P.depth > CRITTER166.splashDepth) || c.drawn)) {
          c.drawn = true; c.wait = c.dist < K.near ? 0.1 : 0.15 + Math.random() * 0.7; set(c, 'rouse');
        }
        break;
      case 'rouse':
        stop(c, dt, K); face(c, c.rally ? Math.atan2(c.rx - c.x, c.rz - c.z) : c.ang, K.turn * 0.5, dt);
        if (c.t > c.wait) set(c, 'approach');
        break;
      case 'approach': {
        if (P.dead || (c.dist > K.giveUp && !c.rally)) { set(c, 'retreat'); break; }
        if (c.dry > K.dryMax) { c.tired = true; set(c, 'retreat'); S.env.log(`critter juvenile#${c.id} tired on dry ground`); break; }
        if (NUSHI211W.on && Math.hypot(P.x - ELDER211[0], P.z - ELDER211[1]) < NUSHI211W.safeR + NUSHI211W.youngPad) { c.rally = false; set(c, 'retreat'); break; }
        let a = c.ang;
        if (c.rally) {
          const rx = c.rx - c.x, rz = c.rz - c.z;
          if (rx * rx + rz * rz < 9 || c.dist < K.hear * 0.6) c.rally = false; else a = Math.atan2(rx, rz);
        }
        face(c, a, K.turn, dt);
        c.cd -= dt;
        const Y5 = CRITTER166.young185, bossNear = bossFight185(c), myTurn = !bossNear || (!bossEntrance185() && (!S.boss.attacker || S.boss.attacker === c) && S.boss.gap <= 0);
        if (bossNear && !myTurn && !c.rally && c.dist < Y5.hold) stop(c, dt, K);
        else go(c, Math.sin(c.facing), Math.cos(c.facing), sp, dt, K);
        if (c.cd <= 0 && myTurn && c.dist < K.lungeFrom && Math.abs(wrap(c.ang - c.facing)) < 0.6) {
          c.bossTell = bossNear;
          if (bossNear) { S.boss.attacker = c; tellSplash185(c); }
          set(c, 'tell'); S.env.sound('critLunge166', c.x, c.z, 1, true);
        }
        break;
      }
      case 'tell': {
        stop(c, dt, K); face(c, c.ang, K.turn, dt);
        const tl = c.bossTell ? CRITTER166.young185.tell : K.tell;
        if (c.bossTell && c.t >= tl * 0.5 && c.t - dt < tl * 0.5) tellSplash185(c);
        if (c.t >= tl) {
          startLunge(c, K);
          S.env.sound('critLunge166', c.x, c.z, 1, false);
          if (c.wet) S.env.burst('foam', c.x, c.y + c.depth + 0.05, c.z, 8, 2.5, 1.6, 0.8);
        }
        break;
      }
      case 'lunge':
        if (lunge(c, K)) { c.cd = c.bossTell ? rnd(CRITTER166.young185.cd) : rnd(K.cd); set(c, 'recover'); }
        break;
      case 'recover':
        stop(c, dt * 2, K);
        if (c.t > K.recover) set(c, c.dry > K.dryMax ? 'retreat' : 'approach');
        break;
      case 'retreat': {
        const dx = c.homeX - c.x, dz = c.homeZ - c.z, d = Math.hypot(dx, dz);
        if (d < 1.2 && (c.wet || d < 0.4)) { c.drawn = false; c.tired = false; c.rally = false; c.dry = 0; set(c, 'lurk'); break; }
        face(c, Math.atan2(dx, dz), K.turn, dt);
        go(c, Math.sin(c.facing), Math.cos(c.facing), c.tired && !c.wet ? K.tiredSpeed : sp * 0.8, dt, K);
        break;
      }
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) set(c, c.tired ? 'retreat' : 'approach');
        break;
      default: break;
    }
  },
  deer(c, K, dt) {
    const run = P.speed > K.runSpeed;
    switch (c.state) {
      case 'graze':
        stop(c, dt, K); c.stamped = false;
        if (!P.dead && deerSpooked(c, K, run, K.grazeSpook, 0)) { deerBolt(c, K); break; }
        if (S.h275 && !P.dead && S.h275.lift(c)) { c.wait = rnd(K.headUp); set(c, 'idle'); break; }
        if (c.t > c.wait) { c.wait = rnd(K.headUp); set(c, 'idle'); }
        break;
      case 'idle': case 'wander':
        if (c.state === 'idle' && c.t > c.wait && !(S.l9 && S.l9.busy(c)) && (c.sd > K.wary || P.speed < K.stillSpeed)) { c.wait = rnd(K.grazeT); set(c, 'graze'); break; }
        calm(c, K, dt, K.walk, false);
        c.stamped = false;
        if (!P.dead) { if (deerSpooked(c, K, run, K.spook, K.near)) deerBolt(c, K); else if (c.sd < K.wary && P.speed > K.stillSpeed) { c.stillT = 0; set(c, 'alert'); } }
        break;
      case 'alert': case 'stamp':
        stop(c, dt, K); face(c, c.ang, K.turn * 0.6, dt);
        c.stillT = P.speed < K.stillSpeed ? c.stillT + dt : 0;
        if (P.dead || c.sd > K.wary + 5) { c.wait = rnd(K.idle); set(c, 'idle'); }
        else if (deerSpooked(c, K, run, K.spook, K.near)) deerBolt(c, K);
        else if (c.stillT > K.calmT) { c.wait = rnd(K.grazeT); set(c, 'graze'); }
        else if (c.state === 'alert' && !c.stamped && c.t > K.stampAt) { c.stamped = true; set(c, 'stamp'); S.env.sound('critThump218', c.x, c.z, 0.7, true); }
        else if (c.state === 'stamp' && c.t > K.stampT) set(c, 'alert');
        break;
      case 'bound': {
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.boundSpeed, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn * 1.5, dt);
        gallop(c, K.boundPeriod, K.boundHop, 0.6);
        if (c.t > K.boundT) { c.air = false; c.hop = 0; set(c, 'flee'); }
        break;
      }
      case 'flee':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, S.l9 && c.r9 >= 0 ? S.l9.pace(c) : K.trot, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if (S.l9 && c.r9 >= 0) { if (!S.l9.running(c)) settle(c, 6, 2); break; }
        if (c.dist > K.fleeFar || c.t > 8) settle(c, 5, 2);
        break;
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) deerBolt(c, K);
        break;
      default: break;
    }
  },
  hare(c, K, dt) {
    const run = P.speed > K.runSpeed;
    switch (c.state) {
      case 'idle': case 'wander':
        calm(c, K, dt, K.walk, false);
        if (c.state === 'wander') gallop(c, K.hopPeriod, K.hopH, 0.55); else { c.air = false; c.hop = 0; }
        if (!P.dead && (c.sd < K.boltAt || (run && c.sd < K.runBolt))) hareBolt(c);
        else if (!P.dead && c.sd < K.freezeAt) { c.air = false; c.hop = 0; set(c, 'freeze'); }
        break;
      case 'freeze':
        stop(c, dt * 3, K);
        if (P.dead || c.sd > K.freezeAt + 4) { c.wait = rnd(K.idle); set(c, 'idle'); }
        else if (c.sd < K.frozenBolt || (run && c.sd < K.runBolt) || c.t > K.freezeMax) hareBolt(c);
        break;
      case 'flee': {
        c.zigT -= dt;
        if (c.zigT <= 0) { c.zigT = rnd(K.zigT); c.side = -c.side; }
        wildAway(c, K, dt);
        const a = Math.atan2(c.dirX, c.dirZ) + (c.t > 0.3 ? c.side * K.zigA : 0);
        go(c, Math.sin(a), Math.cos(a), K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.5) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        gallop(c, K.sprintPeriod, K.sprintH, 0.6);
        if ((c.dist > K.calmAt && c.t > 1.5) || c.t > 9) settle(c, 4, 1);
        break;
      }
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) hareBolt(c);
        break;
      default: break;
    }
  },
  fox(c, K, dt) {
    c.cd -= dt;
    const rush = P.speed > K.rush && c.sd < K.shy && c.dist > 0.01 && -(c.dx * P.fx + c.dz * P.fz) / c.dist > 0.7;
    switch (c.state) {
      case 'idle': case 'wander':
        calm(c, K, dt, K.walk, false);
        if (!P.dead && c.sd < K.notice && c.cd <= 0) { if (rush || c.sd < K.near) foxFlee(c, K); else set(c, 'watch'); }
        break;
      case 'watch': case 'follow': {
        if (P.dead || c.sd > K.notice + 8 || Math.hypot(c.x - c.zoneX, c.z - c.zoneZ) > c.zoneR + K.giveUp) { c.cd = rnd(K.backT); pickHome(c); set(c, 'wander'); break; }
        if (rush || c.sd < K.near) { foxFlee(c, K); break; }
        if (c.state === 'watch') {
          stop(c, dt, K); face(c, c.ang, K.turn, dt);
          if (c.dist > K.keep[1] && c.t > 1.2) set(c, 'follow');
          break;
        }
        const want = (K.keep[0] + K.keep[1]) * 0.5, sa = Math.sin(c.ang), ca = Math.cos(c.ang), off = (c.seed - 0.5) * 6;
        const tx = P.x - sa * want + ca * off, tz = P.z - ca * want - sa * off, dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
        if (c.dist < K.keep[0] + 0.5 || d < 0.8) { set(c, 'watch'); break; }
        go(c, dx / d, dz / d, c.dist > K.keep[1] + 5 ? K.trot : K.walk * 1.5, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        break;
      }
      case 'flee':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.5) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if (c.t > c.fleeT) { c.cd = rnd(K.backT); settle(c, 6, 1); }
        break;
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) foxFlee(c, K);
        break;
      default: break;
    }
  },
  pheasant(c, K, dt) {
    const run = P.speed > K.runSpeed;
    switch (c.state) {
      case 'idle': case 'wander':
        calm(c, K, dt, K.walk, false);
        if (!P.dead && (c.sd < K.flushAt || (run && c.sd < K.runFlush))) flush(c, K);
        else if (!P.dead && c.sd < K.wary) set(c, 'wary');
        break;
      case 'wary':
        if (P.dead || c.sd > K.wary + 4) { c.wait = rnd(K.idle); set(c, 'idle'); break; }
        if (c.sd < K.flushAt || (run && c.sd < K.runFlush)) { flush(c, K); break; }
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.3) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        break;
      case 'fly': {
        const u = c.flyD / c.flyLen, sp = K.flySpeed * Math.min(1, 0.35 + c.t * 1.6);
        c.vx = c.dirX * sp; c.vz = c.dirZ * sp; c.flyD += sp * dt;
        const hT = u < 0.7 ? K.flyH : K.flyH * Math.max(0, (1 - u) / 0.3), dh = hT - c.hop, mx = K.climb * dt;
        c.hop += dh > mx ? mx : dh < -mx * 0.6 ? -mx * 0.6 : dh;
        c.air = true;
        face(c, Math.atan2(c.dirX, c.dirZ), 8, dt);
        if (u >= 1 && c.hop < 0.05) settle(c, 4, 2);
        break;
      }
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) flush(c, K);
        break;
      default: break;
    }
  },
  bear(c, K, dt) {
    c.cd -= dt; c.ignoreT -= dt;
    c.fellCd = (Number.isFinite(c.fellCd) ? c.fellCd : 0) - dt;
    switch (c.state) {
      case 'idle': case 'wander':
        calm(c, K, dt, K.walk, false);
        if (!P.dead && c.sd < K.notice && !(P.boat256 && c.ignoreT > 0 && c.hp >= K.hp) && (c.ignoreT <= 0 || c.sd < K.warnR) && !critHold235(c.x, c.z, c.hp < K.hp)) { set(c, 'alert'); S.env.sound('critHuff218', c.x, c.z, 0.6, false); }
        break;
      case 'fish': case 'graze':
        if (!S.l9) { set(c, 'idle'); break; }
        S.l9.fishing(c, K, dt);
        if (!P.dead && c.sd < K.notice * LIFE309.fish.notice && !(P.boat256 && c.ignoreT > 0 && c.hp >= K.hp) && !critHold235(c.x, c.z, c.hp < K.hp)) { set(c, 'alert'); S.env.sound('critHuff218', c.x, c.z, 0.8, false); }
        break;
      case 'down': {
        stop(c, dt * 3, K);
        const F = CRAFT219.fell;
        if (c.t > F.bearT) {
          c.fellCd = F.bearGuard;
          if (c.hp < K.hp * K.fleeAt) bearFlee(c);
          else { c.cd = Math.max(c.cd, 0.6); c.warnT = K.warnMax * 0.5; set(c, 'warn'); S.env.sound('critHuff218', c.x, c.z, 1.2, true); }
        }
        break;
      }
      case 'alert':
        stop(c, dt, K); face(c, c.ang, K.turn * 0.7, dt);
        if (P.dead || c.dist > K.calmR || critHold235(c.x, c.z, c.hp < K.hp)) bearCalm(c, K);
        else if (c.dist < K.chargeR && c.cd <= 0) bearTell(c);
        else if (c.t > 1.4 && c.dist < K.warnR) { c.warnT = 0; set(c, 'warn'); }
        else if (c.t > 7) bearCalm(c, K);
        break;
      case 'warn':
        stop(c, dt, K); face(c, c.ang, K.turn * 0.8, dt);
        if (c.voiceT <= 0) { S.env.sound('critHuff218', c.x, c.z, 1, Math.random() < 0.6); c.voiceT = rnd(K.huff); }
        if (c.dist < K.pushR) c.warnT += dt;
        if (P.dead || c.dist > K.calmR || critHold235(c.x, c.z, c.hp < K.hp)) { bearCalm(c, K); S.env.log(`critter bear#${c.id} lets him go`); } 
        else if (c.cd <= 0 && (c.dist < K.chargeR || c.warnT > K.warnMax)) bearTell(c);
        break;
      case 'tell':
        stop(c, dt, K); face(c, c.ang, K.turn, dt);
        if (c.t >= K.tell) {
          c.aim = c.ang; c.bit = false; c.runD = 0; c.bluffing = !c.angry && c.dist > K.bluffStop + 2 && Math.random() < K.bluff;
          if (P.boat256 && bearBluff256(c.dist, K.bluffStop)) { c.bluffing = true; FIX256.n.bearBluff++; }
          else if (P.boat256) FIX256.n.bearSwipe++;
          set(c, 'charge'); S.env.sound('critRoar218', c.x, c.z, 1);
        }
        break;
      case 'charge': {
        if (c.t < 0.4) { const d = wrap(c.ang - c.aim), mx = K.steer * dt; c.aim += d > mx ? mx : d < -mx ? -mx : d; }
        const v = K.chargeSpeed * Math.min(1, c.t / 0.2 + 0.25);
        c.vx = Math.sin(c.aim) * v; c.vz = Math.cos(c.aim) * v; c.facing = c.aim;
        c.runD += v * dt;
        if (c.bluffing) {
          if (c.dist < K.bluffStop || c.runD > K.chargeLen * 0.8) { c.vx *= 0.3; c.vz *= 0.3; c.cd = K.cd; set(c, 'recover'); c.calm256 = P.boat256; S.env.log(`critter bear#${c.id} bluff charge`); S.env.burst('dust', c.x + Math.sin(c.aim) * 0.9, c.y + 0.1, c.z + Math.cos(c.aim) * 0.9, 10, 2.5, 1.2, 0.8); } 
          break;
        }
        bite(c, K);
        if (c.runD > K.chargeLen || c.t > K.chargeT) { c.cd = K.cd; set(c, 'recover'); }
        break;
      }
      case 'recover':
        stop(c, dt * 0.5, K); face(c, c.ang, K.turn * 0.4, dt);
        if (c.t > K.recover) {
          if (c.hp < K.hp * K.fleeAt) bearFlee(c);
          else if (c.calm256 && P.boat256) { c.calm256 = false; bearCalm(c, K); c.ignoreT = 25; S.env.log(`critter bear#${c.id} lets the canoe go`); } 
          else { c.calm256 = false; c.warnT = K.warnMax * 0.5; set(c, 'warn'); }
        }
        break;
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) { if (c.hp < K.hp * K.fleeAt) bearFlee(c); else if (c.cd <= 0.5) bearTell(c); else set(c, 'warn'); }
        break;
      case 'flee':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if (c.t > K.fleeT) { c.ignoreT = 30; settle(c, 8, 3); }
        break;
      default: break;
    }
  },
  tanuki(c, K, dt) {
    const dusk = duskK219(), run = P.speed > K.runSpeed;
    switch (c.state) {
      case 'rest': case 'idle': case 'wander':
        if (c.state === 'rest') { stop(c, dt, K); if (c.t > c.wait) { c.wait = rnd(K.idle); set(c, 'idle'); } }
        else if (c.state === 'idle' && c.t > c.wait && Math.random() < K.restP * (1 - dusk)) { c.wait = rnd(K.restT); set(c, 'rest'); break; }
        else calm(c, K, dt, K.walk * (0.7 + 0.5 * dusk), false);
        if (P.dead) break;
        if (c.dist < K.near || (run && c.dist < K.runNear)) tanukiFlee(c, K);
        else if (c.dist < (c.state === 'rest' ? K.notice * 0.6 : K.notice)) set(c, 'alert');
        break;
      case 'alert':
        stop(c, dt, K); face(c, c.ang, K.turn * 0.7, dt);
        if (P.dead || c.dist > K.notice + 4) { c.wait = rnd(K.idle); set(c, 'idle'); }
        else if (c.dist < K.near || (run && c.dist < K.runNear)) tanukiFlee(c, K);
        else if (c.t > K.peekT) set(c, 'wary');
        break;
      case 'wary':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.trot, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.3) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if (P.dead || c.dist > K.notice + 6) settle(c, 5, 2);
        else if (c.dist < K.near || (run && c.dist < K.runNear)) tanukiFlee(c, K);
        break;
      case 'feign':
        stop(c, dt * 3, K);
        if (c.t > c.feignT) { S.env.sound('critWhine219', c.x, c.z, 0.8); S.env.log(`critter tanuki#${c.id} gets up and runs`); tanukiFlee(c, K); }
        break;
      case 'flee':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if ((c.t > c.fleeT && c.dist > K.calmAt) || c.t > 10) settle(c, 5, 3);
        break;
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) tanukiFlee(c, K);
        break;
      default: break;
    }
  },
  badger(c, K, dt) {
    c.cd -= dt;
    switch (c.state) {
      case 'idle': case 'wander': case 'dig':
        if (c.state === 'dig') {
          stop(c, dt, K);
          c.dustT -= dt;
          if (c.dustT <= 0) { c.dustT = 0.3 + Math.random() * 0.25; S.env.burst('dust', c.x + Math.sin(c.facing) * 0.3, c.y + 0.05, c.z + Math.cos(c.facing) * 0.3, 3, 1.2, 1.4, 0.25); }
          if (c.t > c.wait) { c.wait = rnd(K.idle); set(c, 'idle'); }
        } else if (c.state === 'idle' && c.t > c.wait && Math.random() < K.digP) { c.wait = rnd(K.digT); c.dustT = 0; set(c, 'dig'); break; }
        else calm(c, K, dt, K.walk, false);
        if (!P.dead && c.dist < (c.state === 'dig' ? K.notice * 0.6 : K.notice) && !critHold235(c.x, c.z, c.hp < K.hp)) { c.voiceT = 0; set(c, 'grumble'); }
        break;
      case 'grumble':
        stop(c, dt, K); face(c, c.ang, K.turn, dt);
        if (c.voiceT <= 0) { S.env.sound('critGrunt219', c.x, c.z, 0.7, false); c.voiceT = rnd(K.grunt); }
        if (P.dead || c.dist > K.calmR || critHold235(c.x, c.z, c.hp < K.hp)) { c.wait = rnd(K.idle); set(c, 'idle'); }
        else if (c.dist < K.chargeR && c.cd <= 0) badgerTell(c);
        break;
      case 'tell':
        stop(c, dt, K); face(c, c.ang, K.turn * 1.5, dt);
        if (c.t >= K.tell) { c.aim = c.ang; c.bit = false; c.runD = 0; set(c, 'charge'); }
        break;
      case 'charge': {
        const v = K.chargeSpeed * Math.min(1, c.t / 0.12 + 0.3);
        c.vx = Math.sin(c.aim) * v; c.vz = Math.cos(c.aim) * v; c.facing = c.aim; c.runD += v * dt;
        bite(c, K);
        if (c.runD > K.chargeLen || c.t > K.chargeT || c.bit) { c.cd = rnd(K.cd); set(c, 'recover'); }
        break;
      }
      case 'recover':
        stop(c, dt * 0.6, K); face(c, c.ang, K.turn * 0.5, dt);
        if (c.t > K.recover) { if (c.hp < K.hp * K.fleeAt) badgerFlee(c); else set(c, 'grumble'); }
        break;
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) { if (c.hp < K.hp * K.fleeAt) badgerFlee(c); else if (c.cd <= 0.3) badgerTell(c); else set(c, 'grumble'); }
        break;
      case 'flee':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if (c.t > K.fleeT) settle(c, 5, 2);
        break;
      default: break;
    }
  },
  macaque(c, K, dt) {
    c.cd -= dt;
    const pk = c.pack, run = P.speed > K.runSpeed;
    switch (c.state) {
      case 'idle': case 'wander': case 'sit':
        if (c.state === 'sit') { stop(c, dt, K); if (c.t > c.wait) { c.wait = rnd(K.idle); set(c, 'idle'); } }
        else if (c.state === 'idle' && c.t > c.wait && Math.random() < K.sitP) { c.wait = rnd(K.sitT); set(c, 'sit'); break; }
        else calm(c, K, dt, K.walk, false);
        if (!P.dead && (c.dist < K.notice || S.time - pk.alarmAt < 6)) { troopAlarm(c); c.cd = rnd(K.throwCd) * (0.3 + c.seed); c.throws = 0; c.maxThrows = Math.round(rnd(K.throws)); set(c, 'watch'); }
        break;
      case 'watch':
        stop(c, dt, K); face(c, c.ang, K.turn, dt);
        if (P.dead || c.dist > K.notice + 8) { c.wait = rnd(K.idle); set(c, 'idle'); break; }
        if (c.dist < K.near || (run && c.dist < K.runNear) || c.throws >= c.maxThrows) { macaqueFlee(c, K); break; }
        if (c.voiceT <= 0 && Math.random() < dt * 0.5) { S.env.sound('critScream219', c.x, c.z, 0.7, false); c.voiceT = rnd(K.shriek); }
        if (P.boat254 && c.dist < K.throwR && c.cd <= 0 && pk.busy === 0) { c.cd = rnd(K.throwCd); RIVER254.n.spared++; break; }
        if (c.dist < K.throwR && c.cd <= 0 && pk.busy === 0) { set(c, 'tell'); S.env.sound('critScream219', c.x, c.z, 1, true); c.voiceT = rnd(K.shriek); }
        break;
      case 'tell':
        stop(c, dt, K); face(c, c.ang, K.turn * 1.5, dt);
        if (c.t >= K.tell) { throwPebble(c, K); c.throws++; c.cd = rnd(K.throwCd); set(c, 'throw'); }
        break;
      case 'throw':
        stop(c, dt, K);
        if (c.t > K.throwT) set(c, 'watch');
        break;
      case 'hurt':
        stop(c, dt, K);
        if (c.t > K.hurtT) macaqueFlee(c, K);
        break;
      case 'flee':
        wildAway(c, K, dt);
        go(c, c.dirX, c.dirZ, K.run, dt, K);
        if (Math.hypot(c.vx, c.vz) > 0.4) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        gallop(c, K.boundPeriod, K.boundHop, 0.4);
        if (c.voiceT <= 0) { S.env.sound('critScream219', c.x, c.z, 0.6, false); c.voiceT = rnd(K.shriek) * 1.5; }
        if ((c.t > c.fleeT && c.dist > K.calmAt) || c.t > 10) settle(c, 5, 3);
        break;
      default: break;
    }
  },
  heron(c, K, dt) {
    const run = P.speed > K.runSpeed, flush = !P.dead && (c.dist < K.flushAt || (run && c.dist < K.runFlush));
    switch (c.state) {
      case 'idle': case 'wander': case 'strike':
        if (c.state === 'strike') {
          stop(c, dt * 2, K);
          if (!c.struck && c.t > K.strikeT * 0.35) { c.struck = true; if (c.wet) S.env.burst('spray', c.x + Math.sin(c.facing) * 0.45, c.y + Math.max(0, c.depth) + 0.02, c.z + Math.cos(c.facing) * 0.45, 5, 1.2, 1.5, 0.15); }
          if (c.t > K.strikeT) { c.wait = rnd(K.idle); set(c, 'idle'); }
        } else if (c.state === 'idle' && c.t > c.wait && Math.random() < K.strikeP) { c.struck = false; set(c, 'strike'); }
        else calm(c, K, dt, K.walk, false);
        if (flush) birdUp(c, K);
        else if (!P.dead && c.dist < K.wary) set(c, 'wary');
        break;
      case 'wary':
        stop(c, dt, K); face(c, c.ang + 1.2 * (c.seed < 0.5 ? 1 : -1), K.turn * 0.5, dt);
        c.stillT = P.speed > K.stillSpeed ? c.stillT + dt : Math.max(0, c.stillT - dt);
        if (P.dead || c.dist > K.wary + 4) { c.wait = rnd(K.idle); set(c, 'idle'); }
        else if (flush || c.stillT > K.waryT) birdUp(c, K);
        break;
      case 'fly':
        if (flyTick(c, K, dt)) settle(c, K.homeR, rnd(K.idle));
        break;
      default: break;
    }
  },
  duck(c, K, dt) {
    const pk = c.pack, run = P.speed > K.runSpeed;
    const flush = !P.dead && (c.dist < K.flushAt || (run && c.dist < K.runFlush) || flockUp(c, K));
    switch (c.state) {
      case 'idle': case 'wander': case 'dabble':
        if (c.state === 'dabble') { stop(c, dt, K); if (c.t > c.wait) { c.wait = rnd(K.idle); set(c, 'idle'); } }
        else if (c.state === 'idle' && c.t > c.wait && Math.random() < K.dabbleP) { c.wait = rnd(K.dabbleT); set(c, 'dabble'); }
        else calm(c, K, dt, K.walk, false);
        if (flush) birdUp(c, K);
        else if (!P.dead && c.dist < K.wary) set(c, 'wary');
        break;
      case 'wary':
        wildAway(c, K, dt);
        {
          const wx = c.dirX * 0.6 + (pk.x - c.x) * 0.05, wz = c.dirZ * 0.6 + (pk.z - c.z) * 0.05, wl = Math.hypot(wx, wz);
          if (wl > 1e-3) go(c, wx / wl, wz / wl, K.run, dt, K); else stop(c, dt, K);
        }
        if (Math.hypot(c.vx, c.vz) > 0.15) face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
        if (P.dead || c.dist > K.wary + 5) { c.wait = rnd(K.idle); set(c, 'idle'); }
        else if (flush) birdUp(c, K);
        break;
      case 'fly':
        if (flyTick(c, K, dt)) {
          S.env.burst('spray', c.x, c.y + 0.05, c.z, 6, 1.6, 1.2, 0.2); S.env.burst('foam', c.x, c.y + 0.02, c.z, 5, 1, 0.3, 0.3);
          S.env.sound('critSplash219', c.x, c.z, 0.45, false);
          c.homeX = pk.x = c.x; c.homeZ = pk.z = c.z;
          settle(c, K.homeR, rnd(K.idle)); c.homeR = K.homeR;
        }
        break;
      default: break;
    }
  },
  owl(c, K, dt) {
    const dusk = duskK219() > WILD219.duskAt, run = P.speed > K.runSpeed;
    switch (c.state) {
      case 'perch': case 'look': {
        c.vx = 0; c.vz = 0; c.air = true; c.hop = c.perchH;
        face(c, c.perchF, 2, dt);
        c.lookT -= dt;
        if (c.lookT <= 0) { c.lookT = rnd(K.swivel) * (dusk ? 1 : 2.5); c.look = (Math.random() * 2 - 1) * K.headTurn * (dusk ? 1 : 0.35); }
        if (dusk && c.voiceT <= 0 && c.dist < K.hootR) { S.env.sound('critHoot219', c.x, c.z, 1, Math.random() < 0.4); c.voiceT = rnd(K.hoot); }
        if (P.dead) break;
        if (c.dist < (dusk ? K.flushAt : K.flushAt * 0.7) || (run && c.dist < K.runFlush)) owlFlit(c, K, true);
        else if (dusk && c.t > c.wait && c.state === 'perch') owlFlit(c, K, false);
        else if (c.state === 'perch' && c.dist < K.wary) set(c, 'look');
        else if (c.state === 'look' && c.dist > K.wary + 3) { c.wait = rnd(K.stay); set(c, 'perch'); }
        break;
      }
      case 'flit': {
        const u = Math.min(1, c.flyD / Math.max(0.5, c.flyLen));
        c.flyD += K.flySpeed * dt;
        c.vx = c.dirX * K.flySpeed; c.vz = c.dirZ * K.flySpeed; c.air = true;
        c.hop = c.h0 + (c.landH - c.h0) * sm(u) - Math.sin(Math.PI * u) * K.arc;
        face(c, Math.atan2(c.dirX, c.dirZ), 6, dt);
        if (u >= 1) {
          const p = c.perches[c.perchI];
          c.x = p.x; c.z = p.z; c.vx = 0; c.vz = 0; c.perchH = p.h; c.perchF = p.f; c.hop = p.h;
          c.wait = rnd(K.stay); set(c, 'perch');
        }
        break;
      }
      default: break;
    }
  },
};
function wildAway(c, K, dt) {
  if (S.l9 && S.l9.way(c)) return;
  const gorge = S.walk && c.z > 108;
  if (K.uphill) awayUphill(c, K, gorge ? 0 : 1, dt);
  else { c.dirX = -Math.sin(c.ang); c.dirZ = -Math.cos(c.ang); }
  const zx = c.zoneX - c.x, zz = c.zoneZ - c.z, zd = Math.hypot(zx, zz), lim = c.zoneR + (K.roam || 30);
  if (zd > lim * 0.6 && zd > 1e-3) {
    const w = Math.min(2, (zd - lim * 0.6) / (lim * 0.25));
    const x = c.dirX + zx / zd * w, z = c.dirZ + zz / zd * w, l = Math.hypot(x, z);
    if (l > 1e-3) { c.dirX = x / l; c.dirZ = z / l; }
  }
  if (!Number.isFinite(c.dirX + c.dirZ)) { c.dirX = 0; c.dirZ = 1; }
  if (gorge) {
    c.wallT -= dt;
    if (c.wallT <= 0) {
      c.wallT = 0.25; c.wallA = 0;
      if (!S.walk(c.x + c.dirX * WALL_LOOK, c.z + c.dirZ * WALL_LOOK, 0)) {
        const sg = c.seed < 0.5 ? 1 : -1;
        for (let k = 0; k < WALL_TRY.length; k++) {
          const a = WALL_TRY[k] * sg, ca = Math.cos(a), sa = Math.sin(a);
          if (S.walk(c.x + (c.dirX * ca + c.dirZ * sa) * WALL_LOOK, c.z + (c.dirZ * ca - c.dirX * sa) * WALL_LOOK, 0)) { c.wallA = a; break; }
        }
      }
    }
    if (c.wallA) { const ca = Math.cos(c.wallA), sa = Math.sin(c.wallA), x = c.dirX * ca + c.dirZ * sa; c.dirZ = c.dirZ * ca - c.dirX * sa; c.dirX = x; }
  }
}
const WALL_LOOK = 2.5, WALL_TRY = [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5];
function gallop(c, period, hop, air) {
  const ph = (c.t % period) / period;
  c.air = ph < air; c.hop = c.air ? Math.sin(Math.PI * ph / air) * hop : 0;
}
function settle(c, homeR, wait) {
  c.air = false; c.hop = 0; c.homeX = c.x; c.homeZ = c.z; c.homeR = homeR; c.wait = wait; set(c, 'idle');
}
function deerSpooked(c, K, run, r, near) {
  if ((c.sd < r && P.speed > K.stillSpeed) || c.sd < near || (run && c.sd < K.runSpook)) return true;
  const since = S.time - c.pack.alarmAt;
  return since < 5 && since > K.follow[0] + c.seed * (K.follow[1] - K.follow[0]);
}
function deerBolt(c, K) {
  const pk = c.pack;
  if (S.time - pk.alarmAt > 5) { pk.alarmAt = S.time; if (S.l9) S.l9.bolt(c); S.env.sound('critBark218', c.x, c.z, 1); S.env.log(`critter deer#${c.id} barks: the herd bounds off`); }
  c.gradT = 0; c.air = false; c.hop = 0; set(c, 'bound');
}
function hareBolt(c) {
  c.zigT = 0.25; c.side = Math.random() < 0.5 ? 1 : -1; c.air = false; c.hop = 0;
  set(c, 'flee'); S.env.sound('critThump218', c.x, c.z, 0.9, false);
}
function foxFlee(c, K) { c.fleeT = rnd(K.fleeT); set(c, 'flee'); S.env.sound('critYip218', c.x, c.z, 1); }
function flush(c, K) {
  wildAway(c, K, 0);
  const a = Math.atan2(c.dirX, c.dirZ) + (Math.random() - 0.5) * 0.9;
  c.dirX = Math.sin(a); c.dirZ = Math.cos(a); c.flyLen = rnd(K.flyDist); c.flyD = 0; c.hop = Math.max(c.hop, 0.02);
  set(c, 'fly'); S.env.sound('critFlush218', c.x, c.z, 1);
}
function bearTell(c) {
  set(c, 'tell'); S.env.sound('critHuff218', c.x, c.z, 1.3, true);
  if (P.boat256 && S.env.toast && S.time - (c.say256 || -99) > FIX256.bear.again) {
    c.say256 = S.time;
    const t = bearBluff256(c.dist, c.K.bluffStop) ? FIX256.bear.bluff : FIX256.bear.tell;
    S.env.toast(t[0], t[1]);
  }
}
function bearCalm(c, K) { c.ignoreT = 8; c.wait = rnd(K.idle); pickHome(c); set(c, 'wander'); }
function bearFlee(c) { c.gradT = 0; set(c, 'flee'); S.env.log(`critter bear#${c.id} runs`); }
function startle(c, loud) {
  set(c, 'flee');
  if (c.voiceT <= 0) { S.env.sound('critSqueal166', c.x, c.z, loud); c.voiceT = 1.2; }
}
function serowTell(c) { set(c, 'tell'); S.env.sound('critSnort166', c.x, c.z, 1); }
function duskK219() { const d = WX_WORLD.dusk82, k = d ? d.k : 0; return Number.isFinite(k) ? clamp(k, 0, 1) : 0; }
function tanukiFlee(c, K) { c.fleeT = rnd(K.fleeT); c.air = false; c.hop = 0; c.gradT = 0; set(c, 'flee'); }
function badgerTell(c) { set(c, 'tell'); S.env.sound('critGrunt219', c.x, c.z, 1.2, true); S.env.burst('dust', c.x, c.y + 0.05, c.z, 5, 1.5, 1, 0.3); }
function badgerFlee(c) { c.gradT = 0; set(c, 'flee'); S.env.log(`critter badger#${c.id} runs`); }
function troopAlarm(c) {
  const pk = c.pack;
  if (S.time - pk.alarmAt > 6) { pk.alarmAt = S.time; S.env.sound('critScream219', c.x, c.z, 1.1, true); S.env.log(`critter macaque#${c.id} shrieks: the troop watches`); }
}
function macaqueFlee(c, K) { c.fleeT = rnd(K.fleeT); c.air = false; c.hop = 0; c.gradT = 0; set(c, 'flee'); }
const PEB219 = { g: 9.8, n: 4, chest: 1.0 };
function throwPebble(c, K) {
  let p = null;
  for (let i = 0; i < S.peb.length; i++) if (!S.peb[i].on) { p = S.peb[i]; break; }
  if (!p) return;
  const sf = Math.sin(c.facing), cf = Math.cos(c.facing);
  p.x = c.x + sf * 0.3; p.z = c.z + cf * 0.3; p.y = c.y + 0.7 * c.scale;
  const T = clamp(Math.max(0.5, c.dist) / K.pebbleSpeed, 0.45, 1.2);
  const tx = P.x + P.fx * P.speed * T * 0.8, tz = P.z + P.fz * P.speed * T * 0.8, ty = P.y + PEB219.chest;
  p.vx = (tx - p.x) / T; p.vz = (tz - p.z) / T; p.vy = (ty - p.y) / T + 0.5 * PEB219.g * T;
  if (!Number.isFinite(p.x + p.y + p.z + p.vx + p.vy + p.vz)) return;
  p.on = true; p.t = 0; p.o.visible = true; p.o.position.set(p.x, p.y, p.z);
  if (!p.o.parent) S.env.scene.add(p.o);
  S.env.sound('critPebble219', c.x, c.z, 0.5, false);
  S.env.log(`critter macaque#${c.id} throws a pebble`);
}
function pebbleTick(dt) {
  const K = KINDS.macaque;
  for (let i = 0; i < S.peb.length; i++) {
    const p = S.peb[i];
    if (!p.on) continue;
    p.t += dt; p.vy -= PEB219.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.o.position.set(p.x, p.y, p.z); p.o.rotation.x += dt * 9; p.o.rotation.z += dt * 6;
    if (!P.dead && P.obj && Math.hypot(p.x - P.x, p.y - (P.y + PEB219.chest), p.z - P.z) < K.pebbleR) {
      p.on = false; p.o.visible = false;
      _from.set(p.x - p.vx * 0.1, p.y, p.z - p.vz * 0.1);
      blow252('pebble');
      if (P.obj.hurt(K.dmg, _from, false)) { S.env.playerHit(K.dmg, false); S.env.log(`critter pebble hit the hunter ${K.dmg}`); } else S.env.log('critter pebble avoided');
      S.env.sound('critPebble219', p.x, p.z, 1, true);
      continue;
    }
    const g = S.ground(p.x, p.z);
    if (!(p.y > g + 0.03) || p.t > 3) {
      p.on = false; p.o.visible = false;
      if (Number.isFinite(g)) { S.env.burst('grit', p.x, g + 0.05, p.z, 4, 1.5, 1.2, 0.2); S.env.sound('critPebble219', p.x, p.z, 0.6, false); }
    }
  }
}
function spotScore219(K, depth) {
  if (K.place === 'wade') return depth > 0.03 && depth < 0.3 ? Math.abs(depth - 0.14) : 5 + Math.abs(depth);
  if (K.place === 'lake') return depth > K.minDepth + 0.15 ? Math.random() * 0.1 : 5 + Math.abs(depth - 1);
  return (depth > 0 ? 50 : 0) + Math.random();
}
function flightSpot219(c, K, out) {
  let bs = Infinity;
  out.x = c.x - Math.sin(c.ang) * 12; out.z = c.z - Math.cos(c.ang) * 12;
  const r = c.zoneR + K.flyAway;
  for (let i = 0; i < 140; i++) {
    const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r, px = c.zoneX + Math.sin(a) * d, pz = c.zoneZ + Math.cos(a) * d;
    if (Math.hypot(px - c.x, pz - c.z) < 6 || blocked(px, pz, K.radius + 0.3)) continue;
    if (S.walk && pz > 108 && !S.walk(px, pz, 0)) continue;
    if (atHome299(px, pz, LAYOUT.gateZ + 3)) continue;
    const w = S.water(px, pz), dh = Math.hypot(px - P.x, pz - P.z);
    const sc = spotScore219(K, Number.isFinite(w) ? w : -9) + (dh < 12 ? 1.5 : 0) - 0.03 * dh;
    if (sc < bs) { bs = sc; out.x = px; out.z = pz; }
  }
}
function birdUp(c, K) {
  flightSpot219(c, K, _spot);
  const dx = _spot.x - c.x, dz = _spot.z - c.z, d = Math.hypot(dx, dz);
  if (d > 1e-3) { c.dirX = dx / d; c.dirZ = dz / d; } else { c.dirX = -Math.sin(c.ang); c.dirZ = -Math.cos(c.ang); }
  c.flyLen = Math.max(6, Number.isFinite(d) ? d : 12); c.flyD = 0; c.hop = Math.max(c.hop, 0.02); c.air = true;
  set(c, 'fly');
  if (K.swim) {
    const pk = c.pack;
    if (S.time - pk.alarmAt > 4) { pk.alarmAt = S.time; S.env.sound('critQuack219', c.x, c.z, 1, true); S.env.log(`critter duck#${c.id} quacks: the flock takes off`); }
    S.env.burst('spray', c.x, c.y + 0.05, c.z, 8, 2.2, 2.4, 0.25); S.env.burst('foam', c.x, c.y + 0.02, c.z, 5, 1.2, 0.3, 0.3);
    S.env.sound('critSplash219', c.x, c.z, 0.7, true);
    c.upAt = S.time;
  } else {
    S.env.sound('critCroak219', c.x, c.z, 1, false); S.env.sound('critFlush218', c.x, c.z, 0.5);
    if (c.wet) S.env.burst('spray', c.x, c.y + Math.max(0, c.depth) + 0.03, c.z, 6, 1.6, 1.8, 0.25);
    S.env.log(`critter heron#${c.id} takes off with a croak`);
  }
}
function flockUp(c, K) {
  if (c.upAt >= c.pack.alarmAt) return false;
  const since = S.time - c.pack.alarmAt;
  return since < 4 && since > K.follow[0] + c.seed * (K.follow[1] - K.follow[0]);
}
function flyTick(c, K, dt) {
  const u = c.flyD / Math.max(1, c.flyLen), sp = K.flySpeed * Math.min(1, 0.35 + c.t * 1.2) * (u < 1 ? 1 : 0.12);
  c.vx = c.dirX * sp; c.vz = c.dirZ * sp; c.flyD += sp * dt;
  const rem = Math.max(0.4, c.flyLen - c.flyD), down = Math.max(K.climb * 0.9, u > 0.5 ? c.hop * sp / rem : 0) * dt;
  const hT = u < 0.62 ? K.flyH : K.flyH * Math.max(0, (1 - u) / 0.38), dh = hT - c.hop, mx = K.climb * dt;
  c.hop += dh > mx ? mx : dh < -down ? -down : dh;
  c.air = true;
  face(c, Math.atan2(c.dirX, c.dirZ), 5, dt);
  if (!(u >= 1 && c.hop < 0.05) && c.t < 20) return false;
  c.air = false; c.hop = 0; c.vx *= 0.3; c.vz *= 0.3;
  return true;
}
function owlFlit(c, K, scared) {
  const ps = c.perches;
  c.wait = rnd(K.stay);
  if (!ps || ps.length < 2) return;
  let best = -1, bs = -Infinity;
  for (let i = 0; i < ps.length; i++) {
    if (i === c.perchI) continue;
    const s = Math.hypot(ps[i].x - P.x, ps[i].z - P.z) + (scared ? 0 : Math.random() * 20);
    if (s > bs) { bs = s; best = i; }
  }
  if (best < 0) return;
  const p = ps[best], dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz);
  if (!(d > 0.5)) return;
  c.perchI = best; c.dirX = dx / d; c.dirZ = dz / d; c.flyLen = d; c.flyD = 0; c.h0 = c.hop; c.landH = p.h; c.air = true;
  set(c, 'flit');
  S.env.log(`critter owl#${c.id} flies to another branch${scared ? ' (put up)' : ''}`);
}
function makePerches(c, K, x, z, r) {
  const cols = S.env.colliders || [], found = [];
  for (let pass = 0; pass < 2 && found.length < K.perches; pass++) {
    const R = pass ? r * 2 : r;
    for (let i = 0; i < cols.length && found.length < K.perches; i++) {
      const k = cols[i];
      if (!k.thin || k.low || !(k.r > 0.2 && k.r < 0.9) || !Number.isFinite(k.x + k.z) || Math.hypot(k.x - x, k.z - z) > R) continue;
      if (k.z < LAYOUT.gateZ + 3 || (S.walk && k.z > 108 && !S.walk(k.x, k.z, 0))) continue;
      let near = false;
      for (let j = 0; j < found.length; j++) if (Math.hypot(found[j].k.x - k.x, found[j].k.z - k.z) < 5) near = true;
      if (!near && Math.random() < 0.7) found.push({ k });
    }
  }
  const out = [];
  const tpl = S.extra[K.extra] || null;
  if (tpl) { c.props = new THREE.Group(); c.props.name = 'OwlBranches'; }
  for (let i = 0; i < found.length; i++) {
    const k = found[i].k, f = Math.random() * TAU - Math.PI, h = rnd(K.perchH), out1 = k.r + 0.42;
    const px = k.x + Math.sin(f) * out1, pz = k.z + Math.cos(f) * out1, g = S.ground(px, pz);
    if (!Number.isFinite(g)) continue;
    out.push({ x: px, z: pz, h, f: f + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2 });
    if (tpl) {
      const b = tpl.clone(true), s = clamp((k.r + 0.75) / (tpl.userData.len || 1), 0.8, 1.6);
      b.scale.setScalar(s); b.rotation.y = f;
      b.position.set(k.x, g + h - (tpl.userData.top || 0.05) * s, k.z);
      c.props.add(b);
    }
  }
  return out;
}
function bossFight185(c) { return S.boss.on && Math.hypot(c.x - S.boss.x, c.z - S.boss.z) < CRITTER166.young185.near; }
function bossEntrance185() { return S.boss.on && CRITTER166.young185.entrance.includes(S.boss.state); }
function tellSplash185(c) {
  const Y5 = CRITTER166.young185, y = c.y + (c.wet ? Math.max(0, c.depth) : 0) + 0.05;
  S.env.burst(c.wet ? 'foam' : 'grit', c.x, y, c.z, Y5.splash, 2.2, 1.4, 1.0);
  S.env.burst(c.wet ? 'spray' : 'dust', c.x, y + 0.1, c.z, Math.round(Y5.splash * 0.5), 1.2, 2.2, 0.5);
}
function awayUphill(c, K, w, dt) {
  c.gradT -= dt;
  if (c.gradT <= 0) {
    c.gradT = 0.3;
    const g = S.ground;
    c.gradX = (g(c.x + 1.5, c.z) - g(c.x - 1.5, c.z)) / 3; c.gradZ = (g(c.x, c.z + 1.5) - g(c.x, c.z - 1.5)) / 3;
    if (!Number.isFinite(c.gradX + c.gradZ)) { c.gradX = 0; c.gradZ = 0; }
  }
  let x = -Math.sin(c.ang) + c.gradX * K.uphill * w, z = -Math.cos(c.ang) + c.gradZ * K.uphill * w;
  const l = Math.hypot(x, z);
  if (l < 1e-3) { x = -Math.sin(c.ang); z = -Math.cos(c.ang); } else { x /= l; z /= l; }
  c.dirX = x; c.dirZ = z;
}
function packTick(pk, dt) {
  let n = 0;
  let busy = 0;
  for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (m.alive && !m.gone) { m.slot = n++; if (m.state === 'tell' || m.state === 'snap') busy++; } }
  pk.n = n; pk.busy = busy;
  if (pk.attacker && (!pk.attacker.alive || pk.attacker.gone)) pk.attacker = null;
  if (pk.kind !== 'wolf' || !n) return;
  const K = KINDS.wolf;
  {
    const W = CRITTER166.wolf181;
    let near = 1e9, nm = null;
    for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (m.alive && !m.gone && m.dist < near) { near = m.dist; nm = m; } }
    if (!(pk.anger >= 0)) pk.anger = 0;
    if (pk.alert && S.h14 && !P.dead && S.h14.lost(near)) {
      const at = S.h14.at() || [pk.x, pk.z]; pk.alert = false; pk.anger = 0; pk.attacker = null;
      for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (!m.alive || m.gone || m.state === 'flee' || m.state === 'lunge' || m.air) continue; m.tx = at[0] + (Math.random() - 0.5) * 5; m.tz = at[1] + (Math.random() - 0.5) * 5; set(m, 'wander'); }
      S.h14.told(pk.id);
    }
    if (!pk.alert) near *= seen314('wolf');
    if (P.dead) pk.anger = 0;
    else if (!pk.alert) {
      const walk = P.speed >= W.pass, at = walk && nm && nm.dist > 0.01 && -(nm.dx * P.fx + nm.dz * P.fz) / nm.dist > W.atCos;
      const rate = near < W.close ? (!walk || (at && near < W.atR) ? W.closeRate : W.passClose) : near < W.ring ? (walk ? W.passRate : W.lingerRate) : -W.cool;
      pk.anger = clamp(pk.anger + rate * dt, 0, 1);
      if (pk.anger >= 1) { pk.alert = true; S.env.log(`critters: wolf pack ${pk.id} hunts (near ${near.toFixed(1)} m)`); }
    }
    if (S.w10) S.w10.tick(pk, dt);
    if (pk.alert && (P.dead || Math.hypot(P.x - pk.x, P.z - pk.z) > (S.w10 ? S.w10.leash(pk, W.leash) : W.leash) + pk.r || (P.y - S.ground(pk.x, pk.z) > W.ledge + 1.5 && !(S.w10 && S.w10.holds(pk))))) {
      pk.alert = false; pk.anger = 0; pk.attacker = null;
      for (let i = 0; i < pk.members.length; i++) {
        const m = pk.members[i];
        if (!m.alive || m.gone || m.state === 'flee' || m.state === 'lunge' || m.air) continue;
        m.tx = pk.x + (Math.random() - 0.5) * pk.r; m.tz = pk.z + (Math.random() - 0.5) * pk.r; set(m, 'wander');
      }
      S.env.log(`critters: wolf pack ${pk.id} gives up, back to the den`);
    }
  }
  const br = CRITTER166.brawl190.on && brawl190(pk);
  if (br && !pk.brawl) { pk.cd = Math.max(pk.cd, rnd(CRITTER166.brawl190.gap) * CRITTER166.brawl190.first); S.env.log(`critters: wolf pack ${pk.id} hangs back (boar fight)`); }
  pk.brawl = br;
  pk.cd -= dt;
  pk.spinT -= dt;
  if (pk.spinT <= 0) { pk.spinT = 4 + Math.random() * 5; pk.spin = -pk.spin; }
  let sx = 0, sz = 0;
  for (let i = 0; i < pk.members.length; i++) {
    const m = pk.members[i];
    if (!m.alive || m.gone) continue;
    m.th = Math.atan2(m.x - P.x, m.z - P.z);
  }
  for (let i = 0; i < pk.members.length; i++) {
    const m = pk.members[i];
    if (!m.alive || m.gone) continue;
    let rank = 0;
    for (let j = 0; j < pk.members.length; j++) { const o = pk.members[j]; if (o !== m && o.alive && !o.gone && (o.th < m.th || (o.th === m.th && j < i))) rank++; }
    m.rank = rank;
    const off = m.th - rank * TAU / n;
    sx += Math.sin(off); sz += Math.cos(off);
  }
  if (sx * sx + sz * sz > 1e-4) pk.ang = Math.atan2(sx, sz);
  let best = null, bs = 9;
  for (let i = 0; i < pk.members.length; i++) {
    const m = pk.members[i];
    if (!m.alive || m.gone) continue;
    if (n === 1 && m.hp < K.hp && (m.state === 'stalk' || m.state === 'alert' || m.state === 'idle' || m.state === 'wander' || m.state === 'close')) { release(m); set(m, 'flee'); continue; }
    if (m.state !== 'stalk' || (S.w10 && m.via10) || m.slotErr > 3.5 || m.dist > K.ring[1] + 4 || P.y - m.y > CRITTER166.wolf181.ledge) continue;
    const sc = -(P.fx * m.dx + P.fz * m.dz) / (m.dist || 1) + Math.random() * 0.4;
    if (sc < bs) { bs = sc; best = m; }
  }
  if (best && !pk.attacker && pk.cd <= 0 && !P.dead && !(pk.brawl && (S.brawl.busy || (P.obj && (P.obj.state === 'down' || P.obj.state === 'hurt'))))) { pk.attacker = best; set(best, 'close'); }
}
let TR219 = traitOf('hunter');
function damage(c, dmg, charge, tough) {
  const K = c.K;
  let deflect = false, flip = false;
  const ax = c.x - P.x, az = c.z - P.z, ad = Math.hypot(ax, az) || 1;
  if (c.kind === 'crab') {
    if (c.state === 'flipped') dmg = Math.round(dmg * K.flippedMul);
    else if (tough > 0 && Math.abs(wrap(Math.atan2(-ax, -az) - c.facing)) < K.frontArc) { dmg = Math.max(1, Math.round(dmg * toughMul(K.deflect, tough))); flip = true; }
    else {
      if (Math.abs(wrap(Math.atan2(-ax, -az) - c.facing)) < K.frontArc) { deflect = true; dmg = Math.max(1, Math.round(dmg * K.deflect)); }
      if (charge >= K.flipCharge) flip = true;
    }
  }
  const am = (K.ambush || (K.wild && TR219.quiet)) ? ambushMul(TR219, K.ambush) : 1;
  if (am > 1 && (c.state === 'graze' || c.state === 'freeze' || c.state === 'idle' || c.state === 'wander' || c.state === 'alert' || c.state === 'stamp')) { dmg = Math.round(dmg * am); if (TR219.quiet && CRAFT219.on) S.env.float('不意打ち', c.x, c.y + c.hop + K.hitY * c.scale + 1.0, c.z, 'head'); }
  if (K.feign && !c.feigned && c.hp - dmg < 1) dmg = Math.max(0, c.hp - 1);
  c.hp -= dmg;
  c.flinch = 1;
  const cf = Math.cos(c.facing), sf = Math.sin(c.facing), wx = ax / ad, wz = az / ad;
  c.fdx = wx * cf - wz * sf; c.fdz = wx * sf + wz * cf;
  const kn = K.knock * (0.6 + charge) * (deflect ? 0.4 : 1);
  c.kx += wx * kn; c.kz += wz * kn;
  const E = S.env, hx = c.x - wx * K.hitR * 0.6, hy = c.y + c.hop + K.hitY * c.scale, hz = c.z - wz * K.hitR * 0.6;
  if (deflect) {
    E.sound('critClack166', c.x, c.z, 1.2, true);
    E.burst('spark', hx, hy, hz, 8, 4, 2.5, 0.6); E.burst('chip', hx, hy, hz, 3, 2.5, 2.5, 0.6);
    E.float('弾かれた', hx, hy + 0.5, hz, '');
  } else {
    if (K.gore === 'shell') { E.burst('chip', hx, hy, hz, 5, 3, 2.5, 0.6); E.burst('fleck', hx, hy, hz, 4, 2.5, 2, 0.5); }
    else {
      E.burst('blood', hx, hy, hz, 5 + Math.round(charge * 6), 3 + charge * 2, 2.2, 0.5);
      E.burst(K.gore === 'slime' ? 'saliva' : 'hair', hx, hy, hz, 4 + Math.round(charge * 4), 2.5, 2, 0.6);
    }
    E.float(String(dmg), hx, hy + 0.5, hz, charge >= 1 ? 'big' : '');
  }
  fx233Critter(K.plumage ? 'pheasant' : c.kind, K.gore, hx, hy, hz, charge, c.hp <= 0, deflect, K.hp);
  E.log(`critter hit ${c.kind}#${c.id} ${dmg}${deflect ? ' deflected' : ''}${flip ? ' flip' : ''} c=${charge.toFixed(2)} hp=${Math.max(0, c.hp)}`);
  const pk = c.pack;
  if (c.hp <= 0) {
    c.hp = 0; c.alive = false; c.air = false; c.hop = 0; c.deadSide = c.fdx >= 0 ? 1 : -1; c.wasFlipped = c.state === 'flipped' || flip;
    release(c); set(c, 'dead');
    if (c.kind === 'piglet') { E.sound('critSqueal166', c.x, c.z, 1.2); if (E.engageBoar()) E.log('critter piglet killed: the boar engages'); }
    if (c.kind === 'juvenile') drawSiblings(c);
    if (c.kind === 'wolf') { pk.alert = true; pk.anger = 1; }
    if (c.kind === 'deer' && S.time - pk.alarmAt > 5) { pk.alarmAt = S.time; E.sound('critBark218', c.x, c.z, 1); }
    if (c.kind === 'macaque') { for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (m !== c && m.alive && !m.gone && m.state !== 'flee') macaqueFlee(m, K); } E.sound('critScream219', c.x, c.z, 1.2, true); }
    E.log(`critter killed ${c.kind}#${c.id}`);
    E.onKill(c.kind, { flipped: c.wasFlipped, wet: c.wet, x: c.x, z: c.z });
    return (deflect ? 2 : 1) + 4;
  }
  switch (c.kind) {
    case 'wolf':
      pk.alert = true; pk.anger = 1; release(c); c.air = false; c.hop = 0; set(c, 'hurt');
      break;
    case 'piglet':
      c.voiceT = 0; S.env.sound('critSqueal166', c.x, c.z, 1.2); c.voiceT = 1.2;
      if (E.engageBoar()) E.log('critter piglet hurt: the boar engages');
      set(c, 'hurt');
      break;
    case 'crab':
      if (flip) { set(c, 'flipped'); E.float('ひっくり返った', c.x, hy + 0.9, c.z, 'head'); if (!deflect) E.sound('critClack166', c.x, c.z, 0.8, false); }
      else if (c.state === 'idle' || c.state === 'wander') set(c, 'guard');
      break;
    case 'serow':
      if (c.state === 'idle' || c.state === 'wander' || c.state === 'graze' || c.state === 'moveoff') { c.cd = 0; set(c, 'hurt'); }
      break;
    case 'juvenile':
      c.drawn = true; c.air = false; c.hop = 0; drawSiblings(c);
      if (c.state !== 'retreat' || !c.tired) set(c, 'hurt');
      break;
    case 'deer':
      if (S.time - pk.alarmAt > 5) { pk.alarmAt = S.time; E.sound('critBark218', c.x, c.z, 1.1); }
      c.air = false; c.hop = 0; set(c, 'hurt');
      break;
    case 'hare': case 'fox':
      c.air = false; c.hop = 0; set(c, 'hurt');
      break;
    case 'pheasant':
      if (c.state !== 'fly') set(c, 'hurt');
      break;
    case 'bear':
      c.angry = true;
      if (fells(TR219, charge) && c.state !== 'flee' && c.state !== 'down' && !(c.fellCd > 0)) {
        c.vx *= 0.25; c.vz *= 0.25; c.felled219 = (c.felled219 || 0) + 1; set(c, 'down');
        E.burst('dust', c.x, c.y + 0.1, c.z, 18, 3, 1.4, 1.2);
        E.float('薙ぎ倒した！', c.x, hy + 1.2, c.z, 'big');
        E.sound('critHuff218', c.x, c.z, 1.4, true);
        E.log(`critter bear#${c.id} felled c=${charge.toFixed(2)}`);
        break;
      }
      if (c.state === 'down') break;
      if (c.state === 'idle' || c.state === 'wander' || c.state === 'alert' || c.state === 'warn') { c.cd = 0; set(c, 'hurt'); }
      else if (c.state === 'flee') c.t = Math.min(c.t, 1);
      break;
    case 'tanuki':
      c.air = false; c.hop = 0;
      if (!c.feigned) {
        c.feigned = true; c.feignT = rnd(K.playT); c.vx = 0; c.vz = 0; set(c, 'feign');
        E.sound('critWhine219', c.x, c.z, 1, true); E.float('死んだふり', c.x, hy + 0.7, c.z, 'head');
        E.log(`critter tanuki#${c.id} plays dead`);
      } else if (c.state !== 'flee') set(c, 'hurt');
      break;
    case 'badger':
      if (c.state !== 'charge' && c.state !== 'recover' && c.state !== 'flee') { c.cd = 0; set(c, 'hurt'); }
      else if (c.state === 'flee') c.t = Math.min(c.t, 1);
      break;
    case 'macaque':
      c.air = false; c.hop = 0; set(c, 'hurt');
      for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (m !== c && m.alive && !m.gone && m.state !== 'flee') macaqueFlee(m, K); }
      break;
    default: break;
  }
  return deflect ? 2 : 1;
}
function drawSiblings(c) {
  const r2 = c.K.sibling * c.K.sibling;
  for (let i = 0; i < S.list.length; i++) {
    const m = S.list[i];
    if (m === c || m.kind !== 'juvenile' || !m.alive) continue;
    if ((m.x - c.x) * (m.x - c.x) + (m.z - c.z) * (m.z - c.z) < r2) m.drawn = true;
  }
}
function gridKey(x, z) { return (Math.floor(x / CELL) + 2048) * 4096 + Math.floor(z / CELL) + 2048; }
function buildGrid() {
  const cols = S.env.colliders || [];
  S.grid = new Map(); S.gridN = cols.length;
  for (const k of cols) {
    if (!(k.r > 0) || !Number.isFinite(k.x + k.z)) continue;
    const r = k.r + 1.2;
    for (let ix = Math.floor((k.x - r) / CELL); ix <= Math.floor((k.x + r) / CELL); ix++) {
      for (let iz = Math.floor((k.z - r) / CELL); iz <= Math.floor((k.z + r) / CELL); iz++) {
        const key = (ix + 2048) * 4096 + iz + 2048;
        let a = S.grid.get(key);
        if (!a) S.grid.set(key, (a = []));
        a.push(k);
      }
    }
  }
}
function blocked(x, z, rad) {
  const arr = S.grid && S.grid.get(gridKey(x, z));
  if (arr) for (let i = 0; i < arr.length; i++) { const k = arr[i]; if (Math.hypot(x - k.x, z - k.z) < k.r + rad) return true; }
  return false;
}
function integrate(c, K, dt) {
  const x0 = c.x, z0 = c.z;
  c.x += (c.vx + c.kx) * dt; c.z += (c.vz + c.kz) * dt;
  const kd = Math.exp(-8 * dt); c.kx *= kd; c.kz *= kd;
  const rad = K.radius * c.scale;
  const arr = S.grid.get(gridKey(c.x, c.z));
  if (arr) for (let i = 0; i < arr.length; i++) {
    const k = arr[i], dx = c.x - k.x, dz = c.z - k.z, d = Math.hypot(dx, dz), min = k.r + rad;
    if (d < min && d > 1e-4) { c.x = k.x + dx / d * min; c.z = k.z + dz / d * min; }
  }
  if (c.alive) {
    if (!c.air && c.state !== 'charge' && c.state !== 'snap') {
      const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz), min = rad + 0.38;
      if (d < min && d > 1e-4) { c.x = P.x + dx / d * min; c.z = P.z + dz / d * min; }
    }
    const mem = c.pack.members;
    for (let i = 0; i < mem.length; i++) {
      const m = mem[i];
      if (m === c || !m.alive || m.gone) continue;
      const dx = c.x - m.x, dz = c.z - m.z, d = Math.hypot(dx, dz), min = rad * 2;
      if (d < min && d > 1e-4) { const p = (min - d) * 0.5; c.x += dx / d * p; c.z += dz / d * p; }
    }
  }
  const b = S.bounds;
  if (b) { c.x = clamp(c.x, b.minX + 0.5, b.maxX - 0.5); c.z = clamp(c.z, b.minZ + 0.5, b.maxZ - 0.5); }
  if (K.wild) {
    const zx = c.x - c.zoneX, zz = c.z - c.zoneZ, zd = Math.hypot(zx, zz), lim = c.zoneR + (K.roam || 30) + 6;
    if (zd > lim && zd > 1e-4) { c.x = c.zoneX + zx / zd * lim; c.z = c.zoneZ + zz / zd * lim; }
    if (atHome299(c.x, c.z, LAYOUT.gateZ + 2)) c.z = LAYOUT.gateZ + 2;
    const L = LAYOUT.bounds;
    if (!b && L && c.z < 100 && !FREE218.on) c.x = clamp(c.x, L.minX + 1, L.maxX - 1);
  }
  const free = (K.flier && c.air) || K.swim;
  if (FREE218.on && c.z < 109 && !free && free218Blocked(x0, z0, c.x, c.z, S.ground)) { c.x = x0; c.z = z0; }
  if (S.walk && c.z > 108 && !(K.flier && c.air) && !S.walk(c.x, c.z, 0) && S.walk(x0, z0, 0)) { c.x = x0; c.z = z0; }
  if (SOUTH361.on && c.z < SOUTH361.z1 && c.x < SOUTH361.x1 + 16 && !free && (c.x !== x0 || c.z !== z0)) {
    const sx = c.x - x0, sz = c.z - z0, sd = Math.hypot(sx, sz);
    if (sd > 1e-5 && S.ground(x0, z0) - S.ground(x0 + sx / sd, z0 + sz / sd) > SOUTH361.drop) { c.x = x0; c.z = z0; }
  }
  if (K.swim) {
    let w = S.water(c.x, c.z);
    if (!c.air && !(w > K.minDepth) && c.wd > K.minDepth) { c.x = x0; c.z = z0; w = c.wd; }
    c.wd = Number.isFinite(w) && w > 0 ? w : 0;
  }
  if (c.want > 1 && Math.hypot(c.x - x0, c.z - z0) < c.want * dt * 0.3) c.stuck += dt; else if (c.stuck > 0) c.stuck = Math.max(0, c.stuck - dt * 2);
  c.want = 0;
  c.y = S.ground(c.x, c.z);
  if (K.swim && c.wd > 0) c.y += c.wd - K.float;
  if (!Number.isFinite(c.x + c.y + c.z + c.facing + c.vx + c.vz)) {
    c.x = c.okX; c.z = c.okZ; c.y = S.ground(c.x, c.z); c.vx = 0; c.vz = 0; c.kx = 0; c.kz = 0;
    if (!Number.isFinite(c.facing)) c.facing = 0;
    if (!Number.isFinite(c.y)) c.y = 0;
  } else { c.okX = c.x; c.okZ = c.z; }
}
function animate(c, K, dt) {
  const n = c.n, R = c.rig, s = c.scale, st = c.state;
  const Q = K.pose[st] || ZERO_POSE, rate = Q.rate || K.poseRate;
  const spd = Math.hypot(c.vx, c.vz);
  c.flinch = Math.max(0, c.flinch - dt * 5);
  const fl = c.flinch * c.flinch;
  let roll = Q.roll || 0;
  if (!c.alive) roll = c.wasFlipped ? Math.PI : c.deadSide * K.deadRoll;
  c.pDy = ease(c.pDy, Q.dy || 0, rate, dt); c.pPitch = ease(c.pPitch, Q.pitch || 0, rate, dt);
  c.pHead = ease(c.pHead, Q.head || 0, rate, dt); c.pJaw = ease(c.pJaw, Q.jaw || 0, rate * 1.4, dt);
  c.pTail = ease(c.pTail, Q.tail || 0, rate * 0.7, dt); c.pClaw = ease(c.pClaw, Q.claw || 0, rate, dt);
  c.pPinch = ease(c.pPinch, Q.pinch || 0, rate, dt); c.pRoll = ease(c.pRoll, roll, c.alive ? 9 : 7, dt);
  const yawTo = Q.track && K.headTurn ? clamp(wrap(c.ang - c.facing), -K.headTurn, K.headTurn) * Q.track : (c.look || 0);
  c.pYaw = ease(c.pYaw, yawTo, 7, dt);
  const sf = Math.sin(c.facing), cf = Math.cos(c.facing), hl = K.len * 0.5 * s;
  let slope = Math.atan2(S.ground(c.x - sf * hl, c.z - cf * hl) - S.ground(c.x + sf * hl, c.z + cf * hl), 2 * hl);
  if (!Number.isFinite(slope) || !c.alive) slope = c.alive ? 0 : c.slope;
  if (K.swim || K.perch) slope = 0;
  c.slope = ease(c.slope, clamp(slope, -0.6, 0.6), 8, dt);
  c.gait += spd * dt / (4 * K.stepAt * s);
  c.swim += dt * 0.8 + spd * dt * (K.swimK || 0);
  const bob = Math.sin(c.gait * TAU * 2) * K.bob * Math.min(1, spd / (K.walk || 1));
  const B = R.body, bx = B.x + c.fdx * K.flinchD * fl, by = B.y + c.pDy + bob - 0.03 * fl * B.y - c.drop, bz = B.z + c.fdz * K.flinchD * fl;
  const bp = c.pPitch + c.slope + (c.air ? 0 : 0.06 * fl);
  c.root.position.set(c.x, c.y + c.hop - c.sink + (K.swim && !c.air ? Math.sin(c.swim * 1.6 + c.seed * 6) * 0.008 : 0), c.z);
  c.root.rotation.y = c.facing;
  n.Body.position.set(bx, by, bz);
  n.Body.rotation.set(B.rx + bp, B.ry, B.rz + c.pRoll);
  let r = R.rest.Head;
  if (r) n.Head.rotation.set(r.rx + c.pHead + 0.3 * fl + (Q.nod ? Math.sin(c.t * 5 + c.seed * 6) * Q.nod : 0) - c.slope * 0.5, r.ry + c.pYaw + (K.tailAmp ? Math.sin(c.swim * 3 + 1) * 0.08 * Math.min(1, spd) : 0), r.rz);
  r = R.rest.Jaw;
  if (r) n.Jaw.rotation.x = r.rx + c.pJaw * K.jawOpen;
  r = R.rest.Tail;
  if (r) n.Tail.rotation.set(r.rx + c.pTail, r.ry + Math.sin(c.swim * 2.3 + c.seed * 5) * (0.12 + 0.15 * Math.min(1, spd / 3)), r.rz);
  if (K.tailAmp) {
    const amp = c.alive ? K.tailAmp * (0.2 + 0.8 * Math.min(1, spd / K.walk)) : 0.15;
    r = R.rest.Tail1; if (r) n.Tail1.rotation.y = r.ry + (c.alive ? Math.sin(c.swim * 3) * amp : amp);
    r = R.rest.Tail2; if (r) n.Tail2.rotation.y = r.ry + (c.alive ? Math.sin(c.swim * 3 - 1) * amp : amp * 1.5);
    r = R.rest.Tail3; if (r) n.Tail3.rotation.y = r.ry + (c.alive ? Math.sin(c.swim * 3 - 2) * amp : amp * 2);
  }
  if (K.clawRaise) {
    r = R.rest.ClawL; if (r) n.ClawL.rotation.set(r.rx - c.pClaw * K.clawRaise, r.ry - Math.max(0, c.pClaw) * K.clawSpread, r.rz);
    r = R.rest.ClawR; if (r) n.ClawR.rotation.set(r.rx - c.pClaw * K.clawRaise, r.ry + Math.max(0, c.pClaw) * K.clawSpread, r.rz);
    r = R.rest.PincerL; if (r) n.PincerL.rotation.x = r.rx - c.pPinch * K.pinchOpen;
    r = R.rest.PincerR; if (r) n.PincerR.rotation.x = r.rx - c.pPinch * K.pinchOpen;
    if (!c.legs.length) {
      const k = Math.sin(c.gait * TAU) * 0.3 * Math.min(1, spd / K.walk);
      r = R.rest.LegsL; if (r) n.LegsL.rotation.x = r.rx + k;
      r = R.rest.LegsR; if (r) n.LegsR.rotation.x = r.rx - k;
    }
  }
  if (c.alt) {
    const up = (st === 'fly' || st === 'flit') && c.hop > 0.12;
    if (c.alt.visible !== up) { c.alt.visible = up; n.Body.visible = !up; }
    if (up) {
      c.wingT += dt;
      const u = c.flyLen > 0 ? c.flyD / c.flyLen : 1, glide = u > 0.55;
      const target = glide ? 0.12 + Math.sin(c.wingT * 2.5) * 0.06 : Math.sin(c.wingT * 24) * 0.9;
      c.wing += (target - c.wing) * (glide ? 1 - Math.exp(-8 * dt) : 1);
      if (c.wingL) c.wingL.rotation.z = -c.wing;
      if (c.wingR) c.wingR.rotation.z = c.wing;
      c.alt.rotation.x = ease(c.alt.rotation.x, u < 0.25 ? -0.35 : u > 0.7 ? 0.12 : 0, 4, dt);
    }
  }
  const pawing = K.paw && (K.paw.state ? st === K.paw.state || st === 'fish' : st === 'tell');
  const cbp = Math.cos(bp), sbp = Math.sin(bp);
  const reach = K.stepAt * (1 + spd * K.stepGain) * s;
  const planted = c.alive && !c.air && st !== 'flipped' && !Q.limp;
  let swA = 0, swB = 0, over = -9;
  for (let i = 0; i < c.legs.length; i++) { const L = c.legs[i]; if (L.u >= 0) { if (L.d.grp) swB++; else swA++; } }
  for (let i = 0; i < c.legs.length; i++) {
    const L = c.legs[i], d = L.d, nd = L.node;
    if (!planted) {
      L.u = -2;
      let ax = d.fore ? K.airLeg[0] : K.airLeg[1], az = 0;
      if (!c.alive || Q.limp) { ax = d.fore ? K.deadLeg[0] : K.deadLeg[1]; if (d.sprawl) az = (d.fx < 0 ? -1 : 1) * 0.5; }
      else if (st === 'flipped') { ax = Math.sin(c.t * 9 + i * 1.7) * 0.3; az = (d.fx < 0 ? -1 : 1) * (0.35 + 0.25 * Math.sin(c.t * 7 + i)); }
      const k = 1 - Math.exp(-14 * dt);
      nd.rotation.x += (ax - nd.rotation.x) * k; nd.rotation.y += (0 - nd.rotation.y) * k; nd.rotation.z += (az - nd.rotation.z) * k;
      nd.position.x += (d.x - nd.position.x) * k; nd.position.y += (d.y - nd.position.y) * k; nd.position.z += (d.z - nd.position.z) * k;
      continue;
    }
    const hx = bx + d.x, hz = bz + d.y * sbp + d.z * cbp;
    const lx = hx + d.fx, lz = hz + d.fz;
    const homeX = c.x + s * (lx * cf + lz * sf), homeZ = c.z + s * (-lx * sf + lz * cf);
    if (L.u === -2) { L.px = homeX; L.pz = homeZ; L.py = S.ground(homeX, homeZ); L.u = -1; L.b = 0.1; }
    let fxw, fyw, fzw, lift = 0;
    if (i === c.pawLeg && pawing) {
      const w = c.t * K.paw.freq, a = Math.sin(w) * K.paw.amp * s * Math.min(1, c.t * 4);
      L.px = homeX; L.pz = homeZ; L.py = c.y; L.u = -1;
      fxw = homeX + sf * a; fzw = homeZ + cf * a; fyw = c.y; lift = Math.max(0, Math.cos(w)) * K.paw.lift * s;
    } else {
      if (L.u < 0) {
        const ex = homeX + c.vx * K.stepLead - L.px, ez = homeZ + c.vz * K.stepLead - L.pz, e2 = ex * ex + ez * ez;
        if ((e2 > reach * reach && (d.grp ? swA : swB) === 0) || e2 > reach * reach * 3.2) {
          L.u = 0; L.sx = L.px; L.sy = L.py; L.sz = L.pz;
          L.T = clamp(1.5 * reach / Math.max(spd, 0.8), K.stepT[0], K.stepT[1]);
          if (d.grp) swB++; else swA++;
        }
      }
      if (L.u >= 0) {
        L.u += dt / L.T;
        const ahead = Math.max(0, 1 - L.u) * L.T + (spd > 0.3 ? reach * 0.9 / spd : 0);
        const tx = homeX + c.vx * ahead, tz = homeZ + c.vz * ahead;
        if (L.u >= 1) { L.px = tx; L.pz = tz; L.py = S.ground(tx, tz); L.u = -1; fxw = tx; fzw = tz; fyw = L.py; }
        else { const k = sm(L.u); fxw = L.sx + (tx - L.sx) * k; fzw = L.sz + (tz - L.sz) * k; fyw = L.sy + (c.y - L.sy) * k; lift = Math.sin(Math.PI * L.u) * K.stepH * s; }
      } else { fxw = L.px; fyw = L.py; fzw = L.pz; }
    }
    if (!Number.isFinite(fxw + fyw + fzw)) { L.u = -2; continue; }
    const wx = fxw - c.x, wz = fzw - c.z;
    const tlx = (wx * cf - wz * sf) / s, tlz = (wx * sf + wz * cf) / s, tly = (fyw + lift - c.y - c.hop + c.sink) / s;
    const y0 = tly - by, z0 = tlz - bz;
    const qx = tlx - bx, qy = y0 * cbp + z0 * sbp, qz = -y0 * sbp + z0 * cbp;
    const ddx = tlx - lx, ddz = tlz - lz, len = -d.fy;
    let ax = 0, ay = 0, az = 0;
    if (d.sprawl) ay = Math.asin(clamp(-ddz / d.fx, -0.9, 0.9));
    else { ax = -Math.asin(clamp(ddz / len, -0.85, 0.85)); az = Math.asin(clamp(ddx / len, -0.6, 0.6)); }
    const rx = ax - bp;
    const cz = Math.cos(az), sz = Math.sin(az), cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(rx), sx = Math.sin(rx);
    const x1 = d.fx * cz - d.fy * sz, y1 = d.fx * sz + d.fy * cz;
    const x2 = x1 * cy + d.fz * sy, z2 = -x1 * sy + d.fz * cy;
    const y3 = y1 * cx - z2 * sx, z3 = y1 * sx + z2 * cx;
    const mx = K.legShift * len, oy = qy - y3 - d.y, vy = clamp(oy, -mx, Math.max(mx, len * 0.9));
    if (-oy - mx > over) over = -oy - mx;
    const ox = qx - x2 - d.x, oz = qz - z3 - d.z + (oy - vy) * sbp / cbp;
    if (L.u === -1 && (ox > mx || ox < -mx || oz > mx || oz < -mx) && !(i === c.pawLeg && pawing)) { L.u = 0; L.sx = L.px; L.sy = L.py; L.sz = L.pz; L.T = K.stepT[0]; }
    const px = d.x + clamp(ox, -mx, mx), py = d.y + vy, pz = d.z + clamp(oz, -mx, mx);
    if (L.b > 0) {
      const k = Math.min(1, Math.max(1 - Math.exp(-40 * dt), dt / L.b));
      L.b -= dt;
      nd.position.set(nd.position.x + (px - nd.position.x) * k, nd.position.y + (py - nd.position.y) * k, nd.position.z + (pz - nd.position.z) * k);
      nd.rotation.set(nd.rotation.x + (rx - nd.rotation.x) * k, nd.rotation.y + (ay - nd.rotation.y) * k, nd.rotation.z + (az - nd.rotation.z) * k);
    } else { nd.position.set(px, py, pz); nd.rotation.set(rx, ay, az); }
  }
  c.drop = clamp(c.drop + over * (1 - Math.exp(-10 * dt)), 0, B.y * 0.5);
}
const FREED181 = [];
function update(dt, hunter) {
  if (!S || !CRITTER166.on || !hunter || !(dt > 0)) return;
  if (!S.list.length && !S.zones.length) return;
  if (dt > 0.05) dt = 0.05;
  S.time += dt;
  const hp = hunter.pos;
  if (!Number.isFinite(hp.x + hp.z)) return;
  const jump = P.init ? Math.hypot(hp.x - P.x, hp.z - P.z) : 0;
  P.speed = Number.isFinite(hunter.speed) ? hunter.speed : Math.min(12, jump / dt);
  P.x = hp.x; P.y = hp.y; P.z = hp.z; P.fx = Math.sin(hunter.facing); P.fz = Math.cos(hunter.facing);
  P.dead = hunter.state === 'dead'; P.obj = hunter; P.init = true;
  P.rope252 = FIX252.on && hunter.state === 'rope241';
  P.boat254 = RIVER254.on && !!hunter.boat248;
  P.boat256 = FIX256.on && !!hunter.boat248;
  P.strokeAgo256 = P.boat256 && hunter.boat248.stroking ? 0 : (Number.isFinite(P.strokeAgo256) ? P.strokeAgo256 : 99) + dt;
  P.beach256 = FIX256.on && !P.boat256 && beach256(P.x, P.z);
  P.sense = senseMul(traitOf(hunter.weaponId));
  if (SENSE282.mul) { const k = SENSE282.mul(); if (k > 0 && k < 1) P.sense *= k; }
  P.wetT -= dt;
  if (P.wetT <= 0) { P.wetT = 0.1; const w = S.water(P.x, P.z); P.depth = Number.isFinite(w) ? w : -9; }
  P.splash = P.depth > CRITTER166.splashDepth && P.speed > CRITTER166.splashSpeed && jump < 1.5;
  if (!S.grid || S.gridN !== (S.env.colliders ? S.env.colliders.length : 0)) buildGrid();
  if (S.peb.length) pebbleTick(dt);
  if (S.amb) S.amb.update(dt, P.x, P.y, P.z);
  if (S.zones.length) {
    S.zoneT -= dt;
    if (S.zoneT <= 0) {
      S.zoneT = 0.5;
      if (atHome299(P.x, P.z, LAYOUT.gateZ - 3)) {
        const freed = refillZones(S.zones, FREED181);
        for (let i = 0; i < freed.length; i++) { const k = S.packs.indexOf(freed[i]); if (k >= 0) S.packs.splice(k, 1); }
        if (freed.length) S.env.log(`critters: ${freed.length} home(s) to be filled again`);
        for (let i = 0; i < S.zones.length; i++) if (S.zones[i].sleep) S.zones[i].lost = 0;
      }
      let live = 0;
      for (let i = 0; i < S.list.length; i++) if (S.list[i].alive && !S.list[i].gone) live++;
      for (let i = 0; i < S.zones.length; i++) {
        const z = S.zones[i], zd = Math.hypot(z.x - P.x, z.z - P.z);
        const wake9 = S.l9 && S.l9.far(z) ? LIFE309.far.wake : CRITTER166.zoneWake;
        if (z.made && z.sleep && z.pk && zd > wake9 + z.r + WILD218.sleepPad) sleepZone(z);
        if (z.made || zd >= wake9 + z.r) continue;
        if (z.sleep) {
          const st = S.load[z.kind];
          if (CRITTER166.models[z.kind] && !S.models[z.kind]) { if (!st) loadModel(z.kind); if (st !== 'failed') continue; z.made = true; continue; }
          const n = z.count - (z.lost || 0);
          if (n <= 0 || live + n > CRITTER166.maxLive + (WILD219.on ? WILD219.extraLive : 0)) continue;
          z.made = true; z.pk = spawn(z.kind, z.x, z.z, n, z.r, z.homeR); live += n;
          if (S.l9) S.l9.wake(z);
          continue;
        }
        z.made = true; z.pk = spawn(z.kind, z.x, z.z, z.count, z.r, z.homeR);
      }
    }
  }
  for (let i = 0; i < S.packs.length; i++) packTick(S.packs[i], dt);
  if (S.l9) S.l9.tick(dt);
  {
    const B = S.boss, a = B.attacker;
    if (B.gap > 0) B.gap -= dt;
    if (a && (!B.on || !a.alive || a.gone || (a.state !== 'tell' && a.state !== 'lunge' && a.state !== 'recover'))) { B.attacker = null; B.gap = rnd(CRITTER166.young185.gap); }
  }
  const cull2 = CRITTER166.cullR * CRITTER166.cullR, upd2 = CRITTER166.updateR * CRITTER166.updateR;
  let dead = false;
  for (let i = 0; i < S.list.length; i++) {
    const c = S.list[i];
    if (c.gone) { dead = true; continue; }
    const dx = P.x - c.x, dz = P.z - c.z, d2 = dx * dx + dz * dz;
    const far9 = !!S.l9 && S.l9.far(c);
    if (d2 > (far9 ? LIFE309.far.cull ** 2 : cull2)) { if (c.inScene) { S.env.scene.remove(c.root); if (c.props) S.env.scene.remove(c.props); c.inScene = false; } continue; }
    if (!c.inScene) { S.env.scene.add(c.root); if (c.props) S.env.scene.add(c.props); c.inScene = true; }
    if (d2 > (far9 ? LIFE309.far.update ** 2 : upd2)) continue;
    const K = c.K;
    c.dx = dx; c.dz = dz; c.dist = Math.sqrt(d2); c.ang = Math.atan2(dx, dz);
    c.sd = P.sense > 0 && P.sense < 1 ? c.dist / P.sense : c.dist;
    if (S.h275 && c.kind === 'deer' && c.alive) c.sd = S.h275.sense(c, c.sd);
    if (S.h14) c.sd *= S.h14.mul(c.kind);
    if (TREE295.aloft || TREE295.fall) c.sd = over295(c.sd, P.y - c.y);
    if (P.rope252 && small252(c.kind)) { c.dist += 60; c.sd += 60; }
    else if ((P.boat256 && small256(c.kind)) || (P.beach256 && c.kind === 'juvenile')) { c.dist += FIX256.far; c.sd += FIX256.far; }
    c.t += dt; c.voiceT -= dt;
    c.wetT -= dt;
    if (c.wetT <= 0) { c.wetT = 0.25; const w = S.water(c.x, c.z); c.depth = Number.isFinite(w) ? w : -9; c.wet = c.depth > (K.wetAt || 0.03); }
    if (c.alive) THINK[c.kind](c, K, dt);
    else {
      stop(c, dt, K);
      if (!c.dropped && c.t > CRITTER166.dropAt) {
        c.dropped = true;
        const Y = CRITTER166.young181;
        if (c.kind === 'juvenile' && S.boss.on && Math.hypot(c.x - S.boss.x, c.z - S.boss.z) < Y.bossR) { c.quick = true; S.env.log(`critter juvenile#${c.id} no drop beside the fighting boss`); }
        else if (!K.drop || (K.dropChance && !(Math.random() < K.dropChance))) S.env.log(`critter ${c.kind}#${c.id} left nothing`); 
        else if (Array.isArray(K.drop)) {
          const sx = Math.cos(c.facing) * 0.45, sz = -Math.sin(c.facing) * 0.45, dl = c.hind278 ? BOW278.herd.hind.drop : K.drop;
          const p = c.hind278 && !S.bounds ? hindHide278(c, walkBounds218(), blocked) : c;
          for (let k = 0; k < dl.length; k++) { const o = k - (dl.length - 1) / 2; S.env.drop(dl[k], p.x + sx * o, c.y + 0.3, p.z + sz * o); }
        } else S.env.drop(K.drop, c.x, c.y + 0.3, c.z);
      }
      if (c.quick ? c.t > CRITTER166.young181.sinkAt : c.t > CRITTER166.carcassT) { c.sink += dt * (c.quick ? CRITTER166.young181.sinkRate : 0.25); if (c.sink > 0.9) c.gone = true; }
    }
    integrate(c, K, dt);
    animate(c, K, dt);
    if (c.skin277) tickDeer277(c, dt);
  }
  if (dead) for (let i = S.list.length - 1; i >= 0; i--) {
    const c = S.list[i];
    if (!c.gone) continue;
    if (c.inScene) S.env.scene.remove(c.root);
    if (c.props) S.env.scene.remove(c.props);
    c.inScene = false; c.alive = false;
    S.list.splice(i, 1);
  }
}
function sleepZone(z) {
  const M = z.pk.members;
  for (let k = 0; k < M.length; k++) {
    const m = M[k];
    if (!m.alive && !m.dropped && !m.gone) return;
    if (m.inScene && !m.gone && Math.hypot(m.x - P.x, m.z - P.z) < (S.l9 && S.l9.far(m) ? LIFE309.far.cull : CRITTER166.cullR)) return;
  }
  let dead = 0;
  for (let k = 0; k < M.length; k++) { if (!M[k].alive) dead++; M[k].gone = true; }
  z.lost = (z.lost || 0) + dead;
  const i = S.packs.indexOf(z.pk);
  if (i >= 0) S.packs.splice(i, 1);
  z.pk = null; z.made = false;
  if (S.l9) S.l9.sleep(z);
  S.env.log(`critters: ${z.kind} zone at (${z.x}, ${z.z}) sleeps (${dead} lost)`);
}
function swing(hunter, charge, reach, dmg) {
  if (!S || !S.list.length || !hunter) return false;
  const hx = hunter.pos.x, hz = hunter.pos.z, hf = hunter.facing;
  P.x = hx; P.z = hz;
  const tough = traitOf(hunter.weaponId).toughFloor;
  TR219 = traitOf(hunter.weaponId);
  let hit = 0, killed = false, soft = false;
  for (let i = 0; i < S.list.length; i++) {
    const c = S.list[i];
    if (!c.alive || c.gone || !c.inScene || c.hop > 1.2 || c.K.noHit) continue;
    const tx = c.x - hx, tz = c.z - hz, d = Math.hypot(tx, tz) - c.K.hitR * c.scale;
    if (d >= reach) continue;
    if (!(Math.abs(wrap(Math.atan2(tx, tz) - hf)) < 1.15 || d < 0.4)) continue;
    const r = damage(c, dmg, charge, tough);
    hit++; if (r & 4) killed = true; if (r & 1) soft = true;
  }
  if (hit) S.env.hitFx(charge, killed, !soft);
  return hit > 0;
}
function aimAt(hunter, cur, reach, K5 = null) {
  if (!S || !S.list.length || !hunter) return cur;
  const hx = hunter.pos.x, hz = hunter.pos.z, hf = hunter.facing;
  let bd = cur ? Math.hypot(cur.x - hx, cur.z - hz) : reach + 4, best = null;
  const far = K5 ? reach + K5.far : Infinity, arc = K5 ? K5.arc : 1.2, side = K5 ? K5.side : 0;
  if (K5) { const a = cur ? Math.abs(wrap(Math.atan2(cur.x - hx, cur.z - hz) - hf)) : 9; bd = cur && bd < far && a < arc ? bd + a * side - K5.big : Infinity; }
  for (let i = 0; i < S.list.length; i++) {
    const c = S.list[i];
    if (!c.alive || c.gone || !c.inScene || c.hop > 1.2 || c.K.noHit) continue;
    const tx = c.x - hx, tz = c.z - hz, d = Math.hypot(tx, tz);
    const a = Math.abs(wrap(Math.atan2(tx, tz) - hf));
    if (d < far && d + a * side < bd && a < arc) { bd = d + a * side; best = c; }
  }
  return best ? _aim.set(best.x, best.y, best.z) : cur;
}
function template(kind) {
  if (S.tpl[kind]) return S.tpl[kind];
  const K = KINDS[kind];
  let root = S.models[kind] || null;
  const real = !!root;
  if (!root) {
    const mat = new THREE.MeshStandardMaterial({ color: K.colour, roughness: 0.92, metalness: 0 });
    mat.name = 'Critter ' + kind;
    root = (STAND[kind] || STAND.wolf)(mat);
  }
  const rig = rigTemplate(root, K, kind, (msg) => { console.warn('[critters] ' + msg); });
  return (S.tpl[kind] = { root, rig, real, scale: K.scale * (real ? K.modelScale : 1), alt: (real && S.alt[kind]) || null });
}
function steep298(x, z, px, pz, way) {
  const h = S.ground(px, pz);
  for (let k = 0; k < 4; k++) if (Math.abs(S.ground(px + (k < 2 ? k * 1.4 - 0.7 : 0), pz + (k > 1 ? k * 1.4 - 3.5 : 0)) - h) > 0.55) return true;
  if (!way) return false;
  const d = Math.hypot(px - x, pz - z), n = Math.ceil(d);
  let a = S.ground(x, z);
  for (let i = 1; i <= n; i++) { const b = S.ground(x + (px - x) * i / n, z + (pz - z) * i / n); if (Math.abs(b - a) > 0.95 * d / n + 0.05) return true; a = b; }
  return false;
}
function placeSpot(K, x, z, r, out) {
  let bx = x, bz = z, bs = Infinity;
  const tries = K.place === 'water' || K.place === 'shore' || K.place === 'wade' || K.place === 'lake' ? 60 : 18;
  for (let i = 0; i < tries; i++) {
    const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r;
    const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    if (blocked(px, pz, K.radius + 0.3)) continue;
    if (K.place === 'high' && S.walk && pz > 112 && !S.walk(px, pz, 0)) continue;
    if (K.wild && S.walk && pz > 108 && !S.walk(px, pz, 0)) continue;
    if (K.wild && atHome299(px, pz, LAYOUT.gateZ + 3)) continue;
    if (px > OUT297.x0 && OUT297.on && i < tries - 4 && steep298(x, z, px, pz, K.place !== 'wade' && K.place !== 'lake')) continue;
    const w = S.water(px, pz), depth = Number.isFinite(w) ? w : -9;
    let sc;
    if (K.place === 'water') sc = depth > 0.04 && depth < 0.5 ? Math.abs(depth - 0.15) : 5 + Math.abs(depth);
    else if (K.place === 'shore') sc = Math.abs(depth - 0.02) < 0.2 ? Math.abs(depth - 0.02) : 5 + Math.abs(depth);
    else if (K.place === 'high') sc = (depth > 0 ? 50 : 0) - S.ground(px, pz);
    else if (K.place === 'wade' || K.place === 'lake') sc = spotScore219(K, depth);
    else sc = (depth > 0 ? 50 : 0) + Math.random();
    if (sc < bs) { bs = sc; bx = px; bz = pz; }
  }
  out.x = bx; out.z = bz;
}
const _spot = { x: 0, z: 0 };
function spawn(kind, x, z, count = 1, radius, homeR) {
  const K = KINDS[kind];
  if (!S || !K || !Number.isFinite(x + z)) return null;
  if (!S.grid) buildGrid();
  const T = template(kind), r = Number.isFinite(radius) ? radius : K.homeR;
  if (kind === 'deer' && BOW278.on && S.skin.deer278) count = herdCount278(count);
  const pk = { id: ++S.seq, kind, members: [], attacker: null, cd: 1.5, ang: Math.random() * TAU, spin: Math.random() < 0.5 ? 1 : -1, spinT: 5, n: 0, busy: 0, alert: false, x, z, r, alarmAt: -99 };
  for (let i = 0; i < Math.max(1, Math.round(count)); i++) {
    if (count > 1 || radius !== undefined) placeSpot(K, x, z, r, _spot); else { _spot.x = x; _spot.z = z; }
    const root = T.root.clone(true);
    root.scale.setScalar(T.scale);
    const own = K.home === 'own';
    const c = {
      id: ++S.seq, kind, K, rig: T.rig, root, n: {}, legs: [], scale: T.scale, pack: pk, slot: i, seed: Math.random(),
      x: _spot.x, z: _spot.z, y: S.ground(_spot.x, _spot.z), okX: _spot.x, okZ: _spot.z, facing: Math.random() * TAU - Math.PI,
      vx: 0, vz: 0, kx: 0, kz: 0, hop: 0, sink: 0, air: false,
      state: K.start, mood: MOOD[K.start] || 'calm', t: 0, wait: 0.5 + Math.random() * 3, hp: K.hp, alive: true, gone: false, inScene: true,
      homeX: own ? _spot.x : x, homeZ: own ? _spot.z : z, homeR: own ? (Number.isFinite(homeR) && homeR > 0 ? homeR : K.homeR) : r, tx: _spot.x, tz: _spot.z,
      dx: 0, dz: 0, dist: 999, ang: 0, cd: 0, voiceT: 0, wet: false, depth: -9, wetT: Math.random() * 0.25, dry: 0,
      drawn: false, rally: false, rx: 0, rz: 0, tired: false, bit: false, clacked: false, aim: 0, lungeT: 0.3, runD: 0, side: 1, sideT: 1, bossTell: false,
      slotErr: 9, rank: i, th: 0, drop: 0, want: 0, stuck: 0, avS: Math.random() < 0.5 ? 1 : -1, avT: 0, detT: 0, gradX: 0, gradZ: 0, gradT: 0, dirX: 0, dirZ: 1, pawLeg: T.rig.paw, deadSide: 1, wasFlipped: false, dropped: false,
      flinch: 0, fdx: 0, fdz: 0, pDy: 0, pPitch: 0, pHead: 0, pYaw: 0, pJaw: 0, pTail: 0, pClaw: 0, pPinch: 0, pRoll: 0, slope: 0, gait: 0, swim: Math.random() * 6,
      zoneX: x, zoneZ: z, zoneR: r, alarmAt: -99, stamped: false, zigT: 0, fleeT: 3, flyD: 0, flyLen: 30, ignoreT: 0, warnT: 0, angry: false, bluffing: false,
      alt: null, wingL: null, wingR: null, wing: 0, wingT: 0, wallT: 0, wallA: 0, stillT: 0,
      feigned: false, feignT: 0, dustT: 0, throws: 0, maxThrows: 1, struck: false, look: 0, lookT: 0, wd: 0, upAt: -99,
      perches: null, perchI: 0, perchH: 0, perchF: 0, h0: 0, landH: 0, props: null,
    };
    if (K.perch) {
      c.perches = makePerches(c, K, x, z, Math.max(6, r));
      const p = c.perches[0];
      if (p) { c.x = c.okX = p.x; c.z = c.okZ = p.z; c.y = S.ground(p.x, p.z); c.perchH = c.hop = p.h; c.perchF = c.facing = p.f; c.air = true; }
      c.wait = rnd(K.stay);
      if (c.props) S.env.scene.add(c.props);
    }
    for (const nm of NODES) c.n[nm] = root.getObjectByName(nm) || null;
    if (!c.n.Body) c.n.Body = root;
    if (T.alt) {
      c.alt = T.alt.clone(true); c.alt.visible = false; c.alt.position.set(0, T.rig.body.y, 0); root.add(c.alt);
      c.wingL = c.alt.getObjectByName('WingL'); c.wingR = c.alt.getObjectByName('WingR');
    }
    for (const d of T.rig.legs) { const node = root.getObjectByName(d.name); if (node) c.legs.push({ node, d, px: 0, py: 0, pz: 0, sx: 0, sy: 0, sz: 0, u: -2, T: 0.2, b: 0 }); }
    if (kind === 'deer' && BOW278.on && S.skin.deer278 && T.real && isHind278(i)) { c.hind278 = true; c.scale *= BOW278.herd.hind.scale; root.scale.setScalar(c.scale); attachDeer277(c, S.skin.deer278, 'hind'); }
    else if (S.skin[kind] && T.real) attachDeer277(c, S.skin[kind]);
    root.position.set(c.x, c.y, c.z); root.rotation.y = c.facing;
    S.env.scene.add(root);
    pk.members.push(c); S.list.push(c);
  }
  if (kind === 'macaque' && !S.peb.length) {
    const tpl = S.extra.pebble || null;
    let geo = null, mat = null;
    if (!tpl) { geo = new THREE.DodecahedronGeometry(0.035, 0); mat = new THREE.MeshStandardMaterial({ color: 0x77726a, roughness: 0.9 }); }
    for (let i = 0; i < PEB219.n; i++) {
      const o = tpl ? tpl.clone(true) : new THREE.Mesh(geo, mat);
      o.visible = false; o.name = 'Pebble219';
      S.peb.push({ o, on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0 });
    }
  }
  S.packs.push(pk);
  S.env.log(`critters: ${pk.members.length} ${kind} at (${x.toFixed(1)}, ${z.toFixed(1)})${T.real ? '' : ' (stand-in)'}`);
  return pk;
}
function loadZones(zones) {
  if (!S || !Array.isArray(zones)) return 0;
  let n = 0;
  for (const z of zones) {
    if (!z || !KINDS[z.kind] || !Array.isArray(z.centre) || !Number.isFinite(z.centre[0] + z.centre[1])) continue;
    S.zones.push({ kind: z.kind, x: z.centre[0], z: z.centre[1], r: Number.isFinite(z.radius) ? z.radius : KINDS[z.kind].homeR, count: Math.max(1, Math.round(z.count || 1)), made: false, homeR: Number.isFinite(z.homeR) ? z.homeR : 0, sleep: !!KINDS[z.kind].wild, lost: 0 });
    n++;
  }
  return n;
}
function calmYoung() {
  if (!S) return 0;
  let n = 0;
  for (const c of S.list) {
    if (c.kind !== 'juvenile' || !c.alive || !c.drawn) continue;
    c.rally = false; c.tired = true;
    set(c, 'retreat');
    n++;
  }
  return n;
}
function rally(point) {
  if (!S || !point) return 0;
  const x = Array.isArray(point) ? point[0] : point.x, z = Array.isArray(point) ? point[1] : point.z;
  if (!Number.isFinite(x + z)) return 0;
  let n = 0;
  for (const c of S.list) {
    if (c.kind !== 'juvenile' || !c.alive) continue;
    c.rally = true; c.rx = x; c.rz = z; c.drawn = true; c.tired = false; c.dry = 0;
    if (c.state === 'retreat') set(c, 'approach');
    n++;
  }
  return n;
}
function clear() {
  if (!S) return;
  for (const c of S.list) { if (c.inScene) S.env.scene.remove(c.root); if (c.props) S.env.scene.remove(c.props); }
  S.list.length = 0; S.packs.length = 0;
}
export const PLUMAGE221 = {
  head: [0.55, 1.45, 1.35], wattle: [3.4, 0.42, 0.3], bill: [2.2, 2.0, 1.5], collar: [2.8, 2.7, 2.5],
  body: [3.0, 1.45, 0.62], tail: [2.6, 1.9, 1.0], wing: [2.4, 1.7, 0.95], leg: [1.6, 1.3, 1.0],
};
function plumage221(scene, fly = false) {
  const C = PLUMAGE221, v = new THREE.Vector3(), M = new THREE.Matrix4();
  scene.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(scene.matrixWorld).invert();
  let n = 0;
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const pos = o.geometry.attributes.position, col = new Float32Array(pos.count * 3);
    const name = o.name || '', isHead = /Head/.test(name), isLeg = /Leg/.test(name), isWing = /Wing/.test(name);
    M.multiplyMatrices(inv, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const lx = v.x, ly = v.y, lz = v.z;
      v.applyMatrix4(M);
      let c = C.body;
      if (isLeg) c = C.leg;
      else if (isWing) c = C.wing;
      else if (isHead) {
        if (lz > 0.07) c = C.bill;
        else if (lz > 0.005 && ly > -0.025 && ly < 0.06 && Math.abs(lx) > 0.014) c = C.wattle;
        else c = C.head;
      } else if (fly) {
        if (v.z > 0.33) c = v.z > 0.385 ? C.bill : Math.abs(v.x) > 0.02 && v.y > 0.0 ? C.wattle : C.head;
        else if (v.z > 0.24) c = v.z > 0.255 ? C.head : C.collar;
        else if (v.z < -0.12) c = C.tail;
      } else {
        if (v.z > 0.1 && v.y > 0.3) c = C.head;
        else if (v.z > 0.08 && v.y > 0.27) c = C.collar;
        else if (v.z < -0.22) c = C.tail;
      }
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    o.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const m of [o.material].flat()) if (m && !m.vertexColors) { m.vertexColors = true; m.needsUpdate = true; }
    n++;
  });
  return n;
}
const WARM225_KEYS =['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'bumpMap'];
function warm225(root, list) {
  const w = S && S.env && S.env.warm;
  if (!root || typeof w !== 'function') return list;
  root.traverse((o) => {
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of ms) for (const k of WARM225_KEYS) if (m[k] && m[k].isTexture) { w(m[k]); if (list) list.push(m[k]); }
  });
  return list;
}
async function loadModel(kind) {
  const K = KINDS[kind], loader = new GLTFLoader();
  S.load[kind] = 'loading';
  try {
    const f228 = critterFile229(kind, critterFile228(kind, K.file));
    const g = f228 === K.file ? await loader.loadAsync(`assets/models/${K.file}.glb`)
      : await loader.loadAsync(`assets/models/${f228}.glb`).catch(() => loader.loadAsync(`assets/models/${K.file}.glb`));
    g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    if (K.alt) {
      try {
        const a = await loader.loadAsync(`assets/models/${K.alt}.glb`);
        a.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        if (K.plumage) plumage221(a.scene, true);
        S.alt[kind] = a.scene;
      } catch { S.env.log(`critters: ${K.alt}.glb not loaded (no flight model)`); }
    }
    if (K.extra && !S.extra[K.extra]) {
      try {
        const x = await loader.loadAsync(`assets/models/${K.extra}.glb`), box = new THREE.Box3().setFromObject(x.scene);
        x.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        x.scene.userData.len = Math.max(0.05, box.max.z); x.scene.userData.top = Math.max(0, box.max.y * 0.6);
        S.extra[K.extra] = x.scene;
      } catch { S.env.log(`critters: ${K.extra}.glb not loaded`); }
    }
    if (K.plumage) plumage221(g.scene, false);
    if (kind === 'deer' && BOW277.on && !S.skin.deer) { const sk = await loadDeer277(loader); if (sk) S.skin.deer = sk; }
    if (kind === 'deer' && BOW278.on && S.skin.deer && !S.skin.deer278) { const sk = await loadDeer277(loader, BOW278.herd.hind.file); if (sk) S.skin.deer278 = sk; }
    const wl = []; warm225(g.scene, wl); if (S.skin[kind]) warm225(S.skin[kind].scene, wl); if (kind === 'deer' && S.skin.deer278) warm225(S.skin.deer278.scene, wl);
    if (wl.length && typeof S.env.warmWait === 'function') { try { await S.env.warmWait(wl); } catch {   } }
    if (typeof S.env.warmProg === 'function') {
      S.env.warmProg(g.scene); if (S.alt[kind]) S.env.warmProg(S.alt[kind]); if (S.skin[kind]) S.env.warmProg(S.skin[kind].scene); if (kind === 'deer' && S.skin.deer278) S.env.warmProg(S.skin.deer278.scene); if (K.extra && S.extra[K.extra]) S.env.warmProg(S.extra[K.extra]);
      await new Promise((r) => { setTimeout(r, 120); if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(r, 0)); });
    }
    S.models[kind] = g.scene;
    S.load[kind] = 'done';
  } catch { S.load[kind] = 'failed'; S.env.log(`critters: ${K.file}.glb not loaded, stand-in used`); }
}
export async function makeCritters(env) {
  const e = { sound: noop, burst: noop, float: noop, hitFx: noop, playerHit: noop, drop: noop, onKill: noop, engageBoar: () => false, log: noop, colliders: [], ...env };
  S = {
    env: e, list: [], packs: [], zones: [], tpl: {}, models: {}, alt: {}, load: {}, time: 0, grid: null, gridN: -1, seq: 0, zoneT: 0, boss: { on: false, x: 0, z: 0, state: '', attacker: null, gap: 0 },
    brawl: { on: false, x: 0, z: 0, busy: false },
    extra: {}, peb: [], amb: null,
    skin: {},
    ground: e.heightAt || worldHeight,
    water: e.waterDepth || ((x, z) => Math.max(brook65At(x, z).depth, lakeDepthAt218(x, z))),
    bounds: e.bounds === undefined ? (FREE218.on ? FREE218.walk : LAYOUT.bounds) : e.bounds,
  };
  const api = {
    CRITTER166, KINDS, MOOD, update, swing, aimAt, spawn, rally, calmYoung, loadZones, clear,
    boss(on, x, z, state = '') { S.boss.on = !!on && Number.isFinite(x + z); if (S.boss.on) { S.boss.x = x; S.boss.z = z; } S.boss.state = S.boss.on ? state : ''; },
    brawl(on, x, z, busy) { const B = S.brawl; B.on = !!on && CRITTER166.brawl190.on && Number.isFinite(x + z); if (B.on) { B.x = x; B.z = z; } B.busy = B.on && !!busy; },
    get list() { return S.list; }, get packs() { return S.packs; }, get zones() { return S.zones; }, get life309() { return S.l9 || null; }, get wolf310() { return S.w10 || null; },
    get ambient() { return S.amb; }, get pebbles() { return S.peb; },
    hook275(h) { if (S) S.h275 = h && typeof h.sense === 'function' && typeof h.lift === 'function' ? h : null; },
    hook314(h) { if (S) S.h14 = h && typeof h.mul === 'function' ? h : null; },
    hit275(c, dmg, charge = 0.6) { if (!S || !c || !c.alive || c.gone) return 0; TR219 = traitOf('hunter'); return damage(c, dmg, charge, undefined); },
    alarm275(c) { if (!S || !c || !c.pack) return false; const pk = c.pack; if (S.time - pk.alarmAt <= 5) return false; pk.alarmAt = S.time; if (S.l9) S.l9.bolt(c); S.env.sound('critBark218', c.x, c.z, 1.1); S.env.log(`critter ${c.kind}#${c.id} hears the arrow: the herd bounds off`); return true; },
    get time() { return S ? S.time : 0; },
    model233(kind) { if (!S || !KINDS[kind]) return false; if (!S.models[kind] && !S.load[kind]) loadModel(kind); return !!S.models[kind]; },
    info: () => S.list.map((c) => ({ id: c.id, kind: c.kind, state: c.state, mood: c.mood, hp: c.hp, x: +c.x.toFixed(2), z: +c.z.toFixed(2), dist: +c.dist.toFixed(1), wet: c.wet, pack: c.pack.id })),
    force(id, state) { const c = S.list.find((m) => m.id === id); if (c && c.alive) set(c, state); return c ? c.state : null; },
    feet(id) {
      const c = S.list.find((m) => m.id === id);
      if (!c) return null;
      c.root.updateWorldMatrix(true, true);
      return c.legs.map((L) => { const p = new THREE.Vector3(L.d.fx, L.d.fy, L.d.fz).applyMatrix4(L.node.matrixWorld); return { leg: L.d.name, x: p.x, y: p.y, z: p.z, planted: L.u === -1, px: L.px, pz: L.pz, ground: S.ground(p.x, p.z) }; });
    },
  };
  if (typeof window !== 'undefined') window.__critters = api;
  if (typeof location === 'undefined') return api;
  const q = new URLSearchParams(location.search);
  if (q.get('critters') === '0') { CRITTER166.on = false; return api; }
  const want = (q.get('critters') || '').split(',').map((k) => k.trim()).filter(Boolean);
  if (q.get('wild218') === '0') WILD218.on = false;
  if (q.get('wild219') === '0') WILD219.on = false;
  const kinds = (want.includes('all') ? Object.keys(KINDS) : want.filter((k) => KINDS[k])).filter((k) => (WILD218.on || !KINDS[k].wild) && (WILD219.on || !W219_KINDS.includes(k)));
  let zones = null;
  if (CRITTER166.valleyData || q.get('critterdata') === '1') {
    try {
      const mod = await import('./valley-data.js');
      zones = mod.SPAWN_ZONES || mod.spawnZones || null;
      if (typeof mod.valleyDepth === 'function' && !e.waterDepth) {
        const vd = mod.valleyDepth;
        S.water = (x, z) => Math.max(brook65At(x, z).depth, lakeDepthAt218(x, z), vd(x, z));
      }
      if (e.bounds === undefined) S.bounds = null;
      if (typeof mod.valleyReachNear === 'function') S.walk = mod.valleyReachNear;
    } catch { e.log('critters: no valley data'); }
  }
  if (OUT297.on) { const w0 = S.water; S.water = (x, z) => (x > OUT297.x0 ? outerDepth297(x, z) : w0(x, z)); }
  if (SEA329.on) { const w2 = S.water; S.water = (x, z) => (inSea329(x, z) ? seaDepth329(x, z) : w2(x, z)); }
  { const w1 = S.water; S.water = (x, z) => (z < -300 && x < 300 ? springDepth302(x, z, worldHeight(x, z)) : w1(x, z)); }
  if (LIFE309.on) S.l9 = createLife309({ P, ground: (x, z) => S.ground(x, z), water: (x, z) => S.water(x, z), blocked: (x, z, r) => blocked(x, z, r),
    bar: (x, z) => atHome299(x, z, LAYOUT.gateZ + 3) || (!!S.walk && z > 108 && x < OUT297.x0 && !S.walk(x, z, 0)) || (!!S.bounds && (x < S.bounds.minX + 1 || x > S.bounds.maxX - 1 || z < S.bounds.minZ + 1 || z > S.bounds.maxZ - 1)),
    fresh: (y, x, z) => !((x > OUT297.x0 || (SEA329.on && (x < SEA329.vx || inSea329(x, z)))) && y < OUT297.sea + 0.08), outer: (x) => OUT297.on && x > OUT297.x0, packs: () => S.packs, go, face, stop, set, settle, rnd, burst: (...a) => S.env.burst(...a), sound: (...a) => S.env.sound(...a), log: (t) => S.env.log(t) });
  if (WOLF310.on) S.w10 = createWolf310({ P, ground: (x, z) => S.ground(x, z), water: (x, z) => S.water(x, z), blocked: (x, z, r) => blocked(x, z, r),
    bar: (x, z) => atHome299(x, z, LAYOUT.gateZ + 3) || (!!S.walk && z > 108 && x < OUT297.x0 && !S.walk(x, z, 0)),
    outer: (x) => OUT297.on && x > OUT297.x0, go, face, sound: (...a) => S.env.sound(...a), log: (t) => S.env.log(t), now: () => performance.now() });
  const mq = q.get('crittermodels'), need = new Set(kinds);
  if (zones) for (const z of zones) if (z && KINDS[z.kind]) need.add(z.kind);
  const loads = [];
  for (const k of need) if (CRITTER166.models[k] || mq === '1' || (mq && mq.split(',').includes(k))) loads.push(loadModel(k));
  if (loads.length) await Promise.all(loads);
  if (zones) e.log('critters: zones ' + loadZones(zones));
  if (WILD218.on) e.log('critters: wildlife zones ' + loadZones(WILD218_ZONES));
  if (WILD218.on && SOUTH361.on) e.log('critters: the south land\'s zones ' + loadZones(SOUTH361.zones.filter((z) => WILD219.on || !W219_KINDS.includes(z.kind))));
  if (WILD218.on && EDGE362.on) e.log('critters: the long beach\'s zones ' + loadZones(EDGE362.zones.filter((z) => WILD219.on || !W219_KINDS.includes(z.kind))));
  if (WILD219.on) {
    e.log('critters: WILD219 zones ' + loadZones(WILD219_ZONES));
    S.amb = makeAmbient219({ scene: e.scene, log: e.log, sound: e.sound, burst: e.burst, ground: S.ground, water: S.water, dusk: duskK219, walk: (x, z) => !S.walk || S.walk(x, z, 0), warm: e.warm, warmWait: e.warmWait });
  }
  for (const k of kinds) { const t = CRITTER166.testSpots[k]; spawn(k, t.centre[0], t.centre[1], t.count, t.radius); }
  return api;
}
