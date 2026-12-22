import { WEATHER, DUSK82, GRADE45, TREES149 } from './weather.js';
import { haze317, HAZE317 } from './desert285-glsl.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const off = !!Q && Q.get('look225') === '0';
export const LOOK225 = {
  on: off ? 0 : 1,
  fog: {
    mid: [0.06, 0.32, 0.72, 0.97], midTint: [0.6, 0.72, 0.74], veil: 0.28,
    ext: [0.8, 0.9, 1.02], extFrom: [0.08, 0.7], extK: 1,
  },
  air: { airSat: 0.22, airTint: [0.78, 0.95, 1.12], airValue: 0.65, airHaze: 0.28, keepFar: 0.05, keepFar149: 0.08 },
  lake: {
    wall: 2.5, top: [11, 9], base: [3.2, 2.2], bank: 1.3,
    crown: [0.28, 0.38, 0.2], under: [0.15, 0.17, 0.12], trunk: [0.07, 0.07, 0.06], bankC: [0.26, 0.34, 0.16],
    haze: [0.62, 0.7, 0.74], hazeK: 0.75,
    body: [0.85, 0.82, 0.95], absorb: 3.4,
  },
  shore: { u: [0.95, 1.02, 1.25], bed: 0.6, dark: 0.55, mud: [0.012, 0.011, 0.008], sheen: 0.35, lift: 0.04, fade: [28, 55], na: 160, nr: 9 },
  dusk: { fogCamp: 0x9a8b80, fogForest: 0x5f7180, hemiSky: 0x8a9ec8, shafts: 1.6, shade: [0.84, 0.97, 1.14], cool: [0.86, 0.95, 1.1],
    hold: 0.8, holdFade: [20, 32], haze: 0.28 },
  before: null,
};
if (Q && Q.get('l225') && LOOK225.on) {
  for (const part of Q.get('l225').split('|')) {
    const [path, val] = part.split(':');
    const keys = (path || '').split('.'), nums = (val || '').split(',').map(Number);
    if (keys.length !== 2 || !LOOK225[keys[0]] || !(keys[1] in LOOK225[keys[0]]) || !nums.every(Number.isFinite)) continue;
    const cur = LOOK225[keys[0]][keys[1]];
    LOOK225[keys[0]][keys[1]] = Array.isArray(cur) ? nums : nums[0];
  }
}
const f3 = (v) => (Number.isFinite(v) ? v : 0).toFixed(3);
const v3 = (a) => `vec3(${a.map(f3).join(', ')})`;
const sm = (a, b) => [a, Math.max(b, a + 1e-3)];
export function look225FogGLSL() {
  if (!LOOK225.on) return '';
  const F = LOOK225.fog, [m0, m1] = sm(F.mid[0], F.mid[1]), [m2, m3] = sm(F.mid[2], F.mid[3]), [e0, e1] = sm(F.extFrom[0], F.extFrom[1]);
  return `
  { // LOOK225 layered depth: the mid wood under darker, greener-blue, thinner air; the surface behind loses red first
    float l5M = smoothstep(${f3(m0)}, ${f3(m1)}, fogFactor) * (1.0 - smoothstep(${f3(m2)}, ${f3(m3)}, fogFactor));
    fogAir *= mix(vec3(1.0), ${haze317(v3(F.midTint), HAZE317.mid)}, l5M);
    gl_FragColor.rgb *= mix(vec3(1.0), ${haze317(v3(F.ext), HAZE317.ext)}, smoothstep(${f3(e0)}, ${f3(e1)}, fogFactor) * ${f3(F.extK)});
    fogFactor *= 1.0 - ${f3(F.veil)} * l5M;
  }`;
}
export function look225LakeGLSL(L, fog) {
  if (!LOOK225.on || !L || !fog) return '';
  const K = LOOK225.lake, R = L.r + K.wall;
  const fogC = Math.pow(-Math.log(1 - fog.end), 1 / fog.shape);
  const hz = (e) => `
              float ${e} = max(d5 - ${f3(fog.start)}, 0.0) * l5K;
              ${e} = 1.0 - exp(-pow(${e}, ${f3(fog.shape)}));`;
  return `
          { // LOOK225 the mirrored shore: a ring wall ${f3(R)} m round the lake's centre along this point's reflected ray
            vec2 l5O = wp - vec2(${f3(L.x)}, ${f3(L.z)});
            float l5Hl = max(length(rw.xz), 1e-3);
            vec2 l5D = rw.xz / l5Hl;
            float l5B = dot(l5O, l5D), l5C = dot(l5O, l5O) - ${f3(R * R)};
            float l5T = max(-l5B + sqrt(max(l5B * l5B - l5C, 0.0)), 0.4);
            vec2 l5Hit = l5O + l5D * l5T;
            float l5A = atan(l5Hit.y, l5Hit.x);
            float l5Y = l5T * rw.y / l5Hl;
            float l5Soft = 0.15 + l5T * 0.02 + fwidth(l5Y);
            float l5Top = ${f3(K.top[0])} + ${f3(K.top[1])} * (l218n(vec2(l5A * 7.0, 2.0)) * 0.6 + l218n(vec2(l5A * 29.0, 4.0)) * 0.4);
            float l5Base = ${f3(K.base[0])} + ${f3(K.base[1])} * l218n(vec2(l5A * 11.0, 6.0));
            // trunks: a few, of uneven width (two noise scales), in the zone under the crowns
            float l5Tr = smoothstep(0.62, 0.8, l218n(vec2(l5A * 26.0, 9.0))) * 0.7 + smoothstep(0.7, 0.85, l218n(vec2(l5A * 61.0, 3.0))) * 0.5;
            float l5L = dot(hz, vec3(0.2126, 0.7152, 0.0722)); // the air's light level (the colours below are its share)
            vec3 l5Low = mix(${v3(K.under)}, ${v3(K.trunk)}, min(l5Tr, 1.0)) * l5L;
            vec3 l5Cr = ${v3(K.crown)} * l5L * (0.62 + 0.7 * l218n(vec2(l5A * 40.0, l5Y * 0.5)) * smoothstep(${f3(K.base[0])}, ${f3(K.top[0])}, l5Y));
            // the shore's foot: lit undergrowth (ferns, sedge) up to bank m, a little uneven
            float l5Bk = ${f3(K.bank)} * (0.6 + 0.8 * l218n(vec2(l5A * 17.0, 7.0)));
            vec3 l5W = mix(${v3(K.bankC)} * l5L * (0.75 + 0.5 * l218n(vec2(l5A * 90.0, 1.0))), l5Low, smoothstep(l5Bk - 0.2, l5Bk + 0.2, l5Y));
            l5W = mix(l5W, l5Cr, smoothstep(l5Base - l5Soft, l5Base + l5Soft, l5Y));
            #ifdef USE_FOG
            { // the haze of the mirrored path past this point (the fog chunk adds the camera -> water part)
              float l5K = ${f3(fogC)} / max(fogFar - 6.0 - ${f3(fog.start)}, 1.0);
              float d5 = dist;${hz('l5H0')}
              d5 = dist + sqrt(l5T * l5T + l5Y * l5Y);${hz('l5H1')}
              float l5H = clamp(1.0 - (1.0 - l5H1) / max(1.0 - l5H0, 1e-3), 0.0, 1.0);
              l5W = mix(l5W, fogGrade(fogColor, rw) * ${v3(K.haze)}, l5H * ${f3(K.hazeK)});
            }
            #endif
            refl = mix(l5W, sky, smoothstep(l5Top - l5Soft * 2.0, l5Top + l5Soft * 2.0, l5Y));
          }`;
}
export function look225LakeBodyGLSL() {
  return LOOK225.on ? `
            bodyC *= ${v3(LOOK225.lake.body)}; aBody = 1.0 - exp(-dep * ${f3(LOOK225.lake.absorb)}); // LOOK225 the body less green, the shelf less see-through` : '';
}
export function look225Shore(THREE, L, shoreR, groundY) {
  if (!LOOK225.on || !L || !Number.isFinite(L.W) || typeof shoreR !== 'function' || typeof groundY !== 'function') return null;
  const S = LOOK225.shore, NA = Math.max(16, S.na | 0), NR = Math.max(2, S.nr | 0);
  const us = [0, 0.3, 0.55, 0.75, 0.88];
  for (let j = 0; j <= NR; j++) us.push(S.u[0] + (S.u[2] - S.u[0]) * (j / NR));
  const NU = us.length;
  const pos = new Float32Array(NU * NA * 3), wet = new Float32Array(NU * NA);
  const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < NU; j++) {
    const u = us[j];
    for (let i = 0; i < NA; i++) {
      const a = (i / NA) * Math.PI * 2, R = shoreR(a), x = L.x + Math.cos(a) * R * u, z = L.z + Math.sin(a) * R * u, k = j * NA + i;
      const gy = groundY(x, z);
      pos[k * 3] = x; pos[k * 3 + 1] = (Number.isFinite(gy) ? gy : L.W - 0.3) + S.lift; pos[k * 3 + 2] = z;
      const reach = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(a * 5 + 1.3) * Math.sin(a * 11 + 0.4));
      const uo = S.u[1] + (S.u[2] - S.u[1]) * reach;
      const w = j === NU - 1 ? 0 : u <= S.u[1] ? S.bed + (1 - S.bed) * ss(0.8, S.u[1], u) : 1 - ss(S.u[1], uo, u);
      wet[k] = Number.isFinite(w) ? w : 0;
    }
  }
  const NR1 = NU - 1;
  const idx = [];
  for (let j = 0; j < NR1; j++) for (let i = 0; i < NA; i++) {
    const a = j * NA + i, b = j * NA + (i + 1) % NA, c = a + NA, d = b + NA;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1));
  g.setIndex(idx);
  g.computeBoundingSphere();
  const [f0, f1] = sm(S.fade[0], S.fade[1]);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `attribute float aWet; varying float vWet; varying vec3 vWp;
      void main() { vWet = aWet; vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying float vWet; varying vec3 vWp;
      void main() {
        vec3 v = cameraPosition - vWp; float d = length(v);
        float gr = pow(1.0 - clamp(v.y / max(d, 1e-3), 0.0, 1.0), 5.0);
        float fk = vWet * (1.0 - smoothstep(${f3(f0)}, ${f3(f1)}, d));
        float a = fk * ${f3(S.dark)};
        if (a < 0.002) discard;
        // result = ground x (1 - a) + mud x a + sheen: wet mud, and a sky sheen at grazing angles (src x a = the sum)
        gl_FragColor = vec4(${v3(S.mud)} + vec3(0.05, 0.06, 0.07) * gr * ${f3(S.sheen)} * fk / a, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  mat.name = 'Shore225';
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'Shore225';
  mesh.renderOrder = -0.5;
  mesh.userData.keep218 = true;
  return mesh;
}
function applyTables() {
  if (!LOOK225.on) return;
  const D = LOOK225.dusk, A = LOOK225.air, pd = WEATHER.presets.dusk, wd = DUSK82.wx && DUSK82.wx.dusk;
  LOOK225.before = {
    dusk: pd ? { fogCamp: pd.fogCamp, fogForest: pd.fogForest, hemiSky: pd.hemiSky, shafts: pd.shafts, shade: pd.grade && pd.grade.shade && pd.grade.shade.slice() } : null,
    cool: DUSK82.haze.cool.slice(), haze: DUSK82.haze.amount,
    air: { airSat: GRADE45.airSat, airTint: GRADE45.airTint.slice(), airValue: GRADE45.airValue, airHaze: GRADE45.airHaze,
      keepFar149: TREES149.shaft.keepFar } };
  for (const o of [pd, wd]) {
    if (!o) continue;
    o.fogCamp = D.fogCamp; o.fogForest = D.fogForest; o.hemiSky = D.hemiSky; o.shafts = D.shafts;
    if (o.grade) o.grade.shade = D.shade.slice();
  }
  DUSK82.haze.cool = D.cool.slice(); DUSK82.haze.amount = D.haze;
  GRADE45.airSat = A.airSat; GRADE45.airTint = A.airTint.slice(); GRADE45.airValue = A.airValue; GRADE45.airHaze = A.airHaze;
  TREES149.shaft.keepFar = A.keepFar149;
}
applyTables();
export function look225Post(air93, veil161) {
  if (!LOOK225.on || !air93 || !veil161) return false;
  const A = LOOK225.air, D = LOOK225.dusk;
  if (LOOK225.before) Object.assign(LOOK225.before, { keepFar: air93.keepFar, hold: veil161.hold, holdFade: veil161.holdFade.slice() });
  air93.keepFar = A.keepFar;
  veil161.hold = D.hold; veil161.holdFade = D.holdFade.slice();
  return true;
}
if (typeof window !== 'undefined') window.__look225 = LOOK225;
