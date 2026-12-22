import * as THREE from 'three';
import { LAND306 } from './land306.js';
import { WIDE281, duneH281, panK281, desertK281, rimDes281, RIM287 } from './wide281.js';
import { AIR359, LIVE359, fog359 } from './air359.js';
import { WX_UNIFORMS } from './weather.js';
import { DESERT283, dayK283 } from './desert283-data.js';
import { SKY49_UNIFORMS } from './sky.js';
import { DESERT285 } from './desert285-data.js';
import { sandPatch285 } from './desert285-glsl.js';
import { RIPPLE358, U358, ripples358, grain358GLSL } from './ripple358.js';
import { UP358, pan358GLSL } from './pan358.js';
import { JOIN385 } from './valley-data.js';
import { WAY386, wayGL386 } from './way386.js';
import { CUT350 } from './cut350.js';
import { DESERT287 } from './desert287-data.js';
import { sandGrain287, sandFace287, sandShade287, sandNight365 } from './desert287-glsl.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
export const SAND281 = {
  chunk: 38,
  sand: 0xc4996a, warm: 0xbb8152, pale: 0xd6b88e, trough: 0xa97a54, pan: 0xc2b29a, crack: 0x6e5842, grass: 0x6c6a3c, soil: 0x7c6044,
  ripple: [[0.17, 1.0], [0.95, 0.55]], fade: [0.07, 0.2], grain: 0.06, edge: [58, 104],
  rough: 0.93,
  scrub: { n: 230, far: 60, seed: 28101, scale: [0.9, 1.7] },
  logs: [[96, 22, 0.6, 1.25], [104, -12, 2.2, 1.1], [92, 70, 0.3, 1.0]],
  outcrops: [[118, 48, 5, 4.5, [1.6, 2.8]], [158, -30, 7, 6, [1.8, 3.4]], [205, 22, 4, 4, [1.4, 2.4]], [248, -8, 6, 5.5, [2.0, 3.6]],
    [300, 70, 5, 5, [1.8, 3.0]], [290, -60, 4, 4, [1.6, 2.6]], [140, 84, 3, 3, [1.2, 2.0]], [178, -88, 4, 4.5, [1.6, 2.8]]],
};
const D283 = DESERT283.on, D285 = DESERT285.on, D287 = DESERT287.on;
export const U287 = { uWarm287: { value: 0 }, uDay287: { value: 1 } };
const lin = (hex) => new THREE.Color(hex);
const v3 = (c) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
export function sandMaterial281(low) {
  const S = SAND281;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: S.rough, metalness: 0 });
  m.name = 'Sand281';
  const U = { uLow281: { value: low ? 1 : 0 } };
  m.userData.u281 = U;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    if (D287) Object.assign(sh.uniforms, U287);
    if (D285 && RIPPLE358.on) { ripples358(low); Object.assign(sh.uniforms, U358, UP358); }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aSand;\nvarying vec3 vSand281;\nvarying vec3 vWp281;\nvarying vec3 vNw281;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSand281 = aSand;\nvWp281 = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNw281 = normalize(mat3(modelMatrix) * objectNormal);');
    const [wx, wz] = WIDE281.wind;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uLow281;
${D287 ? 'uniform float uWarm287, uDay287;' : ''}${D285 && RIPPLE358.on ? ' uniform sampler2D uRip358, uPan358;' : ''}
varying vec3 vSand281;
varying vec3 vWp281;
varying vec3 vNw281;
float h281(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n281(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h281(i), h281(i + vec2(1.0, 0.0)), u.x), mix(h281(i + vec2(0.0, 1.0)), h281(i + vec2(1.0, 1.0)), u.x), u.y); }
// one ripple set: s along the wind / lambda (warped), an asymmetric wave (gentle stoss, short lee); out: height, d/ds
vec2 rip281(float s) { float f = fract(s); float a = 0.72;
  return f < a ? vec2(0.5 - 0.5 * cos(3.14159 * f / a), 0.5 * 3.14159 / a * sin(3.14159 * f / a))
               : vec2(0.5 + 0.5 * cos(3.14159 * (f - a) / (1.0 - a)), -0.5 * 3.14159 / (1.0 - a) * sin(3.14159 * (f - a) / (1.0 - a))); }
