import { WIDE281 } from './wide281.js';
import { sandy386 } from './way386.js';
import { JOIN385 } from './valley-data.js';
import { clean307 } from './trail307-data.js';
import { clean316 } from './spire316.js';
import { LORD326, clean326 } from './lord326-data.js';
import { clean319 } from './keep319.js';
import { car305 } from './desert305-data.js';
import { outerDry297 } from './land297-run.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
export const DESERT283 = {
  on: WIDE281.on && flag('desert283'),
  ring: { R: 262, down: 0.03, up: 0.26, layers: [[0.085, 0.11, 5, 0.8, 11], [0.07, 0.07, 9, 0.88, 23], [0.05, 0.045, 14, 0.94, 37]], mirage: 0.012 },
  sky: { zen: [0.16, 0.3, 0.58], hor: [0.72, 0.66, 0.57], haze: 0.12, glow: [1.6, 2.6], cloud: 0.5, exposure: 1.04 },
  haze: { day: 0xe2cfae, night: 0x2a3142, dayK: 0.7, nightK: 0.6 },
  fog: { near: 48, far: 235, veilFar: 1.3 },
  glare: { size: 70, k: 0.55, color: 0xfff1d2 },
  heat: { k: 1, near: 35, far: 160, amp: 0.0022, veil: 0.5 },
  dry: { tint: [1.28, 1.0, 0.58], sat: 0.45 },
  bleach: { tint: [1.32, 1.22, 1.08], sat: 0.25 },
  snags: [[112, 62, 0.9], [128, -18, 1.1], [176, 40, 1.0], [204, -60, 0.85], [236, 30, 1.15], [286, 18, 0.95], [150, 78, 0.8], [262, -78, 1.0]],
  bones: [[134, 22], [190, -12], [244, 58], [222, -40]],
  wind: { base: 0.035, crest: 0.09, hiss: [4200, 7200], low: 380 },
  beast: {
    lair: [146, 26], roam: 24, give: 48, hp: 240, len: 3.1, r: 0.32,
    walk: 1.5, swim: 3.2, hunt: 5.6,
    under: [9, 14], bask: [10, 15],
    sense: { base: 19, bask: 15, horse: 1.35, run: 1.3, crouch: 0.6, veil: 0.6, sneak: 1.8 },
    burst: { at: 1.6, tell: 1.05, t: 0.4, dmg: 18, hitR: 1.55, rec: 1.7 },
    whip: { at: 3.2, tell: 0.65, t: 0.32, dmg: 13, hitR: 3.1, rec: 1.0 },
    rush: { at: [4, 9.5], tell: 0.6, dist: 6.5, t: 0.45, dmg: 15, hitR: 1.2, rec: 1.25 },
    surface: 9, cool: [0.6, 1.3], dive: 1.1,
    drops: { scale: 3, fang: 1, sneakFang: 2 },
  },
  npc: { id: 'isa283', node: 'Traveller', name: '砂渡りの伊佐', pos: [2.8, 15.6], face: [0.2, 12.5] },
  reward: { ore: 2 },
};
export const dayK283 = (zenB) => sstep(0.05, 0.16, fin(zenB, 0.34));
export const DESERT283_ITEMS = {
  sunaScale283: { name: 'スナモグリの砂鱗', short: '砂鱗', model: 'Hide', tint: 0xc9a46e, scale: 0.8 },
  sunaFang283: { name: 'スナモグリの牙', short: '砂牙', model: 'Tusk', tint: 0xe8dcc0, scale: 0.6 },
};
export const DESERT283_IDS = Object.keys(DESERT283_ITEMS);
export const DESERT283_ICONS = {
  sunaScale283: '<svg viewBox="0 0 40 40"><path d="M6 22 Q8 10 20 10 Q32 10 34 22 Q30 31 20 31 Q9 31 6 22 Z" fill="#c9a46e" stroke="#4a3622" stroke-width="2"/><path d="M11 17 l4 3 4-3 4 3 4-3 M11 23 l4 3 4-3 4 3 4-3" fill="none" stroke="#7a5a36" stroke-width="1.4"/></svg>',
  sunaFang283: '<svg viewBox="0 0 40 40"><path d="M14 6 Q26 8 27 20 Q26 30 20 35 Q21 24 13 12 Z" fill="#ece2c8" stroke="#4a3e2a" stroke-width="2"/><path d="M17 11 Q23 16 22 27" fill="none" stroke="#b4a684" stroke-width="1.2"/></svg>',
};
export const RECIPES283 = [
  { id: 'veil', name: '砂除けの覆面', note: 'スナモグリの砂鱗を麻に縫い付けた目だけ出す覆面。砂丘で照り返しと陽炎が弱まり、遠くまで見える。足音と影が砂に紛れて、スナモグリに気づかれにくくなる。', need: { sunaScale283: 2, hide: 1 }, gives: 'veil' },
  { id: 'charm', name: '砂牙の根付', note: '牙を磨いて紐に通した根付。砂丘で馬に乗っていても、潜った獣の砂の盛り上がりが目印として見える。', need: { sunaFang283: 1, sunaScale283: 1 }, gives: 'charm' },
  ...(LORD326.on ? [{ id: 'shoes', name: '砂渡りの沓', note: '砂呑みの大鱗を底に張った沓。砂の上で足が沈まず、走りが一割半速くなる。息の減りも軽い。', need: { lordScale326: 3, lordJaw326: 1 }, gives: 'shoes' }] : []),
];
export const recipe283 = (id) => RECIPES283.find((r) => r.id === id) || null;
export function desert283State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  const car = car305(s.car), tr = clean307(s.tr), sp = clean316(s.sp), kp = clean319(s.kp), ld = clean326(s.ld);
  return { req: n(s.req, 2), kills: n(s.kills, 99999), k2: n(s.k2, 99999), sneaks: n(s.sneaks, 99999), veil: s.veil ? 1 : 0, charm: s.charm ? 1 : 0, met: s.met ? 1 : 0, made: n(s.made, 99999), ...(car ? { car } : {}), ...(tr ? { tr } : {}), ...(sp ? { sp } : {}), ...(kp ? { kp } : {}), ...(ld ? { ld } : {}), ...(s.shoes ? { shoes: 1 } : {}) };
}
export function cleanDesert283(src) {
  if (!isObj(src)) return null;
  const s = desert283State(src);
  if (!s.req && !s.kills && !s.veil && !s.charm && !s.met && !s.made && !s.car && !s.tr && !s.sp && !s.kp && !s.ld && !s.shoes) return null;
  return s;
}
export function canMake283(id, inv, st) {
  const r = recipe283(id), S = desert283State(st);
  if (!r) return 'ない';
  if (S[r.gives]) return 'もう持っている';
  for (const [k, n] of Object.entries(r.need)) if (!(fin(isObj(inv) ? inv[k] : 0) >= n)) return '素材が足りない';
  return '';
}
export function make283(id, inv, st) {
  if (canMake283(id, inv, st)) return false;
  const r = recipe283(id);
  for (const [k, n] of Object.entries(r.need)) inv[k] = fin(inv[k]) - n;
  st[r.gives] = 1; st.made = fin(st.made) + 1;
  return true;
}
export function talk283(st) {
  if (!st.req) { st.req = 1; st.met = 1; st.k2 = 0; return 'ask'; }
  if (st.req === 1) { if (fin(st.k2) >= 1) { st.req = 2; return 'report'; } return 'wait'; }
  return 'craft';
}
export function lines283(kind, st) {
  const S = desert283State(st);
  if (kind === 'ask') return ['森の西の土手を抜けた先、砂丘を見たかね。わしは昔、あの向こうから砂を渡ってきた。', 'あの砂の下には砂潜り……スナモグリという大トカゲが潜っておる。砂が盛り上がって寄ってきたら、そいつだ。', '足元の砂が渦を巻いたら、その場から跳び退け。飛び出した後は砂を振るって動けん。そこを斬れ。', '一頭仕留めて、鱗を持ってきてくれんか。砂除けの覆面を縫ってやろう。'];
  if (kind === 'wait') return ['スナモグリは砂丘の入口から東へ六十歩ほど、岩の転がる辺りにおる。', '晴れた日には砂の上に出て背を焼いておることもある。気づかれる前の一太刀は深く入るぞ。'];
  if (kind === 'report') return ['おお、本当に仕留めたか。その砂鱗なら上等の覆面になる。', '礼に蒼鉄を持っていけ。覆面は鱗二枚と猪の皮一枚で縫ってやる。'];
  if (LORD326.on && kind === 'craft' && S.veil && !S.shoes) return S.ld && S.ld.k ? ['砂呑みを倒しただと。……この目で見るまで、生きておるうちに聞くとは思わなんだ。', '大鱗三枚と顎骨があれば、砂渡りの沓を縫ってやる。砂の上で足が沈まなくなる。'] : ['双子の大砂丘の辺りには主がおる。砂呑み、と隊商は呼んでおった。丸太より太い蛇だ。', '馬で駆け抜ける者は襲わん。だが歩いて踏み込めば来る。', 'あれは岩には潜れん。岩を背にして、突っ込んでくるのを引きつけて避けろ。頭をぶつけて目を回す。'];
  return S.veil ? ['覆面の具合はどうだ。照り返しが和らいで、遠くまで見えるだろう。', '牙が手に入ったら根付にしてやる。潜った奴の砂の盛り上がりがよく見えるようになる。'] : ['鱗二枚と猪の皮一枚で、砂除けの覆面を縫ってやる。'];
}
export function sense283({ bask = false, speed = 0, horse = false, crouch = false, veil = false } = {}) {
  const S = DESERT283.beast.sense;
  let r = bask ? S.bask : S.base;
  if (horse) r *= S.horse; else if (speed > 4.8) r *= S.run;
  if (crouch && !horse) r *= S.crouch;
  if (veil) r *= S.veil;
  return r;
}
export function pick283(dist) {
  const B = DESERT283.beast;
  if (dist <= B.whip.at) return 'whip';
  if (dist >= B.rush.at[0] && dist <= B.rush.at[1]) return 'rush';
  return '';
}
export function cutMul283(noticed, opening) {
  if (!noticed) return DESERT283.beast.sense.sneak;
  return opening ? 1.3 : 1;
}
export function drops283(sneak) {
  const D = DESERT283.beast.drops, out = [];
  for (let i = 0; i < D.scale; i++) out.push('sunaScale283');
  for (let i = 0; i < (sneak ? D.sneakFang : D.fang); i++) out.push('sunaFang283');
  return out;
}
export const DESERT283_PAGES = [
  { id: 'suna283', name: 'スナモグリ', shape: 'newt', kill: 'suna283', home: [86, 0],
    desc: '砂の中を泳ぐ大トカゲ。目は弱いが、足音をよく聞く。ゆっくり歩けば気づかれず、走れば砂の盛り上がりがまっすぐ寄ってくる。',
    where: '森の門を西へ出た先の、最初の砂丘。',
    drops: ['sunaScale283', 'sunaFang283'],
    tells: [['tellB', '足元の砂が渦を巻いたら跳び退く。真下から飛び出す'],
      ['tellT', '尾を引いて構えたら薙ぎ払い。一歩下がる'],
      ['tellR', '喉をふくらませたら、低く突っ込んでくる。横へかわす']] },
];
export const hittable283 = (state) => !['off', 'under', 'hunt', 'tellB', 'dying', 'dead'].includes(state);
export const opening283 = (state) => state === 'brec' || state === 'wrec' || state === 'rrec';
export const onSand283 = (x, z) => DESERT283.on && Number.isFinite(x + z) && ((x > WIDE281.seam - 4 && outerDry297(x, z)) || (x > 52 && sandy386(x, z, sstep(WIDE281.seam - 11.5, WIDE281.seam - 0.5, x + (z - 108) * JOIN385.drift))));
export const crest283 = (hHere, hAround) => sstep(0.2, 2.2, fin(hHere) - fin(hAround));
