import { CARAVAN305 } from './desert305-data.js';
export const TRAIL307 = {
  on: CARAVAN305.on && !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('trail307') === '0'),
  st: 0.7,
  markR: 90, showR: 210, swayR: 60,
  tall: 1.5,
};
const AT = {
  boathouse: '舟小屋のそばに杭。藍の布は潮で、ほとんど白くなっている。',
  summit: '台地のいちばん高い所に、杭が一本。風で裂けた藍の布が、まだ離れずにいる。',
  stack: '波しぶきの届く岩の上に、藍の布。ここまで渡るのは、楽ではなかったはずだ。',
  shrine: '祠の脇に、藍の布。供えた木の実の殻が、いくつも積もっている。',
  tree: '大きな木の根元に杭。藍の布は、子どもの手が届く高さに結んである。',
  cairn: '積み石の陰に杭。石は一つずつ、東を向けて積んである。',
};
const MID = [
  { key: 'bag', title: '空の荷袋', parts: [['hunter', 'GearPouch', 0, 0, 0.7, 2.6, { dy: 0.16, tx: 1.35 }]], cloth: [0.7, 0.4], items: { ore: 1 },
    line: '袋の裏に炭の字。「泉の足跡は、大人の足跡に囲まれて消えていた。誰かがあの子を連れていったのだ。西の者かもしれない」' },
  { key: 'wood', title: '割りかけの薪', parts: [['camp', 'Woodpile', 0, 0, 0.6, 0.62, { col: 0.6 }]], cloth: [1.1, 0.5], items: { hide: 2 },
    line: '薪に刻み文字。「このあたりの狩人は、子どもを見ていないと言う。帰りの水は、もうない。ここで冬を越す」' },
  { key: 'rack', title: '皮を張った枠', parts: [['camp', 'HideRack', 0, 0, 0.2, 0.72, { col: 0.5 }]], cloth: [1.15, 0.3], items: { deerHide: 2 },
    line: '枠に刻み文字。「鹿の獲り方を覚えた。高い所へ登るたびに東を見る。砂の向こうに、煙は上がらない」' },
  { key: 'bed', title: '広げたままの寝具', parts: [['hunter', 'GearRoll', 0, 0, 1.2, 2.6, { dy: 0.12 }]], cloth: [0.85, -0.4], items: { ore: 1, chippedTusk: 1 },
    line: '布の裏に炭の字。「布は、目につく所に結んでおく。あの子が大きくなってここを通ったら、見えるように」' },
];
const BOAT = { key: 'hull', title: '削りかけの丸太', parts: [['camp', 'SeatLog', 0, 0, 0.5, 1.0, { col: 0.5 }], ['hunter', 'GearKnife', 0.1, 0, 0.3, 1.7, { tx: 0.25, dy: 0.6 }]], cloth: [1.1, 0.6], items: { ore: 3 },
  line: '丸太に刻み文字。「舟を一艘こしらえた。沖の島からなら、砂の向こうまで見えるかもしれない。布は、あと一枚」' };
const LAST = { key: 'seat', title: '東を向いた腰掛け', parts: [['camp', 'SeatLog', 0, 0, 0, 0.95, { col: 0.5 }], ['hunter', 'GearPouch', 0.25, 0, 0.4, 1.9, { dy: 0.52 }]], cloth: [1.2, -0.3], items: { ore: 3, deerAntler: 1 }, east: true,
  line: '革袋に木札が一枚。「伊佐へ。毎晩、砂の向こうに火がひとつ見える。あれを焚いているのがおまえだと、思うことにした。これで眠れる。兄」' };
