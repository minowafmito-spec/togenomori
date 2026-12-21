import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { YUNO250 } from './yuno250.js';
import { GORGE251, ravineOn251, ravineModules251, riverModules251, pushZones251 } from './gorge251.js';
const fin = Number.isFinite;
const f2 = (v) => (Math.round(v * 100) / 100).toFixed(2);
const now = () => (typeof performance !== 'undefined' ? performance.now() : 0);
let yunoP = null, loadP = null;
const SRC = { gorge: null, yuno: null };
const DETAIL = { tex: null, mean: 0.3 };
export function yunoScene251() {
  if (!yunoP) yunoP = new GLTFLoader().loadAsync(YUNO250.file).then((g) => { g.scene.updateMatrixWorld(true); return g.scene; }).catch((e) => { console.warn('[gorge251] ' + YUNO250.file + ' not loaded: ' + (e && e.message)); return null; });
  return yunoP;
}
export function load251() {
  if (!GORGE251.on) return Promise.resolve(null);
  if (!loadP) loadP = (async () => {
    try {
      const [g, y] = await Promise.all([new GLTFLoader().loadAsync(GORGE251.file), yunoScene251()]);
      g.scene.updateMatrixWorld(true);
      for (const m of GORGE251.mods) if (m.src === 'gorge' && !g.scene.getObjectByName(m.name)) { console.warn('[gorge251] ' + GORGE251.file + ': ' + m.name + ' is missing'); return null; }
      SRC.gorge = g.scene; SRC.yuno = y && GORGE251.mods.every((m) => m.src !== 'yuno' || y.getObjectByName(m.name)) ? y : null;
      GORGE251.glb = true; GORGE251.yuno = !!SRC.yuno;
      return SRC;
    } catch (e) { console.warn('[gorge251] ' + GORGE251.file + ' not loaded: ' + (e && e.message)); return null; }
  })();
  return loadP;
}
export function detail251(tex) {
  if (!tex || !tex.image || DETAIL.tex) return;
  DETAIL.tex = tex;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 16;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(tex.image, 0, 0, 16, 16);
    const px = g.getImageData(0, 0, 16, 16).data;
    let s = 0;
    for (let i = 0; i < px.length; i += 4) s += (Math.pow(px[i] / 255, 2.2) + Math.pow(px[i + 1] / 255, 2.2) + Math.pow(px[i + 2] / 255, 2.2)) / 3;
    const m = s / (px.length / 4);
    DETAIL.mean = fin(m) && m > 0.01 ? m : 0.3;
  } catch (e) { DETAIL.mean = 0.3; }
}
function shrunk(map, size) {
  const img = map && map.image;
  if (!img || !(img.width > size) || typeof document === 'undefined') return map;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = Math.max(1, Math.round(size * img.height / img.width));
  const c = cv.getContext('2d');
  if (!c) return map;
  c.drawImage(img, 0, 0, cv.width, cv.height);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = map.colorSpace; t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.anisotropy = 2;
  t.name = (map.name || 'map') + ' ' + size;
  return t;
}
const NOISE = `
float h51(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float n51(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h51(i), h51(i + vec2(1.0, 0.0)), f.x), mix(h51(i + vec2(0.0, 1.0)), h51(i + 1.0), f.x), f.y); }`;
const MATS = new Map();
function wallMaterial(src, v, region, low) {
  const key = v + ':' + region;
  if (MATS.has(key)) return MATS.get(key);
  const c = src.clone(), M = GORGE251.mods[v], T = GORGE251.tint[region][v];
  c.name = M.name + ' Rock (gorge251 ' + region + ')';
  c.metalness = 0; c.roughness = 0.93;
  if (c.normalScale) c.normalScale.set(1.1, 1.1);
  if (low) { c.map = shrunk(c.map, 1024); c.normalMap = shrunk(c.normalMap, 512); }
  for (const k of ['map', 'normalMap']) if (c[k] && !low) c[k].anisotropy = 8;
  const tint = { value: new THREE.Vector3(T[0], T[1], T[2]) };
  const uR = { value: DETAIL.tex }, uK = { value: new THREE.Vector4(0.137, DETAIL.tex ? 1 / DETAIL.mean : 1, DETAIL.tex ? 1 : 0, GORGE251.hue[region] || 0) };
  c.onBeforeCompile = (sh) => {
    sh.uniforms.uTint51 = tint; sh.uniforms.uR51g = uR; sh.uniforms.uK51g = uK;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aG251;\nvarying vec3 vW51g;\nvarying vec4 vA51g;\nvarying float vNy51g;')
      .replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 w51 = vec4(transformed, 1.0); vec3 q51 = objectNormal;
#ifdef USE_INSTANCING
  w51 = instanceMatrix * w51; q51 = mat3(instanceMatrix) * q51;
#endif
  vW51g = (modelMatrix * w51).xyz; vNy51g = normalize(mat3(modelMatrix) * q51).y; vA51g = aG251; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uTint51;\nuniform sampler2D uR51g;\nuniform vec4 uK51g;\nvarying vec3 vW51g;\nvarying vec4 vA51g;\nvarying float vNy51g;\nfloat gDamp51 = 0.0;' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
{ vec3 wp = vW51g; float up = smoothstep(0.5, 0.82, vNy51g), steep = 1.0 - up;
  float wet51 = clamp(vA51g.x, 0.0, 1.0), top51 = vA51g.y, y051 = vA51g.w;
  vec3 c51 = diffuseColor.rgb * uTint51 * vA51g.z;
  if (uK51g.z > 0.5) {
    vec3 an = abs(normalize(cross(dFdx(wp), dFdy(wp)))); vec3 bw = pow(an, vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
    float s1 = uK51g.x, s2 = uK51g.x * 3.1;
    vec3 r1 = texture2D(uR51g, wp.zy * s1).rgb * bw.x + texture2D(uR51g, wp.xz * s1).rgb * bw.y + texture2D(uR51g, wp.xy * s1).rgb * bw.z;
    vec3 r2 = texture2D(uR51g, wp.zy * s2 + 0.37).rgb * bw.x + texture2D(uR51g, wp.xz * s2 + 0.37).rgb * bw.y + texture2D(uR51g, wp.xy * s2 + 0.37).rgb * bw.z;
    float l1 = dot(r1, vec3(0.333)) * uK51g.y, l2 = dot(r2, vec3(0.333)) * uK51g.y;
    c51 *= clamp(0.45 + 0.55 * l1, 0.45, 1.7) * clamp(0.55 + 0.45 * l2, 0.5, 1.6);
    // (by the gorge's own pieces: some of their rock's hue too)
    c51 *= mix(vec3(1.0), clamp(r1 / max(dot(r1, vec3(0.333)), 0.02), 0.5, 1.6), uK51g.w);
  }
  float m1 = n51(wp.xz * 0.045 + wp.y * 0.02) * 0.6 + n51(wp.xz * 0.13 + 7.0) * 0.4;
  c51 *= mix(vec3(0.86, 0.89, 0.95), vec3(1.1, 1.03, 0.92), smoothstep(0.3, 0.7, m1)) * (0.88 + 0.24 * n51(vec2(wp.x + wp.z, wp.y * 0.25) * 0.31));
  // seepage: dark streaks stretched down the face
  float st1 = n51(vec2(wp.x * 1.25 + 11.0, wp.y * 0.1)) * 0.5 + n51(vec2(wp.z * 1.25, wp.y * 0.1 + 3.0)) * 0.5;
  float st2 = n51(vec2(wp.x * 0.6 + 5.0, wp.y * 0.06 + 9.0)) * 0.5 + n51(vec2(wp.z * 0.6 + 2.0, wp.y * 0.06)) * 0.5;
  float seep = smoothstep(0.52, 0.78, st1) * steep;
  c51 *= 1.0 - (0.2 + 0.22 * wet51) * seep;
  // damp toward the foot: darker, a green-brown film just over the water / the floor
  float hf = wp.y - y051, dn = n51(wp.xz * 0.35 + 4.0) * 1.6 + st2 * 1.4;
  float damp = (1.0 - smoothstep(0.4 + dn, 3.2 + dn * 1.6, hf)) * wet51;
  c51 *= mix(1.0, 0.62, damp);
  float film = (1.0 - smoothstep(0.15, 1.1 + dn * 0.5, hf)) * wet51;
  c51 = mix(c51, vec3(0.035, 0.045, 0.022) * (0.7 + 0.6 * st1), film * 0.7);
  // fern-green staining in patches low on the damp steep faces
  float gn = n51(wp.xy * 0.55 + wp.z * 0.4 + 2.0) * 0.6 + n51(wp.zy * 1.7 + wp.x * 1.1) * 0.4;
  float green = smoothstep(0.5, 0.72, gn + seep * 0.15) * (1.0 - smoothstep(2.0, 7.5, hf)) * wet51 * steep;
  c51 = mix(c51, vec3(0.034, 0.046, 0.02) * (0.7 + 0.6 * n51(wp.xy * 4.0 + wp.z * 3.0)), green * 0.45);
  // lichen in pale patches, higher up
  float li = smoothstep(0.62, 0.8, n51(wp.xy * 1.3 + wp.z * 0.9) * 0.55 + n51(wp.zy * 3.7 + wp.x * 2.1) * 0.45);
  c51 = mix(c51, c51 * 0.75 + vec3(0.05, 0.055, 0.04), li * 0.5 * (1.0 - damp) * smoothstep(1.5, 5.0, hf));
  // moss and soil on the ledges: toward the lip and low in the damp
  float nt = smoothstep(top51 - 3.0, top51 - 0.3, wp.y);
  float mn = n51(wp.xz * 0.9 + 3.0) * 0.6 + n51(wp.xz * 3.1) * 0.4;
  float mo = up * smoothstep(0.38, 0.62, mn + nt * 0.4 + damp * 0.3) * (0.35 + 0.65 * max(nt, wet51 * (1.0 - smoothstep(1.0, 8.0, hf))));
  c51 = mix(c51, mix(vec3(0.026, 0.036, 0.014), vec3(0.055, 0.064, 0.027), n51(wp.xz * 5.0)), mo * 0.8);
  gDamp51 = clamp(damp * 0.8 + film * 0.4 + seep * wet51 * 0.5, 0.0, 1.0) * (1.0 - mo);
  diffuseColor.rgb = c51; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.58, gDamp51);');
  };
  c.customProgramCacheKey = () => 'gorge251-rock';
  MATS.set(key, c);
  return c;
}
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ'), MX = new THREE.Matrix4().makeScale(-1, 1, 1);
function batch(list, region, parent, low) {
  if (!list.length || !parent || !SRC.gorge) return null;
  const grp = new THREE.Group(), mir = new THREE.Group();
  grp.name = 'Gorge251 ' + region; mir.name = 'Gorge251 ' + region + ' (mirrored)';
  mir.scale.set(-1, 1, 1);
  grp.add(mir);
  let draws = 0, tris = 0, n = 0;
  for (let v = 0; v < GORGE251.mods.length; v++) {
    const M = GORGE251.mods[v], scene = SRC[M.src];
    if (!scene) continue;
    const node = scene.getObjectByName(M.name + (low ? 'Low' : '')) || scene.getObjectByName(M.name);
    if (!node) continue;
    let mesh = null;
    node.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
    if (!mesh) continue;
    const t = Math.round((mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count) / 3);
    for (const mirrored of [false, true]) {
      const L = list.filter((p) => p.v === v && !!p.mirror === mirrored);
      if (!L.length) continue;
      const mat = wallMaterial([mesh.material].flat()[0], v, region, low);
      const geo = new THREE.BufferGeometry();
      geo.index = mesh.geometry.index;
      for (const k of Object.keys(mesh.geometry.attributes)) geo.setAttribute(k, mesh.geometry.attributes[k]);
      const A = new Float32Array(L.length * 4);
      const im = new THREE.InstancedMesh(geo, mat, L.length);
      im.name = 'Gorge251 ' + M.name + (mirrored ? ' (mirrored)' : ''); im.castShadow = false; im.receiveShadow = true;
      im.userData.region = region;
      L.forEach((p, i) => {
        E3.set(-p.lean, p.yaw, p.roll, 'YXZ'); Q4.setFromEuler(E3);
        M4.compose(P3.set(p.x, p.y, p.z), Q4, S3.set(mirrored ? -p.sx : p.sx, p.sy, p.sz)).multiply(mesh.matrixWorld);
        if (mirrored) M4.premultiply(MX);
        im.setMatrixAt(i, M4);
        A[i * 4] = p.wet; A[i * 4 + 1] = p.top; A[i * 4 + 2] = p.tone; A[i * 4 + 3] = p.y0;
      });
      geo.setAttribute('aG251', new THREE.InstancedBufferAttribute(A, 4));
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere(); im.computeBoundingBox();
      (mirrored ? mir : grp).add(im);
      draws++; tris += t * L.length; n += L.length;
    }
  }
  if (!n) return null;
  parent.add(grp);
  grp.updateMatrixWorld(true);
  const N = GORGE251.n;
  N.drawsAdded += draws; N.tris += tris; N[region].added += n; N.low = !!low;
  return { group: grp, draws, tris, n };
}
export function dressValley251(d) {
  if (!GORGE251.on || !GORGE251.glb || !d || !d.ground || !d.groupFor) return null;
  const t0 = now();
  detail251(d.detail);
  const R = riverModules251(d.ground);
  const river = R.walls.concat(R.bases, R.scree);
  GORGE251.n.river.base = R.bases.length; GORGE251.n.river.scree = R.scree.length;
  let midZ = 0;
  for (const p of river) midZ += p.z / river.length;
  const out = { river: batch(river, 'river', d.groupFor(midZ), !!d.low), mods: { river } };
  GORGE251.n.ms += Math.round(now() - t0);
  return out;
}
export function dressRavine251(d) {
  if (!ravineOn251() || !d || !d.root || !d.ground) return null;
  const t0 = now();
  const L = ravineModules251(d.ground);
  const out = batch(L, 'ravine', d.root, !!d.low);
  GORGE251.n.ms += Math.round(now() - t0);
  return out ? { ...out, mods: L } : null;
}
export function pushGlsl251(ground) {
  if (!GORGE251.on || !GORGE251.glb) return '';
  const Z = pushZones251(ground), W = GORGE251.river.level;
  if (!Z.length) return '';
  let s = '\n{ // GORGE251 the drawn wall face set back behind the west river\'s modules\n  vec3 n51 = normalize(normal); float l51 = length(n51.xz), k51 = 0.0; vec2 d51; float a51, b51;\n';
  for (const [x, z, ax, az, hw] of Z) {
    s += `  d51 = position.xz - vec2(${f2(x)}, ${f2(z)}); a51 = abs(dot(d51, vec2(${f2(ax)}, ${f2(az)}))); b51 = dot(d51, vec2(${f2(az)}, ${f2(-ax)}));\n`;
    s += `  k51 = max(k51, (1.0 - smoothstep(${f2(hw * 0.9)}, ${f2(hw * 0.9 + 1.4)}, a51)) * step(-3.0, b51) * (1.0 - smoothstep(8.0, 10.0, b51)));\n`;
  }
  s += `  float e51 = mix(smoothstep(0.03, 0.22, 1.0 - n51.y), smoothstep(0.1, 0.55, 1.0 - n51.y), smoothstep(${f2(W + 2.0)}, ${f2(W + 4.0)}, position.y));\n`;
  s += `  if (l51 > 1e-3) transformed.xz -= n51.xz / l51 * ${f2(GORGE251.river.push)} * e51 * k51; }\n`;
  GORGE251.n.pushed = Z.length;
  return s;
}
