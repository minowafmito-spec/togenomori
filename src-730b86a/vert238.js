import { MOVE239, wallState239, wallTick239, wallPress239 } from './move239.js';
const Q = typeof location !== 'undefined' ? location.search : '';
import { loss345 } from './set345.js';
import { SWIM238 } from './swim238.js';
import { LOOK242 } from './look242.js';
import { ROPE247, swimState247, swimStall247 } from './rope247.js';
import { REACH240, ledgeKind240, catchT240, airStepRefused240, landOk240, plunge240, groundPush240 } from './reach240.js';
import { EASY299, scr294, faceKeys299, CLIMB337 } from './climb294.js';
import { CLIMB294, rises294, scrambleV294, drain294, scrambleStart294, fallLine294 } from './climb294.js';
import { TREE295, trunkAt295, treeTop295, treeSeat295, canHold295, fallTime295, plungeMul295, plungeWay295, clearSpeed295 } from './tree295-data.js';
import { TREE327, perch327, way327, lead327, edge327, up327, down327, hang327 } from './tree327.js';
import { LEDGE387, top387, over387, on387 } from './ledge387.js';
export const FACE243 = !/[?&]rope243=0\b/.test(Q);
export const SHORE308 = { on: !/[?&]shore308=0\b/.test(Q), press: 0.3, sink: 1.0, n: { grabs: 0, downs: 0 } };
export const BUG340 = { on: !/[?&]bug340=0\b/.test(Q), stall: 2, move: 0.3, down: 0.2, hop: { up: 3.0, out: 3.2 }, far: 6, n: { lets: 0, stalls: 0, downs: 0 } };
export const VERT238 = {
  on: !/[?&]vert238=0\b/.test(Q),
  g: 21,
  vMax: 30,
  campZ: 15,
  jump: { prep: 0.08, apex: 1.05, runCarry: 1.0, walkFwd: 2.4, st: 10, airCtl: 1.4, airSpeed: 4.3, cool: 0.22 },
  land: { soft: 0.6, roll: 3.5, hard: 8, dmgFrom: 12, dmgPerM: 5, dmgMax: 0.35, T: [0.12, 0.3, 0.55, 0.95] },
  snap: { down: 1.25, pad: 0.06 },
  ledge: { min: 0.22, vault: 1.0, max: 2.4, airMax: 2.0, probe: [0.3, 2.1, 0.15], faceRise: 0.15, level: 0.14, near: 0.8, press: 0.18, vaultPress: 0.08, landIn: 0.25 },
  mantleT: [0.62, 0.9], vaultT: 0.36, climbMantleT: 0.85,
  climb: { minGrad: 1.73, press: 0.35, up: 1.2, down: 1.5, side: 0.9, stMove: 9, stHang: 4, standoff: 0.42, colStandoff: 0.34, reachTop: 1.7, maxH: 14,
    hopUp: 0.7, hopT: 0.26, hopSt: 12, leap: [3.2, 4.4], grip: 0.45, minRock: 0.6 },
  drop: { press: 0.3, probe: 0.55, h: 0.55 },
  stepTol: 0.32,
  seat243: 0.37,
  cam: { back: 1.1, pitch: 0.2, dist: 1, rate: 3, yawFor: 1.2, yawRate: 2.2 },
};
if (MOVE239.on) { VERT238.cam.pitch = MOVE239.cam.pitch; VERT238.cam.back = MOVE239.cam.back; VERT238.cam.dist = MOVE239.cam.dist; }
if (FACE243 && REACH240.on) REACH240.catch.max = Math.max(REACH240.catch.max, 3.85);
export const VRC238 = { free: false, standY: NaN, dropOK: false, grade: NaN, own: false, feetY: NaN, soft5: null, hand337: false };
export const VTOP238 = { on: false, y: NaN };
const ENV = { h: null, cols: null, blocked: null, climbable: null, inBounds: null, inRock: null, reach: null, water: null, seats247: null, hooks249: null, refuses: null, wet: null, camp: null, out387: null, seats295: [] };
export const camp294 = (x, z) => (CLIMB294.on && ENV.camp ? !!ENV.camp(x, z) : !(z > VERT238.campZ));
const maxH294 = () => (EASY299.on ? EASY299.climb.maxH : CLIMB294.on ? CLIMB294.climb.maxH : VERT238.climb.maxH);
const wet294 = () => !!(CLIMB294.on && ENV.wet && ENV.wet());
function landOk(top, lx, lz, hFn) {
  if (!REACH240.on || !ENV.reach) return true;
  const ok = landOk240(top, hFn ? hFn(lx, lz) : NaN, reach337(lx, lz));
  if (!ok) REACH240.n.landRefused++;
  return ok;
}
function reach337(x, z) {
  if (CLIMB337.on && z > CLIMB337.reachZ && (!ENV.inBounds || ENV.inBounds(x, z))) return Infinity;
  return ENV.reach ? ENV.reach(x, z) : Infinity;
}
function hands337(x, z) {
  if (CLIMB337.on && z > CLIMB337.reachZ) return (!ENV.inBounds || !!ENV.inBounds(x, z)) && !(ENV.rock247 && ENV.rock247(x, z));
  return !ENV.climbable || !!ENV.climbable(x, z);
}
export function setEnv238(o) { if (o) for (const k in o) ENV[k] = o[k]; return ENV; }
export const env238 = ENV;
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const clamp01 = (v) => clamp(v, 0, 1);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const IDX = { cols: null, n: -1, cells: new Map(), size: 4 };
const EMPTY = [];
const key238 = (i, j) => (i + 4096) * 8192 + (j + 4096);
function index238(cols) {
  if (!cols) return;
  if (cols === IDX.cols && cols.length === IDX.n) return;
  IDX.cols = cols; IDX.n = cols.length; IDX.cells.clear();
  const S = IDX.size;
  for (const c of cols) {
    if (!c || !fin(c.x + c.z + c.r)) continue;
    const R = c.r + 0.6;
    const i0 = Math.floor((c.x - R) / S), i1 = Math.floor((c.x + R) / S), j0 = Math.floor((c.z - R) / S), j1 = Math.floor((c.z + R) / S);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = key238(i, j);
      let a = IDX.cells.get(k);
      if (!a) { a = []; IDX.cells.set(k, a); }
      a.push(c);
    }
  }
}
export function colsAt238(x, z) {
  if (!fin(x + z)) return EMPTY;
  index238(ENV.cols);
  return IDX.cells.get(key238(Math.floor(x / IDX.size), Math.floor(z / IDX.size))) || EMPTY;
}
function inEdge294(c) {
  if (c.thorn294 || c.edge294) return false;
  if (c.in294 !== undefined) return c.in294;
  if (!ENV.cols) return false;
  const arr = colsAt238(c.x, c.z);
  let v = false;
  for (let i = 0; i < arr.length && !v; i++) { const e = arr[i]; v = !!(e.thorn294 || e.edge294) && Math.hypot(e.x - c.x, e.z - c.z) < e.r + 0.38; }
  c.in294 = v;
  return v;
}
export function topOf238(c, hFn) {
  if (!c) return NaN;
  if (CLIMB294.on && inEdge294(c)) return NaN;
  if (fin(c.top)) return c.top;
  if (c.top238 !== undefined) return c.top238;
  let t = NaN;
  const seat243 = FACE243 && c.f218 && c.low && !c.thin && !c.line && c.r <= VERT238.seat243;
  const skip = c.thin || c.line || c.fill236 || c.q231 || c.s218 || c.s223 || (c.f218 && !seat243) || c.npc || camp294(c.x, c.z);
  if (!skip && hFn) {
    const g = hFn(c.x, c.z);
    if (c.rock) t = g + clamp(c.r * 1.55, 0.45, 2.2);
    else if (c.low) t = g + clamp(c.r * 1.2, 0.3, 1.0);
  }
  c.top238 = fin(t) ? t : NaN;
  return c.top238;
}
export function seatTop247(x, z, g, maxTop, pad) {
  const S5 = ENV.seats295;
  for (let i = 0; i < S5.length; i++) { const s = S5[i], R = s.r + pad; if ((x - s.x) * (x - s.x) + (z - s.z) * (z - s.z) <= R * R && s.top <= maxTop && s.top > g) g = s.top; }
  const S = ENV.seats247;
  if (!S || !ROPE247.on) return g;
  for (let i = 0; i < S.length; i++) {
    const s = S[i], dx = x - s.x, dz = z - s.z, R = s.r + pad;
    if (dx * dx + dz * dz > R * R) continue;
    if (s.top <= maxTop && s.top > g) g = s.top;
  }
  return g;
}
let OFF5 = false;
export function supportH238(x, z, maxTop, hFn) {
  const h = hFn ? hFn(x, z) : 0;
  let g = fin(h) ? h : 0;
  const arr = colsAt238(x, z);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i], dx = x - c.x, dz = z - c.z, R = c.r + 0.12;
    if (dx * dx + dz * dz > R * R) continue;
    const t = topOf238(c, hFn);
    if (t <= maxTop && t > g) g = t;
  }
  if (LEDGE387.live && fin(maxTop)) g = over387(x, z, g, maxTop);
  return (ENV.seats247 || ENV.seats295.length) && !OFF5 && fin(maxTop) ? seatTop247(x, z, g, maxTop, 0.12) : g;
}
export function probeH238(x, z, hFn) {
  const h = hFn ? hFn(x, z) : 0;
  let g = fin(h) ? h : 0;
  const arr = colsAt238(x, z);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i], dx = x - c.x, dz = z - c.z;
    if (dx * dx + dz * dz > c.r * c.r) continue;
    let t = topOf238(c, hFn);
    if (!fin(t)) return Infinity;
    if (c.cone244 && c.r > c.cone244.r0) { const d = Math.sqrt(dx * dx + dz * dz); if (d > c.cone244.r0) t -= c.cone244.h * (d - c.cone244.r0) / (c.r - c.cone244.r0); }
    if (t > g) g = t;
  }
  return g;
}
export function ground238(x, z, hFn) {
  if (!VERT238.on || !VTOP238.on) return hFn(x, z);
  return supportH238(x, z, VTOP238.y + 0.05, hFn);
}
const SMP = new Float64Array(16);
export function probeLedge238(x, z, dx, dz, Y, hFn, out) {
  out.ok = false; out.H = NaN;
  if (!fin(x + z + dx + dz + Y)) return out;
  const P = VERT238.ledge, s0 = P.probe[0], st = P.probe[2], n = Math.min(SMP.length, Math.floor((P.probe[1] - s0) / st + 1e-6) + 1);
  for (let i = 0; i < n; i++) { const s = s0 + i * st; SMP[i] = probeH238(x + dx * s, z + dz * s, hFn); if (LEDGE387.live) SMP[i] = over387(x + dx * s, z + dz * s, SMP[i], Infinity); }
  let i0 = -1;
  for (let i = 0; i < n; i++) {
    const v = SMP[i], rise = i === 0 ? (v - Y) * st / s0 : v - SMP[i - 1];
    if (v - Y > P.min && rise > P.faceRise) { i0 = i; break; }
  }
  if (i0 < 0 || !fin(SMP[i0]) || s0 + i0 * st > P.near) return out;
  for (let j = i0; j + 2 < n; j++) {
    const a = SMP[j], b = SMP[j + 1], c = SMP[j + 2];
    if (!fin(a + b + c)) return out;
    if (Math.abs(b - a) < P.level && Math.abs(c - b) < P.level) {
      const top = Math.max(a, b);
      out.top = top; out.H = top - Y; out.faceS = s0 + i0 * st;
      out.landS = Math.max(s0 + (j + 1) * st, out.faceS + P.landIn + 0.1);
      out.lx = x + dx * out.landS; out.lz = z + dz * out.landS;
      out.ok = out.H > P.min && fin(out.lx + out.lz + out.H);
      return out;
    }
  }
  return out;
}
export function climbFace238(x, z, dx, dz, Y, hFn, out, cone5 = TREE295.hold.face) {
  out.ok = false; out.kind = ''; out.c = null; out.wall = false;
  if (!fin(x + z + dx + dz + Y)) return out;
  const C = VERT238.climb, L = VERT238.ledge;
  const arr = colsAt238(x + dx * 0.5, z + dz * 0.5);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i];
    if (c.tree295 && TREE295.on) {
      const tx = c.x - x, tz = c.z - z, td = Math.hypot(tx, tz);
      if (!(td > 1e-3) || td > c.r + 0.38 + TREE295.hold.reach || (tx * dx + tz * dz) / td < cone5) continue;
      if (camp294(c.x, c.z) || (CLIMB294.on && inEdge294(c)) || !canHold295(c.tree295, Y)) continue;
      out.ok = true; out.kind = 'tree'; out.c = c; out.nx = -tx / td; out.nz = -tz / td;
      return out;
    }
    const body240 = REACH240.on && c.climb240;
    if (!(c.rock || body240) || !(c.r >= (body240 ? REACH240.top.minR : C.minRock)) || camp294(c.x, c.z)) continue;
    const ex = c.x - x, ez = c.z - z, d = Math.hypot(ex, ez);
    if (!(d > 1e-3) || d > c.r + 0.38 + 0.1) continue;
    if ((ex * dx + ez * dz) / d < 0.6) continue;
    const t = topOf238(c, hFn);
    if (!(t - Y > L.max)) continue;
    if (!hands337(c.x, c.z)) continue;
    out.ok = true; out.kind = 'col'; out.c = c; out.nx = -ex / d; out.nz = -ez / d;
    return out;
  }
  if (!hFn) return out;
  let gx = 0, gz = 0, gl = 0, mx = x, mz = z;
  for (let q = 0; q < 2; q++) {
    const s = q ? 1.0 : 0.65;
    const px = x + dx * s, pz = z + dz * s, e = 0.25;
    const ax = (hFn(px + e, pz) - hFn(px - e, pz)) / (2 * e), az = (hFn(px, pz + e) - hFn(px, pz - e)) / (2 * e), al = Math.hypot(ax, az);
    if (fin(al) && al > gl) { gx = ax; gz = az; gl = al; mx = px; mz = pz; }
  }
  if (!fin(gl) || gl < C.minGrad) return out;
  const nx = -gx / gl, nz = -gz / gl;
  if (-(nx * dx + nz * dz) < (EASY299.on ? EASY299.face : 0.5)) return out;
  const a = Math.max(hFn(x + dx * 0.45, z + dz * 0.45), hFn(x + dx * 0.75, z + dz * 0.75));
  if (!(a - Y > 0.25)) return out;
  if (CLIMB294.on && edgeAhead294(x, z, dx, dz)) return out;
  const W4 = CLIMB294.climb.within;
  if (CLIMB294.on ? !rises294(Y, hFn(x + dx * W4 * 0.5, z + dz * W4 * 0.5), hFn(x + dx * W4 * 0.75, z + dz * W4 * 0.75), hFn(x + dx * W4, z + dz * W4)) : !(hFn(x + dx * 1.6, z + dz * 1.6) - Y > L.max)) return out;
  if (ENV.climbable) {
    let wx = mx, wz = mz, no = !hands337(mx, mz);
    if (!no && MOVE239.on) {
      const D = MOVE239.wall.deep;
      for (let q = 0; q < D.length && !no; q++) { wx = x + dx * D[q]; wz = z + dz * D[q]; no = !hands337(wx, wz); }
    }
    if (no) { out.wall = true; out.wx = wx; out.wz = wz; return out; }
  }
  out.ok = true; out.kind = 'terrain'; out.nx = nx; out.nz = nz;
  return out;
}
export function faceContact238(x, z, nx, nz, hy, hFn, out) {
  out.ok = false;
  if (!fin(x + z + nx + nz + hy) || !hFn) return out;
  const sx = x + nx * 0.5, sz = z + nz * 0.5, step = 0.08;
  let prev = 0;
  for (let s = 0; s <= 3.0; s += step) {
    const h = hFn(sx - nx * s, sz - nz * s);
    if (fin(h) && h >= hy) {
      let a = prev, b = s;
      for (let q = 0; q < 5; q++) { const m = (a + b) / 2; if (hFn(sx - nx * m, sz - nz * m) >= hy) b = m; else a = m; }
      out.x = sx - nx * b; out.z = sz - nz * b; out.d = b - 0.5; out.ok = fin(out.x + out.z);
      return out;
    }
    prev = s;
  }
  return out;
}
export function vstate238(h) {
  if (h.v238) return h.v238;
  h.v238 = {
    phase: 'ground', air: false, vy: 0, y: NaN, peakY: NaN, t: 0, rate: 12, cool: 0, ext: 0,
    press: 0, cpress: 0, dropT: 0, jumpY: NaN, apexH: 0, lastLedgeH: NaN, lastFallH: 0, lastLand: '', climbT: 0,
    knocked: false, hard: false, usedJump: false, landT: 0.12, landK: 0, run: 0, walkOff: false, onTop: false,
    m: { x0: 0, z0: 0, y0: 0, wx: 0, wz: 0, x1: 0, z1: 0, y1: 0, T: 0.6, vault: false, fromClimb: false, H: 0 },
    cl: { kind: '', c: null, nx: 0, nz: 1, x: 0, z: 0, Y: 0, y0: 0, ph: 0, grip: 0, hop: 0, enter: 0, ex: 0, ez: 0, yawT: 0 },
    ls: [1, 1], lsT: [1, 1], pose: {}, n: { jumps: 0, mantles: 0, vaults: 0, climbs: 0, lands: 0, hard: 0, slips: 0, ext: 0, nan: 0 },
    camW: 0,
    w239: wallState239(),
    spress: 0, scool: 0, sc: { t: 0, idle: 0, easy: 0, stall: 0, no: 0, rt: 0, ok: true, ph: 0, grip: 0, px: 0, pz: 0, py: 0, y0: 0, flat: 0, dust: 0 },
  };
  return h.v238;
}
const ZERO2 = { x: 0, y: 0 };
const PL = { ok: false, H: NaN, top: 0, faceS: 0, landS: 0, lx: 0, lz: 0 };
const CF = { ok: false, kind: '', c: null, nx: 0, nz: 0, wall: false, wx: 0, wz: 0 };
const FC = { ok: false, x: 0, z: 0, d: 0 };
function startMantle(h, V, x1, z1, y1, H, vault, fromClimb, ev) {
  const M = V.m, L = VERT238.ledge;
  if (LEDGE387.live) { const t7 = top387(x1, z1); if (t7 > y1 && t7 <= y1 + LEDGE387.skirt.up) { H += t7 - y1; y1 = t7; } }
  M.x0 = h.pos.x; M.z0 = h.pos.z; M.y0 = h.pos.y;
  M.x1 = x1; M.z1 = z1; M.y1 = y1; M.H = H; M.vault = vault; M.fromClimb = fromClimb; M.rev = false; M.rev337 = false;
  { const g0 = ENV.h ? ENV.h(M.x0, M.z0) : NaN; M.low = fin(g0) ? Math.max(0, g0 - M.y0) : 0; }
  const dx = x1 - M.x0, dz = z1 - M.z0, d = Math.hypot(dx, dz);
  const ux = d > 1e-4 ? dx / d : Math.sin(h.facing), uz = d > 1e-4 ? dz / d : Math.cos(h.facing);
  const back = fromClimb ? 0 : Math.max(0, d - L.landIn - 0.55);
  M.wx = M.x0 + ux * back; M.wz = M.z0 + uz * back;
  M.T = vault ? VERT238.vaultT : fromClimb ? VERT238.climbMantleT : VERT238.mantleT[0] + (VERT238.mantleT[1] - VERT238.mantleT[0]) * clamp01((H - L.vault) / (L.max - L.vault));
  M.catch = !vault && !fromClimb && REACH240.on && H > L.max;
  if (M.catch) { M.T = catchT240(H, L.max); h.st = Math.max(0, h.st - (EASY299.on ? EASY299.catchSt : REACH240.catch.st)); h.stDelay = Math.max(h.stDelay, 0.6); REACH240.n.catches++; }
  if (EASY299.on && !vault) M.T *= EASY299.mantle;
  if (d > 1e-4) h.facing = Math.atan2(ux, uz);
  h.state = 'vert'; V.phase = vault ? 'vault' : 'mantle'; V.t = 0; V.air = false; V.vy = 0;
  h.vel.set(0, 0, 0);
  V.lastLedgeH = H;
  if (vault) V.n.vaults++; else V.n.mantles++;
  ev.push({ type: vault ? 'vault238' : 'mantle238', h: H, fromClimb, catch: M.catch });
}
const RV = { cl: { kind: '', c: null, nx: 0, nz: 1, x: 0, z: 0, Y: 0 } };
const PLR = { ok: false, H: NaN, top: 0, faceS: 0, landS: 0, lx: 0, lz: 0 };
export function climbRoute238(x, z, f, Y, hFn) {
  const C = VERT238.climb;
  if (!f || !f.ok || !hFn || !fin(x + z + Y)) return false;
  if (f.kind === 'tree') return canHold295(f.c && f.c.tree295, Y);
  if (f.kind === 'col') { const t = topOf238(f.c, hFn); return fin(t) && t - Y <= maxH294() + C.reachTop; }
  const K = RV.cl;
  K.kind = 'terrain'; K.c = null; K.nx = f.nx; K.nz = f.nz; K.x = x; K.z = z; K.Y = Y; K.so243 = 0;
  const st = REACH240.route.step;
  for (let y = Y, yM = Y + maxH294() + 1e-6; y <= yM; y += st) {
    if (!climbPlace(null, RV, y, K.x, K.z, hFn)) return y > Y && easedOff294(K, y, hFn);
    topOut387(K, y, hFn, PLR);
    if (PLR.ok && PLR.H <= C.reachTop) {
      return (!ENV.inBounds || ENV.inBounds(PLR.lx, PLR.lz)) && hands337(PLR.lx, PLR.lz) && landOk(PLR.top, PLR.lx, PLR.lz, hFn);
    }
  }
  return false;
}
function startClimb(h, V, f, ev, o337 = 0) {
  const K = V.cl;
  K.kind = f.kind; K.c = f.c; K.nx = f.nx; K.nz = f.nz;
  K.so243 = 0;
  if (f.kind === 'tree') { K.seat5 = treeSeat295(f.c.tree295); K.top5 = treeTop295(f.c.tree295); K.up5 = 0; K.still5 = 0; K.jolt5 = 0; TREE295.n.holds++; }
  K.g7 = f.kind === 'tree' ? perch327(f.c.tree295) : null; K.down7 = 0;
  if (K.g7) { K.seat5 = way327(K.g7, f.nx, f.nz, WO7) || K.seat5; ENV.seats295.length = 0; }
  K.Y = h.pos.y; K.y0 = h.pos.y; K.x = h.pos.x; K.z = h.pos.z; K.ph = 0; K.grip = 0; K.hop = 0; K.enter = 0; K.ex = h.pos.x; K.ez = h.pos.z; K.yawT = 0;
  h.facing = Math.atan2(-f.nx, -f.nz);
  h.state = 'vert'; V.phase = 'climb'; V.t = 0; V.air = false; V.vy = 0; V.climbT = 0;
  h.vel.set(0, 0, 0);
  h.stDelay = Math.max(h.stDelay, 0.5);
  V.n.climbs++;
  V.hand337 = true;
  ev.push({ type: 'grab238', kind: f.kind });
  if (!climbPlace(h, V, K.Y, K.x, K.z, ENV.h || null) && o337 > 0 && ENV.h) climbPlace(h, V, K.Y, K.x - f.nx * o337, K.z - f.nz * o337, ENV.h);
  K.noTop337 = false;
  K.st340 = 0;
}
function climbPlace(h, V, Y, x, z, hFn) {
  const K = V.cl, C = VERT238.climb;
  if (K.kind === 'tree') {
    const c = K.c, t = c && c.tree295;
    if (!t || !trunkAt295(t, Y + TREE295.hold.chest, TK5).ok) return false;
    let ex = x - TK5.x, ez = z - TK5.z, d = Math.hypot(ex, ez);
    if (!(d > 1e-4)) { ex = K.nx; ez = K.nz; d = 1; }
    const g = hFn ? hFn(c.x, c.z) : NaN, k = fin(g) ? clamp01((Y - g) / 1.1) : 1;
    const R = Math.max(TK5.r + TREE295.hold.standoff, (c.r + 0.38) * (1 - k) + (TK5.r + TREE295.hold.standoff) * k);
    const cx = TK5.x + (ex / d) * R, cz = TK5.z + (ez / d) * R;
    if (!fin(cx + cz + Y) || (ENV.inBounds && !ENV.inBounds(cx, cz))) return false;
    K.nx = ex / d; K.nz = ez / d; K.x = cx; K.z = cz; K.Y = Y; K.r5 = TK5.r;
    return true;
  }
  if (K.kind === 'col') {
    const c = K.c;
    if (!c) return false;
    let ex = x - c.x, ez = z - c.z, d = Math.hypot(ex, ez);
    if (!(d > 1e-4)) { ex = K.nx; ez = K.nz; d = 1; }
    const R = c.r + C.colStandoff, cx = c.x + (ex / d) * R, cz = c.z + (ez / d) * R;
    if (!fin(cx + cz + Y) || (ENV.inBounds && !ENV.inBounds(cx, cz))) return false;
    K.nx = ex / d; K.nz = ez / d; K.x = cx; K.z = cz; K.Y = Y;
    return true;
  }
  if (!faceContact238(x, z, K.nx, K.nz, Y + 0.9, hFn, FC).ok) return false;
  if (FC.d > 1.4 + (FACE243 && K.so243 > 0 ? K.so243 : 0)) return false;
  const e = 0.3, gx = (hFn(FC.x + e, FC.z) - hFn(FC.x - e, FC.z)) / (2 * e), gz = (hFn(FC.x, FC.z + e) - hFn(FC.x, FC.z - e)) / (2 * e), gl = Math.hypot(gx, gz);
  if (!fin(gl) || gl < C.minGrad * 0.7) return false;
  if (!hands337(FC.x, FC.z)) return false;
  let nx = K.nx + (-gx / gl - K.nx) * 0.35, nz = K.nz + (-gz / gl - K.nz) * 0.35;
  const nl = Math.hypot(nx, nz);
  if (!(nl > 1e-3)) return false;
  nx /= nl; nz /= nl;
  let so = C.standoff;
  if (ENV.inRock) for (let k = 0, n7 = LEDGE387.live ? 16 : 8; k < n7 && (ENV.inRock(FC.x + nx * so, Y + 1.25, FC.z + nz * so) || ENV.inRock(FC.x + nx * so, Y + 0.6, FC.z + nz * so)); k++) so += 0.12;
  const rx = FC.x + nx * so, rz = FC.z + nz * so;
  if (!fin(rx + rz) || (ENV.inBounds && !ENV.inBounds(rx, rz))) return false;
  K.nx = nx; K.nz = nz; K.x = rx; K.z = rz; K.Y = Y;
  K.so243 = so - C.standoff; K.fx243 = FC.x + nx * C.standoff; K.fz243 = FC.z + nz * C.standoff;
  return true;
}
const ledgeX243 = (K) => (FACE243 && K.kind !== 'col' && K.so243 > 0 && fin(K.fx243) ? K.fx243 : K.x);
const ledgeZ243 = (K) => (FACE243 && K.kind !== 'col' && K.so243 > 0 && fin(K.fz243) ? K.fz243 : K.z);
function topOut387(K, Y, hFn, out) {
  if (LEDGE387.live && K.kind !== 'col') {
    probeLedge238(K.x, K.z, -K.nx, -K.nz, Y, hFn, out);
    if (out.ok && out.H <= VERT238.climb.reachTop && Math.abs(top387(out.lx, out.lz) - out.top) < 0.3) return out;
  }
  return probeLedge238(ledgeX243(K), ledgeZ243(K), -K.nx, -K.nz, Y, hFn, out);
}
const TK5 = { ok: false, x: 0, z: 0, r: 0, y: 0 };
const WAY5 = [0, 0], WO7 = [0], ST7 = [0, 0], DN7 = { way: null, step: null, x: 0, y: 0, z: 0 };
function seatOn295(c, s) {
  const A = ENV.seats295, G = c ? perch327(c.tree295) : null;
  A.length = 0;
  if (G) { for (let i = 0; i < G.stand.length; i++) A.push(G.stand[i]); return; }
  if (c && s) A.push({ x: s.x, z: s.z, r: s.r, top: s.y, c });
}
export function seatUnder295(x, y, z) {
  const A = ENV.seats295, B = ROPE247.on ? ENV.seats247 : null;
  for (let i = 0; i < A.length; i++) { const s = A[i]; if (Math.abs(s.top - y) < 0.12 && Math.hypot(x - s.x, z - s.z) <= s.r + 0.14) return s; }
  if (B) for (let i = 0; i < B.length; i++) { const s = B[i]; if (Math.abs(s.top - y) < 0.12 && Math.hypot(x - s.x, z - s.z) <= s.r + 0.14) return s; }
  return null;
}
function leapTree295(h, V, input, ev) {
  const K = V.cl, C = VERT238.climb;
  let dx = fin(input.yaw) ? -Math.sin(input.yaw) : K.nx, dz = fin(input.yaw) ? -Math.cos(input.yaw) : K.nz;
  const o = dx * K.nx + dz * K.nz;
  if (o < 0.15) { dx = K.nx; dz = K.nz; }
  leaveClimb(h, V, C.leap[1], 0, ev, 'leap');
  h.vel.set(dx * TREE295.leap, 0, dz * TREE295.leap); h.facing = Math.atan2(dx, dz);
  TREE295.n.leaps++;
}
export function jolt295(h, k = 1) {
  const V = h && h.v238;
  if (!V || !TREE295.at || !TREE295.aloft) return false;
  if (h.state === 'vert' && V.phase === 'climb' && V.cl.kind === 'tree') { V.cl.jolt5 = TREE295.jolt.t; V.cl.jk5 = clamp(k, 0, 1.5); }
  TREE295.n.jolts++;
  return true;
}
function under295(x, y, z) { return ENV.h ? y - supportH238(x, z, y - 0.3, ENV.h) : 0; }
function ready295(h, input) {
  return TREE295.on && ((!!input.attack && h.attackReady !== false) || h.v238.atk5 > 0) && !!h.plungeHit295 && under295(h.pos.x, h.pos.y, h.pos.z) >= TREE295.plunge.min;
}
function startPlunge295(h, V, input, ctx, ev, spring) {
  const P5 = TREE295.plunge, K = V.pl5 || (V.pl5 = { t: 0, left: 0, cut: false, y0: 0, tx: NaN, tz: NaN, gap: P5.gap, fx: 0, fz: 1, aim: false, clear: 0, tree: null });
  const x = h.pos.x, y = h.pos.y, z = h.pos.z, climbing = V.phase === 'climb';
  let fx = fin(input.yaw) ? -Math.sin(input.yaw) : Math.sin(h.facing), fz = fin(input.yaw) ? -Math.cos(input.yaw) : Math.cos(h.facing);
  const a = ctx && (ctx.plungeAt || ctx.aimAt);
  K.tx = NaN; K.tz = NaN; K.aim = false; K.gap = a && fin(a.gap) ? a.gap : P5.gap;
  if (a && fin(a.x + a.z)) {
    const ax = a.x - x, az = a.z - z, ad = Math.hypot(ax, az);
    if (ad < P5.pull + K.gap && (ad < 1.6 || (ax * fx + az * fz) / ad > 0.2)) { K.tx = a.x; K.tz = a.z; K.aim = true; if (ad > 0.2) { fx = ax / ad; fz = az / ad; } }
  }
  if (climbing && !K.aim && fx * V.cl.nx + fz * V.cl.nz < 0.15) { fx = V.cl.nx; fz = V.cl.nz; }
  K.t = 0; K.cut = false; K.y0 = y; K.fx = fx; K.fz = fz; V.atk5 = 0;
  const vy = spring ? P5.v0 : V.vy, s5 = spring && !climbing ? seatUnder295(x, y, z) : null;
  K.clear = 0; K.tree = climbing ? V.cl.c.tree295 || null : s5 && s5.c ? s5.c.tree295 : null;
  OFF5 = !!s5;
  K.left = fallTime295(y, vy, VERT238.g, y - under295(x, y, z));
  if (spring) { plungeWay295(x, z, K.tx, K.tz, K.left, fx, fz, P5.v0, WAY5, K.gap); h.vel.set(WAY5[0], 0, WAY5[1]); V.peakY = y; V.jumpY = NaN; TREE295.n.leaps++; }
  if (s5) {
    const R = s5.c && !s5.g7 ? Math.max(s5.r + 0.18, fin(s5.c.r) ? s5.c.r + 0.38 : 0) : s5.r + 0.18, v = Math.min(P5.speed, clearSpeed295(x - s5.x, z - s5.z, fx, fz, R, P5.v0, VERT238.g)), l = Math.hypot(fx, fz) || 1;
    if (v > (h.vel.x * fx + h.vel.z * fz) / l) { h.vel.set(fx / l * v, 0, fz / l * v); K.clear = 0.9 * 2 * P5.v0 / VERT238.g; }
  }
  h.state = 'vert'; V.phase = 'plunge'; V.t = 0; V.air = true; V.vy = vy; V.knocked = false; V.hard = false;
  h.attackReady = false;
  if (h.plungeUp295) h.plungeUp295(ctx);
  TREE295.n.plunges++;
  ev.push({ type: 'plunge295', k: 'up', spring: !!spring });
}
function plungeStep295(h, V, dt, input, wish, hasMove, ctx, ev, P) {
  const P5 = TREE295.plunge, K = V.pl5;
  K.t += dt;
  const x = h.pos.x, y = h.pos.y, z = h.pos.z;
  const a = K.aim && ctx && (ctx.plungeAt || ctx.aimAt);
  if (a && fin(a.x + a.z) && Math.hypot(a.x - K.tx, a.z - K.tz) < 6 * dt + 0.3) { K.tx = a.x; K.tz = a.z; }
  K.left = fallTime295(y, V.vy, VERT238.g, y - under295(x, y, z));
  if (K.t < K.clear) {   } else if (K.aim) {
    plungeWay295(x, z, K.tx, K.tz, K.left, K.fx, K.fz, Math.hypot(h.vel.x, h.vel.z), WAY5, K.gap);
    const m = P5.bend * dt, ex = WAY5[0] - h.vel.x, ez = WAY5[1] - h.vel.z, el = Math.hypot(ex, ez), k = el > m ? m / el : 1;
    h.vel.x += ex * k; h.vel.z += ez * k;
    const ax = K.tx - x, az = K.tz - z;
    if (Math.hypot(ax, az) > 0.3) { K.fx = ax; K.fz = az; }
  } else if (hasMove) { const k = 1 - Math.exp(-VERT238.jump.airCtl * dt), sp = Math.max(2, Math.hypot(h.vel.x, h.vel.z)); h.vel.x += (wish.x * sp - h.vel.x) * k; h.vel.z += (wish.z * sp - h.vel.z) * k; }
  { let d = Math.atan2(K.fx, K.fz) - h.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); h.facing += clamp(d, -P5.turn * dt, P5.turn * dt); }
  if (!K.cut && K.left <= P5.cut) { K.cut = true; if (h.plungeCut295) h.plungeCut295(ctx, ev); }
  if (h.plungePose295) h.plungePose295(P, K.t, K.cut ? clamp01(1 - K.left / P5.cut) : 0);
  if (K.cut) ev.push({ type: 'trail', active: true, strength: 0.85, look: h.trailLook });
  const up = clamp01(V.vy / 4);
  V.lsT[0] = 0.74 + 0.12 * (1 - up); V.lsT[1] = 0.86;
  V.rate = K.cut ? 60 : 16;
}
function leaveClimb(h, V, vy, outV, ev, kind) {
  const K = V.cl;
  V.phase = 'air'; V.air = true; V.vy = vy; V.t = 0; V.peakY = h.pos.y; V.knocked = kind === 'slip';
  h.vel.set(K.nx * outV, 0, K.nz * outV);
  if (kind === 'leap') h.facing = Math.atan2(K.nx, K.nz);
  if (kind === 'slip') V.n.slips++;
  ev.push({ type: kind + '238' });
}
function exitToMove(h, V) {
  h.state = 'move'; h.t = 0; V.phase = 'ground'; V.t = 0; V.knocked = false; V.hard = false;
}
function refused294(x, z, dx, dz, grade, H) {
  const s = CLIMB294.scramble.step, bx = x + dx * s, bz = z + dz * s;
  if (ENV.refuses) return !!ENV.refuses(x, z, bx, bz, grade);
  return (H(bx, bz) - H(x, z)) / s > (grade > 0 ? grade : CLIMB294.walk);
}
function scrambleRoute294(x, z, dx, dz, H) {
  const st = 0.3, h0 = H(x, z), far = EASY299.on ? EASY299.scramble.look : 18;
  let hp = h0;
  if (!fin(h0)) return false;
  for (let s = st; s <= far; s += st) {
    const qx = x + dx * s, qz = z + dz * s, hq = H(qx, qz);
    if (!fin(hq) || (ENV.inBounds && !ENV.inBounds(qx, qz))) return false;
    const g = (hq - hp) / st;
    if (g >= CLIMB294.hands * 1.15) return hq - h0 > 0.3 && hands337(qx, qz);
    if (g <= CLIMB294.walk * 0.9 && hq - h0 > 0.25) return !ENV.reach || !REACH240.on || hq <= reach337(qx, qz) + REACH240.wall.over;
    if (g < -0.3) return false;
    hp = hq;
  }
  return false;
}
const EO4 = [0, 0, 0];
function easedOff294(K, y, H) {
  if (!CLIMB294.on || !H || K.kind === 'col') return false;
  const ux = -K.nx, uz = -K.nz, G = VERT238.climb.minGrad * 0.7;
  for (let s = 0.1; s <= 2.01; s += 0.1) {
    const qx = K.x + ux * s, qz = K.z + uz * s, hq = H(qx, qz);
    if (!fin(hq)) return false;
    if (hq < y - 0.3) continue;
    if (hq - y > VERT238.climb.reachTop) return false;
    if ((H(qx + ux * 0.4, qz + uz * 0.4) - hq) / 0.4 >= G) continue;
    const lx = qx + ux * 0.3, lz = qz + uz * 0.3, top = H(lx, lz);
    if (!fin(top) || (ENV.inBounds && !ENV.inBounds(lx, lz)) || !hands337(lx, lz)) return false;
    EO4[0] = lx; EO4[1] = lz; EO4[2] = top;
    if ((H(lx + ux * 0.6, lz + uz * 0.6) - top) / 0.6 <= CLIMB294.walk * 0.9) return !ENV.reach || !REACH240.on || top <= reach337(lx, lz) + REACH240.wall.over;
    return scrambleRoute294(lx, lz, ux, uz, H);
  }
  return false;
}
function edgeAhead294(x, z, dx, dz) {
  const arr = colsAt238(x + dx * 0.5, z + dz * 0.5);
  for (let i = 0; i < arr.length; i++) {
    const c = arr[i];
    if (!(c.thorn294 || c.edge294 || inEdge294(c))) continue;
    const ex = c.x - x, ez = c.z - z;
    if (Math.hypot(ex, ez) < c.r + 0.38 + 0.3 && ex * dx + ez * dz > 0) return true;
  }
  return false;
}
function scrambleAhead294(x, z, dx, dz, H) {
  const S = scr294(), ha = H(x, z), hb = H(x + dx * S.ahead, z + dz * S.ahead);
  if (edgeAhead294(x, z, dx, dz)) return false;
  if (!scrambleStart294(ha, hb, S.ahead, refused294(x, z, dx, dz, NaN, H), !refused294(x, z, dx, dz, CLIMB294.hands * S.give, H))) return false;
  return scrambleRoute294(x, z, dx, dz, H);
}
function startScramble294(h, V, ev) {
  const K = V.sc;
  K.t = 0; K.idle = 0; K.easy = 0; K.stall = 0; K.no = 0; K.rt = 0.3; K.ok = true; K.ph = 0; K.grip = 0;
  K.px = h.pos.x; K.pz = h.pos.z; K.py = h.pos.y; K.y0 = h.pos.y; K.flat = 0; K.dust = 0;
  h.state = 'vert'; V.phase = 'scramble'; V.t = 0; V.air = false; V.vy = 0; V.spress = 0;
  h.vel.multiplyScalar(EASY299.on ? EASY299.scramble.keep : 0.4);
  if (!EASY299.on) h.stDelay = Math.max(h.stDelay, 0.5);
  V.n.scrambles = (V.n.scrambles || 0) + 1; CLIMB294.n.scrambles++;
  ev.push({ type: 'scramble238' });
}
function endScramble294(h, V, ev, topped) {
  const up = h.pos.y - V.sc.y0;
  exitToMove(h, V);
  if (topped && up > 0.5) { CLIMB294.n.tops++; ev.push({ type: 'scrambleTop238', h: up }); }
}
function startSlide294(h, V, ev) {
  const K = V.sc;
  V.phase = 'slide'; V.t = 0; K.stall = 0; K.flat = 0; K.dust = 0; K.px = h.pos.x; K.pz = h.pos.z; K.py = h.pos.y;
  V.n.slides = (V.n.slides || 0) + 1; CLIMB294.n.slides++;
  ev.push({ type: 'slide238' });
}
const FL4 = [0, 0];
const CF4 = { ok: false, kind: '', c: null, nx: 0, nz: 0, wall: false, wx: 0, wz: 0 };
function scrambleStep294(h, V, dt, input, wish, hasMove, ev, P) {
  const S = scr294(), K = V.sc, H = ENV.h;
  K.t += dt;
  if (input.jump || input.dodge || input.attack || !H) { endScramble294(h, V, ev, false); return; }
  const x = h.pos.x, z = h.pos.z;
  const trav = Math.hypot(x - K.px, z - K.pz), trav3 = Math.hypot(trav, h.pos.y - K.py);
  K.px = x; K.pz = z; K.py = h.pos.y;
  const wl = Math.hypot(wish.x, wish.z);
  if (!hasMove || !(wl > 0.2)) {
    h.vel.multiplyScalar(Math.exp(-14 * dt));
    K.idle += dt; K.stall = 0;
    if (K.idle > S.idle) { endScramble294(h, V, ev, false); return; }
    scramblePose294(V, P, K.ph);
    return;
  }
  K.idle = 0;
  const dx = wish.x / wl, dz = wish.z / wl;
  const ha = H(x, z), gd = (H(x + dx * S.step, z + dz * S.step) - ha) / S.step;
  const walkNo = refused294(x, z, dx, dz, NaN, H);
  if (gd < S.back) { endScramble294(h, V, ev, false); return; }
  if (!walkNo && (H(x + dx * 0.9, z + dz * 0.9) - ha) / 0.9 <= CLIMB294.walk * 0.9) {
    K.easy += dt;
    if (K.easy >= S.easy) { endScramble294(h, V, ev, true); return; }
  } else K.easy = 0;
  K.rt -= dt;
  if (K.rt <= 0) { K.rt = 0.3; K.ok = !walkNo || scrambleRoute294(x, z, dx, dz, H); }
  if (!K.ok) {
    h.vel.multiplyScalar(Math.exp(-14 * dt));
    K.no += dt;
    if (K.no > 0.4) { V.scool = S.cool * 3; CLIMB294.n.refused++; endScramble294(h, V, ev, false); return; }
    scramblePose294(V, P, K.ph);
    return;
  }
  K.no = 0;
  const fast = EASY299.on && !!input.sprint && h.st > 1;
  const want = scrambleV294(gd) * (fast ? S.fast : 1), held = trav < 0.3 * want * dt;
  K.stall = held ? K.stall + dt : Math.max(0, K.stall - dt);
  if (EASY299.on) {
    if (fast) { h.st = Math.max(0, h.st - S.fastSt * dt); h.stDelay = Math.max(h.stDelay, 0.4); }
  } else {
    h.st -= drain294(S.st, wet294()) * (held ? 0.3 : 1) * dt; h.stDelay = Math.max(h.stDelay, 0.5);
    if (h.st <= 0) { h.st = 0; startSlide294(h, V, ev); return; }
  }
  if (K.stall >= S.stall) {
    K.stall = 0;
    if (edgeAhead294(x, z, dx, dz)) { h.vel.multiplyScalar(0.2); endScramble294(h, V, ev, false); return; }
    if (face337(x, z, dx, dz, h.pos.y, H, CF4, undefined, true)) {
      if (!REACH240.on || climbRoute238(x + dx * O337.o, z + dz * O337.o, CF4, h.pos.y, H)) { CLIMB294.n.toClimb++; if (O337.o > 0) CLIMB337.n.held++; startClimb(h, V, CF4, ev, O337.o); return; }
      V.scool = S.cool * 4; REACH240.n.routeRefused++;
      ev.push({ type: 'noroute238' });
      endScramble294(h, V, ev, false);
      return;
    }
  }
  const k = 1 - Math.exp(-S.accel * dt);
  h.vel.x += (dx * want - h.vel.x) * k; h.vel.z += (dz * want - h.vel.z) * k;
  let d = Math.atan2(dx, dz) - h.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
  h.facing += clamp(d, -S.turn * dt, S.turn * dt);
  K.ph += trav3 / S.grip * Math.PI;
  K.grip += trav3;
  if (K.grip > S.grip) { K.grip -= S.grip; ev.push({ type: 'grip238', scramble: true }); }
  scramblePose294(V, P, K.ph);
}
function scramblePose294(V, P, ph) {
  const s = Math.sin(ph);
  put(P, POSE.scramble, 1); putLs(V, POSE.scramble, 1);
  P.armLX += -0.4 * s; P.armRX += 0.4 * s; P.legLX += 0.5 * s; P.legRX -= 0.5 * s;
  P.torsoY = (P.torsoY || 0) + 0.12 * s; P.hipsY += -0.03 * Math.abs(Math.cos(ph));
  V.lsT[0] += 0.12 * s; V.lsT[1] -= 0.12 * s;
  V.rate = 14;
}
function slideStep294(h, V, dt, ev, P) {
  const S = CLIMB294.slide, K = V.sc, H = ENV.h;
  const x = h.pos.x, z = h.pos.z;
  const trav = Math.hypot(x - K.px, z - K.pz);
  K.px = x; K.pz = z; K.py = h.pos.y;
  let gx = 0, gz = 0, gl = 0;
  if (H) { const e = 0.3; gx = (H(x + e, z) - H(x - e, z)) / (2 * e); gz = (H(x, z + e) - H(x, z - e)) / (2 * e); gl = Math.hypot(gx, gz); }
  if (!fin(gl)) gl = 0;
  const v = S.speed / Math.sqrt(1 + gl * gl);
  K.flat = gl < S.flat ? K.flat + dt : 0;
  K.stall = V.t > 0.2 && trav < 0.2 * v * dt ? K.stall + dt : 0;
  if (!H || K.flat >= S.stop || K.stall >= S.stall || V.t > S.max || !fallLine294(gx, gz, FL4)) {
    h.vel.multiplyScalar(0.3);
    h.stDelay = Math.max(h.stDelay, S.rest);
    exitToMove(h, V);
    V.scool = CLIMB294.scramble.cool; V.cool = VERT238.jump.cool;
    ev.push({ type: 'slideEnd238' });
    return;
  }
  const k = 1 - Math.exp(-8 * dt);
  h.vel.x += (FL4[0] * v - h.vel.x) * k; h.vel.z += (FL4[1] * v - h.vel.z) * k;
  h.stDelay = Math.max(h.stDelay, 0.3);
  K.dust += dt;
  if (K.dust >= S.dust) { K.dust = 0; ev.push({ type: 'slideTick238' }); }
  put(P, POSE.slide, 1); putLs(V, POSE.slide, 1);
  const w = Math.sin(V.t * 9);
  P.armLX += 0.12 * w; P.armRX -= 0.12 * w;
  V.rate = 16;
}
function heldBy337(x, z, dx, dz) {
  if (!ENV.cols) return 0;
  index238(ENV.cols);
  const qx = x + dx * 0.5, qz = z + dz * 0.5, S = IDX.size, R = 2.0;
  const i0 = Math.floor((qx - R) / S), i1 = Math.floor((qx + R) / S), j0 = Math.floor((qz - R) / S), j1 = Math.floor((qz + R) / S);
  let o = 0;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const arr = IDX.cells.get(key238(i, j));
    if (!arr) continue;
    for (let k = 0; k < arr.length; k++) {
      const c = arr[k];
      if (!(c.line || c.rock || c.low || c.climb240) || c.tree295 || c.thin || c.npc || c.thorn294 || c.edge294 || inEdge294(c)) continue;
      let px = c.x, pz = c.z;
      if (c.line) { const L = c.line, t = clamp(((x - L.ax) * L.ex + (z - L.az) * L.ez) * L.il2, 0, 1); px = L.ax + L.ex * t; pz = L.az + L.ez * t; }
      const ex = px - x, ez = pz - z, d = Math.hypot(ex, ez);
      if (!(d > 1e-3) || d > c.r + 0.38 + 0.15 || (ex * dx + ez * dz) / d < 0.3) continue;
      o = Math.max(o, d + c.r - 0.45);
    }
  }
  return fin(o) ? clamp(o, 0, CLIMB337.off) : 0;
}
const O337 = { o: 0 };
function face337(x, z, dx, dz, Y, H, out, cone5, slow) {
  O337.o = 0;
  if (climbFace238(x, z, dx, dz, Y, H, out, cone5).ok || !CLIMB337.on || !slow) return out.ok;
  const o = heldBy337(x, z, dx, dz);
  if (!(o > 0)) return false;
  const w = out.wall, wx = out.wx, wz = out.wz;
  if (climbFace238(x + dx * o, z + dz * o, dx, dz, Y, H, out, cone5).ok && out.kind !== 'tree') { O337.o = o; return true; }
  out.ok = false; out.wall = w; out.wx = wx; out.wz = wz;
  return false;
}
function stands337(x, z, y, g, H) {
  if (!(y <= g + 0.03)) return false;
  const t = H(x, z);
  if (!(g <= t + 0.05)) return wide337(x, z, g, H);
  if (y < g - CLIMB337.sink) return true;
  const e = 0.3, gx = (H(x + e, z) - H(x - e, z)) / (2 * e), gz = (H(x, z + e) - H(x, z - e)) / (2 * e);
  return !(Math.hypot(gx, gz) >= VERT238.climb.minGrad * 0.7);
}
const SQ337 = [1, 0, -1, 0, 0, 1, 0, -1];
function wide337(x, z, g, H) {
  let n = 0;
  for (let i = 0; i < 8; i += 2) if (supportH238(x + SQ337[i] * CLIMB337.wide, z + SQ337[i + 1] * CLIMB337.wide, g + 0.05, H) >= g - 0.15) n++;
  return n >= 2;
}
const DN337 = { x: 0, z: 0, y: 0, nx: 0, nz: 1, so: 0 };
const RV3 = { cl: { kind: 'terrain', c: null, nx: 0, nz: 1, x: 0, z: 0, Y: 0, so243: 0 } };
let WY7 = 0, WH7 = null;
const W7 = (a, b) => over387(a, b, WH7(a, b), WY7);
function downEdge337(x, z, Y, dx, dz, H) {
  const D = CLIMB337.down, N = D.near, C = VERT238.climb, W = LEDGE387.live ? W7 : H;
  WY7 = Y + VERT238.stepTol; WH7 = H;
  let s1 = -1;
  for (let s = N[0]; s <= N[1] + 1e-6; s += N[2]) { const hq = W(x + dx * s, z + dz * s); if (!fin(hq)) return false; if (Y - hq > D.lip) { s1 = s; break; } }
  if (s1 < 0) return false;
  const px = x + dx * s1, pz = z + dz * s1;
  const rock7 = LEDGE387.live && on387(px - dx * N[2], pz - dz * N[2], Y, H(px - dx * N[2], pz - dz * N[2]));
  let gl = 0, gx = 0, gz = 0;
  for (let q = rock7 ? -9 : 1; q <= 3; q++) {
    const qx = px + dx * 0.3 * q, qz = pz + dz * 0.3 * q, e = 0.25;
    const ax = (H(qx + e, qz) - H(qx - e, qz)) / (2 * e), az = (H(qx, qz + e) - H(qx, qz - e)) / (2 * e), al = Math.hypot(ax, az);
    if (fin(al) && al > gl && (!rock7 || -(ax * dx + az * dz) >= 0.5 * al)) { gl = al; gx = ax; gz = az; }
  }
  if (!(gl >= C.minGrad)) return false;
  const nx = -gx / gl, nz = -gz / gl;
  if (nx * dx + nz * dz < 0.5 || !(Y - H(px + dx * 2.5, pz + dz * 2.5) >= D.drop)) return false;
  if (!hands337(px + dx * 0.6, pz + dz * 0.6) || camp294(px, pz) || (CLIMB294.on && edgeAhead294(x, z, dx, dz))) return false;
  const K = RV3.cl;
  for (let i = 0; i < D.hang.length; i++) {
    const y = Y - D.hang[i];
    for (let b = 0.8; b >= (rock7 ? -2.5 : 0.8); b -= 0.6) {
      K.kind = 'terrain'; K.c = null; K.nx = nx; K.nz = nz; K.so243 = 0;
      if (!climbPlace(null, RV3, y, px + nx * b, pz + nz * b, H)) continue;
      if (stands337(K.x, K.z, y, supportH238(K.x, K.z, y + 0.1, H), H)) continue;
      DN337.x = K.x; DN337.z = K.z; DN337.y = y; DN337.nx = K.nx; DN337.nz = K.nz; DN337.so = K.so243 || 0;
      return true;
    }
  }
  return false;
}
function downTry337(h, V, input, dx, dz, x, z, Y, H, dt, ev) {
  const D = CLIMB337.down, mv = input.move;
  if (!mv || !(mv.y < D.my) || camp294(x, z) || !downEdge337(x, z, Y, dx, dz, H)) { V.dn337 = 0; return false; }
  V.hold5 = true;
  V.dn337 = (V.dn337 || 0) + dt;
  if (V.dn337 < D.press) return false;
  V.dn337 = 0; V.press = 0; V.cpress = 0; V.spress = 0;
  lower337(h, V, ev);
  return true;
}
function lower337(h, V, ev) {
  const M = V.m, D = DN337;
  M.x0 = D.x; M.z0 = D.z; M.y0 = D.y; M.x1 = h.pos.x; M.z1 = h.pos.z; M.y1 = h.pos.y; M.wx = D.x; M.wz = D.z; M.H = h.pos.y - D.y; M.low = 0;
  M.vault = false; M.fromClimb = true; M.catch = false; M.rev = true; M.rev337 = true; M.way = null; M.c = null;
  M.face = Math.atan2(-D.nx, -D.nz); M.nx337 = D.nx; M.nz337 = D.nz; M.so337 = D.so;
  M.T = TREE327.down.T + TREE327.down.turn;
  h.state = 'vert'; V.phase = 'mantle'; V.t = 0; V.air = false; V.vy = 0; V.dt7 = 0;
  h.vel.set(0, 0, 0);
  CLIMB337.n.downs++;
  ev.push({ type: 'mantle238', h: M.H, fromClimb: true, catch: false, down: true });
}
const F337 = { ok: true, kind: 'terrain', c: null, nx: 0, nz: 1 };
function lowered337(h, V, ev) {
  const M = V.m;
  M.rev337 = false;
  h.pos.set(M.x0, M.y0, M.z0);
  V.cool = VERT238.jump.cool;
  F337.nx = M.nx337; F337.nz = M.nz337;
  startClimb(h, V, F337, ev, M.so337 || 0);
  V.cl.down7 = 1; V.cl.noTop337 = true;
}
function treeSeat340(h) { const s = seatUnder295(h.pos.x, h.pos.y, h.pos.z); return s && (s.c || s.g7 || s.limb249) ? s : null; }
const tree340 = (s) => (s.g7 ? s.g7.t : s.c && s.c.tree295 ? s.c.tree295 : s.limb249 && s.limb249.c327 ? s.limb249.c327.tree295 || null : null);
const far340 = (h, t) => !(t && t.e) || Math.hypot(h.pos.x - t.e[12], h.pos.z - t.e[14]) > BUG340.far;
export function stall340(S, dt, keys, x, y, z) {
  if (!keys || !fin(x + y + z)) { S.st340 = 0; return false; }
  if (!(S.st340 > 0) || Math.abs(y - S.ay340) + Math.hypot(x - S.ax340, z - S.az340) > BUG340.move) { S.ax340 = x; S.ay340 = y; S.az340 = z; S.st340 = 1e-6; return false; }
  S.st340 += dt;
  if (S.st340 < BUG340.stall) return false;
  S.st340 = 0; return true;
}
export function hopWay340(ax, az, fx, fz, out) {
  const al = Math.hypot(ax, az), fl = Math.hypot(fx, fz);
  let ux = fl > 1e-6 ? fx / fl : 0, uz = fl > 1e-6 ? fz / fl : 1;
  if (al > 0.15) {
    const bx = ax / al, bz = az / al, px = -bz, pz = bx, side = ux * px + uz * pz >= 0 ? 1 : -1;
    ux = px * side * 0.85 + bx * 0.5; uz = pz * side * 0.85 + bz * 0.5;
    const l = Math.hypot(ux, uz); ux /= l; uz /= l;
  }
  out[0] = ux; out[1] = uz; return out;
}
const HOP340 = [0, 0], H340 = [0, 0], WAY340 = { nx: 0, nz: 1, y: 0, g: 0 };
function hop340(h, V, s, wish, hasMove, ev, why) {
  const B = BUG340.hop, G = s.g7 || null, c = s.c || null, L = s.limb249 || null;
  const cx = G ? G.over.x : c ? c.x : L && L.col ? L.col.x : s.x, cz = G ? G.over.z : c ? c.z : L && L.col ? L.col.z : s.z;
  hopWay340(h.pos.x - cx, h.pos.z - cz, hasMove ? wish.x : Math.sin(h.facing), hasMove ? wish.z : Math.cos(h.facing), HOP340);
  h.state = 'vert'; V.phase = 'air'; V.air = true; V.vy = B.up; V.t = 0; V.peakY = h.pos.y; V.jumpY = NaN; V.knocked = false; V.hard = false; V.walkOff = false;
  h.vel.set(HOP340[0] * B.out, 0, HOP340[1] * B.out); h.facing = Math.atan2(HOP340[0], HOP340[1]);
  OFF5 = true; V.hop340 = true; V.safe340 = true; V.let337 = CLIMB337.on; V.no340 = tree340(s);
  V.st340 = 0; V.sd340 = 0; V.edge5 = 0; V.press = 0; V.cpress = 0; V.up7 = 0;
  BUG340.n[why]++;
  ev.push({ type: 'drop238' });
}
function down340(h, V, s, input, ev) {
  const G = s.g7, y1 = VERT238.climb.reachTop + 0.02, D = DN7;
  D.way = null; D.step = null;
  if (!s.c || !s.c.tree295) return false;
  if (G) {
    let bd = TREE327.down.reach;
    for (const w of G.ways) {
      if (w.g !== s.g || !hang327(G.t, w, w.y - y1, H340)) continue;
      const d = Math.hypot(H340[0] - h.pos.x, H340[1] - h.pos.z);
      if (d <= bd) { bd = d; D.way = w; D.x = H340[0]; D.z = H340[1]; D.y = w.y - y1; }
    }
    if (!D.way) for (const q of G.steps) {
      if (q.to !== s.g) continue;
      const d = Math.hypot(q.bx - h.pos.x, q.bz - h.pos.z);
      if (d <= bd) { bd = d; D.step = q; D.x = q.bx; D.z = q.bz; D.y = q.by; }
    }
    if (!D.way && !D.step) return false;
  } else {
    const yaw = input.yaw, w = WAY340;
    w.nx = fin(yaw) ? Math.sin(yaw) : -Math.sin(h.facing); w.nz = fin(yaw) ? Math.cos(yaw) : -Math.cos(h.facing); w.y = s.top;
    if (!hang327(s.c.tree295, w, s.top - y1, H340)) return false;
    D.way = w; D.x = H340[0]; D.z = H340[1]; D.y = s.top - y1;
  }
  lower327(h, V, s, ev);
  BUG340.n.downs++;
  return true;
}
function seatKeys340(h, V, dt, input, wish, hasMove, ev) {
  const s = treeSeat340(h);
  if (!s) { V.st340 = 0; V.sd340 = 0; return false; }
  if (input.dodge) { hop340(h, V, s, wish, hasMove, ev, 'lets'); return true; }
  const mv = input.move || ZERO2;
  if (mv.y < -0.5 && Math.abs(mv.x) < 0.6) {
    V.sd340 = (V.sd340 || 0) + dt;
    if (V.sd340 >= BUG340.down) { V.sd340 = 0; if (!down340(h, V, s, input, ev)) hop340(h, V, s, wish, hasMove, ev, 'lets'); return true; }
  } else V.sd340 = 0;
  if (stall340(V, dt, hasMove, h.pos.x, h.pos.y, h.pos.z)) { hop340(h, V, s, wish, hasMove, ev, 'stalls'); return true; }
  return false;
}
export function vertBegin238(h, dt, input, wish, hasMove, ctx, ev, hFn) {
  const V = vstate238(h), J = VERT238.jump, L = VERT238.ledge, C = VERT238.climb;
  if (!VERT238.on || !(dt > 0)) return V;
  if (!ENV.h && hFn) ENV.h = hFn;
  const H = hFn || ENV.h;
  V.hold5 = false;
  if (BUG340.on) { V.push340 = hasMove; if (!V.air) { V.hop340 = false; V.safe340 = false; } if (V.no340 && (!hasMove || far340(h, V.no340))) V.no340 = null; }
  if (!hasMove || (V.free5 === false && wish.x * V.wx5 + wish.z * V.wz5 < 0.3 * Math.hypot(wish.x, wish.z))) V.free5 = true;
  if (TREE327.on && V.onTop && !ENV.seats295.length && ENV.seats247 && h.state === 'move') { const s7 = seatUnder295(h.pos.x, h.pos.y, h.pos.z); if (s7 && s7.limb249 && s7.limb249.c327) seatOn295(s7.limb249.c327, null); }
  TREE295.at = h.state === 'vert' && V.phase === 'climb' && V.cl.kind === 'tree' ? V.cl.c.tree295 : ENV.seats295.length ? ENV.seats295[0].c.tree295 : h.state === 'vert' && V.phase === 'plunge' && V.pl5 ? V.pl5.tree : null;
  TREE295.aloft = !TREE295.at ? 0 : h.state === 'vert' && V.phase === 'climb' ? 1 : seatUnder295(h.pos.x, h.pos.y, h.pos.z) || (TREE327.on && h.state === 'vert' && V.phase === 'mantle' && ENV.seats295.length) ? 2 : 0;
  TREE295.fall = h.state === 'vert' && V.phase === 'plunge';
  if (!TREE295.fall && !(BUG340.on && V.hop340 && V.air)) OFF5 = false;
  V.atk5 = TREE295.on && h.state === 'vert' && (V.phase === 'prep' || V.phase === 'air') ? (input.attack && h.attackReady !== false ? TREE295.plunge.tap : Math.max(0, (V.atk5 || 0) - dt)) : 0;
  V.cool = Math.max(0, V.cool - dt);
  V.scool = Math.max(0, V.scool - dt);
  wallTick239(V.w239, dt);
  if (fin(V.y) && Math.abs(h.pos.y - V.y) > 1e-4 && H && h.state !== 'vert' && !V.air && groundPush240(h.pos.y, supportH238(h.pos.x, h.pos.z, h.pos.y + VERT238.stepTol, H), true)) { V.y = h.pos.y; REACH240.n.pushes++; }
  if (V.routeT > 0) V.routeT -= dt;
  if (fin(V.y) && Math.abs(h.pos.y - V.y) > 1e-4) {
    V.ext = 0.25; V.n.ext++;
    V.air = false; V.vy = 0;
    if (h.state === 'vert') exitToMove(h, V);
    V.phase = 'ground';
  }
  if (V.ext > 0) V.ext -= dt;
  if (h.state !== 'vert' && (V.phase === 'climb' || V.phase === 'mantle' || V.phase === 'vault' || V.phase === 'prep' || V.phase === 'land' || V.phase === 'air' || V.phase === 'plunge' || V.phase === 'scramble' || V.phase === 'slide')) {
    const was = V.phase;
    V.phase = 'ground';
    const g = H ? supportH238(h.pos.x, h.pos.z, h.pos.y + 0.05, H) : h.pos.y;
    if (was === 'climb' || was === 'mantle' || h.pos.y > g + 0.05) { V.air = true; if (was === 'climb' || was === 'mantle') V.vy = Math.min(V.vy, 0); V.peakY = Math.max(fin(V.peakY) ? V.peakY : h.pos.y, h.pos.y); }
    if (h.state === 'hurt' && V.air) {
      h.state = 'vert'; V.phase = 'air'; V.t = 0; V.knocked = true;
      if (h.knock && fin(h.knock.x + h.knock.z)) h.vel.set(h.knock.x * 0.5, 0, h.knock.z * 0.5);
    }
  }
  if (V.air && h.state === 'move') { h.state = 'vert'; V.phase = 'air'; V.t = 0; }
  if (LOOK242.on && h.state === 'swim' && H && input.vert && hasMove) {
    const wl = Math.hypot(wish.x, wish.z);
    let hold = false;
    if (wl > 1e-3 && fin(h.pos.x + h.pos.y + h.pos.z)) {
      probeLedge238(h.pos.x, h.pos.z, wish.x / wl, wish.z / wl, h.pos.y, H, PL);
      hold = PL.ok && fin(PL.top + PL.H) && PL.top > H(PL.lx, PL.lz) + 0.15 && PL.H <= L.max && PL.faceS <= 0.6 && landOk(PL.top, PL.lx, PL.lz, H);
    }
    const face8 = SHORE308.on && !hold && wl > 1e-3 && climbFace238(h.pos.x, h.pos.z, wish.x / wl, wish.z / wl, h.pos.y, H, CF).ok;
    V.sface = face8 ? (V.sface || 0) + dt : Math.min(0, (V.sface || 0) + dt);
    if (face8 && V.sface >= SHORE308.press) {
      if (climbRoute238(h.pos.x, h.pos.z, CF, h.pos.y, H)) {
        V.sface = 0; V.swim242 = 0; V.ext = 0; V.y = h.pos.y; SHORE308.n.grabs++;
        const w8 = ENV.water ? ENV.water(h.pos.x, h.pos.z) : null;
        if (w8 && fin(w8.surface)) ev.push({ type: 'swim238', kind: 'out', x: h.pos.x, z: h.pos.z, W: w8.surface, k: 0.6 });
        startClimb(h, V, CF, ev);
        return V;
      }
      V.sface = -REACH240.route.cool; REACH240.n.routeRefused++;
    }
    if (!hold && ROPE247.on && wl > 1e-3) {
      const S7 = V.sw247 || (V.sw247 = swimState247()), ev7 = swimStall247(S7, dt, h.pos.x, h.pos.z, true);
      if (ev7 === 'say') ev.push({ type: 'stall247', x: h.pos.x, z: h.pos.z });
      else if (ev7 === 'fan') {
        const F = ROPE247.swim.fan, ux = wish.x / wl, uz = wish.z / wl;
        for (let i = 0; i < F.length && !hold; i++) {
          const ca = Math.cos(F[i]), sa = Math.sin(F[i]);
          probeLedge238(h.pos.x, h.pos.z, ux * ca - uz * sa, ux * sa + uz * ca, h.pos.y, H, PL);
          hold = PL.ok && fin(PL.top + PL.H) && PL.top > H(PL.lx, PL.lz) + 0.15 && PL.H <= L.max && PL.faceS <= ROPE247.swim.near && landOk(PL.top, PL.lx, PL.lz, H);
        }
        if (hold) { V.swim242 = L.press; ROPE247.n.swimFan++; }
      }
    } else if (V.sw247) { V.sw247.t = 0; V.sw247.px = NaN; }
    V.swim242 = hold ? (V.swim242 || 0) + dt : 0;
    if (hold && V.swim242 >= L.press) {
      V.swim242 = 0; V.ext = 0; V.y = h.pos.y;
      startMantle(h, V, PL.lx, PL.lz, PL.top, PL.H, false, false, ev);
      return V;
    }
  }
  if (h.state !== 'move' || V.air || V.ext > 0) { V.press = 0; V.cpress = 0; V.dropT = 0; V.w239.t = 0; V.spress = 0; return V; }
  if (ROPE247.on && h.sw238 && h.sw238.climb > 0) { V.press = 0; V.cpress = 0; V.dropT = 0; return V; }
  const own = !!input.vert;
  if (BUG340.on) { if (own && V.onTop && H) { if (seatKeys340(h, V, dt, input, wish, hasMove, ev)) return V; } else { V.st340 = 0; V.sd340 = 0; } }
  if (own && TREE295.on && input.attack && V.onTop && H && seatUnder295(h.pos.x, h.pos.y, h.pos.z) && ready295(h, input)) { startPlunge295(h, V, input, ctx, ev, true); return V; }
  if (ROPE247.on && own && input.jump && hasMove && H && V.cool <= 0) {
    const wl7 = Math.hypot(wish.x, wish.z);
    if (wl7 > 1e-3) {
      probeLedge238(h.pos.x, h.pos.z, wish.x / wl7, wish.z / wl7, h.pos.y, H, PL);
      const ok7 = PL.ok && PL.H > J.apex * ROPE247.press.apex && PL.faceS <= ROPE247.press.face && (!ENV.inBounds || ENV.inBounds(PL.lx, PL.lz)) && !camp294(PL.lx, PL.lz) && landOk(PL.top, PL.lx, PL.lz, H);
      if (ok7 && ledgeKind240(PL.H, L.max, h.st)) {
        startMantle(h, V, PL.lx, PL.lz, PL.top, PL.H, false, false, ev);
        V.press = 0; V.cpress = 0; V.usedJump = true; ROPE247.n.pressTake++;
        return V;
      }
    }
  }
  if (own && H && ENV.seats295.length && ENV.seats295[0].g7 && (hasMove || input.jump)) {
    const q7 = seatUnder295(h.pos.x, h.pos.y, h.pos.z), s7 = q7 && q7.g7 ? up327(q7.g7, q7.g, h.pos.x, h.pos.z, hasMove ? wish.x : 0, hasMove ? wish.z : 0, !!input.jump) : null;
    V.up7 = s7 ? (V.up7 || 0) + dt : 0;
    if (s7 && (input.jump || V.up7 >= TREE327.up.press)) {
      V.up7 = 0; V.press = 0; V.cpress = 0; V.free5 = false; V.wx5 = wish.x; V.wz5 = wish.z; TREE327.n.ups++;
      if (input.jump) V.usedJump = true;
      startMantle(h, V, s7.x, s7.z, s7.y, s7.y - h.pos.y, false, false, ev);
      return V;
    }
  } else V.up7 = 0;
  if (BUG340.on && own && input.jump && V.cool <= 0 && h.st < J.st && V.onTop) { const s340 = treeSeat340(h); if (s340) { hop340(h, V, s340, wish, hasMove, ev, 'lets'); V.usedJump = true; return V; } }
  if (own && input.jump && V.cool <= 0 && h.st >= J.st) {
    h.state = 'vert'; V.phase = 'prep'; V.t = 0; V.run = Math.hypot(h.vel.x, h.vel.z);
    h.st -= J.st; h.stDelay = Math.max(h.stDelay, 0.5);
    V.n.jumps++; V.usedJump = true;
    ev.push({ type: 'prep238' });
    return V;
  }
  if (!own || !hasMove || !H) { V.press = 0; V.cpress = 0; V.dropT = 0; V.w239.t = 0; V.spress = 0; return V; }
  const wl = Math.hypot(wish.x, wish.z);
  if (!(wl > 1e-3)) return V;
  const dx = wish.x / wl, dz = wish.z / wl, x = h.pos.x, z = h.pos.z, Y = h.pos.y;
  const sprint = !!input.sprint && Math.hypot(h.vel.x, h.vel.z) > 5;
  if (CLIMB337.on && (!V.onTop || on387(x, z, Y, H(x, z))) && !ENV.seats295.length && downTry337(h, V, input, dx, dz, x, z, Y, H, dt, ev)) return V;
  probeLedge238(x, z, dx, dz, Y, H, PL);
  const okBounds = PL.ok && (!ENV.inBounds || ENV.inBounds(PL.lx, PL.lz)) && !camp294(PL.lx, PL.lz) && landOk(PL.top, PL.lx, PL.lz, H);
  const kind240 = okBounds ? ledgeKind240(PL.H, L.max, h.st) : '';
  if (kind240) {
    V.press += dt;
    const vault = PL.H < L.vault;
    const E9 = EASY299.on ? EASY299 : null;
    const need = kind240 === 'catch' ? (sprint ? 0.08 : E9 ? E9.catchPress : REACH240.catch.press) : sprint ? 0 : vault ? (E9 ? E9.vaultPress : L.vaultPress) : E9 ? E9.press : L.press;
    if (V.press >= need && (PL.faceS <= (sprint ? 0.75 : 0.6))) {
      startMantle(h, V, PL.lx, PL.lz, PL.top, PL.H, vault, false, ev);
      V.press = 0; V.cpress = 0;
      return V;
    }
  } else V.press = 0;
  const tryFace = !(okBounds && PL.H <= L.max);
  const face5 = !kind240 && tryFace && face337(x, z, dx, dz, Y, H, CF, sprint ? TREE295.hold.faceRun : TREE295.hold.face, Math.hypot(x - V.w239.px, z - V.w239.pz) < CLIMB337.held * dt), tree5 = face5 && CF.kind === 'tree';
  if (face5 && !(tree5 && -(Math.sin(h.facing) * CF.nx + Math.cos(h.facing) * CF.nz) < 0.7) && !(BUG340.on && tree5 && V.no340 && CF.c && CF.c.tree295 === V.no340)) {
    V.cpress += dt;
    if (tree5) V.hold5 = V.cpress > 0.05;
    if (V.cpress >= (tree5 ? TREE295.hold.press * (sprint ? TREE295.hold.run : 1) * (input.lock5 ? TREE295.hold.lock : 1) : EASY299.on ? EASY299.climb.press : C.press)) {
      if (!REACH240.on || climbRoute238(x + dx * O337.o, z + dz * O337.o, CF, Y, H)) { if (REACH240.on) REACH240.n.routeOk++; if (O337.o > 0) CLIMB337.n.held++; startClimb(h, V, CF, ev, O337.o); V.cpress = 0; return V; }
      V.cpress = -REACH240.route.cool; REACH240.n.routeRefused++;
      ev.push({ type: 'noroute238' });
    }
  } else if (V.cpress > 0) V.cpress = 0;
  else V.cpress = Math.min(0, V.cpress + dt);
  if (CLIMB294.on) {
    const S4 = scr294();
    if (!kind240 && V.scool <= 0 && h.st >= S4.minSt && Math.abs(Y - H(x, z)) < 0.12 && scrambleAhead294(x, z, dx, dz, H)) {
      V.spress += dt;
      if (V.spress >= S4.press) { startScramble294(h, V, ev); V.press = 0; V.cpress = 0; return V; }
    } else V.spress = 0;
  }
  const slow239 = Math.hypot(x - V.w239.px, z - V.w239.pz) < MOVE239.wall.slow * dt;
  V.w239.px = x; V.w239.pz = z;
  if (wallPress239(V.w239, tryFace && CF.wall && slow239, dt, C.press + MOVE239.wall.more)) ev.push({ type: 'wall239', x: CF.wx, z: CF.wz });
  const ax = x + dx * VERT238.drop.probe, az = z + dz * VERT238.drop.probe, ah = over387(ax, az, H(ax, az), Y + LEDGE387.body);
  if (fin(ah) && ah < Y - VERT238.drop.h) V.dropT += dt; else V.dropT = 0;
  return V;
}
const POSE = {
  prep: { hipsY: -0.17, hipsZ: -0.05, torsoX: 0.34, headX: -0.12, armLX: 0.55, armLZ: -0.15, legLX: -0.4, legRX: 0.12, ls: [0.84, 0.86] },
  rise: { hipsY: 0.02, hipsZ: 0, torsoX: 0.1, headX: -0.08, armLX: -1.15, armLZ: -0.2, legLX: -0.95, legRX: 0.3, ls: [0.78, 1] },
  fall: { hipsY: 0, hipsZ: 0, torsoX: 0.04, headX: 0.18, armLX: -0.55, armLZ: -0.6, legLX: -0.35, legRX: -0.08, ls: [0.92, 0.95] },
  flail: { hipsY: 0, hipsZ: -0.05, torsoX: -0.25, headX: -0.25, armLX: -1.6, armLZ: -0.9, legLX: -0.6, legRX: 0.35, ls: [0.85, 0.95] },
  land: { hipsY: -0.3, hipsZ: 0.03, torsoX: 0.45, headX: 0.12, armLX: -0.45, armLZ: -0.45, legLX: -0.5, legRX: 0.3, ls: [0.8, 0.82] },
  hard: { hipsY: -0.48, hipsZ: 0.06, torsoX: 0.8, headX: 0.2, armLX: -1.0, armLZ: -0.3, legLX: -0.75, legRX: 0.45, ls: [0.7, 0.74] },
  hang: { hipsY: 0, hipsZ: 0.02, torsoX: 0.1, headX: -0.45, armLX: -2.85, armLZ: -0.2, armRX: -2.85, armRZ: 0.2, handRX: 1.1, handRY: 0, legLX: -0.35, legRX: -0.1, ls: [0.9, 0.95] },
  pull: { hipsY: -0.1, hipsZ: 0.12, torsoX: 0.8, headX: 0.05, armLX: -0.35, armLZ: -0.35, armRX: -0.45, armRZ: 0.35, handRX: 0.9, handRY: 0, legLX: -1.45, legRX: -0.3, ls: [0.62, 0.9] },
  vault: { hipsY: -0.12, hipsZ: 0.08, torsoX: 0.6, headX: 0.05, armLX: -0.9, armLZ: -0.2, legLX: -1.25, legRX: -0.95, ls: [0.68, 0.7] },
  climb: { hipsY: -0.1, hipsZ: 0.06, torsoX: 0.16, headX: -0.42, armLX: -2.7, armLZ: -0.22, armRX: -2.7, armRZ: 0.22, handRX: 1.1, handRY: 0, legLX: -0.95, legRX: -0.6, legLZ: -0.06, legRZ: 0.06, ls: [0.72, 0.8] },
  trunk: { hipsY: -0.12, hipsZ: 0.05, torsoX: 0.12, headX: -0.3, armLX: -2.15, armLZ: -0.34, armRX: -2.15, armRZ: 0.34, handRX: 1.1, handRY: 0, legLX: -0.95, legRX: -0.75, legLZ: -0.2, legRZ: 0.2, ls: [0.7, 0.78] },
  scramble: { hipsY: -0.24, hipsZ: -0.06, torsoX: 0.78, headX: -0.62, armLX: -2.05, armLZ: -0.28, armRX: -2.05, armRZ: 0.28, handRX: 0.9, handRY: 0, legLX: -1.05, legRX: -0.5, legLZ: -0.08, legRZ: 0.08, ls: [0.7, 0.82] },
  slide: { hipsY: -0.42, hipsZ: -0.1, torsoX: 0.62, headX: -0.3, armLX: -2.5, armLZ: -0.45, armRX: -2.5, armRZ: 0.45, handRX: 1.0, handRY: 0, legLX: -0.55, legRX: -0.3, legLZ: -0.12, legRZ: 0.12, ls: [0.84, 0.9] },
};
function put(P, src, k) {
  for (const key in src) { if (key === 'ls') continue; const v = src[key]; P[key] = k >= 1 || P[key] === undefined ? v : P[key] + (v - P[key]) * k; }
}
function putLs(V, src, k) { V.lsT[0] += (src.ls[0] - V.lsT[0]) * clamp01(k); V.lsT[1] += (src.ls[1] - V.lsT[1]) * clamp01(k); }
function base(P, B) { for (const key in B) P[key] = B[key]; }
export function vertPose238(h, dt, input, wish, hasMove, ctx, ev, B) {
  const V = vstate238(h), J = VERT238.jump, C = VERT238.climb, P = V.pose;
  base(P, B);
  V.t += dt;
  V.lsT[0] = 1; V.lsT[1] = 1;
  let carryR = true;
  const ph = V.phase;
  if (ph === 'prep') {
    put(P, POSE.prep, smooth(V.t / J.prep)); putLs(V, POSE.prep, smooth(V.t / J.prep));
    if (V.run < 5) h.vel.multiplyScalar(Math.exp(-10 * dt));
    V.rate = 34;
    if (V.t >= J.prep) {
      const v0 = Math.sqrt(2 * VERT238.g * J.apex);
      V.air = true; V.vy = v0; V.phase = 'air'; V.t = 0; V.jumpY = h.pos.y; V.peakY = h.pos.y; V.apexH = 0; V.knocked = false;
      const sp = Math.hypot(h.vel.x, h.vel.z);
      if (sp > 5) h.vel.multiplyScalar(J.runCarry);
      else if (hasMove) { const k = Math.max(sp, J.walkFwd) / Math.max(1e-3, Math.hypot(wish.x, wish.z)); h.vel.set(wish.x * k, 0, wish.z * k); }
      else h.vel.multiplyScalar(0.3);
      ev.push({ type: 'jump238', run: sp > 5 });
    }
  } else if (ph === 'air') {
    if (hasMove && !V.knocked && !V.let337) {
      const k = 1 - Math.exp(-J.airCtl * dt), sp = Math.max(J.airSpeed, Math.hypot(h.vel.x, h.vel.z));
      h.vel.x += (wish.x * sp - h.vel.x) * k; h.vel.z += (wish.z * sp - h.vel.z) * k;
      const wl = Math.hypot(wish.x, wish.z);
      if (wl > 0.1) { const tf = Math.atan2(wish.x, wish.z); let d = tf - h.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); h.facing += clamp(d, -5 * dt, 5 * dt); }
    }
    const up = clamp01(V.vy / 5), dn = clamp01(-V.vy / 6);
    if (V.knocked) { put(P, POSE.flail, 1); putLs(V, POSE.flail, 1); }
    else { put(P, POSE.rise, 1); put(P, POSE.fall, 1 - up); putLs(V, POSE.rise, 1); putLs(V, POSE.fall, 1 - up); }
    if (dn > 0) { P.legLX -= 0.15 * dn; P.armLZ -= 0.2 * dn; }
    V.rate = 10;
    if (!hasMove) V.let337 = false;
    if (input.vert && hasMove && !V.knocked && ENV.h && V.vy < 1.5 && !V.let337) airCatch(h, V, wish, ev);
    if (V.phase === 'air' && !V.knocked && V.t > 0.05 && ready295(h, input) && fallTime295(h.pos.y, V.vy, VERT238.g, h.pos.y - under295(h.pos.x, h.pos.y, h.pos.z)) > TREE295.plunge.cut * 1.6) startPlunge295(h, V, input, ctx, ev, false);
  } else if (ph === 'plunge') {
    carryR = false;
    plungeStep295(h, V, dt, input, wish, hasMove, ctx, ev, P);
  } else if (ph === 'land') {
    const T = V.landT, u = clamp01(V.t / T), k = V.landK;
    const dip = Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < 0.62 ? 1 : 1 - smooth((u - 0.62) / 0.38));
    put(P, V.hard ? POSE.hard : POSE.land, dip * (0.35 + 0.65 * k)); putLs(V, V.hard ? POSE.hard : POSE.land, dip * (0.35 + 0.65 * k));
    h.vel.multiplyScalar(Math.exp(-(V.hard ? 14 : 6) * dt));
    V.rate = 26;
    const free = V.hard ? 0.72 * T : Math.min(T, 0.1 + 0.2 * k);
    if (V.t >= T || (V.t >= free && hasMove)) exitToMove(h, V);
  } else if (ph === 'mantle' || ph === 'vault') {
    V.dt7 = dt;
    carryR = mantlePose(h, V, P);
  } else if (ph === 'climb') {
    carryR = false;
    climbStep(h, V, dt, input, ctx, ev, P);
  } else if (ph === 'scramble' && CLIMB294.on) {
    carryR = false;
    scrambleStep294(h, V, dt, input, wish, hasMove, ev, P);
  } else if (ph === 'slide' && CLIMB294.on) {
    carryR = false;
    slideStep294(h, V, dt, ev, P);
  } else {
    exitToMove(h, V);
  }
  if (carryR && h.carryArm) h.carryArm(P);
  for (const k in P) if (!fin(P[k])) P[k] = B[k] !== undefined ? B[k] : 0;
  return P;
}
const PL2 = { ok: false, H: NaN, top: 0, faceS: 0, landS: 0, lx: 0, lz: 0 };
const CF2 = { ok: false, kind: '', c: null, nx: 0, nz: 0, wall: false, wx: 0, wz: 0 };
function airCatch(h, V, wish, ev) {
  const L = VERT238.ledge, wl = Math.hypot(wish.x, wish.z);
  if (!(wl > 0.3)) return;
  const dx = wish.x / wl, dz = wish.z / wl, x = h.pos.x, z = h.pos.z, Y = h.pos.y;
  probeLedge238(x, z, dx, dz, Y, ENV.h, PL2);
  if (PL2.ok && PL2.H > 0.1 && PL2.H <= L.airMax && PL2.faceS <= 0.6 && !camp294(PL2.lx, PL2.lz) && (!ENV.inBounds || ENV.inBounds(PL2.lx, PL2.lz)) && landOk(PL2.top, PL2.lx, PL2.lz, ENV.h)) {
    startMantle(h, V, PL2.lx, PL2.lz, PL2.top, PL2.H, PL2.H < 0.55, false, ev);
    return;
  }
  let o7 = 0, face7 = V.vy < 2 && climbFace238(x, z, dx, dz, Y, ENV.h, CF2).ok;
  if (!face7 && V.vy < 2 && LEDGE387.live && z > CLIMB337.reachZ && ENV.inRock && ENV.inRock(x + dx * 0.55, Y + 1, z + dz * 0.55)) {
    for (let o = 0.5; o < 2.1 && !face7; o += 0.5) { face7 = climbFace238(x + dx * o, z + dz * o, dx, dz, Y, ENV.h, CF2).ok && CF2.kind === 'terrain'; o7 = o; }
  }
  if (face7) {
    if (!REACH240.on) startClimb(h, V, CF2, ev, o7);
    else if (!(V.routeT > 0)) {
      if (climbRoute238(x + dx * o7, z + dz * o7, CF2, Y, ENV.h)) { REACH240.n.routeOk++; startClimb(h, V, CF2, ev, o7); }
      else { V.routeT = REACH240.route.cool; REACH240.n.routeRefused++; }
    }
  }
}
const lowerU327 = (V) => 1 - clamp01((V.t - TREE327.down.turn) / Math.max(1e-3, V.m.T - TREE327.down.turn));
function lower327(h, V, q, ev) {
  const M = V.m, D = DN7, dx = h.pos.x - D.x, dz = h.pos.z - D.z, d = Math.hypot(dx, dz);
  M.x0 = D.x; M.z0 = D.z; M.y0 = D.y; M.x1 = h.pos.x; M.z1 = h.pos.z; M.y1 = h.pos.y; M.wx = D.x; M.wz = D.z; M.H = h.pos.y - D.y; M.low = 0;
  M.vault = false; M.fromClimb = true; M.catch = false; M.rev = true; M.way = D.way; M.c = q.c; M.rev337 = false;
  M.face = D.way ? Math.atan2(-D.way.nx, -D.way.nz) : d > 1e-3 ? Math.atan2(dx, dz) : h.facing;
  M.T = TREE327.down.T + TREE327.down.turn;
  h.state = 'vert'; V.phase = 'mantle'; V.t = 0; V.air = false; V.vy = 0; V.edge5 = 0; V.dt7 = 0;
  h.vel.set(0, 0, 0);
  TREE327.n.downs++;
  ev.push({ type: 'mantle238', h: M.H, fromClimb: true, catch: false, down: true });
}
function lowered327(h, V, ev, H) {
  const M = V.m, w = M.way;
  h.pos.set(M.x0, M.y0, M.z0);
  V.cool = VERT238.jump.cool;
  if (!w) { exitToMove(h, V); return; }
  const g = H(M.x0, M.z0);
  startClimb(h, V, { ok: true, kind: 'tree', c: M.c, nx: w.nx, nz: w.nz }, ev);
  if (fin(g)) V.cl.y0 = g;
  V.cl.down7 = 1;
}
function mantlePose(h, V, P) {
  const M = V.m, u = M.rev ? lowerU327(V) : clamp01(V.t / Math.max(1e-3, M.T));
  V.rate = 22;
  if (M.rev) { let d = M.face - h.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); h.facing += clamp(d, -14 * V.dt7, 14 * V.dt7); if (u >= 1) return true; }
  if (M.vault) {
    const k = Math.sin(Math.PI * u);
    put(P, POSE.vault, k); putLs(V, POSE.vault, k);
    return true;
  }
  const a = M.fromClimb ? 0.12 : 0.28, b = 0.7;
  if (u < a) { put(P, POSE.hang, smooth(u / a)); putLs(V, POSE.hang, smooth(u / a)); }
  else if (u < b) { put(P, POSE.hang, 1); put(P, POSE.pull, smooth((u - a) / (b - a))); putLs(V, POSE.hang, 1); putLs(V, POSE.pull, smooth((u - a) / (b - a))); }
  else { put(P, POSE.pull, 1 - smooth((u - b) / (1 - b))); putLs(V, POSE.pull, 1 - smooth((u - b) / (1 - b))); }
  return u >= b + 0.15;
}
export function over299(M, u, p, H) {
  if (!EASY299.on || M.vault || !H) return p;
  const g = H(p[0], p[2]);
  if (fin(g)) p[1] = Math.max(p[1], g - (M.low || 0) * (1 - clamp01(u)));
  return p;
}
export function mantlePath238(M, u, out) {
  const t = clamp01(u);
  if (M.vault) {
    const s = smooth(t), up = smooth(Math.min(1, t / 0.6));
    out[0] = M.x0 + (M.x1 - M.x0) * s; out[2] = M.z0 + (M.z1 - M.z0) * s;
    out[1] = M.y0 + (M.y1 - M.y0) * up + 0.12 * Math.sin(Math.PI * t);
    return out;
  }
  const a = M.fromClimb ? 0.12 : 0.28, b = 0.7;
  const hangY = Math.max(M.y0, M.y1 - 2.0), pullY = M.y1 - 0.45;
  if (t < a) {
    const s = smooth(t / a);
    out[0] = M.x0 + (M.wx - M.x0) * s; out[2] = M.z0 + (M.wz - M.z0) * s; out[1] = M.y0 + (hangY - M.y0) * s;
  } else if (t < b) {
    const s = smooth((t - a) / (b - a));
    out[0] = M.wx; out[2] = M.wz; out[1] = hangY + (pullY - hangY) * s;
  } else {
    const s = smooth((t - b) / (1 - b));
    out[0] = M.wx + (M.x1 - M.wx) * s; out[2] = M.wz + (M.z1 - M.wz) * s; out[1] = pullY + (M.y1 - pullY) * Math.min(1, s * 1.6);
  }
  return out;
}
const FK9 = [0, 0];
function climbStep(h, V, dt, input, ctx, ev, P) {
  const K = V.cl, C = VERT238.climb, H = ENV.h, E9 = EASY299.on ? EASY299 : null;
  V.climbT += dt; K.yawT += dt;
  h.vel.set(0, 0, 0);
  h.facing = Math.atan2(-K.nx, -K.nz);
  const mv = input.move || ZERO2;
  let up = Math.abs(mv.y) > 0.2 ? clamp(mv.y, -1, 1) : 0, side = Math.abs(mv.x) > 0.2 ? clamp(mv.x, -1, 1) : 0;
  if (E9) {
    if (!(V.climbT > dt * 1.5) || mv.x !== K.mx9 || mv.y !== K.my9) { K.mx9 = mv.x; K.my9 = mv.y; faceKeys299(mv.x, mv.y, input.yaw, K.nx, K.nz, FK9); K.up9 = FK9[0]; K.side9 = FK9[1]; }
    up = K.up9; side = K.side9;
  }
  if (K.down7) {
    if (K.down7 === 1) { K.down7 = 2; K.dx7 = mv.x; K.dy7 = mv.y; }
    const l7 = Math.hypot(mv.x, mv.y);
    if (l7 > 0.2 && mv.x * K.dx7 + mv.y * K.dy7 > 0.5 * l7 * Math.hypot(K.dx7, K.dy7)) { up = -1; side = 0; } else K.down7 = 0;
  }
  if (input.dodge) { leaveClimb(h, V, 0, 0.8, ev, 'drop'); V.let337 = CLIMB337.on; if (BUG340.on && K.kind === 'tree') { V.safe340 = true; V.no340 = (K.c && K.c.tree295) || null; BUG340.n.lets++; } return; }
  const tree5 = K.kind === 'tree' ? K.c && K.c.tree295 : null;
  if (ready295(h, input)) { startPlunge295(h, V, input, ctx, ev, true); return; }
  const g7 = tree5 ? K.g7 : null, w7 = g7 ? way327(g7, K.nx, K.nz, WO7) : null, o7 = w7 ? WO7[0] : 0;
  if (w7) K.seat5 = w7;
  const top5 = tree5 && !K.seat5 ? K.top5 : NaN;
  if (tree5 && input.jump && K.hop <= 0 && !(up > 0.3 && !(K.Y > top5 - 0.1))) { V.usedJump = true; leapTree295(h, V, input, ev); return; }
  if (input.jump && K.hop <= 0) {
    if (up > 0.3 && (E9 || h.st >= C.hopSt)) { K.hop = C.hopT; h.st = Math.max(0, h.st - (E9 ? E9.hopSt : C.hopSt)); V.usedJump = true; ev.push({ type: 'hop238' }); }
    else if (up <= 0.3) { V.usedJump = true; leaveClimb(h, V, C.leap[1], C.leap[0], ev, 'leap'); return; }
  }
  let dY = 0;
  const fast9 = !!E9 && !!input.sprint && h.st > 1, k9 = fast9 ? E9.climb.fast : 1, T9 = E9 ? E9.climb : C;
  if (K.hop > 0) { K.hop -= dt; dY = ((E9 ? E9.hopUp : C.hopUp) / C.hopT) * dt; side = 0; }
  else dY = (up > 0 ? up * T9.up : up * T9.down) * k9 * dt;
  let j5 = 0;
  if (tree5 && K.jolt5 > 0) {
    const J = TREE295.jolt; j5 = K.jolt5 / J.t; K.jolt5 = Math.max(0, K.jolt5 - dt); side = 0;
    dY = H && K.Y - supportH238(K.x, K.z, K.y0 + 0.4, H) > J.low ? -J.drop * K.jk5 * (dt / J.t) * 2 * j5 : 0;
  }
  let lead7 = 0;
  if (w7) {
    if (side !== 0 && side * o7 > 0 && Math.abs(o7) > TREE327.lead.on && K.Y > g7.clear) side = 0;
    if (dY > 0 && side === 0) { lead7 = lead327(o7, K.r5 + TREE295.hold.standoff, dt, k9); if (Math.abs(lead7) < 1e-4) lead7 = 0; }
  }
  const moving = Math.abs(dY) > 1e-5 || Math.abs(side) > 0 || lead7 !== 0;
  if (E9) { if (fast9 && moving) { h.st = Math.max(0, h.st - E9.climb.fastSt * dt); h.stDelay = Math.max(h.stDelay, 0.4); } }
  else { h.st -= drain294(moving ? C.stMove : C.stHang, wet294()) * dt; h.stDelay = Math.max(h.stDelay, 0.5); }
  if (!E9 && h.st <= 0) { h.st = 0; leaveClimb(h, V, 0, 0.6, ev, 'slip'); return; }
  let Y = K.Y + dY;
  if (Y - K.y0 > maxH294()) Y = K.y0 + maxH294();
  if (Y > top5) { Y = Math.max(top5, K.Y - 2 * dt); if (!K.up5) { K.up5 = 1; TREE295.n.tops++; ev.push({ type: 'treeTop295', h: Y - K.y0 }); } }
  if (w7 && dY > 0) {
    const m7 = Math.min(Math.abs(o7) > TREE327.lead.tol ? g7.clear : Infinity, w7.y - C.reachTop + 0.02);
    if (Y > m7) Y = Math.max(m7, Math.min(K.Y, Y));
  }
  const rx = K.nz, rz = -K.nx;
  const ox = K.x, oz = K.z, oY = K.Y, onx = K.nx, onz = K.nz;
  let ok = false;
  if (side !== 0 || lead7 !== 0) {
    const m7 = side !== 0 ? side * T9.side * k9 * dt : lead7;
    ok = climbPlace(h, V, Y, K.x + rx * m7, K.z + rz * m7, H);
    if (!ok) { K.x = ox; K.z = oz; K.Y = oY; K.nx = onx; K.nz = onz; }
  }
  if (!ok) {
    ok = climbPlace(h, V, Y, K.x, K.z, H);
    if (!ok) { K.x = ox; K.z = oz; K.Y = oY; K.nx = onx; K.nz = onz; Y = oY; }
    if (!ok && dY > 0 && easedOff294(K, oY + dY, H)) {
      h.pos.set(K.x, K.Y, K.z);
      CLIMB294.n.eased++;
      startMantle(h, V, EO4[0], EO4[1], EO4[2], EO4[2] - K.Y, false, true, ev);
      return;
    }
    if (!ok && dY < 0 && CLIMB337.on && K.kind === 'terrain' && H && K.Y - supportH238(K.x, K.z, K.Y + 0.1, H) < CLIMB337.foot) {
      h.pos.set(K.x, K.Y, K.z); CLIMB337.n.lets++;
      leaveClimb(h, V, 0, 0.3, ev, 'drop');
      return;
    }
  }
  const trav = Math.abs(K.Y - oY) + Math.hypot(K.x - ox, K.z - oz);
  K.ph += trav / T9.grip * Math.PI;
  K.grip += trav;
  if (K.grip > T9.grip) { K.grip -= T9.grip; ev.push({ type: 'grip238' }); }
  if (SHORE308.on && dY < 0 && ENV.water) {
    const w8 = ENV.water(K.x, K.z);
    if (w8 && w8.depth > SWIM238.enter && K.Y <= w8.surface - SHORE308.sink) { h.pos.set(K.x, K.Y, K.z); exitToMove(h, V); V.ext = 0.25; V.y = h.pos.y; SHORE308.n.downs++; return; }
  }
  if (H) {
    const g = supportH238(K.x, K.z, K.Y + 0.1, H);
    if (dY < 0 && K.Y <= g + 0.03 && (!CLIMB337.on || K.kind !== 'terrain' || stands337(K.x, K.z, K.Y, g, H))) { K.Y = g; h.pos.set(K.x, g, K.z); exitToMove(h, V); V.n.downs = (V.n.downs || 0) + 1; return; }
  }
  if (K.noTop337 && up > 0) K.noTop337 = false;
  if (H && !K.noTop337) {
    let top = NaN, lx = 0, lz = 0;
    if (tree5) {
      const s = K.seat5;
      if (s && up > 0 && s.y - K.Y <= C.reachTop && (!w7 || Math.abs(o7) <= TREE327.lead.on)) {
        seatOn295(K.c, s); V.free5 = false; V.wx5 = -K.nx; V.wz5 = -K.nz;
        if (fin(input.yaw) && Math.hypot(mv.x, mv.y) > 0.2) { const sy = Math.sin(input.yaw), cy = Math.cos(input.yaw); V.wx5 = cy * mv.x - sy * mv.y; V.wz5 = -sy * mv.x - cy * mv.y; }
        h.pos.set(K.x, K.Y, K.z); TREE295.n.seats++; startMantle(h, V, s.x, s.z, s.y, s.y - K.Y, false, true, ev);
        if (w7) { V.m.T = TREE327.down.T; TREE327.n.ways++; }
        return;
      }
    } else if (K.kind === 'col' && K.c) {
      const t = topOf238(K.c, H);
      if (t - K.Y <= C.reachTop) { top = t; const s = Math.max(0, K.c.r - 0.45); lx = K.c.x + K.nx * s; lz = K.c.z + K.nz * s; }
    } else {
      topOut387(K, K.Y, H, PL);
      if (PL.ok && PL.H <= C.reachTop) { top = PL.top; lx = PL.lx; lz = PL.lz; }
    }
    if (fin(top) && (!ENV.inBounds || ENV.inBounds(lx, lz)) && (hands337(lx, lz) || K.kind === 'col') && (K.kind === 'col' || landOk(top, lx, lz, H))) {
      h.pos.set(K.x, K.Y, K.z);
      startMantle(h, V, lx, lz, top, top - K.Y, false, true, ev);
      return;
    }
  }
  if (BUG340.on && tree5 && stall340(K, dt, Math.hypot(mv.x, mv.y) > 0.2, K.x, K.Y, K.z)) { leaveClimb(h, V, 0, 0.8, ev, 'drop'); V.let337 = CLIMB337.on; V.safe340 = true; V.no340 = tree5; BUG340.n.stalls++; return; }
  const s = Math.sin(K.ph);
  put(P, POSE.climb, 1); putLs(V, POSE.climb, 1);
  P.armLX += -0.32 * s; P.armRX += 0.32 * s; P.legLX += 0.35 * s; P.legRX -= 0.35 * s;
  V.lsT[0] += 0.08 * s; V.lsT[1] -= 0.08 * s;
  if (tree5) {
    K.still5 = moving ? 0 : K.still5 + dt;
    put(P, POSE.trunk, 1); putLs(V, POSE.trunk, 1);
    const q = 0.5 + 0.5 * Math.min(1, K.r5 / 0.4);
    P.armLX += -0.26 * s; P.armRX += 0.26 * s; P.legLX += 0.3 * s; P.legRX -= 0.3 * s;
    P.armLZ *= q; P.armRZ *= q; P.legLZ *= q; P.legRZ *= q;
    V.lsT[0] += 0.07 * s; V.lsT[1] -= 0.07 * s;
    if (j5 > 0) { const e = Math.sin(Math.PI * Math.min(1, j5)); P.torsoX -= 0.35 * e; P.headX -= 0.25 * e; P.torsoZ = (P.torsoZ || 0) + 0.2 * e; }
  }
  if (K.hop > 0) { P.armLX = -2.95; P.armRX = -2.95; P.legLX = -0.4; P.legRX = -0.3; V.lsT[0] = 0.95; V.lsT[1] = 0.95; }
  V.rate = j5 > 0 ? 22 : 12;
}
export function vertPreMove238(h) {
  const V = vstate238(h);
  VRC238.free = false; VRC238.standY = NaN; VRC238.dropOK = false; VRC238.grade = NaN; VRC238.own = false; VRC238.feetY = NaN;
  VRC238.hand337 = false;
  if (!VERT238.on) return;
  VRC238.free = V.air || (h.state === 'vert' && (V.phase === 'mantle' || V.phase === 'vault' || V.phase === 'climb'));
  if (h.state === 'swim' || h.state === 'ride238') V.hand337 = false;
  VRC238.hand337 = CLIMB337.on && !!V.hand337;
  if (!V.air) V.let337 = false;
  VRC238.standY = h.pos.y + (V.air ? 0.05 : VERT238.stepTol);
  VRC238.dropOK = V.dropT >= VERT238.drop.press;
  VRC238.soft5 = V.off5 > 0 ? V.offc5 : null;
  if (CLIMB294.on && !(h.state === 'swim' || h.state === 'ride238' || h.state === 'rope241' || (h.sw238 && h.sw238.climb > 0) || h.drop238 > 0)) {
    VRC238.own = true; VRC238.feetY = h.pos.y;
    if (h.state === 'vert' && (V.phase === 'scramble' || V.phase === 'slide')) VRC238.grade = CLIMB294.hands * CLIMB294.scramble.give;
  }
}
const MP = [0, 0, 0];
function overAir(x, z, y, px, pz, H) {
  const hb = H(x, z);
  if (hb > y + 0.12 || !!(ENV.blocked && ENV.blocked(px, pz, x, z))) return true;
  if (REACH240.on && ENV.reach) {
    const ha = H(px, pz), d = Math.hypot(x - px, z - pz);
    if (airStepRefused240(ha, hb, d, -Infinity) && airStepRefused240(ha, hb, d, ENV.reach(x, z))) { REACH240.n.wallRefused++; return true; }
  }
  return false;
}
const O387 = [0, 0];
function fallOut387(h, V, dt, y, H) {
  if (!ENV.out387 || V.vy > 0 || !(h.pos.z > CLIMB337.reachZ) || !(y - supportH238(h.pos.x, h.pos.z, y + 0.05, H) > 1.2)) return;
  if (!ENV.out387(h.pos.x, y, h.pos.z, 0.34, O387)) return;
  const l = Math.hypot(O387[0], O387[1]);
  if (!(l > 1e-4)) return;
  const ux = O387[0] / l, uz = O387[1] / l, m = Math.min(l, 9 * dt), qx = h.pos.x + ux * m, qz = h.pos.z + uz * m, vn = h.vel.x * ux + h.vel.z * uz;
  if (vn < 0) { h.vel.x -= ux * vn; h.vel.z -= uz * vn; }
  if (!overAir(qx, qz, y, h.pos.x, h.pos.z, H)) { h.pos.x = qx; h.pos.z = qz; LEDGE387.n.outs = (LEDGE387.n.outs || 0) + 1; }
}
export function vertAfter238(h, dt, px, pz, py, ctx, ev, hFn) {
  const V = vstate238(h), H = hFn || ENV.h;
  VRC238.free = false; VRC238.standY = NaN; VRC238.dropOK = false; VRC238.grade = NaN;
  if (!VERT238.on || !H) { VRC238.own = false; if (H) h.pos.y = H(h.pos.x, h.pos.z); return; }
  const ph = V.phase;
  if (h.state === 'vert' && (ph === 'mantle' || ph === 'vault')) {
    const u7 = V.m.rev ? lowerU327(V) : V.t / Math.max(1e-3, V.m.T);
    mantlePath238(V.m, u7, MP);
    over299(V.m, u7, MP, H);
    h.pos.set(MP[0], MP[1], MP[2]);
    if (V.m.rev) { if (V.t >= V.m.T) (V.m.rev337 ? lowered337 : lowered327)(h, V, ev, H); }
    else if (V.t >= V.m.T) { h.pos.set(V.m.x1, V.m.y1, V.m.z1); exitToMove(h, V); V.cool = VERT238.jump.cool; }
  } else if (h.state === 'vert' && ph === 'climb') {
    const K = V.cl;
    K.enter = Math.min(1, K.enter + dt / 0.2);
    const e = smooth(K.enter);
    h.pos.set(K.ex + (K.x - K.ex) * e, K.Y, K.ez + (K.z - K.ez) * e);
  } else if (V.ext > 0) {
    const g = supportH238(h.pos.x, h.pos.z, h.pos.y + VERT238.stepTol, H);
    if (Math.abs(h.pos.y - g) < 0.3 || !fin(h.pos.y)) h.pos.y = g;
  } else if (V.air) {
    const y = py;
    if ((h.pos.x !== px || h.pos.z !== pz) && overAir(h.pos.x, h.pos.z, y, px, pz, H)) {
      if (!overAir(h.pos.x, pz, y, px, pz, H)) { h.pos.z = pz; h.vel.z = 0; }
      else if (!overAir(px, h.pos.z, y, px, pz, H)) { h.pos.x = px; h.vel.x = 0; }
      else { h.pos.x = px; h.pos.z = pz; h.vel.x *= -0.15; h.vel.z *= -0.15; }
    }
    if (LEDGE387.live) fallOut387(h, V, dt, y, H);
    V.vy = Math.max(-VERT238.vMax, V.vy - VERT238.g * dt);
    let ny = y + V.vy * dt;
    if (ny > V.peakY || !fin(V.peakY)) V.peakY = ny;
    if (fin(V.jumpY)) V.apexH = Math.max(V.apexH, V.peakY - V.jumpY);
    const g = supportH238(h.pos.x, h.pos.z, Math.max(y, ny) + 0.05, H);
    const w240 = REACH240.on && ENV.water && V.vy < 0 ? ENV.water(h.pos.x, h.pos.z) : null;
    if (w240 && plunge240(ny, V.vy, w240.depth, w240.surface, g)) {
      if (ny < g) ny = g;
      const fallH = Math.max(0, (fin(V.peakY) ? V.peakY : ny) - w240.surface);
      V.air = false; V.lastFallH = fallH; V.lastLand = 'splash'; V.n.lands++; REACH240.n.plunges++;
      ev.push({ type: 'plunge238', h: fallH, v: -V.vy, x: h.pos.x, z: h.pos.z, W: w240.surface });
      V.splash330 = V.vy; V.vy = 0;
      h.vel.multiplyScalar(0.5);
      if (h.state === 'vert') exitToMove(h, V);
    } else if (ny <= g) { ny = g; land(h, V, g, ctx, ev, w240 && w240.depth >= REACH240.water.wade ? w240.surface : NaN); }
    h.pos.y = ny;
  } else {
    if (V.hold5) { h.pos.x = px; h.pos.z = pz; h.vel.multiplyScalar(0.8); }
    const s5 = ENV.seats295.length ? seatUnder295(px, py, pz) : null;
    let low7 = false;
    if (s5 && s5.g7) {
      const G7 = s5.g7, dx7 = h.pos.x - px, dz7 = h.pos.z - pz, e7 = edge327(ENV.seats295, G7.over, px, py, pz, h.pos.x, h.pos.z, ST7);
      V.off5 = 0.5; V.offc5 = s5.c;
      if (!e7) V.edge5 = 0;
      else {
        V.edge5 = e7 === 1 && V.free5 && h.state === 'move' && Math.hypot(dx7, dz7) > 1e-5 && (!BUG340.on || V.push340) ? (V.edge5 || 0) + dt : 0;
        if (V.edge5 < TREE295.seatHold) { h.pos.x = ST7[0]; h.pos.z = ST7[1]; }
        else if (down327(G7, s5.g, px, pz, dx7, dz7, VERT238.climb.reachTop + 0.02, DN7)) { h.pos.x = px; h.pos.z = pz; h.pos.y = py; lower327(h, V, s5, ev); low7 = true; }
      }
    } else if (s5 && s5.c) {
      const ox = h.pos.x - s5.x, oz = h.pos.z - s5.z, od = Math.hypot(ox, oz);
      V.off5 = 0.5; V.offc5 = s5.c;
      if (od > s5.r) { V.edge5 = V.free5 && (!BUG340.on || V.push340) ? (V.edge5 || 0) + dt : 0;   if (V.edge5 < TREE295.seatHold) { h.pos.x = s5.x + ox / od * s5.r; h.pos.z = s5.z + oz / od * s5.r; } } else V.edge5 = 0;
    }
    const g = supportH238(h.pos.x, h.pos.z, py + VERT238.stepTol, H);
    const trav = Math.hypot(h.pos.x - px, h.pos.z - pz), drop = py - g;
    if (low7) {   } else if (drop <= VERT238.snap.down * trav + VERT238.snap.pad || !fin(py)) h.pos.y = g;
    else {
      V.air = true; V.vy = 0; V.peakY = py; V.jumpY = NaN; V.t = 0; V.walkOff = true;
      h.pos.y = py;
      if (h.state === 'move' || (h.state === 'vert' && (V.phase === 'scramble' || V.phase === 'slide'))) { h.state = 'vert'; V.phase = 'air'; V.knocked = false; }
    }
  }
  if (V.off5 > 0 && (V.air || h.state !== 'move')) V.off5 -= dt;
  if (ENV.seats295.length && h.state !== 'vert') {
    const q7 = ENV.seats295[0], G7 = q7.g7;
    if (G7 ? (!V.air && h.pos.y < G7.low - 1) || Math.hypot(h.pos.x - G7.over.x, h.pos.z - G7.over.z) > 9 : Math.hypot(h.pos.x - q7.x, h.pos.z - q7.z) > 3) ENV.seats295.length = 0;
  }
  if (!fin(h.pos.x + h.pos.y + h.pos.z)) {
    V.n.nan++;
    h.pos.x = fin(px) ? px : 0; h.pos.z = fin(pz) ? pz : 0;
    const g = H(h.pos.x, h.pos.z);
    h.pos.y = fin(g) ? g : 0;
    V.air = false; V.vy = 0; if (h.state === 'vert') exitToMove(h, V);
  }
  const tg = H(h.pos.x, h.pos.z);
  VTOP238.on = !V.air && h.state !== 'vert' && h.pos.y > tg + 0.05;
  VTOP238.y = h.pos.y;
  V.onTop = VTOP238.on;
  V.y = h.pos.y;
  VRC238.own = false; VRC238.feetY = NaN;
}
function land(h, V, g, ctx, ev, wetW = NaN) {
  const Lr = VERT238.land, fallH = Math.max(0, (fin(V.peakY) ? V.peakY : g) - g), v = -V.vy, wet = fin(wetW);
  V.air = false; V.vy = 0; V.lastFallH = fallH; V.n.lands++;
  if (!(fallH <= CLIMB337.fall)) V.hand337 = false;
  let kind = fallH < Lr.soft ? 'soft' : fallH < Lr.roll ? 'med' : fallH < Lr.hard && !wet ? 'heavy' : wet ? 'med' : 'hard';
  if (wet && kind !== 'soft') REACH240.n.plunges++;
  const safe340 = BUG340.on && !!V.safe340; V.safe340 = false; V.hop340 = false; if (safe340 && kind === 'hard') kind = 'heavy';
  let dmg = 0;
  if (fallH >= Lr.dmgFrom && fin(h.hp) && fin(h.maxHp) && !safe340) {
    dmg = Math.round(Math.min(h.maxHp * Lr.dmgMax, (fallH - Lr.dmgFrom) * Lr.dmgPerM + 4));
    dmg = loss345(dmg, h.hp);
    h.hp -= dmg;
  }
  const sp = Math.hypot(h.vel.x, h.vel.z);
  if (h.state === 'vert' && V.phase === 'plunge' && h.plungeHit295) {
    V.hard = false; V.landK = clamp01((fallH - 0.3) / 6); V.landT = Lr.T[1]; V.lastLand = wet ? 'splash' : 'plunge'; V.phase = 'ground'; V.t = 0;
    h.vel.set(0, 0, 0);
    h.plungeHit295(ctx, ev, plungeMul295(fallH), fallH);
    ev.push({ type: 'land238', h: fallH, v, kind: 'plunge', dmg, x: h.pos.x, y: g, z: h.pos.z, W: wetW });
    return;
  }
  V.hard = kind === 'hard'; V.n.hard += V.hard ? 1 : 0;
  V.landK = clamp01((fallH - 0.3) / 6);
  V.landT = Lr.T[kind === 'soft' ? 0 : kind === 'med' ? 1 : kind === 'heavy' ? 2 : 3];
  if (h.state === 'vert') {
    if (kind === 'heavy' && sp > 2 && h.startDodge && !V.knocked && ctx && ctx.sfx) {
      const st0 = h.st;
      h.state = 'move'; h.vel.y = 0;
      h.startDodge(h.vel, true, ctx);
      h.st = st0; kind = 'roll';
      V.phase = 'ground';
    } else { V.phase = 'land'; V.t = 0; }
  }
  V.lastLand = kind;
  if (V.hard) h.vel.multiplyScalar(0.2);
  if (wet) V.lastLand = 'splash';
  ev.push({ type: 'land238', h: fallH, v, kind, dmg, x: h.pos.x, y: g, z: h.pos.z, W: wetW });
}
export function ropeMantle238(h, x1, z1, y1, ev) {
  const V = vstate238(h);
  startMantle(h, V, x1, z1, y1, y1 - h.pos.y, false, true, ev);
  V.y = h.pos.y;
}
export function ropeAir238(h, vx, vy, vz, knocked, keepPeak) {
  const V = vstate238(h);
  V.air = true; V.vy = fin(vy) ? vy : 0; V.t = 0; V.jumpY = NaN; V.knocked = !!knocked; V.walkOff = false;
  if (!keepPeak || !fin(V.peakY) || V.peakY < h.pos.y) V.peakY = h.pos.y;
  if (h.state === 'rope241' || h.state === 'move' || h.state === 'vert') { h.state = 'vert'; V.phase = 'air'; }
  h.vel.set(fin(vx) ? vx : 0, 0, fin(vz) ? vz : 0);
  V.y = h.pos.y;
}
export function ropeGround238(h) {
  const V = vstate238(h);
  V.air = false; V.vy = 0; V.phase = 'ground'; V.t = 0; V.knocked = false; V.hard = false; V.cool = VERT238.jump.cool;
  h.state = 'move'; h.t = 0;
  V.y = h.pos.y;
}
export function ropeTake238(h) {
  const V = vstate238(h), was = V.air;
  V.air = false; V.phase = 'ground'; V.t = 0; V.press = 0; V.cpress = 0; V.dropT = 0;
  return was;
}
export function vertLegs238(h, dt) {
  const V = vstate238(h), O = h.out;
  if (!O) return;
  const k = 1 - Math.exp(-(V.rate || 12) * (dt > 0 ? dt : 0.016));
  V.ls[0] += (V.lsT[0] - V.ls[0]) * k; V.ls[1] += (V.lsT[1] - V.ls[1]) * k;
  if (!fin(V.ls[0])) V.ls[0] = 1;
  if (!fin(V.ls[1])) V.ls[1] = 1;
  O.legLS = clamp(V.ls[0], 0.55, 1); O.legRS = clamp(V.ls[1], 0.55, 1);
}
export function vertCam238(h, dt) {
  const V = vstate238(h);
  const want = h.state === 'vert' && (V.phase === 'climb' || (V.phase === 'mantle' && V.m.fromClimb)) ? 1 : 0;
  V.camW += (want - V.camW) * (1 - Math.exp(-VERT238.cam.rate * (dt > 0 ? dt : 0)));
  if (!fin(V.camW)) V.camW = 0;
  return V.camW;
}
export function readout238(h) {
  const V = vstate238(h), r2 = (v) => (fin(v) ? Math.round(v * 100) / 100 : null);
  return { on: VERT238.on, state: h.state === 'vert' ? V.phase : h.state, air: V.air, vy: r2(V.vy), climbT: r2(V.climbT), lastLedgeH: r2(V.lastLedgeH),
    apexH: r2(V.apexH), lastFallH: r2(V.lastFallH), lastLand: V.lastLand, onTop: V.onTop, y: r2(h.pos.y), st: r2(h.st), n: { ...V.n } };
}
