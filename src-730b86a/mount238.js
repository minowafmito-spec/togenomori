import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt, resolveCircle, WADE65, lakeDepthAt218, brook65At } from './world.js';
import { springDepth302 } from './spring302.js';
import { OUT297, outerDepth297, outerRule297, rideSlope297 } from './land297-run.js';
import { HEAD348 } from './head348.js';
import { WAY386 } from './way386.js';
import { ridgeOpen373 } from './ridge373.js';
import { SOUTH361, brink361, passW361 } from './south361.js';
import { SEA329, inSea329, seaH329, seaDepth329, edge329 } from './sea329.js';
import { WIDE281, desertOpen281 } from './wide281.js';
import { DESERT291, desertOpen291, rock291, mesaAt291 } from './desert291.js';
import { valleyDepth, valleyWaterLevel, ROUTE as VROUTE } from './valley-data.js';
import { ageLane238 } from './mount-lane238.js';
import { NEAR298, nearSpot298, seen298 } from './near298.js';
import { STEP164 } from './audio.js';
import {
  MOUNT238, wedgeTime238, gait238, steer238, rowTurn238, clipW238, trail238, trailReset238, trailAdd238, trailNearest238, roadGraph238,
  roadPath238, stepOk238, bankTurn238, bankRetry238, camAdd238, wantSpeed238,
} from './mount238-data.js';
import { MOVE239, rideRein239, horseSpot239, cleanHorse239, fairState239, fairWarn239 } from './move239.js';
import {
  HORSE241, nav241, cellOf241, open241, navBuild241, navDirty241, planStart241, planTick241, markBad241, clearBad241, follow241, hoppable241,
  avoid241, steerAway241, edgeOk241, hopOk241, hopY241, hopPitch241, callKey241, readout241,
} from './horse241.js';
import {
  HORSE247, stop247, jumpable247, near247, scan247, jumpKind247, flight247, arcY247, arcPitch247, laneAngle247, shy247, deepAhead247, readout247,
} from './horse247.js';
import { FREE218, rimRise218 } from './free218.js';
import { FIX252, shoreSpot252, stallState252, stall252, dir252 } from './fix252.js';
import { FIX256, lowBank256, openBank256, shyState256, shyStep256, shyCone256, shySide256 } from './fix256.js';
import { AREA227 } from './area227-data.js';
const fin = (v) => Number.isFinite(v);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
async function loadGlb238(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) {
    console.info('[mount238] ' + url + ' not used: ' + (e && e.message));
    return null;
  }
}
export async function createMount238(d) {
  const M = MOUNT238;
  if (!M.on) return null;
  const gl = await loadGlb238('assets/models/' + M.file + '.glb');
  const rig = gl ? gl.scene.getObjectByName('Mount238Rig') : null;
  const body = gl ? gl.scene.getObjectByName('Mount238Body') : null;
  if (!rig || !body || !gl.animations || !gl.animations.length) { console.info('[mount238] no model: no horse'); return null; }
  const { scene, hunter, sfx, colliders } = d;
  const root = new THREE.Group();
  root.name = 'Mount238';
  root.rotation.order = 'YXZ';
  root.add(gl.scene);
  gl.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      for (const m of [o.material].flat()) {
        if (!m) continue;
        m.name = 'Mount238 Coat';
        if (m.map) m.map.anisotropy = 8;
        if ('metalness' in m) { m.metalness = 0; m.roughness = 0.8; }
      }
    }
  });
  scene.add(root);
  const mixer = new THREE.AnimationMixer(gl.scene);
  const clip = (n) => gl.animations.find((a) => a.name === n) || null;
  const act = {};
  for (const n of ['idle', 'walk', 'canter', 'sprint']) {
    const c = clip(n);
    if (!c) continue;
    const a = mixer.clipAction(c);
    a.play(); a.setEffectiveWeight(n === 'idle' ? 1 : 0);
    act[n] = a;
  }
  if (!act.idle || !act.walk) { console.info('[mount238] clips missing: no horse'); scene.remove(root); return null; }
  const bone = (n) => gl.scene.getObjectByName(n) || gl.scene.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(n)) || null;
  const spine = bone('spine2');
  const toes = ['frontToe.L', 'frontToe.R', 'rearToe.L', 'rearToe.R'].map(bone);
  mixer.update(0);
  root.updateMatrixWorld(true);
  const spineRest = new THREE.Vector3();
  if (spine) root.worldToLocal(spine.getWorldPosition(spineRest));
  const toeRest = toes.map((t) => (t ? Math.max(0, t.getWorldPosition(new THREE.Vector3()).y - root.position.y) : 0));
  const S = {
    state: 'tied', yaw: M.home.yaw, speed: 0, yawRate: 0, err: 0, x: M.home.x, z: M.home.z,
    y: 0, pitch: 0, roll: 0, riding: false, t: 0, refuseT: 0, lastRefuse: -99, blockT: 0, snortT: 6,
    hold: false, holdYaw: 0,
    phase: '', road: null, ri: 0, ti: 0, best: Infinity, stuckT: 0, tries: 0, callT: 0, tx: 0, tz: 0, wx: NaN, wz: NaN,
    bolt: { x: 0, z: 0 }, thrown: 0, dismounts: 0, mounts: 0, whistles: 0, arrivals: 0, refusals: 0, steps: 0,
    seatK: 1, from: new THREE.Vector3(), w: 0, wv: 0, lastFoot: [1, 1, 1, 1], hoofs: 0, splash: 0, animOn: true,
    walk: false, shies: 0,
    hopT: 0, hopT0: 0, hopU: 0, hopH: 0, avSide: 0, avT: 0, sliding: false, e241: 0, baulkT: 0, avFresh: 0, pickT: 0, pickYaw: 0,
    jT: 0, jT0: 0, jH: 0, jP: 0, jV: 0, jKind: 0, jMore: 0, laneSide: 0, laneT: 0, laneOn: false, shyT: 0, sayT: 0, deepAt: -99, landT: 0, spr: false,
    wedX: 0, wedZ: 0, wedT: 0, wedYaw: 0,
    pickJ: false, pjT: 0, align: false, jY0: 0, jY1: 0, deepX: 0, deepZ: 0,
  };
  const H = HORSE241;
  const N241 = H.on ? nav241(SEA329.on ? -276 : FREE218.clamp.gorge[0], DESERT291.on ? DESERT291.walk.z0 : WIDE281.on ? Math.min(FREE218.clamp.minZ, WIDE281.walk.z0) : FREE218.clamp.minZ,
    DESERT291.on ? DESERT291.walk.x1 + 1 : WIDE281.on ? WIDE281.walk.x1 + 1 : FREE218.clamp.maxX + 1, FREE218.clamp.maxZ) : null;
  const F241 = { i: 0, tx: 0, tz: 0, turn: 0, near: false, jump: 0 };
  const P241 = { busy: false, has: false, partial: false, gx: 0, gz: 0, tries: 0, stuckT: 0, best: Infinity, failT: 0, colT: 0, home: false, lastT: 0 };
  const K241 = { armed: false, t: 0 };
  const AV = { n: 0, ang: 0, angHard: 0, d: Infinity, dHard: Infinity, low: false, lowH: 0, side: 0 };
  const hop = { cols: null, n: -1 };
  const J7 = HORSE247, JP = J7.jump;
  const jump = { cols: null };
  const NI = new Int32Array(J7.near), SC = { n: 0, d0: 0, d1: 0, h: 0, dHard: 0 }, SL = { n: 0, d0: 0, d1: 0, h: 0, dHard: 0 };
  const FL = { D: 0, T: 0, v: 0, lead: 0, H: 0, P: 0 }, DUST = { speed: 2, up: 0.8, spread: 0.7 };
  const callStop = stop247(M.mountR, M.call.stop);
  const Y6 = shyState256(), A6 = { thrownAt: -99 };
  const X2 = { on: false, x: 0, z: 0, t: 0, chk: 0, yaw: 0, direct: false, cool: 0, look: 0, slow: 0, ay: NaN, jump: false, far: 0, wantV: 0, walkFit: false, shore: false, sx: 0, sz: 0, fightT: 0, turnT: 0, turnS: 0, hopAt: -99 };
  const NW = new Int32Array(FIX252.lane.near), SW = { n: 0, d0: 0, d1: 0, h: 0, dHard: 0 }, SF = { n: 0, d0: 0, d1: 0, h: 0, dHard: 0 }, LA = { free: true, d0: 0 }, SH = { x: 0, z: 0 }, W252 = stallState252();
  const clock241 = () => performance.now();
  const rein = { x: 0, y: 0 }, spotP = new THREE.Vector3();
  const pos = new THREE.Vector3(M.home.x, heightAt(M.home.x, M.home.z), M.home.z);
  const last = pos.clone();
  const tmp = new THREE.Vector3(), tmpB = new THREE.Vector3(), seatW = new THREE.Vector3(), seatL = new THREE.Vector3();
  const near = { i: -1, d: Infinity };
  const W = clipW238(0);
  const cAdd = camAdd238(0, 0);
  const trail = trail238();
  const roadG = roadGraph238([[[M.home.x, M.home.z], [1.5, 13], [1.5, 17]], VROUTE.forest, VROUTE.vale, VROUTE.ford, VROUTE.ledge]);
  const R = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, lean: 0, gait: 0, speed: 0 };
  const readout = { riding: false, gait: 'idle', speed: 0, pos: { x: 0, y: 0, z: 0 }, state: 'tied' };
  const waterAt = (x, z) => {
    if (OUT297.on && x > OUT297.x0) return outerDepth297(x, z);
    if (inSea329(x, z)) return seaDepth329(x, z);
    if (z < -300) return springDepth302(x, z, heightAt(x, z));
    if (z > 108.5) { const v = valleyDepth(x, z); return fin(v) ? v : 0; }
    let w = lakeDepthAt218(x, z);
    if (!fin(w)) w = -9;
    const b = brook65At(x, z);
    if (b && b.edge < 0.3 && fin(b.depth) && b.depth > w) w = b.depth;
    return w;
  };
  const ground = (x, z) => { const h = heightAt(x, z); return fin(h) ? h : 0; };
  const env241 = {
    h: heightAt, water: (x, z) => (inSea329(x, z) ? SEA329.sea - seaH329(x, z) : waterAt(x, z)),
    ok: (x, z) => {
      if (inSea329(x, z)) return edge329(x, z) > 0.9;
      if (SOUTH361.on && z < -22 && (x > 52 ? x < brink361(z) - 1.6 && z > -426 : passW361(x, z) > 0.84 && z > -33)) return true;
      if (SEA329.on && z <= 108.5 && x < -FREE218.clamp.maxX) return z > SEA329.west.z0 && rimRise218(x, z) < 0.4;
      if (WAY386.on && z > 95 && ridgeOpen373(x, z, -1.4)) return true;
      if (DESERT291.on && x > WIDE281.x0 - 2) return desertOpen291(x, z) && rimRise218(x, z) < 0.4 && !mesaAt291(x, z, 1.4);
      if (WIDE281.on && x > WIDE281.x0 - 2) return desertOpen281(x, z) && rimRise218(x, z) < 0.4;
      if (z <= 108.5) return Math.abs(x) <= FREE218.clamp.maxX && z >= FREE218.clamp.minZ && rimRise218(x, z) < 0.4;
      if (AREA227.on && z > AREA227.seam && AREA227.bowl && heightAt(x, z) > AREA227.bowl.floor + 3.6) return HEAD348.on && z < HEAD348.gate[1] - 1 && Math.abs(x + 12) < 59;
      return true;
    },
    steep: (z, x) => z > 108 || inSea329(x, z) || (WAY386.on && z > 95 && ridgeOpen373(x, z)) || (DESERT291.on && rock291(x, z)),
  };
  function bodyCols() {
    if (S.jT > 0) return jump.cols || colliders;
    if (!H.on || !(S.hopT > 0)) return colliders;
    return hop.cols || colliders;
  }
  function hopSheet() {
    if (hop.n === colliders.length) return;
    hop.n = colliders.length;
    hop.cols = [];
    jump.cols = J7.on ? [] : null;
    for (const c of colliders) {
      const g = ground(c.x, c.z);
      c.hop241 = hoppable241(c, g); c.hopH241 = c.hop241 ? c.top - g : 0;
      if (!c.hop241) hop.cols.push(c);
      if (!J7.on) continue;
      c.j247 = jumpable247(c, g); c.jH247 = c.j247 ? Math.max(0, c.top - g) : 0;
      if (!c.j247) jump.cols.push(c);
    }
    if (N241) navDirty241(N241);
  }
  const openAt = (x, z) => { const k = cellOf241(N241, x, z); return k < 0 || open241(N241, k); };
  const overLow = (x, z) => {
    for (let i = 0; i < colliders.length; i++) { const c = colliders[i]; if (c.hop241 && Math.abs(c.x - x) < c.r + M.r && Math.hypot(c.x - x, c.z - z) < c.r + M.r) return true; }
    return false;
  };
  const overJ = (x, z) => {
    for (let i = 0; i < colliders.length; i++) { const c = colliders[i]; if (c.j247 && Math.abs(c.x - x) < c.r + M.r && Math.hypot(c.x - x, c.z - z) < c.r + M.r) return true; }
    return false;
  };
  function resolveBody(P, L, riding) {
    OUT297.ride.on = true;
    try { resolveBody0(P, L, riding); } finally { OUT297.ride.on = false; }
  }
  function resolveBody0(P, L, riding) {
    if (riding) { resolveCircle(P, M.r, bodyCols()); return; }
    const t0 = WADE65.target, l0 = WADE65.last, k0 = WADE65.k, d0 = WADE65.depth;
    WADE65.target = P; WADE65.last = L;
    try { resolveCircle(P, M.r, bodyCols()); } finally { WADE65.target = t0; WADE65.last = l0; WADE65.k = k0; WADE65.depth = d0; }
  }
  function ends(P) {
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
    for (let e = 0; e < 2; e++) {
      const k = e ? -M.back : M.front;
      tmp.set(P.x + fx * k, P.y, P.z + fz * k);
      tmpB.copy(tmp);
      resolveCircle(tmp, M.endR, bodyCols(), true);
      const px = tmp.x - tmpB.x, pz = tmp.z - tmpB.z;
      if (fin(px + pz) && (px * px + pz * pz) < 1) { P.x += px; P.z += pz; }
    }
  }
  function travel(P, L, riding, dt) {
    const want = S.speed * dt;
    if (!(Math.abs(want) > 1e-5)) return 1;
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
    const n = Math.max(1, Math.ceil(Math.abs(want) / M.sub));
    const x0 = P.x, z0 = P.z, st = want / n;
    for (let i = 0; i < n; i++) {
      P.x += fx * st; P.z += fz * st;
      resolveBody(P, L, riding);
      ends(P);
    }
    if (!fin(P.x + P.z)) { P.x = x0; P.z = z0; return 0; }
    const got = (P.x - x0) * fx + (P.z - z0) * fz;
    return clamp(got / want, 0, 1);
  }
  function aheadOk(x, z) {
    const sh252 = FIX252.on && X2.shore && !S.riding;
    const dd = H.on && !S.riding && P241.has && !sh252 ? H.nav.probe : M.refuse.probe + M.refuse.probeK * Math.abs(S.speed);
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), ax = x + fx * dd, az = z + fz * dd;
    if (!H.on) return stepOk238(ground(x, z), ground(ax, az), dd, waterAt(ax, az), waterAt(x, z));
    const slopeOn = z > 108.5 || az > 108.5 || rimRise218(ax, az) > 0.05 || (DESERT291.on && (rock291(ax, az) || rock291(x, z)));
    if (outerRule297(ax) || outerRule297(x) || inSea329(ax, az) || inSea329(x, z)) { const h0 = ground(x, z), h1 = ground(ax, az); return edgeOk241(h0, h1, dd, waterAt(ax, az), waterAt(x, z), true, M.refuse.water, rideSlope297(h0, h1)); }
    if (sh252) return edgeOk241(ground(x, z), ground(ax, az), dd, waterAt(ax, az), waterAt(x, z), slopeOn, Math.min(M.refuse.water, FIX252.call.depth));
    return edgeOk241(ground(x, z), ground(ax, az), dd, waterAt(ax, az), waterAt(x, z), slopeOn, M.refuse.water);
  }
  function at() { return sfx.at(pos.x, pos.z); }
  function whinny(k = 1) { if (sfx.whinny238) at().whinny238(k); }
  function snort() { if (sfx.snort238) at().snort238(); }
  function hooves() {
    if (S.speed < 0.3 || !S.animOn) { S.lastFoot.fill(1); return; }
    const k = clamp(S.speed / M.speed.gallop, 0.15, 1);
    let kind = 'ground', depth = 0;
    const wd = waterAt(pos.x, pos.z);
    if (wd > M.sound.splash) { kind = 'water'; depth = wd; }
    else if (S.riding && STEP164.kind) kind = STEP164.kind;
    else if (pos.z > 108.5) kind = 'gravel';
    for (let i = 0; i < 4; i++) {
      const t = toes[i];
      if (!t) continue;
      const e = t.matrixWorld.elements;
      const h = e[13] - ground(e[12], e[14]) - toeRest[i];
      const down = h < M.sound.down ? 1 : 0;
      if (down && !S.lastFoot[i] && sfx.hoof238) {
        sfx.at(e[12], e[14]).hoof238(k, kind, depth, i);
        S.hoofs++;
        if (kind === 'water') S.splash++;
      }
      if (h > M.sound.up) S.lastFoot[i] = 0; else if (down) S.lastFoot[i] = 1;
    }
  }
  function planCall() {
    trailNearest238(trail, pos.x, pos.z, near);
    S.road = null; S.ri = 0; S.ti = 0; S.best = Infinity; S.stuckT = 0; S.tries = 0; S.hold = false;
    if (near.i >= 0 && near.d < M.call.reach && !(trail.road && near.i === 0 && near.d > 6)) { S.phase = 'trail'; S.ti = near.i; return; }
    if (trail.n > 0) {
      S.road = roadPath238(roadG, pos.x, pos.z, trail.xs[0], trail.zs[0]);
      S.phase = S.road.length ? 'road' : 'trail';
      return;
    }
    S.phase = 'last';
  }
  function whistle() {
    if (!hunter || S.riding) return false;
    if (H.on) { K241.armed = true; K241.t = 0; return true; }
    return whistleNow();
  }
  const env298 = {
    ok: (x, z) => spotEnv.inBounds(x, z) && waterAt(x, z) <= 0.3 && spotEnv.free(x, z),
    step: (ax, az, bx, bz) => { const a = ground(ax, az), b = ground(bx, bz), l = Math.hypot(bx - ax, bz - az); return !(l > 1e-6) || (Math.abs(b - a) <= 0.95 * l + 0.05 && waterAt(bx, bz) < M.refuse.water); },
  }, SP298 = { x: 0, z: 0, by: '' };
  let wait298 = false;
  let home298 = false;
  const yaw298 = () => (d.cam && fin(d.cam.yaw) ? d.cam.yaw : 0);
  function whistleNow() {
    if (!hunter || S.riding) return false;
    if (home298) { home298 = false; if (S.state === 'bolt') S.state = 'wait'; }
    if (FIX252.on && S.state === 'bolt') {
      if (sfx.whistle238) sfx.whistle238();
      FIX252.n.boltSay++;
      if (d.toast) d.toast(FIX252.thrown.text[0], FIX252.thrown.text[1]);
      return true;
    }
    S.whistles++; X2.shore = false; X2.fightT = 0;
    if (sfx.whistle238) sfx.whistle238();
    const dh = Math.hypot(hunter.pos.x - pos.x, hunter.pos.z - pos.z);
    if (dh < (J7.on ? callStop + 0.2 : M.call.stop + 1)) { snort(); return true; }
    const was = pos.x;
    let ring298 = false;
    if (NEAR298.on && dh > NEAR298.far) {
      const q = nearSpot298(env298, trail, hunter.pos.x, hunter.pos.z, yaw298(), SP298);
      if (q) {
        place(q.x, q.z, Math.atan2(hunter.pos.x - q.x, hunter.pos.z - q.z));
        ring298 = q.by === 'ring'; NEAR298.n[q.by]++;
        log('near298 whistled from ' + dh.toFixed(0) + ' m: into earshot by the ' + q.by + ', ' + Math.hypot(hunter.pos.x - q.x, hunter.pos.z - q.z).toFixed(0) + ' m off');
      } else NEAR298.n.none++;
    }
    const off297 = outerRule297(pos.x) || outerRule297(hunter.pos.x) || (NEAR298.on && outerRule297(was));
    if (FIX252.on && H.on && N241 && !off297 && afloat252() && !shore252()) return true;
    S.state = 'come'; S.callT = 0;
    const grid298 = H.on && N241 && !off297 && (N241.ready || !NEAR298.on);
    wait298 = H.on && N241 && !off297 && !grid298;
    if (grid298) navReset(false); else planCall();
    if (ring298 && off297) { S.phase = 'last'; S.road = null; }
    setTimeout(() => whinny(0.7), 350);
    log('mount238 whistle: ' + S.phase + ' ' + dh.toFixed(0) + ' m');
    return true;
  }
  function afloat252() {
    return !!(d.afloat && d.afloat()) || hunter.state === 'swim' || waterAt(hunter.pos.x, hunter.pos.z) > FIX252.call.water;
  }
  const shoreOk252 = (x, z) => {
    if (!(waterAt(x, z) <= FIX252.call.shore) || !fin(heightAt(x, z)) || !env241.ok(x, z)) return false;
    if (FIX256.on && (!lowBank256(heightAt(x, z), hunter.pos.y) || !openBank256(heightAt, x, z, hunter.pos.y))) { FIX256.n.callLow++; return false; }
    if (N241 && N241.ready) { const k = cellOf241(N241, x, z); return k >= 0 && open241(N241, k); }
    return spotEnv.free(x, z);
  };
  function shore252() {
    if (!shoreSpot252(hunter.pos.x, hunter.pos.z, shoreOk252, SH)) {
      if (d.toast) d.toast(FIX252.call.none[0], FIX252.call.none[1]);
      return false;
    }
    X2.shore = true; X2.sx = SH.x; X2.sz = SH.z; FIX252.n.shore++;
    log('fix252 whistle from the water: the shore at ' + SH.x.toFixed(1) + ', ' + SH.z.toFixed(1));
    return true;
  }
  function shoreSay252() {
    const dx = pos.x - hunter.pos.x, dz = pos.z - hunter.pos.z;
    X2.shore = false; FIX252.n.shoreStop++;
    if (FIX256.on && pos.y - hunter.pos.y > FIX256.call.high) { if (d.toast) d.toast(FIX256.call.text[0], dir252(dx, dz) + '　約 ' + Math.round(Math.hypot(dx, dz)) + ' m　' + FIX256.call.text[1]); }
    else if (d.toast) d.toast(FIX252.call.text, dir252(dx, dz) + 'の岸　約 ' + Math.round(Math.hypot(dx, dz)) + ' m');
    log('fix252 the horse waits on the shore at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
  }
  function navReset(home) {
    S.phase = 'nav'; S.hold = false;
    P241.busy = false; P241.has = false; P241.partial = false; P241.tries = 0; P241.stuckT = 0; P241.best = Infinity; P241.failT = 0; P241.home = home;
    P241.lastT = 0;
    N241.pathN = 0; F241.i = 0;
    clearBad241(N241);
  }
  function sendHome() {
    if (!hunter || S.riding || !N241 || S.state === 'bolt') return false;
    X2.shore = false;
    if (sfx.whistle238) sfx.whistle238();
    if (Math.hypot(M.home.x - pos.x, M.home.z - pos.z) < H.home.stop + 1) { S.state = 'tied'; snort(); return true; }
    if (NEAR298.on && outerRule297(pos.x)) {
      const y = yaw298(), s = Math.sin(y) * (pos.x - hunter.pos.x) + Math.cos(y) * (pos.z - hunter.pos.z) >= 0 ? 0 : (Math.cos(y) * (pos.x - hunter.pos.x) - Math.sin(y) * (pos.z - hunter.pos.z) >= 0 ? 1.4 : -1.4);
      let a = y + s;
      for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) { const ex = pos.x + Math.sin(a + o) * 12, ez = pos.z + Math.cos(a + o) * 12; if (env298.ok(ex, ez) && env298.step(pos.x, pos.z, ex, ez)) { a += o; break; } }
      S.bolt.x = pos.x + Math.sin(a) * NEAR298.off.run; S.bolt.z = pos.z + Math.cos(a) * NEAR298.off.run;
      S.state = 'bolt'; S.t = 0; X2.on = false; home298 = true;
      H.n.homes++; NEAR298.n.home++;
      if (d.toast) d.toast(H.text.home, H.text.homeSub);
      return true;
    }
    S.state = 'home'; S.callT = 0;
    navReset(true);
    H.n.homes++;
    if (d.toast) d.toast(H.text.home, H.text.homeSub);
    log('horse241 sent home from ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
    return true;
  }
  function navPlan(gx, gz, jumps = false) {
    if (!N241.ready || !planStart241(N241, pos.x, pos.z, gx, gz, jumps)) return false;
    P241.busy = true; P241.gx = gx; P241.gz = gz;
    H.n.plans++;
    return true;
  }
  function navGiveUp(why) {
    const home = S.state === 'home';
    S.state = 'wait'; S.speed = Math.min(S.speed, 1); S.hold = false;
    P241.busy = false; P241.has = false;
    H.n.gaveUp++;
    whinny(0.8);
    if (FIX252.on && !home && X2.shore) shoreSay252();
    else if (FIX252.on && !home && why === 'fight') { FIX252.n.fightSay++; if (d.toast) d.toast(FIX252.thrown.fight[0], FIX252.thrown.fight[1]); }
    else if (d.toast) { if (home) d.toast(H.text.noHome, H.text.noHomeSub); else d.toast(H.text.cant, H.text.cantSub); }
    log('horse241 gave up (' + why + ') at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1) + ' after ' + S.callT.toFixed(1) + ' s');
  }
  function navDrive(dt) {
    const home = S.state === 'home', V = H.nav;
    const sh = FIX252.on && X2.shore && !home;
    const gx = home ? M.home.x : sh ? X2.sx : hunter.pos.x, gz = home ? M.home.z : sh ? X2.sz : hunter.pos.z;
    const dh = Math.hypot(gx - pos.x, gz - pos.z);
    if (sh) { if (dh < FIX252.call.stop) return 2; }
    else if (dh < (home ? H.home.stop : callStop)) return 2;
    if (!home && threatNear()) {
      if (!FIX252.on || !d.attacking) { navGiveUp('fight'); return 3; }
      const at = d.attacking();
      if (at) {
        X2.fightT += dt;
        if (at === 2 || X2.fightT > 4) { navGiveUp('fight'); return 3; }
        return 0;
      }
      X2.fightT = Math.max(0, X2.fightT - dt);
    }
    if (P241.busy) {
      const r = planTick241(N241, 1e6, clock241, V.ms);
      if (r) {
        P241.busy = false; P241.has = true; P241.partial = r === 2;
        F241.i = 0; P241.stuckT = 0; P241.best = Infinity;
      }
    } else if (!P241.has) {
      if (!navPlan(gx, gz)) { P241.failT += dt; if (P241.failT > V.failT && N241.ready) { navGiveUp('no start'); return 3; } }
    } else if (Math.hypot(gx - P241.gx, gz - P241.gz) > Math.max(V.replan, V.replanK * dh)) {
      if (navPlan(gx, gz)) H.n.replans++;
    }
    if (!P241.has) return 0;
    const left = follow241(N241, F241, pos.x, pos.z);
    if (left <= 0) {
      if (P241.partial) {
        if (P241.busy) return 0;
        if (sh) return 2;
        if (J7.on && !home) {
          if (dh < M.mountR - J7.call.inside) return 2;
          if (dh < V.arrive + 2 && P241.lastT < J7.call.lastT) {
            if (!(P241.lastT > 0)) J7.n.lastSteps++;
            P241.lastT += dt;
            S.tx = gx; S.tz = gz;
            return 1;
          }
          if (dh < M.mountR - 0.1) return 2;
          navGiveUp('no way');
          return 3;
        }
        if (dh < V.arrive) return 2;
        navGiveUp('no way');
        return 3;
      }
      S.tx = gx; S.tz = gz;
    } else { S.tx = F241.tx; S.tz = F241.tz; }
    const m = left + Math.hypot(S.tx - pos.x, S.tz - pos.z);
    if (m < P241.best - V.stuckD) { P241.best = m; P241.stuckT = 0; }
    else if (!P241.busy) {
      P241.stuckT += dt;
      if (P241.stuckT > V.stuckT) {
        P241.stuckT = 0; P241.best = Infinity; P241.tries++;
        if (P241.tries > V.tries) { navGiveUp('stuck'); return 3; }
        markBad241(N241, pos.x + Math.sin(S.yaw) * 1.2, pos.z + Math.cos(S.yaw) * 1.2);
        S.hold = false;
        if (navPlan(gx, gz)) H.n.replans++;
      }
    }
    return 1;
  }
  function avoid(wx, wz, dt) {
    S.e241 = 0;
    if (S.jT > 0) { AV.n = 0; return; }
    const j247 = J7.on && S.riding;
    if (S.avT > 0) { S.avT -= dt; if (S.avT <= 0) { S.avSide = 0; S.sliding = false; } }
    const wl = Math.hypot(wx, wz);
    if (j247) ageLane238(S, X2, dt, wl <= 0.05);
    if (!(wl > 0.05)) { AV.n = 0; return; }
    const a = wrap(Math.atan2(wx, wz) - S.yaw);
    S.avFresh -= dt;
    const fresh = !(S.avFresh > 0);
    if (fresh) S.avFresh = H.avoid.fresh;
    avoid241(colliders, pos.x, pos.z, wx / wl, wz / wl, S.speed, fresh ? 0 : S.avSide, a > 0.2 ? -1 : a < -0.2 ? 1 : 0, AV, N241 && N241.ready ? openAt : null,
      j247 ? 'j247' : 'hop241', j247 ? 'jH247' : 'hopH241');
    if (j247 && jumpLook(wx / wl, wz / wl, wl, a, S.spr, dt)) return;
    if (!AV.n) return;
    let e = AV.ang;
    if (j247 && !N241?.ready && !S.laneOn && S.wedT > 0) {
      e = rowTurn238(e, S.avSide, a, AV.n, AV.d, H.avoid.touch);
    }
    if (S.hopT > 0 || (j247 && S.pickT > 0 && F241.jump)) e = AV.angHard;
    else if (!j247 && Math.abs(a) < 0.35 && AV.low && hopOk241(AV.lowH, S.speed) && AV.dHard > AV.d + S.speed * H.hop.T + H.hop.clear + H.hop.clearK * S.speed) {
      e = AV.angHard;
      if (AV.d < H.hop.at + H.hop.atK * S.speed) {
        S.hopT = H.hop.T; S.hopT0 = H.hop.T; S.hopU = 0; S.hopH = AV.lowH;
        H.n.hops++;
        log('horse241 hop at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
      }
    }
    if (e === 0 || !fin(e)) return;
    S.e241 = steerAway241(0, e);
    S.avSide = S.e241 > 0 ? 1 : -1; S.avT = Math.max(S.avT, H.avoid.keep);
    if (!S.sliding) { S.sliding = true; H.n.slides++; }
  }
  function jumpFit(o, x, z, fx, fz, wantV) {
    if (!o.n || !(o.dHard > o.d0)) return 0;
    X2.walkFit = FIX252.on && S.riding && !(wantV >= JP.trotV) && o.h > JP.stepTop && o.h <= FIX252.lane.walkTop;
    const k = jumpKind247(o.h, o.d1 - o.d0 - 2 * JP.body, Math.max(S.speed, JP.from), X2.walkFit ? JP.trotV : wantV);
    if (!k) return 0;
    flight247(k, o.d0, o.d1, o.h, S.speed, FL);
    const land = Math.max(0, o.d0 - FL.lead) + FL.D;
    if (!(o.dHard > land + JP.room + JP.roomK * FL.v)) return 0;
    const lx = x + fx * land, lz = z + fz * land, g0 = ground(x, z), g1 = ground(lx, lz), g2 = ground(lx + fx, lz + fz);
    if (!fin(g0 + g1 + g2) || Math.abs(g1 - g0) > JP.slope * land + 0.1 || Math.abs(g2 - g1) > JP.slope + 0.1) return 0;
    if (waterAt(lx, lz) > JP.water || waterAt(lx + fx, lz + fz) > JP.water || !env241.ok(lx, lz)) return 0;
    return k;
  }
  function hoofKind() {
    if (waterAt(pos.x, pos.z) > M.sound.splash) return 'water';
    if (S.riding && STEP164.kind) return STEP164.kind;
    return pos.z > 108.5 ? 'gravel' : 'ground';
  }
  function jumpStart(k) {
    S.jT = FL.T; S.jT0 = FL.T; S.jH = FL.H; S.jP = FL.P; S.jV = FL.v; S.jKind = k; S.jMore = 0;
    S.jY0 = fin(S.y) ? S.y : ground(pos.x, pos.z);
    S.jY1 = ground(pos.x + Math.sin(S.yaw) * FL.D, pos.z + Math.cos(S.yaw) * FL.D);
    if (!fin(S.jY1)) S.jY1 = S.jY0;
    S.hold = false; S.blockT = 0; S.baulkT = 0; S.hopT = 0; S.laneOn = false; S.laneT = 0;
    if (k === 2) J7.n.jumps++; else J7.n.steps++;
    if (k === 2 && X2.walkFit) { FIX252.n.walkHops++; X2.walkFit = false; }
    if (k === 2 && sfx.hoof238) { const kind = hoofKind(); at().hoof238(1, kind, 0, 2); at().hoof238(0.9, kind, 0, 3); }
    log('horse247 ' + (k === 2 ? 'jump' : 'step') + ' at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1) + ' ' + FL.D.toFixed(1) + ' m ' + FL.T.toFixed(2) + ' s');
  }
  function jumpLand() {
    const k = S.jKind;
    S.jT = 0; S.jKind = 0;
    if (k !== 2) return;
    const kind = hoofKind();
    if (sfx.hoof238) { at().hoof238(1, kind, 0, 0); at().hoof238(1, kind, 0, 1); }
    S.landT = 0.09;
    if (d.particles) {
      const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
      tmp.set(pos.x + fx * 0.7, ground(pos.x + fx * 0.7, pos.z + fz * 0.7) + 0.1, pos.z + fz * 0.7);
      d.particles.burst(kind === 'water' ? 'spray' : 'dust', tmp, 7, DUST);
    }
  }
  function jumpLook(rx, rz, wl, a, sprint, dt) {
    if (X2.on && lane252(rx, rz, dt)) return true;
    if (!(S.speed >= 0) || Math.abs(a) > 1.0) return false;
    const reach = J7.look + J7.lookK * S.speed + 4.5;
    if (FIX252.on && S.riding && wide252(rx, rz, wl, a, sprint, reach)) return true;
    const n = near247(colliders, pos.x, pos.z, reach + 3.5, NI);
    if (!n) return false;
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
    scan247(colliders, NI, n, pos.x, pos.z, fx, fz, reach, SC);
    if (!SC.n || SC.d0 > reach - 4.5) return false;
    const wantV = S.pickJ ? JP.jumpV : wantSpeed238(Math.min(1, wl), sprint, 0);
    const k = Math.abs(a) < JP.aim ? jumpFit(SC, pos.x, pos.z, fx, fz, wantV) : 0;
    if (k) {
      if (SC.d0 <= FL.lead + S.speed * dt && (S.speed >= JP.go || S.pickJ)) jumpStart(k);
      return true;
    }
    if (Math.abs(a) > 0.6 || !(SC.dHard > SC.d0)) return false;
    const d0 = SC.d0, d1 = SC.d1;
    for (let i = 0; i < J7.lanes.length; i++) {
      for (let s = 0; s < 2; s++) {
        const side = (S.laneSide || (a > 0 ? 1 : -1)) * (s ? -1 : 1), off = J7.lanes[i] * side;
        const ox = pos.x + rz * off, oz = pos.z - rx * off;
        scan247(colliders, NI, n, ox, oz, rx, rz, reach, SL);
        const free = !SL.n || SL.d0 > d1 + 3;
        if (free ? !(SL.dHard > d1 + 3) : !jumpFit(SL, ox, oz, rx, rz, wantV)) continue;
        S.e241 = laneAngle247(off, d0 - JP.lead);
        if (!S.laneOn) { S.laneOn = true; J7.n.lanes++; }
        S.laneSide = side; S.laneT = J7.keep;
        return true;
      }
    }
    return false;
  }
  function clear252(tx, tz, n) {
    const dx = tx - pos.x, dz = tz - pos.z, l = Math.hypot(dx, dz);
    if (!(l > 0.05)) return true;
    scan247(colliders, NW, n, pos.x, pos.z, dx / l, dz / l, l + 0.6, SW);
    return SW.dHard > l + 0.4 && (!SW.n || SW.d0 > l + 0.4);
  }
  function wide252(rx, rz, wl, a, sprint, reach0) {
    const L = FIX252.lane, reach = reach0 + L.more;
    if (S.pickT > 0 || X2.on || X2.cool > 0 || X2.look > 0 || Math.abs(a) > 0.35 || S.jT > 0) return false;
    X2.look = L.every;
    const nw = near247(colliders, pos.x + rx * reach * 0.5, pos.z + rz * reach * 0.5, Math.max(reach * 0.5, 16.5) + 3, NW), g0 = ground(pos.x, pos.z);
    if (!nw) return false;
    if (nw >= NW.length) FIX252.n.laneFull++;
    scan247(colliders, NW, nw, pos.x, pos.z, rx, rz, reach, SF);
    if (!(SF.dHard < reach - 0.5)) return false;
    const dB = SF.dHard, wantV = wantSpeed238(Math.min(1, wl), sprint, 0);
    const jump0 = SF.n > 0 && SF.d0 < dB && !!jumpFit(SF, pos.x, pos.z, rx, rz, wantV);
    if (jump0 && dB > SF.d1 + 14) return false;
    if (!(SF.n > 0 && SF.d0 < dB)) return false;
    for (let i = 0; i < J7.lanes.length; i++) {
      for (let s = -1; s <= 1; s += 2) {
        const off = J7.lanes[i] * s;
        scan247(colliders, NW, nw, pos.x + rz * off, pos.z - rx * off, rx, rz, reach, SL);
        if (SL.dHard > dB + 3 && (!SL.n || SL.d0 > dB + 3)) return false;
      }
    }
    const first = S.laneSide || (a > 0 ? 1 : -1), n4 = J7.lanes.length, tot = n4 + L.wide.length - 1;
    for (let i = 0; i < tot; i++) {
      const w = i < n4 ? J7.lanes[i] : L.wide[i - n4 + 1];
      for (let s = 0; s < 2; s++) {
        const side = first * (s ? -1 : 1);
        let off = w * side, f = laneAt252(off, rx, rz, reach, nw, dB, wantV, g0);
        if (f < 0) continue;
        let lo = 0, hi = 0;
        while (hi < 8 && laneAt252(side * (w + 0.2 * (hi + 1)), rx, rz, reach, nw, dB, wantV, g0) >= 0) hi++;
        while (lo < 4 && w - 0.2 * (lo + 1) > 0.3 && laneAt252(side * (w - 0.2 * (lo + 1)), rx, rz, reach, nw, dB, wantV, g0) >= 0) lo++;
        if (hi !== lo) { const o2 = side * (w + 0.1 * (hi - lo)), f2 = laneAt252(o2, rx, rz, reach, nw, dB, wantV, g0); if (f2 >= 0) { off = o2; f = f2; } else f = laneAt252(off, rx, rz, reach, nw, dB, wantV, g0); }
        else f = laneAt252(off, rx, rz, reach, nw, dB, wantV, g0);
        if (f < 0) continue;
        const tx = pos.x + rz * off + rx * f, tz = pos.z - rx * off + rz * f;
        if (!clear252(tx, tz, nw)) continue;
        X2.on = true; X2.x = tx; X2.z = tz; X2.t = clamp(2 + 1.5 * Math.hypot(tx - pos.x, tz - pos.z) / Math.max(1.5, S.speed), L.keepT, 24); X2.chk = L.every; X2.yaw = Math.atan2(rx, rz); X2.direct = false;
        X2.jump = !LA.free; X2.far = LA.free ? 0 : LA.d0 - f + 1.5; X2.wantV = wantV;
        S.laneSide = side; S.laneT = Math.max(S.laneT, J7.keep); S.laneOn = true;
        FIX252.n.lanes++;
        log('fix252 lane ' + off.toFixed(1) + ' m to the side at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1) + ' -> ' + tx.toFixed(1) + ', ' + tz.toFixed(1));
        return lane252(rx, rz, 0);
      }
    }
    if (!jump0 && dB < 0.8 * S.speed + 4 && S.speed > JP.trotV) X2.slow = 0.3;
    return false;
  }
  function laneAt252(off, rx, rz, reach, nw, dB, wantV, g0) {
    const L = FIX252.lane, ox = pos.x + rz * off, oz = pos.z - rx * off;
    scan247(colliders, NW, nw, ox, oz, rx, rz, reach, SL);
    if (!(SL.dHard > dB + L.past)) return -1;
    const free = !SL.n || SL.d0 > dB + L.past;
    if (!free && (SL.d1 - SL.d0 - 2 * JP.body > JP.deep || !jumpFit(SL, ox, oz, rx, rz, wantV))) return -1;
    const f = clamp(Math.min(dB - L.lead, free ? 99 : SL.d0 - (S.speed > 6 ? 2.6 : 1.9)), 0.5, 14);
    if (!free && SL.d0 - f < 1.2) return -1;
    if (f < Math.abs(off) * clamp((S.speed - 2) / 8, 0, 1)) return -1;
    const tx = ox + rx * f, tz = oz + rz * f, g1 = ground(tx, tz), tl = Math.hypot(tx - pos.x, tz - pos.z);
    if (!fin(g1) || Math.abs(g1 - g0) > 0.6 * tl + 0.4 || waterAt(tx, tz) > L.water || !env241.ok(tx, tz)) return -1;
    const mx = (tx + pos.x) * 0.5, mz = (tz + pos.z) * 0.5, px = ox + rx * (dB + 2), pz = oz + rz * (dB + 2);
    if (waterAt(mx, mz) > L.water || !env241.ok(mx, mz) || waterAt(px, pz) > L.water || !env241.ok(px, pz) || !fin(ground(px, pz))) return -1;
    LA.free = free; LA.d0 = free ? 0 : SL.d0;
    return f;
  }
  function lane252(rx, rz, dt) {
    const L = FIX252.lane, ry = Math.atan2(rx, rz), cx = Math.sin(X2.yaw), cz = Math.cos(X2.yaw);
    const ex = pos.x - X2.x, ez = pos.z - X2.z, along = ex * cx + ez * cz, lat = Math.abs(ex * cz - ez * cx);
    X2.t -= dt; X2.chk -= dt;
    const there = along > -0.3;
    let off = !(X2.t > 0) || !fin(along + lat) || Math.abs(wrap(ry - X2.yaw)) > 0.6 || S.pickT > 0 || !S.riding || S.jT > 0;
    if (!off && there && X2.jump) {
      const n = near247(colliders, pos.x, pos.z, 13, NW);
      scan247(colliders, NW, n, pos.x, pos.z, cx, cz, 10, SF);
      if (!SF.n || along > X2.far || lat > 0.9) off = true;
      else {
        const k = jumpFit(SF, pos.x, pos.z, cx, cz, X2.wantV);
        if (k && SF.d0 <= FL.lead + S.speed * dt + 0.05 && S.speed >= JP.go && Math.abs(wrap(S.yaw - X2.yaw)) < 0.4) {
          S.yaw = X2.yaw;
          jumpStart(k);
          X2.on = false; X2.cool = 1.5;
          S.e241 = 0;
          return true;
        }
        const u2 = along + 2.2;
        S.e241 = clamp(wrap(Math.atan2(X2.x + cx * u2 - pos.x, X2.z + cz * u2 - pos.z) - ry), -L.max, L.max);
        if (!fin(S.e241)) S.e241 = 0;
        return true;
      }
    }
    if (there) off = true;
    const u = X2.direct ? 0 : Math.min(0, along + Math.max(3, 0.7 * S.speed, lat * 0.8));
    let ax = X2.x + cx * u, az = X2.z + cz * u;
    if (!off && X2.chk <= 0) {
      X2.chk = L.every;
      const n = near247(colliders, pos.x, pos.z, Math.hypot(ex, ez) + 5, NW);
      if (!clear252(ax, az, n)) {
        if (u < 0 && clear252(X2.x, X2.z, n)) { X2.direct = true; ax = X2.x; az = X2.z; } else off = true;
      }
    }
    if (off) { X2.on = false; X2.cool = there ? 1.5 : 0.5; return false; }
    S.e241 = clamp(wrap(Math.atan2(ax - pos.x, az - pos.z) - ry), -L.max, L.max);
    if (!fin(S.e241)) { S.e241 = 0; X2.on = false; return false; }
    S.laneT = Math.max(S.laneT, J7.keep);
    return true;
  }
  function hop252() {
    const C = FIX252.hop;
    if (!FIX252.on || !S.riding || S.jT > 0 || S.hopT > 0 || S.seatK < 1) return false;
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), reach = J7.look + J7.lookK * S.speed + 4.5;
    const n = near247(colliders, pos.x, pos.z, reach + 3.5, NI);
    scan247(colliders, NI, n, pos.x, pos.z, fx, fz, reach, SC);
    const k = SC.n ? jumpFit(SC, pos.x, pos.z, fx, fz, JP.jumpV) : 0;
    X2.walkFit = false;
    if (k && SC.d0 <= FL.lead + 1.2) { jumpStart(k); FIX252.n.hops++; return true; }
    const D = Math.max(0, S.speed) * C.T, lx = pos.x + fx * D, lz = pos.z + fz * D;
    const ok = SC.dHard > D + C.room && (!SC.n || SC.d0 > D + C.room) && waterAt(lx, lz) <= JP.water && env241.ok(lx, lz) && aheadOk(pos.x, pos.z) &&
      Math.abs(ground(lx, lz) - ground(pos.x, pos.z)) <= JP.slope * D + 0.15;
    if (!ok) {
      FIX252.n.hopNo++;
      if (S.t - X2.hopAt > C.again) { X2.hopAt = S.t; if (d.toast) d.toast(C.text[0], C.text[1]); }
      return false;
    }
    FL.D = D; FL.T = C.T; FL.v = Math.max(0, S.speed); FL.lead = 0; FL.H = C.H; FL.P = C.P;
    jumpStart(2); FIX252.n.hops++;
    return true;
  }
  function pickStart(rx, rz) {
    const l = Math.hypot(rx, rz);
    if (!S.riding || !N241 || !N241.ready || !(l > 0.05) || S.pickT > 0) return false;
    P241.has = false; P241.busy = false;
    if (!navPlan(pos.x + (rx / l) * H.avoid.pick, pos.z + (rz / l) * H.avoid.pick, J7.on && wantSpeed238(Math.min(1, l), S.spr, 0) >= JP.trotV)) return false;
    H.n.plans--; H.n.picks++; F241.jump = 0;
    S.pickT = J7.on ? J7.wedge.pickT : H.avoid.pickT; S.pickYaw = Math.atan2(rx, rz);
    return true;
  }
  function pickEnd(stand) {
    S.pickT = 0; P241.has = false; P241.busy = false;
    if (stand) {
      S.hold = true; S.holdYaw = S.pickYaw; S.speed = Math.min(S.speed, 1);
      deepSay();
      if (S.t - S.lastRefuse > M.refuse.again) { S.lastRefuse = S.t; S.refuseT = M.refuse.t; S.refusals++; whinny(0.9); }
    }
  }
  function navFrame(dt) {
    if (!N241) return;
    P241.colT += dt;
    if (P241.colT > H.nav.recheck) { P241.colT = 0; hopSheet(); }
    if (!N241.ready || N241.phase !== 3) {
      if (hop.n < 0) hopSheet();
      navBuild241(N241, env241, colliders, 1e6, clock241, H.nav.ms);
    }
  }
  function callTarget() {
    const hx = hunter.pos.x, hz = hunter.pos.z, C = M.call;
    if (Math.hypot(hx - pos.x, hz - pos.z) < C.stop) return false;
    if (S.phase === 'road' && S.road) {
      while (S.ri < S.road.length - 1 && Math.hypot(S.road[S.ri][0] - pos.x, S.road[S.ri][1] - pos.z) < C.next + 1) S.ri++;
      for (let k = Math.min(S.road.length - 1, S.ri + 3); k > S.ri; k--) if (Math.hypot(S.road[k][0] - pos.x, S.road[k][1] - pos.z) < C.skip) { S.ri = k; break; }
      const p = S.road[S.ri];
      if (S.ri >= S.road.length - 1 && Math.hypot(p[0] - pos.x, p[1] - pos.z) < C.next + 1) {
        trailNearest238(trail, p[0], p[1], near);
        S.phase = 'trail'; S.ti = Math.max(0, near.i); S.best = Infinity;
      } else { S.tx = p[0]; S.tz = p[1]; return true; }
    }
    if (S.phase === 'trail' && trail.n > 0) {
      if (S.ti > trail.n - 1) S.ti = trail.n - 1;
      while (S.ti < trail.n - 1 && Math.hypot(trail.xs[S.ti] - pos.x, trail.zs[S.ti] - pos.z) < C.next) S.ti++;
      for (let k = Math.min(trail.n - 1, S.ti + 4); k > S.ti; k--) if (Math.hypot(trail.xs[k] - pos.x, trail.zs[k] - pos.z) < C.skip) { S.ti = k; break; }
      if (S.ti >= trail.n - 1 && Math.hypot(trail.xs[S.ti] - pos.x, trail.zs[S.ti] - pos.z) < C.next) S.phase = 'last';
      else { S.tx = trail.xs[S.ti]; S.tz = trail.zs[S.ti]; return true; }
    }
    S.phase = 'last'; S.tx = hx; S.tz = hz;
    return true;
  }
  function stuckWatch(dt) {
    const dd = Math.hypot(S.tx - pos.x, S.tz - pos.z);
    if (!(Math.abs(S.tx - S.wx) + Math.abs(S.tz - S.wz) <= 0.3)) { S.wx = S.tx; S.wz = S.tz; S.best = dd; S.stuckT = 0; return; }
    if (dd < S.best - M.call.stuckD) { S.best = dd; S.stuckT = 0; S.tries = 0; return; }
    S.stuckT += dt;
    if (S.stuckT < M.call.stuckT) return;
    S.stuckT = 0; S.best = Infinity; S.tries++;
    if (S.phase === 'road' && S.road && S.ri < S.road.length - 1) S.ri++;
    else if (S.phase === 'trail' && S.ti < trail.n - 1) S.ti = Math.min(trail.n - 1, S.ti + 2);
    if (S.tries > M.call.tries) {
      S.state = 'wait'; S.speed = 0;
      whinny(0.6);
      if (d.toast) d.toast('馬がここまで来られない', '近くまで歩いて迎えに行く');
      log('mount238 stuck at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
    }
  }
  function canMount() {
    if (S.riding || !hunter || hunter.state !== 'move' || S.state === 'bolt') return false;
    return Math.hypot(hunter.pos.x - pos.x, hunter.pos.z - pos.z) < M.mountR;
  }
  function threatNear() {
    const t = d.threat ? d.threat() : null;
    if (!t || !fin(t.x) || !fin(t.z)) return null;
    return Math.hypot(t.x - pos.x, t.z - pos.z) < M.fightR ? t : null;
  }
  function mount() {
    if (!canMount()) return false;
    const th252 = threatNear(), at252 = th252 && FIX252.on && d.attacking ? d.attacking() : 1;
    if (th252 && !at252) FIX252.n.mountOk++;
    if (th252 && at252) {
      if (J7.on) { J7.n.refused++; if (d.toast) d.toast(((d.danger && d.danger()) || J7.refuse.big) + J7.refuse.title, J7.refuse.sub); }
      else if (d.toast) d.toast('獣が近い', '今は馬に乗れない');
      whinny(0.5);
      return true;
    }
    S.riding = true; S.state = 'ride'; S.seatK = 0; S.from.copy(hunter.pos); S.mounts++;
    A6.thrownAt = -Infinity;
    S.speed = 0; S.yawRate = 0; S.hold = false; S.walk = false;
    P241.has = false; P241.busy = false; S.pickT = 0; X2.shore = false; X2.on = false;
    if (MOVE239.on && !hunter.f239) hunter.f239 = fairState239();
    if (hunter.f239) hunter.f239.ask = false;
    if (FIX252.on && hunter.f239) { hunter.f239.grace = Math.max(fin(hunter.f239.grace) ? hunter.f239.grace : 0, FIX252.thrown.mountGrace); hunter.f239.warn = 0; }
    hunter.state = 'ride238'; hunter.t = 0; hunter.charge = 0; hunter.chargedFull = false;
    hunter.ride238 = R;
    hunter.pos.x = pos.x; hunter.pos.z = pos.z;
    if (WADE65.last && WADE65.target === hunter.pos) WADE65.last.copy(hunter.pos);
    seat(0);
    snort();
    log('mount238 mount at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
    return true;
  }
  function standSpot(out) {
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), rx = fz, rz = -fx;
    const tries = [[-M.offSide, 0], [M.offSide, 0], [0, -(M.back + 0.7)], [0, M.front + 0.7]];
    for (const [sx, sz] of tries) {
      out.set(pos.x + rx * sx + fx * sz, 0, pos.z + rz * sx + fz * sz);
      tmpB.copy(out);
      resolveCircle(out, 0.38, colliders, true);
      if (Math.hypot(out.x - tmpB.x, out.z - tmpB.z) > 0.3) continue;
      if (!stepOk238(ground(pos.x, pos.z), ground(out.x, out.z), Math.max(0.5, M.offSide), waterAt(out.x, out.z), waterAt(pos.x, pos.z))) continue;
      return true;
    }
    out.set(pos.x, 0, pos.z);
    return false;
  }
  function dismount(why = 'F') {
    if (!S.riding) return false;
    S.riding = false; S.dismounts++; S.hold = false;
    const y0 = hunter.pos.y;
    if (why === 'F' || why === 'fight') {
      standSpot(tmp);
      hunter.pos.x = tmp.x; hunter.pos.z = tmp.z;
      if (hunter.state === 'ride238') { hunter.state = 'move'; hunter.t = 0; }
      hunter.facing = S.yaw;
    }
    if (hunter.state === 'ride238') { hunter.state = 'move'; hunter.t = 0; }
    hunter.ride238 = null;
    const g = ground(hunter.pos.x, hunter.pos.z);
    hunter.drop238 = Math.max(0, y0 - g); hunter.drop238v = why === 'thrown' ? 1.5 : 0;
    hunter.pos.y = g;
    hunter.g = null; hunter.f50 = null;
    if (WADE65.last && WADE65.target === hunter.pos) WADE65.last.copy(hunter.pos);
    last.copy(pos);
    trailReset238(trail, pos.x, pos.z, false);
    S.speed = why === 'F' ? 0 : S.speed;
    if (why === 'thrown' || why === 'fight') {
      const t = d.threat ? d.threat() : null;
      let bx = 0, bz = 0;
      if (t && fin(t.x) && fin(t.z)) { bx = pos.x - t.x; bz = pos.z - t.z; }
      if (!(Math.hypot(bx, bz) > 0.1) || !fin(bx + bz)) { bx = -Math.sin(S.yaw); bz = -Math.cos(S.yaw); }
      const l = Math.hypot(bx, bz);
      S.bolt.x = pos.x + (bx / l) * M.bolt.dist; S.bolt.z = pos.z + (bz / l) * M.bolt.dist;
      if (FIX252.on) bolt252(bx / l, bz / l);
      S.state = 'bolt'; S.t = 0; X2.on = false;
      whinny(why === 'thrown' ? 1.2 : 0.9);
      if (why === 'thrown') { S.thrown++; A6.thrownAt = S.t; }
      if (why === 'fight' && d.toast) d.toast('獣の気配に馬が怯えた', '降りて戦う　あとで口笛（B）で呼べる');
    } else S.state = 'wait';
    log('mount238 dismount (' + why + ') at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
    if (MOVE239.on && why === 'F' && d.onLeft) d.onLeft();
    return true;
  }
  function bolt252(ux, uz) {
    const T = FIX252.thrown, a0 = Math.atan2(ux, uz);
    let best = a0, bl = -1;
    for (let i = 0; i < T.yaws.length; i++) {
      const a = a0 + T.yaws[i], dx = Math.sin(a), dz = Math.cos(a);
      let len = 0, g = ground(pos.x, pos.z);
      for (let dd = T.step; dd <= M.bolt.dist + 1e-6; dd += T.step) {
        const x = pos.x + dx * dd, z = pos.z + dz * dd, h = ground(x, z);
        if (!fin(h) || Math.abs(h - g) > 0.7 * T.step + 0.1 || waterAt(x, z) > FIX252.lane.water || !env241.ok(x, z) || (N241 && N241.ready && !openAt(x, z))) break;
        g = h; len = dd;
      }
      if (len > bl + 1e-6) { bl = len; best = a; }
      if (len >= T.clear) break;
    }
    const run = Math.max(0, bl - 0.5);
    S.bolt.x = pos.x + Math.sin(best) * run; S.bolt.z = pos.z + Math.cos(best) * run;
    FIX252.n.bolts++;
    log('fix252 bolt ' + run.toFixed(1) + ' m toward ' + S.bolt.x.toFixed(1) + ', ' + S.bolt.z.toFixed(1));
  }
  function stallSay252(ux, uz) {
    const C = FIX252.slope, g0 = ground(pos.x, pos.z);
    if (deepAhead247(waterAt, pos.x, pos.z, ux, uz, M.refuse.water) || waterAt(pos.x, pos.z) > J7.deep.wade) return false;
    let up = false;
    for (let r = 0.8; r < 2.6; r += 0.8) { const g = ground(pos.x + ux * r, pos.z + uz * r); if (!fin(g) || g - g0 > C.steep * r) up = true; }
    const y = Math.atan2(ux, uz);
    const gl = ground(pos.x + Math.sin(y + 1.1) * 2, pos.z + Math.cos(y + 1.1) * 2), gr = ground(pos.x + Math.sin(y - 1.1) * 2, pos.z + Math.cos(y - 1.1) * 2);
    X2.turnS = !fin(gr) || (fin(gl) && Math.abs(gl - g0) <= Math.abs(gr - g0)) ? 1 : -1; X2.turnT = C.turnT;
    FIX252.n.slopeSay++;
    whinny(0.8); S.refuseT = M.refuse.t;
    if (d.toast) { if (up) d.toast(C.text[0], C.text[1]); else d.toast(C.wall[0], C.wall[1]); }
    log('fix252 the horse goes nowhere at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1) + (up ? ' (a slope)' : ' (a wall / an edge)'));
    return true;
  }
  function shy() {
    const Y = J7.shy;
    whinny(1.0); S.refuseT = M.refuse.t;
    if (S.speed > Y.min && !(S.jT > 0)) S.speed = Math.max(Y.min, S.speed * Y.k);
    if (!(S.sayT > 0)) { S.sayT = Y.sayAgain; if (d.toast) d.toast(Y.title, Y.sub); }
    log('horse247 shied at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
  }
  function deepSay() {
    if (!J7.on || !S.riding) return;
    if (S.t - S.deepAt < J7.deep.again && Math.hypot(pos.x - S.deepX, pos.z - S.deepZ) < J7.deep.far) return;
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw), wh = waterAt(pos.x, pos.z);
    if (!deepAhead247(waterAt, pos.x, pos.z, fx, fz, M.refuse.water) && !(wh > J7.deep.wade && waterAt(pos.x + fx * 1.5, pos.z + fz * 1.5) >= wh)) return;
    S.deepAt = S.t; S.deepX = pos.x; S.deepZ = pos.z; J7.n.deepStops++;
    if (d.toast) d.toast(J7.deep.title, J7.deep.sub);
    log('horse247 deep water at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
  }
  function seat(dt) {
    seatL.set(0, M.seat.y, M.seat.z);
    seatW.copy(seatL).applyMatrix4(root.matrixWorld);
    if (spine) {
      const e = spine.matrixWorld.elements;
      tmp.copy(spineRest).applyMatrix4(root.matrixWorld);
      const bx = e[12] - tmp.x, by = e[13] - tmp.y, bz = e[14] - tmp.z;
      if (fin(bx + by + bz) && Math.abs(bx) + Math.abs(by) + Math.abs(bz) < 0.6) { seatW.x += bx * 0.6; seatW.y += by; seatW.z += bz * 0.6; }
    }
    const hipY = hunter.hipsRestY || 0.92;
    let x = seatW.x, y = seatW.y + M.seat.hipUp - hipY, z = seatW.z;
    if (S.seatK < 1) {
      S.seatK = Math.min(1, S.seatK + (fin(dt) ? dt : 0) / M.seat.climb);
      const u = S.seatK * S.seatK * (3 - 2 * S.seatK);
      x = S.from.x + (x - S.from.x) * u; z = S.from.z + (z - S.from.z) * u;
      y = S.from.y + (y - S.from.y) * u + 0.25 * Math.sin(Math.PI * u);
    }
    if (fin(x + y + z)) { R.x = x; R.y = y; R.z = z; }
    R.yaw = S.yaw; R.pitch = S.pitch; R.roll = S.roll; R.speed = S.speed;
    R.gait = clamp(S.speed / M.speed.gallop, 0, 1);
    R.lean = clamp(S.speed / M.speed.gallop, 0, 1);
  }
  function step(dt, inp) {
    if (!(dt > 0) || !hunter) return;
    const dtc = Math.min(dt, 0.1);
    S.t += dtc;
    if (S.riding && hunter.state !== 'ride238') dismount(hunter.state === 'hurt' || hunter.state === 'down' || hunter.state === 'dead' ? 'thrown' : 'other');
    if (!S.riding && hunter.shy256) hunter.shy256 = 0;
    if (S.riding && S.seatK >= 1) {
      const th = threatNear();
      if (J7.on) { if (shy247(S, !!th, dtc)) shy(); } else if (th) dismount('fight');
    }
    if (H.on) {
      navFrame(dtc);
      const key = callKey241(K241, !!(inp && inp.callKey), dtc);
      if (key === 1) whistleNow(); else if (key === 2) sendHome();
      if (wait298 && N241.ready) { wait298 = false; if (S.state === 'come') navReset(false); }
    }
    let wx = 0, wz = 0, sprint = false;
    if (S.riding) {
      if (inp && !inp.locked && inp.move) {
        sprint = !!inp.sprint;
        rideRein239(inp.move.x, inp.move.y, S.walk && !sprint, rein);
        const vy = inp.yaw, mx = rein.x, my = rein.y;
        wx = -Math.sin(vy) * my + Math.cos(vy) * mx;
        wz = -Math.cos(vy) * my - Math.sin(vy) * mx;
        const l = Math.hypot(wx, wz);
        if (l > 1) { wx /= l; wz /= l; }
      }
      fair();
      shy256(dtc);
      if (inp && inp.hop && !inp.locked) hop252();
    } else if (H.on && N241 && S.phase === 'nav' && (S.state === 'come' || S.state === 'home')) {
      S.callT += dtc;
      const home = S.state === 'home', r = navDrive(dtc);
      if (r === 2) {
        S.state = home ? 'tied' : 'wait'; S.speed = Math.min(S.speed, 1.5); P241.has = false; P241.busy = false;
        if (!home) { S.arrivals++; whinny(0.6); if (J7.on) J7.n.arrivals++; if (FIX252.on && X2.shore) shoreSay252(); }
        H.n.arrived++;
        log('mount238 arrived in ' + S.callT.toFixed(1) + ' s');
      } else if (r === 1) {
        const dx = S.tx - pos.x, dz = S.tz - pos.z, l = Math.hypot(dx, dz) || 1;
        const sh = FIX252.on && X2.shore && !home;
        const gx = home ? M.home.x : sh ? X2.sx : hunter.pos.x, gz = home ? M.home.z : sh ? X2.sz : hunter.pos.z, dh = Math.hypot(gx - pos.x, gz - pos.z);
        const stop = home ? H.home.stop : sh ? FIX252.call.stop : callStop;
        const k = dh < M.call.slowNear ? clamp((dh - stop) / (M.call.slowNear - stop), 0.3, 1) : 1;
        wx = (dx / l) * k; wz = (dz / l) * k;
        sprint = dh > M.call.far && F241.turn < 0.45 && !F241.near;
      }
    } else if (S.state === 'come') {
      S.callT += dtc;
      if (!callTarget()) {
        S.state = 'wait'; S.speed = Math.min(S.speed, 1.5); S.arrivals++;
        whinny(0.6);
        log('mount238 arrived in ' + S.callT.toFixed(1) + ' s');
      } else {
        stuckWatch(dtc);
        const dx = S.tx - pos.x, dz = S.tz - pos.z, l = Math.hypot(dx, dz) || 1;
        const dh = Math.hypot(hunter.pos.x - pos.x, hunter.pos.z - pos.z);
        const rein = dh < M.call.slowNear ? clamp((dh - M.call.stop) / (M.call.slowNear - M.call.stop), 0.3, 1) : 1;
        wx = (dx / l) * rein; wz = (dz / l) * rein;
        sprint = dh > M.call.far;
      }
    } else if (S.state === 'bolt') {
      const dx = S.bolt.x - pos.x, dz = S.bolt.z - pos.z, l = Math.hypot(dx, dz);
      if (home298) {
        const O = NEAR298.off, hd = Math.hypot(pos.x - hunter.pos.x, pos.z - hunter.pos.z);
        if (S.t > O.max || (S.t > O.t && (hd > O.hide || !seen298(hunter.pos.x, hunter.pos.z, yaw298(), pos.x, pos.z)))) { home298 = false; place(M.home.x, M.home.z, M.home.yaw); S.state = 'tied'; log('near298 home'); }
        else if (l > 1.5) { wx = dx / l; wz = dz / l; sprint = true; }
      } else if (l < 1.5 || S.t > (FIX252.on ? FIX252.thrown.runT : 4)) { S.state = 'wait'; }
      else { wx = dx / l; wz = dz / l; sprint = true; }
    }
    const rwx = wx, rwz = wz;
    if (H.on && S.pickT > 0) {
      const rl = Math.hypot(wx, wz);
      S.pickT -= dtc;
      if (!S.riding || !(rl > 0.05) || Math.abs(wrap(Math.atan2(wx, wz) - S.pickYaw)) > H.avoid.pickTurn) pickEnd(false);
      else {
        if (P241.busy && planTick241(N241, 1e6, clock241, H.nav.ms)) { P241.busy = false; P241.has = true; P241.partial = N241.partial; F241.i = 0; }
        if (P241.has && P241.partial && N241.pathN <= 4) { pickEnd(false); S.baulkT = H.avoid.baulk; }
        else if (P241.has) {
          const left = follow241(N241, F241, pos.x, pos.z);
          if (left <= 1) pickEnd(P241.partial);
          else {
            const dx = F241.tx - pos.x, dz = F241.tz - pos.z, l = Math.hypot(dx, dz) || 1;
            let k = rl;
            if (F241.jump) {
              const off = Math.abs(wrap(Math.atan2(dx, dz) - S.yaw));
              sprint = false;
              S.pickJ = F241.jump === 2;
              S.align = S.pickJ && off > 0.25;
              X2.ay = Math.atan2(dx, dz);
              if (S.align || (F241.jump === 1 && l < 2.5)) k = Math.min(rl, 0.5);
              if (S.pickJ && !S.align && !(S.jT > 0)) {
                S.pjT += dtc;
                if (S.pjT > J7.wedge.jumpT) { markBad241(N241, F241.tx, F241.tz); pickEnd(false); S.wedT = J7.wedge.t; }
              }
            }
            wx = (dx / l) * k; wz = (dz / l) * k;
            if (F241.near || F241.turn > 0.45) sprint = false;
          }
        }
        if (S.pickT <= 0 && S.pickT > -1) pickEnd(false);
      }
    }
    if (X2.slow > 0) { X2.slow -= dtc; if (FIX252.on && S.riding) sprint = false; }
    S.spr = sprint;
    if (!(S.pickT > 0) || !F241.jump) { S.pickJ = false; S.align = false; S.pjT = 0; }
    if (H.on) avoid(wx, wz, dtc);
    if (H.on && (AV.n || X2.on) && S.e241 !== 0 && !(FIX252.on && S.align)) { const l = Math.hypot(wx, wz); const y = Math.atan2(wx, wz) + S.e241; wx = Math.sin(y) * l; wz = Math.cos(y) * l; }
    const air = S.jT > 0;
    if (air) { const l = Math.hypot(wx, wz), jl = l > 0.05 ? l : 0.5; wx = Math.sin(S.yaw) * jl; wz = Math.cos(S.yaw) * jl; }
    if (H.on && S.riding && !air && !S.align && !S.pickT && !X2.on && !AV.n && pos.z > 120 && Math.hypot(wx, wz) > 0.05) {
      const yaw = Math.atan2(wx, wz), turn = bankTurn238(pos.x, pos.z, yaw, ground, valleyWaterLevel);
      if (turn) {
        wx = 0.5 * Math.sin(yaw + turn); wz = 0.5 * Math.cos(yaw + turn);
        S.spr = sprint = false;
        S.hold = false;
      }
    }
    steer238(S, wx, wz, sprint, dtc);
    if (air) { S.speed = Math.max(S.speed, S.jV); S.yawRate = 0; S.hold = false; S.baulkT = 0; }
    else if (S.align) {
      S.speed = Math.min(S.speed, 0.25);
      if (FIX252.on && fin(X2.ay)) { const dy = wrap(X2.ay - S.yaw), y252 = wrap(S.yaw + clamp(dy, -2.4 * dtc, 2.4 * dtc)); if (fin(y252)) S.yaw = y252; }
    }
    if (S.state === 'bolt') S.speed = Math.min(S.speed, M.bolt.speed);
    if (S.baulkT > 0) {
      S.baulkT -= dtc;
      S.speed = Math.max(0, S.speed - 22 * dtc);
      if (S.baulkT <= 0) { S.baulkT = 0; S.avSide = S.avSide > 0 ? -1 : 1; S.avT = H.avoid.flip; S.avFresh = H.avoid.flip; }
    }
    if (S.hold) {
      const bankRetry = S.riding && H.on && bankRetry238(S, rwx, rwz) && aheadOk(pos.x, pos.z);
      if (bankRetry || !(Math.hypot(rwx, rwz) > 0.05) || Math.abs(wrap(Math.atan2(rwx, rwz) - S.holdYaw)) > M.refuse.turn) S.hold = false;
      else S.speed = Math.max(0, S.speed - 22 * dtc - M.accel * dtc);
    }
    if (!air && S.speed > 0.4 && !aheadOk(pos.x, pos.z)) {
      S.speed = Math.max(0, S.speed - 22 * dtc);
      S.hold = true; S.holdYaw = S.yaw;
      deepSay();
      if (S.t - S.lastRefuse > M.refuse.again) { S.lastRefuse = S.t; S.refuseT = M.refuse.t; S.refusals++; whinny(1); log('mount238 refuses at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1)); }
    }
    S.refuseT = Math.max(0, S.refuseT - dtc);
    const P = S.riding ? hunter.pos : pos;
    if (S.riding) { P.x = pos.x; P.z = pos.z; }
    const share = travel(P, S.riding ? WADE65.last : last, S.riding, dtc);
    if (S.riding) { pos.x = P.x; pos.z = P.z; }
    if (!air && share < 0.3 && S.speed > 0.4) deepSay();
    if (air) S.blockT = 0;
    else if (H.on && S.speed > 1.5 && share < 0.3 && AV.n && AV.d < H.avoid.touch) {
      if (Math.abs(S.yawRate) < H.avoid.still) S.blockT += dtc;
      S.speed = Math.max(H.avoid.slow, S.speed - 30 * dtc);
      if (S.blockT > H.avoid.holdT) { S.blockT = 0; H.n.baulks++; if (!pickStart(rwx, rwz)) S.baulkT = H.avoid.baulk; }
    } else if (S.speed > 1.5 && share < 0.3) {
      S.blockT += dtc;
      if (S.blockT > 0.3 && J7.on && S.riding && S.pickT > 0 && N241) {
        S.blockT = 0;
        markBad241(N241, pos.x + Math.sin(S.yaw) * 1.2, pos.z + Math.cos(S.yaw) * 1.2);
        pickEnd(false); S.wedT = J7.wedge.t;
      } else if (S.blockT > 0.3) {
        S.speed = Math.min(S.speed, 1.0);
        S.hold = true; S.holdYaw = S.yaw;
        deepSay();
        if (S.t - S.lastRefuse > M.refuse.again) { S.lastRefuse = S.t; S.refuseT = M.refuse.t; S.refusals++; whinny(0.9); }
      }
    } else S.blockT = 0;
    const rl247 = Math.hypot(rwx, rwz);
    if (J7.on && S.riding && !air && !(S.pickT > 0) && !S.hold && !X2.on && rl247 > 0.05 && S.t - S.deepAt > 3) {
      const ry = Math.atan2(rwx, rwz), on = ((pos.x - S.wedX) * rwx + (pos.z - S.wedZ) * rwz) / rl247;
      if (on > J7.wedge.d || Math.abs(wrap(ry - S.wedYaw)) > 0.7 || !(AV.n || S.wedT > 0)) { S.wedX = pos.x; S.wedZ = pos.z; S.wedYaw = ry; S.wedT = 0; }
      else {
        S.wedT = wedgeTime238(S.wedT, dtc, J7.wedge.t, N241?.ready, AV.n);
        if (!S.wedT) { S.wedX = pos.x; S.wedZ = pos.z; }
        if (S.wedT > J7.wedge.t) { S.wedT = 0; S.wedX = pos.x; S.wedZ = pos.z; if (pickStart(rwx, rwz)) J7.n.wedges++; }
      }
    } else { S.wedT = 0; S.wedX = pos.x; S.wedZ = pos.z; }
    if (FIX252.on && S.riding) {
      if (stall252(W252, dtc, pos.x, pos.z, rl247 > 0.05 && !air && !X2.on && S.seatK >= 1) && S.t - S.deepAt > 3) stallSay252(rwx / rl247, rwz / rl247);
      if (X2.turnT > 0) { X2.turnT -= dtc; const y252 = wrap(S.yaw + X2.turnS * FIX252.slope.turn * dtc); if (fin(y252)) S.yaw = y252; }
    } else X2.turnT = 0;
    if (S.speed > 0.05) S.steps++;
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
    const hf = ground(pos.x + fx * M.front, pos.z + fz * M.front), hb = ground(pos.x - fx * M.back, pos.z - fz * M.back);
    const uAir = air ? clamp(1 - S.jT / S.jT0, 0, 1) : 0;
    const yGoal = air ? S.jY0 + (S.jY1 - S.jY0) * uAir : (hf + hb) * 0.5;
    const pGoal = air ? 0 : clamp(-Math.atan2(hf - hb, M.front + M.back), -0.45, 0.45) + (S.refuseT > 0 ? -0.22 * Math.sin(Math.PI * S.refuseT / M.refuse.t) : 0);
    const rGoal = clamp(-S.yawRate * S.speed * 0.025, -0.16, 0.16);
    const k = 1 - Math.exp(-10 * dtc);
    S.y = fin(S.y) && S.y !== 0 ? S.y + (yGoal - S.y) * (1 - Math.exp(-14 * dtc)) : yGoal;
    S.pitch += (pGoal - S.pitch) * k; S.roll += (rGoal - S.roll) * k;
    if (!fin(S.y + S.pitch + S.roll)) { S.y = yGoal; S.pitch = 0; S.roll = 0; }
    pos.y = S.y;
    root.position.copy(pos);
    root.rotation.set(S.pitch, S.yaw, S.roll);
    if (S.hopT > 0) {
      S.hopU = Math.min(1, S.hopU + dtc / H.hop.T);
      root.position.y += hopY241(S.hopU, S.hopH);
      root.rotation.x += hopPitch241(S.hopU, S.hopH);
      S.hopT -= dtc;
      if (S.hopT <= 0 && S.hopT0 < H.hop.T + H.hop.more && overLow(pos.x, pos.z)) { S.hopT = 0.05; S.hopT0 += 0.05; }
      if (S.hopT <= 0) { S.hopT = 0; S.hopU = 0; }
    }
    if (air) {
      root.position.y += arcY247(uAir, S.jH);
      root.rotation.x += arcPitch247(uAir, S.jP);
      S.jT -= dtc;
      if (S.jT <= 0 && S.jMore < JP.more && overJ(pos.x, pos.z)) { S.jT = 0.04; S.jMore += 0.04; }
      if (S.jT <= 0) jumpLand();
    }
    if (S.landT > 0) {
      S.landT -= dtc;
      if (S.landT <= 0 && sfx.hoof238) { const kind = hoofKind(); at().hoof238(0.9, kind, 0, 2); at().hoof238(0.9, kind, 0, 3); }
    }
    const cdx = d.camera.position.x - pos.x, cdz = d.camera.position.z - pos.z;
    S.animOn = cdx * cdx + cdz * cdz < M.animR * M.animR;
    if (S.animOn) {
      clipW238(S.speed, W);
      act.idle.setEffectiveWeight(W.idle);
      act.walk.setEffectiveWeight(W.walk); act.walk.timeScale = W.rWalk;
      if (act.canter) { act.canter.setEffectiveWeight(W.canter); act.canter.timeScale = W.rCanter; }
      if (act.sprint) { act.sprint.setEffectiveWeight(W.sprint); act.sprint.timeScale = W.rSprint; }
      mixer.update(air && S.jKind === 2 ? dtc * JP.hang : dtc);
    }
    root.updateMatrixWorld(true);
    hooves();
    if (S.riding) seat(dtc);
    if (S.speed < 0.3) {
      S.snortT -= dtc;
      if (S.snortT <= 0) { S.snortT = M.sound.snort[0] + Math.random() * (M.sound.snort[1] - M.sound.snort[0]); snort(); }
    }
    const wg = S.riding ? 1 : 0;
    S.w += (wg - S.w) * (1 - Math.exp(-M.cam.rate * dtc));
    if (!fin(S.w)) S.w = wg;
  }
  function after() {
    if (!hunter) return;
    trailAdd238(trail, hunter.pos.x, hunter.pos.z);
    if (S.riding) return;
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
    const ax = pos.x - fx * M.back, az = pos.z - fz * M.back, ex = fx * (M.front + M.back), ez = fz * (M.front + M.back);
    const t = clamp(((hunter.pos.x - ax) * ex + (hunter.pos.z - az) * ez) / (ex * ex + ez * ez), 0, 1);
    const cx = ax + ex * t, cz = az + ez * t, dx = hunter.pos.x - cx, dz = hunter.pos.z - cz, dd = Math.hypot(dx, dz), min = M.bodyR + 0.38;
    if (dd < min && dd > 1e-4) { hunter.pos.x = cx + (dx / dd) * min; hunter.pos.z = cz + (dz / dd) * min; }
  }
  function camAdd() { return camAdd238(S.w, S.riding ? S.speed : 0, cAdd); }
  function camFollow(cam, dt) {
    if (!S.riding || !cam || !(dt > 0)) return;
    if (!(cam.turnIdle > M.cam.idle) || S.speed < M.cam.followFrom || cam.lock) return;
    const goal = S.yaw + Math.PI, dlt = wrap(goal - cam.yaw);
    const rate = M.cam.follow * clamp((S.speed - M.cam.followFrom) / (M.speed.gallop - M.cam.followFrom), 0.2, 1);
    cam.yaw += clamp(dlt, -rate * dt, rate * dt) * Math.min(1, Math.abs(dlt) / 0.3 + 0.2);
    if (!fin(cam.yaw)) cam.yaw = goal;
  }
  function prompt() {
    if (!S.riding && !canMount() && after256()) {
      if (S.state === 'bolt') return FIX256.after.bolt[0] + '　落ち着くまで待つ';
      return FIX256.after.prompt;
    }
    if (!S.riding) return '<kbd>F</kbd> 馬に乗る';
    if (!MOVE239.on) return '<kbd>F</kbd> 馬を降りる　<kbd>Shift</kbd> 駆け足';
    return '<kbd>F</kbd> 馬を降りる　<kbd>Shift</kbd> 駆け足　<kbd>C</kbd> ' + (S.walk ? '速歩に戻す（いま常歩）' : '常歩でゆっくり歩く');
  }
  function toggleWalk() {
    if (!MOVE239.on || !S.riding) return false;
    S.walk = !S.walk; MOVE239.n.walkToggles++;
    if (d.toast) d.toast(S.walk ? '常歩（ゆっくり歩く）' : '速歩', S.walk ? 'もう一度 C で速歩　Shift で駆け足' : 'C で常歩　Shift で駆け足');
    return true;
  }
  function fair() {
    if (!MOVE239.on) return;
    const F = hunter.f239 || (hunter.f239 = fairState239());
    if (F.ask) {
      const kind = F.ask;
      F.ask = false;
      if (kind === 2) whinny(0.8);
      else {
        S.shies++; whinny(1.15); S.refuseT = M.refuse.t;
        if (d.toast) d.toast(MOVE239.fair.title, MOVE239.fair.sub);
        log('move239 a blow at the rider spared at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
      }
    }
    const nm = d.danger ? d.danger() : null;
    if (nm) {
      if (!(F.warn > 0)) { whinny(0.9); if (d.toast) d.toast(nm + 'に気づかれた', '駆け抜けるか、降りて戦う'); log('move239 warned: ' + nm); if (J7.on) J7.n.shies++; }
      fairWarn239(F);
    }
  }
  function shy256(dt) {
    if (!FIX256.on || !hunter) return;
    const at = d.attacking ? d.attacking() === 1 : false, bp = at && d.boar256 ? d.boar256() : null;
    const front = !!bp && (shyCone256(pos.x, pos.z, S.yaw, bp.x, bp.z) || (S.speed < FIX256.shy.slow && Math.hypot(bp.x - pos.x, bp.z - pos.z) < FIX256.shy.near));
    if (shyStep256(Y6, dt, at, front)) {
      Y6.side = shySide256(pos.x, pos.z, S.yaw, bp.x, bp.z);
      S.shies++; whinny(1.1); S.refuseT = Math.max(S.refuseT || 0, 0.3);
      if (d.toast) d.toast(FIX256.shy.text[0], FIX256.shy.text[1], 1800);
      log('fix256 the horse shied from the boar at ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
    }
    if (Y6.turn > 0) { S.yaw = wrap(S.yaw + Y6.side * (FIX256.shy.turn / 0.3) * dt); if (!fin(S.yaw)) S.yaw = 0; }
    hunter.shy256 = Y6.on ? Y6.t : 0;
  }
  function after256() {
    if (!FIX256.on || S.riding || !hunter || (hunter.state !== 'move' && hunter.state !== 'down' && hunter.state !== 'hurt')) return false;
    if (!(S.t - A6.thrownAt < FIX256.after.t)) return false;
    if (S.state !== 'bolt' && S.state !== 'wait') return false;
    return Math.hypot(hunter.pos.x - pos.x, hunter.pos.z - pos.z) < FIX256.after.near;
  }
  function afterF256() {
    const T = FIX256.after;
    if (S.state === 'bolt') { FIX256.n.afterBolt++; whinny(0.7); if (d.toast) d.toast(T.bolt[0], T.bolt[1]); return true; }
    if (d.attacking && d.attacking()) { if (d.toast) d.toast(FIX252.thrown.fight[0], FIX252.thrown.fight[1]); whinny(0.5); return true; }
    FIX256.n.afterCome++;
    if (!whistleNow()) return false;
    if (d.toast) d.toast(T.come[0], T.come[1]);
    log('fix256 F after the throw: the horse called back from ' + pos.x.toFixed(1) + ', ' + pos.z.toFixed(1));
    return true;
  }
  function save() { return MOVE239.on ? cleanHorse239({ x: pos.x, z: pos.z, yaw: S.yaw }) : null; }
  const spotEnv = {
    inBounds: (x, z) => (d.inBounds ? d.inBounds(x, z) : true),
    water: waterAt, ground,
    free: (x, z) => { spotP.set(x, 0, z); resolveCircle(spotP, M.r, colliders, true); return Math.hypot(spotP.x - x, spotP.z - z) < 0.3; },
  };
  function load(saved) {
    if (S.riding) return false;
    let s = horseSpot239(saved, spotEnv);
    if (!s && FIX252.on && MOVE239.last.horse === 'arena') s = outside252(saved);
    if (s) { place(s.x, s.z, s.yaw); log('move239 horse at its saved place ' + s.x + ', ' + s.z); return true; }
    place(M.home.x, M.home.z, M.home.yaw); S.state = 'tied';
    return false;
  }
  function outside252(saved) {
    const c = cleanHorse239(saved);
    if (!c) return null;
    for (const a of MOVE239.horse.arenas) {
      if (!(Math.hypot(c.x - a[0], c.z - a[1]) < a[2])) continue;
      const a0 = Math.atan2(c.x - a[0], c.z - a[1]);
      for (const da of FIX252.thrown.yaws) {
        const t = horseSpot239({ x: a[0] + Math.sin(a0 + da) * (a[2] + 1.5), z: a[1] + Math.cos(a0 + da) * (a[2] + 1.5), yaw: c.yaw }, spotEnv);
        if (t) { FIX252.n.saddleSave++; return t; }
      }
    }
    return null;
  }
  function interact() {
    if (S.riding) return dismount('F');
    if (!canMount() && after256()) return afterF256();
    return canMount() ? mount() : false;
  }
  function log(s) { if (d.log) d.log(s); }
  function place(x, z, yaw) {
    if (S.riding) dismount('F');
    pos.set(x, ground(x, z), z); last.copy(pos); S.y = pos.y;
    if (fin(yaw)) S.yaw = yaw;
    S.speed = 0; S.state = 'wait'; S.hold = false; S.jT = 0; S.jKind = 0;
    root.position.copy(pos); root.rotation.set(0, S.yaw, 0); root.updateMatrixWorld(true);
  }
  place(M.home.x, M.home.z, M.home.yaw);
  S.state = 'tied';
  function info() {
    readout.riding = S.riding; readout.gait = gait238(S.speed); readout.speed = +S.speed.toFixed(2);
    readout.pos.x = +pos.x.toFixed(2); readout.pos.y = +pos.y.toFixed(2); readout.pos.z = +pos.z.toFixed(2);
    readout.state = S.state;
    return readout;
  }
  const api = {
    root, step, after, interact, whistle, prompt, camAdd, camFollow, place, info, dismount, toggleWalk, save, load,
    get walk() { return S.walk; },
    get riding() { return S.riding; },
    get gait() { return gait238(S.speed); },
    get speed() { return +S.speed.toFixed(2); },
    get pos() { return info().pos; },
    get state() { return S.state; },
    near: () => canMount() || after256(),
    get recallOnly() { return after256() && !canMount(); },
    stats: () => ({ yaw: +S.yaw.toFixed(3), err: +(S.err || 0).toFixed(3), w: +S.w.toFixed(3), phase: S.phase, ti: S.ti, trail: trail.n, road: trail.road,
      roadLen: S.road ? S.road.length : 0, ri: S.ri, mounts: S.mounts, dismounts: S.dismounts, thrown: S.thrown, whistles: S.whistles,
      arrivals: S.arrivals, refusals: S.refusals, hoofs: S.hoofs, splash: S.splash, callT: +S.callT.toFixed(2), tries: S.tries, anim: S.animOn }),
    force: (st) => { S.state = st; if (st === 'come') { S.callT = 0; if (H.on && N241) navReset(false); else planCall(); } },
    S, M,
    whistleNow, sendHome, nav241: N241, plan241: P241,
    x252: X2,
  };
  if (typeof window !== 'undefined') window.__mount238 = api;
  if (typeof window !== 'undefined') {
    window.__horse241 = {
      H, N: N241, P: P241, AV, cols: colliders,
      read: () => readout241(N241, { state: S.state, busy: P241.busy, has: P241.has, at: F241.i, tries: P241.tries, hopT: +S.hopT.toFixed(2) }),
      get plan() { return N241 ? N241.pathN : 0; }, get replans() { return H.n.replans; }, get gaveUp() { return H.n.gaveUp; }, get slides() { return H.n.slides; },
    };
    if (!H.on && typeof document !== 'undefined') for (const el of document.querySelectorAll('.horse241')) el.remove();
    window.__horse247 = {
      H: J7, SC,
      read: () => readout247({ air: S.jT > 0, jT: +S.jT.toFixed(2), jH: +S.jH.toFixed(2), stop: callStop, reach: M.mountR }),
      get jumps() { return J7.n.jumps; }, get steps() { return J7.n.steps; }, get shies() { return J7.n.shies; }, get deepStops() { return J7.n.deepStops; },
      get arrivals() { return J7.n.arrivals; },
    };
  }
  return api;
}
