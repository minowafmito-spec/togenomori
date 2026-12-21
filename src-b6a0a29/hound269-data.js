const Q269 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const HOUND269 = {
  on: !/[?&]hound269=0\b/.test(Q269),
  req: 'hound269',
  kind: 'boar',
  file: 'hound269', kennelFile: 'kennel269',
  kennel: { at: [6.6, 12.9], face: -2.2, r: 0.85 },
  npc: { id: 'genzo269', node: 'Ferryman', name: '犬飼いの源三', pos: [5.1, 11.4], face: [2, 9] },
  home: [7.1, 11.7],
  dog: { r: 0.32, walk: 1.5, trot: 3.4, run: 7.2, limp: 0.55, turn: 7, heel: 2.4, gap: 5, far: 14, hp: 100, dmg: 34, dodge: 0.72, dodgeLimp: 0.4 },
  crumb: { step: 0.7, n: 96 },
  cast: { half: 6, ahead: 9, leash: 34 },
  ground: { pick: 1.8, read: 1.1 },
  air: { r: 42, cos: 0.8 },
  boar: { hp: 300, scale: 0.8, radius: 0.7, dogR: 6.5, flushR: 9, run: 7.5, len: 16, far: 44, dyingLen: 17 },
  bay: { rMin: 2.6, rMax: 4.2, bark: [0.45, 0.85], lunge: [2.1, 3.4], tell: 0.55, lungeLen: 1.7, mul: 1.5, charge: 0.8, front: 3.0, cos: 0.5, bite: 3.2 },
  fight: { tell: 0.75, speed: 8.5, len: 8, hitR: 1.1, dmg: 18, rec: 1.1, giveUp: 34 },
  treat: { r: 1.9, quiet: 12, s: 2.4 },
  lead: { far: 12, bark: 2.2, gap: 6, done: 3 },
  area: { c: [0, 36], r: 44, way: [1.5, 24] },
  ear: { r: 10, show: 1.4 },
};
export const BEDS269 = {
  w: { name: '西の笹藪の寝屋', at: [-25.5, 30.5], track: [[8, 23.5], [1.5, 25], [-7, 27], [-16, 29], [-25.5, 30.5]] },
  e: { name: '東の倒木の寝屋', at: [29.5, 43.5], track: [[-6, 35.5], [1.5, 37], [11, 40], [21, 42.5], [29.5, 43.5]] },
  n: { name: '北東の窪みの寝屋', at: [23, 22], track: [[-4, 47.5], [1.5, 45.5], [8, 39], [15, 30.5], [23, 22]] },
};
export const BED_IDS269 = Object.keys(BEDS269);
export function bedFor269(n) {
  const k = Math.floor(fin(n)) >>> 0;
  let t = (k * 2246822519 + 0x85ebca6b) >>> 0;
  t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35) >>> 0; t = (t ^ (t >>> 16)) >>> 0;
  return BED_IDS269[t % BED_IDS269.length];
}
export function lineLen269(pts) {
  let s = 0;
  if (!Array.isArray(pts)) return 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}
