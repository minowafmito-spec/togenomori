const Q260 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const OIKAKU260 = {
  on: !/[?&]oikaku260=0\b/.test(Q260),
  file: 'oikaku260',
  bladeFile: 'oikaku260w',
  blade: 'oikaku',
  item: 'oikakuAntler260',
  req: 'oikaku260',
  graze: [-7, 213, 5],
  hpShare: 0.8, startle: 18, startleRun: 26, see: 34,
  tell: 1.0, headMax: 0.85,
  blood: { every: 3, life: 150, n: 96, size: [0.32, 0.52] },
  chase: { behind: 30, gain: 25, max: 2, burst: 2.2, press: 45, pressK: 1.7 },
  arriveR: 12,
  spent: { tell: 1.3, rec: 1.3 },
  bed: { t: 20, heal: 0.25, wakeR: 9, refleeN: 1 },
  leave: { t: 120, far: 70 },
  repeat: 2,
  arriveDy: 3,
  rockfall: { rocks: [[10.3, 230.8, 1.0], [11.9, 231.2, 1.1], [13.4, 230.4, 1.0]], top: 3.2 },
  moor: [5.0, 204.5, 0.6],
};
export const DENS260 = {
  bar: {
    name: '対岸の砂利州', means: 'boat', at: [12.4, 222.5], face: 0.1, pace: 4.2, swim: 0.8, arriveR: 7,
    path: [[1.5, 212], [4, 204], [7.5, 207], [9.6, 216], [12.4, 222.5]],
    how: '対岸の砂利州は深みの向こう、崖の下だ。河原につないだ舟で渡れ。馬は深みに入らんし、川下の口は崖崩れで塞がっとる。',
  },
  ledge: {
    name: '高台の岩棚', means: 'rope', at: [18.2, 213.5], face: -1.4, pace: 2.6,
    path: [[-5, 226], [-3, 241], [2, 252], [14, 257], [20, 250], [19.5, 236], [18.2, 222], [18.2, 213.5]],
    how: '高台の岩棚へは鹿道で大回りする。川べりから鉤縄を岩棚の縁に掛ければ一息だ。馬では登れん。',
  },
  sasa: {
    name: '谷の入口の笹藪', means: 'horse', at: [-9, 116], face: 3.0, pace: 5.4,
    path: [[-7, 200], [-6, 178], [-2, 167], [3, 156], [5, 136], [-3, 122], [-9, 116]],
    how: '谷の入口の笹藪へは長い道だ。馬で駆ければ先に着ける。',
  },
};
export const DEN_IDS260 = Object.keys(DENS260);
export const MEANS260 = { boat: '舟', rope: '鉤縄', horse: '馬' };
export const OIKAKU261 = {
  on: OIKAKU260.on && !/[?&]oikaku261=0\b/.test(Q260),
  top: 7.0,
  away: -0.2, homeR: 10,
  tell: 1.3, call: 1.45, firstBlood: 2.2,
  race: { z0: 176, z1: 249, x0: 1.5, deep: 0.55, full: 0.8, west: 2.3, down: 1.0, ramp: 4, spray: 0.3, sayEvery: 25 },
  lens: { near: 34, hold: 1.3, rate: 4, ease: 10, ndcX: 0.78, ndcY: 0.72, pitch: 0.22, low: -0.12, letGo: 0.3 },
  blood: { size: [0.55, 0.85], dry: 0.04, lift: 0.05 },
  bar: {
    ford: 0.6,
    path: [[2.1, 217.2], [4.6, 218.6], [9.6, 220.6], [11.6, 221.8], [12.4, 222.5]],
    how: '対岸の砂利州は崖下の早瀬の向こうだ。早瀬は泳いでも歩いても押し戻される。河原につないだ舟で渡れ。馬は深みに入らんし、川下の口は崖崩れで塞がっとる。',
    mark: '崖下の早瀬の向こう、高台の崖の下の砂利州。泳いでは渡れん。舟で渡れば先に着ける。',
  },
  sasa: {
    pace: 4.8,
    path: [[-7, 200], [-14, 190], [-16, 178], [-15, 168], [-9, 160], [-2, 150], [8, 144], [9, 134], [2, 124], [-9, 116]],
  },
  rockfall: { top: 4.4, r: 1.15 },
  burstEndsAhead: true,
  hold: 0.92,
};
export function raceK261(x, z, dp) {
  const R = OIKAKU261.race;
  if (!Number.isFinite(x + z + dp) || z <= R.z0 || z >= R.z1 || x <= R.x0 || dp <= R.deep) return 0;
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  return sm(R.deep, R.full, dp) * sm(R.z0, R.z0 + R.ramp, z) * sm(R.z1, R.z1 - R.ramp, z);
}
export function fleeSpeed261(pace, mul, ramp, inFord, ford) {
  let v = fin(pace) * fin(mul, 1) * fin(ramp, 1);
  if (v > OIKAKU261.top) v = OIKAKU261.top;
  if (inFord && ford > 0 && v > ford) v = ford;
  return v > 0 ? v : 0;
}
if (OIKAKU261.on) {
  DENS260.bar.path = OIKAKU261.bar.path.map((p) => p.slice());
  DENS260.bar.ford = OIKAKU261.bar.ford;
  DENS260.bar.how = OIKAKU261.bar.how;
  DENS260.sasa.path = OIKAKU261.sasa.path.map((p) => p.slice());
  DENS260.sasa.pace = OIKAKU261.sasa.pace;
}
export const OIKAKU262 = {
  on: OIKAKU261.on && !/[?&]oikaku262=0\b/.test(Q260),
  sasa: { path: [[-11.5, 203], [-14.5, 192], [-16, 178], [-15, 168], [-9, 160], [-2, 150], [8, 144], [9, 134], [2, 124], [-9, 116]] },
  bar: { zone: [10.4, 212, 16, 240], dy: 2.2, lift: 2.4, hemi: 0.45, ease: 1.2, pitch: 0.36, high: 0.6, arc: [-2.3, 0.6], turn: 9 },
  water: { z: [184, 190, 241, 247], x0: 3.0, deep: [0.4, 0.8], v: 1.9, white: 0.9, u: [0.06, 0.998], c: [8, 215], pale: [0.3, 0.34, 0.33], paleK: 0.2 },
  spray: { every: 0.1, n: 5, near: 26 },
  sayK: 0.12,
  sound: { stride: 0.95, far: 48, splash: 0.42, breath: 2.3, bed: 1.7, quiet: /Tell$|^(charge|sweep|stomp|bellow|roar|rearTell)$/ },
  lens: { up: 0.62, ndcLow: -0.78, lean: 0.7, ease: 7 },
};
if (OIKAKU262.on) DENS260.sasa.path = OIKAKU262.sasa.path.map((p) => p.slice());
export function raceWater262(x, z, dp) {
  const W = OIKAKU262.water;
  if (!OIKAKU262.on || !Number.isFinite(x + z + dp) || x <= W.x0 || z <= W.z[0] || z >= W.z[3]) return 0;
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const k = sm(W.deep[0], W.deep[1], dp) * sm(W.z[0], W.z[1], z) * (1 - sm(W.z[2], W.z[3], z)) * sm(W.x0, W.x0 + 1.5, x);
  return Number.isFinite(k) ? k : 0;
}
export const OIKAKU263 = {
  on: OIKAKU262.on && !/[?&]oikaku263=0\b/.test(Q260),
  sasa: {
    c: [-8.5, 121], r: [11.5, 13], feather: 1.8, path: 2.4, clear: 2.4, foot: 0.4, arriveR: 7,
    vale: [[9, 97], [7, 108], [5, 118], [3.5, 130], [2.5, 142]],
    n: 170, s: [1.45, 2.05], yS: [1.05, 1.35], card: 22, seed: 26301,
    say: ['深い笹藪に足を取られる', '徒歩では笹をかき分けるしかない。馬なら駆け抜けられる'], sayEvery: 40, rustle: 0.55,
  },
  crest: { z: [194, 201, 208, 216, 224, 232], per: 4, gap: 1.6, len: [2.6, 4.2], h: 0.3, w: 0.7, drift: 0.55, minDeep: 0.6 },
  bar: { pitch: 0.2, high: 0.3, arc: [-2.3, -0.4], ford: 0.5 },
};
const segDist263 = (L, x, z) => {
  let best = Infinity;
  for (let i = 1; i < L.length; i++) {
    const ax = L[i - 1][0], az = L[i - 1][1], ex = L[i][0] - ax, ez = L[i][1] - az, l2 = ex * ex + ez * ez;
    const t = l2 > 0 ? clamp(((x - ax) * ex + (z - az) * ez) / l2, 0, 1) : 0;
    const d = Math.hypot(x - ax - ex * t, z - az - ez * t);
    if (d < best) best = d;
  }
  return best;
};
export function sasaK263(x, z, on = OIKAKU263.on) {
  const S = OIKAKU263.sasa;
  if (!on || !Number.isFinite(x + z)) return 0;
  const ex = (x - S.c[0]) / S.r[0], ez = (z - S.c[1]) / S.r[1], e = Math.sqrt(ex * ex + ez * ez);
  if (!(e < 1)) return 0;
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const inM = (1 - e) * Math.min(S.r[0], S.r[1]);
  const pd = segDist263(S.vale, x, z), bd = Math.hypot(x - DENS260.sasa.at[0], z - DENS260.sasa.at[1]);
  const k = sm(0, S.feather, inM) * sm(S.path, S.path + S.feather, pd) * sm(S.clear, S.clear + 1.2, bd);
  return Number.isFinite(k) ? k : 0;
}
export const footK263 = (k) => { const v = 1 - (1 - OIKAKU263.sasa.foot) * clamp(fin(k), 0, 1); return v > 0 ? v : 1; };
if (OIKAKU263.on) {
  DENS260.sasa.arriveR = OIKAKU263.sasa.arriveR;
  OIKAKU262.bar.pitch = OIKAKU263.bar.pitch;
  OIKAKU262.bar.high = OIKAKU263.bar.high;
}
export function onBar262(x, z, y, g) {
  const Z = OIKAKU262.bar.zone;
  if (!OIKAKU262.on || !Number.isFinite(x + z + y + g)) return false;
  return x > Z[0] && x < Z[2] && z > Z[1] && z < Z[3] && Math.abs(y - g) < OIKAKU262.bar.dy;
}
export function pathLen260(path) {
  if (!Array.isArray(path)) return 0;
  let s = 0;
  for (let i = 1; i < path.length; i++) s += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  return s;
}
export function pathAt260(x0, z0, pts, s, out = { x: 0, z: 0, dx: 0, dz: 1, end: false }) {
  let ax = fin(x0), az = fin(z0), u = Math.max(0, fin(s));
  for (let i = 0; i < pts.length; i++) {
    const bx = pts[i][0], bz = pts[i][1], l = Math.hypot(bx - ax, bz - az);
    if (u <= l || i === pts.length - 1) {
      const k = l > 1e-6 ? clamp(u / l, 0, 1) : 1;
      out.x = ax + (bx - ax) * k; out.z = az + (bz - az) * k;
      if (l > 1e-6) { out.dx = (bx - ax) / l; out.dz = (bz - az) / l; }
      out.end = i === pts.length - 1 && u >= l;
      return out;
    }
    u -= l; ax = bx; az = bz;
  }
  out.x = ax; out.z = az; out.end = true;
  return out;
}
export function routeLen260(x0, z0, pts) {
  if (!Array.isArray(pts) || !pts.length) return 0;
  return Math.hypot(pts[0][0] - x0, pts[0][1] - z0) + pathLen260(pts);
}
export function pickDen260(sx, sz, hx, hz, last = [], rand = Math.random, not = null) {
  const ax = fin(hx) - fin(sx), az = fin(hz) - fin(sz), al = Math.hypot(ax, az) || 1;
  const rep = OIKAKU260.repeat;
  const L = Array.isArray(last) ? last : [];
  const banned = L.length >= rep && L.slice(-rep).every((x) => x === L[L.length - 1]) ? L[L.length - 1] : null;
  const ok = (id) => id !== banned && !(not && (not === id || (Array.isArray(not) && not.includes(id))));
  const away = [], any = [];
  for (const id of DEN_IDS260) {
    if (!ok(id)) continue;
    any.push(id);
    const p = DENS260[id].path[0];
    const home = OIKAKU261.on && Math.hypot(fin(sx) - OIKAKU260.graze[0], fin(sz) - OIKAKU260.graze[1]) < OIKAKU261.homeR;
    const ox = home ? OIKAKU260.graze[0] : sx, oz = home ? OIKAKU260.graze[1] : sz;
    let dx = p[0] - ox, dz = p[1] - oz, dl = Math.hypot(dx, dz);
    if (dl < 6 && DENS260[id].path[1]) { const q = DENS260[id].path[1]; dx = q[0] - ox; dz = q[1] - oz; dl = Math.hypot(dx, dz); }
    if (!(dl > 0)) continue;
    if ((dx * ax + dz * az) / (dl * al) < (OIKAKU261.on ? OIKAKU261.away : 0.25)) away.push(id);
  }
  const pool = away.length ? away : any.length ? any : DEN_IDS260.slice();
  const r = clamp(fin(rand(), 0), 0, 0.999999);
  return pool[Math.floor(r * pool.length)];
}
export const chaseState260 = () => ({ bursts: 0, burst: false, gainTo: 0, gained: 0 });
export function chaseTick260(st, dt, behind, gap) {
  const C = OIKAKU260.chase;
  if (!st) return 1;
  const d = fin(dt) > 0 ? Math.min(fin(dt), 0.25) : 0;
  const g = fin(gap, 999);
  if (st.burst) {
    if (g >= st.gainTo || (OIKAKU261.on && OIKAKU261.burstEndsAhead && !(fin(behind, Infinity) < 1e6))) { st.burst = false; st.gained += C.gain; }
    return st.burst ? C.burst : 1;
  }
  if (d > 0 && fin(behind, 999) < C.behind && st.bursts < C.max) { st.burst = true; st.bursts++; st.gainTo = g + C.gain; return C.burst; }
  return fin(behind, 999) < C.press ? C.pressK : 1;
}
export function behind260(sx, sz, dx, dz, hx, hz) {
  const rx = fin(hx) - fin(sx), rz = fin(hz) - fin(sz), d = Math.hypot(rx, rz);
  if (!(d > 0)) return 0;
  return (rx * dx + rz * dz) / d < -0.3 ? d : Infinity;
}
export function bedHeal260(hp0, max, t) {
  const B = OIKAKU260.bed, m = fin(max), h = fin(hp0);
  if (!(m > 0)) return h;
  return Math.min(m, h + m * B.heal * clamp(fin(t) / B.t, 0, 1));
}
export const spentMul260 = (spent, which = 'tell') => (spent ? OIKAKU260.spent[which] || 1 : 1);
export const oikakuDrops260 = (spent) => (spent ? [OIKAKU260.item] : []);
export const OIKAKU260_ITEMS = {
  oikakuAntler260: { name: '手負いの大角の無傷の角', short: '無傷の角', model: 'Tusk', tint: 0xd8c8a0, scale: 1.7 },
};
export const OIKAKU260_IDS = Object.keys(OIKAKU260_ITEMS);
export const OIKAKU260_SOURCE = {
  oikakuAntler260: '渡し場の猟師の頼み「手負いの大角」を受け、逃げる大角の寝屋へ先回りして、疲れ切った大角を倒すと落とす。後ろから追って回復させると角は欠ける',
};
export const OIKAKU260_WEAPONS = {
  oikaku: {
    name: '角鉈「追角」', short: '追角', model: 'OikakuBlade', file: 'oikaku260w', stand: 'OriBlade', scale: 1, power: 50, reach: 2.85, chargeTime: 0.85,
    from: 'tsuno', recipe: { oikakuAntler260: 1, mossAntler: 2, stagSinew: 1 },
    trait: { name: '追', beast: 'すべての獲物', note: '先回りして得た無傷の角を背に据えた刃。駆け足の馬から降りて1秒以内に振った一太刀は、溜めなしでも満溜めの威力になる', dismount: { win: 1.0, speed: 8.2 } },
  },
};
export const OIKAKU260_BLADES = Object.keys(OIKAKU260_WEAPONS);
export const PICK260 = { oikaku: '馬から降りざまの一太刀が満溜め' };
export const hiddenOikaku260 = (id, on = OIKAKU260.on) => !on && (OIKAKU260_BLADES.includes(id) || OIKAKU260_IDS.includes(id));
export const OIKAKU260_ICONS = {
  oikakuAntler260: '<svg viewBox="0 0 40 40"><path d="M8 35 Q11 25 13 17 L9 8 L12.5 6.5 L16.5 14 L18 5 L21.5 5 L21 14.5 Q24 19 29 12 L32.5 14 Q26 23 20 24 Q17 30 13 36 Z" fill="#e6d8b0" stroke="#3a3020" stroke-width="2"/><path d="M12 30 Q14 26 15 21" fill="none" stroke="#fff6dc" stroke-width="1.6"/></svg>',
};
export const dismountState260 = () => ({ riding: false, speed: 0, left: 0, armed: false, armT: 0, n: 0, swinging: false });
export function dismountTick260(st, dt, riding, speed, swinging, def) {
  if (!st) return false;
  const d = fin(dt) > 0 ? Math.min(fin(dt), 0.25) : 0;
  if (!def) { st.left = 0; st.armed = false; st.riding = !!riding; st.speed = fin(speed); st.swinging = !!swinging; return false; }
  if (st.riding && !riding && st.speed >= def.speed) st.left = def.win;
  else st.left = Math.max(0, st.left - d);
  if (swinging && !st.swinging && st.left > 0) { st.armed = true; st.armT = 1.2; st.left = 0; }
  if (st.armed) { st.armT -= d; if (st.armT <= 0) st.armed = false; }
  st.riding = !!riding; st.speed = riding ? fin(speed) : st.speed; st.swinging = !!swinging;
  return st.armed;
}
export const QUEST260 = {
  id: 'oikaku260', giver: 'ferryman', giverName: '渡し場の猟師', title: '手負いの大角', kind: 'hunt', target: 'stag', cond: 'oik260', n: 1,
  needs: [], own: 'tsuno', rv: true,
  track: '手負いの大角', goal: '手負いの大角を仕留める', reward: { items: { ore: 2, stagSinew: 1 } },
  offer: ['狩人、角鉈を下げているな。頼みがある。', '下流の者が大角を射損じた。肩に矢が折れたまま、河原の真ん中で草を食んでいる。',
    '驚けば立ち止まって、頭と耳を寝屋のほうへ向け、ひと声鳴いてから走る。寝屋は三つ。崖下の対岸の砂利州、高台の岩棚、谷の入口の笹藪だ。',
    '後ろから追えば、血の跡を残してさらに引き離される。向けた先を見て、先回りしろ。砂州なら舟、岩棚なら鉤縄、笹藪なら馬だ。',
    '舟は河原の岸に繋いでおく。先に着けば、大角は疲れ切って怒る力も残っておらん。角も無傷で獲れる。'],
  remind: ['手負いの大角は河原の真ん中だ。逃げる前の頭の向きを見ろ。砂州なら舟、岩棚なら鉤縄、笹藪なら馬で先回りだ。',
    '寝屋で息を整えさせると、起きた大角は怒り狂う。先に着いて待つのが一番だ。'],
  complete: ['……仕留めたか。矢を射た者も浮かばれる。', '蒼鉄と腱を持っていけ。無傷の角が獲れたなら、鍛冶台で角鉈を打ち直せる。馬から降りざまの一太刀が冴える刃になるはずだ。'],
  after: ['河原も静かになった。舟はいつでも使ってくれ。'],
};
export function due260(Q, on = OIKAKU260.on) {
  if (!on || !Q || !Array.isArray(Q.active)) return false;
  for (const a of Q.active) if (a && a.id === OIKAKU260.req && !(fin(a.n) >= 1)) return true;
  return false;
}
export const OIKAKU260_MARKS = {
  'oik:bar': { page: 'stag', label: '大角の寝屋（対岸の砂利州）', text: '深みの向こう、高台の崖の下の砂利州。舟で渡れば先に着ける。' },
  'oik:ledge': { page: 'stag', label: '大角の寝屋（高台の岩棚）', text: '高台の岩棚の上。川べりから鉤縄で縁へ。' },
  'oik:sasa': { page: 'stag', label: '大角の寝屋（谷の入口の笹藪）', text: '谷の入口の笹藪。長い道を馬で駆ける。' },
};
if (OIKAKU261.on) OIKAKU260_MARKS['oik:bar'].text = OIKAKU261.bar.mark;
if (OIKAKU263.on) {
  OIKAKU260_MARKS['oik:sasa'].text = '谷の入口の深い笹藪。徒歩では笹に足を取られる。長い道を馬で駆ければ先に着ける。';
  DENS260.sasa.how = '谷の入口の笹藪へは長い道だ。笹は胸まであって、歩きでは足を取られる。馬で駆ければ先に着ける。';
}
export function oikaku260State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  const last = Array.isArray(s.last) ? s.last.filter((x) => typeof x === 'string' && DEN_IDS260.includes(x)).slice(-4) : [];
  return { last, spent: n(s.spent, 9999), chased: n(s.chased, 9999), kills: n(s.kills, 9999), told: s.told === 1 || s.told === true ? 1 : 0 };
}
export function cleanOikaku260(src) {
  const s = oikaku260State(src);
  return s.last.length || s.spent || s.chased || s.kills || s.told ? s : null;
}
