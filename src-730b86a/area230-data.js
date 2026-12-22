import { AREA227, ravineAt227, ravineFloor227, RAVINE_LEN227, bowlQ227, poolAt227 } from './area227-data.js';
import { A229, ravineFoot229, ravineSide229, ravinePoint229, hash229 } from './area229-data.js';
const Q230 = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export const A230 = {
  on: A229.on && !/[?&]area230=0\b/.test(Q230),
  piece: { h: 6, d: 2, w: 9, med: 0.7 },
  mix: [0.44, 0.34, 0.22],
  ravine: { s: [16.5, 59.5], step: 4.4, lowStep: 6.2, width: 1.55, front: 0.22, inset: 0.45, sink: 0.7, minH: 2.4, sides: [-1, 1], colFrom: 3, colStep: 2.7 },
  rim: { step: 5.2, lowStep: 7.2, width: 1.5, front: 0.25, inset: 0.4, sink: 0.6, minH: 2.4, mouth: 2.2, rise: 0.35 },
  tier: { one: 6.8, over: 1.1, top: 0.15, maxLean: 0.6 },
  jit: { yaw: 0.12, yawLow: 0.035, roll: 0.05, w: 0.18, d: 0.25, along: 0.22 },
  col: { r: 0.32 },
  lod: { near: 46, nearLow: 24, cell: 26, cellLow: 34 },
  groundDark: 0.72,
  push: 1.0,
  bowlC: [AREA227.bowl.c[0], AREA227.bowl.c[1], AREA227.bowl.rx, AREA227.bowl.rz],
};
export function variant230(x, z) {
  const M = A230.mix, h = 0.65 * hash229(Math.round(x / 3), Math.round(z / 3), 31) + 0.35 * hash229(Math.round(x / 11), Math.round(z / 11), 37);
  let a = 0;
  for (let i = 0; i < M.length; i++) { a += M[i]; if (h < a) return i; }
  return M.length - 1;
}
export function profile230(ground, fx, fz, nx, nz, y0) {
  const n = 91, h = new Float32Array(n);
  for (let i = 0; i < n; i++) h[i] = fin(ground(fx + nx * i * 0.1, fz + nz * i * 0.1), y0) - y0;
  return h;
}
export function wallTop230(h) {
  let top = 0;
  for (let i = 0; i < Math.min(h.length, 76); i++) { if (h[i] > top) top = h[i]; else if (h[i] < top - 1.5) break; }
  return top;
}
export function tAt230(h, y) {
  for (let i = 1; i < h.length; i++) if (h[i] >= y) { const a = h[i - 1], b = h[i]; return (i - 1 + clamp((y - a) / Math.max(1e-4, b - a), 0, 1)) * 0.1; }
  return (h.length - 1) * 0.1;
}
function station(ground, fx, fz, nx, nz, y0, tier, C, step, dims, out, colOnly = false) {
  const T = A230.tier, J = A230.jit;
  const h = profile230(ground, fx, fz, nx, nz, y0), top = wallTop230(h);
  if (!(top >= C.minH)) return 0;
  const tiers = top > T.one ? 2 : 1;
  if (tier >= tiers) return 0;
  const k0 = hash229(fx, fz, 41 + tier), k1 = hash229(fx, fz, 43 + tier), k2 = hash229(fx, fz, 47 + tier), k3 = hash229(fx, fz, 53 + tier);
  const a = tier === 0 ? 0 : top / tiers * tier - T.over;
  const b = tier === tiers - 1 ? top + T.top : top / tiers * (tier + 1) + T.over * 0.4;
  const v = variant230(fx, fz), W = fin(dims.w[v], A230.piece.w), sz = 1 + (k3 - 0.5) * 2 * J.d;
  const proud = C.inset + fin(dims.med && dims.med[v], A230.piece.med) * sz;
  const ta = tier === 0 ? C.front : tAt230(h, a) - proud;
  const tb = Math.max(ta, tAt230(h, Math.min(b, top - 0.25)) - proud);
  const lean = Math.min(T.maxLean, Math.atan2(tb - ta, Math.max(0.5, b - a)));
  if (!Number.isFinite(lean)) return 0;
  const yaw = Math.atan2(-nx, -nz) + (k0 - 0.5) * 2 * (tier === 0 ? J.yawLow : J.yaw);
  const roll = (k1 - 0.5) * 2 * J.roll * (tier === 0 ? 0.5 : 1);
  const sink = tier === 0 ? C.sink : 0;
  const len = (b - a + sink) / Math.cos(lean);
  const sy = len / dims.h, sx = step * C.width * (1 + (k2 - 0.5) * 2 * J.w) / W;
  const tO = ta - Math.tan(lean) * sink;
  const p = { x: fx + nx * tO, y: y0 + a - sink, z: fz + nz * tO, yaw, lean, roll, sx, sy, sz, v, tier, top };
  if (![p.x, p.y, p.z, yaw, lean, roll, sx, sy, sz].every(Number.isFinite)) return 0;
  if (!colOnly) out.pieces.push(p);
  if (tier === 0) {
    const r = A230.col.r, half = step * 0.5 + 0.35, cx = fx + nx * (C.front + r), cz = fz + nz * (C.front + r);
    out.cols.push([cx - ax(nx, nz) * half, cz - az(nx, nz) * half, cx + ax(nx, nz) * half, cz + az(nx, nz) * half, r]);
  }
  return 1;
}
const ax = (nx, nz) => -nz, az = (nx, nz) => nx;
const RO = { x: 0, z: 0 }, RP = { x: 0, z: 0, tx: 0, tz: 1 };
export function ravinePieces230(ground, low = false, dims = { h: A230.piece.h, d: A230.piece.d, w: [] }) {
  const out = { pieces: [], cols: [] };
  if (!A230.on) return out;
  const R = A230.ravine, step = low ? R.lowStep : R.step;
  for (const side of R.sides) for (let tier = 0; tier < 2; tier++) {
    for (let s = (tier ? R.s[0] + step * 0.5 : R.colFrom); s <= R.s[1]; s += (s < R.s[0] ? R.colStep : step)) {
      const ss = clamp(s + (s < R.s[0] ? 0 : (hash229(s, side, 61 + tier) - 0.5) * 2 * A230.jit.along * step), 0, RAVINE_LEN227);
      const foot = ravineFoot229(ss, side);
      ravineSide229(ss, side, foot, RO);
      ravinePoint229(ss, RP);
      let nx = RO.x - RP.x, nz = RO.z - RP.z;
      const nl = Math.hypot(nx, nz);
      if (!(nl > 1e-3)) continue;
      nx /= nl; nz /= nl;
      station(ground, RO.x, RO.z, nx, nz, ravineFloor227(ss), tier, R, s < R.s[0] ? R.colStep : step, dims, out, s < R.s[0]);
    }
  }
  return out;
}
export function rimFoot230(ground, th) {
  const B = AREA227.bowl, c = Math.cos(th), s = Math.sin(th);
  const at = (q) => [B.c[0] + c * B.rx * q, B.c[1] + s * B.rz * q];
  const [x0, z0] = at(0.92);
  const y0 = fin(ground(x0, z0), B.floor);
  for (let q = 0.92; q < 1.3; q += 0.005) {
    const [x, z] = at(q);
    if (fin(ground(x, z), y0) - y0 > A230.rim.rise) {
      let nx = (x - B.c[0]) / (B.rx * B.rx), nz = (z - B.c[1]) / (B.rz * B.rz);
      const l = Math.hypot(nx, nz);
      nx /= l; nz /= l;
      return { x, z, nx, nz, y0, q };
    }
  }
  return null;
}
export function rimPieces230(ground, low = false, dims = { h: A230.piece.h, d: A230.piece.d, w: [] }) {
  const out = { pieces: [], cols: [] };
  if (!A230.on) return out;
  const R = A230.rim, B = AREA227.bowl, step = low ? R.lowStep : R.step;
  const perRad = (th) => Math.hypot(B.rx * Math.sin(th), B.rz * Math.cos(th)) * 1.05;
  for (let tier = 0; tier < 2; tier++) {
    let th = tier ? (step * 0.5) / perRad(0) : 0;
    while (th < Math.PI * 2 - 1e-3) {
      const j = (hash229(th, tier, 67) - 0.5) * 2 * A230.jit.along * step / perRad(th);
      const F = rimFoot230(ground, th + j);
      th += step / perRad(th);
      if (!F) continue;
      if (ravineAt227(F.x, F.z).d < AREA227.ravine.hw + AREA227.ravine.run + R.mouth) continue;
      if (poolAt227(F.x, F.z)) continue;
      station(ground, F.x, F.z, F.nx, F.nz, F.y0, tier, R, step, dims, out);
    }
  }
  return out;
}
export function colDist230(cols, x, z) {
  let best = 1e9;
  for (const c of cols) {
    const ex = c[2] - c[0], ez = c[3] - c[1], t = clamp(((x - c[0]) * ex + (z - c[1]) * ez) / Math.max(1e-9, ex * ex + ez * ez), 0, 1);
    best = Math.min(best, Math.hypot(x - c[0] - ex * t, z - c[1] - ez * t) - c[4]);
  }
  return best;
}
export const bowlQ230 = bowlQ227;
