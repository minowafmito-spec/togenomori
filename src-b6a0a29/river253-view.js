import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt } from './world.js';
import { valleyWaterLevel } from './valley-data.js';
import { BOAT248, homeBeach248, cleanBoat248, boatWord248 } from './boat248.js';
import { createBoat248 } from './boat248-view.js';
import { RIVER253, riverDepth253, riverFlow253, chuteCross253, chuteDip253, backOk253 } from './river253.js';
import { RIVER254, hullOnSurf254, camLead254, oldPutIn254 } from './river254.js';
import { createCurl254, createFlight254, dressBundle254 } from './river254-view.js';
import { FIX256, outBack256 } from './fix256.js';
import { dressCairns256 } from './fix256-view.js';
const fin = (v) => Number.isFinite(v);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap4 = (a) => Math.atan2(Math.sin(a), Math.cos(a));
async function loadGlb(url) {
  try { return await new GLTFLoader().loadAsync(url); } catch (e) { console.warn('[river253] ' + url + ' not loaded: ' + (e && e.message)); return null; }
}
function shadows(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); }
export async function createRiver253(d) {
  const R = RIVER253, Fd = R.finds, R4 = RIVER254.on ? RIVER254 : null;
  if (!R.on || !BOAT248.on) return null;
  const S = { bits: 0, chuteT: 9, drop: 0, cool: 0, sprayT: 0, rough: false, roughT: 0, upT: 0, outSaid: false, barSaid: false, outMarked: false,
    backT: 0, fromFord: false, flushT: 0, flown: false, swimSaid: 0, frames: 0, lastChute: '', minV: 99, maxV: 0, k: 0 };
  const FL = { x: 0, z: 0, v: 0, k: 0, up: 1, yaw: 0, rough: 0 };
  const tmp = new THREE.Vector3(), frustum = new THREE.Frustum(), m4 = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 3);
  const SPRAY = { speed: 2.0, up: 1.8, spread: 0.7 }, SPLASH = { speed: 3.0, up: 3.2, spread: 1.4 }, FOAM = { speed: 1.2, up: 0.6, spread: 0.8 };
  const SPRAY4 = { speed: 2.0, up: 2.3, spread: 0.35, dir: new THREE.Vector3(), size: RIVER254.spray.size };
  const FOAM4 = { speed: 1.0, up: 0.5, spread: 0.9, size: 1.8 }, SPLASH4 = { speed: 2.6, up: 3.6, spread: 1.2, size: 2.0, dir: new THREE.Vector3() };
  const sstep4 = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const log = (s) => { if (d.log) d.log(s); };
  const sfx = d.sfx || {};
  const at = (x, z) => (sfx.at ? sfx.at(x, z) : sfx);
  const burst = (type, x, y, z, n, o) => { if (d.particles && fin(x + y + z)) d.particles.burst(type, tmp.set(x, y, z), n, o); };
  const W = (x, z) => { const v = valleyWaterLevel(z); return fin(v) ? v : 0; };
  const ground = (x, z) => { const h = heightAt(x, z); return fin(h) ? h : 0; };
  let boat = null;
  function beachOf(P, depth, clear) {
    const c = homeBeach248(P.land[0], P.land[1], P.water[0], P.water[1], depth, P.want);
    if (!c) return { x: P.water[0], z: P.water[1], yaw: Math.atan2(P.water[0] - P.land[0], P.water[1] - P.land[1]) };
    if (clear && !clear(c)) log('river253 the put-in is not clear of rock: kept');
    if (fin(P.yaw)) { const y4 = { x: c.x, z: c.z, yaw: P.yaw }; if (!clear || clear(y4)) return y4; log('river254 the put-in turned is not clear: the line\'s yaw kept'); }
    return { x: c.x, z: c.z, yaw: c.yaw };
  }
  const PUT = R4 ? R4.put : R.put;
  const PATH = [R4 ? R4.path : [-6, 145.5], [PUT.land[0], PUT.land[1]]];
  function pathD(x, z, out = null) {
    const ax = PATH[0][0], az = PATH[0][1], bx = PATH[1][0] - ax, bz = PATH[1][1] - az;
    const t = clamp(((x - ax) * bx + (z - az) * bz) / Math.max(bx * bx + bz * bz, 1e-6), 0, 1);
    if (out) { out.x = ax + bx * t; out.z = az + bz * t; }
    return Math.hypot(x - ax - bx * t, z - az - bz * t);
  }
  const has = (b) => (S.bits & b) !== 0;
  function near2(f) {
    if (!boat || !boat.aboard || !(boat.S.seatK >= 1) || boat.S.outT > 0) return false;
    const b = boat.B, fx = Math.sin(b.yaw), fz = Math.cos(b.yaw), h = BOAT248.len / 2 - 0.2;
    const t = clamp((f.x - b.x) * fx + (f.z - b.z) * fz, -h, h);
    return Math.hypot(f.x - b.x - fx * t, f.z - b.z - fz * t) < (R4 && f === Fd.rock ? R4.bundle.reach : f.reach);
  }
  let trapM = null, bundleM = null;
  function usePrompt() {
    if (!has(Fd.snag.bit) && near2(Fd.snag)) return Fd.snag.prompt;
    if (!has(Fd.rock.bit) && near2(Fd.rock)) return Fd.rock.prompt;
    return '';
  }
  function take(f, mesh) {
    const id = d.give ? d.give(f.items, boat.B.x, boat.S.W + 0.6, boat.B.z) : '';
    if (!id) return false;
    S.bits |= f.bit; R.r.finds++;
    if (mesh) mesh.visible = false;
    if (d.toast) d.toast(f.took[0], f.took[1], 3600);
    if (sfx.swimOut238) at(f.x, f.z).swimOut238(0.6);
    burst('spray', f.x, boat.S.W + 0.3, f.z, 8, SPLASH);
    const m = d.map ? d.map() : null;
    if (m) m.addMark(f.mark, f.x, f.z, 'found');
    log('river253 find ' + f.mark + ': ' + id);
    if (d.onLeft) d.onLeft();
    return true;
  }
  function use() {
    if (!has(Fd.snag.bit) && near2(Fd.snag)) return take(Fd.snag, trapM);
    if (!has(Fd.rock.bit) && near2(Fd.rock)) return take(Fd.rock, bundleM);
    return false;
  }
  const RV = {
    n: R.n, n9: R.n9, depth: riverDepth253, flow: riverFlow253,
    ring: (x, z, Wl, n, a) => { if (a > 0 && d.ring) d.ring(x, z, a); },
    level: W,
    home: (depth, clear) => beachOf(PUT, depth, clear),
    steady: R4 ? R4.steady : undefined,
    pathD, mark: R.mark, see: R.see, text: R.text,
    use, usePrompt,
    bits: () => S.bits,
    loaded: (c) => { S.bits = c && c.f ? c.f : 0; S.outSaid = false; S.barSaid = false; S.outMarked = false; S.swimSaid = 0; applyFinds(); },
  };
  const [gHeron, gSnag, gTrap, gRock, gDrops, gFly] = await Promise.all([loadGlb('assets/models/heron.glb'), loadGlb('assets/models/rock244-snag.glb'),
    loadGlb(BOAT248.files.trap), loadGlb('assets/models/valley-rocks.glb'), loadGlb('assets/models/drops.glb'), R4 ? loadGlb('assets/models/heron-fly.glb') : null]);
  boat = await createBoat248({ ...d, river: RV });
  if (!boat) return null;
  const B = boat.B, BS = boat.S, scene = d.scene, colliders = d.colliders;
  const OUT = beachOf(R.out, riverDepth253, null);
  const curl = R4 ? createCurl254(boat.root) : null;
  const SURF = { y: 0, pitch: 0 }, FA = { x: 0, z: 0, v: 0, k: 0, up: 1, yaw: 0, rough: 0, carry: 0 };
  const S4 = { y: 0, p: 0, vw: 0, lead: 0, splashT: 9, rough: 0 };
  let rackOut = null;
  if (boat.gr && boat.gr.scene) {
    const fx = Math.sin(OUT.yaw), fz = Math.cos(OUT.yaw), x = OUT.x - fx * 4.2 + fz * 1.6, z = OUT.z - fz * 4.2 - fx * 1.6;
    rackOut = new THREE.Group();
    rackOut.name = 'River253 rack';
    rackOut.add(boat.gr.scene.clone(true));
    shadows(rackOut);
    const ax = fz, az = -fx, y = Math.min(ground(x, z), ground(x + ax * 1.1, z + az * 1.1), ground(x - ax * 1.1, z - az * 1.1));
    rackOut.position.set(x, y - 0.03, z);
    rackOut.rotation.y = Math.atan2(-az, ax);
    rackOut.userData.keep218 = true;
    scene.add(rackOut);
    for (const s of [-1.05, 1.05]) colliders.push({ x: x + ax * s, z: z + az * s, r: 0.42, top: y + 1.9, river253: 'rack' });
  }
  const herons = [];
  if (gHeron) {
    for (const b of Fd.rook.birds) {
      const o = gHeron.scene.clone(true);
      o.name = 'River253 heron';
      shadows(o);
      const g = ground(b[0], b[1]), w = W(b[0], b[1]);
      o.position.set(b[0], Math.max(g, w - 0.18), b[1]);
      o.rotation.y = b[2];
      scene.add(o);
      herons.push({ o, head: o.getObjectByName('Head'), y0: o.getObjectByName('Head') ? o.getObjectByName('Head').rotation.y : 0, ph: b[0] * 1.7 });
    }
  }
  const flight = R4 && gFly && herons.length ? createFlight254({ birds: herons, gFly, rook: Fd.rook.birds, scene, ground, water: W, sfx, at, log,
    burst: (x, y, z) => burst('spray', x, y, z, 6, SPRAY) }) : null;
  let snagM = null;
  {
    const f = Fd.snag, g = ground(f.x, f.z), w = W(f.x, f.z);
    if (gSnag) {
      snagM = gSnag.scene;
      snagM.name = 'River253 snag';
      shadows(snagM);
      snagM.scale.setScalar(0.94);
      snagM.position.set(f.x, g - 0.32, f.z);
      snagM.rotation.y = f.yaw;
      scene.add(snagM);
    }
    colliders.push({ x: f.x, z: f.z, r: f.r, top: w + 3.2, river253: 'snag' });
    if (gTrap) {
      trapM = gTrap.scene;
      trapM.name = 'River253 trap';
      shadows(trapM);
      trapM.position.set(f.x - 0.55, w - 0.42, f.z - 0.25);
      trapM.rotation.set(0.35, 1.2, 0.2);
      scene.add(trapM);
    }
  }
  let rockM = null, bundle4 = null;
  {
    const f = Fd.rock, g = ground(f.x, f.z), w = W(f.x, f.z);
    const src = gRock ? gRock.scene.getObjectByName('RockA') : null;
    let top = w + 0.8;
    if (src) {
      rockM = src.clone(true);
      rockM.name = 'River253 rock';
      rockM.position.set(0, 0, 0); rockM.rotation.set(0, 0, 0); rockM.scale.set(1, 1, 1);
      rockM.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(rockM), sz = bx.getSize(new THREE.Vector3());
      const k = Math.min((w + 0.85 - g) / Math.max(sz.y, 0.1), (f.r * 2.1) / Math.max(sz.x, sz.z, 0.1));
      rockM.scale.setScalar(k);
      rockM.position.set(f.x, g - bx.min.y * k - 0.05, f.z);
      rockM.rotation.y = f.yaw;
      shadows(rockM);
      scene.add(rockM);
      rockM.updateMatrixWorld(true);
      top = new THREE.Box3().setFromObject(rockM).max.y;
    }
    colliders.push({ x: f.x, z: f.z, r: f.r, top, river253: 'rock' });
    const hide = gDrops ? gDrops.scene.getObjectByName('Hide') : null;
    if (hide) {
      bundleM = hide.clone(true);
      bundleM.name = 'River253 bundle';
      if (!R4) bundleM.traverse((m) => { if (m.isMesh && m.material) { m.material = m.material.clone(); if (m.material.color) m.material.color.multiplyScalar(0.55); } });
      bundleM.position.set(f.x + 0.12, top - 0.08, f.z - 0.1);
      bundleM.rotation.set(1.3, f.yaw, 0.25);
      bundleM.scale.setScalar(0.62);
      if (R4) { const ax = -54.5 - f.x, az = 130 - f.z, al = Math.hypot(ax, az) || 1; bundleM.position.set(f.x + (ax / al) * f.r * 0.35, top - 0.02, f.z + (az / al) * f.r * 0.35); bundleM.rotation.set(1.45, Math.atan2(ax, az) + 1.4, 0.1); bundleM.scale.setScalar(R4.bundle.scale); }
      shadows(bundleM);
      scene.add(bundleM);
      if (R4) { bundleM.updateMatrixWorld(true); bundle4 = dressBundle254(bundleM, scene); }
    }
  }
  if (FIX256.on && gRock) { try { dressCairns256({ scene, rock: gRock.scene.getObjectByName('RockA'), ground, log }); } catch (e) { console.warn('[fix256] cairns not built: ' + (e && e.message)); } }
  function applyFinds() {
    if (trapM) trapM.visible = !has(Fd.snag.bit);
    if (bundleM) bundleM.visible = !has(Fd.rock.bit);
  }
  applyFinds();
  const H = d.hunter;
  function seen(x, z, y) {
    const cam = d.camera;
    if (!cam) return true;
    m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    frustum.setFromProjectionMatrix(m4);
    sph.center.set(x, y, z);
    return frustum.intersectsSphere(sph);
  }
  function own(dt, x0, z0) {
    S.frames++;
    const aboard = boat.aboard;
    S.cool = Math.max(0, S.cool - dt);
    const on = riverFlow253(B.x, B.z, FL);
    S.k = on ? FL.k : 0;
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), Wl = BS.W, sp = Math.hypot(B.vx, B.vz);
    if (aboard) { S.minV = Math.min(S.minV, sp); S.maxV = Math.max(S.maxV, sp); }
    const rough = on && fin(B.rough) ? B.rough : 0;
    if (rough > 0.5 && !S.rough && aboard) { S.rough = true; R.r.riffles++; log('river253 into the riffle at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1)); }
    else if (rough < 0.25) S.rough = false;
    const vw = on ? Math.abs((B.vx - FL.x) * fx + (B.vz - FL.z) * fz) : Math.abs(B.f);
    S4.vw = fin(vw) ? vw : 0; S4.rough = rough;
    if (curl) {
      const C4 = R4.curl, afloat = B.g < 0.6 && (aboard || sp > 0.3);
      const want = afloat ? Math.max(sstep4(C4.from, C4.to, S4.vw), C4.rough * rough * sstep4(0.3, 1.2, sp)) : 0;
      curl.update(want, S4.vw + rough * 1.5, dt);
      if (want > 0.3) R4.n.curls++;
    }
    if (rough > 0.15 && sp > R.spray.from && B.g < 0.6) {
      S.sprayT -= dt * rough;
      if (S.sprayT <= 0) {
        S.sprayT = R4 ? R4.spray.every : R.spray.every;
        const lead = B.f >= 0 ? 1 : -1, sx = B.x + fx * 1.85 * lead, sz = B.z + fz * 1.85 * lead;
        if (R4) {
          const hy = (S.dipY || 0) + Wl + 0.12;
          SPRAY4.dir.set(fz * 0.7 + fx * 0.3, 0.25, -fx * 0.7 + fz * 0.3);
          burst('spray', sx + fz * 0.3, hy, sz - fx * 0.3, R4.spray.n, SPRAY4);
          SPRAY4.dir.set(-fz * 0.7 + fx * 0.3, 0.25, fx * 0.7 + fz * 0.3);
          burst('spray', sx - fz * 0.3, hy, sz + fx * 0.3, R4.spray.n, SPRAY4);
          if ((S.frames & 3) === 0) burst('foam', sx - fx * 0.6, Wl + 0.05, sz - fz * 0.6, 2, FOAM4);
          S4.splashT -= R4.spray.every;
          if (S4.splashT <= 0 && rough > 0.45) {
            const sl = R4.spray.slap; S4.splashT = sl[0] + Math.random() * (sl[1] - sl[0]);
            SPLASH4.dir.set(fz * 0.6 + fx * 0.5, 0.6, -fx * 0.6 + fz * 0.5);
            burst('spray', sx + fz * 0.25, hy, sz - fx * 0.25, R4.spray.slapN, SPLASH4);
            SPLASH4.dir.set(-fz * 0.6 + fx * 0.5, 0.6, fx * 0.6 + fz * 0.5);
            burst('spray', sx - fz * 0.25, hy, sz + fx * 0.25, R4.spray.slapN, SPLASH4);
          }
        } else {
          burst('spray', sx + fz * 0.28, Wl + 0.08, sz - fx * 0.28, 3, SPRAY);
          burst('spray', sx - fz * 0.28, Wl + 0.08, sz + fx * 0.28, 3, SPRAY);
          if ((S.frames & 3) === 0) burst('foam', sx - fx * 0.6, Wl + 0.03, sz - fz * 0.6, 1, FOAM);
        }
        R.r.sprays++;
      }
      if (aboard) {
        S.roughT -= dt;
        if (S.roughT <= 0) { S.roughT = 0.55 + 0.5 * Math.random(); if (sfx.hull248) at(B.x, B.z).hull248('scrape', 0.18 + 0.22 * rough); }
      }
    }
    if (on && S.cool <= 0) {
      for (const c of R.chutes) {
        const v = chuteCross253(c, x0, z0, B.x, B.z, FL.x, FL.z, dt);
        if (!(v > R.chute.from)) continue;
        S.chuteT = 0; S.drop = c.drop * clamp(v / 2.5, 0.6, 1.2); S.cool = R.chute.every; S.lastChute = c.id;
        R.r.chutes++;
        if (R4) {
          S.drop = R4.hull.bury * clamp(v / 2.5, 0.6, 1.2); R4.n.splashes++;
          const hy = Wl + (S.dipY || 0) + 0.08, bx = B.x + fx * 1.7, bz = B.z + fz * 1.7;
          SPLASH4.dir.set(fz * 0.8 + fx * 0.4, 0.3, -fx * 0.8 + fz * 0.4);
          burst('spray', bx + fz * 0.3, hy, bz - fx * 0.3, R4.hull.splash / 2, SPLASH4);
          SPLASH4.dir.set(-fz * 0.8 + fx * 0.4, 0.3, fx * 0.8 + fz * 0.4);
          burst('spray', bx - fz * 0.3, hy, bz + fx * 0.3, R4.hull.splash / 2, SPLASH4);
          burst('foam', bx, hy - 0.04, bz, R4.hull.foam, FOAM4);
        } else {
          burst('spray', B.x + fx * 1.6, Wl + 0.1, B.z + fz * 1.6, 22, SPLASH);
          burst('foam', B.x + fx * 1.2, Wl + 0.05, B.z + fz * 1.2, 5, FOAM);
        }
        if (d.ring) d.ring(B.x + fx * 1.2, B.z + fz * 1.2, 1.1);
        if (sfx.splash170) at(B.x, B.z).splash170(0.55);
        if (sfx.hull248) at(B.x, B.z).hull248('bump', 0.45);
        log('river253 chute ' + c.id + ' at ' + v.toFixed(2) + ' m/s');
        break;
      }
    }
    if (R4) {
      hullOnSurf254(B.x, B.z, B.yaw, BOAT248.ends, SURF);
      let by = 0, bp = 0;
      if (S.chuteT < R.chute.t) { S.chuteT += dt; by = chuteDip253(S.chuteT / R.chute.t, S.drop); bp = S.drop > 0 ? (-by / S.drop) * 0.06 : 0; }
      const ke = 1 - Math.exp(-R4.hull.ease * dt);
      S4.y += (SURF.y * R4.hull.heave - S4.y) * ke; S4.p += (SURF.pitch - S4.p) * ke;
      if (!fin(S4.y + S4.p)) { S4.y = 0; S4.p = 0; R4.n.nan++; }
      BS.dipY = S4.y + by; BS.dipP = S4.p + bp;
    } else if (S.chuteT < R.chute.t) {
      S.chuteT += dt;
      const dy = chuteDip253(S.chuteT / R.chute.t, S.drop);
      BS.dipY = dy; BS.dipP = S.drop > 0 ? (-dy / S.drop) * R.chute.pitch : 0;
    } else { BS.dipY = 0; BS.dipP = 0; }
    if (aboard && boat.IN.fwd > 0.2 && on && FL.v > R.refuse.flow) {
      const cs = (fx * FL.x + fz * FL.z) / Math.max(FL.v, 1e-3);
      if (cs < -0.5 && B.f < R.refuse.v) S.upT += dt; else S.upT = 0;
      if (S.upT > R.refuse.t) {
        S.upT = -99; R.r.refused++;
        if (!has(8)) { S.bits |= 8; if (d.toast) d.toast(R.text.refuse[0], R.text.refuse[1], 3600); }
        log('river253 a riffle not paddled up at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1));
      }
    } else if (S.upT > 0) S.upT = 0;
    if (!aboard && S.upT < 0) S.upT = 0;
    if (aboard && B.z > 160 && B.z < 176) S.fromFord = true;
    const dOut = Math.hypot(B.x - OUT.x, B.z - OUT.z);
    if (aboard && dOut < 14 && !S.outSaid) { S.outSaid = true; if (d.toast) d.toast(R.text.out[0], R.text.out[1], 3600); }
    if (aboard && S.fromFord && dOut < 6) { S.fromFord = false; R.r.runs++; log('river253 a run done at the pull-out'); }
    if (aboard && B.g > 0.6 && B.z > R.bar.z0 - 1 && !S.barSaid) { S.barSaid = true; if (d.toast) d.toast(R.text.bar[0], R.text.bar[1], 3600); }
    if (!S.outMarked && (S.frames & 15) === 0 && H && Math.hypot(H.pos.x - OUT.x, H.pos.z - OUT.z) < R.seeOut) {
      const m = d.map ? d.map() : null;
      if (m) { S.outMarked = true; m.addMark(R.markOut, OUT.x, OUT.z, 'seen'); }
    }
    const Rk = Fd.rook;
    if (H && herons.length) {
      const dh = Math.hypot(H.pos.x - Rk.x, H.pos.z - Rk.z);
      if (flight) {
        flight.step(dt);
        const p = flight.at(), dp = Math.hypot(H.pos.x - p.x, H.pos.z - p.z);
        if (!aboard && H.state !== 'swim' && !flight.flying && dp < Rk.flush && (!S.flown || flight.downT > R4.heron.again)) {
          if (flight.flush(H.pos.x, H.pos.z)) {
            if (!S.flown) { R.r.flushed++; log('river253 the herons put up by a man on foot'); }
            S.flown = flight.set !== 0; S.flushT = 0;
          }
        } else if (S.flown && !flight.flying) {
          S.flushT += dt;
          if (S.flushT > 30 && dh > Rk.back && dp > Rk.back) { flight.home(); S.flown = false; }
        }
      } else if (!S.flown && !aboard && H.state !== 'swim' && dh < Rk.flush) {
        S.flown = true; S.flushT = 0; R.r.flushed++;
        for (const h of herons) h.o.visible = false;
        if (sfx.critCroak219) at(Rk.x, Rk.z).critCroak219(1);
        if (sfx.critFlush218) at(Rk.x, Rk.z).critFlush218(0.6);
        log('river253 the herons put up by a man on foot');
      } else if (S.flown) {
        S.flushT += dt;
        if (S.flushT > 30 && dh > Rk.back) { S.flown = false; for (const h of herons) h.o.visible = true; }
      }
      if (!S.flown && aboard && !has(Rk.bit) && dh < Rk.see) {
        S.bits |= Rk.bit; R.r.finds++;
        if (d.toast) d.toast(Rk.text[0], Rk.text[1], 4200);
        const m = d.map ? d.map() : null;
        if (m) m.addMark(Rk.mark, Rk.x, Rk.z, 'seen');
        if (sfx.critCroak219) at(Rk.x, Rk.z).critCroak219(0.5);
        log('river253 find the herons');
        if (d.onLeft) d.onLeft();
      }
      if (!S.flown && dh < 60) {
        const t = S.frames / 60;
        for (const h of herons) if (h.head) h.head.rotation.y = h.y0 + 0.35 * Math.sin(t * 0.37 + h.ph) * (Math.sin(t * 0.11 + h.ph) > 0.3 ? 1 : 0.2);
      }
    }
    if (H && H.state === 'swim') {
      for (const f of [Fd.snag, Fd.rock]) {
        if (has(f.bit) || (S.swimSaid & f.bit) || Math.hypot(H.pos.x - f.x, H.pos.z - f.z) > f.reach) continue;
        S.swimSaid |= f.bit;
        if (d.toast) d.toast(f.swim[0], f.swim[1], 3400);
      }
    }
    if (bundle4) bundle4.step(dt, aboard ? Math.hypot(B.x - Fd.rock.x, B.z - Fd.rock.z) : 99, !has(Fd.rock.bit));
    S.backT += dt;
    if (S.backT > R.back.every && H) {
      S.backT = 0;
      const home = BS.home;
      if (home) {
        const dHB = Math.hypot(H.pos.x - B.x, H.pos.z - B.z), dHH = Math.hypot(H.pos.x - home.x, H.pos.z - home.z), dBH = Math.hypot(B.x - home.x, B.z - home.z);
        const yB = fin(BS.y) ? BS.y : 0;
        if (backOk253(aboard, dHB, dHH, seen(B.x, B.z, yB), seen(home.x, home.z, yB), dBH)) {
          boat.place(home.x, home.z, home.yaw); R.r.back++;
          log('river253 the empty canoe back at its put-in (was at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1) + ')');
          if (d.onLeft) d.onLeft();
        }
      }
    }
    if (FIX256.on && H) out256(aboard, dt);
    if (!fin(BS.dipY + BS.dipP)) { BS.dipY = 0; BS.dipP = 0; R.r.nan++; }
  }
  const S6 = { was: false, t: 0, marked: false };
  function out256(aboard, dt) {
    const dBO = Math.hypot(B.x - OUT.x, B.z - OUT.z), K = FIX256.back;
    if (S6.was && !aboard && dBO < K.out && Math.hypot(H.pos.x - OUT.x, H.pos.z - OUT.z) < K.out + 4) {
      FIX256.n.outSay++;
      const m = d.map ? d.map() : null;
      if (m && !S6.marked) { S6.marked = true; FIX256.n.mark++; m.addMark(FIX256.mark, FIX256.markAt[0], FIX256.markAt[1], 'seen'); }
      if (d.toast) d.toast(K.text[0], K.text[1], 5200);
      log('fix256 out at the pull-out: the canoe left for the river men');
    }
    S6.was = aboard;
    S6.t += dt;
    if (S6.t < R.back.every) return;
    S6.t = 0;
    const home = BS.home;
    if (!home) return;
    const yB = fin(BS.y) ? BS.y : 0, dHB = Math.hypot(H.pos.x - B.x, H.pos.z - B.z), dBH = Math.hypot(B.x - home.x, B.z - home.z);
    if (!outBack256(aboard, dBO, dHB, dHB <= FIX256.back.far && seen(B.x, B.z, yB), dBH)) return;
    boat.place(home.x, home.z, home.yaw); R.r.back++; FIX256.n.back++;
    log('fix256 the empty canoe carried back from the pull-out to its put-in (he was ' + dHB.toFixed(0) + ' m off)');
    if (d.onLeft) d.onLeft();
  }
  const CAM = { lift: 0, dist: 0, pitch: 0 }, PICK = { x: 0, z: 0 };
  function pick() {
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), h = BOAT248.len / 2 - 0.25;
    const t = H ? clamp((H.pos.x - B.x) * fx + (H.pos.z - B.z) * fz, -h, h) : 0;
    PICK.x = B.x + fx * t; PICK.z = B.z + fz * t;
    return PICK;
  }
  const api = {
    boat, root: boat.root, B,
    step(dt, inp) {
      const x0 = B.x, z0 = B.z;
      boat.step(dt, inp);
      if (dt > 0) own(Math.min(dt, 0.1), x0, z0);
    },
    after: () => boat.after(),
    interact: () => boat.interact(),
    prompt: () => boat.prompt(),
    near: () => boat.near(),
    camFollow(cam, dt) {
      if (!R4) { boat.camFollow(cam, dt); return; }
      if (!boat.aboard || !cam || !(dt > 0)) return;
      const C = BOAT248.cam, fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), ah = R4.cam.ahead;
      let bend = NaN;
      if (riverFlow253(B.x + fx * ah, B.z + fz * ah, FA) && FA.v > 0.2) bend = wrap4(Math.atan2(FA.x, FA.z) - B.yaw);
      const goalLead = camLead254(B.w, bend, B.f);
      S4.lead += (goalLead - S4.lead) * (1 - Math.exp(-2 * dt));
      if (!fin(S4.lead)) S4.lead = 0;
      if (!(cam.turnIdle > C.idle) || Math.abs(B.f) < C.from || cam.lock) return;
      const goal = B.yaw + S4.lead + (B.f >= 0 ? Math.PI : 0), dlt = wrap4(goal - cam.yaw), r = R4.cam.follow;
      cam.yaw += clamp(dlt, -r * dt, r * dt) * Math.min(1, Math.abs(dlt) / 0.3 + 0.2);
      if (!fin(cam.yaw)) cam.yaw = goal;
    },
    camAdd() {
      const c = boat.camAdd(), k = S.chuteT < R.chute.t && S.drop > 0 ? (R4 ? Math.max(0, -chuteDip253(S.chuteT / R.chute.t, S.drop) / S.drop) : -BS.dipY / S.drop) : 0;
      CAM.lift = c.lift - R.chute.cam * k; CAM.dist = c.dist; CAM.pitch = c.pitch + 0.05 * k;
      if (R4 && boat.aboard) { const rk = clamp(fin(S4.rough) ? S4.rough : 0, 0, 1); CAM.lift -= R4.cam.low * rk; CAM.pitch -= R4.cam.pitch * rk; }
      return CAM;
    },
    place: (x, z, yaw) => boat.place(x, z, yaw),
    save: () => boat.save(),
    load: (saved) => {
      boat.load(saved);
      if (oldPutIn254(saved) && BS.home) { boat.place(BS.home.x, BS.home.z, BS.home.yaw); RIVER254.n.moved++; log('river254 the canoe from the old put-in to the new one'); }
      if (B.g < 0.5 && riverFlow253(B.x, B.z, FL)) { B.vx = FL.x; B.vz = FL.z; }
    },
    leave: (why) => boat.leave(why),
    get aboard() { return boat.aboard; },
    get w() { return boat.w; },
    get state() { return boat.state; },
    get bits() { return S.bits; },
    read() {
      const r = boat.read();
      riverFlow253(B.x, B.z, FL);
      return { on: true, state: boatWord248(boat.aboard, B), aboard: boat.aboard, pos: r.pos, yaw: r.yaw, speed: r.speed, ground: +Math.hypot(B.vx, B.vz).toFixed(2), depth: r.depth, g: r.g,
        flow: { v: +FL.v.toFixed(2), x: +FL.x.toFixed(2), z: +FL.z.toFixed(2), k: +FL.k.toFixed(2), up: +FL.up.toFixed(2) },
        dip: +BS.dipY.toFixed(3), chute: S.lastChute, finds: S.bits, home: BS.home ? { ...BS.home } : null, out: { x: +OUT.x.toFixed(2), z: +OUT.z.toFixed(2), yaw: +OUT.yaw.toFixed(2) },
        speeds: [+(S.minV === 99 ? 0 : S.minV).toFixed(2), +S.maxV.toFixed(2)], herons: herons.length && !S.flown, lastExit: r.lastExit, airFrames: r.airFrames, taught: r.taught,
        r254: R4 ? { ...R4.n, surf: +S4.y.toFixed(3), pitch: +S4.p.toFixed(3), vw: +S4.vw.toFixed(2), lead: +S4.lead.toFixed(3), curl: curl ? +curl.k.toFixed(2) : 0,
          herons: flight ? { set: flight.set, flying: flight.flying } : null, glint: !!(bundle4 && bundle4.sprite && bundle4.sprite.visible) } : null,
        n: { ...R.r, boards: R.n.boards, strokes: R.n.strokes, bumps: R.n.bumps, grounds: R.n.grounds, exits: R.n.exits, exitGround: R.n.exitGround, exitSwim: R.n.exitSwim, nan: R.r.nan + R.n.nan } };
    },
    resetSpeeds() { S.minV = 99; S.maxV = 0; },
    pick,
  };
  if (typeof window !== 'undefined') window.__river253 = api;
  log('river253 the river canoe at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1) + ' (pull-out ' + OUT.x.toFixed(1) + ', ' + OUT.z.toFixed(1) + ')');
  return api;
}
export function pairBoats253(lake, river) {
  if (!river) return lake;
  const one = () => (lake && lake.aboard ? lake : river.aboard ? river : lake && lake.near() ? lake : river.near() ? river : lake || river);
  const lens = () => (lake && lake.w > river.w ? lake : river);
  return {
    lake, river,
    step(dt, inp) { if (lake) lake.step(dt, inp); river.step(dt, inp); },
    after() { if (lake) lake.after(); river.after(); },
    interact: () => one().interact(),
    near: () => !!((lake && lake.near()) || river.near()),
    prompt: () => one().prompt(),
    camFollow(cam, dt) { if (lake) lake.camFollow(cam, dt); river.camFollow(cam, dt); },
    camAdd: () => lens().camAdd(),
    leave(why) { if (lake) lake.leave(why); river.leave(why); },
    save() { const s = (lake ? lake.save() : null) || {}; const rv = river.save(); return cleanBoat248(rv ? { ...s, rv } : s); },
    load(saved) { if (lake) lake.load(saved); this.loadRiver(saved); },
    loadRiver(saved) { const c = cleanBoat248(saved); river.load(c && c.rv ? c.rv : null); },
    get aboard() { return !!((lake && lake.aboard) || river.aboard); },
    get w() { return Math.max(lake ? lake.w : 0, river.w); },
    get B() { const o = one(); return o === river ? river.pick() : o.B; },
  };
}
