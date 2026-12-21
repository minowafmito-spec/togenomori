import * as THREE from 'three';
import { NORTH349, grid349, north349, coast349, shares349, open349 } from './north349.js';
const LIFT = 0.03;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let LAID = null;
let MAPS = null;
export function northMaps349() {
  if (!open349()) return null;
  const N9 = NORTH349, nx = N9.x1 - N9.x0 + 1, nz = N9.z1 - N9.z0 + 1, n = nx * nz, h = new Float32Array(n), d = new Float32Array(n), toH = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = j * nx + i; h[o] = north349(N9.x0 + i, N9.z0 + j); d[o] = h[o] > N9.sea ? 0 : 99; }
  const t = (o, p, w) => { const v = d[p] + w; if (v < d[o]) d[o] = v; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = j * nx + i; if (i) t(o, o - 1, 1); if (j) { t(o, o - nx, 1); if (i) t(o, o - nx - 1, 1.414); if (i < nx - 1) t(o, o - nx + 1, 1.414); } }
  for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const o = j * nx + i; if (i < nx - 1) t(o, o + 1, 1); if (j < nz - 1) { t(o, o + nx, 1); if (i < nx - 1) t(o, o + nx + 1, 1.414); if (i) t(o, o + nx - 1, 1.414); } }
  const A = new Uint16Array(n), S = new Uint16Array(n * 4);
  for (let o = 0; o < n; o++) { A[o] = toH(clamp(h[o], -60, 200)); S[o * 4] = toH(d[o] > 0 ? d[o] : -Math.min(20, (h[o] - N9.sea) * 0.5)); S[o * 4 + 1] = toH(Math.min(40, d[o])); S[o * 4 + 2] = toH(0.5); S[o * 4 + 3] = toH(1); }
  const tex = (data, f) => { const q = new THREE.DataTexture(data, nx, nz, f, THREE.HalfFloatType); q.magFilter = q.minFilter = THREE.LinearFilter; q.wrapS = q.wrapT = THREE.ClampToEdgeWrapping; q.generateMipmaps = false; q.needsUpdate = true; return q; };
  if (MAPS) { MAPS.height.dispose(); MAPS.shore.dispose(); }
  MAPS = { height: tex(A, THREE.RedFormat), shore: tex(S, THREE.RGBAFormat), box: new THREE.Vector4(N9.x0 - 0.5, N9.z0 - 0.5, 1 / nx, 1 / nz) };
  return MAPS;
}
export function layNorth349({ ground, node, heightAt, group }) {
  if (LAID) { if (LAID.parent) LAID.parent.remove(LAID); LAID.geometry.dispose(); LAID = null; }
  if (!open349() || !ground) return null;
  const N9 = NORTH349, { nx, nz, Z, H } = grid349(), S = [0, 0, 0, 0, 0, 0], E = [0, 0, 0, 0, 0, 0];
  const X = (i) => N9.x0 + i, to = new Int32Array(nx * nz).fill(-1), from = [], idx = [];
  const at = (o) => { if (to[o] < 0) { to[o] = from.length; from.push(o); } return to[o]; };
  const D = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) D[j * nx + i] = coast349(X(i), Z[j]);
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
    if (Math.min(D[a], D[b], D[c], D[d]) > 11) continue;
    if (X(i) >= N9.real + (Z[j] > 452 ? 7 : 12) || (X(i) < 47 && Math.max(D[a], D[b], D[c], D[d]) < -60)) continue;
    idx.push(at(a), at(c), at(b), at(b), at(c), at(d));
  }
  const n = from.length, A = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), aSand: new Float32Array(n * 3), aLand291: new Float32Array(n * 4), aOut297: new Float32Array(n * 4), aLk297: new Float32Array(n * 4) };
  from.forEach((o, k) => {
    const i = o % nx, j = (o - i) / nx, x = X(i), z = Z[j], i0 = Math.max(0, i - 1), i1 = Math.min(nx - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(nz - 1, j + 1);
    const gx = (H[j * nx + i1] - H[j * nx + i0]) / (i1 - i0), gz = j || x > N9.real ? (H[j1 * nx + i] - H[j0 * nx + i]) / (Z[j1] - Z[j0]) : heightAt(Math.max(x, N9.x0 + 0.02), z + 0.5) - heightAt(Math.max(x, N9.x0 + 0.02), z - 0.5), l = 1 / Math.sqrt(1 + gx * gx + gz * gz);
    shares349(x, z, Math.hypot(gx, gz), H[o], S);
    const b = 1 - sstep(0.5, 8, x - N9.x0);
    if (b > 0 && node(z, E)) for (let c = 0; c < 5; c++) S[c] += (E[c] - S[c]) * b;
    A.position.set([x, H[o] + LIFT, z], k * 3); A.normal.set([-gx * l, l, -gz * l], k * 3); A.aSand.set([0, 1, 1], k * 3);
    A.aLand291.set([S[3], 0, 0, 0], k * 4); A.aOut297.set([S[0], S[1], 0, S[2]], k * 4); A.aLk297.set([S[5], 0, S[4], 1], k * 4);
  });
  const g = new THREE.BufferGeometry();
  for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k], /^(position|normal|aSand)$/.test(k) ? 3 : 4));
  g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, ground);
  m.name = 'north349-ground'; m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false; m.updateMatrix();
  group.add(m); LAID = m;
  N9.n.tris = idx.length / 3; N9.n.verts = n;
  return N9.n;
}
