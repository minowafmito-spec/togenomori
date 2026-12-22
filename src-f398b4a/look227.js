import { LOOK226 } from './look226.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const off = !!Q && Q.get('look227') === '0';
export const LOOK227 = {
  on: off ? 0 : 1,
  bed: {
    url: 'assets/textures/lake-bed.jpg', tile: 0.85, tile2: 2.1, mix2: 0.6,
    u: [0.55, 0.68, 1.24], fade: [-0.06, 0.025], edge: 0.7,
    wet: [1, 0.97, 0.9], wetAir: [1.05, 1.02, 0.95],
    lift: 0.03, na: 192, nr: 24,
  },
  air: { keepDusk: 0.1 },
  lake: { sigma: 2.0 },
  mirror: { gap: 0.8, mass: 0.85, sunLit: 2.2, swell: 0.035, swellFade: [0.03, 0.09], swellSpeed: 0.55, low: 0.4 },
  dusk: { glow: 0.12, sun: [0.3, 0.5] },
  before: null,
};
if (Q && Q.get('l227') && LOOK227.on) {
  for (const part of Q.get('l227').split('|')) {
    const [path, val] = part.split(':');
    const keys = (path || '').split('.'), nums = (val || '').split(',').map(Number);
    if (keys.length !== 2 || !LOOK227[keys[0]] || !(keys[1] in LOOK227[keys[0]]) || !nums.every(Number.isFinite)) continue;
    const cur = LOOK227[keys[0]][keys[1]];
    if (typeof cur === 'string') continue;
    LOOK227[keys[0]][keys[1]] = Array.isArray(cur) ? nums : nums[0];
  }
}
const num = (v, d) => (Number.isFinite(+v) ? +v : d);
const arr = (a, i, d) => num(Array.isArray(a) ? a[i] : NaN, d);
const f3 = (v) => num(v, 0).toFixed(3);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };
const vec4 = () => ({ x: 0, y: 0, z: 0, w: 0, isVector4: true, set(a, b, c, d) { this.x = a; this.y = b; this.z = c; this.w = d; return this; } });
const live = (fn) => { const v = vec4(); return { get value() { return fn(v); }, set value(x) {   } }; };
export const LOOK227_U = {
  uL227m: live((v) => { const M = LOOK227.mirror; return v.set(clamp(num(M.gap, 0), 0, 1), clamp(num(M.mass, 0), 0, 1), clamp(num(M.sunLit, 0), 0, 3), clamp(num(M.swell, 0), 0, 0.1)); }),
  uL227s: live((v) => { const M = LOOK227.mirror, a = Math.max(1e-4, arr(M.swellFade, 0, 0.03)); return v.set(a, Math.max(a + 1e-4, arr(M.swellFade, 1, 0.09)), clamp(num(M.swellSpeed, 0.5), 0, 5), clamp(num(LOOK227.dusk.glow, 0), 0, 1)); }),
  uL227d: live((v) => { const a = arr(LOOK227.dusk.sun, 0, 0.3); return v.set(a, Math.max(a + 1e-3, arr(LOOK227.dusk.sun, 1, 0.5)), 0, 0); }),
};
function applyTables() {
  if (!LOOK227.on || !LOOK226 || !LOOK226.air) return;
  LOOK227.before = { keepDusk: LOOK226.air.keepDusk, sigma: LOOK226.lake && LOOK226.lake.sigma };
  LOOK226.air.keepDusk = clamp(num(LOOK227.air.keepDusk, LOOK226.air.keepDusk), 0, 1);
  if (LOOK226.lake) LOOK226.lake.sigma = Math.max(0, num(LOOK227.lake.sigma, LOOK226.lake.sigma));
}
applyTables();
function insertAt(src, marker, text, after = false) {
  const i = typeof marker === 'string' ? src.indexOf(marker) : -1;
  if (i < 0) return null;
  const j = after ? i + marker.length : i;
  return src.slice(0, j) + text + src.slice(j);
}
export const L227_SWELL = `
            { // LOOK227 slow long-crested swells: the mirrored shore wavers
              float s7F = uL227m.w * (1.0 - smoothstep(uL227s.x, uL227s.y, fp));
              if (s7F > 1e-5) {
                float s7T = uT218 * uL227s.z;
                vec2 s7D1 = vec2(0.83, 0.56), s7D2 = vec2(-0.38, 0.92), s7D3 = vec2(0.97, -0.26);
                g += s7F * (s7D1 * cos(dot(wp, s7D1) * 2.4 - s7T * 1.9) * 0.55
                  + s7D2 * cos(dot(wp, s7D2) * 3.7 - s7T * 2.3 + 1.7) * 0.3
                  + s7D3 * cos(dot(wp, s7D3) * 5.3 - s7T * 3.1 + 4.1) * 0.15);
              }
            }`;
