import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {
  VALLEY, valleyGrid, valleyHeight, valleyDepth, valleyWaterLevel, valleySurface, VSTEP, ROUTE, NPCS, OUTCROPS, SIGNPOST, CAIRN, ARENA,
  SPAWN_ZONES, polyDist, valleyLedgeX, valleyLedgeH, valleyReachNear, valleyShore, valleyGrassK, LOOK191D,
  GROUND195D, valleyTerraceK, valleyBarTuftK,
  GROUND200D, valleyBarZone, valleyLeeAdd, valleyWallDist,
  GROUND204D, valleyClear204,
  NUSHI211W,
} from './valley-data.js';
import { JOIN385 } from './valley-data.js';
import { WAY386, dustGL386, gain386 } from './way386.js';
import { WIDE281 } from './wide281.js';
import { SEA329 } from './sea329.js';
import { SOUTH361 } from './south361.js';
import { createNpcs, createDialogue } from './npc.js';
import { AREA227, AREA227_NPC } from './area227-data.js';
import { pastBasin230 } from './qa230.js';
import { sfx, STEP164 } from './audio.js';
import { heightAt } from './world.js';
import { WX_UNIFORMS } from './weather.js';
import { AO } from './post.js';
import { SKY49_UNIFORMS } from './sky.js';
import { PHONE362 } from './phone362.js';
import { QUALITY } from './quality.js';
import { look228Gorge, look228Key } from './look228.js';
import { LOOK235 } from './look235.js';
import { SWIM238 } from './swim238.js';
import { GORGE251 } from './gorge251.js';
import { load251, dressValley251, pushGlsl251 } from './gorge251-view.js';
import { HEAD348 } from './head348.js';
import { LEDGE387, build387 } from './ledge387.js';
import { ridgeSide373 } from './ridge373.js';
import { PERF252 } from './perf252.js';
import { PERF253 } from './perf253.js';
import { cull253, still253 } from './perf253-view.js';
import { LOAD381 } from './load381.js';
import { load252, build252 } from './perf252-view.js';
import { LOOK242, drawn242, passMax242, gapFree242 } from './look242.js';
import { REACH240 } from './reach240.js';
import { treeRec327 } from './tree327.js';
import { bakeWater254, patchWater254 } from './river254-water.js';
import { RIVER254 } from './river254.js';
export const V164 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('valley164') === '0'),
  chunk: 24.5, cull: { on: 6, off: 12 }, forestOff: { past: 10, hyst: 8 },
  mineR: 2.3, signR: 2.4, ripple: { every: 0.3, n: 6, life: 2.2 },
  rocks: { tries: 420, max: 110, seed: 16411 }, rim: { n: 70, seed: 16431 },
  water: { shallow: [0.27, 0.33, 0.27], deep: [0.022, 0.065, 0.06], foam: [0.72, 0.76, 0.74], sky: 0.85 },
};
Object.assign(V164.water, { absorb: [0.75, 0.34, 0.45], scat: [0.022, 0.05, 0.046], wall: [0.34, 0.37, 0.3], foamR: 0.7 });
Object.assign(V164.water, { fill: 0.2, wall: [0.44, 0.47, 0.4] });
V164.cliff = { step: 3.8, minH: 2.6, sink: 0.45, lean: 0.07, w: [1.0, 1.3], seed: 17101 };
Object.assign(V164.cliff, { w: [1.12, 1.4], yawJ: 0.12 });
Object.assign(V164.cliff, { w: [1.25, 1.6] });
V164.vale = { z: [106, 152], tries: 900, seed: 17111 };
export const LOOK186 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('look186') === '0'),
  kinds: [['Pine', 0.5], ['Broadleaf', 0.42], ['Birch', 0.08]], trees: 24, sc: [0.95, 1.45],
  wakeN: 24, stone: [0.4, 0.41, 0.44],
  bend: [1.8, 0.5],
};
export const NPC219 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('npc219') === '0'),
};
const HD219_HEAD = `uniform vec3 uHd219P;
uniform vec4 uHd219W;
uniform vec2 uHd219R;
float hd219w(vec3 p) {
  float h = length(p.xz - uHd219P.xz);
  return (1.0 - smoothstep(uHd219W.x, uHd219W.y, h)) * smoothstep(uHd219P.y + uHd219W.z, uHd219P.y + uHd219W.w, p.y);
}
vec3 hd219r(vec3 v, float w) {
  float b = uHd219R.y * w, cb = cos(b), sb = sin(b);
  v = vec3(v.x, v.y * cb - v.z * sb, v.y * sb + v.z * cb);
  float a = uHd219R.x * w, ca = cos(a), sa = sin(a);
  return vec3(v.x * ca + v.z * sa, v.y, -v.x * sa + v.z * ca);
}
`;
function hd219Compile(sh) {
  const u = this.userData.hd219;
  if (!u) return;
  sh.uniforms.uHd219P = u.P; sh.uniforms.uHd219W = u.W; sh.uniforms.uHd219R = u.R;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + HD219_HEAD)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nfloat hd219 = hd219w(position);\nobjectNormal = hd219r(objectNormal, hd219);')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = uHd219P + hd219r(transformed - uHd219P, hd219);');
}
const hd219Key = () => 'hd219';
function hd219Tick() {
  const u = this.material && this.material.userData.hd219, hd = this.userData.hd219Head;
  if (!u || !hd) return;
  const y = hd.rotation.y, x = hd.rotation.x;
  u.R.value.set(Number.isFinite(y) ? y : 0, Number.isFinite(x) ? x : 0);
}
function headTurn219(fig) {
  let head = null;
  fig.traverse((o) => { if (!head && o.userData && o.userData.npcHead && Array.isArray(o.userData.h219)) head = o; });
  if (!head) return null;
  fig.updateMatrixWorld(true);
  const wp = head.getWorldPosition(new THREE.Vector3()), w = head.userData.h219;
  fig.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const m = o.material.clone();
    m.name = (o.material.name || 'Npc') + ' (hd219)';
    m.userData.hd219 = { P: { value: o.worldToLocal(wp.clone()) }, W: { value: new THREE.Vector4(+w[0] || 0.1, +w[1] || 0.18, +w[2] || -0.04, +w[3] || 0.07) }, R: { value: new THREE.Vector2(0, 0) } };
    m.onBeforeCompile = hd219Compile;
    m.customProgramCacheKey = hd219Key;
    o.material = m;
    o.userData.hd219Head = head;
    o.onBeforeRender = hd219Tick;
  });
  return head;
}
export const LOOK189 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('look189') === '0'),
  plants: [420, 300, 34, 16], bars: { tries: 2600, max: 260, seed: 18911 }, lip: { tries: 2400, max: 220, seed: 18921 },
  aoBias: 0.008, hillFog: [35, 115],
  waterSun: 0.06,
};
export const LOOK191 = {
  on: LOOK189.on && !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('look191') === '0'),
  path: { cell: [2.4, 1.5], share: 0.42 }, mud: [0.56, 0.68],
  bars: { cluster: 0.55, sat: [1, 4], big: [1.1, 1.9] },
  stone: [0.5, 0.48, 0.45], stoneJ: 0.14,
  warm: 0.014, warmMirror: 0.35,
  ring: 0.55,
  low: false,
};
export const WATER194 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('water194') === '0'),
  rip: [0.08, 0.048, 0.018], speed: [0.6, 0.9, 1.1], still: 0.3,
  lens: 0.32, lensD: [0.04, 0.7], caus: [3.2, 1.4], bedFill: 0.9,
  fresFar: [8, 40, 0.6], fill: 0.18,
  foam: [0.26, 0.24], lace: 0.92, streak: 0.12, glint: [0.2, 10],
  stone: [0.27, 0.27, 0.28],
  ring: { top: 0.12, fade: [-0.02, 0.11], tint: 0.9 },
};
const FIX208 = { on: !(typeof location !== 'undefined' && /[?&]fix208=0/.test(location.search)), rainBump: 0.9 };
export const SHELF209 = {
  on: !(typeof location !== 'undefined' && /[?&]shelf209=0/.test(location.search)),
  fill: { k: 0.3, sun: 0.0, low: 1.3, sat: 0.25, tint: [1.0, 1.0, 0.6], dir: [-0.97, 0.24, 0.0], dirK: 0.55, lit: [0.05, 0.3],
    z: [160, 172, 252, 262], x: [7, 10], h: [2.0, 3.5, 10.5, 12.5] },
  lip: { drop: [1.5, 3.0], rise: [1.0, 2.2] },
  bushNear: 7,
};
export const LIGHT211 = {
  on: !(typeof location !== 'undefined' && /[?&]light211=0/.test(location.search)),
  sun: 1.0, sunLow: 0.9,
  ford: { bounce: 0.06, sheen: 0.18, web: 0.5, floor: 0.3 },
};
if (SHELF209.on && !THREE.ShaderChunk.lights_fragment_end.includes('NO_SHELF209')) {
  const F = SHELF209.fill, f = (v) => (+v).toFixed(3), W = VALLEY.water;
  const lowQ = typeof location !== 'undefined' && QUALITY.level === 'low';
  const sun211 = LIGHT211.on ? (lowQ ? LIGHT211.sunLow : LIGHT211.sun) : F.sun;
  const dl = Math.hypot(...F.dir) || 1;
  THREE.ShaderChunk.lights_fragment_end += `
#ifndef NO_SHELF209
#if NUM_DIR_LIGHTS > 0
{ // SHELF209 the far wall's warm light on the shelf in shade (valley.js SHELF209.fill)
  vec3 s9P = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
  float s9H = s9P.y - (${f(W.w0)} - ${f(W.slope)} * clamp(s9P.z - ${f(W.from)}, 0.0, ${f(W.len)}));
  float s9Z = smoothstep(${f(F.z[0])}, ${f(F.z[1])}, s9P.z) * (1.0 - smoothstep(${f(F.z[2])}, ${f(F.z[3])}, s9P.z)) * smoothstep(${f(F.x[0])}, ${f(F.x[1])}, s9P.x)
    * smoothstep(${f(F.h[0])}, ${f(F.h[1])}, s9H) * (1.0 - smoothstep(${f(F.h[2])}, ${f(F.h[3])}, s9H));
  if (s9Z > 0.001) {
    vec3 s9S = directionalLights[0].color;
    float s9Dk = smoothstep(0.6, 0.9, clamp((s9S.r - s9S.b) / max(s9S.r, 1e-3), 0.0, 1.0));
    float s9Alb = max(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), 1e-3);
    float s9Sh = 1.0 - smoothstep(${f(F.lit[0])}, ${f(F.lit[1])}, dot(reflectedLight.directDiffuse, vec3(0.3, 0.59, 0.11)) / s9Alb);
    vec3 s9N = (vec4(normal, 0.0) * viewMatrix).xyz;
    float s9D = mix(${f(1 - F.dirK)}, 1.0, clamp(0.5 + 0.5 * dot(s9N, vec3(${F.dir.map((v) => f(v / dl)).join(', ')})), 0.0, 1.0));
    vec3 s9C = mix(vec3(dot(s9S, vec3(0.3, 0.59, 0.11))), s9S, ${f(F.sat)}) * vec3(${F.tint.map(f).join(', ')});
    vec3 s9Add = s9Z * s9Sh * mix(${f(sun211)}, 1.0, s9Dk) * ${f(F.k * (lowQ ? F.low : 1))} * s9D * s9C * BRDF_Lambert(diffuseColor.rgb);
    if (all(greaterThanEqual(s9Add, vec3(0.0))) && all(lessThan(s9Add, vec3(1e4)))) reflectedLight.indirectDiffuse += s9Add;
  }
}
#endif
#endif
`;
}
export const WATER204 = {
  on: WATER194.on && !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('water204') === '0'),
  dusk: { sheen: 0.0, skyWarm: 0.1, rock: 0.7, wall: 0.02, bounce: 0.0, clear: 0.35 },
  lowGain: 1.3, low: false,
  glint: { cell: 2.6, spot: [0.8, 0.93], drift: 0.35, cap: 0.3, pool: 0.5 },
  flow: { cell: [1.6, 2.2], speed: 0.95, mirror: 0.3, body: 0.15, web: 0.8, lens: 0.36, caus: 1.4, streak: 0.16, rip: 1.3 },
  stone: [0.5, 0.48, 0.46], stoneTop: 2.2,
};
export const FLOW209 = {
  on: WATER204.on && !(typeof location !== 'undefined' && /[?&]flow209=0/.test(location.search)),
  wave: { cell: [0.85, 2.4], speed: 1.05, slope: 0.1 },
  fine: { cell: [2.2, 5.5], speed: 1.25, slope: 0.035 },
  lens: 0.5,
  fleck: { cell: 1.5, cell2: 0.62, share: 0.3, r: [0.04, 0.09], speed: 1.0, foam: 0.9, grain: 18 },
  mirror: 0.45, body: 0.22,
};
export const FORD211 = {
  on: FLOW209.on && !(typeof location !== 'undefined' && /[?&]ford211=0/.test(location.search)),
  slope: 1.5, lens: 1.6, trough: 3.0, web: 1.5, dim: 2.3, caus: 1.0, mirror: 2.8, duskMirror: 1.8, body: 3.4, str: 1.5, speed: 1.25, floor: 0.3,
};
export const GROUND195 = {
  on: GROUND195D.on && LOOK191.on,
  lair: [27, 208, 9.5], lookout: 4.6,
  debris: { tries: 1800, max: 120, seed: 19511 }, footPlants: 0.55,
  terrace: { ferns: 150, bushes: 70, wood: 14, rocks: 16, seed: 19521 },
};
export const GROUND200 = {
  on: GROUND195.on && GROUND200D.on,
  boulders: { tries: 7000, max: 110, size: [0.9, 2.5], sink: [0.22, 0.42], sat: [2, 5], route: 2.7, seed: 20011 },
  logs: { n: 22, len: [1.6, 3.8], seed: 20021 },
  pebbles: { n: 150, size: [0.1, 0.32], seed: 20031 },
  lee: { share: 0.75, seed: 20041 },
  terrace: { pad: 0.35, ferns: 110, bushes: 55, wood: 12, rocks: 8, lairFern: 26, seed: 20051 },
};
export const GROUND204 = {
  on: GROUND200.on && GROUND204D.on,
  shrinkMax: 0.45, grassPast: 50,
};
const WOB191_GLSL = (() => {
  const W = LOOK191D.wob, f = (v) => (+v).toFixed(3);
  return `((${f(W[0])} * sin(wp.z * ${f(W[1])} + wp.x * ${f(W[2])}) + ${f(W[3])} * sin(wp.z * ${f(W[4])} + ${f(W[5])})) * smoothstep(${f(LOOK191D.wobZ[0])}, ${f(LOOK191D.wobZ[1])}, wp.z))`;
})();
V164.rimNear = { n: 90, seed: 17121 };
const GATHER176_ON = !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('gather176') === '0');
const CAM343 = !(typeof location !== 'undefined' && /[?&]cam343=0\b/.test(location.search));
const ground343 = (x, z) => (CAM343 ? heightAt(x, z) : valleyHeight(x, z));
export const CAM174 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('cam174') === '0'),
  pad: 0.08, hard: 0.1, box: null, n: 0, hardLen: 1e9,
  dm: null, dmN: 48, dmM: 32, dmG: null,
  dms: null, stride: 14,
};
function camRock(D, mx, my, mz, pz) {
  const G = D.G;
  if (!(mx >= G[0] && mx < G[1] && my >= G[2] && my < G[3] && mz > G[4])) return false;
  const i = Math.floor((mx - G[0]) / (G[1] - G[0]) * CAM174.dmN), j = Math.floor((my - G[2]) / (G[3] - G[2]) * CAM174.dmM);
  return mz < D.dm[j * CAM174.dmN + i] + pz;
}
function camBoxes(ox, oy, oz, dx, dy, dz, maxLen) {
  const B = CAM174.box, P = CAM174.pad, Hd = CAM174.hard;
  let soft = 1e9, hard = 1e9;
  if (!B || !CAM174.dms) { CAM174.hardLen = hard; return soft; }
  for (let i = 0, k = 0; i < CAM174.n; i++, k += CAM174.stride) {
    const cx = B[k + 10] - ox, cz = B[k + 11] - oz, r = B[k + 12] + P;
    const t = Math.max(0, Math.min(maxLen, cx * dx + cz * dz)), ex = cx - dx * t, ez = cz - dz * t;
    if (ex * ex + ez * ez > r * r) continue;
    const c = B[k + 3], s = B[k + 4], cl = B[k + 5], sl = B[k + 6], kx = B[k + 7], ky = B[k + 8], kz = B[k + 9];
    const fx = ox - B[k], fy = oy - B[k + 1], fz = oz - B[k + 2];
    const lx = fx * c - fz * s, bz = fx * s + fz * c, ly = fy * cl - bz * sl, lz = fy * sl + bz * cl;
    const vx = dx * c - dz * s, vb = dx * s + dz * c, vy = dy * cl - vb * sl, vz = dy * sl + vb * cl;
    const mx = lx / kx, my = ly / ky, mz = lz / kz, ux = vx / kx, uy = vy / ky, uz = vz / kz;
    const D = CAM174.dms[B[k + 13]] || CAM174.dms[0];
    if (camRock(D, mx, my, mz, 0)) continue;
    for (let pass = 0; pass < 2; pass++) {
      let pz = (pass ? Hd : P) / kz;
      if (camRock(D, mx, my, mz, pz)) pz = 0;
      const best = pass ? hard : soft, step = 0.15;
      let prev = 0, hit = -1;
      for (let q = step; q < Math.min(maxLen, best) + step; q += step) {
        const qq = Math.min(q, maxLen);
        if (camRock(D, mx + ux * qq, my + uy * qq, mz + uz * qq, pz)) { hit = qq; break; }
        prev = qq;
        if (qq >= maxLen) break;
      }
      if (hit < 0) continue;
      let a = prev, b = hit;
      for (let n = 0; n < 4; n++) { const m = (a + b) / 2; if (camRock(D, mx + ux * m, my + uy * m, mz + uz * m, pz)) b = m; else a = m; }
      if (pass) hard = Math.min(hard, a); else soft = Math.min(soft, a);
    }
  }
  CAM174.hardLen = hard;
  return soft;
}
export const ROCK236 = { tested: 0, marched: 0, deep: 0.6, deepN: 0 };
function pen236(D, mx, my, mz) {
  const G = D.G;
  if (!(mx >= G[0] && mx < G[1] && my >= G[2] && my < G[3] && mz > G[4])) return -1;
  const i = Math.floor((mx - G[0]) / (G[1] - G[0]) * CAM174.dmN), j = Math.floor((my - G[2]) / (G[3] - G[2]) * CAM174.dmM);
  const v = D.dm[j * CAM174.dmN + i] - mz;
  return v > 0 ? v : -1;
}
function pieceLocal236(k, x, y, z, out) {
  const B = CAM174.box;
  const c = B[k + 3], s = B[k + 4], cl = B[k + 5], sl = B[k + 6];
  const lx = x * c - z * s, bz = x * s + z * c, ly = y * cl - bz * sl, lz = y * sl + bz * cl;
  out[0] = lx / B[k + 7]; out[1] = ly / B[k + 8]; out[2] = lz / B[k + 9];
}
const lo236 = [0, 0, 0], lv236 = [0, 0, 0];
export function rockSeg236(ox, oy, oz, ex, ey, ez, pad) {
  const B = CAM174.box;
  if (!B || !CAM174.dms || !Number.isFinite(ox + oy + oz + ex + ey + ez + pad)) return 1;
  const L = Math.hypot(ex, ey, ez);
  if (!(L > 1e-4)) return 1;
  const gl2 = ex * ex + ez * ez;
  let best = 1;
  for (let i = 0, k = 0; i < CAM174.n; i++, k += CAM174.stride) {
    const cx = B[k + 10] - ox, cz = B[k + 11] - oz, r = B[k + 12] + pad;
    const u = gl2 > 1e-8 ? Math.max(0, Math.min(1, (cx * ex + cz * ez) / gl2)) : 0;
    const qx = cx - ex * u, qz = cz - ez * u;
    if (qx * qx + qz * qz > r * r) continue;
    ROCK236.tested++;
    const D = CAM174.dms[B[k + 13]] || CAM174.dms[0];
    pieceLocal236(k, ox - B[k], oy - B[k + 1], oz - B[k + 2], lo236);
    pieceLocal236(k, ex, ey, ez, lv236);
    if (camRock(D, lo236[0], lo236[1], lo236[2], 0)) {
      if (!(pen236(D, lo236[0], lo236[1], lo236[2]) * Math.abs(B[k + 9]) > ROCK236.deep)) continue;
      ROCK236.deepN++;
      const n = Math.max(2, Math.ceil(L * best / 0.12));
      if (LOOK242.on) {
        const pz2 = pad / Math.abs(B[k + 9]);
        let out = 0, prev = 0, hit = -1;
        for (let j = 1; j <= n; j++) {
          const f = best * j / n, in0 = camRock(D, lo236[0] + lv236[0] * f, lo236[1] + lv236[1] * f, lo236[2] + lv236[2] * f, out ? pz2 : 0);
          if (!out) { if (!in0) { out = f; prev = f; } continue; }
          if (in0) { hit = f; break; }
          prev = f;
        }
        if (out && hit > 0 && prev < best) best = prev;
        continue;
      }
      for (let j = 1; j <= n; j++) {
        const f = best * j / n;
        if (!camRock(D, lo236[0] + lv236[0] * f, lo236[1] + lv236[1] * f, lo236[2] + lv236[2] * f, 0)) { best = Math.max(0, f - 1 / n * best); break; }
      }
      continue;
    }
    const pz = pad / Math.abs(B[k + 9]);
    const n = Math.max(2, Math.ceil(L * best / 0.12));
    let prev = 0, hit = -1;
    ROCK236.marched++;
    for (let j = 1; j <= n; j++) {
      const f = best * j / n;
      if (camRock(D, lo236[0] + lv236[0] * f, lo236[1] + lv236[1] * f, lo236[2] + lv236[2] * f, pz)) { hit = f; break; }
      prev = f;
    }
    if (hit < 0) continue;
    let a = prev, b = hit;
    for (let q = 0; q < 4; q++) { const m = (a + b) / 2; if (camRock(D, lo236[0] + lv236[0] * m, lo236[1] + lv236[1] * m, lo236[2] + lv236[2] * m, pz)) b = m; else a = m; }
    if (a < best) best = a;
  }
  return best;
}
export function inRock236(x, y, z, pad) {
  const B = CAM174.box;
  if (!B || !CAM174.dms || !Number.isFinite(x + y + z + pad)) return false;
  for (let i = 0, k = 0; i < CAM174.n; i++, k += CAM174.stride) {
    const cx = B[k + 10] - x, cz = B[k + 11] - z, r = B[k + 12] + pad;
    if (cx * cx + cz * cz > r * r) continue;
    pieceLocal236(k, x - B[k], y - B[k + 1], z - B[k + 2], lo236);
    if (camRock(CAM174.dms[B[k + 13]] || CAM174.dms[0], lo236[0], lo236[1], lo236[2], pad / Math.abs(B[k + 9]))) return true;
  }
  return false;
}
const AT387 = [0.3, 0.95, 1.6];
export function rockOut387(x, y, z, r, out) {
  const B = CAM174.box;
  let best = 0;
  out[0] = 0; out[1] = 0;
  if (!B || !CAM174.dms || !Number.isFinite(x + y + z + r)) return false;
  for (let i = 0, k = 0; i < CAM174.n; i++, k += CAM174.stride) {
    const cx = B[k + 10] - x, cz = B[k + 11] - z, R = B[k + 12] + r;
    if (cx * cx + cz * cz > R * R) continue;
    const D = CAM174.dms[B[k + 13]] || CAM174.dms[0], G = D.G;
    for (let q = 0; q < 3; q++) {
      pieceLocal236(k, x - B[k], y + AT387[q] - B[k + 1], z - B[k + 2], lo236);
      const mx = lo236[0], my = lo236[1];
      if (!(mx >= G[0] && mx < G[1] && my >= G[2] && my < G[3])) continue;
      const f = D.dm[Math.floor((my - G[2]) / (G[3] - G[2]) * CAM174.dmM) * CAM174.dmN + Math.floor((mx - G[0]) / (G[1] - G[0]) * CAM174.dmN)];
      if (!(f > -1e8)) continue;
      const p = ((f - lo236[2]) * Math.abs(B[k + 9]) + r) / Math.max(0.2, B[k + 5]);
      if (p > best && p < 3) { best = p; out[0] = B[k + 4] * p; out[1] = B[k + 3] * p; }
    }
  }
  return best > 0.01;
}
const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
async function loadOptional(name) {
  try {
    const res = await fetch(`assets/models/${name}.glb?optional=1`);
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    const gltf = await new GLTFLoader().parseAsync(buf, 'assets/models/');
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      for (const m of [o.material].flat()) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[k]) m[k].anisotropy = 8;
    });
    return gltf.scene;
  } catch (e) {
    console.info('[valley] optional model ' + name + ' not used: ' + (e && e.message));
    return null;
  }
}
function fitted(src, size, { byHeight = false, mat = null } = {}) {
  const g = new THREE.Group();
  const c = src.clone(true);
  c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.visible = true;
  if (mat) c.traverse((o) => { if (o.isMesh) o.material = mat; });
  g.add(c);
  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g), s = box.getSize(new THREE.Vector3());
  const k = size / Math.max(1e-4, byHeight ? s.y : Math.max(s.x, s.z));
  c.scale.setScalar(k);
  c.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  g.userData.h = s.y * k;
  return g;
}
const firstMaterial = (o) => { let m = null; o.traverse((c) => { if (!m && c.isMesh) m = [c.material].flat()[0]; }); return m; };
const CLIFF186_GLSL = '(uC186T.z * smoothstep(uC186T.x * 0.66, uC186T.x, abs(position.x)) + uC186T.w * smoothstep(uC186T.y * 0.9, uC186T.y, position.y))';
const cliffBend186 = (x, y, t) => (t ? t[2] * sstep(t[0] * 0.66, t[0], Math.abs(x)) + t[3] * sstep(t[1] * 0.9, t[1], y) : 0);
const BUG340V = !(typeof location !== 'undefined' && /[?&]bug340=0\b/.test(location.search));
const TOP340_GL = `
{ // BUG340 the piece's top seen from above
  vec3 n340 = normalize(cross(dFdx(v7Wp), dFdy(v7Wp)));
  float g340 = (1.0 - smoothstep(0.3, 0.62, abs(dot(n340, normalize(cameraPosition - v7Wp))))) * smoothstep(-0.12, 0.12, n340.y); // (BUG340 a face seen along it)
  float k340 = v340Top * max(max(smoothstep(0.1, 0.42, n340.y), g340), v340Back) * smoothstep(0.25, 1.5, cameraPosition.y - v7Wp.y); // (BUG340 up, along, or its back)
  if (k340 > 0.002) {
    float m1 = v7n(v7Wp.xz * 0.55 + 3.1), m2 = v7n(v7Wp.xz * 1.9 + 7.7), m3 = v7n(v7Wp.xz * 0.17 + 1.3);
#ifdef USE_MAP
    vec3 t340 = texture2D(map, v7Wp.xz * 0.23 + vec2(0.31, 0.17)).rgb;
#else
    vec3 t340 = diffuseColor.rgb;
#endif
    float l340 = dot(t340, vec3(0.3, 0.55, 0.15));
    vec3 c340 = mix(vec3(l340), t340, 0.45) * vec3(0.6, 0.58, 0.54);
    c340 = mix(c340, vec3(0.1, 0.078, 0.055) * (0.75 + 0.5 * m2), smoothstep(0.42, 0.68, m1 * 0.7 + m3 * 0.3) * 0.8);
    c340 = mix(c340, vec3(0.066, 0.08, 0.034) * (0.75 + 0.5 * m1), smoothstep(0.52, 0.74, m2 * 0.5 + m3 * 0.5) * 0.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, c340, k340);
    roughnessFactor = mix(roughnessFactor, 0.97, k340);
  }
}`; 
function wetBase(m, seam = 0, foot = 0, tap = null) {
  if (!m || !m.isMeshStandardMaterial || m.userData.v171wet) return;
  m.userData.v171wet = true;
  const W = VALLEY.water, prev = m.onBeforeCompile, footU = { value: Number.isFinite(foot) ? foot : 0 };
  const tapU = tap && tap.every(Number.isFinite) ? { value: new THREE.Vector4(...tap) } : null;
  const TOP340 = BUG340V && seam > 0 && !!tapU;
  m.onBeforeCompile = function (sh, r) {
    prev.call(this, sh, r);
    if (seam > 0) sh.uniforms.uC184Foot = footU;
    if (tapU) {
      sh.uniforms.uC186T = tapU;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uC186T;' + (TOP340 ? '\nvarying float v340Top;\nvarying float v340Back;' : ''))
        .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.z -= ${CLIFF186_GLSL};` + (TOP340 ? '\nv340Top = smoothstep(uC186T.y * 0.76, uC186T.y * 0.9, position.y);\nv340Back = smoothstep(0.2, 0.6, -objectNormal.z);' : '')); 
    }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 v7Wp;\nvarying float v7Side;\nvarying float v7Hb;${seam > 0 ? '\nuniform float uC184Foot;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
v7Side = ${seam > 0 ? `smoothstep(${(seam * 0.62).toFixed(3)}, ${(seam * 0.82).toFixed(3)}, abs(position.x)) * smoothstep(0.6, 0.92, abs(normal.x))` : '0.0'};
{ vec4 v7w = vec4(transformed, 1.0), v7u = vec4(0.0, transformed.y${seam > 0 ? ' - uC184Foot' : ''}, 0.0, 0.0);
#ifdef USE_INSTANCING
  v7w = instanceMatrix * v7w; v7u = instanceMatrix * v7u;
#endif
  v7Wp = (modelMatrix * v7w).xyz; v7Hb = (modelMatrix * v7u).y - ${V164.cliff.sink.toFixed(2)}; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 v7Wp;\nvarying float v7Side;\nvarying float v7Hb;' + (TOP340 ? '\nvarying float v340Top;\nvarying float v340Back;' : '') + '\nfloat v7h(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }\nfloat v7n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(v7h(i), v7h(i + vec2(1.0, 0.0)), f.x), mix(v7h(i + vec2(0.0, 1.0)), v7h(i + 1.0), f.x), f.y); }')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
{ float wl = ${W.w0.toFixed(3)} - ${W.slope.toFixed(4)} * clamp(v7Wp.z - ${W.from.toFixed(1)}, 0.0, ${W.len.toFixed(1)});
  float dh = v7Wp.y - wl, nz = v7n(v7Wp.xz * 3.0 + v7Wp.y * 2.0);
  float wet = (1.0 - smoothstep(0.03, 0.2 + 0.16 * nz, dh)) * step(121.0, v7Wp.z);
  diffuseColor.rgb *= mix(1.0, 0.52, wet);
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.86, 0.6), smoothstep(0.0, -0.12, dh) * step(121.0, v7Wp.z));
  roughnessFactor = mix(roughnessFactor, 0.22, wet);
  diffuseColor.rgb *= 1.0 - v7Side * (0.16 + 0.34 * v7n(vec2(v7Wp.y * 0.9, (v7Wp.x + v7Wp.z) * 0.3))); roughnessFactor = mix(roughnessFactor, 1.0, v7Side); }${seam > 0 ? `
{ // LOOK182 the wall as one rock: the end faces only a shaded joint broken along its height (was a flat 0.72: a
  // black band), the pieces' repeat broken by tone over tens of metres (grey shale, ochre sandstone, dark seepage
  // streaks down the face), and a dirty damp foot over the scree (grey-brown grit, darker, rougher), ragged
  float mac = v7n(v7Wp.xz * 0.045 + v7Wp.y * 0.02) * 0.6 + v7n(v7Wp.xz * 0.13 + 7.0) * 0.4;
  vec3 tone = mix(vec3(0.78, 0.8, 0.84), vec3(1.12, 1.0, 0.84), smoothstep(0.3, 0.7, mac));
  diffuseColor.rgb *= tone * (0.82 + 0.3 * v7n(vec2(v7Wp.x + v7Wp.z, v7Wp.y * 0.2) * 0.3));
  float sk = smoothstep(0.55, 0.85, v7n(vec2((v7Wp.x + v7Wp.z) * 0.7, 3.0))) * smoothstep(0.2, 0.7, v7n(vec2((v7Wp.x - v7Wp.z) * 2.1, v7Wp.y * 0.12)));
  diffuseColor.rgb *= 1.0 - 0.35 * sk;
  float foot = 1.0 - smoothstep(0.5, 1.6 + 0.9 * v7n(vec2((v7Wp.x + v7Wp.z) * 0.8, 1.0)), v7Hb);
  float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.78, 0.74, 0.66), foot * 0.75);
  diffuseColor.rgb *= 1.0 - 0.32 * foot;
  roughnessFactor = mix(roughnessFactor, 0.97, foot); }` : ''}${TOP340 ? TOP340_GL : ''}`); 
    if (seam > 0) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', GRAZE182);
  };
  m.customProgramCacheKey = () => 'valley171wetbase' + (seam > 0 ? 'seam' : '') + (tapU ? 'bend186' : '') + (TOP340 ? 'top340' : '');
  m.needsUpdate = true;
}
const riverStones = new Map();
function riverStone(m) {
  if (!LOOK186.on || !m || !m.isMeshStandardMaterial) return m;
  let c = riverStones.get(m);
  if (!c) {
    c = m.clone(); delete c.userData.v171wet;
    c.color.multiply(new THREE.Color(...(WATER204.on ? WATER204.stone : WATER194.on ? WATER194.stone : LOOK186.stone))); c.roughness = Math.min(c.roughness, WATER194.on ? 0.42 : 0.6);
    wetBase(c); riverStones.set(m, c);
    if (WATER204.on) stoneTop204(c);
  }
  return c;
}
function stoneTop204(c) {
  const W = VALLEY.water, prev = c.onBeforeCompile, key = c.customProgramCacheKey;
  c.onBeforeCompile = function (sh, r) {
    prev.call(this, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', `{
  float up4 = clamp(dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0);
  float wl4 = ${W.w0.toFixed(3)} - ${W.slope.toFixed(4)} * clamp(v7Wp.z - ${W.from.toFixed(1)}, 0.0, ${W.len.toFixed(1)});
  float top4 = smoothstep(0.45, 0.85, up4) * smoothstep(0.0, 0.05, v7Wp.y - wl4);
  diffuseColor.rgb *= 1.0 + ${(WATER204.stoneTop - 1).toFixed(2)} * top4;
  roughnessFactor = mix(roughnessFactor, max(roughnessFactor, 0.5), top4 * 0.6);
}
#include <lights_physical_fragment>`);
  };
  c.customProgramCacheKey = () => (typeof key === 'function' ? key.call(c) : '') + 'stone204';
  c.needsUpdate = true;
}
const granites191 = new Map();
const fract191 = (v) => (Number.isFinite(v) ? v - Math.floor(v) : 0);
function granite191(m, k) {
  if (!LOOK191.on || !m || !m.isMeshStandardMaterial) return m;
  const key = m.uuid + ':' + k;
  let c = granites191.get(key);
  if (!c) {
    c = m.clone(); delete c.userData.v171wet;
    c.name = (m.name || 'Rock') + ' (valley191)';
    const j = 1 + (k - 1) * LOOK191.stoneJ;
    c.color.multiply(new THREE.Color(LOOK191.stone[0] * j, LOOK191.stone[1] * j, LOOK191.stone[2] * j * (k === 2 ? 0.94 : 1)));
    wetBase(c); granites191.set(key, c);
  }
  return c;
}
function mossOlive191(m) {
  if (!LOOK191.on || !m || !m.isMeshStandardMaterial || m.userData.moss191) return;
  m.userData.moss191 = true;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = function (sh, r) {
    prev.call(this, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 c1 = diffuseColor.rgb;
  float l1 = dot(c1, vec3(0.3, 0.59, 0.11)), g1 = c1.g - max(c1.r, c1.b);
  float k1 = smoothstep(0.08, 0.3, g1 / max(l1, 0.02));
  diffuseColor.rgb = mix(c1, l1 * ${GROUND195.on ? 'vec3(1.04, 0.96, 0.68) * 0.7' : 'vec3(1.08, 1.0, 0.5) * 0.82'}, k1);${GROUND195.on ? ' // (GROUND195 a duller olive-brown)' : ''}
}`);
  };
  m.customProgramCacheKey = function () { return (key ? key.call(this) : '') + 'moss191'; };
  m.needsUpdate = true;
}
const ORE201 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ore201') === '0'),
  base: [0.085, 0.095, 0.118], metal: [0.35, 0.9], rough: [0.55, 0.22], flake: 0.93, glintCell: 0.95, glint: 0.09,
};
const f201 = (v) => v.toFixed(3);
function oreLook184(m, all, flake) {
  if (!m || !m.isMeshStandardMaterial || m.userData.c184ore) return;
  m.userData.c184ore = true;
  const u = { value: new THREE.Vector2(all, flake) }, prev = m.onBeforeCompile;
  m.onBeforeCompile = function (sh, r) {
    prev.call(this, sh, r);
    sh.uniforms.uC184Ore = u;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vC184P;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvC184P = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec2 uC184Ore;
varying vec3 vC184P;
float c184Ore = 0.0, c184Fl = 0.0;
float c184h(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 c = diffuseColor.rgb;
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float sat = (mx - mn) / max(mx, 1e-3);
  float warm = smoothstep(0.22, 0.55, sat) * smoothstep(-0.005, 0.02, c.r - c.b);
  c184Ore = max(warm, uC184Ore.x);
  // the flakes: one cell in a few, faded by the pixel's footprint
  vec3 gp = vC184P * uC184Ore.y;
  float fw = max(max(fwidth(gp.x), fwidth(gp.y)), fwidth(gp.z));
  c184Fl = step(${ORE201.on ? f201(ORE201.flake) : '0.9'}, c184h(floor(gp))) * (1.0 - smoothstep(0.35, 0.7, fw)) * c184Ore;
  // steel blue-grey, the crust's own light and dark kept (its darkest pits near black), a little lighter on a flake
  ${ORE201.on ? `vec3 hem = vec3(${ORE201.base.map(f201).join(', ')}) * (0.55 + 1.1 * clamp(l / 0.25, 0.0, 1.0)) * (1.0 + 0.15 * c184Fl);` : 'vec3 hem = vec3(0.105, 0.118, 0.142) * (0.45 + 2.2 * clamp(l / 0.2, 0.0, 1.0)) * (1.0 + 0.8 * c184Fl);'}
  diffuseColor.rgb = mix(c * vec3(0.9, 0.95, 1.04), hem, c184Ore);
}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
metalnessFactor = mix(metalnessFactor, mix(${ORE201.on ? ORE201.metal.map(f201).join(', ') : '0.62, 0.95'}, c184Fl), c184Ore);
roughnessFactor = mix(roughnessFactor, mix(${ORE201.on ? ORE201.rough.map(f201).join(', ') : '0.36, 0.12'}, c184Fl), c184Ore);`);
    if (GROUND195.on) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ // GROUND195 (QA193: the ledge's vein a dark grey blob in the wall's shadow) the ore's own faint blue-steel sheen and
  // coarser glints (3-4 cm cells, one in nine) that twinkle as the lens moves, lit by nothing: the vein reads from
  // the mining shot's 3 m in shade as the forest's carve does in sun
  vec3 gq5 = vC184P * uC184Ore.y * 0.9; // (director: 0.3 gave hand-sized white squares; specks)
  float fw5 = max(max(fwidth(gq5.x), fwidth(gq5.y)), fwidth(gq5.z));
  vec3 cid5 = floor(gq5), cf5 = fract(gq5) - 0.5;
  // (a point of light at a random spot in one cell in six, round, its size a third of the cell at most: no squares)
  vec3 cp5 = (vec3(c184h(cid5 + 11.0), c184h(cid5 + 23.0), c184h(cid5 + 37.0)) - 0.5) * 0.5;
  float r5 = length(cf5 - cp5) / max(0.08 + 0.1 * c184h(cid5 + 5.0), fw5 * 1.2);
  float on5 = step(${ORE201.on ? f201(ORE201.glintCell) : '0.9'}, c184h(cid5 + 7.0)) * (1.0 - smoothstep(0.35, 1.0, r5)) * (1.0 - smoothstep(0.5, 1.0, fw5));
  vec3 vd5 = normalize(vViewPosition);
  float tw5 = ${ORE201.on ? '0.7 + 0.3' : '0.3 + 0.7'} * smoothstep(0.6, 0.95, fract(c184h(cid5 + 3.0) * 7.0 + dot(vd5, vec3(2.3, 1.7, 3.1)) * 1.5));
  totalEmissiveRadiance += c184Ore * (${ORE201.on ? `vec3(0.62, 0.74, 1.0) * on5 * tw5 * ${f201(ORE201.glint)}` : 'vec3(0.014, 0.018, 0.026) + vec3(0.62, 0.74, 1.0) * on5 * tw5 * 0.3'});
}`);
  };
  m.customProgramCacheKey = () => 'valley184ore' + (GROUND195.on ? 'g195' : '') + (ORE201.on ? 'o201' : '');
  m.needsUpdate = true;
}
const GRAZE182 = THREE.ShaderChunk.lights_fragment_begin.split('directLight.color *= ( directLight.visible && receiveShadow )')
  .join('directLight.color *= smoothstep(0.03, 0.2, dot(nonPerturbedNormal, directLight.direction));\n\t\tdirectLight.color *= ( directLight.visible && receiveShadow )');
const GRAZE200 = GRAZE182.split('directLight.color *= smoothstep(0.03, 0.2, dot(nonPerturbedNormal, directLight.direction));')
  .join('directLight.color *= smoothstep(0.03, 0.2, dot(nonPerturbedNormal, directLight.direction)) * (1.0 - v2Rec);');
const GRAZE235 = GRAZE200.split('* (1.0 - v2Rec);').join('* (1.0 - v2Rec * (1.0 - clamp(uL235.w, 0.0, 1.0)));');
const L235U = { uL235: { value: new THREE.Vector4(...LOOK235.recess.k, LOOK235.recess.sun) }, uL235F: { value: new THREE.Vector3(...LOOK235.recess.floor) } };
if (LOOK235.on && typeof window !== 'undefined' && window.__look235) window.__look235.u = L235U;
const RECESS235 = LOOK235.on ? 'max(col * uL235.xyz, uL235F)' : 'col * vec3(0.3, 0.27, 0.23)';
const U242 = { uC242T: { value: null }, uC242: { value: new THREE.Vector4(0, ...LOOK242.face.gain) } };
const GLSL_NOISE = `
float v1Px = 0.01;
float v1bl(float f) { return 1.0 - smoothstep(0.07, 0.22, v1Px * f); }
float v1h(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 v1h2(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float v1n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(v1h(i), v1h(i + vec2(1.0, 0.0)), f.x), mix(v1h(i + vec2(0.0, 1.0)), v1h(i + vec2(1.0, 1.0)), f.x), f.y); }
float v1fbm(vec2 p) { return (0.5 * v1n(p) + 0.25 * v1n(p * 2.03 + 7.1) + 0.125 * v1n(p * 4.01 + 13.7) + 0.0625 * v1n(p * 8.1 + 3.3)) / 0.9375; }
// stones: x 0 in the gaps .. 1 on a stone, y the stone's own hash, z distance to its middle (cells)
vec3 v1peb(vec2 p) { vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 r = g + v1h2(i + g) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = v1h(i + g + 17.0); } else if (d < d2) d2 = d; }
  d1 = sqrt(d1); d2 = sqrt(d2); return vec3(smoothstep(0.0, 0.3, d2 - d1), id, d1); }
// VALLEY171 river stones: one layer of water-worn stones, each an ellipse of its own size, squash and turn; where two
// overlap the one more inside wins (lies on top). fill: share of the cells that hold a stone.
// x: the stone's normalised radius at p (< 1 on it), y its hash, z the second-nearest's (for the gap's shade)
vec3 v1stone(vec2 p, float fill) { vec2 i = floor(p), f = fract(p); float b = 9.0, b2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = i + g;
    float hs = v1h(o + 17.0); if (fract(hs * 5.31) > fill) continue;
    vec2 c = g + 0.15 + 0.7 * v1h2(o) - f; float a = hs * 6.2832, cs = cos(a), sn = sin(a);
    float rad = 0.36 + 0.26 * fract(hs * 7.7); vec2 q = vec2(cs * c.x + sn * c.y, -sn * c.x + cs * c.y) / (rad * vec2(1.0, 0.55 + 0.4 * fract(hs * 3.1)));
    float d = length(q); if (d < b) { b2 = b; b = d; id = hs; } else if (d < b2) b2 = d; }
  return vec3(b, id, b2); }
// a stone's albedo (linear) by its hash: blue-grey granite, slate, pale quartz, brown, ochre, speckled grey
vec3 v1stoneCol(float id) { float k = fract(id * 13.7);
  vec3 c = k < 0.3 ? vec3(0.08, 0.084, 0.088) : k < 0.5 ? vec3(0.045, 0.046, 0.048) : k < 0.6 ? vec3(0.145, 0.138, 0.125)
    : k < 0.72 ? vec3(0.09, 0.066, 0.048) : k < 0.78 ? vec3(0.11, 0.082, 0.052) : vec3(0.1, 0.096, 0.09);
  return c * (0.75 + 0.4 * fract(id * 29.3)); }
vec3 v1bump(vec3 nrm, vec3 sp, float h, float k) {
  vec3 dpx = dFdx(sp), dpy = dFdy(sp); float dhx = dFdx(h), dhy = dFdy(h);
  vec3 r1 = cross(dpy, nrm), r2 = cross(nrm, dpx); float det = dot(dpx, r1);
  if (abs(det) < 1e-12) return nrm;
  vec3 g = sign(det) * (dhx * r1 + dhy * r2) * k;
  float gl = length(g), lim = 1.4 * abs(det);
  if (gl > lim) g *= lim / gl;
  return normalize(abs(det) * nrm - g);
}
`;
function gravelTextures() {
  const N = 1024, T = 1.6, px = T / N, Hm = 0.05, r = rng(18211), n = PHONE362.on ? PHONE362.drawn.gravel : N;
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  const cA = mk(), cH = mk(), a = cA.getContext('2d'), h = cH.getContext('2d');
  if (n !== N) for (const c of [a, h]) c.scale(n / N, n / N);
  a.fillStyle = 'rgb(76,69,60)'; a.fillRect(0, 0, N, N);
  h.fillStyle = '#000'; h.fillRect(0, 0, N, N);
  const pal = [[100, 102, 106], [80, 82, 86], [128, 123, 115], [100, 91, 81], [108, 98, 84], [106, 102, 96], [90, 91, 90]];
  const stones = [];
  for (let i = 0; i < 2600; i++) {
    const k = r(), rad = i < 1700 ? 3 + r() * 6 : k < 0.75 ? 9 + r() * 16 : k < 0.96 ? 25 + r() * 15 : 40 + r() * 22;
    stones.push({ x: r() * N, y: r() * N, rad, sq: 0.55 + r() * 0.4, ang: r() * Math.PI, c: pal[Math.floor(r() * pal.length)], t: 0.8 + r() * 0.3, hk: 0.3 + r() * 0.2 });
  }
  stones.sort((p, q) => p.rad - q.rad);
  for (const s of stones) {
    const m = s.rad * 1.25, offs = [];
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) if (s.x + dx > -m && s.x + dx < N + m && s.y + dy > -m && s.y + dy < N + m) offs.push([dx, dy]);
    const [cr, cg, cb] = s.c.map((v) => Math.round(v * s.t * 0.88)), hv = Math.min(255, Math.round(s.rad * px * s.hk / Hm * 255));
    for (const [dx, dy] of offs) {
      for (const [ctx, pass] of [[a, 0], [a, 1], [h, 2]]) {
        ctx.save(); ctx.translate(s.x + dx, s.y + dy); ctx.rotate(s.ang); ctx.scale(1, s.sq);
        const R = pass === 0 ? s.rad * 1.18 : s.rad, gr = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        if (pass === 0) { gr.addColorStop(0.75, 'rgba(28,24,20,0.4)'); gr.addColorStop(1, 'rgba(28,24,20,0)'); }
        else if (pass === 1) { gr.addColorStop(0, `rgb(${Math.round(cr * 1.08)},${Math.round(cg * 1.08)},${Math.round(cb * 1.08)})`); gr.addColorStop(0.7, `rgb(${cr},${cg},${cb})`); gr.addColorStop(0.93, `rgb(${Math.round(cr * 0.82)},${Math.round(cg * 0.82)},${Math.round(cb * 0.82)})`); gr.addColorStop(1, `rgba(${Math.round(cr * 0.7)},${Math.round(cg * 0.7)},${Math.round(cb * 0.7)},0)`); }
        else { gr.addColorStop(0, `rgb(${hv},${hv},${hv})`); gr.addColorStop(0.5, `rgb(${Math.round(hv * 0.9)},${Math.round(hv * 0.9)},${Math.round(hv * 0.9)})`); gr.addColorStop(0.82, `rgb(${Math.round(hv * 0.55)},${Math.round(hv * 0.55)},${Math.round(hv * 0.55)})`); gr.addColorStop(1, 'rgb(0,0,0)'); }
        if (pass === 2) ctx.globalCompositeOperation = 'lighten';
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
  }
  const im = a.getImageData(0, 0, n, n), d = im.data, hd = h.getImageData(0, 0, n, n).data;
  for (let i = 0; i < d.length; i += 4) { const k = 0.9 + 0.2 * r(); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  a.putImageData(im, 0, 0);
  const sl = new Uint8Array(n * n * 4), at = (x, y) => hd[(((y + n) % n) * n + ((x + n) % n)) * 4];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4, k = Hm / 255 / (2 * T / n);
    const sx = (at(x + 1, y) - at(x - 1, y)) * k, sy = (at(x, y + 1) - at(x, y - 1)) * k;
    sl[o] = Math.max(0, Math.min(255, Math.round((0.5 + sx / 4) * 255)));
    sl[o + 1] = Math.max(0, Math.min(255, Math.round((0.5 + sy / 4) * 255)));
    sl[o + 2] = Math.round(r() * 255);
    sl[o + 3] = Math.min(255, at(x, y) * 6);
  }
  const albedo = new THREE.CanvasTexture(cA), slope = new THREE.DataTexture(sl, n, n, THREE.RGBAFormat);
  albedo.colorSpace = THREE.SRGBColorSpace;
  for (const t of [albedo, slope]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.anisotropy = 8; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; }
  return { albedo, slope };
}
function groundMaterial(assets) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 });
  mat.name = 'Valley Rock Ground';
  const gt = gravelTextures();
  const u = { uVFloor: { value: assets.floor }, uVEarth: { value: assets.earth || assets.floor }, uVGrav: { value: gt.albedo }, uVGravN: { value: gt.slope } };
  if (GROUND204.on) u.uV204Wet = WX_UNIFORMS.uWxWet;
  if (LOOK235.on) { u.uL235 = L235U.uL235; u.uL235F = L235U.uL235F; }
  const L242 = LOOK242.on && LOOK186.on && GROUND200.on, F242 = LOOK242.face, low242 = QUALITY.level === 'low';
  if (L242) { u.uC242T = U242.uC242T; u.uC242 = U242.uC242; }
  for (const t of [assets.floor, assets.earth]) if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; }
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aV;\nattribute float aF;\nvarying vec4 vV;\nvarying vec3 vVW;\nvarying vec3 vVN;\nvarying float vF;' + (GROUND195.on ? '\nattribute vec2 aT;\nvarying vec2 vT;' : '') + (GROUND200.on ? '\nattribute vec4 aZ;\nvarying vec4 vZ;' : '') + (SHELF209.on ? '\nattribute float aL;\nvarying float vL;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvV = aV;\nvVW = position;\nvVN = normal;\nvF = aF;' + (GROUND195.on ? '\nvT = aT;' : '') + (GROUND200.on ? '\nvZ = aZ;' : '') + (SHELF209.on ? '\nvL = aL;' : '') + (GORGE251.on && GORGE251.glb ? pushGlsl251(valleyHeight) : ''));
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uVFloor; uniform sampler2D uVEarth; uniform sampler2D uVGrav; uniform sampler2D uVGravN;
varying vec4 vV; varying vec3 vVW; varying vec3 vVN; varying float vF;${SHELF209.on ? '\nvarying float vL;' : ''}${GROUND195.on ? '\nvarying vec2 vT;' : ''}${GROUND200.on ? '\nvarying vec4 vZ; float v2Rec = 0.0;' : ''}${GROUND204.on ? '\nuniform float uV204Wet;' : ''}${LOOK235.on ? '\nuniform vec4 uL235; uniform vec3 uL235F;' : ''}${L242 ? '\nuniform sampler2D uC242T; uniform vec4 uC242;' : ''}
float v1Rough = 0.95; float v1H = 0.0; float v1Aa = 1.0; float v1RMin = 0.0; vec2 v1Gs = vec2(0.0);${LOOK191.on ? '\nfloat mud191 = 0.0; float pud191 = 0.0; float h191 = 0.0;' : ''}
${GLSL_NOISE}${WAY386.on ? dustGL386(WIDE281.seam, JOIN385.drift) : ''}`)
      .replace('#include <map_fragment>', `
{
  vec3 wp = vVW; vec3 wn = normalize(vVN); vec3 an = abs(wn);
  float px = max(length(dFdx(wp)), length(dFdy(wp)));
  v1Px = px;
  float rockW = clamp(vV.x, 0.0, 1.0), gravW = clamp(vV.y, 0.0, 1.0), shore = vV.z, trailW = vV.w;
  rockW = max(rockW, 1.0 - smoothstep(0.55, 0.8, an.y)); // a steep face is bare rock (no gravel or soil smeared up it)
${JOIN385.on ? `  // JOIN385 the bank at the lane's west end (valley-data.js) is earth, not the gorge's rock (whose scree and recess tones start on
  // z 112 in one straight line: no ground was steep there)
  float bk385 = smoothstep(41.5, 44.5, wp.x) * (1.0 - smoothstep(115.0, 118.0, wp.z)); rockW *= 1.0 - bk385;` : '  const float bk385 = 0.0;'}
  float aaS = 1.0 - smoothstep(0.012, 0.04, px), aaC = 1.0 - smoothstep(0.04, 0.14, px);
  v1Aa = 1.0 - smoothstep(0.03, 0.16, px);
  // the vale: the forest floor photo at two scales, the trodden trail in the earth photo
  vec3 soil = texture2D(uVFloor, wp.xz * 0.19).rgb * 0.62 + texture2D(uVFloor, wp.zx * 0.043 + 0.37).rgb * 0.38;
  // toned to the forest floor's own lit look (litter browns, darker damp patches)
  soil = mix(soil, texture2D(uVEarth, wp.xz * 0.23 + 0.5).rgb, 0.35);
${LOOK186.on ? `  // LOOK186 the forest floor's own colour (the photo's browns and olive, not ochre straw): drifts of dark leaf litter
  // (the photo at a small scale, browned), olive moss, damp hollows
  soil *= vec3(0.66, 0.58, 0.44) * (0.74 + 0.52 * v1n(wp.xz * 0.21)) * (0.84 + 0.32 * v1n(wp.xz * 1.7 + 9.0));
  float l186 = smoothstep(0.42, 0.7, v1fbm(wp.xz * 0.35 + 3.0));
  soil = mix(soil, texture2D(uVFloor, wp.xz * 0.55 + 0.2).rgb * vec3(0.6, 0.44, 0.3), l186 * 0.7);
  float m186 = smoothstep(0.5, 0.78, v1fbm(wp.xz * 0.18 + 17.0)) * (1.0 - l186 * 0.6);
  soil = mix(soil, soil * vec3(0.62, 0.85, 0.42) + vec3(0.012, 0.02, 0.004), m186 * 0.75);
  soil *= 1.0 - 0.25 * smoothstep(0.55, 0.8, v1n(wp.xz * 0.45 + 30.0));` : `  soil *= vec3(0.8, 0.56, 0.3) * (0.74 + 0.52 * v1n(wp.xz * 0.21)) * (0.84 + 0.32 * v1n(wp.xz * 1.7 + 9.0));
  soil = mix(soil, soil * vec3(1.3, 0.8, 0.42), 0.55 * smoothstep(0.4, 0.75, v1n(wp.xz * 0.6 + 4.0)));`}
  vec3 earth = texture2D(uVEarth, wp.xz * 0.31).rgb;
  float tr = trailW * (0.55 + 0.45 * v1n(wp.xz * 1.9));
  soil = mix(soil, earth * 0.8, tr);${LOOK189.on ? `
  // LOOK189 the vale's floor as the forest's: the trodden path darker, ragged at its edges (packed earth, a damp
  // line down its middle), leaf litter in drifts (small leaves of rust, ochre and dark brown, faded by the pixel's
  // footprint), bare damp soil in patches between the grass
${LOOK191.on ? `  // (LOOK191 its width breathing along it, as valley-data.js valleyGrassK's grass edge: m wider, + )
  float wob191 = ${WOB191_GLSL};
` : ''}  float tr9 = smoothstep(0.18, 0.62, trailW${LOOK191.on ? ' + wob191 * 0.6' : ''} + (v1n(wp.xz * 1.4 + 3.0) - 0.5) * 0.42 + (v1n(wp.xz * 4.3) - 0.5) * 0.12) * step(wp.z, 156.0);
  vec3 path9 = earth * vec3(0.56, 0.48, 0.4) * (0.8 + 0.4 * v1fbm(wp.xz * 0.9 + 4.0));
  path9 *= 1.0 - 0.22 * smoothstep(0.75, 1.0, trailW) * smoothstep(0.4, 0.7, v1n(wp.xz * vec2(2.5, 0.6)));
  soil = mix(soil, path9, tr9 * 0.85);
  vec3 lf9 = v1stone(wp.xz * 11.0 + 7.0, 0.55 * smoothstep(0.35, 0.65, v1fbm(wp.xz * 0.3 + 19.0)));
  float lfK = (1.0 - smoothstep(0.75, 1.0, lf9.x)) * aaS * (1.0 - tr9 * 0.6), lfH = fract(lf9.y * 7.1);
  vec3 lfC = lfH < 0.4 ? vec3(0.17, 0.065, 0.025) : lfH < 0.7 ? vec3(0.2, 0.13, 0.04) : vec3(0.07, 0.045, 0.025);
  soil = mix(soil, lfC * (0.8 + 0.4 * fract(lf9.y * 31.0)), lfK * 0.75);
  float bs9 = smoothstep(0.6, 0.78, v1fbm(wp.xz * 0.22 + 37.0)) * (1.0 - tr9);
  soil = mix(soil, earth * vec3(0.4, 0.33, 0.27), bs9 * 0.6);
  // (under the sward, off the path and the bare patches: the forest meadow's olive-green, not a brown straw)
  soil = mix(soil, soil * vec3(0.92, 1.12, 0.62) * 1.12, 0.45 * (1.0 - tr9) * (1.0 - bs9) * (1.0 - lfK * 0.7) * (1.0 - smoothstep(146.0, 158.0, wp.z)));` : ''}${LOOK191.on ? `
  // LOOK191 the vale path walked (QA: one even dirt band beside the forest path's prints and puddles): boot soles and
  // cloven hooves pressed into its middle (a share of ${(LOOK191.path.cell[0]).toFixed(1)} x ${(LOOK191.path.cell[1]).toFixed(1)} per m cells, each
  // turned up or down the path, a raised lip round it, the sole's ribs close up), damp dark hollows with standing
  // water in the deepest, grit and trodden roots along its ragged edges; faded by the pixel's footprint
  float core191 = smoothstep(0.6, 0.92, trailW + wob191 * 0.6 + (v1n(wp.xz * 0.8 + 21.0) - 0.5) * 0.2) * step(wp.z, 153.0);
  vec2 pq191 = wp.xz * vec2(${LOOK191.path.cell[0].toFixed(2)}, ${LOOK191.path.cell[1].toFixed(2)});
  vec2 pc191 = floor(pq191), pf191 = (fract(pq191) - 0.5) / vec2(${LOOK191.path.cell[0].toFixed(2)}, ${LOOK191.path.cell[1].toFixed(2)});
  float hf191 = step(0.74, v1h(pc191 + 29.0));
  vec2 pl191 = pf191 - (vec2(v1h(pc191 + 3.0), v1h(pc191 + 5.0)) - 0.5) * vec2(0.14, 0.18);
  float pa191 = (v1h(pc191 + 9.0) - 0.5) * 0.7 + step(0.5, v1h(pc191 + 13.0)) * 3.1416;
  pl191 = vec2(cos(pa191) * pl191.x - sin(pa191) * pl191.y, sin(pa191) * pl191.x + cos(pa191) * pl191.y);
  float eb191 = min(length((pl191 - vec2(0.0, 0.06)) / vec2(0.066, 0.125)), length((pl191 - vec2(0.0, -0.125)) / vec2(0.055, 0.058)));
  float eh191 = min(length(vec2(abs(pl191.x) - 0.026, pl191.y) / vec2(0.021, 0.042)), length(vec2(abs(pl191.x) - 0.037, pl191.y + 0.075) / vec2(0.01, 0.013)));
  float e191 = mix(eb191 * (1.0 + 0.12 * (v1n(pl191 * 60.0) - 0.5)), eh191, hf191);
  float on191 = step(${(1 - LOOK191.path.share).toFixed(2)}, v1h(pc191 + 17.0)) * core191 * v1bl(4.0);
  float pr191 = (1.0 - smoothstep(0.78, 1.0, e191)) * on191, rim191 = smoothstep(0.9, 1.05, e191) * (1.0 - smoothstep(1.05, 1.4, e191)) * on191;
  float rib191 = mix(1.0, 0.86 + 0.28 * step(0.5, fract(pl191.y * 26.0)), (1.0 - hf191) * v1bl(52.0));
  // the damp hollows and their puddles (a low noise along the path's wider middle)
  float mn191 = v1fbm(wp.xz * 0.42 + 57.0) + (v1n(wp.xz * 2.2 + 5.0) - 0.5) * 0.1;
  mud191 = smoothstep(${LOOK191.mud[0].toFixed(2)}, ${LOOK191.mud[1].toFixed(2)}, mn191) * smoothstep(0.35, 0.85, trailW + wob191 * 0.6) * step(wp.z, 153.0);
  pud191 = smoothstep(${(LOOK191.mud[1] + 0.03).toFixed(2)}, ${(LOOK191.mud[1] + 0.09).toFixed(2)}, mn191) * mud191 * ${LOOK191.low ? '0.0' : '1.0'};
  pr191 *= 1.0 - pud191; rim191 *= 1.0 - pud191;
  soil = mix(soil, earth * vec3(0.3, 0.255, 0.21) * (0.85 + 0.3 * v1n(wp.xz * 3.0)), mud191 * 0.62);
  soil = mix(soil, soil * vec3(0.44, 0.41, 0.38) * rib191, pr191 * mix(0.8, 0.95, mud191));
  soil = mix(soil, soil * vec3(1.2, 1.16, 1.08), rim191 * ${LOOK191.low ? '0.25' : '0.45'});
  soil = mix(soil, vec3(0.016, 0.016, 0.015), pud191 * 0.8);
  h191 =(-0.012 * pr191 + 0.004 * rim191) * (1.0 - pud191);
  // the ragged edge: grit, small stones and trodden roots where the grass gives way to the path
  float eg191 = tr9 * (1.0 - tr9) * 4.0 * step(wp.z, 153.0);
  vec3 gr191 = ${LOOK191.low ? 'soil * vec3(1.12, 1.08, 0.98) * (0.8 + 0.4 * v1n(wp.xz * 9.0))' : 'texture2D(uVGrav, wp.xz * 1.7 + 0.3).rgb * 0.9'}; // (q=low: a soil grit, no gravel texture)
  soil = mix(soil, mix(gr191, soil * vec3(0.7, 0.75, 0.5), smoothstep(0.4, 0.6, v1n(wp.xz * 3.3 + 2.0))), eg191 * 0.45 * smoothstep(0.35, 0.65, v1n(wp.xz * 1.1 + 15.0)));` : ''}
${JOIN385.on ? `  // JOIN385 its face in the tones of the forest's bank beside it (world.js LAND218): dark humus and moss in blotches, grey stone
  // coming through where it is steep, the floor photo's own value kept as its grain
  float st385 = 0.0;
  if (bk385 > 0.002) {
    float n5 = v1n(wp.xz * 0.29 + 401.0), m5 = v1n(wp.xz * 0.87 + 409.0), o5 = v1n(wp.xz * 2.6 + 419.0);
    st385 = smoothstep(0.565, 0.635, n5 * 0.4 + m5 * 0.35 + o5 * 0.25 - 0.01) * (1.0 - smoothstep(0.86, 0.96, an.y)) * bk385;
    vec3 d5 = mix(vec3(0.072, 0.058, 0.034), vec3(0.042, 0.066, 0.02), smoothstep(0.42, 0.7, n5 * 0.6 + m5 * 0.4) * 0.6);
    d5 = mix(d5, mix(vec3(0.068, 0.063, 0.053), vec3(0.138, 0.128, 0.11), o5 * 0.6 + m5 * 0.4) * (0.82 + 0.36 * v1n(wp.xz * 1.9 + 449.0)), st385);
    soil = mix(soil, d5 * clamp(pow(max(dot(soil, vec3(0.3, 0.59, 0.11)), 1e-4) / 0.06, 0.6), 0.6, 1.5), bk385 * 0.92);
  }
` : ''}  float hS = (1.0 - tr) * 0.012 * v1n(wp.xz * 9.0) * v1bl(9.0)${JOIN385.on ? ' + st385 * (0.03 + 0.03 * v1n(wp.xz * 3.7 + 11.0)) * v1bl(3.7)' : ''};
  // river gravel
  // (each stone is a rounded blob smaller than its cell, of its own size and tone, lying in coarse sand: wide uneven
  // gaps, a soft shade round its foot; cobbles come in drifts, pebbles everywhere; far off both fade to their mean)
  // VALLEY171: packed water-worn stones in three sizes (cobbles 0.3-0.5 m, pebbles 6-14 cm, grit) over grey-brown
  // sand, each stone a lit dome of its own tone and grain, a dark gap round its foot; the cobbles lie in drifts, sand
  // fills in toward the water's edge; past a few metres each layer fades to its own mean (no shimmer, no tiling)
  vec2 gq = wp.xz + (vec2(v1n(wp.xz * 0.37), v1n(wp.xz * 0.37 + 9.0)) - 0.5) * 1.1;
  float sandK = smoothstep(0.5, 0.8, v1fbm(wp.xz * 0.11 + 2.0)) * 0.5 + (1.0 - smoothstep(0.1, 1.0, shore)) * 0.25 * step(0.0, shore);
  float cobK = smoothstep(0.3, 0.62, v1fbm(wp.xz * 0.16 + 5.0) + (v1n(wp.xz * 0.9) - 0.5) * 0.25) * (1.0 - sandK * 0.8);
  // LOOK182 the stones are now a mip-mapped texture (gravelTextures: water-worn stones 2-14 cm packed in coarse sand,
  // with their slopes in a second map) at two scales: the 1.6 m tile everywhere, a 4.4 m turned tile (the same stones
  // 2.75x: cobbles) in the drifts. The GPU's mips fade each size where the pixel can no longer hold it: no per-pixel
  // hashing, no blocks, no shimmer; the slopes light each stone (v1Gs) instead of a derivative of a procedural height
  vec2 uA = gq * 0.625, uB = vec2(gq.y, -gq.x) * 0.2273 + 0.31;
  vec4 nA = texture2D(uVGravN, uA), nB = texture2D(uVGravN, uB);
  float selB = smoothstep(0.25, 0.75, cobK);
  vec3 grav = mix(texture2D(uVGrav, uA).rgb, texture2D(uVGrav, uB).rgb, selB);
  float gm = mix(nA.a, nB.a, selB);${LOOK189.on ? `
  // LOOK189 the bars' one cobble broken up: drifts of finer pebbles (the same stones at 0.55x, turned 45 deg) in the
  // lee of the bars and along the water; the cobbles' drifts as they were
  float fn9 = smoothstep(0.5, 0.72, v1fbm(wp.xz * 0.075 + 61.0) + (v1n(wp.xz * 0.6 + 2.0) - 0.5) * 0.22 + (1.0 - smoothstep(0.5, 3.0, shore)) * 0.12);
  float selC = fn9 * (1.0 - selB * 0.85);
  vec2 uC = vec2(gq.x * 0.7071 - gq.y * 0.7071, gq.x * 0.7071 + gq.y * 0.7071) * 1.14 + 0.61;
  vec4 nC = texture2D(uVGravN, uC);
  grav = mix(grav, texture2D(uVGrav, uC).rgb, selC); gm = mix(gm, nC.a, selC);` : ''}
  vec3 sand = vec3(0.078, 0.068, 0.055) * (0.82 + 0.36 * v1n(wp.xz * 3.1 + 3.0));
  sand = mix(sand, vec3(0.06, 0.057, 0.052), 0.4 * v1n(wp.xz * 0.6 + 8.0));
  float sandOver = sandK * 0.85 * (1.0 - gm * 0.7);
  grav = mix(grav, sand * (0.85 + 0.3 * mix(nA.b, nB.b, selB)), sandOver);
  float mot = v1n(gq * 3.1) * 0.5 + v1n(gq * 7.3 + 2.0) * 0.3 + v1n(gq * 1.3 + 5.0) * 0.2;
  vec3 gravMean = mix(vec3(0.08, 0.077, 0.072), sand, 0.2 + 0.5 * sandK) * (0.7 + 0.6 * mot);
  grav *= (0.8 + 0.4 * v1fbm(wp.xz * 0.05 + 11.0)) * (0.88 + 0.24 * mot);${LOOK189.on ? `
  // LOOK189 the bars' tone in patches tens of metres across (cool grey river stone, warm brown, dark silt-stained
  // stones), moss on the stones away from the water and at the walls' feet, pale lichen spots on the big ones
  float tz9 = v1fbm(wp.xz * 0.045 + 71.0), tw9 = v1n(wp.xz * 0.19 + 5.0);
  grav *= mix(vec3(0.84, 0.9, 1.0), vec3(1.14, 1.0, 0.82), smoothstep(0.32, 0.68, tz9)) * (0.78 + 0.4 * tw9);
  grav = mix(grav, grav * vec3(0.62, 0.6, 0.58), smoothstep(0.6, 0.8, v1n(wp.xz * 0.11 + 23.0)) * 0.6);
${GROUND195.on ? `  // (GROUND195 a dull olive-brown film on a few stones, not a jade green on many)
  float mo9 = smoothstep(0.74, 0.9, v1fbm(wp.xz * 0.28 + 91.0) + vF * 0.2) * smoothstep(1.4, 3.2, shore) * (0.3 + 0.7 * gm);
  grav = mix(grav, grav * vec3(0.8, 0.8, 0.56) + vec3(0.006, 0.006, 0.001), mo9 * 0.7);` : `  float mo9 = smoothstep(0.6, 0.8, v1fbm(wp.xz * 0.28 + 91.0) + vF * 0.3) * smoothstep(1.4, 3.2, shore) * (0.45 + 0.55 * gm);
  grav = mix(grav, grav * vec3(0.5, 0.72, 0.3) + vec3(0.008, 0.016, 0.003), mo9 * 0.85);`}
  float li9 = smoothstep(0.82, 0.92, v1n(wp.xz * 6.0 + 13.0)) * smoothstep(0.45, 0.7, v1n(wp.xz * 0.5 + 44.0)) * gm * smoothstep(1.0, 2.5, shore) * aaS;
  grav = mix(grav, vec3(0.2, 0.2, 0.17), li9 * 0.45);` : ''}
  vec2 sA = (nA.rg * 2.0 - 1.0) * 2.0, sB = (nB.rg * 2.0 - 1.0) * 2.0;
  vec2 gGs = mix(sA, vec2(-sB.y, sB.x), selB) * (1.0 - sandOver);${LOOK189.on ? `
  { vec2 sC = (nC.rg * 2.0 - 1.0) * 2.0; gGs = mix(gGs, vec2(0.7071 * sC.x + 0.7071 * sC.y, -0.7071 * sC.x + 0.7071 * sC.y) * (1.0 - sandOver), selC); }` : ''}
${GROUND195.on ? `  // GROUND195 the bars in zones tens of metres across (QA193: one even cobble carpet from the water to the wall):
  // flats of silt and fine sand (rippled along the flow, few stones), bands of coarse cobbles, boulder fields under
  // the walls (vT.y: a wall within ~6 m, from the mesh); finer toward the water, coarser up the bar; leaf drifts and
  // twigs gathered against the walls and in hollows
  float upB = smoothstep(0.8, 6.0, shore), wN = clamp(vT.y, 0.0, 1.0);
${GROUND200.on ? `  // GROUND200 (QA197: still one cobble carpet from the road) the zones from valley-data.js valleyBarZone (vZ: silt,
  // boulder field, cobble, on a bar), each with its own stones: fine gravel (the 0.55x pebbles, sand in their gaps, a
  // warm brown grey) over the bars' middle, washed blue-grey cobbles (2.75x) in a band out from the walls' boulder
  // fields and in streaks along the flow, the boulder field's ground dark and lichened (5.5x; its big stones are
  // valley.js's 3D boulders), pale silt / sand flats with ripple marks across the flow and a few pebbles lying on them
  float bar2 = clamp(vZ.w, 0.0, 1.0);
  float en2 = (v1n(wp.xz * 1.3 + 5.0) - 0.5) * 0.28 + (v1n(wp.xz * 3.7 + 2.0) - 0.5) * 0.12;
  float silt5 = smoothstep(0.32, 0.68, vZ.x + en2) * bar2;
  float bould5 = smoothstep(0.3, 0.7, vZ.y + en2 * 1.3) * bar2 * (1.0 - silt5);
  float cob5 = smoothstep(0.3, 0.7, vZ.z + en2) * bar2 * (1.0 - silt5) * (1.0 - bould5);
  float fine5 = bar2 * (1.0 - silt5) * (1.0 - bould5) * (1.0 - cob5);
  vec2 uD = vec2(-0.6 * gq.x + 0.8 * gq.y, -0.8 * gq.x - 0.6 * gq.y) * 0.1136 + 0.17;
  vec4 nD = texture2D(uVGravN, uD);
  vec3 gD = texture2D(uVGrav, uD).rgb;
  vec3 gF2 = texture2D(uVGrav, uC).rgb, gC2 = texture2D(uVGrav, uB).rgb, gA5 = texture2D(uVGrav, uA).rgb;
  vec2 sC5 = (nC.rg * 2.0 - 1.0) * 2.0, sB5 = (nB.rg * 2.0 - 1.0) * 2.0, sD = (nD.rg * 2.0 - 1.0) * 2.0;
  vec2 sF2 = vec2(0.7071 * sC5.x + 0.7071 * sC5.y, -0.7071 * sC5.x + 0.7071 * sC5.y), sCo2 = vec2(-sB5.y, sB5.x), sBo2 = vec2(-0.6 * sD.x - 0.8 * sD.y, 0.8 * sD.x - 0.6 * sD.y);
  float sF = (1.0 - smoothstep(0.25, 0.7, nC.a)) * 0.55;
  gF2 = mix(gF2 * vec3(1.05, 1.0, 0.9), sand * 1.3 * (0.85 + 0.3 * nC.b), sF);
  gC2 *= vec3(0.92, 0.97, 1.06) * 1.06;
  gD *= vec3(0.74, 0.71, 0.66);
  gD = mix(gD, vec3(0.19, 0.19, 0.165), smoothstep(0.8, 0.92, v1n(wp.xz * 3.0 + 13.0)) * nD.a * 0.5 * aaS);
  gD = mix(gD, gD * vec3(0.78, 0.82, 0.5), smoothstep(0.62, 0.82, v1fbm(wp.xz * 0.5 + 9.0)) * nD.a * 0.45);
  float wS2 = fine5 + cob5 + bould5, iW2 = 1.0 / max(wS2, 1e-4);
  vec3 g2 = (gF2 * fine5 + gC2 * cob5 + gD * bould5) * iW2;
  float m2 = (nC.a * fine5 + nB.a * cob5 + nD.a * bould5) * iW2;
  vec2 s2 = (sF2 * (1.0 - sF) * fine5 + sCo2 * cob5 + sBo2 * bould5) * iW2;
  g2 *= mix(vec3(0.9, 0.93, 1.0), vec3(1.1, 1.0, 0.86), smoothstep(0.3, 0.7, v1fbm(wp.xz * 0.045 + 71.0))) * (0.84 + 0.32 * v1n(wp.xz * 0.19 + 5.0)) * (0.88 + 0.24 * mot);
  grav = mix(grav, g2, wS2); gm = mix(gm, m2, wS2); gGs = mix(gGs, s2, wS2);
  // the flats: dry pale silt and damp darker patches, ripple marks (~0.37 m) across the flow, warped, lit by their
  // slopes; pebbles lying on them in patches and along their rims
  // (first pass 0.17 / 0.108: a white beach in the sun beside the cobbles; now a grey-brown silt with grit through it)
  vec3 silt = mix(vec3(0.118, 0.108, 0.09), vec3(0.08, 0.075, 0.066), smoothstep(0.45, 0.75, v1fbm(wp.xz * 0.35 + 61.0)));
  silt *= 0.9 + 0.16 * v1n(wp.xz * 3.0 + 1.0);
  silt = mix(silt, gF2 * vec3(0.8, 0.78, 0.72), 0.24 * (0.6 + 0.8 * v1n(wp.xz * 1.7 + 21.0)));
  float ph5 = dot(wp.xz, vec2(0.26, 0.966)) * 17.0 + v1n(wp.xz * 0.9) * 6.0 + v1n(wp.xz * 2.7 + 4.0) * 1.5;
  float rp5 = sin(ph5), rq5 = cos(ph5) * v1bl(2.7);
  silt *= 1.0 + 0.07 * rp5 * v1bl(2.7);
  vec2 rS5 = vec2(0.26, 0.966) * rq5 * 0.34 * (0.6 + 0.4 * v1n(wp.xz * 0.5 + 3.0));
  float rim5 = clamp(silt5 * (1.0 - silt5) * 4.0, 0.0, 1.0);
  float pk5 = smoothstep(0.55, 0.85, nA.a) * max(smoothstep(0.58, 0.78, v1n(wp.xz * 1.1 + 77.0)) * 0.75, rim5 * 0.9);
  grav = mix(grav, mix(silt, gA5 * 0.92, pk5), silt5);
  gm = mix(gm, nA.a * pk5, silt5);
  gGs = mix(gGs, mix(rS5, sA, pk5), silt5);
` : `  float zA5 = v1fbm(wp.xz * 0.042 + 131.0) + (v1n(wp.xz * 0.21 + 4.0) - 0.5) * 0.14, zB5 = v1fbm(wp.xz * 0.055 + 151.0) + (v1n(wp.xz * 0.3 + 9.0) - 0.5) * 0.12;
  float silt5 = smoothstep(0.66, 0.76, zA5 + (1.0 - upB) * 0.08 - wN * 0.35) * (1.0 - smoothstep(-0.1, 0.25, -shore)) * 0.72; // (director: the flats read smeared; fewer, stones through)
  float bould5 = smoothstep(0.25, 0.75, wN + (zB5 - 0.5) * 0.6) * (1.0 - silt5);
  float cob5 = smoothstep(0.44, 0.56, zB5 + upB * 0.12) * (1.0 - silt5) * (1.0 - bould5);
  float fine5 = (1.0 - smoothstep(0.5, 3.5, shore)) * (1.0 - bould5) * (1.0 - cob5) * 0.6;
  // (the same stones 5.5x and turned: a boulder field; 2.75x: cobbles; 0.55x: pebbles, as LOOK189's)
  vec2 uD = vec2(-0.6 * gq.x + 0.8 * gq.y, -0.8 * gq.x - 0.6 * gq.y) * 0.1136 + 0.17;
  vec4 nD = texture2D(uVGravN, uD);
  vec3 gD = texture2D(uVGrav, uD).rgb * vec3(0.9, 0.88, 0.86);
  grav = mix(grav, texture2D(uVGrav, uB).rgb, cob5 * (1.0 - selB)); gm = mix(gm, nB.a, cob5 * (1.0 - selB));
  grav = mix(grav, gD, bould5); gm = mix(gm, nD.a, bould5);
  grav = mix(grav, texture2D(uVGrav, uC).rgb, fine5 * (1.0 - selC)); gm = mix(gm, nC.a, fine5 * (1.0 - selC));
  { vec2 sD = (nD.rg * 2.0 - 1.0) * 2.0, sB5 = (nB.rg * 2.0 - 1.0) * 2.0, sC5 = (nC.rg * 2.0 - 1.0) * 2.0;
    gGs = mix(gGs, vec2(-sB5.y, sB5.x), cob5 * (1.0 - selB));
    gGs = mix(gGs, vec2(-0.6 * sD.x - 0.8 * sD.y, 0.8 * sD.x - 0.6 * sD.y), bould5);
    gGs = mix(gGs, vec2(0.7071 * sC5.x + 0.7071 * sC5.y, -0.7071 * sC5.x + 0.7071 * sC5.y), fine5 * (1.0 - selC)); }
  // the zones' tones: cobble bands cooler grey, boulder fields a darker weathered grey-brown, the flats warm silt
  grav *= mix(vec3(1.0), vec3(0.9, 0.93, 0.98), cob5) * mix(vec3(1.0), vec3(0.86, 0.82, 0.78), bould5);
  vec3 silt = mix(vec3(0.118, 0.106, 0.088), vec3(0.082, 0.078, 0.07), smoothstep(0.35, 0.7, v1fbm(wp.xz * 0.4 + 61.0)));
  float rp5 = sin(dot(wp.xz, vec2(0.42, 1.0)) * 7.0 + v1n(wp.xz * 0.8) * 5.0 + v1n(wp.xz * 3.0) * 1.2);
  silt *= (0.86 + 0.2 * v1n(wp.xz * 4.0 + 1.0)) * (1.0 + 0.07 * rp5 * aaS);
  // (a few pebbles left lying on the flats, the stones' own texture where the sand is thinnest)
  float pk5 = smoothstep(0.55, 0.85, gm) * smoothstep(0.45, 0.7, v1n(wp.xz * 1.3 + 77.0));
  grav = mix(grav, mix(silt, grav, pk5 * 0.8), silt5 * 0.92);
  gm *= 1.0 - silt5 * (1.0 - pk5);
  gGs *= 1.0 - silt5 * (1.0 - pk5 * 0.8);
`}  // leaf drifts and twigs: against the walls, in the bars' hollows, never at the water
  float ld5 = smoothstep(0.58, 0.74, v1fbm(wp.xz * 0.45 + 201.0) + wN * 0.22) * smoothstep(1.8, 3.6, shore) * (1.0 - silt5 * 0.5);
  vec3 lf5 = v1stone(wp.xz * 12.0 + 3.0, 0.6 * ld5);
  float lfK5 = (1.0 - smoothstep(0.7, 1.0, lf5.x)) * ld5 * aaS, lfH5 = fract(lf5.y * 7.1);
  vec3 lfC5 = lfH5 < 0.45 ? vec3(0.15, 0.075, 0.03) : lfH5 < 0.75 ? vec3(0.17, 0.12, 0.05) : vec3(0.07, 0.05, 0.03);
  grav = mix(grav, mix(grav * 0.7, lfC5 * (0.75 + 0.45 * fract(lf5.y * 31.0)), 0.85), max(lfK5, ld5 * 0.35 * (1.0 - aaS * 0.5)));
  gGs *= 1.0 - lfK5 * 0.7;
` : ''}  float mC = gm, mP = gm, aaG = 1.0 - smoothstep(0.0025, 0.0065, px);
  float hG = (mot - 0.5) * 0.03;${GROUND195.on ? `
  hG = hG * (1.0 - silt5) + silt5 * rp5 * 0.004 * aaS;` : ''}
  // bedded rock: by the face on the cliffs, from above on the shelf
  vec2 ruv = an.x > an.z ? wp.zy : wp.xy;
  float flatK = smoothstep(0.72, 0.9, an.y);
  // beds of uneven thickness that swell and pinch along the face; their seams open and close along their length;
  // a few wandering fractures cross them; weather stains run down from the ledges (all continuous: no cell edges)
  // VALLEY171: shale and sandstone beds (as the cliff model's), each bed its own thickness and tone, rounded out with a
  // dark recess under its lip; joints cross one bed at a time at uneven spacing (never a drawn line); iron stains,
  // water streaks down from the beds, grain at three sizes
  float warp = (v1n(ruv * vec2(0.05, 0.16)) - 0.5) * 2.6 + (v1n(ruv * vec2(0.22, 0.6) + 7.0) - 0.5) * 0.5;
  float bed = wp.y * (0.9 + 0.5 * v1n(ruv * vec2(0.03, 0.01) + 2.0)) + warp + 1.2 * v1n(vec2(wp.y * 0.45, ruv.x * 0.015 + 3.0));
  float bedI = floor(bed), bedF = fract(bed), bedTone = v1h(vec2(bedI, 3.0));
  float thin = step(0.85, v1h(vec2(bedI, 9.0)));
  float bedF2 = thin > 0.5 ? fract(bedF * 3.0) : bedF;
  float lipK = 0.5 + 0.5 * v1n(ruv * vec2(0.4, 0.2) + bedI * 3.1);
  float recess = mix(0.85, smoothstep(0.0, 0.05 + 0.2 * lipK, bedF2) * smoothstep(1.0, 0.9, bedF2), v1bl(thin > 0.5 ? 30.0 : 12.0));
  float bulge = sqrt(max(sin(3.1416 * bedF2), 0.0));
  float jx = ruv.x * (0.55 + 0.8 * v1h(vec2(bedI, 5.0))) + bedI * 0.37 + (v1n(vec2(ruv.x * 0.8, wp.y * 2.0) + bedI) - 0.5) * 0.35;
  float jD = abs(fract(jx) - 0.5) * 2.0, jOn = step(0.4, v1h(vec2(bedI, floor(jx) + 7.0)));
  float joint2 = 1.0 - (1.0 - smoothstep(0.92, 0.985, jD)) * jOn * 0.75 * v1bl(25.0);
  float grain = v1fbm(ruv * vec2(3.1, 7.6)) * 0.45 + v1fbm(ruv * vec2(0.8, 2.6) + 5.0) * 0.35 + mix(0.5, v1n(ruv * 23.0), v1bl(23.0)) * 0.2;
  float blot = v1fbm(ruv * 0.15 + 3.0);
  vec3 rkA = mix(vec3(0.1, 0.095, 0.086), vec3(0.25, 0.225, 0.185), clamp(bedTone * 0.55 + blot * 0.6 - 0.1, 0.0, 1.0));
  rkA = mix(rkA, vec3(0.075, 0.074, 0.075), thin * 0.5);
  rkA *= 0.7 + 0.6 * grain;
  rkA = mix(rkA, rkA * vec3(1.3, 0.97, 0.68), 0.55 * smoothstep(0.55, 0.85, v1n(ruv * vec2(0.4, 0.25) + 9.0)));
  // ROAD177 the bare terrain face seen in a gap between two cliff pieces read as a smooth pale strip: a steep face in
  // the gorge is shaded as the recess it is
  // (CLIFF184 deeper: the new pieces' clefts and ragged edges open more of it to the sun, and it showed as smooth grey
  // columns between the fractured rock; now the dark brown of a deep cleft)
  rkA *= mix(vec3(1.0), vec3(0.36, 0.33, 0.29), smoothstep(0.45, 0.15, an.y) * step(110.0, wp.z));
  float solid = recess * joint2;
  rkA *= (0.7 + 0.3 * solid) * (0.9 + 0.12 * bulge);
  // chunks and wandering fractures (warped ridges of a noise: lines that open and die out, never closed cells)
  vec2 cq = ruv * vec2(0.55, 0.9) + (vec2(v1fbm(ruv * 0.4), v1fbm(ruv * 0.4 + 5.0)) - 0.5) * 1.6;
  float rg = 1.0 - abs(2.0 * v1fbm(cq * 1.3) - 1.0);
  float cr = smoothstep(0.9, 0.985, rg) * smoothstep(0.35, 0.65, v1n(cq * 2.0 + 3.0)) * aaC;
  float bEdge = v1fbm(cq * 0.8 + 11.0);
  rkA *= (0.68 + 0.6 * bEdge) * (1.0 - 0.55 * cr);
  // water streaks down the face
  rkA *= 1.0 - 0.4 * smoothstep(0.55, 0.85, v1n(vec2(ruv.x * 1.3, 4.0))) * smoothstep(0.25, 0.75, v1n(vec2(ruv.x * 4.1, ruv.y * 0.08)));
  rkA = mix(rkA, vec3(0.23, 0.235, 0.2), 0.3 * smoothstep(0.72, 0.86, v1n(ruv * 2.3 + 40.0)) * smoothstep(0.6, 0.8, v1n(ruv * 11.0)));
  // the shelf's top: a bedding plane, broken by an irregular net of open cracks with grit in them, its edge worn
  // round and paler, dry grass and a few loose stones in the hollows
  vec2 tq = wp.xz + (vec2(v1n(wp.xz * 0.5), v1n(wp.xz * 0.5 + 4.0)) - 0.5) * 0.9;
  vec3 tc = v1peb(tq * 0.75);
  float tcr = 1.0 - smoothstep(0.0, 0.12 + 0.1 * v1n(wp.xz * 2.0), tc.x);
  float tcrK = tcr * smoothstep(0.6, 0.8, v1n(wp.xz * 0.5 + 5.0)) * smoothstep(0.4, 0.7, v1n(wp.xz * 2.1 + 1.0)) * 0.6 * aaC;
  vec3 rkT = mix(vec3(0.1, 0.094, 0.086), vec3(0.22, 0.2, 0.17), clamp(v1fbm(wp.xz * 0.35) * 0.8 + v1h(vec2(tc.y, 1.0)) * 0.2 - 0.05, 0.0, 1.0));
  rkT *= 0.66 + 0.6 * (v1fbm(wp.xz * 3.3) * 0.5 + mix(0.5, v1n(wp.xz * 19.0), v1bl(19.0)) * 0.3 + mix(0.5, v1n(wp.xz * 53.0), v1bl(53.0)) * 0.2);
  rkT *= 0.85 + 0.3 * smoothstep(0.3, 0.7, v1fbm(wp.xz * vec2(0.9, 0.25) + 6.0));
  rkT *= 0.6 + 0.75 * v1fbm(wp.xz * 1.4 + 17.0);
  rkT *= mix(1.0, (0.62 + 0.75 * v1fbm(wp.xz * 5.0 + 3.0)) * (0.85 + 0.3 * v1n(wp.xz * 23.0)), aaS);
  rkT = mix(rkT, rkT * vec3(1.3, 0.97, 0.66), 0.45 * smoothstep(0.55, 0.85, v1n(wp.xz * 0.27 + 9.0)));
  vec3 grit = vec3(0.08, 0.072, 0.06) * (0.95 + 0.7 * (v1n(wp.xz * 37.0) - 0.5) * v1bl(37.0));
  rkT = mix(rkT * (1.0 - 0.55 * tcrK), grit * 0.6, tcrK * 0.5);
  // loose grit and chips lying in the shelf's hollows
  vec3 tg = v1stone(wp.xz * 11.0 + 2.0, 0.22 * smoothstep(0.5, 0.8, v1fbm(wp.xz * 0.8 + 13.0)));
  rkT = mix(rkT * mix(1.0, 0.7 + 0.3 * smoothstep(0.95, 1.3, tg.x), aaS), rkT * (0.5 + 0.45 * sqrt(max(1.0 - tg.x * tg.x, 0.0))) * (0.75 + 0.4 * fract(tg.y * 7.0)), (1.0 - smoothstep(0.85, 1.0, tg.x)) * aaS);
  // edge: the lip where the shelf rolls over
  float lip = smoothstep(0.995, 0.9, an.y) * flatK;
  rkT = mix(rkT, rkT * vec3(1.25, 1.2, 1.12), lip * 0.7);
  // dry grass and lichen where nobody treads
  // the bedding plane's own steps: thin layers peeling off in curving terraces a hand high, each its own tone
  float stp = v1fbm(wp.xz * 0.2 + 3.0) * 5.0 + v1n(wp.xz * 1.1) * 0.25, stF = fract(stp);
  float stL = smoothstep(0.0, 0.5, stF) * (1.0 - smoothstep(0.5, 1.0, stF));
  rkT *= mix(0.82 + 0.3 * v1h(vec2(floor(stp), 4.0)), 1.0, 1.0 - smoothstep(0.0, 0.15, min(stF, 1.0 - stF))) * (0.9 + 0.15 * stL);
  float dryG = smoothstep(0.66, 0.82, v1fbm(wp.xz * 0.45 + 21.0)) * smoothstep(0.85, 0.97, an.y) * smoothstep(0.3, 0.6, v1n(wp.xz * 2.2 + 8.0));
  vec3 straw = mix(vec3(0.15, 0.12, 0.06), vec3(0.07, 0.075, 0.035), v1n(wp.xz * 6.0)) * (0.55 + 0.9 * mix(0.5, v1n(wp.xz * 70.0 + v1n(wp.xz * 11.0) * 4.0), aaG));
  rkT = mix(rkT, straw, dryG * 0.8 * smoothstep(0.35, 0.6, v1n(wp.xz * 23.0) + dryG * 0.3));
  rkT = mix(rkT, vec3(0.2, 0.21, 0.18), 0.35 * smoothstep(0.72, 0.85, v1n(wp.xz * 1.9 + 40.0)) * smoothstep(0.62, 0.8, v1n(wp.xz * 12.0)) * (1.0 - dryG));
  // LOOK182 the shelf's top in the walls' own rock: warm sandstone and grey shale beds (not one flat grey), grit and
  // chips (the gravel maps) washed into its hollows and cracks, darker under the inner wall
  rkT *= mix(vec3(0.72, 0.74, 0.78), vec3(1.0, 0.88, 0.7), smoothstep(0.4, 0.6, v1fbm(wp.xz * 0.12 + 23.0)));
  float gritK = clamp(smoothstep(0.42, 0.6, v1fbm(wp.xz * 0.55 + 31.0)) * 0.85 + tcrK * 0.8, 0.0, 1.0);
${LOOK186.on ? `  // LOOK186 packed earth and stone (was a smooth beige plane with islands of the river's pebbles): the trodden-earth
  // photo greyed to the rock's dust, flat angular stones set in it (each its own tone, a dark joint round it), the
  // river grit small and faint all over, the cracks darker, moss in the damp (under the inner wall, in the hollows)
  vec3 pe = mix(texture2D(uVEarth, wp.xz * 0.37 + 0.13).rgb, texture2D(uVEarth, wp.zx * 0.11 + 0.71).rgb, 0.4);
  vec3 pack = mix(vec3(dot(pe, vec3(0.3, 0.55, 0.15))), pe, 0.4) * vec3(0.4, 0.38, 0.34);
  // (stones in two sizes, few and in patches, half buried: their tone near the dust's, a soft shade at the foot)
  vec2 sq6 = wp.xz + (vec2(v1n(wp.xz * 1.1), v1n(wp.xz * 1.1 + 5.0)) - 0.5) * 0.8;
  vec3 sc6 = v1peb(sq6 * 2.6), sd6 = v1peb(sq6 * 7.5 + 9.0);
  float sOn = step(0.66, fract(sc6.y * 7.3)) * smoothstep(0.4, 0.7, v1fbm(wp.xz * 0.4 + 41.0)) * smoothstep(0.05, 0.2, sc6.x);
  float sOn2 = step(0.55, fract(sd6.y * 5.1)) * smoothstep(0.35, 0.65, v1fbm(wp.xz * 0.7 + 3.0)) * smoothstep(0.05, 0.25, sd6.x) * aaS;
  vec3 sCol = mix(vec3(0.07, 0.068, 0.066), vec3(0.13, 0.12, 0.105), fract(sc6.y * 13.1)) * (0.85 + 0.3 * mix(0.5, v1n(wp.xz * 21.0), v1bl(21.0)));
  pack *= 0.8 + 0.4 * texture2D(uVGrav, wp.xz * 1.25 + 0.4).a;
  pack = mix(pack, texture2D(uVGrav, wp.xz * 1.25 + 0.4).rgb * 0.8, 0.38);
  pack = mix(pack, mix(sCol, pack, 0.45) * (0.8 + 0.4 * texture2D(uVGrav, wp.xz * 2.1 + 0.7).a), sOn * 0.75);
  pack = mix(pack, mix(sCol * 0.9, pack, 0.5), sOn2 * 0.7);
  pack *= mix(1.0, 0.72, (1.0 - smoothstep(0.0, 0.2, sc6.x)) * step(0.66, fract(sc6.y * 7.3)) * smoothstep(0.4, 0.7, v1fbm(wp.xz * 0.4 + 41.0)) * aaS);
  pack *= (0.72 + 0.5 * v1fbm(wp.xz * 0.3 + 7.0)) * (0.85 + 0.3 * v1fbm(wp.xz * 2.3 + 1.0)) * (1.0 - 0.5 * tcrK);
  rkT = mix(rkT, pack, 0.85);
  float sOnAll = max(sOn, sOn2);
  float mo6 = smoothstep(0.58, 0.8, v1fbm(wp.xz * 0.6 + 51.0) + vF * 0.35) * (1.0 - sOnAll * 0.7);
  rkT = mix(rkT, vec3(0.035, 0.05, 0.018) * (0.7 + 0.6 * mix(0.5, v1n(wp.xz * 9.0), v1bl(9.0))), mo6 * 0.85);
  gritK *= 0.25;` : `  rkT = mix(rkT, grav * 0.78, gritK * 0.85);`}${LOOK189.on && LOOK186.on ? `
  // LOOK189 the shelf and the terrace (a flat tan slab): tone in broad weathered patches, the worn road along the
  // ledge (aV.w on the shelf: 1 - its distance from the road's line / 1.8 m) as compacted darker earth with a groove
  // down its middle and grit pushed to its sides, dry grass in drifts off the road, the lip darker and broken
  float lz9 = step(153.5, wp.z) * step(0.02, trailW);
  float d9 = (1.0 - clamp(trailW, 0.0, 1.0)) * 1.8 + (v1n(wp.xz * 1.7 + 5.0) - 0.5) * 0.3;
  float pt9 = (1.0 - smoothstep(0.55, 1.15, d9)) * lz9;
  float gr9 = exp(-d9 * d9 / 0.05) * pt9, sd9 = exp(-(d9 - 0.95) * (d9 - 0.95) / 0.04) * lz9;
  rkT = mix(rkT, rkT * vec3(0.72, 0.66, 0.6) * (0.85 + 0.3 * v1n(wp.xz * 5.0)), pt9 * 0.7);
  rkT *= 1.0 - 0.18 * gr9 * smoothstep(0.35, 0.65, v1n(wp.xz * 2.4));
  rkT = mix(rkT, grit * 0.9 * (0.8 + 0.4 * v1n(wp.xz * 17.0)), sd9 * 0.35 * aaS);
  float wp9 = v1fbm(wp.xz * 0.09 + 83.0), wq9 = v1fbm(wp.xz * 0.33 + 7.0);
  rkT *= mix(vec3(0.8, 0.82, 0.84), vec3(1.1, 1.0, 0.86), smoothstep(0.35, 0.65, wp9)) * (0.8 + 0.4 * wq9);
  float dg9 = smoothstep(0.58, 0.74, v1fbm(wp.xz * 0.24 + 101.0) + vF * 0.2) * (1.0 - pt9) * smoothstep(0.85, 0.97, an.y);
  rkT = mix(rkT, straw * ${LOOK191.on ? 'vec3(0.78, 0.76, 0.66)' : 'vec3(1.1, 1.0, 0.8)'}, dg9 * ${LOOK191.on ? '0.4' : '0.65'}); // (LOOK191 the yellow patches toned down: a grey dry grass)
  rkT = mix(rkT, rkT * vec3(0.58, 0.58, 0.55), smoothstep(0.995, 0.93, an.y) * flatK * (0.5 + 0.5 * v1n(wp.xz * 2.3)));` : ''}
  vec3 rock = mix(rkA, rkT, flatK);
  float hR = mix((recess * 0.03 + bulge * 0.03 + joint2 * 0.03) * v1bl(9.0) + grain * 0.03 * v1bl(14.0) + bEdge * 0.12 - cr * 0.03 * v1bl(6.0), (1.0 - tcrK${GROUND204.on ? ` * (1.0 - ${GROUND204D.rainCrack.toFixed(3)} * clamp(uV204Wet, 0.0, 1.0))` : ''}) * 0.04 * v1bl(9.0) + stL * 0.04 + v1n(wp.xz * 7.0) * 0.015 * v1bl(7.0) + v1fbm(wp.xz * 5.0 + 3.0) * 0.03 * v1bl(25.0) + dryG * 0.012 * v1n(wp.xz * vec2(80.0, 9.0)) * v1bl(80.0), flatK);
  vec3 col = mix(soil, grav, gravW);
  col = mix(col, rock, rockW);
  v1H = mix(mix(hS, hG, gravW), hR, rockW);${LOOK191.on ? `
  v1H = (v1H + h191 * (1.0 - gravW)) * (1.0 - pud191 * (1.0 - gravW) * (1.0 - rockW)); // LOOK191 the prints pressed in, the puddles flat` : ''}${GROUND195.on ? `
  // GROUND195 the terrace's top in sod (vT.x, valley-data.js valleyTerraceK): the vale's forest floor (photo, leaf
  // litter, bare soil) in the meadow's olive under the near grass, its edge ragged into the rock's packed earth
  float sod5 = clamp(vT.x, 0.0, 1.0) * flatK;
  sod5 = smoothstep(0.08, 0.55, sod5 + (v1n(wp.xz * 1.3 + 41.0) - 0.5) * 0.3);
  // (dull olive and dry straw in patches, bare packed earth showing through: the first pass's meadow green read as
  // a lime lawn in the open sun)
  vec3 sodC = mix(soil * vec3(0.86, 0.84, 0.66) * 0.88, soil * vec3(0.9, 0.86, 0.66) * 0.86, smoothstep(0.35, 0.65, v1fbm(wp.xz * 0.3 + 71.0)));
  sodC = mix(sodC, earth * vec3(0.52, 0.45, 0.37), 0.7 * smoothstep(0.56, 0.72, v1fbm(wp.xz * 0.24 + 19.0) + (v1n(wp.xz * 1.7) - 0.5) * 0.12));
  col = mix(col, sodC, sod5);
  v1H = mix(v1H, hS, sod5);` : ''}
  // LOOK182 the foot of a wall (vF: ground a metre or two under a rise of metres): fallen grit and stones over the
  // rock's smooth pale lower face and the floor against it, darker and damp-looking, along a ragged line
  float footK = smoothstep(0.15, 0.7, vF + (v1n(wp.xz * 0.9 + wp.y * 0.5) - 0.5) * 0.5) * (1.0 - flatK * 0.5) * (1.0 - bk385);
${LOOK186.on ? `  // LOOK186 scree: the foot of a wall and the steep apron under the cliff pieces (a pale smooth plaster band, the
  // river's pebbles smeared down it from above) as dark broken rock of mixed sizes: angular blocks in the plane the
  // face is most turned to, grit between them from the gravel map projected three ways (no stretched stones)
  float apr = (1.0 - smoothstep(0.8, 0.94, an.y)) * smoothstep(${GROUND195.on ? '0.56, 0.7' : LOOK189.on ? '0.4, 0.62' : '0.18, 0.42'}, an.y) * step(112.0, wp.z) * (1.0 - bk385) * (1.0 - smoothstep(-0.1, -0.4, shore));${SHELF209.on ? `
  // SHELF209 the shelf's outer lip (vL) is no apron: its rock rolls over without scree or the recess tone
  float lip209 = smoothstep(0.15, 0.6, vL);
  apr *= 1.0 - lip209;` : ''}
  // (not on a sheer face: there the bedded rock stays; was the foot band's river pebbles projected up the wall)
  // (LOOK189 nor on a face steeper than ~50 deg: behind the lookout the bare wall read as a net of flat cracked tiles)
  footK *= smoothstep(${GROUND195.on ? '0.56, 0.7' : LOOK189.on ? '0.4, 0.62' : '0.22, 0.5'}, an.y); // (GROUND195 the scree off the faces of 45-55 deg: a flat panel with drawn joints in the gaps between pieces)
  float scrK = clamp(max(apr * 0.95, footK), 0.0, 1.0);
  vec3 tw = an * an * an * an; tw /= max(tw.x + tw.y + tw.z, 1e-4);
  vec3 sg = texture2D(uVGrav, wp.zy * 0.31).rgb * tw.x + texture2D(uVGrav, wp.xz * 0.31 + 0.5).rgb * tw.y + texture2D(uVGrav, wp.xy * 0.31 + 0.25).rgb * tw.z;
  float sgl = dot(sg, vec3(0.3, 0.55, 0.15));
  vec2 sp6 = an.y > max(an.x, an.z) ? wp.xz : (an.x > an.z ? wp.zy : wp.xy);
  sp6 += (vec2(v1n(sp6 * 0.9), v1n(sp6 * 0.9 + 7.0)) - 0.5) * 0.7;
  // broken stones in three sizes, each its own dark tone and its own facet to the light, a soft shade at the feet of
  // the big ones (no drawn joints), grit of the gravel map between
  vec3 sb = v1peb(sp6 * 2.4 + 3.0), sb2 = v1peb(sp6 * 6.1 + 11.0), sb3 = v1peb(sp6 * 15.0 + 5.0);
  vec3 scr = mix(vec3(sgl), sg, 0.3) * vec3(0.5, 0.48, 0.46);
  float bOn = step(0.4, fract(sb.y * 5.7)) * smoothstep(0.02, 0.14, sb.x), bOn2 = step(0.45, fract(sb2.y * 3.9)) * smoothstep(0.02, 0.12, sb2.x) * aaS;
  vec3 blk = vec3(0.045, 0.044, 0.043) * (0.6 + 0.9 * fract(sb.y * 11.3)) * (0.85 + 0.3 * mix(0.5, v1n(sp6 * 9.0), v1bl(9.0)));
  vec3 blk2 = vec3(0.05, 0.048, 0.045) * (0.6 + 0.8 * fract(sb2.y * 7.7));
  scr = mix(scr, blk, bOn);
  scr = mix(scr, blk2, bOn2 * (1.0 - bOn * 0.6));
  scr *= mix(1.0, 0.8 + 0.4 * fract(sb3.y * 5.1), aaS * v1bl(15.0));
  scr *= mix(1.0, mix(${LOOK189.on ? '0.74' : '0.55'}, 1.0, smoothstep(0.0, 0.2, sb.x)), step(0.4, fract(sb.y * 5.7)) * aaC);
  scr *= 0.75 + 0.4 * v1fbm(wp.xz * 0.25 + wp.y * 0.2);
  col = mix(col, scr, scrK * 0.92);${SHELF209.on ? `
  // SHELF209 the lip's roll-over in the shelf's own weathered rock, a step darker than its top (bare, it read as a
  // pale strip along the edge)
  col *= mix(vec3(1.0), vec3(0.52, 0.5, 0.47) * (0.8 + 0.4 * v1n(wp.xz * 2.3 + 7.0)), lip209 * (1.0 - flatK));` : ''}
  // the terrain's sheer faces behind the cliff pieces (seen through their undercut arches and between their ends: a
  // smooth grey wall in steps) as the rock's own shaded recess, darker and warmer, broken in tone
  // (GROUND195 on to ~55 deg: on the shelf the faces of 66-71 deg under the pieces' overhangs read as a pale grey
  // sheet through the rock)
  float rec6 = (1.0 - smoothstep(${GROUND195.on ? '0.4, 0.62' : '0.12, 0.4'}, an.y)) * step(112.0, wp.z) * (1.0 - bk385) * (1.0 - flatK);
  col = mix(col, ${RECESS235} * (0.7 + 0.5 * v1fbm(wp.xz * 0.8 + wp.y * 0.6)), rec6 * 0.92);${GROUND200.on ? `
  // GROUND200 (QA197 hs-gShelf: a thin pale curved streak across the shelf's dark recess) these faces stand a hand in
  // front of the cliff pieces, where the sun's shadow map leaks a soft band of light: no direct sun on them (the
  // rock's faces only), and the band of 37-52 deg faces under rec6's reach takes its shaded recess tone too (the sky
  // light on its pale albedo kept a fainter arc)
  v2Rec = (1.0 - smoothstep(0.62, 0.8, an.y)) * step(112.0, wp.z) * (1.0 - bk385) * (1.0 - flatK) * smoothstep(0.35, 0.7, rockW);
  col = mix(col, ${RECESS235} * (0.7 + 0.5 * v1fbm(wp.xz * 0.8 + wp.y * 0.6)), v2Rec * (1.0 - rec6) * 0.88);` : ''}
${WAY386.on ? `  // (WAY386 a stone's edge was 2 cm wide and 5 high: the relief drew it as a black line round each, dotted where it fell between two
  // pixels. A broken stone's bevel, never narrower than three of them)
  float hb8 = step(0.4, fract(sb.y * 5.7)) * smoothstep(0.02, min(0.6 + 30.0 * px, 0.95), sb.x), hb9 = step(0.45, fract(sb2.y * 3.9)) * smoothstep(0.02, min(0.6 + 70.0 * px, 0.95), sb2.x) * aaS;
  v1H = mix(v1H, (hb8 * 0.028 + hb9 * 0.011) * v1bl(5.0) + sgl * 0.02, scrK);` : '  v1H = mix(v1H, (bOn * 0.05 + bOn2 * 0.02) * v1bl(5.0) + sgl * 0.02, scrK);'}${L242 ? `
  // LOOK242 a steep face (about 55 deg and over) as the cliff pieces' own rock: their colour map on the face's two
  // upright planes (fine, its place shifted by the slow noises above; and broad for the tone: q=high), in the beds,
  // joints and fractures computed above, moss on the beds' ledges, all of it in the bump; the sun given back
  float k242 = (1.0 - smoothstep(${F242.from.toFixed(2)}, ${F242.to.toFixed(2)}, an.y)) * step(${F242.z0.toFixed(1)}, wp.z) * (1.0 - bk385) * uC242.x;
  if (k242 > 0.002) {
    vec2 pw2 = vec2(an.x, an.z); pw2 *= pw2; pw2 *= pw2; pw2 /= max(pw2.x + pw2.y, 1e-4);
    vec2 wq2 = (vec2(bEdge, blot) - 0.5) * ${F242.warp.toFixed(2)} + vec2(bedTone * 0.31, 0.0);
${low242 ? `    vec3 a242 = texture2D(uC242T, ruv * ${F242.scale[0].toFixed(3)} + wq2 + 0.13).rgb;
    float m242 = 0.6 + 0.8 * blot;` : `    vec3 a242 = texture2D(uC242T, wp.zy * ${F242.scale[0].toFixed(3)} + wq2 + 0.13).rgb * pw2.x + texture2D(uC242T, wp.xy * ${F242.scale[0].toFixed(3)} + wq2 + 0.61).rgb * pw2.y;
    vec3 b242 = texture2D(uC242T, wp.zy * ${F242.scale[1].toFixed(3)} + 0.37).rgb * pw2.x + texture2D(uC242T, wp.xy * ${F242.scale[1].toFixed(3)} + 0.83).rgb * pw2.y;
    float m242 = 0.45 + 2.2 * dot(b242, vec3(0.3, 0.55, 0.15));`}
    float l242 = dot(a242, vec3(0.3, 0.55, 0.15));
    vec3 r242 = a242 * uC242.yzw * m242 * (0.8 + 0.4 * bedTone);
    r242 = mix(r242, r242 * vec3(1.25, 1.0, 0.72), 0.5 * smoothstep(0.5, 0.8, v1n(ruv * vec2(0.4, 0.25) + 9.0)));
    // (the beds' seams and the open joints dark, the fractures darker; each bed's lip a little lighter)
    r242 *= (0.5 + 0.5 * solid) * (0.86 + 0.24 * bulge) * (1.0 - 0.6 * cr) * (0.7 + 0.55 * bEdge);
    float led242 = smoothstep(0.78, 0.96, bedF2) * v1bl(12.0);
    float mo242 = led242 * smoothstep(0.42, 0.62, v1n(ruv * vec2(0.7, 0.3) + 51.0) + vF * 0.2) * ${F242.moss.toFixed(2)} + smoothstep(0.62, 0.8, blot) * smoothstep(0.5, 0.75, grain) * 0.3;
    r242 = mix(r242, vec3(0.045, 0.062, 0.02) * (0.7 + 0.9 * l242), clamp(mo242, 0.0, 1.0));
    col = mix(col, r242, k242);
    float h242 = l242 * ${F242.relief[0].toFixed(3)} * v1bl(10.0) + (recess * 0.5 + bulge * 0.5) * ${F242.relief[1].toFixed(3)} * v1bl(6.0) + bEdge * 0.16 - cr * 0.05 * v1bl(6.0);
    v1H = mix(v1H, h242, k242);
    v2Rec *= 1.0 - k242 * ${F242.sun.toFixed(2)};
    scrK *= 1.0 - k242;
  }` : ''}
  vec2 fct = (vec2(fract(sb.y * 3.7), fract(sb.y * 9.1)) - 0.5) * 0.9 * bOn + (vec2(fract(sb2.y * 2.3), fract(sb2.y * 6.7)) - 0.5) * 0.6 * bOn2;
  v1Gs = gGs * clamp(max(gravW * (1.0 - rockW), gritK * flatK * rockW * 0.8), 0.0, 1.0) * smoothstep(0.75, 0.92, an.y) * (1.0 - scrK) + fct * scrK * smoothstep(0.3, 0.7, an.y);` : `  col = mix(col, mix(grav, gravMean, 0.5) * vec3(0.78, 0.76, 0.72), footK * 0.8);
  v1H = mix(v1H, hG, footK * 0.7);
  v1Gs = gGs * clamp(max(max(gravW * (1.0 - rockW), footK * 0.7), gritK * flatK * rockW * 0.8), 0.0, 1.0);`}
  // wet toward the water, darker and greener under it
  // (VALLEY171: a soaked strip at the edge, damp sand a metre or two up the bar; under water an olive film)
  float shN = shore + (v1n(wp.xz * 1.3) - 0.5) * 0.5 + (v1n(wp.xz * 5.0) - 0.5) * 0.12;
  float wetK = 1.0 - smoothstep(0.02, 0.6, shN), dampK = 1.0 - smoothstep(0.4, 2.4, shN + (v1n(wp.xz * 0.4) - 0.5) * 1.2);
  float keep = 1.0 - rockW * flatK * step(0.5, shore);
  wetK = max(wetK * keep, 0.0); dampK = max(dampK * keep, 0.0);
  col *= mix(1.0, 0.82, dampK * gravW) * mix(1.0, 0.55, wetK);${LOOK189.on ? `
  // LOOK189 the bars' flood line: dried pale silt over the stones a metre or two up from the water (its upper edge
  // ragged), the stones right at the edge stained dark olive by a film of algae
  float sl9 = smoothstep(0.7, 1.4, shN) * (1.0 - smoothstep(2.0, 3.2, shN + (v1n(wp.xz * 0.6 + 9.0) - 0.5) * 1.4)) * gravW * (1.0 - rockW) * step(0.0, shore);
  col = mix(col, mix(col, vec3(0.13, 0.12, 0.1) * (0.85 + 0.3 * v1n(wp.xz * 3.7)), 0.6 - 0.25 * gm), sl9 * 0.7);
  float al9 = (1.0 - smoothstep(0.0, 0.45, shN)) * step(-0.1, shore) * gravW;
  col = mix(col, col * vec3(0.74, 0.82, 0.58), al9 * 0.55);` : ''}
  float subK = smoothstep(0.0, -0.4, shore${LOOK186.on ? ' + (v1n(wp.xz * 0.8 + 3.0) - 0.5) * 0.3' : ''});
  col = mix(col, col * vec3(0.82, 0.95, 0.74) + vec3(0.0, 0.003, 0.0), subK);
  float stoneK = max(mC * aaC, mP * aaS) * gravW;
  v1Rough = mix(mix(mix(0.94, 0.86, rockW), mix(0.5, 0.22, stoneK), wetK * 0.9), 0.85, smoothstep(-0.05, -0.25, shore));${LOOK191.on ? `
  // LOOK191 the path's damp hollows glossy, their puddles a still dark mirror
  { float sw191 = (1.0 - gravW) * (1.0 - rockW); v1Rough = mix(v1Rough, ${LOOK191.low ? '0.8' : '0.45'}, mud191 * sw191); v1Rough = mix(v1Rough, 0.08, pud191 * sw191); }` : ''}
  // the least roughness (after the rain's gloss): the stones' fine relief can not glint pixel by pixel past a few
  // metres, and the bed under the water never does
  v1RMin = max(mix(0.5, 0.75, smoothstep(0.004, 0.03, px)) * max(gravW, rockW * 0.6), 0.85 * smoothstep(-0.05, -0.25, shore));${GROUND195.on ? `
  v1Gs *= 1.0 - sod5; v1RMin *= 1.0 - sod5 * 0.5; // (GROUND195 the sod: no stones' slopes)` : ''}${GROUND204.on ? `
  // GROUND204 rain: the film of water over the shelf's bare rock evens out its fine relief (the bump's 2 x 2 quad
  // derivatives along the crack net's grooves caught the wet sheen's Fresnel as dotted white lines)
  v1Aa *= 1.0 - ${GROUND204D.rainFlat.toFixed(3)} * clamp(uV204Wet, 0.0, 1.0) * rockW * flatK;${FIX208.on ? `
  // FIX208 (QA206: the net still there, on the cliff feet's steep faces too) the bump's quad derivatives break at
  // the coarse floor's triangle edges (2 x 2 blocks), and the wet floor's gloss lit each block: in rain the fine
  // relief is all but gone everywhere (the water film), not only on the shelf's flats
  v1Aa *= 1.0 - ${FIX208.rainBump.toFixed(2)} * clamp(uV204Wet, 0.0, 1.0);` : ''}` : ''}
${WAY386.on ? `  // WAY386 the desert's sand over it before the drifts begin
  float du8 = dust386(wp.xz);
  if (du8 > 0.003) { col = mix(col, sand386(wp.xz) * ${gain386('gorge')} * (0.94 + 0.12 * v1n(wp.xz * 23.0)), du8); v1H *= 1.0 - du8; v1Gs *= 1.0 - du8; v1Rough = mix(v1Rough, 0.93, du8); v1RMin = max(v1RMin, 0.8 * du8);${GROUND200.on ? ' v2Rec *= 1.0 - du8;' : ''} }
` : ''}  diffuseColor.rgb *= col;
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = v1Rough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = v1bump(normal, -vViewPosition, v1H, v1Aa);\nnormal = normalize(normal - (viewMatrix * vec4(v1Gs.x, 0.0, v1Gs.y, 0.0)).xyz);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.roughness = max(material.roughness, v1RMin);')
      .replace('#include <lights_fragment_begin>', GROUND200.on ? (LOOK235.on ? GRAZE235 : GRAZE200) : GRAZE182);
  };
  mat.customProgramCacheKey = () => 'valley171ground' + (LOOK189.on ? 'look189' : '') + (LOOK191.on ? 'look191' + (LOOK191.low ? 'L' : '') : '') + (GROUND195.on ? 'g195' : '') + (GROUND200.on ? 'g200' : '') + (GROUND204.on ? 'g204' : '') + (SHELF209.on ? 's209' : '') + (LOOK235.on ? 'l235' : '') + (L242 ? 'l242' + (low242 ? 'L' : '') : '') + (GORGE251.on && GORGE251.glb ? 'g251' : '') + (WAY386.on ? 'w386' : '');
  return mat;
}
function waterMaterial(scene, timeU, ripU, skyU, stoneU, legU) {
  const W = V164.water, W4 = WATER194.on, W4C = WATER194;
  const W5 = W4 && WATER204.on, G5 = WATER204.glint, F5 = WATER204.flow, L5 = WATER204.low ? WATER204.lowGain : 1;
  const D5 = LIGHT211.on && WATER204.low ? { ...WATER204.dusk, bounce: LIGHT211.ford.bounce, sheen: LIGHT211.ford.sheen } : WATER204.dusk;
  const F9 = W5 && FLOW209.on ? FLOW209 : null;
  const K1 = F9 && FORD211.on && L5 === 1 ? FORD211 : null;
  const k1 = (key) => (K1 ? K1[key] : 1);
  const N211 = W4 && NUSHI211W.on;
  const f2 = (v) => v.toFixed(3);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.07, metalness: 0, transparent: true, depthWrite: false });
  mat.name = 'Valley Water';
  mat.userData.noWx = true;
  const f3 = (a) => `vec3(${a.map((v) => v.toFixed(3)).join(', ')})`;
  const arenaD = (r) => `distance(vWp.xz, vec2(${ARENA.centre[0].toFixed(2)}, ${ARENA.centre[1].toFixed(2)})) - ${r.toFixed(1)}`;
  const opaque194 = !W4 ? '' : `
{
  // WATER194 the surface lit as the forest creek's: its mirror holds the live sky (sky.js's gradient, the low band
  // toward the sun, broad cloud, the sun's glow) above the gorge's walls in their own shaded rock tone (the mirrored
  // walls and sky were the fog's colour: at dusk one mauve sheet), Fresnel by the rippled normal; the mirror, the
  // water's body and the bed behind are weighed as light (the bed is seen through what the surface does not
  // reflect: the body lay over it as opaque paint); the flow lanes and drifting cat's paws make the mirror uneven
  vec3 vv = normalize(vViewPosition), nf = normalize(normal);
  float c184A = 1.0 - smoothstep(-4.0, 4.0, ${arenaD(ARENA.radius)});
  float fr = 0.02 + 0.98 * pow(1.0 - clamp(dot(nf, vv), 0.0, 1.0), 5.0);
  vec3 rw = (vec4(reflect(-vv, nf), 0.0) * viewMatrix).xyz;
  rw.y = max(rw.y, 0.012); rw = normalize(rw);
  float az = atan(rw.x, rw.z), elw = rw.y, tt = mod(uVTime, 600.0);
  vec3 sunW = vec3(0.0, 1.0, 0.0);
  float k211 = 0.0; // (LIGHT211 the low sun's share: 1 at dusk, 0 in a white noon sun, where w4Dusk is still ~0.6)
#if NUM_DIR_LIGHTS > 0
  sunW = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
  k211 = smoothstep(0.6, 0.9, clamp((directionalLights[0].color.r - directionalLights[0].color.b) / max(directionalLights[0].color.r, 1e-3), 0.0, 1.0));
#endif
  // the sky
  vec3 sky = mix(uS49Hor, uS49Zen, 1.0 - exp(-elw * uS49Shape.x));
  vec2 hz4 = normalize(rw.xz + vec2(1e-5, 0.0)), sz4 = normalize(sunW.xz + vec2(1e-5, 0.0));
  float azS = dot(hz4, sz4) * 0.5 + 0.5;
  sky = mix(sky, uS49Band.rgb, clamp(uS49Band.w * exp(-elw / 0.12) * mix(0.35, 1.0, azS * azS), 0.0, 1.0));
  vec2 cp = rw.xz / (elw + 0.09);
  float cl = v1n(cp * 1.1 + vec2(tt * 0.004, 0.0)) * 0.7 + v1n(cp * 2.9 + 7.0) * 0.3, th = mix(0.72, 0.26, uS49Cloud.x);
  sky = mix(sky, mix(uS49CShade, uS49CLit, 0.3 + 0.4 * cl), smoothstep(th - 0.08, th + 0.2, cl) * clamp(uS49Cloud.y, 0.0, 1.0) * 0.85);${W5 ? `
  // WATER204 at dusk the mirrored sky toward its warm low band and horizon (the near water mirrors the zenith: at
  // dusk its deep blue made the ford a navy sheet beside the creek's warm haze)
  sky = mix(sky, mix(uS49Hor, uS49Band.rgb, 0.5), ${D5.skyWarm.toFixed(2)} * w4Dusk);` : ''}
  sky = sky * uS49Gain + uS49Sun.rgb * uS49Sun.w * pow(max(dot(rw, sunW), 0.0), 24.0) * 0.4 * uS49Gain;
  // the walls: the fog's light greyed to the rock's (its lilac / blue off), broad tones (no streaks: in the 淵 they
  // mirrored as vertical stripes), darker low and in the basin's shade, the sunlit upper walls in the sun's colour
  float top = 0.32 + 0.12 * v1n(vec2(az * 5.0, 1.0)) + 0.05 * v1n(vec2(az * 23.0, 3.0)) + 0.28 * c184A;
  vec3 fogL = uVSky * 0.893;
  vec3 rock = mix(vec3(dot(fogL, vec3(0.3, 0.55, 0.15))), fogL, 0.3) * vec3(1.0, 0.94, 0.8);
  rock *= (0.5 + 0.35 * v1n(vec2(az * 7.0, elw * 7.0)) + 0.2 * v1n(vec2(az * 21.0, elw * 21.0) + 3.0)) * mix(0.75, 1.05, smoothstep(0.0, top, elw));
  rock *= (1.0 - c184A * (0.35 + 0.2 * v1n(vec2(az * 3.0, elw * 3.0 + 7.0)))) * mix(1.0, ${W5 ? D5.rock.toFixed(2) : '0.6'}, w4Dusk);
#if NUM_DIR_LIGHTS > 0
  {
    vec3 s9 = directionalLights[0].color; s9 = mix(vec3(dot(s9, vec3(0.3, 0.59, 0.11))), s9, 0.5);
    float lb9 = smoothstep(top - 0.16, top - 0.03, elw) * (1.0 - smoothstep(top - 0.01, top + 0.03, elw)) * (0.25 + 0.75 * v1n(vec2(az * 6.0, 2.0)));
    rock += s9 * ${LOOK189.waterSun.toFixed(3)} * lb9 * vec3(1.0, 0.86, 0.7) * (1.0 - 0.6 * c184A);${W5 ? `
    // WATER204 at dusk the walls' sunlit upper part in the mirror in the low sun's warm colour, broken in broad
    // patches (the real walls over the ford stand orange-lit; their mirror was a dim grey)
    vec3 s5 = directionalLights[0].color; s5 = mix(vec3(dot(s5, vec3(0.3, 0.59, 0.11))), s5, 0.6);
    float lw5 = smoothstep(top * 0.25, top * 0.8, elw) * (0.55 + 0.45 * v1n(vec2(az * 4.0, elw * 5.0) + 11.0)) * (1.0 - 0.7 * c184A);
    rock += s5 * ${(D5.wall * L5).toFixed(3)} * lw5 * vec3(1.0, 0.82, 0.62) * w4Dusk;` : ''}
  }
#endif
  vec3 refl = mix(rock, sky, smoothstep(top - 0.05, top + 0.08, elw));
  // rough water far off is no full mirror (the creek's cap); glassy lanes and calm patches mirror more
  fr = min(fr, mix(1.0, ${W4C.fresFar[2].toFixed(2)}, smoothstep(${W4C.fresFar[0].toFixed(1)}, ${W4C.fresFar[1].toFixed(1)}, length(vViewPosition))));
  float slick = v1n(vWp.xz * 0.45 + vec2(0.0, -tt * 0.12)) * 0.65 + v1n(vWp.xz * vec2(1.3, 0.9) + vec2(87.0, 87.0 - tt * 0.5 * (0.3 + 0.7 * w4Run))) * 0.35;
  refl *= (0.6 + 0.8 * slick) * (0.8 + 0.4 * w4Lane);${W5 ? `
  // WATER204 the chop's facets drifting down with the current swing the mirror; at dusk a soft sky sheen everywhere
  // (the creek's, in shade: the surface read only where the bed showed)
  refl *= ${K1 ? 'max(' : ''}1.0 + ${(F9 ? F9.mirror : F5.mirror).toFixed(2)}${K1 ? ` * (1.0 + ${f2(K1.mirror - 1)} * w9Out) * (1.0 + ${f2(K1.duskMirror - 1)} * w4Dusk * w9Out)` : ''} * w4Str${K1 ? `, ${f2(K1.floor)})` : ''};
  fr = max(fr, ${(D5.sheen * L5).toFixed(3)} * w4Dusk${D5 !== WATER204.dusk ? ' * k211' : ''});` : ''}
  float F = fr * (1.0 - v1Foam) * v1Edge;${N211 ? `
  // NUSHI211 over the boss's submerged hide only a thin film of water lies above it, broken by the body: the body's
  // colour / opacity were the bed's depth and the mirror a still pool's (at q=high, unclamped in HDR, they laid a pale
  // glassy sheet over the dark hide)
  float n211 = 0.0;
  {
    vec2 pa = vWp.xz - uN211S.xy, ba = uN211S.zw - uN211S.xy;
    float h211 = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
    n211 = clamp(uN211K.y, 0.0, 1.0) * (1.0 - smoothstep(uN211K.x - ${NUSHI211W.soft[0].toFixed(2)}, uN211K.x + ${NUSHI211W.soft[1].toFixed(2)}, length(pa - ba * h211)));
  }
  F *= 1.0 - ${NUSHI211W.mirror.toFixed(2)} * n211;` : ''}
  // the light falling on the water here (sun through its shadows, the sky's fill), greyed: the body's fill, and the
  // bed's light gathered by the ripples into a moving web (bright lines over the bed; between them the bed is seen
  // dimmer through the surface: w4Lens). The specular glints are the surface's own: not weighed by the body's alpha
  vec3 irr = clamp(totalDiffuse / max(diffuseColor.rgb, vec3(1e-3)), 0.0, 60.0) * RECIPROCAL_PI;
  vec3 irrN = mix(vec3(dot(irr, vec3(0.3, 0.55, 0.15))) * vec3(1.0, 0.97, 0.9), irr, 0.25);
  vec3 body = totalDiffuse + irrN * ${f3(W.scat)} * ${(W4C.fill * 10).toFixed(2)} * (0.45 + 0.55 * clamp(vW.x * 1.6, 0.0, 1.0)) * (1.0 - v1Foam) * (1.0 - 0.6 * c184A);
  float aB = clamp(diffuseColor.a, 0.0, 1.0);${N211 ? `
  aB *= 1.0 - ${NUSHI211W.haze.toFixed(2)} * n211; // (NUSHI211 the thin film over the hide)` : ''}${W5 ? `
  // WATER204 the lit walls' warm light thrown down into the gorge at dusk (the bed and the body had only the sky's
  // blue fill: navy): into the body here, onto the bed below (caus); the chop's drifting facets swing the body
  vec3 b5 = vec3(0.0);
  float d211 = 0.0; // (LIGHT211 the low sun's share: 1 at dusk, 0 in a white noon sun)
#if NUM_DIR_LIGHTS > 0
  { vec3 s5 = directionalLights[0].color; b5 = mix(vec3(dot(s5, vec3(0.3, 0.59, 0.11))), s5, 0.6) * vec3(1.0, 0.8, 0.6) * ${(D5.bounce * L5).toFixed(3)} * w4Dusk * (1.0 - 0.6 * c184A) * (1.0 - 0.75 * c184D);${D5 !== WATER204.dusk ? `
    b5 *= k211; d211 = k211 * w4Dusk;` : ''}
  }
#endif
  body = (body + b5 * ${f3(W.scat)} * ${(W4C.fill * 10).toFixed(2)} * (1.0 - v1Foam)) * ${K1 ? 'max(' : '('}1.0 + ${(F9 ? F9.body : F5.body).toFixed(2)}${K1 ? ` * (1.0 + ${f2(K1.body - 1)} * w9Out)` : ''} * w4Str${K1 ? `, ${f2(K1.floor)})` : ')'};` : ''}
  // (the web's gain by the share of the light that is the sun's: under the sky's light alone the bed's shimmer is
  // what the eye follows; in sun the same gain drew a swimming pool's white net over the stones, and the dimming
  // between its lines blurred the cobbles)
  float sunK = clamp(dot(reflectedLight.directDiffuse, vec3(0.3, 0.55, 0.15)) / max(dot(totalDiffuse, vec3(0.3, 0.55, 0.15)), 1e-5), 0.0, 1.0);
  float Tb = (1.0 - aB) * mix(1.0, w4Lens, v1Edge * (1.0 - 0.3 * sunK));
  float aOut = clamp(1.0 - Tb * (1.0 - F), 0.0, 1.0);${W5 && D5 !== WATER204.dusk ? `
  // LIGHT211 (q=low: no post pass, the frame tone-mapped in this shader before the blend) the bounce on the bed over
  // a thin clear sheet came out as (light / alpha) clipped to white x alpha: a dark net along the web's clear lines.
  // At dusk the water carries at least floor of its own light (a faintly milky, warm-lit body over the stones)
  aOut = max(aOut, ${LIGHT211.ford.floor.toFixed(2)} * d211 * v1Edge);` : ''}
  vec3 caus = irrN * vec3(0.13, 0.12, 0.1) * (w4Caus * mix(${W4C.caus[0].toFixed(2)}, ${W5 ? F5.caus.toFixed(2) : W4C.caus[1].toFixed(2)}${K1 ? ` * (1.0 + ${f2(K1.caus - 1)} * w4Run * w9Out)` : ''}, sunK) + ${W4C.bedFill.toFixed(2)} * smoothstep(0.0, 0.06, vW.x)) * (1.0 - aB) * (1.0 - F) * v1Edge;${W5 ? `
  caus += b5 * vec3(0.13, 0.12, 0.1) * (1.0 + w4Caus * ${D5 !== WATER204.dusk ? LIGHT211.ford.web.toFixed(2) : '1.5'}) * smoothstep(0.0, 0.06, vW.x) * (1.0 - aB) * (1.0 - F) * v1Edge; // (WATER204 the bounce on the bed, gathered by the web too)` : ''}${N211 ? `
  caus *= 1.0 - ${NUSHI211W.web.toFixed(2)} * n211; // (NUSHI211 the bed's light web is not on the hide)` : ''}
  // sun glints (the creek's): a fine fast normal over the ripples, a sharp lobe in HDR for the bloom, only where
  // the sun gets through (its share of the light here), faded by the pixel's footprint
  vec3 glint = vec3(0.0);${W5 ? `
  // WATER204 the spots where the sun may glint: a few, drifting down with the current, their mean past the
  // pixel's footprint (no swimming specks far off)
  float gS5 = smoothstep(${G5.spot[0].toFixed(2)}, ${G5.spot[1].toFixed(2)}, v1n(vec2(vWp.x * ${G5.cell.toFixed(2)}, (vWp.z - tt * ${G5.drift.toFixed(2)}) * ${G5.cell.toFixed(2)}) + 91.0));
  gS5 = mix(gS5, 0.06, smoothstep(0.06, 0.15, v1Px));` : ''}
#if NUM_DIR_LIGHTS > 0
  if (sunK > 0.05) {
    vec2 gp = vWp.xz * 11.0 + vec2(tt * 0.5, -tt * 1.3);
    vec3 g1 = w4nd(gp), g2 = w4nd(vWp.xz * 23.0 - vec2(tt * 0.9, tt * 1.9) + 40.0);
    vec3 gN = normalize(vec3(-w4G.x, 1.0, -w4G.y) - vec3(g1.y + 0.6 * g2.y, 0.0, g1.z + 0.6 * g2.z) * ${W4C.glint[0].toFixed(3)});
    vec3 vw = normalize((vec4(-vv, 0.0) * viewMatrix).xyz);
    float fpG = v1Px, pw = mix(700.0, 220.0, smoothstep(0.01, 0.07, fpG));
    float sp = pow(max(dot(reflect(vw, gN), sunW), 0.0), pw) * ${W4C.glint[1].toFixed(1)} * (pw / 700.0);
    glint = directionalLights[0].color * sp * sunK * clamp(sunW.y * 3.0, 0.0, 1.0) * v1Edge * (1.0 - v1Foam) * (1.0 - 0.5 * smoothstep(8.0, 30.0, length(vViewPosition)));${W5 ? `
    glint *= gS5 * (1.0 - ${(1 - G5.pool).toFixed(2)} * c184A); // (WATER204 only in the sparse spots)` : ''}
  }
#endif${W5 ? `
  // WATER204 the surface's own sun specular (roughness 0.07 over the ripples) capped outside the sparse spots: round
  // the legs in the 淵 every ripple facing the sun went white, a field of glitter; the spots keep the few hot ones
  vec3 dS5 = reflectedLight.directSpecular;
  dS5 *= mix(min(1.0, ${G5.cap.toFixed(2)} / max(dot(dS5, vec3(0.3, 0.55, 0.15)), 1e-4)), 1.0, gS5);
  vec3 spec5 = reflectedLight.indirectSpecular + dS5;
  outgoingLight = (body * aB * (1.0 - F) + refl * F + caus + glint + spec5 * v1Edge * (1.0 - 0.6 * v1Foam)) / max(aOut, 1e-3);` : `
  outgoingLight = (body * aB * (1.0 - F) + refl * F + caus + glint + totalSpecular * v1Edge * (1.0 - 0.6 * v1Foam)) / max(aOut, 1e-3);`}
  diffuseColor.a = aOut;
}
#include <opaque_fragment>`;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uVTime = timeU; sh.uniforms.uVRip = ripU; sh.uniforms.uVSky = skyU; sh.uniforms.uR80 = WX_UNIFORMS.uR80;
    if (LOOK186.on) { sh.uniforms.uV186S = stoneU; sh.uniforms.uV186L = legU; }
    if (W4) for (const k of ['uS49Zen', 'uS49Hor', 'uS49Band', 'uS49Sun', 'uS49Shape', 'uS49Gain', 'uS49Cloud', 'uS49CLit', 'uS49CShade']) sh.uniforms[k] = SKY49_UNIFORMS[k];
    if (N211) { sh.uniforms.uN211S = { value: NUSHI211W.seg }; sh.uniforms.uN211K = { value: NUSHI211W.k }; }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aW;\nvarying vec4 vW;\nvarying vec3 vWp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = aW;\nvWp = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uVTime; uniform vec4 uVRip[${V164.ripple.n}]; uniform vec3 uVSky; uniform vec4 uR80;
${LOOK186.on ? `uniform vec4 uV186S[${LOOK186.wakeN}]; uniform vec4 uV186L;` : ''}
varying vec4 vW; varying vec3 vWp;
float v1H = 0.0; float v1Edge = 1.0; float v1Foam = 0.0; float c184D = 0.0;
${GLSL_NOISE}${W4 ? `
// WATER194 the live sky (sky.js) for the mirror; the surface's world-space ripple slope (w4G), the bed's light through
// it (w4Lens), the flow lanes (w4Lane), the share of running water (w4Run), the hour's dusk share (w4Dusk)
uniform vec3 uS49Zen, uS49Hor, uS49CLit, uS49CShade; uniform vec4 uS49Band, uS49Sun, uS49Shape, uS49Cloud; uniform float uS49Gain;
vec2 w4G = vec2(0.0); float w4Lens = 1.0; float w4Caus = 0.0; float w4Lane = 0.5; float w4Run = 0.0; float w4Dusk = 0.0;${W5 ? `
float w4Str = 0.0; // WATER204 the chop's drifting facets (-1..1, 0 on still water)` : ''}${F9 ? `
float w9Band = 0.0; // FLOW209 the wave crests' light bands on the bed (-1..1)
float w9Out = 1.0; // FLOW209 0 in the 淵 and its still shallow rim (no current there to carry anything)` : ''}${N211 ? `
uniform vec4 uN211S; uniform vec2 uN211K; // NUSHI211 the boss's spine on the ground, (half-width, on)` : ''}
// value noise with its analytic gradient: x the value, yz d/dp
vec3 w4nd(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = v1h(i), b = v1h(i + vec2(1.0, 0.0)), c = v1h(i + vec2(0.0, 1.0)), d = v1h(i + vec2(1.0, 1.0));
  float k1 = b - a, k2 = c - a, k3 = a - b - c + d;
  return vec3(a + k1 * u.x + k2 * u.y + k3 * u.x * u.y, du * (vec2(k1, k2) + k3 * u.yx)); }` : ''}`)
      .replace('#include <map_fragment>', `
{
  // VALLEY171: clear running water. The bed (the ground mesh, darkened and filmed under water) shows through the
  // shallows; the body's own colour builds with the light's path through it (per channel, by the real depth); the
  // surface is streaked along the flow and chops up over the riffles; foam in broken lines at the banks, round the
  // stones in the water (aW.w) and over the fast shallows; the wader's rings drift off downstream
  float depth = max(vW.x, 0.0), t = uVTime; vec2 fl = normalize(vW.yz + vec2(1e-4, 0.0)), q = vWp.xz;
${LOOK186.on ? `  // LOOK186 the depth's contours broken up (the body's colour and the chop followed the terrain grid's straight
  // depth steps: faint bright bands across the ford)
  depth = max(depth + ((v1n(q * 0.6) - 0.5) * 0.14 + (v1n(q * 2.1 + 5.0) - 0.5) * 0.05) * smoothstep(0.0, 0.15, depth), 0.0);` : ''}
  vec2 fp = vec2(-fl.y, fl.x);
  float px = max(length(dFdx(vWp)), length(dFdy(vWp)));
  v1Px = px;
  float aa = 1.0 - smoothstep(0.05, 0.25, px), aa2 = 1.0 - smoothstep(0.02, 0.08, px);
  float calm = smoothstep(0.2, 0.8, depth);
  float sp = mix(1.5, 0.35, calm);
  // ROAD177 streaks drifting down by a flow map (two phases, blended), in a frame along the gorge (z). They were in
  // coordinates rotated to the per-vertex flow about the world origin: 160 m out, the flow's small turn from vertex
  // to vertex sheared the pattern by metres per 0.5 m cell, and the grid's rows and diagonals showed as dotted lines
  float ph1 = fract(t * 0.5), ph2 = fract(t * 0.5 + 0.5), bw = abs(1.0 - 2.0 * ph1);
  vec2 qs = q.yx, fs = fl.yx;
  vec2 oa1 = fs * (ph1 * 2.0 * sp * 1.2), oa2 = fs * (ph2 * 2.0 * sp * 1.2), ob1 = fs * (ph1 * 2.0 * sp * 0.4), ob2 = fs * (ph2 * 2.0 * sp * 0.4);
  float n1 = mix(v1n((qs - oa1) * vec2(0.55, 1.4)), v1n((qs - oa2) * vec2(0.55, 1.4) + 31.0), bw);
  float n2 = mix(v1n((qs - oa1) * vec2(1.6, 3.8) + 5.0), v1n((qs - oa2) * vec2(1.6, 3.8) + 37.0), bw);
  float n3 = mix(v1n((qs - ob1) * vec2(4.5, 6.5) + 11.0), v1n((qs - ob2) * vec2(4.5, 6.5) + 43.0), bw), n4 = v1n(q * 2.3 + vec2(t * 0.21, -t * 0.17) + 3.0);
  float n5 = mix(v1n((qs - ob1) * vec2(11.0, 13.0) + 17.0), v1n((qs - ob2) * vec2(11.0, 13.0) + 49.0), bw);
  // the blend of two phases flattens the contrast toward 0.5: back out
  n1 = 0.5 + (n1 - 0.5) * 1.35; n2 = 0.5 + (n2 - 0.5) * 1.35; n3 = 0.5 + (n3 - 0.5) * 1.35; n5 = 0.5 + (n5 - 0.5) * 1.35;
  float chop = (1.0 - calm) * (0.6 + 0.4 * v1n(q * 0.4 + 2.0));
  // ROAD177 the fine streaks are 15 / 8 cm across the flow: faded by the pixel's own size before they alias into
  // dotted lines (their glints and the riffle foam on them read as rows of dots a few metres out at dusk)
  float aa3 = 1.0 - smoothstep(0.012, 0.05, px), aa5 = 1.0 - smoothstep(0.005, 0.022, px);
  n3 = mix(0.5, n3, aa3); n5 = mix(0.5, n5, aa5);
  v1H = ${W4 ? '0.4 * (' : '('}n1 * 0.07 * v1bl(1.4) + n4 * 0.025 * v1bl(2.3) + n2 * 0.03 * v1bl(3.8)) + (n3 * 0.012 * v1bl(6.5) + n5 * 0.006 * v1bl(13.0)) * (0.35 + chop);${W4 ? `
  // WATER194 the surface's own slope in world space (analytic: the screen-derivative bump above came out in 2 x 2
  // blocks and was too weak to break the mirror, which then banded with the screen's rows), three layers drifting
  // down the gorge (+z) at the current's speed (one fixed direction: no flow-map pulse, no shear), small on still
  // water; and the bed's light through it: a soft web of brighter lines (light gathered under the crests) drifting
  // over the shallows (the forest creek's bed shimmers through its rippled surface: the ford's lay still)
  {
    float tt = mod(t, 600.0);
    float c4D = (1.0 - smoothstep(${(ARENA.radius - 6).toFixed(1)}, ${(ARENA.radius + 2).toFixed(1)}, distance(vWp.xz, vec2(${ARENA.centre[0].toFixed(2)}, ${ARENA.centre[1].toFixed(2)})))) * smoothstep(0.15, 1.6, depth);
    w4Run = (1.0 - calm * 0.75) * (1.0 - c4D);
    vec3 r1 = w4nd(vec2(q.x * 2.2, (q.y - tt * ${W4C.speed[0].toFixed(2)}) * 0.75) + 3.0);
    vec3 r2 = w4nd(vec2(q.x * 3.6 + tt * 0.07, (q.y - tt * ${W4C.speed[1].toFixed(2)}) * 2.6) + 11.0);
    vec3 r3 = w4nd(vec2(q.x * 8.5 - tt * 0.1, (q.y - tt * ${W4C.speed[2].toFixed(2)}) * 7.0) + 23.0);
    // still water: slow cat's paws in no one direction
    vec3 r4 = w4nd(q * 1.7 + vec2(tt * 0.09, -tt * 0.06) + 41.0);
    vec2 g4 = vec2(r1.y * 2.2, r1.z * 0.75) * ${W4C.rip[0].toFixed(3)} * v1bl(2.2) + vec2(r2.y * 3.6, r2.z * 2.6) * ${W4C.rip[1].toFixed(3)} * v1bl(3.6)
      + vec2(r3.y * 8.5, r3.z * 7.0) * ${W4C.rip[2].toFixed(3)} * aa3;
    w4G = g4 * mix(${W4C.still.toFixed(2)}, ${W5 ? F5.rip.toFixed(2) : '1.0'}, w4Run) + r4.yz * 1.7 * 0.012 * (1.0 - w4Run) * v1bl(1.7);
    w4Lane = clamp(0.5 + (r1.x - 0.5) * 1.6, 0.0, 1.0);${W5 ? `
    // WATER204 the chop's facets: patches a hand or two across, shorter along the current than across it, carried
    // down at its speed (the ford's long flow lines drifted along their own length: little changed from frame to
    // frame), faded with the pixel's footprint
    {
      vec2 sq = vec2(q.x * ${F5.cell[0].toFixed(2)} + r1.x * 0.7, (q.y - tt * ${F5.speed.toFixed(2)}) * ${F5.cell[1].toFixed(2)});
      float s5 = v1n(sq + 131.0) * 0.65 + v1n(sq * vec2(2.1, 1.9) + vec2(7.0, -tt * 0.6)) * 0.35;
      w4Str = clamp((s5 - 0.5) * 2.6, -1.0, 1.0) * w4Run * (1.0 - smoothstep(0.08, 0.25, v1Px));
    }` : ''}${F9 ? `
    // FLOW209 wavelets with their crests across the current (a hand to a forearm apart), carried down at its speed,
    // their crests bent by the long flow lines (r1); a finer set over them faster; each crest gathers the light into
    // a soft band on the bed (w9Band) that drifts with it
    {
      w9Out = smoothstep(1.05, 1.45, distance(vWp.xz, vec2(${VALLEY.pool.centre[0].toFixed(2)}, ${VALLEY.pool.centre[1].toFixed(2)})) / ${VALLEY.pool.radius.toFixed(2)});${K1 ? `
      w4Str = clamp(w4Str * (1.0 + ${f2(K1.str - 1)} * w9Out), -1.0, 1.0); // (FORD211 the chop's facets in more contrast)` : ''}
      vec3 a9 = w4nd(vec2(q.x * ${f2(F9.wave.cell[0])} + r1.x * 0.8, (q.y - tt * ${f2(F9.wave.speed * k1('speed'))}) * ${f2(F9.wave.cell[1])}) + 171.0);
      vec3 b9 = w4nd(vec2(q.x * ${f2(F9.fine.cell[0])} - tt * 0.05 + r2.x * 0.5, (q.y - tt * ${f2(F9.fine.speed * k1('speed'))}) * ${f2(F9.fine.cell[1])}) + 191.0); // (FORD211 x speed)
      vec2 g9 = vec2(a9.y * ${f2(F9.wave.cell[0])}, a9.z * ${f2(F9.wave.cell[1])}) * ${f2(F9.wave.slope * k1('slope'))} * v1bl(${f2(F9.wave.cell[1])})
        + vec2(b9.y * ${f2(F9.fine.cell[0])}, b9.z * ${f2(F9.fine.cell[1])}) * ${f2(F9.fine.slope * k1('slope'))} * v1bl(${f2(F9.fine.cell[1])}); // (FORD211 x slope)
      w4G += g9 * w4Run * w9Out;
      w9Band = clamp((a9.x - 0.5) * 2.4 + (b9.x - 0.5) * 0.8, -1.0, 1.0) * w4Run * w9Out * v1bl(${f2(F9.wave.cell[1])});
    }` : ''}
    vec2 cq = vec2(q.x * 3.6 + r1.x * 0.9, (q.y - tt * ${W5 ? F5.web.toFixed(2) : '0.42'}) * 2.9 + r2.x * 0.8);
    float cw = pow(1.0 - abs(v1n(cq) - v1n(cq * 1.37 + vec2(5.0, -tt * 0.5))), 4.0);
    float lk = ${W5 ? F5.lens.toFixed(2) : W4C.lens.toFixed(2)} * smoothstep(0.0, ${W4C.lensD[0].toFixed(2)}, depth) * (1.0 - smoothstep(0.15, ${W4C.lensD[1].toFixed(2)}, depth)) * (1.0 - smoothstep(0.025, 0.07, px)) * (1.0 - c4D);
    float web = smoothstep(0.2, 0.9, cw);
    lk *= 0.45 + 0.55 * smoothstep(0.3, 0.7, v1n(vec2(q.x * 0.5, (q.y - tt * 0.3) * 0.4) + 61.0)); // (in drifting patches, not one even net)
    w4Lens = 1.0 - lk * (1.0 - web); w4Caus = lk * web;${K1 ? `
    // FORD211 on the running water the web's lines brighter (web) and the bed between them dimmer (dim: the bed seen
    // less through the surface there, a pure darkening: the added light over the bed is a grey veil, milky in sun)
    w4Caus *= 1.0 + ${f2(K1.web - 1)} * w4Run * w9Out;
    w4Lens = 1.0 - min(lk * (1.0 + ${f2(K1.dim - 1)} * w4Run * w9Out), 0.9) * (1.0 - web);` : ''}${F9 ? `
    // FLOW209 the wave crests' bands on the bed: brighter under a crest, dimmer under a trough
    {
      float k9 = ${f2(F9.lens)} * smoothstep(0.0, ${W4C.lensD[0].toFixed(2)}, depth) * (1.0 - smoothstep(0.15, ${W4C.lensD[1].toFixed(2)}, depth)) * (1.0 - smoothstep(0.03, 0.09, px)) * (1.0 - c4D);
      w4Lens *= 1.0 - ${K1 ? `min(k9 * ${f2(0.6 * K1.trough)}, 0.85)` : 'k9 * 0.6'} * max(-w9Band, 0.0);
      w4Caus += k9 * ${f2(k1('lens'))} * max(w9Band, 0.0); // (FORD211 x lens / trough)
    }` : ''}
#if NUM_DIR_LIGHTS > 0
    vec3 sw4 = directionalLights[0].color;
    w4Dusk = smoothstep(0.25, 0.6, clamp((sw4.r - sw4.b) / max(sw4.r, 1e-3), 0.0, 1.0));
#endif
  }` : ''}
  float ring = 0.0, leg = 0.0;
  for (int i = 0; i < ${V164.ripple.n}; i++) {
    vec4 r = uVRip[i]; float age = t - r.z;
    if (r.w > 0.0 && age > 0.0 && age < ${V164.ripple.life.toFixed(1)}) {
      vec2 c = r.xy + fl * age * 0.35 * (1.0 - calm * 0.6);
      float dd = distance(q, c), d = dd - (0.2 + age * 0.75);
      float fade = (1.0 - age / ${V164.ripple.life.toFixed(1)}); fade *= fade;
      float w = sin(d * 22.0) * exp(-abs(d) * 4.5) * fade * r.w;
      v1H += w * 0.012 * v1bl(3.5); ring += abs(w) * smoothstep(0.0, 0.5, age);
      leg = max(leg, (1.0 - smoothstep(0.12, 0.45, dd)) * (1.0 - smoothstep(0.0, 0.5, age)) * r.w);
    }
  }
  // LOOK182 rain on the water: each drop a ring spreading and dying (two layers of cells, own phase each), on the
  // surface only (the wet gravel keeps its own look), faded with distance like the rest of the fine relief
  if (uR80.x > 0.01) {
    float rh = 0.0;
    for (int l = 0; l < 2; l++) {
      vec2 p = q * 1.9 + float(l) * 7.3, ci = floor(p), cf = fract(p);
      vec2 c = 0.2 + 0.6 * v1h2(ci + float(l) * 13.0);
      float ph = fract(uR80.y * 0.9 + v1h(ci + 5.0 + float(l) * 3.0)), d = length(cf - c) - ph * 0.45;
      rh += sin(d * 55.0) * (1.0 - smoothstep(0.0, 0.07, abs(d))) * (1.0 - ph) * (1.0 - ph);
    }
    v1H += rh * 0.0035 * min(uR80.x, 1.0) * v1bl(16.0);
  }
  // body: extinction by the light's path (down and back up), in-scattered olive-teal
  vec3 tr = exp(-${f3(W.absorb)} * depth * 2.2);
  float trM = dot(tr, vec3(0.3, 0.45, 0.25));
  vec3 wc = ${f3(W.scat)} * (0.6 + 0.4 * n1);
  // CLIFF184 the 淵's deep middle: the light goes down and does not come back (a dark green-black hole, broken by the
  // drift of the surface) - its lit body was an even pale sheet in sun, edged hard where the bed drops away
  c184D = (1.0 - smoothstep(${(ARENA.radius - 6).toFixed(1)}, ${(ARENA.radius + 2).toFixed(1)}, distance(vWp.xz, vec2(${ARENA.centre[0].toFixed(2)}, ${ARENA.centre[1].toFixed(2)})))) * smoothstep(0.15, 1.6, depth);
  wc *= 1.0 - c184D * (0.55 + 0.15 * n1);
  float a = clamp(1.0 - trM, 0.0, 0.96);${W5 ? `
  a *= mix(1.0, ${D5.clear.toFixed(2)}, w4Dusk * (1.0 - c184D)); // (WATER204 at dusk the bed seen through more of the body)` : ''}
  v1Edge = smoothstep(0.0, 0.035, vW.x + (n2 - 0.5) * 0.03);
  // foam
  float bank = (1.0 - smoothstep(0.0, 0.05 + px * 2.0, depth)) * smoothstep(0.45, 0.8, v1n(q * 4.0 + t * 0.12) * 0.6 + v1n(q * 9.0 - t * 0.2) * 0.3 * aa2 + n4 * 0.25) * (1.0 - 0.5 * smoothstep(0.02, 0.1, px));
  float riff = (1.0 - smoothstep(0.08, 0.35, depth)) * chop * smoothstep(0.7, 0.86, n3 * 0.6 + n5 * 0.5) * smoothstep(0.35, 0.65, n1);
  // LOOK182 round a stone only a broken lace on its upstream side and in its wake (was a full bright ring round
  // every stepping stone, glowing at dusk)
  float stoneF = smoothstep(0.7, 1.0, vW.w) * smoothstep(0.6, 0.85, n5 * 0.45 + n2 * 0.35 + n1 * 0.2 + vW.w * 0.15) * 0.7;
  float wf6 = 0.0;
${LOOK186.on ? `  // LOOK186 the current made visible (the forest creek as the reference: the ford was a still clear sheet). Long flow
  // lines drift down it (lighter crests, darker troughs, foam strung along the fastest in the shallows); each stone in
  // the water and the wader's legs part it: a bow of foam upstream, the two arms of a V spreading downstream with
  // their ripples, a churned streak straight behind; the shallows chop up over the bed
  {
    float sh6 = (1.0 - smoothstep(0.12, 0.7, depth)) * (1.0 - c184D);
    float fl6 = mix(v1n((qs - oa1 * 1.5) * vec2(0.3, 2.4) + 61.0), v1n((qs - oa2 * 1.5) * vec2(0.3, 2.4) + 73.0), bw);
    fl6 = clamp(0.5 + (fl6 - 0.5) * 1.4, 0.0, 1.0);
    v1H += (fl6 - 0.5) * 0.05 * v1bl(2.4) * (0.4 + 0.6 * sh6);
    wc *= 0.86 + 0.28 * fl6 * (0.5 + 0.5 * sh6);
    float br6 = smoothstep(0.5, 0.8, n5 * 0.55 + n3 * 0.45);
    wf6 += sh6 * smoothstep(0.8, 0.95, fl6) * br6 * 0.22 * aa2;
    float wk6 = 0.0;
    for (int i = 0; i < ${LOOK186.wakeN + 1}; i++) {
      vec4 s = i < ${LOOK186.wakeN} ? uV186S[i] : vec4(uV186L.x, uV186L.y, uV186L.w, uV186L.z);
      if (s.w < 0.01) continue;
      vec2 rel = q - s.xy; float r0 = max(s.z, 0.05), dl = length(rel);
      if (dl > r0 + 6.0) continue;
      float al = dot(rel, fl), ac = dot(rel, fp), tt = al + r0 * 0.2, tp = max(tt, 0.0);
      float arm = abs(abs(ac) - (r0 * 0.85 + tp * 0.38));
      float wv = step(0.0, tt) * exp(-arm * arm / (0.01 + tp * 0.02)) * exp(-tp * 0.9);
      float core = step(0.0, al) * (1.0 - smoothstep(r0 * 0.35, r0 * 0.8 + max(al, 0.0) * 0.2, abs(ac))) * exp(-max(al, 0.0) * 1.1);
      float bow = (1.0 - smoothstep(0.02, 0.16 + 0.1 * n2, abs(dl - r0 * 1.02))) * smoothstep(0.1, -0.8, al / r0);
      ${LOOK189.on ? `// (LOOK189 thinner and more broken: in sun the first stone's bow and churned core read as a white cotton blob)
      float br9 = smoothstep(0.56, 0.84, n5 * 0.55 + n3 * 0.45);
      wk6 += (wv * 0.22 * br6 + (core * 0.26 + bow * 0.3) * br9) * s.w;` : 'wk6 += (wv * 0.25 + core * 0.5 + bow * 0.55) * br6 * s.w;'}
      v1H += (sin(arm * 34.0 - tp * 6.0) * exp(-arm * 5.0) * step(0.0, tt) * exp(-tp * 0.7) * 0.012 + (core + bow) * (n5 - 0.5) * 0.02) * s.w * v1bl(5.0)${W4 ? ' * 0.3' : ''};${W4 ? `
      // (WATER194 the wake's ripples a third as steep: in the stronger mirror their screen-derivative bump showed
      // as blocky hatching round the stepping stones; the analytic slope carries the arms' tilt instead)
      w4G += fl * (step(0.0, tt) * exp(-arm * 5.0) * exp(-tp * 0.7) * cos(arm * 22.0 - tp * 4.0 - t * 3.0) * 0.05) * s.w * v1bl(4.0);` : ''}
    }
    wf6 += clamp(wk6, 0.0, ${LOOK189.on ? '0.5' : '0.7'}) * aa2;
    v1H += sh6 * (n5 - 0.5) * 0.012 * v1bl(13.0) * aa5;
  }` : ''}
  float foam = clamp(bank * 0.7 + riff * 0.5 + stoneF * ${LOOK189.on ? '0.36' : '0.55'} + ring * 0.1 + leg * 0.6 * smoothstep(0.45, 0.65, n5) + wf6, 0.0, 1.0) * aa;${LOOK189.on ? `
  // LOOK189 the 淵 (was a flat disc with a hard rim): the body darkening steadily from its shallow rim to its deep
  // middle, the rim itself a soft wide shallow over the wet stones (no line where the water starts), still water
  // without the river's bank foam
  {
    float pd9 = distance(vWp.xz, vec2(${VALLEY.pool.centre[0].toFixed(2)}, ${VALLEY.pool.centre[1].toFixed(2)})) / ${VALLEY.pool.radius.toFixed(2)};
    float inP = 1.0 - smoothstep(1.05, 1.3, pd9);
    wc *= mix(1.0, 0.38 + 0.12 * n1, inP * (1.0 - smoothstep(0.1, 0.85, pd9)));
    v1Edge = mix(v1Edge, smoothstep(0.0, 0.16, vW.x + (n2 - 0.5) * 0.05), inP);
    foam *= 1.0 - 0.75 * inP * (1.0 - smoothstep(0.0, 0.12, depth));
  }` : ''}${W4 ? `
  // WATER194 the foam as thin broken lines of lace drifting with the current (round the stepping stones it read as
  // soft white blobs, glowing at dusk), in a foam white that dims with the dusk light
  {
    float tt = mod(t, 600.0);
    vec2 lq = vec2(q.x * 3.2, (q.y - tt * 0.6) * 1.3);
    float ln = v1n(lq + vec2(v1n(lq * vec2(0.5, 0.3) + 3.0) * 1.6, 0.0)), ln2 = v1n(lq * 2.1 + vec2(9.0, v1n(lq * 0.7 + 5.0)));
    float lace = max(1.0 - smoothstep(0.0, 0.05 + px * 1.5, abs(ln - 0.5)), 1.0 - smoothstep(0.0, 0.04 + px * 2.0, abs(ln2 - 0.5)));
    foam *= ${(1 - W4C.lace).toFixed(2)} + ${W4C.lace.toFixed(2)} * lace;
    // and strung out along the running shallows in patches, drifting (the creek's foam streaks)
    float lm = smoothstep(0.6, 0.8, v1n(vec2(q.x * 0.6, (q.y - tt * 0.6) * 0.25) + 51.0)) * smoothstep(0.3, 0.65, v1n(lq * vec2(1.4, 2.6) + 77.0));
    foam = max(foam, lace * lm * ${W5 ? F5.streak.toFixed(2) : W4C.streak.toFixed(2)} * w4Run * smoothstep(0.03, 0.1, depth) * (1.0 - smoothstep(0.03, 0.12, px)));${F9 ? `
    // FLOW209 foam flecks and bubble clusters riding the current (one in a share of the cells, a little longer
    // along the flow, two sizes of cell so no grid shows), gone under a few pixels
    {
      float fk9 = 0.0;
      for (int l9 = 0; l9 < 2; l9++) {
        float c9 = l9 == 0 ? ${f2(F9.fleck.cell)} : ${f2(F9.fleck.cell2)};
        vec2 p9 = vec2(q.x + float(l9) * 3.7, q.y - tt * ${f2(F9.fleck.speed)} * (1.0 + 0.15 * float(l9))) * c9;
        vec2 i9 = floor(p9), u9 = fract(p9) - (0.25 + 0.5 * v1h2(i9 + 17.0 + float(l9) * 5.0));
        float r9 = mix(${f2(F9.fleck.r[0])}, ${f2(F9.fleck.r[1])}, v1h(i9 + 29.0)) * c9 * (l9 == 0 ? 1.0 : 0.6);
        float d9 = length(u9 * vec2(1.0, 0.55)) + (v1n(p9 * 9.0) - 0.5) * r9 * 0.6;
        float o9 = step(${(1 - F9.fleck.share).toFixed(3)}, v1h(i9 + 43.0 + float(l9) * 11.0)) * (0.45 + 0.55 * v1h(i9 + 61.0));
        // (a cluster of bubbles riding with it, not one smooth white disc: broken by a fine noise carried along)
        float b9 = mix(1.0, smoothstep(0.18, 0.5, v1n(p9 / c9 * ${f2(F9.fleck.grain)} + 7.0)), 1.0 - smoothstep(0.008, 0.025, px));
        fk9 = max(fk9, o9 * b9 * (1.0 - smoothstep(r9 * 0.4, r9 + px * c9 * 1.5, d9)));
      }
      foam = max(foam, fk9 * ${f2(F9.fleck.foam)} * w4Run * w9Out * smoothstep(0.03, 0.1, depth) * (1.0 - smoothstep(0.025, 0.07, px)));
    }` : ''}
  }
  diffuseColor.rgb = mix(wc, vec3(1.0, 1.03, 1.0) * mix(${W4C.foam[0].toFixed(2)}, ${W4C.foam[1].toFixed(2)}, w4Dusk), foam);` : `
  diffuseColor.rgb = mix(wc, ${f3(W.foam)}, foam);`}
  diffuseColor.a = clamp(a + foam * 0.85, 0.0, 1.0) * v1Edge;
  v1H += foam * 0.006; v1Foam = foam;
}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = v1bump(normal, -vViewPosition, v1H, 1.0 - 0.7 * smoothstep(0.02, 0.2, max(length(dFdx(vWp)), length(dFdy(vWp)))));'
        + (W4 ? '\nnormal = normalize(normal + (viewMatrix * vec4(-w4G.x, 0.0, -w4G.y, 0.0)).xyz * (1.0 - v1Foam * 0.5)); // WATER194 the ripples\' slope' : ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.6, v1Foam);')
      .replace('#include <opaque_fragment>', W4 ? opaque194 : `
{
  // reflection: the sky where the mirrored ray climbs steeply, the gorge's walls and woods (in the fog's light) near
  // the horizon; Fresnel by the rippled normal
  vec3 vv = normalize(vViewPosition), nf = normalize(normal + normalize(vNormal));
  float c184A = 1.0 - smoothstep(${(ARENA.radius - 4).toFixed(1)}, ${(ARENA.radius + 4).toFixed(1)}, distance(vWp.xz, vec2(${ARENA.centre[0].toFixed(2)}, ${ARENA.centre[1].toFixed(2)})));
  float fr = 0.045 + 0.955 * pow(1.0 - clamp(dot(nf, vv), 0.0, 1.0), 5.0);
  vec3 rr = reflect(-vv, nf);
  float el = dot(rr, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  vec3 refl = mix(uVSky * ${f3(W.wall)}, uVSky, smoothstep(0.18, 0.65, el));
  // LOOK182 the mirrored gorge: warm lit rock walls (broken bands of tone, a ragged top) up to the rim's angle,
  // then the sky (the walls in the reflection hold it to the gorge, not a grey sheet)
  {
    vec3 rw = (vec4(rr, 0.0) * viewMatrix).xyz;
    float az = atan(rw.x, rw.z), elw = rw.y;
    float top = 0.32 + 0.12 * v1n(vec2(az * 5.0, 1.0)) + 0.05 * v1n(vec2(az * 23.0, 3.0));
    // CLIFF184 in the 淵 the basin's rim stands far higher round the pool than the ford's walls: the mirrored rock
    // reaches up to ~35 deg there, mostly in its own shade (the pool held the bright sky in a pale flat disc at dusk,
    // with no wall in it): broader dark bands of rock, the lit rim only near the top
    top += 0.28 * c184A;
    vec3 cliffC = uVSky * vec3(0.46, 0.42, 0.36) * (0.6 + 0.5 * v1n(vec2(az * 9.0, elw * 6.0)) + 0.25 * v1n(vec2(az * 40.0, elw * 30.0)));
    cliffC *= 1.0 - c184A * (0.3 + 0.35 * v1n(vec2(az * 3.0, 7.0)));
    // ... and in the basin the mirrored walls are the shale's own browns and greys in long vertical streaks (the
    // sky's blue tint on the rock read as a pale blue sheet in sun), the sky's light only setting how bright
    float c184L = dot(uVSky, vec3(0.3, 0.5, 0.2));
    float c184S = 0.65 * v1n(vec2(az * 38.0, elw * 2.5)) + 0.35 * v1n(vec2(az * 9.0, elw * 1.2 + 4.0));
    vec3 c184C = c184L * mix(vec3(0.07, 0.065, 0.058), vec3(0.36, 0.31, 0.23), smoothstep(0.3, 0.85, c184S));
    cliffC = mix(cliffC, c184C, c184A);
    // (LOOK186 the lit rim's band and the rock-to-sky step softer and broken along the horizon: on the calm ford they
    // drew faint bright bands straight across the screen)
    cliffC = mix(cliffC, uVSky * vec3(1.1, 0.86, 0.62), smoothstep(top - 0.12, top - 0.02, elw) * ${LOOK186.on ? '0.22 * (0.4 + 0.6 * v1n(vec2(az * 17.0, 5.0)))' : '0.7'});
${LOOK189.on ? `    // LOOK189 the sunlit upper walls in the mirror, in the sun's own colour (at dusk the ford was one dark slab
    // under orange-lit cliffs, the forest creek beside it full of warm light): broken along the rim, rippled by the
    // surface's normal
    {
#if NUM_DIR_LIGHTS > 0
      vec3 sun9 = directionalLights[0].color;
#else
      vec3 sun9 = vec3(0.0);
#endif
      // (half toward its grey: a dusk sun's full red made one pink sheet of the ford)
      sun9 = mix(vec3(dot(sun9, vec3(0.3, 0.59, 0.11))), sun9, 0.5);
      float lb9 = smoothstep(top - 0.16, top - 0.03, elw) * (1.0 - smoothstep(top - 0.01, top + 0.03, elw)) * (0.25 + 0.75 * v1n(vec2(az * 6.0, 2.0))) * (0.6 + 0.4 * v1n(vec2(az * 31.0, elw * 9.0)));
      cliffC += sun9 * ${LOOK189.waterSun.toFixed(3)} * lb9 * vec3(1.0, 0.86, 0.7) * (1.0 - 0.6 * c184A);
    }
` : ''}    vec3 skyR = uVSky * mix(0.95, 1.15, smoothstep(top, 0.9, elw));
    refl = mix(cliffC, skyR, smoothstep(top - ${LOOK186.on ? '0.07' : '0.02'}, top + ${LOOK186.on ? '0.12' : '0.04'}, elw));
  }
${LOOK191.on ? `  // LOOK191 a low sun's light thrown back off the lit walls (at dusk the ford stayed a cold slate under orange-lit
  // cliffs, darker and bluer than the forest creek): the mirror takes some of the sun's warmth, the body a faint warm
  // fill; by the sun's warmth (none in a white noon sun, none without a sun)
  float w191 = 0.0; vec3 sw191 = vec3(0.0);
#if NUM_DIR_LIGHTS > 0
  sw191 = directionalLights[0].color;
  w191 = smoothstep(0.25, 0.6, clamp((sw191.r - sw191.b) / max(sw191.r, 1e-3), 0.0, 1.0));
#endif
  // (the dusk fog's lilac in the mirror pulled toward a straw grey first: warm light over lilac read as a pink sheet)
  refl = mix(refl, vec3(dot(refl, vec3(0.3, 0.55, 0.15))) * vec3(1.04, 1.0, 0.9), w191 * 0.5);
  refl *= mix(vec3(1.0), vec3(1.16, 1.02, 0.8), w191 * ${LOOK191.warmMirror.toFixed(2)});
` : ''}  outgoingLight = mix(outgoingLight, refl, fr * ${W.sky.toFixed(2)} * (1.0 - v1Foam));${LOOK191.on ? `
  outgoingLight += sw191 * vec3(1.0, 0.74, 0.46) * ${LOOK191.warm.toFixed(3)} * w191 * (0.5 + 0.5 * clamp(vW.x * 2.0, 0.0, 1.0)) * (1.0 - v1Foam) * v1Edge * (1.0 - 0.6 * c184A) * (1.0 - 0.75 * c184D);` : ''}
  // ROAD177 the open sky over the gorge lights the water's body even where the cliff shades it: a soft sky fill on
  // the transmitted body, more in the deep (at dusk the shaded ford went near black beside the forest's lit creek)
  // (CLIFF184 less in the 淵: its deep middle came out as an even pale sheet)
  outgoingLight += uVSky * ${W.fill.toFixed(3)} * (0.45 + 0.55 * clamp(vW.x * 1.6, 0.0, 1.0)) * (1.0 - v1Foam) * v1Edge * (1.0 - 0.6 * c184A) * (1.0 - 0.75 * c184D);
  diffuseColor.a = max(diffuseColor.a, fr * 0.85 * v1Edge);
}
#include <opaque_fragment>`);
    look228Gorge(sh, { bedFill: W4 ? W4C.bedFill : 0 });
    patchWater254(sh);
  };
  mat.customProgramCacheKey = () => 'valley171water' + (LOOK189.on ? 'look189' : '') + (LOOK191.on ? 'look191' : '') + (W4 ? 'water194' : '') + (W5 ? 'w204' + (L5 !== 1 ? 'L' : '') : '') + (F9 ? 'f209' : '') + (K1 ? 'f211' : '') + (N211 ? 'n211' : '') + look228Key() + (RIVER254.on ? 'r254' : '');
  return mat;
}
export async function buildValley({ scene, assets, world, quality = {}, forestObjects = [] }) {
  if (!V164.on) { VALLEY.off = true; return null; }
  const g = valleyGrid(), G = VALLEY.grid;
  const low = quality.level === 'low';
  LOOK191.low = low;
  WATER204.low = low;
  const loadNpc = async () => {
    const m = NPC219.on ? await loadOptional('npc219') : null;
    if (m) return m;
    NPC219.on = false;
    return loadOptional('npc');
  };
  const src252P = load252();
  const [mOre, mChunk, mRocks, mCliff, mNpc, mRocks2] = await Promise.all(['valley-ore', 'valley-chunk', 'valley-rocks', 'valley-cliff', 'npc', 'valley-rocks2'].map((n) => (n === 'npc' ? loadNpc() : loadOptional(n))));
  const src252 = await src252P;
  let lod252 = null;
  const standIn = { ore: !mOre, chunk: !mChunk, rocks: !mRocks, cliff: !mCliff, npc: !mNpc };
  if (GORGE251.on) await load251();
  const timeU = { value: 0 }, skyU = { value: new THREE.Color(0.6, 0.68, 0.7) };
  const ripU = { value: Array.from({ length: V164.ripple.n }, () => new THREE.Vector4(0, 0, -99, 0)) };
  const stoneU = { value: Array.from({ length: LOOK186.wakeN }, () => new THREE.Vector4(0, 0, 0, 0)) }, legU = { value: new THREE.Vector4(0, 0, 0, 0.2) };
  const gMat = groundMaterial(assets), wMat = waterMaterial(scene, timeU, ripU, skyU, stoneU, legU);
  const root = new THREE.Group(); root.name = 'Valley164';
  scene.add(root);
  const forestSide = new THREE.Group(); forestSide.name = 'Valley164 forest side';
  root.add(forestSide);
  const fit = { skirt: false, treesOut: 0, treesUp: 0 };
  {
    const sk = forestObjects.find((o) => o.isMesh && o.geometry?.type === 'CircleGeometry' && o.geometry.parameters.radius >= 200);
    if (sk) {
      const R = sk.geometry.parameters.radius, cz = sk.position.z, x0 = G.x0 + 1.5, x1 = G.x1 - 1.5, zs = VALLEY.z0 + 0.3;
      const a0 = Math.atan2(-Math.sqrt(R * R - x1 * x1), x1), a1 = Math.atan2(-Math.sqrt(R * R - x0 * x0), x0);
      const sh = new THREE.Shape();
      sh.moveTo(x1, cz - zs);
      sh.lineTo(x1, -Math.sqrt(R * R - x1 * x1));
      for (let i = 1; i <= 72; i++) { const a = a0 + (a1 + Math.PI * 2 - a0) * (i / 72); sh.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
      sh.lineTo(x0, cz - zs);
      sh.closePath();
      const geo = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2);
      if (SEA329.on) { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) if (P.getX(i) < SEA329.x0 + 0.5) P.setX(i, SEA329.x0 + 0.5); geo.computeBoundingSphere(); }
      if (SOUTH361.on) { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) < -50) P.setZ(i, -50); geo.computeBoundingSphere(); }
      sk.geometry.dispose(); sk.geometry = geo;
      fit.skirt = true;
    }
    const m4 = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0), e = m4.elements;
    const relief = (x, z) => {
      let lo = 1e9, hi = -1e9;
      for (let a = 0; a < 8; a++) { const hh = valleyHeight(x + Math.cos(a * 0.7854) * 4, z + Math.sin(a * 0.7854) * 4); lo = Math.min(lo, hh); hi = Math.max(hi, hh); }
      return hi - lo;
    };
    for (const o of forestObjects) {
      if (!o.isInstancedMesh || o.count > 400) continue;
      let changed = false;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m4);
        const x = e[12], y = e[13], z = e[14];
        if (!(z > VALLEY.z0 + 0.3 && z < G.z1 - 1 && x > G.x0 + 1 && x < G.x1 - 1) || y > 30) continue;
        if (valleyReachNear(x, z, 3) || relief(x, z) > 3.5) { o.setMatrixAt(i, zero); fit.treesOut++; }
        else { e[13] = y + valleyHeight(x, z) + 1.15; o.setMatrixAt(i, m4); fit.treesUp++; }
        changed = true;
      }
      if (changed) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); }
    }
  }
  const ringU = { value: 0 }, hillU = { value: 1 };
  const skyPatch = (src) => {
    let hits = 0;
    const out = src.replace(/float sp = 1\.0 - abs\(fract\(([\w.]+) \* ([\d.]+) \+ (n|rN)\(([^;]*?)\) \* 0\.6\) \* 2\.0 - 1\.0\);/g, (all, v, cnt, fn) => {
      hits++;
      const x = `${v} * ${(+cnt * 3).toFixed(1)}`;
      return `${all}\nsp = mix(sp, 0.25 + 0.4 * (${fn}(vec2(${x}, ${(hits * 7).toFixed(1)})) * 0.65 + ${fn}(vec2(${x} * 3.1, ${(hits * 7 + 3).toFixed(1)})) * 0.35), uV182);`;
    });
    const ring191 = LOOK191.on && low && LOOK191.ring > 0;
    const hill = LOOK186.on && hits ? out.replace('if (cover < 0.004) discard;', `${ring191 ? `{ vec3 hz191 = uV191Hz / max(dot(uV191Hz, vec3(0.3, 0.55, 0.15)), 1e-3);
              float w191 = clamp((hz191.r - hz191.b) * 1.2, 0.0, 1.0);
              hazeC = mix(hazeC, hazeC * mix(vec3(1.0), hz191, ${WATER194.on ? '0.75) * 0.8' : '0.55) * 0.86'}, uV182 * w191 * ${(WATER194.on ? WATER194.ring.tint : LOOK191.ring).toFixed(2)}); }
            ` : ''}vec3 h6c = col; float h6k = 0.0;
            { float c6 = rN(vec2(vUv.x * 900.0, e * 160.0)) * 0.6 + rN(vec2(vUv.x * 2600.0, e * 420.0)) * 0.4;
              float t1 = 0.0 + 0.08 * (rN(hz * 8.0 + 71.0) * 0.6 + rN(hz * 21.0 + 3.0) * 0.4) + 0.008 * rN(hz * 150.0 + 9.0) + 0.005 * rN(hz * 420.0);
              float t2 = 0.03 + 0.07 * (rN(hz * 3.0 + 17.0) * 0.6 + rN(hz * 9.0 + 5.0) * 0.4) + 0.007 * rN(hz * 110.0 + 2.0) + 0.004 * rN(hz * 330.0 + 8.0);
              ${LOOK189.on ? 'float aa9 = aa + 0.006;' : 'float aa9 = aa;'}
              float m1 = 1.0 - smoothstep(t1 - aa9, t1 + aa9, e), m2 = 1.0 - smoothstep(t2 - aa9, t2 + aa9, e);
              vec3 tone = (0.62 + 0.5 * c6) * mix(vec3(0.8, 0.9, 0.84), vec3(0.95, 0.9, 0.8), rN(hz * 7.0 + 61.0));
              h6c = mix(hazeC * 0.7, hazeC * 0.5 * tone, m1) * mix(1.0, 0.9 + 0.12 * c6, m2);
              h6c = mix(h6c, hazeC * 0.62, (1.0 - m1) * smoothstep(t2 - 0.03, t2, e) * 0.35);${LOOK189.on ? `
              // LOOK189 the hills in the air they stand in: lost in rain and fog (uV189H by the fog's reach: they stood
              // as a dark hard-edged card over the vale in rain), their feet sunk into the haze under eye level (the
              // near hill ran on down to the band's lower edge: a grey panel with a straight bottom at q=low dusk), the
              // nearer hill more veiled than a clear afternoon's at its foot
              float f9 = clamp(uV189H, 0.0, 1.0) * smoothstep(-0.075, 0.004, e);
              h6c = mix(hazeC * mix(1.0, 0.94, m1), h6c, f9 * (0.55 + 0.45 * smoothstep(0.0, 0.05, e - t1 + 0.05)));` : ''}
              h6k = uV182 * max(m1, m2);
              col = mix(col, h6c, uV182); cover = mix(cover, max(m1, m2), uV182);${ring191 && WATER194.on ? `
              // WATER194 (q=low) the band fogged into the sky over it: its cover thins from the horizon up, mostly gone
              // before the crowns' line (between the cliffs it stood as a pale slab with a hard top), unevenly along it
              cover *= mix(1.0, ${WATER194.ring.top.toFixed(2)}, smoothstep(${WATER194.ring.fade[0].toFixed(3)}, ${WATER194.ring.fade[1].toFixed(3)} + 0.03 * (rN(hz * 9.0 + 5.0) - 0.5), e) * uV182);` : ''} }
            if (cover < 0.004) discard;`).replace('gl_FragColor = vec4(col, cover);', `col = mix(col, h6c, h6k);
            gl_FragColor = vec4(col, cover);`) : out;
    return hits ? 'uniform float uV182;\n' + (LOOK189.on ? 'uniform float uV189H;\n' : '') + (ring191 && hill !== out ? 'uniform vec3 uV191Hz;\n' : '') + hill : src;
  };
  for (const sky of scene.children) {
    const M = sky.material;
    if (!sky.isMesh || !M?.isShaderMaterial || typeof M.fragmentShader !== 'string') continue;
    const fs = skyPatch(M.fragmentShader);
    if (fs !== M.fragmentShader) { M.fragmentShader = fs; M.uniforms.uV182 = ringU; M.uniforms.uV189H = hillU; if (WX_UNIFORMS.uWxHoriz) M.uniforms.uV191Hz = WX_UNIFORMS.uWxHoriz; M.needsUpdate = true; continue; }
    if (sky.geometry?.type === 'SphereGeometry' && M.onBeforeCompile) {
      const prev = M.onBeforeCompile, key = M.customProgramCacheKey;
      M.onBeforeCompile = function (sh, r) { prev.call(this, sh, r); sh.fragmentShader = skyPatch(sh.fragmentShader); sh.uniforms.uV182 = ringU; sh.uniforms.uV189H = hillU; };
      M.customProgramCacheKey = function () { return key.call(this) + 'look182'; };
      M.needsUpdate = true;
    }
  }
  const cols = [];
  for (let i = 0; i < g.nx; i++) { const x = g.x0 + i * g.step; if ((x >= -24 && x <= 42) || i % 4 === 0 || i === g.nx - 1) cols.push(i); }
  const rowsPer = Math.round(V164.chunk / g.step);
  const chunks = [];
  const trailAt0 = (x, z) => (z < 158 ? 1 - sstep(0.7, 1.8, polyDist(ROUTE.vale, x, z)) : 0);
  const trailAt = (x, z) => {
    if (!LOOK189.on || !(z >= 153.5)) return trailAt0(x, z);
    const d = polyDist(ROUTE.ledge, x, z), v = d < 1.8 && valleyHeight(x, z) - valleyWaterLevel(z) > 1.0 ? 1 - d / 1.8 : 0;
    return Number.isFinite(v) ? v : 0;
  };
  const footAt = (i, j, x, z) => {
    if (z < 112) return 0;
    const h0 = g.h[j * g.nx + i];
    let hi = -1e9, lo = h0;
    for (let a = 0; a < 8; a++) for (const d of [3, 5]) {
      const ii = Math.max(0, Math.min(g.nx - 1, i + Math.round(Math.cos(a * 0.785) * d))), jj = Math.max(0, Math.min(g.nz - 1, j + Math.round(Math.sin(a * 0.785) * d)));
      const hh = g.h[jj * g.nx + ii]; hi = Math.max(hi, hh); lo = Math.min(lo, hh);
    }
    const v = sstep(1.0, 2.6, hi - h0) * (1 - sstep(0.9, 2.2, h0 - lo)) * (1 - sstep(0.5, 0.9, valleyGrassK(x, z)));
    return Number.isFinite(v) ? v : 0;
  };
  const wallNear195 = (i, j, z) => {
    if (z < 150 || g.gravel[j * g.nx + i] < 100 || g.rock[j * g.nx + i] > 120) return 0;
    for (const d of [3, 6, 9, 12]) for (let a = 0; a < 8; a++) {
      const ii = Math.max(0, Math.min(g.nx - 1, i + Math.round(Math.cos(a * 0.785) * d))), jj = Math.max(0, Math.min(g.nz - 1, j + Math.round(Math.sin(a * 0.785) * d)));
      if (g.rock[jj * g.nx + ii] > 200) return 1 - sstep(1.2, 6.5, d * g.step);
    }
    return 0;
  };
  const lipAt = (i, j, z) => {
    if (z < 150) return 0;
    const h0 = g.h[j * g.nx + i];
    if (!(h0 - valleyWaterLevel(z) > 1.5)) return 0;
    let hi = h0, lo = h0;
    for (let a = 0; a < 8; a++) for (const d of [2, 4, 8]) {
      const ii = Math.max(0, Math.min(g.nx - 1, i + Math.round(Math.cos(a * 0.785) * d))), jj = Math.max(0, Math.min(g.nz - 1, j + Math.round(Math.sin(a * 0.785) * d)));
      const hh = g.h[jj * g.nx + ii]; hi = Math.max(hi, hh); lo = Math.min(lo, hh);
    }
    const L = SHELF209.lip, v = sstep(L.drop[0], L.drop[1], h0 - lo) * (1 - sstep(L.rise[0], L.rise[1], hi - h0));
    return Number.isFinite(v) ? v : 0;
  };
  for (let j0 = 0; j0 < g.nz - 1; j0 += rowsPer) {
    const j1 = Math.min(g.nz - 1, j0 + rowsPer), nr = j1 - j0 + 1, nc = cols.length;
    const pos = new Float32Array(nr * nc * 3), nrm = new Float32Array(nr * nc * 3), aV = new Float32Array(nr * nc * 4), aF = new Float32Array(nr * nc);
    const aT = GROUND195.on ? new Float32Array(nr * nc * 2) : null;
    const aL = SHELF209.on ? new Float32Array(nr * nc) : null;
    const aZ = GROUND200.on ? new Float32Array(nr * nc * 4) : null, zq = { silt: 0, boulder: 0, cobble: 0, bar: 0, dw: 0, sh: 0 };
    for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
      const i = cols[c], j = j0 + r, k = j * g.nx + i, o = r * nc + c;
      const x = g.x0 + i * g.step, z = g.z0 + j * g.step;
      pos[o * 3] = x; pos[o * 3 + 1] = g.h[k] - (z < VALLEY.z0 + 0.6 ? 0.05 : 0); pos[o * 3 + 2] = z;
      const hl = g.h[j * g.nx + Math.max(0, i - 1)], hr = g.h[j * g.nx + Math.min(g.nx - 1, i + 1)];
      const hd = g.h[Math.max(0, j - 1) * g.nx + i], hu = g.h[Math.min(g.nz - 1, j + 1) * g.nx + i];
      const nx = -(hr - hl) / ((JOIN385.on && (i === 0 || i === g.nx - 1) ? 1 : 2) * g.step), nz = -(hu - hd) / (2 * g.step), nl = Math.hypot(nx, 1, nz);
      nrm[o * 3] = nx / nl; nrm[o * 3 + 1] = 1 / nl; nrm[o * 3 + 2] = nz / nl;
      aV[o * 4] = g.rock[k] / 255; aV[o * 4 + 1] = g.gravel[k] / 255; aV[o * 4 + 2] = g.shore[k]; aV[o * 4 + 3] = trailAt(x, z);
      aF[o] = footAt(i, j, x, z);
      if (aL) aL[o] = lipAt(i, j, z);
      if (aT) { const t5 = valleyTerraceK(x, z), w5 = wallNear195(i, j, z); aT[o * 2] = Number.isFinite(t5) ? t5 : 0; aT[o * 2 + 1] = Number.isFinite(w5) ? w5 : 0; }
      if (aZ) {
        valleyBarZone(x, z, zq);
        const zs = [zq.silt, zq.boulder, zq.cobble, zq.bar];
        for (let e = 0; e < 4; e++) aZ[o * 4 + e] = Number.isFinite(zs[e]) ? zs[e] : 0;
      }
    }
    const idx = new Uint16Array((nr - 1) * (nc - 1) * 6);
    let q = 0;
    for (let r = 0; r < nr - 1; r++) for (let c = 0; c < nc - 1; c++) {
      const a = r * nc + c, b = a + 1, d = a + nc, e = d + 1;
      idx[q++] = a; idx[q++] = d; idx[q++] = b; idx[q++] = b; idx[q++] = d; idx[q++] = e;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    geo.setAttribute('aV', new THREE.BufferAttribute(aV, 4));
    geo.setAttribute('aF', new THREE.BufferAttribute(aF, 1));
    if (aT) geo.setAttribute('aT', new THREE.BufferAttribute(aT, 2));
    if (aZ) geo.setAttribute('aZ', new THREE.BufferAttribute(aZ, 4));
    if (aL) geo.setAttribute('aL', new THREE.BufferAttribute(aL, 1));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingBox(); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, gMat);
    mesh.name = 'Valley ground'; mesh.receiveShadow = true; mesh.castShadow = true;
    const grp = new THREE.Group();
    grp.add(mesh);
    const wpos = [], waw = [], widx = [], vmap = new Map();
    const wv = (i, j) => {
      const k = j * g.nx + i;
      let v = vmap.get(k);
      if (v === undefined) {
        const x = g.x0 + i * g.step, z = g.z0 + j * g.step, wl = valleyWaterLevel(z);
        v = wpos.length / 3; vmap.set(k, v);
        wpos.push(x, wl, z); waw.push(wl - g.h[k], g.flow[k * 2], g.flow[k * 2 + 1], 0);
      }
      return v;
    };
    for (let j = j0; j < j1; j++) {
      const z = g.z0 + j * g.step;
      if (z < 121) continue;
      for (let i = 0; i < g.nx - 1; i++) {
        const wl = valleyWaterLevel(z), k = j * g.nx + i;
        if (Math.max(wl - g.h[k], wl - g.h[k + 1], wl - g.h[k + g.nx], wl - g.h[k + g.nx + 1]) < -0.1) continue;
        const a = wv(i, j), b = wv(i + 1, j), d = wv(i, j + 1), e = wv(i + 1, j + 1);
        widx.push(a, d, b, b, d, e);
      }
    }
    let water = null;
    if (widx.length) {
      const wg = new THREE.BufferGeometry();
      wg.setAttribute('position', new THREE.Float32BufferAttribute(wpos, 3));
      wg.setAttribute('aW', new THREE.Float32BufferAttribute(waw, 4));
      const nn = new Float32Array(wpos.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
      wg.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
      wg.setIndex(wpos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(widx, 1) : new THREE.Uint16BufferAttribute(widx, 1));
      wg.computeBoundingBox(); wg.computeBoundingSphere();
      bakeWater254(wg);
      water = new THREE.Mesh(wg, wMat);
      water.name = 'Valley water'; water.receiveShadow = true; water.renderOrder = 2;
      grp.add(water);
    }
    grp.userData = { z0: g.z0 + j0 * g.step, z1: g.z0 + j1 * g.step };
    grp.visible = false;
    root.add(grp);
    chunks.push(grp);
  }
  const chunkAt = (z) => chunks.find((c) => z >= c.userData.z0 && z < c.userData.z1) || chunks[chunks.length - 1];
  const groupFor = (z) => (z < VALLEY.z0 ? forestSide : chunkAt(z));
  const P = assets.props, propSrc = (n) => P.getObjectByName(n);
  const rockSrc = mRocks
    ? [[mRocks.getObjectByName('RockA'), 0.8], [mRocks.getObjectByName('RockB'), 1.4], [mRocks.getObjectByName('RockC'), 2.2]].filter((r) => r[0])
    : [[propSrc('Rock'), 0.8], [propSrc('BoulderGranite'), 1.4], [propSrc('BoulderSlab'), 2.2]].filter((r) => r[0]);
  const oreTint = new THREE.Color(0.5, 0.66, 0.95);
  if (mOre) mOre.traverse((o) => { if (o.isMesh) oreLook184(o.material, 0, 110); });
  if (mChunk) mChunk.traverse((o) => { if (o.isMesh) oreLook184(o.material, 1, 160); });
  assets.drops?.getObjectByName?.('OreChunk')?.traverse((o) => { if (o.isMesh && !o.material.userData?.c184ore) { o.material = o.material.clone(); oreLook184(o.material, 1, 160); } });
  let chunkSrc = mChunk, chunkMat = null;
  if (!chunkSrc) {
    chunkSrc = propSrc('Rock') || propSrc('Stones');
    const m0 = firstMaterial(chunkSrc);
    chunkMat = new THREE.MeshStandardMaterial({ map: m0?.map || null, normalMap: m0?.normalMap || null, color: oreTint.clone().multiplyScalar(1.5), roughness: 0.5, metalness: 0.35 });
    chunkMat.name = 'Ore Stone';
    if (ORE201.on) oreLook184(chunkMat, 1, 160);
  }
  const oreChunk = (size = 0.2) => fitted(chunkSrc, size, { mat: chunkMat });
  const keepOffP = [...NPCS.map((n) => [n.pos[0], n.pos[1], 2.6]), [CAIRN.pos[0], CAIRN.pos[1], 2], [SIGNPOST.pos[0], SIGNPOST.pos[1], 2]];
  const keepOff = [...keepOffP, ...OUTCROPS.map((o) => [o.pos[0], o.pos[1], 2.4])];
  const rockCols = [], foamAt = [];
  if (rockSrc.length) {
    const r = rng(V164.rocks.seed), r2 = rng(V164.rocks.seed + 1);
    const smp = (arr, x, z) => arr[Math.round((z - g.z0) / g.step) * g.nx + Math.round((x - g.x0) / g.step)];
    let n = 0;
    for (let t = 0; t < V164.rocks.tries && n < V164.rocks.max; t++) {
      const x = -24 + r() * 52, z = 122 + r() * 170, pick = r(), yaw = r() * 6.283, sv = r(), tilt = (r() - 0.5) * 0.3;
      if (smp(g.rock, x, z) > 40) continue;
      const shore = smp(g.shore, x, z), depth = valleyDepth(x, z);
      if (depth > 0.5) continue;
      const nearWall = [[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]].some(([ox, oz]) => smp(g.rock, x + ox, z + oz) > 200);
      const inVale = z < 148;
      if (!(Math.abs(shore) < 3 || nearWall || (inVale && pick > 0.8))) continue;
      if (Math.min(polyDist(ROUTE.vale, x, z), polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z)) < 2.4) continue;
      if (keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
      const inZone = SPAWN_ZONES.some((s) => Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius) || Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius - 2.5;
      const big = !inZone && (nearWall ? pick < 0.45 : pick < 0.14), mid = !inZone && !big && pick < 0.5;
      const [src, base] = big ? rockSrc[rockSrc.length - 1] : mid ? rockSrc[Math.min(1, rockSrc.length - 1)] : rockSrc[0];
      const size = base * (0.75 + 0.5 * sv) * (big || mid ? 1 : 0.8);
      if (rockCols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + size * 0.6 + 0.3)) continue;
      const m = fitted(src, size);
      const squash = 0.5 + 0.35 * r2(), hh = (m.userData.h || size) * squash;
      m.scale.set(1, squash, 1);
      m.position.set(x, Math.min(valleyHeight(x, z), valleyHeight(x + 0.3 * size, z), valleyHeight(x, z + 0.3 * size), valleyHeight(x - 0.3 * size, z), valleyHeight(x, z - 0.3 * size)) - hh * (0.2 + 0.15 * r2()), z);
      m.rotation.set(tilt * 1.6, yaw, tilt);
      const tk = Math.floor(fract191(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) * 2.999);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = size > 0.9; o.receiveShadow = true; wetBase(o.material); if (LOOK191.on && !Array.isArray(o.material)) o.material = granite191(o.material, tk); } });
      chunkAt(z).add(m);
      if (depth > 0.01 || shore < 0.6) foamAt.push([x, z, size * 0.42]);
      if (size > 0.95) rockCols.push({ x, z, r: size * 0.42, low: size < 1.5, rock: true, top: m.position.y + hh });
      n++;
    }
    world.colliders.push(...rockCols);
  }
  let extraN = 0;
  if (mRocks2) {
    const r = rng(16477), slabs = ['SlabA', 'SlabB'].map((n) => mRocks2.getObjectByName(n)).filter(Boolean), drift = mRocks2.getObjectByName('Driftwood');
    mRocks2.traverse((o) => { if (o.isMesh) wetBase(o.material); });
    const clear = (x, z, pad) => !keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + pad) && !rockCols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + pad);
    const F = ROUTE.ford;
    const stepSrc = rockSrc.length ? rockSrc.slice(0, 2).map((q) => q[0]) : slabs;
    if (stepSrc.length) for (let i = 0; i < 2; i++) {
      const [ax, az] = F[i], [bx, bz] = F[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
      for (let s = 1.2; s < L - 0.8; s += 1.5 + r() * 0.6) {
        const off = 1.7 + r() * 0.5, x = ax + ux * s + uz * off, z = az + uz * s - ux * off;
        if (r() < 0.25 || !clear(x, z, 0.4)) continue;
        const wl = valleyWaterLevel(z), bed = valleyHeight(x, z), size = 0.75 + r() * 0.45;
        const boulder = stepSrc !== slabs, src = stepSrc[Math.floor(r() * stepSrc.length)];
        const m = fitted(src, boulder ? size * 1.15 : size), h0 = m.userData.h || 0.2;
        const sy = boulder ? Math.min(2.2, Math.max(0.55 + 0.25 * ((s * 7.3) % 1), (wl + 0.07 - bed + 0.12) / h0)) : Math.min(2.2, Math.max(1, (wl + 0.07 - bed + 0.06) / h0));
        if (!Number.isFinite(sy)) continue;
        m.scale.y = sy; m.position.set(x, wl + 0.07 - h0 * sy, z);
        m.rotation.set((r() - 0.5) * 0.08 * (boulder ? 2.5 : 1), r() * 6.283, (r() - 0.5) * 0.08 * (boulder ? 2.5 : 1));
        m.traverse((o) => { if (o.isMesh) { o.castShadow = boulder; o.receiveShadow = true; if (boulder) { wetBase(o.material); o.material = riverStone(o.material); } } });
        chunkAt(z).add(m); foamAt.push([x, z, size * 0.45]);
        const col = { x, z, r: size * 0.34, low: true, rock: true };
        rockCols.push(col); world.colliders.push(col); extraN++;
      }
    }
    for (let t = 0; t < 400 && extraN < 30; t++) {
      const x = -22 + r() * 46, z = 150 + r() * 115, sh = valleyShore(x, z), isDrift = r() < 0.6 && drift;
      if (isDrift ? !(sh > 1.2 && sh < 4.5) : !(sh > -0.2 && sh < 0.8)) continue;
      if (!valleyReachNear(x, z) || valleySurface(x, z) === 'rock' || valleyDepth(x, z) > 0.1) continue;
      if (Math.min(polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z), polyDist(ROUTE.vale, x, z)) < 2.4 || !clear(x, z, 1.2)) continue;
      if (SPAWN_ZONES.some((s) => Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius * 0.7) || Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius - 3) continue;
      const k = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k * 2], fz = g.flow[k * 2 + 1];
      const size = isDrift ? 1.6 + r() * 1.2 : 0.9 + r() * 0.6, m = fitted(isDrift ? drift : slabs[Math.floor(r() * slabs.length)], size);
      const yaw = isDrift ? Math.atan2(fz, fx) + (r() - 0.5) * 0.7 : r() * 6.283;
      m.position.set(x, valleyHeight(x, z) - (isDrift ? 0.12 + r() * 0.1 : 0.06), z); m.rotation.set((r() - 0.5) * 0.12, yaw, (r() - 0.5) * 0.1);
      m.traverse((o) => { if (o.isMesh) { o.castShadow = size > 1.1; o.receiveShadow = true; } });
      chunkAt(z).add(m);
      if (sh < 0.5) foamAt.push([x, z, size * 0.4]);
      const col = { x, z, r: isDrift ? 0.3 : size * 0.34, low: true, rock: true };
      rockCols.push(col); world.colliders.push(col); extraN++;
    }
  }
  let scat9N = 0;
  const scat9 = new Map(), srcs9 = {};
  const lee200 = [];
  const g200N = { heads: 0, logs: 0, pebbles: 0, rocks: 0 };
  const g204N = { on: GROUND204.on, heads: 0, logs: 0, shrunk: 0, left: [], grass: 0 };
  if (LOOK189.on) {
    const nodeMesh = (n) => (n && n.isMesh ? n : n ? n.getObjectByProperty('isMesh', true) : null);
    const mk9 = (key, node) => {
      const ms = nodeMesh(node), mat0 = ms && !Array.isArray(ms.material) ? ms.material : null;
      if (!ms || !mat0 || !mat0.isMeshStandardMaterial || !ms.geometry?.attributes?.position) return;
      const L = new THREE.Matrix4(), O = new THREE.Vector3();
      if (ms !== node) L.compose(O, node.quaternion, node.scale);
      L.multiply(new THREE.Matrix4().compose(O, ms.quaternion, ms.scale));
      if (!ms.geometry.boundingBox) ms.geometry.computeBoundingBox();
      const bb = ms.geometry.boundingBox.clone().applyMatrix4(L);
      const w = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), h = bb.max.y - bb.min.y;
      if (!(w > 1e-4) || !(h > 1e-4) || !L.elements.every(Number.isFinite)) return;
      const off = new THREE.Matrix4().makeTranslation(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2).multiply(L);
      let mat = mat0;
      if (!mat.userData.v171wet) { mat = mat0.clone(); mat.name = (mat0.name || key) + ' (valley189)'; wetBase(mat); }
      if (key === 'st' && mat !== mat0) mossOlive191(mat);
      srcs9[key] = { geo: ms.geometry, mat, off, w, h, dim: key === 'a' || key === 'c' ? 0.6 : key === 'st' ? 0.85 : 1 };
    };
    if (rockSrc[0]) mk9('a', rockSrc[0][0]);
    if (rockSrc[2]) mk9('c', rockSrc[2][0]);
    mk9('st', propSrc('Stones'));
    if (mRocks2) mk9('dw', mRocks2.getObjectByName('Driftwood'));
    if (LOOK191.on && srcs9.a) {
      const pg = new THREE.IcosahedronGeometry(0.5, 1), pp = pg.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), k = 0.8 + 0.36 * (0.5 + 0.5 * Math.sin(x * 8.3 + z * 6.1 + y * 4.9));
        pp.setXYZ(i, x * k, Math.max(y * k, -0.1), z * k);
      }
      pg.computeVertexNormals(); pg.computeBoundingBox();
      const pb = pg.boundingBox, pw = Math.max(pb.max.x - pb.min.x, pb.max.z - pb.min.z), ph = pb.max.y - pb.min.y;
      const poff = new THREE.Matrix4().makeTranslation(-(pb.min.x + pb.max.x) / 2, -pb.min.y, -(pb.min.z + pb.max.z) / 2);
      if (pw > 1e-3 && ph > 1e-3) srcs9.ps = { geo: pg, mat: srcs9.a.mat, off: poff, w: pw, h: ph, dim: 0.6 };
    }
    const tmp9 = new THREE.Matrix4(), q9 = new THREE.Quaternion(), e9 = new THREE.Euler(), p9 = new THREE.Vector3(), s9 = new THREE.Vector3();
    let hide9 = false;
    const put9 = (key, x, y, z, yaw, size, squash, tx, tz, tint, stretch = 1) => {
      const S = srcs9[key];
      if (!S || !Number.isFinite(x + y + z + yaw + size + squash + tx + tz + stretch) || !(stretch > 0)) return false;
      if (hide9) { LOOK242.n.hidden++; return true; }
      const k = size / S.w;
      e9.set(tx, yaw, tz, 'YXZ'); q9.setFromEuler(e9);
      tmp9.compose(p9.set(x, y, z), q9, s9.set(k * stretch, k * squash, k / stretch)).multiply(S.off);
      if (!tmp9.elements.every(Number.isFinite)) return false;
      const ch = chunkAt(z);
      if (!scat9.has(ch)) scat9.set(ch, new Map());
      const m = scat9.get(ch);
      if (!m.has(key)) m.set(key, []);
      m.get(key).push([tmp9.clone(), tint.multiplyScalar(S.dim)]);
      scat9N++;
      return true;
    };
    const smp9 = (arr, x, z) => arr[Math.round((z - g.z0) / g.step) * g.nx + Math.round((x - g.x0) / g.step)];
    const routeD9 = (x, z) => Math.min(polyDist(ROUTE.vale, x, z), polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z));
    const baseY9 = (x, z, R) => Math.min(valleyHeight(x, z), valleyHeight(x + R, z), valleyHeight(x - R, z), valleyHeight(x, z + R), valleyHeight(x, z - R));
    const spanY9 = (x, z, R) => Math.max(valleyHeight(x, z), valleyHeight(x + R, z), valleyHeight(x - R, z), valleyHeight(x, z + R), valleyHeight(x, z - R)) - baseY9(x, z, R);
    const placed9 = [], free9 = (x, z, R) => !placed9.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + R + 0.12) && !rockCols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + R + 0.2);
    const kq = low ? 0.5 : 1;
    if (LOOK191.on) {
      const B = LOOK189.bars, B1 = LOOK191.bars, r9 = rng(B.seed + 191);
      let n = 0;
      for (let t = 0; t < B.tries && n < passMax242(B.max, kq, low) * 0.8; t++) {
        const x = -26 + r9() * 58, z = 150 + r9() * 142, u = r9(), v = r9(), yaw = r9() * 6.283, sv = r9(), w9 = r9(), sk = r9(), cl = r9(), st9 = r9(), tl = r9();
        if (!(x > G.x0 + 3 && x < G.x1 - 3 && z < G.z1 - 3)) continue;
        const sh = valleyShore(x, z);
        if (valleyDepth(x, z) > 0.02 || !(sh > 0.15) || smp9(g.rock, x, z) > 60 || valleyHeight(x, z) - valleyWaterLevel(z) > 2.2) continue;
        const nearWall = [[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]].some(([ox, oz]) => smp9(g.rock, x + ox, z + oz) > 200);
        const waterLine = sh < 1.5, flood = sh > 1.0 && sh < 3.6;
        const drift = 0.5 + 0.5 * Math.sin(x * 0.37 + Math.sin(z * 0.21) * 2.1) * Math.sin(z * 0.29 + Math.sin(x * 0.17) * 1.7);
        if (u > 0.05 + 0.22 * drift + (nearWall ? 0.62 : 0) + (waterLine ? 0.38 : 0) + (flood ? 0.08 : 0)) continue;
        const rd = routeD9(x, z), inArena = Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius + 1;
        if (rd < 1.4 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.4)) continue;
        if (SPAWN_ZONES.some((s) => Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius * 0.6)) continue;
        let key, size, squash = 0.45 + 0.5 * sv, sink, stretch = 0.72 + 0.6 * st9;
        if (flood && v < 0.16 && srcs9.dw && !inArena) { key = 'dw'; size = 1.2 + sv * 1.4; squash = 1; stretch = 1; sink = 0.25 + 0.15 * sk; }
        else if (nearWall) {
          if (v < 0.3 && srcs9.c) { key = 'c'; size = B1.big[0] + sv * sv * (B1.big[1] - B1.big[0]); }
          else { key = 'a'; size = 0.45 + sv * 0.85; }
          sink = 0.1 + 0.2 * sk;
        } else if (waterLine) { key = v < (GROUND195.on ? 0.07 : 0.22) && srcs9.st ? 'st' : 'a'; size = key === 'st' ? 0.4 + sv * 0.5 : 0.3 + sv * sv * 0.75; sink = 0.22 + 0.25 * sk; }
        else { key = v < (GROUND195.on ? 0.09 : 0.3) && srcs9.st ? 'st' : 'a'; size = key === 'st' ? 0.35 + sv * 0.45 : 0.22 + sv * sv * 0.5; sink = 0.3 + 0.28 * sk; }
        if (key === 'st') { squash = 0.7 + 0.3 * sv; stretch = 0.85 + 0.3 * st9; sink = 0.12; }
        if (!srcs9[key] || (inArena && size > 0.5) || (rd < 2.4 && size > 0.6)) continue;
        const R0 = size * 0.42 * Math.max(stretch, 1 / stretch);
        if (!free9(x, z, R0) || spanY9(x, z, R0) > size * squash * 0.75) continue;
        const show242 = drawn242(low, n, B.max * kq * 0.8, (size > 1.0 && key !== 'st') || key === 'dw');
        hide9 = !show242;
        const wetK = 1 - sstep(0.2, 1.6, sh), mossK = key !== 'dw' && (nearWall || sh > 4) ? 0.35 + 0.55 * w9 : 0;
        const tv = key === 'dw' ? 0.95 : 0.56 + 0.3 * w9 - 0.3 * wetK;
        const tint = new THREE.Color(tv * (1 - 0.22 * mossK), tv * (1 - 0.1 * mossK), tv * (1 - 0.4 * mossK) * (key === 'dw' ? 0.92 : 1));
        const S = srcs9[key], hh = S.h * (size / S.w) * squash;
        const k9 = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k9 * 2], fz = g.flow[k9 * 2 + 1];
        const yw = key === 'dw' && Number.isFinite(fx + fz) ? Math.atan2(fz, fx) + (yaw - 3.14) * 0.15 : yaw;
        const tMax = key === 'dw' ? 0.06 : size > 1 ? 0.1 : 0.32, tA = (tl - 0.5) * 2 * tMax, tB = (w9 - 0.5) * 2 * tMax * 0.8;
        if (!put9(key, x, baseY9(x, z, R0) - hh * sink, z, yw, size, squash, tA, tB, tint, stretch)) { hide9 = false; continue; }
        placed9.push([x, z, R0]); n++;
        if ((size > 1.0 && key !== 'st') || key === 'dw') { const col = { x, z, r: key === 'dw' ? 0.3 : R0 * 0.8, low: size < 1.5 || key === 'dw', rock: true }; rockCols.push(col); world.colliders.push(col); }
        if (key === 'dw' || !(cl < B1.cluster) || !srcs9.ps) { hide9 = false; continue; }
        const nS = B1.sat[0] + Math.floor(r9() * (B1.sat[1] - B1.sat[0] + 1)) + (nearWall ? 1 : 0);
        for (let s = 0; s < nS; s++) {
          const a = r9() * 6.283, d = R0 + 0.12 + r9() * r9() * (0.6 + size * 0.8), ss = size * (0.16 + 0.34 * r9()), sx = x + Math.cos(a) * d, sz = z + Math.sin(a) * d;
          const ka = r9() < (GROUND195.on ? 0.08 : 0.3) && srcs9.st && !nearWall ? 'st' : 'ps', sq = 0.45 + 0.45 * r9(), str = 0.7 + 0.6 * r9(), R1 = ss * 0.42 * Math.max(str, 1 / str);
          const sY = r9(), tt = (r9() - 0.5) * 0.7;
          if (!(ss > 0.06) || valleyDepth(sx, sz) > 0.1 || routeD9(sx, sz) < 1.2 || !free9(sx, sz, R1) || spanY9(sx, sz, R1) > ss * sq * 0.9) continue;
          if (keepOff.some(([kx, kz, kr]) => Math.hypot(sx - kx, sz - kz) < kr + 0.3)) continue;
          const tv2 = tv * (0.85 + 0.3 * sY), S2 = srcs9[ka], hh2 = S2.h * (ss / S2.w) * sq;
          const tint2 = new THREE.Color(tv2 * (1 - 0.2 * mossK), tv2 * (1 - 0.08 * mossK), tv2 * (1 - 0.36 * mossK));
          if (put9(ka, sx, baseY9(sx, sz, R1) - hh2 * (0.2 + 0.35 * sY), sz, a * 1.7, ss, sq, tt, -tt * 0.6, tint2, str)) placed9.push([sx, sz, R1]);
        }
        hide9 = false;
      }
      hide9 = false;
    } else {
      const B = LOOK189.bars, r9 = rng(B.seed);
      let n = 0;
      for (let t = 0; t < B.tries && n < B.max * kq; t++) {
        const x = -26 + r9() * 58, z = 150 + r9() * 142, u = r9(), v = r9(), yaw = r9() * 6.283, tA = (r9() - 0.5) * 0.25, tB = (r9() - 0.5) * 0.25, sv = r9(), w9 = r9(), sk = r9();
        if (!(x > G.x0 + 3 && x < G.x1 - 3 && z < G.z1 - 3)) continue;
        const sh = valleyShore(x, z);
        if (valleyDepth(x, z) > 0.02 || !(sh > 0.15) || smp9(g.rock, x, z) > 60 || valleyHeight(x, z) - valleyWaterLevel(z) > 2.2) continue;
        const nearWall = [[2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]].some(([ox, oz]) => smp9(g.rock, x + ox, z + oz) > 200);
        const flood = sh > 1.0 && sh < 3.6;
        const drift = 0.5 + 0.5 * Math.sin(x * 0.37 + Math.sin(z * 0.21) * 2.1) * Math.sin(z * 0.29 + Math.sin(x * 0.17) * 1.7);
        if (u > 0.2 + 0.55 * drift + (nearWall ? 0.35 : 0) + (flood ? 0.12 : 0)) continue;
        const rd = routeD9(x, z), inArena = Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius + 1;
        if (rd < 1.4 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.4)) continue;
        if (SPAWN_ZONES.some((s) => Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius * 0.6)) continue;
        let key, size, squash = 0.55 + 0.35 * sv;
        if (flood && v < 0.2 && srcs9.dw && !inArena) { key = 'dw'; size = 1.2 + sv * 1.4; squash = 1; }
        else if (nearWall && v < 0.55) { key = v < 0.26 && srcs9.c ? 'c' : 'a'; size = (key === 'c' ? 1.3 : 0.7) + sv * (key === 'c' ? 1.3 : 0.9); }
        else if (v < 0.4 && srcs9.st) { key = 'st'; size = 0.45 + sv * 0.6; squash = 0.7 + 0.3 * sv; }
        else { key = 'a'; size = 0.28 + sv * sv * 0.7; }
        if (!srcs9[key] || (inArena && size > 0.5) || (rd < 2.4 && size > 0.6)) continue;
        const R0 = size * 0.42;
        if (!free9(x, z, R0) || spanY9(x, z, R0) > size * squash * 0.7) continue;
        const wetK = 1 - sstep(0.2, 1.6, sh), mossK = key !== 'dw' && (nearWall || sh > 4) ? 0.4 + 0.6 * w9 : 0;
        const tv = key === 'dw' ? 0.95 : 0.6 + 0.24 * w9 - 0.3 * wetK;
        const gq = key === 'st' ? 0.62 : 1, rq = key === 'st' ? 0.82 : 1;
        const tint = new THREE.Color(tv * rq * (1 - 0.25 * mossK), tv * gq * (1 - 0.08 * mossK), tv * (1 - 0.42 * mossK) * (key === 'dw' ? 0.92 : 1));
        const S = srcs9[key], hh = S.h * (size / S.w) * squash, sink = key === 'dw' ? 0.25 + 0.15 * sk : key === 'st' ? 0.12 : 0.2 + 0.15 * sk;
        const k9 = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k9 * 2], fz = g.flow[k9 * 2 + 1];
        const yw = key === 'dw' && Number.isFinite(fx + fz) ? Math.atan2(fz, fx) + (yaw - 3.14) * 0.15 : yaw;
        if (!put9(key, x, baseY9(x, z, R0) - hh * sink, z, yw, size, squash, tA, tB, tint)) continue;
        placed9.push([x, z, R0]); n++;
        if ((size > 1.0 && key !== 'st') || key === 'dw') { const col = { x, z, r: key === 'dw' ? 0.3 : R0 * 0.85, low: size < 1.5 || key === 'dw', rock: true }; rockCols.push(col); world.colliders.push(col); }
      }
    }
    {
      const PC = VALLEY.pool.centre, PR = VALLEY.pool.radius, rp = rng(LOOK189.bars.seed + 3);
      let n = 0;
      for (let t = 0; t < 500 && n < passMax242(36, 16 / 36, low); t++) {
        const a = rp() * 6.283, rr = PR - 0.7 + rp() * 2.6, sv = rp(), yaw = rp() * 6.283, w9 = rp(), tA = (rp() - 0.5) * 0.3;
        const x = PC[0] + Math.sin(a) * rr, z = PC[1] + Math.cos(a) * rr;
        if (Math.cos(a) < -0.3 || routeD9(x, z) < 1.8 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.4)) continue;
        const key = sv > 0.82 && srcs9.c ? 'c' : 'a', size = 0.35 + sv * 0.8, R0 = size * 0.42;
        if (!srcs9[key] || !free9(x, z, R0) || spanY9(x, z, R0) > size * 0.8) continue;
        const tv = 0.48 + 0.22 * w9, tint = new THREE.Color(tv * 0.96, tv, tv * 0.9);
        const S = srcs9[key], hh = S.h * (size / S.w) * 0.7;
        hide9 = !drawn242(low, n, 16, false);
        const ok242 = put9(key, x, baseY9(x, z, R0) - hh * 0.3, z, yaw, size, 0.7, tA, -tA, tint);
        hide9 = false;
        if (!ok242) continue;
        placed9.push([x, z, R0]); n++;
      }
    }
    {
      const Lp = LOOK189.lip, rl = rng(Lp.seed);
      let n = 0;
      for (let t = 0; t < Lp.tries && n < passMax242(Lp.max, kq, low); t++) {
        const z = 156 + rl() * 110, x = valleyLedgeX(z) - 3 + rl() * 26, sv = rl(), yaw = rl() * 6.283, u = rl(), w9 = rl(), s2 = rl(), tA = (rl() - 0.5) * 0.3;
        if (!(x > G.x0 + 2 && x < G.x1 - 2)) continue;
        const hgt = valleyHeight(x, z) - valleyWaterLevel(z);
        if (hgt < 2.5 || hgt > 9.5 || !valleyReachNear(x, z, 0.3)) continue;
        const h0 = valleyHeight(x, z);
        let lo = 1e9, hi = -1e9;
        for (let a = 0; a < 8; a++) { const hh = valleyHeight(x + Math.cos(a * 0.785) * 1.4, z + Math.sin(a * 0.785) * 1.4); lo = Math.min(lo, hh); hi = Math.max(hi, hh); }
        const lip = h0 - lo > 0.6, foot = hi - h0 > 0.8;
        if (u > (lip ? 0.9 : foot ? 0.6 : 0.1)) continue;
        const rd = routeD9(x, z);
        if (rd < 1.1 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.3) || OUTCROPS.some((o) => Math.hypot(x - o.pos[0], z - o.pos[1]) < 2.2)) continue;
        const key = sv < 0.3 && srcs9.st ? 'st' : 'a';
        const size = key === 'st' ? 0.45 + s2 * 0.6 : 0.25 + s2 * (lip ? 0.7 : 0.5), R0 = size * 0.42;
        if (!srcs9[key] || (rd < 1.8 && size > 0.45) || !free9(x, z, R0) || spanY9(x, z, R0) > size * 0.5) continue;
        const tv = 0.56 + 0.26 * w9, mo = foot ? 0.5 : 0.15, gq = key === 'st' && !LOOK191.on ? 0.62 : 1, rq = key === 'st' && !LOOK191.on ? 0.82 : 1;
        const tint = new THREE.Color(tv * rq * (1 - 0.2 * mo), tv * gq * (1 - 0.05 * mo), tv * (1 - 0.35 * mo));
        const S = srcs9[key], sq = key === 'st' ? 0.9 : 0.6 + 0.3 * w9, hh = S.h * (size / S.w) * sq;
        hide9 = !drawn242(low, n, Lp.max * kq, false);
        const ok242 = put9(key, x, baseY9(x, z, R0) - hh * 0.22, z, yaw, size, sq, tA, -tA * 0.5, tint);
        hide9 = false;
        if (!ok242) continue;
        placed9.push([x, z, R0]); n++;
      }
    }
    if (GROUND195.on && srcs9.c) {
      const og = new THREE.IcosahedronGeometry(0.5, 3), op = og.attributes.position;
      for (let i = 0; i < op.count; i++) {
        const x = op.getX(i), y = op.getY(i), z = op.getZ(i);
        const k = 0.84 + 0.12 * Math.sin(x * 7.1 + z * 5.3) * Math.sin(y * 6.7 + x * 3.1) + 0.06 * Math.sin(x * 17.3 - z * 13.9 + y * 11.1);
        op.setXYZ(i, x * k, Math.min(Math.max(y * k, -0.08), 0.26 + 0.04 * Math.sin(x * 9.0 + z * 7.0)), z * k);
      }
      og.computeVertexNormals(); og.computeBoundingBox();
      const ob = og.boundingBox, ow = Math.max(ob.max.x - ob.min.x, ob.max.z - ob.min.z), oh = ob.max.y - ob.min.y;
      if (ow > 1e-3 && oh > 1e-3) srcs9.oc = { geo: og, mat: srcs9.c.mat, off: new THREE.Matrix4().makeTranslation(-(ob.min.x + ob.max.x) / 2, -ob.min.y, -(ob.min.z + ob.max.z) / 2), w: ow, h: oh, dim: 0.5 };
      const TR = GROUND195.terrace, L5 = GROUND195.lair, ro = rng(TR.seed + 3);
      let n = 0;
      for (let t = 0; t < 900 && n < passMax242(TR.rocks, kq, low) && srcs9.oc; t++) {
        const z = 196 + ro() * 26, x = valleyLedgeX(z) + 1 + ro() * 21, sv = ro(), yaw = ro() * 6.283, w9 = ro(), st = ro(), tA = (ro() - 0.5) * 0.12;
        const tk = valleyTerraceK(x, z);
        if (!(tk > 0.05) || Math.hypot(x - L5[0], z - L5[1]) < L5[2] + 1.5 || routeD9(x, z) < 2.6 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 1)) continue;
        if (SPAWN_ZONES.some((s) => s.kind === 'serow' && Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius + 1.5)) continue;
        const size = 1.2 + sv * 1.8, stretch = 0.7 + 0.7 * st, R0 = size * 0.45 * Math.max(stretch, 1 / stretch);
        if (!free9(x, z, R0) || spanY9(x, z, R0) > 0.6) continue;
        const tv = 0.5 + 0.2 * w9, tint = new THREE.Color(tv, tv * 0.97, tv * 0.92);
        const sq = 0.5 + 0.3 * w9, hh = srcs9.oc.h * (size / srcs9.oc.w) * sq;
        hide9 = !drawn242(low, n, TR.rocks * kq, false);
        const ok242 = put9('oc', x, baseY9(x, z, R0) - hh * (0.55 + 0.2 * sv), z, yaw, size, sq, tA, -tA, tint, stretch);
        hide9 = false;
        if (!ok242) continue;
        placed9.push([x, z, R0]); n++;
      }
    }
    if (GROUND195.on && srcs9.dw) {
      const rb = rng(GROUND195.debris.seed + 11);
      let n = 0;
      for (let t = 0; t < 1400 && n < passMax242(70, kq, low); t++) {
        const x = -26 + rb() * 58, z = 156 + rb() * 110, u = rb(), sv = rb(), yaw = rb(), tl = rb(), th = rb();
        if (!(x > G.x0 + 3 && x < G.x1 - 3)) continue;
        const sh = valleyShore(x, z);
        if (valleyDepth(x, z) > 0.01 || !(sh > 0.8) || smp9(g.rock, x, z) > 60 || valleyHeight(x, z) - valleyWaterLevel(z) > 2.2) continue;
        const nearWall = [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].some(([ox, oz]) => smp9(g.rock, x + ox, z + oz) > 200);
        const nearRock = placed9.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + 0.9);
        if (u > 0.06 + (sh > 1.2 && sh < 3.8 ? 0.3 : 0) + (nearWall ? 0.35 : 0) + (nearRock ? 0.3 : 0)) continue;
        if (routeD9(x, z) < 1.6 || Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius - 1 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.3)) continue;
        const size = 0.35 + sv * 0.5, R0 = 0.12;
        if (rockCols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.2) || spanY9(x, z, size * 0.5) > 0.25) continue;
        const k9 = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k9 * 2], fz = g.flow[k9 * 2 + 1];
        const yw = !nearWall && Number.isFinite(fx + fz) ? Math.atan2(fz, fx) + (yaw - 0.5) * 1.4 : yaw * 6.283;
        const tv = 0.62 + 0.3 * th, tint = new THREE.Color(tv, tv * 0.94, tv * 0.86);
        hide9 = !drawn242(low, n, 70 * kq, false);
        const ok242 = put9('dw', x, baseY9(x, z, 0.3) - 0.03, z, yw, size, 0.42 + 0.2 * th, (tl - 0.5) * 0.12, (th - 0.5) * 0.1, tint, 1.6 + 0.6 * tl);
        hide9 = false;
        if (!ok242) continue;
        placed9.push([x, z, R0]); n++;
      }
    }
    const zq200 = { silt: 0, boulder: 0, cobble: 0, bar: 0, dw: 0, sh: 0 };
    const nearZone200 = (x, z) => SPAWN_ZONES.some((s) => Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius * 0.7) || Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius + 1.5
      || OUTCROPS.some((o) => Math.hypot(x - o.pos[0], z - o.pos[1]) < 4.5);
    if (GROUND200.on && srcs9.a) {
      const BF = GROUND200.boulders, rf = rng(BF.seed);
      let n = 0;
      for (let t = 0; t < BF.tries && n < passMax242(BF.max, kq, low); t++) {
        const x = -26 + rf() * 36, z = 156 + rf() * 100, sv = rf(), yaw = rf() * 6.283, w9 = rf(), sk = rf(), st9 = rf(), tl = rf(), u = rf(), v = rf(), lq = rf();
        if (!(x > G.x0 + 2 && x < G.x1 - 2)) continue;
        valleyBarZone(x, z, zq200);
        if (!(zq200.boulder > 0.35) || !(zq200.bar > 0.5) || valleyDepth(x, z) > 0.01) continue;
        const clump = 0.5 + 0.5 * Math.sin(z * 0.43 + Math.sin(x * 0.31) * 2.2) * Math.sin(x * 0.67 + z * 0.11 + 1.3);
        if (!(u < 0.32 + 0.68 * clump)) continue;
        const wk = 1 - Math.min(1, Math.max(0, zq200.dw / 6.5));
        const key = v < 0.5 && srcs9.c ? 'c' : 'a';
        const size = (BF.size[0] + sv * (0.55 + 0.45 * sv) * (BF.size[1] - BF.size[0])) * (0.85 + 0.45 * wk);
        const rd = routeD9(x, z);
        if (rd < BF.route + size * 0.45 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.6) || nearZone200(x, z)) continue;
        const squash = 0.5 + 0.4 * w9, stretch = 0.75 + 0.5 * st9, R0 = size * 0.42 * Math.max(stretch, 1 / stretch);
        if (!free9(x, z, R0) || spanY9(x, z, R0) > size * squash * 1.6) continue;
        const S = srcs9[key], hh = S.h * (size / S.w) * squash, sink = BF.sink[0] + sk * (BF.sink[1] - BF.sink[0]);
        const mossK = 0.25 + 0.45 * sk * wk, tv = 0.48 + 0.26 * w9;
        const tint = new THREE.Color(tv * (1 - 0.2 * mossK), tv * (1 - 0.07 * mossK), tv * (1 - 0.38 * mossK));
        const y0 = baseY9(x, z, R0) - hh * sink;
        if (GROUND204.on && Number.isFinite(x + y0 + z + yaw + size + squash + stretch) && valleyClear204(x, z, size > 1.0 ? R0 * 0.8 : R0 * 0.5)) {
          if (srcs9.ps) { const nS = BF.sat[0] + Math.floor(rf() * (BF.sat[1] - BF.sat[0] + 1)); for (let s = 0; s < nS * 8; s++) rf(); }
          g204N.heads++;
          continue;
        }
        const show242 = drawn242(low, n, BF.max * kq, size > 1.0);
        hide9 = !show242;
        if (!put9(key, x, y0, z, yaw, size, squash, (tl - 0.5) * 0.2, (w9 - 0.5) * 0.16, tint, stretch)) { hide9 = false; continue; }
        hide9 = false;
        placed9.push([x, z, R0]); n++;
        if (size > 1.0) { const col = { x, z, r: R0 * 0.8, low: size < 1.5, rock: true, top: y0 + hh }; rockCols.push(col); world.colliders.push(col); }
        if (show242 && lq < GROUND200.lee.share && size > 0.95) {
          const gx = valleyWallDist(x + 1, z) - valleyWallDist(x - 1, z), gz = valleyWallDist(x, z + 1) - valleyWallDist(x, z - 1);
          const k9 = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k9 * 2], fz = g.flow[k9 * 2 + 1];
          let lx = -gx * 0.6 + (Number.isFinite(fx) ? fx : 0) * 0.4, lz = -gz * 0.6 + (Number.isFinite(fz) ? fz : 0) * 0.4;
          const ll = Math.hypot(lx, lz);
          if (Number.isFinite(ll) && ll > 1e-3) { lx /= ll; lz /= ll; valleyLeeAdd(x, z, R0, lx, lz); lee200.push([x, z, R0, lx, lz, size]); }
        }
        if (!srcs9.ps) continue;
        const nS = BF.sat[0] + Math.floor(rf() * (BF.sat[1] - BF.sat[0] + 1));
        hide9 = !drawn242(low, n - 1, BF.max * kq, false);
        for (let s = 0; s < nS; s++) {
          const a = rf() * 6.283, d = R0 + 0.1 + rf() * rf() * (0.5 + size * 0.7), ss = size * (0.12 + 0.3 * rf()), sx = x + Math.cos(a) * d, sz = z + Math.sin(a) * d;
          const ka = ss > 0.45 ? 'a' : 'ps', sq = 0.45 + 0.45 * rf(), str = 0.7 + 0.6 * rf(), R1 = ss * 0.42 * Math.max(str, 1 / str), sY = rf(), tt = (rf() - 0.5) * 0.6;
          if (!(ss > 0.08) || valleyDepth(sx, sz) > 0.05 || routeD9(sx, sz) < 1.4 || !free9(sx, sz, R1) || spanY9(sx, sz, R1) > ss * sq * 0.9) continue;
          if (keepOff.some(([kx, kz, kr]) => Math.hypot(sx - kx, sz - kz) < kr + 0.3)) continue;
          const tv2 = tv * (0.85 + 0.3 * sY), S2 = srcs9[ka], hh2 = S2.h * (ss / S2.w) * sq;
          const tint2 = new THREE.Color(tv2 * (1 - 0.18 * mossK), tv2 * (1 - 0.06 * mossK), tv2 * (1 - 0.34 * mossK));
          if (put9(ka, sx, baseY9(sx, sz, R1) - hh2 * (0.2 + 0.3 * sY), sz, a * 1.7, ss, sq, tt, -tt * 0.6, tint2, str)) placed9.push([sx, sz, R1]);
        }
        hide9 = false;
      }
      g200N.heads = n;
    }
    if (GROUND200.on && srcs9.dw) {
      const S = srcs9.dw, LG = GROUND200.logs, rg = rng(LG.seed);
      const bx = new THREE.Box3().setFromBufferAttribute(S.geo.attributes.position).applyMatrix4(S.off);
      const ex = bx.max.x - bx.min.x, ez = bx.max.z - bx.min.z, alongX = ex >= ez, minor = Math.max(1e-3, Math.min(ex, ez));
      let n = 0;
      for (let t = 0; t < 6000 && n < passMax242(LG.n, kq, low) && Number.isFinite(ex + ez); t++) {
        const x = -26 + rg() * 36, z = 158 + rg() * 96, sv = rg(), yr = rg(), tl = rg(), th = rg(), u = rg();
        if (!(x > G.x0 + 3 && x < G.x1 - 3)) continue;
        valleyBarZone(x, z, zq200);
        if (!(zq200.bar > 0.6) || valleyDepth(x, z) > 0.005) continue;
        const rim = zq200.silt > 0.12 && zq200.silt < 0.8, flood = zq200.sh > 1.3 && zq200.sh < 3.6, edge = zq200.boulder > 0.12 && zq200.boulder < 0.7;
        if (!(u < 0.06 + (rim ? 0.35 : 0) + (flood ? 0.25 : 0) + (edge ? 0.45 : 0))) continue;
        const len = LG.len[0] + sv * (LG.len[1] - LG.len[0]), gir = 0.3 + 0.24 * th;
        if (routeD9(x, z) < 1.6 + len * 0.36 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + len * 0.5 + 0.5) || nearZone200(x, z)) continue;
        const k9 = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k9 * 2], fz = g.flow[k9 * 2 + 1];
        const ang = (Number.isFinite(fx + fz) && Math.hypot(fx, fz) > 1e-3 ? Math.atan2(fz, fx) : 1.571) + (yr - 0.5) * (edge ? 2.2 : 0.9);
        const dx = Math.cos(ang), dz = Math.sin(ang);
        const yaw = alongX ? Math.atan2(-dz, dx) : Math.atan2(dx, dz);
        let ok = true, lo = 1e9;
        for (let s = -0.5; s <= 0.501; s += 0.25) {
          const px = x + dx * len * s, pz = z + dz * len * s;
          if (!free9(px, pz, 0.28) || valleyDepth(px, pz) > 0.02 || routeD9(px, pz) < 1.5) { ok = false; break; }
          lo = Math.min(lo, valleyHeight(px, pz));
        }
        if (!ok || !Number.isFinite(lo) || valleyHeight(x, z) - lo > gir * 1.6) continue;
        if (GROUND204.on) {
          let on4 = false;
          for (let s = -0.5; s <= 0.501 && !on4; s += 0.25) on4 = valleyClear204(x + dx * len * s * 0.9, z + dz * len * s * 0.9, 0.3);
          if (on4) { g204N.logs++; continue; }
        }
        const ka = len / S.w, kb = (gir * 1.1) / minor;
        const k = Math.sqrt(ka * kb), str0 = Math.sqrt(ka / kb), stretch = alongX ? str0 : 1 / str0, squash = Math.min(1.4, Math.max(0.3, gir / Math.max(1e-3, S.h * k)));
        const tv = 0.44 + 0.2 * th, tint = new THREE.Color(tv, tv * 0.9, tv * 0.78);
        if (!put9('dw', x, lo - gir * 0.28, z, yaw, k * S.w, squash, (tl - 0.5) * 0.06, (th - 0.5) * 0.06, tint, stretch)) continue;
        n++;
        for (let s = -0.5; s <= 0.501; s += 0.25) {
          const px = x + dx * len * s * 0.9, pz = z + dz * len * s * 0.9;
          placed9.push([px, pz, 0.28]);
          const col = { x: px, z: pz, r: 0.3, low: true, rock: true, top: lo + gir * 0.75 }; rockCols.push(col); world.colliders.push(col);
        }
      }
      g200N.logs = n;
    }
    if (GROUND200.on && srcs9.ps) {
      const PB = GROUND200.pebbles, rp = rng(PB.seed);
      let n = 0;
      for (let t = 0; t < PB.n * 14 && n < passMax242(PB.n, kq, low); t++) {
        const x = -24 + rp() * 32, z = 160 + rp() * 94, sv = rp(), yaw = rp() * 6.283, w9 = rp(), sq0 = rp(), tt = (rp() - 0.5) * 0.5, u = rp();
        valleyBarZone(x, z, zq200);
        if (!(zq200.silt > 0.15) || valleyDepth(x, z) > 0.005 || routeD9(x, z) < 1.1) continue;
        if (!(u < 0.25 + 0.75 * (1 - Math.abs(zq200.silt - 0.45) / 0.55))) continue;
        const ss = PB.size[0] + sv * sv * (PB.size[1] - PB.size[0]), sq = 0.4 + 0.4 * sq0, R1 = ss * 0.45;
        if (!free9(x, z, R1)) continue;
        const tv = 0.6 + 0.35 * w9, tint = new THREE.Color(tv, tv * 0.97, tv * 0.92), hh = srcs9.ps.h * (ss / srcs9.ps.w) * sq;
        hide9 = !drawn242(low, n, PB.n * kq, false);
        if (put9('ps', x, valleyHeight(x, z) - hh * (0.3 + 0.2 * w9), z, yaw, ss, sq, tt, -tt * 0.6, tint, 0.75 + 0.5 * sq0)) { placed9.push([x, z, R1]); n++; }
        hide9 = false;
      }
      g200N.pebbles = n;
    }
    if (GROUND200.on && (srcs9.oc || srcs9.c)) {
      const T2 = GROUND200.terrace, L5 = GROUND195.lair, ri = rng(T2.seed + 9);
      const nearTerr = (x, z) => valleyTerraceK(x, z) > 0.05 || [0, 1, 2, 3, 4, 5, 6, 7].some((a) => valleyTerraceK(x + Math.cos(a * 0.785) * 2.4, z + Math.sin(a * 0.785) * 2.4) > 0.2);
      let n = 0;
      for (let t = 0; t < 1600 && n < passMax242(T2.rocks, 0.75, low); t++) {
        const z = 193 + ri() * 32, x = valleyLedgeX(z) - 1 + ri() * 25, sv = ri(), yaw = ri() * 6.283, w9 = ri(), st = ri(), tA = (ri() - 0.5) * 0.14, kk = ri();
        if (!(x > G.x0 + 2 && x < G.x1 - 2) || Math.hypot(x - L5[0], z - L5[1]) < L5[2] + T2.pad + 0.6 || !nearTerr(x, z)) continue;
        if (valleyHeight(x, z) - valleyWaterLevel(z) < 2.5 || routeD9(x, z) < 2.8 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 1)) continue;
        if (SPAWN_ZONES.some((s) => s.kind === 'serow' && Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius + 1.5)) continue;
        const key = kk < 0.55 && srcs9.oc ? 'oc' : srcs9.c ? 'c' : 'oc';
        const size = key === 'oc' ? 1.3 + sv * 1.5 : 0.9 + sv * 1.1, stretch = 0.7 + 0.6 * st, R0 = size * 0.44 * Math.max(stretch, 1 / stretch);
        if (!free9(x, z, R0) || spanY9(x, z, R0) > (key === 'oc' ? 0.7 : size * 0.6)) continue;
        const tv = 0.5 + 0.2 * w9, tint = new THREE.Color(tv * 0.98, tv * 0.96, tv * 0.88);
        const sq = key === 'oc' ? 0.55 + 0.3 * w9 : 0.55 + 0.3 * w9, hh = srcs9[key].h * (size / srcs9[key].w) * sq, y0 = baseY9(x, z, R0) - hh * (key === 'oc' ? 0.5 + 0.15 * sv : 0.25 + 0.1 * sv);
        hide9 = !drawn242(low, n, T2.rocks * 0.75, size > 1.0);
        const ok242 = put9(key, x, y0, z, yaw, size, sq, tA, -tA, tint, stretch);
        hide9 = false;
        if (!ok242) continue;
        placed9.push([x, z, R0]); n++;
        if (size > 1.0) { const col = { x, z, r: R0 * 0.75, low: true, rock: true, top: y0 + hh }; rockCols.push(col); world.colliders.push(col); }
      }
      g200N.rocks = n;
    }
    for (const [ch, m] of scat9) for (const [key, list] of m) {
      const S = srcs9[key], im = new THREE.InstancedMesh(S.geo, S.mat, list.length);
      list.forEach(([mm, c], i) => { im.setMatrixAt(i, mm); im.setColorAt(i, c); });
      im.name = 'Valley189 ' + key; im.castShadow = !low && (key === 'b' || key === 'c' || key === 'dw'); im.receiveShadow = true;
      im.computeBoundingSphere();
      ch.add(im);
      cull253(im, { cast: im.castShadow, kind: 'valley189' });
    }
  }
  for (const ch of chunks) {
    const wm = ch.children.find((o) => o.name === 'Valley water');
    if (!wm) continue;
    const P = wm.geometry.attributes.position, A = wm.geometry.attributes.aW, near = foamAt.filter((f) => f[1] > ch.userData.z0 - 4 && f[1] < ch.userData.z1 + 4);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i);
      let v = 0;
      for (const [fx, fz, fr] of near) { const d = Math.hypot(x - fx, z - fz) - fr; if (d < V164.water.foamR) v = Math.max(v, 1 - d / V164.water.foamR); }
      A.setW(i, Math.min(1, v));
    }
    A.needsUpdate = true;
  }
  {
    const inW = foamAt.filter(([fx, fz, fr]) => Number.isFinite(fx + fz + fr) && valleyDepth(fx, fz) > 0.02)
      .map((f) => [f, polyDist(ROUTE.ford, f[0], f[1])]).sort((a, b) => a[1] - b[1]).slice(0, LOOK186.wakeN);
    inW.forEach(([[fx, fz, fr]], i) => stoneU.value[i].set(fx, fz, fr, 1));
  }
  let cliffN = 0, screeN = 0;
  const seams186 = [];
  const feet195 = [];
  const cliffMeshes = [];
  if (mCliff) mCliff.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position) cliffMeshes.push(o); });
  cliffMeshes.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const cliffMesh = cliffMeshes[0];
  if (LOOK242.on && cliffMesh && cliffMesh.material && cliffMesh.material.map) {
    const t242 = cliffMesh.material.map;
    if (t242.wrapS !== THREE.RepeatWrapping || t242.wrapT !== THREE.RepeatWrapping) { t242.wrapS = t242.wrapT = THREE.RepeatWrapping; t242.needsUpdate = true; }
    U242.uC242T.value = t242; U242.uC242.value.x = 1;
  }
  if (cliffMesh) {
    const C = V164.cliff, r = rng(C.seed), step = C.step * (low ? 1.7 : 1), H = (x, z) => valleyHeight(x, z);
    const inG = (x, z) => x > G.x0 + 1 && x < G.x1 - 1 && z > G.z0 + 0.5 && z < G.z1 - 1;
    const walls = [];
    const march = (x0, z0, dx, dz, len) => {
      let foot = -1;
      for (let s = 0; s < len; s += 0.25) {
        const x = x0 + dx * s, z = z0 + dz * s;
        if (!inG(x + dx * 0.75, z + dz * 0.75)) break;
        const rise = H(x + dx * 0.75, z + dz * 0.75) - H(x, z);
        if (foot < 0) { if (rise > 0.75) foot = s; continue; }
        if (rise < 0.3) {
          const fx = x0 + dx * foot, fz = z0 + dz * foot, h = H(x, z) - H(fx, fz);
          if (h >= C.minH) walls.push({ x: fx, z: fz, y: H(fx, fz), h, mx: (fx + x) / 2, mz: (fz + z) / 2, walk: valleyReachNear(x + dx, z + dz, 1) });
          foot = -1;
        }
      }
    };
    const routeX = (z) => { const R = z < 153 ? ROUTE.vale : ROUTE.ford; for (let i = 0; i < R.length - 1; i++) if (z >= R[i][1] && z <= R[i + 1][1]) return R[i][0] + (R[i + 1][0] - R[i][0]) * (z - R[i][1]) / (R[i + 1][1] - R[i][1]); return R[R.length - 1][0]; };
    for (let z = 110; z < 258; z += step) { const zz = z + (r() - 0.5) * step * 0.15, x0 = routeX(zz); march(x0, zz, -1, 0, 50); march(x0, zz, 1, 0, 60); }
    for (let x = valleyLedgeX(207) + 2; x < valleyLedgeX(207) + 21; x += step) { march(x, 207, 0, 1, 16); march(x, 207, 0, -1, 16); }
    for (let x = -60; x < 50; x += step) { if (x > -12 && x < 18) continue; march(x + (r() - 0.5) * step * 0.5, 107.5, 0, 1, 20); }
    const A = ARENA.centre;
    for (let a = -Math.PI * 0.62; a < Math.PI * 0.62; a += step / 24) { const aa = a + (r() - 0.5) * 0.06; march(A[0], A[1], Math.sin(aa), Math.cos(aa), 40); }
    for (const o of OUTCROPS) {
      const ux = o.face[0] - o.pos[0], uz = o.face[1] - o.pos[1], ul = Math.hypot(ux, uz) || 1, y0 = H(o.pos[0], o.pos[1]);
      let s = 0;
      while (s < 3 && H(o.pos[0] - ux / ul * s, o.pos[1] - uz / ul * s) < y0 + 0.4) s += 0.25;
      const fx = o.pos[0] - ux / ul * Math.max(0.6, s - 1.0), fz = o.pos[1] - uz / ul * Math.max(0.6, s - 1.0), top = H(o.pos[0] - ux / ul * (s + 6), o.pos[1] - uz / ul * (s + 6));
      walls.unshift({ x: fx, z: fz, y: Math.min(y0, H(fx, fz)), h: Math.max(C.minH, top - y0), mx: o.pos[0] - ux / ul * (s + 1.5), mz: o.pos[1] - uz / ul * (s + 1.5), walk: false, ore: true });
    }
    if (GROUND195.on) {
      const rG = rng(C.seed + 195), n0 = walls.length;
      for (let a = Math.PI * 0.62; a < Math.PI * 1.38; a += step / 26) {
        const aa = a + (rG() - 0.5) * 0.06;
        march(A[0], A[1], Math.sin(aa), Math.cos(aa), 44);
      }
      for (let i = walls.length - 1; i >= n0; i--) {
        const w = walls[i];
        if (Math.min(polyDist(ROUTE.ford, w.x, w.z), polyDist(ROUTE.ledge, w.x, w.z)) < 2.2 || ARENA.entrances.some(([ex, ez]) => Math.hypot(w.x - ex, w.z - ez) < 3)) walls.splice(i, 1);
        else w.g195 = true;
      }
    }
    const X242 = LOOK242.extra, rX242 = rng(X242.seed), gap242 = low ? X242.gapLow : X242.gap, max242 = low ? X242.maxLow : X242.max;
    if (LOOK242.on) {
      const n0 = walls.length;
      for (let z = 110 + X242.step * 0.5; z < 258; z += X242.step) { const x0 = routeX(z); march(x0, z, -1, 0, 50); march(x0, z, 1, 0, 60); }
      for (let x = G.x0 + 2; x < G.x1 - 2; x += X242.step * 1.5) { march(x, 150, 0, 1, 112); march(x, 262, 0, -1, 112); }
      for (let a = -Math.PI; a < Math.PI; a += X242.step / 26) march(A[0], A[1], Math.sin(a), Math.cos(a), 44);
      const ex242 = walls.splice(n0);
      const rd242 = (w) => Math.min(polyDist(ROUTE.vale, w.x, w.z), polyDist(ROUTE.ford, w.x, w.z), polyDist(ROUTE.ledge, w.x, w.z));
      for (const w of ex242) { w.x242 = true; w.d242 = rd242(w); }
      ex242.sort((p, q) => p.d242 - q.d242);
      for (const w of ex242) if (Number.isFinite(w.d242) && !(ARENA.entrances.some(([ex, ez]) => Math.hypot(w.x - ex, w.z - ez) < 3))) walls.push(w);
    }
    const placed = [], feet = [], byChunk = new Map(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
    const mir = new THREE.Matrix4().makeScale(-1, 1, 1);
    const camBox = [], VB = [], taps = [];
    CAM174.dms = [];
    for (const cm of cliffMeshes) {
      if (!cm.geometry.boundingBox) cm.geometry.computeBoundingBox();
      const bb = cm.geometry.boundingBox;
      VB.push([Math.max(Math.abs(bb.min.x), Math.abs(bb.max.x)), bb.max.y, bb.max.z, bb.max.z - bb.min.z]);
      const tapV = LOOK186.on ? [VB[VB.length - 1][0], bb.max.y, LOOK186.bend[0], LOOK186.bend[1]] : null;
      taps.push(tapV);
      const NX = CAM174.dmN, NY = CAM174.dmM, pos = cm.geometry.attributes.position, idx = cm.geometry.index;
      const cw = (bb.max.x - bb.min.x) / NX, chh = (bb.max.y - bb.min.y) / NY, dm = new Float32Array(NX * NY).fill(-1e9);
      const nT = Math.floor((idx ? idx.count : pos.count) / 3);
      const tv = new Float32Array(9);
      for (let t = 0; t < nT; t++) {
        for (let j = 0; j < 3; j++) { const vi = idx ? idx.getX(t * 3 + j) : t * 3 + j; tv[j * 3] = pos.getX(vi); tv[j * 3 + 1] = pos.getY(vi); tv[j * 3 + 2] = pos.getZ(vi); }
        if (!tv.every(Number.isFinite)) continue;
        const e = Math.max(Math.hypot(tv[3] - tv[0], tv[4] - tv[1]), Math.hypot(tv[6] - tv[0], tv[7] - tv[1]), Math.hypot(tv[6] - tv[3], tv[7] - tv[4]));
        const K = Math.max(1, Math.min(24, Math.ceil(e / (Math.min(cw, chh) / 3))));
        for (let a = 0; a <= K; a++) for (let b = 0; a + b <= K; b++) {
          const wa = a / K, wb = b / K, wc = 1 - wa - wb;
          const px = tv[0] * wa + tv[3] * wb + tv[6] * wc, py = tv[1] * wa + tv[4] * wb + tv[7] * wc, pz = tv[2] * wa + tv[5] * wb + tv[8] * wc;
          const ii = Math.min(NX - 1, Math.max(0, Math.floor((px - bb.min.x) / cw))), jj = Math.min(NY - 1, Math.max(0, Math.floor((py - bb.min.y) / chh)));
          const pzb = pz - cliffBend186(px, py, tapV);
          if (pzb > dm[jj * NX + ii]) dm[jj * NX + ii] = pzb;
        }
      }
      CAM174.dms.push({ dm, G: [bb.min.x, bb.max.x, bb.min.y, bb.max.y, bb.min.z] });
      const rowZ = [];
      for (let j = 0; j < NY; j++) {
        let s = 0, n = 0;
        for (let i = 4; i < NX - 4; i++) { const z = dm[j * NX + i]; if (z > -1e8) { s += z; n++; } }
        rowZ.push(n ? s / n : -1e9);
      }
      const med = [...rowZ].sort((p, q) => p - q)[NY >> 1] - 0.35;
      let fj = 0;
      while (fj < NY / 3 && !(rowZ[fj] >= med && rowZ[fj + 1] >= med && rowZ[fj + 2] >= med)) fj++;
      const footY = Math.min(fj * chh, (bb.max.y - bb.min.y) / 3);
      VB[VB.length - 1].push(Number.isFinite(footY) ? footY : 0);
    }
    CAM174.dm = CAM174.dms[0].dm; CAM174.dmG = CAM174.dms[0].G;
    const bHx = Math.max(...VB.map((b) => b[0]));
    const nV = cliffMeshes.length;
    const variantAt = (x, z) => {
      if (nV < 2) return 0;
      const band = Math.sin(z * 0.083 + x * 0.05 + 1.1) + 0.55 * Math.sin(z * 0.21 - x * 0.09 + 2.3);
      if (nV > 2 && band > 0.75) return 2;
      const hs = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
      return (hs - Math.floor(hs)) < 0.5 ? 0 : 1;
    };
    const rOre = rng(C.seed + 7), rG195 = rng(C.seed + 1951);
    const look191 = LOOK191.on ? NPCS.find((n) => n.id === 'lookout') : null, rLook = rng(C.seed + 191);
    const behind191 = (w) => {
      if (!look191) return false;
      const [kx, kz] = look191.pos, d = Math.hypot(w.x - kx, w.z - kz);
      if (!(d < 3.4) || keepOffP.some(([px, pz, kr]) => (px !== kx || pz !== kz) && Math.hypot(w.x - px, w.z - pz) < kr + 0.6)) return false;
      return d > 0.8 && H(w.mx, w.mz) - H(kx, kz) > 1.5 && w.h > C.minH;
    };
    for (const w of walls) {
      if (w.x242 ? LOOK242.n.extra >= max242 || !gapFree242(placed, w.x, w.z, w.y, gap242) : placed.some((p) => Math.hypot(p.x - w.x, p.z - w.z) < 2.6 && Math.abs(p.y - w.y) < 2.5)) continue;
      const lk191 = behind191(w);
      if (!lk191 && keepOffP.some(([kx, kz, kr]) => Math.hypot(w.x - kx, w.z - kz) < kr + 0.6)) continue;
      const e = 0.5, gx = H(w.mx + e, w.mz) - H(w.mx - e, w.mz), gz = H(w.mx, w.mz + e) - H(w.mx, w.mz - e), gl = Math.hypot(gx, gz);
      if (!(gl > 1e-3)) continue;
      const rr = w.x242 ? rX242 : w.g195 ? rG195 : lk191 ? rLook : w.ore || keepOff.some(([kx, kz, kr]) => Math.hypot(w.x - kx, w.z - kz) < kr + 0.6) ? rOre : r;
      const nx = -gx / gl, nz = -gz / gl, yaw = Math.atan2(nx, nz) + (rr() - 0.5) * C.yawJ;
      const onRoute = Math.min(polyDist(ROUTE.vale, w.x, w.z), polyDist(ROUTE.ford, w.x, w.z), polyDist(ROUTE.ledge, w.x, w.z)) < 5;
      const wr = rr(), sx = w.ore ? 0.95 + wr * 0.2 : onRoute ? 1.12 + wr * 0.28 : C.w[0] + wr * (C.w[1] - C.w[0]), sy0 = (w.h + C.sink + (w.walk ? -0.25 : (LOOK186.on ? 0.3 : 0.5) + rr() * (LOOK186.on ? 0.45 : 0.6))) / 8, sz = 0.9 + rr() * 0.4;
      const lean = C.lean * (0.5 + rr());
      const vi = variantAt(w.x, w.z), [vHx, bH, bF, bD, fY] = VB[vi], sy = sy0 * bH / Math.max(1, bH - fY);
      e3.set(-lean, yaw, 0, 'YXZ'); q4.setFromEuler(e3);
      const fwd = w.x242 ? -X242.inset : lk191 ? -0.55 : onRoute ? -0.2 : 0.1;
      v3.set(w.x + nx * fwd, w.y - C.sink - fY * sy, w.z + nz * fwd); s3.set(sx, sy, sz);
      m4.compose(v3, q4, s3);
      const flip = rr() < 0.5;
      if (flip) m4.multiply(mir).premultiply(mir);
      if (![...m4.elements].every(Number.isFinite)) continue;
      placed.push({ x: w.x, z: w.z, y: w.y });
      if (w.x242) LOOK242.n.extra++;
      feet.push([w.x, w.z, nx, nz, vHx * sx, w.walk]);
      feet195.push([w.x, w.z, nx, nz, vHx * sx, w.walk]);
      {
        const cY = Math.cos(yaw), sY = Math.sin(yaw), cL = Math.cos(lean), sL = Math.sin(lean), zf = bF * sz, D = bD * sz, hx = vHx * sx, Hh = bH * sy;
        const fx = v3.x + zf * cL * sY, fz = v3.z + zf * cL * cY;
        const box = [v3.x, v3.y, v3.z, cY, sY, cL, sL, flip ? -sx : sx, sy, sz, fx - sY * D * 0.5, fz - cY * D * 0.5, Math.hypot(hx, D * 0.5) + Hh * sL, vi];
        if (box.every(Number.isFinite) && hx > 0 && Hh > 0 && D > 0) camBox.push(...box);
      }
      const ch = chunkAt(w.z);
      if (!byChunk.has(ch)) byChunk.set(ch, Array.from({ length: nV * 2 }, () => []));
      byChunk.get(ch)[vi * 2 + (flip ? 1 : 0)].push(m4.clone());
    }
    CAM174.box = new Float32Array(camBox); CAM174.n = camBox.length / CAM174.stride;
    const ims252 = [];
    cliffMeshes.forEach((cm, i) => wetBase(cm.material, bHx, VB[i][4], taps[i]));
    for (const [ch, lists] of byChunk) lists.forEach((list, kk) => {
      if (!list.length) return;
      const k = kk % 2, cm = cliffMeshes[kk >> 1];
      const im = new THREE.InstancedMesh(cm.geometry, cm.material, list.length);
      list.forEach((mm, i) => im.setMatrixAt(i, mm));
      im.name = 'Valley cliff' + (k ? ' (mirrored)' : ''); im.castShadow = false; im.receiveShadow = true;
      im.userData.variant = kk >> 1;
      if (k) im.scale.set(-1, 1, 1);
      im.computeBoundingSphere();
      ch.add(im); cliffN += list.length; ims252.push(im);
    });
    LOOK242.n.cliff = cliffN;
    if (LEDGE387.on) {
      try {
        const variants = cliffMeshes.map((cm, i) => {
          const p = cm.geometry.attributes.position, pos = new Float32Array(p.count * 3);
          for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j); pos[j * 3] = x; pos[j * 3 + 1] = y; pos[j * 3 + 2] = p.getZ(j) - cliffBend186(x, y, taps[i]); }
          return { pos, idx: cm.geometry.index ? cm.geometry.index.array : null };
        });
        const pieces = [], M7 = new THREE.Matrix4();
        for (const im of ims252) {
          im.updateWorldMatrix(true, false);
          for (let j = 0; j < im.count; j++) { im.getMatrixAt(j, m4); M7.multiplyMatrices(im.matrixWorld, m4); pieces.push({ v: im.userData.variant, e: M7.elements.slice() }); }
        }
        build387({ variants, pieces, ground: valleyHeight });
      } catch (e) { console.warn('[ledge387] the rocks\' tops are not ground: ' + (e && e.message)); }
    }
    if (src252) {
      try { lod252 = build252({ src: src252, root, meshes: cliffMeshes, ims: ims252, low }); }
      catch (e) { console.warn('[perf252] the wall pieces drawn as before: ' + (e && e.message)); for (const im of ims252) im.visible = true; }
    }
    if (GORGE251.on && GORGE251.glb) {
      try { dressValley251({ ground: valleyHeight, groupFor: chunkAt, low, detail: cliffMesh.material && cliffMesh.material.map }); }
      catch (e) { console.warn('[gorge251] the modules of the gorge not made: ' + (e && e.message)); }
    }
    if (LOOK242.on) {
      const K = LOOK242.keep, n0 = walls.length;
      for (let z = 110; z < 258; z += K.step) { const x0 = routeX(z); march(x0, z, -1, 0, 50); march(x0, z, 1, 0, 60); }
      for (let a = -Math.PI; a < Math.PI; a += K.step / 26) march(A[0], A[1], Math.sin(a), Math.cos(a), 44);
      const feet2 = walls.splice(n0);
      for (const w of feet2) {
        if (w.walk) continue;
        const e = 0.5, gx = H(w.mx + e, w.mz) - H(w.mx - e, w.mz), gz = H(w.mx, w.mz + e) - H(w.mx, w.mz - e), gl = Math.hypot(gx, gz);
        if (!(gl > 1e-3)) continue;
        const nx = -gx / gl, nz = -gz / gl;
        if (Math.min(polyDist(ROUTE.vale, w.x, w.z), polyDist(ROUTE.ford, w.x, w.z), polyDist(ROUTE.ledge, w.x, w.z)) < K.route) continue;
        if (keepOffP.some(([kx, kz, kr]) => Math.hypot(w.x - kx, w.z - kz) < kr + 1) || OUTCROPS.some((o) => Math.hypot(w.x - o.pos[0], w.z - o.pos[1]) < 3.5) || ARENA.entrances.some(([ex, ez]) => Math.hypot(w.x - ex, w.z - ez) < 4.5)) continue;
        if (valleyReachNear(w.x - nx * 1.8, w.z - nz * 1.8, 0.3) || valleyReachNear(w.x - nx * 2.6, w.z - nz * 2.6, 0.3)) continue;
        const cx = w.x - nx * K.inset, cz = w.z - nz * K.inset, half = K.step * 0.5 + 0.3;
        const ax = cx + nz * half, az = cz - nx * half, ex = -nz * half * 2, ez = nx * half * 2;
        if (!Number.isFinite(ax + az + ex + ez)) continue;
        world.colliders.push({ x: cx, z: cz, r: K.r, rock: true, wall242: true, line: { ax, az, ex, ez, il2: 1 / (ex * ex + ez * ez) } });
        world.colliders[world.colliders.length - 1].over387 = w.y + 3.2;
        LOOK242.n.keep++;
      }
    }
    const rk = rockSrc.length && (rockSrc[0][0].isMesh ? rockSrc[0][0] : rockSrc[0][0].getObjectByProperty('isMesh', true));
    if (rk) {
      const rs = rng(18201), lists = new Map(), tintS = new THREE.Color();
      const sg = new THREE.IcosahedronGeometry(0.5, 1), sp = sg.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), k = 0.78 + 0.4 * (0.5 + 0.5 * Math.sin(x * 9.1 + z * 7.3 + y * 5.7));
        sp.setXYZ(i, x * k, Math.max(y * k, -0.12), z * k);
      }
      sg.computeVertexNormals(); sg.computeBoundingBox();
      const kb = sg.boundingBox, kw = Math.max(kb.max.x - kb.min.x, kb.max.z - kb.min.z, 1e-3);
      const off = new THREE.Matrix4().makeTranslation(-(kb.min.x + kb.max.x) / 2, -kb.min.y, -(kb.min.z + kb.max.z) / 2);
      const routeD = (x, z) => Math.min(polyDist(ROUTE.vale, x, z), polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z));
      const rS = rng(18601);
      for (const [fx, fz, nx, nz, hw, walk] of feet) {
        const n0 = (low ? 3 : walk ? 4 : 7) + Math.floor(rs() * 3);
        const nE = LOOK186.on ? (low ? 2 : walk ? 2 : 4) : 0, ends = [];
        if (nE) for (const sg of [-1, 1]) { ends.push(sg); if (!walk) seams186.push([fx - nz * hw * 0.92 * sg, fz + nx * hw * 0.92 * sg, nx, nz]); }
        for (let i = 0; i < n0 + nE * ends.length; i++) {
          const seam = i >= n0, sg = seam ? ends[Math.floor((i - n0) / nE)] : 0;
          const a = seam ? sg * hw * (0.78 + rS() * 0.3) : (rs() * 2 - 1) * hw * 1.05, out = seam ? 0.05 + rS() * rS() * (walk ? 0.4 : 1.3) : 0.1 + rs() * rs() * (walk ? 0.6 : 1.6);
          const x = fx - nz * a + nx * out, z = fz + nx * a + nz * out;
          let size = seam ? (walk ? 0.18 + rS() * 0.25 : 0.4 + rS() * 0.7) : walk ? 0.16 + rs() * 0.3 : 0.25 + rs() * rs() * 1.0;
          if (routeD(x, z) < 1.3) size = Math.min(size, 0.32);
          if (keepOffP.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr) || OUTCROPS.some((o) => Math.hypot(x - o.pos[0], z - o.pos[1]) < 1.4)) continue;
          if (valleyDepth(x, z) > 0.25 || rockCols.some((c) => Math.hypot(c.x - x, c.z - z) < c.r)) continue;
          const k = size / kw, squash = 0.45 + rs() * 0.45;
          e3.set((rs() - 0.5) * 0.6, rs() * 6.283, (rs() - 0.5) * 0.6); q4.setFromEuler(e3);
          const rr = size * 0.45, h0 = valleyHeight(x, z), hs = [h0, valleyHeight(x + rr, z), valleyHeight(x - rr, z), valleyHeight(x, z + rr), valleyHeight(x, z - rr)];
          const hMin = Math.min(...hs), hMax = Math.max(...hs), sink0 = size * squash * (0.25 + 0.2 * rs());
          if (!Number.isFinite(hMin + hMax) || hMax - hMin > size * squash * 0.6) continue;
          v3.set(x, hMin - sink0, z); s3.set(k, k * squash, k * (0.7 + rs() * 0.5));
          m4.compose(v3, q4, s3).multiply(off);
          if (!m4.elements.every(Number.isFinite)) continue;
          const ch = chunkAt(z);
          if (!lists.has(ch)) lists.set(ch, []);
          lists.get(ch).push(m4.clone());
        }
      }
      for (const [ch, list] of lists) {
        const im = new THREE.InstancedMesh(sg, rk.material, list.length);
        list.forEach((mm, i) => { im.setMatrixAt(i, mm); const t = LOOK186.on ? 0.24 + 0.2 * rs() : 0.42 + 0.3 * rs(); im.setColorAt(i, tintS.setRGB(t * 0.95, t * 0.93, t * 0.9)); });
        im.name = 'Valley scree'; im.castShadow = false; im.receiveShadow = true;
        im.computeBoundingSphere();
        ch.add(im); screeN += list.length;
      }
    }
  }
  let rimN = 0, valeN = { trees: 0, plants: 0, near: 0 };
  const trunks209 = { list: [], hidden: 0, hides: 0 };
  const GHOST209 = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  const bands = [];
  {
    const all = [];
    for (const o of forestObjects) o.traverse((c) => { if (c.isInstancedMesh && !Array.isArray(c.material) && !c.userData.fold253) all.push(c); });
    const mName = (o) => o.material.name || '';
    const allS = [...all];
    scene.traverse((c) => { if (c.isInstancedMesh && !Array.isArray(c.material) && !/^Valley/.test(c.name) && !c.userData.fold253 && !allS.includes(c)) allS.push(c); });
    const m4 = new THREE.Matrix4(), e = m4.elements;
    const live = (o, i) => { o.getMatrixAt(i, m4); return e[0] * e[0] + e[1] * e[1] + e[2] * e[2] > 1e-6; };
    const colAt = (o, i) => (o.instanceColor ? (() => { const c = new THREE.Color(); o.getColorAt(i, c); return c; })() : null);
    const leafAt = new Map();
    for (const o of all) {
      if (!/Needles|Birch Leaves|Broad Leaves|Beech Leaves|Sapling Leaves/.test(mName(o))) continue;
      for (let i = 0; i < o.count; i++) if (live(o, i)) { const k = Math.round(e[12] * 50) + ',' + Math.round(e[14] * 50); if (!leafAt.has(k)) leafAt.set(k, []); leafAt.get(k).push([o, i]); }
    }
    const trees = [], srcSet = new Set();
    for (const o of all) {
      if (!(LOOK186.on ? /^Bark (Pine|Broadleaf)$/ : /^Bark (Pine|Broadleaf|Beech|Birch)$/).test(mName(o))) continue;
      for (let i = 0; i < o.count && trees.length < 16; i++) {
        if (!live(o, i) || !(e[14] > (LOOK186.on ? -60 : 40) && e[14] < (LOOK186.on ? 100 : 106) && Math.abs(e[12]) < (LOOK186.on ? 80 : 40))) continue;
        const leaves = leafAt.get(Math.round(e[12] * 50) + ',' + Math.round(e[14] * 50));
        if (!leaves) continue;
        const parts = [[o, m4.clone(), colAt(o, i)], ...leaves.map(([lo, li]) => { const mm = new THREE.Matrix4(); lo.getMatrixAt(li, mm); return [lo, mm, colAt(lo, li)]; })];
        const srcs = parts.map((p) => p[0]), add = srcs.filter((s) => !srcSet.has(s)).length;
        if (srcSet.size + add > 8) continue;
        srcs.forEach((s) => srcSet.add(s));
        trees.push({ parts, x: e[12], z: e[14], y0: heightAt(e[12], e[14]) });
        if (trees.filter((t) => t.parts[0][0] === o).length >= 3) break;
      }
    }
    const nearT = [];
    if (LOOK186.on) {
      const want = new Map(LOOK186.kinds), seen = new Set(), mInv = new THREE.Matrix4();
      for (const o of forestObjects) o.traverse((c) => {
        if (!c.isLOD || !c.levels.length) return;
        const L0 = c.levels[0].object, nm = (L0 && L0.name) || '';
        if (!want.has(nm) || seen.has(nm)) return;
        c.updateWorldMatrix(true, true);
        mInv.copy(c.matrixWorld).invert();
        const parts = [];
        L0.traverse((p) => { if (p.isMesh && !p.isInstancedMesh && !Array.isArray(p.material)) parts.push([p, new THREE.Matrix4().multiplyMatrices(mInv, p.matrixWorld), null]); });
        if (!parts.length || !parts.every((p) => p[1].elements.every(Number.isFinite))) return;
        seen.add(nm);
        nearT.push({ parts, x: 0, y0: 0, z: 0, near: true, kind: nm, w: want.get(nm) });
      });
    }
    const wSum = nearT.reduce((s, t) => s + t.w, 0);
    const pickNear = (u) => { let a = u * wSum; for (const t of nearT) { a -= t.w; if (a <= 0) return t; } return nearT[nearT.length - 1]; };
    valeN.near = nearT.map((t) => t.kind).join(',');
    const plantKind = (re, z0) => {
      let best = null, bn = 0;
      const zIn = (z) => z > z0 && (!LOOK186.on || z < 106);
      const faces = (o) => (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
      const score = (o, n) => (LOOK186.on ? Math.min(n, 20) * 1e6 - faces(o) : n);
      let bs = -Infinity;
      for (const o of LOOK186.on ? allS : all) { if (!re.test(mName(o))) continue; let n = 0; for (let i = 0; i < o.count; i++) if (live(o, i) && zIn(e[14])) n++; if (n > 0 && score(o, n) > bs) { bs = score(o, n); bn = n; best = o; } }
      if (!best) return [];
      const out = [];
      for (let i = 0; i < best.count && out.length < 40; i++) if (live(best, i) && zIn(e[14])) out.push({ parts: [[best, m4.clone(), colAt(best, i)]], x: e[12], z: e[14], y0: heightAt(e[12], e[14]) });
      return out;
    };
    const ferns = plantKind(/^Fern Fronds$/, 80), bushes = plantKind(/^Undergrowth Leaves$/, 60), wood = plantKind(/^Deadfall Wood$/, 60);
    const mushB = LOOK186.on ? plantKind(/^Mushroom Branch$/, -60) : [];
    const bushNear = [];
    if (SHELF209.on && bushes.length) {
      const far = bushes[0].parts[0][0], fc = (o) => (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
      let nb = null;
      for (const o of allS) if (o !== far && o.material === far.material && o.geometry.attributes.aLeafEdge && (!nb || fc(o) > fc(nb))) nb = o;
      if (nb) for (let i = 0; i < nb.count && bushNear.length < 12; i++) if (live(nb, i)) bushNear.push({ parts: [[nb, m4.clone(), colAt(nb, i)]], x: e[12], z: e[14], y0: heightAt(e[12], e[14]) });
    }
    const bushSet = new Set(bushes);
    valeN.bushNear = 0;
    valeN.faces = [ferns, bushes, wood, mushB].map((k) => { const gg = k[0]?.parts[0][0].geometry; return gg ? (gg.index ? gg.index.count : gg.attributes.position.count) / 3 : 0; });
    const bandOf = (z0, z1) => { let b = bands.find((x) => x.userData.z0 === z0); if (!b) { b = new THREE.Group(); b.name = 'Valley171 band'; b.userData = { z0, z1, lists: new Map() }; b.visible = false; root.add(b); bands.push(b); } return b; };
    const tmpM = new THREE.Matrix4(), rotM = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const eT = new THREE.Euler();
    const put = (band, tpl, x, y, z, yaw, sc, tilt = 0, into = null, leaf = null) => {
      if (bushNear.length && bushSet.has(tpl) && Math.min(polyDist(ROUTE.vale, x, z), polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z)) < SHELF209.bushNear) {
        const hs = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
        tpl = bushNear[Math.min(bushNear.length - 1, Math.floor(hs * bushNear.length))];
        valeN.bushNear++;
      }
      if (tilt) q4.setFromEuler(eT.set(tilt, yaw, 0, 'YXZ')); else q4.setFromAxisAngle(up, yaw);
      rotM.compose(v3.set(x, y, z), q4, s3.set(sc, sc, sc));
      if (tpl.near) {
        for (const [src, mm] of tpl.parts) {
          const ms = new THREE.Mesh(src.geometry, src.material);
          ms.matrixAutoUpdate = false; ms.matrix.copy(mm).premultiply(rotM);
          if (!ms.matrix.elements.every(Number.isFinite)) continue;
          ms.name = 'Valley186 ' + mName(src); ms.castShadow = src.castShadow; ms.receiveShadow = src.receiveShadow; ms.renderOrder = src.renderOrder;
          ms.customDepthMaterial = src.customDepthMaterial; ms.customDistanceMaterial = src.customDistanceMaterial;
          ms.onBeforeRender = src.onBeforeRender; ms.userData = { ...src.userData };
          band.add(ms);
          if (PHONE362.on && LOAD381.vale) still253([ms]);
          if (into && !/Needles|Leaves/.test(mName(src))) into.push(ms); else if (leaf) leaf.push(ms);
        }
        return;
      }
      for (const [src, mm, col] of tpl.parts) {
        tmpM.makeTranslation(-tpl.x, -tpl.y0, -tpl.z).premultiply(rotM);
        const out = mm.clone().premultiply(tmpM);
        if (!out.elements.every(Number.isFinite)) continue;
        if (!band.userData.lists.has(src)) band.userData.lists.set(src, []);
        band.userData.lists.get(src).push([out, col]);
      }
    };
    const smp = (arr, x, z) => arr[Math.round((z - g.z0) / g.step) * g.nx + Math.round((x - g.x0) / g.step)];
    const relief = (x, z, d) => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 8; a++) { const hh = valleyHeight(x + Math.cos(a * 0.785) * d, z + Math.sin(a * 0.785) * d); lo = Math.min(lo, hh); hi = Math.max(hi, hh); } return hi - lo; };
    const wolf = SPAWN_ZONES.find((s) => s.kind === 'wolf');
    const V = V164.vale, r = rng(V.seed), k = low ? 0.45 : 1;
    if (trees.length || nearT.length) {
      const band = bandOf(V.z[0], V.z[1]), placedT = [];
      const nT = nearT.length ? LOOK186.trees : 42;
      for (let t = 0; t < V.tries && placedT.length < nT * (LOOK242.on ? 1 : k); t++) {
        const x = -16 + r() * 40, z = V.z[0] + 2 + r() * 36, u = r(), tpl = nearT.length ? pickNear(u) : trees[Math.floor(u * trees.length)], yaw = r() * 6.283, sc = nearT.length ? LOOK186.sc[0] + r() * (LOOK186.sc[1] - LOOK186.sc[0]) : 0.8 + r() * 0.35;
        const nearWall = relief(x, z, 5) > 4;
        if (r() > Math.pow(1 - sstep(108, 142, z), 1.2) + (nearWall ? 0.35 : 0)) continue;
        if (valleyGrassK(x, z) < 0.6 || relief(x, z, 1.5) > 1.2 || polyDist(ROUTE.vale, x, z) < (nearT.length ? 4.5 : 3.2)) continue;
        if (wolf && Math.hypot(x - wolf.centre[0], z - wolf.centre[1]) < wolf.radius - 1) continue;
        if (keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 1.5) || placedT.some(([px, pz]) => Math.hypot(px - x, pz - z) < 3.2)) continue;
        const yF = tpl.near ? Math.min(valleyHeight(x, z), valleyHeight(x + 0.5, z), valleyHeight(x - 0.5, z), valleyHeight(x, z + 0.5), valleyHeight(x, z - 0.5)) - 0.08 : valleyHeight(x, z) - 0.05;
        const bark209 = tpl.near ? [] : null, leaf327 = [];
        put(band, tpl, x, yF, z, yaw, sc, 0, bark209, leaf327);
        placedT.push([x, z, sc, tpl.near ? tpl.kind : '']);
        const colT = { x, z, r: (tpl.near ? 0.4 : 0.32) * sc };
        if (LOOK242.on) colT.m240 = 1;
        world.colliders.push(colT);
        if (bark209 && bark209.length) {
          const t209 = { x, z, r: 0.4 * sc, m: bark209, hid: false };
          trunks209.list.push(t209);
          const rec = world.lensTrees ? treeRec327(tpl.kind, x, yF, z, yaw, sc, 1, colT.r, bark209, leaf327) : null;
          if (rec) { colT.tree295 = rec; rec.col = colT; rec.t209 = t209; for (const m of bark209) m.userData.mat209 = m.material; world.lensTrees.push(rec); }
        }
      }
      valeN.trees = placedT.length;
      if (wood.length && nearT.length) {
        const rR = rng(V.seed + 186);
        let nR = 0;
        for (const [px, pz, psc, kind] of placedT) {
          if (!kind) continue;
          const n = 1 + Math.floor(rR() * 1.8), a0 = rR() * 6.283;
          for (let i = 0; i < n; i++) {
            const a = a0 + (i + rR() * 0.6) * 6.283 / n, d = (0.35 + rR() * 0.3) * psc;
            const x = px + Math.sin(a) * d, z = pz + Math.cos(a) * d;
            if (polyDist(ROUTE.vale, x, z) < 1.6) continue;
            put(band, wood[Math.floor(rR() * wood.length)], x, valleyHeight(x, z) - 0.14, z, a + (rR() - 0.5) * 0.5, (0.35 + rR() * 0.2) * psc, 0.05 + rR() * 0.1);
            nR++;
          }
        }
        valeN.roots = nR;
      }
      const P9 = LOOK189.plants;
      const plants = LOOK186.on ? [[ferns, LOOK189.on ? P9[0] : 300, 0.95, 1.4], [bushes, LOOK189.on ? P9[1] : 210, 0.85, 1.3], [wood, LOOK189.on ? P9[2] : 20, 0.8, 1.2], [mushB, LOOK189.on ? P9[3] : 10, 0.9, 1.2]] : [[ferns, 420, 1.0, 1.3], [bushes, 170, 0.9, 1.25], [wood, 16, 0.9, 1.1]];
      for (const [kind, n, s0, s1] of plants) {
        if (!kind.length) continue;
        let c = 0;
        for (let t = 0; t < n * 6 && c < n * k; t++) {
          const x = -17 + r() * 42, z = V.z[0] + r() * (V.z[1] - V.z[0] - 2), tpl = kind[Math.floor(r() * kind.length)];
          const nearTr = placedT.some(([px, pz]) => Math.hypot(px - x, pz - z) < 3.5), nearWall = relief(x, z, 3) > 3;
          const p = (LOOK189.on ? 0.5 * Math.pow(1 - sstep(112, 152, z), 0.8) : 0.35 * Math.pow(1 - sstep(108, 150, z), 1.1)) + (nearTr || nearWall ? 0.45 : 0) + (z < 114 ? 0.7 : 0);
          if (r() > p || valleyGrassK(x, z) < 0.7 || relief(x, z, 1) > 1.4) continue;
          if (polyDist(ROUTE.vale, x, z) < 2) continue;
          put(band, tpl, x, valleyHeight(x, z) - 0.03, z, r() * 6.283, s0 + r() * (s1 - s0));
          c++;
        }
        valeN.plants += c;
      }
    }
    if (trees.length) {
      const R = V164.rimNear, rr = rng(R.seed);
      for (let t = 0; t < R.n * 14 && rimN < R.n * (low ? 0.5 : 1); t++) {
        const x = -40 + rr() * 90, z = 112 + rr() * 186, tpl = trees[Math.floor(rr() * trees.length)], yaw = rr() * 6.283, sc = 0.9 + rr() * 0.45;
        if (x < G.x0 + 2 || x > G.x1 - 2 || z > G.z1 - 2) continue;
        const hh = valleyHeight(x, z), top = hh - (valleyWaterLevel(z) + VALLEY.water.bank);
        if (top < VALLEY.wallH - 2.5 || relief(x, z, 1.5) > 0.45 || relief(x, z, 2.6) > 0.9) continue;
        let edge = false;
        for (let a = 0; a < 8 && !edge; a++) { const d = 3 + (a % 2) * 4, xx = x + Math.cos(a * 0.785) * d, zz = z + Math.sin(a * 0.785) * d; if (xx > G.x0 + 1 && xx < G.x1 - 1 && zz > G.z0 + 1 && zz < G.z1 - 1 && smp(g.h, xx, zz) < hh - 4) edge = true; }
        if (!edge) continue;
        if (HEAD348.on) { HEAD348.rimTrees.push({ kind: /Pine/.test(mName(tpl.parts[0][0])) ? 'Pine' : 'Broadleaf', x, z, yaw, scale: sc * 0.85 }); rimN++; continue; }
        const z0 = z < 180 ? 108 : z < 240 ? 180 : 240;
        put(bandOf(z0, z0 === 240 ? 302 : z0 + (z0 === 108 ? 72 : 60)), tpl, x, hh - 0.3 - relief(x, z, 1.5), z, yaw, sc);
        rimN++;
      }
    }
    {
      const rs = rng(18221);
      let nS = 0;
      for (let t = 0; t < 1400 && nS < (low ? 40 : 90); t++) {
        const z = 158 + rs() * 108, x = valleyLedgeX(z) + (rs() - 0.5) * 9, d = polyDist(ROUTE.ledge, x, z);
        const kind = rs() < 0.72 ? ferns : bushes;
        if (!kind.length || d < 1.1 || d > 5 || !valleyReachNear(x, z, 0.5) || relief(x, z, 0.8) > 0.7) continue;
        if (valleyHeight(x, z) - valleyWaterLevel(z) < 3 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
        const z0 = z < 180 ? 108 : z < 240 ? 180 : 240;
        put(bandOf(z0, z0 === 240 ? 302 : z0 + (z0 === 108 ? 72 : 60)), kind[Math.floor(rs() * kind.length)], x, valleyHeight(x, z) - 0.03, z, rs() * 6.283, 0.5 + rs() * 0.4);
        nS++;
      }
      valeN.shelf = nS;
    }
    if (LOOK186.on && (ferns.length || bushes.length)) {
      const rq = rng(18611);
      let nQ = 0;
      for (const [sx, sz, nx, nz] of seams186) {
        const u = rq(), o = 0.3 + rq() * 0.5, kq = rq(), yq = rq(), sq = rq();
        if (u > (low ? 0.35 : 0.7)) continue;
        const x = sx + nx * o, z = sz + nz * o, kind = kq < 0.55 && bushes.length ? bushes : ferns.length ? ferns : bushes;
        if (!Number.isFinite(x + z) || valleyDepth(x, z) > 0 || Math.min(polyDist(ROUTE.vale, x, z), polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z)) < 1.8) continue;
        if (keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
        const z0 = z < 180 ? 108 : z < 240 ? 180 : 240;
        put(bandOf(z0, z0 === 240 ? 302 : z0 + (z0 === 108 ? 72 : 60)), kind[Math.floor(kq * 997) % kind.length], x, valleyHeight(x, z) - 0.05, z, yq * 6.283, 0.8 + sq * 0.5);
        nQ++;
      }
      valeN.seams = nQ;
    }
    if (LOOK189.on && (ferns.length || bushes.length)) {
      const rl2 = rng(18931);
      let n2 = 0;
      for (let t = 0; t < 2600 && n2 < (low ? 45 : 120); t++) {
        const z = 158 + rl2() * 108, x = valleyLedgeX(z) - 3 + rl2() * 26, kq2 = rl2(), yq = rl2(), sq = rl2(), u = rl2();
        if (!(x > G.x0 + 2 && x < G.x1 - 2)) continue;
        const hgt = valleyHeight(x, z) - valleyWaterLevel(z);
        if (hgt < 2.5 || hgt > 9.5 || !valleyReachNear(x, z, 0.3)) continue;
        const h0 = valleyHeight(x, z);
        let lo = 1e9, hi = -1e9;
        for (let a = 0; a < 8; a++) { const hh = valleyHeight(x + Math.cos(a * 0.785) * 1.3, z + Math.sin(a * 0.785) * 1.3); lo = Math.min(lo, hh); hi = Math.max(hi, hh); }
        const lip = h0 - lo > 0.5, foot = hi - h0 > 0.8;
        if (u > (lip ? 0.85 : foot ? 0.6 : 0.06)) continue;
        if (polyDist(ROUTE.ledge, x, z) < 1.3 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.3) || relief(x, z, 0.6) > 0.9) continue;
        const kind = kq2 < 0.5 && bushes.length ? bushes : ferns.length ? ferns : bushes;
        const z0 = z < 180 ? 108 : z < 240 ? 180 : 240;
        put(bandOf(z0, z0 === 240 ? 302 : z0 + (z0 === 108 ? 72 : 60)), kind[Math.floor(kq2 * 997) % kind.length], x, valleyHeight(x, z) - 0.05, z, yq * 6.283, 0.5 + sq * 0.55);
        n2++;
      }
      valeN.lip = n2;
    }
    const band195 = (z) => { const z0 = z < 180 ? 108 : z < 240 ? 180 : 240; return bandOf(z0, z0 === 240 ? 302 : z0 + (z0 === 108 ? 72 : 60)); };
    const routeD5 = (x, z) => Math.min(polyDist(ROUTE.vale, x, z), polyDist(ROUTE.ford, x, z), polyDist(ROUTE.ledge, x, z));
    if (GROUND195.on) {
      const TR = GROUND195.terrace, L5 = GROUND195.lair, k5 = low ? 0.5 : 1;
      const inLair = (x, z, pad) => Math.hypot(x - L5[0], z - L5[1]) < L5[2] + pad;
      const rt = rng(TR.seed);
      const terr = [[ferns, TR.ferns, 0.6, 1.15, 0.6], [bushes, TR.bushes, 0.55, 1.0, 1.0], [wood, TR.wood, 0.7, 1.1, 2.2]];
      valeN.terrace = 0;
      for (const [kind, n, s0, s1, pad] of terr) {
        if (!kind.length) continue;
        let c = 0;
        for (let t = 0; t < n * 8 && c < n * k5; t++) {
          const z = 196 + rt() * 26, x = valleyLedgeX(z) + 1 + rt() * 21, u = rt(), ki = rt(), yaw = rt() * 6.283, sc = rt(), tl = rt();
          const tk = valleyTerraceK(x, z);
          const drift = 0.5 + 0.5 * Math.sin(x * 0.43 + Math.sin(z * 0.37) * 1.9) * Math.sin(z * 0.31 + Math.sin(x * 0.29) * 1.6);
          if (!(tk > 0.2) || u > (0.25 + 0.75 * drift) * tk) continue;
          const low5 = kind === ferns && inLair(x, z, pad);
          if ((inLair(x, z, pad) && !(low5 && tl < 0.4)) || routeD5(x, z) < 1.8 || relief(x, z, 0.8) > 0.6 || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.4)) continue;
          if (SPAWN_ZONES.some((s) => s.kind === 'serow' && Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius + 0.5)) continue;
          put(band195(z), kind[Math.floor(ki * kind.length) % kind.length], x, valleyHeight(x, z) - (kind === wood ? 0.1 : 0.03), z, yaw, low5 ? 0.3 + sc * 0.14 : s0 + sc * (s1 - s0), kind === wood ? 0.03 + tl * 0.08 : 0);
          c++;
        }
        valeN.terrace += c;
      }
      const rd5 = rng(GROUND195.debris.seed);
      let nD = 0;
      if (wood.length) for (let t = 0; t < GROUND195.debris.tries && nD < GROUND195.debris.max * k5; t++) {
        const x = -24 + rd5() * 50, z = 156 + rd5() * 108, u = rd5(), ki = rd5(), yaw = rd5() * 6.283, sc = rd5(), tl = rd5();
        if (!(x > G.x0 + 2 && x < G.x1 - 2)) continue;
        const sh = valleyShore(x, z);
        if (!(sh > 1.2) || valleyDepth(x, z) > 0 || smp(g.gravel, x, z) < 150 || smp(g.rock, x, z) > 60) continue;
        const flood = sh > 1.4 && sh < 4, wallN = relief(x, z, 3) > 3;
        if (u > (flood ? 0.5 : 0.12) + (wallN ? 0.45 : 0)) continue;
        if (routeD5(x, z) < 1.7 || Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius - 2 || relief(x, z, 0.8) > 0.5) continue;
        if (keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.3) || rockCols.some((cc) => Math.hypot(cc.x - x, cc.z - z) < cc.r + 0.3)) continue;
        const k9 = Math.floor((z - g.z0) / g.step) * g.nx + Math.floor((x - g.x0) / g.step), fx = g.flow[k9 * 2], fz = g.flow[k9 * 2 + 1];
        const yw = flood && !wallN && Number.isFinite(fx + fz) ? Math.atan2(fx, fz) + (yaw - 3.14) * 0.25 : yaw;
        put(band195(z), wood[Math.floor(ki * wood.length) % wood.length], x, valleyHeight(x, z) - 0.09, z, yw, 0.45 + sc * 0.55, 0.02 + tl * 0.06);
        nD++;
      }
      valeN.debris = nD;
      const rf5 = rng(GROUND195.debris.seed + 7);
      let nF = 0;
      for (const [fx, fz, nx, nz, hw, walk] of feet195) {
        const u = rf5(), a = (rf5() * 2 - 1) * hw * 0.8, o = 0.25 + rf5() * 0.6, kq = rf5(), yq = rf5(), sq = rf5();
        if (walk || u > GROUND195.footPlants * (low ? 0.5 : 1)) continue;
        const x = fx - nz * a + nx * o, z = fz + nx * a + nz * o;
        if (!Number.isFinite(x + z) || z < 150 || valleyDepth(x, z) > 0 || valleyHeight(x, z) - valleyWaterLevel(z) > 2.6 || routeD5(x, z) < 1.8) continue;
        if (keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr) || Math.hypot(x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius - 4) continue;
        const kind = kq < 0.5 && bushes.length ? bushes : ferns.length ? ferns : bushes;
        if (!kind.length) continue;
        put(band195(z), kind[Math.floor(kq * 997) % kind.length], x, valleyHeight(x, z) - 0.05, z, yq * 6.283, 0.55 + sq * 0.45);
        nF++;
      }
      valeN.foot = nF;
      if (GROUND200.on) {
        const T2 = GROUND200.terrace, rT = rng(T2.seed), rLe = rng(GROUND200.lee.seed);
        const nearTerr = (x, z) => valleyTerraceK(x, z) > 0.05 || [0, 1, 2, 3, 4, 5, 6, 7].some((a) => valleyTerraceK(x + Math.cos(a * 0.785) * 2.4, z + Math.sin(a * 0.785) * 2.4) > 0.2);
        const ring = [[ferns, T2.ferns, 0.55, 1.2], [bushes, T2.bushes, 0.5, 1.05], [wood, T2.wood, 0.75, 1.25]];
        valeN.ring200 = 0;
        for (const [kind, n, s0, s1] of ring) {
          if (!kind.length) continue;
          let c = 0;
          for (let t = 0; t < n * 14 && c < n * k5; t++) {
            const z = 193 + rT() * 32, x = valleyLedgeX(z) - 1 + rT() * 25, u = rT(), ki = rT(), yaw = rT() * 6.283, sc = rT(), tl = rT();
            if (!(x > G.x0 + 2 && x < G.x1 - 2) || inLair(x, z, T2.pad) || !nearTerr(x, z)) continue;
            const drift = 0.5 + 0.5 * Math.sin(x * 0.53 + Math.sin(z * 0.41) * 1.7) * Math.sin(z * 0.37 + Math.sin(x * 0.23) * 1.9);
            if (!(u < 0.3 + 0.7 * drift)) continue;
            const hgt = valleyHeight(x, z) - valleyWaterLevel(z);
            if (hgt < 2.5 || routeD5(x, z) < (kind === wood ? 2.2 : 1.6) || relief(x, z, 0.8) > (kind === wood ? 0.5 : 1.5) || keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 0.4)) continue;
            if (SPAWN_ZONES.some((s) => s.kind === 'serow' && Math.hypot(x - s.centre[0], z - s.centre[1]) < s.radius + 0.5)) continue;
            if (rockCols.some((cc) => Math.hypot(cc.x - x, cc.z - z) < cc.r + 0.15)) continue;
            put(band195(z), kind[Math.floor(ki * kind.length) % kind.length], x, valleyHeight(x, z) - (kind === wood ? 0.1 : 0.04), z, yaw, s0 + sc * (s1 - s0), kind === wood ? 0.03 + tl * 0.08 : 0);
            c++;
          }
          valeN.ring200 += c;
        }
        let nL = 0;
        if (ferns.length) for (let t = 0; t < T2.lairFern * 10 && nL < T2.lairFern * k5; t++) {
          const a = rT() * 6.283, d = 3.5 + rT() * (L5[2] - 3.5), ki = rT(), yaw = rT() * 6.283, sc = rT(), u = rT();
          const x = L5[0] + Math.cos(a) * d, z = L5[1] + Math.sin(a) * d;
          const drift = 0.5 + 0.5 * Math.sin(x * 0.61 + z * 0.17) * Math.sin(z * 0.47 - x * 0.13 + 1.1);
          if (!(u < drift) || !(valleyTerraceK(x, z) > 0.2) || routeD5(x, z) < 1.8 || relief(x, z, 0.8) > 0.6) continue;
          put(band195(z), ferns[Math.floor(ki * ferns.length) % ferns.length], x, valleyHeight(x, z) - 0.04, z, yaw, 0.3 + sc * 0.16);
          nL++;
        }
        valeN.lairFern200 = nL;
        let nLe = 0;
        for (const [bx, bz, bR, lx, lz, bs] of lee200) {
          const m = 1 + Math.floor(rLe() * (bs > 1.6 ? 2.6 : 1.8));
          for (let i = 0; i < m; i++) {
            const sp = (rLe() - 0.5) * 1.7, d = bR + 0.15 + rLe() * 0.7, kq = rLe(), yq = rLe(), sq = rLe();
            const ca = Math.cos(sp), sa = Math.sin(sp), dx = lx * ca - lz * sa, dz = lx * sa + lz * ca;
            const x = bx + dx * d, z = bz + dz * d;
            if (!Number.isFinite(x + z) || valleyDepth(x, z) > 0 || routeD5(x, z) < 1.7 || relief(x, z, 0.6) > 0.8) continue;
            if (keepOff.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
            const kind = kq < 0.55 && bushes.length ? bushes : ferns.length ? ferns : bushes;
            if (!kind.length) continue;
            put(band195(z), kind[Math.floor(kq * 997) % kind.length], x, valleyHeight(x, z) - 0.05, z, yq * 6.283, (kind === bushes ? 0.5 : 0.55) + sq * 0.45 * Math.min(1.3, bs / 1.6));
            nLe++;
          }
        }
        valeN.lee200 = nLe;
      }
    }
    const look5 = GROUND195.on ? NPCS.find((n) => n.id === 'lookout') : null;
    const leafy5 = new Set([...ferns, ...bushes, ...bushNear].map((t) => t.parts[0][0]));
    const tintV = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);
    for (const b of bands) {
      for (const [src, list0] of b.userData.lists) {
        const list = look5 && leafy5.has(src) ? list0.filter(([mm]) => !(Math.hypot(mm.elements[12] - look5.pos[0], mm.elements[14] - look5.pos[1]) < GROUND195.lookout)) : list0;
        if (!list.length) continue;
        const im = new THREE.InstancedMesh(src.geometry, src.material, list.length);
        const dk = /^Bark/.test(mName(src)) ? 0.6 : /Leaves|Needles/.test(mName(src)) ? 0.78 : 1;
        const tint = !!src.instanceColor || (!low && dk < 1 && !LOOK186.on);
        list.forEach(([mm, col], i) => { im.setMatrixAt(i, mm); if (tint) im.setColorAt(i, tintV.copy(col || WHITE).multiplyScalar(dk)); });
        im.name = 'Valley171 ' + mName(src); im.castShadow = src.castShadow; im.receiveShadow = src.receiveShadow; im.renderOrder = src.renderOrder;
        im.customDepthMaterial = src.customDepthMaterial; im.customDistanceMaterial = src.customDistanceMaterial;
        im.userData = { ...src.userData };
        im.computeBoundingSphere();
        b.add(im);
        {
          const nm = mName(src), kind = /Fern/.test(nm) ? 'fern' : /Undergrowth|Bush/.test(nm) ? 'under' : /Deadfall|Log|Snag|Wood/.test(nm) ? 'wood' : '';
          cull253(im, { far: kind ? PERF253.CULL.far[kind] : 0, cast: im.castShadow, kind: kind || 'valley171' });
        }
      }
      b.userData.lists = null;
    }
  }
  {
    const T = assets.trees, names = ['PineFar', 'BroadleafFar', 'BeechFar', 'BirchFar'].filter((n) => T && T.getObjectByName(n));
    if (names.length && rimN === 0 && !low) {
      const r = rng(V164.rim.seed);
      const smp = (arr, x, z) => arr[Math.round((z - g.z0) / g.step) * g.nx + Math.round((x - g.x0) / g.step)];
      for (let t = 0; t < 900 && rimN < V164.rim.n; t++) {
        const x = -34 + r() * 78, z = 124 + r() * 174, name = names[Math.floor(r() * names.length)], yaw = r() * 6.283, sc = 0.85 + r() * 0.5;
        const top = valleyHeight(x, z) - (valleyWaterLevel(z) + VALLEY.water.bank);
        if (top < VALLEY.wallH - 2.2) continue;
        let edge = false;
        for (const [ox, oz] of [[5, 0], [-5, 0], [0, 5], [0, -5], [3.5, 3.5], [-3.5, 3.5], [3.5, -3.5], [-3.5, -3.5]]) {
          const xx = x + ox, zz = z + oz;
          if (xx < G.x0 + 1 || xx > G.x1 - 1 || zz < G.z0 + 1 || zz > G.z1 - 1) continue;
          if (smp(g.h, xx, zz) < valleyHeight(x, z) - 4) { edge = true; break; }
        }
        if (!edge) continue;
        if (HEAD348.on) { HEAD348.rimTrees.push({ kind: name.slice(0, -3), x, z, yaw, scale: sc }); rimN++; continue; }
        const src = T.getObjectByName(name), c = src.clone(true);
        c.position.set(x, valleyHeight(x, z) - 0.3, z); c.rotation.set(0, yaw, 0); c.scale.setScalar(sc); c.visible = true;
        c.traverse((o) => { o.visible = true; if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        chunkAt(z).add(c); rimN++;
      }
    }
  }
  const sign = (() => {
    const S = SIGNPOST, grp = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a4632, roughness: 0.9 }); wood.name = 'Sign Wood Post';
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.9, 0.13), wood); post.position.y = 0.9; post.rotation.y = 0.2;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
    const c2 = cv.getContext('2d');
    c2.fillStyle = '#6b5238'; c2.fillRect(0, 0, 512, 192);
    for (let i = 0; i < 90; i++) { c2.fillStyle = `rgba(${30 + (i * 37) % 40}, ${22 + (i * 17) % 25}, 12, ${0.08 + (i % 5) * 0.03})`; c2.fillRect(0, (i * 53) % 192, 512, 1 + (i % 3)); }
    c2.fillStyle = '#1c130b'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
    c2.font = '600 86px "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "MS PMincho", serif'; c2.fillText(S.title, 256, 78);
    c2.font = '500 34px "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "MS PMincho", serif'; c2.fillText(S.text, 256, 156);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }); face.name = 'Sign Wood Board';
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.4, 0.05), [wood, wood, wood, wood, face, wood]);
    board.position.set(0, 1.5, 0.08);
    for (const m of [post, board]) { m.castShadow = true; m.receiveShadow = true; grp.add(m); }
    grp.position.set(S.pos[0], valleyOrForestY(S.pos[0], S.pos[1]), S.pos[1]);
    grp.rotation.y = Math.atan2(S.face[0] - S.pos[0], S.face[1] - S.pos[1]);
    forestSide.add(grp);
    world.colliders.push({ x: S.pos[0], z: S.pos[1], r: 0.2 });
    return grp;
  })();
  function valleyOrForestY(x, z) { return z > VALLEY.z0 ? valleyHeight(x, z) : heightAt(x, z); }
  if (rockSrc.length) {
    const [cx, cz] = CAIRN.pos, base = valleyHeight(cx, cz);
    let y = base - 0.05;
    [0.62, 0.46, 0.33, 0.2].forEach((s, i) => {
      const m = fitted(rockSrc[0][0], s);
      m.scale.y = 0.6; m.position.set(cx + (i % 2 ? 0.03 : -0.02), y, cz + (i % 2 ? -0.02 : 0.03)); m.rotation.y = i * 1.3;
      chunkAt(cz).add(m); y += (m.userData.h || s * 0.6) * 0.6 * 0.82;
    });
    world.colliders.push({ x: cx, z: cz, r: 0.4, low: true });
  }
  const lookout9 = NPCS.find((n) => n.id === 'lookout');
  if (LOOK189.on && lookout9 && rockSrc.length) {
    const [lx, lz] = lookout9.pos, h0 = valleyHeight(lx, lz);
    let best = -1e9, ax = 1, az = 0;
    for (let a = 0; a < 16; a++) { const c = Math.cos(a * 0.3927), s = Math.sin(a * 0.3927), rise = valleyHeight(lx + c * 3, lz + s * 3) - h0; if (rise > best) { best = rise; ax = c; az = s; } }
    if (best > 1.5) {
      const src = rockSrc[rockSrc.length - 1][0], rb = rng(18941);
      let bm9 = null;
      for (const [side, d, size] of [[-1.6, 2.1, 2.3], [1.9, 2.3, 1.9]]) {
        const x = lx + ax * d - az * side, z = lz + az * d + ax * side;
        const m = fitted(src, size);
        const y = Math.min(valleyHeight(x, z), h0) - (m.userData.h || size) * 0.25;
        if (!Number.isFinite(x + y + z)) continue;
        m.position.set(x, y, z); m.rotation.set((rb() - 0.5) * 0.2, rb() * 6.283, (rb() - 0.5) * 0.2); m.scale.y = 1.1;
        m.traverse((o) => {
          if (!o.isMesh || Array.isArray(o.material)) return;
          if (!bm9) { bm9 = o.material.clone(); bm9.name = (o.material.name || 'Rock') + ' (lookout189)'; bm9.color.multiply(new THREE.Color(0.46, 0.43, 0.39)); if (!bm9.userData.v171wet) wetBase(bm9); }
          o.material = bm9; o.castShadow = true; o.receiveShadow = true;
        });
        chunkAt(z).add(m);
        const col = { x, z, r: size * 0.36, rock: true };
        world.colliders.push(col);
      }
    }
  }
  const deps = { hunter: null, particles: null, camera: null, makeLoot: null, resolveLootSpot: null, banner: null, log: () => {}, heightAt: null, campZ: 14, busy: () => false, talkHook: null };
  const dialogue = createDialogue({ parent: document.getElementById('hud') || document.body, onLine: () => sfx.talk164?.() });
  let npcs = null;
  const npcModel219 = (def) => {
    const src = NPC219.on && mNpc ? mNpc.getObjectByName(def.node) : null;
    if (!src) return null;
    const holder = new THREE.Group();
    const c = src.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.visible = true;
    holder.add(c);
    const head = headTurn219(c);
    if (head) { holder.add(head); holder.userData.head = head; }
    holder.userData.seated = !!def.sit || !!c.userData.seated219;
    holder.userData.real = true;
    return holder;
  };
  const npcModel = (def) => {
    if (def.make) return def.make(def);
    if (NPC219.on) { const own = npcModel219(def); if (own) return own; }
    const src = mNpc && mNpc.getObjectByName(def.node);
    const holder = new THREE.Group();
    if (src) {
      const c = src.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.visible = true;
      c.scale.setScalar(def.scale || 1);
      holder.add(c);
      c.traverse((o) => { if (!holder.userData.head && o !== c && (o.userData.npcHead || o.userData.name === 'Head' || /^Head(_\d+)?$/.test(o.name))) holder.userData.head = o; });
      holder.userData.seated = !!def.sit || def.node === 'Lookout';
      holder.userData.real = true;
      if (def.node === 'Lookout' && LOOK189.on) lookoutSeat189(c, (def.scale || 1));
      return holder;
    }
    const h = assets.hunter.getObjectByName('Hunter');
    if (!h) return null;
    const m0 = firstMaterial(h);
    const mat = new THREE.MeshStandardMaterial({ map: m0?.map || null, normalMap: m0?.normalMap || null, color: new THREE.Color(...def.tint).multiplyScalar(1.5), roughness: 0.85 });
    mat.name = 'Npc Stand-in ' + def.id;
    holder.add(fitted(h, 1.7 * (def.scale || 1), { byHeight: true, mat }));
    return holder;
  };
  function lookoutSeat189(fig, sc) {
    const rmat = firstMaterial(rockSrc[rockSrc.length - 1]?.[0] || rockSrc[0]?.[0] || new THREE.Group());
    const tex = rmat && rmat.map;
    if (!tex) return;
    const done = new Map();
    fig.traverse((o) => {
      if (!o.isMesh || /Head/.test(o.name) || Array.isArray(o.material) || !o.material.isMeshStandardMaterial) return;
      let m = done.get(o.material);
      if (!m) {
        m = o.material.clone(); m.name = (o.material.name || 'Lookout') + ' (seat189)';
        const u = { value: tex }, top = { value: 0.55 / Math.max(0.3, sc || 1) };
        m.onBeforeCompile = (sh) => {
          sh.uniforms.uSeat9 = u; sh.uniforms.uSeatTop9 = top;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSeat9;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSeat9 = position;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSeat9;\nuniform sampler2D uSeat9;\nuniform float uSeatTop9;')
            .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec3 c9 = diffuseColor.rgb;
  float l9 = dot(c9, vec3(0.3, 0.59, 0.11)), s9 = max(c9.r, max(c9.g, c9.b)) - min(c9.r, min(c9.g, c9.b));
  float k9 = (1.0 - smoothstep(uSeatTop9 * 0.88, uSeatTop9, vSeat9.y)) * smoothstep(0.07, 0.14, l9) * (1.0 - smoothstep(0.18, 0.32, s9 / max(l9, 0.04)));
  vec3 n9 = abs(normalize(cross(dFdx(vSeat9), dFdy(vSeat9)) + 1e-5));
  n9 /= max(n9.x + n9.y + n9.z, 1e-4);
  vec3 r9 = texture2D(uSeat9, vSeat9.zy * 0.9).rgb * n9.x + texture2D(uSeat9, vSeat9.xz * 0.9 + 0.3).rgb * n9.y + texture2D(uSeat9, vSeat9.xy * 0.9 + 0.6).rgb * n9.z;
  r9 *= vec3(0.3, 0.29, 0.26) * (0.8 + 0.25 * smoothstep(0.0, uSeatTop9, vSeat9.y));
  r9 = mix(r9, r9 * vec3(0.62, 0.78, 0.45), 0.5 * (1.0 - smoothstep(0.0, uSeatTop9 * 0.5, vSeat9.y)));
  diffuseColor.rgb = mix(c9, r9, k9);
}`);
        };
        m.customProgramCacheKey = () => 'lookoutSeat189';
        done.set(o.material, m);
      }
      o.material = m;
    });
  }
  const packSrc = assets.camp?.getObjectByName('Supplies');
  const outcrops = [], tmpO = new THREE.Vector3(), dirO = new THREE.Vector3(0, 0, -1);
  const oreMatStand = (() => {
    const m0 = firstMaterial(propSrc('Outcrop') || propSrc('BoulderGranite') || propSrc('Rock'));
    const m = new THREE.MeshStandardMaterial({ map: m0?.map || null, normalMap: m0?.normalMap || null, color: new THREE.Color(0.72, 0.8, 1.0).multiplyScalar(1.25), roughness: 0.8 });
    m.name = 'Ore Outcrop Rock';
    return m;
  })();
  for (const O of OUTCROPS) {
    const [x, z] = O.pos, grp = new THREE.Group();
    const ux = O.face[0] - x, uz = O.face[1] - z, ul = Math.hypot(ux, uz) || 1, y0 = valleyHeight(x, z);
    let back = 0;
    while (back < 2.5 && valleyHeight(x - ux / ul * back, z - uz / ul * back) < y0 + 0.5) back += 0.25;
    const W = Math.min(2.7, 1.9 + back * 0.45);
    const body = mOre ? fitted(mOre, W) : fitted(propSrc('Outcrop') || propSrc('BoulderGranite') || propSrc('Rock'), W, { mat: oreMatStand });
    body.position.set(0, -0.1, -back * 0.45);
    body.scale.y = 1.25;
    grp.add(body);
    const yaw = Math.atan2(O.face[0] - x, O.face[1] - z);
    grp.position.set(x, y0 - 0.12, z);
    grp.rotation.y = yaw;
    body.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(body), rcO = new THREE.Raycaster(), hitN = new THREE.Vector3();
    const bits = new THREE.Group(), bh = bb.max.y, n = O.yield + 3, rr = rng(1641 + outcrops.length * 7);
    for (let i = 0; i < n; i++) {
      const b = oreChunk(0.2 + rr() * 0.14);
      const bx = (bb.min.x + bb.max.x) / 2 + ((i / Math.max(1, n - 1) - 0.5) * 0.6 + (rr() - 0.5) * 0.12) * (bb.max.x - bb.min.x), by = bh * (0.22 + 0.45 * rr());
      rcO.set(tmpO.set(bx, by, bb.max.z + 1), dirO);
      const hit = rcO.intersectObject(body, true)[0];
      if (hit) { hitN.copy(hit.face ? hit.face.normal : dirO).transformDirection(hit.object.matrixWorld); b.position.copy(hit.point).addScaledVector(hitN, 0.02); }
      else b.position.set((bb.min.x + bb.max.x) / 2, by, bb.max.z * 0.5);
      b.rotation.set(rr() * 3, rr() * 6, rr() * 3);
      bits.add(b);
    }
    grp.add(bits);
    grp.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    chunkAt(z).add(grp);
    world.colliders.push({ x, z, r: 0.6, rock: true });
    outcrops.push({ def: O, id: O.id, x, z, yaw, grp, body, bits, spent: false, shake: 0, top: bh });
  }
  if (REACH240.on) {
    const E = REACH240.riverEnd, src240 = [propSrc('Outcrop'), propSrc('BoulderSlab'), propSrc('BoulderGranite'), propSrc('Rock')].filter(Boolean);
    const hC = valleyHeight(E.at[0], E.at[1]);
    let n240 = 0;
    if (src240.length && Number.isFinite(hC)) for (const [u, v, W, sy, yaw] of E.rocks) {
      const x = E.at[0] + E.dir[0] * u + E.dir[1] * v, z = E.at[1] + E.dir[1] * u - E.dir[0] * v;
      const g = valleyHeight(x, z);
      if (!Number.isFinite(g)) continue;
      const body = fitted(src240[n240 % src240.length], W);
      body.scale.y = sy;
      body.position.set(x, Math.min(g, hC + E.lift) - E.sink, z);
      body.rotation.y = yaw;
      body.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      chunkAt(z).add(body);
      world.colliders.push({ x, z, r: W * E.rK, rock: true, end240: true });
      const col240 = world.colliders[world.colliders.length - 1];
      if (LOOK242.on) {
        body.updateMatrixWorld(true);
        const bb = new THREE.Box3().setFromObject(body), t242 = bb.min.y + (bb.max.y - bb.min.y) * LOOK242.endPct;
        if (Number.isFinite(t242)) { col240.top = Math.max(g, t242); col240.m240 = 1; LOOK242.n.endTops++; }
      }
      n240++;
    }
    REACH240.n.endRocks = n240;
    if (LOOK242.on && src240.length) {
      const S2 = LOOK242.steps, slab = propSrc('BoulderSlab') || src240[0];
      for (const [u, v, W, over, yaw] of S2.rocks) {
        const x = E.at[0] + E.dir[0] * u + E.dir[1] * v, z = E.at[1] + E.dir[1] * u - E.dir[0] * v;
        const bed = valleyHeight(x, z), top = valleyWaterLevel(z) + over;
        if (!Number.isFinite(bed + top) || !(top > bed + 0.3)) continue;
        const body = fitted(slab, W), h0 = body.userData.h;
        if (!(h0 > 1e-3)) continue;
        body.scale.y = (top - bed + 0.3) / h0;
        body.position.set(x, bed - 0.3, z);
        body.rotation.y = yaw;
        body.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        chunkAt(z).add(body);
        world.colliders.push({ x, z, r: W * S2.rK, rock: true, end240: true, step242: true, top: top - S2.crown, m240: 1 });
        LOOK242.n.steps++;
      }
    }
  }
  if (GROUND204.on) {
    for (const c of world.colliders) {
      if (!c || !c.rock || !Number.isFinite(c.x + c.z + c.r)) continue;
      for (const [ax, az, bx, bz, hw] of GROUND204D.clear) {
        const vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz;
        const t = L2 > 1e-6 ? Math.max(0, Math.min(1, ((c.x - ax) * vx + (c.z - az) * vz) / L2)) : 0;
        const over = hw + c.r - Math.hypot(c.x - ax - vx * t, c.z - az - vz * t);
        if (!(over > 0)) continue;
        if (over <= GROUND204.shrinkMax && c.r - over > 0.12) { c.r -= over; g204N.shrunk++; }
        else g204N.left.push([+c.x.toFixed(2), +c.z.toFixed(2), +c.r.toFixed(2)]);
      }
    }
    g204N.grass = forestObjects.filter((o) => o.isInstancedMesh && o.material?.userData?.nearGrass).length;
  }
  const st = { t: 0, forestOff: false, visible: 0, mine: null, ripI: 0, ripT: 0, lastSurf: '', sawArena: false, draws: 0, g204Grass: true };
  const hidden = [];
  const keepGrass204 = (o) => GROUND204.on && GROUND204D.keepGrass && o.isInstancedMesh && !!o.material && !Array.isArray(o.material) && !!o.material.userData?.nearGrass;
  const forestList = forestObjects.filter((o) => !o.isLight && !o.getObjectByProperty('isLight', true) && !keepGrass204(o));
  const grass204 = forestObjects.filter(keepGrass204);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const setForest = (off) => {
    if (off === st.forestOff) return;
    st.forestOff = off;
    if (off) { hidden.length = 0; for (const o of forestList) if (o.visible) { o.visible = false; hidden.push(o); } }
    else { for (const o of hidden) o.visible = true; hidden.length = 0; }
  };
  const nearOutcrop = (pos) => {
    let best = null, bd = V164.mineR;
    for (const o of outcrops) { const d = Math.hypot(pos.x - o.x, pos.z - o.z) - 0.6; if (d < bd) { bd = d; best = o; } }
    return best;
  };
  const nearSign = (pos) => Math.hypot(pos.x - SIGNPOST.pos[0], pos.z - SIGNPOST.pos[1]) < V164.signR;
  function startMine(o) {
    const H = deps.hunter;
    const dx = H.pos.x - o.x, dz = H.pos.z - o.z, d = Math.hypot(dx, dz) || 1;
    const to = tmp.set(o.x + dx / d * 0.45, valleyHeight(o.x, o.z) + 0.4, o.z + dz / d * 0.45);
    if (H.startMine176 && GATHER176_ON) H.startMine176(to); else H.startCarve(to);
    st.mine = { o, done: false, strokes: 0 };
    deps.log('valley164: mining ' + o.id);
  }
  function breakOre(o) {
    const H = deps.hunter;
    o.spent = true; o.bits.visible = false; o.shake = 1;
    sfx.oreBreak164?.();
    const dx = H.pos.x - o.x, dz = H.pos.z - o.z, base = Math.atan2(dx, dz);
    const from = new THREE.Vector3(o.x, valleyHeight(o.x, o.z) + o.top * 0.7, o.z);
    deps.particles?.burst('grit', from, 10, { speed: 2.6, up: 2.2, spread: 0.9 });
    deps.particles?.burst('dust', from, 6, { speed: 1.2, up: 0.8, spread: 0.6, size: 0.6 });
    for (let i = 0; i < o.def.yield; i++) {
      const a = base + (i - (o.def.yield - 1) / 2) * 0.62 + (Math.random() - 0.5) * 0.2, r = 1.25 + Math.random() * 0.55 + (i % 2) * 0.35;
      const to = new THREE.Vector3(o.x + Math.sin(a) * r, 0, o.z + Math.cos(a) * r);
      if (Math.hypot(to.x - H.pos.x, to.z - H.pos.z) < 0.7) { to.x += Math.cos(a) * 0.8; to.z -= Math.sin(a) * 0.8; }
      deps.resolveLootSpot?.(to);
      to.y = valleyHeight(to.x, to.z);
      if (Math.abs(to.y - H.pos.y) > 1.2) { to.x = H.pos.x + Math.sin(a + 2.4) * 0.9; to.z = H.pos.z + Math.cos(a + 2.4) * 0.9; to.y = valleyHeight(to.x, to.z); }
      deps.makeLoot('ore', from.clone(), to, -i * 0.1, false);
    }
    deps.log(`valley164: outcrop ${o.id} gave ${o.def.yield} ore`);
  }
  const api = {
    V164, CAM174, standIn, chunks, outcrops, dialogue, root, state: st, trunks209,
    get npcs() { return npcs; },
    npcModel219,
    clearTrunks209(cam, tgt, fight, O) {
      const T = trunks209;
      if (!T.list.length || !cam || !tgt || !O || !Number.isFinite(cam.x + cam.z + tgt.x + tgt.z)) return;
      const hx = tgt.x - cam.x, hz = tgt.z - cam.z, hl = Math.hypot(hx, hz) || 1;
      let bx = 0, bz = 0, bl = 1;
      const fOn = !!fight && Number.isFinite(fight.x + fight.z + fight.body);
      if (fOn) { bx = fight.x - cam.x; bz = fight.z - cam.z; bl = Math.hypot(bx, bz) || 1; }
      let n = 0;
      for (const t of T.list) {
        let hide = false;
        if (Math.abs(t.x - cam.x) < 12 && Math.abs(t.z - cam.z) < 12 && Math.hypot(t.x - tgt.x, t.z - tgt.z) > t.r + 1.2 - (t.hid ? 0.3 : 0)) {
          const tx = t.x - cam.x, tz = t.z - cam.z, hold = t.hid ? O.hold : 1, w = t.r * O.k * hold;
          const a = (tx * hx + tz * hz) / hl;
          if (a > -0.3 && a < Math.min(O.near, hl - t.r - 1.2) && Math.abs(tx * hz - tz * hx) / hl < w) hide = true;
          if (!hide && fOn) {
            const ab = (tx * bx + tz * bz) / bl;
            if (ab > -0.3 && ab < Math.min(O.reach, bl - t.r - O.beastGap) && Math.abs(tx * bz - tz * bx) / bl < w + fight.body * hold * Math.max(0, ab) / bl) hide = true;
          }
        }
        if (hide !== t.hid) {
          t.hid = hide;
          if (hide) T.hides++;
          for (const m of t.m) { m.userData.mat209 ??= m.material; m.material = hide ? GHOST209 : m.userData.mat209; }
        }
        if (t.hid) n++;
      }
      T.hidden = n;
    },
    bind(d) {
      Object.assign(deps, d);
      if (!npcs) {
        npcs = createNpcs({ defs: (AREA227.on ? NPCS.concat([AREA227_NPC]) : NPCS).concat(deps.npcs231 || []), model: npcModel, heightAt: (x, z) => (SEA329.on && x < SEA329.vx ? heightAt(x, z) : valleyOrForestY(x, z)), colliders: world.colliders, group: (def) => (def.group ? def.group(def) : groupFor(def.pos[1])), dialogue });
        for (const n of npcs.list) {
          if (n.z > VALLEY.z0) continue;
          for (let pass = 0; pass < 4; pass++) for (const c of world.colliders) {
            if (c === n.col) continue;
            const d = Math.hypot(n.x - c.x, n.z - c.z), min = c.r + 0.75;
            if (d < min && d > 1e-4) { n.x = c.x + (n.x - c.x) / d * min; n.z = c.z + (n.z - c.z) / d * min; }
          }
          n.col.x = n.x; n.col.z = n.z;
          n.root.position.set(n.x, valleyOrForestY(n.x, n.z), n.z);
        }
        const ped = npcs.list.find((n) => n.id === 'peddler');
        if (ped && packSrc && standIn.npc) {
          const pk = fitted(packSrc, 0.9);
          const px = ped.x + 0.9, pz = ped.z + 0.5;
          pk.position.set(px, valleyOrForestY(px, pz), pz); pk.rotation.y = 0.7;
          forestSide.add(pk);
          world.colliders.push({ x: px, z: pz, r: 0.45, low: true });
        }
        sign.position.y = valleyOrForestY(SIGNPOST.pos[0], SIGNPOST.pos[1]);
      }
      const w = deps.hunter?.weapons?.sei;
      if (w?.mesh && !w.mesh.userData.v164) {
        w.mesh.userData.v164 = true;
        w.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.map && m.color) m.color.multiply(new THREE.Color(0.62, 0.8, 1.08)); });
      }
    },
    lootMesh() { return oreChunk(0.18); },
    get dialogOpen() { return dialogue.isOpen; },
    dialogAdvance() { return dialogue.isOpen ? (dialogue.advance(), true) : false; },
    prompt() {
      const H = deps.hunter;
      if (!H || dialogue.isOpen || st.mine) return '';
      if (npcs && npcs.nearest(H.pos)) return '<kbd>F</kbd> 話す';
      const o = nearOutcrop(H.pos);
      if (o) return o.spent ? '' : '<kbd>F</kbd> 採掘する';
      if (nearSign(H.pos)) return '<kbd>F</kbd> 調べる';
      return '';
    },
    interact() {
      const H = deps.hunter;
      if (!H) return false;
      if (dialogue.isOpen) { dialogue.advance(); return true; }
      if (st.mine || H.busy) return false;
      const n = npcs && npcs.nearest(H.pos);
      if (n) { npcs.talk(n, deps.talkHook ? deps.talkHook(n) : null); deps.log('valley164: talk ' + n.id); return true; }
      const o = nearOutcrop(H.pos);
      if (o) {
        if (o.spent) { deps.banner?.('掘り尽くした鉱脈', '拠点に戻って出直せば、また掘れる', 2.2); return true; }
        if (valleyDepth(H.pos.x, H.pos.z) > 0.25) return false;
        startMine(o);
        return true;
      }
      if (nearSign(H.pos)) { deps.banner?.(SIGNPOST.title, SIGNPOST.text, 2.6); document.getElementById('banner')?.classList.add('sign'); return true; }
      return false;
    },
    gatherEvent(e) {
      const m = st.mine;
      if (!m) return false;
      const H = deps.hunter, o = m.o, PT = deps.particles;
      if (e.type === 'gatherKneel') { PT?.burst('dust', tmp.copy(e.pos).setY(valleyHeight(e.pos.x, e.pos.z) + 0.06), 3, { speed: 0.7, up: 0.35, spread: 0.4, size: 0.5 }); sfx.step(0.1); return true; }
      if (e.type === 'gatherStroke') {
        m.strokes++;
        sfx.oreStrike164?.(e.i, e.n);
        H.bladePoints(tmp, tmp2);
        const p = tmp.lerp(tmp2, 0.8);
        const dx = H.pos.x - o.x, dz = H.pos.z - o.z, d = Math.hypot(dx, dz) || 1;
        p.set(o.x + dx / d * 0.5, Math.max(p.y, valleyHeight(o.x, o.z) + 0.3), o.z + dz / d * 0.5);
        const dir = tmp2.set(dx / d, 0.4, dz / d);
        const last = e.i >= e.n - 1;
        PT?.burst('grit', p, last ? 9 : 6, { speed: 2.8, up: 2.0, spread: 0.7, dir });
        PT?.burst('spark', p, last ? 9 : 5 + e.i, { speed: 2.6, up: 1.8, spread: 0.55, dir });
        PT?.burst('dust', p, last ? 4 : 2, { speed: 0.8, up: 0.5, spread: 0.4, size: 0.45, dir });
        o.shake = 1;
        if (e.i >= e.n - 1 && !m.done) { m.done = true; breakOre(o); }
        return true;
      }
      return true;
    },
    pickStroke(e, item) {
      sfx.oreChip164?.(e.i);
      deps.particles?.burst('grit', tmp.copy(item.to).setY(item.to.y + 0.1), 2, { speed: 1.2, up: 1.2, spread: 0.5 });
    },
    camClear(from, dx, dz, maxLen, rise) {
      CAM174.hardLen = 1e9;
      if (!(from.z > VALLEY.z0 - 6) || !(maxLen > 0)) return 1e9;
      const boxes = CAM174.on && Number.isFinite(rise) ? camBoxes(from.x, from.y + 0.3, from.z, dx, rise, dz, maxLen) : 1e9;
      const step = 0.2;
      let prev = 0;
      for (let s = step; s <= maxLen + step; s += step) {
        const ss = Math.min(s, maxLen), x = from.x + dx * ss, z = from.z + dz * ss;
        if (ss > boxes) break;
        if (z > VALLEY.z0 && ground343(x, z) + 0.55 > from.y + rise * ss + 0.3) {
          let a = prev, b = ss;
          for (let i = 0; i < 4; i++) { const m = (a + b) / 2; if (ground343(from.x + dx * m, from.z + dz * m) + 0.55 > from.y + rise * m + 0.3) b = m; else a = m; }
          return Math.min(a, boxes);
        }
        prev = ss;
        if (ss >= maxLen) break;
      }
      return boxes;
    },
    objective(hasLoot) {
      const H = deps.hunter;
      if (!H || hasLoot || !(H.pos.z > 99)) return null;
      const z = H.pos.z, inArena = Math.hypot(H.pos.x - ARENA.centre[0], z - ARENA.centre[1]) < ARENA.radius + 1;
      if (inArena) return { text: '淵ヌシの棲み処<br><small style="letter-spacing:0">砂利浜へ出れば、淵の主が水から上がってくる</small>', target: null };
      const past230 = pastBasin230(H.pos.x, z); if (past230) return past230;
      if (z < 150) return { text: '渓谷へ下る<br><small style="letter-spacing:0">道なりに下ると川の渡し場に出る</small>', target: api.marks.beach, label: '渡し場' };
      return { text: '奥の淵を目指す<br><small style="letter-spacing:0">浅瀬を渡って川沿いに進むか、崖道を登って高台を回る</small>', target: api.marks.arena, label: '淵' };
    },
    marks: { beach: new THREE.Vector3(ROUTE.vale.at(-1)[0], 0, ROUTE.vale.at(-1)[1]), arena: new THREE.Vector3(ARENA.centre[0], 0, ARENA.centre[1] - 12) },
    swimRing238(x, z, a) {
      if (!Number.isFinite(x + z + a)) return;
      ripU.value[st.ripI].set(x, z, timeU.value, Math.max(0.2, Math.min(1.2, a)));
      st.ripI = (st.ripI + 1) % V164.ripple.n;
    },
    update(dt, t, cam, fog) {
      const H = deps.hunter;
      st.t = t; timeU.value = t % 3600;
      if (fog) skyU.value.copy(fog.color).multiplyScalar(1.12);
      const far = (fog ? fog.far : 85);
      let vis = 0;
      for (const c of chunks) {
        const d = Math.max(c.userData.z0 - cam.z, 0, cam.z - c.userData.z1);
        c.visible = d < far + (c.visible ? V164.cull.off : V164.cull.on);
        if (c.visible) vis++;
      }
      if (lod252) lod252.update(cam, deps.camera);
      ringU.value = sstep(VALLEY.z0 - 25, VALLEY.z0 + 5, cam.z);
      if (LOOK189.on) {
        if (!(st.ao0 >= 0)) st.ao0 = Number.isFinite(AO.bias) ? AO.bias : 0.0015;
        const kA = sstep(VALLEY.z0, VALLEY.z0 + 10, cam.z);
        AO.bias = st.ao0 + (LOOK189.aoBias - st.ao0) * (Number.isFinite(kA) ? kA : 0);
        const ff = fog && Number.isFinite(fog.far) ? fog.far : 120;
        hillU.value = sstep(LOOK189.hillFog[0], LOOK189.hillFog[1], ff);
      }
      for (const b of bands) { const d = Math.max(b.userData.z0 - cam.z, 0, cam.z - b.userData.z1); b.visible = d < far + (b.visible ? V164.cull.off : V164.cull.on); }
      st.visible = vis;
      setForest(cam.z > VALLEY.z0 + far + V164.forestOff.past - (st.forestOff ? V164.forestOff.hyst : 0));
      if (grass204.length) {
        const on = !(cam.z > GROUND200D.grassZ + GROUND204.grassPast);
        if (on !== st.g204Grass) { st.g204Grass = on; for (const o of grass204) o.visible = on; }
      }
      if (!H) return;
      const hz = H.pos.z;
      const surf = hz > VALLEY.z0 && !ridgeSide373(H.pos.x) ? valleySurface(H.pos.x, hz) : '';
      STEP164.kind = surf; STEP164.depth = surf === 'water' ? valleyDepth(H.pos.x, hz) : 0;
      VSTEP.roll = H.state === 'dodge';
      if (surf === 'water' && H.speed > 0.6 && !SWIM238.live) {
        st.ripT -= dt;
        if (st.ripT <= 0) {
          st.ripT = V164.ripple.every * (H.speed > 4 ? 0.7 : 1);
          ripU.value[st.ripI].set(H.pos.x, H.pos.z, timeU.value, Math.min(1, 0.45 + H.speed * 0.12));
          st.ripI = (st.ripI + 1) % V164.ripple.n;
        }
      } else st.ripT = 0;
      {
        const lg = legU.value, on = surf === 'water' && STEP164.depth > 0.06 ? 1 : 0, k = Math.min(1, dt * 3.5);
        const sw = SWIM238.live ? 0.6 : 0;
        const nx = H.pos.x + Math.sin(H.facing) * sw, nz = H.pos.z + Math.cos(H.facing) * sw, nw = lg.z + (on - lg.z) * k;
        if (Number.isFinite(nx + nz + nw)) lg.set(nx, nz, nw, Math.min(0.45, 0.16 + 1.4 * STEP164.depth));
      }
      if (npcs) npcs.update(dt, t, H.pos);
      if (st.mine && H.state !== 'gather') { if (!st.mine.done) deps.log('valley164: mining called off'); st.mine = null; }
      if (st.mine && H.gather && H.gather.mine) {
        const T = H.gather.T, i = st.mine.swung || 0;
        if (T && i < T.strokes.length && H.t >= T.strokes[i] + T.strokeLen * T.cock) { st.mine.swung = i + 1; sfx.oreSwing176?.(i); }
      }
      for (const o of outcrops) {
        if (o.shake > 0) { o.shake = Math.max(0, o.shake - dt * 5); const k = o.shake * o.shake; o.body.rotation.z = Math.sin(t * 70) * 0.012 * k; o.body.position.y = -0.1 - 0.01 * k; }
      }
      if (hz < deps.campZ) for (const o of outcrops) if (o.spent) { o.spent = false; o.bits.visible = true; }
    },
    info() {
      return { standIn, fit, chunks: chunks.length, visible: st.visible, forestOff: st.forestOff, forestObjects: forestList.length, rocks: rockCols.length, rim: rimN, cliffs: cliffN, scree: screeN, extra: extraN, vale: valeN, g200: g200N, g204: g204N, bands: bands.length,
        outcrops: outcrops.map((o) => ({ id: o.id, spent: o.spent, x: o.x, z: o.z })), npcs: npcs ? npcs.list.map((n) => ({ id: n.id, x: +n.x.toFixed(2), z: +n.z.toFixed(2), talked: n.talked })) : [],
        dialog: dialogue.isOpen ? { who: dialogue.who?.id, line: dialogue.index } : null, mine: st.mine ? st.mine.o.id : null, surf: STEP164.kind, depth: +STEP164.depth.toFixed(2), stepK: +VSTEP.k.toFixed(2) };
    },
  };
  if (typeof window !== 'undefined') window.__valley = api;
  if (typeof window !== 'undefined') window.__perf252 = { PERF252, read: () => (lod252 ? lod252.read() : { on: false }), force: (l) => { if (lod252) lod252.force(l); }, before: (on) => { if (lod252) lod252.before(on); }, cull: (on) => { if (lod252) lod252.cull(on); } };
  console.info(`[valley] VALLEY164: ${chunks.length} blocks, ${rockCols.length} rock colliders, ${rimN} rim trees, stand-ins ${Object.keys(standIn).filter((k) => standIn[k]).join(' ') || 'none'}`);
  return api;
}
