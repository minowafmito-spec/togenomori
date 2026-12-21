import { HOUND271 } from './hound271-data.js';
const Q272 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const HOUND272 = {
  on: HOUND271.on && !/[?&]hound272=0\b/.test(Q272),
  spineP: 0.45,
  turn: { turnMin: 0.1, vMax: 0.4, slip: 0.07, overlap: 0.55 },
  sight: { pad: 0.25, near: 1.0 },
  thin: 0.2,
  coat: { rough: 0.78, sheen: 0.7, sheenRough: 0.45, sheenColor: 0xf3e6cf, size: 512, strength: 2.2, normal: 0.7 },
};
export function drops272(bayed, fang, rand = Math.random) {
  if (bayed) return ['hide', 'tusk', 'tusk', 'spine'];
  if (!fang) return ['hide', 'tusk', 'tusk', 'spine'];
  const ids = ['hide', 'tusk'];
  if (fin(rand(), 1) < HOUND272.spineP) ids.push('spine');
  return ids;
}
export const killInfo272 = (bayed) => ({ hound269: !!bayed, hound272: true });
export const pivot272 = (turn, v) => HOUND272.on && fin(turn) > HOUND272.turn.turnMin && fin(v, 9) < HOUND272.turn.vMax;
export function onLine272(cx, cz, px, pz, x, z, r) {
  const S = HOUND272.sight, dx = px - cx, dz = pz - cz, len = Math.hypot(dx, dz);
  if (!(len > 1e-3)) return false;
  const along = ((x - cx) * dx + (z - cz) * dz) / len;
  if (along < S.near || along > len - fin(r) * 0.5) return false;
  const off = Math.abs((x - cx) * dz - (z - cz) * dx) / len;
  return off < fin(r) + S.pad;
}
