import * as THREE from 'three';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const SKY353 = {
  on: !(Q && Q.get('sky353') === '0'),
  high: { size: 3072, tile: 192, tiles: 2, fast: 8, steps: 220, vol: 128, map: 1024 },
  mid: { size: 2048, tile: 128, tiles: 2, fast: 8, steps: 200, vol: 128, map: 1024 },
  low: { size: 1024, tile: 128, tiles: 1, fast: 3, steps: 112, vol: 64, map: 512 },
  every: 9, fade: 3.5, fadeFast: 1.2,
  rim: 0.75, edge: 0.985,
  wind: [6.5, 2.6], rise: 0.7,
  deck: 2100,
  look: {
    earth: 3.6e6, base: 1250, top: 3500, far: 46000,
    cell: 24000, cover: [0.765, 0.465], width: 0.3,
    topPow: 1.45, topK: 0.95,
    knob: 3500, k1: 0.6, k2: 0.35, k3: 0.19,
    half: 2.23, fine: 4.6, k4: 0.1, k5: 0.05,
    crumb: 0.6, sharp: 18, sigma: 0.05, bottom: 0.03, ragged: 0.05, near: 0.14, through: [0.18, 0.085],
    step: [70, 0.011], light: [34, 1.85],
    g: [0.62, -0.18, 0.3], ms: [0.45, 0.21, 0.5], sunK: 1.1, amb: [0.33, 0.18],
    air: 24000,
    cirrus: 8600,
  },
  tint: { lit: 0.82, shade: 1.8, zen: 0.42, cover: [0.05, 1.0], cirrus: 0.55 },
  wander: [0.07, 190, 0.04, 71],
};
const f = (v) => { const s = Number(v).toFixed(6); return s; };
export const SKY353_UNIFORMS = {
  uC353a: { value: null }, uC353b: { value: null },
  uC353p: { value: new THREE.Vector4(0, 0, 0, 0) },
  uC353m: { value: new THREE.Vector4(0, 0, 0, 0) },
  uC353t: { value: new THREE.Vector4(SKY353.tint.lit, SKY353.tint.shade, SKY353.tint.zen, 0) },
};
export const SKY353_REF = { sun: null, time: null, cloud: null };
export function sky353GLSL(T = SKY353) {
  return `
uniform sampler2D uC353a, uC353b; uniform vec4 uC353p, uC353m, uC353t;
vec2 c353uv(vec3 d, vec2 m) {
  vec3 v = d * (${f(T.deck)} / max(d.y, 0.03)); v.xz -= m; v = normalize(v);
  float e = asin(clamp(v.y, 0.0, 1.0)) * 0.63661977;
  return 0.5 + v.xz / max(length(v.xz), 1e-5) * (1.0 - pow(e, ${f(T.rim)})) * ${f(T.edge * 0.5)};
}
vec4 c353(vec3 d) {
  vec4 k = uC353p.x < 0.999 ? textureLod(uC353a, c353uv(d, uC353m.xy), 0.0) : vec4(0.0);
  if (uC353p.x > 0.001) k = mix(k, textureLod(uC353b, c353uv(d, uC353m.zw), 0.0), uC353p.x);
  if (k.a < 0.003) return vec4(0.0);
  vec3 u = k.rgb / k.a;
  return vec4(u.x * u.x * 2.0, u.y * u.y, u.z, k.a);
}
`;
}
const VERT = 'in vec3 position; out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const NOISE = `
precision highp float; precision highp int;
uniform float uZ; in vec2 vUv; out vec4 o;
uvec3 pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
vec3 rnd(ivec3 p, int n, uint s) { p = ((p % n) + n) % n; return vec3(pcg(uvec3(p) + uvec3(s, s * 7u, s * 13u))) / 4294967295.0; }
float knob(vec3 x, int n, uint s) {
  x *= float(n); ivec3 i = ivec3(floor(x)); vec3 f = fract(x); float d = 4.0;
  for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) { ivec3 g = ivec3(a, b, c); vec3 r = vec3(g) + rnd(i + g, n, s) - f; d = min(d, dot(r, r)); }
  return clamp(1.0 - d, 0.0, 1.0);
}
float grad(vec3 x, int n, uint s) {
  x *= float(n); ivec3 i = ivec3(floor(x)); vec3 f = fract(x), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float v[8];
  for (int k = 0; k < 8; k++) { ivec3 g = ivec3(k & 1, (k >> 1) & 1, (k >> 2) & 1); vec3 r = rnd(i + g, n, s) * 2.0 - 1.0; v[k] = dot(r, f - vec3(g)); }
  return mix(mix(mix(v[0], v[1], u.x), mix(v[2], v[3], u.x), u.y), mix(mix(v[4], v[5], u.x), mix(v[6], v[7], u.x), u.y), u.z);
}
`;
export const VOL353 = NOISE + `
void main() {
  vec3 p = vec3(vUv, uZ);
  float a = grad(p, 4, 11u) + grad(p, 8, 23u) * 0.5 + grad(p, 16, 37u) * 0.25;
  o = vec4(clamp(a * 0.62 + 0.5, 0.0, 1.0), vec3(knob(p, 4, 51u), knob(p, 9, 67u), knob(p, 19, 83u)) - 0.62); // (about nought: half floats are finest there)
}`;
export const MAP353 = NOISE + `
void main() {
  vec3 p = vec3(vUv, 0.137);
  p.xy += vec2(grad(p, 13, 101u) + grad(p, 29, 103u) * 0.5, grad(p, 13, 107u) + grad(p, 29, 109u) * 0.5) * 0.011;
  float a = grad(p, 4, 11u) + grad(p, 8, 23u) * 0.5 + grad(p, 16, 37u) * 0.25 + grad(p, 33, 41u) * 0.12;
  vec3 k = vec3(p.xy, 0.61);
  o = vec4((a * 0.62 + 0.5) * 0.62 + (knob(k, 12, 51u) * 0.7 + knob(k, 23, 53u) * 0.3) * 0.38, 0.0, 0.0, 1.0);
}`;
export function bake353GLSL(T = SKY353, steps = T.high.steps, mapN = T.high.map, volN = T.high.vol) {
  const L = T.look;
  return `
