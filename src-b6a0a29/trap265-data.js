import { TRAP264, HIDES264, HIDE_IDS264, PINCHES264, sightRate264 } from './trap264-data.js';
const Q265 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const TRAP265 = {
  on: TRAP264.on && !/[?&]trap265=0\b/.test(Q265),
  file: 'trap265',
  sign: { w: 1.15, len: 2.8, y0: 0.12, y1: 0.78, arc: 1.05, stain: 0.5, dung: 1.75, near: 4.5, glow: 0.22, ease: 3 },
  read: { t: 1.6, pitch: 0.62, dist: 4.2, rate: 2.2, ease: 4, letGo: 0.3 },
  place: { ahead: 1.35, kneel: 0.95 },
  lens: { near: 22, hold: 2.2, side: 0.62, pitch: 0.58, rate: 2.4, ease: 3.5, letGo: 0.3 },
  struggle: { period: [0.72, 1.18], lunge: 0.3, share: 0.55, snap: 0.13, leg: 0.75, pitch: 0.16, roll: 0.12 },
  sight: { minR: 0.12, creep: 1.0 },
  wind: [0.912, 0.41],
  npc: { id: 'gonroku265', node: 'Elder', name: '罠師の権六', pos: [45.2, -20.6], face: [47.4, -12] },
};
export function windDir265(dir) {
  const x = Array.isArray(dir) ? fin(dir[0], NaN) : NaN, z = Array.isArray(dir) ? fin(dir[1], NaN) : NaN, l = Math.hypot(x, z);
  if (!(l > 1e-6)) return TRAP265.wind.slice();
  return [x / l, z / l];
}
const PTS = ['北', '北北東', '北東', '東北東', '東', '東南東', '南東', '南南東', '南', '南南西', '南西', '西南西', '西', '西北西', '北西', '北北西'];
export function windFrom265(dir) {
  const d = windDir265(dir), a = Math.atan2(-d[0], -d[1]);
  const k = ((Math.round(a / (Math.PI / 8)) % 16) + 16) % 16;
  return PTS[k];
}
export const windName265 = (dir) => windFrom265(dir) + 'の風';
export function goodHide265(dir) {
  const d = windDir265(dir), p = PINCHES264[0];
  let best = HIDE_IDS264[0], bv = -Infinity;
  for (const id of HIDE_IDS264) { const h = HIDES264[id].at, v = (h[0] - p[0]) * d[0] + (h[1] - p[1]) * d[1]; if (v > bv) { bv = v; best = id; } }
  return best;
}
export function blocked265(ax, az, bx, bz, cols) {
  if (!Array.isArray(cols) || !Number.isFinite(ax + az + bx + bz)) return false;
  const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez;
  if (!(l2 > 1e-6)) return false;
  for (const c of cols) {
    if (!c || c.low || c.npc || c.trap265 || !(c.r > TRAP265.sight.minR) || !Number.isFinite(c.x + c.z + c.r)) continue;
    const r2 = c.r * c.r;
    if ((c.x - ax) ** 2 + (c.z - az) ** 2 < r2 || (c.x - bx) ** 2 + (c.z - bz) ** 2 < r2) continue;
    const t = ((c.x - ax) * ex + (c.z - az) * ez) / l2;
    if (t <= 0 || t >= 1) continue;
    const px = ax + ex * t - c.x, pz = az + ez * t - c.z;
    if (px * px + pz * pz < r2) return true;
  }
  return false;
}
export function sightRate265(hx, hz, bx, bz, facing, hidden, v, cols, crouched = false) {
  const r = sightRate264(hx, hz, bx, bz, facing, hidden, v);
  if (!(r > 0)) return 0;
  if (hidden && crouched && !(fin(v) > TRAP265.sight.creep)) return 0;
  if (blocked265(bx, bz, hx, hz, cols)) return 0;
  return r;
}
export function catchYaw265(hx, hz, bx, bz, yawNow) {
  const base = Math.atan2(hx - bx, hz - bz);
  if (!Number.isFinite(base)) return fin(yawNow);
  const s = TRAP265.lens.side, w = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const a = base + s, b = base - s, y = fin(yawNow);
  return Math.abs(w(a - y)) <= Math.abs(w(b - y)) ? a : b;
}
export function jerk265(u) {
  const S = TRAP265.struggle, k = Math.min(1, Math.max(0, fin(u)));
  if (k < S.share) { const a = k / S.share; return { pull: S.lunge * a * a, bite: 0 }; }
  const b = (k - S.share) / (1 - S.share);
  const back = b < 0.18 ? S.lunge * (1 - b / 0.18) - S.snap * (b / 0.18) : -S.snap * (1 - (b - 0.18) / 0.82);
  return { pull: back, bite: b < 0.18 ? 1 - b / 0.18 * 0.2 : Math.max(0, 0.8 - (b - 0.18) * 1.5) };
}
export function gonrokuLines265(dir, freshRead = 0, oldRead = 0) {
  const good = HIDES264[goodHide265(dir)].name;
  const L = [
    '罠師の権六だ。この先の水場へ、獣道が二本下りておる。',
    '今日は' + windName265(dir) + 'だ。草の靡く向きを見ろ。猪は鼻で生きとる。風上に立ったら、どれだけ伏せても無駄だ。',
    '隠れるなら' + good + '。匂いが獣道から離れていく側だ。',
  ];
  if (freshRead > 0) L.push('黒く濡れた足跡を見たか。縁が崩れとらんのは昨夜のものだ。そっちの道の狭い所に掛けろ。');
  else if (oldRead > 0) L.push('白く乾いた糞や、落ち葉に埋もれた跡は古い。もう一本の道を探せ。黒く濡れた、縁の鋭い蹄の跡だ。');
  else L.push('まず跡を読め。屈んで見れば分かる。黒く濡れて縁の鋭い蹄の跡が新しい。白く乾いて落ち葉に埋もれとるのは古い。');
  L.push('掛かったら走って寄るな。暴れて針金が持たん。正面は牙が届く。横から溜めて斬れ。');
  return L;
}
