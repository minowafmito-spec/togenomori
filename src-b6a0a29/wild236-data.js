const Q236 = typeof location !== 'undefined' ? location.search : '';
export const WILD236 = {
  on: !/[?&]wild236=0\b/.test(Q236),
  file: 'wild236',
};
export const OTTER236 = {
  name: 'カワウソ', hp: 20,
  swimU: 0.78, swimSpeed: 0.9, float: 0.22, diveEvery: [7, 14], dive: [2.6, 4.2], fishAt: 0.7, eat: [8, 14], out: 1.1,
  lope: 1.6, run: 5.2, notice: [6.5, 2.2], runNotice: 15, startle: 0.75, wary: 5.5,
  rest: 45, drops: ['otterPelt'],
  homes: [[2.3, 1.6], [-2.2, -1.2]],
};
export const KAWASEMI236 = {
  name: 'カワセミ',
  perches: [[-33, 1], [-21, -1], [-9.5, 1], [15.5, -1], [27, 1], [38, -1]],
  homes: [1, 3],
  perch: 0.9, diveEvery: [5, 11], dive: 1.1, back: 0.9,
  notice: 7.5, runNotice: 13, fly: [14, 45], flySpeed: 9, flyH: 0.5,
};
export const MUSASABI236 = {
  name: 'ムササビ',
  at: { x: 0.8, z: 38, ring: [5, 24], zMin: 24, off: 3.5 }, span: [20, 40], climb: 1.1, top: [5.5, 7], perch: [4, 8], glide: 7.5, sag: 1.6, land: 1.8, drop: 0.15, topMax: 15,
  shy: 5, climbShy: 2.4,
  seeR: 34,
};
export const SEE236 = { otter: 22, kawasemi: 16, musasabi: 34 };
export const WILD236_IDS = ['otterPelt'];
export const WILD236_ITEMS = {
  otterPelt: { name: 'カワウソの毛皮', short: 'カワウソ皮', model: 'Hide', tint: 0x4e3626, scale: 0.85 },
};
export const hiddenWild236 = (id) => !WILD236.on && WILD236_IDS.includes(id);
export const WILD236_SOURCE = {
  otterPelt: '森の湖のカワウソを仕留める。岸に上がって魚を食べている間に、歩いて寄って打つ',
};
export const WILD236_ICONS = {
  otterPelt: '<svg viewBox="0 0 40 40"><path d="M20 3 Q26 4 26 9 Q30 12 31 18 L36 16 L35 21 L31 23 Q31 29 27 33 L29 38 L25 37 Q22 35 20 35 Q18 35 15 37 L11 38 L13 33 Q9 29 9 23 L5 21 L4 16 L9 18 Q10 12 14 9 Q14 4 20 3 Z" fill="#5a3e2a" stroke="#1e130a" stroke-width="2"/><path d="M16 10 Q20 13 24 10 Q22 18 20 26 Q18 18 16 10 Z" fill="#c8b49a"/></svg>',
};
export const WILD236_PAGES = [
  { id: 'otter', name: 'カワウソ', shape: 'small', kill: 'otter', drops: ['otterPelt'], wild236: true,
    desc: 'つやのある焦げ茶の毛の、長い胴の獣。頭を水から出して岸沿いを泳ぎ、もぐって魚をくわえて上がる。岸に上がって魚を食べ、キュッと鳴く。走って寄るとすぐ水へ滑りこむ。',
    where: '森の湖。岸沿いの水の上と、岸の草地。' },
  { id: 'kawasemi', name: 'カワセミ', shape: 'bird', drops: [], wild236: true,
    desc: '背は青く光り、胸は橙色の小さな鳥。長いくちばしで、水の上の枝にとまって首を上下させ、水へ飛びこんで小魚を捕る。寄ると細い声で鳴いて、沢筋を低く飛んで行く。',
    where: '森の小川。水の上に張り出した枝。' },
  { id: 'musasabi', name: 'ムササビ', shape: 'small', drops: [], wild236: true,
    desc: '大きな目の、灰茶色の毛のけもの。夕暮れに幹を登り、手足の間の膜を広げて、隣の木まで滑って渡る。渡る前にグルルと鳴く。',
    where: '拠点の門を出た先の、森の道の両側の木立。夕暮れだけ。' },
];
export const WILD236_PAGE_IDS = WILD236_PAGES.map((p) => p.id);
export const WILD236_MARKS = {
  'otter:seen': { page: 'otter', label: 'カワウソの泳ぐ岸', text: '湖の岸沿いを、カワウソが頭を出して泳いでいた。岸に上がって魚を食べる。' },
  'kawasemi:seen': { page: 'kawasemi', label: 'カワセミの枝', text: '小川の上の枝に、青い小鳥がとまっていた。水へ飛びこんでは戻ってくる。' },
  'musasabi:seen': { page: 'musasabi', label: 'ムササビの木立', text: '夕暮れの森の道の上を、ムササビが木から木へ滑って渡った。' },
};
export const MARK_OF236 = { otter: 'otter:seen', kawasemi: 'kawasemi:seen', musasabi: 'musasabi:seen' };
export const WILD236_REQS = [
  { id: 'otter236', title: 'カワウソの毛皮を一枚', kind: 'deliver', item: 'otterPelt', n: 1, gate: ['p:otter'], trust: 1, items: { ore: 2 },
    from: '里の仕立て屋', hint: '湖のカワウソは、岸に上がって魚をかじっている間は気がゆるむ。走らず、歩いて寄って打て。' },
];
export const WILD236_OFFERS = [
  { id: 'o.otter236', give: { otterPelt: 1 }, get: { ore: 2 } },
];
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export function glide236(ax, ay, az, bx, by, bz, u, sag, out = { x: 0, y: 0, z: 0 }) {
  const k = clamp(fin(u), 0, 1), s = fin(sag);
  out.x = fin(ax) + (fin(bx) - fin(ax)) * k;
  out.z = fin(az) + (fin(bz) - fin(az)) * k;
  out.y = fin(ay) + (fin(by) - fin(ay)) * k - s * 4 * k * (1 - k);
  return out;
}
export function pickTrunks236(trees, cx, cz, T = { ring: MUSASABI236.at.ring, span: MUSASABI236.span }, ok = null) {
  const L = (Array.isArray(trees) ? trees : []).filter((t) => t && Number.isFinite(t.x + t.z) && (() => { const d = Math.hypot(t.x - cx, t.z - cz); return d >= T.ring[0] && d <= T.ring[1]; })());
  const want = (T.span[0] + T.span[1]) / 2;
  let best = null, bd = Infinity;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const d = Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z);
    if (d < T.span[0] || d > T.span[1] || (ok && !ok(L[i], L[j]))) continue;
    const e = Math.abs(d - want);
    if (e < bd) { bd = e; best = [L[i], L[j]]; }
  }
  return best;
}
export function nextPerch236(i, perches = KAWASEMI236.perches, fly = KAWASEMI236.fly) {
  const p = perches[i];
  if (!p) return 0;
  let best = -1, bd = Infinity;
  for (let k = 0; k < perches.length; k++) {
    if (k === i) continue;
    const d = Math.abs(perches[k][0] - p[0]);
    if (d < fly[0] || d > fly[1]) continue;
    if (d < bd) { bd = d; best = k; }
  }
  return best >= 0 ? best : (i + 1) % perches.length;
}
