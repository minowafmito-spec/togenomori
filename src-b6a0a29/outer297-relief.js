import { hash4, rnd, srnd, clamp, lerp, smooth, sstep, ramp, gnoise, vnoise, vnoise1, segDist, DIRX, DIRZ } from './outer297-hash.js';
import { OUTER297, SEA, SegIndex, chaikin } from './outer297-plan.js';
const REACH = 30;
const HILL = 0, DUNE = 1, CLIFF = 2, HOLLOW = 3;
export const RELIEF_NAMES = { hill: '丘', dune: '砂丘', seacliff: '海食崖', ravine: '涸れ沢', terrace: '河岸段丘', hollow: '窪地', tor: '岩塔', notch: '岬の切れ込み', stack: '立岩', ridge: '岬の尾根' };
export function layRelief(plan) {
  const { ps, W, D, C, M, npx, npz, F4, ridge, rivers, ponds, tors, spines, areaK, pxOf, pzOf, nodeOf, main } = plan;
  const E = (i) => F4[i * 4], L = (i) => F4[i * 4 + 1], T = (i) => F4[i * 4 + 2], R = (i) => F4[i * 4 + 3];
  const items = [], cv = { x: [], z: [], f: [], w: [], sl: [], sr: [], id: [], n: 0 }, feats = [], taken = [], cross = [];
  const K = Math.max(1, Math.round(areaK));
  const Eat = (px, pz) => {
    const fa = px / C + M, fb = pz / C + M, a = clamp(Math.floor(fa), 0, npx - 2), b = clamp(Math.floor(fb), 0, npz - 2), u = fa - a, v = fb - b, i = b * npx + a;
    return lerp(lerp(E(i), E(i + 1), u), lerp(E(i + npx), E(i + npx + 1), u), v);
  };
  const clear = (px, pz, r) => { for (const t of taken) { const dx = t.x - px, dz = t.z - pz, q = t.r + r; if (dx * dx + dz * dz < q * q) return false; } return true; };
  const feat = (kind, px, pz, size, height, extra) => { const f = Object.assign({ id: 'R' + (feats.length + 1), kind, name: RELIEF_NAMES[kind], px, pz, size, height }, extra || {}); feats.push(f); return f; };
  const rvM = [], rvT = [];
  for (let i = 0; i < rivers.x.length; i += 6) (main && rivers.id[i] === main.id ? rvM : rvT).push([rivers.x[i], rivers.z[i]]);
  const dTo = (pts, px, pz) => { let b = 1e18; for (const p of pts) { const dx = p[0] - px, dz = p[1] - pz, d = dx * dx + dz * dz; if (d < b) b = d; } return Math.sqrt(b); };
  const dPond = (px, pz) => { let b = 1e9; for (const P of ponds) { const dx = P.x - px, dz = P.z - pz, d = Math.sqrt(dx * dx + dz * dz) - P.r; if (d < b) b = d; } return b; };
  const each = (fn) => { for (let b = M + 1; b < npz - M - 1; b++) for (let a = M + 1; a < npx - M - 1; a++) fn(b * npx + a, a, b, pxOf(a), pzOf(b)); };
  const best = (score) => { let bi = -1, bs = -1e18; each((i, a, b, px, pz) => { const s = score(i, a, b, px, pz); if (s > bs) { bs = s; bi = i; } }); return bi; };
  const apart = (list, px, pz, d) => list.every((o) => (o.x - px) * (o.x - px) + (o.z - pz) * (o.z - pz) >= d * d);
  const addCarve = (pts, floor, hw, sl, sr) => {
    const id = cv.n++;
    for (let k = 0; k < pts.length; k++) { cv.x.push(pts[k][0]); cv.z.push(pts[k][1]); cv.f.push(floor[k]); cv.w.push(hw[k]); cv.sl.push(sl[k]); cv.sr.push(sr[k]); cv.id.push(id); }
    return id;
  };
  const winding = (ax, az, ux, uz, len, step, sway, stream) => {
    const n = Math.max(2, Math.ceil(len / step)), pts = [];
    for (let k = 0; k <= n; k++) {
      const s = len * k / n, o = sway * vnoise1(ps, stream, s / 21 + 0.5) * smooth(s / 16) * smooth((len - s) / 16);
      pts.push([ax + ux * s - uz * o, az + uz * s + ux * o]);
    }
    return pts;
  };
  const along = (pts, a, b, stream, t) => pts.map((_, k) => lerp(a, b, 0.5 + 0.5 * vnoise1(ps, stream, k / t)));
  const cliffs = [];
  for (let k = 0; k < 3 * K; k++) {
    const mo = plan.mouth;
    const bi = best((i, a, b, px, pz) => {
      if (!(L(i) > -6 && L(i) < 8) || px < 280 || !apart(cliffs, px, pz, 330)) return -1e18;
      if (mo && (px - mo.bhx) * (px - mo.bhx) + (pz - mo.bhz) * (pz - mo.bhz) < 300 * 300) return -1e18;
      return rnd(ps, 301, i, k) + 0.5 * px / W;
    });
    if (bi < 0) break;
    const a = bi % npx, b = (bi - a) / npx, x = pxOf(a), z = pzOf(b);
    let nx = L(bi + 1) - L(bi - 1), nz = L(bi + npx) - L(bi - npx);
    const nl = Math.sqrt(nx * nx + nz * nz) || 1;
    nx /= nl; nz /= nl;
    const Rc = 140 + 60 * rnd(ps, 302, k, 0), H = (k === 0 ? 11.5 : 10) + 5 * rnd(ps, 302, k, 1);
    const c = { type: CLIFF, x, z, rad: Rc, H, L0: 16, k, nx, nz };
    cliffs.push(c); items.push(c);
    const gully = (gx, gz, ux, uz, grade, w) => {
      const len = (1.25 * H + 3) / grade + 26, pts = winding(gx - ux * 4, gz - uz * 4, ux, uz, len, 5, 6.5, 380 + 4 * k + w);
      const fl = pts.map((p, n) => { const s = len * n / (pts.length - 1); return SEA + 0.9 + 0.085 * Math.min(s, 20) + grade * Math.max(0, s - 20); });
      addCarve(pts, fl, along(pts, 1.5, 3.2, 400 + 4 * k + w, 3), along(pts, 0.9, 2.5, 420 + 4 * k + w, 2.6), along(pts, 0.8, 2.3, 440 + 4 * k + w, 2.6));
      return { px: gx + ux * 12, pz: gz + uz * 12 };
    };
    const rampAt = gully(x, z, nx, nz, 0.44, 0);
    const g2 = best((i, a2, b2, px, pz) => {
      const dx = px - x, dz = pz - z, d = Math.sqrt(dx * dx + dz * dz);
      return L(i) > -6 && L(i) < 8 && d > 0.36 * Rc && d < 0.6 * Rc ? rnd(ps, 303, i, k) : -1e18;
    });
    let scr = null;
    if (g2 >= 0) {
      let ux = L(g2 + 1) - L(g2 - 1), uz = L(g2 + npx) - L(g2 - npx);
      const ul = Math.sqrt(ux * ux + uz * uz) || 1;
      scr = gully(pxOf(g2 % npx), pzOf((g2 - g2 % npx) / npx), ux / ul, uz / ul, 1.2, 1);
    }
    feat('seacliff', x + nx * 34 - nz * 16, z + nz * 34 + nx * 16, 2 * Rc * 0.86, H, { beach: rampAt, ramp: rampAt, scramble: scr });
  }
  const ravines = [];
  if (main) {
    const zEndOf = (px, pz) => { plan.riverNear(px, pz); const q = plan.rq; return lerp(rivers.zr[q[1]], rivers.zr[q[1] + 1], q[2]) + 0.9; };
    const wR = (j) => (L(j) < 22 || T(j) > -0.9 ? 1e12 : 1 + 0.5 * Math.max(0, E(j) + 4) + 6 * R(j) + 1.2 * rnd(ps, 310, j, 0) + (dPond(pxOf(j % npx), pzOf((j - j % npx) / npx)) < 30 ? 30 : 0));
    for (let k = 0; k < 3 * K; k++) {
      const bi = best((i, a, b, px, pz) => {
        if (!(L(i) > 80) || T(i) > -1.0 || ridge[i] > 6 || px < 170 || E(i) < 2.5 || !apart(ravines, px, pz, 250)) return -1e18;
        const d = dTo(rvM, px, pz);
        if (d < 130 || d > 300 || dTo(rvT, px, pz) < 90 || dPond(px, pz) < 70) return -1e18;
        return rnd(ps, 311, i, k) + 0.08 * E(i);
      });
      if (bi < 0) break;
      const path = plan.route(bi, (i) => {
        if (plan.riverNear(pxOf(i % npx), pzOf((i - i % npx) / npx)) > 14 || plan.rq[3] !== main.id) return false;
        const s = lerp(rivers.s[plan.rq[1]], rivers.s[plan.rq[1] + 1], plan.rq[2]);
        return s > 0.1 * main.sSea && s < 0.92 * main.sSea;
      }, wR);
      ravines.push({ x: pxOf(bi % npx), z: pzOf((bi - bi % npx) / npx) });
      if (!path || path.length < 7) continue;
      let pts = path.map((i) => [pxOf(i % npx) + 4.5 * srnd(ps, 312, i, 0), pzOf((i - i % npx) / npx) + 4.5 * srnd(ps, 312, i, 1)]);
      pts = chaikin(pts, 2);
      const n = pts.length, s = [0];
      for (let q = 1; q < n; q++) { const dx = pts[q][0] - pts[q - 1][0], dz = pts[q][1] - pts[q - 1][1]; s.push(s[q - 1] + Math.sqrt(dx * dx + dz * dz)); }
      const S = s[n - 1], zEnd = zEndOf(pts[n - 1][0], pts[n - 1][1]), Dm = 5.5 + 2.5 * rnd(ps, 313, k, 0);
      const xs = S > 230 ? [0.4 * S, 0.76 * S] : [0.5 * S];
      const fl = [], sl = [], sr = [];
      let deep = 0, deepK = 0;
      for (let q = 0; q < n; q++) {
        const g = Eat(pts[q][0], pts[q][1]);
        let f = g - Dm * smooth(s[q] / 40) - 0.4;
        if (q > 0) f = Math.min(f, fl[q - 1] - 0.004 * (s[q] - s[q - 1]));
        f = Math.max(f, zEnd);
        fl.push(f);
        if (g - f > deep && s[q] < 0.85 * S) { deep = g - f; deepK = q; }
        let kx = 0;
        for (const x0 of xs) kx = Math.max(kx, 1 - smooth(Math.abs(s[q] - x0) / 12));
        const v1 = vnoise1(ps, 320 + k, s[q] / 42), v2 = vnoise1(ps, 330 + k, s[q] / 42);
        sl.push(lerp(0.8 + 0.55 * sstep(-0.3, -0.1, v1) + 0.95 * sstep(0.2, 0.4, v1), 0.4, kx));
        sr.push(lerp(0.8 + 0.55 * sstep(-0.3, -0.1, v2) + 0.95 * sstep(0.2, 0.4, v2), 0.4, kx));
      }
      addCarve(pts, fl, along(pts, 1.1, 2.6, 460 + k, 5), sl, sr);
      const at =(s0) => { let q = 0; while (q < n - 1 && s[q] < s0) q++; return { px: pts[q][0], pz: pts[q][1] }; };
      const xp = xs.map(at);
      for (const p of xp) cross.push(p);
      for (let q = 0; q < n; q += 6) taken.push({ x: pts[q][0], z: pts[q][1], r: 24 });
      feat('ravine', pts[deepK][0], pts[deepK][1], S, deep, { crossings: xp, line: pts.filter((_, q) => q % 3 === 0 || q === n - 1) });
    }
  }
  const hollows = [];
  for (let k = 0; k < 2 * K; k++) {
    const wet = k % 2 === 0;
    const bi = best((i, a, b, px, pz) => {
      if (!(L(i) > 75) || T(i) > -1.3 || ridge[i] > 3 || R(i) > 0.1 || px < 110 || !apart(hollows, px, pz, 250) || !clear(px, pz, 36)) return -1e18;
      if (dTo(rvM, px, pz) < 75 || dTo(rvT, px, pz) < 55 || dPond(px, pz) < 110) return -1e18;
      return rnd(ps, 340, i, k) + (wet ? -0.002 * Math.abs(L(i) - 160) : px < plan.gravelDepth + 40 ? 0.6 : 0);
    });
    if (bi < 0) break;
    const x = pxOf(bi % npx) + 5 * srnd(ps, 341, k, 0), z = pzOf((bi - bi % npx) / npx) + 5 * srnd(ps, 341, k, 1);
    const depth = 4.2 + 1.8 * rnd(ps, 341, k, 2), rf = wet ? 17.5 : 10 + 3 * rnd(ps, 341, k, 3), d = hash4(ps, 342, k, 0) & 15;
    const h = { type: HOLLOW, x, z, rad: rf + (depth + 3.5) / 0.42, rf, floor: Eat(x, z) - depth, ex: DIRX[d], ez: DIRZ[d], sA: 0.82, sB: 1.3, wet };
    hollows.push(h); items.push(h); taken.push({ x, z, r: rf + 10 });
    if (wet) ponds.push({ k: ponds.length, x, z, r: 6.5, depth: 1.1, level: h.floor - 0.5, made: false, sink: true });
    feat('hollow', x, z, 2 * (rf + depth), -depth, { pond: wet, find: !wet });
  }
  const dunes = [];
  for (let k = 0; k < 10 * K; k++) {
    const Rf = 55 + 30 * rnd(ps, 351, k, 0);
    const bi = best((i, a, b, px, pz) => {
      if (!(L(i) > 44 && L(i) < 120) || T(i) > -1.3 || ridge[i] > 2.5 || R(i) > 0.05 || px < 230 || !apart(dunes, px, pz, 170) || !clear(px, pz, Rf * 0.7)) return -1e18;
      if (dTo(rvM, px, pz) < 60 || dTo(rvT, px, pz) < 50 || dPond(px, pz) < 60 || !apart(cliffs, px, pz, 150)) return -1e18;
      return rnd(ps, 350, i, k);
    });
    if (bi < 0) break;
    const x = pxOf(bi % npx), z = pzOf((bi - bi % npx) / npx), A = 4.8 + 2.8 * rnd(ps, 351, k, 1);
    const dn = { type: DUNE, x, z, rad: Rf, A, lam: 30 + 6 * rnd(ps, 351, k, 2), ph: rnd(ps, 351, k, 3) };
    dunes.push(dn); items.push(dn); taken.push({ x, z, r: Rf * 0.8 });
    feat('dune', x, z, 2 * Rf, A);
  }
  const hills = [], HC = 64;
  for (let g2 = 0; g2 < 2; g2++) for (let cb = 0; cb * HC < D; cb++) for (let cq = 0; cq * HC < W; cq++) {
    const ca = cq + 131 * g2;
    if (hills.length >= (g2 ? 13 : 26) * K || rnd(ps, 360, ca, cb) > 0.92) continue;
    const px = (cq + 0.5 * g2 + 0.2 + 0.6 * rnd(ps, 361, ca, cb)) * HC, pz = (cb + 0.5 * g2 + 0.2 + 0.6 * rnd(ps, 362, ca, cb)) * HC, i = nodeOf(px, pz);
    if (!(px > 0 && pz > 0 && px < W && pz < D)) continue;
    if (!(L(i) > 34) || T(i) > -1.25 || ridge[i] > 5 || px < 100 || !clear(px, pz, 26)) continue;
    if (dTo(rvM, px, pz) < 42 || dTo(rvT, px, pz) < 32 || dPond(px, pz) < 50) continue;
    let ok = true;
    for (const t of tors) { const dx = t.x - px, dz = t.z - pz; if (dx * dx + dz * dz < 22 * 22) ok = false; }
    if (!ok) continue;
    const u = rnd(ps, 363, ca, cb), H = 5.4 + 5.4 * u, d = hash4(ps, 364, ca, cb) & 15;
    const La = Math.max(27 + 24 * rnd(ps, 365, ca, cb), 4.4 * H), gd = hash4(ps, 366, ca, cb) % 5 ? 0.7 + 0.12 * rnd(ps, 366, ca, cb) : 0.3 + 0.1 * rnd(ps, 366, ca, cb);
    const hk = hash4(ps, 367, ca, cb) % 10, gs = hk < 4 ? 0.74 + 0.12 * rnd(ps, 368, ca, cb) : hk < 5 ? 1.2 + 0.4 * rnd(ps, 368, ca, cb) : 2.1 + 0.3 * rnd(ps, 368, ca, cb);
    const curv = 10 * srnd(ps, 369, ca, cb), wc = 10 + 15 * rnd(ps, 372, ca, cb), wd = wc + 1.25 * H / gd + Math.abs(curv);
    const hl = { type: HILL, x: px, z: pz, rad: Math.sqrt(La * La + wd * wd), H, sx: DIRX[d], sz: DIRZ[d], La, gs, gd, curv, wc, k: hills.length };
    hills.push(hl); items.push(hl); taken.push({ x: px, z: pz, r: 26 });
    feat('hill', px + 0.35 * wc * DIRZ[d], pz - 0.35 * wc * DIRX[d], 2 * La, H, { scarp: gs });
  }
  let notch = null;
  if (spines.length) {
    const S = spines[hash4(ps, 370, 0, 0) % spines.length], n = S.pts.length;
    let q = -1;
    for (const t of [0.9, 0.87, 0.84, 0.8, 0.76]) { const k = Math.round((n - 1) * t), i = nodeOf(S.pts[k][0], S.pts[k][1]); if (ridge[i] > 8.5 && ridge[i] < 19 && L(i) > 30) { q = k; break; } }
    if (q > 0) {
      const p = S.pts[q], a = S.pts[q - 1], b = S.pts[Math.min(n - 1, q + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1];
      const tl = Math.sqrt(tx * tx + tz * tz) || 1;
      tx /= tl; tz /= tl;
      const i = nodeOf(p[0], p[1]), half = lerp(S.w0, S.w1, q / (n - 1)) + 12, floor = E(i) - ridge[i] - 0.5;
      const pts = winding(p[0] + tz * half, p[1] - tx * half, -tz, tx, 2 * half, 6, 15, 373);
      addCarve(pts, pts.map(() => floor), along(pts, 2.2, 7, 374, 3.5), along(pts, 1.5, 2.9, 375, 3), along(pts, 0.75, 1.9, 376, 3));
      notch = { px: p[0], pz: p[1], spine: S.k, t: q / (n - 1), outer: { px: lerp(p[0], S.tip[0], 0.6), pz: lerp(p[1], S.tip[1], 0.6) } };
      cross.push({ px: p[0] + tz * half, pz: p[1] - tx * half }, { px: p[0] - tz * half, pz: p[1] + tx * half });
      feat('notch', p[0], p[1], 2 * half, ridge[i], { spine: S.k });
    }
  }
  if (main) {
    for (const f of [0.26, 0.5, 0.74]) {
      const s0 = f * main.sSea;
      let i = main.first;
      while (i < main.last - 1 && rivers.s[i + 1] < s0) i++;
      let tx = rivers.x[i + 1] - rivers.x[i], tz = rivers.z[i + 1] - rivers.z[i];
      const tl = Math.sqrt(tx * tx + tz * tz) || 1;
      tx /= tl; tz /= tl;
      const zr = rivers.zr[i], x = rivers.x[i], z = rivers.z[i];
      const sgn = Eat(x - tz * 48, z + tx * 48) > Eat(x + tz * 48, z - tx * 48) ? 1 : -1, up = Eat(x - tz * sgn * 56, z + tx * sgn * 56) - zr;
      if (up > 4.5) feat('terrace', x - tz * sgn * 30, z + tx * sgn * 30, 120, Math.min(9.6, up));
    }
  }
  for (const S of spines) {
    const n = S.pts.length, w = 2 * lerp(S.w0, S.w1, 0.5);
    for (const [t0, t1] of [[0.18, 0.3], [0.34, 0.46], [0.5, 0.62], [0.66, 0.78], [0.82, 0.93]]) {
      let q = -1, hi = -1e9;
      for (let k = Math.round((n - 1) * t0); k <= Math.round((n - 1) * t1); k++) {
        const p = S.pts[k], i = nodeOf(p[0], p[1]), e = Eat(p[0], p[1]);
        if (ridge[i] > 8 && L(i) > 24 && T(i) < -1 && e > hi && !(notch && apart([{ x: notch.px, z: notch.pz }], p[0], p[1], 30) === false)) { hi = e; q = k; }
      }
      if (q < 0) continue;
      const p = S.pts[q];
      if (feats.every((f) => f.kind !== 'ridge' || (f.px - p[0]) * (f.px - p[0]) + (f.pz - p[1]) * (f.pz - p[1]) > 48 * 48)) feat('ridge', p[0], p[1], w, ridge[nodeOf(p[0], p[1])], { spine: S.k });
    }
  }
  for (const t of tors) feat('tor', t.x, t.z, 2 * t.r, t.h);
  for (const k of plan.stacks) if (!k.great && k.top - SEA > 3) feat('stack', k.x, k.z, 2 * k.r, k.top - SEA);
  plan.relief = { items, carve: cv, hills, dunes, cliffs, hollows, notch, cross };
  plan.features = feats;
}
export function makeRelief(plan) {
  const out = { add: 0, cut: 1e9, dune: 0 }, RL = plan.relief;
  if (!RL) return { out, at() { out.add = 0; out.cut = 1e9; out.dune = 0; }, cliffL: (px, pz, L) => L };
  const { W, D, ps } = plan, items = RL.items, cv = RL.carve, tmp = [0, 0];
  const ix = new SegIndex(-64, -64, W + 64, D + 64, 32), cx = new SegIndex(-64, -64, W + 64, D + 64, 16);
  let wX = 0, wZ = 0;
  const sway = (px, pz) => {
    const q = 2.4 * gnoise(ps, 92, px / 14, pz / 14);
    wX = 11 * gnoise(ps, 90, px / 43, pz / 43) + q; wZ = 11 * gnoise(ps, 91, px / 43, pz / 43) - q;
  };
  const mids = items.map((it) => { sway(it.x, it.z); return [wX, wZ]; });
  const outR = items.map((it) => it.rad + (it.type === CLIFF ? 0 : it.type === DUNE ? 16 : 11));
  items.forEach((it, k) => ix.add(k, it.x, it.z, it.x, it.z, outR[k]));
  for (let i = 0; i < cv.x.length - 1; i++) if (cv.id[i] === cv.id[i + 1]) cx.add(i, cv.x[i], cv.z[i], cv.x[i + 1], cv.z[i + 1], REACH);
  const WX = OUTER297.wind[0], WZ = OUTER297.wind[1];
  const cliffL = (px, pz, L) => L + 10 * (vnoise(ps, 57, px / 23, pz / 23) - 0.5) + 4 * (vnoise(ps, 58, px / 8, pz / 8) - 0.5);
  function at(px, pz, L) {
    let add = 0, cut = 1e9, dune = 0, hill = 0, swayed = false;
    const list = ix.at(px, pz);
    if (list) for (let n = 0; n < list.length; n++) {
      const li = list[n], it = items[li], dx = px - it.x, dz = pz - it.z, d2 = dx * dx + dz * dz;
      if (d2 >= outR[li] * outR[li]) continue;
      if (!swayed && it.type !== CLIFF) { sway(px, pz); swayed = true; }
      if (it.type === HILL) {
        const ex = dx + wX - mids[li][0], ez = dz + wZ - mids[li][1];
        const a = ex * it.sx + ez * it.sz, aa = (a * a) / (it.La * it.La), ta = 1 - aa;
        if (ta > 0) {
          const b = -ex * it.sz + ez * it.sx - it.curv * aa, w = it.wc * Math.sqrt(ta);
          const Hl = it.H * (1 - aa * aa) * (0.84 + 0.16 * vnoise1(ps, 500 + it.k, a / 19));
          let v;
          if (b > 0) v = Hl * ramp(1 - b * it.gs / (1.25 * Hl));
          else if (-b < w) v = Hl * (1 + 0.16 * b / w);
          else v = 0.84 * Hl * ramp(1 + (b + w) * it.gd / (1.05 * Hl));
          if (v > hill) hill = v;
        }
      } else if (it.type === DUNE) {
        const ex = dx + 1.5 * (wX - mids[li][0]), ez = dz + 1.5 * (wZ - mids[li][1]);
        const m = smooth(1.6 * (1 - (ex * ex + ez * ez) / (it.rad * it.rad))) * smooth((L - 14) / 26);
        if (m > 0) {
          const u = px * WX + pz * WZ, v = -px * WZ + pz * WX;
          const f0 = (u + 26 * (vnoise(ps, 53, v / 40, u / 120) - 0.5) + 0.5 * wX) / it.lam + it.ph, f = f0 - Math.floor(f0);
          const A = it.A * m * (0.4 + 1.3 * vnoise(ps, 54, v / 33, Math.floor(f0))), fs = clamp(A * 1.25 / (0.78 * it.lam), 0.06, 0.44);
          add += A * (f < 1 - fs ? smooth(f / (1 - fs)) : 1 - ramp((f - (1 - fs)) / fs));
          if (m > dune) dune = m;
        }
      } else if (it.type === CLIFF) {
        if (L > it.L0 - 8 && L < it.L0 + 182) {
          const d = Math.sqrt(d2), Lc = cliffL(px, pz, L), Hl = it.H * (1 - smooth((d - 0.72 * it.rad) / (0.28 * it.rad))) * (0.8 + 0.4 * vnoise(ps, 56, px / 55, pz / 55));
          const wf = Hl / 2.1 + 0.6;
          if (Hl > 0) add += Hl * (Lc < it.L0 + wf ? ramp((Lc - it.L0) / wf) : 1 - smooth((Lc - it.L0 - wf - 12) / 125));
        }
      } else {
        const ex = dx + 0.6 * (wX - mids[li][0]), ez = dz + 0.6 * (wZ - mids[li][1]), e2 = ex * ex + ez * ez, d = Math.sqrt(e2);
        let v;
        if (d <= it.rf) v = it.floor + 0.4 * (e2 / (it.rf * it.rf));
        else {
          const c = (ex * it.ex + ez * it.ez) / d, c2 = (-ex * it.ez + ez * it.ex) / d;
          v = it.floor + 0.4 + (d - it.rf) * (0.42 + (lerp(it.sA, it.sB, smooth(c2 * 2 + 0.5)) - 0.42) * smooth((0.8 - c) / 0.45));
        }
        if (v < cut) cut = v;
      }
    }
    const cl = cx.at(px, pz);
    let rag = -9;
    if (cl) for (let n = 0; n < cl.length; n++) {
      const i = cl[n], ax = cv.x[i], az = cv.z[i], bx = cv.x[i + 1], bz = cv.z[i + 1], d = segDist(px, pz, ax, az, bx, bz, tmp);
      if (d >= REACH) continue;
      const t = tmp[1], left = (bx - ax) * (pz - az) - (bz - az) * (px - ax) > 0;
      let e = d - lerp(cv.w[i], cv.w[i + 1], t);
      if (e > 0) {
        if (rag === -9) rag = 0.7 * (vnoise(ps, 59, px / 10, pz / 10) - 0.5);
        e *= (1 + rag) * (left ? lerp(cv.sl[i], cv.sl[i + 1], t) : lerp(cv.sr[i], cv.sr[i + 1], t));
        if (d > REACH - 7) e += (d - REACH + 7) * 2.6;
      } else e = 0;
      const v = lerp(cv.f[i], cv.f[i + 1], t) + e;
      if (v < cut) cut = v;
    }
    out.add = add + hill; out.cut = cut; out.dune = dune;
  }
  return { out, at, cliffL };
}
