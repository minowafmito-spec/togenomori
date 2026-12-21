const f = (v) => { const s = Number(v).toFixed(5); return /\./.test(s) ? s : s + '.0'; };
const v3 = (a) => 'vec3(' + a.map(f).join(', ') + ')';
export const HIDE363 = { lift: 0.68, floor: [0.019, 0.0125, 0.0078], rough: 0.9, rim: 0.4, carry: 0.05, ivory: [0.5, 0.43, 0.31] };
export function hide363(m, hair, d) {
  const W = d.wounds, R = d.ripple, H = HIDE363, off = hair.off || { x: 0, y: 0, z: 0 }, face = hair.face || {}, head = hair.part === 'Head' && hair.on !== false;
  m.bumpMap = null; m.metalness = 0; m.metalnessMap = null; m.roughness = H.rough; m.roughnessMap = null;
  const u = {
    uOff363: { value: [off.x, off.y, off.z] }, uOn363: { value: hair.on === false ? 0 : 1 }, uCx363: { value: hair.headCX !== undefined ? hair.headCX : 0 },
    uEyeL363: { value: head && face.eyeL ? [face.eyeL.x, face.eyeL.y, face.eyeL.z] : [0, -1e3, 0] }, uEyeR363: { value: head && face.eyeR ? [face.eyeR.x, face.eyeR.y, face.eyeR.z] : [0, -1e3, 0] },
    uBMud: d.mud, uBWet: d.wet, uFace59: d.face, uWoundN: d.wound.uWoundN, uWP: d.wound.uWP, uWD: d.wound.uWD, uWN: d.wound.uWN, uFl64P: d.flP, uFl64A: d.flA, uM132d: d.sun,
  };
  m.userData.spineGlowU = { value: 0 };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform vec3 uOff363; uniform vec4 uFl64P; uniform vec4 uFl64A; varying vec4 vP363; varying vec3 vN363;
        attribute vec2 aTusk;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vP363 = vec4(position + uOff363, aTusk.y); vN363 = normal; // w: the tusk
        if (uFl64A.x > 0.0 && uFl64P.w < ${f(R.len)}) { // the skin's ripple out from a blow (beast.js FLINCH64)
          float d3 = distance(vP363.xyz, uFl64P.xyz), w3 = uFl64P.w * ${f(R.speed)};
          transformed += normal * (uFl64A.x * exp(-uFl64P.w * ${f(R.decay)}) * exp(-d3 / ${f(R.fall)}) * (1.0 - smoothstep(0.0, ${f(R.wave)}, d3 - w3)) * sin((d3 - w3) * ${f(2 * Math.PI / R.wave)} - 1.5708));
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec4 uBMud; uniform float uBWet; uniform vec4 uFace59; uniform float uOn363; uniform float uCx363; uniform vec3 uEyeL363; uniform vec3 uEyeR363;
        uniform int uWoundN; uniform vec4 uWP[${W.max}]; uniform vec4 uWD[${W.max}]; uniform vec4 uWN[${W.max}];
        uniform vec4 uM132d; varying vec4 vP363; varying vec3 vN363; float wet363 = 0.0; float tusk363 = 0.0;
        float h363(vec3 p) { p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n363(vec3 p) { vec3 i = floor(p), w = fract(p); w = w * w * (3.0 - 2.0 * w); return mix(mix(mix(h363(i), h363(i + vec3(1, 0, 0)), w.x), mix(h363(i + vec3(0, 1, 0)), h363(i + vec3(1, 1, 0)), w.x), w.y), mix(mix(h363(i + vec3(0, 0, 1)), h363(i + vec3(1, 0, 1)), w.x), mix(h363(i + vec3(0, 1, 1)), h363(i + vec3(1, 1, 1)), w.x), w.y), w.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (uOn363 > 0.5) {
          vec3 n3 = normalize(vN363), o3 = vP363.xyz;
          tusk363 = smoothstep(0.35, 0.65, vP363.w);
          // the coat's blacks are lifted to its brown; the tusks keep their ivory, a little of their own lines in it
          float l3 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          diffuseColor.rgb = mix(diffuseColor.rgb * ${f(H.lift)} * (1.0 - 0.45 * smoothstep(0.12, 0.5, l3)) + ${v3(H.floor)}, ${v3(H.ivory)} * (0.55 + 0.5 * smoothstep(0.05, 0.9, l3)), tusk363);
          // the wallow's mud: the legs and the belly, and the flank he rolled on; fresh near black, dry pale
          if (uBMud.x > 0.0) {
            float g3 = n363(o3 * 9.0) * 0.6 + n363(o3 * 31.0) * 0.4, roll3 = mix(uBMud.z, uBMud.w, step(uCx363, o3.x));
            float k3 = smoothstep(0.35, 0.65, uBMud.x * (0.35 + 0.9 * max(1.0 - smoothstep(0.3, 0.8, o3.y), roll3)) * (0.6 + 0.8 * g3)) * (1.0 - 0.8 * tusk363);
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.038, 0.027, 0.019), vec3(0.2, 0.15, 0.1), uBMud.y * (1.0 - uBWet)) * (0.7 + 0.6 * g3), k3 * 0.85);
            wet363 = k3 * 0.35 * (1.0 - uBMud.y);
          }
          diffuseColor.rgb *= 1.0 - 0.3 * uBWet; wet363 = max(wet363, 0.35 * uBWet);
          // the cuts (beast.js WOUNDS): xyz + half length, the blade's way + half width, the surface's normal + age
          for (int i = 0; i < ${W.max}; i++) {
            if (i >= uWoundN || tusk363 > 0.5) break;
            vec4 p3 = uWP[i], t3 = uWD[i], a3 = uWN[i]; vec3 q3 = o3 - p3.xyz;
            float r3 = p3.w * 1.3 + t3.w * ${f(W.matW)} + ${f(W.matAdd + W.run)};
            if (dot(q3, q3) > r3 * r3 || dot(n3, a3.xyz) < 0.1) continue;
            vec3 l3 = normalize(t3.xyz - n3 * dot(t3.xyz, n3) + vec3(1e-5)), b3 = cross(n3, l3);
            float s3 = n363(o3 * 60.0 + p3.xyz * 40.0), y3 = dot(q3, l3) / max(p3.w, 1e-4), x3 = dot(q3, b3) + (s3 - 0.5) * t3.w;
            float w3 = max(t3.w * (0.25 + 0.75 * sqrt(max(1.0 - y3 * y3, 0.0))), 0.004), in3 = 1.0 - smoothstep(0.88, 1.0, abs(y3));
            float core3 = (1.0 - smoothstep(0.55, 1.0, abs(x3) / w3)) * in3, deep3 = (1.0 - smoothstep(0.0, 0.45, abs(x3) / w3)) * in3;
            if (a3.w >= ${f(d.scarAge * 0.99)}) { diffuseColor.rgb = mix(diffuseColor.rgb, mix(${v3(d.scarBand)}, ${v3(d.scarCol)} * 0.6, deep3), max(core3, deep3) * 0.85); continue; }
            float new3 = 1.0 - smoothstep(0.0, ${f(W.darken)}, a3.w), open3 = smoothstep(0.0, ${f(W.open)}, a3.w), e3 = length(vec2(max(abs(y3) - 0.85, 0.0) * p3.w, x3));
            float run3 = smoothstep(0.55, 0.75, n363(vec3(o3.x * 45.0, 1.0, o3.z * 45.0) + p3.xyz * 9.0)) * step(0.0, -q3.y) * (1.0 - smoothstep(0.3, 1.0, -q3.y / ${f(W.run * 1.6)})) * (1.0 - smoothstep(p3.w * 0.7, p3.w, abs(y3) * p3.w)) * smoothstep(0.0, ${f(W.runTime)}, a3.w);
            float mat3k = max(1.0 - smoothstep(w3 * 1.2, w3 * ${f(W.matW)} + ${f(W.matAdd)} * (0.5 + s3), e3), run3 * 0.85) * open3; core3 *= open3;
            diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(W.matCol)} * (0.75 + 0.5 * s3) * (1.0 + 0.6 * new3), mat3k * 0.75);
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(mix(${v3(W.coreOld)}, ${v3(W.coreFresh)}, new3), ${v3(W.deepCol)}, deep3 * 0.6), core3);
            wet363 = max(wet363, max(core3, 0.5 * mat3k) * (0.25 + 0.75 * new3));
          }
        }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(mix(roughnessFactor, 0.45, tusk363), 0.3, wet363);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { // the share of the day's sun the coat takes, the same as its fur cards' (beast.js BEAST144), and the light carried round into the shade
          vec3 c3 = directionalLights[NUM_DIR_LIGHTS - 1].color; float m3 = max(c3.r, max(c3.g, c3.b)), w3 = min(c3.r, min(c3.g, c3.b));
          float day3 = (1.0 - smoothstep(${f(d.day.farSunSat[0])}, ${f(d.day.farSunSat[1])}, 1.0 - w3 / max(m3, 1e-4))) * smoothstep(${f(d.day.farSunMin[0])}, ${f(d.day.farSunMin[1])}, m3);
          float up3 = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
          float sun3 = mix(1.0, mix(uM132d.x, uM132d.w, smoothstep(0.35, 0.9, up3)), day3 * (1.0 - tusk363));
          reflectedLight.directDiffuse *= sun3; reflectedLight.directSpecular *= sun3;
          reflectedLight.directDiffuse += diffuseColor.rgb * c3 * ${f(H.carry)} * (1.0 + 1.5 * tusk363);
        }
        #endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { // the eye: a small spark, red once he rages
          float e3 = 1.0 - smoothstep(0.012, 0.024, min(distance(vP363.xyz, uEyeL363), distance(vP363.xyz, uEyeR363)));
          totalEmissiveRadiance += e3 * uFace59.y * mix(vec3(0.05, 0.03, 0.012), vec3(1.6, 0.12, 0.02), uFace59.z);
          // light from behind through the coat's outer hair
          float b3 = 1.0 - saturate(dot(normalize(normal), normalize(vViewPosition)));
          totalEmissiveRadiance += diffuseColor.rgb * b3 * b3 * b3 * ${f(H.rim)};
        }`);
  };
  m.customProgramCacheKey = () => 'hide363';
  return m;
}
