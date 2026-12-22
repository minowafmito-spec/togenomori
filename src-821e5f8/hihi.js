import * as THREE from 'three';
import { blow252 } from './fix252.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { valleyHeight, valleyReachNear, valleyWaterLevel, valleyDepth, valleyLedgeX, NPCS } from './valley-data.js';
import { makeChargeWarning } from './fx.js';
import { traitOf } from './rules.js';
import { REVISIT234 } from './revisit234-data.js';
import { SLIP235, slipDue235, skidAt235, leapP235, leapCd235 } from './revisit235-data.js';
import { REVISIT257, MUD257, mudDue257, inFan257, mudRec257, staggerMul257 } from './revisit257-data.js';
import { REVISIT258, CLOD258, MUDBAND258, lob258, stun258 } from './revisit258-data.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { busy223 } from './boss223.js';
const Q180 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const HIHI180 = {
  on: !(Q180 && Q180.get('hihi180') === '0'),
  name: '大狒々',
  hp: 1650,
  lair: { c: [27, 208], r: 9, den: [29.5, 209.5], back: [33.2, 208.5], rimR: 12.6, warnR: 16, engageR: 8.5, shelfT: 4, giveUp: 24, shelfDy: 1.4 },
  speed: { walk: 1.25, stalk: 1.7, run: 3.1, turn: 2.6, turnFight: 3.4, away: 2.5, awayTurn: 5, ease: 7 },
  think: [2.4, 3.4], closeThink: 1.3,
  circle: { speed: 1.0, t: [1.6, 3.0] },
  away: 1.5,
  guard: { minCharge: 0.5, mul: 0.4, mulCharged: 0.7, front: 1.25, dur: 0.42 },
  near: 2.7,
  rageAt: 0.5,
  lift: {
    tell: 1.1, tellRage: 0.85, pick: 0.45, decide: 0.9, win: [0.45, 1.1], winRage: [0.35, 0.85], front: 1.22, minCharge: 0.5,
    selfDmg: 100, down: 2.4, downRage: 2.0, downHead: 1.25, wobble: 0.15, slamR: 5,
    slam: { dur: 0.36, at: 0.55, ahead: 2.2, r: 1.8, dmg: 30, wind: 0.32, windArm: -0.22, windChest: -0.2 }, throwDur: 0.32, throwAt: 0.5, recSlam: 1.2, recThrow: 0.8, fall: 0.34,
    totter: { gap: 1.15, max: 0.9, back: 0.35, free: 0.7 },
    hesitate: 0.3, hesitateRage: 0.35, hesR: 4.6,
    minChargeW: { tsubute: 0.38 },
    wary: 22, warySweepP: 1, waryThrow: 9,
  },
  throw: { min: 5, max: 26, t: [0.9, 1.2], lead: 0.4, r: 1.6, dmg: 14, hitR: 0.8, hitDmg: 20, vyMin: 2.2, g: 9.8, ringK: 1.9, rest: 2.6 },
  sweep: { tell: 0.6, tellRage: 0.45, dur: 0.38, range: 3.2, from: 1.66, arc: 2.62, dmg: 18, rec: 0.9, free: 0.12, extMax: 0.3 },
  leap: { tell: 0.9, tellRage: 0.7, crouch: 0.25, min: 6, max: 13, apex: 1.6, air: 0.55, r: 2.0, push: 3.2, dmg: 26, rec: 1.4, cd: [7, 10] },
  threat: { dur: 1.6, beats: [0.16, 0.34, 0.52, 0.7], roar: 0.78 },
  retreat: { at: 0.35, n: 3 },
  choose: { close: 3.2, mid: 6, far: 13, sweepP: 0.55, liftMidP: 0.6, leapP: 0.5, farThrowP: 0.6 },
  mul: { back: 0.75, backAng: 1.745, arm: 0.9 },
  staggerAt: 300, flinch: 0.7,
  ford: { x: [-15, 3.5], z: [186, 230], dy: 3, n: 3, gap: [1.3, 2.0], range: 28.5, short: 4, npcR: 4, forget: 12 },
  rock: { size: 0.45 },
  death: { fall: 1.2, drops: 2.4 },
  keepHurt: 0.15,
  silver: { name: '銀鬣の大狒々', hpMul: 1.15, threatDur: 1.0, fordN: 2, coat: [1.45, 1.9, 2.7], rough: 0.85 },
  breakTells: ['sweepTell', 'leapTell'],
};
export const HIHI180P = {
  arm: { maxUp: -1.92 },
  lift: { crouch: 0.22, grabX: -0.62, grabE: -0.25, upHips: -0.3, upChest: -0.55, upArm: -1.82, upIn: 0.16, upE: -0.15 },
  rear: { hips: -0.34, chest: -0.7 },
  beat: { x: -0.55, z: -0.42, e: -1.55, hit: 0.35 },
  gait: { cycle: 1.45, duty: 0.62, lift: 0.5 },
  feet: { velRate: 12, armOut: 0.14, armIn: 0.08, moveV: 0.12, minStance: 0.08, stepAt: 0.22, slack: 0.12, settleT: 0.2, settleAt: 0.06,
    settleSwing: 0.24, settleLift: 0.5, swing: [0.26, 0.12], swingK: 0.05, lead: 0.2, leadK: 0.32, firstAt: 0.35, urgent: 2.1 },
};
const TAU = Math.PI * 2;
const FAST_POSE = new Set(['slam', 'throw', 'sweep', 'leap', 'selfHit', 'swat', 'slip', 'mud']);
if (REVISIT257.on && !HIHI180.breakTells.includes('mudTell')) HIHI180.breakTells.push('mudTell');
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const STAG_FROM = new Set(['stalk', 'sweepTell', 'leapTell', 'liftRec', 'sweepRec', 'leapRec', ...(REVISIT257.on ? ['mudTell'] : [])]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const lerp = (a, b, t) => a + (b - a) * t;
const pulse = (t, at, w) => Math.max(0, 1 - Math.abs(t - at) / w);
export const HIHI214 = {
  on: !(Q180 && Q180.get('hihi214') === '0'),
  arms: true, cap: 2.6, hold: 1.2, face: 0.35, turn: 6,
};
export const HIHI219 = {
  on: !(Q180 && Q180.get('hihi219') === '0'),
  lift: { upArm: -2.05, upE: -0.02, upIn: -0.24 }, maxUp: -2.45, headUp: 0.12, hold: 0.36, rock: 0.56,
  coat: [0.8, 0.74, 0.62],
  silver: { mane: [1.7, 2.3, 3.4], limb: [0.95, 1.2, 1.9], tier: [0.7, 1.0], skirt: 0.8, scale: 1.08 },
};
export const HIHI221 = {
  on: !(Q180 && Q180.get('polish221') === '0'),
  scale: 1.15,
  face: { z: [0.02, 0.1], col: [0.52, 0.46, 0.42], muzzle: 0.17, mcol: [0.38, 0.33, 0.3] },
  pit: { size: [0.12, 0.17, 0.12], off: [0.06, -0.14, -0.06], show: [-0.9, -1.6], uv: 0.06, uvAt: 0.18 },
};
export const HIHI196 = {
  on: !(Q180 && Q180.get('hihi196') === '0'),
  tier: { HandL: 0.68, HandR: 0.68, FootL: 0.68, FootR: 0.68, ArmLL: 0.8, ArmLR: 0.8, LegLL: 0.8, LegLR: 0.8, ArmUL: 0.92, ArmUR: 0.92, LegUL: 0.92, LegUR: 0.92, Tail: 0.86 },
  warm: [1.0, 0.96, 0.92],
  skirt: { out: [0.005, 0.02], root: 0.74, tip: 1.1, thin: 0.8, rep: 9, n: 2200, bg: 0.55, at: 0.5 },
  normal: 1.5,
  rock: [0.33, 0.3, 0.265],
  wood: [0.5, 0.43, 0.36],
};
function strandTexture(S) {
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d');
  const bg = Math.round(clamp(S.bg, 0, 1) * 255);
  g.fillStyle = `rgb(${bg},${bg},${bg})`; g.fillRect(0, 0, N, N);
  let sd = 19601; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.lineCap = 'round';
  for (let i = 0; i < S.n; i++) {
    const x = r() * N, y = r() * N, a = 1.2 + (r() - 0.5) * 0.7, l = 4 + r() * 8, v = 190 + Math.round(r() * 65);
    g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1 + r() * 0.9;
    for (const [ox, oy] of [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]]) {
      if (ox && Math.abs(x + ox - N / 2) > N / 2 + l) continue;
      if (oy && Math.abs(y + oy - N / 2) > N / 2 + l) continue;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(S.rep, S.rep);
  t.anisotropy = 4;
  return t;
}
function dressFur(model, P) {
  const C = HIHI196, partOf = (o) => { for (let p = o; p; p = p.parent) if (P[p.name] === p) return p.name; return ''; };
  const meshes = [];
  model.traverse((o) => { if (o.isMesh && o.geometry && o.material && !Array.isArray(o.material)) meshes.push(o); });
  const body = meshes.find((o) => !/skirt/i.test(o.material.name || ''))?.material;
  const skirt = meshes.find((o) => /skirt/i.test(o.material.name || ''))?.material || body;
  if (!body || !body.map) return;
  if (body.normalScale) body.normalScale.multiplyScalar(C.normal);
  const K = C.skirt, strands = strandTexture(K);
  const bodyMats = new Map(), skirtMats = new Map();
  const tierOf = (part) => (part === 'Head' || part === 'Jaw' || !Number.isFinite(C.tier[part]) ? 1 : C.tier[part]);
  const bodyMat = (k) => {
    if (!bodyMats.has(k)) {
      const m = body.clone(); m.name = 'Hihi Fur 196 x' + k.toFixed(2);
      m.color.setRGB(k * C.warm[0], k * C.warm[1], k * C.warm[2]);
      bodyMats.set(k, m);
    }
    return bodyMats.get(k);
  };
  const skirtMat = (k) => {
    if (!skirtMats.has(k)) {
      const m = skirt.clone(); m.name = 'Hihi Fur Skirt 196 x' + k.toFixed(2);
      m.map = body.map; m.normalMap = body.normalMap; m.roughnessMap = body.roughnessMap; m.metalnessMap = body.metalnessMap;
      if (body.normalScale && m.normalScale) m.normalScale.copy(body.normalScale);
      m.alphaMap = strands; m.alphaTest = K.at; m.side = THREE.DoubleSide; m.transparent = false; m.vertexColors = true;
      m.color.setRGB(k * C.warm[0], k * C.warm[1], k * C.warm[2]);
      skirtMats.set(k, m);
    }
    return skirtMats.get(k);
  };
  model.updateMatrixWorld(true);
  const toModel = new THREE.Matrix4().copy(model.matrixWorld).invert(), M = new THREE.Matrix4(), v3 = new THREE.Vector3();
  const CELL = 0.03, grid = new Map(), key = (x, y, z) => x * 73856093 ^ y * 19349663 ^ z * 83492791;
  for (const o of meshes) {
    if (o.material !== body || !o.geometry.attributes.position) continue;
    const pos = o.geometry.attributes.position;
    M.multiplyMatrices(toModel, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i).applyMatrix4(M);
      if (!Number.isFinite(v3.x + v3.y + v3.z)) continue;
      const k = key(Math.floor(v3.x / CELL), Math.floor(v3.y / CELL), Math.floor(v3.z / CELL));
      let a = grid.get(k); if (!a) { a = []; grid.set(k, a); }
      a.push(v3.x, v3.y, v3.z);
    }
  }
  const nearest = (p) => {
    const cx = Math.floor(p.x / CELL), cy = Math.floor(p.y / CELL), cz = Math.floor(p.z / CELL);
    let best = Infinity;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const a = grid.get(key(cx + dx, cy + dy, cz + dz));
      if (!a) continue;
      for (let j = 0; j < a.length; j += 3) { const d = (a[j] - p.x) ** 2 + (a[j + 1] - p.y) ** 2 + (a[j + 2] - p.z) ** 2; if (d < best) best = d; }
    }
    return Math.sqrt(best);
  };
  for (const o of meshes) {
    const k = tierOf(partOf(o));
    if (o.material === body) { o.material = bodyMat(k); continue; }
    if (o.material !== skirt || skirt === body) continue;
    const geo = o.geometry, pos = geo.attributes.position;
    if (!pos) continue;
    const col = new Float32Array(pos.count * 4);
    M.multiplyMatrices(toModel, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i).applyMatrix4(M);
      const d = Number.isFinite(v3.x + v3.y + v3.z) ? nearest(v3) : Infinity;
      const w = Number.isFinite(d) ? ss(K.out[0], K.out[1], d) : 1;
      const c = lerp(K.root, K.tip, w);
      col[i * 4] = c; col[i * 4 + 1] = c; col[i * 4 + 2] = c; col[i * 4 + 3] = lerp(K.thin, 1, ss(0.25, 0.6, w));
    }
    const g2 = geo.clone();
    g2.setAttribute('color', new THREE.BufferAttribute(col, 4));
    o.geometry = g2;
    o.material = skirtMat(k);
    o.userData.noShadow196 = true;
  }
}
function face221(P) {
  const F = HIHI221.face, H = P.Head, J = P.Jaw;
  if (!H || !H.isMesh || !H.material || Array.isArray(H.material)) return;
  const mat = H.material.clone(); mat.name = 'Hihi Face 221 x1.00'; mat.vertexColors = true;
  const paint = (o, ox, oy, oz) => {
    if (!o || !o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const geo = o.geometry.clone(), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) + oy, z = pos.getZ(i) + oz;
      let w = ss(F.z[0], F.z[1], z) * (1 - ss(0.16, 0.3, y)), m = ss(F.muzzle, F.muzzle + 0.1, z) * w;
      if (!Number.isFinite(w + m)) { w = 0; m = 0; }
      for (let c = 0; c < 3; c++) col[i * 3 + c] = lerp(lerp(1, F.col[c], w), F.mcol[c], m);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    o.geometry = geo; o.material = mat;
  };
  paint(H, 0, 0, 0);
  if (J && J.parent === H) paint(J, J.position.x, J.position.y, J.position.z);
}
async function loadModel() {
  try {
    let res = HIHI219.on ? await fetch('assets/models/hihi219.glb?optional=1') : null;
    let v219 = !!res && res.status === 200;
    if (!v219) res = await fetch('assets/models/hihi.glb?optional=1');
    if (res.status !== 200) return null;
    let buf = await res.arrayBuffer();
    if (v219 && buf.byteLength < 20) { v219 = false; res = await fetch('assets/models/hihi.glb?optional=1'); if (res.status !== 200) return null; buf = await res.arrayBuffer(); }
    if (buf.byteLength < 20) return null;
    const gltf = await new GLTFLoader().parseAsync(buf, 'assets/models/');
    gltf.scene.userData.v219 = v219;
    return gltf.scene;
  } catch (e) {
    console.info('[hihi] model not used: ' + (e && e.message));
    return null;
  }
}
function boxModel() {
  const mat = new THREE.MeshStandardMaterial({ color: 0x6e6457, roughness: 0.95 });
  mat.name = 'Hihi Box 180';
  const J = {
    Hihi: [null, [0, 0, 0]], Hips: ['Hihi', [0, 0.9, -0.45], [0.7, 0.6, 0.9]], Chest: ['Hips', [0, -0.1, 0.4], [0.8, 0.75, 0.8], [0, 0.25, 0.3]],
    Head: ['Chest', [0, 0.585, 0.639], [0.4, 0.4, 0.42], [0, 0, 0.12]], Jaw: ['Head', [0, -0.115, 0.081], [0.26, 0.1, 0.26], [0, -0.05, 0.12]],
    ArmUL: ['Chest', [-0.244, 0.279, 0.467], [0.24, 0.52, 0.24], [0, -0.25, 0]], ArmLL: ['ArmUL', [0.006, -0.499, 0.015], [0.2, 0.42, 0.2], [0, -0.2, 0]], HandL: ['ArmLL', [0.099, -0.4, 0.055], [0.2, 0.18, 0.22], [0, -0.09, 0]],
    ArmUR: ['Chest', [0.238, 0.27, 0.535], [0.24, 0.52, 0.24], [0, -0.25, 0]], ArmLR: ['ArmUR', [-0.045, -0.489, 0.175], [0.2, 0.42, 0.2], [0, -0.2, 0]], HandR: ['ArmLR', [-0.18, -0.396, 0.241], [0.2, 0.18, 0.22], [0, -0.09, 0]],
    LegUL: ['Hips', [-0.153, -0.13, -0.385], [0.26, 0.36, 0.3], [0, -0.16, 0]], LegLL: ['LegUL', [-0.097, -0.31, 0.076], [0.2, 0.32, 0.2], [0, -0.15, 0]], FootL: ['LegLL', [-0.004, -0.31, -0.083], [0.18, 0.12, 0.3], [0, -0.09, 0.06]],
    LegUR: ['Hips', [0.181, -0.086, -0.125], [0.26, 0.36, 0.3], [0, -0.16, 0]], LegLR: ['LegUR', [0.06, -0.354, -0.008], [0.2, 0.32, 0.2], [0, -0.15, 0]], FootR: ['LegLR', [0.024, -0.31, 0.011], [0.18, 0.12, 0.3], [0, -0.09, 0.06]],
    Tail: ['Hips', [0, 0.325, -0.529], [0.1, 0.1, 0.2], [0, 0, -0.1]],
  };
  const nodes = {};
  for (const [name, [parent, p, size, off]] of Object.entries(J)) {
    const g = new THREE.Group(); g.name = name; g.position.set(...p);
    if (size) { const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat); if (off) m.position.set(...off); m.castShadow = true; g.add(m); }
    nodes[name] = g;
    if (parent) nodes[parent].add(g);
  }
  nodes.Hihi.userData.hitSpheres = null;
  return nodes.Hihi;
}
function findMesh(scene, name) {
  let out = null;
  scene.traverse((o) => { if (!out && o.isMesh && o.name === name && o.geometry && o.material) out = o; });
  return out;
}
function copyOf(src, size) {
  if (!src) return null;
  const geo = src.geometry;
  if (!geo.boundingBox) geo.computeBoundingBox();
  const b = geo.boundingBox, sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, k = size / Math.max(1e-4, sx, sz);
  const m = new THREE.Mesh(geo, src.material);
  const g = new THREE.Group();
  m.scale.setScalar(k);
  m.position.set(-(b.min.x + b.max.x) / 2 * k, -(b.min.y + b.max.y) / 2 * k, -(b.min.z + b.max.z) / 2 * k);
  m.castShadow = true; m.receiveShadow = true;
  g.add(m);
  g.userData.h = (b.max.y - b.min.y) * k;
  return g;
}
function markTexture(ring) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 63);
  if (ring) { gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.78, 'rgba(255,255,255,0)'); gr.addColorStop(0.9, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const rockTints = new Map();
function tintRock(obj, mul = HIHI196.rock) {
  if (!obj) return;
  obj.traverse((o) => {
    if (!o.isMesh || !o.material || Array.isArray(o.material) || !o.material.color) return;
    const src = o.material;
    if (src.userData && src.userData.hihi196) return;
    if (!rockTints.has(src)) {
      const m = src.clone();
      m.name = (src.name || 'Rock') + ' (hihi196)';
      m.color.multiply(new THREE.Color(...mul));
      m.onBeforeCompile = src.onBeforeCompile;
      m.customProgramCacheKey = src.customProgramCacheKey;
      m.userData = Object.assign({}, src.userData, { hihi196: true });
      rockTints.set(src, m);
    }
    o.material = rockTints.get(src);
  });
}
export async function createHihi(deps) {
  const T = HIHI180;
  let PZ = HIHI180P;
  if (!T.on) return null;
  if (!HIHI196.on) { T.lift.slam.wind = 0; T.lift.totter.max = 0; }
  const src = await loadModel();
  const v219 = !!(src && src.userData.v219);
  if (v219) PZ = Object.assign({}, HIHI180P, { arm: Object.assign({}, HIHI180P.arm, { maxUp: HIHI219.maxUp }), lift: Object.assign({}, HIHI180P.lift, HIHI219.lift) });
  const headUp = v219 ? HIHI219.headUp : -0.25, holdUp = v219 ? HIHI219.hold : 0.22;
  let model = src ? (src.getObjectByName('Hihi') || src) : null, boxed = false;
  if (!model || !model.getObjectByName('Hips') || !model.getObjectByName('Chest')) { model = boxModel(); boxed = true; }
  const root = new THREE.Group(); root.name = 'Hihi180';
  root.add(model);
  model.position.set(0, 0, 0); model.rotation.set(0, 0, 0);
  const P = {};
  for (const n of ['Hips', 'Chest', 'Head', 'Jaw', 'ArmUL', 'ArmLL', 'HandL', 'ArmUR', 'ArmLR', 'HandR', 'LegUL', 'LegLL', 'FootL', 'LegUR', 'LegLR', 'FootR', 'Tail']) P[n] = model.getObjectByName(n);
  if (!P.Hips || !P.Chest || !P.Head) return null;
  if (!boxed && HIHI196.on) dressFur(model, P);
  if (!boxed && v219 && HIHI221.on) face221(P);
  const furs = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = !o.userData.noShadow196; o.receiveShadow = true;
    for (const m of [o.material].flat()) if (m && m.emissive && !furs.includes(m)) furs.push(m);
  });
  for (const m of furs) for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].anisotropy = 8;
  for (const m of furs) flashPrep235(m);
  for (const m of furs) if (m.side !== THREE.DoubleSide) { m.side = THREE.DoubleSide; m.needsUpdate = true; }
  if (v219) for (const m of furs) if (m.color) m.color.multiply(new THREE.Color().setRGB(HIHI219.coat[0], HIHI219.coat[1], HIHI219.coat[2]));
  const coat0 = furs.map((m) => ({ c: m.color.clone(), r: m.roughness }));
  const silverMul = new THREE.Color().setRGB(T.silver.coat[0], T.silver.coat[1], T.silver.coat[2]);
  const SV = HIHI219.silver;
  const silverOf = furs.map((m) => {
    if (!v219) return silverMul;
    const k = Number(((m.name || '').match(/x([\d.]+)$/) || [])[1]), w = Number.isFinite(k) ? ss(SV.tier[0], SV.tier[1], k) : 1;
    const a = SV.limb, b = SV.mane, sk = /skirt/i.test(m.name || '') ? SV.skirt : 1;
    return new THREE.Color().setRGB(lerp(a[0], b[0], w) * sk, lerp(a[1], b[1], w) * sk, lerp(a[2], b[2], w) * sk);
  });
  const BASE221 = v219 && HIHI221.on && Number.isFinite(HIHI221.scale) && HIHI221.scale > 0 ? HIHI221.scale : 1;
  let bodyK = 1;
  function dressSilver(on) {
    for (let i = 0; i < furs.length; i++) {
      const m = furs[i], c0 = coat0[i];
      m.color.copy(c0.c);
      if (on) m.color.multiply(silverOf[i]);
      if (Number.isFinite(c0.r)) m.roughness = c0.r * (on ? T.silver.rough : 1);
    }
    const K = (on && v219 ? SV.scale : 1) * BASE221;
    if (!Number.isFinite(K) || K === bodyK) return;
    model.scale.setScalar(K);
    for (const f of FT) { const q = K / bodyK; f.r *= q; f.rx *= q; f.vx *= q; f.vz *= q; }
    bodyK = K;
  }
  const rest = {};
  for (const [k, n] of Object.entries(P)) if (n) rest[k] = { p: n.position.clone(), r: n.rotation.clone() };
  if (BASE221 !== 1) { model.scale.setScalar(BASE221); bodyK = BASE221; }
  const side = (n) => (rest[n] && rest[n].p.x < 0 ? -1 : 1);
  const sideL = side('ArmUL'), sideR = side('ArmUR');
  const pads221 = [];
  if (!boxed && v219 && HIHI221.on && P.Chest) {
    const Q = HIHI221.pit;
    let cm = null;
    for (const o of P.Chest.children) if (!cm && o.isMesh && o.material && !Array.isArray(o.material) && !/skirt/i.test(o.material.name || '')) cm = o;
    const cpos = cm && cm.geometry.attributes.position, cuv = cm && cm.geometry.attributes.uv;
    for (const [n, sd] of [['ArmUL', sideL], ['ArmUR', sideR]]) {
      if (!cm || !cpos || !cuv || !rest[n] || !P[n]) continue;
      const c = new THREE.Vector3(rest[n].p.x - sd * Q.off[0], rest[n].p.y + Q.off[1], rest[n].p.z + Q.off[2]);
      let bi = 0, bd = Infinity;
      const fz = c.z + Q.uvAt;
      for (let i = 0; i < cpos.count; i++) { const d = (cpos.getX(i) - c.x) ** 2 + (cpos.getY(i) - c.y) ** 2 + (cpos.getZ(i) - fz) ** 2; if (d < bd) { bd = d; bi = i; } }
      const u0 = cuv.getX(bi), v0 = cuv.getY(bi), geo = new THREE.SphereGeometry(1, 14, 10), uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + (uv.getX(i) - 0.5) * Q.uv, v0 + (uv.getY(i) - 0.5) * Q.uv * 0.6);
      const m = new THREE.Mesh(geo, cm.material);
      m.name = 'HihiPit221' + n.slice(-1); m.position.copy(c); m.scale.set(Q.size[0], Q.size[1], Q.size[2]); m.visible = false; m.castShadow = false; m.receiveShadow = true;
      P.Chest.add(m);
      pads221.push({ m, U: P[n], r0: rest[n].r.x });
    }
  }
  function pads221Pose() {
    const Q = HIHI221.pit;
    for (const d of pads221) {
      const up = d.r0 - d.U.rotation.x, k = Number.isFinite(up) ? ss(-Q.show[0], -Q.show[1], up) : 0;
      d.m.visible = k > 0.01;
      if (d.m.visible) { const s = 0.5 + 0.5 * k; d.m.scale.set(Q.size[0] * s, Q.size[1] * s, Q.size[2] * s); }
    }
  }
  const legRoot = new THREE.Vector3();
  if (rest.LegUL && rest.LegUR) legRoot.copy(rest.LegUL.p).add(rest.LegUR.p).multiplyScalar(0.5);
  model.updateMatrixWorld(true);
  const wp = new THREE.Vector3();
  const lenTo = (n) => (P[n] ? P[n].getWorldPosition(wp).y : 1);
  const armLen = Math.max(0.6, lenTo('ArmUL')), legLen = Math.max(0.5, lenTo('LegUL'));
  const footOf = (j, e, len, fore, sd) => {
    const g = { j, fore, side: sd, r: len, a0: 0, rx: len, b0: 0, vx: 0, vz: 0, free: true, planted: false, wx: 0, wz: 0, s: -1, dur: 0.25, settle: false,
      o0x: 0, o0z: 0, ox: 0, oz: 0, at: 0, jx: 0, jz: 0, nx: 0, nz: 0, gx: 0, gz: 0, a: 0, b: 0, l: 0, need: 0, steps: 0 };
    if (P[j] && P[e]) {
      const pj = P[j].getWorldPosition(new THREE.Vector3()), pe = P[e].getWorldPosition(new THREE.Vector3());
      const dx = pe.x - pj.x, dz = pe.z - pj.z, dy = pj.y - pe.y, r = Math.hypot(dz, dy), rx = Math.hypot(dx, dy);
      if (r > 0.3 && rx > 0.3 && Number.isFinite(r + rx)) { g.r = r; g.a0 = Math.atan2(dz, dy); g.rx = rx; g.b0 = Math.atan2(dx, dy); g.vx = dx; g.vz = dz; }
    }
    return g;
  };
  const gLH = footOf('LegUL', 'FootL', legLen, false, 'L'), gLF = footOf('ArmUL', 'HandL', armLen, true, 'L');
  const gRH = footOf('LegUR', 'FootR', legLen, false, 'R'), gRF = footOf('ArmUR', 'HandR', armLen, true, 'R');
  const FT = [gLH, gLF, gRH, gRF];
  const hx = model.userData && model.userData.hitSpheres ? model.userData : (src && src.getObjectByName('Hihi') && src.getObjectByName('Hihi').userData) || {};
  deps.scene.add(root);
  const SPH = (hx.hitSpheres && hx.hitSpheres.length ? hx.hitSpheres : [
    { node: 'Head', c: [0, 0, 0.17], r: 0.32 }, { node: 'Chest', c: [0, 0.25, 0.35], r: 0.55 }, { node: 'Hips', c: [0, 0.12, -0.05], r: 0.6 },
    { node: 'ArmUL', c: [0, -0.25, 0], r: 0.25 }, { node: 'ArmUR', c: [0, -0.25, 0], r: 0.25 }, { node: 'ArmLL', c: [0, -0.2, 0], r: 0.25 }, { node: 'ArmLR', c: [0, -0.2, 0], r: 0.25 },
  ]).filter((s) => P[s.node]);
  const spheres = SPH.map((s) => ({ node: P[s.node], l: new THREE.Vector3(...s.c), r: s.r * BASE221, head: s.node === 'Head', chest: s.node === 'Chest', arm: /^Arm/.test(s.node), back: s.node === 'Hips', tail: false, part: s.node, c: new THREE.Vector3() }));
  const headS = spheres.find((s) => s.head) || spheres[0], chestS = spheres.find((s) => s.chest) || spheres[0];
  const rockSrc = findMesh(deps.scene, 'RockA') || findMesh(deps.scene, 'RockB');
  const ringMat = new THREE.MeshBasicMaterial({ map: markTexture(true), color: 0xff8a3a, transparent: true, opacity: 0, depthWrite: false, side: THREE.FrontSide });
  ringMat.name = 'Hihi Ring 180';
  const shadeMat = new THREE.MeshBasicMaterial({ map: markTexture(false), color: 0x000000, transparent: true, opacity: 0, depthWrite: false, side: THREE.FrontSide });
  shadeMat.name = 'Hihi Shadow 180';
  const plane = new THREE.PlaneGeometry(2, 2); plane.rotateX(-Math.PI / 2);
  const mark = (mat) => { const m = new THREE.Mesh(plane, mat.clone()); m.visible = false; m.renderOrder = 2; m.frustumCulled = false; deps.scene.add(m); return m; };
  const rocks = [];
  for (let i = 0; i < 3; i++) {
    let m = copyOf(rockSrc, v219 ? HIHI219.rock : T.rock.size);
    if (!m) { m = new THREE.Group(); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(T.rock.size * 0.5, 1), new THREE.MeshStandardMaterial({ color: 0x77736c, roughness: 0.9 })); b.castShadow = true; m.add(b); m.userData.h = T.rock.size * 0.9; }
    m.visible = false; m.name = 'Hihi Rock ' + i;
    deps.scene.add(m);
    rocks.push({ m, st: 'idle', p: new THREE.Vector3(), v: new THREE.Vector3(), t: 0, T: 1, tx: 0, ty: 0, tz: 0, harmless: false, spin: new THREE.Vector3(), ring: mark(ringMat), shade: mark(shadeMat), rest: 0 });
  }
  const leapRing = mark(ringMat);
  const band = makeChargeWarning(deps.scene);
  const bandSt = { on: false };
  const bandMud = REVISIT258.on ? makeChargeWarning(deps.scene, { mud: MUDBAND258 }) : null;
  const clods = [];
  if (REVISIT258.on) {
    const cm = new THREE.MeshStandardMaterial({ color: CLOD258.col, roughness: CLOD258.rough, metalness: 0 });
    cm.name = 'Hihi Mud Clod 258';
    for (let i = 0; i < CLOD258.n; i++) {
      const g = new THREE.IcosahedronGeometry(CLOD258.r[i % CLOD258.r.length], 1), pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) {
        const x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k), hsh = Math.sin(x * 91.7 + y * 47.3 + z * 23.1 + i * 7.7) * 43758.5453;
        const s = 0.72 + 0.5 * (hsh - Math.floor(hsh));
        pa.setXYZ(k, x * s * 1.15, y * s * 0.8, z * s);
      }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, cm);
      m.visible = false; m.name = 'Hihi Mud Clod ' + i;
      deps.scene.add(m);
      clods.push({ m, v: new THREE.Vector3(), on: false, t: 0, sx: 2 + i, sz: 3 - i });
    }
  }
  const lairObjs = [];
  const LC = T.lair.c;
  const shelfY = valleyHeight(T.lair.den[0], T.lair.den[1]);
  {
    const rA = findMesh(deps.scene, 'RockA'), rB = findMesh(deps.scene, 'RockB'), rC = findMesh(deps.scene, 'RockC'), drift = findMesh(deps.scene, 'Driftwood');
    let sd = 18011; const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const put = (o, x, z, yaw, sink = 0.15, tilt = 0) => {
      if (!o) return null;
      const h = o.userData.h || 0.4;
      o.position.set(x, valleyHeight(x, z) + h * (0.5 - sink), z); o.rotation.set(tilt, yaw, tilt * 0.6);
      deps.scene.add(o); lairObjs.push(o); return o;
    };
    const heap = [[34.6, 203.5, 1.3, rC], [35.2, 206.5, 0.9, rB], [34.4, 211.5, 1.1, rC], [33.6, 214.2, 0.75, rB], [32.9, 204.8, 0.5, rA], [33.4, 209.8, 0.45, rA], [32.3, 212.6, 0.55, rA], [31.8, 202.7, 0.42, rA]];
    for (const [x, z, s, m] of heap) {
      const o = put(copyOf(m || rA, s), x, z, r() * TAU, 0.25, (r() - 0.5) * 0.3);
      if (o && s > 0.85) deps.colliders?.push({ x, z, r: s * 0.38, low: true, rock: true });
    }
    if (HIHI196.on) { for (const o of lairObjs) tintRock(o); for (const rk of rocks) tintRock(rk.m); }
    if (drift) for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + r() * 0.4, R = 1.15 + r() * 0.3, x = T.lair.den[0] + 0.4 + Math.cos(a) * R, z = T.lair.den[1] + Math.sin(a) * R;
      const o = put(copyOf(drift, 1.1 + r() * 0.7), x, z, a + Math.PI / 2 + (r() - 0.5) * 0.6, 0.55, (r() - 0.5) * 0.25);
      if (HIHI196.on) tintRock(o, HIHI196.wood);
    }
    if (deps.dropPart) {
      let shellMat = null;
      for (let i = 0; i < 6; i++) {
        let o = null;
        try { o = deps.dropPart('Hide'); } catch { o = null; }
        if (!o) break;
        o.traverse((c) => { if (c.isMesh) { if (!shellMat) { shellMat = c.material.clone(); shellMat.color?.set(0x9a5a3c); shellMat.name = 'Hihi Crab Shells'; } c.material = shellMat; c.castShadow = false; } });
        o.scale.setScalar(0.45 + r() * 0.25);
        o.userData.h = 0.05;
        const a = r() * TAU, R = 1.8 + r() * 2.2;
        put(o, T.lair.den[0] + Math.cos(a) * R, T.lair.den[1] + Math.sin(a) * R, r() * TAU, 0.4, (r() - 0.5) * 0.5);
      }
    }
  }
  const S = {
    state: 'rest', t: 0, mode: 'calm', x: T.lair.den[0], z: T.lair.den[1], y: shelfY, facing: -1.4,
    hp: T.hp, maxHp: T.hp, keep: 0, alive: true, engaged: false, fought: false, half: false, retreated: false, retreatLeft: 0,
    stagger: 0, sinceStag: 9, think: 1, circ: 1, circT: 0, awayT: 0, side: 1, hit: false, flash: 0, jolt: 0, gait: 0, moveK: 0,
    dist: 99, ang: 0, hc: 99, hx: 0, hz: 0, hy: 0, onShelf: false, shelfT: 0, warned: false, warnT: 0,
    liftKind: '', liftDecided: false, fastLift: false, delay: 0, wobbled: false, rock: null, aimX: 0, aimZ: 0, aimY: 0, released: false,
    leapCd: 3, lx0: 0, lz0: 0, lx1: 0, lz1: 0, ly0: 0, ly1: 0, rec: 0, recKind: '',
    interrupts: 0, wobbles: 0, outing: 0, kills: 0, deadAt: null, dropped: false, downSeen: false,
    ford: { n: 0, warned: false, cool: 0, away: 99, rimX: 0, rimZ: 0, shown: false },
    sweepFrom: 0, idleT: 2, wanderX: T.lair.den[0], wanderZ: T.lair.den[1], beatN: 0, push: null, clock: 0, lastHurt: 0,
    hes: 0, hesN: 0, swats: 0, vCur: 0, frame: 0, vFrame: -9, wary: 0,
    tot: 0, totAt: -9, totN: 0, swExt: 0, waits: 0,
    silver: false, thDur: 0, breaks: 0, pierces: 0,
    thHold: 0, offScreen: false, glances: 0,
    slx: 0, slz: 0, sdx: 0, sdz: 1, skidL: 0, slipSide: 1, slipN: 0,
    mudCd: 0, mudN: 0, mudHits: 0, mudDowns: 0, mudSlid: 0,
    fl258: 0,
  };
  const winEnd = () => {
    const w = S.fastLift ? T.lift.winRage : T.lift.win;
    if (!HIHI214.on) return w[1] + S.delay + S.hes;
    const tl = S.fastLift ? T.lift.tellRage : T.lift.tell;
    return Math.min(HIHI214.cap, Math.max(w[1] + S.delay + S.hes, tl + S.delay + S.hes + S.tot));
  };
  const ev = [];
  const emit = (type, a) => { ev.push(a ? Object.assign(a, { type }) : { type }); };
  const fwdX = () => Math.sin(S.facing), fwdZ = () => Math.cos(S.facing);
  const ground = (x, z) => valleyHeight(x, z);
  const floorAt = (x, z) => { const g = valleyHeight(x, z), w = valleyWaterLevel(z); return Number.isFinite(w) && w > g ? w : g; };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), hL = new THREE.Vector3(), hR = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.6 };
  const sfxAt = () => deps.sfx.at(S.x, S.z);
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) deps.particles?.burst(type, tmp3.set(x, y, z), n, o); };
  const set = (state) => { S.state = state; S.t = 0; S.hit = false; };
  const rage = () => S.silver || S.hp < S.maxHp * T.rageAt;
  const fordN = () => T.ford.n + (S.silver ? T.silver.fordN : 0);
  const liftNeed = (w) => { const m = T.lift.minChargeW && T.lift.minChargeW[w]; return Number.isFinite(m) ? m : T.lift.minCharge; };
  const swingLeft = (h) => (HIHI196.on && h && h.state === 'swing' && h.sw && Number.isFinite(h.sw.dodgeCancel) && Number.isFinite(h.t) ? Math.max(0, h.sw.dodgeCancel - h.t) : 0);
  function okSpot(x, z, rMax) {
    const dx = x - LC[0], dz = z - LC[1];
    if (!(dx * dx + dz * dz <= rMax * rMax)) return false;
    const g = valleyHeight(x, z);
    if (!(Math.abs(g - shelfY) < 0.6)) return false;
    if (!valleyReachNear(x, z, 0)) return false;
    for (let a = 0; a < 4; a++) { const c = a === 0 ? 0.9 : a === 1 ? -0.9 : 0, s = a === 2 ? 0.9 : a === 3 ? -0.9 : 0; if (!(Math.abs(valleyHeight(x + c, z + s) - shelfY) < 0.75)) return false; }
    return true;
  }
  const rangeNow = () => (S.mode === 'ford' || S.state === 'rim' ? T.lair.rimR : T.lair.r);
  function reset(full = false) {
    if (full || !S.alive) S.keep = 0;
    const kept = S.keep > 0 && S.keep < S.maxHp;
    S.x = T.lair.den[0]; S.z = T.lair.den[1]; S.y = shelfY; S.facing = -1.4;
    S.hp = kept ? S.keep : S.maxHp;
    if (!kept) { S.half = false; S.retreated = false; S.keep = 0; S.interrupts = 0; S.wobbles = 0; }
    S.retreatLeft = 0; S.awayT = 0; S.alive = true; S.engaged = false; S.mode = 'calm'; S.stagger = 0; S.leapCd = 3; S.shelfT = 0; S.warned = false;
    S.deadAt = null; S.dropped = false; S.flash = 0; S.jolt = 0; S.rock = null; S.push = null;
    S.ford.n = 0; S.ford.warned = false; S.ford.cool = 0; S.ford.shown = false;
    for (const r of rocks) hideRock(r);
    leapRing.visible = false;
    band.visible = false; band.material.opacity = 0; bandSt.on = false;
    if (bandMud) { bandMud.visible = false; bandMud.material.opacity = 0; }
    for (let i = 0; i < clods.length; i++) { clods[i].on = false; clods[i].m.visible = false; }
    S.fl258 = 0;
    root.visible = true;
    root.position.set(S.x, S.y, S.z); root.rotation.y = S.facing;
    S.hes = 0; S.vCur = 0; S.wary = 0;
    FS.jump = true;
    set('rest');
  }
  let moveR0 = 9, moveHc = 0;
  function okMove(x, z) {
    if (okSpot(x, z, moveR0)) return true;
    return Math.hypot(x - LC[0], z - LC[1]) <= moveHc && okSpot(x, z, moveHc + 0.01);
  }
  function move(dx, dz) {
    const ox = S.x, oz = S.z;
    moveR0 = rangeNow(); moveHc = Math.hypot(ox - LC[0], oz - LC[1]);
    let nx = ox + dx, nz = oz + dz;
    if (!okMove(nx, nz)) {
      if (okMove(nx, oz)) nz = oz;
      else if (okMove(ox, nz)) nx = ox;
      else { nx = ox; nz = oz; }
    }
    for (const c of deps.colliders || []) {
      if (Math.abs(c.x - nx) > 3 || Math.abs(c.z - nz) > 3) continue;
      const cx = nx - c.x, cz = nz - c.z, cd = Math.hypot(cx, cz), m = c.r + 0.9;
      if (cd < m && cd > 1e-4) { const px = c.x + cx / cd * m, pz = c.z + cz / cd * m; if (okMove(px, pz)) { nx = px; nz = pz; } }
    }
    if (!Number.isFinite(nx + nz)) { nx = ox; nz = oz; }
    S.x = nx; S.z = nz;
    return Math.hypot(nx - ox, nz - oz);
  }
  function steer(tx, tz, speed, dt, stopAt = 0, rate = T.speed.turn) {
    const want = Math.atan2(tx - S.x, tz - S.z), err = wrap(want - S.facing);
    const dy = clamp(err, -rate * dt, rate * dt);
    if (Number.isFinite(dy)) S.facing = wrap(S.facing + dy);
    const d = Math.hypot(tx - S.x, tz - S.z);
    const v = d > stopAt ? speed * clamp(Math.cos(err) * 1.3, 0.1, 1) : 0;
    if (S.vFrame !== S.frame - 1 || !Number.isFinite(S.vCur)) S.vCur = 0;
    S.vFrame = S.frame;
    const acc = T.speed.ease * dt;
    S.vCur = v > S.vCur ? Math.min(v, S.vCur + acc) : Math.max(v, S.vCur - acc * 2);
    const step = Math.min(S.vCur * dt, Math.max(0, d - Math.max(stopAt, speed > 0 ? 0 : T.near)));
    return move(fwdX() * step, fwdZ() * step) + Math.abs(dy) * 0.55;
  }
  const turnTo = (tx, tz, dt, rate = T.speed.turnFight) => steer(tx, tz, 0, dt, 0, rate);
  function sense(h) {
    const px = h.pos.x, pz = h.pos.z;
    if (!Number.isFinite(px + pz)) return;
    S.hx = px; S.hz = pz; S.hy = h.pos.y;
    S.dist = Math.hypot(px - S.x, pz - S.z);
    S.ang = wrap(Math.atan2(px - S.x, pz - S.z) - S.facing);
    S.hc = Math.hypot(px - LC[0], pz - LC[1]);
    S.onShelf = S.hc < T.lair.r && Math.abs(h.pos.y - shelfY) < T.lair.shelfDy;
  }
  function hurtHunter(h, dmg, heavy, kind, fromX, fromZ) {
    blow252(kind);
    if (h.state === 'dead') return false;
    tmp.set(fromX, h.pos.y, fromZ);
    if (!h.hurt(dmg, tmp, heavy)) return false;
    const dl = Math.hypot(h.pos.x - fromX, h.pos.z - fromZ) || 1;
    emit('hitPlayer', { dmg, heavy, kind, dx: (h.pos.x - fromX) / dl, dz: (h.pos.z - fromZ) / dl });
    return true;
  }
  const nearPerson = (x, z, r) => NPCS.some((n) => Math.hypot(n.pos[0] - x, n.pos[1] - z) < r);
  const inFord = (h) => h.pos.x > T.ford.x[0] && h.pos.x < T.ford.x[1] && h.pos.z > T.ford.z[0] && h.pos.z < T.ford.z[1] && h.pos.y < shelfY - T.ford.dy;
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.mode = 'fight'; S.outing++;
    S.ford.n = fordN();
    for (const r of rocks) if (r.st === 'held') hideRock(r);
    S.rock = null;
    emit('engage', { why });
    threat('engage');
  }
  function threat(why) {
    set('threat'); S.beatN = 0; S.thHold = 0;
    S.thDur = S.silver ? T.silver.threatDur : T.threat.dur;
    emit('tell', { kind: 'threat' });
    if (why === 'half') emit('half');
  }
  function giveUp() {
    S.engaged = false; S.mode = 'calm'; S.retreatLeft = 0;
    if (S.rock && S.rock.st === 'held') { dropRock(S.rock); }
    S.rock = null;
    S.keep = S.hp;
    emit('giveup');
    set('home');
  }
  function decide(h, dt) {
    const share = S.hp / S.maxHp;
    if (!S.half && share < T.rageAt) { S.half = true; threat('half'); return; }
    if (!S.retreated && share < T.retreat.at) { S.retreated = true; set('retreat'); emit('retreat'); return; }
    if (S.retreatLeft > 0 && S.wary > 0) S.retreatLeft = 0;
    if (S.retreatLeft > 0) { if (Math.abs(S.ang) < 0.6) { S.retreatLeft--; startLift(true); } return; }
    S.think -= dt;
    if (S.awayT > 0) return;
    if (S.dist < T.choose.close) S.think = Math.min(S.think, T.closeThink);
    if (S.think > 0 || h.state === 'dead') return;
    const C = T.choose, d = S.dist, a = Math.abs(S.ang), R = Math.random();
    if (a > 0.55) { S.think = 0.12; return; }
    const wary = S.wary > 0;
    if (S.mode === 'fight' && mudDue257(REVISIT234.rainNow, d, S.mudCd, Math.random())) { startMud(); return; }
    if (d < C.close) { if (R < (wary ? T.lift.warySweepP : C.sweepP)) startSweep(); else startLift(); return; }
    if (d < C.mid) { if (!wary && R < C.liftMidP) startLift(); else S.think = rnd(T.think) * 0.6; return; }
    if (d < C.far) {
      if (S.leapCd <= 0 && (wary || R < leapP235(C.leapP, REVISIT234.rainNow)) && startLeap(h)) return;
      if (!wary || d > T.lift.waryThrow) startLift(); else S.think = rnd(T.think) * 0.6;
      return;
    }
    if (R < C.farThrowP && d < T.throw.max + 2) { startLift(); return; }
    S.think = rnd(T.think);
  }
  function freeRock() { return rocks.find((r) => r.st === 'idle') || rocks.find((r) => r.st === 'rest') || rocks[0]; }
  function hideRock(r) { r.st = 'idle'; r.m.visible = false; r.ring.visible = false; r.shade.visible = false; r.ring.material.opacity = 0; r.shade.material.opacity = 0; }
  function dropRock(r) { r.st = 'rest'; r.rest = T.throw.rest; r.p.y = ground(r.p.x, r.p.z) + (r.m.userData.h || 0.3) * 0.4; r.m.position.copy(r.p); r.ring.visible = false; r.shade.visible = false; }
  function startLift(fast = false) {
    set('liftTell'); S.liftKind = ''; S.liftDecided = false; S.delay = 0; S.wobbled = false; S.released = false; S.hes = 0; S.tot = 0; S.totAt = -9;
    S.fastLift = !!fast || rage();
    const r = freeRock(); hideRock(r);
    r.st = 'held'; S.rock = r;
    r.p.set(S.x + fwdX() * 0.95, 0, S.z + fwdZ() * 0.95); r.p.y = ground(r.p.x, r.p.z) + (r.m.userData.h || 0.3) * 0.35;
    r.m.position.copy(r.p); r.m.visible = true;
    const A = sfxAt();
    A.scrape180?.(0.7); A.grunt180?.(0.7);
    emit('tell', { kind: 'liftTell' });
  }
  function aimThrow(h, harmless) {
    const L = T.throw.lead, vx = h.vel ? h.vel.x : 0, vz = h.vel ? h.vel.z : 0;
    let ax = h.pos.x + (Number.isFinite(vx) ? vx : 0) * L, az = h.pos.z + (Number.isFinite(vz) ? vz : 0) * L;
    if (harmless) {
      const dx = S.x - h.pos.x, dz = S.z - h.pos.z, dl = Math.hypot(dx, dz) || 1, sh = T.ford.short;
      ax = h.pos.x + dx / dl * sh; az = h.pos.z + dz / dl * sh;
      for (let i = 0; i < 4 && nearPerson(ax, az, T.ford.npcR); i++) {
        const s = i % 2 ? -1 : 1, k = i < 2 ? 1 : 0.6;
        ax = h.pos.x + (dx / dl * 0.5 - dz / dl * s * k) * sh; az = h.pos.z + (dz / dl * 0.5 + dx / dl * s * k) * sh;
      }
    }
    const max = S.mode === 'ford' ? T.ford.range : T.throw.max, dx = ax - S.x, dz = az - S.z, dl = Math.hypot(dx, dz);
    if (dl > max && dl > 1e-3) { ax = S.x + dx / dl * max; az = S.z + dz / dl * max; }
    if (!Number.isFinite(ax + az)) { ax = h.pos.x; az = h.pos.z; }
    S.aimX = ax; S.aimZ = az; S.aimY = floorAt(ax, az);
  }
  function releaseThrow(h) {
    const r = S.rock;
    if (!r) return;
    S.released = true;
    aimThrow(h, r.harmless);
    const sx = r.p.x, sy = r.p.y, sz = r.p.z, tx = S.aimX, tz = S.aimZ, ty = S.aimY + 0.15;
    const d = Math.hypot(tx - sx, tz - sz), TH = T.throw, g = TH.g;
    let tf = lerp(TH.t[0], TH.t[1], clamp((d - TH.min) / (TH.max - TH.min), 0, 1));
    let vy = (ty - sy + 0.5 * g * tf * tf) / tf;
    if (vy < TH.vyMin) { vy = TH.vyMin; const dy = ty - sy; tf = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * dy))) / g; }
    if (!(tf > 0.2) || !Number.isFinite(tf + vy)) { tf = 1; vy = 3; }
    r.st = 'fly'; r.t = 0; r.T = tf; r.tx = tx; r.ty = ty; r.tz = tz;
    r.v.set((tx - sx) / tf, vy, (tz - sz) / tf);
    r.spin.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 9);
    r.ring.visible = true; r.shade.visible = true;
    sfxAt().whoosh180?.(0.8);
    S.rock = null;
    emit('throw', { x: tx, z: tz, harmless: r.harmless });
  }
  function rockLands(r, h) {
    const x = r.tx, z = r.tz, y = floorAt(x, z), wet = valleyDepth(x, z) > 0.05;
    r.p.set(x, y + (r.m.userData.h || 0.3) * (wet ? -0.1 : 0.35), z); r.m.position.copy(r.p);
    r.st = 'rest'; r.rest = T.throw.rest;
    r.ring.visible = false; r.shade.visible = false;
    const A = deps.sfx.at(x, z);
    if (wet) { A.splash170?.(0.9); burst('spray', x, y + 0.1, z, 18, { speed: 3, up: 4.2, spread: 0.9 }); burst('foam', x, y + 0.05, z, 8, { speed: 2.2, up: 1.6, spread: 0.8 }); }
    else { A.rockLand180?.(0.9); burst('grit', x, y + 0.1, z, 14, { speed: 3.4, up: 3, spread: 0.8 }); burst('dust', x, y + 0.2, z, 4, { speed: 1.6, up: 0.6, spread: 0.9, size: 1.1 }); }
    emit('land', { x, z, wet, harmless: r.harmless });
    if (r.harmless || !h || h.state === 'dead') return;
    const d = Math.hypot(h.pos.x - x, h.pos.z - z);
    if (Math.abs(h.pos.y - y) > 1.6) return;
    if (d < T.throw.hitR) hurtHunter(h, T.throw.hitDmg, true, 'rock', x, z);
    else if (d < T.throw.r) hurtHunter(h, T.throw.dmg, false, 'rock', x, z);
  }
  function updateRocks(dt, h) {
    const TH = T.throw;
    for (const r of rocks) {
      if (r.st === 'fly') {
        r.t += dt;
        const t = Math.min(r.t, r.T);
        r.m.position.set(r.p.x + r.v.x * t, r.p.y + r.v.y * t - 0.5 * TH.g * t * t, r.p.z + r.v.z * t);
        r.m.rotation.x += r.spin.x * dt; r.m.rotation.y += r.spin.y * dt; r.m.rotation.z += r.spin.z * dt;
        const k = clamp(r.t / r.T, 0, 1), y = floorAt(r.tx, r.tz) + 0.06;
        const rr = TH.r * lerp(TH.ringK, 1, k);
        r.ring.position.set(r.tx, y, r.tz); r.ring.scale.set(rr, 1, rr);
        r.ring.material.opacity = (r.harmless ? 0.35 : 0.85) * ss(0, 0.25, k) * (0.85 + 0.15 * Math.sin(S.clock * 30));
        const sh = lerp(0.25, 0.7, k);
        r.shade.position.set(r.tx, y + 0.01, r.tz); r.shade.scale.set(sh, 1, sh); r.shade.material.opacity = 0.55 * k;
        if (r.t >= r.T) rockLands(r, h);
      } else if (r.st === 'rest') {
        r.rest -= dt;
        if (r.rest <= 0) hideRock(r);
      } else if (r.st === 'fall') {
        r.t += dt;
        r.v.y -= TH.g * dt;
        r.p.addScaledVector(r.v, dt);
        const g = ground(r.p.x, r.p.z) + (r.m.userData.h || 0.3) * 0.4;
        if (r.p.y < g) { r.p.y = g; if (r.v.y < -1.5) { r.v.y = -r.v.y * 0.3; r.v.x *= 0.5; r.v.z *= 0.5; deps.sfx.at(r.p.x, r.p.z).rockLand180?.(0.45); burst('grit', r.p.x, g, r.p.z, 6, { speed: 2, up: 1.5, spread: 0.6 }); } else { r.v.set(0, 0, 0); r.st = 'rest'; r.rest = TH.rest; } }
        if (!Number.isFinite(r.p.x + r.p.y + r.p.z)) { hideRock(r); continue; }
        r.m.position.copy(r.p); r.m.rotation.x += dt * 4; r.m.rotation.z += dt * 2.5;
        if (r.t > 3) { r.st = 'rest'; r.rest = TH.rest; }
      }
    }
  }
  function handsMid(out) {
    if (!P.HandL || !P.HandR) return out.set(S.x + fwdX() * 0.6, S.y + 2.4, S.z + fwdZ() * 0.6);
    P.HandL.getWorldPosition(hL); P.HandR.getWorldPosition(hR);
    return out.copy(hL).add(hR).multiplyScalar(0.5);
  }
  function holdRock(k) {
    const r = S.rock;
    if (!r || r.st !== 'held') return;
    handsMid(tmp);
    const gy = ground(tmp.x, tmp.z) + (r.m.userData.h || 0.3) * 0.35;
    const y = Math.max(gy, tmp.y + holdUp * k - 0.02);
    if (k <= 0) return;
    r.p.set(lerp(r.p.x, tmp.x, Math.min(1, k * 3)), y, lerp(r.p.z, tmp.z, Math.min(1, k * 3)));
    if (Number.isFinite(r.p.x + r.p.y + r.p.z)) r.m.position.copy(r.p);
  }
  function startSweep() {
    set('sweepTell'); S.swExt = 0;
    S.side = Math.sign(S.ang) || (Math.random() < 0.5 ? -1 : 1);
    sfxAt().bark180?.(0.8);
    emit('tell', { kind: 'sweepTell' });
  }
  function startLeap(h) {
    if (!leapTarget(h)) return false;
    set('leapTell'); S.beatN = 0;
    emit('tell', { kind: 'leapTell' });
    return true;
  }
  function startSlip(x, z, dx, dz) {
    const dl = Math.hypot(dx, dz);
    if (!(dl > 1e-3) || !Number.isFinite(x + z)) return false;
    const ux = dx / dl, uz = dz / dl;
    let L = SLIP235.skid;
    while (L > 0.35 && !okSpot(x + ux * L, z + uz * L, T.lair.r)) L -= 0.3;
    if (!(L > 0.35)) return false;
    set('slip');
    S.slx = x; S.slz = z; S.sdx = ux; S.sdz = uz; S.skidL = L; S.slipN++;
    S.slipSide = Math.random() < 0.5 ? -1 : 1;
    S.facing = Math.atan2(ux, uz);
    emit('slip', { x, z });
    return true;
  }
  function rake257(u, at, k) {
    const q = (u - at) / (0.24 * k);
    return q < 0 ? 0 : q < 0.45 ? -ss(0, 0.45, q) : q < 1 ? -1 + ss(0.45, 1, q) * 1.15 : 0.15;
  }
  function startMud() {
    set('mudTell'); S.mudCd = rnd(MUD257.cd); S.mudN++; S.mudSlid = 0;
    sfxAt().grunt180?.(0.8);
    emit('tell', { kind: 'mudTell' });
  }
  function leapTarget(h) {
    const L = T.leap;
    let tx = h.pos.x, tz = h.pos.z;
    let dx = tx - S.x, dz = tz - S.z, dl = Math.hypot(dx, dz);
    if (!(dl > 1e-3)) return false;
    if (dl > L.max) { tx = S.x + dx / dl * L.max; tz = S.z + dz / dl * L.max; }
    for (let i = 0; i < 14 && !okSpot(tx, tz, T.lair.r); i++) { tx = lerp(tx, LC[0], 0.18); tz = lerp(tz, LC[1], 0.18); }
    if (!okSpot(tx, tz, T.lair.r)) return false;
    dl = Math.hypot(tx - S.x, tz - S.z);
    if (dl < L.min * 0.6) return false;
    S.lx1 = tx; S.lz1 = tz;
    return true;
  }
  function bandAt(ox, oz, a, w, len, u, mud = false) {
    if (!Number.isFinite(ox + oz + a + w + len + u)) return;
    const B = mud && bandMud ? bandMud : band, O = B === band ? bandMud : band;
    if (O && O.visible) { O.visible = false; O.material.opacity = 0; }
    B.visible = true; bandSt.on = true;
    B.position.set(ox, floorAt(ox, oz) + 0.06, oz);
    B.rotation.y = a;
    B.scale.set(w, 1, Math.max(0.5, len));
    B.userData.conform?.(floorAt);
    B.userData.setProgress?.(u / 0.4);
    B.material.opacity = 0.05 + 0.37 * ss(0, 0.6, u) + (u > 0.8 && B === band ? Math.sin(S.clock * 40) * 0.06 + 0.06 : 0);
  }
  function throwClods258(x0, y0, z0) {
    for (let i = 0; i < clods.length; i++) {
      const c = clods[i], a = S.facing + (i - 1) * CLOD258.spread, dd = CLOD258.dist[i % CLOD258.dist.length], T8 = CLOD258.flight[i % CLOD258.flight.length];
      const x1 = S.x + Math.sin(a) * dd, z1 = S.z + Math.cos(a) * dd, y1 = ground(x1, z1);
      if (!Number.isFinite(x0 + y0 + z0 + x1 + y1 + z1)) continue;
      lob258(x0, y0, z0, x1, y1, z1, T8, 9.8, L258);
      c.v.set(L258[0], L258[1], L258[2]);
      c.m.position.set(x0 + (i - 1) * 0.25, y0, z0);
      c.m.visible = true; c.on = true; c.t = 0;
    }
  }
  const L258 = [0, 0, 0];
  function updateClods258(dt) {
    for (let i = 0; i < clods.length; i++) {
      const c = clods[i];
      if (!c.on) continue;
      c.t += dt;
      const p = c.m.position;
      c.v.y -= 9.8 * dt;
      p.x += c.v.x * dt; p.y += c.v.y * dt; p.z += c.v.z * dt;
      c.m.rotation.x += c.sx * dt; c.m.rotation.z += c.sz * dt;
      const gy = ground(p.x, p.z);
      if (!Number.isFinite(p.x + p.y + p.z) || c.t > 3) { c.on = false; c.m.visible = false; continue; }
      if (c.t > 0.08 && Number.isFinite(gy) && p.y <= gy + 0.06) {
        c.on = false; c.m.visible = false;
        burst('mud', p.x, gy + 0.05, p.z, CLOD258.splat, { speed: 2.6, up: 1.5, spread: 1.0 });
        burst('spray', p.x, gy + 0.04, p.z, 3, { speed: 1.4, up: 0.9, spread: 0.6 });
        if (c === clods[1]) sfxAt().mudSlosh?.(0.7);
      }
    }
  }
  const pose = { hipsP: 0, hipsY: 0, hipsR: 0, chestP: 0, chestY: 0, chestR: 0, headP: 0, headY: 0, jaw: 0,
    lx: 0, ly: 0, lz: 0, le: 0, rx: 0, ry: 0, rz: 0, re: 0, legX: 0, legSpread: 0, tail: 0, crouch: 0, plant: 0 };
  const cur = { ...pose }, goal = { ...pose };
  let holdT = null;
  const lookAt = (k = 1) => { goal.headY = clamp(S.ang, -0.55, 0.55) * k; };
  const NO_GIVEUP = new Set(['dead', 'selfHit', 'down', 'slip', 'mudRec']);
  const armSet = (L, x, y, z, e) => { if (L) { goal.lx = x; goal.ly = y; goal.lz = z; goal.le = e; } else { goal.rx = x; goal.ry = y; goal.rz = z; goal.re = e; } };
  function update(dt, h) {
    ev.length = 0;
    if (!(dt > 0) || !h || !h.pos) return ev;
    dt = Math.min(dt, 0.1);
    const t = (S.clock += dt);
    S.t += dt; S.sinceStag += dt; S.frame++;
    if (S.wary > 0) S.wary -= dt;
    if (holdT !== null) S.t = holdT;
    S.flash = Math.max(0, S.flash - dt * 4); S.jolt = Math.max(0, S.jolt - dt * 6);
    if (S.leapCd > 0) S.leapCd -= dt;
    if (S.mudCd > 0) S.mudCd -= dt;
    sense(h);
    if (h.state === 'dead') {
      if (!S.downSeen && S.alive && S.engaged) { S.downSeen = true; S.hp = Math.min(S.maxHp, S.hp + T.keepHurt * S.maxHp); giveUp(); }
    } else S.downSeen = false;
    for (const k in goal) goal[k] = 0;
    bandSt.on = false;
    let travel = 0;
    const R = rage(), Lf = T.lift, Sw = T.sweep, Lp = T.leap;
    if (S.alive && !S.engaged && h.state !== 'dead' && holdT === null && !busy223('hihi')) {
      if (S.onShelf) S.shelfT += dt; else S.shelfT = Math.max(0, S.shelfT - dt * 0.5);
      if (S.dist > T.lair.warnR + 14) S.warned = false;
      if ((S.dist < T.lair.engageR && Math.abs(h.pos.y - S.y) < T.lair.shelfDy) || S.shelfT > T.lair.shelfT) engage(S.shelfT > T.lair.shelfT ? 'shelf' : 'near');
      else if (S.mode !== 'ford' && inFord(h) && S.ford.n < fordN() && S.state !== 'home' && S.dist < 40) { S.mode = 'ford'; S.ford.shown = false; set('rim'); emit('ford'); }
      if (inFord(h)) S.ford.away = 0; else { S.ford.away += dt; if (S.ford.away > T.ford.forget && S.mode !== 'ford') { S.ford.n = 0; S.ford.warned = false; } }
    }
    if (S.engaged && S.alive && S.hc > T.lair.giveUp && !NO_GIVEUP.has(S.state)) giveUp();
    switch (S.state) {
      case 'rest': {
        goal.crouch = 0.08; goal.hipsP = -0.12; goal.chestP = -0.08; goal.headP = 0.18 + 0.08 * Math.sin(t * 0.4);
        goal.headY = 0.4 * Math.sin(t * 0.23);
        S.idleT -= dt;
        if (S.idleT <= 0) {
          S.idleT = 3 + Math.random() * 4;
          const a = Math.random() * TAU, rr = Math.random() * 1.8;
          if (okSpot(T.lair.den[0] + Math.cos(a) * rr, T.lair.den[1] + Math.sin(a) * rr, T.lair.r)) { S.wanderX = T.lair.den[0] + Math.cos(a) * rr; S.wanderZ = T.lair.den[1] + Math.sin(a) * rr; }
          if (Math.random() < 0.35) sfxAt().grunt180?.(0.25);
        }
        if (Math.hypot(S.wanderX - S.x, S.wanderZ - S.z) > 0.4) travel = steer(S.wanderX, S.wanderZ, T.speed.walk * 0.6, dt, 0.3, 1.2);
        const sc = Math.max(0, Math.sin(t * 0.31)) > 0.93 ? 1 : 0;
        if (sc) armSet(false, -0.7, 0, -sideR * 0.2, -1.3);
        if (S.dist < T.lair.warnR && h.state !== 'dead' && Math.abs(h.pos.y - S.y) < 3) { set('warn'); if (!S.warned) { S.warned = true; sfxAt().bark180?.(1.0); emit('warn'); } }
        break;
      }
      case 'warn': {
        goal.hipsP = -0.16; goal.chestP = -0.42; goal.crouch = 0.04; lookAt(1); goal.headP = -0.1; goal.jaw = S.t < 0.6 ? 0.35 : 0.05;
        travel = turnTo(S.hx, S.hz, dt, 1.6);
        armSet(true, 0.35, 0, -sideL * 0.05, -0.3); armSet(false, 0.35, 0, -sideR * 0.05, -0.3);
        if (S.dist > T.lair.warnR + 2 || h.state === 'dead') { set('rest'); S.idleT = 1.5; }
        break;
      }
      case 'home': {
        travel = steer(T.lair.den[0], T.lair.den[1], T.speed.walk, dt, 0.5);
        lookAt(0.3);
        if (Math.hypot(S.x - T.lair.den[0], S.z - T.lair.den[1]) < 0.7 || S.t > 20) { set('rest'); S.mode = 'calm'; }
        break;
      }
      case 'rim': {
        const lz = clamp(S.hz, LC[1] - 7, LC[1] + 7), lx = valleyLedgeX(lz) + 0.6;
        S.ford.rimX = lx; S.ford.rimZ = lz;
        const d = Math.hypot(lx - S.x, lz - S.z);
        if (d > 0.6 && S.t < 9) travel = steer(lx, lz, T.speed.run * 0.8, dt, 0.4);
        else {
          travel = turnTo(S.hx, S.hz, dt, 2);
          if (!S.ford.shown) { S.ford.shown = true; threat('ford'); break; }
          S.ford.cool -= dt;
          if (S.ford.cool <= 0 && Math.abs(S.ang) < 0.4) {
            const harmless = !S.ford.warned;
            aimThrow(h, harmless);
            if (!nearPerson(S.aimX, S.aimZ, T.ford.npcR) && Math.hypot(S.aimX - S.x, S.aimZ - S.z) > T.throw.min) {
              startLift(); S.rock.harmless = harmless;
              if (harmless) S.ford.warned = true; else S.ford.n++;
            } else S.ford.cool = 0.5;
          }
        }
        lookAt(1);
        if (!inFord(h) || h.state === 'dead' || busy223('hihi') || S.ford.n >= fordN() && S.state === 'rim' && S.ford.cool <= 0) { S.mode = 'calm'; set('home'); }
        break;
      }
      case 'threat': {
        if (HIHI214.on && holdT === null && S.mode === 'fight' && S.thHold < HIHI214.hold && S.t <= dt + 1e-6 && (Math.abs(S.ang) > HIHI214.face || S.offScreen)) {
          S.thHold += dt; S.t = 0;
          travel = turnTo(S.hx, S.hz, dt, HIHI214.turn);
          goal.hipsP = -0.16; goal.chestP = -0.3; lookAt(1);
          break;
        }
        const D = T.threat, dur = S.thDur > 0.2 ? S.thDur : D.dur, u = S.t / dur, up = ss(0, 0.18, u) * (1 - ss(0.9, 1, u));
        goal.hipsP = PZ.rear.hips * up; goal.chestP = PZ.rear.chest * up; goal.crouch = -0.02 * up; goal.legX = 0.25 * up;
        travel = turnTo(S.hx, S.hz, dt, 2.2);
        const B = PZ.beat;
        let bl = 0, br = 0;
        for (let i = 0; i < D.beats.length; i++) { const p = pulse(u, D.beats[i], 0.07); if (i % 2) br = Math.max(br, p); else bl = Math.max(bl, p); if (u >= D.beats[i] && u - dt / dur < D.beats[i]) { sfxAt().beat180?.(1); S.beatN++; burst('dust', S.x + fwdX() * 0.5, S.y + 1.5, S.z + fwdZ() * 0.5, 1, { speed: 0.5, up: 0.4, spread: 0.3, size: 0.5 }); } }
        armSet(true, B.x - B.hit * bl, 0, sideL * B.z, B.e + 0.4 * bl);
        armSet(false, B.x - B.hit * br, 0, sideR * B.z, B.e + 0.4 * br);
        const roar = ss(D.roar - 0.02, D.roar + 0.06, u) * (1 - ss(0.96, 1, u));
        if (roar > 0) { armSet(true, -0.25, 0, sideL * 0.75, -0.3); armSet(false, -0.25, 0, sideR * 0.75, -0.3); }
        goal.headP = -0.2 * up - 0.45 * roar; goal.jaw = 0.15 * up + 0.85 * roar; lookAt(1 - roar);
        if (u >= D.roar && u - dt / dur < D.roar) { sfxAt().roar180?.(1.2); emit('roar'); }
        if (S.t >= dur) {
          if (S.mode === 'ford') { set('rim'); S.ford.cool = 0.4; }
          else { set('stalk'); S.think = 0.35; }
        }
        break;
      }
      case 'stalk': {
        decide(h, dt);
        if (S.state !== 'stalk') break;
        lookAt(1); goal.headP = 0.05; goal.chestP = -0.06;
        if (S.awayT > 0) {
          S.awayT -= dt;
          const dl = S.dist || 1;
          travel = steer(S.x + (S.x - S.hx) / dl * 3, S.z + (S.z - S.hz) / dl * 3, T.speed.away, dt, 0, T.speed.awayTurn);
          lookAt(0.3);
          if (S.dist > T.choose.mid || (S.t > 0.6 && travel < 0.005)) S.awayT = 0;
        } else if (S.dist > T.choose.mid + 1) travel = steer(S.hx, S.hz, S.dist > 9 ? T.speed.run : T.speed.stalk, dt, T.near, T.speed.turnFight);
        else if (S.dist > T.choose.close && S.think > 0.4) {
          S.circT -= dt;
          if (!(S.circT > 0)) { S.circ = S.circ > 0 ? -1 : 1; S.circT = rnd(T.circle.t); }
          const a0 = Math.atan2(S.x - S.hx, S.z - S.hz) + S.circ * 0.55, r0 = Math.max(S.dist, 4.2);
          const x0 = S.x, z0 = S.z, tx = S.hx + Math.sin(a0) * r0, tz = S.hz + Math.cos(a0) * r0;
          travel = steer(tx, tz, T.circle.speed, dt, 0, T.speed.turnFight);
          const facingOk = Math.abs(wrap(Math.atan2(tx - S.x, tz - S.z) - S.facing)) < 0.3;
          if (S.t > 0.5 && facingOk && Math.hypot(S.x - x0, S.z - z0) < T.circle.speed * dt * 0.3) { S.circ = -S.circ; S.circT = rnd(T.circle.t); }
        } else if (S.dist > T.choose.close) travel = turnTo(S.hx, S.hz, dt);
        else if (S.dist > T.near + 0.4) travel = steer(S.hx, S.hz, T.speed.stalk, dt, T.near, T.speed.turnFight);
        else travel = turnTo(S.hx, S.hz, dt);
        break;
      }
      case 'retreat': {
        const bx = T.lair.back[0], bz = T.lair.back[1];
        travel = steer(bx, bz, T.speed.run, dt, 0.5);
        lookAt(0.5);
        if (Math.hypot(S.x - bx, S.z - bz) < 0.9 || S.t > 6) { set('stalk'); S.retreatLeft = T.retreat.n; S.think = 0; sfxAt().roar180?.(0.7); }
        break;
      }
      case 'liftTell': {
        const tl = S.fastLift ? Lf.tellRage : Lf.tell, k = tl / Lf.tell, u = S.t;
        const pick = Lf.pick * k, dec = Lf.decide * k, LP = PZ.lift;
        if (u < pick * 0.7) travel = turnTo(S.hx, S.hz, dt, 1.4);
        const g1 = ss(0, pick * 0.8, u), g2 = ss(pick * 0.85, dec, u);
        goal.crouch = LP.crouch * g1 * (1 - g2); goal.hipsP = lerp(0.08 * g1, LP.upHips, g2); goal.chestP = lerp(0.22 * g1, LP.upChest, g2);
        goal.legX = 0.3 * g2;
        const ax = lerp(LP.grabX * g1, LP.upArm, g2), ae = lerp(LP.grabE * g1, LP.upE, g2);
        armSet(true, ax, 0, -sideL * LP.upIn * g2, ae); armSet(false, ax, 0, -sideR * LP.upIn * g2, ae);
        goal.headP = lerp(0.3 * g1, headUp, g2); goal.jaw = 0.25 * g2 + 0.15 * g1;
        if (S.hes > 0 && u > dec) {
          const q = Math.sin(t * 23) * 0.07 * (1 - ss(dec + S.hes - 0.08, dec + S.hes, u));
          goal.lx += q; goal.rx -= q; goal.chestR = q * 0.5; goal.headP += 0.12; goal.jaw = 0.12;
        }
        const TT = Lf.totter, rel0 = tl + S.delay + S.hes;
        const sl = S.mode === 'fight' && S.dist < Lf.slamR && Math.abs(S.ang) < Lf.front ? swingLeft(h) : 0;
        if (sl > 0) {
          const need = u + sl + TT.free - (rel0 + S.tot + (Lf.slam.wind || 0) + Lf.slam.at * Lf.slam.dur);
          if (need > 0.01 && S.tot < TT.max) { if (S.tot <= 0) S.waits++; S.tot = Math.min(TT.max, S.tot + need); }
        }
        if (S.tot > 0 && u > rel0) {
          const q = Math.sin(t * 23) * 0.07;
          goal.lx += q; goal.rx -= q; goal.chestR = q * 0.5; goal.headP += 0.12; goal.jaw = 0.12;
        }
        const td = u - S.totAt;
        if (S.tot > 0 && td >= 0 && td < 0.9) {
          const env = ss(0, 0.08, td) * (1 - ss(0.55, 0.9, td)), q = Math.sin(td * 11) * 0.16 * env;
          goal.lx += q; goal.rx += q; goal.chestR = q * 0.9; goal.chestY = q * 0.4; goal.headP += 0.15 * env; goal.jaw = 0.35 * env;
          if (td < 0.45) travel += move(-fwdX() * Lf.totter.back / 0.45 * dt, -fwdZ() * Lf.totter.back / 0.45 * dt);
        }
        holdRock(ss(pick * 0.6, pick, u));
        if (u > pick && u - dt <= pick) sfxAt().heave180?.(dec - pick + 0.2);
        if (!S.liftDecided && u >= dec) {
          S.liftDecided = true;
          S.liftKind = S.mode === 'fight' && S.dist < Lf.slamR && !(S.rock && S.rock.harmless) ? 'slam' : 'throw';
          if (S.liftKind === 'throw') aimThrow(h, S.rock && S.rock.harmless);
          if (S.mode === 'fight' && h.state === 'charge' && !(h.charge >= liftNeed(h.weaponId)) && S.dist < Lf.hesR && Math.abs(S.ang) < Lf.front) {
            S.hes = R ? Lf.hesitateRage : Lf.hesitate; S.hesN++;
            sfxAt().grunt180?.(0.9);
            emit('hesitate');
          }
        }
        const slamNow = S.liftDecided ? S.liftKind === 'slam' : S.dist < Lf.slamR && S.mode === 'fight';
        if (slamNow) bandAt(S.x + fwdX() * 0.6, S.z + fwdZ() * 0.6, S.facing, 3.6, Lf.slam.ahead + Lf.slam.r, u / (tl + S.delay + S.hes + S.tot + Lf.slam.wind));
        if (S.t >= tl + S.delay + S.hes + S.tot || (HIHI214.on && S.t >= HIHI214.cap)) {
          if (!S.liftDecided) { S.liftDecided = true; S.liftKind = S.mode === 'fight' && S.dist < Lf.slamR ? 'slam' : 'throw'; }
          set(S.liftKind === 'slam' ? 'slam' : 'throw');
        }
        break;
      }
      case 'slam': {
        const D = Lf.slam, wd = D.wind > 0 ? D.wind : 0, u = clamp((S.t - wd) / D.dur, 0, 1), e = ss(0, D.at, u), LP = PZ.lift;
        const wk = wd > 0 ? ss(0, wd * 0.7, S.t) * (1 - e) : 0;
        if (wd > 0 && S.t - dt <= 0) sfxAt().bark180?.(1.0);
        goal.hipsP = lerp(LP.upHips, 0.05, e) + D.windChest * 0.5 * wk; goal.chestP = lerp(LP.upChest, 0.32, e) + D.windChest * wk; goal.crouch = 0.12 * e;
        const ax = Math.max(PZ.arm.maxUp, lerp(LP.upArm, -0.85, e) + D.windArm * wk);
        armSet(true, ax, 0, -sideL * LP.upIn * (1 - e), -0.1); armSet(false, ax, 0, -sideR * LP.upIn * (1 - e), -0.1);
        goal.headP = lerp(headUp, 0.35, e); goal.jaw = 0.6;
        if (!S.hit) holdRock(1);
        bandAt(S.x + fwdX() * 0.6, S.z + fwdZ() * 0.6, S.facing, 3.6, D.ahead + D.r, 1);
        if (!S.hit && u >= D.at) {
          S.hit = true;
          const ix = S.x + fwdX() * D.ahead, iz = S.z + fwdZ() * D.ahead, iy = ground(ix, iz);
          if (S.rock) { S.rock.p.set(ix, iy + (S.rock.m.userData.h || 0.3) * 0.3, iz); S.rock.m.position.copy(S.rock.p); S.rock.st = 'rest'; S.rock.rest = T.throw.rest; S.rock = null; }
          sfxAt().slam180?.(1.2);
          burst('grit', ix, iy + 0.1, iz, 22, { speed: 4.2, up: 3.4, spread: 1 }); burst('dust', ix, iy + 0.2, iz, 6, { speed: 2.2, up: 0.7, spread: 1.4, size: 1.4 });
          emit('slam', { x: ix, z: iz });
          if (Math.hypot(h.pos.x - ix, h.pos.z - iz) < D.r && Math.abs(h.pos.y - iy) < 1.5) hurtHunter(h, D.dmg, true, 'slam', ix, iz);
        }
        if (S.t >= wd + D.dur) { set('liftRec'); S.rec = Lf.recSlam; S.recKind = 'slam'; }
        break;
      }
      case 'throw': {
        const u = clamp(S.t / Lf.throwDur, 0, 1), e = ss(0, 1, u), LP = PZ.lift;
        goal.hipsP = lerp(LP.upHips, -0.05, e); goal.chestP = lerp(LP.upChest, 0.12, e);
        const ax = lerp(LP.upArm, -0.95, e);
        armSet(true, ax, 0, -sideL * LP.upIn * (1 - e), -0.1); armSet(false, ax, 0, -sideR * LP.upIn * (1 - e), -0.1);
        goal.headP = lerp(headUp, 0.1, e); goal.jaw = 0.5;
        if (!S.released) { holdRock(1); if (u >= Lf.throwAt) releaseThrow(h); }
        if (S.t >= Lf.throwDur) { set('liftRec'); S.rec = Lf.recThrow; S.recKind = 'throw'; }
        break;
      }
      case 'liftRec': {
        const k = 1 - ss(S.rec * 0.65, S.rec, S.t), sl = S.recKind === 'slam' ? 1 : 0.6;
        goal.chestP = 0.3 * k * sl; goal.headP = 0.42 * k * sl; goal.crouch = 0.1 * k * sl; goal.jaw = 0.3 * k;
        armSet(true, -0.45 * k, 0, 0, -0.1); armSet(false, -0.45 * k, 0, 0, -0.1);
        if (Math.random() < dt * 2) { headCentre(tmp); burst('breath', tmp.x + fwdX() * 0.25, tmp.y - 0.05, tmp.z + fwdZ() * 0.25, 1, { speed: 0.4, up: 0.2, spread: 0.2 }); }
        if (S.t >= S.rec) {
          if (S.mode === 'ford') { set('rim'); S.ford.cool = rnd(T.ford.gap); }
          else { set('stalk'); S.think = S.retreatLeft > 0 ? 0 : rnd(T.think); S.awayT = S.retreatLeft > 0 ? 0 : T.away; }
        }
        break;
      }
      case 'selfHit': {
        const u = S.t / Lf.fall, LP = PZ.lift;
        const k = ss(0, 1, u);
        goal.hipsP = lerp(LP.upHips, 0.1, k); goal.chestP = lerp(LP.upChest, 0.35, k); goal.crouch = 0.25 * k;
        armSet(true, lerp(LP.upArm, -0.4, k), 0, sideL * 0.8 * k, -0.2); armSet(false, lerp(LP.upArm, -0.4, k), 0, sideR * 0.8 * k, -0.2);
        goal.headP = lerp(-0.3, 0.75, k); goal.jaw = 0.7;
        if (S.t >= Lf.fall) { set('down'); S.rec = R ? Lf.downRage : Lf.down; }
        break;
      }
      case 'down': {
        const k = 1 - ss(S.rec - 0.5, S.rec, S.t);
        goal.hipsP = 0.12 * k; goal.chestP = 0.42 * k; goal.crouch = 0.34 * k; goal.headP = 0.7 * k; goal.headY = 0.25 * Math.sin(t * 0.9) * k; goal.jaw = 0.45 * k;
        armSet(true, -0.7 * k, 0, sideL * 0.9 * k, -0.4 * k); armSet(false, -0.7 * k, 0, sideR * 0.9 * k, -0.4 * k);
        goal.legX = -0.1 * k;
        if (Math.random() < dt * 1.5) { headCentre(tmp); burst('breath', tmp.x, tmp.y, tmp.z, 1, { speed: 0.3, up: 0.3, spread: 0.2 }); }
        if (S.t > 0.6 && S.t - dt <= 0.6) sfxAt().groan180?.(1.2);
        if (S.t >= S.rec) { set('stalk'); S.think = 0.5; S.awayT = T.away; }
        break;
      }
      case 'sweepTell': {
        const tl0 = R ? Sw.tellRage : Sw.tell, sl = S.dist < Sw.range + 1.5 ? swingLeft(h) : 0;
        if (sl > 0) { const need = Math.min(Sw.extMax, S.t + sl + Sw.free - tl0); if (need > S.swExt + 0.01) { if (S.swExt <= 0) S.waits++; S.swExt = need; } }
        const tl = tl0 + S.swExt, k = ss(0, tl * 0.7, S.t), sd = S.side;
        travel = turnTo(S.hx, S.hz, dt, 1.2);
        const swingL = (sd > 0) === (sideL > 0);
        armSet(swingL, 0.75 * k, 0, (swingL ? sideL : sideR) * 0.95 * k, -0.6 * k);
        armSet(!swingL, -0.1 * k, 0, 0, 0.05);
        goal.chestY = sd * 0.38 * k; goal.chestR = -sd * 0.14 * k; goal.chestP = -0.1 * k; goal.crouch = 0.08 * k; goal.jaw = 0.75 * k; goal.headP = -0.12 * k; lookAt(0.7);
        bandAt(S.x + fwdX() * 0.3, S.z + fwdZ() * 0.3, S.facing + sd * 0.55, 3.4, Sw.range + 0.6, S.t / tl);
        if (S.t > tl0 * 0.5 && S.t - dt <= tl0 * 0.5) sfxAt().bark180?.(0.7);
        if (S.t >= tl) { set('sweep'); S.sweepFrom = S.facing; sfxAt().sweep110?.(0.6); }
        break;
      }
      case 'sweep': {
        const u = clamp(S.t / Sw.dur, 0, 1), e = ss(0, 1, u), sd = S.side;
        const swingL = (sd > 0) === (sideL > 0), as = swingL ? sideL : sideR;
        armSet(swingL, lerp(0.75, -0.9, e), lerp(0, -as * 0.6, e), as * lerp(0.95, 1.15, Math.sin(Math.PI * e)), lerp(-0.6, -0.2, e));
        armSet(!swingL, -0.1, 0, 0, 0.05);
        goal.chestY = lerp(sd * 0.38, -sd * 0.5, e); goal.chestP = -0.1; goal.jaw = 0.7; goal.crouch = 0.08;
        S.facing = wrap(S.sweepFrom - sd * 0.55 * e);
        if (!S.hit && h.state !== 'dead') {
          const a = wrap(Math.atan2(S.hx - S.x, S.hz - S.z) - S.sweepFrom) * sd, a0 = Sw.from - Sw.arc * e;
          if (S.dist < Sw.range + 0.4 && a <= Sw.from && a >= a0 && Math.abs(h.pos.y - S.y) < 1.6) hurtHunter(h, Sw.dmg, false, 'sweep', S.x, S.z);
        }
        if (S.t >= Sw.dur) { set('sweepRec'); S.rec = Sw.rec; }
        break;
      }
      case 'sweepRec': {
        const k = 1 - ss(S.rec * 0.6, S.rec, S.t), sd = -S.side;
        goal.headY = sd * 0.45 * k; goal.headP = 0.38 * k; goal.chestY = sd * 0.35 * k; goal.chestP = 0.12 * k; goal.crouch = 0.06 * k; goal.jaw = 0.3 * k;
        if (S.t >= S.rec) { set('stalk'); S.think = rnd(T.think); S.awayT = T.away; }
        break;
      }
      case 'leapTell': {
        const tl = R ? Lp.tellRage : Lp.tell, cr = tl - Lp.crouch, u = S.t;
        const up = ss(0, cr * 0.35, u) * (1 - ss(cr, cr + 0.12, u)), c = ss(cr, tl, u);
        if (u < cr) { travel = turnTo(S.hx, S.hz, dt, 2.4); if (!leapTarget(h)) { set('stalk'); S.think = 0.2; break; } }
        goal.hipsP = PZ.rear.hips * 0.7 * up + 0.16 * c; goal.chestP = PZ.rear.chest * 0.8 * up + 0.3 * c; goal.crouch = 0.2 * c; goal.legX = 0.2 * up - 0.2 * c;
        const bts = [cr * 0.45, cr * 0.8];
        let bp = 0;
        for (const b of bts) { bp = Math.max(bp, pulse(u, b, 0.08)); if (u >= b && u - dt < b) { sfxAt().beat180?.(1.1); burst('dust', S.x + fwdX() * 0.5, S.y + 1.5, S.z + fwdZ() * 0.5, 1, { speed: 0.5, up: 0.4, spread: 0.3, size: 0.5 }); } }
        const wide = up * (1 - bp);
        armSet(true, lerp(-0.6 * wide - 0.8 * bp, -0.55, c), 0, sideL * (1.25 * wide) - sideL * 0.35 * bp, -0.2 - 1.1 * bp);
        armSet(false, lerp(-0.6 * wide - 0.8 * bp, -0.55, c), 0, sideR * (1.25 * wide) - sideR * 0.35 * bp, -0.2 - 1.1 * bp);
        goal.headP = -0.25 * up + 0.1 * c; goal.jaw = 0.5 * up; lookAt(1);
        if (c > 0 && Number.isFinite(S.lx1 + S.lz1)) {
          const y = floorAt(S.lx1, S.lz1) + 0.06, rr = Lp.r * lerp(1.8, 1.2, c);
          leapRing.visible = true; leapRing.position.set(S.lx1, y, S.lz1); leapRing.scale.set(rr, 1, rr); leapRing.material.opacity = 0.8 * c;
        }
        const ld = Math.hypot(S.lx1 - S.x, S.lz1 - S.z);
        bandAt(S.x + fwdX() * 0.5, S.z + fwdZ() * 0.5, Math.atan2(S.lx1 - S.x, S.lz1 - S.z), 2.4, ld + 1.5, u / tl);
        if (u >= cr && u - dt < cr) sfxAt().grunt180?.(1);
        if (u >= tl) {
          set('leap'); S.lx0 = S.x; S.lz0 = S.z; S.ly0 = S.y; S.ly1 = ground(S.lx1, S.lz1); S.leapCd = rnd(leapCd235(Lp.cd, REVISIT234.rainNow));
          S.facing = Math.atan2(S.lx1 - S.x, S.lz1 - S.z);
          sfxAt().roar180?.(0.5);
        }
        break;
      }
      case 'leap': {
        const u = clamp(S.t / Lp.air, 0, 1);
        S.x = lerp(S.lx0, S.lx1, u); S.z = lerp(S.lz0, S.lz1, u);
        goal.chestP = -0.35 + 0.6 * u; goal.hipsP = -0.1; armSet(true, -1.4 + 0.9 * u, 0, sideL * 0.3, -0.2); armSet(false, -1.4 + 0.9 * u, 0, sideR * 0.3, -0.2); goal.legX = 0.5 - 0.6 * u; goal.jaw = 0.6; goal.headP = -0.2;
        const ring = leapRing.material; ring.opacity = 0.85; const rr = Lp.r * lerp(1.2, 1, u); leapRing.scale.set(rr, 1, rr);
        if (S.t >= Lp.air) {
          leapRing.visible = false;
          const ix = S.lx1, iz = S.lz1, iy = ground(ix, iz);
          sfxAt().slam180?.(1.4);
          burst('grit', ix, iy + 0.1, iz, 20, { speed: 4, up: 3, spread: 1.2 }); burst('dust', ix, iy + 0.2, iz, 8, { speed: 2.6, up: 0.6, spread: 1.8, size: 1.5 });
          emit('landing', { x: ix, z: iz });
          const d = Math.hypot(h.pos.x - ix, h.pos.z - iz);
          let struck = false;
          if (h.state !== 'dead' && Math.abs(h.pos.y - iy) < 1.6) {
            if (d < Lp.r) { hurtHunter(h, Lp.dmg, true, 'leap', ix, iz); struck = true; }
            else if (d < Lp.push) { const dl = d || 1; emit('push', { dx: (h.pos.x - ix) / dl, dz: (h.pos.z - iz) / dl, m: Lp.push - d }); }
          }
          if (slipDue235(REVISIT234.rainNow, !struck) && startSlip(ix, iz, S.lx1 - S.lx0, S.lz1 - S.lz0)) break;
          set('leapRec'); S.rec = Lp.rec;
        }
        break;
      }
      case 'slip': {
        const Sl = SLIP235, sk = Sl.skidDur, u = S.t, end = sk + Sl.down, sd = S.slipSide;
        if (u < sk) {
          const dd = skidAt235(u) * S.skidL / Sl.skid;
          S.x = S.slx + S.sdx * dd; S.z = S.slz + S.sdz * dd;
          const k = ss(0, sk, u), fl = Math.sin(u * 26);
          goal.hipsP = -0.2 * k; goal.chestP = -0.45 * k; goal.legX = 0.55 * k; goal.crouch = 0.12 + 0.22 * k; goal.hipsR = sd * 0.35 * k;
          armSet(true, -1.3 - 0.25 * fl, 0, sideL * 1.15, -0.25); armSet(false, -1.3 + 0.25 * fl, 0, sideR * 1.15, -0.25);
          goal.headP = -0.35; goal.jaw = 0.85;
          if (Math.random() < dt * 24) burst('spray', S.x + fwdX() * 0.6, S.y + 0.08, S.z + fwdZ() * 0.6, 3, { speed: 2.6, up: 1.8, spread: 0.7 });
        } else {
          const rs = ss(end - Sl.rise, end, u), k = (1 - rs) * ss(sk, sk + 0.18, u);
          goal.hipsR = sd * 1.1 * k; goal.chestR = sd * 0.3 * k; goal.crouch = 0.4 * k; goal.chestP = 0.15 * k; goal.headP = 0.3 * k; goal.headY = -sd * 0.3 * k; goal.jaw = 0.5 * k;
          const up = sd > 0;
          armSet(up, -0.5 * k, 0, (up ? sideL : sideR) * 0.6 * k, -0.3 * k); armSet(!up, 0.3 * k, 0, (up ? sideR : sideL) * 0.4 * k, -0.4 * k);
          goal.legX = 0.3 * k;
          if (Math.random() < dt * 1.5) { headCentre(tmp); burst('breath', tmp.x, tmp.y, tmp.z, 1, { speed: 0.3, up: 0.3, spread: 0.2 }); }
        }
        if (u >= Sl.tellAt && u - dt < Sl.tellAt) { const A = sfxAt(); A.slap170?.(1.1); A.critScream219?.(1.6, false); }
        if (u >= sk && u - dt < sk) {
          const A = sfxAt(); A.splash170?.(1.0); A.bodyFall?.(1.1);
          burst('spray', S.x, S.y + 0.1, S.z, 16, { speed: 3, up: 3, spread: 1.0 }); burst('foam', S.x, S.y + 0.05, S.z, 6, { speed: 2, up: 1.2, spread: 0.9 });
          emit('slipped', { x: S.x, z: S.z });
        }
        if (u > sk + 0.7 && u - dt <= sk + 0.7) sfxAt().groan180?.(1.0);
        if (u >= end) { set('stalk'); S.think = rnd(T.think) * 0.6; S.awayT = T.away; }
        break;
      }
      case 'leapRec': {
        const k = 1 - ss(S.rec * 0.65, S.rec, S.t);
        goal.crouch = 0.2 * k; goal.chestP = 0.28 * k; goal.headP = 0.4 * k; goal.jaw = 0.35 * k;
        armSet(true, -0.3 * k, 0, sideL * 0.25 * k, -0.2 * k); armSet(false, -0.3 * k, 0, sideR * 0.25 * k, -0.2 * k);
        if (Math.random() < dt * 2) { headCentre(tmp); burst('breath', tmp.x + fwdX() * 0.25, tmp.y - 0.05, tmp.z + fwdZ() * 0.25, 1, { speed: 0.4, up: 0.2, spread: 0.2 }); }
        if (S.t >= S.rec) { set('stalk'); S.think = rnd(T.think); S.awayT = T.away; }
        break;
      }
      case 'mudTell': {
        const Md = MUD257, tl = R ? Md.tellRage : Md.tell, u = S.t, k = tl / Md.tell;
        const r0 = Md.rake[0] * k, r1 = Md.rake[1] * k, rr = Md.rear * k;
        if (u < rr) travel = turnTo(S.hx, S.hz, dt, 1.8);
        const down = ss(0, 0.22 * k, u), rear = ss(rr, tl, u);
        goal.crouch = 0.3 * down * (1 - rear) + 0.12 * rear; goal.chestP = 0.38 * down * (1 - rear) - 0.28 * rear; goal.hipsP = 0.1 * down - 0.12 * rear;
        goal.headP = 0.3 * down * (1 - rear) - 0.1 * rear; goal.jaw = 0.25 + 0.45 * rear; goal.legX = 0.12 * down;
        const aL = rake257(u, r0, k), aR = rake257(u, r1, k);
        armSet(true, lerp(-0.35 * down + aL * 0.8, 0.6, rear), 0, sideL * (0.2 + 0.25 * rear), lerp(-0.2 - 0.6 * Math.max(0, -aL), -0.55, rear));
        armSet(false, lerp(-0.35 * down + aR * 0.8, 0.6, rear), 0, sideR * (0.2 + 0.25 * rear), lerp(-0.2 - 0.6 * Math.max(0, -aR), -0.55, rear));
        lookAt(1);
        for (let i = 0; i < 2; i++) {
          const at = (i ? r1 : r0) + 0.24 * k * 0.6;
          if (u >= at && u - dt < at) {
            const hand = i ? P.HandR : P.HandL;
            if (hand) hand.getWorldPosition(hL); else hL.set(S.x + fwdX() * 0.8, S.y, S.z + fwdZ() * 0.8);
            const gy = ground(hL.x, hL.z);
            sfxAt().mudSlosh?.(1.3);
            burst('mud', hL.x, gy + 0.1, hL.z, 10, { speed: 2.4, up: 2.2, spread: 0.7 }); burst('spray', hL.x, gy + 0.05, hL.z, 4, { speed: 1.6, up: 1.2, spread: 0.5 });
          }
        }
        if (u >= rr && u - dt < rr) sfxAt().grunt180?.(1.1);
        bandAt(S.x + fwdX() * 0.5, S.z + fwdZ() * 0.5, S.facing, 2 * Math.tan(Md.half) * Md.range * 0.75, Md.range, u / tl, true);
        if (u >= tl) { set('mud'); S.hit = false; }
        break;
      }
      case 'mud': {
        const Md = MUD257, u = clamp(S.t / Md.dur, 0, 1), e = ss(0, 1, u);
        goal.crouch = lerp(0.12, 0.2, e); goal.chestP = lerp(-0.28, 0.42, e); goal.hipsP = lerp(-0.12, 0.12, e); goal.headP = lerp(-0.1, 0.2, e); goal.jaw = 0.8;
        armSet(true, lerp(0.6, -1.3, e), 0, sideL * 0.4, lerp(-0.55, -0.1, e)); armSet(false, lerp(0.6, -1.3, e), 0, sideR * 0.4, lerp(-0.55, -0.1, e));
        bandAt(S.x + fwdX() * 0.5, S.z + fwdZ() * 0.5, S.facing, 2 * Math.tan(Md.half) * Md.range * 0.75, Md.range, 1, true);
        if (!S.hit && u >= Md.at) {
          S.hit = true;
          const fx = fwdX(), fz = fwdZ(), y0 = S.y + 1.1;
          sfxAt().mudFling257?.(1.2);
          if (clods.length) throwClods258(S.x + fx * 0.9, y0 + 0.5, S.z + fz * 0.9);
          for (let i = 0; i < 3; i++) {
            const a = S.facing + (i - 1) * Md.half * 0.6;
            burst('mud', S.x + fx * 1.0, y0, S.z + fz * 1.0, 16, { speed: 8 + i, up: 2.2, spread: 0.45, dir: tmp2.set(Math.sin(a), 0.25, Math.cos(a)) });
          }
          for (let i = 1; i <= 3; i++) { const dd = i * 2.1, x = S.x + fx * dd, z = S.z + fz * dd; burst('mud', x, ground(x, z) + 0.05, z, 6, { speed: 2, up: 1.4, spread: 1.2 }); }
          emit('mud', { x: S.x, z: S.z });
          if (h.state !== 'dead' && Math.abs(h.pos.y - S.y) < 1.8 && inFan257(S.x, S.z, S.facing, h.pos.x, h.pos.z)) {
            if (hurtHunter(h, Md.dmg, false, 'mud', S.x, S.z)) { S.mudHits++; emit('mudHit', { blind: Md.blind }); }
          }
        }
        if (S.t >= Md.dur) { set('mudRec'); S.rec = mudRec257(R); S.mudSlid = 0; S.mudDowns++; S.slx = S.x; S.slz = S.z; }
        break;
      }
      case 'mudRec': {
        const Md = MUD257, u = S.t, k = 1 - ss(S.rec - Md.rise, S.rec, u);
        const sl = Md.slide * ss(0, 0.35, u);
        if (sl > S.mudSlid) { const w = sl - S.mudSlid; move(fwdX() * w, fwdZ() * w); S.mudSlid = sl; }
        goal.crouch = 0.44 * k; goal.chestP = 0.52 * k; goal.hipsP = 0.16 * k; goal.headP = 0.55 * k; goal.headY = 0.2 * Math.sin(t * 0.8) * k; goal.jaw = 0.35 * k;
        armSet(true, -1.15 * k, 0, sideL * 0.55 * k, -0.1 * k); armSet(false, -1.15 * k, 0, sideR * 0.55 * k, -0.1 * k);
        goal.legX = -0.22 * k;
        if (u >= 0.14 && u - dt < 0.14) {
          const A = sfxAt(); A.slap170?.(1.1); A.mudSlosh?.(1.0);
          burst('mud', S.x + fwdX() * 0.9, S.y + 0.1, S.z + fwdZ() * 0.9, 14, { speed: 3, up: 1.6, spread: 1.2 }); burst('spray', S.x, S.y + 0.1, S.z, 8, { speed: 2.4, up: 1.6, spread: 1 });
          emit('mudDown', { x: S.x, z: S.z });
        }
        if (u > 0.9 && u - dt <= 0.9) sfxAt().groan180?.(0.9);
        if (Math.random() < dt * 1.5) { headCentre(tmp); burst('breath', tmp.x, tmp.y, tmp.z, 1, { speed: 0.3, up: 0.3, spread: 0.2 }); }
        if (u >= S.rec) { set('stalk'); S.think = rnd(T.think) * 0.6; S.awayT = T.away; }
        break;
      }
      case 'swat': {
        const D = T.guard, u = clamp(S.t / D.dur, 0, 1), up = ss(0, 0.25, u) * (1 - ss(0.75, 1, u)), sw = ss(0.1, 0.55, u);
        const swingL = (S.side > 0) === (sideL > 0), as = swingL ? sideL : sideR;
        travel = turnTo(S.hx, S.hz, dt, T.speed.turnFight);
        goal.hipsP = -0.1 * up; goal.chestP = -0.22 * up; goal.chestY = S.side * lerp(0.3, -0.2, sw) * up; goal.crouch = 0.04 * up;
        armSet(swingL, lerp(-0.2, -1.05, sw) * up, lerp(0, -as * 0.5, sw) * up, as * lerp(0.35, 0.95, sw) * up, -0.35 * up);
        armSet(!swingL, -0.1 * up, 0, 0, 0);
        goal.headP = -0.18 * up; goal.jaw = 0.7 * up; lookAt(0.8);
        if (S.t >= D.dur) { set('stalk'); S.think = 0; S.awayT = 0; }
        break;
      }
      case 'flinch': {
        const fl = T.flinch + (S.fl258 > 0 ? S.fl258 : 0), k = 1 - ss(0, fl, S.t);
        const kk = S.fl258 > 0 ? 1.4 : 1;
        goal.headP = -0.3 * k * kk; goal.chestP = -0.15 * k * kk; goal.chestY = S.side * 0.2 * k; goal.jaw = 0.6 * k; goal.crouch = 0.05 * k * (S.fl258 > 0 ? 3 : 1);
        if (S.t >= fl) { set('stalk'); S.think = 0.3; S.awayT = T.away; S.fl258 = 0; }
        break;
      }
      case 'dead': {
        const D = T.death, k = ss(0, D.fall, S.t);
        goal.hipsR = 1.25 * k; goal.chestR = 0.3 * k; goal.crouch = 0.42 * k; goal.headP = 0.4 * k; goal.headY = 0.4 * k; goal.jaw = 0.4 * k; goal.chestP = 0.2 * k;
        armSet(true, -0.5 * k, 0, sideL * 0.6 * k, -0.3 * k); armSet(false, 0.3 * k, 0, sideR * 0.4 * k, -0.4 * k);
        if (S.t > 0.3 && S.t - dt <= 0.3) sfxAt().groan180?.(1.6);
        if (S.t > D.fall * 0.85 && S.t - dt <= D.fall * 0.85) { sfxAt().bodyFall?.(1.2); burst('slump', S.x, S.y + 0.2, S.z, 4, { speed: 1.4, up: 0.4, spread: 1.4, size: 1.2 }); emit('fell'); }
        if (!S.dropped && S.t > D.drops) { S.dropped = true; emit('drops', { x: S.x, z: S.z, facing: S.facing, interrupts: S.interrupts, silver: S.silver }); }
        break;
      }
    }
    updateRocks(dt, h);
    if (clods.length) updateClods258(dt);
    if (!bandSt.on && band.visible) {
      band.material.opacity = Math.max(0, band.material.opacity - dt * 1.6);
      if (!(band.material.opacity > 0.003) || !S.alive) { band.visible = false; band.material.opacity = 0; }
    }
    if (bandMud && !bandSt.on && bandMud.visible) {
      bandMud.material.opacity = Math.max(0, bandMud.material.opacity - dt * 0.6);
      if (!(bandMud.material.opacity > 0.003) || !S.alive) { bandMud.visible = false; bandMud.material.opacity = 0; }
    }
    if (S.state !== 'leapTell' && S.state !== 'leap') leapRing.visible = false;
    let y = ground(S.x, S.z);
    if (S.state === 'leap') { const u = clamp(S.t / Lp.air, 0, 1); y = lerp(S.ly0, S.ly1, u) + 4 * Lp.apex * u * (1 - u); S.y = y; }
    else { if (!Number.isFinite(y)) y = S.y; S.y += (y - S.y) * Math.min(1, dt * 8); }
    if (!Number.isFinite(S.x + S.z + S.y + S.facing)) { S.x = T.lair.den[0]; S.z = T.lair.den[1]; S.y = shelfY; S.facing = -1.4; }
    root.position.set(S.x, S.y, S.z);
    root.rotation.y = S.facing;
    const fast = FAST_POSE.has(S.state);
    for (const k in cur) { cur[k] += (goal[k] - cur[k]) * Math.min(1, dt * (fast ? 16 : 7)); if (!Number.isFinite(cur[k])) cur[k] = 0; }
    S.moveK += ((travel > 1e-4 ? 1 : 0) - S.moveK) * Math.min(1, dt * 6);
    const G = PZ.gait;
    S.gait += travel / G.cycle;
    if (!Number.isFinite(S.gait)) S.gait = 0;
    applyPose(t, dt);
    for (const m of furs) flashSet235(m, S.flash, 0.05, 0.046, 0.0425);
    return ev;
  }
  function applyPose(t, dt) {
    const c = cur, G = PZ.gait;
    const rear = Math.min(0, c.hipsP + c.chestP);
    const H = P.Hips, rh = rest.Hips;
    const cp = Math.cos(c.hipsP), sp = Math.sin(c.hipsP);
    const ly = legRoot.y, lz = legRoot.z;
    const oy = ly - (cp * ly - sp * lz), oz = lz - (sp * ly + cp * lz);
    const bob = 0.025 * Math.sin(S.gait * TAU * 2) * S.moveK;
    H.position.set(rh.p.x + Math.sin(t * 40) * 0.015 * S.jolt, rh.p.y + oy - c.crouch + bob + c.hipsY, rh.p.z + oz);
    H.rotation.set(rh.r.x + c.hipsP, rh.r.y + 0.025 * Math.sin(S.gait * TAU) * S.moveK, rh.r.z + c.hipsR);
    const Cn = P.Chest, rc = rest.Chest;
    const breath = Math.sin(t * (S.state === 'liftRec' || S.state === 'leapRec' || S.state === 'down' ? 7 : 2.2));
    Cn.rotation.set(rc.r.x + c.chestP + 0.012 * breath, rc.r.y + c.chestY - 0.03 * Math.sin(S.gait * TAU) * S.moveK, rc.r.z + c.chestR);
    const Hd = P.Head, rhd = rest.Head;
    Hd.rotation.set(rhd.r.x + c.headP - 0.6 * rear, rhd.r.y + clamp(c.headY, -0.6, 0.6), rhd.r.z);
    if (P.Jaw) P.Jaw.rotation.set(rest.Jaw.r.x + c.jaw * 0.55, rest.Jaw.r.y, rest.Jaw.r.z);
    if (P.Tail) P.Tail.rotation.set(rest.Tail.r.x + c.tail + 0.08 * Math.sin(t * 1.3), rest.Tail.r.y + 0.12 * Math.sin(S.gait * TAU) * S.moveK, rest.Tail.r.z);
    const keepDown = 1 - ss(-0.3, -0.75, rear);
    const armBase = -(c.chestP + c.hipsP) * keepDown;
    feet(dt, keepDown);
    armPose(P.ArmUL, P.ArmLL, rest.ArmUL, rest.ArmLL, c.lx, c.ly, c.lz, c.le, gLF, armBase);
    armPose(P.ArmUR, P.ArmLR, rest.ArmUR, rest.ArmLR, c.rx, c.ry, c.rz, c.re, gRF, armBase);
    if (pads221.length) pads221Pose();
    legPose(P.LegUL, P.LegLL, rest.LegUL, rest.LegLL, gLH);
    legPose(P.LegUR, P.LegLR, rest.LegUR, rest.LegLR, gRH);
  }
  const FS = { px: NaN, pz: NaN, pf: 0, vx: 0, vz: 0, w: 0, still: 0, movT: 0, moving: false, jump: true };
  const FTK = PZ.feet;
  const toWorldX = (lx, lz, c, s) => S.x + lx * c + lz * s, toWorldZ = (lx, lz, c, s) => S.z - lx * s + lz * c;
  const yawOf = (n) => { const e = n.matrixWorld.elements; const a = Math.atan2(-e[2], e[0]) - S.facing; return Number.isFinite(a) ? wrap(a) : 0; };
  function plantAt(f, lx, lz, c, s) { f.wx = toWorldX(lx, lz, c, s); f.wz = toWorldZ(lx, lz, c, s); f.planted = true; f.s = -1; f.at = S.clock; f.l = 0; }
  const clash = (f) => { for (let k = 0; k < 4; k++) { const o = FT[k]; if (o !== f && o.s >= 0 && (o.side === f.side || o.fore === f.fore)) return true; } return false; };
  function feet(dt, keepDown) {
    const c = Math.cos(S.facing), s = Math.sin(S.facing);
    let jump = !Number.isFinite(FS.px) || S.state === 'leap' || FS.jump;
    FS.jump = false;
    if (!jump && dt > 0) {
      const dx = S.x - FS.px, dz = S.z - FS.pz;
      if (dx * dx + dz * dz > 0.36) jump = true;
      else {
        const lx = (dx * c - dz * s) / dt, lz = (dx * s + dz * c) / dt, w = wrap(S.facing - FS.pf) / dt, k = Math.min(1, dt * FTK.velRate);
        FS.vx += (lx - FS.vx) * k; FS.vz += (lz - FS.vz) * k; FS.w += (w - FS.w) * k;
      }
    }
    FS.px = S.x; FS.pz = S.z; FS.pf = S.facing;
    if (!Number.isFinite(FS.vx + FS.vz + FS.w)) { FS.vx = 0; FS.vz = 0; FS.w = 0; }
    P.Chest.updateWorldMatrix(true, false);
    let moving = false, inAir = 0;
    for (let i = 0; i < 4; i++) {
      const f = FT[i], jn = P[f.j];
      if (!jn || !jn.parent) { f.free = true; continue; }
      tmp.copy(jn.position).applyMatrix4(jn.parent.matrixWorld);
      const dx = tmp.x - S.x, dz = tmp.z - S.z;
      f.jx = dx * c - dz * s; f.jz = dx * s + dz * c; f.nx = f.jx + f.vx; f.nz = f.jz + f.vz;
      f.py = yawOf(jn.parent);
      let free = !S.alive || S.state === 'leap' || S.state === 'dead' || (S.state === 'slip' && S.t < SLIP235.skidDur + SLIP235.down - SLIP235.rise) || (S.state === 'mudRec' && S.t < S.rec - MUD257.rise);
      if (f.fore && !free) {
        const L = f.side === 'L', x = L ? cur.lx : cur.rx, z = L ? cur.lz : cur.rz, e = L ? cur.le : cur.re;
        free = keepDown < (f.free ? 0.95 : 0.9) || Math.abs(x) > (f.free ? FTK.armIn : FTK.armOut) || Math.abs(z) > (f.free ? FTK.armIn * 1.3 : FTK.armOut * 1.3)
          || Math.abs(e) > (f.free ? FTK.armIn * 1.5 : FTK.armOut * 2.5);
      }
      if (free) { f.free = true; f.planted = false; f.s = -1; continue; }
      if (f.free || jump || !f.planted && f.s < 0) { f.free = false; plantAt(f, f.nx, f.nz, c, s); }
      f.gx = FS.vx + FS.w * f.nz; f.gz = FS.vz - FS.w * f.nx;
      if (f.gx * f.gx + f.gz * f.gz > FTK.moveV * FTK.moveV) moving = true;
      if (f.s >= 0) inAir++;
    }
    FS.moving = moving; FS.still = moving ? 0 : FS.still + dt; FS.movT = moving ? FS.movT + dt : 0;
    for (let i = 0; i < 4; i++) {
      const f = FT[i];
      f.need = 0;
      if (f.free || !f.planted) continue;
      const ddx = f.wx - S.x, ddz = f.wz - S.z, ox = ddx * c - ddz * s - f.nx, oz = ddx * s + ddz * c - f.nz, e = Math.hypot(ox, oz);
      f.ox = ox; f.oz = oz;
      if (S.clock - f.at < FTK.minStance) continue;
      if (moving) {
        const sp = Math.hypot(f.gx, f.gz);
        if (sp > 0.05) { const ux = f.gx / sp, uz = f.gz / sp; f.need = Math.max(-(ox * ux + oz * uz), Math.abs(ox * uz - oz * ux) * 0.9, e - FTK.slack) / FTK.stepAt; }
        else f.need = e / FTK.stepAt;
      } else if (FS.still > FTK.settleT) f.need = e / FTK.settleAt;
    }
    const first = moving && inAir === 0 && FS.movT < 0.5 ? FTK.firstAt : 1;
    for (let pass = 0; pass < 2; pass++) {
      let top = null, best = null;
      for (let i = 0; i < 4; i++) { const f = FT[i]; if (f.need > first && (!top || f.need > top.need)) top = f; }
      if (!top) break;
      const urgent = moving && top.need > FTK.urgent && inAir < 3;
      if (inAir >= (moving ? 2 : 1) && !urgent) break;
      if (!clash(top) || urgent) best = top;
      else for (let i = 0; i < 4; i++) { const f = FT[i]; if (f !== top && f.need > first && f.side !== top.side && f.fore !== top.fore && !clash(f)) best = f; }
      if (!best) break;
      const sp = Math.hypot(best.gx, best.gz);
      best.s = 0; best.planted = false; best.settle = !moving; best.need = 0; best.o0x = best.ox; best.o0z = best.oz; best.steps++;
      best.dur = moving ? clamp(FTK.swing[0] - FTK.swingK * sp, FTK.swing[1], FTK.swing[0]) : FTK.settleSwing;
      inAir++;
    }
    for (let i = 0; i < 4; i++) {
      const f = FT[i];
      if (f.free) {
        const k = Math.min(1, dt * 10); f.a -= f.a * k; f.b -= f.b * k; f.l -= f.l * k;
        if (!Number.isFinite(f.a + f.b + f.l)) { f.a = 0; f.b = 0; f.l = 0; }
        continue;
      }
      if (f.s >= 0) {
        f.s += dt / f.dur;
        const sp = Math.hypot(f.gx, f.gz), L = sp > 0.05 && !f.settle ? Math.min(FTK.lead, sp * FTK.leadK) : 0;
        const tx = L ? f.gx / sp * L : 0, tz = L ? f.gz / sp * L : 0, u = ss(0, 1, f.s);
        f.ox = lerp(f.o0x, tx, u); f.oz = lerp(f.o0z, tz, u);
        f.l = Math.sin(Math.PI * Math.min(1, f.s)) * (f.settle ? FTK.settleLift : Math.min(1, 0.55 + sp * 0.3));
        if (f.s >= 1) plantAt(f, f.nx + tx, f.nz + tz, c, s);
      } else if (f.planted) {
        const ddx = f.wx - S.x, ddz = f.wz - S.z;
        f.ox = ddx * c - ddz * s - f.nx; f.oz = ddx * s + ddz * c - f.nz;
      }
      const cy = Math.cos(f.py), sy = Math.sin(f.py);
      const X0 = f.vx + f.ox, Z0 = f.vz + f.oz, X = X0 * cy - Z0 * sy, Z = X0 * sy + Z0 * cy;
      const B = Math.asin(clamp(X / f.rx, -0.9, 0.9)) - f.b0;
      const hh = f.rx * Math.cos(f.b0 + B), r2 = Math.hypot(hh, f.vz);
      const A = Math.atan2(f.vz, hh) - Math.asin(clamp(Z / Math.max(0.3, r2), -0.95, 0.95));
      f.cl = Math.abs(X / f.rx) > 0.9 || Math.abs(Z) > 0.95 * Math.max(0.3, r2);
      if (Number.isFinite(A + B)) { f.a = A; f.b = B; } else { f.a = 0; f.b = 0; }
      if (!Number.isFinite(f.l)) f.l = 0;
    }
  }
  function armPose(U, Lw, rU, rL, x, y, z, e, g, armBase) {
    if (!U) return;
    const ax = g.free ? Math.max(PZ.arm.maxUp, x + armBase + g.a) : armBase + g.a;
    U.rotation.set(rU.r.x + ax, rU.r.y + (g.free ? y : 0), rU.r.z + (g.free ? z : 0) + g.b);
    if (Lw) Lw.rotation.set(rL.r.x + (g.free ? e : 0) - PZ.gait.lift * g.l, rL.r.y, rL.r.z);
  }
  function legPose(U, Lw, rU, rL, g) {
    if (!U) return;
    const kneel = cur.crouch * 1.2;
    U.rotation.set(rU.r.x - cur.hipsP + g.a - kneel * 0.6 + (g.free ? cur.legX : 0), rU.r.y, rU.r.z + g.b);
    if (Lw) Lw.rotation.set(rL.r.x + kneel + PZ.gait.lift * g.l, rL.r.y, rL.r.z);
  }
  function headCentre(out) { P.Head.updateWorldMatrix(true, false); return out.copy(headS.l).applyMatrix4(headS.node.matrixWorld); }
  const telling = new Set(['liftTell', 'sweepTell', 'leapTell', 'threat', 'mudTell']);
  const api = {
    T, root, state: S, events: ev, boxed, rocks, shelfY,
    feet: FT,
    get name() { return S.silver ? T.silver.name : T.name; },
    get silver() { return S.silver; },
    setSilver(on) {
      on = !!on;
      if (on === S.silver) return false;
      if (!S.alive || S.engaged || S.keep > 0) return false;
      S.silver = on;
      S.maxHp = Math.round(T.hp * (on ? T.silver.hpMul : 1));
      S.hp = S.maxHp;
      dressSilver(on);
      return true;
    },
    get hp() { return S.hp; }, get maxHp() { return S.maxHp; }, get alive() { return S.alive; },
    get x() { return S.x; }, get z() { return S.z; }, get pos() { return root.position; },
    get fighting() { return S.alive && S.engaged; },
    get dead() { return !S.alive; },
    get telling() { return S.alive && S.engaged && telling.has(S.state) ? S.state : ''; },
    get down() { return S.state === 'down' || S.state === 'selfHit' || (S.state === 'slip' && S.t > SLIP235.skidDur * 0.5) || (S.state === 'mudRec' && S.t > 0.2 && S.t < S.rec - MUD257.rise * 0.5); },
    get slipping() { return S.state === 'slip'; },
    get open258() { return api.down || S.state === 'flinch' || S.state === 'liftRec' || S.state === 'sweepRec' || S.state === 'leapRec' || S.state === 'mudRec'; },
    get watching() { return S.alive && !S.engaged && (S.state === 'warn' || S.state === 'rim' || S.mode === 'ford'); },
    update, reset,
    get liftOpen() { if (S.state !== 'liftTell') return false; const w = S.fastLift ? T.lift.winRage : T.lift.win; return S.t >= w[0] && S.t <= winEnd(); },
    set offScreen(v) { S.offScreen = !!v; },
    hurtSpheres() {
      if (!S.alive) return [];
      root.updateMatrixWorld(true);
      for (const s of spheres) s.c.copy(s.l).applyMatrix4(s.node.matrixWorld);
      const k221 = bodyK / BASE221;
      if (k221 !== 1 && Number.isFinite(k221) && k221 > 0) for (const s of spheres) s.c.sub(root.position).multiplyScalar(1 / k221).add(root.position);
      return spheres;
    },
    capsule() {
      if (!root.visible) return null;
      const fx = fwdX(), fz = fwdZ(), up = clamp(-(cur.hipsP + cur.chestP) / 1.0, 0, 1);
      const front = ((S.alive ? 0.85 : 0.6) - 0.45 * up) * BASE221;
      cap.ax = S.x + fx * front; cap.az = S.z + fz * front; cap.bx = S.x - fx * 0.95 * BASE221; cap.bz = S.z - fz * 0.95 * BASE221;
      cap.r = (S.alive ? 0.62 : 0.75) * BASE221;
      return cap;
    },
    lockPoint(out) { if (!S.alive) return null; chestS.node.updateWorldMatrix(true, false); return out.copy(chestS.l).applyMatrix4(chestS.node.matrixWorld); },
    headPoint(out) { return headCentre(out); },
    hitMul(s, fromPos) {
      let m = 1;
      if (s.arm) m *= T.mul.arm;
      if (fromPos && Number.isFinite(fromPos.x + fromPos.z) && Math.abs(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) > T.mul.backAng && !s.head) m *= T.mul.back;
      if (s.head && api.down) m *= T.lift.downHead;
      return m;
    },
    isBack(fromPos) { return !!fromPos && Math.abs(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) > T.mul.backAng; },
    takeHit(dmg, fromPos, part = {}, charge = 0, weapon = '') {
      if (!S.alive || !(dmg > 0)) return { killed: false };
      const out = {};
      const wasStalk = S.engaged && S.state === 'stalk' && !(S.awayT > 0);
      if (!S.engaged) engage('struck');
      const fromA = fromPos && Number.isFinite(fromPos.x + fromPos.z) ? wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing) : 9;
      const tr = traitOf(weapon), tg = tr.guard;
      const gOwn = Array.isArray(tg) && Number.isFinite(tg[0]) && Number.isFinite(tg[1]);
      if (wasStalk && Math.abs(fromA) < T.guard.front) {
        const charged = charge >= T.guard.minCharge;
        const gm = gOwn ? (charged ? tg[1] : tg[0]) : (charged ? T.guard.mulCharged : T.guard.mul);
        dmg = Math.max(1, Math.round(dmg * gm)); out.swat = true;
        if (gOwn) { out.pierced = true; S.pierces++; }
      }
      out.dmg = dmg;
      const partOk = part.chest || part.head || (HIHI214.on && HIHI214.arms && part.arm);
      if (S.state === 'liftTell' && partOk && fromPos) {
        const w = S.fastLift ? T.lift.winRage : T.lift.win;
        const front = Math.abs(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) < T.lift.front;
        if (HIHI214.on && !front) out.liftMiss = 'side';
        else if (HIHI214.on && S.t < w[0]) out.liftMiss = 'early';
        else if (HIHI214.on && S.t <= winEnd() && !(charge >= liftNeed(weapon))) out.liftMiss = 'weak';
        if (front && S.t >= w[0] && S.t <= winEnd()) {
          out.liftCut = true;
          if (charge >= liftNeed(weapon)) {
            out.interrupted = true; S.interrupts++;
            const r = S.rock;
            if (r) { r.st = 'fall'; r.t = 0; r.v.set(-fwdX() * 0.6 + (Math.random() - 0.5) * 0.8, 1.2, -fwdZ() * 0.6 + (Math.random() - 0.5) * 0.8); S.rock = null; }
            set('selfHit');
            S.retreatLeft = 0; S.wary = T.lift.wary;
            sfxAt().rockLand180?.(1.1); sfxAt().groan180?.(0.9);
            headCentre(tmp);
            burst('grit', tmp.x, tmp.y + 0.3, tmp.z, 12, { speed: 3, up: 2.5, spread: 0.8 }); burst('hair', tmp.x, tmp.y + 0.2, tmp.z, 6, { speed: 2, up: 1.5, spread: 0.6 });
            S.hp = Math.max(0, S.hp - T.lift.selfDmg);
            emit('selfHit', { dmg: T.lift.selfDmg });
          } else if (!S.wobbled) { S.wobbled = true; S.delay += T.lift.wobble; S.wobbles++; out.wobbled = true; S.jolt = 1; }
        }
      } else if (HIHI214.on && S.state === 'liftTell' && fromPos) out.liftMiss = 'part';
      if (out.liftMiss) S.glances++;
      if (S.state === 'liftTell' && !out.interrupted && S.mode === 'fight' && Math.abs(fromA) < T.lift.front) {
        const L = T.lift, tl = S.fastLift ? L.tellRage : L.tell, TT = L.totter;
        const impact = tl + S.delay + S.hes + S.tot + (L.slam.wind || 0) + L.slam.at * L.slam.dur;
        const add = Math.min(TT.max - S.tot, S.t + TT.gap - impact);
        if (add > 0.02 && Number.isFinite(add)) {
          S.tot += add; S.totAt = S.t; S.totN++; out.tottered = true; S.jolt = 1;
          sfxAt().grunt180?.(1.0);
        }
      }
      S.hp = Math.max(0, S.hp - dmg);
      S.flash = 1; S.jolt = Math.max(S.jolt, Math.min(1, 0.4 + dmg / 120)); S.lastHurt = S.clock;
      if (S.hp <= 0) {
        S.alive = false; S.kills++; S.engaged = false; S.deadAt = S.outing;
        if (S.rock && S.rock.st === 'held') { S.rock.st = 'fall'; S.rock.t = 0; S.rock.v.set(0, 0.5, 0); S.rock = null; }
        set('dead');
        out.killed = true; return out;
      }
      if (out.interrupted) return out;
      S.stagger += dmg * staggerMul257(weapon);
      const bt = tr.breakTell, btMin = bt && Number.isFinite(bt.minCharge) ? bt.minCharge : 0.9;
      const broke = !!bt && charge >= btMin && T.breakTells.includes(S.state);
      if (broke) { S.stagger = Math.max(S.stagger, T.staggerAt); S.sinceStag = Math.max(S.sinceStag, 1.6); }
      if (S.stagger >= T.staggerAt && S.sinceStag > 1.5 && STAG_FROM.has(S.state)) {
        S.stagger = 0; S.sinceStag = 0;
        const sa = fromPos && Number.isFinite(fromPos.x + fromPos.z) ? Math.sign(wrap(Math.atan2(fromPos.x - S.x, fromPos.z - S.z) - S.facing)) : 0;
        S.side = sa || 1;
        if (broke) { S.breaks++; out.broke = true; band.visible = false; band.material.opacity = 0; if (bandMud) { bandMud.visible = false; bandMud.material.opacity = 0; } leapRing.visible = false; sfxAt().bark180?.(0.6); }
        set('flinch'); sfxAt().grunt180?.(1);
        S.fl258 = stun258(weapon, 'hihi');
        out.staggered = true;
      } else if (out.swat) {
        S.swats++; S.side = Math.sign(fromA) || 1;
        set('swat'); sfxAt().bark180?.(0.9);
      }
      return out;
    },
    info() {
      const f = (v) => +(+v).toFixed(2);
      return { state: S.state, mode: S.mode, t: f(S.t), hp: Math.round(S.hp), maxHp: S.maxHp, x: f(S.x), y: f(S.y), z: f(S.z), facing: f(S.facing), dist: f(S.dist), ang: f(S.ang), hc: f(S.hc),
        engaged: S.engaged, alive: S.alive, shelfT: f(S.shelfT), interrupts: S.interrupts, wobbles: S.wobbles, glances: S.glances, thHold: f(S.thHold), kills: S.kills, outing: S.outing, keep: Math.round(S.keep || 0),
        ford: { n: S.ford.n, warned: S.ford.warned }, liftKind: S.liftKind, leapCd: f(S.leapCd), boxed,
        swats: S.swats, hesitations: S.hesN, steps: FT.map((g) => g.steps), totters: S.totN, waits: S.waits,
        silver: S.silver, breaks: S.breaks, pierces: S.pierces,
        slips: S.slipN,
        mudCd: f(S.mudCd), muds: S.mudN, mudHits: S.mudHits, mudDowns: S.mudDowns };
    },
    force(state, h) {
      if (!S.alive) return 'dead';
      if (state === 'engage') { engage('test'); return S.state; }
      if (state === 'liftTell') startLift();
      else if (state === 'sweepTell') startSweep();
      else if (state === 'leapTell') { if (!h || !startLeap(h)) set('leapTell'); }
      else if (state === 'threat') threat('test');
      else if (state === 'down') { set('down'); S.rec = T.lift.down; }
      else if (state === 'slip') { if (!startSlip(S.x, S.z, fwdX(), fwdZ())) set('stalk'); }
      else if (state === 'mudTell') startMud();
      else set(state);
      return S.state;
    },
    poseNow() { return { ...cur }; },
    hold(s = null) { holdT = Number.isFinite(s) ? s : null; return holdT; },
  };
  reset(true);
  if (typeof window !== 'undefined') window.__hihi = api;
  console.info('[hihi] HIHI180 ready' + (boxed ? ' (box stand-in: no hihi.glb)' : '') + ', ' + spheres.length + ' hurt spheres, rock ' + (rockSrc ? rockSrc.name : 'stand-in') + ', lair ' + lairObjs.length + ' pieces');
  return api;
}
