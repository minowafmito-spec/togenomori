import * as THREE from 'three';
import { SKY353, SKY353_UNIFORMS, SKY353_REF, sky353GLSL } from './sky353.js';
export const SKY49 = {
  on: 1,
  gradK: 3.2, cap: 0.92, scale: 2.2, edgeK: 2.6,
  rayK: 0.12, bandH: 0.16, bandBack: 0.3,
  mieG: [0.76, 0.97], disc: [0.99985, 0.99996],
  capSoft: 0.35,
  warp: 1.1, soft: 0.12, thick: 0.22, step: 0.3, coreDark: 0.45, ambZen: 0.3,
  sunLit: 0.5, silverPow: 10, silverK: 0.9, sunThin: 0.35,
  fadeFrom: [0.015, 0.14], aerial: 9, aerK: 0.85,
  drift: [0.006, 0.0024],
  altoScale: 3.6, altoStretch: 2.0, altoCover: [0.58, 0.8], altoFrom: [0.1, 0.35], altoSpeed: 0.6,
  overScale: 0.7, overDrift: 2.0, overZen: [0.78, 1.12],
  shaftSky: 0.3, liftSky: 0.4,
};
export const SKY49_UNIFORMS = {
  uS49On: { value: SKY49.on },
  uS49Shape: { value: new THREE.Vector4(SKY49.gradK, SKY49.cap, SKY49.scale, SKY49.edgeK) },
  uS49Gain: { value: 1 },
  uS49Haze: { value: 0.07 },
  uS49Zen: { value: new THREE.Vector3(0.045, 0.115, 0.34) },
  uS49Hor: { value: new THREE.Vector3(0.3, 0.38, 0.48) },
  uS49CLit: { value: new THREE.Vector3(0.92, 0.9, 0.86) },
  uS49CShade: { value: new THREE.Vector3(0.3, 0.33, 0.39) },
  uS49Band: { value: new THREE.Vector4(1, 0.85, 0.7, 0.05) },
  uS49Sun: { value: new THREE.Vector4(1, 0.92, 0.8, 1) },
  uS49Glow: { value: new THREE.Vector4(0.6, 1.5, 8, 0) },
  uS49Cloud: { value: new THREE.Vector4(0.35, 0.95, 1, 0.35) },
  uS49Over: { value: new THREE.Vector4(0.4, 0.42, 0.44, 0) },
  uS49Flash: { value: new THREE.Vector4(0, 1, 0, 2) },
  uS111: { value: new THREE.Vector4(1, 0, 0, 0) },
};
export const SKY111 = {
  on: 1,
  scale: 1.3, warp: 1.15,
  detail: [3.1, 2.3], churn: [0.03, -0.02], detK: 0.26, detFade: [0.15, 0.5],
  soft: 0.07, aa: 1.6, thick: 0.17,
  step: 0.3, edgeK: 3.2, bumpStep: 0.22, bumpK: 2.6, bumpW: 0.36,
  under: [0.08, 0.55], coreDark: 0.6, ambZen: 0.35,
  sunLit: 0.15, silverPow: 12, silverK: 1.1, sunThin: 0.3,
  aerial: 7.5, aerK: 0.9,
  cs: { size: 60, soft: 0.2, warp: 0.85, minSunY: 0.12 },
};
if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('sky111') === '0') SKY111.on = 0;
export const CS111_U = {
  a: { x: 0, y: 0.55, z: SKY111.cs.soft, w: 1 },
  b: { x: 0, y: 0, z: SKY111.cs.size, w: 0 },
  off: [0, 0],
};
const CS111_WIND = (() => { const x = SKY49.drift[0], z = SKY49.drift[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; })();
export function cs111GLSL() {
  const C = SKY111.cs, f = (v) => Number(v).toFixed(4);
  return `
uniform vec4 uCs111A, uCs111B;
float cs111h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cs111n(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(cs111h(i), cs111h(i + vec2(1.0, 0.0)), u.x), mix(cs111h(i + vec2(0.0, 1.0)), cs111h(i + vec2(1.0, 1.0)), u.x), u.y);
}
float cs111Sun(vec3 wp, vec3 sunW) {
  if (uCs111A.x < 0.001) return 1.0;
  vec2 az = normalize(sunW.xz + vec2(1e-5, 0.0));
  vec2 q = wp.xz - az * (length(sunW.xz) / max(sunW.y, ${f(C.minSunY)})) * wp.y + uCs111B.xy;
  q = vec2(dot(q, az) / max(uCs111A.w, 1.0), dot(q, vec2(-az.y, az.x))) / max(uCs111B.z, 1.0);
  float wn = cs111n(q * 0.47 + 3.7) - 0.5;
  q += vec2(wn, -wn * 0.7) * ${f(C.warp)};
  float n = cs111n(q) * 0.62 + cs111n(mat2(0.8, -0.6, 0.6, 0.8) * q * 2.3 + 5.2) * 0.38;
  return 1.0 - clamp(uCs111A.x, 0.0, 0.95) * smoothstep(uCs111A.y, uCs111A.y + uCs111A.z, n);
}
`;
}
const cs111fr = (v) => v - Math.floor(v);
function cs111hJ(x, y) {
  let a = cs111fr(x * 0.1031), b = cs111fr(y * 0.1031), c = cs111fr(x * 0.1031);
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  a += d; b += d; c += d;
  return cs111fr((a + b) * c);
}
function cs111nJ(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = cs111hJ(ix, iy), b = cs111hJ(ix + 1, iy), c = cs111hJ(ix, iy + 1), e = cs111hJ(ix + 1, iy + 1);
  return (a + (b - a) * ux) + ((c + (e - c) * ux) - (a + (b - a) * ux)) * uy;
}
export function cs111At(x, y, z, sun) {
  const A = CS111_U.a, B = CS111_U.b;
  if (!(A.x >= 0.001) || !sun) return 1;
  const sl = Math.hypot(sun[0], sun[1], sun[2]) || 1;
  const sx = sun[0] / sl, sy = sun[1] / sl, sz = sun[2] / sl;
  const hl = Math.hypot(sx + 1e-5, sz) || 1, ax = (sx + 1e-5) / hl, azz = sz / hl;
  const k = Math.hypot(sx, sz) / Math.max(sy, SKY111.cs.minSunY) * y;
  const qx0 = x - ax * k + B.x, qz0 = z - azz * k + B.y;
  const cell = Math.max(B.z, 1);
  let qx = (qx0 * ax + qz0 * azz) / Math.max(A.w, 1) / cell, qy = (qx0 * -azz + qz0 * ax) / cell;
  const wn = cs111nJ(qx * 0.47 + 3.7, qy * 0.47 + 3.7) - 0.5;
  qx += wn * SKY111.cs.warp; qy += -wn * 0.7 * SKY111.cs.warp;
  const n = cs111nJ(qx, qy) * 0.62 + cs111nJ((0.8 * qx + 0.6 * qy) * 2.3 + 5.2, (-0.6 * qx + 0.8 * qy) * 2.3 + 5.2) * 0.38;
  const t = Math.min(1, Math.max(0, (n - A.y) / Math.max(A.z, 1e-3))), s = t * t * (3 - 2 * t);
  const r = 1 - Math.min(0.95, Math.max(0, A.x)) * s;
  return Number.isFinite(r) ? r : 1;
}
export function installCloudShadow111() {
  const SC = THREE.ShaderChunk;
  if (SC.lights_pars_begin.includes('cs111Get')) return true;
  const lfb = SC.lights_fragment_begin;
  const i0 = lfb.indexOf('getDirectionalLightInfo( directionalLight, directLight );');
  const i1 = i0 < 0 ? -1 : lfb.indexOf('RE_Direct(', i0);
  if (i1 < 0) { console.warn('[sky] SKY111: lights_fragment_begin changed, no cloud shadows'); return false; }
  SC.lights_pars_begin += cs111GLSL() + `
float cs111K = -1.0;
float cs111Get(vec3 viewPos) {
#if NUM_DIR_LIGHTS == 1
  if (cs111K < 0.0) cs111K = cs111Sun(cameraPosition + (vec4(viewPos, 0.0) * viewMatrix).xyz, normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz));
  return cs111K;
#else
  return 1.0;
#endif
}
`;
  SC.lights_fragment_begin = lfb.slice(0, i1) + `
		#if NUM_DIR_LIGHTS == 1
		directLight.color *= cs111Get( geometryPosition );
		#endif
		` + lfb.slice(i1);
  const add = (u) => { if (u && !u.uCs111A) { u.uCs111A = { value: CS111_U.a }; u.uCs111B = { value: CS111_U.b }; } };
  for (const k of ['standard', 'physical', 'lambert', 'phong', 'toon']) add(THREE.ShaderLib[k] && THREE.ShaderLib[k].uniforms);
  add(THREE.UniformsLib && THREE.UniformsLib.lights);
  return true;
}
export function updateCloudShadow111(live, dt) {
  const A = CS111_U.a, B = CS111_U.b, c = live && live.sky111 && live.sky111.cs;
  const ok = SKY111.on && Array.isArray(c);
  const depth = ok ? c[0] : 0;
  A.x = Number.isFinite(depth) ? Math.max(0, depth) : 0;
  if (!ok) return;
  A.y = Number.isFinite(c[1]) ? c[1] : 0.55; A.z = SKY111.cs.soft; A.w = Number.isFinite(c[2]) ? Math.max(1, c[2]) : 1;
  const v = Number.isFinite(c[3]) ? c[3] : 0, s = Math.max(0, Math.min(Number(dt) || 0, 0.5)) * v;
  const o = CS111_U.off;
  o[0] += CS111_WIND[0] * s; o[1] += CS111_WIND[1] * s;
  if (Math.abs(o[0]) > 2e4 || Math.abs(o[1]) > 2e4) { o[0] = 0; o[1] = 0; }
  B.x = o[0]; B.y = o[1]; B.z = SKY111.cs.size;
}
export function setSky111(v) {
  SKY111.on = v ? 1 : 0;
  SKY49_UNIFORMS.uS111.value.x = SKY111.on;
  if (!SKY111.on) CS111_U.a.x = 0;
  return SKY111.on;
}
export function applySky49(live) {
  const U = SKY49_UNIFORMS, s = live && live.sky49;
  U.uS49On.value = SKY49.on ? 1 : 0;
  U.uS49Shape.value.set(SKY49.gradK, SKY49.cap, SKY49.scale, SKY49.edgeK);
  U.uS111.value.x = SKY111.on ? 1 : 0;
  if (!s) return;
  U.uS49Gain.value = s.gain / Math.max(0.05, live.exposure || 1);
  U.uS49Haze.value = Math.max(0.005, s.haze);
  U.uS49Zen.value.set(...s.zen); U.uS49Hor.value.set(...s.hor);
  U.uS49CLit.value.set(...s.cloudLit); U.uS49CShade.value.set(...s.cloudShade);
  U.uS49Band.value.set(...s.band); U.uS49Sun.value.set(...s.sun); U.uS49Glow.value.set(...s.glow);
  U.uS49Cloud.value.set(...s.cloud); U.uS49Over.value.set(...s.over);
  const t = SKY111.on && live.sky111;
  if (t) {
    if (Array.isArray(t.cloud)) { U.uS49Cloud.value.x = t.cloud[0]; U.uS49Cloud.value.y = t.cloud[1]; }
    if (Array.isArray(t.cloudLit)) U.uS49CLit.value.set(...t.cloudLit);
    if (Array.isArray(t.cloudShade)) U.uS49CShade.value.set(...t.cloudShade);
    U.uS111.value.y = Number.isFinite(t.dark) ? Math.min(0.95, Math.max(0, t.dark)) : 0;
  }
}
export function setSky49(v) {
  SKY49.on = v ? 1 : 0;
  SKY49_UNIFORMS.uS49On.value = SKY49.on;
  return SKY49.on;
}
if (typeof window !== 'undefined') {
  window.__sky49 = (v) => (v === undefined ? SKY49.on : setSky49(v));
  window.SKY49 = SKY49;
  window.__sky111 = (v) => (v === undefined ? SKY111.on : setSky111(v));
  window.SKY111 = SKY111;
  window.__cs111 = CS111_U;
  window.__cs111At = (x, y, z, sun) => cs111At(x, y, z, sun);
}
export function sky49GLSL(dome = false) {
  const S = SKY49, T = SKY111, f = (v) => Number(v).toFixed(5), C = dome && SKY353.on ? SKY353.tint : null;
  const hg = (g) => `pow(${f((1 - g) * (1 - g))} / max(${f(1 + g * g)} - ${f(2 * g)} * cs, 1e-5), 1.5)`;
  return `
uniform float uS49On, uS49Gain, uS49Haze;
uniform vec4 uS49Shape, uS49Band, uS49Sun, uS49Glow, uS49Cloud, uS49Over, uS49Flash, uS111;
uniform vec3 uS49Zen, uS49Hor, uS49CLit, uS49CShade;
float s49h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float s49n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(s49h(i), s49h(i + vec2(1.0, 0.0)), u.x), mix(s49h(i + vec2(0.0, 1.0)), s49h(i + vec2(1.0, 1.0)), u.x), u.y);
}
const mat2 s49R = mat2(0.8, -0.6, 0.6, 0.8);
${C ? sky353GLSL() : ''}// the two low octaves of the deck fbm (shape and the sun-side light probe share them)
float s49lo(vec2 q) { return s49n(q) * 0.5 + s49n(s49R * q * 2.02 + 17.3) * 0.25; }
vec3 s49cap(vec3 c) {
  float m = max(c.r, max(c.g, c.b)), k = uS49Shape.y;
  if (m <= k) return c;
  float x = m - k;
  return c * ((k + x / (1.0 + x / ${f(S.capSoft)})) / m);
}
vec3 sky49(vec3 d, vec3 sunD, vec3 hazeC, float t) {
  float up = max(d.y, 0.0);
  // (big pass 111) the pixel's footprint on the cloud plane (antialiasing / detail fade), outside every branch
  float s111fp = min(length(fwidth(d.xz / (up + 0.09))), 4.0);
  float cs = dot(d, sunD), s = max(cs, 0.0);
  vec2 hz = normalize(d.xz + vec2(1e-5, 0.0)), sz = normalize(sunD.xz + vec2(1e-5, 0.0));
  float az = dot(hz, sz) * 0.5 + 0.5;
  // gradient: hazy horizon sky into the deep zenith, Rayleigh phase, the low band toward the sun
  float zt = 1.0 - exp(-up * uS49Shape.x);
  vec3 col = mix(uS49Hor, uS49Zen, zt);
  col *= 1.0 + ${f(S.rayK)} * (cs * cs - 0.33);
  float bandK = uS49Band.w * exp(-up / ${f(S.bandH)}) * mix(${f(S.bandBack)}, 1.0, az * az);
  col = mix(col, uS49Band.rgb, clamp(bandK, 0.0, 1.0));
  // sun glow: wide Mie halo and tight aureole, 1 at the sun
  col += uS49Sun.rgb * uS49Sun.w * (${hg(S.mieG[0])} * uS49Glow.x * 0.25 + ${hg(S.mieG[1])} * uS49Glow.y * 0.25) * smoothstep(-0.02, 0.04, d.y);
  vec2 wind = vec2(${f(S.drift[0])}, ${f(S.drift[1])}) * t * uS49Cloud.z;
  float cloudA = 0.0;
  // altocumulus: higher, thinner, small puffs in rows, slower
  if (uS49Cloud.w > 0.001 && up > ${f(S.altoFrom[0])}${C ? ' && uC353p.w < 0.5' : ''}) {
    vec2 ap = d.xz / (up + 0.25) * ${f(S.altoScale)} + wind * ${f(S.altoSpeed * S.altoScale / S.scale)};
    ap = s49R * ap * vec2(1.0, ${f(S.altoStretch)});
    float a = s49n(ap) * 0.62 + s49n(ap * 2.7 + 5.1) * 0.38;
    float aA = smoothstep(${f(S.altoCover[0])}, ${f(S.altoCover[1])}, a) * smoothstep(${f(S.altoFrom[0])}, ${f(S.altoFrom[1])}, up) * uS49Cloud.w;
    vec3 aC = mix(uS49CShade * 1.3 + uS49Zen * 0.3, uS49CLit, smoothstep(${f(S.altoCover[0])}, 1.0, a)) * (1.0 + ${f(S.sunLit)} * pow(s, 4.0) * uS49Sun.w);
    aA *= 1.0 - ${f(S.sunThin)} * pow(s, 8.0);
    col = mix(col, aC, aA);
    cloudA = aA;
  }
  // overcast deck: broad slow light and dark, brighter toward the zenith
  if (uS49Over.w > 0.001) {
    vec2 oq = d.xz / (up + 0.12) * ${f(S.overScale)} + wind * ${f(S.overDrift)};
    float sc = s49n(oq) * 0.55 + s49n(s49R * oq * 2.3 + 4.1) * 0.3 + s49n(oq * 5.1 + 8.3) * 0.15;
    vec3 oc = uS49Over.rgb * (0.8 + 0.4 * sc) * mix(${f(S.overZen[0])}, ${f(S.overZen[1])}, zt);
    oc += uS49Sun.rgb * uS49Sun.w * pow(s, 6.0) * 0.12 * uS49Over.rgb;
    col = mix(col, oc, uS49Over.w);
    cloudA = max(cloudA, uS49Over.w);
  }
  // cumulus: domain-warped fbm on a plane, sunlit edges toward the sun, grey thick undersides, silver lining
  float cFade = smoothstep(${f(S.fadeFrom[0])}, ${f(S.fadeFrom[1])}, up);${C ? `
  if (uC353p.w > 0.5) { // SKY353 the clouds' picture, in the weather's colours
    vec4 k3 = d.y > 0.001 && uS49Cloud.y > 0.001 ? c353(d) : vec4(0.0);
    if (k3.a > 0.002) {
      vec3 c3 = uS49CLit * k3.x * uC353t.x + (uS49CShade * uC353t.y + uS49Zen * uC353t.z) * k3.y;
      c3 = mix(c3, uS49Over.rgb * (0.5 + 0.42 * k3.y), min(uS49Over.w, 1.0)); // under a closed deck no sun reaches them: dark rags below it
      float a3 = k3.a * clamp(uS49Cloud.y, 0.0, 1.0);
      col = mix(col, mix(col, c3, k3.z), a3); cloudA = max(cloudA, a3);
    }
  } else` : ''}
  if (cFade > 0.0 && uS49Cloud.y > 0.001 && uS111.x > 0.5) {
    // (big pass 111, SKY111) smaller billowed cumulus: crisp eroded edges, per-puff sun relief, grey flat bases
    vec2 p = (d.xz / (up + 0.09) * uS49Shape.z + wind) * ${f(T.scale)};
    vec2 w = vec2(s49n(p * 0.35 + 3.1), s49n(p * 0.35 + 9.7)) - 0.5;
    vec2 q = p + w * ${f(T.warp)};
    float lo = s49lo(q);
    vec2 q2 = s49R * (s49R * q * 2.02 + 17.3) * 2.02 + 17.3;
    float sh = (lo + s49n(q2) * 0.125) / 0.875;
    // detail: billows (abs-noise puffs) churning slowly; faded where a detail cell is under a few pixels
    float fpD = s111fp * uS49Shape.z * ${f(T.scale * T.detail[0])};
    float dK = 1.0 - smoothstep(${f(T.detFade[0])}, ${f(T.detFade[1])}, fpD);
    vec2 qd = q * ${f(T.detail[0])} + t * vec2(${f(T.churn[0])}, ${f(T.churn[1])});
    float b1 = s49n(qd);
    float b2 = s49n(s49R * qd * ${f(T.detail[1])} + 7.7);
    float det = b1 * 0.7 + b2 * 0.3;
    float th = mix(0.72, 0.26, uS49Cloud.x);
    float edgeW = 1.0 - smoothstep(th, th + 0.25, sh);
    float shp = sh + (det - 0.52) * ${f(T.detK)} * mix(0.45, 1.0, edgeW) * dK;
    float aaW = s111fp * uS49Shape.z * ${f(T.scale * T.aa)};
    float dens = smoothstep(th - aaW, th + ${f(T.soft)} + aaW, shp) * cFade;
    if (dens > 0.002) {
      float thick = clamp((shp - th) / ${f(T.thick)}, 0.0, 1.0);
      float loS = s49lo(q + sz * ${f(T.step)});
      float toward = clamp((lo - loS) * ${f(T.edgeK)} + 0.5, 0.0, 1.0);
      float bS = s49n(qd + sz * ${f(T.bumpStep)});
      float bump = mix(0.5, clamp((b1 - bS) * ${f(T.bumpK)} + 0.5, 0.0, 1.0), dK);
      float under = smoothstep(${f(T.under[0])}, ${f(T.under[1])}, up);
      float litK = clamp(0.1 + 0.5 * toward + ${f(T.bumpW)} * (bump - 0.5) + 0.4 * (1.0 - thick) * (0.4 + 0.6 * toward), 0.0, 1.0);
      // per weather (sky111.dark, uS111.y): the share of light taken off the sides away from the sun and the
      // thicker body (dusk: slate bodies, only the sun-side rims and thin edges lit), less near the sun
      litK *= 1.0 - uS111.y * (1.0 - toward * (1.0 - thick)) * (1.0 - 0.6 * pow(s, 4.0));
      vec3 cc = mix(uS49CShade + uS49Zen * ${f(T.ambZen)}, uS49CLit, litK);
      cc *= 1.0 - ${f(T.coreDark)} * thick * mix(0.5, 1.0, under) * (1.0 - 0.7 * toward);
      cc *= 1.0 + ${f(T.sunLit)} * pow(s, 3.0) * uS49Sun.w * (1.0 - 0.6 * thick);
      cc += uS49Sun.rgb * uS49Sun.w * pow(s, ${f(T.silverPow)}) * ${f(T.silverK)} * (1.0 - thick) * (0.5 + bump);
      // depth: low, far clouds take the sky behind them (smaller, hazier, flatter toward the horizon)
      cc = mix(cc, col, clamp(exp(-up * ${f(T.aerial)}) * ${f(T.aerK)}, 0.0, 1.0));
      float cA = clamp(dens * uS49Cloud.y, 0.0, 1.0) * (1.0 - ${f(T.sunThin)} * pow(s, 16.0) * (1.0 - thick));
      col = mix(col, cc, cA);
      cloudA = max(cloudA, cA);
    }
  } else if (cFade > 0.0 && uS49Cloud.y > 0.001) {
    vec2 p = d.xz / (up + 0.09) * uS49Shape.z + wind;
    vec2 w = vec2(s49n(p * 0.35 + 3.1), s49n(p * 0.35 + 9.7)) - 0.5;
    vec2 q = p + w * ${f(S.warp)};
    float lo = s49lo(q);
    vec2 q2 = s49R * (s49R * q * 2.02 + 17.3) * 2.02 + 17.3;
    float sh = (lo + s49n(q2) * 0.125 + s49n(s49R * q2 * 2.02 + 17.3) * 0.0625) / 0.9375;
    float th = mix(0.72, 0.26, uS49Cloud.x);
    float dens = smoothstep(th, th + ${f(S.soft)}, sh) * cFade;
    if (dens > 0.002) {
      float thick = clamp((sh - th) / ${f(S.thick)}, 0.0, 1.0);
      float loS = s49lo(q + sz * ${f(S.step)});
      float toward = clamp((lo - loS) * uS49Shape.w + 0.5, 0.0, 1.0);
      float litK = clamp(0.15 + 0.6 * toward * (1.0 - 0.5 * thick) + 0.5 * (1.0 - thick), 0.0, 1.0);
      vec3 cc = mix(uS49CShade + uS49Zen * ${f(S.ambZen)}, uS49CLit, litK);
      cc *= 1.0 - ${f(S.coreDark)} * thick * (1.0 - toward);
      cc *= 1.0 + ${f(S.sunLit)} * pow(s, 3.0) * uS49Sun.w;
      cc += uS49Sun.rgb * uS49Sun.w * pow(s, ${f(S.silverPow)}) * ${f(S.silverK)} * (1.0 - thick);
      cc = mix(cc, col, clamp(exp(-up * ${f(S.aerial)}) * ${f(S.aerK)}, 0.0, 1.0));
      float cA = clamp(dens * uS49Cloud.y, 0.0, 1.0) * (1.0 - ${f(S.sunThin)} * pow(s, 16.0) * (1.0 - thick));
      col = mix(col, cc, cA);
      cloudA = max(cloudA, cA);
    }
  }
  // (big pass 80) lightning inside the cloud deck: a cool flash, brightest toward its azimuth and low-mid sky,
  // lumpy with the deck's own broad noise so it reads as cloud lit from within, not a flat white fill
  if (uS49Flash.x > 0.001) {
    float fAz = pow(max(dot(hz, uS49Flash.yz) * 0.5 + 0.5, 0.0), uS49Flash.w);
    float fLump = 0.55 + 0.9 * s49n(d.xz / (up + 0.15) * 1.3 + 41.0);
    col += vec3(0.62, 0.68, 0.85) * uS49Flash.x * (0.25 + 0.75 * fAz) * fLump * (0.4 + 0.6 * max(cloudA, 0.3)) * smoothstep(-0.02, 0.1, d.y);
  }
  col = s49cap(col * uS49Gain);
  // sun disc only where the sky is clear
  col += uS49Sun.rgb * uS49Sun.w * uS49Glow.z * uS49Gain * smoothstep(${f(S.disc[0])}, ${f(S.disc[1])}, cs) * (1.0 - cloudA);
  // toward the horizon the graded fog takes over: at the treeline exactly the fog chunk's colour
  return mix(col, hazeC, exp(-up / uS49Haze));
}
`;
}
