import * as THREE from 'three';
import { QUALITY } from './quality.js';
import { GRADE45, WX_UNIFORMS, RAIN80, DUSK82, LIGHT142, TREES149 } from './weather.js';
import { look225Post } from './look225.js';
import { AIR359, LIVE359 } from './air359.js';
import { look226Shafts } from './look226.js';
import { SKY49, CS111_U, cs111GLSL } from './sky.js';
const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const AO = {
  radius: 0.6, intensity: 1.4, min: 0.4, lit: 0.2, fadeStart: 18, fadeEnd: 28,
  samples: 12, scale: 0.5, maxWidth: 1280, maxScreen: 0.12, bias: 0.0015, sharp: 10,
  flat: 0.17,
};
export const SHAFTS = {
  steps: 14, scale: 0.25, maxWidth: 640, maxDist: 30, nearStart: 1,
  edge: 0.12, tapRadius: 0.005,
  top: 16, topBand: 7, shadeCut: 0.32, density: 0.0055, sunMix: 0.75, g: 0.45, iso: 0.45,
  nearFade0: 2.5, nearFade1: 6, sharp: 2,
  farFade0: 10, farFade1: 26, farKeep: 0.2,
};
export const AIR93 = { on: 1, keepFar: 0.12, fade: [7, 32], sunWarm: [1.12, 1.03, 0.86], shadeCool: [0.86, 0.94, 1.06],
  sunValue: 1.08, shadeValue: 0.8, darkHold: 0.55, duskHold: 0.5, rainHold: 0.45, rainCol: [0.9, 0.96, 1.04], rainValue: 0.85 };
