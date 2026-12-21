import * as THREE from 'three';
import { cull253 } from './perf253-view.js';
import { A228, DRESS228, dressK228 } from './area228-data.js';
export { A228 };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const GLSL_N = `
float h228(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n228(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h228(i), h228(i + vec2(1.0, 0.0)), u.x), mix(h228(i + vec2(0.0, 1.0)), h228(i + vec2(1.0, 1.0)), u.x), u.y); }`;
export function groundMaterial228(assets, rockMap) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  mat.name = 'Area228 Ground';
  const u = { uA8F: { value: assets.floor }, uA8E: { value: assets.earth || assets.floor }, uA8R: { value: rockMap || assets.floor } };
  for (const t of [assets.floor, assets.earth, rockMap]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aS;\nattribute vec2 aS2;\nvarying vec4 vS8;\nvarying vec2 vT8;\nvarying vec3 vW8;\nvarying vec3 vN8;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvS8 = aS;\nvT8 = aS2;\nvW8 = position;\nvN8 = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uA8F; uniform sampler2D uA8E; uniform sampler2D uA8R;
varying vec4 vS8; varying vec2 vT8; varying vec3 vW8; varying vec3 vN8;
float r228 = 0.95;${GLSL_N}`)
      .replace('#include <map_fragment>', `
{
  vec3 wp = vW8; vec3 an = abs(normalize(vN8));
  float sul = clamp(vS8.x, 0.0, 1.0), wet = clamp(vS8.y, 0.0, 1.0), path = clamp(vS8.z, 0.0, 1.0), rock = clamp(vS8.w, 0.0, 1.0);
  float stain = clamp(vT8.x, 0.0, 1.0), mt = clamp(vT8.y, 0.0, 1.0);
  rock = max(rock, 1.0 - smoothstep(0.55, 0.8, an.y));
  float n1 = n228(wp.xz * 0.35), n2 = n228(wp.xz * 1.7 + 7.0), n3 = n228(wp.xz * 0.09 + 3.0), n4 = n228(wp.xz * 4.3 + 1.0), n5 = n228(wp.xz * 0.8 + 11.0);
  vec3 ph = texture2D(uA8F, wp.xz * 0.19).rgb;
  vec3 soil = ph * 0.6 + texture2D(uA8F, wp.zx * 0.047 + 0.3).rgb * 0.4;
  soil *= vec3(0.47, 0.44, 0.33) * (0.74 + 0.5 * n1);
  // moss and sedge-green on the hummocks, dead straw between, a few dark peat holes
  soil = mix(soil, soil * vec3(0.68, 0.86, 0.5), smoothstep(0.42, 0.72, n3 + (n5 - 0.5) * 0.3) * 0.7 * (1.0 - wet));
  soil = mix(soil, soil * vec3(1.22, 1.06, 0.74), smoothstep(0.6, 0.86, n2) * 0.32 * (1.0 - wet));
  // the wet: dark peaty mud, glossy, near black at the water
  vec3 mud = vec3(0.068, 0.056, 0.044) * (0.72 + 0.5 * n4) * (0.65 + 0.7 * ph.r);
  float wk = smoothstep(0.12, 0.72, wet + (n2 - 0.5) * 0.32 + (n5 - 0.5) * 0.2);
  soil = mix(soil, mud, wk);
  // the lukewarm pond's mats: olive-brown slime at its edge
  soil = mix(soil, vec3(0.085, 0.095, 0.035) * (0.75 + 0.5 * n4), smoothstep(0.1, 0.6, mt + (n2 - 0.5) * 0.25) * 0.85);
  // the terraces' risers: damp, darker, a pale sinter rim along the lip
  float riser = smoothstep(0.992, 0.94, an.y) * (1.0 - smoothstep(0.55, 0.8, rock));
  soil = mix(soil, soil * vec3(0.62, 0.6, 0.58), riser * 0.55);
  // the path: packed earth, damp down the middle
  vec3 earth = texture2D(uA8E, wp.xz * 0.31).rgb * vec3(0.66, 0.6, 0.5);
  soil = mix(soil, earth, smoothstep(0.2, 0.7, path + (n2 - 0.5) * 0.3));
  // sinter: grey-white, mottled and cracked, thin at its ragged edge (mud showing through), a little sulphur
  float sk = smoothstep(0.18, 0.62, sul + (n4 - 0.5) * 0.4 + (n2 - 0.5) * 0.25);
  vec3 crust = mix(vec3(0.095, 0.092, 0.082), vec3(0.165, 0.158, 0.14), n1);
  crust = mix(crust, vec3(0.2, 0.16, 0.05), smoothstep(0.74, 0.94, n4 + sul * 0.18) * 0.3);
  float ck = 1.0 - smoothstep(0.0, 0.06, abs(n228(wp.xz * 2.6 + 3.0) - 0.5)) * 0.4;
  crust *= ck * (0.58 + 0.52 * texture2D(uA8F, wp.xz * 0.5).r);
  crust = mix(crust, mud * 1.5, (1.0 - smoothstep(0.35, 0.85, sul)) * 0.7);
  sk *= 1.0 - smoothstep(0.3, 0.8, path) * 0.7;
  soil = mix(soil, crust, sk);
  // iron: rust-orange mats at the warm water's edge, ochre down the runoff, streaky with the grain
  float st = smoothstep(0.22, 0.72, stain + (n2 - 0.5) * 0.36 + (n4 - 0.5) * 0.2);
  vec3 rust = mix(vec3(0.17, 0.056, 0.016), vec3(0.2, 0.12, 0.035), smoothstep(0.3, 0.75, n4 * 0.6 + n5 * 0.4));
  rust *= (0.72 + 0.45 * n1) * (0.7 + 0.5 * texture2D(uA8F, wp.xz * 0.37).g);
  soil = mix(soil, rust, st * 0.85);
  // rock: the outcrops' own photo, projected three ways; banded strata (pale tuff, ochre beds) and seep streaks
  vec3 bw = pow(an, vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec3 rk = texture2D(uA8R, wp.zy * 0.17).rgb * bw.x + texture2D(uA8R, wp.xz * 0.17).rgb * bw.y + texture2D(uA8R, wp.xy * 0.17).rgb * bw.z;
  rk = mix(vec3(dot(rk, vec3(0.333))), rk, 0.6) * vec3(0.84, 0.8, 0.74) * (0.78 + 0.36 * n1);
  float band = n228(vec2(wp.y * 1.15 + n1 * 1.4 + n3 * 2.0, 0.37));
  rk *= mix(vec3(1.0), vec3(1.18, 1.0, 0.76), smoothstep(0.58, 0.82, band) * 0.7);
  rk *= mix(vec3(1.0), vec3(1.12, 1.1, 1.04), smoothstep(0.2, 0.05, band) * 0.6);
  float seep = smoothstep(0.62, 0.9, n228(vec2((wp.x + wp.z) * 0.9, wp.y * 0.12 + 5.0)));
  rk = mix(rk, rk * vec3(0.55, 0.42, 0.3), seep * 0.55);
  float rkW = smoothstep(0.35, 0.7, rock + (n2 - 0.5) * 0.2);
  soil = mix(soil, rk, rkW);
  diffuseColor.rgb *= soil;
  // (the mud matte: under a low sun ahead a glossy floor read as a white sheet; glints only in the puddles)
  float pud = smoothstep(0.6, 0.78, n2 * 0.7 + n5 * 0.3) * smoothstep(0.55, 0.9, wet);
  r228 = mix(0.95, mix(0.82, 0.38, pud), wk * (1.0 - sk) * (1.0 - rkW));
  r228 = mix(r228, 0.5, st * (1.0 - wet * 0.5) * 0.6);
  r228 = mix(r228, 0.8, sk);
  r228 = mix(r228, 0.86, rkW);
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = r228;');
  };
  mat.customProgramCacheKey = () => 'area228-ground';
  return mat;
}
const POOL228 = {
  duck: { deep: [0.022, 0.035, 0.026], shal: [0.06, 0.068, 0.042], op: [0.93, 0.72], warm: 0 },
  vent: { deep: [0.018, 0.075, 0.08], shal: [0.075, 0.115, 0.095], op: [0.94, 0.62], warm: 1 },
  east: { deep: [0.018, 0.07, 0.078], shal: [0.075, 0.11, 0.092], op: [0.94, 0.62], warm: 1 },
  west: { deep: [0.024, 0.078, 0.068], shal: [0.08, 0.115, 0.085], op: [0.94, 0.62], warm: 1 },
  lair: { deep: [0.02, 0.06, 0.055], shal: [0.075, 0.1, 0.07], op: [0.96, 0.7], warm: 0.7 },
};
export function waterMaterial228(timeU, p) {
  const L = POOL228[p.id] || POOL228.vent;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, metalness: 0, transparent: true, opacity: 1, depthWrite: false });
  mat.name = 'Area228 Water ' + p.id;
  const un = {
    uT8: timeU, uC8: { value: new THREE.Vector3(p.x, p.z, p.r * 1.06) }, uWarm8: { value: L.warm },
    uDeep8: { value: new THREE.Color().setRGB(...L.deep) }, uShal8: { value: new THREE.Color().setRGB(...L.shal) }, uOp8: { value: new THREE.Vector2(L.op[0], L.op[1]) },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, un);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWw8;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw8 = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uT8; uniform vec3 uC8; uniform float uWarm8; uniform vec3 uDeep8; uniform vec3 uShal8; uniform vec2 uOp8;
