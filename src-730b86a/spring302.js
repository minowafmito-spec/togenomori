const Q = typeof location !== 'undefined' ? location.search : '';
export const SPRING302 = {
  on: !/[?&]spring302=0\b/.test(Q),
  x: 220, z: -330,
  y: -3.53,
  r: 17,
  lobes: [[2, 0.15, 0.6], [3, 0.1, 2.1], [5, 0.045, 0.9]],
  drink: { reach: 1.5, depth: 0.08, stand: 0.45, dur: 2.5, sips: [0.8, 1.6], cool: 150 },
  shade: { far: 46, step: 1.1, eye: 1.2, ebb: 2.5, every: 0.25 },
  wet: 0.12,
};
export function poolK302(a) {
  if (!SPRING302.on) return 1;
  let k = 1;
  for (const [n, amp, ph] of SPRING302.lobes) k += amp * Math.sin(n * a + ph);
  return k;
}
export function springDepth302(x, z, g) {
  const T = SPRING302;
  if (!T.on) return 0;
  const dx = x - T.x, dz = z - T.z;
  if (!(dx * dx + dz * dz < T.r * T.r)) return 0;
  const d = T.y - g;
  return d > 0 ? d : 0;
}
export function drinkAt302(h, x, z, out = {}) {
  const T = SPRING302, D = T.drink;
  if (!T.on || !((x - T.x) ** 2 + (z - T.z) ** 2 < (T.r + D.reach) ** 2)) return null;
  if (springDepth302(x, z, h(x, z)) > D.stand) return null;
  for (let r = 0.5; r <= D.reach + 1e-6; r += 0.25) {
    let bd = D.depth, bx = 0, bz = 0;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, d = springDepth302(px, pz, h(px, pz));
      if (d > bd) { bd = d; bx = px; bz = pz; }
    }
    if (bd > D.depth) { out.x = bx; out.z = bz; out.d = r; return out; }
  }
  return null;
}
export function shade302(h, x, y, z, sx, sy, sz) {
  const T = SPRING302, S = T.shade;
  if (!T.on) return false;
  const l = Math.hypot(sx, sz);
  if (!Number.isFinite(x + y + z + l + sy) || !(sy > 0.02)) return false;
  if (!(l > 1e-3)) return false;
  const ux = sx / l, uz = sz / l, up = sy / l, y0 = y + S.eye;
  for (let d = S.step; d <= S.far; d += S.step) {
    const g = h(x + ux * d, z + uz * d);
    if (g > y0 + up * d) return true;
  }
  return false;
}
