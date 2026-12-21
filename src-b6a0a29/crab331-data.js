const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ss333 = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const CRAB331 = {
  on: !(Q && Q.get('crab331') === '0'),
  name: '大潮招き', title: '干潟の主',
  burrow: { x: -151, z: 8 },
  tide: { out: 0.11, deep: 0.55, late: 25 },
  area: { r: 17, depth: 0.16, pick: [1.6, 3.2], walk: 1.5 },
  leash: 40, giveUp: 6, inland: -126, maxDepth: 0.95,
  size: 3.0, claw: 1.35,
  hp: 2200, rageAt: 0.4, rage: { tell: 0.8, min: 0.35, dmg: 1.15, twice: 0.5 },
  mul: { front: 0.25, claw: 0.6, stuck: 1.0, small: 0.6, leg: 1.0, flank: 1.0, back: 1.0, belly: 1.6, dig: 1.0 },
  frontArc: 1.0, backArc: 0.9,
  guard: ['forage', 'notice', 'display', 'face', 'beckon', 'retreat', 'pinchOpen', 'pinch', 'pinchRec'],
  brk: { share: 0.25, weak: 0.75 },
  flip: { charge: 0.8, dur: 4.0, cd: 30, roll: 0.45, right: 0.6 },
  notice: { r: 16, near: 9, front: 1.05, turn: 0.6 },
  display: 2.2, emerge: 1.6, dig: 2.5,
  face: { dist: 3.4, strafe: 1.6, speed: 3.0, turn: 2.4, think: [0.7, 1.4] },
  face333: { turn: 1.0, accel: 2.4, plant: [0.3, 0.7], run: [2.2, 4.0], settle: { k0: 0.25, hold: 0.7, s: 1.4 }, after: ['stuck', 'sweepRec', 'pinchRec', 'skid', 'dazed', 'flipped'] },
  slam: { lift: 1.0, lock: 0.3, fall: 0.18, r: 2.1, dmg: 30, stuck: 1.6, again: 0.7, air: 0.9 },
  sweep: { wind: 0.7, dur: 0.42, from: -1.05, to: 0.7, r: 0.95, dmg: 22, rec: 0.9, jump: 0.55 },
  pinch: { open: 0.45, dur: 0.16, r: 1.1, lunge: 0.6, dmg: 12, rec: 0.55 },
  rush: { crouch: 0.8, len: 11, speed: 9, r: 2.1, dmg: 28, skid: 1.2, turn: 4.2 },
  ambush: { dig: 2.0, move: 3.0, speed: 4.6, ring: 0.8, r: 1.9, dmg: 30, dazed: 1.4, cd: [16, 24] },
  cd: { rush: [6, 10], slam: [2.5, 4] },
  drop: { at: 1.0, r: [2.4, 3.4], fan: 0.55 },
  piece: { shiomaneShell: { w: 0.85, squash: 0.5 }, shiomaneClaw: { len: 1.5 } },
  look: { tint: [0.84, 0.76, 0.74], rough: 0.5, normal: 1.3, sand: 0.4, mound: [0.37, 0.32, 0.26] },
  pose: { raise: 1, open: 1, lift: 0.42, swing: 0.26, stride: 1.15, stab: -0.05 },
};
export const CRAB331_ITEMS = {
  shiomaneShell: { name: '大潮招きの甲羅', short: '甲羅', model: 'Hide', tint: 0x7a3b2a, scale: 1.3 },
  shiomaneClaw: { name: '大潮招きの大鋏', short: '大鋏', model: 'Tusk', tint: 0xb0553a, scale: 1.3 },
};
export const CRAB331_IDS = Object.keys(CRAB331_ITEMS);
export const CRAB331_ICONS = {
  shiomaneShell: '<svg viewBox="0 0 40 40"><path d="M5 22 Q4 12 12 9 Q20 6 28 9 Q36 12 35 22 Q33 31 20 33 Q7 31 5 22 Z" fill="#7a3b2a" stroke="#2c1710" stroke-width="2"/><path d="M11 16 q3 -2 6 0 M23 16 q3 -2 6 0 M14 25 q6 4 12 0" fill="none" stroke="#4b2418" stroke-width="1.4"/><circle cx="15" cy="21" r="1.7" fill="#5d6a4c"/><circle cx="26" cy="22" r="1.4" fill="#5d6a4c"/><circle cx="20" cy="13" r="1.1" fill="#5d6a4c"/></svg>',
  shiomaneClaw: '<svg viewBox="0 0 40 40"><path d="M5 31 Q3 21 11 15 Q18 10 25 11 L36 5 Q35 12 28 15 Q34 16 36 22 Q30 19 26 20 Q22 28 14 32 Q8 34 5 31 Z" fill="#b0553a" stroke="#3a1a10" stroke-width="2"/><path d="M11 21 q4 -2 8 0 M9 26 q4 -2 8 0" fill="none" stroke="#7a3322" stroke-width="1.2"/><path d="M27 14.5 l3 -1.5 M28 20 l3 0.5" stroke="#f0d8c0" stroke-width="1"/></svg>',
};
export const CRAB331_SOURCE = {
  shiomaneShell: '潮見の浦の干潟の主「大潮招き」を倒すと落とす（引き潮のあいだだけ砂から出てくる）',
  shiomaneClaw: '大潮招きを倒すと落とす（大鋏を割ってから倒すともう一つ）',
};
export const CRAB331_PAGES = [
  { id: 'shiomane', name: '大潮招き', shape: 'crab', boss: true, kill: 'crab331', home: [CRAB331.burrow.x, CRAB331.burrow.z],
    hint: '潮見の浦の砂州の付け根で、満ち潮のあいだ砂の膨らみから泡が立つという。潮が引くと何かが出てくる。',
    desc: '小屋ほどもある招き蟹。片方だけ育った大鋏を振り上げ、招くように揺らして干潟に踏み込む者を迎える。潮が引いているあいだだけ巣穴から出て、砂をついばみながら干潟を横歩きする。潮が満ちると砂に潜り、受けた傷を抱えたまま次の引き潮を待つ。',
    where: '潮見の浦、砂州の付け根の干潟。引き潮のあいだだけ。',
    drops: ['shiomaneShell', 'shiomaneClaw'],
    tells: [['face', '大鋏を体の前に構えているあいだは、正面からの刃を鋏と甲羅が弾く。振り上げた・薙いだ・刺さった大鋏か、横と後ろの脚を狙う'],
      ['slamLift', '大鋏を高く振り上げて軋ませたら、叩きつける。鋏の先の下から横へ。砂に刺さった大鋏はしばらく抜けない'],
      ['sweepWind', '大鋏を低く後ろへ引いて砂を擦ったら、前を薙ぎ払う。転がるか跳ぶか、後ろへ回る'],
      ['pinchOpen', '小さい鋏がカチッと開いたら、目の前を挟む。正面に立ち続けない'],
      ['rushCrouch', '横腹を向けて腰を落とし、脚を鳴らしたら、横へ一気に走る。走る向きの外へ。走り抜けたあとは脚を滑らせて止まる'],
      ['ambushRing', '怒ると砂に潜り、膨らみが足元へ寄ってくる。止まって割れ目と泡が輪になったら、輪の外へ'],
      ['stuck', '砂に刺さった大鋏は斬りどころ。続けて斬れば割れて、叩きつけと薙ぎ払いが弱まる'],
      ['flipped', '脚を滑らせているときや大鋏が刺さっているときに、脚か脇腹へ溜め斬りを入れると裏返る。腹は柔らかい']],
    alias: { slam: 'slamLift', sweep: 'sweepWind', pinch: 'pinchOpen', rush: 'rushCrouch', ambushDig: 'ambushRing', ambushMove: 'ambushRing', burst: 'ambushRing' } },
];
export const CRAB331_MARKS = {
  'shiomane:mound': { page: 'shiomane', label: '泡を吹く砂の膨らみ', text: '砂州の付け根の干潟に、背丈ほどもある砂の膨らみ。満ち潮のあいだ、泡が立ちのぼっていた。' },
};
export const CRAB331_PLACE = { id: 'crab331', name: '大潮招きの巣穴', at: [CRAB331.burrow.x, CRAB331.burrow.z], text: '砂州の付け根の干潟。満ち潮のあいだは砂の膨らみから泡が立ち、引き潮のあいだだけ大潮招きが出てくる。' };
export function drops331({ broken = false } = {}) {
  const out = ['shiomaneShell', 'shiomaneShell', 'shiomaneClaw'];
  if (broken) out.push('shiomaneClaw');
  return out;
}
export const hiddenCrab331 = (id, on = CRAB331.on) => !on && CRAB331_IDS.includes(id);
export function clean331(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const k = Math.floor(Number(src.k)), h = Math.round(Number(src.h));
  const c = { k: Number.isFinite(k) ? clamp(k, 0, 99999) : 0, s: src.s ? 1 : 0 };
  if (Number.isFinite(h) && h >= 1 && h <= 999) { c.h = h; if (src.b) c.b = 1; }
  return c.k || c.s || c.h ? c : null;
}
export const open331 = (level, g, T = CRAB331) => fin(level, 1e9) - fin(g) < T.tide.out;
export function window331(g, tide, T = CRAB331) {
  const amp = fin(tide && tide.amp), P = fin(tide && tide.period), sea = fin(tide && tide.sea);
  if (!(P > 0)) return { from: 0, len: 0 };
  const top = fin(g) + T.tide.out - sea, s = amp > 0 ? top / amp : top > 0 ? 2 : -2;
  if (s >= 1) return { from: 0, len: P };
  if (s <= -1) return { from: 0, len: 0 };
  const a = Math.asin(s), k = P / (2 * Math.PI);
  return { from: ((-a * k) % P + P) % P, len: (Math.PI + 2 * a) * k };
}
export function left331(t, w, P) {
  if (!w || !(w.len > 0) || !(P > 0)) return 0;
  if (w.len >= P) return P;
  const u = ((fin(t) - w.from) % P + P) % P;
  return u < w.len ? w.len - u : 0;
}
const W = { slam: 0, sweep: 0, pinch: 0, rush: 0, ambush: 0, close: 0, turn: 0 };
const MOVES = ['slam', 'sweep', 'pinch', 'rush', 'ambush', 'close', 'turn'];
export function pick331({ dist = 9, bear = 0, cd = {}, last = '', rage = false } = {}, rand = Math.random) {
  const a = Math.abs(wrap(fin(bear))), d = fin(dist, 9), ready = (k) => !(fin(cd && cd[k]) > 0);
  for (const k of MOVES) W[k] = 0;
  if (a > 1.45) { W.rush = ready('rush') && d < 9 ? 1.2 : 0; W.turn = 1; }
  else if (d > 6) { W.rush = ready('rush') ? 1 : 0; W.close = 1.2; W.ambush = rage && ready('ambush') ? 1.1 : 0; }
  else if (d > 3.8) { W.slam = ready('slam') ? 1.2 : 0; W.sweep = a < 1.1 ? 0.7 : 0; W.rush = ready('rush') ? 0.5 : 0; W.close = 0.5; W.ambush = rage && ready('ambush') ? 0.6 : 0; }
  else { W.pinch = a < 0.75 ? 1.1 : 0.2; W.sweep = a < 1.2 ? 1 : 0; W.slam = ready('slam') ? 0.6 : 0; }
  if (last && W[last] > 0) W[last] *= 0.45;
  let sum = 0; for (const k of MOVES) sum += W[k];
  if (!(sum > 0)) return 'turn';
  let t = fin(rand(), 0) * sum;
  for (const k of MOVES) { if (W[k] > 0 && t < W[k]) return k; t -= W[k]; }
  return 'turn';
}
export const tell331 = (s, rage, T = CRAB331) => (rage ? Math.max(T.rage.min, fin(s) * T.rage.tell) : fin(s));
export function turn333(w, e, cap, accel, dt) {
  const A = Math.max(0, fin(accel)), err = fin(e), want = Math.sign(err) * Math.min(Math.max(0, fin(cap)), Math.sqrt(2 * A * Math.abs(err))), m = A * Math.max(0, fin(dt));
  return fin(fin(w) + clamp(want - fin(w), -m, m));
}
export const settle333 = (t, F = CRAB331.face333) => F.settle.k0 + (1 - F.settle.k0) * ss333(F.settle.hold, F.settle.s, fin(t, 9));
export const plant333 = (bear, vt, F = CRAB331.face333) => (1 - ss333(F.plant[0], F.plant[1], Math.abs(wrap(fin(bear))))) * (1 - ss333(F.run[0], F.run[1], Math.abs(fin(vt))));
export function harm331(kind, { rage = false, broken = false } = {}, T = CRAB331) {
  const b = fin(T[kind] && T[kind].dmg);
  if (!(b > 0)) return 0;
  return Math.max(1, Math.round(b * (rage ? T.rage.dmg : 1) * (broken && (kind === 'slam' || kind === 'sweep') ? T.brk.weak : 1)));
}
const NONE = Object.freeze({});
export const plate331 = (part, bear, st = NONE, T = CRAB331) => !st.flipped && !st.dug && Math.abs(wrap(fin(bear))) < T.frontArc
  && (part === 'shell' || (part === 'claw' && !!st.guard && !st.stuck));
