const Q = typeof location !== 'undefined' ? location.search : '';
export const KEEP319 = { on: !/[?&]keep319=0\b/.test(Q), stump: [-2.3, 6.6], top: 0.42, st: 0.05, reach: 2.1, rise: 2.2, campR: 1.9, showR: 150 };
export const ITEMS319 = [
  { id: 'boathouse', name: '古い櫂', from: '入り江の舟小屋', src: 'paddle',
    take: '柄に、握った手の跡が残っている。小屋の主は、もう戻らないらしい。', alt: /舟/,
    look: '入り江の舟小屋の櫂。風の強い日は、まだ潮の匂いがする。',
    out: { y: 1.24, rot: [0.1, 0.5, 0.13], k: 1 }, home: { at: [-0.34, 0.12], y: 1.42, rot: [0.06, 0.5, -0.2], k: 1 } },
  { id: 'summit', name: '頂の提灯', from: '台地の頂', src: 'lantern',
    take: '誰かがここまで登って、夜を明かしたのだろう。火袋は破れていない。', look: '台地の頂にあった提灯。あの上から見た海を、思い出す。',
    out: { y: 0.36, rot: [0, 0.6, 0.0], k: 1.25 }, home: { at: [0.02, -0.04], y: 0.8, rot: [0, 0.3, 0], k: 1.25 } },
  { id: 'stack', name: '錆びた鉤', from: '沖の立岩', src: 'hook',
    take: '縄はとうに朽ちて、鉤だけが岩を噛んでいた。先に登った者がいる。', look: '沖の立岩の鉤。誰の物かは、誰も知らない。',
    out: { y: 0.12, rot: [1.45, 0.2, 0.3], k: 1 }, home: { at: [0.42, 0.26], y: 0.2, rot: [0.35, 2.2, 0.25], k: 1 } },
  { id: 'shrine', name: '祠の丸石', from: '岬の祠', src: 'stones',
    take: '供え皿の下に、角の取れた石が積んであった。ひと山だけ分けてもらう。', look: '岬の祠の丸石。波の音を、長いこと聞いてきた石だ。',
    out: { y: 0, rot: [0, 1.1, 0], k: 0.34 }, home: { at: [0.1, 0.78], y: 0, rot: [0, 2.0, 0], k: 0.36 } },
  { id: 'tree', name: 'ブナの苗', from: '一本ブナ', src: 'sapling',
    take: '大きな根のあいだに、今年の苗が一本だけ出ている。根ごと、土ごと包んだ。', look: '一本ブナの苗。ここの土が合ったらしい。葉が増えている。',
    out: { y: 0, rot: [0, 0.7, 0], k: 0.22 }, home: { at: [0.78, -0.72], y: -0.02, rot: [0, 2.4, 0], k: 0.46 } },
];
export const IDS319 = ITEMS319.map((i) => i.id);
export const REST319 = { k: 1 };
export const rest319 = (kp) => (KEEP319.on && Array.isArray(kp) ? 1 + KEEP319.st * kp.length : 1);
export function clean319(o) {
  if (!Array.isArray(o)) return null;
  const l = IDS319.filter((id) => o.includes(id));
  return l.length ? l : null;
}
export function look319(own, turn = 0) {
  const n = own.length;
  if (!n) return ['道ばたの切り株だ。腰をかけるにも、物を置くにもちょうどいい。', '外域の目印には、持ち帰れる物がひとつずつあるらしい。五つ並べば、にぎやかになる。'];
  const it = ITEMS319.find((i) => i.id === own[turn % n]);
  const left = ITEMS319.filter((i) => !own.includes(i.id)).map((i) => i.from);
  return [it.look, left.length ? `まだ何も持ち帰っていないのは、${left.slice(0, 2).join('と')}${left.length > 2 ? '、ほかにもある' : ''}。` : '五つ、そろっている。ここを出るときも、帰ってきたときも、目に入る。'];
}
