const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const STEADY299 = {
  on: !/[?&]steady299=0\b/.test(Q),
  pitch: [-0.12, 1.15],
  tilt: 0.21,
  ease: 3, max: 0.45, far: 0.4,
  n: { held: 0, worstYaw: 0, lens: 0 },
};
export function state299() { return { yaw: NaN, pitch: NaN }; }
export function keep299(S, cam) {
  if (fin(cam.yaw)) S.yaw = cam.yaw;
  if (fin(cam.pitch)) S.pitch = cam.pitch;
}
export function hold299(S, cam) {
  if (!STEADY299.on || !fin(S.yaw) || !fin(S.pitch)) return false;
  const d = fin(cam.yaw) ? Math.abs(cam.yaw - S.yaw) : 1, p = fin(cam.pitch) ? Math.abs(cam.pitch - S.pitch) : 1;
  if (d < 1e-9 && p < 1e-9) return false;
  cam.yaw = S.yaw; cam.pitch = S.pitch;
  STEADY299.n.held++;
  if (d > STEADY299.n.worstYaw) STEADY299.n.worstYaw = d;
  return true;
}
export function level299(cx, cz, P, yaw, w = 1) {
  const dx = cx - P.x, dz = cz - P.z, L = Math.hypot(dx, dz);
  const is = L > 1e-6 ? Math.atan2(dx, dz) : L >= 0 ? yaw : NaN;
  if (!STEADY299.on || !fin(is) || !fin(yaw) || !(w > 1e-4)) return is;
  const d = Math.atan2(Math.sin(is - yaw), Math.cos(is - yaw)), to = yaw + d * (1 - Math.min(1, w)), r = Math.max(L, 0.35);
  P.x = cx - Math.sin(to) * r; P.z = cz - Math.cos(to) * r;
  if (w > 0.999) STEADY299.n.lens = Math.max(STEADY299.n.lens, Math.abs(d));
  return to;
}
export function tilt299(cx, cy, cz, P, tilt0, w = 1, S = null, dt = 0, hold = 0) {
  const L = Math.hypot(cx - P.x, cz - P.z), is = Math.atan2(cy - P.y, L);
  if (!STEADY299.on || !fin(is) || !fin(tilt0) || !(w > 1e-4)) return is;
  const d = is - tilt0, goal = Math.max(0, Math.abs(d) - STEADY299.tilt) * Math.sign(d) * (1 - hold);
  let over = goal;
  if (S) {
    const T = STEADY299, t = fin(dt) && dt > 0 ? Math.min(dt, 0.1) : 0, step = (goal - S.o) * (1 - Math.exp(-T.ease * t));
    const cut = !(Math.abs(cx - S.x) + Math.abs(cy - S.y) + Math.abs(cz - S.z) < 3);
    S.x = cx; S.y = cy; S.z = cz;
    if (cut || !fin(S.o)) S.o = goal; else S.o += Math.max(-T.max * t, Math.min(T.max * t, step));
    if (Math.abs(d - S.o) > T.far + hold * 9) S.o = d - (T.far + hold * 9) * Math.sign(d - S.o);
    over = S.o;
  }
  const to = Math.max(-1.45, Math.min(1.45, tilt0 + over + (d - over) * (1 - Math.min(1, w))));
  P.y = cy - Math.tan(to) * Math.max(L, 1e-3);
  return to;
}
