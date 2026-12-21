import { QUEST232, REQ232 } from './quest232-data.js';
import { QUEST233, gate233, pool233, post233, prune233, clean233 } from './quest233.js';
import { BEAST233, BEAST233_REQS } from './beast233-data.js';
import { WILD236, WILD236_REQS, WILD236_OFFERS } from './wild236-data.js';
import { SEA304 } from './fish223-data.js';
import { HOUND269, REQ269 } from './hound269-data.js';
import { TRAP264, REQ264 } from './trap264-data.js';
import { REVISIT234, REQ234 } from './revisit234-data.js';
const Q231 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const int = (v, lo, hi) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo; };
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const QUEST231 = {
  on: !/[?&]quest231=0\b/.test(Q231),
  file: 'quest231',
  bladeFile: 'quest231w',
  slots: 3,
  blade: 'musubi', bladeAt: 8,
  rareAt: 3,
  max: { trust: 999, day: 99999, n: 99, done: 999, seq: 1e9 },
  board: { at: [4.6, 10.4], face: [1.5, 8.4], r: 2.6, col: [[0.55, 0.22], [-0.55, 0.22]] },
  ventR: 2.4, ventYield: 2,
};
export const QUEST231_ITEMS = {
  sulphur231: { name: '湯の沢の硫黄', short: '硫黄', model: 'OreChunk', tint: 0xd8c24a, scale: 0.75 },
};
export const QUEST231_IDS = Object.keys(QUEST231_ITEMS);
export const QUEST231_SOURCE = { sulphur231: '湯の沢で湯気を吹く岩（噴気孔）を F で削る。一つの岩から一日に二つ。休み処で休むとまた採れる' };
export const VENTS231 = [[13, 362], [31, 362], [-19, 378]];
export const CHARMS231 = {
  stamina: { name: '狩人の守り', short: '狩人', note: 'スタミナの戻りが四割速い', fx: { st: 0.4 } },
  heal: { name: '薬師の守り', short: '薬師', note: '5秒傷を受けなければ、体力が1秒に1ずつ戻る（最大の6割まで）', fx: { heal: 1, after: 5, cap: 0.6 } },
  stone: { name: '岩の守り', short: '岩', note: '受けた傷の一割五分がすぐにふさがる', fx: { guard: 0.15 } },
  gale: { name: '疾風の守り', short: '疾風', note: '回避で使うスタミナが三割軽い', fx: { dodge: 0.3 } },
  cape: { name: '岬の守り', short: '岬', note: 'スタミナの戻りが二割五分速く、回避が一割五分軽く、受けた傷の八分がすぐにふさがる', fx: { st: 0.25, dodge: 0.15, guard: 0.08 }, at: 'shrine' },
};
export const CHARM_IDS231 = Object.keys(CHARMS231).filter((c) => !CHARMS231[c].at);
export function charmFx231(id, k = 1) {
  const c = typeof id === 'string' && Object.hasOwn(CHARMS231, id) ? CHARMS231[id].fx : null;
  const m = Number.isFinite(k) && k > 0 ? k : 1;
  return {
    st: c && c.st ? c.st * m : 0,
    heal: c && c.heal ? c.heal * m : 0,
    after: c && c.after ? c.after : 0,
    cap: c && c.cap ? c.cap : 0,
    guard: c && c.guard ? Math.min(0.6, c.guard * m) : 0,
    dodge: c && c.dodge ? Math.min(0.9, c.dodge * m) : 0,
  };
}
export const QUEST231_WEAPONS = {
  musubi: {
    name: '里刃「結」', short: '結', model: 'MusubiBlade', file: 'quest231w', stand: 'OriBlade', scale: 1, power: 46, reach: 2.75, chargeTime: 0.7,
    gift: '掲示板の依頼を重ねて得た、里の信頼のしるし。鍛え直しはきかない',
    trait: { name: '結', beast: 'すべての獲物', note: '里の者が一人ひと筋ずつ布を結んだ刃。手にしていると、身につけた守りの効き目が倍になる', charm: 2 },
  },
};
export function hiddenQuest231(id, owned, on = QUEST231.on) {
  if (id !== QUEST231.blade) return false;
  return !on || !(Array.isArray(owned) && owned.includes(id));
}
export const REQ231 = [
  { id: 'deer', title: '鹿の皮を三枚', kind: 'deliver', item: 'deerHide', n: 3, gate: [], trust: 1, items: { ore: 2 }, charm: 'stamina', alt: { ore: 1 },
    from: '里の皮なめし', hint: '鹿なら森の西の草地だ。群れの端の一頭を、気づかれる前に回りこんで仕留めるといい。' },
  { id: 'pheasant', title: '雉の尾羽を三本', kind: 'deliver', item: 'pheasantFeather', n: 3, gate: [], trust: 1, items: { chippedTusk: 1 },
    from: '矢羽根づくりの爺', hint: '雉は門を出てすぐの藪や、森の東の明るい所で餌をついばんでいる。飛び立つ前に近づくことだ。' },
  { id: 'boar', title: 'トゲオイノシシを二頭', kind: 'hunt', target: 'boar', n: 2, gate: [], trust: 2, items: { chippedTusk: 1, ore: 2 }, charm: 'stone', alt: { chippedTusk: 1 },
    from: '畑の衆', hint: '広場の主は、一度拠点に戻ればまた現れる。二頭となると根気がいるな。' },
  { id: 'wolf', title: '狼の毛皮を二枚', kind: 'deliver', item: 'wolfPelt', n: 2, gate: ['r:vale', 'p:wolf'], trust: 1, items: { ore: 2 }, charm: 'gale', alt: { deerAntler: 1 },
    from: '炭焼きの夫婦', hint: '谷へ下る草地に狼の群れが回っている。囲まれる前に一頭ずつだ。' },
  { id: 'crab', title: '沢蟹を四匹', kind: 'hunt', target: 'crab', n: 4, gate: ['r:ford', 'p:crab'], trust: 1, items: { nushiFang: 1 },
    from: '渡しの手伝い', hint: '渡し場の浅瀬の沢蟹だ。正面の甲羅は硬い。溜めて斬れば裏返る。' },
  { id: 'funa', title: '湖のフナを三匹', kind: 'deliver', item: 'funa', n: 3, gate: ['r:lake', 'p:fish:funa'], trust: 1, items: { ore: 1, deerAntler: 1 }, charm: 'heal', alt: { ore: 2 },
    from: '病み上がりの婆さま', hint: '湖のほとりでフナが釣れる。浮きが沈んだら、すかさず合わせることだ。' },
  { id: 'bear', title: '熊を一頭', kind: 'hunt', target: 'bear', n: 1, gate: ['p:bear'], trust: 1, items: { ore: 3 },
    from: '山の見回り', hint: '森の北西の奥と、谷の岩陰に熊が棲みついている。立ち上がったら一歩引け。' },
  { id: 'nushi', title: '淵ヌシを討て', kind: 'hunt', target: 'nushi', n: 1, gate: ['r:pool', 'p:nushi'], trust: 2, items: { dryScale: 1, ore: 1 },
    from: '谷の漁師たち', hint: '淵ヌシは谷の奥の淵だ。陸に引き上げて乾かせば、伏せて喘ぐ。' },
  { id: 'hihi', title: '大狒々を討て', kind: 'hunt', target: 'hihi', n: 1, gate: ['q:q.lookout.hihi', 'p:hihi'], trust: 2, items: { silverMane: 1 },
    from: '高台の見張り', hint: '岩棚の大狒々がまた石を投げている。岩を担いだら胸ががら空きだ。' },
  { id: 'ten', title: 'テンの毛皮を二枚', kind: 'deliver', item: 'tenPelt', n: 2, gate: ['yu'], trust: 1, items: { gamaGland: 1 },
    from: '湯守の婆', hint: '湯の沢の岩場のテンは逃げ足が速い。立ち止まって振り返る癖がある。そこを狙え。' },
  { id: 'sulphur', title: '湯の沢の硫黄を三つ', kind: 'deliver', item: 'sulphur231', n: 3, gate: ['yu'], trust: 1, items: { emberCore: 1 },
    from: '里の薬師', hint: '湯の沢で湯気を吹く岩に、黄色い硫黄がこびりついている。削って持ち帰るといい。' },
  { id: 'mamushi', title: '蝮の皮を二枚', kind: 'deliver', item: 'mamushiSkin', n: 2, gate: ['yu'], trust: 1, items: { ore: 2 },
    from: '薬酒の蔵元', hint: '湯の沢の葦の中に蝮がいる。鎌首をもたげたら一歩引いて、打ち終わりを斬れ。' },
  { id: 'gama', title: '大蝦蟇を討て', kind: 'hunt', target: 'gama', n: 1, gate: ['yu'], trust: 2, items: { emberCore: 1, ore: 2 },
    from: '湯治の客', hint: '湯の沢の奥の湯溜まりに大蝦蟇がいる。喉がふくらんだら前に立つな。' },
  { id: 'plume', title: '大熊鷹の風切羽を一枚', kind: 'deliver', item: 'washiPlume', n: 1, gate: ['p:eagle'], trust: 2, items: { silverMane: 1 },
    from: '弓師', hint: '高台の空を回る大熊鷹だ。低く滑ってくるところに溜めを合わせろ。' },
  { id: 'orochi', title: '大蛇の鱗を二枚', kind: 'deliver', item: 'orochiScale', n: 2, gate: ['p:serpent'], trust: 2, items: { dryScale: 1 },
    from: '社の神主', hint: '湖の大蛇の鱗だ。夕暮れの湖に気をつけろ。' },
  { id: 'onikuma', title: '鬼熊を討て', kind: 'hunt', target: 'onikuma', n: 1, gate: ['p:onikuma'], trust: 2, items: { emberCore: 1, ore: 2 },
    from: '木こりの衆', hint: '鬼熊の爪痕が森の奥に増えている。近寄るなら覚悟していけ。' },
];
if (SEA304.on) REQ231.push(
  { id: 'iso304', title: '磯のメバルを二匹', kind: 'deliver', item: 'mebaru', n: 2, gate: ['out', 'p:fish:mebaru'], trust: 1, items: { ore: 2 },
    from: '里の煮売り屋', hint: '砂漠を西へ越えた先に海がある。浜の岩のそばで竿を出せば、メバルが掛かる。夕暮れならなおいい。' },
  { id: 'oki304', title: '沖の島のスズキを一本', kind: 'deliver', item: 'suzuki', n: 1, gate: ['p:fish:mebaru', 'p:fish:kurodai'], trust: 2, items: { chippedTusk: 2, ore: 2 },
    from: '海を見て育った婆さま', hint: 'スズキは礁の外だ。舟小屋の下の浜に丸木舟がある。島まで漕いで、島の岸から竿を出せ。' },
);
if (QUEST232.on) REQ231.push(...REQ232);
if (BEAST233.on) REQ231.push(...BEAST233_REQS);
if (WILD236.on) REQ231.push(...WILD236_REQS);
if (TRAP264.on) REQ231.push(...REQ264);
if (HOUND269.on) REQ231.push(...REQ269);
if (REVISIT234.on) REQ231.push(...REQ234);
const REQ_BY = Object.fromEntries(REQ231.map((r) => [r.id, r]));
export const reqById231 = (id) => (typeof id === 'string' && Object.hasOwn(REQ_BY, id) ? REQ_BY[id] : null);
export function gateOpen231(r, ctx = {}) {
  if (!r) return false;
  if (QUEST233.on) { const g = gate233(r, ctx, gateOpen231); if (g !== null) return g; }
  if (!r.gate.length) return true;
  const c = ctx || {};
  for (const g of r.gate) {
    if (g === 'yu') { if (c.area && ((c.found && (c.found('r:yunosawa') || c.found('f:yunosawa'))) || (c.seen && (c.seen('gama') || c.seen('ten'))))) return true; continue; }
    if (g === 'out') { if (c.outer && c.outer()) return true; continue; }
    const k = g.slice(0, 2), v = g.slice(2);
    if ((k === 'r:' || k === 'f:') && c.found && c.found(g)) return true;
    if (k === 'p:' && c.seen && c.seen(v)) return true;
    if (k === 'q:' && c.quest && c.quest(v)) return true;
  }
  return false;
}
export const PEDDLER231 = { id: 'tabi231', name: '担ぎ商人の弥助', sites: ['path', 'vale', null, 'ford'], offers: 3, dist: 5.6 };
export const peddlerSite231 = (day) => { const S = PEDDLER231.sites, d = int(day, 0, QUEST231.max.day); return S[d % S.length]; };
export const OFFERS231 = [
  { id: 'o.deer', give: { deerHide: 2 }, get: { ore: 1 } },
  { id: 'o.small', give: { hareFur: 1, foxPelt: 1 }, get: { ore: 2 } },
  { id: 'o.feather', give: { pheasantFeather: 3 }, get: { chippedTusk: 1 } },
  { id: 'o.crab', give: { crabShell: 3 }, get: { nushiFang: 1 } },
  { id: 'o.wolf', give: { wolfPelt: 2 }, get: { deerAntler: 2 } },
  { id: 'o.bear', give: { bearPelt: 1 }, get: { ore: 3 } },
  { id: 'o.sulphur', give: { sulphur231: 2 }, get: { ore: 2 } },
  { id: 'o.hide', give: { hide: 2 }, get: { wolfPelt: 1 } },
  { id: 'o.tusk', give: { tusk: 2 }, get: { crabShell: 2 } },
  { id: 'r.ember', give: { sulphur231: 3, ore: 2 }, get: { emberCore: 1 }, rare: true },
  { id: 'r.silver', give: { bearClaw: 1, ore: 3 }, get: { silverMane: 1 }, rare: true },
  { id: 'r.dry', give: { nushiHide: 2, crabShell: 2 }, get: { dryScale: 1 }, rare: true },
  { id: 'r.brow', give: { deerAntler: 2, tusk: 2 }, get: { hihiBrow: 1 }, rare: true },
];
if (WILD236.on) OFFERS231.push(...WILD236_OFFERS);
const OFFER_BY = Object.fromEntries(OFFERS231.map((o) => [o.id, o]));
export const offerById231 = (id) => (typeof id === 'string' && Object.hasOwn(OFFER_BY, id) ? OFFER_BY[id] : null);
const COMMON = OFFERS231.filter((o) => !o.rare), RARE = OFFERS231.filter((o) => o.rare);
export function offersFor231(day, trust) {
  const d = int(day, 0, QUEST231.max.day), r = rng231(d * 7919 + 17), pool = COMMON.slice(), out = [];
  while (out.length < PEDDLER231.offers && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
  if (fin(trust) >= QUEST231.rareAt) out.push(RARE[d % RARE.length].id);
  return out;
}
export function createQuest231() {
  return { day: 0, trust: 0, board: [], done: {}, n: 0, charms: [], wear: '', blade: 0, met: 0, traded: [], dug: [], seq: 0 };
}
export function cleanQuest231(src) {
  const out = createQuest231();
  if (!isObj(src)) return out;
  const M = QUEST231.max;
  out.day = int(src.day, 0, M.day); out.trust = int(src.trust, 0, M.trust); out.n = int(src.n, 0, M.done * 20); out.seq = int(src.seq, 0, M.seq);
  out.blade = src.blade ? 1 : 0; out.met = src.met ? 1 : 0;
  if (Array.isArray(src.board)) {
    for (const b of src.board) {
      if (out.board.length >= QUEST231.slots) break;
      const id = isObj(b) ? b.id : b;
      if (!reqById231(id) || out.board.some((x) => x.id === id)) continue;
      const take = isObj(b) && b.take ? 1 : 0;
      out.board.push({ id, take, n: take ? int(b.n, 0, M.n) : 0 });
    }
  }
  if (isObj(src.done)) for (const k of Object.keys(src.done)) if (reqById231(k)) { const v = int(src.done[k], 0, M.done); if (v) out.done[k] = v; }
  if (QUEST233.on) clean233(src, out, reqById231);
  if (Array.isArray(src.charms)) for (const c of src.charms) if (Object.hasOwn(CHARMS231, c) && !out.charms.includes(c)) out.charms.push(c);
  out.wear = typeof src.wear === 'string' && out.charms.includes(src.wear) ? src.wear : '';
  if (Array.isArray(src.traded)) for (const t of src.traded) if (offerById231(t) && !out.traded.includes(t)) out.traded.push(t);
  if (Array.isArray(src.dug)) for (const g of src.dug) {
    const i = Array.isArray(g) ? int(g[0], -1, VENTS231.length) : -1;
    if (i >= 0 && i < VENTS231.length && !out.dug.some((x) => x[0] === i)) out.dug.push([i, int(g[1], 0, QUEST231.ventYield)]);
  }
  return out;
}
export function saveQuest231(src) {
  const s = cleanQuest231(src);
  const empty = !s.day && !s.trust && !s.board.length && !s.n && !s.charms.length && !s.blade && !s.met && !s.traded.length && !s.dug.length && !s.seq;
  return empty ? null : s;
}
export function rng231(seed) {
  let a = (Math.floor(fin(seed)) >>> 0) || 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function fillBoard231(S, ctx = {}, not = '') {
  const added = [];
  if (QUEST233.on) prune233(S, (r) => gateOpen231(r, ctx), reqById231);
  for (let guard = 0; S.board.length < QUEST231.slots && guard < 8; guard++) {
    const open = REQ231.filter((r) => gateOpen231(r, ctx) && !S.board.some((b) => b.id === r.id));
    const pool0 = open.length > 1 ? open.filter((r) => r.id !== not) : open;
    const pool = QUEST233.on ? pool233(S, pool0) : pool0;
    if (!pool.length) break;
    let sum = 0;
    for (const r of pool) sum += S.done[r.id] ? 1 : 3;
    const x = rng231(S.seq * 2654435761 + 12345)() * sum;
    S.seq = Math.min(QUEST231.max.seq, S.seq + 1);
    let acc = 0, pick = pool[pool.length - 1];
    for (const r of pool) { acc += S.done[r.id] ? 1 : 3; if (x < acc) { pick = r; break; } }
    if (QUEST233.on) post233(S, pick.id);
    S.board.push({ id: pick.id, take: 0, n: 0 });
    added.push(pick.id);
  }
  return added;
}
export function newDay231(S, ctx = {}) {
  S.day = Math.min(QUEST231.max.day, S.day + 1);
  S.traded.length = 0; S.dug.length = 0;
  S.board = S.board.filter((b) => b.take);
  return fillBoard231(S, ctx);
}
export function take231(S, i) {
  const b = S.board[i];
  if (!b) return { ok: false, why: 'none' };
  if (b.take) return { ok: false, why: 'taken' };
  b.take = 1; b.n = 0;
  return { ok: true, id: b.id };
}
export function drop231(S, i) {
  const b = S.board[i];
  if (!b || !b.take) return false;
  b.take = 0; b.n = 0;
  return true;
}
export function onKill231(S, kind, info) {
  const out = [];
  for (const b of S.board) {
    const r = reqById231(b.id);
    if (!b.take || !r || r.kind !== 'hunt' || r.target !== kind || b.n >= r.n) continue;
    if (r.cond && !(info && info[r.cond])) continue;
    b.n = Math.min(QUEST231.max.n, b.n + 1);
    out.push({ id: b.id, have: b.n, need: r.n });
  }
  return out;
}
export function progress231(S, inv, i) {
  const b = S.board[i], r = b ? reqById231(b.id) : null;
  if (!r) return { have: 0, need: 0, ready: false };
  const have = r.kind === 'deliver' ? int(inv && inv[r.item], 0, 99999) : b.n;
  return { have, need: r.n, ready: !!b.take && have >= r.n };
}
export function signature231(S, inv) {
  let s = S.board.length * 7 + S.n * 131 + S.trust * 17 + S.day * 29 + (S.charms.length * 3 + (S.wear ? 1 : 0)) * 1009;
  for (let i = 0; i < S.board.length; i++) {
    const b = S.board[i], r = reqById231(b.id);
    if (!r) continue;
    const h = r.kind === 'deliver' ? Math.min(r.n, int(inv && inv[r.item], 0, 99)) : b.n;
    s = (s * 31 + REQ231.indexOf(r) * 13 + b.take * 7 + h * 3 + i) % 1000000007;
  }
  return s;
}
const addTo = (inv, id, n) => { inv[id] = int(inv[id], 0, 9999) + n; };
export function turnIn231(S, inv, i, ctx = {}) {
  const b = S.board[i], r = b ? reqById231(b.id) : null;
  if (!r || !progress231(S, inv, i).ready) return { ok: false, req: r, items: [], charm: '', trust: 0, blade: false, added: [] };
  if (r.kind === 'deliver') inv[r.item] = Math.max(0, int(inv[r.item], 0, 99999) - r.n);
  let charm = '';
  let items = r.items;
  if (r.charm && !S.charms.includes(r.charm)) { charm = r.charm; S.charms.push(charm); if (!S.wear) S.wear = charm; }
  else if (r.charm && r.alt) items = { ...r.items, ...Object.fromEntries(Object.entries(r.alt).map(([k, v]) => [k, (r.items[k] || 0) + v])) };
  const list = Object.entries(items);
  for (const [it, n] of list) addTo(inv, it, n);
  S.trust = Math.min(QUEST231.max.trust, S.trust + r.trust);
  S.done[r.id] = Math.min(QUEST231.max.done, (S.done[r.id] || 0) + 1);
  S.n = Math.min(QUEST231.max.done * 20, S.n + 1);
  let blade = false;
  if (!S.blade && S.trust >= QUEST231.bladeAt) { S.blade = 1; blade = true; }
  S.board.splice(i, 1);
  const added = fillBoard231(S, ctx, r.id);
  return { ok: true, req: r, items: list, charm, trust: r.trust, blade, added };
}
export function wear231(S, id) {
  if (!id || id === S.wear) S.wear = '';
  else if (S.charms.includes(id)) S.wear = id;
  return S.wear;
}
export function canTrade231(S, inv, id) {
  const o = offerById231(id);
  if (!o || !offersFor231(S.day, S.trust).includes(id)) return 'gone';
  if (S.traded.includes(id)) return 'traded';
  for (const [it, n] of Object.entries(o.give)) if (int(inv && inv[it], 0, 99999) < n) return 'lack';
  return '';
}
export function trade231(S, inv, id) {
  const why = canTrade231(S, inv, id);
  if (why) return { ok: false, why };
  const o = offerById231(id);
  for (const [it, n] of Object.entries(o.give)) inv[it] = int(inv[it], 0, 99999) - n;
  for (const [it, n] of Object.entries(o.get)) addTo(inv, it, n);
  S.traded.push(id);
  return { ok: true, why: '', offer: o };
}
export function hintFor231(S) {
  let fall = null;
  for (const b of S.board) { const r = reqById231(b.id); if (!r || !r.hint) continue; if (!b.take) return r; fall = fall || r; }
  return fall;
}
export function dig231(S, inv, i) {
  if (!(i >= 0 && i < VENTS231.length)) return 0;
  const e = S.dug.find((g) => g[0] === i);
  const left = QUEST231.ventYield - (e ? e[1] : 0);
  if (left <= 0) return 0;
  if (e) e[1] = QUEST231.ventYield; else S.dug.push([i, QUEST231.ventYield]);
  addTo(inv, 'sulphur231', left);
  return left;
}
export const ventLeft231 = (S, i) => { const e = S.dug.find((g) => g[0] === i); return QUEST231.ventYield - (e ? e[1] : 0); };
