import { SEA } from './outer297.js';
import { gnoise, vnoise, rnd, clamp, lerp, sstep } from './outer297-hash.js';
import { SEAFIN335 } from './seafin335-data.js';
export { SEAFIN335 };
const SEED = 335;
const C9 = SEAFIN335.cape;
const PL = new Float64Array(8);
function clefts335(E) {
  const C = C9.cleft, c = Math.floor(E / C.cell);
  let back = 0, cone = 0;
  for (let i = c - 1; i <= c + 1; i++) {
    if (rnd(SEED, 21, i, 0) > C.p) continue;
    const at = (i + 0.5 + (rnd(SEED, 22, i, 0) - 0.5) * 0.55) * C.cell, hw = lerp(C.hw[0], C.hw[1], rnd(SEED, 23, i, 0)), d = Math.abs(E - at);
    const v = sstep(0, 1, 1 - d / hw), k = sstep(0, 1, 1 - d / (hw * C.cone));
    back = Math.max(back, lerp(C.m[0], C.m[1], rnd(SEED, 24, i, 0)) * Math.pow(v, 0.7)); cone = Math.max(cone, k);
  }
  PL[6] = back; PL[7] = cone;
}
export function plan335(E) {
  const B = C9.bay, t = E / B.cell, i = Math.floor(t), f = t - i;
  const front = lerp(rnd(SEED, 1, i, 0), rnd(SEED, 1, i + 1, 0), sstep(1 - B.turn, 1, f)) * 2 - 1;
  clefts335(E);
  const back = PL[6], cone = PL[7], cl = back / C9.cleft.m[1];
  PL[0] = C9.foot + B.m * front + back + C9.jag[0] * gnoise(SEED, 4, E * C9.jag[1], 3.3);
  PL[1] = lerp(C9.talus[0], C9.talus[1], clamp(cone * (0.75 + 0.25 * vnoise(SEED, 3, E * 0.08, 1.5)), 0, 1)) + 0.5 * vnoise(SEED, 2, E * 0.13, 0.5);
  PL[2] = cl;
  const L1 = C9.ledge[0], L2 = C9.ledge[1], J = C9.joint, jc = Math.floor(E / J.cell);
  PL[3] = L1[0] + L1[1] * gnoise(SEED, 5, E * 0.04, 1.1) + 0.07 * gnoise(SEED, 15, E * 0.13, 1.3) + J.h * (rnd(SEED, 31, jc, 0) - 0.5);
  PL[4] = L1[2] * sstep(1 - L1[4], 1.12 - L1[4], vnoise(SEED, 7, E * L1[3], 0.5)) * (0.65 + 0.35 * vnoise(SEED, 17, E * 0.11, 0.5)) * (1 - sstep(0.1, 0.5, cl));
  PL[5] = L2[0] + L2[1] * gnoise(SEED, 6, E * 0.04, 4.4) + 0.06 * gnoise(SEED, 16, E * 0.13, 4.7) + J.h * (rnd(SEED, 32, jc, 0) - 0.5);
  PL[6] = L2[2] * sstep(1 - L2[4], 1.12 - L2[4], vnoise(SEED, 8, E * L2[3], 2.5)) * (0.65 + 0.35 * vnoise(SEED, 18, E * 0.11, 2.5)) * (1 - sstep(0.1, 0.5, cl));
  return PL;
}
function zone335(E, z, wayD) {
  const A = C9.E, F = C9.fe, zz = -z;
  let w = sstep(A[0], A[0] + F[0], E) * (1 - sstep(A[1] - F[1], A[1], E)) * sstep(C9.zf[0], C9.zf[1], zz) * (1 - sstep(C9.zt[0], C9.zt[1], zz));
  if (!(w > 0)) return 0;
  for (let i = 0; i < C9.keep.length; i++) { const k = C9.keep[i]; w *= sstep(k[2], k[3], Math.hypot(E - k[0], z - k[1])); }
  if (w > 0 && wayD) w *= sstep(C9.way[0], C9.way[1], wayD(E, z));
  return w;
}
const talusL = (hF, hB) => C9.talus[3] * Math.max(0.5, hF - hB) / C9.talus[2];
const footH = (hB) => Math.max(hB + 0.6, SEA + PL[1]);
function face335(E, zz, hB, hT, out) {
  const hF = footH(hB), u = zz - PL[0];
  if (u < 0) {
    const k = Math.max(0, 1 + u / talusL(hF, hB));
    if (out) { out[0] = u; out[1] = k; out[2] = 0; }
    return hB + (hF - hB) * Math.pow(k, C9.talus[3]);
  }
  if (out) { out[0] = u; out[1] = 1; out[2] = C9.brink[1]; }
  const w1 = PL[4], w2 = PL[6], k1 = 0.09 * w1, k2 = 0.09 * w2, Hf = hT - hF - C9.brink[0] - k1 - k2;
  if (!(Hf > 1)) return Math.max(hF, hT - C9.brink[0] * Math.max(0, 1 - u / C9.brink[1]) ** 2);
  const R = C9.riser, g1 = lerp(R[0], R[1], vnoise(SEED, 9, E * 0.17, 0.5)), g2 = lerp(R[0], R[1], vnoise(SEED, 10, E * 0.17, 1.5)), g3 = lerp(R[0], R[1], vnoise(SEED, 11, E * 0.17, 2.5));
  const knob = C9.rough[0] * gnoise(SEED, 12, E * C9.rough[1], zz * C9.rough[1]);
  const a1 = PL[3] * Hf, a2 = (PL[5] - PL[3]) * Hf, a3 = (1 - PL[5]) * Hf;
  if (out) out[2] = a1 / g1 + w1 + a2 / g2 + w2 + a3 / g3 + C9.brink[1];
  let x = a1 / g1;
  if (u < x) return hF + u * g1 + knob * u / x;
  let h = hF + a1;
  if (u < x + w1) return h + k1 * (u - x) / w1;
  x += w1; h += k1;
  if (u < x + a2 / g2) return h + (u - x) * g2 + knob;
  x += a2 / g2; h += a2;
  if (u < x + w2) return h + k2 * (u - x) / w2;
  x += w2; h += k2;
  if (u < x + a3 / g3) return h + (u - x) * g3 + knob;
  x += a3 / g3;
  const s = Math.min(1, (u - x) / C9.brink[1]);
  return hT - C9.brink[0] * (1 - s) * (1 - s);
}
const FO = [0, 0, 0];
export function cape335(E, z, bare0, wayD) {
  const h0 = bare0(E, z);
  if (!SEAFIN335.on) return h0;
  const w = zone335(E, z, wayD);
  if (!(w > 0)) return h0;
  plan335(E);
  return lerp(h0, face335(E, -z, bare0(E, -C9.base), bare0(E, -C9.top), null), w);
}
export function capeMat335(E, z, bare0, wayD, n = 0) {
  if (!SEAFIN335.on) return 0;
  const w = zone335(E, z, wayD);
  if (!(w > 0.05)) return 0;
  plan335(E);
  face335(E, -z, bare0(E, -C9.base), bare0(E, -C9.top), FO);
  const j = 0.12 * gnoise(SEED, 13, E * 0.4, z * 0.4), s = w * sstep(0.02, 0.3, FO[1] + j) * (1 - sstep(0.4, 1.4, FO[0] + 4 * j));
  if (s > 0.5 + 0.2 * n) return 1;
  return w > 0.15 && FO[0] > 0 && FO[0] < FO[2] + 1 ? 2 : 0;
}
let FALL = null;
export function fall335(hAt, bare0, wayD) {
  if (!SEAFIN335.on) return [];
  if (FALL) return FALL;
  const F = C9.fall, out = [];
  const pick = (L, v) => { let s = v * L.reduce((a, k) => a + k[1], 0); for (const k of L) { if (s < k[1]) return k; s -= k[1]; } return L[L.length - 1]; };
  const clear = (x, z, sc) => out.every((b) => Math.hypot(b.x - x, b.z - z) > F.space * (sc + b.scale));
  for (let i = 0, E = C9.E[0] + 5; E < C9.E[1] - 5; i++, E += F.gap) {
    const r = (k) => rnd(SEED, 40 + k, i, 0);
    const e = E + (r(1) - 0.5) * F.gap;
    plan335(e);
    const cone = PL[7], foot = -PL[0];
    if (r(0) > F.p * (0.4 + 0.75 * cone)) continue;
    const hB = bare0(e, -C9.base), Lt = talusL(footH(hB), hB), far = 0.05 + F.out * Math.pow(r(2), 1.6);
    const zz = PL[0] - Lt * far - 0.5, x = -e, z = -zz;
    if (zz < F.zMin || zone335(e, foot, wayD) < 0.6 || (wayD && wayD(e, z) < C9.way[1]) || !(hAt(x, z) > SEA - 0.5)) continue;
    const kind = pick(F.kinds, r(3)), big = clamp(0.25 + 0.45 * cone + 0.5 * (1 - Math.min(1, far)) * r(4), 0, 1), sc = lerp(kind[2], kind[3], big);
    if (!clear(x, z, sc)) continue;
    out.push({ kind: kind[0], x, z, scale: sc });
    for (let k = 0; k < 2; k++) {
      if (r(5 + k) > big * 0.8) continue;
      const a = 3.6 + 2.2 * r(7 + k) + k * 1.4, d = sc * (1.5 + 0.9 * r(9 + k)), q = pick(F.small, r(11 + k));
      const sx = x - Math.cos(a) * d, sz = z - Math.sin(a) * d;
      const qs = lerp(q[2], q[3], r(13 + k));
      if (-sz < F.zMin || zone335(-sx, foot, wayD) < 0.6 || (wayD && wayD(-sx, sz) < C9.way[1]) || !(hAt(sx, sz) > SEA - 0.5) || !clear(sx, sz, qs)) continue;
      out.push({ kind: q[0], x: sx, z: sz, scale: qs });
    }
  }
  FALL = out;
  return out;
}
export function fallReset335() { FALL = null; }
