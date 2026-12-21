import * as THREE from 'three';
import { FIELD218_PLACES, restKey, forgeKey, restById, yawsToward } from './field218-data.js';
export const FIELD218 = {
  on: typeof location === 'undefined' || !/[?&]field218=0\b/.test(location.search),
  findR: 9,
  restR: 2.4,
  forgeR: 2.7,
  reachY: 1.5,
  markR: 40, markIn: 5,
  markOp: [0.12, 0.5],
  showR: 150,
  fade: { in: 0.35, hold: 0.6, out: 0.7, peak: 0.86 },
  ember: { r: 24, every: 0.4 },
  toast: 2.6,
  fire: 0.9, seat: 0.95, stores: 0.55, forge: 0.82, tub: 0.8,
  level: 0.3,
};
const PROMPT = {
  rest: '<kbd>F</kbd> 休む（記録）',
  forge: '<kbd>F</kbd> 野鍛冶を使う',
  danger: '獣の気配が近い。ここでは休めない',
};
const OP = Array.from({ length: 21 }, (_, i) => String(i / 20));
const opStr = (v) => OP[Math.max(0, Math.min(20, Math.round((Number.isFinite(v) ? v : 0) * 20)))];
export function createField218(d) {
  const T = FIELD218;
  const places = [];
  const tmp = new THREE.Vector3();
  const st = { rest: null, toastT: 0, visT: 0, emberT: 0, near: null, nearKind: '', obIn: null, obOut: null, obKey: '' };
  const emberOpt = { speed: 0.35, up: 1.3, spread: 0.18 };
  let fadeEl = null, toastEl = null;
  const ground = (x, z) => { const y = d.heightAt(x, z); return Number.isFinite(y) ? y : 0; };
  const put = (file, name, x, z, ry, s, parent) => {
    let o = null;
    try { o = d.part(d.assets, file, name); } catch (e) { d.log?.('field218 no ' + name + ': ' + e.message); return null; }
    o.name = name + '218';
    o.position.set(x, ground(x, z) - 0.06, z);
    o.rotation.y = ry; o.scale.setScalar(s);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    parent.add(o);
    return o;
  };
  let now298 = null;
  const collide = (x, z, r) => { d.colliders.push(now298 ? { x, z, r, low: true, f218: true, f298: true } : { x, z, r, low: true, f218: true }); };
  const free = (x, z, r) => (now298 && now298.clear ? now298.clear(x, z, r) : d.colliders.every((c) => c.f218 || Math.hypot(c.x - x, c.z - z) > c.r + r));
  function besideFire(x, z, ux, uz, dist, turns, r, avoid = null) {
    const y0 = ground(x, z);
    for (const a of turns) {
      const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
      const px = x + vx * dist, pz = z + vz * dist;
      if (avoid && Math.hypot(px - avoid[0], pz - avoid[1]) < 1.2) continue;
      if (Math.abs(ground(px, pz) - y0) <= T.level && free(px, pz, r)) return [px, pz, vx, vz];
    }
    return null;
  }
  function makeRest(r) {
    const [x, z] = r.at, [sx, sz] = r.spot;
    const g = new THREE.Group(); g.name = 'rest218:' + r.id;
    let ux = x - sx, uz = z - sz; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    put('camp', 'Campfire', x, z, Math.atan2(ux, uz), T.fire, g);
    collide(x, z, 0.46);
    const L = besideFire(x, z, ux, uz, 1.25, [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1], 0.7);
    if (L) {
      const [lx, lz, vx, vz] = L, px = -vz, pz = vx;
      put('camp', 'SeatLog', lx, lz, Math.atan2(px, pz), T.seat, g);
      collide(lx + px * 0.45, lz + pz * 0.45, 0.32); collide(lx - px * 0.45, lz - pz * 0.45, 0.32);
    }
    const B = besideFire(x, z, ux, uz, 1.35, [1.57, -1.57, 2.3, -2.3, 0.9, -0.9], 0.45, L);
    if (B) {
      const [bx, bz] = B;
      put('camp', 'Supplies', bx, bz, Math.atan2(x - bx, z - bz), T.stores, g);
      collide(bx, bz, 0.36);
    }
    d.scene.add(g);
    const at = new THREE.Vector3(x, ground(x, z), z), spot = new THREE.Vector3(sx, ground(sx, sz), sz);
    const y = yawsToward(sx, sz, r.face[0], r.face[1]);
    return { kind: 'rest', id: r.id, key: restKey(r.id), name: r.name, at, spot, yaw: y.camYaw, facing: y.facing, group: g,
      ember: new THREE.Vector3(x, at.y + 0.25, z), el: null, span: null, shownD: -1, shown: false, op: -1 };
  }
  function makeForge(f) {
    const [ax, az] = f.at, [fx, fz] = f.forge;
    const g = new THREE.Group(); g.name = 'forge218:' + f.id;
    put('camp', 'Anvil', ax, az, Math.atan2(ax - fx, az - fz), 1, g);
    collide(ax, az, 0.45);
    const fo = put('camp', 'Forge', fx, fz, Math.atan2(ax - fx, az - fz) - 0.25, T.forge, g);
    collide(fx, fz, 0.9 * T.forge);
    let ux = ax - fx, uz = az - fz; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const tx = ax + uz * 1.25 + ux * 0.4, tz = az - ux * 1.25 + uz * 0.4;
    put('camp', 'QuenchTub', tx, tz, Math.atan2(ux, uz), T.tub, g);
    collide(tx, tz, 0.4 * T.tub);
    d.scene.add(g);
    const anvil = new THREE.Vector3(ax, ground(ax, az), az), forge = new THREE.Vector3(fx, ground(fx, fz), fz);
    const p = { kind: 'forge', id: f.id, key: forgeKey(f.id), name: f.name, at: anvil, anvil, forge, obj: fo, group: g, field: true,
      ember: new THREE.Vector3(fx, forge.y + 0.5, fz), el: null, span: null, shownD: -1, shown: false, op: -1, mouth: null };
    return p;
  }
  function build() {
    if (!T.on) return;
    for (const r of FIELD218_PLACES.rests) if (!r.outer298) places.push(makeRest(r));
    for (const f of FIELD218_PLACES.forges) if (!f.outer298) places.push(makeForge(f));
    resync298();
    fadeEl = d.$('fade218'); toastEl = d.$('toast218');
    d.log?.('field218: ' + places.length + ' places');
  }
  function resync298() {
    if (!T.on) return;
    for (let i = places.length - 1; i >= 0; i--) if (places[i].outer298) { d.scene.remove(places[i].group); if (places[i].el) places[i].el.remove(); places.splice(i, 1); }
    for (let i = d.colliders.length - 1; i >= 0; i--) if (d.colliders[i].f298) d.colliders.splice(i, 1);
    for (const r of FIELD218_PLACES.rests) if (r.outer298) { now298 = r; places.push(Object.assign(makeRest(r), { outer298: true })); }
    for (const f of FIELD218_PLACES.forges) if (f.outer298) { now298 = f; places.push(Object.assign(makeForge(f), { outer298: true })); }
    now298 = null;
  }
  const found = (p) => d.G.f218.found.includes(p.key);
  const dist2 = (p, x, z) => (p.at.x - x) ** 2 + (p.at.z - z) ** 2;
  function nearest() {
    const H = d.hunter();
    if (!T.on || !H) return null;
    let best = null, bd = Infinity;
    for (const p of places) {
      const R = p.kind === 'rest' ? T.restR : T.forgeR, q = dist2(p, H.pos.x, H.pos.z);
      if (q < R * R && q < bd) {
        if (Math.abs(H.pos.y - p.at.y) > T.reachY) continue;
        bd = q; best = p;
      }
    }
    return best;
  }
  function toast(title, sub) {
    if (!toastEl) return;
    toastEl.innerHTML = `<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}`;
    toastEl.classList.add('on');
    st.toastT = T.toast;
  }
  function discover(p) {
    d.G.f218.found.push(p.key);
    toast(`${p.kind === 'rest' ? '休み処' : '野鍛冶'}「${p.name}」`, p.kind === 'rest' ? 'F で休むと、ここに記録できる' : 'F で、ここでも武器を鍛えられる');
    d.sfx?.pickup?.();
    d.save('field218 found ' + p.key);
    d.log?.('field218 found ' + p.key);
  }
  function beginRest(p, onRest) {
    const H = d.hunter();
    if (!H || st.rest) return false;
    if (d.danger()) { toast('休めない', '獣の気配が近い'); return true; }
    st.rest = { p, t: 0, done: false, onRest };
    H.vel.set(0, 0, 0);
    const f = Math.atan2(p.at.x - H.pos.x, p.at.z - H.pos.z);
    if (Number.isFinite(f)) H.facing = f;
    d.sfx?.at?.(p.at.x, p.at.z)?.crackle?.(0.8);
    d.log?.('field218 rest at ' + p.key);
    return true;
  }
  function finishRest(p) {
    const H = d.hunter();
    if (H && H.state !== 'dead') { H.hp = H.maxHp; H.st = H.maxSt; }
    const F = d.G.f218, prevRest = F.rest, prevPos = F.pos;
    F.rest = p.key; F.pos = { x: Math.round(p.spot.x * 100) / 100, z: Math.round(p.spot.z * 100) / 100 };
    if (!F.found.includes(p.key)) F.found.push(p.key);
    if (d.save('field218 rest ' + p.key) === false) {
      F.rest = prevRest; F.pos = prevPos;
      toast('記録できませんでした', '体力は戻った　もう一度休んで記録');
      return;
    }
    d.sfx?.rareGlint?.();
    toast('記録しました', `休み処「${p.name}」　体力が戻った`);
  }
  function updateRest(dt, H) {
    const R = st.rest;
    if (!R) return;
    const fallen = !H || H.state === 'dead' || H.hp <= 0;
    if (!R.done && (fallen || d.danger())) {
      st.rest = null;
      if (fadeEl) fadeEl.style.opacity = '0';
      if (!fallen) toast('休みを中断した', '獣の気配が近い');
      return;
    }
    const F = T.fade;
    R.t += dt > 0 ? dt : 0;
    if (!R.done && R.t >= F.in) {
      R.done = true;
      R.onRest?.();
      finishRest(R.p);
    }
    const t = R.t, k = t < F.in ? t / F.in : t < F.in + F.hold ? 1 : 1 - (t - F.in - F.hold) / F.out;
    if (fadeEl) fadeEl.style.opacity = opStr(Math.max(0, k) * F.peak);
    if (t >= F.in + F.hold + F.out) { st.rest = null; if (fadeEl) fadeEl.style.opacity = '0'; }
  }
  function updateMarks(dt, quiet) {
    const H = d.hunter();
    for (const p of places) {
      let show = false, dd = 0;
      if (!quiet && found(p) && H) {
        dd = Math.sqrt(dist2(p, H.pos.x, H.pos.z));
        show = dd < T.markR && dd > T.markIn;
      }
      if (show && !p.el) {
        p.el = document.createElement('div'); p.el.className = 'marker f218 ' + p.kind;
        p.el.innerHTML = '<span></span>'; p.span = p.el.firstChild; d.labels.appendChild(p.el);
      }
      if (!p.el) continue;
      if (show) {
        const y = p.at.y + (p.kind === 'rest' ? 1.6 : 2.0);
        const v = d.project(tmp.set(p.at.x, y, p.at.z), p.el, false);
        if (!v) { if (p.shown) { p.shown = false; } continue; }
        if (!p.shown) { p.shown = true; p.el.style.display = ''; }
        const m = Math.round(dd);
        if (m !== p.shownD) { p.shownD = m; p.span.textContent = (p.kind === 'rest' ? '休み処 ' : '野鍛冶 ') + m + 'm'; }
        const o = T.markOp[0] + (T.markOp[1] - T.markOp[0]) * Math.min(1, Math.max(0, (dd - T.markIn) / (T.markR - T.markIn)));
        const os = opStr(o);
        if (os !== p.op) { p.op = os; p.el.style.opacity = os; }
      } else if (p.shown || p.el.style.display !== 'none') { p.shown = false; p.el.style.display = 'none'; }
    }
  }
  const api = {
    T, places,
    get busy() { return !!st.rest; },
    build, resync298,
    forgeNear() { const p = nearest(); return p && p.kind === 'forge' ? p : null; },
    near227() { return nearest(); },
    forgeDist(x, z) { let b = Infinity; for (const p of places) if (p.kind === 'forge') b = Math.min(b, Math.sqrt(dist2(p, x, z))); return b; },
    prompt() {
      if (!T.on || st.rest) return '';
      const p = nearest();
      if (!p) return '';
      if (p.kind === 'forge') return PROMPT.forge;
      return d.danger() ? PROMPT.danger : PROMPT.rest;
    },
    interact(onRest) {
      if (!T.on || st.rest) return !!st.rest;
      const p = nearest();
      if (!p) return false;
      if (!found(p)) discover(p);
      if (p.kind === 'forge') { d.openForge(p); return true; }
      return beginRest(p, onRest);
    },
    update(dt) {
      if (!T.on) return;
      const H = d.hunter();
      if (!(dt >= 0)) dt = 0;
      updateRest(dt, H);
      if (st.toastT > 0) { st.toastT -= dt; if (st.toastT <= 0 && toastEl) toastEl.classList.remove('on'); }
      const quiet = d.quiet();
      if (H && !quiet) for (const p of places) if (!found(p) && dist2(p, H.pos.x, H.pos.z) < T.findR * T.findR) { discover(p); break; }
      updateMarks(dt, quiet);
      st.visT -= dt;
      if (st.visT <= 0) {
        st.visT = 0.5;
        const c = d.camera.position;
        for (const p of places) p.group.visible = (p.at.x - c.x) ** 2 + (p.at.z - c.z) ** 2 < T.showR * T.showR;
      }
      st.emberT -= dt;
      if (st.emberT <= 0 && H && d.particles) {
        st.emberT = T.ember.every;
        for (const p of places) {
          if (p.kind !== 'rest' || dist2(p, H.pos.x, H.pos.z) > T.ember.r * T.ember.r) continue;
          d.particles.burst('ember', p.ember, 1, emberOpt);
        }
      }
    },
    respawnPoint() {
      if (!T.on) return null;
      const r = restById(d.G.f218.rest);
      const p = r ? places.find((q) => q.kind === 'rest' && q.id === r.id) : null;
      return p ? { pos: p.spot, yaw: p.yaw, facing: p.facing, name: p.name } : null;
    },
    objective(o) {
      const H = d.hunter();
      if (!T.on || !o || !H || o.target !== d.campAnvil) return o;
      let best = null, bd = (H.pos.x - d.campAnvil.x) ** 2 + (H.pos.z - d.campAnvil.z) ** 2;
      for (const p of places) if (p.kind === 'forge' && found(p)) { const q = dist2(p, H.pos.x, H.pos.z); if (q < bd) { bd = q; best = p; } }
      if (!best) return o;
      if (st.obIn !== o || st.obKey !== best.key) {
        st.obIn = o; st.obKey = best.key;
        st.obOut = { text: o.text.replace('拠点の鍛冶台', best.name), target: best.anvil, label: '野鍛冶' };
      }
      return st.obOut;
    },
    nameOf(key) { const r = restById(key); return r ? r.name : ''; },
    counts() {
      let r = 0, f = 0, R = 0, Fn = 0;
      for (const p of places) { if (p.kind === 'rest') { R++; if (found(p)) r++; } else { Fn++; if (found(p)) f++; } }
      return { rests: r, restsAll: R, forges: f, forgesAll: Fn };
    },
    info() {
      const H = d.hunter();
      return { on: T.on, rest: d.G.f218.rest, pos: d.G.f218.pos, found: [...d.G.f218.found], resting: !!st.rest, near: nearest()?.key || null,
        places: places.map((p) => ({ key: p.key, name: p.name, x: +p.at.x.toFixed(2), y: +p.at.y.toFixed(2), z: +p.at.z.toFixed(2), d: H ? +Math.sqrt(dist2(p, H.pos.x, H.pos.z)).toFixed(1) : null, found: found(p), mark: !!(p.el && p.shown), vis: p.group.visible })) };
    },
  };
  if (typeof window !== 'undefined') window.__field218 = api;
  return api;
}
