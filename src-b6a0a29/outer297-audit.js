import { hash4, rnd, fnvOf, fnv, DIRX, DIRZ } from './outer297-hash.js';
import { BIOME_KEYS, WADE } from './outer297-node.js';
const HORSE = 0.6, WALK = 0.95, CLIMB = 1.73, HORSE_WADE = 0.9, CLIMB_MAX = 22;
export const SLOPE_BAND = { horse: [0.70, 0.82], walk: [0.08, 0.14], scramble: [0.04, 0.08], climb: [0.04, 0.08] };
export function fields297(land) {
  const NX = land.nodesX, NZ = land.nodesZ, N = land.chunkNodes - 1, n = NX * NZ;
  const H = new Float32Array(n), bio = new Uint8Array(n), fac = new Uint8Array(n), mat = new Uint8Array(n);
  const wat = new Float32Array(n), wk = new Uint8Array(n), L = new Float32Array(n), Lh = new Float32Array(n);
  for (let cj = 0; cj < land.chunksZ; cj++) for (let ci = 0; ci < land.chunksX; ci++) {
    const info = land.chunkInfo(ci, cj), c = land.chunk(ci, cj, 0);
    for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) {
      const k = (cj * N + b) * NX + ci * N + a, o = b * (N + 1) + a;
      H[k] = c.h[o]; bio[k] = info.biome[o]; fac[k] = info.facies[o]; mat[k] = info.mat[o];
    }
  }
  const node = land._node;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, px = (i * 4) / 3, pz = (j * 4) / 3;
    wat[k] = node.water(px, pz, H[k]); wk[k] = node.Wt.kind;
    const q = node.planAt(px, pz); L[k] = q.L; Lh[k] = q.H;
  }
  return { NX, NZ, n, st: land.step, H, bio, fac, mat, wat, wk, L, Lh };
}
const DA = [1, 1, 0, -1, -1, -1, 0, 1], DB = [0, 1, 1, 1, 0, -1, -1, -1];
export function audit297(land, opts = {}) {
  const F = opts.fields || fields297(land);
  const { NX, NZ, n, st, H, bio, fac, mat, wat, wk, L, Lh } = F, B = land.bounds, seed = land.seed;
  const DL = [st, st * 1.4142135623730951];
  const fails = [];
  const depth = new Float32Array(n), Heff = new Float32Array(n), afloat = new Uint8Array(n), open = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    const d = wat[k] === wat[k] ? wat[k] - H[k] : 0;
    depth[k] = d > 0 ? d : 0;
    afloat[k] = d > WADE ? 1 : 0;
    Heff[k] = afloat[k] ? wat[k] - WADE : H[k];
    open[k] = Lh[k] > -62 ? 1 : 0;
  }
  const stepOk = (k, m, d, cls) => {
    if (!open[m]) return false;
    if (afloat[k] || afloat[m]) {
      if (cls < 2) return false;
      if (afloat[k] && afloat[m]) return true;
      return Math.abs(Heff[m] - Heff[k]) <= WALK * DL[d & 1];
    }
    if (cls === 0 && (depth[k] > HORSE_WADE || depth[m] > HORSE_WADE)) return false;
    return Math.abs(H[m] - H[k]) <= (cls === 0 ? HORSE : WALK) * DL[d & 1];
  };
  const nodeAt = (x, z) => Math.min(NZ - 1, Math.max(0, Math.round((z - B.z0) / st))) * NX + Math.min(NX - 1, Math.max(0, Math.round((x - B.x0) / st)));
  const starts = land.gates.map((g) => nodeAt(g.x, g.z));
  const queue = new Int32Array(n);
  function flood(cls, from) {
    const seen = new Uint8Array(n);
    let qh = 0, qt = 0;
    if (from) { for (let k = 0; k < n; k++) if (from[k]) { seen[k] = 1; queue[qt++] = k; } }
    else for (const s of starts) if (!seen[s]) { seen[s] = 1; queue[qt++] = s; }
    while (qh < qt) {
      const k = queue[qh++], i = k % NX, j = (k - i) / NX;
      for (let d = 0; d < 8; d++) {
        const i2 = i + DA[d], j2 = j + DB[d];
        if (i2 < 0 || j2 < 0 || i2 >= NX || j2 >= NZ) continue;
        const m = j2 * NX + i2;
        if (!seen[m] && stepOk(k, m, d, cls)) { seen[m] = 1; queue[qt++] = m; }
      }
    }
    return seen;
  }
  const rH = flood(0), rF = flood(1, rH), rS = flood(2, rF);
  const rest = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    if (afloat[k]) { rest[k] = 1; continue; }
    const i = k % NX, j = (k - i) / NX;
    for (let d = 0; d < 8 && !rest[k]; d++) {
      const i2 = i + DA[d], j2 = j + DB[d];
      if (i2 < 0 || j2 < 0 || i2 >= NX || j2 >= NZ) continue;
      if (stepOk(k, j2 * NX + i2, d, 2)) rest[k] = 1;
    }
  }
  const acc = new Float32Array(n).fill(1e9), rC = new Uint8Array(n);
  let maxClimb = 0;
  {
    const cap = 1 << 22, q = new Int32Array(cap), inq = new Uint8Array(n);
    let qh = 0, qt = 0;
    for (let k = 0; k < n; k++) if (rS[k]) { acc[k] = 0; rC[k] = 1; q[qt++ & (cap - 1)] = k; inq[k] = 1; }
    while (qh !== qt) {
      const k = q[qh++ & (cap - 1)]; inq[k] = 0;
      const i = k % NX, j = (k - i) / NX, base = rest[k] ? 0 : acc[k];
      for (let d = 0; d < 8; d++) {
        const i2 = i + DA[d], j2 = j + DB[d];
        if (i2 < 0 || j2 < 0 || i2 >= NX || j2 >= NZ) continue;
        const m = j2 * NX + i2;
        if (!open[m]) continue;
        const a2 = stepOk(k, m, d, 2) ? base : base + Math.abs(Heff[m] - Heff[k]);
        if (a2 > CLIMB_MAX || !(a2 < acc[m] - 1e-4)) continue;
        acc[m] = a2; rC[m] = 1;
        if (a2 > maxClimb) maxClimb = a2;
        if (!inq[m]) { inq[m] = 1; q[qt++ & (cap - 1)] = m; }
      }
    }
  }
  const SETS = { horse: rH, foot: rF, swim: rS, hand: rC };
  const reachedAt = (set, x, z) => {
    const k0 = nodeAt(x, z), i0 = k0 % NX, j0 = (k0 - i0) / NX;
    for (let j = j0 - 2; j <= j0 + 2; j++) for (let i = i0 - 2; i <= i0 + 2; i++) {
      if (i < 0 || j < 0 || i >= NX || j >= NZ) continue;
      if (set[j * NX + i]) return true;
    }
    return false;
  };
  const things = [...land.landmarks, ...land.places, ...land.hunts];
  const missed = [];
  const byClass = { horse: [0, 0], foot: [0, 0], swim: [0, 0], hand: [0, 0] };
  for (const o of things) {
    const ok = reachedAt(SETS[o.reach], o.x, o.z);
    byClass[o.reach][1]++; if (ok) byClass[o.reach][0]++;
    if (!ok) missed.push(`${o.id} ${o.kind} ${o.name} (${o.reach}) at ${o.x.toFixed(0)}, ${o.z.toFixed(0)}`);
  }
  if (missed.length) fails.push('not reached: ' + missed.join(' | '));
  let ground = 0, gH = 0, gF = 0, gC = 0, water = 0, wS = 0;
  const isLand = new Uint8Array(n);
  for (let k = 0; k < n; k++) {
    if (wk[k] !== 1 && L[k] > -12) isLand[k] = 1;
    if (!open[k]) continue;
    if (afloat[k]) { water++; if (rS[k]) wS++; continue; }
    if (L[k] < -12) continue;
    ground++; if (rH[k]) gH++; if (rF[k]) gF++; if (rC[k]) gC++;
  }
  let pocketsSmall = 0, pocketsBig = 0, pocketArea = 0, ledges = 0;
  {
    const lab = new Uint8Array(n);
    for (let s = 0; s < n; s++) {
      if (lab[s] || afloat[s] || !open[s] || rF[s]) continue;
      if (L[s] < -12) continue;
      let qh = 0, qt = 0, any = 0;
      lab[s] = 1; queue[qt++] = s;
      while (qh < qt) {
        const k = queue[qh++], i = k % NX, j = (k - i) / NX;
        if (rC[k]) any = 1;
        for (let d = 0; d < 8; d++) {
          const i2 = i + DA[d], j2 = j + DB[d];
          if (i2 < 0 || j2 < 0 || i2 >= NX || j2 >= NZ) continue;
          const m = j2 * NX + i2;
          if (!lab[m] && !afloat[m] && stepOk(k, m, d, 1)) { lab[m] = 1; queue[qt++] = m; }
        }
      }
      if (any) ledges++;
      else { const a = qt * st * st; pocketArea += a; if (a < 30) pocketsSmall++; else pocketsBig++; }
    }
  }
  if (pocketsSmall) fails.push(`${pocketsSmall} walkable pockets under 30 m2 that nothing reaches`);
  const reach = {
    classes: byClass, missed, walkShare: gF / ground, horseShare: gH / ground, handShare: gC / ground, swimShare: water ? wS / water : 1,
    groundHa: ground * st * st / 1e4, pocketsSmall, pocketsBig, pocketArea, ledges, highestClimb: maxClimb,
  };
  const shares = [0, 0, 0, 0, 0];
  let landN = 0;
  const hs = [];
  for (let k = 0; k < n; k++) if (isLand[k]) { landN++; shares[bio[k]]++; if ((k & 7) === 0) hs.push(H[k]); }
  for (let b = 0; b < 5; b++) shares[b] /= landN;
  hs.sort((a, b) => a - b);
  const pct = (p) => hs[Math.min(hs.length - 1, Math.floor(p * hs.length))];
  let hMin = 1e9, hMax = -1e9;
  for (let k = 0; k < n; k++) if (isLand[k]) { if (H[k] < hMin) hMin = H[k]; if (H[k] > hMax) hMax = H[k]; }
  const slope = [0, 0, 0, 0];
  const cls = new Uint8Array(n);
  let tris = 0, coastEdges = 0;
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const k = j * NX + i, a = H[k], b = H[k + 1], c = H[k + NX], d = H[k + NX + 1];
    if (isLand[k] !== isLand[k + 1]) coastEdges++;
    if (isLand[k] !== isLand[k + NX]) coastEdges++;
    if (!(isLand[k] && isLand[k + 1] && isLand[k + NX] && isLand[k + NX + 1])) { cls[k] = 255; continue; }
    const g1 = Math.sqrt((b - a) * (b - a) + (d - b) * (d - b)) / st, g2 = Math.sqrt((d - c) * (d - c) + (c - a) * (c - a)) / st;
    const c1 = g1 <= HORSE ? 0 : g1 <= WALK ? 1 : g1 < CLIMB ? 2 : 3, c2 = g2 <= HORSE ? 0 : g2 <= WALK ? 1 : g2 < CLIMB ? 2 : 3;
    slope[c1]++; slope[c2]++; tris += 2; cls[k] = Math.max(c1, c2);
  }
  for (let c = 0; c < 4; c++) slope[c] /= tris;
  let scrambleMax = 0;
  {
    const lab = new Uint8Array(n);
    for (let s = 0; s < n; s++) {
      if (lab[s] || cls[s] !== 2) continue;
      let qh = 0, qt = 0;
      lab[s] = 1; queue[qt++] = s;
      while (qh < qt) {
        const k = queue[qh++], i = k % NX, j = (k - i) / NX;
        for (let d = 0; d < 8; d += 2) {
          const i2 = i + DA[d], j2 = j + DB[d];
          if (i2 < 0 || j2 < 0 || i2 >= NX - 1 || j2 >= NZ - 1) continue;
          const m = j2 * NX + i2;
          if (!lab[m] && cls[m] === 2) { lab[m] = 1; queue[qt++] = m; }
        }
      }
      if (qt * st * st > scrambleMax) scrambleMax = qt * st * st;
    }
  }
  const shape = {
    landHa: landN * st * st / 1e4, landShare: landN / n, biomes: Object.fromEntries(BIOME_KEYS.map((k, b) => [k, shares[b]])),
    relief: { min: hMin, p5: pct(0.05), p25: pct(0.25), p50: pct(0.5), p75: pct(0.75), p95: pct(0.95), max: hMax },
    slope: { horse: slope[0], walk: slope[1], scramble: slope[2], climb: slope[3] }, scrambleMaxM2: scrambleMax,
    coastM: coastEdges * st * 0.785, riverM: land.rivers.reduce((s, r) => s + r.lengthOnLand, 0), rivers: land.rivers.length, ponds: land.ponds.length,
  };
  for (const k of BIOME_KEYS) if (shape.biomes[k] < 0.08 || shape.biomes[k] > 0.4) fails.push(`biome ${k} share ${shape.biomes[k].toFixed(3)}`);
  for (const k in SLOPE_BAND) { const v = shape.slope[k]; if (v < SLOPE_BAND[k][0] || v > SLOPE_BAND[k][1]) fails.push(`slope ${k} ${(v * 100).toFixed(1)} % (wanted ${(SLOPE_BAND[k][0] * 100).toFixed(0)}-${(SLOPE_BAND[k][1] * 100).toFixed(0)})`); }
  const win = [];
  {
    const BS = 8, bx = Math.ceil(NX / BS), bz = Math.ceil(NZ / BS), lo = new Float32Array(bx * bz).fill(1e9), hi = new Float32Array(bx * bz).fill(-1e9);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      if (!isLand[k]) continue;
      const o = Math.floor(j / BS) * bx + Math.floor(i / BS);
      if (H[k] < lo[o]) lo[o] = H[k]; if (H[k] > hi[o]) hi[o] = H[k];
    }
    for (let j = 12; j < NZ; j += 24) for (let i = 12; i < NX; i += 24) {
      if (!isLand[j * NX + i]) continue;
      const cb = Math.floor(j / BS), ca = Math.floor(i / BS);
      let mn = 1e9, mx = -1e9;
      for (let b = Math.max(0, cb - 7); b <= Math.min(bz - 1, cb + 7); b++) for (let a = Math.max(0, ca - 7); a <= Math.min(bx - 1, ca + 7); a++) {
        const o = b * bx + a;
        if (lo[o] < mn) mn = lo[o]; if (hi[o] > mx) mx = hi[o];
      }
      win.push(mx - mn);
    }
    win.sort((a, b) => a - b);
  }
  const wq = (p) => (win.length ? win[Math.min(win.length - 1, Math.floor(p * win.length))] : 0);
  shape.relief150 = { n: win.length, min: wq(0), p10: wq(0.1), p50: wq(0.5), p90: wq(0.9) };
  if (wq(0.1) < 6) fails.push(`relief in a 150 m square: 10th percentile ${wq(0.1).toFixed(1)} m (wanted 6)`);
  if (wq(0.5) < 12) fails.push(`relief in a 150 m square: median ${wq(0.5).toFixed(1)} m (wanted 12)`);
  const feats = land.features || [], kinds = {}, featMissed = [];
  for (const f of feats) {
    kinds[f.kind] = (kinds[f.kind] || 0) + 1;
    if (!reachedAt(rC, f.x, f.z)) featMissed.push(`${f.id} ${f.kind} at ${f.x.toFixed(0)}, ${f.z.toFixed(0)}`);
  }
  const features = { n: feats.length, kinds, nKinds: Object.keys(kinds).length, missed: featMissed };
  if (feats.length < 12) fails.push(`features ${feats.length} (wanted 12)`);
  if (features.nKinds < 6) fails.push(`feature kinds ${features.nKinds} (wanted 6)`);
  if (featMissed.length) fails.push('features not reached: ' + featMissed.join(' | '));
  {
    const NEAR = 105, TOL = 6, i230 = Math.ceil(230 / st);
    const run = (len, first) => {
      const off = new Int32Array(len);
      for (let k = 0; k < len; k++) off[k] = first(k);
      let bestRun = 0;
      for (let a = 0; a < len; a++) {
        if (off[a] < 0) continue;
        let mn = off[a], mx = off[a], b = a;
        while (b + 1 < len && off[b + 1] >= 0 && Math.max(mx, off[b + 1]) - Math.min(mn, off[b + 1]) <= TOL) { b++; if (off[b] < mn) mn = off[b]; if (off[b] > mx) mx = off[b]; }
        if (b - a > bestRun) bestRun = b - a;
      }
      return bestRun * st;
    };
    const scan = (at) => { for (let q = 0; q < NEAR; q++) if (isLand[at(q)]) return q; return -1; };
    const south = run(NX, (i) => scan((q) => q * NX + i)), west = run(NZ, (j) => scan((q) => j * NX + NX - 1 - q));
    const north = run(NX - i230, (i) => scan((q) => (NZ - 1 - q) * NX + i + i230));
    let reefOut = 0;
    const ring = (k) => Lh[k] > -66 && Lh[k] < -44;
    for (let q = 0; q < 6; q++) {
      for (let i = 0; i < NX; i++) { if (ring(q * NX + i)) reefOut++; if (i >= i230 && ring((NZ - 1 - q) * NX + i)) reefOut++; }
      for (let j = 0; j < NZ; j++) if (ring(j * NX + NX - 1 - q)) reefOut++;
    }
    shape.box = { straightM: Math.max(south, west, north), south, west, north, reefOut };
    if (shape.box.straightM >= 120) fails.push(`a shore runs straight along the box for ${shape.box.straightM.toFixed(0)} m`);
    if (reefOut) fails.push(`the reef leaves the box (${reefOut} nodes within 8 m of an edge)`);
  }
  let rc = 0;
  const rr = () => rnd(seed, 0xA0D17, rc++, 0);
  const landPoint = () => {
    for (;;) { const k = Math.floor(rr() * n); if (isLand[k] && !afloat[k] && H[k] === H[k]) return k; }
  };
  const far = [], farNoFacies = [];
  for (let p = 0; p < 200; p++) {
    const k = landPoint(), i0 = k % NX, j0 = (k - i0) / NX, x = B.x0 + (i0 * 4) / 3, z = B.z0 + (j0 * 4) / 3;
    let best = 1e9, bestNF = 1e9;
    for (const o of things) { const dx = o.x - x, dz = o.z - z, d = Math.sqrt(dx * dx + dz * dz); if (d < best) best = d; }
    bestNF = best;
    const Rn = 76;
    for (let j = Math.max(0, j0 - Rn); j <= Math.min(NZ - 2, j0 + Rn); j++) for (let i = Math.max(0, i0 - Rn); i <= Math.min(NX - 2, i0 + Rn); i++) {
      const m = j * NX + i, d2 = ((i - i0) * (i - i0) + (j - j0) * (j - j0)) * st * st;
      if (d2 >= bestNF * bestNF) continue;
      const hit = bio[m] !== bio[k] || cls[m] === 3 || (wat[m] === wat[m] && depth[m] > 0.05);
      if (hit) { bestNF = Math.sqrt(d2); if (bestNF < best) best = bestNF; } else if (fac[m] !== fac[k] && d2 < best * best) best = Math.sqrt(d2);
    }
    far.push(best); farNoFacies.push(bestNF);
  }
  const within = (a, d) => a.filter((v) => v <= d).length / a.length, maxOf = (a) => a.reduce((m, v) => Math.max(m, v), 0);
  let walksOk = 0, walksBoundary = 0, walksRelief = 0, walksTried = 0;
  for (let w = 0; w < 40; w++) {
    for (let tries = 0; tries < 400; tries++) {
      const k = landPoint(), i0 = k % NX, j0 = (k - i0) / NX, d = Math.floor(rr() * 16);
      let ok = true, lo = 1e9, hi = -1e9, change = false;
      const key0 = bio[k] * 64 + fac[k] * 16 + mat[k];
      for (let s = 1; s <= 113 && ok; s++) {
        const i = Math.round(i0 + DIRX[d] * s), j = Math.round(j0 + DIRZ[d] * s);
        if (i < 0 || j < 0 || i >= NX || j >= NZ) { ok = false; break; }
        const m = j * NX + i;
        if (!isLand[m] || afloat[m]) { ok = false; break; }
        if (H[m] < lo) lo = H[m]; if (H[m] > hi) hi = H[m];
        if (bio[m] * 64 + fac[m] * 16 + mat[m] !== key0) change = true;
      }
      walksTried++;
      if (!ok) continue;
      if (change) walksBoundary++;
      if (hi - lo >= 4) walksRelief++;
      if (change || hi - lo >= 4) walksOk++;
      break;
    }
  }
  const hAt = (fi, fj) => {
    const i = Math.min(NX - 2, Math.max(0, Math.floor(fi))), j = Math.min(NZ - 2, Math.max(0, Math.floor(fj))), u = fi - i, v = fj - j, k = j * NX + i;
    return (H[k] + (H[k + 1] - H[k]) * u) * (1 - v) + (H[k + NX] + (H[k + NX + 1] - H[k + NX]) * u) * v;
  };
  const sees = (fi, fj, eye, o, up, range, body = 0) => {
    const ti = (o.x - B.x0) / st, tj = (o.z - B.z0) / st, di = ti - fi, dj = tj - fj, dist = Math.sqrt(di * di + dj * dj) * st;
    if (dist > range) return false;
    const top = o.y + up, steps = Math.floor(dist), end = steps - 2 - Math.ceil(body * steps / Math.max(1, dist));
    for (let s = 2; s < end; s++) { const t = s / steps; if (hAt(fi + di * t, fj + dj * t) > eye + (top - eye) * t) return false; }
    return true;
  };
  let sightOk = 0, sightMin = 1e9, sightOkPlaces = 0;
  const sightCounts = [];
  for (let p = 0; p < 24; p++) {
    const k = landPoint(), i0 = k % NX, j0 = (k - i0) / NX, eye = H[k] + 1.7;
    let c = 0;
    for (const o of land.landmarks) if (sees(i0, j0, eye, o, o.up || 3, Math.min(800, 100 * (o.tall || o.up || 3)))) c++;
    for (const o of land.places) if (sees(i0, j0, eye, o, o.up || 1.4, 100 * (o.up || 1.4))) c++;
    for (const o of land.hunts) if (sees(i0, j0, eye, o, o.up || 1.4, 100 * (o.up || 1.4))) c++;
    if (c >= 2) sightOkPlaces++;
    for (const f of land.features || []) for (const o of f.marks || [f]) { if (o.up &&sees(i0, j0, eye, o, o.up, Math.min(800, 100 * (o.tall || o.up)), o.tall ? o.size / 2 : 0)) c++; }
    sightCounts.push(c); if (c >= 2) sightOk++; if (c < sightMin) sightMin = c;
    if (opts.keepSets) (opts.standpoints || (opts.standpoints = [])).push({ x: B.x0 + (i0 * 4) / 3, z: B.z0 + (j0 * 4) / 3, c, biome: bio[k] });
  }
  const monotony = {
    within60: within(far, 60), farthest: maxOf(far), within60NoFacies: within(farNoFacies, 60), farthestNoFacies: maxOf(farNoFacies),
    walksOk, walksBoundary, walksRelief, sightOk, sightOkPlaces, sightMin, sightCounts,
  };
  if (monotony.within60 < 0.95) fails.push(`interest within 60 m for ${(monotony.within60 * 100).toFixed(0)} %`);
  if (monotony.farthest > 100) fails.push(`a point ${monotony.farthest.toFixed(0)} m from anything`);
  if (walksOk < 40) fails.push(`${40 - walksOk} walks of 150 m with nothing`);
  if (sightOk < 22) fails.push(`sight: ${sightOk} of 24`);
  const coarse = new Uint8Array(Math.ceil(NX / 12) * Math.ceil(NZ / 12));
  for (let j = 0, o = 0; j < NZ; j += 12) for (let i = 0; i < NX; i += 12) coarse[o++] = isLand[j * NX + i];
  const sig = { coast: coarse, landmarks: land.landmarks.map((l) => ({ kind: l.kind, x: l.x, z: l.z })) };
  const txt = JSON.stringify([land.places, land.landmarks, land.hunts].map((a) => a.map((o) => [o.id, o.kind, o.reach, Math.round(o.x * 1000), Math.round(o.z * 1000), Math.round(o.y * 1000)])));
  const hashes = { heights: fnvOf(H), biomes: fnvOf(bio, fnvOf(fac, fnvOf(mat))), places: fnv(Uint8Array.from(txt, (ch) => ch.charCodeAt(0) & 255)) };
  return { seed, attempt: land.attempt, ok: fails.length === 0, fails, reach, monotony, shape, features, hashes, sig, sets: opts.keepSets ? { rH, rF, rS, rC, cls } : null };
}
export function differ297(a, b) {
  let same = 0, either = 0;
  for (let k = 0; k < a.sig.coast.length; k++) { if (a.sig.coast[k] || b.sig.coast[k]) either++; if (a.sig.coast[k] && b.sig.coast[k]) same++; }
  let dMin = 1e9;
  for (const la of a.sig.landmarks) for (const lb of b.sig.landmarks) {
    if (la.kind !== lb.kind) continue;
    const dx = la.x - lb.x, dz = la.z - lb.z, d = Math.sqrt(dx * dx + dz * dz);
    if (d < dMin) dMin = d;
  }
  return { overlap: same / Math.max(1, either), landmarkMin: dMin };
}
