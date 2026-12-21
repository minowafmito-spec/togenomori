import * as THREE from 'three';
import { applySky49, SKY49_UNIFORMS, updateCloudShadow111 } from './sky.js';
export const WEATHER = {
  order: ['sun', 'dusk', 'rain'],
  ease: 6,
  presets: {
    sun: {
      label: '晴れの午後',
      sunDir: [24, 26, 13], sunDist: 37.7, shadowFar: 110, sun: 4.4, sunCamp: 0xfff0d8, sunForest: 0xffe2b0,
      hemi: 1, hemiForest: 1, hemiSky: 0xc8d8dc, hemiGround: 0x3a3020,
      fogCamp: 0x86a0a0, fogForest: 0x6f8c8a, fogFar: 1,
      exposure: 1, shafts: 1, ribbons: 1, fleck: 1, fire: 1,
      grade: { shade: [0.92, 1.0, 1.05], sun: [1.07, 1.0, 0.88], greenSat: 0.2 },
      sky: { zenith: [0.055, 0.15, 0.44], horizon: [0.5, 0.49, 0.44], sun: [1, 1, 1, 1], cloud: [0, 1], cloudCol: [1, 1, 1], over: [0.5, 0.53, 0.53, 0] },
      pool: [0.5, 0.53, 0.55, 0], wet: 0, sheen: [0.3, 0.33, 0.34], rain: 0, audio: [0, 1, 1],
      wind: [1, 0.55],
      breath75: 0.3,
      rain80: { k: 0, dark: 0, contrast: 0, cool: 0, mist: 0, veil: 0, thunder: 0, drip: 0 },
      dusk82: { k: 0, haze: 0, motes: 0, flies: 0, lean: 0, lift: 0, deepen: 0, dark: 0 },
      rim83: [0.7, 0.55, 0, 0],
      sky49: { zen: [0.045, 0.115, 0.34], hor: [0.3, 0.38, 0.48], band: [1.0, 0.86, 0.7, 0.05], sun: [1.0, 0.92, 0.8, 1],
        glow: [1.2, 2.0, 8, 0], cloud: [0.36, 0.95, 1, 0.35], cloudLit: [0.92, 0.9, 0.86], cloudShade: [0.3, 0.33, 0.39],
        over: [0.4, 0.42, 0.44, 0], gain: 1, haze: 0.07 },
      sky111: { cloud: [0.3, 0.97], cloudLit: [1.02, 1.0, 0.96], cloudShade: [0.17, 0.2, 0.27], dark: 0.12, cs: [0.25, 0.5, 1.2, 2.2] },
      light142: { hold: 1, contrast: 0, sat: 0, vig: 0, airHaze: 1, airSat: 1, airValue: 1, bloom: 1, shadeLift: 1, sunDesat: 1 },
    },
    dusk: {
      label: '夕暮れ',
      sunDir: [24, 11, 13], sunDist: 55, shadowFar: 130, sun: 4.4, sunCamp: 0xffa468, sunForest: 0xff9a5c,
      hemi: 2.2, hemiForest: 1.4, hemiSky: 0x93a2cc, hemiGround: 0x2e2420,
      fogCamp: 0x9a8a84, fogForest: 0x667280, fogFar: 0.95,
      exposure: 1.6, shafts: 2.1, ribbons: 1.6, fleck: 0.45, fire: 1.75,
      grade: { shade: [0.86, 0.96, 1.14], sun: [1.15, 0.98, 0.8], greenSat: 0.3 },
      sky: { zenith: [0.03, 0.055, 0.17], horizon: [0.78, 0.48, 0.32], sun: [1.25, 0.72, 0.45, 1.6], cloud: [0.03, 1], cloudCol: [1.12, 0.72, 0.62], over: [0.5, 0.4, 0.4, 0] },
      pool: [0.48, 0.34, 0.3, 0.55], wet: 0, sheen: [0.3, 0.26, 0.28], rain: 0, audio: [0, 0.5, 1.8],
      wind: [0.6, 0.32],
      breath75: 0.85,
      rain80: { k: 0, dark: 0, contrast: 0, cool: 0, mist: 0, veil: 0, thunder: 0, drip: 0 },
      dusk82: { k: 0, haze: 0, motes: 0, flies: 0, lean: 0, lift: 0, deepen: 0, dark: 0 },
      rim83: [1.0, 1.6, 0.6, 0],
      sky49: { zen: [0.018, 0.03, 0.1], hor: [0.36, 0.26, 0.27], band: [0.95, 0.42, 0.16, 0.85], sun: [1.0, 0.6, 0.3, 1],
        glow: [3.0, 3.0, 6, 0], cloud: [0.46, 0.95, 0.8, 0.5], cloudLit: [0.95, 0.52, 0.34], cloudShade: [0.2, 0.13, 0.17],
        over: [0.3, 0.22, 0.24, 0], gain: 1, haze: 0.09 },
      sky111: { cloud: [0.32, 0.96], cloudLit: [1.2, 0.62, 0.34], cloudShade: [0.13, 0.09, 0.13], dark: 0.6, cs: [0.14, 0.56, 2.6, 1.2] },
      light142: { hold: 1, contrast: 0, sat: 0, vig: 0, airHaze: 1, airSat: 1, airValue: 1, bloom: 1, shadeLift: 1, sunDesat: 1 },
    },
    rain: {
      label: '小雨の曇り',
      sunDir: [24, 26, 13], sunDist: 37.7, shadowFar: 110, sun: 0.55, sunCamp: 0xdfe6ea, sunForest: 0xd8e2e0,
      hemi: 2.0, hemiForest: 0.72, hemiSky: 0xc4cdcc, hemiGround: 0x2c2c22,
      fogCamp: 0x8c9896, fogForest: 0x74827d, fogFar: 0.74,
      exposure: 1.45, shafts: 0, ribbons: 0, fleck: 0, fire: 1.25,
      grade: { shade: [0.95, 1.0, 1.03], sun: [1.0, 1.0, 0.97], greenSat: 0.3 },
      sky: { zenith: [0.3, 0.33, 0.34], horizon: [0.46, 0.49, 0.47], sun: [1, 1, 1, 0], cloud: [-0.25, 1], cloudCol: [0.62, 0.65, 0.66], over: [0.34, 0.38, 0.38, 0.88] },
      pool: [0.42, 0.46, 0.46, 0.9], wet: 1, sheen: [0.3, 0.33, 0.34], rain: 1, audio: [1, 0.3, 0.35],
      wind: [1.45, 0.85],
      breath75: 1,
      rain80: { k: 1, dark: 0.1, contrast: 0.14, cool: 1, mist: 0.2, veil: 1, thunder: 1, drip: 1 },
      dusk82: { k: 0, haze: 0, motes: 0, flies: 0, lean: 0, lift: 0, deepen: 0, dark: 0 },
      rim83: [0.55, 0.1, 0, 0.6],
      sky49: { zen: [0.2, 0.21, 0.22], hor: [0.24, 0.255, 0.26], band: [0.5, 0.5, 0.5, 0], sun: [1.0, 1.0, 0.96, 0.15],
        glow: [1.0, 0, 0, 0], cloud: [0.45, 0.6, 2.2, 0], cloudLit: [0.2, 0.21, 0.22], cloudShade: [0.1, 0.105, 0.115],
        over: [0.16, 0.17, 0.18, 0.92], gain: 1, haze: 0.16 },
      sky111: { cloud: [0.45, 0.6], cloudLit: [0.2, 0.21, 0.22], cloudShade: [0.1, 0.105, 0.115], dark: 0, cs: [0, 0.56, 1, 2.6] },
      light142: { hold: 1, contrast: 0, sat: 0, vig: 0, airHaze: 1, airSat: 1, airValue: 1, bloom: 1, shadeLift: 1, sunDesat: 1 },
    },
  },
  wetSurf: { dark: 0.36, rough: 0.34, side: 0.6, sheen: 0.35, hard: 1, soft: 0.4, other: 0.75 },
  wetGround: { grass: 0.22, path: 0.34, pathWet: 0.45, ripple: 2.2, refl: 0.7 },
  rainFx: { count: 1800, box: [18, 12, 18], speed: 7.5, len: 0.55, wind: [0.8, 0.5], color: [0.62, 0.66, 0.68], alpha: 0.32,
    splash: { count: 90, radius: 7, rate: 2.2, size: 0.09, alpha: 0.5 } },
};
export const RAIN80 = {
  on: 1,
  streak: { count: 7000, near: 0.55, boxN: [9, 8, 9], boxF: [26, 16, 26], speed: 8.5, len: 0.38, width: 0.004,
    alpha: [0.42, 0.26], wind: [0.9, 3.0], lit: 1.35, sun: 0.05, gust: 0.28, nearFade: [0.5, 1.6] },
  drip: { count: 420, radius: 7, height: [3, 8.5], period: [1.4, 4.5], width: 0.008, alpha: 0.6 },
  veil: { count: 7, dist: [26, 62], width: [12, 26], height: 34, alpha: 0.42, orbit: 0.006, dark: 1.18,
    clouds: 5, cloudH: [8, 15], cloudSize: [34, 7], cloudAlpha: 0.2, cloudLit: 1.08 },
  rings: { strength: 0.8, grow: 0.35, pud: 0.12 },
  splash: { count: 260, radius: 9, rate: 2.8, alpha: 0.45 },
  thunder: { first: [10, 20], every: [30, 75], dist: [1500, 5500], sky: 1.1, scene: 0.22 },
  wet: { streak: 0.32, gloss: 0.5, upK: 0.12 },
  cool: [0.95, 1.0, 1.07], mistFrom: 22,
};
export const GRADE45 = {
  on: 1,
  wx: {
    sun: { hemi: 1.45, hemiSky: 0xbcd2e2, hemiGround: 0x4a4632, sun: 4.15,
      grade: { shade: [0.9, 0.99, 1.1], greenSat: 0.26 } },
    dusk: { hemi: 2.45, hemiSky: 0x8ea2d4, hemiGround: 0x3a302a,
      grade: { shade: [0.84, 0.96, 1.18] } },
    rain: { hemi: 2.15, hemiGround: 0x38382c,
      grade: { shade: [0.94, 1.0, 1.05], greenSat: 0.34 } },
  },
  shadeLift: 0.38, shadeFrom: [-3.0, -0.4], toe: 0.05, shadeFloor: 0.0025, floorTint: [0.8, 0.95, 1.2], shadowRadius: 2,
  sunDesat: 0.3, sunDim: 0.06, sunHue: [0.07, 0.11, 0.4, 0.47], sunLum: [0.12, 0.5],
  air: [14, 75, 0.8], airSat: 0.42, airHaze: 0.16, airTint: [0.88, 0.97, 1.1], airValue: 1.0, airSoft: 0.5, airPx: 1.25,
  ground: { near: [8, 30], contrast: 0.45, sat: 0.28, blade: 0.5 },
  backdrop: { centre: [0, 60], radius: 19, camIn: 3, ring: [-3, 2, 40], k: [0.82, 0.87, 0.97] },
};
export const DUSK82 = {
  on: 1,
  wx: {
    dusk: {
      sunDir: [24, 8, 13], sunDist: 60, shadowFar: 150, sun: 5.6, sunCamp: 0xff9848, sunForest: 0xff8c3c,
      hemiSky: 0x8a92d8, hemiGround: 0x3a2c2a,
      fogCamp: 0xa48a7e, fogForest: 0x6a6c82,
      shafts: 2.4, ribbons: 2.1,
      grade: { shade: [0.82, 0.94, 1.22], sun: [1.26, 0.97, 0.7], greenSat: 0.34 },
      sky49: { band: [0.98, 0.44, 0.15, 0.95], sun: [1.0, 0.58, 0.26, 1], glow: [3.4, 3.8, 9, 0],
        cloudLit: [1.08, 0.58, 0.34], cloudShade: [0.25, 0.15, 0.2] },
      dusk82: { k: 1, haze: 1, motes: 1, flies: 1, lean: 1, lift: 1, deepen: 1, dark: 0 },
    },
  },
  ramp: 600, drop: 4, dim: 0.2, skyDim: 0.3, fliesFrom: 0.35,
  haze: { from: 14, scale: 55, low: 8, amount: 0.4, warm: [1.5, 1.06, 0.7], cool: [0.84, 0.9, 1.2], glow: 1.4, sunPow: 3 },
  flies: { count: 56, box: 14, h: [0.3, 2.4], size: 0.05, col: [2.4, 3.0, 0.8], blink: [0.18, 0.5], far: [9, 15], drift: 0.25 },
  motes: { col: [1.25, 0.86, 0.5], op: 0.9 },
  lean: { elev: 40 },
  lift: 0.22,
};
export const LIGHT142 = {
  on: 1,
  wx: {
    sun: {
      exposure: 1.6, sun: 4.3, sunCamp: 0xfff2de, sunForest: 0xffe9c4,
      hemi: 1.5, hemiSky: 0xb4cdea, hemiGround: 0x9a8a60,
      fogCamp: 0x8099b0, fogForest: 0x5c7a98,
      shafts: 0.5,
      grade: { shade: [0.9, 0.99, 1.12], sun: [1.05, 1.0, 0.92], greenSat: 0.1 },
      rim83: [1.4, 1.25, 0.25, 0.15],
      light142: { hold: 0.625, contrast: 0.16, sat: 0.12, vig: 0.07, airHaze: 0.9, airSat: 0.9, airValue: 0.95, bloom: 0.7, shadeLift: 1, sunDesat: 0.5 },
    },
    dusk: {
      exposure: 1.92, hemi: 3.2, hemiGround: 0x4a3830,
      rim83: [1.1, 1.7, 0.6, 0],
      light142: { hold: 0.83, contrast: 0.04, sat: 0.08, vig: 0.07, airHaze: 1, airSat: 1, airValue: 1, bloom: 0.88, shadeLift: 1, sunDesat: 1 },
    },
    rain: {
      exposure: 1.62, hemi: 2.3,
      light142: { hold: 0.895, contrast: 0.08, sat: 0.1, vig: 0.06, airHaze: 1, airSat: 1, airValue: 1, bloom: 0.92, shadeLift: 1, sunDesat: 1 },
    },
  },
  pivot: 0.07, near: [7, 24], holdAt: [0.9, 2.4],
  live: { airHaze: 1, airSat: 1, airValue: 1, bloom: 1, shadeLift: 1, sunDesat: 1 },
};
if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('light142') === '0') LIGHT142.on = 0;
export const TREES149 = {
  on: 1, key: 1,
  wx: {
    sun: { fogFar: 1.6, ribbons: 0.45, light142: { airHaze: 0.6, airSat: 0.7, airValue: 0.9 } },
  },
  share: { sun: 1, dusk: 0, rain: 0 },
  shaft: { fade: [14.5, 24], keepFar: 0.2, high: [1.9, 4.2], highFade: [6, 12] },
  flare: { k: 0.55, h: 0.55, rCap: 0.3, lobes: 3, lobe: 0.35, tilt: 1.0 },
  crown: { k: 1, mid: [12, 24], under: 0.5, away: 0.62, deep: 0.6, lit: 0.22, spec: 1, fog: 0.5, fogD: [34, 70] },
  live: { k: 0, fogK: 1 },
};
if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('trees149') === '0') TREES149.on = 0;
const H = (k) => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
export function weatherForHunt(n) {
  const o = WEATHER.order;
  n = Math.max(1, Math.floor(Number(n) || 1));
  if (n <= o.length) return o[n - 1];
  let w = o.length - 1;
  for (let k = o.length + 1; k <= n; k++) w = (w + 1 + (H(k) < 0.5 ? 0 : 1)) % o.length;
  return o[w];
}
export const WX_UNIFORMS = {
  uWxWet: { value: 0 },
  uWxSheen: { value: new THREE.Vector3(0.3, 0.33, 0.34) },
  uWxPool: { value: new THREE.Vector4(0.5, 0.53, 0.55, 0) },
  uWxZenith: { value: new THREE.Vector3(0.055, 0.15, 0.44) },
  uWxHoriz: { value: new THREE.Vector3(0.5, 0.49, 0.44) },
  uWxSun: { value: new THREE.Vector4(1, 1, 1, 1) },
  uWxCloud: { value: new THREE.Vector4(0, 1, 0, 0) },
  uWxCloudCol: { value: new THREE.Vector3(1, 1, 1) },
  uWxOver: { value: new THREE.Vector4(0.5, 0.53, 0.53, 0) },
  uG45: { value: GRADE45.on },
  uR80: { value: new THREE.Vector4(0, 0, 0, 0) },
  uR80P: { value: new THREE.Vector4(0, 0, 0, 0) },
  uR80Q: { value: new THREE.Vector4(0, 22, 0, 0) },
  uD82: { value: new THREE.Vector4(0, 0, 0, 0) },
  uD82S: { value: new THREE.Vector4(0, 1, 0, 0) },
  uRim83: { value: new THREE.Vector4(0.7, 0.55, 0, 0) },
  uL142: { value: new THREE.Vector4(0, 0.16, 0, 0) },
  uL142B: { value: new THREE.Vector4(1, 0.9, 2.4, 0) },
  uL142C: { value: new THREE.Vector4(7, 24, 0, 0) },
};
export const RIM83 = { on: 1 };
export const RAIN80_RING_GLSL = `
uniform vec4 uR80;
float r80h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 r80Layer(vec2 p, float cell, float t, float seed, float dens) {
  vec2 q = p / cell + seed;
  vec2 i = floor(q);
  float h1 = r80h(i + seed), h2 = r80h(i + seed + 7.13), h3 = r80h(i + seed + 3.71), h4 = r80h(i + seed + 11.3);
  if (h4 > dens) return vec2(0.0);
  float ph = fract(t * (0.85 + 0.5 * h3) + h1);
  vec2 rd = q - (i + 0.3 + 0.4 * vec2(h2, h3));
  float d = length(rd) + 1e-4;
  float r = 0.03 + ph * 0.24;
  float x = (d - r) / 0.035, x2 = (d - r * 0.55) / 0.03;
  float a = (1.0 - ph) * (1.0 - ph);
  float w = sin(x * 2.2) * exp(-x * x) + 0.5 * step(0.15, ph) * sin(x2 * 2.2) * exp(-x2 * x2);
  return rd / d * w * a;
}
vec2 r80Rings(vec2 p, float t, float fp) {
  if (uR80.x < 0.001) return vec2(0.0);
  float dens = clamp(uR80.x, 0.0, 1.0) * 0.85;
  vec2 g = r80Layer(p, 0.33, t, 0.0, dens) * (1.0 - smoothstep(0.012, 0.04, fp))
    + r80Layer(p, 0.5, t * 0.93, 17.0, dens) * (1.0 - smoothstep(0.02, 0.06, fp))
    + r80Layer(mat2(0.8, -0.6, 0.6, 0.8) * p, 0.71, t * 1.07, 41.0, dens * 0.8) * (1.0 - smoothstep(0.03, 0.09, fp));
  return g * uR80.x * ${RAIN80.rings.strength.toFixed(3)};
}
`;
export const WX_WORLD = { fleck: 1, ribbons: 1, wind: [1, 0.55], breath75: 0.3,
  dusk82: { k: 0, haze: 0, motes: 0, flies: 0, lean: 0, lift: 0, deepen: 0, dark: 0 }, sunDir: [24, 26, 13] };
