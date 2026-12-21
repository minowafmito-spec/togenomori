import * as THREE from 'three';
import { heightAt } from './world.js';
import { SOURCE } from './craft.js';
import { AREA227, AREA227_NPC, AREA227_SOURCE, AREA227_BLADE, YUMORI227, HINT227, GAMA227, RAVINE_LEN227, area227State, area227Surface, area227ReachAt, area227ReachNear, poolAt227, bowlQ227, ravineAt227, polyDist227 } from './area227-data.js';
import { createGama227, loadGlb227 } from './area227-gama.js';
import { createWild227 } from './area227-wild.js';
import { A228, groundMaterial228, waterMaterial228, steamMaterial228, hazeSeeds228, dress228, tick228 } from './area228.js';
import { A229, ground229, hooks229, dress229, offViper229, tick229 } from './area229.js';
import { A230, ground230, dress230, tick230 } from './area230.js';
import { QUALITY } from './quality.js';
import { cull253 } from './perf253-view.js';
import { YUNO250 } from './yuno250.js';
import { load250, dress250, ground250 } from './yuno250-view.js';
import { dressRavine251 } from './gorge251-view.js';
export { AREA227 };
if (AREA227.on) Object.assign(SOURCE, AREA227_SOURCE);
const NPC_HOLD = new THREE.Group(); NPC_HOLD.name = 'Area227 Yumori';
const NPC_GROUP = new THREE.Group(); NPC_GROUP.name = 'Area227 People';
if (AREA227.on) {
  AREA227_NPC.make = () => { NPC_HOLD.userData.real = true; return NPC_HOLD; };
  AREA227_NPC.group = () => NPC_GROUP;
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const GLSL_N = `
float h227(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n227(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h227(i), h227(i + vec2(1.0, 0.0)), u.x), mix(h227(i + vec2(0.0, 1.0)), h227(i + vec2(1.0, 1.0)), u.x), u.y); }`;
function groundMaterial(assets, rockMap) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  mat.name = 'Area227 Ground';
  const u = { uA227F: { value: assets.floor }, uA227E: { value: assets.earth || assets.floor }, uA227R: { value: rockMap || assets.floor } };
  for (const t of [assets.floor, assets.earth, rockMap]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aS;\nvarying vec4 vS227;\nvarying vec3 vW227;\nvarying vec3 vN227;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS227 = aS;\nvW227 = position;\nvN227 = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uA227F; uniform sampler2D uA227E; uniform sampler2D uA227R;
varying vec4 vS227; varying vec3 vW227; varying vec3 vN227;
float r227 = 0.95;${GLSL_N}`)
      .replace('#include <map_fragment>', `
{
  vec3 wp = vW227; vec3 an = abs(normalize(vN227));
  float sul = clamp(vS227.x, 0.0, 1.0), wet = clamp(vS227.y, 0.0, 1.0), path = clamp(vS227.z, 0.0, 1.0), rock = clamp(vS227.w, 0.0, 1.0);
  rock = max(rock, 1.0 - smoothstep(0.55, 0.8, an.y));
  float n1 = n227(wp.xz * 0.35), n2 = n227(wp.xz * 1.7 + 7.0), n3 = n227(wp.xz * 0.09 + 3.0), n4 = n227(wp.xz * 4.3 + 1.0);
  vec3 soil = texture2D(uA227F, wp.xz * 0.19).rgb * 0.6 + texture2D(uA227F, wp.zx * 0.047 + 0.3).rgb * 0.4;
  soil *= vec3(0.6, 0.58, 0.42) * (0.78 + 0.44 * n1);
  // olive sedge on the hummocks, dead straw between
  soil = mix(soil, soil * vec3(0.8, 0.98, 0.52) + vec3(0.0, 0.012, 0.0), smoothstep(0.45, 0.72, n3) * 0.65 * (1.0 - wet));
  soil = mix(soil, soil * vec3(1.18, 1.05, 0.74), smoothstep(0.6, 0.85, n2) * 0.35 * (1.0 - wet));
  // wet: dark mud, near black at the water's edge
  soil = mix(soil, soil * vec3(0.4, 0.38, 0.35), wet * (0.7 + 0.25 * n4));
  // the path: packed earth, a darker damp line down it
  vec3 earth = texture2D(uA227E, wp.xz * 0.31).rgb * vec3(0.7, 0.64, 0.54);
  soil = mix(soil, earth, smoothstep(0.2, 0.7, path + (n2 - 0.5) * 0.3));
  // sulphur: pale yellow crust, white sinter, rust stains, the grain of the photo through it
  float sk = smoothstep(0.15, 0.65, sul + (n2 - 0.5) * 0.35);
  // grey-white sinter, sulphur yellow in patches (strongest right at the source), a few rust streaks
  // (albedo kept near the marsh's own ~0.2: under this sun a brighter crust read as snow / a sand beach)
  vec3 crust = mix(vec3(0.23, 0.22, 0.19), vec3(0.33, 0.27, 0.08), smoothstep(0.55, 0.85, n1 + sul * 0.25));
  crust = mix(crust, vec3(0.22, 0.12, 0.06), smoothstep(0.74, 0.92, n4) * 0.45);
  crust *= 0.5 + 0.5 * texture2D(uA227F, wp.xz * 0.5).r;
  soil = mix(soil, crust, sk);
  // rock: the outcrops' own photo, projected three ways
  vec3 bw = pow(an, vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec3 rk = texture2D(uA227R, wp.zy * 0.17).rgb * bw.x + texture2D(uA227R, wp.xz * 0.17).rgb * bw.y + texture2D(uA227R, wp.xy * 0.17).rgb * bw.z;
  rk = mix(vec3(dot(rk, vec3(0.333))), rk, 0.6) * vec3(0.86, 0.82, 0.76) * (0.78 + 0.36 * n1);
  float rkW = smoothstep(0.35, 0.7, rock + (n2 - 0.5) * 0.2);
  soil = mix(soil, rk, rkW);
  diffuseColor.rgb *= soil;
  r227 = mix(0.95, 0.38, wet * (1.0 - sk) * (1.0 - rkW));
  r227 = mix(r227, 0.78, sk);
  r227 = mix(r227, 0.86, rkW);
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = r227;');
  };
  mat.customProgramCacheKey = () => 'area227-ground';
  return mat;
}
function waterMaterial(timeU) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.8, depthWrite: false });
  mat.name = 'Area227 Water';
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT227 = timeU;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWw227;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw227 = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uT227;\nvarying vec3 vWw227;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec2 q = vWw227.xz; float t = uT227;
  vec2 g = vec2(sin(q.x * 2.3 + t * 1.1 + sin(q.y * 1.7) * 0.8), cos(q.y * 2.1 - t * 0.9 + sin(q.x * 1.3) * 0.7)) * 0.05
         + vec2(sin((q.x + q.y) * 5.0 + t * 2.3), cos((q.x - q.y) * 4.6 - t * 2.0)) * 0.022;
  normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz);
}`);
  };
  mat.customProgramCacheKey = () => 'area227-water';
  return mat;
}
function steamMaterial() {
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uPx: { value: 600 }, uCol: { value: new THREE.Color(0.86, 0.87, 0.86) }, uOp: { value: 0.15 }, uWind: { value: new THREE.Vector2(0.25, 0.1) } }]),
    vertexShader: `
