export const ARMOR229 = {
  on: !(typeof location !== 'undefined' && /[?&]armor229=0\b/.test(location.search)),
  file: 'armor229',
};
export const SLOTS229 = ['head', 'body', 'arms'];
export const SLOT_NAME229 = { head: '頭', body: '胴', arms: '腕' };
export const ARMOR = {
  boarGote: {
    name: '猪皮の籠手', short: '猪籠手', slot: 'arms', nodes: ['A229BoarGote'], recipe: { hide: 3, tusk: 1, deerHide: 1 },
    fx: { dmg: 0.9 },
    note: '受ける傷がすべて一割減る',
    look: 'トゲオイノシシの剛毛の皮を鹿革で裏打ちし、生皮の紐で締めた籠手。牙は削って、紐を留める芯に使う。',
  },
  oniHaori: {
    name: '熊皮の羽織', short: '熊羽織', slot: 'body', nodes: ['A229OniHaori'], recipe: { oniFur: 3, oniClaw: 1, bearPelt: 1 }, kin: 'gou',
    fx: { heavy: 0.6 },
    note: '倒されるほどの重い一撃（突進・叩きつけ・薙ぎ払い）の傷が六割に減る',
    look: '鬼熊の剛毛の毛皮を肩に掛ける羽織。胸の留め具は鬼熊の大爪。',
  },
  makamiMen: {
    name: '白狼の面', short: '白狼面', slot: 'head', nodes: ['A229MakamiMen'], recipe: { makamiMane: 2, makamiFang: 1, wolfPelt: 2 }, kin: 'makami',
    fx: { dodge: 0.12 },
    note: '転がって避けたとき、傷を受けない間が0.12秒長い（0.33秒→0.45秒）',
    look: '大口真神の白い頭の毛皮をかぶる面。上顎の牙が額を覆い、毛皮が首の後ろへ垂れる。',
  },
  orochiGote: {
    name: '蛇鱗の籠手', short: '蛇籠手', slot: 'arms', nodes: ['A229OrochiGote'], recipe: { orochiScale: 4, orochiFang: 1, ore: 1 }, kin: 'uwabami',
    fx: { st: 0.7 },
    note: '駆け足・転がり・受け身で使う体力が七割で済む',
    look: '大蛇の鱗を革に縫い重ねた籠手。縁は抜け殻で巻き、内側を紐で締める。',
  },
  washiKata: {
    name: '鷹羽の肩掛', short: '鷹肩掛', slot: 'body', nodes: ['A229WashiKata'], recipe: { washiPlume: 3, washiTalon: 1, pheasantFeather: 2 }, kin: 'oroshi',
    fx: { run: 1.08 },
    note: '歩き・走り・駆け足が八分速い（走り 4.3→4.6 m/秒、駆け足 6.6→7.1 m/秒）',
    look: '大熊鷹の風切羽を革の襟に幾重にも縫い付けた肩掛。胸の留め具は鉤爪。',
  },
  shiomaneGote: {
    name: '潮招きの籠手', short: '潮籠手', slot: 'arms', nodes: ['A229OrochiGote'], tint: [1.3, 0.62, 0.48], rough: 0.42,
    recipe: { shiomaneShell: 2, shiomaneClaw: 2, crabShell: 3 },
    fx: { dmg: 0.93, heavy: 0.8 },
    note: '受ける傷がすべて少し減り（約7%）、倒されるほどの重い一撃はさらに二割減る',
    look: '大潮招きの甲羅を薄く割って革に鱗のように重ね、大鋏の付け根の殻で手の甲を守る籠手。縁は沢蟹の殻で締めてある。',
  },
};
export const ARMOR_IDS = Object.keys(ARMOR);
export const FX229 = { dmg: 1, heavy: 1, dodge: 0, st: 1, run: 1 };
export const WALK307 = { st: 1 };
const NEUTRAL = { dmg: 1, heavy: 1, dodge: 0, st: 1, run: 1 };
export function fxOf(wear, into = FX229) {
  Object.assign(into, NEUTRAL);
  if (!Array.isArray(wear)) return into;
  for (const id of wear) {
    const fx = Object.hasOwn(ARMOR, id) ? ARMOR[id].fx : null;
    if (!fx) continue;
    for (const k of ['dmg', 'heavy', 'st', 'run']) if (Number.isFinite(fx[k]) && fx[k] > 0) into[k] *= fx[k];
    if (Number.isFinite(fx.dodge) && fx.dodge > 0) into.dodge += fx.dodge;
  }
  return into;
}
export function hurt229(dmg, heavy, fx = FX229) {
  if (typeof dmg !== 'number' || !Number.isFinite(dmg) || dmg <= 0) return dmg;
  const k = (Number.isFinite(fx.dmg) ? fx.dmg : 1) * (heavy && Number.isFinite(fx.heavy) ? fx.heavy : 1);
  if (k === 1) return dmg;
  return Math.max(1, Math.round(dmg * k));
}
export const createArmor229 = () => ({ own: [], wear: [] });
export function cleanArmor229(src) {
  const out = createArmor229();
  if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
  if (Array.isArray(src.own)) for (const id of src.own) if (typeof id === 'string' && Object.hasOwn(ARMOR, id) && !out.own.includes(id)) out.own.push(id);
  if (Array.isArray(src.wear)) {
    const used = new Set();
    for (const id of src.wear) {
      if (typeof id !== 'string' || !out.own.includes(id) || out.wear.includes(id)) continue;
      const slot = ARMOR[id].slot;
      if (used.has(slot)) continue;
      used.add(slot); out.wear.push(id);
    }
  }
  return out;
}
export function saveArmor229(src) {
  const s = cleanArmor229(src);
  return s.own.length ? s : null;
}
export function lack229(inv, id) {
  const a = ARMOR[id];
  if (!a) return [{ item: '', need: 1, have: 0 }];
  const out = [];
  for (const [it, n] of Object.entries(a.recipe)) {
    const have = Math.max(0, Math.floor(Number(inv && inv[it]) || 0));
    if (have < n) out.push({ item: it, need: n, have });
  }
  return out;
}
export const canMake229 = (inv, st, id) => Object.hasOwn(ARMOR, id) && !cleanArmor229(st).own.includes(id) && lack229(inv, id).length === 0;
export function make229(inv, st, id) {
  if (!canMake229(inv, st, id)) return false;
  for (const [it, n] of Object.entries(ARMOR[id].recipe)) inv[it] = (Math.floor(Number(inv[it]) || 0)) - n;
  st.own.push(id);
  if (!st.wear.some((w) => ARMOR[w] && ARMOR[w].slot === ARMOR[id].slot)) st.wear.push(id);
  return true;
}
export function toggleWear229(st, id) {
  if (!Object.hasOwn(ARMOR, id) || !Array.isArray(st.own) || !st.own.includes(id)) return false;
  const i = st.wear.indexOf(id);
  if (i >= 0) { st.wear.splice(i, 1); return true; }
  const slot = ARMOR[id].slot;
  for (let k = st.wear.length - 1; k >= 0; k--) if (ARMOR[st.wear[k]] && ARMOR[st.wear[k]].slot === slot) st.wear.splice(k, 1);
  st.wear.push(id);
  return true;
}
export function fxLine229(id) {
  const fx = ARMOR[id] && ARMOR[id].fx;
  if (!fx) return '';
  const p = (k) => `${Math.round((1 - k) * 100)}%`;
  const out = [];
  if (fx.dmg) out.push(`被ダメージ −${p(fx.dmg)}`);
  if (fx.heavy) out.push(`重い一撃 −${p(fx.heavy)}`);
  if (fx.dodge) out.push(`回避の無敵 +${fx.dodge.toFixed(2)}秒`);
  if (fx.st) out.push(`体力の消費 −${p(fx.st)}`);
  if (fx.run) out.push(`移動速度 +${Math.round((fx.run - 1) * 100)}%`);
  return out.join('　');
}
