import { heightAt, brook65At, lakeDepthAt218, LAYOUT } from './world.js';
import { bearing221 } from './map221-bearing.js';
import { FREE218, LAKE218, rimRise218, free218Open } from './free218.js';
import { WIDE281 } from './wide281.js';
import { DESERT291, rock291, rimDes291 } from './desert291.js';
import { HEAD348, rim348 } from './head348.js';
import { SOUTH361, WAYS361, CAMPWAY361, brink361, southLand361 } from './south361.js';
import { SEA329, STACKS329, WAYS329, inSea329, seaH329, seaLand329, edge329 } from './sea329.js';
import { CLIMB294, thornIn294 } from './climb294.js';
import { WAY386, bank386, lane386 } from './way386.js';
import { RIDGE373, ridgeOpen373, viewMore373 } from './ridge373.js';
import { VALLEY, ROUTE, NPCS, valleyReach, valleyGrid, valleyWaterLevel } from './valley-data.js';
import { FIELD218_PLACES, restKey, forgeKey } from './field218-data.js';
import { ITEMS } from './rules.js';
import { ONI220 } from './oni220-data.js';
import { APEX220 } from './apex220-data.js';
import { SERPENT221 } from './serpent221-data.js';
import { EAGLE222 } from './eagle222-data.js';
import { AREA227, AREA227_PAGE_IDS, area227WalkAt, area227WetAt } from './area227-data.js';
import { BEAST233, BEAST233_PAGE_IDS } from './beast233-data.js';
import { WILD236, WILD236_PAGE_IDS } from './wild236-data.js';
import { LORD326 } from './lord326-data.js';
import { CRAB331 } from './crab331-data.js';
import { DESERT283 } from './desert283-data.js';
import { WILD218 } from './wild218.js';
import { WILD219 } from './wild219.js';
import { FISH223 } from './fish223-data.js';
import { viewMore295 } from './tree295-data.js';
import { layoutLabels232 } from './ux232.js';
import { placeName335 } from './seafin335-data.js';
import { SEAFIN336 } from './seafin336-data.js';
import {
  MAP221, FOG_N, fogCell, fogHas, fogReveal, fogCount, mapState221, mapSave221,
  PLACES221, BOOK221, bookByKill, tellIdOf, MARKS221, NEAR_MARKS221, bookKills, bookStanding,
} from './map221-data.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const W0 = MAP221.view || MAP221.world, S = MAP221.px, MG = 28;
const CW = Math.round((W0.x1 - W0.x0) * S) + MG * 2, CH = Math.round((W0.z1 - W0.z0) * S) + MG * 2;
const cxOf = (x) => MG + (W0.x1 - x) * S, cyOf = (z) => MG + (W0.z1 - z) * S;
function fixedRects232(c) {
  const out = [];
  const add = (t, x, z, size) => { c.font = `${size}px "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "MS PMincho", serif`; const w = c.measureText(t).width + 4, px = cxOf(x), py = cyOf(z); out.push({ x0: px - w / 2, y0: py - size * 0.6, x1: px + w / 2, y1: py + size * 0.6 }); };
  add('ト ゲ の 森', -30, 4, 26); add('渓 谷', -24, 214, 30);
  if (SOUTH361.on) { add(SOUTH361.ink.name, SOUTH361.ink.at[0], SOUTH361.ink.at[1], 26); for (const p of SOUTH361.places) add(p.name, p.at[0], p.at[1], 14); }
  if (WIDE281.on) add('西 の 砂 丘', 196, -62, 30);
  if (MAP221.sea) add(SEA329.ink.name, SEA329.ink.at[0], SEA329.ink.at[1], 30);
  for (const p of PLACES221) { const q = placeName335(p); add(p.name, q[0], q[1], 14); }
  const gx = cxOf(LAYOUT.gateX ?? 0), gy = cyOf(LAYOUT.gateZ);
  if (Number.isFinite(gx + gy)) out.push({ x0: gx - 9, y0: gy - 3, x1: gx + 9, y1: gy + 3 });
  return out;
}
const INK = { paper: [229, 214, 180], age: [176, 140, 92], ink: [74, 52, 34], sepia: [126, 92, 58], water: [112, 142, 146], deep: [80, 108, 118],
  shore: [52, 66, 72], wood: [118, 124, 86], hatch: [96, 70, 46], road: 'rgba(124, 52, 30, 0.88)', seal: '#a3271b' };
const SIL = {
  boar: 'M12 46 Q10 35 20 28 Q32 20 52 19 Q58 11 66 15 Q72 9 78 15 Q90 17 99 25 Q107 29 111 37 L114 41 Q112 46 105 45 L101 47 Q97 51 93 50 L91 62 L86 62 L85 52 Q70 55 53 54 L49 62 L44 62 L43 53 Q33 52 27 50 L25 62 L20 62 L20 51 Q13 49 12 46 Z M40 21 L36 12 L44 19 L46 9 L52 18 L57 8 L60 17 L66 7',
  wolf: 'M8 28 Q15 34 23 36 Q31 28 50 28 L78 27 Q84 20 87 13 L90 20 Q93 17 96 13 L97 22 Q104 25 111 30 Q109 34 101 34 Q96 36 92 38 L90 46 L88 62 L84 62 L84 46 Q70 48 56 46 L51 62 L47 62 L46 46 Q37 44 31 42 L29 62 L25 62 L25 42 Q16 39 8 28 Z',
  fox: 'M4 34 Q12 26 24 34 Q32 30 50 31 L78 30 Q84 24 86 16 L89 23 Q92 20 95 16 L96 25 Q103 28 112 33 Q109 36 101 36 Q96 38 92 40 L90 47 L88 60 L84 60 L84 47 Q70 49 56 47 L51 60 L47 60 L46 47 Q37 46 30 44 L28 60 L24 60 L24 43 Q14 44 4 34 Z',
  bear: 'M10 50 Q8 34 22 26 Q36 16 58 20 Q70 14 80 22 Q90 22 98 28 Q106 30 112 36 Q113 41 107 43 L100 44 Q96 47 93 48 L92 62 L84 62 L83 52 Q70 55 52 54 L48 62 L40 62 L39 54 Q28 54 22 52 L21 62 L13 62 L13 54 Q10 53 10 50 Z M92 22 L94 16 L98 21',
  deer: 'M18 34 Q20 26 34 26 L74 26 Q80 22 84 16 L80 8 L84 12 L84 4 L87 12 L90 6 L89 15 Q96 16 100 22 Q102 26 96 26 Q90 28 88 32 L86 40 L84 66 L81 66 L80 42 Q66 44 52 43 L50 66 L47 66 L46 42 Q36 42 30 40 L28 66 L25 66 L25 40 Q19 39 18 34 Z M80 8 L76 2 M84 4 L82 0',
  small: 'M14 48 Q10 38 22 32 Q36 25 58 26 Q72 24 82 30 Q92 30 100 37 Q104 42 98 44 L92 44 Q90 48 86 49 L84 58 L79 58 L79 51 Q66 53 52 52 L48 58 L43 58 L43 52 Q32 52 26 50 L24 58 L19 58 L19 50 Q15 50 14 48 Z',
  hare: 'M22 52 Q16 42 26 34 Q40 26 58 30 Q66 26 72 26 L70 6 Q74 4 76 10 L78 24 L80 6 Q84 4 85 10 L83 26 Q92 28 96 36 Q96 40 90 40 Q84 42 80 46 L80 60 L74 60 L72 52 Q56 56 44 56 L40 62 L30 62 Q24 58 22 52 Z',
  bird: 'M6 40 L40 36 Q46 28 58 28 Q68 26 74 30 Q80 22 88 22 Q96 24 98 28 L104 30 L98 32 Q94 36 90 38 Q84 46 72 48 L68 60 L65 60 L66 49 L60 49 L58 60 L55 60 L56 49 Q46 48 40 42 Z',
  heron: 'M30 36 Q36 26 52 26 Q60 26 64 30 Q70 20 72 10 Q74 2 82 4 L104 8 L84 10 Q80 12 79 18 Q76 28 70 36 Q64 44 52 44 L52 66 L50 66 L49 45 L45 45 L45 66 L43 66 L42 44 Q32 42 30 36 Z',
  duck: 'M14 44 Q16 36 30 34 Q46 32 62 36 Q66 26 74 22 Q84 20 88 26 L98 28 L88 31 Q84 34 80 38 Q88 46 80 52 Q60 58 30 54 Q16 52 14 44 Z M6 58 L112 58',
  owl: 'M42 64 Q34 50 36 34 Q36 20 46 14 L44 6 L52 12 Q60 10 68 12 L76 6 L74 14 Q84 20 84 34 Q86 50 78 64 Z M30 66 L92 66',
  crab: 'M30 42 Q30 28 60 26 Q90 28 90 42 Q90 52 60 54 Q30 52 30 42 Z M30 38 L18 30 Q8 24 12 14 Q20 12 22 22 L26 26 Q28 18 34 18 L32 30 Z M90 38 L102 30 Q112 24 108 14 Q100 12 98 22 L94 26 Q92 18 86 18 L88 30 Z M34 50 L20 62 M42 53 L32 66 M86 50 L100 62 M78 53 L88 66',
  newt: 'M4 40 Q20 34 40 36 Q52 30 72 32 Q86 30 98 34 Q110 36 114 42 Q110 48 96 48 Q84 50 72 48 Q56 50 42 46 Q22 46 4 40 Z M48 46 L42 58 L50 56 M66 48 L70 60 L76 56 M50 34 L44 24 L52 26 M70 32 L74 22 L80 26',
  raptor: 'M2 30 Q20 22 40 26 Q50 18 56 20 Q58 12 64 12 Q70 12 72 18 L78 20 L72 22 Q70 26 66 28 Q80 24 118 30 Q100 34 84 40 Q74 44 66 44 L70 52 L64 50 L66 58 L58 56 L56 50 L52 60 L48 52 Q44 50 46 44 Q36 44 24 40 Q12 36 2 30 Z',
  snake: 'M8 58 Q20 44 36 52 Q52 62 64 48 Q74 36 62 26 Q54 18 64 12 Q74 6 88 10 Q100 12 106 18 L110 22 Q104 26 96 24 Q84 20 78 24 Q72 28 78 34 Q90 46 76 60 Q60 72 40 62 Q26 56 16 62 Z',
  ape: 'M30 64 Q26 48 32 36 Q30 24 40 18 Q48 12 58 14 Q64 6 74 10 Q82 14 80 24 Q88 28 92 38 Q98 48 96 64 L86 64 L84 50 Q78 52 72 50 L74 64 L62 64 L60 52 Q50 54 44 50 L42 64 Z',
};
SIL.fish = 'M10 38 Q22 24 46 22 Q60 14 70 22 Q84 24 94 32 L110 20 Q106 36 110 52 L94 42 Q84 50 66 52 L60 60 L54 52 Q30 52 10 38 Z';
SIL.duck = SIL.duck.replace(' M6 58 L112 58', '');
SIL.owl = SIL.owl.replace(' M30 66 L92 66', '');
const svgOf = (shape, known) => `<svg class="m221sil${known ? ' k' : ''}" viewBox="0 0 120 72" aria-hidden="true"><path d="${SIL[shape] || SIL.small}"/></svg>`;
const pageOn = (p) => !((p.id === 'onikuma' && !ONI220.on) || (p.id === 'apex' && !APEX220.on) || (p.id === 'serpent' && !SERPENT221.on) || (p.id === 'eagle' && !EAGLE222.on)
  || (['deer', 'hare', 'fox', 'pheasant', 'bear'].includes(p.id) && !WILD218.on)
  || (['tanuki', 'badger', 'macaque', 'heron', 'duck', 'owl'].includes(p.id) && !WILD219.on)
  || (p.fish && !FISH223.on)
  || (AREA227_PAGE_IDS.includes(p.id) && !AREA227.on)
  || (BEAST233_PAGE_IDS.includes(p.id) && !BEAST233.on)
  || (p.id === 'lord' && !(LORD326.on && DESERT283.on)) || (p.id === 'suna283' && !DESERT283.on)
  || (p.id === 'shiomane' && !(CRAB331.on && SEA329.on))
  || (WILD236_PAGE_IDS.includes(p.id) && !WILD236.on)
  || (p.sea336 && !(SEAFIN336.on && SEA329.on)));
