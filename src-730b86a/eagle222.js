import * as THREE from 'three';
import { blow252 } from './fix252.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { EASE345, loss345, part345 } from './set345.js';
import { FX229 } from './armor229-data.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft, traitOf } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { SOURCE } from './craft.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223, signTick225, signHeld225 } from './boss223.js';
import { EAGLE222, EAGLE_ICONS, EAGLE_SOURCE, EAGLE_IDS, rollEagleDrops, windAirMul222, circlePoint222, divePoint222, lineClear222, skinWeights222, RIG222, HINT222, hiddenEagle222, EAGLE223, stallBearing223, skyPitch223 } from './eagle222-data.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { atHome299 } from './home299.js';
export { EAGLE222, EAGLE_ICONS, hiddenEagle222 };
if (EAGLE222.on) Object.assign(SOURCE, EAGLE_SOURCE);
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
async function loadGlb(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) {
    console.info('[eagle222] ' + url + ' not used: ' + (e && e.message));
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
function shadowTex() {
  return canvasTex(256, 128, (g, w, h) => {
    g.filter = 'blur(5px)';
    g.fillStyle = 'rgba(0,0,0,1)';
    g.beginPath();
    g.moveTo(w * 0.5, h * 0.18);
    g.quadraticCurveTo(w * 0.3, h * 0.28, w * 0.04, h * 0.42); g.lineTo(w * 0.06, h * 0.52);
    g.quadraticCurveTo(w * 0.3, h * 0.58, w * 0.44, h * 0.6); g.lineTo(w * 0.4, h * 0.88); g.lineTo(w * 0.6, h * 0.88); g.lineTo(w * 0.56, h * 0.6);
    g.quadraticCurveTo(w * 0.7, h * 0.58, w * 0.94, h * 0.52); g.lineTo(w * 0.96, h * 0.42);
    g.quadraticCurveTo(w * 0.7, h * 0.28, w * 0.5, h * 0.18);
    g.fill(); g.fill();
    g.filter = 'none';
    const rg = g.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, h * 0.42);
    rg.addColorStop(0, 'rgba(0,0,0,0.95)'); rg.addColorStop(0.6, 'rgba(0,0,0,0.6)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  });
}
function laneTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.3, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.5, 'rgba(0,0,0,1)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, 'rgba(255,255,255,1)'); fade.addColorStop(0.12, 'rgba(255,255,255,0)'); fade.addColorStop(0.88, 'rgba(255,255,255,0)'); fade.addColorStop(1, 'rgba(255,255,255,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
  });
}
function laneTex223() {
  return canvasTex(128, 512, (g, w, h) => {
    let sd = 2231; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, 'rgba(30,26,14,0)'); gr.addColorStop(0.08, 'rgba(30,26,14,0.55)'); gr.addColorStop(0.18, 'rgba(52,46,26,0.75)');
    gr.addColorStop(0.28, 'rgba(118,108,68,0.74)'); gr.addColorStop(0.5, 'rgba(140,128,84,0.8)'); gr.addColorStop(0.72, 'rgba(118,108,68,0.74)');
    gr.addColorStop(0.82, 'rgba(52,46,26,0.75)'); gr.addColorStop(0.92, 'rgba(30,26,14,0.55)'); gr.addColorStop(1, 'rgba(30,26,14,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 320; i++) {
      const x = w * (0.16 + 0.68 * r()), y = r() * h, len = 18 + r() * 80, lt = r() < 0.55;
      g.strokeStyle = lt ? `rgba(196,182,128,${(0.3 + 0.4 * r()).toFixed(2)})` : `rgba(58,50,28,${(0.3 + 0.4 * r()).toFixed(2)})`;
      g.lineWidth = 0.8 + r() * 1.8;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y + len); g.stroke();
    }
    const fade = g.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, 'rgba(255,255,255,1)'); fade.addColorStop(0.08, 'rgba(255,255,255,0)'); fade.addColorStop(0.92, 'rgba(255,255,255,0)'); fade.addColorStop(1, 'rgba(255,255,255,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
  });
}
function featherTex() {
  return canvasTex(64, 256, (g, w, h) => {
    let sd = 2221; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    g.fillStyle = '#7a5c40';
    g.beginPath(); g.moveTo(w * 0.5, h * 0.02); g.quadraticCurveTo(w * 0.98, h * 0.3, w * 0.8, h * 0.86); g.lineTo(w * 0.52, h * 0.95); g.lineTo(w * 0.2, h * 0.84); g.quadraticCurveTo(w * 0.1, h * 0.3, w * 0.5, h * 0.02); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let y = 14; y < h * 0.92; y += 22 + r() * 6) { g.fillStyle = 'rgba(38,26,16,0.85)'; g.fillRect(0, y, w, 7 + r() * 4); }
    g.fillStyle = 'rgba(220,205,180,0.35)'; g.fillRect(0, h * 0.86, w, h * 0.14);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(20,14,8,${(0.2 + r() * 0.3).toFixed(2)})`; g.beginPath(); const y = r() * h; g.moveTo(w * 0.5, y); g.lineTo(r() < 0.5 ? 0 : w, y - 10 - r() * 14); g.stroke(); }
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 14; i++) { const y = r() * h * 0.85, sx = r() < 0.5 ? 0 : w; g.beginPath(); g.moveTo(sx, y); g.lineTo(w * 0.5 + (sx ? 4 : -4), y + 4); g.lineTo(sx, y + 6 + r() * 6); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#e8dcc4'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.5, h); g.lineTo(w * 0.5, h * 0.04); g.stroke();
  });
}
function streakTex() {
  return canvasTex(128, 256, (g, w, h) => {
    let sd = 4401; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 26; i++) {
      const x = w * (0.15 + 0.7 * r()), len = h * (0.25 + 0.75 * r()), wd = 2 + r() * 9;
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, 'rgba(238,236,226,0.95)'); gr.addColorStop(0.6, 'rgba(225,222,210,0.55)'); gr.addColorStop(1, 'rgba(220,216,204,0)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - wd / 2, 0); g.quadraticCurveTo(x + (r() - 0.5) * 10, len * 0.5, x + (r() - 0.5) * 6, len); g.quadraticCurveTo(x + wd / 2 + (r() - 0.5) * 8, len * 0.5, x + wd / 2, 0); g.fill();
    }
    const top = g.createLinearGradient(0, 0, 0, h * 0.12); top.addColorStop(0, 'rgba(240,238,230,0.9)'); top.addColorStop(1, 'rgba(240,238,230,0)');
    g.fillStyle = top; g.fillRect(w * 0.1, 0, w * 0.8, h * 0.12);
  });
}
function stainTex() {
  return canvasTex(128, 128, (g, w, h) => {
    let sd = 5121; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 18; i++) {
      const x = w / 2 + (r() - 0.5) * w * 0.5, y = h / 2 + (r() - 0.5) * h * 0.5, rr = 6 + r() * 26;
      const gr = g.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, 'rgba(58,14,8,0.55)'); gr.addColorStop(1, 'rgba(58,14,8,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
}
export async function createEagle222(d) {
  const T = EAGLE222;
  if (!T.on) return null;
  const gl = await loadGlb('assets/models/eagle222.glb');
  const srcMesh = gl ? gl.scene.getObjectByName('Eagle222Body') : null;
  if (!srcMesh || !srcMesh.isMesh || !srcMesh.geometry || !srcMesh.geometry.attributes.position) { console.info('[eagle222] no model: no eagle'); return null; }
  const deerG = await loadGlb('assets/models/deer.glb');
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const K = T.span;
  const BODY_H = RIG222.body[1] * K;
  const HIP_D = (RIG222.body[1] - RIG222.leg[1]) * K, LEG_L = RIG222.leg[1] * K;
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const geo = srcMesh.geometry.clone();
  srcMesh.updateMatrixWorld(true);
  geo.applyMatrix4(srcMesh.matrixWorld);
  const pos = geo.attributes.position, nv = pos.count;
  const si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), wo = [0, 1, 0, 0, 0, 0];
  for (let i = 0; i < nv; i++) {
    skinWeights222(pos.getX(i), pos.getY(i), pos.getZ(i), wo);
    si[i * 4] = wo[0]; sw[i * 4] = wo[1]; si[i * 4 + 1] = wo[2]; sw[i * 4 + 1] = wo[3]; si[i * 4 + 2] = wo[4]; sw[i * 4 + 2] = wo[5];
  }
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  geo.scale(K, K, K);
  geo.computeBoundingSphere();
  const mat = (Array.isArray(srcMesh.material) ? srcMesh.material[0] : srcMesh.material).clone();
  mat.name = 'Eagle222 Plumage';
  for (const k of ['map', 'normalMap']) if (mat[k]) mat[k].anisotropy = 8;
  if ('metalness' in mat) { mat.metalness = 0; mat.roughness = 0.8; }
  if (mat.emissive) mat.emissive.setRGB(0, 0, 0);
  flashPrep235(mat);
  const V = (a) => new THREE.Vector3(a[0] * K, a[1] * K, a[2] * K);
  const mkBone = (name, at, parentAt) => { const b = new THREE.Bone(); b.name = 'E222_' + name; b.position.copy(V(at)).sub(parentAt ? V(parentAt) : new THREE.Vector3()); return b; };
  const R = RIG222, mirror = (a) => [-a[0], a[1], a[2]];
  const bBody = mkBone('Body', R.body, null), bHead = mkBone('Head', R.head, R.body);
  const bShL = mkBone('ShoulderL', R.shoulder, R.body), bWrL = mkBone('WristL', R.wrist, R.shoulder);
  const bShR = mkBone('ShoulderR', mirror(R.shoulder), R.body), bWrR = mkBone('WristR', mirror(R.wrist), mirror(R.shoulder));
  const bTail = mkBone('Tail', R.tail, R.body), bLegL = mkBone('LegL', R.leg, R.body), bLegR = mkBone('LegR', mirror(R.leg), R.body);
  bBody.add(bHead, bShL, bShR, bTail, bLegL, bLegR); bShL.add(bWrL); bShR.add(bWrR);
  const bones = [bBody, bHead, bShL, bWrL, bShR, bWrR, bTail, bLegL, bLegR];
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.name = 'Eagle222 Body';
  mesh.add(bBody);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const root = new THREE.Group(); root.name = 'Eagle222';
  const bank = new THREE.Group(); bank.position.y = BODY_H;
  const tilt = new THREE.Group();
  mesh.position.y = -BODY_H;
  tilt.add(mesh); bank.add(tilt); root.add(bank);
  d.scene.add(root);
  const plane = new THREE.PlaneGeometry(1, 1); plane.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex(), color: 0x000000, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  shadowMat.name = 'Eagle222 Shadow';
  const shadow = new THREE.Mesh(plane, shadowMat); shadow.name = 'Eagle222 Shadow'; shadow.renderOrder = 2; shadow.frustumCulled = false; shadow.visible = false;
  d.scene.add(shadow);
  const ON223 = EAGLE223.on, LNV = 17;
  const laneMat = ON223
    ? new THREE.MeshStandardMaterial({ map: laneTex223(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
    : new THREE.MeshBasicMaterial({ map: laneTex(), color: 0x000000, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  laneMat.name = 'Eagle222 Lane';
  let laneGeo = plane;
  if (ON223) {
    laneGeo = new THREE.BufferGeometry();
    const ix = [];
    for (let j = 0; j < LNV - 1; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    const nrm = new Float32Array(LNV * 9);
    for (let i = 0; i < LNV * 3; i++) nrm[i * 3 + 1] = 1;
    laneGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LNV * 9), 3));
    laneGeo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    laneGeo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(LNV * 6), 2));
    laneGeo.setIndex(ix);
  }
  const lane = new THREE.Mesh(laneGeo, laneMat); lane.name = 'Eagle222 Lane'; lane.renderOrder = 2; lane.frustumCulled = false; lane.visible = false; lane.receiveShadow = ON223;
  d.scene.add(lane);
  const [EX, EZ] = T.eyrie;
  const EY = ground(EX, EZ);
  const AR = T.arena;
  const eyrie = { y: EY, pieces: 0, streaks: 0 };
  const near = [];
  for (const c of d.colliders || []) if (Math.abs(c.x - AR.x) < 60 && Math.abs(c.z - AR.z) < 60) near.push(c);
  const featherMat = new THREE.MeshStandardMaterial({ map: featherTex(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9, metalness: 0 });
  featherMat.name = 'Eagle222 Feather';
  function layFeather(x, z, yaw, len) {
    const n = 6, w = len * 0.2, ps = [], uv = [], ix = [];
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    for (let j = 0; j <= n; j++) {
      const v = j / n, s = (v - 0.5) * len, bend = Math.sin(v * Math.PI) * 0.06 * len;
      for (let i = 0; i <= 1; i++) {
        const l = (i - 0.5) * w;
        const px = x + sa * s + ca * l, pz = z + ca * s - sa * l;
        ps.push(px, ground(px, pz) + 0.03 + bend * 0.4 + (j === n ? 0.05 * len : 0), pz); uv.push(i, v);
      }
    }
    for (let j = 0; j < n; j++) { const a = j * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new THREE.Mesh(g, featherMat); m.name = 'Eagle222Feather'; m.receiveShadow = true;
    d.scene.add(m);
    return m;
  }
  function buildEyrie() {
    const P = (name) => { try { return d.part ? d.part('props', name) : null; } catch (e) { return null; } };
    const fit = (o, len, th) => {
      const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3());
      const L = Math.max(sz.x, sz.y, sz.z) || 1, ax = sz.x === L ? 'x' : sz.y === L ? 'y' : 'z';
      o.scale.set(ax === 'x' ? len / L : th / Math.max(1e-3, sz.x), ax === 'y' ? len / L : th / Math.max(1e-3, sz.y), ax === 'z' ? len / L : th / Math.max(1e-3, sz.z));
      return ax;
    };
    const add = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); d.scene.add(o); eyrie.pieces++; return o; };
    const lipX = EX, lipZ = EZ - 2.2, lipY = Math.max(EY, ground(lipX, lipZ));
    const slab = P('BoulderSlab') || P('Outcrop');
    if (slab) { slab.position.set(lipX, lipY - 0.9, lipZ); slab.rotation.set(0.12, 0.4, 0.05); slab.scale.setScalar(2.2); add(slab); }
    const gran = P('BoulderGranite');
    if (gran) { gran.position.set(EX + 3.4, EY - 0.6, EZ + 0.6); gran.rotation.y = 1.3; gran.scale.setScalar(1.8); add(gran); }
    eyrie.nx = EX; eyrie.nz = EZ - 0.6; eyrie.ny = Math.max(EY, ground(EX, EZ - 0.6)) + 0.15;
    const sticks = ['FallenLog', 'Deadfall', 'MushroomBranch', 'DeadSnag'];
    let sd = 2222; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let ring = 0; ring < 3; ring++) {
      const n = 9 - ring, rr = 2.1 - ring * 0.35;
      for (let i = 0; i < n; i++) {
        const o = P(sticks[(i + ring) % sticks.length]);
        if (!o) continue;
        const a = (i + ring * 0.5) / n * TAU + r() * 0.3;
        const ax = fit(o, 2.6 + r() * 1.2, 0.22 + r() * 0.12);
        const holder = new THREE.Group();
        holder.add(o);
        if (ax === 'y') o.rotation.z = Math.PI / 2; else if (ax === 'z') o.rotation.y = Math.PI / 2;
        holder.position.set(eyrie.nx + Math.cos(a) * rr, eyrie.ny + 0.12 + ring * 0.3, eyrie.nz + Math.sin(a) * rr);
        holder.rotation.set(0, -a + Math.PI / 2 + (r() - 0.5) * 0.5, 0);
        holder.rotateZ((r() - 0.5) * 0.3); holder.rotateX(0.25 + r() * 0.25);
        add(holder);
      }
    }
    const bones = P('DeerBones');
    if (bones) { bones.position.set(eyrie.nx + 0.3, eyrie.ny + 0.45, eyrie.nz - 0.2); bones.rotation.y = 0.9; bones.scale.setScalar(0.9); add(bones); }
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; layFeather(eyrie.nx + Math.cos(a) * 2.3, eyrie.nz + Math.sin(a) * 2.3, a * 2.1, 0.9 + 0.3 * (i % 2)); }
    const sMat = new THREE.MeshStandardMaterial({ map: streakTex(), transparent: true, depthWrite: false, roughness: 0.95, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    sMat.name = 'Eagle222 Streaks';
    for (const [dx, w] of [[-1.4, 1.6], [0.2, 2.2], [1.7, 1.3], [3.1, 1.0]]) {
      const x = EX + dx, z0 = eyrie.nz - 0.8, n = 18, ps = [], uv = [], ix = [];
      let zEnd = z0;
      for (let k = 0; k < 40; k++) { zEnd -= 0.25; if (ground(x, zEnd) < EY - 9) break; }
      for (let j = 0; j <= n; j++) {
        const v = j / n, z = lerp(z0, zEnd, v);
        for (let i = 0; i <= 1; i++) {
          const xx = x + (i - 0.5) * w * (1 - 0.4 * v);
          const gy = ground(xx, z), out = Math.min(0.35, Math.abs(ground(xx, z - 0.3) - gy) * 0.25);
          ps.push(xx, gy + 0.05, z - out); uv.push(i, v);
        }
      }
      for (let j = 0; j < n; j++) { const a = j * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
      const m = new THREE.Mesh(g, sMat); m.name = 'Eagle222Streak'; m.receiveShadow = true; m.renderOrder = 1;
      d.scene.add(m); eyrie.streaks++;
    }
  }
  try { buildEyrie(); } catch (e) { console.warn('[eagle222] eyrie not built: ' + (e && e.message)); eyrie.nx = EX; eyrie.nz = EZ; eyrie.ny = EY; }
  const S = {
    state: 'perch', t: 0, x: eyrie.nx, y: eyrie.ny + BODY_H, z: eyrie.nz, vx: 0, vy: 0, vz: 0, facing: Math.PI, air: false,
    hp: T.hp, maxHp: T.hp, alive: true, engaged: false, rage: false, keep: 0, kills: 0, outing: 0,
    stagger: 0, sinceStag: 9, flash: 0, jolt: 0, aerialLeft: 2, groundLeft: 2, circT: 2, circA: 0, circDir: 1,
    lastG: '', tx: 0, ty: 0, tz: 0, ax: 0, ay: 0, az: 0, lx: 0, lz: 0, ldx: 0, ldz: 1, locked: false, hit: false, second: false, grabbed: false,
    wingDmg: 0, wingAt: T.wingAt, broken: 0, brokeOnce: false, caught: false, mash: 0, wasDodge: false, holdT: 0, fallY: 0, fallV: 0, falling: false, fallBig: false, fallFrom: 0,
    dist: 99, ang: 0, hx: 0, hz: 0, hy: 0, away: 0, deadT: 0, dropped: false, clock: 0, head: false, broke: false, noticed: false,
    patrolT: T.signs.shadow.first, patrolN: 0, screamed: false, beatT: 0, rec: 1, think: 0.6, perchLook: 0,
    sdx: NaN, sdz: NaN, sx: 0, sy: 0, sz: 0,
    hold: false,
  };
  const ev = [];
  const emit = (type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), dp = { x: 0, y: 0, z: 0 }, cp = { x: 0, z: 0 };
  const sfxAt = (x = S.x, z = S.z) => sfx.at(x, z);
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) particles?.burst(type, tmp3.set(x, y, z), n, o); };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; };
  const tellK = () => (S.rage ? T.rage.tell : 1);
  const recK = () => (S.rage ? T.rage.rec : 1);
  const dmgK = () => (S.rage ? T.rage.dmg : 1);
  const spdK = () => (S.rage ? T.rage.speed : 1);
  const AIR = new Set(['patrol', 'launch', 'circle', 'climb', 'diveTell', 'dive', 'skimTell', 'skim', 'landing', 'takeoff', 'lift', 'airFlinch', 'retreat', 'perchLand', 'fallDown']);
  const LOW = new Set(['skim', 'landing', 'takeoff', 'lift', 'airFlinch', 'fallDown', 'dive', 'perchLand']);
  const TELLS = new Set(['diveTell', 'skimTell', 'buffetTell', 'beakTell', 'grabTell', 'launch']);
  const OPEN = new Set(['rest', 'diveRec', 'beakRec', 'buffetRec', 'grabMiss', 'flinch', 'wingBreak', 'escapeRest']);
  const CALM = new Set(['stand', 'circle', 'rest', 'diveRec', 'beakRec', 'buffetRec', 'flinch']);
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    blow252(kind);
    if (h.state === 'dead') return false;
    dmg = Math.max(1, Math.round(dmg * dmgK()));
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) { emit('dodged', { kind }); return false; }
    const dl = Math.hypot(h.pos.x - fromX, h.pos.z - fromZ) || 1;
    emit('hitPlayer', { dmg, heavy, kind, dx: (h.pos.x - fromX) / dl, dz: (h.pos.z - fromZ) / dl });
    return true;
  }
  function clearSpot(x, z, pad, out) {
    let nx = x, nz = z;
    for (let k = 0; k < 2; k++) for (const c of near) {
      if (c.low) continue;
      const dx = nx - c.x, dz = nz - c.z, dd = Math.hypot(dx, dz), m = c.r + pad;
      if (dd < m) { if (dd > 1e-4) { nx = c.x + dx / dd * m; nz = c.z + dz / dd * m; } else nx += m; }
    }
    out.x = Number.isFinite(nx) ? nx : x; out.z = Number.isFinite(nz) ? nz : z;
    return out;
  }
  const spotFree = (x, z, pad) => { for (const c of near) { if (c.low) continue; if (Math.hypot(x - c.x, z - c.z) < c.r + pad) return false; } return true; };
  const inStrip = (x, z, m = 0) => x > T.strip[0] - m && x < T.strip[1] + m && z > T.strip[2] - m && z < T.strip[3] + m;
  const arenaD = (x, z) => Math.hypot(x - AR.x, z - AR.z);
  let circleY = T.air.minY;
  { let hi = -99; for (let i = 0; i < 16; i++) { const p = circlePoint222(AR.x, AR.z + T.air.cz, T.air.r, i / 16 * TAU, cp); hi = Math.max(hi, ground(p.x, p.z)); } circleY = Math.max(T.air.minY, hi + T.air.h); }
  function fly(tx, ty, tz, speed, dt, ease = T.air.ease, stopAt = 0) {
    const dx = tx - S.x, dy = ty - S.y, dz = tz - S.z, dl = Math.hypot(dx, dy, dz);
    const v = dl > stopAt ? speed * Math.min(1, (dl - stopAt) / Math.max(1, speed * 0.6)) : 0;
    const k = dl > 1e-4 ? v / dl : 0;
    const e = Math.min(1, ease * dt);
    S.vx += (dx * k - S.vx) * e; S.vy += (dy * k - S.vy) * e; S.vz += (dz * k - S.vz) * e;
    step(dt);
  }
  function step(dt) {
    let nx = S.x + S.vx * dt, ny = S.y + S.vy * dt, nz = S.z + S.vz * dt;
    if (!Number.isFinite(nx + ny + nz)) { nx = S.x; ny = S.y; nz = S.z; S.vx = S.vy = S.vz = 0; }
    const ahead = 0.6, gx = ground(nx + S.vx * ahead, nz + S.vz * ahead), g0 = ground(nx, nz);
    const floor = Math.max(g0, gx) + (LOW.has(S.state) ? 0.9 : T.air.clear);
    if (ny < floor) { ny = floor; if (S.vy < 0) S.vy = 0; }
    if (ny - g0 < 14) for (const c of near) {
      if (c.low) continue;
      const cx = nx - c.x, cz = nz - c.z, cd = Math.hypot(cx, cz), m = c.r + 0.9;
      if (cd < m && cd > 1e-4) { nx = c.x + cx / cd * m; nz = c.z + cz / cd * m; }
    }
    S.x = nx; S.y = ny; S.z = nz;
    const hs = Math.hypot(S.vx, S.vz);
    if (hs > 0.8) { const want = Math.atan2(S.vx, S.vz), e = wrap(want - S.facing); S.facing = wrap(S.facing + clamp(e, -3 * dt, 3 * dt)); P.turn = clamp(e * 2, -1, 1); } else P.turn *= 0.9;
  }
  const turnTo = (tx, tz, dt, rate = 2.4) => {
    const err = wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing), dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    return Math.abs(err);
  };
  const feetLower = () => BODY_H - HIP_D * Math.cos(P.pitch) - LEG_L * Math.cos(P.pitch + P.leg);
  function sitGround(dt) { const want = ground(S.x, S.z) + BODY_H - feetLower(); S.y += (want - S.y) * Math.min(1, dt * 12); S.vx = S.vy = S.vz = 0; }
  function walk(tx, tz, speed, dt) {
    turnTo(tx, tz, dt, 2.0);
    const dl = Math.hypot(tx - S.x, tz - S.z);
    if (dl < 0.3) return 0;
    const st = Math.min(dl, speed * dt) * clamp(Math.cos(wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing)) * 1.3, 0, 1);
    let nx = S.x + Math.sin(S.facing) * st, nz = S.z + Math.cos(S.facing) * st;
    clearSpot(nx, nz, 1.3, cp); nx = cp.x; nz = cp.z;
    if (arenaD(nx, nz) > AR.r + 6) { nx = S.x; nz = S.z; }
    if (Number.isFinite(nx + nz)) { S.x = nx; S.z = nz; }
    P.walk += st;
    return st;
  }
  const P = { pitch: 0.3, leg: -0.3, U: 0.25, W: 1.4, W2: 0.2, flapA: 0, flapRate: 2.2, ph: 0, headP: 0, headY: 0, tailP: 0, fan: 1, roll: 0, turn: 0, crest: 0, walk: 0, dead: 0, pant: 0, fL: 0, fR: 0 };
  const PT = { ...P };
  const WG = EAGLE223.wing, wingStat = { folds: 0, peak: 0, px: NaN, pz: NaN };
  function wingRoom(dt) {
    let tL = 0, tR = 0;
    const mx = S.x - wingStat.px, mz = S.z - wingStat.pz, ml = Math.hypot(mx, mz);
    wingStat.px = S.x; wingStat.pz = S.z;
    if (ON223 && S.alive && S.air && S.y - ground(S.x, S.z) < WG.low) {
      const f = S.facing, fx = Math.sin(f), fz = Math.cos(f), lx = Math.cos(f), lz = -Math.sin(f);
      const sp = dt > 1e-4 && Number.isFinite(ml) ? ml / dt : Math.hypot(S.vx, S.vz);
      const mvx = ml > 1e-3 ? mx / ml : fx, mvz = ml > 1e-3 ? mz / ml : fz;
      const look = WG.look + WG.lookK * (Number.isFinite(sp) ? Math.min(sp, 30) : 0);
      const R2 = look + WG.tip + 3;
      for (let i = 0; i < near.length; i++) {
        const c = near[i];
        if (c.low) continue;
        if (c.rock && c.top !== undefined && c.top < S.y - 0.8) continue;
        const rx = c.x - S.x, rz = c.z - S.z;
        if (rx * rx + rz * rz > R2 * R2) continue;
        const al = rx * fx + rz * fz, am = rx * mvx + rz * mvz;
        if (al < -WG.back || Math.min(al, am) > Math.max(look, WG.back)) continue;
        const lat = rx * lx + rz * lz, room = Math.abs(lat) - c.r - WG.pad;
        if (room >= WG.tip) continue;
        const k = clamp((WG.tip - room) / (WG.tip - 1.0), 0, 1);
        if (lat >= 0) tL = Math.max(tL, k); else tR = Math.max(tR, k);
      }
    }
    const kl = Math.min(1, dt * (tL > P.fL ? WG.foldIn : WG.foldOut)), kr = Math.min(1, dt * (tR > P.fR ? WG.foldIn : WG.foldOut));
    const nl = P.fL + (tL - P.fL) * kl, nr = P.fR + (tR - P.fR) * kr;
    P.fL = Number.isFinite(nl) ? nl : 0; P.fR = Number.isFinite(nr) ? nr : 0;
    if ((tL > 0.5 && P.fL <= 0.5) || (tR > 0.5 && P.fR <= 0.5)) wingStat.folds++;
    wingStat.peak = Math.max(wingStat.peak, P.fL, P.fR);
  }
  function targets() {
    const st = S.state, t = S.t, Tg = PT;
    Tg.flapA = 0; Tg.flapRate = 2.2; Tg.headY = 0; Tg.fan = 1; Tg.crest = 0; Tg.pant = 0; Tg.W2 = 0.15;
    const look = clamp(S.ang, -1.0, 1.0);
    if (!S.alive) { Tg.pitch = 1.45; Tg.leg = -0.4; Tg.U = -0.05; Tg.W = 0.12; Tg.headP = 0.9; Tg.tailP = 0.2; Tg.fan = 1.3; Tg.W2 = 0; return; }
    const flying = (pitch, U, W, flap, rate, legs = 0.15) => { Tg.pitch = pitch; Tg.U = U; Tg.W = W; Tg.flapA = flap; Tg.flapRate = rate; Tg.leg = legs; Tg.headP = -pitch * 0.85; Tg.tailP = -0.25; Tg.fan = 1.15; };
    switch (st) {
      case 'perch': case 'stand': case 'watch': {
        Tg.pitch = 0.28; Tg.leg = -0.28; Tg.U = 0.32; Tg.W = 1.38; Tg.W2 = 0.35; Tg.headP = -0.1; Tg.tailP = 0.1;
        Tg.headY = st === 'perch' ? 0.6 * Math.sin(S.clock * 0.35) * Math.sin(S.clock * 0.13 + 1) : look;
        if (S.broken > 0) { Tg.W = 0.75; Tg.U = 0.1; }
        break;
      }
      case 'rest': case 'escapeRest': {
        Tg.pitch = 0.62; Tg.leg = -0.15; Tg.U = -0.28; Tg.W = 0.9; Tg.W2 = 0.35; Tg.headP = 0.35; Tg.tailP = 0.25; Tg.fan = 1.2; Tg.pant = 1; Tg.headY = look * 0.4;
        break;
      }
      case 'diveRec': case 'grabMiss': {
        Tg.pitch = 0.75; Tg.leg = -0.6; Tg.U = -0.35; Tg.W = 0.25; Tg.W2 = 0.1; Tg.headP = 0.25; Tg.tailP = -0.2; Tg.fan = 1.4; Tg.headY = look * 0.5;
        break;
      }
      case 'wingBreak': case 'flinch': {
        Tg.pitch = 0.85; Tg.leg = -0.4; Tg.U = -0.1; Tg.W = 0.55 + 0.2 * Math.sin(t * 9); Tg.W2 = 0.3; Tg.headP = 0.55; Tg.tailP = 0.3; Tg.headY = 0.4 * Math.sin(t * 5);
        break;
      }
      case 'beakTell': { const k = ss(0, 0.4, t); Tg.pitch = lerp(0.28, 0.05, k); Tg.leg = -Tg.pitch; Tg.U = 0.2; Tg.W = 1.1; Tg.headP = -0.55 * k; Tg.tailP = -0.1; Tg.crest = 1; Tg.fan = 1.3; break; }
      case 'beak': { Tg.pitch = 1.0; Tg.leg = -0.75; Tg.U = -0.2; Tg.W = 0.7; Tg.headP = 0.55; Tg.tailP = -0.35; Tg.crest = 1; Tg.fan = 1.4; break; }
      case 'beakRec': { Tg.pitch = 1.0; Tg.leg = -0.75; Tg.U = -0.1; Tg.W = 0.8; Tg.headP = 0.6; Tg.tailP = -0.3; Tg.fan = 1.2; Tg.pant = 0.6; break; }
      case 'buffetTell': { const k = ss(0, 0.5, t); Tg.pitch = lerp(0.28, 0.12, k); Tg.leg = -0.55; Tg.U = 0.55 * k; Tg.W = lerp(1.2, -0.55, k); Tg.W2 = -0.2; Tg.headP = -0.25; Tg.tailP = 0.2; Tg.fan = 1.5; Tg.crest = 1; break; }
      case 'buffet': {
        const B = T.buffet, ph = (t < B.beats[1] ? t - B.beats[0] : t - B.beats[1]) / 0.42;
        const stroke = ph < 0.45 ? ss(0, 0.45, ph) : 1 - ss(0.45, 1, ph);
        Tg.pitch = 0.2; Tg.leg = -0.45; Tg.U = lerp(0.6, -0.95, stroke); Tg.W = lerp(-0.45, 0.15, stroke); Tg.W2 = 0; Tg.headP = -0.1; Tg.tailP = 0.25; Tg.fan = 1.6;
        break;
      }
      case 'buffetRec': { Tg.pitch = 0.5; Tg.leg = -0.4; Tg.U = -0.3; Tg.W = 0.75; Tg.headP = 0.2; Tg.tailP = 0.2; Tg.fan = 1.3; Tg.pant = 0.7; break; }
      case 'grabTell': { Tg.pitch = 0.15; Tg.leg = -0.6; Tg.U = 0.45; Tg.W = -0.4; Tg.headP = -0.2; Tg.crest = 1; Tg.fan = 1.5; Tg.headY = look; break; }
      case 'grab': { Tg.pitch = 0.35; Tg.leg = -1.3; Tg.U = -0.6; Tg.W = 0.0; Tg.flapA = 0.5; Tg.flapRate = 3; Tg.headP = 0.1; Tg.fan = 1.5; break; }
      case 'lift': { Tg.pitch = 0.35; Tg.leg = -0.5; Tg.U = 0.05; Tg.W = 0.05; Tg.flapA = 0.75; Tg.flapRate = 2.6; Tg.headP = 0.25; Tg.fan = 1.5; Tg.tailP = 0.3; break; }
      case 'launch': {
        if (t < 0.45) { Tg.pitch = 0.45; Tg.leg = -0.75; Tg.U = 0.4; Tg.W = 0.3; Tg.headP = -0.3; Tg.crest = 1; Tg.fan = 1.4; }
        else flying(0.9, 0.05, 0.0, 0.7, 2.6, 0.3);
        break;
      }
      case 'takeoff': {
        if (t < 0.3) { Tg.pitch = 0.5; Tg.leg = -0.8; Tg.U = 0.45; Tg.W = 0.2; Tg.headP = -0.2; Tg.fan = 1.4; }
        else flying(0.75, 0.05, 0.0, 0.75, 2.7, 0.2);
        break;
      }
      case 'circle': case 'patrol': case 'climb': case 'retreat': {
        const climb = S.vy > 1.5;
        flying(1.3, 0.1, 0.06, climb ? 0.6 : 0.12 + 0.1 * Math.max(0, Math.sin(S.clock * 0.7)), climb ? 2.4 : 1.6, 0.25);
        break;
      }
      case 'diveTell': {
        const tl = T.dive.tell * tellK(), k = ss(tl * 0.35, tl * 0.9, t);
        Tg.pitch = lerp(0.5, 1.45, k); Tg.U = lerp(-0.1, 0.4, k); Tg.W = lerp(0.0, 1.3, k); Tg.W2 = lerp(0, 0.55, k); Tg.flapA = 0.7 * (1 - k); Tg.flapRate = 3;
        Tg.leg = lerp(-0.5, 0.35, k); Tg.headP = lerp(-0.2, -0.95, k); Tg.tailP = lerp(0.3, -0.3, k); Tg.fan = lerp(1.6, 0.8, k);
        break;
      }
      case 'dive': {
        const u = t / T.dive.dur;
        Tg.pitch = 1.5 - 0.6 * ss(0.65, 1, u); Tg.U = 0.4 - 0.9 * ss(0.7, 1, u); Tg.W = 1.3 * (1 - ss(0.7, 1, u)); Tg.W2 = 0.55 * (1 - ss(0.6, 1, u));
        Tg.leg = lerp(0.35, -1.5, ss(0.55, 0.95, u)); Tg.headP = -1.0; Tg.tailP = -0.3; Tg.fan = 0.8 + 0.8 * ss(0.7, 1, u);
        break;
      }
      case 'skimTell': { const k = ss(0, T.skim.tell * tellK(), t); flying(lerp(1.3, 1.05, k), 0.02, lerp(0.06, 0.35, k), 0.2 * (1 - k), 2.2, lerp(0.2, -1.2, k)); Tg.headP = -0.7; break; }
      case 'skim': { flying(1.05, 0.05, 0.3, 0.0, 2, -1.35); Tg.headP = -0.75; Tg.fan = 1.3; break; }
      case 'landing': case 'perchLand': {
        const u = clamp(t / T.land.t, 0, 1);
        flying(lerp(1.2, 0.2, ss(0.3, 0.9, u)), lerp(0.05, -0.35, ss(0.4, 0.9, u)), 0, 0.3 + 0.5 * ss(0.5, 0.9, u), 3, lerp(0.2, -1.1, ss(0.4, 0.9, u)));
        Tg.headP = -0.2; Tg.fan = 1.6;
        break;
      }
      case 'airFlinch': case 'fallDown': { flying(0.6 + 0.3 * Math.sin(t * 11), -0.2, 0.4 + 0.3 * Math.sin(t * 13), 0.9, 4.5, -0.6); Tg.roll = 0.6 * Math.sin(t * 7); break; }
      case 'rageRoar': { Tg.pitch = 0.05; Tg.leg = -0.1; Tg.U = 0.2; Tg.W = -0.3; Tg.headP = -0.7; Tg.crest = 1; Tg.fan = 1.6; break; }
      default: { Tg.pitch = 0.28; Tg.leg = -0.28; Tg.U = 0.3; Tg.W = 1.3; Tg.headP = 0; Tg.tailP = 0.1; }
    }
  }
  const POSE_KEYS = ['pitch', 'leg', 'U', 'W', 'W2', 'flapA', 'flapRate', 'headP', 'headY', 'tailP', 'fan', 'crest', 'pant'];
  function pose(dt) {
    targets();
    const k = Math.min(1, dt * (S.state === 'dive' || S.state === 'buffet' || S.state === 'beak' ? 18 : S.state === 'grab' ? 14 : 6));
    for (let i = 0; i < POSE_KEYS.length; i++) {
      const n = POSE_KEYS[i];
      const v = P[n] + (PT[n] - P[n]) * k;
      P[n] = Number.isFinite(v) ? v : PT[n];
    }
    P.dead += ((S.alive ? 0 : 1) - P.dead) * Math.min(1, dt * 3);
    P.ph = (P.ph + dt * P.flapRate * TAU) % (TAU * 1000);
    const flap = P.flapA * Math.sin(P.ph), flap2 = P.flapA * 0.6 * Math.sin(P.ph - 0.7);
    const rollT = S.air ? -P.turn * 0.55 + (PT.roll || 0) : 0;
    P.roll += (rollT - P.roll) * Math.min(1, dt * 3);
    PT.roll = 0;
    const jolt = S.jolt * 0.12 * Math.sin(S.clock * 50);
    root.position.set(S.x, S.y - BODY_H, S.z);
    root.rotation.set(0, S.facing, 0);
    bank.rotation.set(0, 0, fin(P.roll));
    tilt.rotation.set(fin(P.pitch) + jolt, 0, 0);
    const pant = P.pant * 0.06 * Math.sin(S.clock * 6.5);
    wingRoom(dt);
    const fl = P.fL, fr = P.fR, wl = P.W + fl * Math.max(0, 1.25 - P.W), wr = P.W + fr * Math.max(0, 1.25 - P.W);
    bShL.rotation.set(0, P.U + flap * (1 - fl) + pant, -wl, 'YZX'); bShR.rotation.set(0, -(P.U + flap * (1 - fr) + pant), wr, 'YZX');
    bWrL.rotation.set(0, flap2 * 0.8 * (1 - fl), -(P.W2 + fl * 0.45), 'YZX'); bWrR.rotation.set(0, -flap2 * 0.8 * (1 - fr), P.W2 + fr * 0.45, 'YZX');
    bHead.rotation.set(P.headP + pant * 2, P.headY, 0, 'YXZ');
    bTail.rotation.set(P.tailP, 0, 0); bTail.scale.set(P.fan, 1, 1);
    bLegL.rotation.set(P.leg, 0, 0); bLegR.rotation.set(P.leg, 0, 0);
    bBody.scale.set(1 + pant * 0.4, 1, 1 + pant * 0.4);
    S.flash = Math.max(0, S.flash - dt * 7); S.jolt = Math.max(0, S.jolt - dt * 4);
    flashSet235(mat, S.flash, 0.16, 0.09, 0.06);
    root.updateMatrixWorld(true);
  }
  const SPH_DEF = [
    ['head', bHead, [0, 0.455, 0.025], 0.042], ['body', bBody, [0, 0.36, 0.0], 0.07], ['body', bBody, [0, 0.29, 0.01], 0.075], ['body', bBody, [0, 0.225, -0.005], 0.06],
    ['wing', bShL, [0.14, 0.4, -0.02], 0.07], ['wing', bWrL, [0.3, 0.36, -0.02], 0.08], ['wing', bWrL, [0.42, 0.33, -0.02], 0.065],
    ['wing', bShR, [-0.14, 0.4, -0.02], 0.07], ['wing', bWrR, [-0.3, 0.36, -0.02], 0.08], ['wing', bWrR, [-0.42, 0.33, -0.02], 0.065],
    ['tail', bTail, [0, 0.12, -0.1], 0.06], ['leg', bLegL, [0.03, 0.1, 0.01], 0.04], ['leg', bLegR, [-0.03, 0.1, 0.01], 0.04],
  ];
  const SPH = [];
  {
    mesh.updateMatrixWorld(true);
    const inv = new THREE.Matrix4();
    for (const [part, bone, p, r] of SPH_DEF) {
      inv.copy(bone.matrixWorld).invert();
      const wp = new THREE.Vector3(p[0] * K, p[1] * K, p[2] * K).applyMatrix4(mesh.matrixWorld);
      SPH.push({ part, head: part === 'head', wing: part === 'wing', bone, l: wp.applyMatrix4(inv), r: r * K, c: new THREE.Vector3(), i: SPH.length });
    }
  }
  function updateSpheres() { for (const s of SPH) s.c.copy(s.l).applyMatrix4(s.bone.matrixWorld); return SPH; }
  const TALON_L = new THREE.Vector3(), BEAK_L = new THREE.Vector3();
  {
    const inv = new THREE.Matrix4();
    inv.copy(bLegL.matrixWorld).invert(); TALON_L.set(0, 0.01 * K, 0.02 * K).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv);
    inv.copy(bHead.matrixWorld).invert(); BEAK_L.set(0, 0.46 * K, 0.075 * K).applyMatrix4(mesh.matrixWorld).applyMatrix4(inv);
  }
  const TALON_R = new THREE.Vector3(), talonR = new THREE.Vector3();
  TALON_R.copy(TALON_L).setX(-TALON_L.x);
  const talonPoint = (out) => { out.copy(TALON_L).applyMatrix4(bLegL.matrixWorld); talonR.copy(TALON_R).applyMatrix4(bLegR.matrixWorld); return out.add(talonR).multiplyScalar(0.5); };
  const beakPoint = (out) => out.copy(BEAK_L).applyMatrix4(bHead.matrixWorld);
  const headPoint = (out) => out.copy(SPH[0].l).applyMatrix4(bHead.matrixWorld);
  function sense(h) {
    const px = h.pos.x, pz = h.pos.z;
    if (!Number.isFinite(px + pz)) return;
    S.hx = px; S.hz = pz; S.hy = h.pos.y;
    S.dist = Math.hypot(px - S.x, pz - S.z);
    S.ang = wrap(Math.atan2(px - S.x, pz - S.z) - S.facing);
  }
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.outing++; S.away = 0;
    S.aerialLeft = Math.round(rnd(T.sortie)); S.circT = 1.6; S.second = false; S.grabbed = false;
    emit('engage', { why });
    if (!S.air) { set('launch'); sfxAt().eagleScream222?.(1.3, 1.2); }
    else { set('circle'); sfxAt().eagleScream222?.(1.2, 1.0); }
  }
  function enrage() {
    if (S.rage) return;
    S.rage = true;
    emit('rage');
    sfxAt().eagleScream222?.(1.6, 1.4);
    if (!S.air && S.alive) set('rageRoar');
  }
  function startDive(second = false) {
    set('diveTell'); S.locked = false; S.second = second;
    S.ax = S.x; S.ay = S.y; S.az = S.z;
    S.sdx = NaN; S.sdz = NaN;
    if (ON223) {
      const Sk = EAGLE223.sky, D = T.dive, far = Math.hypot(S.x - S.hx, S.z - S.hz) > 1, cpos = camera.position;
      const a0 = far ? Math.atan2(S.x - S.hx, S.z - S.hz) : NaN, fa = Math.atan2(S.hx - cpos.x, S.hz - cpos.z), base = stallBearing223(a0, fa, 0);
      const gy = ground(S.hx, S.hz), ly = gy + Sk.lensY;
      let best = NaN, bs = 1e9;
      for (let i = 0; i < 17; i++) {
        const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (TAU / 16), da = Math.abs(wrap(a - base));
        if (Number.isFinite(a0) && da > Sk.swing + 1e-3) continue;
        const dx = Math.sin(a), dz = Math.cos(a), sx = S.hx + dx * D.back, sz = S.hz + dz * D.back, sy = Math.max(gy + D.h, ground(sx, sz) + 6);
        const lx = S.hx - dx * Sk.lensD, lz = S.hz - dz * Sk.lensD;
        const sees = lineSees(lx, ly, lz, sx, sy + 0.6, sz), roomy = spotFree(lx, lz, 0.8) && ground(lx, lz) < gy + 1.6;
        const sc = da * 0.4 + Math.abs(wrap(a - fa)) + (sees ? 0 : 4) + (roomy ? 0 : 2.5) + (sy - gy - D.h) * 0.3;
        if (sc < bs) { bs = sc; best = a; }
      }
      if (Number.isFinite(best)) { S.sdx = Math.sin(best); S.sdz = Math.cos(best); }
    }
    sfxAt().eagleScream222?.(1.2, 0.9);
    emit('tell', { kind: 'dive' });
  }
  const LANE_IN = 0.68;
  const LANE_PADS222 = [1.2], laneStat = { pads: [0, 0, 0, 0] };
  function laneFor(hx, hz) {
    const L = T.skim.len, f0 = Math.atan2(hx - S.x, hz - S.z);
    const pads = ON223 ? EAGLE223.lane.pads : LANE_PADS222;
    for (let q = 0; q < pads.length; q++) {
      for (let k = 0; k < 24; k++) {
        const a = f0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12);
        const dx = Math.sin(a), dz = Math.cos(a);
        const x0 = hx - dx * L * LANE_IN, z0 = hz - dz * L * LANE_IN, x1 = hx + dx * L * (1 - LANE_IN), z1 = hz + dz * L * (1 - LANE_IN);
        if (lineClear222(x0, z0, x1, z1, near, pads[q], ground, ground(hx, hz) + 3.0, 1)) { S.ldx = dx; S.ldz = dz; laneStat.pads[q]++; return true; }
      }
    }
    return false;
  }
  function startSkim() {
    if (!laneFor(S.hx, S.hz)) return false;
    set('skimTell'); S.locked = false; S.lx = S.hx; S.lz = S.hz;
    S.ax = S.x; S.ay = S.y; S.az = S.z;
    sfxAt().eagleStoop222?.(0.9, T.skim.tell * tellK());
    emit('tell', { kind: 'skim' });
    return true;
  }
  function startLanding() {
    let best = null, bs = 1e9;
    const gy = ground(S.hx, S.hz);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, r = lerp(T.land.r[0], T.land.r[1], (i % 3) / 2);
      const x = S.hx + Math.sin(a) * r, z = S.hz + Math.cos(a) * r;
      if (!spotFree(x, z, 2.6) || Math.abs(ground(x, z) - gy) > 1.4) continue;
      const sc = arenaD(x, z) + (inStrip(x, z) ? 0 : 8);
      if (sc < bs) { bs = sc; best = [x, z]; }
    }
    if (!best) { clearSpot(AR.x, AR.z, 2.6, cp); best = [cp.x, cp.z]; }
    S.tx = best[0]; S.tz = best[1]; S.ty = ground(S.tx, S.tz) + BODY_H;
    S.ax = S.x; S.ay = S.y; S.az = S.z;
    set('landing');
    emit('tell', { kind: 'land' });
  }
  function startTakeoff() {
    set('takeoff'); S.aerialLeft = Math.round(rnd(T.sortie)); S.second = false; S.grabbed = false;
    sfxAt().eagleWing222?.(1.3);
  }
  function chooseAir() {
    if (S.aerialLeft <= 0) {
      if (arenaD(S.hx, S.hz) < AR.r + 4) { startLanding(); return; }
      S.aerialLeft = 1;
    }
    const skimOk = arenaD(S.hx, S.hz) < AR.r + 6 && Math.random() < 0.38;
    if (skimOk && startSkim()) return;
    startDive(false);
  }
  function chooseGround() {
    if (S.groundLeft <= 0 && S.broken <= 0) { startTakeoff(); return; }
    const front = Math.abs(S.ang) < 0.7;
    if (S.dist < T.beak.reach + 0.6 && front && (S.lastG !== 'beak' || Math.random() < 0.35)) { S.lastG = 'beak'; set('beakTell'); sfxAt().eagleClack222?.(1.0); emit('tell', { kind: 'beak' }); S.groundLeft--; return; }
    if (S.dist < T.buffet.r - 0.5 && (Math.abs(S.ang) < 1.3 || Math.random() < 0.4)) { S.lastG = 'buffet'; set('buffetTell'); sfxAt().eagleHuff222?.(1.0); emit('tell', { kind: 'buffet' }); S.groundLeft--; return; }
    if (S.dist > 12 && S.broken <= 0) { startTakeoff(); return; }
    S.think = 0.5; set('stand');
  }
  function holdHunter(h) {
    talonPoint(tmp);
    const gy = ground(tmp.x, tmp.z);
    const y = Math.max(gy, tmp.y - 1.55);
    if (Number.isFinite(tmp.x + tmp.z + y)) { h.pos.set(tmp.x, y, tmp.z); h.vel?.set(0, 0, 0); }
  }
  function letGo(h, big) {
    S.caught = false; S.falling = true; S.fallBig = big; S.fallY = h.pos.y; S.fallV = 0; S.fallFrom = h.pos.y - ground(h.pos.x, h.pos.z);
  }
  function fallTick(h, dt) {
    if (!S.falling) return;
    if (h.state === 'dead') { S.falling = false; return; }
    S.fallV -= 22 * dt; S.fallY += S.fallV * dt;
    const gy = ground(h.pos.x, h.pos.z);
    if (S.fallY <= gy || !Number.isFinite(S.fallY)) {
      S.falling = false;
      const n = S.fallBig ? T.grab.dropDmg : Math.max(T.grab.fallMin, Math.round(S.fallFrom * T.grab.fallK));
      if (S.fallBig) hurtHunter(h, n, true, 'drop', h.pos.x + Math.sin(S.facing), h.pos.z + Math.cos(S.facing));
      else { const m = loss345(n, h.hp);   h.hp -= m; emit('fall', { dmg: m }); }
      burst('dust', h.pos.x, gy + 0.1, h.pos.z, 10, { speed: 2.5, up: 1, spread: 0.6 });
      sfx.at(h.pos.x, h.pos.z).critThump218?.(1.0, true);
      return;
    }
    h.pos.y = S.fallY; h.vel?.set(0, 0, 0);
  }
  function update(dt, h) {
    ev.length = 0;
    if (!(dt > 0)) return ev;
    S.clock += dt; S.t += dt; S.sinceStag += dt;
    sense(h);
    const hDead = h.state === 'dead';
    const hD = Math.hypot(S.hx - AR.x, S.hz - AR.z);
    if (!S.alive) {
      S.deadT += dt;
      if (S.air || S.y > ground(S.x, S.z) + BODY_H + 0.05) { S.vy -= 18 * dt; S.vx *= 0.97; S.vz *= 0.97; S.x += S.vx * dt; S.z += S.vz * dt; S.y += S.vy * dt; const gy = ground(S.x, S.z) + 0.9; if (S.y <= gy) { S.y = gy; S.air = false; S.vy = 0; S.vx = S.vz = 0; sfxAt().critThump218?.(1.4, true); burst('dust', S.x, gy, S.z, 18, { speed: 4, up: 1.4, spread: 1.4 }); emit('slam', { x: S.x, z: S.z }); } }
      if (S.deadT > T.death.drops && !S.dropped) { S.dropped = true; emit('drops', { x: S.x, z: S.z, broke: S.broke }); }
      if (S.caught) { letGo(h, false); }
      fallTick(h, dt);
      pose(dt); shadowUpdate(dt);
      return ev;
    }
    if (S.broken > 0) S.broken -= dt;
    S.air = AIR.has(S.state);
    if (!S.engaged) {
      if (S.state === 'perch' && !hDead && !S.hold && hD < T.wakeR && S.hy < EY - 4) { S.noticed = true; engage('strip'); }
    } else if (hDead && BOSS223.on) {
      S.engaged = false; S.away = 0; S.keep = S.hp; S.caught = false; S.falling = false; S.locked = false;
      emit('giveup', { dead: true }); set('retreat');
    } else {
      if (hD > T.giveUp.r || hDead) S.away += dt; else S.away = 0;
      if (S.away > T.giveUp.t && !S.caught) { S.engaged = false; S.away = 0; S.keep = S.hp; emit('giveup'); set('retreat'); }
      if (S.hp < S.maxHp * T.rageAt && !S.rage) enrage();
    }
    const T2 = T;
    switch (S.state) {
      case 'perch': {
        S.x = eyrie.nx; S.z = eyrie.nz; sitGround(dt);
        const want = S.dist < 60 ? Math.atan2(S.hx - S.x, S.hz - S.z) : Math.PI;
        S.facing = wrap(S.facing + clamp(wrap(want - S.facing), -0.6 * dt, 0.6 * dt));
        if (Math.abs(S.hz - 105) < T.signs.shadow.r && hD > T.wakeR + 4 && !hDead && !S.hold) {
          S.patrolT -= dt;
          if (S.patrolT <= 0) { S.patrolT = rnd(T.signs.shadow.every); S.patrolN++; S.screamed = false; S.tx = S.hx; S.tz = S.hz; S.ty = Math.max(34, ground(S.hx, S.hz) + 30); S.circA = 0; set('patrol'); sfxAt().eagleWing222?.(1.1); emit('patrol'); }
        }
        break;
      }
      case 'patrol': {
        const leg = S.circA;
        if (leg === 0) { S.tx = lerp(S.tx, S.hx, dt * 0.5); S.tz = lerp(S.tz, S.hz, dt * 0.5); }
        fly(S.tx, S.ty, S.tz, T.air.speed * 1.1, dt, 1.4, 0);
        if (!S.screamed && S.dist < 14) { S.screamed = true; sfxAt().eagleScream222?.(1.0, 1.1); emit('scream'); }
        if (Math.hypot(S.tx - S.x, S.tz - S.z) < 6) {
          if (leg === 0) { S.circA = 1; const ax = S.x - eyrie.nx, az = S.z - eyrie.nz, al = Math.hypot(ax, az) || 1; S.tx = S.x + ax / al * 28 + az / al * 18; S.tz = S.z + az / al * 28 - ax / al * 18; }
          else if (leg === 1) { S.circA = 2; S.tx = eyrie.nx; S.tz = eyrie.nz - 14; S.ty = EY + 14; }
          else { S.tx = eyrie.nx; S.tz = eyrie.nz; S.ty = eyrie.ny + BODY_H; S.ax = S.x; S.ay = S.y; S.az = S.z; set('perchLand'); }
        }
        if (hD < T.wakeR && S.hy < EY - 4 && !hDead && !S.hold) engage('patrol');
        break;
      }
      case 'perchLand': case 'landing': {
        const u = clamp(S.t / T.land.t, 0, 1), e = ss(0, 1, u);
        S.x = lerp(S.ax, S.tx, e); S.z = lerp(S.az, S.tz, e);
        S.y = lerp(S.ay, S.ty, Math.sqrt(e)) + Math.sin(u * Math.PI) * 1.2;
        turnTo(S.state === 'landing' ? S.hx : S.tx + (S.tx - S.ax), S.state === 'landing' ? S.hz : S.tz + (S.tz - S.az), dt, 2.5);
        S.beatT -= dt; if (u > 0.5 && S.beatT <= 0) { S.beatT = 0.36; sfxAt().eagleWing222?.(0.9); }
        if (u >= 1) {
          sfxAt().critThump218?.(1.3, true);
          burst('dust', S.x, ground(S.x, S.z) + 0.1, S.z, 16, { speed: 4, up: 1.1, spread: 1.4 });
          burst('leaf', S.x, ground(S.x, S.z) + 0.3, S.z, 10, { speed: 4, up: 2, spread: 1.5 });
          emit('land', { x: S.x, z: S.z });
          if (S.state === 'perchLand') { set('perch'); S.engaged = false; }
          else { S.groundLeft = Math.round(rnd(T.rest.ground)); S.rec = T.rest.t * recK(); set('rest'); sfxAt().eagleHuff222?.(0.7); }
        }
        break;
      }
      case 'retreat': {
        fly(eyrie.nx, Math.max(circleY, EY + 10), eyrie.nz - 6, T.air.speed, dt);
        if (Math.hypot(S.x - eyrie.nx, S.z - (eyrie.nz - 6)) < 4) { S.tx = eyrie.nx; S.tz = eyrie.nz; S.ty = eyrie.ny + BODY_H; S.ax = S.x; S.ay = S.y; S.az = S.z; set('perchLand'); }
        break;
      }
      case 'launch': {
        if (S.t < 0.45) { sitGround(dt); turnTo(S.hx, S.hz, dt, 2); break; }
        if (S.t - dt < 0.45) { S.vx = Math.sin(S.facing) * 6; S.vz = Math.cos(S.facing) * 6; S.vy = 5; sfxAt().eagleWing222?.(1.3); burst('leaf', S.x, S.y - BODY_H + 0.3, S.z, 12, { speed: 4, up: 2, spread: 1.4 }); }
        S.beatT -= dt; if (S.beatT <= 0) { S.beatT = 0.38; sfxAt().eagleWing222?.(1.0); }
        fly(AR.x, circleY, AR.z + T.air.cz, T.air.speed, dt, 1.6);
        if (S.t > 2.0) { set('circle'); S.circT = rnd(T.circleT) * 0.6; S.circA = Math.atan2(S.x - AR.x, S.z - (AR.z + T.air.cz)); }
        break;
      }
      case 'takeoff': {
        if (S.t < 0.3) { sitGround(dt); break; }
        if (S.t - dt < 0.3) { S.vy = 7; S.vx = Math.sin(S.facing) * 2; S.vz = Math.cos(S.facing) * 2; burst('dust', S.x, ground(S.x, S.z) + 0.1, S.z, 22, { speed: 5, up: 1, spread: 2 }); burst('leaf', S.x, ground(S.x, S.z) + 0.3, S.z, 14, { speed: 5, up: 2.5, spread: 2 }); emit('gust', { x: S.x, z: S.z, r: 4 }); }
        S.beatT -= dt; if (S.beatT <= 0) { S.beatT = 0.36; sfxAt().eagleWing222?.(1.1); }
        fly(S.x + Math.sin(S.facing) * 6, circleY, S.z + Math.cos(S.facing) * 6, T.air.climb, dt, 2);
        if (S.t > T.takeoff.t + 0.6 || S.y > circleY - 3) { set('circle'); S.circT = rnd(T.circleT); S.circA = Math.atan2(S.x - AR.x, S.z - (AR.z + T.air.cz)); }
        break;
      }
      case 'climb': {
        fly(S.x + S.vx * 0.5, circleY, S.z + S.vz * 0.5, T.air.speed, dt, 2.5);
        if (S.y > circleY - 4 || S.t > 2.2) { set('circle'); S.circT = rnd(T.circleT) * (S.rage ? 0.7 : 1); S.circA = Math.atan2(S.x - AR.x, S.z - (AR.z + T.air.cz)); }
        break;
      }
      case 'circle': {
        const cx = lerp(AR.x, S.hx, 0.45), cz = lerp(AR.z + T.air.cz, S.hz, 0.45);
        S.circA += S.circDir * T.air.speed * spdK() / T.air.r * dt * 0.9;
        const p = circlePoint222(cx, cz, T.air.r, S.circA + S.circDir * 0.5, cp);
        fly(p.x, circleY + 1.5 * Math.sin(S.clock * 0.6), p.z, T.air.speed * spdK(), dt);
        S.circT -= dt;
        if (S.circT <= 0 && !hDead && !S.falling) chooseAir();
        break;
      }
      case 'diveTell': {
        const D = T2.dive, tl = (S.second ? D.second : S.rage ? D.rageTell : D.tell);
        if (!S.locked) {
          clearSpot(S.hx, S.hz, 1.4, cp);
          S.tx = cp.x; S.tz = cp.z; S.ty = ground(cp.x, cp.z);
          if (S.t > tl - D.lock) { S.locked = true; emit('lock', { kind: 'dive' }); }
        }
        const own = ON223 && Number.isFinite(S.sdx + S.sdz);
        const bx = own ? S.sdx : S.ax - S.tx, bz = own ? S.sdz : S.az - S.tz, bl = own ? 1 : Math.hypot(bx, bz) || 1;
        const sx = S.tx + bx / bl * D.back, sz = S.tz + bz / bl * D.back, sy = Math.max(S.ty + D.h, ground(sx, sz) + 6);
        S.sx = sx; S.sy = sy; S.sz = sz;
        const u = ss(0, tl * 0.6, S.t);
        S.x = lerp(S.ax, sx, u); S.y = lerp(S.ay, sy, u); S.z = lerp(S.az, sz, u);
        S.vx = S.vy = S.vz = 0;
        turnTo(S.tx, S.tz, dt, 4);
        if (S.t > tl * 0.5 && S.t - dt <= tl * 0.5) sfxAt().eagleStoop222?.(1.2, tl * 0.5 + D.dur);
        if (S.t > tl * 0.35 && Math.random() < dt * 30) { const a = Math.random() * TAU, r = 1.2 + Math.random() * 1.8, gx = S.tx + Math.sin(a) * r, gz = S.tz + Math.cos(a) * r; burst(Math.random() < 0.6 ? 'dust' : 'leaf', gx, ground(gx, gz) + 0.15, gz, 2, { speed: 2.5, up: 0.6, spread: 0.5, dir: tmp.set(Math.sin(a), 0.2, Math.cos(a)) }); }
        if (S.t >= tl) { set('dive'); S.ax = S.x; S.ay = S.y; S.az = S.z; }
        break;
      }
      case 'dive': {
        const D = T2.dive, u = clamp(S.t / D.dur, 0, 1);
        divePoint222(S.ax, S.ay, S.az, S.tx, S.ty + 1.3, S.tz, u, dp);
        S.vx = (dp.x - S.x) / dt; S.vz = (dp.z - S.z) / dt;
        S.x = dp.x; S.y = dp.y; S.z = dp.z;
        if (u >= 1) {
          emit('slam', { x: S.tx, z: S.tz });
          sfxAt().critThump218?.(1.5, true);
          burst('dust', S.tx, S.ty + 0.15, S.tz, 22, { speed: 5, up: 1.4, spread: 1.4 });
          burst('grit', S.tx, S.ty + 0.2, S.tz, 10, { speed: 4, up: 3, spread: 0.8 });
          const hit = !hDead && Math.hypot(S.hx - S.tx, S.hz - S.tz) < D.r && Math.abs(S.hy - S.ty) < 2 && hurtHunter(h, D.dmg, true, 'dive', S.ax, S.az);
          S.vx = S.vz = 0;
          if (S.rage && !S.second) { S.vy = 8; startDive(true); S.ax = S.x; S.ay = S.y; S.az = S.z; break; }
          S.aerialLeft--;
          if (hit) { S.vy = 7; set('climb'); }
          else { S.y = S.ty + BODY_H; S.rec = D.rec * recK(); set('diveRec'); sfxAt().eagleHuff222?.(0.8); }
        }
        break;
      }
      case 'skimTell': {
        const Sk = T2.skim, tl = Sk.tell * tellK();
        if (!S.locked) { S.lx = S.hx; S.lz = S.hz; if (S.t > tl - Sk.lock) { S.locked = true; emit('lock', { kind: 'skim' }); } }
        const x0 = S.lx - S.ldx * Sk.len * LANE_IN, z0 = S.lz - S.ldz * Sk.len * LANE_IN, y0 = ground(x0, z0) + Sk.h;
        if (S.t > tl * 0.3 && Math.random() < dt * 34) { const v = Math.random(), off = (Math.random() - 0.5) * Sk.w * 1.4, gx = x0 + S.ldx * Sk.len * v + S.ldz * off, gz = z0 + S.ldz * Sk.len * v - S.ldx * off; burst(Math.random() < 0.55 ? 'dust' : 'leaf', gx, ground(gx, gz) + 0.15, gz, 2, { speed: 2.2, up: 0.9, spread: 0.6, dir: tmp.set(S.ldx, 0.3, S.ldz) }); }
        const u = ss(0, tl, S.t);
        S.x = lerp(S.ax, x0, u); S.z = lerp(S.az, z0, u); S.y = lerp(S.ay, y0, Math.pow(u, 0.7)) + Math.sin(u * Math.PI) * 2;
        const rdx = x0 - S.ax, rdz = z0 - S.az, rl = Math.hypot(rdx, rdz);
        if (ON223 && u < 0.97 && rl > 1 && S.y - ground(S.x, S.z) < 14) {
          const kk = 1 - ss(0.75, 0.97, u), dx = rdx / rl, dz = rdz / rl, nx = -dz, nz = dx;
          for (let i = 0; i < near.length; i++) {
            const c = near[i];
            if (c.low) continue;
            const m = c.r + EAGLE223.wing.body, bx = S.x - c.x, bz = S.z - c.z, al = bx * dx + bz * dz;
            if (Math.abs(al) >= m || Math.abs(bx * nx + bz * nz) >= m) continue;
            const sd = ((c.x - S.ax) * nx + (c.z - S.az) * nz) >= 0 ? -1 : 1, need = Math.sqrt(m * m - al * al), q = (bx * nx + bz * nz) * sd;
            if (q < need) { const p = (need - q) * kk; S.x += nx * sd * p; S.z += nz * sd * p; }
          }
          if (!Number.isFinite(S.x + S.z)) { S.x = lerp(S.ax, x0, u); S.z = lerp(S.az, z0, u); }
        }
        const f = u < 0.85 ? Math.atan2(x0 - S.x, z0 - S.z) : Math.atan2(S.ldx, S.ldz);
        if (Number.isFinite(f)) S.facing = wrap(S.facing + clamp(wrap((u > 0.6 ? Math.atan2(S.ldx, S.ldz) : f) - S.facing), -4 * dt, 4 * dt));
        if (S.t >= tl) { set('skim'); S.x = x0; S.z = z0; S.facing = Math.atan2(S.ldx, S.ldz); S.ax = 0; sfxAt().eagleWing222?.(1.2); }
        break;
      }
      case 'skim': {
        const Sk = T2.skim, v = Sk.speed * spdK();
        const prevS = (S.x - S.lx) * S.ldx + (S.z - S.lz) * S.ldz;
        S.vx = S.ldx * v; S.vz = S.ldz * v; S.vy = 0;
        S.x += S.vx * dt; S.z += S.vz * dt; S.ax += v * dt;
        S.y += (ground(S.x, S.z) + Sk.h - S.y) * Math.min(1, dt * 10);
        const along0 = (S.hx - S.lx) * S.ldx + (S.hz - S.lz) * S.ldz, lat = Math.abs((S.hx - S.lx) * S.ldz - (S.hz - S.lz) * S.ldx);
        const curS = (S.x - S.lx) * S.ldx + (S.z - S.lz) * S.ldz;
        if (!S.hit && !hDead && prevS <= along0 && curS >= along0 - 0.4 && lat < Sk.w) { S.hit = true; hurtHunter(h, Sk.dmg, true, 'skim', S.hx - S.ldx * 2, S.hz - S.ldz * 2); }
        if (Math.random() < dt * 30) burst(Math.random() < 0.5 ? 'leaf' : 'dust', S.x, ground(S.x, S.z) + 0.2, S.z, 2, { speed: 3, up: 1.5, spread: 0.8 });
        if (S.ax > Sk.len) { S.aerialLeft--; S.vy = 6; set('climb'); }
        break;
      }
      case 'airFlinch': case 'fallDown': {
        S.vy -= 14 * dt; S.vx *= Math.exp(-2 * dt); S.vz *= Math.exp(-2 * dt);
        step(dt);
        const gy = ground(S.x, S.z) + BODY_H - 0.5;
        if (S.y <= gy + 0.05 || S.t > 2) {
          S.y = gy; sfxAt().critThump218?.(1.3, true); burst('dust', S.x, ground(S.x, S.z) + 0.1, S.z, 18, { speed: 4, up: 1.2, spread: 1.4 }); emit('slam', { x: S.x, z: S.z });
          S.groundLeft = 2;
          if (S.state === 'fallDown') { S.rec = T.wingT * 0.25; set('wingBreak'); } else { S.rec = 3.0 * recK(); set('escapeRest'); }
        }
        break;
      }
      case 'grabTell': {
        sitGround(dt); turnTo(S.hx, S.hz, dt, 5);
        if (S.t >= (S.rage ? T.grab.rageTell : T.grab.tell)) { set('grab'); sfxAt().eagleWing222?.(1.2); }
        break;
      }
      case 'grab': {
        const Gb = T.grab, k = ss(0, Gb.lunge, S.t) - ss(0, Gb.lunge, S.t - dt);
        S.x += Math.sin(S.facing) * 2.4 * k; S.z += Math.cos(S.facing) * 2.4 * k;
        S.y = ground(S.x, S.z) + BODY_H - 0.2 + Math.sin(clamp(S.t / Gb.lunge, 0, 1) * Math.PI) * 0.8;
        talonPoint(tmp2);
        if (!S.caught && !hDead && Math.hypot(S.hx - tmp2.x, S.hz - tmp2.z) < Gb.reach && h.state !== 'down' && !(h.invuln > 0) && !(h.state === 'dodge' && h.t > 0.03 && h.t < 0.36 + FX229.dodge + EASE345.dodge))   {
          S.caught = true; S.mash = 0; S.wasDodge = h.state === 'dodge'; S.holdT = 0; set('lift');
          emit('caught'); sfxAt().eagleScream222?.(1.4, 0.8);
          break;
        }
        if (S.t >= Gb.lunge) { S.rec = 1.3 * recK(); set('grabMiss'); }
        break;
      }
      case 'lift': {
        const Gb = T.grab;
        S.holdT += dt;
        const u = ss(0, Gb.liftT, S.t);
        S.y = ground(S.x, S.z) + BODY_H + 0.8 + (Gb.lift + 1.0) * u;
        S.beatT -= dt; if (S.beatT <= 0) { S.beatT = 0.34; sfxAt().eagleWing222?.(1.2); burst('dust', S.x, ground(S.x, S.z) + 0.1, S.z, 6, { speed: 3, up: 0.6, spread: 1.6 }); }
        const dg = h.state === 'dodge';
        if (dg && !S.wasDodge) { S.mash++; emit('mash', { n: S.mash }); }
        S.wasDodge = dg;
        if (!hDead) holdHunter(h);
        if (S.mash >= (S.rage ? Gb.rageMash : Gb.mash)) {
          letGo(h, false); emit('escape'); sfxAt().eagleScream222?.(1.1, 0.5);
          S.vx = -Math.sin(S.facing) * 2; S.vz = -Math.cos(S.facing) * 2; S.vy = 0;
          set('airFlinch');
          break;
        }
        if (S.holdT >= Gb.hold || hDead) {
          letGo(h, true); emit('dropped');
          S.vy = 6; S.vx = Math.sin(S.facing) * 4; S.vz = Math.cos(S.facing) * 4;
          S.aerialLeft = Math.max(S.aerialLeft, 1); set('climb');
        }
        break;
      }
      case 'diveRec': {
        sitGround(dt);
        if (S.t > S.rec * 0.5) turnTo(S.hx, S.hz, dt, 1.2);
        if (!S.grabbed && S.t > 0.35 && S.t < S.rec && !hDead && S.dist < T.grab.r && Math.abs(S.ang) < T.grab.cone && Math.random() < dt * 4) {
          S.grabbed = true; set('grabTell'); sfxAt().eagleScream222?.(1.3, 0.5); emit('tell', { kind: 'grab' }); break;
        }
        if (S.t > S.rec) { if (S.aerialLeft <= 0) { S.groundLeft = Math.round(rnd(T.rest.ground)); S.rec = T.rest.t * 0.7 * recK(); set('rest'); } else startTakeoff(); }
        break;
      }
      case 'grabMiss': case 'escapeRest': case 'rest': {
        sitGround(dt);
        if (S.t > S.rec * 0.6) turnTo(S.hx, S.hz, dt, 0.8);
        S.beatT -= dt; if (S.state !== 'grabMiss' && S.beatT <= 0) { S.beatT = 1.5; sfxAt().eagleHuff222?.(0.45); }
        if (S.t > S.rec) { if (S.state === 'grabMiss') startTakeoff(); else { S.think = 0.3; set('stand'); } }
        break;
      }
      case 'stand': {
        sitGround(dt);
        if (S.dist > T.beak.reach + 0.8 && S.dist < 14) walk(S.hx, S.hz, 2.2 * spdK(), dt); else turnTo(S.hx, S.hz, dt, 2.2);
        S.think -= dt;
        if (S.think <= 0 && !hDead) chooseGround();
        if (S.broken <= 0 && S.groundLeft <= 0 && S.t > 1.5) startTakeoff();
        break;
      }
      case 'beakTell': {
        sitGround(dt); turnTo(S.hx, S.hz, dt, 3);
        if (S.t >= T.beak.tell * tellK()) { set('beak'); sfxAt().eagleClack222?.(1.4); beakPoint(tmp2); S.ax = tmp2.x; S.az = tmp2.z; }
        break;
      }
      case 'beak': {
        const Bk = T.beak, k = ss(0, Bk.dur, S.t) - ss(0, Bk.dur, S.t - dt);
        S.x += Math.sin(S.facing) * 1.4 * k; S.z += Math.cos(S.facing) * 1.4 * k;
        sitGround(dt);
        beakPoint(tmp2);
        if (!S.hit && !hDead && S.t > Bk.dur * 0.4) {
          const ex = tmp2.x - S.ax, ez = tmp2.z - S.az, el = Math.hypot(ex, ez) || 1;
          const u = clamp(((S.hx - S.ax) * ex + (S.hz - S.az) * ez) / (el * el), 0, 1.3);
          const px = S.ax + ex * u, pz = S.az + ez * u;
          if (Math.hypot(S.hx - px, S.hz - pz) < Bk.r && Math.abs(S.hy + 0.9 - tmp2.y) < 2.6) { S.hit = true; hurtHunter(h, Bk.dmg, true, 'beak', S.x, S.z); }
        }
        if (S.t >= Bk.dur) { burst('dust', tmp2.x, ground(tmp2.x, tmp2.z) + 0.1, tmp2.z, 8, { speed: 2, up: 0.8, spread: 0.6 }); S.rec = Bk.rec * recK(); set('beakRec'); }
        break;
      }
      case 'beakRec': case 'buffetRec': case 'flinch': {
        sitGround(dt);
        const lim = S.state === 'flinch' ? T.flinch : S.rec;
        if (S.t > lim * 0.7) turnTo(S.hx, S.hz, dt, 1);
        if (S.t > lim) { S.think = 0.35; set('stand'); }
        break;
      }
      case 'wingBreak': {
        sitGround(dt);
        if (S.t > 1.6) { S.think = 0.4; set('stand'); }
        break;
      }
      case 'buffetTell': {
        sitGround(dt); turnTo(S.hx, S.hz, dt, 2.2);
        if (S.t >= T.buffet.tell * tellK()) { set('buffet'); S.ax = 0; }
        break;
      }
      case 'buffet': {
        const Bf = T.buffet;
        sitGround(dt);
        for (let i = 0; i < Bf.beats.length; i++) {
          if (S.t >= Bf.beats[i] + 0.12 && S.ax <= i) {
            S.ax = i + 1;
            sfxAt().eagleGust222?.(1.2);
            const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
            for (let k = 0; k < 3; k++) {
              const dd = 2 + k * 2;
              burst('dust', S.x + fx * dd, ground(S.x + fx * dd, S.z + fz * dd) + 0.2, S.z + fz * dd, 8, { speed: 6, up: 0.8, spread: 1.2, dir: tmp.set(fx, 0.15, fz) });
              burst('leaf', S.x + fx * dd, ground(S.x + fx * dd, S.z + fz * dd) + 0.5, S.z + fz * dd, 8, { speed: 8, up: 1.5, spread: 1.0, dir: tmp.set(fx, 0.3, fz) });
            }
            emit('gust', { x: S.x + fx * 3, z: S.z + fz * 3, r: Bf.r });
            if (!S.hit && !hDead && S.dist < Bf.r && Math.abs(S.ang) < Bf.cone) {
              S.hit = true;
              if (hurtHunter(h, Bf.dmg, true, 'buffet', S.x, S.z) && h.knock) h.knock.set(Math.sin(Math.atan2(S.hx - S.x, S.hz - S.z)), 0, Math.cos(Math.atan2(S.hx - S.x, S.hz - S.z))).multiplyScalar(Bf.push);
            }
          }
        }
        if (S.t >= Bf.dur) { S.rec = Bf.rec * recK(); set('buffetRec'); }
        break;
      }
      case 'rageRoar': {
        sitGround(dt);
        if (S.t > 1.2) { S.think = 0.2; set('stand'); }
        break;
      }
    }
    if (S.caught && S.state !== 'lift') letGo(h, false);
    fallTick(h, dt);
    S.air = AIR.has(S.state);
    if (S.air && P.flapA > 0.4 && S.state !== 'lift' && S.state !== 'launch' && S.state !== 'takeoff' && S.state !== 'landing') { S.beatT -= dt; if (S.beatT <= 0) { S.beatT = 1 / Math.max(0.5, P.flapRate); if (S.dist < 40) sfxAt().eagleWing222?.(0.6); } }
    pose(dt);
    shadowUpdate(dt);
    return ev;
  }
  function shadowUpdate(dt) {
    let op = 0, x = S.x, z = S.z, sc = K * 0.9, yaw = S.facing;
    const st = S.state;
    if (S.alive && st === 'diveTell') {
      const tl = S.second ? T.dive.second : S.rage ? T.dive.rageTell : T.dive.tell, u = clamp(S.t / tl, 0, 1);
      x = S.tx; z = S.tz; op = 0.45 + 0.5 * u; sc = lerp(K * 0.4, K * 0.75, u);
      yaw = Math.atan2(S.tx - S.ax, S.tz - S.az);
    } else if (S.alive && st === 'dive') { x = S.tx; z = S.tz; op = 0.95; sc = K * 0.8; yaw = Math.atan2(S.tx - S.ax, S.tz - S.az); }
    else if (S.air && S.alive || (!S.alive && S.y > ground(S.x, S.z) + BODY_H)) {
      const hgt = S.y - ground(S.x, S.z);
      op = clamp(0.75 - hgt * 0.012, 0.35, 0.7) * (st === 'patrol' || st === 'circle' || st === 'retreat' ? 1 : 0.6);
      sc = K * (0.75 + 0.15 * Math.cos(P.U * 2)) * (1 - 0.45 * clamp(P.W, 0, 1));
    }
    const cd = Math.hypot(camera.position.x - x, camera.position.z - z);
    if (cd > 90) op = 0;
    const o = shadowMat.opacity + (op - shadowMat.opacity) * Math.min(1, dt * 8);
    shadowMat.opacity = Number.isFinite(o) ? o : 0;
    shadow.visible = shadowMat.opacity > 0.01;
    if (shadow.visible) {
      let gy = ground(x, z);
      gy = Math.max(gy, ground(x + 2, z) - 0.25, ground(x - 2, z) - 0.25, ground(x, z + 2) - 0.25, ground(x, z - 2) - 0.25);
      shadow.position.set(x, gy + 0.12, z); shadow.rotation.set(0, yaw + Math.PI, 0); shadow.scale.set(sc, 1, sc * 0.55);
    }
    let lo = 0;
    const LA = EAGLE223.lane, opK = ON223 ? LA.op / 0.9 : 1;
    if (S.alive && st === 'skimTell') { lo = (0.35 + 0.55 * ss(0, T.skim.tell * tellK(), S.t)) * opK; laneRev = ON223 ? ss(0, LA.draw * T.skim.tell * tellK(), S.t) : 1; }
    else if (S.alive && st === 'skim') { lo = 0.85 * (1 - ss(0.6, 1, S.ax / T.skim.len)) * opK; laneRev = 1; }
    const l2 = laneMat.opacity + (lo - laneMat.opacity) * Math.min(1, dt * 10);
    laneMat.opacity = Number.isFinite(l2) ? Math.min(1, l2) : 0;
    lane.visible = laneMat.opacity > 0.01;
    if (lane.visible && ON223) drapeLane(laneRev);
    else if (lane.visible) {
      lane.position.set(S.lx + S.ldx * T.skim.len * (0.5 - LANE_IN), ground(S.lx, S.lz) + 0.1, S.lz + S.ldz * T.skim.len * (0.5 - LANE_IN));
      lane.rotation.set(0, Math.atan2(S.ldx, S.ldz), 0); lane.scale.set(T.skim.w * 2, 1, T.skim.len);
    }
  }
  let laneRev = 1;
  function drapeLane(rev) {
    const L = T.skim.len, s0 = -L * LANE_IN, s1 = L * (1 - LANE_IN), sE = s0 + (s1 - s0) * clamp(fin(rev, 1), 0.03, 1);
    const w = T.skim.w, rx = S.ldz, rz = -S.ldx, up = 0.1 + EAGLE223.lane.lift;
    const pa = laneGeo.attributes.position, ua = laneGeo.attributes.uv, P3 = pa.array, U2 = ua.array;
    for (let j = 0; j < LNV; j++) {
      const s = s0 + (sE - s0) * j / (LNV - 1), v = (s - s0) / (s1 - s0);
      for (let i = 0; i < 3; i++) {
        const off = (i - 1) * w, x = S.lx + S.ldx * s + rx * off, z = S.lz + S.ldz * s + rz * off, y = ground(x, z) + up;
        const n = j * 3 + i;
        if (!Number.isFinite(x + y + z)) continue;
        P3[n * 3] = x; P3[n * 3 + 1] = y; P3[n * 3 + 2] = z; U2[n * 2] = i / 2; U2[n * 2 + 1] = v;
      }
    }
    pa.needsUpdate = true; ua.needsUpdate = true;
  }
  function reset(full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.x = eyrie.nx; S.z = eyrie.nz; S.y = eyrie.ny + BODY_H; S.vx = S.vy = S.vz = 0; S.facing = Math.PI;
    S.hp = kept ? S.keep : S.maxHp;
    if (!kept) S.rage = false;
    S.alive = true; S.engaged = false; S.away = 0; S.stagger = 0; S.deadT = 0; S.dropped = false; S.flash = 0; S.jolt = 0; S.head = false; S.broke = false;
    S.caught = false; S.falling = false; S.broken = 0; S.wingDmg = 0; S.wingAt = T.wingAt; S.brokeOnce = false; S.noticed = false;
    root.visible = true;
    P.dead = 0;
    set('perch');
  }
  const bird = {
    T, root, state: S, events: ev, spheres: SPH,
    get name() { return T.name; },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; }, get y() { return S.y; },
    get fighting() { return S.alive && S.engaged; },
    get rage() { return S.rage; },
    get air() { return S.air; },
    get telling() { return S.alive && S.engaged && TELLS.has(S.state) ? S.state : ''; },
    get opening() { return S.alive && S.engaged && OPEN.has(S.state); },
    update, reset,
    hurtSpheres() { if (!S.alive) return []; return updateSpheres(); },
    headPoint,
    hitMul(s) { return T.mul[s.part] || 1; },
    takeHit(dmg, fromPos, part = {}, charge = 0) {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      const out = { dmg };
      if (!S.engaged) engage('struck');
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.max(S.jolt, Math.min(1, 0.35 + dmg / 140));
      if (S.hp <= 0) {
        S.alive = false; S.engaged = false; S.kills++; S.head = !!part.head; S.broke = S.brokeOnce; S.deadT = 0;
        if (S.caught) letGo(hunter, false);
        if (S.air) { S.vy = Math.min(S.vy, 0); }
        set('dead');
        sfxAt().eagleDie222?.(1);
        out.killed = true; return out;
      }
      if (part.wing) {
        S.wingDmg += dmg;
        if (S.wingDmg >= S.wingAt && (!S.air || LOW.has(S.state))) {
          S.wingDmg = 0; S.wingAt += T.wingStep; S.broken = T.wingT; S.brokeOnce = true;
          if (S.caught) letGo(hunter, false);
          out.broke = true; emit('wingBreak');
          sfxAt().eagleScream222?.(1.5, 1.1);
          if (S.air) { set('fallDown'); } else { S.rec = 1.6; set('wingBreak'); }
          S.stagger = 0;
          return out;
        }
      }
      S.stagger += dmg * (0.6 + 0.4 * fin(charge)) * (part.head ? 1.5 : 1);
      if (S.stagger >= T.staggerAt && S.sinceStag > 2) {
        if (LOW.has(S.state) && S.state !== 'dive') {
          S.stagger = 0; S.sinceStag = 0; if (S.caught) letGo(hunter, false);
          set('airFlinch'); sfxAt().eagleScream222?.(1.0, 0.5); out.staggered = true;
        } else if (!S.air && CALM.has(S.state) || /Tell$/.test(S.state) && !S.air) {
          S.stagger = 0; S.sinceStag = 0;
          set('flinch'); sfxAt().eagleScream222?.(0.9, 0.4); out.staggered = true;
        }
      }
      return out;
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      return { state: S.state, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), y: f(S.y), z: f(S.z), facing: f(S.facing), dist: f(S.dist), ang: f(S.ang), air: S.air,
        engaged: S.engaged, alive: S.alive, rage: S.rage, caught: S.caught, falling: S.falling, mash: S.mash, broken: f(Math.max(0, S.broken)), wingDmg: Math.round(S.wingDmg), wingAt: S.wingAt,
        aerialLeft: S.aerialLeft, groundLeft: S.groundLeft, kills: S.kills, outing: S.outing, keep: Math.round(S.keep || 0), patrols: S.patrolN, circleY: f(circleY) };
    },
    force(state) {
      if (!S.alive) return 'dead';
      if (state === 'patrol') { S.patrolT = 0; return S.state; }
      if (state === 'engage') { engage('test'); return S.state; }
      if (!S.engaged) { S.engaged = true; S.outing++; }
      if (state === 'dive') { if (!S.air) { S.y = circleY; S.air = true; } startDive(false); }
      else if (state === 'skim') { if (!S.air) { S.y = circleY; S.air = true; } if (!startSkim()) startDive(false); }
      else if (state === 'land') startLanding();
      else if (state === 'grab') { S.y = ground(S.x, S.z) + BODY_H; set('grabTell'); }
      else if (state === 'rage') { S.hp = Math.min(S.hp, Math.floor(S.maxHp * T.rageAt) - 1); enrage(); }
      else if (state === 'buffetTell' || state === 'beakTell' || state === 'rest' || state === 'stand') { S.rec = T.rest.t; S.groundLeft = 2; set(state); }
      else set(state);
      S.air = AIR.has(S.state);
      return S.state;
    },
    place(x, z, facing = S.facing, y = null) {
      if (!Number.isFinite(x + z + facing)) return bird.info();
      S.x = x; S.z = z; S.facing = facing; S.y = y != null && Number.isFinite(y) ? y : ground(x, z) + BODY_H; S.vx = S.vy = S.vz = 0;
      return bird.info();
    },
    poseNow() { return { ...P }; },
    talon(out) { return talonPoint(out || new THREE.Vector3()); },
  };
  reset(true);
  for (let i = 0; i < 4; i++) pose(0.5);
  const signs = { feathers: [], carcass: null, seen: { feather: false, carcass: false, shadow: false }, line: '', lineT: 0, plumeGiven: false };
  function buildSigns() {
    const Sg = T.signs;
    for (const [x, z, yaw] of Sg.feathers) {
      clearSpot(x, z, 0.5, cp);
      layFeather(cp.x, cp.z, yaw, 1.15); layFeather(cp.x + 0.6, cp.z - 0.35, yaw + 0.7, 0.8);
      signs.feathers.push([cp.x, cp.z]);
    }
    const [kx, kz, kyaw] = Sg.carcass;
    clearSpot(kx, kz, 1.2, cp);
    const ox = cp.x, oz = cp.z, gy = ground(ox, oz);
    const stain = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshStandardMaterial({ map: stainTex(), transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    stain.name = 'Eagle222Stain'; stain.rotation.x = -Math.PI / 2; stain.rotation.z = kyaw; stain.receiveShadow = true;
    stain.position.set(ox, gy + 0.04, oz);
    d.scene.add(stain);
    if (deerG) {
      const deer = deerG.scene.clone(true);
      deer.name = 'Eagle222Carcass';
      deer.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        o.material = [o.material].flat().map((m0) => { const m1 = m0.clone(); if (m1.color) m1.color.multiplyScalar(0.6).lerp(new THREE.Color(0x3a1810), 0.12); return m1; });
        if (o.material.length === 1) o.material = o.material[0];
      });
      const body = deer.getObjectByName('Body'), head = deer.getObjectByName('Head');
      if (body) { body.position.y -= 0.45; body.rotation.z += 2.3; }
      if (head) { head.rotation.x -= 0.9; head.rotation.y += 0.6; }
      deer.traverse((o) => { if (/^LegF/.test(o.name)) o.rotation.x -= 0.8; else if (/^LegB/.test(o.name)) o.rotation.x += 0.7; });
      deer.position.set(ox, gy, oz); deer.rotation.y = kyaw;
      d.scene.add(deer);
    }
    for (let i = 0; i < 4; i++) { const a = kyaw + i * 1.7; layFeather(ox + Math.cos(a) * (1.4 + i * 0.3), oz + Math.sin(a) * (1.4 + i * 0.3), a * 1.9, 0.7 + 0.2 * (i % 2)); }
    signs.carcass = [ox, oz];
    d.log(`eagle222 signs: ${signs.feathers.length} feathers, the carcass at ${ox.toFixed(1)},${oz.toFixed(1)}${deerG ? '' : ' (no deer model)'}, the eyrie at ${eyrie.nx.toFixed(1)},${eyrie.nz.toFixed(1)} y ${eyrie.ny.toFixed(1)} (${eyrie.pieces} pieces, ${eyrie.streaks} streaks)`);
  }
  try { buildSigns(); } catch (e) { console.warn('[eagle222] signs not built: ' + (e && e.message)); }
  const SIGN_LINES = {
    feather: ['大きな風切羽だ', '腕ほどの長さがある。とてつもなく大きな鳥がこの上を飛ぶ'],
    carcass: ['鹿が空から落ちてきたようだ', '岩に叩きつけられている。上を見ろ。谷の入口の崖に何かが巣くっている'],
    shadow: ['大きな影が森をよぎった', '上空を何かが飛んでいる。谷の入口の崖のほうへ戻っていった'],
  };
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  function seeSign(kind, p) {
    signs.seen[kind] = true; tally.signs[kind] = st.clock;
    const [a, b] = SIGN_LINES[kind];
    if (p) d.addFloat(a, tmp.set(p[0], ground(p[0], p[1]) + 1.4, p[1]), '');
    signs.line = '大熊鷹の痕跡' + sm(a + '。' + b); signs.lineT = T.signs.lineT;
    d.log('eagle222 sign seen: ' + kind);
  }
  function checkSigns(dt) {
    signTick225(signs, dt);
    st.signT -= dt;
    if (st.signT > 0) return;
    st.signT = 0.25;
    const H = hunter.pos, R2 = T.signs.seeR;
    if (!signs.seen.feather) for (const q of signs.feathers) if (Math.hypot(q[0] - H.x, q[1] - H.z) < R2.feather) {
      seeSign('feather', q);
      if (!signs.plumeGiven && !((G.inv.washiPlume || 0) > 0) && !G.loot.some((l) => !l.picked && l.id === 'washiPlume')) {
        signs.plumeGiven = true;
        const to = new THREE.Vector3(q[0] + 0.5, 0, q[1] + 0.4);
        d.resolveLootSpot(to); to.y = ground(to.x, to.z);
        d.makeLoot('washiPlume', new THREE.Vector3(q[0], ground(q[0], q[1]) + 0.4, q[1]), to, 0, false);
        d.log('eagle222 a plume to take');
      }
      break;
    }
    if (!signs.seen.carcass && signs.carcass && Math.hypot(signs.carcass[0] - H.x, signs.carcass[1] - H.z) < R2.carcass) seeSign('carcass', signs.carcass);
    if (!signs.seen.shadow && S.state === 'patrol' && S.dist < 22) seeSign('shadow', null);
  }
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, staggers: 0, breaks: 0, escapes: 0, caught: 0, drops: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [], last: null, signs: {}, airHits: 0, wind: 0 };
  const KILL_KEYS = ['fightT', 'hits', 'dmg', 'taken', 'hitsTaken', 'dodged', 'deaths', 'staggers', 'breaks', 'escapes', 'caught', 'drops', 'airHits'];
  const killBase = {};
  for (const n of KILL_KEYS) killBase[n] = 0;
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, beat: 0, beatAcc: 0, beatAt: -99, wasDead: false, died: false, campDone: true, visT: 0, hinted: new Set(), signT: 0,
    fell: false, homeKept: false, grace: graceState223() };
  const campZ = d.LAYOUT.gateZ - 3;
  const contact = new THREE.Vector3(), sweepV = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), camT = new THREE.Vector3();
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.9 };
  const lensOpt = { lateral: true, side: 1 }; let lensPushes = 0;
  const sepOpt = { maxStep: 0.2 };
  const BEAT = { letGo: 0.35, rate: 3.0, grace: 1.2, len: 2.0 };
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
    if (!S.alive || !root.visible) return false;
    const Hh = hunter;
    if (S.dist > reach + K * 0.6) return false;
    let best = null, bs = 0;
    const chest = Hh.pos.y + 0.9;
    for (const s of bird.hurtSpheres()) {
      if (s.c.y - s.r - chest > T.airReach || chest - (s.c.y + s.r) > 1.6) continue;
      const dx = s.c.x - Hh.pos.x, dz = s.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.45 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    const beast = d.beast;
    if (beast && beast.alive && beast.root.visible && beast.pos.distanceTo(Hh.pos) + 1 < Math.hypot(best.c.x - Hh.pos.x, best.c.z - Hh.pos.z) - 2) return false;
    const w = Hh.weaponId, lv = d.levelOf(w);
    const airborne = S.air && LOW.has(S.state);
    const am = windAirMul222(airborne, traitOf(w).wind);
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head, level: lv }) * bird.hitMul(best) * am * (S.broken > 0 && best.head ? 1.2 : 1) * (opt.dmgMul ?? 1)));
    const res = bird.takeHit(dmg, Hh.pos, best, charge);
    const dealt = Number.isFinite(res.dmg) ? res.dmg : dmg;
    if (!bladeContact(best)) {
      contact.copy(Hh.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const fwd = Hh.forward(tmp2);
    sweepV.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (res.staggered || res.broke ? 0.06 : 0);
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) + (res.staggered || res.broke ? 0.3 : 0));
    cam.fovPunch = C.fov + C.fovCharge * charge + (res.staggered || res.broke ? 1.6 : 0);
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweepV.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || !!res.staggered || !!res.broke);
    particles.burst('blood', contact, 2 + Math.round(charge * 5), { speed: 4 + charge * 2, up: 2, spread: 0.45, dir: tmp.copy(sweepV).setY(0.5) });
    particles.burst('hair', contact, 5 + Math.round(charge * 8), { speed: 3 + charge * 2, up: 2.5, spread: 0.8 });
    if (charge >= 0.5 || res.killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    Hh.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dealt), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head));
    if (am > 1) { tally.airHits++; d.addFloat('風 x' + am.toFixed(2), tmp.set(contact.x, contact.y + 1.4, contact.z), 'head'); }
    if (res.staggered) { tally.staggers++; d.addFloat(S.air ? '落ちた！' : '怯んだ！', tmp.set(contact.x, contact.y + 2.2, contact.z), 'head'); }
    if (res.broke) { tally.breaks++; d.addFloat('翼を傷めた！', tmp.set(contact.x, contact.y + 2.4, contact.z), 'head'); d.banner(T.name, '翼を傷めて地に落ちた。今のうちに', 2.2); }
    tally.hits++; tally.dmg += dealt;
    d.log(`eagle222 hit ${dealt} c=${charge.toFixed(2)} ${best.part}#${best.i} hp=${Math.round(S.hp)} ${S.state}${res.staggered ? ' STAGGER' : ''}${res.broke ? ' BREAK' : ''}${am > 1 ? ' AIR' : ''}`);
    fx233Hit('eagle', contact, sweepV, charge, (best.head || res.broke || S.broken > 0 ? 1 : 0) | (res.killed ? 2 : 0) | (res.staggered || res.broke ? 4 : 0));
    if (res.killed) onKill();
    return true;
  }
  function onKill() {
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    st.killT = st.clock;
    const k = {};
    for (const n of KILL_KEYS) { k[n] = +(tally[n] - killBase[n]).toFixed(1); killBase[n] = tally[n]; }
    tally.kills.push({ ...k, t: k.fightT, weapon: hunter.weaponId, rage: S.rage, head: S.head, broke: S.broke });
    tally.last = tally.kills[tally.kills.length - 1];
    setTimeout(() => { d.banner('討伐', T.name + 'を仕留めた', 2.2); $('banner')?.classList.add('kill'); }, 700);
    try { d.onKill?.('eagle', { rage: S.rage, head: S.head, broke: S.broke }); } catch (e) { console.warn('[eagle222] onKill', e); }
    d.log('eagle222 killed ' + JSON.stringify(tally.last));
  }
  function placeDrops(e) {
    const first = !G.owned.includes('oroshi') && !(G.inv.washiTalon > 0) && !G.loot.some((l) => l.id === 'washiTalon');
    const ids = rollEagleDrops(first, { broke: e.broke });
    const bx = e.x, bz = e.z;
    const base = Math.atan2(hunter.pos.x - bx, hunter.pos.z - bz), D = T.drop;
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2, r = D.r[0] + Math.random() * (D.r[1] - D.r[0]);
      const to = new THREE.Vector3(bx + Math.sin(a) * r, 0, bz + Math.cos(a) * r);
      d.resolveLootSpot(to);
      to.y = ground(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(bx, ground(bx, bz) + 1.2, bz), to, -i * 0.12, false);
    });
    d.saveGame('eagle222 drops');
    d.log('eagle222 drops ' + ids.join(','));
  }
  function tick(dt) {
    st.clock += dt;
    st.visT -= dt;
    if (st.visT <= 0) {
      st.visT = 0.5;
      const c = camera.position;
      root.visible = Math.hypot(c.x - S.x, c.z - S.z) < 190 || S.engaged;
    }
    if (st.beat > 0) {
      st.beat -= dt;
      if (st.clock - st.beatAt < BEAT.grace) st.beatAcc = cam.turnAcc || 0;
      const turned = (cam.turnAcc || 0) - (Number.isFinite(st.beatAcc) ? st.beatAcc : (cam.turnAcc || 0));
      if (turned > BEAT.letGo) st.beat = 0;
      else if (dt > 0 && !cam.lock) {
        const want = Math.atan2(hunter.pos.x - S.x, hunter.pos.z - S.z), e = wrap(want - cam.yaw - (cam.occSwing || 0)), r = BEAT.rate * dt;
        if (Number.isFinite(e)) cam.yaw += Math.max(-r, Math.min(r, e * Math.min(1, dt * 4)));
      }
    }
    const was = S.engaged && S.alive, wasDown = st.wasDead;
    S.hold = busy223('eagle') || graceHolds223(st.grace, dt, hunter.pos.x, hunter.pos.z);
    const evs = bird.update(dt, hunter);
    if (S.engaged && S.alive) { tally.fightT += dt; if (!was) tally.fights++; }
    for (const e of evs) {
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt();
        G.hitstop = 0.1; G.hitShake = 0.001;
        cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.85 : 0.5));
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        particles.burst('dust', tmp.copy(hunter.pos).setY(hunter.pos.y + 0.4), 10, { speed: 3, up: 2 });
        if (e.heavy && hunter.knock && e.kind !== 'buffet') hunter.knock.multiplyScalar(1.2);
        tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        d.log(`eagle222 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'fall') {
        sfx.hurt(); cam.trauma = Math.min(1, cam.trauma + 0.4);
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        tally.taken += e.dmg; tally.hitsBy.fall = (tally.hitsBy.fall || 0) + 1;
        d.log(`eagle222 the hunter fell, ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'caught') {
        tally.caught++; cam.trauma = Math.min(1, cam.trauma + 0.5);
        d.addFloat('回避を連打して振りほどけ！', tmp.copy(hunter.pos).setY(hunter.pos.y + 2.5), 'head');
        d.log('eagle222 the talons closed on the hunter');
      } else if (e.type === 'mash') { d.addFloat('もがく ' + e.n + '/' + (S.rage ? T.grab.rageMash : T.grab.mash), tmp.copy(hunter.pos).setY(hunter.pos.y + 2.2), ''); }
      else if (e.type === 'escape') {
        tally.escapes++;
        d.addFloat('振りほどいた！', tmp.copy(hunter.pos).setY(hunter.pos.y + 2.3), 'head');
        d.log('eagle222 the hunter tore free');
      } else if (e.type === 'dropped') { tally.drops++; d.log('eagle222 dropped the hunter from ' + hunter.pos.y.toFixed(1)); }
      else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'engage') {
        d.banner(T.name, e.why === 'struck' ? '大熊鷹が怒って舞い上がる' : '崖の上から大熊鷹が舞い降りてくる', 2.6);
        st.beat = BEAT.len; st.beatAt = st.clock; st.beatAcc = cam.turnAcc || 0;
        d.log('eagle222 engages (' + e.why + ')');
      } else if (e.type === 'rage') {
        d.banner(T.name, '怒り狂う。急降下が二度来る', 2.2);
        d.log('eagle222 enraged at hp ' + Math.round(S.hp));
      } else if (e.type === 'slam') { cam.trauma = Math.min(1, cam.trauma + (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 9 ? 0.55 : 0.15)); d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.1, e.z), 1.8, 0x9a9488); }
      else if (e.type === 'gust') { if (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < e.r + 2) cam.trauma = Math.min(1, cam.trauma + 0.25); }
      else if (e.type === 'giveup') { tally.giveUps++; if (e.dead) { st.fell = true; tally.deaths++; } d.addFloat(T.name + 'は崖の巣へ戻った', tmp.set(S.x, S.y + 2, S.z), ''); d.log('eagle222 gives up' + (e.dead ? ' (the hunter fell)' : '') + ', hp kept ' + Math.round(S.hp)); }
      else if (e.type === 'patrol') d.log('eagle222 patrol #' + S.patrolN);
      else if (e.type === 'scream') d.log('eagle222 screams over the hunter');
      else if (e.type === 'wingBreak') d.log('eagle222 wing broken');
      else if (e.type === 'drops') placeDrops(e);
    }
    if (hunter.state === 'dead' && !st.wasDead && S.engaged) tally.deaths++;
    st.wasDead = hunter.state === 'dead';
    if (S.alive && !S.air && !S.caught && !S.falling && hunter.state !== 'dead' && S.dist < 6) {
      const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
      cap.ax = S.x + fx * 0.6; cap.az = S.z + fz * 0.6; cap.bx = S.x - fx * 1.0; cap.bz = S.z - fz * 1.0; cap.r = 0.95;
      if (capsuleClear(hunter.pos, 0.38, cap) < 0) {
        const ox = hunter.pos.x, oz = hunter.pos.z;
        sepOpt.maxStep = 6 * dt;
        capsulePush(hunter.pos, 0.38, cap, sepOpt);
        const ny = heightAt(hunter.pos.x, hunter.pos.z);
        if (!Number.isFinite(hunter.pos.x + hunter.pos.z + ny)) { hunter.pos.x = ox; hunter.pos.z = oz; } else if (!airHold239(hunter)) hunter.pos.y = Math.max(hunter.pos.y, ny);
      }
    }
    checkSigns(dt);
    if (BOSS223.on && wasDown && hunter.state !== 'dead') {
      if (st.fell && S.alive) { S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); bird.reset(false); st.homeKept = true; d.log('eagle222 on its eyrie after the fall, wounds kept: hp ' + Math.round(S.hp)); }
      st.fell = false;
      graceStart223(st.grace, hunter.pos.x, hunter.pos.z);
    }
    fight223('eagle', S.alive && S.engaged);
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        if (st.died && S.alive) { st.died = false; if (!st.homeKept) S.keep = Math.min(S.maxHp, (S.keep || S.hp) + S.maxHp * T.keepHurt); st.homeKept = false; bird.reset(false); d.log('eagle222 on its eyrie, wounds kept: hp ' + Math.round(S.hp)); }
        else { st.died = false; st.homeKept = false; bird.reset(true); d.log('eagle222 on its eyrie again for the next outing'); }
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.campDone = false;
  }
  function bossHud(dt) {
    const el = $('boss');
    if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const own = S.dist < T.bar && ((S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3));
    if (st.bar === 'eagle' && !own) { st.bar = ''; if (hudRelease223('eagle', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('eagle', el)) {
      if (st.bar !== 'eagle') { st.bar = 'eagle'; nameEl.textContent = T.name; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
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
  const TIP = '影が地面で大きくなったら急降下、地に帯が見えたら低空の爪。降りて息をつく時と、翼を斬って地に落とした時が攻めどき';
  const LINES = {
    diveTell: '翼をたたんだ！' + sm('影の真ん中に落ちてくる。影から転がり出る'),
    dive: '急降下！' + sm('影の外へ'),
    skimTell: (ON223 ? '地面の草が帯状に倒れる！' : '地面に暗い帯が走る！') + sm('低く飛んで爪でさらう。帯から横へ外れる'),
    skim: '低空でさらいに来る！' + sm('横へ'),
    buffetTell: '翼を高く振り上げた！' + sm('羽ばたきの突風が来る。横か後ろへ回る'),
    beakTell: '首を引いて冠羽を立てた！' + sm('嘴で突いてくる。横へ'),
    grabTell: '翼を跳ね上げた！' + sm('つかみに来る。すぐに転がる'),
    lift: 'つかまれた！' + sm('回避を連打して振りほどけ'),
    rest: '降りて息をついている！' + sm('翼と頭を斬れ。翼を斬り続ければ地に落ちる'),
    diveRec: '爪が地面に刺さっている！' + sm('今のうちに斬れ'),
    wingBreak: '翼を傷めた！' + sm('しばらく飛べない。頭を狙え'),
  };
  function objectiveFirst(lootLeft) {
    const Hp = hunter.pos;
    if (S.alive && S.engaged && S.dist < T.bar) {
      objF.target = null;
      const s = S.caught ? 'lift' : bird.telling || S.state;
      objF.text = LINES[s] || (bird.opening ? '隙だ！' + sm('翼か頭を斬れ。' + (S.rage ? '怒っている間は隙が短い' : '地に降りている間は飛べない'))
        : S.air ? (S.rage ? '怒り狂う大熊鷹を落とす' : '大熊鷹を落とす') + sm(TIP) : (S.rage ? '怒り狂う大熊鷹を倒す' : '大熊鷹を倒す') + sm(TIP));
      return objF;
    }
    if (S.alive && !S.engaged && S.state === 'perch' && Math.hypot(Hp.x - AR.x, Hp.z - AR.z) < T.wakeR + 16 && !signHeld225()) { objF.target = null; objF.text = '崖の上の巣' + sm('大熊鷹がこちらを見下ろしている。谷の入口の岩場に出れば舞い降りてくる'); return objF; }
    if (signs.lineT > 0 && !signHeld225()) { objF.target = null; objF.text = signs.line; return objF; }
    if (lootLeft && !S.alive) {
      for (const l of G.loot) if (!l.picked && EAGLE_IDS.includes(l.id) && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const Hp = hunter.pos;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - Hp.x, l.to.z - Hp.z) < 14) { lootNear = true; break; }
    if (!lootNear && canCraft(G.inv, 'oroshi', G.owned) && atHome299(Hp.x, Hp.z, campZ)) return { text: '拠点の鍛冶台で鷹爪鉈「颪」を打つ' + sm('大熊鷹の風切羽と鉤爪、冠羽、蒼鉄鉱がそろった'), target: d.LAYOUT.anvil, label: '鍛冶台' };
    if (!lootNear && !S.alive && Hp.z > campZ && ((G.inv.washiTalon || 0) + (G.inv.washiPlume || 0)) > 0 && Math.hypot(Hp.x - AR.x, Hp.z - AR.z) < 45) return { text: '拠点へ持ち帰る' + sm(T.name + 'の素材を背負って拠点へ'), target: homeAt, label: '拠点' };
    return null;
  }
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (S.alive && S.engaged && S.dist < T.bar) return bird.telling ? 'tell' : 'combat';
    if (!S.alive && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!S.alive || !S.engaged || hunter.state === 'dead') return null;
    if (S.state === 'diveTell' || S.state === 'dive') camT.set(S.tx, S.ty + 0.6, S.tz);
    else if (S.air && !LOW.has(S.state)) camT.set(S.x, hunter.pos.y + 1.0, S.z);
    else if (S.air) camT.set(S.x, ground(S.x, S.z) + Math.min(4, (S.y - ground(S.x, S.z)) * 0.5), S.z);
    else camT.set(S.x, S.y - 0.8, S.z);
    return Math.hypot(camT.x - hunter.pos.x, camT.z - hunter.pos.z) < T.camR ? camT : null;
  }
  function aim() {
    if (!S.alive || !S.engaged) return null;
    if (S.air && !LOW.has(S.state)) return null;
    let p = headPoint(aimP);
    if (!p || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 4) p = null;
    p = part345(p, bird.hurtSpheres(), hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
    if (p) p.y = Math.min(p.y, hunter.pos.y + 2.2);
    return p;
  }
  function lockPoint(F) {
    if (!S.alive || !S.engaged || !root.visible) return null;
    const gy = ground(S.x, S.z);
    lockP.set(S.x, !S.air ? S.y - 0.6 : LOW.has(S.state) ? gy + Math.min(4, Math.max(1.2, (S.y - gy) * 0.5)) : hunter.pos.y + 1.0, S.z);
    if (!Number.isFinite(lockP.x + lockP.y + lockP.z) || Math.hypot(lockP.x - hunter.pos.x, lockP.z - hunter.pos.z) > F) return null;
    return lockP;
  }
  function lensOff(p) {
    if (!S.alive || !root.visible || S.dist > 14) return;
    const fx = Math.sin(S.facing), fz = Math.cos(S.facing);
    const top = S.y + 1.6, bot = S.y - BODY_H;
    if (p.y > top || p.y < bot) return;
    cap.ax = S.x + fx * 0.8; cap.az = S.z + fz * 0.8; cap.bx = S.x - fx * 1.2; cap.bz = S.z - fz * 1.2; cap.r = 1.25;
    if (capsuleClear(p, 0.3, cap) >= 0) return;
    lensOpt.side = ((hunter.pos.x - S.x) * fz - (hunter.pos.z - S.z) * fx) >= 0 ? -1 : 1;
    const ox = p.x, oz = p.z;
    capsulePush(p, 0.3, cap, lensOpt);
    if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lensPushes++;
  }
  const SK = EAGLE223.sky, AW = EAGLE223.arrow;
  const sky = { w: 0, on: false, yawOn: false, acc: 0, see: true, seeT: 0, n: 0, turned: 0, tilt: 0, peak: 0, blockedT: 0, arrowOn: false, arrowN: 0, el: null, aa: 0, atell: false, dbgSee: false };
  const skyV = new THREE.Vector3();
  function skyWindow() {
    if (!ON223 || !S.alive || !S.engaged || S.state !== 'diveTell' || hunter.state === 'dead' || S.caught || S.falling || G.forging) return false;
    const tl = S.second ? T.dive.second : S.rage ? T.dive.rageTell : T.dive.tell;
    return S.t < tl - T.dive.lock;
  }
  const skySees = (px, py, pz) => lineSees(camera.position.x, camera.position.y, camera.position.z, px, py, pz);
  function lineSees(ax, ay, az, px, py, pz) {
    const dx = px - ax, dy = py - ay, dz = pz - az, L = Math.hypot(dx, dy, dz);
    if (!Number.isFinite(L) || L < 1) return true;
    const n = Math.min(40, Math.ceil(L / 1.5));
    for (let i = 1; i < n; i++) {
      const u = i / n, x = ax + dx * u, y = ay + dy * u, z = az + dz * u, hh = y - ground(x, z);
      if (hh < 0.2) return false;
      if (hh < SK.crownY[0] || hh > SK.crownY[1] || u * L > SK.crownNear) continue;
      for (let k = 0; k < near.length; k++) {
        const c = near[k];
        if (c.low || c.rock) continue;
        const ox = x - c.x, oz = z - c.z, rr = SK.canopy + c.r * 2;
        if (ox * ox + oz * oz < rr * rr) return false;
      }
    }
    return true;
  }
  function skyStep(realDt) {
    const dt = Number.isFinite(realDt) && realDt > 0 ? Math.min(realDt, 0.1) : 0;
    const win = skyWindow();
    if (win && !sky.on) { sky.on = true; sky.n++; sky.yawOn = !cam.lock; sky.acc = cam.turnAcc || 0; sky.seeT = 0; sky.see = true; }
    else if (!win && sky.on) sky.on = false;
    if (sky.on) {
      sky.seeT -= dt;
      if (sky.seeT <= 0) { sky.seeT = SK.every; sky.see = skySees(S.x, S.y + 0.6, S.z); if (!sky.see) sky.blockedT += SK.every; }
      if (sky.yawOn) {
        if (cam.lock || (cam.turnAcc || 0) - sky.acc > SK.letGo) sky.yawOn = false;
        else if (dt > 0) {
          const own = Number.isFinite(S.sdx + S.sdz);
          const want = own ? Math.atan2(-S.sdx, -S.sdz) : Math.atan2(hunter.pos.x - S.x, hunter.pos.z - S.z), e = wrap(want - cam.yaw - (cam.occSwing || 0));
          if (Number.isFinite(e) && Math.abs(e) > SK.inCone) { const m = SK.yawRate * dt, sy = clamp(e * (1 - Math.exp(-6 * dt)), -m, m); cam.yaw += sy; sky.turned += Math.abs(sy); }
        }
      }
    }
    const goal = sky.on && (sky.see || sky.dbgSee) ? 1 : 0;
    const nw = sky.w + (goal - sky.w) * (1 - Math.exp(-(goal > sky.w ? SK.rise : SK.fall) * dt));
    sky.w = Number.isFinite(nw) ? clamp(nw, 0, 1) : 0;
    arrowStep();
    return sky.w;
  }
  const skyPitch = (p) => (sky.w > 1e-3 && Number.isFinite(p) ? Math.max(Math.min(p, 0.02), p - SK.drop * sky.w) : p);
  const skyWant = (w) => (sky.w > 1e-3 && Number.isFinite(w) ? w + SK.pull * sky.w : w);
  function skyAim(L) {
    sky.tilt = 0;
    if (!(sky.w > 1e-3) || !S.alive || !L) return;
    const C = camera.position, dx = L.x - C.x, dz = L.z - C.z, lh = Math.hypot(dx, dz);
    if (!(lh > 0.3)) return;
    const ux = dx / lh, uz = dz / lh, p0 = Math.atan2(L.y - C.y, lh);
    const ae = (S.x - C.x) * ux + (S.z - C.z) * uz;
    if (!(ae > 2)) return;
    const tanV = Math.tan(THREE.MathUtils.degToRad(fin(camera.fov, 55) * 0.5)), tanH = tanV * fin(camera.aspect, 1.6);
    const lat = Math.abs((S.x - C.x) * uz - (S.z - C.z) * ux) / ae, hk = 1 - ss(tanH * 0.9, tanH * 1.3, lat);
    if (!(hk > 1e-3)) return;
    const ah = Math.max(0.5, (hunter.pos.x - C.x) * ux + (hunter.pos.z - C.z) * uz);
    const pe = Math.atan2(S.y + 0.6 - C.y, ae), ph = Math.atan2(hunter.pos.y + 1.8 - C.y, ah), pf = Math.atan2(hunter.pos.y + 0.05 - C.y, ah);
    const p = skyPitch223(p0, pe, ph, pf, tanV, SK), pb = p0 + (p - p0) * sky.w * hk;
    const y = C.y + lh * Math.tan(pb);
    if (Number.isFinite(y)) { L.y = y; sky.tilt = pb - p0; if (sky.tilt > sky.peak) sky.peak = sky.tilt; }
  }
  function arrowStep() {
    let show = false;
    if (ON223 && S.alive && S.engaged && S.air && !S.caught && root.visible && hunter.state !== 'dead' && S.dist < T.bar && !G.forging) {
      skyV.set(S.x, S.y, S.z).project(camera);
      const edge = sky.arrowOn ? AW.edge - 0.1 : AW.edge;
      show = !(skyV.z < 1 && Math.abs(skyV.x) < edge && Math.abs(skyV.y) < edge) && Number.isFinite(skyV.x + skyV.y);
    }
    if (show) {
      if (!sky.el) {
        sky.el = document.createElement('div'); sky.el.className = 'threat'; sky.el.style.display = 'none';
        (($ && $('labels')) || document.body).appendChild(sky.el);
      }
      skyV.set(S.x, S.y, S.z).applyMatrix4(camera.matrixWorldInverse);
      const a = Math.atan2(skyV.x / fin(camera.aspect, 1.6), skyV.y), rx = innerWidth / 2 - 46, ry = innerHeight / 2 - 46;
      if (Number.isFinite(a)) {
        const el = sky.el, tell = S.state === 'diveTell' || S.state === 'skimTell';
        if (!sky.arrowOn || Math.abs(wrap(a - sky.aa)) > 0.01 || tell !== sky.atell) {
          sky.aa = a; sky.atell = tell;
          el.style.left = (innerWidth / 2 + Math.sin(a) * rx).toFixed(0) + 'px';
          el.style.top = (innerHeight / 2 - Math.cos(a) * ry).toFixed(0) + 'px';
          el.style.transform = `rotate(${a.toFixed(3)}rad) scale(${AW.size})`;
          el.style.opacity = tell ? '' : '0.6';
          el.classList.toggle('tell', tell);
        }
        if (!sky.arrowOn) { sky.arrowOn = true; sky.arrowN++; el.style.display = ''; }
      }
    } else if (sky.arrowOn) { sky.arrowOn = false; if (sky.el) sky.el.style.display = 'none'; }
  }
  const sky223 = {
    step: skyStep, pitch: skyPitch, want: skyWant, aim: skyAim,
    get w() { return sky.w; },
    set dbgSee(v) { sky.dbgSee = !!v; },
    info: () => ({ on: ON223, w: +sky.w.toFixed(3), n: sky.n, turned: +sky.turned.toFixed(2), tilt: +sky.tilt.toFixed(3), peak: +sky.peak.toFixed(3), blockedT: +sky.blockedT.toFixed(2), see: sky.see, arrow: sky.arrowOn, arrowN: sky.arrowN, folds: wingStat.folds, foldPeak: +wingStat.peak.toFixed(2), lanePads: laneStat.pads.slice() }),
  };
  const nearHunter = (r) => S.alive && S.engaged && S.dist < r;
  function tellPoint(out) {
    if (S.state === 'skimTell') return out.set(S.lx, ground(S.lx, S.lz) + 1, S.lz);
    if (S.state === 'diveTell') return out.set(S.tx, ground(S.tx, S.tz) + 0.5, S.tz);
    const gy = ground(S.x, S.z);
    return out.set(S.x, Math.min(S.y, gy + 6), S.z);
  }
  function talkHook(n, base) {
    const H = n && HINT222[n.id];
    if (!H || st.hinted.has(n.id)) return base;
    if (base && (base.finalFoot || base.onClose || base.card)) return base;
    const after = S.kills > 0 || G.owned.includes('oroshi');
    st.hinted.add(n.id);
    d.log('eagle222 hint from ' + n.id + (after ? ' (after)' : ''));
    const rest = base && base.lines ? base.lines : (n.def && n.def.lines) || [];
    return { ...(base || {}), lines: rest.concat(after ? H.after : H.before) };
  }
  function chainHooks(b0) {
    if (!b0 || b0.__eagle222) return;
    b0.__eagle222 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, camTarget: b0.camTarget, aim: b0.aim };
    b0.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt);
    b0.update = (dt) => { b.update(dt); tick(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    b0.mood = (m) => mood(b.mood(m));
    b0.camTarget = () => camPick223('eagle', b.camTarget(), camTarget());
    b0.aim = () => b.aim() || aim();
  }
  const api = { T, bird, swing, update: tick, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, near: nearHunter, talkHook, chain: chainHooks, tally, signs, tellPoint,
    get hold() { return S.hold; }, grace: () => ({ ...st.grace }),
    get x() { return S.x; }, get z() { return S.z; },
    get telling() { return bird.telling; },
    get fighting() { return bird.fighting; },
    headPoint: (out) => headPoint(out),
    near223: () => near,
    sky223,
    info: () => ({ bird: bird.info(), tally, lensPushes, signs: { ...signs.seen, feathers: signs.feathers.length, carcassAt: signs.carcass }, eyrie: { x: +eyrie.nx.toFixed(1), y: +eyrie.ny.toFixed(1), z: +eyrie.nz.toFixed(1), pieces: eyrie.pieces, streaks: eyrie.streaks }, tris: geo.index ? geo.index.count / 3 : nv / 3, near: near.length }) };
  if (typeof window !== 'undefined') window.__eagle222 = api;
  console.info('[eagle222] 大熊鷹 ready: ' + bones.length + ' bones, ' + SPH.length + ' hurt spheres, ' + (geo.index ? geo.index.count / 3 : nv / 3) + ' tris, hp ' + T.hp + ', eyrie ' + eyrie.pieces + ' pieces');
  return api;
}
