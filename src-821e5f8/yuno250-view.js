import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { AREA227 } from './area227-data.js';
import { YUNO250, rimModules250 } from './yuno250.js';
import { GORGE251 } from './gorge251.js';
import { yunoScene251 } from './gorge251-view.js';
const fin = Number.isFinite;
const f1 = (v) => (Math.round(v * 1000) / 1000).toFixed(3);
function shrink(mat, key, size) {
  const map = mat && mat[key], img = map && map.image;
  if (!img || !(img.width > size) || typeof document === 'undefined') return false;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = Math.max(1, Math.round(size * img.height / img.width));
  const c = cv.getContext('2d');
  if (!c) return false;
  c.drawImage(img, 0, 0, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = map.anisotropy;
  t.name = (map.name || key) + ' ' + size;
  mat[key] = t; mat.needsUpdate = true;
  map.dispose();
  return true;
}
const NOISE = `
float h50(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n50(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h50(i), h50(i + vec2(1.0, 0.0)), f.x), mix(h50(i + vec2(0.0, 1.0)), h50(i + 1.0), f.x), f.y); }`;
function meanLum(tex) {
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 16;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(tex.image, 0, 0, 16, 16);
    const px = g.getImageData(0, 0, 16, 16).data;
    let s = 0;
    for (let i = 0; i < px.length; i += 4) s += (Math.pow(px[i] / 255, 2.2) + Math.pow(px[i + 1] / 255, 2.2) + Math.pow(px[i + 2] / 255, 2.2)) / 3;
    const m = s / (px.length / 4);
    return fin(m) && m > 0.01 ? m : 0.3;
  } catch (e) { return 0.3; }
}
export async function load250(low) {
  if (!YUNO250.on) return null;
  try {
    const gltf = GORGE251.on ? { scene: await yunoScene251() } : await new GLTFLoader().loadAsync(YUNO250.file);
    if (!gltf.scene) return null;
    gltf.scene.updateMatrixWorld(true);
    let ok = 0;
    for (const m of YUNO250.mods) if (gltf.scene.getObjectByName(m.name + (low ? 'Low' : '')) || gltf.scene.getObjectByName(m.name)) ok++;
    if (ok !== YUNO250.mods.length) { console.warn('[yuno250] ' + YUNO250.file + ': a module is missing'); return null; }
    YUNO250.glb = true;
    return gltf.scene;
  } catch (e) { console.warn('[yuno250] ' + YUNO250.file + ' not loaded: ' + (e && e.message)); return null; }
}
function wallMaterial(src, v, low, rock) {
  const c = src.clone(), M = YUNO250.mods[v];
  c.name = M.name + ' Rock (yuno250)';
  c.metalness = 0; c.roughness = 0.93;
  if (c.normalScale) c.normalScale.set(1.1, 1.1);
  for (const k of ['map', 'normalMap']) if (c[k]) c[k].anisotropy = low ? 2 : 8;
  if (low) { shrink(c, 'map', 1024); shrink(c, 'normalMap', 512); }
  const tint = { value: new THREE.Vector3(M.tint[0], M.tint[1], M.tint[2]) }, K = YUNO250.detail;
  const uR = { value: rock || null }, uK = { value: new THREE.Vector4(K.rock, rock ? 1 / meanLum(rock) : 1, rock ? 1 : 0, 0) };
  c.onBeforeCompile = (sh) => {
    sh.uniforms.uTint50 = tint; sh.uniforms.uR50 = uR; sh.uniforms.uK50 = uK;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aY250;\nvarying vec3 vW50;\nvarying vec3 vA50;\nvarying float vNy50;')
      .replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 w50 = vec4(transformed, 1.0); vec3 q50 = objectNormal;
#ifdef USE_INSTANCING
  w50 = instanceMatrix * w50; q50 = mat3(instanceMatrix) * q50;
#endif
  vW50 = (modelMatrix * w50).xyz; vNy50 = normalize(mat3(modelMatrix) * q50).y; vA50 = aY250; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uTint50;\nuniform sampler2D uR50;\nuniform vec4 uK50;\nvarying vec3 vW50;\nvarying vec3 vA50;\nvarying float vNy50;' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 wp = vW50; float up = smoothstep(0.5, 0.82, vNy50), steep = 1.0 - up;
  float sk50 = clamp(vA50.x, 0.0, 1.0), top50 = vA50.y;
  vec3 c50 = diffuseColor.rgb * uTint50 * vA50.z;
  float g50 = 1.0; // BUG339
  // the outcrops' rock photo at the rocks' own density (the module's map is soft from close by), two scales
  if (uK50.z > 0.5) {
    vec3 an = abs(normalize(cross(dFdx(wp), dFdy(wp)))); vec3 bw = pow(an, vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
    float s1 = uK50.x, s2 = uK50.x * 3.3;
    vec3 r1 = texture2D(uR50, wp.zy * s1).rgb * bw.x + texture2D(uR50, wp.xz * s1).rgb * bw.y + texture2D(uR50, wp.xy * s1).rgb * bw.z;
    vec3 r2 = texture2D(uR50, wp.zy * s2 + 0.37).rgb * bw.x + texture2D(uR50, wp.xz * s2 + 0.37).rgb * bw.y + texture2D(uR50, wp.xy * s2 + 0.37).rgb * bw.z;
    float l1 = dot(r1, vec3(0.333)) * uK50.y, l2 = dot(r2, vec3(0.333)) * uK50.y;
    c50 *= clamp(0.35 + 0.65 * l1, 0.4, 1.8) * clamp(0.5 + 0.5 * l2, 0.5, 1.6);
    g50 = clamp(0.3 + 0.7 * l1, 0.45, 1.6) * clamp(0.55 + 0.45 * l2, 0.55, 1.45); // BUG339 the moss's grain
  }
  float m1 = n50(wp.xz * 0.045 + wp.y * 0.02) * 0.6 + n50(wp.xz * 0.13 + 7.0) * 0.4;
  c50 *= mix(vec3(0.88, 0.9, 0.95), vec3(1.1, 1.03, 0.92), smoothstep(0.3, 0.7, m1)) * (0.88 + 0.24 * n50(vec2(wp.x + wp.z, wp.y * 0.25) * 0.31));
  // rain streaks (stretched down the face)
  float st1 = n50(vec2(wp.x * 1.25 + 11.0, wp.y * 0.1)) * 0.5 + n50(vec2(wp.z * 1.25, wp.y * 0.1 + 3.0)) * 0.5;
  float st2 = n50(vec2(wp.x * 0.7 + 5.0, wp.y * 0.07 + 9.0)) * 0.5 + n50(vec2(wp.z * 0.7 + 2.0, wp.y * 0.07)) * 0.5;
  c50 *= 1.0 - 0.2 * smoothstep(0.55, 0.8, st1) * steep;
  // near warm water: ochre runs and pale sinter, strongest low on the wall
  float low50 = smoothstep(1.5, 7.5, top50 - wp.y);
  c50 = mix(c50, vec3(0.3, 0.2, 0.075) * (0.7 + 0.6 * st1), sk50 * smoothstep(0.46, 0.7, st2) * steep * (0.3 + 0.7 * low50) * 0.62);
  c50 = mix(c50, vec3(0.4, 0.385, 0.34), sk50 * smoothstep(0.6, 0.82, st1 * 0.6 + st2 * 0.4) * steep * low50 * 0.5);
  // lichen in pale patches
  float li50 = smoothstep(0.62, 0.8, n50(wp.xy * 1.3 + wp.z * 0.9) * 0.55 + n50(wp.zy * 3.7 + wp.x * 2.1) * 0.45);
  c50 = mix(c50, c50 * 0.75 + vec3(0.05, 0.055, 0.04), li50 * 0.55 * (1.0 - sk50 * 0.5));
  // moss and soil on the ledges, most toward the lip
  float nt50 = smoothstep(top50 - 3.0, top50 - 0.3, wp.y);
  float mn50 = n50(wp.xz * 0.9 + 3.0) * 0.6 + n50(wp.xz * 3.1) * 0.4;
  float mo50 = up * smoothstep(0.3, 0.55, mn50 + nt50 * 0.4) * (0.5 + 0.5 * nt50) * (1.0 - sk50 * 0.6);
  mo50 *= smoothstep(0.2, 0.6, n50(wp.xz * 0.6 + 9.0) * 0.7 + n50(wp.xz * 2.3 + 4.0) * 0.3 + 0.1); // BUG339 in patches
  c50 = mix(c50, mix(vec3(0.06, 0.075, 0.028), vec3(0.11, 0.115, 0.05), n50(wp.xz * 5.0)) * g50, mo50 * 0.88); // BUG339
  diffuseColor.rgb = c50; }`);
  };
  c.customProgramCacheKey = () => 'yuno250-rock';
  return c;
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ'), MX = new THREE.Matrix4().makeScale(-1, 1, 1);
export function dress250(d) {
  if (!YUNO250.on || !d || !d.src || !d.root || !d.ground) return null;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const N = YUNO250.n, mods = rimModules250(d.ground);
  if (!mods.length) return null;
  const grp = new THREE.Group(), mir = new THREE.Group();
  grp.name = 'Yuno250 Wall'; mir.name = 'Yuno250 Wall (mirrored)';
  mir.scale.set(-1, 1, 1);
  grp.add(mir);
  for (let v = 0; v < YUNO250.mods.length; v++) {
    const M = YUNO250.mods[v], node = d.src.getObjectByName(M.name + (d.low ? 'Low' : '')) || d.src.getObjectByName(M.name);
    if (!node) continue;
    let mesh = null;
    node.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
    if (!mesh) continue;
    const mat = wallMaterial([mesh.material].flat()[0], v, !!d.low, d.rock || null), tris = Math.round((mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count) / 3);
    for (const mirrored of [false, true]) {
      const list = mods.filter((p) => p.v === v && !!p.mirror === mirrored);
      if (!list.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.index = mesh.geometry.index;
      for (const k of Object.keys(mesh.geometry.attributes)) geo.setAttribute(k, mesh.geometry.attributes[k]);
      const A = new Float32Array(list.length * 3);
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      im.name = 'Yuno250 ' + M.name + (mirrored ? ' (mirrored)' : ''); im.castShadow = false; im.receiveShadow = true;
      list.forEach((p, i) => {
        E3.set(-p.lean, p.yaw, p.roll, 'YXZ'); Q4.setFromEuler(E3);
        M4.compose(P3.set(p.x, p.y, p.z), Q4, S3.set(mirrored ? -p.sx : p.sx, p.sy, p.sz)).multiply(mesh.matrixWorld);
        if (mirrored) M4.premultiply(MX);
        im.setMatrixAt(i, M4);
        A[i * 3] = p.stain; A[i * 3 + 1] = p.top; A[i * 3 + 2] = p.tone;
        if (p.stain > 0.05) N.stained++;
      });
      geo.setAttribute('aY250', new THREE.InstancedBufferAttribute(A, 3));
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere(); im.computeBoundingBox();
      (mirrored ? mir : grp).add(im);
      N.byVariant[M.name][mirrored ? 1 : 0] = list.length; N.drawsAdded++; N.tris += tris * list.length; N.mods += list.length;
    }
  }
  if (!N.mods) return null;
  d.root.add(grp);
  grp.updateMatrixWorld(true);
  N.low = !!d.low;
  N.ms = Math.round((typeof performance !== 'undefined' ? performance.now() : 0) - t0);
  return { mods, group: grp };
}
export function crag250(body, scene, top) {
  if (!YUNO250.on || !body || !scene || YUNO250.n.crag) return false;
  let rock = null;
  scene.traverse((o) => { if (!rock && o.isInstancedMesh && o.name === 'Area227 Outcrop' && o.material && o.material.map) rock = o.material.map; });
  if (!rock) scene.traverse((o) => { if (!rock && o.isInstancedMesh && o.name === 'Area227 Boulder' && o.material && o.material.map) rock = o.material.map; });
  if (!rock) return false;
  const mean = meanLum(rock);
  const K = YUNO250.crag2;
  const un = { uR51: { value: rock }, uK51: { value: new THREE.Vector4(K.rock, 1 / mean, fin(top) ? top : 13.1, 0) }, uT51: { value: new THREE.Vector3(K.tint[0], K.tint[1], K.tint[2]) } };
  let done = false;
  body.traverse((m) => {
    if (!m.isMesh || !m.material || !m.material.isMeshStandardMaterial || m.material.userData.y250) return;
    const mat = m.material;
    mat.userData.y250 = true;
    if (mat.normalScale) mat.normalScale.set(K.normal, K.normal);
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, un);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vW51;\nvarying vec3 vN51;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvW51 = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvN51 = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uR51;\nuniform vec4 uK51;\nuniform vec3 uT51;\nvarying vec3 vW51;\nvarying vec3 vN51;' + NOISE)
        .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 wp = vW51; vec3 nn = normalize(vN51); vec3 an = abs(nn);
  float up = smoothstep(0.45, 0.8, nn.y), steep = 1.0 - up;
  // the Meshy map's speckle eased out toward the rock's own tone (its atlas is in shreds: no blurred copy of it can be read), most on the top
  vec3 c51 = diffuseColor.rgb;
  c51 = mix(c51, uT51 * 0.105 * (0.85 + 0.3 * n50(wp.xz * 0.4 + wp.y * 0.3)), mix(0.5, 0.92, up));
  // the outcrops' rock photo, projected three ways at two scales, drawn about its mean
  vec3 bw = pow(an, vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  float s1 = uK51.x, s2 = uK51.x * 3.3;
  vec3 r1 = texture2D(uR51, wp.zy * s1).rgb * bw.x + texture2D(uR51, wp.xz * s1).rgb * bw.y + texture2D(uR51, wp.xy * s1).rgb * bw.z;
  vec3 r2 = texture2D(uR51, wp.zy * s2 + 0.37).rgb * bw.x + texture2D(uR51, wp.xz * s2 + 0.37).rgb * bw.y + texture2D(uR51, wp.xy * s2 + 0.37).rgb * bw.z;
  float l1 = dot(r1, vec3(0.333)) * uK51.y, l2 = dot(r2, vec3(0.333)) * uK51.y;
  float d51 = clamp(0.25 + 0.75 * l1, 0.35, 1.9) * clamp(0.55 + 0.45 * l2, 0.5, 1.6);
  c51 = mix(c51, c51 * 0.6 + r1 * uK51.y * 0.045 * uT51, 0.45) * d51;
  // the steep faces: joints (columns in plan, cross joints at uneven heights), each block its own tone
  vec2 cp = wp.xz * 0.8 + vec2(n50(wp.zy * 0.33 + 2.0), n50(wp.xy * 0.33 + 5.0)) * 0.7;
  vec2 ci = floor(cp), cf = fract(cp), id = ci;
  float e1 = 9.0, e2 = 9.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), o = vec2(h50(ci + g), h50(ci + g + 17.3)) * 0.9 + 0.05;
    vec2 dv = g + o - cf; float dd = dot(dv, dv);
    if (dd < e1) { e2 = e1; e1 = dd; id = ci + g; } else if (dd < e2) { e2 = dd; }
  }
  float aa51 = 1.0 - smoothstep(0.08, 0.35, fwidth(cp.x) + fwidth(cp.y) + fwidth(wp.y) * 0.5);
  float jv = (1.0 - smoothstep(0.012, 0.075, sqrt(e2) - sqrt(e1))) * aa51;
  float cy = wp.y * (0.5 + 0.4 * h50(id + 7.1)) + h50(id + 4.3) * 6.0, bf = fract(cy), bi = floor(cy);
  float jh = (1.0 - smoothstep(0.0, 0.05, min(bf, 1.0 - bf))) * step(0.45, h50(id + bi * 0.37 + 9.0)) * aa51;
  float jt = max(jv, jh * 0.85) * steep;
  c51 *= mix(vec3(1.0), mix(vec3(0.9, 0.93, 1.0), vec3(1.12, 1.02, 0.88), h50(id + 5.1)) * (0.8 + 0.4 * h50(id + bi * 0.61 + 1.3)), steep);
  c51 *= 1.0 - 0.55 * jt;
  // rust down a few joints
  c51 = mix(c51, c51 * vec3(1.3, 0.8, 0.5), step(0.82, h50(id + 2.7)) * smoothstep(0.35, 0.8, n50(vec2(wp.x + wp.z, wp.y * 0.2) * 1.3)) * steep * 0.45);
  // lichen: pale grey-green crusts in patches, more on the top
  float li = smoothstep(0.58, 0.74, n50(wp.xz * 1.1 + wp.y * 0.8) * 0.5 + n50(wp.xz * 3.3 + wp.y * 2.3 + 4.0) * 0.5);
  float li2 = smoothstep(0.4, 0.8, n50(wp.xz * 4.0 + wp.y * 3.0));
  c51 = mix(c51, mix(vec3(0.09, 0.095, 0.075), vec3(0.14, 0.14, 0.11), li2) * (0.6 + 0.5 * l2), li * mix(0.28, 0.5, up));
  // moss: in the top's hollows (the rock under the top's level) and on the ledges
  float hol = (1.0 - smoothstep(uK51.z - 0.5, uK51.z - 0.1, wp.y)) * smoothstep(uK51.z - 3.2, uK51.z - 2.2, wp.y);
  float mn = n50(wp.xz * 0.8 + 3.0) * 0.55 + n50(wp.xz * 2.9) * 0.45;
  float mo = up * smoothstep(0.42, 0.62, mn + hol * 0.3) * mix(0.35, 1.0, hol);
  c51 = mix(c51, mix(vec3(0.045, 0.06, 0.02), vec3(0.09, 0.105, 0.04), n50(wp.xz * 6.0)) * (0.7 + 0.5 * l2), mo * 0.9);
  diffuseColor.rgb = c51; }`);
    };
    mat.customProgramCacheKey = () => 'yuno250-crag';
    mat.needsUpdate = true;
    done = true;
  });
  YUNO250.n.crag = done;
  return done;
}
function poolGlsl() {
  let s = '  float pd50 = 1e3, pw50 = 1e3, q50;\n';
  for (const p of AREA227.pools) s += `  q50 = length(wp.xz - vec2(${f1(p.x)}, ${f1(p.z)})) - ${f1(p.r)}; pd50 = min(pd50, q50);${p.warm >= 0.5 ? ' pw50 = min(pw50, q50);' : ''}\n`;
  for (const v of AREA227.vents) s += `  pw50 = min(pw50, length(wp.xz - vec2(${f1(v[0])}, ${f1(v[1])})) - 0.8);\n`;
  return s;
}
const G_A = '  soil *= vec3(0.47, 0.44, 0.33) * (0.74 + 0.5 * n1);';
const G_B = '  soil = mix(soil, earth, smoothstep(0.2, 0.7, path + (n2 - 0.5) * 0.3));';
const G_C = '  soil = mix(soil, crust, sk);';
const MACRO_GLSL = () => `
  // YUNO250 the marsh in broad patches (from above it read as one green): sedge beds, straw, bare peat
${poolGlsl()}  float mA50 = n228(wp.xz * 0.045 + 21.0), mB50 = n228(wp.xz * 0.11 + 5.0), mC50 = n228(wp.xz * 0.6 + 2.0);
  float bed50 = smoothstep(0.5, 0.68, mA50 * 0.65 + mB50 * 0.35);
  float straw50 = smoothstep(0.56, 0.72, (1.0 - mA50) * 0.55 + mB50 * 0.45);
  float peat50 = smoothstep(0.68, 0.8, mB50 * 0.55 + mC50 * 0.45);
  soil *= mix(vec3(1.0), vec3(0.68, 0.84, 0.55), bed50 * 0.7);
  soil *= mix(vec3(1.0), vec3(1.45, 1.3, 0.92), straw50 * 0.6);
  soil = mix(soil, vec3(0.05, 0.042, 0.034) * (0.7 + 0.6 * ph.r), peat50 * 0.55);
`;
const PATH_GLSL = `
  // YUNO250 the path: a ragged edge (grass and gravel into it), a worn paler middle, pebbles along its edge
  float pe50 = path + (n2 - 0.5) * 0.3 + (n5 - 0.5) * 0.5 + (mB50 - 0.5) * 0.4;
  earth *= 0.8 + 0.42 * mC50;
  earth = mix(earth, earth * vec3(1.28, 1.22, 1.1), smoothstep(0.7, 0.95, path) * (0.4 + 0.6 * n4) * 0.5);
  soil = mix(soil, earth, smoothstep(0.28, 0.62, pe50));
  vec2 gp50 = wp.xz * 8.0; vec2 gi50 = floor(gp50);
  float gr50 = 0.14 + 0.2 * h228(gi50 + 5.9);
  float peb50 = (1.0 - smoothstep(gr50 * 0.65, gr50, length(fract(gp50) - (vec2(h228(gi50 + 1.1), h228(gi50 + 8.3)) * 0.5 + 0.25)))) * step(0.55, h228(gi50 + 3.7));
  float edge50 = smoothstep(0.1, 0.34, pe50) * (1.0 - smoothstep(0.5, 0.9, pe50));
  float aa50 = 1.0 - smoothstep(0.12, 0.55, fwidth(gp50.x) + fwidth(gp50.y));
  soil = mix(soil, mix(vec3(0.15, 0.142, 0.13), vec3(0.29, 0.28, 0.255), h228(gi50 + 2.2)) * (0.75 + 0.5 * ph.g), peb50 * (0.2 + 0.8 * edge50) * aa50 * smoothstep(0.08, 0.3, pe50));
`;
const CRUST_GLSL = `
  // YUNO250 the sinter: paler toward the water, in bands out from it, a pale lip at the water's edge; dark damp earth
  // by all the water
  float rb50 = 0.5 + 0.5 * sin(pw50 * 4.6 + n1 * 5.0 + n4 * 1.8);
  crust *= mix(1.0, 1.5, smoothstep(0.35, 0.85, sul)) * (0.78 + 0.44 * rb50);
  crust = mix(crust, vec3(0.25, 0.245, 0.22) * (0.8 + 0.3 * n4), (1.0 - smoothstep(0.05, 0.8, pw50)) * smoothstep(0.3, 0.7, sul) * 0.55);
  soil = mix(soil, crust, sk);
  soil *= mix(1.0, 0.5, (1.0 - smoothstep(0.2, 2.4 + 1.4 * n1, pd50)) * (1.0 - sk * 0.85) * 0.85);
`;
export function ground250(mesh) {
  if (!YUNO250.on || !mesh || !mesh.material || mesh.material.userData.y250) return false;
  const mat = mesh.material, prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    const f0 = sh.fragmentShader;
    if (!f0.includes(G_A) || !f0.includes(G_B) || !f0.includes(G_C)) { YUNO250.n.ground = false; return; }
    sh.fragmentShader = f0.replace(G_A, G_A + MACRO_GLSL()).replace(G_B, PATH_GLSL).replace(G_C, CRUST_GLSL);
    YUNO250.n.ground = true;
  };
  mat.customProgramCacheKey = () => key + '+yuno250';
  mat.userData.y250 = true;
  mat.needsUpdate = true;
  return true;
}
