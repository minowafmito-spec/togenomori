import * as THREE from 'three';
import { PHONE362 } from './phone362.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const GROUND364 = { on: PHONE362.on && !(Q && Q.get('ground364') === '0'), file: 'assets/phone/forest-ground.jpg',
  grain: 0.85,
  lod: 4.1 };
export async function picture364() {
  if (!GROUND364.on) return null;
  try { const t = await new THREE.TextureLoader().loadAsync(GROUND364.file); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; } catch { return null; }
}
export function groundFar364(d) {
  const m = new THREE.MeshLambertMaterial({ map: d.photo });
  m.name = 'Forest Ground364';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, d.uniforms, { uFar364: { value: d.far }, uEarth364: { value: d.earth } });
    s.vertexShader = 'attribute float aBare; varying float vBare; varying vec2 vGPos; varying float vSwCloud;\n' + d.cloud
      + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vBare = aBare; vGPos = position.xz; vSwCloud = cloud364(position.xz + vec2(0.0, ${d.z.toFixed(1)}));`);
    s.fragmentShader = `uniform sampler2D uFar364; uniform sampler2D uEarth364; varying float vBare; varying vec2 vGPos; varying float vSwCloud;
      ${d.declare}
      vec2 w4N = vec2(0.0);
      float gH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float gN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gH(i), gH(i + vec2(1, 0)), f.x), mix(gH(i + vec2(0, 1)), gH(i + vec2(1, 1)), f.x), f.y); }
      // a photograph's value over its own mean round there (the mean is in the picture already)
      float grain364(sampler2D t, vec2 q) {
        vec2 a = dFdx(q) * 512.0, b = dFdy(q) * 512.0;
        float l = 0.5 * log2(max(max(dot(a, a), dot(b, b)), 1e-6));
        return dot(texture2D(t, q).rgb, vec3(0.3, 0.59, 0.11)) / max(dot(textureLod(t, q, max(l, ${GROUND364.lod.toFixed(1)})).rgb, vec3(0.3, 0.59, 0.11)), 1e-3);
      }
` + s.fragmentShader.replace('#include <map_fragment>', `
      // the path: its line and breadth are the long program's, its earth the trodden one, and stones lie on it
      float w4Z = vGPos.y + ${d.z.toFixed(1)}, w4X = vGPos.x - pbLineX(w4Z);
      float w4P = (1.0 - smoothstep(-0.25, 0.15, abs(w4X) - pbHalfW(w4Z, w4X > 0.0 ? 1.0 : -1.0) + (gN(vGPos * 3.1 + 4.0) - 0.5) * 0.45)) * smoothstep(0.0, 4.0, w4Z) * clamp((56.0 - w4Z) / 8.0, 0.0, 1.0);
      float pathM = max(smoothstep(0.25, 0.75, vBare), w4P);
      vec2 w4C = floor(vGPos * 3.6), w4Q = fract(vGPos * 3.6) - 0.5 - (vec2(gH(w4C + 3.0), gH(w4C + 7.0)) - 0.5) * 0.5;
      float w4D = length(w4Q * vec2(1.0, 0.8 + 0.5 * gH(w4C + 13.0))) / mix(0.07, 0.2, gH(w4C + 11.0));
      float w4S = step(0.8, gH(w4C + 17.0)) * pathM * (1.0 - smoothstep(8.0, 15.0, length(vViewPosition))), w4T = w4S * (1.0 - smoothstep(0.82, 1.0, w4D));
      w4N = w4Q * w4T * 2.6;
      diffuseColor.rgb *= texture2D(uFar364, (vGPos + ${(d.size / 2).toFixed(1)}) / ${d.size.toFixed(1)}).rgb
        * mix(1.0, clamp(mix(grain364(map, vMapUv), grain364(uEarth364, mat2(0.6, 0.8, -0.8, 0.6) * vMapUv * 1.6), pathM), 0.3, 2.4), ${GROUND364.grain.toFixed(2)});
      diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.45 * w4S * (1.0 - smoothstep(0.9, 1.5, w4D))), mix(vec3(0.115, 0.105, 0.088), vec3(0.24, 0.225, 0.195), gH(w4C + 23.0)), w4T);
${d.dust ? `      { vec2 w8 = vec2(vGPos.x, vGPos.y + ${d.z.toFixed(1)}); float du8 = dust386(w8); if (du8 > 0.003) diffuseColor.rgb = mix(diffuseColor.rgb, sand386(w8) * ${d.dust}, du8); } // WAY386 the desert's sand on the bank's back slope
` : ''}      float gContact = ${d.contact};`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + (viewMatrix * vec4(w4N.x, 0.0, w4N.y, 0.0)).xyz);')
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      reflectedLight.directDiffuse *= vSwCloud;
      if (uWxWet > 0.001) { float w4G = uWxWet * ${d.wet}; reflectedLight.directDiffuse *= 1.0 - w4G; reflectedLight.indirectDiffuse *= 1.0 - w4G; }
${d.shade()}`);
  };
  m.customProgramCacheKey = () => 'ground364b' + (d.dust ? 'w386' : '');
  return m;
}
