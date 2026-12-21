import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { lakeDepthAt218, brook65At, BROOK65 } from './world.js';
import { LAKE218 } from './free218.js';
import { valleyDepth, valleyWaterLevel } from './valley-data.js';
import {
  FISH223, FISH_SPECIES, FISH_IDS, FOOD223, FOOD_IDS, FISH_MODELS, kindAt, rollSpecies, rollSize, waitFor, reelStep, cookPlan, applyCook, lairK223,
  eatWasted225, biteFish223, SEA304,
} from './fish223-data.js';
import { SEA329, TIDE329, inSea329, seaDepth329, surface329 } from './sea329.js';
import { OUT297, outerWater297, outerLand297 } from './land297-run.js';
import { isleAt303 } from './isle303.js';
import { TREE295 } from './tree295-data.js';
import { WILD237 } from './wild237-data.js';
import { fetchBuf237 } from './wild237.js';
import { FISH227, floatDrift227, floatRest227, strainCue227, CUE227, fishPrompt227, nushiToday227, dayKey227 } from './fish227.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const clamp01 = (v) => clamp(v, 0, 1);
const smooth01 = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ROD = { len: 2.15, rBase: 0.011, rTip: 0.0032, segs: 8 };
const LINE_N = 14;
async function loadModels() {
  try {
    let buf = null;
    if (WILD237.on) buf = await fetchBuf237('assets/models/fish223.glb');
    else {
      const res = await fetch('assets/models/fish223.glb?optional=1');
      if (res.status !== 200) return null;
      buf = await res.arrayBuffer();
    }
    if (!buf || buf.byteLength < 20) return null;
    const gltf = await new GLTFLoader().parseAsync(buf, 'assets/models/');
    return gltf.scene;
  } catch (e) {
    console.info('[fish223] model not used: ' + (e && e.message));
    return null;
  }
}
function ringTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.08)'); gr.addColorStop(0.88, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function skewerFish223(from, limit) {
  const ids = [], entries = Object.entries(from);
  for (let round = 0; round < limit; round++) {
    for (const [id, count] of entries) {
      if (count > round) ids.push(id);
      if (ids.length === limit) return ids;
    }
  }
  return ids;
}
export async function createFish223(d) {
  const T = FISH223;
  if (!T.on) return null;
  const src = await loadModels();
  const H0 = () => d.hunter();
  const gear = new THREE.Group(); gear.name = 'Fish223 Gear'; gear.visible = false;
  d.scene.add(gear);
  const rodGeo = new THREE.CylinderGeometry(ROD.rTip, ROD.rBase, ROD.len, 6, ROD.segs * 2, false);
  rodGeo.translate(0, ROD.len / 2, 0);
  {
    const pos = rodGeo.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / ROD.len, node = Math.abs(((y * ROD.segs) % 1) - 0.5) > 0.46 ? 0.72 : 1, tip = 1 - 0.25 * y;
      col[i * 3] = 0.62 * node * tip; col[i * 3 + 1] = 0.53 * node * tip; col[i * 3 + 2] = 0.32 * node * tip;
    }
    rodGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const rodMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0 });
  rodMat.name = 'Fish223 Rod';
  const rod = new THREE.Mesh(rodGeo, rodMat); rod.name = 'Fish223 Rod'; rod.castShadow = true;
  gear.add(rod);
  const prof = [[0, -0.05], [0.004, -0.046], [0.012, -0.02], [0.016, 0], [0.013, 0.016], [0.006, 0.028], [0.002, 0.05], [0, 0.052]].map(([x, y]) => new THREE.Vector2(x, y));
  const floatGeo = new THREE.LatheGeometry(prof, 10);
  {
    const pos = floatGeo.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i), red = y > 0.004;
      col[i * 3] = red ? 0.62 : 0.86; col[i * 3 + 1] = red ? 0.1 : 0.84; col[i * 3 + 2] = red ? 0.07 : 0.78;
    }
    floatGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const floatMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0 });
  floatMat.name = 'Fish223 Float';
  const flt = new THREE.Mesh(floatGeo, floatMat); flt.name = 'Fish223 Float'; flt.scale.setScalar(1.3);
  gear.add(flt);
  const lineArr = new Float32Array(LINE_N * 3);
  const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.BufferAttribute(lineArr, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0x2a2a26, transparent: true, opacity: 0.75 });
  lineMat.name = 'Fish223 Line';
  const line = new THREE.Line(lineGeo, lineMat); line.name = 'Fish223 Line'; line.frustumCulled = false;
  gear.add(line);
  const ringMatBase = new THREE.MeshBasicMaterial({ map: ringTex(), color: 0xe8eeec, transparent: true, opacity: 0, depthWrite: false });
  const ringGeo = new THREE.PlaneGeometry(1, 1); ringGeo.rotateX(-Math.PI / 2);
  const rings = [];
  for (let i = 0; i < 4; i++) {
    const m = ringMatBase.clone(); m.name = 'Fish223 Ring';
    const r = new THREE.Mesh(ringGeo, m); r.name = 'Fish223 Ring'; r.visible = false; r.renderOrder = 2;
    d.scene.add(r);
    rings.push({ mesh: r, t: 9, life: 1, size: 1, k: 0 });
  }
  let ringNext = 0;
  function ring(x, y, z, size, k = 1, life = 1.1) {
    if (!Number.isFinite(x + y + z)) return;
    const R = rings[ringNext]; ringNext = (ringNext + 1) % rings.length;
    R.mesh.position.set(x, y + 0.012, z); R.t = 0; R.life = life; R.size = size; R.k = k; R.mesh.visible = true;
  }
  function ringsStep(dt) {
    for (const R of rings) {
      if (!R.mesh.visible) continue;
      R.t += dt;
      const u = R.t / R.life;
      if (u >= 1) { R.mesh.visible = false; R.mesh.material.opacity = 0; continue; }
      R.mesh.scale.setScalar(R.size * (0.25 + 1.1 * Math.sqrt(u)));
      R.mesh.material.opacity = 0.55 * R.k * (1 - u);
    }
  }
  const MOD = {};
  if (src) {
    for (const name of FISH_MODELS) {
      const n = src.getObjectByName(name);
      if (!n) continue;
      let mesh = null; n.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
      if (!mesh) continue;
      const g = mesh.geometry; g.computeBoundingBox();
      const bb = g.boundingBox, ext = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z];
      const ax = ext.indexOf(Math.max(...ext)), keyOf = ['x', 'y', 'z'][ax];
      const pos = g.attributes.position, lo = bb.min[keyOf], span = ext[ax];
      let wLo = 0, wHi = 0;
      const across = ax === 0 ? 2 : 0;
      for (let i = 0; i < pos.count; i++) {
        const v = (pos.getComponent(i, ax) - lo) / span, w = Math.abs(pos.getComponent(i, across));
        if (v < 0.15) wLo = Math.max(wLo, w); else if (v > 0.85) wHi = Math.max(wHi, w);
      }
      MOD[name] = { mesh, axis: ax, head: wHi >= wLo ? 1 : -1, len: span, thin: ext.indexOf(Math.min(...ext)) };
      mesh.castShadow = true;
    }
  }
  const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpV3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  function makeFish(name) {
    const M = MOD[name];
    if (!M) return null;
    const holder = new THREE.Group(); holder.name = 'Fish223 ' + name;
    const m = M.mesh.clone();
    m.material = Array.isArray(M.mesh.material) ? M.mesh.material.map((x) => x.clone()) : M.mesh.material.clone();
    m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1);
    tmpV.copy(AX[M.axis]).multiplyScalar(M.head);
    m.quaternion.setFromUnitVectors(tmpV, UP);
    holder.add(m);
    { const q = AX[M.thin].clone().applyQuaternion(m.quaternion); holder.userData.flank = Math.atan2(q.x, q.z); }
    holder.userData.mats = [m.material].flat();
    holder.userData.base = holder.userData.mats.map((x) => (x.color ? x.color.clone() : null));
    return holder;
  }
  const shown = {};
  for (const name of FISH_MODELS) { const h = makeFish(name); if (h) { h.visible = false; d.scene.add(h); shown[name] = h; } }
  function tint(holder, rgb, roast = 0) {
    const U = holder.userData;
    for (let i = 0; i < U.mats.length; i++) {
      const m = U.mats[i], b = U.base[i];
      if (!m.color || !b) continue;
      m.color.setRGB(b.r * rgb[0], b.g * rgb[1], b.b * rgb[2]);
      if (roast > 0) m.color.lerp(tmpCol.setRGB(0.36, 0.2, 0.09), clamp01(roast) * 0.55);
    }
  }
  const tmpCol = new THREE.Color();
  const stickGeo = new THREE.CylinderGeometry(0.005, 0.007, 0.7, 5); stickGeo.translate(0, 0.35, 0);
  const stickMat = new THREE.MeshStandardMaterial({ color: 0x6b5236, roughness: 0.8 }); stickMat.name = 'Fish223 Stick';
  const skewers = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.name = 'Fish223 Skewer'; g.visible = false;
    const stick = new THREE.Mesh(stickGeo, stickMat); g.add(stick);
    const fishes = {};
    for (const name of FISH_MODELS) { const h = makeFish(name); if (h) { h.visible = false; h.position.y = 0.36; g.add(h); fishes[name] = h; } }
    d.scene.add(g);
    skewers.push({ g, fishes, on: null, tint: [1, 1, 1] });
  }
  const W0 = { source: '', depth: -9, W: 0 };
  function waterAt(x, z, out = W0) {
    out.source = ''; out.depth = -9; out.W = 0;
    if (!Number.isFinite(x + z)) return out;
    if (OUT297.on && x > OUT297.x0) {
      if (!SEA304.on) return out;
      const w = outerWater297(x, z);
      if (w.depth > 0 && w.kind) { const L = w.kind === 1 ? outerLand297() : null; out.source = w.kind === 2 ? 'oriver' : w.kind === 3 ? 'opond' : L && isleAt303(L.isles303, x, z, SEA304.isle) ? 'offing' : 'sea'; out.depth = w.depth; out.W = w.y; }
      return out;
    }
    if (inSea329(x, z)) {
      const ds = SEA304.on ? seaDepth329(x, z) : 0;
      if (ds > 0) { out.source = x < SEA329.isle.x + SEA329.isle.r + 12 ? 'offing' : 'sea'; out.depth = ds; out.W = surface329(x, z, TIDE329.clock); }
      return out;
    }
    if (LAKE218.on && Number.isFinite(LAKE218.W)) {
      const dl = lakeDepthAt218(x, z);
      if (dl > 0) { out.source = 'lake'; out.depth = dl; out.W = LAKE218.W; return out; }
    }
    if (z > BROOK65.fineZ[0] && z < BROOK65.fineZ[1]) {
      const b = brook65At(x, z);
      if (b.depth > 0) { out.source = 'brook'; out.depth = b.depth; out.W = b.W; return out; }
    }
    if (z > 120) {
      const dv = valleyDepth(x, z);
      if (dv > 0) { out.source = 'valley'; out.depth = dv; out.W = valleyWaterLevel(z); return out; }
    }
    return out;
  }
  const WQ = { source: '', depth: -9, W: 0 };
  const spot = { x: 0, z: 0, W: 0, kind: '', face: 0, d: 0, ok: false };
  function castPoint(H) {
    spot.ok = false;
    if (!H) return null;
    const me = waterAt(H.pos.x, H.pos.z, WQ);
    if (me.source && me.depth > T.standMax) return null;
    for (const turn of T.turns) {
      const f = H.facing + turn, sx = Math.sin(f), sz = Math.cos(f);
      for (let r = T.castMin; r <= T.castMax + 1e-6; r += T.castStep) {
        const w = waterAt(H.pos.x + sx * r, H.pos.z + sz * r, WQ);
        const kind = kindAt(w.source, H.pos.z + sz * r);
        if (!kind || !(w.depth >= T.minDepth[kind])) continue;
        let rr = Math.min(T.castMax, r + T.reachOut);
        const w2 = waterAt(H.pos.x + sx * rr, H.pos.z + sz * rr, WQ);
        if (!(w2.source && w2.depth >= T.minDepth[kind] * 0.6)) rr = r;
        const w3 = waterAt(H.pos.x + sx * rr, H.pos.z + sz * rr, WQ);
        if (!w3.source) continue;
        spot.x = H.pos.x + sx * rr; spot.z = H.pos.z + sz * rr; spot.W = w3.W; spot.kind = kindAt(w3.source, spot.z); spot.face = f; spot.d = rr; spot.ok = true;
        return spot;
      }
    }
    return null;
  }
  const st = {
    phase: '', pt: 0, checkT: 0, can: false,
    waitT: 0, nibbles: 0, nibbleT: 0, nibbleAt: [], lastNibble: 9, biteT: 0,
    id: '', cm: 0, R: { p: 0, k: 0, surge: 0 }, tapT: 0, tickT: 0, strainT: 0,
    landT: 0, shownFish: null, fx: 0, fz: 0, fy: 0, dip: 0, dipV: 0,
    sx: 0, sz: 0, sW: 0, kind: '', lair: 0, lairD: 99,
    threat: 0, warnedLair: false, nushiDone: {}, rerig: 0,
    cook: null, eat: null,
    hud: null, bar: null, barFill: null, barTxt: null, barShown: false, barW: '', barCls: '',
    clk: false, caught: 0, lost: 0, missed: 0, early: 0, serpentUp: 0,
    dseed: 0, lean: 0, ddx: 0, ddz: 0, cueEl: null, cue: '-', held: false, lie: 0,
  };
  const D227 = { x: 0, z: 0 }, R227 = { y: 0, lie: 0, wet: true };
  const F3 = () => { const H = H0(); return H && H.f223 ? H.f223 : null; };
  function hudEl() {
    if (st.hud || typeof document === 'undefined') return st.hud;
    const el = document.createElement('div'); el.id = 'fish223';
    el.innerHTML = '<div class="f223bar"><i></i><b></b></div><span class="f223t"></span>' + (FISH227.on ? '<em class="f227c"></em>' : '');
    if (FISH227.on) el.classList.add('f227');
    document.body.appendChild(el);
    st.hud = el; st.bar = el.querySelector('.f223bar'); st.barFill = el.querySelector('.f223bar i'); st.barTxt = el.querySelector('.f223t');
    st.cueEl = el.querySelector('.f227c');
    return el;
  }
  function showBar(on) {
    const el = hudEl();
    if (!el || st.barShown === on) return;
    st.barShown = on; el.classList.toggle('on', on);
  }
  function setBar(k, p) {
    if (!st.barFill) return;
    const w = Math.round(clamp01(k) * 50) * 2 + '%';
    if (w !== st.barW) { st.barW = w; st.barFill.style.width = w; }
    const cls = k >= T.reel.warn ? 'hot' : '';
    if (cls !== st.barCls) { st.barCls = cls; st.bar.className = 'f223bar ' + cls; }
    const txt = Math.round(clamp01(p) * 10);
    if (st.barTxt.dataset.p !== String(txt)) { st.barTxt.dataset.p = String(txt); st.barTxt.textContent = '寄せ ' + '■'.repeat(txt) + '□'.repeat(10 - txt); }
    if (st.cueEl) {
      const cue = strainCue227(k, st.held, st.R.surge, T.reel.warn);
      if (cue !== st.cue) { st.cue = cue; st.cueEl.textContent = CUE227[cue]; st.cueEl.className = 'f227c ' + cue; }
    }
  }
  const H2 = (x, z) => fin(d.heightAt(x, z));
  function nushiSaved() {
    const today = FISH227.on ? dayKey227(new Date()) : '';
    for (const id of FISH_IDS) if (FISH_SPECIES[id].nushi && FISH_SPECIES[id].w[st.kind] && (st.nushiDone[id] || (FISH227.on && nushiToday227(d.G.fish, id, today)))) return true;
    return false;
  }
  const light = () => ({ dusk: !!(d.dusk && d.dusk()), rain: !!(d.rain && d.rain()), lair: st.lair, nushiToday: nushiSaved() });
  function serpentInfo() {
    const S = d.serpent && d.serpent();
    const H = H0();
    st.lair = 0; st.lairD = 99;
    if (!S || !S.lair223 || !H || st.kind !== 'lake') return null;
    st.lairD = Math.hypot(st.sx - S.lair223.x, st.sz - S.lair223.z);
    st.lair = lairK223(st.lairD);
    return S;
  }
  function begin() {
    const H = H0();
    if (!H || H.state !== 'move' || !castPoint(H)) return false;
    if (d.danger && d.danger()) { d.toast?.('竿を出せない', '獣の気配が近い'); return true; }
    st.sx = spot.x; st.sz = spot.z; st.sW = spot.W; st.kind = spot.kind;
    if (!H.startFish223(spot.face, 'cast')) return false;
    st.phase = 'cast'; st.pt = 0; st.threat = 0; st.R.p = 0; st.R.k = 0; st.R.surge = 0;
    gear.visible = true; flt.visible = false;
    d.sfx?.fishCast223?.(0.9);
    const S = serpentInfo();
    if (S && st.lairD < T.serpent.lairR && !st.warnedLair) { st.warnedLair = true; d.toast?.('葦がなぎ倒された岸', '長居すると、何かが寄ってくるかもしれない'); }
    d.log?.(`fish223 cast at ${st.sx.toFixed(1)},${st.sz.toFixed(1)} (${st.kind}${st.lair > 0 ? ', lair ' + st.lairD.toFixed(1) + ' m' : ''})`);
    return true;
  }
  function settle() {
    st.phase = 'wait'; st.pt = 0;
    serpentInfo();
    st.waitT = waitFor(light());
    const n = Math.round(rnd(T.nibbles));
    st.nibbleAt.length = 0;
    let t = st.waitT;
    for (let i = 0; i < n; i++) { t -= rnd(T.nibbleGap); if (t > 0.8) st.nibbleAt.push(t); }
    st.fx = st.sx; st.fz = st.sz; st.fy = st.sW;
    flt.visible = true;
    ring(st.sx, st.sW, st.sz, 0.5, 0.8);
    if (FISH227.on) { st.dip = FISH227.land.dip; st.dipV = 0; st.lean = FISH227.land.lean; st.dseed = Math.random() * 6.28; st.ddx = 0; st.ddz = 0; }
    const f = F3(); if (f) { f.phase = 'wait'; f.pt = 0; }
  }
  function end(why, quiet = false) {
    if (!st.phase) return;
    const H = H0();
    if (st.phase === 'cook' && st.cook) for (const s of skewers) s.g.visible = false;
    st.phase = ''; st.cook = null; st.threat = 0;
    gear.visible = false; flt.visible = false;
    for (const n of FISH_MODELS) if (shown[n]) shown[n].visible = false;
    showBar(false);
    if (H && H.state === 'fish223') H.endFish223();
    if (!quiet && why) d.log?.('fish223 end: ' + why);
  }
  function interrupt(why) {
    const n = st.cook?.plan.n;
    const danger = why === 'danger';
    end(why);
    if (n) {
      d.toast?.(danger ? '獣の気配で魚焼きを中断' : '焼くのをやめた',
        `焼きかけの${n}匹は無事。${danger ? '安全になったら ' : ''}<kbd>I</kbd> 魚籠で焼き直す`);
    } else {
      d.toast?.('竿を上げた', danger ? '獣の気配が近い' : '');
    }
  }
  function splashRisk(k) {
    const S = serpentInfo();
    if (!S || st.threat > 0 || !(st.lair > 0) || !S.lurking223) return;
    if (Math.random() < k * st.lair) {
      st.threat = T.serpent.warnT;
      d.toast?.('湖面が大きく泡立った', '何かが深みから上がってくる');
      d.log?.('fish223 serpent stirs (lair ' + st.lairD.toFixed(1) + ' m)');
    }
  }
  function bite() {
    st.id = rollSpecies(st.kind, light());
    if (!st.id) { st.waitT = waitFor(light()); return; }
    st.phase = 'bite'; st.pt = 0; st.biteT = FISH_SPECIES[st.id].win;
    st.dip = -0.08; st.dipV = 0;
    const f = F3(); if (f) { f.phase = 'bite'; f.pt = 0; }
    const big = !!(FISH_SPECIES[st.id].nushi);
    d.sfx?.at?.(st.fx, st.fz)?.fishPlop223?.(1.1, true);
    ring(st.fx, st.sW, st.fz, big ? 1.4 : 0.8, 1);
    splashRisk(T.serpent.perSplash * 0.5);
  }
  function hook() {
    st.phase = 'reel'; st.pt = 0; st.R.p = 0; st.R.k = T.reel.startTension; st.R.surge = 0; st.tapT = 0;
    st.cm = rollSize(st.id);
    const f = F3(); if (f) { f.phase = 'reel'; f.pt = 0; f.jerk = 1; }
    d.sfx?.fishHook223?.(1);
    d.particles?.burst('spray', tmpV.set(st.fx, st.sW + 0.05, st.fz), 6, { speed: 1.4, up: 1.8, spread: 0.2 });
    ring(st.fx, st.sW, st.fz, 1.0, 1);
    showBar(true);
    d.log?.(`fish223 hooked ${st.id} ${st.cm} cm`);
  }
  function landed() {
    const id = st.id, S = FISH_SPECIES[id], H = H0();
    st.phase = 'land'; st.pt = 0; st.landT = !SEA304.on ? T.landT : S.nushi ? 2.8 : st.cm > 40 ? 1.9 : 1.5;
    const f = F3(); if (f) { f.phase = 'land'; f.pt = 0; f.strain = 0; }
    showBar(false);
    d.G.inv[id] = fin(d.G.inv[id]) + 1;
    if (!d.G.fish || typeof d.G.fish !== 'object') d.G.fish = { best: {} };
    if (!d.G.fish.best || typeof d.G.fish.best !== 'object') d.G.fish.best = {};
    const prev = fin(d.G.fish.best[id]), rec = st.cm > prev;
    if (rec) d.G.fish.best[id] = st.cm;
    if (S.nushi) st.nushiDone[id] = true;
    if (S.nushi && FISH227.on) {
      if (!d.G.fish.day || typeof d.G.fish.day !== 'object' || Array.isArray(d.G.fish.day)) d.G.fish.day = {};
      d.G.fish.day[id] = dayKey227(new Date());
    }
    d.map?.()?.killed?.('fish:' + id);
    st.caught++;
    const sh = shown[S.model];
    if (sh) { tint(sh, S.tint); sh.scale.setScalar(st.cm / 100); sh.visible = true; st.shownFish = sh; }
    d.sfx?.at?.(st.fx, st.fz)?.critSplash219?.(0.7, st.cm > 40);
    d.particles?.burst('spray', tmpV.set(st.fx, st.sW + 0.05, st.fz), st.cm > 40 ? 12 : 7, { speed: 1.8, up: 2.2, spread: 0.3 });
    ring(st.fx, st.sW, st.fz, st.cm > 40 ? 1.6 : 1.0, 1);
    d.toast?.(S.nushi ? `${S.name}を釣り上げた！` : `${S.name}を釣った`, `${st.cm} cm${rec && prev > 0 ? '　いちばんの大物' : ''}　<kbd>I</kbd> 魚籠`);
    if (H) d.addFloat?.('+1 ' + S.name, tmpV2.copy(H.pos).setY(H.pos.y + 2.0), 'loot');
    splashRisk(T.serpent.perSplash);
    d.log?.(`fish223 landed ${id} ${st.cm} cm (${st.kind})`);
    d.caught?.(id, st.cm, 'rod');
    d.save?.('fish223 ' + id);
  }
  function lost(why) {
    st.lost++;
    d.sfx?.fishLost223?.(1);
    showBar(false);
    d.toast?.(why === 'snap' ? '糸が切れた' : '逃げられた', why === 'snap' ? '張りすぎた。強く引かれたら手を離す' : '');
    d.log?.(`fish223 lost ${st.id} (${why})`);
    if (why === 'snap') { end('snap'); return; }
    settle();
  }
  function press() {
    if (!T.on) return false;
    const f = F3();
    if (!st.phase) return false;
    if (st.phase === 'cast' || st.phase === 'land' || st.phase === 'cook') return true;
    if (st.phase === 'wait') {
      if (f) f.jerk = 0.7;
      d.sfx?.fishHook223?.(0.5);
      st.early++;
      st.waitT += rnd(T.early.spook);
      d.toast?.(st.lastNibble < 0.5 ? '早すぎた' : '何も掛かっていない', st.lastNibble < 0.5 ? '浮きが沈みこむまで待つ' : '');
      return true;
    }
    if (st.phase === 'bite') { hook(); return true; }
    if (st.phase === 'reel') { st.tapT = T.reel.tap; return true; }
    return true;
  }
  function restNear(origin) {
    const Fd = d.field && d.field();
    const H = H0();
    if (!Fd || !H || !Fd.places) return null;
    const R = (Fd.T ? Fd.T.restR : 2.4) + T.cook.reach;
    let best = null, bd = R * R;
    for (const p of Fd.places) {
      if (p.kind !== 'rest') continue;
      if (origin && (p.at.x !== origin.x || p.at.z !== origin.z)) continue;
      const q = (p.at.x - H.pos.x) ** 2 + (p.at.z - H.pos.z) ** 2;
      if (q < bd) { bd = q; best = p; }
    }
    return best;
  }
  const rawCount = () => { let n = 0; for (const id of FISH_IDS) if (FISH_SPECIES[id].meal) n += fin(d.G.inv[id]); return n; };
  const batch = id => cookPlan(id ? { [id]: d.G.inv[id] } : d.G.inv);
  function cook(id) {
    const H = H0(), p = restNear();
    if (!T.on || !H || !p || st.phase || H.state !== 'move') return false;
    const plan = batch(id);
    if (!plan.n) { d.toast?.('焼く魚がない', '水辺で釣ってくる'); return true; }
    if (d.danger && d.danger()) {
      d.toast?.('焼いていられない',
        `獣が近い。生魚${plan.n}匹は無事。安全になったら <kbd>I</kbd> 魚籠で焼く`);
      return true;
    }
    const face = Math.atan2(p.at.x - H.pos.x, p.at.z - H.pos.z);
    if (!H.startFish223(face, 'cook')) return false;
    st.phase = 'cook'; st.pt = 0; st.cook = { p, plan, t: 0, sizzle: 0 };
    let i = 0;
    const ids = skewerFish223(plan.from, skewers.length);
    for (const s of skewers) {
      const S = FISH_SPECIES[ids[i]];
      s.on = null; s.g.visible = false;
      if (!S) { i++; continue; }
      const a = face + Math.PI + (i - (ids.length - 1) / 2) * 0.7;
      const x = p.at.x + Math.sin(a) * 0.5, z = p.at.z + Math.cos(a) * 0.5;
      s.g.position.set(x, H2(x, z) - 0.05, z);
      s.g.rotation.set(0, a, 0); s.g.rotateX(-0.42);
      for (const n of FISH_MODELS) if (s.fishes[n]) s.fishes[n].visible = n === S.model;
      const h = s.fishes[S.model];
      if (h) { tint(h, S.tint); h.scale.setScalar(Math.min(0.34, (S.cm[0] + S.cm[1]) / 200)); }
      s.on = h; s.tint = S.tint; s.g.visible = true;
      i++;
    }
    d.sfx?.at?.(p.at.x, p.at.z)?.crackle?.(0.6);
    d.log?.(`fish223 cook ${plan.n} at ${p.key}`);
    return true;
  }
  const sizzleBeats = [0, 0.34, 0.54, 0.65];
  const sizzleLevels = [0.55, 0.65, 0.72, 0.9];
  function cookStep(dt) {
    const C = st.cook;
    if (!C) return;
    if (!restNear(C.p.at)) {
      end('away');
      d.toast?.('火から離れたので魚焼きを中断', `生魚${C.plan.n}匹は無事。火のそばで <kbd>I</kbd> 魚籠から焼き直す`);
      return;
    }
    C.t += dt;
    const u = C.t / T.cook.cookT;
    for (const s of skewers) if (s.on && s.g.visible) tint(s.on, s.tint, u);
    if (u < 1 && u >= sizzleBeats[C.sizzle]) {
      while (u >= sizzleBeats[C.sizzle + 1]) C.sizzle++;
      const level = sizzleLevels[C.sizzle++];
      d.sfx?.at?.(C.p.at.x, C.p.at.z)?.fishSizzle223?.(level);
      d.particles?.burst('steam', tmpV.set(C.p.at.x, C.p.at.y + 0.5, C.p.at.z), 2, { speed: 0.25, up: 0.7, spread: 0.25 });
    }
    if (C.t >= T.cook.cookT) {
      if (Object.entries(C.plan.from).some(([id, count]) => fin(d.G.inv[id]) < count)) {
        end('shortfall');
        d.toast?.('生魚が足りず魚焼きを中断', cookPlan(d.G.inv).n
          ? '残った魚は無事。<kbd>I</kbd> 魚籠で焼き直す'
          : '焼ける魚がない。水辺で <kbd>F</kbd> 釣る');
        return;
      }
      const n = applyCook(d.G.inv, C.plan);
      const parts = Object.keys(C.plan.to).map((id) => `${FOOD223[id].name} ×${C.plan.to[id]}`).join('　');
      const left = rawCount();
      const separator = Object.keys(C.plan.to).length > 1 ? '<br>' : '　';
      const next = cookPlan(d.G.inv).from;
      const id = Object.keys(next)[0];
      const action = id ? `${FISH_SPECIES[id].name}を${next[id]}匹焼く` : '食べる';
      d.toast?.(left ? `魚を焼いた　生魚 残り${left}匹` : '魚を焼いた', parts + separator + '<kbd>I</kbd> 魚籠で' + action);
      d.sfx?.pickup?.();
      d.log?.('fish223 cooked ' + n);
      d.save?.('fish223 cook');
      end('cooked', true);
    }
  }
  const FULL225 = '腹は減っていない';
  function eatWhy(id) {
    const H = H0();
    if (!H || H.state === 'dead') return '食べられない';
    if (H.state === 'swim') return '魚籠を閉じ、岸まで泳いで足がついてから食べる';
    if (H.state === 'ride238') return H.boat248 ? '魚籠を閉じ、岸でFを押して舟を降りる' : '魚籠を閉じ、Fで馬を降りてから食べる';
    if (H.state !== 'move' || st.phase) return '動作の最中は食べられない';
    if (id && eatWasted225(id, H.hp, H.maxHp, H.st, H.maxSt)) return FULL225;
    return '';
  }
  function eat(id) {
    const Fd = FOOD223[id], H = H0();
    if (!Fd || !(fin(d.G.inv[id]) > 0) || !H) return false;
    const why = eatWhy(id);
    if (why) { d.log?.('fish223 eat refused: ' + why); if (why === FULL225) d.toast?.(FULL225, Fd.st ? '体力もスタミナも満ちている' : '体力は満ちている。傷を負ったら食べる'); return false; }
    d.closeInv?.();
    if (!H.startEat223(T.eat.dur)) return false;
    st.eat = { id, t: 0, bit: false };
    d.log?.('fish223 eat ' + id);
    return true;
  }
  function fishStock() {
    const normal = fin(d.G.inv.yakizakana), large = fin(d.G.inv.yakizakanaL);
    return normal || large ? `残り 普通${normal}・大${large}` : '焼き魚は残りなし';
  }
  function eatStep(dt) {
    const E = st.eat, H = H0();
    if (!E || !H) return;
    if (H.state !== 'eat223') {
      st.eat = null;
      if (!E.bit && d.G.inv[E.id] > 0 && (H.state === 'hurt' || H.state === 'down' || H.state === 'dodge')) {
        d.toast?.(`${FOOD223[E.id].name}を取っておいた`, `${d.G.inv[E.id]}個のまま。<kbd>I</kbd> 魚籠でもう一度食べる`);
      }
      return;
    }
    E.t += dt;
    if (!E.bit && E.t >= T.eat.biteT) {
      E.bit = true;
      const Fd = FOOD223[E.id];
      if (fin(d.G.inv[E.id]) < 1) {
        const other = FOOD_IDS.find(id => fin(d.G.inv[id]) >= 1);
        const hint = other ? `<kbd>I</kbd> 魚籠で${FOOD223[other].name}を選ぶ`
          : cookPlan(d.G.inv).n ? '休み処で <kbd>I</kbd> 魚籠から魚を焼く'
          : '水辺で <kbd>F</kbd> 釣る';
        d.toast?.(`${Fd.name}がもうない`, hint);
        return;
      }
      const before = H.hp, beforeSt = H.st;
      if (!biteFish223(E.id, d.G.inv, H)) {
        if (d.G.inv[E.id] >= 1) {
          d.toast?.(Fd.st ? '体力もスタミナも満タン' : '体力は満タン',
            `${Fd.name}は${d.G.inv[E.id]}個のまま。<kbd>I</kbd> 魚籠で後で食べる`);
        }
        return;
      }
      const hp = Math.ceil(H.hp - before), stamina = Math.ceil(H.st - beforeSt);
      d.sfx?.fishEat223?.(1);
      if (hp > 0) d.addFloat?.('+' + hp, tmpV2.copy(H.pos).setY(H.pos.y + 2.0), 'heal');
      const recovery = [hp && `体力 +${hp}`, stamina && `スタミナ +${stamina}`].filter(Boolean).join('、');
      d.toast?.(`${Fd.name}を食べた`, recovery + '　' + fishStock());
      d.save?.('fish223 eat');
    }
  }
  const hand = new THREE.Vector3(), tip = new THREE.Vector3(), dir = new THREE.Vector3(), end3 = new THREE.Vector3();
  function drawGear(dt, t) {
    const H = H0(), f = F3();
    if (!H || !gear.visible) return;
    const HL = H.p && H.p.HandL;
    if (HL) HL.getWorldPosition(hand); else hand.copy(H.pos).setY(H.pos.y + 0.9);
    const armL = H.pose ? fin(H.pose.armLX, -0.9) : -0.9;
    let rise = clamp(-armL - 0.55, 0.12, 1.35);
    const fa = f && Number.isFinite(f.face) ? f.face : H.facing;
    const strain = f ? f.strain : 0;
    rise -= 0.18 * strain;
    if (st.phase === 'land') rise = Math.min(rise, 0.8);
    dir.set(Math.sin(fa) * Math.cos(rise), Math.sin(rise), Math.cos(fa) * Math.cos(rise));
    rod.position.copy(hand).addScaledVector(dir, -0.18);
    tmpQ.setFromUnitVectors(UP, dir); rod.quaternion.copy(tmpQ);
    tip.copy(rod.position).addScaledVector(dir, ROD.len);
    let sag = 0.35;
    if (st.phase === 'cast') {
      const u = clamp01((st.pt - 0.3) / (T.castT - 0.3));
      end3.set(tip.x + (st.sx - tip.x) * u, tip.y + (st.sW - tip.y) * u + Math.sin(Math.PI * u) * 0.8, tip.z + (st.sz - tip.z) * u);
      flt.visible = u > 0; flt.position.copy(end3);
      sag = 0.15;
    } else if (st.phase === 'land') {
      const sh = st.shownFish;
      const swing = Math.sin(t * 7) * 0.25 * Math.max(0, 1 - st.pt / 1.0);
      const inK = smooth01((st.pt - 0.3) / 0.35);
      end3.set(tip.x, tip.y - 0.55, tip.z);
      tmpV2.set(hand.x + Math.sin(fa) * 0.42, hand.y + 0.05, hand.z + Math.cos(fa) * 0.42);
      const eye = SEA304.on && d.lens ? d.lens() : null;
      if (eye) {
        const len = sh ? sh.scale.y : 0.3, ex = H.pos.x - eye.x, ez = H.pos.z - eye.z, el = Math.hypot(ex, ez) || 1, lx = ez / el, lz = -ex / el;
        const sd = (hand.x - H.pos.x) * lx + (hand.z - H.pos.z) * lz >= 0 ? 1 : -1, out = 0.52 + len * 0.16;
        tmpV2.set(H.pos.x + lx * sd * out, Math.max(hand.y + 0.25, H.pos.y + len * 1.02 + 0.12), H.pos.z + lz * sd * out);
      }
      end3.lerp(tmpV2, inK);
      flt.visible = false;
      if (sh) {
        sh.position.copy(end3);
        sh.quaternion.setFromAxisAngle(UP, (eye ? Math.atan2(eye.x - end3.x, eye.z - end3.z) - sh.userData.flank : fa) + swing * (eye ? 1.2 : 2));
        sh.rotateZ(swing * 0.5 + Math.sin(t * 13) * 0.15 * Math.max(0, 1 - st.pt));
        tmpV3.set(0, -0.5 * sh.scale.y, 0).applyQuaternion(sh.quaternion);
        sh.position.add(tmpV3);
        const k = clamp01((st.pt - (st.landT - 0.3)) / 0.3);
        if (k > 0) { sh.position.lerp(tmpV3.copy(H.pos).setY(H.pos.y + 0.8), k); }
      }
      sag = 0;
    } else {
      st.dipV += (-st.dip * 60 - st.dipV * 9) * dt; st.dip += st.dipV * dt;
      let fx = st.sx, fz = st.sz;
      if (st.phase === 'reel') {
        const p = st.R.p;
        const nx = hand.x + Math.sin(fa) * 1.1, nz = hand.z + Math.cos(fa) * 1.1;
        fx = st.sx + (nx - st.sx) * p; fz = st.sz + (nz - st.sz) * p;
        const j = st.R.surge > 0 ? 0.35 : 0.08;
        fx += Math.sin(t * 9.3) * j * Math.cos(fa); fz -= Math.sin(t * 9.3) * j * Math.sin(fa);
        sag = 0.05 * (1 - strain);
      }
      if (FISH227.on && st.phase !== 'reel') {
        floatDrift227(st.kind, t, st.dseed, D227);
        const nx = st.sx + D227.x, nz = st.sz + D227.z, wd = waterAt(nx, nz, WQ);
        if (wd.source && wd.depth >= (T.minDepth[st.kind] || 0.1) * 0.6) { st.ddx = D227.x; st.ddz = D227.z; }
        fx += st.ddx; fz += st.ddz;
        if (st.phase === 'wait' && st.lastNibble < 0.4) { const tw = 0.025 * (1 - st.lastNibble / 0.4); fx += Math.sin(t * 31) * tw; fz += Math.cos(t * 27) * tw; }
      }
      st.fx = fx; st.fz = fz;
      const w = waterAt(fx, fz, WQ);
      const Wy = w.source ? w.W : st.sW;
      const under = st.phase === 'bite' || st.phase === 'reel' ? -0.05 : 0;
      st.fy = Wy + 0.012 + Math.sin(t * 2.1) * 0.006 + st.dip + under;
      let rx = st.phase === 'reel' ? 0.5 : Math.sin(t * 1.7) * 0.06;
      if (FISH227.on) {
        floatRest227(st.fy, Wy, !!w.source, H2(fx, fz), R227);
        st.fy = R227.y; st.lie = R227.lie;
        st.lean *= Math.exp(-FISH227.land.leanRate * dt);
        if (!(st.lean > 0.002)) st.lean = 0;
        rx = rx + st.lean;
        rx += (1.5 - rx) * R227.lie;
      }
      flt.position.set(fx, st.fy, fz); flt.visible = true;
      flt.rotation.set(rx, 0, Math.sin(t * 1.3) * 0.06);
      if (FISH227.on) { tmpV3.set(0, FISH227.floatHalf, 0).applyEuler(flt.rotation); end3.copy(flt.position).add(tmpV3); }
      else end3.set(fx, st.fy + 0.05, fz);
    }
    for (let i = 0; i < LINE_N; i++) {
      const u = i / (LINE_N - 1);
      lineArr[i * 3] = tip.x + (end3.x - tip.x) * u;
      lineArr[i * 3 + 1] = tip.y + (end3.y - tip.y) * u - sag * 4 * u * (1 - u);
      lineArr[i * 3 + 2] = tip.z + (end3.z - tip.z) * u;
    }
    lineGeo.attributes.position.needsUpdate = true;
  }
  let clock = 0;
  function update(dt) {
    if (!T.on || !(dt > 0)) return;
    clock += dt;
    const H = H0();
    ringsStep(dt);
    eatStep(dt);
    st.checkT -= dt;
    if (st.checkT <= 0) {
      st.checkT = T.checkEvery;
      st.can = !!(H && !st.phase && !TREE295.aloft && H.state === 'move' && !(d.quiet && d.quiet()) && !(d.danger && d.danger()) && Math.hypot(H.vel.x, H.vel.z) < 2.5 && castPoint(H));
    }
    const clk = !!(d.click && d.click());
    if (clk && !st.clk && (st.phase === 'bite' || st.phase === 'wait')) press();
    st.clk = clk;
    if (!st.phase) return;
    if (!H || H.state !== 'fish223') {
      const n = st.cook?.plan.n;
      end('exit ' + (H && H.f223 ? H.f223.exit : '') + ' / ' + (H ? H.state : ''));
      if (n && H && ['hurt', 'down', 'dodge', 'move'].includes(H.state)) {
        d.toast?.('魚焼きを中断', `生魚${n}匹は無事。休み処で <kbd>I</kbd> 魚籠から焼き直す`);
      }
      return;
    }
    if (d.danger && d.danger() && st.phase !== 'land') { interrupt('danger'); return; }
    const f = F3();
    st.pt += dt;
    if (f) { f.pt = st.pt; f.jerk = Math.max(0, f.jerk - dt * 3.5); }
    if (st.phase === 'cook') { cookStep(dt); return; }
    if (st.phase === 'cast') { if (st.pt >= T.castT) settle(); }
    else if (st.phase === 'wait') {
      st.waitT -= dt; st.lastNibble += dt;
      if (st.nibbleAt.length && st.waitT <= st.nibbleAt[0]) {
        st.nibbleAt.shift(); st.lastNibble = 0;
        st.dip = -0.022; st.dipV = 0;
        d.sfx?.at?.(st.fx, st.fz)?.fishPlop223?.(0.5, false);
        ring(st.fx, st.sW, st.fz, 0.35, 0.6);
      }
      if (st.waitT <= 0) bite();
    } else if (st.phase === 'bite') {
      st.biteT -= dt;
      st.dip = Math.min(st.dip, -0.06);
      if (st.biteT <= 0) { st.missed++; d.toast?.('逃げられた', '浮きが沈んだら、すぐ F で合わせる'); d.sfx?.fishLost223?.(0.5); settle(); }
    } else if (st.phase === 'reel') {
      const S = FISH_SPECIES[st.id];
      st.tapT = Math.max(0, st.tapT - dt);
      const held = !!(d.held && d.held()) || st.tapT > 0;
      st.held = held;
      if (st.R.surge <= 0 && Math.random() < S.surge[0] * dt) {
        st.R.surge = S.surge[1] * rnd([0.7, 1.3]);
        d.sfx?.at?.(st.fx, st.fz)?.critSplash219?.(0.45, false);
        d.particles?.burst('spray', tmpV.set(st.fx, st.sW + 0.05, st.fz), 4, { speed: 1.2, up: 1.4, spread: 0.2 });
        ring(st.fx, st.sW, st.fz, 0.7, 0.8);
        splashRisk(T.serpent.perSplash * 0.4);
      }
      const r = reelStep(st.R, held, dt, st.id);
      if (f) { f.strain = st.R.k; if (held) f.reel = (f.reel + dt * 2.4) % 1; }
      setBar(st.R.k, st.R.p);
      st.tickT -= dt; st.strainT -= dt;
      if (held && st.tickT <= 0) { st.tickT = 0.13; d.sfx?.fishReel223?.(0.7); }
      if (st.R.k > T.reel.warn && st.strainT <= 0) { st.strainT = 0.4; d.sfx?.fishStrain223?.(0.6 + st.R.k * 0.6); }
      if (r === 'snap') lost('snap');
      else if (r === 'landed') landed();
    } else if (st.phase === 'land') {
      if (st.pt >= st.landT) {
        if (st.shownFish) st.shownFish.visible = false;
        st.shownFish = null;
        st.phase = 'cast'; st.pt = 0;
        if (f) { f.phase = 'cast'; f.pt = 0; }
        if (!castPoint(H)) { end('no water'); return; }
        st.sx = spot.x; st.sz = spot.z; st.sW = spot.W; st.kind = spot.kind;
        d.sfx?.fishCast223?.(0.8);
      }
    }
    if (st.phase === 'wait' || st.phase === 'bite' || st.phase === 'reel') {
      if (st.threat <= 0) splashRisk(T.serpent.perS * dt);
    }
    if (st.threat > 0) {
      st.threat -= dt;
      const S = d.serpent && d.serpent();
      if (S && S.lair223 && Math.random() < dt * 6) {
        const bx = S.lair223.x + (st.fx - S.lair223.x) * 0.5 + (Math.random() - 0.5) * 2, bz = S.lair223.z + (st.fz - S.lair223.z) * 0.5 + (Math.random() - 0.5) * 2;
        d.particles?.burst('spray', tmpV.set(bx, st.sW + 0.02, bz), 2, { speed: 0.5, up: 1.2, spread: 0.3 });
        ring(bx, st.sW, bz, 0.6, 0.7, 0.8);
      }
      if (st.threat <= 0 && S && S.disturb223 && S.disturb223(H.pos.x, H.pos.z)) { st.serpentUp++; d.log?.('fish223 the serpent comes up'); }
    }
  }
  function frame(dt) {
    if (!T.on) return;
    if (gear.visible) drawGear(dt, clock);
  }
  function prompt() {
    if (!T.on) return '';
    if (st.phase === 'cook') {
      const left = Math.ceil(T.cook.cookT - st.cook.t);
      return `魚を${st.cook.plan.n}匹焼いている　あと${left}秒`;
    }
    if (FISH227.on) return fishPrompt227(st.phase);
    if (st.phase === 'wait') return '浮きを見る　沈んだら <kbd>F</kbd> 合わせる';
    if (st.phase === 'bite') return '<kbd>F</kbd> 合わせる！';
    if (st.phase === 'reel') return '<kbd>F</kbd>／<kbd>左クリック</kbd> 長押しで巻く　張ったら離す';
    return '';
  }
  const idlePrompt = () => (T.on && st.can ? '<kbd>F</kbd> 釣る' : '');
  function restHint() {
    if (!T.on || st.phase || !restNear()) return '';
    const { n, to } = cookPlan(d.G.inv);
    if (!n) return '';
    const meals = Object.keys(to).map(id =>
      `<span style="white-space:nowrap">${FOOD223[id].short}×${to[id]}</span>`).join('・');
    return `<br><kbd>G</kbd> 一括焼き　${meals}`;
  }
  function interact() {
    if (!T.on) return false;
    if (st.phase) return press();
    if (!st.can) { const H = H0(); if (!H || TREE295.aloft || !castPoint(H)) return false; }
    return begin();
  }
  function mealPreview(food) {
    const H = H0();
    if (!H || H.state === 'dead') return '';
    function gauge(name, value, max, amount) {
      if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return '';
      const after = Math.min(max, value + amount);
      return `${name} ${Math.floor(value)} → ${Math.floor(after)}（+${Math.floor(after) - Math.floor(value)}）`;
    }
    const lines = [gauge('体力', H.hp, H.maxHp, food.heal),
      food.st && gauge('スタミナ', H.st, H.maxSt, food.st)].filter(Boolean);
    return lines.length ? `<div class="fsec"><small>今食べると</small><div class="fnote">${lines.join('<br>')}</div></div>` : '';
  }
  function rawHpPreview(food) {
    const H = H0();
    if (!H || H.state === 'dead' || !Number.isFinite(H.hp) || !Number.isFinite(H.maxHp) || H.hp <= 0 || H.maxHp <= 0) return '';
    if (H.hp >= H.maxHp) return '<div class="fnote">今は体力満タン（回復なし）</div>';
    const before = Math.floor(H.hp), after = Math.floor(Math.min(H.maxHp, H.hp + food.heal));
    return `<div class="fnote">今焼いて1匹食べると　体力 ${before} → ${after}（+${after - before}）</div>`;
  }
  function excessHealNote(food) {
    const H = H0();
    if (!H || H.state === 'dead' || !Number.isFinite(H.hp) || !Number.isFinite(H.maxHp) || H.hp <= 0 || H.maxHp <= 0) return '';
    const missing = Math.max(0, Math.floor(H.maxHp) - Math.floor(H.hp));
    const excess = food.heal - missing;
    return excess > 0 ? `<div class="fnote">今食べると体力の回復が${excess}余ります。</div>` : '';
  }
  const rowsNow = () => {
    const out = [];
    for (const id of FOOD_IDS) if (fin(d.G.inv[id]) > 0) out.push({ id, food: true });
    for (const id of FISH_IDS) if (fin(d.G.inv[id]) > 0) out.push({ id, food: false });
    return out;
  };
  let detailId;
  const tab = {
    id: 'f', label: '魚籠',
    keys: 'W/S 選ぶ　Enter 食べる／焼く　←→ 切り替え　I／Esc 閉じる',
    count: () => Math.max(1, rowsNow().length),
    onOpen() { detailId = undefined; },
    render(i0, listEl, detEl) {
      const rows = rowsNow(), near = !!restNear();
      const rSel = rows[Math.min(i0, rows.length - 1)];
      const nextId = rSel?.id ?? null;
      if (detailId !== nextId) detEl.scrollTop = 0;
      detailId = nextId;
      selected = rSel;
      let why = eatWhy(rSel && rSel.food ? rSel.id : null);
      if (why === FULL225 && rSel.id === 'yakizakana' && fin(d.G.inv.yakizakanaL) > 0) {
        const H = H0();
        if (H.st < H.maxSt && !eatWhy('yakizakanaL') && !d.danger?.()) {
          why += '。スタミナを補うなら「' + FOOD223.yakizakanaL.name + '」を選ぼう';
        }
      }
      if (!rows.length) {
        listEl.innerHTML = '<div class="fnote">魚籠は空。水辺で <kbd>F</kbd> 釣る。</div>';
        detEl.innerHTML = '<div class="ihead"><h3>魚籠</h3><div class="ist">釣った魚と焼いた魚</div></div>'
          + '<div class="fsec"><small>釣り</small><div class="fnote">湖や小川、渓谷の流れ、外域の海で、深い水に向かって F。浮きが沈んだら合わせ、長押しで巻く。糸が張ったら手を離す。</div></div>'
          + '<div class="fsec"><small>焼く</small><div class="fnote">休み処の火で焼くと、食べて体力を戻せる。</div></div>';
        return;
      }
      listEl.innerHTML = rows.map((r, i) => {
        const nm = r.food ? FOOD223[r.id].name : FISH_SPECIES[r.id].name;
        return `<button class="frow${i === i0 ? ' sel' : ''}" data-i="${i}" role="option" aria-selected="${i === i0}"><span class="nm">${esc(nm)}</span><span class="tag ${r.food ? 'eq' : ''}">×${fin(d.G.inv[r.id])}</span></button>`;
      }).join('');
      const r = rSel;
      if (!r) { detEl.innerHTML = ''; return; }
      if (r.food) {
        const Fd = FOOD223[r.id];
        detEl.innerHTML = `<div class="ihead" style="order:-1"><h3>${esc(Fd.name)}</h3><div class="ist">所持 ${fin(d.G.inv[r.id])}</div></div>`
          + `<div class="fsec"><small>効き目</small><div class="fnote">${esc(Fd.desc)}　体力 +${Fd.heal}${Fd.st ? `、スタミナ +${Fd.st}` : ''}</div></div>`
          + mealPreview(Fd)
          + (Fd.st && H0() && H0().state !== 'dead' ? '<div class="fnote">スタミナの自然回復分は含みません。</div>' : '')
          + excessHealNote(Fd)
          + `<div class="facts" style="order:-1;margin-top:0"><button class="act" data-f223="eat" data-id="${r.id}"${why ? ' disabled' : ''}>食べる</button></div>`
          + `<div class="fnote" style="order:-1">${why ? esc(why) : `一口まで${T.eat.biteT}秒。それまでに中断すれば魚は残る。`}</div>`;
      } else {
        const S = FISH_SPECIES[r.id], best = d.G.fish && d.G.fish.best ? fin(d.G.fish.best[r.id]) : 0;
        const meal = FOOD223[S.meal];
        const stamina = meal?.st ? `食べるとすぐにスタミナ +${meal.st}。` : '';
        detEl.innerHTML = `<div class="ihead"><h3>${esc(S.name)}</h3><div class="ist">所持 ${fin(d.G.inv[r.id])}${S.nushi ? '　主' : ''}</div></div>`
          + (S.meal && !rows.some(row => row.food) ? '<div class="fnote">焼き魚は残りなし。休み処で焼こう。</div>' : '')
          + `<div class="fsec"><small>どんな魚か</small><div class="fnote">${esc(S.desc)}</div></div>`
          + (S.meal && near && FISH227.on ? '<div class="fnote k227">焼いている間は <kbd>Esc</kbd> で中断</div>' : '')
          + (S.meal && fin(d.G.inv[S.meal]) > 0
            ? `<div class="fnote">作り置き　${esc(FOOD223[S.meal].name)} ×${fin(d.G.inv[S.meal])}</div>` : '')
          + (best > 0 ? `<div class="fsec"><small>いちばんの大物</small><div class="fnote">${best} cm</div></div>` : '')
          + (S.meal ? `<div class="fnote">焼き上がりまで${T.cook.cookT}秒。中断しても生魚は残る。</div>` : '')
          + (S.meal ? `<div class="fsec"><small>焼くと</small><div class="fnote">${esc(FOOD223[S.meal].name)}（1匹で体力 +${FOOD223[S.meal].heal}）。休み処の火で焼く（生では食べられない）</div></div>`
            + (stamina ? `<div class="fnote">${stamina}</div>` : '')
            + rawHpPreview(FOOD223[S.meal])
            + `<div class="facts"><button class="act ghost" data-f223="cook"${near ? '' : ' disabled'}>${esc(S.name)}を${batch(r.id).n}匹焼く</button></div>`
            + (near ? '' : '<div class="fnote">休み処の火のそばで焼ける</div>')
            : '<div class="fsec"><small>主</small><div class="fnote">焼かずに持ち帰る。釣った証。</div></div>');
      }
      const sel = listEl.querySelector('.sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    },
    onKey(code) {
      if (code !== 'Enter' && code !== 'NumpadEnter' && code !== 'Space') return false;
      act(selected);
      return true;
    },
  };
  let selected = null;
  function act(r, kind) {
    if (!r) return false;
    const k = kind || (r.food ? 'eat' : 'cook');
    if (k === 'eat' && r.food) return eat(r.id);
    if (k === 'cook' && !r.food && !st.phase && restNear() && batch(r.id).n) {
      d.closeInv?.();
      return cook(r.id);
    }
    return false;
  }
  if (typeof document !== 'undefined') {
    const de = d.$ && d.$('inv218Detail');
    if (de) de.addEventListener('click', (e) => {
      const b = e.target.closest('[data-f223]');
      if (!b || b.disabled) return;
      if (b.dataset.f223 === 'eat') { if (b.dataset.id) eat(b.dataset.id); }
      else if (b.dataset.f223 === 'cook') act(selected, 'cook');
    });
  }
  function speared(id, cm) {
    const S = FISH_SPECIES[id]; if (!S) return false;
    d.G.inv[id] = fin(d.G.inv[id]) + 1;
    if (!d.G.fish || typeof d.G.fish !== 'object') d.G.fish = { best: {} };
    if (!d.G.fish.best || typeof d.G.fish.best !== 'object') d.G.fish.best = {};
    const prev = fin(d.G.fish.best[id]), rec = cm > prev; if (rec) d.G.fish.best[id] = cm;
    d.map?.()?.killed?.('fish:' + id);
    d.toast?.(`${S.name}を突いた`, `${cm} cm${rec && prev > 0 ? '　いちばんの大物' : ''}　<kbd>I</kbd> 魚籠`);
    d.caught?.(id, cm, 'spear');
    d.save?.('fish223 speared ' + id);
    return true;
  }
  const api = {
    speared, model: (name) => (src ? src.getObjectByName(name) : null),
    T, tabs: [tab],
    get busy() { return !!st.phase; },
    get phase() { return st.phase; },
    update, frame, prompt, idlePrompt, restHint, interact, press, cook, eat, end,
    cancel() {
      if (!FISH227.on || !st.phase || st.phase === 'land') return false;
      interrupt('cancel');
      return true;
    },
    get strainCue() { return st.cue; },
    gear227() {
      const w = waterAt(flt.position.x, flt.position.z, { source: '', depth: -9, W: 0 }), n = (LINE_N - 1) * 3, r3 = (v) => +v.toFixed(3);
      return { vis: gear.visible, phase: st.phase, tip: [r3(tip.x), r3(tip.y), r3(tip.z)], l0: [r3(lineArr[0]), r3(lineArr[1]), r3(lineArr[2])], lN: [r3(lineArr[n]), r3(lineArr[n + 1]), r3(lineArr[n + 2])],
        flt: [r3(flt.position.x), r3(flt.position.y), r3(flt.position.z)], fltVis: flt.visible, rx: r3(flt.rotation.x), lie: r3(st.lie), lean: r3(st.lean), drift: [r3(st.ddx), r3(st.ddz)],
        water: w.source ? r3(w.W) : null, source: w.source, ground: r3(H2(flt.position.x, flt.position.z)) };
    },
    waterAt: (x, z) => ({ ...waterAt(x, z, { source: '', depth: -9, W: 0 }) }),
    castPoint: () => { const s = castPoint(H0()); return s ? { ...s } : null; },
    best: (id) => (d.G.fish && d.G.fish.best ? fin(d.G.fish.best[id]) : 0),
    rig(o = {}) { if (st.phase === 'wait') { if (o.now) { st.waitT = 0.01; st.nibbleAt.length = 0; } } if (o.threat) splashRisk(99); return st.phase; },
    info: () => ({ on: T.on, phase: st.phase, can: st.can, kind: st.kind, id: st.id, cm: st.cm, R: { ...st.R }, wait: +st.waitT.toFixed(2), bite: +st.biteT.toFixed(2),
      lair: +st.lair.toFixed(2), lairD: +st.lairD.toFixed(1), threat: +st.threat.toFixed(2), caught: st.caught, lost: st.lost, missed: st.missed, early: st.early, serpentUp: st.serpentUp,
      buff: { k: 1, t: 0 }, eat: st.eat ? { ...st.eat } : null, cook: st.cook ? +st.cook.t.toFixed(2) : null, models: Object.keys(MOD).map((k) => k + ':' + MOD[k].axis + (MOD[k].head > 0 ? '+' : '-')),
      float: [+st.fx.toFixed(2), +st.fy.toFixed(3), +st.fz.toFixed(2)], spot: [+st.sx.toFixed(2), +st.sW.toFixed(3), +st.sz.toFixed(2)], raw: rawCount(), restNear: !!restNear() }),
  };
  if (typeof window !== 'undefined') window.__fish223 = api;
  console.info('[fish223] ready: ' + Object.keys(MOD).length + ' fish models');
  return api;
}
export function fishTab223(get) {
  if (!FISH223.on) return [];
  const t = () => { const f = get(); return f && f.tabs ? f.tabs[0] : null; };
  return [{
    id: 'f', label: '魚籠', keys: 'W/S 選ぶ　Enter 食べる／焼く　←→ 切り替え　I／Esc 閉じる',
    count: () => (t() ? t().count() : 1),
    onOpen() { if (t() && t().onOpen) t().onOpen(); },
    render(i0, listEl, detEl, root) { if (t()) t().render(i0, listEl, detEl, root); else { listEl.innerHTML = ''; detEl.innerHTML = ''; } },
    onKey(code, e) { return t() && t().onKey ? t().onKey(code, e) : false; },
  }];
}
