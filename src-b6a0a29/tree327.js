import { TREE295, trunkAt295, treeSeat295 } from './tree295-data.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite, RAD = Math.PI / 180;
export const TREE327 = {
  on: TREE295.on && !/[?&]tree327=0\b/.test(Q),
  kinds: { Pine: [2.4, 2.2, 0.22], Broadleaf: [2.7, 1.9, 0.48], Birch: [1.6, 3, 0.14], Beech: [6.5, 9, 0.3], DeadSnag: [1.2, 6, 0.25],
    Oak249: [3, 5, 1], Pine249: [2.5, 6, 0.6], Dead249: [2, 5, 0.5] },
  limb: { oak: 'Oak249', pine: 'Pine249', dead: 'Dead249' },
  lead: { v: 1.6, k: 3.5, tol: 0.5, on: 0.36 },
  up: { press: 0.22, cos: 0.5, trunk: 0.75, jump: 0.1, reach: 1.6 },
  down: { cos: -0.75, reach: 1.75, T: 0.85, turn: 0.22 },
  step: 0.42,
  over: 0.34,
  far: 3.4,
  n: { ways: 0, ups: 0, downs: 0 },
  great: {
    Oak249: {
      seat: [1.05, 4.39, -0.1, 0.4], clear: 1.7, over: [-0.35, 0.1, 0.75],
      o: [[0.5, 0.02, -0.07, 1.6], [1, -0.01, -0.03, 1.27], [1.5, -0.05, 0.01, 1.06], [2, -0.06, 0.04, 0.99], [2.5, -0.05, 0.08, 0.95], [3, -0.03, 0.06, 0.96], [3.5, -0.03, 0.06, 1.05], [4, -0.03, 0.06, 1], [4.5, -0.03, 0.06, 0.85], [5.5, -0.2, 0.1, 0.8]],
      ways: [[-45, 1.05, 4.39, -0.1, 0.4, 0], [78, 0.85, 4.49, 0.8, 0.3, 0]],
      stand: [[1.05, 4.39, -0.05, 0.4, 0], [0.85, 4.49, 0.75, 0.3, 0], [1.3, 4.45, 0.7, 0.35, 0], [1.45, 4.35, 0.15, 0.42, 0], [1.8, 4.37, 0.6, 0.4, 0], [1.9, 4.36, 0.2, 0.42, 0], [2.25, 4.28, 0.4, 0.42, 0], [2.6, 4.26, 0.35, 0.4, 0], [2.95, 4.26, 0.25, 0.38, 0], [3.25, 4.27, 0.25, 0.4, 0]],
    },
    Pine249: {
      seat: [0.8, 5.01, 0.2, 0.24], clear: 2.4, over: [0.08, 0.2, 0.32],
      o: [[0.5, 0.1, -0.02, 1.1], [1, 0.02, 0.02, 0.8], [1.5, 0, 0.04, 0.7], [2, -0.06, 0.09, 0.65], [2.5, -0.11, 0.17, 0.6], [3, -0.15, 0.21, 0.55], [3.5, -0.12, 0.17, 0.49], [4, -0.08, 0.19, 0.46], [4.5, 0.08, 0.2, 0.46], [5.5, 0.07, 0.2, 0.32]],
      ways: [[-55, 0.8, 5.01, 0.15, 0.24, 0], [58, 0.78, 5.01, 0.28, 0.24, 0]],
      stand: [[0.8, 5.01, 0.2, 0.26, 0], [1.05, 4.98, 0.22, 0.24, 0], [1.25, 4.91, 0.25, 0.18, 0]],
    },
    Dead249: {
      seat: [1.05, 4.21, -0.15, 0.3], clear: 1.9, over: [0.38, -0.36, 0.26],
      o: [[0.5, 0.03, -0.02, 0.6], [1, 0.09, -0.03, 0.47], [1.5, 0.19, -0.05, 0.46], [2, 0.28, -0.11, 0.44], [2.5, 0.39, -0.16, 0.45], [3, 0.51, -0.2, 0.45], [3.5, 0.62, -0.24, 0.46], [4.2, 0.66, -0.26, 0.5]],
      ways: [[58, 1.1, 4.18, -0.02, 0.28, 0], [-70, 1, 4.28, -0.42, 0.24, 0]],
      stand: [[0.95, 4.22, -0.12, 0.3, 0], [1, 4.28, -0.42, 0.25, 0], [1.25, 4.21, -0.15, 0.3, 0], [1.35, 4.28, -0.42, 0.26, 0]],
    },
    AncientTree: {
      seat: [1.85, 6.02, -0.92, 0.2], clear: 2.9, over: [0.3, -0.35, 0.8],
      o: [[0.5, 0.05, -0.17, 2.4], [1, 0.11, -0.13, 2.14], [1.5, 0.18, -0.19, 1.98], [2, 0.24, -0.31, 1.8], [2.5, 0.28, -0.36, 1.66], [3, 0.31, -0.39, 1.54], [3.5, 0.3, -0.36, 1.46], [4, 0.3, -0.35, 1.38], [4.5, 0.3, -0.35, 1.32], [5.75, 0.3, -0.35, 1.3], [6.25, 0.3, -0.35, 1.22], [6.75, 0.3, -0.35, 1.1], [7.25, 0.3, -0.35, 1], [7.75, 0.3, -0.35, 0.9], [8.25, 0.3, -0.35, 0.72], [9.25, 0.3, -0.35, 0.66]],
      ways: [[-42, 1.85, 6.02, -0.92, 0.2, 0]],
      stand: [[1.7, 5.98, -0.85, 0.22, 0], [1.95, 6.04, -0.9, 0.2, 0], [2.2, 6.12, -0.92, 0.2, 0], [2.45, 6.2, -0.92, 0.18, 0], [2.65, 6.28, -0.88, 0.2, 0], [2.85, 6.38, -0.92, 0.2, 0],
        [1.5, 7.8, -0.2, 0.3, 1], [1.75, 7.83, -0.25, 0.3, 1], [2, 7.86, -0.3, 0.26, 1], [2.25, 7.75, -0.4, 0.2, 1], [2.5, 7.68, -0.42, 0.2, 1], [2.75, 7.75, -0.44, 0.2, 1], [3, 7.88, -0.4, 0.2, 1], [3.2, 7.92, -0.4, 0.16, 1],
        [2.1, 9.34, 0.65, 0.28, 2], [2.05, 9.36, 0.85, 0.24, 2], [2.25, 9.36, 0.5, 0.2, 2]],
      steps: [[0, 1, 1.85, 7.84, -0.26, 1.9, 6.03, -0.95], [1, 2, 2.1, 9.34, 0.62, 1.75, 7.83, -0.1]],
    },
  },
};
if (TREE327.on) for (const k in TREE327.great) { const G = TREE327.great[k]; if (!TREE295.sp[k]) TREE295.sp[k] = { top: G.seat[1] - 1.7, seat: G.seat, o: G.o }; }
export function treeRec327(sp, x, y, z, yaw, sc, sy, cr, trunk = [], leaves = []) {
  const K = TREE327.on ? TREE327.kinds[sp] : null;
  if (!K || !TREE295.sp[sp] || !(sc > 0) || !(sy > 0) || !(cr > 0) || !Number.isFinite(x + y + z + yaw)) return null;
  const c = Math.cos(yaw) * sc, s = Math.sin(yaw) * sc;
  const t = {
    x, z, y, r: K[0] * sc, bottom: K[1] * sc * sy, leaves, trunk, trunkR: K[2] * sc, cr, hidden: false, trunkHidden: false, trunkFaded: false, solid: false, sp,
    e: [c, 0, -s, 0, 0, sc * sy, 0, 0, s, 0, c, 0, x, y, z, 1],
    col: null,
  };
  const q = treeSeat295(t);
  if (q) t.fork5 = q.y;
  return t;
}
export function perch327(t) {
  if (!t) return null;
  if (t.p327 !== undefined) return t.p327;
  const S = TREE327.on ? TREE327.great[t.sp] : null, e = t.e;
  if (!S || !e) return (t.p327 = null);
  const k = Math.sqrt(e[0] * e[0] + e[1] * e[1] + e[2] * e[2]);
  const X = (x, y, z) => e[0] * x + e[4] * y + e[8] * z + e[12], Y = (x, y, z) => e[1] * x + e[5] * y + e[9] * z + e[13], Z = (x, y, z) => e[2] * x + e[6] * y + e[10] * z + e[14];
  const G = { c: t.col || null, t, ways: [], stand: [], steps: [], over: { x: X(S.over[0], S.seat[1], S.over[1]), z: Z(S.over[0], S.seat[1], S.over[1]), r: S.over[2] * k }, clear: Y(0, S.clear, 0), low: Infinity };
  for (const [a, x, y, z, r, g] of S.ways) {
    const c = Math.cos(a * RAD), s = Math.sin(a * RAD), nx = e[0] * c + e[8] * s, nz = e[2] * c + e[10] * s, l = Math.hypot(nx, nz) || 1;
    G.ways.push({ nx: nx / l, nz: nz / l, x: X(x, y, z), y: Y(x, y, z), z: Z(x, y, z), r: r * k, g });
  }
  for (const [x, y, z, r, g] of S.stand) G.stand.push({ x: X(x, y, z), z: Z(x, y, z), r: r * k, top: Y(x, y, z), g, c: G.c, g7: G });
  if (t.more) for (const p of t.more) G.stand.push({ x: p.x, z: p.z, r: p.r, top: p.top, g: 0, c: G.c, g7: G });
  if (S.steps) for (const [from, to, x, y, z, bx, by, bz] of S.steps) G.steps.push({ from, to, x: X(x, y, z), y: Y(x, y, z), z: Z(x, y, z), bx: X(bx, by, bz), by: Y(bx, by, bz), bz: Z(bx, by, bz) });
  for (const q of G.stand) if (q.top < G.low) G.low = q.top;
  return (t.p327 = fin(G.low + G.over.x + G.over.z) ? G : null);
}
export function way327(G, nx, nz, out) {
  let b = null, bo = Infinity;
  for (let i = 0; i < G.ways.length; i++) {
    const w = G.ways[i], o = Math.atan2(nx * w.nz - nz * w.nx, nx * w.nx + nz * w.nz);
    if (Math.abs(o) < Math.abs(bo)) { bo = o; b = w; }
  }
  out[0] = b ? bo : 0;
  return b;
}
export function lead327(off, R, dt, k = 1, L = TREE327.lead) {
  if (!fin(off) || !(R > 0) || !(dt > 0)) return 0;
  const d = Math.abs(off) * R;
  return -Math.sign(off) * Math.min(d, Math.min(L.v * k, d * L.k) * dt);
}
export function edge327(S, over, px, y, pz, x, z, out) {
  let bd = Infinity;
  out[0] = px; out[1] = pz;
  for (let i = 0; i < S.length; i++) {
    const s = S[i];
    if (!(Math.abs(s.top - y) <= TREE327.step)) continue;
    const dx = x - s.x, dz = z - s.z, d = Math.hypot(dx, dz);
    if (d <= s.r) return 0;
    if (d - s.r < bd) { bd = d - s.r; out[0] = s.x + dx / d * s.r; out[1] = s.z + dz / d * s.r; }
  }
  if (over) {
    const sx = x - px, sz = z - pz, l = Math.hypot(sx, sz) || 1, qx = px + sx / l * 0.5, qz = pz + sz / l * 0.5;
    const d1 = Math.hypot(qx - over.x, qz - over.z);
    if (d1 < over.r + TREE327.over && d1 < Math.hypot(px - over.x, pz - over.z)) return 2;
  }
  return 1;
}
export function up327(G, g, x, z, wx, wz, jump, U = TREE327.up) {
  const l = Math.hypot(wx, wz);
  if (!jump && !(l > 1e-3)) return null;
  for (let i = 0; i < G.steps.length; i++) {
    const s = G.steps[i];
    if (s.from !== g) continue;
    const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz);
    if (!(d <= U.reach)) continue;
    if (!(l > 1e-3)) return s;
    const c = d > 1e-3 ? (dx * wx + dz * wz) / (d * l) : 1, ox = G.over.x - x, oz = G.over.z - z, ol = Math.hypot(ox, oz) || 1, co = (ox * wx + oz * wz) / (ol * l);
    if (c > (jump ? U.jump : U.cos) || co > U.trunk) return s;
  }
  return null;
}
const O7 = { ok: false, x: 0, z: 0, r: 0, y: 0 };
export function hang327(t, w, y, out) {
  if (!trunkAt295(t, y + TREE295.hold.chest, O7).ok) return false;
  const R = O7.r + TREE295.hold.standoff;
  out[0] = O7.x + w.nx * R; out[1] = O7.z + w.nz * R;
  return true;
}
const H7 = [0, 0];
export function down327(G, g, x, z, dx, dz, y1, out, D = TREE327.down) {
  const l = Math.hypot(dx, dz);
  out.way = out.step = null;
  if (!(l > 1e-6)) return false;
  for (const w of G.ways) {
    if (w.g !== g || !hang327(G.t, w, w.y - y1, H7)) continue;
    const ex = H7[0] - x, ez = H7[1] - z, d = Math.hypot(ex, ez);
    if (d <= D.reach && (ex * dx + ez * dz) / (d * l || 1) > D.cos) { out.way = w; out.x = H7[0]; out.z = H7[1]; out.y = w.y - y1; return true; }
  }
  for (const s of G.steps) {
    if (s.to !== g) continue;
    const ex = s.bx - x, ez = s.bz - z, d = Math.hypot(ex, ez);
    if (d <= D.reach && (ex * dx + ez * dz) / (d * l || 1) > D.cos) { out.step = s; out.x = s.bx; out.z = s.bz; out.y = s.by; return true; }
  }
  return false;
}
