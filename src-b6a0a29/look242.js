const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const LOOK242 = {
  on: !/[?&]look242=0\b/.test(Q),
  face: { from: 0.5, to: 0.66, z0: 110, scale: [0.137, 0.043], warp: 0.1, gain: [1.0, 0.97, 0.92], sun: 0.6, relief: [0.11, 0.07], moss: 0.5 },
  extra: { step: 1.9, gap: 1.7, gapLow: 2.6, band: 2.5, inset: 0.4, max: 150, maxLow: 50, seed: 24201 },
  lens: { step: 0.2, pad: 0.18, start: 0.7 },
  keep: { step: 2.0, inset: 0.35, r: 0.32, route: 2.2 },
  steps: { rK: 0.36, crown: 0.12, rocks: [[-3.3, 0.3, 3.4, 0.45, 0.7], [-2.6, 3.6, 3.0, 0.6, 2.4], [-2.8, -3.2, 3.0, 0.55, 4.1]] },
  endPct: 0.9,
  n: { extra: 0, cliff: 0, lensPulls: 0, hidden: 0, keep: 0, steps: 0, endTops: 0, wallCols: 0 },
};
export function terrainSeg242(ox, oy, oz, ex, ey, ez, ground, pad = LOOK242.lens.pad) {
  if (!ground || !fin(ox + oy + oz + ex + ey + ez + pad)) return 1;
  const L = Math.hypot(ex, ey, ez);
  if (!(L > 1e-3)) return 1;
  const C = LOOK242.lens, n = Math.max(2, Math.min(64, Math.ceil(L / C.step)));
  let prev = 0, under0 = true;
  for (let j = 0; j <= n; j++) {
    const f = j / n, g = ground(ox + ex * f, oz + ez * f);
    const under = fin(g) && oy + ey * f < g + pad;
    if (under0) {
      if (!under) { under0 = false; prev = f; continue; }
      if (f * L > C.start) return j === 0 ? 0 : prev;
      prev = f;
      continue;
    }
    if (!under) { prev = f; continue; }
    let a = prev, b = f;
    for (let q = 0; q < 4; q++) {
      const m = (a + b) / 2, gm = ground(ox + ex * m, oz + ez * m);
      if (fin(gm) && oy + ey * m < gm + pad) b = m; else a = m;
    }
    return a;
  }
  return 1;
}
export function drawn242(low, n, lowN, hasCollider) {
  if (!LOOK242.on || !low) return true;
  return hasCollider || n < lowN;
}
export function passMax242(full, share, low) {
  return LOOK242.on || !low ? full : full * share;
}
export function gapFree242(placed, x, z, y, gap, band = LOOK242.extra.band) {
  if (!fin(x + z + y + gap)) return false;
  for (let i = 0; i < placed.length; i++) {
    const p = placed[i];
    if (Math.abs(p.y - y) < band && Math.hypot(p.x - x, p.z - z) < gap) return false;
  }
  return true;
}
export function readout242() { return { on: LOOK242.on, n: { ...LOOK242.n } }; }
if (typeof window !== 'undefined') window.__look242 = { LOOK242, read: readout242 };
