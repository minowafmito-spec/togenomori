import { AREA227_ITEMS, AREA227_WEAPONS } from './area227-data.js';
import { QUEST231_ITEMS, QUEST231_WEAPONS } from './quest231-data.js';
import { BEAST233_ITEMS, BEAST233_WEAPONS } from './beast233-data.js';
import { WILD236_ITEMS } from './wild236-data.js';
import { REVISIT234_ITEMS, REVISIT234_WEAPONS } from './revisit234-data.js';
import { OIKAKU260_ITEMS, OIKAKU260_WEAPONS } from './oikaku260-data.js';
import { TRAP264_ITEMS } from './trap264-data.js';
import { COOK286_ITEMS } from './cook286-data.js';
import { NIGHT279_ITEMS } from './night279-data.js';
import { DESERT283_ITEMS } from './desert283-data.js';
import { LORD326_ITEMS } from './lord326-data.js';
import { CRAB331_ITEMS } from './crab331-data.js';
import { EASE345 } from './set345.js';
import './revisit257-data.js';
import './revisit258-data.js';
export const ITEMS = {
  hide: { name: 'トゲオイノシシの皮', short: '皮', model: 'Hide' },
  tusk: { name: 'トゲオイノシシの牙', short: '牙', model: 'Tusk', tint: 0xf2d29a, scale: 1.5 },
  spine: { name: '熾火のトゲ', short: 'トゲ', model: 'Spine' },
  chippedTusk: { name: '欠けた大牙', short: '欠牙', model: 'Tusk', tint: 0xff9a4a, scale: 1.2 },
  ore: { name: '蒼鉄鉱', short: '蒼鉄', model: 'OreChunk' },
  nushiHide: { name: '淵ヌシの皮', short: '淵皮', model: 'Hide', tint: 0x5d6a52, scale: 1.25 },
  nushiFang: { name: '淵ヌシの牙', short: '淵牙', model: 'Tusk', tint: 0xdcd8c4, scale: 1.1 },
};
export const CRITTER_ITEMS = {
  wolfPelt: { name: '狼の毛皮', short: '狼皮', model: 'Hide', tint: 0x8d9094 },
  pigletMeat: { name: '幼獣の肉', short: '幼肉', model: 'Hide', tint: 0xb86a5a, scale: 0.6 },
  crabShell: { name: '沢蟹の甲殻', short: '甲殻', model: 'Hide', tint: 0x9a5a3c, scale: 0.7 },
  serowHorn: { name: 'カモシカの角', short: '角', model: 'Tusk', tint: 0x4a4038, scale: 1.1 },
  juvenileSkin: { name: '淵ノ子の粘皮', short: '粘皮', model: 'Hide', tint: 0x55664c, scale: 0.8 },
  deerHide: { name: '鹿の皮', short: '鹿皮', model: 'Hide', tint: 0x9a6238 },
  deerAntler: { name: '鹿の角', short: '鹿角', model: 'Tusk', tint: 0x8a6a48, scale: 1.3 },
  hareFur: { name: '野兎の毛皮', short: '兎皮', model: 'Hide', tint: 0xa08a6c, scale: 0.6 },
  foxPelt: { name: '狐の毛皮', short: '狐皮', model: 'Hide', tint: 0xc0702e, scale: 0.75 },
  pheasantFeather: { name: '雉の尾羽', short: '雉羽', model: 'Spine', tint: 0x6a5a3a, scale: 1.2 },
  bearPelt: { name: '熊の毛皮', short: '熊皮', model: 'Hide', tint: 0x2a2624, scale: 1.3 },
  bearClaw: { name: '熊の爪', short: '熊爪', model: 'Tusk', tint: 0x3a342e, scale: 0.8 },
};
for (const [id, def] of Object.entries(CRITTER_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
export const HIHI_ITEMS = {
  hihiPelt: { name: '大狒々の剛毛', short: '剛毛', model: 'Hide', tint: 0x8a8478 },
  hihiFang: { name: '大狒々の犬歯', short: '犬歯', model: 'Tusk', tint: 0xe8dcc0, scale: 0.9 },
  hihiBrow: { name: '大狒々の額骨', short: '額骨', model: 'Tusk', tint: 0xcfc3a8, scale: 1.2 },
};
for (const [id, def] of Object.entries(HIHI_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
export const BRANCH_ITEMS = {
  emberCore: { name: '熾芯', short: '熾芯', model: 'Tusk', tint: 0xff6a24, scale: 0.75 },
  dryScale: { name: '淵ヌシの涸鱗', short: '涸鱗', model: 'Hide', tint: 0xb9b29c, scale: 0.55 },
  silverMane: { name: '大狒々の銀鬣', short: '銀鬣', model: 'Hide', tint: 0xd6dbe0, scale: 0.75 },
  makamiMane: { name: '大口真神の白鬣', short: '白鬣', model: 'Hide', tint: 0xe4e2dc, scale: 0.95 },
  makamiFang: { name: '大口真神の牙', short: '真神牙', model: 'Tusk', tint: 0xf0e6cc, scale: 1.35 },
  makamiClaw: { name: '大口真神の爪', short: '真神爪', model: 'Tusk', tint: 0x3c3834, scale: 0.85 },
};
for (const [id, def] of Object.entries(BRANCH_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
const nn = (x) => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };
export const emberCoreDrops = (crashes) => Math.min(2, nn(crashes));
export const dryScaleDrops = (o) => (o && o.taken && (o.tired || o.tiredKill) ? 1 + (o.tiredKill ? 1 : 0) : 0);
export const silverManeDrops = (o) => (o && o.silver ? 1 + (nn(o.interrupts) > 0 ? 1 : 0) : 0);
export const TALLY_KEYS = ['tempered', 'nushi', 'hihi', 'silver'];
export const TALLY_MAX = 9999;
export function createTally() { return { tempered: 0, nushi: 0, hihi: 0, silver: 0 }; }
export function tallyKill(t, kind, info) {
  if (!t || typeof t !== 'object') return t;
  const bump = (k) => { const v = nn(t[k]); t[k] = Math.min(TALLY_MAX, v + 1); };
  if (kind === 'boar' && info && info.tempered) bump('tempered');
  else if (kind === 'nushi') bump('nushi');
  else if (kind === 'hihi') { bump('hihi'); if (info && info.silver) bump('silver'); }
  return t;
}
export const PROGRESS = { done: new Set() };
export function setProgress(keys) {
  PROGRESS.done.clear();
  if (keys) for (const k of keys) if (typeof k === 'string') PROGRESS.done.add(k);
  return PROGRESS.done;
}
export const isUnlocked = (key) => !key || PROGRESS.done.has(key);
export const WEAPONS = {
  hunter: { name: '狩人の鉈', model: 'HunterBlade', power: 22, reach: 2.3, chargeTime: 0.95 },
  fang: {
    name: '牙鉈「熾」', model: 'FangBlade', power: 40, reach: 2.75, chargeTime: 1.0,
    recipe: { tusk: 2, hide: 1, spine: 1 },
  },
  blaze: {
    name: '熾牙大鉈「焔」', model: 'HomuraBlade', file: 'weapons220', stand: 'FangBlade', scale: 1.12, power: 46, reach: 2.9, chargeTime: 0.9,
    recipe: { chippedTusk: 2, tusk: 1, hide: 1 },
    reforge: {
      step: 5,
      recipes: [
        { tusk: 3, hide: 2, spine: 1 },
        { tusk: 4, hide: 3, spine: 1, chippedTusk: 1 },
        { tusk: 5, hide: 4, spine: 2, chippedTusk: 2 },
      ],
    },
  },
  sei: {
    name: '蒼鉄鉈「瀬」', model: 'SeiBlade', file: 'weapons220', stand: 'HunterBlade', scale: 1.05, power: 31, reach: 2.5, chargeTime: 0.62,
    recipe: { ore: 5 },
    reforge: {
      step: 4, unlock: 'q.ferry.crab',
      recipes: [
        { ore: 3, crabShell: 2 },
        { ore: 4, crabShell: 2, wolfPelt: 2 },
        { ore: 5, serowHorn: 1, hihiPelt: 2 },
      ],
    },
  },
  ori: {
    name: '淵牙鉈「澱」', model: 'OriBlade', scale: 1.16, power: 48, reach: 2.8, chargeTime: 0.8,
    recipe: { nushiFang: 2, nushiHide: 2, ore: 3 },
    reforge: {
      step: 4, unlock: 'q.elder.brow',
      recipes: [
        { nushiFang: 1, nushiHide: 1, hihiBrow: 1 },
        { nushiFang: 2, nushiHide: 2, hihiBrow: 1, ore: 3 },
      ],
    },
  },
  tsubute: {
    name: '狒牙鉈「礫」', model: 'TsubuteBlade', scale: 1.12, power: 50, reach: 3.1, chargeTime: 1.15,
    recipe: { hihiFang: 2, hihiPelt: 2, ore: 2 }, unlock: 'q.lookout.hihi',
  },
  gouka: {
    name: '熾牙大鉈「劫火」', short: '劫火', model: 'GoukaBlade', file: 'weapons220', stand: 'FangBlade', scale: 1.12, power: 60, reach: 2.9, chargeTime: 0.9,
    from: 'blaze', unlock: 'rv.gatherer.ember', recipe: { emberCore: 2, spine: 3, chippedTusk: 1 },
    trait: { name: '乾', beast: '淵ヌシ', note: '陸に上がった淵ヌシを斬るたび肌が白く乾く。溜めるほど早く乾き、伏せて喘ぐまでが短い', dry: 2.5 },
    tint: 0x2a1c16, edge: 0xffb060,
  },
  todoroki: {
    name: '熾牙大鉈「轟」', short: '轟', model: 'TodorokiBlade', scale: 1.12, power: 58, reach: 2.95, chargeTime: 1.0,
    from: 'blaze', unlock: 'rv.gatherer.ember', recipe: { emberCore: 1, hihiBrow: 2, tusk: 4 },
    trait: { name: '砕', beast: 'トゲオイノシシ', note: '蹄掻き・薙ぎ・跳びかかりの予兆の最中に満溜めで当てると、その動きが止まる', breakTell: { minCharge: 0.9 } },
  },
  hayase: {
    name: '蒼鉄鉈「早瀬」', short: '早瀬', model: 'HayaseBlade', file: 'weapons220', stand: 'HunterBlade', scale: 0.95, power: 42, reach: 2.5, chargeTime: 0.46,
    from: 'sei', unlock: 'rv.ferry.silver', recipe: { silverMane: 1, crabShell: 4, wolfPelt: 3 },
    trait: { name: '疾', beast: '大狒々・トゲオイノシシ', note: '溜めがひときわ速い。突進を横へかわした直後、怒った大狒々が岩を投げ終えた隙に満溜めを二度入れられる' },
    tint: 0x7d93ad,
  },
  ugachi: {
    name: '蒼鉄鉈「穿」', short: '穿', model: 'UgachiBlade', scale: 1.05, power: 44, reach: 2.6, chargeTime: 0.66,
    from: 'sei', unlock: 'rv.ferry.silver', recipe: { dryScale: 1, serowHorn: 3, ore: 4 },
    trait: { name: '貫', beast: '淵ヌシ・大狒々', note: '尾が上がったら横へ回って尾を斬れる。硬い尾と沢蟹の正面にも通り、大狒々の腕払いにも弾かれにくい', toughFloor: 0.9, guard: [0.75, 1.0] },
  },
  sazanami: {
    name: '淵牙長鉈「漣」', short: '漣', model: 'SazanamiBlade', scale: 1.16, power: 52, reach: 3.45, chargeTime: 0.85,
    from: 'ori', unlock: 'rv.elder.dry', recipe: { dryScale: 2, nushiFang: 2, juvenileSkin: 3 },
    trait: { name: '長', beast: '淵ヌシ', note: '大口を開けた噛みつき・頭の薙ぎの直後、その届く間合いの外から頭を斬れる' },
  },
  shizumi: {
    name: '淵牙重鉈「沈」', short: '沈', model: 'ShizumiBlade', file: 'weapons220', stand: 'OriBlade', scale: 1.22, power: 60, reach: 2.8, chargeTime: 1.05,
    from: 'ori', unlock: 'rv.elder.dry', recipe: { silverMane: 1, hihiFang: 2, nushiFang: 2 },
    trait: { name: '断', beast: '淵ヌシ・大狒々', note: '急所への一撃が1.75倍。乾いて伏せた淵ヌシの頭、岩を頭に落とした大狒々の頭に満溜めを沈める', weakMul: 1.75 },
    tint: 0x2e2f33,
  },
};
Object.assign(WEAPONS, {
  kuzure: {
    name: '熊爪大鉈「崩」', short: '崩', model: 'KuzureBlade', file: 'weapons219', stand: 'TodorokiBlade', scale: 1, power: 52, reach: 2.85, chargeTime: 1.25,
    recipe: { bearClaw: 2, bearPelt: 1, badgerPelt: 1, ore: 3 },
    trait: { name: '倒', beast: 'トゲオイノシシ・熊', note: '溜めはいちばん遅い。満溜めで当てると獣を薙ぎ倒す。イノシシは横倒しに長く伏せ、熊は突進の最中でも腹這いに崩れる', fell: true },
  },
  shinobi: {
    name: '鹿角鉈「忍」', short: '忍', model: 'ShinobiBlade', file: 'weapons219', stand: 'HunterBlade', scale: 1, power: 34, reach: 2.45, chargeTime: 0.6,
    recipe: { deerAntler: 2, deerHide: 2, hareFur: 1, tanukiPelt: 1 },
    trait: { name: '忍', beast: '鹿・野兎・狐・雉・熊', note: '軽く速い刃。手にしていると野の獣に気づかれる間合いが六割に縮み、気づかれる前の一撃が重くなる', quiet: true },
  },
  satsu: {
    name: '羽風鉈「颯」', short: '颯', model: 'SatsuBlade', file: 'weapons219', stand: 'HunterBlade', scale: 1, power: 38, reach: 2.55, chargeTime: 0.8,
    recipe: { pheasantFeather: 3, foxPelt: 1, hareFur: 2, macaqueFur: 1, ore: 2 },
    trait: { name: '返', beast: 'すべての獲物', note: '転がって避けた直後に溜め始めると、溜めが半分足らずで満ちる。突進や噛みつきをかわしてすぐ満溜めを返せる', counter: true },
  },
});
export const ONI_ITEMS = {
  oniClaw: { name: '鬼熊の大爪', short: '大爪', model: 'Tusk', tint: 0xd8ccb0, scale: 1.15 },
  oniFur: { name: '鬼熊の剛毛', short: '鬼毛', model: 'Hide', tint: 0x3a332c, scale: 1.4 },
  oldArrowhead: { name: '古い矢じり', short: '矢じり', model: 'Spine', tint: 0x5a5048, scale: 0.7 },
};
for (const [id, def] of Object.entries(ONI_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
export function rollOniDrops(first, rand = Math.random) {
  const out = ['oniClaw', 'oniClaw', 'oniFur', 'oniFur', 'oldArrowhead'];
  if (!first && rand() < 0.4) out.splice(1, 1);
  if (!first && rand() < 0.5) out.push('oniFur');
  return out;
}
Object.assign(WEAPONS, {
  gou: {
    name: '鬼爪大鉈「剛」', short: '剛', model: 'GouBlade', file: 'gou220', stand: 'TodorokiBlade', scale: 1, power: 54, reach: 2.85, chargeTime: 1.1,
    recipe: { oniClaw: 2, oniFur: 2, oldArrowhead: 1, ore: 2 },
    trait: { name: '踏', beast: 'すべての獲物', note: '溜めの最中は踏みとどまる。獣の一撃を受けても倒れず、溜めも途切れず、受ける傷は七割五分', armor: { mul: 0.75 } },
  },
});
WEAPONS.makami = {
  name: '真神鉈「白狼」', short: '白狼', model: 'MakamiBlade', file: 'apex220w', stand: 'OriBlade', scale: 1, power: 44, reach: 2.75, chargeTime: 0.72,
  recipe: { makamiFang: 2, makamiMane: 2, makamiClaw: 1, ore: 3 },
  trait: { name: '連', beast: 'すべての獲物', note: '続けて当てるほど重くなる。2.6秒以内に次を当てるたび一割増し、最大1.3倍。被弾するか手が止まると途切れる', chain: true },
};
export const SERPENT_ITEMS = {
  orochiScale: { name: '大蛇の鱗', short: '蛇鱗', model: 'Hide', tint: 0x6f6a3c, scale: 0.7 },
  orochiFang: { name: '大蛇の牙', short: '蛇牙', model: 'Tusk', tint: 0xefe6cc, scale: 1.3 },
  orochiShed: { name: '大蛇の抜け殻', short: '抜け殻', model: 'Hide', tint: 0xd9d3bd, scale: 1.25 },
};
for (const [id, def] of Object.entries(SERPENT_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
WEAPONS.uwabami = {
  name: '蛇牙鉈「蟒」', short: '蟒', model: 'UwabamiBlade', file: 'serpent221w', stand: 'OriBlade', scale: 1, power: 46, reach: 2.85, chargeTime: 0.85,
  recipe: { orochiFang: 2, orochiScale: 3, orochiShed: 1, ore: 2 },
  trait: { name: '呑', beast: 'すべての獲物', note: '当てるたびに命を呑む。溜めるほど多く、満溜めなら傷が8戻る（最大まで）', drain: { min: 2, max: 8 } },
};
export const EAGLE_ITEMS = {
  washiPlume: { name: '大熊鷹の風切羽', short: '風切羽', model: 'Spine', tint: 0x8a6a48, scale: 1.35 },
  washiTalon: { name: '大熊鷹の鉤爪', short: '鉤爪', model: 'Tusk', tint: 0x1e1c1a, scale: 1.1 },
  washiCrest: { name: '大熊鷹の冠羽', short: '冠羽', model: 'Hide', tint: 0x3a2a1e, scale: 0.8 },
};
for (const [id, def] of Object.entries(EAGLE_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
WEAPONS.oroshi = {
  name: '鷹爪鉈「颪」', short: '颪', model: 'OroshiBlade', file: 'eagle222w', stand: 'OriBlade', scale: 1, power: 45, reach: 2.8, chargeTime: 0.9,
  recipe: { washiPlume: 3, washiTalon: 2, washiCrest: 1, ore: 2 },
  trait: { name: '風', beast: 'すべての獲物', note: '溜めるほど風をまとう。半分を越えた溜めは間合いが伸び、満溜めで1.6m先まで届く。飛んでいる獣への一撃は1.35倍', wind: { from: 0.5, extra: 1.6, air: 1.35 } },
};
WEAPONS.genzo = {
  name: '源蔵の山刀', short: '山刀', model: 'GenzoBlade', file: 'genzo226w', stand: 'HunterBlade', scale: 1, power: 50, reach: 2.6, chargeTime: 0.55,
  gift: '源蔵の形見。淵のほとりの古老から託された。鍛え直しはきかない',
  trait: { name: '冴', beast: 'すべての獲物', note: '研ぎ減った薄刃は軽く振っても深く入る。溜め半分までの一撃が1.4倍。溜めも速く、刻むように斬れる', keen: { below: 0.5, mul: 1.4 } },
};
for (const [id, def] of Object.entries(AREA227_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
Object.assign(WEAPONS, AREA227_WEAPONS);
for (const [id, def] of Object.entries(QUEST231_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
Object.assign(WEAPONS, QUEST231_WEAPONS);
for (const [id, def] of Object.entries(BEAST233_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
Object.assign(WEAPONS, BEAST233_WEAPONS);
for (const [id, def] of Object.entries(WILD236_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
for (const [id, def] of Object.entries(REVISIT234_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
Object.assign(WEAPONS, REVISIT234_WEAPONS);
for (const [id, def] of Object.entries(OIKAKU260_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
Object.assign(WEAPONS, OIKAKU260_WEAPONS);
for (const [id, def] of Object.entries(TRAP264_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
for (const [id, def] of Object.entries(COOK286_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
for (const [id, def] of Object.entries(NIGHT279_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
for (const [id, def] of Object.entries(DESERT283_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
for (const [id, def] of Object.entries(LORD326_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
for (const [id, def] of Object.entries(CRAB331_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
const NO_TRAIT = Object.freeze({});
export function traitOf(weaponId) {
  const w = typeof weaponId === 'string' && Object.hasOwn(WEAPONS, weaponId) ? WEAPONS[weaponId] : null;
  return (w && w.trait) || NO_TRAIT;
}
export const WEAK_MUL = 1.35;
export function weakMulOf(weaponId) {
  const m = traitOf(weaponId).weakMul;
  return typeof m === 'number' && Number.isFinite(m) && m > 0 ? m : WEAK_MUL;
}
export const branchesOf = (rootId) => Object.keys(WEAPONS).filter((id) => WEAPONS[id].from === rootId);
export function rollHihiDrops(first, interrupts = 0, rand = Math.random) {
  const out = first ? ['hihiPelt', 'hihiPelt', 'hihiFang', 'hihiFang'] : ['hihiPelt', 'hihiFang'];
  if (!first && rand() < 0.5) out.push('hihiPelt');
  if (!first && rand() < 0.4) out.push('hihiFang');
  if (interrupts > 0) out.push('hihiBrow');
  return out;
}
export function rollNushiDrops(killNo, rand = Math.random) {
  const out = ['nushiHide', 'nushiHide', 'nushiFang', 'nushiFang'];
  if (killNo > 1 && rand() < 0.5) out.pop();
  if (killNo > 1 && rand() < 0.35) out.push('nushiHide');
  return out;
}
export const BEAST = {
  name: 'トゲオイノシシ',
  maxHp: 520,
  staggerAt: 120,
};
export function chargeMultiplier(charge) {
  const c = Math.max(0, Math.min(1, Number(charge) || 0));
  return 1 + c * c * 1.3 + (c >= 1 ? 0.25 : 0);
}
export function maxLevel(id) {
  return WEAPONS[id]?.reforge?.recipes.length || 0;
}
export function clampLevel(id, lv) {
  const n = Math.floor(Number(lv));
  return Number.isFinite(n) ? Math.min(maxLevel(id), Math.max(0, n)) : 0;
}
export function weaponPower(id, level = 0) {
  const w = WEAPONS[id];
  return w.power + (w.reforge ? w.reforge.step * clampLevel(id, level) : 0);
}
export function weaponName(id, level = 0) {
  const lv = clampLevel(id, level);
  return WEAPONS[id].name + (lv ? ' +' + lv : '');
}
export function createLevels() {
  return Object.fromEntries(Object.keys(WEAPONS).filter((id) => maxLevel(id) > 0).map((id) => [id, 0]));
}
export function nextReforgeRecipe(id, levels = {}) {
  const lv = clampLevel(id, levels?.[id]);
  return lv < maxLevel(id) ? WEAPONS[id].reforge.recipes[lv] : null;
}
export function canReforge(inv, id, owned = [], levels = {}) {
  if (!owned.includes(id) || !isUnlocked(WEAPONS[id]?.reforge?.unlock)) return false;
  const recipe = nextReforgeRecipe(id, levels);
  if (!recipe) return false;
  return Object.entries(recipe).every(([it, n]) => (inv[it] || 0) >= n);
}
export function reforge(inv, id, owned = [], levels = {}) {
  if (!canReforge(inv, id, owned, levels)) return false;
  for (const [it, n] of Object.entries(nextReforgeRecipe(id, levels))) inv[it] -= n;
  levels[id] = clampLevel(id, levels[id]) + 1;
  return true;
}
export function swingDamage(weaponId, charge, { weakSpot = false, level = 0, shown = false } = {}) {
  return Math.round(weaponPower(weaponId, level) * chargeMultiplier(charge) * (weakSpot ? weakMulOf(weaponId) : 1) * (shown ? 1 : EASE345.deal));
}
export function hitstopFor(charge, weaponId) {
  const base = weaponId && weaponId !== 'hunter' ? 0.085 : 0.07;
  return base + Math.max(0, Math.min(1, charge)) * 0.11;
}
export function rollDrops(huntNumber, rand = Math.random, { treeCrash = false } = {}) {
  const bonus = treeCrash ? ['chippedTusk'] : [];
  if (huntNumber <= 1) return ['hide', 'tusk', 'tusk', 'spine', 'hide', ...bonus];
  const drops = ['hide', 'tusk'];
  if (rand() < 0.6) drops.push('tusk');
  if (rand() < 0.5) drops.push('hide');
  if (rand() < 0.45) drops.push('spine');
  return [...drops, ...bonus];
}
export function createInventory() {
  return Object.fromEntries(Object.keys(ITEMS).map((id) => [id, 0]));
}
export function addItem(inv, id, n = 1) {
  if (!(id in ITEMS)) throw new Error('unknown item ' + id);
  inv[id] = (inv[id] || 0) + n;
  return inv;
}
export const SOLO220 = { on: !(typeof location !== 'undefined' && /[?&]solo220=0\b/.test(location.search)) };
export function canCraft(inv, weaponId, owned = []) {
  const recipe = WEAPONS[weaponId]?.recipe;
  if (!recipe || owned.includes(weaponId) || !isUnlocked(WEAPONS[weaponId].unlock)) return false;
  const from = WEAPONS[weaponId].from;
  if (from && !SOLO220.on && !owned.includes(from)) return false;
  return Object.entries(recipe).every(([id, n]) => (inv[id] || 0) >= n);
}
export function craft(inv, weaponId, owned = []) {
  if (!canCraft(inv, weaponId, owned)) return false;
  for (const [id, n] of Object.entries(WEAPONS[weaponId].recipe)) inv[id] -= n;
  owned.push(weaponId);
  return true;
}
export const HP_GROWTH_CAP_HUNT = 10;
export function beastHpFor(huntNumber) {
  const n = Math.min(HP_GROWTH_CAP_HUNT, Math.max(1, huntNumber));
  return Math.round(BEAST.maxHp * (1 + 0.12 * (n - 1)));
}
export const WILD219_ITEMS = {
  tanukiPelt: { name: '狸の毛皮', short: '狸皮', model: 'Hide', tint: 0x7a6248, scale: 0.7, desc: '黒い目の帯がある狸の毛皮。柔らかく暖かい。' },
  badgerPelt: { name: '穴熊の毛皮', short: '穴熊皮', model: 'Hide', tint: 0x8a8680, scale: 0.75, desc: '硬い灰色の毛の穴熊の毛皮。土を掘る獣らしく丈夫。' },
  macaqueFur: { name: '猿の毛', short: '猿毛', model: 'Hide', tint: 0x8a7c68, scale: 0.5, desc: '渓谷の猿の灰茶色の毛の房。めったに手に入らない。' },
};
Object.assign(CRITTER_ITEMS, WILD219_ITEMS);
for (const [id, def] of Object.entries(WILD219_ITEMS)) Object.defineProperty(ITEMS, id, { value: def, enumerable: false });
