import * as THREE from 'three';
import { OUT297, outerLand297, outerStore297, outerBuild297, outerH297, outerWater297, outerThorn297, outerK297, readout297, bodyTop297, aimSlot297, RIDGES302, THORN375, thornDry375, FAR377, farFrom377 } from './land297-run.js';
import { WX_UNIFORMS } from './weather.js';
import { RAIN322 } from './desert285-glsl.js';
import { rootSink320 } from './root320.js';
import { TREE295 } from './tree295-data.js';
import { treeRec327 } from './tree327.js';
import { SEA, MAT } from './outer297.js';
import { SAND344, dryLog344 } from './sand344.js';
import { WAKE303_U, WAKE303_GLSL } from './wake303.js';
import { sandMaterial291 } from './desert291-view.js';
import { rockPhoto300 } from './desert292-view.js';
import { MEADOW313, patch313, skip313, thicket313 } from './meadow313.js';
import { LAND306, kind306 } from './land306.js';
import { landK291, panK291, rimDes291 } from './desert291.js';
import { panK281, RIM287 } from './wide281.js';
import { DES283_U } from './desert283-view.js';
import { LOOK297, WT297L, relief297, turned297, turnIndex297, photos297, groundPatch297, footTone297, stoneMaterial297, tufts297, heap297, bluff297, pins297, blunt297 } from './look297-view.js';
import { chips347 } from './stack347.js';
import { DRY351, turf351, stone351 } from './dry351.js';
import { stones351 } from './dry351-view.js';
import { RIM352, rims352, round352 } from './rim352.js';
import { EDGE362, apron361 } from './coast361.js';
import { AIR359 } from './air359.js';
import { FACE356, makeFaces356 } from './face356.js';
import { PHONE362 } from './phone362.js';
import { RIDGE373 } from './ridge373.js';
import { card340 } from './area229.js';
import { crownThin253, barkThin253 } from './perf253-view.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = Number.isFinite;
export const TILE297 = {
  lv: [1, 2, 4, 12],
  far: [96, 224, 448], hyst: 0.08,
  pool: [30, 84],
  skirt: [1.5, 2.5, 4, 8],
  ms: 1.5,
  seamBlend: 46,
  reach: { stack: [110, 1e9], tree: [52, 1e9], rock: [44, 380], bush: [34, 150], reed: [30, 140], log: [50, 240] },
  rebin: { every: 0.35, moved: 6 },
  cols: { n: 192, r: 80, moved: 36 },
  thornCap: 420, thornCols: 200,
};
const P9 = PHONE362.on ? PHONE362.land : null;
if (P9) Object.assign(TILE297, { far: P9.far, pool: P9.pool, reach: P9.reach });
export function groundMaterial297(low, photos) {
  const m = sandMaterial291(low);
  const ob = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.name = 'Ground297';
  m.onBeforeCompile = (sh, r) => {
    ob(sh, r);
    if (photos) { groundPatch297(sh, photos); return; }
    const vs0 = sh.vertexShader, fs0 = sh.fragmentShader;
    if (!vs0.includes('attribute vec4 aLand291;') || !vs0.includes('vLand291 = aLand291;') || !fs0.includes('/*285A*/') || !fs0.includes('varying vec4 vLand291;')) { console.warn('[outer297] the sand shader has changed: the land is drawn as sand'); return; }
    sh.vertexShader = vs0
      .replace('attribute vec4 aLand291;', 'attribute vec4 aLand291;\nattribute vec4 aOut297;\nvarying vec4 vOut297;')
      .replace('vLand291 = aLand291;', 'vLand291 = aLand291;\nvOut297 = aOut297;');
    sh.fragmentShader = fs0
      .replace('varying vec4 vLand291;', 'varying vec4 vLand291;\nvarying vec4 vOut297;')
      .replace('/*285A*/', `
  // OUTER297 the generated land's own ground: beach sand, grass, leaf litter, trodden trails; the sea's wet line
  {
    float grs = vOut297.x, lit = vOut297.y, bch = vOut297.z, trl = vOut297.w;
    float dSea = vWp281.y - (${SEA.toFixed(2)});
    // rock out by the sea: greyer than the desert's sandstone, dark and wet at the waterline
    if (vLand291.x > 0.01) {
      float gy = dot(col, vec3(0.3, 0.55, 0.15));
      col = mix(col, vec3(gy * 1.02, gy, gy * 0.94), 0.5 * vLand291.x * smoothstep(${(OUT297.x0 + 10).toFixed(1)}, ${(OUT297.x0 + 120).toFixed(1)}, p.x));
    }
    if (bch > 0.01) {
      vec3 bc = vec3(0.66, 0.56, 0.4) * (0.88 + 0.14 * n281(p * 0.6) + 0.08 * n281(p * 3.3) * (1.0 - smoothstep(0.03, 0.14, px)));
      bc = mix(bc, vec3(0.5, 0.45, 0.36), 0.35 * smoothstep(0.55, 0.8, n281(p * 0.11 + 5.0)));
      col = mix(col, bc, bch * 0.88);
    }
    if (lit > 0.01) {
      float lp = n281(p * 0.7) * 0.55 + n281(p * 2.9) * 0.45;
      vec3 lc = mix(vec3(0.1, 0.065, 0.035), vec3(0.24, 0.16, 0.08), lp);
      lc = mix(lc, vec3(0.12, 0.15, 0.06), 0.4 * smoothstep(0.5, 0.8, n281(p * 0.23 + 2.0)));
      col = mix(col, lc, smoothstep(0.18, 0.62, lit + (lp - 0.5) * 0.35));
    }
    if (grs > 0.01) {
      float gp = n281(p * 0.083 + 3.0) * 0.45 + n281(p * 0.31) * 0.33 + n281(p * 1.7) * 0.22;
      vec3 gc = mix(vec3(0.07, 0.13, 0.035), vec3(0.19, 0.25, 0.075), smoothstep(0.25, 0.75, gp));
      gc = mix(gc, vec3(0.3, 0.27, 0.11), 0.55 * smoothstep(0.52, 0.82, n281(p * 0.027 + 9.0)));
      gc = mix(gc, vec3(0.05, 0.1, 0.03), 0.35 * smoothstep(0.6, 0.85, n281(p * 0.012 + 21.0)));
      // (close by: the sward's own grain - clumps, blades' shadow, sun-dried tips)
      float nearG = 1.0 - smoothstep(0.02, 0.14, px);
      float gd = n281(p * 4.3) * 0.45 + n281(p * 15.0) * 0.33 + n281(p * 39.0) * 0.22;
      gc *= mix(1.0, 0.58 + 0.84 * gd, nearG);
      gc = mix(gc, gc * vec3(1.35, 1.22, 0.7), nearG * 0.5 * smoothstep(0.55, 0.8, n281(p * 8.0 + 7.0)));
      // (bare soil shows through where the grass is thin, and on the steeper ground)
      float cov = smoothstep(0.2, 0.6, grs + (gp - 0.5) * 0.45) * (1.0 - 0.6 * smoothstep(0.35, 0.7, 1.0 - fN291.y));
      col = mix(col, gc, cov);
    }
    if (trl > 0.01) {
      vec3 tc = vec3(0.3, 0.22, 0.14) * (0.82 + 0.3 * n281(p * 2.1) + 0.1 * n281(p * 9.0) * (1.0 - smoothstep(0.03, 0.12, px)));
      col = mix(col, tc, smoothstep(0.15, 0.7, trl) * 0.9);
    }
    // the waterline: wet and dark just over the sea, the bed dimmer and greener with depth
    float wl = 1.0 - smoothstep(0.02, 0.5, dSea + 0.18 * (n281(p * 0.35) - 0.5));
    col *= 1.0 - 0.34 * wl;
    col = mix(col, col * vec3(0.42, 0.62, 0.6), smoothstep(0.0, 4.0, -dSea));
  }
  /*285A*/`);
  };
  m.customProgramCacheKey = () => ck() + '-297' + (photos ? '-look' : '');
  return m;
}
const WT = new Float32Array(14 * 9);
{
  const set = (id, o) => { const k = ['pan', 'rock', 'damp', 'bed', 'grass', 'litter', 'beach', 'trail', 'dune']; for (let c = 0; c < 9; c++) WT[id * 9 + c] = o[k[c]] || 0; };
  set(MAT.sand, { beach: 1, dune: 0.45 }); set(MAT.shingle, { bed: 0.9, beach: 0.25 }); set(MAT.mud, { damp: 1 }); set(MAT.gravel, { bed: 0.6 });
  set(MAT.hardpan, { pan: 0.55 }); set(MAT.dune, { dune: 1 }); set(MAT.grass, { grass: 1 }); set(MAT.litter, { litter: 1, grass: 0.3 });
  set(MAT.rock, { rock: 1 }); set(MAT.scree, { rock: 0.5, bed: 0.75 }); set(MAT.cobble, { bed: 1 }); set(MAT.trail, { trail: 1, grass: 0.2 });
  set(MAT.seabed, { beach: 0.7 }); set(MAT.reef, { rock: 0.9 });
}
const LEAF301 = { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('leaf301') === '0'), tone: { 'Beech Leaves': [1.45, 0.46, 3.0] } };
export const RIPL323 = { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ripl323') === '0'), long: 0.62, river: 0.6,
  sets: [[1.6, 0.19, 0.55, 0.35], [3.7, 0.2, 0.42, -0.85], [8.3, 0.19, 0.3, 1.45], [17.5, 0.15, 0.22, -0.15]] };
const ripl323GLSL = () => `
vec2 gn323(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), d = 6.0 * f * (1.0 - f);
  float a = h297(i), b = h297(i + vec2(1.0, 0.0)), c = h297(i + vec2(0.0, 1.0)), e = h297(i + vec2(1.0, 1.0));
  return vec2(mix(b - a, e - c, u.y) * d.x, mix(c - a, e - b, u.x) * d.y); }
vec2 rip323(vec2 p, float t, float fw) { vec2 g = vec2(0.0);
${RIPL323.sets.map(([k, a, v, r]) => { const c = Math.cos(r), s = Math.sin(r), f = (q) => q.toFixed(4); return `  { float w = 1.0 - smoothstep(0.16, 0.5, fw * ${f(k)}); if (w > 0.0) { vec2 q = vec2(p.x * ${f(c)} + p.y * ${f(s)}, (-p.x * ${f(s)} + p.y * ${f(c)}) * ${f(RIPL323.long)}) * ${f(k)} - vec2(t * ${f(v * k)}, 0.0);
    vec2 d = gn323(q + 0.35 * vec2(n297(q * 0.37 + 7.0), n297(q * 0.41 + 3.0))) * ${f(a)} * w; d.y *= ${f(RIPL323.long)};
    g += vec2(d.x * ${f(c)} - d.y * ${f(s)}, d.x * ${f(s)} + d.y * ${f(c)}); } }`; }).join('\n')}
  return g; }`;
export function waterMaterial297(U, surf = null) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.14, metalness: 0, transparent: true, depthWrite: RAIN322.on });
  m.name = 'Water297';
  const B = OUT297.bounds, M = OUT297.margin;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, WAKE303_U, surf ? surf.u : null); if (RAIN322.on) sh.uniforms.uOver322 = WX_UNIFORMS.uWxOver;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aF297;\nvarying float vF297;\nvarying vec3 vWp297;' + (surf ? surf.vs : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF297 = aF297;\nvWp297 = (modelMatrix * vec4(transformed, 1.0)).xyz;' + (surf ? surf.disp : ''));
    let fs = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D tH297; uniform vec4 uB297; uniform float uT297; uniform vec3 uSky297;${RAIN322.on ? ' uniform vec4 uOver322;' : ''}
