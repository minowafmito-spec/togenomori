import { RAVINE_LEN227, ravineFloor227 } from './area227-data.js';
import { A230, profile230, wallTop230, tAt230 } from './area230-data.js';
import { ravineFoot229, ravineSide229, ravinePoint229, hash229 } from './area229-data.js';
import { valleyWaterLevel } from './valley-data.js';
import { YUNO250 } from './yuno250.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const GORGE251 = {
  on: !/[?&]gorge251=0\b/.test(Q),
  glb: false, yuno: false,
  file: 'assets/models/gorge251.glb',
  mods: [
    { name: 'Wall251', src: 'gorge', w: 13.3, h: 14.0, d: 5.0, med: 0.97, lean: 1, mirror: 2 },
    { name: 'Wall250A', src: 'yuno', w: 12.69, h: 12.0, d: 5.0, med: 1.35, lean: 1, mirror: 0 },
    { name: 'Wall250C', src: 'yuno', w: 10.2, h: 13.0, d: 5.4, med: 1.67, lean: 0.8, mirror: 1 },
    { name: 'Base251', src: 'gorge', w: 12.38, h: 5.0, d: 4.2, med: 0.75, lean: 0, mirror: 2 },
    { name: 'Scree251', src: 'gorge', w: 11.96, h: 4.0, d: 7.0, med: 2.2, lean: 0, mirror: 0 },
  ],
  tint: {
    ravine: [[0.7, 0.67, 0.62], [0.5, 0.49, 0.47], [0.52, 0.5, 0.48], [0.7, 0.67, 0.62], [0.7, 0.67, 0.62]],
    river: [[0.9, 0.8, 0.68], [0.68, 0.58, 0.46], [0.7, 0.6, 0.48], [0.82, 0.74, 0.64], [0.82, 0.75, 0.65]],
  },
  hue: { ravine: 0, river: 0.6 },
  fit: { front: 0.25, proud: 0.45, back: 1.3, narrow: 0.74, rise: 0.35 },
  lean: { lo: 0.15, hi: 0.9, k: 0.7, min: 0.04, max: 0.33 },
  jit: { w: 0.1, d: 0.12, yaw: 0.07, roll: 0.03 },
  sy: [0.6, 1.32],
  ravine: { s: [48.5, 64], cut: 43.5, sides: [-1, 1], sx: 0.74, cover: 0.62, sink: 0.9, over: 0.4, minH: 3.2, mix: [0.3, 0.38, 0.32], wet: 0.75,
    corners: [[7.4, 340.6, 0.05, -1, 0, 0.7]] },
  river: {
    line: [[-60.7, 122], [-58, 126], [-48, 141], [-30, 150], [-17, 155]],
    span: { '-1': [1.5, 58], '1': [2.5, 27] },
    sx: 0.9, cover: 0.6, sink: 1.9, over: 0.4, minH: 5, mix: [0.5, 0.25, 0.25], wet: 1, level: -3.2,
    end: { at: [-59.6, 124.2], dir: [-0.61, -0.79] },
    base: { every: 3, out: 0.2, up: 3.4, sink: 1.5, sx: 0.8, back: 1.0 },
    scree: { out: 0.4, sy: 1.5, sx: 1.0, sink: 0.9 },
    push: 3.0,
  },
  tops: [[-53.4, 118.2, 3.2]], topReach: 7, topUnder: 0.35,
  n: { ravine: { added: 0, hidden: 0 }, river: { added: 0, hidden: 0, base: 0, scree: 0 }, drawsAdded: 0, drawsRemoved: 0, tris: 0, low: false, pushed: 0, ms: 0 },
};
export const ravineOn251 = () => GORGE251.on && GORGE251.glb && A230.on && YUNO250.on && YUNO250.glb;
export function variant251(i, prev, mix, need = 0, seed = 0) {
  const M = GORGE251.mods, okH = (v) => M[v].h * GORGE251.sy[1] >= need;
  const h = hash229(i * 3.7 + 1.3 + seed, i * 1.9 + 7.1, 251);
  let a = 0, v = mix.length - 1;
  for (let k = 0; k < mix.length; k++) { a += mix[k]; if (h < a) { v = k; break; } }
  for (let k = 0; k < mix.length && (v === prev || !okH(v) || !(mix[v] > 0)); k++) v = (v + 1) % mix.length;
  if (!okH(v)) v = 0;
  return GORGE251.yuno ? v : 0;
}
export function footT251(ground, cx, cz, nx, nz, y0, rise = GORGE251.fit.rise, from = -2.5, to = 3.5) {
  for (let t = from; t <= to + 1e-9; t += 0.1) { const g = ground(cx + nx * t, cz + nz * t); if (fin(g) && g - y0 > rise) return t; }
  return to;
}
export function capAt251(ground, x, z, y0, hw) {
  let cap = Infinity;
  for (const [kx, kz, kr] of GORGE251.tops) {
    if (Math.hypot(x - kx, z - kz) > hw + kr + GORGE251.topReach) continue;
    const c = ground(kx, kz) - y0 - GORGE251.topUnder;
    if (fin(c)) cap = Math.min(cap, c);
  }
  return cap;
}
export function wallAt251(ground, F, v, o) {
  const G = GORGE251, m = G.mods[v], L = G.lean, J = G.jit, T = G.fit;
  if (!m || !ground || ![F.x, F.z, F.nx, F.nz, F.y0].every(fin)) return null;
  const h = profile230(ground, F.x, F.z, F.nx, F.nz, F.y0), top0 = wallTop230(h);
  if (!(top0 >= o.minH)) return null;
  const k0 = hash229(F.x, F.z, 311), k1 = hash229(F.x, F.z, 313), k2 = hash229(F.x, F.z, 317), k3 = hash229(F.x, F.z, 331), k5 = hash229(F.x, F.z, 337);
  const ax = -F.nz, az = F.nx, front = fin(o.front) ? o.front : T.front;
  let sx = o.sx * (1 + (k1 - 0.5) * 2 * J.w), t0 = front, ok = false;
  for (let pass = 0; pass < 2 && !ok; pass++) {
    const hw = m.w * sx * 0.5;
    let deep = -1e9;
    for (let u = -1; u <= 1; u += 0.25) deep = Math.max(deep, footT251(ground, F.x + ax * hw * u, F.z + az * hw * u, F.nx, F.nz, F.y0));
    t0 = Math.max(front, deep - T.proud);
    if (t0 <= front + T.back) ok = true; else sx *= T.narrow;
  }
  if (!ok) return null;
  let top = top0, over = o.over;
  const cap = capAt251(ground, F.x, F.z, F.y0, m.w * sx * 0.5);
  if (cap < top + over) { top = Math.min(top, cap); over = 0; }
  if (!(top >= o.minH * 0.6)) return null;
  const run = tAt230(h, top * L.hi) - tAt230(h, top * L.lo), wallLean = Math.atan2(Math.max(0, run), Math.max(0.5, top * (L.hi - L.lo)));
  const lean = clamp(wallLean * L.k * m.lean, L.min, L.max);
  const sy = clamp((top + over + o.sink) / Math.cos(lean) / m.h, G.sy[0], G.sy[1]);
  const tO = t0 - Math.tan(lean) * o.sink;
  const p = {
    x: F.x + F.nx * tO, y: F.y0 - o.sink, z: F.z + F.nz * tO,
    yaw: Math.atan2(-F.nx, -F.nz) + (k0 - 0.5) * 2 * J.yaw, lean, roll: (k2 - 0.5) * 2 * J.roll,
    sx, sy, sz: 1 + (k3 - 0.5) * 2 * J.d, v, mirror: m.mirror === 1 || (m.mirror === 2 && k5 < 0.5),
    top: F.y0 + top, y0: F.y0, wet: o.wet, tone: 0.9 + 0.2 * hash229(F.x, F.z, 293), region: o.region,
    hw: m.w * sx * 0.5, fx: F.x, fz: F.z, nx: F.nx, nz: F.nz, t0,
  };
  return [p.x, p.y, p.z, p.yaw, p.lean, p.roll, p.sx, p.sy, p.sz, p.top, p.tone].every(fin) ? p : null;
}
const RO = { x: 0, z: 0 }, RP = { x: 0, z: 0, tx: 0, tz: 1 };
export function ravineFoot251(s, side) {
  const ss = clamp(s, 0, RAVINE_LEN227);
  ravineSide229(ss, side, ravineFoot229(ss, side), RO);
  ravinePoint229(ss, RP);
  let nx = RO.x - RP.x, nz = RO.z - RP.z;
  const l = Math.hypot(nx, nz);
  if (!(l > 1e-3)) return null;
  return { x: RO.x, z: RO.z, nx: nx / l, nz: nz / l, y0: ravineFloor227(ss), s: ss };
}
export function ravineModules251(ground) {
  const out = [];
  if (!GORGE251.on || !ground) return out;
  const R = GORGE251.ravine, M = GORGE251.mods;
  for (const side of R.sides) {
    let s = R.s[0], prev = -1, n = 0, guard = 0;
    while (s <= R.s[1] && guard++ < 400) {
      const F = ravineFoot251(s, side);
      const v = variant251(n, prev, R.mix, 0, side * 5);
      const p = F ? wallAt251(ground, F, v, { sx: R.sx, sink: R.sink, over: R.over, minH: R.minH, wet: R.wet, region: 'ravine' }) : null;
      if (!p) { s += 1; continue; }
      p.side = side; p.s = s;
      out.push(p); prev = v; n++;
      s += Math.max(2.5, M[v].w * p.sx * R.cover);
    }
  }
  for (const [cx, cz, dx, dz, v, sx] of R.corners) {
    const l = Math.hypot(dx, dz), nx = dx / l, nz = dz / l, y0 = ground(cx, cz);
    if (!fin(y0)) continue;
    const t = footT251(ground, cx, cz, nx, nz, y0, 0.75, 0, 9);
    if (!(t < 9)) continue;
    const p = wallAt251(ground, { x: cx + nx * t, z: cz + nz * t, nx, nz, y0 }, GORGE251.yuno ? v : 0, { sx, sink: R.sink, over: R.over, minH: R.minH, wet: R.wet * 0.5, region: 'ravine' });
    if (p) { p.side = 0; p.s = -1; out.push(p); }
  }
  return out;
}
export function ravineS251(x, z) {
  let best = 0, bd = 1e9;
  for (let s = 0; s <= RAVINE_LEN227; s += 0.5) { ravinePoint229(s, RP); const d = (RP.x - x) * (RP.x - x) + (RP.z - z) * (RP.z - z); if (d < bd) { bd = d; best = s; } }
  return best;
}
export function ravineDrawn251(p) { return !ravineOn251() || ravineS251(p.x, p.z) < GORGE251.ravine.cut; }
export function bankFeet251(ground, side) {
  const L = GORGE251.river.line, pts = [];
  let acc = 0;
  for (let i = 0; i < L.length - 1; i++) {
    const dx = L[i + 1][0] - L[i][0], dz = L[i + 1][1] - L[i][1], len = Math.hypot(dx, dz), tx = dx / len, tz = dz / len, nx = -tz * side, nz = tx * side;
    for (let s = 0; s < len; s += 0.5) {
      const cx = L[i][0] + tx * s, cz = L[i][1] + tz * s;
      for (let t = 0; t < 14; t += 0.25) {
        const y = ground(cx + nx * t, cz + nz * t), y2 = ground(cx + nx * (t + 0.75), cz + nz * (t + 0.75));
        if (fin(y) && fin(y2) && y2 - y > 0.75) { pts.push({ x: cx + nx * t, z: cz + nz * t, s: acc + s, nx, nz }); break; }
      }
    }
    acc += len;
  }
  return pts;
}
function wallNormal(ground, x, z, nx, nz) {
  const qx = x + nx * 1.4, qz = z + nz * 1.4, e = 1.5;
  const gx = ground(qx + e, qz) - ground(qx - e, qz), gz = ground(qx, qz + e) - ground(qx, qz - e), gl = Math.hypot(gx, gz);
  if (!(gl > 1e-3) || !fin(gl)) return [nx, nz];
  const d = (gx * nx + gz * nz) / gl;
  return d > 0.64 ? [gx / gl, gz / gl] : [nx, nz];
}
export function riverModules251(ground) {
  const out = { walls: [], bases: [], scree: [] };
  if (!GORGE251.on || !ground) return out;
  const R = GORGE251.river, M = GORGE251.mods, B = R.base;
  const O = (z) => ({ sx: R.sx, sink: R.sink, over: R.over, minH: R.minH, wet: R.wet, region: 'river' });
  for (const side of [-1, 1]) {
    const feet = bankFeet251(ground, side), span = R.span[String(side)];
    let prev = -1, n = 0, last = null, need = 0, seam = 0;
    for (const f of feet) {
      if (f.s < span[0] || f.s > span[1]) continue;
      if (last && Math.hypot(f.x - last.fx, f.z - last.fz) < need) continue;
      const [nx, nz] = wallNormal(ground, f.x, f.z, f.nx, f.nz), y0 = valleyWaterLevel(f.z);
      const F = { x: f.x, z: f.z, nx, nz, y0 };
      const hgt = Math.min(wallTop230(profile230(ground, F.x, F.z, nx, nz, y0)), capAt251(ground, F.x, F.z, y0, 6.5));
      const v = variant251(n, prev, R.mix, hgt + R.over + R.sink, side * 9);
      const p = wallAt251(ground, F, v, O(f.z));
      if (!p) continue;
      p.side = side; p.s = f.s;
      if (last && seam++ % B.every === 0) {
        const mx = (F.x + last.fx) / 2, mz = (F.z + last.fz) / 2, bnx = (nx + last.nx) / 2, bnz = (nz + last.nz) / 2, bl = Math.hypot(bnx, bnz) || 1;
        const b = baseAt251(ground, { x: mx, z: mz, nx: bnx / bl, nz: bnz / bl, y0: valleyWaterLevel(mz) }, 'river');
        if (b) out.bases.push(b);
      }
      out.walls.push(p); prev = v; n++; last = p;
      need = Math.max(3, (M[v].w * p.sx) * R.cover);
    }
  }
  const E = R.end, y0 = valleyWaterLevel(E.at[1]);
  const te = footT251(ground, E.at[0], E.at[1], E.dir[0], E.dir[1], y0, 1.2, 0, 12);
  const Fe = { x: E.at[0] + E.dir[0] * te, z: E.at[1] + E.dir[1] * te, nx: E.dir[0], nz: E.dir[1], y0 };
  const pe = wallAt251(ground, Fe, 0, { ...O(Fe.z), sx: 1.0 });
  if (pe) { pe.side = 0; pe.s = -1; out.walls.push(pe); }
  const S = R.scree, ms = M[4];
  const ps = { x: Fe.x - E.dir[0] * S.out, y: y0 - S.sink, z: Fe.z - E.dir[1] * S.out, yaw: Math.atan2(-E.dir[0], -E.dir[1]), lean: 0, roll: 0, sx: S.sx, sy: S.sy, sz: 1, v: 4, mirror: false,
    top: y0 + ms.h * S.sy, y0, wet: 1, tone: 1, region: 'river', hw: ms.w * S.sx * 0.5, fx: Fe.x, fz: Fe.z, nx: E.dir[0], nz: E.dir[1], t0: -S.out };
  if ([ps.x, ps.y, ps.z, ps.yaw].every(fin)) out.scree.push(ps);
  return out;
}
function baseAt251(ground, F, region) {
  const B = GORGE251.river.base, m = GORGE251.mods[3], T = GORGE251.fit;
  const k0 = hash229(F.x, F.z, 347), k1 = hash229(F.x, F.z, 349), k5 = hash229(F.x, F.z, 353);
  const sy = (B.up + B.sink) / m.h * (0.9 + 0.2 * k1), sx = B.sx * (0.92 + 0.16 * k0), hw = m.w * sx * 0.5, ax = -F.nz, az = F.nx;
  let deep = -1e9, nearest = 1e9;
  for (let u = -1; u <= 1; u += 0.25) { const t = footT251(ground, F.x + ax * hw * u, F.z + az * hw * u, F.nx, F.nz, F.y0, T.rise, -4, 4); deep = Math.max(deep, t); nearest = Math.min(nearest, t); }
  const t0 = Math.max(nearest - B.out, deep - T.proud);
  if (!(t0 <= nearest + B.back)) return null;
  const p = { x: F.x + F.nx * t0, y: F.y0 - B.sink, z: F.z + F.nz * t0, yaw: Math.atan2(-F.nx, -F.nz) + (k0 - 0.5) * 0.1, lean: 0.03, roll: 0, sx, sy, sz: 1, v: 3, mirror: k5 < 0.5,
    top: F.y0 - B.sink + m.h * sy, y0: F.y0, wet: 1, tone: 0.92 + 0.16 * k1, region, hw, fx: F.x, fz: F.z, nx: F.nx, nz: F.nz, t0 };
  return [p.x, p.y, p.z, p.yaw, p.sx, p.sy].every(fin) ? p : null;
}
export function pushZones251(ground) {
  if (!GORGE251.on || !ground) return [];
  return riverModules251(ground).walls.map((p) => [p.fx, p.fz, -p.nz, p.nx, p.hw]);
}
export function proud251(ground, p) {
  let worst = -1e9;
  const ax = -p.nz, az = p.nx;
  for (let u = -1; u <= 1; u += 0.25) worst = Math.max(worst, footT251(ground, p.fx + ax * p.hw * u, p.fz + az * p.hw * u, p.nx, p.nz, p.y0) - p.t0);
  return worst;
}
export function readout251() {
  const n = GORGE251.n;
  return { on: GORGE251.on, glb: GORGE251.glb, yuno: GORGE251.yuno, ravineOn: ravineOn251(), ravine: { ...n.ravine }, river: { ...n.river },
    drawsAdded: n.drawsAdded, drawsRemoved: n.drawsRemoved, draws: n.drawsAdded - n.drawsRemoved, tris: n.tris, low: n.low, pushed: n.pushed, ms: n.ms };
}
if (typeof window !== 'undefined') window.__gorge251 = { GORGE251, read: readout251 };
