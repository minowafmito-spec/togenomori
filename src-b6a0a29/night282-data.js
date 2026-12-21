const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
export const NIGHT282 = {
  on: flag('night282'),
  ear: { near: 2, ref: 5.5, roll: 1.35, far: 30, cutNear: 11000, cutFar: 700, cutD: 11, pan: 0.95, behind: 1600 },
  step: { walk: 0.05, run: 0.13, soil: 0.75, litter: 1, minSpeed: 0.12, trot: 1.5 },
  breath: { near: 9, sniff: [1.1, 2.6], huff: 0.85, k: 0.06 },
  rumble: { lo: 70, hi: 190, far: 14, k0: 0.015, k1: 0.32, pulse: [0.42, 0.13], shake: 3.5, shakeK: 0.05 },
  chorus: { hz: 4700, q: 7, pulse: 23, k: 0.032, dipAt: 13, dipTo: 0.12, hunt: 0.5, fade: 1.2 },
  hisStep: { k: 0.16, from: 0.35 },
  noise: { from: 0.8, walk: 4.3, share: 0.6, sprint: [4.6, 5.2], crouch: 0.45, soil: 0.75, ease: 6 },
  hear: { base: 2, k: 12, p: 1.5, alert: 1.65, alertT: 1.4, calm: 0.15, calmT: 1.2, digHear: 0.6, digSee: 0.5 },
  eyes: { px: 3.2, from: 6, base: 0.3, alert: 0.9, max: 4.2 },
  moonFar: { from: 8, to: 15, far: 2.5, sheen: 1.9 },
  haze: { k: 0.7, from: 5, to: 13 },
  hit: { mul: 1, openAdd: 0.02, spark: [8, 14], fur: [6, 10], fleck: [3, 6] },
  stagger: { at: 0.85, t: 1.1, cool: 5 },
  vapour: { every: 0.32 },
  paws: { pitch: 0.24, drop: 0.26, lift: 0.04, ease: 12, toe: 0.025 },
  flame: { lean: 0.09, stretch: 0.25, from: 3.5 },
  death: { settle: 1.15 },
  critter: { shut: 0.6 },
};
export function earGain282(d, E = NIGHT282.ear) {
  const x = Math.max(0, fin(d, 99));
  if (x >= E.far) return 0;
  const g = x <= E.near ? 1 : 1 / Math.pow(1 + (x - E.near) / E.ref, E.roll);
  return g * (1 - sstep(E.far * 0.75, E.far, x));
}
export function earCut282(d, E = NIGHT282.ear) {
  const x = Math.max(0, fin(d, 99));
  return Math.max(E.cutFar, E.cutNear * Math.exp(-Math.max(0, x - E.near) / E.cutD));
}
export function earPan282(lx, lz, yaw, x, z, E = NIGHT282.ear) {
  const dx = x - lx, dz = z - lz, d = Math.hypot(dx, dz);
  if (!(d > 1e-3)) return { pan: 0, front: 1, d: 0 };
  const s = Math.sin(yaw), c = Math.cos(yaw);
  return { pan: clamp((dx * c - dz * s) / d, -1, 1) * E.pan, front: (-dx * s - dz * c) / d, d };
}
export function stepPeak282(speed, ground, S = NIGHT282.step) {
  const v = fin(speed);
  if (v < S.minSpeed) return 0;
  const g = sstep(0.4, 3.2, v);
  return (S.walk + (S.run - S.walk) * g) * (ground === 'soil' ? S.soil : S.litter);
}
export function rumble282(dist, R = NIGHT282.rumble) {
  const x = clamp(1 - fin(dist, 99) / R.far, 0, 1), e = x * x;
  return { k: R.k0 + (R.k1 - R.k0) * e, pulse: R.pulse[0] + (R.pulse[1] - R.pulse[0]) * x, shake: fin(dist, 99) < R.shake ? R.shakeK * (1 - fin(dist) / R.shake) : 0 };
}
export function chorusDip282(dist, out, hunting, C = NIGHT282.chorus) {
  if (!out) return 1;
  const k = C.dipTo + (1 - C.dipTo) * sstep(2, C.dipAt, fin(dist, 99));
  return hunting ? k * C.hunt + (1 - C.hunt) * k * k : k;
}
export function noise282(speed, crouch = false, soil = false, N = NIGHT282.noise) {
  const v = fin(speed);
  let n = N.share * clamp((v - N.from) / (N.walk - N.from), 0, 1) + (1 - N.share) * clamp((v - N.sprint[0]) / (N.sprint[1] - N.sprint[0]), 0, 1);
  if (crouch) n *= N.crouch;
  if (soil) n *= N.soil;
  return n;
}
export function hearR282(n, digging = false, H = NIGHT282.hear) {
  const r = H.base + H.k * Math.pow(clamp(fin(n), 0, 1), H.p);
  return digging ? r * H.digHear : r;
}
export function listen282(dist, sight, heard, n, alertT, digging = false, H = NIGHT282.hear) {
  const d = fin(dist, 99), see = digging ? fin(sight) * H.digSee : fin(sight);
  if (d < see) return 'saw';
  if (d < heard) return 'heard';
  if (d < heard * H.alert && n > H.calm) return alertT >= H.alertT ? 'heard' : 'alert';
  return '';
}
export function eyeScale282(d, E = NIGHT282.eyes) {
  const x = Math.max(0.1, fin(d, 6));
  const want = (E.px / 720) * x / 0.036;
  return x <= E.from ? 1 : Math.min(E.max, Math.max(1, want));
}
export function moonFar282(d, M = NIGHT282.moonFar) { return 1 + M.far * sstep(M.from, M.to, fin(d, 0)); }
export function sheenFar282(d, M = NIGHT282.moonFar) { return 1 + (M.sheen - 1) * sstep(M.from, M.to, fin(d, 0)); }
export function stop282(base, extra, killAdd, killed, opening, H = NIGHT282.hit) {
  return (fin(base) + Math.max(0, fin(extra))) * H.mul + (killed ? fin(killAdd) : 0) + (opening ? H.openAdd : 0);
}
export function staggers282(charge, state, since, S = NIGHT282.stagger) {
  return fin(charge) >= S.at && (state === 'stalk' || state === 'warn' || state === 'tellC') && fin(since, 99) >= S.cool;
}
export function critterSense282(night, use, lit, C = NIGHT282.critter) {
  return night && use === 'lantern' && !lit ? C.shut : 1;
}
export const SCORE282 = [
  ['夜に出る', 90, 90], ['夜の見え方', 84, 88], ['松明を作る・持つ', 84, 86], ['灯の明かり', 84, 86], ['灯と見つかり方', 84, 88],
  ['予兆を読む', 84, 88], ['回避と隙', 80, 87], ['命中の手応え', 80, 88], ['倒れ方', 84, 86], ['素材と装備', 80, 86],
  ['夜の音', 74, 88], ['獣の見た目', 76, 85], ['保存', 86, 86], ['描画', 86, 86], ['切り替え', 86, 87],
];
