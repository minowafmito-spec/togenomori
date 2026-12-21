const F = (v) => { const s = String(+v.toFixed(4)); return /[.e]/.test(s) ? s : s + '.0'; };
export const SUN330 = [0.478, 0.838, 0.259];
const RIP = [[0.3, 1.55, 0, 1.9], [1.28, 1.2, 1.7, 2.2], [2.35, 1.36, 3.1, 2.0], [3.6, 0.92, 4.4, 2.6], [4.75, 1.05, 0.6, 2.4], [5.6, 0.71, 2.2, 3.0]]
  .map(([a, l, p, w]) => { const k = 2 * Math.PI / l; return { c: Math.cos(a), s: Math.sin(a), k, p, w }; });
export const WATER330 = { far: 11.5, clear: 1.6, red: [0.1, 0.02, 0.022], down: [0.17, 0.062, 0.036], net: 0.85, netFar: 24 };
export const NET330_GL = `
float net330(vec2 p, float t, float f, float e) {
  vec2 g = vec2(0.0); vec3 m = vec3(1.0, 1.0, 0.0);
${RIP.map((r) => `  g += vec2(${F(r.c / r.k)}, ${F(r.s / r.k)}) * cos(dot(p, vec2(${F(r.c * r.k)}, ${F(r.s * r.k)})) + ${F(r.p)} + ${F(r.w)} * t);`).join('\n')}
  p -= g * f;
${RIP.map((r) => `  m -= vec3(${F(r.c * r.c)}, ${F(r.s * r.s)}, ${F(r.c * r.s)}) * (f * sin(dot(p, vec2(${F(r.c * r.k)}, ${F(r.s * r.k)})) + ${F(r.p)} + ${F(r.w)} * t));`).join('\n')}
  return min(5.0, 1.0 / (abs(m.x * m.y - m.z * m.z) + e));
}`;
const W = WATER330, v3 = (a) => `vec3(${a.map(F).join(', ')})`;
export const UNDER330_GL = `${NET330_GL}
vec3 light330(vec3 d, float s) {
  return fogColor * (mix(0.36, 1.0, smoothstep(-0.95, 0.05, d.y)) + 0.8 * smoothstep(0.0, 1.0, d.y) + 0.55 * s * pow(max(dot(d, ${v3(SUN330)}), 0.0), 5.0));
}
vec3 under330(vec3 c) {
  float s = floor((500.0 - fogNear) * 0.001) - 1.0, top = fogNear + 1000.0 * (1.0 + s), r = length(vFogDirW);
  vec3 d = vFogDirW / max(r, 1e-3), p = cameraPosition + vFogDirW;
  float z = max(0.0, top - p.y), y = max(0.0, top - cameraPosition.y);
  s *= 0.1;
#ifndef NO_NET330
  vec3 n = cross(dFdx(vFogDirW), dFdy(vFogDirW));
  float u = smoothstep(0.35, 0.95, n.y / max(length(n), 1e-9));
  if (s * u > 0.01 && r < ${F(W.netFar)} && z > 0.0) {
    float b = min(1.0, z * 0.5);
    float w = net330(p.xz + ${F(SUN330[0] / SUN330[1])} * z * vec2(1.0, ${F(SUN330[2] / SUN330[0])}), fogFar, mix(0.2, 0.44, b), 0.1 + 0.02 * z + 0.012 * r);
    c *= 1.0 + s * u * ${F(W.net)} * b * exp(-0.07 * z) * (1.0 - smoothstep(${F(W.netFar * 0.6)}, ${F(W.netFar)}, r)) * (w * 0.97 - 1.0);
  }
#endif
  c *= exp(-${v3(W.red)} * (r + 0.6 * z));
  c = mix(light330(d, s) * exp(-${v3(W.down)} * 0.5 * (y + z)), c, exp(-max(0.0, r - ${F(W.clear)}) / ${F(W.far)}));
  return min(max(vec3(0.0), c), vec3(400.0));
}`;
