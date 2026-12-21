import * as THREE from 'three';
const KEEP = /^(Fur66_|Fur70_|Nose86Cavity$)/;
const SKIP = /^(Crest220|Underfill220|TuskBreak257|Froth75)/;
export function youngBoar267(beast, rel, bs) {
  if (!beast || !beast.root || !beast.p) return null;
  const src = beast.root, glbMeshes = new Set();
  src.traverse((o) => { if (o.isMesh && !KEEP.test(o.name) && !SKIP.test(o.name) && o.parent && !SKIP.test(o.parent.name)) glbMeshes.add(o); });
  const matOf = new Map(), fur = [], pairs = [], camW = new THREE.Vector3(), inv = new THREE.Matrix4();
  const copyMat = (m) => {
    if (!m) return m;
    if (matOf.has(m)) return matOf.get(m);
    const ud = m.userData; m.userData = {};
    let c;
    try { c = m.clone(); } finally { m.userData = ud; }
    c.onBeforeCompile = m.onBeforeCompile;
    if (m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) c.customProgramCacheKey = m.customProgramCacheKey;
    c.name = m.name;
    matOf.set(m, c);
    return c;
  };
  const tusk = beast.tusk235 && beast.tusk235.pa ? beast.tusk235 : null;
  function copy(o) {
    const ud = o.userData; o.userData = {};
    let c;
    try { c = o.clone(false); } finally { o.userData = ud; }
    if (o.isMesh) {
      c.material = Array.isArray(o.material) ? o.material.map(copyMat) : copyMat(o.material);
      if (tusk && o.geometry && o.geometry.attributes.position === tusk.pa) {
        const g = o.geometry.clone();
        g.attributes.position.array.set(tusk.orig); g.attributes.position.needsUpdate = true;
        c.geometry = g;
      }
      if (/^Fur70_/.test(o.name)) {
        const sm = o.material, uCam = { value: new THREE.Vector4() };
        const cm = c.material;
        cm.onBeforeCompile = (shader) => { sm.onBeforeCompile(shader); shader.uniforms.uCam70 = uCam; };
        c.onBeforeRender = (rr, sc, cam) => {
          camW.setFromMatrixPosition(cam.matrixWorld);
          inv.copy(c.matrixWorld).invert();
          camW.applyMatrix4(inv);
          uCam.value.set(camW.x, camW.y, camW.z, c.matrixWorld.getMaxScaleOnAxis());
        };
      }
      if (/^Fur(66|70)_/.test(o.name)) fur.push([o, c]);
      pairs.push([o, c]);
      c.raycast = () => {};
    }
    for (const ch of o.children) {
      if (SKIP.test(ch.name)) continue;
      if (ch.isMesh ? !(glbMeshes.has(ch) || KEEP.test(ch.name)) : !(ch.isGroup || ch.type === 'Object3D' || ch.isBone)) continue;
      c.add(copy(ch));
    }
    return c;
  }
  const root = copy(src);
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.quaternion.identity();
  root.scale.copy(src.scale).multiplyScalar(rel / bs);
  root.name = 'Trap267 young boar';
  root.visible = true;
  const parts = {};
  for (const n of ['Body', 'Head', 'LegFL', 'LegFR', 'LegBL', 'LegBR', 'Tail']) {
    const o = root.getObjectByName(n), s = beast.p[n];
    if (!o) continue;
    const r = s && s.userData && s.userData.rest;
    if (r && r.pos && r.rot) { o.position.copy(r.pos); o.rotation.copy(r.rot); }
    parts[n] = o;
  }
  return { root, parts, fur, pairs, mats: [...matOf.values()], matOf };
}
export function furSync267(fur) {
  for (let i = 0; i < fur.length; i++) { const p = fur[i]; if (p[1].visible !== p[0].visible) p[1].visible = p[0].visible; }
}
