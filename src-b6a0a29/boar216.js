const BOAR216_Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const BOAR216 = {
  on: !(BOAR216_Q && BOAR216_Q.get('boar216') === '0'),
  after: 2,
  near: 2.0,
  lane: 0.3,
  clearBy: 0.9,
  trot: 3.4,
  ring: 1.6,
  lead: 0.85,
  turn: 3.2,
  flip: 6,
  snort: [1.6, 2.8],
  check: 0.1,
  n: { circles: 0, cleared: 0, flips: 0 },
};
export function newMemory216() {
  return { n: 0, x: 0, z: 0, c: null, circ: false, dir: 1, t: 0, ck: 0, snT: 0, clear: true, crashes: 0, circles: 0 };
}
export function laneBlock216(bx, bz, hx, hz, cols, lane = BOAR216.lane) {
  const dx = hx - bx, dz = hz - bz, len2 = dx * dx + dz * dz;
  if (!cols || !(len2 > 1e-6)) return null;
  let best = null, bestU = Infinity;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    const u = ((c.x - bx) * dx + (c.z - bz) * dz) / len2;
    if (!(u > 0) || u >= bestU) continue;
    const uc = Math.min(1, u), px = bx + dx * uc - c.x, pz = bz + dz * uc - c.z, rr = c.r + lane;
    if (px * px + pz * pz < rr * rr) { best = c; bestU = u; }
  }
  return best;
}
export function crash216(M, nx, nz, cols) {
  if (!M || !Number.isFinite(nx + nz)) return;
  let hit = null, hd = Infinity;
  for (let i = 0; i < (cols ? cols.length : 0); i++) {
    const c = cols[i], d = Math.hypot(c.x - nx, c.z - nz) - c.r;
    if (d < hd) { hd = d; hit = c; }
  }
  const same = M.n > 0 && Math.hypot(nx - M.x, nz - M.z) < BOAR216.near;
  M.n = same ? Math.min(99, M.n + 1) : 1; M.x = nx; M.z = nz; M.c = hit; M.crashes++;
}
export function inLane216(bx, bz, hx, hz, c, lane) {
  const dx = hx - bx, dz = hz - bz, len2 = dx * dx + dz * dz;
  if (!c || !(len2 > 1e-6)) return false;
  const u = ((c.x - bx) * dx + (c.z - bz) * dz) / len2;
  if (!(u > 0)) return false;
  const uc = Math.min(1, u), px = bx + dx * uc - c.x, pz = bz + dz * uc - c.z, rr = c.r + lane;
  return px * px + pz * pz < rr * rr;
}
export function mustCircle216(M, bx, bz, hx, hz, going = false) {
  if (!BOAR216.on || !M || M.n < BOAR216.after || !M.c) return false;
  const c = M.c, P = BOAR216;
  const lane = going ? Math.max(P.lane, Math.min(P.lane + P.clearBy, Math.hypot(hx - c.x, hz - c.z) - c.r - 0.1)) : P.lane;
  return inLane216(bx, bz, hx, hz, c, Number.isFinite(lane) ? lane : P.lane);
}
export function circleAim216(bx, bz, c, dir, body, out) {
  const aB = Math.atan2(bx - c.x, bz - c.z), R = c.r + body + BOAR216.ring, a = aB + dir * BOAR216.lead;
  const wx = c.x + Math.sin(a) * R, wz = c.z + Math.cos(a) * R;
  out.want = Math.atan2(wx - bx, wz - bz); out.d = Math.hypot(wx - bx, wz - bz);
  return out;
}
export function circleDir216(bx, bz, hx, hz, c) {
  const aB = Math.atan2(bx - c.x, bz - c.z), aH = Math.atan2(hx - c.x, hz - c.z);
  return Math.atan2(Math.sin(aH - aB), Math.cos(aH - aB)) >= 0 ? 1 : -1;
}
