const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const SIGHT299 = {
  on: !/[?&]sight299=0\b/.test(Q),
  step: 0.3, pad: 0.12, over: 0.5, lift: 0.7, min: 1.0, ride: 3.4,
  steep: 0.1,
  pull: 8,
  eye: -0.35,
  rate: 6,
  n: { near: 0 },
};
export function sight299(h, px, py, pz, dx, dz, len, rise, out, down = Infinity, min = SIGHT299.min) {
  const T = SIGHT299;
  out.s = len; out.lift = 0;
  if (!T.on || !(len > min) || !fin(px + py + pz + dx + dz + rise)) return out;
  const eye = py + T.eye, n = Math.ceil(len / T.step), st = len / n;
  let top = -1e9, bs = min, bl = 0;
  for (let i = 1; i <= n; i++) {
    const s = i * st, g = h(px + dx * s, pz + dz * s);
    if (!fin(g)) return out;
    const line = py + 0.3 + rise * s, y = Math.max(line, g + T.over), up = Math.max(eye + s * top, i > 1 ? eye + (g + T.pad - eye) * i / (i - 1) : -1e9) - y;
    if (s >= min && up <= T.lift && (y <= line + 0.02 || y - py - 0.2 <= down * s)) { bs = s; bl = Math.max(0, up); }
    const t = (g + T.pad - eye) / s;
    if (t > top) top = t;
  }
  out.s = bs; out.lift = bl;
  return out;
}
export function hidden299(h, ax, ay, az, bx, by, bz, step = 0.1) {
  const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / step));
  for (let i = 1; i < n; i++) { const k = i / n; if (h(ax + (bx - ax) * k, az + (bz - az) * k) > ay + (by - ay) * k) return true; }
  return false;
}
