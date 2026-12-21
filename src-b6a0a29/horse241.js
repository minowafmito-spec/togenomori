import { HORSE247 } from './horse247.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HORSE241 = {
  on: !/[?&]horse241=0\b/.test(Q),
  nav: { step: 1, pad: 0.55, near: 1.3, water: 0.6, sub: 4, slope: 0.95, tol: 0.03, nearK: 1.7, badK: 8, snap: 3, units: 1500, ms: 0.8,
    maxPath: 4096, look: 3, replan: 5, replanK: 0.2, arrive: 4.5, stuckD: 0.4, stuckT: 3, tries: 2, probe: 0.9, recheck: 2, failT: 2 },
  avoid: { look: 1.6, lookK: 0.6, body: 0.5, gap: 0.12, max: 1.15, gain: 1.35, keep: 0.6, rein: 2.2, slow: 1.8, centre: 0.25, touch: 1.2, holdT: 0.7, baulk: 0.45, flip: 1.5, still: 0.4, beside: 0.5, fresh: 1.0, pick: 12, pickT: 4, pickTurn: 0.8 },
  hop: { from: 6.5, top: 0.95, stepFrom: 1.5, stepTop: 0.6, r: 1.0, T: 0.5, more: 0.6, h: 0.95, over: 0.2, pitch: 0.26, at: 0.5, atK: 0.2, clear: 0.3, clearK: 0.1, campZ: 18 },
  home: { hold: 0.6, stop: 1.3 },
  fight: { near: 14 },
  text: { cant: '馬はここまで来られない', cantSub: '近くまで歩いて迎えに行く', home: '馬を拠点へ帰した', homeSub: '門の脇で待っている', noHome: '馬は拠点まで戻れない', noHomeSub: '口笛（B）で呼べる' },
  n: { plans: 0, replans: 0, gaveUp: 0, slides: 0, hops: 0, arrived: 0, homes: 0, builds: 0, baulks: 0, picks: 0 },
};
const DI = [1, 1, 0, -1, -1, -1, 0, 1], DJ = [0, 1, 1, 1, 0, -1, -1, -1];
export function nav241(x0, z0, x1, z1, step = HORSE241.nav.step) {
  const nx = Math.max(2, Math.floor((x1 - x0) / step) + 1), nz = Math.max(2, Math.floor((z1 - z0) / step) + 1), n = nx * nz;
  return {
    x0, z0, step, nx, nz, n,
    h: new Float32Array(n), ter: new Uint8Array(n), edge: new Uint8Array(n), blk: new Uint8Array(n), blkB: new Uint8Array(n), bad: new Uint8Array(n),
    blkJ: new Uint8Array(n), blkJB: new Uint8Array(n), jump: false,
    g: null, par: null, op: null, cl: null, gen: 0,
    hk: null, hf: null, hn: 0,
    path: new Int32Array(HORSE241.nav.maxPath), pathN: 0, partial: false, endD: 0, gx: 0, gz: 0,
    ready: false, phase: 0, bi: 0, cols: -1, busy: false, s: -1, t: -1, aim: -1, best: -1, bestH: Infinity, nodes: 0,
    ms: 0, maxMs: 0, planTicks: 0,
  };
}
export const cellOf241 = (N, x, z) => {
  const i = Math.round((x - N.x0) / N.step), j = Math.round((z - N.z0) / N.step);
  return i < 0 || j < 0 || i >= N.nx || j >= N.nz ? -1 : j * N.nx + i;
};
export const cellX241 = (N, k) => N.x0 + (k % N.nx) * N.step;
export const cellZ241 = (N, k) => N.z0 + Math.floor(k / N.nx) * N.step;
export const open241 = (N, k) => k >= 0 && N.ter[k] === 1 && N.blk[k] !== 1;
function rasterCol(N, B, c) {
  const V = HORSE241.nav;
  if (!c || !fin(c.x + c.z + c.r) || !(c.r > 0)) return;
  const L = c.line, R1 = c.r + V.pad, R2 = c.r + V.near;
  let ax = c.x, az = c.z, ex = 0, ez = 0, il2 = 0;
  if (L && fin(L.ax + L.az + L.ex + L.ez + L.il2)) { ax = L.ax; az = L.az; ex = L.ex; ez = L.ez; il2 = L.il2; }
  const lox = Math.min(ax, ax + ex) - R2, hix = Math.max(ax, ax + ex) + R2, loz = Math.min(az, az + ez) - R2, hiz = Math.max(az, az + ez) + R2;
  const i0 = Math.max(0, Math.ceil((lox - N.x0) / N.step)), i1 = Math.min(N.nx - 1, Math.floor((hix - N.x0) / N.step));
  const j0 = Math.max(0, Math.ceil((loz - N.z0) / N.step)), j1 = Math.min(N.nz - 1, Math.floor((hiz - N.z0) / N.step));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = N.x0 + i * N.step, z = N.z0 + j * N.step;
    const t = il2 > 0 ? clamp(((x - ax) * ex + (z - az) * ez) * il2, 0, 1) : 0;
    const dx = x - ax - ex * t, dz = z - az - ez * t, d2 = dx * dx + dz * dz, k = j * N.nx + i;
    if (d2 < R1 * R1) B[k] = 1;
    else if (d2 < R2 * R2 && B[k] === 0) B[k] = 2;
  }
}
export function navBuild241(N, env, cols, units = HORSE241.nav.units, clock = null, ms = HORSE241.nav.ms) {
  if (!N || N.phase === 3) return !!(N && N.ready);
  const V = HORSE241.nav, t0 = clock ? clock() : 0;
  let u = 0, chk = 64;
  const over = () => { if (u >= units) return true; if (clock && u >= chk) { chk = u + 64; return clock() - t0 > ms; } return false; };
  if (N.phase === 0) {
    for (; N.bi < N.n && !over(); N.bi++, u++) {
      const k = N.bi, x = cellX241(N, k), z = cellZ241(N, k), h = env.h(x, z), w = env.water ? env.water(x, z) : -9;
      N.h[k] = fin(h) ? h : 0;
      N.ter[k] = fin(h) && !(w > V.water) && (!env.ok || env.ok(x, z)) ? 1 : 0;
    }
    if (N.bi >= N.n) { N.phase = 1; N.bi = 0; }
  }
  if (N.phase === 1) {
    for (; N.bi < N.n && !over(); N.bi++, u++) {
      const k = N.bi;
      let m = 0;
      if (N.ter[k]) {
        const i = k % N.nx, j = (k - i) / N.nx, x = N.x0 + i * N.step, z = N.z0 + j * N.step;
        for (let d = 0; d < 8; d++) {
          const a = i + DI[d], b = j + DJ[d];
          if (a < 0 || b < 0 || a >= N.nx || b >= N.nz) continue;
          const q = b * N.nx + a;
          if (!N.ter[q]) continue;
          let ok = true;
          if (env.steep && (env.steep(z, x) || env.steep(z + DJ[d] * N.step, x + DI[d] * N.step))) {
            const len = N.step * (DI[d] && DJ[d] ? Math.SQRT2 : 1) / V.sub, lim = V.slope * len + V.tol;
            let hp = N.h[k];
            for (let s = 1; s <= V.sub && ok; s++) {
              const hs = s === V.sub ? N.h[q] : env.h(x + DI[d] * N.step * s / V.sub, z + DJ[d] * N.step * s / V.sub);
              if (!fin(hs) || Math.abs(hs - hp) > lim) ok = false;
              hp = hs;
            }
            u += 2;
          }
          if (ok) m |= 1 << d;
        }
      }
      N.edge[k] = m;
    }
    if (N.bi >= N.n) { N.phase = 2; N.bi = 0; N.blkB.fill(0); N.blkJB.fill(0); }
  }
  if (N.phase === 2) {
    const len = cols ? cols.length : 0;
    for (; N.bi < len && !over(); N.bi++, u += 8) { rasterCol(N, N.blkB, cols[N.bi]); if (HORSE247.on && cols[N.bi] && !cols[N.bi].j247) rasterCol(N, N.blkJB, cols[N.bi]); }
    if (N.bi >= len) {
      const o = N.blk;
      N.blk = N.blkB; N.blkB = o;
      const oj = N.blkJ;
      N.blkJ = N.blkJB; N.blkJB = oj;
      N.phase = 3; N.ready = true; N.cols = len;
      HORSE241.n.builds++;
    }
  }
  if (clock) { const dt = clock() - t0; N.ms += dt; if (dt > N.maxMs) N.maxMs = dt; }
  return N.ready;
}
export function navDirty241(N) {
  if (!N || N.phase !== 3) return;
  N.phase = 2; N.bi = 0; N.blkB.fill(0); N.blkJB.fill(0);
}
function room(N) {
  N.g = new Float32Array(N.n); N.par = new Int32Array(N.n); N.op = new Uint16Array(N.n); N.cl = new Uint16Array(N.n);
  const m = Math.min(N.n * 2, 8192);
  N.hk = new Int32Array(m); N.hf = new Float32Array(m);
}
function grow(N) {
  const m = Math.min(N.n * 2, N.hk.length * 2);
  if (m <= N.hk.length) return false;
  const k = new Int32Array(m), f = new Float32Array(m);
  k.set(N.hk); f.set(N.hf); N.hk = k; N.hf = f;
  return true;
}
function push(N, k, f) {
  if (N.hn >= N.hk.length && !grow(N)) return false;
  let i = N.hn++;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (N.hf[p] <= f) break;
    N.hk[i] = N.hk[p]; N.hf[i] = N.hf[p];
    i = p;
  }
  N.hk[i] = k; N.hf[i] = f;
  return true;
}
function pop(N) {
  const top = N.hk[0], n = --N.hn;
  if (n > 0) {
    const k = N.hk[n], f = N.hf[n];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= n) break;
      if (c + 1 < n && N.hf[c + 1] < N.hf[c]) c++;
      if (N.hf[c] >= f) break;
      N.hk[i] = N.hk[c]; N.hf[i] = N.hf[c];
      i = c;
    }
    N.hk[i] = k; N.hf[i] = f;
  }
  return top;
}
export function snap241(N, x, z, snap = HORSE241.nav.snap) {
  const k = cellOf241(N, x, z);
  if (open241(N, k)) return k;
  const i0 = Math.round((x - N.x0) / N.step), j0 = Math.round((z - N.z0) / N.step);
  let best = -1, bd = Infinity;
  for (let j = j0 - snap; j <= j0 + snap; j++) for (let i = i0 - snap; i <= i0 + snap; i++) {
    if (i < 0 || j < 0 || i >= N.nx || j >= N.nz) continue;
    const q = j * N.nx + i;
    if (!open241(N, q)) continue;
    const dx = N.x0 + i * N.step - x, dz = N.z0 + j * N.step - z, d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}
const oct = (N, a, b) => {
  const dx = Math.abs((a % N.nx) - (b % N.nx)), dz = Math.abs(Math.floor(a / N.nx) - Math.floor(b / N.nx));
  return (Math.max(dx, dz) + 0.4142 * Math.min(dx, dz)) * N.step;
};
export function planStart241(N, ax, az, bx, bz, jump = false) {
  if (!N || !N.ready || !fin(ax + az + bx + bz)) return false;
  const s = snap241(N, ax, az);
  if (s < 0) return false;
  if (N.g === null) room(N);
  N.gen++;
  if (N.gen >= 65535) { N.op.fill(0); N.cl.fill(0); N.gen = 1; }
  N.s = s; N.gx = bx; N.gz = bz; N.jump = !!jump && HORSE247.on;
  N.t = snap241(N, bx, bz);
  N.aim = N.t >= 0 ? N.t : cellOf241(N, clamp(bx, N.x0, N.x0 + (N.nx - 1) * N.step), clamp(bz, N.z0, N.z0 + (N.nz - 1) * N.step));
  N.hn = 0; N.best = s; N.bestH = oct(N, s, N.aim); N.nodes = 0; N.planTicks = 0;
  N.g[s] = 0; N.par[s] = -1; N.op[s] = N.gen;
  push(N, s, N.bestH);
  N.busy = true;
  return true;
}
function trace(N, end) {
  let len = 0;
  for (let k = end; k >= 0; k = N.par[k]) len++;
  const max = N.path.length;
  let k = end;
  for (let i = len - 1; i >= 0; i--) { if (i < max) N.path[i] = k; k = N.par[k]; }
  N.pathN = Math.min(len, max);
  const e = N.path[N.pathN - 1];
  N.endD = Math.hypot(cellX241(N, e) - N.gx, cellZ241(N, e) - N.gz);
}
export function planTick241(N, units = HORSE241.nav.units, clock = null, ms = HORSE241.nav.ms) {
  if (!N || !N.busy) return 0;
  const V = HORSE241.nav, t0 = clock ? clock() : 0, nx = N.nx, gen = N.gen;
  let u = 0, res = 0, chk = 64;
  N.planTicks++;
  while (N.hn > 0) {
    if (u >= units) break;
    if (clock && u >= chk) { chk = u + 64; if (clock() - t0 > ms) break; }
    const k = pop(N);
    if (N.cl[k] === gen) continue;
    N.cl[k] = gen; u++; N.nodes++;
    const hh = oct(N, k, N.aim);
    if (hh < N.bestH) { N.bestH = hh; N.best = k; }
    if (k === N.t) { res = 1; break; }
    const e = N.edge[k], gk = N.g[k];
    for (let d = 0; d < 8; d++) {
      if (!((e >> d) & 1)) continue;
      const q = k + DI[d] + DJ[d] * nx;
      if (N.cl[q] === gen || N.blk[q] === 1) continue;
      if (d & 1) {
        const d0 = (d + 7) & 7, d1 = (d + 1) & 7;
        if (!((e >> d0) & 1) || !((e >> d1) & 1)) continue;
        if (N.blk[k + DI[d0] + DJ[d0] * nx] === 1 || N.blk[k + DI[d1] + DJ[d1] * nx] === 1) continue;
      }
      let c = N.step * (d & 1 ? Math.SQRT2 : 1);
      if (N.blk[q] === 2) c *= V.nearK;
      if (N.bad[q]) c *= V.badK;
      const g = gk + c;
      if (N.op[q] === gen && g >= N.g[q]) continue;
      N.op[q] = gen; N.g[q] = g; N.par[q] = k;
      if (!push(N, q, g + oct(N, q, N.aim))) { N.hn = 0; break; }
    }
    if (N.jump) jumpEdges(N, k, e, gk, gen);
  }
  if (!res && N.hn === 0) res = N.best === N.t ? 1 : 2;
  if (clock) { const dt = clock() - t0; if (dt > N.maxMs) N.maxMs = dt; }
  if (!res) return 0;
  N.busy = false;
  N.partial = res === 2;
  trace(N, res === 1 ? N.t : N.best);
  return res;
}
function jumpEdges(N, k, e, gk, gen) {
  const X = HORSE247.nav, nx = N.nx;
  for (let d = 0; d < 8; d++) {
    if (!((e >> d) & 1)) continue;
    const st = DI[d] + DJ[d] * nx;
    let q = k + st, m = 1, ok = N.blk[q] === 1 && N.blkJ[q] !== 1;
    while (ok) {
      if (!((N.edge[q] >> d) & 1)) { ok = false; break; }
      const q2 = q + st;
      if (N.blk[q2] === 1) {
        if (N.blkJ[q2] === 1 || m >= X.cells) { ok = false; break; }
        q = q2; m++;
        continue;
      }
      if (!((N.edge[q2] >> d) & 1) || N.blk[q2 + st] === 1) ok = false;
      else {
        const dl = (d + 2) & 7, dr = (d + 6) & 7, sl = DI[dl] + DJ[dl] * nx, sr = DI[dr] + DJ[dr] * nx, q3 = q2 + st;
        if (((N.edge[q2] >> dl) & 1 && N.blkJ[q2 + sl] === 1) || ((N.edge[q2] >> dr) & 1 && N.blkJ[q2 + sr] === 1)) ok = false;
        else if (((N.edge[q3] >> dl) & 1 && N.blkJ[q3 + sl] === 1) || ((N.edge[q3] >> dr) & 1 && N.blkJ[q3 + sr] === 1)) ok = false;
      }
      q = q2;
      break;
    }
    if (!ok || N.cl[q] === gen) continue;
    const g = gk + (N.step * (d & 1 ? Math.SQRT2 : 1) * (m + 1) * X.jumpK + X.jumpC) * (N.bad[q] ? HORSE241.nav.badK : 1);
    if (N.op[q] === gen && g >= N.g[q]) continue;
    N.op[q] = gen; N.g[q] = g; N.par[q] = k;
    if (!push(N, q, g + oct(N, q, N.aim))) { N.hn = 0; return; }
  }
}
export function markBad241(N, x, z) {
  if (!N) return;
  const i0 = Math.round((x - N.x0) / N.step), j0 = Math.round((z - N.z0) / N.step);
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) if (i >= 0 && j >= 0 && i < N.nx && j < N.nz) N.bad[j * N.nx + i] = 1;
}
export function clearBad241(N) { if (N) N.bad.fill(0); }
export function follow241(N, F, x, z) {
  const V = HORSE241.nav, n = N.pathN;
  if (!(n > 0)) { F.tx = x; F.tz = z; F.turn = 0; F.near = false; return 0; }
  if (!(F.i >= 0)) F.i = 0;
  if (F.i > n - 1) F.i = n - 1;
  let bi = F.i, bd = Infinity;
  for (let k = F.i; k < n && k <= F.i + 6; k++) {
    const c = N.path[k], d = Math.hypot(cellX241(N, c) - x, cellZ241(N, c) - z);
    if (d <= bd) { bd = d; bi = k; }
  }
  F.i = bi;
  let ti = Math.min(n - 1, bi + V.look);
  const at247 = F.jump === 2 ? 1.6 : 0.75;
  F.jump = 0;
  for (let k = bi; k < ti; k++) {
    const a = N.path[k], b = N.path[k + 1], di = (a % N.nx) - (b % N.nx), dj = Math.floor(a / N.nx) - Math.floor(b / N.nx);
    if (di > 1 || di < -1 || dj > 1 || dj < -1) {
      if (k > bi || bd > at247 * N.step) { ti = k; F.jump = 1; } else { ti = k + 1; F.jump = 2; }
      break;
    }
  }
  const tc = N.path[ti];
  F.tx = cellX241(N, tc); F.tz = cellZ241(N, tc);
  const fi = Math.min(n - 1, ti + V.look + 2), fc = N.path[fi];
  const ax = F.tx - x, az = F.tz - z, bx = cellX241(N, fc) - F.tx, bz = cellZ241(N, fc) - F.tz;
  F.turn = fi > ti && Math.hypot(ax, az) > 0.3 ? Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz)) : 0;
  if (!fin(F.turn)) F.turn = 0;
  F.near = false;
  for (let k = bi; k <= fi; k++) if (N.blk[N.path[k]] === 2) { F.near = true; break; }
  const left = n - 1 - bi;
  return left > 0 ? left : bd < N.step * 1.5 ? 0 : 1;
}
export function hoppable241(c, ground) {
  const P = HORSE241.hop;
  if (!c || !c.low || c.line || c.prop || c.npc || c.f218 || c.s218 || c.s223 || c.fill236 || c.keep218 || c.q231 || c.wall230) return false;
  if (!fin(c.top) || !fin(ground) || !(c.z > P.campZ || c.x > 120) || !(c.r <= P.r)) return false;
  return c.top - ground <= P.top;
}
export function avoid241(cols, x, z, fx, fz, v, side, pref, out, open = null, fk = 'hop241', hk = 'hopH241') {
  const A = HORSE241.avoid, o = out;
  o.n = 0; o.ang = 0; o.angHard = 0; o.d = Infinity; o.dHard = Infinity; o.low = false; o.lowH = 0; o.side = 0;
  if (!cols || !fin(x + z + fx + fz)) return o;
  const look = A.look + A.lookK * (fin(v) ? Math.abs(v) : 0), rx = fz, rz = -fx;
  let ns = 0, nd = Infinity, nx = 0, nz = 0, nc = 0;
  for (let pass = 0; pass < 2; pass++) {
    const sg = pass ? (o.side || -1) : 0;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      if (!c) continue;
      const reach = look + c.r + 1;
      let cx = c.x, cz = c.z;
      const L = c.line;
      if (L) {
        const px = x + fx * look * 0.5, pz = z + fz * look * 0.5;
        const t = clamp(((px - L.ax) * L.ex + (pz - L.az) * L.ez) * L.il2, 0, 1);
        cx = L.ax + L.ex * t; cz = L.az + L.ez * t;
      }
      const dx = cx - x, dz = cz - z;
      if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
      const along = dx * fx + dz * fz, s = dx * rx + dz * rz, corr = c.r + A.body + A.gap;
      if (!(along > -c.r * 0.5) || !(Math.abs(s) < corr)) continue;
      const gap = along - c.r - A.body;
      if (!(gap < look)) continue;
      if (!pass) {
        o.n++;
        if (gap < o.d) { o.d = gap; o.low = !!c[fk]; o.lowH = c[fk] ? c[hk] || 0 : 0; }
        if (!c[fk] && gap < o.dHard) o.dHard = gap;
        if (gap < nd) { nd = gap; ns = s / corr; nx = cx; nz = cz; nc = corr; }
      } else {
        const shift = corr + sg * s;
        const a = Math.min(A.max, A.gain * Math.atan2(shift, Math.max(0.6, along - c.r * 0.5)));
        if (a > Math.abs(o.ang)) o.ang = sg * a;
        if (!c[fk] && a > Math.abs(o.angHard)) o.angHard = sg * a;
      }
    }
    if (!pass) {
      if (!o.n) return o;
      const away = ns > 0 ? -1 : 1;
      if (side && !(side * ns > 0.6)) o.side = side;
      else if (Math.abs(ns) < A.centre) o.side = pref || away;
      else o.side = away;
      if (open && !side && !open(nx + o.side * rx * (nc + A.beside), nz + o.side * rz * (nc + A.beside)) && open(nx - o.side * rx * (nc + A.beside), nz - o.side * rz * (nc + A.beside))) o.side = -o.side;
    }
  }
  if (!fin(o.ang)) o.ang = 0;
  if (!fin(o.angHard)) o.angHard = 0;
  return o;
}
export function steerAway241(a, e) {
  if (!fin(a) || !fin(e) || e === 0) return fin(a) ? a : 0;
  if (a * e > 0) return Math.abs(a) > Math.abs(e) ? a : e;
  return Math.abs(a) > HORSE241.avoid.rein ? a : e;
}
export function edgeOk241(ha, hb, d, water, waterHere, slopeOn, limit = 0.72, slope = 0.95) {
  if (fin(water) && water > limit && !(fin(waterHere) && waterHere >= water)) return false;
  if (!slopeOn || !fin(ha) || !fin(hb) || !(d > 1e-4)) return true;
  return !(Math.abs(hb - ha) > slope * d + 0.05);
}
export function hopOk241(H, v) {
  const P = HORSE241.hop;
  if (!fin(H) || !fin(v)) return false;
  return (v >= P.from && H <= P.top) || (v >= P.stepFrom && H <= P.stepTop);
}
export function hopY241(u, H = HORSE241.hop.top) {
  if (!(u > 0) || !(u < 1)) return 0;
  return Math.min(HORSE241.hop.h, (fin(H) ? Math.max(0, H) : 0) + HORSE241.hop.over) * Math.sin(Math.PI * u);
}
export function hopPitch241(u, H = HORSE241.hop.top) {
  if (!(u > 0) || !(u < 1)) return 0;
  return -HORSE241.hop.pitch * Math.min(1, ((fin(H) ? Math.max(0, H) : 0) + HORSE241.hop.over) / HORSE241.hop.h) * Math.cos(Math.PI * u);
}
export function fight241(tx, tz, hx, hz) {
  if (!fin(tx + tz + hx + hz)) return false;
  return Math.hypot(tx - hx, tz - hz) < HORSE241.fight.near;
}
export function callKey241(K, down, dt) {
  if (!K || !K.armed) return 0;
  K.t = (fin(K.t) ? K.t : 0) + (fin(dt) && dt > 0 ? dt : 0);
  if (!down) { K.armed = false; K.t = 0; return 1; }
  if (K.t >= HORSE241.home.hold) { K.armed = false; K.t = 0; return 2; }
  return 0;
}
export function readout241(N, extra) {
  const o = { on: HORSE241.on, ready: !!(N && N.ready), cells: N ? N.n : 0, plan: N ? N.pathN : 0, partial: !!(N && N.partial), nodes: N ? N.nodes : 0,
    buildMs: N ? +N.ms.toFixed(1) : 0, maxMs: N ? +N.maxMs.toFixed(2) : 0, ...HORSE241.n };
  return extra ? Object.assign(o, extra) : o;
}
