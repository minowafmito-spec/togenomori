import * as THREE from 'three';
import { AIR359 } from './air359.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const RANGE355 = {
  on: !(Q && Q.get('range355') === '0'),
  high: { w: 8192, h: 336, tile: [256, 112], tiles: 3, steps: 300 },
  mid: { w: 4096, h: 168, tile: [256, 84], tiles: 2, steps: 240 },
  low: { w: 2048, h: 128, tile: [256, 64], tiles: 1, steps: 160 },
  up: 0.27,
  from: 24,
  turn: 0.03, fade: 1.1,
  look: {
    near: 1.1, far: 16,
    table: { in: [1.5, 2.5], out: [4.4, 5.8], f: 0.55, big: 0.26, at: [0.74, 0.47], width: 0.17, fray: [0.34, 0.15, 0.05, 0.03], high: [0.08, 0.27] },
    range: { in: [4.8, 8.6], f: 0.24, high: 2.45, low: 0.17, seed: 14.6 },
    air: [21, 5.5], foot: [0.36, 0.03],
  },
  tint: { far: [0.2, 0.2, 0.27], near: [0.43, 0.28, 0.17], sun: [1.3, 1.14, 0.93], sky: [0.56, 0.62, 0.78], haze: 0.6, share: 1.0, air: [0.84, 0.92, 1.1],
    low: { sun: [1.75, 0.98, 0.58], sky: [0.86, 0.84, 1.3], at: [0.2, 0.6] }, full: 0.39 },
};
const f = (v) => Number(v).toFixed(6), v3 = (a) => `vec3(${a.map(f).join()})`;
export const RANGE355_UNIFORMS = {
  uR355a: { value: null }, uR355b: { value: null },
  uP355: { value: new THREE.Vector4(0, 0, 0, 0) },
};
export const RANGE355_REF = { want: false, seen: false, sun: new THREE.Vector3(0.5, 0.6, 0.3) };
export function range355GLSL(old, night, T = RANGE355, wet = '0.0') {
  const C = T.tint;
  return `if (uP355.w < 0.999) { ${old} }
        if (uP355.w > 0.001) {
          vec2 u355 = vec2(az, clamp(e, 0.0012, ${f(T.up * 0.998)}) / ${f(T.up)});
          vec4 k355 = uP355.x < 0.999 ? textureLod(uR355a, u355, 0.0) : vec4(0.0);
          if (uP355.x > 0.001) k355 = mix(k355, textureLod(uR355b, u355, 0.0), uP355.x);
          if (e > ${f(T.up * 0.998)}) k355 = vec4(0.0);
          vec3 w355 = k355.rgb / max(k355.a, 1e-3);
          // (in the evening the rock keeps its own colour and loses the light; the low sun's is red gold on the ribs, violet in their shade)
          float lum355 = dot(uFog, vec3(0.3, 0.59, 0.11)), hr355 = smoothstep(0.0, 0.4, uDay), low355 = (1.0 - smoothstep(${f(C.low.at[0])}, ${f(C.low.at[1])}, uSun.y)) * hr355;
          vec3 own355 = mix(${v3(night)}, mix(${v3(C.far)}, ${v3(C.near)}, smoothstep(0.36, 0.68, w355.b)), hr355) * mix(1.0, clamp(lum355 / ${f(C.full)}, 0.0, 1.0), hr355);
          vec3 sun355 = ${v3(C.sun)} * mix(mix(vec3(1.0), uFog / max(lum355, 1e-3), ${f(C.haze)}), ${v3(C.low.sun)}, low355);
          vec3 c355 = own355 * (w355.r * w355.r * 2.0 * sun355 * (1.0 - 0.94 * ${wet}) + w355.g * w355.g * 1.4 * (1.0 + 0.7 * ${wet}) * ${v3(C.sky)} * mix(vec3(1.0), ${v3(C.low.sky)}, low355));
          vec3 air355 = uFog * mix(vec3(1.0), ${v3(C.air)}, (1.0 - smoothstep(0.35, 0.75, w355.b)) * uDay);
          c355 = mix(air355, c355, w355.b * ${f(C.share)} * mix(0.75, 1.0, uDay));
          ${AIR359.on ? 'c355 = mix(uFog, c355, smoothstep(-0.018, 0.006, e)); k355.a = mix(1.0, k355.a, smoothstep(-0.012, 0.002, e)); // AIR359 (seen from a mesa\'s top: under the horizon the haze, not the picture\'s last row drawn down in streaks)' : ''}
          col = mix(col, mix(uFog, c355, step(0.003, k355.a)), uP355.w); cover = mix(cover, k355.a, uP355.w);
        }`;
}
const VERT = 'in vec3 position; out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
export const LAND355 = (L) => `
uint h355(uvec2 v) { v = v * 1664525u + 1013904223u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; v.x += v.y * 1664525u; v.y += v.x * 1664525u; v ^= v >> 16u; return v.x; }
float r355(ivec2 p) { return float(h355(uvec2(p))) / 4294967295.0; }
vec3 nd(vec2 x) {
  ivec2 i = ivec2(floor(x)); vec2 g = fract(x), u = g * g * g * (g * (g * 6.0 - 15.0) + 10.0), du = 30.0 * g * g * (g * (g - 2.0) + 1.0);
  float a = r355(i), b = r355(i + ivec2(1, 0)), c = r355(i + ivec2(0, 1)), d = r355(i + ivec2(1, 1)), k1 = b - a, k2 = c - a, k4 = a - b - c + d;
  return vec3(a + k1 * u.x + k2 * u.y + k4 * u.x * u.y, du * vec2(k1 + k4 * u.y, k2 + k4 * u.x));
}
const mat2 M355 = mat2(0.8, -0.6, 0.6, 0.8);
float fbm(vec2 p, int n) { float a = 0.0, b = 0.5, s = 0.0; for (int i = 0; i < n; i++) { a += b * nd(p).x; s += b; b *= 0.5; p = M355 * p * 2.03 + 1.7; } return a / s; }
// worn mountains: where it is steep already the next size of detail adds less, so the gullies stand between smooth ribs
float peaks(vec2 p, int n) { float a = 0.0, b = 0.55; vec2 d = vec2(0.0); for (int i = 0; i < n; i++) { vec3 k = nd(p); d += k.yz; a += b * k.x / (1.0 + dot(d, d)); b *= 0.5; p = M355 * p * 2.02 + 3.1; } return a; }
float land(vec2 p, int n, out float cliff) {
  float r = length(p), h = -0.004; cliff = 0.0;
  // (the tables begin and end in cliffs of their own: faded in by height they were one long ramp of sand)
  float r1 = r + (nd(p * 0.9 + 2.2).x - 0.5) * 1.0, a = 2.6 * (1.0 - smoothstep(${f(L.table.in[0])}, ${f(L.table.in[1])}, r1) + smoothstep(${f(L.table.out[0])}, ${f(L.table.out[1])}, r1));
  if (a < 2.5) {
    float m = fbm(p * ${f(L.table.f)} + 3.7, min(n, 4)), big = fbm(p * ${f(L.table.big)} + 11.3, 2);
    float c = (m - mix(${f(L.table.at[0])}, ${f(L.table.at[1])}, smoothstep(0.3, 0.7, big))) / ${f(L.table.width)} - a;
    if (c > -1.6) { c += (nd(p * 7.0).x - 0.5) * ${f(L.table.fray[0])}; if (n > 3) c += (abs(nd(p * 19.0 + 5.0).x - 0.5) - 0.2) * ${f(L.table.fray[1])} * 2.0; if (n > 4) c += (0.3 + 1.4 * smoothstep(0.35, 0.65, nd(p * 2.3 + 6.0).x)) * (abs(nd(p * 47.0 + 9.0).x - 0.5) - 0.2) * ${f(L.table.fray[2])} * 2.0; if (n > 4) c += (nd(p * 131.0 + 4.0).x - 0.5) * ${f(L.table.fray[3])}; }
    // (how the height is shared out between the scree, the lower cliff, the bench and the upper cliff changes from table to table)
    float v = nd(p * 0.8 + 7.0).x, up = 0.28 + 0.7 * nd(p * 0.55 + 13.0).x, g1 = mix(0.1, 0.42, v), g2 = mix(0.4, 0.12, v), lo = smoothstep(0.0, 0.085, c), hi = smoothstep(up, up + 0.09, c), s = clamp(c + 1.0, 0.0, 1.0);
    float t = (0.88 - g1 - g2) * s * s + g1 * lo + 0.12 * clamp((c - 0.08) / up, 0.0, 1.0) + g2 * hi;
    h += t * mix(${f(L.table.high[0])}, ${f(L.table.high[1])}, nd(p * 0.37 + 5.0).x) * (0.6 + 0.2 * r);
    cliff = max(lo * (1.0 - smoothstep(0.08, 0.16, c)), hi * (1.0 - smoothstep(up + 0.1, up + 0.2, c)));
  }
  float b = smoothstep(${f(L.range.in[0])}, ${f(L.range.in[1])}, r);
  if (b > 0.0) h += b * (max(peaks(p * ${f(L.range.f)} + ${f(L.range.seed)}, n + 2) - ${f(L.range.low)}, 0.0) * ${f(L.range.high)} * (0.55 + 0.9 * smoothstep(0.25, 0.75, nd(p * 0.11 + 8.3).x)) + 0.012 * r);
  return h;
}`;
export function bake355GLSL(T = RANGE355, steps = T.high.steps, hgt = T.high.h) {
  const L = T.look;
  return `
precision highp float; precision highp int;
uniform vec3 uSun; in vec2 vUv; out vec4 o;
${LAND355(L)}
float H(vec2 p, int n) { float c; return land(p, n, c); }
void main() {
  float an = (vUv.x - 0.5) * 6.283185307, e = vUv.y * ${f(T.up)}, px = ${f(T.up / hgt)}; vec2 d = vec2(cos(an), sin(an));
  float t = ${f(L.near)}, was = t, low = 9.0, at = t; bool hit = false;
  for (int i = 0; i < ${steps | 0}; i++) {
    if (t > ${f(L.far)}) break;
    float y = e * t, h = H(d * t, 4), k = e - h / t; if (k < low) { low = k; at = t; }
    if (k < 0.0) { hit = true; break; }
    was = t; t += clamp((y - h) * 0.5, t * ${f(2.75 / steps)}, t * ${f(Math.max(0.03, 4 / steps))}); // (a ray that skims the plain gets to the far end all the same)
  }
  if (hit) { float a = was, b = t; for (int j = 0; j < 7; j++) { float m = (a + b) * 0.5; if (e * m < H(d * m, 4)) b = m; else a = m; } at = b; }
  // (just over a crest: the crest itself, thinning out over a pixel and a half)
  float cov = hit ? 1.0 : 1.0 - smoothstep(0.0, px * 1.5, low);
  if (cov < 0.004) { o = vec4(0.0); return; }
  vec2 p = d * at; float q = at * 0.0011, cl, h = land(p, 6, cl);
  vec3 N = normalize(vec3(H(p - vec2(q, 0.0), 6) - H(p + vec2(q, 0.0), 6), 2.0 * q, H(p - vec2(0.0, q), 6) - H(p + vec2(0.0, q), 6)));
  // the sun, and what stands before it
  vec3 S = normalize(vec3(uSun.x, max(uSun.y, 0.06), uSun.z)); float sh = 1.0, s = at * 0.004;
  for (int j = 0; j < 30; j++) { vec2 w = p + S.xz * s; float g = (h + S.y * s + at * 0.0012 - H(w, 3)) / s; sh = min(sh, 0.5 + g * 9.0); if (sh <= 0.0 || s > 5.0) break; s *= 1.24; }
  sh = clamp(sh, 0.0, 1.0);
  // the open sky: less in a hollow, less under a cliff
  float w = at * 0.016, mean = (H(p + vec2(w, 0.0), 3) + H(p - vec2(w, 0.0), 3) + H(p + vec2(0.0, w), 3) + H(p - vec2(0.0, w), 3)) * 0.25;
  float ao = clamp(1.0 - (mean - h) / w * 0.9, 0.35, 1.15) * (0.62 + 0.38 * N.y);
  // the rock's own light and dark: beds across the cliffs, dark walls, pale scree and fans
  float bed = nd(vec2(h * 46.0 + nd(p * 0.9).x * 3.0, 3.3)).x * 0.6 + nd(vec2(h * 121.0 + nd(p * 2.1).x * 4.0, 9.1)).x * 0.4, tab = 1.0 - smoothstep(4.6, 6.4, at); // (beds: the tables')
  float tone = mix(0.74, 1.1, smoothstep(0.6, 0.95, N.y)) * (1.0 + (bed - 0.5) * mix(0.16, 0.5, tab) * smoothstep(0.96, 0.75, N.y)) * (0.92 + 0.16 * nd(p * 3.0).x) * (1.0 - 0.12 * cl);
  float air = exp(-(at + ${f(L.air[1])}) / ${f(L.air[0])}) * (1.0 - ${f(L.foot[0])} * exp(-e / ${f(L.foot[1])}));
  o = vec4(sqrt(clamp(max(dot(N, S), 0.0) * sh * tone * 0.5, 0.0, 1.0)), sqrt(clamp(ao * tone / 1.4, 0.0, 1.0)), air, 1.0) * cov;
}`;
}
export function tiles355(S) { const out = []; for (let x = 0; x < S.w; x += S.tile[0]) for (let y = 0; y < S.h; y += S.tile[1]) out.push([x, y]); return out; }
export function makeRange355(renderer, { low = false, mid = false } = {}) {
  const T = RANGE355, most = (renderer.capabilities && renderer.capabilities.maxTextureSize) || 4096, pick = low ? T.low : mid ? T.mid : T.high, S = pick.w > most ? T.low : pick, U = RANGE355_UNIFORMS, draw = renderer.render;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(geo); quad.frustumCulled = false; scene.add(quad);
  const st = { rt: [], mat: null, order: tiles355(S), next: 0, show: 0, phase: 'none', k: 0, sun: new THREE.Vector3(0, 1, 0), t: 0, baked: 0, dead: false, warm: 0 };
  const material = () => { const was = st.mat; st.mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: bake355GLSL(T, S.steps, S.h), uniforms: { uSun: { value: new THREE.Vector3(0, 1, 0) } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); if (was) was.dispose(); };
  const build = () => {
    for (let k = 0; k < 2; k++) { const rt = new THREE.WebGLRenderTarget(S.w, S.h, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }); rt.texture.wrapS = THREE.RepeatWrapping; st.rt.push(rt); }
    U.uR355a.value = st.rt[0].texture; U.uR355b.value = st.rt[1].texture; if (!st.mat) material();
  };
  const warm = () => {
    if (st.warm || st.dead || !T.on) return;
    st.warm = 1;
    try {
      if (!st.mat) material(); quad.material = st.mat;
      const done = () => { st.warm = 2; };
      if (typeof renderer.compileAsync === 'function') renderer.compileAsync(scene, cam).then(done, done); else done();
    } catch (err) { st.warm = 2; }
  };
  const tile = (rt, [x, y]) => {
    const was = renderer.getRenderTarget(), auto = renderer.autoClear, sm = renderer.shadowMap.autoUpdate;
    rt.scissorTest = true; rt.scissor.set(x, y, S.tile[0], S.tile[1]); renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; quad.material = st.mat;
    try { renderer.setRenderTarget(rt); draw.call(renderer, scene, cam); } finally { renderer.setRenderTarget(was); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = sm; }
  };
  const begin = () => { st.sun.copy(RANGE355_REF.sun).normalize(); st.mat.uniforms.uSun.value.copy(st.sun); st.next = 0; };
  const some = (k, n) => { for (; n > 0 && st.next < st.order.length; n--, st.next++) tile(st.rt[k], st.order[st.next]); if (st.next < st.order.length) return false; st.baked++; return true; };
  const all = () => { if (!st.rt.length) build(); begin(); some(st.show, 1e9); U.uP355.value.set(st.show, 0, 0, 1); st.phase = 'rest'; };
  const tick = () => {
    const P = U.uP355.value, now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - st.t)); st.t = now;
    if (st.dead) return; if (!T.on) { P.w = 0; return; } if (!RANGE355_REF.want) return;
    try {
      if (!st.rt.length) { if (st.warm === 1) return; build(); begin(); st.phase = 'first'; }
      if (st.phase === 'first') { const now355 = AIR359.on && RANGE355_REF.seen; if (some(st.show, now355 ? Math.ceil(st.order.length / 8) : S.tiles)) { P.x = st.show; if (now355) P.w = 1; st.phase = now355 ? 'rest' : 'in'; } return; }
      if (st.phase === 'in') { P.w = Math.min(1, P.w + dt / T.fade); if (P.w >= 1) st.phase = 'rest'; return; }
      P.w = 1;
      if (st.phase === 'rest' && RANGE355_REF.sun.angleTo(st.sun) > T.turn) { begin(); st.phase = 'bake'; }
      if (st.phase === 'bake' && some(1 - st.show, S.tiles)) { st.phase = 'fade'; st.k = 0; }
      if (st.phase === 'fade') { st.k = Math.min(1, st.k + dt / T.fade); const s = st.k * st.k * (3 - 2 * st.k); P.x = st.show ? 1 - s : s; if (st.k >= 1) { st.show = 1 - st.show; P.x = st.show; st.phase = 'rest'; } }
    } catch (err) { st.dead = true; P.w = 0; console.warn('[range355] the ranges stay as they were: ' + (err && err.message || err)); }
  };
  const api = { table: T, tick, all, warm, rebuild() { if (st.rt.length) { material(); all(); } }, rt: st.rt, state: st, size: S, readout: () => ({ phase: st.phase, baked: st.baked, tiles: st.order.length, w: S.w, h: S.h, dead: st.dead, warm: st.warm }) };
  if (typeof window !== 'undefined') window.__range355 = api;
  return api;
}
