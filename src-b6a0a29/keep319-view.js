import * as THREE from 'three';
import { KEEP319, ITEMS319, IDS319, REST319, rest319, clean319, look319 } from './keep319.js';
import { spots319 } from './keep319-spots.js';
import { OUT297 } from './land297-run.js';
import { desert283State } from './desert283-data.js';
export function createKeep319(d) {
  const T = KEEP319; if (!T.on) return null;
  const peek = () => (d.G.desert283 && d.G.desert283.kp) || [];
  const own = (id) => peek().includes(id);
  const group = new THREE.Group(); group.name = 'keep319'; d.scene.add(group);
  const find = (name) => { let r = null; d.scene.traverse((o) => { if (!r && o.name === name) r = o; }); return r; };
  function source(src) {
    const q = src === 'stones' ? d.part(d.assets, 'props', 'Stones') : src === 'sapling' ? d.part(d.assets, 'trees', 'Sapling') : find({ paddle: 'Paddle248', lantern: 'Lantern279', hook: 'Hook241' }[src]);
    if (!q) return null;
    const g = new THREE.Group(), inv = new THREE.Matrix4(); q.updateWorldMatrix(true, true); inv.copy(q.matrixWorld).invert();
    q.traverse((m) => { if (!m.isMesh) return; const c = new THREE.Mesh(m.geometry, m.material); c.castShadow = true; c.receiveShadow = true; if (m.customDepthMaterial) c.customDepthMaterial = m.customDepthMaterial; c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(inv, m.matrixWorld); g.add(c); });
    return g.children.length ? g : null;
  }
  const list = [];
  for (const it of ITEMS319) {
    let a = null; try { a = source(it.src); } catch { a = null; }
    if (!a) { d.log?.('keep319: no mesh for ' + it.src); continue; }
    const mk = () => { const r = new THREE.Group(); r.add(a.clone()); r.visible = false; group.add(r); return r; };
    const p = { it, out: mk(), home: mk(), x: NaN, z: NaN, y: 0, name: '' };
    p.out.name = 'keep319 ' + it.id; p.home.name = 'keep319 home ' + it.id;
    for (const [g, q] of [[p.out, it.out], [p.home, it.home]]) { g.rotation.set(...q.rot); g.scale.setScalar(q.k); }
    const hx = T.stump[0] + it.home.at[0], hz = T.stump[1] + it.home.at[1], y = d.heightAt(hx, hz);
    p.home.position.set(hx, (Number.isFinite(y) ? y : 0) + it.home.y, hz);
    list.push(p);
  }
  let P0 = null, C0 = null;
  function land() {
    const O = d.play(), P = O && O.plan, C = d.cloths ? d.cloths() : null; if (P === P0 && C === C0) return; P0 = P; C0 = C;
    const at = P ? spots319(P, C || []) : [];
    for (const p of list) { const s = at.find((q) => q.id === p.it.id); p.x = s ? s.x : NaN; p.z = s ? s.z : NaN; p.y = s ? s.y : 0; p.name = s ? s.name : ''; if (s) p.out.position.set(s.x, s.y + p.it.out.y, s.z); }
    show(d.hunter());
  }
  function show(H) {
    const x = H ? H.pos.x : 0, z = H ? H.pos.z : 0, camp = Math.hypot(x - T.stump[0], z - T.stump[1]) < T.showR;
    for (const p of list) { const o = own(p.it.id); p.home.visible = o && camp; p.out.visible = !o && Number.isFinite(p.x) && (p.x - x) ** 2 + (p.z - z) ** 2 < T.showR * T.showR; }
    REST319.k = rest319(peek());
  }
  const cand = { x: 0, z: 0, prompt: '', name: '', use: '', ref: null };
  function fCand() {
    const H = d.hunter(), D = d.dialogue(); if (!H || H.state !== 'move' || (D && D.isOpen)) return null;
    const x = H.pos.x, z = H.pos.z;
    if (x > OUT297.x0) {
      for (const p of list) if (!own(p.it.id) && Math.hypot(p.x - x, p.z - z) < T.reach && Math.abs(H.pos.y - p.y) < T.rise) { cand.x = p.x; cand.z = p.z; cand.prompt = '<kbd>F</kbd> 持ち帰る'; cand.name = p.it.name; cand.use = '持ち帰る'; cand.ref = p; return cand; }
      return null;
    }
    if (Math.hypot(T.stump[0] - x, T.stump[1] - z) < T.campR) { cand.x = T.stump[0]; cand.z = T.stump[1]; cand.prompt = peek().length ? '<kbd>F</kbd> 旅の品を眺める' : '<kbd>F</kbd> 切り株を調べる'; cand.name = '旅の品'; cand.use = '旅の品'; cand.ref = 'home'; return cand; }
    return null;
  }
  const W = { id: 'keep319', name: '旅の品', x: T.stump[0], z: T.stump[1], root: { position: { x: T.stump[0], y: 0, z: T.stump[1] } }, def: { sit: true }, talked: 0 };
  let turn = 0;
  function interact() {
    const c = fCand(); if (!c) return false;
    if (c.ref === 'home') {
      const D = d.dialogue(), y = d.heightAt(W.x, W.z); W.root.position.y = Number.isFinite(y) ? y : 0;
      return !!(D && D.open(W, look319(peek(), turn++), {}));
    }
    const p = c.ref, S = d.G.desert283 || (d.G.desert283 = desert283State(null));
    S.kp = clean319([...(S.kp || []), p.it.id]); show(d.hunter());
    d.sfx?.pickup?.(); d.sfx?.rareGlint?.(); d.save('keep319 ' + p.it.id);
    d.toast(`旅の品　${p.it.name}　${S.kp.length} / ${IDS319.length}`, p.it.take + '拠点の切り株に飾られる。', 6400);
    if (S.kp.length === IDS319.length) d.banner?.('五つの旅の品', '拠点の切り株に、外域の五つの目印がそろった', 4.5);
    d.log?.(`keep319 ${p.it.id} (${S.kp.length}), breath x ${REST319.k.toFixed(2)}`);
    return true;
  }
  const mk = d.kit && d.kit.marker ? d.kit.marker('旅の品') : null;
  let t = 1;
  function update(dt) {
    const H = d.hunter(); if (!H || !(dt >= 0)) return;
    t += dt; if (t >= 0.5) { t = 0; land(); show(H); }
    if (!mk) return;
    let best = null, bd = 46 * 46;
    if (H.pos.x > OUT297.x0 && !d.quiet()) for (const p of list) { if (own(p.it.id) || !Number.isFinite(p.x)) continue; const q = (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2; if (q < bd) { bd = q; best = p; } }
    mk(best, 46, 1.2);
  }
  land(); show(d.hunter());
  const api = { T, list, fCand, interact, update, info: () => ({ kp: peek().slice(), k: REST319.k, near: (fCand() || {}).prompt || '', at: list.map((p) => [p.it.id, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), p.out.visible, p.home.visible]) }) };
  if (typeof window !== 'undefined') window.__keep319 = api;
  return api;
}
