import { DESERT287 } from './desert287-data.js';
const f3 = (v) => Number(v).toFixed(4);
const v3 = (a) => `vec3(${a.map((v) => Number(v).toFixed(4)).join(', ')})`;
export function sandGrain287(amp, G = DESERT287.grain) {
  return `{
    vec2 pg = p + vWp281.y * vec2(${f3(G.up[0])}, ${f3(G.up[1])});
    float fp = max(length(dFdx(pg)), length(dFdy(pg))) * ${f3(G.cells)};
    float g1 = 1.0 - smoothstep(${f3(G.fade[0])}, ${f3(G.fade[1])}, fp);
    float g2 = (1.0 - g1) * (1.0 - smoothstep(${f3(G.fade[0])}, ${f3(G.fade[1])}, fp * 0.25));
    if (uLow281 < 0.5) col *= 1.0 + ${f3(amp)} * 2.0 * ((n281(pg * ${f3(G.cells)}) - 0.5) * g1 + 0.7 * (n281(pg * ${f3(G.cells * 0.25)} + 3.7) - 0.5) * g2);
  }`;
}
export function sandFace287(F = DESERT287.face) {
  return `{
    float rim287 = vSand281.z;
    if (rim287 > 0.01) {
      float al = dot(p, vec2(0.7071, 0.7071)) * ${f3(F.along)};
      float hy = vWp281.y * ${f3(F.perM)};
      float fl = 1.0 - smoothstep(0.25, 0.7, max(px, abs(dFdx(vWp281.y)) + abs(dFdy(vWp281.y))) * ${f3(F.perM)});
      float ln = (n281(vec2(al, hy)) - 0.5) * 0.65 + (n281(vec2(al * 3.1 + 5.0, hy * 2.3)) - 0.5) * 0.35;
      col *= 1.0 + ${f3(F.lines)} * 2.0 * ln * fl * rim287 * smoothstep(0.04, 0.16, slope);
      col *= 1.0 - 0.07 * rim287 * smoothstep(0.03, 0.2, dot(gN.xz, wd)) * smoothstep(0.05, 0.2, slope);
    }
  }`;
}
export function sandShade287(S = DESERT287.shade) {
  return `{
    vec3 alb287 = max(material.diffuseColor, vec3(1e-4));
    const vec3 LW287 = vec3(0.2126, 0.7152, 0.0722);
    float li287 = dot(reflectedLight.indirectDiffuse, LW287) / max(dot(alb287 * ${v3(S.tint)}, LW287), 1e-4);
    reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, alb287 * ${v3(S.tint)} * li287, ${f3(S.k)} * uWarm287 * mix(${f3(S.night)}, 1.0, uDay287)); // (NIGHT365 the moon's fill keeps its own hue)
    float steep287 = clamp((1.0 - normalize(vNw281).y) * ${f3(S.steep)}, 0.0, 1.0);
    reflectedLight.indirectDiffuse += alb287 * RECIPROCAL_PI * ${v3(S.bounce)} * (uWarm287 * uDay287 * steep287);
  }`;
}
export function sandNight365(S = DESERT287.shade) {
  return `{
    float n365 = (1.0 - uDay287) * ${f3(S.grey)};
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), n365);
  }`;
}
export const swirlVertex287 = `
  varying vec2 vP;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    vP = uv * 2.0 - 1.0;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
export function swirlFragment287(S = DESERT287.swirl) {
  return `
  uniform float uU, uK, uT, uLight, uDisp;
  uniform vec3 uE;
  uniform vec2 uSun;
  varying vec2 vP;
  #include <common>
  #include <fog_pars_fragment>
  float sH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float sN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(sH(i), sH(i + vec2(1.0, 0.0)), f.x), mix(sH(i + vec2(0.0, 1.0)), sH(i + vec2(1.0, 1.0)), f.x), f.y); }
  // (the same, closed round the ring: x wraps at per)
  float sR(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float x0 = mod(i.x, per), x1 = mod(i.x + 1.0, per);
    return mix(mix(sH(vec2(x0, i.y)), sH(vec2(x1, i.y)), f.x), mix(sH(vec2(x0, i.y + 1.0)), sH(vec2(x1, i.y + 1.0)), f.x), f.y); }
  void main() {
    float r = length(vP);
    if (r > 1.0 || uK < 0.003) discard;
    float a = atan(vP.y, vP.x);
    // the wet band: from the outer edge inward, growing to the middle as it sinks; its edges broken by the sand's grain
    float inner = ${f3(S.band)} * (1.0 - 0.35 * uU);
    float rough = (sN(vP * 9.0) - 0.5) * 0.05;
    float outer = 1.0 - smoothstep(0.984, 0.993, r + rough * 0.3); // (a clean edge: a soft one read as a smudge)
    float band = smoothstep(inner - 0.12, inner + 0.06, r + rough) * outer;
    // the arms: turned sand running in to the middle, the whole turning
    float sp = a * ${f3(S.arms)} + r * ${f3(S.twist)} - uT * ${f3(S.turn)};
    float arms = smoothstep(0.2, 0.8, 0.5 + 0.5 * sin(sp));
    // the running sand: streaks drawn out along the arms and grains on them, moving inward
    float turn = sp / 6.28318 + ${f3(S.arms)} * 0.5; // (whole turns of the arms round the ring: 0 .. arms at the cut)
    float streak = smoothstep(0.3, 0.75, sR(vec2(turn * 2.0, r * ${f3(S.dash * 2.4)} + uT * ${f3(S.dashSpeed * 3)}), ${f3(S.arms * 2)}));
    float grain = smoothstep(0.74, 0.9, sR(vec2(turn * 4.0, r * ${f3(S.dash * 6)} + uT * ${f3(S.dashSpeed * 7)} + 7.0), ${f3(S.arms * 4)})) * (1.0 - smoothstep(0.8, 0.9, r)) * smoothstep(0.1, 0.3, r);
    // the middle sinking: a bowl - its wall on the sun's side in shade, the far wall lit
    float bowl = (1.0 - smoothstep(0.0, inner + 0.18, r)) * (0.45 + 0.55 * uU);
    float lit = dot(vP / max(r, 1e-3), uSun);
    float pit = bowl * smoothstep(0.05, 0.5, r);
    // its edge: by day the wet sand's own dark line (dark on lit sand reads from the first frame); in the dark a
    // pale lip of dry sand thrown up (dark on dark does not)
    float nightK = 1.0 - smoothstep(0.5, 0.8, uLight);
    float edge = smoothstep(0.78, 0.84, r + rough) * outer;
    // Let the moving streaks pull sand inward. Keep a continuous ridge at the bite radius.
    float grit = sN(vP * 23.0);
    float drift = 0.10 * (streak - 0.5) + 0.08 * (grit - 0.5);
    float lip = smoothstep(0.73, 0.83, r + rough + drift) * outer * nightK;
    lip *= 0.80 + 0.20 * smoothstep(0.25, 0.70, grit);
    // (in the dark the wet ring is one shade - its arms told by the running grains: no faint gaps between them)
    float dark = clamp(max(band * mix(0.42 + 0.58 * arms, 0.8 + 0.2 * arms, nightK) * mix(0.7 + 0.3 * streak, 1.0, nightK), edge * (1.0 - nightK)) + pit * max(lit, 0.0) * ${f3(S.dimple)} + bowl * 0.3, 0.0, 1.0) * ${f3(S.dark)};
    float pale = clamp(grain * (0.35 + 0.65 * arms) + pit * max(-lit, 0.0) * ${f3(S.dimple)} * 0.5, 0.0, 1.0) * ${f3(S.pale)};
    float fogK = 1.0;
    #ifdef USE_FOG
      fogK = 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
    #endif
    float aD = dark * uK * fogK * (1.0 - lip), aP = max(pale, lip) * uK * fogK;
    // (without the post chain the ground under it is already on the screen's curve: the same share of its light there)
    aD = mix(aD, 1.0 - pow(max(1.0 - aD, 0.0), 0.45), uDisp);
    // the dry sand: the lit sand's own colour at the scene's light, x gain [the grains, the lip]
    // (the light's hue mostly left out: under the moon the sand thrown up stays sand, not snow)
    vec3 eL = mix(uE, vec3(dot(uE, vec3(0.2126, 0.7152, 0.0722))), 0.7);
    // the wet sand gives back a brown of its own by day: the ring that only took the light away was a black disc on the dune
    gl_FragColor = vec4(${v3(S.sand)} * eL * ${v3(S.wet)}, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 wet3 = gl_FragColor.rgb * (1.0 - nightK);
    // Warm the airborne sand without brightening the whole disc or changing the daylight grains.
    eL *= mix(vec3(1.0), vec3(1.24, 0.94, 0.66), lip);
    gl_FragColor = vec4(${v3(S.sand)} * eL * mix(${f3(S.gain[0])}, ${f3(S.gain[1])} * (1.0 + uDisp * ${f3(S.lowLip)}), lip), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    // Low quality writes straight to the display. Bound the bright ridge before alpha blending.
    vec3 ochre = min(gl_FragColor.rgb, vec3(0.92, 0.77, 0.55));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, ochre, uDisp * smoothstep(0.0, 0.65, lip));
    gl_FragColor = vec4(gl_FragColor.rgb * aP + wet3 * aD * (1.0 - aP), 1.0 - (1.0 - aD) * (1.0 - aP));
  }`;
}
export const plumeVertex287 = `
  attribute vec4 aAt; attribute vec4 aSize;
  uniform float uT;
  varying vec2 vQ; varying float vPh; varying float vNearK;
  uniform vec2 uNear;
  #include <common>
  #include <fog_pars_vertex>
  void main() {
    vQ = uv; vPh = aSize.w;
    float c = cos(aAt.w), s = sin(aAt.w);
    // u: with the wind from the crest (0) out over the lee (1); v: along the crest
    float u = uv.x, v = uv.y - 0.5;
    float lift = aSize.z * (u * u * 0.9 + 0.1 * u) + 0.25 * sin(uT * 1.7 + aSize.w * 6.0 + u * 5.0) * u;
    vec3 p = vec3(u * aSize.x, lift + 0.12, v * aSize.y * (0.55 + 0.45 * u));
    vec3 w = vec3(aAt.x + p.x * s + p.z * c, aAt.y + p.y, aAt.z + p.x * c - p.z * s);
    vec4 mvPosition = viewMatrix * vec4(w, 1.0);
    vNearK = smoothstep(uNear.x, uNear.y, -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
export function plumeFragment287(P = DESERT287.plume) {
  return `
  uniform float uT, uK, uGust;
  uniform vec3 uTint;
  varying vec2 vQ; varying float vPh; varying float vNearK;
  #include <common>
  #include <fog_pars_fragment>
  float pH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float pN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(pH(i), pH(i + vec2(1.0, 0.0)), f.x), mix(pH(i + vec2(0.0, 1.0)), pH(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main() {
    if (uK < 0.003) discard;
    float u = vQ.x, v = vQ.y;
    // streaks drawn out along the wind, running with it; thick at the crest, thinning to nothing over the lee
    float run = u * 3.2 - uT * ${f3(P.speed / 12)} + vPh * 7.0;
    float st = pN(vec2(run, v * 9.0 + vPh * 13.0)) * 0.6 + pN(vec2(run * 2.3 + 4.0, v * 23.0)) * 0.4;
    float body = smoothstep(0.0, 0.07, u) * pow(clamp(1.0 - u, 0.0, 1.0), 1.6) * smoothstep(0.0, 0.2, v) * (1.0 - smoothstep(0.8, 1.0, v));
    // the gusts: each sheet comes and goes
    float gust = smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(uT * (0.45 + 0.3 * fract(vPh * 5.3)) + vPh * 40.0)) * (0.55 + 0.45 * uGust);
    float a = body * smoothstep(0.28, 0.78, st) * gust * ${f3(P.alpha)} * uK * vNearK;
    if (a < 0.004) discard;
    gl_FragColor = vec4(uTint * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #ifdef USE_FOG
      float fogF = smoothstep(fogNear, fogFar, vFogDepth);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor * gl_FragColor.a, fogF * 0.6);
    #endif
  }`;
}
