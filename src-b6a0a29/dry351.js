const Q = typeof location !== 'undefined' ? location.search : '';
export const DRY351 = {
  on: !/[?&]dry351=0\b/.test(Q),
  turf: [0.47, 0.57],
  moist: 0.35, bed: 0.12, lean: 0.9,
  tuft: 0.62,
  fern: 0.17,
  stone: { cell: 5, r: 27, near: 9, per: 2.2, sink: 0.3, cap: [420, 1500], ms: 0.6, moved: 1.5, yaw: 0.2, half: 1.05 },
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const S = Math.sin;
export function pat351(x, z) {
  const a = x * 0.17 + 2.1 * S(z * 0.083 + 1.7) + 0.7 * S(z * 0.31 + 0.6), b = z * 0.19 + 1.9 * S(x * 0.071 + 4.2) + 0.6 * S(x * 0.27 + 2.9);
  const c = x * 0.52 + 1.6 * S(z * 0.41 + 2.2), d = z * 0.47 + 1.7 * S(x * 0.37 + 0.3);
  const e = x * 1.9 + 1.3 * S(z * 1.3 + 0.9), f = z * 1.7 + 1.4 * S(x * 1.1 + 5.1);
  return 0.5 + 0.25 * S(a) * S(b) + 0.16 * S(c) * S(d) + 0.09 * S(e) * S(f);
}
export function turf351(x, z, moist, bed, ny) {
  const T = DRY351;
  return sstep(T.turf[0], T.turf[1], pat351(x, z) + T.moist * (moist - 0.3) - T.bed * bed - T.lean * (1 - ny));
}
export const heap351 = (x, z) => 0.22 + 1.5 * sstep(0.44, 0.64, pat351(z * 2.1 + 40, x * 2.1 - 17));
const f = (v) => Number(v).toFixed(4);
export const TURF351_GL = `
float pat351(vec2 p) {
  float a = p.x * 0.17 + 2.1 * sin(p.y * 0.083 + 1.7) + 0.7 * sin(p.y * 0.31 + 0.6), b = p.y * 0.19 + 1.9 * sin(p.x * 0.071 + 4.2) + 0.6 * sin(p.x * 0.27 + 2.9);
  float c = p.x * 0.52 + 1.6 * sin(p.y * 0.41 + 2.2), d = p.y * 0.47 + 1.7 * sin(p.x * 0.37 + 0.3);
  float e = p.x * 1.9 + 1.3 * sin(p.y * 1.3 + 0.9), f = p.y * 1.7 + 1.4 * sin(p.x * 1.1 + 5.1);
  return 0.5 + 0.25 * sin(a) * sin(b) + 0.16 * sin(c) * sin(d) + 0.09 * sin(e) * sin(f);
}
float turf351(vec2 p, float moist, float bed, float ny) {
  return smoothstep(${f(DRY351.turf[0])}, ${f(DRY351.turf[1])}, pat351(p) + ${f(DRY351.moist)} * (moist - 0.3) - ${f(DRY351.bed)} * bed - ${f(DRY351.lean)} * (1.0 - ny));
}
// the blocks of a level rock: long joints about 2 m apart, each row cut across at places of its own.
// x: m to the nearest joint, yzw: the block's own numbers
vec4 slab351(vec2 q) {
  float u = q.x / 2.1, r = floor(u), fu = u - r, L = 1.4 + 2.0 * h281(vec2(r, 3.7)), v = (q.y + 9.0 * h281(vec2(r, 8.1))) / L, k = floor(v), fv = v - k;
  return vec4(min(min(fu, 1.0 - fu) * 2.1, min(fv, 1.0 - fv) * L), h281(vec2(r, k) + 1.3), h281(vec2(r, k) + 5.9), h281(vec2(r, k) + 11.1));
}`;
export function stone351(s, turf, out) {
  const rock = sstep(0.25, 0.6, s.rock), bed = sstep(0.12, 0.45, s.bed), scree = rock * bed, bare = rock * (1 - bed), shore = bed * (1 - rock);
  const rim = turf > 0.04 && turf < 0.97 ? 1 : 0.28;
  const t = clamp(scree * (0.75 - 0.4 * turf) + bare * 0.42 * rim * (1 - 0.5 * turf) + shore * 0.8 + 0.05 * s.trail, 0, 1);
  out[0] = t * (1 - sstep(0.55, 0.95, s.beach * (1 - bed))) * (1 - 0.7 * sstep(0.5, 0.9, s.trail));
  const k = shore / Math.max(1e-6, scree + bare + shore);
  out[1] = 0.08; out[2] = (0.36 + 0.2 * scree) * (1 - k) + 0.3 * k; out[3] = k;
  return out;
}