const D82_U = WX_UNIFORMS.uD82.value, D82_S = WX_UNIFORMS.uD82S.value;
const syncWind = (live) => {
  if (Array.isArray(live.wind)) { WX_WORLD.wind[0] = live.wind[0]; WX_WORLD.wind[1] = live.wind[1]; }
  if (typeof live.breath75 === 'number') WX_WORLD.breath75 = live.breath75;
  const d = live.dusk82, W = WX_WORLD.dusk82, on = DUSK82.on ? 1 : 0;
  if (d) for (const k of Object.keys(W)) W[k] = k === 'dark' ? d.dark : (d[k] || 0) * on * (k === 'k' ? 1 : d.k || 0);
  if (Array.isArray(live.sunDir)) {
    WX_WORLD.sunDir[0] = live.sunDir[0]; WX_WORLD.sunDir[1] = live.sunDir[1]; WX_WORLD.sunDir[2] = live.sunDir[2];
    const l = Math.hypot(...live.sunDir) || 1;
    D82_S.set(live.sunDir[0] / l, live.sunDir[1] / l, live.sunDir[2] / l, 0);
  }
  D82_U.set(W.haze * DUSK82.haze.amount, W.lift * DUSK82.lift, W.haze * DUSK82.haze.glow, 0);
  const r = live.rim83;
  if (Array.isArray(r)) WX_UNIFORMS.uRim83.value.set(r[0] * RIM83.on, r[1] * RIM83.on, r[2], r[3]);
  const q = LIGHT142.on && live.light142 ? live.light142 : null, L = LIGHT142.live;
  L.airHaze = l142v(q, 'airHaze', 1); L.airSat = l142v(q, 'airSat', 1); L.airValue = l142v(q, 'airValue', 1);
  L.bloom = l142v(q, 'bloom', 1); L.shadeLift = l142v(q, 'shadeLift', 1); L.sunDesat = l142v(q, 'sunDesat', 1);
  const nr = LIGHT142.near, ha = LIGHT142.holdAt;
  WX_UNIFORMS.uL142.value.set(l142v(q, 'contrast', 0), Math.max(1e-3, Number(LIGHT142.pivot) || 0.16), l142v(q, 'sat', 0), l142v(q, 'vig', 0));
  WX_UNIFORMS.uL142B.value.set(Math.min(1, Math.max(0.3, l142v(q, 'hold', 1))), ha[0], Math.max(ha[1], ha[0] + 1e-3), q ? 1 : 0);
  WX_UNIFORMS.uL142C.value.set(nr[0], Math.max(nr[1], nr[0] + 1e-3), 0, 0);
};
function l142v(q, key, neutral) { const v = q ? q[key] : neutral; return Number.isFinite(v) ? v : neutral; }
const resolve = (p) => {
  const out = {};
  for (const [k, v] of Object.entries(p)) {
    if (k === 'label') out[k] = v;
    else if (typeof v === 'number' && /^(sun(Camp|Forest)|hemi(Sky|Ground)|fog(Camp|Forest))$/.test(k)) out[k] = new THREE.Color(v);
    else if (Array.isArray(v)) out[k] = v.slice();
    else if (v && typeof v === 'object') out[k] = resolve(v);
    else out[k] = v;
  }
  return out;
};
const lerpInto = (a, b, t) => {
  for (const k of Object.keys(b)) {
    const x = a[k], y = b[k];
    if (k === 'label') a[k] = y;
    else if (x && x.isColor) x.lerp(y, t);
    else if (Array.isArray(x)) for (let i = 0; i < x.length; i++) x[i] += (y[i] - x[i]) * t;
    else if (x && typeof x === 'object') lerpInto(x, y, t);
    else a[k] = x + (y - x) * t;
  }
};
const G45_BEFORE = {};
for (const [name, o] of Object.entries(GRADE45.wx)) {
  const p = WEATHER.presets[name], b = (G45_BEFORE[name] = {});
  for (const k of Object.keys(o)) {
    if (k === 'grade') { b.grade = {}; for (const g of Object.keys(o.grade)) b.grade[g] = p.grade[g].slice ? p.grade[g].slice() : p.grade[g]; }
    else b[k] = p[k];
  }
}
GRADE45.before = G45_BEFORE;
const applyG45Presets = (on) => {
  const src = on ? GRADE45.wx : G45_BEFORE;
  for (const [name, o] of Object.entries(src)) {
    const p = WEATHER.presets[name];
    for (const k of Object.keys(o)) {
      if (k === 'grade') for (const g of Object.keys(o.grade)) p.grade[g] = o.grade[g].slice ? o.grade[g].slice() : o.grade[g];
      else p[k] = o[k];
    }
  }
};
applyG45Presets(GRADE45.on);
const d82Copy = (v) => (Array.isArray(v) ? v.slice() : v && typeof v === 'object' ? d82Snap(v, v) : v);
function d82Snap(o, p) { const b = {}; for (const k of Object.keys(o)) b[k] = d82Copy(p[k]); return b; }
const d82Write = (p, o) => {
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && p[k] && typeof p[k] === 'object') d82Write(p[k], v);
    else p[k] = d82Copy(v);
  }
};
const D82_BEFORE = {};
for (const [name, o] of Object.entries(DUSK82.wx)) D82_BEFORE[name] = d82Snap(o, WEATHER.presets[name]);
DUSK82.before = D82_BEFORE;
const applyD82Presets = (on) => {
  for (const [name, o] of Object.entries(on ? DUSK82.wx : D82_BEFORE)) d82Write(WEATHER.presets[name], o);
};
applyD82Presets(DUSK82.on);
const L142_BEFORE = {};
LIGHT142.before = L142_BEFORE;
let l142Applied = false;
const l142Layer = (on) => {
  if (!!on === l142Applied) return;
  for (const [name, o] of Object.entries(LIGHT142.wx)) {
    const p = WEATHER.presets[name];
    if (!p) continue;
    if (on) { L142_BEFORE[name] = d82Snap(o, p); d82Write(p, o); }
    else if (L142_BEFORE[name]) d82Write(p, L142_BEFORE[name]);
  }
  l142Applied = !!on;
};
l142Layer(LIGHT142.on);
const T149_BEFORE = {};
TREES149.before = T149_BEFORE;
let t149Applied = false;
const t149Layer = (on) => {
  if (!!on === t149Applied) return;
  for (const [name, o] of Object.entries(TREES149.wx)) {
    const p = WEATHER.presets[name];
    if (!p) continue;
    if (on) { T149_BEFORE[name] = d82Snap(o, p); d82Write(p, o); }
    else if (T149_BEFORE[name]) d82Write(p, T149_BEFORE[name]);
  }
  t149Applied = !!on;
};
t149Layer(TREES149.on);
const t149FogBase = (name) => {
  const b = t149Applied && T149_BEFORE[name] ? T149_BEFORE[name].fogFar : undefined;
  const v = Number.isFinite(b) ? b : WEATHER.presets[name] ? WEATHER.presets[name].fogFar : 1;
  return Number.isFinite(v) && v > 1e-3 ? v : 1;
};
const t149Share = (name) => { const v = TREES149.on ? TREES149.share[name] : 0; return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0; };
const WX_INSTANCES = [];
let R80_LIVE = null;
export function makeWeather() {
  const live = resolve(WEATHER.presets.sun);
  let goal = resolve(WEATHER.presets.sun);
  let base = resolve(WEATHER.presets.sun);
  R80_LIVE = live;
  let t9K = t149Share('sun'), t9Fog = t149FogBase('sun');
  const t9Sync = (k) => {
    t9K += (t149Share(wx.target) - t9K) * k; t9Fog += (t149FogBase(wx.target) - t9Fog) * k;
    TREES149.live.k = t9K;
    TREES149.live.fogK = Number.isFinite(live.fogFar) && t9Fog > 1e-3 ? Math.max(0.25, live.fogFar / t9Fog) : 1;
  };
  const wx = {
    live,
    target: 'sun',
    duskT: 0,
    set(name, instant = false) {
      if (!WEATHER.presets[name]) return false;
      if (name !== this.target) this.duskT = 0;
      this.target = name;
      goal = resolve(WEATHER.presets[name]);
      base = resolve(WEATHER.presets[name]);
      this.deepen(0);
      if (instant) { lerpInto(live, goal, 1); applySky49(live); syncWind(live); updateCloudShadow111(live, 0); t9Sync(1); }
      return true;
    },
    deepen(dt) {
      const bd = base.dusk82;
      if (!bd || !(bd.deepen > 0) || !DUSK82.on) { if (goal.dusk82) goal.dusk82.dark = 0; return; }
      this.duskT += Math.max(0, Math.min(dt, 1));
      const p = Math.min(1, this.duskT / Math.max(1, DUSK82.ramp)) * bd.deepen;
      const [x, y, z] = base.sunDir, hz = Math.hypot(x, z);
      const el = Math.atan2(y, hz) - THREE.MathUtils.degToRad(DUSK82.drop) * p;
      goal.sunDir[1] = hz * Math.tan(Math.max(0.05, el));
      goal.sun = base.sun * (1 - DUSK82.dim * p);
      if (goal.sky49 && base.sky49) goal.sky49.gain = base.sky49.gain * (1 - DUSK82.skyDim * p);
      goal.dusk82.dark = p;
    },
    update(dt) {
      const k = 1 - Math.exp(-Math.max(0, dt) * 3 / Math.max(0.05, WEATHER.ease));
      this.deepen(dt);
      lerpInto(live, goal, k);
      R80_LIVE = live;
      applySky49(live);
      syncWind(live);
      updateCloudShadow111(live, dt);
      t9Sync(k);
    },
  };
  applySky49(live);
  syncWind(live);
  updateCloudShadow111(live, 0);
  t9Sync(1);
  WX_INSTANCES.push(wx);
  return wx;
}
export function setGrade45(v) {
  const on = v ? 1 : 0;
  t149Layer(0);
  l142Layer(0);
  if (on !== GRADE45.on) { applyG45Presets(on); if (DUSK82.on) applyD82Presets(1); }
  l142Layer(LIGHT142.on);
  t149Layer(TREES149.on);
  GRADE45.on = on;
  WX_UNIFORMS.uG45.value = GRADE45.on;
  for (const w of WX_INSTANCES) w.set(w.target, true);
  return GRADE45.on;
}
if (typeof window !== 'undefined') {
  window.__grade45 = (v) => (v === undefined ? GRADE45.on : setGrade45(v));
}
export function setDusk82(v) {
  const on = v ? 1 : 0;
  t149Layer(0);
  l142Layer(0);
  if (on !== DUSK82.on) applyD82Presets(on);
  l142Layer(LIGHT142.on);
  t149Layer(TREES149.on);
  DUSK82.on = on;
  for (const w of WX_INSTANCES) w.set(w.target, true);
  return DUSK82.on;
}
export function setLight142(v) {
  t149Layer(0);
  l142Layer(0);
  LIGHT142.on = v ? 1 : 0;
  l142Layer(LIGHT142.on);
  t149Layer(TREES149.on);
  for (const w of WX_INSTANCES) w.set(w.target, true);
  return LIGHT142.on;
}
export function setTrees149(v) {
  t149Layer(0);
  TREES149.on = v ? 1 : 0;
  t149Layer(TREES149.on);
  for (const w of WX_INSTANCES) w.set(w.target, true);
  return TREES149.on;
}
if (typeof window !== 'undefined') {
  const fn = (v) => (v === undefined ? { on: LIGHT142.on, live: { ...LIGHT142.live } } : setLight142(v));
  fn.cfg = LIGHT142;
  window.__light142 = fn;
}
if (typeof window !== 'undefined') {
  const fn = (v) => (v === undefined ? { on: DUSK82.on, layer: { ...WX_WORLD.dusk82 }, t: WX_INSTANCES[0] ? +WX_INSTANCES[0].duskT.toFixed(1) : 0 } : setDusk82(v));
  fn.cfg = DUSK82;
  fn.deepen = (s) => { for (const w of WX_INSTANCES) { w.duskT = Math.max(0, Number(s) || 0); w.deepen(0); w.update(30); } return WX_INSTANCES[0] ? WX_INSTANCES[0].duskT : 0; };
  window.__dusk82 = fn;
  window.__rim83 = (v) => {
    if (v !== undefined) { RIM83.on = v ? 1 : 0; for (const w of WX_INSTANCES) syncWind(w.live); }
    const u = WX_UNIFORMS.uRim83.value;
    return { on: RIM83.on, sky: +u.x.toFixed(3), sun: +u.y.toFixed(3), warm: +u.z.toFixed(3), cool: +u.w.toFixed(3) };
  };
}
const WET208 = { on: !(typeof location !== 'undefined' && /[?&]wet208=0/.test(location.search)), nv: [0.02, 0.2], dn: [0.25, 0.6] };
const WET_TOKENS = ['#include <lights_physical_fragment>', '#include <lights_fragment_begin>'];
const wetGLSL = () => {
  const W = WEATHER.wetSurf, f = (v) => v.toFixed(3);
  return `
  if (uWxWet * uWxK > 0.001) { // a uniform branch: a dry day costs nothing
    // (big pass 27, WEATHER.wetSurf) rain: the surface darkens (soaked), its gloss rises, and a soft overcast sky
    // sheen shows at grazing angles; up-facing parts the most
    float wxUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
    float wxW = uWxWet * uWxK * mix(${f(W.side)}, 1.0, smoothstep(-0.2, 0.7, wxUp));
    diffuseColor.rgb *= 1.0 - ${f(W.dark)} * wxW;
    roughnessFactor = mix(roughnessFactor, min(roughnessFactor, ${f(W.rough)}), wxW);
    float wxF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 4.0);${WET208.on ? `
    // WET208 (QA206: a white dotted net over the rain-soaked shelf and the cliff feet) the grazing sheen faded where
    // the shading normal turns away from the eye (there wxF was 1: full sheen on back-turned facets of the coarse
    // rock meshes, one pixel at a time along their creases) and where the normal swings within a pixel or two
    float wxNV = dot(normal, normalize(vViewPosition));
    wxF *= smoothstep(${f(WET208.nv[0])}, ${f(WET208.nv[1])}, wxNV) * (1.0 - smoothstep(${f(WET208.dn[0])}, ${f(WET208.dn[1])}, length(fwidth(normal))));` : ''}
    totalEmissiveRadiance += uWxSheen * (0.04 + 0.6 * wxF) * wxW * ${f(W.sheen)} * smoothstep(-0.4, 0.5, wxUp)
#ifdef POROUS357
      * 0.2
#endif
      ;
    // (big pass 80, RAIN80.wet) heavy rain: tops soaked darker, and the water running down the sides in streaks -
    // rivulets (narrow, glossy, darker, a slow shimmer running down) and broader wet bands, in world space
    if (uR80w.w > 0.001) {
      vec3 wxWp = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
      vec3 wxNw = (vec4(normal, 0.0) * viewMatrix).xyz;
      vec2 wxT = normalize(vec2(-wxNw.z, wxNw.x) + vec2(1e-4, 0.0));
      float wxU = dot(wxWp.xz, wxT);
      float wxSide = 1.0 - smoothstep(0.35, 0.8, abs(wxNw.y));
      float wxRv = wx80n(vec2(wxU * 9.0 + wx80n(vec2(wxU * 2.0, wxWp.y * 0.35)) * 1.6, wxWp.y * 0.7));
      float wxRiv = smoothstep(0.6, 0.78, wxRv) * wxSide;
      float wxBand = smoothstep(0.4, 0.7, wx80n(vec2(wxU * 2.3 + 13.0, wxWp.y * 0.22))) * wxSide;
      float wxRun = 0.75 + 0.25 * wx80n(vec2(wxU * 9.0, wxWp.y * 4.0 + uR80w.y * 1.6));
      float wxS = uR80w.w * uWxK * (wxRiv * wxRun + 0.45 * wxBand);
      diffuseColor.rgb *= (1.0 - ${f(RAIN80.wet.streak)} * wxS) * (1.0 - ${f(RAIN80.wet.upK)} * uR80w.w * uWxK * smoothstep(0.3, 0.9, wxUp));
      roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.18), clamp(wxRiv * uR80w.w * uWxK * ${f(RAIN80.wet.gloss)} * 2.0, 0.0, 1.0));
      totalEmissiveRadiance += uWxSheen * wxF * wxRiv * wxRun * uR80w.w * uWxK * 0.25;
    }
#ifdef POROUS357
    roughnessFactor = max(roughnessFactor, 0.66); // SUN357 (sandstone drinks the rain: it goes dark, it does not shine)
#endif
  }
`;
};
const WET80_HEAD = `uniform vec4 uR80w;
float wx80h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wx80n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(wx80h(i), wx80h(i + vec2(1.0, 0.0)), f.x), mix(wx80h(i + vec2(0.0, 1.0)), wx80h(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
function injectWet(sh, kU) {
  if (sh.fragmentShader.includes('uWxWet')) return;
  const tok = WET_TOKENS.find((t) => sh.fragmentShader.includes(t));
  if (!tok) return;
  sh.uniforms.uWxWet = WX_UNIFORMS.uWxWet;
  sh.uniforms.uWxSheen = WX_UNIFORMS.uWxSheen;
  sh.uniforms.uWxK = kU;
  sh.uniforms.uR80w = WX_UNIFORMS.uR80;
  sh.fragmentShader = 'uniform float uWxWet; uniform float uWxK; uniform vec3 uWxSheen;\n' + WET80_HEAD + sh.fragmentShader.replace(tok, wetGLSL() + tok);
}
const HARD = /bark|trunk|rock|stone|log|stump|snag|wood|root|boulder|plank|post|anvil|forge|barrel|crate|tent|canvas/i;
const SOFT = /leaf|leaves|crown|fern|frond|grass|meadow|tussock|turf|undergrowth|bush|sapling|needle|clump|blade|litter|moss|straw/i;
const kOfName = (m) => {
  const W = WEATHER.wetSurf, n = m.name || '';
  if (HARD.test(n)) return W.hard;
  if (SOFT.test(n)) return W.soft;
  return W.other;
};
export function wetMaterials(root) {
  const seen = new Set();
  let n = 0;
  const visit = (m) => {
    if (!m || seen.has(m)) return;
    seen.add(m);
    if (!m.isMeshStandardMaterial || m.userData?.noWx || m.userData?.wx27) return;
    const k = kOfName(m);
    if (k <= 0) return;
    const orig = m.onBeforeCompile;
    const ownKey = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
    const kU = { value: k };
    m.onBeforeCompile = function (sh, r) { orig.call(this, sh, r); injectWet(sh, kU); };
    m.customProgramCacheKey = function () { return (ownKey ? ownKey.call(this) : orig.toString()) + '|wet1'; };
    m.needsUpdate = true; (m.userData || (m.userData = {})).wx27 = true;
    n++;
  };
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) visit(m);
    if (o.userData?.mat) for (const m of [o.userData.mat].flat()) visit(m);
  });
  return n;
}
export function makeRain(scene) {
  const R = WEATHER.rainFx, S = R.splash;
  const n = R.count;
  const seed = new Float32Array(n * 8), end = new Float32Array(n * 2), pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const s = [H(i * 3.1 + 1), H(i * 5.7 + 2), H(i * 7.3 + 3), H(i * 11.9 + 4)];
    seed.set(s, i * 8); seed.set(s, i * 8 + 4);
    end[i * 2] = 0; end[i * 2 + 1] = 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const u = {
    uCam: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(...R.box) }, uTime: { value: 0 }, uK: { value: 0 },
    uSpeed: { value: R.speed }, uLen: { value: R.len }, uWind: { value: new THREE.Vector2(...R.wind) },
    uColor: { value: new THREE.Vector3(...R.color) }, uAlpha: { value: R.alpha },
  };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: u,
    vertexShader: `attribute vec4 aSeed; attribute float aEnd;
      uniform vec3 uCam, uBox; uniform float uTime, uK, uSpeed, uLen; uniform vec2 uWind;
      varying float vA;
      void main() {
        vA = 0.0;
        if (aSeed.w >= uK) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } // density: drops past uK are off
        float sp = uSpeed * (0.85 + 0.3 * fract(aSeed.w * 7.31));
        vec3 vel = vec3(uWind.x, -sp, uWind.y);
        // world-anchored drops, wrapped into the box round the camera (walking does not drag the rain along)
        vec3 p = aSeed.xyz * uBox + vel * uTime;
        p = uCam + mod(p - uCam + 0.5 * uBox, uBox) - 0.5 * uBox;
        p -= vel / sp * uLen * (0.75 + 0.5 * fract(aSeed.w * 3.7)) * aEnd; // the tail trails up the fall line
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        vA = smoothstep(0.6, 2.2, d) * (1.0 - smoothstep(uBox.x * 0.25, uBox.x * 0.5, length(p.xz - uCam.xz))) * (1.0 - 0.75 * aEnd);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uAlpha; varying float vA;
      void main() {
        gl_FragColor = vec4(uColor, uAlpha * vA);
        #include <colorspace_fragment>
      }`,
  });
  mat.customProgramCacheKey = () => 'rainStreak1';
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false; lines.renderOrder = 5; lines.visible = true;
  scene.add(lines); lines.userData.air330 = true;
  const SC = Math.max(S.count, RAIN80.splash.count);
  const sp = new Float32Array(SC * 3), ph = new Float32Array(SC * 4), last = new Float32Array(SC);
  for (let i = 0; i < SC; i++) { ph[i * 4] = H(i * 2.3 + 9); ph[i * 4 + 1] = 0.7 + 0.6 * H(i * 4.1 + 5); ph[i * 4 + 2] = H(i * 6.7 + 1); ph[i * 4 + 3] = i; last[i] = 1; }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sgeo.setAttribute('aPh', new THREE.BufferAttribute(ph, 4));
  const su = { uTime: { value: 0 }, uK: { value: 0 }, uSize: { value: S.size }, uScale: { value: 500 }, uRate: { value: S.rate },
    uColor: { value: new THREE.Vector3(...R.color) }, uAlpha: { value: S.alpha }, uN: { value: S.count }, uCrown: { value: 0 } };
  const smat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: su,
    vertexShader: `attribute vec4 aPh; uniform float uTime, uK, uSize, uScale, uRate, uN, uCrown; varying float vA; varying float vAge;
      void main() {
        float age = fract(uTime * uRate + aPh.x);
        vAge = age;
        vA = (1.0 - age) * step(aPh.z, uK) * step(aPh.w, uN - 0.5);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // (big pass 80) crowned: the sprite starts larger so the droplets have room to jump
        float grow = uCrown > 0.5 ? max(0.35 + 1.65 * age, 1.2) : 0.35 + 1.65 * age;
        gl_PointSize = uSize * grow * aPh.y * uScale / max(-mv.z, 0.5);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uColor; uniform float uAlpha, uCrown; varying float vA; varying float vAge;
      void main() {
        vec2 q0 = gl_PointCoord * 2.0 - 1.0;
        vec2 q = q0; q.y *= 2.2; // a flat ring seen from the side
        float r = length(q);
        float ring = smoothstep(0.55, 0.8, r) * (1.0 - smoothstep(0.8, 1.0, r));
        float dot0 = (1.0 - smoothstep(0.0, 0.45, r)) * (1.0 - smoothstep(0.0, 0.3, vAge));
        float a = max(ring, dot0);
        // (big pass 80) the crown: five droplets thrown up and out, falling back by a third of the ring's life
        if (uCrown > 0.5 && vAge < 0.33) {
          float s = vAge / 0.33;
          for (int i = 0; i < 5; i++) {
            float fi = float(i) - 2.0;
            vec2 c = vec2(fi * 0.2 * (0.3 + s), -3.2 * s * (1.0 - s) * (0.9 - abs(fi) * 0.15));
            a = max(a, (1.0 - smoothstep(0.05, 0.11, length(q0 - c))) * (1.0 - s * 0.5));
          }
        }
        a *= vA * uAlpha;
        if (a < 0.004) discard;
        gl_FragColor = vec4(uColor, min(a, 1.0));
        #include <colorspace_fragment>
      }`,
  });
  smat.customProgramCacheKey = () => 'rainSplash1';
  const pts = new THREE.Points(sgeo, smat);
  pts.frustumCulled = false; pts.renderOrder = 5;
  scene.add(pts); pts.userData.air330 = true;
  const r80 = makeRain80(scene);
  return {
    lines, pts, r80,
    update(time, k, cam, around, floor, viewH) {
      const on = k > 0.005;
      const r8 = RAIN80.on && on ? 1 : 0;
      lines.visible = on && !r8;
      pts.visible = on;
      r80.update(time, on ? k : 0, cam, floor, viewH);
      if (!on) return;
      const t = time % 1000;
      u.uTime.value = t; u.uK.value = k; u.uCam.value.copy(cam.position);
      const SR = r8 ? RAIN80.splash : S, rate = r8 ? RAIN80.splash.rate : S.rate, n = r8 ? RAIN80.splash.count : S.count;
      su.uTime.value = t; su.uK.value = k; su.uRate.value = rate; su.uN.value = n; su.uCrown.value = r8;
      su.uAlpha.value = r8 ? RAIN80.splash.alpha : S.alpha;
      su.uScale.value = viewH / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));
      let moved = false;
      for (let i = 0; i < n; i++) {
        const age = ((t * rate + ph[i * 4]) % 1 + 1) % 1;
        if (age < last[i]) {
          const a = Math.random() * Math.PI * 2, rr = SR.radius * Math.sqrt(Math.random());
          const x = around.x + Math.cos(a) * rr, z = around.z + Math.sin(a) * rr;
          sp[i * 3] = x; sp[i * 3 + 1] = floor(x, z) + 0.02; sp[i * 3 + 2] = z;
          moved = true;
        }
        last[i] = age;
      }
      if (moved) sgeo.attributes.position.needsUpdate = true;
    },
  };
}
const r80Rand = (a, b) => a + (b - a) * Math.random();
let R80_STATE = null;
function makeRain80(scene) {
  const R8 = RAIN80, S8 = R8.streak, D8 = R8.drip, V8 = R8.veil;
  const nS = S8.count, nD = D8.count, nAll = nS + nD;
  const ig = new THREE.InstancedBufferGeometry();
  ig.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0]), 3));
  ig.setIndex([0, 2, 1, 1, 2, 3]);
  const iSeed = new Float32Array(nAll * 4), iKind = new Float32Array(nAll);
  for (let i = 0; i < nAll; i++) {
    iSeed[i * 4] = H(i * 1.37 + 11); iSeed[i * 4 + 1] = H(i * 2.71 + 13); iSeed[i * 4 + 2] = H(i * 3.97 + 17); iSeed[i * 4 + 3] = H(i * 5.23 + 19);
    iKind[i] = i >= nS ? 2 : (H(i * 1.9 + 7) < S8.near ? 0 : 1);
  }
  ig.setAttribute('aSeed', new THREE.InstancedBufferAttribute(iSeed, 4));
  ig.setAttribute('aKind', new THREE.InstancedBufferAttribute(iKind, 1));
  ig.instanceCount = nAll;
  const u = {
    uCam: { value: new THREE.Vector3() }, uBoxN: { value: new THREE.Vector3(...S8.boxN) }, uBoxF: { value: new THREE.Vector3(...S8.boxF) },
    uVel: { value: new THREE.Vector3(0, -S8.speed, 0) }, uDrift: { value: new THREE.Vector2() }, uFall: { value: 0 },
    uK: { value: 0 }, uLen: { value: S8.len }, uWidth: { value: S8.width }, uPx: { value: 0.001 }, uTime: { value: 0 },
    uGround: { value: 0 }, uDripK: { value: 0 }, uDrip: { value: new THREE.Vector4(D8.radius, D8.height[0], D8.height[1], D8.width) },
    uDripPer: { value: new THREE.Vector2(...D8.period) }, uAlpha: { value: new THREE.Vector3(S8.alpha[0], S8.alpha[1], D8.alpha) },
    uCol: { value: new THREE.Vector3(0.6, 0.64, 0.66) },
  };
  const hide = 'gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;';
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: u,
    vertexShader: `attribute vec4 aSeed; attribute float aKind;
      uniform vec3 uCam, uBoxN, uBoxF, uVel, uAlpha; uniform vec2 uDrift, uDripPer; uniform vec4 uDrip;
      uniform float uFall, uK, uLen, uWidth, uPx, uTime, uGround, uDripK;
      varying vec2 vQ; varying float vA;
      void main() {
        vA = 0.0; vQ = position.xy;
        float h5 = fract(aSeed.w * 7.31), h6 = fract(aSeed.w * 3.7);
        vec3 head, dir; float len, wid, alpha, boxR;
        if (aKind < 1.5) {
          if (fract(aSeed.w * 13.37 + aSeed.x * 0.5) >= uK) { ${hide} } // density
          vec3 box = aKind < 0.5 ? uBoxN : uBoxF;
          float spf = 0.85 + 0.3 * h5, dr = 0.9 + 0.2 * h6;
          // world-anchored, wrapped into the box round the camera (the fall and the wind drift are integrated on
          // the CPU, so a gust slants the rain without the drops jumping)
          vec3 p = aSeed.xyz * box + vec3(uDrift.x * dr, -uFall * spf, uDrift.y * dr);
          head = uCam + mod(p - uCam + 0.5 * box, box) - 0.5 * box;
          dir = normalize(vec3(uVel.x * dr, uVel.y * spf, uVel.z * dr));
          len = uLen * (0.7 + 0.6 * h6) * spf;
          wid = uWidth * (0.7 + 0.6 * h5);
          alpha = aKind < 0.5 ? uAlpha.x : uAlpha.y;
          boxR = box.x * 0.5;
        } else {
          // drips from the crowns: each falls on its own clock from crown height, world-anchored round the camera
          if (aSeed.w >= uDripK) { ${hide} }
          vec2 b2 = vec2(uDrip.x * 2.0);
          vec2 xz = uCam.xz + mod(aSeed.xz * b2 - uCam.xz + 0.5 * b2, b2) - 0.5 * b2;
          float per = mix(uDripPer.x, uDripPer.y, h5), H0 = mix(uDrip.y, uDrip.z, aSeed.y);
          float tf = sqrt(2.0 * H0 / 9.8), tt = fract(uTime / per + h6) * per;
          if (tt > tf) { ${hide} }
          head = vec3(xz.x, uGround + H0 - 4.9 * tt * tt, xz.y);
          float vv = 9.8 * tt;
          dir = normalize(vec3(uVel.x * 0.15, -max(vv, 0.4), uVel.z * 0.15));
          len = 0.025 + vv * 0.02;
          wid = uDrip.w;
          alpha = uAlpha.z * smoothstep(0.0, 0.15, tt);
          boxR = uDrip.x;
        }
        vec3 pos = head - dir * len * position.y;
        vec3 toC = uCam - pos;
        float d = max(length(toC), 1e-3);
        vec3 side = normalize(cross(dir, toC / d) + vec3(1e-5, 0.0, 0.0));
        float w = max(wid, d * uPx * 1.1); // never thinner than a pixel: fainter instead
        alpha *= wid / w;
        pos += side * position.x * w * 0.5;
        vec4 mv = viewMatrix * vec4(pos, 1.0);
        vA = alpha * smoothstep(${S8.nearFade[0].toFixed(2)}, ${S8.nearFade[1].toFixed(2)}, -mv.z) * (1.0 - smoothstep(boxR * 0.6, boxR, length(head.xz - uCam.xz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `uniform vec3 uCol; varying vec2 vQ; varying float vA;
      void main() {
        float a = vA * (1.0 - vQ.x * vQ.x) * smoothstep(0.0, 0.18, vQ.y) * (1.0 - smoothstep(0.6, 1.0, vQ.y));
        if (a < 0.003) discard;
        gl_FragColor = vec4(uCol, a);
        #include <colorspace_fragment>
      }`,
  });
  mat.customProgramCacheKey = () => 'rain80Streak1';
  const streaks = new THREE.Mesh(ig, mat);
  streaks.frustumCulled = false; streaks.renderOrder = 5; streaks.visible = true;
  scene.add(streaks); streaks.userData.air330 = true;
  const nV = V8.count + V8.clouds;
  const vg = new THREE.InstancedBufferGeometry();
  vg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]), 3));
  vg.setIndex([0, 2, 1, 1, 2, 3]);
  const aV = new Float32Array(nV * 4), aVt = new Float32Array(nV);
  for (let i = 0; i < nV; i++) {
    const cl = i >= V8.count;
    aV[i * 4] = (i + H(i * 3.3 + 1) * 0.8) / (cl ? V8.clouds : V8.count) * Math.PI * 2 + (cl ? 0.7 : 0);
    aV[i * 4 + 1] = cl ? 16 + 26 * H(i * 4.4 + 2) : V8.dist[0] + (V8.dist[1] - V8.dist[0]) * H(i * 5.5 + 3);
    aV[i * 4 + 2] = cl ? V8.cloudSize[0] * (0.7 + 0.6 * H(i * 6.6 + 4)) : V8.width[0] + (V8.width[1] - V8.width[0]) * H(i * 7.7 + 5);
    aV[i * 4 + 3] = H(i * 8.8 + 6);
    aVt[i] = cl ? 1 : 0;
  }
  vg.setAttribute('aV', new THREE.InstancedBufferAttribute(aV, 4));
  vg.setAttribute('aVt', new THREE.InstancedBufferAttribute(aVt, 1));
  vg.instanceCount = nV;
  const vu = {
    uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uGround: { value: 0 }, uK: { value: 0 }, uGust: { value: 0 },
    uVeilCol: { value: new THREE.Vector3() }, uCloudCol: { value: new THREE.Vector3() }, uWindS: { value: new THREE.Vector2() },
    uShape: { value: new THREE.Vector4(V8.height, V8.cloudH[0], V8.cloudH[1], V8.cloudSize[1]) },
    uAlphaV: { value: new THREE.Vector2(V8.alpha, V8.cloudAlpha) },
  };
  const vmat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: vu,
    vertexShader: `attribute vec4 aV; attribute float aVt;
      uniform vec3 uCam; uniform float uTime, uGround, uGust; uniform vec4 uShape;
      varying vec2 vUv; varying float vA; varying float vT; varying float vSeed;
      void main() {
        float ang = aV.x + uTime * ${V8.orbit.toFixed(4)} * (0.6 + 0.8 * aV.w) * (aV.w > 0.5 ? 1.0 : -1.0);
        vec2 f = vec2(cos(ang), sin(ang));
        vec2 c = uCam.xz + f * aV.y, r = vec2(-f.y, f.x);
        vT = aVt; vSeed = aV.w; vUv = vec2(position.x + 0.5, position.y);
        float h = aVt < 0.5 ? uShape.x : uShape.w;
        float y0 = aVt < 0.5 ? uGround - 4.0 : uGround + mix(uShape.y, uShape.z, aV.w);
        vec3 pos = vec3(c.x + r.x * position.x * aV.z, y0 + position.y * h, c.y + r.y * position.x * aV.z);
        // each sheet comes and goes on its own slow clock; a gust thickens them all
        float env = smoothstep(0.25, 0.8, 0.5 + 0.5 * sin(uTime * (0.045 + 0.05 * aV.w) + aV.w * 23.0));
        vA = aVt < 0.5 ? env * (0.55 + 0.45 * uGust) + 0.15 * uGust : 0.6 + 0.4 * env;
        gl_Position = projectionMatrix * viewMatrix * vec4(pos, 1.0);
      }`,
    fragmentShader: `uniform vec3 uVeilCol, uCloudCol; uniform float uTime, uK; uniform vec2 uAlphaV, uWindS;
      varying vec2 vUv; varying float vA; varying float vT; varying float vSeed;
      float vh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(vh(i), vh(i + vec2(1.0, 0.0)), f.x), mix(vh(i + vec2(0.0, 1.0)), vh(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() {
        float a; vec3 col;
        if (vT < 0.5) {
          // a sheet of rain: soft sides, rooted in the ground haze, thinning upward, curtains of streaks falling
          float u = vUv.x;
          float edge = smoothstep(0.0, 0.3, u) * (1.0 - smoothstep(0.7, 1.0, u)) * smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
          float n = vn(vec2(u * 5.0 + vSeed * 31.0 + uTime * uWindS.x, vUv.y * 0.8 + uTime * 0.04)) * 0.6
            + vn(vec2(u * 13.0 + vSeed * 17.0, vUv.y * 2.0 + uTime * 0.9)) * 0.25 + vn(vec2(u * 70.0, vUv.y * 6.0 + uTime * 3.5)) * 0.15;
          a = uAlphaV.x * edge * smoothstep(0.3, 0.75, n) * vA;
          col = uVeilCol;
        } else {
          // a low cloud wisp drifting through the crowns: ragged, thin
          vec2 q = vUv * 2.0 - 1.0;
          float e = 1.0 - smoothstep(0.35, 1.0, length(q * vec2(1.0, 1.25)));
          float n = vn(vec2(vUv.x * 6.0 + uTime * 0.05 + vSeed * 9.0, vUv.y * 2.0)) * 0.65 + vn(vec2(vUv.x * 17.0 - uTime * 0.08, vUv.y * 5.0 + vSeed * 3.0)) * 0.35;
          a = uAlphaV.y * e * smoothstep(0.35, 0.8, n) * vA;
          col = uCloudCol;
        }
        a *= uK;
        if (a < 0.003) discard;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
  });
  vmat.customProgramCacheKey = () => 'rain80Veil1';
  const veils = new THREE.Mesh(vg, vmat);
  veils.frustumCulled = false; veils.renderOrder = 4; veils.visible = true;
  scene.add(veils); veils.userData.air330 = true;
  let sunL = null;
  scene.traverse((o) => { if (!sunL && o.isDirectionalLight) sunL = o; });
  const st = { last: -1, fall: 0, drift: [0, 0], gust: 0, next: r80Rand(...R8.thunder.first), flashT: -1, pulses: [], flash: 0, flashes: 0, k: 0 };
  const FL = SKY49_UNIFORMS.uS49Flash.value, U80 = WX_UNIFORMS.uR80.value, P80 = WX_UNIFORMS.uR80P.value, Q80 = WX_UNIFORMS.uR80Q.value;
  const COOL = new THREE.Vector3();
  const off = () => {
    streaks.visible = veils.visible = false;
    U80.set(0, U80.y, 0, 0); P80.set(0, 0, 0, 0); Q80.x = 0; FL.x = 0;
  };
  R80_STATE = st;
  return {
    streaks, veils, state: st,
    update(time, k, cam, floor, viewH) {
      const dt = st.last < 0 ? 0 : Math.min(0.1, Math.max(0, time - st.last));
      st.last = time;
      const L = R80_LIVE && R80_LIVE.rain80;
      const kk = RAIN80.on && L ? L.k * k : 0;
      st.k = kk;
      if (kk < 0.005) { off(); return; }
      const t = time % 1000;
      const w56 = typeof window !== 'undefined' ? window.__wind56 : null;
      const dir = w56 && w56.dir ? w56.dir : [0.8, 0.6];
      const g = w56 ? Math.min(1, Math.max(0, Number(w56.gustCam) || 0)) : 0.5 + 0.5 * Math.sin(time * 0.3);
      st.gust += (g - st.gust) * (1 - Math.exp(-dt * 1.5));
      const ws = S8.wind[0] + S8.wind[1] * st.gust;
      st.fall = (st.fall + S8.speed * dt) % 4000;
      st.drift[0] = (st.drift[0] + dir[0] * ws * dt) % 4000; st.drift[1] = (st.drift[1] + dir[1] * ws * dt) % 4000;
      const gy = floor(cam.position.x, cam.position.z);
      streaks.visible = true;
      u.uCam.value.copy(cam.position); u.uTime.value = t; u.uFall.value = st.fall; u.uDrift.value.set(st.drift[0], st.drift[1]);
      u.uVel.value.set(dir[0] * ws, -S8.speed, dir[1] * ws);
      u.uK.value = kk * (1 - S8.gust + S8.gust * st.gust);
      u.uDripK.value = kk * L.drip;
      u.uGround.value = gy;
      u.uPx.value = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / Math.max(1, viewH);
      const fog = scene.fog ? scene.fog.color : null;
      if (fog) u.uCol.value.set(fog.r, fog.g, fog.b).multiplyScalar(S8.lit);
      if (sunL) u.uCol.value.add(COOL.set(sunL.color.r, sunL.color.g, sunL.color.b).multiplyScalar(sunL.intensity * S8.sun));
      veils.visible = L.veil > 0.01;
      vu.uCam.value.copy(cam.position); vu.uTime.value = t; vu.uGround.value = gy; vu.uK.value = kk * L.veil; vu.uGust.value = st.gust;
      vu.uWindS.value.set(0.02 + 0.03 * st.gust, 0);
      if (fog) { vu.uVeilCol.value.set(fog.r, fog.g, fog.b).multiplyScalar(V8.dark); vu.uCloudCol.value.set(fog.r, fog.g, fog.b).multiplyScalar(V8.cloudLit); }
      if (L.thunder > 0.01) {
        st.next -= dt * L.thunder;
        if (st.next <= 0) {
          st.next = r80Rand(...R8.thunder.every);
          const a = Math.random() * Math.PI * 2, dist = r80Rand(...R8.thunder.dist), amp = 0.55 + 0.45 * Math.random();
          FL.y = Math.cos(a); FL.z = Math.sin(a);
          st.flashT = 0; st.flashes++;
          st.pulses = [[0, amp]];
          const np = 1 + Math.floor(Math.random() * 3);
          for (let i = 0; i < np; i++) st.pulses.push([0.08 + Math.random() * 0.45, amp * (0.4 + 0.6 * Math.random())]);
          if (typeof window !== 'undefined') {
            const q = (window.__rain80q = window.__rain80q || []);
            if (q.length < 4) q.push({ at: (typeof performance !== 'undefined' ? performance.now() : 0) + dist / 343 * 1000, dist, az: a, amp });
          }
        }
      }
      let fl = 0;
      if (st.flashT >= 0) {
        st.flashT += dt;
        for (const [t0, a] of st.pulses) if (st.flashT >= t0) fl += a * Math.exp(-(st.flashT - t0) / 0.075);
        if (st.flashT > 1.2) st.flashT = -1;
      }
      st.flash = fl;
      FL.x = fl * R8.thunder.sky * kk;
      U80.set(kk, t, kk, kk);
      P80.set(L.contrast * kk, L.mist * kk, fl * R8.thunder.scene * kk, L.cool * kk);
      Q80.set(L.dark * kk, R8.mistFrom, 0, 0);
    },
  };
}
export function setRain80(v) {
  RAIN80.on = v ? 1 : 0;
  return RAIN80.on;
}
if (typeof window !== 'undefined') {
  const fn = (v) => (v === undefined ? { on: RAIN80.on, k: R80_LIVE ? R80_LIVE.rain80 : null } : setRain80(v));
  fn.cfg = RAIN80;
  fn.flash = () => { if (R80_STATE) R80_STATE.next = 0; return !!R80_STATE; };
  fn.state = () => R80_STATE;
  window.__rain80 = fn;
}
