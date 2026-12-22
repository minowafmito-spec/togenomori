import { REVISIT234_WEAPONS, PICK234 } from './revisit234-data.js';
const Q257 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const REVISIT257 = {
  on: !/[?&]revisit257=0\b/.test(Q257),
};
export const WEDGE257 = { model: 'KatakibaBlade', mats: ['Katakiba Steel', 'Blade Edge'], measure: 'Katakiba Steel',
  y0: 0.15, y1: 0.26, spine: -0.035, edge: 0.083, kSpine: 0.8, kEdge: 0.3, midX: -0.03, bin: 0.02 };
export function wedgeK257(x, y, W = WEDGE257) {
  const fx = fin(x, NaN), fy = fin(y, NaN);
  if (!Number.isFinite(fx + fy)) return 1;
  const r = clamp((fy - W.y0) / (W.y1 - W.y0), 0, 1);
  if (!(r > 0)) return 1;
  const u = clamp((fx - W.spine) / (W.edge - W.spine), 0, 1);
  const k = W.kSpine + (W.kEdge - W.kSpine) * u;
  return 1 + (k - 1) * r;
}
export function midPlane257(P, W = WEDGE257) {
  if (!P || P.length < 3 || P.length % 3) return null;
  let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < P.length; i += 3) { const y = P[i]; if (Number.isFinite(y)) { if (y < lo) lo = y; if (y > hi) hi = y; } }
  if (!(hi > lo)) return null;
  const n = Math.max(1, Math.ceil((hi - lo) / W.bin) + 1), mn = new Float64Array(n).fill(Infinity), mx = new Float64Array(n).fill(-Infinity);
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2];
    if (!(x > W.midX) || !Number.isFinite(x + y + z)) continue;
    const b = clamp(Math.floor((y - lo) / W.bin), 0, n - 1);
    if (z < mn[b]) mn[b] = z;
    if (z > mx[b]) mx[b] = z;
  }
  const raw = new Float64Array(n), has = new Uint8Array(n);
  for (let b = 0; b < n; b++) if (mx[b] >= mn[b]) { raw[b] = (mn[b] + mx[b]) / 2; has[b] = 1; }
  const z = new Float64Array(n);
  for (let b = 0; b < n; b++) {
    let s = 0, c = 0;
    for (let k = -2; k <= 2; k++) { const j = b + k; if (j >= 0 && j < n && has[j]) { s += raw[j]; c++; } }
    z[b] = c ? s / c : NaN;
  }
  for (let b = 0; b < n; b++) if (!Number.isFinite(z[b])) { for (let k = 1; k < n; k++) { if (b - k >= 0 && Number.isFinite(z[b - k])) { z[b] = z[b - k]; break; } if (b + k < n && Number.isFinite(z[b + k])) { z[b] = z[b + k]; break; } } }
  for (let b = 0; b < n; b++) if (!Number.isFinite(z[b])) z[b] = 0;
  return { y0: lo, bin: W.bin, z };
}
function midAt(M, y, out) {
  const n = M.z.length, f = clamp((y - M.y0) / M.bin - 0.5, 0, n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i;
  if (n < 2) { out[0] = M.z[0]; out[1] = 0; return out; }
  out[0] = M.z[i] + (M.z[i + 1] - M.z[i]) * t; out[1] = (M.z[i + 1] - M.z[i]) / M.bin;
  return out;
}
export function wedge257(pos, nrm, M, W = WEDGE257) {
  if (!pos || !M || pos.length % 3) return 0;
  const m = [0, 0], dK = (W.kEdge - W.kSpine) / (W.edge - W.spine);
  let n = 0;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    const k = wedgeK257(x, y, W);
    if (!(k < 1) || !Number.isFinite(x + y + z)) continue;
    midAt(M, y, m);
    const zn = m[0] + (z - m[0]) * k;
    if (!Number.isFinite(zn)) continue;
    pos[i + 2] = zn; n++;
    if (nrm && nrm.length === pos.length) {
      const r = clamp((y - W.y0) / (W.y1 - W.y0), 0, 1), inX = x > W.spine && x < W.edge ? 1 : 0;
      const dkdx = dK * r * inX;
      const a = (z - m[0]) * dkdx, b = m[1] * (1 - k);
      const nx = nrm[i], ny = nrm[i + 1], nz = nrm[i + 2];
      const ox = nx - (a / k) * nz, oy = ny - (b / k) * nz, oz = nz / k, l = Math.hypot(ox, oy, oz);
      if (l > 1e-8 && Number.isFinite(l)) { nrm[i] = ox / l; nrm[i + 1] = oy / l; nrm[i + 2] = oz / l; }
    }
  }
  return n;
}
export const FEEL257 = {
  katakiba: { from: 'blaze', weight: 1.5, set: {
    minHold: 0.34, chargeRate: 6,
    coil: { hipsY: -0.06, hipsZ: -0.06, hipsRY: 0.07, torsoX: -0.08, torsoY: 0.13, armRX: -0.15 },
    strike: 1.2, armLag: 0.04, follow: 1.35, hold: 1.5, recover: 1.35,
    lunge: [0.26, 0.5], plant: 0.62, impactDrop: 0.12, impactLean: 0.12, settle: 0.06,
    hitstopAdd: 0.045, shake: 1.35, push: 1.6,
    trail: { width: 1.4, edge: 1.1, heat: 0.45, smear: 1.3 },
    sound: { pitch: 0.7, len: 1.32, weight: 1, sizzle: 0 },
  } },
  shigure: { from: 'fang', weight: 0.72, set: {
    minHold: 0.16, chargeRate: 12.5, strike: 0.8, follow: 0.78, hold: 0.5, recover: 0.8,
    lunge: [0.18, 0.32], shake: 0.85, push: 0.8,
    trail: { width: 0.7, edge: 0.85, heat: 0.35, smear: 0.75 },
    sound: { pitch: 1.34, len: 0.72, weight: 0, sizzle: 0 },
  } },
};
export const STAGGER257 = { katakiba: 1.6 };
export const staggerMul257 = (weapon, on = REVISIT257.on) => (on && Object.prototype.hasOwnProperty.call(STAGGER257, weapon) ? STAGGER257[weapon] : 1);
export const RAIN257 = { mul: 1.2, charge: 0.7 };
export const NOTE257 = {
  katakiba: '古主の折れ牙を背に打ち込んだ重い刃。溜めは遅いが、一撃が獣をよく怯ませる（怯みの溜まり1.6倍）。自分の体力が半分を切ると、どの一撃も1.35倍になる',
  shigure: '雨の日に冴える細身の刃。熾と同じく振り抜きに続けて押すと三連の斬り。雨の中では溜めが三割速く、一撃が1.2倍',
};
export const PICK257 = { katakiba: '重く遅い。怯ませて止める。追い詰められるほど強い', shigure: '軽く速い三連。雨の日に冴える' };
export function applyBlades257(W = REVISIT234_WEAPONS, on = REVISIT257.on, P = PICK234) {
  if (!on || !W || !W.shigure || !W.katakiba) return false;
  if (P) Object.assign(P, PICK257);
  const r = W.shigure.trait && W.shigure.trait.rain;
  if (r) { r.mul = RAIN257.mul; r.charge = RAIN257.charge; }
  if (W.shigure.trait) W.shigure.trait.note = NOTE257.shigure;
  if (W.katakiba.trait) W.katakiba.trait.note = NOTE257.katakiba;
  return true;
}
applyBlades257();
export const MUD257 = { p: 0.6, cd: [6, 9], min: 2.2, max: 7.5, tell: 1.05, tellRage: 0.85, rake: [0.3, 0.58], rear: 0.74,
  dur: 0.34, at: 0.45, range: 7.2, half: 0.5, dmg: 14, blind: 1.4, rec: 1.9, recRage: 1.6, rise: 0.5, slide: 0.9 };
