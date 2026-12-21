import { hash4, rnd, clamp, TAU } from './outer297-hash.js';
import { OUTER297, SEA, buildPlan, seamStub297 } from './outer297-plan.js';
import { makeNode, BIOME, BIOME_NAMES, BIOME_KEYS, FACIES, MAT, MAT_NAMES, WADE } from './outer297-node.js';
import { layRelief } from './outer297-relief.js';
import { buildPlaces, planCheck, scatterChunk } from './outer297-places.js';
import { audit297 } from './outer297-audit.js';
export { OUTER297, SEA, seamStub297, BIOME, BIOME_NAMES, BIOME_KEYS, FACIES, MAT, MAT_NAMES, WADE };
export const WALK = 0.95, CLIMB = 1.73, HORSE = 0.6;
export function createOuter297(seed, opts = {}) {
  const cfg = {
    bounds: opts.bounds || OUTER297.bounds, seam: opts.seam || OUTER297.seam, gates: opts.gates || OUTER297.gates,
    seamHeight: opts.seamHeight || seamStub297, seamExact: !!opts.seamExact && !!opts.seamHeight,
  };
  seed = seed >>> 0;
  let plan = null, node = null, check = null, attempt = 0;
  const tries = opts.attempt != null ? [opts.attempt | 0] : Array.from({ length: OUTER297.retries }, (_, k) => k);
  for (const a of tries) {
    attempt = a;
    plan = buildPlan(seed, a, cfg);
    layRelief(plan);
    node = makeNode(plan);
    buildPlaces(plan, node);
    check = planCheck(plan, node);
    if (check.ok) break;
  }
  const B = cfg.bounds, st = OUTER297.step, N = OUTER297.chunkN, NS = node.NS;
  const NI = Math.round((B.x1 - B.x0) / st), NJ = Math.round((B.z1 - B.z0) / st);
  const CX = Math.round(NI / N), CZ = Math.round(NJ / N);
  const pos = node.pos;
  const cacheMax = opts.cache || 96, cache = new Map();
  const SN = N + 5, preA = new Float64Array(SN * SN), stA = new Float64Array(SN * SN * NS), finA = new Float32Array((N + 3) * (N + 3));
  function chunkJob(ci, cj, withInfo = false) {
    const A = withInfo ? 1 : 0, P = A + 1;
    const pn = N + 1 + 2 * P, fn = N + 1 + 2 * A, i0 = ci * N, j0 = cj * N;
    const h = new Float32Array((N + 1) * (N + 1));
    let row = 0, phase = 0;
    const job = { done: false, result: null, rows: pn + fn + (withInfo ? N + 1 : 0), step, info: null };
    function step(rows) {
      for (let n = 0; n < rows && !job.done; n++) {
        if (phase === 0) {
          const j = j0 - P + row, pz = pos(j);
          for (let a = 0; a < pn; a++) { const k = row * pn + a; preA[k] = node.core(pos(i0 - P + a), pz); node.stash(stA, k); }
          if (++row === pn) { row = 0; phase = 1; }
        } else if (phase === 1) {
          const j = j0 - A + row, pz = pos(j);
          for (let a = 0; a < fn; a++) {
            const k = (row + 1) * pn + a + 1;
            node.unstash(stA, k);
            const g = node.needsGrad() ? node.gradFrom(preA[k + 1], preA[k - 1], preA[k + pn], preA[k - pn]) : 0;
            finA[row * fn + a] = node.post(pos(i0 - A + a), pz, preA[k], g, true);
          }
          if (++row === fn) {
            for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) h[b * (N + 1) + a] = finA[(b + A) * fn + a + A];
            row = 0; phase = withInfo ? 2 : 3;
            if (!withInfo) finish();
          }
        } else if (phase === 2) {
          if (!job.info) job.info = { biome: new Uint8Array((N + 1) * (N + 1)), facies: new Uint8Array((N + 1) * (N + 1)), mat: new Uint8Array((N + 1) * (N + 1)) };
          const pz = pos(j0 + row);
          for (let a = 0; a <= N; a++) {
            const k = (row + 1) * fn + a + 1, c = finA[k];
            const s = Math.max(Math.abs(finA[k + 1] - c), Math.abs(c - finA[k - 1]), Math.abs(finA[k + fn] - c), Math.abs(c - finA[k - fn])) / st;
            const d = node.describe(pos(i0 + a), pz, c, s), o = row * (N + 1) + a;
            job.info.biome[o] = d.biome; job.info.facies[o] = d.facies; job.info.mat[o] = d.mat;
          }
          if (++row === N + 1) finish();
        }
      }
      return job.done;
    }
    function finish() { job.done = true; phase = 3; job.result = { h, n: N + 1, lod: 0, ci, cj }; if (job.info) job.result.info = job.info; }
    return job;
  }
  function remember(key, c) {
    cache.set(key, c);
    if (cache.size > cacheMax) cache.delete(cache.keys().next().value);
    return c;
  }
  function chunk(ci, cj, lod = 0) {
    const key = (cj * 4096 + ci) * 4 + lod;
    let c = cache.get(key);
    if (c) { cache.delete(key); cache.set(key, c); return c; }
    if (lod === 0) { const job = chunkJob(ci, cj); job.step(1e9); return remember(key, job.result); }
    const s = 1 << lod, n = N / s + 1, h = new Float32Array(n * n), full = cache.get((cj * 4096 + ci) * 4);
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
      h[b * n + a] = full ? full.h[b * s * (N + 1) + a * s] : node.height(ci * N + a * s, cj * N + b * s, true);
    }
    return remember(key, { h, n, lod, ci, cj });
  }
  function chunkInfo(ci, cj) {
    const key = (cj * 4096 + ci) * 4 + 3;
    let c = cache.get(key);
    if (c) return c;
    const job = chunkJob(ci, cj, true); job.step(1e9);
    remember((cj * 4096 + ci) * 4, { h: job.result.h, n: N + 1, lod: 0, ci, cj });
    return remember(key, job.result.info);
  }
  const nodeHeight = (i, j) => node.height(i, j, true);
  const heightDirect = (x, z) => node.heightAt(x - B.x0, z - B.z0, true);
  function heightAt(x, z) {
    const px = x - B.x0, pz = z - B.z0, fi = px / st, fj = pz / st, i = Math.floor(fi), j = Math.floor(fj);
    if (i < 0 || j < 0 || i >= NI || j >= NJ) return node.heightAt(px, pz, true);
    const ci = Math.floor(i / N), cj = Math.floor(j / N), c = chunk(ci, cj, 0), a = i - ci * N, b = j - cj * N, u = fi - i, v = fj - j;
    const k = b * (N + 1) + a, H = c.h;
    return (H[k] + (H[k + 1] - H[k]) * u) * (1 - v) + (H[k + N + 1] + (H[k + N + 2] - H[k + N + 1]) * u) * v;
  }
  function nodeH(i, j) {
    if (i < 0 || j < 0 || i > NI || j > NJ) return node.height(i, j, true);
    const ci = Math.min(CX - 1, Math.floor(i / N)), cj = Math.min(CZ - 1, Math.floor(j / N));
    return chunk(ci, cj, 0).h[(j - cj * N) * (N + 1) + i - ci * N];
  }
  function gradeAt(x, z) {
    const px = x - B.x0, pz = z - B.z0, fi = px / st, fj = pz / st, i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
    const a = nodeH(i, j), b = nodeH(i + 1, j), c = nodeH(i, j + 1), d = nodeH(i + 1, j + 1);
    const gx = u >= v ? b - a : d - c, gz = u >= v ? d - b : c - a;
    return Math.sqrt(gx * gx + gz * gz) / st;
  }
  const kinds = [null, 'sea', 'river', 'pond'];
  function waterAt(x, z) {
    const y = node.water(x - B.x0, z - B.z0, heightAt(x, z));
    return y === y ? y : null;
  }
  function waterInfo(x, z) {
    const y = node.water(x - B.x0, z - B.z0, heightAt(x, z));
    return y === y ? { y, kind: kinds[node.Wt.kind], depth: node.Wt.depth, river: node.Wt.river } : null;
  }
  function seaZone(x, z) {
    const q = node.planAt(x - B.x0, z - B.z0);
    return q.L > 0 ? 0 : q.H > -49 ? 1 : q.H > -62 ? 2 : 3;
  }
  function slopeClassAt(x, z) {
    const w = waterInfo(x, z);
    if (w && w.depth > WADE) return 3;
    const g = gradeAt(x, z);
    return g <= WALK ? 0 : g < CLIMB ? 1 : 2;
  }
  function biomeAt(x, z) {
    const d = node.describe(x - B.x0, z - B.z0, heightAt(x, z), gradeAt(x, z));
    return {
      biome: d.biome, facies: d.facies, mat: d.mat, level: d.level, sea: d.sea,
      biomeName: BIOME_NAMES[d.biome], faciesName: FACIES[d.biome][d.facies], matName: MAT_NAMES[d.mat],
    };
  }
  const materialAt = (x, z) => node.describe(x - B.x0, z - B.z0, heightAt(x, z), gradeAt(x, z)).mat;
  function stepOk(ax, az, bx, bz, cls = 'foot') {
    const dx = bx - ax, dz = bz - az, d = Math.sqrt(dx * dx + dz * dz);
    if (!(d > 1e-6)) return true;
    const lim = cls === 'horse' ? HORSE : WALK, wb = waterInfo(bx, bz);
    if (wb && wb.depth > (cls === 'horse' ? 0.9 : WADE)) return false;
    return Math.abs(heightAt(bx, bz) - heightAt(ax, az)) <= lim * d;
  }
  const wx = (p) => B.x0 + p, wz = (p) => B.z0 + p;
  const R = plan.rivers;
  const rivers = R.list.map((r) => {
    const pts = [];
    for (let i = r.first; i <= r.last; i++) pts.push({ x: wx(R.x[i]), z: wz(R.z[i]), s: R.s[i], surface: R.zr[i], halfWidth: R.w[i], depth: R.dep[i] });
    return { id: r.id, kind: r.kind, length: r.S, lengthOnLand: r.sSea, pts };
  });
  const land = {
    seed, attempt, bounds: B, seam: cfg.seam, sea: SEA, step: st, chunkSize: OUTER297.chunk, chunkNodes: N + 1,
    chunksX: CX, chunksZ: CZ, nodesX: NI + 1, nodesZ: NJ + 1,
    nodeHeight, chunk, chunkJob, chunkInfo, heightAt, heightDirect, waterAt, waterInfo, seaZone,
    biomeAt, materialAt, gradeAt, slopeClassAt, stepOk,
    gates: plan.gatePts, places: plan.places, landmarks: plan.landmarks, hunts: plan.hunts, trails: plan.trailsOut,
    rivers, groves: plan.groves, features: plan.features,
    ponds: plan.ponds.map((p) => ({ x: wx(p.x), z: wz(p.z), r: p.r, level: p.level, depth: p.depth })),
    stacks: plan.stacks.map((s) => ({ x: wx(s.x), z: wz(s.z), r: s.r, top: s.top, great: s.great })),
    plateaus: plan.plateaus.map((p) => ({ x: wx(p.x), z: wz(p.z), r: p.R, benches: 3, bench: OUTER297.bench })),
    spines: plan.spines.map((s) => ({ pts: s.pts.map((p) => [wx(p[0]), wz(p[1])]), height: s.H })),
    planCheck: check,
    scatter: (ci, cj) => scatterChunk(plan, node, land, ci, cj),
    audit: (o) => audit297(land, o),
    clearCache: () => cache.clear(),
    _plan: plan, _node: node,
  };
  return land;
}