varying float vF297; varying vec3 vWp297;
float h297(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n297(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h297(i), h297(i + vec2(1.0, 0.0)), u.x), mix(h297(i + vec2(0.0, 1.0)), h297(i + vec2(1.0, 1.0)), u.x), u.y); }
float w297(vec2 p, float t) { return n297(p * 0.09 + vec2(t * 0.05, t * 0.035)) * 0.55 + n297(p * 0.31 + vec2(-t * 0.08, t * 0.06)) * 0.3 + n297(p * 1.1 + vec2(t * 0.11, -t * 0.13)) * 0.15; }
vec3 nW297 = vec3(0.0, 1.0, 0.0); float foam297 = 0.0, edge297 = 1.0;${surf ? surf.fs : ''}${WAKE303_GLSL}${RIPL323.on ? ripl323GLSL() : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 p = vWp297.xz;
  vec2 uv = (p - uB297.xy) * uB297.zw;
  float inside = step(0.001, uv.x) * step(uv.x, 0.999) * step(0.001, uv.y) * step(uv.y, 0.999);
  float depth = mix(9.0, vWp297.y - texture2D(tH297, uv).r, inside);
  if (depth < 0.0) discard;
  float t = uT297, e = 0.6;
${surf && surf.rip ? surf.rip : `  float w0 = w297(p, t), wx = w297(p + vec2(e, 0.0), t), wz = w297(p + vec2(0.0, e), t);
  float amp = mix(1.5, 0.5, vF297) * smoothstep(0.0, 1.5, depth);
  nW297 = normalize(vec3(-(wx - w0) / e * amp, 1.0, -(wz - w0) / e * amp));`}${RIPL323.on && !(surf && surf.rip) ? `
  // RIPL323 in gusts: a patch of ruffled water, a patch of smooth
  { float gust = mix(0.55, 1.25, smoothstep(0.32, 0.68, n297(p * 0.055 + vec2(t * 0.09, t * 0.03)))); vec2 g3 = rip323(p, t, length(fwidth(p))) * gust * mix(1.0, ${RIPL323.river.toFixed(2)}, vF297) * smoothstep(0.02, 0.5, depth); nW297 = normalize(nW297 - vec3(g3.x, 0.0, g3.y)); }` : ''}
${surf ? surf.body : ''}  vec3 wc = mix(mix(vec3(0.1, 0.3, 0.29), ${LOOK297.on ? 'vec3(0.045, 0.085, 0.07)' : 'vec3(0.13, 0.2, 0.13)'}, vF297), mix(vec3(0.012, 0.065, 0.12), vec3(0.025, 0.07, 0.06), vF297), smoothstep(0.15, 4.5, depth));
  float alpha = mix(0.3, 0.94, smoothstep(0.0, 2.4, depth));${LOOK297.on ? '\n  alpha = mix(alpha, mix(0.5, 0.95, smoothstep(0.0, 1.1, depth)), vF297); // (LOOK297 a river reads as water, not as its bed)' : ''}
${LOOK297.on ? '  // (LOOK300 the water ends where it runs out of depth, in laps - not at a cut line)\n  edge297 = smoothstep(0.0, 0.17, depth - 0.07 * n297(p * 0.9 + vec2(t * 0.16, -t * 0.12)) - 0.035 * sin(t * 0.7 + p.x * 0.11 + p.y * 0.08));\n' : ''}  // foam: along the shore and over whatever is awash (the reef), breaking in and out
  float fb = n297(p * 0.8 + vec2(t * 0.3, -t * 0.2)) * 0.6 + n297(p * 2.6 - vec2(t * 0.2, t * 0.35)) * 0.4;
  float reach = 0.4 + 0.22 * sin(t * 0.8 + p.x * 0.07 + p.y * 0.05);
  foam297 = (1.0 - smoothstep(0.0, reach${LOOK297.on ? ' * 0.42' : ''}, depth)) * smoothstep(${LOOK297.on ? '0.4, 0.68' : '0.3, 0.55'}, fb) * (1.0 - 0.7 * vF297);${LOOK297.on ? '\n  foam297 *= 0.25 + 0.6 * smoothstep(0.35, 0.65, n297(p * 5.3 + vec2(-t * 0.3, t * 0.2))); // (LOOK297 lace, not snow)' : ''}
  // white water in the margin along the lattice's sea edges and out past it: where the swimmer is turned back
  float dE = min(min(${B.x1.toFixed(1)} - p.x, p.y - (${B.z0.toFixed(1)})), ${B.z1.toFixed(1)} - p.y);
  float rough = (1.0 - smoothstep(${(M * 0.7).toFixed(1)}, ${(M * 2.2).toFixed(1)}, dE)) * step(${OUT297.x0.toFixed(1)}, p.x);
  // (CAPS304 far off a whitecap is smaller than a pixel: its share of white there, not a grain of them)
  float capD = 1.0 - smoothstep(0.25, 1.1, length(fwidth(p))), capL = n297(vec2(p.x * 0.11 + t * 0.06, p.y * 0.34) + 3.0);
  foam297 = max(foam297, rough * mix(0.1 + 0.22 * smoothstep(0.45, 0.7, capL), smoothstep(0.5, 0.72, fb * 0.75 + capL * 0.32) * 0.8, capD) * (1.0 - vF297));
${surf ? surf.foam : ''}  // WAKE303 the bow's two arms and the churned line, in lace
  vec3 wk = wake303(p);
  nW297 = normalize(nW297 + vec3(wk.y, 0.0, wk.z));
  foam297 = max(foam297, wk.x * (0.25 + 0.75 * smoothstep(0.36, 0.66, n297(mat2(0.79, 0.61, -0.61, 0.79) * p * 4.7 + vec2(t * 0.2, -t * 0.15)) * 0.55 + n297(mat2(0.36, 0.93, -0.93, 0.36) * p * 9.3) * 0.45)) * smoothstep(0.05, 0.3, depth) * 0.62);
  wc = mix(wc, ${surf && surf.white ? surf.white : 'vec3(0.82, 0.86, 0.86)'}, foam297);
  alpha = max(alpha, foam297 * 0.92) * edge297;
  diffuseColor.rgb = wc; diffuseColor.a = alpha;
}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(nW297, 0.0)).xyz);');
    if (RAIN322.on) fs = fs.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular *= 1.0 - min(1.0, uOver322.w * 1.06);');
    const out = fs.includes('#include <opaque_fragment>') ? '#include <opaque_fragment>' : '#include <output_fragment>';
    fs = fs.replace(out, `{
  // the sky lying on the water at a low angle (the haze's own colour: it is the horizon's)
${surf && surf.sky ? surf.sky : `  float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 4.0) * (1.0 - foam297);
  outgoingLight = mix(outgoingLight, uSky297, fr * 0.8);
