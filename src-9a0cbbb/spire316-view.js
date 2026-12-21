import * as THREE from 'three';
import { SPIRE316, TIES316, IDS316, RUN316, FEET316, clean316, all316, next316, dir316, talk316 } from './spire316.js';
import { DESERT291, mesaU291 } from './desert291.js';
import { desert283State } from './desert283-data.js';
export function dressSpire316({ rock, d281 }) {
  if (!SPIRE316.on || !rock) return 0;
  let sd = 31601, n = 0; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (const m of DESERT291.mesa.list) {
    if (!m.r316) continue;
    for (let k = 0; k < 4; k++) {
      const a = r() * 6.283, c = Math.cos(a), s = Math.sin(a), out = 1.6 + r() * 3.4, sc = 0.7 + r() * r() * 1.7, yaw = r() * 6.283; let d = 1;
      for (let q = 0; q < 60 && mesaU291(m, m.x + c * d, m.z + s * d) < 0; q++) d += 0.5;
      const x = m.x + c * (d + out), z = m.z + s * (d + out);
      if (Math.abs(z - 20) < 6 || DESERT291.mesa.list.some((o) => o.r316 && mesaU291(o, x, z) < 1.2)) continue;
      try { const root = rock(x, z, yaw, sc); if (root) { root.position.y -= 0.24 * sc; d281?.roots?.push(root); n++; } } catch {   }
    }
  }
  return n;
}
const T = { useR: 2.2, reachY: 1.7, showR: 236, swayR: 70, markR: 190, tall: 1.6 };
export function createSpire316(d) {
  if (!SPIRE316.on) return null;
  const peek = () => (d.G.desert283 && d.G.desert283.sp) || null;
  const S = () => { const D = d.G.desert283 || (d.G.desert283 = desert283State(null)); return D.sp || (D.sp = { f: [], told: 0, said: 0 }); };
  const ground = (x, z) => { const y = d.heightAt(x, z); return Number.isFinite(y) ? y : 0; };
  function level(x0, z0) {
    let b = [x0, z0], bv = Infinity;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = x0 + i * 0.4, z = z0 + j * 0.4; let lo = Infinity, hi = -Infinity;
      for (let k = 0; k < 8; k++) for (const q of [0.5, 1.1]) { const y = ground(x + q * Math.cos(k * 0.785), z + q * Math.sin(k * 0.785)); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const v = hi - lo + Math.hypot(i, j) * 0.02 - hi * 0.03; if (v < bv) { bv = v; b = [x, z]; }
    }
    return b;
  }
  const list = TIES316.map((t) => { const [x, z] = level(t.at[0], t.at[1]); const p = d.kit.build({ id: t.id, title: t.name, parts: [], cloth: [0, 0] }, x, z, { ground, k: T.tall, yaw: 0, pre: 'spire316:' }); p.t = t; return p; });
  const st = { t: 0, vis: 1 }, cand = { x: 0, z: 0, prompt: '', name: '', use: '朱の布', ref: null };
  const tied = (p) => { const c = peek(); return !!c && c.f.includes(p.id); };
  const set = (p) => { const on = tied(p); p.a.parent.scale.setScalar(T.tall * (on ? 1.25 : 1)); p.a.parent.position.y = (on ? 1.95 : 1.5) * T.tall - 0.14; };
  function fCand() {
    const H = d.hunter(), D = d.dialogue(); if (!H || H.state !== 'move' || (D && D.isOpen)) return null;
    for (const p of list) if (Math.hypot(p.x - H.pos.x, p.z - H.pos.z) < T.useR && Math.abs(H.pos.y - p.y) < T.reachY) { const on = tied(p); cand.x = p.x; cand.z = p.z; cand.prompt = on ? '<kbd>F</kbd> 見渡す' : '<kbd>F</kbd> 朱の布を結び直す'; cand.name = p.t.name; cand.ref = p; return cand; }
    return null;
  }
  const wayOf = (p) => { const q = next316(peek(), p.x, p.z); return q ? `${dir316(q.at[0] - p.x, q.at[1] - p.z)}へ ${Math.round(Math.hypot(q.at[0] - p.x, q.at[1] - p.z) / 10) * 10}m　${q.way}` : '朱の布は、西の尾根まで続いている'; };
  function interact() {
    const c0 = fCand(); if (!c0) return false;
    const p = c0.ref, n = d.reveal?.(p.x, p.z, p.t.see) || 0;
    if (tied(p)) { d.sfx?.lookoutWind245?.(0.7); d.toast(p.t.name + 'から見渡した', wayOf(p), 5200); if (n) d.mapTouch?.(); return true; }
    const c = S(), got = []; c.f.push(p.id); set(p);
    for (const [id, k] of Object.entries(p.t.items)) { let m = 0; if (d.ITEMS[id]) for (let i = 0; i < k; i++) if (d.take(id, p.x, p.y + 0.3, p.z)) m++; if (m) got.push(d.ITEMS[id].short + '×' + m); }
    d.sfx?.pickup?.(); d.sfx?.lookoutWind245?.(0.7); d.save('spire316 ' + p.id); d.mapTouch?.(); d.log?.(`spire316 tied ${p.id} (${c.f.length}), map +${n}`);
    d.toast(`朱の布　${c.f.length} / ${IDS316.length}${got.length ? '　' + got.join('　') : ''}`, '見える限りを地図に描いた。' + wayOf(p), 6200);
    if (all316(c)) { d.sfx?.rareGlint?.(); d.banner?.('砂渡りの足', '砂の上を走っても、疲れにくくなった', 4.5); }
    return true;
  }
  const mk = d.kit.marker('朱の布');
  function update(dt) {
    const H = d.hunter(); if (!H || !(dt >= 0) || dt > 1) return;
    st.t += dt; st.vis += dt; const c = peek();
    FEET316.k = all316(c) && H.pos.x > 112 && H.pos.x < 704 ? RUN316 : 1;
    if (st.vis > 0.5) { st.vis = 0; const q = d.camera.position; for (const p of list) { p.g.visible = (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < T.showR * T.showR; set(p); } }
    for (const p of list) if (p.g.visible && (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2 < T.swayR * T.swayR) d.kit.sway(p, st.t, tied(p) ? 1.3 : 0.35);
    const q = c && !d.quiet() && H.pos.x > 200 ? next316(c, H.pos.x, H.pos.z) : null;
    mk(q ? list.find((l) => l.id === q.id) : null, T.markR, 3.4);
  }
  function talk(kind) { const r = talk316(peek(), kind); return r ? { lines: r.lines, done() { const c = S(); c.told = 1; if (r.end) c.said = 1; d.save('spire316 told'); d.mapTouch?.(); } } : null; }
  const api = {
    T, list, fCand, interact, update, talk, clean316,
    mapMarks() { const c = peek(); return c ? list.map((p) => (tied(p) ? { id: 'spire:' + p.id, seal: '朱', tag: '朱の布', name: p.t.name, sub: '砂渡りの道しるべ', text: '朱い布を結び直した岩の頂。' + p.t.way + '。', x: p.x, z: p.z } : { id: 'spire:' + p.id, seal: '？', tag: '朱の布', name: p.t.name, sub: '登って布を結び直す', text: p.t.way + '。', x: p.x, z: p.z })) : []; },
    info: () => ({ sp: peek(), k: FEET316.k, near: (fCand() || {}).prompt || '', vis: list.filter((p) => p.g.visible).map((p) => p.id), at: list.map((p) => [p.id, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]) }),
  };
  if (typeof window !== 'undefined') window.__spire316 = api;
  return api;
}
