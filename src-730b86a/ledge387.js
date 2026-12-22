const Q = typeof location !== 'undefined' ? location.search : '';
export const LEDGE387 = {
  on: !/[?&]ledge387=0\b/.test(Q),
  live: false,
  c: 0.25, band: 1.6, steep: 1.5, least: 12, gap: 4, gapUp: 0.6,
  skirt: { k: 0.8, up: 0.65, far: 4 },
  tol: 0.32, body: 2.6, down: 0.55,
  rope: { from: 0.5, legs: 0.45, max: 2.6, head: 1.6, rate: 14 },
  n: { pieces: 0, tris: 0, cells: 0, skirt: 0, closed: 0, tiles: 0, ms: 0 },
};
const TILES = new Map(), LAST = { k: -1, t: null };
const key387 = (ti, tj) => (ti + 2048) * 4096 + tj + 2048;
function cell387(i, j) {
  const k = key387(i >> 6, j >> 6);
  if (k !== LAST.k) { LAST.k = k; LAST.t = TILES.get(k) || null; }
  return LAST.t ? LAST.t[((j & 63) << 6) + (i & 63)] : NaN;
}
export function clear387() { TILES.clear(); LAST.k = -1; LAST.t = null; LEDGE387.live = false; const n = LEDGE387.n; for (const k in n) n[k] = 0; }
export function top387(x, z) {
  if (!LEDGE387.live) return NaN;
  const c = LEDGE387.c, u = x / c - 0.5, v = z / c - 0.5;
  if (!Number.isFinite(u + v)) return NaN;
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
  const near = cell387(fu < 0.5 ? i : i + 1, fv < 0.5 ? j : j + 1);
  if (near !== near) return NaN;
  let s = 0, w = 0, a = cell387(i, j), q = (1 - fu) * (1 - fv);
  if (a === a) { s += a * q; w += q; }
  a = cell387(i + 1, j); q = fu * (1 - fv);
  if (a === a) { s += a * q; w += q; }
  a = cell387(i, j + 1); q = (1 - fu) * fv;
  if (a === a) { s += a * q; w += q; }
  a = cell387(i + 1, j + 1); q = fu * fv;
  if (a === a) { s += a * q; w += q; }
  return w > 1e-6 ? s / w : near;
}
export function over387(x, z, g, maxTop) {
  const t = top387(x, z);
  return t > g && t <= maxTop ? t : g;
}
export function on387(x, z, y, g) { const t = top387(x, z); return t > g + 0.05 && Math.abs(t - y) < 0.4; }
export function step387(ax, az, bx, bz, feet, ha, hb) {
  if (!LEDGE387.live || !Number.isFinite(feet)) return 0;
  const L = LEDGE387, M = feet + L.tol, ta = top387(ax, az), tb = top387(bx, bz);
  const inA = ta > ha && ta > M && ta < feet + L.body, onA = ta > ha + 0.02 && ta <= M && feet > ha + 0.02;
  if (tb > hb && tb > M && tb < feet + L.body) return inA ? 0 : -1;
  const onB = tb > hb && tb <= M;
  if (!onA && !onB) return 0;
  const to = onB ? tb : hb;
  if (to > M) return 0;
  return to >= feet - L.down ? 1 : 2;
}
const AT8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]];
export function under387(cols, ground) {
  let n = 0;
  if (!LEDGE387.live || !cols || !ground) return n;
  for (const c of cols) {
    if (!c || c.over387 !== undefined || Number.isFinite(c.top) || c.thin || c.tree295 || c.tree233 || c.tree247 || c.limbTree247 || c.post243 || c.npc) continue;
    let t = Infinity, q = top387(c.x, c.z);
    if (q < t) t = q;
    for (const r of [c.r * 0.6, c.r + 0.3]) for (const [a, b] of AT8) { q = top387(c.x + a * r, c.z + b * r); if (q < t) t = q; }
    if (t === Infinity || !(t > ground(c.x, c.z) + 1)) continue;
    c.over387 = t - 0.3; n++;
  }
  return n;
}
export function build387(o) {
  const L = LEDGE387, c = L.c, t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  if (!L.on || !o || !o.pieces || !o.pieces.length) return null;
  const V = o.variants.map((v) => {
    const P = v.pos, I = v.idx, nT = Math.floor((I ? I.length : P.length / 3) / 3), top = new Float32Array(nT), ord = new Uint32Array(nT);
    for (let t = 0; t < nT; t++) {
      const a = (I ? I[t * 3] : t * 3) * 3, b = (I ? I[t * 3 + 1] : t * 3 + 1) * 3, d = (I ? I[t * 3 + 2] : t * 3 + 2) * 3;
      top[t] = Math.max(P[a + 1], P[b + 1], P[d + 1]); ord[t] = t;
    }
    ord.sort((p, q) => top[q] - top[p]);
    let zr = 0;
    for (let i = 2; i < P.length; i += 3) zr = Math.max(zr, Math.abs(P[i]));
    return { P, I, nT, top, ord, zr };
  });
  let i0 = Infinity, i1 = -Infinity, j0 = Infinity, j1 = -Infinity;
  const pcs = [];
  for (const p of o.pieces) {
    const v = V[p.v], e = p.e;
    if (!v || !v.nT || !e || !Array.prototype.every.call(e, Number.isFinite)) continue;
    const sy = Math.hypot(e[4], e[5], e[6]), lean = Math.abs(e[9]) * v.zr * 2;
    let hi = -Infinity, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, n = 0;
    const cut = v.top[v.ord[0]] - (L.band + lean + 0.1) / Math.max(1e-3, Math.abs(e[5]) > 1e-3 ? Math.abs(e[5]) : sy);
    for (; n < v.nT && v.top[v.ord[n]] >= cut; n++) {
      const t = v.ord[n];
      for (let q = 0; q < 3; q++) {
        const a = (v.I ? v.I[t * 3 + q] : t * 3 + q) * 3, X = v.P[a], Y = v.P[a + 1], Z = v.P[a + 2];
        const wx = e[0] * X + e[4] * Y + e[8] * Z + e[12], wy = e[1] * X + e[5] * Y + e[9] * Z + e[13], wz = e[2] * X + e[6] * Y + e[10] * Z + e[14];
        if (wy > hi) hi = wy;
        if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wz < z0) z0 = wz; if (wz > z1) z1 = wz;
      }
    }
    if (!n || !Number.isFinite(hi + x0 + x1 + z0 + z1)) continue;
    pcs.push({ v, e, n, y: hi - L.band });
    i0 = Math.min(i0, Math.floor(x0 / c)); i1 = Math.max(i1, Math.floor(x1 / c)); j0 = Math.min(j0, Math.floor(z0 / c)); j1 = Math.max(j1, Math.floor(z1 / c));
  }
  if (!pcs.length) return null;
  const m = L.skirt.far + 2;
  i0 -= m; j0 -= m; i1 += m; j1 += m;
  const nx = i1 - i0 + 1, nz = j1 - j0 + 1, N = nx * nz;
  if (N > 4e6) return null;
  const R = new Float32Array(N).fill(-Infinity);
  let tris = 0;
  for (const p of pcs) {
    const { P, I, ord } = p.v, e = p.e, yMin = p.y;
    for (let n = 0; n < p.n; n++) {
      const t = ord[n], a = (I ? I[t * 3] : t * 3) * 3, b = (I ? I[t * 3 + 1] : t * 3 + 1) * 3, d = (I ? I[t * 3 + 2] : t * 3 + 2) * 3;
      const ay = e[1] * P[a] + e[5] * P[a + 1] + e[9] * P[a + 2] + e[13], by = e[1] * P[b] + e[5] * P[b + 1] + e[9] * P[b + 2] + e[13], dy = e[1] * P[d] + e[5] * P[d + 1] + e[9] * P[d + 2] + e[13];
      if (ay < yMin && by < yMin && dy < yMin) continue;
      const ax = (e[0] * P[a] + e[4] * P[a + 1] + e[8] * P[a + 2] + e[12]) / c - i0, az = (e[2] * P[a] + e[6] * P[a + 1] + e[10] * P[a + 2] + e[14]) / c - j0;
      const bx = (e[0] * P[b] + e[4] * P[b + 1] + e[8] * P[b + 2] + e[12]) / c - i0, bz = (e[2] * P[b] + e[6] * P[b + 1] + e[10] * P[b + 2] + e[14]) / c - j0;
      const dx = (e[0] * P[d] + e[4] * P[d + 1] + e[8] * P[d + 2] + e[12]) / c - i0, dz = (e[2] * P[d] + e[6] * P[d + 1] + e[10] * P[d + 2] + e[14]) / c - j0;
      const q = (bz - dz) * (ax - dx) + (dx - bx) * (az - dz);
      if (!(Math.abs(q) > 1e-9)) continue;
      const u0 = Math.max(0, Math.ceil(Math.min(ax, bx, dx) - 0.5)), u1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, dx) - 0.5));
      const w0 = Math.max(0, Math.ceil(Math.min(az, bz, dz) - 0.5)), w1 = Math.min(nz - 1, Math.floor(Math.max(az, bz, dz) - 0.5));
      if (u1 < u0 || w1 < w0) continue;
      tris++;
      for (let j = w0; j <= w1; j++) for (let i = u0; i <= u1; i++) {
        const px = i + 0.5 - dx, pz = j + 0.5 - dz, u = ((bz - dz) * px + (dx - bx) * pz) / q, v = ((dz - az) * px + (ax - dx) * pz) / q, w = 1 - u - v;
        if (u < -1e-5 || v < -1e-5 || w < -1e-5) continue;
        const y = u * ay + v * by + w * dy, k = j * nx + i;
        if (y >= yMin && y > R[k]) R[k] = y;
      }
    }
  }
  const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  const K = new Float32Array(N).fill(NaN), cells = [];
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i, y = R[k];
    if (y === -Infinity) continue;
    let ok = true;
    for (let q = 0; q < 8 && ok; q++) { const o8 = R[k + D8[q][0] + D8[q][1] * nx]; if (o8 - y > L.steep * c * D8[q][2]) ok = false; }
    if (ok) { K[k] = y; cells.push(k); }
  }
  const seen = new Uint8Array(N), stack = [];
  let kept = 0;
  for (const s of cells) {
    if (seen[s]) continue;
    const part = [s]; seen[s] = 1; stack.push(s);
    while (stack.length) {
      const k = stack.pop();
      for (let q = 0; q < 8; q++) {
        const n = k + D8[q][0] + D8[q][1] * nx;
        if (!seen[n] && K[n] === K[n] && Math.abs(K[n] - K[k]) < 0.6) { seen[n] = 1; part.push(n); stack.push(n); }
      }
    }
    if (part.length < L.least) for (const k of part) K[k] = NaN; else kept += part.length;
  }
  const add = [];
  for (let j = m; j < nz - m; j++) for (let i = m; i < nx - m; i++) {
    const k = j * nx + i;
    if (K[k] === K[k]) continue;
    let y = NaN;
    for (let q = 0; q < 8; q += 1) {
      if (q === 1 || q === 3 || q === 6 || q === 7) continue;
      const st = D8[q][0] + D8[q][1] * nx, far = Math.max(1, Math.round(L.gap / D8[q][2]));
      let a = 0, b = 0;
      for (let s = 1; s <= far && !a; s++) if (K[k + st * s] === K[k + st * s]) a = s;
      if (!a) continue;
      for (let s = 1; s + a <= far + 1 && !b; s++) if (K[k - st * s] === K[k - st * s]) b = s;
      if (!b) continue;
      const ya = K[k + st * a], yb = K[k - st * b];
      if (Math.abs(ya - yb) > L.gapUp) continue;
      const yi = (ya * b + yb * a) / (a + b);
      if (!(y >= yi) && !(R[k] > yi + 0.35)) y = yi;
    }
    if (y === y) add.push(k, y);
  }
  for (let q = 0; q < add.length; q += 2) K[add[q]] = add[q + 1];
  const S = K.slice();
  for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i, y = K[k];
    if (y !== y) continue;
    let s = y * 4, w = 4;
    for (let q = 0; q < 8; q++) { const o8 = K[k + D8[q][0] + D8[q][1] * nx], g = q < 4 ? 2 : 1; if (o8 === o8 && Math.abs(o8 - y) < 0.5) { s += o8 * g; w += g; } }
    S[k] = s / w;
  }
  let ring = [], sk = 0;
  const F = L.skirt, B0 = new Float32Array(N).fill(NaN);
  const under = (k) => {
    if (B0[k] !== B0[k]) { const g = o.ground((k % nx + i0 + 0.5) * c, (Math.floor(k / nx) + j0 + 0.5) * c); B0[k] = S[k] > g ? S[k] : g; }
    return B0[k];
  };
  for (let k = 0; k < N; k++) if (S[k] === S[k]) ring.push(k);
  for (let r = 0; r < F.far && ring.length; r++) {
    const next = new Map();
    for (const k of ring) for (let q = 0; q < 8; q++) {
      const n = k + D8[q][0] + D8[q][1] * nx, y = S[k] - F.k * c * D8[q][2];
      if (n < 0 || n >= N || S[n] >= y || next.get(n) >= y) continue;
      next.set(n, y);
    }
    ring = [];
    for (const [k, y] of next) {
      const g = under(k);
      if (!(y > g + 0.01) || y - g > F.up || R[k] > y + 0.35) continue;
      S[k] = y; ring.push(k); sk++;
    }
  }
  let put = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const y = S[j * nx + i];
    if (y !== y) continue;
    const gi = i + i0, gj = j + j0, tk = key387(gi >> 6, gj >> 6);
    let T = TILES.get(tk);
    if (!T) { T = new Float32Array(4096).fill(NaN); TILES.set(tk, T); }
    const q = ((gj & 63) << 6) + (gi & 63);
    if (!(T[q] >= y)) T[q] = y;
    put++;
  }
  LAST.k = -1; LAST.t = null;
  const n = L.n;
  n.pieces += pcs.length; n.tris += tris; n.cells += kept; n.closed += add.length / 2; n.skirt += sk; n.tiles = TILES.size; n.ms += (typeof performance !== 'undefined' ? performance.now() : 0) - t0;
  L.live = TILES.size > 0;
  return { pieces: pcs.length, cells: kept, closed: add.length / 2, skirt: sk, put };
}
