import * as THREE from 'three';
import { tailGeometry, clothTexture } from './story218.js';
import { STORY218_PIECES } from './story218-data.js';
import {
  STORY223, STORY223_PAGES, STORY223_GIFT, story223State, allPages, pageOpen, guardBeaten, progress223, tieFor223, journal223,
} from './story223-data.js';
import { GENZO226, GENZO226_GIFT, GENZO226_TOAST } from './genzo226.js';
export const STORY223R = {
  useR: 2.3,
  reachY: 1.5,
  leaveR: 5.5,
  showR: 120,
  swayR: 40,
  stakeH: 1.45,
  tube: { r: 0.04, len: 0.46, wrapR: 0.05, wrapLen: 0.2 },
  half: 0.5,
  toast: 3.4,
};
const PROMPT = {
  read: '<kbd>F</kbd> 竹筒を調べる',
  reread: '<kbd>F</kbd> 書付を読み返す',
  guarded: '主が近い。離れた隙に竹筒を調べよう',
};
const ORDER_YXZ = 'YXZ';
const giftNow = () => (GENZO226.on ? GENZO226_GIFT : STORY223_GIFT);
function bambooTexture() {
  const W = 64, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  let sd = 9157; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = 'rgb(150,124,78)'; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 1) { g.fillStyle = `rgba(${r() < 0.5 ? '70,52,30' : '196,170,118'},${(0.06 + r() * 0.1).toFixed(3)})`; g.fillRect(x, 0, 1, H); }
  for (let i = 0; i < 18; i++) {
    const x = r() * W, y = r() * H, rr = 6 + r() * 22, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, r() < 0.6 ? 'rgba(58,46,30,0.35)' : 'rgba(92,98,62,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (const v of [0.18, 0.74]) {
    const y = v * H;
    g.fillStyle = 'rgba(52,38,22,0.75)'; g.fillRect(0, y - 3, W, 6);
    g.fillStyle = 'rgba(214,190,140,0.5)'; g.fillRect(0, y + 3, W, 2);
    g.fillStyle = 'rgba(40,30,18,0.35)'; g.fillRect(0, y - 9, W, 6);
  }
  g.strokeStyle = 'rgba(36,26,16,0.7)'; g.lineWidth = 1;
  g.beginPath(); let x = W * 0.62; g.moveTo(x, H * 0.3); for (let y = H * 0.3; y < H * 0.62; y += 6) { x += (r() - 0.5) * 2; g.lineTo(x, y); } g.stroke();
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function oilTexture() {
  const W = 128, H = 128, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  let sd = 4423; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = 'rgb(104,78,46)'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) {
    const x = r() * W, y = r() * H, rr = 8 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, r() < 0.5 ? 'rgba(150,118,72,0.35)' : 'rgba(44,30,16,0.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let y = 0; y < H; y += 2) { g.fillStyle = `rgba(0,0,0,${(0.03 + r() * 0.05).toFixed(3)})`; g.fillRect(0, y, W, 1); }
  g.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    g.strokeStyle = `rgba(30,20,10,${(0.35 + r() * 0.3).toFixed(2)})`;
    g.beginPath(); let px = r() * W, py = r() * H; g.moveTo(px, py);
    for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 30; py += 6 + r() * 14; g.lineTo(px, py); }
    g.stroke();
  }
  g.fillStyle = 'rgba(36,24,12,0.55)'; g.fillRect(0, 0, W, 4); g.fillRect(0, H - 5, W, 5);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
