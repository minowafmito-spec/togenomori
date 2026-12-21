import * as THREE from 'three';
import { SEA329, TIDE329, seaH329, seaMat329, inSea329, surface329 } from './sea329.js';
import { MAT, SEA } from './outer297.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const f3 = (v) => Number(v).toFixed(3);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const SAND344 = {
  on: !/[?&]sand344=0\b/.test(Q),
  line: { bay: [0.97, 1.38], out: [0.5, 0.86] },
  wind: { l: 0.145, h: 0.0085, dir: [0.94, 0.341] },
  glint: 0.62,
  flat: { l: 0.104, slope: 0.26, dir: [0.97, -0.243], top: [0.52, 0.86] },
  prints: { n: 72, every: 0.7, size: [0.17, 0.35], life: [34, 120], dark: [0.4, 0.78], wash: 2.6, up: 1.05 },
  mound: { NR: [9, 13], NA: [24, 40], lump: 0.05, skirt: 0.22, tone: [0.212, 0.18, 0.137], top: [0.136, 0.111, 0.081] },
  log: { grey: 0.97, tone: [1.22, 1.08, 0.91], lift: 1.35, add: 0.016, moss: [0.62, 0.56, 0.49], sand: [0.36, 0.295, 0.21] },
};
const T = SAND344;
export const SAND344_GL = !T.on ? '' : `
// SAND344 one bit a cell, or none: a shell, a pebble. -> its tone, its cover; g: its slope
vec4 bit344(vec2 p, float cell, float share, float px, float seed, out vec2 g) {
  vec2 q = p / cell, i = floor(q), f = q - i; g = vec2(0.0);
  i = mod(i, 977.0) + seed;
  if (h281(i) > share) return vec4(0.0);
  vec2 o = 0.22 + 0.56 * vec2(h281(i + 7.1), h281(i + 19.7)), d = (f - o) * cell;
  float a = h281(i + 31.0) * 6.2832, ca = cos(a), sa = sin(a); d = vec2(ca * d.x + sa * d.y, ca * d.y - sa * d.x);
  float k = h281(i + 47.0), r = cell * mix(0.026, 0.085, k * k); vec2 e = d / vec2(r, r * (0.5 + 0.45 * h281(i + 5.5)));
  float cv = clamp((1.0 - length(e)) / max(px / r, 0.08) + 0.5, 0.0, 1.0) * min(1.0, 1.6 * r / px), t = h281(i + 61.0);
  vec3 c = t < 0.32 ? vec3(0.62, 0.57, 0.49) : t < 0.48 ? vec3(0.46, 0.29, 0.21) : t < 0.62 ? vec3(0.04, 0.045, 0.062) : t < 0.86 ? vec3(0.165, 0.15, 0.13) : vec3(0.29, 0.195, 0.125);
  if (t < 0.48) c *= 0.84 + 0.16 * cos(atan(d.y, d.x + r * 1.1) * 26.0); // (a shell's ribs)
  g = -cv * 0.6 * vec2(ca * e.x - sa * e.y, sa * e.x + ca * e.y);
  return vec4(c, cv);
}
float glint344 = 0.0;
float dim344(vec2 p) { return 0.06 * n281(p * 1.7 + 11.0) + 0.028 * n281(p * 4.3 + 2.0); }
float mid344(vec2 p) { return 0.2 * n281(p * 0.47 + 31.0) + 0.1 * n281(p * 1.05 + 13.0); }
// a strand of weed a cell: long, thin, curled. -> its cover; tn: its own tone
float weed344(vec2 p, float cell, float share, float px, float seed, out float tn) {
  vec2 q = p / cell, i = floor(q), f = q - i; i = mod(i, 977.0) + seed; tn = h281(i + 13.0);
  if (h281(i + 3.0) > share) return 0.0;
  vec2 d = f - 0.5 - 0.16 * (vec2(h281(i + 7.1), h281(i + 19.7)) - 0.5); float a = h281(i + 31.0) * 6.2832, ca = cos(a), sa = sin(a);
  d = vec2(ca * d.x + sa * d.y, ca * d.y - sa * d.x); float l = 0.2 + 0.2 * h281(i + 5.0), t = d.x / l;
  d.y += (h281(i + 23.0) - 0.5) * 1.5 * d.x * d.x / l + 0.03 * sin(d.x * 21.0 + tn * 9.0); // (curled)
  float w = (0.016 + 0.04 * h281(i + 37.0)) * (1.0 - t * t), aa = max(px / cell, 0.012);
  return abs(t) < 1.0 ? clamp((w - abs(d.y)) / aa + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / aa) : 0.0;
}
// the beach's own ground. c: its tone; up: m over the sea's mean level; N: the ground's normal; px: m a pixel.
// -> the slope of its relief (x, z), the share of it that shines wet
vec3 sand344(inout vec3 c, vec2 p, float up, vec3 N, float px, float n1, float n2, float n3) {
  float s = length(N.xz) / max(N.y, 0.2), lvl = 1.0 - smoothstep(0.16, 0.36, s); vec2 g = vec2(0.0), gb;
  if (lvl < 0.004) return vec3(0.0);
  float dry = smoothstep(0.86, 1.3, up + 0.24 * (n2 - 0.5)), wet = 0.0;
  // the wind's long streaks, paler sand blown over darker
  c *= 1.0 + 0.3 * dry * (n281(vec2(dot(p, vec2(0.94, 0.34)) * 0.07, dot(p, vec2(-0.34, 0.94)) * 0.42) + 3.0) - 0.5) * (0.5 + n1);
  // damp still lying in broad patches above the tide, paler where the wind has dried and blown it
  float dmp = smoothstep(0.46, 0.72, n281(p * 0.055 + 81.0) * 0.6 + n2 * 0.25 + 0.15 * n3) * dry; c *= mix(vec3(1.0), vec3(0.74, 0.725, 0.72), dmp * (1.0 - smoothstep(1.7, 2.6, up)));
  // its long low swells (what the eye has of it past ten metres)
  float f0 = 1.0 - smoothstep(0.22, 0.8, px);
  if (f0 > 0.01) { float h0 = mid344(p); g += (vec2(mid344(p + vec2(0.3, 0.0)), mid344(p + vec2(0.0, 0.3))) - h0) / 0.3 * f0 * (0.4 + 1.2 * dry); c *= 1.0 + 1.1 * (h0 - 0.15) * f0 * (0.4 + 0.6 * dry); }
  // dimpled: trodden, blown, rained on
  float f2 = 1.0 - smoothstep(0.05, 0.2, px);
  if (f2 > 0.01) { float h0 = dim344(p); g += (vec2(dim344(p + vec2(0.09, 0.0)), dim344(p + vec2(0.0, 0.09))) - h0) / 0.09 * f2 * mix(0.45, 1.15, dry); c *= 1.0 + 1.6 * (h0 - 0.044) * f2 * mix(0.5, 1.0, dry); }
  // the wind's ripples up the dry sand, in patches
  float on1 = smoothstep(0.36, 0.66, n281(p * 0.12 + 17.0) * 0.5 + n2 * 0.25 + 0.25 * n281(p * 0.83 + 27.0)) * dry * (1.0 - smoothstep(0.016, 0.05, px));
  if (on1 > 0.01) { vec2 r = rip281(dot(p, vec2(${f3(T.wind.dir[0])}, ${f3(T.wind.dir[1])})) / ${f3(T.wind.l)} + 2.6 * n281(p * 0.43 + 5.0) + 1.15 * n281(p * 1.3 + 3.0) + 0.3 * n281(p * 4.1 + 9.0)); g += vec2(${f3(T.wind.dir[0])}, ${f3(T.wind.dir[1])}) * r.y * ${(T.wind.h / T.wind.l).toFixed(4)} * on1; c *= 1.0 + (r.x - 0.5) * 0.13 * on1; }
  // the tide's on the flat: closer, rounder, water left standing in them
  float on2 = smoothstep(0.34, 0.54, n281(p * 0.085 + 51.0) * 0.65 + n2 * 0.35) * (1.0 - smoothstep(${f3(T.flat.top[0])}, ${f3(T.flat.top[1])}, up)) * (1.0 - smoothstep(0.07, 0.13, s)) * (1.0 - smoothstep(0.013, 0.042, px));
  if (on2 > 0.01) { float a = 6.2832 * (dot(p, vec2(${f3(T.flat.dir[0])}, ${f3(T.flat.dir[1])})) / ${f3(T.flat.l)} + 1.5 * n281(p * 0.7 + 2.0) + 0.8 * n281(p * 1.9 + 8.0) + 0.22 * n281(p * 5.3 + 1.0)), tr = 0.5 - 0.5 * sin(a); g += vec2(${f3(T.flat.dir[0])}, ${f3(T.flat.dir[1])}) * cos(a) * ${f3(T.flat.slope)} * on2; c *= 1.0 - 0.24 * tr * tr * on2; wet = tr * tr * on2; }
  // where the last tides turned: dried weed in strands and clots, broken
  float bay = step(p.x, 0.0), wob = 0.1 * (n1 - 0.5) + 0.06 * (n2 - 0.5) + 0.018 * (n3 - 0.5), inv = 1.0 / max(s, 0.02);
  float wid = 1.0 + 1.6 * smoothstep(0.05, 0.4, px); // (kept a line from afar)
  float d1 = abs(up - mix(${f3(T.line.out[0])}, ${f3(T.line.bay[0])}, bay) + wob) * inv, d2 = abs(up - mix(${f3(T.line.out[1])}, ${f3(T.line.bay[1])}, bay) + wob * 1.2) * inv;
  float band = max((1.0 - smoothstep(0.06, (0.4 + 0.6 * n3) * wid, d1)) * smoothstep(0.24, 0.46, n281(p * 0.21 + 71.0)), (1.0 - smoothstep(0.1, (0.6 + 0.8 * n3) * wid, d2)) * smoothstep(0.36, 0.6, n281(p * 0.16 + 61.0)) * 0.85) * lvl;
  float near4 = 1.0 - smoothstep(0.011, 0.03, px);
  if (band > 0.01) {
    // (strands flung down every way, over one another, heaped in clots; farther off only their tone)
    float fn = 1.0 - smoothstep(0.013, 0.045, px), tn = 0.0, t1, wd = 0.0;
    float clot = smoothstep(0.5, 0.64, n281(p * 2.1 + 23.0) * 0.7 + 0.3 * n281(p * 7.0 + 1.0)) * smoothstep(0.3, 0.75, band), sh = 0.12 + 0.62 * band + 0.6 * clot;
    if (fn > 0.01) {
      wd = weed344(p, 0.34, sh, px, 0.0, tn);
      float w2 = weed344(p * mat2(0.6, 0.8, -0.8, 0.6) + 0.17, 0.25, sh, px, 101.0, t1); if (w2 > wd) { wd = w2; tn = t1; }
      w2 = weed344(p * mat2(0.28, 0.96, -0.96, 0.28) + 0.05, 0.17, sh * 0.9, px, 202.0, t1); if (w2 > wd) { wd = w2; tn = t1; }
      if (uLow281 < 0.5) { w2 = weed344(p * mat2(-0.5, 0.866, -0.866, -0.5) + 0.11, 0.11, sh * 0.85, px, 303.0, t1); if (w2 > wd) { wd = w2; tn = t1; } }
    }
    float cv = mix(0.66 * band, max(wd * smoothstep(0.0, 0.16, band), clot * 0.6 * n281(p * 24.0)), fn);
    c = mix(c, mix(vec3(0.05, 0.036, 0.021), vec3(0.2, 0.14, 0.07), mix(0.4, tn, fn) * (0.6 + 0.4 * n281(p * 33.0))), cv * 0.92);
    g += (vec2(n281(p * 27.0), n281(p * 27.0 + 7.0)) - 0.5) * 1.3 * cv * fn;
  }
  // shells and pebbles: a few everywhere, thick along the lines
  if (near4 > 0.01) {
    float sh = 0.05 + 0.1 * (1.0 - dry) + 0.62 * band;
    vec4 b = bit344(p, 0.31, sh, px, 0.0, gb); b.a *= near4; c = mix(c, b.rgb, b.a); g = mix(g, gb, b.a); wet *= 1.0 - b.a;
    if (uLow281 < 0.5) { b = bit344(p * mat2(0.8, 0.6, -0.6, 0.8), 0.135, sh * 0.9, px, 311.0, gb); b.a *= near4; c = mix(c, b.rgb, b.a); g = mix(g, gb * mat2(0.8, -0.6, 0.6, 0.8), b.a); }
  }
  // the grains themselves
  if (uLow281 < 0.5) c *= 1.0 + 0.2 * (h281(mod(floor(p * 240.0), 613.0)) - 0.5) * (1.0 - smoothstep(0.0025, 0.0075, px)) + 0.12 * (n281(mod(p, 64.0) * 62.0) - 0.5) * (1.0 - smoothstep(0.006, 0.02, px));
  return vec3(g * lvl, wet * lvl);
}`;
export const SAND344_USE = !T.on ? '' : `
    vec3 s344 = bK > 0.004 ? sand344(bc, p, w.y - (${SEA.toFixed(2)}), N, px7, n1, n2, n3) : vec3(0.0); // SAND344`;
