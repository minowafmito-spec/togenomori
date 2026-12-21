const Q237 = typeof location !== 'undefined' ? location.search : '';
export const WILD237 = {
  on: !/[?&]wild237=0\b/.test(Q237),
};
export const KAWASEMI237 = {
  twigY: 0.05, twigSat: 0.62, twigMax: 190, twigEnd: 0.06,
  twigBack: -0.105, twigTopY: 0.03, rTwig: 0.0075, rBank: 0.026, bury: 0.06, bankMax: 2.2, bankOver: 0.06, sag: 0.05,
  shoulder: [0.028, 0.118, 0.012], span: 0.12, chord: 0.075, flapHz: 23, up: 1.25, down: -0.55, lag: 2.1, alpha: [0.45, 0.85],
  dip: 0.09, dipHz: 1.3, fold: 0.12,
  pulse: 0.04,
};
export const OTTER_HOMES237 = [[2.75, 1.6], [-2.2, -1.2]];
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function twigTexel237(r, g, b, T = KAWASEMI237, z = 0) {
  const R = fin(r), B = fin(b);
  if (!(R > 8) || B > R || (R > T.twigMax && Math.abs(fin(z)) < T.twigEnd)) return false;
  return (R - B) / R < T.twigSat;
}
export function stem237(x, y, z, face, ground, W, T = KAWASEMI237, out = {}) {
  if (!Number.isFinite(x + y + z + face) || typeof ground !== 'function') return null;
  const sx = -Math.sin(face), sz = -Math.cos(face);
  const ax = x + sx * -T.twigBack, az = z + sz * -T.twigBack, ay = y + T.twigTopY;
  const w = Number.isFinite(W) ? W : -Infinity;
  let back = 0.3, g = fin(ground(ax + sx * back, az + sz * back), NaN);
  for (let k = 0; k < 24 && back < T.bankMax && !(g > w + T.bankOver); k++) {
    back += 0.1;
    g = fin(ground(ax + sx * back, az + sz * back), NaN);
  }
  if (!Number.isFinite(g)) return null;
  const by = Math.min(g - T.bury, ay - 0.05);
  out.ax = ax; out.ay = ay; out.az = az;
  out.bx = ax + sx * back; out.by = by; out.bz = az + sz * back;
  out.len = Math.hypot(out.bx - ax, by - ay, out.bz - az);
  return out;
}
export function dip237(t, T = KAWASEMI237) {
  return T.dip * Math.sin(fin(t) * Math.PI * 2 * T.dipHz);
}
export function flap237(p, T = KAWASEMI237, out = [0, 0]) {
  const mid = (T.up + T.down) / 2, amp = (T.up - T.down) / 2, q = fin(p);
  out[0] = mid + amp * Math.sin(q);
  out[1] = mid + amp * Math.sin(q - T.lag);
  return out;
}
