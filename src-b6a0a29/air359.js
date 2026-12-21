const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const AIR359 = {
  on: !(Q && Q.get('air359') === '0'),
  core: 300, lens: 1100,
  x: [44, 62], ridge: 640,
  fog: { near: 120, day: 1500, night: 900, wet: 0.4 },
  grade: [60, 900],
  lod: [150, 400], walls: 2000,
  cover: 229,
  outer: 620,
  face: { tile: 330, near: [200, 290] }, faceLow: { tile: 150, near: [70, 112] },
  cull: { core: 300, small: 250, every: 0.35, scan: 3, big: 60, x: 78 },
  wood: { x: [16, 96], z: [-82, 130], cut: 53, from: 286, hyst: 12, high: [5, 46] },
  scrub: 96,
};
export const LIVE359 = { k: 0, mine: false };
const sstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lens359 = (x, A = AIR359) => A.core + (A.lens - A.core) * sstep(A.x[0], A.x[1], x);
export const fog359 = (day, wet, A = AIR359) => (A.fog.night + (A.fog.day - A.fog.night) * Math.min(1, Math.max(0, day))) * (1 - (1 - A.fog.wet) * Math.min(1, Math.max(0, wet)));
export function lensFrame359(camera, x, A = AIR359, S = LIVE359) {
  if (!A.on || !camera || !Number.isFinite(x)) return;
  let want = 0;
  if (x > A.x[0]) { S.mine = true; if (x < A.ridge) want = lens359(x, A); }
  else if (S.mine) { S.mine = false; want = A.core; }
  if (want && Math.abs(camera.far - want) > 0.5) { camera.far = want; camera.updateProjectionMatrix(); }
}
