import * as THREE from 'three';
import { OUT297, outerH297, outerWater297 } from './land297-run.js';
import { bodies298, clearOf298, flood298, tilt298, dir298 } from './outer298.js';
import { WALK307 } from './armor229-data.js';
import { desert283State } from './desert283-data.js';
import { TRAIL307, chain307, on307, next307, all307, way307, talk307 } from './trail307-data.js';
export function spot307(P, s, cache) {
  const L = P.land, bodies = bodies298(L, s.x, s.z, 24, cache), off = [];
  for (const r of P.rests) off.push([r.at[0], r.at[1], 5]); if (P.forge) { off.push([...P.forge.at, 4.5]); off.push([...P.forge.forge, 4]); }
  for (const f of P.finds) off.push([f.x, f.z, 4.5]); for (const v of P.vantages) off.push([v.x, v.z, 5.8]);
  const want = { boathouse: 6.5, tree: 4.5, shrine: 4, cairn: 3 }[s.land] || 2.5;
  for (const R of [14, 22]) {
    const at = flood298(L, s.x, s.z, R, bodies).at;
    for (const [pad, tol, clr, k] of [[1.3, 0.55, 1.5, 1], [1.1, 0.85, 1.2, 1], [0.8, 1.0, 0.8, 0.75], [0.5, 1.1, 0.6, 0.5]]) {
      let b = null, bc = Infinity;
      for (const q of at) {
        const c = Math.abs(q[4] - want) + (s.land ? Math.max(0, s.y - q[2]) * 0.8 : 0);
        if (c >= bc || q[3] > 0 || q[2] < OUT297.sea + 0.4 || tilt298(q[0], q[1], pad) > tol || !clearOf298(bodies, q[0], q[1], clr)) continue;
        if (outerWater297(q[0], q[1]).depth > 0 || off.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < o[2] * k)) continue;
        bc = c; b = q;
      }
      if (b) return { x: b[0], z: b[1], y: b[2] };
    }
  }
  return null;
}
export function createTrail307(d) {
  const T = TRAIL307; if (!T.on) return null;
  let P = null, chain = [], list = [], rec = on307(null, ''), v0 = 0;
  const far = { x: 1e7, z: 3e7, r: 0.01, low: true, trail307: true }, mine = [];
  const st = { t: 0, vis: 1, mk: d.kit.marker('藍の布') }, cand = { x: 0, z: 0, prompt: '', name: '', use: '調べる', ref: null };
  const S = () => d.G.desert283 || (d.G.desert283 = desert283State(null));
  const keep = () => { if (!OUT297.fixed) S().tr = rec; };
  const walk = () => { WALK307.st = rec.end ? T.st : 1; if (home) home.g.visible = !!rec.end; };
  let home = null;
  function drop() { for (const p of list) d.scene.remove(p.g); list = []; for (const c of mine) { const i = d.colliders.indexOf(c); if (i >= 0) d.colliders.splice(i, 1); } mine.length = 0; }
  function sync() {
    const O = d.play(), p = O ? O.plan : null;
    rec = on307(S().tr, p ? p.key : '');
    if (p !== P) {
      drop(); P = p; chain = P ? chain307(P.spots) : [];
      const cache = new Map(), ok = [];
      for (const s of chain) {
        const q = spot307(P, s, cache); if (!q) { d.log?.('trail307 no ground at ' + s.id); continue; }
        const yaw = s.ch.east ? Math.atan2(d.camp[0] - q.x, d.camp[1] - q.z) : (q.x * 1.7 + q.z * 0.9) % 6.283;
        const it = d.kit.build({ id: s.id, title: s.ch.title, parts: s.ch.parts, cloth: s.ch.cloth }, q.x, q.z, { ground: outerH297, k: T.tall, yaw, pre: 'trail307:', cols: mine });
        it.stop = s; s.sx = q.x; s.sz = q.z; list.push(it); ok.push(s);
      }
      chain = ok; far.x = 1e7 + (++v0) * 7; mine.push(far); for (const c of mine) d.colliders.push(c); if (v0 & 1) { const e = { ...far, z: 4e7 }; mine.push(e); d.colliders.push(e); }
      d.log?.('trail307: ' + chain.map((s) => s.id + ' ' + s.name).join(' > '));
    }
    if (!home && d.heightAt) { home = d.kit.build({ id: 'home', title: '', parts: [], cloth: [0, 0] }, d.home[0], d.home[1], { ground: d.heightAt, k: 1, yaw: 0, pre: 'trail307:' }); home.g.visible = false; }
    walk(); touch();
  }
  const touch = () => { d.paper?.()?.changed(); d.mapTouch?.(); };
  const found = (p) => rec.f.includes(p.id);
  const next = () => next307(chain, rec);
  function fCand() {
    const H = d.hunter(), D = d.dialogue(); if (!H || !(H.pos.x > OUT297.x0) || H.state !== 'move' || (D && D.isOpen)) return null;
    for (const p of list) if (Math.hypot(p.x - H.pos.x, p.z - H.pos.z) < 2.4 && Math.abs(H.pos.y - p.y) < 1.8) {
      const f = found(p); cand.x = p.x; cand.z = p.z; cand.prompt = f ? '<kbd>F</kbd> 読み返す' : '<kbd>F</kbd> 藍の布を調べる'; cand.name = f ? p.def.title : ''; cand.ref = p; return cand;
    }
    return null;
  }
  function read(p) {
    const first = !found(p), got = [], s = p.stop;
    if (first) {
      rec.f.push(p.id); keep();
      for (const [id, n] of Object.entries(s.ch.items)) { let k = 0; if (d.ITEMS[id]) for (let i = 0; i < n; i++) if (d.take(id, p.x, p.y + 0.3, p.z)) k++; if (k) got.push(d.ITEMS[id].short + '×' + k); }
      d.sfx?.pickup?.(); d.save('trail307 ' + p.id); touch(); d.log?.('trail307 found ' + p.id + ' (' + rec.f.length + ')');
    }
    const after = () => { if (!first) return; const q = next();
      d.toast(`兄の足あと　${rec.f.length} / ${chain.length}${got.length ? '　' + got.join('　') : ''}`, q ? '次の布　' + way307(q, p.x, p.z, dir298) : all307(chain, rec) ? '足あとはここで終わっている。拠点の伊佐に知らせよう' : '', 6000); };
    const D = d.dialogue(), lines = [s.at, s.ch.line];
    if (D) D.open(p.who, lines, { onClose: after }); else { d.banner?.(p.def.title, lines.join(''), 5); after(); }
    return true;
  }
  function interact() { const c = fCand(); return c ? read(c.ref) : false; }
  function update(dt) {
    const H = d.hunter(); if (!H || !(dt >= 0) || dt > 1) return;
    st.t += dt; st.vis += dt;
    if (home && home.g.visible) d.kit.sway(home, st.t, 0.5);
    if (!(H.pos.x > OUT297.x0 - T.showR)) { st.mk(null); return; }
    const D = d.dialogue(), w = D && D.isOpen ? D.who : null;
    if (w && typeof w.id === 'string' && w.id.startsWith('trail307:') && Math.hypot(H.pos.x - w.x, H.pos.z - w.z) > 5.5) D.close();
    if (st.vis > 0.5) { st.vis = 0; const c = d.camera.position; for (const p of list) p.g.visible = (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < T.showR * T.showR; }
    for (const p of list) if (p.g.visible && (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2 < T.swayR * T.swayR) d.kit.sway(p, st.t, 1);
    const q = d.quiet() ? null : next(); st.mk(q ? list.find((l) => l.id === q.id) : null, T.markR, 2.3 * T.tall);
  }
  function talk(kind) {
    const r = talk307(chain, rec, d.skin(), kind); if (!r) return null;
    return { lines: r.lines, only: !!r.only, done() {
      rec.told = 1; rec.said = rec.f.length; if (r.end) { rec.end = 1; d.sfx?.rareGlint?.(); d.banner?.('兄の歩き方を教わった', '走る・泳ぐ・転がる時の息の減りが、三割少なくなる', 4.5); }
      keep(); walk(); d.save('trail307 told ' + rec.said); touch();
    } };
  }
  const ob = { text: '', target: new THREE.Vector3(), label: '藍の布' };
  function objective() {
    const H = d.hunter(), done = !rec.end && all307(chain, rec), q = done ? null : next(), sm = (t) => `<br><small style="letter-spacing:0">${t}</small>`;
    if (!H || (!q && !done)) return null;
    if (done) { ob.text = '拠点の伊佐に知らせる' + sm('兄の足あとは、すべて読んだ'); ob.target = null; return ob; }
    if (!ob.target) ob.target = ob.v || new THREE.Vector3(); ob.v = ob.target;
    const p = list.find((l) => l.id === q.id); ob.text = `兄の足あとをたどる　${rec.f.length} / ${chain.length}` + sm(way307(q, H.pos.x, H.pos.z, dir298)); ob.target.set(p.x, p.y + 1, p.z);
    return ob;
  }
  const api = {
    T, sync, fCand, interact, update, talk, objective, get chain() { return chain; }, get rec() { return rec; }, list: () => list,
    paperMarks() {
      const out = list.filter(found).map((p) => ({ id: 'trail:' + p.id, seal: '藍', name: p.def.title, tag: '藍の布', x: p.x, z: p.z, text: p.stop.ch.line, seen: true })), q = next();
      if (q) { const p = list.find((l) => l.id === q.id); out.push({ id: 'trail:next', seal: '？', name: '兄の足あと', tag: 'つぎ', x: p.x, z: p.z, text: `${q.name}のあたりに、藍の布が立っているはずだ。${q.isle ? '舟出の浜から舟で渡る。' : ''}`, seen: false }); }
      return out;
    },
    mapMarks() { const q = next(), H = d.hunter(); return q && H && !(H.pos.x > OUT297.x0) ? [{ id: 'trail:gate', seal: '？', tag: '藍の布', name: '兄の足あと', sub: `${rec.f.length} / ${chain.length}`, text: '砂漠の西の尾根を越えた先、外域へ続いている。', x: 704, z: 20 }] : []; },
    info: () => ({ key: P ? P.key : '', rec: { ...rec, f: rec.f.slice() }, next: (next() || {}).id || '', near: (fCand() || {}).prompt || '', chain: chain.map((s) => [s.id, s.land, s.name, +s.sx.toFixed(1), +s.sz.toFixed(1), s.ch.key]), st: WALK307.st }),
  };
  if (typeof window !== 'undefined') window.__trail307 = api;
  return api;
}
