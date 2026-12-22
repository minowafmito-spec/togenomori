import { FISH223 } from './fish223-data.js';
import { WILD219 } from './wild219.js';
const Q232 = typeof location !== 'undefined' ? location.search : '';
export const QUEST232 = {
  on: !/[?&]quest232=0\b/.test(Q232),
  dists: [5.6, 6.8, 8.2], angles: [1.9, -1.9, 2.5, -2.5, 1.3, -1.3, 3.0, -3.0, 0.8, -0.8], level: 0.45, clear: 0.55, offSpot: 1.6,
};
const ALL232 = [
  { id: 'hare', title: '野兎の毛皮を二枚', kind: 'deliver', item: 'hareFur', n: 2, gate: [], trust: 1, items: { ore: 1, deerHide: 1 },
    from: '里の仕立て屋', hint: '野兎は門の先の草地に伏せている。伏せて動かないうちに、そっと歩み寄って打つことだ。' },
  { id: 'fox', title: '狐の毛皮を一枚', kind: 'deliver', item: 'foxPelt', n: 1, gate: [], trust: 1, items: { ore: 1, spine: 1 },
    from: '襟巻きを編む娘', hint: '狐は人のあとをつけてくる。走って詰めると逃げるから、振り向いて歩いて近づけ。' },
  { id: 'tanuki', title: '狸の毛皮を一枚', kind: 'deliver', item: 'tanukiPelt', n: 1, gate: [], trust: 1, items: { ore: 1, deerAntler: 1 }, wild: true,
    from: 'ふいご職人', hint: '狸は夕暮れに森へ出てくる。一太刀で死んだふりをするから、もう一太刀だ。' },
  { id: 'badger', title: '穴熊の毛皮を一枚', kind: 'deliver', item: 'badgerPelt', n: 1, gate: [], trust: 1, items: { ore: 2 }, charm: 'heal', alt: { ore: 1 }, wild: true,
    from: '里の薬師', hint: '穴熊は森の奥の土手を掘っている。脂は傷薬になる。鈍そうに見えて爪は鋭いぞ。' },
  { id: 'yamame', title: '小川のヤマメを二匹', kind: 'deliver', item: 'yamame', n: 2, gate: [], trust: 1, items: { ore: 1, tusk: 1 }, fish: true,
    from: '宿の板前', hint: '森の小川の淀みでヤマメが釣れる。浮きが沈んだら、すかさず合わせることだ。' },
  { id: 'grill', title: '焼き魚を二本', kind: 'deliver', item: 'yakizakana', n: 2, gate: [], trust: 1, items: { hide: 1, ore: 1 }, fish: true,
    from: '門番の爺', hint: '釣った魚は休み処の火で焼ける。門番の爺さんは焼き魚に目がない。' },
];
export const REQ232 = ALL232.filter((r) => (!r.fish || FISH223.on) && (!r.wild || WILD219.on));
export const REQ232_IDS = ALL232.map((r) => r.id);
export const FIGHT232 = [
  { id: 'boar', at: [0, 60], r: 30 },
  { id: 'piglets', at: [-9, 68], r: 12 },
  { id: 'oni0', at: [30, 47], r: 18 }, { id: 'oni1', at: [44, 50], r: 18 }, { id: 'oni2', at: [52, 62], r: 18 },
  { id: 'oni3', at: [47, 76], r: 18 }, { id: 'oni4', at: [40, 88], r: 18 }, { id: 'oni5', at: [29, 84], r: 18 },
  { id: 'oni6', at: [28, 72], r: 18 }, { id: 'oni7', at: [37, 61], r: 18 }, { id: 'oni8', at: [50, 92], r: 18 },
  { id: 'oni9', at: [42, 70], r: 18 }, { id: 'oniDrift', at: [32, 85], r: 18 },
  { id: 'serpent', at: [-40, 48], r: 25 },
  { id: 'makami', at: [-47.5, 84.5], r: 26 },
  { id: 'eagle', at: [30, 112], r: 18 },
  { id: 'wolves', at: [4, 127], r: 18 },
  { id: 'bear0', at: [-28, 87], r: 16 }, { id: 'bear1', at: [-17, 168], r: 16 },
  { id: 'macaques', at: [-12, 150], r: 12 },
  { id: 'crabs', at: [-9, 176], r: 9 },
  { id: 'stag0', at: [-10, 186], r: 20 }, { id: 'stag1', at: [-6, 210], r: 20 }, { id: 'stag2', at: [-6, 234], r: 20 },
];
const fin = (v) => Number.isFinite(v);
export function fightAt232(x, z) {
  if (!fin(x) || !fin(z)) return 'nan';
  for (const f of FIGHT232) { const dx = x - f.at[0], dz = z - f.at[1]; if (dx * dx + dz * dz < f.r * f.r) return f.id; }
  return '';
}
export const calm232 = (x, z) => fightAt232(x, z) === '';
export const STOPS232 = { path: { rest: 'brook', at: [3.8, 22.6], face: [1.5, 19] } };
const stopOf = (site) => (typeof site === 'string' && Object.hasOwn(STOPS232, site) ? STOPS232[site] : null);
export const rest232 = (site) => { const s = stopOf(site); return s ? s.rest : site; };
export const stopSpot232 = (site) => { const s = stopOf(site); return s && s.at ? { x: s.at[0], z: s.at[1], fx: s.face[0], fz: s.face[1] } : null; };
export function spot232(r, ground, cols, own) {
  if (!r || !Array.isArray(r.at) || !Array.isArray(r.spot)) return null;
  const Q = QUEST232, g = typeof ground === 'function' ? ground : () => 0, C = Array.isArray(cols) ? cols : [];
  const [x, z] = r.at, [sx, sz] = r.spot, y0 = g(x, z);
  let ux = sx - x, uz = sz - z; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
  for (const dist of Q.dists) {
    for (const a of Q.angles) {
      const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
      const px = x + vx * dist, pz = z + vz * dist, y = g(px, pz);
      if (!fin(y) || Math.abs(y - y0) > Q.level || Math.hypot(px - sx, pz - sz) < Q.offSpot || !calm232(px, pz)) continue;
      let ok = true;
      for (const c of C) if (c && c !== own && !c.npc && Math.hypot(c.x - px, c.z - pz) <= c.r + Q.clear) { ok = false; break; }
      if (ok) return { x: px, z: pz, fx: (x + sx) / 2, fz: (z + sz) / 2 };
    }
  }
  return null;
}