export const mudDue257 = (rain, d, cd, roll, on = REVISIT257.on) => !!on && rain === 1 && fin(d, 99) >= MUD257.min && fin(d, 99) <= MUD257.max && !(fin(cd, 0) > 0) && fin(roll, 1) < MUD257.p;
export function inFan257(x, z, facing, hx, hz) {
  const dx = fin(hx, NaN) - fin(x, NaN), dz = fin(hz, NaN) - fin(z, NaN), d = Math.hypot(dx, dz);
  if (!Number.isFinite(d) || d > MUD257.range) return false;
  if (d < 0.6) return true;
  const a = Math.atan2(dx, dz) - fin(facing), w = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(w) <= MUD257.half;
}
export const mudRec257 = (rage) => (rage ? MUD257.recRage : MUD257.rec);
export const SNAP257 = { cap: 1.08, n: 11, jag: 0.28, lift: 0.004, col: 0x8c6a3e, rough: 0.95, scarLen: 1.7, scarWid: 1.35, mud: 0.5 };
export function capRadii257(seed, n = SNAP257.n, jag = SNAP257.jag) {
  const out = [];
  const s0 = fin(seed, 1);
  for (let i = 0; i < n; i++) {
    const h = Math.sin((i + 1) * 12.9898 + s0 * 78.233) * 43758.5453, f = h - Math.floor(h);
    out.push(1 - jag + 2 * jag * f * (i % 2 ? 0.55 : 1));
  }
  return out;
}
