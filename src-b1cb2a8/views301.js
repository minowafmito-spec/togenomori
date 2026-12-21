export const VIEW301 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('view301') === '0'),
  r: 40, step: 4,
  top: 24,
  rays: 24, to: [4, 64, 5],
  eye: 1.7, shut: 0.07,
  flat: [1.5, 0.75],
  keep: 9,
  w: { open: 12, up: 0.22, far: 0.05, gain: 1.2 },
};
const ringOf = (n) => Array.from({ length: n }, (_, k) => [Math.sin(k * 2 * Math.PI / n), Math.cos(k * 2 * Math.PI / n)]);
const RAY = ringOf(VIEW301.rays), EIGHT = ringOf(8);
export function open301(H, x, z, y = H(x, z)) {
  const V = VIEW301, e = y + V.eye;
  let n = 0;
  for (let k = 0; k < RAY.length; k++) {
    let ok = true;
    for (let d = V.to[0]; d <= V.to[1]; d += V.to[2]) if (H(x + RAY[k][0] * d, z + RAY[k][1] * d) - e > V.shut * d) { ok = false; break; }
    if (ok) n++;
  }
  return n / RAY.length;
}
const stands = (H, x, z, y) => { const F = VIEW301.flat; for (const [a, b] of EIGHT) { const v = H(x + a * F[0], z + b * F[0]); if (!(Math.abs(v - y) <= F[1])) return false; } return true; };
export function stand301(H, x, z, free, sea = -9) {
  const V = VIEW301, y0 = H(x, z), C = [];
  const score = (px, pz, y) => { const o = open301(H, px, pz, y); return [o * V.w.open + V.w.up * Math.min(12, y - y0) - V.w.far * Math.hypot(px - x, pz - z), o]; };
  const s0 = score(x, z, y0);
  for (let dz = -V.r; dz <= V.r; dz += V.step) for (let dx = -V.r; dx <= V.r; dx += V.step) {
    if (dx * dx + dz * dz > V.r * V.r) continue;
    const px = x + dx, pz = z + dz, y = H(px, pz);
    if (y > Math.max(sea + 2, y0 - 2) && free(px, pz)) C.push([px, pz, y]);
  }
  C.sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1]);
  let best = null, bs = s0[0] + V.w.gain, n = 0;
  for (const c of C) {
    let p = null;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const px = c[0] + a * 1.5, pz = c[1] + b * 1.5, y = H(px, pz); if ((!p || y > p[2]) && stands(H, px, pz, y)) p = [px, pz, y]; }
    if (!p) continue;
    if (++n > V.top) break;
    const s = score(p[0], p[1], p[2]);
    if (s[0] > bs) { bs = s[0]; best = [p[0], p[1], p[2], s[1]]; }
  }
  return best;
}
export function views301(land, sea = -9) {
  if (!VIEW301.on || !land || land.views301 != null) return 0;
  const H = (x, z) => land.heightAt(x, z), B = land.bounds, all = [...land.places, ...land.landmarks, ...land.hunts];
  let n = 0;
  for (const p of land.places) {
    if (p.kind !== 'vantage') continue;
    const free = (x, z) => {
      if (x < B.x0 + 14 || x > B.x1 - 14 || z < B.z0 + 14 || z > B.z1 - 14) return false;
      for (const o of all) if (o !== p && (o.x - x) ** 2 + (o.z - z) ** 2 < VIEW301.keep ** 2) return false;
      return !(land.waterInfo && land.waterInfo(x, z) && land.waterInfo(x, z).depth > 0);
    };
    const b = stand301(H, p.x, p.z, free, sea);
    if (!b) continue;
    const dx = b[0] - p.x, dz = b[1] - p.z;
    p.x = b[0]; p.z = b[1]; p.y = b[2];
    for (const q of p.props || []) if (Number.isFinite(q.x)) { q.x += dx; q.z += dz; if (Number.isFinite(q.y)) q.y = H(q.x, q.z); }
    n++;
  }
  land.views301 = n;
  return n;
}
