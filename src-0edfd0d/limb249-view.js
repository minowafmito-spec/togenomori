import { see299 } from './see299.js';
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { LIMB249, seat249, siteOk249 } from './limb249.js';
import { TREE327, treeRec327 } from './tree327.js';
const fin = Number.isFinite;
function shrink(mat, size) {
  const map = mat && mat.map, img = map && map.image;
  if (!img || !(img.width > size) || typeof document === 'undefined') return false;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = Math.max(1, Math.round(size * img.height / img.width));
  const c = cv.getContext('2d');
  if (!c) return false;
  c.drawImage(img, 0, 0, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = map.anisotropy;
  t.name = (map.name || 'map') + ' ' + size;
  mat.map = t; mat.needsUpdate = true;
  map.dispose();
  return true;
}
export async function loadLimb249(quality) {
  const out = { loaded: 0 };
  if (!LIMB249.on) return out;
  const loader = new GLTFLoader(), low = !!quality && quality.level === 'low';
  const ray = new THREE.Raycaster(), from = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), C = LIMB249.seat;
  await Promise.all(Object.keys(LIMB249.models).map(async (k) => {
    const M = LIMB249.models[k];
    try {
      const gltf = await loader.loadAsync(M.file);
      let src = gltf.scene.getObjectByName(M.name);
      if (!src || !src.isMesh) gltf.scene.traverse((m) => { if (m.isMesh && (!src || !src.isMesh)) src = m; });
      src.updateWorldMatrix(true, false);
      const geo = src.geometry.clone().applyMatrix4(src.matrixWorld), mat = see299(src.material);
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      if (low) { if (shrink(mat, M.lowTex)) LIMB249.n.lowTex++; if (mat.normalMap) { mat.normalMap.dispose(); mat.normalMap = null; mat.needsUpdate = true; } }
      const probe = new THREE.Mesh(geo, new THREE.MeshBasicMaterial()), tops = [];
      probe.updateMatrixWorld(true);
      for (const b of M.bough) {
        from.set(b[0], b[1] + C.over, b[2]);
        ray.set(from, down); ray.near = 0; ray.far = C.over + C.tol + 0.15;
        const hit = ray.intersectObject(probe, false)[0];
        const y = hit ? hit.point.y : NaN;
        tops.push(y);
        if (fin(y) && Math.abs(y - b[1]) <= C.tol) LIMB249.n.measured++; else LIMB249.n.authored++;
      }
      probe.material.dispose();
      out[k] = { geo, mat, tops }; out.loaded++;
    } catch (e) { out[k] = null; LIMB249.n.missing++; console.warn('[limb249] ' + M.file + ' not loaded: ' + (e && e.message)); }
  }));
  return out;
}
export function buildLimb249(o) {
  if (!LIMB249.on || !o || !o.scene || !o.world || !o.heightAt || !o.models) return null;
  const cols = o.world.colliders || [], H = o.heightAt, L = LIMB249.loop;
  const E = { h: H, cols, water: o.waterAt ? (x, z) => { const w = o.waterAt(x, z); return w ? w.depth : 0; } : null, inBounds: o.inBounds || null };
  const list = [], parts = [], skipped = [], own = [];
  for (const site of LIMB249.sites) {
    const m = o.models[site.model];
    if (!m) { skipped.push([site.id, 'model']); continue; }
    const why = siteOk249(site, E);
    if (why) { skipped.push([site.id, why]); continue; }
    const S = seat249(site, H(site.x, site.z), m.tops);
    if (!S) { skipped.push([site.id, 'seat']); continue; }
    list.push(S);
    for (const p of S.parts) parts.push(p);
    const c = { x: S.col.x, z: S.col.z, r: S.col.r, tree247: true, limb249: S.id };
    const t5 = treeRec327(TREE327.limb[S.model], S.x, S.y, S.z, -S.a, S.s, 1, S.col.r);
    if (t5) { t5.col = c; t5.more = S.parts; c.tree295 = t5; S.c327 = c; }
    own.push(c);
  }
  for (const c of own) cols.push(c);
  LIMB249.n.sites = list.length; LIMB249.n.skipped = skipped.length; LIMB249.n.parts = parts.length;
  if (!list.length) return { list, parts, skipped, meshes: [], tick() {}, take() {} };
  const group = new THREE.Group();
  group.name = 'limb249';
  const M4 = new THREE.Matrix4(), Qy = new THREE.Quaternion(), Qs = new THREE.Quaternion(), Qt = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
  const meshes = [], by = new Map();
  for (const S of list) { const k = S.zone + ' ' + S.model; if (!by.has(k)) by.set(k, []); by.get(k).push(S); }
  for (const [k, arr] of by) {
    const m = o.models[arr[0].model], mesh = new THREE.InstancedMesh(m.geo, m.mat, arr.length);
    mesh.name = 'limb249 ' + k;
    mesh.castShadow = true; mesh.receiveShadow = true;
    for (let i = 0; i < arr.length; i++) {
      const S = arr[i];
      Qy.setFromAxisAngle(Y, -S.a);
      M4.compose(P.set(S.x, S.y, S.z), Qy, Sc.setScalar(S.s));
      mesh.setMatrixAt(i, M4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere(); mesh.computeBoundingBox();
    group.add(mesh); meshes.push(mesh);
  }
  const hemp = new THREE.MeshStandardMaterial({ color: 0x9a8254, roughness: 0.96, metalness: 0 });
  const gStrand = new THREE.CylinderGeometry(L.tube, L.tube, 1, 5, 1);
  gStrand.translate(0, -0.5, 0);
  const gRing = new THREE.TorusGeometry(L.r, L.tube, 5, 14);
  const gWrap = new THREE.TorusGeometry(1, 0.045, 5, 14);
  gWrap.rotateY(Math.PI / 2);
  const mStrand = new THREE.InstancedMesh(gStrand, hemp, list.length), mRing = new THREE.InstancedMesh(gRing, hemp, list.length), mWrap = new THREE.InstancedMesh(gWrap, hemp, list.length);
  mStrand.name = 'limb249 loop strands'; mRing.name = 'limb249 loops'; mWrap.name = 'limb249 wraps';
  const thick = { oak: 0.66, pine: 0.3, dead: 0.42 };
  const loops = [];
  for (let i = 0; i < list.length; i++) {
    const S = list[i], th = (thick[S.model] || 0.4) * S.s, lp = S.loop;
    Qy.setFromAxisAngle(Y, -S.a);
    M4.compose(P.set(lp.x, lp.y - th / 2, lp.z), Qy, Sc.set(1, th / 2 + 0.012, Math.max(th / 2, lp.hw) + 0.012));
    mWrap.setMatrixAt(i, M4);
    loops.push({ x: lp.x, y: lp.y - th, z: lp.z, a: S.a, ph: (S.x * 0.37 + S.z * 0.61) % 6.283, last: NaN });
  }
  mWrap.instanceMatrix.needsUpdate = true;
  mWrap.computeBoundingSphere(); mStrand.frustumCulled = false; mRing.frustumCulled = false;
  group.add(mStrand, mRing, mWrap);
  function sway(i, ang) {
    const lp = loops[i];
    Qy.setFromAxisAngle(Y, -lp.a); Qs.setFromAxisAngle(X, ang); Qt.multiplyQuaternions(Qy, Qs);
    M4.compose(P.set(lp.x, lp.y, lp.z), Qt, Sc.set(1, L.strand, 1));
    mStrand.setMatrixAt(i, M4);
    P.set(0, -(L.strand + L.r * L.long * 0.96), 0).applyQuaternion(Qt).add(Sc.set(lp.x, lp.y, lp.z));
    M4.compose(P, Qt, Sc.set(1, L.long, 1));
    mRing.setMatrixAt(i, M4);
    lp.last = ang;
  }
  for (let i = 0; i < loops.length; i++) sway(i, 0);
  mStrand.instanceMatrix.needsUpdate = true; mRing.instanceMatrix.needsUpdate = true;
  const props = {};
  const twig = new THREE.MeshStandardMaterial({ color: 0x4a3a28, roughness: 1, metalness: 0 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.7, metalness: 0.4 });
  const gNest = new THREE.SphereGeometry(0.21, 9, 4, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  gNest.scale(1, 0.55, 1);
  const pos = gNest.attributes.position;
  for (let i = 0; i < pos.count; i++) { const k = 1 + 0.16 * Math.sin(i * 12.9898) * Math.cos(i * 4.1414); pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k); }
  gNest.computeVertexNormals();
  const gArrow = new THREE.ConeGeometry(0.022, 0.09, 4, 1);
  gArrow.rotateZ(Math.PI * 0.62);
  for (const S of list) {
    if (S.find !== 'nest' && S.find !== 'arrow') continue;
    const p = S.parts[Math.min(1, S.parts.length - 1)];
    const mesh = new THREE.Mesh(S.find === 'nest' ? gNest : gArrow, S.find === 'nest' ? twig : iron);
    mesh.name = 'limb249 ' + S.find + ' ' + S.id;
    if (S.find === 'nest') mesh.position.set(p.x, p.top + 0.12, p.z); else mesh.position.set(p.x - S.uz * p.hw * 0.7, p.top - 0.03, p.z + S.ux * p.hw * 0.7);
    mesh.rotation.y = -S.a;
    mesh.castShadow = false; mesh.receiveShadow = true;
    S.findAt = { x: p.x, y: p.top, z: p.z };
    props[S.id] = mesh; group.add(mesh);
  }
  o.scene.add(group);
  return {
    list, parts, skipped, meshes, group, props, loops, models: o.models,
    tick(t, x, z) {
      if (!fin(t + x + z)) return;
      let any = false;
      for (let i = 0; i < loops.length; i++) {
        const lp = loops[i], dx = lp.x - x, dz = lp.z - z;
        if (dx * dx + dz * dz > L.far * L.far) continue;
        const ang = L.sway * Math.sin(t * L.rate + lp.ph) + L.sway * 0.35 * Math.sin(t * L.rate * 2.3 + lp.ph * 1.7);
        if (!fin(ang) || Math.abs(ang - lp.last) < 1e-4) continue;
        sway(i, ang); any = true;
      }
      if (any) { mStrand.instanceMatrix.needsUpdate = true; mRing.instanceMatrix.needsUpdate = true; }
    },
    take(id) { const m = props[id]; if (m) m.visible = false; },
  };
}
