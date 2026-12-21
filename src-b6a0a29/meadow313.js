export const MEADOW313 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('meadow313') === '0'),
  trees: { Pine: 1, Birch: 1, Broadleaf: 1, Sapling: 0.6, DeadSnag: 0.7, GiantLog: 1, FallenLog: 0.8 },
  ring: [0.7, 2.9], n: [2, 8],
  mates: [1, 4], near: [0.6, 1.9],
  alone: 0.34, lone: 0.45,
  damp: 0.36,
  turf: 0.22,
  reach: [24, 84], cap: { near: 260, far: 1500 },
  stand: { kind: 'tuft', per: 13, cap: 8000, scale: [1.7, 2.7], h: [1.8, 2.9], sink: 0.15, from: 0.48, full: 0.64, damp: 0.3 },
};
const f313 = (x, z, k) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };
export const hash313 = f313;
const cell = (x, z, f, k) => { const X = x * f, Z = z * f, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (f313(i, j, k) * (1 - a) + f313(i + 1, j, k) * a) * (1 - b) + (f313(i, j + 1, k) * (1 - a) + f313(i + 1, j + 1, k) * a) * b; };
export function patch313(x, z) { const v = 0.6 * cell(x, z, 1 / 23, 1) + 0.28 * cell(x, z, 1 / 9, 2) + 0.12 * cell(x, z, 1 / 3.1, 3); return Math.max(0, Math.min(1, (v - 0.22) / 0.56)); }
export const skip313 = (kind, x, z) => MEADOW313.on && (kind === 'Fern' || kind === 'Undergrowth' || kind === 'tussock') && patch313(x, z) < MEADOW313.alone && f313(x, z, 5) < MEADOW313.lone;
export function thicket313(kind, x, z, scale, moist, turf, out) {
  const T = MEADOW313; out.length = 0; if (!T.on || moist < T.damp) return out;
  const tree = T.trees[kind], p = patch313(x, z), wet = Math.min(1, (moist - T.damp) / 0.4); let n, r0, r1;
  if (tree) { n = Math.round((T.n[0] + (T.n[1] - T.n[0]) * p * (0.4 + 0.6 * wet)) * tree); [r0, r1] = T.ring; } else if ((kind === 'Fern' || kind === 'Undergrowth') && p >= T.alone) { n = Math.round(T.mates[0] + (T.mates[1] - T.mates[0]) * p * wet); [r0, r1] = T.near; } else return out;
  const a0 = f313(x, z, 7) * 6.283;
  for (let i = 0; i < n; i++) {
    const a = a0 + (f313(x, z, 11 + i) - 0.5) * 4.2, r = r0 + (r1 - r0) * Math.sqrt(f313(z, x, 23 + i)), px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, h = f313(px, pz, 3);
    if (!(turf(px, pz) >= T.turf)) continue;
    const k = moist > 0.5 ? (h < 0.68 ? 'Fern' : 'Undergrowth') : h < 0.25 ? 'Fern' : 'Undergrowth';
    out.push([k, px, pz, h * 6.283, (k === 'Fern' ? 0.62 : 0.5) + 0.62 * f313(pz, px, 9)]);
  }
  return out;
}
