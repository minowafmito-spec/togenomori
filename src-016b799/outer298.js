import { OUT297, outerLand297, outerH297, outerWater297, outerOpen297 } from './land297-run.js';
import { LIFE309 } from './life309.js';
const Q298 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const OUTER298 = {
  on: OUT297.on && !(Q298 && Q298.get('outer298') === '0'),
  visit: { r: 11, up: 7 },
  look: { r: 3.2, n: 3 },
  find: { r: 1.9 },
  grade: 0.95, step: 0.75,
  fog: { cell: 8, r: 46 },
  tick: 0.4,
};
const T = OUTER298;
const FIND298 = {
  '岩の台地': ['ore', 'chippedTusk'], '礫漠': ['chippedTusk'], '川筋・湿地': ['deerAntler'],
  '草原・疎林': ['deerHide'], '海岸': ['pheasantFeather'],
};
export function findItem298(biome, has = () => true) {
  for (const id of FIND298[biome] || FIND298['海岸']) if (has(id)) return id;
  return has('hide') ? 'hide' : '';
}
export const landKey298 = (L) => (L ? L.seed.toString(36) + '.' + L.attempt : '');
export const restId298 = (key, id) => 'o' + key + '.' + String(id).toLowerCase();
export const isOuterId298 = (key) => typeof key === 'string' && /^[rf]:o[0-9a-z]+\.\d+\.[plh]\d+$/.test(key);
const H = outerH297;
const wetAt = (x, z) => outerWater297(x, z).depth;
export function tilt298(x, z, r) {
  const h0 = H(x, z);
  let m = 0;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, s = Math.sin(a), c = Math.cos(a);
    m = Math.max(m, Math.abs(H(x + s * r, z + c * r) - h0), Math.abs(H(x + s * r * 0.5, z + c * r * 0.5) - h0));
  }
  return m;
}
function wetNear(x, z, r) {
  let m = wetAt(x, z);
  for (let k = 0; k < 8; k++) m = Math.max(m, wetAt(x + Math.sin(k * Math.PI / 4) * r, z + Math.cos(k * Math.PI / 4) * r));
  return m;
}
const BODY = {
  Pine: [0.4, 0], Birch: [0.3, 0], Broadleaf: [0.42, 0], Beech: [0.44, 0], DeadSnag: [0.3, 0], DeadTree: [0.26, 0],
  Rock: [0.93, 0], Boulder: [0.95, 0], Outcrop: [1.28, 1.28], RockA: [0.77, 0], RockB: [0.54, 0], RockC: [1.43, 0], Slab: [1.28, 0],
  FallenLog: [0.36, 1.3], Driftwood: [0.21, 0.91], GiantLog: [0.72, 2.7], hut: [2.4, 0], shrine: [0.8, 0], boat: [0.6, 1.5],
};
function extra298(o) {
  const k = o.use || o.kind;
  if (k === 'rest') return [['Boulder', -1.2, -3.6, 1.5]];
  if (k === 'find') return o.reach !== 'hand' ? [['Boulder', 3.0, 2.2, 1.6]] : [];
  if (k === 'animal') return o.animal !== 'seabird' ? [['FallenLog', 0.9, 2.4, 1.1]] : [];
  if (k === 'rope' || k === 'vantage') return [];
  return wetAt(o.x - 2.8, o.z + 1.6) > 0.3 ? [] : [['Boulder', -2.8, 1.6, 1.9]];
}
const HUNT298 = [['DeadSnag', 2.5, 1.5, 1.5], ['Boulder', -2.2, -1.4, 2.0]];
function dry298(x, z) {
  for (let r = 0; r <= 12; r += 2) for (let k = 0; k < (r ? 12 : 1); k++) { const px = x + Math.cos(k * Math.PI / 6) * r, pz = z + Math.sin(k * Math.PI / 6) * r; if (!(wetAt(px, pz) > 0.02)) return [px, pz]; }
  return null;
}
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function putBody(out, kind, x, z, yaw, sc) {
  const B = BODY[kind];
  if (!B) return;
  const r = B[0] * sc;
  if (!B[1]) { out.push([x, z, r]); return; }
  const c = Math.cos(yaw), s = Math.sin(yaw), h = B[1] * sc;
  for (let t = -1; t <= 1; t++) out.push([x + c * t * h, z - s * t * h, r]);
}
export function bodies298(L, x, z, R, cache = null) {
  const out = [], S = L.chunkSize, B = L.bounds, far = R + 4;
  const ci0 = Math.max(0, Math.floor((x - far - B.x0) / S)), ci1 = Math.min(L.chunksX - 1, Math.floor((x + far - B.x0) / S));
  const cj0 = Math.max(0, Math.floor((z - far - B.z0) / S)), cj1 = Math.min(L.chunksZ - 1, Math.floor((z + far - B.z0) / S));
  for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
    const k = cj * 64 + ci;
    let list = cache ? cache.get(k) : null;
    if (!list) { list = L.scatter(ci, cj).filter((o) => BODY[o.kind]); if (cache) cache.set(k, list); }
    for (const o of list) if (Math.abs(o.x - x) < far && Math.abs(o.z - z) < far) putBody(out, o.kind, o.x, o.z, o.yaw, o.scale);
  }
  const turn = (o) => hash(o.x, o.z) * 6.283, near = (o, m) => Math.abs(o.x - x) < far + m && Math.abs(o.z - z) < far + m;
  const prop = (p, px, pz, yaw, sc) => putBody(out, p.kind, px, pz, p.kind === 'boat' ? yaw - Math.PI / 2 : yaw, p.kind === 'boat' ? 1 : sc);
  for (const o of L.places) {
    if (!near(o, 16)) continue;
    const a = turn(o);
    for (const p of o.props || []) {
      const px = o.x + (p.dx || 0), pz = o.z + (p.dz || 0), q = p.kind === 'boat' ? [px, pz] : dry298(px, pz);
      if (q) prop(p, q[0], q[1], a, p.scale || 1);
    }
    if (wetAt(o.x, o.z) > 0.25 || o.bare) continue;
    for (const [kind, dx, dz, sc] of extra298(o)) putBody(out, kind, o.x + dx, o.z + dz, a, sc);
  }
  for (const o of L.landmarks) if (near(o, 10)) for (const p of o.props || []) prop(p, o.x + (p.dx || 0), o.z + (p.dz || 0), turn(o), Math.min(p.scale || 1, p.kind === 'Beech' ? 2.3 : 2.2));
  for (const o of L.features || []) for (const p of o.props || []) if (near(p, 2)) prop(p, p.x, p.z, turn(p), p.scale || 1);
  for (const o of L.hunts) if (near(o, 4)) for (const [kind, dx, dz, sc] of HUNT298) putBody(out, kind, o.x + dx, o.z + dz, turn(o), sc);
  return out;
}
export function clearOf298(bodies, x, z, r) {
  for (let i = 0; i < bodies.length; i++) { const b = bodies[i]; if (Math.hypot(b[0] - x, b[1] - z) < b[2] + r) return false; }
  return true;
}
export function flood298(L, cx, cz, R, bodies, o = {}) {
  const st = o.step || T.step, n = Math.ceil(R / st), W = 2 * n + 1, seen = new Uint8Array(W * W), out = [];
  const X = (i) => cx + (i - n) * st, Z = (j) => cz + (j - n) * st;
  const free = (x, z) => clearOf298(bodies, x, z, 0.3) && outerOpenish(x, z, !!o.swim);
  const deep = (d) => !o.swim && d > 0.9;
  let start = -1, bs = Infinity;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const d = Math.hypot(i - n, j - n) * st;
    if (d > 3.2 || d >= bs) continue;
    const x = X(i), z = Z(j);
    if (!free(x, z) || deep(wetAt(x, z)) || (!o.swim && tilt298(x, z, 0.5) > 0.5)) continue;
    bs = d; start = j * W + i;
  }
  if (start < 0) return { at: out };
  const q = [start], hs = new Float64Array(W * W).fill(NaN);
  seen[start] = 1; hs[start] = H(X(start % W), Z((start / W) | 0));
  for (let k = 0; k < q.length; k++) {
    const c = q[k], i = c % W, j = (c / W) | 0, x = X(i), z = Z(j), h = hs[c], wd = wetAt(x, z);
    out.push([x, z, h, wd, Math.hypot(x - cx, z - cz)]);
    for (let e = 0; e < 8; e++) {
      const a = i + [1, -1, 0, 0, 1, 1, -1, -1][e], b = j + [0, 0, 1, -1, 1, -1, 1, -1][e];
      if (a < 0 || b < 0 || a >= W || b >= W || seen[b * W + a]) continue;
      const x2 = X(a), z2 = Z(b);
      if (Math.hypot(x2 - cx, z2 - cz) > R) continue;
      const h2 = H(x2, z2), w2 = wetAt(x2, z2), d = e < 4 ? st : st * 1.4142;
      if (deep(w2)) continue;
      if (!(o.swim && w2 > 0.9 && wd > 0.3) && Math.abs(h2 - h) > T.grade * d) continue;
      if (!free(x2, z2)) continue;
      seen[b * W + a] = 1; hs[b * W + a] = h2;
      q.push(b * W + a);
    }
  }
  return { at: out };
}
function outerOpenish(x, z, swim) {
  const B = OUT297.bounds;
  if (swim) return x > B.x0 + 10 && x < B.x1 - 10 && z > B.z0 + 10 && z < B.z1 - 2;
  return outerOpen297(x, z) || wetAt(x, z) > 0.3;
}
function pick(F, ok, cost) {
  let best = null, bc = Infinity;
  for (const c of F.at) { const k = cost(c); if (k < bc && ok(c)) { bc = k; best = c; } }
  return best;
}
const near2 = (list, x, z, min) => { let b = null, bd = Infinity; for (const p of list) { const d = Math.hypot(p.x - x, p.z - z); if (d >= min && d < bd) { bd = d; b = p; } } return b; };
function campSpot(L, p, bodies, R, pads) {
  const F = flood298(L, p.x, p.z, R, bodies);
  for (const [pad, tol, clr] of pads) {
    const c = pick(F, (q) => q[2] > OUT297.sea + 0.7 && tilt298(q[0], q[1], pad) <= tol && wetNear(q[0], q[1], pad + 0.6) <= 0 && clearOf298(bodies, q[0], q[1], clr), (q) => q[4]);
    if (!c) continue;
    const s = pick(F, (q) => { const d = Math.hypot(q[0] - c[0], q[1] - c[1]); return d >= 1.2 && d <= 1.85 && Math.abs(q[2] - c[2]) <= 0.35 && q[3] <= 0 && clearOf298(bodies, q[0], q[1], 0.5); }, (q) => q[4]);
    if (s) return { at: [c[0], c[1]], spot: [s[0], s[1]], pad, F };
  }
  return null;
}
const r2 = (v) => Math.round(v * 100) / 100;
const HERD = {
  hare: { kind: 'hare', r: 8, count: 3 }, deer: { kind: 'deer', r: 9, count: 3 }, pheasant: { kind: 'pheasant', r: 7, count: 2 },
  wolf: { kind: 'wolf', r: 6, count: 3, homeR: 0 }, bear: { kind: 'bear', r: 6, count: 1 },
  duck: { kind: 'duck', r: 4.5, count: 4 }, heron: { kind: 'heron', r: 6, count: 2 },
};
function herdSpot(L, p, kind, bodies) {
  const K = HERD[kind], F = flood298(L, p.x, p.z, 22, bodies, { step: 1.1 });
  const good = F.at.filter((q) => q[3] <= 0 && q[2] > OUT297.sea + 0.5 && tilt298(q[0], q[1], 0.8) < 0.62);
  if (good.length < 12) return null;
  let best = null, bn = -1;
  const want = Math.PI * K.r * K.r / (1.1 * 1.1);
  for (let i = 0; i < good.length; i += Math.max(1, good.length >> 6)) {
    const c = good[i];
    let n = 0;
    for (const q of good) if ((q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 < K.r * K.r) n++;
    const sc = n / want - c[4] * 0.012;
    if (sc > bn) { bn = sc; best = [c[0], c[1], n / want]; }
  }
  const r = best[2] > 0.62 ? K.r : Math.max(3, K.r * Math.sqrt(best[2] + 0.1));
  return { kind: K.kind, centre: [r2(best[0]), r2(best[1])], radius: r2(r), count: r < 4 ? Math.min(K.count, 2) : K.count, share: best[2] };
}
function waterSpot(x, z, kind, lo, hi, R, least) {
  const K = HERD[kind], st = 1.5, n = Math.ceil(R / st), cells = [];
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const px = x + i * st, pz = z + j * st;
    if (Math.hypot(px - x, pz - z) > R || px < OUT297.x0 + 12 || px > OUT297.bounds.x1 - 12 || pz < OUT297.bounds.z0 + 12 || pz > OUT297.bounds.z1 - 6) continue;
    const d = wetAt(px, pz);
    if (d >= lo && d <= hi) cells.push([px, pz]);
  }
  if (cells.length < least) return null;
  let best = null, bn = -1;
  for (let i = 0; i < cells.length; i += Math.max(1, cells.length >> 6)) {
    let m = 0;
    for (const q of cells) if ((q[0] - cells[i][0]) ** 2 + (q[1] - cells[i][1]) ** 2 < K.r * K.r) m++;
    const sc = m - Math.hypot(cells[i][0] - x, cells[i][1] - z) * 0.05;
    if (sc > bn) { bn = sc; best = [cells[i][0], cells[i][1], m]; }
  }
  if (!best || best[2] < least) return null;
  return { kind: K.kind, centre: [r2(best[0]), r2(best[1])], radius: K.r, count: Math.min(K.count, Math.max(1, Math.floor(best[2] / 3))), share: 1 };
}
function zonesOf(L, p, bodies) {
  const want = p.animal || p.prey, out = [];
  if (want === 'waterfowl' || want === 'seabird') {
    const duck = want === 'waterfowl' ? waterSpot(p.x, p.z, 'duck', 0.45, 9, 42, 5) : null;
    const heron = waterSpot(p.x, p.z, 'heron', 0.04, 0.28, want === 'seabird' ? 60 : 30, 3);
    if (duck) out.push(duck);
    if (heron) out.push(heron);
    if (want === 'seabird' || !out.length) { const b = herdSpot(L, p, 'pheasant', bodies); if (b) out.push(b); }
  } else {
    const z = herdSpot(L, p, HERD[want] ? want : 'hare', bodies);
    if (z) { if (p.prey === 'deer') z.count = 4; out.push(z); }
  }
  return out;
}
function ropeSpot(L, p, bodies) {
  const F = flood298(L, p.x, p.z, 12, bodies);
  const top = pick(F, (q) => q[3] <= 0 && tilt298(q[0], q[1], 0.5) <= 0.4 && clearOf298(bodies, q[0], q[1], 0.45), (q) => q[4]);
  if (!top) return null;
  let best = null, bs = 0;
  for (let d = 0; d < 32; d++) {
    const a = d * Math.PI / 16, dx = Math.sin(a), dz = Math.cos(a);
    let lip = -1, h0 = H(p.x, p.z), hl = h0;
    for (let s = 0.5; s <= 14; s += 0.5) {
      const h = H(p.x + dx * s, p.z + dz * s);
      if (lip < 0) { if (hl - h > 0.6) lip = s - 0.5; else { hl = h; continue; } }
      const h1 = H(p.x + dx * (s + 1), p.z + dz * (s + 1)), x = p.x + dx * s, z = p.z + dz * s;
      const ytop = H(p.x + dx * lip, p.z + dz * lip), drop = ytop - h;
      if (drop >= 2.6 && Math.abs(h1 - h) < 0.6 && wetAt(x, z) < 0.9 && clearOf298(bodies, x, z, 0.35) && outerOpenish(x, z, false)) {
        const sc = Math.min(drop, 12) / (3 + s - lip) - lip * 0.06;
        if (sc > bs) { bs = sc; best = { dx, dz, lip, s, drop, foot: [x, z], fy: h, ly: ytop }; }
        break;
      }
    }
  }
  if (!best) return null;
  const lx = p.x + best.dx * best.lip, lz = p.z + best.dz * best.lip;
  return { top: [r2(top[0]), r2(top[1])], y: top[2], lip: [r2(lx), r2(lz)], ly: best.ly, dir: [best.dx, best.dz], foot: [r2(best.foot[0]), r2(best.foot[1])], fy: best.fy, drop: r2(best.drop) };
}
let PLAN = null;
export function plan298() {
  if (!T.on) return null;
  const L = outerLand297();
  if (!L) return null;
  if (PLAN && PLAN.land === L) return PLAN;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const key = landKey298(L), P = { land: L, key, rests: [], forge: null, finds: [], zones: [], vantages: [], ropes: [], spots: [], lost: [], ms: 0 };
  const cache = new Map();
  const all = [...L.places, ...L.landmarks, ...L.hunts];
  for (const p of all) {
    const kind = p.id[0] === 'L' ? 'landmark' : p.id[0] === 'H' ? 'hunt' : p.kind;
    P.spots.push({ id: p.id, kind, name: p.name, x: r2(p.x), z: r2(p.z), y: H(p.x, p.z), text: p.text || '', reach: p.reach, land: p.kind });
  }
  const goals = P.spots.filter((s) => s.kind !== 'rest' && s.kind !== 'water');
  for (const p of L.places) {
    const bodies = bodies298(L, p.x, p.z, 24, cache);
    if (p.kind === 'rest') {
      const c = campSpot(L, p, bodies, 15, [[1.9, 0.28, 1.9], [1.7, 0.42, 1.6], [1.4, 0.6, 1.1]]);
      if (!c) { P.lost.push(p.id); continue; }
      const g = near2(goals, p.x, p.z, 25), y = H(c.at[0], c.at[1]);
      P.rests.push({ id: restId298(key, p.id), name: p.name, at: [r2(c.at[0]), r2(c.at[1])], spot: [r2(c.spot[0]), r2(c.spot[1])], face: g ? [g.x, g.z] : [c.at[0], c.at[1]],
        outer298: p.id, y, clear: (x, z, r) => clearOf298(bodies, x, z, r) && wetAt(x, z) <= 0 });
    } else if (p.kind === 'find') {
      const swim = p.reach === 'swim', F = flood298(L, p.x, p.z, swim ? 18 : 9, bodies, { swim });
      let c = null;
      for (const clr of [1.5, 1.1, 0.8, 0.42]) if (!c) c = pick(F, (q) => q[3] <= (swim ? 0.5 : 0.02) && tilt298(q[0], q[1], 0.45) <= 0.45 && clearOf298(bodies, q[0], q[1], clr), (q) => Math.abs(q[4] - 1.6) + q[3] * 8);
      if (!c) { P.lost.push(p.id); continue; }
      P.finds.push({ id: p.id, name: p.name, x: r2(c[0]), z: r2(c[1]), y: c[2], wet: c[3], biome: p.biome, n: p.reach === 'hand' || swim ? 2 : 1 });
    } else if (p.kind === 'animal') {
      const zs = zonesOf(L, p, bodies);
      if (!zs.length) { P.lost.push(p.id); continue; }
      for (const z of zs) P.zones.push({ ...z, from: p.id });
    } else if (p.kind === 'vantage') {
      const F = flood298(L, p.x, p.z, 6, bodies, { step: 0.5 });
      const c = pick(F, (q) => q[3] <= 0 && tilt298(q[0], q[1], 0.4) <= 0.42 && clearOf298(bodies, q[0], q[1], 0.42), (q) => q[4] - q[2] * 0.25);
      if (!c) { P.lost.push(p.id); continue; }
      P.vantages.push({ id: p.id, name: p.name, x: r2(c[0]), z: r2(c[1]), y: c[2] });
    } else if (p.kind === 'rope') {
      const c = ropeSpot(L, p, bodies);
      if (!c) { P.lost.push(p.id); continue; }
      P.ropes.push({ id: p.id, name: p.name, x: r2(p.x), z: r2(p.z), ...c });
    }
  }
  for (const p of L.hunts) {
    const zs = zonesOf(L, p, bodies298(L, p.x, p.z, 24, cache));
    if (!zs.length) P.lost.push(p.id);
    for (const z of zs) P.zones.push({ ...z, from: p.id });
  }
  if (LIFE309.on) for (const p of L.places) {
    if (p.kind !== 'water' || H(p.x, p.z) < OUT297.sea + 1.2 || P.zones.some((z) => z.kind === 'deer' && Math.hypot(z.centre[0] - p.x, z.centre[1] - p.z) < LIFE309.herds.apart)) continue;
    const z = herdSpot(L, p, 'deer', bodies298(L, p.x, p.z, 24, cache)); if (z) P.zones.push({ ...z, count: LIFE309.herds.n, from: p.id });
  }
  const bh = L.landmarks.find((p) => p.kind === 'boathouse');
  if (bh) {
    const bodies = bodies298(L, bh.x, bh.z, 24, cache);
    const c = campSpot(L, bh, bodies, 16, [[2.4, 0.4, 2.2], [2.1, 0.6, 1.6]]);
    if (c) {
      let bf = null, bt = Infinity;
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6, x = c.at[0] + Math.sin(a) * 2.05, z = c.at[1] + Math.cos(a) * 2.05;
        if (!clearOf298(bodies, x, z, 0.8) || wetNear(x, z, 1) > 0 || Math.hypot(x - c.spot[0], z - c.spot[1]) < 1.6) continue;
        const t = tilt298(x, z, 0.7) + Math.abs(H(x, z) - H(c.at[0], c.at[1])) * 1.5;
        if (t < bt) { bt = t; bf = [x, z]; }
      }
      if (bf && bt < 0.9) P.forge = { id: restId298(key, bh.id), name: '舟小屋の野鍛冶', at: [r2(c.at[0]), r2(c.at[1])], forge: [r2(bf[0]), r2(bf[1])], face: [bh.x, bh.z], spot: c.spot, outer298: bh.id };
    }
  }
  P.ms = typeof performance !== 'undefined' ? performance.now() - t0 : 0;
  PLAN = P;
  return P;
}
export function syncPlaces298(tab) {
  const P = plan298();
  const ids = (P ? P.rests.map((r) => r.id).concat(P.forge ? [P.forge.id] : []) : []).join();
  const cur = tab.rests.filter((r) => r.outer298).concat(tab.forges.filter((f) => f.outer298)).map((r) => r.id).join();
  if (ids === cur) return false;
  for (const k of ['rests', 'forges']) for (let i = tab[k].length - 1; i >= 0; i--) if (tab[k][i].outer298) tab[k].splice(i, 1);
  if (P) { tab.rests.push(...P.rests); if (P.forge) tab.forges.push(P.forge); }
  return true;
}
const IDS = /^[PLH]\d{1,2}$/;
const ids298 = (v, cap = 64) => { const out = []; if (Array.isArray(v)) for (const id of v) if (out.length < cap && typeof id === 'string' && IDS.test(id) && !out.includes(id)) out.push(id); return out; };
export const FOG298 = { nx: Math.ceil((OUT297.bounds.x1 - OUT297.bounds.x0) / T.fog.cell), nz: Math.ceil((OUT297.bounds.z1 - OUT297.bounds.z0) / T.fog.cell) };
FOG298.n = FOG298.nx * FOG298.nz; FOG298.bytes = Math.ceil(FOG298.n / 8);
export function state298(key = '') { return { key, seen: [], mark: [], took: [], fog: new Uint8Array(FOG298.bytes) }; }
export function fogCell298(x, z) {
  const B = OUT297.bounds, i = Math.floor((x - B.x0) / T.fog.cell), j = Math.floor((z - B.z0) / T.fog.cell);
  return i >= 0 && j >= 0 && i < FOG298.nx && j < FOG298.nz ? j * FOG298.nx + i : -1;
}
export const fogHas298 = (bits, k) => k >= 0 && (bits[k >> 3] & (1 << (k & 7))) !== 0;
export function fogOpen298(bits, x, z, r = T.fog.r) {
  if (!fin(x + z + r)) return 0;
  const B = OUT297.bounds, C = T.fog.cell;
  const i0 = Math.max(0, Math.floor((x - r - B.x0) / C)), i1 = Math.min(FOG298.nx - 1, Math.floor((x + r - B.x0) / C));
  const j0 = Math.max(0, Math.floor((z - r - B.z0) / C)), j1 = Math.min(FOG298.nz - 1, Math.floor((z + r - B.z0) / C));
  let n = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const dx = B.x0 + (i + 0.5) * C - x, dz = B.z0 + (j + 0.5) * C - z;
    if (dx * dx + dz * dz > r * r) continue;
    const k = j * FOG298.nx + i, b = 1 << (k & 7);
    if (!(bits[k >> 3] & b)) { bits[k >> 3] |= b; n++; }
  }
  return n;
}
export function fogCount298(bits) { let n = 0; for (let k = 0; k < bits.length; k++) { let v = bits[k]; while (v) { n += v & 1; v >>= 1; } } return n; }
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function fogText(bits) {
  let s = '';
  for (let i = 0; i < bits.length;) {
    let z = 0;
    while (i + z < bits.length && !bits[i + z]) z++;
    if (z >= 3 || i + z >= bits.length) { if (i + z >= bits.length) break; s += '.' + z.toString(36) + '.'; i += z; continue; }
    s += B64[bits[i] >> 2] + B64[(bits[i] & 3) << 4]; i++;
  }
  return s;
}
function fogRead(s) {
  const bits = new Uint8Array(FOG298.bytes);
  if (typeof s !== 'string' || s.length > FOG298.bytes * 3) return bits;
  for (let q = 0, i = 0; q < s.length && i < bits.length;) {
    if (s[q] === '.') { const e = s.indexOf('.', q + 1), z = e > 0 ? parseInt(s.slice(q + 1, e), 36) : NaN; if (!(z > 0)) break; i += z; q = e + 1; continue; }
    const a = B64.indexOf(s[q]), b = B64.indexOf(s[q + 1]);
    if (a < 0 || b < 0) break;
    bits[i++] = (a << 2) | (b >> 4); q += 2;
  }
  for (let k = FOG298.n; k < bits.length * 8; k++) bits[k >> 3] &= ~(1 << (k & 7));
  return bits;
}
export function clean298(o) {
  if (!o || typeof o !== 'object' || typeof o.l !== 'string' || !/^[0-9a-z]{1,8}\.\d{1,2}$/.test(o.l)) return null;
  const s = ids298(o.s), m = ids298(o.m), t = ids298(o.t), f = fogText(fogRead(o.f));
  if (!s.length && !m.length && !t.length && !f) return null;
  const out = { l: o.l };
  if (s.length) out.s = s;
  if (m.length) out.m = m;
  if (t.length) out.t = t;
  if (f) out.f = f;
  return out;
}
export const write298 = (st) => (st && st.key ? clean298({ l: st.key, s: st.seen, m: st.mark, t: st.took, f: fogText(st.fog) }) : null);
export function read298(o, key) {
  const c = clean298(o), st = state298(key);
  if (!c || c.l !== key) return st;
  st.seen = c.s || []; st.mark = c.m || []; st.took = c.t || []; st.fog = fogRead(c.f);
  return st;
}
const DIRS = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
export function dir298(dx, dz) {
  if (!fin(dx + dz)) return '';
  const a = Math.atan2(-dx, dz) / (Math.PI / 4);
  return DIRS[((Math.round(a) % 8) + 8) % 8];
}
export function nearest298(P, st, x, z, n = T.look.n) {
  const out = [];
  if (!P) return out;
  for (const s of P.spots) {
    if (st.seen.includes(s.id)) continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < T.visit.r) continue;
    out.push({ spot: s, d, dir: dir298(s.x - x, s.z - z) });
  }
  out.sort((a, b) => a.d - b.d);
  out.length = Math.min(out.length, n);
  return out;
}
export function line298(x, seen) {
  if (!T.on || !OUT297.on || !Number.isFinite(x)) return '';
  if (x > OUT297.x0) return 'land';
  return x > 120 && !(seen > 0) ? 'way' : '';
}
export const lookLine298 = (list) => list.map((q) => `${q.dir}に${q.spot.name}`).join('、');
export const ROPE298 = { list: null, fan: 0.5, el: 1.3, minUp: 1.3, reach: 21, n: 0 };
export function ropeAnchor298(x, z, Y, vx, vz, e0, out, C) {
  const R = ROPE298.list;
  if (!R || !(x > OUT297.x0)) return out;
  for (let i = 0; i < R.length; i++) {
    const r = R[i], up = r.ly - Y;
    if (!(up >= ROPE298.minUp)) continue;
    const ox = r.lip[0] - x, oz = r.lip[1] - z, s = Math.hypot(ox, oz);
    if (!(s > 0.6 && s < ROPE298.reach)) continue;
    const dx = ox / s, dz = oz / s, dot = dx * vx + dz * vz, cr = dx * vz - dz * vx, a = Math.abs(Math.atan2(cr, dot));
    if (a > ROPE298.fan) continue;
    if ((x - r.lip[0]) * r.dir[0] + (z - r.lip[1]) * r.dir[1] < 0.4) continue;
    const ay = r.ly + 0.05, hy = Y + C.hand, dist = Math.hypot(s, ay - hy), el = Math.atan2(ay - hy, s);
    if (dist > ROPE298.reach || Math.abs(el - e0) > ROPE298.el) continue;
    const sc = a + Math.abs(el - e0) * C.score.el + dist * C.score.dist - 1;
    if (!(sc < out.score)) continue;
    out.ok = true; out.kind = 'up'; out.score = sc; out.ax = r.lip[0]; out.ay = ay; out.az = r.lip[1];
    out.lx = r.lip[0] + dx * C.land; out.lz = r.lip[1] + dz * C.land; out.top = Math.max(r.ly, H(out.lx, out.lz));
    out.limb = false; out.pt = false; out.back = 0; out.soft = false; out.dx = dx; out.dz = dz; out.sLip = s; out.dist = dist;
    ROPE298.n++;
  }
  return out;
}
