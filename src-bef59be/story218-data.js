import { QAFIX235, TRAVELLER235 } from './qafix235.js';
export const STORY218_PIECES = [
  { id: 'camp', title: '古い野営の跡', where: '森の東のはずれ', at: [-45.5, 4.4],
    hint: '森の湖から南へ。拠点の東にある、傾いた小屋のそばに赤い布がある。',
    parts: [['camp', 'Campfire', 0, 0, 0.4, 0.8, { col: 0.42 }], ['camp', 'LeanTo', 1.3, 1.0, -2.2, 0.72, { tz: 0.16, tx: -0.05, col: 0.9 }], ['props', 'Stump', -1.1, -0.3, 1.1, 0.7, { col: 0.4 }]],
    cloth: { at: [-0.4, 1.9], h: 1.86, stake: true },
    lines: [
      '石で囲った焚き火の跡。崩れかけた差し掛け小屋の柱に、小刀で字が刻んである。',
      '「源蔵、十七の夏。この森の獣は、みな俺が獲る」'] },
  { id: 'glade', title: '倒木の刻み目', where: '倒木の空き地', at: [42.4, 33.2],
    hint: '森で大きな倒木を見つけたら、空き地の南側で赤い布を探そう。',
    parts: [['camp', 'HideRack', 0.2, 0.9, 0.45, 0.85, { tz: 0.38, col: 0.35 }], ['hunter', 'GearKnife', -0.6, 0.55, 0.3, 1.6, { tx: 0.25, dy: 0.62 }]],
    cloth: { at: [1.5, -0.7], h: 1.86, stake: true },
    lines: [
      '倒木の幹に、細かな刻み目がびっしり並んでいる。獲った数だろうか。わきに、皮を干す木枠が朽ちて傾いている。',
      '列の終わりに、ひときわ深い字。「淵の子、一匹。皮は誰にも見せていない」'] },
  { id: 'lake', title: '岸の角笛', where: '湖の北の岸', at: [-50.9, 57.6],
    hint: '森の湖を北へ回り、杉の窪地へ向かう前に水際の赤い布を探そう。',
    parts: [['props', 'Rock', 0, 0, 0.8, 0.42, { col: 0.45 }], ['hunter', 'GearHorn', 0.05, -0.05, 2.4, 1.5, { dy: 0.62, tz: 0.1 }]],
    cloth: { at: [0.95, 0.55], h: 1.84, stake: true },
    lines: [
      '岸の石の上に、古い角笛が置かれている。紐に、色の抜けた赤い布。',
      '内側に刻み文字。「あの晩から、夜ごと淵が鳴る。森のイノシシが道まで出てくるようになった」'] },
  { id: 'east', title: '並べられた牙', where: '森の西の土手', at: [51.0, 68.5],
    hint: '獣道の森を西へ抜けると、土手のくぼみに赤い布が見える。',
    parts: [['props', 'Stones', 0, 0.5, 0.3, 0.6, { col: 0.45 }],
      ['drops', 'Tusk', -0.75, -0.35, 0, 1.25, { dy: 0.02 }], ['drops', 'Tusk', -0.25, -0.4, 0.05, 1.25, { dy: 0.02 }],
      ['drops', 'Tusk', 0.25, -0.42, -0.04, 1.25, { dy: 0.02 }], ['drops', 'Tusk', 0.75, -0.38, 0.02, 1.25, { dy: 0.02 }]],
    cloth: { at: [-1.4, 0.6], h: 1.86, stake: true },
    lines: [
      '土手の窪みに、イノシシの牙が並べてある。供え物のように、どれも谷の方を向いている。',
      'そばの石に刻み文字。「獲りすぎた。返せるものなら、返したい」'] },
  { id: 'nook', title: '岩陰の寝床', where: '渡し場の東の岩陰', at: [-29.6, 156.2],
    hint: '谷の渡し場から東へ。岩陰に残る小屋のそばに赤い布がある。',
    parts: [['camp', 'LeanTo', 0, 1.0, Math.PI, 0.7, { col: 0.95 }], ['hunter', 'GearRoll', 0.1, 0.75, 1.57, 1.9, { dy: 0.1 }], ['camp', 'CookPot', 1.5, -0.4, 0.5, 0.55, { col: 0.3 }]],
    cloth: { at: [-1.6, -0.5], h: 1.86, stake: true },
    lines: [
      '岩陰に、古い寝床と煤けた鍋。長く誰かが寝泊まりしていたらしい。',
      '鍋の蓋の裏に刻み文字。「ヌシが子を探して川を下ってくる。小さいのが群れるのも、俺のせいだ」'] },
  { id: 'terrace', title: '突き立てた鉈', where: '高台の岩棚', at: [22.0, 218.0],
    hint: '谷の高台を進み、広い岩棚の北の端で赤い布を探そう。',
    parts: [['weapons', 'HunterBlade', 0, 0, 0.6, 1.0, { tx: Math.PI - 0.12, dy: 0.72, col: 0.2 }], ['hunter', 'GearPouch', 0.35, -0.3, 1.2, 1.5, { dy: 0.3, tx: 1.35 }], ['props', 'Rock', -0.7, 0.8, 2.1, 0.32, { col: 0.35 }]],
    cloth: { at: [0.8, 0.45], h: 1.86, stake: true },
    lines: [
      '岩の割れ目に、錆びた鉈が突き立ててある。そばの杭に、赤い布が結んである。',
      '柄の革に刻み文字。「兄者へ。淵の子の皮を返しに行く。止められるから、黙って行く」'] },
  { id: 'grave', title: '川原の塚', where: '淵の手前の川原', at: [12.0, 244.5],
    hint: '谷の奥へ川をたどると、淵に着く手前の砂利浜に赤い布がある。',
    parts: [['props', 'Stones', 0, 0, 0.9, 0.72, { col: 0.6 }], ['props', 'Rock', 0.05, 0.05, 2.6, 0.3, { dy: 0.26 }], ['props', 'Rock', -0.1, -0.05, 0.7, 0.18, { dy: 0.5 }]],
    cloth: { at: [0, 0], h: 1.8, stake: true },
    lines: [
      '川原の石を積んだ小さな塚。棒が一本立ち、色の抜けた赤い布が結んである。',
      '名は刻まれていない。石はどれも、丁寧に洗ってある。'] },
];
export const STORY218_END = {
  who: '源蔵の跡',
  lines: [
    '森と谷に残された跡を、すべてたどった。',
    '源蔵は淵の子の皮を抱えて谷を下り、帰らなかった。塚を積んだのが誰なのか、わかる気がする。',
    '最後の赤い布をほどいて、形見に持ち帰ることにした。'],
};
export const STORY218_GIFT = { name: '形見の赤布', text: '源蔵が森と谷の跡に結んでいた赤い布の切れ端。拠点の門に下がる布と同じ色をしている。' };
export const STORY218_TIES = [
  { id: 'g1', npc: 'gatherer', any: ['camp', 'glade'], lines: [
    '森の外れの古い焚き火跡、見た？　昔、源蔵って狩人さんが使ってたんだって。',
    '腕は確かだけど、獲りすぎる人だったって。おばあちゃんが言ってた。'] },
  { id: 'f1', npc: 'ferryman', any: ['lake', 'terrace', 'grave'], lines: [
    '赤い布を結んだ……？　そいつは源蔵さんの印だな。',
    '拠点の門の赤い布も、あの人が巻いたのが始まりだそうだ。迷わず帰れるように、ってな。'] },
  { id: 'e1', npc: 'elder', min: 2, lines: [
    '……源蔵の跡をたどっておるのか。',
    'あれは、わしの弟分じゃった。腕はよかったが、欲が深かった。'] },
  { id: 'e2', npc: 'elder', any: ['grave'], lines: [
    '川原の塚を見たか。',
    '……あれは、わしが積んだ。'] },
  { id: 'e3', npc: 'elder', all: true, lines: [
    'その赤い布……全部、見てきたのだな。',
    'あいつは皮を抱えて淵に入った。ヌシはあいつを喰わず、浜に返してよこした。',
    'わしがここで手を合わせるのは、ヌシのためだけではない。'] },
];
export const STORY218_TRAVELLER = {
  id: 'traveller', name: '旅の者', node: 'Lookout', pos: [6.0, 22.0], face: [3.0, 23.6],
  callR: 13, leaveR: 38, minKills: 1,
  call: ['道端の旅人', '「おうい……すまないが、ちょっといいか」'],
  lines: QAFIX235.on ? TRAVELLER235.slice() : [
    'ああ、すまない。イノシシに追われて、足をくじいてな。少し休めば歩ける。',
    'このところ森の獣は気が荒い。道を外れるなら、背中に気をつけな。',
    'そういえば、森の外れのあちこちに、色あせた赤い布が結んであった。誰が結んだんだろうな。'],
};
export const pieceById = (id) => STORY218_PIECES.find((p) => p.id === id) || null;
export function storyState(src) {
  const s = { found: [], heard: [], ev: 0, gift: 0 };
  if (!src || typeof src !== 'object') return s;
  if (Array.isArray(src.found)) for (const id of src.found) if (pieceById(id) && !s.found.includes(id)) s.found.push(id);
  if (Array.isArray(src.heard)) for (const id of src.heard) if (STORY218_TIES.some((t) => t.id === id) && !s.heard.includes(id)) s.heard.push(id);
  s.ev = src.ev ? 1 : 0;
  s.gift = src.gift && s.found.length === STORY218_PIECES.length ? 1 : 0;
  return s;
}
export const allFound = (s) => !!s && STORY218_PIECES.every((p) => s.found.includes(p.id));
export function tieHolds(t, s) {
  if (!t || !s) return false;
  if (t.all && !allFound(s)) return false;
  if (t.min && s.found.length < t.min) return false;
  if (t.any && !t.any.some((id) => s.found.includes(id))) return false;
  return true;
}
export function tieFor(s, npcId) {
  if (!s) return null;
  for (const t of STORY218_TIES) if (t.npc === npcId && !s.heard.includes(t.id) && tieHolds(t, s)) return t;
  return null;
}
export function journal(s) {
  const st = s || storyState(null);
  const items = STORY218_PIECES.map((p, i) => ({ n: i + 1, id: p.id, title: p.title, where: p.where,
    lines: p.lines, hint: p.hint, found: st.found.includes(p.id) }));
  return { items, found: st.found.length, total: STORY218_PIECES.length, gift: st.gift ? STORY218_GIFT : null, end: st.gift ? STORY218_END : null };
}
