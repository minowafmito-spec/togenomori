const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const SEA304 = { on: !(Q && Q.get('sea304') === '0'), isle: 16 };
export const KINDS304 = ['sea', 'offing', 'oriver', 'opond'];
export const FISH223 = {
  on: !(Q && Q.get('fish223') === '0'),
  castMin: 1.4, castMax: 7.2, castStep: 0.4, reachOut: 1.3, standMax: 0.32,
  minDepth: { lake: 0.32, brook: 0.1, gorge: 0.28, pool: 0.28, sea: 0.3, offing: 0.3, oriver: 0.24, opond: 0.3 },
  turns: [0, 0.32, -0.32, 0.64, -0.64],
  checkEvery: 0.2,
  wait: [4.5, 11], nibbles: [0, 2], nibbleGap: [0.7, 1.6],
  waitK: { dusk: 0.85, rain: 0.8, lair: 0.75 },
  castT: 0.75,
  early: { spook: [2.5, 4.5] },
  reel: { rate: 0.34, slack: 0.05, ease: 0.9, surgeMul: 2.6, tap: 0.32, warn: 0.72, startTension: 0.25 },
  landT: 1.2,
  cook: { reach: 0.9, cookT: 2.6, cookMax: 12 },
  eat: { dur: 1.35, biteT: 0.78 },
  serpent: { riskR: 26, perS: 0.012, perSplash: 0.09, warnT: 2.2, lairR: 15 },
  maxCm: 120,
};
export const POOL_Z = 252;
export const FISH_MODELS = ['Trout', 'Carp', 'Catfish'];
export const FISH_SPECIES = {
  yamame: { name: 'ヤマメ', model: 'Trout', tint: [1, 1, 1], cm: [17, 28], reel: 1.25, pull: 0.32, surge: [0.25, 0.55], win: 0.75, meal: 'yakizakana',
    w: { brook: [70, 55], gorge: [55, 40], pool: [35, 25], oriver: [52, 38] },
    desc: '体の横に小判形の斑が並ぶ渓流の魚。流れの緩む淀みで、落ちてくる虫を待っている。', where: '森の小川の淵、渓谷の流れ。' },
  iwana: { name: 'イワナ', model: 'Trout', tint: [0.72, 0.76, 0.7], cm: [20, 34], reel: 1.05, pull: 0.42, surge: [0.3, 0.65], win: 0.7, meal: 'yakizakana',
    w: { brook: [12, 30], gorge: [42, 58], pool: [45, 55], oriver: [38, 52] },
    desc: '暗い背に白い斑点を散らした、谷の奥の魚。夕暮れになると岩陰から出てきてよく食う。', where: '渓谷の流れと淵。森の小川にもまれに上る。' },
  funa: { name: 'フナ', model: 'Carp', tint: [0.86, 0.9, 0.86], cm: [14, 26], reel: 1.2, pull: 0.3, surge: [0.18, 0.5], win: 0.8, meal: 'yakizakana',
    w: { lake: [62, 48], brook: [8, 6], oriver: [8, 6], opond: [64, 50] },
    desc: '銀色がかった平たい魚。湖の浅い岸に群れていて、浮きを小刻みに揺らす。', where: '森の湖の浅い岸。' },
  koi: { name: 'コイ', model: 'Carp', tint: [1, 0.97, 0.9], cm: [38, 64], reel: 0.78, pull: 0.55, surge: [0.42, 0.9], win: 0.65, meal: 'yakizakanaL',
    w: { lake: [30, 32], opond: [28, 30] },
    desc: '湖の底を口でさらって歩く大きな魚。掛かると重く、底へ底へと潜って糸を鳴らす。', where: '森の湖。' },
  namazu: { name: 'ナマズ', model: 'Catfish', tint: [1, 1, 1], cm: [42, 70], reel: 0.72, pull: 0.6, surge: [0.36, 1.0], win: 0.6, meal: 'yakizakanaL',
    w: { lake: [0, 14], opond: [0, 18] }, rainK: 2.2, rainDay: 4,
    desc: '平たい頭に長いひげの、ぬめった魚。昼は底の泥にひそみ、夕暮れや雨の日に餌を探しに出てくる。', where: '森の湖。夕暮れか雨の日に。' },
  ookoi: { name: '湖の主', model: 'Carp', tint: [0.8, 0.74, 0.6], cm: [92, 108], reel: 0.56, pull: 0.7, surge: [0.4, 1.0], win: 0.55, meal: '', nushi: true,
    w: { lake: [1.6, 2.6] }, lairK: 2.5,
    desc: '苔のような色をした巨大な鯉。湖が森になる前から生きているという。大蛇の岸の深みで見たという者がいる。', where: '森の湖の深み。大蛇の棲む岸の近くで掛かることがある。' },
  shakuiwana: { name: '尺岩魚', model: 'Trout', tint: [0.62, 0.64, 0.6], cm: [33, 46], reel: 0.66, pull: 0.62, surge: [0.5, 1.1], win: 0.55, meal: 'yakizakanaL',
    w: { gorge: [1.2, 2.4], pool: [4, 7], oriver: [1, 2] },
    desc: '一尺を超えた古い岩魚。顎が曲がり、淵の底の岩の下から滅多に出てこない。', where: '渓谷の奥の淵。' },
  mebaru: { name: 'メバル', model: 'Carp', tint: [0.62, 0.48, 0.64], cm: [16, 29], reel: 1.2, pull: 0.34, surge: [0.28, 0.5], win: 0.75, meal: 'yakizakana',
    w: { sea: [54, 66], offing: [24, 34] },
    desc: '目の大きな、赤茶けた磯の魚。岩の陰に群れて上を向き、日が傾くと浮いてくる。', where: '外域の浜と磯。夕暮れによく食う。' },
  kurodai: { name: 'クロダイ', model: 'Carp', tint: [0.46, 0.66, 1.7], cm: [27, 50], reel: 0.92, pull: 0.5, surge: [0.4, 0.75], win: 0.65, meal: 'yakizakanaL',
    w: { sea: [34, 24], offing: [34, 24] },
    desc: 'いぶし銀の硬い鱗と鋭い背びれの魚。貝を噛み割る顎で、掛かると岩の根へ突っ込む。', where: '外域の浜と、島のまわり。' },
  suzuki: { name: 'スズキ', model: 'Trout', tint: [0.92, 1.02, 1.12], cm: [52, 88], reel: 0.74, pull: 0.58, surge: [0.5, 0.95], win: 0.6, meal: 'yakizakanaL',
    w: { sea: [0, 4], offing: [38, 48] }, rainK: 1.5,
    desc: '銀色の長い体で潮の流れを裂く、沖の狩人。掛かると水面を割って首を振り、針を外そうとする。', where: '礁の外の島のまわり。夕暮れには浜へ寄ることもある。' },
  ishinagi: { name: '沖の主', model: 'Carp', tint: [0.27, 0.34, 0.8], cm: [94, 118], reel: 0.52, pull: 0.72, surge: [0.42, 1.05], win: 0.55, meal: '', nushi: true,
    w: { offing: [2.2, 4] },
    desc: '礁の外の深みに棲む、煤けた色の巨魚イシナギ。舟で渡った者の竿にだけ、まれに掛かる。', where: '礁の外の島のまわり。一日に一度きり。' },
};
export const FISH_IDS = Object.keys(FISH_SPECIES);
export const FOOD223 = {
  yakizakana: { name: '焼き魚', short: '焼き魚', heal: 25, desc: '串に刺して火であぶった魚。食べると体力が少し戻る。' },
  yakizakanaL: { name: '大きな焼き魚', short: '大焼き魚', heal: 40, st: 40, desc: '脂ののった大きな魚の塩焼き。食べるとすぐに体力とスタミナが戻る。' },
};
export const FOOD_IDS = Object.keys(FOOD223);
export function eatWasted225(id, hp, maxHp, st, maxSt) {
  const Fd = Object.hasOwn(FOOD223, id) ? FOOD223[id] : null;
  if (!Fd || !Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || hp < maxHp) return false;
  return !Fd.st || st >= maxSt;
}
export function biteFish223(id, inv, H) {
  if (!FOOD_IDS.includes(id) || fin(inv[id]) < 1 || eatWasted225(id, H.hp, H.maxHp, H.st, H.maxSt)) return false;
  const food = FOOD223[id];
  inv[id]--;
  H.hp = Math.min(H.maxHp, fin(H.hp) + food.heal);
  if (food.st) H.st = Math.min(H.maxSt, fin(H.st) + food.st);
  return true;
}
export const FISH_ITEMS = {};
for (const id of FISH_IDS) FISH_ITEMS[id] = { name: FISH_SPECIES[id].name, short: FISH_SPECIES[id].name, fish: true };
for (const id of FOOD_IDS) FISH_ITEMS[id] = { name: FOOD223[id].name, short: FOOD223[id].short, food: true };
export const FISH_ITEM_IDS = Object.keys(FISH_ITEMS);
export const FISH_PAGES223 = FISH_IDS.map((id) => ({ id: 'fish:' + id, name: FISH_SPECIES[id].name, shape: 'fish', fish: true, kill: 'fish:' + id,
  boss: !!FISH_SPECIES[id].nushi, desc: FISH_SPECIES[id].desc, where: FISH_SPECIES[id].where, drops: [] }));
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function kindAt(source, z) {
  if (source === 'lake') return 'lake';
  if (source === 'brook') return 'brook';
  if (KINDS304.includes(source)) return source;
  if (source === 'valley') return fin(z) > POOL_Z ? 'pool' : 'gorge';
  return '';
}
export function weightsFor(kind, { dusk = false, rain = false, lair = 0, nushiToday = false } = {}) {
  const out = [];
  for (const id of FISH_IDS) {
    const S = FISH_SPECIES[id], w0 = S.w[kind];
    if (!w0) continue;
    let w = dusk ? w0[1] : w0[0];
    if (rain && S.rainK) w = Math.max(w, S.rainDay || 0) * S.rainK;
    if (S.lairK) w *= 1 + (S.lairK - 1) * clamp(fin(lair), 0, 1);
    if (S.nushi && nushiToday) w = 0;
    if (w > 0) out.push([id, w]);
  }
  return out;
}
export function rollSpecies(kind, opts = {}, r = Math.random()) {
  const ws = weightsFor(kind, opts);
  let sum = 0;
  for (const [, w] of ws) sum += w;
  if (!(sum > 0)) return '';
  let x = clamp(fin(r), 0, 0.999999) * sum;
  for (const [id, w] of ws) { if (x < w) return id; x -= w; }
  return ws[ws.length - 1][0];
}
export function rollSize(id, r = Math.random()) {
  const S = FISH_SPECIES[id];
  if (!S) return 0;
  const u = Math.pow(clamp(fin(r), 0, 1), 1.6);
  return Math.round((S.cm[0] + (S.cm[1] - S.cm[0]) * u) * 10) / 10;
}
export function waitFor({ dusk = false, rain = false, lair = 0 } = {}, r = Math.random()) {
  const T = FISH223;
  let w = T.wait[0] + (T.wait[1] - T.wait[0]) * clamp(fin(r), 0, 1);
  if (dusk) w *= T.waitK.dusk;
  if (rain) w *= T.waitK.rain;
  w *= 1 - (1 - T.waitK.lair) * clamp(fin(lair), 0, 1);
  return w;
}
export function reelStep(s, held, dt, id) {
  const S = FISH_SPECIES[id], R = FISH223.reel;
  if (!S || !(dt > 0)) return '';
  const mul = s.surge > 0 ? R.surgeMul : 1;
  if (held) {
    s.p += R.rate * S.reel * dt * (s.surge > 0 ? 0.35 : 1);
    s.k += S.pull * mul * dt;
  } else {
    s.p -= R.slack * dt * (s.surge > 0 ? 2.2 : 1);
    s.k -= R.ease * dt * (s.surge > 0 ? 0.45 : 1);
  }
  s.p = clamp(fin(s.p), 0, 1);
  s.k = clamp(fin(s.k), 0, 1);
  if (s.surge > 0) s.surge = Math.max(0, s.surge - dt);
  if (s.k >= 1) return 'snap';
  if (s.p >= 1) return 'landed';
  return '';
}
export function cookPlan(inv, max = FISH223.cook.cookMax) {
  const plan = { from: {}, to: {}, n: 0 };
  if (!inv || typeof inv !== 'object') return plan;
  for (const id of FISH_IDS) {
    const S = FISH_SPECIES[id];
    let c = Math.floor(fin(inv[id]));
    if (!S.meal || !(c > 0)) continue;
    c = Math.min(c, max - plan.n);
    if (c <= 0) break;
    plan.from[id] = c;
    plan.to[S.meal] = (plan.to[S.meal] || 0) + c;
    plan.n += c;
  }
  return plan;
}
export function applyCook(inv, plan) {
  if (!inv || !plan) return 0;
  const ids = Object.keys(plan.from);
  for (const id of ids) if (fin(inv[id]) < plan.from[id]) return 0;
  for (const id of ids) inv[id] -= plan.from[id];
  for (const id of Object.keys(plan.to)) inv[id] = fin(inv[id]) + plan.to[id];
  return plan.n;
}
export function cleanFish223(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src) || !src.best || typeof src.best !== 'object' || Array.isArray(src.best)) return null;
  const best = {};
  for (const id of FISH_IDS) {
    if (!Object.hasOwn(src.best, id)) continue;
    const v = Number(src.best[id]);
    if (Number.isFinite(v) && v > 0) best[id] = Math.round(Math.min(FISH223.maxCm, v) * 10) / 10;
  }
  return Object.keys(best).length ? { best } : null;
}
export const lairK223 = (d) => clamp(1 - fin(d, 1e9) / FISH223.serpent.riskR, 0, 1);
