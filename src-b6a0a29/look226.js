import { LAKE218 } from './free218.js';
import { QAFIX235 } from './qafix235.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const off = !!Q && Q.get('look226') === '0';
export const LOOK226 = {
  on: off ? 0 : 1,
  lake: {
    sigma: 2.6, fr0: 0.05, rip: 0.009, ripFade: [0.012, 0.035], gust: 0.55, cloud: 0.8,
    shallow: [0.75, 0.85, 0.6], deep: [0.22, 0.32, 0.38], shallowD: 0.7,
    depthWrite: 1,
  },
  air: { keep: 0.3, keepDusk: 0.6, band: 0.15 },
  low: { gain: 0.62, sat: 0.6, duskGain: 0.75, duskSat: 0.35, duskSun: [0.35, 0.55], duskWarm: 0.4, body: 1.35 },
  steel: { shade: 0.9, wall: 0.16, envF: 0.32, apexK: 2.4, apexShade: 0.85 },
};
if (Q && Q.get('l226') && LOOK226.on) {
  for (const part of Q.get('l226').split('|')) {
    const [path, val] = part.split(':');
    const keys = (path || '').split('.'), nums = (val || '').split(',').map(Number);
    if (keys.length !== 2 || !LOOK226[keys[0]] || !(keys[1] in LOOK226[keys[0]]) || !nums.every(Number.isFinite)) continue;
    const cur = LOOK226[keys[0]][keys[1]];
    LOOK226[keys[0]][keys[1]] = Array.isArray(cur) ? nums : nums[0];
  }
}
const num = (v, d) => (Number.isFinite(+v) ? +v : d);
const f3 = (v) => num(v, 0).toFixed(3);
const vec4 = () => ({ x: 0, y: 0, z: 0, w: 0, isVector4: true, set(a, b, c, d) { this.x = a; this.y = b; this.z = c; this.w = d; return this; } });
const live = (fn) => { const v = vec4(); return { get value() { return fn(v); }, set value(x) {   } }; };
const arr = (a, i, d) => num(Array.isArray(a) ? a[i] : NaN, d);
export const LOOK226_U = {
  uL226a: live((v) => { const L = LOOK226.lake; return v.set(Math.max(0, num(L.sigma, 2.6)), Math.min(0.2, Math.max(0, num(L.fr0, 0.02))), Math.max(0, num(L.rip, 0)), Math.min(1, Math.max(0, num(L.gust, 0.5)))); }),
  uL226b: live((v) => { const L = LOOK226.lake; return v.set(arr(L.shallow, 0, 1), arr(L.shallow, 1, 1), arr(L.shallow, 2, 1), Math.max(0.05, num(L.shallowD, 0.7))); }),
  uL226c: live((v) => { const L = LOOK226.lake; return v.set(arr(L.deep, 0, 1), arr(L.deep, 1, 1), arr(L.deep, 2, 1), Math.min(1.5, Math.max(0, num(L.cloud, 0)))); }),
  uL226d: live((v) => { const L = LOOK226.lake, W = LOOK226.low, a = Math.max(1e-4, arr(L.ripFade, 0, 0.012)); return v.set(a, Math.max(a + 1e-4, arr(L.ripFade, 1, 0.035)), Math.max(0, num(W.gain, 1)), Math.max(0, num(W.sat, 1))); }),
  uL226e: live((v) => { const W = LOOK226.low, a = arr(W.duskSun, 0, 0.35); return v.set(Math.max(0, num(W.duskGain, 1)), Math.max(0, num(W.duskSat, 1)), a, Math.max(a + 1e-3, arr(W.duskSun, 1, 0.55))); }),
  uL226s: live((v) => { const S = LOOK226.steel; return v.set(Math.min(1, Math.max(0, num(S.shade, 0.45))), Math.max(0, num(S.wall, 0)), Math.min(1, Math.max(0, num(S.envF, 0))), Math.max(0, num(S.apexK, 1))); }),
  uL226t: live((v) => v.set(Math.min(1, Math.max(0, num(LOOK226.steel.apexShade, 0.45))), 0, 0, 0)),
  uL226f: live((v) => { const W = LOOK226.low; return v.set(Math.min(1, Math.max(0, num(W.duskWarm, 0))), Math.max(0, num(W.body, 1)), 0, 0); }),
  uL226w: live((v) => {
    const L = LAKE218, ok = L && L.on && Number.isFinite(L.W) && Number.isFinite(L.x) && Number.isFinite(L.z);
    const r = ok ? (L.rMax > 0 ? L.rMax : num(L.r, 0) * 1.2) : 0;
    return v.set(ok ? L.x : 0, ok ? L.z : 0, Number.isFinite(r) ? r : 0, ok ? L.W : 0);
  }),
  uL226x: live((v) => { const A = LOOK226.air; return v.set(Math.min(1, Math.max(0, num(A.keep, 1))), Math.min(1, Math.max(0, num(A.keepDusk, 1))), Math.max(0.01, num(A.band, 0.15)), 0); }),
};
function insertAt(src, marker, text, after = false) {
  const i = typeof marker === 'string' ? src.indexOf(marker) : -1;
  if (i < 0) return null;
  const j = after ? i + marker.length : i;
  return src.slice(0, j) + text + src.slice(j);
}
export const L226_RIPPLE = `
            { // LOOK226 fine wind ripples (cat's paws) in drifting gust patches, gone before they are under a few px
              float r6F = uL226a.z * (1.0 - smoothstep(uL226d.x, uL226d.y, fp));
              if (r6F > 1e-5) {
                float r6Gu = smoothstep(0.5 - 0.5 * uL226a.w, 1.05 - 0.5 * uL226a.w, l218n(wp * 0.21 + vec2(uT218 * 0.045, -uT218 * 0.03) + 31.0));
                vec2 r6P = wp * 7.0 + vec2(uT218 * 1.1, uT218 * 0.6);
                vec2 r6Q = wp * 15.0 - vec2(uT218 * 1.7, -uT218 * 1.2) + 5.0;
                float r6E = 0.06;
                float r6A = l218n(r6P), r6B = l218n(r6Q);
                vec2 r6G = vec2(l218n(r6P + vec2(r6E, 0.0)) - r6A, l218n(r6P + vec2(0.0, r6E)) - r6A) * 7.0
                  + vec2(l218n(r6Q + vec2(r6E, 0.0)) - r6B, l218n(r6Q + vec2(0.0, r6E)) - r6B) * 15.0 * 0.45;
                g += r6G / r6E * r6F * (0.3 + 0.7 * r6Gu);
              }
            }`;
