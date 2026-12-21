const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FISH227 = {
  on: !(Q && Q.get('fish227') === '0'),
  drift: { lake: 0.1, pool: 0.14, brook: 0.24, gorge: 0.3, sea: 0.26, offing: 0.3, oriver: 0.28, opond: 0.1 },
  driftRate: 0.42,
  land: { dip: -0.045, lean: 1.15, leanRate: 4.2 },
  floatHalf: 0.067, floatR: 0.021,
  reelK: 0.42,
  threatR: 14,
  pick: { faceK: 2.0, nearD: 0.45, stickK: 0.3, idleK: 40, unknownD: 1.6, lowK: 100 },
};
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export function floatDrift227(kind, t, seed, out) {
  const A = fin(FISH227.drift[kind], 0.1), w = FISH227.driftRate, s = fin(seed), u = fin(t) * w;
  out.x = A * (0.7 * Math.sin(u + s) + 0.3 * Math.sin(u * 2.3 + s * 1.7));
  out.z = A * (0.7 * Math.cos(u * 0.8 + s * 0.6) + 0.3 * Math.sin(u * 1.9 - s));
  if (!Number.isFinite(out.x + out.z)) { out.x = 0; out.z = 0; }
  return out;
}
export function floatRest227(y, waterY, hasWater, ground, out) {
  const T = FISH227, g = fin(ground, -1e9);
  out.lie = 0; out.wet = !!hasWater;
  let yy = fin(y, fin(waterY, g));
  if (!hasWater) {
    out.y = g + T.floatR; out.lie = 1; out.wet = false;
    return out;
  }
  const depth = fin(waterY, g) - g;
  if (depth < T.floatHalf * 1.4) {
    out.lie = clamp(1 - depth / (T.floatHalf * 1.4), 0, 1);
    yy = Math.max(g + T.floatR, Math.min(yy, fin(waterY, g) + T.floatR * 0.3));
  }
  const bottom = T.floatHalf * (1 - out.lie) + T.floatR * out.lie;
  out.y = Math.max(yy, g + bottom);
  if (!Number.isFinite(out.y)) out.y = fin(waterY, 0);
  return out;
}
export function strainCue227(k, held, surge, warn) {
  const kk = fin(k);
  if (kk >= fin(warn, 0.72)) return surge > 0 ? 'surge' : 'ease';
  if (!held && kk < FISH227.reelK) return 'reel';
  return '';
}
export const CUE227 = { ease: '張っている　離す', surge: '暴れている　離す', reel: '巻く', '': '' };
const both = (k, t) => `<span class="k227">${k}</span><span class="t227">${t}</span>`;
export function fishPrompt227(phase) {
  if (phase === 'cast') return both('竿を振る…　<kbd>Esc</kbd>／動くと竿を上げる', '竿を振る…');
  if (phase === 'wait') return both('浮きを見る　沈んだら <kbd>F</kbd> 合わせる　<kbd>Esc</kbd>／動くと竿を上げる', '浮きを見る　沈んだら「合わせ」　スティックで竿を上げる');
  if (phase === 'bite') return both('<kbd>F</kbd> 合わせる！', '「合わせ」を押す！');
  if (phase === 'reel') return both('<kbd>F</kbd>／<kbd>左クリック</kbd> 長押しで巻く　張ったら離す', '「巻く」を長押し　張ったら離す');
  if (phase === 'land') return '';
  if (phase === 'cook') return '魚を焼いている…';
  return '';
}
export function fishUse227(phase) {
  return phase === 'wait' || phase === 'bite' ? '合わせ' : phase === 'reel' ? '巻く' : '';
}
export function critterThreat227(list, x, z, r = FISH227.threatR) {
  if (!list || !Number.isFinite(x + z)) return false;
  const r2 = r * r;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (!c || !c.alive || c.gone || c.mood !== 'attacking') continue;
    const dx = c.x - x, dz = c.z - z;
    if (dx * dx + dz * dz < r2) return true;
  }
  return false;
}
const pad = (n) => (n < 10 ? '0' : '') + n;
export function dayKey227(date) {
  const d = date instanceof Date ? date : new Date(date);
  const t = d.getTime();
  if (!Number.isFinite(t)) return '';
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export function cleanFishDay227(src, ids) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const out = {};
  for (const id of ids) {
    if (!Object.hasOwn(src, id)) continue;
    const v = src[id];
    if (typeof v === 'string' && DAY_RE.test(v)) out[id] = v;
  }
  return Object.keys(out).length ? out : null;
}
export function nushiToday227(fish, id, today) {
  if (!fish || !fish.day || typeof fish.day !== 'object' || !today) return false;
  return fish.day[id] === today;
}
export function fScore227(c, hx, hz, facing, prevRef) {
  const P = FISH227.pick;
  let s;
  if (!Number.isFinite(c.x + c.z)) s = P.unknownD;
  else {
    const dx = c.x - hx, dz = c.z - hz, d = Math.hypot(dx, dz);
    s = d;
    if (d > P.nearD && Number.isFinite(facing)) s += P.faceK * 0.5 * (1 - Math.cos(Math.atan2(dx, dz) - facing));
  }
  if (!c.act) s += P.idleK;
  if (c.low) s += P.lowK;
  if (prevRef != null && c.ref === prevRef) s -= P.stickK;
  return s + fin(c.pr) * 1e-3;
}
export function pickF227(cands, n, hx, hz, facing, prevRef) {
  let best = -1, bs = Infinity;
  for (let i = 0; i < n; i++) {
    const s = fScore227(cands[i], hx, hz, facing, prevRef);
    if (s < bs) { bs = s; best = i; }
  }
  return best;
}
const NAME_RE = /[<>&"]/g;
const escName = (s) => String(s || '').replace(NAME_RE, '');
export function fPrompt227(c, other) {
  if (!c) return '';
  if (!other) return c.prompt;
  const nm = escName(c.name);
  const ov = other.use ? `<span class="f227o">向きを変えると ${escName(other.use)}</span>` : '';
  return c.prompt + (nm ? `<span class="f227n">${nm}</span>` : '') + ov;
}