uniform float uT; uniform float uPx; uniform vec2 uWind;
attribute vec4 aQ;
varying float vA;
#include <common>
#include <fog_pars_vertex>
void main() {
  float t = fract(aQ.x + uT * aQ.y);
  vec3 p = position;
  p.y += t * aQ.z;
  p.x += (sin(t * 3.0 + aQ.x * 17.0) * 0.35 + uWind.x * t * 2.5) * t;
  p.z += (cos(t * 2.6 + aQ.x * 11.0) * 0.35 + uWind.y * t * 2.5) * t;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = clamp(aQ.w * (0.6 + 1.9 * t) * uPx / max(0.5, -mvPosition.z), 1.0, 380.0);
  vA = smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(0.5, 1.0, t));
  #include <fog_vertex>
}`,
    fragmentShader: `
uniform vec3 uCol; uniform float uOp;
varying float vA;
#include <common>
#include <fog_pars_fragment>
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r = dot(c, c);
  if (r > 1.0) discard;
  float a = 1.0 - r; a *= a;
  gl_FragColor = vec4(uCol, a * vA * uOp);
  #include <fog_fragment>
}`,
    transparent: true, depthWrite: false, fog: true,
  });
  mat.name = 'Area227 Steam';
  return mat;
}
function slimeTex() {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256;
  const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.75, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  g.globalCompositeOperation = 'destination-out';
  const r = rng(2277);
  for (let i = 0; i < 50; i++) { const x = r() * 64, y = r() * 256, rr = 3 + r() * 10; const q = g.createRadialGradient(x, y, 0, x, y, rr); q.addColorStop(0, 'rgba(0,0,0,0.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping;
  return t;
}
export async function createArea227(d) {
  if (!AREA227.on) return null;
  const t0 = performance.now();
  const { scene, assets, camera, sfx, G } = d;
  scene.add(NPC_GROUP);
  const gl = await loadGlb227('assets/models/area227.glb');
  const src = gl ? gl.scene : null;
  if (src) src.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; for (const m of [o.material].flat()) for (const k of ['map', 'normalMap']) if (m && m[k]) m[k].anisotropy = 8; } });
  const gl8 = A228.on ? await loadGlb227('assets/models/area228.glb') : null;
  if (gl8) gl8.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; for (const m of [o.material].flat()) for (const k of ['map', 'normalMap']) if (m && m[k]) m[k].anisotropy = 8; } });
  const gl30 = A230.on ? await loadGlb227('assets/models/area230.glb') : null;
  if (gl30) gl30.scene.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) for (const k of ['map', 'normalMap']) if (m && m[k]) m[k].anisotropy = 8; });
  const gl50 = YUNO250.on && gl30 ? await load250(QUALITY.level === 'low') : null;
  const ground = (x, z) => fin(heightAt(x, z), AREA227.bowl.floor);
  ground(0, 350);
  const root = new THREE.Group(); root.name = 'Area227';
  scene.add(root);
  const stat = { verts: 0, trees: 0, rocks: 0, reeds: 0, tufts: 0, sulphur: 0, cols: 0, steam: 0, props: 0 };
  const colliders = d.colliders || [];
  const addCol = (x, z, r, extra) => { if (!Number.isFinite(x + z + r)) return; const c = { x, z, r, ...(extra || {}) }; colliders.push(c); stat.cols++; return c; };
  const B = AREA227.bowl, RV = AREA227.ravine;
  const srcPart = (name) => {
    const s = src && src.getObjectByName(name);
    if (!s) return null;
    const c = s.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
    return c;
  };
  const propPart = (file, name) => { const s = assets[file] && assets[file].getObjectByName(name); return s || null; };
  {
    const G0 = AREA227.grid, cols = [];
    for (let i = 0, nx = Math.round((G0.x1 - G0.x0) / G0.step) + 1; i < nx; i++) { const x = G0.x0 + i * G0.step; if ((x >= (A229.on ? -34 : -24) && x <= (A229.on ? 50 : 42)) || i % 4 === 0 || i === nx - 1) cols.push(x); }
    const rows = [];
    for (let z = G0.z0; z <= 434 + 1e-6; z += 0.5) rows.push(z);
    for (let z = 436; z <= G0.z1 + 1e-6; z += 2) rows.push(z);
    const nc = cols.length, nr = rows.length, n = nc * nr;
    const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), aS = new Float32Array(n * 4), sq = { sul: 0, wet: 0, path: 0, rock: 0, stain: 0, mat: 0 };
    const aS2 = A228.on ? new Float32Array(n * 2) : null;
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
      const o = r * nc + c, x = cols[c], z = rows[r], h = ground(x, z);
      pos[o * 3] = x; pos[o * 3 + 1] = h; pos[o * 3 + 2] = z;
      const e = 0.5, nx = -(ground(x + e, z) - ground(x - e, z)) / (2 * e), nz = -(ground(x, z + e) - ground(x, z - e)) / (2 * e), nl = Math.hypot(nx, 1, nz);
      nrm[o * 3] = nx / nl; nrm[o * 3 + 1] = 1 / nl; nrm[o * 3 + 2] = nz / nl;
      area227Surface(x, z, sq);
      aS[o * 4] = sq.sul; aS[o * 4 + 1] = sq.wet; aS[o * 4 + 2] = sq.path; aS[o * 4 + 3] = sq.rock;
      if (aS2) { aS2[o * 2] = fin(sq.stain); aS2[o * 2 + 1] = fin(sq.mat); }
    }
    const idx = new Uint32Array((nr - 1) * (nc - 1) * 6);
    let q = 0;
    for (let r = 0; r < nr - 1; r++) for (let c = 0; c < nc - 1; c++) {
      const a = r * nc + c, b = a + 1, dd = a + nc, e = dd + 1;
      idx[q++] = a; idx[q++] = dd; idx[q++] = b; idx[q++] = b; idx[q++] = dd; idx[q++] = e;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    geo.setAttribute('aS', new THREE.BufferAttribute(aS, 4));
    if (aS2) geo.setAttribute('aS2', new THREE.BufferAttribute(aS2, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const op = propPart('props', 'Outcrop'), rockMap = op && op.material ? op.material.map : null;
    const m = new THREE.Mesh(geo, A228.on ? groundMaterial228(assets, rockMap) : groundMaterial(assets, rockMap));
    m.name = 'Area227 Ground'; m.receiveShadow = true; m.castShadow = true;
    if (A229.on) { try { ground229(m); } catch (e) { console.warn('[area229] the ground not patched: ' + (e && e.message)); } }
    if (A230.on && gl30) { try { ground230(m); } catch (e) { console.warn('[area230] the ground not patched: ' + (e && e.message)); } }
    if (YUNO250.on && A228.on) { try { ground250(m); } catch (e) { console.warn('[yuno250] the ground not patched: ' + (e && e.message)); } }
    root.add(m);
    stat.verts = n;
  }
  const timeU = { value: 0 };
  const waterY = B.floor + AREA227.water;
  {
    const wMat = waterMaterial(timeU);
    const TINT = { duck: [[0.012, 0.02, 0.016], [0.03, 0.04, 0.03]], vent: [[0.03, 0.07, 0.07], [0.07, 0.11, 0.1]], east: [[0.03, 0.07, 0.07], [0.07, 0.11, 0.1]], west: [[0.04, 0.07, 0.06], [0.08, 0.11, 0.09]], lair: [[0.014, 0.024, 0.02], [0.05, 0.06, 0.045]] };
    for (const p of AREA227.pools) {
      const seg = 48, rings = 4, ps = [], cs = [], ix = [];
      const [deep, shal] = TINT[p.id] || TINT.vent;
      ps.push(p.x, waterY, p.z); cs.push(...deep);
      for (let k = 1; k <= rings; k++) for (let i = 0; i < seg; i++) {
        const a = i / seg * Math.PI * 2, rr = p.r * 1.06 * k / rings, u = k / rings;
        ps.push(p.x + Math.cos(a) * rr, waterY, p.z + Math.sin(a) * rr);
        cs.push(deep[0] + (shal[0] - deep[0]) * u, deep[1] + (shal[1] - deep[1]) * u, deep[2] + (shal[2] - deep[2]) * u);
      }
      for (let i = 0; i < seg; i++) ix.push(0, 1 + (i + 1) % seg, 1 + i);
      for (let k = 1; k < rings; k++) for (let i = 0; i < seg; i++) {
        const a = 1 + (k - 1) * seg + i, b = 1 + (k - 1) * seg + (i + 1) % seg, c = a + seg, e = b + seg;
        ix.push(a, b, c, b, e, c);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
      const nn = new Float32Array(ps.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
      g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
      g.setIndex(ix);
      g.computeBoundingSphere();
      const w = new THREE.Mesh(g, A228.on ? waterMaterial228(timeU, p) : wMat); w.name = 'Area227 Pool ' + p.id;
      if (A229.on) { w.receiveShadow = true; w.renderOrder = 2; }
      root.add(w);
    }
  }
  const steamMat = A228.on ? steamMaterial228() : steamMaterial();
  {
    const r = rng(22701), P = [], Q = [];
    const seed = (x, z, y, rate, hgt, size) => { P.push(x, y, z); Q.push(r(), rate, hgt, size); };
    for (const p of AREA227.pools) {
      const n = Math.round(14 * p.r * p.warm * (p.warm < 0.5 ? 0.25 : 1));
      for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * p.r * 0.9; seed(p.x + Math.cos(a) * rr, p.z + Math.sin(a) * rr, waterY + 0.05, 0.1 + r() * 0.08, 2.2 + r() * 2.6 * p.warm, 1.1 + r() * 1.2); }
    }
    if (A228.on) hazeSeeds228(AREA227.pools, waterY, seed, r);
    for (const v of AREA227.vents) for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, rr = r() * 0.6; seed(v[0] + Math.cos(a) * rr, v[1] + Math.sin(a) * rr, ground(v[0], v[1]) + 0.5, 0.16 + r() * 0.1, 3.5 + r() * 3, 0.7 + r() * 0.9); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(B.c[0], B.floor + 3, B.c[1]), 60);
    const pts = new THREE.Points(g, steamMat); pts.name = 'Area227 Steam'; pts.renderOrder = 4; pts.frustumCulled = true;
    root.add(pts);
    stat.steam = P.length / 3;
  }
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(), CH = new THREE.Matrix4();
  function instanced(node, list, name, shadow = true) {
    if (!node || !list.length) return 0;
    node.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert();
    const meshes = [];
    node.traverse((o) => { if (o.isMesh) meshes.push(o); });
    for (const o of meshes) {
      const im = new THREE.InstancedMesh(o.geometry, o.material, list.length);
      im.name = name; im.castShadow = shadow; im.receiveShadow = true;
      CH.copy(inv).multiply(o.matrixWorld);
      list.forEach((p, i) => {
        E3.set(p[5] || 0, p[3], (p[6] || 0)); Q4.setFromEuler(E3);
        M4.compose(P3.set(p[0], p[1], p[2]), Q4, S3.set(p[4], p[4] * (p[7] || 1), p[4]));
        im.setMatrixAt(i, M4.multiply(CH));
      });
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      root.add(im);
      cull253(im, { cast: shadow, kind: 'area227' });
    }
    return list.length;
  }
  const rnd = rng(22702);
  const onPath = (x, z, pad) => polyDist227(AREA227.path, x, z) < pad;
  const inRavine = (x, z, pad) => ravineAt227(x, z).d < RV.hw + pad;
  const nearProp = [];
  const freeOf = (x, z, r) => { for (const q of nearProp) if (Math.hypot(q[0] - x, q[1] - z) < q[2] + r) return false; return true; };
  const keep = (x, z, r) => nearProp.push([x, z, r]);
  const H = AREA227.hut, SH = AREA227.shrine;
  keep(H.at[0], H.at[1], 3.4); keep(SH.at[0], SH.at[1], 1.6); keep(-5.6, 350.2, 2.2); keep(-6.4, 356.6, 2.6); keep(-6.6, 348.4, 1.4);
  keep(AREA227.lair.c[0], AREA227.lair.c[1], AREA227.lair.r - 2);
  {
    const hut = srcPart('Hut227');
    if (hut) {
      hut.position.set(H.at[0], ground(H.at[0], H.at[1]) - 0.12, H.at[1]); hut.rotation.y = H.yaw;
      root.add(hut); stat.props++;
      const ca = Math.cos(H.yaw), sa = Math.sin(H.yaw), lx = -0.3, lz = -0.07;
      const cx = H.at[0] + lx * ca + lz * sa, cz = H.at[1] - lx * sa + lz * ca;
      for (const s of [-1, 1]) addCol(cx + s * 1.0 * ca, cz - s * 1.0 * sa, 1.35);
    }
    const sh = srcPart('Shrine227');
    if (sh) {
      sh.position.set(SH.at[0], ground(SH.at[0], SH.at[1]) - 0.04, SH.at[1]); sh.rotation.y = Math.atan2(SH.face[0] - SH.at[0], SH.face[1] - SH.at[1]);
      root.add(sh); stat.props++; addCol(SH.at[0], SH.at[1], 0.55);
    }
  }
  { const y = srcPart('Yumori227'); if (y) { NPC_HOLD.add(y); stat.props++; } }
  {
    const L = [];
    for (const v of AREA227.vents) { const s = 0.95 + rnd() * 0.45; L.push([v[0], ground(v[0], v[1]) - 0.15, v[1], rnd() * 6.28, s]); addCol(v[0], v[1], 0.85 * s); keep(v[0], v[1], 1.6 * s); }
    for (const p of AREA227.pools) {
      if (p.warm < 0.5) continue;
      const n = p.id === 'lair' ? 4 : 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.28 + rnd() * 1.2 + (p.id === 'lair' ? 0.9 : 0), x = p.x + Math.cos(a) * p.r * 1.12, z = p.z + Math.sin(a) * p.r * 1.12;
        if (onPath(x, z, 1.8) || !freeOf(x, z, 0.8)) continue;
        const s = 0.5 + rnd() * 0.35;
        L.push([x, ground(x, z) - 0.12, z, rnd() * 6.28, s]); addCol(x, z, 0.8 * s); keep(x, z, 1.2 * s);
      }
    }
    const sp = srcPart('Sulphur227');
    if (sp) sp.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m && m.color && !m.userData.tone227) { m.color.multiplyScalar(0.62); m.roughness = Math.max(m.roughness ?? 1, 0.85); m.userData.tone227 = true; } });
    stat.sulphur = instanced(sp, L, 'Area227 Sulphur');
  }
  {
    const L = [];
    const place = (x, z, s) => { if (onPath(x, z, 1.4) || !freeOf(x, z, 0.5) || inRavine(x, z, 2)) return; L.push([x, ground(x, z) - 0.05, z, rnd() * 6.28, s]); };
    for (const p of AREA227.pools) {
      const n = p.id === 'duck' ? 12 : p.id === 'lair' ? 5 : 3;
      for (let i = 0; i < n; i++) { const a = rnd() * 6.28, rr = p.r * (p.id === 'duck' ? 0.92 + rnd() * 0.3 : 1.3 + rnd() * 0.4); place(p.x + Math.cos(a) * rr, p.z + Math.sin(a) * rr, 0.7 + rnd() * 0.5); }
    }
    const sq = { sul: 0, wet: 0, path: 0, rock: 0 };
    for (let k = 0; k < 160 && L.length < 34; k++) {
      const a = rnd() * 6.28, rr = Math.sqrt(rnd()) * 0.9, x = B.c[0] + Math.cos(a) * B.rx * rr, z = B.c[1] + Math.sin(a) * B.rz * rr;
      area227Surface(x, z, sq);
      if (sq.wet > 0.55 && sq.sul < 0.2 && !poolAt227(x, z)) place(x, z, 0.6 + rnd() * 0.5);
    }
    stat.reeds = instanced(srcPart('Reeds227'), A229.on ? L.filter((p) => offViper229(p[0], p[2])) : L, 'Area227 Reeds');
  }
  {
    const L = [], Lb = [];
    for (let s = 3; s < RAVINE_LEN227 - 1; s += 6.5) {
      const P = RV.pts;
      let acc = 0, px = P[0][0], pz = P[0][1], tx = 0, tz = 1;
      for (let i = 0; i < P.length - 1; i++) {
        const ex = P[i + 1][0] - P[i][0], ez = P[i + 1][1] - P[i][1], l = Math.hypot(ex, ez);
        if (acc + l >= s || i === P.length - 2) { const u = clamp((s - acc) / l, 0, 1); px = P[i][0] + ex * u; pz = P[i][1] + ez * u; tx = ex / l; tz = ez / l; break; }
        acc += l;
      }
      for (const side of [-1, 1]) {
        if (rnd() < 0.3) continue;
        const off = RV.hw - 0.55 - rnd() * 0.5, x = px - tz * side * off, z = pz + tx * side * off;
        if (z > 432 || z < AREA227.seam + 1 || bowlQ227(x, z) < 1.02) continue;
        const big = rnd() < 0.2, sc = big ? 0.32 + rnd() * 0.08 : 0.45 + rnd() * 0.35;
        (big ? L : Lb).push([x, ground(x, z) - (big ? 0.55 : 0.18), z, Math.atan2(tx, tz) + (rnd() - 0.5) * 0.6, sc, (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.2, 1]);
        addCol(x, z, big ? 1.0 : 0.6 * sc, { rock: true });
      }
    }
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.28 + rnd() * 0.2, q = 0.93 + rnd() * 0.04, x = B.c[0] + Math.cos(a) * B.rx * q, z = B.c[1] + Math.sin(a) * B.rz * q;
      if (inRavine(x, z, 4) || onPath(x, z, 3) || !freeOf(x, z, 1.4) || poolAt227(x, z) || z > 432) continue;
      const sc = 0.8 + rnd() * 0.8;
      Lb.push([x, ground(x, z) - 0.3, z, rnd() * 6.28, sc, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, 1]); keep(x, z, 1.2 * sc);
      addCol(x, z, 0.85 * sc, { rock: true });
    }
    for (const [x, z] of [[-14, 380], [20, 376], [26, 397], [-4, 372], [15, 343]]) { const sc = 0.8 + rnd() * 0.5; Lb.push([x, ground(x, z) - 0.2, z, rnd() * 6.28, sc, 0, 0, 1]); addCol(x, z, 0.85 * sc, { rock: true }); }
    stat.rocks = instanced(propPart('props', 'OutcropFar'), L, 'Area227 Outcrop') + instanced(propPart('props', 'BoulderGraniteFar'), Lb, 'Area227 Boulder');
  }
  {
    const far = [], farB = [], nearT = [], snags = [];
    for (let z = 300; z < 438; z += 6.5) for (let x = -64; x < 50; x += 6.5) {
      const jx = x + (rnd() - 0.5) * 5, jz = z + (rnd() - 0.5) * 5;
      const q = bowlQ227(jx, jz);
      if (q < 1.16 || inRavine(jx, jz, 4.5) || jz > 438 || (jz < 304 && jx > -36 && jx < 12)) continue;
      const h = ground(jx, jz), sl = Math.hypot(ground(jx + 1, jz) - ground(jx - 1, jz), ground(jx, jz + 1) - ground(jx, jz - 1)) / 2;
      if (sl > 0.75 || rnd() < 0.35) continue;
      const pine = rnd() < 0.72;
      (pine ? far : farB).push([jx, h - 0.25, jz, rnd() * 6.28, pine ? 0.9 + rnd() * 0.55 : 1.1 + rnd() * 0.5]);
    }
    for (let k = 0; k < 60 && nearT.length < 9; k++) {
      const a = rnd() * 6.28, q = 0.86 + rnd() * 0.1, x = B.c[0] + Math.cos(a) * B.rx * q, z = B.c[1] + Math.sin(a) * B.rz * q;
      if (onPath(x, z, 3) || inRavine(x, z, 4) || !freeOf(x, z, 2) || poolAt227(x, z) || Math.hypot(x - AREA227.lair.c[0], z - AREA227.lair.c[1]) < AREA227.lair.r + 3) continue;
      nearT.push([x, ground(x, z) - 0.1, z, rnd() * 6.28, 0.85 + rnd() * 0.3]); addCol(x, z, 0.42); keep(x, z, 2);
    }
    for (const v of [[13, 362], [20, 388], [31, 362], [-19, 378]]) { const a = rnd() * 6.28, x = v[0] + Math.cos(a) * 2.6, z = v[1] + Math.sin(a) * 2.6; if (!freeOf(x, z, 0.6) || onPath(x, z, 1.5)) continue; snags.push([x, ground(x, z) - 0.1, z, rnd() * 6.28, 0.7 + rnd() * 0.3, (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.25]); addCol(x, z, 0.4); }
    stat.trees = instanced(propPart('trees', 'PineFar'), far, 'Area227 Pines', false) + instanced(propPart('trees', 'BirchFar'), farB, 'Area227 Birches', false)
      + instanced(propPart('trees', 'Pine'), nearT, 'Area227 Pine') + instanced(propPart('props', 'DeadSnagFar'), snags, 'Area227 Snag');
  }
  let d228 = null;
  if (A228.on) {
    const h9 = A229.on ? hooks229({ renderer: d.renderer, assets, src228: gl8 ? gl8.scene : null }) : {};
    try { d228 = dress228({ root, assets, src228: gl8 ? gl8.scene : null, src227: src, ground, addCol, keep, freeOf, onPath, inRavine, poolAt: poolAt227, surface: area227Surface, bowlQ: bowlQ227, AREA227, timeU, tune: h9.tune, cardLevel: h9.cardLevel, logAway: h9.logAway }); }
    catch (e) { d228 = null; console.warn('[area228] the dressing not made: ' + (e && e.message)); }
  }
  let d229 = null;
  if (A229.on) {
    try { d229 = dress229({ root, assets, renderer: d.renderer, ground, addCol, keep, timeU }); }
    catch (e) { d229 = null; console.warn('[area229] the dressing not made: ' + (e && e.message)); }
  }
  let d230 = null;
  if (A230.on && gl30) {
    try { d230 = dress230({ root, src: gl30.scene, ground, colliders }); }
    catch (e) { d230 = null; console.warn('[area230] the rock not made: ' + (e && e.message)); }
  }
  let d250 = null;
  if (gl50 && d230) {
    const op50 = propPart('props', 'Outcrop');
    try { d250 = dress250({ root, src: gl50, ground, low: QUALITY.level === 'low', rock: op50 && op50.material ? op50.material.map : null }); }
    catch (e) { d250 = null; console.warn('[yuno250] the wall not made: ' + (e && e.message)); }
  }
  if (d250) {
    try { dressRavine251({ root, ground, low: QUALITY.level === 'low' }); }
    catch (e) { console.warn('[gorge251] the modules of the ravine not made: ' + (e && e.message)); }
  }
  {
    const pts = GAMA227.signs.slime, ps = [], uv = [], ix = [];
    let v = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const tx = q[0] - o[0], tz = q[1] - o[1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl, w = 0.55 + 0.15 * Math.sin(i * 1.7);
      for (const s of [-1, 1]) { const x = p[0] + nx * w * s, z = p[1] + nz * w * s; ps.push(x, ground(x, z) + 0.035, z); uv.push(s < 0 ? 0 : 1, v); }
      if (i < pts.length - 1) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); v += Math.hypot(q[0] - p[0], q[1] - p[1]) / 4; }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const sm = new THREE.MeshStandardMaterial({ map: slimeTex(), color: 0x5a5a44, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    sm.name = 'Area227 Slime';
    const m = new THREE.Mesh(g, sm); m.name = 'Area227 Slime'; m.receiveShadow = true; m.renderOrder = 1;
    root.add(m);
  }
  const campZ = d.LAYOUT.gateZ - 3;
  let wild = null, gama = null;
  try { wild = createWild227({ scene: root, src, hunter: d.hunter, sfx, particles: d.particles, addFloat: d.addFloat, makeLoot: d.makeLoot, resolveLootSpot: d.resolveLootSpot, saveGame: d.saveGame, log: d.log, G, levelOf: d.levelOf, map: d.map, onKill: d.onKill, campZ }); }
  catch (e) { wild = null; console.warn('[area227] the creatures not made: ' + (e && e.message)); }
  try { gama = await createGama227({ ...d, colliders }); }
  catch (e) { gama = null; console.warn('[area227] 大蝦蟇 not made: ' + (e && e.message)); }
  const st = { t: 0, slow: 0, blubT: 1, hissT: 2, entered: false, bannerAt: -99, visible: true, hinted: new Set() };
  const fogC = new THREE.Color(), white = new THREE.Color(0.9, 0.9, 0.88);
  const state = () => { const s = area227State(G.area227); return s; };
  function tick(dt) {
    if (!(dt > 0)) return;
    st.t += dt;
    timeU.value = st.t % 1000;
    steamMat.uniforms.uT.value = st.t % 1000;
    if (A228.on) tick228(steamMat, st.t);
    if (A229.on) tick229(st.t, steamMat.uniforms.uPx.value);
    if (d230) tick230();
    const H0 = d.hunter.pos, cz = camera.position.z;
    st.slow -= dt;
    if (st.slow <= 0) {
      st.slow = 0.5;
      const vis = cz > 150;
      if (vis !== st.visible) { st.visible = vis; root.visible = vis; NPC_GROUP.visible = vis; }
      const cv = d.renderer && d.renderer.domElement;
      const hgt = cv ? cv.height : innerHeight;
      steamMat.uniforms.uPx.value = hgt * 0.5 / Math.tan(THREE.MathUtils.degToRad(fin(camera.fov, 55) * 0.5));
      if (scene.fog && scene.fog.color) { fogC.copy(scene.fog.color); steamMat.uniforms.uCol.value.copy(fogC).lerp(white, 0.55); }
      const inBowl = bowlQ227(H0.x, H0.z) < 0.95 && H0.z > 338;
      if (inBowl && !st.entered && st.t - st.bannerAt > 90) { st.bannerAt = st.t; d.banner?.(AREA227.name, '湯気の立つ池と葦の谷あい。湯守の小屋がある', 2.6); d.log?.('area227 entered 湯の沢'); }
      st.entered = inBowl || (st.entered && H0.z > 320);
    }
    if (st.visible && H0.z > 330) {
      st.blubT -= dt;
      if (st.blubT <= 0) {
        st.blubT = 0.5 + Math.random() * 1.2;
        let bd = 18, bp = null;
        for (const p of AREA227.pools) { if (p.warm < 0.5) continue; const dd = Math.hypot(p.x - H0.x, p.z - H0.z) - p.r; if (dd < bd) { bd = dd; bp = p; } }
        if (bp) { const a = Math.random() * 6.28, rr = Math.random() * bp.r * 0.8; sfx.at(bp.x + Math.cos(a) * rr, bp.z + Math.sin(a) * rr).yuBlub227?.(0.9); }
      }
      st.hissT -= dt;
      if (st.hissT <= 0) {
        st.hissT = 2.5 + Math.random() * 2.5;
        for (const v of AREA227.vents) if (Math.hypot(v[0] - H0.x, v[1] - H0.z) < 14) { sfx.at(v[0], v[1]).yuHiss227?.(0.9); break; }
      }
    }
    wild?.update(dt);
  }
  const gamaKills = () => { const m = d.map ? d.map() : null; return (m && m.state && m.state.kills && m.state.kills.gama) || (gama ? gama.tally.kills.length : 0); };
  function talkHook(n, base) {
    if (!n) return base;
    if (n.id === AREA227_NPC.id) {
      const s = state(), done = gamaKills() > 0 || G.owned.includes(AREA227_BLADE);
      const lines = !s.met ? YUMORI227.first : done ? YUMORI227.after : YUMORI227.again;
      if (!s.met || (done && !s.told)) { s.met = 1; if (done) s.told = 1; G.area227 = s; d.saveGame?.('area227 yumori'); }
      d.log?.('area227 yumori talks (' + (lines === YUMORI227.first ? 'first' : done ? 'after' : 'again') + ')');
      return { ...(base || {}), lines };
    }
    const Hn = HINT227[n.id];
    if (!Hn || st.hinted.has(n.id) || state().met) return base;
    if (base && (base.finalFoot || base.onClose || base.card)) return base;
    st.hinted.add(n.id);
    d.log?.('area227 hint from ' + n.id);
    const rest = base && base.lines ? base.lines : (n.def && n.def.lines) || n.lines || [];
    return { ...(base || {}), lines: rest.concat(Hn) };
  }
  function chainHooks(b0) {
    if (!b0 || b0.__area227) return;
    b0.__area227 = true;
    if (gama) gama.chain(b0);
    const sw = b0.swing, up = b0.update;
    b0.swing = (charge, reach, opt) => sw(charge, reach, opt) || (wild ? wild.swing(charge, reach) : false);
    b0.update = (dt) => { up(dt); tick(dt); };
  }
  const api = {
    gama, wild, root, talkHook, chain: chainHooks, tick,
    near: (r) => !!(gama && gama.near(r)),
    lensOff: (p) => gama?.lensOff(p),
    lockPoint: (F) => (gama ? gama.lockPoint(F) : null),
    tellPoint: (out) => (gama ? gama.tellPoint(out) : out),
    get telling() { return gama ? gama.telling : ''; },
    get fighting() { return !!(gama && gama.fighting); },
    get x() { return gama ? gama.x : 0; }, get z() { return gama ? gama.z : 0; },
    info: () => ({ on: AREA227.on, stat, a228: d228 ? d228.stat : null, a229: d229 ? d229.stat : null, a230: d230 ? d230.stat : null, y250: d250 ? d250.mods.length : 0, ms: Math.round(ms), gama: gama ? gama.info() : null, wild: wild ? wild.info() : null, state: state(), entered: st.entered }),
  };
  const ms = performance.now() - t0;
  if (typeof window !== 'undefined') window.__area227 = api;
  if (typeof window !== 'undefined' && A228.on) window.__area228 = { info: () => ({ on: A228.on, glb: !!gl8, stat: d228 ? d228.stat : null }) };
  console.info(`[area227] 湯の沢 ready in ${ms.toFixed(0)} ms: ground ${stat.verts} verts, ${stat.trees} trees, ${stat.rocks} rocks, ${stat.reeds} reeds, ${stat.tufts} tussocks, ${stat.sulphur} vent rocks, ${stat.steam} steam puffs, ${stat.cols} colliders; 大蝦蟇 ${gama ? 'in' : 'out'}, creatures ${wild ? wild.list.length : 0}`);
  return api;
}
