import * as THREE from 'three';
import { QUALITY } from './quality.js';
import { CAM174 } from './valley.js';
import { A230, ravinePieces230, rimPieces230 } from './area230-data.js';
import { LOOK242 } from './look242.js';
import { YUNO250 } from './yuno250.js';
import { GORGE251, ravineOn251, ravineDrawn251 } from './gorge251.js';
export { A230 };
const LOW = QUALITY.level === 'low';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const NAMES = ['Cliff230A', 'Cliff230B', 'Cliff230C'];
export const TINT230 = [0.9, 0.86, 0.72];
const stat = { on: A230.on, low: LOW, pieces: 0, ravine: 0, rim: 0, cols: 0, chunks: 0, meshes: 0, cam: 0, camMerged: 0, ground: false, groundPatch: null, glb: false, ms: 0, tris: [] };
const ROCK_GLSL = `
  // AREA230 the wall's face (where no rock piece covers it): columns in plan (a cell noise: vertical joints at uneven
  // spacing wherever the face crosses a cell's edge), cross joints at uneven heights per column, each block its own
  // tone and hue, now and then a sulphur or rust stain; darker overall (a recess between the pieces)
  if (rkW > 0.01) {
    vec2 cp30 = wp.xz * 0.95 + vec2(n228(wp.zy * 0.33 + 2.0), n228(wp.xy * 0.33 + 5.0)) * 0.7;
    vec2 ci30 = floor(cp30), cf30 = fract(cp30), id30 = ci30;
    float e1 = 9.0, e2 = 9.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j)), o = vec2(h228(ci30 + g), h228(ci30 + g + 17.3)) * 0.9 + 0.05;
      vec2 dv = g + o - cf30; float dd = dot(dv, dv);
      if (dd < e1) { e2 = e1; e1 = dd; id30 = ci30 + g; } else if (dd < e2) { e2 = dd; }
    }
    float edge30 = sqrt(e2) - sqrt(e1);
    float aa30 = 1.0 - smoothstep(0.08, 0.35, fwidth(cp30.x) + fwidth(cp30.y) + fwidth(wp.y) * 0.5);
    float jv30 = (1.0 - smoothstep(0.015, 0.09, edge30)) * aa30;
    float cy30 = wp.y * (0.42 + 0.35 * h228(id30 + 7.1)) + h228(id30 + 4.3) * 6.0;
    float bi30 = floor(cy30), bf30 = fract(cy30);
    float jh30 = (1.0 - smoothstep(0.0, 0.06, min(bf30, 1.0 - bf30))) * step(0.5, h228(id30 + bi30 * 0.37 + 9.0)) * aa30;
    float bk30 = h228(id30 + bi30 * 0.61 + 1.3);
    vec3 hue30 = mix(vec3(0.92, 0.95, 1.03), vec3(1.12, 1.0, 0.84), h228(id30 + 5.1));
    rk *= hue30 * (0.7 + 0.5 * bk30) * (1.0 - 0.62 * max(jv30, jh30 * 0.8));
    rk = mix(rk, rk * vec3(1.25, 1.1, 0.45), step(0.93, h228(id30 + bi30 + 8.2)) * 0.5);
    rk = mix(rk, rk * vec3(1.15, 0.72, 0.45), step(0.9, h228(id30 + 2.7)) * smoothstep(0.3, 0.8, n228(vec2(dot(wp.xz, vec2(0.7)) * 1.7, wp.y * 0.15))) * 0.5);
    rk *= ${A230.groundDark.toFixed(3)};
  }
`;
export const B342 = { on: !(typeof location !== 'undefined' && /[?&]bug342=0\b/.test(location.search)), z: [326, 332], push: 2.2, mid: [-4.9, 330.4, 0.3, 0.643] };
const LAY342 = `
{ vec3 n42 = normalize(normal); float l42 = length(n42.xz), s42 = 1.0 - n42.y; // BUG342
  float z42 = step(0.002, aR9.x) * smoothstep(${B342.z[0].toFixed(1)}, ${B342.z[1].toFixed(1)}, position.z) * step(position.x, ${B342.mid[0].toFixed(1)} + (position.z - ${B342.mid[1].toFixed(1)}) * (position.z < ${B342.mid[1].toFixed(1)} ? ${B342.mid[2].toFixed(3)} : ${B342.mid[3].toFixed(3)})); // BUG342
  if (l42 > 1e-3) transformed.xz -= n42.xz / l42 * z42 * ${B342.push.toFixed(2)} * smoothstep(0.1, 0.4, s42) * smoothstep(0.2, 1.2, aR9h) * (1.0 - smoothstep(6.0, 12.0, aR9h)); // BUG342
  k342 = z42 * smoothstep(0.12, 0.4, s42) * (1.0 - smoothstep(1.9, 3.2, aR9h)); // BUG342
  transformed.y -= k342 * max(aR9h, 0.0); vNormal = normalize(mix(vNormal, normalMatrix * vec3(0.0, 1.0, 0.0), k342)); } // BUG342`; 