export const l227CrownGLSL = (low) => `
            { // LOOK227 the mirrored crowns: leaf masses, sky gaps, lit where the far shore faces the sun
              float c7M = smoothstep(l5Base - l5Soft, l5Base + l5Soft + 0.6, l5Y) * (1.0 - smoothstep(l5Top - l5Soft * 2.0, l5Top + l5Soft * 2.0, l5Y));
              float c7Ma = l218n(vec2(l5A * 23.0, l5Y * 0.32)) * 0.65 + l218n(vec2(l5A * 57.0, l5Y * 0.8 + 3.0)) * 0.35;
              l5W *= 1.0 + uL227m.y * (c7Ma - 0.5) * 1.6 * c7M${low ? ` * ${f3(clamp(num(LOOK227.mirror.low, 1), 0, 1))}` : ''};
              float c7Aa = 1.0 - smoothstep(0.25, 0.8, fwidth(l5A * 80.0) + fwidth(l5Y));
              float c7G = smoothstep(0.7, 0.9, l218n(vec2(l5A * 80.0, l5Y * 1.1 + 11.0))) * smoothstep(0.35, 0.75, (l5Y - l5Base) / max(l5Top - l5Base, 0.5));
              #if NUM_DIR_LIGHTS > 0
                vec3 c7S = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
                float c7L = max(dot(-normalize(l5Hit), normalize(c7S.xz + vec2(1e-4, 0.0))), 0.0) * smoothstep(-0.05, 0.25, c7S.y);
                vec3 c7C = directionalLights[0].color;
                l5W *= 1.0 + uL227m.z${low ? ` * ${f3(clamp(num(LOOK227.mirror.low, 1), 0, 1))}` : ''} * c7L * c7M * c7C / max(dot(c7C, vec3(0.2126, 0.7152, 0.0722)), 1e-3) * (0.6 + 0.4 * c7Ma);
              #endif
              l5W = mix(l5W, sky * 0.8, uL227m.x * c7G * c7M * c7Aa);
            }
            `;
export const L227_DUSK = `
            #if NUM_DIR_LIGHTS > 0
            { // LOOK227 dusk: the mirrored sky glows warm toward the low sun
              vec3 d7S = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
              float d7K = (1.0 - smoothstep(uL227d.x, uL227d.y, d7S.y)) * uL227s.w;
              if (d7K > 1e-4) {
                float d7W = 1.0 - smoothstep(0.1, 0.5, length(refl - sky) / max(length(sky), 1e-3));
                float d7C = max(dot(normalize(rw.xz + vec2(1e-4, 0.0)), normalize(d7S.xz + vec2(1e-4, 0.0))), 0.0);
                refl += directionalLights[0].color * d7K * d7W * pow(d7C, 3.0) * (1.0 - smoothstep(0.0, 0.5, rw.y));
              }
            }
            #endif
            `;
