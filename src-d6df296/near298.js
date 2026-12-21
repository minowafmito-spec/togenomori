const qs = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const NEAR298 = {
  on: !qs || qs.get('near298') !== '0',
  far: 160,
  back: [40, 110], min: 28,
  rings: [42, 54, 34, 68, 28],
  view: Math.cos(58 * Math.PI / 180),
  step: 1.2,
  off: { run: 46, t: 4.5, max: 11, hide: 120 },
  n: { trail: 0, ring: 0, none: 0, home: 0 },
};
export function seen298(hx, hz, yaw, x, z) {
  const dx = x - hx, dz = z - hz, l = Math.hypot(dx, dz);
  if (!(l > 1e-3)) return true;
  return (dx * -Math.sin(yaw) + dz * -Math.cos(yaw)) / l > NEAR298.view;
}
export function walk298(env, ax, az, bx, bz) {
  const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / NEAR298.step));
  let px = ax, pz = az;
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n;
    if (!env.step(px, pz, x, z) || (i < n && !env.ok(x, z))) return false;
    px = x; pz = z;
  }
  return true;
}
export function nearSpot298(env, T, hx, hz, yaw, out = {}) {
  const N = NEAR298;
  if (T && T.n > 1 && Math.hypot(T.xs[T.n - 1] - hx, T.zs[T.n - 1] - hz) < 12) {
    let run = 0;
    for (let i = T.n - 2; i >= 0 && run < N.back[1]; i--) {
      const ax = T.xs[i], az = T.zs[i], bx = T.xs[i + 1], bz = T.zs[i + 1];
      if (!walk298(env, ax, az, bx, bz)) break;
      run += Math.hypot(bx - ax, bz - az);
      if (run >= N.back[0] && Math.hypot(ax - hx, az - hz) >= N.min && env.ok(ax, az) && !seen298(hx, hz, yaw, ax, az)) { out.x = ax; out.z = az; out.by = 'trail'; return out; }
    }
  }
  for (const r of N.rings) {
    for (let k = 0; k < 13; k++) {
      const a = (k & 1 ? 1 : -1) * Math.ceil(k / 2) * 0.32;
      const x = hx + Math.sin(yaw + a) * r, z = hz + Math.cos(yaw + a) * r;
      if (!env.ok(x, z) || seen298(hx, hz, yaw, x, z) || !walk298(env, x, z, hx, hz)) continue;
      out.x = x; out.z = z; out.by = 'ring';
      return out;
    }
  }
  return null;
}
