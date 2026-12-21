import { valleyDepth, valleyGrid, valleyShore } from './valley-data.js';
const Q253 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const RIVER253 = {
  on: !/[?&]river253=0\b/.test(Q253) && !/[?&]boat248=0\b/.test(Q253),
  put: { land: [-18.6, 148.6], water: [-30, 146.6], want: 0.11 },
  out: { land: [-7.2, 247.2], water: [3.5, 246.4], want: 0.11 },
  eddy: { r: 10, k: 0.9, slow: 0.6, out: 3.5 },
  box: { x0: -64, x1: 16, z0: 118, z1: 257 },
  bar: { z0: 251.5, z1: 255.5 },
  flow: { riffle: 1.9, pool: 0.6, calm: [0.2, 0.8], bank: 2.5, bankMin: 0.35, end: [124, 140], endMin: 0.3, toward: 0.6, carry: 0.3 },
  up: { pool: 0.45, riffle: 0.1, at: [0.7, 1.4] },
  riffle: [0.95, 1.5], roll: 0.05,
  yaw: { k: 0.55, cap: 0.5 },
  chutes: [
    { id: 'lip', x: -13.2, z: 159.4, r: 6, drop: 0.2 },
    { id: 'tail', x: 4.6, z: 175.2, r: 5, drop: 0.24 },
  ],
  chute: { from: 0.5, t: 0.6, pitch: 0.13, cam: 0.3, every: 1.5 },
  spray: { every: 0.09, from: 0.4 },
  back: { far: 70, every: 2 },
  refuse: { t: 1.2, v: 0.2, flow: 0.9 },
  see: 14, mark: 'river253:canoe', markOut: 'river253:out', seeOut: 16,
  finds: {
    rook: { bit: 1, x: -43.4, z: 138.5, see: 15, flush: 11, back: 40, mark: 'river253:rook',
      birds: [[-45.7, 136.4, 2.4], [-43.3, 138.6, -0.6], [-41.0, 140.5, 1.0]],
      text: ['青鷺の溜まり場', '崖下の岸に鷺が集まっている　舟を流すと逃げない'] },
    snag: { bit: 2, x: 9.4, z: 214.2, yaw: 0.6, r: 0.42, reach: 1.9, items: ['crabShell', 'hareFur', 'ore'], mark: 'river253:snag',
      prompt: '<kbd>F</kbd> 立ち枯れの筌を外す', took: ['川の立ち枯れに古い筌が結んであった', '沢蟹の甲殻が入っていた'], swim: ['立ち枯れに筌が結んである', '泳ぎながらでは外せない　舟から'] },
    rock: { bit: 4, x: -57.9, z: 125.6, yaw: 2.4, r: 0.95, reach: 2.4, items: ['ore', 'crabShell', 'hareFur'], mark: 'river253:rock',
      prompt: '<kbd>F</kbd> 岩の上の包みを取る', took: ['川の終わりの岩に包みが挟まっていた', '流れ着いた蒼鉄鉱が包んであった'], swim: ['岩の上に包みが挟まっている', '泳ぎながらでは取れない　舟から'] },
  },
  text: {
    teach: ['川の丸木舟　流れに乗って渓谷を下る', '瀬は流れが速い　上りは淵の静かな所だけ　F で岸に降りる'],
    refuse: ['瀬の流れが強すぎて上れない', '静かな淵まで流されてから漕ぐ'],
    out: ['舟の上げ場', '砂利浜に寄せて F で降りる　この先は浅すぎる'],
    bar: ['砂利が浅すぎて進めない', '上げ場の浜に寄せて F で降りる'],
  },
  n: { boards: 0, strokes: 0, grounds: 0, bumps: 0, exits: 0, exitGround: 0, exitSwim: 0, thrown: 0, nan: 0, trap: 0, spared: 0, loads: 0, home: 0 },
  n9: { stows: 0, unstows: 0, drips: 0, rings: 0, cleared: 0, drifted: 0, push: 0, wake: 0 },
  r: { runs: 0, riffles: 0, chutes: 0, refused: 0, finds: 0, flushed: 0, back: 0, sprays: 0, outs: 0, nan: 0 },
};
export function riverDepth253(x, z) {
  const B = RIVER253.box;
  if (!Number.isFinite(x + z) || x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return 0;
  const d = valleyDepth(x, z);
  if (!(d > 0)) return 0;
  const k = 1 - sstep(RIVER253.bar.z0, RIVER253.bar.z1, z);
  return d * k;
}
export function upCut253(v) {
  const U = RIVER253.up;
  return U.pool + (U.riffle - U.pool) * sstep(U.at[0], U.at[1], fin(v, 0));
}
export function strokeCut253(v, cos) {
  const c = clamp(fin(cos, 0), -1, 1);
  return c >= 0 ? 1 : 1 - (1 - upCut253(v)) * -c;
}
export function flowSpeed253(depth, edge, z) {
  const F = RIVER253.flow;
  const calm = sstep(F.calm[0], F.calm[1], fin(depth, 0));
  let v = F.riffle + (F.pool - F.riffle) * calm;
  v *= F.bankMin + (1 - F.bankMin) * sstep(0, F.bank, fin(edge, 0));
  v *= F.endMin + (1 - F.endMin) * sstep(F.end[0], F.end[1], fin(z, 999));
  return Number.isFinite(v) ? Math.max(0, v) : 0;
}
function gridDir(x, z, out) {
  const g = valleyGrid();
  const fx = clamp((x - g.x0) / g.step, 0, g.nx - 1.001), fz = clamp((z - g.z0) / g.step, 0, g.nz - 1.001);
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * g.nx + i, F = g.flow;
  const w00 = (1 - u) * (1 - v), w10 = u * (1 - v), w01 = (1 - u) * v, w11 = u * v;
  const dx = F[k * 2] * w00 + F[(k + 1) * 2] * w10 + F[(k + g.nx) * 2] * w01 + F[(k + g.nx + 1) * 2] * w11;
  const dz = F[k * 2 + 1] * w00 + F[(k + 1) * 2 + 1] * w10 + F[(k + g.nx) * 2 + 1] * w01 + F[(k + g.nx + 1) * 2 + 1] * w11;
  const l = Math.hypot(dx, dz);
  if (!(l > 1e-6) || !Number.isFinite(l)) return false;
  out.x = dx / l; out.z = dz / l;
  return true;
}
export const EDDY253 = (() => {
  const O = RIVER253.out, dx = O.water[0] - O.land[0], dz = O.water[1] - O.land[1], l = Math.hypot(dx, dz) || 1;
  return { x: O.land[0] + (dx / l) * (RIVER253.eddy.out + 3), z: O.land[1] + (dz / l) * (RIVER253.eddy.out + 3), lx: O.land[0], lz: O.land[1] };
})();
const DIR = { x: 0, z: 1 }, ACROSS = [-7, -4.5, -2.5, 2.5, 4.5, 7];
export function riverFlow253(x, z, out) {
  out.x = 0; out.z = 0; out.v = 0; out.k = 0; out.up = 1; out.yaw = 0; out.rough = 0; out.carry = 0;
  const d = riverDepth253(x, z);
  if (!(d > 0.02) || !gridDir(x, z, DIR)) return false;
  const edge = -fin(valleyShore(x, z), 0);
  let dm = valleyDepth(x, z);
  for (let i = 0; i < ACROSS.length; i++) { const s = ACROSS[i], v = valleyDepth(x + DIR.z * s, z - DIR.x * s); if (v > dm) dm = v; }
  let v = flowSpeed253(dm, edge, z), dx = DIR.x, dz = DIR.z;
  const dHere = valleyDepth(x, z), shal = dm > 0.05 ? clamp(1 - dHere / dm, 0, 1) : 0;
  if (shal > 0.05) {
    const dL = valleyDepth(x + DIR.z * 1.5, z - DIR.x * 1.5), dR = valleyDepth(x - DIR.z * 1.5, z + DIR.x * 1.5), sg = dL >= dR ? 1 : -1;
    const k = RIVER253.flow.toward * shal;
    dx += DIR.z * sg * k; dz -= DIR.x * sg * k;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
  }
  const E = RIVER253.eddy, ex = x - EDDY253.x, ez = z - EDDY253.z, er = Math.hypot(ex, ez);
  if (er < E.r) {
    const e = sstep(E.r, E.r * 0.35, er), bx = EDDY253.lx - x, bz = EDDY253.lz - z, bl = Math.hypot(bx, bz) || 1;
    dx = dx * (1 - E.k * e) + (bx / bl) * E.k * e; dz = dz * (1 - E.k * e) + (bz / bl) * E.k * e;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l; dz /= l;
    v *= 1 - E.slow * e;
  }
  if (!Number.isFinite(v + dx + dz)) return false;
  out.v = v; out.x = dx * v; out.z = dz * v;
  out.k = sstep(RIVER253.riffle[0], RIVER253.riffle[1], v);
  out.up = upCut253(v);
  out.yaw = Math.min(RIVER253.yaw.k * v, RIVER253.yaw.cap);
  out.rough = out.k;
  out.carry = RIVER253.flow.carry;
  return true;
}
export function chuteCross253(c, x0, z0, x1, z1, fdx, fdz, dt) {
  if (!c || !Number.isFinite(x0 + z0 + x1 + z1 + fdx + fdz) || !(dt > 0)) return 0;
  const l = Math.hypot(fdx, fdz);
  if (!(l > 1e-6)) return 0;
  const ux = fdx / l, uz = fdz / l;
  const s0 = (x0 - c.x) * ux + (z0 - c.z) * uz, s1 = (x1 - c.x) * ux + (z1 - c.z) * uz;
  if (!(s0 < 0 && s1 >= 0)) return 0;
  const lat = Math.abs((x1 - c.x) * uz - (z1 - c.z) * ux);
  if (lat > c.r) return 0;
  return (s1 - s0) / dt;
}
export function chuteDip253(u, drop) {
  const t = clamp(fin(u, 1), 0, 1);
  if (t >= 1) return 0;
  const k = t < 0.3 ? sstep(0, 0.3, t) : 1 - sstep(0.3, 1, t);
  return k > 0 ? -fin(drop, 0) * k : 0;
}
export function backOk253(aboard, dHunterBoat, dHunterHome, seenBoat, seenHome, dBoatHome) {
  if (aboard || seenBoat || seenHome) return false;
  const F = RIVER253.back.far;
  return dHunterBoat > F && dHunterHome > F && dBoatHome > 3;
}
export function cleanRiver253(src) {
  if (src === null || typeof src !== 'object' || Array.isArray(src)) return null;
  const x = Number(src.x), z = Number(src.z);
  let yaw = Number(src.yaw);
  const out = {};
  if (Number.isFinite(x) && Number.isFinite(z) && Math.abs(x) <= 500 && Math.abs(z) <= 500) {
    if (!Number.isFinite(yaw)) yaw = 0;
    out.x = Math.round(x * 100) / 100; out.z = Math.round(z * 100) / 100; out.yaw = Math.round(wrap(yaw) * 1000) / 1000;
  }
  if (src.t) out.t = 1;
  const f = Math.floor(Number(src.f));
  if (Number.isFinite(f) && f > 0) out.f = f & 255;
  return 'x' in out || out.t || out.f ? out : null;
}
export const RIVER253_MARKS = {
  'river253:canoe': { page: '', place: true, seal: '舟', tag: '丸木舟', sub: '川を下る舟', label: '川の丸木舟',
    text: '渓谷の西の淵の岸に上げてあった丸木舟。流れに乗れば浅瀬を越えて崖下の流れを下り、淵の手前の砂利浜まで行ける。瀬では上りに漕げない。' },
  'river253:out': { page: '', place: true, seal: '浜', tag: '上げ場', sub: '舟を上げる浜', label: '川の舟の上げ場',
    text: '崖下の流れが砂利の浅瀬に変わる手前の浜。網干し台が立っている。ここで舟を降りて淵へ歩く。' },
  'river253:rook': { page: '', place: true, seal: '鷺', tag: '鷺の溜まり場', sub: '水の上から見る', label: '青鷺の溜まり場',
    text: '西の淵の崖下、細い岸に青鷺が集まっている。歩いて近づくと飛び立つが、流れる舟には気を許す。' },
  'river253:snag': { page: '', place: true, seal: '筌', tag: '川の立ち枯れ', sub: '舟から外す', label: '川の立ち枯れ',
    text: '崖下の流れの真ん中に立つ白い立ち枯れ。古い筌が結んであった。' },
  'river253:rock': { page: '', place: true, seal: '岩', tag: '川の終わりの岩', sub: '舟から取る', label: '川の終わりの岩',
    text: '西の淵の行き止まり、深みに立つ岩。上に流れ着いた包みが挟まっていた。' },
};
