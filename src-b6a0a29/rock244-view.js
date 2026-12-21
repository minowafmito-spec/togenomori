import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { ROCK244, top244, hook244 } from './rock244.js';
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
export async function loadRock244(quality) {
  const out = { islet: null, pool: null, crag: null, snag: null, stubY: NaN, loaded: 0 };
  if (!ROCK244.on) return out;
  const loader = new GLTFLoader(), low = !!quality && quality.level === 'low';
  await Promise.all(Object.keys(ROCK244.models).map(async (k) => {
    const M = ROCK244.models[k];
    try {
      const gltf = await loader.loadAsync(M.file);
      const o = gltf.scene.getObjectByName(M.name) || gltf.scene;
      o.traverse((m) => {
        if (!m.isMesh) return;
        m.castShadow = true; m.receiveShadow = true;
        if (M.tint && m.material && m.material.color) m.material.color.setRGB(M.tint[0], M.tint[1], M.tint[2]);
        if (low && shrink(m.material, M.lowTex)) ROCK244.n.lowTex++;
      });
      out[k] = o; out.loaded++;
    } catch (e) { out[k] = null; ROCK244.n.missing++; console.warn('[rock244] ' + M.file + ' not loaded: ' + (e && e.message)); }
  }));
  if (out.snag) {
    let far = -1, y = NaN;
    const h = ROCK244.models.snag.top, v = new THREE.Vector3();
    out.snag.updateMatrixWorld(true);
    out.snag.traverse((m) => {
      if (!m.isMesh) return;
      const P = m.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
        if (!(v.y > h * 0.5)) continue;
        const d = Math.hypot(v.x, v.z);
        if (d > far) { far = d; y = v.y; }
      }
    });
    out.stubY = y;
  }
  return out;
}
function bodyOf(src, s, yaw, name) {
  const body = new THREE.Group(), c = src.clone(true);
  c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(1); c.visible = true;
  body.add(c);
  body.scale.setScalar(s);
  body.rotation.y = yaw || 0;
  body.name = name;
  return body;
}
export function rockBody244(models, p, baseAt) {
  const R = ROCK244.rocks[p.id], src = R && models ? models[R.model] : null;
  if (!R || !src || !baseAt) return null;
  const x = R.at ? R.at[0] : p.x, z = R.at ? R.at[1] : p.z;
  const B = baseAt(x, z), base = B ? B.base : NaN, wet = !!(B && B.wet);
  if (!fin(base)) return null;
  const body = bodyOf(src, R.s, R.yaw, 'rock244 ' + R.model + ' ' + p.id);
  const y = base - R.sink;
  body.position.set(x, y, z);
  ROCK244.n.rocks++;
  let skirt = null;
  if (R.skirt && wet) {
    const k = R.s * R.skirt.k;
    skirt = bodyOf(src, k, (R.yaw || 0) + R.skirt.yaw, 'rock244 skirt ' + p.id);
    skirt.position.set(x, base - R.skirt.under - ROCK244.models[R.model].top * k, z);
    skirt.traverse((m) => { if (m.isMesh) m.castShadow = false; });
  }
  const foot = [];
  if (R.foot && R.foot.r > R.r) foot.push({ x, z, r: R.foot.r, top: base + R.foot.h, m240: 1, cone244: { r0: R.r, h: R.foot.h }, foot244: p.id });
  return { body, skirt, foot, x, z, base, wet, r: R.r, model: R.model, foam: !!R.foam, y, s: R.s,
    top(measure) { return top244(R.model, y, R.s, measure(body, x, z, R.r, y + ROCK244.models[R.model].top * R.s + ROCK244.topRay.over)); } };
}
export function snagBody244(models, p, g) {
  const S = ROCK244.snag, src = models ? models[S.model] : null;
  if (!src || !fin(g)) return null;
  const s = S.s * (p.s || 1);
  const body = bodyOf(src, s, p.yaw, 'rock244 snag ' + p.id);
  body.position.set(p.x, g - S.sink, p.z);
  ROCK244.n.snags++;
  return { body, hook: g - S.sink + hook244(models.stubY, s) };
}
export function foam244(scene, x, z, r) {
  let n = 0;
  if (!scene || !fin(x + z + r)) return n;
  const F = ROCK244.foamR;
  scene.traverse((o) => {
    if (!o.isMesh || o.name !== 'Valley water' || !o.geometry.attributes.aW) return;
    const P = o.geometry.attributes.position, A = o.geometry.attributes.aW;
    let hit = false;
    for (let i = 0; i < P.count; i++) {
      const d = Math.hypot(P.getX(i) + o.position.x - x, P.getZ(i) + o.position.z - z) - r;
      if (!(d < F)) continue;
      const v = Math.min(1, 1 - d / F);
      if (v > A.getW(i)) { A.setW(i, v); hit = true; n++; }
    }
    if (hit) A.needsUpdate = true;
  });
  ROCK244.n.foam += n;
  return n;
}