const CROWN_MARK = 'refl = mix(l5W, sky, smoothstep(l5Top';
export function look227Lake(shader, level) {
  if (!LOOK227.on || !shader || typeof shader.fragmentShader !== 'string' || !shader.uniforms) return false;
  let s = shader.fragmentShader;
  s = insertAt(s, 'g -= r80Rings(wp, uR80.y, fp);', L227_SWELL, true);
  if (s) s = insertAt(s, 'float dep = max(vD218, 0.0);', L227_DUSK);
  if (!s) return false;
  const c = insertAt(s, CROWN_MARK, l227CrownGLSL(level === 'low'));
  if (c) s = c;
  shader.fragmentShader = 'uniform vec4 uL227m, uL227s, uL227d;\n' + s;
  for (const k of ['uL227m', 'uL227s', 'uL227d']) shader.uniforms[k] = LOOK227_U[k];
  return true;
}
export function bedRings227(L, shoreR, groundY) {
  const B = LOOK227.bed, NA = Math.max(16, num(B.na, 192) | 0), NR = Math.max(2, num(B.nr, 24) | 0);
  const u0 = arr(B.u, 0, 0.55), u1 = Math.max(u0 + 1e-3, arr(B.u, 1, 0.68)), u2 = Math.max(u1 + 1e-3, arr(B.u, 2, 1.24));
  const fa = arr(B.fade, 0, -0.06), fb = Math.max(fa + 1e-3, arr(B.fade, 1, 0.025)), lift = num(B.lift, 0.03);
  const pos = new Float32Array((NR + 1) * NA * 3), share = new Float32Array((NR + 1) * NA);
  for (let j = 0; j <= NR; j++) {
    const u = u0 + (u2 - u0) * (j / NR);
    for (let i = 0; i < NA; i++) {
      const a = (i / NA) * Math.PI * 2, R = num(shoreR(a), L.r), x = L.x + Math.cos(a) * R * u, z = L.z + Math.sin(a) * R * u, k = j * NA + i;
      const gy = groundY(x, z), ok = Number.isFinite(gy);
      pos[k * 3] = x; pos[k * 3 + 1] = (ok ? gy : L.W - 0.5) + lift; pos[k * 3 + 2] = z;
      const w = ok ? ss(fa, fb, L.W - gy) * ss(u0, u1, u) : 0;
      share[k] = j === 0 || j === NR ? 0 : Number.isFinite(w) ? w : 0;
    }
  }
  const idx = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) {
    const a = j * NA + i, b = j * NA + (i + 1) % NA, c = a + NA, d = b + NA;
    if (share[a] + share[b] + share[c] + share[d] <= 0) continue;
    idx.push(a, b, c, b, d, c);
  }
  return { pos, share, idx };
}
export const bedFragGLSL = () => {
  const B = LOOK227.bed, t1 = 1 / Math.max(0.05, num(B.tile, 0.85)), t2 = 1 / Math.max(0.05, num(B.tile2, 2.1));
  return `{ // LOOK227 the lake bed: two turned samples mixed by a slow noise, wet and darker, thinning out at the waterline
          vec2 b7P = vXz227;
          vec3 b7A = texture2D(tBed227, b7P * ${f3(t1)}).rgb;
          vec3 b7B = texture2D(tBed227, mat2(0.8, -0.6, 0.6, 0.8) * b7P * ${f3(t2)} + vec2(0.37, 0.71)).rgb;
          vec2 b7I = floor(b7P * 0.45), b7F = fract(b7P * 0.45); b7F = b7F * b7F * (3.0 - 2.0 * b7F);
          float b7N = mix(mix(b7h(b7I), b7h(b7I + vec2(1.0, 0.0)), b7F.x), mix(b7h(b7I + vec2(0.0, 1.0)), b7h(b7I + vec2(1.0, 1.0)), b7F.x), b7F.y);
          vec3 b7T = mix(b7A, b7B, smoothstep(0.25, 0.75, b7N) * ${f3(clamp(num(B.mix2, 0.6), 0, 1))});
          float b7Lum = dot(b7T, vec3(0.2126, 0.7152, 0.0722));
          float b7Sub = smoothstep(0.0, ${f3(Math.max(0.01, arr(B.fade, 1, 0.025) - arr(B.fade, 0, -0.06)))}, vWd227);
          diffuseColor.rgb *= b7T * mix(${v3(B.wetAir, [0.8, 0.78, 0.72])}, ${v3(B.wet, [0.62, 0.6, 0.52])}, b7Sub);
          // pebbles (the brighter texels) stay to the edge, the silt between them goes first
          float b7E = ${f3(clamp(num(B.edge, 0.7), 0, 1))};
          diffuseColor.a *= clamp(vBed227 * (1.0 + b7E) - b7E * (1.0 - smoothstep(0.03, 0.12, b7Lum)), 0.0, 1.0);
        }`;
};
function v3(a, d) { return `vec3(${[0, 1, 2].map((i) => f3(arr(a, i, d[i]))).join(', ')})`; }
export function look227Bed(THREE, L, shoreR, groundY) {
  if (!LOOK227.on || !THREE || !L || !Number.isFinite(L.W) || !Number.isFinite(L.x) || !Number.isFinite(L.z)
    || typeof shoreR !== 'function' || typeof groundY !== 'function') return null;
  const { pos, share, idx } = bedRings227(L, shoreR, groundY);
  if (!idx.length) return null;
  const depth = new Float32Array(share.length);
  for (let k = 0; k < share.length; k++) { const d = L.W - (pos[k * 3 + 1] - num(LOOK227.bed.lift, 0.03)); depth[k] = Number.isFinite(d) ? d : 0; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aBed227', new THREE.BufferAttribute(share, 1));
  g.setAttribute('aWd227', new THREE.BufferAttribute(depth, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  mat.name = 'Bed227';
  mat.userData.noWx = true;
  const uTex = { value: null };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.tBed227 = uTex;
    shader.vertexShader = 'attribute float aBed227, aWd227; varying float vBed227, vWd227; varying vec2 vXz227;\n'
      + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vBed227 = aBed227; vWd227 = aWd227; vXz227 = (modelMatrix * vec4(transformed, 1.0)).xz;`);
    shader.fragmentShader = `uniform sampler2D tBed227; varying float vBed227, vWd227; varying vec2 vXz227;
      float b7h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      ` + shader.fragmentShader.replace('#include <map_fragment>', bedFragGLSL());
  };
  mat.customProgramCacheKey = () => 'bed227';
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'Bed227';
  mesh.renderOrder = -0.45;
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.userData.keep218 = true;
  mesh.visible = false;
  if (typeof document !== 'undefined' && THREE.TextureLoader) {
    new THREE.TextureLoader().load(LOOK227.bed.url, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      uTex.value = t;
      mesh.visible = true;
    }, undefined, () => console.warn('[look227] the lake bed photo did not load: no bed layer'));
  }
  return mesh;
}
if (typeof window !== 'undefined') window.__look227 = LOOK227;
