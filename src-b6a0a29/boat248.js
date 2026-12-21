import { SWIM238 } from './swim238.js';
import { cleanBay329 } from './sea329.js';
import { cleanSea303 } from './isle303.js';
import { RIVER253, cleanRiver253 } from './river253.js';
const Q248 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TAU = Math.PI * 2;
export const BOAT248 = {
  on: !/[?&]boat248=0\b/.test(Q248),
  files: { hull: 'assets/models/boat248.glb', paddle: 'assets/models/paddle248.glb', trap: 'assets/models/trap248.glb' },
  len: 3.6, ends: 1.3, r: 0.42, draft: 0.15, paddle: 1.5,
  float: { hard: 0.06, min: 0.12, ok: 0.3 },
  speed: { top: 4.2, burst: 4.9, back: 1.5, turnPush: 0.7, brakeFrom: 0.35 },
  drag: 0.42, accel: 1.15, steady: 0.62, latDrag: 3.2, brake: 5, aground: 6, agroundCut: 0.85, deeper: 0.15,
  hz: { normal: 0.85, burst: 1.2, turn: 0.75 }, catch: 0.08, keep: 2,
  turn: { rest: 0.55, run: 1.15, at: 2, k: 3, kick: 0.05 },
  stamina: { drain: 9, min: 10 },
  roll: { turn: 0.03, cap: 0.11, stroke: 0.035, swell: 0.012 }, bob: { swell: 0.012, stroke: 0.018 }, pitch: 0.014,
  bump: { v: 0.6, keep: 0.5 },
  seat: { z: -0.45, up: 0.2, t: 0.55, hop: 0.28 },
  reach: 1.9, body: 0.45,
  exit: { wade: 0.45, up: 0.9, t: 0.45, off: 0.95, bow: 0.4, hop: 0.22 },
  cam: { lift: 0.12, dist: 0.3, pitch: 0.05, rate: 3, follow: 0.9, idle: 1.2, from: 1.2 },
  wake: { every: 0.3, from: 1.0 },
  home: [-0.25, -0.16, -0.34, 0.25, 0, 0.5, -0.45],
  back: { rot: 1.95, y: 0.56 },
  see: 13, mark: 'boat248:canoe',
  trap: { x: -45.2, z: 51.4, reach: 2.6, items: ['crabShell', 'hareFur', 'ore'], r: 0.16,
    prompt: '<kbd>F</kbd> 筌を引き上げる', took: ['筌を引き上げた', '沢蟹が入っていた　杭に結び直しておく'], swim: ['杭に筌が結んである', '泳ぎながらでは引き上げられない　舟から引く'] },
  text: {
    board: '<kbd>F</kbd> 丸木舟に乗る',
    aboard: '　<kbd>W</kbd> 漕ぐ　<kbd>A</kbd><kbd>D</kbd> 向き　<kbd>S</kbd> 止める　<kbd>Shift</kbd> 力漕',
    stand: '<kbd>F</kbd> 降りて立つ',
    dive: '<kbd>F</kbd> 降りて泳ぐ',
    teach: ['丸木舟　W で漕ぐ・A D で向きを変える', 'S で止めて後ろへ　Shift で力いっぱい漕ぐ　F で降りる'],
    ground: ['舟底が浅瀬に着いた', 'F で降りる　S で沖へ戻す'],
    swim: ['深い水に降りた', '泳いで岸へ　舟はここに残る'],
    rope: ['舟の上からは縄を投げられない', '岸か小島に上がってから T'],
    fair: ['何かに狙われている', '舟が揺れた　次の一撃は当たる'],
    spent: ['息が上がった', '力漕は休んでから'],
  },
  n: { boards: 0, strokes: 0, grounds: 0, bumps: 0, exits: 0, exitGround: 0, exitSwim: 0, thrown: 0, nan: 0, trap: 0, spared: 0, loads: 0, home: 0 },
};
export const BOAT249 = {
  on: BOAT248.on && !/[?&]boat249=0\b/.test(Q248),
  files: { hull: 'assets/models/boat249.glb', rack: 'assets/models/rack249.glb' },
  len: 4.2, ends: 1.6, r: 0.36, draft: 0.13,
  seat: { z: -0.48, y: 0.43, t: 0.44, keys: 0.4, push: 1.5 },
  stow: { z: -0.2, y: 0.05, t: 0.4 },
  wake: { n: 10, every: 0.24, from: 0.5, full: 3.6, bow: 1.45, idle: 3.2, life: 2.6 },
  drip: 0.085,
  beach: { want: 0.11, clear: 3.4, rackClear: 2.1, rack: [1.5, 0.85], drag: 1.5 },
  rays: 48,
  n: { stows: 0, unstows: 0, drips: 0, rings: 0, cleared: 0, drifted: 0, push: 0, wake: 0 },
};
if (BOAT249.on) {
  BOAT248.files.hull = BOAT249.files.hull;
  BOAT248.len = BOAT249.len; BOAT248.ends = BOAT249.ends; BOAT248.r = BOAT249.r; BOAT248.draft = BOAT249.draft;
  BOAT248.seat.z = BOAT249.seat.z; BOAT248.seat.t = BOAT249.seat.t;
}
export const WAKE249_U = { uWk249: { value: new Float32Array(BOAT249.wake.n * 4) }, uWkH249: { value: new Float32Array(4) } };
export function wakeReset249() {
  const a = WAKE249_U.uWk249.value;
  for (let i = 0; i < a.length; i += 4) { a[i] = 0; a[i + 1] = 0; a[i + 2] = -99; a[i + 3] = 0; }
  WAKE249_U.uWkH249.value.fill(0);
  WK.acc = 0; WK.live = 0;
}
const WK = { acc: 0, live: 0 };
export function wakeStep249(x, z, f, t, dt) {
  const W = BOAT249.wake, a = WAKE249_U.uWk249.value, h = WAKE249_U.uWkH249.value;
  if (!Number.isFinite(x + z + f + t + dt)) return 0;
  const k = sstep(W.from, W.full, Math.abs(f));
  WK.live = k > 0 ? W.life : Math.max(0, WK.live - dt);
  if (!(WK.live > 0)) { h[0] = 0; return 0; }
  WK.acc += dt;
  if (WK.acc >= W.every) { WK.acc = 0; a.copyWithin(4, 0, a.length - 4); }
  a[0] = x; a[1] = z; a[2] = t; a[3] = k;
  h[0] = 1; h[1] = x; h[2] = z; h[3] = 16;
  return k;
}
export const WAKE249_GLSL = `
            float k9Foam = 0.0;
            if (uWkH249.x > 0.5) { // BOAT249 the canoe's wake
              vec2 k9h = wp - uWkH249.yz;
              if (dot(k9h, k9h) < uWkH249.w * uWkH249.w) {
                float k9Best = 1e3, k9Amp = 0.0, k9Age = 0.0, k9D = 0.0; vec2 k9Dir = vec2(0.0);
                for (int i = 0; i < ${BOAT249.wake.n - 1}; i++) {
                  vec4 k9A = uWk249[i], k9B = uWk249[i + 1];
                  if (k9A.w + k9B.w <= 0.0) continue;
                  vec2 k9ab = k9B.xy - k9A.xy;
                  float k9t = clamp(dot(wp - k9A.xy, k9ab) / max(dot(k9ab, k9ab), 1e-4), 0.0, 1.0);
                  vec2 k9rd = wp - (k9A.xy + k9ab * k9t);
                  float k9d = length(k9rd) + 1e-4, k9age = max(uT218 - mix(k9A.z, k9B.z, k9t), 0.0);
                  float k9phi = k9d - (0.3 + k9age * 1.0);
                  if (k9phi < k9Best) { k9Best = k9phi; k9Amp = mix(k9A.w, k9B.w, k9t); k9Age = k9age; k9D = k9d; k9Dir = k9rd / k9d; }
                }
                if (k9Amp > 0.0) {
                  float k9x = k9Best / (0.24 + 0.16 * k9Age);
                  float k9arm = cos(k9x * 2.4 + 0.5) * exp(-k9x * k9x) * exp(-k9Age * 0.8) * k9Amp;
                  g += k9Dir * k9arm * 0.2 * (1.0 - 0.6 * smoothstep(0.02, 0.09, fp));
                  float k9tr = exp(-k9D * k9D / 0.16) * smoothstep(0.15, 0.6, k9Age) * exp(-k9Age * 1.5) * k9Amp;
                  g += (vec2(l218n(wp * 7.0 + vec2(uT218 * 1.3, 0.0)), l218n(wp * 7.0 + vec2(31.0, -uT218 * 1.1))) - 0.5) * k9tr * 0.34;
                  // (seen from above the bent mirror shows little: a thin pale lacing on the crest and in the track,
                  // broken by noise, soft at every edge)
                  float k9n = l218n(wp * 3.3 + vec2(uT218 * 0.21, -uT218 * 0.13));
                  float k9cr = max(cos(k9x * 2.4 + 0.5), 0.0) * exp(-k9x * k9x) * exp(-k9Age * 0.9) * k9Amp;
                  k9Foam = clamp(k9cr * k9cr * smoothstep(0.2, 0.75, k9n) * 0.6 + k9tr * smoothstep(0.35, 0.8, l218n(wp * 11.0 + vec2(uT218 * 0.6, 4.0))) * 0.4, 0.0, 0.6);
                }
              }
            }
            `;