export const l226ReflGLSL = (low) => `
            { // LOOK226 the fresnel floor (the sky faintly mirrored straight down)${low ? '; q=low: the mirror darker, less saturated (no grade / air pass over it)' : ''}
              fr = max(fr, uL226a.y);
              // soft drifting clouds in the mirrored sky (only where the mirror is the sky): the deep zenith blue alone
              // was too dark to show at the water's fresnel
              float r6W = 1.0 - smoothstep(0.0, 0.25, length(refl - sky) / max(length(sky), 1e-3));
              vec2 r6C = rw.xz / max(rw.y, 0.15) * 2.2 + vec2(uT218 * 0.012, uT218 * 0.006);
              float r6N = smoothstep(0.38, 0.78, l218n(r6C) * 0.65 + l218n(r6C * 2.6 + 9.0) * 0.35);
              refl = mix(refl, uS49Hor * uS49Gain * 1.15, uL226c.w * r6W * r6N);${low ? `
              float r6Dk = 0.0; // dusk: the low sun (the sunny / rainy preset's sun stands at ~0.69 of the zenith, dusk's ~0.28)
              #if NUM_DIR_LIGHTS > 0
                r6Dk = 1.0 - smoothstep(uL226e.z, uL226e.w, normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz).y);
              #endif
              float r6K = mix(uL226d.z, uL226d.z * uL226e.x, r6Dk), r6S = mix(uL226d.w, uL226d.w * uL226e.y, r6Dk);
              float r6L = dot(refl, vec3(0.2126, 0.7152, 0.0722));
              refl = max(mix(vec3(r6L), refl, r6S) * r6K, vec3(0.0));
              #if NUM_DIR_LIGHTS > 0
                vec3 r6Su = directionalLights[0].color;
                refl = mix(refl, dot(refl, vec3(0.2126, 0.7152, 0.0722)) * r6Su / max(dot(r6Su, vec3(0.2126, 0.7152, 0.0722)), 1e-3), uL226f.x * r6Dk);
              #endif` : ''}
            }`;
export const l226BodyGLSL = (low) => `
            { // LOOK226 clear water: the light out along the path to the bed and back; the scattered light shallow -> deep
              float b6Cv = max(vW.y, 0.12);
              float b6A = 1.0 - exp(-uL226a.x * dep * (1.0 + 1.0 / b6Cv));
              float b6D = smoothstep(0.0, uL226b.w, dep);
              bodyC = totalDiffuse * mix(uL226b.rgb, uL226c.rgb, b6D)${low ? ' * uL226f.y' : ''};
              aBody = clamp(b6A, 0.0, 1.0) / 0.94;
            }`;
export function look226Lake(shader, level, mat) {
  if (!LOOK226.on || !shader || typeof shader.fragmentShader !== 'string') return false;
  let s = shader.fragmentShader;
  s = insertAt(s, 'g -= r80Rings(wp, uR80.y, fp);', L226_RIPPLE, true);
  if (s) s = insertAt(s, 'float dep = max(vD218, 0.0);', l226ReflGLSL(level === 'low') + '\n            ');
  if (s) s = insertAt(s, 'float aOut = clamp(', l226BodyGLSL(level === 'low') + '\n            ');
  if (!s) return false;
  shader.fragmentShader = 'uniform vec4 uL226a, uL226b, uL226c, uL226d, uL226e, uL226f;\n' + s;
  for (const k of ['uL226a', 'uL226b', 'uL226c', 'uL226d', 'uL226e', 'uL226f']) shader.uniforms[k] = LOOK226_U[k];
  if (mat && LOOK226.lake.depthWrite) mat.depthWrite = true;
  return true;
}
export const L226_SHAFT = `
        if (!sky) { // LOOK226 the lit air over the open water: the ray's true end (wp is capped at the longest ray)
          vec3 w6 = cp + (wp - cp) * (dist / max(len, 1e-3));
          float w6M = (1.0 - smoothstep(uL226w.z * 0.92, uL226w.z, length(w6.xz - uL226w.xy)))
            * (1.0 - smoothstep(uL226x.z * 0.5, uL226x.z, abs(w6.y - uL226w.w))) * step(0.01, uL226w.z);
          lit *= mix(1.0, mix(uL226x.y, uL226x.x, smoothstep(0.35, 0.55, uSunDir.y)), w6M);
        }
        `;
export function look226Shafts(mat) {
  if (!LOOK226.on || !mat || typeof mat.fragmentShader !== 'string' || !mat.uniforms) return false;
  const s = insertAt(mat.fragmentShader, 'gl_FragColor = vec4(lit * (uIso', L226_SHAFT);
  if (!s) return false;
  mat.fragmentShader = 'uniform vec4 uL226w, uL226x;\n' + s;
  mat.uniforms.uL226w = LOOK226_U.uL226w; mat.uniforms.uL226x = LOOK226_U.uL226x;
  return true;
}
export const l226SteelGLSL = (shadeEnv) => `
            { // LOOK226 steel reads as steel in shade: the sky dome is not in the sun's shadow; the wall behind the lens
              // never black; the env reflected at least at envF
              float s6U = smoothstep(0.2, 0.8, sSun46);
              sLit46 *= mix(uL226s.x, 1.0, s6U) / max(mix(${f3(shadeEnv)}, 1.0, s6U), 1e-3);
              ${QAFIX235.on ? q235Floor() : 'sEnv46 = max(sEnv46, sSky46 * uL226s.y);'}
              sF46 = max(sF46, vec3(uL226s.z * (1.0 - 0.5 * material.roughness)));
            }
            `;
const q235Floor = () => `{ // QAFIX235 steel stays steel under a coloured sky
                vec3 q5Sk = mix(vec3(dot(sSky46, vec3(0.3, 0.59, 0.11))), sSky46, ${f3(QAFIX235.steel.skySat)});
                sEnv46 = max(sEnv46, q5Sk * uL226s.y);
                sEnv46 = mix(vec3(dot(sEnv46, vec3(0.3, 0.59, 0.11))), sEnv46, ${f3(QAFIX235.steel.envSat)});
              }`;
export const L226_APEX = `
            eSky94 *= uL226s.w; eSun94 = mix(eSun94, 1.0, uL226t.x); // LOOK226 the honed apex line: a light line in shade too
            `;
const STEEL_ADD = /reflectedLight\.indirectSpecular \+= \([^;]*\* sLit46 \* sEnv46 \* sF46;/;
export function look226Blade(shader, shadeEnv = 0.45) {
  if (!LOOK226.on || !shader || typeof shader.fragmentShader !== 'string') return false;
  let s = shader.fragmentShader, n = 0;
  const m = STEEL_ADD.exec(s);
  if (m) { s = s.slice(0, m.index) + l226SteelGLSL(shadeEnv) + s.slice(m.index); n++; }
  const a = insertAt(s, 'reflectedLight.indirectSpecular += e94Ap * (1.0 - bkC46)', L226_APEX);
  if (a) { s = a; n++; }
  if (!n) return false;
  shader.fragmentShader = 'uniform vec4 uL226s, uL226t;\n' + s;
  shader.uniforms.uL226s = LOOK226_U.uL226s; shader.uniforms.uL226t = LOOK226_U.uL226t;
  return true;
}
if (typeof window !== 'undefined') window.__look226 = LOOK226;
