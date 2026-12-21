import * as THREE from 'three';
import { SEA } from './outer297.js';
import { SOUTH361, ground361 } from './south361.js';
import { EDGE362, coast361, rocky361, shape361, tide361 } from './coast361.js';
import { HORIZON334 } from './seafin334.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function southMaps361(heightAt) {
  const S = SOUTH361, W = S.water, st = S.step, nx = Math.round((W.x1 - W.x0) / st) + 1, nz = Math.round((W.z1 - W.z0) / st) + 1, n = nx * nz, toH = THREE.DataUtils.toHalfFloat;
  const A = new Uint16Array(n), F = new Uint16Array(n * 4), low = new Float32Array(n);
  for (let j = 0, o = 0; j < nz; j++) for (let i = 0; i < nx; i++, o++) {
    const x = W.x0 + i * st, z = W.z0 + j * st;
    let h = x < S.x1 - 1e-6 ? (z > S.bounds.z0 + 0.1 ? heightAt(x, Math.min(z, W.z1 - 0.01)) : ground361(x, z)) : z > -471.9 ? heightAt(x, z) : shape361(x, z, heightAt(x, -471.9));
    const far = EDGE362.on && x > 204 && z > -416, rk = far ? 0 : rocky361(x, z), C = far ? 70 : coast361(x, z, rk);
    low[o] = h;
    if (x >= S.x1 && z < W.deep[0] && C < 0) { const t = sstep(W.deep[0], W.deep[1], z); h = Math.min(h, SEA - W.deep[2] * t * sstep(0, 0.5 + 14 * (1 - t), -C)); }
    A[o] = toH(clamp(Number.isFinite(h) ? h : SEA, -60, 200));
    F[o * 4] = toH(clamp(-C, -60, 400)); F[o * 4 + 1] = toH(clamp(-C, 0, 40)); F[o * 4 + 2] = toH(far ? 20 : tide361(x, z)); F[o * 4 + 3] = toH(rk);
  }
  const tex = (data, f, name) => { const t = new THREE.DataTexture(data, nx, nz, f, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.needsUpdate = true; t.name = name; return t; };
  return { nx, nz, low, height: tex(A, THREE.RedFormat, 'South361 bed'), shore: tex(F, THREE.RGBAFormat, 'South361 shore'), box: new THREE.Vector4(W.x0 - st / 2, W.z0 - st / 2, 1 / (nx * st), 1 / (nz * st)) };
}
export function southSea361(d) {
  const S = SOUTH361, W = S.water, group = new THREE.Group(), pieces = [], M = southMaps361(d.heightAt), mat = d.make(M), N = 48;
  group.name = 'sea329-south361'; group.matrixAutoUpdate = true;
  const still = (m, order = 3) => { m.renderOrder = order; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); group.add(m); return m; };
  for (let cj = 0; cj * N < M.nz - 1; cj++) for (let ci = 0; ci * N < M.nx - 1; ci++) {
    let lo = 1e9;
    for (let j = cj * N; j <= (cj + 1) * N; j++) for (let i = ci * N; i <= (ci + 1) * N; i++) { const h = M.low[j * M.nx + i]; if (h < lo) lo = h; }
    if (lo > d.wet) continue;
    const x = W.x0 + ci * 64, z = W.z0 + cj * 64, m = new THREE.Mesh(d.geo, mat);
    m.name = 'sea329-sheet'; m.position.set(x, SEA, z); still(m); pieces.push({ m, x, z, lv: 2 });
  }
  const O = HORIZON334.under, plane = (name, rects) => {
    const P = [], I = [];
    for (const [x0, x1, z0, z1] of rects) { const k = P.length / 3; P.push(x0, SEA, z0, x1, SEA, z0, x0, SEA, z1, x1, SEA, z1); I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    const g = new THREE.BufferGeometry(), n = P.length / 3, up = new Float32Array(n * 3); for (let k = 0; k < n; k++) up[k * 3 + 1] = 1;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(up, 3));
    g.setAttribute('aF297', new THREE.BufferAttribute(new Float32Array(n).fill(HORIZON334.mark), 1)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, d.far); m.name = name; m.frustumCulled = false; return still(m);
  };
  const zo = -672.5;
  const near = plane('south361-sea', [[44, 742, zo, W.z0 + O]]);
  const open = plane('south361-sea-open', [[44, 1300, -1508, zo]]);
  const east = plane('south361-sea-east', [[-700, 44, zo, W.z0 + O], [-700, W.x0 + O, W.z0 + O, W.z1]]);
  d.scene.add(group);
  return {
    group, pieces, mat, near, open, east,
    frame(dy, focus, bay, outer) {
      group.visible = focus.x < (EDGE362.on ? 1340 : 660) && focus.z < 108 && (focus.z < -20 || focus.x < 26);
      group.position.y = dy; open.visible = !outer; east.visible = !bay;
    },
    dispose() { d.scene.remove(group); M.height.dispose(); M.shore.dispose(); mat.dispose(); for (const m of [near, open, east]) m.geometry.dispose(); },
  };
}