// the cracked crust's cells: distance to the nearest cell border (m / cell)
float crack281(vec2 p) { vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = vec2(h281(i + g), h281(i + g + 17.3));
    float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
  return d2 - d1; }
vec3 nW281 = vec3(0.0, 1.0, 0.0);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 p = vWp281.xz;
  // over the forest ground (its last 12 m before x ${WIDE281.seam}): drifts of sand, thinning toward the trees
  if (p.x < ${WIDE281.seam.toFixed(1)} && p.x > 0.0 && p.y > -32.0 && p.y < 108.0) { // (p.x > 0: SEA329's ground lies on the forest's other side)
    float cov = smoothstep(${(WIDE281.seam - 11.5).toFixed(1)}, ${(WIDE281.seam - 0.5).toFixed(1)}, p.x);
    float pt = n281(p * 0.3 + 4.0) * 0.55 + n281(p * 1.1) * 0.3 + n281(p * 4.0) * 0.15;
    if (pt > cov * 1.15 - 0.08) discard;
  }
${WAY386.on ? wayGL386(WIDE281.seam, JOIN385.drift) : JOIN385.on ? `  // JOIN385 past the forest ground's north end (z 108) the drifts' edge runs on back to the tops' west end, over far340.js's ground
  // (nor its first cell along the tops, which comes down to the sand from their own height: far340.js's lip lies there)
  if (p.x > 53.0 && p.x < 55.3 && p.y >= 108.0 && p.y < 154.0) discard;
  if (p.x > 53.0 && p.x < ${WIDE281.seam.toFixed(1)} && p.y >= 108.0 && p.y < 122.0) {
    float cv5 = smoothstep(${(WIDE281.seam - 11.5).toFixed(1)}, ${(WIDE281.seam - 0.5).toFixed(1)}, p.x + (p.y - 108.0) * ${JOIN385.drift.toFixed(2)});
    if (n281(p * 0.3 + 4.0) * 0.55 + n281(p * 1.1) * 0.3 + n281(p * 4.0) * 0.15 > cv5 * 1.15 - 0.08) discard;
  }
` : ''}  // SEA329 the same on the forest's other side: the shore's turf and blown sand over its last metres
  if (p.x < 0.0 && p.x > -70.0) {
    float cov = 1.0 - smoothstep(-69.5, -55.5, p.x);
    float pt = n281(p * 0.3 + 4.0) * 0.55 + n281(p * 1.1) * 0.3 + n281(p * 4.0) * 0.15;
    if (pt > cov * 1.15 - 0.08) discard;
  }
  vec2 wd = vec2(${wx.toFixed(4)}, ${wz.toFixed(4)}), cw = vec2(-wd.y, wd.x);
  float u = dot(p, wd), v = dot(p, cw);
  // the geometric slope (world), for the slip faces and the crests
  vec3 gN = normalize(vNw281); // (the smooth vertex normal: the facets' own read as creases)
  float slope = 1.0 - gN.y;
  float lee = smoothstep(0.08, 0.22, slope) * smoothstep(0.0, 0.25, dot(gN.xz, wd));
  // big slow colour drift, the dune tone, the grain
  float big = n281(p * 0.011 + 3.1) * 0.65 + n281(p * 0.037) * 0.35;
  vec3 col = mix(${v3(lin(S.sand))}, ${v3(lin(S.warm))}, smoothstep(0.35, 0.8, big));
  col = mix(col, ${v3(lin(S.pale))}, 0.45 * smoothstep(0.55, 0.85, n281(p * 0.019 + 7.7)));
  float hRel = clamp((vWp281.y - ${(WIDE281.liftMax * 0.5).toFixed(2)}) * 0.22, -1.0, 1.0);
  col = mix(col, ${v3(lin(S.trough))}, 0.28 * smoothstep(0.1, 1.0, -hRel));
  col = mix(col, ${v3(lin(S.pale))}, 0.22 * smoothstep(0.2, 1.0, hRel));
  col *= 1.0 - 0.06 * lee;
  // wind streaks: long along the wind, narrow across it (they carry the far view where the ripples are faded out)
  // (on the flats only: up the rim walls they stood on end as fingers)
  float stK = (1.0 - vSand281.z) * (1.0 - smoothstep(0.12, 0.3, slope));
  col *= 1.0 + stK * (0.13 * n281(vec2(u * 0.014, v * 0.11) + 4.2) * (0.6 + 0.4 * n281(vec2(u * 0.05, v * 0.4))) - 0.07);
  float px = length(fwidth(p));
  ${D285 && RIPPLE358.on ? grain358GLSL(S.grain) : D287 ? sandGrain287(S.grain) : `if (uLow281 < 0.5) col *= 1.0 + ${S.grain.toFixed(3)} * (n281(p * 23.0) - 0.5) * 2.0 * (1.0 - smoothstep(0.02, 0.08, px));`}
  // the hardpan: a pale crust in cells, dark cracks between (faded by their pixel size)
  float pan = vSand281.x;
  ${D285 && RIPPLE358.on ? pan358GLSL(v3(lin(S.pan)), v3(lin(S.crack))) : `if (pan > 0.01) {
    // two crack scales (big plates ~1.6 m, their split plates ~0.6 m, the fine ones broken off in patches), the
    // plates' edges curled up a little lighter, wind-blown sand lying over the crust in drifts
    vec2 q = p + 0.35 * vec2(n281(p * 0.7), n281(p * 0.7 + 5.0));
    float c1 = crack281(q * 0.62), c2 = crack281(q * 1.7 + 3.0);
    float w1 = max(px * 0.62 * 1.1, 0.045), w2 = max(px * 1.7 * 1.1, 0.06);
    float far1 = 1.0 - smoothstep(0.5, 1.2, px * 0.62), far2 = 1.0 - smoothstep(0.4, 1.0, px * 1.7);
    float cr = (1.0 - smoothstep(w1 * 0.4, w1 * 1.4, c1)) * far1;
    cr = max(cr, (1.0 - smoothstep(w2 * 0.4, w2 * 1.3, c2)) * far2 * 0.7 * smoothstep(0.35, 0.65, n281(p * 0.25)));
    float lip = (1.0 - smoothstep(w1 * 1.4, w1 * 4.0, c1)) * far1 - cr;
    vec3 pc = ${v3(lin(S.pan))} * (0.86 + 0.16 * n281(p * 0.6) + 0.08 * n281(p * 0.05));
    pc *= 1.0 + 0.06 * max(lip, 0.0);
    pc = mix(pc, ${v3(lin(S.crack))}, cr * 0.55);
    float drift = smoothstep(0.55, 0.8, n281(p * 0.09 + 1.3) * 0.7 + n281(p * 0.4) * 0.3);
    pc = mix(pc, col, drift * 0.85);
    col = mix(col, pc, pan);
  }`}
  // toward the forest: the dry grass and soil in patches (aSand.y 0 at the bank .. 1 out on the sand)
  float ed = vSand281.y;
  if (ed < 0.999) {
    float patchy = n281(p * 0.21) * 0.6 + n281(p * 0.9) * 0.4;
    float g = (1.0 - ed) * smoothstep(0.25 + 0.5 * ed, 0.6 + 0.35 * ed, patchy)
      * smoothstep(${(WIDE281.seam - 1).toFixed(1)}, ${(WIDE281.seam + 4).toFixed(1)}, p.x)${WAY386.on ? ' * (1.0 - smoothstep(90.0, 104.0, p.y))' : ''}; // (the drifts over the forest ground: sand) (WAY386 nor up on the north ridge and the way: green stains on bare sand)
    col = mix(col, mix(${v3(lin(S.soil))}, ${v3(lin(S.grass))}, smoothstep(0.4, 0.8, patchy)), g);
  }
  /*285A*/
  diffuseColor.rgb *= col;
  /*285B<*/
  // the ripples' slope (world x / z), for the normal below: off the pan, weaker on the slip faces and the steep rims
  vec2 g2 = vec2(0.0);
  float rk = (1.0 - pan) * (1.0 - 0.75 * lee) * (1.0 - smoothstep(${D283 ? '0.12, 0.28' : '0.2, 0.4'}, slope)) * smoothstep(0.2, 0.8, ed) * (1.0 - vSand281.z); // (none up the rim walls)
  ${D283 ? '// DESERT283 the north wall foot: the ripples (world x / z) ran up the steep face as vertical fingers; faded by the slope from 0.12, and by the rim share near its foot too (aSand.z is 1 already 1 m up)\n  rk *= 1.0 - smoothstep(0.02, 0.35, vSand281.z * 4.0) * smoothstep(0.05, 0.15, slope); rk *= 1.0 - smoothstep(0.08, 0.2, abs(dot(gN.xz, cw))); /* (cross-wind faces: the crests ran straight down them) */' : ''}
  // (the two sets written out: a gradient (fwidth) inside a loop with a uniform-dependent skip is undefined)
  // the long set: ~1 m, wandering crests, in broad patches
  float sL = (u + 1.6 * sin(v * 0.21 + n281(p * 0.08) * 4.0) + 0.6 * sin(v * 0.53 + u * 0.07)) / ${S.ripple[1][0].toFixed(3)};
  // (faded by the footprint too: at grazing views fwidth along the wind alone left a moire of fingers)
  float fL = 1.0 - smoothstep(${S.fade[0].toFixed(3)}, ${S.fade[1].toFixed(3)}, max(fwidth(sL), 0.8 * px / ${S.ripple[1][0].toFixed(3)}));
  float onL = smoothstep(0.3, 0.65, n281(p * 0.06 + 9.0)) * (0.55 + 0.45 * n281(p * 0.45 + 2.0));
  vec2 rL = rip281(sL);
  g2 += wd * rL.y * ${S.ripple[1][1].toFixed(3)} * 0.11 * fL * onL * rk;
  diffuseColor.rgb *= 1.0 + (rL.x - 0.5) * 0.035 * fL * onL * rk;
  // the fine set: ~17 cm, near only (none at low quality)
  float sF = (u + 0.35 * sin(v * 0.9 + n281(p * 0.5) * 4.0)) / ${S.ripple[0][0].toFixed(3)};
  float fF = (1.0 - smoothstep(${S.fade[0].toFixed(3)}, ${S.fade[1].toFixed(3)}, max(fwidth(sF), 0.8 * px / ${S.ripple[0][0].toFixed(3)}))) * (1.0 - uLow281);
  float onF = smoothstep(0.2, 0.55, n281(p * 0.35));
  vec2 rF = rip281(sF);
  g2 += wd * rF.y * ${S.ripple[0][1].toFixed(3)} * 0.11 * fF * onF * rk;
  diffuseColor.rgb *= 1.0 + (rF.x - 0.5) * 0.04 * fF * onF * rk;
  nW281 = normalize(gN - vec3(g2.x, 0.0, g2.y));
  /*>285B*/
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  // the ripples' world normal into view space (the geometric one kept where they are off)
  vec3 nV = normalize((viewMatrix * vec4(nW281, 0.0)).xyz);
  normal = normalize(mix(normal, nV, 0.85));
