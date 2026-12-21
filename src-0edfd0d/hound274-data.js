import { HOUND273 } from './hound273-data.js';
import { nav241, navBuild241, planStart241, planTick241, follow241 } from './horse241.js';
const Q274 = typeof location !== 'undefined' ? location.search : '';
export const HOUND274 = {
  on: HOUND273.on && !/[?&]hound274=0\b/.test(Q274),
  part: { line: 1.0, near: 1.6, past: 0.8, flat: 0.12, spread: 1.3, back: 2.5, every: 0.1 },
  trample: { boar: 3.6, dog: 1.6 },
  rim: { sheen: 1.0, sheenRough: 0.32, sheenColor: 0xffe2b8, rate: 2.5 },
  home: { far: 40, t: 90, hp: 30 },
  downEar: 6,
  airAround: 2.2, airTurn: 1.25,
  fWins: ['anvil', 'field', 'story218', 'story223', 'valley', 'fish', 'sign74', 'boat248', 'mount238', 'crag245', 'limb249'],
};
export function onLine274(px, pz, ax, az, bx, bz, r, near = 0, past = 0) {
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
  if (!(L > 1e-4)) return false;
  const ux = dx / L, uz = dz / L, qx = px - ax, qz = pz - az;
  const t = qx * ux + qz * uz;
  if (t < near || t > L + past) return false;
  return Math.abs(qx * uz - qz * ux) <= r;
}
export function rim274(k, base, rim = HOUND274.rim) {
  const c = Math.max(0, Math.min(1, Number(k) || 0));
  return { sheen: base.sheen + (rim.sheen - base.sheen) * c, sheenRough: base.sheenRough + (rim.sheenRough - base.sheenRough) * c };
}
export function homeDue274(downT, dH, inCamp = false, H = HOUND274.home) {
  return Number(downT) >= H.t && (Number(dH) >= H.far || !!inCamp);
}
export function returnRoute274(x, z, goal, cols, retry = false) {
  const [gx, gz] = goal, k = Math.min(1, 48 / Math.max(1, Math.hypot(gx - x, gz - z)));
  const tx = x + (gx - x) * k, tz = z + (gz - z) * k;
  const pad = retry ? 16 : 9;
  const grid = nav241(Math.min(x, tx) - pad, Math.min(z, tz) - pad,
    Math.max(x, tx) + pad, Math.max(z, tz) + pad, retry ? 0.35 : 0.5);
  const env = { h: () => 0 }, aim = { i: 0, tx, tz };
  let started = false;
  return (px, pz) => {
    if (!grid.ready && !navBuild241(grid, env, cols, 6000)) return null;
    if (!started) {
      started = true;
      planStart241(grid, px, pz, tx, tz);
    }
    if (grid.busy && !planTick241(grid)) return null;
    if (!follow241(grid, aim, px, pz)) { aim.tx = gx; aim.tz = gz; aim.extend = k < 1 && Math.hypot(px - tx, pz - tz) < 3; }
    return aim;
  };
}
export function downMark274(S, x, z, down) {
  if (!S || !S.has || !down || !Number.isFinite(x + z)) return null;
  return { id: 'hound274:down', name: '倒れたハヤテ', seal: '犬', tag: '猟犬', x, z, sub: '迎えに戻る',
    text: 'ハヤテが猪の牙にかけられて倒れた場所。そばで F を押して手当てする。置いていくと、しばらくして傷を引きずって拠点の犬小屋へ戻る。' };
}
export function fPick274(cands, n, pick) {
  let h = -1;
  for (let i = 0; i < n; i++) if (cands[i] && cands[i].kind === 'hound269') { h = i; break; }
  if (h < 0 || pick === h) return pick;
  const p = pick >= 0 ? cands[pick] : null;
  if (!p || HOUND274.fWins.includes(p.kind)) return h;
  return pick;
}
export function campOnLoad274(dAnvil, camp = 20) {
  return !(Number(dAnvil) > camp);
}