varying vec3 vWw8;
float bub8 = 0.0;${GLSL_N}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 q = vWw8.xz; float t = uT8;
  float rr = clamp(length(q - uC8.xy) / uC8.z, 0.0, 1.0);
  // depth: the deep middle to the pale milky shallows, a band of turquoise between
  float sh = smoothstep(0.25, 0.97, rr + (n228(q * 0.9 + t * 0.03) - 0.5) * 0.18);
  vec3 col = mix(uDeep8, uShal8, sh);
  col = mix(col, uDeep8 * 0.6 + uShal8 * 0.6, smoothstep(0.35, 0.6, rr) * (1.0 - smoothstep(0.6, 0.85, rr)) * 0.35 * uWarm8);
  // scum drifting near the edge
  float sc = smoothstep(0.62, 0.8, n228(q * 1.6 + vec2(t * 0.05, -t * 0.03))) * smoothstep(0.6, 0.95, rr);
  col = mix(col, vec3(0.2, 0.19, 0.14), sc * 0.55);
  diffuseColor.rgb = col;
  diffuseColor.a = mix(uOp8.x, uOp8.y, smoothstep(0.7, 1.0, rr)) * (1.0 - smoothstep(0.985, 1.0, rr));
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec2 q = vWw8.xz; float t = uT8;
  vec2 g = vec2(sin(q.x * 2.3 + t * 1.1 + sin(q.y * 1.7) * 0.8), cos(q.y * 2.1 - t * 0.9 + sin(q.x * 1.3) * 0.7)) * 0.035
         + vec2(sin((q.x + q.y) * 5.0 + t * 2.3), cos((q.x - q.y) * 4.6 - t * 2.0)) * 0.015;
  // the gas: in each 0.9 m cell now and then a ring spreading from a bubble (warm pools)
  if (uWarm8 > 0.0) {
    vec2 cell = floor(q / 0.9);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = cell + vec2(float(i), float(j));
      float hh = h228(c * 1.37 + 2.1);
      if (hh > 0.35 * uWarm8 + 0.1) continue;
      vec2 o = (c + vec2(h228(c + 5.3), h228(c + 9.1))) * 0.9;
      float ph = fract(t * (0.35 + 0.5 * h228(c + 3.7)) + hh * 7.0);
      vec2 dv = q - o; float dd = length(dv), R = ph * 0.45;
      float ring = exp(-pow((dd - R) / 0.03, 2.0)) * (1.0 - ph) * (1.0 - ph);
      bub8 += ring * 0.4 + exp(-dd * dd / 0.0016) * smoothstep(0.12, 0.0, ph);
      g += dv / max(dd, 0.001) * ring * 0.2;
    }
  }
  normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz);
}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ndiffuseColor.rgb += vec3(0.12, 0.15, 0.13) * clamp(bub8, 0.0, 1.0) * 0.5;');
  };
  mat.customProgramCacheKey = () => 'area228-water';
  return mat;
}
export function steamMaterial228() {
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uPx: { value: 600 }, uCol: { value: new THREE.Color(0.86, 0.87, 0.86) }, uOp: { value: 0.17 }, uWind: { value: new THREE.Vector2(0.25, 0.1) } }]),
    vertexShader: `
uniform float uT; uniform float uPx; uniform vec2 uWind;
attribute vec4 aQ;
varying float vA; varying float vS; varying float vU;
#include <common>
#include <fog_pars_vertex>
void main() {
  float t = fract(aQ.x + uT * aQ.y);
  vec3 p = position;
  p.y += t * aQ.z;
  float sway = sin(uT * 0.4 + aQ.x * 13.0);
  p.x += (sin(t * 3.0 + aQ.x * 17.0) * 0.35 + uWind.x * t * 3.2 + sway * 0.25 * t) * t;
  p.z += (cos(t * 2.6 + aQ.x * 11.0) * 0.35 + uWind.y * t * 3.2) * t;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = clamp(aQ.w * (0.55 + 2.1 * t) * uPx / max(0.5, -mvPosition.z), 1.0, 420.0);
  vA = smoothstep(0.0, 0.16, t) * (1.0 - smoothstep(0.35, 1.0, t)) * smoothstep(1.5, 5.0, -mvPosition.z); // (thin right in front of the eye)
  vS = aQ.x * 31.0; vU = t;
  #include <fog_vertex>
}`,
    fragmentShader: `
uniform vec3 uCol; uniform float uOp; uniform float uT;
varying float vA; varying float vS; varying float vU;
#include <common>
#include <fog_pars_fragment>
${GLSL_N}
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r = dot(c, c);
  if (r > 1.0) discard;
  float a = 1.0 - r; a *= a;
  // wisps: the puff torn by noise, more of it as it rises
  float w = n228(gl_PointCoord * 3.1 + vec2(vS, vS * 0.7) + uT * 0.15) * 0.65 + n228(gl_PointCoord * 7.3 + vS) * 0.35;
  a *= smoothstep(0.15 + 0.4 * vU, 0.6 + 0.3 * vU, w + 0.25);
  gl_FragColor = vec4(uCol, a * vA * uOp);
  #include <fog_fragment>
}`,
    transparent: true, depthWrite: false, fog: true,
  });
  mat.name = 'Area228 Steam';
  return mat;
}
export function hazeSeeds228(pools, waterY, seed, r) {
  let n = 0;
  for (const p of pools) {
    if (!(p.warm > 0.5)) continue;
    const k = Math.round(p.r * 1.3);
    for (let i = 0; i < k; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * p.r * 0.9; seed(p.x + Math.cos(a) * rr, p.z + Math.sin(a) * rr, waterY + 0.1, 0.035 + r() * 0.03, 0.4 + r() * 0.6, 1.8 + r() * 1.2); n++; }
  }
  return n;
}
function swayMat(m, timeU, amp) {
  if (!m) return m;
  const c = m.clone();
  c.side = THREE.DoubleSide;
  c.onBeforeCompile = (sh) => {
    sh.uniforms.uT8s = timeU;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uT8s;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{
  float hgt = max(0.0, position.y);
  vec2 ph = vec2(0.0);
  #ifdef USE_INSTANCING
  ph = instanceMatrix[3].xz;
  #endif
  float w = sin(uT8s * 1.6 + ph.x * 0.7 + ph.y * 0.5) * 0.6 + sin(uT8s * 3.7 + ph.x * 1.9 - ph.y * 1.3 + position.x * 2.0) * 0.4;
  transformed.x += w * ${amp.toFixed(3)} * hgt * hgt;
  transformed.z += w * ${(amp * 0.5).toFixed(3)} * hgt * hgt;
}`);
  };
  c.customProgramCacheKey = () => 'area228-sway-' + amp.toFixed(3) + '-' + (m.customProgramCacheKey ? m.customProgramCacheKey() : '');
  return c;
}
export function dress228(d) {
  const t0 = performance.now();
  const { root, ground, addCol, keep, freeOf, onPath, inRavine, poolAt, surface, bowlQ, timeU } = d;
  const A = d.AREA227, B = A.bowl, D = DRESS228;
  const stat = { sedge: 0, sasa: 0, reeds: 0, bush: 0, snags: 0, logs: 0, sinter: 0, outcrops: 0, rimTrees: 0, tub: 0, walk: 0, chunks: 0, meshes: 0, ms: 0 };
  const part = (file, name) => { const s = d.assets[file] && d.assets[file].getObjectByName(name); return s || null; };
  const own = (name) => (d.src228 ? d.src228.getObjectByName(name) : null) || null;
  const tone = (k) => (m) => { const c = m.clone(); if (c.color) c.color.multiplyScalar(k); return c; };
  const r = rng(22801);
  const sq = { sul: 0, wet: 0, path: 0, rock: 0, stain: 0, mat: 0 };
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
  const meshesOf = (node, matFn) => {
    if (!node) return [];
    node.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert(), out = [];
    node.traverse((o) => { if (o.isMesh) out.push({ geo: o.geometry, mat: matFn ? [o.material].flat().map(matFn) : o.material, local: new THREE.Matrix4().copy(inv).multiply(o.matrixWorld) }); });
    for (const m of out) if (Array.isArray(m.mat) && m.mat.length === 1) m.mat = m.mat[0];
    return out;
  };
  function lodScatter(name, near, far, list, o = {}) {
    if (!near.length || !list.length) return 0;
    if (d.tune) { const t = d.tune(name, list, o); list = t.list; o = t.opt; if (!list.length) return 0; }
    const cell = o.cell || D.lod.cell, cut = o.cut ?? D.lod.cut, nearD = o.near ?? D.lod.near;
    const cells = new Map();
    for (const p of list) { const k = Math.floor(p[0] / cell) + ',' + Math.floor(p[2] / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
    for (const L of cells.values()) {
      let cx = 0, cy = 0, cz = 0;
      for (const p of L) { cx += p[0]; cy += p[1]; cz += p[2]; }
      cx /= L.length; cy /= L.length; cz /= L.length;
      const lod = new THREE.LOD(); lod.name = 'Area228 ' + name; lod.position.set(cx, cy, cz);
      const level = (parts) => {
        const g = new THREE.Group();
        for (const m of parts) {
          const im = new THREE.InstancedMesh(m.geo, m.mat, L.length);
          im.name = 'Area228 ' + name; im.castShadow = !!o.shadow; im.receiveShadow = true;
          L.forEach((p, i) => {
            E3.set(p[5] || 0, p[3], p[6] || 0); Q4.setFromEuler(E3);
            M4.compose(P3.set(p[0] - cx, p[1] - cy, p[2] - cz), Q4, S3.set(p[4], p[4] * (p[7] || 1), p[4]));
            im.setMatrixAt(i, M4.multiply(m.local));
          });
          im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
          g.add(im); stat.meshes++;
          cull253(im, { cast: !!o.shadow, kind: 'area228' });
        }
        return g;
      };
      lod.addLevel(level(near), 0);
      if (far && far.length) lod.addLevel(level(far), nearD);
      if (o.card && o.far > 0 && d.cardLevel) { const cl = d.cardLevel(o.card, L, cx, cy, cz, name); if (cl) lod.addLevel(cl, o.far); }
      if (cut > 0) lod.addLevel(new THREE.Object3D(), cut);
      root.add(lod); stat.chunks++;
    }
    return list.length;
  }
  const spot = (qMax, pad) => {
    const a = r() * 6.2832, rr = Math.sqrt(r()) * qMax, x = B.c[0] + Math.cos(a) * B.rx * rr, z = B.c[1] + Math.sin(a) * B.rz * rr;
    if (onPath(x, z, pad + 0.6) || inRavine(x, z, 2) || poolAt(x, z) || !freeOf(x, z, pad)) return null;
    return [x, z];
  };
  const grow = (kind, cap) => {
    const R = D[kind], L = [];
    const area = Math.PI * B.rx * B.rz, tries = Math.round(area * R.per * 2.2);
    for (let i = 0; i < tries && L.length < cap; i++) {
      const s = spot(0.99, 0.35);
      if (!s) continue;
      surface(s[0], s[1], sq);
      const k = dressK228(kind, sq, bowlQ(s[0], s[1]));
      if (!(r() < k * 0.45)) continue;
      const n = kind === 'sedge' ? 1 + Math.floor(r() * 3) : 1;
      for (let j = 0; j < n && L.length < cap; j++) {
        const x = s[0] + (j ? (r() - 0.5) * 1.6 : 0), z = s[1] + (j ? (r() - 0.5) * 1.6 : 0);
        if (j && (poolAt(x, z) || onPath(x, z, 0.8))) continue;
        const sc = R.s[0] + r() * (R.s[1] - R.s[0]);
        L.push([x, ground(x, z) - R.sink, z, r() * 6.28, sc, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12, 0.85 + r() * 0.3]);
      }
    }
    return L;
  };
  {
    const sedN = own('Sedge228'), sedF = own('Sedge228Far');
    stat.sedge = lodScatter('Sedge', meshesOf(sedN, (m) => swayMat(m, timeU, 0.09)), meshesOf(sedF, (m) => swayMat(m, timeU, 0.09)), grow('sedge', 240));
    const sasN = own('Sasa228'), sasF = own('Sasa228Far');
    stat.sasa = lodScatter('Sasa', meshesOf(sasN, (m) => swayMat(m, timeU, 0.05)), meshesOf(sasF, (m) => swayMat(m, timeU, 0.05)), grow('sasa', 90));
    const rd = d.src227 ? d.src227.getObjectByName('Reeds227') : null;
    stat.reeds = lodScatter('Reeds', meshesOf(rd, (m) => swayMat(m, timeU, 0.05)), [], grow('reeds', 40), { cut: 80 });
    stat.bush = lodScatter('Shrub', meshesOf(part('props', 'Undergrowth')), meshesOf(part('props', 'UndergrowthFar')), grow('bush', 40), { shadow: true });
  }
  {
    const logs = [], logsB = [], snags = [];
    const lay = (x, z, len, list, sc, sink) => {
      const yaw = r() * 6.28, ca = Math.sin(yaw), cb = Math.cos(yaw);
      const fits = (x0, z0) => { for (let k = -1; k <= 1; k++) { const px = x0 + ca * len * 0.35 * k, pz = z0 + cb * len * 0.35 * k; if (poolAt(px, pz) || onPath(px, pz, 1.2) || !freeOf(px, pz, 0.6)) return false; } return true; };
      if (d.logAway) { const m = d.logAway(x, z, fits); if (m) { x = m[0]; z = m[1]; } }
      if (!fits(x, z)) return false;
      const ya = ground(x + ca * len * 0.4, z + cb * len * 0.4), yb = ground(x - ca * len * 0.4, z - cb * len * 0.4);
      list.push([x, (ya + yb) * 0.5 - sink, z, yaw, sc, 0, 0, 1]);
      for (let k = -1; k <= 1; k++) addCol(x + ca * len * 0.33 * k, z + cb * len * 0.33 * k, 0.45 * sc, { log: true });
      keep(x, z, len * 0.5);
      return true;
    };
    for (let i = 0; i < 80 && logsB.length < D.logs; i++) { const s = spot(0.92, 2.6); if (s) lay(s[0], s[1], 4.8, logsB, 0.9 + r() * 0.3, 0.12); }
    for (let i = 0; i < 80 && logs.length < 5; i++) { const s = spot(0.95, 2.6); if (s && bowlQ(s[0], s[1]) > 0.55) lay(s[0], s[1], 4.6, logs, 0.75 + r() * 0.3, 0.18); }
    for (let i = 0; i < 120 && snags.length < D.snags; i++) {
      const v = A.vents[i % A.vents.length], a = r() * 6.28, rr = 3 + r() * 6, x = i < 40 ? v[0] + Math.cos(a) * rr : 0, z = i < 40 ? v[1] + Math.sin(a) * rr : 0;
      const s = i < 40 ? (poolAt(x, z) || onPath(x, z, 1.5) || !freeOf(x, z, 1) || inRavine(x, z, 2) ? null : [x, z]) : spot(0.9, 1.2);
      if (!s) continue;
      snags.push([s[0], ground(s[0], s[1]) - 0.15, s[1], r() * 6.28, 0.55 + r() * 0.4, (r() - 0.5) * 0.22, (r() - 0.5) * 0.22, 1]);
      addCol(s[0], s[1], 0.38); keep(s[0], s[1], 1);
    }
    const dfN = own('Deadfall228'), dfF = own('Deadfall228Far');
    stat.logs = lodScatter('Deadfall', meshesOf(dfN, tone(0.68)), meshesOf(dfF, tone(0.68)), logsB, { shadow: true, cut: 0 })
      + lodScatter('Log', meshesOf(part('props', 'FallenLog')), meshesOf(part('props', 'FallenLogFar')), logs, { shadow: true, cut: 0 });
    stat.snags = lodScatter('Snag', meshesOf(part('props', 'DeadSnag'), tone(0.7)), meshesOf(part('props', 'DeadSnagFar'), tone(0.7)), snags, { shadow: true, cut: 0 });
  }
  {
    const sin = [], outc = [], stones = [];
    for (const p of A.pools) {
      if (!(p.warm > 0.5)) continue;
      const n = p.id === 'lair' ? 3 : 3;
      for (let i = 0; i < n * 3 && sin.filter((s) => s.pool === p.id).length < n; i++) {
        const a = r() * 6.28 + (p.id === 'lair' ? 0.9 : 0), rr = p.r * (1.1 + r() * 0.35), x = p.x + Math.cos(a) * rr, z = p.z + Math.sin(a) * rr;
        if (p.id === 'lair' && z < p.z) continue;
        if (onPath(x, z, 1.6) || !freeOf(x, z, 0.9) || poolAt(x, z)) continue;
        const sc = 0.55 + r() * 0.5, e = [x, ground(x, z) - 0.18 * sc, z, r() * 6.28, sc, (r() - 0.5) * 0.15, (r() - 0.5) * 0.15, 1]; e.pool = p.id;
        sin.push(e); addCol(x, z, 0.6 * sc, { rock: true }); keep(x, z, 1.0 * sc);
      }
    }
    for (let i = 0; i < 60 && sin.length < D.sinter; i++) { const s = spot(0.9, 1.2); if (!s) continue; surface(s[0], s[1], sq); if (sq.stain + sq.sul < 0.35) continue; const sc = 0.4 + r() * 0.4; sin.push([s[0], ground(s[0], s[1]) - 0.12 * sc, s[1], r() * 6.28, sc, 0, 0, 1]); addCol(s[0], s[1], 0.55 * sc, { rock: true }); keep(s[0], s[1], 0.9 * sc); }
    for (let i = 0; i < 40 && outc.length < D.outcrops; i++) {
      const a = (i / 40) * 6.2832 + r() * 0.12, q = 0.985 + r() * 0.04, x = B.c[0] + Math.cos(a) * B.rx * q, z = B.c[1] + Math.sin(a) * B.rz * q;
      if (inRavine(x, z, 5) || onPath(x, z, 4) || z > 432 || !freeOf(x, z, 2.2)) continue;
      const sc = 0.55 + r() * 0.45;
      outc.push([x, ground(x, z) - 0.9 * sc, z, a + Math.PI * 0.5 + (r() - 0.5) * 0.8, sc, (r() - 0.5) * 0.25, (r() - 0.5) * 0.25, 0.8 + r() * 0.5]);
      addCol(x, z, 1.9 * sc, { rock: true }); keep(x, z, 2.4 * sc);
      for (let k = 0; k < 2; k++) { const b = a + (r() - 0.5) * 0.15, qq = q - 0.05 - r() * 0.05, sx = B.c[0] + Math.cos(b) * B.rx * qq, sz = B.c[1] + Math.sin(b) * B.rz * qq; if (!onPath(sx, sz, 1.5) && !poolAt(sx, sz) && freeOf(sx, sz, 0.6)) stones.push([sx, ground(sx, sz) - 0.08, sz, r() * 6.28, 0.5 + r() * 0.5, 0, 0, 1]); }
    }
    const siN = own('Sinter228'), siF = own('Sinter228Far');
    stat.sinter = lodScatter('Sinter', meshesOf(siN), meshesOf(siF), sin, { shadow: true, cut: 0 });
    stat.outcrops = lodScatter('Outcrop', meshesOf(part('props', 'Outcrop')), meshesOf(part('props', 'OutcropFar')), outc, { shadow: true, cut: 0, cell: 40 })
      + lodScatter('Stones', meshesOf(part('props', 'Stones')), meshesOf(part('props', 'StonesFar')), stones, { cut: 70 });
  }
  {
    const P = [], Bi = [], Sa = [], T = D.rimTrees, taken = [];
    for (let z = 302; z < 440; z += T.step) for (let x = -66; x < 52; x += T.step) {
      const jx = x + T.step * 0.5 + (r() - 0.5) * T.step * 0.9, jz = z + T.step * 0.5 + (r() - 0.5) * T.step * 0.9, q = bowlQ(jx, jz);
      if (q < 1.13 || q > 1.75 || inRavine(jx, jz, 4.5) || r() > T.keep || (jz < 306 && jx > -36 && jx < 12)) continue;
      const sl = Math.hypot(ground(jx + 1, jz) - ground(jx - 1, jz), ground(jx, jz + 1) - ground(jx, jz - 1)) / 2;
      if (sl > 0.8) continue;
      let ok = true; for (const t of taken) if (Math.abs(t[0] - jx) < 2.6 && Math.abs(t[1] - jz) < 2.6) { ok = false; break; }
      if (!ok) continue;
      taken.push([jx, jz]);
      const h = ground(jx, jz), u = r();
      if (q < 1.22 && u < 0.35) Sa.push([jx, h - 0.1, jz, r() * 6.28, 0.9 + r() * 0.6]);
      else if (u < 0.68) P.push([jx, h - 0.25, jz, r() * 6.28, 0.85 + r() * 0.6]);
      else Bi.push([jx, h - 0.2, jz, r() * 6.28, 1.0 + r() * 0.5]);
    }
    stat.rimTrees = lodScatter('RimPine', meshesOf(part('trees', 'PineFar')), [], P, { cut: 0, cell: 48 })
      + lodScatter('RimBirch', meshesOf(part('trees', 'BirchFar')), [], Bi, { cut: 0, cell: 48 })
      + lodScatter('RimSapling', meshesOf(part('trees', 'SaplingFar')), [], Sa, { cut: 120, cell: 48 });
  }
  {
    const tub = own('Tub228'), walk = own('Walk228');
    const TB = [-12.4, 357.6];
    if (tub) {
      const c = tub.clone(true); c.position.set(TB[0], ground(TB[0], TB[1]) - 0.06, TB[1]); c.rotation.y = 0.4;
      c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      root.add(c); addCol(TB[0], TB[1], 0.85); keep(TB[0], TB[1], 1.6); stat.tub = 1;
    }
    if (walk) {
      const a0 = [-9.4, 355.6], dx = TB[0] - a0[0], dz = TB[1] - a0[1], dl = Math.hypot(dx, dz) || 1;
      const ux = dx / dl, uz = dz / dl, yaw = Math.atan2(-uz, ux);
      const bb = new THREE.Box3().setFromObject(walk), len = Math.max(0.5, bb.max.x - bb.min.x);
      const px = a0[0] + ux * (dl - 0.9) * 0.5, pz = a0[1] + uz * (dl - 0.9) * 0.5;
      const y0 = Math.min(ground(px - ux * len * 0.45, pz - uz * len * 0.45), ground(px + ux * len * 0.45, pz + uz * len * 0.45));
      const c = walk.clone(true); c.position.set(px, fin(y0, B.floor) - 0.06, pz); c.rotation.y = yaw;
      c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      root.add(c); stat.walk = 1;
      for (let k = -1; k <= 1; k++) addCol(px + ux * len * 0.33 * k, pz + uz * len * 0.33 * k, 0.5);
    }
  }
  stat.ms = Math.round(performance.now() - t0);
  return { stat };
}
export function tick228(steamMat, t) {
  if (!steamMat || !Number.isFinite(t)) return;
  const w = steamMat.uniforms.uWind.value;
  w.set(0.22 + 0.2 * Math.sin(t * 0.11) + 0.08 * Math.sin(t * 0.47 + 1.3), 0.08 + 0.14 * Math.sin(t * 0.07 + 1.0));
}
export const clamp228 = clamp;
export const fin228 = fin;
