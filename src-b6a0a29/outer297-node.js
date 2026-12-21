import { hash4, rnd, srnd, clamp, lerp, smooth, sstep, ramp, gnoise, vnoise, segDist } from './outer297-hash.js';
import { OUTER297, SEA, SegIndex } from './outer297-plan.js';
import { makeRelief } from './outer297-relief.js';
export const BIOME = { coast: 0, river: 1, rock: 2, gravel: 3, grass: 4 };
export const BIOME_NAMES = ['海岸', '川筋・湿地', '岩の台地', '礫漠', '草原・疎林'];
export const BIOME_KEYS = ['coast', 'river', 'rock', 'gravel', 'grass'];
export const FACIES = [
  ['砂浜', '崖浜', '岩礁'],
  ['浅瀬', '葦原', '河畔林'],
  ['岩棚', 'がれ場', '松の岩場'],
  ['礫原', '小砂丘', '骨の原'],
  ['草原', '疎林', '笹原'],
];
export const MAT = { sand: 0, shingle: 1, mud: 2, gravel: 3, hardpan: 4, dune: 5, grass: 6, litter: 7, rock: 8, scree: 9, cobble: 10, trail: 11, seabed: 12, reef: 13 };
export const MAT_NAMES = ['sand', 'shingle', 'mud', 'gravel', 'hardpan', 'dune', 'grass', 'litter', 'rock', 'scree', 'cobble', 'trail', 'seabed', 'reef'];
const FW = 96, FH = 84;
const OCT = [96, 48, 24, 12, 6];
const AMP = [3.7, 1.8, 0.75, 0.3, 0.12];
const AMP_Q = [3.7, 2, 0.7, 0.13, 0.05];
const TER = 8, TER_L = 0.22;
const TS = 2.8, TG = 0.82;
const FACE = 1.85;
const SHEER = [0.15, 0.22, -0.3];
const DUNE_A = [2.6, 5];
const WADE = 1.2;
export function makeNode(plan) {
  const { ps, W, D, C, M, npx, npz, F4, Hull, rivers, ponds, stacks, tors, bounds, knob } = plan;
  const st = OUTER297.step, BENCH = OUTER297.bench;
  const sA = plan.cfg.seam.z0 - bounds.z0, sB = plan.cfg.seam.z1 - bounds.z0, BLEND = plan.cfg.seam.blend;
  const seamExact = plan.cfg.seamExact ? plan.cfg.seamHeight : null;
  const facOff = [0, 1, 2, 3, 4].map((b) => hash4(ps, 42, b, 0) % 3);
  let cE = 0, cL = 0, cT = 0, cR = 0, cH = 0, cTn = -9, kRock = 0, bio = 0, fCol = 0, fEdge = 0, nbv = 0;
  let rD = 1e9, rZ = 0, rW = 0, rDep = 0, rS = 0, rId = -1, mCoast = 0, mRiver = 0, mGravel = 0, dWat = 1e9, fDune = 0, fDelta = 0;
  const RLF = makeRelief(plan), rl = RLF.out;
  const dT = plan.plateaus.length ? BENCH * 1.25 / FACE / plan.plateaus[0].bw : 0.12;
  const NS = 16;
  function samplePlan(px, pz) {
    const fa = px / C + M, fb = pz / C + M;
    const ia = Math.floor(fa), ib = Math.floor(fb), ta = fa - ia, tb = fb - ib;
    const a2 = ta * ta, a3 = a2 * ta, b2 = tb * tb, b3 = b2 * tb;
    const wa0 = (1 - 3 * ta + 3 * a2 - a3) / 6, wa1 = (3 * a3 - 6 * a2 + 4) / 6, wa2 = (-3 * a3 + 3 * a2 + 3 * ta + 1) / 6, wa3 = a3 / 6;
    const wb0 = (1 - 3 * tb + 3 * b2 - b3) / 6, wb1 = (3 * b3 - 6 * b2 + 4) / 6, wb2 = (-3 * b3 + 3 * b2 + 3 * tb + 1) / 6, wb3 = b3 / 6;
    const x0 = clamp(ia - 1, 0, npx - 1) * 4, x1 = clamp(ia, 0, npx - 1) * 4, x2 = clamp(ia + 1, 0, npx - 1) * 4, x3 = clamp(ia + 2, 0, npx - 1) * 4;
    let e = 0, l = 0, t = 0, r = 0, hl = 0;
    for (let k = 0; k < 4; k++) {
      const row = clamp(ib - 1 + k, 0, npz - 1) * npx * 4, wb = k === 0 ? wb0 : k === 1 ? wb1 : k === 2 ? wb2 : wb3;
      const p0 = row + x0, p1 = row + x1, p2 = row + x2, p3 = row + x3;
      hl += wb * (wa0 * Hull[p0 >> 2] + wa1 * Hull[p1 >> 2] + wa2 * Hull[p2 >> 2] + wa3 * Hull[p3 >> 2]);
      e += wb * (wa0 * F4[p0] + wa1 * F4[p1] + wa2 * F4[p2] + wa3 * F4[p3]);
      l += wb * (wa0 * F4[p0 + 1] + wa1 * F4[p1 + 1] + wa2 * F4[p2 + 1] + wa3 * F4[p3 + 1]);
      t += wb * (wa0 * F4[p0 + 2] + wa1 * F4[p1 + 2] + wa2 * F4[p2 + 2] + wa3 * F4[p3 + 2]);
      r += wb * (wa0 * F4[p0 + 3] + wa1 * F4[p1 + 3] + wa2 * F4[p2 + 3] + wa3 * F4[p3 + 3]);
    }
    cE = e; cL = l; cT = t; cR = r; cH = hl;
  }
  let rIx = null;
  const tmp = [0, 0];
  function indexRivers() {
    rIx = new SegIndex(-64, -64, W + 64, D + 64, 16);
    for (let i = 0; i < rivers.x.length - 1; i++) {
      if (rivers.id[i] === rivers.id[i + 1]) rIx.add(i, rivers.x[i], rivers.z[i], rivers.x[i + 1], rivers.z[i + 1], 80);
    }
  }
  indexRivers();
  function riverQ(px, pz) {
    rD = 1e9; rId = -1;
    const list = rIx.at(px, pz);
    if (!list) return;
    let bi = -1, bt = 0;
    for (let n = 0; n < list.length; n++) {
      const i = list[n], d = segDist(px, pz, rivers.x[i], rivers.z[i], rivers.x[i + 1], rivers.z[i + 1], tmp);
      if (d - (rivers.w[i] > 3 ? 0.01 : 0) < rD) { rD = d; bi = i; bt = tmp[1]; }
    }
    if (bi < 0) return;
    rZ = lerp(rivers.zr[bi], rivers.zr[bi + 1], bt); rW = lerp(rivers.w[bi], rivers.w[bi + 1], bt);
    rDep = lerp(rivers.dep[bi], rivers.dep[bi + 1], bt); rS = lerp(rivers.s[bi], rivers.s[bi + 1], bt); rId = rivers.id[bi];
  }
  let fKeyA = 1e9, fKeyR = 1e9;
  const fsx = new Float64Array(9), fsz = new Float64Array(9), fsc = new Int32Array(9);
  function faciesQ(px, pz) {
    const kr = Math.floor(pz / FH), ka = Math.floor(px / (FW / 2));
    if (kr !== fKeyR || ka !== fKeyA) {
      fKeyR = kr; fKeyA = ka;
      let n = 0;
      for (let rr = kr - 1; rr <= kr + 1; rr++) {
        const off = rr & 1 ? FW / 2 : 0, c0 = Math.floor((px - off) / FW);
        for (let cc = c0 - 1; cc <= c0 + 1; cc++, n++) {
          fsx[n] = off + (cc + 0.5 + 0.28 * srnd(ps, 40, cc, rr)) * FW;
          fsz[n] = (rr + 0.5 + 0.28 * srnd(ps, 41, cc, rr)) * FH;
          const q = cc - ((rr - (rr & 1)) >> 1);
          fsc[n] = (((q - rr) % 3) + 3) % 3;
        }
      }
    }
    let d1 = 1e18, d2 = 1e18, b = 0;
    for (let n = 0; n < 9; n++) {
      const dx = px - fsx[n], dz = pz - fsz[n], d = dx * dx + dz * dz;
      if (d < d1) { d2 = d1; d1 = d; b = n; } else if (d < d2) d2 = d;
    }
    fCol = fsc[b];
    fEdge = (Math.sqrt(d2) - Math.sqrt(d1)) * 0.5;
  }
  const torIx = new SegIndex(-64, -64, W + 64, D + 64, 32);
  for (const t of tors) torIx.add(t.k, t.x, t.z, t.x, t.z, t.r);
  const WX = OUTER297.wind[0], WZ = OUTER297.wind[1];
  function dune(px, pz) {
    const u = px * WX + pz * WZ, v = -px * WZ + pz * WX;
    const warp = 16 * (vnoise(ps, 50, v / 60, u / 210) - 0.5) + 6 * (vnoise(ps, 51, v / 21, u / 90) - 0.5);
    const f0 = (u + warp) / 38, f = f0 - Math.floor(f0), sk = 0.72;
    const p = f < sk ? smooth(f / sk) : 1 - smooth((f - sk) / (1 - sk));
    return (0.5 + 2.1 * vnoise(ps, 52, px / 120, pz / 120)) * p;
  }
  function duneBig(px, pz) {
    const u = px * WX + pz * WZ, v = -px * WZ + pz * WX;
    const f0 = (u + 30 * (vnoise(ps, 50, v / 52, u / 130) - 0.5) + 9 * (vnoise(ps, 51, v / 21, u / 60) - 0.5)) / 34, f = f0 - Math.floor(f0);
    const A = (DUNE_A[0] + DUNE_A[1] * vnoise(ps, 52, px / 120, pz / 120)) * (0.4 + 1.1 * vnoise(ps, 55, v / 36, Math.floor(f0))), fs = clamp(A * 1.25 / (0.7 * 34), 0.06, 0.42);
    return A * (f < 1 - fs ? smooth(f / (1 - fs)) : 1 - ramp((f - (1 - fs)) / fs));
  }
  function core(px, pz) {
    samplePlan(px, pz);
    nbv = gnoise(ps, 11, px / 70, pz / 70);
    riverQ(px, pz);
    dWat = rD - rW;
    for (let k = 0; k < ponds.length; k++) {
      const P = ponds[k], dx = px - P.x, dz = pz - P.z, d = Math.sqrt(dx * dx + dz * dz) - P.r;
      if (d < dWat) dWat = d;
    }
    faciesQ(px + 30 * gnoise(ps, 16, px / 95, pz / 95) + 9 * gnoise(ps, 14, px / 29, pz / 29), pz + 30 * gnoise(ps, 13, px / 95 + 31.7, pz / 95 + 11.3) + 9 * gnoise(ps, 15, px / 29, pz / 29));
    let mRock = smooth((cR + 0.16 * nbv - 0.38) / 0.24), torH = 0;
    const tl = torIx.at(px, pz);
    if (tl) {
      let tm = 0;
      for (let n = 0; n < tl.length; n++) {
        const t = tors[tl[n]], dx = px - t.x, dz = pz - t.z, d2 = dx * dx + dz * dz;
        if (d2 >= t.r * t.r) continue;
        const d = Math.sqrt(d2), ux = d > 0.01 ? dx / d : 1, uz = d > 0.01 ? dz / d : 0, o = t.k * 5.3;
        const q = gnoise(ps, 88, ux * 1.5 + o + 2.4, uz * 1.5 + 6.6), side = gnoise(ps, 89, ux * 0.8 + o + 1.6, uz * 0.8 + 3.7);
        const e = t.r * (0.84 + 0.2 * q + 0.22 * gnoise(ps, 93, px / 8, pz / 8) * (d / t.r)) - d;
        if (e <= 0) continue;
        const gr = lerp(1.3, 2.7, sstep(-0.35, -0.1, side)), h1 = t.h * (0.42 + 0.2 * q), sh = 3.6 * smooth(0.5 + 2 * side);
        torH += h1 * ramp(e * gr / (1.25 * h1)) + (t.h - h1) * ramp((e - h1 / gr - sh) * gr / (1.25 * (t.h - h1)));
        const b = Math.min(1, e / 5); if (b > tm) tm = b;
      }
      if (tm > 0) mRock = Math.max(mRock, smooth(tm * 2.5));
    }
    const rockB = knob.rockBias > 0 && cT < -0.5 ? Math.min(mRock, smooth((cR + 0.16 * nbv - 0.38 - knob.rockBias) / 0.24) + (torH > 0 ? mRock : 0)) : mRock;
    mCoast = 1 - smooth((cL - (knob.coastBand - 18) - 12 * nbv) / 36);
    mRiver = 1 - smooth((dWat - (knob.riverBand - 13) - 8 * nbv) / 26);
    const gd = plan.gravelDepth + 55 * (vnoise(ps, 12, pz / 150, 0.5) * 2 - 1) + 30 * nbv;
    mGravel = 1 - smooth((px - gd + 25) / 50);
    kRock = mRock * smooth(cL / 10);
    cTn = cT > -0.6 ? cT + 0.2 * gnoise(ps, 70, px / 85, pz / 85) : cT;
    if (cL <= 0) bio = 0;
    else if (rockB >= 0.5 && (cL > 26 || cTn > -0.25)) bio = 2;
    else if (mRiver >= 0.5) bio = 1;
    else if (mCoast >= 0.5) bio = 0;
    else if (mGravel >= 0.5) bio = 3;
    else bio = 4;
    let S = 0, Q = 0;
    for (let o = 0; o < 5; o++) {
      const g = gnoise(ps, 60 + o, px / OCT[o], pz / OCT[o]);
      S += AMP[o] * g; Q += AMP_Q[o] * (0.55 - 1.3 * Math.abs(g));
    }
    const fw = sstep(0, 14, fEdge), gf = (fCol + facOff[4]) % 3, vf = (fCol + facOff[3]) % 3;
    let amp = lerp(1 + ((gf === 0 ? 0.8 : gf === 1 ? 1.1 : 1.5) - 1) * fw, 0.45 + ((vf === 0 ? 0.25 : 0.5) - 0.45) * fw, mGravel) * lerp(1, 0.3, mCoast) * lerp(1, 0.25, mRiver);
    if (cL < 8) amp *= lerp(0.25, 1, smooth(Math.abs(cL - 8) / 30));
    const bench = cTn > -0.3 ? 0.4 : 1;
    let pre = cE + torH + (1 - mRock) * amp * S + mRock * bench * (0.6 * S + 1.5 * Q) * smooth(cL / 18);
    const dk = mGravel * (1 - mRiver) * (1 - mCoast) * (1 - mRock);
    if (dk > 0.01) {
      const duneF = (fCol + facOff[3]) % 3 === 1 ? sstep(0, 14, fEdge) : 0;
      pre += dk * (0.3 * (1 - duneF) * dune(px, pz) + (duneF > 0 ? duneF * duneBig(px, pz) : 0));
    }
    RLF.at(px, pz, cL);
    fDune = rl.dune;
    const p0 = pre;
    pre += rl.add * (1 - 0.7 * mRiver);
    if (rl.cut < pre) pre = rl.cut;
    fDelta = pre - p0;
    return pre;
  }
  let tIx = null, TR = null;
  let tD = 1e9, tH = 0;
  function setTrails(tr) {
    TR = tr; tIx = null;
    if (!tr || !tr.segA.length) return;
    tIx = new SegIndex(-64, -64, W + 64, D + 64, 16);
    for (let i = 0; i < tr.segA.length; i++) {
      const a = tr.segA[i], b = tr.segB[i];
      tIx.add(i, tr.x[a], tr.z[a], tr.x[b], tr.z[b], 7);
    }
  }
  function trailQ(px, pz) {
    tD = 1e9;
    if (!tIx) return;
    const list = tIx.at(px, pz);
    if (!list) return;
    for (let n = 0; n < list.length; n++) {
      const i = list[n], a = TR.segA[i], b = TR.segB[i];
      const d = segDist(px, pz, TR.x[a], TR.z[a], TR.x[b], TR.z[b], tmp);
      if (d < tD) { tD = d; tH = lerp(TR.h[a], TR.h[b], tmp[1]); }
    }
  }
  const seamAtZ = (pz) => {
    const zc = bounds.z0 + clamp(pz, 0, D);
    return seamExact ? Math.fround(seamExact(zc)) : plan.seamAt(zc);
  };
  function post(px, pz, pre, g, trails) {
    let h = pre;
    if (kRock > 0.01) {
      const e = kRock * sstep(0.16, 0.28, g);
      if (e > 0) {
        const ph = 1.6 * gnoise(ps, 21, px / 55, pz / 55);
        const t = (pre + ph) / TER, f = Math.floor(t), r = t - f;
        const fr = (fCol + facOff[2]) % 3;
        const sv = 0.5 + SHEER[0] + 0.5 * gnoise(ps, 22, px / 60, pz / 60) + sstep(0, 14, fEdge) * (fr === 0 ? SHEER[1] : fr === 1 ? SHEER[2] : 0);
        const tg = 0.76 + 0.54 * sstep(0.515, 0.545, sv) + 0.9 * sstep(0.545, 0.585, sv);
        const a = g < tg ? (tg - g) / (tg - g * TER_L) : 0;
        const r2 = r < a ? TER_L * r : TER_L * a + (1 - TER_L * a) * (r - a) / (1 - a);
        h = TER * (f + r + e * (r2 - r)) - ph;
      }
    }
    if (rD < 78 && cL > 20 && kRock < 0.6 && cTn < -0.5 && g > 0.06) {
      const hr = h - rZ - 0.9;
      if (hr > 0.3 && hr < 13) {
        const e = (1 - kRock / 0.6) * sstep(5, 12, rD - rW) * (1 - sstep(62, 76, rD)) * sstep(0.06, 0.12, g) * (1 - sstep(10, 13, hr));
        const t = (hr + 1.1 * gnoise(ps, 23, px / 80, pz / 80) + 1.1) / TS, r = t - Math.floor(t);
        const a = g < TG ? (TG - g) / (TG - g * 0.12) : 0;
        h += e * TS * ((r < a ? 0.12 * r : 0.12 * a + (1 - 0.12 * a) * (r - a) / (1 - a)) - r);
      }
    }
    if (cTn >= -dT) {
      const fl = Math.floor(cTn), fr = cTn - fl, lv = Math.min(3, fl + 1), tilt = lv > 0 && lv < 3 ? 0.5 : 0;
      h += BENCH * lv + tilt * fr + (lv < 3 && fr > 1 - dT ? (BENCH - tilt) * ramp((fr - (1 - dT)) / dT) : 0);
    }
    if (cL > -30 && cL < 90) {
      const cf = (fCol + facOff[0]) % 3, wf = sstep(0, 6, fEdge) * (1 - kRock) * (1 - mRiver);
      if (cf === 0 && wf > 0 && cL > 26 && cL < 62) {
        const u = (cL - 44) / 18, c = 1 - u * u;
        h += 1.7 * wf * c * c * (0.4 + vnoise(ps, 87, px / 30, pz / 30)) * (1 - mGravel);
      } else if (cf === 1 && wf > 0) {
        const lb = 15 + 5 * nbv;
        const u = cL > lb + 10 ? 9 : cL < lb - 8 ? 0 : (RLF.cliffL(px, pz, cL) - lb) / 2.4;
        if (u > 0) h += 4.2 * wf * ramp(u) * (1 - smooth((cL - lb) / 70)) * smooth((px - 20) / 60);
      } else if (cf === 2 && wf > 0 && cL < 14) {
        const zw = smooth((cL + 28) / 8) * smooth((14 - cL) / 6) * wf * sstep(4, 26, fEdge);
        if (zw > 0) {
          const shelf = SEA + 0.15 + 0.7 * (vnoise(ps, 80, px / 6, pz / 6) - 0.5) - 3 * (1 - zw);
          if (shelf > h) h = shelf;
          const ci = Math.floor(px / 12), cj = Math.floor(pz / 12);
          if (zw > 0.6 && rnd(ps, 81, ci, cj) < 0.3) {
            const ex = px - (ci + 0.3 + 0.4 * rnd(ps, 82, ci, cj)) * 12, ez = pz - (cj + 0.3 + 0.4 * rnd(ps, 83, ci, cj)) * 12;
            const rr = 1.8 + 1.8 * rnd(ps, 84, ci, cj);
            if (ex * ex + ez * ez < rr * rr) h = Math.max(h, SEA + 2.2 + 3.4 * rnd(ps, 85, ci, cj));
          }
        }
      }
    }
    if (cH < -44 && cH > -66) {
      const u = (cH + 55) / 11, rb = 1 - u * u;
      if (rb > 0) { const top = SEA - 0.5 + 0.85 * vnoise(ps, 86, px / 9, pz / 9) - 6 * (1 - rb); if (top > h) h = top; }
    }
    for (let k = 0; k < stacks.length; k++) {
      const S = stacks[k], dx = px - S.x, dz = pz - S.z, d2 = dx * dx + dz * dz;
      if (d2 < S.r * S.r) {
        const d = Math.sqrt(d2);
        const top = S.great && d > S.r * 0.56 ? SEA + (S.top - SEA) * 0.5 : S.top - 0.6 * (d / S.r);
        if (top > h) h = top;
      }
    }
    for (let k = 0; k < ponds.length; k++) {
      const P = ponds[k], dx = px - P.x, dz = pz - P.z, d = Math.sqrt(dx * dx + dz * dz);
      if (d < P.r * 1.3 + 10) {
        const rn = P.r * (1 + (d > 0.01 ? 0.2 * gnoise(ps, 31 + k, dx / d * 1.3 + 3.3, dz / d * 1.3 + 8.1) : 0));
        if (d < rn) { const u = d / rn; h = Math.min(h, P.level - P.depth * (1 - u * u)); }
        else if (d < rn + 9) { const t = smooth((d - rn) / 9), hb = P.level + 0.5 * t; h = hb + (Math.max(h, hb) - hb) * t; }
      }
    }
    if (trails && tIx && cL > 2) {
      trailQ(px, pz);
      if (tD < 6.7) h = lerp(h, tH, 1 - smooth((tD - 1.7) / 5));
    }
    if (rD < rW + 24) {
      if (rD < rW) { const u = rD / rW; h = Math.min(h, rZ - rDep * (1 - u * u)); }
      else if (cL > 0) {
        const d = rD - rW;
        if (d < 7) { const t = smooth(d / 7), hb = rZ + 0.9 * t; h = hb + (Math.max(h, hb) - hb) * t; }
        else h = Math.max(h, rZ + 0.9 * (1 - smooth((d - 7) / 17)));
      }
    }
    if (px < BLEND) {
      let k = smooth(px / BLEND);
      if (pz < sA) k = Math.max(k, smooth((sA - pz) / 24));
      else if (pz > sB) k = Math.max(k, smooth((pz - sB) / 24));
      if (k < 1) { const sh = seamAtZ(pz); h = sh + (h - sh) * k; }
    }
    return Math.fround(h);
  }
  const gradFrom = (pe, pw, pn, pss) => {
    const gx = (pe - pw) / (2 * st), gz = (pn - pss) / (2 * st);
    return Math.sqrt(gx * gx + gz * gz);
  };
  const pos = (i) => (i * 4) / 3;
  const needsGrad = () => kRock > 0.01 || (rD < 78 && cL > 20 && cTn < -0.5);
  function height(i, j, trails = true) {
    const px = pos(i), pz = pos(j);
    core(px, pz);
    let g = 0;
    if (needsGrad()) g = gradFrom(core(pos(i + 1), pz), core(pos(i - 1), pz), core(px, pos(j + 1)), core(px, pos(j - 1)));
    const pre = core(px, pz);
    return post(px, pz, pre, g, trails);
  }
  function heightAt(px, pz, trails = true) {
    const fi = px / st, fj = pz / st, i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
    const a = height(i, j, trails), b = height(i + 1, j, trails), c = height(i, j + 1, trails), d = height(i + 1, j + 1, trails);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }
  const Wt = { kind: 0, depth: 0, flowS: 0, river: -1 };
  function water(px, pz, h) {
    samplePlan(px, pz);
    riverQ(px, pz);
    Wt.kind = 0; Wt.depth = 0; Wt.river = -1;
    let y = NaN;
    if (rD < rW && h < rZ) { y = rZ; Wt.kind = 2; Wt.river = rId; Wt.flowS = rS; }
    if (cL < 10 && h < SEA && !(y > SEA)) { y = SEA; Wt.kind = 1; }
    if (y !== y) {
      for (let k = 0; k < ponds.length; k++) {
        const P = ponds[k], dx = px - P.x, dz = pz - P.z;
        if (dx * dx + dz * dz < (P.r * 1.3) * (P.r * 1.3) && h < P.level) { y = P.level; Wt.kind = 3; }
      }
    }
    if (y === y) Wt.depth = y - h;
    return y;
  }
  const info = { biome: 0, facies: 0, mat: 0, L: 0, T: 0, rock: 0, level: 0, dWater: 0, dTrail: 0, sea: false, relief: 0 };
  function describe(px, pz, h, slope) {
    core(px, pz);
    const f = (fCol + facOff[bio]) % 3;
    info.biome = bio; info.facies = f; info.L = cL; info.T = cTn; info.rock = kRock; info.dWater = dWat; info.relief = fDelta;
    info.level = cTn >= 0 ? Math.min(3, Math.floor(cTn) + 1) : 0;
    info.sea = cL < 10 && h < SEA;
    trailQ(px, pz); info.dTrail = tD;
    let m;
    if (info.sea) m = cH < -40 && cH > -70 && h > SEA - 1.3 ? MAT.reef : h > SEA - 0.4 && (fCol + facOff[0]) % 3 === 2 ? MAT.rock : MAT.seabed;
    else if (rD < rW && h < rZ + 0.05) m = MAT.cobble;
    else if (slope > 0.95) m = MAT.rock;
    else if (tD < 1.7 && cL > 2) m = MAT.trail;
    else if (fDune > 0.3 && bio !== 2) m = MAT.dune;
    else if (bio === 0) {
      const cf = f;
      m = cf === 2 ? (cL < 16 ? MAT.rock : MAT.shingle) : cf === 1 ? (RLF.cliffL(px, pz, cL) < 15 + 5 * nbv ? MAT.shingle : MAT.grass) : (cL < 42 + 8 * nbv ? MAT.sand : MAT.grass);
    } else if (bio === 1) m = dWat < 0 ? MAT.mud : f === 0 ? (dWat < 7 ? MAT.cobble : MAT.grass) : f === 1 ? MAT.mud : MAT.litter;
    else if (bio === 2) m = f === 1 ? MAT.scree : f === 2 && slope < 0.3 ? MAT.litter : MAT.rock;
    else if (bio === 3) m = f === 0 ? MAT.gravel : f === 1 ? MAT.dune : MAT.hardpan;
    else m = f === 1 ? MAT.litter : MAT.grass;
    info.mat = m;
    return info;
  }
  function stash(A, k) {
    const o = k * NS;
    A[o] = cL; A[o + 1] = cTn; A[o + 2] = kRock; A[o + 3] = fCol; A[o + 4] = fEdge; A[o + 5] = nbv; A[o + 6] = rD;
    A[o + 7] = rZ; A[o + 8] = rW; A[o + 9] = rDep; A[o + 10] = mRiver; A[o + 11] = bio; A[o + 12] = dWat; A[o + 13] = mCoast; A[o + 14] = cH; A[o + 15] = mGravel;
  }
  function unstash(A, k) {
    const o = k * NS;
    cL = A[o]; cTn = A[o + 1]; kRock = A[o + 2]; fCol = A[o + 3]; fEdge = A[o + 4]; nbv = A[o + 5]; rD = A[o + 6];
    rZ = A[o + 7]; rW = A[o + 8]; rDep = A[o + 9]; mRiver = A[o + 10]; bio = A[o + 11]; dWat = A[o + 12]; mCoast = A[o + 13]; cH = A[o + 14]; mGravel = A[o + 15];
  }
  return {
    NS, core, post, height, heightAt, gradFrom, pos, water, Wt, describe, stash, unstash, setTrails, indexRivers,
    needsGrad, facOff, cliffL: RLF.cliffL, trailQ: (px, pz) => { trailQ(px, pz); return tD; },
    riverQ: (px, pz) => { riverQ(px, pz); return rD - rW; }, riverState: () => ({ d: rD, z: rZ, w: rW, dep: rDep, s: rS, id: rId }),
    planAt: (px, pz) => { samplePlan(px, pz); return { E: cE, L: cL, T: cT, R: cR, H: cH }; },
  };
}
export { WADE };