export function zoneMul331(part, bear, st = NONE, tough = 0, T = CRAB331) {
  const M = T.mul;
  if (st.flipped) return part === 'shell' ? M.belly : M.leg;
  if (st.dug) return M.dig;
  if (plate331(part, bear, st, T)) { const f = fin(tough, NaN); return Number.isFinite(f) && f > M.front ? Math.min(1, f) : M.front; }
  if (part === 'claw') return st.stuck ? M.stuck : M.claw;
  if (part === 'small') return M.small;
  if (part !== 'shell') return M.leg;
  return Math.abs(wrap(fin(bear))) > Math.PI - T.backArc ? M.back : M.flank;
}
export const deflects331 = (part, bear, st = NONE, tough = 0, T = CRAB331) => plate331(part, bear, st, T) && !(fin(tough) > T.mul.front);
export const broke331 = (clawDmg, maxHp, T = CRAB331) => fin(clawDmg) >= T.brk.share * fin(maxHp, T.hp);
export function flips331({ charge = 0, part = '', bear = 0, state = '', since = 1e9 } = {}, T = CRAB331) {
  if (!(fin(charge) >= T.flip.charge) || !(state === 'skid' || state === 'stuck') || !(fin(since, 1e9) >= T.flip.cd)) return false;
  if (part === 'leg') return true;
  const a = Math.abs(wrap(fin(bear)));
  return part === 'shell' && a >= T.frontArc && a <= Math.PI - T.backArc;
}
export function dropSpots331(n, at, h, D = CRAB331.drop, rand = Math.random) {
  const base = Math.hypot(h.x - at.x, h.z - at.z) > 0.05 ? Math.atan2(h.x - at.x, h.z - at.z) : 0, out = [];
  for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * D.fan, r = D.r[0] + (D.r[1] - D.r[0]) * fin(rand(), 0.5); out.push([at.x + Math.sin(a) * r, at.z + Math.cos(a) * r]); }
  return out;
}
