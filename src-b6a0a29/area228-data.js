const Q228 = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const hash2 = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, z) => {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (hash2(i, j) * (1 - ux) + hash2(i + 1, j) * ux) * (1 - uz) + (hash2(i, j + 1) * (1 - ux) + hash2(i + 1, j + 1) * ux) * uz;
};
const ringN = (dx, dz, k, ox, w = 0) => { const l = Math.hypot(dx, dz) || 1; return vnoise(dx / l * k + ox, dz / l * k + w); };
export const A228 = {
  on: !/[?&]area228=0\b/.test(Q228) && !/[?&]area227=0\b/.test(Q228),
  swell: 0.55, swellF: 0.055, dish: 1.5, dishQ: [0.58, 0.95], step: 0.42, riser: 0.38, hum: 0.2, humF: 0.55,
  pool: { rise: 0.2, cap: 0.6, step: 0.15, out: 5.5, lairCap: 0.22 },
  shore: 0.16,
  wall: { bench: 0.3, benchQ: [1.0, 1.05], topQ: [1.04, 1.17], butt: 0.035, lobes: 9 },
  pads: [[-9.2, 352.2, 4.2], [21.6, 345.4, 2.2], [-5.6, 350.2, 2.4], [-6.4, 356.6, 2.6], [-6.6, 348.4, 1.6], [2, 341, 5, 0]],
  crust: { reach: [0.9, 3.4], vent: [1.1, 2.6], halo: 3.6 },
  grass: { keep: 0.42, patchF: 0.16 },
};
export function terrace228(h, s, w) {
  if (!(s > 0) || !Number.isFinite(h)) return fin(h);
  const k = h / s, i = Math.floor(k), f = k - i;
  return (i + sstep(1 - w, 1, f)) * s;
}
function pad228(x, z, o) {
  o.w = 0; o.x = x; o.z = z; o.lv = undefined;
  for (const p of A228.pads) {
    const w = 1 - sstep(p[2] * 0.7, p[2] * 1.35, Math.hypot(x - p[0], z - p[1]));
    if (w > o.w) { o.w = w; o.x = p[0]; o.z = p[1]; o.lv = p[3]; }
  }
  return o;
}
const PO = { w: 0, x: 0, z: 0, lv: undefined };
export const padW228 = (x, z) => (A228.on ? fin(pad228(x, z, PO).w) : 0);
function rawRelief(x, z, A, q) {
  const S = A228;
  const sw = (vnoise(x * S.swellF + 31, z * S.swellF + 17) - 0.5) * 2 * S.swell + (vnoise(x * S.swellF * 2.3 + 5, z * S.swellF * 2.3 + 2) - 0.5) * S.swell * 0.6;
  const ent = sstep(5, 20, Math.hypot(x - A.entry[0], z - A.entry[1]));
  const dish = S.dish * ent * sstep(S.dishQ[0], S.dishQ[1], q + 0.06 * (vnoise(x * 0.12 + 3, z * 0.12 + 9) - 0.5));
  let r = terrace228(Math.max(0, sw + 0.35) * (0.3 + 0.7 * ent) + dish, S.step, S.riser);
  const L = A.lair, dl = Math.hypot(x - L.c[0], z - L.c[1]);
  r *= 0.15 + 0.85 * sstep(L.r * 0.75, L.r + 5, dl);
  return r;
}
export function relief228(x, z, A, q) {
  if (!A228.on || !A) return 0;
  const r = rawRelief(x, z, A, q);
  pad228(x, z, PO);
  if (PO.w <= 0) return fin(r);
  const B = A.bowl, qc = Math.hypot((PO.x - B.c[0]) / B.rx, (PO.z - B.c[1]) / B.rz);
  const lv = PO.lv !== undefined ? PO.lv : rawRelief(PO.x, PO.z, A, qc);
  return fin(r + (lv - r) * PO.w);
}
export const hummock228 = (x, z, wet, A) => {
  if (!A228.on) return 0;
  const L = A && A.lair, lk = L ? sstep(L.r * 0.7, L.r + 3, Math.hypot(x - L.c[0], z - L.c[1])) : 1;
  return A228.hum * wet * lk * Math.max(0, vnoise(x * A228.humF + 7, z * A228.humF + 3) - 0.35) * 2.2;
};
export function poolTerrace228(p, dm, x, z) {
  if (!A228.on || !(p.warm > 0.5) || !(dm > 0)) return 0;
  const P = A228.pool, cap = p.id === 'lair' ? P.lairCap : P.cap;
  const lob = 0.6 + 0.8 * ringN(x - p.x, z - p.z, 1.7, p.x * 0.3, 4.1 + p.z * 0.1);
  const h = Math.min(cap * lob, dm * P.rise) * (1 - sstep(P.out * 0.6, P.out, dm));
  return terrace228(h, P.step, 0.45);
}
export function shore228(p, x, z, dp) {
  if (!A228.on) return dp;
  const n = ringN(x - p.x, z - p.z, 2.2, p.x, 1.3 + p.z * 0.07) * 0.65 + vnoise(x * 0.8 + 3, z * 0.8) * 0.35;
  return dp * (1 + A228.shore * clamp(n, 0, 1) * sstep(0.45, 0.95, dp));
}
export function surface228(x, z, A, kb, out) {
  const o = out || { sul: 0, stain: 0, mat: 0, wet: 0 };
  o.sul = 0; o.stain = 0; o.mat = 0; o.wet = 0;
  if (!A228.on || !(kb > 0)) return o;
  const C = A228.crust, fine = vnoise(x * 1.4 + 2, z * 1.4 + 8), fine2 = vnoise(x * 3.1, z * 3.1 + 5);
  let sul = 0, stain = 0, mat = 0, wet = 0;
  for (const p of A.pools) {
    const d = Math.hypot(x - p.x, z - p.z), dm = d - p.r;
    if (dm > p.r + 8) continue;
    const ln = ringN(x - p.x, z - p.z, 1.6, p.x * 0.7, 2.3 + p.z * 0.05 + dm * 0.12);
    const reach = C.reach[0] + C.reach[1] * ln * ln * (p.warm > 0.5 ? 1 : 0.35);
    wet = Math.max(wet, (1 - sstep(0.2, 1.4 + 2.2 * ln + 0.8 * fine, dm)) * (dm < 0 ? 0 : 1));
    if (p.warm > 0.5) {
      const s = (1 - sstep(reach * 0.45, reach, dm + 0.6 * (fine - 0.5))) * sstep(-0.3, 0.35, dm) * (0.45 + 0.55 * sstep(0.3, 0.7, fine2 * 0.6 + fine * 0.4))
        * sstep(0.22, 0.55, ln * 0.65 + fine2 * 0.35);
      sul = Math.max(sul, s);
      const edge = Math.exp(-(((dm - 0.25) / 0.55) ** 2)) * sstep(0.3, 0.7, ln * 0.5 + fine * 0.5);
      const run = (1 - sstep(reach * 0.5, reach * 1.5, dm)) * sstep(0.45, 0.8, ln) * (0.4 + 0.6 * fine2);
      stain = Math.max(stain, edge * 0.85, run);
    } else {
      mat = Math.max(mat, Math.exp(-(((dm - 0.2) / 0.8) ** 2)) * (0.5 + 0.5 * fine));
    }
  }
  for (const v of A.vents) {
    const dv = Math.hypot(x - v[0], z - v[1]);
    if (dv > C.halo + 2) continue;
    const vr = C.vent[0] + C.vent[1] * ringN(x - v[0], z - v[1], 1.4, v[0], 3.7);
    sul = Math.max(sul, (1 - sstep(vr * 0.5, vr, dv + 0.5 * (fine - 0.5))) * (0.6 + 0.4 * fine2));
    stain = Math.max(stain, Math.exp(-(((dv - vr * 1.1) / 1.2) ** 2)) * sstep(0.35, 0.75, ringN(x - v[0], z - v[1], 2.6, v[1], 1.1) * 0.6 + fine2 * 0.4) * 0.85);
  }
  const L = A.lair, dl = Math.hypot(x - L.c[0], z - L.c[1]);
  wet = Math.max(wet, (1 - sstep(L.r * 0.4, L.r * 0.95, dl + (fine - 0.5) * 4)) * 0.6);
  o.sul = clamp(fin(sul * kb), 0, 1); o.stain = clamp(fin(stain * kb), 0, 1); o.mat = clamp(fin(mat * kb), 0, 1); o.wet = clamp(fin(wet * kb), 0, 1);
  return o;
}
export const HOOK228 = { grassClear: null };
export function grassK228(x, z, s, stain) {
  if (!s) return 1;
  const G = A228.grass;
  const patch = sstep(0.3, 0.62, vnoise(x * G.patchF + 13, z * G.patchF + 29)) * 0.75 + 0.25 * vnoise(x * 0.7, z * 0.7);
  let k = G.keep * patch * (1 - sstep(0.08, 0.3, fin(s.sul))) * (1 - sstep(0.1, 0.35, fin(stain))) * (1 - sstep(0.25, 0.6, fin(s.wet)))
    * (1 - sstep(0.15, 0.45, fin(s.path))) * (1 - sstep(0.2, 0.5, fin(s.rock)));
  if (HOOK228.grassClear) k *= fin(HOOK228.grassClear(x, z), 1);
  return clamp(fin(k), 0, 1);
}
export const DRESS228 = {
  sedge: { per: 0.22, s: [0.75, 1.35], sink: 0.04 },
  sasa: { per: 0.05, s: [0.7, 1.15], sink: 0.05 },
  reeds: { per: 0.05, s: [0.7, 1.2], sink: 0.05 },
  bush: { per: 0.012, s: [0.6, 1.0], sink: 0.08 },
  snags: 6, logs: 6, sinter: 16, outcrops: 16, rimTrees: { step: 4.2, keep: 0.72 },
  lod: { near: 34, cut: 70, cell: 24 },
};
export function dressK228(kind, s, q) {
  if (!s) return 0;
  const free = (1 - sstep(0.15, 0.4, fin(s.sul))) * (1 - sstep(0.2, 0.5, fin(s.path))) * (1 - sstep(0.35, 0.65, fin(s.rock)));
  const wet = fin(s.wet), stain = fin(s.stain);
  let k = 0;
  if (kind === 'sedge') k = sstep(0.18, 0.55, wet) * (1 - sstep(0.4, 0.7, stain)) + 0.25 * (1 - wet) * sstep(0.5, 0.9, q);
  else if (kind === 'sasa') k = (1 - sstep(0.2, 0.45, wet)) * sstep(0.55, 0.85, q) * (1 - stain);
  else if (kind === 'reeds') k = sstep(0.55, 0.85, wet) * (1 - stain);
  else if (kind === 'bush') k = (1 - sstep(0.15, 0.35, wet)) * sstep(0.45, 0.8, q) * (1 - stain);
  return clamp(fin(k * free), 0, 1);
}
export const TEN228 = {
  fast: 5.0,
  still: 0.8,
  curious: 1.1,
  near: 2.1,
  creep: 1.1,
  startle: 0.32,
};
export const tenFast228 = (v) => (A228.on ? v > TEN228.fast : v > 3.6);
