export const funnelVertex326 = `
  varying vec2 vP;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    vP = uv * 2.0 - 1.0;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
export const funnelFragment326 = `
  uniform float uU, uK, uT, uR, uDisp, uWet;
  uniform vec3 uE;
  uniform vec2 uSun;
  varying vec2 vP;
  #include <common>
  #include <fog_pars_fragment>
  float hF(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float nF(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float x0 = mod(i.x, per), x1 = mod(i.x + 1.0, per);
    return mix(mix(hF(vec2(x0, i.y)), hF(vec2(x1, i.y)), f.x), mix(hF(vec2(x0, i.y + 1.0)), hF(vec2(x1, i.y + 1.0)), f.x), f.y); }
  void main() {
    float r = length(vP);
    if (r > 1.0 || uK < 0.003) discard;
    float a = atan(vP.y, vP.x) / 6.28318 + 0.5, lr = log(r + 0.05);
    // the streams: long down the slope, narrow across it, winding as they fall; n of them round by its size
    float n = floor(14.0 + uR * 5.0), tw = lr * 0.42 - uT * 0.05;
    float s1 = nF(vec2((a + tw) * n, lr * 3.2 + uT * 1.5), n), s2 = nF(vec2((a + tw * 1.15) * n * 3.0, lr * 7.0 + uT * 3.1), n * 3.0);
    float stream = s1 * 0.6 + s2 * 0.4;
    // its rim: broken, breaking back a little as it grows
    float rag = (nF(vec2(a * 11.0, 1.0), 11.0) - 0.5) * 0.16 + (nF(vec2(a * 37.0, 4.0), 37.0) - 0.5) * 0.06;
    float grow = mix(0.62, 0.95, smoothstep(0.0, 0.45, uU)), q = r / grow + rag;
    float inside = 1.0 - smoothstep(0.86, 1.0, q), lipD = smoothstep(0.74, 0.9, q) * inside;
    // the bowl: the wall toward the sun in shade, the far one lit; the middle dark
    float lit = dot(vP / max(r, 1e-3), uSun), depth = smoothstep(0.05, 0.3, r) * (1.0 - smoothstep(0.55, 1.0, q));
    float hole = (1.0 - smoothstep(0.02, 0.34, r)) * smoothstep(0.1, 0.8, uU);
    float dark = inside * (0.2 + 0.5 * smoothstep(0.4, 0.7, stream)) + lipD * 0.3 + depth * max(lit, 0.0) * 0.4 + hole * 0.6;
    float pale = inside * 0.34 * smoothstep(0.62, 0.82, 1.0 - stream) + depth * max(-lit, 0.0) * 0.2;
    float fogK = 1.0;
    #ifdef USE_FOG
      fogK = 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
    #endif
    float aD = clamp(dark, 0.0, 0.88) * uK * fogK, aP = clamp(pale, 0.0, 0.6) * uK * fogK;
    aD = mix(aD, 1.0 - pow(max(1.0 - aD, 0.0), 0.45), uDisp);
    vec3 eL = mix(uE, vec3(dot(uE, vec3(0.2126, 0.7152, 0.0722))), 0.5);
    gl_FragColor = vec4(mix(vec3(0.60, 0.40, 0.21), vec3(0.37, 0.27, 0.17), uWet) * eL * 0.36, 1.0); // (wet sand: darker, less orange)
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // (the dark: a deep sand brown, not black)
    vec3 wet = gl_FragColor.rgb * vec3(0.34, 0.25, 0.17);
    gl_FragColor = vec4(gl_FragColor.rgb * aP + wet * aD * (1.0 - aP), 1.0 - (1.0 - aD) * (1.0 - aP));
  }`;
