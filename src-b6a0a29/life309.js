const Q = typeof location !== 'undefined' ? location.search : '';
export const LIFE309 = {
  on: !/[?&]life309=0\b/.test(Q),
  kinds: { deer: 1, bear: 1 },
  step: 3, grade: 0.6, wade: 0.35, body: 0.7, slice: 70,
  drink: { min: 5, max: 78, row: [0, 1.9, -1.9, 3.8, -3.8], edge: 0.09, back: 0.55, wade: 0.22 },
  herds: { apart: 170, n: 3 },
  run: { min: 100, max: 190, want: 150, n: 3, apart: 1.1 },
  first: [10, 35], thirst: [70, 140], stay: [18, 28], sip: [4, 7.5],
  quiet: 16,
  pace: [[24, 7.4], [55, 5.6], [1e9, 4.2]],
  cut: 18,
  far: { wake: 140, update: 136, cull: 135 },
  fish: { look: [1.6, 3.2], swipe: 1.1, catch: 0.5, eat: [7, 11], notice: 0.45 },
};
const fin = Number.isFinite;
export function* field309(env, x0, z0, o) {
  const st = o.step, R = (o.run ? o.run.max : o.drink.max) * 0.95, m = Math.ceil(R / st), n = 2 * m + 1, N = n * n;
  const H = new Float32Array(N).fill(NaN), W = new Float32Array(N), D = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), no = new Uint8Array(N);
  const X = (i) => x0 + (i % n - m) * st, Z = (i) => z0 + (Math.floor(i / n) - m) * st;
  const read = (i) => { if (H[i] === H[i] || no[i]) return; const x = X(i), z = Z(i), h = env.ground(x, z); if (!fin(h) || env.bar(x, z)) { no[i] = 1; return; } H[i] = h; const w = env.water(x, z); W[i] = fin(w) ? w : 0; if (W[i] > o.wade || env.blocked(x, z, o.body)) no[i] = 1; };
  const hk = [], hi = [];
  const push = (k, i) => { let c = hk.length; hk.push(k); hi.push(i); while (c > 0) { const p = (c - 1) >> 1; if (hk[p] <= k) break; hk[c] = hk[p]; hi[c] = hi[p]; c = p; } hk[c] = k; hi[c] = i; };
  const pop = () => { const top = hi[0], k = hk.pop(), i = hi.pop(), len = hk.length; if (len) { let c = 0; for (;;) { let q = 2 * c + 1; if (q >= len) break; if (q + 1 < len && hk[q + 1] < hk[q]) q++; if (hk[q] >= k) break; hk[c] = hk[q]; hi[c] = hi[q]; c = q; } hk[c] = k; hi[c] = i; } return top; };
  const s0 = m * n + m; read(s0); if (!(H[s0] === H[s0])) return { drink: null, goals: [] };
  D[s0] = 0; push(0, s0);
  const walk = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.ceil(d / 1.5)); let h = env.ground(ax, az); for (let i = 1; i <= k; i++) { const x = ax + (bx - ax) * i / k, z = az + (bz - az) * i / k, g = env.ground(x, z); if (!(Math.abs(g - h) <= o.grade * d / k + 0.04) || env.water(x, z) > o.wade || env.blocked(x, z, o.body) || env.bar(x, z)) return false; h = g; } return true; };
  const way = (i) => {
    const c = []; for (let k = i; k >= 0; k = from[k]) c.push([X(k), Z(k)]); c.reverse();
    const out = []; let a = 0; while (a < c.length - 1) { let b = Math.min(c.length - 1, a + 8); while (b > a + 1 && !walk(c[a][0], c[a][1], c[b][0], c[b][1])) b--; out.push(c[b]); a = b; }
    return out;
  };
  let drink = null, pops = 0;
  const far = o.run ? o.run.max : o.drink.max;
  while (hk.length) {
    const i = pop(); if (done[i]) continue; done[i] = 1; if (D[i] > far) break;
    const cx = i % n, cz = Math.floor(i / n);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const qx = cx + dx, qz = cz + dz; if ((!dx && !dz) || qx < 0 || qz < 0 || qx >= n || qz >= n) continue;
      const q = qz * n + qx; if (done[q]) continue; read(q);
      const d = dx && dz ? st * 1.4142 : st;
      if (!drink && W[q] > 0.1 && W[i] <= 0.02 && D[i] >= o.drink.min && D[i] <= o.drink.max && (o.deep || env.fresh(H[q] + W[q], X(q), Z(q)))) { const spots = shore309(env, X(i), Z(i), X(q), Z(q), o); if (spots.length) drink = { path: way(i), spots }; }
      if (no[q] || !(Math.abs(H[q] - H[i]) <= o.grade * d)) continue;
      const k = D[i] + d + Math.abs(H[q] - H[i]) * 1.5 + (W[q] > 0.02 ? d * 2 : 0);
      if (k < D[q]) { D[q] = k; from[q] = i; push(k, q); }
    }
    if (drink && !o.run) break;
    if (++pops % o.slice === 0) yield pops;
  }
  const best = new Map();
  if (o.run) for (let i = 0; i < N; i++) {
    if (!done[i] || !(D[i] >= o.run.min && D[i] <= o.run.max) || W[i] > 0) continue;
    const x = X(i), z = Z(i), r = Math.hypot(x - x0, z - z0); if (r < o.run.min * 0.65) continue;
    let ok = 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const q = i + dz * n + dx; if (q >= 0 && q < N && done[q] && W[q] <= 0 && Math.abs(H[q] - H[i]) < 0.28 * st) ok++; }
    if (ok < 9) continue;
    const a = Math.atan2(x - x0, z - z0), k = Math.floor((a + Math.PI) / 0.45), s = Math.abs(D[i] - o.run.want) + (D[i] - r) * 0.3, b = best.get(k);
    if (!b || s < b.s) best.set(k, { i, a, s, x, z });
  }
  const goals = [];
  for (const b of [...best.values()].sort((p, q) => p.s - q.s)) { if (goals.length >= o.run.n) break; if (goals.every((g) => Math.abs(Math.atan2(Math.sin(g.a - b.a), Math.cos(g.a - b.a))) >= o.run.apart)) goals.push({ a: b.a, x: b.x, z: b.z, path: way(b.i) }); }
  return { drink, goals };
}
export function shore309(env, ax, az, bx, bz, o) {
  const l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l, T = o.drink, out = [];
  for (const s of T.row) {
    const ox = ax - dx * 2 - dz * s, oz = az - dz * 2 + dx * s; let e = -1;
    if (env.water(ox, oz) > 0.02) continue;
    for (let k = 0.15; k <= l + 5; k += 0.15) if (env.water(ox + dx * k, oz + dz * k) > (o.deep ? 0.03 : T.edge)) { e = k; break; }
    if (e < 0.5) continue;
    const at = (k) => [ox + dx * k, oz + dz * k], [ex, ez] = at(e), [ix, iz] = at(e + 0.6);
    if (!(env.water(ix, iz) > 0.05)) continue;
    let k = e - T.back; if (o.deep) { k = e; while (k < e + 4 && !(env.water(...at(k)) >= T.wade)) k += 0.15; if (k >= e + 4) continue; }
    const [x, z] = at(k), g = env.ground(x, z);
    if (Math.abs(g - env.ground(ex, ez)) > 0.5 || env.blocked(x, z, 0.5) || env.bar(x, z)) continue;
    out.push({ x, z, f: Math.atan2(dx, dz), y: env.ground(ix, iz) + env.water(ix, iz) });
  }
  return out;
}
export function choose309(paths, x, z, ax, az, least = 0.15) {
  let best = null;
  for (let k = 0; k < paths.length; k++) {
    const p = paths[k]; if (!p || !p.length) continue;
    let i = 0, bd = Infinity; for (let q = 0; q < p.length; q++) { const d = Math.hypot(p[q][0] - x, p[q][1] - z); if (d < bd) { bd = d; i = q; } }
    let q = i; while (q < p.length - 1 && Math.hypot(p[q][0] - x, p[q][1] - z) < 18) q++;
    const d = Math.hypot(p[q][0] - x, p[q][1] - z); if (d < 12) continue;
    const s = ((p[q][0] - x) * ax + (p[q][1] - z) * az) / d;
    if (s > least && (!best || s > best.s)) best = { k, i: Math.min(q, i + 1), s };
  }
  return best;
}
export function createLife309(d) {
  const T = LIFE309, P = d.P, env = { ground: d.ground, water: d.water, blocked: d.blocked, bar: d.bar, fresh: d.fresh };
  const n = { plans: 0, drinks: 0, swipes: 0, fish: 0, runs: 0, arrived: 0, broken: 0 };
  const far = (q) => !!T.kinds[q.kind] && d.outer(q.x);
  const CALM = { idle: 1, wander: 1, graze: 1, alert: 1, stamp: 1, fish: 1, warn: 1 };
  function wake(z) {
    if (!T.kinds[z.kind] || !z.pk) return;
    const L = z.l9 || (z.l9 = { x: z.x, z: z.z, gen: null, plan: null });
    if (!L.plan && !L.gen) L.gen = field309(env, L.x, L.z, { ...T, run: z.kind === 'deer' && d.outer(z.x) ? T.run : null, deep: z.kind === 'bear' });
    z.pk.l9 = { z, L, ph: 'home', t: d.rnd(T.first), at: 0, run: null, go: 0 };
  }
  function sleep(z) { if (z.l9) { z.x = z.l9.x; z.z = z.l9.z; } }
  function home(c, z) { c.w9 = -1; c.s9 = false; c.zoneX = c.homeX = z.x; c.zoneZ = c.homeZ = z.z; c.homeR = z.r; }
  function each(pk, f) { for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (m.alive && !m.gone) f(m); } }
  function tickPack(pk, dt) {
    const L = pk.l9, A = L.L;
    if (A.gen) { const r = A.gen.next(); if (r.done) { A.gen = null; A.plan = r.value; n.plans++; d.log(`life309: ${pk.kind} at (${A.x}, ${A.z}) drinks ${A.plan.drink ? 'at ' + A.plan.drink.path.length + ' legs, ' + A.plan.drink.spots.length + ' places' : 'nowhere'}, runs to ${A.plan.goals.length}`); } return; }
    if (!A.plan) return;
    let live = 0, calm = 0, near = 1e9, there = 0, out = 0;
    for (let i = 0; i < pk.members.length; i++) { const m = pk.members[i]; if (!m.alive || m.gone) continue; live++; if (CALM[m.state]) calm++; near = Math.min(near, Math.hypot(m.x - P.x, m.z - P.z)); if (m.s9) there++; if (m.w9 >= 0) out++; }
    if (!live) return;
    if (L.ph !== 'home' && calm < live) { L.ph = 'home'; L.t = d.rnd(T.thirst) * 0.5; each(pk, (m) => { m.w9 = -1; m.s9 = false; }); return; }
    if (L.ph === 'home') {
      if (!A.plan.drink || L.at !== 0 || L.run || calm < live || (near < T.quiet && !P.dead)) return;
      L.t -= dt; if (L.t > 0) return;
      L.ph = 'go'; L.t = 200; each(pk, (m) => { m.w9 = 0; m.s9 = false; });
    } else if (L.ph === 'go') {
      L.t -= dt;
      if (there) { L.ph = 'drink'; L.hold = 45; L.t = d.rnd(T.stay) * (pk.kind === 'bear' ? 2 : 1); n.drinks++; } else if (L.t <= 0) back(pk);
    } else if (L.ph === 'drink') {
      if (there < live && L.hold > 0) L.hold -= dt; else L.t -= dt;
      if (L.t <= 0) back(pk); else each(pk, (m) => sip(m, dt));
    } else if (L.ph === 'back') {
      L.t -= dt;
      if (!out || L.t <= 0) { L.ph = 'home'; L.t = d.rnd(T.thirst); each(pk, (m) => home(m, L.z)); }
    }
  }
  function back(pk) { const L = pk.l9; L.ph = 'back'; L.t = 200; each(pk, (m) => { m.s9 = false; m.w9 = Math.min(Math.max(0, m.w9), L.L.plan.drink.path.length) ; }); }
  function sip(m, dt) {
    if (!m.s9 || m.kind === 'bear' || m.state !== 'graze' || m.t < 0.7) return;
    m.sip9 = (m.sip9 || 0) - dt; if (m.sip9 > 0) return; m.sip9 = 0.8 + m.seed * 0.6;
    const s = spotOf(m); if (s && !s.wait) d.burst('foam', m.x + Math.sin(m.facing) * 1.05 * m.scale, s.y + 0.02, m.z + Math.cos(m.facing) * 1.05 * m.scale, 1, 0.2, 0.04, 0.08);
  }
  const SP = { x: 0, z: 0, f: 0, y: 0, wait: false };
  function spotOf(c) {
    const D = c.pack.l9.L.plan.drink, S = D.spots, i = c.slot;
    if (i < S.length) { const q = S[i]; SP.x = q.x; SP.z = q.z; SP.f = q.f; SP.y = q.y; SP.wait = false; return SP; }
    const q = S[(i - S.length) % S.length]; SP.x = q.x - Math.sin(q.f) * 3.2; SP.z = q.z - Math.cos(q.f) * 3.2; SP.f = q.f + 0.5; SP.y = q.y; SP.wait = true; return SP;
  }
  function step(c, K, dt) {
    const L = c.pack.l9; if (!L || !(c.w9 >= 0) || !L.L.plan || !L.L.plan.drink) return false;
    const D = L.L.plan.drink, N = D.path.length;
    c.zoneX = c.x; c.zoneZ = c.z;
    if (L.ph === 'home') { home(c, L.z); return false; }
    let tx, tz, near = 2.2;
    if (L.ph === 'back') {
      if (c.w9 >= N) c.w9 = N - 1;
      if (c.w9 > 0) { tx = D.path[c.w9 - 1][0]; tz = D.path[c.w9 - 1][1]; } else { tx = L.z.x; tz = L.z.z; near = Math.max(3, L.z.r * 0.6); }
      if (Math.hypot(tx - c.x, tz - c.z) < near) { if (c.w9 <= 0) { home(c, L.z); return false; } c.w9--; c.t = 0; return true; }
    } else if (c.w9 < N) {
      tx = D.path[c.w9][0]; tz = D.path[c.w9][1];
      if (Math.hypot(tx - c.x, tz - c.z) < near) { c.w9++; c.t = 0; return true; }
    } else {
      const s = spotOf(c); tx = s.x; tz = s.z;
      if (Math.hypot(tx - c.x, tz - c.z) < (c.s9 ? 0.9 : 0.35) || (!c.s9 && c.state === 'wander' && c.t > 9)) {
        if (!c.s9) { c.s9 = true; c.wait = 0.4 + c.seed; d.set(c, 'idle'); }
        d.stop(c, dt, K); d.face(c, s.f, K.turn * 0.5, dt);
        if (c.kind === 'bear') fish(c, dt); else if (c.t > c.wait) { c.wait = d.rnd(T.sip); d.set(c, 'graze'); }
        return true;
      }
    }
    if (c.state !== 'wander') { d.stop(c, dt, K); if (c.t > 0.3 + c.seed * 2) d.set(c, 'wander'); return true; }
    const dx = tx - c.x, dz = tz - c.z, l = Math.hypot(dx, dz) || 1;
    if (c.t > 30) { c.t = 0; c.w9 = L.ph === 'back' ? Math.max(0, c.w9 - 1) : Math.min(N, c.w9 + 1); }
    d.go(c, dx / l, dz / l, K.walk, dt, K);
    if (Math.hypot(c.vx, c.vz) > 0.2) d.face(c, Math.atan2(c.vx, c.vz), K.turn * 0.6, dt);
    return true;
  }
  function fish(c, dt) { if (c.t > c.wait) d.set(c, 'fish'); }
  function fishing(c, K, dt) {
    d.stop(c, dt, K);
    if (c.state === 'fish') {
      if (!c.hit9 && c.t > T.fish.swipe * 0.6) {
        c.hit9 = true; n.swipes++; const s = c.pack.l9 && c.w9 >= 0 && c.pack.l9.L.plan ? spotOf(c) : null, x = c.x + Math.sin(c.facing) * 1.2, z = c.z + Math.cos(c.facing) * 1.2, y = s ? s.y : c.y;
        d.burst('spray', x, y + 0.05, z, 14, 2.6, 2.6, 0.5); d.burst('foam', x, y + 0.02, z, 5, 0.9, 0.1, 0.5); d.sound('critSplash219', c.x, c.z, 1.1);
      }
      if (c.t > T.fish.swipe) { c.hit9 = false; if (Math.random() < T.fish.catch) { n.fish++; c.wait = d.rnd(T.fish.eat); d.set(c, 'graze'); } else { c.wait = d.rnd(T.fish.look); d.set(c, 'idle'); } }
    } else if (c.t > c.wait) { c.wait = d.rnd(T.fish.look); d.set(c, 'idle'); }
  }
  function bolt(c) {
    const pk = c.pack, L = pk.l9; if (!L) return;
    L.ph = 'home'; L.t = d.rnd(T.thirst); each(pk, (m) => { m.w9 = -1; m.s9 = false; });
    const A = L.L.plan; if (!A || !A.goals.length) return;
    const ax = c.x - P.x, az = c.z - P.z, l = Math.hypot(ax, az) || 1, G = A.goals;
    const ways = []; if (L.run) ways.push(L.run.path); else if (L.at === 0) for (const g of G) ways.push(g.path); else ways.push(G[L.at - 1].home || (G[L.at - 1].home = [...G[L.at - 1].path.slice(0, -1).reverse(), [L.L.x, L.L.z]]));
    const q = choose309(ways, c.x, c.z, ax / l, az / l);
    if (!q) { L.run = null; each(pk, (m) => { m.r9 = -1; }); return; }
    if (!L.run) { L.run = { path: ways[q.k], to: L.at === 0 ? q.k + 1 : 0 }; n.runs++; }
    L.go = 90; each(pk, (m) => { m.r9 = q.i; });
    d.log(`life309: the herd runs for (${L.run.path[L.run.path.length - 1].map((v) => v.toFixed(0)).join(', ')})`);
  }
  function way(c) {
    const L = c.pack.l9; if (!L || !L.run || !(c.r9 >= 0)) return false;
    const p = L.run.path; c.zoneX = c.x; c.zoneZ = c.z;
    while (c.r9 < p.length && Math.hypot(p[c.r9][0] - c.x, p[c.r9][1] - c.z) < 5) c.r9++;
    if (c.r9 >= p.length) return true;
    const q = p[c.r9], s = ((c.slot || 0) % 5 - 2) * 0.9; let dx = q[0] - c.x, dz = q[1] - c.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    if (!P.dead && c.dist < T.cut && dx * Math.sin(c.ang) + dz * Math.cos(c.ang) > 0.35) { c.r9 = -1; c.t = 0; leash(c, L); n.broken++; return false; }
    c.dirX = dx + dz * s / Math.max(8, l); c.dirZ = dz - dx * s / Math.max(8, l); return true;
  }
  function leash(c, L) { c.zoneX = c.x; c.zoneZ = c.z; c.zoneR = L.z.r; }
  const pace = (c) => { for (const q of T.pace) if (c.dist < q[0]) return q[1]; return 4.2; };
  function running(c) {
    const L = c.pack.l9; if (!L || !L.run || !(c.r9 >= 0)) return false;
    if (c.r9 < L.run.path.length && c.t < 60) return true;
    const e = L.run.path[L.run.path.length - 1], done = c.r9 >= L.run.path.length; c.r9 = -1;
    if (done) { L.z.x = e[0]; L.z.z = e[1]; c.pack.x = e[0]; c.pack.z = e[1]; L.at = L.run.to; n.arrived++; c.zoneX = e[0]; c.zoneZ = e[1]; } else leash(c, L);
    let left = 0; each(c.pack, (m) => { if (m.r9 >= 0) left++; }); if (!left) L.run = null;
    return false;
  }
  function outOfSight(pk, dt) {
    const L = pk.l9, p = L.run.path;
    each(pk, (m) => {
      if (!(m.r9 >= 0)) return; let d9 = T.pace[2][1] * dt;
      while (d9 > 0 && m.r9 < p.length) { const q = p[m.r9], dx = q[0] - m.x, dz = q[1] - m.z, l = Math.hypot(dx, dz); if (l <= d9 + 0.5) { m.r9++; d9 -= l; } else { m.x += dx / l * d9; m.z += dz / l * d9; d9 = 0; } }
      m.y = d.ground(m.x, m.z); m.okX = m.x; m.okZ = m.z;
      if (m.r9 >= p.length) { m.dist = 1e3; if (!running(m)) d.settle(m, 6, 2); }
    });
  }
  function tick(dt) { const A = d.packs(); for (let i = 0; i < A.length; i++) if (A[i].l9) { const L = A[i].l9; if (L.run) { let left = 0, near = 1e9; each(A[i], (m) => { if (m.r9 >= 0) { left++; near = Math.min(near, Math.hypot(m.x - P.x, m.z - P.z)); } }); if (left && near > T.far.cull) outOfSight(A[i], dt); else L.go -= dt; if (!left || L.go <= 0) { L.run = null; each(A[i], (m) => { m.r9 = -1; }); } } tickPack(A[i], dt); } }
  return { T, wake, sleep, tick, step, fishing, bolt, way, pace, running, far, busy: (c) => c.w9 >= 0, n };
}
