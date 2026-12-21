import { hash4, rnd, srnd, clamp, lerp, smooth, TAU } from './outer297-hash.js';
import { OUTER297, SEA, chaikin } from './outer297-plan.js';
import { BIOME, FACIES, BIOME_NAMES } from './outer297-node.js';
export const QUOTA = { vantage: 6, rope: 5, rest: 4, find: 8, animal: 9, water: 4 };
const GRADE = [0.42, 0.78];
export function buildPlaces(plan, node) {
  const { ps, W, D, C, M, npx, npz, NP, F4, rivers, ponds, plateaus, spines, stacks, tors, bounds: B, areaK } = plan;
  const Lf = (i) => F4[i * 4 + 1];
  const wx = (px) => B.x0 + px, wz = (pz) => B.z0 + pz;
  const pxOf = plan.pxOf, pzOf = plan.pzOf, nodeOf = plan.nodeOf;
  const places = [], landmarks = [], hunts = [], groves = [], sites = [];
  const far = (px, pz, d) => { for (const s of sites) { const dx = s.px - px, dz = s.pz - pz; if (dx * dx + dz * dz < d * d) return false; } return true; };
  const desc = (px, pz) => { const d = node.describe(px, pz, 0, 0); return { biome: d.biome, facies: d.facies, level: d.level, L: d.L, dWater: d.dWater, rock: d.rock, relief: d.relief }; };
  const SPACE = 110, CLOSE = 78;
  const RL = plan.relief, wCut = new Float32Array(NP);
  if (RL) {
    for (let k = 0; k < RL.carve.x.length; k++) wCut[nodeOf(RL.carve.x[k], RL.carve.z[k])] = 7;
    for (const c of RL.cross) { const i = nodeOf(c.px, c.pz); for (const dj of [0, 1, -1, npx, -npx]) wCut[i + dj] = 0; }
    if (RL.notch) sites.push({ px: RL.notch.outer.px, pz: RL.notch.outer.pz });
  }
  const lvl = new Uint8Array(NP), pass = new Uint8Array(NP), wBase = new Float32Array(NP), rPen = new Float32Array(NP), Eh = new Float32Array(NP);
  const bioP = new Uint8Array(NP), facP = new Uint8Array(NP);
  const main = plan.main;
  if (main) {
    for (let i = main.first; i <= main.last; i++) {
      const u = (rivers.s[i] - (main.sSea - 36)) / 26, k = u > -1 && u < 1 ? (1 - u * u) * (1 - u * u) : 0;
      if (k > 0) { rivers.w[i] += 5.5 * k; rivers.dep[i] = lerp(rivers.dep[i], 1.9, k); }
    }
  }
  const fordSpots = [];
  function scanNodes() {
    for (let b = 0; b < npz; b++) for (let a = 0; a < npx; a++) {
      const i = b * npx + a, px = pxOf(a), pz = pzOf(b), d = desc(px, pz), L = d.L;
      lvl[i] = d.level; bioP[i] = d.biome; facP[i] = d.facies;
      Eh[i] = F4[i * 4] + OUTER297.bench * d.level + d.relief;
      let ok = L > 9 && d.level < 3 && px >= 0 && pz >= 0 && px <= W && pz <= D;
      for (const P of ponds) { const dx = px - P.x, dz = pz - P.z; if (dx * dx + dz * dz < (P.r * 1.3 + 8) * (P.r * 1.3 + 8)) ok = false; }
      let w = 1 + (d.level ? 0.3 : 1.6 * F4[i * 4 + 3]) + (L < 16 ? 0.6 : 0) + 0.25 * rnd(ps, 100, i, 0) + wCut[i];
      for (const t of tors) { const dx = px - t.x, dz = pz - t.z; if (dx * dx + dz * dz < (t.r + 5) * (t.r + 5)) w += 6; }
      pass[i] = ok ? 1 : 0; wBase[i] = w;
      let pen = 0;
      if (ok) {
        const dW = node.riverQ(px, pz);
        if (dW < 9) {
          const rs = node.riverState(), rec = rivers.list[rs.id];
          if (rec.kind === 'main') {
            pen = rs.s > rec.sSea - 70 ? 1e3 : 14;
            for (const f of fordSpots) { const dx = px - f.px, dz = pz - f.pz; if (dx * dx + dz * dz < 26 * 26) pen = 0.5; }
          } else pen = 2;
        }
      }
      rPen[i] = pen;
    }
  }
  const gatePts = plan.cfg.gates.map((g) => ({ id: g.id, name: g.name || g.id, px: 5, pz: clamp(g.z - B.z0, 8, D - 8), from: { x: g.x, z: g.z } }));
  for (const g of gatePts) sites.push({ px: g.px, pz: g.pz });
  function sight(px, pz, up) {
    const ti = nodeOf(px, pz), th = F4[ti * 4] + OUTER297.bench * lvl[ti] + up;
    let seen = 0, all = 0;
    for (let b = M; b < npz - M; b += 2) for (let a = M; a < npx - M; a += 2) {
      const i = b * npx + a;
      if (!(Lf(i) > 0)) continue;
      all++;
      const ex = pxOf(a), ez = pzOf(b), eh = Eh[i] + 1.7, dx = px - ex, dz = pz - ez, dist = Math.sqrt(dx * dx + dz * dz);
      const n = Math.floor(dist / C);
      let ok = true;
      for (let k = 1; k < n; k++) {
        const t = k / n, j = nodeOf(ex + dx * t, ez + dz * t);
        if (Eh[j] > eh + (th - eh) * t) { ok = false; break; }
      }
      if (ok) seen++;
    }
    return all ? seen / all : 0;
  }
  function add(list, o, keep = true) {
    o.id = (list === landmarks ? 'L' : list === hunts ? 'H' : 'P') + (list.length + 1);
    list.push(o);
    if (keep) sites.push({ px: o.px, pz: o.pz });
    return o;
  }
  const riverPoint = (rec, s) => {
    for (let i = rec.first; i < rec.last; i++) {
      if (rivers.s[i + 1] >= s) {
        const t = (s - rivers.s[i]) / Math.max(1e-6, rivers.s[i + 1] - rivers.s[i]);
        let dx = rivers.x[i + 1] - rivers.x[i], dz = rivers.z[i + 1] - rivers.z[i];
        const l = Math.sqrt(dx * dx + dz * dz) || 1;
        return { px: lerp(rivers.x[i], rivers.x[i + 1], t), pz: lerp(rivers.z[i], rivers.z[i + 1], t), tx: dx / l, tz: dz / l, w: lerp(rivers.w[i], rivers.w[i + 1], t) };
      }
    }
    return null;
  };
  const rimPoint = (P, d, lv, inset) => {
    let q = 0;
    const dx = OUT_DIRX[d], dz = OUT_DIRZ[d];
    for (; q < P.R * 2.2; q += 1.5) if (desc(P.x + dx * q, P.z + dz * q).level < lv) break;
    q = Math.max(0, q - inset);
    return { px: P.x + dx * q, pz: P.z + dz * q, q };
  };
  for (let it = 0; it < 8; it++) {
    const sh = [0, 0, 0, 0, 0];
    let nl = 0;
    for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) {
      if (!(Lf(b * npx + a) > 0)) continue;
      nl++; sh[desc(pxOf(a), pzOf(b)).biome]++;
    }
    for (let k = 0; k < 5; k++) sh[k] /= Math.max(1, nl);
    const kb = plan.knob;
    let ch = false;
    const gStep = 28 * Math.sqrt(areaK);
    if (sh[3] < 0.11 && plan.gravelDepth < 0.45 * W) { plan.gravelDepth += gStep; ch = true; } else if (sh[3] > 0.2) { plan.gravelDepth -= gStep; ch = true; }
    if (sh[4] < 0.12) {
      if (sh[0] >= sh[2] && kb.coastBand > 46) { kb.coastBand -= 6; ch = true; } else if (kb.rockBias < 0.3) { kb.rockBias += 0.075; ch = true; }
      if (kb.riverBand > 26 && sh[1] > 0.16) { kb.riverBand -= 3; ch = true; }
    }
    if (sh[0] > 0.36 && kb.coastBand > 46) { kb.coastBand -= 6; ch = true; }
    if (sh[2] > 0.36 && kb.rockBias < 0.3) { kb.rockBias += 0.075; ch = true; }
    if (!ch) break;
  }
  scanNodes();
  if (ponds.length) {
    const P = ponds[0];
    let best = null, bs = -1e18;
    for (let d = 0; d < 16; d++) {
      const px = P.x + OUT_DIRX[d] * (P.r + 17), pz = P.z + OUT_DIRZ[d] * (P.r + 17), e = desc(px, pz);
      const sc = -OUT_DIRX[d] * 2 + (e.biome === BIOME.grass ? 2 : 0) + rnd(ps, 101, d, 0);
      if (e.L > 30 && e.level === 0 && sc > bs) { bs = sc; best = { px, pz }; }
    }
    if (best) {
      add(hunts, { kind: 'hunt', prey: 'deer', name: '鹿の群れの木立', px: best.px, pz: best.pz, reach: 'horse', up: 7, text: '風下の木立、池のほとり。鹿の群れが水を飲みに来る。' });
      groves.push({ px: lerp(P.x, best.px, 1.25), pz: lerp(P.z, best.pz, 1.25), r: 36, density: 0.75, kinds: ['Broadleaf', 'Beech', 'Birch'] });
    }
  }
  if (plateaus.length && plateaus[0].den) {
    const dn = plateaus[0].den;
    add(hunts, { kind: 'hunt', prey: 'wolf', name: '台地の岩陰の巣', px: dn.cx + dn.dx * 7, pz: dn.cz + dn.dz * 7, reach: 'horse', up: 1.6, text: '台地の裾が引っ込んだ岩陰。狼の巣。' });
  }
  if (main) {
    const p = riverPoint(main, main.sSea - 36);
    if (p) {
      let best = null;
      for (const sgn of [1, -1]) {
        const px = p.px - p.tz * sgn * (p.w + 13), pz = p.pz + p.tx * sgn * (p.w + 13), e = desc(px, pz);
        if (e.L > 6 && (!best || e.L > best.L)) best = { px, pz, L: e.L };
      }
      if (best) add(hunts, { kind: 'hunt', prey: 'bear', name: '河口の淵', px: best.px, pz: best.pz, reach: 'horse', up: 1.6, text: '川が海に出る手前の深い淵。熊が魚を獲りに来る。' });
    }
  }
  {
    if (main && plan.mouth) {
      const m = plan.mouth;
      let hb = null;
      for (let q = 20; q < 90 && !hb; q += 4) for (const sgn of [1, -1]) {
        const px = m.bhx + m.nz * sgn * q + m.nx * 6, pz = m.bhz - m.nx * sgn * q + m.nz * 6, e = desc(px, pz);
        if (e.L > 9 && e.L < 26 && e.dWater > 12 && !hb && far(px, pz, 60)) hb = { px, pz };
      }
      if (hb) add(landmarks, { kind: 'boathouse', name: '入り江の舟小屋', px: hb.px, pz: hb.pz, reach: 'horse', up: 3, seen: sight(hb.px, hb.pz, 3), props: [{ kind: 'hut', dx: 0, dz: 0 }, { kind: 'boat', dx: 5, dz: 2 }, { kind: 'boat', dx: 7.5, dz: -1.5 }], text: '川が注ぐ入り江の浜の小屋と舟。' });
    }
    if (plateaus.length) {
      const P = plateaus[0];
      add(landmarks, { kind: 'summit', name: '台地の頂', px: P.x, pz: P.z, reach: 'hand', up: 9.5, tall: 16, seen: sight(P.x, P.z, 7), props: [{ kind: 'DeadSnag', dx: 0, dz: 0, scale: 1.9 }, { kind: 'Slab', dx: 1.6, dz: 0.8 }], text: '段になった台地の一番上。手でしか登れない。立ち枯れの大木が目印。' });
    }
    const gs = stacks.find((s) => s.great);
    if (gs) add(landmarks, { kind: 'stack', name: '沖の立岩', px: gs.x, pz: gs.z, reach: 'hand', up: 1, tall: gs.top - SEA, seen: sight(gs.x, gs.z, gs.top - SEA), props: [], text: '岬の先の海に立つ岩の柱。泳いで取りつき、手で登る。' });
    {
      let best = null, bs = -1;
      for (const need of [200, 120]) {
        for (const S of spines) for (const t of [0.86, 0.74]) {
          const n = S.pts.length, p = S.pts[Math.max(0, Math.round((n - 1) * t))];
          if (RL && RL.notch && RL.notch.spine === S.k && t > RL.notch.t - 0.05) continue;
          if (!(desc(p[0], p[1]).L > 14) || !far(p[0], p[1], need)) continue;
          const v = sight(p[0], p[1], 4);
          if (v > bs) { bs = v; best = { px: p[0], pz: p[1], spine: S.k }; }
        }
        if (best) break;
      }
      if (best) add(landmarks, { kind: 'shrine', name: '岬の祠', px: best.px, pz: best.pz, reach: 'foot', up: 4, seen: bs, spine: best.spine, props: [{ kind: 'shrine', dx: 0, dz: 0 }], text: '岬の背に立つ古い祠。外域のどこからでも見える。' });
    }
    {
      let tb = null, ts = -1;
      for (let pass2 = 0; pass2 < 3 && !tb; pass2++) for (let b = M + 2; b < npz - M - 2; b++) for (let a = M + 2; a < npx - M - 2; a++) {
        const i = b * npx + a;
        if (!(Lf(i) > 60 - 15 * pass2) || lvl[i] || !pass[i] || rPen[i] > 0 || F4[i * 4 + 3] > 0.25) continue;
        if (bioP[i] === BIOME.rock || (pass2 < 2 && bioP[i] !== BIOME.grass && bioP[i] !== BIOME.gravel)) continue;
        const px = pxOf(a) + 6 * srnd(ps, 102, i, 1), pz = pzOf(b) + 6 * srnd(ps, 102, i, 2);
        if (px < 170 || !far(px, pz, 190 - 40 * pass2)) continue;
        const ring = (Eh[i - 3] + Eh[i + 3] + Eh[i - 3 * npx] + Eh[i + 3 * npx]) / 4;
        if (Eh[i] - ring < 0.6 - 0.6 * pass2) continue;
        const v = sight(px, pz, 11) + 0.3 * rnd(ps, 102, i, 20);
        if (v > ts) { ts = v; tb = { px, pz }; }
      }
      if (tb) add(landmarks, { kind: 'tree', name: '一本ブナ', px: tb.px, pz: tb.pz, reach: 'horse', up: 11, seen: ts, props: [{ kind: 'Beech', dx: 0, dz: 0, scale: 2.4 }], text: '丘の上に一本だけ立つ大きなブナ。' });
    }
    if (landmarks.length < 5) {
      let hi = -1, hv = -1e9;
      for (let i = 0; i < NP; i++) if (Lf(i) > 20 && lvl[i] === 0 && Eh[i] > hv && far(pxOf(i % npx), pzOf((i - i % npx) / npx), 150)) { hv = Eh[i]; hi = i; }
      if (hi >= 0) { const a = hi % npx, b = (hi - a) / npx; add(landmarks, { kind: 'cairn', name: '尾根の積み石', px: pxOf(a), pz: pzOf(b), reach: 'hand', up: 3, seen: sight(pxOf(a), pzOf(b), 3), props: [{ kind: 'Slab', dx: 0, dz: 0 }], text: '尾根の一番高いところに積まれた石。' }); }
    }
  }
  const K = Math.max(1, areaK);
  const quota = {}; for (const k in QUOTA) quota[k] = Math.round(QUOTA[k] * K);
  const count = (k) => places.filter((p) => p.kind === k).length;
  const UP = { vantage: 6, rope: 6.5, rest: 8.4, find: 1.2, animal: 1.4, water: 7.2 };
  const MARK = { vantage: [{ kind: 'DeadTree', dx: 0.8, dz: -0.6, scale: 1.35 }, { kind: 'Stones', dx: 0, dz: 0 }], rest: [{ kind: 'Pine', dx: -2.2, dz: 1.4, scale: 1.5 }], water: [{ kind: 'Birch', dx: 2.6, dz: 1.8, scale: 1.2 }] };
  const place = (kind, use, name, px, pz, reach, extra) => add(places, Object.assign({ kind, use, name, px, pz, reach, up: UP[kind] }, extra || {}));
  if (main) {
    for (const f of [0.31 + 0.07 * srnd(ps, 103, 0, 0), 0.66 + 0.07 * srnd(ps, 103, 1, 0)]) {
      const p = riverPoint(main, f * main.sSea);
      if (p && far(p.px, p.pz, CLOSE) && p.px > 40 && count('water') < quota.water - 2) {
        fordSpots.push({ px: p.px, pz: p.pz });
        place('water', 'ford', '浅瀬の渡り', p.px, p.pz, 'horse', { text: '川底が浅く、馬でも渡れる瀬。' });
      }
    }
  }
  for (const rec of rivers.list) {
    if (rec.kind !== 'trib' || !rec.spring || count('water') >= quota.water - 1) continue;
    const s = rec.spring;
    const p = riverPoint(rec, 7) || { px: s.px, pz: s.pz, tx: 1, tz: 0, w: 1 };
    const px = p.px - p.tz * 4, pz = p.pz + p.tx * 4;
    if (far(px, pz, CLOSE)) place('water', 'spring', '湧き水', px, pz, 'foot', { text: '岩の裾から水が湧き、沢になって川へ下る。飲める。' });
  }
  {
    const cands = [];
    for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) {
      const i = b * npx + a;
      if (Lf(i) > 0 && Lf(i) < 16 && bioP[i] === BIOME.coast && facP[i] === 2 && pxOf(a) > 90) cands.push(i);
    }
    cands.sort((u, v) => hash4(ps, 104, u, 0) - hash4(ps, 104, v, 0) || u - v);
    for (const i of cands) {
      if (count('water') >= quota.water) break;
      const a = i % npx, b = (i - a) / npx, px = pxOf(a), pz = pzOf(b);
      if (far(px, pz, SPACE)) place('water', 'tidepool', '潮だまり', px, pz, 'foot', { up: 1, text: '岩棚に残った潮だまり。貝や小魚。' });
    }
  }
  if (plateaus.length) {
    const P = plateaus[0], d = hash4(ps, 105, 0, 0) & 15, p = rimPoint(P, d, 2, 5);
    if (p.q > 10 && far(p.px, p.pz, CLOSE)) place('vantage', 'vantage', '台地の縁の見晴らし', p.px, p.pz, 'horse', { text: '二段目の縁。外域の半分が見渡せる。' });
  }
  {
    const cands = [];
    for (const S of spines) {
      const n = S.pts.length, p = S.pts[Math.round((n - 1) * S.peakT)], q = S.pts[Math.round((n - 1) * 0.62)];
      cands.push({ px: p[0], pz: p[1], sc: S.H, name: '尾根の頂', reach: 'hand', text: '岩尾根の一番高いところ。岩棚を手で登る。' });
      cands.push({ px: q[0], pz: q[1], sc: S.H * 0.6, name: '尾根の肩', reach: 'foot', text: '尾根の肩。海と台地が両方見える。' });
    }
    for (const t of tors) if (t.h > 6.2) cands.push({ px: t.x, pz: t.z, sc: t.h * 1.6, name: '岩塔の上', reach: 'hand', text: '野に突き出た岩塔のてっぺん。' });
    cands.sort((u, v) => v.sc - u.sc || u.px - v.px);
    let nTor = 0, nRidge = 0;
    for (const c of cands) {
      if (count('vantage') >= quota.vantage) break;
      const isTor = c.name === '岩塔の上';
      if ((isTor && nTor >= 2 * K) || (!isTor && nRidge >= 3 * K)) continue;
      const e = desc(c.px, c.pz);
      if (!(e.L > 12) || e.level || !far(c.px, c.pz, SPACE)) continue;
      place('vantage', 'vantage', c.name, c.px, c.pz, c.reach, { text: c.text });
      if (isTor) nTor++; else nRidge++;
    }
  }
  if (plateaus.length) {
    const P = plateaus[0], d0 = hash4(ps, 106, 0, 0) & 15;
    const spec = [[3, 4, 'hand', '頂の縁の枯れ木', 5], [2, 3.5, 'horse', '二段目の縁の枯れ木', 10], [1, 3.5, 'horse', '一段目の縁の枯れ木', 0]];
    for (const [lv, inset, reach, name, turn] of spec) {
      if (count('rope') >= quota.rope) break;
      for (let k = 0; k < 16; k++) {
        const p = rimPoint(P, (d0 + turn + k * 3) & 15, lv, inset);
        if (p.q < 8 || !far(p.px, p.pz, lv === 3 ? 34 : CLOSE) || desc(p.px, p.pz).level !== lv) continue;
        place('rope', 'rope', name, p.px, p.pz, reach, { props: [{ kind: 'DeadSnag', dx: 0, dz: 0, scale: 1.3 }], text: '崖の上の立ち枯れ。綱を掛けて下と行き来できる。', level: lv });
        break;
      }
    }
  }
  if (RL) for (const c of RL.cliffs) {
    for (const sgn of [1, -1]) {
      const ox = c.x - c.nz * sgn * 0.3 * c.rad - c.nx * 40, oz = c.z + c.nx * sgn * 0.3 * c.rad - c.nz * 40;
      let q = 0;
      for (; q < 150; q += 1.5) { const x = ox + c.nx * q, z = oz + c.nz * q, L = node.planAt(x, z).L; if (sgn === 1 ? node.cliffL(x, z, L) > c.L0 + c.H / 1.65 + 2.5 : L > 7) break; }
      const px = ox + c.nx * q, pz = oz + c.nz * q;
      if (q >= 150 || !far(px, pz, 50) || desc(px, pz).level) continue;
      if (sgn === 1 && count('rope') < quota.rope) place('rope', 'rope', '海食崖の縁の枯れ木', px, pz, 'horse', { props: [{ kind: 'DeadSnag', dx: 0, dz: 0, scale: 1.3 }], text: '海の崖の縁の立ち枯れ。綱で下の浜と行き来できる。' });
      else if (sgn === -1 && count('animal') < 3) place('animal', 'animal', '海鳥の崖', px, pz, 'foot', { animal: 'seabird', up: 6.5, props: [{ kind: 'DeadSnag', dx: 0, dz: 0, scale: 1.3 }], text: '海鳥が崖の縁の枯れ木に集まる。' });
    }
  }
  {
    const cands = [];
    for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) {
      const i = b * npx + a;
      if (Lf(i) > 24 && Lf(i) < 44 && bioP[i] === BIOME.coast && facP[i] === 1 && pxOf(a) > 110) cands.push(i);
    }
    cands.sort((u, v) => hash4(ps, 107, u, 0) - hash4(ps, 107, v, 0) || u - v);
    for (const i of cands) {
      if (count('rope') >= quota.rope - 1) break;
      const a = i % npx, b = (i - a) / npx, px = pxOf(a), pz = pzOf(b);
      if (far(px, pz, SPACE)) place('rope', 'rope', '崖浜の上の枯れ木', px, pz, 'horse', { props: [{ kind: 'DeadSnag', dx: 0, dz: 0, scale: 1.3 }], text: '浜の崖の上。綱で浜へ下りられる。' });
    }
    const ts = tors.slice().sort((u, v) => v.h - u.h || u.x - v.x);
    for (const t of ts) {
      if (count('rope') >= quota.rope) break;
      if (t.h > 5 && far(t.x, t.z, SPACE)) place('rope', 'rope', '岩塔の枯れ木', t.x, t.z, 'hand', { props: [{ kind: 'DeadSnag', dx: 0, dz: 0, scale: 1.3 }], text: '岩塔の上の立ち枯れ。' });
    }
  }
  {
    const s = stacks.find((q) => !q.great && q.r > 5);
    if (s && far(s.x, s.z, 60)) place('find', 'find', '離れ岩の巣', s.x, s.z, 'hand', { text: '沖の離れ岩の上の海鳥の巣。羽根と卵。' });
    const hub = plan.hub;
    for (let k = 0; k < 16; k++) {
      const d = (hash4(ps, 108, 0, 0) + k * 5) & 15;
      let q = 60, hit = null;
      for (; q < Math.max(W, D); q += 3) {
        const px = hub.x + OUT_DIRX[d] * q, pz = hub.z + OUT_DIRZ[d] * q;
        if (px < 30 || pz < 12 || px > W - 12 || pz > D - 12) break;
        const L = node.planAt(px, pz).H;
        if (L < -53 && L > -58) { hit = { px, pz }; break; }
      }
      if (hit && far(hit.px, hit.pz, SPACE)) { place('find', 'find', '礁に乗り上げた舟', hit.px, hit.pz, 'swim', { props: [{ kind: 'boat', dx: 0, dz: 0 }], text: '礁に乗り上げた古い舟。泳いで行ける。' }); break; }
    }
  }
  if (RL) for (const h of RL.hollows) {
    if (!h.wet && far(h.x, h.z, 60)) place('find', 'find', '窪地の骨', h.x, h.z, 'foot', { props: [{ kind: 'DeerBones', dx: 0, dz: 0 }], text: '窪地の底に散らばる古い骨。' });
  }
  {
    const cands = [];
    for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) {
      const i = b * npx + a;
      if (pass[i] && Lf(i) > 16 && rPen[i] === 0 && pxOf(a) > 24) cands.push(i);
    }
    cands.sort((u, v) => hash4(ps, 109, u, 0) - hash4(ps, 109, v, 0) || u - v);
    const need = Math.round(36 * K) - places.length;
    const got = [];
    for (const space of [SPACE, 96, 84, 74]) {
      for (const i0 of cands) {
        if (got.length >= need) break;
        let i = i0;
        for (let db = -2; db <= 2; db++) for (let da = -2; da <= 2; da++) { const j = i0 + db * npx + da; if (j > 0 && j < NP && pass[j] && rPen[j] === 0 && Lf(j) > 16 && pxOf(j % npx) > 24 && Eh[j] > Eh[i] + 0.3) i = j; }
        const a = i % npx, b = (i - a) / npx, px = pxOf(a) + 5 * srnd(ps, 110, i, 0), pz = pzOf(b) + 5 * srnd(ps, 110, i, 1);
        if (!far(px, pz, space)) continue;
        let onTor = false;
        for (const t of tors) { const dx = px - t.x, dz = pz - t.z; if (dx * dx + dz * dz < (t.r + 3) * (t.r + 3)) onTor = true; }
        if (onTor) continue;
        const e = desc(px, pz);
        got.push({ i, px, pz, e, slope: Math.abs(Eh[i + 1] - Eh[i - 1]) + Math.abs(Eh[i + npx] - Eh[i - npx]) });
        sites.push({ px, pz });
      }
    }
    const rests = [];
    const flat = got.filter((g) => g.slope < 3.4 && g.e.level === 0 && g.e.biome !== BIOME.rock);
    if (flat.length < quota.rest) {
      const more = got.filter((g) => !flat.includes(g) && g.e.level === 0 && g.e.biome !== BIOME.rock).sort((u, v) => u.slope - v.slope || u.i - v.i);
      while (flat.length < quota.rest && more.length) flat.push(more.shift());
    }
    for (let n = 0; n < quota.rest && flat.length; n++) {
      let bi = 0, bs = -1e18;
      for (let k = 0; k < flat.length; k++) {
        const g = flat[k];
        let sc;
        if (n === 0) { const dx = g.px - gatePts[0].px, dz = g.pz - gatePts[0].pz, d = Math.sqrt(dx * dx + dz * dz); sc = -Math.abs(d - 150); }
        else { sc = 1e18; for (const r of rests) { const dx = g.px - r.px, dz = g.pz - r.pz; sc = Math.min(sc, dx * dx + dz * dz); } sc = Math.sqrt(sc); }
        sc += 14 * clamp(Eh[g.i] - (Eh[g.i - 3] + Eh[g.i + 3] + Eh[g.i - 3 * npx] + Eh[g.i + 3 * npx]) / 4, -3, 6);
        if (sc > bs) { bs = sc; bi = k; }
      }
      rests.push(flat[bi]); flat.splice(bi, 1);
    }
    const REST_N = ['野営の跡', '木陰の休み場', '風よけの岩陰', '川べりの休み場'];
    rests.forEach((g, n) => { g.used = true; add(places, { kind: 'rest', use: 'rest', name: REST_N[n % 4], px: g.px, pz: g.pz, reach: 'horse', props: [{ kind: 'FallenLog', dx: 1.6, dz: 0.4 }], text: '火を焚いて休める場所。' }, false); });
    const FIND = { [BIOME.coast]: ['流れ着いた舟', 'boat'], [BIOME.river]: ['流木の溜まり', 'Driftwood'], [BIOME.rock]: ['岩棚の積み石', 'Slab'], [BIOME.gravel]: ['骨の散る窪み', 'DeerBones'], [BIOME.grass]: ['倒れた大木', 'GiantLog'] };
    const ANIM = { [BIOME.coast]: ['海鳥の浜', 'seabird', 'DeadSnag', 6.5], [BIOME.river]: ['水鳥の浅瀬', 'waterfowl', 'Birch', 7.8], [BIOME.rock]: ['岩場の兎', 'hare', 'DeadSnag', 6.5], [BIOME.gravel]: ['礫原の兎', 'hare', 'DeadTree', 5.8], [BIOME.grass]: ['鹿の通い道', 'deer', 'Birch', 7.8] };
    {
      const pool = got.filter((g) => !g.used).map((g) => ({ g, up: Eh[g.i] - (Eh[g.i - 3] + Eh[g.i + 3] + Eh[g.i - 3 * npx] + Eh[g.i + 3 * npx]) / 4 }));
      pool.sort((u, v) => v.up - u.up || u.g.i - v.g.i);
      for (const q of pool) {
        if (count('vantage') >= quota.vantage) break;
        q.g.used = true;
        add(places, { kind: 'vantage', use: 'vantage', name: '丘の見晴らし', px: q.g.px, pz: q.g.pz, reach: 'horse', text: '小高い丘。まわりが見渡せる。' }, false);
      }
    }
    const rest = got.filter((g) => !g.used);
    let nf = count('find'), na = count('animal');
    const findMax = quota.find + (quota.rope - count('rope'));
    rest.forEach((g, n) => {
      const openGround = g.e.biome === BIOME.grass || g.e.biome === BIOME.gravel || g.e.biome === BIOME.river;
      let animal = (hash4(ps, 111, g.i, 0) & 255) < (openGround ? 160 : 90);
      if (na >= quota.animal) animal = false;
      if (nf >= findMax) animal = true;
      if (animal) { na++; add(places, { kind: 'animal', use: 'animal', name: ANIM[g.e.biome][0], animal: ANIM[g.e.biome][1], px: g.px, pz: g.pz, reach: 'horse', up: ANIM[g.e.biome][3], props: [{ kind: ANIM[g.e.biome][2], dx: 2.4, dz: -1.2, scale: 1.3 }], text: '獣や鳥が集まる場所。' }, false); }
      else {
        const snag = g.e.biome === BIOME.rock ? ['DeadSnag', 6.5] : g.e.biome === BIOME.gravel ? ['DeadTree', 5.8] : null;
        nf++; add(places, { kind: 'find', use: 'find', name: FIND[g.e.biome][0], px: g.px, pz: g.pz, reach: 'horse', up: snag ? snag[1] : UP.find, props: [{ kind: FIND[g.e.biome][1], dx: 0, dz: 0 }].concat(snag ? [{ kind: snag[0], dx: -2.2, dz: 1.3, scale: 1.3 }] : []), text: '調べると何か見つかる。' }, false);
      }
    });
  }
  for (const p of places) {
    if (p.up === undefined) p.up = UP[p.kind];
    if (MARK[p.kind] && p.use !== 'tidepool') p.props = MARK[p.kind].map((q) => Object.assign({}, q)).concat(p.props || []);
  }
  scanNodes();
  const used = new Uint8Array(NP), edgeGrade = new Map(), pin = new Map();
  let kS = 14, kR = 1;
  const weight = (j, i) => {
    if (!pass[j]) return 1e12;
    const a = j % npx, ai = i % npx, diag = a !== ai && j - a !== i - ai;
    const s = Math.abs(Eh[j] - Eh[i]) / (diag ? 22.627416997969522 : 16);
    return (1 + (wBase[j] - 1) * kR + rPen[j] + kS * s * s + (lvl[j] !== lvl[i] ? 5 : 0)) * (used[j] ? 0.5 : 1);
  };
  const standNode = (px, pz) => {
    const i0 = nodeOf(px, pz);
    if (pass[i0]) return i0;
    const a0 = i0 % npx, b0 = (i0 - a0) / npx;
    let best = -1, bd = 1e18;
    for (let rr = 1; rr < 12 && best < 0; rr++) {
      for (let b = b0 - rr; b <= b0 + rr; b++) for (let a = a0 - rr; a <= a0 + rr; a++) {
        if (a < 1 || b < 1 || a >= npx - 1 || b >= npz - 1 || !pass[b * npx + a]) continue;
        const dx = pxOf(a) - px, dz = pzOf(b) - pz, d = dx * dx + dz * dz;
        if (d < bd) { bd = d; best = b * npx + a; }
      }
    }
    return best;
  };
  const lay = (path, grade) => {
    for (let n = 0; n < path.length; n++) {
      used[path[n]] = 1;
      if (n > 0) {
        const u = Math.min(path[n - 1], path[n]), v = Math.max(path[n - 1], path[n]), key = u * NP + v;
        const g = edgeGrade.get(key);
        if (g === undefined || grade < g) edgeGrade.set(key, grade);
      }
    }
  };
  const all = [...gatePts.map((g) => ({ o: g, gate: true, reach: 'horse' })), ...landmarks.map((o) => ({ o, reach: o.reach })), ...hunts.map((o) => ({ o, reach: o.reach })), ...places.map((o) => ({ o, reach: o.reach }))];
  for (const v of all) v.node = standNode(v.o.px, v.o.pz);
  const routes = [];
  const V = all.filter((v) => v.reach === 'horse' && v.node >= 0);
  for (const v of V) pin.set(v.node, v.o);
  const linkCost = (u, v) => {
    const dx = u.o.px - v.o.px, dz = u.o.pz - v.o.pz, d = Math.sqrt(dx * dx + dz * dz), n = Math.max(1, Math.floor(d / 16));
    let c = d;
    for (let k = 1; k < n; k++) {
      const i = nodeOf(u.o.px - dx * k / n, u.o.pz - dz * k / n);
      if (!pass[i]) c += 40; else if (rPen[i] > 1) c += 25;
    }
    return c;
  };
  const links = [];
  for (let u = 0; u < V.length; u++) for (let v = u + 1; v < V.length; v++) links.push({ u, v, c: linkCost(V[u], V[v]) });
  links.sort((p, q) => p.c - q.c || p.u - q.u || p.v - q.v);
  const uf = V.map((_, k) => k), find = (k) => { while (uf[k] !== k) { uf[k] = uf[uf[k]]; k = uf[k]; } return k; };
  const tree = [], adj = V.map(() => []);
  for (const l of links) {
    const a = find(l.u), b = find(l.v);
    if (a !== b) { uf[a] = b; tree.push(l); adj[l.u].push(l.v); adj[l.v].push(l.u); l.tree = true; }
  }
  const hops = (u, v) => {
    const dist = new Int32Array(V.length).fill(-1), q = [u]; dist[u] = 0;
    for (let n = 0; n < q.length; n++) { const k = q[n]; if (k === v) return dist[k]; for (const m of adj[k]) if (dist[m] < 0) { dist[m] = dist[k] + 1; q.push(m); } }
    return 1e9;
  };
  const extra = [], nExtra = Math.round(0.3 * tree.length);
  for (const l of links) {
    if (extra.length >= nExtra) break;
    if (l.tree || hops(l.u, l.v) < 4) continue;
    extra.push(l); adj[l.u].push(l.v); adj[l.v].push(l.u);
  }
  kS = 14; kR = 1;
  for (const l of [...tree, ...extra]) {
    const dst = V[l.v].node, path = plan.route(V[l.u].node, (i) => i === dst, weight);
    if (path) lay(path, 0); else routes.push({ type: 'broken', from: V[l.u].o.id, to: V[l.v].o.id });
  }
  kS = 5; kR = 0.4;
  for (const v of all) {
    if (v.reach === 'horse' || v.node < 0) continue;
    if (v.reach === 'foot') pin.set(v.node, v.o);
    if (!used[v.node]) {
      const path = plan.route(v.node, (i) => used[i] === 1, weight);
      if (path) lay(path, 1); else routes.push({ type: 'broken', from: v.o.id, to: null });
    }
    if (v.reach !== 'foot') routes.push({ type: v.reach === 'swim' ? 'swim' : (Lf(nodeOf(v.o.px, v.o.pz)) < 0 ? 'swim+climb' : 'climb'), to: v.o.id, from: { x: wx(pxOf(v.node % npx)), z: wz(pzOf((v.node - v.node % npx) / npx)) } });
  }
  const nbr = new Map();
  for (const key of edgeGrade.keys()) {
    const u = Math.floor(key / NP), v = key - u * NP;
    (nbr.get(u) || nbr.set(u, []).get(u)).push(v); (nbr.get(v) || nbr.set(v, []).get(v)).push(u);
  }
  const posOf = (i) => {
    const o = pin.get(i);
    if (o) return [o.px, o.pz];
    const a = i % npx, b = (i - a) / npx;
    return [pxOf(a) + 4 * srnd(ps, 112, i, 0), pzOf(b) + 4 * srnd(ps, 112, i, 1)];
  };
  const T = { x: [], z: [], h: [], segA: [], segB: [], segG: [], chains: [] };
  const vOf = new Map();
  const isJ = (i) => nbr.get(i).length !== 2 || pin.has(i);
  const vertexAt = (i) => { let v = vOf.get(i); if (v === undefined) { const p = posOf(i); v = T.x.length; T.x.push(p[0]); T.z.push(p[1]); vOf.set(i, v); } return v; };
  const doneE = new Set();
  const nodesSorted = [...nbr.keys()].sort((p, q) => p - q);
  for (const i of nodesSorted) {
    if (!isJ(i)) continue;
    for (const first of nbr.get(i).slice().sort((p, q) => p - q)) {
      const k0 = Math.min(i, first) * NP + Math.max(i, first);
      if (doneE.has(k0)) continue;
      const chain = [i];
      let prev = i, cur = first, grade = 1;
      for (;;) {
        const key = Math.min(prev, cur) * NP + Math.max(prev, cur);
        doneE.add(key); grade = Math.min(grade, edgeGrade.get(key));
        chain.push(cur);
        if (isJ(cur)) break;
        const ns = nbr.get(cur), nx = ns[0] === prev ? ns[1] : ns[0];
        prev = cur; cur = nx;
      }
      const pts = chaikin(chain.map(posOf), 2);
      const ids = [vertexAt(chain[0])];
      for (let n = 1; n < pts.length - 1; n++) { ids.push(T.x.length); T.x.push(pts[n][0]); T.z.push(pts[n][1]); }
      ids.push(vertexAt(chain[chain.length - 1]));
      for (let n = 0; n < ids.length - 1; n++) { T.segA.push(ids[n]); T.segB.push(ids[n + 1]); T.segG.push(grade); }
      T.chains.push({ grade, ids });
    }
  }
  {
    const fords = [];
    for (let v = 0; v < T.x.length; v++) {
      const dW = node.riverQ(T.x[v], T.z[v]);
      if (dW < 1.5) { const rs = node.riverState(); if (!fords.some((f) => f.id === rs.id && Math.abs(f.s - rs.s) < 14)) fords.push({ id: rs.id, s: rs.s }); }
    }
    for (const f of fords) {
      const rec = rivers.list[f.id];
      for (let i = rec.first; i <= rec.last; i++) {
        const k = 1 - smooth(Math.abs(rivers.s[i] - f.s) / 13);
        if (k > 0) { rivers.dep[i] = lerp(rivers.dep[i], Math.min(rivers.dep[i], 0.3), k); rivers.w[i] *= 1 + 0.4 * k; }
      }
    }
    rivers.fords = fords;
  }
  const nv = T.x.length, h = new Float64Array(nv), vn = Array.from({ length: nv }, () => []);
  for (let v = 0; v < nv; v++) h[v] = node.heightAt(T.x[v], T.z[v], false);
  for (let s = 0; s < T.segA.length; s++) { vn[T.segA[s]].push(T.segB[s]); vn[T.segB[s]].push(T.segA[s]); }
  for (let it = 0; it < 3; it++) {
    const h2 = Float64Array.from(h);
    for (let v = 0; v < nv; v++) { let sum = 0; for (const m of vn[v]) sum += h2[m]; if (vn[v].length) h[v] = 0.5 * h2[v] + 0.5 * sum / vn[v].length; }
  }
  const segL = T.segA.map((a, s) => { const b = T.segB[s], dx = T.x[a] - T.x[b], dz = T.z[a] - T.z[b]; return Math.sqrt(dx * dx + dz * dz); });
  for (let it = 0; it < 120; it++) {
    let moved = 0;
    for (let s = 0; s < T.segA.length; s++) {
      const a = T.segA[s], b = T.segB[s], lim = GRADE[T.segG[s]] * segL[s], dh = h[b] - h[a];
      if (dh > lim) { const e = (dh - lim) * 0.5; h[a] += e; h[b] -= e; moved++; } else if (dh < -lim) { const e = (-dh - lim) * 0.5; h[a] -= e; h[b] += e; moved++; }
    }
    if (!moved) break;
  }
  for (let v = 0; v < nv; v++) T.h.push(Math.fround(h[v]));
  plan.trails = T;
  node.setTrails(T);
  const fin = (o) => {
    o.x = wx(o.px); o.z = wz(o.pz); o.y = node.heightAt(o.px, o.pz, true);
    const e = node.describe(o.px, o.pz, o.y, 0);
    o.biome = BIOME_NAMES[e.biome]; o.facies = FACIES[e.biome][e.facies];
    if (o.props) for (const p of o.props) { p.x = o.x + p.dx; p.z = o.z + p.dz; }
    return o;
  };
  places.forEach(fin); landmarks.forEach(fin); hunts.forEach(fin);
  plan.places = places; plan.landmarks = landmarks; plan.hunts = hunts;
  const pt = (p) => (p ? { x: wx(p.px === undefined ? p[0] : p.px), z: wz(p.pz === undefined ? p[1] : p.pz) } : null);
  const beside = (px, pz, kind, scale) => {
    let dx = 0, dz = 0;
    for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) if (node.trailQ(px + a, pz + b) > 2.8) { dx = a; dz = b; break; }
    return { kind, dx, dz, scale, x: wx(px + dx), z: wz(pz + dz) };
  };
  for (const f of plan.features) {
    f.x = wx(f.px); f.z = wz(f.pz); f.y = node.heightAt(f.px, f.pz, true);
    if (f.kind === 'tor' || f.kind === 'stack') { f.up = 0.6; f.tall = f.height; }
    else if (f.kind === 'hill') { const pine = hash4(ps, 371, Math.floor(f.px), Math.floor(f.pz)) & 1; f.up = pine ? 8.4 : 7.8; f.props = [beside(f.px, f.pz, pine ? 'Pine' : 'Birch', pine ? 1.5 : 1.3)]; }
    else if (f.kind === 'ridge') { f.up = 6.5; f.props = [beside(f.px, f.pz, 'DeadSnag', 1.3)]; }
    else if (f.kind === 'seacliff') {
      f.props = [f.ramp, f.scramble].filter((q) => q).map((q) => beside(q.px, q.pz, 'DeadSnag', 1.3));
      f.marks = f.props.map((p) => ({ x: p.x, y: node.heightAt(p.x - B.x0, p.z - B.z0, true), z: p.z, up: 6.5 }));
    }
    for (const k of ['beach', 'ramp', 'scramble']) if (k in f) f[k] = pt(f[k]);
    if (f.crossings) f.crossings = f.crossings.map(pt);
    if (f.line) f.line = f.line.map(pt);
  }
  plan.groves = groves.map((g) => ({ x: wx(g.px), z: wz(g.pz), r: g.r, density: g.density, kinds: g.kinds, px: g.px, pz: g.pz }));
  plan.gatePts = gatePts.map((g) => ({ id: g.id, name: g.name, x: wx(g.px), z: wz(g.pz), px: g.px, pz: g.pz, y: node.heightAt(g.px, g.pz, true), from: g.from }));
  plan.routes = routes;
  plan.trailsOut = T.chains.map((c) => ({ grade: c.grade ? 'foot' : 'horse', pts: c.ids.map((v) => ({ x: wx(T.x[v]), z: wz(T.z[v]), y: T.h[v] })) }));
  plan.trailStats = { vertices: nv, segments: T.segA.length, fords: rivers.fords.length, links: tree.length + extra.length, extra: extra.length };
  plan.planNodes = { lvl, pass, bioP, facP, Eh };
}
const C1 = 0.9238795325112867, S1 = 0.3826834323650898, C2 = 0.7071067811865476;
const OUT_DIRX = [1, C1, C2, S1, 0, -S1, -C2, -C1, -1, -C1, -C2, -S1, 0, S1, C2, C1];
const OUT_DIRZ = [0, S1, C2, C1, 1, C1, C2, S1, 0, -S1, -C2, -C1, -1, -C1, -C2, -S1];
export function planCheck(plan, node) {
  const { npx, npz, M, F4, rivers, NP } = plan, why = [];
  const shares = [0, 0, 0, 0, 0];
  let land = 0, all = 0;
  const { bioP } = plan.planNodes;
  for (let b = M; b < npz - M; b++) for (let a = M; a < npx - M; a++) {
    const i = b * npx + a;
    all++;
    if (F4[i * 4 + 1] > 0) { land++; shares[bioP[i]]++; }
  }
  for (let k = 0; k < 5; k++) shares[k] /= Math.max(1, land);
  const landShare = land / all;
  if (landShare < 0.44) why.push('land under 44 % of the extent');
  for (let k = 0; k < 5; k++) if (shares[k] < 0.08 || shares[k] > 0.4) why.push(`biome ${k} share ${shares[k].toFixed(3)}`);
  if (!plan.main || plan.main.sSea < 320) why.push('no river of 320 m');
  if (!plan.ponds.length) why.push('no pond');
  if (rivers.list.length < 2) why.push('no tributary');
  if (!plan.plateaus.length) why.push('no plateau');
  if (plan.landmarks.length < 5) why.push('landmarks ' + plan.landmarks.length);
  if (new Set(plan.landmarks.map((l) => l.kind)).size < plan.landmarks.length) why.push('landmark kinds repeat');
  if (plan.hunts.length < 3) why.push('hunts ' + plan.hunts.length);
  const want = Math.round(36 * Math.max(1, plan.areaK));
  if (plan.places.length < want - 3) why.push('places ' + plan.places.length);
  if (plan.routes.some((r) => r.type === 'broken')) why.push('a trail could not be laid');
  const T = plan.trails, uf = new Int32Array(T.x.length).map((_, k) => k);
  const find = (k) => { while (uf[k] !== k) { uf[k] = uf[uf[k]]; k = uf[k]; } return k; };
  for (let s = 0; s < T.segA.length; s++) uf[find(T.segA[s])] = find(T.segB[s]);
  const near = (px, pz) => { let b = -1, bd = 1e18; for (let v = 0; v < T.x.length; v++) { const dx = T.x[v] - px, dz = T.z[v] - pz, d = dx * dx + dz * dz; if (d < bd) { bd = d; b = v; } } return bd < 30 * 30 ? b : -1; };
  const g0 = plan.gatePts.length ? near(plan.gatePts[0].px, plan.gatePts[0].pz) : -1;
  let loose = 0;
  if (g0 < 0) why.push('no tread at the gate');
  else {
    const root = find(g0);
    for (const o of [...plan.gatePts, ...plan.landmarks, ...plan.hunts, ...plan.places]) {
      if (o.reach && o.reach !== 'horse' && o.reach !== 'foot') continue;
      const v = near(o.px, o.pz);
      if (v < 0 || find(v) !== root) loose++;
    }
    if (loose) why.push(loose + ' places off the treads');
  }
  return { ok: why.length === 0, why, shares, landShare, riverLength: plan.main ? plan.main.sSea : 0, tributaries: rivers.list.length - (plan.main ? 1 : 0), places: plan.places.length, loose };
}
const CLS = [
  ['tree', 7, 200], ['bush', 3.2, 210], ['rock', 6, 220], ['reed', 2.4, 230], ['log', 18, 240], ['cliff', 8, 250],
];
const DENS = [
  [[0, 0.05, 0.02, 0, 0.3, 0], [0.04, 0.25, 0.1, 0, 0.05, 0.5], [0, 0.02, 0.25, 0, 0.1, 0.3]],
  [[0.05, 0.3, 0.14, 0.25, 0.1, 0], [0.02, 0.35, 0.02, 0.8, 0.05, 0], [0.5, 0.5, 0.04, 0.15, 0.3, 0]],
  [[0.02, 0.08, 0.18, 0, 0.02, 0.6], [0.02, 0.1, 0.55, 0, 0.03, 0.5], [0.3, 0.2, 0.2, 0, 0.1, 0.6]],
  [[0, 0.06, 0.12, 0, 0.02, 0], [0, 0.12, 0.02, 0, 0.02, 0], [0.03, 0.04, 0.05, 0, 0.3, 0]],
  [[0.04, 0.45, 0.03, 0, 0.03, 0], [0.55, 0.5, 0.05, 0, 0.2, 0], [0.12, 0.9, 0.04, 0, 0.08, 0]],
];
const TREES = [
  [['Pine'], ['Pine'], ['Pine']],
  [['Birch', 'Sapling'], ['Sapling'], ['Birch', 'Broadleaf', 'Sapling']],
  [['Pine', 'DeadSnag'], ['DeadSnag', 'Pine'], ['Pine', 'Pine', 'DeadSnag']],
  [['DeadTree'], ['DeadSnag'], ['DeadTree', 'DeadSnag']],
  [['Broadleaf', 'Birch'], ['Broadleaf', 'Beech', 'Birch', 'Sapling'], ['Sapling', 'Birch']],
];
const BUSH = [['tussock', 'Sedge'], ['Sedge', 'Fern', 'Undergrowth'], ['Fern', 'tussock'], ['tussock'], ['tussock', 'Undergrowth', 'Fern', 'Sasa']];
const ROCKS = ['Rock', 'Boulder', 'Stones', 'RockA', 'RockB', 'RockC', 'Outcrop', 'Slab'];
const LOGS = [['Driftwood'], ['Driftwood', 'FallenLog'], ['FallenLog'], ['DeerBones'], ['FallenLog', 'FallenLog', 'GiantLog']];
export function scatterChunk(plan, node, land, ci, cj) {
  const { ps } = plan, B = plan.bounds, S = OUTER297.chunk;
  const x0 = ci * S, z0 = cj * S, out = [];
  for (let c = 0; c < CLS.length; c++) {
    const [cls, sp, stream] = CLS[c];
    const a0 = Math.floor(x0 / sp), a1 = Math.floor((x0 + S) / sp), b0 = Math.floor(z0 / sp), b1 = Math.floor((z0 + S) / sp);
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) {
      const roll = rnd(ps, stream, a, b);
      if (roll > 0.92) continue;
      const px = (a + rnd(ps, stream + 1, a, b)) * sp, pz = (b + rnd(ps, stream + 2, a, b)) * sp;
      if (px < x0 || pz < z0 || px >= x0 + S || pz >= z0 + S) continue;
      const e = node.describe(px, pz, 0, 0);
      if (e.dTrail < 2.8) continue;
      let d = DENS[e.biome][e.facies][c];
      if (cls === 'reed' ? e.dWater > 5 : cls !== 'cliff' && cls !== 'tree' && roll >= d) continue;
      const x = B.x0 + px, z = B.z0 + pz, y = land.heightAt(x, z), g = land.gradeAt(x, z);
      const wet = node.water(px, pz, y), depth = wet === wet ? wet - y : 0;
      e.sea = e.L < 10 && y < SEA;
      if (cls === 'reed') { if (depth > 0.7 || (depth <= 0 && e.dWater > 5)) continue; if (e.sea) continue; if (depth > 0) d = Math.max(d, 0.5); }
      else if (depth > 0.05) { if (!(cls === 'rock' && depth < 0.5)) continue; }
      if (cls === 'tree') {
        if (g > 0.6) continue;
        for (const gr of plan.groves) { const dx = px - gr.px, dz = pz - gr.pz, q = dx * dx + dz * dz; if (q < gr.r * gr.r) d = Math.max(d, gr.density * (1 - q / (gr.r * gr.r) * 0.5)); }
      }
      if (cls === 'cliff') { if (g < 1.73) continue; d = Math.max(d, 0.35); }
      else if (cls !== 'rock' && g > 0.95) continue;
      if (e.sea && cls !== 'rock') continue;
      if (roll >= d) continue;
      const pick = hash4(ps, stream + 3, a, b);
      let kind;
      if (cls === 'tree') { const t = TREES[e.biome][e.facies]; kind = t[pick % t.length]; for (const gr of plan.groves) { const dx = px - gr.px, dz = pz - gr.pz; if (dx * dx + dz * dz < gr.r * gr.r) kind = gr.kinds[pick % gr.kinds.length]; } }
      else if (cls === 'bush') { const t = BUSH[e.biome]; kind = t[pick % t.length]; }
      else if (cls === 'rock') kind = ROCKS[pick % ROCKS.length];
      else if (cls === 'reed') kind = 'Reeds';
      else if (cls === 'log') { const t = LOGS[e.biome]; kind = t[pick % t.length]; }
      else kind = 'CliffPiece';
      out.push({ cls, kind, x, y, z, yaw: rnd(ps, stream + 4, a, b) * TAU, scale: 0.78 + 0.5 * rnd(ps, stream + 5, a, b) });
    }
  }
  return out;
}