export const CHAPTERS307 = [...MID, BOAT, LAST];
export function chain307(spots, from = [706, 20]) {
  const left = (spots || []).filter((s) => s.kind === 'landmark' && AT[s.land]), out = [];
  const isle = (spots || []).find((s) => s.id === 'P95') || (spots || []).find((s) => s.id === 'P91') || null;
  const bi = left.findIndex((s) => s.land === 'boathouse'), boat = bi >= 0 ? left.splice(bi, 1)[0] : null;
  let x = from[0], z = from[1];
  while (left.length) {
    let b = 0, bd = Infinity;
    for (let i = 0; i < left.length; i++) { const d = Math.hypot(left[i].x - x, left[i].z - z); if (d < bd) { bd = d; b = i; } }
    const s = left.splice(b, 1)[0]; out.push(s); x = s.x; z = s.z;
  }
  if (boat) out.push(boat);
  const n = out.length, stops = out.map((s, i) => ({ ...s, at: AT[s.land], ch: i === n - 1 ? (isle ? BOAT : LAST) : MID[Math.min(i, MID.length - 1)] }));
  if (isle) stops.push({ ...isle, isle: true, at: isle.id === 'P95' ? '島のいちばん高い所に杭。藍の布が、風にまっすぐ鳴っている。' : '島の野営地のはずれに杭。藍の布が、風に鳴っている。', ch: LAST });
  return stops;
}
export function clean307(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const f = []; for (const id of Array.isArray(src.f) ? src.f : []) if (typeof id === 'string' && /^[LP]\d{1,2}$/.test(id) && !f.includes(id) && f.length < 8) f.push(id);
  const l = typeof src.l === 'string' && /^[0-9a-z]{1,8}\.\d{1,3}$/.test(src.l) ? src.l : '', o = { l, f: l ? f : [], told: src.told ? 1 : 0, said: 0, end: src.end ? 1 : 0 };
  o.said = Math.max(0, Math.min(o.f.length, Math.floor(Number(src.said)) || 0));
  return o.f.length || o.told || o.end ? o : null;
}
export function on307(r, key) {
  const c = clean307(r) || { l: '', f: [], told: 0, said: 0, end: 0 };
  if (c.l !== key) { c.l = key; c.f = []; c.said = 0; }
  return c;
}
export function next307(chain, r) {
  if (!chain || !chain.length || !r || r.end || !(r.told || r.f.length)) return null;
  const i0 = r.f.length ? chain.findIndex((s) => s.id === r.f[r.f.length - 1]) : -1;
  for (let k = 1; k <= chain.length; k++) { const s = chain[(i0 + k + chain.length) % chain.length]; if (!r.f.includes(s.id)) return s; }
  return null;
}
export const all307 = (chain, r) => !!chain && chain.length > 0 && !!r && chain.every((s) => r.f.includes(s.id));
export function way307(s, x, z, dir) {
  const d = Math.hypot(s.x - x, s.z - z);
  if (d < 15) return `すぐそば、${s.name}`;
  return s.isle ? `${dir(s.x - x, s.z - z)}の${s.name}。舟出の浜から舟で渡る` : `${dir(s.x - x, s.z - z)}へ ${Math.round(d / 10) * 10}m ほど、${s.name}`;
}
export function talk307(chain, r, skin, kind) {
  if (!skin || kind === 'ask' || kind === 'report' || !chain || !chain.length || (r && r.end)) return null;
  if (all307(chain, r)) return { only: true, end: true, lines: [
    '……毎晩、火が見えたと。そう書いてあるのか。', 'わしはここへ来た晩から、ずっと火の番だ。砂漠の方から、誰か来るかもしれんと思うてな。',
    '見えておったのか。ずっと。', '……その布を、ここに結ばせてくれ。礼に、兄に教わった歩き方を教えよう。砂でも岩でも、息の長くもつ歩き方だ。'] };
  if (!(r && r.told)) return { lines: ['兄は、あの泉からどこへ行ったのだろうな。水袋のそばには、西へ向かう足跡があった。', `砂漠の尾根を越えた先、外域だ。わしの足では、もう行けん。藍の布が立っていたら、読んできてくれんか。${r && r.f.length ? '' : `まずは、${chain[0].name}のあたりだ。`}`] };
  if (r.f.length > r.said) return { lines: [r.f.length === 1 ? 'あったか。……そうか。兄は、あちらで生きておったのだな。' : `残りの布は、あと${'〇一二三四五六七'[Math.min(7, chain.length - r.f.length)]}枚か。……無理はせんでくれ。`] };
  return null;
}
