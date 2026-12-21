const Q354 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FACE354 = {
  on: !(Q354 && Q354.get('face354') === '0'),
  span: 1.7,
  cut: [3, 0.48],
  tile: 112, near: [46, 78], low: { tile: 78, near: [24, 44], cut: [2, 0.8] },
  far: 262,
  out: 0.16, in: 0.95,
  joint: { cell: 4.4, jit: 0.82, w: 0.52, d: 0.7, off: [-0.34, 0.06], round: [1.7, 0.2], warp: 0.5 },
  bed: { hard: [0.9, 2.5], soft: [0.45, 1.1], out: 0.1, in: 0.27, edge: 0.2, seed: 35401 },
  lump: [0.34, 0.16],
  brink: [0.42, 0.75],
  line: [1.25, 1.95, 0.16],
  amp: [1.5, 5.5],
  ledge: 2.9,
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ih = (a, b, c) => { let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const n3 = (x, y, z, s) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), q = k * 31 + s * 977;
  const a = ih(i, j, q), b = ih(i + 1, j, q), c = ih(i, j + 1, q), d = ih(i + 1, j + 1, q), e = ih(i, j, q + 31), l = ih(i + 1, j, q + 31), m = ih(i, j + 1, q + 31), o = ih(i + 1, j + 1, q + 31);
  const p0 = (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v, p1 = (e + (l - e) * u) * (1 - v) + (m + (o - m) * u) * v;
  return p0 + (p1 - p0) * w;
};
const BEDS = (() => { const B = FACE354.bed, e = [-30], r = (i) => ih(i, 71, B.seed); for (let i = 0; e[e.length - 1] < 90; i++) { const T = i % 2 ? B.soft : B.hard; e.push(e[e.length - 1] + T[0] + (T[1] - T[0]) * r(i)); } return e; })();
const BQ = [0, 0, 0, 0, 0];
function bed354(y) {
  let a = 0, b = BEDS.length - 2; while (a < b) { const m = (a + b + 1) >> 1; if (BEDS[m] <= y) a = m; else b = m - 1; }
  const e = FACE354.bed.edge, lo = y - BEDS[a], hi = BEDS[a + 1] - y, k = Math.min(sstep(-e, e, lo), sstep(-e, e, hi)), hard = a % 2 ? 1 - k : k;
  BQ[0] = hard; BQ[1] = a; BQ[2] = a % 2 ? 1 - sstep(0, 0.7, hi) : 0; BQ[3] = lo; BQ[4] = hi;
  return BQ;
}
const NET = new Map();
function cell354(a, c, J) {
  const k = a * 65536 + c; let v = NET.get(k); if (v) return v;
  const X = (i, j) => i + 0.5 + (ih(i, j, 11) - 0.5) * J.jit, Z = (i, j) => j + 0.5 + (ih(i, j, 12) - 0.5) * J.jit, px = X(a, c), pz = Z(a, c), L = [];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { if (!i && !j) continue; const qx = X(a + i, c + j), qz = Z(a + i, c + j); L.push([qx, qz, Math.hypot(qx - px, qz - pz)]); }
  L.sort((p, q) => p[2] - q[2]); v = { px, pz, L: L.slice(0, 14) }; if (NET.size > 60000) NET.clear(); NET.set(k, v); return v;
}
export function relief354(x, y, z, out, T = FACE354, cot = 0) {
  const J = T.joint, B = T.bed;
  const yy = y + 0.8 * Math.sin(x * 0.023 + 1.3) + 0.7 * Math.sin(z * 0.031 + 0.4) + 0.5 * (n3(x * 0.17, 0, z * 0.17, 3) - 0.5);
  const b = bed354(yy), hard = b[0], id = b[1], under = b[2], lo = b[3], hi = b[4];
  const wx = (x + J.warp * (n3(x * 0.2, y * 0.31, z * 0.2, 5) - 0.5) * 2) / J.cell, wz = (z + J.warp * (n3(x * 0.2, y * 0.31, z * 0.2, 6) - 0.5) * 2) / J.cell;
  const ci = Math.floor(wx), cj = Math.floor(wz);
  let d0 = 1e9, N = null, pi = 0, pj = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = cell354(ci + i, cj + j, J), d = (c.px - wx) * (c.px - wx) + (c.pz - wz) * (c.pz - wz); if (d < d0) { d0 = d; N = c; pi = ci + i; pj = cj + j; } }
  if (d0 > 1.18) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const c = cell354(ci + i, cj + j, J), d = (c.px - wx) * (c.px - wx) + (c.pz - wz) * (c.pz - wz); if (d < d0) { d0 = d; N = c; pi = ci + i; pj = cj + j; } }
  let d1 = 1e9; for (const q of N.L) { const d = (q[0] - wx) * (q[0] - wx) + (q[1] - wz) * (q[1] - wz); if (d < d1) d1 = d; }
  const de = Math.max(0, Math.sqrt(d1) - Math.sqrt(d0)) * 0.5 * J.cell;
  const open = sstep(0.3, 0.46, n3(x * 0.21 + 7.3, y * 0.04, z * 0.21, 17)) * (0.35 + 0.65 * sstep(0.3, 0.6, n3(x * 0.16, y * 0.15, z * 0.16, 7))), cr = 1 - sstep(0, J.w, de), body = 1 - cr;
  const seg = id >> 2, blk = (s) => J.off[0] + (J.off[1] - J.off[0]) * ih(pi * 7 + s, pj, 14), e = B.edge;
  let off = blk(seg); if (!(id & 3) && lo < e) off += (blk(seg - 1) - off) * (1 - sstep(-e, e, lo)); else if ((id & 3) === 3 && hi < e) off += (blk(seg + 1) - off) * (1 - sstep(-e, e, hi));
  const l1 = n3(x * 0.5, y * 0.62, z * 0.5, 8) - 0.5, l2 = n3(x * 1.45, y * 1.7, z * 1.45, 9) - 0.5;
  let d = B.out * hard - B.in * (1 - hard) + off * body - J.d * open * cr + J.round[1] * (sstep(0, J.round[0], de) - 0.6) + T.lump[0] * l1 + T.lump[1] * l2;
  if (T.step && cot > 0) d += T.step[0] * (T.step[2] + (1 - T.step[2]) * sstep(0.28, 0.58, n3(x * 0.07, y * 0.11, z * 0.07, 23))) * cot * (T.step[1] - (id & 1 ? lo / (lo + hi) * (BEDS[Math.min(id + 2, BEDS.length - 1)] - BEDS[id + 1]) : hi));
  d = d > 0 ? T.out * (1 - Math.exp(-d / T.out)) : -T.in * (1 - Math.exp(d / T.in));
  out[0] = d; out[1] = clamp(0.85 * open * cr + 0.5 * under + 0.22 * (1 - hard) - 0.5 * l1, 0, 1); out[2] = hard;
  return out;
}
const V = 29;
export function skin354(H, A, st, ok = () => true, T = FACE354, cut = T.cut, pin = null) {
  const { cx, cz } = A, FC = A.face || null,   MX = A.more || [], VX = V + MX.reduce((n, m) => n + m[1], 0), W = cx + 3, wall = new Uint8Array((cx + 3) * (cz + 3)), at = (i, j) => (j + 2) * W + i + 2;
  let any = 0;
  for (let j = -2; j <= cz; j++) for (let i = -2; i <= cx; i++) {
    const a = H(i, j), b = H(i + 1, j), c = H(i, j + 1), d = H(i + 1, j + 1);
    if (Math.max(a, b, c, d) - Math.min(a, b, c, d) > T.span) { wall[at(i, j)] = 1; if (i >= -1 && j >= -1 && i < cx && j < cz) any++; }
  }
  if (!any && !FC) return null;
  const skip = new Uint8Array((cx - 1) * (cz - 1)), cells = [];
  let walls = 0;
  for (let j = 0; j < cz - 1; j++) for (let i = 0; i < cx - 1; i++) {
    let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) n += wall[at(i + a, j + b)];
    if ((!n && !(FC && Math.max(FC[j * cx + i], FC[j * cx + i + 1], FC[(j + 1) * cx + i], FC[(j + 1) * cx + i + 1]) > 0)) || !ok(i, j)) continue;
    skip[j * (cx - 1) + i] = 1; cells.push(i, j); walls += wall[at(i, j)];
  }
  if (!cells.length) return null;
  const ud = (i, j) => { const h = H(i, j); let u = 0, d = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = H(i + a, j + b) - h; if (q > T.span * 0.8) u = 1; if (q < -T.span * 0.8) d = 2; } return u | d; };
  const narrow = (i, j, me) => { if (me === 3) return true; const h = H(i, j); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && Math.abs(H(i + a, j + b) - h) < T.span * 0.8 && (ud(i + a, j + b) | me) === 3) return true; return false; };
  const node = new Map(), nodeOf = (i, j) => {
    const k = j * cx + i; let v = node.get(k); if (v) return v;
    v = new Float64Array(VX); node.set(k, v); { let o = V; for (const [a, m] of MX) for (let q = 0; q < m; q++) v[o++] = a[k * m + q]; }
    v[0] = A.pos[k * 3]; v[1] = A.pos[k * 3 + 1]; v[2] = A.pos[k * 3 + 2];
    for (let q = 0; q < 3; q++) { v[3 + q] = A.nrm[k * 3 + q]; v[6 + q] = A.sand[k * 3 + q]; }
    for (let q = 0; q < 4; q++) { v[9 + q] = A.land[k * 4 + q]; v[13 + q] = A.r292[k * 4 + q]; }
    v[17] = A.q292[k * 2]; v[18] = A.q292[k * 2 + 1]; if (FC) v[28] = FC[k];
    if (wall[at(i, j)] || wall[at(i - 1, j)] || wall[at(i, j - 1)] || wall[at(i - 1, j - 1)]) {
      const h = H(i, j); let hi = h, lo = h, gx = 0, gz = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = H(i + a, j + b); if (q > hi) hi = q; if (q < lo) lo = q; }
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const w = Math.exp(-(a * a + b * b) * 0.35), q = H(i + a, j + b); gx += w * a * q; gz += w * b * q; }
      const l = Math.hypot(gx, gz), up = hi - h > T.span * 0.8, dn = h - lo > T.span * 0.8;
      if (l > 1e-6) { v[19] = -gx / l; v[20] = -gz / l; }
      const sx = v[17] - v[0], sz = v[18] - v[2], sd = Math.hypot(sx, sz), thin = !T.lean && (up || dn) && narrow(i, j, (up ? 1 : 0) | (dn ? 2 : 0)), sk = (1 - sstep(T.line[0], T.line[1], sd)) * (thin ? 0.4 : 0.86), ln = T.line[2] * ((up ? 1 : 0) - (dn ? 1 : 0));
      if (sd < T.line[1]) { v[24] = sx * sk + v[19] * ln; v[25] = sz * sk + v[20] * ln; }
      if (pin) { const k = Math.max(!i ? +pin[0] : 0, i === cx - 1 ? +pin[1] : 0, !j ? +pin[2] : 0, j === cz - 1 ? +pin[3] : 0); if (k) { if (k > 1 && l > 1e-6) v[27] = 1; v[19] = v[20] = v[24] = v[25] = 0; } }
      v[21] = dn ? (up ? 0.5 : 1) : 0; v[23] = up ? (dn ? 0.5 : 1) : 0; v[22] = Math.max(hi - h, h - lo); if (thin) v[22] = Math.min(v[22], T.ledge); v[26] = v[22];
      if (T.lean) {
        let h2 = h, l2 = h; for (let b = -T.lean; b <= T.lean; b++) for (let a = -T.lean; a <= T.lean; a++) { const q = H(i + a, j + b); if (q > h2) h2 = q; if (q < l2) l2 = q; }
        v[21] = dn && !up ? 1 : 0; v[23] = up && !dn ? 1 : 0; v[26] = h2 - l2;
      }
    }
    return v;
  };
  const sp = st / cut[0], step = [sp, cut[1], sp];
  const lerp = (a, b, ax, c) => {
    if (a[ax] > b[ax]) { const t = a; a = b; b = t; }
    const t = (c - a[ax]) / (b[ax] - a[ax]), o = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t, a[4] + (b[4] - a[4]) * t]; o[ax] = c; return o;
  };
  const split = (P, ax, c, lo, hi) => {
    const E = 1e-7, n = P.length; lo.length = 0; hi.length = 0;
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n], da = a[ax] - c, db = b[ax] - c;
      if (da <= E) lo.push(a); if (da >= -E) hi.push(a);
      if ((da < -E && db > E) || (da > E && db < -E)) { const m = lerp(a, b, ax, c); lo.push(m); hi.push(m); }
    }
  };
  const slice = (list, ax) => {
    const s = step[ax], out = [];
    for (let P of list) {
      let lo = Infinity, hi = -Infinity; for (const v of P) { if (v[ax] < lo) lo = v[ax]; if (v[ax] > hi) hi = v[ax]; }
      for (let k = Math.floor(lo / s + 1e-6) + 1; k * s < hi - 1e-6; k++) { const a = [], b = []; split(P, ax, k * s, a, b); if (a.length > 2) out.push(a); P = b; if (P.length < 3) break; }
      if (P.length > 2) out.push(P);
    }
    return out;
  };
  const pos = [], nrm = [], sand = [], land = [], r292 = [], q292 = [], dis = [], dn = [], idx = [], seen = new Map(), flat = new Map(), R = [0, 0, 0], S = [0, 0, 0], key = (v) => Math.round(v * 1024);
  const kx0 = key(A.pos[0]) - 8192, kz0 = key(A.pos[2]) - 8192, v = new Float64Array(VX), more = MX.map(() => []);
  let A0 = null, A1 = null, A2 = null, lev = false, n = 0;
  const put = (p) => {
    const kx = key(p[0]), ky = key(p[1]), kz = key(p[2]), k = ((kx - kx0) * 131072 + (kz - kz0)) * 131072 + ky + 32768, M = lev ? flat : seen; const was = M.get(k); if (was !== undefined) return was;
    const me = n++; M.set(k, me);
    const w1 = p[3], w2 = p[4], w0 = 1 - w1 - w2; for (let q = 3; q < VX; q++) v[q] = A0[q] * w0 + A1[q] * w1 + A2[q] * w2;
    const x = kx / 1024, y = ky / 1024, z = kz / 1024, g = Math.hypot(v[19], v[20]);
    let ox = 0, oz = 0, on = 0, shade = 0, hard = 0.5, gx = 0, gy = 0, gz = 0;
    if (g > 1e-4) {
      const amp = sstep(T.amp[0], T.amp[1], v[26] / Math.max(g, 0.2)), cot = T.step ? Math.min(T.step[3], Math.max(0, v[4]) / Math.max(Math.hypot(v[3], v[5]), 0.2)) : 0, top = (1 - v[21] / Math.max(g, 0.2)) * v[22] / Math.max(g, 0.2);
      const back = T.brink[0] * (1 - sstep(0, T.brink[1], top)) * Math.min(1, v[21] * 1.5), f = (a, b, c, O) => { relief354(a, b, c, O, T, cot); return O[0] * amp; };
      const d = f(x, y, z, R), e = 0.2, tx = -v[20] / g, tz = v[19] / g; shade = R[1] * amp * Math.min(1, g); hard = R[2];
      const al = (f(x + tx * e, y, z + tz * e, S) - d) / e * g; gx = al * tx; gz = al * tz; gy = (f(x, y + e, z, S) - d) / e * g;
      const m = Math.max(-T.in * 1.2, d - back * (0.6 + 0.8 * n3(x * 0.7, 3, z * 0.7, 21))); ox = v[19] * m; oz = v[20] * m; on = Math.min(1, g);
    }
    if (v[27] > on) on = Math.min(1, v[27]);
    let nx = v[3], ny = v[4], nz = v[5]; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    const t = gx * nx + gy * ny + gz * nz; let ax = nx - (gx - t * nx), ay = ny - (gy - t * ny), az = nz - (gz - t * nz);
    if (T.lean && g > 1e-4) { const ux = gx - t * nx, uy = gy - t * ny, uz = gz - t * nz, s = Math.max(0.2, 1 + (v[19] * ux + v[20] * uz) / g), o = (v[19] * nx + v[20] * nz) / g; ax = nx * s - ux * o; ay = ny * s - uy * o; az = nz * s - uz * o; }
    const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
    pos.push(x, y, z); nrm.push(nx, ny, nz); dis.push(ox + v[24], lev ? Math.min(1, v[28]) : Math.max(on, Math.min(1, v[28])), oz + v[25], 1 - shade); dn.push(ax - nx, ay - ny, az - nz, hard);
    for (let q = 0; q < 3; q++) sand.push(v[6 + q]); for (let q = 0; q < 4; q++) { land.push(v[9 + q]); r292.push(v[13 + q]); } q292.push(v[17], v[18]);
    { let o = V; for (let m = 0; m < MX.length; m++) for (let q = 0; q < MX[m][1]; q++) more[m].push(v[o++]); }
    return me;
  };
  for (let c = 0; c < cells.length; c += 2) {
    const i = cells[c], j = cells[c + 1], a = nodeOf(i, j), b = nodeOf(i + 1, j), e = nodeOf(i, j + 1), d = nodeOf(i + 1, j + 1);
    for (const [p, q, r] of A.ad && A.ad(i, j) ? [[a, e, d], [a, d, b]] : [[a, e, b], [b, e, d]]) {
      A0 = p; A1 = q; A2 = r;
      { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], wx = r[0] - p[0], wy = r[1] - p[1], wz = r[2] - p[2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; lev = Math.abs(ny) > 0.74 * Math.hypot(nx, ny, nz) && !((p[21] || q[21] || r[21]) && (p[23] || q[23] || r[23]));   }
      for (const P of slice(slice(slice([[[p[0], p[1], p[2], 0, 0], [q[0], q[1], q[2], 1, 0], [r[0], r[1], r[2], 0, 1]]], 0), 2), 1)) { const c0 = put(P[0]); let c1 = put(P[1]); for (let k = 2; k < P.length; k++) { const c2 = put(P[k]); if (c0 !== c1 && c1 !== c2 && c0 !== c2) idx.push(c0, c1, c2); c1 = c2; } }
    }
  }
  return { skip, walls, n, idx, pos, nrm, sand, land, r292, q292, dis, dn, more };
}
export const face354Vertex = (low, T = FACE354) => { const [a, b] = low ? T.low.near : T.near; return [
  'attribute vec4 aD354;\nattribute vec4 aN354;\nvarying vec4 vF354;\nvarying vec2 vB354;\nfloat k354 = 0.0;',
  `{ vec3 w354 = (modelMatrix * vec4(position, 1.0)).xyz; k354 = 1.0 - smoothstep(${a.toFixed(1)}, ${b.toFixed(1)}, distance(w354, cameraPosition)); }\nvB354 = objectNormal.xz;\nobjectNormal = normalize(objectNormal + aN354.xyz * k354);`,
  'transformed.xz += aD354.xz * k354; vF354 = vec4((1.0 - aD354.w) * k354, aN354.w, aD354.y, aD354.y * k354);',
]; };
