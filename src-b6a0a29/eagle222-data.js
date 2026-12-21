const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const EAGLE222 = {
  on: !(Q && Q.get('eagle222') === '0'),
  name: '大熊鷹',
  span: 9,
  hp: 2300,
  rageAt: 0.4,
  rage: { tell: 0.75, rec: 0.8, dmg: 1.15, speed: 1.2 },
  eyrie: [33.2, 121.6],
  arena: { x: 29.5, z: 111.8, r: 13 },
  strip: [21.5, 38.6, 107.2, 116.6],
  wakeR: 15,
  giveUp: { r: 46, t: 6 },
  keepHurt: 0.15,
  air: { cz: -2.5, r: 13, h: 12.5, minY: 15, speed: 13, climb: 7, ease: 2.2, clear: 3.2 },
  sortie: [2, 3],
  circleT: [2.0, 3.4],
  dive: { tell: 1.35, rageTell: 1.0, lock: 0.3, h: 10, back: 9, dur: 0.55, r: 2.3, dmg: 30, rec: 1.5, second: 0.9 },
  skim: { tell: 1.2, len: 15, h: 2.1, speed: 21, w: 2.1, dmg: 20, lock: 0.35 },
  buffet: { tell: 1.0, beats: [0.0, 0.42], dur: 0.8, r: 7.5, cone: 1.15, dmg: 10, rec: 1.1, push: 8 },
  beak: { tell: 0.8, reach: 4.2, dur: 0.3, r: 1.5, dmg: 24, rec: 1.5 },
  grab: { r: 4.2, cone: 0.9, tell: 0.5, rageTell: 0.38, lunge: 0.36, reach: 2.0, lift: 4.0, liftT: 1.5, hold: 2.6, mash: 3, rageMash: 4, dropDmg: 24, fallK: 2.2, fallMin: 3 },
  rest: { t: 4.6, ground: [2, 3] },
  land: { t: 1.3, r: [6.5, 9] },
  takeoff: { t: 1.1 },
  wingAt: 300, wingStep: 120, wingT: 8.5,
  staggerAt: 380, flinch: 1.0,
  mul: { head: 1, body: 0.85, wing: 0.95, tail: 0.7, leg: 0.8 },
  airReach: 2.6,
  choose: { close: 4.5, far: 9 },
  death: { drops: 2.2 },
  drop: { r: [1.8, 2.8], spread: 0.6 },
  bar: 48, camR: 34, lockR: 46,
  signs: {
    feathers: [[8.6, 99.5, 0.7], [-3.4, 87.2, 2.1], [16.4, 104.2, 4.0], [24.5, 114.9, 1.2]],
    carcass: [12.0, 115.5, 2.4],
    seeR: { feather: 4.2, carcass: 6 },
    shadow: { every: [38, 70], r: 75, first: 12 },
    lineT: 7,
  },
};
const Q223 = Q && Q.get('eagle223') === '0';
export const EAGLE223 = {
  on: !Q223,
  sky: { swing: 1.6, lensD: 6.5, lensY: 2.6, yawRate: 2.4, inCone: 0.32, letGo: 0.3, drop: 0.1, pull: 1.4, eagleNdc: 0.66, headNdc: 0.8, feetNdc: 0.9, maxTilt: 0.75, rise: 7, fall: 6, canopy: 2.6, crownY: [4.0, 17], crownNear: 9, every: 0.1 },
  arrow: { edge: 0.92, size: 0.72 },
  wing: { low: 16, tip: 4.6, pad: 0.6, look: 1.2, lookK: 0.26, back: 4.2, foldIn: 24, foldOut: 5, body: 2.0 },
  lane: { pads: [3.0, 1.2], op: 0.95, draw: 0.32, lift: 0.06 },
};
export function stallBearing223(a0, fa, bias) {
  const ok0 = Number.isFinite(a0), okF = Number.isFinite(fa);
  if (!ok0 && !okF) return 0;
  if (!ok0) return fa;
  if (!okF || !(bias > 0)) return a0;
  const e = Math.atan2(Math.sin(fa - a0), Math.cos(fa - a0));
  return a0 + Math.max(-bias, Math.min(bias, e));
}
export function skyPitch223(p0, pe, ph, pf, tanV, o) {
  if (!Number.isFinite(p0 + pe + ph + pf + tanV) || !(tanV > 0) || !o) return Number.isFinite(p0) ? p0 : 0;
  const need = pe - Math.atan(o.eagleNdc * tanV);
  const feetMax = pf + Math.atan(o.feetNdc * tanV), headMax = ph + Math.atan(o.headNdc * tanV);
  let p = need <= feetMax ? need : Math.min(need, Math.max(feetMax, headMax));
  p = Math.max(p0, Math.min(p0 + o.maxTilt, p, 1.2));
  return Number.isFinite(p) ? p : p0;
}
export const EAGLE_IDS = ['washiPlume', 'washiTalon', 'washiCrest'];
export const EAGLE_BLADE = 'oroshi';
export const hiddenEagle222 = (id) => !EAGLE222.on && (id === EAGLE_BLADE || EAGLE_IDS.includes(id));
export const EAGLE_ICONS = {
  washiPlume: '<svg viewBox="0 0 40 40"><path d="M8 36 Q10 22 22 10 Q30 3 35 4 Q35 12 28 20 Q18 30 8 36 Z" fill="#8a6a48" stroke="#2c2016" stroke-width="2"/><path d="M8 36 L33 6" stroke="#e8dcc4" stroke-width="1.4"/><path d="M14 28 L20 31 M18 23 L25 26 M22 18 L29 20 M26 13 L32 14" stroke="#3a2a1c" stroke-width="2.2"/></svg>',
  washiTalon: '<svg viewBox="0 0 40 40"><path d="M12 6 Q30 6 33 20 Q35 32 24 36 Q28 28 25 21 Q21 13 12 12 Z" fill="#1e1c1a" stroke="#000" stroke-width="2"/><path d="M14 9 Q27 10 30 20" stroke="#6a6662" stroke-width="1.3" fill="none"/><path d="M9 6 L14 4 L16 12 L10 13 Z" fill="#d8b44a" stroke="#4a3a12" stroke-width="1.2"/></svg>',
  washiCrest: '<svg viewBox="0 0 40 40"><path d="M10 34 Q12 20 18 8 Q19 18 23 12 Q22 22 28 16 Q26 28 32 30 Q20 30 10 34 Z" fill="#3a2a1e" stroke="#120c08" stroke-width="2"/><path d="M14 30 Q16 20 19 12 M19 30 Q21 22 23 16" fill="none" stroke="#8a6e52" stroke-width="1.1"/></svg>',
};
export const EAGLE_SOURCE = {
  washiPlume: '渓谷の入口の岩壁に巣くう大熊鷹を倒すと落とす。道に落ちた大きな羽からも拾える',
  washiTalon: '谷の入口の大熊鷹を倒すと落とす（翼を折ってから仕留めるともう一本）',
  washiCrest: '谷の入口の大熊鷹を倒すと落とす。はじめの一羽は必ず。以後は時々',
};
export function rollEagleDrops(first, opt = {}, rand = Math.random) {
  const out = first ? ['washiPlume', 'washiPlume', 'washiPlume', 'washiTalon', 'washiTalon', 'washiCrest'] : ['washiPlume', 'washiPlume', 'washiTalon'];
  if (!first && rand() < 0.5) out.push('washiPlume');
  if (!first && rand() < 0.35) out.push('washiCrest');
  if (opt && opt.broke) out.push('washiTalon');
  return out;
}
export function windReach222(charge, wind = { from: 0.5, extra: 1.6 }) {
  if (!wind || !Number.isFinite(charge) || !Number.isFinite(wind.from) || !Number.isFinite(wind.extra)) return 0;
  const c = Math.max(0, Math.min(1, charge));
  if (c <= wind.from) return 0;
  return Math.max(0, wind.extra * (c - wind.from) / Math.max(1e-3, 1 - wind.from));
}
export function windAirMul222(airborne, wind) {
  if (!airborne || !wind || !Number.isFinite(wind.air) || !(wind.air > 0)) return 1;
  return wind.air;
}
export function circlePoint222(cx, cz, r, a, out = { x: 0, z: 0 }) {
  const ok = Number.isFinite(cx + cz + r + a);
  out.x = ok ? cx + Math.sin(a) * r : 0; out.z = ok ? cz + Math.cos(a) * r : 0;
  return out;
}
export function divePoint222(x0, y0, z0, x1, y1, z1, u, out = { x: 0, y: 0, z: 0 }) {
  const t = Number.isFinite(u) ? Math.max(0, Math.min(1, u)) : 0, a = Math.sqrt(t), b = Math.pow(t, 1.6);
  out.x = x0 + (x1 - x0) * a; out.z = z0 + (z1 - z0) * a; out.y = y0 + (y1 - y0) * b;
  if (!Number.isFinite(out.x + out.y + out.z)) { out.x = x1; out.y = y1; out.z = z1; }
  return out;
}
export function lineClear222(x0, z0, x1, z1, cols, pad, hAt, maxY, step = 1) {
  const L = Math.hypot(x1 - x0, z1 - z0);
  if (!Number.isFinite(L)) return false;
  const n = Math.max(1, Math.ceil(L / step));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n;
    if (hAt) { const y = hAt(x, z); if (!Number.isFinite(y) || y > maxY) return false; }
    if (cols) for (let k = 0; k < cols.length; k++) {
      const c = cols[k];
      if (c.low) continue;
      const dx = x - c.x, dz = z - c.z, m = c.r + pad;
      if (dx * dx + dz * dz < m * m) return false;
    }
  }
  return true;
}
const sst = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const RIG222 = {
  body: [0, 0.31, -0.01], head: [0, 0.425, 0.0], shoulder: [0.068, 0.415, -0.02], wrist: [0.265, 0.415, -0.02],
  tail: [0, 0.255, -0.055], leg: [0.032, 0.215, 0.005],
  wingIn: [0.05, 0.105], wristIn: [0.235, 0.295], wingY: [0.17, 0.235], headY: [0.395, 0.445], headX: [0.06, 0.095],
  tailZ: [-0.025, -0.07], tailY: [0.25, 0.31], legX: [0.07, 0.095], legY: [0.2, 0.24],
};
export function skinWeights222(x, y, z, out = [0, 1, 0, 0, 0, 0]) {
  const R = RIG222;
  if (!Number.isFinite(x + y + z)) { out[0] = 0; out[1] = 1; out[2] = 0; out[3] = 0; out[4] = 0; out[5] = 0; return out; }
  const ax = Math.abs(x), side = x >= 0 ? 0 : 2;
  const wing = sst(R.wingIn[0], R.wingIn[1], ax) * sst(R.wingY[0], R.wingY[1], y);
  const wr = wing * sst(R.wristIn[0], R.wristIn[1], ax);
  const sh = wing - wr;
  const head = (1 - wing) * sst(R.headY[0], R.headY[1], y) * (1 - sst(R.headX[0], R.headX[1], ax));
  const legW = (1 - wing) * (1 - head) * (1 - sst(R.legX[0], R.legX[1], ax)) * (1 - sst(R.legY[0], R.legY[1], y)) * (z > -0.05 || y < 0.03 ? 1 : 0);
  const tail = (1 - wing) * (1 - head) * (1 - legW) * sst(R.tailZ[0], R.tailZ[1], z) * (1 - sst(R.tailY[0], R.tailY[1], y));
  const body = Math.max(0, 1 - wing - head - legW - tail);
  const c = [[0, body], [1, head], [2 + side, sh], [3 + side, wr], [6, tail], [7 + (x >= 0 ? 0 : 1), legW]];
  c.sort((a, b) => b[1] - a[1]);
  const s = c[0][1] + c[1][1] + c[2][1] || 1;
  out[0] = c[0][0]; out[1] = c[0][1] / s; out[2] = c[1][0]; out[3] = c[1][1] / s; out[4] = c[2][0]; out[5] = c[2][1] / s;
  return out;
}
export const HINT222 = {
  peddler: {
    before: ['谷の入口の岩壁のてっぺんに、大熊鷹が巣をかけとる。鹿をつかんで飛ぶのを見たよ',
      '空から影が落ちてきて、甲高い声がしたら上を見な。翼をたたんで落ちてくる。影の真ん中から離れるんだ',
      '低く飛んできたら横へ。地面に降りて翼を振り上げたら風で飛ばされる。降りて息をついてる時が斬りどきさ'],
    after: ['あの大熊鷹を落としたって？ 風切羽で打った鉈は、風ごと斬るらしいね'],
  },
  ferryman: {
    before: ['上流の崖の上に、翼を広げりゃ舟より長い鷹がおる。翼を斬って地に落とせば、もう飛べんようになる'],
    after: ['谷の空が静かになった。あの鷹をやったのはおぬしか'],
  },
};
