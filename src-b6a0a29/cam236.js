const Q = typeof location !== 'undefined' ? location.search : '';
export const CAM236 = {
  on: !/[?&]cam236=0\b/.test(Q),
  pad: 0.22, margin: 0.12, outMax: 2.5, minD: 1.0, upRate: 5, risePad: 0.12, near: 0.45,
  rise: [[0.5, 1.5], [0, 1.6], [-0.5, 1.5], [0.4, 1.0], [-0.4, 1.0]],
  fillR: 1.35,
  fill: [[-15.05, 121.4], [-15.3, 122.4], [-15.3, 123.4], [-15.3, 124.4], [-15.35, 125.4], [-15.4, 126.4], [-15.45, 127.4], [-15.5, 128.4],
    [-15.55, 129.4], [-15.6, 130.4], [-15.65, 131.4], [-15.7, 132.4], [-15.8, 133.4], [-15.9, 134.3]],
  woodBins: 6, woodMin: 0.5, woodK: 1.5, woodMax: 1.8, woodPad: 0.25, woodNames: ['Area228 Deadfall', 'Area228 Log', 'Area229 Deadfall', 'Area229 Log'],
};
const fin = (v) => Number.isFinite(v);
export function sphereSeg236(ox, oy, oz, ex, ey, ez, cx, cy, cz, r) {
  if (!fin(ox + oy + oz + ex + ey + ez + cx + cy + cz + r) || !(r > 0)) return 1;
  const fx = ox - cx, fy = oy - cy, fz = oz - cz;
  const a = ex * ex + ey * ey + ez * ez;
  if (!(a > 1e-10)) return 1;
  const c = fx * fx + fy * fy + fz * fz - r * r;
  if (c <= 0) return 1;
  const b = fx * ex + fy * ey + fz * ez;
  const disc = b * b - a * c;
  if (disc <= 0) return 1;
  const t = (-b - Math.sqrt(disc)) / a;
  return t > 0 && t < 1 ? t : 1;
}
export function spheresSeg236(ox, oy, oz, ex, ey, ez, list, n, pad) {
  let best = 1;
  if (!list) return best;
  for (let i = 0, k = 0; i < n; i++, k += 4) {
    const t = sphereSeg236(ox, oy, oz, ex, ey, ez, list[k], list[k + 1], list[k + 2], list[k + 3] + pad);
    if (t < best) best = t;
  }
  return best;
}
export function ease236(s, goal, L, dt) {
  if (!s) return 1;
  if (!fin(s.f)) s.f = 1;
  const g = fin(goal) ? Math.max(0, Math.min(1, goal)) : 1;
  if (g <= s.f) s.f = g;
  else {
    const step = fin(dt) && dt > 0 && fin(L) && L > 1e-3 ? CAM236.outMax * Math.min(dt, 0.1) / L : 1;
    s.f = Math.min(g, s.f + step);
  }
  if (!fin(s.f)) s.f = 1;
  return s.f;
}
export function logSpheres236(xs, ys, zs, n, out) {
  const W = CAM236;
  if (!(n > 8)) return 0;
  let mx = 0, mz = 0;
  for (let i = 0; i < n; i++) { mx += xs[i]; mz += zs[i]; }
  mx /= n; mz /= n;
  let sxx = 0, sxz = 0, szz = 0;
  for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dz = zs[i] - mz; sxx += dx * dx; sxz += dx * dz; szz += dz * dz; }
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz), ax = Math.cos(ang), az = Math.sin(ang);
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < n; i++) { const u = (xs[i] - mx) * ax + (zs[i] - mz) * az; if (u < lo) lo = u; if (u > hi) hi = u; }
  if (!(hi > lo)) return 0;
  const B = W.woodBins, w = (hi - lo) / B;
  let added = 0;
  for (let b = 0; b < B; b++) {
    let cx = 0, cy = 0, cz = 0, c = 0;
    for (let i = 0; i < n; i++) {
      const u = (xs[i] - mx) * ax + (zs[i] - mz) * az;
      if (Math.min(B - 1, Math.floor((u - lo) / w)) !== b) continue;
      cx += xs[i]; cy += ys[i]; cz += zs[i]; c++;
    }
    if (c < 4) continue;
    cx /= c; cy /= c; cz /= c;
    let s2 = 0;
    for (let i = 0; i < n; i++) {
      const u = (xs[i] - mx) * ax + (zs[i] - mz) * az;
      if (Math.min(B - 1, Math.floor((u - lo) / w)) !== b) continue;
      const dx = xs[i] - cx, dy = ys[i] - cy, dz = zs[i] - cz, along = dx * ax + dz * az;
      s2 += dx * dx + dy * dy + dz * dz - along * along;
    }
    const r = Math.min(W.woodMax, Math.sqrt(s2 / c) * W.woodK);
    if (!(r > W.woodMin) || !fin(cx + cy + cz + r)) continue;
    out.push(cx, cy, cz, r);
    added++;
  }
  return added;
}
