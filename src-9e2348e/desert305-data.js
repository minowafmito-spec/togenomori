import { DESERT291 } from './desert291.js';
export const CARAVAN305 = {
  on: DESERT291.on !== false && !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('caravan305') === '0'),
  useR: 2.4, reachY: 1.6, leaveR: 5.5,
  showR: 170, swayR: 45, markR: 75,
  thirst: 0.5,
};
export const PIECES305 = [
  { id: 'tub', title: '空の水桶', at: [352.2, -79.1], where: '砂丘を西へ。長い砂尾根の東の端、岩の稜の陰',
    parts: [['camp', 'QuenchTub', 0, 0, 0.5, 0.72, { tz: 0.42, dy: -0.1, col: 0.45 }]], cloth: [-0.95, 0.35], items: { ore: 1 },
    lines: ['岩の陰に、水桶が半分砂へ沈んでいる。そばの杭に、藍染めの布が結んである。', '縁に刻み文字。「荷は七つ、人は五人、子が一人。今夜は西の窪みで風をよける」'] },
  { id: 'pot', title: '煤けた鍋', at: [447.9, -32.3], where: '双子の大砂丘の陰、風よけの窪み',
    parts: [['camp', 'CookPot', 0, 0, 0.8, 0.85, { tz: 0.22, dy: -0.04, col: 0.35 }]], cloth: [0.8, 0.5], items: { hide: 1 },
    lines: ['砂をかぶった鍋。底に、食べかけの飯が固くこびりついている。', '蓋の裏に刻み文字。「風が変わった。目を離したすきに、伊佐がいない。西の一本枯れ木まで捜しに出る」'] },
  { id: 'roll', title: '巻いたままの寝具', at: [557.4, 4.5], where: '砂の海の真ん中、一本枯れ木の根元',
    parts: [['hunter', 'GearRoll', 0, 0, 1.2, 2.1, { dy: 0.1 }]], cloth: [0.75, -0.45], items: { ore: 1, chippedTusk: 1 },
    lines: ['子どもの背丈に合わせた、小さな寝具。紐の結び目は解かれていない。', '布の裏に炭の字。「ここにもいない。重い物は置いていく。北西の窪みに、獣が騒いでいる」'] },
  { id: 'box', title: '括ったままの荷', at: [612.5, 43.7], where: '枯れ木の北西、獣の骨が散らばる窪み',
    parts: [['camp', 'Supplies', 0, 0, 0.4, 0.78, { tz: 0.12, dy: -0.12, col: 0.7 }]], cloth: [-1.25, -0.6], items: { ore: 3 },
    lines: ['窪みの底に、荷を括ったままの箱と樽。駄獣の骨が、まだすぐそばにある。', '蓋の裏に刻み文字。「獣はここまで。南の高い台地に登れば、砂の海がぜんぶ見える。あの子も見えるはずだ」'] },
  { id: 'horn', title: '吹き減った角笛', at: [560.3, -210], where: '塩の原の西、いちばん高い見張り台地の頂。手で登る',
    parts: [['hunter', 'GearHorn', 0.1, 0.06, 2.4, 1.7, { dy: 1.32, tz: 0.1 }]], cloth: [0, 0], items: { chippedTusk: 2 },
    lines: ['台地の頂の杭に、角笛が掛けてある。吹き口は、すり減って薄い。', '側面に刻み文字。「三日吹いた。返事はない。だが涸れ谷の出口に、小さな足跡を見つけた」'] },
  { id: 'knife', title: '突き立てた小刀', at: [677.7, -369.5], where: '涸れ谷が西の断崖へ抜ける出口',
    parts: [['camp', 'SeatLog', 0, 0, 0.5, 0.8, { col: 0.5 }], ['hunter', 'GearKnife', 0.05, 0, 0.3, 1.7, { tx: 0.25, dy: 0.5 }]], cloth: [0.95, 0.7], items: { ore: 2 },
    lines: ['谷の出口の倒木に、小刀が突き立ててある。刃先は東を向いている。', '柄に刻み文字。「足跡は東へ、泉の方へ続いていた。一人で歩いたのだ、あの子は。塩の原を渡って追う」'] },
  { id: 'pouch', title: '縫い閉じた革袋', at: [300, -190.5], where: '塩の原の真ん中、骨の洲',
    parts: [['props', 'DeerBones', 0.75, 0.5, 0.9, 1.05, {}], ['hunter', 'GearPouch', 0, -0.1, 1.2, 1.9, { dy: 0.14, tx: 1.35 }]], cloth: [-0.7, 0.3], items: { ore: 1 },
    lines: ['白い骨のそばに、小さな革袋。口は藍の糸で、固く縫い閉じてある。', '中に木札が一枚。「伊佐へ。おまえの足跡を追って、ここまで来た。泉はもう近い。先に水を飲んでいろ。兄」'] },
];
export const IDS305 = PIECES305.map((p) => p.id);
export const ICON305 = '藍';
export function car305(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const f = []; for (const id of Array.isArray(src.f) ? src.f : []) if (IDS305.includes(id) && !f.includes(id)) f.push(id);
  const o = { f, told: src.told ? 1 : 0, said: Math.max(0, Math.min(f.length, Math.floor(Number(src.said)) || 0)), skin: src.skin ? 1 : 0 };
  return f.length || o.told || o.skin ? o : null;
}
export const left305 = (c) => IDS305.filter((id) => !(c && c.f.includes(id)));
export function next305(c) {
  if (!c || !(c.told || c.f.length) || c.f.length >= IDS305.length) return null;
  const i0 = c.f.length ? IDS305.indexOf(c.f[c.f.length - 1]) : -1;
  for (let k = 1; k <= IDS305.length; k++) { const p = PIECES305[(i0 + k) % IDS305.length]; if (!c.f.includes(p.id)) return p; }
  return null;
}
const KAN = ['〇', '一', '二', '三', '四', '五', '六', '七'];
export function talk305(c, kind) {
  if (kind === 'ask' || kind === 'report') return null;
  const n = c ? c.f.length : 0;
  if (c && c.skin) return null;
  if (n >= IDS305.length) return { only: true, end: true, lines: [
    '……その袋の縫い目は、兄の手だ。見せてくれ。', 'わしは嵐の晩に隊を離れて、一人で泉まで歩いた。皆はわしを置いて先へ行ったのだと、ずっと思っておった。',
    '追ってきておったのか。荷を、七つとも捨てて。', '……これを持っていけ。泉のほとりに残っていた、兄の水袋だ。砂の上でも、喉が渇くのがずっと遅くなる。'] };
  if (!n && !(c && c.told)) return { lines: ['砂の中で藍染めの布を見たら、近寄ってみてくれんか。子どものころ、わしのいた隊商が砂嵐で散った。', '荷が七つ、まだあの砂のどこかにある。一つ目は砂丘を西へ、長い砂尾根の東の端の岩のあたりだ。地図に印をつけておこう。'] };
  if (c && n > c.said) return { lines: [n === 1 ? '藍の布を見つけたか。……まちがいない、あの隊の荷だ。' : `もう${KAN[n]}つか。……皆、荷を置いて、どこへ向かったのだ。`] };
  return null;
}
