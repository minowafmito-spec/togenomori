import { VERT238, camp294, env238, probeH238, supportH238, vstate238, ropeMantle238, ropeAir238, ropeGround238, ropeTake238 } from './vert238.js';
import { LEDGE387, over387 } from './ledge387.js';
import { landOk240 } from './reach240.js';
import { ROPE243, LAND243, siteOk243, pointAnchor243, why243, points243, clear243 } from './rope243.js';
import { ROPE247, side247, sideAt247 } from './rope247.js';
import { probe247, site247, why247, LAND247 } from './rope247-land.js';
import { LIMB249 } from './limb249.js';
import { limbAnchor249, limbRappel249, limbFloor249 } from './limb249-land.js';
import { ropeAnchor298 } from './outer298.js';
import { TREE295 } from './tree295-data.js';
import { FIX252, trunkLine252 } from './fix252.js';
const Q = typeof location !== 'undefined' ? location.search : '';
export const ROPE241 = {
  on: !/[?&]rope241=0\b/.test(Q) && VERT238.on,
  range: 18,
  st: 8,
  windup: 0.35, windupAir: 0.16, fly: 25, flyMin: 0.12, bite: 0.18, coilT: 0.45, cool: 0.25,
  air: true,
  aimEvery: 0.1,
  aimKeep: 0.25,
  fan: [0, 0.06, -0.06, 0.12, -0.12, 0.2, -0.2, 0.3, -0.3], step: 0.25, face: 0.7, level: 0.2, minUp: 1.3,
  across: { down: -2.5, far: 3.5, gap: 0.8 }, sight: 0.35, land: 0.5, hand: 1.5,
  score: { el: 0.3, dist: 0.003 },
  travel: { run: 5.5, haul: 4, zip: 7, gap: [0.5, 1.5], wet: 0.4, faceGrad: 1.0, hang: 1.6, sag: 0.03, sagMax: 0.5, so: 0.4, toe: 0.25, fall: 6, reach: 1.7, near: 1.0, swing: 2, swingH: 0.6, stuck: 1.0,
    faceH: 0.9, creak: 0.9, hand: 0.45, roll: 5 },
  rappel: { edge: 1.75, drop: 1.0, min: 3, max: 16, far: 14, flat: 0.24, set: 0.4, turn: 0.3, v: 5, out: 0.5, rasp: 1.1 },
  cam: { back: 0.22, backMin: 0.8, backMax: 3.2, pitch: 0.03, rate: 3.5, off: 0.5, look: 0.34, lookAim: 0.42, lookDown: 0.3, lookRate: 5 },
  hint: { none: '届く場所がない', noneSub: '鉤縄は岩の縁や段の上に掛かる', every: 4, tired: '息が上がって縄を投げられない',
    route: '高い岩場は T の鉤縄で登れる', routeSub: 'T を押して狙い、離して投げる' },
};
const ENV = env238;
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const clamp01 = (v) => clamp(v, 0, 1);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
export function anchor241() {
  return { ok: false, kind: '', ax: 0, ay: 0, az: 0, lx: 0, lz: 0, top: 0, dx: 0, dz: 1, sLip: 0, dist: 0, score: Infinity, fx: 0, fz: 0, fy: 0, sFoot: 0,
    pt: false, back: 0, soft: false, wall: false, low: false, small: false, limb: false, far249: false, up249: false };
}
function copyAnchor(a, b) { for (const k in b) a[k] = b[k]; return a; }
const PROF = new Float64Array(96);
export function anchorOk241(top, lx, lz, hFn, ax, az) {
  if (!fin(top + lx + lz)) return false;
  if (ROPE247.on) return site247(top, lx, lz, hFn, ax, az);
  if (ROPE243.on) return siteOk243(top, lx, lz, hFn, ax, az);
  if (camp294(lx, lz)) return false;
  if (ENV.inBounds && !ENV.inBounds(lx, lz)) return false;
  if (ENV.climbable && !ENV.climbable(lx, lz)) return false;
  if (ENV.reach && !landOk240(top, hFn ? hFn(lx, lz) : NaN, ENV.reach(lx, lz))) return false;
  return true;
}
export function findAnchor241(x, z, Y, vx, vz, el, hFn, out) {
  out.ok = false; out.kind = ''; out.score = Infinity; out.pt = false; out.back = 0; out.soft = false; out.wall = false; out.low = false; out.small = false; out.limb = false; out.far249 = false; out.up249 = false;
  if (!hFn || !fin(x + z + Y + vx + vz)) return out;
  const C = ROPE241, st = C.step, n = Math.min(PROF.length, Math.floor(C.range / st)), X = ROPE243.on, X7 = ROPE247.on, L7 = ROPE247.low, X9 = LIMB249.on, T9 = LIMB249.tall;
  const e0 = fin(el) ? el : 0, hy = Y + C.hand;
  for (let f = 0; f < C.fan.length; f++) {
    const a = C.fan[f], ca = Math.cos(a), sa = Math.sin(a), dx = vx * ca - vz * sa, dz = vx * sa + vz * ca;
    let m = 0, low = Y;
    for (; m < n; m++) {
      const v = X7 ? probe247(x + dx * (m + 1) * st, z + dz * (m + 1) * st, hFn) : probeH238(x + dx * (m + 1) * st, z + dz * (m + 1) * st, hFn);
      if (!fin(v)) break;
      PROF[m] = v;
    }
    low = Y;
    for (let i = 0; i + 2 < m; i++) {
      const h0 = PROF[i], hm = i >= 2 ? PROF[i - 2] : Y;
      if (i > 0 && PROF[i - 1] < low) low = PROF[i - 1];
      if (!(h0 - hm > C.face)) continue;
      if (!(Math.abs(PROF[i + 1] - h0) < C.level && Math.abs(PROF[i + 2] - PROF[i + 1]) < C.level)) continue;
      const top = Math.max(h0, PROF[i + 1]), s = (i + 1) * st, up = top - Y;
      let kind = '';
      if (up >= C.minUp) kind = 'up';
      else if (up >= C.across.down && s >= C.across.far && low < Math.min(Y, top) - C.across.gap) kind = 'across';
      if (!kind) { if (X && f < 3 && up >= VERT238.ledge.min && up < C.minUp && s <= 4) out.low = true; continue; }
      const ay = top + 0.05, dist = Math.hypot(s, ay - hy);
      if (!(dist <= C.range)) continue;
      let seen = true;
      for (let j = 0; j < i; j++) { const yl = hy + (ay - hy) * ((j + 1) * st / s); if (PROF[j] > yl + C.sight) { seen = false; break; } }
      if (!seen) continue;
      const el7 = Math.atan2(ay - hy, s), over7 = e0 - el7 - L7.over;
      let pen7 = X7 && kind === 'up' ? (up <= L7.up && e0 >= L7.el ? L7.pen : 0) + (over7 > 0 ? Math.min(L7.max, over7 * L7.k) : 0) : 0;
      if (X9 && kind === 'up' && e0 >= T9.el) { pen7 -= Math.min(T9.hmax, up * T9.h); LIMB249.n.tall++; }
      const sc = Math.abs(a) + Math.abs(Math.atan2(ay - hy, s) - e0) * C.score.el + dist * C.score.dist + pen7;
      if (!(sc < out.score)) continue;
      const lx = x + dx * (s + C.land), lz = z + dz * (s + C.land);
      if (!anchorOk241(top, lx, lz, hFn, x + dx * s, z + dz * s)) { if (X && f < 5) { if (LAND243.why === 'small') out.small = true; else if (LAND243.why === 'wall') out.wall = true; } continue; }
      if (X9 && trunkLine252(ENV.hooks249, x, z, x + dx * s, z + dz * s)) { out.far249 = true; FIX252.n.trunkNo++; continue; }
      out.ok = true; out.kind = kind; out.score = sc; out.ax = x + dx * s; out.ay = ay; out.az = z + dz * s;
      out.lx = X ? LAND243.lx : lx; out.lz = X ? LAND243.lz : lz; out.top = X7 && fin(LAND247.top) && LAND247.top > top ? LAND247.top : top; out.limb = X7 && LAND247.limb; out.pt = false; out.back = 0; out.soft = X && !!LAND243.body; out.dx = dx; out.dz = dz; out.sLip = s; out.dist = dist;
    }
  }
  if (X) pointAnchor243(x, z, Y, vx, vz, e0, hFn, out, C);
  if (X9) limbAnchor249(x, z, Y, vx, vz, e0, hFn, out, C);
  ropeAnchor298(x, z, Y, vx, vz, e0, out, C);
  return out;
}
const HINT = anchor241();
export function hintAnchor241(x, z, Y, facing, hFn, minUp, far) {
  if (!hFn || !fin(x + z + Y + facing)) return false;
  for (let i = 0; i < 3; i++) {
    const a = facing + (i === 0 ? 0 : i === 1 ? 0.45 : -0.45), vx = Math.sin(a), vz = Math.cos(a);
    for (let j = 0; j < 2; j++) {
      findAnchor241(x, z, Y, vx, vz, j ? 0.9 : 0.45, hFn, HINT);
      if (HINT.ok && HINT.kind === 'up' && HINT.top - Y >= minUp && HINT.sLip <= far) return true;
    }
  }
  return false;
}
export function findRappel241(x, z, Y, vx, vz, hFn, out) {
  out.ok = false; out.kind = ''; out.score = Infinity; out.pt = false; out.back = 0; out.soft = false; out.limb = false;
  if (!hFn || !fin(x + z + Y + vx + vz)) return out;
  const C = ROPE241, P = C.rappel, st = C.step, n = Math.min(PROF.length, Math.floor(P.far / st));
  let m = 0;
  for (; m < n; m++) {
    let v = probeH238(x + vx * (m + 1) * st, z + vz * (m + 1) * st, hFn);
    if (!fin(v)) break;
    if (LEDGE387.live) v = over387(x + vx * (m + 1) * st, z + vz * (m + 1) * st, v, Y + VERT238.stepTol);
    PROF[m] = v;
  }
  let e = -1;
  for (let i = 0; i < m && (i + 1) * st <= P.edge + 1e-6; i++) if (PROF[i] < Y - P.drop) { e = i; break; }
  if (e < 0) return out;
  for (let j = e + 1; j + 1 < m; j++) {
    if (PROF[j - 1] - PROF[j] < P.flat && PROF[j] - PROF[j + 1] < P.flat) {
      const fy = PROF[j], down = Y - fy, sF = (j + 1) * st, sE = e * st;
      const fx = x + vx * sF, fz = z + vz * sF;
      if (ROPE247.on) {
        if (!(down <= P.max)) return out;
        if (!(down >= P.min) || (ENV.inBounds && !ENV.inBounds(fx, fz)) || (ENV.reach && !landOk240(NaN, hFn(fx, fz), ENV.reach(fx, fz))) || !clear243(fx, fz, fy, hFn)) { ROPE247.n.rappelPast++; continue; }
      } else {
        if (!(down >= P.min) || !(down <= P.max)) return out;
        if (ENV.inBounds && !ENV.inBounds(fx, fz)) return out;
        if (ENV.reach && !landOk240(NaN, hFn(fx, fz), ENV.reach(fx, fz))) return out;
      }
      out.ok = true; out.kind = 'rappel'; out.score = 0; out.ax = x + vx * sE; out.ay = Y + 0.03; out.az = z + vz * sE;
      out.lx = fx; out.lz = fz; out.top = fy; out.dx = vx; out.dz = vz; out.sLip = sE; out.dist = Math.hypot(sF - sE, down);
      out.fx = fx; out.fy = fy; out.fz = fz; out.sFoot = sF;
      return out;
    }
  }
  return out;
}
export function hookArc241(sx, sy, sz, ax, ay, az, u, out) {
  const t = clamp01(u), d = Math.hypot(ax - sx, ay - sy, az - sz), arc = Math.min(1.4, 0.07 * d) * 4 * t * (1 - t);
  out[0] = sx + (ax - sx) * t; out[1] = sy + (ay - sy) * t + arc; out[2] = sz + (az - sz) * t;
  return out;
}
export function flyT241(dist) { return Math.max(ROPE241.flyMin, (fin(dist) ? dist : 0) / ROPE241.fly); }
export function ropeShape241(ax, ay, az, bx, by, bz, sag, n, out) {
  const s = fin(sag) && sag > 0 ? sag : 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n, k = i * 3;
    out[k] = ax + (bx - ax) * t; out[k + 1] = ay + (by - ay) * t - s * 4 * t * (1 - t); out[k + 2] = az + (bz - az) * t;
    if (!fin(out[k] + out[k + 1] + out[k + 2])) { out[k] = fin(ax) ? ax : 0; out[k + 1] = fin(ay) ? ay : 0; out[k + 2] = fin(az) ? az : 0; }
  }
  return out;
}
export function rstate241(h) {
  if (h.r241) return h.r241;
  h.r241 = {
    phase: 'idle', t: 0, cool: 0, a: anchor241(), aim: anchor241(), aiming: false, aimT: 0, aimAge: 9, usedGo: false,
    x0: 0, z0: 0, y0: 0, dx: 0, dz: 1, sLip: 0, sEnd: 0, swingIn: false, s: 0, y: 0,
    hook: [0, 0, 0], hs: [0, 0, 0], flyT: 0.2, ph: 0, creak: 0, air: false, vy: 0, stuck: 0, onFace: false, mode: '', len: 0,
    wet: false, goT: 0,
    side: { s: 0, o: 0 }, out: 0,
    camW: 0, camLen: 0, camFace: 0, lookW: 0, lookP: [0, 0, 0], pose: {}, ls: [1, 1], lsT: [1, 1], rate: 12, travelT: 0, lastT: 0, lastKind: '',
    n: { throws: 0, bites: 0, tops: 0, rolls: 0, rappels: 0, lets: 0, knocks: 0, none: 0, late: 0, stuck: 0, nan: 0 },
  };
  return h.r241;
}
const active = (R) => R.phase !== 'idle' && R.phase !== 'done';
const RAP = anchor241();
function search(h, input, H, out) {
  const V = vstate238(h), yaw = fin(input.yaw) ? input.yaw : h.facing + Math.PI;
  const vx = -Math.sin(yaw), vz = -Math.cos(yaw), Y = h.pos.y;
  findAnchor241(h.pos.x, h.pos.z, Y, vx, vz, input.viewEl, H, out);
  const up9 = LIMB249.on && input.viewEl > LIMB249.up.el;
  if (LIMB249.on && !up9 && !V.air && h.state === 'move' && !(out.ok && out.pt)) {
    RAP.ok = false;
    if (limbRappel249(h.pos.x, h.pos.z, Y, vx, vz, H, RAP, ROPE241.rappel)) { copyAnchor(out, RAP); out.far249 = false; out.up249 = false; out.wall = false; out.low = false; out.small = false; return out; }
  }
  const fork5 = TREE295.aloft === 2;
  if (ROPE243.on && out.ok && out.kind === 'across' && !out.pt && !V.air && h.state === 'move' && !fork5) {
    findRappel241(h.pos.x, h.pos.z, Y, vx, vz, H, RAP);
    if (!RAP.ok && !up9) findRappel241(h.pos.x, h.pos.z, Y, Math.sin(h.facing), Math.cos(h.facing), H, RAP);
    if (RAP.ok) { copyAnchor(out, RAP); ROPE243.n.rappelFirst++; }
  }
  if (!out.ok && !V.air && h.state === 'move' && !fork5) {
    const wall = out.wall, low = out.low, small = out.small, far9 = out.far249;
    const limb9 = LIMB249.on && !up9 && limbRappel249(h.pos.x, h.pos.z, Y, vx, vz, H, out, ROPE241.rappel);
    if (!limb9) findRappel241(h.pos.x, h.pos.z, Y, vx, vz, H, out);
    if (!out.ok && !up9) findRappel241(h.pos.x, h.pos.z, Y, Math.sin(h.facing), Math.cos(h.facing), H, out);
    if (!out.ok && ROPE247.on && !wall && !(input.viewEl > 0.2)) {
      const F = ROPE247.rappelFan;
      for (let i = 0; i < F.length && !out.ok; i++) { const ca = Math.cos(F[i]), sa = Math.sin(F[i]); findRappel241(h.pos.x, h.pos.z, Y, vx * ca - vz * sa, vx * sa + vz * ca, H, out); }
      if (out.ok) ROPE247.n.rappelFan++;
    }
    out.wall = wall; out.low = low; out.small = small; out.far249 = far9; out.up249 = up9 && !out.ok;
    if (out.up249) LIMB249.n.upNo++;
  }
  return out;
}
function whyNone(h, input, H, A) {
  const yaw = fin(input.yaw) ? input.yaw : h.facing + Math.PI, V = vstate238(h);
  const w = why243(h.pos.x, h.pos.z, h.pos.y, -Math.sin(yaw), -Math.cos(yaw), Math.sin(h.facing), Math.cos(h.facing), A, !V.air && h.state === 'move', H, ROPE241.rappel);
  const w7 = why247(w, h.pos.x, h.pos.z, h.pos.y, -Math.sin(yaw), -Math.cos(yaw), Math.sin(h.facing), Math.cos(h.facing), A, H, ROPE241.rappel);
  if (LIMB249.on && A && A.far249 && w7 !== 'wall' && w7 !== 'crag') return 'limbFar';
  if (LIMB249.on && A && A.up249 && (w7 === 'edge' || w7 === 'lowdrop')) return 'aimUp';
  return w7;
}
function end(R) { R.phase = 'done'; R.t = 0; R.cool = ROPE241.cool; R.air = false; }
export function ropeBegin241(h, dt, input, ev, hFn) {
  const R = rstate241(h);
  if (!ROPE241.on || !(dt > 0)) return R;
  const H = hFn || ENV.h, V = vstate238(h);
  R.cool = Math.max(0, R.cool - dt);
  if (active(R) && h.state !== 'rope241') {
    const g = H ? supportH238(h.pos.x, h.pos.z, h.pos.y + 0.05, H) : h.pos.y;
    if (h.pos.y > g + 0.05 && (h.state === 'hurt' || h.state === 'down' || h.state === 'dead')) {
      V.air = true; V.vy = Math.min(0, R.air ? R.vy : 0); V.peakY = h.pos.y; V.jumpY = NaN;
      if (h.state === 'hurt') {
        h.state = 'vert'; V.phase = 'air'; V.t = 0; V.knocked = true;
        if (h.knock && fin(h.knock.x + h.knock.z)) h.vel.set(h.knock.x * 0.5, 0, h.knock.z * 0.5);
      }
    }
    R.n.knocks++;
    ev.push({ type: 'off241', kind: 'knock' });
    end(R);
  }
  if (R.phase === 'done') { R.t += dt; if (R.t >= ROPE241.coilT) { R.phase = 'idle'; R.t = 0; } }
  const free = R.phase === 'idle' || R.phase === 'done';
  const swim = ROPE243.on && h.state === 'swim';
  const can = !!input.vert && free && R.cool <= 0 && (!(V.ext > 0) || swim) && !!H
    && (h.state === 'move' || swim || (ROPE241.air && h.state === 'vert' && V.phase === 'air' && !V.knocked));
  R.aiming = false;
  R.aimAge += dt;
  if (!can) {
    R.aim.ok = false; R.aimT = 0;
    if (ROPE243.on && input.ropeGo && !!input.vert && free && R.goT >= 0) {
      R.goT += dt;
      if (h.state === 'ride238' || R.goT >= ROPE243.late) { R.goT = -1; R.usedGo = true; R.n.none++; ev.push({ type: 'none241', why: h.state === 'ride238' ? 'ride' : 'busy' }); }
    } else if (!input.ropeGo) R.goT = 0;
    return R;
  }
  R.goT = 0;
  if (input.rope) {
    R.aiming = true; R.aimT -= dt;
    if (R.aimT <= 0) { R.aimT = ROPE241.aimEvery; search(h, input, H, R.aim); R.aimAge = 0; }
  }
  if (input.ropeGo) {
    R.usedGo = true;
    if (!(R.aim.ok && R.aimAge <= ROPE241.aimKeep)) search(h, input, H, R.aim);
    if (!R.aim.ok) { R.n.none++; ev.push({ type: 'none241', why: ROPE243.on ? whyNone(h, input, H, R.aim) : '' }); return R; }
    if (!(h.st >= ROPE241.st)) { ev.push({ type: 'none241', tired: true }); return R; }
    const A = copyAnchor(R.a, R.aim);
    R.vy = V.air ? V.vy : 0;
    R.wet = swim; if (swim) ROPE243.n.wet++;
    R.air = ropeTake238(h);
    if (!h.vel || !fin(h.vel.x + h.vel.z)) h.vel.set(0, 0, 0);
    h.state = 'rope241'; h.t = 0; R.phase = 'windup'; R.t = 0; R.stuck = 0; R.ph = 0; R.creak = 0; R.travelT = 0;
    h.st -= ROPE241.st; h.stDelay = Math.max(h.stDelay || 0, 0.6);
    h.facing = Math.atan2(A.dx, A.dz);
    R.hook[0] = h.pos.x; R.hook[1] = h.pos.y + 1; R.hook[2] = h.pos.z;
    R.len = 0; R.aim.ok = false;
    R.n.throws++;
    ev.push({ type: 'windup241', kind: A.kind, air: R.air });
  }
  return R;
}
const POSE = {
  wind: { hipsY: -0.06, hipsZ: -0.04, torsoX: 0.02, torsoY: 0.28, headX: -0.28, armLX: -1.0, armLZ: -0.95, legLX: -0.22, legRX: 0.2, ls: [0.94, 0.96] },
  thrown: { hipsY: -0.03, hipsZ: 0.1, torsoX: 0.2, torsoY: -0.22, headX: -0.32, armLX: -2.45, armLZ: -0.18, legLX: -0.4, legRX: 0.34, ls: [0.9, 1] },
  taut: { hipsY: -0.08, hipsZ: -0.08, torsoX: -0.1, headX: -0.4, armLX: -2.3, armLZ: -0.14, armRX: -2.0, armRZ: 0.14, handRX: 1.1, handRY: 0, legLX: -0.3, legRX: 0.22, ls: [0.9, 0.94] },
  run: { hipsY: -0.04, hipsZ: 0.06, torsoX: 0.3, headX: -0.38, armLX: -1.9, armLZ: -0.12, armRX: -1.8, armRZ: 0.12, handRX: 0.9, handRY: 0, legLX: -0.15, legRX: 0.15, ls: [0.92, 0.92] },
  haul: { hipsY: -0.08, hipsZ: -0.06, torsoX: -0.08, headX: -0.42, armLX: -2.3, armLZ: -0.12, armRX: -2.3, armRZ: 0.12, handRX: 1.1, handRY: 0, legLX: -1.15, legRX: -0.8, legLZ: -0.07, legRZ: 0.07, ls: [0.74, 0.82] },
  hang: { hipsY: 0, hipsZ: 0.02, torsoX: 0.06, headX: -0.5, armLX: -2.9, armLZ: -0.12, armRX: -2.9, armRZ: 0.12, handRX: 1.1, handRY: 0, legLX: -0.3, legRX: 0.12, ls: [0.9, 0.95] },
  set: { hipsY: -0.42, hipsZ: 0.04, torsoX: 0.62, headX: 0.2, armLX: -0.95, armLZ: -0.2, legLX: -1.05, legRX: 0.4, ls: [0.62, 0.8] },
  rappel: { hipsY: -0.1, hipsZ: -0.1, hipsRX: -0.32, torsoX: 0.12, headX: 0.42, armLX: -1.35, armLZ: -0.16, armRX: -0.9, armRZ: 0.2, handRX: 0.7, handRY: 0, legLX: -1.1, legRX: -1.0, legLZ: -0.14, legRZ: 0.14, ls: [0.9, 0.9] },
};
function put(P, src, k) {
  for (const key in src) { if (key === 'ls') continue; const v = src[key]; P[key] = k >= 1 || P[key] === undefined ? v : P[key] + (v - P[key]) * k; }
}
function putLs(R, src, k) { R.lsT[0] += (src.ls[0] - R.lsT[0]) * clamp01(k); R.lsT[1] += (src.ls[1] - R.lsT[1]) * clamp01(k); }
function gAt(R, s, H) {
  const x = R.x0 + R.dx * s, z = R.z0 + R.dz * s, g = FIX252.on && R.side.o !== 0 ? probe247(x, z, H) : probeH238(x, z, H);
  return LEDGE387.live && R.a.kind === 'rappel' && fin(g) && R.y > R.a.ay - LEDGE387.rope.from ? over387(x, z, g, R.y + VERT238.stepTol) : g;
}
function floorAt(R, s, H) {
  const T = ROPE241.travel, A = R.a;
  let g = gAt(R, s, H);
  if (!fin(g)) g = R.y;
  const g0 = g;
  const g2 = gAt(R, s + T.so, H);
  if (fin(g2) && g2 - T.toe > g) g = g2 - T.toe;
  if (ROPE247.on && A.limb && s + T.so >= R.sLip && A.top - T.toe > g) g = A.top - T.toe;
  const u = clamp01(s / Math.max(1e-3, R.sLip)), hy = R.y0 + ROPE241.hand;
  let yl = hy + (A.ay - hy) * u - T.hang - Math.min(T.sagMax, T.sag * R.sLip) * Math.sin(Math.PI * u);
  if (R.swingIn) yl += (A.top + 0.03 - yl) * smooth((s - (R.sEnd - T.swing)) / T.swing);
  if (!(yl > g)) return g;
  const w = ENV.water ? ENV.water(R.x0 + R.dx * s, R.z0 + R.dz * s) : null;
  if (w && w.depth >= T.wet) return yl;
  return g + (yl - g) * smooth((Math.min(R.y0, yl) - g0 - T.gap[0]) / (T.gap[1] - T.gap[0]));
}
function startLine(h, R) {
  const A = R.a, T = ROPE241.travel;
  R.x0 = h.pos.x; R.z0 = h.pos.z; R.y0 = h.pos.y; R.s = 0; R.y = h.pos.y; R.air = false; R.vy = 0; R.stuck = 0;
  R.side.s = 0; R.side.o = 0; R.out = 0;
  if (A.kind === 'rappel') { R.dx = A.dx; R.dz = A.dz; R.sLip = A.sLip; R.sEnd = A.sFoot; R.swingIn = false; return; }
  const ex = A.ax - R.x0, ez = A.az - R.z0, d = Math.hypot(ex, ez);
  if (d > 0.05 && fin(d)) { R.dx = ex / d; R.dz = ez / d; R.sLip = d; } else { R.dx = A.dx; R.dz = A.dz; R.sLip = 0.05; }
  if (ROPE247.on) side247(R.x0, R.z0, R.dx, R.dz, R.sLip, points243(), A.pt ? A.ax : NaN, A.pt ? A.az : NaN, R.side);
  if (FIX252.on && R.side.o !== 0) FIX252.n.postFloor++;
  if (A.pt) { R.swingIn = true; R.sEnd = Math.max(0.2, R.sLip - A.back); A.lx = R.x0 + R.dx * R.sEnd; A.lz = R.z0 + R.dz * R.sEnd; return; }
  R.swingIn = A.top - R.y0 < T.swingH;
  R.sEnd = R.swingIn ? R.sLip + ROPE241.land : R.sLip;
  if (R.swingIn && A.soft && ROPE243.on) { const ex2 = A.lx - R.x0, ez2 = A.lz - R.z0, d2 = Math.hypot(ex2, ez2); if (d2 > 0.3 && fin(d2)) { R.dx = ex2 / d2; R.dz = ez2 / d2; R.sLip = Math.max(0.05, d2 - ROPE241.land); R.sEnd = d2; return; } }
  if (R.swingIn) { A.lx = R.x0 + R.dx * R.sEnd; A.lz = R.z0 + R.dz * R.sEnd; }
}
function letGo(h, R, ev, kind) {
  ropeAir238(h, 0, 0, 0, false, false);
  if (kind === 'stuck') R.n.stuck++; else R.n.lets++;
  ev.push({ type: 'off241', kind });
  end(R);
}
export function ropePose241(h, dt, input, ctx, ev, B, hFn) {
  const R = rstate241(h), C = ROPE241, A = R.a, P = R.pose, H = hFn || ENV.h;
  for (const key in B) P[key] = B[key];
  R.t += dt;
  R.lsT[0] = 1; R.lsT[1] = 1; R.rate = 14;
  let carryR = true;
  const ph = R.phase;
  if (ph === 'windup') {
    const rap = A.kind === 'rappel', T = rap ? C.rappel.set : R.air ? C.windupAir : C.windup, u = clamp01(R.t / T);
    if (!R.air) h.vel.multiplyScalar(Math.exp(-12 * dt));
    if (rap) { put(P, POSE.set, smooth(u * 1.6)); putLs(R, POSE.set, smooth(u * 1.6)); }
    else {
      const w = u * u * Math.PI * 4;
      put(P, POSE.wind, 1); putLs(R, POSE.wind, 1);
      P.armLX += 0.75 * Math.sin(w); P.armLZ += 0.3 * Math.cos(w); P.torsoY += 0.08 * Math.sin(w);
      P.headX = clamp(-0.1 - Math.atan2(A.ay - (h.pos.y + 1.6), Math.max(0.5, A.sLip)) * 0.7, -0.75, 0.2);
    }
    R.rate = 22;
    if (R.t >= T) {
      R.t = 0;
      if (rap) {
        R.phase = 'taut'; R.hook[0] = A.ax; R.hook[1] = A.ay; R.hook[2] = A.az; R.len = Math.hypot(A.ax - h.pos.x, A.az - h.pos.z);
        startLine(h, R); R.n.bites++;
        ev.push({ type: 'bite241', kind: A.kind, x: A.ax, y: A.ay, z: A.az });
      } else {
        R.phase = 'fly';
        R.hs[0] = h.pos.x + A.dx * 0.3; R.hs[1] = h.pos.y + C.hand + 0.2; R.hs[2] = h.pos.z + A.dz * 0.3;
        R.flyT = flyT241(Math.hypot(A.ax - R.hs[0], A.ay - R.hs[1], A.az - R.hs[2]));
        R.hook[0] = R.hs[0]; R.hook[1] = R.hs[1]; R.hook[2] = R.hs[2];
        ev.push({ type: 'throw241', kind: A.kind, T: R.flyT });
      }
    }
  } else if (ph === 'fly') {
    const u = clamp01(R.t / R.flyT);
    if (!R.air) h.vel.multiplyScalar(Math.exp(-12 * dt));
    hookArc241(R.hs[0], R.hs[1], R.hs[2], A.ax, A.ay, A.az, u, R.hook);
    R.len = Math.hypot(R.hook[0] - h.pos.x, R.hook[1] - (h.pos.y + C.hand), R.hook[2] - h.pos.z);
    put(P, POSE.thrown, 1); putLs(R, POSE.thrown, 1);
    R.rate = 26;
    if (u >= 1) {
      R.phase = 'taut'; R.t = 0; R.hook[0] = A.ax; R.hook[1] = A.ay; R.hook[2] = A.az;
      h.vel.set(0, 0, 0);
      startLine(h, R); R.n.bites++;
      h.facing = Math.atan2(R.dx, R.dz);
      ev.push({ type: 'bite241', kind: A.kind, x: A.ax, y: A.ay, z: A.az });
    }
  } else if (ph === 'taut') {
    const rap = A.kind === 'rappel', T = rap ? C.rappel.turn : C.bite, u = clamp01(R.t / T);
    h.vel.set(0, 0, 0);
    carryR = false;
    if (rap) {
      put(P, POSE.set, 1 - smooth(u)); put(P, POSE.rappel, smooth(u) * 0.6); putLs(R, POSE.rappel, smooth(u));
      let d = Math.atan2(-R.dx, -R.dz) - h.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
      h.facing += d * smooth(u);
    } else { put(P, POSE.taut, smooth(u * 1.5)); putLs(R, POSE.taut, smooth(u * 1.5)); }
    R.len = Math.hypot(A.ax - h.pos.x, A.ay - (h.pos.y + C.hand), A.az - h.pos.z);
    if (R.t >= T) { R.phase = rap ? 'rappel' : 'travel'; R.t = 0; R.travelT = 0; if (rap) { h.facing = Math.atan2(-R.dx, -R.dz); R.n.rappels++; } ev.push({ type: 'go241', kind: A.kind }); }
  } else if (ph === 'travel') {
    carryR = false;
    travelStep(h, R, dt, input, ctx, ev, P, H);
  } else if (ph === 'rappel') {
    carryR = false;
    rappelStep(h, R, dt, input, ev, P, H);
  } else {
    ropeGround238(h); end(R);
  }
  if (carryR && h.carryArm) h.carryArm(P);
  for (const k in P) if (!fin(P[k])) P[k] = B[k] !== undefined ? B[k] : 0;
  return P;
}
function travelStep(h, R, dt, input, ctx, ev, P, H) {
  const T = ROPE241.travel, A = R.a;
  h.vel.set(0, 0, 0);
  h.facing = Math.atan2(R.dx, R.dz);
  R.travelT += dt;
  if (input.dodge || input.jump) { R.usedGo = true; letGo(h, R, ev, 'let'); return; }
  if (!H) { letGo(h, R, ev, 'stuck'); return; }
  const g0 = gAt(R, R.s, H), gf = gAt(R, R.s + T.so, H), up = fin(g0) ? R.y - g0 : 9, steep = fin(g0 + gf) ? (gf - g0) / T.so >= T.faceGrad : !fin(gf);
  R.mode = steep ? 'haul' : up > T.faceH ? 'hang' : up > 0.3 ? 'haul' : 'run';
  const limb7 = ROPE247.on && A.limb && R.mode !== 'run';
  R.onFace = R.mode === 'haul' && !limb7;
  let v = R.mode === 'run' ? T.run : R.mode === 'haul' || limb7 ? T.haul : T.zip;
  if (ROPE243.on && R.swingIn) { const E = ROPE243.ease; v *= E.k + (1 - E.k) * clamp01((R.sEnd - R.s) / E.last); }
  const step = v * dt;
  const s0 = R.s, y0 = R.y;
  const m = clamp((floorAt(R, R.s + 0.2, H) - R.y) / 0.2, -8, 8);
  const s1 = Math.min(R.sEnd, R.s + step / Math.hypot(1, m)), f = floorAt(R, s1, H);
  const vmax = Math.sqrt(Math.max(0, step * step - (s1 - R.s) * (s1 - R.s)));
  if (f > R.y + vmax + 1e-6) R.y = Math.min(f, R.y + step);
  else { R.s = s1; R.y = Math.max(f, R.y - Math.min(T.fall * dt, vmax)); }
  if (!fin(R.s + R.y)) { R.s = s0; R.y = y0; R.n.nan++; letGo(h, R, ev, 'stuck'); return; }
  const trav = Math.hypot(R.s - s0, R.y - y0);
  R.stuck = trav < 1e-4 ? R.stuck + dt : 0;
  R.ph += trav / T.hand * Math.PI;
  R.creak += trav;
  if (R.creak > T.creak) { R.creak -= T.creak; ev.push({ type: 'creak241', face: R.onFace }); }
  R.len = Math.hypot(A.ax - (R.x0 + R.dx * R.s), A.ay - (R.y + ROPE241.hand), A.az - (R.z0 + R.dz * R.s));
  const sn = Math.sin(R.ph), src = R.mode === 'run' ? POSE.run : R.onFace ? POSE.haul : POSE.hang;
  if (limb7) ROPE247.n.limbUse++;
  put(P, src, 1); putLs(R, src, 1);
  P.armLX += -0.4 * sn; P.armRX += 0.4 * sn;
  if (R.mode === 'run') { P.legLX += 0.75 * sn; P.legRX -= 0.75 * sn; P.hipsY -= 0.04 * Math.abs(Math.cos(R.ph)); }
  else if (R.onFace) { P.legLX += 0.32 * sn; P.legRX -= 0.32 * sn; R.lsT[0] += 0.08 * sn; R.lsT[1] -= 0.08 * sn; }
  else { P.legLX += 0.14 * sn; P.legRX -= 0.14 * sn; P.torsoY = 0.1 * sn; }
  R.rate = 14;
  const o7 = ROPE247.on && R.out > 1e-3 ? R.out : 0;
  const x = R.x0 + R.dx * (R.s - o7), z = R.z0 + R.dz * (R.s - o7);
  if (R.swingIn) {
    if (R.s >= R.sEnd - 1e-3) {
      h.pos.set(x, R.y, z);
      ropeGround238(h);
      if (ROPE243.on && A.soft) {
        h.vel.set(R.dx * ROPE243.ease.step, 0, R.dz * ROPE243.ease.step);
        R.lastT = R.travelT; R.lastKind = 'step'; R.n.tops++;
        ev.push({ type: 'top241', kind: 'step', x, y: R.y, z });
        end(R);
        return;
      }
      if (ROPE243.on) { h.pos.set(R.x0 + R.dx * s0, y0, R.z0 + R.dz * s0); ropeGround238(h); ROPE243.n.eased++; }
      h.vel.set(R.dx * T.roll, 0, R.dz * T.roll);
      R.lastT = R.travelT; R.lastKind = 'roll'; R.n.rolls++;
      if (h.startDodge && ctx && ctx.sfx) { const st0 = h.st; h.startDodge(h.vel, true, ctx); h.st = st0; }
      ev.push({ type: 'top241', kind: 'roll', x, y: R.y, z });
      end(R);
    }
  } else if (A.top - R.y <= T.reach && R.sLip - R.s <= T.near) {
    h.pos.set(x, R.y, z);
    R.lastT = R.travelT; R.n.tops++;
    if (A.top - R.y <= 0.3) { R.lastKind = 'walk'; h.pos.set(x, R.y, z); ropeGround238(h); }
    else { R.lastKind = 'mantle'; ropeMantle238(h, A.lx, A.lz, A.top, ev); }
    ev.push({ type: 'top241', kind: R.lastKind, x, y: R.y, z });
    end(R);
  } else if (R.stuck > T.stuck) letGo(h, R, ev, 'stuck');
}
function rappelStep(h, R, dt, input, ev, P, H) {
  const C = ROPE241.rappel, A = R.a;
  h.vel.set(0, 0, 0);
  h.facing = Math.atan2(-R.dx, -R.dz);
  R.travelT += dt;
  if (input.dodge || input.jump) { R.usedGo = true; letGo(h, R, ev, 'let'); return; }
  if (!H) { letGo(h, R, ev, 'stuck'); return; }
  const step = C.v * dt, s0 = R.s, y0 = R.y;
  const lb9 = LIMB249.on && A.limb;
  let g1 = gAt(R, R.s + 0.2, H);
  if (lb9 && fin(g1)) g1 = limbFloor249(R.x0 + R.dx * (R.s + 0.2), R.z0 + R.dz * (R.s + 0.2), g1, R.y);
  const m = clamp(((fin(g1) ? g1 : R.y) - R.y) / 0.2, -12, 0);
  const s1 = Math.min(R.sEnd, R.s + Math.max(step / Math.hypot(1, m), C.out * dt));
  let gN = gAt(R, s1, H);
  if (fin(gN)) R.s = s1; else gN = gAt(R, R.s, H);
  if (!fin(gN)) gN = R.y;
  if (lb9) gN = limbFloor249(R.x0 + R.dx * R.s, R.z0 + R.dz * R.s, gN, R.y);
  const o7 = LEDGE387.live && R.out > 1e-3 ? R.out : 0;
  if (o7) { const gO = gAt(R, R.s + o7, H); if (fin(gO) && gO > gN && gO < R.y + VERT238.stepTol) gN = gO; }
  R.y = Math.max(gN, R.y - Math.sqrt(Math.max(0, step * step - (R.s - s0) * (R.s - s0))));
  if (!fin(R.s + R.y)) { R.s = s0; R.y = y0; R.n.nan++; letGo(h, R, ev, 'stuck'); return; }
  const trav = Math.hypot(R.s - s0, R.y - y0);
  R.stuck = trav < 1e-4 ? R.stuck + dt : 0;
  R.ph += trav / 0.7 * Math.PI;
  R.creak += trav;
  if (R.creak > C.rasp) { R.creak -= C.rasp; ev.push({ type: 'rasp241' }); }
  R.onFace = R.y - gN < 0.5;
  const x = R.x0 + R.dx * (R.s + o7), z = R.z0 + R.dz * (R.s + o7);
  R.len = Math.hypot(A.ax - x, A.ay - (R.y + 1.2), A.az - z);
  const over = smooth((A.ay - R.y) / 1.2), sn = Math.sin(R.ph);
  put(P, POSE.taut, 1 - over); put(P, POSE.rappel, over); putLs(R, POSE.rappel, over);
  P.legLX += 0.22 * sn * over; P.legRX -= 0.22 * sn * over; P.hipsY += 0.03 * Math.abs(sn) * over;
  R.rate = 12;
  const w = ENV.water ? ENV.water(x, z) : null;
  const wet = !!w && w.depth >= 0.9 && R.y <= w.surface - 0.7;
  if ((R.s >= R.sEnd - 1e-3 && R.y <= gN + 0.02) || wet || R.stuck > ROPE241.travel.stuck) {
    h.pos.set(x, R.y, z);
    ropeGround238(h);
    R.lastT = R.travelT; R.lastKind = wet ? 'water' : 'foot';
    ev.push({ type: 'top241', kind: 'foot', x, y: R.y, z });
    end(R);
  }
}
export function ropeAfter241(h, dt, px, pz, py, ev, hFn) {
  const R = rstate241(h), H = hFn || ENV.h;
  if (h.state !== 'rope241') return;
  const ph = R.phase;
  if (ph === 'windup' || ph === 'fly') {
    if (R.air) {
      R.vy = Math.max(-VERT238.vMax, R.vy - VERT238.g * dt);
      const ny = py + R.vy * dt, g = H ? supportH238(h.pos.x, h.pos.z, Math.max(py, ny) + 0.05, H) : -Infinity;
      if (ny <= g) {
        h.pos.y = py;
        ropeAir238(h, h.vel.x, R.vy, h.vel.z, false, true);
        R.n.late++;
        ev.push({ type: 'off241', kind: 'late' });
        end(R);
      } else h.pos.y = ny;
    } else if (R.wet && ROPE243.on && fin(py)) h.pos.y = py;
    else h.pos.y = H ? supportH238(h.pos.x, h.pos.z, py + VERT238.stepTol, H) : py;
  } else if (ph === 'taut' || ph === 'travel' || ph === 'rappel') {
    const o7 = R.side.o !== 0 ? sideAt247(R.side, R.s) : 0;
    h.pos.set(R.x0 + R.dx * R.s - R.dz * o7, R.y, R.z0 + R.dz * R.s + R.dx * o7);
    if (ROPE247.on && ENV.inRock && R.a.kind !== 'rappel') {
      const O = ROPE247.out;
      let need = 0;
      if (ph === 'travel' && R.mode !== 'run') for (; need < O.max; need += O.step) { if (!ENV.inRock(h.pos.x - R.dx * need, R.y + O.h, h.pos.z - R.dz * need) && !ENV.inRock(h.pos.x - R.dx * need, R.y + O.h2, h.pos.z - R.dz * need)) break; }
      R.out += (need - R.out) * (1 - Math.exp(-(need > R.out ? O.rate : O.back) * (dt > 0 ? dt : 0)));
      if (!fin(R.out)) R.out = 0;
      if (R.out > 1e-3) { h.pos.x -= R.dx * R.out; h.pos.z -= R.dz * R.out; ROPE247.n.outRock++; }
    } else if (LEDGE387.live && ENV.inRock && ph === 'rappel') {
      const O = ROPE247.out, D = LEDGE387.rope;
      let need = 0;
      if (R.a.ay - R.y > D.from) for (; need < D.max; need += O.step) {
        const x7 = h.pos.x + R.dx * (need - D.legs), z7 = h.pos.z + R.dz * (need - D.legs);
        if (!ENV.inRock(x7, R.y + O.h, z7) && !ENV.inRock(x7, R.y + O.h2, z7) && !ENV.inRock(x7, R.y + D.head, z7)) break;
      }
      R.out += (need - R.out) * (1 - Math.exp(-(need > R.out ? D.rate : O.back) * (dt > 0 ? dt : 0)));
      if (!fin(R.out)) R.out = 0;
      if (R.out > 1e-3) { h.pos.x += R.dx * R.out; h.pos.z += R.dz * R.out; }
    } else R.out = 0;
  }
  if (!fin(h.pos.x + h.pos.y + h.pos.z)) {
    R.n.nan++;
    h.pos.x = fin(px) ? px : 0; h.pos.z = fin(pz) ? pz : 0;
    const g = H ? H(h.pos.x, h.pos.z) : py;
    h.pos.y = fin(py) ? py : fin(g) ? g : 0;
    if (h.vel) h.vel.set(0, 0, 0);
    ropeGround238(h); end(R);
  }
}
export function ropeLegs241(h, dt) {
  const R = rstate241(h), O = h.out;
  if (!O) return;
  const k = 1 - Math.exp(-(R.rate || 12) * (dt > 0 ? dt : 0.016));
  R.ls[0] += (R.lsT[0] - R.ls[0]) * k; R.ls[1] += (R.lsT[1] - R.ls[1]) * k;
  if (!fin(R.ls[0])) R.ls[0] = 1;
  if (!fin(R.ls[1])) R.ls[1] = 1;
  O.legLS = clamp(R.ls[0], 0.55, 1); O.legRS = clamp(R.ls[1], 0.55, 1);
}
export function ropeCam241(h, dt) {
  const R = rstate241(h);
  const on = h.state === 'rope241' && (R.phase === 'fly' || R.phase === 'taut' || R.phase === 'travel' || R.phase === 'rappel');
  const aim = !on && R.aiming && R.aim.ok && R.aim.kind !== 'rappel';
  const k = 1 - Math.exp(-ROPE241.cam.rate * (dt > 0 ? dt : 0));
  R.camW += ((on || aim ? 1 : 0) - R.camW) * k;
  if (on) R.camLen += (Math.max(R.len, R.a.dist * 0.6) - R.camLen) * k;
  else if (aim) R.camLen += (R.aim.dist * 0.6 - R.camLen) * k;
  R.camFace += ((on && (R.phase === 'travel' || R.phase === 'rappel') ? 1 : 0) - R.camFace) * k;
  if (!fin(R.camW)) R.camW = 0;
  if (!fin(R.camFace)) R.camFace = 0;
  if (!fin(R.camLen)) R.camLen = 0;
  return R.camW;
}
export function ropeLook241(h, dt, out) {
  const R = rstate241(h), C = ROPE241.cam, act = h.state === 'rope241' && active(R), aim = !act && R.aiming && R.aim.ok;
  const A = act ? R.a : R.aim, rap = A.kind === 'rappel';
  const goal = act ? (rap ? C.lookDown : R.phase === 'windup' ? C.lookAim : C.look) : aim ? (rap ? C.lookDown : C.lookAim) : 0;
  const k = 1 - Math.exp(-C.lookRate * (dt > 0 ? dt : 0));
  if (goal > 0) {
    const tx = rap ? A.fx : A.ax, ty = rap ? A.fy + 1 : A.ay, tz = rap ? A.fz : A.az, P = R.lookP;
    if (!(R.lookW > 1e-3) || !fin(P[0] + P[1] + P[2])) { P[0] = tx; P[1] = ty; P[2] = tz; }
    else { P[0] += (tx - P[0]) * k; P[1] += (ty - P[1]) * k; P[2] += (tz - P[2]) * k; }
  }
  R.lookW += (goal - R.lookW) * k;
  if (!fin(R.lookW)) R.lookW = 0;
  out[0] = R.lookP[0]; out[1] = R.lookP[1]; out[2] = R.lookP[2];
  if (!fin(out[0] + out[1] + out[2])) return 0;
  if (ROPE247.on && R.lookW > 0) {
    const dy = out[1] - (h.pos.y + 1.45), cap = dy > ROPE247.cam.rise ? ROPE247.cam.rise / dy : 1;
    if (cap < 1 && fin(cap)) { if (R.lookW > cap) ROPE247.n.camHaul++; return Math.min(R.lookW, cap); }
  }
  return R.lookW;
}
export function readout241(h) {
  const R = rstate241(h), r2 = (v) => (fin(v) ? Math.round(v * 100) / 100 : null), A = active(R) ? R.a : R.aim;
  return { on: ROPE241.on, state: R.phase, aiming: R.aiming, onFace: R.onFace, mode: R.mode,
    anchor: A.ok || active(R) ? { kind: A.kind, x: r2(A.ax), y: r2(A.ay), z: r2(A.az), top: r2(A.top), dist: r2(A.dist) } : null,
    len: r2(R.len), s: r2(R.s), y: r2(R.y), hook: [r2(R.hook[0]), r2(R.hook[1]), r2(R.hook[2])], lastT: r2(R.lastT), lastKind: R.lastKind, n: { ...R.n } };
}
