import {
  hash4, rnd, srnd, clamp, lerp, smooth, sstep, smax, smin, gnoise, vnoise, vnoise1, segDist, DIRX, DIRZ, Heap,
} from './outer297-hash.js';
export const OUTER297 = {
  bounds: { x0: 742, x1: 1702, z0: -920, z1: 104 },
  seam: { z0: -430, z1: 95, blend: 58 },
  gates: [{ id: 'pass', name: '浜の切れ目', x: 700, z: 20 }, { id: 'wadi', name: '涸れ谷の口', x: 700, z: -373 }],
  step: 4 / 3, chunk: 64, chunkN: 48, planCell: 16, planMargin: 4,
  sea: -9,
  bench: 9,
  wind: [0.93, 0.37],
  retries: 6,
};
export const SEA = OUTER297.sea;
const STEEP = 0.045, COAST_RISE = 0.07, SWELL = [5.5, 3], RIDGE = [27, 13];
export function seamStub297(z) {
  let h = 3.0 + 1.5 * (vnoise(0x5EA297, 1, z / 85, 0.5) * 2 - 1) + 0.4 * (vnoise(0x5EA297, 2, z / 23, 0.5) * 2 - 1);
  h = lerp(h, 2.6, 1 - sstep(10, 30, Math.abs(z - 20)));
  h -= 7 * (1 - sstep(7, 26, Math.abs(z + 373)));
  return h;
}
export class SegIndex {
  constructor(x0, z0, x1, z1, cell) {
    this.x0 = x0; this.z0 = z0; this.cell = cell;
    this.nx = Math.max(1, Math.ceil((x1 - x0) / cell)); this.nz = Math.max(1, Math.ceil((z1 - z0) / cell));
    this.cells = new Array(this.nx * this.nz).fill(null);
  }
  add(id, ax, az, bx, bz, reach) {
    const c = this.cell;
    const i0 = clamp(Math.floor((Math.min(ax, bx) - reach - this.x0) / c), 0, this.nx - 1);
    const i1 = clamp(Math.floor((Math.max(ax, bx) + reach - this.x0) / c), 0, this.nx - 1);
    const j0 = clamp(Math.floor((Math.min(az, bz) - reach - this.z0) / c), 0, this.nz - 1);
    const j1 = clamp(Math.floor((Math.max(az, bz) + reach - this.z0) / c), 0, this.nz - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * this.nx + i;
      (this.cells[k] || (this.cells[k] = [])).push(id);
    }
  }
  at(x, z) {
    const i = Math.floor((x - this.x0) / this.cell), j = Math.floor((z - this.z0) / this.cell);
    if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) return null;
    return this.cells[j * this.nx + i];
  }
}
export function chaikin(pts, times) {
  let p = pts;
  for (let k = 0; k < times; k++) {
    if (p.length < 3) break;
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      if (i > 0) q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
      if (i < p.length - 2) q.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  return p;
}
const tmp = [0, 0];
const scallop = (t) => smooth(Math.abs(2 * (t - Math.floor(t)) - 1));
const RC = 190;
const roundIn = (a, b) => (a < RC && b < RC ? RC - Math.sqrt((RC - a) * (RC - a) + (RC - b) * (RC - b)) : Math.min(a, b));
function polyDist(pts, px, pz, out) {
  let best = 1e18, bt = 0;
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const d = segDist(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tmp);
    if (d < best) { best = d; bt = (i + tmp[1]) / n; }
  }
  out[0] = best; out[1] = bt;
  return best;
}
export function buildPlan(seed, attempt, cfg) {
  const B = cfg.bounds, C = OUTER297.planCell, M = OUTER297.planMargin;
  const W = B.x1 - B.x0, D = B.z1 - B.z0, minWD = Math.min(W, D);
  const npx = Math.round(W / C) + 1 + 2 * M, npz = Math.round(D / C) + 1 + 2 * M, NP = npx * npz;
  const ps = hash4(seed >>> 0, 0xA11CE, 0, 297 + 1009 * (attempt | 0));
  const areaK = (W * D) / (960 * 1024);
  const sA = cfg.seam.z0 - B.z0, sB = cfg.seam.z1 - B.z0, sMid = (sA + sB) / 2;
  let rc = 0;
  const r = () => rnd(ps, 1, rc++, 0);
  const st = OUTER297.step, seamN = Math.round(D / st) + 1, seamTab = new Float64Array(seamN);
  for (let k = 0; k < seamN; k++) {
    const v = cfg.seamHeight(B.z0 + (k * 4) / 3);
    seamTab[k] = Math.round((v === v ? v : 3) * 64) / 64;
  }
  const seamAt = (z) => {
    const f = clamp((z - B.z0) / st, 0, seamN - 1), i = Math.min(seamN - 2, Math.floor(f));
    return seamTab[i] + (seamTab[i + 1] - seamTab[i]) * (f - i);
  };
  const hub = { x: W * (0.36 + 0.2 * r()), z: D * (0.42 + 0.24 * r()) };
  if (areaK > 1.5) { hub.x = W * (0.42 + 0.1 * r()); hub.z = D * (0.46 + 0.1 * r()); }
  let R0 = minWD * (0.3 + 0.075 * r());
  const bodyD = hash4(ps, 2, 1, 0) & 15, bodyE = 1 + 0.5 * r(), bodyAx = DIRX[bodyD], bodyAz = DIRZ[bodyD];
  const sideS = [W * 0.36, W - 150], sideW = [150, D - 150], sideN = [W - 150, W * 0.50];
  const lenS = sideS[1] - sideS[0], lenW = sideW[1] - sideW[0], lenN = sideN[0] - sideN[1], lenAll = lenS + lenW + lenN;
  const nTip = areaK > 1.5 ? Math.round(lenAll / 800) : 2 + (hash4(ps, 2, 0, 0) % 3 === 0 ? 0 : 1);
  const tipAt = (q, m) => {
    let s = clamp(q, 0, 1) * lenAll;
    if (s < lenS) return [sideS[0] + s, m];
    s -= lenS;
    if (s < lenW) return [W - m, sideW[0] + s];
    s -= lenW;
    return [sideN[0] - s, D - m];
  };
  const spines = [];
  {
    const q0 = 0.05 + 0.2 * r();
    for (let k = 0; k < nTip; k++) {
      const q = k === 0 ? q0 : clamp(q0 + (0.97 - q0) * (k + 0.25 * srnd(ps, 3, k, 0)) / (nTip - 0.4), 0.02, 0.98);
      const m = 135 + 45 * r();
      const tip = tipAt(q, m);
      const dx = tip[0] - hub.x, dz = tip[1] - hub.z, len = Math.sqrt(dx * dx + dz * dz);
      const nx = -dz / len, nz = dx / len;
      const b1 = 0.17 * len * srnd(ps, 4, k, 0), b2 = 0.13 * len * srnd(ps, 4, k, 1);
      const raw = [[hub.x, hub.z], [hub.x + dx * 0.36 + nx * b1, hub.z + dz * 0.36 + nz * b1],
        [hub.x + dx * 0.7 + nx * b2, hub.z + dz * 0.7 + nz * b2], tip];
      const pts = chaikin(raw, 3);
      spines.push({
        k, pts, len, tip,
        r0: minWD * (0.19 + 0.05 * r()), r1: 58 + 34 * r(),
        H: RIDGE[0] + RIDGE[1] * r(), tipH: 0.46 + 0.24 * r(), peakT: 0.38 + 0.26 * r(), gapT: 0.16 + 0.2 * r(), gapK: 0.35 + 0.3 * r(),
        w0: 86 + 24 * r(), w1: 44 + 12 * r(),
      });
    }
  }
  const neck = { ax: -80, az: sMid, bx: hub.x, bz: hub.z, r0: 0.5 * (sB - sA) - 34, r1: R0 * (0.5 + 0.36 * r()) };
  const bays = [];
  const mS = 70, mW = 70, mN = 70, clipK = 0.95 + 0.45 * rnd(ps, 31, 0, 0);
  const out2 = [0, 0];
  function landL(px, pz, hull = false) {
    const dx = px - hub.x, dz = pz - hub.z;
    const bu = (dx * bodyAx + dz * bodyAz) / bodyE, bv = (-dx * bodyAz + dz * bodyAx) * (0.55 + 0.45 * bodyE), d = Math.sqrt(bu * bu + bv * bv);
    const ux = d > 1e-6 ? bu / d : 1, uz = d > 1e-6 ? bv / d : 0;
    let L = R0 * (1 + 0.2 * gnoise(ps, 5, ux * 1.6 + 5.3, uz * 1.6 + 1.7)) - d;
    for (let k = 0; k < spines.length; k++) {
      const S = spines[k];
      polyDist(S.pts, px, pz, out2);
      L = smax(L, lerp(S.r0, S.r1, out2[1]) - out2[0], 50);
    }
    segDist(px, pz, neck.ax, neck.az, neck.bx, neck.bz, out2);
    L = smax(L, lerp(neck.r0, neck.r1, out2[1]) - out2[0], 60);
    L += 24 * gnoise(ps, 6, px / 180, pz / 180) + 10 * gnoise(ps, 7, px / 62, pz / 62);
    const slab = Math.min(pz - sA - 3 + 0.85 * Math.min(px, 140), sB + 30 - pz, 110 - px);
    L = smax(L, slab, 24);
    for (let k = 0; k < bays.length && !hull; k++) {
      const b = bays[k];
      segDist(px, pz, b.ax, b.az, b.bx, b.bz, out2);
      L = smin(L, out2[0] - lerp(b.r0, b.r1, out2[1]), 30);
    }
    const cove = hull ? 10 : 30;
    const kW = W - px - (mW + 8 + 30 * vnoise(ps, 33, 0.5, pz / 150) + 16 * vnoise(ps, 36, 0.5, pz / 47) + cove * scallop(pz / 84 + rnd(ps, 38, 0, 0) + 0.6 * vnoise(ps, 39, 0.5, pz / 230)));
    const kS = pz - (mS + 8 + 30 * vnoise(ps, 32, px / 150, 0.5) + 16 * vnoise(ps, 35, px / 47, 0.5) + cove * scallop(px / 84 + rnd(ps, 38, 1, 0) + 0.6 * vnoise(ps, 40, px / 230, 0.5)));
    const kN = D - pz - (mN + 8 + 30 * vnoise(ps, 34, px / 150, 0.5) + 16 * vnoise(ps, 37, px / 47, 0.5) + cove * scallop(px / 84 + rnd(ps, 38, 2, 0) + 0.6 * vnoise(ps, 41, px / 230, 0.5))) * smooth(px / 170);
    L = Math.min(L, roundIn(kW, kS), roundIn(kW, kN));
    L += 12 * (gnoise(ps, 44, px / 44, pz / 44) - 0.5) * smooth((px - 60) / 120);
    if (pz < sA) { const t = sA - pz; L = Math.min(L, (px - clipK * t - (38 * gnoise(ps, 31, pz / 130, 0.5) + 30 * gnoise(ps, 43, pz / 55, 0.5)) * smooth(t / 80)) * 0.646); }
    return L;
  }
  const coastE = (L) => {
    if (L <= 0) return Math.max(SEA - 15, SEA + (L > -30 ? L * 0.16 : -4.8 + (L + 30) * 0.07));
    if (L < 24) return SEA + L * 0.085;
    if (L < 200) return SEA + 2.04 + (L - 24) * COAST_RISE;
    return Math.min(SEA + 2.04 + 176 * COAST_RISE + 4.5, SEA + 2.04 + 176 * COAST_RISE + (L - 200) * 0.03);
  };
  const ridgeAt = (S, d, t) => {
    const w = lerp(S.w0, S.w1, t);
    if (!(d < w)) return 0;
    let sh = t < S.peakT ? lerp(0.5, 1, smooth(t / S.peakT)) : lerp(1, S.tipH, smooth((t - S.peakT) / (0.93 - S.peakT)));
    sh *= 1 - smooth((t - 0.94) / 0.06);
    sh *= 1 - S.gapK * (1 - sstep(0, 0.07, Math.abs(t - S.gapT)));
    sh *= 1 + 0.2 * vnoise1(ps, 8 + S.k, t * S.len / 70);
    const u = d / w, c = 1 - u * u;
    return S.H * sh * c * c;
  };
  const E = new Float32Array(NP), Lf = new Float32Array(NP), Lh = new Float32Array(NP), T = new Float32Array(NP).fill(-9), R = new Float32Array(NP);
  const ridge = new Float32Array(NP);
  const pxOf = (a) => (a - M) * C, pzOf = (b) => (b - M) * C;
  const nodeOf = (px, pz) => clamp(Math.round(pz / C) + M, 0, npz - 1) * npx + clamp(Math.round(px / C) + M, 0, npx - 1);
  const fillLand = () => {
    for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) { Lf[b * npx + a] = landL(pxOf(a), pzOf(b)); Lh[b * npx + a] = landL(pxOf(a), pzOf(b), true); }
  };
  fillLand();
  for (let it = 0; it < (areaK > 1.5 ? 5 : 2); it++) {
    let n = 0, all = 0;
    for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) { all++; if (Lf[b * npx + a] > 0) n++; }
    if (n >= 0.495 * all) break;
    const k = Math.min(1.12, Math.sqrt(0.515 * all / n));
    R0 *= k; neck.r1 *= k;
    for (const S of spines) { S.r0 *= k; S.r1 *= 0.5 + 0.5 * k; }
    fillLand();
  }
  const gate = cfg.gates.find((g) => g.id === 'wadi') || cfg.gates[cfg.gates.length - 1];
  const head = { x: 0, z: clamp(gate.z - B.z0, sA + 20, sB - 20) };
  const rivers = { x: [], z: [], s: [], zr: [], w: [], dep: [], id: [], list: [], fords: [] };
  const cost = new Float64Array(NP), from = new Int32Array(NP), heap = new Heap(1024);
  const stepA = [1, 1, 0, -1, -1, -1, 0, 1], stepB = [0, 1, 1, 1, 0, -1, -1, -1];
  function route(src, goal, weight) {
    cost.fill(1e18); from.fill(-1); heap.n = 0;
    cost[src] = 0; heap.push(0, src);
    while (heap.n) {
      const i = heap.pop(), c = heap.top;
      if (c > cost[i]) continue;
      if (goal(i)) { const path = []; for (let k = i; k >= 0; k = from[k]) path.push(k); return path.reverse(); }
      const a = i % npx, b = (i - a) / npx;
      for (let d = 0; d < 8; d++) {
        const a2 = a + stepA[d], b2 = b + stepB[d];
        if (a2 < 1 || b2 < 1 || a2 >= npx - 1 || b2 >= npz - 1) continue;
        const j = b2 * npx + a2, wj = weight(j, i);
        if (!(wj < 1e9)) continue;
        const c2 = c + (d & 1 ? 1.4142135623730951 : 1) * C * wj;
        if (c2 < cost[j]) { cost[j] = c2; from[j] = i; heap.push(c2, j); }
      }
    }
    return null;
  }
  const ground = () => {
    for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) {
      const i = b * npx + a, px = pxOf(a), pz = pzOf(b), L = Lf[i];
      let e = coastE(L), rg = 0;
      if (L > -20) {
        for (let k = 0; k < spines.length; k++) {
          const S = spines[k];
          polyDist(S.pts, px, pz, out2);
          rg = Math.max(rg, ridgeAt(S, out2[0], out2[1]));
        }
        const hd = Math.sqrt((px - hub.x) * (px - hub.x) + (pz - hub.z) * (pz - hub.z));
        if (hd < 130) { const u = hd / 130, c = 1 - u * u; rg = Math.max(rg, 14 * c * c); }
        const inland = smooth(L / 26);
        rg *= inland;
        e += rg + inland * smooth(L / 90) * (SWELL[0] * gnoise(ps, 12, px / 230, pz / 230) + SWELL[1] * gnoise(ps, 13, px / 110, pz / 110));
      }
      ridge[i] = rg;
      R[i] = clamp((rg - 8) / 6, 0, 1);
      if (px < 150 && L > 0) {
        let k = smooth(px / 150);
        if (pz < sA) k = Math.max(k, smooth((sA - pz) / 40));
        e = lerp(Math.max(seamAt(B.z0 + clamp(pz, sA, sB)), SEA + 0.6), e, k);
      }
      E[i] = e;
    }
  };
  ground();
  const steepQ = [];
  for (let it = 0; it < 5; it++) {
    let n = 0, q = 0;
    for (let b = 1; b < npz - 1; b++) for (let a = 1; a < npx - 1; a++) {
      const i = b * npx + a;
      if (!(Lf[i] > 0)) continue;
      n++;
      if (R[i] <= 0) continue;
      const gx = (E[i + 1] - E[i - 1]) / (2 * C), gz = (E[i + npx] - E[i - npx]) / (2 * C), g = Math.sqrt(gx * gx + gz * gz);
      if (g > 0.16) q += R[i] * (g - 0.16);
    }
    q /= Math.max(1, n); steepQ.push(q);
    const k4 = Math.sqrt(Math.sqrt(STEEP / Math.max(1e-4, q))), k = clamp(k4 * Math.sqrt(k4), 0.88, 1.25);
    if (it === 4 || (k > 0.985 && k < 1.015)) break;
    for (const S of spines) { S.H *= k; S.w0 *= k; S.w1 *= k; }
    ground();
  }
  const plateaus = [];
  const nPlat = Math.max(1, Math.round(areaK * 0.8));
  for (let k = 0; k < nPlat; k++) {
    let best = -1, bi = -1;
    for (let pass = 0; pass < 2 && bi < 0; pass++) {
      for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) {
        const i = b * npx + a;
        if (!(Lf[i] > 125 - 20 * pass)) continue;
        const px = pxOf(a), pz = pzOf(b);
        if (px < 200 || (Math.abs(pz - head.z) < 130 && px < 420)) continue;
        const hd = Math.sqrt((px - hub.x) * (px - hub.x) + (pz - hub.z) * (pz - hub.z));
        let ok = true;
        if (hd > 70) for (const S of spines) if (polyDist(S.pts, px, pz, out2) < 95 - 25 * pass) { ok = false; break; }
        for (const P of plateaus) { const dx = px - P.x, dz = pz - P.z; if (dx * dx + dz * dz < 420 * 420) ok = false; }
        if (!ok) continue;
        const sc = rnd(ps, 14, a, b + k * 977);
        if (sc > best) { best = sc; bi = i; }
      }
    }
    if (bi < 0) break;
    const a = bi % npx, b = (bi - a) / npx, d = hash4(ps, 15, k, 0) & 15;
    const Rp = clamp(Math.min(Lf[bi] - 38, 106 + 34 * rnd(ps, 15, k, 1)), 80, 140);
    plateaus.push({
      k, x: pxOf(a), z: pzOf(b), R: Rp, bw: Rp / 3.05, ax: DIRX[d], az: DIRZ[d], ecc: 1 + 0.34 * rnd(ps, 15, k, 2),
      foot: Math.min(E[bi] - ridge[bi] * 0.6, SEA + 17), den: null,
    });
  }
  const plateauT = (P, px, pz) => {
    const dx = px - P.x, dz = pz - P.z;
    const u = (dx * P.ax + dz * P.az) / P.ecc, v = (-dx * P.az + dz * P.ax) * (0.5 + 0.5 * P.ecc);
    const d = Math.sqrt(u * u + v * v);
    const ux = d > 1e-6 ? u / d : 1, uz = d > 1e-6 ? v / d : 0;
    let t = (P.R * (1 + 0.2 * gnoise(ps, 16 + P.k, ux * 1.4 + 2.2, uz * 1.4 + 7.1)) - d) / P.bw;
    if (P.den) {
      const ex = px - P.den.cx, ez = pz - P.den.cz, ed = Math.sqrt(ex * ex + ez * ez);
      if (ed < P.den.r) { const q = 1 - ed / P.den.r; t -= 1.1 * q * q * (3 - 2 * q); }
    }
    return t;
  };
  const layPlateaus = () => {
    T.fill(-9);
    for (const P of plateaus) {
      if (!P.den) {
        let dBest = 0, dl = -1e18;
        for (let d = 0; d < 16; d++) {
          const sx = P.x + DIRX[d] * P.R * 1.25, sz = P.z + DIRZ[d] * P.R * 1.25;
          const l = Lf[nodeOf(sx, sz)] + 40 * rnd(ps, 17, P.k, d);
          if (l > dl) { dl = l; dBest = d; }
        }
        let q = 0;
        for (; q < P.R * 2; q += 2) if (plateauT(P, P.x + DIRX[dBest] * q, P.z + DIRZ[dBest] * q) < 0) break;
        P.den = { cx: P.x + DIRX[dBest] * (q - 3), cz: P.z + DIRZ[dBest] * (q - 3), r: 21, dx: DIRX[dBest], dz: DIRZ[dBest] };
      }
      for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) {
        const i = b * npx + a, t = plateauT(P, pxOf(a), pzOf(b));
        if (t > T[i]) T[i] = t;
        if (t > -0.9) {
          const k = smooth((t + 0.9) / 0.9);
          E[i] = lerp(E[i], P.foot, k); ridge[i] *= 1 - k;
          R[i] = Math.max(R[i] * (1 - k), smooth((t + 0.55) / 0.35));
        }
      }
    }
  };
  layPlateaus();
  const inlandW = (j) => {
    const L = Lf[j];
    if (L < 12 || T[j] > -0.75) return 1e12;
    return 1 + 0.45 * Math.max(0, E[j] + 2) + 9 * R[j] + 1.6 * rnd(ps, 18, j, 0) + (L < 70 ? (70 - L) * 0.06 : 0);
  };
  let mouth = null;
  const firstPath = [];
  {
    route(nodeOf(head.x, head.z), () => false, inlandW);
    const want = 900 * Math.sqrt(areaK);
    let best = -1e18;
    for (let b = M + 1; b < npz - M - 1; b++) for (let a = M + 1; a < npx - M - 1; a++) {
      const i = b * npx + a, L = Lf[i];
      if (!(L > -6 && L < 8)) continue;
      const px = pxOf(a), pz = pzOf(b);
      if (pz < sA && px < 260) continue;
      let gx = Lf[i + 1] - Lf[i - 1], gz = Lf[i + npx] - Lf[i - npx];
      const gl = Math.sqrt(gx * gx + gz * gz);
      if (!(gl > 1e-6)) continue;
      gx /= gl; gz /= gl;
      let I = -1;
      for (let q = 2; q <= 7 && I < 0; q++) { const j = nodeOf(px + gx * q * C, pz + gz * q * C); if (cost[j] < 1e17) I = j; }
      if (I < 0) continue;
      let len = 0;
      for (let k = I; from[k] >= 0; k = from[k]) { const d = Math.abs(k - from[k]); len += d === 1 || d === npx ? C : C * 1.4142135623730951; }
      let sc = Math.min(len, want) - 0.8 * Math.max(0, len - want) - 70 * cost[I] / Math.max(C, len) + 240 * rnd(ps, 9, a >> 2, b >> 2) + 40 * rnd(ps, 9, a, b);
      for (const S of spines) {
        const tx = S.tip[0] - px, tz = S.tip[1] - pz;
        if (tx * tx + tz * tz < 150 * 150) sc -= 300;
      }
      if (sc > best) { best = sc; mouth = { px, pz, a, b, nx: gx, nz: gz, I }; }
    }
    if (mouth) for (let k = mouth.I; k >= 0; k = from[k]) firstPath.push(k);
  }
  if (mouth) {
    mouth.bhx = mouth.px + mouth.nx * 78; mouth.bhz = mouth.pz + mouth.nz * 78;
    bays.push({ ax: mouth.px - mouth.nx * 70, az: mouth.pz - mouth.nz * 70, bx: mouth.bhx, bz: mouth.bhz, r0: 50, r1: 26 });
    const nCove = Math.max(1, Math.round(areaK * (1 + (hash4(ps, 10, 0, 0) & 1))));
    for (let k = 0, tries = 0; k < nCove && tries < 40; tries++) {
      const d = hash4(ps, 10, tries, 1) & 15, rr = R0 * 1.02;
      const cx = hub.x + DIRX[d] * rr, cz = hub.z + DIRZ[d] * rr;
      if (cx < 200 || cz < mS + 40 || cx > W - mW - 40 || cz > D - mN - 40) continue;
      const ddx = cx - mouth.px, ddz = cz - mouth.pz;
      if (ddx * ddx + ddz * ddz < 220 * 220) continue;
      const deep = 60 + 90 * rnd(ps, 10, tries, 2), wide = 50 + 55 * rnd(ps, 10, tries, 3);
      const bay = { ax: cx + DIRX[d] * 90, az: cz + DIRZ[d] * 90, bx: cx - DIRX[d] * deep, bz: cz - DIRZ[d] * deep, r0: wide, r1: 24 + 0.3 * wide };
      let ok = true;
      for (const i of firstPath) { const a = i % npx, b = (i - a) / npx; if (segDist(pxOf(a), pzOf(b), bay.ax, bay.az, bay.bx, bay.bz, tmp) < wide + 60) { ok = false; break; } }
      for (const P of plateaus) if (segDist(P.x, P.z, bay.ax, bay.az, bay.bx, bay.bz, tmp) < wide + P.R + 50) ok = false;
      if (!ok) continue;
      bays.push(bay);
      k++;
    }
    fillLand(); ground(); layPlateaus();
  }
  const riverW = (j) => {
    const L = Lf[j];
    if (L < 12) {
      if (L < -12 || !mouth) return 1e12;
      const a = j % npx, b = (j - a) / npx, dx = pxOf(a) - mouth.bhx, dz = pzOf(b) - mouth.bhz;
      if (dx * dx + dz * dz > 70 * 70) return 1e12;
    }
    if (T[j] > -0.75) return 1e12;
    return 1 + 0.45 * Math.max(0, E[j] + 2) + 9 * R[j] + 1.6 * rnd(ps, 18, j, 0) + (L < 70 ? (70 - L) * 0.06 : 0);
  };
  const addRiver = (cells, zHead, zEnd, w0, w1, d0, d1, kind, endPt) => {
    let pts = cells.map((i) => { const a = i % npx, b = (i - a) / npx; return [pxOf(a) + 4.5 * srnd(ps, 19, i, 0), pzOf(b) + 4.5 * srnd(ps, 19, i, 1)]; });
    if (kind === 'main') pts[0] = [head.x - 2, head.z];
    if (endPt) pts.push(endPt);
    pts = chaikin(pts, 2);
    let acc = 0;
    const n = pts.length, sArr = [0];
    for (let i = 1; i < n; i++) { const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1]; acc += Math.sqrt(dx * dx + dz * dz); sArr.push(acc); }
    const id = rivers.list.length, mea = pts.map((p, i) => {
      if (i === 0 || i === n - 1) return p;
      const dx = pts[i + 1][0] - pts[i - 1][0], dz = pts[i + 1][1] - pts[i - 1][1], l = Math.sqrt(dx * dx + dz * dz) || 1;
      const k = 10 * smooth(sArr[i] / 60) * smooth((acc - sArr[i]) / 60) * vnoise1(ps, 20 + id, sArr[i] / 64);
      return [p[0] - dz / l * k, p[1] + dx / l * k];
    });
    pts = chaikin(mea, 1);
    const first = rivers.x.length;
    acc = 0;
    for (let i = 0; i < pts.length; i++) {
      if (i > 0) { const dx = pts[i][0] - pts[i - 1][0], dz = pts[i][1] - pts[i - 1][1]; acc += Math.sqrt(dx * dx + dz * dz); }
      rivers.x.push(pts[i][0]); rivers.z.push(pts[i][1]); rivers.s.push(acc); rivers.id.push(id);
    }
    const S = acc;
    let sSea = S;
    for (let i = first; i < rivers.x.length; i++) if (landL(rivers.x[i], rivers.z[i]) <= 0) { sSea = rivers.s[i]; break; }
    for (let i = first; i < rivers.x.length; i++) {
      const u = sSea > 0 ? Math.min(1, rivers.s[i] / sSea) : 1, v = rivers.s[i] / S;
      rivers.zr.push(Math.max(zEnd, lerp(zHead, zEnd, u)));
      rivers.w.push(lerp(w0, w1, v)); rivers.dep.push(lerp(d0, d1, v) * smooth(rivers.s[i] / 45));
    }
    const rec = { id, kind, first, last: rivers.x.length - 1, S, sSea, zHead, zEnd };
    rivers.list.push(rec);
    return rec;
  };
  let main = null;
  if (mouth) {
    const src = nodeOf(head.x, head.z), bhx = mouth.bhx, bhz = mouth.bhz;
    const path = route(src, (i) => {
      if (!(Lf[i] < 5)) return false;
      const a = i % npx, b = (i - a) / npx, dx = pxOf(a) - bhx, dz = pzOf(b) - bhz;
      return dx * dx + dz * dz < 52 * 52;
    }, riverW);
    if (path) {
      const zHead = seamAt(B.z0 + head.z) - 0.2;
      main = addRiver(path, zHead, SEA, 1.3, 7.2, 0.3, 1.05, 'main', [bhx - mouth.nx * 22, bhz - mouth.nz * 22]);
      main.mouth = mouth;
    }
  }
  const rIdx = () => {
    const ix = new SegIndex(-M * C, -M * C, W + M * C, D + M * C, 64);
    for (let i = 0; i < rivers.x.length - 1; i++) if (rivers.id[i] === rivers.id[i + 1]) ix.add(i, rivers.x[i], rivers.z[i], rivers.x[i + 1], rivers.z[i + 1], 150);
    return ix;
  };
  const q4 = [0, 0, 0, 0];
  function riverNear(ix, px, pz) {
    const list = ix.at(px, pz);
    q4[0] = 1e9;
    if (!list) return 1e9;
    for (let n = 0; n < list.length; n++) {
      const i = list[n], d = segDist(px, pz, rivers.x[i], rivers.z[i], rivers.x[i + 1], rivers.z[i + 1], tmp);
      if (d < q4[0]) { q4[0] = d; q4[1] = i; q4[2] = tmp[1]; q4[3] = rivers.id[i]; }
    }
    return q4[0];
  }
  const carveValley = (rec) => {
    const ix = rIdx();
    for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) {
      const i = b * npx + a, px = pxOf(a), pz = pzOf(b);
      if (riverNear(ix, px, pz) > 140 || q4[3] !== rec.id) continue;
      const k = q4[1], t = q4[2], d = q4[0];
      const zr = lerp(rivers.zr[k], rivers.zr[k + 1], t), floor = zr + 0.55;
      const side = (Math.max(0, d - 11) * 0.15 + Math.max(0, d - 50) * 0.14) * (1 + 3.6 * R[i]);
      const tgt = floor + side;
      if (E[i] > tgt) { E[i] = smin(E[i], tgt, 1.5); if (d < 26) { ridge[i] = Math.min(ridge[i], side); } }
      if (d < 16 && E[i] < floor && Lf[i] > 0) E[i] = floor;
      if (d < 20) R[i] *= smooth(d / 20);
    }
  };
  if (main) carveValley(main);
  const nTrib = main ? Math.max(1, Math.round(areaK * 0.7)) : 0;
  for (let k = 0; k < nTrib; k++) {
    const ix = rIdx();
    let best = -1e18, bi = -1;
    for (let pass = 0; pass < 2 && bi < 0; pass++) for (let b = M + 1; b < npz - M - 1; b++) for (let a = M + 1; a < npx - M - 1; a++) {
      const i = b * npx + a;
      if (!(Lf[i] > 90 - 25 * pass)) continue;
      const foot = T[i] > -0.75 && T[i] < -0.3, flank = ridge[i] > 5 && ridge[i] < 9;
      if (!foot && !flank && pass === 0) continue;
      if (T[i] > -0.3) continue;
      const d = riverNear(ix, pxOf(a), pzOf(b));
      if (d < 120 - 30 * pass || d > 420 + 150 * pass) continue;
      const zr = lerp(rivers.zr[q4[1]], rivers.zr[q4[1] + 1], q4[2]);
      if (E[i] - zr < 3.5 - pass) continue;
      const sc = (foot ? 60 : 0) + Math.min(d, 300) * 0.4 + 90 * rnd(ps, 21, i, k) + (pass ? 6 * (E[i] - zr) : 0);
      if (sc > best) { best = sc; bi = i; }
    }
    if (bi < 0) break;
    const path = route(bi, (i) => {
      const a = i % npx, b = (i - a) / npx;
      if (riverNear(ix, pxOf(a), pzOf(b)) > 13) return false;
      const rec = rivers.list[q4[3]], s = lerp(rivers.s[q4[1]], rivers.s[q4[1] + 1], q4[2]);
      return s > 0.18 * rec.S && s < 0.9 * rec.sSea;
    }, riverW);
    if (!path || path.length < 5) continue;
    const endI = path[path.length - 1], ea = endI % npx, eb = (endI - ea) / npx;
    riverNear(ix, pxOf(ea), pzOf(eb));
    const jk = q4[1], jt = q4[2];
    const jx = lerp(rivers.x[jk], rivers.x[jk + 1], jt), jz = lerp(rivers.z[jk], rivers.z[jk + 1], jt), jzr = lerp(rivers.zr[jk], rivers.zr[jk + 1], jt);
    path.pop();
    const rec = addRiver(path, E[bi] - 0.45, jzr, 0.9, 2.6, 0.22, 0.5, 'trib', [jx, jz]);
    rec.spring = { px: pxOf(bi % npx), pz: pzOf((bi - bi % npx) / npx) };
    rec.joins = { id: q4[3], x: jx, z: jz };
    carveValley(rec);
  }
  const ponds = [];
  {
    const ix = rIdx();
    const nPond = Math.max(1, Math.round(areaK));
    for (let k = 0; k < nPond; k++) {
      let best = -1e18, bi = -1;
      for (let pass = 0; pass < 3 && bi < 0; pass++) for (let b = M + 2; b < npz - M - 2; b++) for (let a = M + 2; a < npx - M - 2; a++) {
        const i = b * npx + a;
        if (!(Lf[i] > 105 - 25 * pass) || R[i] > 0.05 + 0.1 * pass || T[i] > -1.1 || ridge[i] > 2.5 + 2 * pass) continue;
        const px = pxOf(a), pz = pzOf(b);
        if (px < 170 - 40 * pass || riverNear(ix, px, pz) < 115 - 30 * pass) continue;
        let ok = true;
        for (const P of ponds) { const dx = px - P.x, dz = pz - P.z; if (dx * dx + dz * dz < 300 * 300) ok = false; }
        if (!ok) continue;
        const lee = Math.max(ridge[nodeOf(px + 80, pz)], ridge[nodeOf(px + 60, pz + 50)], ridge[nodeOf(px + 60, pz - 50)]);
        const sc = Math.min(lee, 14) * 6 + 70 * rnd(ps, 22, i, k) - 0.04 * Math.abs(Lf[i] - 180);
        if (sc > best) { best = sc; bi = i; }
      }
      if (bi < 0) break;
      const a = bi % npx, b = (bi - a) / npx;
      ponds.push({ k: ponds.length, x: pxOf(a) + 5 * srnd(ps, 23, k, 0), z: pzOf(b) + 5 * srnd(ps, 23, k, 1), r: 15 + 6 * rnd(ps, 23, k, 2), depth: 1.7, level: 0, made: true });
    }
    for (const P of ponds) {
      const base = E[nodeOf(P.x, P.z)];
      P.level = base - 0.9;
      for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) {
        const dx = pxOf(a) - P.x, dz = pzOf(b) - P.z, d = Math.sqrt(dx * dx + dz * dz);
        if (d < 80) { const i = b * npx + a; E[i] = lerp(P.level + 0.45, E[i], smooth((d - P.r - 6) / 52)); R[i] *= smooth((d - P.r) / 40); }
      }
    }
  }
  {
    const F = new Float32Array(NP).fill(1e9), done = new Uint8Array(NP), ix = rIdx();
    heap.n = 0;
    for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) {
      const i = b * npx + a, px = pxOf(a), pz = pzOf(b);
      let drain = Lf[i] <= 0 || a === 0 || b === 0 || a === npx - 1 || b === npz - 1 || riverNear(ix, px, pz) < 13 || px < 20;
      for (const P of ponds) { const dx = px - P.x, dz = pz - P.z; if (dx * dx + dz * dz < P.r * P.r) drain = true; }
      if (drain) { F[i] = E[i]; done[i] = 1; heap.push(E[i], i); }
    }
    let filled = 0, deepest = 0;
    while (heap.n) {
      const i = heap.pop(), a = i % npx, b = (i - a) / npx;
      for (let d = 0; d < 8; d++) {
        const a2 = a + stepA[d], b2 = b + stepB[d];
        if (a2 < 0 || b2 < 0 || a2 >= npx || b2 >= npz) continue;
        const j = b2 * npx + a2;
        if (done[j]) continue;
        done[j] = 1;
        const f = Math.max(E[j], F[i] + 0.004);
        if (f > E[j]) { filled++; if (f - E[j] > deepest) deepest = f - E[j]; }
        F[j] = f; heap.push(f, j);
      }
    }
    for (let i = 0; i < NP; i++) if (F[i] < 1e8 && F[i] > E[i]) E[i] = F[i];
    rivers.filled = filled; rivers.deepestHollow = deepest;
  }
  const tors = [];
  {
    const ix = rIdx(), TC = 100;
    for (let cb = 0; cb * TC < D; cb++) for (let ca = 0; ca * TC < W; ca++) {
      if (rnd(ps, 26, ca, cb) > 0.9) continue;
      const px = (ca + 0.15 + 0.7 * rnd(ps, 27, ca, cb)) * TC, pz = (cb + 0.15 + 0.7 * rnd(ps, 28, ca, cb)) * TC;
      const i = nodeOf(px, pz);
      if (!(Lf[i] > 36) || T[i] > -1.2 || ridge[i] > 5 || px < 70 || riverNear(ix, px, pz) < 34) continue;
      let ok = true;
      for (const P of ponds) { const dx = px - P.x, dz = pz - P.z; if (dx * dx + dz * dz < 55 * 55) ok = false; }
      if (!ok) continue;
      const big = rnd(ps, 29, ca, cb);
      tors.push({ k: tors.length, x: px, z: pz, r: 12 + 13 * big, h: 7 + 9 * big * (0.6 + 0.4 * rnd(ps, 30, ca, cb)) });
    }
  }
  const stacks = [];
  for (const S of spines) {
    const n = S.pts.length, a = S.pts[n - 3], b = S.pts[n - 1];
    let dx = b[0] - a[0], dz = b[1] - a[1];
    const l = Math.sqrt(dx * dx + dz * dz) || 1;
    dx /= l; dz /= l;
    { const t = 0.85 * srnd(ps, 24, S.k, 11), ex = dx - dz * t, ez = dz + dx * t, el = Math.sqrt(ex * ex + ez * ez); dx = ex / el; dz = ez / el; }
    let q = 0;
    const off = -22 - 14 * rnd(ps, 24, S.k, 12);
    for (; q < 220; q += 3) if (landL(b[0] + dx * q, b[1] + dz * q) < off) break;
    const cx = b[0] + dx * q, cz = b[1] + dz * q;
    if (landL(cx, cz) > -18 || landL(cx, cz) < -44) continue;
    stacks.push({ k: stacks.length, x: cx, z: cz, r: 6.5 + 2.5 * rnd(ps, 24, S.k, 0), top: SEA + 7 + 4.5 * rnd(ps, 24, S.k, 1), spine: S.k, great: false });
    const sx = cx - dz * (15 + 6 * rnd(ps, 24, S.k, 2)) - dx * 8, sz = cz + dx * (15 + 6 * rnd(ps, 24, S.k, 2)) - dz * 8;
    if (landL(sx, sz) < -10 && landL(sx, sz) > -46) stacks.push({ k: stacks.length, x: sx, z: sz, r: 3.6 + 1.6 * rnd(ps, 24, S.k, 3), top: SEA + 4 + 3 * rnd(ps, 24, S.k, 4), spine: S.k, great: false });
  }
  if (stacks.length) {
    let g = 0;
    for (let i = 1; i < stacks.length; i++) if (stacks[i].r > 6 && (stacks[g].r <= 6 || spines[stacks[i].spine].H * spines[stacks[i].spine].tipH > spines[stacks[g].spine].H * spines[stacks[g].spine].tipH)) g = i;
    stacks[g].great = true; stacks[g].r = 10.5; stacks[g].top = SEA + 16.5;
  }
  const F4 = new Float32Array(NP * 4), Hull = Lh, Etot = new Float32Array(NP);
  for (let i = 0; i < NP; i++) {
    F4[i * 4] = E[i]; F4[i * 4 + 1] = Lf[i]; F4[i * 4 + 2] = T[i]; F4[i * 4 + 3] = R[i];
    Etot[i] = E[i] + (T[i] >= 0 ? OUTER297.bench * Math.min(3, Math.floor(T[i]) + 1) : 0);
  }
  const gravelDepth = clamp((200 + 70 * r()) * Math.sqrt(areaK), 150, 0.3 * W);
  const ixAll = rIdx();
  return {
    seed: seed >>> 0, attempt, ps, cfg, bounds: B, W, D, C, M, npx, npz, NP, areaK,
    F4, Hull, Etot, ridge, hub, spines, neck, bays, plateaus, rivers, ponds, stacks, tors, mouth, head, main,
    knob: { coastBand: 70, riverBand: 35, rockBias: 0 },
    seamTab, seamAt, gravelDepth, landL, plateauT, pxOf, pzOf, nodeOf, route,
    riverNear: (px, pz) => riverNear(ixAll, px, pz), steepQ, rq: q4, relief: null, features: [],
    places: [], landmarks: [], hunts: [], trails: null, groves: [],
  };
}
