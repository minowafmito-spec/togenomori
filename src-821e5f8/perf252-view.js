import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { PERF252, level252, dist252, moved252, saved252 } from './perf252.js';
const fin = Number.isFinite;
const trisOf = (g) => Math.round((g.index ? g.index.count : g.attributes.position.count) / 3);
const MAPS = ['map', 'normalMap', 'aoMap', 'roughnessMap', 'metalnessMap'];
function copyMaterial(near, own, level) {
  const c = near.clone();
  c.onBeforeCompile = near.onBeforeCompile;
  c.customProgramCacheKey = near.customProgramCacheKey;
  c.name = near.name + PERF252.suffix[level];
  for (const k of MAPS) {
    if (!near[k]) { c[k] = null; continue; }
    if (!own || !own[k]) return null;
    c[k] = own[k];
    c[k].anisotropy = Math.min(near[k].anisotropy || 1, 4);
  }
  return c;
}
export async function load252() {
  if (!PERF252.on) return null;
  try {
    const g = await new GLTFLoader().loadAsync(PERF252.file);
    g.scene.updateMatrixWorld(true);
    return g.scene;
  } catch (e) {
    console.warn('[perf252] ' + PERF252.file + ' not loaded, the wall pieces drawn as before: ' + (e && e.message));
    return null;
  }
}
export function build252(d) {
  if (!PERF252.on || !d || !d.src || !d.root || !d.ims || !d.ims.length) return null;
  const nV = d.meshes.length, D = d.low ? PERF252.dLow : PERF252.d, lo = D[0] > 0 ? 0 : 1;
  const geos = [], tris = [], mats = [];
  for (let v = 0; v < nV; v++) {
    const near = d.meshes[v], row = [near.geometry], tr = [trisOf(near.geometry)], mr = [near.material];
    if (!near.material || Array.isArray(near.material)) return null;
    if (!near.geometry.boundingBox) near.geometry.computeBoundingBox();
    const nb = near.geometry.boundingBox;
    for (let l = 1; l < 3; l++) {
      const node = d.src.getObjectByName(near.name + PERF252.suffix[l]);
      let mesh = null;
      if (node) node.traverse((o) => { if (!mesh && o.isMesh && o.geometry && o.geometry.attributes.position) mesh = o; });
      if (!mesh) return null;
      const g = mesh.geometry;
      for (const k of Object.keys(near.geometry.attributes)) if (!g.attributes[k]) return null;
      for (const k of Object.keys(g.attributes)) if (!near.geometry.attributes[k]) g.deleteAttribute(k);
      if (!mesh.matrixWorld.equals(near.matrixWorld)) g.applyMatrix4(new THREE.Matrix4().copy(near.matrixWorld).invert().multiply(mesh.matrixWorld));
      g.computeBoundingBox();
      const gb = g.boundingBox;
      if (!(gb.min.distanceTo(nb.min) < 0.6 && gb.max.distanceTo(nb.max) < 0.6)) return null;
      g.boundingBox.copy(nb);
      const cm = copyMaterial(near.material, Array.isArray(mesh.material) ? null : mesh.material, l);
      if (!cm) return null;
      row.push(g); tr.push(trisOf(g)); mr.push(cm);
    }
    geos.push(row); tris.push(tr); mats.push(mr);
  }
  const I = new THREE.Matrix4();
  for (const im of d.ims) if (!im.parent || !im.parent.matrix.equals(I) || !(im.userData.variant >= 0 && im.userData.variant < nV)) return null;
  const keys = [];
  const blocks = [];
  const m4 = new THREE.Matrix4(), c3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  for (const im of d.ims) {
    const k = im.userData.variant * 2 + (im.scale.x < 0 ? 1 : 0);
    let K = keys[k];
    if (!K) K = keys[k] = { variant: im.userData.variant, mirrored: im.scale.x < 0, src: [], n: 0, holder: im };
    K.src.push(im); K.n += im.count;
    if (!blocks.includes(im.parent)) blocks.push(im.parent);
  }
  if (blocks.length > 30) return null;
  let total = 0;
  for (const K of keys) {
    if (!K) continue;
    const n = K.n, g0 = geos[K.variant][0];
    if (!g0.boundingSphere) g0.computeBoundingSphere();
    const bb = g0.boundingBox, bs = g0.boundingSphere;
    K.mat = new Float32Array(n * 16);
    K.at = new Float32Array(n * 8);
    K.block = new Uint8Array(n);
    K.level = new Int8Array(n).fill(-1);
    let i = 0;
    for (const im of K.src) {
      const bi = blocks.indexOf(im.parent);
      for (let j = 0; j < im.count; j++, i++) {
        im.getMatrixAt(j, m4);
        m4.toArray(K.mat, i * 16);
        c3.copy(bs.center).applyMatrix4(m4);
        s3.setFromMatrixScale(m4);
        const r = bs.radius * Math.max(Math.abs(s3.x), Math.abs(s3.y), Math.abs(s3.z));
        K.at[i * 8] = c3.x; K.at[i * 8 + 1] = c3.y; K.at[i * 8 + 2] = c3.z; K.at[i * 8 + 3] = fin(r) ? r : 20;
        c3.set((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2).applyMatrix4(m4);
        const fx = K.mirrored ? -c3.x : c3.x, fz = c3.z, fy = c3.y;
        c3.set((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2).applyMatrix4(m4);
        const tx = K.mirrored ? -c3.x : c3.x;
        K.at[i * 8 + 4] = (fx + tx) / 2; K.at[i * 8 + 5] = (fz + c3.z) / 2; K.at[i * 8 + 6] = Math.min(fy, c3.y); K.at[i * 8 + 7] = Math.max(fy, c3.y);
        K.block[i] = bi;
      }
    }
    for (let q = 0; q < K.at.length; q++) if (!fin(K.at[q])) return null;
    for (let q = 0; q < K.mat.length; q++) if (!fin(K.mat[q])) return null;
    K.shown = new Int8Array(n).fill(-1);
    K.im = []; K.cnt = [0, 0, 0];
    for (let l = 0; l < 3; l++) {
      if (l < lo) { K.im.push(null); continue; }
      const im = new THREE.InstancedMesh(geos[K.variant][l], mats[K.variant][l], n);
      im.name = K.holder.name; im.castShadow = K.holder.castShadow; im.receiveShadow = K.holder.receiveShadow;
      im.userData.variant = K.variant; im.userData.level252 = l;
      im.scale.copy(K.holder.scale);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let q = 0; q < 16; q++) im.instanceMatrix.array[q] = K.mat[q];
      im.count = 1; im.visible = false;
      im.boundingSphere = new THREE.Sphere(new THREE.Vector3(K.at[0], K.at[1], K.at[2]), K.at[3]);
      d.root.add(im);
      K.im.push(im);
    }
    total += n;
  }
  for (const im of d.ims) im.visible = false;
  const st = { lx: NaN, ly: NaN, lz: NaN, sig: -1, force: -1, before: false, cull: true, cam: null, camera: null,
    n: [0, 0, 0], hidden: 0, culled: 0, switches: 0, rebuilds: 0, looks: 0, draws: 0 };
  const vm = new THREE.Matrix4(), pm = new THREE.Matrix4(), fr = new THREE.Frustum();
  const rewrite = (K) => {
    for (let l = lo; l < 3; l++) {
      const im = K.im[l], out = im.instanceMatrix.array;
      let n = 0, x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = 0; i < K.n; i++) {
        if (K.shown[i] !== l) continue;
        const a = i * 16, b = n * 16, p = i * 8;
        for (let q = 0; q < 16; q++) out[b + q] = K.mat[a + q];
        if (K.at[p] < x0) x0 = K.at[p];
        if (K.at[p] > x1) x1 = K.at[p];
        if (K.at[p + 1] < y0) y0 = K.at[p + 1];
        if (K.at[p + 1] > y1) y1 = K.at[p + 1];
        if (K.at[p + 2] < z0) z0 = K.at[p + 2];
        if (K.at[p + 2] > z1) z1 = K.at[p + 2];
        n++;
      }
      K.cnt[l] = n; im.count = Math.max(1, n); im.visible = n > 0 && !st.before;
      if (!n) continue;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
      let r = 0;
      for (let i = 0; i < K.n; i++) {
        if (K.shown[i] !== l) continue;
        const p = i * 8, e = Math.hypot(K.at[p] - cx, K.at[p + 1] - cy, K.at[p + 2] - cz) + K.at[p + 3];
        if (e > r) r = e;
      }
      im.boundingSphere.center.set(cx, cy, cz); im.boundingSphere.radius = r;
      im.instanceMatrix.needsUpdate = true;
    }
    st.rebuilds++;
  };
  const api = {
    update(cam, camera) {
      if (!cam) return;
      const x = cam.x, y = cam.y, z = cam.z;
      if (!fin(x + y + z)) return;
      st.cam = cam;
      if (camera) st.camera = camera;
      let sig = 0;
      for (let b = 0; b < blocks.length; b++) if (blocks[b].visible) sig |= 1 << b;
      const look = sig !== st.sig || moved252(x, y, z, st.lx, st.ly, st.lz);
      if (look) { st.lx = x; st.ly = y; st.lz = z; st.sig = sig; st.looks++; }
      let planes = null;
      const C = st.camera;
      if (st.cull && C && C.projectionMatrix && fin(C.position.x + C.position.y + C.position.z + C.quaternion.x + C.quaternion.w)) {
        vm.compose(C.position, C.quaternion, C.scale).invert();
        pm.multiplyMatrices(C.projectionMatrix, vm);
        fr.setFromProjectionMatrix(pm);
        planes = fr.planes;
        for (let q = 0; q < 6; q++) if (!fin(planes[q].normal.x + planes[q].normal.y + planes[q].normal.z + planes[q].constant)) planes = null;
      }
      st.n[0] = st.n[1] = st.n[2] = 0; st.hidden = 0; st.culled = 0;
      let dr = 0;
      for (const K of keys) {
        if (!K) continue;
        let dirty = false;
        for (let i = 0; i < K.n; i++) {
          const p = i * 8;
          let l = K.level[i];
          if (look) {
            const cur = l;
            l = -1;
            if (sig & (1 << K.block[i])) l = st.force >= lo ? st.force : level252(dist252(x, y, z, K.at[p + 4], K.at[p + 5], K.at[p + 6], K.at[p + 7]), cur, D, PERF252.hyst);
            if (l !== cur) { K.level[i] = l; if (l >= 0 && cur >= 0) st.switches++; }
          }
          let s = l;
          if (s >= 0 && planes) {
            const wx = K.mirrored ? -K.at[p] : K.at[p], wy = K.at[p + 1], wz = K.at[p + 2], r = K.at[p + 3] + PERF252.margin;
            for (let q = 0; q < 6; q++) {
              const pl = planes[q];
              if (pl.normal.x * wx + pl.normal.y * wy + pl.normal.z * wz + pl.constant < -r) { s = -1; break; }
            }
            if (s < 0) st.culled++;
          }
          if (s !== K.shown[i]) { K.shown[i] = s; dirty = true; }
          if (s >= 0) st.n[s]++; else if (l < 0) st.hidden++;
        }
        if (dirty) rewrite(K);
        for (let l = lo; l < 3; l++) if (K.cnt[l] > 0) dr++;
      }
      st.draws = dr;
    },
    force(level) {
      st.force = level >= lo && level <= 2 ? level : -1;
      st.sig = -2;
      for (const K of keys) if (K) K.level.fill(-1);
      if (st.cam) api.update(st.cam, st.camera);
    },
    before(on) {
      st.before = !!on;
      for (const im of d.ims) im.visible = st.before;
      for (const K of keys) if (K) for (let l = lo; l < 3; l++) K.im[l].visible = K.cnt[l] > 0 && !st.before;
    },
    cull(on) {
      st.cull = !!on;
      if (st.cam) api.update(st.cam, st.camera);
    },
    read() {
      return { on: true, low: !!d.low, pieces: total, d: D.slice(), hyst: PERF252.hyst, tris: tris.map((t) => t.slice()), near: st.n[0], mid: st.n[1], far: st.n[2],
        culled: st.culled, hidden: st.hidden, switches: st.switches, rebuilds: st.rebuilds, looks: st.looks, draws: st.draws, forced: st.force, before: st.before,
        saved: saved252(st.n, tris[0]) };
    },
  };
  PERF252.glb = true;
  return api;
}