export function lineNear269(pts, x, z, out = { d: Infinity, s: 0, x: 0, z: 0 }) {
  out.d = Infinity; out.s = 0; out.x = 0; out.z = 0;
  if (!Array.isArray(pts) || !Number.isFinite(x + z)) return out;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], az = pts[i - 1][1], ex = pts[i][0] - ax, ez = pts[i][1] - az, l2 = ex * ex + ez * ez, l = Math.sqrt(l2);
    const t = l2 > 0 ? clamp(((x - ax) * ex + (z - az) * ez) / l2, 0, 1) : 0;
    const px = ax + ex * t, pz = az + ez * t, d = Math.hypot(x - px, z - pz);
    if (d < out.d) { out.d = d; out.s = acc + l * t; out.x = px; out.z = pz; }
    acc += l;
  }
  return out;
}
export function lineAt269(pts, s, out = { x: 0, z: 0, dx: 0, dz: 1, end: false }) {
  let u = Math.max(0, fin(s));
  out.end = false;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], az = pts[i - 1][1], bx = pts[i][0], bz = pts[i][1], l = Math.hypot(bx - ax, bz - az);
    if (u <= l || i === pts.length - 1) {
      const k = l > 1e-6 ? clamp(u / l, 0, 1) : 1;
      out.x = ax + (bx - ax) * k; out.z = az + (bz - az) * k;
      if (l > 1e-6) { out.dx = (bx - ax) / l; out.dz = (bz - az) / l; }
      out.end = i === pts.length - 1 && u >= l;
      return out;
    }
    u -= l;
  }
  const p = pts[pts.length - 1]; out.x = p[0]; out.z = p[1]; out.end = true;
  return out;
}
const NR = { d: 0, s: 0, x: 0, z: 0 };
export function trackAt269(x, z, freshBed) {
  let best = null, bd = HOUND269.ground.pick;
  for (const id of BED_IDS269) {
    lineNear269(BEDS269[id].track, x, z, NR);
    if (NR.d < bd) { bd = NR.d; best = { id, fresh: id === freshBed, s: +NR.s.toFixed(2), d: +NR.d.toFixed(2) }; }
  }
  return best;
}
export function airScent269(dx, dz, bx, bz, wx, wz) {
  const A = HOUND269.air, rx = dx - bx, rz = dz - bz, d = Math.hypot(rx, rz);
  if (!Number.isFinite(d + wx + wz) || !(d < A.r)) return 0;
  if (d < 1) return 1;
  const c = (rx * wx + rz * wz) / d;
  if (c < A.cos) return 0;
  return clamp((1 - d / A.r) * 0.7 + (c - A.cos) / (1 - A.cos) * 0.3 + 0.15, 0, 1);
}
export function upWind269(dx, dz, bx, bz, wx, wz) {
  const d = Math.hypot(bx - dx, bz - dz), k = clamp(1 - d / HOUND269.air.r, 0, 1) * 0.8 + 0.2;
  let x = -wx * (1 - k) + (d > 1e-6 ? (bx - dx) / d : 0) * k, z = -wz * (1 - k) + (d > 1e-6 ? (bz - dz) / d : 0) * k;
  const l = Math.hypot(x, z) || 1; x /= l; z /= l;
  return [x, z];
}
export function bayMul269(charge, bayed, bfx, bfz, rx, rz) {
  const B = HOUND269.bay;
  if (!bayed || !(fin(charge) >= B.charge)) return 1;
  return bfx * rx + bfz * rz < B.cos ? B.mul : 1;
}
export function atSnout269(dist, bfx, bfz, rx, rz) {
  return fin(dist, 99) < HOUND269.bay.front && bfx * rx + bfz * rz >= HOUND269.bay.cos;
}
export const dodge269 = (r, limping) => fin(r, 1) < (limping ? HOUND269.dog.dodgeLimp : HOUND269.dog.dodge);
export const drops269 = (bayed) => (bayed ? ['hide', 'tusk', 'tusk'] : ['hide', 'tusk']);
export const REQ269 = [
  { id: 'hound269', title: '猟犬の吠え止め猟', kind: 'hunt', target: 'boar', cond: 'hound269', n: 1, gate: ['p:boar'], trust: 2, items: { ore: 2, deerAntler: 1 },
    goal: '猟犬ハヤテに猪を吠え止めさせ、仕留める',
    from: '犬飼いの源三', hint: '門の内の犬小屋のハヤテを連れていけ。森の道で K で放せば匂いを拾う。吠え声のするほうへ走れ。犬に向いている猪の背を溜めて斬れ。' },
];
export function due269(S, on = HOUND269.on) {
  if (!on || !isObj(S) || !Array.isArray(S.board)) return false;
  return S.board.some((b) => b && b.id === HOUND269.req && b.take && !(fin(b.n) >= 1));
}
export const HOUND269_MARKS = {
  'hound269:kennel': { page: '', place: true, seal: '犬', tag: '犬小屋', sub: '犬飼いの源三', label: '拠点の犬小屋',
    text: '門の内の犬小屋。犬飼いの源三が猟犬ハヤテを貸してくれる。ハヤテが傷を負ったら、ここで手当てしてもらえる。' },
  'hound269:bed': { page: '', place: true, seal: '寝', tag: '猪の寝屋', sub: '犬が嗅ぎ出した', label: '猪の寝屋',
    text: '森の道を外れた藪の中の猪の寝屋。ハヤテが匂いを追って見つけた。猪は外出ごとに三つの寝屋のどれかに伏せている。' },
};
export function genzoLines269(st, hurt) {
  const S = isObj(st) ? st : {};
  if (!S.has) return [
    '犬飼いの源三だ。こいつはハヤテ。紀州の血の入った猪犬だ。',
    '森の道で放してやれ（K）。鼻を下げて地面を嗅ぎ、風上に顔を上げて匂いを拾う。古い足跡は嗅いで捨てる。新しい跡なら走る。',
    '猪を見つけたら吠えて止める。吠え声のほうへ走れ。猪がハヤテに向いている間、その背は隙だらけだ。溜めて斬れ。',
    '待て（L）、呼ぶ（N）も覚えておけ。猪の牙にかけられたら、そばで手当てしてやってくれ（F）。……連れていけ。',
  ];
  if (hurt) return ['ハヤテ、見せてみろ。……牙がかすったな。よし、これで歩ける。', '無理をさせるな。吠え止めは犬と狩人の息だ。'];
  return [
    'ハヤテの具合はどうだ。' + (S.bays > 0 ? 'もう吠え止めを覚えたな。' : 'まだ猪を止めたことがないか。'),
    '寝屋は外出ごとに変わる。森の道を横切る足跡のどれが新しいかは、ハヤテの鼻に任せろ。',
    '風下を歩けば、ハヤテは顔を上げて風の匂いを拾う。風上を歩けば地面の跡を探すしかない。',
  ];
}
export function hound269State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  const hp = Number(s.hp);
  return { has: s.has ? 1 : 0, hp: Number.isFinite(hp) ? clamp(Math.round(hp), 0, HOUND269.dog.hp) : HOUND269.dog.hp, limp: s.limp ? 1 : 0,
    outing: n(s.outing, 99999), kills: n(s.kills, 9999), bays: n(s.bays, 9999), flushes: n(s.flushes, 9999), struck: n(s.struck, 9999), treated: n(s.treated, 9999),
    home: s.has && s.home ? 1 : 0 };
}
export function cleanHound269(src) {
  if (!isObj(src)) return null;
  const s = hound269State(src);
  return s.has || s.outing || s.kills || s.bays ? s : null;
}