const LAID342 = [['#include <common>', '#include <common>\nfloat k342 = 0.0; // BUG342'], ['vW8 = position;', 'vW8 = mix(position, transformed, k342); // BUG342'],
  ['vN8 = normal;', 'vN8 = normalize(mix(normal, vec3(0.0, 1.0, 0.0), k342)); // BUG342'], ['vS8 = aS;', 'vS8 = aS; vS8.w *= 1.0 - k342; // BUG342']];
export function patchGround230(mat) {
  if (!A230.on || !mat || mat.userData.a230) return false;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    const v0 = sh.vertexShader, B = A230.bowlC;
    const lay342 = B342.on && LAID342.every(([a]) => v0.split(a).length === 2);
    const v1 = v0.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 n30 = normalize(normal); float l30 = length(n30.xz);
  float z30 = max(step(0.002, aR9.x), smoothstep(0.95, 1.0, length((position.xz - vec2(${B[0].toFixed(1)}, ${B[1].toFixed(1)})) / vec2(${B[2].toFixed(1)}, ${B[3].toFixed(1)}))));
  if (l30 > 1e-3) transformed.xz -= n30.xz / l30 * ${(YUNO250.on && YUNO250.glb ? YUNO250.push : A230.push).toFixed(2)} * smoothstep(0.1, 0.55, 1.0 - n30.y) * z30 * mix(1.0, smoothstep(0.3, 1.8, aR9h), step(0.002, aR9.x)); } // AREA230 BUG339${lay342 ? LAY342 : ''}`); 
    if (/AREA230/.test(v1) && /attribute vec4 aR9/.test(v1)) { sh.vertexShader = lay342 ? LAID342.reduce((s, [a, b]) => s.replace(a, b), v1) : v1; stat.laid342 = lay342; }
    const f0 = sh.fragmentShader;
    const f = f0
      .replace('  float band = n228(vec2(wp.y * 1.15 + n1 * 1.4 + n3 * 2.0, 0.37));', '  float band = n228(vec2(wp.y * 0.42 + n1 * 2.6 + n3 * 3.4 + n228(wp.xz * 0.23 + 5.0) * 2.2, dot(wp.xz, vec2(0.07, -0.07)) + n1 * 1.5)); // AREA230')
      .replace('  float rkW = smoothstep(0.35, 0.7, rock + (n2 - 0.5) * 0.2);', '  float rkW = smoothstep(0.35, 0.7, rock + (n2 - 0.5) * 0.2);' + ROCK_GLSL)
      .replace('float lip = smoothstep(0.88, 0.98, bf) * hard * run;', 'float lip = smoothstep(0.88, 0.98, bf) * hard * run * 0.3;')
      .replace('float under = (1.0 - smoothstep(0.0, 0.14, bf)) * h228(vec2(bi - 1.0, 3.1)) * run;', 'float under = (1.0 - smoothstep(0.0, 0.14, bf)) * h228(vec2(bi - 1.0, 3.1)) * run * 0.3;')
      .replace('vec3 tone = mix(vec3(1.0, 0.97, 0.92), vec3(0.74, 0.72, 0.7), h228(vec2(bi, 1.7)));', 'vec3 tone = mix(vec3(1.0, 0.97, 0.92), vec3(0.84, 0.82, 0.8), h228(vec2(bi, floor(al * 0.45) + 1.7)));')
      .replace('tone *= mix(0.78, 1.0, hard);', 'tone *= mix(0.93, 1.0, hard);')
      .replace('(1.0 - 0.22 * lam)', '(1.0 - 0.05 * lam)');
    const ok = /AREA230 the wall's face/.test(f) && /\/\/ AREA230\n/.test(f) && /run \* 0\.3;/.test(f) && /0\.05 \* lam/.test(f);
    if (!ok) { sh.fragmentShader = f0; stat.groundPatch = false; return; }
    sh.fragmentShader = f; stat.groundPatch = true;
  };
  mat.customProgramCacheKey = () => 'area230-ground';
  mat.userData.a230 = true;
  mat.needsUpdate = true;
  return true;
}
export function ground230(mesh) {
  if (!A230.on || !mesh || !mesh.material) return false;
  stat.ground = patchGround230(mesh.material);
  return stat.ground;
}
function rockMat(m, v) {
  if (!m || !m.isMeshStandardMaterial) return m;
  const c = m.clone();
  c.name = (m.name || NAMES[v]) + ' (area230)';
  c.color.multiplyScalar(fin(TINT230[v], 1));
  c.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW30;')
      .replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 w30 = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  w30 = instanceMatrix * w30;
#endif
  vW30 = (modelMatrix * w30).xyz; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vW30;
float h30(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n30(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h30(i), h30(i + vec2(1.0, 0.0)), f.x), mix(h30(i + vec2(0.0, 1.0)), h30(i + 1.0), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ float m1 = n30(vW30.xz * 0.045 + vW30.y * 0.02) * 0.6 + n30(vW30.xz * 0.13 + 7.0) * 0.4;
  diffuseColor.rgb *= mix(vec3(0.86, 0.88, 0.92), vec3(1.1, 1.02, 0.9), smoothstep(0.3, 0.7, m1)) * (0.86 + 0.28 * n30(vec2(vW30.x + vW30.z, vW30.y * 0.25) * 0.31)); }`);
  };
  c.customProgramCacheKey = () => 'area230-rock';
  return c;
}
function depthMap(geo, mtx) {
  const NX = CAM174.dmN, NY = CAM174.dmM, pos = geo.attributes.position, idx = geo.index;
  const v = new THREE.Vector3(), P = new Float32Array(pos.count * 3);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mtx);
    P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z0 = Math.min(z0, v.z);
  }
  const cw = (x1 - x0) / NX, chh = (y1 - y0) / NY, dm = new Float32Array(NX * NY).fill(-1e9), tv = new Float32Array(9);
  const nT = Math.floor((idx ? idx.count : pos.count) / 3);
  for (let t = 0; t < nT; t++) {
    for (let j = 0; j < 3; j++) { const vi = idx ? idx.getX(t * 3 + j) : t * 3 + j; tv[j * 3] = P[vi * 3]; tv[j * 3 + 1] = P[vi * 3 + 1]; tv[j * 3 + 2] = P[vi * 3 + 2]; }
    const e = Math.max(Math.hypot(tv[3] - tv[0], tv[4] - tv[1]), Math.hypot(tv[6] - tv[0], tv[7] - tv[1]), Math.hypot(tv[6] - tv[3], tv[7] - tv[4]));
    const K = Math.max(1, Math.min(24, Math.ceil(e / (Math.min(cw, chh) / 3))));
    for (let a = 0; a <= K; a++) for (let b = 0; a + b <= K; b++) {
      const wa = a / K, wb = b / K, wc = 1 - wa - wb;
      const px = tv[0] * wa + tv[3] * wb + tv[6] * wc, py = tv[1] * wa + tv[4] * wb + tv[7] * wc, pz = tv[2] * wa + tv[5] * wb + tv[8] * wc;
      const ii = Math.min(NX - 1, Math.max(0, Math.floor((px - x0) / cw))), jj = Math.min(NY - 1, Math.max(0, Math.floor((py - y0) / chh)));
      if (pz > dm[jj * NX + ii]) dm[jj * NX + ii] = pz;
    }
  }
  const mid = [];
  for (let j = Math.floor(NY * 0.1); j < Math.ceil(NY * 0.9); j++) for (let i = Math.floor(NX * 0.15); i < Math.ceil(NX * 0.85); i++) { const q = dm[j * NX + i]; if (q > -1e8) mid.push(q); }
  mid.sort((p, q) => p - q);
  const front = Math.max(...dm.filter((q) => q > -1e8), 0), med = mid.length ? front - mid[mid.length >> 1] : A230.piece.med;
  return { D: { dm, G: [x0, x1, y0, y1, z0] }, bb: { hx: Math.max(Math.abs(x0), Math.abs(x1)), h: y1, front, depth: 0 - z0, w: x1 - x0, med } };
}
const CAM = { box: null, dms: null, merged: null };
function camMerge() {
  if (!CAM.box || !CAM174 || CAM174.box === CAM.merged) return;
  const base = CAM174.box && CAM174.box !== CAM.merged ? CAM174.box : new Float32Array(0);
  const dms = Array.isArray(CAM174.dms) ? CAM174.dms : [];
  const off = dms.length, S = CAM174.stride || 14, nb = CAM.box.length / 14;
  const out = new Float32Array(base.length + nb * S);
  out.set(base);
  for (let i = 0; i < nb; i++) {
    for (let k = 0; k < 13; k++) out[base.length + i * S + k] = CAM.box[i * 14 + k];
    if (S > 13) out[base.length + i * S + 13] = off + CAM.box[i * 14 + 13];
  }
  CAM174.dms = dms.concat(CAM.dms);
  if (!CAM174.dm) { CAM174.dm = CAM174.dms[0].dm; CAM174.dmG = CAM174.dms[0].G; }
  CAM174.box = out; CAM174.n = out.length / S; CAM.merged = out;
  stat.camMerged++;
}
export function tick230() {
  if (!A230.on || !CAM.box) return;
  if (CAM174.box !== CAM.merged) camMerge();
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ');
export function dress230(d) {
  if (!A230.on || !d || !d.src) return null;
  const t0 = performance.now();
  const { root, src, ground } = d;
  src.updateMatrixWorld(true);
  const V = [];
  for (let v = 0; v < NAMES.length; v++) {
    const near = src.getObjectByName(NAMES[v]), far = src.getObjectByName(NAMES[v] + 'Far');
    if (!near) { V.push(null); continue; }
    const parts = (node) => { const out = []; if (node) node.traverse((o) => { if (o.isMesh) out.push({ geo: o.geometry, mat: rockMat([o.material].flat()[0], v), local: o.matrixWorld.clone() }); }); return out; };
    const n = parts(near), f = parts(far);
    if (!n.length) { V.push(null); continue; }
    const dmp = depthMap(n[0].geo, n[0].local);
    V.push({ near: n, far: f.length ? f : n, ...dmp });
    stat.tris.push(Math.round((n[0].geo.index ? n[0].geo.index.count : n[0].geo.attributes.position.count) / 3));
  }
  if (!V.some(Boolean)) return null;
  const dims = { h: A230.piece.h, d: A230.piece.d, w: V.map((x) => (x ? x.bb.w : A230.piece.w)), med: V.map((x) => (x ? x.bb.med : A230.piece.med)) };
  stat.med = dims.med.map((m) => +m.toFixed(2)); stat.w = dims.w.map((w) => +w.toFixed(2));
  const R = ravinePieces230(ground, LOW, dims), B = rimPieces230(ground, LOW, dims);
  const vOf = (v) => (YUNO250.on && YUNO250.glb && v === 1 && V[0] ? 0 : V[v] ? v : V.findIndex(Boolean));
  const pieces = R.pieces.concat(B.pieces);
  const C242 = LOOK242.on && LOW ? ravinePieces230(ground, false, dims).cols.concat(rimPieces230(ground, false, dims).cols) : R.cols.concat(B.cols);
  LOOK242.n.wallCols = C242.length;
  stat.ravine = R.pieces.length; stat.rim = B.pieces.length;
  const cell = LOW ? A230.lod.cellLow : A230.lod.cell, nearD = LOW ? A230.lod.nearLow : A230.lod.near;
  const cells = new Map();
  const noRim = YUNO250.on && YUNO250.glb, drawn = noRim ? R.pieces : pieces;
  const noRav = noRim && ravineOn251(), drawn251 = noRav ? drawn.filter(ravineDrawn251) : drawn;
  if (noRav) { const kOf = (p) => Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell) + ',' + vOf(p.v); GORGE251.n.ravine.hidden = drawn.length - drawn251.length; GORGE251.n.drawsRemoved += new Set(drawn.map(kOf)).size - new Set(drawn251.map(kOf)).size; }
  if (noRim) { const kOf = (p) => Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell) + ',' + vOf(p.v), all = new Set(pieces.map(kOf)), kept = new Set(drawn.map(kOf)); YUNO250.n.rimHidden = B.pieces.length; YUNO250.n.drawsRemoved = all.size - kept.size; }
  for (const p of drawn251) { const k = Math.floor(p.x / cell) + ',' + Math.floor(p.z / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
  const mtx = (p, out) => {
    E3.set(-p.lean, p.yaw, p.roll, 'YXZ'); Q4.setFromEuler(E3);
    return out.compose(P3.set(p.x, p.y, p.z), Q4, S3.set(p.sx, p.sy, p.sz));
  };
  const camBox = [];
  for (const L of cells.values()) {
    let cx = 0, cy = 0, cz = 0;
    for (const p of L) { cx += p.x; cy += p.y; cz += p.z; }
    cx /= L.length; cy /= L.length; cz /= L.length;
    const lod = new THREE.LOD(); lod.name = 'Area230 Rock'; lod.position.set(cx, cy, cz);
    const level = (key) => {
      const g = new THREE.Group();
      for (let v = 0; v < V.length; v++) {
        const list = L.filter((p) => vOf(p.v) === v);
        if (!list.length || !V[v]) continue;
        for (const m of V[v][key]) {
          const im = new THREE.InstancedMesh(m.geo, m.mat, list.length);
          im.name = 'Area230 ' + NAMES[v] + (key === 'far' ? 'Far' : ''); im.castShadow = false; im.receiveShadow = true;
          list.forEach((p, i) => { mtx(p, M4); M4.elements[12] -= cx; M4.elements[13] -= cy; M4.elements[14] -= cz; im.setMatrixAt(i, M4.multiply(m.local)); });
          im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
          g.add(im); stat.meshes++;
        }
      }
      return g;
    };
    lod.addLevel(level('near'), 0);
    lod.addLevel(level('far'), nearD);
    root.add(lod); stat.chunks++;
  }
  for (const p of pieces) {
    const v = vOf(p.v), b = V[v].bb;
    const cY = Math.cos(p.yaw), sY = Math.sin(p.yaw), cL = Math.cos(p.lean), sL = Math.sin(p.lean);
    const D = b.depth * p.sz, hx = b.hx * p.sx, Hh = b.h * p.sy, zf = b.front * p.sz;
    const fx = p.x + zf * cL * sY, fz = p.z + zf * cL * cY;
    const box = [p.x, p.y, p.z, cY, sY, cL, sL, p.sx, p.sy, p.sz, fx - sY * D * 0.5, fz - cY * D * 0.5, Math.hypot(hx, D * 0.5) + Hh * sL, v];
    if (box.every(Number.isFinite) && hx > 0 && Hh > 0 && D > 0) camBox.push(...box);
  }
  CAM.box = new Float32Array(camBox); CAM.dms = V.map((x) => (x ? x.D : V.find(Boolean).D));
  stat.cam = camBox.length / 14;
  camMerge();
  const cols = d.colliders || [];
  for (const c of C242) {
    const ex = c[2] - c[0], ez = c[3] - c[1], l2 = ex * ex + ez * ez;
    if (!(l2 > 1e-6) || !Number.isFinite(c[0] + c[1] + c[2] + c[3] + c[4])) continue;
    cols.push({ x: (c[0] + c[2]) / 2, z: (c[1] + c[3]) / 2, r: c[4], rock: true, wall230: true, line: { ax: c[0], az: c[1], ex, ez, il2: 1 / l2 } });
    stat.cols++;
  }
  stat.pieces = pieces.length;
  stat.glb = true;
  stat.ms = Math.round(performance.now() - t0);
  return { stat, pieces, cols: C242 };
}
export function info230() { return { ...stat, camN: CAM174 ? CAM174.n : 0 }; }
if (typeof window !== 'undefined' && A230.on) window.__area230 = { info: info230, A230, TINT230 };
