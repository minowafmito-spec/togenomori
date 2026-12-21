import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt, resolveCircle, waterAt238, swimFx238, dripFx249, waterTime249, WADE65 } from './world.js';
import { LAKE218 } from './free218.js';
import { SWIM238 } from './swim238.js';
import { MOVE239, fairState239, fairWarn239 } from './move239.js';
import { BOAT248, BOAT249, boatState248, hullStep248, hullSit248, exitSpot248, exitPrompt248, cleanBoat248, boatSpot248, homeBeach248, boatWord248, wakeStep249, wakeReset249, nearestBeach249 } from './boat248.js';
import { createBeach249, createStow249 } from './boat249-view.js';
import { cleanRiver253 } from './river253.js';
import { FIX256, shove256, shoveState256 } from './fix256.js';
const fin = (v) => Number.isFinite(v);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
async function loadGlb(url) {
  try { return await new GLTFLoader().loadAsync(url); } catch (e) { console.warn('[boat248] ' + url + ' not loaded: ' + (e && e.message)); return null; }
}
function shrink(mat, size) {
  const map = mat && mat.map, img = map && map.image;
  if (!img || !(img.width > size) || typeof document === 'undefined') return;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = Math.max(1, Math.round(size * img.height / img.width));
  const c = cv.getContext('2d');
  if (!c) return;
  c.drawImage(img, 0, 0, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = map.anisotropy;
  t.name = (map.name || 'map') + ' ' + size;
  mat.map = t; mat.needsUpdate = true;
  map.dispose();
}
function dress(obj, name, low, lowTex) {
  obj.traverse((m) => {
    if (!m.isMesh) return;
    m.castShadow = true; m.receiveShadow = true;
    for (const mt of [m.material].flat()) {
      if (!mt) continue;
      mt.name = name;
      if (mt.map) mt.map.anisotropy = 8;
      if (low) shrink(mt, lowTex);
    }
  });
}
export async function createBoat248(d) {
  const C = BOAT248;
  if (!C.on) return null;
  const C9 = BOAT249, N9 = C9.on;
  const RV = d.river || null, N = RV ? RV.n : C.n, N9c = RV ? RV.n9 : C9.n, TAG = RV ? RV.tag || 'river253' : 'boat248';
  const [gh, gp, gt, gr] = await Promise.all([loadGlb(C.files.hull), loadGlb(C.files.paddle), RV ? null : loadGlb(C.files.trap), N9 ? loadGlb(C9.files.rack) : null]);
  if (!gh || !gp) { console.info('[boat248] no model: no canoe'); return null; }
  const { scene, hunter, sfx, colliders } = d;
  const low = !!d.quality && d.quality.level === 'low';
  const root = new THREE.Group();
  root.name = RV ? RV.name || 'River253 canoe' : 'Boat248';
  root.rotation.order = 'YXZ';
  root.add(gh.scene);
  dress(gh.scene, N9 ? 'Boat249 Wood' : 'Boat248 Wood', low, 512);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(gh.scene);
  let floorY = 0.12;
  {
    const rc = new THREE.Raycaster(new THREE.Vector3(0, box.max.y + 1, C.seat.z + (N9 ? 0.6 : 0)), new THREE.Vector3(0, -1, 0));
    const hits = rc.intersectObject(gh.scene, true);
    let y = NaN;
    for (const h of hits) if (h.face && h.face.normal.y > 0.3 && h.point.y > 0.03 && h.point.y < box.max.y * 0.6 && !(h.point.y > y)) y = h.point.y;
    if (fin(y)) floorY = y;
  }
  const lidY = C.draft + 0.07;
  {
    const N = 16, z0 = box.min.z, dz = (box.max.z - box.min.z) / N, hw = new Float32Array(N + 1), v = new THREE.Vector3();
    gh.scene.traverse((m) => {
      if (!m.isMesh) return;
      const P = m.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld);
        if (Math.abs(v.y - lidY) > 0.09) continue;
        const k = Math.round((v.z - z0) / dz);
        if (k >= 0 && k <= N && Math.abs(v.x) > hw[k]) hw[k] = Math.abs(v.x);
      }
    });
    const pos = [], idx = [];
    for (let k = 0; k <= N; k++) {
      const w = Math.max(0, hw[k] - 0.04), z = z0 + dz * k;
      pos.push(-w, lidY, z, w, lidY, z);
      if (k < N) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(idx);
    const lid = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, transparent: true, side: THREE.DoubleSide }));
    lid.material.name = 'Boat248 Lid';
    lid.name = 'Boat248 lid'; lid.renderOrder = -1; lid.castShadow = false; lid.receiveShadow = false;
    root.add(lid);
  }
  scene.add(root);
  const paddle = new THREE.Group();
  paddle.name = 'Boat248 paddle';
  paddle.add(gp.scene);
  dress(gp.scene, 'Boat248 Paddle', low, 256);
  scene.add(paddle);
  const B = boatState248();
  const S = { aboard: false, seatK: 1, from: new THREE.Vector3(), w: 0, y: NaN, pitch: 0, taught: false, r: false, marked: false, wakeT: 0, saidT: 0, spent: false,
    tipY: 0, tipIn: 0, W: 0, trapSaid: 0, home: null, airFrames: 0, lastExit: '', frames: 0, outT: 0, gndT: 0,
    ph0: 0, dripT: 0, idleT: 0, wakeK: 0, lapK: 0, drift: null, boardT: 0, strokeT: -1, tipMin: 9, tipMax: -9,
    dipY: 0, dipP: 0, rvKeep: null, svKeep: null, bvKeep: null };
  const OUT = { kind: '', x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, yaw: 0 };
  const R = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, lean: 0, gait: 0, speed: 0 };
  const IN = { fwd: 0, turn: 0, burst: false }, EV = { stroke: 0, ground: 0, bump: 0 };
  const W6 = shoveState256(), FL6 = { x: 0, z: 0, v: 0, k: 0, up: 1, yaw: 0, rough: 0, carry: 0 };
  const WQ = { depth: 0, ground: 0, surface: 0 }, SIT = { y: 0, pitch: 0 }, SPOT = { kind: 'swim', x: 0, z: 0 }, CADD = { lift: 0, dist: 0, pitch: 0 };
  const tmp = new THREE.Vector3(), tmpB = new THREE.Vector3(), seatW = new THREE.Vector3(), TIP = new THREE.Vector3(NaN, NaN, NaN);
  const HL = new THREE.Vector3(), HR = new THREE.Vector3(), GA = new THREE.Vector3(), TA = new THREE.Vector3(), GB = new THREE.Vector3(), TB = new THREE.Vector3();
  const DIR = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), NRM = new THREE.Vector3(), FWD = new THREE.Vector3(), QT = new THREE.Quaternion();
  const SPRAY = { speed: 1.1, up: 1.3, spread: 0.3 }, SPRAY2 = { speed: 1.8, up: 1.0, spread: 0.6 };
  const readout = { state: 'none', aboard: false, pos: { x: 0, y: 0, z: 0 }, yaw: 0, speed: 0, depth: 0, g: 0, n: N };
  let stow = null, beach = null;
  const depthAt = RV ? (x, z) => { const v = RV.depth(x, z); return fin(v) ? v : 0; } : (x, z) => { const v = waterAt238(x, z, WQ).depth; return fin(v) ? v : 0; };
  const ring = RV ? RV.ring : swimFx238;
  const ENV = {
    depth: depthAt,
    flow: RV ? RV.flow : undefined,
    steady: RV ? RV.steady : undefined,
    push: (x, z, r, out) => {
      tmp.set(x, 0, z);
      resolveCircle(tmp, r, colliders, true);
      out.x = tmp.x - x; out.z = tmp.z - z;
      return fin(out.x + out.z) && (out.x !== 0 || out.z !== 0);
    },
    ground: (x, z) => { const h = heightAt(x, z); return fin(h) ? h : 0; },
    free: (x, z) => { tmpB.set(x, 0, z); resolveCircle(tmpB, 0.38, colliders, true); return Math.hypot(tmpB.x - x, tmpB.z - z) < 0.25; },
  };
  function log(s) { if (d.log) d.log(s); }
  function at() { return sfx.at ? sfx.at(B.x, B.z) : sfx; }
  let trap = null;
  const T = C.trap;
  if (gt) {
    trap = new THREE.Group();
    trap.name = 'Boat248 trap';
    trap.add(gt.scene);
    dress(gt.scene, 'Boat248 Trap', low, 256);
    const q = waterAt238(T.x, T.z, WQ);
    trap.position.set(T.x, q.ground - 0.35, T.z);
    trap.rotation.y = 2.2;
    scene.add(trap);
    if (q.depth > 0.3) colliders.push({ x: T.x, z: T.z, r: T.r, top: q.surface + 0.9, boat248: 'trap' });
  }
  const trapNear = () => !!trap && !S.r && S.aboard && S.seatK >= 1 && !(S.outT > 0) && Math.hypot(B.x - T.x, B.z - T.z) < T.reach;
  function trapTake() {
    if (!trapNear() || !d.give) return false;
    const id = d.give(T.items, B.x, S.W + 0.6, B.z);
    if (!id) return false;
    S.r = true; N.trap++;
    if (d.toast) d.toast(T.took[0], T.took[1], 3400);
    if (sfx.swimOut238) at().swimOut238(0.7);
    tmp.set((B.x + T.x) / 2, S.W + 0.3, (B.z + T.z) / 2);
    if (d.particles) d.particles.burst('spray', tmp, 8, SPRAY2);
    log(TAG + ' trap: ' + id);
    if (d.onLeft) d.onLeft();
    return true;
  }
  function sit(dt) {
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
    const q = waterAt238(B.x, B.z, WQ);
    S.W = q.depth > 0.01 ? q.surface : RV ? RV.level(B.x, B.z) : fin(LAKE218.W) ? LAKE218.W : q.ground;
    hullSit248(S.W, ENV.ground(B.x + fx * C.ends, B.z + fz * C.ends), ENV.ground(B.x - fx * C.ends, B.z - fz * C.ends), B.bob, SIT);
    const k = dt > 0 ? 1 - Math.exp(-10 * dt) : 1;
    S.y = fin(S.y) ? S.y + (SIT.y - S.y) * k : SIT.y;
    S.pitch += (SIT.pitch - S.pitch) * k;
    if (!fin(S.y + S.pitch)) { S.y = SIT.y; S.pitch = SIT.pitch; }
    root.position.set(B.x, S.y + S.dipY, B.z);
    root.rotation.set(S.pitch + B.pitch + S.dipP, B.yaw, B.roll);
    root.updateMatrixWorld(true);
  }
  function seat(dt) {
    seatW.set(0, N9 ? C9.seat.y : floorY + C.seat.up, C.seat.z).applyMatrix4(root.matrixWorld);
    let x = seatW.x, y = seatW.y - (hunter.hipsRestY || 0.92), z = seatW.z;
    if (S.seatK < 1) {
      S.seatK = Math.min(1, S.seatK + (fin(dt) ? dt : 0) / C.seat.t);
      const u = S.seatK * S.seatK * (3 - 2 * S.seatK);
      x = S.from.x + (x - S.from.x) * u; z = S.from.z + (z - S.from.z) * u;
      y = S.from.y + (y - S.from.y) * u + C.seat.hop * Math.sin(Math.PI * u);
    }
    if (fin(x + y + z)) { R.x = x; R.y = y; R.z = z; }
    R.yaw = B.yaw; R.pitch = 0; R.roll = B.roll; R.speed = B.f; R.lean = 0; R.gait = 0;
    B.out = S.seatK < 1 ? 1 - S.seatK * S.seatK * (3 - 2 * S.seatK) : 0;
  }
  function lineD(x, z, out) {
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), h = C.len / 2 - 0.25;
    const t = clamp((x - B.x) * fx + (z - B.z) * fz, -h, h);
    const cx = B.x + fx * t, cz = B.z + fz * t;
    if (out) { out.x = cx; out.z = cz; }
    return Math.hypot(x - cx, z - cz);
  }
  function canBoard() {
    if (S.aboard || !hunter) return false;
    const st = hunter.state;
    if (st !== 'move' && st !== 'swim') return false;
    if (hunter.v238 && hunter.v238.air) return false;
    return lineD(hunter.pos.x, hunter.pos.z) < C.reach && Math.abs(hunter.pos.y - S.y) < 2.6;
  }
  function board() {
    if (!canBoard()) return false;
    S.aboard = true; S.seatK = 0; S.from.copy(hunter.pos); N.boards++; S.spent = false;
    S.fromSwim = hunter.state === 'swim';
    if (MOVE239.on && !hunter.f239) hunter.f239 = fairState239();
    if (hunter.f239) hunter.f239.ask = false;
    hunter.state = 'ride238'; hunter.t = 0; hunter.charge = 0; hunter.chargedFull = false;
    hunter.ride238 = R; hunter.boat248 = B;
    if (hunter.sw238) hunter.sw238.climb = 0;
    if (hunter.vel) hunter.vel.set(0, 0, 0);
    B.rock = 0.6;
    S.boardT = 0; S.strokeT = -1;
    if (N9 && !S.fromSwim) {
      const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
      if (depthAt(B.x + fx * C.ends, B.z + fz * C.ends) > depthAt(B.x, B.z) + 0.02) { B.vx += fx * C9.seat.push; B.vz += fz * C9.seat.push; N9c.push++; }
    }
    seat(0);
    if (sfx.hull248) at().hull248('board', 0.8);
    if (!S.taught) { S.taught = true; const tt = RV ? RV.text.teach : C.text.teach; if (d.toast) d.toast(tt[0], tt[1], 5600); }
    log(TAG + ' board at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1));
    return true;
  }
  function leave(why = 'F') {
    if (!S.aboard) return false;
    if (why === 'F' && !(S.outT > 0)) {
      if (S.seatK < 1) return false;
      exitSpot248(B, ENV, S.W, SPOT);
      OUT.kind = SPOT.kind; OUT.x = SPOT.x; OUT.z = SPOT.z;
      OUT.y = SPOT.kind === 'ground' ? ENV.ground(SPOT.x, SPOT.z) : S.W - 0.95;
      OUT.fx = R.x; OUT.fy = R.y; OUT.fz = R.z;
      OUT.yaw = SPOT.kind === 'ground' ? Math.atan2(SPOT.x - R.x, SPOT.z - R.z) : B.yaw;
      if (!fin(OUT.yaw)) OUT.yaw = B.yaw;
      S.outT = C.exit.t; B.rock = 0.7; B.stroking = false; B.phase = 0;
      if (sfx.hull248) at().hull248('board', 0.6);
      return true;
    }
    S.aboard = false; N.exits++; S.outT = 0; B.out = 0;
    if (why === 'done') {
      hunter.pos.set(OUT.x, OUT.y, OUT.z);
      hunter.facing = OUT.yaw;
      if (hunter.state === 'ride238') { hunter.state = 'move'; hunter.t = 0; }
      if (OUT.kind === 'ground') N.exitGround++;
      else {
        N.exitSwim++;
        if (d.toast) d.toast(C.text.swim[0], C.text.swim[1]);
      }
      S.lastExit = OUT.kind;
      B.vx -= (OUT.x - B.x) * 0.25; B.vz -= (OUT.z - B.z) * 0.25;
    } else {
      if (hunter.state === 'ride238') { hunter.state = 'move'; hunter.t = 0; }
      if (why === 'thrown') { N.thrown++; B.rock = 1; }
      S.lastExit = why;
    }
    hunter.ride238 = null; hunter.boat248 = null;
    if (hunter.v238) { hunter.v238.air = false; hunter.v238.vy = 0; if (fin(hunter.pos.y)) hunter.v238.y = hunter.pos.y; }
    hunter.g = null; hunter.f50 = null;
    if (WADE65.last && WADE65.target === hunter.pos) WADE65.last.copy(hunter.pos);
    B.stroking = false; B.phase = 0;
    log(TAG + ' exit (' + S.lastExit + ') at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1));
    if (why === 'done' && d.onLeft) d.onLeft();
    return true;
  }
  function outStep(dt) {
    S.outT -= dt;
    const u0 = clamp(1 - S.outT / C.exit.t, 0, 1), u = u0 * u0 * (3 - 2 * u0);
    R.x = OUT.fx + (OUT.x - OUT.fx) * u; R.z = OUT.fz + (OUT.z - OUT.fz) * u;
    R.y = OUT.fy + (OUT.y - OUT.fy) * u + C.exit.hop * Math.sin(Math.PI * u) * (OUT.kind === 'ground' ? 1 : 0.4);
    R.yaw = B.yaw + wrap(OUT.yaw - B.yaw) * u; R.speed = 0;
    B.out = u;
    if (!fin(R.x + R.y + R.z)) { R.x = OUT.x; R.y = OUT.y; R.z = OUT.z; }
    if (S.outT <= 0) leave('done');
  }
  function interact() {
    if (S.aboard) { if (S.outT > 0) return true; if (trapNear() && trapTake()) return true; if (RV && RV.use && RV.use()) return true; leave('F'); return true; }
    return canBoard() ? board() : false;
  }
  function step(dt, inp) {
    if (!(dt > 0) || !hunter) return;
    const dtc = Math.min(dt, 0.1);
    S.frames++; S.dtLast = dtc;
    S.saidT = Math.max(0, S.saidT - dtc);
    if (S.aboard && hunter.state !== 'ride238') leave(hunter.state === 'hurt' || hunter.state === 'down' || hunter.state === 'dead' ? 'thrown' : 'other');
    IN.fwd = 0; IN.turn = 0; IN.burst = false;
    S.gndT = Math.max(0, S.gndT - dtc);
    if (S.aboard) { S.boardT += dtc; if (S.strokeT < 0 && B.stroking) S.strokeT = S.boardT; }
    if (S.aboard && S.seatK >= (N9 ? C9.seat.keys : 1) && !(S.outT > 0) && inp && !inp.locked && inp.move) {
      IN.fwd = fin(inp.move.y) ? inp.move.y : 0; IN.turn = fin(inp.move.x) ? inp.move.x : 0;
      if (inp.sprint && IN.fwd > 0.2) {
        if (S.spent && hunter.st >= C.stamina.min * 2) S.spent = false;
        if (!S.spent && hunter.st > 1) { IN.burst = true; hunter.st = Math.max(0, hunter.st - C.stamina.drain * dtc); hunter.stDelay = 0.6; }
        if (!S.spent && hunter.st <= 1) { S.spent = true; if (d.toast && !(S.saidT > 0)) { S.saidT = 6; d.toast(C.text.spent[0], C.text.spent[1]); } }
      }
    }
    if (S.aboard) {
      const F = hunter.f239;
      if (F && F.ask) {
        const kind = F.ask;
        F.ask = false; B.rock = 1;
        if (sfx.hull248) at().hull248('bump', 0.6);
        if (kind !== 2) { N.spared++; if (d.toast) d.toast(C.text.fair[0], C.text.fair[1]); log(TAG + ' a blow at the paddler spared'); }
      }
      const nm = d.danger ? d.danger() : null;
      if (nm && F) { if (!(F.warn > 0) && d.toast) d.toast(nm + 'に気づかれた', '漕いで岸を離れる'); fairWarn239(F); }
    }
    if (FIX256.on && RV && S.aboard) {
      const fl = RV.flow(B.x, B.z, FL6), n6 = FIX256.n.shoves;
      shove256(W6, B, IN.fwd < -0.2, B.g > 0.6 || !!B.stuck, depthAt, dtc, fl ? FL6.x : NaN, fl ? FL6.z : NaN);
      if (FIX256.n.shoves !== n6) {
        B.rock = Math.max(B.rock, 0.5);
        if (sfx.hull248) at().hull248('scrape', 0.5);
        log(TAG + ' fix256 shoved off the bank at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1));
      }
    } else if (W6.push > 0 || W6.t > 0) { W6.push = 0; W6.t = 0; }
    const moving = S.aboard || Math.abs(B.vx) + Math.abs(B.vz) > 0.01 || B.rock > 0 || (!!RV && B.g < 0.6);
    if (moving) hullStep248(B, IN, ENV, dtc, EV); else { EV.stroke = 0; EV.ground = 0; EV.bump = 0; B.t += dtc; B.bob = C.bob.swell * Math.sin(B.t * 1.7) * (1 - B.g); }
    sit(dtc);
    if (EV.stroke) {
      N.strokes++;
      const hs = B.side * (B.rSide >= 0 ? 1 : -1), fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
      const sx = fin(TIP.x + TIP.z) && S.tipIn ? TIP.x : B.x + fz * 0.75 * hs + fx * 0.4, sz = fin(TIP.x + TIP.z) && S.tipIn ? TIP.z : B.z - fx * 0.75 * hs + fz * 0.4;
      tmp.set(sx, S.W + 0.04, sz);
      if (d.particles) d.particles.burst('spray', tmp, N9 ? (EV.stroke === 2 ? 4 : 2) : EV.stroke === 2 ? 6 : 3, SPRAY);
      ring(sx, sz, S.W, 0, N9 ? (EV.stroke === 2 ? 0.36 : 0.26) : EV.stroke === 2 ? 0.75 : 0.5);
      if (N9) N9c.rings++;
      if (sfx.paddle248) sfx.at(sx, sz).paddle248(EV.stroke === 2 ? 1.2 : 0.8, EV.stroke === 2);
    }
    if (EV.ground > 0) {
      N.grounds++;
      const hit9 = RV && RV.hit ? RV.hit(B) : null;
      if (sfx.hull248) at().hull248(hit9 ? 'bump' : 'scrape', clamp(EV.ground / 2.5, 0.3, 1.2));
      if (S.aboard && d.toast && !(S.gndT > 0)) { const q9 = hit9 || C.text.ground; S.gndT = 12; d.toast(q9[0], q9[1]); }
      log(TAG + ' aground at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1) + ' ' + EV.ground.toFixed(1) + ' m/s');
    }
    if (EV.bump > 0) {
      N.bumps++; B.rock = Math.max(B.rock, 0.5);
      if (sfx.hull248) at().hull248('bump', clamp(EV.bump / 3, 0.3, 1.2));
      tmp.set(B.x + Math.sin(B.yaw) * C.ends, S.W + 0.05, B.z + Math.cos(B.yaw) * C.ends);
      if (d.particles) d.particles.burst('spray', tmp, 4, SPRAY2);
      log(TAG + ' bump at ' + B.x.toFixed(1) + ', ' + B.z.toFixed(1) + ' ' + EV.bump.toFixed(1) + ' m/s');
    }
    S.wakeT += dtc;
    if (N9) fx249(dtc);
    else if (Math.abs(B.f) > C.wake.from && S.wakeT > C.wake.every && B.g < 0.5) {
      S.wakeT = 0;
      const k = B.f > 0 ? 1 : -1;
      ring(B.x + Math.sin(B.yaw) * 1.5 * k, B.z + Math.cos(B.yaw) * 1.5 * k, S.W, 0, clamp(0.25 + 0.09 * Math.abs(B.f), 0.25, 0.7));
    }
    if (S.aboard && S.outT > 0) outStep(dtc);
    if (S.aboard) {
      if (!(S.outT > 0)) seat(dtc);
      hunter.pos.x = R.x; hunter.pos.z = R.z;
      if (WADE65.last && WADE65.target === hunter.pos) WADE65.last.copy(hunter.pos);
    }
    S.w += ((S.aboard ? 1 : 0) - S.w) * (1 - Math.exp(-C.cam.rate * dtc));
    if (!fin(S.w)) S.w = S.aboard ? 1 : 0;
  }
  function fx249(dt) {
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw), lead = B.f >= 0 ? 1 : -1, afloat = B.g < 0.6;
    if (!RV) {
      S.wakeK = wakeStep249(B.x + fx * C9.wake.bow * lead, B.z + fz * C9.wake.bow * lead, afloat ? B.f : 0, waterTime249(), dt);
      if (S.wakeK > 0) N9c.wake++;
    } else if (afloat && Math.abs(B.f) > C.wake.from && S.wakeT > C.wake.every) {
      S.wakeT = 0; N9c.wake++;
      ring(B.x + fx * 1.5 * lead, B.z + fz * 1.5 * lead, S.W, 0, clamp(0.25 + 0.09 * Math.abs(B.f), 0.25, 0.7));
    }
    const tipOk = fin(TIP.x + TIP.y + TIP.z);
    if (S.aboard && B.stroking && tipOk) {
      if (S.ph0 < 0.5 && B.phase >= 0.5 && !B.burst) { ring(TIP.x, TIP.z, S.W, 0, 0.18); N9c.rings++; }
      if (!RV && B.phase > 0.52 && B.phase < 0.96 && TIP.y > S.W + 0.04) {
        S.dripT += dt;
        if (S.dripT >= C9.drip) { S.dripT = 0; dripFx249(TIP.x, TIP.y, TIP.z, S.W); N9c.drips++; }
      }
    }
    S.ph0 = B.phase;
    if (S.aboard && afloat && Math.abs(B.f) < 0.25 && !B.stroking) {
      S.idleT += dt;
      if (S.idleT >= C9.wake.idle) { S.idleT = 0; ring(B.x, B.z, S.W, 0, 0.16); N9c.rings++; }
    } else S.idleT = C9.wake.idle * 0.5;
    const lap = S.aboard && afloat ? clamp(Math.abs(B.f) / 3.6 + (RV && fin(B.rough) ? 0.55 * B.rough : 0), 0, 1) : 0;
    S.lapK += (lap - S.lapK) * (1 - Math.exp(-4 * dt));
    if (sfx.lap249 && (S.aboard || S.lapK > 0)) { if (S.lapK > 0.01) sfx.lap249(S.lapK); else { S.lapK = 0; sfx.lap249(0); } }
  }
  function handAt(o, out) {
    if (!o) return false;
    o.updateWorldMatrix(true, false);
    const e = o.matrixWorld.elements;
    out.set(e[12], e[13], e[14]);
    return fin(out.x + out.y + out.z);
  }
  function after() {
    if (!hunter) return;
    if (S.aboard && (hunter.v238 && hunter.v238.air)) S.airFrames++;
    if (S.aboard) {
      SWIM238.live = true;
      const sk = !N9 && hunter.onBack239 ? hunter.socket : null;
      if (sk) { sk.rotation.z = C.back.rot; sk.position.y = C.back.y; }
    }
    const P = hunter.p || {};
    if (stow) stow.update(S.aboard && !(S.outT > 0), S.dtLast);
    if (N9 && S.aboard && S.seatK > 0.4 && !(S.outT > 0) && handAt(P.HandL, HL) && handAt(P.HandR, HR)) {
      const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
      const rx = (HR.x - B.x) * fz - (HR.z - B.z) * fx, lx = (HL.x - B.x) * fz - (HL.z - B.z) * fx;
      if (Math.abs(rx - lx) > 0.15 && !B.stroking) B.rSide = rx > lx ? 1 : -1;
      const kS = clamp((1 - B.sideK) / 2, 0, 1), act = Math.max(clamp(B.sk, 0, 1), clamp(B.bk, 0, 1)), slide = 0.5 * (1 - act);
      const sw = Math.sin(Math.PI * kS) * act;
      GA.subVectors(HR, HL);
      const hd = GA.length();
      if (!(hd > 1e-3)) GA.set(1, 0, 0); else GA.multiplyScalar(1 / hd);
      DIR.copy(GA).multiplyScalar(1 - 2 * kS);
      DIR.x += fx * 1.15 * sw; DIR.z += fz * 1.15 * sw; DIR.y += 0.1 * sw;
      if (DIR.lengthSq() > 1e-6 && fin(DIR.x + DIR.y + DIR.z)) {
        DIR.normalize();
        GB.addVectors(HL, HR).multiplyScalar(0.5);
        paddle.position.copy(GB).addScaledVector(DIR, -(hd / 2 + slide));
        paddle.quaternion.setFromUnitVectors(DOWN, DIR);
        NRM.set(0, 0, 1).applyQuaternion(paddle.quaternion);
        FWD.set(fx, 0, fz).addScaledVector(DIR, -(fx * DIR.x + fz * DIR.z));
        if (FWD.lengthSq() > 1e-4) {
          FWD.normalize();
          const ang = Math.atan2(tmp.crossVectors(NRM, FWD).dot(DIR), NRM.dot(FWD));
          if (fin(ang)) paddle.quaternion.premultiply(QT.setFromAxisAngle(DIR, ang));
        }
        TIP.copy(paddle.position).addScaledVector(DIR, C.paddle);
        S.tipY = TIP.y - S.W; S.tipIn = S.tipY < 0.02 ? 1 : 0;
        if (sw > 0.5) { S.tipMin = Math.min(S.tipMin, S.tipY); S.tipMax = Math.max(S.tipMax, S.tipY); }
      }
    } else if (N9) {
      paddle.position.set(0.11, floorY + 0.06, C.seat.z + 0.2).applyMatrix4(root.matrixWorld);
      DIR.set(0, 0.03, 1).transformDirection(root.matrixWorld);
      paddle.quaternion.setFromUnitVectors(DOWN, DIR);
      S.tipIn = 0; TIP.set(NaN, NaN, NaN);
    } else if (S.aboard && S.seatK > 0.5 && !(S.outT > 0) && handAt(P.HandL, HL) && handAt(P.HandR, HR)) {
      const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
      const rx = (HR.x - B.x) * fz - (HR.z - B.z) * fx, lx = (HL.x - B.x) * fz - (HL.z - B.z) * fx;
      if (Math.abs(rx - lx) > 0.15 && !B.stroking) B.rSide = rx > lx ? 1 : -1;
      const k = clamp((1 - B.sideK) / 2, 0, 1), act = Math.max(clamp(B.sk, 0, 1), clamp(B.bk, 0, 1)), slide = 0.5 * (1 - act);
      DIR.subVectors(HR, HL); if (!(DIR.lengthSq() > 1e-4)) DIR.set(0, -1, 0); DIR.normalize();
      GA.copy(HL).addScaledVector(DIR, -slide); TA.copy(GA).addScaledVector(DIR, C.paddle);
      DIR.negate();
      GB.copy(HR).addScaledVector(DIR, -slide); TB.copy(GB).addScaledVector(DIR, C.paddle);
      GA.lerp(GB, k); TA.lerp(TB, k);
      const sw = Math.sin(Math.PI * k) * act;
      TA.x += fx * 0.9 * sw; TA.z += fz * 0.9 * sw; TA.y += 0.2 * sw;
      DIR.subVectors(TA, GA);
      if (DIR.lengthSq() > 1e-4 && fin(DIR.x + DIR.y + DIR.z)) {
        DIR.normalize();
        paddle.position.copy(GA);
        paddle.quaternion.setFromUnitVectors(DOWN, DIR);
        NRM.set(0, 0, 1).applyQuaternion(paddle.quaternion);
        FWD.set(fx, 0, fz).addScaledVector(DIR, -(fx * DIR.x + fz * DIR.z));
        if (FWD.lengthSq() > 1e-4) {
          FWD.normalize();
          const ang = Math.atan2(tmp.crossVectors(NRM, FWD).dot(DIR), NRM.dot(FWD));
          if (fin(ang)) paddle.quaternion.premultiply(QT.setFromAxisAngle(DIR, ang));
        }
        TIP.copy(GA).addScaledVector(DIR, C.paddle);
        S.tipY = TIP.y - S.W; S.tipIn = S.tipY < 0.02 ? 1 : 0;
      }
    } else {
      paddle.position.set(0.14, floorY + 0.07, -0.55).applyMatrix4(root.matrixWorld);
      DIR.set(0, 0.06, 1).transformDirection(root.matrixWorld);
      paddle.quaternion.setFromUnitVectors(DOWN, DIR);
      S.tipIn = 0;
    }
    if (!S.aboard && (hunter.state === 'move' || hunter.state === 'swim')) {
      const dd = lineD(hunter.pos.x, hunter.pos.z, SPOT), min = C.body + 0.38;
      if (dd < min && dd > 1e-4 && Math.abs(hunter.pos.y - S.y) < 1.6) { hunter.pos.x = SPOT.x + ((hunter.pos.x - SPOT.x) / dd) * min; hunter.pos.z = SPOT.z + ((hunter.pos.z - SPOT.z) / dd) * min; }
      if (!S.marked && (S.frames & 15) === 0 && Math.hypot(hunter.pos.x - B.x, hunter.pos.z - B.z) < (RV ? RV.see : C.see)) {
        const m = d.map ? d.map() : null;
        if (m) { S.marked = true; if (m.addMark(RV ? RV.mark : C.mark, B.x, B.z, 'seen')) log(TAG + ' marked on the map'); }
      }
      if (trap && !S.r && hunter.state === 'swim' && !(S.trapSaid > 0) && Math.hypot(hunter.pos.x - T.x, hunter.pos.z - T.z) < T.reach) {
        S.trapSaid = 1;
        if (d.toast) d.toast(T.swim[0], T.swim[1], 3400);
      }
    }
  }
  function camAdd() {
    const w = clamp(S.w, 0, 1);
    CADD.lift = C.cam.lift * w; CADD.dist = C.cam.dist * w; CADD.pitch = C.cam.pitch * w;
    return CADD;
  }
  function camFollow(cam, dt) {
    if (!S.aboard || !cam || !(dt > 0)) return;
    if (!(cam.turnIdle > C.cam.idle) || Math.abs(B.f) < C.cam.from || cam.lock) return;
    const goal = B.yaw + (B.f >= 0 ? Math.PI : 0), dlt = wrap(goal - cam.yaw);
    cam.yaw += clamp(dlt, -C.cam.follow * dt, C.cam.follow * dt) * Math.min(1, Math.abs(dlt) / 0.3 + 0.2);
    if (!fin(cam.yaw)) cam.yaw = goal;
  }
  function prompt() {
    if (!S.aboard) return C.text.board;
    if (S.outT > 0) return '';
    if (trapNear()) return T.prompt;
    if (RV && RV.usePrompt) { const p = RV.usePrompt(); if (p) return p; }
    return exitPrompt248(B, ENV, S.W, SPOT);
  }
  function place(x, z, yaw) {
    if (S.aboard) leave('other');
    B.x = x; B.z = z; if (fin(yaw)) B.yaw = wrap(yaw);
    B.vx = 0; B.vz = 0; B.w = 0; B.f = 0; B.stroking = false; B.phase = 0; B.roll = 0; B.pitch = 0;
    const fx = Math.sin(B.yaw), fz = Math.cos(B.yaw);
    B.g = Math.min(depthAt(x, z), depthAt(x - fx * C.ends, z - fz * C.ends), depthAt(x + fx * C.ends, z + fz * C.ends)) < C.float.min ? 1 : 0;
    S.y = NaN; S.pitch = 0;
    sit(0);
    after();
  }
  function hullClear(c) {
    for (let k = -2; k <= 1; k++) if (ENV.push(c.x + Math.sin(c.yaw) * C.ends * k, c.z + Math.cos(c.yaw) * C.ends * k, 1.0, SPOT)) return false;
    return true;
  }
  function home() {
    if (RV) return RV.home(depthAt, hullClear);
    const sp = LAKE218.spur.pts, e = sp[sp.length - 1], a0 = Math.atan2(e[1] - LAKE218.z, e[0] - LAKE218.x), far = LAKE218.rMax + 1;
    let h = null;
    for (let i = 0; i < C.home.length && !h; i++) {
      const a = a0 + C.home[i];
      const c = homeBeach248(LAKE218.x + Math.cos(a) * far, LAKE218.z + Math.sin(a) * far, LAKE218.x, LAKE218.z, depthAt, N9 ? C9.beach.want : 0.24);
      if (!c) continue;
      let ok = true;
      for (let k = -2; k <= 1 && ok; k++) ok = !ENV.push(c.x + Math.sin(c.yaw) * C.ends * k, c.z + Math.cos(c.yaw) * C.ends * k, 1.0, SPOT);
      if (ok) h = { x: c.x, z: c.z, yaw: c.yaw };
    }
    if (!h) h = homeBeach248(LAKE218.x + Math.cos(a0) * far, LAKE218.z + Math.sin(a0) * far, LAKE218.x, LAKE218.z, depthAt);
    return h || { x: LAKE218.x + LAKE218.r * 0.8, z: LAKE218.z, yaw: -Math.PI / 2 };
  }
  function save() {
    if (RV) return cleanRiver253({ x: B.x, z: B.z, yaw: B.yaw, t: S.taught, f: RV.bits ? RV.bits() : 0 });
    return cleanBoat248({ x: B.x, z: B.z, yaw: B.yaw, t: S.taught, r: S.r, rv: S.rvKeep, sv: S.svKeep, bv: S.bvKeep });
  }
  function load(saved) {
    const c = RV ? cleanRiver253(saved) : cleanBoat248(saved);
    S.taught = !!(c && c.t); S.r = !!(c && c.r); S.marked = false; S.trapSaid = 0;
    S.rvKeep = !RV && c && c.rv ? c.rv : null; S.svKeep = !RV && c && c.sv ? c.sv : null; S.bvKeep = !RV && c && c.bv ? c.bv : null;
    if (RV && RV.loaded) RV.loaded(c);
    if (S.aboard) leave('other');
    const s = boatSpot248(saved, ENV);
    if (s) {
      place(s.x, s.z, s.yaw); N.loads++; log(TAG + ' at its saved place ' + s.x + ', ' + s.z);
      S.drift = null;
      if (N9 && !RV && B.g < 0.5 && Math.hypot(s.x - LAKE218.x, s.z - LAKE218.z) < LAKE218.rMax + 2 && exitSpot248(B, ENV, S.W, SPOT).kind === 'swim') {
        const nb = nearestBeach249(s.x, s.z, LAKE218, depthAt, hullClear);
        if (nb) { place(nb.x, nb.z, nb.yaw); S.drift = { x: +nb.x.toFixed(2), z: +nb.z.toFixed(2), from: [s.x, s.z] }; N9c.drifted++; log('boat249 adrift at the load: brought to the beach ' + S.drift.x + ', ' + S.drift.z); }
      }
      return true;
    }
    S.drift = null;
    const h = S.home || (S.home = home());
    place(h.x, h.z, h.yaw); N.home++;
    return false;
  }
  function info() {
    readout.state = boatWord248(S.aboard, B); readout.aboard = S.aboard;
    readout.pos.x = +B.x.toFixed(2); readout.pos.y = +(fin(S.y) ? S.y : 0).toFixed(2); readout.pos.z = +B.z.toFixed(2);
    readout.yaw = +B.yaw.toFixed(3); readout.speed = +B.f.toFixed(2); readout.depth = +depthAt(B.x, B.z).toFixed(2); readout.g = +B.g.toFixed(2);
    return readout;
  }
  load(null);
  if (N9) {
    if (!RV) wakeReset249();
    if (!RV || !RV.noBeach) try { beach = createBeach249({ scene, colliders, home: S.home, rack: gr, low, ground: ENV.ground, free: ENV.free, dress, log: d.log, pathD: RV ? RV.pathD : null }); } catch (e) { console.warn('[boat249] beach not dressed: ' + (e && e.message)); }
    stow = createStow249({ hunter, root, floorY, seatZ: C.seat.z });
  }
  const api = {
    root, paddle, trap, step, after, interact, prompt, camAdd, camFollow, place, save, load, info, leave, board,
    get aboard() { return S.aboard; },
    get state() { return boatWord248(S.aboard, B); },
    get pos() { return info().pos; },
    get speed() { return +B.f.toFixed(2); },
    get n() { return N; },
    get w() { return S.w; },
    near: () => canBoard(), depth: depthAt,
    trapNear, IN, EV, ENV, gr,
    read: () => ({ ...info(), pos: { ...readout.pos }, n: { ...N }, seatK: +S.seatK.toFixed(2), side: B.side, rSide: B.rSide, phase: +B.phase.toFixed(2), stroking: B.stroking, roll: +B.roll.toFixed(3),
      pitch: +(S.pitch + B.pitch).toFixed(3), W: +S.W.toFixed(3), tipY: +S.tipY.toFixed(2), floorY: +floorY.toFixed(3), size: [+(box.max.x - box.min.x).toFixed(2), +(box.max.y - box.min.y).toFixed(2), +(box.max.z - box.min.z).toFixed(2)],
      taught: S.taught, trap: S.r, marked: S.marked, lastExit: S.lastExit, airFrames: S.airFrames, home: S.home ? { ...S.home } : null, st: hunter ? +hunter.st.toFixed(1) : 0,
      boat249: N9, stuck: !!B.stuck, back: +B.rk.toFixed(2), sideK: +B.sideK.toFixed(2), sk: +B.sk.toFixed(2), wake: +S.wakeK.toFixed(2), lap: +S.lapK.toFixed(2), boardT: +S.boardT.toFixed(2), strokeT: +S.strokeT.toFixed(2),
      switchTip: [+S.tipMin.toFixed(2), +S.tipMax.toFixed(2)], drift: S.drift ? { ...S.drift } : null, stow: stow ? stow.read() : null, beach: beach ? beach.read() : null, n249: { ...N9c } }),
    B, S, C,
  };
  if (typeof window !== 'undefined' && !RV) window.__boat248 = api;
  return api;
}
