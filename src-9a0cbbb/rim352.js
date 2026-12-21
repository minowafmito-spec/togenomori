const Q = typeof location !== 'undefined' ? location.search : '';
export const RIM352 = {
  on: !/[?&]rim352=0\b/.test(Q),
  relief: 1.8,
  keep: 0.14,
  round: { bend: [0.1, 0.28], most: 0.4, passes: 8, shore: [0.8, 2], cap: 0.25, top: 1.7 },
  spike: 0.4,
};
const sst = (a, b, v) => { const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return t * t * (3 - 2 * t); };
export function round352(H, NX, NZ, sea, mat, keep, i0 = 6, T = RIM352.round) {
  const D = new Float32Array(NX * NZ), C = new Float32Array(NX * NZ).fill(-1), was = Float32Array.from(H), hold = new Set(keep);
  const capOf = (o) => { let lo = 1e9, hi = -1e9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const v = was[o + b * NX + a]; if (v < lo) lo = v; if (v > hi) hi = v; } return Math.min(T.top, (hi - lo) * T.cap); };
  let list = null;
  for (let p = 0; p < T.passes; p++) {
    const hit = [];
    const look = (o) => {
      const h = H[o], l = H[o - 1], r = H[o + 1], d = H[o - NX], u = H[o + NX];
      const b = (l + r + d + u) / 6 + (H[o - NX - 1] + H[o - NX + 1] + H[o + NX - 1] + H[o + NX + 1]) / 12 - h, m = Math.abs(b);
      if (m <= T.bend[0] || h < sea + T.shore[0] || (mat && hold.has(mat[o]))) return;
      const w = 0.55 * sst(T.bend[0], T.bend[1], m) * sst(T.shore[0], T.shore[1], h - sea);
      if (w > 0.002) { D[o] = Math.max(-T.most, Math.min(T.most, b)) * w; hit.push(o); }
    };
    if (!list) { for (let j = 2; j < NZ - 2; j++) for (let i = i0, o = j * NX + i0; i < NX - 2; i++, o++) look(o); } else for (const o of list) look(o);
    if (!hit.length) break;
    const next = new Set();
    for (const o of hit) { if (C[o] < 0) C[o] = capOf(o); H[o] = Math.max(was[o] - C[o], Math.min(was[o] + C[o], H[o] + D[o])); D[o] = 0; if (p < T.passes - 1) { const i = o % NX, j = (o - i) / NX; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (i + a >= i0 && i + a < NX - 2 && j + b >= 2 && j + b < NZ - 2) next.add(o + b * NX + a); } }
    list = next;
  }
  let n = 0, most = 0; for (let o = 0; o < NX * NZ; o++) { const d = Math.abs(H[o] - was[o]); if (d > 0) { n++; if (d > most) most = d; } }
  return { n, most };
}
export function rims352(H, NX, NZ, s, N, wall, T = RIM352) {
  const nx = (NX - 1) / s + 1, nz = (NZ - 1) / s + 1, P = new Int32Array(nx * nz), r = s >> 1;
  let moved = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const gi = i * s, gj = j * s, o = gj * NX + gi, q = j * nx + i, h = H[o];
    P[q] = o;
    if (!wall[o] || !i || !j || i === nx - 1 || j === nz - 1) continue;
    const rx = gi % N ? r : 0, rz = gj % N ? r : 0;
    let lo = h, hi = h;
    for (let b = -rz; b <= rz; b++) for (let a = -rx; a <= rx; a++) { const v = H[o + b * NX + a]; if (v < lo) lo = v; if (v > hi) hi = v; }
    const R = hi - lo;
    if (R < T.relief) continue;
    const up = h - lo > R * 0.5, want = up ? hi - R * T.keep : lo + R * T.keep;
    if (up ? h >= want : h <= want) continue;
    let best = -1, bd = 1e9;
    for (let b = -rz; b <= rz; b++) for (let a = -rx; a <= rx; a++) {
      const c = o + b * NX + a, v = H[c];
      if (up ? v < want : v > want) continue;
      const d = a * a + b * b + 0.3 * Math.abs(up ? hi - v : v - lo) / R;
      if (d < bd) { bd = d; best = c; }
    }
    if (best >= 0) { P[q] = best; moved++; }
  }
  const bad = (a, b, c) => { const ax = a % NX, az = (a - ax) / NX, bx = b % NX, bz = (b - bx) / NX, cx = c % NX, cz = (c - cx) / NX; return (bx - ax) * (cz - az) - (bz - az) * (cx - ax) > 0; };
  for (let pass = 0; pass < 8; pass++) {
    let n = 0;
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = j * nx + i, a = P[q], b = P[q + 1], c = P[q + nx], d = P[q + nx + 1];
      if (!(bad(a, c, d) || bad(a, d, b) || bad(a, c, b) || bad(b, c, d))) continue;
      for (const [k, u, v] of [[q, i, j], [q + 1, i + 1, j], [q + nx, i, j + 1], [q + nx + 1, i + 1, j + 1]]) { const o = v * s * NX + u * s; if (P[k] !== o) { P[k] = o; moved--; n++; } }
    }
    if (!n) break;
  }
  P.moved = moved;
  return P;
}