export const WAKE249_FOAM = `
            { // BOAT249 the wake's pale lacing
              outgoingLight = mix(outgoingLight, mix(vec3(dot(hz, vec3(0.3, 0.59, 0.11))), hz, 0.35) * 1.5 + vec3(0.015), k9Foam);
              diffuseColor.a = max(diffuseColor.a, k9Foam);
            }`;
export function boat249Lake(shader) {
  if (!BOAT249.on || !shader || typeof shader.fragmentShader !== 'string') return false;
  const mark = 'g -= r80Rings(wp, uR80.y, fp);', mark2 = 'diffuseColor.a = aOut;';
  let s = shader.fragmentShader;
  const i = s.indexOf(mark);
  if (i < 0 || s.indexOf(mark2) < i) return false;
  s = s.slice(0, i) + WAKE249_GLSL + s.slice(i);
  const j = s.indexOf(mark2) + mark2.length;
  shader.fragmentShader = `uniform vec4 uWk249[${BOAT249.wake.n}]; uniform vec4 uWkH249;\n` + s.slice(0, j) + WAKE249_FOAM + s.slice(j);
  shader.uniforms.uWk249 = WAKE249_U.uWk249; shader.uniforms.uWkH249 = WAKE249_U.uWkH249;
  return true;
}
wakeReset249();
export function nearestBeach249(x, z, lake, depth, clear = null, want = BOAT249.beach.want, out = { x: 0, z: 0, yaw: 0 }) {
  if (!lake || !depth || !Number.isFinite(x + z + lake.x + lake.z + lake.rMax)) return null;
  const c = { x: 0, z: 0, yaw: 0 }, far = lake.rMax + 1;
  let best = Infinity;
  for (let i = 0; i < BOAT249.rays; i++) {
    const a = (i / BOAT249.rays) * TAU;
    if (!homeBeach248(lake.x + Math.cos(a) * far, lake.z + Math.sin(a) * far, lake.x, lake.z, depth, want, c)) continue;
    if (clear && !clear(c)) continue;
    const dd = Math.hypot(c.x - x, c.z - z);
    if (dd < best) { best = dd; out.x = c.x; out.z = c.z; out.yaw = c.yaw; }
  }
  return best < Infinity ? out : null;
}
function strokeArms249(u, rev, o) {
  const a = u < 0.5 ? sstep(0, 1, u / 0.5) : 1 - sstep(0, 1, (u - 0.5) / 0.5);
  const e = rev ? 1 - a : a;
  o.lowX = -1.12 + 0.94 * e; o.lowZ = 0.26 + 0.06 * e; o.topX = -1.7 + 0.24 * e; o.topZ = 0.5 + 0.12 * e;
  o.lean = rev ? -0.16 + 0.3 * (1 - e) : 0.34 - 0.3 * e;
  return o;
}
const SA = { lowX: 0, lowZ: 0, topX: 0, topZ: 0, lean: 0 }, SB = { lowX: 0, lowZ: 0, topX: 0, topZ: 0, lean: 0 };
export function boatPose249(P, B) {
  if (!P || !B) return P;
  const u = fin(B.phase, 0), sk = clamp(fin(B.sk, 0), 0, 1), bk = clamp(fin(B.bk, 0), 0, 1), rk = clamp(fin(B.rk, 0), 0, 1);
  const sd = clamp(fin(B.sideK, 1), -1, 1), kS = (1 - sd) / 2, sw = Math.sin(Math.PI * kS);
  strokeArms249(u, false, SA); strokeArms249(u, true, SB);
  let lowX = SA.lowX + (SB.lowX - SA.lowX) * rk, lowZ = SA.lowZ + (SB.lowZ - SA.lowZ) * rk;
  let topX = SA.topX + (SB.topX - SA.topX) * rk, topZ = SA.topZ + (SB.topZ - SA.topZ) * rk, lean = SA.lean + (SB.lean - SA.lean) * rk;
  const uv = u < BOAT248.catch ? u + 1 : u, up = uv > 0.5 ? Math.sin(Math.PI * (uv - 0.5) / (0.5 + BOAT248.catch)) : 0;
  lowZ += 0.42 * up; topX += 0.5 * up; topZ -= 0.3 * up;
  lowX += (-0.3 - lowX) * bk; lowZ += (0.36 - lowZ) * bk; topX += (-1.5 - topX) * bk; topZ += (0.6 - topZ) * bk; lean += (-0.04 - lean) * bk;
  const k = Math.max(sk, bk);
  const rx = -0.5 + 0.025 * Math.sin(fin(B.t, 0) * 1.3), rz = 0.2;
  const lx = rx + (lowX - rx) * k, lz = rz + (lowZ - rz) * k, tx = rx + (topX - rx) * k, tz = -rz + (topZ + rz) * k;
  P.armRX = lx + (tx - lx) * kS - 0.12 * sw * k; P.armRZ = lz + (-tz - lz) * kS;
  P.armLX = tx + (lx - tx) * kS - 0.12 * sw * k; P.armLZ = tz + (-lz - tz) * kS;
  P.handRX = 0; P.handRY = 0;
  P.hipsRX = 0; P.hipsRY = 0; P.hipsY = 0; P.hipsZ = 0; P.hipTwist = 0; P.heel = 0;
  P.torsoX = 0.12 + lean * k; P.torsoY = 0.16 * sd * k * Math.cos(Math.PI * u) * (1 - 2 * rk); P.torsoZ = -0.05 * sd * k;
  P.headX = -0.08 - 0.5 * lean * k; P.headY = 0;
  P.legLX = -1.12; P.legRX = -1.2; P.legLZ = -0.12; P.legRZ = 0.12;
  const o = clamp(fin(B.out, 0), 0, 1);
  if (o > 0) {
    const st = Math.sin(Math.PI * o);
    P.legLX = P.legLX * (1 - o) - 0.35 * st; P.legRX = P.legRX * (1 - o) + 0.15 * st;
    P.armLX += (-0.25 - P.armLX) * o; P.armRX += (-0.25 - P.armRX) * o; P.armLZ += (-0.12 - P.armLZ) * o; P.armRZ += (0.12 - P.armRZ) * o;
    P.torsoX = P.torsoX * (1 - o) + 0.05 * o + 0.3 * st; P.headX = P.headX * (1 - o) - 0.15 * st;
  }
  for (const key in P) if (!Number.isFinite(P[key])) P[key] = 0;
  return P;
}
export const BOAT248_MARKS = {
  'boat248:canoe': { page: '', place: true, seal: '舟', tag: '丸木舟', sub: '湖を渡る舟', label: '湖の丸木舟',
    text: '湖の岸に上げてあった丸木舟。一本の幹をくり抜いたもので、櫂が一本ついている。小島にも向こう岸にも泳ぐよりずっと早く着く。降りた場所にそのまま残る。' },
};
export function cleanBoat248(src) {
  if (src === null || typeof src !== 'object' || Array.isArray(src)) return null;
  const x = Number(src.x), z = Number(src.z);
  let yaw = Number(src.yaw);
  const out = {};
  if (Number.isFinite(x) && Number.isFinite(z) && Math.abs(x) <= 500 && Math.abs(z) <= 500) {
    if (!Number.isFinite(yaw)) yaw = 0;
    out.x = Math.round(x * 100) / 100; out.z = Math.round(z * 100) / 100; out.yaw = Math.round(wrap(yaw) * 1000) / 1000;
  }
  if (src.t) out.t = 1;
  if (src.r) out.r = 1;
  const rv = cleanRiver253(src.rv);
  if (rv) out.rv = rv;
  const sv = cleanSea303(src.sv);
  if (sv) out.sv = sv;
  const bv = cleanBay329(src.bv);
  if (bv) out.bv = bv;
  return 'x' in out || out.t || out.r || out.rv || out.sv || out.bv ? out : null;
}
export function boatSpot248(saved, env) {
  const s = cleanBoat248(saved);
  if (!s || !('x' in s)) return null;
  const e = env || {};
  if (e.depth && !(e.depth(s.x, s.z) >= BOAT248.float.hard)) return null;
  if (e.free && !e.free(s.x, s.z)) return null;
  return s;
}
export function homeBeach248(px, pz, cx, cz, depth, want = 0.24, out = { x: 0, z: 0, yaw: 0 }) {
  const dx = cx - px, dz = cz - pz, l = Math.hypot(dx, dz);
  if (!(l > 0.5) || !Number.isFinite(l) || !depth) return null;
  for (let t = 0; t <= l; t += 0.1) {
    const x = px + (dx / l) * t, z = pz + (dz / l) * t;
    if (depth(x, z) >= want) { out.x = x; out.z = z; out.yaw = Math.atan2(dx, dz); return out; }
  }
  return null;
}
export function strokePulse248(p) {
  const u = fin(p, 0) - Math.floor(fin(p, 0));
  return u < 0.5 ? Math.PI * Math.sin(TAU * u) : 0;
}
export function boatState248() {
  return { x: 0, z: 0, yaw: 0, vx: 0, vz: 0, w: 0, f: 0, phase: 0, stroking: false, fired: true, side: 1, sideK: 1, sk: 0, kept: 0, rSide: -1,
    roll: 0, bob: 0, pitch: 0, pulse: 0, braking: false, bk: 0, g: 0, t: 0, burst: false, nan: 0, rock: 0, out: 0,
    stuck: false, half: true, rk: 0 };
}
const PUSH = { x: 0, z: 0 };
const FLOW = { x: 0, z: 0, v: 0, k: 0, up: 1, yaw: 0, rough: 0, carry: 0 };
export function hullStep248(B, inp, env, dt, ev) {
  const C = BOAT248, d = clamp(fin(dt, 0), 0, 0.1);
  ev.stroke = 0; ev.ground = 0; ev.bump = 0;
  if (!(d > 0) || !B) return B;
  const x0 = B.x, z0 = B.z, yaw0 = B.yaw;
  const thr = clamp(fin(inp && inp.fwd, 0), -1, 1), turn = clamp(fin(inp && inp.turn, 0), -1, 1);
  B.t = fin(B.t, 0) + d;
  let wx = 0, wz = 0, rough = 0, upK = 1, yawK = 0;
  if (env.flow && env.flow(B.x, B.z, FLOW)) {
    const carry = 1 - clamp(fin(B.g, 0), 0, 1) * (1 - clamp(fin(FLOW.carry, 0), 0, 1));
    wx = fin(FLOW.x, 0) * carry; wz = fin(FLOW.z, 0) * carry;
    rough = clamp(fin(FLOW.rough, 0), 0, 1) * carry; upK = clamp(fin(FLOW.up, 1), 0, 1); yawK = Math.max(0, fin(FLOW.yaw, 0)) * carry;
    B.vx -= wx; B.vz -= wz;
  }
  B.wv = Math.hypot(wx, wz); B.rough = rough;
  let fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
  let f = B.vx * fx + B.vz * fz, l = B.vx * fz - B.vz * fx;
  const braking = thr < -0.2 && f > C.speed.brakeFrom;
  const drv = Math.abs(thr) > 0.2 && !braking, turning = Math.abs(turn) > 0.2;
  const driving = drv && !(BOAT249.on && B.stuck);
  const burst = !!(inp && inp.burst) && thr > 0.2;
  const paddling = driving || (turning && !braking);
  if (paddling) {
    let fresh = false;
    if (!B.stroking) { B.stroking = true; B.phase = 0; fresh = true; }
    else {
      B.phase += (burst ? C.hz.burst : driving ? C.hz.normal : C.hz.turn) * d;
      if (B.phase >= 1) { B.phase -= Math.floor(B.phase); fresh = true; }
    }
    if (fresh) {
      B.fired = false;
      if (turning) { B.side = (turn > 0 ? 1 : -1) * (thr < -0.2 ? -1 : 1) * (B.rSide >= 0 ? 1 : -1); B.kept = 0; }
      else { B.kept++; if (B.kept > C.keep) { B.kept = 1; B.side = -B.side; } }
      B.half = false;
    }
    if (BOAT249.on && !B.half && B.phase >= 0.5) {
      B.half = true;
      if (turning) B.side = (turn > 0 ? 1 : -1) * (thr < -0.2 ? -1 : 1) * (B.rSide >= 0 ? 1 : -1);
      else if (B.kept >= C.keep) { B.kept = 0; B.side = -B.side; }
    }
    if (!B.fired && B.phase >= C.catch) { B.fired = true; ev.stroke = burst ? 2 : 1; }
  } else if (B.stroking) {
    B.phase += C.hz.normal * d;
    if (B.phase >= 1 || B.phase < 0.5) { B.stroking = false; B.phase = 0; B.fired = true; }
  }
  const pulse = B.stroking && paddling ? strokePulse248(B.phase) : 0;
  const run = Math.min(1, Math.abs(f) / C.turn.at);
  const wT = -turn * (C.turn.rest + (C.turn.run - C.turn.rest) * run) * (f < -0.3 ? -1 : 1);
  B.w += (wT - B.w) * (1 - Math.exp(-C.turn.k * d));
  if (driving && !turning) B.w += -B.side * (B.rSide >= 0 ? 1 : -1) * C.turn.kick * (pulse / Math.PI) * d * C.turn.k * (thr > 0 ? 1 : -1);
  B.yaw = wrap(B.yaw + B.w * d);
  const lead = f >= 0 ? 1 : -1;
  const dc = env.depth(B.x, B.z), dl = env.depth(B.x + fx * C.ends * lead, B.z + fz * C.ends * lead);
  const gRaw = 1 - sstep(C.float.min, C.float.ok, Math.min(fin(dc, 0), fin(dl, 0)));
  let g = gRaw;
  if (fin(dl, 0) > fin(dc, 0) + 0.01) g *= C.deeper;
  const want = drv ? (thr > 0 ? 1 : -1) : lead;
  const dw = want === lead ? dl : env.depth(B.x + fx * C.ends * want, B.z + fz * C.ends * want);
  const cut = fin(dw, 0) > fin(dc, 0) + 0.01 ? C.deeper : 1;
  if (g > 0.6 && !(B.g > 0.6) && Math.abs(f) > 0.4 && !((wx || wz) && B.t - fin(B.gAt, -9) < 1)) { ev.ground = Math.abs(f); B.gAt = B.t; }
  B.g = g;
  const rate = driving ? C.accel : C.drag;
  let acc = 0;
  const sty = Number.isFinite(env.steady) ? clamp(env.steady, 0, 1) : C.steady;
  const push = B.stroking && paddling ? sty + (1 - sty) * pulse : 0;
  if (driving) acc = (thr > 0 ? (burst ? C.speed.burst : C.speed.top) : -C.speed.back) * rate * push;
  else if (paddling) acc = C.speed.turnPush * rate * push;
  if (driving && (wx || wz)) {
    const wl = Math.hypot(wx, wz), cs = (thr > 0 ? 1 : -1) * (fx * wx + fz * wz) / wl;
    if (cs < 0) acc *= 1 - (1 - upK) * -cs;
  }
  f += acc * (1 - C.agroundCut * gRaw * cut) * d;
  f *= Math.exp(-(rate * (braking ? C.brake : 1) + C.aground * g) * d);
  l *= Math.exp(-C.latDrag * d);
  let swing = 0;
  if (yawK > 0 && !paddling && g < 0.6) {
    const err = wrap(Math.atan2(wx, wz) - B.yaw);
    swing = clamp(err * yawK, -0.6, 0.6) * d;
    B.yaw = wrap(B.yaw + swing);
  }
  fx = Math.sin(B.yaw); fz = Math.cos(B.yaw);
  B.vx = f * fx + l * fz + wx; B.vz = f * fz - l * fx + wz;
  B.x += B.vx * d; B.z += B.vz * d;
  for (let i = -1; i <= 1; i++) {
    const ox = fx * C.ends * i, oz = fz * C.ends * i;
    if (!env.push || !env.push(B.x + ox, B.z + oz, C.r, PUSH)) continue;
    const px = PUSH.x, pz = PUSH.z, pl = Math.hypot(px, pz);
    if (!(pl > 1e-5) || !Number.isFinite(pl) || pl > 2) continue;
    B.x += px; B.z += pz;
    if (i) B.yaw = wrap(B.yaw + clamp((px * fz - pz * fx) / (C.ends * i) * 0.5, -0.06, 0.06));
    const nx = px / pl, nz = pz / pl, vn = B.vx * nx + B.vz * nz;
    if (vn < 0) {
      B.vx -= nx * vn; B.vz -= nz * vn;
      if (-vn > C.bump.v) { ev.bump = Math.max(ev.bump, -vn); B.vx *= C.bump.keep; B.vz *= C.bump.keep; }
    }
  }
  {
    const bx = Math.sin(B.yaw) * C.ends, bz = Math.cos(B.yaw) * C.ends;
    const b0x = Math.sin(yaw0) * C.ends, b0z = Math.cos(yaw0) * C.ends;
    let m1 = Math.min(fin(env.depth(B.x + bx, B.z + bz), 0), fin(env.depth(B.x - bx, B.z - bz), 0), fin(env.depth(B.x, B.z), 0)), m0 = NaN;
    if (BOAT249.on && m1 < C.float.hard) {
      const s9 = B.vx * bx + B.vz * bz >= 0 ? 1 : -1;
      m1 = Math.min(fin(env.depth(B.x + bx * s9, B.z + bz * s9), 0), fin(env.depth(B.x, B.z), 0));
      m0 = Math.min(fin(env.depth(x0 + b0x * s9, z0 + b0z * s9), 0), fin(env.depth(x0, z0), 0));
      if (env.ground && fin(env.depth(B.x - bx * s9, B.z - bz * s9), 0) < C.float.hard
        && env.ground(B.x - bx * s9, B.z - bz * s9) > env.ground(x0 - b0x * s9, z0 - b0z * s9) + 2e-3) { m1 = 0; m0 = 0; }
    }
    if (m1 < C.float.hard) {
      if (!Number.isFinite(m0)) m0 = Math.min(fin(env.depth(x0 + b0x, z0 + b0z), 0), fin(env.depth(x0 - b0x, z0 - b0z), 0), fin(env.depth(x0, z0), 0));
      if (!(m1 > m0 + 1e-4)) {
        if (Math.hypot(B.vx, B.vz) > 0.4 && !(g > 0.6) && !((wx || wz) && B.t - fin(B.gAt, -9) < 1)) { ev.ground = Math.max(ev.ground, Math.hypot(B.vx, B.vz)); B.gAt = B.t; }
        B.x = x0; B.z = z0; B.yaw = yaw0; B.vx = 0; B.vz = 0; B.w = 0; B.g = 1;
        if (swing) {
          const y1 = wrap(yaw0 + swing), sx = Math.sin(y1) * C.ends, sz = Math.cos(y1) * C.ends;
          const mA = Math.min(fin(env.depth(x0 + sx, z0 + sz), 0), fin(env.depth(x0 - sx, z0 - sz), 0));
          const mB = Math.min(fin(env.depth(x0 + b0x, z0 + b0z), 0), fin(env.depth(x0 - b0x, z0 - b0z), 0));
          if (mA >= mB - 1e-4) B.yaw = y1;
        }
      }
    }
  }
  B.f = B.vx * Math.sin(B.yaw) + B.vz * Math.cos(B.yaw);
  B.stuck = drv && gRaw > 0.6 && cut === 1 && Math.abs(B.f) < 0.3;
  B.rk = fin(B.rk, 0) + ((driving && thr < 0 ? 1 : 0) - fin(B.rk, 0)) * (1 - Math.exp(-7 * d));
  const pk = pulse / Math.PI, hs = B.side * (B.rSide >= 0 ? 1 : -1);
  B.rock = Math.max(0, fin(B.rock, 0) - d * 1.6);
  const rollT = clamp(B.w * B.f * C.roll.turn, -C.roll.cap, C.roll.cap) + hs * C.roll.stroke * pk + C.roll.swell * Math.sin(B.t * 1.1)
    + 0.16 * B.rock * Math.sin(B.t * 9) + RIVER253.roll * rough * Math.sin(B.t * 6.3 + 1.7 * Math.sin(B.t * 2.1));
  B.roll += (rollT - B.roll) * (1 - Math.exp(-6 * d));
  B.bob = C.bob.swell * Math.sin(B.t * 1.7) + C.bob.stroke * pk + 0.03 * rough * Math.sin(B.t * 8.7 + Math.sin(B.t * 3.3));
  B.pitch += (-C.pitch * pk * (thr >= 0 ? 1 : -1) - B.pitch) * (1 - Math.exp(-8 * d));
  B.pulse = pk; B.braking = braking; B.burst = burst;
  B.sideK += (B.side - B.sideK) * (1 - Math.exp(-7 * d));
  B.sk += ((B.stroking ? 1 : 0) - B.sk) * (1 - Math.exp(-9 * d));
  B.bk += ((braking ? 1 : 0) - B.bk) * (1 - Math.exp(-9 * d));
  if (!Number.isFinite(B.x + B.z + B.yaw + B.vx + B.vz + B.w + B.roll + B.pitch + B.bob + B.sideK + B.sk + B.bk + B.phase + B.f + B.rk)) {
    B.x = fin(x0, 0); B.z = fin(z0, 0); B.yaw = fin(yaw0, 0); B.vx = 0; B.vz = 0; B.w = 0; B.f = 0; B.roll = 0; B.pitch = 0; B.bob = 0;
    B.sideK = B.side >= 0 ? 1 : -1; B.sk = 0; B.bk = 0; B.rk = 0; B.phase = 0; B.stroking = false; B.nan++; BOAT248.n.nan++;
  }
  return B;
}
export function hullSit248(W, bedBow, bedStern, bob, out = { y: 0, pitch: 0 }) {
  const C = BOAT248, fl = fin(W, 0) - C.draft + fin(bob, 0);
  const yb = Math.max(fl, fin(bedBow, fl)), ys = Math.max(fl, fin(bedStern, fl));
  out.y = (yb + ys) / 2;
  out.pitch = clamp(-Math.atan2(yb - ys, 2 * C.ends), -0.3, 0.3);
  if (!Number.isFinite(out.y + out.pitch)) { out.y = fl; out.pitch = 0; }
  return out;
}
const SPOTS = [[0, 1], [1, 0.75], [-1, 0.75], [1, 0], [-1, 0], [1, -0.75], [-1, -0.75], [0, -1]];
export function exitSpot248(B, env, W, out = { kind: 'swim', x: 0, z: 0 }) {
  const C = BOAT248, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), E = C.exit;
  const at = (i) => {
    const s = SPOTS[i], side = s[0] * E.off, along = s[1] * (C.len / 2) + (s[0] ? 0 : Math.sign(s[1]) * E.bow);
    out.x = B.x + fz * side + fx * along; out.z = B.z - fx * side + fz * along;
  };
  for (let pass = 0; pass < 2; pass++) {
    const lim = pass ? SWIM238.enter : E.wade;
    for (let i = 0; i < SPOTS.length; i++) {
      if (pass && !SPOTS[i][0]) continue;
      at(i);
      const dp = fin(env.depth(out.x, out.z), 99);
      if (!(dp < lim) || (env.free && !env.free(out.x, out.z))) continue;
      if (dp < 0.02 && env.ground && !(env.ground(out.x, out.z) - W <= E.up)) continue;
      out.kind = 'ground';
      return out;
    }
  }
  for (let i = 3; i < SPOTS.length; i++) { at(i); if (!env.free || env.free(out.x, out.z)) break; }
  out.kind = 'swim';
  return out;
}
export function exitPrompt248(B, env, W, spot) {
  const text = BOAT248.text;
  return (exitSpot248(B, env, W, spot).kind === 'ground' ? text.stand : text.dive) + text.aboard;
}
export function boatPose248(P, B) {
  if (!P || !B) return P;
  if (BOAT249.on) return boatPose249(P, B);
  const s = B.sideK >= 0 ? 1 : -1, u = fin(B.phase, 0), sk = clamp(fin(B.sk, 0), 0, 1), bk = clamp(fin(B.bk, 0), 0, 1);
  let lowX, lowZ, topX, topZ, lean;
  if (u < 0.5) {
    const e = sstep(0, 1, u / 0.5);
    lowX = -1.12 + 0.9 * e; lowZ = 0.26 + 0.06 * e; topX = -1.7 + 0.22 * e; topZ = 0.5 + 0.12 * e; lean = 0.34 - 0.3 * e;
  } else {
    const e = sstep(0, 1, (u - 0.5) / 0.5);
    lowX = -0.22 - 0.9 * e; lowZ = 0.32 - 0.06 * e; topX = -1.48 - 0.22 * e; topZ = 0.62 - 0.12 * e; lean = 0.04 + 0.3 * e;
  }
  const uv = u < BOAT248.catch ? u + 1 : u, up = uv > 0.5 ? Math.sin(Math.PI * (uv - 0.5) / (0.5 + BOAT248.catch)) : 0;
  lowZ += 0.42 * up; topX += 0.5 * up; topZ -= 0.3 * up;
  lowX += (-0.3 - lowX) * bk; lowZ += (0.36 - lowZ) * bk; topX += (-1.5 - topX) * bk; topZ += (0.6 - topZ) * bk; lean += (-0.04 - lean) * bk;
  const k = Math.max(sk, bk);
  const rx = -0.62 + 0.03 * Math.sin(fin(B.t, 0) * 1.3), rz = 0.14;
  const lx = rx + (lowX - rx) * k, lz = rz + (lowZ - rz) * k, tx = rx + (topX - rx) * k, tz = -rz + (topZ + rz) * k;
  if (s > 0) { P.armRX = lx; P.armRZ = lz; P.armLX = tx; P.armLZ = tz; }
  else { P.armLX = lx; P.armLZ = -lz; P.armRX = tx; P.armRZ = -tz; }
  P.handRX = 0; P.handRY = 0;
  P.hipsRX = 0; P.hipsRY = 0; P.hipsY = 0; P.hipsZ = 0; P.hipTwist = 0; P.heel = 0;
  P.torsoX = 0.1 + lean * k; P.torsoY = 0.16 * s * k * Math.cos(Math.PI * u); P.torsoZ = -0.05 * s * k;
  P.headX = -0.06 - 0.5 * lean * k; P.headY = 0;
  P.legLX = -1.36; P.legRX = -1.36; P.legLZ = -0.1; P.legRZ = 0.1;
  const o = clamp(fin(B.out, 0), 0, 1);
  if (o > 0) {
    const st = Math.sin(Math.PI * o);
    P.legLX = -1.36 * (1 - o) - 0.35 * st; P.legRX = -1.36 * (1 - o) + 0.15 * st;
    P.armLX += (-0.25 - P.armLX) * o; P.armRX += (-0.25 - P.armRX) * o; P.armLZ += (-0.12 - P.armLZ) * o; P.armRZ += (0.12 - P.armRZ) * o;
    P.torsoX = P.torsoX * (1 - o) + 0.05 * o + 0.3 * st; P.headX = P.headX * (1 - o) - 0.15 * st;
  }
  for (const key in P) if (!Number.isFinite(P[key])) P[key] = 0;
  return P;
}
export function boatWord248(aboard, B) {
  if (!B) return 'none';
  if (!aboard) return B.g > 0.5 ? 'beached' : 'adrift';
  if (B.g > 0.6) return 'aground';
  return B.stroking ? (B.burst ? 'burst' : 'paddling') : Math.abs(B.f) > 0.15 ? 'gliding' : 'afloat';
}
