import * as THREE from 'three';
import { heightAt } from './world.js';
import { BOAT248, cleanBoat248, boatWord248 } from './boat248.js';
import { createBoat248 } from './boat248-view.js';
import { backOk253 } from './river253.js';
import { createCurl254 } from './river254-view.js';
import { wakeStep303, wakeReset303 } from './wake303.js';
import { SOUTH361 } from './south361.js';
import { SEA329, TIDE329, rockAt329, inSea329, seaH329, seaDepth329, shoreAt329, shoreE329, edge329, surface329, cleanBay329 } from './sea329.js';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TEXT = {
  teach: ['潮見の浦の丸木舟', 'W で漕ぐ　A / D で曲がる　砂の上では S で押し出す　F で降りる'],
  drift: ['沖の潮が速い', '舟が浦のほうへ押し戻される'],
  rock: ['岩に当たった', 'S で離れる　A / D で向きを変える'],
};
export const BOAT329 = { z: -23, want: 0.03, slide: 2, edge: 30, drift: 5.2, show: -46 };
export async function createBoat329(d) {
  if (!SEA329.on || !BOAT248.on) return null;
  const n = { boards: 0, strokes: 0, grounds: 0, bumps: 0, exits: 0, exitGround: 0, exitSwim: 0, thrown: 0, nan: 0, trap: 0, spared: 0, loads: 0, home: 0 }, n9 = { stows: 0, unstows: 0, drips: 0, rings: 0, cleared: 0, drifted: 0, push: 0, wake: 0 }, r = { back: 0, landed: 0, drift: 0, tide: 0, slid: 0 };
  const S = { t: false, backT: 0, foamT: 0, driftT: 0, scrapeT: 0, was: false, vis: true }, SH = [0, 0, 0], DR = { x: 0, z: 0, v: 0, k: 0, up: 1, yaw: 0, rough: 0, carry: 0 };
  const log = (s) => { if (d.log) d.log(s); };
  const depth = (x, z) => seaDepth329(x, z), dep = (x, z) => TIDE329.level - seaH329(x, z);
  let boat = null;
  function edgeAt(z) {
    const c = shoreE329(z);
    for (let E = c - 36; E < c + 70; E += 0.25) if (dep(-E, z) >= BOAT329.want) return { x: -E, z, yaw: -Math.PI / 2 + 0.16 };
    return { x: -c, z, yaw: -Math.PI / 2 };
  }
  const RV = {
    tag: 'boat329', name: 'Boat329 canoe', noBeach: true, n, n9, depth,
    flow: (x, z, out) => {
      const m = edge329(x, z);
      if (!(m < BOAT329.edge)) return false;
      const gx = edge329(x + 1, z) - edge329(x - 1, z), gz = edge329(x, z + 1) - edge329(x, z - 1), l = Math.hypot(gx, gz), k = clamp((BOAT329.edge - m) / (BOAT329.edge - 8), 0, 1), v = BOAT329.drift * k * k;
      if (!(l > 1e-6) || !(v > 1e-3)) return false;
      out.x = gx / l * v; out.z = gz / l * v; out.v = v; out.k = 1; out.up = 1; out.yaw = 0; out.rough = Math.min(0.6, v * 0.16); out.carry = 0;
      return true;
    },
    ring: () => {}, level: () => TIDE329.level, home: () => edgeAt(BOAT329.z), mark: '', see: 0, text: TEXT, bits: () => 0,
    hit: (b) => { const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw); for (const k of [2.1, -2.1, 2.7, -2.7, 1.2]) if (rockAt329(b.x + fx * k, b.z + fz * k)) return TEXT.rock; return null; },
  };
  boat = await createBoat248({ ...d, river: RV });
  if (!boat) return null;
  const B = boat.B, BS = boat.S, H = d.hunter, curl = createCurl254(boat.root);
  let rack = null; const posts = [0, 1].map(() => ({ x: 0, z: -1e4, r: 0.42, top: 0, boat329: 'rack' }));
  if (boat.gr && boat.gr.scene) {
    rack = new THREE.Group(); rack.name = 'Boat329 rack'; rack.userData.keep218 = true;
    rack.add(boat.gr.scene); rack.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    let E = shoreE329(BOAT329.z) - 6; while (E > 78 && seaH329(-E, BOAT329.z - 4) < SEA329.sea + SEA329.tide.amp + 0.55) E -= 0.5;
    const x = -E, z = BOAT329.z - 4, y = Math.min(heightAt(x, z - 1.1), heightAt(x, z + 1.1), heightAt(x, z));
    rack.position.set(x, y - 0.04, z); rack.rotation.y = Math.PI / 2 + 0.2;
    posts.forEach((c, i) => { c.x = x; c.z = z + (i ? 1.05 : -1.05); c.top = y + 1.9; });
    d.scene.add(rack); d.colliders.push(...posts);
  }
  const frustum = new THREE.Frustum(), m4 = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 3), tmp = new THREE.Vector3(), FOAM = { speed: 0.5, up: 0.25, spread: 0.9, size: 1.6 };
  function seen(x, z) {
    const cam = d.camera;
    if (!cam) return true;
    m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); frustum.setFromProjectionMatrix(m4);
    sph.center.set(x, TIDE329.level, z);
    return frustum.intersectsSphere(sph);
  }
  function follow() {
    shoreAt329(B.x, B.z, SH);
    for (let i = 0, x = B.x, z = B.z; i < 160; i++) {
      const w = dep(x, z), out = w < (i ? BOAT329.want : -0.16) ? 1 : w > (i ? BOAT329.want + 0.05 : 0.2) ? -1 : 0;
      if (!out) { if (i) { boat.place(x, z, B.yaw); r.tide++; } return; }
      x += SH[1] * 0.25 * out; z += SH[2] * 0.25 * out;
      if (!inSea329(x, z)) return;
    }
  }
  const IN = { fwd: 0 };
  function own(dt) {
    const aboard = boat.aboard, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), v = Math.abs(B.f), afloat = B.g < 0.6;
    if (curl) curl.update(afloat && aboard ? sstep(1.1, 3.2, v) : 0, v, dt);
    if (aboard && B.g > 0.35 && !(BS.outT > 0) && BS.seatK >= 1 && Math.abs(IN.fwd) > 0.2) {
      shoreAt329(B.x, B.z, SH);
      const bow = fx * SH[1] + fz * SH[2];
      if ((IN.fwd < 0 || bow > 0.15) && depth(B.x, B.z) < 0.5) {
        const st = BOAT329.slide * dt;
        B.x += SH[1] * st; B.z += SH[2] * st; B.vx *= 0.9; B.vz *= 0.9; S.scrapeT -= dt; r.slid += st;
        if (S.scrapeT <= 0) { S.scrapeT = 0.55; if (d.sfx && d.sfx.hull248) (d.sfx.at ? d.sfx.at(B.x, B.z) : d.sfx).hull248('scrape', 0.4); }
      }
    }
    const a = afloat ? surface329(B.x + fx * 1.7, B.z + fz * 1.7, TIDE329.clock) - surface329(B.x - fx * 1.7, B.z - fz * 1.7, TIDE329.clock) : 0, p = clamp(-Math.atan2(a, 3.4), -0.16, 0.16);
    BS.dipY = 0; BS.dipP += ((fin(p) ? p : 0) - BS.dipP) * (1 - Math.exp(-5 * dt)); if (!fin(BS.dipP)) BS.dipP = 0;
    if (aboard && afloat && v > 1.6 && d.particles) { S.foamT -= dt * v; if (S.foamT <= 0) { S.foamT = 0.9; d.particles.burst('foam', tmp.set(B.x - fx * 2, BS.W + 0.04, B.z - fz * 2), 2, FOAM); } }
    if (aboard) { const k = B.f >= 0 ? 1 : -1; wakeStep303(B.x + fx * 1.75 * k, B.z + fz * 1.75 * k, afloat ? v : 0, dt, fx * k, fz * k); }
    S.driftT = Math.max(0, S.driftT - dt);
    if (aboard && S.driftT <= 0 && RV.flow(B.x, B.z, DR) && DR.v > 1.4) { S.driftT = 14; r.drift++; if (d.toast) d.toast(TEXT.drift[0], TEXT.drift[1], 3000); log('boat329 the drift off the edge'); }
    const isle = Math.hypot(H.pos.x - SEA329.isle.x, H.pos.z - SEA329.isle.z) < 60;
    if (S.was && !aboard && isle) r.landed++;
    S.was = aboard;
    S.backT += dt;
    if (S.backT > 3 && !aboard) {
      S.backT = 0;
      const hd = Math.hypot(H.pos.x - B.x, H.pos.z - B.z), hid = !seen(B.x, B.z);
      if (hd > 14 && (hid || hd > 70) && depth(B.x, B.z) < 0.9) { const w = dep(B.x, B.z); if (w < -0.16 || w > 0.2) follow(); }
      const h = edgeAt(BOAT329.z);
      if (!isle && backOk253(false, hd, Math.hypot(H.pos.x - h.x, H.pos.z - h.z), !hid, seen(h.x, h.z), Math.hypot(B.x - h.x, B.z - h.z))) { boat.place(h.x, h.z, h.yaw); r.back++; log('boat329 the empty canoe back on its beach'); if (d.onLeft) d.onLeft(); }
    }
  }
  function show(on) { if (S.vis === on) return; S.vis = on; if (!on) wakeReset303(); boat.root.visible = on; boat.paddle.visible = on; if (rack) rack.visible = on; }
  const PICK = { x: 0, z: 0 };
  const api = {
    boat, root: boat.root, B, posts,
    step(dt, inp) {
      const there = H.pos.x < BOAT329.show || (SOUTH361.on && H.pos.z < -190);
      show(there);
      if (!there && !boat.aboard) return;
      IN.fwd = inp && !inp.locked && inp.move && fin(inp.move.y) ? inp.move.y : 0;
      boat.step(dt, inp);
      if (dt > 0) own(Math.min(dt, 0.1));
    },
    after() { if (S.vis) boat.after(); },
    interact: () => boat.interact(), prompt: () => boat.prompt(), near: () => S.vis && boat.near(),
    camFollow() {}, camAdd: () => boat.camAdd(),
    place: (x, z, yaw) => boat.place(x, z, yaw), leave: (why) => boat.leave(why),
    save: () => cleanBay329({ x: B.x, z: B.z, yaw: B.yaw, t: BS.taught }),
    load(saved) {
      const c = cleanBay329(saved);
      S.t = !!(c && c.t); S.was = false; BS.home = null;
      boat.load(S.t ? { t: 1 } : null);
      if (c && 'x' in c) { boat.place(c.x, c.z, c.yaw); if (depth(c.x, c.z) < 0.9) follow(); n.loads++; return true; }
      return false;
    },
    get aboard() { return boat.aboard; }, get w() { return boat.w; }, get state() { return boatWord248(boat.aboard, B); },
    pick() {
      const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), h = BOAT248.len / 2 - 0.25, t = clamp((H.pos.x - B.x) * fx + (H.pos.z - B.z) * fz, -h, h);
      PICK.x = B.x + fx * t; PICK.z = B.z + fz * t;
      return PICK;
    },
    read() { const q = boat.read(); return { aboard: boat.aboard, pos: q.pos, yaw: q.yaw, speed: q.speed, depth: q.depth, g: q.g, dip: +BS.dipP.toFixed(3), rack: rack ? rack.position.toArray().map((v) => +v.toFixed(2)) : null, lastExit: q.lastExit, n: { ...n, ...r } }; },
  };
  if (typeof window !== 'undefined') window.__boat329 = api;
  return api;
}
export function pair329(old, bay) {
  if (!old || !bay) return old;
  const one = () => (old.aboard ? old : bay.aboard ? bay : bay.near() ? bay : old);
  return {
    lake: old.lake || old, river: old.river || null, sea: old.sea || null, bay,
    step(dt, inp) { old.step(dt, inp); bay.step(dt, inp); },
    after() { old.after(); bay.after(); },
    interact: () => one().interact(), prompt: () => one().prompt(), near: () => !!(old.near() || bay.near()),
    camFollow(cam, dt) { old.camFollow(cam, dt); },
    camAdd: () => (bay.w > old.w ? bay : old).camAdd(),
    leave(why) { old.leave(why); bay.leave(why); },
    save() { const s = old.save() || {}, bv = bay.save(); return cleanBoat248(bv ? { ...s, bv } : s); },
    load(saved) { old.load(saved); this.loadBay(saved); },
    loadRiver(saved) { if (old.loadRiver) old.loadRiver(saved); },
    loadSea(saved) { if (old.loadSea) old.loadSea(saved); },
    loadBay(saved) { const c = cleanBoat248(saved); bay.load(c && c.bv ? c.bv : null); },
    get aboard() { return !!(old.aboard || bay.aboard); },
    get w() { return Math.max(old.w, bay.w); },
    get B() { return one() === bay ? bay.pick() : old.B; },
  };
}
