import * as THREE from 'three';
import { AIR359 } from './air359.js';
const NEVER = () => false;
const TREE = /Needles|Leaves|Bark|Undergrowth|Sapling/;
const SMALL = /^(wide281-scrub|desert291-green|desert292-scree|StonesFar|Stones)/, KEEP = /^(Far340|desert|wide281|outer297|sea329|Sky|sky|suna|lord|spire|door|caravan)/i;
function whose(o) { let a = o; while (a.parent && a.parent.parent) a = a.parent; return [o.name || '', a.name || '']; }
export function makeCull359(scene, A = AIR359) {
  if (!A.on) return null;
  const sp = new THREE.Sphere(), st = { n: 0, hidden: 0, cards: 0, ms: 0 };
  let list = [], belts = [], t = 0, scanIn = 0, on = false, wood = [];
  const off = (W, c) => Math.hypot(Math.max(0, c.x - W.x1, W.x0 - c.x), Math.max(0, c.z - W.z1, W.z0 - c.z));
  const sphere = (o) => { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sp.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere); } return sp.applyMatrix4(o.matrixWorld); };
  function scan() {
    const t0 = performance.now();
    scene.traverse((o) => {
      if (o.seen359 === true || !o.isMesh || o.isSkinnedMesh || !o.frustumCulled || !o.geometry || !o.geometry.attributes.position || !o.layers.mask) return;
      const [n, top] = whose(o), s = sphere(o);
      if (!Number.isFinite(s.center.x + s.radius) || s.radius <= 0) return;
      o.seen359 = true;
      if (SMALL.test(n) || SMALL.test(top)) { if (s.radius < 90) list.push([o, A.cull.small]); return; }
      if (s.center.x > A.cull.x || s.center.x < -420 || KEEP.test(n) || KEEP.test(top)) return;
      if (s.radius > A.cull.big) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (o.isInstancedMesh && s.center.x + s.radius < 2 * A.cull.x + A.cull.big && (o.p253batch === true || TREE.test((m && m.name) || ''))) belts.push([o]); return; }
      list.push([o, A.cull.core, wood.find((W) => s.center.x > W.x0 && s.center.x <= W.x1 && s.center.z > W.z0 && s.center.z <= W.z1)]);
    });
    st.n = list.length; st.belts = belts.length; st.ms = Math.round(performance.now() - t0);
  }
  const hide = (o, v) => { if (v) { if (!o.hid359) { o.hid359 = true; o.layers.test = NEVER; st.hidden++; } } else if (o.hid359) { o.hid359 = false; delete o.layers.test; st.hidden--; } };
  const home = () => { on = false; scanIn = 0; for (const e of list) hide(e[0], false); for (const e of belts) hide(e[0], false); for (const W of wood) W.obj.visible = false; list = list.filter((e) => e[0].parent); belts = belts.filter((e) => e[0].parent); };
  return {
    st,
    wood(stretches) { wood = stretches; for (const W of wood) W.obj.visible = false; },
    frame(dt, camera) {
      if (!camera) return;
      const x = camera.position.x, want = x > A.x[1];
      if (!want) { if (on) home(); return; }
      const step = dt > 0 ? dt : 0.016; t -= step; scanIn -= step;
      if (on && t > 0) return;
      on = true; t = A.cull.every;
      if (scanIn <= 0) { scanIn = A.cull.scan; scan(); }
      const c = camera.position;
      let all = wood.length > 0;
      for (const W of wood) { W.obj.visible = off(W, c) > A.wood.from - (W.obj.visible ? A.wood.hyst : 0); if (!W.obj.visible) all = false; }
      for (let i = 0; i < list.length; i++) { const [o, far, W] = list[i]; if (!o.parent) continue; const s = sphere(o), d = s.center.distanceTo(c) - s.radius; hide(o, d > far + (o.hid359 ? -6 : 6) && (!W || W.obj.visible)); }
      for (const e of belts) hide(e[0], all);
    },
  };
}
export function woodLine359(scene, A = AIR359) {
  const W = A.wood, out = [], seen = new Set(), m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), b = new THREE.Vector3();
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    const mt = o.isMesh && (Array.isArray(o.material) ? o.material[0] : o.material), n = (mt && mt.name) || '';
    if (!/^Bark (Pine|Birch|Beech|Broadleaf)/.test(n) || !o.visible) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    o.geometry.boundingBox.getSize(b);
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld);
      m.decompose(p, q, s);
      if (!(p.x > W.x[0] && p.x < W.x[1] && p.z > W.z[0] && p.z < W.z[1])) continue;
      const h = Math.max(b.y * s.y, b.x * s.x, b.z * s.z), k = Math.round(p.x * 2) + ',' + Math.round(p.z * 2);
      if (!(h > W.high[0]) || seen.has(k)) continue;
      seen.add(k); out.push([p.x, p.y, p.z, (p.x * 7.3 + p.z * 3.1) % 6.283, Math.min(h, W.high[1]), /Pine/.test(n)]);
    }
  });
  return out;
}
export function buildWood359(d, A = AIR359) {
  const W = { ...A.wood, ...(d.z ? { z: d.z } : {}) }, line = d.line || woodLine359(d.scene, A), out = [], cards = d.cards || [['PineFar', true], ['BirchFar', false]].map(([name, pine]) => { const c = d.card(d.renderer, d.trees && d.trees.getObjectByName(name), name); if (c) c.geo.computeBoundingBox(); return [name, pine, c]; });
  let n = 0;
  for (let z0 = W.z[0]; z0 < W.z[1]; z0 += W.cut) {
    const obj = new THREE.Group(), z1 = Math.min(W.z[1], z0 + W.cut), own = line.filter((p) => p[2] > z0 && p[2] <= z1); obj.name = 'Far340 Wood359';
    for (const [name, pine, c] of cards) {
      if (!c) continue;
      const h = Math.max(0.5, c.geo.boundingBox.max.y), im = d.mesh(c, own.filter((p) => p[5] === pine).map((p) => [p[0], p[1], p[2], p[3], p[4] / h]), 0, 0, 0, 'Far340 Wood359 ' + name);
      if (im) { obj.add(im); n += im.count; }
    }
    if (obj.children.length) { d.scene.add(obj); out.push({ obj, x0: W.x[0], x1: W.x[1], z0, z1 }); }
  }
  return { stretches: out, n, cards };
}
