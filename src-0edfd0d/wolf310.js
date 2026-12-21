const Q = typeof location !== 'undefined' ? location.search : '';
export const WOLF310 = {
  on: !/[?&]wolf310=0\b/.test(Q),
  cell: 1.5, R: 66, grade: 0.8, drop: 1.7, wade: 0.6, body: 0.5,
  budget: 1.1,
  foot: 1.6, move: 2.2, again: 0.45,
  wait: 4, lost: 9,
  look: 0.3, ahead: 3, ledge: 1.6,
  leash: 46, giveUp: 1.6,
  howlAt: 14,
};
const fin = Number.isFinite;
export function grid310(env, x0, z0, T = WOLF310) {
  const m = Math.ceil(T.R / T.cell), n = 2 * m + 1, N = n * n;
  const H = new Float32Array(N).fill(NaN), no = new Uint8Array(N);
  const X = (i) => x0 + (i % n - m) * T.cell, Z = (i) => z0 + (Math.floor(i / n) - m) * T.cell;
  return {
    env, T, n, N, H, no, X, Z, x0, z0,
    at(x, z) { const a = Math.round((x - x0) / T.cell) + m, b = Math.round((z - z0) / T.cell) + m; return a < 0 || b < 0 || a >= n || b >= n ? -1 : b * n + a; },
    read(i) { if (H[i] === H[i] || no[i] === 1) return !no[i]; const x = X(i), z = Z(i), h = env.ground(x, z); if (!fin(h) || env.bar(x, z)) { no[i] = 1; return false; } H[i] = h; if (env.water(x, z) > T.wade) no[i] = 1; else if (env.blocked(x, z, T.body)) no[i] = 2; return !no[i]; },
  };
}
export function walk310(env, ax, az, bx, bz, T = WOLF310, stop = 0) {
  const l = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.ceil(l / 0.5)), d = l / k; let h = env.ground(ax, az);
  for (let i = 1; i <= k; i++) {
    if (l - d * i < stop) break;
    const x = ax + (bx - ax) * i / k, z = az + (bz - az) * i / k, g = env.ground(x, z);
    if (!(g - h <= T.grade * d + 0.03) || h - g > T.drop * d + 0.1 || env.water(x, z) > T.wade) return false;
    if (g - h > 0.4 * d) { let p = h; for (let e = 1; e <= 4; e++) { const u = (i - 1 + e / 4) / k, q = env.ground(ax + (bx - ax) * u, az + (bz - az) * u); if (q - p > 0.95 * d / 4 + 0.015) return false; p = q; } }
    h = g;
  }
  return true;
}
export function* flow310(G, x, y, z, F, seek) {
  const { H, no, N, n, X, Z, env, T } = G, { D, to, done } = F; D.fill(Infinity); to.fill(-1); done.fill(0);
  let root = -1, rb = Infinity; const c0 = G.at(x, z); if (c0 < 0) return -1;
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const cx = c0 % n + dx, cz = Math.floor(c0 / n) + dz; if (cx < 0 || cz < 0 || cx >= n || cz >= n) continue; const i = cz * n + cx; if (!G.read(i) || Math.abs(H[i] - y) > T.foot) continue; const d = Math.hypot(X(i) - x, Z(i) - z); if (d < rb) { rb = d; root = i; } }
  if (root < 0) return -1;
  const hk = [], hi = [];
  const push = (k, i) => { let c = hk.length; hk.push(k); hi.push(i); while (c > 0) { const p = (c - 1) >> 1; if (hk[p] <= k) break; hk[c] = hk[p]; hi[c] = hi[p]; c = p; } hk[c] = k; hi[c] = i; };
  const pop = () => { const top = hi[0], k = hk.pop(), i = hi.pop(), len = hk.length; if (len) { let c = 0; for (;;) { let q = 2 * c + 1; if (q >= len) break; if (q + 1 < len && hk[q + 1] < hk[q]) q++; if (hk[q] >= k) break; hk[c] = hk[q]; hi[c] = hi[q]; c = q; } hk[c] = k; hi[c] = i; } return top; };
  D[root] = 0; push(0, root); let pops = 0;
  while (hk.length) {
    const i = pop(); if (done[i]) continue; done[i] = 1;
    const cx = i % n, cz = Math.floor(i / n);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const qx = cx + dx, qz = cz + dz; if ((!dx && !dz) || qx < 0 || qz < 0 || qx >= n || qz >= n) continue;
      const q = qz * n + qx; if (done[q]) continue; if (!G.read(q) && no[q] !== 2) continue;
      const d = dx && dz ? T.cell * 1.4142 : T.cell, up = H[i] - H[q];
      if (up > T.grade * d || -up > T.drop * d) continue;
      const k = D[i] + d + Math.abs(up) * 0.5 + (up > 0.5 * d ? (up - 0.5 * d) * 3 : 0) + (no[q] === 2 ? 4 : 0); if (!(k < D[q])) continue;
      const rough = Math.abs(up) > 0.22 * d || Math.abs(env.ground((X(q) + X(i)) / 2, (Z(q) + Z(i)) / 2) - (H[q] + H[i]) / 2) > 0.18;
      if (rough && !walk310(env, X(q), Z(q), X(i), Z(i), T)) continue;
      D[q] = k; to[q] = i; if (no[q] !== 2 || (seek && seek.includes(q))) push(k, q);
    }
    if (++pops % 24 === 0) { if (seek && seek.length && pops % 96 === 0 && seek.every((s) => s < 0 || done[s])) break; yield pops; }
  }
  return root;
}
export function createWolf310(d) {
  const T = WOLF310, P = d.P, env = { ground: d.ground, water: d.water, blocked: d.blocked, bar: d.bar };
  const n = { fields: 0, round: 0, up: 0, none: 0, gaveUp: 0, times: [], ms: 0 };
  const buf = (N) => ({ D: new Float32Array(N).fill(Infinity), to: new Int32Array(N).fill(-1), done: new Uint8Array(N), root: -1 });
  function live(pk, f) { for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (m.alive && !m.gone) f(m); } }
  function tick(pk, dt) {
    let W = pk.w10;
    if (!pk.alert || P.dead) { if (W && W.F) { W.F = null; W.gen = null; W.no = 0; W.t = 0; W.howl = false; live(pk, (m) => { m.via10 = false; m.lk10 = 0; }); } return; }
    if (!W) W = pk.w10 = { G: grid310(env, pk.x, pk.z), A: null, B: null, F: null, gen: null, next: null, x: 0, y: 0, z: 0, t: 0, no: 0, since: 0, howl: false };
    W.t += dt; W.since += dt;
    if (!W.A) { W.A = buf(W.G.N); W.B = buf(W.G.N); }
    if (!W.gen && (!W.F || (W.since > T.again && Math.hypot(P.x - W.x, P.z - W.z) + Math.abs(P.y - W.y) > T.move) || (W.F.root < 0 && W.since > 1.2))) {
      const seek = []; live(pk, (m) => seek.push(W.G.at(m.x, m.z)));
      W.x = P.x; W.y = P.y; W.z = P.z; W.since = 0; W.next = W.F === W.A ? W.B : W.A; W.gen = flow310(W.G, P.x, P.y, P.z, W.next, seek);
    }
    if (W.gen) {
      const t0 = d.now(); let r = W.gen.next(); while (!r.done && d.now() - t0 < T.budget) r = W.gen.next();
      n.ms = Math.max(n.ms, d.now() - t0);
      if (r.done) { W.next.root = r.value; W.F = W.next; W.gen = null; n.fields++; let ok = 0; live(pk, (m) => { if (dist(W, m) < Infinity) ok++; }); W.ok = ok; if (!ok) n.none++; }
    }
    if (W.F && !W.ok) W.no += dt; else W.no = 0;
  }
  const cellOf = (W, c) => {
    const G = W.G, D = W.F.D, i = G.at(c.x, c.z); if (i < 0) return -1; if (D[i] < Infinity) return i;
    let b = -1, s = Infinity; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const q = i + dz * G.n + dx; if (q >= 0 && q < G.N && D[q] < s && Math.abs(G.H[q] - c.y) < 1.4) { s = D[q]; b = q; } } return b;
  };
  function enter(W, c) {
    const G = W.G, D = W.F.D, i = G.at(c.x, c.z); let b = -1, s = Infinity; if (i < 0) return -1;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const q = i + dz * G.n + dx; if (q < 0 || q >= G.N || !(D[q] < Infinity)) continue; const v = D[q] + Math.hypot(G.X(q) - c.x, G.Z(q) - c.z); if (v < s && walk310(env, c.x, c.z, G.X(q), G.Z(q), T)) { s = v; b = q; } }
    return b >= 0 ? b : cellOf(W, c);
  }
  function dist(W, c) { if (!W.F || W.F.root < 0) return Infinity; const i = cellOf(W, c); return i < 0 ? Infinity : W.F.D[i]; }
  function holds(pk) { const W = pk.w10; if (!W) return true; if (!W.F) return W.t < T.wait; if (W.ok) return true; if (W.no < T.lost) return true; n.gaveUp++; return false; }
  function step(c, K, dt) {
    const W = c.pack.w10; if (!W || !W.F) return false;
    c.lk10 = (c.lk10 || 0) - dt;
    if (c.lk10 <= 0) {
      c.lk10 = T.look * (0.8 + c.seed * 0.4);
      const v = !walk310(env, c.x, c.z, P.x, P.z, T, 1.6) || Math.abs(P.y - c.y) > Math.max(T.ledge, c.dist * T.grade);
      if (v && !c.via10) { const l = dist(W, c); if (l < Infinity) { c.via10 = true; c.vt10 = 0; n.round++; if (!W.howl && l > T.howlAt) { W.howl = true; d.sound('apexHowl220', c.x, c.z, 0.5, 1.1); d.log(`critters: wolf pack ${c.pack.id} comes round, ${l.toFixed(0)} m of way`); } } }
      else if (!v && c.via10) { c.via10 = false; n.up++; if (n.times.length < 60) n.times.push(+c.vt10.toFixed(1)); }
    }
    if (!c.via10) return false;
    c.vt10 += dt;
    const G = W.G, to = W.F.to; c.ct10 = (c.ct10 || 0) - dt; let i = c.i10;
    c.sl10 = (c.sl10 || 0) - dt; if (c.stuck > 0.3 && c.sl10 <= 0) { c.sl10 = 2; c.stuck = 0; i = -1; }
    if (!(i >= 0) || c.f10 !== W.F || c.ct10 <= 0 || Math.hypot(G.X(i) - c.x, G.Z(i) - c.z) < 0.7) {
      i = enter(W, c); if (i < 0) { c.i10 = -1; c.via10 = false; return false; }
      const many = c.sl10 > 0 ? (Math.hypot(G.X(i) - c.x, G.Z(i) - c.z) < 0.7 ? 1 : 0) : T.ahead; for (let k = 0; k < many && to[i] >= 0 && walk310(env, c.x, c.z, G.X(to[i]), G.Z(to[i]), T); k++) i = to[i];
      c.i10 = i; c.f10 = W.F; c.ct10 = c.sl10 > 0 ? 1 : T.look;
    }
    let dx = G.X(i) - c.x, dz = G.Z(i) - c.z; if (to[i] < 0) { dx = P.x - c.x; dz = P.z - c.z; } const l = Math.hypot(dx, dz) || 1;
    d.go(c, dx / l, dz / l, K.run, dt, K);
    if (Math.hypot(c.vx, c.vz) > 0.5) d.face(c, Math.atan2(c.vx, c.vz), K.turn, dt);
    return true;
  }
  function ring(a, R) {
    for (let r = R; r >= 3; r -= 1.2) if (Math.abs(d.ground(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r) - P.y) < T.ledge) return r;
    return -1;
  }
  return { T, tick, holds, step, ring, tires: (c, v) => (c.via10 || d.outer(c.x) ? v * T.giveUp : v), leash: (pk, v) => (d.outer(pk.x) ? Math.max(v, T.leash) : v), n };
}
