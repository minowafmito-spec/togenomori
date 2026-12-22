import * as THREE from 'three';
import { SEA } from './outer297.js';
import { createOuter297, waterMaterial297 } from './land297-view.js';
import { TIDE_U329, FILM_U329 } from './look297-view.js';
import { WATER329, waterTile329 } from './water329.js';
import { SKY49_UNIFORMS } from './sky.js';
import { SEA329, TIDE329, WAVE329, shoreAt329, surf329, rockAt329, seaLand329, seaStore329, seaH329, inSea329, seaK329, tideStep329, tideSet329, tideRun329, waterD329, tideWord329, barDry329, spurD329, passK329 } from './sea329.js';
import { HEAD348, on348, tuft348, turf348 } from './head348.js';
import { layTops348 } from './head348-view.js';
import { WAY386 } from './way386.js';
import { NORTH349 } from './north349.js';
import { layNorth349, northMaps349 } from './north349-view.js';
import { SOUTH361 } from './south361.js';
import { COAST361, SEAM361, EDGE362 } from './coast361.js';
import { southSea361 } from './south361-sea.js';
import { air360 } from './cliff360.js';
import { AIR359, lens359 } from './air359.js';
import { SEAFIN333, BOIL333_U, BOIL333_GL, BOIL333_USE } from './seafin333.js';
import { SEAFIN334, HORIZON334, HORIZON334_GL, FAR334_U } from './seafin334.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const F = (v) => { const s = String(Math.round(v * 1e6) / 1e6); return /[.e]/.test(s) ? s : s + '.0'; };
const SHEET = { high: [128, 56, 16], low: [76, 32, 12], far: [44, 130], hyst: 5 };
const V = WAVE329.shore, O = WAVE329.open, SW = WAVE329.swash;
const WAVE_GL = `
uniform sampler2D tS329; uniform vec4 uS329;
float bell329(float q, float w) { q /= w; return exp(-q * q); }
// x: m from the water's edge as the tide has it now, y: m to the land at the mean level, z: how rocky the shore is
vec3 shore329(vec2 uv) { vec4 k = texture2D(tS329, uv); return vec3(k.x + uS329.x * k.z, k.y, k.w); }
float in329(vec2 uv) { vec2 a = smoothstep(vec2(0.0), vec2(0.035, 0.016), uv) * smoothstep(vec2(0.0), vec2(0.012, 0.016), 1.0 - uv); return a.x * a.y; }
float run329(vec2 p, float t) { return 0.35 * sin(p.y * 0.045) + 0.2 * sin(p.y * 0.11 + 1.0 + p.x * 0.05) + 0.07 * sin(p.y * 0.31 + p.x * 0.17) + t / ${F(V.T)}; }
float big329(float n, vec2 p) { return 0.73 + 0.2 * sin(n * 2.4 + p.y * 0.034 + p.x * 0.02) + 0.13 * sin(n * 4.1 + p.y * 0.13 - p.x * 0.04); }
// the surface's height (m) over the tide's level; f: where in its run a place is (0.5: the crest), big: this wave's size
float wave329(vec2 p, float s, float t, out float f, out float big) {
  float y = 0.0, kO = smoothstep(${F(WAVE329.openS[0])}, ${F(WAVE329.openS[1])}, s);
  if (kO > 0.0) y += kO * (${O.map(([a, l, T, cx, cz]) => `${F(a)} * sin(6.2831853 * (dot(p, vec2(${F(cx)}, ${F(cz)})) / ${F(l)} - t / ${F(T)}))`).join(' + ')});
  f = 0.0; big = 0.0;
  if (s < ${F(V.from)} && s > -12.0) {
    float ph = log(1.0 + ${F(V.grow)} * max(0.0, s) / ${F(V.gap)}) / ${F(V.grow)} + run329(p, t), n = floor(ph);
    f = ph - n; big = big329(n, p);
    float q = f - 0.5;
    y += ${F(V.h)} * big * bell329(q, q < 0.0 ? ${F(V.front)} : ${F(V.back)}) * (1.0 - smoothstep(${F(V.full)}, ${F(V.from)}, s)) * smoothstep(${F(V.near[0])}, ${F(V.near[1])}, s);
    if (s < ${F(SW.S)}) y += ${F(SW.up)} * big * bell329(f - ${F(SW.at)}, ${F(SW.w)}) * (1.0 - smoothstep(0.0, ${F(SW.S)}, s));
  }
  return y;
}
`;
const E9 = SEA329.edge;
const CREST361_GL = `
float crest361(vec2 p, float t, float fw) {
  vec2 q = vec2(dot(p, vec2(0.98, 0.2)), dot(p, vec2(-0.2, 0.98)));
  float a = texture2D(tW329, vec2(q.x / 23.0 - t * 0.017, q.y / 61.0)).a, k = smoothstep(0.3, 0.75, texture2D(tW329, p / 290.0 + vec2(t * 0.0021, -t * 0.0013)).a);
  return mix(smoothstep(0.76, 0.84, a + 0.12 * (k - 0.5)) * k, 0.13 * (0.4 + 0.6 * k), smoothstep(0.8, 3.5, fw)); // (far: paler, its groups only a little)
}`;
const RIP = [[43, 0.2, 1.8, 0.42], [12.7, -0.46, 1.2, 0.56], [3.9, 0.85, 0.55, 0.6]];
const RIP_GL = RIP.map(([L, r, v, k]) => { const c = Math.cos(r), n = Math.sin(r); return `  { vec2 q = vec2(p.x * ${F(c)} + p.y * ${F(n)}, -p.x * ${F(n)} + p.y * ${F(c)}) / ${F(L)} - vec2(t * ${F(v / L)}, 0.0), d = texture2D(tW329, q).rg - 0.5; g9r += vec2(d.x * ${F(c)} - d.y * ${F(n)}, d.x * ${F(n)} + d.y * ${F(c)}) * ${F(k)}; }`; }).join('\n');
export const WAVE_GL329 = WAVE_GL, RIP_GL329 = RIP_GL;
const SURF_GL = {
  key: '-s329b' + (SEAFIN333.on ? '-f333' : '') + (SEAFIN334.on ? '-f334' : '') + (SOUTH361.on ? '-s361' : ''),
  vs: `\nuniform vec4 uB297; uniform float uT297;${WAVE_GL}`,
  disp: `
{ vec2 uv9 = (vWp297.xz - uB297.xy) * uB297.zw; float in9 = in329(uv9), f9, b9;
  if (in9 > 0.0) { float y9 = wave329(vWp297.xz, shore329(uv9).x, uT297, f9, b9) * in9; transformed.y += y9; vWp297.y += y9; } }`,
  fs: `${WAVE_GL}
uniform sampler2D tW329; uniform vec4 uZ329;
float still329 = 9.0, f329 = 0.0, b329 = 0.0, in329v = 0.0, far329 = 0.0; vec3 s329 = vec3(99.0, 40.0, 0.0), white329 = vec3(0.8, 0.845, 0.85);
// foam that covers the share c of the water: its threads first, its holes last; far off the share itself
float lace329(vec2 p, float t, float c, float fw) {
  float a = texture2D(tW329, p / 5.3 + vec2(t * 0.011, t * 0.007)).b, b = texture2D(tW329, vec2(0.8 * p.x + 0.6 * p.y, -0.6 * p.x + 0.8 * p.y) / 2.1 - vec2(t * 0.017, -t * 0.012)).b, h = mix(0.93, 0.08, c);
  return mix(smoothstep(h - 0.1, h + 0.1, a * 0.64 + b * 0.36), c, smoothstep(0.12, 0.6, fw)) * smoothstep(0.0, 0.06, c);
}` + (SEAFIN333.on ? BOIL333_GL : '') + (SEAFIN334.on ? HORIZON334_GL.decl : '') + (SOUTH361.on ? CREST361_GL : ''), 
  rip: (SEAFIN334.on ? HORIZON334_GL.cut(SEA329.bounds) + (SOUTH361.on ? HORIZON334_GL.cut(SOUTH361.water) : '') : '') + `  // SEA329 the wind's small waves from the tile; in gusts a patch is ruffled, a patch smooth; finer than a pixel they are only
  // rough (far329: their lost share)
  { vec2 g9r = vec2(0.0); float fw9 = length(fwidth(p));
${RIP_GL}
    float gust = mix(0.6, 1.3, smoothstep(0.25, 0.75, texture2D(tW329, p / 210.0 - vec2(t * 0.011, t * 0.003)).a));
    g9r *= gust * mix(1.0, 0.5, vF297) * (0.25 + 0.75 * smoothstep(0.0, 0.9, depth));
    far329 = smoothstep(0.03, 1.4, fw9);
    nW297 = normalize(vec3(-g9r.x, 1.0, -g9r.y)); }
`,
  body: `  // SEA329 the swell and the waves that rise as it shoals: their own slope in the light
  in329v = in329(uv) * inside;
  if (in329v > 0.0) {
    float e9 = max(0.28, length(fwidth(p))), fa, ba;
    s329 = shore329(uv);
    float y0 = wave329(p, s329.x, t, f329, b329);
    vec2 g9 = vec2(wave329(p + vec2(e9, 0.0), shore329(uv + vec2(e9 * uB297.z, 0.0)).x, t, fa, ba), wave329(p + vec2(0.0, e9), shore329(uv + vec2(0.0, e9 * uB297.w)).x, t, fa, ba)) - y0;
    nW297 = normalize(nW297 - vec3(g9.x, 0.0, g9.y) / e9 * in329v);
    still329 = depth - y0 * in329v;
  }
`,
  foam: `  // SEA329 >>> a cold northern sea: green over the sand, dark blue where it is deep
  wc = mix(vec3(0.075, 0.225, 0.215), vec3(0.0085, 0.044, 0.078), smoothstep(0.15, 5.5, depth));
  if (in329v > 0.0) {
    float q9 = f329 - 0.5, fw9 = length(fwidth(p)), sh9 = 1.0 - s329.z, d9 = max(0.0, still329), nz9 = texture2D(tW329, p / 8.3).a - 0.5;
    // a wave breaks where the water is no deeper than its own height: a bore, white from its foot over its back, then the
    // lace it leaves, which thins till the next one comes
    float br = smoothstep(0.4, 0.85, ${F(V.h)} * b329 / max(0.14, d9)) * (1.0 - smoothstep(34.0, 52.0, s329.x)) * step(-10.0, s329.x) * sh9, qn = q9 + 0.05 * nz9;
    float bore = smoothstep(-0.075, -0.035, qn) * (1.0 - smoothstep(0.03, 0.2, qn)), trail = smoothstep(-0.02, 0.06, qn) * exp(-max(q9, 0.0) * 5.2);
    float c9 = br * max(0.97 * bore, 0.66 * trail);
    c9 = max(c9, 0.17 * br * (1.0 - smoothstep(0.2, 0.9, d9)) * (1.0 + 1.2 * nz9));
    // under its lip the front stands in its own shade
    wc *= 1.0 - 0.5 * bell329(qn + 0.085, 0.035) * br;
    // the run up the sand: a white thread along its edge, left behind as it drains
    float lead = 4.0 * edge297 * (1.0 - edge297) * sh9 * (1.0 - smoothstep(0.12, 0.3, depth)) * step(s329.x, 9.0), rise = smoothstep(0.42, 0.56, f329) * (1.0 - smoothstep(0.66, 0.98, f329));
    c9 = max(c9, lead * (0.22 + 0.62 * rise)); edge297 = mix(edge297, sqrt(edge297), lead * (0.3 + 0.7 * rise));
    // the rocks: each wave that comes in climbs them white and slides back in lace
    float a9 = fract(run329(p, t)) - 0.5, hit = a9 > 0.0 ? exp(-a9 * 4.2) : bell329(a9, 0.07), w9 = 0.6 + 2.7 * hit;
    float ring = (1.0 - smoothstep(w9 * 0.3, w9, min(s329.y, d9 * 1.3) + 1.5 * nz9)) * smoothstep(0.12, 0.5, s329.z) * smoothstep(-16.0, 2.0, s329.x);
    c9 = max(c9, ring * (0.32 + 0.64 * hit));
    // out on the open swell a few crests spill where a gust lies on them
    float cap9 = smoothstep(0.6, 0.86, texture2D(tW329, p / 120.0 + vec2(-t * 0.018, t * 0.006)).a) * smoothstep(0.07, 0.16, depth - still329) * smoothstep(46.0, 70.0, s329.x);
    c9 = max(c9, 0.34 * cap9);
${SEAFIN333.on ? BOIL333_USE.foam : ''}    float l9 = lace329(p, t, clamp(c9, 0.0, 1.0), fw9);
    foam297 = max(foam297 * 0.35, l9);
    // the froth's own relief: bubbles heaped and hollow, its foot in shade
    vec4 fd9 = texture2D(tW329, p / 1.35 + vec2(-t * 0.03, t * 0.021)); float nr9 = 1.0 - smoothstep(0.01, 0.06, fw9);
    white329 *= mix(1.0, mix(0.62, 1.0, smoothstep(-0.085, 0.015, qn)), br * step(qn, 0.1)) * mix(0.9, 0.7 + 0.36 * fd9.b, nr9);
    nW297 = normalize(nW297 - vec3(fd9.r - 0.5, 0.0, fd9.g - 0.5) * 1.5 * l9 * nr9);
${SEAFIN333.on ? BOIL333_USE.normal : ''}    // the crest lets the light through
    wc += vec3(0.006, 0.05, 0.044) * smoothstep(0.12, 0.5, depth - still329) * (1.0 - smoothstep(3.0, 7.0, depth));
  }
  { // the white water where this sea closes (SEAFIN334: a band past its line, not the whole far sea; its patches' mean share where a pixel spans them)
    float dE9 = min(min(${F(E9.e)} + p.x, ${SOUTH361.on ? `min(min(max(p.y - (${F(COAST361.edge.z)}), p.x - (${F(COAST361.edge.x)})), p.y - (${F(COAST361.edge.south)})), dot(p - vec2(${F(SEAM361.ax)}, ${F(SEAM361.az)}), vec2(${F(SEAM361.nx)}, ${F(SEAM361.nz)})) - ${F(SEAM361.off)})` : `p.y - (${F(E9.z0)})`}), ${F(E9.z1)} - p.y), rough9 = (1.0 - smoothstep(-4.0, 16.0, dE9))${SEAFIN334.on ? ' * ' + HORIZON334_GL.band('dE9') : ''};
    float w9 = ${NORTH349.on ? '(1.0 - smoothstep(-132.0, -86.0, p.x + 26.0 * (texture2D(tW329, p / 90.0).a - 0.5)))' : 'step(p.x, -90.0)'} * lace329(p * 0.6, t * 2.0, ${SEAFIN334.on ? HORIZON334_GL.share('capL', 'length(fwidth(p))') : '0.1 + 0.3 * smoothstep(0.45, 0.7, capL)'}, length(fwidth(p)));
${SOUTH361.on ? '    w9 = mix(w9, lace329(p * 0.6, t * 2.0, crest361(p, t, length(fwidth(p))), length(fwidth(p))), smoothstep(-136.0, -164.0, p.y)); // SOUTH361 south of the bay: the crests\n' : ''}    foam297 = max(foam297, rough9 * w9);
  } // <<< SEA329
`,
  white: 'white329',
  sky: `  float sg9 = 0.13 * far329 + 0.02; vec3 V9 = normalize(vViewPosition), R9 = (vec4(reflect(-V9, normal), 0.0) * viewMatrix).xyz;
  float fr = (0.02 + 0.98 * pow(1.0 - clamp(dot(V9, normal), 0.0, 1.0), 5.0 * exp(-2.69 * sg9))) / (1.0 + 22.7 * pow(sg9, 1.5)) * (1.0 - foam297);
  outgoingLight = mix(outgoingLight, mix(uSky297, uZ329.rgb, 1.0 - exp(-uZ329.w * max(0.0, R9.y + 0.1 * far329))), fr);
`,
  rough: 'roughnessFactor = mix(roughnessFactor, 0.34, far329); roughnessFactor = mix(roughnessFactor, 0.9, foam297);',
  fog: SEAFIN334.on ? HORIZON334_GL.fog() : '',
};
const AIR = { c: new THREE.Color(), hue: 0.72, lift: 1.22, hemi: 0.22 };
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
export function seaAir329(k, scene, hemi, sky) {
  if (!(k > 0.002) || !scene || !scene.fog) return;
  const f = scene.fog.color, h = SKY49_UNIFORMS.uS49Hor.value, c = AIR.c.setRGB(h.x, h.y, h.z), l = lum(c);
  if (l > 1e-4) { c.multiplyScalar(lum(f) * AIR.lift / l); f.lerp(c, AIR.hue * k); }
  if (scene.background && scene.background.isColor) scene.background.copy(f);
  if (sky && sky.material && sky.material.uniforms && sky.material.uniforms.uHorizon) sky.material.uniforms.uHorizon.value.copy(f);
  if (hemi) hemi.intensity *= 1 + AIR.hemi * k;
}
export function createSea329({ scene, assets, colliders, low, renderer, lens = null, outer = null, heightAt }) {
  if (!SEA329.on) return null;
  const B = SEA329.bounds, US = { tS329: { value: null }, uS329: { value: new THREE.Vector4(0, 1, 0, 0) }, tW329: { value: null }, uZ329: { value: new THREE.Vector4(0.05, 0.11, 0.3, 3) } };
  if (SEAFIN333.on) Object.assign(US, BOIL333_U);
  if (SEAFIN334.on) US.uFar334 = FAR334_U.uFar334;
  { const N = WATER329.N, t = new THREE.DataTexture(waterTile329(), N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = low ? 4 : 8; t.needsUpdate = true; t.name = 'Water329'; US.tW329.value = t; }
  const pieces = [];
  let geos = null;
  const grid = (n) => {
    const g = new THREE.BufferGeometry(), w = n + 1, P = new Float32Array(w * w * 3), N = new Float32Array(w * w * 3), I = new (w * w > 65535 ? Uint32Array : Uint16Array)(n * n * 6);
    for (let j = 0, k = 0; j < w; j++) for (let i = 0; i < w; i++, k++) { P[k * 3] = i * 64 / n; P[k * 3 + 2] = j * 64 / n; N[k * 3 + 1] = 1; }
    for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i; I[q++] = a; I[q++] = a + w; I[q++] = a + 1; I[q++] = a + 1; I[q++] = a + w; I[q++] = a + w + 1; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('aF297', new THREE.BufferAttribute(new Float32Array(w * w), 1));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(32, 0, 32), 46.5);
    return g;
  };
  let north = null;
  let south = null, farSea = null;
  function sheet(mesh, group, wmat, UW) {
    const G = seaStore329(), n = G.nx * G.nz, st = SEA329.step, toH = THREE.DataUtils.toHalfFloat, D = waterD329(), data = new Uint16Array(n * 4);
    const steep = new Float32Array(n);
    for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < G.nx - 1; i++) { const o = j * G.nx + i; if (Math.abs(G.H[o] - SEA) > 5) continue; steep[o] = Math.hypot(G.H[o + 1] - G.H[o - 1], G.H[o + G.nx] - G.H[o - G.nx]) / (2 * st); }
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) {
      const o = j * G.nx + i, x = B.x0 + i * st, z = B.z0 + j * st;
      let g = 0;
      if (D[o] < 9) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < G.nx && v < G.nz && steep[v * G.nx + u] > g) g = steep[v * G.nx + u]; }
      data[o * 4] = toH(clamp(G.shore[o], -60, 400)); data[o * 4 + 1] = toH(Math.min(40, D[o])); data[o * 4 + 2] = toH(clamp(tideRun329(x, z), 0, 45)); data[o * 4 + 3] = toH(sstep(0.3, 0.75, g));
    }
    if (US.tS329.value) US.tS329.value.dispose();
    const t = new THREE.DataTexture(data, G.nx, G.nz, THREE.RGBAFormat, THREE.HalfFloatType);
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.needsUpdate = true;
    US.tS329.value = t;
    if (!geos) geos = (low ? SHEET.low : SHEET.high).map(grid);
    pieces.length = 0;
    const wettest = SEA + SEA329.tide.amp + 0.7, C = G.N;
    for (let cj = 0; cj < G.cz; cj++) for (let ci = 0; ci < G.cx; ci++) {
      let lo = 1e9;
      for (let j = cj * C; j <= (cj + 1) * C; j++) for (let i = ci * C; i <= (ci + 1) * C; i++) { const h = G.H[j * G.nx + i]; if (h < lo) lo = h; }
      if (lo > wettest) continue;
      const m = new THREE.Mesh(geos[2], wmat);
      m.name = 'sea329-sheet'; m.renderOrder = 3; m.receiveShadow = true; m.position.set(B.x0 + ci * 64, SEA, B.z0 + cj * 64); m.matrixAutoUpdate = false; m.updateMatrix();
      group.add(m); pieces.push({ m, x: B.x0 + ci * 64, z: B.z0 + cj * 64, lv: 2 });
    }
    const R = 1300, y = SEA, xa = B.x0 - R, xb = B.x0, za = B.z0 - R, zb = B.z0, zc = B.z1, zd = B.z1 + R, xs = 44, xn = B.x1;
    if (SEAFIN334.on) {
      const O = HORIZON334.under, xo = xb + O, zo = zb + O, zp = zc - O;
      farSea = mesh([xa, y, za, xo, y, za, xo, y, zo, xo, y, zp, xo, y, zd, xa, y, zd, xn, y, za, xn, y, zb, xn, y, zo, xs, y, za, xs, y, zb, xn, y, zp, xn, y, zd],
        [0, 5, 1, 1, 5, 2, 2, 5, 3, 3, 5, 4, 1, 2, 6, 6, 2, 7, 7, 2, 8, 6, 7, 9, 9, 7, 10, 3, 4, 11, 11, 4, 12], HORIZON334.mark, 'sea329-far'); farSea.frustumCulled = false;
    } else mesh([xa, y, za, xb, y, za, xa, y, zd, xb, y, zd, xs, y, za, xb, y, zb, xs, y, zb, xb, y, zc, xn, y, zc, xn, y, zd], [0, 2, 1, 1, 2, 3, 1, 5, 4, 4, 5, 6, 7, 3, 8, 8, 3, 9], 0, 'sea329-far').frustumCulled = false;
    if (NORTH349.on) {
      const O = HORIZON334.under, w = NORTH349.x1, e = NORTH349.z1, k = SEAFIN334.on ? HORIZON334.mark : 0, M = northMaps349();
      const a = mesh([xn - O, y, 440, w, y, 440, xn - O, y, zc - O, xn, y, zc - O, xn, y, e, w, y, e], [0, 2, 1, 2, 3, 1, 1, 3, 5, 3, 4, 5], k, 'sea329-north');
      mesh([xn, y, e, w, y, e, w + R, y, e, xn, y, zd, w, y, zd, w + R, y, zd], [0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5], k, 'sea329-north-far').frustumCulled = false;
      if (M) {
        if (north) north.dispose();
        north = waterMaterial297({ tH297: { value: M.height }, uB297: { value: M.box }, uT297: UW.uT297, uSky297: UW.uSky297 }, { ...SURF_GL, u: { ...US, tS329: { value: M.shore } } });
        a.material = north;
      }
    }
    if (SOUTH361.on && SEAFIN334.on) {
      if (south) south.dispose();
      south = southSea361({ scene, heightAt, geo: geos[2], far: wmat, wet: wettest, make: (M) => waterMaterial297({ tH297: { value: M.height }, uB297: { value: M.box }, uT297: UW.uT297, uSky297: UW.uSky297 }, { ...SURF_GL, u: { ...US, tS329: { value: M.shore } } }) });
      for (const p of south.pieces) pieces.push(p);
    }
  }
  const host = {
    tag: 'sea329', on: () => SEA329.on, bounds: B, land: seaLand329, store: seaStore329, build: () => {},
    h: (x, z) => (x < SEA329.x0 ? seaH329(x, z) : heightAt(x, z)),
    water: (x, z) => { const d = SEA + SEA329.tide.amp + 0.35 - seaH329(x, z); return { depth: d > 0 ? d : 0, y: SEA, kind: d > 0 ? 1 : 0 }; },
    thorn: () => [], thornCap: 1, thornCols: 0, cols: 150,
    blend: 0, own: HEAD348.on ? (x, z) => inSea329(x, z) || on348(x, z) : inSea329, tuftK: SOUTH361.on ? (x, z) => (z < SOUTH361.z1 - 2 ? 1 : sstep(0, 3, SEA329.x0 - x)) : (x) => sstep(0, 3, SEA329.x0 - x),
    live: HEAD348.on ? (x, z, y) => x < -24 || (z > 96 && x < 62 && y > HEAD348.low + 0.5) || (WAY386.on && x > WAY386.x0 && x < WAY386.see.grass && z > 88 && z < 170) : (x) => x < -24, share: HEAD348.on ? tuft348 : null, turf: HEAD348.on ? turf348 : null,
    k: seaK329, near: HEAD348.on ? (x, z) => x < 26 || (z > 20 && x < 62) || (WAY386.on && z > WAY386.see.z && x < WAY386.see.x) || (SOUTH361.on && z < -24 && x < (z < -330 ? 240 : 72)) : (x) => x < 26,
    far: SEA329.far, farK: (x, z = 0) => Math.max(sstep(40, 82, -x), SOUTH361.on ? seaK329(0, z) * (1 - sstep(COAST361.air.x[0], COAST361.air.x[1], x)) : 0),
    sight: (x, z) => Math.max(HEAD348.on && z > 100 ? HEAD348.sight : 0, SOUTH361.on && z < -190 ? 420 : 0, x > -20 ? 92 : x > -46 ? 120 : x > -62 ? 240 : 460),
    pool: low ? [16, 26] : [22, 34], cap: { tree: 720, rock: 700, bush: 1500, reed: 16, log: 40 }, nearCap: { tree: 96, rock: 130, bush: 360, reed: 8, log: 16 },
    keep: (H, nx, nz) => { const K = 6, C = new Float32Array(K * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < K; i++) C[j * K + i] = H[j * nx + nx - K + i]; return () => { for (let j = 0; j < nz; j++) for (let i = 0; i < K; i++) H[j * nx + nx - K + i] = C[j * K + i]; }; },
    surf: { ...SURF_GL, u: US }, sheet, photos: outer && outer.photos, ground: outer && outer.ground,
  };
  const view = createOuter297({ scene, assets, colliders, low, renderer, lens, host });
  if (!view) return null;
  let apron = null;
  function layApron() {
    if (apron) { view.group.remove(apron); apron.geometry.dispose(); apron = null; }
    const x0 = SEA329.x0, n = 21, st = 2 / 3, z0 = SEA329.west.z0 + 1, m = Math.round((SEA329.gz - 1 - z0) / st), w = n + 1, c = w * (m + 1);
    const A = { position: [3], normal: [3], aSand: [3], aLand291: [4], aOut297: [4], aLk297: [4] };
    for (const k in A) A[k].push(new Float32Array(c * A[k][0]));
    for (let j = 0, k = 0; j <= m; j++) for (let i = 0; i <= n; i++, k++) {
      const x = x0 + i * st, z = z0 + j * st, e = 0.5, h = heightAt(i ? x : x + 0.02, z), gx = (heightAt(x + e + 0.02, z) - heightAt(Math.max(x0 + 0.02, x - e), z)) / (Math.max(x0 + 0.02, x - e) - x - e - 0.02), gz = (heightAt(x + 0.02, z - e) - heightAt(x + 0.02, z + e)) / (2 * e), l = 1 / Math.sqrt(gx * gx + 1 + gz * gz);
      const sd = spurD329(x, z), P = passK329(z);
      A.position[1].set([x, h + (i ? 0.03 : 0.004), z], k * 3); A.normal[1].set([gx * l, l, gz * l], k * 3); A.aSand[1].set([0, 1, 1], k * 3);
      A.aOut297[1].set([0.55, 0.5, 0.5 * P * sstep(1.5, 5, sd), 1 - sstep(0.7, 1.7, sd)], k * 4); A.aLk297[1].set([0, 0, 0.72, 1], k * 4);
    }
    const g = new THREE.BufferGeometry(), I = [];
    for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k][1], A[k][0]));
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    g.setIndex(I); g.computeBoundingSphere();
    apron = new THREE.Mesh(g, view.ground); apron.name = 'sea329-apron'; apron.receiveShadow = true; apron.matrixAutoUpdate = false; apron.updateMatrix(); view.group.add(apron);
  }
  const SP = [-34, -15, 0, 15, 34].map((o) => ({ o, f: -1 })), SHN = [0, 0, 0], at = new THREE.Vector3(), SPRAY = { speed: 1.1, up: 3.6, spread: 1.5, size: 2.4 }, LOW = { speed: 1.7, up: 1.5, spread: 1.8, size: 1.8 };
  let sprays = 0;
  function spray(focus) {
    if (!api.burst || (focus.x > -84 && !(SOUTH361.on && focus.z < -160 && focus.x < 70))) return;
    shoreAt329(focus.x, focus.z, SHN);
    const s = SHN[0] + (TIDE329.level - SEA) * tideRun329(focus.x, focus.z);
    if (Math.abs(s) > 60) return;
    for (const p of SP) {
      const x = focus.x - SHN[1] * s - SHN[2] * p.o, z = focus.z - SHN[2] * s + SHN[1] * p.o, q = surf329(x, z, TIDE329.clock), was = p.f;
      p.f = q[0];
      if (!(was >= 0 && was < 0.49 && q[0] >= 0.49 && q[0] - was < 0.2)) continue;
      for (let d = 4; d > -5; d -= 0.5) {
        const a = x + SHN[1] * d, b = z + SHN[2] * d, h = seaH329(a, b) - TIDE329.level;
        if (h < -0.25) continue;
        if (h < 1.6 && rockAt329(a, b)) { const k = low ? 0.6 : 1; api.burst('foam', at.set(a + SHN[1] * 0.5, TIDE329.level + 0.25, b + SHN[2] * 0.5), Math.round(13 * q[1] * k), SPRAY); api.burst('foam', at, Math.round(9 * q[1] * k), LOW); sprays++; }
        break;
      }
    }
  }
  const layTops = () => (HEAD348.on ? layTops348({ scene, ground: view.ground, node: (z, out) => view.shareAt(HEAD348.x0 - 1.4, z, out), heightAt, group: view.group }) : null);
  const layNorth = () => layNorth349({ ground: view.ground, node: (z, out) => view.shareAt(HEAD348.x0 - 1.4, z, out), heightAt, group: view.group });
  let tL = 1e9;
  const DESERT = /^(wide281-scrub|desert291-green|desert291-sand|desert292-scree)/, rest = [];
  let off = false;
  function desert(want) {
    if (want === off) return;
    off = want;
    if (off) { rest.length = 0; for (const o of scene.children) if (o.visible && DESERT.test(o.name)) { o.visible = false; rest.push(o); } }
    else { for (const o of rest) o.visible = true; rest.length = 0; }
  }
  function lod(cam) {
    for (const p of pieces) {
      const dx = Math.max(p.x - cam.x, 0, cam.x - p.x - 64), dz = Math.max(p.z - cam.z, 0, cam.z - p.z - 64), d = Math.hypot(dx, dz), R = SHEET.far, h = SHEET.hyst;
      let lv = d < R[0] ? 0 : d < R[1] ? 1 : 2;
      if (lv > p.lv && d < R[p.lv] + h) lv = p.lv;
      if (lv !== p.lv) { p.lv = lv; p.m.geometry = geos[lv]; }
    }
  }
  function frame(dt, focus, camera, sc, hemi = null, sky = null) {
    if (!focus) return 0;
    seaAir329(seaK329(focus.x, focus.z), sc, hemi, sky);
    if (!TIDE329.seen && focus.x < -60 && focus.z > -30 && focus.z < 104) { TIDE329.seen = true; tideSet329(SEA329.tide.first); }
    tideStep329(dt);
    desert(focus.x < (off ? -50 : -62) && !(SOUTH361.on && focus.z < (off ? -156 : -150)));
    const dy = TIDE329.level - SEA;
    US.uS329.value.x = dy; TIDE_U329.value.set(TIDE329.level, TIDE329.wet);
    if (sc && sc.fog) { const z = SKY49_UNIFORMS.uS49Zen.value, h = SKY49_UNIFORMS.uS49Hor.value, q = lum(sc.fog.color) / Math.max(1e-4, 0.2126 * h.x + 0.7152 * h.y + 0.0722 * h.z), g = Math.max(1, SKY49_UNIFORMS.uS49Shape.value.x); US.uZ329.value.set(z.x * q, z.y * q, z.z * q, g); FILM_U329.value.copy(sc.fog.color).lerp(AIR.c.setRGB(z.x * q, z.y * q, z.z * q), 0.06); FILM_U329.value.r *= 1.03; FILM_U329.value.b *= 0.92; }
    view.water297.position.y = dy;
    const k = view.frame(dt, focus, camera, sc);
    let top = 0;
    if (SOUTH361.on && camera && focus.z < -60 && focus.x > -84 && focus.x < (EDGE362.on && focus.z < -330 ? 760 : 300)) {
      const w = Math.max(AIR359.on ? lens359(air360(focus.x, focus.z)) : 300, 300 + (SEA329.far - 300) * host.farK(focus.x, focus.z));
      if (Math.abs(camera.far - w) > 0.5) { camera.far = w; camera.updateProjectionMatrix(); }
      top = sstep(36, 48, focus.x) * (1 - (focus.z < -330 ? sstep(160, 240, focus.x) * (EDGE362.on ? 1 - sstep(-360, -410, focus.z) : 1) : sstep(64, 72, focus.x)));
    }
    if (farSea) farSea.visible = !(SOUTH361.on && south && focus.x > 76);
    if (south) south.frame(dy, focus, view.group.visible && farSea.visible, !!(outer && outer.group && outer.group.visible));
    if (SEAFIN334.on && camera) { const s = FAR334_U.uSky334.value; FAR334_U.uFar334.value = camera.far; s.x = Math.max(host.farK(focus.x, focus.z), top); s.y = TIDE329.level; }
    TIDE329.clock = view.uniforms.uT297.value;
    if (dt > 0) spray(focus);
    if (camera && (view.group.visible || (south && south.group.visible))) { tL += dt > 0 ? dt : 0.016; if (tL > 0.15) { tL = 0; lod(camera.position); } }
    return k;
  }
  function readout(camera) {
    const n = [0, 0, 0]; for (const p of pieces) n[p.lv]++;
    const r = view.readout(camera);
    return { tide: +TIDE329.level.toFixed(3), word: tideWord329(), bar: barDry329(), wet: +TIDE329.wet.toFixed(3), sheet: n, buildMs: r.buildMs, level: r.level, tris: r.tris, draws: r.draws, inst: r.inst, idraws: r.idraws, stacks: r.stacks, solid: r.solid, ferns: r.ferns, thick: r.thick, worstMs: r.worstMs, kit: r.kit };
  }
  const api = { burst: null, get sprays() { return sprays; }, get south() { return south; }, view, frame, readout, rebuild: (h) => { view.rebuild(h); layApron(); layTops(); layNorth(); }, tall313: view.tall313, group: view.group, host, pieces, US };
  return api;
}
