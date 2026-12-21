import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { CRAG245, field245, raster245, finish245, rise245, bodies245, band245, foamAlpha245 } from './crag245.js';
import { setOver245 } from './valley-data.js';
import { YUNO250 } from './yuno250.js';
import { crag250 } from './yuno250-view.js';
const fin = Number.isFinite;
function shrink(mat, key, size) {
  const map = mat && mat[key], img = map && map.image;
  if (!img || !(img.width > size) || typeof document === 'undefined') return false;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = Math.max(1, Math.round(size * img.height / img.width));
  const c = cv.getContext('2d');
  if (!c) return false;
  c.drawImage(img, 0, 0, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = map.anisotropy;
  t.name = (map.name || key) + ' ' + size;
  mat[key] = t; mat.needsUpdate = true;
  map.dispose();
  return true;
}
export async function loadCrag245(quality) {
  if (!CRAG245.on) return null;
  const M = CRAG245.model, low = !!quality && quality.level === 'low', high = !!quality && quality.level === 'high';
  try {
    const gltf = await new GLTFLoader().loadAsync(M.file);
    const o = gltf.scene.getObjectByName(M.name) || gltf.scene;
    o.traverse((m) => {
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true;
      const mat = m.material;
      if (!mat) return;
      mat.name = 'Crag245 Rock';
      if (mat.color) mat.color.setRGB(M.tint[0], M.tint[1], M.tint[2]);
      if (mat.normalScale) mat.normalScale.set(M.normal, M.normal);
      if (mat.map) mat.map.anisotropy = low ? 2 : 8;
      if (low) { if (shrink(mat, 'map', M.lowTex)) CRAG245.n.lowTex++; if (shrink(mat, 'normalMap', M.lowNormal)) CRAG245.n.lowTex++; }
      else if (!high && shrink(mat, 'map', M.midTex)) CRAG245.n.lowTex++;
    });
    return { mesh: o };
  } catch (e) { CRAG245.n.missing++; console.warn('[crag245] ' + M.file + ' not loaded: ' + (e && e.message)); return null; }
}
export function seatCrag245(M, o) {
  if (!CRAG245.on || !M || !M.mesh || !o || !o.heightAt) return null;
  const A = CRAG245.at, x = A[0], z = A[1], g = o.heightAt(x, z);
  if (!fin(g)) return null;
  const body = new THREE.Group(), c = M.mesh.clone(true);
  c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.visible = true;
  body.add(c);
  body.name = 'crag245 buttress';
  body.scale.setScalar(CRAG245.s); body.rotation.y = CRAG245.yaw;
  const y = g - CRAG245.sink;
  body.position.set(x, y, z);
  body.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(body), S = CRAG245.field.step, P = CRAG245.field.pad;
  const x0 = Math.floor((box.min.x - P) / S) * S, z0 = Math.floor((box.min.z - P) / S) * S;
  const nx = Math.ceil((box.max.x + P - x0) / S) + 1, nz = Math.ceil((box.max.z + P - z0) / S) + 1;
  if (!fin(x0 + z0) || !(nx > 2) || !(nz > 2) || nx * nz > 40000) return null;
  const F = field245(x0, z0, nx, nz, S), v = new THREE.Vector3(), T = new Float64Array(9);
  body.traverse((m) => {
    if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
    const pos = m.geometry.attributes.position, idx = m.geometry.index, n = Math.floor((idx ? idx.count : pos.count) / 3);
    for (let t = 0; t < n; t++) {
      for (let j = 0; j < 3; j++) { v.fromBufferAttribute(pos, idx ? idx.getX(t * 3 + j) : t * 3 + j).applyMatrix4(m.matrixWorld); T[j * 3] = v.x; T[j * 3 + 1] = v.y; T[j * 3 + 2] = v.z; }
      raster245(F, T[0], T[1], T[2], T[3], T[4], T[5], T[6], T[7], T[8]);
    }
  });
  finish245(F, o.heightAt);
  if (!fin(F.top + F.cx + F.cz) || !(CRAG245.n.top > 12)) return null;
  return { body, F, x, z, g, y, place: CRAG245.place, top: F.top, lookout: { x: F.cx, z: F.cz, r: F.r, top: F.top }, dressed: false, nest: null, group: null };
}
function instancedOf(scene, name) {
  let parent = null;
  const out = [];
  scene.traverse((o) => {
    if (!o.isInstancedMesh || o.name !== name) return;
    for (let p = o, c = null; p; c = p, p = p.parent) if (p.isLOD && p.levels && p.levels.length && c && p.levels[0].object !== c) return;
    if (!parent) parent = o.parent;
    if (o.parent === parent) out.push(o);
  });
  return out;
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ');
function instances(grp, src, list, name, shadow) {
  let n = 0;
  for (const s of src) {
    const im = new THREE.InstancedMesh(s.geometry, s.material, list.length);
    im.name = name; im.castShadow = !!shadow; im.receiveShadow = true;
    list.forEach((p, i) => { E3.set(p[3], p[4], p[5], 'YXZ'); Q4.setFromEuler(E3); im.setMatrixAt(i, M4.compose(P3.set(p[0], p[1], p[2]), Q4, S3.set(p[6], p[7], p[8]))); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.computeBoundingBox();
    grp.add(im); n++;
  }
  return n ? list.length : 0;
}
export function dressCrag245(C, o) {
  if (!C || C.dressed || !o || !o.scene || !o.colliders || !o.heightAt) return null;
  const F = C.F, N = CRAG245.n, K = CRAG245.clear, scene = o.scene, cols = o.colliders, hAt = o.heightAt;
  C.dressed = true;
  for (const b of bodies245(F, hAt)) { cols.push({ x: b.x, z: b.z, r: b.r, top: b.top, m240: 1, crag245: true }); N.bodies++; }
  const near = (x, z, pad) => {
    if (rise245(F, x, z) >= K.h) return true;
    for (let a = 0; a < 8; a++) if (rise245(F, x + Math.cos(a * 0.7854) * pad, z + Math.sin(a * 0.7854) * pad) >= K.h) return true;
    return false;
  };
  const gone = [];
  scene.updateMatrixWorld(true);
  scene.traverse((m) => {
    if (!m.isInstancedMesh || !K.names.test(m.name || '') || !m.instanceMatrix) return;
    const a = m.instanceMatrix.array, e = m.matrixWorld.elements, long = /Log|Deadfall/.test(m.name);
    let hit = false;
    for (let i = 0; i < m.count; i++) {
      const lx = a[i * 16 + 12], ly = a[i * 16 + 13], lz = a[i * 16 + 14];
      const x = e[0] * lx + e[4] * ly + e[8] * lz + e[12], z = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      if (!fin(x + z) || x < F.x0 - 3 || x > F.x1 + 3 || z < F.z0 - 3 || z > F.z1 + 3) continue;
      if (!(near(x, z, K.pad) || (long && (near(x, z, K.logPad) || near(x, z, K.logPad * 2))))) continue;
      for (const k of [0, 1, 2, 4, 5, 6, 8, 9, 10]) a[i * 16 + k] = 0;
      hit = true; N.cleared++;
      gone.push([x, z, long ? 2.4 : 0.6]);
    }
    if (hit) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  });
  for (let i = cols.length - 1; i >= 0; i--) {
    const c = cols[i];
    if (!c || c.crag245 || c.line || c.place243 || c.post243 || c.npc) continue;
    let out = rise245(F, c.x, c.z) >= 1.0 && !c.rock;
    if (!out && !c.rock) for (const g of gone) if (Math.hypot(c.x - g[0], c.z - g[1]) <= g[2]) { out = true; break; }
    if (out) { cols.splice(i, 1); N.colsOut++; }
  }
  const grp = new THREE.Group();
  grp.name = 'crag245 dressing';
  const ax = C.x, az = C.z, g0 = C.g;
  for (let v = 0; v < 2; v++) {
    const src = instancedOf(scene, 'Area230 Cliff230' + (v ? 'B' : 'A')), list = CRAG245.cliffs.filter((p) => p[8] === v).map((p) => [ax + p[0], g0 + p[2], az + p[1], -p[4], p[3], 0, p[5], p[6], p[7]]);
    if (YUNO250.on && YUNO250.glb) { YUNO250.n.cragCliffSkipped += list.length; continue; }
    if (src.length && list.length) N.cliffs += instances(grp, src, list, 'Crag245 Cliff', false);
  }
  {
    const src = instancedOf(scene, 'Area227 Boulder');
    const list = CRAG245.scree.map((p) => { const x = ax + p[0], z = az + p[1]; return [x, hAt(x, z) - p[2], z, 0, p[3], 0, p[4], p[4], p[4]]; }).filter((p) => fin(p[1]));
    if (src.length && list.length) {
      N.scree += instances(grp, src, list, 'Crag245 Scree Boulder', true);
      for (const p of list) cols.push({ x: p[0], z: p[2], r: 0.8 * p[6], rock: true, crag245: true });
    }
  }
  for (let z = CRAG245.back.z0; z <= CRAG245.back.z1 + 1e-6; z += CRAG245.back.step) cols.push({ x: ax + CRAG245.back.x, z: az + z, r: CRAG245.back.r, m240: 1, crag245: true, back245: true });
  const topAt = (x, z) => hAt(x, z) + rise245(F, x, z);
  {
    const src = instancedOf(scene, 'Area227 Pine'), P = CRAG245.pine, x = ax + P.at[0], z = az + P.at[1], y = topAt(x, z) - P.sink;
    if (src.length && fin(y)) N.pine += instances(grp, src, [[x, y, z, P.lean[0], P.yaw, P.lean[1], P.s, P.s * P.squat, P.s]], 'Crag245 Pine', true);
  }
  {
    const src = instancedOf(scene, 'Area228 Deadfall'), T = CRAG245.nest, x = ax + T.at[0], z = az + T.at[1], y = topAt(x, z);
    C.nest = { x, y: fin(y) ? y : C.top, z, mesh: false };
    if (src.length && fin(y)) {
      const list = [];
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r = T.r * (0.45 + 0.2 * (i % 2)); list.push([x + Math.cos(a) * r, y + 0.03 + 0.035 * (i % 3), z + Math.sin(a) * r, 0.12 * ((i % 3) - 1), a + 1.4 + i * 0.37, 0.1 * ((i % 2) - 0.5), 0.13, 0.11, 0.13]); }
      C.nest.mesh = instances(grp, src, list, 'Crag245 Nest', false) > 0;
    }
  }
  scene.add(grp);
  grp.updateMatrixWorld(true);
  C.group = grp;
  try { crag250(C.body, scene, C.top); } catch (e) { console.warn('[yuno250] the lookout rock not redrawn: ' + (e && e.message)); }
  setOver245((x, z) => rise245(F, x, z), F.x0, F.x1, F.z0, F.z1);
  C.nest.y = hAt(C.nest.x, C.nest.z);
  return { ...N };
}
function foamTexture() {
  const w = 256, h = 32, cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d'), img = c.createImageData(w, h);
  let s = 2451;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const grid = (gw, gh) => { const g = new Float32Array(gw * gh); for (let i = 0; i < g.length; i++) g[i] = rnd(); return (u, v) => { const x = u * gw, y = v * (gh - 1), i = Math.floor(x), j = Math.min(gh - 2, Math.floor(y)), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), i0 = i % gw, i1 = (i + 1) % gw; return (g[j * gw + i0] * (1 - sx) + g[j * gw + i1] * sx) * (1 - sy) + (g[(j + 1) * gw + i0] * (1 - sx) + g[(j + 1) * gw + i1] * sx) * sy; }; };
  const n1 = grid(6, 3), n2 = grid(17, 5), n3 = grid(48, 9);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w, v = j / (h - 1), band = Math.sin(Math.PI * Math.pow(v, 0.7)), k = (j * w + i) * 4;
    const nz = n1(u, v) * 0.5 + n2(u, v) * 0.32 + n3(u, v) * 0.18, p = Math.max(0, Math.min(1, (nz - 0.4) / 0.22));
    const a = Math.round(255 * band * p * p * (3 - 2 * p));
    img.data[k] = a; img.data[k + 1] = a; img.data[k + 2] = a; img.data[k + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.name = 'Crag245 Foam';
  return t;
}
export function foam245(o) {
  if (!CRAG245.on || !o || !o.scene || !o.list || !o.waterAt || typeof document === 'undefined') return null;
  const C = CRAG245.foam, ids = Object.keys(C.places), n = C.n;
  const P = new Float32Array(ids.length * (n + 1) * 6), U = new Float32Array(ids.length * (n + 1) * 4), I = [];
  const rc = new THREE.Raycaster(), from = new THREE.Vector3(), dir = new THREE.Vector3();
  const Pq = new Float32Array((n + 1) * 6), Uq = new Float32Array((n + 1) * 4), Iq = new Uint16Array(n * 6);
  let W = NaN;
  for (const id of ids) { const p = o.list.find((q) => q.id === id); if (!p) continue; const w = o.waterAt(p.x, p.z); if (w && w.depth > 0.05 && fin(w.surface)) { W = w.surface; break; } }
  if (!fin(W)) return null;
  let rings = 0, verts = 0;
  for (const id of ids) {
    const p = o.list.find((q) => q.id === id);
    if (!p) continue;
    let body = null;
    if (o.group) o.group.traverse((m) => { if (!body && m.name && m.name.indexOf('rock244') === 0 && m.name.indexOf('skirt') < 0 && m.name.endsWith(' ' + id)) body = m; });
    const far = C.places[id] + 2.5, y = W + C.lift, R = new Float32Array(n);
    const dry = !(o.waterAt(p.x, p.z).depth > 0.05);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
      let r = C.places[id];
      if (dry) {
        R[i] = NaN;
        if (o.heightAt) for (let s = 0.3; s <= C.shore; s += 0.12) if (o.heightAt(p.x + cx * s, p.z + sz * s) < W - C.wet) { R[i] = s; break; }
        continue;
      }
      if (body) { rc.set(from.set(p.x + cx * far, y, p.z + sz * far), dir.set(-cx, 0, -sz)); rc.far = far; const hit = rc.intersectObject(body, true)[0]; if (hit && fin(hit.distance)) r = far - hit.distance; }
      const g = o.heightAt ? o.heightAt(p.x + cx * (r + C.out * 0.5), p.z + sz * (r + C.out * 0.5)) : -Infinity;
      R[i] = fin(r) && r > 0.05 && g < W - C.wet ? r : NaN;
    }
    for (let i = 0; i < n; i++) { const l = R[(i + n - 1) % n], q = R[(i + 1) % n]; if (fin(R[i] + l + q)) R[i] = (l + R[i] * 2 + q) / 4; }
    const t = band245(p.x, y, p.z, (a) => R[Math.round(a / (Math.PI * 2) * n) % n], n, Pq, Uq, Iq);
    if (!t) continue;
    P.set(Pq, verts * 3); U.set(Uq, verts * 2);
    for (let k = 0; k < t * 3; k++) I.push(Iq[k] + verts);
    verts += (n + 1) * 2; rings++;
  }
  if (!rings) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P.subarray(0, verts * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U.subarray(0, verts * 2), 2));
  const Nn = new Float32Array(verts * 3);
  for (let i = 0; i < verts; i++) Nn[i * 3 + 1] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
  geo.setIndex(I);
  geo.computeBoundingSphere();
  const tex = foamTexture();
  const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(C.colour[0], C.colour[1], C.colour[2]), alphaMap: tex, transparent: true, opacity: foamAlpha245(0), depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.name = 'Crag245 Foam';
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Crag245 Foam'; mesh.renderOrder = 6; mesh.castShadow = false; mesh.receiveShadow = false;
  o.scene.add(mesh);
  CRAG245.n.foam = rings;
  return { mesh, n: rings, tick(t) { mat.opacity = foamAlpha245(t); tex.offset.x = (fin(t) ? t : 0) * C.speed % 1; } };
}
