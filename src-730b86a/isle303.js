import { gnoise, vnoise, smooth, hash4 } from './outer297-hash.js';
import { MAT } from './outer297-node.js';
export const ISLE303 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('isle303') === '0'),
  isles: [{ id: 'near', name: '手前の小島', r: 28, plain: 2.6, top: 5.2, route: [110, 230] }, { id: 'far', name: '沖の島', r: 40, plain: 3.4, top: 9, route: [240, 520] }],
  edge: 30,
  apart: 34,
  foot: { r: 96, step: 1.5, grade: 0.95 },
  beach: [0.16, 0.5],
  swim: 18,
  pass: { half: 9, soft: 8, deep: 2.8 },
};
const K = 1.4142135623730951;
const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const DIR16 = Array.from({ length: 16 }, (_, k) => [Math.sin(k * Math.PI / 8), Math.cos(k * Math.PI / 8)]);
export function putIn303(H, D, x0, z0, o = ISLE303.foot) {
  const st = o.step, n = Math.ceil(o.r / st), W = 2 * n + 1, hs = new Float32Array(W * W).fill(NaN), g = new Float32Array(W * W).fill(1e9), q = [n * W + n];
  hs[q[0]] = H(x0, z0); g[q[0]] = 0;
  let best = null;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], i = c % W, j = (c / W) | 0, x = x0 + (i - n) * st, z = z0 + (j - n) * st, d = D(x, z);
    if (best && g[c] > best.walk + 14) break;
    if (d >= ISLE303.beach[0] && d <= ISLE303.beach[1]) {
      for (const [a, b] of DIR16) {
        const d4 = D(x + a * 4, z + b * 4), d9 = D(x + a * 9, z + b * 9), d20 = D(x + a * 20, z + b * 20);
        if (!(d4 > d && d9 > 0.9 && d20 > 1)) continue;
        const s = Math.min(1.6, d4) + Math.min(3, d9) * 0.5 - D(x - a * 3, z - b * 3) * 3 - g[c] * 0.05;
        if (!best || s > best.s) best = { x, z, yaw: Math.atan2(a, b), walk: g[c], s };
      }
    }
    if (d > 0.9) continue;
    for (const [a, b] of DIR8) {
      const u = i + a, v = j + b, m = v * W + u, len = a && b ? st * K : st;
      if (u < 0 || v < 0 || u >= W || v >= W) continue;
      if (hs[m] !== hs[m]) hs[m] = H(x0 + (u - n) * st, z0 + (v - n) * st);
      if (!(Math.abs(hs[m] - hs[c]) <= o.grade * len) || !(g[c] + len < g[m] - 1e-3)) continue;
      g[m] = g[c] + len; q.push(m);
    }
  }
  return best;
}
export function sites303(B, at, put, stacks = []) {
  const st = 8, nx = Math.round((B.x1 - B.x0) / st), nz = Math.round((B.z1 - B.z0) / st), L = new Float32Array(nx * nz), hull = new Float32Array(nx * nz), g = new Float32Array(nx * nz).fill(1e9), from = new Int32Array(nx * nz).fill(-1);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const p = at(B.x0 + (i + 0.5) * st, B.z0 + (j + 0.5) * st); L[j * nx + i] = p.L; hull[j * nx + i] = p.H; }
  const i0 = Math.max(0, Math.min(nx - 1, Math.floor((put.x - B.x0) / st))), j0 = Math.max(0, Math.min(nz - 1, Math.floor((put.z - B.z0) / st))), q = [j0 * nx + i0];
  g[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], i = c % nx, j = (c / nx) | 0;
    for (const [a, b] of DIR8) {
      const u = i + a, v = j + b, m = v * nx + u, len = a && b ? st * K : st;
      if (u < 2 || v < 2 || u >= nx - 2 || v >= nz - 2 || !(L[m] < -3) || !(g[c] + len < g[m] - 1e-3)) continue;
      g[m] = g[c] + len; from[m] = c; q.push(m);
    }
  }
  const reef = (c) => { const out = []; for (let k = 0; c >= 0 && k < 4000; k++, c = from[c]) if (hull[c] < -34 && hull[c] > -76) out.push([B.x0 + (c % nx + 0.5) * st, B.z0 + (((c / nx) | 0) + 0.5) * st]); return out; };
  const out = [];
  for (const I of ISLE303.isles) {
    let best = null, bs = -1e9;
    for (const k of [1, 0.84, 0.7]) {
      const r = I.r * k, e = r + ISLE303.edge;
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
        const c = j * nx + i, x = B.x0 + (i + 0.5) * st, z = B.z0 + (j + 0.5) * st;
        if (!(g[c] < 1e8) || !(hull[c] < -(72 + r * 1.25)) || !(L[c] < -(60 + r)) || x - B.x0 < e || B.x1 - x < e || z - B.z0 < e || B.z1 - z < e) continue;
        if (out.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r + ISLE303.apart) ** 2) || stacks.some((s) => (s.x - x) ** 2 + (s.z - z) ** 2 < (s.r + r + 20) ** 2)) continue;
        const R = I.route, off = g[c] < R[0] ? R[0] - g[c] : g[c] > R[1] ? g[c] - R[1] : 0, s = -off - 0.12 * Math.abs(g[c] - (R[0] + R[1]) / 2) - 0.02 * -L[c];
        if (s > bs) { bs = s; best = { id: I.id, name: I.name, r, k, plain: I.plain, top: I.top * (0.6 + 0.4 * k), x, z, route: g[c], off: -L[c], c }; }
      }
      if (best) break;
    }
    if (best) { best.reef = reef(best.c); delete best.c; out.push(best); }
  }
  return out;
}
export function ground303(I, ps, dx, dz) {
  const d = Math.sqrt(dx * dx + dz * dz);
  if (d > I.r * 1.35 + 26) return -1e9;
  const nx = d > 0.01 ? dx / d : 1, nz = d > 0.01 ? dz / d : 0, lee = nx * I.ux + nz * I.uz;
  const R = I.r * (1 + 0.2 * gnoise(ps, 401 + I.n, nx * 1.3 + 7.7, nz * 1.3 + 2.9)) + 2.2 * gnoise(ps, 411 + I.n, dx / 9, dz / 9);
  const e = R - d, kL = smooth((lee + 0.25 + 0.3 * gnoise(ps, 421 + I.n, dx / 14, dz / 14)) / 0.6);
  if (e < 0) return kL * (e > -9 ? e * 0.13 : -1.17 + (e + 9) * 0.6) + (1 - kL) * e * 1.5;
  const beach = e < 9 ? e * 0.115 : 1.035 + (I.plain - 1.035) * smooth((e - 9) / 13), rock = (I.plain + 1.2 + 1.2 * vnoise(ps, 431 + I.n, dx / 6, dz / 6)) * smooth(e / 2.6) + 0.06 * Math.min(e, 14);
  const kx = dx + I.ux * I.r * 0.28, kz = dz + I.uz * I.r * 0.28, w = kx * I.ux + kz * I.uz, kr = I.r * (w > 0 ? 0.62 : 0.4), kd = Math.sqrt(kx * kx + kz * kz);
  const knoll = kd < kr ? I.top * smooth((1 - kd / kr) * 1.12) : 0;
  return (beach * kL + rock * (1 - kL) + knoll) + 0.45 * gnoise(ps, 441 + I.n, dx / 5.5, dz / 5.5) * smooth(e / 8);
}
const REACH = (I) => I.r * 1.35 + 26;
export function isleAt303(list, x, z, pad = 0) { for (const I of list || []) if ((x - I.x) ** 2 + (z - I.z) ** 2 < (I.r * 1.2 + pad) ** 2) return I; return null; }
export function isles303(land, sea = -9) {
  if (!ISLE303.on || !land || land.isles303 || !land._node) return null;
  land.isles303 = []; land.put303 = null;
  const B = land.bounds, node = land._node, ps = land._plan.ps, bh = land.landmarks.find((p) => p.kind === 'boathouse') || land.landmarks.find((p) => p.kind === 'shrine') || land.landmarks[0];
  const D = (x, z) => { if (x < B.x0 + 14 || x > B.x1 - 14 || z < B.z0 + 14 || z > B.z1 - 14) return 0; const w = land.waterInfo(x, z); return w && w.kind === 'sea' ? w.depth : 0; };
  if (!bh) return null;
  const put = putIn303((x, z) => land.heightAt(x, z), D, bh.x, bh.z) || putIn303((x, z) => land.heightAt(x, z), D, bh.x, bh.z, { ...ISLE303.foot, r: 150, grade: 1.6 });
  if (!put) return null;
  land.put303 = put;
  const list = sites303(B, (x, z) => node.planAt(x - B.x0, z - B.z0), put, land.stacks);
  if (!list.length) return null;
  list.forEach((I, n) => { const dx = put.x - I.x, dz = put.z - I.z, l = Math.sqrt(dx * dx + dz * dz) || 1; I.n = n; I.ux = dx / l; I.uz = dz / l; I.px = I.x - B.x0; I.pz = I.z - B.z0; });
  const cut = [], P = ISLE303.pass; let cx0 = 1e9, cx1 = -1e9, cz0 = 1e9, cz1 = -1e9;
  for (const I of list) for (let k = 0; k < I.reef.length; k++) {
    const a = I.reef[k], b = I.reef[k + 1] && Math.hypot(I.reef[k + 1][0] - a[0], I.reef[k + 1][1] - a[1]) < 13 ? I.reef[k + 1] : a, s = [a[0] - B.x0, a[1] - B.z0, b[0] - B.x0, b[1] - B.z0];
    cut.push(s); cx0 = Math.min(cx0, s[0], s[2]); cx1 = Math.max(cx1, s[0], s[2]); cz0 = Math.min(cz0, s[1], s[3]); cz1 = Math.max(cz1, s[1], s[3]);
  }
  const reefAt = (x, z) => { const q = node.planAt(x - B.x0, z - B.z0); return q.L < -8 && q.H < -34 && q.H > -76; };
  const line = (a, b) => {
    const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / 6); let was = null;
    for (let k = 0; k <= n; k++) {
      const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n, at = reefAt(x, z) ? [x - B.x0, z - B.z0] : null;
      if (at) { const s = was ? [was[0], was[1], at[0], at[1]] : [at[0], at[1], at[0], at[1]]; cut.push(s); cx0 = Math.min(cx0, s[0], s[2]); cx1 = Math.max(cx1, s[0], s[2]); cz0 = Math.min(cz0, s[1], s[3]); cz1 = Math.max(cz1, s[1], s[3]); }
      was = at;
    }
  };
  for (const I of list) line(put, I);
  for (let k = 1; k < list.length; k++) line(list[k - 1], list[k]);
  const W = P.half + P.soft;
  const dig = (px, pz, h) => {
    if (h < sea - P.deep || h > sea + 1.5 || px < cx0 - W || px > cx1 + W || pz < cz0 - W || pz > cz1 + W) return h;
    let d2 = W * W;
    for (const s of cut) {
      const bx = s[2] - s[0], bz = s[3] - s[1], l = bx * bx + bz * bz, t = l > 0 ? Math.max(0, Math.min(1, ((px - s[0]) * bx + (pz - s[1]) * bz) / l)) : 0, a = px - s[0] - bx * t, b = pz - s[1] - bz * t, q = a * a + b * b;
      if (q < d2) d2 = q;
    }
    const k = 1 - smooth((Math.sqrt(d2) - P.half) / P.soft);
    return k > 0 ? Math.fround(h + (Math.min(h, sea - P.deep) - h) * k) : h;
  };
  const over = (px, pz, h0) => { const h = dig(px, pz, h0); for (const I of list) { const a = px - I.px, b = pz - I.pz, r = REACH(I); if (a * a + b * b < r * r) { const g = sea + ground303(I, ps, a, b); if (g > h) return Math.fround(g); } } return h; };
  const post = node.post, height = node.height, describe = node.describe;
  node.post = (px, pz, pre, g, trails) => over(px, pz, post(px, pz, pre, g, trails));
  node.height = (i, j, trails) => over(node.pos(i), node.pos(j), height(i, j, trails));
  node.describe = (px, pz, h, slope) => {
    const q = describe(px, pz, h, slope);
    for (const I of list) {
      const a = px - I.px, b = pz - I.pz;
      if (a * a + b * b > REACH(I) ** 2) continue;
      const g = ground303(I, ps, a, b);
      if (g < -3.5) continue;
      const wood = vnoise(ps, 451 + I.n, a / 13, b / 13), y = h === 0 && slope === 0 ? g : h - sea;
      q.biome = y > 1.5 ? 4 : 0; q.facies = y > 1.5 ? (wood > 0.46 ? 1 : 0) : y > 0.2 && a * I.ux + b * I.uz < 0 ? 2 : 0; q.L = Math.max(-5, y * 4); q.sea = y < 0; q.dWater = 30; q.rock = 0;
      q.mat = y < 0 ? (slope > 0.95 ? MAT.rock : MAT.seabed) : slope > 0.95 ? MAT.rock : y < 1.35 ? (a * I.ux + b * I.uz > -0.2 * I.r ? MAT.sand : MAT.shingle) : q.facies === 1 ? MAT.litter : MAT.grass;
      break;
    }
    return q;
  };
  land.clearCache();
  land.isles303 = list;
  places303(land, list, sea);
  return list;
}
function places303(land, list, sea) {
  const H = (x, z) => land.heightAt(x, z), put = land.put303;
  const add = (o) => { o.y = H(o.x, o.z); for (const p of o.props || []) { p.x = o.x + p.dx; p.z = o.z + p.dz; } o.isle303 = true; land.places.push(o); return o; };
  const base = { biome: '海岸', facies: '砂浜' };
  add({ ...base, id: 'P90', kind: 'water', use: 'water', bare: true, name: '舟出の浜', x: put.x - Math.sin(put.yaw) * 4, z: put.z - Math.cos(put.yaw) * 4, reach: 'foot', up: 1, props: [], text: '丸木舟の置いてある浜。礁の外の島へは、ここから漕いで渡る。' });
  const at = (I, a, b, lo, hi, flat = 1) => {
    let best = null, bs = 1e9;
    for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) {
      const x = I.x + (I.ux * a - I.uz * b) * I.r + i * 1.6, z = I.z + (I.uz * a + I.ux * b) * I.r + j * 1.6, y = H(x, z) - sea;
      if (y < lo || y > hi) continue;
      let t = 0; for (const [u, v] of DIR8) t = Math.max(t, Math.abs(H(x + u * 2, z + v * 2) - sea - y));
      const s = t * 6 * flat + Math.hypot(i, j) * 0.3;
      if (s < bs) { bs = s; best = { x, z }; }
    }
    return best;
  };
  const [N, F] = [list.find((I) => I.id === 'near'), list.find((I) => I.id === 'far')];
  const put1 = (I, spot, o) => { if (spot) add({ ...base, ...spot, up: 2, reach: 'boat', ...o }); };
  if (N) {
    put1(N, at(N, 0.3, 0.1, 1.7, 5), { id: 'P91', kind: 'rest', use: 'rest', name: '小島の野営地', props: [{ kind: 'Pine', dx: -2.6, dz: 1.6, scale: 1.4 }], text: '手前の小島の風下。舟を浜に着けて火を焚ける。' });
    put1(N, at(N, 0.55, -0.6, 0.5, 2.4), { id: 'P92', kind: 'animal', use: 'animal', animal: 'seabird', name: '小島の鳥の浜', props: [], text: '小島の浅瀬に鳥が降りる。' });
    put1(N, at(N, 0.35, 0.75, 0.3, 1.6), { id: 'P93', kind: 'find', use: 'find', name: '小島に流れ着いた舟', props: [{ kind: 'boat', dx: -2.6, dz: 0.6 }], text: '小島の浜に流れ着いた古い舟。' });
  }
  if (F) {
    put1(F, at(F, 0.25, -0.35, 2.4, 9), { id: 'P94', kind: 'animal', use: 'animal', animal: 'bear', name: '沖の島の熊の森', props: [{ kind: 'DeadSnag', dx: 2.5, dz: 1.5, scale: 1.4 }], text: '沖の島の林。泳いで渡ってきた熊が棲む。' });
    put1(F, at(F, -0.28, 0, 8, 16, 0.6), { id: 'P95', kind: 'vantage', use: 'vantage', name: '沖の島の頂', props: [{ kind: 'DeadTree', dx: 1.2, dz: -0.8, scale: 1.3 }], text: '島の背の一番高い所。外域の岸が端から端まで見える。' });
    put1(F, at(F, -0.66, 0.34, 2.5, 9, 0.5), { id: 'P96', kind: 'find', use: 'find', name: '沖の島の岩棚', biome: '岩の台地', facies: '岩棚', reach: 'hand', props: [{ kind: 'Slab', dx: -1.6, dz: -1.2, scale: 1.2 }], text: '波に洗われた岩棚。割れ目に鉱石が光る。' });
    put1(F, at(F, 0.5, 0.35, 1, 4.5), { id: 'P97', kind: 'find', use: 'find', name: '古い狩人の隠し場', biome: '川筋・湿地', facies: '河畔林', reach: 'hand', props: [{ kind: 'Stones', dx: 1.4, dz: 0.4, scale: 1.3 }], text: '石を積んだ隠し場。昔、舟で渡った狩人のもの。' });
  }
}
export function drift303(B, seam, x, z, out) {
  let wx = 0, wz = 0;
  const push = (m) => { const t = (40 - m) / 26; return t <= 0 ? 0 : 5.4 * Math.min(1, t) * Math.min(1, t); };
  wx -= push(B.x1 - x); wz += push(z - B.z0); wz -= push(B.z1 - z);
  if (z < seam.z0 || z > seam.z1) wx += push(x - B.x0);
  const v = Math.sqrt(wx * wx + wz * wz);
  if (!(v > 1e-3)) return false;
  out.x = wx; out.z = wz; out.v = v; out.k = 1; out.up = 1; out.yaw = 0; out.rough = Math.min(0.6, v * 0.16); out.carry = 0;
  return true;
}
export const isleKey303 = (land) => (land ? land.seed.toString(36) + '.' + land.attempt : '');
export function cleanSea303(s) {
  if (s === null || typeof s !== 'object' || Array.isArray(s)) return null;
  const l = typeof s.l === 'string' && /^[0-9a-z]{1,8}\.\d{1,3}$/.test(s.l) ? s.l : '', x = Number(s.x), z = Number(s.z), yaw = Number(s.yaw), out = {};
  if (l && Number.isFinite(x) && Number.isFinite(z) && x > 700 && x < 2000 && Math.abs(z) < 1200 && s.x !== null && s.z !== null) {
    out.l = l; out.x = Math.round(x * 100) / 100; out.z = Math.round(z * 100) / 100; out.yaw = Number.isFinite(yaw) ? Math.round(Math.atan2(Math.sin(yaw), Math.cos(yaw)) * 1000) / 1000 : 0;
  }
  if (s.t) out.t = 1;
  return out.l || out.t ? out : null;
}
export const salt303 = (land) => hash4(land._plan.ps, 461, 0, 0);
