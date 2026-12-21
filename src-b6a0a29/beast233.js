import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { part345 } from './set345.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { valleyReachNear, valleyDepth, ROUTE as VROUTE, polyDist } from './valley-data.js';
import { SOURCE } from './craft.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223, signTick225, signHeld225 } from './boss223.js';
import { QAFIX235 } from './qafix235.js';
import {
  BEAST233, STAG233, STAG_RIG233, STAG_IDS, BEAST233_BLADE, BEAST233_PAGES, BEAST233_SOURCE, ROUTE233, STRIP233,
  stagWeights233, routePoint233, routeNear233, routeSeg233, fleeTarget233, inArc233, chargeHit233, treeAhead233, deerCross233,
  rollStagDrops233, beast233State, grove233,
} from './beast233-data.js';
import { createWild233 } from './beast233-wild.js';
import { fx233Hit } from './fx233.js';
import { FX234, float234, stagFlags234 } from './fx234.js';
import { LOOK235, flashPrep235, flashSet235, rearLegs235 } from './look235.js';
import { atHome299 } from './home299.js';
if (BEAST233.on) Object.assign(SOURCE, BEAST233_SOURCE);
export const HOOK233 = { q: null };
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export async function loadGlb233(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) {
    console.info('[beast233] ' + url + ' not used: ' + (e && e.message));
    return null;
  }
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function ringTex() {
  return canvasTex(256, 256, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    rg.addColorStop(0, 'rgba(18,12,6,0.7)'); rg.addColorStop(0.6, 'rgba(18,12,6,0.42)'); rg.addColorStop(0.86, 'rgba(18,12,6,0.3)');
    rg.addColorStop(0.9, 'rgba(12,6,2,0.95)'); rg.addColorStop(0.95, 'rgba(12,6,2,0.9)'); rg.addColorStop(1, 'rgba(12,6,2,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
}
function laneTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(16,10,4,0)'); gr.addColorStop(0.18, 'rgba(16,10,4,0.75)'); gr.addColorStop(0.5, 'rgba(16,10,4,0.55)'); gr.addColorStop(0.82, 'rgba(16,10,4,0.75)'); gr.addColorStop(1, 'rgba(16,10,4,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let sd = 2331; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, rr = 2 + r() * 6; g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse(x, y, rr * 0.6, rr * 1.6, 0, 0, 6.3); g.fill(); }
  });
}
export async function createBeast233(d) {
  const T = STAG233;
  if (!BEAST233.on) return null;
  const gl = await loadGlb233('assets/models/' + BEAST233.file + '.glb');
  const srcMesh = gl ? gl.scene.getObjectByName('Stag233Body') : null;
  if (!srcMesh || !srcMesh.isMesh || !srcMesh.geometry || !srcMesh.geometry.attributes.position) { console.info('[beast233] no model: no stag'); return null; }
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const R = STAG_RIG233;
  const BODY_H = R.body[1], HIND_Z = R.hindLo[2];
  const ground = (x, z) => fin(heightAt(x, z), -3.4);
  const walkOk = (x, z) => (HOOK233.q && HOOK233.q.free() ? true : z > STRIP233.z0 - 8 && z < STRIP233.z1 + 8) && valleyReachNear(x, z, 0) && !(valleyDepth(x, z) > 0.32);
  const geo = srcMesh.geometry.clone();
  srcMesh.updateMatrixWorld(true);
  geo.applyMatrix4(srcMesh.matrixWorld);
  const pos = geo.attributes.position, nv = pos.count;
  const si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), wo = [0, 1, 0, 0, 0, 0];
  for (let i = 0; i < nv; i++) {
    stagWeights233(pos.getX(i), pos.getY(i), pos.getZ(i), wo);
    si[i * 4] = wo[0]; sw[i * 4] = wo[1]; si[i * 4 + 1] = wo[2]; sw[i * 4 + 1] = wo[3]; si[i * 4 + 2] = wo[4]; sw[i * 4 + 2] = wo[5];
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.computeBoundingSphere();
  const mat = (Array.isArray(srcMesh.material) ? srcMesh.material[0] : srcMesh.material).clone();
  mat.name = 'Stag233 Hide';
  for (const k of ['map', 'normalMap']) if (mat[k]) mat[k].anisotropy = 8;
  if ('metalness' in mat) { mat.metalness = 0; mat.roughness = 0.8; }
  if (mat.emissive) mat.emissive.setRGB(0, 0, 0);
  flashPrep235(mat);
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const mkBone = (name, at, parentAt) => { const b = new THREE.Bone(); b.name = 'S233_' + name; b.position.copy(V(at)).sub(parentAt ? V(parentAt) : new THREE.Vector3()); return b; };
  const mirror = (a) => [-a[0], a[1], a[2]];
  const bBody = mkBone('Body', R.body, null), bNeck = mkBone('Neck', R.neck, R.body), bHead = mkBone('Head', R.head, R.neck), bTail = mkBone('Tail', R.tail, R.body);
  const bFLu = mkBone('FrontLU', R.frontUp, R.body), bFLl = mkBone('FrontLL', R.frontLo, R.frontUp);
  const bFRu = mkBone('FrontRU', mirror(R.frontUp), R.body), bFRl = mkBone('FrontRL', mirror(R.frontLo), mirror(R.frontUp));
  const bHLu = mkBone('HindLU', R.hindUp, R.body), bHLl = mkBone('HindLL', R.hindLo, R.hindUp);
  const bHRu = mkBone('HindRU', mirror(R.hindUp), R.body), bHRl = mkBone('HindRL', mirror(R.hindLo), mirror(R.hindUp));
  bNeck.add(bHead); bFLu.add(bFLl); bFRu.add(bFRl); bHLu.add(bHLl); bHRu.add(bHRl);
  bBody.add(bNeck, bTail, bFLu, bFRu, bHLu, bHRu);
  const bones = [bBody, bNeck, bHead, bTail, bFLu, bFLl, bFRu, bFRl, bHLu, bHLl, bHRu, bHRl];
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.name = 'Stag233 Body';
  mesh.add(bBody);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const root = new THREE.Group(); root.name = 'Stag233';
  const rear = new THREE.Group(); rear.position.z = HIND_Z;
  const rearIn = new THREE.Group(); rearIn.position.z = -HIND_Z;
  const tilt = new THREE.Group(); tilt.position.y = BODY_H;
  const squash = new THREE.Group(); squash.position.y = -BODY_H;
  squash.add(mesh); tilt.add(squash); rearIn.add(tilt); rear.add(rearIn); root.add(rear);
  d.scene.add(root);
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ map: ringTex(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  ringMat.name = 'Stag233 Ring';
  const ring = new THREE.Mesh(plane, ringMat); ring.name = 'Stag233 Ring'; ring.renderOrder = 2; ring.frustumCulled = false; ring.visible = false;
  d.scene.add(ring);
  const LANE_N = 16;
  const laneGeo = new THREE.BufferGeometry();
  const lanePos = new Float32Array((LANE_N + 1) * 2 * 3), laneUv = new Float32Array((LANE_N + 1) * 2 * 2), laneIx = [];
  for (let i = 0; i <= LANE_N; i++) {
    laneUv[i * 4] = 0; laneUv[i * 4 + 1] = i / LANE_N; laneUv[i * 4 + 2] = 1; laneUv[i * 4 + 3] = i / LANE_N;
    if (i < LANE_N) { const a = i * 2; laneIx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  laneGeo.setAttribute('position', new THREE.BufferAttribute(lanePos, 3));
  laneGeo.setAttribute('uv', new THREE.BufferAttribute(laneUv, 2));
  laneGeo.setIndex(laneIx);
  const laneMat = new THREE.MeshBasicMaterial({ map: laneTex(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  laneMat.name = 'Stag233 Lane';
  const lane = new THREE.Mesh(laneGeo, laneMat); lane.name = 'Stag233 Lane'; lane.renderOrder = 2; lane.frustumCulled = false; lane.visible = false;
  d.scene.add(lane);
  function laneDraw(x, z, dx, dz, len, w) {
    const nx = -dz * w * 0.5, nz = dx * w * 0.5;
    for (let i = 0; i <= LANE_N; i++) {
      const u = len * i / LANE_N, cx = x + dx * u, cz = z + dz * u;
      const ax = cx + nx, az = cz + nz, bx = cx - nx, bz = cz - nz;
      const k = i * 6;
      lanePos[k] = ax; lanePos[k + 1] = ground(ax, az) + 0.07; lanePos[k + 2] = az;
      lanePos[k + 3] = bx; lanePos[k + 4] = ground(bx, bz) + 0.07; lanePos[k + 5] = bz;
    }
    laneGeo.attributes.position.needsUpdate = true;
    laneGeo.computeBoundingSphere();
  }
  const grove = new THREE.Group(); grove.name = 'Grove233';
  const groveSpots = [];
  {
    const tpl = { Broadleaf: null, Birch: null }, mInv = new THREE.Matrix4();
    d.scene.traverse((c) => {
      if (!c.isLOD || !c.levels.length) return;
      const L0 = c.levels[0].object, nm = (L0 && L0.name) || '';
      if (!(nm in tpl) || tpl[nm]) return;
      c.updateWorldMatrix(true, true); mInv.copy(c.matrixWorld).invert();
      const parts = [];
      L0.traverse((p) => { if (p.isMesh && !p.isInstancedMesh && !Array.isArray(p.material)) parts.push([p, new THREE.Matrix4().multiplyMatrices(mInv, p.matrixWorld)]); });
      if (parts.length && parts.every((q) => q[1].elements.every(Number.isFinite))) tpl[nm] = parts;
    });
    const kinds = [tpl.Broadleaf || tpl.Birch, tpl.Birch || tpl.Broadleaf];
    const cols = d.colliders || [];
    const clear = (x, z) => polyDist(VROUTE.ford, x, z) > 3.5 && walkOk(x, z) && walkOk(x + 1.5, z) && walkOk(x - 1.5, z) && walkOk(x, z + 1.5) && walkOk(x, z - 1.5)
      && !cols.some((c) => !c.low && Math.hypot(c.x - x, c.z - z) < c.r + 2.2);
    if (kinds[0]) {
      const rM = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pv = new THREE.Vector3(), sv = new THREE.Vector3();
      let seed = 233; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      for (const [x, z, sc, k, yaw] of grove233(clear, rand)) {
        const parts = kinds[k];
        const y = Math.min(ground(x, z), ground(x + 0.5, z), ground(x - 0.5, z), ground(x, z + 0.5), ground(x, z - 0.5)) - 0.08;
        rM.compose(pv.set(x, y, z), q.setFromAxisAngle(up, yaw), sv.set(sc, sc, sc));
        for (const [src, mm] of parts) {
          const ms = new THREE.Mesh(src.geometry, src.material);
          ms.matrixAutoUpdate = false; ms.matrix.copy(mm).premultiply(rM);
          if (!ms.matrix.elements.every(Number.isFinite)) continue;
          ms.name = 'Grove233 ' + (src.name || 'part'); ms.castShadow = src.castShadow; ms.receiveShadow = src.receiveShadow; ms.renderOrder = src.renderOrder;
          ms.customDepthMaterial = src.customDepthMaterial; ms.customDistanceMaterial = src.customDistanceMaterial;
          ms.onBeforeRender = src.onBeforeRender; ms.userData = { ...src.userData };
          grove.add(ms);
        }
        const col = { x, z, r: 0.4 * sc, tree233: true };
        cols.push(col); groveSpots.push(col);
      }
      grove.updateMatrixWorld(true);
      d.scene.add(grove);
    }
  }
  const near = [];
  for (const c of d.colliders || []) if (!c.low && c.x > -26 && c.x < 14 && c.z > STRIP233.z0 - 14 && c.z < STRIP233.z1 + 14) near.push(c);
  const trunks = near.filter((c) => !c.rock && !c.npc && !c.q231 && c.r <= 1.2), rocks = near.filter((c) => c.rock);
  const S = {
    state: 'walk', t: 0, x: ROUTE233[0][0], y: 0, z: ROUTE233[0][1], facing: 0, hp: T.hp, maxHp: T.hp, alive: true, engaged: false, rage: false, keep: 0, kills: 0,
    stagger: 0, sinceStag: 9, flash: 0, jolt: 0, think: 0.8, hit: false, locked: false, last: '', bellowCd: 6, s: 0, wait: 0, side: 1,
    dist: 99, ang: 0, hx: 0, hz: 0, hy: 0, hv: 0, hlx: NaN, hlz: NaN, hold: false, flights: 0, seenAt: -99, stillT: 0, stamped: false,
    tx: 0, tz: 0, cdx: 0, cdz: 1, run: 0, tree: -1, tines: 0, tineNow: false, phase: 0, spd: 0, deadT: 0, dropped: false, clock: 0, head: false,
    outing: 0, why: '', present: false, called: 0, sweepF: 0, away: 0, tick: 0, seg: 0, closeN: 0, wantCharge: false,
  };
  const ev = [];
  const emit = (type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), rp = { x: 0, z: 0, dx: 0, dz: 1 }, ft = { x: 0, z: 0, room: 0 }, cr = { ax: 0, az: 0, bx: 0, bz: 0 };
  const sfxAt = (x = S.x, z = S.z) => sfx.at(x, z);
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) particles?.burst(type, tmp3.set(x, y, z), n, o); };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; };
  const tellK = () => (S.rage ? T.rage.tell : 1) * (HOOK233.q ? HOOK233.q.slow('tell') : 1);
  const recK = () => (S.rage ? T.rage.rec : 1) * (HOOK233.q ? HOOK233.q.slow('rec') : 1);
  const dmgK = () => (S.rage ? T.rage.dmg : 1);
  const spdK = () => (S.rage ? T.rage.speed : 1);
  const TELLS = new Set(['sweepTell', 'rearTell', 'chargeTell', 'bellowTell']);
  const OPEN = new Set(['sweepRec', 'stompRec', 'stuck', 'skid', 'flinch', 'bellow']);
  const CALM = new Set(['walk', 'graze', 'alert', 'wary', 'flee', 'goRoute']);
  const PAGE = BEAST233_PAGES[0], TELL_IDS = new Set(PAGE.tells.map((x) => x[0]));
  const tellIdOf = (s) => (TELL_IDS.has(s) ? s : PAGE.alias[s] || '');
  const state233 = () => { if (!G.beast233 || typeof G.beast233 !== 'object') G.beast233 = beast233State(G.beast233); return G.beast233; };
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    if (h.state === 'dead') return false;
    dmg = Math.max(1, Math.round(dmg * dmgK()));
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) { emit('dodged', { kind }); return false; }
    emit('hitPlayer', { dmg, heavy, kind });
    return true;
  }
  const turnTo = (tx, tz, dt, rate = T.turnRate) => {
    const err = wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing), dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    return Math.abs(err);
  };
  function stepOn(speed, dt) {
    const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
    let nx = S.x + fx * speed * dt, nz = S.z + fz * speed * dt;
    if (!walkOk(nx + fx * 1.2, nz + fz * 1.2)) { S.spd = 0; return false; }
    for (const c of near) {
      const dx = nx - c.x, dz = nz - c.z, dd = Math.hypot(dx, dz), m = c.r + 0.85;
      if (dd < m && dd > 1e-4) { nx = c.x + dx / dd * m; nz = c.z + dz / dd * m; }
    }
    if (!Number.isFinite(nx + nz)) { S.spd = 0; return false; }
    S.x = nx; S.z = nz; S.spd = speed;
    return true;
  }
  function sense(h, dt) {
    const px = h.pos.x, pz = h.pos.z;
    if (!Number.isFinite(px + pz)) return;
    if (Number.isFinite(S.hlx) && dt > 0) { const v = Math.hypot(px - S.hlx, pz - S.hlz) / dt; S.hv += ((Number.isFinite(v) ? Math.min(v, 20) : 0) - S.hv) * Math.min(1, dt * 6); }
    S.hlx = px; S.hlz = pz;
    S.hx = px; S.hz = pz; S.hy = h.pos.y;
    S.dist = Math.hypot(px - S.x, pz - S.z);
    S.ang = wrap(Math.atan2(px - S.x, pz - S.z) - S.facing);
  }
  const P = { neckP: 0, neckY: 0, headP: 0, headR: 0, lean: 0, roll: 0, rear: 0, crouch: 0, tailP: 0, gait: 0, fl: 0, flk: 0, fr: 0, frk: 0, hl: 0, hlk: 0, hr: 0, hrk: 0, dead: 0, fsp: 0 };
  const PT = { ...P };
  const KEYS = Object.keys(P);
  const LEG235 = [0, 0];
  const GAITS = {
    walk: { off: [0, 0.25, 0.5, 0.75], up: 0.3, fold: 0.55, stride: 1.6, bob: 0.03, pitch: 0.01 },
    trot: { off: [0.5, 0, 0, 0.5], up: 0.45, fold: 0.75, stride: 2.6, bob: 0.06, pitch: 0.02 },
    gallop: { off: [0, 0.45, 0.1, 0.55], up: 0.72, fold: 0.95, stride: 5.2, bob: 0.16, pitch: 0.07 },
  };
  let gaitNow = GAITS.walk;
  function targets() {
    for (const k of KEYS) PT[k] = 0;
    const st = S.state, t = S.t, Tg = PT;
    const look = clamp(S.ang, -0.8, 0.8);
    Tg.gait = S.spd > 0.15 ? 1 : 0;
    switch (st) {
      case 'walk': case 'goRoute': Tg.neckP = 0.08; break;
      case 'graze': Tg.neckP = 1.0 + 0.06 * Math.sin(S.clock * 1.3); Tg.headP = 0.55 + 0.08 * Math.max(0, Math.sin(S.clock * 7)); Tg.lean = 0.08; Tg.fl = -0.1; Tg.fr = -0.08; break;
      case 'alert': case 'wary':
        Tg.neckP = -0.25; Tg.headP = -0.1; Tg.neckY = look; Tg.tailP = 0.7;
        if (S.stamped && t < 0.6) { const u = Math.sin(clamp(t / 0.6, 0, 1) * Math.PI); Tg.fl = -0.5 * u; Tg.flk = 0.9 * u; }
        break;
      case 'flee': Tg.neckP = -0.12; Tg.tailP = 0.8; break;
      case 'roar': Tg.neckP = -0.35 + 0.3 * Math.sin(t * 9) * (1 - ss(0.6, 1.1, t)); Tg.headP = -0.25; Tg.tailP = 0.5; Tg.neckY = look * 0.5; break;
      case 'idle': Tg.neckP = 0.25; Tg.headP = 0.05; Tg.neckY = look * 0.6; break;
      case 'turn': Tg.neckP = 0.25; Tg.neckY = look; break;
      case 'approach': Tg.neckP = 0.35; Tg.headP = -0.05; Tg.neckY = look * 0.4; break;
      case 'backoff': Tg.neckP = 0.05; Tg.neckY = look * 0.5; Tg.tailP = 0.4; break;
      case 'sweepTell': { const u = ss(0, 0.4, t); Tg.neckP = 0.6 * u; Tg.neckY = S.side * 0.7 * u; Tg.headR = S.side * 0.35 * u; Tg.headP = -0.1 * u; Tg.lean = 0.05 * u; Tg.crouch = 0.06 * u; Tg.hl = 0.12 * u; Tg.hr = 0.12 * u; break; }
      case 'sweep': { const u = ss(0, 1, clamp(t / T.sweep.dur, 0, 1)); Tg.neckP = 0.62; Tg.neckY = lerp(S.side * 0.7, -S.side * 0.8, u); Tg.headR = lerp(S.side * 0.35, -S.side * 0.3, u); Tg.headP = -0.12; Tg.lean = 0.08; Tg.fl = -0.15; Tg.fr = -0.15; break; }
      case 'sweepRec': Tg.neckP = 0.45; Tg.neckY = -S.side * 0.55; Tg.headR = -S.side * 0.15; Tg.lean = 0.05; break;
      case 'rearTell': {
        const u = ss(0, 0.55 * T.stomp.tell * tellK(), t), wob = 0.04 * Math.sin(t * 13) * u;
        if (FX234.on) {
          const R4 = FX234.rear, tl = T.stomp.tell * tellK(), u2 = ss(0.4 * tl, 0.7 * tl, t) * u;
          const sL = Math.sin(t * TAU * R4.strikeHz) * u2;
          Tg.rear = R4.rear * u + wob; Tg.fsp = R4.splay * u;
          Tg.fl = (R4.fl - R4.strike * sL) * u; Tg.flk = Math.max(0, R4.flk - 0.9 * R4.strike * sL) * u;
          Tg.fr = (R4.fr + R4.strike * sL) * u; Tg.frk = Math.max(0, R4.frk + 0.9 * R4.strike * sL) * u;
          const HL = rearLegs235(u, R4.hl, R4.hlk, LEG235);
          Tg.hl = HL[0]; Tg.hr = HL[0]; Tg.hlk = HL[1]; Tg.hrk = HL[1]; Tg.neckP = R4.neckP * u; Tg.headP = R4.headP * u; Tg.tailP = 0.45 * u;
          break;
        }
        Tg.rear = -0.78 * u + wob; Tg.fl = -1.05 * u; Tg.flk = 1.45 * u; Tg.fr = -0.95 * u; Tg.frk = 1.35 * u;
        Tg.hl = -0.25 * u; Tg.hr = -0.25 * u; Tg.hlk = -0.3 * u; Tg.hrk = -0.3 * u; Tg.neckP = -0.3 * u; Tg.headP = -0.15 * u; Tg.tailP = 0.4 * u;
        break;
      }
      case 'stomp': {
        const u = ss(0, 1, clamp(t / T.stomp.drop, 0, 1));
        if (FX234.on) {
          const R4 = FX234.rear;
          Tg.rear = lerp(R4.rear, 0.05, u); Tg.fsp = R4.splay * (1 - u); Tg.fl = lerp(R4.fl, -0.35, u); Tg.fr = lerp(R4.fr, -0.3, u); Tg.flk = lerp(R4.flk, 0, u); Tg.frk = lerp(R4.frk, 0, u);
          Tg.neckP = lerp(R4.neckP, 0.6, u); Tg.headP = R4.headP * (1 - u); Tg.hl = R4.hl * (1 - u); Tg.hr = R4.hl * (1 - u);
          if (LOOK235.on) { const HL = rearLegs235(1 - u, R4.hl, R4.hlk, LEG235); Tg.hl = HL[0]; Tg.hr = HL[0]; Tg.hlk = HL[1]; Tg.hrk = HL[1]; }
          break;
        }
        Tg.rear = lerp(-0.78, 0.05, u); Tg.fl = lerp(-1.05, -0.35, u); Tg.fr = lerp(-0.95, -0.3, u); Tg.flk = lerp(1.45, 0, u); Tg.frk = lerp(1.35, 0, u); Tg.neckP = lerp(-0.3, 0.6, u); break; }
      case 'stompRec': Tg.rear = 0.05; Tg.neckP = 0.75; Tg.headP = 0.2; Tg.fl = -0.32; Tg.fr = -0.3; Tg.crouch = 0.1; Tg.lean = 0.1; Tg.hl = 0.1; Tg.hr = 0.1; break;
      case 'chargeTell': {
        const u = ss(0, 0.35, t), paw = Math.max(0, Math.sin(t * TAU * 1.5)) * (t < T.charge.tell * tellK() - 0.25 ? 1 : 0);
        Tg.neckP = 0.78 * u; Tg.headP = -0.38 * u; Tg.lean = 0.1 * u - 0.04 * paw; Tg.crouch = 0.08 * u; Tg.fl = -0.6 * paw; Tg.flk = 0.9 * paw; Tg.hl = 0.12 * u; Tg.hr = 0.12 * u; Tg.tailP = 0.5 * u;
        break;
      }
      case 'charge': Tg.neckP = 0.72; Tg.headP = -0.34; Tg.lean = 0.06; Tg.tailP = 0.5; break;
      case 'stuck': {
        const k = Math.sin(t * 9), k2 = Math.sin(t * 6.3);
        Tg.neckP = 0.92; Tg.headP = -0.22; Tg.headR = 0.25 * k; Tg.neckY = 0.18 * k2; Tg.lean = 0.14 - 0.05 * Math.abs(k); Tg.crouch = 0.12;
        Tg.hl = 0.4; Tg.hr = 0.38; Tg.fl = -0.35; Tg.fr = -0.32; Tg.tailP = 0.6;
        break;
      }
      case 'skid': { const u = ss(0, 0.35, t); Tg.lean = -0.12 * (1 - u); Tg.fl = -0.6 * (1 - u * 0.6); Tg.fr = -0.55 * (1 - u * 0.6); Tg.hl = -0.35 * (1 - u); Tg.hr = -0.35 * (1 - u); Tg.neckP = 0.2; Tg.crouch = 0.1 * (1 - u); Tg.neckY = look * u; break; }
      case 'bellowTell': { const u = ss(0, 0.5, t); Tg.neckP = -0.75 * u; Tg.headP = -0.6 * u; Tg.lean = -0.05 * u; Tg.tailP = 0.3 * u; break; }
      case 'bellow': Tg.neckP = -0.8; Tg.headP = -0.65 + 0.04 * Math.sin(t * 31); Tg.lean = -0.06; Tg.tailP = 0.4; break;
      case 'flinch': Tg.neckP = -0.35; Tg.headR = 0.3 * Math.sin(t * 11); Tg.lean = -0.08; Tg.crouch = 0.06; break;
      case 'dead': Tg.dead = 1; Tg.neckP = 0.35; Tg.neckY = 0.45; Tg.headP = 0.2; Tg.fl = -0.35; Tg.fr = -0.2; Tg.hl = 0.35; Tg.hr = 0.2; Tg.tailP = -0.2; break;
      default: if (HOOK233.q) HOOK233.q.pose(st, t, Tg, look); break;
    }
  }
  function pose(dt) {
    targets();
    const fast = S.state === 'sweep' || S.state === 'stomp' || S.state === 'charge' || S.state === 'flinch';
    const k = Math.min(1, dt * (fast ? 14 : 6));
    for (let i = 0; i < KEYS.length; i++) {
      const n = KEYS[i], v = P[n] + (PT[n] - P[n]) * k;
      P[n] = Number.isFinite(v) ? v : PT[n];
    }
    const spd = S.spd;
    gaitNow = spd > 7 ? GAITS.gallop : spd > 2.4 ? GAITS.trot : GAITS.walk;
    const Gt = gaitNow, ga = P.gait;
    if (spd > 0.05) S.phase = (S.phase + dt * spd / Gt.stride) % 1;
    else if (S.state === 'turn') S.phase = (S.phase + dt * 0.9) % 1;
    const legSw = (o) => Math.sin(TAU * (S.phase + o));
    const swing = (o) => -Gt.up * ga * legSw(o), foldF = (o) => Gt.fold * ga * Math.max(0, Math.sin(TAU * (S.phase + o) + 0.7)), foldH = (o) => -Gt.fold * 0.7 * ga * Math.max(0, Math.sin(TAU * (S.phase + o) + 0.4));
    const bob = Gt.bob * ga * (Gt === GAITS.gallop ? Math.sin(TAU * S.phase) : Math.abs(Math.cos(TAU * S.phase * 2)));
    const rock = Gt.pitch * ga * Math.sin(TAU * S.phase);
    const breathe = 0.008 * Math.sin(S.clock * 1.6);
    const jolt = S.jolt * 0.05 * Math.sin(S.clock * 47);
    const drop = 0.32 * P.crouch + 1.12 * P.dead;
    root.position.set(S.x, S.y - drop + bob, S.z);
    root.rotation.set(0, S.facing, 0);
    rear.rotation.set(fin(P.rear), 0, 0);
    tilt.rotation.set(fin(P.lean) + rock + jolt, 0, fin(P.roll) + 1.45 * P.dead);
    squash.scale.set(1, 1 + breathe, 1);
    bNeck.rotation.set(fin(P.neckP) - rock * 0.6, fin(P.neckY), 0);
    bHead.rotation.set(fin(P.headP), 0, fin(P.headR));
    bTail.rotation.set(fin(P.tailP) + 0.1 * ga * Math.sin(TAU * S.phase * 2), 0, 0);
    const O = Gt.off;
    bHLu.rotation.set(fin(P.hl) + swing(O[0]), 0, 0); bHLl.rotation.set(fin(P.hlk) + foldH(O[0]), 0, 0);
    bFLu.rotation.set(fin(P.fl) + swing(O[1]), 0, fin(P.fsp)); bFLl.rotation.set(fin(P.flk) + foldF(O[1]), 0, 0);
    bHRu.rotation.set(fin(P.hr) + swing(O[2]), 0, 0); bHRl.rotation.set(fin(P.hrk) + foldH(O[2]), 0, 0);
    bFRu.rotation.set(fin(P.fr) + swing(O[3]), 0, -fin(P.fsp)); bFRl.rotation.set(fin(P.frk) + foldF(O[3]), 0, 0);
    S.flash = Math.max(0, S.flash - dt * 7); S.jolt = Math.max(0, S.jolt - dt * 4);
    flashSet235(mat, S.flash, 0.16, 0.1, 0.05);
    root.updateMatrixWorld(true);
  }
  const SPH_DEF = [
    ['head', bHead, [0, 2.42, 1.95], 0.5], ['antler', bHead, [0, 3.1, 1.45], 0.85], ['neck', bNeck, [0, 2.05, 1.35], 0.52],
    ['body', bBody, [0, 1.75, 0.55], 0.82], ['body', bBody, [0, 1.75, -0.55], 0.82],
    ['leg', bFLl, [0.2, 0.5, 0.9], 0.3], ['leg', bFRl, [-0.2, 0.5, 0.9], 0.3], ['leg', bHLl, [0.22, 0.55, -1.05], 0.3], ['leg', bHRl, [-0.22, 0.55, -1.05], 0.3],
  ];
  const SPH = [];
  {
    mesh.updateMatrixWorld(true);
    const inv = new THREE.Matrix4();
    for (const [part, bone, p, r] of SPH_DEF) {
      inv.copy(bone.matrixWorld).invert();
      const wp = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(mesh.matrixWorld);
      SPH.push({ part, head: part === 'head', antler: part === 'antler', neck: part === 'neck', bone, l: wp.applyMatrix4(inv), r, r0: r, c: new THREE.Vector3(), i: SPH.length, on: true });
    }
  }
  const MUZZLE_L = new THREE.Vector3();
  { const inv = new THREE.Matrix4().copy(bHead.matrixWorld).invert(); MUZZLE_L.set(R.muzzle[0], R.muzzle[1], R.muzzle[2]).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv); }
  const muzzlePoint = (out) => out.copy(MUZZLE_L).applyMatrix4(bHead.matrixWorld);
  const headPoint = (out) => out.copy(SPH[0].l).applyMatrix4(bHead.matrixWorld);
  const antlerPoint = (out) => out.copy(SPH[1].l).applyMatrix4(bHead.matrixWorld);
  function updateSpheres() {
    for (const s of SPH) s.c.copy(s.l).applyMatrix4(s.bone.matrixWorld);
    return SPH;
  }
  const throatOpen = () => S.state === 'bellowTell' || S.state === 'bellow';
  function walkRound(dt) {
    routePoint233(S.s, rp);
    if (Math.hypot(rp.x - S.x, rp.z - S.z) < 2.5) S.s += T.walk * 1.6 * dt;
    const e = turnTo(rp.x, rp.z, dt, 1.4);
    if (!stepOn(e < 0.6 ? T.walk : T.walk * 0.4, dt)) { S.s += 3; S.spd = 0; }
    const seg = routeSeg233(S.s);
    if (seg !== S.seg) { S.seg = seg; if (Math.random() < T.grazeAt) { S.wait = rnd(T.graze); set('graze'); } }
  }
  function notices(h) {
    if (h.state === 'dead' || S.hold) return false;
    const run = S.hv > T.runSpeed, mov = S.hv > T.stillSpeed;
    const down = S.state === 'graze';
    const r = down ? (run ? T.see[1] : mov ? T.see[0] : 6) : (run ? T.see[3] : mov ? T.see[2] : 14);
    return S.dist < r;
  }
  function startFlee(why) {
    fleeTarget233(S.x, S.z, S.hx, S.hz, rnd(T.flee.dist), ft);
    if (!S.hold && ft.room < T.flee.cornered) { engage('cornered'); return; }
    if (!S.hold && S.flights >= T.flee.flights) { engage('pressed'); return; }
    S.tx = ft.x; S.tz = ft.z; S.flights++;
    set('flee');
    sfxAt().stagBark233?.(1.0);
    burst('dust', S.x, S.y + 0.1, S.z, 10, { speed: 3, up: 1.2, spread: 1.0 });
    emit('flee', { why, n: S.flights });
  }
  function calmTick(dt, h) {
    const hDead = h.state === 'dead';
    switch (S.state) {
      case 'walk': case 'goRoute': {
        if (S.state === 'goRoute') {
          routePoint233(S.s, rp);
          if (Math.hypot(rp.x - S.x, rp.z - S.z) < 2) { set('walk'); break; }
          turnTo(rp.x, rp.z, dt, 1.6); if (!stepOn(T.walk * 1.3, dt)) { S.x = rp.x; S.z = rp.z; set('walk'); }
        } else walkRound(dt);
        if (!hDead && notices(h)) { if (S.dist < T.surprise && !S.hold) engage('surprise'); else { set('alert'); S.stamped = false; S.stillT = 0; emit('notice'); } }
        break;
      }
      case 'graze': {
        S.spd = 0;
        if (S.t > S.wait) { set('walk'); break; }
        if (!hDead && notices(h)) { if (S.dist < T.surprise && !S.hold) engage('surprise'); else { set('alert'); S.stamped = false; S.stillT = 0; emit('notice'); } }
        break;
      }
      case 'alert': case 'wary': {
        S.spd = 0; turnTo(S.hx, S.hz, dt, 2.0);
        if (!S.stamped && S.t > T.watch * 0.7 && S.state === 'alert') { S.stamped = true; S.t = 0; sfxAt().stagStamp233?.(0.8); }
        S.stillT = S.hv < T.stillSpeed ? S.stillT + dt : 0;
        const run = S.hv > T.runSpeed;
        if (hDead || S.dist > T.see[3] + 8) { if (S.t > 1) { S.s = routeNear233(S.x, S.z); set('goRoute'); } break; }
        if (!S.hold && S.dist < T.surprise * 0.8) { engage('surprise'); break; }
        if ((S.dist < (run ? T.spook[1] : T.spook[0]) && S.hv > T.stillSpeed && S.t > 0.3) || S.dist < T.surprise) { startFlee(run ? 'run' : 'near'); break; }
        if (S.stillT > T.calm || (S.state === 'wary' && S.t > T.flee.rest + 3 && S.dist > T.spook[1])) { S.s = routeNear233(S.x, S.z); set(S.dist > T.see[2] ? 'goRoute' : 'graze'); S.wait = rnd(T.graze); }
        break;
      }
      case 'flee': {
        const dl = Math.hypot(S.tx - S.x, S.tz - S.z);
        turnTo(S.tx, S.tz, dt, 3.2);
        const ok = stepOn(T.gallop * (S.t < 0.4 ? 0.5 + S.t * 1.25 : 1), dt);
        if (Math.random() < dt * 6) burst('dust', S.x, S.y + 0.05, S.z, 2, { speed: 1.5, up: 0.6, spread: 0.5 });
        if (dl < 2.5 || !ok || S.t > 9) { set('wary'); S.spd = 0; S.stillT = 0; }
        break;
      }
    }
  }
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.away = 0; S.outing++; S.think = 0.5; S.bellowCd = 6; S.why = why; S.closeN = 0; S.wantCharge = false;
    emit('engage', { why });
    set('roar');
    sfxAt().stagSnort233?.(1.3);
  }
  function enrage() {
    if (S.rage || (HOOK233.q && HOOK233.q.noRage())) return;
    S.rage = true;
    emit('rage');
    sfxAt().stagBellow233?.(1.2, 1.0);
    if (S.alive && S.state !== 'charge' && S.state !== 'stuck') set('roar');
  }
  function startSweep() {
    set('sweepTell'); S.last = 'sweep'; S.closeN++;
    S.side = S.ang >= 0 ? -1 : 1;
    sfxAt().stagGrunt233?.(1.0);
    emit('tell', { kind: 'sweep' });
  }
  function startRear() {
    set('rearTell'); S.last = 'stomp'; S.closeN++;
    sfxAt().stagSqueal233?.(1.0);
    emit('tell', { kind: 'stomp' });
  }
  function startCharge() {
    set('chargeTell'); S.last = 'charge'; S.locked = false; S.run = 0; S.closeN = 0; S.wantCharge = false;
    const dl = S.dist || 1; S.cdx = (S.hx - S.x) / dl; S.cdz = (S.hz - S.z) / dl;
    sfxAt().stagPaw233?.(1.0, 3);
    emit('tell', { kind: 'charge' });
  }
  function startBellow() {
    set('bellowTell'); S.last = 'bellow'; S.bellowCd = T.bellow.every;
    sfxAt().stagSnort233?.(0.8);
    emit('tell', { kind: 'bellow' });
  }
  function choose() {
    const D = S.dist, A = Math.abs(S.ang), roll = Math.random();
    if (A > 0.75) { set('turn'); return; }
    if (S.wantCharge) { S.wantCharge = false; if (D >= T.charge.back && D <= T.charge.max0) { startCharge(); return; } }
    if (D < T.charge.min && S.closeN >= T.charge.after && (roll < 0.6 || S.closeN >= T.charge.after + 2)) { S.closeN = 0; set('backoff'); return; }
    if (S.bellowCd <= 0 && S.hp < S.maxHp * T.bellow.first && D > 4.5 && roll < 0.6) { startBellow(); return; }
    if (D <= T.sweep.max && (roll < 0.5 || S.last === 'stomp')) { startSweep(); return; }
    if (D >= T.stomp.min && D <= T.stomp.max && S.last !== 'stomp') { startRear(); return; }
    if (D >= T.charge.min && D <= T.charge.max0 && (S.last !== 'charge' || D > 16 || roll < 0.35)) { startCharge(); return; }
    if (D < T.charge.min && D > T.sweep.max && roll < 0.4) { set('backoff'); return; }
    if (D <= T.sweep.max) { startSweep(); return; }
    set('approach');
  }
  function fightTick(dt, h) {
    const hDead = h.state === 'dead', gy = ground(S.x, S.z);
    S.y = gy;
    switch (S.state) {
      case 'roar': {
        S.spd = 0; turnTo(S.hx, S.hz, dt, 2.2);
        if (S.t > 0.35 && S.t - dt <= 0.35) sfxAt().stagBellow233?.(0.8, 0.6);
        if (S.t > 1.1) { S.think = 0.25; set('idle'); }
        break;
      }
      case 'idle': {
        S.spd = 0; turnTo(S.hx, S.hz, dt, T.turnRate * 0.7 * spdK());
        S.think -= dt;
        if (S.think <= 0 && !hDead) choose();
        break;
      }
      case 'turn': {
        S.spd = 0;
        const e = turnTo(S.hx, S.hz, dt, T.turnRate * 1.2 * spdK());
        if (e < 0.25 || S.t > T.turn.t) { S.think = 0.12; set('idle'); }
        break;
      }
      case 'approach': {
        turnTo(S.hx, S.hz, dt, T.turnRate * spdK());
        const ok = stepOn(T.trot * spdK(), dt);
        if (S.dist < T.sweep.max - 0.6 || S.t > 2.6 || !ok) { S.spd = 0; S.think = 0.05; set('idle'); if (S.dist < T.sweep.max) startSweep(); }
        else if (S.dist > T.charge.min + 3 && S.t > 0.8) startCharge();
        break;
      }
      case 'backoff': {
        turnTo(S.x * 2 - S.hx, S.z * 2 - S.hz, dt, T.turnRate * 1.6);
        const ok = stepOn(T.charge.backSpeed * spdK(), dt);
        if (S.dist > T.charge.min + 3 || S.t > T.charge.backT || !ok) { S.spd = 0; S.think = 0.05; S.wantCharge = true; set('turn'); }
        break;
      }
      case 'sweepTell': {
        S.spd = 0; turnTo(S.hx, S.hz, dt, 1.4);
        if (S.t >= T.sweep.tell * tellK()) { set('sweep'); S.sweepF = S.facing; sfxAt().stagWhoosh233?.(1.1); }
        break;
      }
      case 'sweep': {
        S.spd = 0;
        const W = T.sweep, u = clamp(S.t / W.dur, 0, 1);
        S.facing = wrap(S.sweepF + lerp(S.side * 0.25, -S.side * 0.35, ss(0, 1, u)));
        if (!S.hit && !hDead && u > 0.3 && u < 0.85) {
          const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
          if (inArc233(S.x + fx * 0.6, S.z + fz * 0.6, S.facing, W.r, W.half, S.hx, S.hz)) {
            S.hit = true;
            if (hurtHunter(h, W.dmg, true, 'sweep', S.x, S.z) && h.knock) { const dl = S.dist || 1; tmp2.set((S.hx - S.x) / dl, 0, (S.hz - S.z) / dl); h.knock.set(tmp2.x - fz * S.side * 0.6, 0, tmp2.z + fx * S.side * 0.6).normalize().multiplyScalar(W.push); }
          }
        }
        if (u >= 1) { S.tick = W.rec * recK(); set('sweepRec'); }
        break;
      }
      case 'sweepRec': { S.spd = 0; if (S.t >= S.tick) { S.think = 0.15; set('idle'); } break; }
      case 'rearTell': {
        S.spd = 0;
        const tl = T.stomp.tell * tellK();
        if (S.t < tl * 0.7) turnTo(S.hx, S.hz, dt, 1.6);
        if (S.t > tl * 0.5 && S.t - dt <= tl * 0.5) sfxAt().stagSqueal233?.(1.2);
        if (S.t >= tl) { set('stomp'); }
        break;
      }
      case 'stomp': {
        S.spd = 0;
        if (S.t >= T.stomp.drop) {
          const fx = Math.sin(S.facing), fz = Math.cos(S.facing), px = S.x + fx * T.stomp.ahead, pz = S.z + fz * T.stomp.ahead, py = ground(px, pz);
          sfxAt(px, pz).stagStomp233?.(1.3);
          burst('dust', px, py + 0.1, pz, 22, { speed: 5, up: 1.6, spread: 2 });
          burst('mud', px, py + 0.1, pz, 10, { speed: 4, up: 2.4, spread: 1.4 });
          emit('slam', { x: px, z: pz });
          if (!hDead && Math.hypot(S.hx - px, S.hz - pz) < T.stomp.r) {
            if (hurtHunter(h, T.stomp.dmg, true, 'stomp', px, pz) && h.knock) { const dx = S.hx - px, dz = S.hz - pz, dl = Math.hypot(dx, dz) || 1; h.knock.set(dx / dl, 0, dz / dl).multiplyScalar(T.stomp.push); }
          }
          S.tick = T.stomp.rec * recK(); set('stompRec');
        }
        break;
      }
      case 'stompRec': { S.spd = 0; if (S.t > S.tick * 0.75) turnTo(S.hx, S.hz, dt, 0.8); if (S.t >= S.tick) { S.think = 0.2; set('idle'); } break; }
      case 'chargeTell': {
        S.spd = 0;
        const tl = T.charge.tell * tellK();
        if (!S.locked) {
          turnTo(S.hx, S.hz, dt, 3.0);
          const dl = S.dist || 1; S.cdx = (S.hx - S.x) / dl; S.cdz = (S.hz - S.z) / dl;
          if (S.t > tl - T.charge.lock) { S.locked = true; emit('lock', { kind: 'charge' }); sfxAt().stagSnort233?.(1.2); }
        } else turnTo(S.x + S.cdx, S.z + S.cdz, dt, 3.0);
        if (S.t >= tl) { set('charge'); S.run = 0; S.facing = Math.atan2(S.cdx, S.cdz); sfxAt().stagGallop233?.(1.0, 2.2); burst('dust', S.x, gy + 0.1, S.z, 16, { speed: 4, up: 1.5, spread: 1.4 }); }
        break;
      }
      case 'charge': {
        const C = T.charge, sp = C.speed * spdK() * (S.t < 0.3 ? 0.45 + S.t * 1.8 : 1);
        S.facing = Math.atan2(S.cdx, S.cdz);
        const x0 = S.x, z0 = S.z;
        const ti = S.run > 2 ? treeAhead233(S.x, S.z, S.cdx, S.cdz, 2.3, trunks) : -1;
        if (ti >= 0) { stuckOn(ti); break; }
        const ok = stepOn(sp, dt);
        S.run += Math.hypot(S.x - x0, S.z - z0);
        if (Math.random() < dt * 14) burst('dust', S.x, gy + 0.05, S.z, 2, { speed: 2.5, up: 0.8, spread: 0.6 });
        if (!S.hit && !hDead && chargeHit233(S.x, S.z, S.cdx, S.cdz, S.hx, S.hz, C.w, C.ahead)) {
          S.hit = true;
          if (hurtHunter(h, C.dmg, true, 'charge', S.x, S.z) && h.knock) { const side = (S.hx - S.x) * S.cdz - (S.hz - S.z) * S.cdx >= 0 ? 1 : -1; h.knock.set(S.cdx * 0.8 + S.cdz * side * 0.6, 0, S.cdz * 0.8 - S.cdx * side * 0.6).normalize().multiplyScalar(C.push); }
        }
        const along = (S.hx - S.x) * S.cdx + (S.hz - S.z) * S.cdz;
        const rockAhead = S.run > 2 && treeAhead233(S.x, S.z, S.cdx, S.cdz, 1.9, rocks, 0.2) >= 0;
        if (!ok || rockAhead || S.run >= C.max || (along < -C.over && S.run > 12) || S.t > 4) { S.tick = C.skid * recK(); set('skid'); sfxAt().stagSkid233?.(1.0); burst('dust', S.x, gy + 0.1, S.z, 20, { speed: 4, up: 1.2, spread: 1.8 }); }
        break;
      }
      case 'skid': {
        const k = Math.max(0, 1 - S.t / 0.45);
        if (k > 0) { S.x += S.cdx * 7 * k * dt; S.z += S.cdz * 7 * k * dt; if (!walkOk(S.x, S.z)) { S.x -= S.cdx * 7 * k * dt; S.z -= S.cdz * 7 * k * dt; } }
        S.spd = 0;
        if (S.t > S.tick * 0.5) turnTo(S.hx, S.hz, dt, 2.2);
        if (S.t >= S.tick) { S.think = 0.1; set('idle'); }
        break;
      }
      case 'stuck': {
        S.spd = 0;
        if (Math.random() < dt * 5) { antlerPoint(tmp2); burst('fleck', tmp2.x, tmp2.y - 0.4, tmp2.z, 2, { speed: 2, up: 1, spread: 0.5 }); }
        if (S.t > 0.6 && Math.floor(S.t * 1.6) !== Math.floor((S.t - dt) * 1.6)) sfxAt().stagGrunt233?.(0.7);
        if (S.t >= S.tick) { if (walkOk(S.x - S.cdx * 0.6, S.z - S.cdz * 0.6)) { S.x -= S.cdx * 0.6; S.z -= S.cdz * 0.6; } sfxAt().stagBark233?.(0.9); S.think = 0.3; set('idle'); }
        break;
      }
      case 'bellowTell': {
        S.spd = 0; turnTo(S.hx, S.hz, dt, 1.0);
        if (S.t >= T.bellow.tell * tellK()) { set('bellow'); sfxAt().stagBellow233?.(1.4, T.bellow.dur); S.called = callDeer(); emit('bellow', { n: S.called }); }
        break;
      }
      case 'bellow': {
        S.spd = 0; S.jolt = Math.max(S.jolt, 0.25);
        if (S.t >= T.bellow.dur) { S.think = 0.25; set('idle'); }
        break;
      }
      case 'flinch': { S.spd = 0; if (S.t >= T.flinch) { S.think = 0.2; set('idle'); } break; }
    }
  }
  function stuckOn(ti) {
    const c = trunks[ti];
    S.tree = ti; S.tineNow = false;
    const dx = S.x - c.x, dz = S.z - c.z, dl = Math.hypot(dx, dz) || 1, keep = c.r + 2.0;
    if (dl < keep && walkOk(c.x + dx / dl * keep, c.z + dz / dl * keep)) { S.x = c.x + dx / dl * keep; S.z = c.z + dz / dl * keep; }
    S.facing = Math.atan2(c.x - S.x, c.z - S.z);
    S.cdx = Math.sin(S.facing); S.cdz = Math.cos(S.facing);
    S.tick = T.charge.stuck * recK(); S.spd = 0;
    set('stuck');
    S.jolt = 1;
    sfxAt().stagCrack233?.(1.4);
    const bx = c.x - S.cdx * c.r, bz = c.z - S.cdz * c.r, by = ground(c.x, c.z) + 2.4;
    burst('splinter', bx, by, bz, 18, { speed: 5, up: 2.5, spread: 1.2 });
    burst('leaf', c.x, by + 3, c.z, 16, { speed: 2, up: 0.5, spread: 2.4 });
    burst('dust', S.x, S.y + 0.1, S.z, 14, { speed: 3, up: 1, spread: 1.4 });
    emit('stuck', { x: bx, z: bz });
  }
  const called = [];
  function callDeer() {
    const crs = d.critters ? d.critters() : null;
    if (!crs || typeof crs.spawn !== 'function' || !(crs.model233 ? crs.model233('deer') : false)) return 0;
    for (let i = called.length - 1; i >= 0; i--) if (!called[i].c.alive || called[i].c.state !== 'call233') called.splice(i, 1);
    let alive = 0;
    for (const m of crs.list) if (m.kind === 'deer' && m.alive && m.call233) alive++;
    const want = Math.min(Math.round(rnd(T.bellow.deer)), T.bellow.max - alive);
    if (want <= 0) return 0;
    let side = Math.random() < 0.5 ? 1 : -1, okd = false;
    for (let k = 0; k < 4 && !okd; k++) {
      deerCross233(S.x, S.z, S.hx, S.hz, side, k < 2 ? T.bellow.side : T.bellow.side * 0.6, cr);
      okd = walkOk(cr.ax, cr.az) && walkOk(cr.bx, cr.bz);
      if (!okd) side = -side;
    }
    if (!okd) return 0;
    const pk = crs.spawn('deer', cr.ax, cr.az, want, 2.2);
    if (!pk || !pk.members) return 0;
    for (const m of pk.members) {
      m.call233 = true;
      crs.force(m.id, 'call233');
      called.push({ c: m, bx: cr.bx + (Math.random() - 0.5) * 3, bz: cr.bz + (Math.random() - 0.5) * 3, t: 0 });
    }
    d.log?.(`beast233 bellow: ${pk.members.length} deer come across`);
    return pk.members.length;
  }
  function deerTick(dt) {
    if (!called.length) return;
    const crs = d.critters ? d.critters() : null;
    for (let i = called.length - 1; i >= 0; i--) {
      const q = called[i], c = q.c;
      if (!c.alive || c.state !== 'call233') { called.splice(i, 1); continue; }
      q.t += dt;
      const dx = q.bx - c.x, dz = q.bz - c.z, dl = Math.hypot(dx, dz);
      if (dl < 1.6 || q.t > 4.5 || !Number.isFinite(dl)) { c.vx = 0; c.vz = 0; c.hop = 0; c.air = false; if (crs) crs.force(c.id, 'bound'); called.splice(i, 1); continue; }
      const sp = T.bellow.run * Math.min(1, 0.4 + q.t * 1.5);
      c.vx = dx / dl * sp; c.vz = dz / dl * sp;
      c.facing = Math.atan2(dx, dz);
      const hop = Math.abs(Math.sin(q.t * Math.PI / 0.5));
      c.hop = 0.45 * hop; c.air = hop > 0.12;
    }
  }
  function update(dt, h) {
    ev.length = 0;
    if (!(dt > 0)) return ev;
    S.clock += dt; S.t += dt; S.sinceStag += dt;
    sense(h, dt);
    const hDead = h.state === 'dead';
    if (!S.alive) {
      S.deadT += dt;
      S.y = ground(S.x, S.z); S.spd = 0;
      if (S.deadT > 1.3 && !S.dropped) { S.dropped = true; emit('drops', { x: S.x, z: S.z, tines: S.tines }); }
      ring.visible = false; lane.visible = false;
      if (root.visible) pose(dt);
      return ev;
    }
    if (S.bellowCd > 0) S.bellowCd -= dt;
    if (S.engaged) {
      if (hDead && BOSS223.on) {
        S.engaged = false; S.away = 0; S.keep = S.hp; S.locked = false;
        emit('giveup', { dead: true }); S.s = routeNear233(S.x, S.z); set('goRoute');
      } else {
        if (S.dist > T.leash || hDead) S.away += dt; else S.away = 0;
        if (S.away > T.giveUpT && (S.state === 'idle' || S.state === 'approach' || S.state === 'turn' || S.state === 'backoff')) {
          S.engaged = false; S.away = 0; S.keep = S.hp; S.flights = 0; emit('giveup');
          fleeTarget233(S.x, S.z, S.hx, S.hz, rnd(T.flee.dist), ft); S.tx = ft.x; S.tz = ft.z; set('flee');
        }
        if (S.hp < S.maxHp * T.rageAt && !S.rage) enrage();
      }
    }
    if (S.engaged) fightTick(dt, h);
    else { S.y = ground(S.x, S.z); if (!(HOOK233.q && HOOK233.q.calm(dt, h))) calmTick(dt, h); }
    S.y = ground(S.x, S.z);
    if (root.visible) { pose(dt); effects(); }
    else { ring.visible = false; lane.visible = false; }
    return ev;
  }
  function effects() {
    let op = 0, r = T.stomp.r;
    if (S.state === 'rearTell') { const tl = T.stomp.tell * tellK(); op = 0.2 + 0.6 * ss(0, tl, S.t); r = T.stomp.r * (0.55 + 0.45 * ss(0, tl * 0.8, S.t)); }
    else if (S.state === 'stomp') op = 0.85;
    if (op > 0) {
      const fx = Math.sin(S.facing), fz = Math.cos(S.facing), px = S.x + fx * T.stomp.ahead, pz = S.z + fz * T.stomp.ahead;
      ring.visible = true; ring.position.set(px, ground(px, pz) + 0.06, pz); ring.scale.set(r * 2, 1, r * 2); ringMat.opacity = op;
    } else ring.visible = false;
    let lo = 0;
    if (S.state === 'chargeTell') { const tl = T.charge.tell * tellK(); lo = S.locked ? 0.85 : 0.15 + 0.45 * ss(0.2, tl, S.t); }
    else if (S.state === 'charge') lo = 0.7 * (1 - ss(0.3, 0.9, S.t));
    if (lo > 0.01) {
      if (S.state === 'chargeTell' && (!S.locked || S.t - (T.charge.tell * tellK() - T.charge.lock) < 0.05)) {
        const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
        laneDraw(S.x + fx * 1.2, S.z + fz * 1.2, S.locked ? S.cdx : fx, S.locked ? S.cdz : fz, Math.min(T.charge.max, 26), T.charge.w * 1.3);
      }
      lane.visible = true; laneMat.opacity = lo;
    } else lane.visible = false;
  }
  function reset(full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.hp = kept ? S.keep : S.maxHp;
    if (!kept) S.rage = false;
    if (!S.alive || full) { S.s = Math.random() * 40; routePoint233(S.s, rp); S.x = rp.x; S.z = rp.z; S.facing = Math.atan2(rp.dx, rp.dz); }
    S.y = ground(S.x, S.z);
    S.alive = true; S.engaged = false; S.away = 0; S.stagger = 0; S.deadT = 0; S.dropped = false; S.flash = 0; S.jolt = 0; S.head = false; S.tines = 0; S.tineNow = false;
    S.flights = 0; S.bellowCd = 6; S.spd = 0; S.seg = routeSeg233(S.s);
    root.visible = S.present; ring.visible = false; lane.visible = false;
    root.position.set(S.x, S.y, S.z); root.rotation.y = S.facing;
    P.dead = 0;
    set('walk');
  }
  const stag = {
    T, root, state: S, events: ev, spheres: SPH,
    get name() { return T.name; },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; }, get y() { return S.y; },
    get fighting() { return S.alive && S.engaged; },
    get rage() { return S.rage; },
    get telling() { return S.alive && S.engaged && TELLS.has(S.state) ? S.state : ''; },
    get opening() { return S.alive && S.engaged && OPEN.has(S.state); },
    update, reset,
    hurtSpheres() { if (!S.alive) return []; return updateSpheres(); },
    headPoint,
    hitMul(s) { return s.neck && throatOpen() ? T.mul.throat : T.mul[s.part] || 1; },
    takeHit(dmg, fromPos, part = {}, charge = 0) {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      const out = { dmg };
      if (!S.engaged && !(HOOK233.q && HOOK233.q.struck())) engage('struck');
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.max(S.jolt, Math.min(1, 0.35 + dmg / 140));
      if (part.antler && S.state === 'stuck' && fin(charge) >= T.charge.tine && !S.tineNow) { S.tineNow = true; S.tines++; out.tine = true; sfxAt().stagCrack233?.(1.0); emit('tine'); }
      if (S.hp <= 0) {
        S.alive = false; S.engaged = false; S.kills++; S.head = !!part.head; S.deadT = 0; S.spd = 0;
        ring.visible = false; lane.visible = false;
        set('dead');
        sfxAt().stagDie233?.(1);
        out.killed = true; return out;
      }
      S.stagger += dmg * (0.6 + 0.4 * fin(charge)) * (part.head ? 1.4 : 1);
      if (S.stagger >= T.staggerAt && S.sinceStag > 2 && S.state !== 'charge' && S.state !== 'stuck' && S.state !== 'stomp') {
        S.stagger = 0; S.sinceStag = 0;
        set('flinch'); out.staggered = true; sfxAt().stagGrunt233?.(1.2);
      }
      return out;
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      return { state: S.state, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), y: f(S.y), z: f(S.z), facing: f(S.facing), dist: f(S.dist), ang: f(S.ang), hv: f(S.hv),
        engaged: S.engaged, alive: S.alive, rage: S.rage, kills: S.kills, outing: S.outing, keep: Math.round(S.keep || 0), flights: S.flights, why: S.why, tines: S.tines, present: S.present,
        tree: S.tree, run: f(S.run), called: called.length, hold: S.hold, s: f(S.s), visible: root.visible };
    },
    force(state) {
      if (!S.alive) return 'dead';
      if (state === 'engage') { engage('test'); return S.state; }
      if (state === 'flee') { S.engaged = false; startFlee('test'); return S.state; }
      if (!S.engaged) { S.engaged = true; S.outing++; }
      if (state === 'sweep') startSweep();
      else if (state === 'stomp') startRear();
      else if (state === 'charge') startCharge();
      else if (state === 'bellow') startBellow();
      else if (state === 'rage') { S.hp = Math.min(S.hp, Math.floor(S.maxHp * T.rageAt) - 1); enrage(); }
      else if (state === 'stuck') { S.tick = T.charge.stuck * recK(); S.spd = 0; S.cdx = Math.sin(S.facing); S.cdz = Math.cos(S.facing); set('stuck'); }
      else set(state);
      return S.state;
    },
    place(x, z, facing = S.facing) {
      if (!Number.isFinite(x + z + facing)) return stag.info();
      S.x = x; S.z = z; S.facing = facing; S.y = ground(x, z); S.s = routeNear233(x, z);
      return stag.info();
    },
    setHp(v) { if (Number.isFinite(v) && S.alive) S.hp = Math.max(1, Math.min(S.maxHp, v)); return S.hp; },
    poseNow() { return { ...P }; },
    muzzle(out) { return muzzlePoint(out || new THREE.Vector3()); },
  };
  reset(true);
  for (let i = 0; i < 4; i++) pose(0.5);
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, staggers: 0, stuck: 0, tines: 0, flights: 0, deer: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [], last: null, why: {} };
  const KILL_KEYS = ['fightT', 'hits', 'dmg', 'taken', 'hitsTaken', 'dodged', 'deaths', 'staggers', 'stuck', 'tines', 'deer'];
  const killBase = {};
  for (const n of KILL_KEYS) killBase[n] = 0;
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, wasDead: false, died: false, campDone: true, visT: 0, mapT: 0, fell: false, homeKept: false, grace: graceState223() };
  const signs = { line: '', lineT: 0, lineW: 0, heard: false };
  const campZ = d.LAYOUT.gateZ - 3;
  const contact = new THREE.Vector3(), sweepV = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), camT = new THREE.Vector3();
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.8 };
  const lensOpt = { lateral: true, side: 1 }; let lensPushes = 0;
  const sepOpt = { maxStep: 0.2 };
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  function bladeContact(best) {
    hunter.bladePoints(bA, bB);
    bA.lerp(bB, 0.35);
    bS.subVectors(bB, bA);
    const l2 = bS.lengthSq();
    if (!(l2 > 1e-8)) return false;
    const u = Math.max(0, Math.min(1, bP.subVectors(best.c, bA).dot(bS) / l2));
    bP.copy(bA).addScaledVector(bS, u).sub(best.c);
    const dl = bP.length();
    if (!(dl > 1e-4) || dl - best.r > 1.6) return false;
    contact.copy(best.c).addScaledVector(bP, Math.min(dl, best.r * 0.85) / dl);
    return Number.isFinite(contact.x + contact.y + contact.z);
  }
  function swing(charge, reach, opt = {}) {
    if (!S.alive || !root.visible || !S.present) return false;
    const Hh = hunter;
    if (S.dist > reach + 6) return false;
    let best = null, bs = 0;
    const chest = Hh.pos.y + 0.9;
    for (const s of stag.hurtSpheres()) {
      if (!s.on) continue;
      if (s.c.y - s.r - chest > 1.9 || chest - (s.c.y + s.r) > 1.7) continue;
      const dx = s.c.x - Hh.pos.x, dz = s.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.35 : 0) - (s.neck && throatOpen() ? 0.6 : 0) - (s.antler && S.state === 'stuck' ? 0.5 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    const beast = d.beast;
    if (beast && beast.alive && beast.root.visible && beast.pos.distanceTo(Hh.pos) + 1 < Math.hypot(best.c.x - Hh.pos.x, best.c.z - Hh.pos.z) - 2) return false;
    const w = Hh.weaponId, lv = d.levelOf(w);
    const open = OPEN.has(S.state);
    const weak = best.head || (best.neck && throatOpen());
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: weak, level: lv }) * stag.hitMul(best) * (open && (best.head || best.neck) ? 1.15 : 1) * (opt.dmgMul ?? 1)));
    const res = stag.takeHit(dmg, Hh.pos, best, charge);
    const dealt = Number.isFinite(res.dmg) ? res.dmg : dmg;
    if (!bladeContact(best)) {
      contact.copy(Hh.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const fwd = Hh.forward(tmp2);
    sweepV.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    const big = !!(res.staggered || res.tine);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (big ? 0.06 : 0);
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) + (big ? 0.3 : 0));
    cam.fovPunch = C.fov + C.fovCharge * charge + (big ? 1.6 : 0);
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweepV.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || big);
    if (best.antler) {
      particles.burst('chip', contact, 4 + Math.round(charge * 6), { speed: 4 + charge * 2, up: 2, spread: 0.6, dir: tmp.copy(sweepV).setY(0.5) });
      particles.burst('leaf', contact, 2, { speed: 2, up: 1, spread: 0.5 });
    } else {
      particles.burst('blood', contact, 2 + Math.round(charge * 5), { speed: 3 + charge * 2, up: 2, spread: 0.45, dir: tmp.copy(sweepV).setY(0.5) });
      particles.burst('hair', contact, 3 + Math.round(charge * 3), { speed: 2.5, up: 1.5, spread: 0.6 });
    }
    if (charge >= 0.5 || res.killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    Hh.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dealt), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, weak));
    if (res.staggered) { tally.staggers++; d.addFloat('怯んだ！', tmp.set(contact.x, contact.y + 2.2, contact.z), 'head'); }
    if (res.tine) { tally.tines++; d.addFloat('枝角を折った！', tmp.set(contact.x, contact.y + 1.6, contact.z), 'head'); d.banner(T.name, '枝角が折れた。もう一本、苔角が採れる', 2.0); }
    tally.hits++; tally.dmg += dealt;
    d.log(`beast233 hit ${dealt} c=${charge.toFixed(2)} ${best.part}#${best.i} hp=${Math.round(S.hp)} ${S.state}${res.staggered ? ' STAGGER' : ''}${res.tine ? ' TINE' : ''}`);
    if (FX234.on) fx233Hit('stag', contact, sweepV, charge, stagFlags234(weak, res, best.antler));
    if (res.killed) onKill();
    return true;
  }
  function onKill() {
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    st.killT = st.clock;
    const k = {};
    for (const n of KILL_KEYS) { k[n] = +(tally[n] - killBase[n]).toFixed(1); killBase[n] = tally[n]; }
    tally.kills.push({ ...k, t: k.fightT, weapon: hunter.weaponId, rage: S.rage, head: S.head, why: S.why });
    tally.last = tally.kills[tally.kills.length - 1];
    const s = state233(); s.kills = Math.min(9999, s.kills + 1); s.tines = Math.min(9999, s.tines + S.tines); s.seen = 1;
    setTimeout(() => { d.banner('討伐', T.name + 'を仕留めた', 2.2); $('banner')?.classList.add('kill'); }, 700);
    const info = { rage: S.rage, head: S.head, tines: S.tines };
    if (HOOK233.q) Object.assign(info, HOOK233.q.info());
    try { d.onKill?.('stag', info); } catch (e) { console.warn('[beast233] onKill', e); }
    d.log('beast233 killed ' + JSON.stringify(tally.last));
  }
  function placeDrops(e) {
    const first = !G.owned.includes(BEAST233_BLADE) && !(G.inv.mossAntler > 0) && !G.loot.some((l) => l.id === 'mossAntler');
    const ids = rollStagDrops233(first, { tines: e.tines });
    if (HOOK233.q) for (const id of HOOK233.q.drops()) ids.push(id);
    const bx = e.x, bz = e.z;
    const base = Math.atan2(hunter.pos.x - bx, hunter.pos.z - bz), D = T.drop;
    ids.forEach((id, i) => {
      let x = bx, z = bz;
      for (let k = 0; k < 6; k++) {
        const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2 + k * 0.6, r = D.r[0] + 1.4 + Math.random() * (D.r[1] - D.r[0]);
        x = bx + Math.sin(a) * r; z = bz + Math.cos(a) * r;
        if (walkOk(x, z)) break;
      }
      const to = new THREE.Vector3(x, 0, z);
      d.resolveLootSpot(to);
      to.y = ground(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(bx, ground(bx, bz) + 1.4, bz), to, -i * 0.12, false);
    });
    d.saveGame('beast233 drops');
    d.log('beast233 drops ' + ids.join(','));
  }
  function tick(dt) {
    st.clock += dt;
    st.visT -= dt;
    if (st.visT <= 0) {
      st.visT = 0.5;
      const was = S.present;
      S.present = S.engaged || !S.alive || (G.kills || 0) >= BEAST233.kills || state233().kills > 0;
      if (S.present && !was) d.log('beast233 大角 walks its round now');
      const c = camera.position;
      root.visible = S.present && (Math.hypot(c.x - S.x, c.z - S.z) < 190 || S.engaged);
      grove.visible = Math.hypot(c.x + 7, c.z - 212) < 160;
    }
    if (!st.deerAsked && S.present && S.dist < 110) { st.deerAsked = true; const crs = d.critters ? d.critters() : null; if (crs && crs.model233) crs.model233('deer'); }
    const was = S.engaged && S.alive, wasDown = st.wasDead;
    S.hold = busy223('stag') || graceHolds223(st.grace, dt, hunter.pos.x, hunter.pos.z);
    const evs = S.present ? stag.update(dt, hunter) : (ev.length = 0, ev);
    deerTick(dt);
    if (S.engaged && S.alive) { tally.fightT += dt; if (!was) tally.fights++; }
    for (const e of evs) {
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt();
        G.hitstop = 0.1; G.hitShake = 0.001;
        cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.8 : 0.3));
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        particles.burst('dust', tmp.copy(hunter.pos).setY(hunter.pos.y + 0.6), 8, { speed: 3, up: 2 });
        tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        d.log(`beast233 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'engage') {
        tally.why[e.why] = (tally.why[e.why] || 0) + 1;
        const L = { struck: '斬りつけられた大角が角を向けてくる', pressed: '逃げきれないと悟った大角が向き直る', cornered: '河原の端に追いつめられた大角が角を向ける', surprise: '間近で驚いた大角が角を振りたてる' };
        d.banner(T.name, L[e.why] || '大角が角を向けてくる', 2.6);
        d.log('beast233 engages (' + e.why + ')');
      } else if (e.type === 'rage') {
        d.banner(T.name, '怒り狂う。予兆が短く、突進が速い', 2.2);
        d.log('beast233 enraged at hp ' + Math.round(S.hp));
      } else if (e.type === 'slam') { cam.trauma = Math.min(1, cam.trauma + (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 8 ? 0.55 : 0.2)); d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.1, e.z), 1.8, 0x6a5a40); }
      else if (e.type === 'stuck') { tally.stuck++; cam.trauma = Math.min(1, cam.trauma + 0.45); d.addFloat('角が幹に刺さった！', tmp.set(S.x, S.y + 3.6, S.z), 'head'); d.log('beast233 the antlers stuck in a trunk'); }
      else if (e.type === 'bellow') { tally.deer += e.n; d.log('beast233 bellows (' + e.n + ' deer)'); }
      else if (e.type === 'flee') { tally.flights++; d.log('beast233 bounds off (' + e.why + ', flight ' + e.n + ')'); }
      else if (e.type === 'notice') d.log('beast233 notices the hunter at ' + S.dist.toFixed(1) + ' m');
      else if (e.type === 'giveup') { tally.giveUps++; if (e.dead) { st.fell = true; tally.deaths++; } d.addFloat(T.name + 'は河原へ去った', tmp.set(S.x, S.y + 3.8, S.z), ''); d.log('beast233 gives up' + (e.dead ? ' (the hunter fell)' : '') + ', hp kept ' + Math.round(S.hp)); }
      else if (e.type === 'tine') d.log('beast233 a tine broken');
      else if (e.type === 'drops') placeDrops(e);
    }
    if (hunter.state === 'dead' && !st.wasDead && S.engaged) tally.deaths++;
    st.wasDead = hunter.state === 'dead';
    if (S.present && S.alive && S.state !== 'rearTell' && hunter.state !== 'dead' && S.dist < 6) {
      const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
      cap.ax = S.x + fx * 1.15; cap.az = S.z + fz * 1.15; cap.bx = S.x - fx * 1.0; cap.bz = S.z - fz * 1.0; cap.r = 0.75;
      if (capsuleClear(hunter.pos, 0.38, cap) < 0) {
        const ox = hunter.pos.x, oz = hunter.pos.z;
        sepOpt.maxStep = (S.state === 'charge' ? 14 : 6) * dt;
        capsulePush(hunter.pos, 0.38, cap, sepOpt);
        const ny = heightAt(hunter.pos.x, hunter.pos.z);
        if (!Number.isFinite(hunter.pos.x + hunter.pos.z + ny)) { hunter.pos.x = ox; hunter.pos.z = oz; } else if (!airHold239(hunter)) hunter.pos.y = Math.max(hunter.pos.y, ny);
      }
    }
    sightSign(dt);
    mapTick(dt);
    if (BOSS223.on && wasDown && hunter.state !== 'dead') {
      if (st.fell && S.alive) { S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); stag.reset(false); st.homeKept = true; d.log('beast233 back on its round after the fall, wounds kept: hp ' + Math.round(S.hp)); }
      st.fell = false;
      graceStart223(st.grace, hunter.pos.x, hunter.pos.z);
    }
    fight223('stag', S.alive && S.engaged);
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        if (st.died && S.alive) { st.died = false; if (!st.homeKept) S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); st.homeKept = false; stag.reset(false); d.log('beast233 on its round, wounds kept: hp ' + Math.round(S.hp)); }
        else { st.died = false; st.homeKept = false; stag.reset(true); d.log('beast233 on its round again for the next outing'); }
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.campDone = false;
  }
  function sightSign(dt) {
    signTick225(signs, dt);
    if (!S.present || !S.alive || S.engaged || signs.heard || !root.visible || hunter.state === 'dead') return;
    if (S.dist > T.signR) return;
    signs.heard = true;
    signs.line = '大角の姿' + sm('川向こうの河原で、苔むした角の大鹿が草を食んでいる。気づかれると跳ねて逃げる'); signs.lineT = 6;
    const s = state233();
    if (!s.seen) { s.seen = 1; d.saveGame?.('beast233 seen'); }
    d.log('beast233 sighted at ' + S.dist.toFixed(0) + ' m');
  }
  function mapTick(dt) {
    st.mapT -= dt;
    if (st.mapT > 0) return;
    st.mapT = 0.25;
    const m = d.map ? d.map() : null;
    if (!m || !S.alive || !S.present) return;
    if (S.dist < T.seeR && root.visible) m.see?.('stag');
    if (S.engaged) { const id = tellIdOf(S.state); if (id) m.learn?.('stag', id); }
  }
  function bossHud(dt) {
    const el = $('boss');
    if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const own = S.dist < T.bar && ((S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3));
    if (st.bar === 'stag' && !own) { st.bar = ''; if (hudRelease223('stag', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('stag', el)) {
      if (st.bar !== 'stag') { st.bar = 'stag'; nameEl.textContent = T.name; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
      const b = S.alive ? S.hp / S.maxHp : 0;
      st.lag = b >= st.lag ? b : Math.max(b, st.lag - dt * 0.3);
      if (!Number.isFinite(st.lag)) st.lag = b;
      el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`;
      el.querySelector('.lag').style.transform = `scaleX(${st.lag.toFixed(4)})`;
      el.style.display = 'block';
    }
  }
  const objF = { text: '', target: null };
  const homeAt = new THREE.Vector3(d.LAYOUT.gateX ?? 0, 0, d.LAYOUT.gateZ - 4);
  const TIP = '頭を横へ引いたら薙ぎ払い、立ち上がったら踏みつけ、頭を低くして地を掻いたら突進。木を背にして突進をかわせ。踏みつけのあと、突進のあと、鳴いている間が攻めどき';
  const LINES = {
    sweepTell: '頭を横へ引いて角を寝かせた！' + sm('角の薙ぎ払いが来る。下がるか、振りの逆へ'),
    sweep: '角の薙ぎ払い！' + sm('前の弧の外へ'),
    sweepRec: '振り切った！' + sm('首と頭を斬れ'),
    rearTell: '後ろ脚で立ち上がった！' + sm('前脚が地面の輪に落ちてくる。輪の外へ'),
    stomp: '踏みつけ！' + sm('輪の外へ転がる'),
    stompRec: '前脚を突いて頭が下がっている！' + sm('頭と首を斬る好機'),
    chargeTell: '頭を低くして地を掻いている！' + sm('突進が来る。地面の帯から横へ。木を背にしてかわせば角が刺さる'),
    charge: '突進！' + sm('横へ'),
    stuck: '角が幹に刺さった！' + sm('大きな隙。溜め斬りで角を斬れば枝角が折れる'),
    skid: '突進の勢いで滑っている！' + sm('脇腹を斬れ'),
    bellowTell: '首を伸ばして天を仰いだ！' + sm('喉ががら空き。首を斬れ'),
    bellow: '大きく鳴いた！' + sm('鹿が駆けてくる。惑わされずに喉を斬れ'),
    flinch: '怯んだ！' + sm('畳みかけろ'),
  };
  function objectiveFirst(lootLeft) {
    const Hp = hunter.pos;
    if (!S.present) return null;
    if (S.alive && S.engaged && S.dist < T.bar) {
      objF.target = null;
      objF.text = LINES[S.state] || (stag.opening ? '隙だ！' + sm('頭と首を斬れ') : (S.rage ? '怒り狂う大角を倒す' : '大角を倒す') + sm(TIP));
      return objF;
    }
    if (S.alive && !S.engaged && !signHeld225()) {
      if ((S.state === 'alert' || S.state === 'wary') && S.dist < T.see[3]) { objF.target = null; objF.text = '大角がこちらを見ている' + sm('走って寄ると跳ねて逃げる。追いつめるか、斬りつければ向かってくる'); return objF; }
      if (S.state === 'flee' && S.dist < 80) { objF.target = null; objF.text = '大角が逃げた' + sm('河原の端まで追いつめれば、角を向けてくる'); return objF; }
    }
    if (signs.lineT > 0 && !signHeld225()) { objF.target = null; objF.text = signs.line; return objF; }
    if (lootLeft && !S.alive) {
      for (const l of G.loot) if (!l.picked && STAG_IDS.includes(l.id) && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const Hp = hunter.pos;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 14) { lootNear = true; break; }
    if (lootNear || G.owned.includes(BEAST233_BLADE)) return null;
    const have = (G.inv.mossAntler || 0) + (G.inv.scarHide || 0) + (G.inv.stagSinew || 0);
    if (!have) return null;
    const ready = canCraft(G.inv, BEAST233_BLADE, G.owned);
    if (ready && atHome299(Hp.x, Hp.z, campZ)) return { text: '拠点の鍛冶台で角鉈「大角」を打つ' + sm('大角の苔角と古傷の皮、腱に、山鳥の尾羽がそろった'), target: d.LAYOUT.anvil, label: '鍛冶台' };
    if (Hp.z > STRIP233.z0 - 30 && Hp.z < STRIP233.z1 + 10) {
      if (!((G.inv.yamadoriTail || 0) > 0)) return { text: '山鳥の尾羽を探す' + sm('角鉈「大角」の柄に巻く。河原の藪のヤマドリを、飛び立つ前に打つ'), target: null, label: '' };
      if (ready) return { text: '拠点へ持ち帰る' + sm('素材がそろった。拠点の鍛冶台か野鍛冶で角鉈「大角」を打つ'), target: homeAt, label: '拠点' };
    }
    return null;
  }
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (S.alive && S.engaged && S.dist < T.bar) return stag.telling ? 'tell' : 'combat';
    if (!S.alive && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!S.alive || !S.engaged || hunter.state === 'dead') return null;
    if (S.state === 'chargeTell' || S.state === 'charge') camT.set(lerp(S.x, S.hx, 0.4), S.y + 1.6, lerp(S.z, S.hz, 0.4));
    else camT.set(S.x, S.y + 1.9, S.z);
    return Math.hypot(camT.x - hunter.pos.x, camT.z - hunter.pos.z) < T.camR ? camT : null;
  }
  function aim() {
    if (!S.alive || !S.engaged) return null;
    let p = headPoint(aimP);
    if (!p || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 4) p = null;
    p = part345(p, stag.hurtSpheres(), hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
    if (p) p.y = Math.min(p.y, hunter.pos.y + 2.2);
    return p;
  }
  function lockPoint(F) {
    if (!S.alive || !S.engaged || !root.visible) return null;
    lockP.set(S.x, S.y + 1.8, S.z);
    if (!Number.isFinite(lockP.x + lockP.y + lockP.z) || Math.hypot(lockP.x - hunter.pos.x, lockP.z - hunter.pos.z) > F) return null;
    return lockP;
  }
  function lensOff(p) {
    if (!S.alive || !root.visible || S.dist > 14) return;
    const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
    const top = S.y + 3.8, bot = S.y - 0.3;
    if (p.y > top || p.y < bot) return;
    cap.ax = S.x + fx * 1.6; cap.az = S.z + fz * 1.6; cap.bx = S.x - fx * 1.2; cap.bz = S.z - fz * 1.2; cap.r = 1.2;
    if (capsuleClear(p, 0.3, cap) >= 0) return;
    lensOpt.side = ((hunter.pos.x - S.x) * fz - (hunter.pos.z - S.z) * fx) >= 0 ? -1 : 1;
    const ox = p.x, oz = p.z;
    capsulePush(p, 0.3, cap, lensOpt);
    if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lensPushes++;
  }
  const cap235 = { ax: 0, az: 0, bx: 0, bz: 0, r: 0, y0: 0, y1: 0 };
  function bodyCap235() {
    if (!QAFIX235.on || !S.alive || !S.engaged || !root.visible || S.dist > 12 || S.state !== 'stuck') return null;
    const O = QAFIX235.stagOcc, fx = Math.sin(S.facing), fz = Math.cos(S.facing);
    cap235.ax = S.x + fx * O.front; cap235.az = S.z + fz * O.front; cap235.bx = S.x - fx * O.back; cap235.bz = S.z - fz * O.back;
    cap235.r = O.r; cap235.y0 = S.y - 0.3; cap235.y1 = S.y + O.top;
    return Number.isFinite(cap235.ax + cap235.az + cap235.bx + cap235.bz + cap235.y0 + cap235.y1) ? cap235 : null;
  }
  const nearHunter = (r) => S.alive && S.engaged && S.dist < r;
  function tellPoint(out) {
    if (S.state === 'rearTell') { const fx = Math.sin(S.facing), fz = Math.cos(S.facing); return out.set(S.x + fx * T.stomp.ahead, S.y + 1.2, S.z + fz * T.stomp.ahead); }
    return out.set(S.x, S.y + 1.9, S.z);
  }
  let wild = null;
  try { wild = createWild233({ scene: d.scene, src: gl.scene, hunter, sfx, particles, addFloat: d.addFloat, makeLoot: d.makeLoot, resolveLootSpot: d.resolveLootSpot, saveGame: d.saveGame, log: d.log, G, levelOf: d.levelOf, map: d.map, onKill: d.onKill, campZ, colliders: d.colliders, camera }); }
  catch (e) { wild = null; console.warn('[beast233] the small ones not made: ' + (e && e.message)); }
  function chainHooks(b0) {
    if (!b0 || b0.__beast233) return;
    b0.__beast233 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, camTarget: b0.camTarget, aim: b0.aim };
    b0.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt) || (wild ? wild.swing(charge, reach) : false);
    b0.update = (dt) => { b.update(dt); tick(dt); wild?.update(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    b0.mood = (m) => mood(b.mood(m));
    b0.camTarget = () => camPick223('stag', b.camTarget(), camTarget());
    b0.aim = () => b.aim() || aim();
  }
  const api = { T, stag, wild, swing, update: tick, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, near: nearHunter, chain: chainHooks, tally, signs, tellPoint, bodyCap235,
    get hold() { return S.hold; },
    get x() { return S.x; }, get z() { return S.z; }, get y() { return S.y; },
    get telling() { return stag.telling; },
    get fighting() { return stag.fighting; },
    headPoint: (out) => headPoint(out),
    ctl260: { S, set, turnTo, ground, emit, burst, sfxAt, engage, enrage, root, bones: { head: bHead, body: bBody, neck: bNeck }, mesh, walkOk, headPoint, muzzle: muzzlePoint, P },
    info: () => ({ stag: stag.info(), tally, lensPushes, tris: geo.index ? geo.index.count / 3 : nv / 3, trunks: trunks.length, rocks: rocks.length, wild: wild ? wild.info() : null, save: { ...state233() } }) };
  if (typeof window !== 'undefined') window.__beast233 = api;
  console.info('[beast233] 大角 ready: ' + bones.length + ' bones, ' + SPH.length + ' hurt spheres, ' + (geo.index ? geo.index.count / 3 : nv / 3) + ' tris, hp ' + T.hp + ', ' + trunks.length + ' trunks by the strip; small ones ' + (wild ? wild.list.length : 0));
  return api;
}
