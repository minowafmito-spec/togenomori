const Q = typeof location !== 'undefined' ? location.search : '';
const ALL = !/[?&]load381=0\b/.test(Q);
const OFF = (/[?&]load381off=([\w,]+)/.exec(Q) || [0, ''])[1].split(',');
const sw = (k) => ALL && !OFF.includes(k);
const FIX = +(/[?&]view381=(0?\.\d+|1)\b/.exec(Q) || [0, NaN])[1];
export const LOAD381 = {
  on: ALL,
  bark: sw('bark'), vale: sw('vale'), puffs: sw('puffs'), motes: sw('motes'),
  mote: { near: 14, px: 0.75, hyst: 1 },
  look: sw('look'), box: sw('box'), circle: sw('circle'), view: sw('view'), still: sw('still'),
  every: 60, spread: 16,
  boxes: /^(ridge373)/,
  sight: { steps: [1, 0.85, 0.7], win: 2, slow: 0.036, calm: 0.0345, down: 2, up: 3, judge: 3, most: 48, rate: 0.04 },
};
export function order381(idx, z, n) {
  for (let i = 0; i < n; i++) idx[i] = i;
  for (let i = 1; i < n; i++) {
    const v = idx[i], zv = z[v];
    let j = i - 1;
    while (j >= 0 && z[idx[j]] < zv) { idx[j + 1] = idx[j]; j--; }
    idx[j + 1] = v;
  }
  return idx;
}
export function mote381(s, d, shown, k, M = LOAD381.mote) {
  if (!(s >= 0) || !(d >= 0) || !(k > 0)) return true;
  return d <= Math.max(M.near, s * k / M.px) + (shown ? M.hyst : -M.hyst);
}
export function snap381(o, e, b, now, L = LOAD381) {
  const P = o.position, Q = o.quaternion, S = o.scale, m = o.parent ? o.parent.matrixWorld.elements : null;
  e.px = P.x; e.py = P.y; e.pz = P.z; e.qx = Q._x; e.qy = Q._y; e.qz = Q._z; e.qw = Q._w; e.sx = S.x; e.sy = S.y; e.sz = S.z;
  e.nc = o.children.length; e.ic = o.count;
  e.m0 = m ? m[0] : 1; e.m2 = m ? m[2] : 0; e.m12 = m ? m[12] : 0; e.m13 = m ? m[13] : 0; e.m14 = m ? m[14] : 0;
  e.bx = b ? b.center.x : NaN; e.bz = b ? b.center.z : NaN; e.br = b ? b.radius : NaN;
  e.due381 = now + L.every + ((o.id | 0) % L.spread);
}
export function rest381(o, e, b, now) {
  if (!(now < e.due381)) return false;
  const P = o.position, Q = o.quaternion, S = o.scale, m = o.parent ? o.parent.matrixWorld.elements : null;
  return e.px === P.x && e.py === P.y && e.pz === P.z && e.qx === Q._x && e.qy === Q._y && e.qz === Q._z && e.qw === Q._w
    && e.sx === S.x && e.sy === S.y && e.sz === S.z && e.nc === o.children.length && e.ic === o.count
    && (m ? e.m0 === m[0] && e.m2 === m[2] && e.m12 === m[12] && e.m13 === m[13] && e.m14 === m[14] : e.m0 === 1 && e.m12 === 0 && e.m13 === 0 && e.m14 === 0)
    && (b ? b.center.x === e.bx && b.center.z === e.bz && b.radius === e.br : e.br !== e.br);
}
export const VIEW381 = { k: FIX === FIX ? FIX : 1, step: 0, slowN: 0, calmN: 0, wait: 0, since: 1e9, fix: FIX };
export function ease381(dt, V = LOAD381.sight, S = VIEW381) {
  if (S.fix === S.fix) { S.k = S.fix; return S.k; }
  const to = V.steps[S.step], m = V.rate * Math.min(dt > 0 ? dt : 0, 0.25);
  S.k += Math.max(-m, Math.min(m, to - S.k));
  return S.k;
}
export function window381(avg, done, V = LOAD381.sight, S = VIEW381) {
  if (!(S.wait > 0)) S.wait = V.up;
  if (S.since < 1e9) S.since++;
  if (avg > V.slow) {
    S.calmN = 0;
    if (!done || S.step >= V.steps.length - 1) S.slowN = 0;
    else if (++S.slowN >= V.down) {
      S.step++; S.slowN = 0;
      if (S.since <= V.judge + V.down) S.wait = Math.min(V.most, S.wait * 2);
      S.since = 1e9;
    }
    return S.step;
  }
  S.slowN = 0;
  if (S.since < 1e9 && S.since > V.judge + V.down) { S.wait = V.up; S.since = 1e9; }
  if (avg < V.calm && S.step > 0) {
    if (++S.calmN >= S.wait) { S.step--; S.calmN = 0; S.since = 0; }
  } else S.calmN = 0;
  return S.step;
}
if (typeof window !== 'undefined') window.__load381 = { LOAD381, VIEW381 };
