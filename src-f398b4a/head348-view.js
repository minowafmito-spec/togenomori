import * as THREE from 'three';
import { HEAD348, shares348, cover348 } from './head348.js';
import { NORTH349, shares349 } from './north349.js';
import { WAY386, sand386 } from './way386.js';
const LIFT = 0.03, WHOLE = 0.995;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LAID = { meshes: [], taken: [] };
export function layTops348({ scene, ground, node, heightAt, group }) {
  for (const m of LAID.meshes) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); }
  for (const [g, I] of LAID.taken) g.setIndex(I);
  LAID.meshes.length = 0; LAID.taken.length = 0;
  if (!HEAD348.on || !ground) return null;
  const t0 = performance.now(), S = [0, 0, 0, 0, 0, 0], E = [0, 0, 0, 0, 0, 0], stat = { verts: 0, tris: 0, taken: 0, ms: 0 };
  const write = (A, k, x, y, z, nx, ny, nz, cov) => {
    if (NORTH349.on && z > 400) shares349(x, z, Math.hypot(nx, nz) / Math.max(0.1, ny), y, S), S[4] *= 0.1 + 0.9 * sstep(417, 433, z); else shares348(x, z, S);
    const b = 1 - sstep(0.5, 9.5, x - HEAD348.x0);
    if (b > 0 && node(z, E)) for (let c = 0; c < 5; c++) S[c] += (E[c] - S[c]) * b;
    A.position.set([x, y + LIFT, z], k * 3); A.normal.set([nx, ny, nz], k * 3); A.aSand.set([0, 1, 1], k * 3);
    A.aLand291.set([S[3], z < 200 ? sand386(x, z) : 0, 0, 0], k * 4); A.aOut297.set([S[0], S[1], 0, S[2]], k * 4); A.aLk297.set([cov, 0, S[4], 1], k * 4);
  };
  const arrays = (n) => ({ position: new Float32Array(n * 3), normal: new Float32Array(n * 3), aSand: new Float32Array(n * 3), aLand291: new Float32Array(n * 4), aOut297: new Float32Array(n * 4), aLk297: new Float32Array(n * 4) });
  const lay = (A, I, parent, name) => {
    const g = new THREE.BufferGeometry();
    for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k], /^(position|normal|aSand)$/.test(k) ? 3 : 4));
    g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, ground);
    m.name = name; m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); m.userData.top348 = true;
    parent.add(m); LAID.meshes.push(m);
    stat.verts += A.position.length / 3; stat.tris += I.length / 3;
    return m;
  };
  const lane = (x, z, ny) => (x < HEAD348.x0 + 13 && z > 108.2 ? (1 - sstep(0.5, 12, x - HEAD348.x0)) * sstep(108.2, 109.6, z) * sstep(0.72, 0.84, ny) : 0);
  const base = []; scene.traverse((o) => { if (o.isMesh && o.name === 'Valley ground' && o.geometry.index) base.push(o); });
  for (const o of base) {
    const P = o.geometry.attributes.position, N = o.geometry.attributes.normal, I0 = o.geometry.index, n = P.count, cov = new Float32Array(n);
    let any = false;
    for (let i = 0; i < n; i++) { const x = P.getX(i), z = P.getZ(i); cov[i] = z > 116.5 ? cover348(x, z) : lane(x, z, N.getY(i)); if (cov[i] > 0.02) any = true; }
    if (!any) continue;
    const to = new Int32Array(n).fill(-1), from = [], idx = [], rest = [];
    const at = (i) => { if (to[i] < 0) { to[i] = from.length; from.push(i); } return to[i]; };
    for (let k = 0; k < I0.count; k += 3) {
      const a = I0.getX(k), b = I0.getX(k + 1), c = I0.getX(k + 2), m = Math.max(cov[a], cov[b], cov[c]);
      if (m > 0.02) idx.push(at(a), at(b), at(c));
      if (Math.min(cov[a], cov[b], cov[c]) < WHOLE) rest.push(a, b, c); else stat.taken++;
    }
    if (!idx.length) continue;
    const A = arrays(from.length);
    from.forEach((i, k) => write(A, k, P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), cov[i]));
    lay(A, idx, o.parent, 'head348-ground');
    LAID.taken.push([o.geometry, I0]);
    o.geometry.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(rest) : new Uint16Array(rest), 1));
  }
  const strip = (x0, x1, z0, z1, st, covAt) => {
    const nx = Math.round((x1 - x0) / st) + 1, nz = Math.round((z1 - z0) / st) + 1, A = arrays(nx * nz), I = [], cv = new Float32Array(nx * nz), e = 0.5;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + i * st, z = z0 + j * st, k = j * nx + i, xa = Math.max(HEAD348.x0 + 0.02, x - e), gx = (heightAt(x + e, z) - heightAt(xa, z)) / (x + e - xa), gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e), l = 1 / Math.sqrt(1 + gx * gx + gz * gz);
      cv[k] = NORTH349.on && z > NORTH349.from - 1 ? 1 : covAt(x, z) * sstep(0.72, 0.84, l);
      write(A, k, x, heightAt(Math.max(x, HEAD348.x0 + 0.02), z), z, -gx * l, l, -gz * l, cv[k]);
    }
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; if (Math.max(cv[a], cv[b], cv[c], cv[d]) > 0.02) I.push(a, c, b, b, c, d); }
    if (I.length) lay(A, I, group, 'head348-strip');
  };
  const N0 = HEAD348.north;
  strip(HEAD348.x0, 46, N0, N0 + 13, 0.5, (x, z) => { const q = [0, 0, 0, 0, 0, 0]; shares348(x, N0 - 0.2, q); return q[5] * (1 - sstep(0.5, 12, z - N0 + 3 * Math.sin(x * 0.4) * Math.sin(x * 0.13 + 1))); });
  const W0 = HEAD348.brow, side = (x) => 1 - sstep(0.5, 12, x - HEAD348.x0), brow = (x, z) => Math.max(side(x), sstep(W0[0], W0[1], z + (NORTH349.on ? 3.2 : 1.6) * Math.sin(x * 0.37) * Math.sin(x * 0.11 + 2)));
  strip(HEAD348.x0, HEAD348.x0 + 13, N0, W0[0] - 2, 0.5, side);
  strip(HEAD348.x0, 52, W0[0] - 2, 440, 0.5, brow);
  if (WAY386.on) { const T = WAY386.turf; strip(HEAD348.x1, T.x1, T.z[0] - 2, T.z[3] + 1.5, 0.5, cover348); }
  scene.traverse((o) => {
    if (!o.isMesh || o.name !== 'Area227 Ground' || !o.geometry.index) return;
    const P = o.geometry.attributes.position, I0 = o.geometry.index, rest = [], e = 0.5, zb = W0[1] + 2;
    const whole = (i) => { const x = P.getX(i), z = P.getZ(i); if (z < zb || x < HEAD348.x0) return false; if (NORTH349.on && z > NORTH349.from - 0.6) return true;
       const xa = Math.max(HEAD348.x0 + 0.02, x - e), gx = (heightAt(x + e, z) - heightAt(xa, z)) / (x + e - xa), gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e); return 1 / Math.sqrt(1 + gx * gx + gz * gz) > 0.845; };
    let n = 0;
    for (let k = 0; k < I0.count; k += 3) { const a = I0.getX(k), b = I0.getX(k + 1), c = I0.getX(k + 2); if (P.getZ(a) >= zb && whole(a) && whole(b) && whole(c)) n++; else rest.push(a, b, c); }
    if (!n) return;
    stat.taken += n; LAID.taken.push([o.geometry, I0]); o.geometry.setIndex(new THREE.BufferAttribute(P.count > 65535 ? new Uint32Array(rest) : new Uint16Array(rest), 1));
  });
  stat.ms = Math.round(performance.now() - t0);
  HEAD348.n.ground = stat;
  return stat;
}
