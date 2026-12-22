const Q = typeof location !== 'undefined' ? location.search : '';
export function wedgeTime238(elapsed, dt, limit, ready, hits) {
  if (ready) return elapsed + dt;
  return hits ? Math.min(limit, elapsed + dt) : 0;
}
export const MOUNT238 = {
  on: !/[?&]mount238=0\b/.test(Q),
  file: 'mount238',
  home: { x: -5, z: 15, yaw: 1.9 },
  speed: { walk: 2.0, trot: 5.0, gallop: 12.0 },
  accel: 3.0, gallopAccel: 3.4, brake: 5.5, stop: 7.5,
  turn: [2.6, 1.3], turnEase: 6, slowTurn: 1.9,
  r: 0.5, front: 0.95, back: 0.8, endR: 0.32, sub: 0.45,
  bodyR: 0.42,
  mountR: typeof location !== 'undefined' && /[?&]rope243=0\b/.test(location.search) ? 2.7 : 3.2, offSide: 0.95,
  seat: { y: 1.3, z: -0.02, hipUp: 0.12, climb: 0.38 },
  clip: { walk: 1.37, canter: 6.08, sprint: 10.7 },
  gaitAt: { idle: 0.25, walk: 3.2, trot: 8.2 },
  call: { trot: 5.2, gallop: 11, far: 30, stop: 2.8, crumb: 2.5, n: 1024, cut: 2.0, jump: 8, reach: 18, skip: 8, next: 2.2,
    stuckD: 0.4, stuckT: 2.5, tries: 3, slowNear: 9 },
  bolt: { dist: 14, speed: 10.5 },
  fightR: 26, boarR: 9, boarOutrun: 6,
  refuse: { probe: 1.5, probeK: 0.18, water: 0.72, t: 0.9, again: 2.2, turn: 0.6 },
  cam: { dist: 1.6, distK: 0.11, lift: 0.25, pitch: 0.05, rate: 3, follow: 1.0, idle: 1.4, followFrom: 3.5 },
  sound: { snort: [9, 22], splash: 0.05, down: 0.06, up: 0.12 },
  animR: 140,
};
const fin = (v) => Number.isFinite(v);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function gait238(speed) {
  const G = MOUNT238.gaitAt, v = fin(speed) ? Math.abs(speed) : 0;
  return v < G.idle ? 'idle' : v < G.walk ? 'walk' : v < G.trot ? 'trot' : 'gallop';
}
export function wantSpeed238(rein, sprint, err) {
  const S = MOUNT238.speed;
  if (!(rein > 0.05) || !fin(rein)) return 0;
  let v = sprint ? S.gallop : rein < 0.55 ? S.walk : S.trot;
  const e = fin(err) ? Math.abs(err) : 0;
  if (e > MOUNT238.slowTurn) v = S.walk;
  else if (e > 0.7 && v > S.trot) v = S.trot + (v - S.trot) * (1 - ss(0.7, MOUNT238.slowTurn, e));
  return v;
}
export function rowTurn238(angle, side, off, hits, gap, touch) {
  return hits > 1 && gap < touch && angle * side < 0 && off * side < -0.35 &&
    Math.abs(off) < Math.PI / 2 ? -angle : angle;
}
export function turnRate238(v) {
  const T = MOUNT238.turn, k = clamp((fin(v) ? Math.abs(v) : 0) / MOUNT238.speed.gallop, 0, 1);
  return T[0] + (T[1] - T[0]) * k;
}
export function steer238(s, wx, wz, sprint, dt) {
  if (!s) return s;
  if (!fin(s.yaw)) s.yaw = 0;
  if (!fin(s.speed)) s.speed = 0;
  if (!fin(s.yawRate)) s.yawRate = 0;
  const d = fin(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
  const M = MOUNT238;
  const rein = fin(wx) && fin(wz) ? Math.min(1, Math.hypot(wx, wz)) : 0;
  let err = 0, want = 0;
  if (rein > 0.05) {
    err = wrap(Math.atan2(wx, wz) - s.yaw);
    want = wantSpeed238(rein, sprint, err);
  }
  const rate = turnRate238(s.speed);
  const goalRate = clamp(err * 3, -rate, rate);
  s.yawRate += (goalRate - s.yawRate) * (1 - Math.exp(-M.turnEase * d));
  s.yaw = wrap(s.yaw + s.yawRate * d);
  const up = want > M.speed.trot + 0.1 ? M.gallopAccel : M.accel;
  const dn = rein > 0.05 ? M.brake : M.stop;
  if (s.speed < want) s.speed = Math.min(want, s.speed + up * d);
  else s.speed = Math.max(want, s.speed - dn * d);
  if (!fin(s.yaw + s.speed + s.yawRate)) { s.yaw = 0; s.speed = 0; s.yawRate = 0; }
  s.err = err;
  return s;
}
export function clipW238(v, out) {
  const o = out || { idle: 1, walk: 0, canter: 0, sprint: 0, rWalk: 1, rCanter: 1, rSprint: 1 };
  const s = fin(v) ? Math.abs(v) : 0, C = MOUNT238.clip;
  const a = ss(0.15, 0.7, s), b = ss(2.6, 3.8, s), c = ss(7.6, 9.4, s);
  o.idle = 1 - a;
  o.walk = a * (1 - b);
  o.canter = a * b * (1 - c);
  o.sprint = a * b * c;
  o.rWalk = clamp(Math.max(s, 0.5) / C.walk, 0.55, 2.2);
  o.rCanter = clamp(s / C.canter, 0.62, 1.45);
  o.rSprint = clamp(s / C.sprint, 0.75, 1.35);
  return o;
}
export function trail238(n = MOUNT238.call.n) {
  return { xs: new Float32Array(n), zs: new Float32Array(n), n: 0, max: n, road: true, cuts: 0, drops: 0 };
}
export function trailReset238(T, x, z, road) {
  T.n = 0; T.road = !!road;
  if (fin(x) && fin(z)) { T.xs[0] = x; T.zs[0] = z; T.n = 1; }
  return T;
}
export function trailAdd238(T, x, z) {
  if (!T || !fin(x) || !fin(z)) return 0;
  const C = MOUNT238.call;
  if (T.n === 0) { T.xs[0] = x; T.zs[0] = z; T.n = 1; return 1; }
  const lx = T.xs[T.n - 1], lz = T.zs[T.n - 1], d = Math.hypot(x - lx, z - lz);
  if (d > C.jump) { trailReset238(T, x, z, true); return 3; }
  if (d < C.crumb) return 0;
  for (let i = 0; i < T.n - 3; i++) {
    if (Math.abs(T.xs[i] - x) < C.cut && Math.abs(T.zs[i] - z) < C.cut && Math.hypot(T.xs[i] - x, T.zs[i] - z) < C.cut) {
      T.n = i + 1; T.cuts++;
      return 2;
    }
  }
  if (T.n >= T.max) {
    const h = T.max >> 1;
    T.xs.copyWithin(0, h); T.zs.copyWithin(0, h); T.n -= h; T.drops += h;
  }
  T.xs[T.n] = x; T.zs[T.n] = z; T.n++;
  return 1;
}
export function trailNearest238(T, x, z, out) {
  const o = out || { i: -1, d: Infinity };
  o.i = -1; o.d = Infinity;
  if (!T) return o;
  for (let i = 0; i < T.n; i++) {
    const d = Math.hypot(T.xs[i] - x, T.zs[i] - z);
    if (d < o.d) { o.d = d; o.i = i; }
  }
  return o;
}
export function roadGraph238(routes) {
  const nodes = [], edges = [];
  const id = (p) => {
    for (let i = 0; i < nodes.length; i++) if (Math.hypot(nodes[i][0] - p[0], nodes[i][1] - p[1]) < 0.6) return i;
    nodes.push([p[0], p[1]]); edges.push([]);
    return nodes.length - 1;
  };
  for (const r of routes) {
    for (let k = 1; k < r.length; k++) {
      const a = id(r[k - 1]), b = id(r[k]);
      if (a === b) continue;
      const l = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]);
      if (!edges[a].some((e) => e[0] === b)) edges[a].push([b, l]);
      if (!edges[b].some((e) => e[0] === a)) edges[b].push([a, l]);
    }
  }
  return { nodes, edges };
}
export function roadNearest238(G, x, z) {
  let bi = -1, bd = Infinity;
  for (let i = 0; i < G.nodes.length; i++) { const d = Math.hypot(G.nodes[i][0] - x, G.nodes[i][1] - z); if (d < bd) { bd = d; bi = i; } }
  return bi;
}
export function roadPath238(G, ax, az, bx, bz) {
  const s = roadNearest238(G, ax, az), t = roadNearest238(G, bx, bz);
  if (s < 0 || t < 0) return [];
  const n = G.nodes.length, dist = new Array(n).fill(Infinity), prev = new Array(n).fill(-1), done = new Array(n).fill(false);
  dist[s] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === t) break;
    done[u] = true;
    for (const [v, l] of G.edges[u]) if (dist[u] + l < dist[v]) { dist[v] = dist[u] + l; prev[v] = u; }
  }
  if (!(dist[t] < Infinity)) return [G.nodes[s].slice()];
  const out = [];
  for (let u = t; u >= 0; u = prev[u]) out.unshift(G.nodes[u].slice());
  return out;
}
export function stepOk238(ha, hb, d, water, waterHere = -9, slope = 0.95) {
  if (!fin(ha) || !fin(hb) || !(d > 1e-4)) return true;
  if (Math.abs(hb - ha) > slope * d + 0.05) return false;
  if (fin(water) && water > MOUNT238.refuse.water && !(fin(waterHere) && waterHere >= water)) return false;
  return true;
}
export function bankRetry238(s, wx, wz) {
  return s.speed < 0.4 && Math.hypot(wx, wz) > 0.05 &&
    Math.abs(wrap(Math.atan2(wx, wz) - s.yaw)) < 0.08 && Math.abs(wrap(s.yaw - s.holdYaw)) > 0.1;
}
export function bankTurn238(x, z, yaw, h, level) {
  const start = h(x, z), shore = level(z);
  if (start > shore + 2 || start < shore - MOUNT238.refuse.water) return 0;
  const d = 2, az = z + Math.cos(yaw) * d, end = h(x + Math.sin(yaw) * d, az);
  if (end - start <= d * 0.95 + 0.05 && level(az) - end < MOUNT238.refuse.water - 0.07) return 0;
  let turn = 0, best = Infinity;
  for (let i = -6; i <= 6; i++) {
    if (!i) continue;
    const a = i * Math.PI / 18, dx = Math.sin(yaw + a) * 0.5, dz = Math.cos(yaw + a) * 0.5;
    let prev = start, cost = Math.abs(a) * 0.6;
    for (let j = 1; j <= 4; j++) {
      const tz = z + dz * j, next = h(x + dx * j, tz);
      if (!fin(next) || !stepOk238(prev, next, 0.5, level(tz) - next)) break;
      cost += Math.abs(next - prev);
      if (j === 4 && cost < best) { best = cost; turn = a; }
      prev = next;
    }
  }
  return turn;
}
export function camAdd238(w, v, out) {
  const o = out || { dist: 0, lift: 0, pitch: 0 };
  const C = MOUNT238.cam, k = fin(w) ? clamp(w, 0, 1) : 0, s = fin(v) ? Math.abs(v) : 0;
  o.dist = k * (C.dist + C.distK * s);
  o.lift = k * C.lift;
  o.pitch = k * C.pitch;
  return o;
}
