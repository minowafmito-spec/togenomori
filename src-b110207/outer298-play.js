import * as THREE from 'three';
import { OUT297, outerH297 } from './land297-run.js';
import { OUTER298, plan298, syncPlaces298, isOuterId298, state298, read298, write298, clean298, fogOpen298, fogCount298, nearest298, lookLine298, findItem298, landKey298, ROPE298, FOG298 } from './outer298.js';
import { FIELD218_PLACES } from './field218-data.js';
const TEXT = {
  look: '<kbd>F</kbd> 見渡す', take: '<kbd>F</kbd> 拾う',
  land: ['外域', '砂漠の尾根を越えた先。海まで、誰の地図にもない土地が続く'],
  looked: '見渡した', lookNone: 'このあたりは、もう歩き尽くした',
  mark: 'なにか落ちている',
};
export function createPlay298(d) {
  const T = OUTER298;
  let P = null, st = state298(''), saved = null;
  const zones = [], props = new Map(), group = new THREE.Group();
  group.name = 'outer298'; d.scene.add(group);
  const tm = { t: 0, vis: 0, hx: NaN, hz: NaN, rested: false, say: null };
  const cand = { kind: '', x: NaN, z: NaN, prompt: '', name: '', use: '', ref: null };
  const v = new THREE.Vector3(), box = new THREE.Box3();
  let el = null, span = null, shown = false, dist = -1;
  const n = { visits: 0, looks: 0, finds: 0, herds: 0 };
  const has = (id) => !!d.ITEMS[id] && (id !== 'ore' || !!d.oreMesh());
  function dropHerds() {
    const C = d.critters();
    for (const z of zones) {
      if (z.pk) { for (const m of z.pk.members) m.gone = true; if (C) { const i = C.packs.indexOf(z.pk); if (i >= 0) C.packs.splice(i, 1); } }
      if (C) { const i = C.zones.indexOf(z); if (i >= 0) C.zones.splice(i, 1); }
    }
    zones.length = 0;
  }
  function makeHerds() {
    const C = d.critters();
    if (!C || !P) return;
    const n0 = C.zones.length;
    C.loadZones(P.zones);
    for (let i = n0; i < C.zones.length; i++) { C.zones[i].outer298 = true; zones.push(C.zones[i]); }
    n.herds = zones.length;
  }
  function dropFinds() {
    for (const p of props.values()) { group.remove(p.o); for (const m of p.mats) m.dispose(); }
    props.clear();
  }
  function makeFinds() {
    if (!P) return;
    for (const f of P.finds) {
      if (st.took.includes(f.id)) continue;
      const id = findItem298(f.biome, has), I = d.ITEMS[id];
      if (!I) continue;
      let o = null;
      const mats = [];
      try { o = id === 'ore' ? d.oreMesh() : d.part('drops', I.model); } catch { o = null; }
      if (!o) continue;
      o.scale.setScalar((I.model === 'Spine' ? 1 : 1.5) * (I.scale || 1));
      if (I.tint) o.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color?.set(I.tint); mats.push(m.material); } });
      const y = outerH297(f.x, f.z) + (f.wet > 0.12 ? f.wet - 0.06 : 0.02);
      o.position.set(f.x, y, f.z); o.rotation.y = (f.x * 7.3 + f.z * 3.1) % 6.283;
      o.updateMatrixWorld(true); box.setFromObject(o);
      if (Number.isFinite(box.min.y)) o.position.y += y - 0.04 - box.min.y;
      o.visible = false;
      group.add(o);
      props.set(f.id, { o, mats, f, item: id, y });
    }
  }
  function sync() {
    const p = plan298();
    const same = !!p && P === p;
    if (syncPlaces298(FIELD218_PLACES)) { const F = d.field(); if (F && F.resync298) F.resync298(); }
    if (same) return false;
    dropHerds(); dropFinds();
    P = p;
    st = P ? read298(saved, P.key) : state298('');
    ROPE298.list = P ? P.ropes : null;
    makeFinds(); makeHerds();
    tm.hx = NaN;
    const M = d.map && d.map();
    if (M) M.changed();
    d.log?.(P ? `outer298: ${P.key} rests ${P.rests.length} forge ${P.forge ? 1 : 0} finds ${P.finds.length} herds ${P.zones.length} lookouts ${P.vantages.length} ropes ${P.ropes.length} (${Math.round(P.ms)} ms)` : 'outer298: no land');
    return true;
  }
  function load(o) {
    saved = clean298(o);
    st = P ? read298(saved, P.key) : state298('');
    dropFinds(); makeFinds();
    const M = d.map && d.map();
    if (M) M.changed();
  }
  function record() { if (!OUT297.fixed && P) d.G.outer298 = write298(st); }
  function fCand() {
    const H = d.hunter();
    if (!P || !H || !(H.pos.x > OUT297.x0) || H.state !== 'move' || (H.v238 && H.v238.air)) return null;
    const x = H.pos.x, z = H.pos.z;
    for (const p of props.values()) {
      const f = p.f;
      if (Math.hypot(f.x - x, f.z - z) > T.find.r || Math.abs(H.pos.y - p.y) > 2.6) continue;
      cand.kind = 'find'; cand.x = f.x; cand.z = f.z; cand.prompt = TEXT.take; cand.name = d.ITEMS[p.item].short; cand.use = '拾う'; cand.ref = p;
      return cand;
    }
    for (const w of P.vantages) {
      if (Math.hypot(w.x - x, w.z - z) > T.look.r || Math.abs(H.pos.y - w.y) > 2.5) continue;
      cand.kind = 'look'; cand.x = w.x; cand.z = w.z; cand.prompt = TEXT.look; cand.name = w.name; cand.use = '見渡す'; cand.ref = w;
      return cand;
    }
    return null;
  }
  function takeFind(p) {
    if (!p || st.took.includes(p.f.id)) return false;
    st.took.push(p.f.id); record();
    let k = 0;
    for (let i = 0; i < p.f.n; i++) if (d.take(p.item, p.f.x, p.y + 0.1, p.f.z)) k++;
    if (!k) { st.took.pop(); record(); return false; }
    group.remove(p.o); for (const m of p.mats) m.dispose();
    props.delete(p.f.id);
    n.finds++;
    d.toast(d.ITEMS[p.item].name + (k > 1 ? ` ×${k}` : ''), `${p.f.name}のそばで見つけた`, 3400);
    d.sfx?.scrape180?.(0.1);
    d.save('outer298 find ' + p.f.id);
    const M = d.map && d.map();
    if (M) M.changed();
    d.log?.('outer298 find: ' + p.f.id + ' ' + p.item);
    return true;
  }
  function look(w) {
    const list = nearest298(P, st, w.x, w.z);
    n.looks++;
    if (!list.length) { d.toast(TEXT.looked, TEXT.lookNone, 3000); return true; }
    for (const q of list) if (!st.mark.includes(q.spot.id)) st.mark.push(q.spot.id);
    record();
    d.toast(TEXT.looked, lookLine298(list), 6200);
    d.sfx?.lookoutWind245?.(0.7);
    d.save('outer298 look ' + w.id);
    const M = d.map && d.map();
    if (M) M.changed();
    d.log?.('outer298 look ' + w.id + ': ' + list.map((q) => q.spot.id + ' ' + q.dir).join(', '));
    return true;
  }
  function interact() {
    const c = fCand();
    return c ? (c.kind === 'find' ? takeFind(c.ref) : look(c.ref)) : false;
  }
  function watch(H) {
    const x = H.pos.x, z = H.pos.z;
    const F = d.field(), busy = !!(F && F.busy);
    if (tm.rested && !busy && isOuterId298(d.G.f218.rest)) refill();
    tm.rested = busy;
    if (!(x > OUT297.x0)) return;
    if (!(Math.hypot(x - tm.hx, z - tm.hz) < 3)) {
      tm.hx = x; tm.hz = z;
      if (fogOpen298(st.fog, x, z)) { record(); const M = d.map && d.map(); if (M) M.changed(); }
    }
    if (d.quiet()) return;
    if (!st.seen.includes('P0')) { st.seen.push('P0'); record(); d.banner(TEXT.land[0], TEXT.land[1], 3); d.save('outer298 land'); return; }
    for (const s of P.spots) {
      if (Math.abs(s.x - x) > T.visit.r || Math.abs(s.z - z) > T.visit.r || st.seen.includes(s.id)) continue;
      if (Math.hypot(s.x - x, s.z - z) > T.visit.r || Math.abs(H.pos.y - s.y) > T.visit.up) continue;
      st.seen.push(s.id); record(); n.visits++;
      if (s.kind !== 'rest') d.banner(s.name, s.text, 2.6);
      d.save('outer298 visit ' + s.id);
      const M = d.map && d.map();
      if (M) M.changed();
      d.log?.('outer298 visit ' + s.id + ' ' + s.name);
      break;
    }
  }
  function refill() {
    for (const z of zones) {
      z.lost = 0;
      if (!z.sleep && z.made && z.pk && z.pk.members.every((m) => m.gone || !m.alive)) { const C = d.critters(), i = C ? C.packs.indexOf(z.pk) : -1; if (i >= 0) C.packs.splice(i, 1); z.pk = null; z.made = false; }
    }
  }
  function mark(H) {
    let best = null, bd = 34 * 34;
    if (H && H.pos.x > OUT297.x0 && !d.quiet()) for (const p of props.values()) { const q = (p.f.x - H.pos.x) ** 2 + (p.f.z - H.pos.z) ** 2; if (q < bd) { bd = q; best = p; } }
    const m = best ? Math.round(Math.sqrt(bd)) : 0;
    if (!best || m < 3) { if (shown) { shown = false; el.style.display = 'none'; } return; }
    if (!el) { el = document.createElement('div'); el.className = 'marker f218 find298'; el.innerHTML = '<span></span>'; span = el.firstChild; d.labels.appendChild(el); el.style.opacity = '0.5'; }
    if (!d.project(v.set(best.f.x, best.y + 0.9, best.f.z), el, false)) { shown = false; return; }
    if (!shown) { shown = true; el.style.display = ''; }
    if (m !== dist) { dist = m; span.textContent = TEXT.mark + ' ' + m + 'm'; }
  }
  function update(dt) {
    const H = d.hunter();
    if (!P || !H || !(dt >= 0)) return;
    if (!(H.pos.x > OUT297.x0 - 140)) { if (shown) mark(null); return; }
    mark(H);
    tm.t += dt; tm.vis += dt;
    if (tm.vis >= 0.5) { tm.vis = 0; for (const p of props.values()) p.o.visible = (p.f.x - H.pos.x) ** 2 + (p.f.z - H.pos.z) ** 2 < 130 * 130; }
    if (tm.t >= T.tick) { tm.t = 0; watch(H); }
  }
  const api = {
    T, sync, load, fCand, interact, update,
    get plan() { return P; }, get state() { return st; }, get zones() { return zones; }, n,
    info() {
      const H = d.hunter();
      return { on: T.on, key: P ? P.key : null, seen: st.seen.slice(), mark: st.mark.slice(), took: st.took.slice(), fog: fogCount298(st.fog), of: FOG298.n, finds: props.size, zones: zones.map((z) => ({ kind: z.kind, x: z.x, z: z.z, made: z.made, n: z.pk ? z.pk.members.filter((m) => m.alive && !m.gone).length : 0 })),
        at: H ? [+H.pos.x.toFixed(1), +H.pos.y.toFixed(1), +H.pos.z.toFixed(1)] : null, cand: fCand()?.kind || null, n: { ...n } };
    },
  };
  if (typeof window !== 'undefined') window.__outer298 = api;
  return api;
}
export { landKey298 };