`}  diffuseColor.a = max(diffuseColor.a, fr * 0.9 * edge297);
}
${out}`);
    if (surf && surf.rough) fs = fs.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + surf.rough);
    if (surf && surf.fog) fs = fs.replace('#include <fog_fragment>', '#include <fog_fragment>\n' + surf.fog);
    sh.fragmentShader = fs;
  };
  m.customProgramCacheKey = () => 'water297-4' + (LOOK297.on ? 'L' : '') + (RAIN322.on ? 'r' : '') + (RIPL323.on ? 'w' : '') + (surf ? surf.key : '');
  return m;
}
const KIT297 = {
  Pine: ['trees', 'Pine', 1, 0.06, 0.4], Birch: ['trees', 'Birch', 1, 0.06, 0.3], Broadleaf: ['trees', 'Broadleaf', 1, 0.06, 0.42],
  Beech: ['trees', 'Beech', 0.62, 0.06, 0.7], Sapling: ['trees', 'Sapling', 1.1, 0.05, 0],
  DeadSnag: ['props', 'DeadSnag', 1, 0.1, 0.3], DeadTree: ['props', 'DeadSnag', 0.85, 0.1, 0.3],
  Rock: ['props', 'Rock', 1.5, 0.22, 0.62], Boulder: ['props', 'BoulderGranite', 1.35, 0.2, 0.7], Outcrop: ['props', 'Outcrop', 0.85, 0.3, 1.5],
  Stones: ['props', 'Stones', 1.2, 0.05, 0], RockA: ['props', 'BoulderSlab', 1.1, 0.2, 0.7], RockB: ['props', 'BoulderGranite', 0.9, 0.18, 0.6],
  RockC: ['props', 'Rock', 2.3, 0.25, 0.62], Slab: ['props', 'BoulderSlab', 1.7, 0.2, 0.75],
  Fern: ['props', 'Fern', 1.1, 0.04, 0], Undergrowth: ['props', 'Undergrowth', 1, 0.05, 0], Sasa: ['props', 'Undergrowth', 0.7, 0.05, 0],
  tussock: ['props', 'GrassTuft', 1.5, 0.03, 0], Sedge: ['props', 'GrassTuft', 1.9, 0.03, 0], Reeds: ['props', 'GrassTuft', 2.6, 0.02, 0],
  CliffPiece: ['props', 'Outcrop', 0.7, 0.55, 0],
  FallenLog: ['props', 'FallenLog', 1, 0.2, 0.36], Driftwood: ['props', 'FallenLog', 0.7, 0.3, 0.3],
  GiantLog: ['props', 'GiantLog', 0.9, 0.35, 0.8], DeerBones: ['props', 'DeerBones', 1, 0.02, 0],
};
function partsOf(root) {
  const out = [];
  if (!root) return out;
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const own = new THREE.Matrix4().makeScale(root.scale.x, root.scale.y, root.scale.z);
  root.traverse((m) => { if (m.isMesh) out.push({ mesh: m, rel: own.clone().multiply(inv).multiply(m.matrixWorld) }); });
  return out;
}
export const HOST297 = {
  tag: 'outer297', on: () => OUT297.on, bounds: OUT297.bounds, land: outerLand297, store: outerStore297, build: () => outerBuild297(Infinity), h: outerH297, water: outerWater297, thorn: outerThorn297,
  blend: TILE297.seamBlend, own: (x) => x > OUT297.x0 + 1, tuftK: (x) => sstep(0, 1, (x - OUT297.x0) / TILE297.seamBlend),
  k: outerK297, near: (x) => x > OUT297.ridge - (AIR359.on ? AIR359.outer : 420), far: OUT297.far, farK: (x) => sstep(OUT297.ridge - 60, OUT297.ridge + 30, x), surf: null, sheet: null,
};
export function createOuter297({ scene, assets, colliders, low, renderer, lens = null, host = null }) {
  const G7 = host || HOST297;
  if (!G7.on()) return null;
  const T = TILE297;
  const group = new THREE.Group(); group.name = G7.tag;
  scene.add(group);
  const LK = LOOK297.on ? { U: (host && host.photos) || photos297(assets, scene, renderer, low), rel: null, g: [0, 0, 0, 0], tufts: null } : null, NC = LK ? 10 : 9, WTab = LK ? WT297L : WT;
  if (LK && !host) rockPhoto300(LK.U);
  const gmat = (host && host.ground) || groundMaterial297(low, LK && LK.U);
  const UW = { tH297: { value: null }, uB297: { value: new THREE.Vector4() }, uT297: { value: 0 }, uSky297: { value: new THREE.Color(0x9fb4c4) } };
  const wmat = waterMaterial297(UW, G7.surf);
  const stat = { fills: 0, worstMs: 0, lastMs: 0, relist: 0, tris: 0, level: [0, 0, 0, 0], inst: 0, colsUsed: 0, retargets: 0, buildMs: 0, scatterMs: 0, queue: 0, rebins: 0, rebinMs: 0, rebinWorst: 0, retargetMs: 0, retargetWorst: 0 };
  let L = null, S = null, B = null, st = 4 / 3, N = 48, NX = 0, NZ = 0, CX = 0, CZ = 0;
  let W9 = null, seamW = null, HD = null, UD = null;
  const chunks = [];
  const topo = T.lv.map((s) => {
    const n = N / s + 1, nv = n * n, idx = [];
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, d, a, d, b); }
    const ring = (e, k) => nv + e * n + k;
    for (let k = 0; k < n - 1; k++) {
      const s0 = k, s1 = k + 1; idx.push(s0, s1, ring(0, k), s1, ring(0, k + 1), ring(0, k));
      const n0 = (n - 1) * n + k, n1 = n0 + 1; idx.push(n0, ring(1, k), n1, n1, ring(1, k), ring(1, k + 1));
      const w0 = k * n, w1 = (k + 1) * n; idx.push(w0, ring(2, k), w1, w1, ring(2, k), ring(2, k + 1));
      const e0 = k * n + n - 1, e1 = (k + 1) * n + n - 1; idx.push(e0, e1, ring(3, k), e1, ring(3, k + 1), ring(3, k));
    }
    return { s, n, nv, tot: nv + 4 * n, idx: new Uint32Array(idx) };
  });
  const yr = [0, 0];
  function fill(ci, cj, lv, pos, nrm, sand, land, out, vo, lk = null) {
    const tp = topo[lv], s = tp.s, n = tp.n, H = HD, i0 = ci * N, j0 = cj * N, sk = T.skirt[lv], P = lk && LK.pick ? LK.pick[lv] : null, PX = (NX - 1) / s + 1;
    let lo = Infinity, hi = -Infinity;
    for (let b = 0; b < n; b++) {
      const gj0 = j0 + b * s;
      for (let a = 0; a < n; a++) {
        const k = vo + b * n + a, o = P ? P[gj0 / s * PX + i0 / s + a] : gj0 * NX + i0 + a * s, h = UD ? H[o] - UD[o] : H[o], gi = o % NX, gj = (o - gi) / NX, z = B.z0 + gj * st, jm = Math.max(0, gj - s), jp = Math.min(NZ - 1, gj + s);
        const im = Math.max(0, gi - s), ip = Math.min(NX - 1, gi + s);
        const gx = (H[gj * NX + ip] - H[gj * NX + im]) / ((ip - im) * st), gz = (H[jp * NX + gi] - H[jm * NX + gi]) / ((jp - jm) * st);
        const gl = 1 / Math.sqrt(gx * gx + 1 + gz * gz);
        pos[k * 3] = B.x0 + gi * st; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
        nrm[k * 3] = -gx * gl; nrm[k * 3 + 1] = gl; nrm[k * 3 + 2] = -gz * gl;
        if (h < lo) lo = h; if (h > hi) hi = h;
        if (lk) {
          const Q = LK.rel, ax = Q.nx[o] / 32000, az = Q.nz[o] / 32000;
          nrm[k * 3] = ax; nrm[k * 3 + 1] = Math.sqrt(Math.max(0, 1 - ax * ax - az * az)); nrm[k * 3 + 2] = az;
          pos[k * 3] += Q.sx[o] * 0.005; pos[k * 3 + 2] += Q.sz[o] * 0.005;
          lk[k * 4] = Q.stor[o] / 255; lk[k * 4 + 1] = Q.wall[o] / 255; lk[k * 4 + 2] = Q.moist[o] / 255; lk[k * 4 + 3] = Q.open[o] / 255;
        }
        const w = o * NC;
        let des = LK ? W9[w + 9] : 0;
        let pan = W9[w], rock = W9[w + 1], damp = W9[w + 2], bed = W9[w + 3], grs = W9[w + 4], lit = W9[w + 5], bch = W9[w + 6], trl = W9[w + 7], dune = W9[w + 8];
        const px = gi * st;
        if (px < G7.blend) {
          const q = 1 - sstep(0, G7.blend, px), d = gj * 6;
          pan += (seamW[d] * 255 - pan) * q; rock += (seamW[d + 1] * 255 - rock) * q; damp += (seamW[d + 2] * 255 - damp) * q; bed += (seamW[d + 3] * 255 - bed) * q;
          dune += (seamW[d + 4] * 255 - dune) * q; grs *= 1 - q; lit *= 1 - q; bch *= 1 - q; trl *= 1 - q; des += (255 - des) * q;
        }
        const f = 1 / 255;
        sand[k * 3] = pan * f; sand[k * 3 + 1] = 1; sand[k * 3 + 2] = 1 - dune * f;
        land[k * 4] = rock * f; land[k * 4 + 1] = des * f; land[k * 4 + 2] = damp * f; land[k * 4 + 3] = bed * f;
        out[k * 4] = grs * f; out[k * 4 + 1] = lit * f; out[k * 4 + 2] = bch * f; out[k * 4 + 3] = trl * f;
      }
    }
    const nv = n * n;
    for (let e = 0; e < 4; e++) {
      const edge = (e === 0 && cj === 0) || (e === 1 && cj === CZ - 1) || (e === 3 && ci === CX - 1) || (e === 2 && ci === 0);
      for (let q = 0; q < n; q++) {
        const src = vo + (e === 0 ? q : e === 1 ? (n - 1) * n + q : e === 2 ? q * n : q * n + n - 1), k = vo + nv + e * n + q;
        pos[k * 3] = pos[src * 3]; pos[k * 3 + 2] = pos[src * 3 + 2];
        pos[k * 3 + 1] = edge ? Math.min(pos[src * 3 + 1] - sk, SEA - 4) : pos[src * 3 + 1] - sk;
        nrm[k * 3] = nrm[src * 3]; nrm[k * 3 + 1] = nrm[src * 3 + 1]; nrm[k * 3 + 2] = nrm[src * 3 + 2];
        sand[k * 3] = sand[src * 3]; sand[k * 3 + 1] = sand[src * 3 + 1]; sand[k * 3 + 2] = sand[src * 3 + 2];
        for (let c = 0; c < 4; c++) { land[k * 4 + c] = land[src * 4 + c]; out[k * 4 + c] = out[src * 4 + c]; if (lk) lk[k * 4 + c] = lk[src * 4 + c]; }
      }
    }
    yr[0] = lo; yr[1] = hi;
    return yr;
  }
  const mkGeo = (nVerts, index) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nVerts * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nVerts * 3), 3));
    g.setAttribute('aSand', new THREE.BufferAttribute(new Float32Array(nVerts * 3), 3));
    g.setAttribute('aLand291', new THREE.BufferAttribute(new Float32Array(nVerts * 4), 4));
    g.setAttribute('aOut297', new THREE.BufferAttribute(new Float32Array(nVerts * 4), 4));
    if (LK) g.setAttribute('aLk297', new THREE.BufferAttribute(new Float32Array(nVerts * 4), 4));
    g.setIndex(index);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(1200, 0, -400), 1);
    return g;
  };
  const mkMesh = (g, name) => { const m = new THREE.Mesh(g, gmat); m.name = name; m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); group.add(m); return m; };
  const touch = (g) => { for (const k of ['position', 'normal', 'aSand', 'aLand291', 'aOut297', 'aLk297']) if (g.attributes[k]) g.attributes[k].needsUpdate = true; };
  const pools = [0, 1].map((lv) => {
    const shared = new THREE.BufferAttribute(topo[lv].idx, 1), free = [];
    for (let i = 0; i < (G7.pool || T.pool)[lv]; i++) { const m = mkMesh(mkGeo(topo[lv].tot, LK ? new THREE.BufferAttribute(new Uint16Array(topo[lv].idx), 1) : shared), 'outer297-tile' + lv); m.visible = false; m.userData.tris297 = topo[lv].idx.length / 3; free.push(m); }
    return free;
  });
  const CXm = G7.bounds, CN = Math.round((CXm.x1 - CXm.x0) / 64) * Math.round((CXm.z1 - CXm.z0) / 64);
  const wide = [2, 3].map((lv) => {
    const tp = topo[lv], g = mkGeo(tp.tot * CN, new THREE.BufferAttribute(new Uint32Array(tp.idx.length * CN), 1));
    const m = mkMesh(g, 'outer297-wide' + lv);
    m.frustumCulled = false;
    g.setDrawRange(0, 0);
    return { lv, tp, g, m, dirty: true };
  });
  const F356 = LK && FACE356.on ? makeFaces356(THREE, { group, material: gmat, topo: topo[0].idx, N, st, low, HD: () => HD, NX: () => NX, NZ: () => NZ, at: (ci, cj) => (ci < 0 || cj < 0 || ci >= CX || cj >= CZ ? null : chunks[cj * CX + ci] || null), turned: (c) => (c.turn && c.turn[0]) || [], ext: G7.beyond ? (i, j) => G7.h(B.x0 + i * st, B.z0 + j * st) : null }) : null;
  const waterGroup = new THREE.Group(); waterGroup.name = 'outer297-water'; group.add(waterGroup);
  let hTex = null;
  function buildWater() {
    while (waterGroup.children.length) { const c = waterGroup.children.pop(); c.geometry.dispose(); }
    const data = new Uint16Array(NX * NZ), toH = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < NX * NZ; i++) data[i] = toH(clamp(HD[i], -60, 200));
    if (hTex) hTex.dispose();
    hTex = new THREE.DataTexture(data, NX, NZ, THREE.RedFormat, THREE.HalfFloatType);
    hTex.magFilter = THREE.LinearFilter; hTex.minFilter = THREE.LinearFilter; hTex.wrapS = hTex.wrapT = THREE.ClampToEdgeWrapping; hTex.generateMipmaps = false;
    hTex.needsUpdate = true;
    UW.tH297.value = hTex;
    UW.uB297.value.set(B.x0 - st / 2, B.z0 - st / 2, 1 / (NX * st), 1 / (NZ * st));
    const mesh = (pos, idx, fresh, name) => {
      const g = new THREE.BufferGeometry(), n = pos.length / 3;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      const nr = new Float32Array(n * 3); for (let i = 0; i < n; i++) nr[i * 3 + 1] = 1;
      g.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
      g.setAttribute('aF297', new THREE.BufferAttribute(new Float32Array(n).fill(fresh), 1));
      g.setIndex(idx);
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, wmat);
      m.name = name; m.renderOrder = 3; m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true;
      waterGroup.add(m);
      return m;
    };
    if (G7.sheet) { G7.sheet(mesh, waterGroup, wmat, UW); return; }
    const x0 = OUT297.x0, x1 = B.x1 + 1300, z0 = B.z0 - 1300, z1 = B.z1 + 1300, y = SEA, zs = -472 - (RIM287.apron || 0) - 0.5, xe = -700;
    mesh([x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1, xe, y, z0, x0, y, zs, xe, y, zs], [0, 2, 1, 1, 2, 3, 4, 6, 0, 0, 6, 5], 0, 'outer297-sea').frustumCulled = false;
    for (const r of L.rivers) {
      const P = r.pts, pos = [], idx = [];
      let n = 0;
      for (let k = 0; k < P.length; k++) {
        const p = P[k];
        if (!(p.surface > SEA + 0.04)) { if (n) break; continue; }
        const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)];
        let tx = b.x - a.x, tz = b.z - a.z; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
        const w = p.halfWidth + 3.5;
        pos.push(p.x - tz * w, p.surface, p.z + tx * w, p.x + tz * w, p.surface, p.z - tx * w);
        if (n) { const q = (n - 1) * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
        n++;
      }
      if (n > 1) mesh(pos, idx, 1, 'outer297-river');
    }
    for (const p of L.ponds) {
      const pos = [p.x, p.level, p.z], idx = [], R = p.r * 1.3 + 3, SEG = 28;
      for (let k = 0; k < SEG; k++) { const a = (k / SEG) * Math.PI * 2; pos.push(p.x + Math.cos(a) * R, p.level, p.z + Math.sin(a) * R); idx.push(0, 1 + ((k + 1) % SEG), 1 + k); }
      mesh(pos, idx, 1, 'outer297-pond');
    }
  }
  let curtain = null;
  function buildCurtain(heightAt) {
    if (curtain) { group.remove(curtain); curtain.geometry.dispose(); curtain = null; }
    const P = RIM287, ap = P.apron || 0, apr = ap ? P.apronH : 0, X = OUT297.x0, zS = -472 - ap, zN = 157.33 + ap;
    const spans = [
      [[X + 0.06, OUT297.seam.z0 - 2], [X + 0.06, zS - 0.06], [1, 0]], [[X + 0.06, zS - 0.06], [EDGE362.on ? EDGE362.x[0] - 6 : 30, zS - 0.06], [0, -1]],
      [[X + 0.06, OUT297.seam.z1 + 2], [X + 0.06, zN + 0.06], [1, 0], 1], [[X + 0.06, zN + 0.06], [380, zN + 0.06], [0, 1], 1],
    ];
    const hang = (g) => { curtain = new THREE.Mesh(g, gmat); curtain.name = 'outer297-curtain'; curtain.matrixAutoUpdate = false; curtain.updateMatrix(); group.add(curtain); };
    if (LK) {
      hang(bluff297(spans, (x, z) => { const h = heightAt(clamp(x, 54.1, X - 0.02), clamp(z, -471.9, 157.2)), y = fin(h) ? h : 0; const t9 = apr && (z < -470 || z > 155) ? Math.max(y, apr) : y, a9 = EDGE362.on && apr && z < -470 ? apron361(x, apr) : apr; return (a9 < apr ? a9 : t9) + 0.4; }, SEA - 5));
      return;
    }
    const pos = [], nr = [], sa = [], la = [], ou = [], idx = [];
    let n = 0;
    for (const [a, b, nm, flip] of spans) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), steps = Math.ceil(len / 4), first = n;
      for (let k = 0; k <= steps; k++) {
        const x = a[0] + (b[0] - a[0]) * k / steps, z = a[1] + (b[1] - a[1]) * k / steps;
        let top = heightAt(clamp(x, 54.1, X - 0.02), clamp(z, -471.9, 157.2));
        if (!fin(top)) top = 0;
        if (apr && (z < -470 || z > 155)) top = Math.max(top, apr);
        if (EDGE362.on && apr && z < -470) { const a9 = apron361(x, apr); if (a9 < apr) top = a9; }
        top += 0.4;
        for (const y of [top, SEA - 5]) { pos.push(x, y, z); nr.push(nm[0] * 0.97, 0.25, nm[1] * 0.97); sa.push(0, 1, 1); la.push(1, 0, 0, 0); ou.push(0, 0, 0, 0); n++; }
        if (k) { const q = first + (k - 1) * 2; if (flip) idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); else idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nr), 3));
    g.setAttribute('aSand', new THREE.BufferAttribute(new Float32Array(sa), 3)); g.setAttribute('aLand291', new THREE.BufferAttribute(new Float32Array(la), 4));
    g.setAttribute('aOut297', new THREE.BufferAttribute(new Float32Array(ou), 4));
    g.setIndex(idx); g.computeBoundingSphere();
    hang(g);
  }
  const dress = new THREE.Group(); dress.name = 'outer297-dress'; group.add(dress);
  const kits = new Map();
  const solid = [];
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3(), c4 = new THREE.Color();
  const n4 = new THREE.Vector3(), t4 = new THREE.Quaternion(), up4 = new THREE.Vector3(0, 1, 0), DRY362 = [1.22, 0.86, 0.85];
  const stones = new Map();
  const stoneOf = (mt, stack) => { const k = mt.uuid + stack; if (!stones.has(k)) stones.set(k, stoneMaterial297(mt, LK.U, stack)); return stones.get(k); };
  const leaves = new Map();
  const leafOf = (mt) => {
    const k = (LEAF301.on && LEAF301.tone[mt.name]) || (LAND306.on && LAND306.tone[mt.name]);
    if (!k) return mt;
    if (!leaves.has(mt.uuid)) { const c = mt.clone(); c.onBeforeCompile = (sh, r) => mt.onBeforeCompile(sh, r); c.customProgramCacheKey = () => mt.customProgramCacheKey(); Object.defineProperty(c, 'defines', { get: () => mt.defines, set: () => {}, configurable: true }); c.color.setRGB(k[0], k[1], k[2], THREE.LinearSRGBColorSpace); leaves.set(mt.uuid, c); }
    return leaves.get(mt.uuid);
  };
  const dry = new Map(), dryOf = (mt) => { if (!dry.has(mt.uuid)) dry.set(mt.uuid, dryLog344(mt)); return dry.get(mt.uuid); };
  const keyOf = (kind) => KIT297[kind][0] + '/' + KIT297[kind][1] + (SAND344.on && kind === 'Driftwood' ? '#dry' : '');
  function instOf(src, cap, cls, name, shadow, sea = false, geoOf = null) {
    return partsOf(src).map((p) => {
      const st7 = LK && (cls === 'rock' || cls === 'stack') && p.mesh.material.map && p.mesh.material.map.image;
      const own7 = st7 ? p.mesh.geometry.clone() : null; if (own7 && cls === 'stack') stat.chips347 = (stat.chips347 || 0) + chips347(THREE, own7);
      const im = new THREE.InstancedMesh(own7 || (geoOf && geoOf(p.mesh)) || p.mesh.geometry, st7 ? stoneOf(p.mesh.material, cls === 'stack') : sea ? dryOf(p.mesh.material) : leafOf(p.mesh.material), cap);
      if (st7) { im.geometry.setAttribute('aG297', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); im.userData.g297 = im.geometry.attributes.aG297; }
      im.name = name; im.count = 0; im.frustumCulled = false; im.castShadow = !!shadow; im.receiveShadow = true;
      if (p.mesh.customDepthMaterial) im.customDepthMaterial = p.mesh.customDepthMaterial;
      im.userData.rel297 = p.rel; im.userData.ident297 = p.rel.equals(new THREE.Matrix4());
      im.matrixAutoUpdate = false; im.updateMatrix();
      dress.add(im);
      return im;
    });
  }
  const thin7 = (mesh) => { const n = mesh.material.name || ''; return /Leaves|Needles/.test(n) ? crownThin253(mesh.geometry, FAR377.keep) : /Bark|Wood/.test(n) ? barkThin253(mesh.geometry, FAR377.cell) : null; };
  function cards9(src, node, cap) {
    const c = card340(renderer, src, node + 'Far');
    if (!c) return null;
    const im = new THREE.InstancedMesh(c.geo, c.mat, cap);
    im.name = 'outer297-card'; im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
    im.userData.rel297 = new THREE.Matrix4().makeScale(src.scale.x, src.scale.y, src.scale.z); im.userData.ident297 = im.userData.rel297.equals(new THREE.Matrix4());
    im.matrixAutoUpdate = false; im.updateMatrix(); dress.add(im);
    return [im];
  }
  const CAP = { tree: 560, rock: 800, bush: 2800, reed: 2800, log: 260, ...G7.cap };
  const NEAR_CAP = { tree: 96, rock: 160, bush: 420, reed: 260, log: 40, ...G7.nearCap };
  const CLS_OF = { Pine: 'tree', Birch: 'tree', Broadleaf: 'tree', Beech: 'tree', Sapling: 'tree', DeadSnag: 'tree', DeadTree: 'tree', Rock: 'rock', Boulder: 'rock', Outcrop: 'rock', Stones: 'rock', RockA: 'rock', RockB: 'rock', RockC: 'rock', Slab: 'rock', CliffPiece: 'rock', Fern: 'bush', Undergrowth: 'bush', Sasa: 'bush', tussock: 'bush', Sedge: 'bush', Reeds: 'reed', FallenLog: 'log', Driftwood: 'log', GiantLog: 'log', DeerBones: 'log' };
  const models = new Map();
  for (const kind of Object.keys(KIT297)) {
    const [file, node] = KIT297[kind], key = keyOf(kind), cls = CLS_OF[kind], sea = key.endsWith('#dry');
    if (models.has(key) || !assets[file]) continue;
    const nearSrc = assets[file].getObjectByName(node), farSrc = assets[file].getObjectByName(node + 'Far') || nearSrc;
    if (!nearSrc) { console.warn('[outer297] kit piece missing: ' + key); continue; }
    models.set(key, { cls, near: instOf(nearSrc, NEAR_CAP[cls], cls, 'outer297-near', cls === 'tree' || sea, sea), far: instOf(farSrc, P9 && cls === 'tree' ? 160 : CAP[cls], cls, 'outer297-far', !!P9 && cls === 'tree', sea), list: [], card: cls !== 'tree' ? null : P9 ? cards9(farSrc, node, CAP[cls]) : FAR377.on ? instOf(farSrc, CAP[cls], cls, 'outer297-thin', false, sea, thin7) : null });
  }
  const cardD7 = farFrom377(low, P9 ? P9.card : 0);
  const thick = new Map();
  if (MEADOW313.on && LK && assets.props) for (const node of ['Fern', 'Undergrowth']) {
    const a = assets.props.getObjectByName(node), b = assets.props.getObjectByName(node + 'Far') || a; if (!a) continue;
    const mdl = { cls: 'thick', near: instOf(a, low ? 40 : MEADOW313.cap.near, 'bush', 'meadow313-near', false), far: instOf(b, low ? MEADOW313.cap.far >> 1 : MEADOW313.cap.far, 'bush', 'meadow313-far', false), list: [], sink: KIT297[node][3], k: KIT297[node][2] };
    models.set('thick/' + node, mdl); thick.set(node, mdl);
  }
  const stackKit = ['Outcrop', 'BoulderGranite'].map((node) => {
    const a = assets.props && assets.props.getObjectByName(node), b = assets.props && (assets.props.getObjectByName(node + 'Far') || a);
    if (!a) return null;
    const mdl = { cls: 'stack', near: instOf(a, LK ? 260 : 110, 'stack', 'outer297-stack', false), far: instOf(b, LK ? 260 : 110, 'stack', 'outer297-stack-far', false), list: [], fixed: [] };
    models.set('stack/' + node, mdl);
    return mdl;
  });
  const drowned = [], pinned = [], gen = { L: null, H: null, pins: [] };
  function drownStacks() {
    if (gen.L === L && gen.H) S.H.set(gen.H); else { if (LK) { gen.pins = host ? [] : pins297(L, S.H, NX, NZ); const edge9 = G7.keep ? G7.keep(S.H, NX, NZ) : null; stat.blunt = blunt297(S.H, NX, NZ, st, SEA); if (RIM352.on && !host) { const t5 = performance.now(), n5 = blunt297(S.H, NX, NZ, st, SEA, RIM352.spike, 6), r5 = round352(S.H, NX, NZ, SEA, S.mat, [MAT.trail, MAT.cobble, MAT.mud, MAT.seabed, MAT.reef]); stat.round352 = [n5, r5.n, +r5.most.toFixed(2), Math.round(performance.now() - t5)]; } if (edge9) edge9(); } gen.L = L; gen.H = Float32Array.from(S.H); }
    HD = Float32Array.from(gen.H); drowned.length = 0; pinned.length = 0; L.pins297 = [];
    if (!stackKit[0]) return;
    if (LK) {
      L.pins297 = gen.pins;
      for (const s of L.pins297) {
        let sum = 0, n = 0;
        for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, d = s.r + 1.9, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (L.pins297.some((q) => q !== s && Math.hypot(q.x - x, q.z - z) < q.r + 1.4) || L.stacks.some((q) => Math.hypot(q.x - x, q.z - z) < q.r + 1.4)) continue; const h = G7.h(x, z); if (h < s.top - 1) { sum += h; n++; } }
        s.bed297 = n ? sum / n : SEA;
        for (const o of s.nodes) { HD[o] = s.bed297; pinned.push(o); }
      }
    }
    const inOther = (x, z, me) => L.stacks.some((q) => q !== me && Math.hypot(q.x - x, q.z - z) < q.r + 1.5);
    for (const s of L.stacks) {
      let sum = 0, n = 0;
      for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = s.x + Math.cos(a) * (s.r + 2.7), z = s.z + Math.sin(a) * (s.r + 2.7), h = G7.h(x, z); if (h < SEA - 1 && !inOther(x, z, s)) { sum += h; n++; } }
      s.bed297 = n ? Math.min(SEA - 2.5, sum / n) : SEA - 4;
      const R = s.r + 1.4, i0 = Math.max(0, Math.ceil((s.x - R - B.x0) / st)), i1 = Math.min(NX - 1, Math.floor((s.x + R - B.x0) / st)), j0 = Math.max(0, Math.ceil((s.z - R - B.z0) / st)), j1 = Math.min(NZ - 1, Math.floor((s.z + R - B.z0) / st));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = j * NX + i; if (Math.hypot(B.x0 + i * st - s.x, B.z0 + j * st - s.z) > R || !(HD[o] > s.bed297)) continue; HD[o] = s.bed297; drowned.push(o); }
    }
  }
  function layStacks() {
    const [crag, gran] = stackKit;
    if (!crag) return;
    for (const m of stackKit) if (m) m.fixed.length = 0;
    const H = S.H, v = new THREE.Vector3(), mw = new THREE.Matrix4(), rnd = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
    for (const o of drowned) H[o] = HD[o];
    for (const o of pinned) H[o] = HD[o];
    const put = (mdl, x, z, yaw, sc, y, top, tall, ground = true) => {
      const m = new THREE.Matrix4().compose(p4.set(x, y, z), q4.setFromEuler(e4.set(0, yaw, 0)), s4.set(sc, (top - y) / tall, sc));
      mdl.fixed.push(m);
      if (!ground) return;
      for (const im of mdl.near) {
        mw.multiplyMatrices(m, im.userData.rel297);
        const P = im.geometry.attributes.position, I = im.geometry.index, W = new Float32Array(P.count * 3), nt = (I ? I.count : P.count) / 3;
        for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mw); W[i * 3] = (v.x - B.x0) / st; W[i * 3 + 1] = v.y; W[i * 3 + 2] = (v.z - B.z0) / st; }
        for (let k = 0; k < nt; k++) {
          const a = (I ? I.getX(k * 3) : k * 3) * 3, b = (I ? I.getX(k * 3 + 1) : k * 3 + 1) * 3, c = (I ? I.getX(k * 3 + 2) : k * 3 + 2) * 3;
          const ax = W[a], az = W[a + 2], bx = W[b], bz = W[b + 2], cx = W[c], cz = W[c + 2];
          const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(NX - 1, Math.floor(Math.max(ax, bx, cx)));
          if (i0 > i1) continue;
          const j0 = Math.max(0, Math.ceil(Math.min(az, bz, cz))), j1 = Math.min(NZ - 1, Math.floor(Math.max(az, bz, cz))), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
          if (j0 > j1 || Math.abs(D) < 1e-9) continue;
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
            const u = ((bz - cz) * (i - cx) + (cx - bx) * (j - cz)) / D, w = ((cz - az) * (i - cx) + (ax - cx) * (j - cz)) / D;
            if (u < 0 || w < 0 || u + w > 1) continue;
            const y2 = u * W[a + 1] + w * W[b + 1] + (1 - u - w) * W[c + 1], o = j * NX + i;
            if (y2 > H[o]) H[o] = y2;
          }
        }
      }
    };
    for (const s of L.stacks) {
      const up = s.top - SEA, y = s.bed297 - 0.8, a0 = rnd(s.x, s.z) * 6.283;
      put(crag, s.x, s.z, a0, s.r * 0.34, y, s.top, 2.86);
      const n = s.r > 6 ? 6 : 4;
      for (let k = 0; k < n; k++) {
        const a = a0 + (k + 0.3 * rnd(s.x, k)) / n * 6.283, d = s.r * (0.5 + 0.12 * rnd(k, s.z)), g = gran && k % 2, top = SEA + up * (0.22 + 0.34 * rnd(s.z, k));
        put(g ? gran : crag, s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, a * 2.3, s.r * (g ? 0.4 : 0.14), y, top, g ? 1.2 : 2.86);
      }
      if (!gran) continue;
      const sc = Math.max(2.8, (SEA + 0.8 - y) / 1.62), dk = s.r + 0.9, m = Math.round(dk * 6.283 / (1.7 * sc));
      for (let k = 0; k < m; k++) {
        const a = a0 + k / m * 6.283, d = dk + 0.5 * rnd(k, s.x), top = SEA + 0.6 + 0.4 * rnd(s.r, k);
        put(gran, s.x + Math.cos(a) * d, s.z + Math.sin(a) * d, Math.atan2(-Math.cos(a), -Math.sin(a)) + 0.4 * (rnd(s.z, k) - 0.5), sc * (1 + 0.12 * rnd(k, s.r)), y, top, 1.2, false);
        for (const e of [-0.4, 0.4]) solid.push({ x: s.x + Math.cos(a) * d - Math.sin(a) * e * sc, z: s.z + Math.sin(a) * d + Math.cos(a) * e * sc, r: 0.55 * sc, low: false, tree: false, rock: true, top: top - 0.15 });
      }
    }
    for (const s of L.pins297) {
      const y = s.bed297 - 0.5, a = s.k * 6.283, g = gran && (s.k * 7.1) % 1 < 0.45, b = a + 2.1 + 1.7 * ((s.k * 13.3) % 1);
      put(g ? gran : crag, s.x, s.z, a, s.r * (g ? 1.02 : 0.36), y, s.top, g ? 1.2 : 2.86);
      put(gran || crag, s.x + Math.cos(b) * s.r * 0.5, s.z + Math.sin(b) * s.r * 0.5, b * 2.3, s.r * (gran ? 0.6 : 0.2), y, s.bed297 + (s.top - s.bed297) * (0.4 + 0.2 * ((s.k * 5.7) % 1)), gran ? 1.2 : 2.86);
    }
    stat.stacks = L.stacks.length; stat.pins = L.pins297.length;
  }
  const dryThorn = new Map();
  const dryThorn375 = (mt) => {
    if (!mt) return mt;
    if (dryThorn.has(mt.uuid)) return dryThorn.get(mt.uuid);
    const D = RIDGE373.dry, X = THORN375.dry, c = mt.clone();
    c.onBeforeCompile = (sh, r) => {
      mt.onBeforeCompile(sh, r);
      const at = sh.fragmentShader.includes('#include <emissivemap_fragment>') ? '#include <emissivemap_fragment>' : '#include <lights_fragment_begin>';
      if (!sh.vertexShader.includes('void main() {') || !sh.fragmentShader.includes('void main() {') || !sh.fragmentShader.includes(at)) { console.warn('[thorn375] the leaf shader has changed: the thorn band stays green'); return; }
      sh.vertexShader = sh.vertexShader.replace('void main() {', `varying float vDry375;
void main() {
#ifdef USE_INSTANCING
  vDry375 = 1.0 - smoothstep(${X[0].toFixed(1)}, ${X[1].toFixed(1)}, (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).x);
#else
  vDry375 = 0.0;
#endif`);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vDry375;\nvoid main() {').replace(at, `{ float l375 = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(l375), diffuseColor.rgb, ${D.sat.toFixed(3)}) * vec3(${D.tint.map((v) => v.toFixed(4)).join(', ')}), vDry375); }
${at}`);
    };
    c.customProgramCacheKey = () => mt.customProgramCacheKey() + '|dry375';
    Object.defineProperty(c, 'defines', { get: () => mt.defines, set: () => {}, configurable: true });
    c.name = (mt.name || '') + ' dry375';
    dryThorn.set(mt.uuid, c);
    return c;
  };
  const thornSrc = assets.props && assets.props.getObjectByName('Undergrowth');
  const thorn = thornSrc ? instOf(thornSrc, G7.thornCap || T.thornCap, 'bush', 'outer297-thorn', false) : [];
  const thornFarSrc = THORN375.on && thornSrc && (G7.thornCap || T.thornCap) > 1 ? assets.props.getObjectByName('UndergrowthFar') : null;
  const thornFar = thornFarSrc ? instOf(thornFarSrc, G7.thornCap || T.thornCap, 'bush', 'outer297-thorn-far', false) : null;
  if (THORN375.on) for (const im of thornFar ? thorn.concat(thornFar) : thorn) im.material = Array.isArray(im.material) ? im.material.map(dryThorn375) : dryThorn375(im.material);
  let thorn9 = null, tint9 = null;
  const places = new THREE.Group(); places.name = 'outer297-places'; group.add(places);
  const slots = [], thornSlots = [], flip = { x: 1e7, z: 1e7, r: 0.001, low: true, m240: 1, top238: NaN, outer297: true };
  for (let i = 0; i < (G7.cols ?? T.cols.n); i++) { const c = { x: 1e7 + i * 10, z: 1e7, r: 0.01, low: true, m240: 1, top238: NaN, outer297: true }; slots.push(c); colliders.push(c); }
  for (let i = 0; i < (G7.thornCols ?? T.thornCols); i++) { const c = { x: 1e7 + i * 10, z: 2e7, r: 0.01, low: true, thorn294: true, m240: 1, top238: NaN, outer297: true }; thornSlots.push(c); colliders.push(c); }
  const bump = () => { const i = colliders.lastIndexOf(flip); if (i >= 0) colliders.splice(i, 1); else colliders.push(flip); };
  const bodies = new Map();
  const halfOf = (node) => (node === 'Outcrop' ? 1.5 : node === 'GiantLog' ? 3 : node === 'FallenLog' ? 1.3 : 0);
  const flat3 = (a) => { const o = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { o[i * 3] = a.getX(i); o[i * 3 + 1] = a.getY(i); o[i * 3 + 2] = a.getZ(i); } return o; };
  function bodiesOf(kind, mdl) {
    let b = bodies.get(kind);
    if (b) return b;
    const K = KIT297[kind], half = halfOf(K[1]);
    const parts = mdl.cls === 'tree' ? null : mdl.near.map((im) => { const A = im.geometry.attributes; return { pos: flat3(A.position), nrm: A.normal ? flat3(A.normal) : null, count: A.position.count, m: im.userData.rel297.elements }; });
    b = (half ? [-1, 0, 1] : [0]).map((t) => ({ at: t * half, top: parts ? bodyTop297(parts, t * half, 0, K[4], mdl.cls === 'log' ? 0.8 : 0.92) : NaN }));
    bodies.set(kind, b);
    return b;
  }
  const instSy = (i, sc) => { const s = Math.sin(i * 127.1 + sc * 311.7) * 43758.5453; return 0.92 + 0.16 * (s - Math.floor(s)); };
  function addInst(kind, x, z, yaw, scale, y = NaN) {
    const K = KIT297[kind];
    if (!K) return false;
    const mdl = models.get(keyOf(kind));
    if (!mdl) return false;
    const sc = scale * K[2], g = fin(y) ? y : G7.h(x, z);
    let deep = 0;
    if (LK && mdl.cls === 'rock' && K[0] === 'props') { const r7 = 0.55 * sc; let lo = g; for (let k = 0; k < 6; k++) { const v = G7.h(x + Math.cos(k * 1.047) * r7, z + Math.sin(k * 1.047) * r7); if (v < lo) lo = v; } deep = Math.min(0.45 * sc, (g - lo) * 0.7) + 0.06 * sc; }
    else if (LK && K[1] === 'GrassTuft') deep = 0.05 * sc;
    else if (DRY351.on && K[1] === 'Fern') deep = DRY351.fern * sc;
    else if (mdl.cls === 'tree') deep = rootSink320(G7.h, x, z, K[1], sc);
    const y0 = g - K[3] * sc - deep, sy = instSy(mdl.list.length / 5, sc);
    mdl.list.push(x, y0, z, yaw, sc);
    if (K[4] > 0) {
      const r = K[4] * sc, cls = mdl.cls, c = Math.cos(yaw), s = Math.sin(yaw), three = halfOf(K[1]) > 0;
      if (K[1] === 'GiantLog') {
        const tops = bodiesOf(kind, mdl).map((b) => y0 + b.top * sc * sy), half = halfOf(K[1]) * sc;
        if (!host && tops.every(fin) && tops[1] > g + 0.8) RIDGES302.push({ x, z, c, s, half, r: r * 1.05, tops });
      }
      for (const b of bodiesOf(kind, mdl)) {
        const bx = x + c * b.at * sc, bz = z - s * b.at * sc, gb = b.at ? G7.h(bx, bz) : g, top = y0 + b.top * sc * sy;
        if (three && fin(top) && top < gb + 0.2) continue;
        const t5 = cls === 'tree' ? treeRec327(K[1], x, y0, z, yaw, sc, sy, r) : null;
        if (t5) { t5.out5 = mdl; t5.i5 = mdl.list.length / 5 - 1; }
        solid.push({ t5, x: bx, z: bz, r, low: three ? cls === 'log' : cls === 'rock' && sc * 1.1 < 1.35, tree: cls === 'tree', rock: cls === 'rock', top: fin(top) ? Math.max(top, gb + 0.2) : NaN });
      }
    }
    return true;
  }
  const sceneProp = (name) => { let hit = null; scene.traverse((o) => { if (!hit && o.name === name && !o.isInstancedMesh && !o.userData.outer297) hit = o; }); return hit; };
  const stand = (src, x, z, yaw, sc, sink = 0) => {
    const o = src.clone(true);
    o.name = 'outer297-' + src.name; o.userData.outer297 = true;
    o.position.set(x, G7.h(x, z) - sink, z); o.rotation.set(0, yaw, 0); o.scale.setScalar(sc); o.visible = true;
    o.traverse((m) => { m.matrixAutoUpdate = true; m.userData.outer297 = true; });
    places.add(o);
    return o;
  };
  const pending = [];
  let pendT = 0, pendN = 0;
  function later(dt) {
    if (!pending.length || pendN > 8) return;
    pendT += dt;
    if (pendT < 1.5) return;
    pendT = 0; pendN++;
    for (let i = pending.length - 1; i >= 0; i--) {
      const p = pending[i], src = sceneProp(p.name);
      if (!src) continue;
      stand(src, p.x, p.z, p.yaw, src.scale.x || 1, p.kind === 'boat' ? 0.1 : 0.05);
      pending.splice(i, 1);
      if (stat.missing) stat.missing = stat.missing.filter((k) => pending.some((q) => q.kind === k));
    }
  }
  const tones = (mdl) => {
    if (!LK || !LK.rel || !mdl.near[0] || !mdl.near[0].userData.g297) return;
    mdl.G = new Float32Array(mdl.n * 4);
    for (let i = 0; i < mdl.n; i++) {
      const a = clamp(Math.round((mdl.M[i * 16 + 12] - B.x0) / st), 0, NX - 1), b = clamp(Math.round((mdl.M[i * 16 + 14] - B.z0) / st), 0, NZ - 1), o = b * NX + a;
      footTone297(W9.subarray(o * 10, o * 10 + 10), LK.rel.moist[o] / 255, 0, LK.g);
      for (let c = 0; c < 4; c++) mdl.G[i * 4 + c] = LK.g[c];
    }
  };
  const as306 = ['', 1], row313 = [];
  const turf313 = (x, z) => { if (G7.turf) { const q8 = G7.turf(x, z); if (q8 > -1) return q8; } const a = Math.round((x - B.x0) / st), b = Math.round((z - B.z0) / st); if (a < 0 || b < 0 || a >= NX || b >= NZ || HD[b * NX + a] < SEA + 0.6 || G7.water(x, z).depth > 0.02) return 0; const w = (b * NX + a) * NC; return (W9[w + 4] + W9[w + 5] - W9[w + 7] * 2 - W9[w + 1] * 0.8) / 255; };
  function buildDress(heightAt) {
    const t0 = performance.now(); stat.ferns = stat.fernsDry = stat.thick = 0;
    for (const r of [...own5]) drop5(r);
    for (const mdl of models.values()) mdl.list = [];
    solid.length = 0; if (!host) RIDGES302.length = 0;
    while (places.children.length) places.remove(places.children[0]);
    layStacks();
    let n = 0;
    for (let cj = 0; cj < CZ; cj++) for (let ci = 0; ci < CX; ci++) {
      const list = L.scatter(ci, cj);
      for (const o of list) {
        if (o.thorn) { if (addInst(o.kind, o.x, o.z, o.yaw, o.scale)) n++; continue; }
        const g7 = LK && (o.cls === 'rock' || o.cls === 'cliff') ? L.gradeAt(o.x, o.z) : 0, k7 = !LK ? 1 : o.cls === 'cliff' || (o.cls === 'rock' && g7 > 1.1) ? 0 : o.cls === 'rock' ? (o.set ? 1 : heap297(o.x, o.z, g7)) : 1;
        if (k7 > 0 && o.cls === 'rock' && LK) {
          const sc = o.scale * k7 * KIT297[o.kind][2]; let lo = 1e9, hi = -1e9;
          for (let k = 0; k < 8; k++) { const v = G7.h(o.x + Math.cos(k * 0.785) * sc * 1.3, o.z + Math.sin(k * 0.785) * sc * 1.3); if (v < lo) lo = v; if (v > hi) hi = v; }
          if (hi - lo > 2.2 * sc) continue;
          let in7 = 1e9; for (let k = 0; k < 8; k++) in7 = Math.min(in7, G7.h(o.x + Math.cos(k * 0.785) * sc * 0.6, o.z + Math.sin(k * 0.785) * sc * 0.6));
          if (G7.h(o.x, o.z) - in7 > 0.5 * sc) continue;
        }
        if (!(k7 > 0)) continue;
        const mo = LK && LK.rel ? LK.rel.moist[clamp(Math.round((o.z - B.z0) / st), 0, NZ - 1) * NX + clamp(Math.round((o.x - B.x0) / st), 0, NX - 1)] / 255 : 1;
        kind306(o.kind, o.x, o.z, o.scale * k7, mo, as306); if (o.kind === 'Fern') stat[as306[0] === 'Fern' ? 'ferns' : 'fernsDry'] = (stat[as306[0] === 'Fern' ? 'ferns' : 'fernsDry'] || 0) + 1;
        if (thick.size && skip313(as306[0], o.x, o.z)) continue;
        if (thick.size) for (const [k3, x3, z3, a3, s3] of thicket313(as306[0], o.x, o.z, as306[1], mo, turf313, row313)) { const t3 = thick.get(k3); if (t3) { const sc = s3 * t3.k; t3.list.push(x3, G7.h(x3, z3) - (t3.sink + (DRY351.on && k3 === 'Fern' ? DRY351.fern : 0)) * sc, z3, a3, sc); stat.thick++; } }
        if (addInst(as306[0], o.x, o.z, o.yaw, as306[1])) n++;
      }
    }
    const missing = new Set();
    pending.length = 0;
    const prop = (kind, x, z, sc, yaw) => {
      if (KIT297[kind]) return addInst(kind, x, z, yaw, sc);
      const name = kind === 'hut' ? 'Hut227' : kind === 'shrine' ? 'Shrine227' : kind === 'boat' ? 'Boat248' : null;
      const src = name ? sceneProp(name) : null;
      if (src) { stand(src, x, z, yaw, src.scale.x || 1, kind === 'boat' ? -0.15 : 0.05); if (kind !== 'boat') solid.push({ x, z, r: kind === 'hut' ? 2.2 : 0.6, low: false, tree: true }); return true; }
      missing.add(kind);
      if (name) pending.push({ name, kind, x, z, yaw });
      if (kind === 'boat') return false;
      addInst('Boulder', x, z, yaw, 2.4); addInst('Pine', x + 2.2, z + 1.4, yaw, 1.25);
      return false;
    };
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    for (const o of L.landmarks) {
      const ps = o.props || [];
      for (const p of ps) prop(p.kind, o.x + (p.dx || 0), o.z + (p.dz || 0), Math.min(p.scale || 1, p.kind === 'Beech' ? 2.3 : 2.2), hash(o.x, o.z) * 6.283);
      if (!ps.length && o.kind !== 'stack') addInst('DeadSnag', o.x, o.z, 0, 1.6);
    }
    let marks = 0;
    for (const f of L.features || []) for (const p of f.props || []) if (prop(p.kind, p.x, p.z, p.scale || 1, hash(p.x, p.z) * 6.283)) marks++;
    stat.marks = marks;
    const dry = (x, z) => {
      for (let r = 0; r <= 12; r += 2) for (let k = 0; k < (r ? 12 : 1); k++) { const px = x + Math.cos(k * Math.PI / 6) * r, pz = z + Math.sin(k * Math.PI / 6) * r; if (!(G7.water(px, pz).depth > 0.02)) return [px, pz]; }
      return null;
    };
    for (const o of L.places) {
      const a = hash(o.x, o.z) * 6.283, k = o.use || o.kind, ps = o.props || [];
      const wet = G7.water(o.x, o.z).depth > 0.25;
      for (const p of ps) {
        const x = o.x + (p.dx || 0), z = o.z + (p.dz || 0);
        if (p.kind === 'boat') { prop('boat', x, z, 1, a); continue; }
        const q = dry(x, z);
        if (q) prop(p.kind, q[0], q[1], p.scale || 1, a);
      }
      if (wet || o.bare) continue;
      if (k === 'rope') addInst('Stones', o.x + 1.4, o.z + 0.9, a, 1.2);
      else if (k === 'rest') addInst('Boulder', o.x - 1.2, o.z - 3.6, a, 1.5);
      else if (k === 'find') { if (o.reach !== 'hand') addInst('Boulder', o.x + 3.0, o.z + 2.2, a, 1.6); if (!ps.length) addInst('DeerBones', o.x - 0.9, o.z - 0.5, a, 1); }
      else if (k === 'animal') { if (o.animal !== 'seabird') { addInst('FallenLog', o.x + 0.9, o.z + 2.4, a, 1.1); addInst('Sapling', o.x - 1.8, o.z + 1.2, a, 1.3); addInst('Sapling', o.x - 0.6, o.z - 2.0, a + 1, 1.1); } }
      else if (k !== 'vantage') { for (const [dk, dx, dz, sc] of [['Boulder', -2.8, 1.6, 1.9], ['Stones', -1.5, -1.0, 1.3]]) if (!(G7.water(o.x + dx, o.z + dz).depth > 0.3)) addInst(dk, o.x + dx, o.z + dz, a, sc); }
    }
    for (const o of L.hunts) { const a = hash(o.x, o.z) * 6.283; addInst('DeadSnag', o.x + 2.5, o.z + 1.5, a, 1.5); addInst('Boulder', o.x - 2.2, o.z - 1.4, a, 2.0); }
    stat.missing = [...missing];
    let total = 0;
    for (const mdl of models.values()) {
      if (mdl.fixed) { mdl.n = mdl.fixed.length; mdl.M = new Float32Array(mdl.n * 16); mdl.fixed.forEach((m, i) => m.toArray(mdl.M, i * 16)); total += mdl.n; tones(mdl); continue; }
      const n2 = mdl.list.length / 5;
      mdl.n = n2;
      mdl.M = new Float32Array(mdl.n * 16);
      if (mdl.cls === 'tree') mdl.kAt = new Int16Array(mdl.n).fill(-1);
      for (let i = 0; i < mdl.n; i++) {
        const a = mdl.list[i * 5 + 3], sc = mdl.list[i * 5 + 4];
        m4.compose(p4.set(mdl.list[i * 5], mdl.list[i * 5 + 1], mdl.list[i * 5 + 2]), q4.setFromEuler(e4.set(0, a, 0)), s4.set(sc, sc * instSy(i, sc), sc));
        m4.toArray(mdl.M, i * 16);
      }
      total += mdl.n; tones(mdl);
    }
    stat.inst = total; stat.solid = solid.length;
    trees5 = lens ? solid.filter((s) => s.t5).map((s) => s.t5) : [];
    const lines = G7.thorn();
    let ti = 0, tc = 0; const all9 = P9 || thornFar ? new Float32Array((G7.thornCap || T.thornCap) * 16) : null;
    const col9 = all9 && EDGE362.on ? new Float32Array((G7.thornCap || T.thornCap) * 3) : null;
    const rows = [[-0.35, 1.25, 2.0, 2.7], [0.95, 1.45, 2.8, 3.5]];
    for (const [a, b] of lines) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
      rows.forEach(([off, gap, s0, s1], ri) => {
        for (let d = 0; d <= len && ti < (G7.thornCap || T.thornCap); d += gap) {
          const r1 = hash(d + ri * 7.1, a[0] + a[1]), r2 = hash(d * 1.7, ri + a[1]);
          const x = a[0] + ux * d + uz * off + (r1 - 0.5) * 0.3, z = a[1] + uz * d - ux * off + (r2 - 0.5) * 0.3, sc = s0 + (s1 - s0) * r1;
          const gAt = (a, b) => { const v = G7.own(a, b) ? G7.h(a, b) : heightAt(a, b); return fin(v) ? v : 0; }, g = gAt(x, z);
          q4.setFromEuler(e4.set(0, r2 * 6.283, 0));
          if (EDGE362.on) { const e9 = 0.7; n4.set(gAt(x - e9, z) - gAt(x + e9, z), 2 * e9, gAt(x, z - e9) - gAt(x, z + e9)).normalize(); if (n4.y < 0.9995) q4.premultiply(t4.setFromUnitVectors(up4, n4)); }
          m4.compose(p4.set(x, g - 0.1, z), q4, s4.set(sc, sc * 0.9, sc));
          for (const im of thorn) { im.setMatrixAt(ti, im.userData.ident297 ? m4 : m4.clone().multiply(im.userData.rel297)); }
          if (EDGE362.on) { const dk = 1 - outerK297(x); c4.setRGB(1 + (DRY362[0] - 1) * dk, 1 + (DRY362[1] - 1) * dk, 1 + (DRY362[2] - 1) * dk);
            if (THORN375.on) c4.multiplyScalar(1 + (THORN375.tone[0] + (THORN375.tone[1] - THORN375.tone[0]) * r2 - 1) * thornDry375(x));
            for (const im of thorn) im.setColorAt(ti, c4); if (thornFar) for (const im of thornFar) im.setColorAt(ti, c4); if (col9) c4.toArray(col9, ti * 3); }
          if (all9) m4.toArray(all9, ti * 16);
          ti++;
        }
      });
      for (let d = 0; d <= len && tc < thornSlots.length; d += OUT297.thorn.gap) { const c = thornSlots[tc++]; c.x = a[0] + ux * d; c.z = a[1] + uz * d; c.r = OUT297.thorn.r; }
    }
    for (let i = tc; i < thornSlots.length; i++) { thornSlots[i].x = 1e7 + i * 10; thornSlots[i].z = 2e7; thornSlots[i].r = 0.01; }
    for (const im of thorn) { im.count = ti; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    if (all9) { thorn9 = all9.slice(0, ti * 16); tint9 = col9 ? col9.slice(0, ti * 3) : null; }
    if (thornFar) for (const im of thornFar) { im.count = 0; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
    stat.thorn = ti; stat.thornCols = tc;
    stat.scatterMs = Math.round(performance.now() - t0);
    bin.x = 1e9; col.x = 1e9;
  }
  const CULL329 = { on: !(typeof location !== 'undefined' && /[?&]cull329=0\b/.test(location.search)), margin: 0.42, turn: 0.3, all: 26 };
  const VIEW = { on: false, x: 0, z: 1, px: 0, pz: 0, c: -1, yaw: 9, half: 0 }, dir7 = new THREE.Vector3();
  function look329(camera) {
    if (!CULL329.on || !camera || !camera.isPerspectiveCamera) return false;
    camera.getWorldDirection(dir7);
    const l = Math.hypot(dir7.x, dir7.z), yaw = Math.atan2(dir7.x, dir7.z), half = Math.min(Math.PI, Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + CULL329.margin + 1.3 * Math.abs(Math.asin(clamp(dir7.y, -1, 1))));
    let dy = Math.abs(yaw - VIEW.yaw); if (dy > Math.PI) dy = Math.abs(2 * Math.PI - dy);
    if (VIEW.on && dy < CULL329.turn && half < VIEW.half + 0.1) return false;
    VIEW.on = true; VIEW.yaw = yaw; VIEW.half = half; VIEW.x = l > 1e-4 ? dir7.x / l : 0; VIEW.z = l > 1e-4 ? dir7.z / l : 1; VIEW.px = camera.position.x; VIEW.pz = camera.position.z; VIEW.c = Math.cos(half);
    return true;
  }
  const bin = { x: 1e9, z: 1e9, t: 0 }, col = { x: 1e9, z: 1e9 };
  const tmpM = new THREE.Matrix4(), tmpI = new THREE.Matrix4();
  const OWN327 = { r: 11, far: 13, n: 14, every: 0.1 };
  let trees5 = [], own5 = new Set(), tOwn5 = 0;
  const free5 = new Map();
  const standIn5 = (mdl) => {
    const F = free5.get(mdl) || free5.set(mdl, []).get(mdl);
    if (F.length) return F.pop();
    return mdl.near.map((im) => {
      const m = new THREE.Mesh(im.geometry, im.material);
      m.name = 'outer297-own'; m.matrixAutoUpdate = false; m.castShadow = im.castShadow; m.receiveShadow = true; m.visible = false;
      if (im.customDepthMaterial) m.customDepthMaterial = im.customDepthMaterial;
      m.userData.rel297 = im.userData.rel297; m.userData.bark5 = !/Needles|Leaves/.test([im.material].flat()[0].name || '');
      dress.add(m);
      return m;
    });
  };
  function put5(mdl, i, away) {
    if (away) (mdl.own5 || (mdl.own5 = new Set())).add(i); else mdl.own5.delete(i);
    const k = mdl.kAt ? mdl.kAt[i] : -1;
    if (k < 0) return false;
    for (const im of mdl.near) {
      const A = im.instanceMatrix.array;
      if (away) A.fill(0, k * 16, k * 16 + 16);
      else { tmpI.fromArray(mdl.M, i * 16); tmpM.multiplyMatrices(tmpI, im.userData.rel297).toArray(A, k * 16); }
      im.instanceMatrix.needsUpdate = true;
    }
    return true;
  }
  function drop5(r) {
    lens.off(r);
    const all = r.all5;
    for (const m of all) { m.visible = false; m.material = m.userData.mat || m.material; }
    free5.get(r.out5).push(all); r.all5 = null; r.trunk = []; r.leaves = [];
    own5.delete(r);
    return put5(r.out5, r.i5, false);
  }
  function take5(r) {
    const all = r.all5 = standIn5(r.out5);
    tmpI.fromArray(r.e);
    for (const m of all) { m.matrix.multiplyMatrices(tmpI, m.userData.rel297); m.matrixWorld.copy(m.matrix); m.matrixWorldNeedsUpdate = true; m.visible = true; }
    r.trunk = all.filter((m) => m.userData.bark5); r.leaves = all.filter((m) => !m.userData.bark5);
    own5.add(r); lens.on(r);
    return put5(r.out5, r.i5, true);
  }
  function near5(fx, fz) {
    if (!lens) return;
    let ok = true;
    const want = [];
    for (let i = 0; i < trees5.length; i++) {
      const r = trees5[i], dx = r.x - fx, dz = r.z - fz, d2 = dx * dx + dz * dz, R = own5.has(r) ? OWN327.far : OWN327.r;
      if (d2 < R * R) want.push([d2, r]);
    }
    if (want.length > OWN327.n) { want.sort((p, q) => p[0] - q[0]); want.length = OWN327.n; }
    const keep = new Set(want.map((w) => w[1]));
    for (const r of [...own5]) if (!keep.has(r)) ok = drop5(r) && ok;
    for (const r of keep) if (!own5.has(r)) ok = take5(r) && ok;
    if (!ok) rebin(bin.x < 1e8 ? bin.x : fx, bin.z < 1e8 ? bin.z : fz);
  }
  function rebin(fx, fz) {
    const tR = performance.now();
    bin.x = fx; bin.z = fz; bin.t = 0;
    for (const mdl of models.values()) {
      const R = mdl.cls === 'thick' ? (P9 ? P9.thick : MEADOW313.reach) : T.reach[mdl.cls], sight = G7.sight ? G7.sight(fx, fz) : 1e9, rn2 = R[0] * R[0], rf2 = Math.min(R[1], sight) ** 2, M = mdl.M;
      let nn = 0, nf = 0, nc = 0; const card = mdl.card, capC = card ? card[0].instanceMatrix.count : 0, rc2 = card ? cardD7 * cardD7 : 1e18;
      const capN = mdl.near[0] ? mdl.near[0].instanceMatrix.count : 0, capF = mdl.far[0] ? mdl.far[0].instanceMatrix.count : 0;
      for (let i = 0; i < mdl.n; i++) {
        const dx = M[i * 16 + 12] - fx, dz = M[i * 16 + 14] - fz, d2 = dx * dx + dz * dz;
        if (d2 > rf2 || (G7.skip && G7.skip(mdl.cls, M[i * 16 + 12], M[i * 16 + 14], fx, fz))) {
          if (mdl.kAt) mdl.kAt[i] = -1; continue; }
        const own = mdl.own5 !== undefined && mdl.own5.has(i);
        const near = own || (d2 < rn2 && nn < capN - (mdl.own5 ? OWN327.n : 0));
        if (!near && VIEW.on) { const vx = M[i * 16 + 12] - VIEW.px, vz = M[i * 16 + 14] - VIEW.pz, d = Math.sqrt(vx * vx + vz * vz); if (d > CULL329.all && vx * VIEW.x + vz * VIEW.z < d * VIEW.c) { if (mdl.kAt) mdl.kAt[i] = -1; continue; } }
        const c9 = !near && d2 > rc2, set = near ? mdl.near : c9 ? card : mdl.far, k = near ? nn++ : c9 ? (nc < capC ? nc++ : -1) : nf < capF ? nf++ : -1;
        if (mdl.kAt) mdl.kAt[i] = near ? k : -1;
        if (k < 0) continue;
        for (let q = 0; q < set.length; q++) {
          const im = set[q], A = im.instanceMatrix.array;
          if (own) { A.fill(0, k * 16, k * 16 + 16); continue; }
          if (im.userData.g297 && mdl.G) { const g = im.userData.g297.array; for (let c = 0; c < 4; c++) g[k * 4 + c] = mdl.G[i * 4 + c]; }
          if (im.userData.ident297) { for (let c = 0; c < 16; c++) A[k * 16 + c] = M[i * 16 + c]; } else { tmpI.fromArray(M, i * 16); tmpM.multiplyMatrices(tmpI, im.userData.rel297).toArray(A, k * 16); }
        }
      }
      for (const [set, n] of card ? [[mdl.near, nn], [mdl.far, nf], [card, nc]] : [[mdl.near, nn], [mdl.far, nf]]) for (const im of set) {
        im.count = n; if (!n) continue;
        for (const [at, q] of [[im.instanceMatrix, 16], [im.userData.g297, 4]]) if (at) { at.clearUpdateRanges(); at.addUpdateRange(0, n * q); at.needsUpdate = true; }
      }
    }
    if (thorn9 && thorn.length) {
      const R5 = thornFar ? (P9 ? THORN375.phone : THORN375.reach) : null;
      let n = 0, nf = 0; const r2 = R5 ? R5[1] * R5[1] : P9.thorn * P9.thorn, rn2 = R5 ? R5[0] * R5[0] : 1e18;
      for (let i = 0; i < thorn9.length; i += 16) {
        const dx = thorn9[i + 12] - fx, dz = thorn9[i + 14] - fz, d2 = dx * dx + dz * dz; if (d2 > r2) continue;
        const set = d2 < rn2 ? thorn : thornFar, k = d2 < rn2 ? n++ : nf++;
        tmpI.fromArray(thorn9, i);
        for (const im of set) if (im.userData.ident297) tmpI.toArray(im.instanceMatrix.array, k * 16); else tmpM.multiplyMatrices(tmpI, im.userData.rel297).toArray(im.instanceMatrix.array, k * 16);
        if (tint9) for (const im of set) if (im.instanceColor) { const o = (i >> 4) * 3, C = im.instanceColor.array; C[k * 3] = tint9[o]; C[k * 3 + 1] = tint9[o + 1]; C[k * 3 + 2] = tint9[o + 2]; }
      }
      for (const im of thorn) { im.count = n; im.instanceMatrix.needsUpdate = true; if (tint9 && im.instanceColor) im.instanceColor.needsUpdate = true; }
      if (thornFar) for (const im of thornFar) { im.count = nf; im.instanceMatrix.needsUpdate = true; if (tint9 && im.instanceColor) im.instanceColor.needsUpdate = true; }
      stat.thornNear = n; stat.thornFar = nf;
    }
    { let a = 0, b = 0, c = 0; for (const mdl of models.values()) if (mdl.cls === 'tree') { a += mdl.near[0] ? mdl.near[0].count : 0; b += mdl.far[0] ? mdl.far[0].count : 0; c += mdl.card ? mdl.card[0].count : 0; } stat.trees7 = [a, b, c]; }
    stat.rebins++; stat.rebinMs = performance.now() - tR; if (stat.rebinMs > stat.rebinWorst) stat.rebinWorst = stat.rebinMs;
  }
  function retarget(fx, fz) {
    const tC = performance.now();
    col.x = fx; col.z = fz;
    const R2 = T.cols.r * T.cols.r, near = [];
    for (let i = 0; i < solid.length; i++) { const s = solid[i], dx = s.x - fx, dz = s.z - fz, d2 = dx * dx + dz * dz; if (d2 < R2) near.push([d2, s]); }
    if (near.length > slots.length) { near.sort((a, b) => a[0] - b[0]); near.length = slots.length; }
    for (let i = 0; i < slots.length; i++) aimSlot297(slots[i], i < near.length ? near[i][1] : null, i);
    stat.colsUsed = near.length; stat.retargets++;
    bump();
    stat.retargetMs = performance.now() - tC; if (stat.retargetMs > stat.retargetWorst) stat.retargetWorst = stat.retargetMs;
  }
  let share313 = null;
  if (LK) {
    LK.tufts = tufts297({ scene, low, heightAt: G7.h, own: host ? G7.own : undefined, live: G7.live, share: share313 = (x, z, out) => {
      out[0] = 0; out[1] = 0;
      if (G7.share && G7.share(x, z, out)) return;
      if (!W9 || !B) return;
      const a = Math.round((x - B.x0) / st), b = Math.round((z - B.z0) / st);
      if (a < 0 || b < 0 || a >= NX || b >= NZ) return;
      const o = b * NX + a, w = o * NC, Q = LK.rel, ny2 = 1 - (Q.nx[o] * Q.nx[o] + Q.nz[o] * Q.nz[o]) / 1.024e9;
      out[1] = Q.moist[o] / 255; out[2] = Q.nx[o] / 32000; out[3] = Q.nz[o] / 32000;
      if (ny2 < 0.62 || HD[o] < SEA + 0.5) return;
      const s = (c) => W9[w + c] / 255;
      out[0] = clamp((s(4) - 0.25) * 1.9 - s(7) * 2 - s(9) * 1.2, 0, 1) * G7.tuftK(x, z);
      if (DRY351.on && s(1) > 0.2) { const d5 = clamp((s(1) - 0.2) * 1.8, 0, 1) * DRY351.tuft * turf351(x, z, out[1], s(3), Math.sqrt(ny2)) * clamp(1 - s(7) * 2 - s(9) * 1.2, 0, 1) * G7.tuftK(x, z) * sstep(1.3, 3.4, HD[o] - SEA); if (d5 > out[0]) out[0] = d5; }
      if (out[0] > 0 && G7.water(x, z).depth > 0.02) out[0] = 0;
    } });
    if (LK.tufts) for (const m of LK.tufts.meshes) group.add(m);
    if (DRY351.on && assets.props) {
      const q5 = [0, 0, 0, 0], S5 = { rock: 0, bed: 0, beach: 0, trail: 0 }, RK = LOOK297.rock, SH = LOOK297.shingle, CO = LOOK297.cobble, X5 = LOOK297.desertX;
      const src = ['BoulderSlab', 'BoulderGranite', 'Rock'].map((n) => partsOf(assets.props.getObjectByName(n + 'Far') || assets.props.getObjectByName(n))[0]).filter(Boolean).map((p) => p.mesh.geometry);
      LK.stones = stones351({ group, src, U: LK.U, low, heightAt: G7.h, live: G7.live || ((x) => x > OUT297.x0 - DRY351.stone.r), place: (x, z, out) => {
        out[0] = 0; if (!W9 || !B || !(G7.own ? G7.own(x, z) : true) || (G7.share && G7.share(x, z, q5))) return;
        const a = Math.round((x - B.x0) / st), b = Math.round((z - B.z0) / st); if (a < 0 || b < 0 || a >= NX || b >= NZ) return;
        const o = b * NX + a, w = o * NC, Q = LK.rel, nx = Q.nx[o] / 32000, nz = Q.nz[o] / 32000, ny = Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)), mo = Q.moist[o] / 255;
        if (ny < 0.74) return;
        S5.rock = W9[w + 1] / 255; S5.bed = W9[w + 3] / 255; S5.beach = W9[w + 6] / 255; S5.trail = W9[w + 7] / 255;
        stone351(S5, S5.rock > 0.2 ? turf351(x, z, mo, S5.bed, ny) : 0, out); if (!(out[0] > 0.004)) return;
        out[0] *= G7.tuftK(x, z); if (G7.water(x, z).depth > 0.2) { out[0] = 0; return; }
        const k = sstep(0.3, 0.6, mo), d = G7 === HOST297 ? sstep(X5[0], X5[1], x) : 1, sh = sstep(0.1, 0.35, S5.beach); let l = 0;
        for (let i = 0; i < 3; i++) { out[4 + i] = RK.desert[i] + (RK.inland[i] + (RK.coast[i] - RK.inland[i]) * k - RK.desert[i]) * d; l += out[4 + i] * [0.2126, 0.7152, 0.0722][i]; }
        for (let i = 0; i < 3; i++) { const r = (l + (out[4 + i] - l) * 0.5) * 1.1, c = (CO[i] + (SH[i] - CO[i]) * sh) * 1.15; out[4 + i] = r + (c - r) * out[3]; }
        out[7] = nx; out[8] = nz;
      } });
    }
  }
  const sh314 = [0, 0, 0, 0];
  function tall313(x, z) {
    if (!MEADOW313.on || !share313 || !G7.own(x, z)) return 0;
    const D = MEADOW313.stand; share313(x, z, sh314);
    return sh314[0] * sstep(D.from, D.full, patch313(x, z)) * sstep(D.damp, D.damp + 0.25, sh314[1]);
  }
  function shareAt(x, z, out) {
    if (!W9 || !B || !LK || !LK.rel) return false;
    const o = clamp(Math.round((z - B.z0) / st), 0, NZ - 1) * NX + clamp(Math.round((x - B.x0) / st), 0, NX - 1), w = o * NC;
    out[0] = W9[w + 4] / 255; out[1] = W9[w + 5] / 255; out[2] = W9[w + 7] / 255; out[3] = W9[w + 1] / 255; out[4] = LK.rel.moist[o] / 255;
    return true;
  }
  let heightAtRef = null;
  function rebuild(heightAt = heightAtRef) {
    heightAtRef = heightAt;
    const t0 = performance.now();
    L = G7.land(); S = G7.store(); B = L.bounds; st = L.step; N = S.N; NX = S.nx; NZ = S.nz; CX = S.cx; CZ = S.cz;
    G7.build();
    drownStacks();
    UD = null; if (G7.under) { const u = new Float32Array(NX * NZ); let any = 0; for (let j = 0, o = 0; j < NZ; j++) for (let i = 0; i < NX; i++, o++) { const v = G7.under(B.x0 + i * st, B.z0 + j * st); if (v > 0) { u[o] = v; any = 1; } } if (any) UD = u; }
    if (LK) LK.rel = relief297(HD, NX, NZ, st, S.bio, S.fac, G7.beyond ? (i, j) => G7.h(B.x0 + i * st, B.z0 + j * st) : null);
    if (LK) LK.pick = RIM352.on ? T.lv.map((s) => (s > 1 ? rims352(HD, NX, NZ, s, N, LK.rel.wall) : null)) : null;
    let raw = new Uint8Array(NX * NZ * NC);
    for (let i = 0; i < NX * NZ; i++) { const m = S.mat[i] * NC; for (let c = 0; c < NC; c++) raw[i * NC + c] = WTab[m + c] * 255; }
    for (const o of drowned) for (let c = 0; c < NC; c++) raw[o * NC + c] = WTab[MAT.seabed * NC + c] * 255;
    const row = new Uint16Array(NX * NC);
    for (let pass = LK ? 0 : 1; pass < 2; pass++) {
    W9 = new Uint8Array(NX * NZ * NC);
    for (let j = 0; j < NZ; j++) {
      const j0 = Math.max(0, j - 1), j1 = Math.min(NZ - 1, j + 1);
      for (let i = 0; i < NX * NC; i++) row[i] = raw[j0 * NX * NC + i] + raw[j * NX * NC + i] + raw[j1 * NX * NC + i];
      for (let i = 0; i < NX; i++) {
        const a = Math.max(0, i - 1) * NC, b = i * NC, c2 = Math.min(NX - 1, i + 1) * NC, o = (j * NX + i) * NC;
        for (let c = 0; c < NC; c++) W9[o + c] = (row[a + c] + row[b + c] + row[c2 + c]) / 9;
      }
    }
    raw = W9; }
    seamW = new Float32Array(NZ * 6);
    const lk = [0, 0, 0, 0], xs = OUT297.x0;
    for (let j = 0; j < (G7.blend > 0 ? NZ : 0); j++) {
      const z = B.z0 + j * st;
      landK291(xs, z, lk);
      const pan = Math.max(panK281(xs, z), panK291(xs, z), lk[1]);
      seamW[j * 6] = pan; seamW[j * 6 + 1] = lk[0]; seamW[j * 6 + 2] = lk[2]; seamW[j * 6 + 3] = lk[3];
      seamW[j * 6 + 4] = 1 - Math.max(sstep(0, 1, rimDes291(xs, z, true)), lk[0], lk[3] * 0.7);
    }
    if (F356) F356.clear(chunks);
    for (const c of chunks) if (c.mesh) { c.mesh.visible = false; pools[c.cur].push(c.mesh); c.mesh = null; }
    chunks.length = 0;
    for (let cj = 0; cj < CZ; cj++) for (let ci = 0; ci < CX; ci++) chunks.push({ ci, cj, x0: B.x0 + ci * 64, z0: B.z0 + cj * 64, cur: 3, want: 3, mesh: null, lo: 0, hi: 0, d: 0 });
    for (const w of wide) {
      const A = w.g.attributes, tp = w.tp;
      for (let k = 0; k < chunks.length; k++) { const c = chunks[k], r = fill(c.ci, c.cj, w.lv, A.position.array, A.normal.array, A.aSand.array, A.aLand291.array, A.aOut297.array, k * tp.tot, A.aLk297 && A.aLk297.array); c.lo = r[0]; c.hi = r[1]; }
      touch(w.g); w.dirty = true;
    }
    buildWater();
    if (heightAt && !host) buildCurtain(heightAt);
    buildDress(heightAt || (() => 0));
    relist();
    if (LK && LK.tufts) LK.tufts.clear();
    if (LK && LK.stones) LK.stones.clear();
    stat.buildMs = Math.round(performance.now() - t0);
    stat.seed = L.seed; stat.attempt = L.attempt;
  }
  function relist() {
    for (const w of wide) {
      if (!w.dirty) continue;
      w.dirty = false;
      const I = w.g.index.array, src = w.tp.idx, len = src.length;
      let o = 0;
      for (let k = 0; k < chunks.length; k++) {
        if (chunks[k].cur !== w.lv) continue;
        const base = k * w.tp.tot;
        for (let i = 0; i < len; i++) I[o + i] = src[i] + base;
        if (LK) { const c = chunks[k], t7 = c.turn || (c.turn = []); turnIndex297(I, t7[w.lv] || (t7[w.lv] = turned297(HD, NX, c.ci * N, c.cj * N, w.tp.s, w.tp.n, LK.pick && LK.pick[w.lv])), w.tp.n, o, base); }
        o += len;
      }
      w.g.setDrawRange(0, o);
      w.g.index.needsUpdate = true;
      w.m.userData.tris297 = o / 3;
      stat.relist++;
    }
  }
  function setLevel(c, lv) {
    if (c.cur === lv) return true;
    let mesh = null;
    if (lv < 2) {
      mesh = pools[lv].pop();
      if (!mesh) return false;
      const A = mesh.geometry.attributes;
      const r = fill(c.ci, c.cj, lv, A.position.array, A.normal.array, A.aSand.array, A.aLand291.array, A.aOut297.array, 0, A.aLk297 && A.aLk297.array);
      touch(mesh.geometry);
      if (LK) { const I = mesh.geometry.index, t7 = c.turn || (c.turn = []); I.array.set(topo[lv].idx); turnIndex297(I.array, t7[lv] || (t7[lv] = turned297(HD, NX, c.ci * N, c.cj * N, topo[lv].s, topo[lv].n, LK.pick && LK.pick[lv])), topo[lv].n); I.needsUpdate = true; }
      const bs = mesh.geometry.boundingSphere;
      bs.center.set(c.x0 + 32, (r[0] + r[1]) / 2 - T.skirt[lv] / 2, c.z0 + 32); bs.radius = Math.hypot(46, (r[1] - r[0]) / 2 + T.skirt[lv] + 3);
      mesh.visible = true;
      stat.fills++;
    }
    if (F356 && c.cur === 0) F356.left(c);
    if (c.mesh) { c.mesh.visible = false; pools[c.cur].push(c.mesh); c.mesh = null; }
    if (c.cur >= 2) wide[c.cur - 2].dirty = true;
    if (lv >= 2) wide[lv - 2].dirty = true;
    c.cur = lv; c.mesh = mesh; if (F356 && lv === 0) F356.filled(c);
    return true;
  }
  const wantOf = (c, d) => {
    const F = T.far, h = 1 + T.hyst;
    let lv = d < F[0] ? 0 : d < F[1] ? 1 : d < F[2] ? 2 : 3;
    if (lv > c.cur && d < F[c.cur] * h) lv = c.cur;
    return lv;
  };
  const order = [];
  function stream(fx, fz, sync = false) {
    const t0 = performance.now();
    order.length = 0;
    for (let k = 0; k < chunks.length; k++) {
      const c = chunks[k], dx = Math.max(c.x0 - fx, 0, fx - c.x0 - 64), dz = Math.max(c.z0 - fz, 0, fz - c.z0 - 64);
      c.d = Math.hypot(dx, dz); c.want = wantOf(c, c.d);
      if (c.want !== c.cur) order.push(c);
    }
    if (order.length) {
      order.sort((a, b) => a.d - b.d);
      for (const c of order) if (c.want > c.cur) setLevel(c, c.want);
      for (const c of order) {
        if (c.want >= c.cur) continue;
        if (!sync && c.want < 2 && performance.now() - t0 > T.ms) break;
        if (!setLevel(c, c.want) && c.want === 0 && c.cur > 1) setLevel(c, 1);
      }
      relist();
    }
    if (F356) F356.frame(chunks, order.length > 0);
    const ms = performance.now() - t0;
    stat.lastMs = ms; if (!sync && ms > stat.worstMs) stat.worstMs = ms;
    stat.queue = order.length;
  }
  let far0 = 0, farNow = 0, tW = 0, kE = 0, teeth = -1, teethDes = 0;
  function frame(dt, focus, camera, sc) {
    if (!L || !focus) return 0;
    const k = G7.k(focus.x, focus.z), near = G7.near(focus.x, focus.z);
    group.visible = near;
    kE += (k - kE) * Math.min(1, (dt > 0 ? dt : 0.016) * 1.5);
    if (!host) { const u = DES283_U.uDes283; if (u.value !== teeth) teethDes = u.value; teeth = Math.max(teethDes, kE); u.value = teeth; }
    tW += dt > 0 ? dt : 0.016; UW.uT297.value = tW % 3600;
    if (!near) return 0;
    if (sc && sc.fog) {
      if (k > 0.002) { sc.fog.near += (clamp(sc.fog.near * 2.4, 40, 90) - sc.fog.near) * k; sc.fog.far += (clamp(sc.fog.far * 5, 300, 640) - sc.fog.far) * k; }
      UW.uSky297.value.copy(sc.fog.color);
    }
    if (camera) {
      const A9 = AIR359.on && !host;
      if (A9) far0 = AIR359.lens; else if (!far0) far0 = camera.far;
      const want = far0 + (G7.far - far0) * G7.farK(focus.x, focus.z);
      if (Math.abs(want - (A9 ? camera.far : farNow)) > 0.5) { farNow = want; camera.far = want; camera.updateProjectionMatrix(); }
    }
    stream(focus.x, focus.z);
    if (LK && LK.tufts) LK.tufts.frame(camera);
    if (LK && LK.stones) LK.stones.frame(camera);
    later(dt > 0 ? dt : 0.016);
    bin.t += dt > 0 ? dt : 0.016;
    if (trees5.length) { tOwn5 += dt > 0 ? dt : 0.016; if (tOwn5 > OWN327.every) { tOwn5 = 0; near5(focus.x, focus.z); } }
    if (look329(camera) || (bin.t > T.rebin.every && Math.hypot(focus.x - bin.x, focus.z - bin.z) > T.rebin.moved)) rebin(focus.x, focus.z);
    if (!(TREE295.at && TREE295.at.out5) && Math.hypot(focus.x - col.x, focus.z - col.z) > T.cols.moved) retarget(focus.x, focus.z);
    return k;
  }
  function readout(camera) {
    const lv = [0, 0, 0, 0];
    let tris = 0, draws = 0;
    for (const c of chunks) lv[c.cur]++;
    for (const c of chunks) if (c.mesh) { tris += c.mesh.userData.tris297; draws++; }
    for (const w of wide) { tris += w.m.userData.tris297 || 0; draws++; }
    let inst = 0, idraws = 0;
    const kit = {}; for (const [key, mdl] of models) { for (const im of mdl.near.concat(mdl.far)) if (im.count) { idraws++; inst += im.count; } const tr = (im) => (im ? (im.geometry.index ? im.geometry.index.count : im.geometry.attributes.position.count) / 3 : 0); kit[key] = [mdl.n, mdl.near[0] ? mdl.near[0].count : 0, mdl.far[0] ? mdl.far[0].count : 0, mdl.near.reduce((q, im) => q + tr(im), 0), mdl.far.reduce((q, im) => q + tr(im), 0)]; }
    return { ...(host ? {} : readout297()), ...stat, face356: F356 && F356.stat, look297: LK && { relief: LK.rel && Math.round(LK.rel.ms), walls: LK.rel && LK.rel.walls, photos: LK.U.found, tufts: LK.tufts && LK.tufts.stat, stones: LK.stones && LK.stones.stat }, level: lv, tris, draws, inst, idraws, kit, pools: pools.map((p) => p.length), programs: renderer ? renderer.info.programs.length : 0, far: camera ? camera.far : farNow };
  }
  function holes() { let n = 0; for (let k = 0; k < chunks.length; k++) { const c = chunks[k]; if (c.cur < 2 && !(c.mesh && c.mesh.visible)) n++; } return n + (chunks.length === CX * CZ ? 0 : 1); }
  function stand361() {
    const out = [], b = new THREE.Vector3();
    for (const [key, mdl] of models) {
      if (mdl.cls !== 'tree' || !mdl.near[0]) continue;
      let hi = 0; for (const im of mdl.near) { if (!im.geometry.boundingBox) im.geometry.computeBoundingBox(); im.geometry.boundingBox.getSize(b); hi = Math.max(hi, b.y * Math.hypot(im.userData.rel297.elements[4], im.userData.rel297.elements[5], im.userData.rel297.elements[6])); }
      for (let i = 0; i < mdl.list.length / 5; i++) { const q = i * 5, sc = mdl.list[q + 4]; out.push([mdl.list[q], mdl.list[q + 1], mdl.list[q + 2], mdl.list[q + 3], hi * sc * instSy(i, sc), /Pine|Snag|Sapling/.test(key)]); }
    }
    return out;
  }
  return { stand361, missing356: () => (F356 ? F356.missing(chunks) : null), group, water297: waterGroup, uniforms: UW, photos: LK && LK.U, ground: gmat, shareAt, rebuild, tall313, frame, stream, rebin, retarget, readout, holes, stat, material: gmat, water: wmat, land: () => L, trees327: () => solid.filter((s) => s.t5).map((s) => s.t5), own327: () => own5 };
}
