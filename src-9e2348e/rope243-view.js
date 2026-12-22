import * as THREE from 'three';
import { ROPE243, places243, setPoints243 } from './rope243.js';
import { rockBody244, snagBody244, foam244 } from './rock244-view.js';
const fin = Number.isFinite;
function fitted(src, size) {
  const g = new THREE.Group();
  const c = src.clone(true);
  c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.visible = true;
  g.add(c);
  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g), s = box.getSize(new THREE.Vector3());
  const k = size / Math.max(1e-4, Math.max(s.x, s.z));
  c.scale.setScalar(k);
  c.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  g.userData.h = s.y * k;
  return g;
}
function nearOf(o) {
  if (!o) return null;
  if (o.isLOD && o.levels && o.levels.length) return o.levels[0].object;
  return o;
}
function topOf(body, x, z, r, yFrom) {
  const rc = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), ys = [];
  const at = (px, pz) => { rc.set(o.set(px, yFrom, pz), down); const hit = rc.intersectObject(body, true)[0]; if (hit && fin(hit.point.y)) ys.push(hit.point.y); };
  at(x, z);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; at(x + Math.cos(a) * r * 0.5, z + Math.sin(a) * r * 0.5); }
  if (!ys.length) return NaN;
  ys.sort((a, b) => a - b);
  return ys[Math.min(ys.length - 1, Math.floor(ys.length * 0.75))];
}
export function buildPlaces243(o) {
  const out = { rocks: 0, snags: 0, list: [], skipped: [] };
  if (!ROPE243.on || !o || !o.scene || !o.assets || !o.assets.props || !o.world) { setPoints243([]); return out; }
  const P = o.assets.props, pts = [], foams = [];
  const grp = new THREE.Group();
  grp.name = 'rope243 places';
  const baseAt = (x, z) => {
    const g = o.heightAt(x, z), w = o.waterAt ? o.waterAt(x, z) : null, wet = !!(w && w.depth > 0.05 && fin(w.surface));
    return { base: wet ? w.surface : g, wet };
  };
  for (const p of places243()) {
    const g = o.heightAt(p.x, p.z);
    if (!fin(g)) { out.skipped.push(p.id); continue; }
    if (p.kind === 'rock') {
      const w = o.waterAt ? o.waterAt(p.x, p.z) : null;
      const base = w && w.depth > 0.05 && fin(w.surface) ? w.surface : g;
      if (o.crag245 && p.id === o.crag245.place) {
        const K = o.crag245;
        grp.add(K.body);
        out.rocks++;
        out.list.push({ id: p.id, kind: 'rock', x: +K.lookout.x.toFixed(2), z: +K.lookout.z.toFixed(2), r: +K.lookout.r.toFixed(2), top: +K.top.toFixed(2), base: +K.g.toFixed(2), model: 'crag245' });
        continue;
      }
      const R = o.rock244 ? rockBody244(o.rock244, p, baseAt) : null;
      if (R) {
        grp.add(R.body);
        if (R.skirt) grp.add(R.skirt);
        R.body.updateMatrixWorld(true);
        const top = R.top(topOf);
        const c = { x: R.x, z: R.z, r: R.r, top, m240: 1, place243: p.id, rock244: R.model };
        if (!p.tower) c.rock = true;
        o.world.colliders.push(c);
        for (const q of R.foot) o.world.colliders.push(q);
        if (R.foam && R.wet) foams.push([R.x, R.z, R.r]);
        out.rocks++;
        out.list.push({ id: p.id, kind: 'rock', x: R.x, z: R.z, r: +R.r.toFixed(2), top: +top.toFixed(2), base: +R.base.toFixed(2), model: R.model });
        continue;
      }
      let src = null;
      for (const n of p.model) { src = nearOf(P.getObjectByName(n)); if (src) break; }
      if (!src) { out.skipped.push(p.id); continue; }
      const body = fitted(src, p.w);
      const total = p.h + p.sink;
      body.scale.y = total / Math.max(0.2, body.userData.h);
      body.position.set(p.x, base - p.sink, p.z);
      body.rotation.y = p.yaw || 0;
      body.name = 'rope243 rock ' + p.id;
      body.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      grp.add(body);
      body.updateMatrixWorld(true);
      const r = p.w * p.r;
      let top = topOf(body, p.x, p.z, r, base + p.h + 6);
      if (!fin(top) || top < base + 0.4) top = base + p.h * 0.85;
      const c = { x: p.x, z: p.z, r, top, m240: 1, place243: p.id };
      if (!p.tower) c.rock = true;
      o.world.colliders.push(c);
      out.rocks++;
      out.list.push({ id: p.id, kind: 'rock', x: p.x, z: p.z, r: +r.toFixed(2), top: +top.toFixed(2), base: +base.toFixed(2) });
    } else if (p.kind === 'snag') {
      const S = o.rock244 ? snagBody244(o.rock244, p, g) : null;
      if (S) {
        grp.add(S.body);
        const r = 0.3 * (p.s || 1);
        o.world.colliders.push({ x: p.x, z: p.z, r, thin: true, post243: p.id });
        pts.push({ id: p.id, x: p.x, y: S.hook, z: p.z, r });
        out.snags++;
        out.list.push({ id: p.id, kind: 'snag', x: p.x, z: p.z, hook: +S.hook.toFixed(2), g: +g.toFixed(2), model: 'snag' });
        continue;
      }
      const src = nearOf(P.getObjectByName('DeadSnag'));
      if (!src) { out.skipped.push(p.id); continue; }
      const body = new THREE.Group();
      const c = src.clone(true);
      c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.setScalar(p.s || 1); c.visible = true;
      body.add(c);
      body.position.set(p.x, g - 0.25, p.z);
      body.rotation.y = p.yaw || 0;
      body.name = 'rope243 snag ' + p.id;
      body.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      grp.add(body);
      const r = 0.3 * (p.s || 1);
      o.world.colliders.push({ x: p.x, z: p.z, r, thin: true, post243: p.id });
      pts.push({ id: p.id, x: p.x, y: g + ROPE243.pts.hook * (p.s || 1), z: p.z, r });
      out.snags++;
      out.list.push({ id: p.id, kind: 'snag', x: p.x, z: p.z, hook: +(g + ROPE243.pts.hook * (p.s || 1)).toFixed(2), g: +g.toFixed(2) });
    }
  }
  o.scene.add(grp);
  grp.updateMatrixWorld(true);
  for (const f of foams) foam244(o.scene, f[0], f[1], f[2]);
  setPoints243(pts);
  out.group = grp;
  return out;
}
