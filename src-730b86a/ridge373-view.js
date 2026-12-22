import * as THREE from 'three';
import { RIDGE373, thicket373 } from './ridge373.js';
import { DESERT291 } from './desert291.js';
import { PHONE362 } from './phone362.js';
import { WAY386 } from './way386.js';
import { LEDGE387 } from './ledge387.js';
import { card340, cardMesh340 } from './area229.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const v3 = (a) => `vec3(${a.map((v) => Number(v).toFixed(4)).join(', ')})`;
function meshesOf(node) {
  if (!node) return [];
  node.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(node.matrixWorld).invert(), out = [];
  node.traverse((o) => { if (o.isMesh) out.push({ geo: o.geometry, mat: o.material, local: new THREE.Matrix4().copy(inv).multiply(o.matrixWorld) }); });
  return out;
}
const DRY = new Map();
function dry373(mat) {
  if (!mat) return mat;
  if (DRY.has(mat)) return DRY.get(mat);
  const D = RIDGE373.dry, m = mat.clone();
  const ob = mat.onBeforeCompile, ck = mat.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (ob && ob !== THREE.Material.prototype.onBeforeCompile) ob.call(mat, sh, r);
    const at = sh.fragmentShader.includes('#include <emissivemap_fragment>') ? '#include <emissivemap_fragment>' : '#include <lights_fragment_begin>';
    sh.fragmentShader = sh.fragmentShader.replace(at, `{ float l373 = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  diffuseColor.rgb = mix(vec3(l373), diffuseColor.rgb, ${D.sat.toFixed(3)}) * ${v3(D.tint)}; }
${at}`);
  };
  m.customProgramCacheKey = () => (ck && ck !== THREE.Material.prototype.customProgramCacheKey ? ck.call(mat) : '') + '|dry373';
  m.name = (mat.name || '') + ' dry373';
  DRY.set(mat, m);
  return m;
}
const dryOf = (mat) => (Array.isArray(mat) ? mat.map(dry373) : dry373(mat));
export function buildRidge373(d) {
  const R = RIDGE373;
  if (!R.on || !DESERT291.on || !d || !d.scene || typeof d.heightAt !== 'function') return null;
  const t0 = performance.now(), { scene, heightAt, assets, renderer, colliders } = d, low = !!d.low, phone = PHONE362.on;
  const P = (n) => (assets && assets.props && assets.props.getObjectByName(n)) || null;
  const full = P('Undergrowth'), far = P('UndergrowthFar') || full;
  if (!far) return null;
  const farParts = meshesOf(far), fullParts = full && full !== far ? meshesOf(full) : [];
  if (!farParts.length) return null;
  const T = thicket373((x, z) => Number.isFinite(heightAt(x, z)));
  const root = new THREE.Group(); root.name = 'ridge373-thicket';
  const card = renderer ? card340(renderer, far, far.name) : null;
  let cardMat = null;
  if (card && card.mat) {
    cardMat = new THREE.MeshStandardMaterial({ map: card.mat.map, alphaTest: 0.42, roughness: 0.92, metalness: 0, color: card.mat.color.clone().multiplyScalar(R.dry.card) });
    cardMat.name = 'ridge373 card';
    cardMat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'diffuseColor.a = clamp(diffuseColor.a * 1.5, 0.0, 1.0);\n#include <alphatest_fragment>')
        .replace('#include <emissivemap_fragment>', `{ float l373 = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  diffuseColor.rgb = mix(vec3(l373), diffuseColor.rgb, ${R.dry.sat.toFixed(3)}) * ${v3(R.dry.tint)}; }
#include <emissivemap_fragment>`);
    };
    cardMat.customProgramCacheKey = () => 'ridge373-card';
  }
  const cardD = phone ? R.card[2] : low ? R.card[0] : R.card[1], nearD = phone ? R.near[2] : low ? R.near[0] : R.near[1];
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), QT = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), N3 = new THREE.Vector3(), C3 = new THREE.Color();
  const cells = new Map();
  for (const b of T.bushes) {
    const y = fin(heightAt(b.x, b.z), NaN);
    if (!Number.isFinite(y)) continue;
    b.y = y - R.sink * b.s;
    const e = 0.7, gx = fin(heightAt(b.x + e, b.z), y) - fin(heightAt(b.x - e, b.z), y), gz = fin(heightAt(b.x, b.z + e), y) - fin(heightAt(b.x, b.z - e), y);
    b.nx = -gx * R.lean; b.ny = 2 * e; b.nz = -gz * R.lean;
    b.tall = b.row === 3 ? 0.85 + 0.3 * b.tone : (R.tall[0] + (R.tall[1] - R.tall[0]) * b.tone) * (b.row === 2 ? 0.86 : 1);
    const k = Math.floor(b.x / R.cell) + ',' + Math.floor((b.z - R.cellZ[0]) / R.cellZ[1]);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(b);
  }
  const tone = (b) => { const t = R.tone[0] + (R.tone[1] - R.tone[0]) * b.tone; return C3.setRGB(t, t, t); };
  const inst = (parts, L, cx, cy, cz, shadow) => {
    const out = [];
    if (!L.length) return out;
    for (const m of parts) {
      const im = new THREE.InstancedMesh(m.geo, dryOf(m.mat), L.length);
      im.name = 'ridge373-thorn'; im.castShadow = shadow; im.receiveShadow = false;
      L.forEach((b, i) => {
        E3.set(0, b.yaw, 0); Q4.setFromEuler(E3);
        QT.setFromUnitVectors(UP, N3.set(b.nx, b.ny, b.nz).normalize()); Q4.premultiply(QT);
        M4.compose(P3.set(b.x - cx, b.y - cy, b.z - cz), Q4, S3.set(b.s, b.s * b.tall, b.s));
        im.setMatrixAt(i, M4.multiply(m.local)); im.setColorAt(i, tone(b));
      });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere();
      out.push(im);
    }
    return out;
  };
  let near = 0, cards = 0;
  for (const L of cells.values()) {
    let cx = 0, cy = 0, cz = 0;
    for (const b of L) { cx += b.x; cy += b.y; cz += b.z; }
    cx /= L.length; cy /= L.length; cz /= L.length;
    const lod = new THREE.LOD(); lod.name = 'ridge373-cell'; lod.position.set(cx, cy, cz);
    const shadow = !low && !phone;
    const cardsOf = (B, count) => {
      const im = card && B.length ? cardMesh340(card, B.map((b) => [b.x, b.y, b.z, b.yaw, b.s, 0, 0, b.tall]), cx, cy, cz, 'ridge373-card') : null;
      if (im) { im.material = cardMat; B.forEach((b, i) => im.setColorAt(i, tone(b))); if (im.instanceColor) im.instanceColor.needsUpdate = true; if (count) cards += B.length; }
      return im;
    };
    const front = L.filter((b) => b.row !== 2), back = L.filter((b) => b.row === 2), thin = phone && card ? back : [];
    if (fullParts.length) {
      const g0 = new THREE.Group();
      for (const im of inst(fullParts, front, cx, cy, cz, shadow)) g0.add(im);
      if (thin.length) { const im = cardsOf(thin, false); if (im) g0.add(im); } else for (const im of inst(farParts, back, cx, cy, cz, shadow)) g0.add(im);
      lod.addLevel(g0, 0, 0.06); near += front.length;
    }
    const g1 = new THREE.Group();
    for (const im of inst(farParts, thin.length ? front : L, cx, cy, cz, false)) g1.add(im);
    if (thin.length) { const im = cardsOf(thin, false); if (im) g1.add(im); }
    lod.addLevel(g1, fullParts.length ? nearD : 0, 0.06);
    if (card && cardD > 0) { const im = cardsOf(L, true); if (im) { const gc = new THREE.Group(); gc.add(im); lod.addLevel(gc, cardD, 0.06); } }
    lod.addLevel(new THREE.Object3D(), R.cut);
    root.add(lod);
  }
  scene.add(root);
  if (Array.isArray(colliders)) for (const c of T.cols) colliders.push({ x: c.x, z: c.z, r: c.r, low: true, thorn294: true, top238: NaN, m240: 1, ridge373: true });
  if (WAY386.on && Array.isArray(colliders)) for (const [x, z, r, top] of WAY386.body) colliders.push({ x, z, r, top, rock: true, m240: 1, way386: true, ...(LEDGE387.on ? { over387: top - 0.5 } : null) });
  R.n.bushes = T.bushes.length; R.n.cols = Array.isArray(colliders) ? T.cols.length : 0; R.n.cells = cells.size; R.n.near = near; R.n.cards = cards; R.n.ms = Math.round(performance.now() - t0);
  if (typeof window !== 'undefined') window.__ridge373 = { RIDGE373: R, root };
  console.info('[ridge373] the thicket: ' + JSON.stringify(R.n));
  return { root, n: R.n };
}
