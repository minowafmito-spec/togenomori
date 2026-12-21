import { CHARMS231 } from './quest231-data.js';
import { OUT297 } from './land297-run.js';
import { FISH_ITEMS } from './fish223-data.js';
const Q = typeof location !== 'undefined' ? location.search : '';
export const SHRINE311 = {
  on: !/[?&]shrine311=0\b/.test(Q),
  reach: 2.9, rise: 2.4,
  charm: 'cape',
  fish: ['mebaru', 'kurodai', 'suzuki'],
  first: ['潮で角の丸くなった石の祠。供え皿には、木の実の殻が積もっている。', '石に文字が残っている。「海のものを一尾供えよ。岬は、その者の足を見ている」'],
  give: ['魚を皿に置いて、手を合わせた。', '風が一度やんで、祠の奥で乾いた音がした。藍の糸で巻いた、小さな貝の守りだ。'],
  after: [
    ['沖から来た風が、祠の屋根を鳴らしている。'],
    ['供え皿の魚は、もうない。鳥の足あとが、海の方へ続いている。'],
    ['手を合わせた。ここからは、歩いてきた道がぜんぶ見える。'],
  ],
};
export function fish311(inv) { for (const id of SHRINE311.fish) if (inv && Math.floor(Number(inv[id])) > 0) return id; return ''; }
export const has311 = (S) => !!S && Array.isArray(S.charms) && S.charms.includes(SHRINE311.charm);
export function offer311(S, inv) {
  const id = fish311(inv); if (!S || !Array.isArray(S.charms) || !id || has311(S) || !Object.hasOwn(CHARMS231, SHRINE311.charm)) return null;
  inv[id] = Math.floor(Number(inv[id])) - 1; S.charms.push(SHRINE311.charm);
  const worn = !S.wear; if (worn) S.wear = SHRINE311.charm;
  return { fish: id, worn };
}
export function createShrine311(d) {
  const T = SHRINE311; if (!T.on) return null;
  const cand = { x: 0, z: 0, prompt: '', name: '岬の祠', use: '祠', ref: 'shrine311' }; let n = 0;
  const spot = () => { const O = d.play(), P = O && O.plan; return P ? P.spots.find((s) => s.land === 'shrine') || null : null; };
  let P0 = null, at = null;
  function near() {
    const H = d.hunter(); if (!H || !(H.pos.x > OUT297.x0) || H.state !== 'move') return null;
    const O = d.play(), P = O && O.plan; if (P !== P0) { P0 = P; at = spot(); }
    return at && Math.hypot(at.x - H.pos.x, at.z - H.pos.z) < T.reach && Math.abs(H.pos.y - at.y) < T.rise ? at : null;
  }
  function fCand() {
    const s = near(), D = d.dialogue(); if (!s || (D && D.isOpen)) return null;
    const own = has311(d.G.quest231), f = own ? '' : fish311(d.G.inv);
    cand.x = s.x; cand.z = s.z; cand.prompt = f ? `<kbd>F</kbd> ${FISH_ITEMS[f] ? FISH_ITEMS[f].name : '魚'}を供える` : own ? '<kbd>F</kbd> 手を合わせる' : '<kbd>F</kbd> 祠を調べる';
    return cand;
  }
  const W = { id: 'shrine311', name: '岬の祠', x: 0, z: 0, root: null, def: { sit: true }, talked: 0 };
  function who(s) { W.x = s.x; W.z = s.z; W.root = { position: { x: s.x, y: s.y, z: s.z } }; return W; }
  function update() { const D = d.dialogue(), H = d.hunter(); if (D && D.isOpen && D.who === W && H && Math.hypot(H.pos.x - W.x, H.pos.z - W.z) > 6) D.close(); }
  function interact() {
    const s = near(); if (!s) return false;
    const D = d.dialogue(), S = d.G.quest231, own = has311(S), say = (lines, after) => { if (D) D.open(who(s), lines, { onClose: after }); else { d.banner('岬の祠', lines.join(''), 5); if (after) after(); } return true; };
    if (own) return say(T.after[n++ % T.after.length]);
    const r = offer311(S, d.G.inv);
    if (!r) return say(T.first, () => d.toast('岬の祠', '海の魚（メバル・クロダイ・スズキ）を供えると、何かあるかもしれない', 6000));
    d.save('shrine311'); d.log?.('shrine311: ' + r.fish + ' given');
    const C = CHARMS231[T.charm];
    return say(T.give, () => { d.sfx?.rareGlint?.(); d.banner(C.name + 'を授かった', C.note + (r.worn ? '' : '。拠点の掲示板で身につけられる'), 5); });
  }
  const api = { T, fCand, interact, update, at: spot };
  if (typeof window !== 'undefined') window.__shrine311 = api;
  return api;
}
