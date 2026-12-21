export const LAND306 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('land306') === '0'),
  beech: [[0.5, 'Broadleaf', 1.05], [0.8, 'Birch', 1.2], [1.01, 'Pine', 1.05]],
  fern: 0.5,
  tone: { 'Fern Fronds': [0.62, 0.56, 0.5] },
  far: { share: [0.88, 0.74], mesa: [0.2, 0.26, 0.34], dune: [0.33, 0.31, 0.28] },
  heart: { scale: 0.6, up: 1.12, turn: 1.9 },
};
const h306 = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
export function kind306(kind, x, z, scale, moist, out) {
  out[0] = kind; out[1] = scale;
  if (!LAND306.on) return out;
  if (kind === 'Beech') { const h = h306(x, z); for (const [k, name, sc] of LAND306.beech) if (h < k) { out[0] = name; out[1] = scale * sc; break; } }
  else if (kind === 'Fern' && moist < LAND306.fern) { out[0] = 'tussock'; out[1] = scale * (0.7 + 0.3 * h306(z, x)); }
  return out;
}
