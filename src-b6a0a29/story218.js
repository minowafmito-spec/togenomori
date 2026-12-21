import * as THREE from 'three';
import { createNpcs } from './npc.js';
import { STORY223, STORY223_PAGES } from './story223-data.js';
import { STORY218_PIECES, STORY218_END, STORY218_GIFT, STORY218_TRAVELLER as TRV, tieFor, allFound, journal, storyState } from './story218-data.js';
export const STORY218 = {
  on: typeof location === 'undefined' || !/[?&]story218=0\b/.test(location.search),
  useR: 2.4,
  reachY: 1.5,
  leaveR: 5.5,
  showR: 140,
  swayR: 45,
  stakeH: 1.98,
  cloth: { color: 0xffffff, w: 0.2, len: 0.62, tail: 0.44, rough: 0.92, drop: 0.2, wrapH: 0.085 },
  toast: 3.2,
};
const PROMPT = { read: '<kbd>F</kbd> 赤い布を調べる', reread: '<kbd>F</kbd> 読み返す', talk: '<kbd>F</kbd> 話す' };
const ORDER_YXZ = 'YXZ';
export function tailGeometry(w, len, seed) {
  const g = new THREE.PlaneGeometry(w, len, 2, 8);
  g.translate(0, -len / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), k = -y / len;
    const taper = 1 - 0.45 * k + (k > 0.9 ? 0.12 * Math.sin(x * 60 + seed) : 0);
    p.setX(i, x * taper);
    p.setZ(i, 0.035 * Math.sin(k * 5.5 + seed) * k + 0.02 * Math.sin(x * 25 + k * 3) + 0.05 * k * k);
    if (k > 0.95) p.setY(i, y + 0.03 * Math.sin(x * 40 + seed));
  }
  g.computeVertexNormals();
  return g;
}
export function clothTexture() {
  const W = 64, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  let sd = 2187; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = 'rgb(150,48,36)'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = r() * H, rr = 8 + r() * 26, pale = r() < 0.55;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, pale ? 'rgba(186,104,84,0.45)' : 'rgba(62,22,16,0.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let y = 0; y < H; y += 2) { g.fillStyle = `rgba(0,0,0,${(0.05 + r() * 0.05).toFixed(3)})`; g.fillRect(0, y, W, 1); }
  for (let i = 0; i < 5; i++) { const x = r() * W; g.fillStyle = 'rgba(40,12,8,0.25)'; g.fillRect(x, 0, 1 + r() * 2, H); }
  const gd = g.createLinearGradient(0, H * 0.55, 0, H);
  gd.addColorStop(0, 'rgba(46,30,20,0)'); gd.addColorStop(1, 'rgba(46,30,20,0.55)');
  g.fillStyle = gd; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(70,18,12,0.6)'; g.fillRect(0, 0, 3, H); g.fillRect(W - 3, 0, 3, H);
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  for (let y = 0; y < H; y += 3) {
    const k = y / H, bite = (r() < 0.12 ? 6 : 2) * r() * (0.6 + k);
    g.fillRect(0, y, bite, 3); g.fillRect(W - bite * (0.6 + r()), y, W, 3);
  }
  let x = 0;
  while (x < W) { const sw = 3 + r() * 6, gap = 1 + r() * 3, end = H * (0.8 + r() * 0.17); g.fillRect(x + sw, end - H * 0.1 * r(), gap, H); g.fillRect(x, end, sw, H); x += sw + gap; }
  for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(10 + r() * (W - 20), H * (0.2 + r() * 0.5), 2 + r() * 4, 3 + r() * 6, 0, 0, Math.PI * 2); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function createStory218(d) {
  const T = STORY218;
  const pieces = [];
  const st = { visT: 0, toastT: 0, t: 0, built: false };
  const tv = { npcs: null, n: null, group: null, colIn: false, active: false, called: false, talked: false, gone: false };
  let toastEl = null, clothMat = null, stakeMat = null, tailA = null, tailB = null, stakeGeo = null, wrapGeo = null, knotGeo = null, twigGeo = null;
  const S = () => d.G.s218 || (d.G.s218 = storyState(null));
  const ground = (x, z) => { const y = d.heightAt(x, z); return Number.isFinite(y) ? y : 0; };
  const dialogue = () => (d.valley && d.valley.dialogue) || null;
  function clothKit() {
    const C = T.cloth;
    clothMat = new THREE.MeshStandardMaterial({ color: C.color, map: clothTexture(), alphaTest: 0.5, roughness: C.rough, metalness: 0, side: THREE.DoubleSide });
    clothMat.name = 'Story218 Cloth';
    tailA = tailGeometry(C.w, C.len, 1.3); tailB = tailGeometry(C.w * 0.75, C.tail, 4.1);
    wrapGeo = new THREE.CylinderGeometry(0.036, 0.04, C.wrapH, 9, 1, true);
    knotGeo = new THREE.IcosahedronGeometry(0.042, 1); knotGeo.scale(1, 0.75, 0.8);
    twigGeo = new THREE.CylinderGeometry(0.008, 0.016, 0.3, 5, 1); twigGeo.translate(0, 0.15, 0);
    stakeGeo = new THREE.CylinderGeometry(0.026, 0.04, T.stakeH, 6, 1);
    stakeGeo.translate(0, T.stakeH / 2, 0);
    try {
      const log = d.part(d.assets, 'camp', 'SeatLog');
      log.traverse((o) => { if (!stakeMat && o.isMesh) stakeMat = [o.material].flat()[0]; });
    } catch (e) { d.log?.('story218 no SeatLog: ' + e.message); }
    if (!stakeMat) stakeMat = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.95 });
  }
  function makePiece(def) {
    const [x, z] = def.at, y0 = ground(x, z);
    const g = new THREE.Group(); g.name = 'story218:' + def.id;
    g.position.set(x, y0, z);
    for (const [file, name, dx, dz, yaw, s, o = {}] of def.parts) {
      let m = null;
      try { m = d.part(d.assets, file, name); } catch (e) { d.log?.('story218 no ' + name + ': ' + e.message); continue; }
      m.name = name + '218s';
      m.rotation.order = ORDER_YXZ;
      m.rotation.set(o.tx || 0, yaw, o.tz || 0);
      m.scale.setScalar(s);
      m.position.set(dx, ground(x + dx, z + dz) - y0 - 0.03 + (o.dy || 0), dz);
      m.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; } });
      g.add(m);
      if (o.col) d.colliders.push({ x: x + dx, z: z + dz, r: o.col, low: true, s218: true });
    }
    const C = def.cloth, cx = C.at[0], cz = C.at[1], cy = ground(x + cx, z + cz) - y0;
    if (C.stake) {
      const sk = new THREE.Mesh(stakeGeo, stakeMat);
      sk.name = 'Stake218s'; sk.castShadow = true; sk.receiveShadow = true;
      sk.position.set(cx, cy - 0.12, cz);
      sk.rotation.set(0.05 * Math.sin(x), 0, 0.06 * Math.cos(z));
      g.add(sk);
      if (!def.parts.some((p) => p[6] && p[6].col && Math.hypot(p[2] - cx, p[3] - cz) < p[6].col)) d.colliders.push({ x: x + cx, z: z + cz, r: 0.12, low: true, s218: true });
      const tw = new THREE.Mesh(twigGeo, stakeMat);
      tw.name = 'Twig218s'; tw.castShadow = false; tw.receiveShadow = true;
      tw.position.set(cx, cy - 0.12 + T.stakeH * 0.9, cz);
      tw.rotation.set(0.85, (x * 3.7 + z) % 6.283, 0, ORDER_YXZ);
      g.add(tw);
    }
    const knot = new THREE.Group(); knot.name = 'Cloth218s';
    knot.position.set(cx, cy + C.h - (C.stake ? T.cloth.drop : 0), cz);
    const ry = (x * 7.1 + z * 3.3) % 6.283;
    knot.rotation.y = ry;
    const a = new THREE.Mesh(tailA, clothMat), b = new THREE.Mesh(tailB, clothMat);
    a.rotation.set(0.06, 0.25, 0.1); a.position.set(0.012, 0.0, 0.042);
    b.rotation.set(-0.05, 1.5, -0.3); b.position.set(0.045, 0.005, 0.02);
    const wrap = new THREE.Mesh(wrapGeo, clothMat), lump = new THREE.Mesh(knotGeo, clothMat);
    wrap.name = 'ClothWrap218s'; lump.name = 'ClothKnot218s';
    wrap.rotation.set(0.08, 0, -0.06);
    lump.position.set(0.022, -0.012, 0.038); lump.rotation.set(0.4, 0.3, 0.2);
    knot.add(wrap, lump, a, b);
    g.add(knot);
    d.scene.add(g);
    const who = { id: 'story:' + def.id, name: def.title, x, z, root: g, def: { sit: true }, talked: 0 };
    const unseen = { id: def.id, x, z, def: { title: '' } };
    return { id: def.id, def, unseen, x, z, y: y0, group: g, knot, tailA: a, tailB: b, ph: (x * 0.37 + z * 0.11) % 6.283, who };
  }
  function makeTraveller() {
    const V = d.valley, src = V && V.npcs ? V.npcs.list.find((n) => n.def && n.def.node === TRV.node) : null;
    if (!src || !src.body) return;
    tv.group = new THREE.Group(); tv.group.name = 'story218:traveller';
    d.scene.add(tv.group);
    const model = () => {
      const own = V.npcModel219 ? V.npcModel219({ node: 'Traveller', sit: true }) : null;
      if (own) return own;
      const holder = new THREE.Group();
      const fig = src.body.children[0];
      if (!fig) return null;
      const c = fig.clone(true);
      holder.add(c);
      c.traverse((o) => { if (!holder.userData.head && o !== c && (o.userData.npcHead || o.userData.name === 'Head' || /^Head(_\d+)?$/.test(o.name))) holder.userData.head = o; });
      holder.userData.seated = true;
      holder.userData.real = !!src.body.userData.real;
      return holder;
    };
    tv.npcs = createNpcs({ defs: [{ id: TRV.id, name: TRV.name, pos: TRV.pos, face: TRV.face, lines: TRV.lines, sit: true }], model, heightAt: d.heightAt, colliders: d.colliders, group: () => tv.group, dialogue: V.dialogue });
    tv.n = tv.npcs.list[0] || null;
    if (tv.n) { const i = d.colliders.indexOf(tv.n.col); if (i >= 0) d.colliders.splice(i, 1); }
    tv.group.visible = false;
  }
  function setTraveller(on) {
    if (!tv.n || tv.active === on) return;
    tv.active = on;
    tv.group.visible = on;
    if (on && !tv.colIn) { d.colliders.push(tv.n.col); tv.colIn = true; }
    if (!on && tv.colIn) { const i = d.colliders.indexOf(tv.n.col); if (i >= 0) d.colliders.splice(i, 1); tv.colIn = false; }
  }
  function build() {
    if (!T.on || st.built) return;
    clothKit();
    for (const def of STORY218_PIECES) pieces.push(makePiece(def));
    try { makeTraveller(); } catch (e) { tv.npcs = null; tv.n = null; d.log?.('story218 traveller: ' + (e && e.message)); }
    toastEl = d.$('toast218');
    st.built = true;
    d.log?.('story218: ' + pieces.length + ' pieces' + (tv.n ? ', traveller' : ''));
  }
  const found = (p) => S().found.includes(p.id);
  function nearest() {
    const H = d.hunter();
    if (!H) return null;
    let best = null, bd = T.useR * T.useR;
    for (const p of pieces) {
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
  function giveGift() {
    const s = S();
    if (s.gift) return;
    s.gift = 1;
    d.save('story218 gift');
    d.sfx?.rareGlint?.();
    d.log?.('story218 all found: gift');
  }
  function giftToast() {
    const story = d.G.s223;
    let sub = '持ち物の「記録」で読み返せる';
    if (STORY223.on && story && !story.end) {
      const missing = STORY223_PAGES.filter(p => !story.pages.includes(p.id));
      sub = missing.length
        ? `竹筒はあと${missing.length}本　${missing[0].where}の赤い布が目印`
        : '谷の奥、淵のほとりの古老の狩人に書付を見せよう';
    }
    toast(`${STORY218_GIFT.name}を手に入れた`, sub);
  }
  function afterRead(p, first, last, done) {
    const s = S();
    if (last) {
      giveGift();
      const D = dialogue();
      if (done && D) {
        D.open({ ...p.who, name: STORY218_END.who }, STORY218_END.lines, { onClose: giftToast });
      } else giftToast();
      return;
    }
    if (first) toast(`赤い布の跡　${s.found.length} / ${STORY218_PIECES.length}`, '持ち物の「記録」で読み返せる');
  }
  function read(p) {
    const s = S();
    const first = !found(p);
    if (first) { s.found.push(p.id); d.save('story218 found ' + p.id); d.sfx?.pickup?.(); d.mapTouch?.(); d.log?.('story218 found ' + p.id + ' (' + s.found.length + ')'); }
    const last = allFound(s) && !s.gift;
    const D = dialogue();
    if (D) D.open(p.who, p.def.lines, { onClose: (done) => afterRead(p, first, last, done) });
    else { d.banner?.(p.def.title, p.def.lines.join(''), 5); afterRead(p, first, last, false); }
    return true;
  }
  const api = {
    T, pieces,
    build,
    get on() { return T.on && st.built; },
    prompt() {
      if (!T.on || !st.built) return '';
      const D = dialogue();
      if (D && D.isOpen) return '';
      const H = d.hunter();
      if (tv.active && H && tv.npcs.nearest(H.pos)) return PROMPT.talk;
      const p = nearest();
      if (!p) return '';
      return found(p) ? PROMPT.reread : PROMPT.read;
    },
    near227() {
      const p = st.built ? nearest() : null;
      return p && !found(p) ? p.unseen : p;
    },
    interact() {
      if (!T.on || !st.built) return false;
      const D = dialogue(), H = d.hunter();
      if ((D && D.isOpen) || !H) return false;
      if (tv.active && tv.npcs.nearest(H.pos)) {
        tv.npcs.talk(tv.n, { lines: TRV.lines, onClose: () => { tv.talked = true; } });
        d.log?.('story218 talk traveller');
        return true;
      }
      const p = nearest();
      return p ? read(p) : false;
    },
    talkHook(n, base) {
      if (!T.on || !n) return base;
      const s = S(), tie = tieFor(s, n.id);
      if (!tie) return base;
      d.log?.('story218 tie ' + tie.id);
      const n0 = tie.lines.length;
      const heard = (done, i) => {
        if (!(done || i >= n0 - 1)) return;
        const S2 = S();
        if (!S2.heard.includes(tie.id)) { S2.heard.push(tie.id); d.save('story218 heard ' + tie.id); }
      };
      if (base && (base.finalFoot || base.onClose)) {
        return { ...base, lines: tie.lines.concat(base.lines), onClose: (done, why, i) => { heard(done, i); if (base.onClose) base.onClose(done, why, i - n0); } };
      }
      return { lines: tie.lines, onClose: (done, why, i) => heard(done, i), s218: true };
    },
    journal() { return journal(S()); },
    mapMarks() {
      return pieces.filter(found).map(({ id, def, x, z }) => ({
        id: 'cloth218:' + id, seal: '布', tag: '赤い布', name: def.title,
        sub: def.where, text: def.lines[1] || '', x, z,
      }));
    },
    update(dt) {
      if (!T.on || !st.built) return;
      if (!(dt >= 0) || dt > 1) dt = 0;
      st.t += dt;
      if (st.toastT > 0) { st.toastT -= dt; if (st.toastT <= 0 && toastEl) toastEl.classList.remove('on'); }
      const H = d.hunter(), c = d.camera.position;
      const D0 = dialogue(), w0 = D0 && D0.isOpen ? D0.who : null;
      if (w0 && H && w0.root && typeof w0.id === 'string' && w0.id.startsWith('story:') &&
          (Math.abs(H.pos.y - w0.root.position.y) > T.reachY || Math.hypot(H.pos.x - w0.x, H.pos.z - w0.z) > T.leaveR)) D0.close();
      st.visT -= dt;
      if (st.visT <= 0) {
        st.visT = 0.5;
        for (const p of pieces) p.group.visible = (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < T.showR * T.showR;
      }
      if (H) for (const p of pieces) {
        if (!p.group.visible || (p.x - H.pos.x) ** 2 + (p.z - H.pos.z) ** 2 > T.swayR * T.swayR) continue;
        const t = st.t + p.ph;
        p.tailA.rotation.x = 0.06 + 0.11 * Math.sin(t * 1.7) + 0.04 * Math.sin(t * 3.3);
        p.tailA.rotation.z = 0.1 + 0.07 * Math.sin(t * 1.15 + 0.6);
        p.tailB.rotation.x = -0.05 + 0.13 * Math.sin(t * 1.9 + 1.1);
        p.tailB.rotation.z = -0.22 + 0.08 * Math.sin(t * 1.3 + 2.0);
      }
      if (tv.n && H) {
        const s = S();
        const want = !s.ev && !tv.gone && !d.quiet() && (d.kills() >= TRV.minKills);
        if (want !== tv.active && !(tv.active && d.quiet())) setTraveller(want);
        if (tv.active) {
          const dd = Math.hypot(H.pos.x - tv.n.x, H.pos.z - tv.n.z);
          if (!tv.called && dd < TRV.callR) {
            tv.called = true;
            d.banner?.(TRV.call[0], TRV.call[1], 2.4);
            d.sfx?.talk164?.();
            d.log?.('story218 traveller calls');
          }
          if (dd < 60) tv.npcs.update(dt, st.t, H.pos);
          const D = dialogue();
          if (tv.called && dd > TRV.leaveR && !(D && D.isOpen && D.who === tv.n)) {
            tv.gone = true; s.ev = 1;
            setTraveller(false);
            d.save('story218 traveller ' + (tv.talked ? 'met' : 'passed'));
            d.log?.('story218 traveller gone (' + (tv.talked ? 'talked' : 'passed by') + ')');
          }
        }
      }
    },
    info() {
      const H = d.hunter(), s = S();
      return { on: T.on, built: st.built, found: s.found.slice(), heard: s.heard.slice(), ev: s.ev, gift: s.gift, near: nearest()?.id || null,
        traveller: tv.n ? { active: tv.active, called: tv.called, talked: tv.talked, gone: tv.gone, x: tv.n.x, z: tv.n.z, vis: tv.group.visible, col: tv.colIn } : null,
        pieces: pieces.map((p) => ({ id: p.id, x: p.x, y: +p.y.toFixed(2), z: p.z, found: found(p), vis: p.group.visible, d: H ? +Math.hypot(p.x - H.pos.x, p.z - H.pos.z).toFixed(1) : null })) };
    },
  };
  if (typeof window !== 'undefined') window.__story218 = api;
  return api;
}
