const qs = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const WEDGE299 = { on: !qs || qs.get('wedge299') !== '0', body: 0.38, wait: 0.22, still: 0.5, touch: 0.16, gap: 0.05, turn: Math.cos(0.9), most: 4, rest: 1, n: 0, gave: 0 };
export const wedgeState299 = () => ({ x: NaN, z: NaN, t: 0, run: 0, rest: 0, b: null, side: 0, ori: 1, wx: 0, wz: 0, flips: 0 });
const drop = (S, rest) => { S.b = null; S.run = 0; S.t = 0; S.flips = 0; if (rest) { S.rest = rest; WEDGE299.gave++; } return 0; };
const NEED = [0, 0], BODY = [null, null];
function choose(S, x, z, y, wx, wz, cols, only) {
  const W = WEDGE299;
  let touch = 0, edge = 0;
  NEED[0] = NEED[1] = -1e9; BODY[0] = BODY[1] = null;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i], ex = c.x - x, ez = c.z - z, R = c.r + W.body, far = R + W.touch;
    if (!(ex * ex + ez * ez < far * far) || (c.top !== undefined && c.top < y + 0.35)) continue;
    touch++;
    if (c.thorn294 || c.edge294) edge++;
    const l = -ex * wz + ez * wx;
    if (l + R > NEED[0]) { NEED[0] = l + R; BODY[0] = c; }
    if (R - l > NEED[1]) { NEED[1] = R - l; BODY[1] = c; }
  }
  if (touch < 2 || edge > 1) return false;
  const k = only ? (only > 0 ? 0 : 1) : NEED[0] <= NEED[1] ? 0 : 1, c = BODY[k];
  S.b = c; S.side = k ? -1 : 1; S.run = 0; S.t = 0; S.wx = wx; S.wz = wz;
  const ux = x - c.x, uz = z - c.z;
  S.ori = (-uz * -wz + ux * wx) * S.side >= 0 ? 1 : -1;
  return true;
}
export function unwedge299(S, dt, pos, mx, my, yaw, free, cols) {
  const W = WEDGE299;
  if (!W.on || !(dt > 0) || !pos || !cols) return 0;
  const vx = pos.x - S.x, vz = pos.z - S.z, v = Math.sqrt(vx * vx + vz * vz) / dt, L = Math.sqrt(mx * mx + my * my);
  S.x = pos.x; S.z = pos.z;
  S.rest = Math.max(0, S.rest - dt);
  if (!free || !(L > 0.3) || !(v === v)) return drop(S, 0);
  const s = Math.sin(yaw), c = Math.cos(yaw), wx = (c * mx - s * my) / L, wz = (-s * mx - c * my) / L;
  S.t = v < W.still ? S.t + dt : 0;
  if (!S.b) {
    if (S.t < W.wait || S.rest > 0 || !choose(S, pos.x, pos.z, pos.y, wx, wz, cols, 0)) return 0;
    W.n++;
  } else {
    S.run += dt;
    if (wx * S.wx + wz * S.wz < W.turn) return drop(S, 0);
    if (S.run > W.most) return drop(S, W.rest);
    if (S.t >= W.wait) {
      if (S.flips++ || !choose(S, pos.x, pos.z, pos.y, wx, wz, cols, -S.side)) return drop(S, W.rest);
      S.flips = 1;
    }
  }
  const b = S.b, R = b.r + W.body, ex = b.x - pos.x, ez = b.z - pos.z, l = (-ex * wz + ez * wx) * S.side;
  if (l + R < 0.03 || ex * wx + ez * wz < -R * 0.5) return drop(S, 0);
  const d = Math.sqrt(ex * ex + ez * ez) || 1, ux = -ex / d, uz = -ez / d, k = Math.max(-0.4, Math.min(0.4, (R + W.gap - d) * 3));
  const dx = -uz * S.ori + ux * k, dz = ux * S.ori + uz * k;
  return Math.atan2(wz * dx - wx * dz, wx * dx + wz * dz);
}
export function turnKeys299(m, a) {
  if (!a) return m;
  const c = Math.cos(a), s = Math.sin(a), x = m.x, y = m.y;
  m.x = x * c - y * s; m.y = x * s + y * c;
  return m;
}
