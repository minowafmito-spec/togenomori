import * as THREE from 'three';
import { PERF253, thin253, cluster377, foot377, level253, inView253, shadowInView253, hash253, looked253, ownMatrix253, batchKey253, depthRow253 } from './perf253.js';
import { PHONE362, LIVE362, reach362 } from './phone362.js';
const fin = Number.isFinite;
const MIRROR_MASK = 1 << 7;
const trisOf = (g) => Math.round((g.index ? g.index.count : g.attributes.position.count) / 3);
const ST = {
  renderer: null, camera: null, scene: null, sun: null, raw: null,
  shadowSwaps: 0, twinDraws: 0, twins: 0, copies: 0, copyTris: 0, copySrcTris: 0,
  frames: 0, looks: 0, tests: 0, rewrites: 0, culled: 0, pieces: 0,
  frozen: 0, roots: 0, released: 0, watched: 0, phase: 0,
  batches: 0, batched: 0, batchSkips: 0, farShadows: 0, unsafe: 0, sceneStill: false,
};
const PL = new Float32Array(24), MPL = new Float32Array(24), LOOK = new Float32Array([NaN, NaN, NaN, 0, 0, 0]);
const SUN = new Float32Array([0.6, 0.7, 0.35]);
const vm = new THREE.Matrix4(), pm = new THREE.Matrix4(), fr = new THREE.Frustum(), fwd = new THREE.Vector3();
function twinGeo(g) {
  const t = new THREE.BufferGeometry();
  t.attributes = g.attributes; t.index = g.index; t.morphAttributes = g.morphAttributes; t.morphTargetsRelative = g.morphTargetsRelative;
  t.groups = g.groups; t.drawRange = g.drawRange; t.boundingBox = g.boundingBox; t.boundingSphere = g.boundingSphere;
  ST.twins++;
  return t;
}
function twinOf(object, g) {
  let L = object.p253twins;
  if (!L) L = object.p253twins = [];
  for (let i = 0; i < L.length; i += 2) if (L[i] === g) { const t = L[i + 1]; if (t.index !== g.index) t.index = g.index; return t; }
  if (L.length >= 12) return g;
  const t = twinGeo(g);
  L.push(g, t);
  return t;
}
export function install253(renderer, deps) {
  if (!PERF253.on || !renderer || typeof renderer.renderBufferDirect !== 'function' || ST.renderer) return false;
  ST.renderer = renderer; ST.camera = deps && deps.camera; ST.scene = deps && deps.scene; ST.sun = deps && deps.sun;
  const raw = renderer.renderBufferDirect;
  ST.raw = raw;
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    if (LIVE362.gate !== null) { material = LIVE362.gate(scene, geometry, material, object); if (material === null) return; }
    const pb = object.p253batched;
    if (pb !== undefined && pb !== false && ((pb === true && camera.layers.mask !== MIRROR_MASK) || (pb === 2 && scene === null))) { ST.batchSkips++; return; }
    if (object.p253sonly === true && scene !== null) return;
    if (scene === null && PERF253.shadow) {
      const c = geometry.userData.p253shadow;
      if (c !== undefined && c.userData.p253ready === true) { geometry = c; ST.shadowSwaps++; }
    }
    if (object.p253static === true && PERF253.cpu) { geometry = twinOf(object, geometry); ST.twinDraws++; }
    return raw.call(this, camera, scene, geometry, material, object, group);
  };
  return true;
}
export function thinGeo253(geo, opt) {
  if (!geo || !geo.attributes || !geo.attributes.position || geo.attributes.position.isInterleavedBufferAttribute) return null;
  for (const k of Object.keys(geo.attributes)) if (geo.attributes[k].isInterleavedBufferAttribute) return null;
  if (geo.morphAttributes && Object.keys(geo.morphAttributes).length) return null;
  const p = geo.attributes.position;
  const r = thin253(p.array.length === p.count * 3 ? p.array : Float32Array.from({ length: p.count * 3 }, (_, i) => p.array[i]), geo.index ? geo.index.array : null, opt);
  if (!r) return null;
  const out = new THREE.BufferGeometry(), nv = r.verts.length, metres = (opt && opt.metres) || {};
  for (const k of Object.keys(geo.attributes)) {
    const a = geo.attributes[k], n = a.itemSize;
    let arr;
    if (k === 'position') arr = r.position;
    else {
      arr = new a.array.constructor(nv * n);
      const sc = metres[k];
      for (let i = 0; i < nv; i++) {
        const s = r.verts[i] * n, d = i * n;
        for (let c = 0; c < n; c++) arr[d + c] = a.array[s + c];
        if (sc) for (const c of sc) arr[d + c] *= r.scale[i];
      }
    }
    for (let i = 0; i < arr.length; i++) if (!fin(arr[i])) return null;
    const b = new THREE.BufferAttribute(arr, n, a.normalized);
    out.setAttribute(k, b);
  }
  if (r.index) out.setIndex(new THREE.BufferAttribute(nv > 65535 ? r.index : Uint16Array.from(r.index), 1));
  if (!geo.boundingBox) geo.computeBoundingBox();
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  out.boundingBox = geo.boundingBox.clone(); out.boundingSphere = geo.boundingSphere.clone();
  out.name = (geo.name || '') + ' p253';
  out.userData = { ...geo.userData, p253: { tris: r.tris, of: trisOf(geo), pieces: r.pieces, kept: r.kept, widen: +r.widen.toFixed(3) } };
  delete out.userData.p253shadow;
  return out;
}
const grassOf = new Map();
export function grassLevels253(geo) {
  if (!PERF253.on || !geo) return null;
  if (grassOf.has(geo)) return grassOf.get(geo);
  const G = PERF253.GRASS;
  let L = [geo];
  for (const k of G.keep) { const g = thinGeo253(geo, { keep: k, maxWiden: 1 / k, mode: 'xyz', pick: 'even' }); if (!g) { L = null; break; } L.push(g); }
  grassOf.set(geo, L);
  return L;
}
const READY = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
READY.name = 'Perf253 Upload';
function markReady() {
  this.geometry.userData.p253ready = true;
  this.visible = false;
}
export function shadowCopy253(geo, kind, scene) {
  if (!PERF253.on || !geo || !scene || geo.userData.p253shadow !== undefined || geo.userData.p253) return null;
  const S = PERF253.SHADOW, n = trisOf(geo);
  if (n < S.min) return null;
  const k = (S[kind] || S.near) + (PERF253.low ? S.lowK : 0);
  const c = thinGeo253(geo, { keep: 1 / k, maxWiden: k, mode: 'xyz', pick: 'even', each: !geo.index && !!geo.attributes.aL124, metres: LEAF_M });
  if (!c) return null;
  geo.userData.p253shadow = c;
  const far = crownOf.get(geo);
  if (far) far[1].userData.p253shadow = c;
  uploadOf(c, scene);
  ST.copies++; ST.copyTris += trisOf(c); ST.copySrcTris += n;
  return c;
}
function uploadOf(geo, scene) {
  if (geo.userData.p253ready === true) return;
  geo.userData.p253ready = false;
  const up = new THREE.Mesh(geo, READY);
  up.name = 'Perf253 Upload'; up.frustumCulled = false; up.castShadow = false; up.receiveShadow = false;
  up.position.set(0, -900, 0); up.scale.setScalar(1e-4);
  up.onAfterRender = markReady;
  scene.add(up);
}
export function shadowFar253(scene) {
  if (!PERF253.on || !scene) return 0;
  const pair = new Map(), bad = new Set();
  const same = (a, b) => { for (let q = 0; q < 16; q++) if (Math.abs(a.elements[q] - b.elements[q]) > 1e-5) return false; return true; };
  scene.traverse((o) => {
    if (!o.isLOD || o.levels.length !== 2) return;
    const a = o.levels[0].object, b = o.levels[1].object;
    if (!a || !b || !a.isMesh || !b.isMesh || a.isInstancedMesh || b.isInstancedMesh || a.isSkinnedMesh || a.children.length || b.children.length) return;
    const g = a.geometry, f = b.geometry;
    if (!g || !f || g === f || g.userData.p253shadow !== undefined) return;
    if (!a.castShadow) return;
    const ok = !a.customDepthMaterial && !Array.isArray(a.material) && !(a.material.alphaTest > 0) && !a.morphTargetInfluences
      && same(a.matrix, b.matrix) && f.attributes.position && trisOf(f) <= trisOf(g) * PERF253.BATCH.farShare;
    const p = pair.get(g);
    if (!ok || (p && p !== f)) { bad.add(g); return; }
    pair.set(g, f);
  });
  let n = 0;
  for (const [g, f] of pair) {
    if (bad.has(g)) continue;
    g.userData.p253shadow = f;
    uploadOf(f, scene);
    n++;
  }
  ST.farShadows = n;
  return n;
}
const LEAF_M = { aL124: [2], aC84Edge: [0, 1, 2, 3], aCamCard: [0] };
const crownOf = new Map();
export function crownLevels253(geo) {
  if (!PERF253.on || !geo || geo.userData.p253) return null;
  if (crownOf.has(geo)) return crownOf.get(geo);
  const k = PERF253.CROWN.keep;
  const g = trisOf(geo) >= PERF253.SHADOW.min ? thinGeo253(geo, { keep: k, maxWiden: 1 / k, mode: 'xyz', pick: 'even', each: !geo.index && !!geo.attributes.aL124, metres: LEAF_M }) : null;
  if (g && geo.userData.p253shadow !== undefined) g.userData.p253shadow = geo.userData.p253shadow;
  const L = g ? [geo, g] : null;
  crownOf.set(geo, L);
  return L;
}
const thinOf = new Map();
export function crownThin253(geo, keep) {
  if (!geo || !(keep > 0 && keep < 1) || (geo.userData && geo.userData.p253)) return null;
  const k = geo.uuid + '|' + keep;
  if (!thinOf.has(k)) thinOf.set(k, thinGeo253(geo, { keep, maxWiden: 1 / keep, mode: 'xyz', pick: 'even', each: !geo.index && !!geo.attributes.aL124, metres: LEAF_M }));
  return thinOf.get(k);
}
export function barkThin253(geo, cell) {
  if (!geo || !geo.attributes || !geo.attributes.position || !(cell > 0) || (geo.userData && geo.userData.p253)) return null;
  const k = geo.uuid + '|c' + cell;
  if (thinOf.has(k)) return thinOf.get(k);
  let out = null;
  const p = geo.attributes.position, names = Object.keys(geo.attributes);
  const plain = !p.normalized && !(geo.morphAttributes && Object.keys(geo.morphAttributes).length);
  const pos = plain ? new Float32Array(p.count * 3) : null;
  if (pos) for (let i = 0; i < p.count; i++) { pos[i * 3] = p.getX(i); pos[i * 3 + 1] = p.getY(i); pos[i * 3 + 2] = p.getZ(i); }
  const r = pos ? cluster377(pos, geo.index ? geo.index.array : null, Math.min(cell, Math.max(0.04, 0.6 * foot377(pos)))) : null;
  if (r) {
    const nv = r.verts.length;
    out = new THREE.BufferGeometry();
    for (const n of names) {
      const a = geo.attributes[n], m = a.itemSize, I = !!a.isInterleavedBufferAttribute, src = I ? a.data.array : a.array, st = I ? a.data.stride : m, off = I ? a.offset : 0, arr = new src.constructor(nv * m);
      for (let i = 0; i < nv; i++) for (let c = 0; c < m; c++) arr[i * m + c] = src[r.verts[i] * st + off + c];
      out.setAttribute(n, new THREE.BufferAttribute(arr, m, a.normalized));
    }
    out.setIndex(new THREE.BufferAttribute(nv > 65535 ? r.index : Uint16Array.from(r.index), 1));
    if (!geo.boundingBox) geo.computeBoundingBox();
    if (!geo.boundingSphere) geo.computeBoundingSphere();
    out.boundingBox = geo.boundingBox.clone(); out.boundingSphere = geo.boundingSphere.clone();
    out.name = (geo.name || '') + ' c377';
    out.userData = { ...geo.userData, p253: { tris: r.tris, of: r.of } };
    delete out.userData.p253shadow;
  }
  thinOf.set(k, out);
  return out;
}
const lods = [];
const D1 = [0];
export function lod253(mesh, levels, kind) {
  if (!PERF253.on || !mesh || !levels || mesh.p253lod) return false;
  mesh.p253lod = true;
  mesh.p253lev = levels;
  lods.push({ mesh, levels, kind, cur: 0, x: 0, y: 0, z: 0, r: -1, still: mesh.isInstancedMesh === true });
  return true;
}
function lodStep(cx, cy, cz) {
  const K = PERF253.CROWN, on = PERF253.crown, low = PERF253.low;
  for (let i = 0; i < lods.length; i++) {
    const L = lods[i], m = L.mesh;
    let lv = 0;
    if (on && m.p253batched !== true) {
      if (L.r < 0 || !L.still) {
        const bs = m.isInstancedMesh ? m.boundingSphere : m.geometry.boundingSphere;
        if (!bs) continue;
        c3.copy(bs.center).applyMatrix4(m.matrixWorld);
        s3.setFromMatrixScale(m.matrixWorld);
        const r = bs.radius * Math.max(Math.abs(s3.x), Math.abs(s3.y), Math.abs(s3.z));
        if (!fin(c3.x + c3.y + c3.z + r)) continue;
        L.x = c3.x; L.y = c3.y; L.z = c3.z; L.r = r;
      }
      D1[0] = L.kind === 'bush' ? (low ? K.bushLow : K.bush) : (low ? K.dLow : K.d);
      lv = level253(Math.hypot(L.x - cx, L.y - cy, L.z - cz) - L.r, L.cur, D1, K.hyst);
    }
    if (lv !== L.cur || m.geometry !== L.levels[lv]) { L.cur = lv; m.geometry = L.levels[lv]; }
  }
}
const cullers = [];
const m4 = new THREE.Matrix4(), c3 = new THREE.Vector3(), s3 = new THREE.Vector3();
export function cull253(im, opt = {}) {
  if (!PERF253.on || !im || !im.isInstancedMesh || !(im.count > 1) || im.p253cull) return null;
  const n = im.count, g = im.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  const C = { im, n, src: new Float32Array(n * 16), col: im.instanceColor ? new Float32Array(n * 3) : null, snapped: false,
    at: new Float32Array(n * 5), hid: new Uint8Array(n), vis: new Uint8Array(n).fill(1), ready: false, dirty: false, all: true,
    far: fin(opt.far) && opt.far > 0 ? opt.far : 0, cast: !!opt.cast, mirror: opt.mirror || null, kind: opt.kind || im.name || '', shown: n,
    lod: opt.lod || null, lodD: Array.isArray(opt.lodD) ? opt.lodD : null, im2: null, thin: 0 };
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (im.instanceColor) im.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const api = {
    hide(i, on) {
      if (!(i >= 0 && i < n)) return;
      const v = on ? 1 : 0;
      if (C.hid[i] === v) return;
      C.hid[i] = v; C.dirty = true;
      if (C.dead && i < im.count) {
        const a = im.instanceMatrix.array, o = i * 16;
        for (let q = 0; q < 16; q++) { if (v) { C.src[o + q] = a[o + q]; a[o + q] = 0; } else a[o + q] = C.src[o + q]; }
        im.instanceMatrix.needsUpdate = true;
      }
    },
    put(i, m) {
      if (!(i >= 0 && i < n) || !m || !m.elements) return;
      for (let q = 0; q < 16; q++) if (!fin(m.elements[q])) return;
      if (!C.snapped) { im.setMatrixAt(i, m); im.instanceMatrix.needsUpdate = true; return; }
      for (let q = 0; q < 16; q++) C.src[i * 16 + q] = m.elements[q];
      C.ready = false; C.dirty = true;
    },
    read() { return { kind: C.kind, n, shown: C.shown, thin: C.thin, far: C.far, cast: C.cast }; },
  };
  C.api = api;
  im.p253cull = api;
  cullers.push(C);
  ST.pieces += n;
  return api;
}
function spheres(C) {
  const im = C.im, bs = im.geometry.boundingSphere, J = PERF253.CULL.jitter;
  if (!C.snapped) {
    if (im.count !== C.n || im.instanceMatrix.array.length < C.n * 16) { C.dead = true; return false; }
    C.src.set(im.instanceMatrix.array.subarray(0, C.n * 16));
    if (C.col) { if (im.instanceColor && im.instanceColor.array.length >= C.n * 3) C.col.set(im.instanceColor.array.subarray(0, C.n * 3)); else C.col = null; }
    for (let i = 0; i < C.src.length; i++) if (!fin(C.src[i])) { C.dead = true; return false; }
    if (!im.boundingSphere) im.computeBoundingSphere();
    if (!im.frustumCulled || !im.boundingSphere || !fin(im.boundingSphere.radius)) { C.dead = true; return false; }
    C.bs0 = im.boundingSphere.clone();
    C.snapped = true;
    if (C.lod === true) C.lod = crownLevels253(im.geometry);
    if (C.lod && im.parent) secondMesh(C);
  }
  im.updateWorldMatrix(true, false);
  s3.setFromMatrixScale(im.matrixWorld);
  const ws = Math.max(Math.abs(s3.x), Math.abs(s3.y), Math.abs(s3.z));
  let ok = fin(ws);
  for (let i = 0; i < C.n; i++) {
    m4.fromArray(C.src, i * 16);
    c3.copy(bs.center).applyMatrix4(m4).applyMatrix4(im.matrixWorld);
    s3.setFromMatrixScale(m4);
    const r = bs.radius * Math.max(Math.abs(s3.x), Math.abs(s3.y), Math.abs(s3.z)) * ws, p = i * 5;
    C.at[p] = c3.x; C.at[p + 1] = c3.y; C.at[p + 2] = c3.z; C.at[p + 3] = r;
    C.at[p + 4] = C.far > 0 ? C.far - J * hash253(c3.x, c3.z) : 0;
    if (!fin(c3.x + c3.y + c3.z + r)) ok = false;
  }
  C.ready = ok;
  return ok;
}
function rewrite(C) {
  const im = C.im, out = im.instanceMatrix.array, src = C.src, co = C.col ? im.instanceColor.array : null;
  const b = C.im2, out2 = b ? b.instanceMatrix.array : null, co2 = b && C.col ? b.instanceColor.array : null;
  let k = 0, k2 = 0;
  for (let i = 0; i < C.n; i++) {
    const v = C.vis[i];
    if (!v) continue;
    const a = i * 16;
    if (v === 2 && out2) {
      const p = k2 * 16;
      for (let q = 0; q < 16; q++) out2[p + q] = src[a + q];
      if (co2) { co2[k2 * 3] = C.col[i * 3]; co2[k2 * 3 + 1] = C.col[i * 3 + 1]; co2[k2 * 3 + 2] = C.col[i * 3 + 2]; }
      k2++;
      continue;
    }
    const p = k * 16;
    for (let q = 0; q < 16; q++) out[p + q] = src[a + q];
    if (co) { co[k * 3] = C.col[i * 3]; co[k * 3 + 1] = C.col[i * 3 + 1]; co[k * 3 + 2] = C.col[i * 3 + 2]; }
    k++;
  }
  C.shown = k + k2; C.thin = k2; C.all = k === C.n;
  im.count = k;
  if (k > 0) im.boundingSphere.copy(C.bs0); else { im.boundingSphere.center.set(0, -1e6, 0); im.boundingSphere.radius = 0; }
  im.instanceMatrix.needsUpdate = true;
  if (co) im.instanceColor.needsUpdate = true;
  if (b) {
    b.count = k2; b.visible = im.visible;
    if (k2 > 0) b.boundingSphere.copy(C.bs0); else { b.boundingSphere.center.set(0, -1e6, 0); b.boundingSphere.radius = 0; }
    b.instanceMatrix.needsUpdate = true;
    if (co2) b.instanceColor.needsUpdate = true;
  }
  ST.rewrites++;
}
function secondMesh(C) {
  const im = C.im, b = new THREE.InstancedMesh(C.lod[1], im.material, C.n);
  b.name = im.name; b.castShadow = im.castShadow; b.receiveShadow = im.receiveShadow; b.renderOrder = im.renderOrder;
  b.customDepthMaterial = im.customDepthMaterial; b.customDistanceMaterial = im.customDistanceMaterial;
  b.userData = { ...im.userData, fold253: true };
  b.layers.mask = im.layers.mask;
  b.position.copy(im.position); b.quaternion.copy(im.quaternion); b.scale.copy(im.scale);
  b.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (C.col) { b.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(C.n * 3), 3); b.instanceColor.setUsage(THREE.DynamicDrawUsage); }
  b.count = 0;
  b.boundingSphere = C.bs0.clone();
  b.p253cull = C.api;
  b.p253batch = im.p253batch === true;
  if (b.p253batch) b.layers.enable = noMirror;
  im.parent.add(b);
  b.updateMatrixWorld(true);
  C.im2 = b;
}
function shownInTree(o) {
  for (let d = 0; o && d < 6; d++, o = o.parent) if (o.visible === false) return false;
  return true;
}
function cullOne(C, look, cx, cy, cz, low) {
  if (C.dead || (!C.ready && !spheres(C))) return;
  const on = PERF253.cull;
  if (!shownInTree(C.im)) { if (C.im2 && C.im2.visible) C.im2.visible = false; return; }
  if (!C.dirty && !look && C.lookN === ST.looks && !(C.im2 && !C.im2.visible && C.thin > 0)) return;
  C.lookN = ST.looks;
  const K = PERF253.CULL, at = C.at, vis = C.vis, hid = C.hid;
  let mir = false;
  if (C.mirror) mir = Math.hypot(cx - C.mirror.x, cz - C.mirror.z) < C.mirror.r;
  const y0 = cy - K.below, farK = C.far > 0 ? (low ? K.farLow[C.kind] || C.far : C.far) / C.far : 1;
  const W = PERF253.CROWN, thin = C.im2 !== null && PERF253.crown, dThin = C.lodD ? C.lodD[low ? 1 : 0] : low ? W.dLow : W.d;
  let ch = C.dirty, culled = 0;
  for (let i = 0; i < C.n; i++) {
    let v = hid[i] ? 0 : 1;
    if (v && (on || thin)) {
      const p = i * 5, x = at[p], y = at[p + 1], z = at[p + 2];
      const d = Math.hypot(x - cx, y - cy, z - cz), r = at[p + 3] + K.margin + K.slack * d;
      if (on) {
        if (at[p + 4] > 0 && d > at[p + 4] * farK + (vis[i] ? K.hyst : -K.hyst)) v = 0;
        else if (PHONE362.on && d - at[p + 3] > reach362(at[p + 3], LIVE362.end) + (vis[i] ? 1 : -1)) v = 0;
        else if (!inView253(PL, x, y, z, r) && !(mir && inView253(MPL, x, y, z, r))
          && !(C.cast && d < K.reach + at[p + 3] && shadowInView253(PL, x, y, z, r, SUN[0], SUN[1], SUN[2], y0))) v = 0;
        if (!v) culled++;
      }
      if (v && thin && d - at[p + 3] > dThin + (vis[i] === 2 ? -W.hyst : W.hyst)) v = 2;
    }
    if (v !== vis[i]) { vis[i] = v; ch = true; }
  }
  ST.tests += C.n; ST.culled += culled;
  C.dirty = false;
  if (ch || (C.im2 && C.im2.visible !== C.im.visible)) rewrite(C);
}
const FZ = { roots: null, objs: [], root: null, snap: null, moved: null, at: 0, n: 0, start: 0, rr: 0, umw: null };
const still = (o) => !(o.isBone || o.isSkinnedMesh || o.isLight || o.isCamera || o.isSprite || o.isPoints || o.isLine || o.isAudio);
export function freeze253(roots) {
  if (!PERF253.on || !roots || FZ.roots) return;
  FZ.roots = roots;
  ST.phase = 1;
}
function snapOf(o, a, p) {
  a[p] = o.position.x; a[p + 1] = o.position.y; a[p + 2] = o.position.z;
  a[p + 3] = o.quaternion.x; a[p + 4] = o.quaternion.y; a[p + 5] = o.quaternion.z; a[p + 6] = o.quaternion.w;
  a[p + 7] = o.scale.x; a[p + 8] = o.scale.y; a[p + 9] = o.scale.z;
}
function sameAs(o, a, p) {
  const P = o.position, Q = o.quaternion, S = o.scale;
  return a[p] === P.x && a[p + 1] === P.y && a[p + 2] === P.z && a[p + 3] === Q._x && a[p + 4] === Q._y && a[p + 5] === Q._z && a[p + 6] === Q._w
    && a[p + 7] === S.x && a[p + 8] === S.y && a[p + 9] === S.z;
}
let frozenOn = false;
function frozenUpdate(force) {
  if ((force === true && !ST.sceneStill) || this.matrixWorldNeedsUpdate === true) THREE.Object3D.prototype.updateMatrixWorld.call(this, force);
}
function sceneStill(s) {
  if (!s || s.parent) return false;
  const P = s.position, Q = s.quaternion, S = s.scale;
  return P.x === 0 && P.y === 0 && P.z === 0 && Q._x === 0 && Q._y === 0 && Q._z === 0 && Q._w === 1 && S.x === 1 && S.y === 1 && S.z === 1;
}
function stillRoots(roots, scene) {
  const out = [];
  for (const root of roots) {
    if (!root || root.parent !== scene || !root.matrixAutoUpdate || root.isScene) continue;
    let ok = true, n = 0;
    root.traverse((o) => { n++; if (!still(o) || !o.matrixAutoUpdate || !o.matrixWorldAutoUpdate) ok = false; });
    if (ok && n <= 400) out.push(root);
  }
  return out;
}
function watchStart() {
  const objs = [], rootOf = [];
  let ri = 0;
  for (const root of stillRoots(FZ.roots, ST.scene)) {
    root.traverse((o) => { objs.push(o); rootOf.push(ri); });
    ri++;
  }
  FZ.objs = objs; FZ.root = Int32Array.from(rootOf); FZ.n = ri;
  FZ.snap = new Float64Array(objs.length * 10); FZ.moved = new Uint8Array(ri);
  for (let i = 0; i < objs.length; i++) snapOf(objs[i], FZ.snap, i * 10);
  FZ.start = ST.frames; ST.watched = objs.length; ST.phase = 2;
  FZ.roots = [];
}
function watchLook() {
  const objs = FZ.objs, a = FZ.snap;
  for (let i = 0; i < objs.length; i++) if (!FZ.moved[FZ.root[i]] && !sameAs(objs[i], a, i * 10)) FZ.moved[FZ.root[i]] = 1;
}
function onChildAdded() {
  if (this.p253root >= 0 && frozenOn) release(this.p253root);
}
function setFrozen(on) {
  const objs = FZ.objs;
  let n = 0, roots = 0;
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i];
    if (FZ.moved[FZ.root[i]]) continue;
    const top = o.parent === ST.scene;
    if (on) {
      snapOf(o, FZ.snap, i * 10);
      o.updateMatrix(); o.matrixAutoUpdate = false; o.matrixWorldNeedsUpdate = true;
      if (top) { o.updateMatrixWorld = frozenUpdate; roots++; }
      if (o.p253root === undefined) { o.p253root = FZ.root[i]; o.addEventListener('childadded', onChildAdded); }
      n++;
    } else {
      o.matrixAutoUpdate = true;
      if (top && o.updateMatrixWorld === frozenUpdate) delete o.updateMatrixWorld;
    }
  }
  if (on) { ST.frozen = n; ST.roots = roots; } else { ST.frozen = 0; ST.roots = 0; }
}
function release(ri) {
  const objs = FZ.objs;
  if (FZ.moved[ri]) return;
  FZ.moved[ri] = 1;
  for (let i = 0; i < objs.length; i++) {
    if (FZ.root[i] !== ri) continue;
    const o = objs[i];
    if (!o.matrixAutoUpdate) { o.matrixAutoUpdate = true; ST.frozen--; if (o.parent === ST.scene) ST.roots--; }
    if (o.updateMatrixWorld === frozenUpdate) delete o.updateMatrixWorld;
    o.matrixWorldNeedsUpdate = true;
  }
  ST.released++;
}
function freezeStep() {
  const K = PERF253.CPU;
  if (ST.phase === 1) { if (ST.frames > 30 && ST.scene) watchStart(); return; }
  if (ST.phase === 2) {
    if ((ST.frames - FZ.start) % K.every === 0) watchLook();
    if (ST.frames - FZ.start >= K.watch) {
      watchLook();
      ST.scene.traverse((o) => { if (o.isInstancedMesh && !o.single362) o.p253static = true; });
      ST.phase = 3;
      batchScan();
    }
    return;
  }
  if (ST.phase !== 3) return;
  if (PERF253.cpu !== frozenOn) { frozenOn = PERF253.cpu; setFrozen(frozenOn); FZ.rr = 0; }
  const B = PERF253.BATCH;
  if (BT.scans < B.scans && (ST.frames - FZ.start) % B.rescan === 0) batchScan();
  if (!frozenOn && !PERF253.batch) return;
  const objs = FZ.objs, a = FZ.snap, n = objs.length;
  if (!n) return;
  let i = FZ.rr;
  for (let k = 0; k < K.check && k < n; k++) {
    if (i >= n) i = 0;
    if (!FZ.moved[FZ.root[i]] && !sameAs(objs[i], a, i * 10)) release(FZ.root[i]);
    i++;
  }
  FZ.rr = i;
}
const BT = { groups: [], keys: new Set(), scans: 0, unsafe: new Map(), only: -1 };
const OBR = THREE.Object3D.prototype.onBeforeRender, OAR = THREE.Object3D.prototype.onAfterRender;
function safeMat(m) {
  if (BT.unsafe.has(m)) return BT.unsafe.get(m);
  const p = ST.renderer.properties.get(m).currentProgram;
  if (!p || !p.vertexShader) return null;
  const gl = ST.renderer.getContext();
  const ok = !ownMatrix253(gl.getShaderSource(p.vertexShader));
  BT.unsafe.set(m, ok);
  if (!ok) ST.unsafe++;
  return ok;
}
function square(e) {
  const d01 = e[0] * e[4] + e[1] * e[5] + e[2] * e[6], d02 = e[0] * e[8] + e[1] * e[9] + e[2] * e[10], d12 = e[4] * e[8] + e[5] * e[9] + e[6] * e[10];
  const l0 = Math.hypot(e[0], e[1], e[2]), l1 = Math.hypot(e[4], e[5], e[6]), l2 = Math.hypot(e[8], e[9], e[10]), t = 1e-4;
  return l0 > 0 && l1 > 0 && l2 > 0 && Math.abs(d01) < t * l0 * l1 && Math.abs(d02) < t * l0 * l2 && Math.abs(d12) < t * l1 * l2;
}
function noMirror(c) { if (c !== 7) THREE.Layers.prototype.enable.call(this, c); }
function batchKeyOf(o, safe) {
  if (!o.isMesh || (o.isInstancedMesh && !o.single362) || o.isSkinnedMesh || o.isBatchedMesh || o.p253cull || o.p253batch || o.p253grp) return null;
  const m = o.material, g = o.p253lev ? o.p253lev[0] : o.geometry;
  if (!m || Array.isArray(m) || m.transparent || m.isShaderMaterial || m.isRawShaderMaterial || !g || !g.attributes || !g.attributes.position) return null;
  const sonly = PERF253.BATCH.skip.test(m.name || '');
  if (sonly && !o.castShadow) return null;
  if (g.groups.length > 1 || Object.keys(g.morphAttributes).length || o.morphTargetInfluences || o.children.length) return null;
  if (o.onBeforeRender !== OBR || o.onAfterRender !== OAR || !o.frustumCulled || o.name === 'Perf253 Upload') return null;
  if (!(o.matrixWorld.determinant() > 0) || !square(o.matrixWorld.elements)) return null;
  if (safe) {
    const s1 = safeMat(m), s2 = o.customDepthMaterial ? safeMat(o.customDepthMaterial) : true;
    if (s1 !== true || s2 !== true) return null;
  }
  return batchKey253({ geo: g.id, mat: m.id, cast: o.castShadow, receive: o.receiveShadow, order: o.renderOrder,
    depth: o.customDepthMaterial ? o.customDepthMaterial.id : 0, dist: o.customDistanceMaterial ? o.customDistanceMaterial.id : 0, layers: o.layers.mask & ~MIRROR_MASK, pass: sonly ? 2 : 1 });
}
const EX = [];
export function still253(list) {
  if (!PERF253.on || !list) return 0;
  let n = 0;
  for (const o of list) if (o && o.isMesh === true && o.matrixAutoUpdate === false && !EX.includes(o)) { EX.push(o); n++; }
  return n;
}
function batchScan() {
  BT.scans++;
  if (!ST.renderer || !ST.scene) return;
  const objs = FZ.objs, by = new Map(), top = new Map();
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i];
    if (o.parent === ST.scene) top.set(FZ.root[i], i);
    if (FZ.moved[FZ.root[i]]) continue;
    const key = batchKeyOf(o, true);
    if (key === null || BT.keys.has(key)) continue;
    let L = by.get(key);
    if (!L) { L = []; by.set(key, L); }
    L.push(i);
  }
  const xs = [], at = (i) => (i < 0 ? xs[-i - 1] : objs[i]);
  for (let j = 0; j < EX.length; j++) {
    const o = EX[j];
    if (o.p253grp === true || o.parent === null || o.matrixAutoUpdate !== false) continue;
    o.updateWorldMatrix(true, false);
    const key = batchKeyOf(o, true);
    if (key === null) continue;
    let L = by.get('x' + key);
    if (!L) { L = []; by.set('x' + key, L); }
    xs.push(o); L.push(-xs.length);
  }
  const B = PERF253.BATCH, CR = PERF253.CROWN, fresh = [];
  for (const [key, L] of by) {
    if (L.length < B.min) continue;
    BT.keys.add(key);
    const o0 = at(L[0]), g = o0.p253lev ? o0.p253lev[0] : o0.geometry, n = L.length, sonly = PERF253.BATCH.skip.test(o0.material.name || '');
    const bm = new THREE.InstancedMesh(g, o0.material, n);
    for (let k = 0; k < n; k++) { const o = at(L[k]); o.updateWorldMatrix(true, false); bm.setMatrixAt(k, o.matrixWorld); o.p253grp = true; }
    bm.name = o0.name; bm.castShadow = o0.castShadow; bm.receiveShadow = o0.receiveShadow; bm.renderOrder = o0.renderOrder;
    bm.customDepthMaterial = o0.customDepthMaterial; bm.customDistanceMaterial = o0.customDistanceMaterial;
    bm.layers.mask = o0.layers.mask & ~MIRROR_MASK;
    bm.layers.enable = noMirror;
    bm.userData.fold253 = true;
    bm.p253batch = true; bm.p253static = true; bm.p253sonly = sonly;
    bm.instanceMatrix.needsUpdate = true;
    bm.computeBoundingSphere();
    ST.scene.add(bm);
    bm.updateMatrixWorld(true);
    const api = cull253(bm, { cast: bm.castShadow, kind: 'batch', lod: o0.p253lev || null, lodD: o0.p253lev ? [CR.bush, CR.bushLow] : null });
    if (!api) { ST.scene.remove(bm); continue; }
    const G = { bm, api, objs: L.map(at), self: Int32Array.from(L, (i) => (i < 0 ? -1 : i)), top: Int32Array.from(L.map((i) => (i >= 0 && top.has(FZ.root[i]) ? top.get(FZ.root[i]) : -1))),
      on: new Uint8Array(n), geo: g, mat: o0.material, lev: o0.p253lev || null, cast: o0.castShadow, sonly };
    for (let k = 0; k < n; k++) api.hide(k, true);
    BT.groups.push(G);
    ST.batches++; ST.batched += n;
    if (!sonly) fresh.push(bm);
  }
  if (!PERF253.warm && fresh.length && typeof ST.renderer.compile === 'function') {
    const tmp = new THREE.Group();
    for (const bm of fresh) tmp.add(bm);
    try { ST.renderer.compile(tmp, ST.camera, ST.scene); } catch (e) { console.warn('[perf253] batch compile', e && e.message); }
    for (const bm of fresh) ST.scene.add(bm);
  }
}
function batchStep() {
  const want = PERF253.batch && ST.phase === 3, a = FZ.snap, objs = FZ.objs;
  for (let gi = 0; gi < BT.groups.length; gi++) {
    const G = BT.groups[gi], L = G.objs; let wantG = want && (BT.only < 0 || BT.only === gi);
    if (wantG && LIVE362.ask !== null && !G.sonly && G.ok !== true) { G.ok = LIVE362.ask(G.bm, G.mat); wantG = G.ok; }
    for (let k = 0; k < L.length; k++) {
      const o = L[k], si = G.self[k], ri = si < 0 ? -1 : FZ.root[si];
      let v = wantG && (ri < 0 || FZ.moved[ri] === 0);
      const t = G.top[k];
      if (v && t >= 0 && !sameAs(objs[t], a, t * 10)) { release(ri); v = false; }
      if (v) v = o.material === G.mat && (o.geometry === G.geo || (G.lev !== null && o.geometry === G.lev[1])) && o.castShadow === G.cast && shownInTree(o);
      const b = v ? 1 : 0;
      if (b !== G.on[k]) { G.on[k] = b; o.p253batched = v ? (G.sonly ? 2 : true) : false; G.api.hide(k, !v); }
    }
  }
}
const WARM = { list: [], groups: 0, depth: 0, ms: 0 };
export function warm253(scene) {
  if (!PERF253.on || !PERF253.warm || !scene || !FZ.roots || WARM.list.length) return 0;
  const t0 = performance.now(), roots = stillRoots(FZ.roots, scene), by = new Map();
  scene.updateMatrixWorld();
  for (const root of roots) root.traverse((o) => {
    const key = batchKeyOf(o, false);
    if (key === null) return;
    const L = by.get(key);
    if (L) L.n++; else by.set(key, { o, n: 1 });
  });
  const keys = new Set();
  for (const [, L] of by) {
    if (L.n < PERF253.BATCH.min) continue;
    const o = L.o, lev = o.p253lev || null, sonly = PERF253.BATCH.skip.test(o.material.name || '');
    for (const g of lev ? lev : [o.geometry]) {
      const k = g.id + '|' + o.material.id + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + (o.customDepthMaterial ? o.customDepthMaterial.id : 0) + '|' + (sonly ? 2 : 1);
      if (keys.has(k)) continue;
      keys.add(k);
      const w = new THREE.InstancedMesh(g, o.material, 1);
      w.setMatrixAt(0, o.matrixWorld);
      w.name = 'Perf254 Warm'; w.castShadow = o.castShadow; w.receiveShadow = o.receiveShadow; w.renderOrder = o.renderOrder;
      w.customDepthMaterial = o.customDepthMaterial; w.customDistanceMaterial = o.customDistanceMaterial;
      w.layers.mask = o.layers.mask & ~MIRROR_MASK;
      w.layers.enable = noMirror;
      w.frustumCulled = false;
      w.p253sonly = sonly;
      scene.add(w);
      WARM.list.push(w);
    }
    WARM.groups++;
  }
  WARM.depth = warmDepth(scene);
  WARM.ms = Math.round(performance.now() - t0);
  return WARM.list.length;
}
export function batchMats253(scene) {
  const out = new Set(), by = new Map();
  if (!PERF253.on || !FZ.roots) return out;
  scene.updateMatrixWorld();
  for (const root of stillRoots(FZ.roots, scene)) root.traverse((o) => {
    const key = batchKeyOf(o, false);
    if (key === null || PERF253.BATCH.skip.test(o.material.name || '')) return;
    const n = (by.get(key) || 0) + 1;
    by.set(key, n);
    if (n >= PERF253.BATCH.min) out.add(o.material);
  });
  return out;
}
const DEPTH_SIDE = [1, 0, 2];
function warmDepth(scene) {
  const reps = new Map();
  const look = (o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || !(o.castShadow || o.userData.mush52) || o.customDepthMaterial || o.name === 'Perf253 Upload') return;
    const m = o.material;
    if (!m || Array.isArray(m) || !o.geometry || !o.geometry.attributes.position) return;
    if ((m.alphaTest > 0 && (m.map || m.alphaMap)) || (m.displacementMap && m.displacementScale !== 0) || m.alphaToCoverage === true) return;
    if (o.morphTargetInfluences || Object.keys(o.geometry.morphAttributes).length || o.morphTexture) return;
    const kind = o.isInstancedMesh ? (o.instanceColor ? 2 : 1) : 0;
    const side = m.shadowSide !== null && m.shadowSide !== undefined ? m.shadowSide : DEPTH_SIDE[m.side];
    const key = kind + '|' + (m.map ? 'm' + m.map.channel : '-') + '|' + (m.alphaMap ? 'a' + m.alphaMap.channel : '-') + '|' + side + '|' + (m.wireframe ? 1 : 0)
      + '|' + (m.vertexColors && o.geometry.attributes.color && o.geometry.attributes.color.itemSize === 4 ? 1 : 0);
    if (!reps.has(key)) reps.set(key, { o, kind });
  };
  scene.traverse(look);
  const all = [...reps.values()], row = depthRow253(all.map((r) => r.kind)).map((i) => all[i]);
  if (!row.length) return 0;
  const g = new THREE.Group();
  g.name = 'Perf254 Warm Depth';
  for (const r of row) {
    const o = r.o;
    let w;
    if (r.kind === 0) w = new THREE.Mesh(o.geometry, o.material);
    else {
      w = new THREE.InstancedMesh(o.geometry, o.material, 1);
      if (r.kind === 2) w.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1]), 3);
    }
    o.updateWorldMatrix(true, false);
    if (r.kind === 0) { w.matrixAutoUpdate = false; w.matrix.copy(o.matrixWorld); } else w.setMatrixAt(0, o.matrixWorld);
    w.name = 'Perf254 Warm'; w.castShadow = true; w.receiveShadow = false; w.frustumCulled = false;
    w.layers.mask = 1;
    w.p253sonly = true;
    g.add(w);
  }
  scene.add(g);
  WARM.list.push(g);
  return row.length;
}
export function unwarm253() {
  for (const w of WARM.list) if (w.parent) w.parent.remove(w);
  const n = WARM.list.length;
  WARM.list.length = 0;
  return n;
}
export function frame253(time) {
  if (!PERF253.on || !(time > 0)) return;
  ST.frames++;
  ST.sceneStill = sceneStill(ST.scene);
  if (ST.phase === 3) batchStep();
  const C = ST.camera;
  if (C && C.projectionMatrix && fin(C.position.x + C.position.y + C.position.z + C.quaternion.x + C.quaternion.y + C.quaternion.z + C.quaternion.w)) {
    const x = C.position.x, y = C.position.y, z = C.position.z;
    fwd.set(0, 0, -1).applyQuaternion(C.quaternion);
    const K = PERF253.CULL;
    const look = looked253(x, y, z, fwd.x, fwd.y, fwd.z, LOOK, K.move, K.turn);
    if (cullers.length > 0) {
      vm.compose(C.position, C.quaternion, C.scale).invert();
      pm.multiplyMatrices(C.projectionMatrix, vm);
      fr.setFromProjectionMatrix(pm);
      let ok = true;
      for (let q = 0; q < 6; q++) {
        const p = fr.planes[q];
        PL[q * 4] = p.normal.x; PL[q * 4 + 1] = p.normal.y; PL[q * 4 + 2] = p.normal.z; PL[q * 4 + 3] = p.constant;
        if (!fin(p.normal.x + p.normal.y + p.normal.z + p.constant)) ok = false;
      }
      const S = ST.sun;
      if (S && S.target) {
        const dx = S.position.x - S.target.position.x, dy = S.position.y - S.target.position.y, dz = S.position.z - S.target.position.z, l = Math.hypot(dx, dy, dz);
        if (l > 1e-3 && fin(l)) { SUN[0] = dx / l; SUN[1] = dy / l; SUN[2] = dz / l; }
      }
      if (ok) {
        if (look) { LOOK[0] = x; LOOK[1] = y; LOOK[2] = z; LOOK[3] = fwd.x; LOOK[4] = fwd.y; LOOK[5] = fwd.z; ST.looks++; }
        if (look) { ST.tests = 0; ST.culled = 0; lodStep(x, y, z); }
        const low = PERF253.low;
        for (let i = 0; i < cullers.length; i++) {
          const U = cullers[i];
          if (U.mirror && fin(U.mirror.y)) {
            for (let q = 0; q < 24; q += 4) { MPL[q] = PL[q]; MPL[q + 1] = -PL[q + 1]; MPL[q + 2] = PL[q + 2]; MPL[q + 3] = PL[q + 3] + 2 * U.mirror.y * PL[q + 1]; }
          }
          cullOne(U, look, x, y, z, low);
        }
      }
    }
  }
  freezeStep();
}
export function set253(o) {
  if (!PERF253.on || !o) return read253();
  for (const k of ['grass', 'crown', 'shadow', 'cull', 'fold', 'cpu', 'batch']) if (k in o) PERF253[k] = !!o[k];
  for (let i = 0; i < cullers.length; i++) cullers[i].dirty = true;
  LOOK[0] = NaN;
  return read253();
}
export function read253() {
  let shown = 0;
  for (let i = 0; i < cullers.length; i++) shown += cullers[i].shown;
  const r = { on: PERF253.on, low: PERF253.low, grass: PERF253.grass, crown: PERF253.crown, shadow: PERF253.shadow, cull: PERF253.cull, fold: PERF253.fold, cpu: PERF253.cpu, batch: PERF253.batch,
    installed: !!ST.renderer, shadowSwaps: ST.shadowSwaps, twinDraws: ST.twinDraws, twins: ST.twins, copies: ST.copies, copyTris: ST.copyTris, copySrcTris: ST.copySrcTris,
    cullers: cullers.length, pieces: ST.pieces, shown, lods: lods.length, looks: ST.looks, rewrites: ST.rewrites, frames: ST.frames,
    phase: ST.phase, watched: ST.watched, frozen: ST.frozen, roots: ST.roots, released: ST.released,
    batches: ST.batches, batched: ST.batched, batchSkips: ST.batchSkips, farShadows: ST.farShadows, unsafeMaterials: ST.unsafe, warm: PERF253.warm, warmGroups: WARM.groups, warmDepth: WARM.depth, warmMs: WARM.ms };
  ST.shadowSwaps = 0; ST.twinDraws = 0; ST.batchSkips = 0;
  return r;
}
export function check253() {
  const objs = FZ.objs;
  let bad = 0;
  const m = new THREE.Matrix4();
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i];
    if (o.matrixAutoUpdate) continue;
    m.compose(o.position, o.quaternion, o.scale);
    for (let q = 0; q < 16; q++) if (Math.abs(m.elements[q] - o.matrix.elements[q]) > 1e-6) { bad++; break; }
  }
  return bad;
}
export function cullers253() { return cullers.map((C) => C.api.read()); }
export function batches253() { return BT.groups.map((G) => ({ name: G.bm.name, mat: G.mat.name, n: G.objs.length, on: G.on.reduce((s, v) => s + v, 0), cast: G.cast, shadowOnly: G.sonly })); }
function only253(i) { BT.only = Number.isInteger(i) ? i : -1; return BT.only; }
if (typeof window !== 'undefined') window.__perf253 = { PERF253, read: read253, set: set253, check: check253, cullers: cullers253, batches: batches253, only: only253 };
