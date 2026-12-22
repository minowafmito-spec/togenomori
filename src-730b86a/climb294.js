import { SOUTH361, climb361, edge361 } from './south361.js';
import { WAY386 } from './way386.js';
import { SEA329, inSea329, edge329 } from './sea329.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const CLIMB294 = {
  on: !/[?&](climb294|vert238|reach240|free218)=0\b/.test(Q),
  walk: 0.95,
  hands: 1.73,
  scramble: { press: 0.25, speed: 1.8, st: 5, minSt: 8, idle: 0.45, easy: 0.14, stall: 0.5, ahead: 0.45, step: 0.25, turn: 9, accel: 10, grip: 0.55, cool: 0.6, back: -0.2, give: 1.12 },
  slide: { speed: 5, flat: 0.7, stop: 0.1, stall: 0.3, max: 7, rest: 0.6, dust: 0.18 },
  climb: { rise: 1.2, within: 2.0, maxH: 22 },
  camp: { r: 5 },
  rain: 1.4,
  thorn: { in: 2.5, southIn: 1.2, west: 0.8, north: 1.8, gapSide: 1.6, r: 1.0, gap: 1.5, rows: [[-0.35, 1.25, 2.0, 2.7], [0.95, 1.45, 2.8, 3.5]], jit: 0.3, tint: [0.62, 0.52, 0.4] },
  treed: { up: 1.6, wait: 3, giveUp: 8, off: 40, down: 1.0, grace: 0.5, boltMax: 16 },
  teach: { title: '急な斜面や崖は登れる', sub: '向かって進むだけで登る　Shiftで速く', npc: '森の縁の土手や急な斜面は、向かって進み続ければ手をついて登れるよ。土手の上は茨の藪で行き止まりだけどね。' },
  n: { scrambles: 0, slides: 0, tops: 0, toClimb: 0, eased: 0, refused: 0, treed: 0, gaveUp: 0, bolts: 0 },
};
export const EASY299 = {
  on: CLIMB294.on && !/[?&]easy299=0\b/.test(Q),
  scramble: { ...CLIMB294.scramble, press: 0.05, speed: 4.0, st: 0, minSt: 0, idle: 1.2, cool: 0.1, grip: 1.0, fast: 1.45, fastSt: 7, keep: 0.9, look: 60 },
  climb: { press: 0.08, up: 2.7, down: 3.4, side: 2.2, st: 0, grip: 0.8, fast: 1.5, fastSt: 7, maxH: 60 },
  face: 0.25, see: 0.35,
  hopSt: 4, hopUp: 1.1,
  press: 0.08, vaultPress: 0.04, catchPress: 0.1, catchSt: 4, mantle: 0.72,
};
export const scr294 = () => (EASY299.on ? EASY299.scramble : CLIMB294.scramble);
export function faceKeys299(mx, my, yaw, nx, nz, out) {
  let up = fin(my) ? my : 0, side = fin(mx) ? mx : 0;
  if (EASY299.on && fin(yaw) && fin(nx + nz)) {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    if (-(fx * nx + fz * nz) < EASY299.see) {
      const wx = fx * up + Math.cos(yaw) * side, wz = fz * up - Math.sin(yaw) * side;
      up = -(wx * nx + wz * nz); side = wx * nz - wz * nx;
    }
  }
  const c = (v) => (Math.abs(v) > 0.2 ? Math.max(-1, Math.min(1, v)) : 0);
  out[0] = c(up); out[1] = c(side);
  return out;
}
export const CLIMB337 = {
  on: CLIMB294.on && !/[?&]climb337=0\b/.test(Q),
  reachZ: 108.5,
  held: 1.3, off: 1.2,
  down: { press: 0.12, my: -0.3, lip: 0.35, drop: 2.4, near: [0.15, 1.2, 0.15], hang: [1.65, 1.35, 1.05] },
  sink: 0.6, foot: 2.5, wide: 0.3,
  keep: 2.5, fall: 2.0,
  n: { held: 0, downs: 0, lets: 0 },
};
export function grade294(g) {
  if (!fin(g)) return 'walk';
  const a = Math.abs(g);
  return a < CLIMB294.walk ? 'walk' : a < CLIMB294.hands ? 'scramble' : 'climb';
}
export function scrambleV294(gd) {
  const g = fin(gd) ? Math.max(0, gd) : 0;
  return scr294().speed / Math.sqrt(1 + g * g);
}
export function drain294(base, wet) { return base * (wet ? CLIMB294.rain : 1); }
export function rises294(Y, h1, h2, h3) {
  const m = Math.max(fin(h1) ? h1 : -Infinity, fin(h2) ? h2 : -Infinity, fin(h3) ? h3 : -Infinity);
  return fin(Y) && m - Y >= CLIMB294.climb.rise;
}
export function scrambleStart294(ha, hb, ahead, refused, held) {
  if (!CLIMB294.on || !fin(ha + hb) || !(ahead > 0)) return false;
  return !!refused && !!held && (hb - ha) / ahead > CLIMB294.walk * 0.6;
}
export function fallLine294(gx, gz, out) {
  const l = Math.hypot(gx, gz);
  if (!fin(l) || l < 1e-4) { out[0] = 0; out[1] = 0; return false; }
  out[0] = -gx / l; out[1] = -gz / l;
  return true;
}
export function thornPath294(C, R, W, east = SEA329.on) {
  const T = CLIMB294.thorn, out = [];
  if (!C || !R) return out;
  const xa = C.minX + T.in, zs = C.minZ + T.southIn, zn = R.fall[1] + 0.5;
  const des = !!(W && W.on);
  if (!east) out.push([[xa, zs], [xa, zn]]);
  if (!(SOUTH361.on && east && des)) out.push([[xa, zs], [des ? W.north[0] + 2 : C.maxX - T.in, zs]]);
  if (!des) out.push([[C.maxX - T.in, zs], [C.maxX - T.in, zn]]);
  else if (!WAY386.on) {
    const xw = W.x0 - T.west, zd = W.maxZ - T.in;
    out.push([[xw, zd], [W.back[1] + 0.5, zd]]);
    out.push([[xw, zd], [xw, R.north + 0.5]]);
  }
  if (R.gap) out.push([[xa, R.fall[0] - T.north], [R.gap[0] - T.gapSide - 0.9, R.fall[0] - T.north]]);
  return out;
}
export function thornPoints294(line, gap) {
  const [a, b] = line, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / Math.max(0.1, gap))), out = [];
  for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  return out;
}
export function thornD294(x, z, path) {
  let best = Infinity;
  if (!path || !fin(x + z)) return best;
  for (const [a, b] of path) {
    const vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2)) : 0;
    const d = Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t);
    if (d < best) best = d;
  }
  return best;
}
export function thornIn294(x, z, C, R, W, east = SEA329.on) {
  const T = CLIMB294.thorn;
  if (!C || !fin(x + z)) return false;
  if (east && inSea329(x, z)) return edge329(x, z) > 0;
  if (SOUTH361.on && east && W && W.on && z < -27 && (x < 54 || climb361(x, z))) return edge361(x, z) > 0;
  if ((!east && x < C.minX + T.in) || z < C.minZ + T.southIn) return false;
  if (R && R.fall && R.gap && z > R.fall[0] - T.north && (x < R.gap[0] - T.gapSide || x > R.gap[1] + T.gapSide)) return false;
  if (W && W.on) return WAY386.on || !(x > W.x0 - T.west && z > W.maxZ - T.in && x < W.back[1] + 0.5);
  return x <= C.maxX - T.in;
}
export function treedState294() { return { t: 0, c: 0, off: 0, phase: '', bolt: false }; }
export function treedStep294(S, dt, q) {
  const T = CLIMB294.treed;
  if (!CLIMB294.on || !(dt > 0) || !q) return '';
  const perched = fin(q.up) && q.up >= T.up && !!q.standing;
  if (!perched) {
    S.off += dt;
    if (S.off < (S.phase === 'gaveUp' ? T.down : T.grace)) return '';
    const was = S.phase;
    S.t = 0; S.c = 0; S.phase = ''; S.bolt = false;
    return was === 'gaveUp' || was === 'treed' ? 'down' : '';
  }
  S.off = 0;
  if (q.struck) { S.phase = 'gaveUp'; S.bolt = true; CLIMB294.n.bolts++; return 'bolt'; }
  if (S.phase === 'gaveUp') return '';
  if (!q.engaged) { S.t = 0; S.c = 0; S.phase = ''; return ''; }
  if (q.hit) { S.t = 0; S.c = 0; S.phase = 'wait'; return ''; }
  if (S.phase === '') S.phase = 'wait';
  if (S.phase === 'wait') {
    S.t += dt;
    if (S.t >= T.wait) { S.phase = 'treed'; S.c = 0; CLIMB294.n.treed++; return 'treed'; }
    return '';
  }
  S.c += dt;
  if (S.c >= T.giveUp) { S.phase = 'gaveUp'; CLIMB294.n.gaveUp++; return 'gaveUp'; }
  return '';
}
export function boltTo294(bx, bz, hx, hz, b, pad, out) {
  let dx = bx - hx, dz = bz - hz;
  const d = Math.hypot(dx, dz);
  if (!(d > 1e-3) || !fin(d)) { dx = 0; dz = 1; } else { dx /= d; dz /= d; }
  let x = hx + dx * CLIMB294.treed.off, z = hz + dz * CLIMB294.treed.off;
  if (b) { x = Math.max(b.minX + pad, Math.min(b.maxX - pad, x)); z = Math.max(b.minZ + pad, Math.min(b.maxZ - pad, z)); }
  out[0] = x; out[1] = z;
  return out;
}
export function rng294(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function median294(a) {
  const b = (a || []).filter(fin).sort((x, y) => x - y);
  if (!b.length) return NaN;
  return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2;
}
export function reached294(px, py, pz, tx, ty, tz, near = 2.0, under = 0.9) {
  return fin(px + py + pz + tx + ty + tz) && Math.hypot(px - tx, pz - tz) <= near && py >= ty - under;
}
export function readout294() { return { on: CLIMB294.on, n: { ...CLIMB294.n }, climb337: { on: CLIMB337.on, n: { ...CLIMB337.n } } }; }