precision highp float; precision highp int; precision highp sampler3D;
uniform sampler3D uVol; uniform sampler2D uMap; uniform vec3 uSun; uniform vec4 uWx; uniform vec2 uOff; // uWx: x threshold, y cirrus, z the knobs' rise (m)
in vec2 vUv; out vec4 o;
const mat3 ASKEW = mat3(0.6124, 0.3536, -0.7071, -0.2803, 0.9268, 0.2207, 0.7392, 0.0631, 0.6718);
const float RE = ${f(L.earth)}, B0 = ${f(L.base)}, T0 = ${f(L.top)};
float shell(float s, float h) { return (2.0 * RE * h + h * h) / (RE * s + sqrt(RE * RE * s * s + 2.0 * RE * h + h * h)); }
// the map between its points as a smooth sheet (a cubic B-spline in four readings): straight lines between them stood as
// upright hairs on a cloud's side
float plan(vec2 x) {
  vec2 p = x * ${f(mapN)} / ${f(L.cell)} - 0.5, i = floor(p), g = p - i, g2 = g * g, g3 = g2 * g;
  vec2 w0 = (1.0 - 3.0 * g + 3.0 * g2 - g3) / 6.0, w1 = (4.0 - 6.0 * g2 + 3.0 * g3) / 6.0, w3 = g3 / 6.0, a = w0 + w1, b = 1.0 - a;
  vec2 u0 = (i - 0.5 + w1 / a) / ${f(mapN)}, u1 = (i + 1.5 + w3 / b) / ${f(mapN)};
  return (textureLod(uMap, u0, 0.0).r * a.x + textureLod(uMap, vec2(u1.x, u0.y), 0.0).r * b.x) * a.y + (textureLod(uMap, vec2(u0.x, u1.y), 0.0).r * a.x + textureLod(uMap, u1, 0.0).r * b.x) * b.y;
}
float altOf(vec3 p) { return p.y + dot(p.xz, p.xz) / (2.0 * RE); }
// the field: > 0 inside a cloud, its slope about the same everywhere; lod 0: every knob, 1: without the smallest. c: how deep in the cloud's plan
float field(vec3 p, float h, float alt, float lod, out float c) {
  vec2 x = p.xz - uOff;
  c = ((lod < 0.9 ? plan(x) : textureLod(uMap, x / ${f(L.cell)}, 0.0).r) - uWx.x) / ${f(L.width)}; float s = c - pow(h, ${f(L.topPow)}) * ${f(L.topK)};
  if (s < -0.5) return s + 0.3;
  // (the volume lies askew, and is read twice half a step apart: its grid, square to the walls, showed on them as upright stripes)
  vec3 u = ASKEW * vec3(x.x, alt - uWx.z, x.y) / ${f(L.knob)};
  vec4 n = textureLod(uVol, u, 0.0); if (lod < 0.9) n = (n + textureLod(uVol, u + ${f(0.5 / volN)}, 0.0)) * 0.5;
  float up = mix(0.4, 1.0, smoothstep(0.02, 0.3, h)) * mix(${f(L.crumb)}, 1.0, smoothstep(-0.35, 0.1, c)); // (and few crumbs out in the blue)
  s += (n.g * ${f(L.k1)} + textureLod(uVol, u.yzx * ${f(L.half)} + 0.43, 0.0).g * ${f(L.k2)}) * up;
  // (the third size from the second reading too: 190 m knobs on the first one's 27 m grid showed the grid, a cloud's side combed)
  if (s > -0.16) { vec4 m = textureLod(uVol, u.zxy * ${f(L.fine)} + 0.21, 0.0); s += (m.g * ${f(L.k3)} + (lod < 0.5 ? m.b * ${f(L.k4)} + m.a * ${f(L.k5)} : 0.0)) * up; }
  return min(s, (h + (n.r - 0.5) * ${f(L.ragged)}) * ${f(1 / L.bottom)} * 0.04);
}
float thick(float s) { return clamp(s * ${f(L.sharp)}, 0.0, 1.0); }
float dens(vec3 p, float alt, float lod) { float h = (alt - B0) / (T0 - B0), c; return h < 0.0 || h > 1.0 ? 0.0 : thick(field(p, h, alt, lod, c)); }
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5); }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 q = (vUv - 0.5) * ${f(2 / T.edge)}; float r = length(q);
  o = vec4(0.0);
  if (r > 1.02) return;
  float el = pow(clamp(1.0 - r, 0.0, 1.0), ${f(1 / T.rim)}) * 1.57079633; vec2 a = r > 1e-5 ? q / r : vec2(1.0, 0.0);
  vec3 d = vec3(a.x * cos(el), sin(el), a.y * cos(el));
  float ta = shell(d.y, B0), tb = min(shell(d.y, T0), ta + ${f(L.far)}), cs = dot(d, uSun);
  vec3 ph; { float gk = 1.0; for (int k = 0; k < 3; k++) { ph[k] = mix(hg(cs, ${f(L.g[0])} * gk), hg(cs, ${f(L.g[1])} * gk), ${f(L.g[2])}); gk *= ${f(L.ms[2])}; } }
  float tr = 1.0, sunL = 0.0, skyL = 0.0, zs = 0.0, t, st = max(${f(L.step[0])}, (tb - ta) / 110.0);
  t = ta + st * hash(gl_FragCoord.xy);
  bool fine = false, was = false; int miss = 0; float seen = 0.0;
  for (int i = 0; i < ${steps | 0}; i++) {
    if (t > tb || tr < 0.012) break;
    float dt = max(st, t * ${f(L.step[1])});
    vec3 p = d * t; float al = altOf(p), far = smoothstep(9000.0, 26000.0, t), h = clamp((al - B0) / (T0 - B0), 0.0, 1.0), c, s = field(p, h, al, far > 0.6 ? 1.0 : 0.0, c), k = thick(s);
    if (!fine) { if (s > -${f(L.near)}) { fine = was = true; miss = 0; t = max(t - dt * 0.98, max(seen, ta - dt * 0.1)); } else t += dt; continue; }
    float ds = dt * 0.16; seen = t + ds; // (what was gone through finely is not gone through again: it used up the strides, a row of holes)
    if (k <= 0.0) { if (s < -${f(L.near)} && ++miss > 5) fine = false; was = true; t += ds; continue; }
    miss = 0;
    // the skin itself, not the stride that happened to pass it (else each pixel finds it somewhere else: grain)
    if (was) { was = false; float lo = t - ds, hi = t; for (int j = 0; j < 5; j++) { float m = (lo + hi) * 0.5, c1; vec3 w = d * m; float am = altOf(w); if (field(w, clamp((am - B0) / (T0 - B0), 0.0, 1.0), am, far > 0.6 ? 1.0 : 0.0, c1) > 0.0) hi = m; else lo = m; }
      t = hi + ds * 0.35; p = d * t; al = altOf(p); h = clamp((al - B0) / (T0 - B0), 0.0, 1.0); s = field(p, h, al, far > 0.6 ? 1.0 : 0.0, c); k = thick(s); }
    // toward the sun, in growing strides
    float od = 0.0, l = ${f(L.light[0])} * (1.0 + far), x = 0.0;
    for (int j = 0; j < 6; j++) { vec3 w = p + uSun * (x + l * 0.5); od += dens(w, altOf(w), j > 1 ? 1.0 : far) * l; x += l; l *= ${f(L.light[1])}; }
    od *= ${f(L.sigma)};
    float sl = 0.0, ak = 1.0, bk = 1.0; for (int j = 0; j < 3; j++) { sl += ak * ph[j] * exp(-od * bk); ak *= ${f(L.ms[0])}; bk *= ${f(L.ms[1])}; }
    // what comes down through the whole cloud: much where it is thin, little under its heart
    float over = max(pow(clamp(c / ${f(L.topK)}, 0.0, 1.0), ${f(1 / L.topPow)}) - h, 0.0) * (T0 - B0) * ${f(L.sigma)};
    sl += ${f(L.through[0])} / (1.0 + ${f(L.through[1])} * over);
    float ov = dens(p + vec3(0.0, 140.0, 0.0), al + 140.0, 1.0) * 140.0 + dens(p + vec3(0.0, 420.0, 0.0), al + 420.0, 1.0) * 420.0;
    float am = ${f(L.amb[0])} + (1.0 - ${f(L.amb[0])}) * exp(-ov * ${f(L.sigma * L.amb[1])}) * (0.55 + 0.45 * smoothstep(0.0, 0.5, h));
    float e = exp(-k * ${f(L.sigma)} * ds), w = tr * (1.0 - e);
    sunL += w * sl * ${f(L.sunK)}; skyL += w * am; zs += w * t; tr *= e; t += ds;
  }
  float cA = 1.0 - tr; if (tr < 0.02) cA = 1.0;
  float air = cA > 0.001 ? exp(-(zs / max(1.0 - tr, 1e-4)) / ${f(L.air)}) : 1.0;
  vec4 c = vec4(sqrt(clamp(sunL / max(cA, 1e-3) * 0.5, 0.0, 1.0)), sqrt(clamp(skyL / max(cA, 1e-3), 0.0, 1.0)), air, 1.0) * cA;
  // ice clouds far above: thin fibres combed by the wind, in fields with blue between
  if (uWx.y > 0.001 && cA < 0.995) {
    float tc = shell(d.y, ${f(L.cirrus)}); vec2 x = d.xz * tc - uOff * 1.7, u = mat2(0.82, -0.57, 0.57, 0.82) * x;
    vec4 wp = textureLod(uVol, vec3(u / 70000.0, 0.3), 0.0); u += (wp.rg - 0.5) * vec2(5000.0, 9000.0);
    float m = textureLod(uVol, vec3(x / 120000.0 + 0.13, 0.9), 0.0).r;
    float n1 = textureLod(uVol, vec3(u.x / 130000.0, u.y / 21000.0, 0.77), 0.0).r, n2 = textureLod(uVol, vec3(u.x / 46000.0, u.y / 5200.0, 0.42), 0.0).r, n3 = textureLod(uVol, vec3(u.x / 15000.0, u.y / 1500.0, 0.18), 0.0).r;
    float v = smoothstep(0.46, 0.82, n1 * 0.5 + n2 * 0.33 + n3 * 0.17) * smoothstep(0.42, 0.62, m) * smoothstep(0.02, 0.2, d.y) * uWx.y;
    float ic = v * (1.0 - cA); c += vec4(sqrt(clamp(0.36 + 0.1 * hg(cs, 0.7), 0.0, 1.0)), 0.9, exp(-tc / ${f(L.air * 3)}), 1.0) * ic;
  }
  o = c + (hash(gl_FragCoord.yx + 7.3) - 0.5) / 255.0 * step(0.002, c.a);
}`;
}
export const threshold353 = (cover, T = SKY353) => { const c = Math.min(1, Math.max(0, T.tint.cover[0] + (Number.isFinite(cover) ? cover : 0.3) * T.tint.cover[1])); return T.look.cover[0] + (T.look.cover[1] - T.look.cover[0]) * c; };
export const wander353 = (now, T = SKY353) => { const W = T.wander; return W[0] * Math.sin(now / W[1]) + W[2] * Math.sin(now / W[3]); };
export function tiles353(size, tile, edge = SKY353.edge) {
  const n = Math.ceil(size / tile), out = [], R = edge * size / 2 * 1.02 + 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const cx = size / 2, nx = Math.max(i * tile - cx, 0, cx - (i + 1) * tile), ny = Math.max(j * tile - cx, 0, cx - (j + 1) * tile);
    if (Math.hypot(nx, ny) < R) out.push([i * tile, j * tile, Math.hypot((i + 0.5) * tile - cx, (j + 0.5) * tile - cx)]);
  }
  return out.sort((a, b) => a[2] - b[2]).map(([x, y]) => [x, y]);
}
export function makeSky353(renderer, { low = false, mid = false } = {}) {
  const T = SKY353, S = low ? T.low : mid ? T.mid : T.high, U = SKY353_UNIFORMS, draw = renderer.render;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(geo); quad.frustumCulled = false; scene.add(quad);
  const mat = (frag, uniforms) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const to = (rt, layer, m, box) => {
    const was = renderer.getRenderTarget(), auto = renderer.autoClear, sm = renderer.shadowMap.autoUpdate;
    if (box) { rt.scissorTest = true; rt.scissor.set(box[0], box[1], S.tile, S.tile); }
    renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; quad.material = m;
    try { renderer.setRenderTarget(rt, layer); draw.call(renderer, scene, cam); } finally { renderer.setRenderTarget(was); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sm; }
  };
  const st = { vol: null, map: null, rt: [], bake: null, order: tiles353(S.size, S.tile), next: -1, show: 0, at: [0, 0], phase: 'none', t: 0, from: 0, until: 0, fade: T.fade, sun: new THREE.Vector3(0, 1, 0), seen: new THREE.Vector3(), cover: -1, baked: 0, ms: 0, dead: false };
  const build = () => {
    const t0 = performance.now(), n = S.vol;
    st.vol = new THREE.WebGL3DRenderTarget(n, n, n, { format: THREE.RGBAFormat, type: THREE.HalfFloatType,
       minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
    const vt = st.vol.texture; vt.wrapS = vt.wrapT = vt.wrapR = THREE.RepeatWrapping;
    const vm = mat(VOL353, { uZ: { value: 0 } });
    for (let k = 0; k < n; k++) { vm.uniforms.uZ.value = (k + 0.5) / n; to(st.vol, k, vm); }
    vm.dispose();
    st.map = new THREE.WebGLRenderTarget(S.map, S.map, { format: THREE.RGBAFormat, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false });
    st.map.texture.wrapS = st.map.texture.wrapT = THREE.RepeatWrapping; { const mm = mat(MAP353, { uZ: { value: 0 } }); to(st.map, 0, mm); mm.dispose(); }
    for (let k = 0; k < 2; k++) st.rt.push(new THREE.WebGLRenderTarget(S.size, S.size, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }));
    U.uC353a.value = st.rt[0].texture; U.uC353b.value = st.rt[1].texture;
    st.ms = performance.now() - t0;
  };
  const material = () => { const was = st.bake; st.bake = mat(bake353GLSL(T, S.steps, S.map, S.vol), { uVol: { value: st.vol.texture }, uMap: { value: st.map.texture }, uSun: { value: new THREE.Vector3() }, uWx: { value: new THREE.Vector4() }, uOff: { value: new THREE.Vector2() } }); if (was) was.dispose(); };
  const cloud = () => (SKY353_REF.cloud ? SKY353_REF.cloud.value : { x: 0.3, w: 0.35 });
  const begin = (k, now) => {
    const u = st.bake.uniforms, c = cloud();
    st.sun.copy(SKY353_REF.sun ? SKY353_REF.sun.value : st.sun).normalize(); if (st.sun.y < 0.05) { st.sun.y = 0.05; st.sun.normalize(); }
    st.cover = c.x; st.at[k] = now; st.next = 0;
    u.uSun.value.copy(st.sun); u.uWx.value.set(threshold353(c.x + wander353(now, T), T), c.w * T.tint.cirrus, T.rise * now, 0); u.uOff.value.set(T.wind[0] * now, T.wind[1] * now);
  };
  const some = (k, n) => { for (; n > 0 && st.next < st.order.length; n--, st.next++) to(st.rt[k], 0, st.bake, st.order[st.next]); if (st.next >= st.order.length) { st.baked++; return true; } return false; };
  const carry = (now) => { const m = U.uC353m.value; m.set(T.wind[0] * (now - st.at[0]), T.wind[1] * (now - st.at[0]), T.wind[0] * (now - st.at[1]), T.wind[1] * (now - st.at[1])); };
  const all = (now) => { begin(st.show, now); some(st.show, 1e9); st.phase = 'rest'; st.until = now + T.every; U.uC353p.value.x = st.show; U.uC353p.value.w = T.on ? 1 : 0; carry(now); };
  const tick = () => {
    if (st.dead || !SKY353_REF.sun || !SKY353_REF.time) return;
    try {
      const now = SKY353_REF.time.value || 0, sun = SKY353_REF.sun.value;
      if (!T.on) { U.uC353p.value.w = 0; return; }
      if (!st.vol) { build(); material(); }
      const jump = st.phase === 'none' || now < st.t - 1 || sun.angleTo(st.seen) > 0.05;
      st.seen.copy(sun); st.t = now;
      if (jump) { all(now); return; }
      const off = sun.angleTo(st.sun) > 0.02 || Math.abs(cloud().x - st.cover) > 0.02, k = 1 - st.show, P = U.uC353p.value;
      if (st.phase === 'rest' && (now >= st.until || off)) { begin(k, now); st.phase = 'bake'; st.fade = off ? T.fadeFast : T.fade; }
      if (st.phase === 'bake' && some(k, off || st.fade === T.fadeFast ? S.fast : S.tiles)) { st.phase = 'fade'; st.from = now; }
      if (st.phase === 'fade') {
        const x = Math.min(1, Math.max(0, (now - st.from) / st.fade)), s = x * x * (3 - 2 * x); P.x = k ? s : 1 - s;
        if (x >= 1) { st.show = k; P.x = k; st.phase = 'rest'; st.until = now + T.every; }
      }
      P.w = 1; carry(now);
    } catch (e) { st.dead = true; U.uC353p.value.w = 0; console.warn('[sky353] the deck stays as it was: ' + (e && e.message || e)); }
  };
  const api = { table: T, tick, all: () => all(st.t), rebuild() { U.uC353t.value.set(T.tint.lit, T.tint.shade, T.tint.zen, 0); if (st.vol) { material(); all(st.t); } }, readout: () => ({ phase: st.phase, baked: st.baked, tiles: st.order.length, ms: Math.round(st.ms), cover: st.cover, dead: st.dead }), rt: st.rt, state: st };
  if (typeof window !== 'undefined') window.__sky353 = api;
  return api;
}