function crumple(geo, amp, seed) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    const k = 1 + amp * (Math.sin(a * 5 + seed + y * 30) * 0.6 + Math.sin(a * 11 - seed * 2 + y * 55) * 0.4);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}
export function createStory223(d) {
  const T = STORY223R;
  const pages = [];
  const st = { visT: 0, beatT: 0, toastT: 0, t: 0, built: false };
  const PR = { pages: 0, cloths: 0, beaten: 0, all: false };
  let toastEl = null, mats = null, geos = null;
  const S = () => d.G.s223 || (d.G.s223 = story223State(null));
  const ground = (x, z) => { const y = d.heightAt(x, z); return Number.isFinite(y) ? y : 0; };
  const dialogue = () => (d.valley && d.valley.dialogue) || null;
  const guardOf = (p) => { const f = d.guards && d.guards[p.def.guard]; try { return f ? f() || null : null; } catch (e) { return null; } };
  const beaten = (p) => S().beat.includes(p.def.guard) || (d.kills ? d.kills(p.def.book) > 0 : false);
  const isOpen = (p) => pageOpen(p.def, guardOf(p), beaten(p));
  function kit() {
    const R = T.tube;
    mats = {
      bamboo: new THREE.MeshStandardMaterial({ map: bambooTexture(), roughness: 0.62, metalness: 0 }),
      oil: new THREE.MeshStandardMaterial({ map: oilTexture(), roughness: 0.48, metalness: 0 }),
      cord: new THREE.MeshStandardMaterial({ color: 0x8c3326, roughness: 0.9, metalness: 0 }),
      cloth: new THREE.MeshStandardMaterial({ color: 0xffffff, map: clothTexture(), alphaTest: 0.5, roughness: 0.92, metalness: 0, side: THREE.DoubleSide }),
      stake: null,
    };
    mats.bamboo.name = 'Story223 Bamboo'; mats.oil.name = 'Story223 Oilcloth'; mats.cord.name = 'Story223 Cord'; mats.cloth.name = 'Story223 Cloth';
    try {
      const log = d.part(d.assets, 'camp', 'SeatLog');
      log.traverse((o) => { if (!mats.stake && o.isMesh) mats.stake = [o.material].flat()[0]; });
    } catch (e) { d.log?.('story223 no SeatLog: ' + e.message); }
    if (!mats.stake) mats.stake = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 });
    const tube = new THREE.CylinderGeometry(R.r, R.r * 1.04, R.len, 14, 1); tube.rotateZ(Math.PI / 2);
    const wrap = crumple(new THREE.CylinderGeometry(R.wrapR, R.wrapR * 1.06, R.wrapLen, 16, 6, true), 0.07, 1.7); wrap.rotateZ(Math.PI / 2); wrap.translate(R.len / 2 - R.wrapLen / 2 + 0.03, 0, 0);
    const tuft = crumple(new THREE.CylinderGeometry(0.014, R.wrapR, 0.07, 14, 3, true), 0.12, 3.1); tuft.rotateZ(-Math.PI / 2); tuft.translate(R.len / 2 + 0.03 + 0.035, 0, 0);
    const knot = new THREE.CylinderGeometry(0.024, 0.024, 0.03, 10, 1); knot.rotateZ(Math.PI / 2); knot.translate(R.len / 2 + 0.075, 0, 0);
    const ring = new THREE.TorusGeometry(R.wrapR * 1.03, 0.0055, 5, 20); ring.rotateY(Math.PI / 2); ring.translate(R.len / 2 - R.wrapLen + 0.05, 0, 0);
    const ring2 = new THREE.TorusGeometry(R.wrapR * 1.03, 0.0055, 5, 20); ring2.rotateY(Math.PI / 2); ring2.translate(R.len / 2 - 0.02, 0, 0);
    const end = tailGeometry(0.028, 0.24, 2.3);
    const stake = new THREE.CylinderGeometry(0.022, 0.034, T.stakeH, 6, 1); stake.translate(0, T.stakeH / 2, 0);
    const tailA = tailGeometry(0.17, 0.5, 5.2), tailB = tailGeometry(0.12, 0.34, 0.7);
    const wrapS = new THREE.CylinderGeometry(0.032, 0.035, 0.075, 9, 1, true);
    geos = { tube, wrap, tuft, knot, ring, ring2, end, stake, tailA, tailB, wrapS };
  }
  const mesh = (geo, mat, name, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = shadow; m.receiveShadow = true; return m; };
  const ray = new THREE.Raycaster(), rayO = new THREE.Vector3(), rayD = new THREE.Vector3(0, -1, 0);
  function restY(g, x, z, y0, dx, dz) {
    const solids = g.children.filter((c) => c.name.endsWith('223s') && !c.userData.weight);
    g.updateMatrixWorld(true);
    rayO.set(x + dx, y0 + 4, z + dz); ray.set(rayO, rayD); ray.far = 8;
    const hit = ray.intersectObjects(solids, true)[0];
    const yg = ground(x + dx, z + dz) - y0;
    return hit && Number.isFinite(hit.point.y) ? Math.max(yg, hit.point.y - y0) : yg;
  }
  function makePage(def) {
    const [x, z] = def.at, y0 = ground(x, z);
    const g = new THREE.Group(); g.name = 'story223:' + def.id;
    g.position.set(x, y0, z);
    const weights = [];
    for (const [file, name, dx, dz, yaw, s, o = {}] of def.parts) {
      let m = null;
      try { m = d.part(d.assets, file, name); } catch (e) { d.log?.('story223 no ' + name + ': ' + e.message); continue; }
      m.name = name + '223s';
      m.rotation.order = ORDER_YXZ;
      m.rotation.set(o.tx || 0, yaw, o.tz || 0);
      m.scale.setScalar(s);
      m.position.set(dx, ground(x + dx, z + dz) - y0 - 0.03 + (o.dy || 0), dz);
      m.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
      g.add(m);
      if (o.weight) { m.userData.weight = true; weights.push([m, dx, dz, o.weight]); }
      if (o.col) d.colliders.push({ x: x + dx, z: z + dz, r: o.col, low: true, s223: true });
    }
    const B = def.tube, b = new THREE.Group(); b.name = 'Bundle223s';
    b.rotation.order = ORDER_YXZ;
    b.position.set(B.at[0], restY(g, x, z, y0, B.at[0], B.at[1]) + T.tube.r * 0.92 + (B.dy || 0), B.at[1]);
    b.rotation.set(0, B.yaw || 0, B.tilt || 0);
    b.add(mesh(geos.tube, mats.bamboo, 'Tube223s'), mesh(geos.wrap, mats.oil, 'Oilcloth223s'), mesh(geos.tuft, mats.oil, 'Tuft223s', false),
      mesh(geos.knot, mats.cord, 'Knot223s', false), mesh(geos.ring, mats.cord, 'Cord223s', false), mesh(geos.ring2, mats.cord, 'Cord223b', false));
    const cordEnd = mesh(geos.end, mats.cloth, 'CordEnd223s', false);
    cordEnd.position.set(T.tube.len / 2 + 0.08, 0.01, 0); cordEnd.rotation.set(0.3, 0.6, 0.2);
    b.add(cordEnd);
    g.add(b);
    for (const [m, dx, dz] of weights) m.position.y = restY(g, x, z, y0, dx, dz) - 0.025;
    const [sx, sz] = def.stake.at, sy = ground(x + sx, z + sz) - y0;
    const sk = mesh(geos.stake, mats.stake, 'Stake223s');
    sk.position.set(sx, sy - 0.1, sz); sk.rotation.set(0.06 * Math.sin(x), 0, 0.07 * Math.cos(z));
    g.add(sk);
    d.colliders.push({ x: x + sx, z: z + sz, r: 0.1, low: true, s223: true });
    const knot = new THREE.Group(); knot.name = 'Cloth223s';
    knot.position.set(sx, sy - 0.1 + T.stakeH - 0.16, sz);
    knot.rotation.y = (x * 5.3 + z * 2.9) % 6.283;
    const a = mesh(geos.tailA, mats.cloth, 'ClothA223s', false), c = mesh(geos.tailB, mats.cloth, 'ClothB223s', false);
    a.rotation.set(0.06, 0.25, 0.1); a.position.set(0.01, 0, 0.034);
    c.rotation.set(-0.05, 1.5, -0.3); c.position.set(0.036, 0.004, 0.016);
    const w = mesh(geos.wrapS, mats.cloth, 'ClothWrap223s', false); w.rotation.set(0.08, 0, -0.06);
    knot.add(w, a, c);
    g.add(knot);
    d.scene.add(g);
    const who = { id: 'story223:' + def.id, name: def.title, x, z, root: g, def: { sit: true }, talked: 0 };
    return { id: def.id, def, x, z, y: y0, group: g, tailA: a, tailB: c, cordEnd, ph: (x * 0.41 + z * 0.17) % 6.283, who };
  }
  function build() {
    if (!STORY223.on || st.built) return;
    kit();
    for (const def of STORY223_PAGES) pages.push(makePage(def));
    toastEl = d.$('toast218');
    st.built = true;
    d.log?.('story223: ' + pages.length + ' pages');
  }
  const found = (p) => S().pages.includes(p.id);
  function nearest() {
    const H = d.hunter();
    if (!H) return null;
    let best = null, bd = T.useR * T.useR;
    for (const p of pages) {
      if (Math.abs(H.pos.y - p.y) > T.reachY) continue;
      const q = (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2;
      if (q < bd) { bd = q; best = p; }
    }
    return best;
  }
  function toast(title, sub) {
    if (!toastEl) return;
    toastEl.innerHTML = `<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}`;
    toastEl.classList.add('on');
    st.toastT = T.toast;
  }
  function fillProgress() {
    const c = d.cloths ? d.cloths() : null;
    const P = progress223(S(), c ? c.n : 0, c ? c.all : true);
    PR.pages = P.pages; PR.cloths = P.cloths; PR.beaten = P.beaten; PR.all = P.all;
    return PR;
  }
  function afterRead(p, first) {
    if (!first) return;
    const s = S();
    if (fillProgress().all && !s.end) toast('源蔵の跡を、すべてたどった', '谷の奥、淵のほとりの古老の狩人に見せよう');
    else {
      let hint = '持ち物の「記録」で読み返せる　<kbd>M</kbd> 地図に印';
      if (allPages(s) && !s.end && d.G.s218) {
        const remaining = STORY218_PIECES.filter(piece => !d.G.s218.found.includes(piece.id));
        const distance = piece => Math.hypot(piece.at[0] - p.x, piece.at[1] - p.z);
        const next = remaining.sort((a, b) => distance(a) - distance(b))[0];
        if (next) hint = `赤い布はあと${remaining.length}枚。次は${next.where}へ`;
      }
      toast(`源蔵の書付　${s.pages.length} / ${STORY223_PAGES.length}`, hint);
    }
  }
  function read(p) {
    const s = S();
    const first = !found(p);
    if (first) { s.pages.push(p.id); d.save('story223 page ' + p.id); d.sfx?.pickup?.(); d.mapTouch?.(); d.log?.('story223 page ' + p.id + ' (' + s.pages.length + ')'); }
    const D = dialogue();
    if (D) D.open(p.who, p.def.lines, { onClose: () => afterRead(p, first) });
    else { d.banner?.(p.def.title, p.def.lines.join(''), 6); afterRead(p, first); }
    return true;
  }
  function giveEnd() {
    const s = S();
    if (s.end) return;
    s.end = 1;
    if (!s.heard.includes('end')) s.heard.push('end');
    if (GENZO226.on) d.onGift?.();
    d.save('story223 end');
    d.sfx?.rareGlint?.();
    toast(`${giftNow().name}を受け取った`, GENZO226.on ? GENZO226_TOAST : '最後の頁とともに、持ち物の「記録」で読み返せる');
    d.log?.('story223 end: keepsake');
  }
  const api = {
    T, pages,
    build,
    get on() { return STORY223.on && st.built; },
    prompt() {
      if (!st.built) return '';
      const D = dialogue();
      if (D && D.isOpen) return '';
      const p = nearest();
      if (!p) return '';
      if (isOpen(p)) return found(p) ? PROMPT.reread : PROMPT.read;
      const g = guardOf(p);
      return g && g.fighting ? '' : PROMPT.guarded;
    },
    near227() { return st.built ? nearest() : null; },
    interact() {
      if (!st.built) return false;
      const D = dialogue(), H = d.hunter();
      if ((D && D.isOpen) || !H) return false;
      const p = nearest();
      if (!p) return false;
      if (!isOpen(p)) { d.log?.('story223 guarded ' + p.id); return true; }
      return read(p);
    },
    talkHook(n, base) {
      if (!st.built || !n) return base;
      const s = S(), tie = tieFor223(s, n.id, fillProgress());
      if (!tie) return base;
      d.log?.('story223 tie ' + tie.id);
      const n0 = tie.lines.length;
      const heard = (done, i) => {
        if (!(done || i >= n0 - 1)) return;
        if (tie.end) { giveEnd(); return; }
        const S2 = S();
        if (!S2.heard.includes(tie.id)) { S2.heard.push(tie.id); d.save('story223 heard ' + tie.id); }
      };
      if (base && base.s218 && Array.isArray(base.lines)) {
        const nb = base.lines.length;
        return { ...base, lines: base.lines.concat(tie.lines), onClose: (done, why, i) => { if (base.onClose) base.onClose(done, why, i); heard(done, i - nb); } };
      }
      if (base && (base.finalFoot || base.onClose)) {
        return { ...base, lines: tie.lines.concat(base.lines || []), onClose: (done, why, i) => { heard(done, i); if (base.onClose) base.onClose(done, why, i - n0); } };
      }
      if (base && Array.isArray(base.lines)) return { ...base, lines: tie.lines.concat(base.lines), onClose: (done, why, i) => heard(done, i) };
      return { lines: tie.lines, onClose: (done, why, i) => heard(done, i) };
    },
    journal(j218) { return journal223(S(), j218, giftNow()); },
    mapMarks() {
      if (!st.built) return null;
      const s = S(), out = [];
      for (const p of pages) if (s.pages.includes(p.id)) out.push({ id: 'p223:' + p.id, name: p.def.title, sub: '源蔵の書付　' + p.def.where, text: p.def.lines[1] || '', x: p.x, z: p.z });
      return out;
    },
    update(dt) {
      if (!st.built) return;
      if (!(dt >= 0) || dt > 1) dt = 0;
      st.t += dt;
      if (st.toastT > 0) { st.toastT -= dt; if (st.toastT <= 0 && toastEl) toastEl.classList.remove('on'); }
      const H = d.hunter(), c = d.camera.position;
      const D0 = dialogue(), w0 = D0 && D0.isOpen ? D0.who : null;
      if (w0 && H && typeof w0.id === 'string' && w0.id.startsWith('story223:')) {
        let p = null;
        for (let i = 0; i < pages.length; i++) if (pages[i].who === w0) p = pages[i];
        const g = p ? guardOf(p) : null;
        if ((p && Math.abs(H.pos.y - p.y) > T.reachY) ||
            Math.hypot(H.pos.x - w0.x, H.pos.z - w0.z) > T.leaveR || (g && g.fighting)) D0.close();
      }
      st.visT -= dt;
      if (st.visT <= 0) {
        st.visT = 0.5;
        for (const p of pages) p.group.visible = (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < T.showR * T.showR;
      }
      st.beatT -= dt;
      if (st.beatT <= 0) {
        st.beatT = 0.5;
        const s = S();
        for (const p of pages) {
          if (s.beat.includes(p.def.guard)) continue;
          const g = guardOf(p);
          if (g && guardBeaten(g, T.half)) { s.beat.push(p.def.guard); d.save('story223 beat ' + p.def.guard); d.log?.('story223 beaten ' + p.def.guard); }
        }
      }
      if (H) for (const p of pages) {
        if (!p.group.visible || (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2 > T.swayR * T.swayR) continue;
        const t = st.t + p.ph;
        p.tailA.rotation.x = 0.06 + 0.11 * Math.sin(t * 1.6) + 0.04 * Math.sin(t * 3.1);
        p.tailA.rotation.z = 0.1 + 0.07 * Math.sin(t * 1.1 + 0.6);
        p.tailB.rotation.x = -0.05 + 0.13 * Math.sin(t * 1.8 + 1.1);
        p.tailB.rotation.z = -0.22 + 0.08 * Math.sin(t * 1.25 + 2.0);
        p.cordEnd.rotation.x = 0.3 + 0.12 * Math.sin(t * 2.2 + 0.4);
      }
    },
    info() {
      const H = d.hunter(), s = S();
      return { on: STORY223.on, built: st.built, pages: s.pages.slice(), beat: s.beat.slice(), heard: s.heard.slice(), end: s.end, near: nearest()?.id || null,
        progress: { ...fillProgress() },
        list: pages.map((p) => { const g = guardOf(p); return { id: p.id, x: p.x, y: +p.y.toFixed(2), z: p.z, found: found(p), open: isOpen(p), beaten: beaten(p), vis: p.group.visible,
          guard: g ? { alive: !!g.alive, fighting: !!g.fighting, d: +Math.hypot(g.x - p.x, g.z - p.z).toFixed(1) } : null,
          d: H ? +Math.hypot(p.x - H.pos.x, p.z - H.pos.z).toFixed(1) : null }; }) };
    },
  };
  if (typeof window !== 'undefined') window.__story223 = api;
  return api;
}
