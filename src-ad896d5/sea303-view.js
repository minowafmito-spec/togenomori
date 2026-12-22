import * as THREE from 'three';
import { heightAt } from './world.js';
import { BOAT248, cleanBoat248, boatWord248 } from './boat248.js';
import { createBoat248 } from './boat248-view.js';
import { backOk253 } from './river253.js';
import { createCurl254 } from './river254-view.js';
import { OUT297, outerLand297, outerWater297, W297 } from './land297-run.js';
import { bodies298, clearOf298 } from './outer298.js';
import { wakeStep303, wakeReset303 } from './wake303.js';
import { ISLE303, isleAt303, isleKey303, drift303, cleanSea303 } from './isle303.js';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TEXT = {
  teach: ['舟出の浜の丸木舟', '礁の外に島がある　W で漕ぐ　A / D で曲がる　F で降りる'],
  drift: ['沖の潮が速い', '舟が島のほうへ押し戻される'],
};
export async function createSea303(d) {
  if (!ISLE303.on || !BOAT248.on || !OUT297.on) return null;
  const counters = () => ({ boards: 0, strokes: 0, grounds: 0, bumps: 0, exits: 0, exitGround: 0, exitSwim: 0, thrown: 0, nan: 0, trap: 0, spared: 0, loads: 0, home: 0 });
  const n = counters(), n9 = { stows: 0, unstows: 0, drips: 0, rings: 0, cleared: 0, drifted: 0, push: 0, wake: 0 }, r = { back: 0, landed: 0, drift: 0 };
  const S = { rev: -1, land: null, keep: null, t: false, backT: 0, foamT: 0, driftT: 0, swell: 0, was: false, vis: true };
  const DR = { x: 0, z: 0, v: 0, k: 0, up: 1, yaw: 0, rough: 0, carry: 0 };
  const log = (s) => { if (d.log) d.log(s); };
  const depth = (x, z) => { const w = outerWater297(x, z); return w.kind ? w.depth : 0; };
  const ground = (x, z) => { const h = heightAt(x, z); return fin(h) ? h : 0; };
  let boat = null;
  function home() {
    const L = outerLand297(), P = L && L.put303;
    if (!P) return { x: OUT297.x0 + 200, z: 0, yaw: 0 };
    const B = bodies298(L, P.x, P.z, 22), fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
    const ok = (x, z) => { for (let k = -2; k <= 5; k++) if (!clearOf298(B, x + fx * k * 1.1, z + fz * k * 1.1, 0.75)) return false; return true; };
    for (let s = 0; s <= 9; s += 0.75) for (const a of s ? [s, -s] : [0]) {
      const x0 = P.x + fz * a, z0 = P.z - fx * a;
      for (let t = -3; t <= 4; t += 0.25) {
        const x = x0 + fx * t, z = z0 + fz * t, w = depth(x, z);
        if (!(w >= 0.22 && w < 0.5) || !(depth(x + fx * 4, z + fz * 4) > 0.35)) continue;
        if (ok(x, z)) return { x, z, yaw: P.yaw };
        break;
      }
    }
    return { x: P.x, z: P.z, yaw: P.yaw };
  }
  const RV = {
    tag: 'sea303', name: 'Sea303 canoe', noBeach: true, n, n9, depth,
    flow: (x, z, out) => { const L = S.land || outerLand297(); return !!L && drift303(L.bounds, L.seam, x, z, out); },
    ring: () => {}, level: () => OUT297.sea, home, mark: '', see: 0, text: TEXT, bits: () => 0,
  };
  boat = await createBoat248({ ...d, river: RV });
  if (!boat) return null;
  const B = boat.B, BS = boat.S, H = d.hunter, curl = createCurl254(boat.root);
  let rack = null; const posts = [{ x: 0, z: -1e4, r: 0.42, top: 0, sea303: 'rack' }, { x: 0, z: -1e4, r: 0.42, top: 0, sea303: 'rack' }];
  if (boat.gr && boat.gr.scene) {
    rack = new THREE.Group(); rack.name = 'Sea303 rack'; rack.userData.keep218 = true;
    rack.add(boat.gr.scene); rack.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    d.scene.add(rack); d.colliders.push(...posts);
  }
  function dress() {
    const h = BS.home;
    if (!rack || !h) return;
    const L = outerLand297(), fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), bd = bodies298(L, h.x, h.z, 14);
    let best = null, bs = 1e9;
    for (const side of [1, -1]) for (const back of [4.2, 3.4, 5.2, 6.4]) for (const off of [2.2, 3.2]) {
      const x = h.x - fx * back + fz * off * side, z = h.z - fz * back - fx * off * side, a = ground(x + fx * 1.1, z + fz * 1.1), b = ground(x - fx * 1.1, z - fz * 1.1);
      const s = Math.abs(a - b) * 3 + Math.abs(back - 4.2) + off * 0.2 + (depth(x, z) > 0.05 ? 6 : 0) + (clearOf298(bd, x, z, 1.2) ? 0 : 9);
      if (s < bs) { bs = s; best = { x, z, y: Math.min(a, b, ground(x, z)) }; }
    }
    rack.position.set(best.x, best.y - 0.04, best.z); rack.rotation.y = Math.atan2(-fz, fx);
    posts.forEach((c, i) => { const s = i ? 1.05 : -1.05; c.x = best.x + fx * s; c.z = best.z + fz * s; c.top = best.y + 1.9; });
  }
  function settle() {
    if (S.rev === OUT297.rev && S.land) return false;
    S.land = outerLand297(); S.rev = OUT297.rev;
    BS.home = null;
    boat.load(S.t ? { t: 1 } : null);
    dress();
    return true;
  }
  const frustum = new THREE.Frustum(), m4 = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 3), tmp = new THREE.Vector3();
  const FOAM = { speed: 0.5, up: 0.25, spread: 0.9, size: 1.6 };
  function seen(x, z, y) {
    const cam = d.camera;
    if (!cam) return true;
    m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(m4);
    sph.center.set(x, y, z);
    return frustum.intersectsSphere(sph);
  }
  function own(dt) {
    const aboard = boat.aboard, isles = S.land && S.land.isles303;
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), v = Math.abs(B.f), afloat = B.g < 0.6;
    if (curl) curl.update(afloat && aboard ? sstep(1.1, 3.2, v) : 0, v, dt);
    S.swell += dt;
    const open = afloat ? sstep(1, 6, depth(B.x, B.z)) : 0;
    BS.dipY = 0; BS.dipP = fin(S.swell) ? open * 0.02 * Math.sin(S.swell * 1.15 + B.x * 0.05) : 0;
    if (aboard && afloat && v > 1.6 && d.particles) {
      S.foamT -= dt * v;
      if (S.foamT <= 0) { S.foamT = 0.9; d.particles.burst('foam', tmp.set(B.x - fx * 2, BS.W + 0.04, B.z - fz * 2), 2, FOAM); }
    }
    { const k = B.f >= 0 ? 1 : -1; wakeStep303(B.x + fx * 1.75 * k, B.z + fz * 1.75 * k, afloat ? v : 0, dt, fx * k, fz * k); }
    S.driftT = Math.max(0, S.driftT - dt);
    if (aboard && S.driftT <= 0 && RV.flow(B.x, B.z, DR) && DR.v > 1.4) { S.driftT = 14; r.drift++; if (d.toast) d.toast(TEXT.drift[0], TEXT.drift[1], 3000); log('sea303 the drift off the edge'); }
    if (S.was && !aboard && isleAt303(isles, H.pos.x, H.pos.z, 6)) { r.landed++; log('sea303 ashore on ' + isleAt303(isles, H.pos.x, H.pos.z, 6).id); }
    S.was = aboard;
    S.backT += dt;
    if (S.backT > 4) {
      S.backT = 0;
      const h = BS.home;
      if (h && !aboard && !isleAt303(isles, H.pos.x, H.pos.z, 60)) {
        const a = Math.hypot(H.pos.x - B.x, H.pos.z - B.z), b = Math.hypot(H.pos.x - h.x, H.pos.z - h.z), c = Math.hypot(B.x - h.x, B.z - h.z);
        if (backOk253(false, a, b, seen(B.x, B.z, OUT297.sea), seen(h.x, h.z, OUT297.sea), c)) { boat.place(h.x, h.z, h.yaw); r.back++; log('sea303 the empty canoe back on its beach'); if (d.onLeft) d.onLeft(); }
      }
    }
    if (!fin(BS.dipP)) BS.dipP = 0;
  }
  function show(on) {
    if (S.vis === on) return;
    S.vis = on; if (!on) wakeReset303(); boat.root.visible = on; boat.paddle.visible = on; if (rack) rack.visible = on;
  }
  const PICK = { x: 0, z: 0 };
  const api = {
    boat, root: boat.root, B, posts,
    step(dt, inp) {
      if (S.rev !== OUT297.rev) settle();
      const there = H.pos.x > OUT297.x0 - 60;
      show(there);
      if (!there && !boat.aboard) return;
      boat.step(dt, inp);
      if (dt > 0) own(Math.min(dt, 0.1));
    },
    after() { if (S.vis) boat.after(); },
    interact: () => boat.interact(), prompt: () => boat.prompt(), near: () => S.vis && boat.near(),
    camFollow() {}, camAdd: () => boat.camAdd(),
    place: (x, z, yaw) => boat.place(x, z, yaw), leave: (why) => boat.leave(why),
    save() {
      if (OUT297.fixed || !S.land) return S.keep;
      return cleanSea303({ l: isleKey303(S.land), x: B.x, z: B.z, yaw: B.yaw, t: BS.taught });
    },
    load(saved) {
      const c = cleanSea303(saved);
      S.keep = c; S.t = !!(c && c.t); S.land = outerLand297(); S.rev = OUT297.rev; S.was = false;
      BS.home = null;
      boat.load(S.t ? { t: 1 } : null); dress();
      if (c && c.l && S.land && c.l === isleKey303(S.land) && depth(c.x, c.z) > 0.02 && ground(c.x, c.z) < OUT297.sea + 3) { boat.place(c.x, c.z, c.yaw); n.loads++; return true; }
      return false;
    },
    get aboard() { return boat.aboard; }, get w() { return boat.w; }, get state() { return boatWord248(boat.aboard, B); },
    pick() {
      const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), h = BOAT248.len / 2 - 0.25, t = clamp((H.pos.x - B.x) * fx + (H.pos.z - B.z) * fz, -h, h);
      PICK.x = B.x + fx * t; PICK.z = B.z + fz * t;
      return PICK;
    },
    read() {
      const q = boat.read(), L = S.land;
      return { aboard: boat.aboard, pos: q.pos, yaw: q.yaw, speed: q.speed, depth: q.depth, g: q.g, home: BS.home ? { ...BS.home } : null, rack: rack ? rack.position.toArray().map((v) => +v.toFixed(2)) : null, lastExit: q.lastExit,
        isles: L && L.isles303 ? L.isles303.map((I) => ({ id: I.id, x: I.x, z: I.z, r: +I.r.toFixed(1), route: Math.round(I.route) })) : [], n: { ...n, ...r } };
    },
  };
  if (typeof window !== 'undefined') window.__sea303 = api;
  return api;
}
export function pairSea303(old, sea) {
  if (!old || !sea) return old;
  const one = () => (old.aboard ? old : sea.aboard ? sea : sea.near() ? sea : old);
  return {
    lake: old.lake || old, river: old.river || null, sea,
    step(dt, inp) { old.step(dt, inp); sea.step(dt, inp); },
    after() { old.after(); sea.after(); },
    interact: () => one().interact(), prompt: () => one().prompt(), near: () => !!(old.near() || sea.near()),
    camFollow(cam, dt) { old.camFollow(cam, dt); },
    camAdd: () => (sea.w > old.w ? sea : old).camAdd(),
    leave(why) { old.leave(why); sea.leave(why); },
    save() { const s = old.save() || {}, sv = sea.save(); return cleanBoat248(sv ? { ...s, sv } : s); },
    load(saved) { old.load(saved); this.loadSea(saved); },
    loadRiver(saved) { if (old.loadRiver) old.loadRiver(saved); },
    loadSea(saved) { const c = cleanBoat248(saved); sea.load(c && c.sv ? c.sv : null); },
    get aboard() { return !!(old.aboard || sea.aboard); },
    get w() { return Math.max(old.w, sea.w); },
    get B() { return one() === sea ? sea.pick() : old.B; },
  };
}
