import { katakibaFile235 } from './revisit235-data.js';
import { katakibaFile259 } from './katakiba259-data.js';
const Q234 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const REVISIT234 = {
  on: !/[?&]revisit234=0\b/.test(Q234),
  bladeFile: 'revisit234w',
  rainNow: 0,
};
export const OLD234 = { name: '片牙の古主', short: '古主', hpMul: 1.4, dmgMul: 1.15, drops: 2, crashBonus: 1, mud: 0.85 };
export const RAIN234 = { name: '時雨の大狒々', drops: 2 };
export const REVISIT234_ITEMS = {
  oldTusk234: { name: '古主の折れ牙', short: '折れ牙', model: 'Tusk', tint: 0xd8c497, scale: 1.6 },
  rainMane234: { name: '大狒々の雨鬣', short: '雨鬣', model: 'Hide', tint: 0x76838c, scale: 0.8 },
};
export const REVISIT234_IDS = Object.keys(REVISIT234_ITEMS);
export const REVISIT234_SOURCE = {
  oldTusk234: '掲示板の「片牙の古主」を受けて森へ出ると、傷だらけの古いイノシシが出る。倒すと二本、木に激突させていれば三本',
  rainMane234: '雨の日に大狒々を倒すと二房。掲示板の「時雨の大狒々」を受けると、次の狩りは雨になる',
};
export const REVISIT234_WEAPONS = {
  katakiba: {
    name: '古牙大鉈「片牙」', short: '片牙', model: 'KatakibaBlade', file: katakibaFile259(katakibaFile235('revisit234w')), stand: 'TodorokiBlade', scale: 1, power: 52, reach: 2.95, chargeTime: 1.15,
    from: 'fang', recipe: { oldTusk234: 2, tusk: 3, hide: 2 },
    trait: { name: '古', beast: 'すべての獲物', note: '古主の折れ牙を背に打ち込んだ重い刃。溜めは遅い。自分の体力が半分を切ると、どの一撃も1.35倍になる', scar: { below: 0.5, mul: 1.35 } },
  },
  shigure: {
    name: '雨鉈「時雨」', short: '時雨', model: 'ShigureBlade', file: 'revisit234w', stand: 'HunterBlade', scale: 1, power: 46, reach: 2.8, chargeTime: 0.8,
    from: 'fang', recipe: { rainMane234: 2, tusk: 2, ore: 3 },
    trait: { name: '雨', beast: 'すべての獲物', note: '雨の日に冴える細身の刃。雨の中では溜めが四割速く、一撃が1.25倍。晴れや夕暮れには軽いだけの刃', rain: { mul: 1.25, charge: 0.6 } },
  },
};
export const REVISIT234_BLADES = Object.keys(REVISIT234_WEAPONS);
export const hiddenRevisit234 = (id, on = REVISIT234.on) => !on && (REVISIT234_BLADES.includes(id) || REVISIT234_IDS.includes(id));
export const PICK234 = {
  gouka: '淵ヌシを乾かして伏せさせる', todoroki: 'イノシシの予兆を満溜めで砕く',
  hayase: 'いちばん速い溜め', ugachi: '硬い尾や甲羅にも通る',
  sazanami: 'いちばん長い間合い', shizumi: '急所への一撃が重い',
  katakiba: '重く遅い。追い詰められるほど強い', shigure: '軽く速い。雨の日に冴える',
};
export const REQ234 = [
  { id: 'oldboar234', title: '片牙の古主', kind: 'hunt', target: 'boar', cond: 'old234', n: 1, gate: ['p:boar'], trust: 2, items: { chippedTusk: 1, tusk: 2 },
    goal: '片牙の古主を1頭仕留める', from: '畑の古老', hint: '片方の牙が折れた古いイノシシが森に戻ってきた。傷だらけで、二度続けて突っこんでくる。木を背にして避けろ。' },
  { id: 'rainhihi234', title: '時雨の大狒々', kind: 'hunt', target: 'hihi', cond: 'rain234', n: 1, gate: ['p:hihi'], trust: 2, items: { hihiBrow: 1, ore: 2 },
    goal: '雨の日に大狒々を1頭仕留める', from: '高台の見張り', hint: 'この札を受けたら空を見ろ。次に出るときは雨だ。濡れた鬣は雨の中でしか取れん。' },
];
export const GATE234 = { oldboar234: ['k:boar'], rainhihi234: ['k:hihi', 'p:hihi', 'q:q.lookout.hihi'] };
function takenOpen(S, id) {
  if (!S || !Array.isArray(S.board)) return false;
  for (const b of S.board) if (b && b.id === id && b.take && !(fin(b.n) >= 1)) return true;
  return false;
}
export const oldDue234 = (S, on = REVISIT234.on) => !!on && takenOpen(S, 'oldboar234');
export const rainDue234 = (S, on = REVISIT234.on) => !!on && takenOpen(S, 'rainhihi234');
export const weather234 = (S, want, on = REVISIT234.on) => (rainDue234(S, on) ? 'rain' : want);
export function oldHp234(hp) {
  const h = fin(hp, NaN);
  return Number.isFinite(h) && h > 0 ? Math.max(1, Math.round(h * OLD234.hpMul)) : hp;
}
export function oldDmg234(dmg, old) {
  const d = fin(dmg, NaN);
  if (!old || !Number.isFinite(d)) return dmg;
  return Math.max(1, Math.round(d * OLD234.dmgMul));
}
export function oldTusks234(info) {
  if (!info || !info.old234) return 0;
  return OLD234.drops + (fin(info.crashes) >= 1 ? OLD234.crashBonus : 0);
}
export const rainManes234 = (info) => (info && info.rain234 ? RAIN234.drops : 0);
export function scarMul234(trait, hp, max) {
  const s = trait && trait.scar;
  if (!s) return 1;
  const h = fin(hp, NaN), m = fin(max, NaN), k = fin(s.mul, 1), b = fin(s.below, 0);
  if (!(m > 0) || !Number.isFinite(h) || !(k > 0)) return 1;
  return h > 0 && h / m < b ? k : 1;
}
export function rainMul234(trait, rain) {
  const r = trait && trait.rain;
  if (!r || !rain) return 1;
  const k = fin(r.mul, 1);
  return k > 0 ? k : 1;
}
export function rainCharge234(trait, rain) {
  const r = trait && trait.rain;
  if (!r || !rain) return 1;
  const k = fin(r.charge, 1);
  return k > 0 && k <= 1 ? k : 1;
}
