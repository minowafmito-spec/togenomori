const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const WEAPON220 = {
  on: Q && Q.get('weapon220') === '0' ? 0 : 1,
  file: 'weapons220',
  ids: Object.freeze(['sei', 'hayase', 'blaze', 'gouka', 'shizumi']),
  models: Object.freeze({
    SeiBlade: Object.freeze({ tip: 0.98, base: 0.18, fang: false, steel: true, tint: 0x8ea8c8 }),
    HayaseBlade: Object.freeze({ tip: 0.98, base: 0.19, fang: false, steel: true, tint: 0xb4c4d6 }),
    HomuraBlade: Object.freeze({ tip: 1.42, base: 0.4, fang: true, steel: false, char: false }),
    GoukaBlade: Object.freeze({ tip: 1.42, base: 0.31, fang: true, steel: false, char: true }),
    ShizumiBlade: Object.freeze({ tip: 0.98, base: 0.2, fang: false, steel: true, tint: 0x56665c }),
  }),
};
export function bladeModel(w, assets) {
  if (!w) return { file: 'weapons', name: 'HunterBlade', inFile: false };
  if (!w.file) return { file: 'weapons', name: w.model, inFile: false };
  const off = w.file === WEAPON220.file && !WEAPON220.on;
  const g = !off && assets ? assets[w.file] : null;
  if (g && g.getObjectByName(w.model)) return { file: w.file, name: w.model, inFile: true };
  return { file: 'weapons', name: w.stand || 'HunterBlade', inFile: false };
}
export const EDGE221 = {
  on: Q && Q.get('edge221') === '0' ? 0 : 1,
  ang: (105 * Math.PI) / 180,
  sweep: (112 * Math.PI) / 180,
  rate: 45,
};
export function edgeAngle221(prims, yMin = 0) {
  let ex = 0, ez = 0, ea = 0, bx = 0, bz = 0, ba = 0;
  for (const p of prims || []) {
    const P = p.pos, I = p.idx, n = I ? I.length : P.length / 3;
    for (let k = 0; k + 2 < n; k += 3) {
      const a = (I ? I[k] : k) * 3, b = (I ? I[k + 1] : k + 1) * 3, c = (I ? I[k + 2] : k + 2) * 3;
      const cy = (P[a + 1] + P[b + 1] + P[c + 1]) / 3;
      if (!(cy >= yMin)) continue;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
      const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
      if (!(ar > 0)) continue;
      const cx = (P[a] + P[b] + P[c]) / 3, cz = (P[a + 2] + P[b + 2] + P[c + 2]) / 3;
      if (p.edge) { ex += cx * ar; ez += cz * ar; ea += ar; } else { bx += cx * ar; bz += cz * ar; ba += ar; }
    }
  }
  if (!(ea > 0) || !(ba > 0)) return NaN;
  const dx = ex / ea - bx / ba, dz = ez / ea - bz / ba;
  return Math.hypot(dx, dz) > 1e-5 ? Math.atan2(dz, dx) : NaN;
}
export function edgeRoll221(a0, on = EDGE221.on, flip = false) {
  if (!on || !Number.isFinite(a0)) return flip ? Math.PI : 0;
  const r = a0 - EDGE221.ang;
  return Math.atan2(Math.sin(r), Math.cos(r));
}
export function edgeLead221(ex, ey, ez, vx, vy, vz, ax, ay, az) {
  const al = Math.hypot(ax, ay, az);
  if (!(al > 1e-9)) return 0;
  ax /= al; ay /= al; az /= al;
  const ed = ex * ax + ey * ay + ez * az, vd = vx * ax + vy * ay + vz * az;
  ex -= ax * ed; ey -= ay * ed; ez -= az * ed;
  vx -= ax * vd; vy -= ay * vd; vz -= az * vd;
  const l = Math.hypot(ex, ey, ez) * Math.hypot(vx, vy, vz);
  const c = l > 1e-12 ? (ex * vx + ey * vy + ez * vz) / l : 0;
  return Number.isFinite(c) ? c : 0;
}
