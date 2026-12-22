import { ONI_ITEMS } from './rules.js';
const Q220 = typeof location !== 'undefined' ? location.search : '';
export const ONI220 = {
  on: !/[?&]oni220=0\b/.test(Q220),
  name: '鬼熊',
  scale: 2.05,
  hp: 1350, rageAt: 0.4, poise: 0.17,
  body: { rad: 1.0, capF: 1.3, capB: 1.35, capR: 0.8, capRear: 0.45 },
  roam: {
    walk: 1.15, turn: 1.3, idle: [3, 7], sniff: 0.45, drift: 0.2, driftWait: [6, 10], start: 1,
    pts: [[30, 47], [44, 50], [52, 62], [47, 76], [40, 88], [29, 84], [28, 72], [37, 61], [50, 92], [42, 70]],
    driftPt: [32, 85],
    avoid: [[0, 60, 27], [-40, 48, 24]],
    minZ: 24, maxAbsX: 54, maxZ: 99,
    grunt: [7, 13],
    gruntR: 34,
  },
  sense: { front: 21, any: 11, cone: 1.7, ignore: 9 },
  warn: { len: 2.9, engageR: 16, watchOut: 32, watchT: 3, engageWatch: 12.5 },
  fight: { near: 3.0, trot: 3.4, walk: 1.9, turn: 2.5, cd: [0.45, 1.0], leaveR: 46, leaveT: 6, rageTell: 0.75, rageSpeed: 1.2, beat: 1.6, beatRate: 3.2, beatLetGo: 0.35 },
  swipe: { tell: 0.65, len: [0.42, 0.46, 0.62], hitAt: [0.15, 0.17, 0.32], range: 3.7, arc: 1.2, dmg: [16, 18, 22], step: [0.8, 0.6, 0.5], rec: 1.1 },
  slam: { tell: 1.1, lockAt: 0.55, crash: 0.24, ahead: 2.7, lunge: 1.0, r: 2.4, shakeR: 6, dmg: 30, rec: 1.6 },
  charge: { tell: 1.0, speed: 12, accel: 30, steerT: 0.25, steer: 1.2, max: 22, maxT: 2.3, hitR: 1.5, nose: 1.6, dmg: 30, past: 3, skid: 0.8, rec: 1.5, tree: 2.2, shakeR: 14 },
  grab: { tell: 0.5, rageTell: 0.4, lunge: 0.3, step: 1.4, reach: 2.0, front: 3.0, cone: 0.7, bites: [0.5, 1.1], bite: 9, toss: 1.7, tossDmg: 16, miss: 1.6, hold: 1.75 },
  stagger: 1.2, rage: 1.7, escape: 1.0,
  hit: { back: 0.8 },
  bar: 40, camR: 26, objR: 40, lockR: 30,
  lens: { pad: 0.5, top: 3.6 },
  signs: {
    trail: [[7, 45.5], [13, 50], [19, 54.5], [25, 58.5], [30.5, 62]], step: 1.7, printF: 0.62, printH: 0.8,
    carcass: [34.5, 64.5, 2.3],
    claws: [[38, 70], [45, 80], [31, 86], [47, 57]], clawH: [1.85, 3.05], clawView: [20, 62],
    seeR: { trail: 3.2, claw: 4.5, carcass: 5.5 }, lineT: 7,
  },
  drop: { r: [2.4, 3.2], spread: 0.55 },
};
export const ONI_ICONS = {
  oniClaw: '<svg viewBox="0 0 40 40"><path d="M9 7 Q31 9 33 34 Q27 21 12 16 Z" fill="#d8ccb0" stroke="#2a2218" stroke-width="2"/><path d="M12 9 Q27 13 30 27" fill="none" stroke="#8a7a5c" stroke-width="1.4"/><path d="M7 12 Q10 6 15 8" fill="none" stroke="#3a332c" stroke-width="3"/></svg>',
  oniFur: '<svg viewBox="0 0 40 40"><path d="M5 26 Q9 9 21 10 Q33 9 35 24 Q30 33 20 31 Q9 34 5 26 Z" fill="#3a332c" stroke="#120e0a" stroke-width="2"/><path d="M10 15 L12 27 M15 12 L16 29 M21 11 L21 30 M26 12 L25 29 M31 16 L29 27" stroke="#8d877d" stroke-width="1.3" fill="none"/><path d="M8 24 L5 28 M34 22 L37 26" stroke="#5a5048" stroke-width="1.6"/></svg>',
  oldArrowhead: '<svg viewBox="0 0 40 40"><path d="M20 4 L28 17 L22 18 L22 22 L18 22 L18 18 L12 17 Z" fill="#5a5048" stroke="#1c1712" stroke-width="2"/><path d="M19 22 L19 33 L21 35 L21 22" fill="#6b4e33" stroke="#1c1712" stroke-width="1.5"/><path d="M17 25 L23 25 M17 28 L23 28" stroke="#9a8a6a" stroke-width="1.2"/><path d="M20 6 L25 15" stroke="#8a8072" stroke-width="1"/></svg>',
};
export const hidden220 = (id) => !ONI220.on && (id === 'gou' || Object.hasOwn(ONI_ITEMS, id));
