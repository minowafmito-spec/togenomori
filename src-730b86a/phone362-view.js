import * as THREE from 'three';
import { PHONE362, LIVE362, reach362, photo362 } from './phone362.js';
import { card340, cardMesh340 } from './area229.js';
import { cull253 } from './perf253-view.js';
import { createShed363, textures363 } from './shed363.js';
import { step380 } from './shade380.js';
import { LOAD381, snap381, rest381 } from './load381.js';
const fin = Number.isFinite, P = PHONE362;
const LOOK381 = LOAD381.look === true, STILL381 = LOAD381.still === true, BOX381 = LOAD381.box ? LOAD381.boxes : null, own381 = (o) => (o.isMesh ? (o.isInstancedMesh ? o.boundingSphere : o.geometry && o.geometry.boundingSphere) || null : null);
let now381 = 0;
if (P.on) THREE.DefaultLoadingManager.setURLModifier(photo362);
const NEVER = 0, LIVE = 1, STILL = 2, CELL = 3, CARD = 4;
const S = { scene: null, camera: null, boxes: [], cells: new Map(), x: 1e9, y: 0, z: 0, trees: 0, cards: 0, culled: 0, walked: 0, of: 0, ms: 0, frames: 0 };
const sp = new THREE.Sphere(), s1 = new THREE.Sphere(), v3 = new THREE.Vector3();
const PLANT = /^(Grass Blades|Fern Fronds|Undergrowth Leaves)$/, listOf = (m) => (Array.isArray(m) ? m : m ? [m] : []);
const cellKey = (x, z) => Math.floor(x / P.cell) + ',' + Math.floor(z / P.cell);
function cards(d) {
  const by = new Map(), of = {};
  for (const n of P.cardOf) of[n] = card340(d.renderer, d.models && d.models.getObjectByName(n + 'Far'), n + 'Far');
  const m = new THREE.Matrix4();
  for (const t of d.trees) {
    if (!of[t.sp] || !t.e) continue;
    const k = cellKey(t.x, t.z), c = by.get(k) || by.set(k, new Map()).get(k);
    (c.get(t.sp) || c.set(t.sp, []).get(t.sp)).push(t);
  }
  for (const [k, kinds] of by) {
    const [cx, cz] = k.split(',').map(Number), x = (cx + 0.5) * P.cell, z = (cz + 0.5) * P.cell;
    S.cells.set(k, true);
    for (const [n, list] of kinds) {
      const im = cardMesh340(of[n], list.map(() => [0, 0, 0, 0, 1]), 0, 0, 0, 'Phone362 Card');
      if (!im) continue;
      im.position.set(x, 0, z);
      list.forEach((t, i) => { m.fromArray(t.e); m.elements[12] -= x; m.elements[14] -= z; im.setMatrixAt(i, m); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
      im.matrixAutoUpdate = false; im.updateMatrix(); im.updateMatrixWorld(true);
      d.scene.add(im); S.cards++; S.trees += list.length;
    }
  }
}
function sets(scene) {
  const out = [];
  scene.traverse((o) => {
    if (!o.isInstancedMesh || !o.frustumCulled || o.p253cull || o.p253batch || o.count < 6 || o.isSkinnedMesh) return;
    if (o.instanceMatrix.usage !== THREE.StaticDrawUsage || /^(FarTree107|Phone362|Perf25)/.test(o.name)) return;
    if (!o.boundingSphere) o.computeBoundingSphere();
    const r = o.boundingSphere.radius;
    if (!fin(r) || r < P.split) return;
    const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3 * o.count;
    if (t < P.splitTris) return;
    if (cull253(o, { kind: 'phone' })) { S.culled++; out.push((o.name || '-') + ' ' + o.count + ' r' + Math.round(r) + ' ' + Math.round(t / 1000) + 'k'); }
  });
  return out;
}
const Single = Object.create(THREE.InstancedMesh.prototype, {
  boundingSphere: { get() { const g = this.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); return g.boundingSphere; }, set() {} },
  boundingBox: { get() { const g = this.geometry; if (g.boundingBox === null) g.computeBoundingBox(); return g.boundingBox; }, set() {} },
  computeBoundingSphere: { value() { if (this.geometry.boundingSphere === null) this.geometry.computeBoundingSphere(); } },
  computeBoundingBox: { value() { if (this.geometry.boundingBox === null) this.geometry.computeBoundingBox(); } },
  single362: { value: true },
});
function singles(scene, batched) {
  const sets = new Set(batched || []), plain = [], eye = () => new THREE.InstancedBufferAttribute(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), 16), all = eye();
  scene.traverse((o) => {
    for (const m of listOf(o.material)) if (m.transparent && !m.forceSinglePass) m.forceSinglePass = true;
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh) return;
    if (o.isInstancedMesh) { if (!o.instanceColor && !o.morphTexture) for (const m of listOf(o.material)) sets.add(m); return; }
    if (o.morphTargetInfluences || !o.geometry || !o.geometry.isBufferGeometry || Object.keys(o.geometry.morphAttributes).length) return;
    plain.push(o);
  });
  let n = 0;
  for (const o of plain) {
    const ms = listOf(o.material);
    if (!ms.length || !ms.every((m) => sets.has(m))) continue;
    o.isInstancedMesh = true; o.instanceMatrix = PLANT.test(ms[0].name || '') ? eye() : all; o.instanceColor = null; o.morphTexture = null; o.count = 1;
    Object.setPrototypeOf(o, Single);
    n++;
  }
  return n;
}
const G = { on: false, renderer: null, wait: [], late: [], busy: [], done: new WeakSet(), refused: new WeakSet(), asked: 0, ready: 0, bad: 0, held: 0, ms: 0, max: 0, n: 0, t: 0, all: null, sooner: 0, plain: 0, shed: null };
const bad362 = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('bad362') : null;
function kindOf(o, g) {
  const a = g.attributes;
  return (o.isInstancedMesh === true ? (o.instanceColor ? 2 : 1) : 0) + (o.isSkinnedMesh === true ? 4 : 0) + (a.tangent !== undefined ? 8 : 0) + (a.color !== undefined && a.color.itemSize === 4 ? 16 : 0)
    + (g.morphAttributes.position !== undefined ? 32 : 0) + (o.isMesh === true ? 0 : o.isPoints === true ? 64 : o.isSprite === true ? 128 : 192);
}
const empty = (o, m) => (o.isInstancedMesh === true && o.count === 0) || (m.transparent === true && m.opacity === 0 && m.isShaderMaterial !== true) || (m.colorWrite === false && m.depthWrite === false);
const BIG = /Ground|Sand\d|Floor|Skirt/i;
function ask(o, m, k, g, late, first = false, bare = false) {
  const L = m.p362 || (m.p362 = {});
  if (L[k] === 0 && !late) { sooner(m, k, o, g); return; }
  if (L[k] !== undefined) return;
  L[k] = late ? 0 : 1; G.asked++;
  if (m.transparent === true) m.forceSinglePass = true;
  const e = { o, m, k, g, ps: null, tx: null, first, bare };
  if (late) { if (BIG.test(m.name || '') && m.transparent !== true) G.late.unshift(e); else G.late.push(e); } else if (first) G.wait.unshift(e); else G.wait.push(e);
}
function sooner(m, k, o, g) {
  const i = G.late.findIndex((e) => e.m === m && e.k === k);
  m.p362[k] = 1;
  if (i >= 0) { const e = G.late.splice(i, 1)[0]; e.o = o; e.g = g; e.bare = false; G.wait.unshift(e); } else G.wait.unshift({ o, m, k, g, ps: null, tx: null });
  G.sooner++;
}
function plainOf(m) {
  if (m.p362plain !== undefined) return m.p362plain;
  let a = null;
  if (m.isMeshStandardMaterial || m.isMeshLambertMaterial) {
    a = new THREE.MeshLambertMaterial({ map: m.map || null, color: !m.map && P.tint[m.name] !== undefined ? P.tint[m.name] : m.color, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, depthWrite: m.depthWrite, vertexColors: m.vertexColors });
    a.name = 'Plain362'; a.forceSinglePass = true; a.p362plain = null;
  }
  return (m.p362plain = a);
}
function gate(scene, geometry, material, object) {
  if (scene === null) {
    if (object.isInstancedMesh === true && object.count === 0) return null;
    const t = material.map || material.alphaMap;
    if (t && G.shed !== null && G.shed.asleep(t)) { G.shed.wake(t); return null; }
    return material;
  }
  if (scene !== S.scene) return material;
  if (empty(object, material)) return null;
  if (!G.on) return material;
  const k = kindOf(object, geometry), L = material.p362, v = L === undefined ? undefined : L[k];
  if (v === 2) return material;
  if (v === 3) { const a = plainOf(material); return a === null ? null : gate(scene, geometry, a, object); }
  if (v === undefined || v === 0) ask(object, material, k, geometry, false);
  G.held++;
  if ((k & 35) === 0 && k < 64 && (material.map || P.tint[material.name] !== undefined) && material.transparent !== true && !(material.alphaTest > 0) && material !== material.p362plain) {
    const a = plainOf(material);
    if (a !== null) { const s = a.p362 === undefined ? undefined : a.p362[k]; if (s === 2) { G.plain++; return a; } if (s === undefined) ask(object, a, k, geometry, false, true); }
  }
  return null;
}
function askFor(o, m) {
  if (!G.on || !m || !o.geometry || empty(o, m)) return true;
  const k = kindOf(o, o.geometry), v = m.p362 === undefined ? undefined : m.p362[k];
  if (v === undefined || v === 0) ask(o, m, k, o.geometry, false);
  return v === 2 || v === 3;
}
function later(o, bare = false) { if (o.geometry && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) for (const m of listOf(o.material)) if (!empty(o, m)) ask(o, m, kindOf(o, o.geometry), o.geometry, true, false, bare === true); }
function laterAll(o, bare = false) { const b = bare || o.visible === false; later(o, b); for (let i = 0; i < o.children.length; i++) laterAll(o.children[i], b); }
function near(f) {
  const B = S.boxes;
  for (let i = 0; i < B.length; i++) { B[i].all = B[i].o.children; B[i].o.children = B[i].act; }
  try { return f(); } finally { for (let i = 0; i < B.length; i++) if (B[i].o.children === B[i].act) B[i].o.children = B[i].all; }
}
const one = { o: null, traverse(f) { f(this.o); }, traverseVisible() {} };
function send(e) {
  one.o = Object.create(e.o, { material: { value: e.m }, geometry: { value: e.g } });
  try { near(() => G.renderer.compile(one, S.camera, S.scene)); } catch (x) { console.warn('[phone362] ' + (e.m.name || e.m.type) + ': ' + (x && x.message)); e.bad = true; }
  one.o = null;
  const ps = G.renderer.properties.get(e.m).programs;
  e.ps = ps ? [...ps.values()] : [];
  G.busy.push(e);
}
function finish(e) {
  const gl = G.renderer.getContext();
  for (const p of e.ps) {
    if (!G.done.has(p)) {
      G.done.add(p);
      if (gl.getProgramParameter(p.program, gl.LINK_STATUS)) { p.getUniforms(); p.getAttributes(); } else { G.refused.add(p); p.getUniforms(); }
    }
    if (G.refused.has(p) || (bad362 && (e.m.name || '').includes(bad362))) e.bad = true;
  }
  if (e.bad) { G.bad++; console.warn('[phone362] drawn plainly: ' + (e.m.name || e.m.type)); }
  e.tx = [];
  if (e.bare) return;
  const U = G.renderer.properties.get(e.m).uniforms || e.m.uniforms || {};
  let own = true;
  const put = (t) => {
    if (!t || !t.isTexture || t.isRenderTargetTexture || !(t.version > 0) || e.tx.includes(t)) return;
    if (own) G.shed.note(t, e.m); else if (!G.shed.mine(t, e.m)) stays(t.source);
    if (G.shed.onGpu(t)) G.shed.shed(t); else if (G.shed.asleep(t)) { G.shed.wake(t); e.tx.push(t); } else if (t.image) e.tx.push(t);
  };
  textures363(e.m, put);
  own = false;
  for (const n in U) put(U[n] && U[n].value);
}
export function pump362(ms = P.prog.ms, most = P.prog.busy, looks = P.prog.looks) {
  if (!G.on) return 0;
  const t0 = performance.now(), past = () => performance.now() - t0 > ms, R = G.renderer;
  let n = 0;
  G.t++;
  if (G.t % 60 === 0) { G.shed.tick(t0); leave(t0); }
  for (let i = 0, k = 0; i < G.busy.length && k < looks && !past();) {
    const e = G.busy[i];
    if (e.tx === null) { k++; if (!e.ps.every((p) => G.done.has(p) || p.isReady())) { i++; continue; } finish(e); }
    let sleeps = false;
    while (e.tx.length && !past()) {
      const t = e.tx[e.tx.length - 1];
      if (G.shed.asleep(t)) { G.shed.wake(t); sleeps = true; break; }
      e.tx.pop();
      if (!G.shed.onGpu(t)) { try { R.initTexture(t); } catch {   } }
      G.shed.shed(t);
    }
    if (sleeps) { i++; continue; }
    if (e.tx.length) break;
    if (e.bare && !e.bad) delete e.m.p362[e.k]; else e.m.p362[e.k] = e.bad ? 3 : 2;
    G.ready++; n++;
    G.busy.splice(i, 1);
  }
  const atWork = () => { if (most > 1e6) return 0; const s = new Set(); for (const e of G.busy) if (e.tx === null) for (const p of e.ps) if (!G.done.has(p)) s.add(p); return s.size; };
  while (G.busy.length < Math.max(most * 8, 1) && ((G.wait.length > 0 && G.wait[0].first === true) || atWork() < most) && !past()) {
    let e = G.wait.shift();
    if (!e && G.late.length && G.t % P.prog.late === 0 && G.busy.length < 2) e = G.late.shift();
    if (!e) break;
    send(e);
  }
  const d = performance.now() - t0;
  G.ms += d; G.n++; if (d > G.max) G.max = d;
  return n;
}
export async function load362(d) {
  if (!P.on || !S.scene) return 0;
  G.on = true; LIVE362.ask = askFor;
  const c = S.camera.position, keep = c.clone(), seen = new Set();
  const take = (o) => {
    if (o.visible === false || seen.has(o)) return;
    seen.add(o);
    if (o.geometry && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) for (const m of listOf(o.material)) if (m.visible !== false && !empty(o, m)) askFor(o, m);
    for (let i = 0; i < o.children.length; i++) take(o.children[i]);
  };
  for (const p of d.at) { c.set(p[0], p[1], p[2]); frame362(d.fog, true); seen.clear(); near(() => take(S.scene)); }
  for (const r of d.soon || []) if (r) { const v = r.visible; r.visible = true; take(r); r.visible = v; }
  const wanted = new Set();
  for (const e of G.wait) textures363(e.m, (t) => wanted.add(t.source));
  const slept = G.shed.restAll(S.scene, (t) => wanted.has(t.source));
  const total = Math.max(1, G.wait.length), p0 = G.renderer.info.programs.length;
  let few = 0;
  while (G.wait.length || G.busy.length) {
    pump362(P.prog.loadMs, 1e9, 24);
    if (G.wait.length + G.busy.length > P.prog.last) few = 0; else if (few === 0) few = performance.now(); else if (performance.now() - few > P.prog.patience) break;
    d.step(1 - (G.wait.length * 1.2 + G.busy.length) / (total * 1.2));
    await d.frame();
  }
  const under = (o, bare) => { if (d.skip && d.skip.has(o)) return; const b = bare || o.visible === false; later(o, b); for (const q of o.children) under(q, b); };
  for (const r of d.first || []) if (r) under(r, false);
  for (const o of S.scene.children) if (o.visible === false && (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.count !== 0) later(o, true);
  G.open = true;
  console.info('[phone362] ' + total + ' kinds of things at the start, ' + (G.renderer.info.programs.length - p0) + ' programs; ' + G.late.length + ' hidden ones later; ' + slept + ' pictures kept packed' + (G.busy.length ? '; not waited for: ' + G.busy.map((e) => e.m.name || e.m.type).join(', ') : ''));
  c.copy(keep); frame362(d.fog, true);
  return total;
}
export function build362(d) {
  if (!P.on || S.scene) return null;
  S.scene = d.scene; S.camera = d.camera;
  try { if (d.trees && d.models) cards(d); } catch (e) { console.warn('[phone362] the far trees as cards not made: ' + (e && e.message)); }
  const split = sets(d.scene), ones = singles(d.scene, d.batched);
  G.renderer = d.renderer; G.shed = createShed363(d.renderer); LIVE362.gate = gate;
  console.info('[phone362] ' + S.trees + ' trees in ' + S.cards + ' card sets, ' + split.length + ' sets culled by piece, ' + ones + ' single pieces drawn as sets of one');
  if (typeof window !== 'undefined') window.__phone362 = { P, S, G, LIVE362, read: read362, walk: (on) => { P.walk = on !== false; } };
  return S;
}
export function ready362(o, now = false) { if (P.on && G.on && o) o.traverse((q) => { if (!now) later(q, true); else if (q.isMesh || q.isPoints || q.isLine || q.isSprite) for (const m of listOf(q.material)) askFor(q, m); }); }
export const wake362 = (o) => (P.on && G.shed ? G.shed.wakeAll(o) : null);
function measure(o) {
  let have = false, ok = true;
  const go = (q) => {
    if (!ok) return;
    if (q.isLight || q.isCamera || q.isAudio) { ok = false; return; }
    if (q.isSprite) { s1.center.setFromMatrixPosition(q.matrixWorld); s1.radius = Math.max(q.scale.x, q.scale.y); if (have) sp.union(s1); else { sp.copy(s1); have = true; } } else if (q.isMesh || q.isPoints || q.isLine) {
      if (q.p253cull || q.p253batch || (!q.frustumCulled && !q.isSkinnedMesh)) { ok = false; return; }
      const g = q.geometry;
      let b;
      if (q.isInstancedMesh) { if (!q.boundingSphere) q.computeBoundingSphere(); b = q.boundingSphere; } else if (g && g.attributes && g.attributes.position) { if (!g.boundingSphere) g.computeBoundingSphere(); b = g.boundingSphere; }
      if (b && fin(b.radius) && fin(b.center.x + b.center.y + b.center.z) && b.radius > 0) { s1.copy(b).applyMatrix4(q.matrixWorld); if (have) sp.union(s1); else { sp.copy(s1); have = true; } } else if (b && b.radius !== 0 && !(b.radius < 0)) { ok = false; return; }
    }
    if (q.isLOD) { const l = q.levels[0]; if (l) go(l.object); } else for (let i = 0; i < q.children.length; i++) go(q.children[i]);
  };
  go(o);
  if (!have) { sp.center.setFromMatrixPosition(o.matrixWorld); sp.radius = 0.5; }
  return ok && fin(sp.center.x + sp.center.y + sp.center.z + sp.radius);
}
function classify(o) {
  const e = { kind: LIVE, off: false, x: 0, y: 0, z: 0, r: 0 };
  if (o.name === 'Phone362 Card') e.kind = CARD;
  else if (o.name === 'FarTree107' && S.cells.has(cellKey(o.position.x, o.position.z))) e.kind = CELL;
  else if (P.always.test(o.name)) e.kind = NEVER;
  if (e.kind === CARD || e.kind === CELL) { e.x = o.position.x; e.z = o.position.z; }
  return e;
}
function look(o) {
  const e = o.p362 || (o.p362 = classify(o));
  if (e.kind === NEVER) { if (e.box !== true) stands(o, e); return; }
  if (e.kind === CARD || e.kind === CELL) {
    const h = P.cell / 2, d = Math.hypot(Math.max(0, Math.abs(e.x - S.x) - h), Math.max(0, Math.abs(e.z - S.z) - h));
    const far = d > P.cardD + (e.far ? -P.hyst : P.hyst);
    e.far = far; e.off = e.kind === CARD ? !far || d > LIVE362.end : far;
    nearBy(o, e, d, LIVE362.end);
    return;
  }
  if (e.kind === STILL && o.isMesh) { const b = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere; if (b && (b.center.x !== e.gx || b.center.z !== e.gz || b.radius !== e.gr)) e.kind = LIVE; }
  if (STILL381 && e.kind === STILL) { const m = o.matrix.elements; if (m[12] !== e.lx || m[13] !== e.ly || m[14] !== e.lz) e.kind = LIVE; }
  if (e.kind === LIVE && !(LOOK381 && e.seen === true && o.matrixAutoUpdate !== false && rest381(o, e, own381(o), now381))) {
    if (e.off) o.updateMatrixWorld(true);
    if (!measure(o)) {
      if (!P.stand.test(o.name) || !o.children.length) { e.kind = NEVER; e.off = false; stands(o, e); return; }
      sp.center.setFromMatrixPosition(o.matrixWorld); sp.radius = P.standR;
      if (sp.center.x === 0 && sp.center.z === 0) { e.off = false; return; }
    }
    e.x = sp.center.x; e.y = sp.center.y; e.z = sp.center.z; e.r = sp.radius;
    if (o.matrixAutoUpdate === false && e.seen) {
      e.kind = STILL;
      const b = !o.isMesh ? null : o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere;
      if (b) { e.gx = b.center.x; e.gz = b.center.z; e.gr = b.radius; }
      const m = o.matrix.elements; e.lx = m[12]; e.ly = m[13]; e.lz = m[14];
    }
    e.seen = true;
    if (LOOK381) snap381(o, e, own381(o), now381);
  }
  const d = Math.hypot(e.x - S.x, e.y - S.y, e.z - S.z) - e.r;
  const R = reach362(e.r, LIVE362.end);
  e.off = d > R + (e.off ? -P.hyst : P.hyst);
  nearBy(o, e, d, R);
  if (G.open === true && e.ask !== true && d < R + P.ahead) { e.ask = true; laterAll(o); }
}
function nearBy(o, e, d, R) {
  if (d < R + P.ahead + (e.held ? P.hold : 0)) hold(o, e); else if (e.held) { letGo(e, performance.now()); e.ask = false; }
}
const FREE = new Map();
const left = { shapes: 0 };
function things(o) {
  const L = new Set();
  o.traverse((q) => {
    const g = q.geometry;
    if (g && g.attributes) { L.add(g); for (const n in g.attributes) { const a = g.attributes[n]; L.add(a.isInterleavedBufferAttribute ? a.data : a); } if (g.index) L.add(g.index); }
    for (const m of listOf(q.material)) textures363(m, (t) => { if (!t.isRenderTargetTexture) L.add(t.source); });
  });
  return [...L];
}
function hold(o, e) { if (e.held) return; e.held = things(o); for (const x of e.held) x.u362 = (x.u362 || 0) + 1; }
function letGo(e, now) { if (!e.held) return; for (const x of e.held) if (--x.u362 === 0 && (x.isBufferGeometry === true || x.isSource === true)) FREE.set(x, now); e.held = null; }
function stands(o, e) {
  const now = performance.now();
  if (G.open === true && (e.at === undefined ? o.matrixAutoUpdate === false || !o.isMesh : e.at !== null && now - e.atT > 10000)) {
    e.at = null; e.atT = now;
    if (!P.forGood.test(o.name)) {
      let have = false, ok = true;
      o.updateMatrixWorld(true);
      o.traverse((q) => {
        if (!ok || !q.geometry || !q.geometry.attributes || !q.geometry.attributes.position) return;
        let b = null;
        if (q.isInstancedMesh) { if (q.count === 0) { if (q.instanceMatrix.usage !== THREE.StaticDrawUsage) ok = false; return; } if (q.boundingSphere === null) q.computeBoundingSphere(); b = q.boundingSphere; } else { if (q.geometry.boundingSphere === null) q.geometry.computeBoundingSphere(); b = q.geometry.boundingSphere; }
        if (!b || !fin(b.radius + b.center.x + b.center.y + b.center.z) || b.radius < 0) { ok = false; return; }
        s1.copy(b).applyMatrix4(q.matrixWorld); if (have) sp.union(s1); else { sp.copy(s1); have = true; }
      });
      if (ok && have && sp.radius < 160) e.at = { x: sp.center.x, y: sp.center.y, z: sp.center.z, r: sp.radius };
    }
  }
  if (!e.at) hold(o, e); else nearBy(o, e, Math.hypot(e.at.x - S.x, e.at.y - S.y, e.at.z - S.z) - e.at.r, LIVE362.end);
}
const stays = (x) => { if (x.s362 !== true) { x.s362 = true; x.u362 = (x.u362 || 0) + 1; } };
const unheld = (a) => !((a.isInterleavedBufferAttribute ? a.data : a).u362 > 0);
function leave(now, most = 40) {
  for (const [x, t] of FREE) {
    if (x.u362 > 0) { FREE.delete(x); continue; }
    if (now - t < P.leave * 1000 || most-- <= 0) break;
    FREE.delete(x);
    if (x.isSource === true) {
      const ms = G.shed.leave(x);
      if (ms) for (const m of ms) for (const k in m.p362) if (m.p362[k] === 2) delete m.p362[k];
    } else {
      let ok = !x.index || unheld(x.index);
      for (const n in x.attributes) if (!unheld(x.attributes[n])) { ok = false; break; }
      if (ok) { x.dispose(); left.shapes++; }
    }
  }
}
function boxesOf(scene) {
  const out = [{ o: scene, act: [], at: 0 }];
  for (const o of scene.children) {
    if (o.isMesh || o.isLOD || !o.children || o.children.length < P.group || !(P.groups.test(o.name) || (BOX381 !== null && BOX381.test(o.name)))) continue;
    o.p362 = { kind: NEVER, off: false, box: true };
    out.push({ o, act: [], at: 0 });
    for (const q of o.children) if (!q.isMesh && !q.isLOD && q.children.length >= P.group) { q.p362 = { kind: NEVER, off: false, box: true }; out.push({ o: q, act: [], at: 0 }); }
  }
  return out;
}
export function frame362(fogFar, all = false) {
  if (!S.scene || !P.walk) return;
  const t0 = performance.now(), c = S.camera.position;
  if (!S.boxes.length) S.boxes = boxesOf(S.scene);
  if (fin(fogFar)) LIVE362.end = Math.max(20, fogFar + P.past);
  if (!fin(c.x + c.y + c.z)) return;
  const jump = all || Math.hypot(c.x - S.x, c.z - S.z) > P.jump;
  S.x = c.x; S.y = c.y; S.z = c.z; S.walked = S.of = 0; now381++;
  for (const B of S.boxes) {
    const all = B.o.children, n = all.length, act = B.act;
    const k = jump ? n : Math.min(n, Math.max(P.look, Math.ceil(n / P.rounds)));
    for (let j = 0; j < k; j++) { if (++B.at >= n) B.at = 0; look(all[B.at]); }
    act.length = 0;
    for (let i = 0; i < n; i++) {
      const o = all[i], e = o.p362;
      if (e !== undefined && e.off) continue;
      if (o.visible === false) continue;
      if (o.isMesh && o.children.length === 0 && (o.p253batched === true || (o.isInstancedMesh && o.count === 0))) continue;
      act.push(o);
    }
    S.walked += act.length; S.of += n;
  }
  S.frames++; S.ms += performance.now() - t0;
  step380(S.scene);
}
export function walk362(f) {
  const acts = new Map(S.boxes.map((B) => [B.o, B.act]));
  const go = (o) => { f(o); const L = acts.get(o) || o.children; for (let i = 0; i < L.length; i++) go(L[i]); };
  if (S.boxes.length) go(S.scene); else if (S.scene) S.scene.traverse(f);
}
export function install362(renderer) {
  if (!P.on || !S.scene || renderer.render.phone362) return false;
  const raw = renderer.render;
  const near362 = function (scene, camera) {
    if (scene !== S.scene || !P.walk || !S.boxes.length || !S.frames) return raw.call(this, scene, camera);
    return near(() => raw.call(this, scene, camera));
  };
  near362.phone362 = true;
  renderer.render = near362;
  return true;
}
export function read362() {
  const r = { trees: S.trees, cards: S.cards, culled: S.culled, boxes: S.boxes.length, walked: S.walked, of: S.of, ms: S.frames ? +(S.ms / S.frames).toFixed(3) : 0, end: +LIVE362.end.toFixed(1),
    programs: { asked: G.asked, ready: G.ready, waiting: G.wait.length + G.busy.length, late: G.late.length, bad: G.bad, sooner: G.sooner, plain: G.plain, held: G.held, ms: G.n ? +(G.ms / G.n).toFixed(3) : 0, max: +G.max.toFixed(1) }, shed: G.shed ? G.shed.read() : null, left: { shapes: left.shapes, free: FREE.size } };
  S.ms = 0; S.frames = S.frames ? 1 : 0; G.ms = G.n = G.max = G.held = G.plain = 0;
  return r;
}
