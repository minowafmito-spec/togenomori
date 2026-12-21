const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const TREE346 = {
  on: !(Q && Q.get('tree346') === '0'),
  seed: 34607,
  limbs: [
    [8.6, 18, 66, 1.04, 40], [9.2, 155, 61, 1.1, 200], [9.9, 288, 57, 1.06, 310], [10.5, 72, 52, 1.05, 120], [11.1, 210, 48, 1.0, 265],
    [11.8, 336, 43, 0.96, 15], [12.4, 115, 37, 0.9, 155], [13.0, 248, 30, 0.83, 70], [13.6, 20, 21, 0.74, 230],
    [9.2, 180, 2, 1.38, 80, 2.3],
  ],
  bend: 0.42,
  wide: 1.6,
  join: [0.06, 0.3],
  soft: 0.88,
  len: 7.4,
  cut: 0.5,
  stem: { r: 0.8, y: 8.4, top: 9.85 },
  wood: { high: [900, 110], medium: [700, 100], low: [380, 80] },
  leaf: { up: 0.62, out: 0.42, any: 0.62, droop: 0.4, jit: 0.16 },
  area: { high: 980, low: 860 },
  clumps: 4,
  clumpR: [0.7, 1.9, 1.5],
  broad: {
    limbs: [
      [2.68, 184, 62, 0.36, 30, 2.5, -0.74, 0.04], [2.74, 238, 50, 0.4, 140, 2.4, -0.72, 0.0], [2.74, 132, 47, 0.4, 260, 2.4, -0.72, 0.08], [2.78, 200, 20, 0.43, 80, 2.2, -0.7, 0.04],
      [2.62, 4, 63, 0.36, 200, 2.5, 0.7, 0.18], [2.66, 306, 52, 0.41, 310, 2.4, 0.69, 0.14], [2.66, 58, 48, 0.4, 70, 2.4, 0.7, 0.2], [2.7, 340, 22, 0.43, 170, 2.2, 0.68, 0.17],
      [2.95, 92, 50, 0.4, 350, 2.2, -0.06, 0.32], [3.0, 70, 13, 0.46, 110, 2.1, -0.04, 0.32], [2.98, 128, 30, 0.43, 220, 2.0, -0.12, 0.31],
    ],
    wood: { high: [360, 46], medium: [260, 40], low: [130, 26] },
    leaf: [0.9, 1.5, 0.1],
    seat: { far: 0.34, bare: 0.2, per: 260, jit: 0.16, many: 3 },
  },
};
const RAD = Math.PI / 180;
export const stem346 = (h) => { const t = Math.max(0, Math.min(1, (h - 8) / 10)); return [-0.09 + 0.08 * t, 0.02 - 0.1 * t]; };
export function limb346(L, T = TREE346) {
  const [h, bearing, lean, s, spin, girth = 1] = L, len = Math.max(0.1, T.len - T.cut) * s, th0 = lean * RAD, k = th0 * T.bend / len;
  const cb = Math.cos(bearing * RAD), sb = Math.sin(bearing * RAD), cs = Math.cos(spin * RAD), ss = Math.sin(spin * RAD), [sx, sz] = L.length > 7 ? [L[6], L[7]] : stem346(h);
  const turn = (x, y, z, t, out) => {
    const th = th0 - k * t, st = Math.sin(th), ct = Math.cos(th), a = x * cs - z * ss, b = x * ss + z * cs;
    out[0] = a * ct * cb - b * sb + y * st * cb; out[1] = -a * st + y * ct; out[2] = a * ct * sb + b * cb + y * st * sb;
    return out;
  };
  const along = (y) => (y - T.cut) * s;
  const more = (T.wide || 1) - 1, fan = (x, z) => s * (1 + more * Math.min(1, Math.hypot(x, z) / 0.6));
  const fat = (x, z, t) => (girth > 1 ? fan(x, z) * (1 + (girth - 1) * Math.max(0, 1 - t / (0.55 * len)) * Math.exp(-(x * x + z * z) * 16)) : fan(x, z));
  return {
    len, along,
    dir: (x, y, z, hy, out) => turn(x, y, z, along(hy), out),
    own: (x, y, z, out) => { const t = along(y), w = fat(x, z, t); out[0] = (x * cs - z * ss) * w; out[1] = h + t; out[2] = (x * ss + z * cs) * w; return out; },
    ownDir: (x, y, z, out) => { out[0] = x * cs - z * ss; out[1] = y; out[2] = x * ss + z * cs; return out; },
    at: (x, y, z, out) => {
      const t = along(y), th = th0 - k * t;
      const w = fat(x, z, t);
      turn(x * w, 0, z * w, t, out);
      const r = k > 1e-9 ? (Math.cos(th) - Math.cos(th0)) / k : Math.sin(th0) * t, u = k > 1e-9 ? (Math.sin(th0) - Math.sin(th)) / k : Math.cos(th0) * t;
      out[0] += sx + r * cb; out[1] += h + u; out[2] += sz + r * sb;
      return out;
    },
  };
}
export function areas346(pos) {
  const n = Math.floor(pos.length / 9), sum = new Float64Array(n); let acc = 0;
  for (let t = 0; t < n; t++) {
    const i = t * 9, ux = pos[i + 3] - pos[i], uy = pos[i + 4] - pos[i + 1], uz = pos[i + 5] - pos[i + 2], vx = pos[i + 6] - pos[i], vy = pos[i + 7] - pos[i + 1], vz = pos[i + 8] - pos[i + 2];
    const a = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    acc += Number.isFinite(a) ? a : 0; sum[t] = acc;
  }
  return sum;
}
const pick346 = (sum, v) => { let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < v) lo = m + 1; else hi = m; } return lo; };
export function leaves346(src, n, size, patch, salt = 1, T = TREE346) {
  let seed = (T.seed + salt * 7919) >>> 0;
  const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const sum = areas346(src), total = sum.length ? sum[sum.length - 1] : 0, LS = T.limbs.map((L) => limb346(L, T));
  const pos = new Float32Array(n * 9), nor = new Float32Array(n * 9), uv = new Float32Array(n * 6), of = new Uint8Array(n);
  if (!(total > 0)) return { pos, nor, uv, of, n: 0 };
  const wSum = T.limbs.reduce((a, L) => a + L[3] * L[3], 0), p = [0, 0, 0], ax = [0, 0, 0], K = T.leaf;
  let w = 0;
  T.limbs.forEach((L, k) => {
    const want = k === T.limbs.length - 1 ? n - w : Math.min(n - w, Math.round(n * L[3] * L[3] / wSum)), F = LS[k];
    for (let i = 0; i < want; i++) {
      const t = pick346(sum, rnd() * total) * 9; let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
      const x = src[t] + (src[t + 3] - src[t]) * a + (src[t + 6] - src[t]) * b, y = Math.max(T.cut, src[t + 1] + (src[t + 4] - src[t + 1]) * a + (src[t + 7] - src[t + 1]) * b), z = src[t + 2] + (src[t + 5] - src[t + 2]) * a + (src[t + 8] - src[t + 2]) * b;
      F.at(x, y, z, p); F.at(0, y, 0, ax);
      for (let j = 0; j < 3; j++) p[j] += (rnd() - 0.5) * 2 * K.jit;
      let ox = p[0] - ax[0], oy = p[1] - ax[1], oz = p[2] - ax[2], l = Math.hypot(ox, oy, oz) || 1; ox /= l; oy /= l; oz /= l;
      let nx = K.out * ox + K.any * (rnd() * 2 - 1), ny = K.up + K.out * oy + K.any * (rnd() * 2 - 1), nz = K.out * oz + K.any * (rnd() * 2 - 1);
      l = Math.hypot(nx, ny, nz); if (l > 1e-6) { nx /= l; ny /= l; nz /= l; } else { nx = 0; ny = 1; nz = 0; }
      let tx = ox + 0.6 * (rnd() * 2 - 1), ty = oy * 0.5 - K.droop + 0.3 * (rnd() * 2 - 1), tz = oz + 0.6 * (rnd() * 2 - 1); const tn = tx * nx + ty * ny + tz * nz;
      tx -= tn * nx; ty -= tn * ny; tz -= tn * nz; l = Math.hypot(tx, ty, tz);
      if (l > 1e-6) { tx /= l; ty /= l; tz /= l; } else { const q = Math.hypot(nx, nz); if (q > 1e-6) { tx = nz / q; ty = 0; tz = -nx / q; } else { tx = 1; ty = 0; tz = 0; } }
      const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, s = size * (0.7 + 0.6 * rnd()), o = w * 9, q = w * 6;
      pos[o] = p[0] + tx * s * 0.6; pos[o + 1] = p[1] + ty * s * 0.6; pos[o + 2] = p[2] + tz * s * 0.6;
      pos[o + 3] = p[0] - tx * s * 0.4 + bx * s * 0.36; pos[o + 4] = p[1] - ty * s * 0.4 + by * s * 0.36; pos[o + 5] = p[2] - tz * s * 0.4 + bz * s * 0.36;
      pos[o + 6] = p[0] - tx * s * 0.4 - bx * s * 0.36; pos[o + 7] = p[1] - ty * s * 0.4 - by * s * 0.36; pos[o + 8] = p[2] - tz * s * 0.4 - bz * s * 0.36;
      for (let j = 0; j < 3; j++) { nor[o + j * 3] = nx; nor[o + j * 3 + 1] = ny; nor[o + j * 3 + 2] = nz; }
      const [u, v, cr, sr] = patch(rnd, s);
      uv[q] = u + 0.6 * cr; uv[q + 1] = v + 0.6 * sr; uv[q + 2] = u - 0.4 * cr - 0.36 * sr; uv[q + 3] = v - 0.4 * sr + 0.36 * cr; uv[q + 4] = u - 0.4 * cr + 0.36 * sr; uv[q + 5] = v - 0.4 * sr - 0.36 * cr;
      of[w] = k; w++;
    }
  });
  return { pos, nor, uv, of, n: w };
}
export function clumps346(L, T = TREE346) {
  const K = T.clumps, out = [];
  for (let k = 0; k < T.limbs.length; k++) {
    const P = []; for (let i = 0; i < L.n; i++) if (L.of[i] === k) P.push([L.pos[i * 9] * 0.4 + L.pos[i * 9 + 3] * 0.3 + L.pos[i * 9 + 6] * 0.3, L.pos[i * 9 + 1] * 0.4 + L.pos[i * 9 + 4] * 0.3 + L.pos[i * 9 + 7] * 0.3, L.pos[i * 9 + 2] * 0.4 + L.pos[i * 9 + 5] * 0.3 + L.pos[i * 9 + 8] * 0.3]);
    if (!P.length) continue;
    const d2 = (p, c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2, C = [P[0].slice()], dm = P.map(() => Infinity);
    while (C.length < Math.min(K, P.length)) { let far = -1, at = 0; P.forEach((p, i) => { const d = d2(p, C[C.length - 1]); if (d < dm[i]) dm[i] = d; if (dm[i] > far) { far = dm[i]; at = i; } }); C.push(P[at].slice()); }
    let lab = P.map(() => 0);
    for (let it = 0; it < 8; it++) {
      lab = P.map((p) => { let b = 0, bd = Infinity; C.forEach((c, j) => { const d = d2(p, c); if (d < bd) { bd = d; b = j; } }); return b; });
      C.forEach((c, j) => { let n = 0, x = 0, y = 0, z = 0; P.forEach((p, i) => { if (lab[i] === j) { n++; x += p[0]; y += p[1]; z += p[2]; } }); if (n) { c[0] = x / n; c[1] = y / n; c[2] = z / n; } });
    }
    C.forEach((c, j) => {
      const v = [0, 0, 0]; let n = 0; P.forEach((p, i) => { if (lab[i] === j) { n++; for (let a = 0; a < 3; a++) v[a] += (p[a] - c[a]) ** 2; } });
      if (!n) return; const r = v.map((q) => Math.min(T.clumpR[1], Math.max(T.clumpR[0], T.clumpR[2] * Math.sqrt(q / n))));
      out.push(c[0], c[1] - 0.3 * r[1], c[2], r[0], r[1], r[2]);
    });
  }
  return new Float32Array(out);
}
export function soft346(L, C, k) {
  for (let i = 0; i < L.n; i++) {
    const q = i * 9, c = [0, 1, 2].map((a) => L.pos[q + a] * 0.4 + L.pos[q + 3 + a] * 0.3 + L.pos[q + 6 + a] * 0.3); let b = Infinity, at = 0;
    for (let j = 0; j + 5 < C.length; j += 6) { const d = ((c[0] - C[j]) / C[j + 3]) ** 2 + ((c[1] - C[j + 1]) / C[j + 4]) ** 2 + ((c[2] - C[j + 2]) / C[j + 5]) ** 2; if (d < b) { b = d; at = j; } }
    const o = [0, 1, 2].map((a) => (c[a] - C[at + a]) / C[at + 3 + a]), l = Math.hypot(...o); if (!(l > 1e-6)) continue;
    const n = [0, 1, 2].map((a) => L.nor[q + a] * (1 - k) + (o[a] / l) * k), m = Math.hypot(...n); if (!(m > 1e-3)) continue;
    for (let j = 0; j < 9; j++) L.nor[q + j] = n[j % 3] / m;
  }
}
export function window346(S, y0 = 1, y1 = 8, lum = null) {
  let best = [0.5, 0.5, 0.002]; const all = [];
  for (let t = 0; t + 2 < S.idx.length; t += 3) {
    const [a, b, c] = [S.idx[t], S.idx[t + 1], S.idx[t + 2]]; if ([a, b, c].some((i) => S.pos[i * 3 + 1] < y0 || S.pos[i * 3 + 1] > y1)) continue;
    const A = [S.uv[a * 2], S.uv[a * 2 + 1]], B = [S.uv[b * 2], S.uv[b * 2 + 1]], C = [S.uv[c * 2], S.uv[c * 2 + 1]];
    const la = Math.hypot(B[0] - C[0], B[1] - C[1]), lb = Math.hypot(A[0] - C[0], A[1] - C[1]), lc = Math.hypot(A[0] - B[0], A[1] - B[1]), per = la + lb + lc; if (!(per > 1e-9)) continue;
    const r = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / per;
    const w = [(la * A[0] + lb * B[0] + lc * C[0]) / per, (la * A[1] + lb * B[1] + lc * C[1]) / per, r]; if (r > best[2]) best = w;
    if (lum) { const q = r * 0.5; w.push((lum(w[0], w[1]) + lum(w[0] + q, w[1]) + lum(w[0] - q, w[1]) + lum(w[0], w[1] + q) + lum(w[0], w[1] - q)) / 5, r * r); all.push(w); }
  }
  if (!all.length) return best;
  const W = all.reduce((a, w) => a + w[4], 0), mean = all.reduce((a, w) => a + w[3] * w[4], 0) / W, ok = all.filter((w) => w[2] > best[2] * 0.4);
  ok.sort((a, b) => Math.abs(a[3] - mean) - Math.abs(b[3] - mean)); return ok[0].slice(0, 3);
}
export function wood346(S, B, take, T = TREE346, win = [1, 8], lum = null, join = 0.06) {
  const pos = [], nor = [], uv = [], idx = [], bp = [], bn = [], map = new Map();
  const own = (i) => { let j = map.get(i); if (j === undefined) { j = pos.length / 3; map.set(i, j); pos.push(S.pos[i * 3], S.pos[i * 3 + 1], S.pos[i * 3 + 2]); nor.push(S.nor[i * 3], S.nor[i * 3 + 1], S.nor[i * 3 + 2]); uv.push(S.uv[i * 2], S.uv[i * 2 + 1]); bp.push(0, 0, 0); bn.push(0, 0, 0); } return j; };
  const off = (i) => S.pos[i * 3 + 1] > (T.stem.top ?? Infinity) || (S.pos[i * 3 + 1] > T.stem.y && Math.hypot(S.pos[i * 3], S.pos[i * 3 + 2]) > T.stem.r);
  for (let t = 0; t + 2 < S.idx.length; t += 3) { const a = S.idx[t], b = S.idx[t + 1], c = S.idx[t + 2]; if (off(a) || off(b) || off(c)) continue; idx.push(own(a), own(b), own(c)); }
  const stem = idx.length / 3, tri = [];
  for (let t = 0; t + 2 < B.idx.length; t += 3) {
    const a = B.idx[t] * 3, b = B.idx[t + 1] * 3, c = B.idx[t + 2] * 3; if (Math.min(B.pos[a + 1], B.pos[b + 1], B.pos[c + 1]) < T.cut) continue;
    const ux = B.pos[b] - B.pos[a], uy = B.pos[b + 1] - B.pos[a + 1], uz = B.pos[b + 2] - B.pos[a + 2], vx = B.pos[c] - B.pos[a], vy = B.pos[c + 1] - B.pos[a + 1], vz = B.pos[c + 2] - B.pos[a + 2];
    tri.push([Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), t]);
  }
  tri.sort((p, q) => q[0] - p[0] || p[1] - q[1]); tri.length = Math.min(tri.length, take);
  {
    const up = new Map(), find = (k) => { while (up.get(k) !== k) { up.set(k, up.get(up.get(k))); k = up.get(k); } return k; }, key = (i) => `${Math.round(B.pos[i * 3] * 2000)},${Math.round(B.pos[i * 3 + 1] * 2000)},${Math.round(B.pos[i * 3 + 2] * 2000)}`, sum = new Map();
    for (const [, t] of tri) { const k = [0, 1, 2].map((a) => key(B.idx[t + a])); for (const q of k) if (!up.has(q)) up.set(q, q); up.set(find(k[1]), find(k[0])); up.set(find(k[2]), find(k[0])); }
    for (const [a, t] of tri) { const r = find(key(B.idx[t])); sum.set(r, (sum.get(r) || 0) + a); }
    let main = null; for (const [r, a] of sum) if (main === null || a > sum.get(main)) main = r;
    const part = new Map(); for (const [, t] of tri) for (const a of [0, 1, 2]) { const i = B.idx[t + a], r = find(key(i)); let l = part.get(r); if (!l) part.set(r, l = []); l.push([B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2]]); }
    const good = new Set([main]), have = (part.get(main) || []).slice();
    for (let more = true; more;) { more = false; for (const [r, l] of part) { if (good.has(r) || !l.some((p) => have.some((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 < join * join))) continue; good.add(r); have.push(...l); more = true; } }
    const kept = tri.filter(([, t]) => good.has(find(key(B.idx[t])))); tri.length = 0; tri.push(...kept);
  }
  const [wu, wv, wr] = window346(S, win[0], win[1], lum), half = wr * 0.68, tw = (v) => { const f = v - Math.floor(v); return Math.abs(2 * f - 1) * 2 - 1; }, p = [0, 0, 0], d = [0, 0, 0];
  T.limbs.forEach((L, k) => {
    const F = limb346(L, T), got = new Map();
    const put = (i) => {
      let j = got.get(i); if (j !== undefined) return j; j = pos.length / 3; got.set(i, j);
      const x = B.pos[i * 3], y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; F.at(x, y, z, p); F.dir(B.nor[i * 3], B.nor[i * 3 + 1], B.nor[i * 3 + 2], y, d);
      pos.push(p[0], p[1], p[2]); nor.push(d[0], d[1], d[2]); F.own(x, y, z, p); F.ownDir(B.nor[i * 3], B.nor[i * 3 + 1], B.nor[i * 3 + 2], d); bp.push(p[0], p[1], p[2]); bn.push(d[0], d[1], d[2]);
      uv.push(wu + half * tw(Math.atan2(z, x) / (2 * Math.PI) + k * 0.37), wv + half * tw(y * 0.45 + k * 0.21));
      return j;
    };
    for (const [, t] of tri) idx.push(put(B.idx[t]), put(B.idx[t + 1]), put(B.idx[t + 2]));
  });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), bp: new Float32Array(bp), bn: new Float32Array(bn), idx: pos.length / 3 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), stem };
}
const vals346 = (a, n) => { const out = new Float32Array(a.count * n); for (let i = 0; i < a.count; i++) { out[i * n] = a.getX(i); out[i * n + 1] = a.getY(i); if (n > 2) out[i * n + 2] = a.getZ(i); } return out; };
export const read346 = (g) => ({ pos: vals346(g.attributes.position, 3), nor: vals346(g.attributes.normal, 3), uv: vals346(g.attributes.uv, 2), idx: Uint32Array.from({ length: g.index ? g.index.count : g.attributes.position.count }, (_, i) => (g.index ? g.index.getX(i) : i)) });
export function flat346(g) { const r = read346(g), out = new Float32Array(r.idx.length * 3); for (let i = 0; i < r.idx.length; i++) for (let a = 0; a < 3; a++) out[i * 3 + a] = r.pos[r.idx[i] * 3 + a]; return out; }
export function seat346(L, src, T, H) {
  const n = L.pos.length / 3, up = new Int32Array(n), find = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  for (let i = 0; i < n; i++) up[i] = i;
  const at = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(L.pos[i * 3] * 2000)},${Math.round(L.pos[i * 3 + 1] * 2000)},${Math.round(L.pos[i * 3 + 2] * 2000)}`, j = at.get(k); if (j === undefined) at.set(k, i); else up[find(i)] = find(j); }
  for (let t = 0; t + 2 < L.idx.length; t += 3) { const a = find(L.idx[t]); up[find(L.idx[t + 1])] = a; up[find(L.idx[t + 2])] = find(a); }
  const cards = new Map();
  for (let i = 0; i < n; i++) { const r = find(i); let c = cards.get(r); if (!c) cards.set(r, c = { v: [], x: 0, y: 0, z: 0 }); c.v.push(i); c.x += L.pos[i * 3]; c.y += L.pos[i * 3 + 1]; c.z += L.pos[i * 3 + 2]; }
  const C = [...cards.values()]; for (const c of C) { const m = c.v.length; c.x /= m; c.y /= m; c.z /= m; }
  let seed = T.seed >>> 0; const rnd = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  const sum = areas346(src), total = sum.length ? sum[sum.length - 1] : 0, P = [], p = [0, 0, 0]; if (!(total > 0)) return [C.length, 0, 0];
  for (const l of T.limbs) { const F = limb346(l, T); for (let i = 0; i < H.per; i++) { const q = pick346(sum, rnd() * total) * 9; F.at((src[q] + src[q + 3] + src[q + 6]) / 3, Math.max(T.cut, (src[q + 1] + src[q + 4] + src[q + 7]) / 3), (src[q + 2] + src[q + 5] + src[q + 8]) / 3, p); P.push(p.slice()); } }
  const near = (x, y, z, A, get) => { let b = Infinity; for (const a of A) { const q = get(a), d = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2; if (d < b) b = d; } return Math.sqrt(b); };
  for (const c of C) c.d = near(c.x, c.y, c.z, P, (q) => q);
  const off = C.filter((c) => c.d > H.far).sort((a, b) => b.d - a.d), kept = C.filter((c) => c.d <= H.far).map((c) => [c.x, c.y, c.z]);
  const bare = P.filter((q) => near(q[0], q[1], q[2], kept, (a) => a) > H.bare); let moved = 0;
  for (let i = bare.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bare[i], bare[j]] = [bare[j], bare[i]]; }
  if (bare.length) for (const c of off) {
    if (moved >= bare.length * H.many) break;
    const q = bare[moved % bare.length], dx = q[0] - c.x + (rnd() - 0.5) * H.jit, dy = q[1] - c.y + (rnd() - 0.5) * H.jit, dz = q[2] - c.z + (rnd() - 0.5) * H.jit; moved++;
    for (const v of c.v) { L.pos[v * 3] += dx; L.pos[v * 3 + 1] += dy; L.pos[v * 3 + 2] += dz; }
  }
  return [C.length, moved, bare.length];
}
const mesh346 = (trees, n, re) => { let r = null; const o = trees && trees.getObjectByName(n); if (o) o.traverse((m) => { if (!r && m.isMesh && !Array.isArray(m.material) && re.test(m.material.name)) r = m; }); return r; };
const put346 = (THREE, geo, at, idx) => {
  for (const k of Object.keys(geo.attributes)) geo.deleteAttribute(k);
  geo.setIndex(idx ? new THREE.BufferAttribute(idx, 1) : null); geo.clearGroups();
  for (const k of Object.keys(at)) geo.setAttribute(k, new THREE.BufferAttribute(at[k][0], at[k][1]));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
};
export function broad346(THREE, trees, level, light = null, T = TREE346) {
  if (!T.on) return false;
  const bl = mesh346(trees, 'Birch', /^Birch Leaves$/); if (!bl) return false;
  const N = ['', 'Far'], bb = N.map((n) => mesh346(trees, 'Birch' + n, /^Bark Birch$/)), sb = N.map((n) => mesh346(trees, 'Broadleaf' + n, /^Bark Broadleaf$/)), lv = N.map((n) => mesh346(trees, 'Broadleaf' + n, /^Broad Leaves$/));
  if ([...bb, ...sb, ...lv].some((m) => !m || !m.geometry.attributes.uv || !m.geometry.attributes.normal) || sb[0].geometry.userData.tree346 || sb[0].geometry === sb[1].geometry || lv[0].geometry === lv[1].geometry) return false;
  const D = T.broad, K = { ...T, limbs: D.limbs, wide: 1, stem: { r: 99, y: 99 } }, take = D.wood[level] || D.wood.low, [ax, az, z0] = D.leaf, src = flat346(bl.geometry), out = { wood: [], cards: [] };
  for (const i of [0, 1]) {
    const W = wood346(read346(sb[i].geometry), read346(bb[i].geometry), take[i], K, [0.6, 2.4], light && light(sb[i].material), T.join[i]);
    put346(THREE, sb[i].geometry, { position: [W.pos, 3], normal: [W.nor, 3], uv: [W.uv, 2], aB346P: [W.bp, 3], aB346N: [W.bn, 3] }, W.idx); sb[i].geometry.userData.tree346 = true; out.wood.push(W.idx.length / 3);
    const L = read346(lv[i].geometry);
    for (let j = 0; j < L.pos.length; j += 3) {
      L.pos[j] *= ax; L.pos[j + 2] = z0 + (L.pos[j + 2] - z0) * az;
      const x = L.nor[j] / ax, y = L.nor[j + 1], z = L.nor[j + 2] / az, l = Math.hypot(x, y, z) || 1; L.nor[j] = x / l; L.nor[j + 1] = y / l; L.nor[j + 2] = z / l;
    }
    out.cards.push(seat346(L, src, K, D.seat));
    put346(THREE, lv[i].geometry, { position: [L.pos, 3], normal: [L.nor, 3], uv: [L.uv, 2] }, L.idx);
  }
  return out;
}
export function build346(THREE, trees, level, leaf, count, patch, light = null, T = TREE346) {
  const mesh = (n, re) => mesh346(trees, n, re);
  const bl = mesh('Birch', /^Birch Leaves$/), bb = [mesh('Birch', /^Bark Birch$/), mesh('BirchFar', /^Bark Birch$/)], sb = [mesh('Beech', /^Bark Beech$/), mesh('BeechFar', /^Bark Beech$/)];
  if (!bl || !bb[0] || !bb[1] || !sb[0] || !sb[1] || !leaf[0] || !leaf[1] || [...bb, ...sb].some((m) => !m.geometry.attributes.uv || !m.geometry.attributes.normal)) return false;
  const src = flat346(bl.geometry), area = T.area[level] || T.area.low, wood = T.wood[level] || T.wood.low, out = [];
  let clumps = null;
  for (const i of [0, 1]) {
    const n = count[i], L = leaves346(src, n, Math.sqrt(area / (0.36 * Math.max(n, 1))), patch, i + 1, T); if (!L.n) return false;
    if (!clumps) clumps = clumps346(L, T);
    if (T.soft > 0) soft346(L, clumps, T.soft);
    out.push([leaf[i].geometry, { position: [L.pos, 3], normal: [L.nor, 3], uv: [L.uv, 2] }, null]);
    const W = wood346(read346(sb[i].geometry), read346(bb[i].geometry), wood[i], T, [1, 8], light && light(sb[i].material), T.join[i]);
    out.push([sb[i].geometry, { position: [W.pos, 3], normal: [W.nor, 3], uv: [W.uv, 2], aB346P: [W.bp, 3], aB346N: [W.bn, 3] }, W.idx]);
  }
  for (const [geo, at, idx] of out) put346(THREE, geo, at, idx);
  leaf[0].geometry.userData.w140Clumps = leaf[1].geometry.userData.w140Clumps = clumps;
  return { clumps: clumps.length / 6, sprays: count.slice(), wood: [out[1][2].length / 3, out[3][2].length / 3] };
}