export const VEIL161 = { on: 1, sunY: [0.42, 0.6], near: [6.5, 11], hold: 0.7, holdFade: [9, 15], holdRef: 1 };
look225Post(AIR93, VEIL161);
import { HEAT283_U } from './desert283-view.js';
import { SEAFIN334, FAR334_U, SKY334_GL } from './seafin334.js';
export function makePost(renderer, { before = null, enabled = true, msaa = false, ao = QUALITY.level === 'high', shafts = QUALITY.level !== 'low' } = {}) {
  const params = new URLSearchParams(location.search);
  const aoParam = params.get('ao');
  if (aoParam === '0' || aoParam === 'off') ao = false;
  const aoView = ao && aoParam === 'view';
  if (params.get('air93') === '0') AIR93.on = 0;
  if (params.get('veil161') === '0') VEIL161.on = 0;
  if (typeof window !== 'undefined') {
    window.__veil161 = (v) => { if (v !== undefined) VEIL161.on = v ? 1 : 0; return VEIL161.on; };
    window.__veil161.table = VEIL161;
  }
  const shaftParam = params.get('shafts');
  if (shaftParam === '0' || shaftParam === 'off') shafts = false;
  const shaftView = shafts && shaftParam === 'view';
  const gradeOld = params.get('grade') === 'old';
  const size = new THREE.Vector2();
  const opts = { type: THREE.HalfFloatType, depthBuffer: false };
  const hdr = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: msaa ? 4 : 0 });
  if (ao || shafts) hdr.depthTexture = new THREE.DepthTexture(1, 1);
  const aoOpts = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
  const aoA = ao ? new THREE.WebGLRenderTarget(1, 1, aoOpts) : null;
  const aoB = ao ? new THREE.WebGLRenderTarget(1, 1, aoOpts) : null;
  const shA = shafts ? new THREE.WebGLRenderTarget(1, 1, aoOpts) : null;
  const shB = shafts ? new THREE.WebGLRenderTarget(1, 1, aoOpts) : null;
  const N = 5;
  const down = [], tmp = [];
  for (let i = 0; i < N; i++) { down.push(new THREE.WebGLRenderTarget(1, 1, opts)); tmp.push(new THREE.WebGLRenderTarget(1, 1, opts)); }
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const pass = (material, target) => { quad.material = material; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); };
  const bright = new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1.3 }, uKnee: { value: 0.6 } },
    vertexShader: VERT, toneMapped: false, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold, uKnee; varying vec2 vUv;
      void main() {
        vec3 c = (texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
          + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb) * 0.25;
        c = min(max(vec3(0.0), c), vec3(4000.0)); // (DIVE330 one broken pixel must not grow into a black square)
        float l = max(c.r, max(c.g, c.b));
        float s = clamp(l - uThreshold + uKnee, 0.0, 2.0 * uKnee);
        s = s * s / (4.0 * uKnee + 1e-4);
        gl_FragColor = vec4(c * max(s, l - uThreshold) / max(l, 1e-4), 1.0);
      }`,
  });
  const downMat = new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } },
    vertexShader: VERT, toneMapped: false, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
      void main() {
        gl_FragColor = vec4((texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
          + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb) * 0.25, 1.0);
      }`,
  });
  const blur = new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } },
    vertexShader: VERT, toneMapped: false, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tSrc, vUv).rgb * 0.227027;
        c += (texture2D(tSrc, vUv + uDir * 1.384615).rgb + texture2D(tSrc, vUv - uDir * 1.384615).rgb) * 0.316216;
        c += (texture2D(tSrc, vUv + uDir * 3.230769).rgb + texture2D(tSrc, vUv - uDir * 3.230769).rgb) * 0.070270;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const DEPTH_GLSL = `#include <packing>
    uniform sampler2D tDepth; uniform vec2 uProj; uniform float uNear, uFar;
    float viewZAt(vec2 uv) { return perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }
    vec3 viewPos(vec2 uv, float z) { return vec3((uv * 2.0 - 1.0) / uProj * -z, z); }`;
  const depthUniforms = () => ({ tDepth: { value: hdr.depthTexture || null }, uProj: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.1 }, uFar: { value: 300 } });
  const aoMat = ao && new THREE.ShaderMaterial({
    defines: { SAMPLES: AO.samples },
    uniforms: {
      ...depthUniforms(), uFullTexel: { value: new THREE.Vector2() }, uAspectInv: { value: 1 },
      uRadius: { value: AO.radius }, uIntensity: { value: AO.intensity }, uBias: { value: AO.bias }, uFlat: { value: AO.flat },
      uFadeStart: { value: AO.fadeStart }, uFadeEnd: { value: AO.fadeEnd }, uMaxScreen: { value: AO.maxScreen },
    },
    vertexShader: VERT, toneMapped: false, depthTest: false, depthWrite: false,
    fragmentShader: `${DEPTH_GLSL}
      uniform vec2 uFullTexel; uniform float uAspectInv, uRadius, uIntensity, uBias, uFlat, uFadeStart, uFadeEnd, uMaxScreen;
      varying vec2 vUv;
      void main() {
        // AOROW312 at half the size every point lay on the very edge between two depth texels: rounding took one or the
        // other, and on some rows of the screen a point and its neighbour read the same texel - dark lines right across the
        // picture, sliding over the ground with the camera. Every depth is read, and placed, at its texel's middle
        vec2 uv0 = (floor(vUv / uFullTexel + 0.25) + 0.5) * uFullTexel;
        float d = texture2D(tDepth, uv0).x;
        if (d >= 0.99999) { gl_FragColor = vec4(1.0, 1.0e4, 0.0, 1.0); return; } // sky
        float z = perspectiveDepthToViewZ(d, uNear, uFar), dist = -z;
        if (dist >= uFadeEnd) { gl_FragColor = vec4(1.0, dist, 0.0, 1.0); return; }
        vec3 p = viewPos(uv0, z);
        // normal from depth: of each pair of neighbours take the one on the same surface (smaller step)
        vec2 ox = vec2(uFullTexel.x, 0.0), oy = vec2(0.0, uFullTexel.y);
        vec3 pr = viewPos(uv0 + ox, viewZAt(uv0 + ox)), pl = viewPos(uv0 - ox, viewZAt(uv0 - ox));
        vec3 pu = viewPos(uv0 + oy, viewZAt(uv0 + oy)), pd = viewPos(uv0 - oy, viewZAt(uv0 - oy));
        vec3 dx = abs(pr.z - p.z) < abs(p.z - pl.z) ? pr - p : p - pl;
        vec3 dy = abs(pu.z - p.z) < abs(p.z - pd.z) ? pu - p : p - pd;
        vec3 n = normalize(cross(dx, dy));
        float ssR = min(uRadius * uProj.y * 0.5 / dist, uMaxScreen); // disc radius in uv (screen height)
        float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
        float r2 = uRadius * uRadius, sum = 0.0, bias = uBias * dist + 0.005;
        for (int i = 0; i < SAMPLES; i++) {
          float t = (float(i) + 0.5) / float(SAMPLES);
          float a = float(i) * 2.3999632 + spin;
          vec2 suv = (floor((uv0 + vec2(cos(a) * uAspectInv, sin(a)) * (ssR * t)) / uFullTexel) + 0.5) * uFullTexel;
          if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) continue;
          vec3 v = viewPos(suv, viewZAt(suv)) - p;
          float vv = dot(v, v), vn = dot(v, n);
          float f = max(r2 - vv, 0.0);
          sum += f * f * f * max((vn - bias - uFlat * sqrt(vv)) / (0.01 + vv), 0.0);
        }
        float o = max(0.0, 1.0 - sum * uIntensity * uRadius / (r2 * r2 * r2) * (5.0 / float(SAMPLES)));
        o = mix(o, 1.0, smoothstep(uFadeStart, uFadeEnd, dist));
        gl_FragColor = vec4(o, dist, 0.0, 1.0);
      }`,
  });
  const aoBlur = (ao || shafts) && new THREE.ShaderMaterial({
    uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() }, uSharp: { value: AO.sharp } },
    vertexShader: VERT, toneMapped: false, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tSrc; uniform vec2 uDir; uniform float uSharp; varying vec2 vUv;
      void main() {
        vec2 c = texture2D(tSrc, vUv).rg;
        float sum = c.r, ws = 1.0;
        for (int i = 1; i <= 4; i++) {
          float g = exp(-float(i * i) / 8.0);
          for (int s = -1; s <= 1; s += 2) {
            vec2 v = texture2D(tSrc, vUv + uDir * float(i * s)).rg;
            float w = g * max(0.0, 1.0 - abs(v.g - c.g) / max(c.g, 0.1) * uSharp);
            sum += v.r * w; ws += w;
          }
        }
        gl_FragColor = vec4(sum / ws, c.g, 0.0, 1.0);
      }`,
  });
  const shaftMat = shafts && new THREE.ShaderMaterial({
    defines: { STEPS: SHAFTS.steps },
    uniforms: {
      ...depthUniforms(), tShadow: { value: null }, uShadowMat: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uGroundY: { value: 0 },
      uMaxDist: { value: SHAFTS.maxDist }, uNearStart: { value: SHAFTS.nearStart }, uEdge: { value: SHAFTS.edge },
      uTapR: { value: SHAFTS.tapRadius }, uTop: { value: SHAFTS.top }, uTopBand: { value: SHAFTS.topBand },
      uShadeCut: { value: SHAFTS.shadeCut }, uG: { value: SHAFTS.g }, uIso: { value: SHAFTS.iso },
      uFarFade: { value: new THREE.Vector3(SHAFTS.farFade0, SHAFTS.farFade1, SHAFTS.farKeep) },
      uCs111A: { value: CS111_U.a }, uCs111B: { value: CS111_U.b },
    },
    vertexShader: VERT, toneMapped: false, depthTest: false, depthWrite: false,
    fragmentShader: `${DEPTH_GLSL}${cs111GLSL()}
      uniform sampler2D tShadow; uniform mat4 uShadowMat, uCamWorld; uniform vec3 uSunDir;
      uniform float uGroundY, uMaxDist, uNearStart, uEdge, uTapR, uTop, uTopBand, uShadeCut, uG, uIso;
      uniform vec3 uFarFade;
      varying vec2 vUv;
      // 0 = the sun is blocked here, 1 = lit (shadow coords: xy uv, z normalised depth along the light)
      float litAt(vec3 s, vec2 o1, vec2 o2) {
        float z = min(s.z, 1.0) - 0.0005;
        return 0.25 * (step(z, unpackRGBAToDepth(texture2D(tShadow, s.xy + o1)))
          + step(z, unpackRGBAToDepth(texture2D(tShadow, s.xy - o1)))
          + step(z, unpackRGBAToDepth(texture2D(tShadow, s.xy + o2)))
          + step(z, unpackRGBAToDepth(texture2D(tShadow, s.xy - o2))));
      }
      void main() {
        float d = texture2D(tDepth, vUv).x;
        bool sky = d >= 0.99999;
        float z = sky ? -uMaxDist : perspectiveDepthToViewZ(d, uNear, uFar);
        vec3 vp = viewPos(vUv, z);
        float dist = length(vp);
        vp *= min(1.0, uMaxDist / max(dist, 1e-3));
        vec3 cp = uCamWorld[3].xyz, wp = (uCamWorld * vec4(vp, 1.0)).xyz;
        float len = length(wp - cp);
        float outDist = sky ? 1.0e4 : dist;
        // the ray in shadow space (orthographic: a straight segment), clipped to the box's xy slab
        vec3 s0 = (uShadowMat * vec4(cp, 1.0)).xyz, s1 = (uShadowMat * vec4(wp, 1.0)).xyz;
        vec2 ds = s1.xy - s0.xy;
        ds = vec2(ds.x >= 0.0 ? max(ds.x, 1e-6) : min(ds.x, -1e-6), ds.y >= 0.0 ? max(ds.y, 1e-6) : min(ds.y, -1e-6));
        vec2 ta = -s0.xy / ds, tb = (1.0 - s0.xy) / ds;
        vec2 t0 = min(ta, tb), t1 = max(ta, tb);
        float tin = max(max(t0.x, t0.y), uNearStart / max(len, 1e-3)), tout = min(min(t1.x, t1.y), 1.0);
        if (tout <= tin) { gl_FragColor = vec4(0.0, outDist, 0.0, 1.0); return; }
        // per-pixel jitter (interleaved gradient noise, fixed on screen) for the step positions and tap angle
        float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float a = jit * 6.2831853;
        vec2 o1 = vec2(cos(a), sin(a)) * uTapR, o2 = vec2(-o1.y, o1.x) * 0.5;
        float dt = (tout - tin) / float(STEPS), sum = 0.0, tot = 0.0;
        // (big pass 111) the cloud shadow at the ray's two ends (30-80 m patches: linear along a <= maxDist ray)
        float cs0 = cs111Sun(cp, uSunDir), cs1 = cs111Sun(wp, uSunDir);
        for (int i = 0; i < STEPS; i++) {
          float t = tin + dt * (float(i) + jit);
          vec3 s = mix(s0, s1, t);
          float h = mix(cp.y, wp.y, t) - uGroundY;
          vec2 e2 = min(s.xy, 1.0 - s.xy);
          float w = smoothstep(0.0, uEdge, min(e2.x, e2.y)) * (1.0 - smoothstep(uTop - uTopBand, uTop, h));
          w *= mix(1.0, uFarFade.z, smoothstep(uFarFade.x, uFarFade.y, t * len)); // far air: the fog carries it
          sum += litAt(s, o1, o2) * w * mix(cs0, cs1, t); tot += w;
        }
        float lit = max(sum - uShadeCut * tot, 0.0) / float(STEPS) * (tout - tin) * len; // metres of lit air (minus base haze)
        float mu = dot(normalize(wp - cp), uSunDir), g2 = uG * uG;
        float hg = (1.0 - g2) / pow(max(1.0 + g2 - 2.0 * uG * mu, 1e-4), 1.5);
        gl_FragColor = vec4(lit * (uIso + (1.0 - uIso) * hg), outDist, 0.0, 1.0);
      }`,
  });
  look226Shafts(shaftMat);
  const finalDefines = {};
  if (ao) finalDefines.USE_AO = '';
  if (aoView) finalDefines.AO_VIEW = '';
  if (shafts) finalDefines.USE_SHAFTS = '';
  if (shaftView) finalDefines.SHAFT_VIEW = '';
  if (gradeOld) finalDefines.GRADE_OLD = '';
  const GRADE = { toe: 0.15, lift: 0.2, liftAt: 0.3, liftWidth: 1.2, shade: [0.92, 1.0, 1.05], sun: [1.07, 1.0, 0.88], tintLo: 0.03, tintHi: 0.35, greenSat: 0.2 };
  const BLOOM = 0.32;
  const final = new THREE.ShaderMaterial({
    defines: finalDefines,
    uniforms: {
      tHdr: { value: hdr.texture }, tB0: { value: null }, tB1: { value: null }, tB2: { value: null }, tB3: { value: null }, tB4: { value: null },
      uBloom: { value: 0.32 }, uAspect: { value: 1 },
      ...depthUniforms(), tAO: { value: aoA ? aoA.texture : null }, uAOSize: { value: new THREE.Vector2(1, 1) },
      uAOMin: { value: AO.min }, uAOLit: { value: AO.lit }, uAOSharp: { value: AO.sharp },
      tShaft: { value: shA ? shA.texture : null }, uShaftSize: { value: new THREE.Vector2(1, 1) }, uShaftSharp: { value: SHAFTS.sharp },
      uShaftCol: { value: new THREE.Vector3() }, uShaftNear: { value: new THREE.Vector2(SHAFTS.nearFade0, SHAFTS.nearFade1) },
      uToe: { value: GRADE.toe }, uLift: { value: GRADE.lift }, uLiftAt: { value: GRADE.liftAt }, uLiftWidth: { value: GRADE.liftWidth },
      uShadeTint: { value: new THREE.Vector3(...GRADE.shade) }, uSunTint: { value: new THREE.Vector3(...GRADE.sun) },
      uTintRange: { value: new THREE.Vector2(GRADE.tintLo, GRADE.tintHi) }, uGreenSat: { value: GRADE.greenSat },
      uImpact: { value: new THREE.Vector2(0, 0) },
      uG45: { value: 1 }, uToe45: { value: 0.05 }, uShadeLift: { value: new THREE.Vector3() }, uShadeFloor: { value: new THREE.Vector3() },
      uSunHue: { value: new THREE.Vector4() }, uSunK: { value: new THREE.Vector4() },
      uAir: { value: new THREE.Vector3(14, 75, 1) }, uAirK: { value: new THREE.Vector4() }, uAirCol: { value: new THREE.Vector3() },
      uTexel45: { value: new THREE.Vector2() }, uCamWorld45: { value: new THREE.Matrix4() },
      uBackdrop: { value: new THREE.Vector4() }, uBackRing: { value: new THREE.Vector3() }, uBackK: { value: new THREE.Vector3(1, 1, 1) },
      uSky49: { value: new THREE.Vector3(1, 1, 1) },
      uUnder330: { value: 0 }, uHeat283: HEAT283_U.uHeat283,
      uSky334: FAR334_U.uSky334, uCam334: { value: new THREE.Matrix4() },
      uR80P: WX_UNIFORMS.uR80P, uR80Q: WX_UNIFORMS.uR80Q,
      uD82: WX_UNIFORMS.uD82, uD82S: WX_UNIFORMS.uD82S,
      uT149P: { value: new THREE.Vector4(0, 1, 14, 25) },
      uT149Q: { value: new THREE.Vector4(1.8, 4.2, 6, 12) }, uT149G: { value: 0 },
      uV161: { value: new THREE.Vector4(0, 5, 10, 0) }, uV161B: { value: new THREE.Vector4(9, 15, 1, 0) },
      uA93: { value: new THREE.Vector4() }, uA93S: { value: new THREE.Vector4(0, 1, 0, 0) }, uA93V: { value: new THREE.Vector4() },
      uA93R: { value: new THREE.Vector4() }, uA93W: { value: new THREE.Vector3() }, uA93C: { value: new THREE.Vector3() },
      uA93RC: { value: new THREE.Vector3() },
      uL142: WX_UNIFORMS.uL142, uL142B: WX_UNIFORMS.uL142B, uL142C: WX_UNIFORMS.uL142C,
    },
    vertexShader: VERT, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D tHdr, tB0, tB1, tB2, tB3, tB4; uniform float uBloom, uAspect; varying vec2 vUv;
      uniform float uToe, uLift, uLiftAt, uLiftWidth, uGreenSat; uniform vec3 uShadeTint, uSunTint; uniform vec2 uTintRange;
      uniform vec2 uImpact;
      uniform float uG45, uToe45; uniform vec3 uShadeLift, uShadeFloor; uniform vec4 uSunHue, uSunK;
      uniform vec3 uAir, uAirCol; uniform vec4 uAirK; uniform vec2 uTexel45; uniform mat4 uCamWorld45;
      uniform vec4 uBackdrop; uniform vec3 uBackRing, uBackK;
      uniform vec3 uSky49;
      uniform vec4 uHeat283; uniform float uUnder330;
      ${SEAFIN334.on ? 'uniform vec4 uSky334; uniform mat4 uCam334; // SEAFIN334' : ''}
      uniform vec4 uR80P, uR80Q;
      uniform vec4 uD82, uD82S;
      uniform vec4 uA93, uA93S, uA93V, uA93R; uniform vec3 uA93W, uA93C, uA93RC; // (big pass 93) AIR93
      uniform vec4 uT149P, uT149Q; uniform float uT149G; // (big pass 149) TREES149.shaft
      uniform vec4 uV161, uV161B; // (pass 161) VEIL161
      uniform vec4 uL142, uL142B, uL142C; // (big pass 142) LIGHT142
      // (big pass 93, AIR93) share of a haze pull held back on a pixel darker than the haze colour (none at the
      // far end of the haze curve, so the far distance still reaches the full haze)
      float air93Hold(vec3 c, vec3 hz, float hold, float far) {
        float lc = dot(c, vec3(0.2126, 0.7152, 0.0722)), lh = max(dot(hz, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
        return hold * (1.0 - far * far) * (1.0 - clamp(lc / lh, 0.0, 1.0));
      }
      #if defined( USE_AO ) || defined( USE_SHAFTS )
      ${DEPTH_GLSL}
      // depth-aware upsample: the 4 nearest texels of a reduced (value, distance) buffer, bilinear weights cut
      // where their distance differs from this pixel's
      float upsample(sampler2D tex, vec2 texSize, vec2 uv, float dist, float sharp) {
        vec2 px = uv * texSize - 0.5, f = fract(px), t = 1.0 / texSize, b = (floor(px) + 0.5) * t;
        vec2 s0 = texture2D(tex, b).rg, s1 = texture2D(tex, b + vec2(t.x, 0.0)).rg;
        vec2 s2 = texture2D(tex, b + vec2(0.0, t.y)).rg, s3 = texture2D(tex, b + t).rg;
        vec4 w = vec4((1.0 - f.x) * (1.0 - f.y), f.x * (1.0 - f.y), (1.0 - f.x) * f.y, f.x * f.y);
        vec4 dz = abs(vec4(s0.g, s1.g, s2.g, s3.g) - dist) / max(dist, 0.1);
        w = w * max(vec4(0.0), 1.0 - dz * sharp) + 1e-4;
        return dot(vec4(s0.r, s1.r, s2.r, s3.r), w) / (w.x + w.y + w.z + w.w);
      }
      #endif
      #ifdef USE_AO
      uniform sampler2D tAO; uniform vec2 uAOSize; uniform float uAOMin, uAOLit, uAOSharp;
      #endif
      #ifdef USE_SHAFTS
      uniform sampler2D tShaft; uniform vec2 uShaftSize, uShaftNear; uniform float uShaftSharp; uniform vec3 uShaftCol;
      #endif
      float hue01(vec3 c) {
        float mx = max(c.r, max(c.g, c.b)), d = mx - min(c.r, min(c.g, c.b));
        if (d < 1e-5) return 0.0;
        float h = mx == c.r ? mod((c.g - c.b) / d, 6.0) : (mx == c.g ? (c.b - c.r) / d + 2.0 : (c.r - c.g) / d + 4.0);
        return h / 6.0;
      }
      void main() {
        vec3 c = texture2D(tHdr, vUv).rgb;
        float skyPx = 0.0; // (big pass 49) 1 on the sky dome while SKY49 is on (needs the depth buffer)
        #if defined( USE_AO ) || defined( USE_SHAFTS )
        float dRaw = texture2D(tDepth, vUv).x;
        bool isSky = dRaw >= 0.99999;
        float dist = isSky ? 1.0e4 : -perspectiveDepthToViewZ(dRaw, uNear, uFar);
        skyPx = isSky ? uSky49.x : 0.0;
        ${SEAFIN334.on ? SKY334_GL + ' // SEAFIN334 the far sea at the sea, by the far plane: as the sky' : ''}
        // DESERT283 heat shimmer: the far sand and the low sky above it ripple (a screen offset by the depth)
        if (uHeat283.x > 0.001) {
          float hk = isSky ? 0.0 : smoothstep(uHeat283.z, uHeat283.w, dist);
          if (hk > 0.01) {
            float t = uHeat283.y;
            vec2 o = vec2(sin(vUv.y * 420.0 + t * 7.0 + sin(vUv.x * 37.0 + t) * 2.0), sin(vUv.x * 160.0 + vUv.y * 310.0 - t * 5.3)) * vec2(0.0016, 0.0011) * uHeat283.x * hk;
            c = texture2D(tHdr, vUv + o).rgb;
          }
        }
        #endif
        #ifdef USE_AO
        // contact shade on the scene colour only (not on bloom): full in shade, eased in direct sun, none on
        // fire / glowing blades / anything already brighter than white
        float ao = isSky ? 1.0 : max(upsample(tAO, uAOSize, vUv, dist, uAOSharp), uAOMin);
        float l0 = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float k = (1.0 - uAOLit * smoothstep(0.3, 0.9, l0)) * (1.0 - smoothstep(1.2, 2.2, l0));
        if (uUnder330 > 0.5) k *= exp(-dist * 0.16); // DIVE330 (the water between lies over it)
        c *= mix(1.0, ao, k);
        #ifdef AO_VIEW
        gl_FragColor = vec4(vec3(ao), 1.0); return;
        #endif
        #endif
        #if defined( USE_AO ) || defined( USE_SHAFTS )
        if (uUnder330 > 0.5) dist = min(dist, 2.4); // DIVE330 under the water: none of the air's layers below
        #endif
        #ifdef USE_SHAFTS
        // sunlit air, after AO and before bloom; faded in over the first metres (hunter, a close beast)
        // (pass 161, VEIL161) under a low sun the fade-in starts farther out (uV161.x = 0: the old range exactly)
        vec3 shaft = uShaftCol * upsample(tShaft, uShaftSize, vUv, dist, uShaftSharp)
          * smoothstep(mix(uShaftNear.x, uV161.y, uV161.x), mix(uShaftNear.y, uV161.z, uV161.x), dist);
        // (big pass 49) over the sky the 30 m ray of lit air was a flat milky veil: only SKY49.shaftSky of it
        // (big pass 93, AIR93) and only keepFar of it on the far trees: the beams stay in the near / mid air
        shaft *= mix(1.0, mix(1.0, uA93.y, smoothstep(uA93.z, uA93.w, dist) * (1.0 - skyPx)), uA93.x);
        // (big pass 149, TREES149.shaft) the clear afternoon: past the fight's plane the shaft light was a milky
        // sheet over the trees 15-45 m off; there only uT149P.y of it is left (the hunter and a boar in reach keep theirs)
        // (uT149Q: above the figures' height - x / y m over the hunter's ground - the cut starts nearer, z / w m:
        // the sheet over the crowns and upper trunks 8-15 m off toward the sun)
        if (uT149P.x > 0.001) {
          float t9H = smoothstep(uT149Q.x, uT149Q.y, (uCamWorld45 * vec4(viewPos(vUv, -dist), 1.0)).y - uT149G);
          shaft *= 1.0 - uT149P.x * (1.0 - uT149P.y) * max(smoothstep(uT149P.z, uT149P.w, dist), t9H * smoothstep(uT149Q.z, uT149Q.w, dist)) * (1.0 - skyPx);
        }
        // (pass 161, VEIL161) low sun: a near pixel darker than the shaft light it would get (the coat, the boar,
        // a trunk) keeps most of that light off; lit ground, open air and the far trees are not touched
        if (uV161.x > 0.001) {
          float v1S = dot(shaft, vec3(0.2126, 0.7152, 0.0722)) * uV161B.z;
          float v1D = 1.0 - clamp(dot(c, vec3(0.2126, 0.7152, 0.0722)) / max(v1S, 1e-4), 0.0, 1.0);
          shaft *= 1.0 - uV161.x * uV161.w * v1D * (1.0 - smoothstep(uV161B.x, uV161B.y, dist));
        }
        c += shaft * mix(1.0, uSky49.y, skyPx);
        #ifdef SHAFT_VIEW
        c = shaft * 4.0;
        #endif
        #endif
        #if defined( USE_AO ) || defined( USE_SHAFTS )
        // (big pass 45, GRADE45 backdrop / air) needs the depth buffer (medium / high quality)
        if (uG45 > 0.5 && !isSky) {
          // fight clearing: with the camera inside the clearing, the tree wall round its rim goes a little darker
          // and cooler, so the boar's warm brown stands off it (world position from depth)
          vec3 wp45 = (uCamWorld45 * vec4(viewPos(vUv, -dist), 1.0)).xyz;
          float bdIn = 1.0 - smoothstep(uBackdrop.z, uBackdrop.z + uBackdrop.w, length(uCamWorld45[3].xz - uBackdrop.xy));
          float bdR = length(wp45.xz - uBackdrop.xy);
          float bd = bdIn * smoothstep(uBackdrop.z + uBackRing.x, uBackdrop.z + uBackRing.y, bdR)
            * (1.0 - smoothstep(uBackdrop.z + uBackRing.y, uBackdrop.z + uBackRing.z, bdR));
          c *= mix(vec3(1.0), uBackK, bd);
          // aerial perspective: past uAir.x m the scene loses fine contrast (blend toward a 4-tap local mean),
          // saturation, and takes a cool haze, so the near 10 m stays crisp and the background recedes
          float ak = pow(smoothstep(uAir.x, uAir.y, dist), uAir.z);${SEAFIN334.on ? ' ak *= 1.0 - sk334; // SEAFIN334 (no air on it, as on the sky)' : ''}
          if (ak > 0.001) {
            vec3 raw = texture2D(tHdr, vUv).rgb;
            vec2 p1 = vec2(1.0, 0.35) * uAirK.w * uTexel45, p2 = vec2(-0.35, 1.0) * uAirK.w * uTexel45;
            vec3 avg = 0.25 * (textureLod(tHdr, vUv + p1, 0.0).rgb + textureLod(tHdr, vUv - p1, 0.0).rgb
              + textureLod(tHdr, vUv + p2, 0.0).rgb + textureLod(tHdr, vUv - p2, 0.0).rgb);
            c = max(c + (min(avg, raw * 3.0 + 0.5) - raw) * uAirK.z * ak, 0.0);
            float la = dot(c, vec3(0.2126, 0.7152, 0.0722));
            c = mix(c, vec3(la), uAirK.x * ak);
            // (big pass 93, AIR93) sun-side tinted haze, dark shapes held in the mid distance
            vec3 hz93 = uAirCol;
            float hk93 = uAirK.y * ak;
            if (uA93.x > 0.5) {
              vec2 vd93 = normalize(wp45.xz - uCamWorld45[3].xz + vec2(1e-5, 0.0));
              float sf93 = dot(vd93, normalize(uA93S.xz + vec2(1e-5, 0.0))) * 0.5 + 0.5;
              sf93 = sf93 * sf93;
              hz93 *= mix(uA93C * uA93V.y, uA93W * uA93V.x, sf93);
              hk93 *= 1.0 - air93Hold(c, hz93, uA93V.z, ak);
            }
            c = mix(c, hz93, hk93);
          }
        }
        // (big pass 80, RAIN80 mist) heavy rain: fine spray in the air, from a few metres out, toward the haze
        if (uR80P.y > 0.001 && !isSky) {
          float mf = 1.0 - exp(-max(dist - 2.5, 0.0) / uR80Q.y);
          float mk = uR80P.y * mf;${SEAFIN334.on ? ' mk *= 1.0 - sk334; // SEAFIN334 (nor mist)' : ''}
          vec3 mc = uAirCol * (1.0 + 0.6 * uR80P.z);
          if (uA93.x > 0.5) { // (big pass 93, AIR93) cooler, darker mist; dark shapes held in the mid distance
            mc *= uA93RC * uA93R.y;
            mk *= 1.0 - air93Hold(c, mc, uA93R.x, mf);
          }
          c = mix(c, mc, mk);
        }
        // (big pass 82, DUSK82 haze) golden hour: layered haze in the distance, thicker low, warm and brighter
        // toward the low sun (forward scatter), lilac-cool away from it; the near ~14 m untouched
        if (uD82.x > 0.001 && !isSky) {
          vec3 wp82 = (uCamWorld45 * vec4(viewPos(vUv, -dist), 1.0)).xyz;
          vec3 vd82 = normalize(wp82 - uCamWorld45[3].xyz);
          float hk82 = 1.0 - exp(-max(dist - ${DUSK82.haze.from.toFixed(1)}, 0.0) / ${DUSK82.haze.scale.toFixed(1)});
          hk82 *= mix(0.45, 1.0, exp(-max(wp82.y - uCamWorld45[3].y + 1.0, 0.0) / ${DUSK82.haze.low.toFixed(1)}));
          float az82 = max(dot(normalize(vd82.xz + vec2(1e-5, 0.0)), normalize(uD82S.xz + vec2(1e-5, 0.0))), 0.0);
          float sw82 = pow(az82, ${DUSK82.haze.sunPow.toFixed(1)});
          vec3 hc82 = uAirCol * mix(vec3(${DUSK82.haze.cool.map((v) => v.toFixed(3)).join(', ')}), vec3(${DUSK82.haze.warm.map((v) => v.toFixed(3)).join(', ')}) * (1.0 + uD82.z * sw82), sw82);
          float dk82 = clamp(uD82.x * hk82, 0.0, 0.9);${SEAFIN334.on ? ' dk82 *= 1.0 - sk334; // SEAFIN334 (nor the dusk haze)' : ''}
          if (uA93.x > 0.5) dk82 *= 1.0 - air93Hold(c, hc82, uA93V.w, hk82); // (big pass 93, AIR93) dark shapes held
          c = mix(c, hc82, dk82);
        }
        #endif
        // wide levels weigh more: a soft glow round the fire, not a tight halo on every leaf edge
        vec3 b = texture2D(tB0, vUv).rgb * 0.12 + texture2D(tB1, vUv).rgb * 0.18 + texture2D(tB2, vUv).rgb * 0.24
          + texture2D(tB3, vUv).rgb * 0.24 + texture2D(tB4, vUv).rgb * 0.22;
        c += b * uBloom;
        // (big pass 142, LIGHT142) the frame is now exposed for the sunlit ground (the weather's exposure): what was
        // already brighter than white before exposure (fire, hot steel, glints on tusk / blade / water, sunlit birch
        // bark) is scaled back by the same amount, so the highlights stay where they were and nothing new clips.
        // near142: 1 in the near plane, 0 from the middle distance out (and on the sky).
        float near142 = 1.0;
        #if defined( USE_AO ) || defined( USE_SHAFTS )
        near142 = 1.0 - smoothstep(uL142C.x, uL142C.y, dist);
        #endif
        if (uL142B.w > 0.5) {
          float lh = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c *= mix(1.0, uL142B.x, smoothstep(uL142B.y, uL142B.z, lh) * (1.0 - skyPx));
        }
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        #ifdef GRADE_OLD
        // grade (linear light): shade a little cool, light a little warm, greens slightly calmer
        c *= mix(vec3(0.94, 0.98, 1.06), vec3(1.05, 1.0, 0.93), smoothstep(0.02, 0.6, l));
        float g = max(0.0, c.g - max(c.r, c.b));
        c = mix(c, vec3(l), 0.06 + 0.25 * clamp(g / max(l, 1e-3), 0.0, 1.0) * 0.4);
        #else
        // film grade: S on luminance in stops (darker shade, lifted mids, linear top), hue kept
        float e = log2(max(l, 1e-5) / 0.18);
        // (big pass 45) a softer toe and a lift on the deep shade (uShadeLift.x stops at uShadeLift.y stops and
        // below, none from uShadeLift.z up), then a tiny sky-tinted floor: the shaded path is no longer crushed
        float e2 = e + mix(uToe, uToe45, uG45) * clamp(e, -3.0, 0.0) + uLift * mix(1.0, uSky49.z, skyPx) * exp(-(e - uLiftAt) * (e - uLiftAt) / (2.0 * uLiftWidth * uLiftWidth))
          + uG45 * uShadeLift.x * (1.0 - smoothstep(uShadeLift.y, uShadeLift.z, e))
          + uD82.y * (1.0 - smoothstep(-3.0, -0.8, e)) * (1.0 - skyPx); // (big pass 82) dusk: the deep shade not crushed
        c *= exp2(e2 - e);
        l *= exp2(e2 - e);
        c += uG45 * uShadeFloor * (1.0 - smoothstep(0.0, 0.06, l));
        l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        // split tone: blue-green shade, amber sun (each tint divided by its luma: brightness unchanged); blue
        // hues (the sky between the crowns) mostly keep their colour so the amber does not grey the sky
        float hu = hue01(c);
        vec3 tint = mix(uShadeTint / dot(uShadeTint, vec3(0.2126, 0.7152, 0.0722)),
          uSunTint / dot(uSunTint, vec3(0.2126, 0.7152, 0.0722)), smoothstep(uTintRange.x, uTintRange.y, l));
        float bw = smoothstep(0.47, 0.52, hu) * (1.0 - smoothstep(0.7, 0.75, hu));
        c *= mix(tint, vec3(1.0), 0.8 * bw);
        // (big pass 45) sunlit yellow / yellow-green highlights roll off: less saturation, a touch less value
        if (uG45 > 0.5) {
          float hs = hue01(c), ls = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float hk = smoothstep(uSunHue.x, uSunHue.y, hs) * (1.0 - smoothstep(uSunHue.z, uSunHue.w, hs)) * smoothstep(uSunK.z, uSunK.w, ls);
          c = mix(c, vec3(ls), uSunK.x * hk) * (1.0 - uSunK.y * hk);
        }
        // calmer greens and yellow-greens only; reds, browns and oranges keep their colour
        hu = hue01(c);
        float gw = smoothstep(0.14, 0.2, hu) * (1.0 - smoothstep(0.42, 0.48, hu));
        l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c = mix(c, vec3(l), uGreenSat * gw);
        #endif
        // (big pass 142, LIGHT142) depth planes: the near plane (the hunter, a boar in reach, the ground at his feet)
        // gets a steeper log-luminance slope round the pivot and a little more saturation; both fade out toward the
        // middle distance, where the aerial haze takes over. Hue kept.
        if (uL142B.w > 0.5 && near142 > 0.001) {
          float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c *= exp2(clamp(log2(max(l2, 1e-5) / max(uL142.y, 1e-3)), -3.0, 1.5) * uL142.x * near142);
          l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c = max(mix(vec3(l2), c, 1.0 + uL142.z * near142), 0.0);
        }
        // (big pass 80, RAIN80) the rain grade: flatter (log slope round mid grey taken off), a little darker and
        // cooler (luma-kept tint), and the lightning's brief cool lift of the whole frame
        if (uR80P.x + uR80Q.x + uR80P.w + uR80P.z > 0.0) {
          float lr = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c *= exp2(-clamp(log2(max(lr, 1e-5) / 0.18), -4.0, 2.0) * uR80P.x);
          c *= 1.0 - uR80Q.x;
          vec3 ct = vec3(${RAIN80.cool.map((v) => v.toFixed(3)).join(', ')});
          c *= mix(vec3(1.0), ct / dot(ct, vec3(0.2126, 0.7152, 0.0722)), uR80P.w);
          c += uR80P.z * vec3(0.16, 0.17, 0.2) * (0.4 + min(lr, 1.0));
        }
        // vignette: the frame's corners fall off ~20% (light-structure pass: 0.28 sank the already dark frame edges)
        // hit impact (main.js, SLASH.post): a moment of harder contrast around mid grey (log-luminance slope,
        // hue kept) and the frame's edges closing in, so the blow lands on the whole screen for ~0.2 s
        if (uImpact.y > 0.0) {
          float li = dot(c, vec3(0.2126, 0.7152, 0.0722));
          c *= exp2(clamp(log2(max(li, 1e-5) / 0.18), -4.0, 1.5) * uImpact.y); // sky / fire not pushed far
        }
        vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
        c *= 1.0 - min(0.85, 0.2 + uImpact.x + uL142.w) * smoothstep(0.35 - 0.2 * uImpact.x, 1.05, length(q)); // (big pass 142: + LIGHT142 vig)
        gl_FragColor = vec4(max(c, 0.0), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  let w = 0, h = 0;
  const resize = () => {
    renderer.getDrawingBufferSize(size);
    if (size.x === w && size.y === h) return;
    w = size.x; h = size.y;
    if (hdr.depthTexture) { hdr.depthTexture.image.width = w; hdr.depthTexture.image.height = h; }
    hdr.setSize(w, h);
    let lw = w, lh = h;
    for (let i = 0; i < N; i++) {
      lw = Math.max(1, Math.round(lw / 2)); lh = Math.max(1, Math.round(lh / 2));
      down[i].setSize(lw, lh); tmp[i].setSize(lw, lh);
    }
    if (ao) {
      const s = Math.min(AO.scale, AO.maxWidth / w);
      const aw = Math.max(1, Math.round(w * s)), ah = Math.max(1, Math.round(h * s));
      aoA.setSize(aw, ah); aoB.setSize(aw, ah);
    }
    if (shafts) {
      const s = Math.min(SHAFTS.scale, SHAFTS.maxWidth / w);
      const sw = Math.max(1, Math.round(w * s)), sh = Math.max(1, Math.round(h * s));
      shA.setSize(sw, sh); shB.setSize(sw, sh);
    }
  };
  const setDepthUniforms = (u, camera) => {
    const e = camera.projectionMatrix.elements;
    u.uProj.value.set(e[0], e[5]); u.uNear.value = camera.near; u.uFar.value = camera.far;
  };
  const renderAO = (camera) => {
    const u = aoMat.uniforms;
    setDepthUniforms(u, camera);
    u.uFullTexel.value.set(1 / w, 1 / h); u.uAspectInv.value = h / w;
    u.uRadius.value = AO.radius; u.uIntensity.value = AO.intensity; u.uBias.value = AO.bias; u.uFlat.value = AO.flat;
    u.uFadeStart.value = AO.fadeStart; u.uFadeEnd.value = AO.fadeEnd; u.uMaxScreen.value = AO.maxScreen;
    pass(aoMat, aoA);
    aoBlur.uniforms.uSharp.value = AO.sharp;
    aoBlur.uniforms.tSrc.value = aoA.texture; aoBlur.uniforms.uDir.value.set(1 / aoA.width, 0);
    pass(aoBlur, aoB);
    aoBlur.uniforms.tSrc.value = aoB.texture; aoBlur.uniforms.uDir.value.set(0, 1 / aoA.height);
    pass(aoBlur, aoA);
    const f = final.uniforms;
    f.uAOSize.value.set(aoA.width, aoA.height);
    f.uAOMin.value = AO.min; f.uAOLit.value = AO.lit; f.uAOSharp.value = AO.sharp;
  };
  const shaftColor = new THREE.Vector3();
  const sunDir = new THREE.Vector3();
  const renderShafts = (scene, camera, self) => {
    const light = self.light, f = final.uniforms;
    const map = light && light.castShadow && light.shadow.map;
    if (!map || self.shaftStrength <= 0) { f.uShaftCol.value.set(0, 0, 0); return; }
    const u = shaftMat.uniforms;
    setDepthUniforms(u, camera);
    u.tShadow.value = map.texture;
    u.uShadowMat.value.copy(light.shadow.matrix);
    u.uCamWorld.value.copy(camera.matrixWorld);
    u.uSunDir.value.copy(sunDir.subVectors(light.position, light.target.position).normalize());
    const sunY = sunDir.y;
    u.uGroundY.value = self.groundY;
    u.uMaxDist.value = SHAFTS.maxDist; u.uNearStart.value = SHAFTS.nearStart; u.uEdge.value = SHAFTS.edge;
    u.uTapR.value = SHAFTS.tapRadius; u.uTop.value = SHAFTS.top; u.uTopBand.value = SHAFTS.topBand;
    u.uShadeCut.value = SHAFTS.shadeCut; u.uG.value = SHAFTS.g; u.uIso.value = SHAFTS.iso;
    u.uFarFade.value.set(SHAFTS.farFade0, SHAFTS.farFade1, SHAFTS.farKeep);
    pass(shaftMat, shA);
    aoBlur.uniforms.uSharp.value = SHAFTS.sharp;
    aoBlur.uniforms.tSrc.value = shA.texture; aoBlur.uniforms.uDir.value.set(1 / shA.width, 0);
    pass(aoBlur, shB);
    aoBlur.uniforms.tSrc.value = shB.texture; aoBlur.uniforms.uDir.value.set(0, 1 / shA.height);
    pass(aoBlur, shA);
    const k = light.intensity * SHAFTS.density * self.shaftStrength;
    const fog = scene.fog ? scene.fog.color : light.color;
    shaftColor.set(light.color.r, light.color.g, light.color.b).multiplyScalar(SHAFTS.sunMix)
      .add(sunDir.set(fog.r, fog.g, fog.b).multiplyScalar(1 - SHAFTS.sunMix)).multiplyScalar(k);
    f.uShaftCol.value.copy(shaftColor);
    f.uShaftSize.value.set(shA.width, shA.height); f.uShaftSharp.value = SHAFTS.sharp;
    f.uShaftNear.value.set(SHAFTS.nearFade0, SHAFTS.nearFade1);
    const V1 = VEIL161, v1Y0 = Number(V1.sunY[0]) || 0, v1Y1 = Math.max(Number(V1.sunY[1]) || 0, v1Y0 + 1e-3);
    let v1K = Number.isFinite(sunY) ? 1 - Math.min(1, Math.max(0, (sunY - v1Y0) / (v1Y1 - v1Y0))) : 0;
    v1K = V1.on ? v1K * v1K * (3 - 2 * v1K) : 0;
    const v1N0 = Math.max(0, Number(V1.near[0]) || 0), v1H0 = Math.max(0, Number(V1.holdFade[0]) || 0);
    f.uV161.value.set(v1K, v1N0, Math.max(Number(V1.near[1]) || 0, v1N0 + 1e-3), Math.min(1, Math.max(0, Number(V1.hold) || 0)));
    f.uV161B.value.set(v1H0, Math.max(Number(V1.holdFade[1]) || 0, v1H0 + 1e-3), Math.max(1e-3, Number(V1.holdRef) || 0), 0);
  };
  const setGrade45Uniforms = (scene, camera, self93) => {
    const G = GRADE45, u = final.uniforms;
    u.uG45.value = G.on ? 1 : 0;
    u.uToe45.value = G.toe;
    const L = LIGHT142.live;
    u.uBloom.value = BLOOM * L.bloom;
    const k198 = Number.isFinite(self93.shadeLiftK) ? Math.min(4, Math.max(1, self93.shadeLiftK)) : 1;
    u.uShadeLift.value.set(G.shadeLift * L.shadeLift * k198, G.shadeFrom[0], G.shadeFrom[1]);
    u.uShadeFloor.value.set(...G.floorTint).multiplyScalar(G.shadeFloor);
    u.uSunHue.value.set(...G.sunHue);
    u.uSunK.value.set(G.sunDesat * L.sunDesat, G.sunDim * L.sunDesat, G.sunLum[0], G.sunLum[1]);
    u.uAir.value.set(...G.air);
    if (AIR359.on && LIVE359.k > 0.002) { u.uAir.value.x += (AIR359.grade[0] - u.uAir.value.x) * LIVE359.k; u.uAir.value.y += (AIR359.grade[1] - u.uAir.value.y) * LIVE359.k; }
    u.uAirK.value.set(G.airSat * L.airSat, G.airHaze * L.airHaze, G.airSoft, G.airPx);
    const fc = scene.fog ? scene.fog.color : null;
    if (fc) u.uAirCol.value.set(fc.r * G.airTint[0], fc.g * G.airTint[1], fc.b * G.airTint[2]).multiplyScalar(G.airValue * L.airValue);
    u.uTexel45.value.set(1 / w, 1 / h);
    u.uCamWorld45.value.copy(camera.matrixWorld);
    const B = G.backdrop;
    u.uBackdrop.value.set(B.centre[0], B.centre[1], B.radius, B.camIn);
    u.uBackRing.value.set(...B.ring);
    u.uBackK.value.set(...B.k);
    u.uSky49.value.set(SKY49.on ? 1 : 0, SKY49.shaftSky, SKY49.liftSky);
    const A = AIR93;
    u.uA93.value.set(A.on ? 1 : 0, A.keepFar, A.fade[0], A.fade[1]);
    const T9 = TREES149.shaft, t9F0 = Number(T9.fade[0]) || 0;
    u.uT149P.value.set(TREES149.on ? Math.min(1, Math.max(0, Number(TREES149.live.k) || 0)) : 0, Math.min(1, Math.max(0, Number(T9.keepFar) || 0)),
      t9F0, Math.max(Number(T9.fade[1]) || 0, t9F0 + 1e-3));
    const t9H0 = Number(T9.high[0]) || 0, t9N0 = Number(T9.highFade[0]) || 0;
    u.uT149Q.value.set(t9H0, Math.max(Number(T9.high[1]) || 0, t9H0 + 1e-3), t9N0, Math.max(Number(T9.highFade[1]) || 0, t9N0 + 1e-3));
    u.uT149G.value = Number.isFinite(self93.groundY) ? self93.groundY : 0; if (u.uUnder330) u.uUnder330.value = self93.under330 || 0;
    u.uA93V.value.set(A.sunValue, A.shadeValue, A.darkHold, A.duskHold);
    u.uA93R.value.set(A.rainHold, A.rainValue, 0, 0);
    u.uA93W.value.set(...A.sunWarm); u.uA93C.value.set(...A.shadeCool); u.uA93RC.value.set(...A.rainCol);
    const sl = self93.light;
    if (sl) u.uA93S.value.set(sl.position.x - sl.target.position.x, sl.position.y - sl.target.position.y, sl.position.z - sl.target.position.z, 0);
  };
  return {
    enabled,
    hdr,
    grade45: GRADE45,
    ao: AO,
    aoOn: !!ao,
    shafts: SHAFTS,
    shaftsOn: !!shafts,
    air93: AIR93,
    gradeOld,
    light: null,
    under330: 0,
    groundY: 0,
    shaftStrength: 1,
    grade: { shade: final.uniforms.uShadeTint.value, sun: final.uniforms.uSunTint.value, greenSat: final.uniforms.uGreenSat },
    impactVignette: 0, impactContrast: 0,
    shadeLiftK: 1,
    render(scene, camera) {
      if (before) before();
      if (this.light) {
        if (this.shadowRadius0 === undefined) this.shadowRadius0 = this.light.shadow.radius;
        this.light.shadow.radius = GRADE45.on ? Math.max(this.shadowRadius0, GRADE45.shadowRadius) : this.shadowRadius0;
      }
      if (!this.enabled) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      resize();
      setGrade45Uniforms(scene, camera, this);
      renderer.setRenderTarget(hdr);
      renderer.render(scene, camera);
      if (SEAFIN334.on) final.uniforms.uCam334.value.copy(camera.matrixWorld);
      if (ao || shafts) setDepthUniforms(final.uniforms, camera);
      if (ao) renderAO(camera);
      if (shafts) renderShafts(scene, camera, this);
      bright.uniforms.tSrc.value = hdr.texture;
      bright.uniforms.uTexel.value.set(0.5 / w, 0.5 / h);
      pass(bright, down[0]);
      for (let i = 1; i < N; i++) {
        downMat.uniforms.tSrc.value = down[i - 1].texture;
        downMat.uniforms.uTexel.value.set(0.5 / down[i - 1].width, 0.5 / down[i - 1].height);
        pass(downMat, down[i]);
      }
      for (let i = 0; i < N; i++) {
        blur.uniforms.tSrc.value = down[i].texture;
        blur.uniforms.uDir.value.set(1 / down[i].width, 0);
        pass(blur, tmp[i]);
        blur.uniforms.tSrc.value = tmp[i].texture;
        blur.uniforms.uDir.value.set(0, 1 / down[i].height);
        pass(blur, down[i]);
      }
      const u = final.uniforms;
      u.tB0.value = down[0].texture; u.tB1.value = down[1].texture; u.tB2.value = down[2].texture;
      u.tB3.value = down[3].texture; u.tB4.value = down[4].texture;
      u.uAspect.value = w / h;
      u.uImpact.value.set(this.impactVignette, this.impactContrast);
      pass(final, null);
    },
  };
}