${CUT350.on ? `  // CUT350 a shading normal turned away from the eye takes the sun's sheen at full strength from behind the face: pale
  // blots with hard edges on a rock wall seen along itself. Turned back to the eye's side
  { vec3 e350 = normalize(vViewPosition); normal = normalize(normal + e350 * max(0.0, 0.06 - dot(normal, e350))); }` : ''}
}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.82, vSand281.x);`);
    if (D287) sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', sandShade287() + '\n#include <aomap_fragment>');
    if (D287 && DESERT287.shade.grey > 0) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', sandNight365() + '\n#include <lights_physical_fragment>');
    if (D285) sh.fragmentShader = sandPatch285(sh.fragmentShader, '(1.0 - pan) * (1.0 - 0.75 * lee) * (1.0 - smoothstep(0.12, 0.28, slope)) * smoothstep(0.2, 0.8, ed) * (1.0 - vSand281.z) * (1.0 - smoothstep(0.02, 0.35, vSand281.z * 4.0) * smoothstep(0.05, 0.15, slope)) * (1.0 - smoothstep(' + (RIPPLE358.on ? '0.24, 0.46' : '0.08, 0.2') + ', abs(dot(gN.xz, cw))))', v3(lin(S.pale)));
    if (D287) sh.fragmentShader = sh.fragmentShader.replace('/*285A*/', sandFace287() + '\n  /*285A*/');
  };
  m.customProgramCacheKey = () => 'sand281-1' + (CUT350.on ? '-350' : '') + (D283 ? '-283' : '') + (D285 ? '-285' : '') + (D287 ? '-287' : '') + (D285 && RIPPLE358.on ? '-358' : '') + (D287 && DESERT287.shade.grey > 0 ? '-365' : '') + (WAY386.on ? '-386' : '');
  return m;
}
export function buildSandGround281({ scene, heightAt, low }) {
  const W = WIDE281, S = SAND281, st = W.step;
  const PAD = D287 ? Math.round(RIM287.pad / st) * st : 0, Z0 = W.z0 - PAD;
  const X0 = 54, nx = Math.round((W.x1 + PAD - X0) / st), nz = Math.round((W.z1 + PAD - Z0) / st);
  const inForest = (x, z) => x < W.seam - 1e-6 && z > -32 + 1e-6 && z < 108 - 1e-6;
  const mat = sandMaterial281(low);
  const group = new THREE.Group(); group.name = 'wide281-sand';
  let tris = 0, tiles = 0;
  const e = 0.5;
  for (let cj = 0; cj < nz; cj += S.chunk) {
    for (let ci = 0; ci < nx; ci += S.chunk) {
      const i1 = Math.min(nx, ci + S.chunk), j1 = Math.min(nz, cj + S.chunk), cx = i1 - ci + 1, cz = j1 - cj + 1;
      const pos = new Float32Array(cx * cz * 3), nrm = new Float32Array(cx * cz * 3), sand = new Float32Array(cx * cz * 3);
      for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) {
        const x = X0 + (ci + i) * st, z = Z0 + (cj + j) * st, k = j * cx + i;
        const h = heightAt(x, z);
        const lift = x < W.seam + 3 && z > -32 && z < 108 ? 0.05 * (1 - sstep(W.seam + 0.6, W.seam + 2.6, x)) : 0;
        const AP = PAD && RIM287.apron ? RIM287 : null, gi = ci + i, gj = cj + j;
        const rx = AP ? (gi === nx ? 2 : gi === nx - 1 ? 1 : 0) : 0, rz = AP ? (gj === 0 || gj === nz ? 2 : gj === 1 || gj === nz - 1 ? 1 : 0) : 0;
        const kz = rz ? sstep(RIM287.apronX[0], RIM287.apronX[1], x) : 0, out287 = (r) => (r === 2 ? RIM287.apron : r === 1 ? RIM287.apronRise : 0);
        const h0 = Number.isFinite(h) ? h : 0, up = Math.max(rx ? 1 : 0, kz) * Math.max(0, RIM287.apronH - h0);
        pos[k * 3] = x + out287(rx); pos[k * 3 + 1] = h0 + lift + up; pos[k * 3 + 2] = z + (gj <= 1 ? -1 : 1) * kz * out287(rz);
        const gx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
        const L = Math.hypot(gx, 1, gz) || 1;
        nrm[k * 3] = -gx / L; nrm[k * 3 + 1] = 1 / L; nrm[k * 3 + 2] = -gz / L;
        if (up > 0) { const u = Math.max(rx ? 1 : 0, kz); nrm[k * 3] *= 1 - u; nrm[k * 3 + 2] *= 1 - u; nrm[k * 3 + 1] += (1 - nrm[k * 3 + 1]) * u; }
        sand[k * 3] = panK281(x, z); sand[k * 3 + 1] = sstep(S.edge[0], S.edge[1], x); sand[k * 3 + 2] = sstep(0.0, 1.0, rimDes281(x, z));
      }
      const idx = [];
      for (let j = 0; j < cz - 1; j++) for (let i = 0; i < cx - 1; i++) {
        const xm = X0 + (ci + i + 0.5) * st, zm = Z0 + (cj + j + 0.5) * st;
        if (PAD && (zm < W.z0 || zm > W.z1) && xm < W.back[1]) continue;
        if (inForest(xm, zm) && xm < W.seam - 12) continue;
        const a = j * cx + i, b = a + 1, c = a + cx, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
      if (!idx.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      g.setAttribute('aSand', new THREE.BufferAttribute(sand, 3));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, mat);
      mesh.receiveShadow = true; mesh.castShadow = false;
      mesh.name = 'wide281-tile';
      mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      group.add(mesh);
      tris += idx.length / 3; tiles++;
    }
  }
  scene.add(group);
  return { group, tiles, tris, mat };
}
function partsOf(root) {
  const out = [];
  if (!root) return out;
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((m) => { if (m.isMesh) out.push({ mesh: m, rel: inv.clone().multiply(m.matrixWorld) }); });
  return out;
}
export function dressDesert281({ scene, assets, heightAt, colliders, place, rock }) {
  const S = SAND281, W = WIDE281, out = { scrub: 0, logs: 0, rocks: 0, draws: 0, roots: [] };
  const r = rng(S.scrub.seed);
  const under = assets.props && (assets.props.getObjectByName('UndergrowthFar') || assets.props.getObjectByName('Undergrowth'));
  if (under) {
    const mats = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < 6000 && mats.length < S.scrub.n + S.scrub.far; i++) {
      const far = mats.length >= S.scrub.n;
      const x = far ? 100 + r() * (W.walk.x1 - 110) : W.x0 + r() * 60, z = W.walk.z0 + 4 + r() * (W.walk.z1 - W.walk.z0 - 8);
      if (!far && r() > 1 - sstep(60, 116, x)) continue;
      if (!far && x < W.back[1] && !(Math.abs(z - (W.pass.z[0] + W.pass.z[1]) / 2) < (W.pass.z[1] - W.pass.z[0]) / 2)) continue;
      if (x < 70 && z > -32 && z < 108 && x < W.back[0]) continue;
      if (panK281(x, z) > 0.05) continue;
      const g = heightAt(x, z);
      if (!Number.isFinite(g)) continue;
      const sc = (S.scrub.scale[0] + r() * (S.scrub.scale[1] - S.scrub.scale[0])) * (far ? 0.75 : 1);
      m4.compose(p.set(x, g - 0.05, z), q.setFromEuler(e.set(0, r() * Math.PI * 2, 0)), s.set(sc, sc * (0.7 + r() * 0.3), sc));
      mats.push(m4.clone());
    }
    if (LAND306.on) { const K = LAND306.heart, h = new THREE.Matrix4().compose(p.set(0, 0, 0), q.setFromEuler(e.set(0, K.turn, 0)), s.set(K.scale, K.up, K.scale)); for (let i = mats.length - 1; i >= 0; i--) mats.push(mats[i].clone().multiply(h)); }
    for (const part of partsOf(under)) {
      const mesh = new THREE.InstancedMesh(part.mesh.geometry, part.mesh.material, mats.length);
      mats.forEach((im, i) => mesh.setMatrixAt(i, im.clone().multiply(part.rel)));
      mesh.castShadow = false; mesh.receiveShadow = false;
      mesh.computeBoundingSphere();
      mesh.name = 'wide281-scrub';
      scene.add(mesh);
      out.draws++;
    }
    out.scrub = mats.length;
  }
  if (assets.props && assets.props.getObjectByName('FallenLog') && place) {
    for (const [x, z, rot, sc] of S.logs) {
      try {
        const o = place('props', 'FallenLog', x, z, rot, sc, 0);
        const root = o && o.parent && o.parent.isLOD ? o.parent : o;
        if (root) { root.position.y -= 0.25 * sc; out.roots.push(root); }
        const c = Math.cos(rot), sn = Math.sin(rot);
        for (const t of [-1.4, 0, 1.4]) colliders.push({ x: x + c * t * sc, z: z - sn * t * sc, r: 0.42 * sc, low: true });
        out.logs++;
      } catch (err) {   }
    }
  }
  if (rock) {
    const rr = rng(28111);
    for (const [cx, cz, n, spread, sr] of S.outcrops) {
      for (let k = 0; k < n; k++) {
        const a = rr() * Math.PI * 2, d = (k === 0 ? 0 : 0.4 + rr() * 0.8) * spread;
        const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, sc = sr[0] + rr() * (sr[1] - sr[0]) * (k === 0 ? 1 : 0.7);
        try {
          const root = rock(x, z, rr() * Math.PI * 2, sc);
          if (root) { root.position.y -= 0.22 * sc; out.roots.push(root); }
          out.rocks++;
        } catch (err) {   }
      }
    }
  }
  return out;
}
const F281 = { k: 0, haze: new THREE.Color(0xd9c7a8), mix: new THREE.Color(), dayC: new THREE.Color(), day: 1, veil: false };
export function desertFrame281(focus, scene, dt, hemi, sun, sky) {
  if (!WIDE281.on || !focus || !scene || !scene.fog) return 0;
  const want = desertK281(focus.x, focus.z);
  F281.k += (want - F281.k) * Math.min(1, (dt > 0 ? dt : 0.016) * 1.5);
  const k = LIVE359.k = F281.k;
  if (D283) U287.uDay287.value = dayK283(SKY49_UNIFORMS.uS49Zen.value.z);
  if (k < 0.002) return 0;
  const f = scene.fog;
  if (D283) {
    const C = DESERT283.haze, C5 = D285 ? DESERT285.haze : C, day = dayK283(SKY49_UNIFORMS.uS49Zen.value.z);
    F281.day = day;
    F281.mix.set(C.night).lerp(F281.dayC.set(C5.day), day);
    const N9 = AIR359.on ? AIR359.fog.near : DESERT283.fog.near, F9 = AIR359.on ? fog359(day, WX_UNIFORMS.uWxOver.value.w) : DESERT283.fog.far;
    f.near = f.near + (N9 - f.near) * k;
    f.far = f.far + (F9 * (F281.veil ? DESERT283.fog.veilFar : 1) - f.far) * k;
    f.color.lerp(F281.mix, (C.nightK + (C5.dayK - C.nightK) * day) * k);
  } else {
    f.near = f.near + (46 - f.near) * k;
    f.far = f.far + (230 - f.far) * k;
    f.color.lerp(F281.haze, 0.55 * k);
  }
  if (scene.background && scene.background.isColor) scene.background.copy(f.color);
  const hz = sky && sky.material && sky.material.uniforms && sky.material.uniforms.uHorizon;
  if (hz) hz.value.copy(f.color);
  if (hemi) hemi.intensity *= 1 + 0.35 * k;
  U287.uWarm287.value = k; U287.uDay287.value = F281.day;
  if (sun) sun.color.lerp(D283 ? F281.mix : F281.haze, 0.08 * k);
  return k;
}
export const desertFog281 = F281;
