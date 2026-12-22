import * as THREE from 'three';
import { card340, cardMesh340 } from './area229.js';
import { RIDGE373 } from './ridge373.js';
import { DESERT291 } from './desert291.js';
import { RIM287, WIDE281 } from './wide281.js';
import { JOIN385 } from './valley-data.js';
import { WAY386, sheet386, slope386, lip386, bandOut386 } from './way386.js';
const Q = typeof location !== 'undefined' ? location.search : '';
export const FAR340 = {
  on: !/[?&](bug340|far340)=0\b/.test(Q),
  cols: [47, 49.5, 51.4, 52.4, 53.3, 54.2, 55.2, 56.3, 57.6, 59.2, 61, 63.5, 66.5, 70, 74, 78, 83, 88, 94, 100, 107, 115, 124, 134, 145, 157, 170, 184, 199, 215, 232, 250, 270, 291],
  z0: 154, z1: 642, st: 4,
  top: 52.4,
  tuck: 0.3,
  lip: [52.6, 58.2],
  jitter: 0.9,
  desert: 158.5,
  north: 441,
  wood: { cardX: 100, treeX: 62, step: 5.2, stepT: 6.4, wood: 0.47, slope: 0.45, s: [1.25, 2.15], pine: 0.68, cardD: [58, 72], cell: 32 },
  band: { z: [112, 442], rows: [['Rock', 'RockFar', 49.6, 0.45, 2.6, [0.9, 1.35], 0.22], ['BoulderSlab', 'BoulderSlabFar', 50.4, 0.5, 4.3, [0.8, 1.2], 0.2],
    ['Bush', '', 48.9, 0.35, 1.9, [0.95, 1.45], 0.05], ['Bush', '', 51.0, 0.4, 2.3, [1.0, 1.5], 0.05], ['Fern', 'FernFar', 48.5, 0.2, 1.5, [0.85, 1.2], 0.02]],
    near: [18, 28], cut: [52, 72], cell: 24 },
  apronX: [292, 322],
  south: { cols: [51.4, 52.4, 53.3, 54.2, 55.4, 56.6, 58, 59.6, 61.4, 63.6, 66.4, 70.4], z0: 108, st: 1, lip: [54, 58.2], under: [55.2, 57.6], bank: [116.5, 119.5], sand: 55.4, join: [150, 154] },
  n: { verts: 0, cards: 0, trees: 0, band: 0, ms: 0 },
};
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function vnoise340(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  return (a + (b - a) * su) * (1 - sv) + (c + (d - c) * su) * sv;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export function apronEdge373(z, heightAt) {
  const L = DESERT291.lat, P = RIM287, st = L.st, zEnd = L.z0 + (L.nz - 1) * st, x = L.x0 + Math.ceil((RIDGE373.apronX[1] - L.x0) / st - 1e-6) * st;
  let z0 = zEnd - 5 * st, y0 = fin(heightAt(x, z0));
  if (!(z > z0)) return y0;
  for (let a = 4; a >= 0; a--) {
    const zt = zEnd - a * st, z1 = zt + P.apronRise + (P.apron - P.apronRise) * (4 - a) / 4, y1 = Math.max(fin(heightAt(x, zt)), P.apronH);
    if (z <= z1) return y0 + (y1 - y0) * (z - z0) / (z1 - z0);
    z0 = z1; y0 = y1;
  }
  return y0;
}
export function far340H(x, z, heightAt) {
  const F = FAR340, low = fin(heightAt(Math.max(x, F.lip[1] + 1.6), z));
  let h;
  if (z > F.north) h = x < F.lip[1] ? low : fin(heightAt(x, z), low);
  else {
    const top = fin(heightAt(Math.min(x, 51.9), z), low), j = (vnoise340(z * 0.11, 3.7) - 0.5) * 2 * F.jitter;
    const s = sstep(F.lip[0] + j, F.lip[1] + j * 0.6, x);
    const land = x > F.lip[1] + 1.6 ? fin(heightAt(x, z), low) : low;
    h = top + (land - top) * s;
    if (x < F.top) h -= F.tuck;
  }
  if (RIDGE373.on && DESERT291.on && RIM287.apron && x > RIDGE373.blend[0]) {
    const e = apronEdge373(z, heightAt), last = F.cols[F.cols.length - 1];
    h = x > last + 0.01 ? e - RIDGE373.under[1] : h + (e - RIDGE373.under[0] - h) * sstep(RIDGE373.blend[0], RIDGE373.blend[1], x);
  }
  if (z < F.desert) h -= 0.35 * (1 - sstep(F.desert - 1, F.desert, z));
  return h;
}
export const drift385 = (x, z) => sstep(WIDE281.seam - 11.5, WIDE281.seam - 0.5, x + (z - 108) * JOIN385.drift);
export function south385(x, z, heightAt) {
  const F = FAR340, S = F.south, top = fin(heightAt(Math.min(x, 51.9), z)), t = sstep(S.bank[0], S.bank[1], z);
  let h = 0;
  if (t > 0) h = t * (top + (fin(heightAt(Math.max(x, F.lip[1] + 1.6), z), top) - top) * sstep(S.lip[0], S.lip[1], x) - 0.35 * sstep(S.under[0], S.under[1], x) - (x < F.top ? F.tuck : 0));
  if (t < 1) {
    const u = 1 - clamp((x - 51.9) / (S.sand - 51.9), 0, 1);
    h += (1 - t) * (top + (fin(heightAt(Math.max(x, S.sand), z), top) - top) * (1 - u * u) - (x < F.top ? 0.15 : 0.04 + 0.3 * sstep(0.85, 1, drift385(x, z))));
  }
  const k = sstep(S.join[0], S.join[1], z);
  return k > 0 ? h + (far340H(x, z, heightAt) - h) * k : h;
}
export function south386(x, z, heightAt) {
  const F = FAR340, S = F.south, k = sstep(S.join[0], S.join[1], z);
  if (z > F.z0) return far340H(x, z, heightAt) - 0.2 * (z - F.z0);
  const h = sheet386(x, z, heightAt, drift385(x, z));
  return k > 0 ? h + (far340H(x, z, heightAt) - h) * k : h;
}
function meshesOf(node) {
  if (!node) return [];
  node.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(node.matrixWorld).invert(), out = [];
  node.traverse((o) => { if (o.isMesh) out.push({ geo: o.geometry, mat: o.material, local: new THREE.Matrix4().copy(inv).multiply(o.matrixWorld) }); });
  return out;
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
function lodScatter(root, name, near, far, list, o) {
  if (!list.length || !near.length) return 0;
  const cells = new Map();
  for (const p of list) { const k = Math.floor(p[0] / o.cell) + ',' + Math.floor(p[2] / o.cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
  for (const L of cells.values()) {
    let cx = 0, cy = 0, cz = 0;
    for (const p of L) { cx += p[0]; cy += p[1]; cz += p[2]; }
    cx /= L.length; cy /= L.length; cz /= L.length;
    const lod = new THREE.LOD(); lod.name = 'Far340 ' + name; lod.position.set(cx, cy, cz);
    const level = (parts) => {
      const g = new THREE.Group();
      for (const m of parts) {
        const im = new THREE.InstancedMesh(m.geo, m.mat, L.length);
        im.name = 'Far340 ' + name; im.castShadow = !!o.shadow; im.receiveShadow = true;
        L.forEach((p, i) => { E3.set(0, p[3], 0); Q4.setFromEuler(E3); M4.compose(P3.set(p[0] - cx, p[1] - cy, p[2] - cz), Q4, S3.set(p[4], p[4], p[4])); im.setMatrixAt(i, M4.multiply(m.local)); });
        im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
        g.add(im);
      }
      return g;
    };
    lod.addLevel(level(near), 0);
    if (far && far.length && o.near > 0) lod.addLevel(level(far), o.near);
    if (o.card && o.cardD > 0) { const im = cardMesh340(o.card, L, cx, cy, cz, 'Far340 Card ' + name); if (im) { const g = new THREE.Group(); g.add(im); lod.addLevel(g, o.cardD); } }
    if (o.cut > 0) lod.addLevel(new THREE.Object3D(), o.cut);
    root.add(lod);
  }
  return list.length;
}
export function buildFar340(d) {
  const F = FAR340;
  if (!F.on || !d || !d.scene || typeof d.heightAt !== 'function') return null;
  const t0 = performance.now(), { scene, heightAt, assets, renderer } = d, low = !!d.low;
  const root = new THREE.Group(); root.name = 'Far340 West Land';
  const vg = scene.getObjectByName('Valley ground'), gmat = vg && vg.material && !Array.isArray(vg.material) ? vg.material : null;
  const C = RIDGE373.on && DESERT291.on && RIM287.apron ? F.cols.concat(RIDGE373.tuck) : F.cols;
  const mat = gmat || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, name: 'Far340 Ground' });
  const seamOf = () => {
    const S = new Map(), K = ['aV', 'aF', 'aT', 'aZ', 'aL'];
    scene.traverse((o) => {
      if (!o.isMesh || o.name !== 'Valley ground' || !o.geometry.attributes.aV) return;
      const A = o.geometry.attributes, P = A.position;
      for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - WAY386.x0) < 0.01 && P.getZ(i) < 156) S.set(Math.round(P.getZ(i) * 2), K.map((k) => (A[k] ? Array.from(A[k].array.subarray(i * A[k].itemSize, (i + 1) * A[k].itemSize)) : null)));
    });
    return S;
  };
  const groundOf = (C, z0, nr, st, hOf, name, own = null) => {
    const nc = C.length, nv = nc * nr;
    const H = new Float32Array(nv);
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) H[r * nc + c] = hOf(C[c], z0 + r * st);
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), aV = new Float32Array(nv * 4), aF = new Float32Array(nv), aT = new Float32Array(nv * 2), aZ = new Float32Array(nv * 4), aL = new Float32Array(nv), col = new Float32Array(nv * 3);
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
      const k = r * nc + c, x = C[c], z = z0 + r * st, h = H[k];
      const cl = Math.max(0, c - 1), cr = Math.min(nc - 1, c + 1), rd = Math.max(0, r - 1), ru = Math.min(nr - 1, r + 1);
      let gx = (H[r * nc + cr] - H[r * nc + cl]) / Math.max(1e-3, C[cr] - C[cl]), gz = (H[ru * nc + c] - H[rd * nc + c]) / Math.max(1e-3, (ru - rd) * st);
      if (own && z < WAY386.z[1]) { const g8 = own.slope(x, z); gx = g8[0]; gz = g8[1]; }
      const l = Math.hypot(gx, 1, gz);
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      nrm[k * 3] = -gx / l; nrm[k * 3 + 1] = 1 / l; nrm[k * 3 + 2] = -gz / l;
      const stp = 1 - 1 / l;
      const rock = clamp(sstep(0.3, 0.62, stp) + 0.3 * sstep(0.64, 0.82, vnoise340(x * 0.07 + 2.1, z * 0.07 + 5.3)), 0, 1);
      const grav = 0.35 * sstep(0.6, 0.85, vnoise340(x * 0.05 + 7.2, z * 0.05 + 3.9)) * (1 - rock);
      aV[k * 4] = rock; aV[k * 4 + 1] = grav; aV[k * 4 + 2] = 40; aV[k * 4 + 3] = 0;
      aT[k * 2] = sstep(0.38, 0.66, vnoise340(x * 0.045 + 1.3, z * 0.045 + 9.1)) * (1 - rock); aT[k * 2 + 1] = 0;
      if (z <= F.north && x > 51 && x < 56.5) { const top = fin(heightAt(51.9, z)), lowH = fin(heightAt(F.lip[1] + 1.6, z), top); aL[k] = sstep(51.2, 52.6, x) * (1 - sstep(54.2, 56.4, x)) * sstep(1.5, 4.5, top - lowH) * lip386(z); }
      const g = 0.55 + 0.45 * vnoise340(x * 0.06, z * 0.06);
      col[k * 3] = (0.2 + 0.18 * rock) * g; col[k * 3 + 1] = (0.22 + 0.1 * rock) * g; col[k * 3 + 2] = (0.12 + 0.18 * rock) * g;
      const s8 = own && x < 59 ? own.seam.get(Math.round(z * 2)) : null;
      if (s8) { const w8 = 1 - sstep(52.4, 57.5, x + 2.4 * (vnoise340(x * 0.5, z * 0.5) - 0.5)); [[aV, 4], [aF, 1], [aT, 2], [aZ, 4], [aL, 1]].forEach(([B8, n8], j) => { if (s8[j]) for (let e = 0; e < n8; e++) B8[k * n8 + e] += (s8[j][e] - B8[k * n8 + e]) * w8; }); }
    }
    const idx = new Uint32Array((nr - 1) * (nc - 1) * 6);
    let q = 0;
    for (let r = 0; r < nr - 1; r++) for (let c = 0; c < nc - 1; c++) { const a = r * nc + c, b = a + 1, e = a + nc, f = e + 1; idx[q++] = a; idx[q++] = e; idx[q++] = b; idx[q++] = b; idx[q++] = e; idx[q++] = f; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    geo.setAttribute('aV', new THREE.BufferAttribute(aV, 4)); geo.setAttribute('aF', new THREE.BufferAttribute(aF, 1)); geo.setAttribute('aT', new THREE.BufferAttribute(aT, 2));
    geo.setAttribute('aZ', new THREE.BufferAttribute(aZ, 4)); geo.setAttribute('aL', new THREE.BufferAttribute(aL, 1)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const ground = new THREE.Mesh(geo, mat);
    ground.name = name; ground.receiveShadow = true; ground.castShadow = false;
    root.add(ground);
    F.n.verts += nv;
    return ground;
  };
  F.n.verts = 0;
  groundOf(C, F.z0, Math.floor((F.z1 - F.z0) / F.st) + 1, F.st, (x, z) => far340H(x, z, heightAt), 'Far340 Ground');
  if (WAY386.on) { const S = F.south, W = WAY386.sheet; groundOf(W.cols, S.z0, Math.round((F.z0 - S.z0) / W.st) + 3, W.st, (x, z) => south386(x, z, heightAt), 'Far340 Ground South', { seam: seamOf(), slope: (x, z) => slope386(x, z, heightAt) }); }
  else if (JOIN385.on) { const S = F.south; groundOf(S.cols, S.z0, Math.round((F.z0 - S.z0) / S.st) + 1, S.st, (x, z) => south385(x, z, heightAt), 'Far340 Ground South'); }
  const hAt = (x, z) => far340H(x, z, heightAt);
  const slopeAt = (x, z) => { const e = 1.5; return Math.hypot(hAt(x + e, z) - hAt(x - e, z), hAt(x, z + e) - hAt(x, z - e)) / (2 * e); };
  const T = (n) => (assets && assets.trees && assets.trees.getObjectByName(n)) || null;
  const W = F.wood, pine = card340(renderer, T('PineFar'), 'PineFar'), birch = card340(renderer, T('BirchFar'), 'BirchFar');
  const r = rng(3401), cp = [], cb = [], tp = [], tb = [];
  const put = (x0, x1, step, cards) => {
    for (let z = F.z0 + 4; z < F.z1 - 2; z += step) for (let x = x0; x < x1; x += step) {
      const x9 = x + (r() - 0.5) * step * 0.9, z9 = z + (r() - 0.5) * step * 0.9, u = r(), sv = r(), yw = r(), kp = r();
      const wd = vnoise340(x9 * 0.017 + 4.4, z9 * 0.017 + 1.9) * 0.75 + vnoise340(x9 * 0.06, z9 * 0.06 + 8.0) * 0.25;
      if (wd < W.wood || u > 0.55 + (wd - W.wood) * 1.6 || slopeAt(x9, z9) > W.slope) continue;
      const s = W.s[0] + (W.s[1] - W.s[0]) * sv, p = [x9, hAt(x9, z9) - 0.25, z9, yw * 6.2832, s];
      const card = cards && !(RIDGE373.on && z9 < F.z0 + RIDGE373.woodNear);
      (kp < W.pine ? (card ? cp : tp) : (card ? cb : tb)).push(p);
    }
  };
  put(W.cardX, F.cols[F.cols.length - 1] - 2, W.step, true);
  put(W.treeX, W.cardX, W.stepT, false);
  const ca = pine ? cardMesh340(pine, cp, 0, 0, 0, 'Far340 Cards Pine') : null, cbm = birch ? cardMesh340(birch, cb, 0, 0, 0, 'Far340 Cards Birch') : null;
  if (ca) root.add(ca);
  if (cbm) root.add(cbm);
  F.n.cards = (ca ? cp.length : 0) + (cbm ? cb.length : 0);
  const cardD = low ? W.cardD[0] : W.cardD[1];
  F.n.trees = lodScatter(root, 'TreePine', meshesOf(T('PineFar')), [], tp, { cell: W.cell, card: pine, cardD, shadow: !low })
    + lodScatter(root, 'TreeBirch', meshesOf(T('BirchFar')), [], tb, { cell: W.cell, card: birch, cardD, shadow: !low });
  const P = (n) => (n && assets && assets.props && assets.props.getObjectByName(n)) || null;
  const B = F.band, rb = rng(3402);
  for (const [name, farName, bx, bj, step, sr, sink] of B.rows) {
    const node = P(name);
    if (!node) continue;
    const list = [];
    for (let z = B.z[0] + rb() * step; z < B.z[1]; z += step * (0.75 + rb() * 0.5)) {
      const x = bx + (rb() - 0.5) * 2 * bj, s = sr[0] + (sr[1] - sr[0]) * rb();
      const y = fin(heightAt(Math.min(x, 51.9), z)) - sink * s;
      if (!Number.isFinite(y)) continue;
      const p = [x, y, z, rb() * 6.2832, s];
      if (!bandOut386(name, x, z, hash(x, z))) list.push(p);
    }
    F.n.band += lodScatter(root, 'Band ' + name, meshesOf(node), meshesOf(P(farName)), list, { cell: B.cell, near: low ? B.near[0] : B.near[1], cut: low ? B.cut[0] : B.cut[1], shadow: !low && /Rock|Boulder/.test(name) });
  }
  scene.add(root);
  F.n.ms = Math.round(performance.now() - t0);
  if (typeof window !== 'undefined') window.__far340 = { FAR340, root, gmat: !!gmat };
  return { root, n: F.n };
}
