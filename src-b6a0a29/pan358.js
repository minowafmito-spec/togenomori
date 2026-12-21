import * as THREE from 'three';
import { RIPPLE358 } from './ripple358.js';
import { PHONE362 } from './phone362.js';
export const PAN358 = {
  on: RIPPLE358.on,
  n: 1024,
  tile: 8.4,
  plates: [9, 21],
  half: [[0.011, 0.03], [0.004, 0.013]],
  shut: 0.32,
  bend: [[13, 0.085], [38, 0.024], [104, 0.0085]],
  deep: 0.03, curl: [0.0075, 0.05],
  slope: 1.7,
  turn: 0.93, at: 0.045,
  dark: 0.84, relief: 0.8,
};
const f = (v, n = 4) => Number(v).toFixed(n);
export function bake358GLSL(T = PAN358) {
  const [a, b] = T.plates, [h1, h2] = T.half;
  return `precision highp float; precision highp int;
in vec2 vUv; out vec4 o;
uvec2 pcg(uvec2 v) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v; }
vec2 rnd(ivec2 c, int n, uint s) { ivec2 w = ((c % n) + n) % n; return vec2(pcg(uvec2(w) + uvec2(s * 101u, s * 37u + 7u))) / 4294967295.0; } // (the same on every tile)
float nz(vec2 u, int n, uint s) { vec2 p = u * float(n), i = floor(p), q = p - i; q = q * q * (3.0 - 2.0 * q); ivec2 c = ivec2(i);
  return mix(mix(rnd(c, n, s).x, rnd(c + ivec2(1, 0), n, s).x, q.x), mix(rnd(c + ivec2(0, 1), n, s).x, rnd(c + ivec2(1, 1), n, s).x, q.x), q.y) - 0.5; }
// the plate p lies on (n of them across the tile): m to the nearest crack's edge (less than 0: in it), the plate's own two numbers.
// (a border's width goes by the two plates' numbers together: the same from both sides)
float plate(vec2 p, int n, uint s, vec2 hw, float shut, out vec2 id) {
  vec2 i = floor(p), q = p - i, mr = vec2(0.0); ivec2 c = ivec2(i), mg = ivec2(0); float md = 1e9, m = ${f(T.tile)} / float(n);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { ivec2 g = ivec2(x, y); vec2 r = vec2(g) + 0.06 + 0.88 * rnd(c + g, n, s) - q; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  id = rnd(c + mg, n, s + 5u); float e = 1e9;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { if (x == 0 && y == 0) continue; ivec2 g = mg + ivec2(x, y); vec2 r = vec2(g) + 0.06 + 0.88 * rnd(c + g, n, s) - q, t = r - mr;
    vec2 k = fract(id + rnd(c + g, n, s + 5u)); if (k.y < shut) continue;
    e = min(e, dot(0.5 * (mr + r), normalize(t)) * m - mix(hw.x, hw.y, k.x * k.x)); }
  return e;
}
// height (m), how deep in a crack (0..1), the shade (0..1) at u (0..1 across the tile)
vec3 mud(vec2 u) {
  vec2 w = vec2(0.0);
${T.bend.map(([n, m], i) => `  w += ${f(2 * m / T.tile, 6)} * vec2(nz(u, ${n}, ${11 + i}u), nz(u, ${n}, ${21 + i}u));`).join('\n')}
  vec2 id, id2; float e = plate((u + w) * ${f(a, 1)}, ${a}, 3u, vec2(${f(h1[0])}, ${f(h1[1])}), 0.0, id);
  float e2 = plate((u + w * 0.8 + id * 0.73) * ${f(b, 1)}, ${b}, 4u, vec2(${f(h2[0])}, ${f(h2[1])}), ${f(T.shut, 2)}, id2);
  float big = smoothstep(0.0055, -0.007, e), small = smoothstep(0.0062, -0.0056, e2) * 0.8, c = max(big, small), near = min(max(e, 0.0), max(e2, 0.0) + 0.012);
  float h = -${f(T.deep)} * max(smoothstep(0.004, -0.012, e), 0.5 * smoothstep(0.003, -0.006, e2)) + ${f(T.curl[0])} * exp(-near / ${f(T.curl[1])}) + 0.004 * nz(u, 29, 31u) + 0.0016 * nz(u, 120, 32u) + 0.004 * (id.x - 0.5);
  float tone = 0.5 + 0.34 * (id.y - 0.5) + 0.2 * (id2.x - 0.5) + 0.3 * nz(u, 24, 33u) + 0.26 * nz(u, 160, 34u) + 0.16 * exp(-near / 0.022);
  return vec3(h, c, clamp(tone, 0.0, 1.0));
}
void main() {
  float d = ${f(1 / T.tile * 0.004, 7)}; vec3 m = mud(vUv);
  vec2 g = vec2(mud(vUv + vec2(d, 0.0)).x - mud(vUv - vec2(d, 0.0)).x, mud(vUv + vec2(0.0, d)).x - mud(vUv - vec2(0.0, d)).x) / 0.008;
  o = vec4(clamp(g / ${f(2 * T.slope)} + 0.502, 0.0, 1.0), m.y, m.z);
}`;
}
export const UP358 = { uPan358: { value: null } };
const VERT = 'in vec3 position; out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export function bakePan358(renderer, low = false, T = PAN358) {
  if (!T.on) return null;
  const n = PHONE362.on ? PHONE362.drawn.clay : T.n, rt = new THREE.WebGLRenderTarget(n, n, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: low ? 4 : 8 });
  rt.texture.name = 'Pan358';
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: bake358GLSL(T), depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const quad = new THREE.Mesh(geo, mat), scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; scene.add(quad);
  const render = renderer.render, draw = () => {
    const was = renderer.getRenderTarget(), sm = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    try { renderer.setRenderTarget(rt); render.call(renderer, scene, cam); UP358.uPan358.value = rt.texture; } catch (err) { console.warn('[pan358] the clay stays smooth: ' + (err && err.message || err)); }
    renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = sm; geo.dispose(); mat.dispose();
  };
  if (PHONE362.on && typeof renderer.compileAsync === 'function') {
    const flat = new THREE.DataTexture(new Uint8Array([128, 128, 0, 128]), 1, 1); flat.needsUpdate = true; UP358.uPan358.value = flat;
    renderer.compileAsync(scene, cam).then(draw, draw).then(() => flat.dispose());
    return rt;
  }
  draw();
  return rt;
}
export function pan358GLSL(clay, crack, T = PAN358) {
  const c = Math.cos(T.turn), s = Math.sin(T.turn);
  return `
  vec2 gp358 = vec2(0.0), ux358 = dFdx(p) * ${f(1 / T.tile, 5)}, uy358 = dFdy(p) * ${f(1 / T.tile, 5)};
  if (pan > 0.01) {
    float m358 = n281(p * ${f(T.at)} + 1.3) + 0.12 * (n281(p * 0.31 + 4.0) - 0.5); const mat2 R = mat2(${f(c)}, ${f(s)}, ${f(-s)}, ${f(c)}); vec2 up = p * ${f(1 / T.tile, 5)};
    vec4 k; vec2 sl;
    if (m358 > 0.5) { k = textureGrad(uPan358, R * up + 0.31, R * ux358, R * uy358); sl = (k.xy - 0.502) * R; } else { k = textureGrad(uPan358, up, ux358, uy358); sl = k.xy - 0.502; }
    vec3 pc = ${clay} * (0.8 + 0.16 * n281(p * 0.6) + 0.1 * n281(p * 0.05)) * (0.8 + 0.4 * k.a);
    pc = mix(pc, ${crack} * 0.42, k.b * ${f(T.dark, 2)});
    // blown sand: in broad patches and, in tongues of every width, along the line where the two headings meet; grain by grain at its edge,
    // the cracks filled first
    float drift = max(smoothstep(0.5, 0.85, n281(p * 0.09 + 1.3) * 0.7 + n281(p * 0.4) * 0.3), 1.0 - smoothstep(0.0, 0.075, abs(m358 - 0.5) * (0.5 + 2.2 * n281(p * 0.57 + 9.0) + 0.9 * n281(p * 2.3)) - 0.006));
    drift = smoothstep(0.22, 0.8, drift + (1.3 * gr358 + 0.28 * (n281(p * 4.3) - 0.5) + 0.4 * k.b) * 4.0 * drift * (1.0 - drift));
    pc = mix(pc, col, drift * 0.9);
    gp358 = sl * ${f(2 * T.slope * T.relief)} * pan * (1.0 - 0.85 * drift);
    col = mix(col, pc, pan);
  }`;
}
