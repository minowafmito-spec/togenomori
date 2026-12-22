import { WIDE281, rim287, duneH281, rimDes281, desertOpen281, desertBounds281, passKeep281, panK281 } from './wide281.js';
import { DESERT292, outlineK292, detail292, benchK292, benchW292, benchL292, talus292, topH292, sway292, half292, wob292, rimUp292, terrace292, terraceW292, head301, drift292, yardang292 } from './desert292.js';
const X292 = DESERT292.on;
import { CUT350, half350, fallen350, ledge350 } from './cut350.js';
const X350 = X292 && CUT350.on;
import { FACE354 } from './face354.js';
import { CLIFF360, in360, share360, fan360, land360, wall360 } from './cliff360.js';
import { SOUTH361 } from './south361.js';
import { corner361, cornerZ361, cornerK361, EDGE362 } from './coast361.js';
import { WAY386 } from './way386.js';
import { RIDGE373, northZ373, ridgeOpen373 } from './ridge373.js';
import { AIR359 } from './air359.js';
import { SPIRE316, near316, near321, crown316 } from './spire316.js';
import { OUT297, gateK297, outerOpen297, outerBounds297 } from './land297-run.js';
import { SPRING302, poolK302 } from './spring302.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const Q291 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const DESERT291 = {
  on: WIDE281.on && !(Q291 && ['desert291', 'desert287', 'desert285', 'desert283'].some((k) => Q291.get(k) === '0')),
  name: '大砂海',
  core: { x1: 310, z0: -75, z1: 93 }, blend: 20,
  walk: { x0: 56, x1: 700, z0: -430, z1: 95, cut: { x: 150, z: -97, round: 12 } },
  lat: { x0: 54, z0: -472, st: 4 / 3, nx: 517, nz: 473 },
  sea: { from: [326, 366], k: 1.3, twins: [{ id: 'twinN', x: 470, z: 40, r: 38, h: 17, ph: 0.4 }, { id: 'twinS', x: 560, z: -30, r: 34, h: 14, ph: 2.2 }] },
  south: { z: [-88, -128], gb: 0.4, dune: 0.3, swell: 2.6, lag: 0.7 },
  feat: {
    slip: 0.56, bend: 0.45,
    barchans: [[372, 62, 26, 20, 6], [402, 28, 22, 17, 5], [350, 22, 20, 15, 4.5], [414, 80, 20, 15, 4.5], [622, 66, 24, 18, 5.5], [596, -70, 22, 16, 5], [556, -392, 19, 14, 5]],
    stars: [[648, -38, 30, 12, 4, 0.5]],
    seifs: [[404, -84, 520, -60, 15, 8], [520, 88, 600, 74, 14, 7.5]],
    flats: [[384, -42, 30, 20, 0], [512, -8, 24, 18, 0], [446, -34, 26, 22, 0], [600, 30, 28, 20, 1], [538, 64, 32, 27, 1], [680, -78, 22, 24, 2],
      [186, -238, 22, 30, 1], [362, -288, 34, 18, 1], [578, -312, 30, 15, 1], [655, -296, 26, 16, 0], [430, -402, 40, 16, 1], [252, -402, 36, 18, 2],
      [606, -398, 30, 16, 2], [180, -126, 22, 15, 2], [482, -118, 30, 13, 2], [668, -150, 20, 30, 1], [330, -112, 30, 12, 0], [520, -402, 26, 14, 0]],
    bowls: [[446, -34, 20, 3.5], [300, -300, 22, 3], [508, -302, 18, 2.8], [676, -236, 18, 3], [318, -273, 16, 2.6], [462, -72, 10, 7]],
    knolls: [[350, -396, 22, 6, 0], [382, -404, 20, 5, 0], [642, -214, 26, 7, 3], [186, -286, 20, 5.5, 0], [560, -100, 22, 6, 0], [538, 64, 17, 5, 0]],
    hums: [[250, -286, 28, 18], [432, -306, 34, 20], [640, -112, 30, 20], [560, 50, 26, 18], [644, -400, 24, 13]], hum: { cell: 9, r: [2.4, 3.8], h: [0.6, 1.3] },
    isles: [[300, -190, 10, 0.6], [236, -204, 7, 0.5], [366, -176, 7, 0.5]],
    gully: { per: 5, d: 1.5, w: 3.8, from: 6, ease: 6, len: 24 },
  },
  spots: [
    { id: 'crag291', name: '岩の群れ', at: [538, 64], r: 8, rocks: 7, rs: [3.0, 5.2], birds: 2, text: '砂の海に突き出た大岩の群れ。登れば双子の大砂丘と西の砂尾根が見える。' },
    { id: 'snags291', name: '枯れ木立', at: [384, -42], r: 14, trees: 6, hares: 3, birds: 2, text: '砂丘の間の硬い地面に立つ枯れ木の群れ。砂兎が根元にいる。' },
    { id: 'notch291', name: '風の切り通し', at: [462, -72], r: 8, rocks: 3, rs: [1.4, 2.2], birds: 2, text: '長い砂尾根を風が切り抜いた通り道。尾根を越えずに南へ抜けられる。' },
    { id: 'bowl291', name: '風よけの窪み', at: [446, -34], r: 9, scrub: 7, rocks: 2, rs: [1.2, 1.8], text: '双子の大砂丘の陰の窪み。風が当たらず、火を焚いて休める。' },
    { id: 'star291', name: '星の砂丘', at: [648, -38], r: 8, text: '四方に腕を伸ばした砂丘。頂から西の断崖と卓状台地が見える。' },
    { id: 'bones291', name: '骨の洲', at: [300, -190], r: 8, bones: 5, trees: 1, birds: 3, text: '塩の原の真ん中の礫の洲。渡りきれなかった獣の骨が白く残る。' },
    { id: 'garden291', name: '岩の庭', at: [482, -118], r: 13, rocks: 6, rs: [1.6, 3.0], hares: 2, birds: 2, text: '卓状台地の北の岩畳。転がった岩の陰に砂兎が隠れる。' },
    { id: 'terrace291', name: '段丘', at: [642, -214], r: 12, rocks: 4, rs: [1.3, 2.2], hares: 2, text: '段々に削れた岩の丘。頂から見張り台地と西の断崖を見渡せる。' },
    { id: 'pan291', name: '西の硬盤', at: [655, -296], r: 12, trees: 3, bones: 3, birds: 3, text: '涸れ谷の北の硬い盤。枯れ木と骨の上を禿鷲が回る。' },
    { id: 'overlook291', name: '泉見の丘', at: [186, -286], r: 8, trees: 2, rocks: 2, rs: [1.2, 1.8], text: '泉のくぼ地を見下ろす岩の丘。降り口の切れ込みがここから見える。' },
    { id: 'mounds291', name: '草の瘤', at: [250, -286], r: 16, hares: 3, text: '草をかぶった砂の瘤が並ぶ。泉に近く、砂兎が多い。' },
    { id: 'saddle291', name: '二つ瘤の鞍部', at: [366, -400], r: 8, rocks: 3, rs: [1.4, 2.4], text: '二つの岩の丘の間の鞍部。涸れ谷の向こうに塩の原が見える。' },
    { id: 'bar291', name: '礫の州', at: [430, -402], r: 13, bones: 3, rocks: 3, rs: [1.0, 1.6], birds: 2, text: EDGE362.on ? '南の浜の手前の礫の広がり。古い骨が散らばる。' : '南の尾根の手前の礫の広がり。古い骨が散らばる。' },
    { id: 'slab291', name: '岩畳', at: [252, -402], r: 14, rocks: 5, rs: [1.8, 3.2], trees: 2, hares: 2, birds: 2, text: '南東の隅の平たい岩畳。大岩と枯れ木が目印になる。' },
    { id: 'mouth291', name: '涸れ谷の出口', at: [676, -367.5], r: 6, rocks: 3, rs: [1.2, 2.0], bones: 2, birds: 3, text: '涸れ谷が西の断崖に抜ける口。砂漠でいちばん低い所。' },
  ],
  deer: [{ centre: [234, -346], radius: 7, count: 3 }],
  salt: { x: 300, z: -190, rx: 130, rz: 70, soft: 18, level: 2.9 },
  mesa: {
    foot: 3.6, apron: [4, 14], cap: 0.12,
    list: [
      { id: 'm7', name: '低い卓', x: 455, z: -165, r: 17, h: 7, lobes: [[2, 0.1, 0.4], [3, 0.07, 2.1], [5, 0.04, 1.0]] },
      { id: 'm9', name: '南の卓', x: 500, z: -255, r: 19, h: 9, lobes: [[2, 0.08, 2.6], [3, 0.08, 0.3], [5, 0.04, 3.3]] },
      { id: 'm11', name: '北の卓', x: 545, z: -150, r: 20, h: 11, lobes: [[2, 0.09, 1.2], [4, 0.06, 0.9], [5, 0.04, 2.0]] },
      { id: 'm13', name: '西の卓', x: 610, z: -260, r: 22, h: 13, lobes: [[2, 0.07, 3.0], [3, 0.07, 1.4], [6, 0.03, 0.2]] },
      { id: 'look', name: '見張り台地', x: 560, z: -210, r: 30, h: 11, lobes: [[2, 0.06, 0.7], [3, 0.06, 2.9], [5, 0.035, 1.6]],
        top: { x: 564, z: -205, r: 14, h: 11, lobes: [[2, 0.08, 2.0], [3, 0.06, 0.5]] } },
    ],
  },
  spring: { x: 220, z: -330, r: 30, lobes: [[2, 0.05, 1.1], [3, 0.05, 0.2], [5, 0.03, 2.4]], pool: { r: 10, d: 0.8 } },
  wadi: { x0: 220, z0: -330, x1: 700, fall: 12, sway: [9, 0.021], half: 7, halfVar: 1.2, floor: [-3.4, -6.4], deep: 7, rim: [6, 34] },
  ramp: { w: 14, len: 26 },
  ramps: [{ id: 'spring', basin: true, x: 224, side: 1, w: 14, len: 28 }, { id: 'east', x: 340, side: 1 }, { id: 'mid', x: 460, side: -1 }, { id: 'westN', x: 600, side: 1 }, { id: 'westS', x: 600, side: -1 }],
  rests: [
    { id: 'spring291', name: '泉のくぼ地', at: [207.5, -318.5], spot: [209.2, -319.4], face: [222, -332] },
    { id: 'mesa291', name: '見張り台地のふもと', at: [599.0, -196.0], spot: [600.4, -197.2], face: [566, -208] },
    { id: 'bowl291', name: '風よけの窪み', at: [446.0, -34.0], spot: [447.6, -35.0], face: [470, 40] },
    { id: 'mouth291', name: '涸れ谷の出口', at: [676.0, -367.5], spot: [677.5, -368.4], face: [700, -373] },
    ...(EDGE362.on ? [EDGE362.rest] : []),
  ],
  places: [
    { id: 'sea291', name: '大砂海', at: [470, 0], text: '砂丘の入口の西に続く砂の海。風に並ぶ大きな砂丘と、双子の大砂丘。足が沈み、喉が渇く。' },
    { id: 'salt291', name: '塩の原', at: [300, -190], text: '白く乾いた真っ平らな塩の床。馬が全力で駆けられるが、遠くからでも姿が見える。' },
    { id: 'mesa291', name: '卓状台地', at: [520, -232], text: '平らな頂の岩山が並ぶ。岩肌は手で登れる。いちばん高い見張り台地からは砂漠の端まで見渡せる。' },
    { id: 'wadi291', name: '涸れ谷', at: [470, -372], text: '泉のくぼ地から西の断崖へ続く涸れた川床。深さは七歩ほど。馬は斜面の切れ込みから降りる。' },
    { id: 'spring291', name: '泉のくぼ地', at: [220, -346], text: '東の崖の下の丸いくぼ地。底に泉が湧き、水辺に草が茂る。' },
  ],
};
function outlineR(o, a) {
  let k = 1;
  const L = o.lobes;
  for (let i = 0; i < L.length; i++) k += L[i][1] * Math.sin(L[i][0] * a + L[i][2]);
  if (o.x292) k += outlineK292(o, a);
  return o.r * k;
}
if (X292) {
  const MO = DESERT292.mesa.of;
  for (const m of DESERT291.mesa.list) { m.x292 = detail292(MO[m.id].seed, m.r, MO[m.id]); if (m.top) m.top.x292 = detail292(MO.lookTop.seed, m.top.r, MO.lookTop); }
  const pillars = DESERT292.mesa.pillars.map((p) => {
    const q = { ...p, x292: detail292(p.r * 1.7 + p.h * 0.31, p.r, { pillar: true }) };
    if (p.of) { const m = DESERT291.mesa.list.find((v) => v.id === p.of), d = outlineR(m, p.a) + p.gap + p.r * 1.2; q.x = Math.round(m.x + Math.cos(p.a) * d); q.z = Math.round(m.z + Math.sin(p.a) * d); }
    return q;
  });
  DESERT291.mesa.list.push(...pillars);
  if (SPIRE316.on) for (const p of SPIRE316.rocks) DESERT291.mesa.list.push({ ...p, pillar: true, r316: true, x292: detail292(p.r * 1.7 + p.h * 0.31, p.r, { pillar: true }), ...(p.top ? { top: { ...p.top, x292: detail292(p.top.r * 2.3 + p.x * 0.1, p.top.r, { pillar: true }) } } : {}) });
  DESERT291.spring.x292 = { seed: 0, lobes: DESERT292.spring.lobes.map(([n, a], i) => [n, a, 1.1 + i * 2]), cuts: [] };
  DESERT291.ramps.push(...DESERT292.wadi.gullies);
  DESERT291.feat.barchans.push(...DESERT292.dune.barchans); DESERT291.feat.seifs.push(...DESERT292.dune.seifs);
  DESERT291.spots.push(...DESERT292.spots);
}
const rMax = (o) => {
  if (o.x292) { let r = 0; for (let i = 0; i < 1440; i++) r = Math.max(r, outlineR(o, i * Math.PI / 720)); return r * 1.005; }
  return o.r * (1 + o.lobes.reduce((s, l) => s + Math.abs(l[1]), 0));
};
for (const m of DESERT291.mesa.list) { m.rMax = rMax(m); if (m.top) m.top.rMax = rMax(m.top); }
DESERT291.spring.rMax = rMax(DESERT291.spring);
export function mesaU291(m, x, z) {
  const dx = x - m.x, dz = z - m.z;
  return Math.hypot(dx, dz) - outlineR(m, Math.atan2(dz, dx));
}
export function mesaAt291(x, z, pad = 0) {
  const M = DESERT291.mesa.list;
  if (!DESERT291.on || !Number.isFinite(x + z)) return null;
  for (let i = 0; i < M.length; i++) {
    const m = M[i], dx = x - m.x, dz = z - m.z;
    if (Math.abs(dx) > m.rMax + pad || Math.abs(dz) > m.rMax + pad) continue;
    if (mesaU291(m, x, z) < pad) return m;
  }
  return null;
}
export function saltK291(x, z) {
  const S = DESERT291.salt;
  if (!DESERT291.on) return 0;
  const dx = (x - S.x) / S.rx, dz = (z - S.z) / S.rz, d = Math.sqrt(dx * dx + dz * dz);
  if (!(d < 1.2)) return 0;
  const a = Math.atan2(dz, dx), wob = 0.06 * Math.sin(a * 3 + 1.1) + 0.04 * Math.sin(a * 7 + 2.3);
  const half = S.soft / S.rx / 2;
  return 1 - sstep(1 + wob - half, 1 + wob + half, d);
}
const SW292 = [0, 0, 0];
export function wadiZ291(x) {
  const W = DESERT291.wadi, z = W.z0 - (x - W.x0) / W.fall + W.sway[0] * Math.sin((x - W.x0) * W.sway[1]);
  return X292 ? z + sway292(x, W.x0, SW292)[0] : z;
}
const wadiHalf0 = (x) => DESERT291.wadi.half + DESERT291.wadi.halfVar * Math.sin(x * 0.045 + 1);
const wadiHalf = (x) => (X292 ? half292(x, wadiHalf0(x)) : wadiHalf0(x));
export const wadiHalf291 = wadiHalf;
export function wadiFloor291(x) { const W = DESERT291.wadi; return W.floor[0] + (W.floor[1] - W.floor[0]) * clamp((x - W.x0) / (W.x1 - W.x0), 0, 1.06); }
const WQ = [0, 0, 0, 1];
function wadiAt292(x) {
  const W = DESERT291.wadi, ph = (x - W.x0) * W.sway[1];
  sway292(x, W.x0, SW292);
  WQ[0] = W.z0 - (x - W.x0) / W.fall + W.sway[0] * Math.sin(ph) + SW292[0];
  WQ[1] = -1 / W.fall + W.sway[0] * W.sway[1] * Math.cos(ph) + SW292[1];
  WQ[2] = -W.sway[0] * W.sway[1] * W.sway[1] * Math.sin(ph) + SW292[2];
  WQ[3] = Math.sqrt(1 + WQ[1] * WQ[1]);
  return WQ;
}
function wadiE292(x, z) {
  const q = wadiAt292(x), dzc = z - q[0], side = dzc < 0 ? -1 : 1, s = Math.abs(dzc) / q[3] - wadiHalf(x);
  let e = s + wob292(x, side);
  const A = DESERT292.wadi.alcoves;
  for (let i = 0; i < A.length; i++) {
    const a = A[i];
    if (a[1] !== side || Math.abs(x - a[0]) > a[2] + 3) continue;
    e = Math.min(e, Math.max(Math.abs(x - a[0]) - a[2] * (1 - 0.35 * sstep(0, a[3], s)), s - a[3]));
  }
  return e;
}
function notch292(x, side) {
  const D = DESERT291, A = DESERT292.wadi.alcoves;
  let d = 1e9;
  for (let i = 0; i < D.ramps.length; i++) { const r = D.ramps[i]; if (!r.basin && r.side === side) d = Math.min(d, Math.abs(x - r.x) - (r.w || D.ramp.w) / 2 - (X350 ? CUT350.mouth[0] : 0)); }
  for (let i = 0; i < A.length; i++) if (A[i][1] === side) d = Math.min(d, Math.abs(x - A[i][0]) - A[i][2]);
  return d;
}
const BQ = [0, 0, 0, 0];
function bed292(x, z, e, out) {
  out[0] = 0; out[1] = 0; out[2] = 0; out[3] = 0;
  const D = DESERT291, W = DESERT292.wadi, S = D.spring;
  if (!(x > D.wadi.x0 + 4) || Math.hypot(x - S.x, z - S.z) < S.rMax + 2) return out;
  const env = sstep(W.env[0], W.env[1], x) * (1 - sstep(W.env[2], W.env[3], x));
  if (!(env > 0)) return out;
  const q = wadiAt292(x), zc = q[0], curv = q[2], v = (z - zc) / q[3], side = v < 0 ? -1 : 1, d = -e, half = wadiHalf(x);
  const v0 = 0.45 * half * Math.sin((x - D.wadi.x0) * 0.04 + 2.1), tw = (v - v0) / W.bed.thalweg[1];
  const low = Math.exp(-tw * tw), bar = sstep(0.5, 0.86, vn(x / 13 + 5, v / 3.5 + 9)) * sstep(0, 2.5, d) * (1 - low);
  let h = env * (W.bed.bar * bar - W.bed.thalweg[0] * low * sstep(4.5, 7, half));
  out[3] = bar * env;
  const nd = notch292(x, side);
  if (nd > 3) {
    const kd = sstep(W.drift.curv[0], W.drift.curv[1], side * curv) * env * sstep(3, 12, nd), dw = Math.min(W.drift.w, half * 1.1);
    if (kd > 0) {
      if (d < dw) { const k = Math.pow(1 - d / dw, W.drift.pow); h = Math.max(h, W.drift.h * Math.pow(dw / W.drift.w, 1.5) * kd * k); out[1] = kd * sstep(0, 0.5, k); out[3] *= 1 - out[1]; }
    } else if (nd > 6 && side * curv < W.drift.none) {
      const kt = terrace292(x, side) * sstep(6, 7, half);
      if (kt > 0.5 && d < terraceW292(x, kt)) { h = W.bench.h + 0.08 * Math.sin(x * 0.7) * Math.sin(z * 0.9); out[2] = 1; out[3] = 0; }
    }
  }
  out[0] = h;
  return out;
}
export function hollowD291(x, z) {
  const S = DESERT291.spring, dx = x - S.x, dz = z - S.z;
  let e = Math.hypot(dx, dz) - outlineR(S, Math.atan2(dz, dx));
  if (x > DESERT291.wadi.x0) e = Math.min(e, X292 ? wadiE292(x, z) : Math.abs(z - wadiZ291(x)) - wadiHalf(x));
  return e;
}
export function rampT291(x, z, e, pad = 0) {
  const D = DESERT291;
  if (!(e >= 0)) return 1;
  if (X350) return way350(x, z, e) >= 0 && WY[0] <= pad ? WY[1] : 1;
  for (let i = 0; i < D.ramps.length; i++) {
    const r = D.ramps[i], w = r.w || D.ramp.w, len = r.len || D.ramp.len;
    if (Math.abs(x - r.x) > w / 2 + pad || e > len) continue;
    const side = r.basin ? z - D.spring.z : z - wadiZ291(x);
    if (side * r.side > 0) return e / len;
  }
  return 1;
}
const WY = [0, 0, 1, 0, 0], LG = [0, 0];
function way350(x, z, e) {
  const D = DESERT291;
  if (!(e > -14)) return -1;
  for (let i = 0; i < D.ramps.length; i++) {
    const r = D.ramps[i], w = r.w || D.ramp.w, len = r.len || D.ramp.len, dx = x - r.x;
    if (!(e <= len) || !(Math.abs(dx) < w / 2 + CUT350.reach)) continue;
    if (!((r.basin ? z - D.spring.z : z - wadiZ291(x)) * r.side > 0)) continue;
    const s = dx < 0 ? -1 : 1, q = Math.max(0, e), a = Math.max(0, q - 0.5), h = half350(r.x, w, len, s, q), g = (half350(r.x, w, len, s, q + 0.5) - half350(r.x, w, len, s, a)) / (q + 0.5 - a);
    WY[0] = (Math.abs(dx) - h) / Math.sqrt(1 + g * g); WY[1] = q / len; WY[2] = s; WY[3] = h - w / 2; WY[4] = Math.abs(dx) - w / 2;
    return i;
  }
  return -1;
}
function ground350(x, z, e, F, T) {
  const i = e >= 0 ? way350(x, z, e) : -1;
  if (i < 0) return T;
  const u = WY[0], s = WY[2], x0 = DESERT291.ramps[i].x, L = F + (T - F) * WY[1], W = T - L;
  if (u <= 0) return L + fallen350(x0, s, e, -u, WY[3], W, WY[4]);
  const top = u < CUT350.brink ? T - Math.min(0.5 * Math.max(0, W), CUT350.dip * sstep(1.2, 4, W) * sstep(2, 8, e) * head301(DESERT292.wadi.heads, e + 40, u, x0 * 0.31 + s * 4.3)) : T;
  return u < ledge350(x0, s, e, W, LG)[0] ? Math.min(top, L + W * LG[1]) : top;
}
function line350(x, z, e = hollowD291(x, z)) {
  const i = way350(x, z, e);
  if (i < 0) return e;
  const u = WY[0];
  if (e < 0) return u < 0 ? -Math.hypot(e, u) : e;
  if (u < 0) return u;
  const w = ledge350(DESERT291.ramps[i].x, WY[2], e, DESERT291.wadi.deep * (1 - WY[1]), LG)[0], v = w > 0 && u > w / 2 ? u - w : u;
  return Math.abs(v) < e ? v : e;
}
export function feet350(st = 1, d = 1.2) {
  const D = DESERT291, o = [];
  if (!X350 || !D.on) return o;
  for (const r of D.ramps) for (const s of [-1, 1]) {
    const w = r.w || D.ramp.w, len = r.len || D.ramp.len;
    for (let e = 1; e < len * 0.8; e += st) {
      const h = half350(r.x, w, len, s, e), x = r.x + s * (h - d);
      let z = (r.basin ? D.spring.z : wadiZ291(x)) + r.side * 4;
      for (let k = 0; k < 400 && hollowD291(x, z) < e; k++) z += r.side * 0.25;
      o.push([x, z, h - w / 2, D.wadi.deep * (1 - e / len)]);
    }
  }
  return o;
}
if (!DESERT291.on) SPRING302.on = false;
function poolD(x, z) {
  const S = DESERT291.spring, dx = x - S.x, dz = z - S.z, r = Math.hypot(dx, dz);
  if (r >= S.pool.r * 1.4) return 0;
  return S.pool.d * (1 - sstep(0, S.pool.r * poolK302(Math.atan2(dz, dx)), r));
}
export function rock291(x, z, pad = 3) {
  const D = DESERT291;
  if (!D.on || !(x > 180 || near321(x, z)) || !(z < -100 || near316(x, z)) || !Number.isFinite(x + z)) return false;
  if (mesaAt291(x, z, pad)) return true;
  if (!(z < -100)) return false;
  if (z > -250 && x > 270) return false;
  const e = hollowD291(x, z);
  if (e < pad) return true;
  return e < D.ramp.len + 4 && rampT291(x, z, e, pad) < 1;
}
if (!DESERT291.on) RIDGE373.on = false;
export function rimDes291(x, z, all = false, old = false) {
  const D = DESERT291;
  if (!D.on) return rimDes281(x, z);
  const W = WIDE281;
  if (!(x > W.north[0]) || !Number.isFinite(x + z)) return 0;
  if (OUT297.on && x > OUT297.x0) return 0;
  const R = W.rim, A = D.walk;
  const jx = R.jit * (0.5 + 0.5 * Math.sin(z * 0.047 + 0.3) * Math.sin(z * 0.013 + 1.9));
  const jz = R.jit * (0.5 + 0.5 * Math.sin(x * 0.051 + 2.2) * Math.sin(x * 0.017 + 0.5));
  const camp = CLIFF360.on && !old ? share360(x, z) : sstep(0, R.w * 0.5, W.west[0] - x) * sstep(0, 4, W.west[1] - z);
  const qa = (A.cut.x - 2 - jx) - x, qb = (A.cut.z - 2 - jz) - z, rr = A.cut.round;
  let qd = Math.min(qa, qb);
  if (qa < rr && qb < rr && qa > -30 && qb > -30) qd = rr - Math.hypot(rr - qa, rr - qb);
  const ds = (A.z0 - 2 - jz) - z - (SOUTH361.on && EDGE362.on && !old ? EDGE362.gone * (1 - sstep(EDGE362.x[0], EDGE362.x[1], x)) : 0);
  return rim287(x, z, OUT297.on && !all ? -1 : x - (A.x1 + 2 + jx), SOUTH361.on && !all && !old ? ds : Math.max(ds, qd), z - (A.z1 + 2 + jz), camp);
}
export function ridgeW291(x, z) {
  if (!OUT297.on || !DESERT291.on || !(x > DESERT291.walk.x1)) return 0;
  const v = (rimDes291(x, z, true) - rimDes291(x, z)) * gateK297(z);
  return Number.isFinite(v) ? v : 0;
}
export function blockH361(x, z) {
  const A = DESERT291.walk.cut;
  if (!SOUTH361.on || !DESERT291.on || x > A.x + 1 || z > A.z + 1) return 0;
  const v = rimDes291(x, z, true) - rimDes291(x, z);
  return Number.isFinite(v) ? v : 0;
}
export function desertOpen291(x, z, pad = 0) {
  const D = DESERT291;
  if (!D.on) return desertOpen281(x, z, pad);
  const W = WIDE281, A = D.walk;
  if (!Number.isFinite(x + z)) return false;
  if (OUT297.on && x > A.x1) return outerOpen297(x, z, pad);
  if (x > A.x1 + 1.5 + pad || z < (SOUTH361.on ? cornerZ361(x) : A.z0) - 1.5 - pad || z > A.z1 + 1.5 + pad) return false;
  if (!SOUTH361.on && x < A.cut.x - 1.5 - pad && z < A.cut.z - 1.5 - pad) return false;
  if (x < W.back[1] - 4 - pad) return x > W.x0 - 1 - pad && passKeep281(z) < 0.5;
  if (x < W.west[0] + 1.5 + pad && z < W.west[1] + 1.5 + pad) return false;
  return true;
}
export function desertBounds291(out, x, z) {
  const D = DESERT291;
  if (!D.on || !Number.isFinite(x + z)) return desertBounds281(out);
  const A = D.walk;
  out.minX = A.x0 - 3; out.maxX = A.x1; out.minZ = A.cut.z; out.maxZ = RIDGE373.on ? northZ373(x) : A.z1;
  if (SOUTH361.on) out.minZ = cornerZ361(x); else if (z < A.cut.z) { out.minX = A.cut.x; out.minZ = A.z0; } else if (x >= A.cut.x) out.minZ = A.z0;
  if (OUT297.on) outerBounds297(out, x, z);
  return out;
}
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
function ellK(x, z, cx, cz, rx, rz, soft = 0.25) {
  const dx = (x - cx) / rx, dz = (z - cz) / rz, d2 = dx * dx + dz * dz;
  if (!(d2 < 1.4)) return 0;
  const a = Math.atan2(dz, dx), w = 1 + 0.08 * Math.sin(a * 3 + cx) + 0.05 * Math.sin(a * 5 + cz);
  return 1 - sstep(w - soft, w, Math.sqrt(d2));
}
export function hum291(i, j, out = [0, 0, 0, 0]) {
  const H = DESERT291.feat.hum, r1 = hash2(i, j), r2 = hash2(i + 31, j - 17), r3 = hash2(i - 7, j + 53);
  if (r3 < 0.25) return null;
  out[0] = (i + 0.2 + 0.6 * r1) * H.cell; out[1] = (j + 0.2 + 0.6 * r2) * H.cell; out[2] = H.r[0] + (H.r[1] - H.r[0]) * r3; out[3] = H.h[0] + (H.h[1] - H.h[0]) * r1;
  return out;
}
const HM = [0, 0, 0, 0];
function humH(x, z) {
  const c = DESERT291.feat.hum.cell, i0 = Math.floor(x / c), j0 = Math.floor(z / c);
  let h = 0;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
    if (!hum291(i, j, HM)) continue;
    const d2 = ((x - HM[0]) * (x - HM[0]) + (z - HM[1]) * (z - HM[1])) / (HM[2] * HM[2]);
    if (d2 < 1) h = Math.max(h, HM[3] * (1 - d2) * (1 - d2));
  }
  return h;
}
function vn(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash2(i, j) * (1 - a) + hash2(i + 1, j) * a) * (1 - b) + (hash2(i, j + 1) * (1 - a) + hash2(i + 1, j + 1) * a) * b;
}
function swell291(x, z) {
  const S = DESERT291.salt, rho = Math.hypot(x - S.x, z - S.z), e = Math.hypot((x - S.x) / S.rx, (z - S.z) / S.rz);
  return (Math.sin(x * 0.041 + 1.3) * Math.sin(z * 0.049 - 0.115) + 0.55 * Math.sin((x * 0.6 + z * 0.8) * 0.03 + 2.1)) * (e > 1 ? sstep(3, 16, rho * (1 - 1 / e)) : 0);
}
function featA(x, z, T, B) {
  const F = DESERT291.feat, W = WIDE281.wind;
  let i, f;
  for (i = 0; i < F.flats.length; i++) {
    f = F.flats[i];
    if (Math.abs(x - f[0]) > f[2] * 1.2 || Math.abs(z - f[1]) > f[3] * 1.2) continue;
    const k = ellK(x, z, f[0], f[1], f[2], f[3], 0.55);
    if (k > 0) T = B + (T - B) * (1 - 0.92 * k);
  }
  for (i = 0; i < F.hums.length; i++) {
    f = F.hums[i];
    if (Math.abs(x - f[0]) > f[2] * 1.2 || Math.abs(z - f[1]) > f[3] * 1.2) continue;
    const k = ellK(x, z, f[0], f[1], f[2], f[3], 0.55);
    if (k > 0) T = B + (T - B) * (1 - 0.7 * k) + k * humH(x, z);
  }
  for (i = 0; i < F.barchans.length; i++) {
    f = F.barchans[i];
    const dx = x - f[0], dz = z - f[1];
    if (Math.abs(dx) > f[2] * 2.2 || Math.abs(dz) > f[2] * 2.2) continue;
    const kf = ellK(x, z, f[0] - 0.3 * f[2] * W[0], f[1] - 0.3 * f[2] * W[1], f[2] * 1.5, f[2] * 1.5, 0.6);
    if (!(kf > 0)) continue;
    const u = dx * W[0] + dz * W[1], q = (dz * W[0] - dx * W[1]) / f[3];
    let hb = 0;
    if (Math.abs(q) < 1) {
      const crest = f[4] * Math.pow(1 - q * q, 1.5), u0 = F.bend * f[2] * q * q;
      if (X292) {
        const ks = DESERT292.dune.stoss;
        if (u <= u0) { const t = (u0 - u) / f[2]; if (t < 1) hb = crest * ((1 - ks) * 0.5 * (1 + Math.cos(Math.PI * t)) + ks * (1 - t) * (1 - t)); } else hb = Math.max(0, crest - DESERT292.dune.slip * (u - u0));
      } else if (u <= u0) { const t = (u0 - u) / f[2]; if (t < 1) hb = crest * 0.5 * (1 + Math.cos(Math.PI * t)); } else hb = Math.max(0, crest - F.slip * (u - u0));
    }
    T = B + (T - B) * (1 - 0.85 * kf) + hb;
  }
  for (i = 0; i < F.stars.length; i++) {
    f = F.stars[i];
    const dx = x - f[0], dz = z - f[1], r = Math.hypot(dx, dz);
    if (!(r < f[2] * 2.2)) continue;
    const g = Math.exp(-(r / f[2]) * (r / f[2]) * 1.3), ridge = 1 - Math.abs(Math.sin(Math.atan2(dz, dx) * f[4] / 2 + f[5]));
    T = B + (T - B) * (1 - 0.85 * sstep(0.1, 0.6, g)) + f[3] * g * (1 - 0.42 * (1 - Math.pow(ridge, 0.7)) * sstep(0, f[2] * 0.35, r));
  }
  for (i = 0; i < F.seifs.length; i++) {
    f = F.seifs[i];
    const ax = f[2] - f[0], az = f[3] - f[1], L = Math.hypot(ax, az), t = ((x - f[0]) * ax + (z - f[1]) * az) / (L * L);
    if (t < -0.05 || t > 1.05) continue;
    const v = ((x - f[0]) * az - (z - f[1]) * ax) / L + 3.5 * Math.sin(t * L * 0.07 + f[0]);
    const av = Math.abs(v), wb = f[4] * 1.9;
    if (!(av < wb)) continue;
    const p = Math.max(0, 1 - av / f[4]), e = sstep(0, 0.12, t) * (1 - sstep(0.88, 1, t));
    T = B + (T - B) * (1 - 0.8 * e * sstep(0, 0.55, 1 - av / wb)) + f[5] * p * (0.6 + 0.4 * p) * e * (0.85 + 0.15 * Math.sin(t * L * 0.11 + 1));
  }
  for (i = 0; i < F.knolls.length; i++) {
    f = F.knolls[i];
    const d2 = ((x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1])) / (f[2] * f[2]);
    if (!(d2 < 1)) continue;
    const k0 = (1 - d2) * (1 - d2);
    let k = k0;
    if (f[4]) { const q = k0 * f[4], fl = Math.floor(q); k = (fl + sstep(0.3, 1, q - fl)) / f[4]; }
    T = B + (T - B) * (1 - 0.9 * sstep(0, 0.3, k0)) + f[3] * k;
  }
  for (i = 0; i < F.bowls.length; i++) {
    f = F.bowls[i];
    const d2 = ((x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1])) / (f[2] * f[2]);
    if (d2 < 5) T -= f[3] * Math.exp(-d2 * 1.6);
  }
  if (X292) {
    const Y = DESERT292.yardangs;
    for (i = 0; i < Y.length; i++) { if (Math.abs(x - Y[i][0]) > 40 || Math.abs(z - Y[i][1]) > 40) continue; yardang292(Y[i], x, z, W, YQ); T += YQ[0]; }
    const R = drifts292();
    for (i = 0; i < R.length; i++) { f = R[i]; if (Math.abs(x - f[0]) < f[2] * 5 && Math.abs(z - f[1]) < f[2] * 5) T += drift292(x, z, f[0], f[1], f[2], W); }
  }
  return T;
}
const YQ = [0, 0];
let DR292 = null;
export function drifts292() {
  if (DR292) return DR292;
  DR292 = [];
  if (X292) for (const s of DESERT291.spots) if (s.rocks) for (const [x, z, k] of scatter291(s, s.rocks, 1)) { const sc = s.rs[0] + (s.rs[1] - s.rs[0]) * k; if (sc >= DESERT292.rock.min) DR292.push([x, z, sc]); }
  return DR292;
}
const TQ = [0, 0];
function twinG(t, dx, dz) { const sd = Math.hypot(dx, dz), g = Math.exp(-(sd / t.r) * (sd / t.r)); return t.h * g * (1 + DESERT292.dune.arm * (1 - 2 * Math.sqrt(Math.sin(Math.atan2(dz, dx) * 1.5 + t.ph * 0.5) ** 2 + 0.03)) * sstep(0, t.r * 0.8, sd)); }
function twinCut292(t, dx, dz, G) {
  const C = DESERT292.dune.twin, W = WIDE281.wind, u = dx * W[0] + dz * W[1], v = dz * W[0] - dx * W[1];
  TQ[0] = G; TQ[1] = -4;
  const uB = C.lead + C.bend * v * v / t.r, wv = 1 - sstep(t.r, t.r * 1.45, Math.abs(v));
  if (!(u > uB) || !(wv > 0)) return TQ;
  const slip = DESERT292.dune.slip, Gb = twinG(t, uB * W[0] - v * W[1], uB * W[1] + v * W[0]), plane = Gb - slip * (u - uB), cut = Math.min(G, Math.max(plane, C.toe * G));
  TQ[0] = G + wv * (cut - G);
  TQ[1] = Math.min(u - uB, (plane - C.toe * G) / slip, (wv - 0.3) * 10);
  return TQ;
}
export function slipD292(x, z) {
  if (!X292 || !Number.isFinite(x + z)) return -4;
  const D = DESERT291, F = D.feat, W = WIDE281.wind, slip = DESERT292.dune.slip;
  let best = -4;
  for (let i = 0; i < F.barchans.length; i++) {
    const f = F.barchans[i], dx = x - f[0], dz = z - f[1];
    if (Math.abs(dx) > f[2] * 2.2 || Math.abs(dz) > f[2] * 2.2) continue;
    const u = dx * W[0] + dz * W[1], q = (dz * W[0] - dx * W[1]) / f[3];
    if (!(Math.abs(q) < 1)) continue;
    const crest = f[4] * Math.pow(1 - q * q, 1.5), u0 = F.bend * f[2] * q * q;
    const rest = Math.min(u0 + crest / slip - u, (1 - Math.abs(q)) * f[3]);
    best = Math.max(best, Math.min(u - u0, rest));
  }
  for (let i = 0; i < D.sea.twins.length; i++) {
    const t = D.sea.twins[i], dx = x - t.x, dz = z - t.z;
    if (Math.abs(dx) > t.r * 3 || Math.abs(dz) > t.r * 3) continue;
    best = Math.max(best, twinCut292(t, dx, dz, twinG(t, dx, dz))[1]);
  }
  return newK291(x, z) < 0.5 ? -4 : clamp(best, -4, 4);
}
export function panK291(x, z) {
  const D = DESERT291, F = D.feat;
  if (!D.on || !Number.isFinite(x + z)) return 0;
  let k = 0;
  for (let i = 0; i < F.flats.length; i++) { const f = F.flats[i]; if (f[4] === 0 && Math.abs(x - f[0]) < f[2] * 1.2 && Math.abs(z - f[1]) < f[3] * 1.2) k = Math.max(k, ellK(x, z, f[0], f[1], f[2], f[3])); }
  for (let i = 0; i < F.bowls.length; i++) { const f = F.bowls[i], d2 = ((x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1])) / (f[2] * f[2]); if (d2 < 1 && f[2] > 12) k = Math.max(k, 1 - sstep(0.12, 0.3, d2)); }
  return k * newK291(x, z);
}
const benchAt = (m, a) => { const k = benchK292(m, a); if (!(k > 0.5)) return 0; const w = benchW292(m, a, k); return FACE354.on && w < 2.4 ? 0 : w; };
function floorA(x, z, g0, d) {
  const D = DESERT291, W = WIDE281;
  const lift = Math.min(W.liftMax, Math.max(0, x - W.fade[0]) * W.lift);
  const S = D.sea;
  let dn = d + (S.k - 1) * sstep(S.from[0], S.from[1], x) * (d - lift);
  for (let i = 0; i < S.twins.length; i++) {
    const t = S.twins[i], sd = Math.hypot(x - t.x, z - t.z);
    if (!(sd < t.r * 3)) continue;
    const g = Math.exp(-(sd / t.r) * (sd / t.r)), arm = 1 + 0.22 * Math.sin(Math.atan2(z - t.z, x - t.x) * 3 + t.ph) * sstep(0, t.r * 0.8, sd);
    if (X292) { dn = lift + (dn - lift) * (1 - 0.85 * sstep(0.15, 0.7, g)) + twinCut292(t, x - t.x, z - t.z, twinG(t, x - t.x, z - t.z))[0]; continue; }
    dn = lift + (dn - lift) * (1 - 0.85 * sstep(0.15, 0.7, g)) + t.h * g * arm;
  }
  let T = g0 + dn, B = g0 + lift;
  const s = sstep(D.south.z[0], D.south.z[1], z);
  if (s > 0) { T += s * (lift + D.south.gb * g0 + D.south.dune * (d - lift) - T); B += s * (lift + D.south.gb * g0 - B); const sw = s * D.south.swell * swell291(x, z); T += sw; B += sw; }
  if (x > D.core.x1 || z < D.core.z0) T = featA(x, z, T, B);
  const south = z < -100 && x > 140;
  if (!south && !near316(x, z)) return T;
  const ks = south ? saltK291(x, z) : 0;
  if (ks > 0) {
    T += ks * (D.salt.level - T);
    const I = D.feat.isles;
    for (let i = 0; i < I.length; i++) { const f = I[i], d2 = ((x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1])) / (f[2] * f[2]); if (d2 < 1) T += f[3] * (1 - d2) * (1 - d2); }
  }
  const M = D.mesa;
  for (let i = 0; i < M.list.length; i++) {
    const m = M.list[i], dx = x - m.x, dz = z - m.z, foot = m.foot ?? M.foot;
    if (south === !!m.r316) continue;
    const G = D.feat.gully, far = Math.max(M.apron[1], G.len);
    if (Math.abs(dx) > m.rMax + far || Math.abs(dz) > m.rMax + far) continue;
    const u = Math.hypot(dx, dz) - outlineR(m, Math.atan2(dz, dx));
    if (u >= far) continue;
    if (X292 && u < 0) {
      const a = Math.atan2(dz, dx), ut = m.top ? mesaU291(m.top, x, z) : 1e9;
      if (ut >= DESERT292.mesa.bench.clear) {
        if (-u < benchAt(m, a)) return foot + m.h * benchL292(m, a) + 0.07 * Math.sin(x * 0.9 + 0.4) * Math.sin(z * 0.8 + 1.7);
      }
      T = foot + m.h + M.cap * Math.sin(x * 0.31 + 1.1) * Math.sin(z * 0.27 + 0.4) + topH292(m, dx, dz);
      if (ut < 0) T += m.top.h;
      if (m.r316) { const o = ut < 0 ? m.top : m; return T - crown316(x, z, o.x, o.z, o.r, o.h, (a, b) => -mesaU291(o, a, b)) * (ut < 0 || ut > 1.2 ? 1 : 0); }
      const N = DESERT292.mesa.notch, un = ut < 0 ? -ut : -u;
      if (!FACE354.on &&   !m.pillar && m.h >= N.minH && un < N.w && (ut < 0 || ut > N.w + 2.5) && benchK292(m, a) < 0.2 && vn(x / N.cell + m.x, z / N.cell + m.z) > N.on) T -= N.drop;
      if (!m.pillar && benchK292(m, a) < 0.2 && (ut < 0 || ut > N.w + 2.5)) {
        const H = DESERT292.mesa.heads, o = ut < 0 ? m.top : m, n = Math.max(4, Math.round(2 * Math.PI * o.r / H.cell)), b = ut < 0 ? Math.atan2(z - o.z, x - o.x) : a;
        T -= head301(H, (b / (2 * Math.PI) + 0.5) * n * H.cell, un, m.x * 0.37 + (ut < 0 ? 5.3 : 0), n) * (ut < 0 ? 1 : sstep(N.w + 2.5, N.w + 5, ut));
      }
      return T;
    }
    if (u >= 0) {
      if (u < M.apron[1]) T += (1 - sstep(M.apron[0], M.apron[1], u)) * (foot - T);
      if (X292) {
        T += talusAt292(m, dx, dz, u)[0];
        const N = DESERT292.mesa.notch;
        if (!FACE354.on && !m.pillar && m.h >= N.minH && u < N.w && TW[0] < N.screeMax && benchK292(m, Math.atan2(dz, dx)) < 0.2 && vn(x / N.cell + m.x, z / N.cell + m.z) < N.slab) T += N.drop;
      }
      if (!m.pillar && u > G.from && u < G.len) {
        const n = G.per + (i % 3), q = Math.atan2(dz, dx) * n / (2 * Math.PI) + i * 0.37, fr = q - Math.floor(q), ph = hash2(Math.floor(q) + n, i * 13);
        const arc = Math.abs(fr - 0.5) * 2 * Math.PI / n * (m.r + u), wv = G.w * (0.6 + 0.4 * sstep(G.from, G.len * 0.6, u));
        if (arc < wv && ph > 0.2) T -= G.d * (0.6 + 0.4 * ph) * (1 - arc / wv) * sstep(G.from, G.from + G.ease, u) * (1 - sstep(G.len * 0.6, G.len, u));
      }
      continue;
    }
    T = foot + m.h + M.cap * Math.sin(x * 0.31 + 1.1) * Math.sin(z * 0.27 + 0.4);
    if (m.top && mesaU291(m.top, x, z) < 0) T += m.top.h;
    return T;
  }
  if (!south) return T;
  const Wd = D.wadi;
  if (z < -240 && x > 170) {
    const e = hollowD291(x, z);
    if (e < Wd.rim[1]) {
      const F = wadiFloor291(Math.max(x, Wd.x0));
      if (X292) {
        if (!(e >= 0)) return F + bed292(x, z, e, BQ)[0] - poolD(x, z);
        T += (1 - sstep(Wd.rim[0], Wd.rim[1], e)) * (F + Wd.deep + (x > Wd.x0 ? rimUp292(x, z < wadiZ291(x) ? -1 : 1) : 0) - T);
        if (x > Wd.x0 + 4 && e < 11) {
          const W2 = DESERT292.wadi, sd = z < wadiZ291(x) ? -1 : 1, k = sstep(2, 7, notch292(x, sd)) * sstep(W2.env[0], W2.env[1], x) * (1 - sstep(W2.env[2], W2.env[3], x));
          if (k > 0) T -= k * head301(W2.heads, x, e, sd * 7.7 + 11);
        }
      } else {
        if (!(e >= 0)) return F - poolD(x, z);
        T += (1 - sstep(Wd.rim[0], Wd.rim[1], e)) * (F + Wd.deep - T);
      }
      if (X350) T = ground350(x, z, e, F, T);
      else {
        const t = rampT291(x, z, e);
        if (t < 1) T = F + (T - F) * t;
      }
    }
  }
  return T;
}
const TL = [0, 0], TW = [0, 0];
function talusAt292(m, dx, dz, u) {
  TL[0] = 0; TL[1] = 0;
  const a = Math.atan2(dz, dx);
  talus292(m, a, TW);
  if (!(TW[0] > 0)) return TL;
  let d = u;
  if ((!m.pillar || m.r316) && u < 16) {
    const st = Math.max(0.012, 0.55 / m.r);
    for (let q = -10; q <= 10; q++) { if (!q) continue; const b = a + q * st, r = outlineR(m, b); d = Math.min(d, Math.hypot(dx - r * Math.cos(b), dz - r * Math.sin(b))); }
  }
  if (d < TW[1]) { const k = Math.pow(1 - d / TW[1], DESERT292.mesa.talus.pow); TL[0] = TW[0] * k; TL[1] = sstep(0, 0.3, k) * sstep(0.35, 1.0, TW[0]); }
  return TL;
}
const LAT = { h: null, base: null, n: 0 };
function landA(x, z, base) {
  const rim = rimDes291(x, z), b = base(x, z);
  const v = floorA(x, z, (Number.isFinite(b) ? b : 0) - rim, duneH281(x, z)) + rim + ridgeW291(x, z) + blockH361(x, z);
  return Number.isFinite(v) ? (SOUTH361.on ? corner361(x, z, v) : v) : 0;
}
function node(i, j, base) {
  const L = DESERT291.lat, k = j * L.nx + i;
  let v = LAT.h[k];
  if (v !== v) { v = LAT.h[k] = landA(L.x0 + i * L.st, L.z0 + j * L.st, base); LAT.n++; }
  return v;
}
export function latH291(x, z, base) {
  const L = DESERT291.lat;
  if (LAT.base !== base || !LAT.h) { LAT.h = new Float64Array(L.nx * L.nz).fill(NaN); LAT.base = base; LAT.n = 0; }
  const fx = (x - L.x0) / L.st, fz = (z - L.z0) / L.st, i = Math.floor(fx), j = Math.floor(fz);
  if (!(i >= 0 && j >= 0 && i < L.nx - 1 && j < L.nz - 1)) return landA(x, z, base);
  const u = fx - i, v = fz - j, b = node(i + 1, j, base), c = node(i, j + 1, base);
  if (u + v <= 1) { const a = node(i, j, base); return a + u * (b - a) + v * (c - a); }
  const d = node(i + 1, j + 1, base);
  return d + (1 - u) * (c - d) + (1 - v) * (b - d);
}
const ZERO = () => 0;
function rockK321(x, z) {
  const M = DESERT291.mesa, far = Math.max(M.apron[1], 13); let k = 0;
  for (let i = M.list.length - 1; i >= 0; i--) { const m = M.list[i]; if (!m.r316) break; if (m.x < DESERT291.core.x1) k = Math.max(k, 1 - sstep(far, far + 4, Math.hypot(x - m.x, z - m.z) - m.rMax)); }
  return k;
}
export function newK291(x, z) {
  const D = DESERT291, C = D.core;
  if (!D.on) return 0;
  const dx = x - C.x1, dz = Math.max(z - C.z1, C.z0 - z);
  if (dx <= 0 && dz <= 0) return near321(x, z) ? rockK321(x, z) : 0;
  return sstep(0, D.blend, Math.hypot(Math.max(dx, 0), Math.max(dz, 0)));
}
export function far291(x, z) {
  const D = DESERT291, C = D.core;
  return D.on && (x >= C.x1 + D.blend || z >= C.z1 + D.blend || z <= C.z0 - D.blend);
}
export function duneH291(x, z, base = ZERO) {
  const d = duneH281(x, z);
  const D = DESERT291;
  if (!D.on) return d;
  const C = D.core;
  if ((x <= C.x1 && z >= C.z0 && z <= C.z1 && !near321(x, z)) || !(x > (SOUTH361.on && z < -40 ? 53.9 : WIDE281.x0)) || !Number.isFinite(x + z)) return d;
  const w = newK291(x, z);
  if (!(w > 0)) return d;
  const b = base(x, z), v = d + w * (latH291(x, z, base) - (Number.isFinite(b) ? b : 0) - d);
  return Number.isFinite(v) ? v : d;
}
export const latInfo291 = () => ({ nodes: LAT.n, of: DESERT291.lat.nx * DESERT291.lat.nz });
export function landK291(x, z, out) {
  const D = DESERT291;
  out[0] = 0; out[1] = 0; out[2] = 0; out[3] = 0;
  if (D.on && in360(x, z)) return land360(x, z, out);
  if (!D.on || !(x > 140 || near321(x, z)) || !Number.isFinite(x + z)) return out;
  const F = D.feat;
  for (let i = 0; i < F.flats.length; i++) {
    const f = F.flats[i];
    if (!f[4] || Math.abs(x - f[0]) > f[2] * 1.2 || Math.abs(z - f[1]) > f[3] * 1.2) continue;
    const k = ellK(x, z, f[0], f[1], f[2], f[3]);
    if (f[4] === 1) out[3] = Math.max(out[3], k * D.south.lag); else out[0] = Math.max(out[0], k);
  }
  for (let i = 0; i < F.knolls.length; i++) { const f = F.knolls[i], d2 = ((x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1])) / (f[2] * f[2]); if (d2 < 1) out[0] = Math.max(out[0], sstep(0.02, 0.3, (1 - d2) * (1 - d2))); }
  if (X292) {
    const Y = DESERT292.yardangs;
    for (let i = 0; i < Y.length; i++) { if (Math.abs(x - Y[i][0]) > 40 || Math.abs(z - Y[i][1]) > 40) continue; yardang292(Y[i], x, z, WIDE281.wind, YQ); out[0] = Math.max(out[0], YQ[1]); }
    if (out[0] > 0) { const R = drifts292(); let d = 0; for (let i = 0; i < R.length; i++) { const f = R[i]; if (Math.abs(x - f[0]) < f[2] * 5 && Math.abs(z - f[1]) < f[2] * 5) d += drift292(x, z, f[0], f[1], f[2], WIDE281.wind); } if (d > 0) out[0] *= 1 - sstep(0.04, 0.3, d); }
  }
  if (out[0] > 0 || out[3] > 0) { const w = newK291(x, z); out[0] *= w; out[3] *= w; }
  if (near316(x, z)) { const m = mesaAt291(x, z, 5); if (m) out[0] = Math.max(out[0], 1 - sstep(1.2, 3.6, mesaU291(m, x, z))); }
  if (!(z < -100)) return out;
  out[1] = saltK291(x, z);
  if (out[1] > 0) for (let i = 0; i < F.isles.length; i++) { const f = F.isles[i], d2 = ((x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1])) / (f[2] * f[2]); if (d2 < 1.3) { const k = 1 - sstep(0.5, 1.2, d2); out[1] *= 1 - k; out[3] = Math.max(out[3], k * D.south.lag); } }
  { const sw = sstep(D.south.z[0], D.south.z[1], z) * (1 - out[1]) * sstep(0.12, 0.42, 0.5 * (vn(x / 21, z / 21) - 0.5) - swell291(x, z)); if (sw > 0) out[3] = Math.max(out[3], sw * D.south.lag); }
  if (out[3] > 0 && SOUTH361.on) { const kb = cornerK361(x, z); if (kb > 0) out[3] *= 1 - kb; }
  const M = D.mesa.list;
  for (let i = 0; i < M.length; i++) {
    const m = M[i], dx = x - m.x, dz = z - m.z;
    if (Math.abs(dx) > m.rMax + 5 || Math.abs(dz) > m.rMax + 5) continue;
    out[0] = Math.max(out[0], 1 - sstep(1.6, 4.5, mesaU291(m, x, z)));
  }
  if (z < -240 && x > 170) {
    const e = hollowD291(x, z);
    if (e < D.ramp.len + 6) {
      let r = 1 - sstep(1.6, 4.2, Math.abs(e)), mouth = 0;
      if (X350) {
        if (way350(x, z, e) >= 0) {
          const u = WY[0], t = WY[1], W = D.wadi.deep * (1 - t), kw = sstep(CUT350.low[0], CUT350.low[1], W), room = WY[3];
          if (e < 0) { mouth = sstep(0, 3, -u); r = Math.min(r, 1 - sstep(1.6, 4.2, -line350(x, z, e))); }
          else if (u < 0) { out[0] *= sstep(0.88, 1, t); r = 0.92 * kw * (1 - sstep(0.3, 1.5, -u)); out[3] = Math.max(out[3], 0.5 * kw * sstep(0.8, 3, room) * (1 - sstep(0.5, Math.min(5.5, room + 0.3), -u))); }
          else r += ((1 - sstep(1.6, 4.2, Math.abs(line350(x, z, e)))) * kw - r) * (1 - sstep(6, 10, u));
        }
      } else if (e >= 0 && e < D.ramp.len + 2) {
        const tIn = rampT291(x, z, e), tNear = rampT291(x, z, e, 3.4);
        if (tIn < 1) r = Math.min(r, 0.15); else if (tNear < 1) r = Math.max(r, 1 - tNear);
      }
      out[0] = Math.max(out[0], r);
      if (e < 0) out[3] = mouth > 0 ? sstep(0.3 - 1.8 * mouth, 2 + 3.5 * mouth, -e + 3 * mouth * (vn(x / 2.7, z / 2.7) - 0.5)) : sstep(0.3, 2.0, -e);
      if (X292 && e < 0) { bed292(x, z, e, BQ); if (BQ[2] > 0) { out[0] = 1; out[3] = 0; } else out[3] = (out[3] + BQ[3] * (0.6 - out[3])) * (1 - 0.92 * BQ[1]); }
    }
    const S = D.spring;
    out[2] = (1 - sstep(S.pool.r * 0.7, S.r * 0.85, Math.hypot(x - S.x, z - S.z))) * (e < 0 ? 1 : 0.3);
  }
  return out;
}
export function wall292(x, z, h, out) {
  out[0] = 0; out[1] = 0; out[2] = -4; out[3] = -6; out[4] = x; out[5] = z;
  const D = DESERT291;
  if (!X292 || !Number.isFinite(x + z + h)) return out;
  if (D.on && in360(x, z)) return wall360(x, z, h, 4.2 + fan360(x, z), WIDE281.rim.h, out);
  out[2] = slipD292(x, z);
  if (!(x > 140 || near321(x, z)) || !(z < -100 || near316(x, z))) return out;
  const m = mesaAt291(x, z, 8);
  if (m) {
    const foot = m.foot ?? D.mesa.foot;
    const u = mesaU291(m, x, z), ut = m.top ? mesaU291(m.top, x, z) : 1e9, o = Math.abs(ut) < Math.abs(u) ? m.top : m; let f = o === m ? u : ut;
    if (FACE354.on && o === m && u < 0 && ut >= DESERT292.mesa.bench.clear) { const w = benchAt(m, Math.atan2(z - m.z, x - m.x)); if (w && Math.abs(u + w) < -u) f = u + w; }
    out[0] = clamp((h - foot) / m.h, 0, 1) + (ut < 0 ? clamp((h - foot - m.h) / m.top.h, 0, 1) : 0);
    if (FACE354.on && ut >= 0 && ut < 2.4 && u < -1.5) out[0] = 1.0001;
    if (AIR359.on && m.r316 && m.top) out[0] = 0.999 * clamp((h - foot) / (m.h + m.top.h), 0, 1);
    out[3] = clamp(-f, -6, 6);
    if (u > 0) out[1] = talusAt292(m, x - m.x, z - m.z, u)[1];
    if (Math.abs(f) < 5) { const e = 0.4, gx = (mesaU291(o, x + e, z) - mesaU291(o, x - e, z)) / (2 * e), gz = (mesaU291(o, x, z + e) - mesaU291(o, x, z - e)) / (2 * e), g2 = gx * gx + gz * gz; if (g2 > 0.2) { out[4] = x - f * gx / g2; out[5] = z - f * gz / g2; } }
    return out;
  }
  if (z < -240 && x > 170) {
    const e0 = hollowD291(x, z);
    if (e0 < 22) {
      out[0] = clamp((h - wadiFloor291(Math.max(x, D.wadi.x0))) / D.wadi.deep, 0, 1) * (1 - sstep(20, 22, e0)); out[3] = e0 < 8 ? clamp(e0, -6, 6) : 6 - 12 * sstep(8, 20, e0);
      if (Math.abs(e0) < 5) { const e = 0.4, gx = (hollowD291(x + e, z) - hollowD291(x - e, z)) / (2 * e), gz = (hollowD291(x, z + e) - hollowD291(x, z - e)) / (2 * e), g2 = gx * gx + gz * gz; if (g2 > 0.2) { out[4] = x - e0 * gx / g2; out[5] = z - e0 * gz / g2; } }
    }
    let far = X350 && e0 > 7 ? sstep(7, 9, e0) * (1 - sstep(20, 23, e0)) : 0;
    if (X350 && e0 < 30 && way350(x, z, e0) >= 0) {
      const u = WY[0], t = WY[1], s = WY[2], room = WY[3], W = D.wadi.deep * (1 - t), k = sstep(CUT350.low[0], CUT350.low[1], W) * (1 - sstep(6, 10, u)), f = line350(x, z, e0);
      far *= 1 - k;
      if (k > 0) {
        const lo = wadiFloor291(Math.max(x, D.wadi.x0)) + D.wadi.deep * t;
        if (e0 >= 0) out[0] = clamp(out[0] + (clamp((h - lo) / Math.max(1, W), 0, 1) - out[0]) * k, 0, 1);
        out[3] = clamp(out[3] + (clamp(f, -6, 6) - out[3]) * k, -6, 6);
        if (e0 >= 0 && u < 0) out[1] = Math.max(out[1], k * sstep(0.8, 3, room) * (1 - sstep(0.35, 1, -u / Math.min(5.5, room + 0.3))));
        if (k > 0.5) {
          out[4] = x; out[5] = z;
          if (Math.abs(f) < 5) { const e = 0.4, gx = (line350(x + e, z) - line350(x - e, z)) / (2 * e), gz = (line350(x, z + e) - line350(x, z - e)) / (2 * e), g2 = gx * gx + gz * gz; if (g2 > 0.2 && g2 < 6) { out[4] = x - f * gx / g2; out[5] = z - f * gz / g2; } }
        }
      }
    }
    if (far > 0) out[2] = Math.max(out[2], -4 + far);
  }
  return out;
}
export function zone291(x, z) {
  const D = DESERT291;
  if (!D.on || !(desertOpen291(x, z) || ridgeOpen373(x, z))) return '';
  if (z >= D.walk.cut.z) return x > (D.sea.from[0] + D.sea.from[1]) / 2 ? 'sea' : 'dune';
  if (mesaAt291(x, z)) return 'mesa';
  if (z < -240 && x > 170 && hollowD291(x, z) < 0) return Math.hypot(x - D.spring.x, z - D.spring.z) < D.spring.rMax + 1 ? 'spring' : 'wadi';
  return saltK291(x, z) > 0.5 ? 'salt' : 'plain';
}
const MK = [0, 0, 0, 0];
export function mat291(x, z) {
  landK291(x, z, MK);
  if (MK[0] > 0.5) return 'rock'; if (MK[1] > 0.5) return 'salt'; if (MK[2] > 0.5) return 'damp'; if (MK[3] > 0.35) return 'gravel';
  return panK291(x, z) > 0.5 || (x < DESERT291.core.x1 + 20 && panK281(x, z) > 0.5) ? 'pan' : 'sand';
}
export function scatter291(s, n, salt = 1, rMin = 0.25) {
  const o = [], h0 = s.at[0] * 0.731 + s.at[1] * 0.377 + salt * 17.3;
  for (let i = 0; i < n; i++) {
    const a = (i + hash2(h0, i)) * 6.283 / n + salt, d = (s.r || 6) * (rMin + (1 - rMin) * Math.sqrt(hash2(i + 3, h0)));
    o.push([s.at[0] + Math.cos(a) * d, s.at[1] + Math.sin(a) * d, hash2(h0 + 9, i * 3)]);
  }
  return o;
}
export const LIFE291 = { trees: [], bones: [], hares: [], circles: [] };
for (const s of DESERT291.spots) {
  if (s.trees) scatter291(s, s.trees, 2).forEach(([x, z, k], i) => LIFE291.trees.push([x, z, 0.85 + 0.4 * k, i]));
  if (s.bones) scatter291(s, s.bones, 3, 0.1).forEach(([x, z]) => LIFE291.bones.push([x, z]));
  if (s.hares) LIFE291.hares.push({ centre: s.at.slice(), radius: Math.max(6, (s.r || 6) * 0.8), count: s.hares });
  if (s.birds) LIFE291.circles.push([s.at[0], s.at[1], s.birds]);
  DESERT291.places.push({ id: s.id, name: s.name, at: s.at, text: s.text });
}
if (EDGE362.on) DESERT291.places.push(...EDGE362.places);
if (RIDGE373.on) DESERT291.places.push(RIDGE373.place);
if (WAY386.on) DESERT291.places.push(WAY386.place);
export function poi291() {
  const D = DESERT291, F = D.feat, o = [];
  const add = (id, kind, x, z, r = 0) => o.push({ id, kind, x, z, r });
  D.sea.twins.forEach((t) => add(t.id, 'top', t.x, t.z, 6));
  F.barchans.forEach((f, i) => add('barchan' + i, 'dune', f[0], f[1], f[3] * 0.6));
  F.stars.forEach((f, i) => add('star' + i, 'top', f[0], f[1], 6));
  F.seifs.forEach((f, i) => { const n = Math.ceil(Math.hypot(f[2] - f[0], f[3] - f[1]) / 30); for (let k = 0; k <= n; k++) add('seif' + i, 'dune', f[0] + (f[2] - f[0]) * k / n, f[1] + (f[3] - f[1]) * k / n, f[4] * 0.5); });
  F.flats.forEach((f, i) => add('flat' + i, 'floor', f[0], f[1], Math.min(f[2], f[3])));
  F.bowls.forEach((f, i) => add('bowl' + i, 'bowl', f[0], f[1], f[2] * 0.7));
  F.knolls.forEach((f, i) => add('knoll' + i, 'top', f[0], f[1], f[2] * 0.6));
  F.hums.forEach((f, i) => add('hum' + i, 'mounds', f[0], f[1], Math.min(f[2], f[3])));
  F.isles.forEach((f, i) => add('isle' + i, 'isle', f[0], f[1], f[2]));
  D.mesa.list.forEach((m) => add(m.id, 'mesa', m.x, m.z, m.r));
  add('spring', 'hollow', D.spring.x, D.spring.z, D.spring.r);
  D.rests.forEach((r) => add(r.id, 'rest', r.at[0], r.at[1], 0));
  D.spots.forEach((s) => add(s.id, 'spot', s.at[0], s.at[1], s.r || 6));
  D.deer.forEach((z, i) => add('deer' + i, 'animals', z.centre[0], z.centre[1], z.radius));
  if (X292) DESERT292.yardangs.forEach((y, i) => add('yardang' + i, 'rock', y[0], y[1], y[2] * 3));
  return o;
}
export function nearPoi291(x, z, P = poi291()) {
  let b = Infinity;
  for (let i = 0; i < P.length; i++) { const p = P[i], d = Math.hypot(x - p.x, z - p.z) - p.r; if (d < b) b = d; }
  if (z < -100) {
    const S = DESERT291.salt, rho = Math.hypot(x - S.x, z - S.z), dn = Math.hypot((x - S.x) / S.rx, (z - S.z) / S.rz);
    if (dn > 1e-6) b = Math.min(b, Math.abs(rho - rho / dn));
    if (z < -240) b = Math.min(b, Math.abs(hollowD291(x, z)));
  }
  return Math.max(0, b);
}
export const LANDMARKS291 = [
  { id: 'twinN', name: '双子の大砂丘（北）', x: 470, z: 40, kind: 0, w: 120, foot: 3.6, top: 21.5 },
  { id: 'twinS', name: '双子の大砂丘（南）', x: 560, z: -30, kind: 0, w: 106, foot: 3.6, top: 18.5 },
  { id: 'look', name: '見張り台地', x: 560, z: -210, kind: 1, w: 60, foot: 3.6, top: 25.6 },
  { id: 'spring', name: '泉のくぼ地', x: 220, z: -330, kind: 2, w: 64, foot: 3.2, top: 5.2 },
];
export const bearing291 = (cx, cz, x, z) => Math.atan2(z - cz, x - cx) / (2 * Math.PI) + 0.5;
export function beacon291(L, cx, cy, cz, out, near = 150, far = 215) {
  const d = Math.max(1, Math.hypot(L.x - cx, L.z - cz));
  out.az = bearing291(cx, cz, L.x, L.z);
  out.half = Math.atan2(L.w / 2, d) / (2 * Math.PI);
  const loom = 1 + 0.5 * sstep(far, 520, d);
  out.top = (L.top - cy) / d * loom; out.foot = (L.foot - cy) / d;
  out.k = sstep(near, far, d);
  out.d = d;
  return out;
}
