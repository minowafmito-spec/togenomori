const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
export const NIGHT280 = {
  on: flag('night280'),
  rim: { moon: [0.09, 0.115, 0.18], torch: [0.16, 0.08, 0.028], pow: 3.0, puffPow: 1.7, puff: 0.6, sheen: 0.15, torchR: 16, nearCap: 0.55, near: [2, 6], moonNear: 8, moonCut: 0.6, close: [3, 10, 0.3], day: 0 },
  torch: { k: 4.6, dist: 19, decay: 1.15, flicker: 0.16, breath: 0.08, jitter: 0.025 },
  lantern: { k: 3.4, dist: 17, decay: 1.2, shutK: 0.07, shutDist: 3.2, hornOpen: 2.6, hornShut: 0.12 },
  gait: { clipV: 0.42, runFrom: 1.2, runTo: 3.2, strideK: 0.8, bob: 0.035, flex: 0.16, minRate: 0.35 },
  threat: { hunch: 0.22, neck: 0.28, jaw: 0.42, tail: 0.85, tailPuff: 0.12, low: 0.05, splay: 0.12 },
  windup: { low: 0.09, wiggle: 0.16, wiggleHz: 2.3, lash: 0.4, lashHz: 1.6, reach: 0.55 },
  dig: { paw: 0.55, pawHz: 2.2, head: 0.4, rear: 0.06 },
  flinch: { yaw: 0.42, roll: 0.14, dip: 0.04, fade: 6.5 },
  death: { fold: 0.35, rollT: 0.85, roll: 1.42, settle: 0.06, side: 0.2, sink: 0.12, limp: 0.45 },
  hold: { torch: [0.3, 0.1, 0.02], lantern: [0.18, 0.12, -0.5], pole: [0, -1, 0.35], lean: 0.25, elbowY: -0.3, blend: 0.035 },
  sett: { r0: 8.5, r1: 11, roam: 8, soil: 0x9c8c7c,
    heaps: [[1.6, -1.4, 1.5, 1.0, 0.2, 0.4], [-1.2, -1.9, 1.2, 0.85, 0.16, -0.5], [0.3, -3.2, 1.0, 0.7, 0.12, 0.2], [2.8, 0.4, 0.9, 0.7, 0.12, 1.1], [-2.6, -0.2, 0.8, 0.6, 0.1, -1.0]] },
  rest: { on: true },
};
export function flicker280(t, amp = NIGHT280.torch.flicker, breath = NIGHT280.torch.breath) {
  const w = Math.sin(t * 17.3) * 0.45 + Math.sin(t * 7.1 + 1.3) * 0.35 + Math.sin(t * 31.7 + 0.4) * 0.2;
  return 1 + amp * w + breath * Math.sin(t * 1.9 + 0.7);
}
export function lightOf280(use, lit, strength = 1) {
  const T = NIGHT280.torch, Ln = NIGHT280.lantern, s = clamp(fin(strength), 0, 1);
  if (use === 'lantern') return lit ? { k: Ln.k * s, dist: Ln.dist, decay: Ln.decay } : { k: Ln.shutK, dist: Ln.shutDist, decay: 2 };
  if (use === 'torch' && lit) return { k: T.k * s, dist: T.dist, decay: T.decay };
  return { k: 0, dist: T.dist, decay: T.decay };
}
export function falloff280(d, dist, decay) {
  const x = Math.max(0.01, fin(d)), c = dist > 0 ? Math.pow(clamp(1 - Math.pow(x / dist, 4), 0, 1), 2) : 1;
  return c / Math.pow(Math.max(1, x), decay);
}
export function torchRim280(lightK, dist, R = NIGHT280.rim) {
  const d = fin(dist, 99), x = clamp((d - R.near[0]) / (R.near[1] - R.near[0]), 0, 1);
  return clamp(fin(lightK), 0, 1.5) * Math.min(fin(R.nearCap, 1), clamp(1 - d / R.torchR, 0, 1)) * x * x * (3 - 2 * x);
}
export function moonRim280(lightK, dist, R = NIGHT280.rim) {
  const d = fin(dist, 99), C = R.close, x = clamp((d - C[0]) / (C[1] - C[0]), 0, 1);
  return (1 - R.moonCut * clamp(fin(lightK), 0, 1) * clamp(1 - d / R.moonNear, 0, 1)) * (C[2] + (1 - C[2]) * x * x * (3 - 2 * x));
}
export function runW280(speed, G = NIGHT280.gait) { const t = clamp((fin(speed) - G.runFrom) / (G.runTo - G.runFrom), 0, 1); return t * t * (3 - 2 * t); }
export function rate280(speed, G = NIGHT280.gait) {
  const s = Math.max(0, fin(speed));
  if (s < 0.05) return 0;
  return Math.max(G.minRate, s / (G.clipV * (1 + G.strideK * runW280(s, G))));
}
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function death280(t, D = NIGHT280.death) {
  const tt = Math.max(0, fin(t));
  const fold = ease(tt / D.fold);
  const u = clamp((tt - D.fold * 0.45) / D.rollT, 0, 1);
  const roll = D.roll * (ease(u) + D.settle * Math.sin(Math.PI * u) * u);
  const lift = D.side * Math.sin(Math.min(Math.PI / 2, roll)) - D.sink * fold;
  const limp = ease((tt - D.fold) / 0.6) * D.limp;
  return { fold, roll, lift, limp };
}
export function deathStep280(dt = 1 / 60, D = NIGHT280.death) {
  let r = 0, l = 0, prev = death280(0, D);
  for (let t = dt; t < D.fold + D.rollT + 0.5; t += dt) { const c = death280(t, D); r = Math.max(r, Math.abs(c.roll - prev.roll)); l = Math.max(l, Math.abs(c.lift - prev.lift)); prev = c; }
  return { roll: r, lift: l };
}
export function flinchFade280(k, dt, F = NIGHT280.flinch) { return Math.max(0, fin(k)) * Math.exp(-F.fade * Math.max(0, fin(dt))); }
export function handAt280(sx, sy, sz, facing, use = 'torch', H = NIGHT280.hold) {
  const o = use === 'lantern' ? H.lantern : H.torch;
  const fx = Math.sin(facing), fz = Math.cos(facing), lx = fz, lz = -fx;
  return { x: sx + fx * o[0] + lx * o[1], y: sy + o[2], z: sz + fz * o[0] + lz * o[1] };
}
export function restOffer280(st, kind = 'rest') {
  if (!NIGHT280.rest.on || kind !== 'rest' || !st) return '';
  if (st.night) return 'morning';
  return st.torch || st.lantern ? 'night' : '';
}
export const SCORE280 = [
  ['夜に出る', 80, 90], ['夜の見え方', 72, 84], ['松明を作る・持つ', 70, 84], ['灯の明かり', 66, 84], ['灯と見つかり方', 82, 84],
  ['予兆を読む', 70, 84], ['回避と隙', 74, 80], ['命中の手応え', 72, 80], ['倒れ方', 55, 84], ['素材と装備', 76, 80],
  ['夜の音', 74, 74], ['獣の見た目', 55, 76], ['保存', 85, 86], ['描画', 72, 86], ['切り替え', 85, 86],
];