const PAGES = BOOK221.filter(pageOn);
const PAGE_ID = {};
for (const p of BOOK221) PAGE_ID[p.id] = p;
const SIGN_SRC = [['oni', 'trail', 'oni:trail'], ['oni', 'claw', 'oni:claw'], ['oni', 'carcass', 'oni:carcass'], ['serpent', 'shed', 'serpent:shed'], ['serpent', 'swath', 'serpent:swath'], ['eagle', 'feather', 'eagle:feather'], ['eagle', 'carcass', 'eagle:carcass'], ['eagle', 'shadow', 'eagle:shadow']];
const SEAL = { onikuma: '鬼', serpent: '蛇', eagle: '鷹', apex: '神', nushi: '淵', hihi: '狒', boar: '猪', gama: '蟇', stag: '角', lord: '砂', shiomane: '蟹' };
SIL.toad = 'M10 56 Q8 40 20 32 Q24 18 40 16 Q52 10 62 18 Q74 14 84 20 Q98 26 104 40 Q112 52 106 60 L94 60 Q96 52 88 50 L84 60 L70 60 Q72 52 64 50 Q50 54 40 50 L36 60 L22 60 Q26 52 20 50 Z';
export function createMap221(d) {
  const T = MAP221;
  let st = mapState221(null);
  const tm = { t: 0, tt: 0, since: 0, cells: 0, n: 0, fogV: 1, drawnV: 0, hx: NaN, hz: NaN, hf: NaN };
  const H0 = { x: 0, z: 0 };
  const view373 = { cells: 0, told: false };
  const markOf = (id) => { for (let i = 0; i < st.marks.length; i++) if (st.marks[i][0] === id) return st.marks[i]; return null; };
  function addMark(id, x, z, why) {
    if (markOf(id) || !MARKS221[id] || !Number.isFinite(x + z)) return false;
    st.marks.push([id, Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
    tm.fogV++;
    const M = MARKS221[id], P = PAGE_ID[M.page];
    if (d.toast) d.toast('地図に印をつけた', `${P ? P.name + 'の痕跡　' : ''}${M.label}　<kbd>M</kbd> 地図`); 
    d.log?.(`map221 mark ${id} at ${x.toFixed(1)},${z.toFixed(1)} (${why})`);
    d.save?.('map221 mark ' + id);
    tm.since = 0; tm.cells = 0;
    return true;
  }
  function see(id) {
    if (!PAGE_ID[id] || st.seen.includes(id)) return false;
    st.seen.push(id);
    tm.fogV++;
    d.log?.('map221 seen ' + id);
    return true;
  }
  function learn(id, tell) {
    let L = st.tells[id];
    if (L && L.includes(tell)) return;
    if (!L) { L = []; st.tells[id] = L; }
    L.push(tell);
    d.log?.(`map221 tell ${id} ${tell}`);
  }
  const near = (x, z, r) => { const dx = x - H0.x, dz = z - H0.z; return dx * dx + dz * dz < r * r; };
  const H1 = { x: 0, z: 0 };
  function nearestOf(list) {
    let bd = Infinity;
    H1.x = H0.x; H1.z = H0.z;
    if (!list) return H1;
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = (p[0] - H0.x) ** 2 + (p[1] - H0.z) ** 2;
      if (q < bd) { bd = q; H1.x = p[0]; H1.z = p[1]; }
    }
    return H1;
  }
  function check() {
    const h = d.hunter();
    if (!h || !h.pos) return;
    H0.x = h.pos.x; H0.z = h.pos.z;
    if (!Number.isFinite(H0.x + H0.z)) return;
    const more373 = RIDGE373.on ? viewMore373(H0.x, H0.z, heightAt) : 0;
    const n = fogReveal(st.fog, H0.x, H0.z, T.reveal + (d.up295 ? viewMore295(d.up295()) : 0) + (T.sea && H0.x < T.sea.x1 ? T.openR : 0) + more373);
    if (n) { tm.cells += n; tm.fogV++; }
    if (more373 > 0 && !view373.told) {
      view373.cells += n;
      const word = d.$ ? d.$('toast218') : null;
      if (view373.cells >= RIDGE373.view.tell && more373 >= RIDGE373.view.high && !(word && word.classList.contains('on'))) { view373.told = true; if (d.toast) d.toast('見晴らしがいい', '尾根の上からは遠くまで見える。地図が広く開いた　<kbd>M</kbd> 地図'); d.log?.('map221 ridge373 view: ' + view373.cells + ' cells'); }
    }
    const M = d.mods;
    const cr = M.critters;
    if (cr && cr.list) {
      const L = cr.list;
      for (let i = 0; i < L.length; i++) { const c = L[i]; if (c && c.alive && c.dist < T.seeR.critter && !st.seen.includes(c.kind)) see(c.kind); }
    }
    const R = T.seeR.boss, b = M.beast;
    if (b && b.alive && b.root && b.root.visible && b.pos && near(b.pos.x, b.pos.z, R)) see('boar');
    const nu = M.nushi; if (nu && nu.alive && nu.fighting) see('nushi');
    const hi = M.hihi; if (hi && hi.alive && (hi.fighting || hi.watching || near(hi.x, hi.z, 22))) see('hihi');
    const oni = M.oni; if (oni && oni.alive && near(oni.x, oni.z, R)) see('onikuma');
    const ap = M.apex, w = ap && ap.wolf; if (w && w.alive && (w.fighting || near(w.x, w.z, 22))) see('apex');
    const sp = M.serpent, sn = sp && sp.snake; if (sn && sn.alive && sn.fighting) see('serpent');
    const eg = M.eagle, bd = eg && eg.bird; if (bd && bd.alive && (bd.fighting || near(bd.x, bd.z, 30))) see('eagle');
    const ld = M.lord; if (ld) { if (ld.spotted && !markOf('lord:back')) addMark('lord:back', LORD326.home.x, LORD326.home.z, 'sign'); if (ld.alive && ld.fighting) see('lord'); }
    const cb = M.crab; if (cb) { if (cb.spotted && !markOf('shiomane:mound')) addMark('shiomane:mound', CRAB331.burrow.x, CRAB331.burrow.z, 'sign'); if (cb.alive && (cb.fighting || (cb.out && near(cb.x, cb.z, 30)))) see('shiomane'); }
    const sm = M.suna; if (sm && sm.shown) see('suna283');
    for (let i = 0; i < SIGN_SRC.length; i++) {
      const s = SIGN_SRC[i];
      if (markOf(s[2])) continue;
      const m = M[s[0]], seen = m && m.tally && m.tally.signs;
      if (!seen || seen[s[1]] === undefined) continue;
      let p = H0;
      if (s[2] === 'oni:trail') p = nearestOf(ONI220.signs.trail);
      else if (s[2] === 'oni:claw') p = nearestOf(ONI220.signs.claws);
      else if (s[2] === 'oni:carcass') { H1.x = ONI220.signs.carcass[0]; H1.z = ONI220.signs.carcass[1]; p = H1; }
      else if (s[2] === 'eagle:feather' && m.signs && m.signs.feathers) p = nearestOf(m.signs.feathers);
      else if (s[2] === 'eagle:carcass' && m.signs && Array.isArray(m.signs.carcass)) { H1.x = m.signs.carcass[0]; H1.z = m.signs.carcass[1]; p = H1; }
      else if (s[2] === 'serpent:shed' && m.signs && Array.isArray(m.signs.shed) && Number.isFinite(m.signs.shed[0] + m.signs.shed[1])) { H1.x = m.signs.shed[0]; H1.z = m.signs.shed[1]; p = H1; }
      addMark(s[2], p.x, p.z, 'sign');
    }
    for (let i = 0; i < NEAR_MARKS221.length; i++) {
      const q = NEAR_MARKS221[i];
      if ((q[0] === 'apex:hollow' && !APEX220.on) || (q[0] === 'eagle:eyrie' && !EAGLE222.on) || markOf(q[0])) continue;
      if (near(q[1], q[2], q[3])) addMark(q[0], q[1], q[2], 'near');
    }
    if (tm.cells >= T.saveAfter.cells && tm.since >= T.saveAfter.s) { tm.cells = 0; tm.since = 0; d.save?.('map221 fog'); }
  }
  function checkTells() {
    const M = d.mods, b = M.beast;
    if (b && b.alive && b.root && b.root.visible && b.pos && near(b.pos.x, b.pos.z, 40)) { const t = tellIdOf(PAGE_ID.boar, b.state); if (t) learn('boar', t); }
    const nu = M.nushi;
    if (nu && nu.alive && nu.fighting) { const t = tellIdOf(PAGE_ID.nushi, nu.tired ? 'tired' : nu.telling); if (t) learn('nushi', t); }
    const hi = M.hihi;
    if (hi && hi.alive && hi.fighting) { const t = tellIdOf(PAGE_ID.hihi, hi.telling); if (t) learn('hihi', t); }
    const oni = M.oni;
    if (oni && oni.alive && oni.fighting) { const t = tellIdOf(PAGE_ID.onikuma, oni.telling); if (t) learn('onikuma', t); }
    const w = M.apex && M.apex.wolf;
    if (w && w.alive && w.fighting) { const t = tellIdOf(PAGE_ID.apex, w.telling); if (t) learn('apex', t); }
    const sp = M.serpent;
    if (sp && sp.snake && sp.snake.alive && sp.snake.fighting) { const t = tellIdOf(PAGE_ID.serpent, sp.telling); if (t) learn('serpent', t); }
    const ld = M.lord; if (ld && ld.alive && ld.fighting) { const t = tellIdOf(PAGE_ID.lord, ld.move); if (t) learn('lord', t); }
    const cb = M.crab; if (cb && cb.alive && cb.fighting) { const t = tellIdOf(PAGE_ID.shiomane, cb.move); if (t) learn('shiomane', t); }
    const sm = M.suna; if (sm && sm.shown) { const t = tellIdOf(PAGE_ID.suna283, sm.move); if (t) learn('suna283', t); }
    const eg = M.eagle;
    if (eg && eg.bird && eg.bird.alive && eg.bird.fighting) { const t = tellIdOf(PAGE_ID.eagle, eg.telling || eg.bird.state.state); if (t) learn('eagle', t); }
  }
  const G = { nx: Math.round(W0.x1 - W0.x0) + 1, nz: Math.round(W0.z1 - W0.z0) + 1 };
  const B = { stage: 0, row: 0, ms: 0, done: false, h: null, wet: null, walk: null, gx: null, gz: null, tree: null, noise: null, img: null, blank: null, trees: null, rocks: null };
  let base = null, over = null, blank = null, fogMask = null, view = null, paper = null, ring = null, rafId = 0;
  function makeNoise() {
    const N = 256, out = new Float32Array(N * N);
    const hsh = (i, j, p, s) => { const v = Math.sin(((i % p + p) % p) * 127.1 + ((j % p + p) % p) * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
    let amp = 0.5, tot = 0;
    for (let o = 0, P = 6; o < 5; o++, P *= 2, amp *= 0.55) {
      tot += amp;
      for (let y = 0; y < N; y++) {
        const fy = y / N * P, j = Math.floor(fy), v = fy - j, vv = v * v * (3 - 2 * v);
        for (let x = 0; x < N; x++) {
          const fx = x / N * P, i = Math.floor(fx), u = fx - i, uu = u * u * (3 - 2 * u);
          const a = hsh(i, j, P, o), b = hsh(i + 1, j, P, o), c = hsh(i, j + 1, P, o), e = hsh(i + 1, j + 1, P, o);
          out[y * N + x] += amp * ((a * (1 - uu) + b * uu) * (1 - vv) + (c * (1 - uu) + e * uu) * vv);
        }
      }
    }
    for (let k = 0; k < out.length; k++) out[k] /= tot;
    return out;
  }
  const nz256 = (x, y) => B.noise[((y & 255) << 8) | (x & 255)];
  function reachAt(x, z) {
    const g = valleyGrid(), r = valleyReach();
    const i = Math.round((x - g.x0) / g.step), j = Math.round((z - g.z0) / g.step);
    if (i < 0 || j < 0 || i >= g.nx || j >= g.nz) return -1;
    return r[j * g.nx + i];
  }
  const top8 = (x, z) => (!HEAD348.on || !(z < HEAD348.gate[1]) ? -1 : z < HEAD348.z1 ? clamp(rim348(x, z) / 1.5, -1, 1) : heightAt(x, z) > 6.5 && Math.max(Math.abs(heightAt(x + 0.8, z) - heightAt(x - 0.8, z)), Math.abs(heightAt(x, z + 0.8) - heightAt(x, z - 0.8))) < 1.3 ? 1 : -1);
  function walkAt(x, z) {
    if (inSea329(x, z)) return edge329(x, z) < 0 || Math.max(Math.abs(seaH329(x + 0.8, z) - seaH329(x - 0.8, z)), Math.abs(seaH329(x, z + 0.8) - seaH329(x, z - 0.8))) > 2 ? -1 : 1;
    if (SOUTH361.on && x >= 54 && x < 72 && z < -24 && z > -432 && x < brink361(z)) return 1;
    if (WAY386.on && ((x > WAY386.x0 && x < 80 && ridgeOpen373(x, z, 1)) || bank386(x, z) || lane386(x, z))) return 0.6;
    const des = WIDE281.on && x > WIDE281.x0 - 2;
    if (AREA227.on && z > AREA227.seam && !des) return Math.max(area227WalkAt(x, z), top8(x, z));
    if (z > VALLEY.z0 + 0.5 && !des) {
      let s = 0;
      for (let a = -1; a <= 1; a += 2) for (let b2 = -1; b2 <= 1; b2 += 2) s += reachAt(x + a * 0.4, z + b2 * 0.4) === 1 ? 1 : 0;
      return Math.max(s / 2 - 1, top8(x, z));
    }
    if (DESERT291.on && des && rock291(x, z, 1) && Math.max(Math.abs(heightAt(x + 0.7, z) - heightAt(x - 0.7, z)), Math.abs(heightAt(x, z + 0.7) - heightAt(x, z - 0.7))) > 1.4) return -1;
    if (des && ridgeOpen373(x, z, 1)) return 0.6;
    if (FREE218.on && CLIMB294.on && rimDes291(x, z) < 0.05 && !(WIDE281.on && x > WIDE281.back[1] + 0.5)
      && thornIn294(x, z, FREE218.clamp, FREE218.ridge, { on: WIDE281.on, x0: WIDE281.x0, back: WIDE281.back, maxZ: WIDE281.walk.z1 })) return Math.max(0.6, 0.9 - rimRise218(x, z));
    if (FREE218.on) return free218Open(x, z, 1) ? 0.9 - rimRise218(x, z) : Math.min(-1, 0.9 - rimRise218(x, z));
    const L = LAYOUT.bounds;
    return Math.min(x - L.minX, L.maxX - x, z - L.minZ, L.maxZ + 16 - z) * 0.2;
  }
  function wetAt(x, z, h) {
    if (inSea329(x, z)) return SEA329.sea - h;
    if (WIDE281.on && x > WIDE281.x0 - 2) return -9;
    if (AREA227.on && z > AREA227.seam) return area227WetAt(x, z, h);
    if (z > VALLEY.z0) return valleyWaterLevel(z) - h;
    let w = -9;
    if (LAKE218.on) w = Math.max(w, fin(lakeDepthAt218(x, z), -9));
    const bq = brook65At(x, z);
    if (bq && Number.isFinite(bq.depth)) w = Math.max(w, bq.depth);
    return w;
  }
  function stepBuild(budget) {
    const t0 = performance.now();
    while (!B.done && performance.now() - t0 < budget) {
      if (B.stage === 0) {
        B.noise = makeNoise();
        const n = G.nx * G.nz;
        B.h = new Float32Array(n); B.wet = new Float32Array(n); B.walk = new Float32Array(n);
        B.stage = 1; B.row = 0;
      } else if (B.stage === 1) {
        const j = B.row, z = W0.z0 + j;
        for (let i = 0; i < G.nx; i++) {
          const x = W0.x0 + i, k = j * G.nx + i, h = fin(heightAt(x, z));
          B.h[k] = h; B.wet[k] = clamp(fin(wetAt(x, z, h), -9), -9, 9); B.walk[k] = clamp(fin(walkAt(x, z), -1), -3, 3);
        }
        if (++B.row >= G.nz) {
          const n = G.nx * G.nz;
          B.gx = new Float32Array(n); B.gz = new Float32Array(n);
          const seam = Math.round(VALLEY.z0 - W0.z0);
          for (let jj = 0; jj < G.nz; jj++) for (let ii = 0; ii < G.nx; ii++) {
            const k = jj * G.nx + ii, l = ii > 0 ? k - 1 : k, r = ii < G.nx - 1 ? k + 1 : k;
            const dn = jj > 0 && jj !== seam + 1 ? k - G.nx : k, up = jj < G.nz - 1 && jj !== seam ? k + G.nx : k;
            B.gx[k] = (B.h[r] - B.h[l]) / Math.max(1, (r - l)); B.gz[k] = (B.h[up] - B.h[dn]) / Math.max(1, (up - dn) / G.nx);
          }
          B.stage = 2; B.row = 0; B.trees = [];
        }
      } else if (B.stage === 2 && T.sea && SOUTH361.on && B.row >= SEA329.cx * SEA329.cz && B.row < SEA329.cx * SEA329.cz + SOUTH361.cx * SOUTH361.cz) {
        const k = B.row++ - SEA329.cx * SEA329.cz;
        for (const p of southLand361().scatter(k % SOUTH361.cx, Math.floor(k / SOUTH361.cx))) if (p.cls === 'tree') B.trees.push([p.x, p.z, 0.4 * p.scale]);
      } else if (B.stage === 2 && T.sea && B.row < SEA329.cx * SEA329.cz) {
        const k = B.row++;
        for (const p of seaLand329().scatter(k % SEA329.cx, Math.floor(k / SEA329.cx))) if (p.cls === 'tree' && p.x > W0.x0) B.trees.push([p.x, p.z, 0.4 * p.scale]);
      } else if (B.stage === 2) {
        const cols = (d.colliders && d.colliders()) || [];
        const tn = Math.ceil(G.nx / 2), tz = Math.ceil(G.nz / 2), dens = new Float32Array(tn * tz);
        B.rocks = [];
        if (T.sea) for (const s of STACKS329) B.rocks.push([s.x, s.z, s.r]);
        const inTree = (x, z) => { const i = Math.floor((x - W0.x0) / 2), j = Math.floor((z - W0.z0) / 2); if (i >= 0 && j >= 0 && i < tn && j < tz) dens[j * tn + i] += 1; };
        for (const p of B.trees) inTree(p[0], p[1]);
        for (const c of cols) {
          if (!c || !Number.isFinite(c.x + c.z + c.r) || c.npc || c.prop || c.low || inSea329(c.x, c.z) || (HEAD348.on && c.outer297)) continue;
          if (c.x < W0.x0 || c.x > W0.x1 || c.z < W0.z0 || c.z > W0.z1) continue;
          if (c.rock) { B.rocks.push([c.x, c.z, c.r]); continue; }
          if (!(c.thin || c.r <= 1.0)) continue;
          B.trees.push([c.x, c.z, c.r]);
          inTree(c.x, c.z);
        }
        for (let p = 0; p < 2; p++) {
          const o = new Float32Array(dens.length);
          for (let j = 0; j < tz; j++) for (let i = 0; i < tn; i++) {
            let s = 0, w = 0;
            for (let b2 = -1; b2 <= 1; b2++) for (let a = -1; a <= 1; a++) { const ii = i + a, jj = j + b2; if (ii < 0 || jj < 0 || ii >= tn || jj >= tz) continue; const k = a || b2 ? 1 : 2; s += dens[jj * tn + ii] * k; w += k; }
            o[j * tn + i] = s / w;
          }
          dens.set(o);
        }
        B.tree = { n: tn, z: tz, d: dens };
        B.trees.sort((a, b2) => b2[1] - a[1]);
        base = base || mkCanvas();
        blank = blank || mkCanvas();
        B.img = base.getContext('2d').createImageData(CW, CH);
        B.blank = blank.getContext('2d').createImageData(CW, CH);
        B.stage = 3; B.row = 0;
      } else if (B.stage === 3) {
        const rows = 8;
        for (let r = 0; r < rows && B.row < CH; r++, B.row++) pixelRow(B.row);
        if (B.row >= CH) {
          base.getContext('2d').putImageData(B.img, 0, 0);
          blank.getContext('2d').putImageData(B.blank, 0, 0);
          B.img = null; B.blank = null;
          B.stage = 4;
        } else if ((B.row & 63) < rows) base.getContext('2d').putImageData(B.img, 0, 0, 0, Math.max(0, B.row - 72), CW, 80);
      } else if (B.stage === 4) {
        inkStrokes(base.getContext('2d'));
        B.stage = 5; B.done = true;
        B.h = B.wet = B.walk = B.gx = B.gz = B.noise = B.tree = null;
        B.ms = Math.round(B.ms + performance.now() - t0);
        d.log?.(`map221 drawn: ${CW}x${CH}, ${B.trees.length} trees, ${B.rocks.length} rocks, ${B.ms} ms in slices`);
        tm.drawnV = 0;
        return true;
      }
    }
    B.ms += performance.now() - t0;
    return B.done;
  }
  function mkCanvas() { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; }
  const PX = { h: 0, wet: 0, walk: 0, gx: 0, gz: 0 };
  function grid(fx, fz) {
    const i = clamp(Math.floor(fx), 0, G.nx - 2), j = clamp(Math.floor(fz), 0, G.nz - 2), u = clamp(fx - i, 0, 1), v = clamp(fz - j, 0, 1);
    const k = j * G.nx + i, k1 = k + 1, k2 = k + G.nx, k3 = k2 + 1;
    const a = (1 - u) * (1 - v), b2 = u * (1 - v), c = (1 - u) * v, e = u * v;
    PX.h = B.h[k] * a + B.h[k1] * b2 + B.h[k2] * c + B.h[k3] * e;
    PX.wet = B.wet[k] * a + B.wet[k1] * b2 + B.wet[k2] * c + B.wet[k3] * e;
    PX.walk = B.walk[k] * a + B.walk[k1] * b2 + B.walk[k2] * c + B.walk[k3] * e;
    PX.gx = B.gx[k] * a + B.gx[k1] * b2 + B.gx[k2] * c + B.gx[k3] * e;
    PX.gz = B.gz[k] * a + B.gz[k1] * b2 + B.gz[k2] * c + B.gz[k3] * e;
  }
  function treeD(x, z) {
    const t = B.tree, fx = (x - W0.x0) / 2 - 0.5, fz = (z - W0.z0) / 2 - 0.5;
    const i = clamp(Math.floor(fx), 0, t.n - 2), j = clamp(Math.floor(fz), 0, t.z - 2), u = clamp(fx - i, 0, 1), v = clamp(fz - j, 0, 1), k = j * t.n + i;
    return (t.d[k] * (1 - u) + t.d[k + 1] * u) * (1 - v) + (t.d[k + t.n] * (1 - u) + t.d[k + t.n + 1] * u) * v;
  }
  function pixelRow(py) {
    const img = B.img.data, bl = B.blank.data, P = INK.paper, A = INK.age;
    const z = W0.z1 - (py - MG) / S;
    for (let px = 0; px < CW; px++) {
      const n1 = nz256(px >> 1, py >> 1), n2 = nz256(px * 3 + 91, py * 3 + 17), fib = nz256((px >> 2) + 40, py * 5 + 7), gr = nz256(px * 7 + 3, py * 7 + 11);
      const ex = Math.min(px, CW - 1 - px) / 60, ey = Math.min(py, CH - 1 - py) / 60, edge = 1 - sstep(0, 1, Math.min(ex, ey) + (n1 - 0.5) * 0.5);
      const age = clamp(0.18 + (n1 - 0.5) * 0.7 + edge * 0.75, 0, 1);
      const lum = 0.96 + (n2 - 0.5) * 0.07 + (fib - 0.5) * 0.08 + (gr - 0.5) * 0.06;
      let r = (P[0] + (A[0] - P[0]) * age * 0.55) * lum, g = (P[1] + (A[1] - P[1]) * age * 0.55) * lum, b = (P[2] + (A[2] - P[2]) * age * 0.55) * lum;
      const o = (py * CW + px) * 4;
      bl[o] = r * 0.95; bl[o + 1] = g * 0.94; bl[o + 2] = b * 0.92; bl[o + 3] = 255;
      if (px >= MG && px < CW - MG && py >= MG && py < CH - MG) {
        const x = W0.x1 - (px - MG) / S;
        grid(x - W0.x0, z - W0.z0);
        const gl = Math.hypot(PX.gx, PX.gz);
        const sh = clamp(-(PX.gx * 0.7 + PX.gz * 0.7) / Math.sqrt(1 + gl * gl) * 1.6, -1, 1);
        let k = 1 + sh * 0.07;
        r *= k; g *= k; b *= k;
        const water = PX.wet > 0;
        if (!water) {
          const wd = sstep(0.05, 0.9, treeD(x, z)) * (0.75 + 0.5 * n2);
          r += (INK.wood[0] - r) * wd * 0.3; g += (INK.wood[1] - g) * wd * 0.3; b += (INK.wood[2] - b) * wd * 0.3;
        }
        const off = sstep(0.1, -0.7, PX.walk) * (water ? 0 : 1);
        if (off > 0.01) {
          r += (A[0] * 0.8 - r) * off * 0.32; g += (A[1] * 0.8 - g) * off * 0.32; b += (A[2] * 0.8 - b) * off * 0.32;
          const hp = (px + py + (n1 - 0.5) * 6) / 6, hd = Math.abs(hp - Math.round(hp)) * 6;
          let ln = clamp(1.1 - hd, 0, 1) * (0.55 + 0.45 * n2);
          if (gl > 0.9) { const hq = (px - py + (n2 - 0.5) * 5) / 5, hd2 = Math.abs(hq - Math.round(hq)) * 5; ln = Math.max(ln, clamp(1.0 - hd2, 0, 1) * sstep(0.9, 2.4, gl) * 0.9); }
          const a = ln * off * 0.5;
          r += (INK.hatch[0] - r) * a; g += (INK.hatch[1] - g) * a; b += (INK.hatch[2] - b) * a;
        }
        if (water) {
          const dk = sstep(0, 1.3, PX.wet), a = 0.5 + 0.3 * dk;
          const wr = INK.water[0] + (INK.deep[0] - INK.water[0]) * dk, wg = INK.water[1] + (INK.deep[1] - INK.water[1]) * dk, wb = INK.water[2] + (INK.deep[2] - INK.water[2]) * dk;
          r += (wr * (0.95 + 0.1 * n2) - r) * a; g += (wg * (0.95 + 0.1 * n2) - g) * a; b += (wb * (0.95 + 0.1 * n2) - b) * a;
          if (PX.wet < 0.9) {
            const c = PX.wet / 0.22, f = Math.abs(c - Math.round(c)), wgrd = Math.max(0.02, gl / S / 0.22);
            const ln = clamp(1 - f / Math.max(0.04, wgrd * 0.9), 0, 1) * 0.3 * (1 - sstep(0.5, 0.9, PX.wet));
            r += (INK.shore[0] - r) * ln; g += (INK.shore[1] - g) * ln; b += (INK.shore[2] - b) * ln;
          }
        } else if (gl < 1.1 && off < 0.5) {
          const c = PX.h, f = Math.abs(c - Math.round(c)), pxw = f / Math.max(0.004, gl / S);
          const major = Math.abs(Math.round(c) % 5) === 0;
          const ln = clamp(1 - pxw / (major ? 0.9 : 0.6), 0, 1) * (major ? 0.42 : 0.2) * (1 - sstep(0.7, 1.1, gl));
          r += (INK.sepia[0] - r) * ln; g += (INK.sepia[1] - g) * ln; b += (INK.sepia[2] - b) * ln;
        }
        const ws = Math.abs(PX.wet) / Math.max(0.01, Math.hypot(PX.gx, PX.gz) / S + 0.002);
        if (PX.wet > -0.5 && ws < 2.2) { const a = clamp(1 - ws / 2.2, 0, 1) * 0.85; r += (INK.shore[0] - r) * a; g += (INK.shore[1] - g) * a; b += (INK.shore[2] - b) * a; }
      }
      img[o] = r; img[o + 1] = g; img[o + 2] = b; img[o + 3] = 255;
    }
  }
  function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function inkStrokes(c) {
    const R = rnd(22107);
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [x, z, r0] of B.trees) {
      const px = cxOf(x), py = cyOf(z), rr = clamp(2.6 + r0 * 3.2 + R() * 1.4, 2.6, 6.5);
      c.fillStyle = 'rgba(70, 58, 36, 0.28)';
      c.beginPath(); c.arc(px + rr * 0.35, py + rr * 0.4, rr, 0, Math.PI * 2); c.fill();
      c.fillStyle = `rgba(${132 + (R() * 14 | 0)}, ${136 + (R() * 12 | 0)}, ${94 + (R() * 10 | 0)}, 0.9)`;
      c.beginPath();
      const lobes = 5 + (R() * 3 | 0), a0 = R() * 6.28;
      for (let i = 0; i <= lobes; i++) {
        const a = a0 + i / lobes * Math.PI * 2, rl = rr * (0.86 + R() * 0.22);
        if (i === 0) c.moveTo(px + Math.cos(a) * rl, py + Math.sin(a) * rl);
        else { const am = a - Math.PI / lobes, rm = rr * 1.12; c.quadraticCurveTo(px + Math.cos(am) * rm, py + Math.sin(am) * rm, px + Math.cos(a) * rl, py + Math.sin(a) * rl); }
      }
      c.closePath(); c.fill();
      c.strokeStyle = 'rgba(62, 48, 30, 0.75)'; c.lineWidth = 0.8; c.stroke();
      c.fillStyle = 'rgba(62, 48, 30, 0.6)';
      c.beginPath(); c.arc(px + rr * 0.15, py + rr * 0.2, 0.7, 0, Math.PI * 2); c.fill();
    }
    for (const [x, z, r0] of B.rocks) {
      const px = cxOf(x), py = cyOf(z), rr = clamp(r0 * S * 0.8, 2, 9), n = 5 + (R() * 3 | 0);
      c.beginPath();
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + R() * 0.4, rl = rr * (0.7 + R() * 0.35); if (i) c.lineTo(px + Math.cos(a) * rl, py + Math.sin(a) * rl); else c.moveTo(px + Math.cos(a) * rl, py + Math.sin(a) * rl); }
      c.closePath();
      c.fillStyle = 'rgba(160, 150, 130, 0.85)'; c.fill();
      c.strokeStyle = 'rgba(54, 44, 34, 0.8)'; c.lineWidth = 0.9; c.stroke();
    }
    const road = (pts, dash, w, col) => {
      if (!pts || pts.length < 2) return;
      c.strokeStyle = col || INK.road; c.lineWidth = w; c.setLineDash(dash);
      c.beginPath();
      c.moveTo(cxOf(pts[0][0]), cyOf(pts[0][1]));
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, mz = (pts[i][1] + pts[i + 1][1]) / 2;
        c.quadraticCurveTo(cxOf(pts[i][0]), cyOf(pts[i][1]), cxOf(mx), cyOf(mz));
      }
      const L = pts[pts.length - 1]; c.lineTo(cxOf(L[0]), cyOf(L[1]));
      c.stroke();
      c.setLineDash([]);
    };
    const forest = [[1.5, 3], [1.5, 17]];
    for (let z = 20; z <= 56; z += 4) forest.push([Math.sin(z * 0.08) * 3, z]);
    road(forest.concat(ROUTE.forest.slice(2)), [7, 4], 2.2);
    road(ROUTE.vale.slice(2), [7, 4], 2.2);
    road(ROUTE.ford, [2, 4], 2.2, 'rgba(60, 74, 80, 0.85)');
    road(ROUTE.ledge, [7, 4], 2.2);
    if (LAKE218.on) road(LAKE218.spur.pts, [4, 4], 1.5);
    if (T.sea) {
      road(SEA329.spur.pts, [4, 4], 1.5);
      if (SOUTH361.on) { road(CAMPWAY361, [4, 4], 1.5); for (const P of WAYS361) road(P, [4, 4], 1.5); }
      for (const w of WAYS329) road(w.pts.map((p) => [-p[0], p[1]]), [4, 4], 1.5);
      road(SEA329.bar.pts.map((p) => [-p[0], p[1]]), [2, 4], 2.2, 'rgba(60, 74, 80, 0.85)');
      c.strokeStyle = 'rgba(52, 70, 80, 0.5)'; c.lineWidth = 1;
      for (let z = -176; z < 440; z += 23) for (let x = -352; x < -150; x += 27) {
        const a = x + R() * 18, b = z + R() * 15;
        if (seaH329(a, b) > SEA329.sea - 3.4 || seaH329(a + 7, b) > SEA329.sea - 3.4 || seaH329(a - 7, b) > SEA329.sea - 3.4) continue;
        const px = cxOf(a), py = cyOf(b), w = 4 + R() * 3;
        c.beginPath(); c.moveTo(px - w * 1.6, py + 1); c.quadraticCurveTo(px - w * 0.8, py - 3.2, px, py + 1); c.quadraticCurveTo(px + w * 0.8, py - 3.2, px + w * 1.6, py + 1); c.stroke();
      }
    }
    c.strokeStyle = 'rgba(70, 48, 30, 0.85)'; c.lineWidth = 1.3;
    const cr = LAYOUT.campRadius;
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * Math.PI * 2, x = Math.sin(a) * cr, z = Math.cos(a) * cr;
      if (Math.abs(x - LAYOUT.gateX) < 2.4 && z > 0) continue;
      const px = cxOf(x), py = cyOf(z);
      c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.sin(a) * 4, py + Math.cos(a) * 4); c.stroke();
    }
    for (const [x, z] of [[6.4, -4.6], [2.6, -7.8], [-2.8, -7.6]]) {
      const px = cxOf(x), py = cyOf(z);
      c.fillStyle = 'rgba(204, 180, 132, 0.95)'; c.strokeStyle = 'rgba(60, 42, 28, 0.9)'; c.lineWidth = 1;
      c.beginPath(); c.rect(px - 6, py - 5, 12, 10); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(px - 6, py); c.lineTo(px + 6, py); c.stroke();
      c.fillStyle = 'rgba(60, 42, 28, 0.85)'; c.beginPath(); c.moveTo(px - 2, py + 5); c.lineTo(px, py + 1.5); c.lineTo(px + 2, py + 5); c.closePath(); c.fill();
    }
    glyphForge(c, cxOf(LAYOUT.anvil.x), cyOf(LAYOUT.anvil.z), 1);
    {
      const px = cxOf(LAYOUT.gateX), py = cyOf(LAYOUT.gateZ);
      c.fillStyle = 'rgba(60, 40, 26, 0.95)'; c.fillRect(px - 9, py - 3, 3, 6); c.fillRect(px + 6, py - 3, 3, 6);
      c.strokeStyle = INK.seal; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 8, py - 2); c.quadraticCurveTo(px, py + 2, px + 8, py - 2); c.stroke();
    }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const label = (t, x, z, size, col, spacing) => {
      c.font = `${size}px "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "MS PMincho", serif`;
      const s = spacing ? t.split('').join(' ') : t;
      c.lineWidth = 4; c.strokeStyle = 'rgba(228, 212, 176, 0.85)'; c.strokeText(s, cxOf(x), cyOf(z));
      c.fillStyle = col; c.fillText(s, cxOf(x), cyOf(z));
    };
    label('ト ゲ の 森', -30, 4, 26, 'rgba(70, 48, 30, 0.6)', false);
    label('渓 谷', -24, 214, 30, 'rgba(70, 48, 30, 0.5)', false);
    if (SOUTH361.on) { label(SOUTH361.ink.name, SOUTH361.ink.at[0], SOUTH361.ink.at[1], 26, 'rgba(70, 48, 30, 0.5)', false); for (const p of SOUTH361.places) label(p.name, p.at[0], p.at[1], 14, 'rgba(58, 38, 24, 0.95)', false); }
    if (WIDE281.on) label('西 の 砂 丘', 196, -62, 30, 'rgba(70, 48, 30, 0.5)', false);
    if (T.sea) label(SEA329.ink.name, SEA329.ink.at[0], SEA329.ink.at[1], 30, 'rgba(50, 60, 66, 0.55)', false);
    for (const p of PLACES221) { const q = placeName335(p); label(p.name, q[0], q[1], 14, 'rgba(58, 38, 24, 0.95)', false); }
    c.restore();
  }
  function glyphForge(c, px, py, k) {
    c.save(); c.translate(px, py); c.scale(k, k);
    c.fillStyle = 'rgba(48, 40, 34, 0.92)';
    c.beginPath(); c.moveTo(-7, -3); c.lineTo(7, -3); c.lineTo(5, 0); c.lineTo(2, 0); c.lineTo(3, 4); c.lineTo(-3, 4); c.lineTo(-2, 0); c.lineTo(-7, 0); c.closePath(); c.fill();
    c.restore();
  }
  function glyphFire(c, px, py) {
    c.save(); c.translate(px, py);
    c.strokeStyle = 'rgba(60, 40, 26, 0.95)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-5, 4); c.lineTo(5, -1); c.moveTo(5, 4); c.lineTo(-5, -1); c.stroke();
    c.fillStyle = '#c0471d';
    c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(4, -3, 2, 1); c.quadraticCurveTo(0, 3, -2, 1); c.quadraticCurveTo(-4, -3, 0, -8); c.fill();
    c.restore();
  }
  function glyphPerson(c, px, py) {
    c.save(); c.translate(px, py);
    c.fillStyle = 'rgba(46, 36, 28, 0.9)';
    c.beginPath(); c.arc(0, -5, 2.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-3.5, 5); c.lineTo(0, -2.5); c.lineTo(3.5, 5); c.closePath(); c.fill();
    c.restore();
  }
  function drawOver(sel) {
    if (!B.done) return;
    over = over || mkCanvas();
    const MX = Math.ceil((W0.x1 - W0.x0) / T.cell), MZ = Math.ceil((W0.z1 - W0.z0) / T.cell);
    if (!fogMask) { fogMask = document.createElement('canvas'); fogMask.width = MX; fogMask.height = MZ; }
    const mc = fogMask.getContext('2d'), md = mc.createImageData(MX, MZ);
    for (let j = 0; j < MZ; j++) for (let i = 0; i < MX; i++) {
      const o = ((MZ - 1 - j) * MX + (MX - 1 - i)) * 4;
      const k = fogCell(W0.x0 + (i + 0.5) * T.cell, W0.z0 + (j + 0.5) * T.cell);
      md.data[o] = md.data[o + 1] = md.data[o + 2] = 0; md.data[o + 3] = fogHas(st.fog, k) ? 0 : 255;
    }
    mc.putImageData(md, 0, 0);
    const c = over.getContext('2d');
    c.save();
    c.clearRect(0, 0, CW, CH);
    c.filter = 'blur(9px)';
    c.imageSmoothingEnabled = true;
    c.drawImage(fogMask, MG, MG, MX * T.cell * S, MZ * T.cell * S);
    c.filter = 'none';
    c.globalCompositeOperation = 'source-in';
    c.drawImage(blank, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(70, 48, 30, 0.85)'; c.lineWidth = 2; c.strokeRect(MG - 8, MG - 8, CW - 2 * MG + 16, CH - 2 * MG + 16);
    c.lineWidth = 0.8; c.strokeRect(MG - 4, MG - 4, CW - 2 * MG + 8, CH - 2 * MG + 8);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = '22px "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "MS PMincho", serif';
    c.fillStyle = 'rgba(58, 38, 24, 0.9)'; c.fillText('狩 人 の 地 図', MG + 14, MG + 34);
    c.font = '12px "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", serif';
    c.fillStyle = 'rgba(58, 38, 24, 0.7)'; c.fillText('トゲの森と渓谷　歩いた所だけが記される', MG + 15, MG + 54);
    compass(c, CW - MG - 40, MG + 46);
    scaleBar(c, CW - MG - 128, CH - MG - 20);
    const found = (d.found && d.found()) || [];
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const small = (t, px, py) => { c.font = '11px "Yu Mincho", "YuMincho", serif'; c.lineWidth = 3; c.strokeStyle = 'rgba(228, 212, 176, 0.9)'; c.strokeText(t, px, py); c.fillStyle = 'rgba(52, 34, 22, 0.95)'; c.fillText(t, px, py); };
    const L232 = { labs: [], obs: fixedRects232(c) };
    const mark232 = (px, py, l, t, r, b) => { L232.obs.push({ x0: px + l, y0: py + t, x1: px + r, y1: py + b }); return L232.obs.length - 1; };
    const name232 = (t, px, py, dy, pri, own, keep = false) => { c.font = '11px "Yu Mincho", "YuMincho", serif'; L232.labs.push({ t, x: px, y: py, dy, w: c.measureText(t).width + 3, h: 12, pri, own, keep }); };
    for (const r of FIELD218_PLACES.rests) if (!r.outer298 && found.includes(restKey(r.id))) { const px = cxOf(r.at[0]), py = cyOf(r.at[1]); glyphFire(c, px, py); name232(r.name, px, py, 13, 2, mark232(px, py, -6, -8, 6, 5)); }
    for (const f of FIELD218_PLACES.forges) if (!f.outer298 && found.includes(forgeKey(f.id))) { const px = cxOf(f.at[0]), py = cyOf(f.at[1]); glyphForge(c, px, py, 1.1); name232(f.name, px, py, 12, 2, mark232(px, py, -8, -4, 8, 5)); }
    for (const n of (d.people ? NPCS.concat(d.people() || []) : NPCS)) if (fogHas(st.fog, fogCell(n.pos[0], n.pos[1]))) { const px = cxOf(n.pos[0]), py = cyOf(n.pos[1]); glyphPerson(c, px, py); name232(n.name, px + 2, py, -13, 1, mark232(px, py, -4, -8, 4, 5)); }
    for (const m of st.marks) {
      const M = MARKS221[m[0]]; if (!M) continue;
      const px = cxOf(m[1]), py = cyOf(m[2]);
      c.fillStyle = 'rgba(163, 39, 27, 0.16)'; c.beginPath(); c.arc(px, py, 15, 0, Math.PI * 2); c.fill();
      c.strokeStyle = INK.seal; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 10.5, 0, Math.PI * 2); c.stroke();
      c.font = 'bold 13px "Yu Mincho", "YuMincho", serif'; c.fillStyle = INK.seal; c.fillText(M.seal || SEAL[M.page] || '印', px, py + 0.5);
      name232(M.label, px, py, 21, 3, mark232(px, py, -15, -15, 15, 15), true);
    }
    const ex = d.extra ? d.extra() : null;
    if (ex) for (const m of ex) {
      if (!Number.isFinite(m.x + m.z)) continue;
      const px = cxOf(m.x), py = cyOf(m.z);
      c.fillStyle = 'rgba(236, 224, 196, 0.9)'; c.fillRect(px - 7, py - 7, 14, 14);
      c.strokeStyle = 'rgba(74, 52, 34, 0.95)'; c.lineWidth = 1.4; c.strokeRect(px - 7, py - 7, 14, 14);
      c.font = 'bold 11px "Yu Mincho", "YuMincho", serif'; c.fillStyle = 'rgba(74, 52, 34, 0.95)'; c.fillText(m.seal || '書', px, py + 0.5);
      name232(m.name, px, py, -15, 1, mark232(px, py, -7, -7, 7, 7));
    }
    layoutLabels232(L232.labs, L232.obs);
    for (const l of L232.labs) if (l.show) small(l.t, l.px, l.py);
    tm.labels232 = L232.labs;
    const h = d.hunter && d.hunter();
    if (h && h.pos && Number.isFinite(h.pos.x + h.pos.z)) {
      const px = cxOf(h.pos.x), py = cyOf(h.pos.z), f = fin(h.facing), sx = -Math.sin(f), sy = -Math.cos(f);
      tm.hx = h.pos.x; tm.hz = h.pos.z; tm.hf = f;
      c.fillStyle = 'rgba(255, 246, 225, 0.75)'; c.beginPath(); c.arc(px, py, 11, 0, Math.PI * 2); c.fill();
      c.strokeStyle = INK.seal; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, 11, 0, Math.PI * 2); c.stroke();
      c.fillStyle = INK.seal; c.beginPath();
      c.moveTo(px + sx * 10, py + sy * 10);
      c.lineTo(px - sx * 6 + sy * 6, py - sy * 6 - sx * 6);
      c.lineTo(px - sx * 2.5, py - sy * 2.5);
      c.lineTo(px - sx * 6 - sy * 6, py - sy * 6 + sx * 6);
      c.closePath(); c.fill();
    }
    c.restore();
    tm.drawnV = tm.fogV;
  }
  function compass(c, px, py) {
    c.save(); c.translate(px, py);
    c.strokeStyle = 'rgba(70, 48, 30, 0.85)'; c.lineWidth = 1;
    c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 4; i++) {
      c.rotate(i ? Math.PI / 2 : 0);
      c.fillStyle = i === 0 ? INK.seal : 'rgba(70, 48, 30, 0.85)';
      c.beginPath(); c.moveTo(0, -28); c.lineTo(5, 0); c.lineTo(-5, 0); c.closePath(); c.fill();
    }
    c.restore();
    c.save();
    c.font = '13px "Yu Mincho", "YuMincho", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(58, 38, 24, 0.95)';
    c.fillText('北', px, py - 38);
    c.restore();
  }
  function scaleBar(c, px, py) {
    c.save();
    c.strokeStyle = 'rgba(58, 38, 24, 0.9)'; c.fillStyle = 'rgba(58, 38, 24, 0.9)'; c.lineWidth = 1;
    const w = 25 * S;
    c.strokeRect(px, py, w, 5);
    c.fillRect(px, py, w / 5, 5); c.fillRect(px + 2 * w / 5, py, w / 5, 5); c.fillRect(px + 4 * w / 5, py, w / 5, 5);
    c.font = '11px "Yu Mincho", "YuMincho", serif'; c.textAlign = 'center';
    c.fillText('0', px, py - 5); c.fillText('25 m', px + w, py - 5);
    c.restore();
  }
  const V = { s: 1, tx: 0, ty: 0, drag: null, focus: null, sel: -1, openN: 0, seenOpen: -1 };
  function buildView() {
    view = document.createElement('div'); view.className = 'm221view';
    paper = document.createElement('div'); paper.className = 'm221paper';
    paper.style.width = CW + 'px'; paper.style.height = CH + 'px';
    base = base || mkCanvas(); over = over || mkCanvas();
    base.className = 'm221base'; over.className = 'm221over';
    ring = document.createElement('div'); ring.className = 'm221ring';
    paper.append(base, over, ring);
    const wait = document.createElement('div'); wait.className = 'm221wait'; wait.textContent = '地図を描いている…';
    const ctl = document.createElement('div'); ctl.className = 'm221ctl';
    ctl.style.maxWidth = 'calc(100% - 16px)';
    ctl.style.flexWrap = 'wrap';
    ctl.innerHTML = '<button data-m="in" title="拡大（Z）">＋</button><button data-m="out" title="縮小（X）">－</button><button data-m="here" title="現在地（C）">現在地</button><button data-m="selected" title="選択地に戻る（B）">選択地</button><button data-m="all" title="全体（V）">全体</button>';
    view.append(paper, wait, ctl);
    ctl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) act(b.dataset.m); });
    view.addEventListener('pointerdown', (e) => {
      if (e.isPrimary === false) { if (V.drag) V.drag.moved = true; return; }
      if (e.button !== 0 || e.target.closest('.m221ctl')) return;
      V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: V.tx, ty: V.ty };
      view.setPointerCapture?.(e.pointerId); view.classList.add('drag');
      e.preventDefault();
    });
    view.addEventListener('pointermove', (e) => {
      if (!V.drag || V.drag.id !== e.pointerId) return;
      if (!V.drag.moved && Math.hypot(e.clientX - V.drag.x, e.clientY - V.drag.y) <= 6) return;
      V.drag.moved = true;
      V.tx = V.drag.tx + e.clientX - V.drag.x; V.ty = V.drag.ty + e.clientY - V.drag.y; place();
    });
    const up = (e) => {
      const drag = V.drag;
      if (!drag || drag.id !== e.pointerId) return;
      V.drag = null; view.classList.remove('drag');
      if (e.type !== 'pointerup' || drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) return;
      const inv = d.inv?.();
      if (!inv?.isOpen || inv.readout().tab !== 'p') return;
      const rect = paper.getBoundingClientRect(), rows = mapRows();
      const sx = rect.width / CW, sy = rect.height / CH;
      let best = -1, distance = Math.max(e.pointerType === 'touch' ? 22 : 12, 10 * sx);
      for (let i = 0; i < rows.length; i++) {
        const dx = rect.left + cxOf(rows[i].x) * sx - e.clientX;
        const dy = rect.top + cyOf(rows[i].z) * sy - e.clientY;
        const gap = Math.hypot(dx, dy);
        if (gap < distance || (best === 0 && gap === distance)) { best = i; distance = gap; }
      }
      if (best >= 0) inv.select('p', best);
    };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('lostpointercapture', up);
    view.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (V.drag) V.drag.moved = true;
      const r = view.getBoundingClientRect();
      zoomAt(V.s * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
  }
  const fitS = () => { const w = view.clientWidth || 520, h = view.clientHeight || 440; return Math.min(w / CW, h / CH); };
  function place() {
    const w = view.clientWidth || 520, h = view.clientHeight || 440, cw = CW * V.s, ch = CH * V.s;
    V.tx = cw <= w ? (w - cw) / 2 : clamp(V.tx, w - cw, 0);
    V.ty = ch <= h ? (h - ch) / 2 : clamp(V.ty, h - ch, 0);
    if (!Number.isFinite(V.tx + V.ty)) { V.tx = 0; V.ty = 0; }
    paper.style.transform = `translate(${V.tx.toFixed(1)}px, ${V.ty.toFixed(1)}px) scale(${V.s.toFixed(3)})`;
  }
  function zoomAt(s, ax, ay) {
    const s1 = clamp(fin(s, 1), Math.min(T.zoom[0], fitS()), T.zoom[1]);
    const wx = (ax - V.tx) / V.s, wy = (ay - V.ty) / V.s;
    V.s = s1; V.tx = ax - wx * s1; V.ty = ay - wy * s1;
    place();
  }
  function centreOn(x, z, s) {
    if (Number.isFinite(s)) V.s = clamp(s, Math.min(T.zoom[0], fitS()), T.zoom[1]);
    const w = view.clientWidth || 520, h = view.clientHeight || 440;
    V.tx = w / 2 - cxOf(x) * V.s; V.ty = h / 2 - cyOf(z) * V.s;
    place();
  }
  function act(m) {
    if (!view) return;
    const w = view.clientWidth || 520, h = view.clientHeight || 440;
    if (m === 'in') zoomAt(V.s * 1.3, w / 2, h / 2);
    else if (m === 'out') zoomAt(V.s / 1.3, w / 2, h / 2);
    else if (m === 'all') { V.s = fitS(); place(); }
    else if (m === 'here' || m === 'selected') {
      const target = m === 'selected' && V.sel > 0 ? mapRows()[V.sel] : d.hunter?.()?.pos;
      if (target) centreOn(target.x, target.z, Math.max(V.s, 1));
    }
  }
  function markRing(row) {
    if (!ring) return;
    if (!row) { ring.style.display = 'none'; return; }
    ring.style.display = 'block';
    ring.style.left = cxOf(row.x) + 'px'; ring.style.top = cyOf(row.z) + 'px';
  }
  let rowsCache = null, rowsV = -1;
  function mapRows() {
    if (rowsCache && rowsV === tm.fogV) return rowsCache;
    const out = [];
    const h = d.hunter && d.hunter();
    const hx = h && h.pos ? h.pos.x : 0, hz = h && h.pos ? h.pos.z : 0;
    let nearP = null, nd = Infinity;
    for (const p of PLACES221) { const q = Math.hypot((p.along ? Math.min(Math.max(hx, p.along[0]), p.along[1]) : p.at[0]) - hx, p.at[1] - hz); if (q < nd) { nd = q; nearP = p; } }
    if (SOUTH361.on) for (const p of SOUTH361.places) { const q = Math.hypot(p.at[0] - hx, p.at[1] - hz); if (q < nd) { nd = q; nearP = p; } }
    out.push({ kind: 'here', name: '現在地', tag: '', x: hx, z: hz, sub: hx > W0.x1 ? '外域' : nearP ? (nd < 14 ? nearP.name : `${nearP.name}の近く`) : '', text: '赤い矢印が今いる所と向き。歩いた所の霧が晴れていく。' });
    for (const m of st.marks) {
      const M = MARKS221[m[0]], P = M && PAGE_ID[M.page]; if (!M) continue;
      out.push({ kind: 'mark', id: m[0], name: M.label, tag: M.tag || '痕跡', x: m[1], z: m[2], sub: M.sub || `${P ? P.name : ''}の痕跡`, text: M.text, page: M.page }); 
    }
    const ex = d.extra ? d.extra() : null;
    if (ex) for (const m of ex) if (Number.isFinite(m.x + m.z)) out.push({ kind: 'page', id: m.id, name: m.name, tag: m.tag || '書付', x: m.x, z: m.z, sub: m.sub || '', text: m.text || '' });
    const open = (x, z) => fogHas(st.fog, fogCell(x, z));
    for (const p of PLACES221) if (open(p.at[0], p.at[1])) out.push({ kind: 'place', name: p.name, tag: '', x: p.at[0], z: p.at[1], sub: '', text: p.text });
    const found = (d.found && d.found()) || [];
    for (const r of FIELD218_PLACES.rests) if (!r.outer298 && found.includes(restKey(r.id))) out.push({ kind: 'rest', name: r.name, tag: '休み処', x: r.at[0], z: r.at[1], sub: '休み処', text: 'F で休むと、ここに記録できる。倒れたときもここで目を覚ます。' });
    for (const f of FIELD218_PLACES.forges) if (!f.outer298 && found.includes(forgeKey(f.id))) out.push({ kind: 'forge', name: f.name, tag: '野鍛冶', x: f.at[0], z: f.at[1], sub: '野鍛冶', text: 'F で、ここでも武器を鍛えられる。' });
    for (const n of (d.people ? NPCS.concat(d.people() || []) : NPCS)) if (open(n.pos[0], n.pos[1])) out.push({ kind: 'npc', name: n.name, tag: '人', x: n.pos[0], z: n.pos[1], sub: n.sub || '道沿いの人', text: n.text || '話しかけると、道や獣のことを教えてくれる。依頼を頼まれることもある。' });
    rowsCache = out; rowsV = tm.fogV;
    return out;
  }
  let loopOn = false;
  function buildLoop() {
    if (loopOn || B.done) return;
    loopOn = true;
    const go = () => {
      rafId = 0;
      const inv = d.inv && d.inv();
      if (!inv || !inv.isOpen) { loopOn = false; return; }
      const done = stepBuild(12);
      if (done) {
        loopOn = false;
        if (view) { view.classList.add('ready'); drawOver(); if (inv.readout().tab === 'p') inv.render(); }
        return;
      }
      rafId = requestAnimationFrame(go);
    };
    rafId = requestAnimationFrame(go);
  }
  const mapTab = {
    id: 'p', label: '地図', key: 'KeyM', keyLabel: 'M',
    keys: 'W/S 選択　Z/X 倍率　C 現在地　B 選択地　V 全体',
    count: () => mapRows().length,
    onOpen() { V.openN++; rowsCache = null; },
    onKey(code) {
      if (code === 'KeyZ' || code === 'Equal' || code === 'NumpadAdd') { act('in'); return true; }
      if (code === 'KeyX' || code === 'Minus' || code === 'NumpadSubtract') { act('out'); return true; }
      if (code === 'KeyC') { act('here'); return true; }
      if (code === 'KeyB') { act('selected'); return true; }
      if (code === 'KeyV') { act('all'); return true; }
      return false;
    },
    render(i0, listEl, detEl) {
      if (!view) buildView();
      if (listEl.firstChild !== view || listEl.childNodes.length !== 1) {
        if (V.drag) { V.drag = null; view.classList.remove('drag'); }
        listEl.replaceChildren(view);
      }
      if (!B.done) buildLoop();
      else {
        view.classList.add('ready');
        const h = d.hunter && d.hunter();
        const moved = h && h.pos && (Math.abs(h.pos.x - tm.hx) > 0.05 || Math.abs(h.pos.z - tm.hz) > 0.05 || Math.abs(fin(h.facing) - tm.hf) > 0.02);
        if (tm.drawnV !== tm.fogV || moved || !over) drawOver();
      }
      const rows = mapRows(), r = rows[i0];
      const subtitle = r && [r.sub, bearing221(rows[0], r)].filter(Boolean).join('　');
      if (V.seenOpen !== V.openN || V.sel !== i0) {
        V.seenOpen = V.openN; V.sel = i0;
        if (r) requestAnimationFrame(() => centreOn(r.x, r.z, V.s > 0.6 ? V.s : 1));
      }
      markRing(r && r.kind !== 'here' ? r : null);
      const cnt = fogCount(st.fog), tot = FOG_N;
      detEl.innerHTML = `<div class="m221rows">${rows.map((q, i) => `<button class="frow${i === i0 ? ' sel' : ''} k-${q.kind}" data-i="${i}"><span class="nm">${esc(q.name)}</span><span class="tag">${esc(q.tag)}</span></button>`).join('')}</div>`
        + (r ? `<div class="ihead m221h"><h3>${esc(r.name)}</h3><div class="ist">${esc(subtitle)}</div></div><div class="fnote">${esc(r.text || '')}</div>`
          + (r.page ? `<div class="facts m221go"><button class="act ghost" data-book="${esc(r.page)}">図鑑を見る</button></div>` : '') : '')
        + `<div class="m221leg"><span><i class="g-here"></i>現在地</span><span><i class="g-seal"></i>痕跡</span><span><i class="g-rest"></i>休み処</span><span><i class="g-forge"></i>野鍛冶</span><span><i class="g-road"></i>道</span><span><i class="g-hatch"></i>入れない所</span></div>`
        + `<div class="fnote m221pct">歩いて記した所　${Math.round(cnt / tot * 100)}%</div>`;
      const sel = detEl.querySelector('.m221rows .sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    },
  };
  const extNow = () => (d.ext ? d.ext() : null);
  const bookTab = {
    id: 'b', label: '図鑑',
    keys: 'W/S 選ぶ　←→ 切り替え　I／Esc 閉じる',
    count: () => PAGES.length,
    onOpen() {},
    render(i0, listEl, detEl) {
      const ext = extNow();
      let known = 0;
      const rows = PAGES.map((p, i) => {
        const s = bookStanding(st, p, ext), n = bookKills(st, p.id, ext);
        if (s >= 2) known++;
        const name = s >= 1 ? p.name : '？？？';
        const tag = s === 3 ? `${p.fish ? '釣った' : '討伐'} ${n}` : s === 2 ? '目撃' : s === 1 ? '痕跡' : ''; 
        return `<button class="frow b${s ? '' : ' none'}${p.boss ? ' boss' : ''}${i === i0 ? ' sel' : ''}" data-i="${i}" role="option" aria-selected="${i === i0}"><span class="nm">${p.boss ? '<b class="m221b">大</b>' : ''}${esc(name)}</span><span class="tag ${s === 3 ? 'eq' : ''}">${tag}</span></button>`;
      });
      listEl.innerHTML = `<div class="m221sum">記した獣　${known} / ${PAGES.length}</div>` + rows.join('');
      const p = PAGES[i0];
      detEl.innerHTML = p ? pageHtml(p, ext) : '';
      const sel = listEl.querySelector('.sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    },
  };
  function pageHtml(p, ext) {
    const s = bookStanding(st, p, ext), n = bookKills(st, p.id, ext);
    const marks = st.marks.filter((m) => MARKS221[m[0]] && MARKS221[m[0]].page === p.id);
    let html = `<div class="m221card${s >= 2 ? ' k' : ''}">${svgOf(p.shape, s >= 2)}</div>`;
    html += `<div class="ihead"><h3>${s >= 1 ? esc(p.name) : '？？？'}</h3><div class="ist">${s === 3 ? `${p.fish ? '釣った' : '討伐'} ${n}` : s === 2 ? '目撃した' : s === 1 ? '痕跡を見つけた' : 'まだ出会っていない'}${p.boss ? (p.fish ? '　主' : '　大物') : ''}</div></div>`; 
    if (s === 0) {
      html += `<div class="fsec"><small>手がかり</small><div class="fnote">${p.fish ? (p.boss ? '水辺の深みに、とてつもない大物が棲むという。' : '水辺で釣り糸を垂らせば、いずれ掛かる。') : p.hint ? esc(p.hint) : p.boss ? '森や谷の奥、道を外れたどこかにいるらしい。痕跡や人の噂を探す。' : '森や谷を歩いていれば、いずれ出会う。'}</div></div>`; 
      return html;
    }
    if (s >= 2) html += `<div class="fsec"><small>${p.fish ? 'どんな魚か' : 'どんな獣か'}</small><div class="fnote">${esc(p.desc)}</div></div>`; 
    else html += `<div class="fsec"><small>どんな獣か</small><div class="fnote">姿はまだ見ていない。</div></div>`; 
    if (p.fish && d.fishBest) { const b = d.fishBest(p.id.slice(5)); if (b > 0) html += `<div class="fsec"><small>いちばんの大物</small><div class="fnote">${b} cm</div></div>`; } 
    html += `<div class="fsec"><small>棲み処</small><div class="fnote">${esc(p.where)}</div></div>`;
    if (marks.length) html += `<div class="fsec"><small>見つけた痕跡</small>${marks.map(([id]) => {
      const { label, text } = MARKS221[id];
      return `<div class="fnote">・${esc(label)}　<span class="m221dim">${esc(text)}</span></div>`
        + `<div class="facts m221go"><button class="act ghost" data-mark="${esc(id)}" aria-label="${esc(label)}を地図で見る">地図で見る</button></div>`;
    }).join('')}</div>`;
    if (p.tells && s >= 2) {
      const L = st.tells[p.id] || [];
      html += `<div class="fsec"><small>見切った動き　${L.length} / ${p.tells.length}</small>`
        + p.tells.map(([id, line]) => (L.includes(id) ? `<p class="jline m221t">${esc(line)}</p>` : '<p class="jline m221t none">――　まだ見ていない動き</p>')).join('') + '</div>';
    }
    if (p.drops && p.drops.length) {
      const note = s === 3 && p.dropNote ? `<div class="fnote">${esc(p.dropNote)}</div>` : '';
      html += `<div class="fsec"><small>素材</small><div class="fnote">${s === 3 ? p.drops.filter((id) => ITEMS[id]).map((id) => esc(ITEMS[id].name)).join('・') : '討伐すると分かる'}</div>${note}</div>`;
    }
    return html;
  }
  function onDetailClick(e) {
    const b = e.target.closest('[data-book],[data-mark]');
    if (!b) return;
    const inv = d.inv && d.inv();
    if (!inv) return;
    if (b.dataset.book) inv.select('b', Math.max(0, PAGES.findIndex((p) => p.id === b.dataset.book)));
    else if (b.dataset.mark) {
      const k = mapRows().findIndex((r) => r.kind === 'mark' && r.id === b.dataset.mark);
      inv.select('p', Math.max(0, k));
    }
  }
  if (typeof document !== 'undefined') { const de = d.$ && d.$('inv218Detail'); if (de) de.addEventListener('click', onDetailClick); }
  const api = {
    T, tabs: [mapTab, bookTab],
    get state() { return st; },
    load(raw, found) {
      st = mapState221(raw);
      if (!(raw && raw.fog) && Array.isArray(found)) {
        for (const k of found) {
          const id = typeof k === 'string' ? k.slice(2) : '';
          const p = k[0] === 'r' ? FIELD218_PLACES.rests.find((r) => r.id === id) : FIELD218_PLACES.forges.find((f) => f.id === id);
          if (p) fogReveal(st.fog, p.at[0], p.at[1], 16);
        }
      }
      tm.fogV++; tm.cells = 0; rowsCache = null;
    },
    save: () => mapSave221(st),
    update(dt) {
      if (!(dt > 0) || !(d.live ? d.live() : true)) return;
      tm.t += dt; tm.tt += dt; tm.since += dt;
      if (tm.t >= T.tick) { tm.t = 0; check(); }
      if (tm.tt >= T.tellTick) { tm.tt = 0; checkTells(); }
    },
    killed(kind) {
      const p = bookByKill(kind);
      if (!p) return;
      st.kills[p.id] = Math.min(9999, (st.kills[p.id] || 0) + 1);
      see(p.id);
      tm.fogV++;
    },
    info: () => ({ on: T.on, cells: fogCount(st.fog), of: FOG_N, marks: st.marks.map((m) => m.slice()), seen: st.seen.slice(), kills: { ...st.kills }, tells: JSON.parse(JSON.stringify(st.tells)), drawn: B.done, stage: B.stage, ms: Math.round(B.ms), canvas: [CW, CH], view: view ? { s: +V.s.toFixed(3), tx: Math.round(V.tx), ty: Math.round(V.ty) } : null }),
    reveal: (x, z, r = T.reveal) => { const n = fogReveal(st.fog, x, z, r); if (n) tm.fogV++; return n; },
    check, checkTells, addMark, see, learn,
    touch: () => { tm.fogV++; rowsCache = null; },
    build: (ms = 1e9) => stepBuild(ms),
    redraw: () => drawOver(),
    labels232: () => (tm.labels232 || []).map((l) => ({ t: l.t, x: Math.round(l.px), y: Math.round(l.py), w: Math.round(l.w), show: l.show })),
    canvases: () => ({ base, over }),
  };
  if (typeof window !== 'undefined') window.__map221 = api;
  return api;
}