export const SAND344_END = !T.on ? '' : `
    glint344 = bK; if (bK > 0.004) { float k344 = bK * (1.0 - 0.85 * film329); nB297 = normalize(nB297 - vec3(s344.x, 0.0, s344.y) * k344); rough297 = mix(rough297, 0.24, s344.z * k344 * 0.7); } // SAND344`;
export const SAND344_LIGHT = !T.on ? '' : `reflectedLight.directSpecular *= 1.0 - ${f3(T.glint)} * glint344; // SAND344\n`;
const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function lump344(x, z) { const i = Math.floor(x), k = Math.floor(z), f = x - i, g = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash2(i, k) * (1 - u) + hash2(i + 1, k) * u) * (1 - v) + (hash2(i, k + 1) * (1 - u) + hash2(i + 1, k + 1) * u) * v; }
export const moundH344 = (u, x, z, H) => H * (1 - u * u) ** 2 - T.mound.skirt * clamp((u - 0.8) / 0.2, 0, 1) ** 1.5 + (lump344(x * 1.9 + 5, z * 1.9 + 9) - 0.5) * 2 * T.mound.lump * Math.max(0.25, (1 - u) ** 0.6) + (lump344(x * 0.8 + 2, z * 0.8 + 4) - 0.5) * 0.12 * (1 - u);
export const moundR344 = (a, u) => 1 + u * u * (0.3 * (lump344(Math.cos(a) * 1.3 + 7, Math.sin(a) * 1.3 + 3) - 0.5) + 0.16 * (lump344(Math.cos(a) * 3.4 + 2, Math.sin(a) * 3.4 + 8) - 0.5));
export function moundGeo344(R, H, low) {
  const NR = T.mound.NR[low ? 0 : 1], NA = T.mound.NA[low ? 0 : 1], pos = [0, moundH344(0, 0, 0, H), 0], idx = [];
  for (let j = 1; j <= NR; j++) for (let i = 0; i < NA; i++) { const a = (i + (j % 2) * 0.5) / NA * Math.PI * 2, u = j / NR, q = R * u * moundR344(a, u), x = Math.cos(a) * q, z = Math.sin(a) * q; pos.push(x, moundH344(u, x, z, H), z); }
  for (let i = 0; i < NA; i++) idx.push(0, 1 + (i + 1) % NA, 1 + i);
  for (let j = 1; j < NR; j++) for (let i = 0; i < NA; i++) {
    const n = (i + 1) % NA, a = 1 + (j - 1) * NA + i, b = 1 + (j - 1) * NA + n, c = 1 + j * NA + i, d = 1 + j * NA + n;
    if (j % 2) idx.push(a, b, c, b, d, c); else idx.push(a, d, c, a, b, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export function moundMat344(R) {
  const M = T.mound, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 }); m.name = 'Crab331 Mound';
  const v = (a) => `vec3(${a.map(f3).join(', ')})`;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM344;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM344 = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vM344;
float h344(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n344(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(h344(i), h344(i + vec2(1.0, 0.0)), u.x), mix(h344(i + vec2(0.0, 1.0)), h344(i + vec2(1.0, 1.0)), u.x), u.y); }
// the clods: the nearest one's middle, how far off its edge is. -> slope (x, z), edge, its own hash
vec4 clod344(vec2 p) { vec2 i = floor(p), f = fract(p), to = vec2(0.0); float d1 = 8.0, d2 = 8.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = g + 0.12 + 0.76 * vec2(h344(i + g), h344(i + g + 17.3)) - f; float d = dot(o, o); if (d < d1) { d2 = d1; d1 = d; to = o; id = h344(i + g + 41.0); } else if (d < d2) d2 = d; }
  return vec4(to, sqrt(d2) - sqrt(d1), id); }
vec2 gM344 = vec2(0.0); float wM344 = 0.0;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 p = vM344.xz; float px = length(fwidth(p)), u = length(p) / ${f3(R)}, nA = n344(p * 1.3 + 7.0), nB = n344(p * 5.1 + 3.0);
  vec3 c = mix(${v(M.top)}, ${v(M.tone)}, smoothstep(0.12, 0.85, u + 0.3 * (nA - 0.5))) * (0.84 + 0.32 * nB);
  // clods thrown up round the hole, two sizes, fewer down its sides; dark wet cracks between
  float heap = 1.0 - smoothstep(0.25, 0.82, u + 0.35 * (nA - 0.5));
  for (int k = 0; k < 2; k++) {
    float sz = k == 0 ? 5.2 : 11.5, fd = (1.0 - smoothstep(0.12, 0.45, px * sz)) * (k == 0 ? heap : smoothstep(0.1, 0.5, heap + 0.5 * (nB - 0.4)));
    vec4 q = clod344(p * sz + float(k) * 13.0);
    // (a few lie as lumps on the smooth sand, one in three; not a pavement)
    if (fd > 0.01 && q.w > 0.64) { float r = length(q.xy), lm = 1.0 - smoothstep(0.2, 0.5 * (0.6 + 0.6 * (q.w - 0.64) / 0.36), r + 0.16 * (n344(p * sz * 2.3 + 5.0) - 0.5)); gM344 += q.xy * 2.1 * fd * smoothstep(0.0, 0.5, lm) * smoothstep(0.0, 0.25, r); c *= mix(1.0, (0.86 + 0.36 * lm) * (1.0 - 0.3 * lm * (1.0 - lm) * 4.0 * step(0.2, r)), fd * 0.85); }
  }
  c *= 1.0 + 0.16 * (h344(mod(floor(p * 230.0), 613.0)) - 0.5) * (1.0 - smoothstep(0.003, 0.009, px));
  wM344 = smoothstep(0.5, 0.75, nA * 0.6 + (1.0 - heap) * 0.4);
  diffuseColor.rgb = c;
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.74, 0.36, wM344);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(-gM344.x, 0.0, -gM344.y, 0.0)).xyz);');
  };
  m.customProgramCacheKey = () => 'mound344';
  return m;
}
export function holePaint344(x, N) {
  const m = N / 2; let s = 911; const r01 = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 260; i++) { const a = r01() * 6.283, r = m * (0.34 + 0.6 * Math.sqrt(r01())), k = 1 - r / m; x.fillStyle = r01() < 0.5 ? `rgba(34,26,18,${(0.1 + 0.55 * k).toFixed(2)})` : `rgba(150,124,90,${(0.08 + 0.4 * k).toFixed(2)})`; x.beginPath(); x.ellipse(m + Math.cos(a) * r, m + Math.sin(a) * r, 1 + 2.4 * r01(), 1 + 1.5 * r01(), a, 0, 6.283); x.fill(); }
  const pit = (cx, cy, r, stops) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); for (const [t, c] of stops) g.addColorStop(t, c); x.fillStyle = g; x.fillRect(0, 0, N, N); };
  pit(m, m, m * 0.92, [[0, 'rgba(40,30,21,0.5)'], [0.5, 'rgba(46,35,25,0.34)'], [1, 'rgba(60,48,34,0)']]);
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + r01(), q = m * (0.06 + 0.1 * r01()); pit(m * 0.96 + Math.cos(a) * q, m * 1.03 + Math.sin(a) * q * 0.8, m * (0.17 + 0.1 * r01()), [[0, 'rgba(10,7,5,0.6)'], [0.6, 'rgba(14,10,7,0.4)'], [1, 'rgba(26,19,13,0)']]); }
  for (let i = 0; i < 70; i++) { const a = r01() * 6.283, r = m * (0.3 + 0.16 * r01()); x.fillStyle = `rgba(168,140,103,${(0.25 + 0.3 * r01()).toFixed(2)})`; x.beginPath(); x.ellipse(m + Math.cos(a) * r, m + Math.sin(a) * r, 1.2 + 2.6 * r01(), 1 + 1.6 * r01(), a + 1.57, 0, 6.283); x.fill(); } 
}
export function dryLog344(mt) {
  const L = T.log, c = mt.clone(); c.name = (mt.name || 'Log') + ' dry344';
  c.onBeforeCompile = (sh, r) => {
    mt.onBeforeCompile(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', `{ // SAND344
  float l344 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), m344 = smoothstep(0.02, 0.3, (diffuseColor.g - diffuseColor.b * 1.1) / max(l344, 0.02) - 0.25);
  diffuseColor.rgb = mix(diffuseColor.rgb, (l344 * ${f3(L.lift)} + ${f3(L.add)}) * vec3(${L.tone.map(f3).join(', ')}) * mix(vec3(1.0), vec3(${L.moss.map(f3).join(', ')}), m344), ${f3(L.grey)});
  float u344 = inverseTransformDirection(normal, viewMatrix).y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${L.sand.map(f3).join(', ')}), 0.5 * smoothstep(0.72, 0.97, u344));
}
#include <lights_physical_fragment>`);
  };
  c.customProgramCacheKey = () => mt.customProgramCacheKey() + '|dry344';
  Object.defineProperty(c, 'defines', { get: () => mt.defines, set: () => {}, configurable: true });
  return c;
}
export const printK344 = (age, damp) => { const P = T.prints, L = P.life[0] + (P.life[1] - P.life[0]) * damp, t = clamp((age - L * 0.55) / (L * 0.45), 0, 1); return (P.dark[0] + (P.dark[1] - P.dark[0]) * damp) * (1 - t * t * (3 - 2 * t)); };
export function createPrints344(d) {
  if (!T.on || !SEA329.on || typeof document === 'undefined') return null;
  const P = T.prints, cv = document.createElement('canvas'); cv.width = 64; cv.height = 128;
  const g = cv.getContext('2d'); if (!g) return null;
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 128);
  const blob = (x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0.2, 0, 0, 1); q.addColorStop(0, `rgba(84,64,44,${a})`); q.addColorStop(0.55, `rgba(84,64,44,${a * 0.78})`); q.addColorStop(1, 'rgba(84,64,44,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 6.283); g.fill(); g.restore(); };
  blob(32, 44, 22, 38, 0.6); blob(32, 98, 18, 23, 0.66); blob(32, 74, 13, 16, 0.3); blob(31, 28, 14, 13, 0.3); blob(32, 104, 11, 10, 0.32);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.name = 'Prints344';
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.name = 'Prints344';
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'float k344 = 1.0;\n#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n k344 = vColor.r;\n#endif\ndiffuseColor.rgb = mix(vec3(1.0), diffuseColor.rgb, k344);');
  };
  mat.customProgramCacheKey = () => 'prints344';
  const im = new THREE.InstancedMesh(geo, mat, P.n); im.name = 'prints344'; im.frustumCulled = false; im.renderOrder = 1; im.matrixAutoUpdate = false;
  const K = new Float32Array(P.n * 3); im.instanceColor = new THREE.InstancedBufferAttribute(K, 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), up = new THREE.Vector3(), fw = new THREE.Vector3(), sd = new THREE.Vector3(), Bm = new THREE.Matrix4();
  M.compose(V.set(-120, -60, 0), Qn.identity(), Sc.set(0.01, 0.01, 0.01)); for (let i = 0; i < P.n; i++) im.setMatrixAt(i, M); im.count = 1;
  d.scene.add(im);
  const list = [], st = { i: 0, made: 0, lx: NaN, lz: NaN, walked: 0, side: 1, live: 0, t: 0 };
  const sandAt = (x, z) => { if (!inSea329(x, z)) return false; const m = seaMat329(x, z); return m === MAT.sand || m === MAT.seabed; };
  function lay(x, z, hx, hz, s) {
    const px = x + hz * 0.1 * s - hx * 0.08, pz = z - hx * 0.1 * s - hz * 0.08, e = 0.25, y = seaH329(px, pz);
    up.set(seaH329(px - e, pz) - seaH329(px + e, pz), 2 * e, seaH329(px, pz - e) - seaH329(px, pz + e)).normalize();
    fw.set(hx, 0, hz); sd.crossVectors(up, fw).normalize(); fw.crossVectors(sd, up).normalize();
    Bm.makeBasis(sd, up, fw); Qn.setFromRotationMatrix(Bm);
    M.compose(V.set(px, y + 0.018, pz), Qn, Sc.set(P.size[0], 1, P.size[1])); im.setMatrixAt(st.i, M); im.instanceMatrix.needsUpdate = true;
    const damp = clamp((P.up + 0.35 - (y - SEA)) / 0.5, 0, 1);
    list[st.i] = { x: px, y, z: pz, t: 0, damp, k: 1 };
    st.i = (st.i + 1) % P.n; st.made++; im.count = Math.min(P.n, Math.max(1, st.made));
  }
  function frame(dt) {
    const H = d.hunter; if (!H || !H.pos) return;
    const x = H.pos.x, z = H.pos.z;
    if (x < -68) {
      if (!Number.isFinite(st.lx)) { st.lx = x; st.lz = z; }
      const step = Math.hypot(x - st.lx, z - st.lz);
      if (step > 3) { st.lx = x; st.lz = z; st.walked = 0; }
      else if (step > 1e-3) {
        const gy = seaH329(x, z), on = !(d.riding && d.riding()) && H.state !== 'dead' && Math.abs(H.pos.y - gy) < 0.14 && surface329(x, z, TIDE329.clock) < gy + 0.05 && sandAt(x, z);
        const hx = (x - st.lx) / step, hz = (z - st.lz) / step; st.lx = x; st.lz = z;
        if (on) { st.walked += step; if (st.walked >= P.every) { st.walked = 0; st.side = -st.side; lay(x, z, hx, hz, st.side); } } else st.walked = P.every * 0.6;
      }
    } else st.lx = NaN;
    if (!st.made) return;
    let live = 0;
    st.t += dt;
    for (let i = 0; i < list.length; i++) {
      const q = list[i]; if (!q) continue;
      q.t += dt;
      if (q.k > 0 && (i + st.f) % 8 === 0 && surface329(q.x, q.z, TIDE329.clock) > q.y + 0.004) q.k = Math.max(0, q.k - dt * 8 * P.wash);
      const k = q.k * printK344(q.t, q.damp); K[i * 3] = K[i * 3 + 1] = K[i * 3 + 2] = k; if (k > 0.01) live++;
    }
    st.f = ((st.f || 0) + 1) % 8; st.live = live; im.visible = live > 0 || st.made < 1; im.instanceColor.needsUpdate = true;
  }
  st.f = 0;
  return { mesh: im, frame, info: () => ({ made: st.made, live: st.live, list: list.filter(Boolean).map((q) => ({ x: +q.x.toFixed(2), z: +q.z.toFixed(2), k: +(q.k * printK344(q.t, q.damp)).toFixed(2) })) }), st };
}
