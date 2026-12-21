import { HOUND272 } from './hound272-data.js';
const Q273 = typeof location !== 'undefined' ? location.search : '';
export const HOUND273 = {
  on: HOUND272.on && !/[?&]hound273=0\b/.test(Q273),
  file: 'hound269', oldFile: 'hound269-v1',
  tail: ['tail_01', 'tail1'],
  chain: 6,
  gait: { walkV: 0.82, runV: 1.39, sideV: 0.5, swimV: 0.62 }, gallopV: 3.35,
  cast: { more: 3, t: 3 },
  pass: { r: 0.8, t: 1.2 },
  coat: { rough: 1.0, sheen: 0.45, sheenRough: 0.5, sheenColor: 0xe9c79a, normal: 1.0, tint: 0xf2e6dc },
};
export const dogFile273 = (on = HOUND273.on) => (on ? HOUND273.file : HOUND273.oldFile);
export function boneOf273(bone, names) {
  for (const n of names) { const b = bone(n); if (b) return b; }
  return null;
}
export function tuneGait273(gait, gallop, on = HOUND273.on) {
  if (!on) return false;
  if (gait) Object.assign(gait, HOUND273.gait);
  if (gallop) gallop.v = HOUND273.gallopV;
  return true;
}
export const chainMax273 = (on = HOUND273.on) => (on ? HOUND273.chain : 4);
