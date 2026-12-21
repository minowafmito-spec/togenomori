const Q233 = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const BEAST233 = {
  on: !/[?&]beast233=0\b/.test(Q233),
  file: 'beast233',
  bladeFile: 'beast233w',
  blade: 'tsuno',
  kills: 1,
};
export const ROUTE233 = [[-12, 178], [-8, 192], [-4, 206], [-3, 222], [-6, 238], [-10, 230], [-9, 214], [-9, 198], [-13, 184]];
export const STRIP233 = { line: [[-11, 172], [-8, 190], [-6, 208], [-5, 226], [-6, 248]], z0: 172, z1: 248, half: 7 };
const SEG = (() => {
  const out = [];
  let s = 0;
  for (let i = 0; i < ROUTE233.length; i++) {
    const a = ROUTE233[i], b = ROUTE233[(i + 1) % ROUTE233.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    out.push({ a, b, l, s0: s }); s += l;
  }
  return { list: out, len: s };
})();
export const ROUTE_LEN233 = SEG.len;
export function routePoint233(s, out = { x: 0, z: 0, dx: 0, dz: 1 }) {
  const L = SEG.len;
  let u = fin(s) % L; if (u < 0) u += L;
  for (const g of SEG.list) {
    if (u <= g.s0 + g.l || g === SEG.list[SEG.list.length - 1]) {
      const k = clamp((u - g.s0) / (g.l || 1), 0, 1);
      out.x = g.a[0] + (g.b[0] - g.a[0]) * k; out.z = g.a[1] + (g.b[1] - g.a[1]) * k;
      out.dx = (g.b[0] - g.a[0]) / (g.l || 1); out.dz = (g.b[1] - g.a[1]) / (g.l || 1);
      return out;
    }
  }
  return out;
}
export function routeSeg233(s) {
  const L = SEG.len;
  let u = fin(s) % L; if (u < 0) u += L;
  for (let i = SEG.list.length - 1; i >= 0; i--) if (u >= SEG.list[i].s0) return i;
  return 0;
}
export function routeNear233(x, z) {
  let best = 0, bd = Infinity;
  for (const g of SEG.list) {
    const ax = g.b[0] - g.a[0], az = g.b[1] - g.a[1], l2 = ax * ax + az * az || 1;
    const k = clamp(((x - g.a[0]) * ax + (z - g.a[1]) * az) / l2, 0, 1);
    const d = Math.hypot(g.a[0] + ax * k - x, g.a[1] + az * k - z);
    if (d < bd) { bd = d; best = g.s0 + k * g.l; }
  }
  return Number.isFinite(best) ? best : 0;
}
export function routeDist233(x, z) {
  let bd = Infinity;
  for (const g of SEG.list) {
    const ax = g.b[0] - g.a[0], az = g.b[1] - g.a[1], l2 = ax * ax + az * az || 1;
    const k = clamp(((x - g.a[0]) * ax + (z - g.a[1]) * az) / l2, 0, 1);
    bd = Math.min(bd, Math.hypot(g.a[0] + ax * k - x, g.a[1] + az * k - z));
  }
  return bd;
}
export const GROVE233 = { z: [181, 191, 200, 209, 218, 228, 240], dx: [-5.6, 5.4, -4.6, 4.4, -6.4, 6.2], clear: 3.0, gap: 7, sc: [1.0, 1.3], birch: 0.3 };
export function grove233(ok, rand = Math.random, out = []) {
  out.length = 0;
  const G = GROVE233;
  for (const z of G.z) {
    for (const dx of G.dx) {
      const x = stripX233(z) + dx;
      if (routeDist233(x, z) < G.clear || out.some((t) => Math.hypot(t[0] - x, t[1] - z) < G.gap)) continue;
      if (typeof ok === 'function' && !ok(x, z)) continue;
      out.push([x, z, G.sc[0] + rand() * (G.sc[1] - G.sc[0]), rand() < G.birch ? 1 : 0, rand() * Math.PI * 2]);
      break;
    }
  }
  return out;
}
export function stripX233(z) {
  const P = STRIP233.line;
  if (!(z > P[0][1])) return P[0][0];
  for (let i = 1; i < P.length; i++) if (z <= P[i][1]) { const a = P[i - 1], b = P[i], k = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; }
  return P[P.length - 1][0];
}
export function fleeTarget233(sx, sz, hx, hz, dist, out = { x: 0, z: 0, room: 0 }) {
  const S = STRIP233;
  let dir = sz >= hz ? 1 : -1;
  if (Math.abs(sz - hz) < 2) dir = S.z1 - sz > sz - S.z0 ? 1 : -1;
  const tz = clamp(fin(sz) + dir * fin(dist, 40), S.z0, S.z1);
  out.z = tz; out.x = stripX233(tz); out.room = Math.abs(tz - fin(sz));
  return out;
}
export const STAG233 = {
  on: BEAST233.on,
  name: '大角',
  hp: 2050,
  walk: 1.25, trot: 4.6, gallop: 11.5, turnRate: 2.2,
  graze: [4, 9], grazeAt: 0.65,
  see: [24, 34, 40, 46], watch: 1.4, spook: [20, 30], surprise: 9, calm: 6,
  flee: { dist: [45, 60], cornered: 14, flights: 2, rest: 3.5 },
  runSpeed: 4.8, stillSpeed: 0.6,
  bar: 46, camR: 34, lockR: 42, leash: 44, giveUpT: 6,
  rageAt: 0.4,
  rage: { tell: 0.75, rec: 0.75, dmg: 1.15, speed: 1.2 },
  sweep: { tell: 0.85, dur: 0.38, r: 4.7, half: 1.35, dmg: 22, push: 7, rec: 0.8, max: 5.8 },
  stomp: { tell: 1.1, drop: 0.2, ahead: 2.5, r: 2.9, dmg: 28, push: 8, rec: 1.8, min: 2.2, max: 7.5 },
  charge: { tell: 1.3, lock: 0.3, speed: 13, max: 32, over: 7, w: 1.6, ahead: 3.2, dmg: 32, push: 10, stuck: 3.4, skid: 1.0, min: 9, max0: 34, tree: 0.55, tine: 0.5,
    after: 2, back: 6.5, backSpeed: 7.5, backT: 2.0 },
  bellow: { tell: 1.0, dur: 1.4, every: 25, first: 0.75, deer: [1, 2], max: 4, side: 15, run: 9.5 },
  turn: { t: 1.3 },
  flinch: 1.1, staggerAt: 360,
  mul: { body: 1, head: 1.0, antler: 0.8, neck: 1.15, throat: 1.35, leg: 0.9 },
  keepHurt: 0.2,
  drop: { r: [1.8, 3.4], spread: 0.55 },
  seeR: 60, signR: 75,
};
export const STAG_RIG233 = {
  body: [0, 1.7, 0], neck: [0, 2.0, 1.0], head: [0, 2.45, 1.75], tail: [0, 2.05, -1.25],
  frontUp: [0.22, 1.5, 0.9], frontLo: [0.2, 0.7, 0.88], hindUp: [0.25, 1.7, -0.95], hindLo: [0.22, 0.75, -1.05],
  muzzle: [0, 2.35, 2.27], antler: [0, 3.1, 1.4],
};
export function stagWeights233(x, y, z, out) {
  const wH = Math.max(sstep(1.35, 1.6, z) * sstep(1.95, 2.15, y), sstep(2.4, 2.6, y) * sstep(0.4, 0.7, z));
  const wN = sstep(0.85, 1.15, z) * sstep(1.3, 1.5, y) * (1 - wH);
  const wT = (1 - sstep(-1.25, -1.1, z)) * sstep(1.55, 1.7, y) * (1 - wH);
  const legY = 1 - sstep(1.15, 1.55, y);
  const wF = sstep(0.5, 0.65, z) * (1 - sstep(1.25, 1.4, z)) * legY * (1 - wN);
  const wB = (1 - sstep(-0.65, -0.5, z)) * sstep(-1.45, -1.3, z) * legY;
  const loF = 1 - sstep(0.6, 0.8, y), loB = 1 - sstep(0.65, 0.85, y);
  const side = x >= 0 ? 0 : 2;
  let a = 0, wa = 0, b = 0, wb = 0;
  const pick = (bone, w) => { if (!(w > 0)) return; if (w > wa) { b = a; wb = wa; a = bone; wa = w; } else if (w > wb) { b = bone; wb = w; } };
  pick(2, wH); pick(1, wN); pick(3, wT);
  pick(4 + side, wF * (1 - loF)); pick(5 + side, wF * loF);
  pick(8 + side, wB * (1 - loB)); pick(9 + side, wB * loB);
  let s = wa + wb;
  if (s > 1) { wa /= s; wb /= s; s = 1; }
  out[0] = 0; out[1] = 1 - s; out[2] = a; out[3] = wa; out[4] = b; out[5] = wb;
  return out;
}
export function inArc233(ox, oz, f, r, half, px, pz) {
  const dx = px - ox, dz = pz - oz, d = Math.hypot(dx, dz);
  if (!Number.isFinite(d) || d > r) return false;
  if (d < 1.0) return true;
  const a = Math.atan2(dx, dz) - f;
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) <= half;
}
export function chargeHit233(ox, oz, dx, dz, px, pz, w, ahead, pr = 0.35) {
  if (!Number.isFinite(ox + oz + dx + dz + px + pz + w + ahead)) return false;
  const rx = px - ox, rz = pz - oz, al = rx * dx + rz * dz;
  if (al < 0.3 || al > ahead + pr) return false;
  return Math.abs(rx * dz - rz * dx) < w * 0.5 + pr;
}
export function treeAhead233(x, z, dx, dz, reach, cols, pad = STAG233.charge.tree) {
  if (!Array.isArray(cols) || !Number.isFinite(x + z + dx + dz + reach)) return -1;
  const hx = x + dx * reach, hz = z + dz * reach;
  for (let i = 0; i < cols.length; i++) {
    const c = cols[i];
    if (!c || c.low || !(c.r > 0.12)) continue;
    if (Math.hypot(c.x - hx, c.z - hz) < c.r + pad) return i;
  }
  return -1;
}
export function deerCross233(sx, sz, hx, hz, side, wide = STAG233.bellow.side, out = { ax: 0, az: 0, bx: 0, bz: 0 }) {
  const mx = (sx + hx) / 2, mz = (sz + hz) / 2;
  let dx = hx - sx, dz = hz - sz;
  const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
  const s = side >= 0 ? 1 : -1, nx = -dz * s, nz = dx * s;
  out.ax = mx + nx * wide; out.az = mz + nz * wide; out.bx = mx - nx * wide; out.bz = mz - nz * wide;
  return out;
}
export const STAG_IDS = ['mossAntler', 'scarHide', 'stagSinew'];
export const WILD233_IDS = ['yamadoriTail'];
export const BEAST233_IDS = STAG_IDS.concat(WILD233_IDS);
export const BEAST233_BLADE = 'tsuno';
export const BEAST233_ITEMS = {
  mossAntler: { name: '大角の苔角', short: '苔角', model: 'Tusk', tint: 0x7a7a52, scale: 1.5 },
  scarHide: { name: '大角の古傷の皮', short: '古傷皮', model: 'Hide', tint: 0x7a5236, scale: 1.3 },
  stagSinew: { name: '大角の腱', short: '腱', model: 'Spine', tint: 0xc8b090, scale: 0.9 },
  yamadoriTail: { name: '山鳥の尾羽', short: '山鳥羽', model: 'Spine', tint: 0xa0522d, scale: 1.4 },
};
export const BEAST233_WEAPONS = {
  tsuno: {
    name: '角鉈「大角」', short: '大角', model: 'TsunoBlade', file: 'beast233w', stand: 'OriBlade', scale: 1, power: 48, reach: 2.85, chargeTime: 0.85,
    recipe: { mossAntler: 2, scarHide: 2, stagSinew: 2, yamadoriTail: 1 },
    trait: { name: '角', beast: 'すべての獲物', note: '大角の角のように、かわした勢いを返す。回避の直後1.5秒のうちに当てた一太刀が1.35倍', counter: { win: 1.5, mul: 1.35 } },
  },
};
export const hiddenBeast233 = (id) => !BEAST233.on && (id === BEAST233_BLADE || BEAST233_IDS.includes(id));
export function rollStagDrops233(first, opt = {}, rand = Math.random) {
  const out = first ? ['mossAntler', 'mossAntler', 'scarHide', 'scarHide', 'stagSinew', 'stagSinew'] : ['mossAntler', 'scarHide', 'scarHide'];
  if (!first && rand() < 0.5) out.push('mossAntler');
  if (!first && rand() < 0.6) out.push('stagSinew');
  const n = Math.max(0, Math.min(3, Math.floor(fin(opt && opt.tines))));
  for (let i = 0; i < n; i++) out.push('mossAntler');
  return out;
}
export const BEAST233_SOURCE = {
  mossAntler: '渓谷の川の東の河原を歩く大角を倒すと落とす（木に角が刺さっている間に溜め斬りで角を折れば、もう一本）',
  scarHide: '渓谷の川の東の河原を歩く大角を倒すと落とす',
  stagSinew: '渓谷の川の東の河原を歩く大角を倒すと落とす',
  yamadoriTail: '河原の藪のヤマドリを仕留める。飛び立たせる前に、歩いて寄って打つ',
};
export const BEAST233_ICONS = {
  mossAntler: '<svg viewBox="0 0 40 40"><path d="M8 34 Q12 24 14 16 L10 8 L13 7 L17 14 L19 6 L22 6 L21 15 Q24 20 30 14 L33 16 Q26 24 20 24 Q17 30 13 35 Z" fill="#b8ad88" stroke="#3a3420" stroke-width="2"/><path d="M11 30 Q14 26 15 22 M19 19 Q20 17 21 15" fill="none" stroke="#5e7a3a" stroke-width="3"/></svg>',
  scarHide: '<svg viewBox="0 0 40 40"><path d="M6 12 Q20 6 34 12 Q37 22 32 32 Q20 36 8 32 Q3 22 6 12 Z" fill="#7a5236" stroke="#2a1a0e" stroke-width="2"/><path d="M12 14 L26 28 M16 12 L30 24" stroke="#d8b8a0" stroke-width="1.6"/><circle cx="12" cy="26" r="1.6" fill="#e8dcc8"/><circle cx="26" cy="15" r="1.4" fill="#e8dcc8"/></svg>',
  stagSinew: '<svg viewBox="0 0 40 40"><path d="M6 30 Q14 26 20 20 Q26 14 34 10 L35 13 Q28 17 22 23 Q16 29 8 33 Z" fill="#c8b090" stroke="#4a3a24" stroke-width="2"/><path d="M10 30 Q18 25 22 20 Q27 15 33 12" fill="none" stroke="#f0e2c8" stroke-width="1.2"/></svg>',
  yamadoriTail: '<svg viewBox="0 0 40 40"><path d="M8 36 Q14 20 30 4 L33 6 Q20 22 11 37 Z" fill="#a0522d" stroke="#2e1408" stroke-width="2"/><path d="M14 28 L18 26 M17 23 L21 21 M20 18 L24 16 M24 13 L27 11" stroke="#f2e4c4" stroke-width="2"/></svg>',
};
export const counterState233 = () => ({ left: 0, was: false, n: 0 });
export function counterTick233(st, dt, dodging, def) {
  if (!st) return 0;
  const d = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.25) : 0;
  if (!def) { st.left = 0; st.was = false; return 0; }
  if (dodging) st.left = def.win;
  else st.left = Math.max(0, st.left - d);
  st.was = !!dodging;
  return st.left;
}
export const counterMul233 = (st, def) => (st && def && st.left > 0 && Number.isFinite(def.mul) ? def.mul : 1);
export const WILD233 = {
  yamadori: { name: 'ヤマドリ', hp: 12, notice: 11, runNotice: 18, flush: 1.1, runFlush: 9, walk: 0.55, hurry: 2.0, fly: [22, 32], flySpeed: 9, flyH: 2.4, rest: 40, drops: ['yamadoriTail'],
    homes: [[-12.5, 190], [-11, 226], [1.5, 212], [-3, 244]] },
  risu: { name: 'ニホンリス', notice: 11, dash: 6.5, run: 4.2, climb: 2.2, h: [3, 4.6], calm: 12, down: 5,
    homes: [[-12, 197], [-12.5, 207], [-12.5, 225], [1, 201]] },
};
export const BEAST233_PAGES = [
  { id: 'stag', name: '大角', shape: 'deer', boss: true, kill: 'stag', home: [-7, 210], beast233: true,
    desc: '牛ほどもある年老いた大鹿。角は苔に覆われ、体じゅうに古傷がある。ねぐらを持たず、河原を草を食みながら行き来する。人を見ると跳ねて逃げるが、追いつめると角を向けてくる。',
    where: '渓谷の川の東の、広い砂利の河原（浅瀬を渡った先から淵の手前まで）。',
    drops: ['mossAntler', 'scarHide', 'stagSinew'],
    tells: [['sweepTell', '頭を片側へ引いて角を寝かせ、唸ったら角の薙ぎ払い。前の広い弧。下がるか、振りの逆へ'],
      ['rearTell', '後ろ脚で高く立ち上がったら前脚の踏みつけ。前に落ちてくる。落ちたあとは脚を突いて頭が下がる。斬りどき'],
      ['chargeTell', '頭を低くして角を水平に向け、前脚で三度地を掻いて鼻を鳴らしたら長い突進。木を背にして横へかわせば、角が幹に刺さって動けなくなる'],
      ['bellowTell', '首を伸ばして天を仰いだら大きく鳴く。喉ががら空き。鳴き声で鹿が一、二頭駆けてきて間を横切る'],
      ['stuck', '角が幹に刺さっている間は大きな隙。溜め斬りで角を斬れば、枝角が折れる']],
    alias: { sweep: 'sweepTell', sweepRec: 'sweepTell', stomp: 'rearTell', stompRec: 'rearTell', charge: 'chargeTell', skid: 'chargeTell', bellow: 'bellowTell' } },
  { id: 'yamadori', name: 'ヤマドリ', shape: 'bird', kill: 'yamadori', drops: ['yamadoriTail'], beast233: true,
    desc: '赤銅色の体に、身の丈の倍もある縞の尾をもつ山の鳥。藪の際を歩いて地面をついばむ。近づくと歩いて離れ、間近でけたたましい羽音を立てて飛び立ち、低く滑って遠くへ下りる。',
    where: '渓谷の川の東の河原の、藪や木立の際。' },
  { id: 'risu', name: 'ニホンリス', shape: 'small', drops: [], beast233: true,
    desc: '茶色の背に白い腹、ふさふさの尾。幹の根元で木の実を探し、気づくと後ろ脚で立って見つめる。寄ると幹へ走って駆け上がり、上で尾を振って鳴く。',
    where: '渓谷の川の東の河原の、木立の幹のまわり。' },
];
export const BEAST233_PAGE_IDS = BEAST233_PAGES.map((p) => p.id);
export const BEAST233_MARKS = {
  'stag:rub': { page: 'stag', label: '角で削られた幹', text: '人の背より高い所まで、幹の皮が角で削り取られていた。緑の苔が樹皮に残っている。' },
  'stag:tracks': { page: 'stag', label: '大きな蹄の跡', text: '牛ほどの鹿の蹄の跡が、河原を浅瀬から淵のほうへ行き来している。' },
};
export const BEAST233_NEAR_MARKS = [['stag:rub', -13, 204, 10], ['stag:tracks', -5, 220, 12]];
export const BEAST233_PLACES = [
  { id: 'stagstrip', name: '大角の河原', at: [-7, 214], text: '渓谷の川の東の広い砂利の河原。大角が草を食みながら行き来する。' },
];
export const BEAST233_REQS = [
  { id: 'stag', title: '大角を討て', kind: 'hunt', target: 'stag', n: 1, gate: ['p:stag'], trust: 2, items: { ore: 2, deerAntler: 1 },
    from: '渡しの船頭', hint: '河原の大角は、人を見ると跳ねて逃げる。追いつめれば向かってくる。突進は木を背にして横へかわせ。' },
  { id: 'yamadori', title: '山鳥の尾羽を二本', kind: 'deliver', item: 'yamadoriTail', n: 2, gate: ['p:yamadori'], trust: 1, items: { ore: 1, pheasantFeather: 1 },
    from: '矢羽根づくりの爺', hint: '河原の藪のヤマドリは、走って寄るとすぐ飛ぶ。歩いて、飛ぶ前に打て。' },
];
export function beast233State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  return { seen: s.seen === 1 || s.seen === true ? 1 : 0, kills: n(s.kills, 9999), tines: n(s.tines, 9999) };
}
export function cleanBeast233(src) {
  const s = beast233State(src);
  return s.seen || s.kills || s.tines ? s : null;
}
