import * as THREE from 'three';
import { HOOK233, loadGlb233 } from './beast233.js';
import {
  OIKAKU260, DENS260, DEN_IDS260, MEANS260, pickDen260, pathAt260, routeLen260, chaseState260, chaseTick260, behind260,
  bedHeal260, spentMul260, oikakuDrops260, due260, oikaku260State, OIKAKU260_SOURCE, PICK260,
  OIKAKU261, raceK261, fleeSpeed261, OIKAKU262, onBar262, OIKAKU263, sasaK263, footK263,
} from './oikaku260-data.js';
import { SOURCE } from './craft.js';
import { PICK234 } from './revisit234-data.js';
import { valleyDepth } from './valley-data.js';
import { WADE65 } from './world.js';
if (OIKAKU260.on) { Object.assign(SOURCE, OIKAKU260_SOURCE); Object.assign(PICK234, PICK260); }
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
const MY = new Set(['oGraze', 'oWalk', 'oTell', 'oFlee', 'oBed', 'oWait']);
const R61 = OIKAKU261.on;
const R62 = OIKAKU262.on;
const R63 = OIKAKU263.on;
function crestTex() {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
  const g = cv.getContext('2d');
  let sd = 263; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.clearRect(0, 0, 128, 64);
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(0, 0, 128, 64);
  for (let i = 0; i < 420; i++) {
    const x = r() * 128, y = r() * 64, rr = 0.8 + r() * r() * 4.5, a = 0.25 + r() * 0.55;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill();
  }
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 28; i++) { const x = r() * 128, y = r() * 64; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + r() * 18, y + (r() - 0.5) * 4); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  return t;
}
function bloodTex() {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const g = cv.getContext('2d');
  let sd = 260; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const c0 = R61 ? '150,12,8' : '120,8,6', c1 = R61 ? '118,8,5' : '96,6,4';
  const blot = (x, y, rr, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(${c0},${a})`); gr.addColorStop(0.7, `rgba(${c1},${a * 0.9})`); gr.addColorStop(1, 'rgba(60,2,2,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill(); };
  blot(64, 64, 30, 1);
  for (let i = 0; i < 9; i++) { const a = r() * 6.3, d = 22 + r() * 30; blot(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 4 + r() * 8, 0.95); }
  for (let i = 0; i < 4; i++) { const a = r() * 6.3; g.strokeStyle = 'rgba(110,6,4,0.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export async function createOikaku260(d) {
  if (!OIKAKU260.on || !d.b233 || !d.b233.ctl260) return null;
  const O = OIKAKU260, C = d.b233.ctl260, S = C.S, T = d.b233.T, stag = d.b233.stag;
  const { G, hunter } = d;
  const gl = await loadGlb233('assets/models/' + O.file + '.glb');
  const arrowSrc = gl ? gl.scene.getObjectByName('Arrow260') : null, bedSrc = gl ? gl.scene.getObjectByName('Bed260') : null;
  const st260 = () => { if (!G.oikaku260 || typeof G.oikaku260 !== 'object') G.oikaku260 = oikaku260State(G.oikaku260); return G.oikaku260; };
  let arrow = null;
  if (arrowSrc && arrowSrc.isMesh) {
    arrow = new THREE.Mesh(arrowSrc.geometry, arrowSrc.material);
    arrow.name = 'Arrow260'; arrow.castShadow = true;
    arrow.position.set(0.44, 0.32, 0.72);
    arrow.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0.72, 0.42, -0.55).normalize());
    C.bones.body.add(arrow);
    arrow.visible = false;
  }
  const beds = new THREE.Group(); beds.name = 'Beds260';
  if (bedSrc && bedSrc.isMesh) {
    for (const id of DEN_IDS260) {
      const D = DENS260[id], m = new THREE.Mesh(bedSrc.geometry, bedSrc.material);
      m.name = 'Bed260 ' + id; m.receiveShadow = true; m.castShadow = false;
      m.position.set(D.at[0], fin(C.ground(D.at[0], D.at[1])) - 0.04, D.at[1]); m.rotation.y = D.face;
      beds.add(m);
    }
  }
  d.scene.add(beds);
  const fall = new THREE.Group(); fall.name = 'Rockfall260';
  {
    const gr = await loadGlb233('assets/models/valley-rocks.glb');
    const src = gr ? gr.scene.getObjectByName('RockA') : null;
    const RF = R61 ? { rocks: O.rockfall.rocks.map(([x, z, r]) => [x, z, r * OIKAKU261.rockfall.r]), top: OIKAKU261.rockfall.top } : O.rockfall;
    let i = 0;
    for (const [x, z, r] of RF.rocks) {
      const g0 = fin(C.ground(x, z));
      if (src) {
        const m = src.clone(true);
        m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); m.updateMatrixWorld(true);
        const bx = new THREE.Box3().setFromObject(m), sz = bx.getSize(new THREE.Vector3());
        const k = Math.min((RF.top + 0.4) / Math.max(sz.y, 0.1), (r * 2.3) / Math.max(sz.x, sz.z, 0.1));
        m.scale.setScalar(k);
        m.position.set(x, g0 - bx.min.y * k - 0.25, z);
        m.rotation.y = 1.3 + i * 2.1;
        m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        fall.add(m);
      }
      if (d.colliders) d.colliders.push({ x, z, r, top: g0 + RF.top, oikaku260: 'rockfall' });
      i++;
    }
  }
  d.scene.add(fall);
  const B = O.blood;
  const bGeo = new THREE.PlaneGeometry(1, 1); bGeo.rotateX(-Math.PI / 2);
  const bMat = new THREE.MeshBasicMaterial({ map: bloodTex(), color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  bMat.name = 'Blood260';
  const blood = new THREE.InstancedMesh(bGeo, bMat, B.n);
  blood.name = 'Blood260'; blood.frustumCulled = false; blood.renderOrder = 2;
  const bM = new THREE.Matrix4(), bQ = new THREE.Quaternion(), bP = new THREE.Vector3(), bS = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const bornAt = new Float32Array(B.n).fill(-1e9), bx = new Float32Array(B.n), bz = new Float32Array(B.n);
  for (let i = 0; i < B.n; i++) blood.setMatrixAt(i, ZERO);
  blood.instanceMatrix.needsUpdate = true;
  d.scene.add(blood);
  let bNext = 0, bDrops = 0, bWet = 0;
  const BS = R61 ? OIKAKU261.blood.size : B.size, BL = R61 ? OIKAKU261.blood.lift : 0.035;
  function drop(x, z, big = 1) {
    if (!Number.isFinite(x + z)) return;
    const ox = (Math.random() - 0.5) * 0.5, oz = (Math.random() - 0.5) * 0.5;
    if (R61 && depthAt(x + ox, z + oz) > OIKAKU261.blood.dry) { bWet++; return; }
    const i = bNext; bNext = (bNext + 1) % B.n; bDrops++;
    const s = (BS[0] + Math.random() * (BS[1] - BS[0])) * big;
    bx[i] = x + ox; bz[i] = z + oz; bornAt[i] = Q.clock;
    bP.set(bx[i], fin(C.ground(bx[i], bz[i])) + BL, bz[i]); bQ.setFromAxisAngle(UP, Math.random() * 6.28); bS.set(s, 1, s * (0.75 + Math.random() * 0.5));
    bM.compose(bP, bQ, bS); blood.setMatrixAt(i, bM); blood.instanceMatrix.needsUpdate = true;
  }
  function bloodAge() {
    let ch = false;
    for (let i = 0; i < B.n; i++) if (bornAt[i] > -1e8 && Q.clock - bornAt[i] > B.life) { bornAt[i] = -1e9; blood.setMatrixAt(i, ZERO); ch = true; }
    if (ch) blood.instanceMatrix.needsUpdate = true;
  }
  const Q = {
    clock: 0, active: false, den: null, pts: null, x0: 0, z0: 0, s: 0, len: 0, pace: 5, runM: 0, spent: false, refled: 0,
    hp0: 0, gx: O.graze[0], gz: O.graze[1], wanderT: 0, awayT: 0, seenRun: false, tellYaw: 0, chase: chaseState260(), lastHunter: 99,
    killDrops: [], killInfo: { oik260: false, spent: false }, cur: null, wounded: false, told: false, checkT: 0, moored: false, pendingRage: false,
    tellN: 0, raceK: 0, raceT: 0, raceSaid: -1e9, sprayT: 0, rpx: 0,
    raceSays: 0, strideM: 0, hoofI: 0, splashT: 0, breathT: 0, snd: { hoof: 0, water: 0, splash: 0, breath: 0, pant: 0 },
  };
  const TELL = R61 ? OIKAKU261.tell : O.tell;
  const runs = [];
  const pt = { x: 0, z: 0, dx: 0, dz: 1, end: false };
  const setS = (s) => C.set(s);
  const depthAt = (x, z) => { const rv = d.river ? d.river() : null; const a = rv && rv.boat && rv.boat.depth ? fin(rv.boat.depth(x, z)) : 0; return Math.max(a, fin(valleyDepth(x, z))); };
  const atDen = (h, D) => Math.hypot(h.pos.x - D.at[0], h.pos.z - D.at[1]) < (D.arriveR || O.arriveR) &&Math.abs(h.pos.y - fin(D.y, h.pos.y)) < O.arriveDy && !(R61 && depthAt(h.pos.x, h.pos.z) > OIKAKU261.race.deep);
  for (const id of DEN_IDS260) DENS260[id].y = fin(C.ground(DENS260[id].at[0], DENS260[id].at[1]));
  const SA = OIKAKU263.sasa, thicket = new THREE.Group(); thicket.name = 'Sasa263';
  const SW = { n: 0, k: 1, t: 0, says: 0, sayAt: -1e9, rT: 0, rustles: 0, on: false };
  if (R63) {
    let far = null, card = null;
    d.scene.traverse((o) => {
      if (!o.isInstancedMesh || !o.geometry) return;
      const tri = o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3;
      if (!far && o.name === 'Area228 Sasa' && tri < 2000) far = { geo: o.geometry, mat: o.material };
      if (!card && o.name === 'Area229 Card Sasa') card = { geo: o.geometry, mat: o.material };
    });
    if (!far) {
      const ga = await loadGlb233('assets/models/area228.glb');
      const src = ga ? ga.scene.getObjectByName('Sasa228Far') : null;
      let m0 = null; if (src) src.traverse((o) => { if (!m0 && o.isMesh) m0 = o; });
      if (m0) far = { geo: m0.geometry, mat: m0.material };
    }
    if (far) {
      if (!far.geo.boundingBox) far.geo.computeBoundingBox();
      const base = Math.max(0, fin(far.geo.boundingBox.min.y)), top = Math.max(0.3, fin(far.geo.boundingBox.max.y, 0.9));
      const low = typeof location !== 'undefined' && /[?&]q=low\b/.test(location.search);
      let sd = SA.seed; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
      const list = [], want = Math.round(SA.n * (low ? 0.8 : 1));
      const cols = d.colliders || [];
      for (let i = 0; i < want * 12 && list.length < want; i++) {
        const x = SA.c[0] + (r() * 2 - 1) * SA.r[0], z = SA.c[1] + (r() * 2 - 1) * SA.r[1];
        const k = sasaK263(x, z);
        if (!(r() < k * 0.95)) continue;
        let hit = false; for (const c of cols) { if (!c.low && Math.hypot(c.x - x, c.z - z) < c.r + 0.2) { hit = true; break; } }
        if (hit) continue;
        const s = SA.s[0] + r() * (SA.s[1] - SA.s[0]), ys = SA.yS[0] + r() * (SA.yS[1] - SA.yS[0]);
        list.push([x, fin(C.ground(x, z)) - base * s * ys, z, r() * 6.28, s, ys, (r() - 0.5) * 0.14, (r() - 0.5) * 0.14]);
      }
      const cells = new Map();
      for (const p of list) { const key = Math.floor(p[0] / 8) + ',' + Math.floor(p[2] / 8); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(p); }
      const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler();
      for (const L of cells.values()) {
        let cx = 0, cy = 0, cz = 0;
        for (const p of L) { cx += p[0]; cy += p[1]; cz += p[2]; }
        cx /= L.length; cy /= L.length; cz /= L.length;
        const lod = new THREE.LOD(); lod.name = 'Sasa263'; lod.position.set(cx, cy, cz);
        const level = (src, isCard) => {
          const im = new THREE.InstancedMesh(src.geo, src.mat, L.length);
          im.name = 'Sasa263'; im.castShadow = false; im.receiveShadow = true;
          L.forEach((p, i) => {
            E3.set(p[6], p[3], p[7]); Q4.setFromEuler(E3);
            const yk = isCard ? (top - base) / top : 1, y = isCard ? p[1] + base * p[4] * p[5] : p[1];
            M4.compose(P3.set(p[0] - cx, y - cy, p[2] - cz), Q4, S3.set(p[4], p[4] * p[5] * yk, p[4]));
            im.setMatrixAt(i, M4);
          });
          im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
          return im;
        };
        lod.addLevel(level(far, false), 0);
        if (card) lod.addLevel(level(card, true), SA.card);
        lod.addLevel(new THREE.Object3D(), 160);
        thicket.add(lod);
      }
      SW.n = list.length;
    }
    d.scene.add(thicket);
    WADE65.slow263 = (pos) => {
      if (pos !== hunter.pos || hunter.state !== 'move') return 1;
      const m = d.mount ? d.mount() : null, rv = d.river ? d.river() : null;
      if ((m && m.riding) || (rv && rv.aboard)) return 1;
      const k = footK263(sasaK263(pos.x, pos.z));
      SW.k = k;
      return k;
    };
  }
  function wadeTick(dt) {
    const k = SW.k; SW.k = 1;
    const on = k < 0.97 && hunter.state === 'move';
    if (!on) { SW.on = false; SW.rT = 0; return; }
    SW.t += dt; SW.rT -= dt;
    if (SW.rT <= 0) { SW.rT = SA.rustle * (0.8 + Math.random() * 0.4); C.sfxAt(hunter.pos.x, hunter.pos.z).brush?.(0.45 + 0.35 * (1 - k)); SW.rustles++; }
    if (!SW.on && Q.clock - SW.sayAt > SA.sayEvery) { SW.sayAt = Q.clock; SW.says++; d.toast?.(SA.say[0], SA.say[1]); }
    SW.on = true;
  }
  const CR = OIKAKU263.crest;
  let crestTexR = null, crests = null;
  if (R63) {
    const cg = new THREE.CylinderGeometry(1, 1, 1, 14, 16, true, 0, Math.PI);
    cg.rotateZ(Math.PI / 2);
    {
      const P = cg.attributes.position, N = P.count, col = new Float32Array(N * 4);
      for (let i = 0; i < N; i++) {
        const ax = P.getX(i), t = clamp(Math.abs(ax) * 2, 0, 1), k = Math.sqrt(Math.max(0, 1 - t * t * t));
        const y = P.getY(i) * k, z = P.getZ(i) * k;
        const wob = 0.75 + 0.25 * Math.sin(ax * 19 + 1.3) * Math.sin(ax * 7.1);
        P.setY(i, y * wob); P.setZ(i, z + (1 - 4 * ax * ax) * 0.55);
        const yy = clamp((P.getY(i) - 0.1) / 0.75, 0, 1), foot = yy * yy * (3 - 2 * yy), end = Math.sin(Math.PI * clamp(ax + 0.5, 0, 1));
        const a = foot * Math.pow(end, 0.6) * 0.9;
        col[i * 4] = 1; col[i * 4 + 1] = 1; col[i * 4 + 2] = 1; col[i * 4 + 3] = Number.isFinite(a) ? a : 0;
      }
      P.needsUpdate = true; cg.computeVertexNormals();
      cg.setAttribute('color', new THREE.BufferAttribute(col, 4));
    }
    crestTexR = crestTex(); crestTexR.repeat.set(1, 2.5);
    const cm = new THREE.MeshStandardMaterial({ color: 0xe9efee, map: crestTexR, vertexColors: true, transparent: true, depthWrite: false, roughness: 0.6, metalness: 0, emissive: 0x262e30 });
    cm.name = 'Crest263';
    const at = [];
    let sd = 2631; const rr = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (const z0 of CR.z) {
      let bx = NaN, bd = 0, x0 = NaN, x1 = NaN;
      for (let x = 3; x <= 13; x += 0.25) { const dp = depthAt(x, z0); if (dp > bd) { bd = dp; bx = x; } if (dp > CR.minDeep) { if (!(x0 <= x)) x0 = x; x1 = x; } }
      if (!(bd > CR.minDeep) || !Number.isFinite(bx + x0 + x1)) continue;
      const wide = clamp((x1 - x0) * 0.8, CR.len[0], CR.len[1] * 1.6), mid = (x0 + x1) / 2;
      for (let j = 0; j < CR.per; j++) {
        const z = z0 + j * CR.gap * (0.85 + rr() * 0.3), dp = depthAt(mid, z);
        if (!(dp > CR.minDeep * 0.8)) continue;
        const len = wide * (1 - j * 0.16) * (0.85 + rr() * 0.25);
        at.push([mid + (rr() - 0.5) * 0.9, fin(C.ground(mid, z)) + dp, z, len, CR.h * (1 - j * 0.15) * (0.8 + rr() * 0.4), (rr() - 0.5) * 0.24]);
      }
    }
    crests = new THREE.InstancedMesh(cg, cm, Math.max(1, at.length));
    crests.name = 'Crest263'; crests.castShadow = false; crests.receiveShadow = false; crests.renderOrder = 3;
    const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    at.forEach((a, i) => {
      Q4.setFromAxisAngle(UP, Math.atan2(OIKAKU262.water.u[0], OIKAKU262.water.u[1]) + a[5]);
      M4.compose(P3.set(a[0], a[1] - a[4] * 0.3, a[2]), Q4, S3.set(a[3], a[4], CR.w));
      crests.setMatrixAt(i, M4);
    });
    if (!at.length) crests.setMatrixAt(0, ZERO);
    crests.instanceMatrix.needsUpdate = true; crests.computeBoundingSphere();
    crests.userData.n = at.length;
    d.scene.add(crests);
  }
  function startTell(why, not = null) {
    const L = st260().last;
    const id = pickDen260(S.x, S.z, S.hx, S.hz, L, Math.random, not);
    const D = DENS260[id];
    Q.den = id; Q.pts = D.path; Q.x0 = S.x; Q.z0 = S.z; Q.s = 0; Q.len = routeLen260(S.x, S.z, D.path); Q.pace = D.pace; Q.runM = 0; Q.spent = false;
    Q.chase = chaseState260();
    Q.tellYaw = Math.atan2(D.path[0][0] - S.x, D.path[0][1] - S.z);
    if (Math.hypot(D.path[0][0] - S.x, D.path[0][1] - S.z) < 4 && D.path[1]) Q.tellYaw = Math.atan2(D.path[1][0] - S.x, D.path[1][1] - S.z);
    L.push(id); if (L.length > 4) L.shift();
    st260().chased = Math.min(9999, st260().chased + 1);
    Q.cur = { den: id, means: D.means, why, t0: Q.clock, tStag: -1, tHunter: -1, spent: false, bursts: 0, len: +Q.len.toFixed(1), from: [+S.x.toFixed(1), +S.z.toFixed(1)], hunterFrom: [+hunter.pos.x.toFixed(1), +hunter.pos.z.toFixed(1)] };
    runs.push(Q.cur); if (runs.length > 40) runs.shift();
    setS('oTell'); S.spd = 0; Q.tellN++;
    C.sfxAt().stagBark233?.(R61 ? OIKAKU261.call : 1.15);
    drop(S.x, S.z, R61 ? OIKAKU261.firstBlood : 1.4);
    d.particles?.burst('blood', bP.set(S.x, S.y + 1.9, S.z), 5, { speed: 1.5, up: 0.5, spread: 0.4 });
    d.log?.(`oikaku260 tell (${why}): for ${id} (${D.name}), ${Q.len.toFixed(0)} m at ${Q.pace} m/s`);
  }
  function arrive() {
    const D = DENS260[Q.den];
    S.x = D.at[0]; S.z = D.at[1]; S.spd = 0;
    if (Q.cur) { Q.cur.tStag = +(Q.clock - Q.cur.t0).toFixed(2); Q.cur.spent = Q.spent; Q.cur.bursts = Q.chase.bursts; }
    if (Q.spent) {
      st260().spent = Math.min(9999, st260().spent + 1);
      C.engage('cornered');
      d.banner?.('疲れ切った大角', '先回りされた大角は息も絶え絶えだ。予兆が遅く、怒らない', 2.6);
      C.sfxAt().stagGrunt233?.(0.8);
      d.log?.(`oikaku260 the stag at ${Q.den}: spent (the hunter first)`);
    } else {
      setS('oBed'); Q.hp0 = S.hp;
      S.facing = D.face;
      d.log?.(`oikaku260 the stag at ${Q.den} first: lies down (hp ${Math.round(S.hp)})`);
    }
  }
  function rise(why) {
    C.engage(why);
    S.rage = false; Q.pendingRage = true;
    d.banner?.('息を整えた大角', '寝屋で回復した大角が怒りに角を振りたてる', 2.6);
  }
  const calm = (dt, h) => {
    if (!Q.active || !S.alive) return false;
    const hx = h.pos.x, hz = h.pos.z;
    if (!MY.has(S.state)) {
      if (S.state === 'flee') { startTell('giveup', Q.den); return true; }
      setS(Math.hypot(S.x - Q.gx, S.z - Q.gz) > O.graze[2] + 3 ? 'oWalk' : 'oGraze');
    }
    const dist = S.dist, run = S.hv > T.runSpeed || !!(d.mount && d.mount() && d.mount().riding && d.mount().speed > 4);
    switch (S.state) {
      case 'oWalk': case 'oGraze': {
        let tx = Q.gx, tz = Q.gz;
        if (S.state === 'oGraze') {
          Q.wanderT -= dt;
          if (Q.wanderT <= 0) { Q.wanderT = 4 + Math.random() * 5; const a = Math.random() * 6.28, r = Math.random() * O.graze[2]; Q.wx = Q.gx + Math.cos(a) * r; Q.wz = Q.gz + Math.sin(a) * r; }
          tx = fin(Q.wx, Q.gx); tz = fin(Q.wz, Q.gz);
        }
        const dl = Math.hypot(tx - S.x, tz - S.z);
        if (dl > 0.8 && (S.state === 'oWalk' || Q.wanderT < 2.5)) {
          C.turnTo(tx, tz, dt, 1.6);
          const v = S.state === 'oWalk' ? T.walk * 1.3 : T.walk * 0.6, nx = S.x + Math.sin(S.facing) * v * dt, nz = S.z + Math.cos(S.facing) * v * dt;
          if (Number.isFinite(nx + nz)) { S.x = nx; S.z = nz; S.spd = v; }
        } else S.spd = 0;
        if (S.state === 'oWalk' && Math.hypot(Q.gx - S.x, Q.gz - S.z) < O.graze[2]) setS('oGraze');
        if (!Q.wounded && S.hp >= S.maxHp - 0.5) { S.hp = Math.round(S.maxHp * O.hpShare); Q.wounded = true; }
        if (h.state !== 'dead' && !S.hold && (dist < O.startle || (run && dist < O.startleRun))) startTell(run ? 'run' : 'near');
        break;
      }
      case 'oTell': {
        S.spd = 0;
        if (S.t >= TELL) { setS('oFlee'); C.sfxAt().stagGallop233?.(1.0, 2.0); C.burst('dust', S.x, S.y + 0.1, S.z, 12, { speed: 3, up: 1.2, spread: 1.0 }); }
        break;
      }
      case 'oFlee': {
        pathAt260(Q.x0, Q.z0, Q.pts, Q.s, pt);
        const beh = behind260(S.x, S.z, pt.dx, pt.dz, hx, hz);
        const mul = chaseTick260(Q.chase, dt, beh, dist);
        const ramp = Math.min(1, 0.45 + S.t * 0.9);
        const Dn = DENS260[Q.den];
        let v;
        if (R61) v = fleeSpeed261(Q.pace, mul, ramp, raceK261(S.x, S.z, depthAt(S.x, S.z)) > 0 || (!!Dn.ford && depthAt(S.x, S.z) > 0.45), R63 ? OIKAKU263.bar.ford : OIKAKU261.bar.ford);
        else {
          v = Q.pace * mul * ramp;
          if (Dn.swim && depthAt(S.x, S.z) > 0.45) v = Math.min(v, Dn.swim * mul);
        }
        Q.s += v * dt; Q.runM += v * dt;
        pathAt260(Q.x0, Q.z0, Q.pts, Q.s, pt);
        S.x = pt.x; S.z = pt.z; S.spd = v;
        const f = Math.atan2(pt.dx, pt.dz); if (Number.isFinite(f)) S.facing = wrap(S.facing + clamp(wrap(f - S.facing), -6 * dt, 6 * dt));
        if (Q.runM >= B.every) { Q.runM -= B.every; drop(S.x, S.z, 1); }
        if (depthAt(S.x, S.z) > 0.12 && Math.random() < dt * 10) C.burst('spray', S.x, S.y + 0.2, S.z, 3, { speed: 2.5, up: 2.2, spread: 0.6 });
        else if (Math.random() < dt * 5) C.burst('dust', S.x, S.y + 0.05, S.z, 2, { speed: 1.5, up: 0.6, spread: 0.5 });
        const D = DENS260[Q.den];
        if (!Q.spent && atDen(h, D) && h.state !== 'dead') { Q.spent = true; if (Q.cur) Q.cur.tHunter = +(Q.clock - Q.cur.t0).toFixed(2); d.log?.('oikaku260 the hunter at ' + Q.den + ' first'); }
        if (mul > 1 && Q.chase.bursts && !Q.saidBurst) { Q.saidBurst = true; C.sfxAt().stagSnort233?.(1.0); }
        if (pt.end || Q.s >= Q.len) arrive();
        break;
      }
      case 'oBed': {
        S.spd = 0;
        S.hp = bedHeal260(Q.hp0, S.maxHp, S.t);
        if (Q.cur && Q.cur.tHunter < 0 && atDen(h, DENS260[Q.den])) Q.cur.tHunter = +(Q.clock - Q.cur.t0).toFixed(2);
        if (h.state !== 'dead' && dist < O.bed.wakeR) { rise('surprise'); break; }
        if (S.t >= O.bed.t) { setS('oWait'); d.log?.('oikaku260 up from the bed, hp ' + Math.round(S.hp)); }
        break;
      }
      case 'oWait': {
        S.spd = 0; C.turnTo(hx, hz, dt, 1.4);
        if (Q.cur && Q.cur.tHunter < 0 && atDen(h, DENS260[Q.den])) Q.cur.tHunter = +(Q.clock - Q.cur.t0).toFixed(2);
        if (h.state !== 'dead' && dist < O.bed.wakeR + 6) rise('surprise');
        break;
      }
    }
    if (dist > O.leave.far && S.state !== 'oFlee' && S.state !== 'oTell') { Q.awayT += dt; if (Q.awayT > O.leave.t) { Q.awayT = 0; Q.den = null; Q.spent = false; Q.refled = 0; S.hp = Math.max(S.hp, Math.round(S.maxHp * O.hpShare)); setS('oWalk'); d.log?.('oikaku260 he went off: the stag walks back to its grazing'); } }
    else Q.awayT = 0;
    S.y = fin(C.ground(S.x, S.z), S.y);
    return true;
  };
  const q = {
    calm,
    pose(st, t, Tg, look) {
      switch (st) {
        case 'oGraze': if (S.spd > 0.1) Tg.neckP = 0.08; else { Tg.neckP = 1.0 + 0.06 * Math.sin(S.clock * 1.3); Tg.headP = 0.55 + 0.08 * Math.max(0, Math.sin(S.clock * 7)); Tg.lean = 0.08; Tg.fl = -0.1; Tg.fr = -0.08; } Tg.fsp = 0; break;
        case 'oWalk': Tg.neckP = 0.08; break;
        case 'oTell': {
          const yaw = clamp(wrap(Q.tellYaw - S.facing), -O.headMax, O.headMax), u = ss(0, 0.25, t), call = Math.sin(clamp((t - 0.25) / 0.4, 0, 1) * Math.PI);
          Tg.neckP = -0.45 * u; Tg.neckY = yaw * u; Tg.headP = -0.15 * u - 0.35 * call; Tg.headR = 0.12 * yaw * u; Tg.tailP = 0.95 * u; Tg.lean = -0.04 * u;
          if (t < 0.35) { const k = Math.sin(clamp(t / 0.35, 0, 1) * Math.PI); Tg.fr = -0.45 * k; Tg.frk = 0.8 * k; }
          break;
        }
        case 'oFlee': Tg.neckP = -0.12; Tg.tailP = 0.85; Tg.headR = 0.06 * Math.sin(S.clock * 3); break;
        case 'oBed': {
          const u = ss(0, 0.8, t);
          Tg.crouch = 3.0 * u; Tg.fl = -1.25 * u; Tg.flk = 2.1 * u; Tg.fr = -1.2 * u; Tg.frk = 2.0 * u; Tg.hl = 1.1 * u; Tg.hlk = -1.9 * u; Tg.hr = 1.05 * u; Tg.hrk = -1.85 * u;
          Tg.neckP = -0.15 * u + 0.05 * Math.sin(S.clock * 2.6); Tg.neckY = 0.35 * Math.sin(S.clock * 0.4) * u; Tg.headP = 0.1; Tg.lean = 0.02 * Math.sin(S.clock * 2.6); Tg.tailP = 0.1;
          break;
        }
        case 'oWait': Tg.neckP = -0.25; Tg.headP = -0.1; Tg.neckY = look; Tg.tailP = 0.7; break;
      }
    },
    slow(which) { return Q.active && S.engaged && Q.den ? spentMul260(Q.spent, which) : 1; },
    noRage() { return Q.active && !!Q.den && Q.spent && S.engaged; },
    struck() {
      if (!Q.active || !S.alive) return false;
      const s = S.state;
      if (s === 'oGraze' || s === 'oWalk') { startTell('struck'); return true; }
      if (s === 'oTell' || s === 'oFlee') return true;
      if (s === 'oBed') {
        if (Q.refled < O.bed.refleeN) { Q.refled++; startTell('bed', Q.den); return true; }
        rise('struck'); return true;
      }
      if (s === 'oWait') { rise('struck'); return true; }
      return false;
    },
    free() { return Q.active && !!Q.den; },
    drops() { const a = Q.killDrops; Q.killDrops = []; return a; },
    info() {
      Q.killInfo.oik260 = Q.active; Q.killInfo.spent = Q.active && Q.spent;
      if (Q.active) { Q.killDrops = oikakuDrops260(Q.spent); st260().kills = Math.min(9999, st260().kills + 1); if (Q.cur) Q.cur.kill = Q.clock - Q.cur.t0; }
      return Q.killInfo;
    },
  };
  HOOK233.q = q;
  const MOOR = { x: O.moor[0], z: O.moor[1], yaw: O.moor[2] };
  const RC = OIKAKU261.race;
  function race(dt) {
    const p = hunter.pos;
    Q.raceK = 0;
    if (hunter.state === 'dead' || !(p.z > RC.z0 - 30 && p.z < RC.z1 + 30)) return;
    Q.sprayT -= dt;
    if (Q.sprayT <= 0) {
      const SP = OIKAKU262.spray, zr = R62 ? SP.near : 18;
      Q.sprayT = R62 ? SP.every : RC.spray;
      const z = clamp(p.z + (Math.random() - 0.5) * 2 * zr, RC.z0 + 3, RC.z1 - 3), x = 6.5 + Math.random() * 3.5, dp = depthAt(x, z);
      if (dp > 0.7) C.burst('spray', x, fin(C.ground(x, z)) + dp, z, R62 ? SP.n : 3, R62 ? { speed: 2.4, up: 2.1, spread: 1.2 } : { speed: 1.8, up: 1.5, spread: 0.9 });
    }
    const px = Q.rpx; Q.rpx = p.x;
    if (p.z <= RC.z0 || p.z >= RC.z1 || p.x <= RC.x0) return;
    const rv = d.river ? d.river() : null, m = d.mount ? d.mount() : null;
    if ((rv && rv.aboard) || (m && m.riding)) return;
    const k = raceK261(p.x, p.z, depthAt(p.x, p.z));
    if (!(k > 0)) return;
    Q.raceK = k; Q.raceT += dt;
    const sx = p.x - px, held = sx > 0 && sx < 1 ? px + sx * (1 - OIKAKU261.hold * k) : p.x;
    const nx = held - RC.west * k * dt, nz = p.z + RC.down * k * dt;
    if (Number.isFinite(nx + nz)) { p.x = nx; p.z = nz; Q.rpx = nx; }
    if (k > (R62 ? OIKAKU262.sayK : 0.5) && Q.clock - Q.raceSaid > RC.sayEvery) {
      Q.raceSaid = Q.clock; Q.raceSays++;
      if (R62) C.sfxAt(p.x, p.z).critSplash219?.(0.9, true);
      d.toast?.('崖下の早瀬に押し戻される', '泳いでも歩いても渡れない。対岸の砂利州へは舟で');
      d.log?.('oikaku261 the race sets him back at ' + p.x.toFixed(1) + ', ' + p.z.toFixed(1));
    }
  }
  const LZ = OIKAKU261.lens, LS = { on: false, key: 0, t: 0, acc: 0, n: 0, framed: 0, offY: false, lk: 0, leans: 0 }, HP = new THREE.Vector3(), HL = new THREE.Vector3();
  function lookLean(look) {
    if (!R62 || !look || !(LS.lk > 0.002)) return 0;
    C.headPoint(HL);
    if (!Number.isFinite(HL.x + HL.y + HL.z)) return 0;
    look.lerp(HL, LS.lk);
    if (LS.lk > 0.3 && !LS.leant) { LS.leant = true; LS.leans++; }
    if (LS.lk < 0.05) LS.leant = false;
    return LS.lk;
  }
  function lens(cam, dt) {
    if (!R61 || !cam || !(dt > 0)) return;
    if (R62) { LS.lk += ((LS.on && LS.offY ? OIKAKU262.lens.lean : 0) - LS.lk) * (1 - Math.exp(-OIKAKU262.lens.ease * dt)); if (!Number.isFinite(LS.lk)) LS.lk = 0; }
    if (!(Q.active && S.alive && S.state === 'oTell')) { LS.on = false; LS.offY = false; return; }
    if (LS.key !== Q.tellN) {
      LS.key = Q.tellN; LS.on = !cam.lock && hunter.state !== 'dead' && S.dist < LZ.near; LS.t = 0; LS.acc = fin(cam.turnAcc); LS.offY = false;
      if (LS.on) LS.n++;
    }
    if (!LS.on) return;
    LS.t += dt;
    if (cam.lock || LS.t > LZ.hold || fin(cam.turnAcc) - LS.acc > LZ.letGo) { LS.on = false; return; }
    C.headPoint(HP); HP.project(d.camera);
    if (!Number.isFinite(HP.x + HP.y + HP.z)) return;
    const offX = !(HP.z < 1) || Math.abs(HP.x) > LZ.ndcX, high = HP.z < 1 && HP.y > LZ.ndcY, low = R62 && HP.z < 1 && HP.y < OIKAKU262.lens.ndcLow;
    LS.offY = R62 && (LS.offY || (HP.z < 1 && (HP.y > 0.95 || HP.y < -0.95)));
    if (!offX && !high && !low) { LS.framed++; return; }
    const k = 1 - Math.exp(-LZ.ease * dt), m = LZ.rate * dt;
    if (offX) {
      const want = Math.atan2(hunter.pos.x - S.x, hunter.pos.z - S.z), e = wrap(want - (cam.yaw + fin(cam.occSwing)));
      const ny = cam.yaw + clamp(e * k, -m, m);
      if (Number.isFinite(ny)) cam.yaw = ny;
    }
    const tp = cam.pitch > LZ.pitch + 0.01 ? LZ.pitch : high ? LZ.low : cam.pitch;
    if ((high || !(HP.z < 1)) && cam.pitch > tp) {
      const np = cam.pitch + clamp((tp - cam.pitch) * Math.max(k, 0.25), -m, m);
      if (Number.isFinite(np)) cam.pitch = np;
    }
    if (low && cam.pitch < OIKAKU262.lens.up) {
      const np = cam.pitch + clamp((OIKAKU262.lens.up - cam.pitch) * Math.max(k, 0.25), -m, m);
      if (Number.isFinite(np)) cam.pitch = np;
    }
  }
  const BB = OIKAKU262.bar, BV = { on: false, k: 0, add: 0, hi: false, n: 0, t: 0 };
  function barView(cam, dt) {
    if (!R62 || !cam || !(dt > 0)) return;
    const rv = d.river ? d.river() : null, p = hunter.pos;
    const on = hunter.state !== 'dead' && !(rv && rv.aboard) && onBar262(p.x, p.z, p.y, fin(DENS260.bar.y, p.y));
    if (on && !BV.on) BV.n++;
    BV.on = on;
    if (on) BV.t += dt;
    BV.k += ((on ? 1 : 0) - BV.k) * (1 - Math.exp(-BB.ease * dt));
    if (!Number.isFinite(BV.k)) BV.k = 0;
    if (BV.k > 0.01 && !LS.on) {
      const A = R63 ? OIKAKU263.bar.arc : BB.arc, mid = (A[0] + A[1]) / 2, half = (A[1] - A[0]) / 2, e = wrap(fin(cam.yaw) - mid);
      if (Math.abs(e) > half) {
        const to = mid + Math.sign(e) * half, ny = cam.lock && BV.k > 0.5 ? to : to + wrap(cam.yaw - to) * Math.exp(-BB.turn * BV.k * dt);
        if (Number.isFinite(ny)) cam.yaw = ny;
      }
    }
    const sy = Math.sin(fin(cam.yaw) + fin(cam.occSwing));
    BV.hi = on && sy > (BV.hi ? 0.05 : 0.2);
    const goal = on && !LS.on ? (BV.hi ? BB.high : BB.pitch) : 0;
    const want = Math.max(0, goal - (cam.pitch - BV.add));
    const na = BV.add + (want - BV.add) * (1 - Math.exp(-3 * dt));
    if (Number.isFinite(na) && Number.isFinite(cam.pitch)) { cam.pitch += na - BV.add; BV.add = na; }
  }
  const barLift = () => (R62 ? 1 + (BB.lift - 1) * BV.k : 1);
  const barHemi = () => (R62 ? 1 + BB.hemi * BV.k : 1);
  const SN = OIKAKU262.sound;
  function voice(dt) {
    if (!Q.active || !S.alive) { Q.strideM = 0; return; }
    const near = S.dist < SN.far, dp = depthAt(S.x, S.z);
    if (S.state === 'oFlee') {
      const v = fin(S.spd);
      Q.strideM += v * dt;
      if (Q.strideM >= SN.stride) {
        Q.strideM = Q.strideM > 2 * SN.stride ? 0 : Q.strideM - SN.stride;
        Q.hoofI = (Q.hoofI + 1) & 3;
        if (near) { const w = dp > 0.12; C.sfxAt().hoof238?.(clamp(v / 7, 0.35, 1), w ? 'water' : 'gravel', dp, Q.hoofI); Q.snd.hoof++; if (w) Q.snd.water++; }
      }
      Q.splashT -= dt;
      if (dp > 0.4 && Q.splashT <= 0) {
        Q.splashT = SN.splash * (0.8 + Math.random() * 0.4);
        if (near) { C.sfxAt().critSplash219?.(clamp(0.6 + dp * 0.5, 0.6, 1.2), dp > 0.7); Q.snd.splash++; }
      }
    } else Q.strideM = 0;
    Q.breathT -= dt;
    if (Q.breathT > 0) return;
    if (S.state === 'oBed') {
      Q.breathT = SN.bed * (0.85 + Math.random() * 0.3);
      if (near) { C.sfxAt().breath75?.(1.3); Q.snd.breath++; }
    } else if (Q.spent && S.engaged && !SN.quiet.test(S.state)) {
      Q.breathT = SN.breath * (0.85 + Math.random() * 0.3);
      if (near) { C.sfxAt().pant110?.(0.8, 3); Q.snd.pant++; }
    } else Q.breathT = 0.3;
  }
  function tick(dt) {
    if (!(dt > 0)) return;
    Q.clock += dt;
    if (R61) race(dt);
    if (R62) voice(dt);
    if (R63) {
      wadeTick(dt);
      if (crestTexR) { const o = (Q.clock * CR.drift) % 1; if (Number.isFinite(o)) crestTexR.offset.x = o; }
    }
    if (Q.cur && Q.cur.tHunter < 0 && Q.den && Q.clock - Q.cur.t0 < 120 && atDen(hunter, DENS260[Q.den])) Q.cur.tHunter = +(Q.clock - Q.cur.t0).toFixed(2);
    Q.checkT -= dt;
    if (Q.checkT <= 0) {
      Q.checkT = 0.5;
      const was = Q.active;
      Q.active = due260(G.quests);
      if (Q.active && !was) { Q.den = null; Q.spent = false; Q.refled = 0; Q.wounded = false; d.log?.('oikaku260 the slip is taken: the wounded stag'); }
      if (!Q.active && was && S.alive && !S.engaged) { Q.den = null; if (MY.has(S.state)) setS('walk'); }
      if (Q.active && !st260().told) {
        const m = d.map ? d.map() : null;
        if (m && m.addMark) { for (const id of DEN_IDS260) m.addMark('oik:' + id, DENS260[id].at[0], DENS260[id].at[1], 'told'); }
        st260().told = 1; d.saveGame?.('oikaku260 told');
      }
      const rv = d.river ? d.river() : null;
      if (Q.active && rv && rv.B && !rv.aboard && hunter.pos.z > 150 && hunter.pos.z < 190 && !Q.moored) {
        const dB = Math.hypot(rv.B.x - MOOR.x, rv.B.z - MOOR.z), dH = Math.hypot(hunter.pos.x - MOOR.x, hunter.pos.z - MOOR.z), dHB = Math.hypot(hunter.pos.x - rv.B.x, hunter.pos.z - rv.B.z);
        if (dB > 6 && dH > 22 && dHB > 25) { rv.place(MOOR.x, MOOR.z, MOOR.yaw); Q.moored = true; d.log?.('oikaku260 the ferryman\'s canoe tied at the strip'); }
      }
      if (hunter.pos.z < 30) Q.moored = false;
      if (arrow) arrow.visible = Q.active && S.alive;
      bloodAge();
    }
    if (Q.pendingRage && S.engaged) { Q.pendingRage = false; C.enrage(); }
  }
  const objF = { text: '', target: null, label: '' };
  function objective(lootLeft) {
    if (!Q.active || !S.alive || hunter.state === 'dead') return null;
    if (S.engaged) return null;
    const s = S.state;
    if (s === 'oTell') { objF.text = '大角が頭と耳を向けた！' + sm('向けた先が寝屋だ。砂州なら舟、岩棚なら鉤縄、笹藪なら馬で先回り'); objF.target = null; return objF; }
    if (s === 'oFlee') {
      objF.text = (Q.spent ? '先に着いた。寝屋で待ち伏せる' : '大角が逃げた') + sm(Q.spent ? '疲れ切った大角が来る' : '血の跡を追えば引き離される。寝屋へ先回りしろ'); objF.target = null; return objF;
    }
    if (s === 'oBed') { objF.text = '大角が寝屋で伏せた' + sm('息を整えている。起きれば怒っている'); objF.target = null; return objF; }
    if ((s === 'oGraze' || s === 'oWalk') && S.dist < 60) { objF.text = '肩に折れ矢の大角' + sm('驚かせると寝屋へ逃げる。逃げる前の頭の向きと鳴き声、血の跡を見ろ'); objF.target = null; return objF; }
    return null;
  }
  function chain(b0) {
    if (!b0 || b0.__oikaku260) return;
    b0.__oikaku260 = true;
    const b = { update: b0.update, objective: b0.objective };
    b0.update = (dt) => { b.update(dt); tick(dt); };
    b0.objective = (l) => objective(l) || b.objective(l);
  }
  const api = {
    Q, runs, chain, q, blood, beds, arrow, lens, barView, barLift, barHemi, lookLean, thicket, crests,
    get active() { return Q.active; },
    info: () => ({ active: Q.active, state: S.state, den: Q.den, s: +Q.s.toFixed(1), len: +Q.len.toFixed(1), spent: Q.spent, refled: Q.refled, hp: Math.round(S.hp), maxHp: S.maxHp, rage: S.rage, engaged: S.engaged, x: +S.x.toFixed(2), z: +S.z.toFixed(2), drops: bDrops, clock: +Q.clock.toFixed(2), bursts: Q.chase.bursts, save: { ...st260() }, moored: Q.moored,
      r261: R61, wet: bWet, raceK: +Q.raceK.toFixed(2), raceT: +Q.raceT.toFixed(2), lens: { n: LS.n, on: LS.on, framed: LS.framed, leans: LS.leans, lk: +LS.lk.toFixed(2) }, spd: +fin(S.spd).toFixed(2),
      r262: R62, raceSays: Q.raceSays, snd: { ...Q.snd }, bar: { on: BV.on, k: +BV.k.toFixed(2), add: +BV.add.toFixed(2), hi: BV.hi, n: BV.n },
      r263: R63, sasa: { clumps: SW.n, wadeT: +SW.t.toFixed(2), says: SW.says, rustles: SW.rustles, on: SW.on }, crests: crests ? crests.userData.n : 0 }),
    force(id) {
      if (!Q.active || !S.alive || !DENS260[id]) return 'no';
      const keep = st260().last.slice();
      startTell('test');
      const D = DENS260[id];
      Q.den = id; Q.pts = D.path; Q.len = routeLen260(Q.x0, Q.z0, D.path); Q.pace = D.pace;
      Q.tellYaw = Math.atan2(D.path[0][0] - S.x, D.path[0][1] - S.z);
      if (Math.hypot(D.path[0][0] - S.x, D.path[0][1] - S.z) < 4 && D.path[1]) Q.tellYaw = Math.atan2(D.path[1][0] - S.x, D.path[1][1] - S.z);
      keep.push(id); st260().last = keep.slice(-4);
      if (Q.cur) { Q.cur.den = id; Q.cur.means = D.means; Q.cur.len = +Q.len.toFixed(1); }
      return id;
    },
    home() { if (!S.alive) return false; S.engaged = false; S.rage = false; Q.den = null; Q.spent = false; Q.refled = 0; stag.place(Q.gx, Q.gz, 0); setS('oGraze'); S.hp = Math.round(S.maxHp * O.hpShare); return true; },
    MEANS: MEANS260,
    trait: () => { const t = d.traits ? d.traits() : null; return t ? { dis: { ...t.dis }, tally: { ...t.tally } } : null; },
  };
  if (typeof window !== 'undefined') window.__oikaku260 = api;
  console.info('[oikaku260] ready: arrow ' + !!arrow + ', beds ' + beds.children.length + ', blood ' + B.n);
  return api;
}
