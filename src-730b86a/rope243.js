import { VERT238, camp294, env238, probeH238, supportH238, topOf238, colsAt238 } from './vert238.js';
import { ROPE247, station247 } from './rope247.js';
import { probe247 } from './rope247-land.js';
import { LIMB249 } from './limb249.js';
import { FIX252, trunkLine252 } from './fix252.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const ENV = env238;
const fin = Number.isFinite;
export const ROPE243 = {
  on: !/[?&]rope243=0\b/.test(Q) && !/[?&]rope241=0\b/.test(Q) && VERT238.on,
  stand: { r: 0.38, minR: 0.5, centreR: 0.95, same: 0.45, in: 0.55, over: 0.35, lip: 0.3, stone: 1.2 },
  pts: { fan: 0.32, minD: 3, hook: 3.1, back: 1.0, up: 1.8, down: -8, bonus: 0.08, sight: 0.4 },
  ease: { last: 1.4, k: 0.5, step: 1.4 },
  face: { rise: 3, near: 8 },
  edge: { far: 5.5 },
  late: 0.16,
  text: {
    wall: ['この岩壁には掛からない', '谷の外壁は登れない'],
    low: ['この高さは登れる（押し続ける／R）', ''],
    edge: ['縁まで進むと降りられる', ''],
    lowdrop: ['この高さは飛び降りられる', ''],
    small: ['足場が狭くて掛からない', ''],
    none: ['届く場所がない', '鉤縄は岩の縁や段の上に掛かる'],
    crag: ROPE247.text.crag, roof: ROPE247.text.roof,
    limbFar: LIMB249.text.far, aimUp: LIMB249.text.up,
    ride: ['馬を降りてから投げる', ''],
    busy: ['今は縄を投げられない', ''],
  },
  places: [
    { id: 'lakeIslet', kind: 'rock', x: -38, z: 48.5, model: ['BoulderSlab', 'BoulderGranite', 'Rock'], w: 4.2, h: 1.9, sink: 1.9, yaw: 0.6, r: 0.36 },
    { id: 'lakeEast', kind: 'snag', x: -26.2, z: 47.2, s: 0.95, yaw: 1.1 },
    { id: 'lakeWest', kind: 'snag', x: -53.2, z: 46.4, s: 1.0, yaw: 4.0 },
    { id: 'streamEast', kind: 'snag', x: -43.4, z: 138.4, s: 1.0, yaw: 2.2 },
    { id: 'streamWest', kind: 'snag', x: -56.6, z: 138.2, s: 0.95, yaw: 5.1 },
    { id: 'poolIslet', kind: 'rock', x: 0.5, z: 279, model: ['BoulderGranite', 'BoulderSlab', 'Rock'], w: 3.8, h: 1.8, sink: 1.2, yaw: 2.4, r: 0.36 },
    { id: 'poolEast', kind: 'snag', x: 12.6, z: 279.4, s: 0.95, yaw: 0.3 },
    { id: 'poolWest', kind: 'snag', x: -12.5, z: 278.6, s: 1.0, yaw: 3.3 },
    { id: 'rimLookout', kind: 'rock', x: 32, z: 388, model: ['Outcrop', 'BoulderGranite', 'Rock'], w: 5.2, h: 8.6, sink: 0.6, yaw: 1.9, r: 0.36, tower: true },
  ],
  teach: {
    every: 9, scan: 0.25, show: 4200,
    ledge: { min: 0.3, max: 3.6, near: 0.9 }, water: { ahead: [2.2, 3.6], dry: 0.3 }, horse: 5.5, rope: { far: 10, up: 2.4 },
    order: ['horse', 'ledge', 'water', 'rope', 'rappel'],
    text: {
      ledge: ['R でジャンプ', '段差は押し続けるとよじ登る'],
      rope: ['高い岩場は T の鉤縄で登れる', 'T を押して狙い、離して投げる'],
      water: ['深い水は泳げる', 'そのまま進む（Shift で速く泳ぐ）'],
      horse: ['F で乗る　B の口笛で呼ぶ', '門の脇の馬'],
      rappel: ['T で縄を掛けて降りる', '縁に立って T を押して離す'],
    },
  },
  n: { strict: 0, wall: 0, small: 0, blocked: 0, centred: 0, pts: 0, rappelFirst: 0, wet: 0, eased: 0, teach: 0 },
};
const LINES = { cols: null, n: -1, list: [] };
function lines243() {
  const cols = ENV.cols;
  if (!cols) { LINES.list.length = 0; LINES.cols = null; LINES.n = -1; return LINES.list; }
  if (cols !== LINES.cols || cols.length !== LINES.n) {
    LINES.cols = cols; LINES.n = cols.length; LINES.list.length = 0;
    for (const c of cols) if (c && c.line && fin(c.line.ax + c.line.az + c.line.ex + c.line.ez + c.line.il2 + c.r)) LINES.list.push(c);
  }
  return LINES.list;
}
export function clear243(x, z, y, hFn) {
  if (!fin(x + z + y)) return false;
  const R = ROPE243.stand.r - 0.06, sy = y + VERT238.stepTol;
  const arr = colsAt238(x, z);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i];
    if (c.line) continue;
    const dx = x - c.x, dz = z - c.z, m = c.r + R;
    if (dx * dx + dz * dz >= m * m) continue;
    if (topOf238(c, hFn) <= sy || c.over387 <= sy) continue;
    return false;
  }
  const L = lines243();
  for (let i = 0; i < L.length; i++) {
    const c = L[i], ln = c.line;
    const t = Math.max(0, Math.min(1, ((x - ln.ax) * ln.ex + (z - ln.az) * ln.ez) * ln.il2));
    const dx = x - ln.ax - ln.ex * t, dz = z - ln.az - ln.ez * t, m = c.r + R;
    if (dx * dx + dz * dz >= m * m) continue;
    if (topOf238(c, hFn) <= sy || c.over387 <= sy) continue;
    return false;
  }
  return true;
}
function bodyAt(top, x, z, hFn, best) {
  const S = ROPE243.stand, arr = colsAt238(x, z);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i];
    if (c.line) continue;
    const dx = x - c.x, dz = z - c.z, m = c.r + 0.12;
    if (dx * dx + dz * dz > m * m) continue;
    const t = topOf238(c, hFn);
    if (!fin(t) || Math.abs(t - top) > S.same) continue;
    if (!best || c.r > best.r) best = c;
  }
  return best;
}
export const LAND243 = { ok: false, lx: 0, lz: 0, why: '', body: null };
export function land243(top, lx, lz, hFn, ax, az, out = LAND243) {
  const S = ROPE243.stand, N = ROPE243.n;
  out.ok = false; out.lx = lx; out.lz = lz; out.why = 'wall'; out.body = null;
  if (!fin(top + lx + lz) || !hFn) return out;
  N.strict++;
  const hl = hFn(lx, lz);
  let body = bodyAt(top, lx, lz, hFn, null);
  if (fin(ax + az)) body = bodyAt(top, (ax + lx) / 2, (az + lz) / 2, hFn, bodyAt(top, ax, az, hFn, body));
  if (body && top > hFn(body.x, body.z) + 0.1) {
    if (!(body.r >= S.minR)) {
      const vx = fin(ax + az) ? lx - ax : 0, vz = fin(ax + az) ? lz - az : 0, vd = Math.hypot(vx, vz);
      const gx = vd > 1e-3 ? body.x + vx / vd * (body.r + 0.5) : lx, gz = vd > 1e-3 ? body.z + vz / vd * (body.r + 0.5) : lz, hg = hFn(gx, gz);
      if (fin(hg) && top - hg <= S.stone && hg <= (ENV.reach ? ENV.reach(gx, gz) : Infinity) + S.over && clear243(gx, gz, hg, hFn)) { out.ok = true; out.why = ''; return out; }
      out.why = 'small'; N.small++; return out;
    }
    let x = lx, z = lz;
    const fx = fin(ax + az) ? ax : lx, fz = fin(ax + az) ? az : lz;
    const ux = body.x - fx, uz = body.z - fz, ud = Math.hypot(ux, uz);
    if (body.r < S.centreR || !(ud > 1e-3)) { x = body.x; z = body.z; N.centred++; }
    else { const k = Math.min(ud, S.in + 0.12); x = fx + ux * k / ud; z = fz + uz * k / ud; }
    if (!clear243(x, z, top, hFn)) {
      if (!clear243(body.x, body.z, top, hFn)) { out.why = 'blocked'; N.blocked++; return out; }
      x = body.x; z = body.z;
    }
    out.ok = true; out.why = ''; out.lx = x; out.lz = z; out.body = body;
    return out;
  }
  const reach = ENV.reach ? ENV.reach(lx, lz) : Infinity;
  if (!(fin(hl) && hl <= reach + S.over && top <= reach + S.over + S.lip)) { N.wall++; return out; }
  if (!clear243(lx, lz, Math.max(hl, top), hFn)) { out.why = 'blocked'; N.blocked++; return out; }
  out.ok = true; out.why = '';
  return out;
}
export function siteOk243(top, lx, lz, hFn, ax, az) {
  LAND243.ok = false; LAND243.why = 'none'; LAND243.lx = lx; LAND243.lz = lz; LAND243.body = null;
  if (!fin(top + lx + lz)) return false;
  if (camp294(lx, lz)) return false;
  LAND243.why = 'wall';
  if (ENV.inBounds && !ENV.inBounds(lx, lz)) return false;
  if (ENV.climbable && !ENV.climbable(lx, lz)) return false;
  if (!land243(top, lx, lz, hFn, ax, az, LAND243).ok) return false;
  const mx = LAND243.lx, mz = LAND243.lz;
  if ((mx !== lx || mz !== lz) && ((ENV.inBounds && !ENV.inBounds(mx, mz)) || (ENV.climbable && !ENV.climbable(mx, mz)))) {
    LAND243.lx = lx; LAND243.lz = lz;
    if (!clear243(lx, lz, top, hFn)) { LAND243.ok = false; LAND243.why = 'wall'; return false; }
  }
  return true;
}
const PROF = new Float64Array(32);
export function wallAhead243(x, z, Y, vx, vz, hFn) {
  if (!hFn || !fin(x + z + Y + vx + vz)) return false;
  const F = ROPE243.face;
  for (let s = 0.5; s <= F.near; s += 0.5) {
    const px = x + vx * s, pz = z + vz * s, v = hFn(px, pz);
    if (!fin(v)) return false;
    if (v - Y > F.rise) {
      if (ENV.climbable && !ENV.climbable(px, pz)) return true;
      return !!ENV.reach && v > ENV.reach(px, pz) + ROPE243.stand.over + ROPE243.stand.lip;
    }
  }
  return false;
}
export function dropAhead243(x, z, Y, vx, vz, hFn, R) {
  if (!hFn || !R || !fin(x + z + Y + vx + vz)) return '';
  const st = 0.25, n = Math.min(PROF.length, Math.floor(ROPE243.edge.far / st));
  let m = 0;
  for (; m < n; m++) { const v = probeH238(x + vx * (m + 1) * st, z + vz * (m + 1) * st, hFn); if (!fin(v)) break; PROF[m] = v; }
  let e = -1;
  for (let i = 0; i < m; i++) if (PROF[i] < Y - R.drop) { e = i; break; }
  if (e < 0) return '';
  let low = PROF[e];
  for (let j = e + 1; j < m && j < e + 8; j++) if (PROF[j] < low) low = PROF[j];
  const down = Y - low, near = (e + 1) * st <= R.edge + 1e-6;
  if (down >= R.min) return near ? '' : 'edge';
  return near ? 'lowdrop' : '';
}
export function why243(x, z, Y, vx, vz, fx, fz, A, onFeet, hFn, R) {
  if (A && A.wall) return 'wall';
  if (wallAhead243(x, z, Y, vx, vz, hFn)) return 'wall';
  if (onFeet) {
    const d = dropAhead243(x, z, Y, vx, vz, hFn, R) || dropAhead243(x, z, Y, fx, fz, hFn, R);
    if (d) return d;
  }
  if (A && A.low) return 'low';
  if (A && A.small) return 'small';
  return 'none';
}
const PTS = [];
export function setPoints243(list) { PTS.length = 0; if (list) for (const p of list) if (p && fin(p.x + p.y + p.z)) PTS.push(p); return PTS.length; }
export const points243 = () => PTS;
export function pointAnchor243(x, z, Y, vx, vz, e0, hFn, out, C) {
  if (!ROPE243.on || !PTS.length || !hFn) return out;
  const X7 = ROPE247.on, st7 = X7 && station247(x, z, PTS);
  if (st7) ROPE247.n.station++;
  const P = ROPE243.pts, hy = Y + C.hand, cosF = Math.cos(st7 ? ROPE247.post.fan : P.fan);
  for (let i = 0; i < PTS.length; i++) {
    const p = PTS[i], ex = p.x - x, ez = p.z - z, d = Math.hypot(ex, ez);
    if (!(d >= P.minD) || !(d <= C.range)) continue;
    const dist = Math.hypot(d, p.y - hy);
    if (!(dist <= C.range)) continue;
    const dx = ex / d, dz = ez / d, cs = dx * vx + dz * vz;
    if (!(cs >= cosF)) continue;
    const sc = Math.acos(Math.min(1, cs)) + Math.abs(Math.atan2(p.y - hy, d) - e0) * C.score.el + dist * C.score.dist - P.bonus;
    if (!(sc < out.score)) continue;
    const sE = d - P.back, lx = x + dx * sE, lz = z + dz * sE;
    const top = supportH238(lx, lz, p.y, hFn), up = top - Y;
    if (!fin(top) || up > P.up || up < P.down) continue;
    let seen = true;
    for (let s = C.step * 2; s < sE; s += C.step * 2) {
      const v = X7 ? probe247(x + dx * s, z + dz * s, hFn) : probeH238(x + dx * s, z + dz * s, hFn);
      if (!(v <= hy + (p.y - hy) * (s / d) + P.sight)) { seen = false; break; }
    }
    if (!seen) continue;
    if (LIMB249.on && trunkLine252(ENV.hooks249, x, z, p.x, p.z)) { out.far249 = true; FIX252.n.trunkNo++; continue; }
    if (!siteOk243(top, lx, lz, hFn, lx, lz)) continue;
    out.ok = true; out.kind = 'across'; out.score = sc; out.ax = p.x; out.ay = p.y; out.az = p.z;
    out.lx = LAND243.lx; out.lz = LAND243.lz; out.top = top; out.dx = dx; out.dz = dz; out.sLip = d; out.dist = dist;
    out.pt = true; out.back = P.back; out.soft = true;
  }
  return out;
}
export function places243() { return ROPE243.on ? ROPE243.places : []; }
export const TEACH243 = { seen: { ledge: false, rope: false, water: false, horse: false, rappel: false }, cool: 3, shown: 0 };
export function teach243(dt, s) {
  const T = ROPE243.teach, S = TEACH243;
  if (!ROPE243.on || !(dt > 0) || !s) return '';
  S.cool = Math.max(0, S.cool - dt);
  if (s.fight || !s.free || S.cool > 0) return '';
  for (let i = 0; i < T.order.length; i++) {
    const id = T.order[i];
    if (!s[id] || S.seen[id]) continue;
    S.seen[id] = true; S.cool = T.every; S.shown++; ROPE243.n.teach++;
    return id;
  }
  return '';
}
export function teachLoad243(list) {
  const S = TEACH243;
  for (const k in S.seen) S.seen[k] = false;
  S.cool = 3; S.shown = 0;
  if (Array.isArray(list)) for (const id of list) if (typeof id === 'string' && Object.hasOwn(S.seen, id)) { S.seen[id] = true; S.shown++; }
  return S;
}
export function teachSave243(list) {
  const out = [];
  const src = list === undefined ? Object.keys(TEACH243.seen).filter((k) => TEACH243.seen[k]) : list;
  if (Array.isArray(src)) for (const id of src) if (typeof id === 'string' && Object.hasOwn(TEACH243.seen, id) && !out.includes(id)) out.push(id);
  return out.length ? out : null;
}
export function readout243() {
  return { on: ROPE243.on, n: { ...ROPE243.n }, points: PTS.length, teach: { ...TEACH243.seen }, why: LAND243.why };
}
