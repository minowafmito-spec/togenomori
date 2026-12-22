const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const PERF252 = {
  on: !/[?&]perf252=0\b/.test(Q),
  glb: false,
  file: 'assets/models/perf252.glb',
  suffix: ['', 'Mid', 'Far'],
  budget: [15000, 6000, 2000],
  d: [40, 90],
  dLow: [30, 60],
  hyst: 3,
  move: 1,
  margin: 2,
};
export function level252(dist, cur, D = PERF252.d, h = PERF252.hyst) {
  const lo = D[0] > 0 ? 0 : 1, hh = fin(h) && h > 0 ? h : 0;
  if (!fin(dist)) return cur >= lo && cur <= 2 ? cur : 2;
  if (!(cur >= lo && cur <= 2)) return dist < D[0] ? 0 : dist < D[1] ? 1 : 2;
  let l = cur;
  while (l < 2 && dist > D[l] + hh) l++;
  while (l > lo && dist < D[l - 1] - hh) l--;
  return l;
}
export function dist252(x, y, z, px, pz, y0, y1) {
  const dy = y < y0 ? y0 - y : y > y1 ? y - y1 : 0;
  const d = Math.hypot(x - px, z - pz, dy);
  return fin(d) ? d : Infinity;
}
export function moved252(x, y, z, lx, ly, lz, move = PERF252.move) {
  const d = Math.hypot(x - lx, y - ly, z - lz);
  return !fin(d) || d >= move;
}
export function saved252(n, tris) {
  let s = 0;
  for (let l = 0; l < 3; l++) s += (n[l] || 0) * Math.max(0, (tris[0] || 0) - (tris[l] || 0));
  return s;
}
