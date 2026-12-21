import * as THREE from 'three';
import { CARAVAN305, PIECES305, IDS305, ICON305, car305, next305, talk305 } from './desert305-data.js';
import { desert283State } from './desert283-data.js';
import { tailGeometry, clothTexture } from './story218.js';
export function clothKit305(d) {
  const tex = clothTexture();
  if (!d.red) { const cv = tex.image, g = cv.getContext('2d'), im = g.getImageData(0, 0, cv.width, cv.height), p = im.data; for (let i = 0; i < p.length; i += 4) { const r = p[i], b = p[i + 2]; p[i] = r * 0.3 + b * 0.35 + 4; p[i + 1] = r * 0.42 + p[i + 1] * 0.5 + 6; p[i + 2] = r * 0.62 + b * 0.4 + 12; } g.putImageData(im, 0, 0); tex.needsUpdate = true; }
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, alphaTest: 0.5, roughness: 0.92, metalness: 0, side: THREE.DoubleSide, emissive: d.red ? 0x8a2412 : 0x2c4a66, emissiveIntensity: 0.22 }); mat.name = 'Caravan305 Cloth';
  const tA = tailGeometry(0.24, 0.8, 1.3), tB = tailGeometry(0.17, 0.56, 4.1), wrap = new THREE.CylinderGeometry(0.036, 0.04, 0.1, 9, 1, true);
  const pole = new THREE.CylinderGeometry(0.026, 0.04, 2.15, 6, 1); pole.translate(0, 1.075, 0);
  let bark = null; try { d.part(d.assets, 'camp', 'SeatLog').traverse((o) => { if (!bark && o.isMesh) bark = [o.material].flat()[0]; }); } catch {   }
  const v = new THREE.Vector3();
  return {
    build(def, x, z, { ground, k = 1, yaw = 0, pre, cols }) {
      const c = Math.cos(yaw), s = Math.sin(yaw), y0 = ground(x, z), g = new THREE.Group(), at = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c]; g.name = pre + def.id; g.position.set(x, y0, z); g.rotation.y = yaw;
      for (const [file, name, dx, dz, ry, sc, o = {}] of def.parts) {
        let m = null; try { m = d.part(d.assets, file, name); } catch (e) { d.log?.(pre + ' no ' + name); continue; }
        const [wx, wz] = at(dx, dz);
        m.rotation.order = 'YXZ'; m.rotation.set(o.tx || 0, ry, o.tz || 0); m.scale.setScalar(sc); m.position.set(dx, ground(wx, wz) - y0 - 0.03 + (o.dy || 0), dz);
        m.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } }); g.add(m);
        if (o.col && cols) cols.push({ x: wx, z: wz, r: o.col, low: true, caravan305: true });
      }
      const [cx, cz] = def.cloth, cy = ground(...at(cx, cz)) - y0;
      if (bark) { const sk = new THREE.Mesh(pole, bark); sk.position.set(cx, cy - 0.14, cz); sk.rotation.set(0.05 * Math.sin(x), 0, 0.06 * Math.cos(z)); sk.scale.set(Math.sqrt(k), k, Math.sqrt(k)); sk.castShadow = true; sk.receiveShadow = true; g.add(sk); }
      const knot = new THREE.Group(); knot.position.set(cx, cy + 1.82 * k, cz); knot.rotation.y = (x * 7.1 + z * 3.3) % 6.283; knot.scale.setScalar(k);
      const a = new THREE.Mesh(tA, mat), b = new THREE.Mesh(tB, mat), w = new THREE.Mesh(wrap, mat); a.position.set(0.012, 0, 0.042); b.position.set(0.045, 0.005, 0.02); b.rotation.set(-0.05, 1.5, -0.3); knot.add(a, b, w); g.add(knot);
      g.visible = false; d.scene.add(g);
      return { id: def.id, def, x, y: y0, z, g, a, b, ph: (x * 0.37 + z * 0.11) % 6.283, who: { id: pre + def.id, name: def.title, x, z, root: g, def: { sit: true }, talked: 0 } };
    },
    sway(p, t0, w = 1) { const t = t0 + p.ph; p.a.rotation.set((0.42 + 0.2 * Math.sin(t * 1.7) + 0.07 * Math.sin(t * 3.9)) * w, 0.25, (0.1 + 0.1 * Math.sin(t * 1.15 + 0.6)) * w); p.b.rotation.x = (0.2 + 0.2 * Math.sin(t * 2.1 + 1.1)) * w; },
    marker(label) {
      let el = null, span = null, shown = false, dist = -1;
      return (p, far, up) => {
        const H = p ? d.hunter() : null, m = H ? Math.round(Math.hypot(p.x - H.pos.x, p.z - H.pos.z)) : 1e9;
        if (!H || m > far || m < 3) { if (shown) { shown = false; el.style.display = 'none'; } return; }
        if (!el) { el = document.createElement('div'); el.className = 'marker f218 find298'; el.innerHTML = '<span></span>'; span = el.firstChild; d.labels.appendChild(el); el.style.opacity = '0.6'; }
        if (!d.project(v.set(p.x, p.y + up, p.z), el, false)) { shown = false; return; }
        if (!shown) { shown = true; el.style.display = ''; } if (m !== dist) { dist = m; span.textContent = label + ' ' + m + 'm'; }
      };
    },
  };
}
export function createCaravan305(d) {
  const T = CARAVAN305;
  if (!T.on) return null;
  const S = () => { const D = d.G.desert283 || (d.G.desert283 = desert283State(null)); return D.car || (D.car = { f: [], told: 0, said: 0, skin: 0 }); };
  const peek = () => (d.G.desert283 && d.G.desert283.car) || null;
  const ground = (x, z) => { const y = d.heightAt(x, z); return Number.isFinite(y) ? y : 0; };
  const list = PIECES305.map((def) => d.kit.build(def, def.at[0], def.at[1], { ground, pre: 'caravan:', cols: d.colliders }));
  const st = { t: 0, vis: 1 }, cand = { kind: 'caravan305', x: 0, z: 0, prompt: '', name: '', use: '調べる', ref: null };
  const found = (p) => { const c = peek(); return !!c && c.f.includes(p.id); };
  function fCand() {
    const H = d.hunter(), D = d.dialogue(); if (!H || H.state !== 'move' || (D && D.isOpen)) return null;
    for (const p of list) if (Math.hypot(p.x - H.pos.x, p.z - H.pos.z) < T.useR && Math.abs(H.pos.y - p.y) < T.reachY) {
      const f = found(p); cand.x = p.x; cand.z = p.z; cand.prompt = f ? '<kbd>F</kbd> 読み返す' : '<kbd>F</kbd> 藍の布を調べる'; cand.name = f ? p.def.title : ''; cand.ref = p; return cand;
    }
    return null;
  }
  function read(p) {
    const first = !found(p), c = S(); let got = [];
    if (first) {
      c.f.push(p.id);
      for (const [id, n] of Object.entries(p.def.items)) { let k = 0; if (d.ITEMS[id]) for (let i = 0; i < n; i++) if (d.take(id, p.x, p.y + 0.3, p.z)) k++; if (k) got.push(d.ITEMS[id].short + '×' + k); }
      d.sfx?.pickup?.(); d.save('caravan305 ' + p.id); d.mapTouch?.(); d.log?.('caravan305 found ' + p.id + ' (' + c.f.length + ')');
    }
    const after = () => { if (!first) return; const q = next305(peek());
      d.toast(`藍の布　${c.f.length} / ${IDS305.length}${got.length ? '　' + got.join('　') : ''}`, q ? '次の手がかり　' + q.where : '七つそろった。拠点の伊佐に知らせよう', 5200); };
    const D = d.dialogue();
    if (D) D.open(p.who, p.def.lines, { onClose: after }); else { d.banner?.(p.def.title, p.def.lines.join(''), 5); after(); }
    return true;
  }
  function interact() { const c = fCand(); return c ? read(c.ref) : false; }
  const mk = d.kit.marker('藍の布');
  const mark = (H) => { const q = H && !d.quiet() ? next305(peek()) : null; mk(q ? list.find((l) => l.id === q.id) : null, T.markR, 2.3); };
  function update(dt) {
    const H = d.hunter(); if (!H || !(dt >= 0) || dt > 1) return;
    st.t += dt; st.vis += dt;
    const D = d.dialogue(), w = D && D.isOpen ? D.who : null;
    if (w && typeof w.id === 'string' && w.id.startsWith('caravan:') && Math.hypot(H.pos.x - w.x, H.pos.z - w.z) > T.leaveR) D.close();
    if (st.vis > 0.5) { st.vis = 0; const c = d.camera.position; for (const p of list) p.g.visible = (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < T.showR * T.showR; }
    for (const p of list) if (p.g.visible && (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2 < T.swayR * T.swayR) d.kit.sway(p, st.t);
    mark(H);
  }
  function talk(kind) {
    const r = talk305(peek(), kind); if (!r) return null;
    return { lines: r.lines, only: !!r.only, done() {
      const c = S(); c.told = 1; c.said = c.f.length; if (r.end) { c.skin = 1; d.sfx?.rareGlint?.(); d.banner?.('兄の水袋を受け取った', '砂の上で喉が渇くのが、ずっと遅くなる（持っているだけで効く）', 4); }
      d.save('caravan305 told ' + c.said); d.mapTouch?.();
    } };
  }
  const api = {
    T, list, fCand, interact, update, talk, get skin() { const c = peek(); return !!c && !!c.skin; },
    mapMarks() {
      const c = peek(); if (!c) return [];
      const out = list.filter(found).map((p) => ({ id: 'caravan:' + p.id, seal: ICON305, tag: '藍の布', name: p.def.title, sub: '隊商の荷', text: p.def.lines[1], x: p.x, z: p.z })), q = next305(c);
      if (q) out.push({ id: 'caravan:next', seal: '？', tag: '藍の布', name: '隊商の荷の手がかり', sub: `${c.f.length} / ${IDS305.length}`, text: q.where, x: q.at[0], z: q.at[1] });
      return out;
    },
    info: () => ({ car: peek(), next: (next305(peek()) || {}).id || '', near: (fCand() || {}).prompt || '', vis: list.filter((p) => p.g.visible).map((p) => p.id) }),
  };
  if (typeof window !== 'undefined') window.__caravan305 = api;
  return api;
}
