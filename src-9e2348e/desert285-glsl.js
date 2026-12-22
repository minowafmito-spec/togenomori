import { DESERT285 } from './desert285-data.js';
import { RIPPLE358, ripple358GLSL } from './ripple358.js';
import { DOOR321 } from './spire316.js';
import { SOUTH361 } from './south361.js';
import { RANGE355, range355GLSL } from './range355.js';
const f3 = (v) => Number(v).toFixed(4);
const v3 = (a) => `vec3(${a.map((v) => Number(v).toFixed(4)).join(', ')})`;
export function sandPatch285(frag, rk0, pale) {
  const S = DESERT285.sand, M = S.mid;
  const a = frag.indexOf('/*285B<*/'), b = frag.indexOf('/*>285B*/');
  if (a < 0 || b < 0 || !frag.includes('/*285A*/')) return frag;
  const mid = `
  // DESERT285 the middle distance: the lee slopes in shade, a light edge along the crests, drift ridges
  float d285 = length(vWp281 - cameraPosition);
  float dw285 = dot(gN.xz, wd);
  float open285 = (1.0 - vSand281.z) * (1.0 - pan) * smoothstep(0.2, 0.8, vSand281.y);
  col *= 1.0 - ${f3(M.lee)} * smoothstep(0.03, 0.17, dw285) * smoothstep(0.04, 0.2, slope) * open285;
  col = mix(col, ${pale}, ${f3(M.crest)} * smoothstep(-0.06, 0.0, dw285) * (1.0 - smoothstep(0.0, 0.08, dw285)) * smoothstep(0.1, 0.7, hRel) * open285);
  float wm285 = 2.4 * (n281(p * 0.033 + 2.0) - 0.5) * 2.0 + 0.8 * (n281(p * 0.11 + 9.0) - 0.5);
  float sM285 = (u + wm285) / ${f3(M.drift[0])};
  vec2 rM285 = rip281(sM285);
  float onM285 = smoothstep(0.28, 0.6, n281(p * 0.019 + 5.0)) * (1.0 - smoothstep(0.08, 0.3, max(fwidth(sM285), 0.8 * px / ${f3(M.drift[0])})))
    * smoothstep(3.0, 12.0, d285) * open285 * (1.0 - smoothstep(0.1, 0.26, slope));
  col *= 1.0 + (rM285.x - 0.5) * 2.0 * ${f3(M.drift[1])} * onM285;
  /*285A*/`;
  const rip = `/*285B<*/
  vec2 g2 = vec2(0.0);
  float rk = ${rk0};
  // one wind: the crests wander a little, and break - each runs a few metres and dies out; by distance they hand over
  // to the drift ridges (no pixel threshold alone: that drew rings round the lens)
  float wp285 = ${f3(S.warp[0])} * ((n281(p * ${f3(S.warp[1])}) - 0.5) * 2.0 + 0.45 * (n281(p * ${f3(S.warp[1] * 3.1)} + 7.0) - 0.5))
    + ${f3(S.warp[2])} * (n281(p * ${f3(S.warp[3])} + 3.0) - 0.5) * 2.0;
  float sL = (u + wp285) / ${f3(S.ripple[0][0])};
  float brL = smoothstep(${f3(S.breaks - 0.16)}, ${f3(S.breaks + 0.14)}, n281(vec2(u * 0.5, v * 0.15) + 3.0) * 0.6 + n281(vec2(u * 0.19, v * 0.06) + 11.0) * 0.4);
  float fL = (1.0 - smoothstep(0.1, 0.34, max(fwidth(sL), 0.8 * px / ${f3(S.ripple[0][0])}))) * (1.0 - smoothstep(${f3(S.fade[0][0])}, ${f3(S.fade[0][1])}, d285));
  vec2 rL = rip281(sL);
  g2 += wd * rL.y * ${f3(S.ripple[0][1])} * 0.11 * fL * brL * rk;
  diffuseColor.rgb *= 1.0 + (rL.x - 0.5) * 0.05 * fL * brL * rk;
  float sF = (u + wp285 * 0.6 + 0.05 * (n281(p * 1.7) - 0.5)) / ${f3(S.ripple[1][0])};
  float brF = smoothstep(0.22, 0.5, n281(vec2(u * 1.2, v * 0.36) + 5.0));
  float fF = (1.0 - smoothstep(0.1, 0.3, max(fwidth(sF), 0.8 * px / ${f3(S.ripple[1][0])}))) * (1.0 - smoothstep(${f3(S.fade[1][0])}, ${f3(S.fade[1][1])}, d285)) * (1.0 - uLow281);
  vec2 rF = rip281(sF);
  g2 += wd * rF.y * ${f3(S.ripple[1][1])} * 0.11 * fF * brF * rk;
  diffuseColor.rgb *= 1.0 + (rF.x - 0.5) * 0.04 * fF * brF * rk;
  g2 += wd * rM285.y * 0.045 * onM285;
  nW281 = normalize(gN - vec3(g2.x, 0.0, g2.y));
  /*>285B*/`;
  const rip1 = !RIPPLE358.on ? rip : `/*285B<*/
  vec2 g2 = vec2(0.0);
  float rk = ${rk0};${ripple358GLSL(S)}
  g2 += wd * rM285.y * 0.045 * onM285;
  nW281 = normalize(gN - vec3(g2.x, 0.0, g2.y));
  /*>285B*/`;
  return (frag.slice(0, a) + rip1 + frag.slice(b + '/*>285B*/'.length)).replace('/*285A*/', mid);
}
export const RING317 = !(typeof location !== 'undefined' && /[?&]ring317=0\b/.test(location.search));
export const HAZE317 = { in: DOOR321.on ? [50, 80] : [62, 96],   out: [695, 752], deep: [0.86, 0.83, 0.86], mid: [0.86, 0.83, 0.84], ext: [0.94, 0.94, 0.96], sat: 0.65, value: 0.95, tint: [0.97, 1, 1] };
const IN317 = `smoothstep(${HAZE317.in[0]}.0, ${HAZE317.in[1]}.0, cameraPosition.x)`;
export const haze317 = (was, to = HAZE317.deep) => (RING317 ? `mix(${was}, vec3(${to.map((v) => v.toFixed(3)).join(', ')}), ${IN317} * (1.0 - smoothstep(${HAZE317.out[0]}.0, ${HAZE317.out[1]}.0, cameraPosition.x)))` : was);
export const SKYTONE317 = RING317 ? `
#ifdef TONE_MAPPING
      gl_FragColor.rgb = toneMapping(gl_FragColor.rgb);
#endif` : '';
export function ringHaze317(c) {
  if (!RING317) return c;
  const H = HAZE317, l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, g = (v, i) => (l + (v - l) * H.sat) * H.value * H.tint[i] * H.deep[i];
  return c.setRGB(g(c.r, 0), g(c.g, 1), g(c.b, 2));
}
export const RAIN322 = { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('rain322') === '0'), keep: 0.3, dark: 0.36, thin: 0.6, from: [0.02, 0.14], k: 1.05 };
export function ringFragment285(R) {
  const F = DESERT285.far, n = F.layers.length, far355 = (old) => (RANGE355.on ? range355GLSL(old, F.night, RANGE355, RAIN322.on ? 'uWet' : '0.0') : old);
  return `uniform vec3 uFog, uSun; uniform float uK, uT, uDay${RAIN322.on ? ', uWet' : ''}; varying vec3 vRP;${RANGE355.on ? ' uniform sampler2D uR355a, uR355b; uniform vec4 uP355;' : ''}
      float rH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float rN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(rH(i), rH(i + vec2(1, 0)), f.x), mix(rH(i + vec2(0, 1)), rH(i + vec2(1, 1)), f.x), f.y); }
      // (periodic round the ring: the seam at az 0 / 1 closed)
      float rN1(float x, float per) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(rH(vec2(mod(i, per), 0.37)), rH(vec2(mod(i + 1.0, per), 0.37)), f); }
      void main() {
        if (uK < 0.003) discard;
        vec2 hz = normalize(vRP.xz);
        float az = atan(hz.y, hz.x) / 6.2832 + 0.5;
        float e = vRP.y / ${f3(R)};
        ${RING317 ? 'float e0 = e; ' : ''}float mir = ${f3(F.mirage)} * (1.0 - smoothstep(0.0, 0.03, e)) * uDay;
        e += mir * (sin(az * 900.0 + uT * 3.1) * 0.6 + sin(az * 2300.0 - uT * 4.7) * 0.4) * 0.35;
        float aa = max(fwidth(e), 1e-5) * 1.3;
        float sunSide = dot(hz, normalize(uSun.xz + vec2(1e-5, 0.0)));
        vec3 col = uFog; float cover = 0.0;
        ${far355(F.layers.map(([base, amp, cnt, share, seed, tone, ms], li) => `{
          vec3 own = mix(${v3(F.night)}, ${v3(tone)}, uDay), shade = own * mix(vec3(0.7), ${v3(F.shade)}, uDay);
          // layer ${li} (${li === 0 ? 'the farthest' : li === n - 1 ? 'the nearest' : 'between'}): dunes' long backs and a few flat-topped mesas
          float per = ${(cnt * 2).toFixed(1)};
          float ridge = rN1(az * per + ${seed.toFixed(1)}, per) * 0.6 + rN1(az * per * 4.0 + ${(seed + 3).toFixed(1)}, per * 4.0) * 0.28 + rN1(az * per * 11.0 + ${(seed + 5).toFixed(1)}, per * 11.0) * 0.12;
          float mz = rN1(az * ${cnt.toFixed(1)} + ${(seed + 7).toFixed(1)}, ${cnt.toFixed(1)});
          float mesa = smoothstep(0.56, 0.63, mz) * (0.72 + 0.28 * rN1(az * per * 1.5 + ${(seed + 11).toFixed(1)}, per * 1.5));
          float top = ${f3(base)} + ${f3(amp)} * (${f3(1 - ms)} * ridge + ${f3(ms)} * mesa) + 0.0012 * rN1(az * per * 40.0, per * 40.0);
          float m = 1.0 - smoothstep(top - aa, top + aa, e);
          // its own colour: the sun's side warm and lit, the other in blue shade; strata on the scarps; the haze
          // lying deeper at its foot, and deeper the farther the layer is
          // (looked at away from the sun its faces are lit; toward the sun they stand in their own shade)
          float lit = smoothstep(-0.6, 0.5, -sunSide + 0.7 * (rN1(az * per * 6.0 + 1.7, per * 6.0) - 0.5));
          vec3 lc = mix(shade, own, lit);
          float brk = rN1(az * per * 9.0 + ${(seed + 2).toFixed(1)}, per * 9.0);
          lc *= 1.0 + ${f3(F.strata)} * sin(e * ${(520 + li * 190).toFixed(1)} + mz * 9.0 + brk * 5.0) * mesa * smoothstep(0.3, 0.6, brk) - 0.12 * smoothstep(top - 0.012, top, e) * mesa;
          lc *= 0.9 + 0.2 * rN1(az * per * 3.0 + ${(seed + 9).toFixed(1)}, per * 3.0);
          float foot = 1.0 - smoothstep(0.0, max(top, 1e-3), e);
          lc = mix(uFog, lc, ${f3(share)} * (1.0 - ${f3(F.haze)} * foot * foot) * mix(0.75, 1.0, uDay));
          col = mix(col, lc, m);
          cover = max(cover, m);
        }`).join('\n        '))}
        float strip = (1.0 - smoothstep(0.0, 0.012, abs(e - 0.002))) * uDay * ${RING317 ? '0.12' : '0.3'};
        col = mix(col, uFog * 1.05, strip);
        cover = max(cover, strip);
        // (below the horizon the ring is the haze the far sand fades into)
        ${RING317 ? `col = mix(mix(uFog, col, 0.55), col, smoothstep(-0.012, 0.012, e)); cover *= smoothstep(${f3(-F.down)}, -0.004, e0);` : 'col = mix(uFog, col, smoothstep(-0.012, 0.004, e));'}
        ${RAIN322.on ? `{ vec3 L3 = vec3(0.3, 0.59, 0.11); float lw = dot(col, L3) / max(dot(uFog, L3), 1e-3); float wk = clamp(uWet * ${f3(RAIN322.k)}, 0.0, 1.0), eh = ${RING317 ? 'e0' : 'e'}; col = mix(col, uFog * mix(mix(0.8, ${f3(RAIN322.dark)}, smoothstep(0.0, ${f3(RAIN322.from[1] * 0.6)}, eh)), lw, ${f3(RAIN322.keep)}), wk * ${RANGE355.on ? 'smoothstep(-0.05, 0.03, eh)' : 'smoothstep(-0.004, 0.006, eh)'}); cover *= 1.0 - ${f3(RAIN322.thin)} * wk * smoothstep(${f3(RAIN322.from[0])}, ${f3(RAIN322.from[1])}, eh); }` : ''}
        ${SOUTH361.on ? 'cover *= 1.0 - smoothstep(0.16, 0.6, -hz.x); // SOUTH361 none behind the wood: there lies the sea (he sees over it from the top of the cliff at the desert\'s door)' : ''}
        if (cover < 0.004) discard;
        gl_FragColor = vec4(col, cover * uK);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`;
}
