import * as THREE from 'three';
import { PHONE362 } from './phone362.js';
import { LOAD381, mote381 } from './load381.js';
export const HDR_ADD = 2.2;
export function hdrAdd(m, k = HDR_ADD) {
  m.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
    gl_FragColor.rgb *= ${k.toFixed(2)};`); };
  m.customProgramCacheKey = () => 'hdrAdd' + k;
  return m;
}
export const SLASH = {
  trail: {
    smearMin: 0.12, smearMax: 0.2,
    width: 0.5,
    chargeWidth: 0.6,
    darkCol: 0x1c1a18,
    darkAlpha: 0.55,
    tipCol: 0xd9dde2,
    tipAlpha: 0.75,
    edgeGain: 1.5,
    edgeWidth: 1.6,
  },
  hitstop: { min: 0.06, mid: 0.09, max: 0.12, killAdd: 0.12 },
  cam: {
    push: 0.22,
    kick: 0.12,
    rise: 0.03,
    ret: 9,
    trauma: 0.32, traumaCharge: 0.5,
    shake: 1.0,
    fov: -1.2, fovCharge: -2.0,
  },
  gore: {
    blood: 12, bloodCharge: 16, bloodSpeed: 5.5,
    mist: 2, mistCharge: 3,
    hair: 6, hairCharge: 8,
    quill: 2, quillCharge: 5,
    spark: 0.35,
    decalChance: 0.35,
    decalLife: 12,
  },
  post: {
    vignette: 0.35, vignetteCharge: 0.3,
    contrast: 0.12, contrastCharge: 0.14,
    rise: 0.025, decay: 7,
  },
  beast: {
    jolt: 1.6,
    shudder: 1.4,
    flash: 0.045,
    push: 1.3,
  },
  audio: { whoosh: 1.0, hit: 1.0 },
};
export const IMPACT = {
  stop: {
    light: 0.05, full: 0.11,
    curve: 1.3,
    release: 0.07,
    releaseScale: 0.3,
  },
  gush: {
    blood: 8, bloodCharge: 16, speed: 6.5, speedCharge: 3.5,
    hair: 3, hairCharge: 6,
    dust: 2, dustCharge: 4,
    lift: 0.35,
  },
  smear: {
    len: 0.55, lenCharge: 0.95,
    width: 0.22, widthCharge: 0.2,
    grow: 0.18,
    life: 8,
    opacity: 0.8,
    minCharge: 0,
  },
  cam: { drop: 0.035, dropCharge: 0.06 },
  sound: { release: 1.0 },
};
export function impactStop(charge) {
  const S = IMPACT.stop, c = Math.max(0, Math.min(1, charge));
  return S.light + (S.full - S.light) * Math.pow(c, S.curve);
}
export const KILL = {
  slowmo: { len: 0.7, scale: 0.3, hold: 0.3 },
  cam: {
    rise: 0.35,
    hold: 1.3,
    ret: 1.8,
    orbit: 0.32,
    pull: 0.8,
    look: 0.4,
  },
  post: { hold: 0.35, decay: 3.2, vignette: 0.12, contrast: 0.05 },
  fall: {
    dust: 22, dustSize: 1.5, dustSpeed: 2.6,
    kick: 10,
    clods: 6,
    shake: 0.42,
    kneelDust: 6,
    breath: 3,
  },
};
const PRESETS = {
  spark: { color: 0xffb04a, look: 'glow', gravity: -14, size: 0.09, life: 0.35, stretch: 0.05 },
  ember: { color: 0xff6a1a, look: 'glow', gravity: 2, size: 0.08, life: 0.9, stretch: 0.015 },
  chip: { color: 0x3a2016, look: 'shard', gravity: -16, size: 0.11, life: 0.6 },
  dust: { color: 0x8a7458, look: 'puff', gravity: 0.6, size: 0.5, life: 0.8, grow: 2.2 },
  sand283: { color: 0xd2b68a, look: 'puff', gravity: 0.4, size: 0.55, life: 1.0, grow: 2.4 },
  grain283: { color: 0xc4a274, look: 'shard', gravity: -14, size: 0.06, life: 0.8 },
  leaf: { color: 0x4f6a2a, look: 'flake', gravity: -2, size: 0.09, life: 1.2 },
  fleck: { color: 0x241811, look: 'flake', gravity: -11, size: 0.07, life: 0.42 },
  breath: { color: 0xd8d4cc, look: 'puff', gravity: 0.3, size: 0.2, life: 0.9, grow: 2.0 },
  slump: { color: 0x7a664c, look: 'puff', gravity: 0.15, size: 0.75, life: 2.0, grow: 3.0 },
  blood: { color: 0x84140e, look: 'streak', gravity: -13, size: 0.1, life: 0.8, stretch: 0.05, stain: true },
  drip: { color: 0x5a0b07, look: 'streak', gravity: -13, size: 0.06, life: 1.1, stretch: 0.04, soak: true },
  bladeDrip: { color: 0x4a0905, look: 'streak', gravity: -12, size: 0.035, life: 1.6, stretch: 0.03, soak: true, spot: 0.07 },
  bladeFlick: { color: 0x560a06, look: 'streak', gravity: -11, size: 0.04, life: 1.0, stretch: 0.05, soak: true, spot: 0.09 },
  mist: { color: 0x6a120c, look: 'puff', gravity: -0.6, size: 0.42, life: 0.45, grow: 2.6 },
  hair: { color: 0x2e2016, look: 'strand', gravity: -4.5, size: 0.11, life: 0.95 },
  quill: { color: 0x7a6650, look: 'shard', gravity: -17, size: 0.14, life: 0.85 },
  clod: { color: 0x3b2a1c, look: 'shard', gravity: -15, size: 0.11, life: 0.9 },
  snort: { color: 0xe8e4dc, look: 'puff', gravity: 0.35, size: 0.3, life: 1.1, grow: 2.6 },
  steam: { color: 0xe9ecee, look: 'puff', gravity: 1.6, size: 0.34, life: 1.5, grow: 3.4 },
  smoke286: { color: 0x0d0c0b, look: 'puff', gravity: 1.2, size: 0.3, life: 2.0, grow: 3.2, wind: 0.5 },
  splinter: { color: 0x9a7a52, look: 'shard', gravity: -13, size: 0.15, life: 1.2 },
  grit: { color: 0x8e8a82, look: 'shard', gravity: -16, size: 0.08, life: 0.75 },
  mud: { color: 0x2a1d12, look: 'streak', gravity: -12, size: 0.075, life: 0.75, stretch: 0.045 },
  vapour: { color: 0xc2c6ca, look: 'puff', gravity: 0.22, size: 0.15, life: 1.35, grow: 3.6, wind: 1.1 },
  foam: { color: 0xf2efe6, look: 'streak', gravity: -5, size: 0.04, life: 0.6, stretch: 0.03, soak: true },
  saliva: { color: 0xd8d6cc, look: 'streak', gravity: -9, size: 0.04, life: 0.7, stretch: 0.07, soak: true },
  drool: { color: 0xcfcbbf, look: 'streak', gravity: -5, size: 0.03, life: 1.2, stretch: 0.05, soak: true },
  turf: { color: 0x56642c, look: 'strand', gravity: -9, size: 0.2, life: 1.3 },
  wake: { color: 0x9e8a68, look: 'puff', gravity: 0.18, size: 0.8, life: 2.1, grow: 3.4 },
  fallLeaf: { color: 0x58702a, look: 'flake', gravity: -1.1, size: 0.12, life: 3.4 },
  spray: { color: 0xdfe4e2, look: 'streak', gravity: -9.5, size: 0.075, life: 0.7, stretch: 0.06, soak: true },
  bubble333: { color: 0xdfeceb, look: 'streak', gravity: 0, size: 0.045, life: 0.9, stretch: 0.03 },
  ichor: { color: 0x2b2a1c, look: 'streak', gravity: -12, size: 0.085, life: 0.7, stretch: 0.05, soak: true },
  bearHair: { color: 0x22170f, look: 'strand', gravity: -3.2, size: 0.17, life: 1.25 },
  whiteFur: { color: 0xd6d0c2, look: 'strand', gravity: -2.4, size: 0.14, life: 1.4 },
  feather: { color: 0x4e3b29, look: 'flake', gravity: -0.9, size: 0.24, life: 2.4 },
  down: { color: 0xe6e0d2, look: 'flake', gravity: -0.5, size: 0.1, life: 2.2 },
  scale: { color: 0x47533a, look: 'shard', gravity: -15, size: 0.13, life: 0.95 },
  slime: { color: 0x8e9a52, look: 'streak', gravity: -10, size: 0.085, life: 0.85, stretch: 0.07, soak: true },
  wart: { color: 0x3f4126, look: 'flake', gravity: -11, size: 0.1, life: 0.6 },
  deerHair: { color: 0x6a4a2e, look: 'strand', gravity: -3.8, size: 0.13, life: 1.1 },
  moss: { color: 0x4e6a2a, look: 'flake', gravity: -2.6, size: 0.085, life: 1.4 },
  antlerChip: { color: 0xb5a684, look: 'shard', gravity: -15, size: 0.11, life: 0.8 },
  antlerChunk: { color: 0xb09e7a, look: 'shard', gravity: -13, size: 0.5, life: 1.9 },
};
export const PERF96 = { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('perf96') === '0'),
  thin: 0.6, minN: 3, maxAlpha: 1.6, fade: [0.45, 1.5], fadeS: 0.25, maxScreen: 0.55 };
if (typeof window !== 'undefined') window.__perf96fx = PERF96;
const WIND75_DIR = [0.8, 0.6];
const WIND75_CALM = 0.22;
export const DUST104 = { on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('dust104') === '0'),
  sparkW: 0.3, emberW: 0.45, minAsp: 3.2, lift: 0.28, ground: 0.18, groundS: 0.3, tintVar: 0.26, opacity: 0.95,
  wrap: 0.6, fwd: 2.6, emissive: 0.05 };
if (typeof window !== 'undefined') window.__dust104 = DUST104;
const DUST104_TINT = { dust: 0x7a6853, slump: 0x6a5947, wake: 0x7c6b57 };
function noiseTexture104() {
  const S = 128, data = new Uint8Array(S * S * 4);
  let sd = 104; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const grids = [];
  for (const cells of [4, 8, 16, 32, 64]) { const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = rn(); grids.push({ cells, g }); }
  const vn = (gr, x, y) => {
    const c = gr.cells, fx = x * c, fy = y * c, x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const a = gr.g[(y0 % c) * c + (x0 % c)], b = gr.g[(y0 % c) * c + ((x0 + 1) % c)];
    const d = gr.g[((y0 + 1) % c) * c + (x0 % c)], e = gr.g[((y0 + 1) % c) * c + ((x0 + 1) % c)];
    return (a + (b - a) * sx) * (1 - sy) + (d + (e - d) * sx) * sy;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    const r = vn(grids[0], u, v) * 0.5 + vn(grids[1], u, v) * 0.27 + vn(grids[2], u, v) * 0.15 + vn(grids[3], u, v) * 0.08;
    const g = vn(grids[1], u, v) * 0.5 + vn(grids[2], u, v) * 0.3 + vn(grids[4], u, v) * 0.2;
    const i = (y * S + x) * 4;
    data[i] = Math.round(Math.min(1, Math.max(0, r)) * 255); data[i + 1] = Math.round(Math.min(1, Math.max(0, g)) * 255);
    data[i + 2] = 0; data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
function sparkTexture104() {
  const W = 16, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const v = 1 - (y + 0.5) / H;
    const along = v < 0.82 ? Math.pow(v / 0.82, 1.6) : Math.pow(Math.max(0, (1 - v) / 0.18), 0.7);
    for (let x = 0; x < W; x++) {
      const u = ((x + 0.5) / W) * 2 - 1, cross = Math.exp(-u * u * 9);
      const a = Math.min(1, along * cross), i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function flakeTexture104() {
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  let sd = 31; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.fillStyle = '#fff'; g.beginPath();
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, tip = Math.pow(Math.abs(Math.cos(a)), 3) * 0.3;
    const r = S * (0.26 + tip + (rn() - 0.5) * 0.12);
    const x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r * 0.8;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
  return new THREE.CanvasTexture(c);
}
function strandTexture104() {
  const W = 16, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.beginPath();
  for (let y = 0; y <= H; y += 4) { const v = y / H, hw = (W * 0.46) * Math.pow(v, 0.7), cx = W / 2 + Math.sin((1 - v) * 1.6) * W * 0.12; g.lineTo(cx - hw, y); }
  for (let y = H; y >= 0; y -= 4) { const v = y / H, hw = (W * 0.46) * Math.pow(v, 0.7), cx = W / 2 + Math.sin((1 - v) * 1.6) * W * 0.12; g.lineTo(cx + hw, y); }
  g.closePath(); g.fill();
  return new THREE.CanvasTexture(c);
}
let _noise104 = null;
function dust104Mat(m) {
  _noise104 ??= { value: noiseTexture104() };
  const u = m.u104 = { value: new THREE.Vector4(0, 0, -1e4, 0.2) };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.u104 = u; sh.uniforms.tN104 = _noise104;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vC104; varying float vR104; varying float vW104;`).replace('#include <project_vertex>', `#include <project_vertex>
vC104 = ( modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ) ).xyz;
vR104 = max( 1e-4, 0.5 * length( modelViewMatrix[ 0 ].xyz ) );
vW104 = ( modelMatrix * vec4( transformed, 1.0 ) ).y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec4 u104; uniform sampler2D tN104;
varying vec3 vC104; varying float vR104; varying float vW104;
float d104Thin = 0.0;`).replace('#include <lights_lambert_pars_fragment>', `#include <lights_lambert_pars_fragment>
#undef RE_Direct
void RE_Direct_Dust104( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + ${DUST104.wrap.toFixed(3)} ) / ${(1 + DUST104.wrap).toFixed(3)} );
  float fwd = pow( saturate( dot( - geometryViewDir, directLight.direction ) * 0.5 + 0.5 ), 2.0 ) * ( 0.35 + 0.65 * d104Thin );
  reflectedLight.directDiffuse += directLight.color * ( dotNL + fwd * ${DUST104.fwd.toFixed(3)} ) * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct RE_Direct_Dust104`).replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
vec2 p104 = ( - vViewPosition.xy - vC104.xy ) / vR104;
float r104 = length( p104 );
float age104 = clamp( u104.y, 0.0, 1.0 );
vec2 b104 = p104 * ( 0.42 - 0.1 * age104 ) + vec2( 0.37, 0.61 ) * u104.x;
float n104 = texture2D( tN104, b104 + vec2( 0.05, 0.14 ) * age104 ).r * 0.62
  + texture2D( tN104, b104 * 2.1 + vec2( 0.23, -0.19 ) * age104 + 0.5 ).g * 0.38;
float dens104 = exp( - r104 * r104 * 2.8 ) * ( 0.5 + n104 ) - 0.06 - 0.3 * age104 * ( 1.0 - n104 );
dens104 = clamp( dens104 * 1.25, 0.0, 1.0 ) * smoothstep( 1.0, 0.6, r104 );
dens104 *= smoothstep( u104.z, u104.z + max( 0.01, u104.w ), vW104 );
d104Thin = 1.0 - dens104;
diffuseColor.a *= dens104;
diffuseColor.rgb *= mix( 0.88, 1.06, n104 );`).replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
float pw104 = max( 1e-4, 0.5 * ( abs( dFdx( p104.x ) ) + abs( dFdy( p104.y ) ) ) );
vec2 g104 = clamp( vec2( dFdx( n104 ), dFdy( n104 ) ) / pw104, vec2( -4.0 ), vec2( 4.0 ) );
normal = normalize( vec3( p104 * 0.55 - g104 * 0.14, 1.0 ) );`);
  };
  m.customProgramCacheKey = () => 'dust104';
  return m;
}
function softTexture(noise) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  if (!noise) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.3, 'rgba(255,255,255,0.7)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  } else {
    for (let i = 0; i < 7; i++) {
      const x = 32 + Math.sin(i * 2.4) * 9, y = 32 + Math.cos(i * 1.7) * 8, r = 12 + (i % 3) * 4;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.35)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class Particles {
  constructor(scene, count = 360) {
    this.items = [];
    const glow = softTexture(false), puff = softTexture(true);
    const quad = new THREE.PlaneGeometry(1, 1);
    const shard = new THREE.TetrahedronGeometry(0.6);
    this.geos = { glow: quad, puff: quad, flake: quad, shard, streak: quad, strand: quad };
    this.mats = {};
    this.onStain = null;
    this.onSpot = null;
    const D104 = DUST104.on, spark104 = D104 ? sparkTexture104() : null, flake104 = D104 ? flakeTexture104() : null;
    const strand104 = D104 ? strandTexture104() : null;
    for (const [k, p] of Object.entries(PRESETS)) {
      if (D104 && (p.look === 'glow' || p.look === 'puff' || p.look === 'flake' || p.look === 'strand')) {
        if (p.look === 'glow') this.mats[k] = hdrAdd(new THREE.MeshBasicMaterial({ color: p.color, map: spark104, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
        else if (p.look === 'flake' || p.look === 'strand') this.mats[k] = new THREE.MeshLambertMaterial({ color: p.color, side: THREE.DoubleSide, alphaMap: p.look === 'flake' ? flake104 : strand104, alphaTest: 0.5 });
        else {
          const col = DUST104_TINT[k] ?? p.color;
          this.mats[k] = dust104Mat(new THREE.MeshLambertMaterial({ color: col, transparent: true, depthWrite: false, opacity: 0.75, emissive: new THREE.Color(col).multiplyScalar(DUST104.emissive) }));
        }
        continue;
      }
      this.mats[k] = p.look === 'glow'
        ? hdrAdd(new THREE.MeshBasicMaterial({ color: p.color, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
        : p.look === 'streak'
          ? new THREE.MeshLambertMaterial({ color: p.color, map: glow, transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color(p.color).multiplyScalar(0.35) })
        : p.look === 'puff'
          ? new THREE.MeshLambertMaterial({ color: p.color, map: puff, transparent: true, depthWrite: false, opacity: 0.75, emissive: new THREE.Color(p.color).multiplyScalar(0.55), emissiveMap: puff })
          : new THREE.MeshLambertMaterial({ color: p.color, side: THREE.DoubleSide });
    }
    this._q = new THREE.Quaternion(); this._qi = new THREE.Quaternion(); this._v = new THREE.Vector3();
    this._z = new THREE.Vector3(0, 0, 1); this._qz = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(quad, this.mats.spark);
      m.visible = false;
      m.frustumCulled = false;
      scene.add(m);
      this.items.push({ mesh: m, vel: new THREE.Vector3(), life: 0, max: 1, p: PRESETS.spark });
    }
    this.next = 0;
    this.floor = () => 0;
  }
  burst(type, pos, n, { speed = 4, up = 2, spread = 1, dir = null, size = 1, alpha = 1 } = {}) {
    const p = PRESETS[type];
    if (PERF96.on && p.look === 'puff' && n >= PERF96.minN) {
      const m = Math.max(PERF96.minN, Math.round(n * PERF96.thin));
      alpha *= Math.min(PERF96.maxAlpha, n / m); n = m;
    }
    for (let i = 0; i < n; i++) {
      const it = this.items[this.next];
      this.next = (this.next + 1) % this.items.length;
      it.p = p;
      it.alpha = alpha;
      if (p.look === 'puff') {
        it.puffMats ??= {};
        let pm = it.puffMats[type];
        if (!pm) { pm = it.puffMats[type] = this.mats[type].clone(); if (this.mats[type].u104) dust104Mat(pm); }
        it.mesh.material = pm;
        if (pm.u104) {
          const b = this.mats[type], j = 1 + (Math.random() - 0.5) * DUST104.tintVar;
          pm.color.copy(b.color).multiplyScalar(j); pm.emissive.copy(b.emissive).multiplyScalar(j);
          pm.u104.value.set(Math.random() * 7.3, 0, -1e4, 0.2);
        }
        it.mesh.receiveShadow = !!pm.u104;
      } else { it.mesh.material = this.mats[type]; it.mesh.receiveShadow = false; }
      it.mesh.geometry = this.geos[p.look];
      it.spin = (Math.random() - 0.5) * 2;
      it.mesh.visible = true;
      it.mesh.layers.mask = 1;
      it.mesh.position.copy(pos);
      it.mesh.position.x += (Math.random() - 0.5) * 0.2 * spread;
      it.mesh.position.z += (Math.random() - 0.5) * 0.2 * spread;
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.8);
      it.vel.set(Math.cos(a) * s * spread, up * (0.5 + Math.random()), Math.sin(a) * s * spread);
      if (dir) it.vel.addScaledVector(dir, speed * (0.6 + Math.random() * 0.8));
      it.life = 0;
      it.max = p.life * (0.7 + Math.random() * 0.6);
      it.size = p.size * size * (0.6 + Math.random() * 0.8);
      it.mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      const s0 = it.size;
      it.s = s0;
      if (p.look === 'strand') it.mesh.scale.set(s0 * 0.14, s0, 1);
      else if (p.look === 'shard') it.mesh.scale.set(s0, s0 * 0.3, s0 * 0.7);
      else if (p.look === 'flake') it.mesh.scale.set(s0, s0 * 0.6, 1);
      else it.mesh.scale.set(s0, s0, 1);
      if (p.look === 'puff') { it.op96 = 0; it.mesh.material.opacity = 0; }
    }
  }
  update(dt) {
    let wv = 0;
    try {
      const W = typeof window !== 'undefined' ? window.__wind56 : null;
      if (W && (!W.cfg || W.cfg.on)) wv = WIND75_CALM + (Number(W.gust) || 0);
    } catch { wv = 0; }
    for (const it of this.items) {
      if (!it.mesh.visible) continue;
      it.life += dt;
      if (it.life >= it.max) { it.mesh.visible = false; continue; }
      it.vel.y += it.p.gravity * dt;
      it.vel.multiplyScalar(Math.exp(-1.5 * dt));
      it.mesh.position.addScaledVector(it.vel, dt);
      if (it.p.wind && wv > 0) {
        const w = wv * it.p.wind * Math.min(1, it.life / 0.35) * dt;
        it.mesh.position.x += WIND75_DIR[0] * w; it.mesh.position.z += WIND75_DIR[1] * w;
      }
      const k = 1 - it.life / it.max;
      const look = it.p.look;
      const s = Math.max(0.001, it.size * (look === 'puff' ? 1 + (it.p.grow - 1) * Math.sqrt(1 - k) : it.p.grow ? (1 + (it.p.grow - 1) * (1 - k)) * k : k));
      if (look === 'puff') {
        const op = 0.6 * k * k * Math.min(1, it.life * 12) * (it.alpha ?? 1);
        it.op96 = it.mesh.material.opacity = PERF96.on ? Math.min(0.95, op) : op;
      }
      it.s = s;
      const u104 = look === 'puff' ? it.mesh.material.u104 : null;
      const fy = this.floor(it.mesh.position.x, it.mesh.position.z);
      const fl = fy + 0.03 + (look === 'puff' || look === 'glow' || look === 'streak' ? s * (u104 ? DUST104.lift : 0.5) : 0);
      if (u104) {
        const uv = u104.value, gf = DUST104.ground + DUST104.groundS * s;
        uv.y = Number.isFinite(k) ? 1 - k : 0; uv.z = Number.isFinite(fy) ? fy : -1e4; uv.w = Number.isFinite(gf) ? gf : 0.2;
        if (DUST104.opacity !== 1) { it.op96 *= DUST104.opacity; it.mesh.material.opacity = it.op96; }
      }
      if (it.mesh.position.y < fl) {
        if ((it.p.stain || it.p.soak) && it.vel.y < 0) {
          it.mesh.visible = false;
          if (it.p.stain && this.onStain) this.onStain(it.mesh.position);
          if (it.p.spot && this.onSpot) this.onSpot(it.mesh.position, it.p.spot * (0.7 + Math.random() * 0.6));
          continue;
        }
        it.mesh.position.y = fl; it.vel.y *= -0.3; it.vel.x *= 0.6; it.vel.z *= 0.6;
      }
      if (look === 'glow' || look === 'puff' || look === 'streak') continue;
      if (look === 'strand') {
        it.vel.multiplyScalar(Math.exp(-3 * dt));
        it.mesh.scale.set(s * 0.14, s, 1);
        it.mesh.rotation.x += dt * 3 * it.spin; it.mesh.rotation.z += dt * 7 * it.spin;
        continue;
      }
      if (look === 'shard') {
        it.mesh.scale.set(s, s * 0.3, s * 0.7);
        it.mesh.rotation.x += dt * 9 * it.spin; it.mesh.rotation.z += dt * 5;
      } else {
        it.mesh.scale.set(s, s * 0.6, 1);
        it.mesh.rotation.x += dt * 4 * it.spin; it.mesh.rotation.y += dt * 2;
      }
    }
  }
  face(camera) {
    const cq = camera.quaternion;
    this._qi.copy(cq).invert();
    const p96 = PERF96.on;
    const cp = this._cp96 ??= new THREE.Vector3(), fw = this._fw96 ??= new THREE.Vector3();
    if (p96) { cp.copy(camera.position); fw.set(0, 0, -1).applyQuaternion(cq); }
    const scrH = 2 * Math.tan((camera.fov || 55) * Math.PI / 360);
    const far381 = PHONE362.on && LOAD381.motes, c381 = camera.position, k381 = (typeof innerHeight === 'number' && innerHeight > 0 ? innerHeight : 720) / scrH;
    for (const it of this.items) {
      if (!it.mesh.visible) continue;
      if (far381) it.mesh.layers.mask = mote381(it.s ?? it.size, it.mesh.position.distanceTo(c381), it.mesh.layers.mask !== 0, k381) ? 1 : 0;
      const look = it.p.look;
      if (DUST104.on && p96 && (look === 'strand' || look === 'flake')) {
        const d = it.mesh.position.distanceTo(cp), t = Math.min(1, Math.max(0, (d - 0.35) / 0.65)), s0 = (it.s ?? it.size) * t * t * (3 - 2 * t);
        if (look === 'strand') it.mesh.scale.set(Math.max(1e-4, s0 * 0.14), Math.max(1e-4, s0), 1);
        else it.mesh.scale.set(Math.max(1e-4, s0), Math.max(1e-4, s0 * 0.6), 1);
        continue;
      }
      if (look !== 'glow' && look !== 'puff' && look !== 'streak') continue;
      let s = it.s ?? it.size, maxLen = Infinity;
      if (p96) {
        const pz = (it.mesh.position.x - cp.x) * fw.x + (it.mesh.position.y - cp.y) * fw.y + (it.mesh.position.z - cp.z) * fw.z;
        const z = Math.max(0.02, pz);
        maxLen = z * scrH * PERF96.maxScreen;
        s = Math.min(s, maxLen);
        if (look === 'puff') {
          const d = it.mesh.position.distanceTo(cp), f1 = PERF96.fade[1] + PERF96.fadeS * (it.s ?? it.size);
          const t = Math.min(1, Math.max(0, (d - PERF96.fade[0]) / Math.max(0.01, f1 - PERF96.fade[0])));
          const fade = pz <= 0 ? 0 : t * t * (3 - 2 * t);
          const mat = it.mesh.material;
          mat.opacity = (it.op96 ?? mat.opacity) * fade;
          mat.visible = mat.opacity > 0.004;
        }
      } else if (look === 'puff') it.mesh.material.visible = true;
      let ang = it.spin * it.life, len = s;
      if (look === 'glow' || look === 'streak') {
        this._v.copy(it.vel).applyQuaternion(this._qi);
        ang = Math.atan2(this._v.y, this._v.x) - Math.PI / 2;
        len = Math.min(maxLen, s + Math.hypot(this._v.x, this._v.y) * it.p.stretch);
      }
      it.mesh.quaternion.copy(cq).multiply(this._qz.setFromAxisAngle(this._z, ang));
      if (look === 'glow' && DUST104.on) {
        const w = Math.max(0.001, s * (it.p === PRESETS.ember ? DUST104.emberW : DUST104.sparkW));
        it.mesh.scale.set(w, Math.min(Math.max(maxLen, w), Math.max(len, w * DUST104.minAsp)), 1);
      } else it.mesh.scale.set(s, len, 1);
    }
  }
}
export class BladeTrail {
  constructor(scene, samples = 56) {
    this.n = samples;
    this.base = [];
    this.tip = [];
    this.vpool = [];
    this.at = [];
    this.t = 0;
    const cols = (samples - 1) * TRAIL_SUB + 1;
    this.cols = cols;
    const ribbon = (itemSize, material) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(cols * 9), col = new Float32Array(cols * 3 * itemSize);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, itemSize));
      const idx = [];
      for (let i = 0; i < cols - 1; i++) {
        for (let r = 0; r < 2; r++) {
          const a = i * 3 + r, b = a + 1, c = a + 3, d = a + 4;
          idx.push(a, b, c, b, d, c);
        }
      }
      geo.setIndex(idx);
      const m = new THREE.Mesh(geo, material);
      m.frustumCulled = false; m.visible = false;
      scene.add(m);
      return { mesh: m, pos, col };
    };
    this.body = ribbon(4, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }));
    this.line = ribbon(3, hdrAdd(new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    })));
    this.line.mesh.renderOrder = 1;
    this.mesh = this.body.mesh;
    this.bodySteel = new THREE.Color(TRAIL.bodySteel);
    this.bodyEmber = new THREE.Color(TRAIL.bodyEmber);
    this.hotSteel = new THREE.Color(TRAIL.hotSteel);
    this.hotEmber = new THREE.Color(TRAIL.hotEmber);
    this.edge = new THREE.Color(0, 0, 0);
    this.strength = 0;
    this.sa = [];
    this.swingT = 0; this.idle = 1;
    this.smoke = new THREE.Color(TRAIL.emberSmoke);
    this.rimEmber = new THREE.Color(TRAIL.emberRim);
    this.darkC = new THREE.Color(); this.tipC = new THREE.Color();
    this.smear = BladeTrail.SMEAR;
    this.look = TRAIL_LOOK; this.swingId = undefined;
    this._w = new Float32Array(samples);
    this._sk = new Float32Array(samples);
    this._b = new THREE.Vector3(); this._t = new THREE.Vector3();
    this._pb = [new THREE.Vector3(), new THREE.Vector3()];
    this._pt = [new THREE.Vector3(), new THREE.Vector3()];
    this.brk = [];
    this.cutAt = new THREE.Vector3(); this.cutOn = false; this.cutPending = false;
    this.life61 = TRAIL61.life; this.keep61 = TRAIL61.life; this.heat61 = 0;
    this.weaponId = 'hunter';
    this.particles = null; this.floor = null;
    this.bits61 = 0; this.acc61 = 0;
    this.stat61 = { cuts: 0, bits: 0, peakAlpha: 0, liveCols: 0, maxWidth: 0, life: 0 };
    this._gw = new Float32Array(samples);
    this._cb = new THREE.Vector3(); this._ct = new THREE.Vector3();
    this._gv = new THREE.Vector3(); this._gp = new THREE.Vector3();
    this._nb = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    this._seg = new THREE.Line3(); this._cp = new THREE.Vector3(); this._pt61 = new THREE.Vector3();
    this.r61 = this.build61(scene, samples);
    this.r220 = this.build220(scene, samples);
    this.stat220 = { cols: 0, peak: 0, maxWidth: 0, life: 0, nan: 0 };
  }
  build220(scene, samples) {
    const R = ROW220_F.length, cols = (samples - 1) * SUB61 + 1;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cols * R * 3), col = new Float32Array(cols * R * 4);
    const pa = new THREE.BufferAttribute(pos, 3), ca = new THREE.BufferAttribute(col, 4);
    pa.setUsage(THREE.DynamicDrawUsage); ca.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', pa); geo.setAttribute('color', ca);
    const idx = [];
    for (let i = 0; i < cols - 1; i++) {
      for (let r = 0; r < R - 1; r++) {
        const a = i * R + r, b = a + 1, c = a + R, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setIndex(idx);
    const mat = hdrAdd(new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 1;
    scene.add(mesh);
    return { mesh, geo, pos, col, cols, R, core: new THREE.Color(), outer: new THREE.Color() };
  }
  build61(scene, samples) {
    const R = ROW61_F.length, cols = (samples - 1) * SUB61 + 1;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cols * R * 3), col = new Float32Array(cols * R * 4);
    const uv = new Float32Array(cols * R * 2), hz = new Float32Array(cols * R);
    const attr = (name, arr, size) => { const a = new THREE.BufferAttribute(arr, size); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); };
    attr('position', pos, 3); attr('color', col, 4); attr('uv', uv, 2); attr('haze', hz, 1);
    attr('normal', new Float32Array(cols * R * 3), 3);
    const idx = [];
    for (let i = 0; i < cols - 1; i++) {
      for (let r = 0; r < R - 1; r++) {
        const a = i * R + r, b = a + 1, c = a + R, d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    geo.setIndex(idx);
    const u = { uTime: { value: 0 }, uRipple: { value: TRAIL61.ripple }, uStreak: { value: TRAIL61.streak } };
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      roughness: TRAIL61.roughness, metalness: TRAIL61.metalness, alphaMap: streakTexture(),
    });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = u.uTime; sh.uniforms.uRipple = u.uRipple; sh.uniforms.uStreak = u.uStreak;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float haze;\nvarying float vHaze;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHaze = haze;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vHaze;\nuniform float uTime;\nuniform float uRipple;\nuniform float uStreak;')
        .replace('#include <alphamap_fragment>', `#ifdef USE_ALPHAMAP
  // streaks along the arc: thinner and darker between the bright lines of the smeared edge
  float trStreak = texture2D( alphaMap, vAlphaMapUv ).g;
  diffuseColor.a *= mix( 1.0, trStreak, uStreak );
  diffuseColor.rgb *= 0.8 + 0.4 * trStreak;
  // heat shimmer: a slow crawling ripple in the opacity of the haze share only
  float trRip = sin( vAlphaMapUv.x * 23.0 - uTime * 19.0 + vAlphaMapUv.y * 37.0 ) * sin( vAlphaMapUv.x * 9.0 + uTime * 11.0 - vAlphaMapUv.y * 13.0 );
  diffuseColor.a *= max( 0.0, 1.0 + vHaze * uRipple * trRip );
  diffuseColor.rgb *= 1.0 + vHaze * uRipple * 0.25 * trRip;
#endif`);
    };
    mat.customProgramCacheKey = () => 'trail61';
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false; mesh.visible = false; mesh.receiveShadow = true;
    scene.add(mesh);
    return { mesh, geo, pos, col, uv, hz, cols, R, u, tint: new THREE.Color() };
  }
  cut(at) {
    if (!TRAIL61.on || !TRAIL61.cut) return;
    this.cutAt.copy(at); this.cutOn = true;
  }
  cutParam(b0, t0, b1, t1, p) {
    let best = 1, bd = Infinity;
    for (let k = 0; k <= 12; k++) {
      const s = k / 12;
      this._seg.start.lerpVectors(b0, b1, s); this._seg.end.lerpVectors(t0, t1, s);
      const d = this._seg.closestPointToPoint(p, true, this._cp).distanceTo(p);
      if (d < bd - 1e-6) { bd = d; best = s; }
    }
    return best;
  }
  ground61(prev, tip, dt) {
    const G = TRAIL61, P = this.particles, fl = this.floor;
    if (!P || !fl || !prev || dt <= 0 || this.bits61 >= G.groundMax) return;
    const d = prev.distanceTo(tip), sp = d / dt;
    if (sp < G.groundSpeed) return;
    const v = this._gv.subVectors(tip, prev).setY(0);
    if (v.lengthSq() < 1e-8) return;
    v.normalize();
    for (let k = 1; k <= 4; k++) {
      const p = this._gp.lerpVectors(prev, tip, k / 4);
      const gy = fl(p.x, p.z), h = p.y - gy;
      if (h > G.groundNear) continue;
      this.acc61 += (d / 4) * G.groundPerM * (1 - 0.5 * Math.max(0, h) / G.groundNear);
      while (this.acc61 >= 1 && this.bits61 < G.groundMax) {
        this.acc61 -= 1; this.bits61++; this.stat61.bits++;
        p.y = gy + 0.05;
        const grass = Math.random() < G.groundGrass;
        P.burst(grass ? 'leaf' : 'dust', p, 1, { speed: Math.min(2.4, sp * 0.12), up: grass ? 1.8 : 0.5, spread: 0.3, dir: v, size: grass ? 0.6 : 0.4 });
      }
    }
  }
  push(base, tip, strength, dt = 1 / 60, look = null) {
    this.t += dt;
    this.look = look || TRAIL_LOOK;
    const newId = look && look.swing !== undefined && look.swing !== this.swingId;
    if (look && look.swing !== undefined) this.swingId = look.swing;
    let brk = false;
    if (this.idle > TRAIL.newSwingIdle || newId) { this.swingT = 0; brk = true; this.bits61 = 0; this.acc61 = 0; } else this.swingT += dt;
    this.idle = 0;
    if (this.cutPending) { brk = true; this.cutPending = false; }
    let b = base, tp = tip;
    if (this.cutOn) {
      this.cutOn = false;
      if (TRAIL61.on && this.tip.length && !brk) {
        const s = this.cutParam(this.base[0], this.tip[0], base, tip, this.cutAt);
        b = this._cb.lerpVectors(this.base[0], base, s); tp = this._ct.lerpVectors(this.tip[0], tip, s);
        this.cutPending = true; this.stat61.cuts++; this.stat61.cutShare = s;
      }
    }
    if (TRAIL61.on) this.ground61(this.tip.length && !brk ? this.tip[0] : null, tp, dt);
    const VP = this.vpool;
    this.base.unshift((VP.pop() || new THREE.Vector3()).copy(b));
    this.tip.unshift((VP.pop() || new THREE.Vector3()).copy(tp));
    this.at.unshift(this.t);
    this.sa.unshift(this.swingT);
    this.brk.unshift(brk);
    this.strength = strength;
    const c = Math.min(1, Math.max(0, (strength - 0.4) / 0.45));
    this.smear = (SLASH.trail.smearMin + (SLASH.trail.smearMax - SLASH.trail.smearMin) * c) * (this.look.smear ?? 1);
    const T6 = TRAIL61, sm = this.look.smear ?? 1;
    this.life61 = Math.min(T6.lifeMax, Math.max(T6.lifeMin, (T6.life + T6.lifeCharge * c) * (0.6 + 0.4 * sm)));
    this.heat61 = this.weaponId === 'blaze' || this.weaponId === 'gouka' ? 1 : 0;
    this.keep61 = this.heat61 ? Math.max(this.life61, T6.heatLife) : this.life61;
    if (TRAIL220.on) {
      const T2 = TRAIL220, l2 = (T2.life + T2.lifeCharge * c) * (1 + T2.lifeSmear * (sm - 1));
      this.life61 = this.keep61 = Math.min(T2.lifeMax, Math.max(T2.lifeMin, Number.isFinite(l2) ? l2 : T2.life));
      this.heat61 = 0;
    }
    this.trim();
  }
  fade(dt) {
    this.t += dt; this.idle += dt;
    if (this.cutOn) { this.cutOn = false; this.cutPending = true; }
    this.trim();
  }
  trim() {
    if (TRAIL61.on) {
      const keep = this.keep61;
      while (this.base.length > this.n || (this.at.length > 1 && this.t - this.at[this.at.length - 2] > keep)) this.dropOldest();
      if (this.at.length === 1 && this.t - this.at[0] > keep) this.dropOldest();
      return;
    }
    while (this.base.length > this.n || (this.at.length && this.t - this.at[this.at.length - 1] > (this.smear || BladeTrail.SMEAR))) this.dropOldest();
  }
  dropOldest() {
    const b = this.base.pop(), t = this.tip.pop();
    if (b) this.vpool.push(b);
    if (t) this.vpool.push(t);
    this.at.pop(); this.sa.pop(); this.brk.pop();
  }
  update61() {
    const R6 = this.r61, len = this.base.length;
    this.body.mesh.visible = this.line.mesh.visible = false;
    R6.mesh.visible = len > 1;
    if (len < 2) { this.stat61.liveCols = 0; return; }
    const T6 = TRAIL61, LK = this.look, brk = this.brk;
    const c = Math.min(1, Math.max(0, (this.strength - 0.4) / 0.45));
    const lkW = LK.width ?? 1, lkH = LK.heat ?? 1;
    const life = this.life61, heat = this.heat61;
    const cb = T6.colBranch[this.weaponId];
    R6.tint.set(cb !== undefined ? cb : this.weaponId === 'blaze' ? T6.colBlaze : this.weaponId === 'fang' ? T6.colBone : T6.colSteel);
    const tr = R6.tint.r, tg = R6.tint.g, tb = R6.tint.b;
    R6.u.uTime.value = (performance.now() / 1000) % 600;
    R6.u.uRipple.value = T6.ripple; R6.u.uStreak.value = T6.streak;
    const gw = this._gw, w = this._w, sk = this._sk;
    for (let k = 0; k < len - 1; k++) gw[k] = brk[k] ? -1 : this.tip[k].distanceTo(this.tip[k + 1]) / Math.max(1e-4, this.at[k] - this.at[k + 1]);
    for (let j = 0; j < len; j++) {
      let s = 0, n = 0;
      if (j > 0 && gw[j - 1] >= 0) { s += gw[j - 1]; n++; }
      if (j < len - 1 && gw[j] >= 0) { s += gw[j]; n++; }
      w[j] = n ? s / n : 0;
      sk[j] = Math.min(1, Math.max(0, (w[j] - T6.speedMin) / (T6.speedFull - T6.speedMin)));
    }
    const B = this.base, T = this.tip, NB = this._nb;
    const b = this._b, t = this._t;
    const live = (len - 1) * SUB61 + 1, R = R6.R;
    const aMax = (T6.alpha + T6.alphaCharge * c);
    let arc = 0, px = 0, py = 0, pz = 0, peak = 0, maxW = 0;
    for (let i = 0; i < R6.cols; i++) {
      const ci = Math.min(i, live - 1);
      const j = Math.min(len - 2, Math.floor(ci / SUB61));
      let u = ci / SUB61 - j;
      const broken = brk[j] && u > 0;
      if (broken) u = u < 0.5 ? 0 : 1;
      if (j > 0 && !brk[j - 1]) { NB[0].copy(B[j - 1]); NB[1].copy(T[j - 1]); } else { NB[0].copy(B[j]).multiplyScalar(2).sub(B[j + 1]); NB[1].copy(T[j]).multiplyScalar(2).sub(T[j + 1]); }
      if (j + 2 < len && !brk[j + 1]) { NB[2].copy(B[j + 2]); NB[3].copy(T[j + 2]); } else { NB[2].copy(B[j + 1]).multiplyScalar(2).sub(B[j]); NB[3].copy(T[j + 1]).multiplyScalar(2).sub(T[j]); }
      catmullRom(b, NB[0], B[j], B[j + 1], NB[2], u);
      catmullRom(t, NB[1], T[j], T[j + 1], NB[3], u);
      const isLive = i < live && !broken;
      const age = Math.max(0, this.t - (this.at[j] + (this.at[j + 1] - this.at[j]) * u));
      const s = sk[j] + (sk[j + 1] - sk[j]) * u, ss = s * s * (3 - 2 * s);
      const lead = Math.exp(-age / T6.leadLife);
      const tail = Math.max(0, 1 - age / life);
      let W = Math.min(0.95, (T6.widthMin + (T6.width - T6.widthMin) * ss) * (1 + T6.widthCharge * c) * lkW * (0.55 + 0.45 * tail));
      let a = isLive ? aMax * (T6.body + (1 - T6.body) * lead) * Math.pow(tail, 1.5) * (0.3 + 0.7 * s) : 0;
      let hz = 0, rise = 0;
      if (heat) {
        if (isLive) hz = T6.heatAlpha * Math.max(0, 1 - age / T6.heatLife) * Math.min(1, age / 0.03) * (0.4 + 0.6 * s) * (0.7 + 0.3 * c);
        W = Math.min(0.95, Math.max(W, W * (1 + T6.heatGrow * age / T6.heatLife), T6.widthMin * 2));
        rise = T6.heatRise * age;
      }
      const at = a + hz, hs = at > 1e-5 ? hz / at : 0;
      const k = 1 + T6.leadGain * lead * (0.7 + 0.3 * c) * lkH;
      if (at > peak) peak = at;
      if (isLive && at > 0.01 && W > maxW) maxW = W;
      if (i > 0) arc += Math.hypot(t.x - px, t.y - py, t.z - pz);
      px = t.x; py = t.y; pz = t.z;
      for (let r = 0; r < R; r++) {
        const f = ROW61_F[r] * W, o = i * R + r;
        R6.pos[o * 3] = t.x + (b.x - t.x) * f;
        R6.pos[o * 3 + 1] = t.y + (b.y - t.y) * f + rise;
        R6.pos[o * 3 + 2] = t.z + (b.z - t.z) * f;
        const ra = at * ROW61_A[r];
        R6.col[o * 4] = tr * k; R6.col[o * 4 + 1] = tg * k; R6.col[o * 4 + 2] = tb * k; R6.col[o * 4 + 3] = ra;
        R6.uv[o * 2] = arc * T6.streakScale; R6.uv[o * 2 + 1] = 1 - f;
        R6.hz[o] = hs;
      }
    }
    const g = R6.geo;
    for (const n of ATTR61) g.attributes[n].needsUpdate = true;
    g.computeVertexNormals();
    const nr = g.attributes.normal.array;
    for (let o = 0; o < nr.length; o += 3) if (nr[o] === 0 && nr[o + 1] === 0 && nr[o + 2] === 0) nr[o + 1] = 1;
    g.attributes.normal.needsUpdate = true;
    const S6 = this.stat61;
    S6.liveCols = live; S6.peakAlpha = +peak.toFixed(3); S6.maxWidth = +maxW.toFixed(3); S6.life = +life.toFixed(3);
  }
  update220() {
    const R2 = this.r220, len = this.base.length;
    this.body.mesh.visible = this.line.mesh.visible = this.r61.mesh.visible = false;
    R2.mesh.visible = len > 1;
    const S2 = this.stat220;
    if (len < 2) { S2.cols = 0; return; }
    const T2 = TRAIL220, LK = this.look, brk = this.brk;
    const c = Math.min(1, Math.max(0, (this.strength - 0.4) / 0.45)) || 0;
    const lkW = Number.isFinite(LK.width) ? LK.width : 1;
    const life = this.life61 > 0 ? this.life61 : T2.life;
    const pal = T2.col[this.weaponId] || T2.col.hunter;
    R2.core.set(pal[0]); R2.outer.set(pal[1]);
    const cr = R2.core.r, cg = R2.core.g, cbl = R2.core.b, or = R2.outer.r, og = R2.outer.g, ob = R2.outer.b;
    const gain = (T2.gain + T2.gainCharge * c) * (Number.isFinite(pal[2]) ? pal[2] : 1);
    const gw = this._gw, w = this._w, sk = this._sk;
    for (let k = 0; k < len - 1; k++) gw[k] = brk[k] ? -1 : this.tip[k].distanceTo(this.tip[k + 1]) / Math.max(1e-4, this.at[k] - this.at[k + 1]);
    for (let j = 0; j < len; j++) {
      let s = 0, n = 0;
      if (j > 0 && gw[j - 1] >= 0) { s += gw[j - 1]; n++; }
      if (j < len - 1 && gw[j] >= 0) { s += gw[j]; n++; }
      w[j] = n ? s / n : 0;
      const v = (w[j] - T2.speedMin) / (T2.speedFull - T2.speedMin);
      sk[j] = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
    }
    const B = this.base, T = this.tip, NB = this._nb;
    const b = this._b, t = this._t;
    const live = (len - 1) * SUB61 + 1, R = R2.R, pos = R2.pos, col = R2.col;
    const aMax = T2.alpha + T2.alphaCharge * c;
    const wMul = (1 + T2.widthCharge * c) * (1 + T2.lookWidth * (lkW - 1));
    let peak = 0, maxW = 0, px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0, good = false;
    for (let i = 0; i < R2.cols; i++) {
      const ci = Math.min(i, live - 1);
      const j = Math.min(len - 2, Math.floor(ci / SUB61));
      let u = ci / SUB61 - j;
      const broken = brk[j] && u > 0;
      if (broken) u = u < 0.5 ? 0 : 1;
      if (j > 0 && !brk[j - 1]) { NB[0].copy(B[j - 1]); NB[1].copy(T[j - 1]); } else { NB[0].copy(B[j]).multiplyScalar(2).sub(B[j + 1]); NB[1].copy(T[j]).multiplyScalar(2).sub(T[j + 1]); }
      if (j + 2 < len && !brk[j + 1]) { NB[2].copy(B[j + 2]); NB[3].copy(T[j + 2]); } else { NB[2].copy(B[j + 1]).multiplyScalar(2).sub(B[j]); NB[3].copy(T[j + 1]).multiplyScalar(2).sub(T[j]); }
      catmullRom(b, NB[0], B[j], B[j + 1], NB[2], u);
      catmullRom(t, NB[1], T[j], T[j + 1], NB[3], u);
      let isLive = i < live && !broken;
      if (Number.isFinite(t.x + t.y + t.z + b.x + b.y + b.z)) { px = t.x; py = t.y; pz = t.z; qx = b.x; qy = b.y; qz = b.z; good = true; }
      else { t.set(px, py, pz); b.set(qx, qy, qz); isLive = false; if (good) S2.nan++; }
      const age = Math.max(0, this.t - (this.at[j] + (this.at[j + 1] - this.at[j]) * u)) || 0;
      const s = sk[j] + (sk[j + 1] - sk[j]) * u, ss = s * s * (3 - 2 * s);
      const tail = Math.max(0, 1 - age / life);
      const hc = Math.min(1, age / T2.headClear), head = hc * hc * (3 - 2 * hc);
      const lead = Math.exp(-age / T2.leadLife);
      const W = Math.min(T2.widthMax, (T2.widthMin + (T2.width - T2.widthMin) * ss) * wMul * (T2.taper + (1 - T2.taper) * tail));
      const a = isLive ? aMax * (T2.body + (1 - T2.body) * lead) * Math.pow(tail, T2.fade) * head * (T2.slow + (1 - T2.slow) * ss) : 0;
      const k = gain * (1 + T2.leadGain * lead);
      if (a > peak) peak = a;
      if (isLive && a > 0.02 && W > maxW) maxW = W;
      for (let r = 0; r < R; r++) {
        const f = ROW220_F[r] * W, o = i * R + r, wh = ROW220_C[r];
        pos[o * 3] = t.x + (b.x - t.x) * f;
        pos[o * 3 + 1] = t.y + (b.y - t.y) * f;
        pos[o * 3 + 2] = t.z + (b.z - t.z) * f;
        col[o * 4] = (or + (cr - or) * wh) * k; col[o * 4 + 1] = (og + (cg - og) * wh) * k; col[o * 4 + 2] = (ob + (cbl - ob) * wh) * k;
        col[o * 4 + 3] = a * ROW220_A[r];
      }
    }
    const g = R2.geo;
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    S2.cols = live; S2.peak = +peak.toFixed(3); S2.maxWidth = +maxW.toFixed(3); S2.life = +life.toFixed(3);
  }
  update() {
    if (TRAIL61.on) {
      if (TRAIL220.on) { this.update220(); return; }
      this.r220.mesh.visible = false;
      this.update61(); return;
    }
    this.r61.mesh.visible = this.r220.mesh.visible = false;
    const len = this.base.length;
    this.body.mesh.visible = this.line.mesh.visible = len > 1;
    if (len < 2) return;
    const charge = Math.min(1, Math.max(0, (this.strength - 0.4) / 0.45));
    const glowing = this.edge.r + this.edge.g + this.edge.b > 0.01;
    const bc = glowing ? this.bodyEmber : this.bodySteel, hc = glowing ? this.hotEmber : this.hotSteel;
    const alpha = (glowing ? TRAIL.emberBodyAlpha : TRAIL.bodyAlpha) * (0.75 + 0.25 * charge);
    const LK = this.look, lkW = LK.width ?? 1, lkE = LK.edge ?? 1, lkH = LK.heat ?? 1, emberPeak = TRAIL.emberPeak * (LK.peak ?? 1);
    const hotGain = (glowing ? Math.min(TRAIL.emberEdgeCap, TRAIL.emberEdgeGain * (0.6 + 0.7 * charge)) : TRAIL.edgeGain * (0.8 + 0.4 * charge)) * lkH;
    const edgeW = (glowing ? TRAIL.edgeWidth * (TRAIL.emberEdgeWidthMin + (TRAIL.emberEdgeWidthMax - TRAIL.emberEdgeWidthMin) * charge) : TRAIL.edgeWidth) * lkE;
    const clearAge = glowing ? TRAIL.emberClear : 0;
    const smoke = this.smoke, rim = this.rimEmber, SA = this.sa;
    const w = this._w;
    for (let j = 0; j < len; j++) {
      const k = Math.min(j, len - 2), dt = Math.max(1e-4, this.at[k] - this.at[k + 1]);
      w[j] = this.tip[k].distanceTo(this.tip[k + 1]) / dt;
    }
    const S = this.smear || BladeTrail.SMEAR, E = S * TRAIL.edgeLife;
    const ST = SLASH.trail, wMul = (ST.width / TRAIL.widthMax) * (1 + ST.chargeWidth * charge) * lkW;
    this.darkC.set(ST.darkCol); this.tipC.set(ST.tipCol);
    const dk = this.darkC, tc = this.tipC;
    const bp = this.body.pos, bcol = this.body.col, lp = this.line.pos, lcol = this.line.col;
    const skA = this._sk;
    for (let j = 0; j < len; j++) {
      const sp = (w[Math.max(0, j - 1)] + w[j] * 2 + w[Math.min(len - 1, j + 1)]) / 4;
      skA[j] = Math.min(1, Math.max(0, (sp - TRAIL.speedMin) / (TRAIL.speedFull - TRAIL.speedMin)));
    }
    const B = this.base, T = this.tip, pb = this._pb, pt = this._pt;
    pb[0].copy(B[0]).multiplyScalar(2).sub(B[1]); pb[1].copy(B[len - 1]).multiplyScalar(2).sub(B[len - 2]);
    pt[0].copy(T[0]).multiplyScalar(2).sub(T[1]); pt[1].copy(T[len - 1]).multiplyScalar(2).sub(T[len - 2]);
    const P = (arr, ext, k) => (k < 0 ? ext[0] : k >= len ? ext[1] : arr[k]);
    const live = (len - 1) * TRAIL_SUB + 1;
    const b = this._b, t = this._t;
    for (let i = 0; i < this.cols; i++) {
      const ci = Math.min(i, live - 1);
      const j = Math.min(len - 2, Math.floor(ci / TRAIL_SUB)), u = ci / TRAIL_SUB - j;
      catmullRom(b, P(B, pb, j - 1), B[j], B[j + 1], P(B, pb, j + 2), u);
      catmullRom(t, P(T, pt, j - 1), T[j], T[j + 1], P(T, pt, j + 2), u);
      const isLive = i < live;
      const age = this.t - (this.at[j] + (this.at[j + 1] - this.at[j]) * u);
      const tail = isLive ? Math.max(0, 1 - age / S) : 0;
      const sk = skA[j] + (skA[j + 1] - skA[j]) * u;
      const ease = clearAge > 0 ? Math.min(1, Math.max(0, age / clearAge)) : 1;
      const at = (arr, o, f) => { arr[o] = t.x + (b.x - t.x) * f; arr[o + 1] = t.y + (b.y - t.y) * f; arr[o + 2] = t.z + (b.z - t.z) * f; };
      if (glowing) {
        const sa = SA[j] + (SA[j + 1] - SA[j]) * u;
        const env = sa < emberPeak ? 1
          : Math.max(TRAIL.emberFloor, Math.exp(-(sa - emberPeak) / TRAIL.emberDecay));
        const W = (TRAIL.widthMin + (TRAIL.widthMax - TRAIL.widthMin) * sk * sk * (3 - 2 * sk))
          * TRAIL.emberWidth * tail * (0.5 + 0.5 * env) * (0.85 + 0.3 * charge) * wMul;
        at(bp, i * 9, W); at(bp, i * 9 + 3, W * 0.22); at(bp, i * 9 + 6, 0);
        const a = isLive ? alpha * tail * tail * tail * (0.35 + 0.65 * sk) * ease * (0.4 + 0.6 * env) : 0;
        bcol.set([smoke.r, smoke.g, smoke.b, 0, smoke.r, smoke.g, smoke.b, a * TRAIL.emberSmokeAlpha, rim.r, rim.g, rim.b, a], i * 12);
        at(lp, i * 9, edgeW); at(lp, i * 9 + 3, edgeW * 0.3); at(lp, i * 9 + 6, 0);
        const birth = this.at[j] + (this.at[j + 1] - this.at[j]) * u;
        const fl = 1 - TRAIL.emberFlicker * (0.5 + 0.5 * Math.sin(birth * 97 + Math.sin(birth * 41) * 2));
        const ek = isLive ? Math.pow(Math.max(0, 1 - age / E), 2) * hotGain * env * fl * (0.4 + 0.6 * sk) * (0.35 + 0.65 * ease) : 0;
        lcol.set([0, 0, 0, hc.r * ek, hc.g * ek, hc.b * ek, rim.r * ek * 0.9, rim.g * ek * 0.9, rim.b * ek * 0.9], i * 9);
        continue;
      }
      const W = Math.min(0.95, (TRAIL.widthMin + (TRAIL.widthMax - TRAIL.widthMin) * sk * sk * (3 - 2 * sk)) * Math.sqrt(tail) * wMul);
      at(bp, i * 9, W); at(bp, i * 9 + 3, W / 3); at(bp, i * 9 + 6, 0);
      const a = isLive ? tail * tail * (0.35 + 0.65 * sk) * ease * (0.75 + 0.25 * charge) : 0;
      bcol.set([dk.r, dk.g, dk.b, 0, dk.r, dk.g, dk.b, a * ST.darkAlpha, tc.r, tc.g, tc.b, a * ST.tipAlpha], i * 12);
      const ew = TRAIL.edgeWidth * ST.edgeWidth * (1 + 0.5 * charge) * lkE;
      at(lp, i * 9, ew); at(lp, i * 9 + 3, ew * 0.3); at(lp, i * 9 + 6, 0);
      const ek = isLive ? Math.pow(Math.max(0, 1 - age / E), 2) * hotGain * ST.edgeGain * (0.4 + 0.6 * sk) * (0.35 + 0.65 * ease) : 0;
      lcol.set([0, 0, 0, hc.r * ek, hc.g * ek, hc.b * ek, hc.r * ek * 0.5, hc.g * ek * 0.5, hc.b * ek * 0.5], i * 9);
    }
    for (const r of [this.body, this.line]) {
      r.mesh.geometry.attributes.position.needsUpdate = true;
      r.mesh.geometry.attributes.color.needsUpdate = true;
    }
  }
  clear() {
    this.base.length = 0; this.tip.length = 0; this.at.length = 0; this.sa.length = 0; this.brk.length = 0; this.idle = 1;
    this.cutOn = false; this.cutPending = false;
    this.body.mesh.visible = this.line.mesh.visible = this.r61.mesh.visible = this.r220.mesh.visible = false;
  }
}
const TRAIL_SUB = 4;
function catmullRom(out, p0, p1, p2, p3, u) {
  const k = (a, b) => Math.max(1e-4, Math.sqrt(a.distanceTo(b)));
  const t1 = k(p0, p1), t2 = t1 + k(p1, p2), t3 = t2 + k(p2, p3);
  const x = t1 + (t2 - t1) * u;
  for (const c of ['x', 'y', 'z']) {
    const a1 = ((t1 - x) * p0[c] + x * p1[c]) / t1;
    const a2 = ((t2 - x) * p1[c] + (x - t1) * p2[c]) / (t2 - t1);
    const a3 = ((t3 - x) * p2[c] + (x - t2) * p3[c]) / (t3 - t2);
    const b1 = ((t2 - x) * a1 + x * a2) / t2;
    const b2 = ((t3 - x) * a2 + (x - t1) * a3) / (t3 - t1);
    out[c] = ((t2 - x) * b1 + (x - t1) * b2) / (t2 - t1);
  }
  return out;
}
BladeTrail.SMEAR = 0.18;
const TRAIL = {
  bodySteel: 0xcfd5db,
  bodyEmber: 0xb08a6a,
  bodyAlpha: 0.6,
  hotSteel: 0xf4f7ff,
  hotEmber: 0xff6a1c,
  emberRim: 0xb3200a,
  emberSmoke: 0x2a2220,
  emberSmokeAlpha: 0.4,
  emberEdgeGain: 0.85,
  emberEdgeCap: 1.1,
  emberEdgeWidthMin: 0.8,
  emberEdgeWidthMax: 1.8,
  emberBodyAlpha: 0.5,
  emberWidth: 0.7,
  emberPeak: 0.12,
  emberDecay: 0.08,
  emberFloor: 0.08,
  emberFlicker: 0.25,
  newSwingIdle: 0.22,
  emberClear: 0.03,
  edgeGain: 1.1,
  edgeLife: 0.5,
  edgeWidth: 0.045,
  widthMin: 0.04,
  widthMax: 0.28,
  speedMin: 3,
  speedFull: 14,
};
const TRAIL_LOOK = { width: 1, edge: 1, heat: 1, smear: 1, peak: 1 };
export const TRAIL61 = {
  on: true,
  life: 0.08,
  lifeCharge: 0.04,
  lifeMin: 0.075,
  lifeMax: 0.13,
  leadLife: 0.022,
  width: 0.5,
  widthCharge: 0.45,
  widthMin: 0.1,
  speedMin: 2.5,
  speedFull: 13,
  alpha: 0.26,
  alphaCharge: 0.2,
  body: 0.38,
  leadGain: 0.55,
  colSteel: 0xc4cad0,
  colBone: 0xd0cabd,
  colBlaze: 0xc8bcac,
  colBranch: {
    gouka: 0xe0b48a,
    todoroki: 0xd2a684,
    hayase: 0xa4bedf,
    ugachi: 0x9cb8e2,
    sazanami: 0x7fb4ae,
    shizumi: 0x6fa29e,
  },
  roughness: 0.4,
  metalness: 0.15,
  streak: 0.6,
  streakScale: 1.3,
  heatAlpha: 0.09,
  heatLife: 0.24,
  heatRise: 0.5,
  heatGrow: 1.6,
  ripple: 0.8,
  cut: true,
  groundNear: 0.3,
  groundSpeed: 4,
  groundPerM: 7,
  groundMax: 14,
  groundGrass: 0.6,
};
const SUB61 = 6;
const ATTR61 = ['position', 'color', 'uv', 'haze'];
const ROW61_F = [1, 0.5, 0.14, 0];
const ROW61_A = [0, 0.6, 1, 0.78];
export const TRAIL220 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('trail220') === '0'),
  life: 0.075,
  lifeCharge: 0.04,
  lifeSmear: 0.3,
  lifeMin: 0.065,
  lifeMax: 0.13,
  width: 0.12,
  widthMin: 0.04,
  widthCharge: 0.3,
  lookWidth: 0.15,
  widthMax: 0.22,
  taper: 0.2,
  speedMin: 2.5,
  speedFull: 13,
  alpha: 0.5,
  alphaCharge: 0.4,
  body: 0.3,
  fade: 1.5,
  slow: 0.12,
  headClear: 0.006,
  gain: 0.3,
  gainCharge: 0.2,
  leadGain: 0.8,
  leadLife: 0.022,
  col: {
    hunter: [0xf2f5fa, 0x8c9aa8, 1],
    fang: [0xffe2c4, 0xb8652e, 0.92],
    blaze: [0xffc488, 0xd04410, 1],
    gouka: [0xffd29c, 0xe05418, 1.05],
    sei: [0xeef4ff, 0x7f9cc4, 1],
    ori: [0xeef2f4, 0x7c9a98, 1],
    tsubute: [0xeceae4, 0x8e8a80, 0.92],
    todoroki: [0xffe2c4, 0xd0662c, 1],
    hayase: [0xe8f2ff, 0x6f9ae0, 1.05],
    ugachi: [0xe8f2ff, 0x6f9ae0, 1],
    sazanami: [0xe2fff8, 0x46a896, 1],
    shizumi: [0xdcf6f0, 0x3e9888, 0.92],
    kuzure: [0xe6e2da, 0x7e776c, 0.88],
    shinobi: [0xf4f1ea, 0xa29c90, 0.9],
    satsu: [0xf0f6ff, 0x93aac0, 1],
  },
};
const ROW220_F = [-0.06, 0.03, 0.12, 0.3, 0.6, 1];
const ROW220_A = [0, 1, 0.6, 0.26, 0.08, 0];
const ROW220_C = [1, 1, 0.65, 0.25, 0, 0];
function streakTexture() {
  const W = 64, H = 256;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H);
  let seed = 61;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const bands = Array.from({ length: 9 }, () => ({ y: rnd() * H, w: 2 + rnd() * 14, a: 0.25 + rnd() * 0.5 }));
  for (let y = 0; y < H; y++) {
    let v = 0.4 + 0.3 * rnd();
    for (const b of bands) v += b.a * Math.exp(-(((y - b.y) / b.w) ** 2));
    v = Math.min(1, v);
    const ph = rnd() * Math.PI * 2, cyc = 1 + Math.floor(rnd() * 3);
    for (let x = 0; x < W; x++) {
      const m = Math.min(1, Math.max(0, v * (0.85 + 0.15 * Math.sin((x / W) * Math.PI * 2 * cyc + ph))));
      const o = (y * W + x) * 4, q = Math.round(m * 255);
      img.data[o] = q; img.data[o + 1] = q; img.data[o + 2] = q; img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
export const CHARGE_WARN = {
  scorch: 0.55,
  crackGain: 1.7,
  smoulder: 0.1,
  frontGain: 0.9,
  clump: 0.55,
  intensityRef: 0.47,
};
function chargeWarnTexture() {
  const W = 128, H = 512;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const n1 = (arr, x) => { const i = Math.floor(x), f = x - i, a = arr[i % arr.length], b = arr[(i + 1) % arr.length]; return a + (b - a) * (0.5 - 0.5 * Math.cos(f * Math.PI)); };
  const L1 = Array.from({ length: 64 }, rnd), L2 = Array.from({ length: 64 }, rnd), R1 = Array.from({ length: 64 }, rnd), R2 = Array.from({ length: 64 }, rnd);
  const G2 = Array.from({ length: 12 * 40 }, rnd);
  const n2 = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, at = (a, b) => G2[((b % 40) * 12 + (a % 12))];
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (at(i, j) * (1 - sx) + at(i + 1, j) * sx) * (1 - sy) + (at(i, j + 1) * (1 - sx) + at(i + 1, j + 1) * sx) * sy;
  };
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  g.shadowColor = 'rgba(255,0,0,0.9)';
  const crack = (x, y, dx, steps, width, a) => {
    let gap = 0;
    for (let k = 0; k < steps && y < H; k++) {
      const nx = Math.max(10, Math.min(W - 10, x + dx + (rnd() - 0.5) * 5)), ny = y + 6 + rnd() * 6;
      if (gap > 0) gap--; else if (rnd() < 0.08) gap = 1 + Math.floor(rnd() * 3);
      else {
        g.shadowBlur = 5; g.lineWidth = width * (0.6 + rnd() * 0.7);
        g.strokeStyle = `rgba(255,0,0,${a * (0.55 + rnd() * 0.45)})`;
        g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      }
      if (rnd() < 0.05 && steps > 8) crack(nx, ny, (rnd() < 0.5 ? -1 : 1) * (2 + rnd() * 3), 3 + Math.floor(rnd() * 5), width * 0.6, a * 0.7);
      dx = dx * 0.7 + (rnd() - 0.5) * 1.2;
      x = nx; y = ny;
    }
  };
  for (let c = 0; c < 9; c++) crack(W / 2 + (rnd() - 0.5) * W * 0.62, rnd() * 40, 0, 20 + Math.floor(rnd() * 40), 1.6 + rnd() * 1.2, 0.8 + rnd() * 0.2);
  g.shadowBlur = 0; g.globalCompositeOperation = 'source-over';
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let y = 0; y < H; y++) {
    const s = y / (H - 1);
    const eL = 0.9 + (n1(L1, s * 22) - 0.5) * 0.28 + (n1(L2, s * 70) - 0.5) * 0.12;
    const eR = 0.9 + (n1(R1, s * 22) - 0.5) * 0.28 + (n1(R2, s * 70) - 0.5) * 0.12;
    const ends = Math.min(1, s / 0.03) * Math.min(1, (1 - s) / 0.2);
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W * 2 - 1, e = u < 0 ? eL : eR, dd = Math.abs(u);
      const lane = Math.max(0, Math.min(1, (e - dd) / 0.22));
      const blot = 0.55 + 0.45 * n2(u * 3 + 4, s * 36);
      const i = (y * W + x) * 4;
      const sc = lane * lane * (3 - 2 * lane) * blot * ends;
      d[i] = d[i] * Math.min(1, lane * 1.5) * Math.min(1, s / 0.02 + 0.2) * Math.min(1, (1 - s) / 0.12);
      d[i + 1] = sc * 255; d[i + 2] = 0; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = false;
  return tex;
}
export function makeChargeWarning(scene, opts = {}) {
  const mud = opts && opts.mud ? opts.mud : null;
  const geo = new THREE.PlaneGeometry(1, 1, 4, 48);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0, 0.5);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshBasicMaterial({
    map: chargeWarnTexture(), transparent: true, opacity: 0, depthWrite: false, fog: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const uProg = { value: 0 };
  const K = CHARGE_WARN, f = (v) => v.toFixed(3);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uProg = uProg;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vWXZ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWXZ = (modelMatrix * vec4(position, 1.0)).xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vWXZ; uniform float uProg;
        float cwH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float cwN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(cwH(i), cwH(i + vec2(1, 0)), f.x), mix(cwH(i + vec2(0, 1)), cwH(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
        // v = 1 at the beast (PlaneGeometry top row after the rotation), s = 0 there
        float s = 1.0 - vMapUv.y;
        vec4 cw = texture2D(map, vec2(vMapUv.x, s));
        float I = clamp(opacity / ${f(K.intensityRef)}, 0.0, 1.3);
        // grass clumps (world space): thin the scorch, break the cracks
        float cl = cwN(vWXZ * 2.3) * 0.6 + cwN(vWXZ * 6.7 + 13.0) * 0.4;
        float grass = mix(1.0, smoothstep(0.22, 0.62, cl), ${f(K.clump)});
        float lit = smoothstep(uProg * 1.08 + 0.02, uProg * 1.08 - 0.12, s); // cracks ignited up to the front
        float front = exp(-pow((s - uProg * 1.08) / 0.035, 2.0)) * step(uProg, 0.999) * cw.g;
        float cr = cw.r * lit * mix(0.35, 1.0, grass);
        float sc = cw.g * grass;
        vec3 emberHot = vec3(1.0, 0.42, 0.08), emberDeep = vec3(0.85, 0.14, 0.02);
        vec3 cwGlow = (mix(emberDeep, emberHot, cr) * (cr * ${f(K.crackGain)} + front * ${f(K.frontGain)})
          + emberDeep * sc * ${f(K.smoulder)} * lit) * I;
        float cwA = clamp(sc * ${f(K.scorch)} * min(1.0, I * 1.8 + 0.15), 0.0, 1.0);${mud ? `
        float mdA = clamp(cw.g * mix(0.6, 1.0, cl) * mix(0.25, 1.0, lit) * ${f(mud.alpha)} * min(1.0, I * 1.8 + 0.15), 0.0, 1.0);
        vec3 mdC = mix(vec3(${mud.col.map(f).join(', ')}), vec3(${mud.colWet.map(f).join(', ')}), smoothstep(0.4, 0.85, cwN(vWXZ * 3.1 + 5.0))) * (1.0 - 0.5 * cw.r * lit);
        mdC += vec3(${mud.colWet.map(f).join(', ')}) * front * ${f(mud.edge)} * 4.0;
        cwGlow = mdC * mdA; cwA = mdA;` : ''}`)
      .replace('#include <opaque_fragment>', 'gl_FragColor = vec4(cwGlow, cwA);');
  };
  mat.customProgramCacheKey = () => (mud ? 'chargeWarnMud258' : 'chargeWarnScorch');
  const m = new THREE.Mesh(geo, mat);
  m.userData.setProgress = (p) => { uProg.value = Math.max(0, Math.min(1, p)); };
  m.position.y = 0.04;
  m.visible = false;
  scene.add(m);
  const wp = new THREE.Vector3();
  m.userData.conform = (heightFn) => {
    m.updateMatrixWorld();
    const arr = geo.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      wp.set(base[i], 0, base[i + 2]).applyMatrix4(m.matrixWorld);
      arr[i + 1] = heightFn(wp.x, wp.z) - m.position.y + 0.07;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return m;
}
export class Shockwaves {
  constructor(scene) {
    this.items = [];
    const ring = new THREE.CircleGeometry(1, 40);
    ring.rotateX(-Math.PI / 2);
    const dc = document.createElement('canvas'); dc.width = dc.height = 128;
    const dg = dc.getContext('2d');
    dg.fillStyle = '#000'; dg.fillRect(0, 0, 128, 128);
    let sd = 11; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const blob = (x, y, r, a) => { const g = dg.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); dg.fillStyle = g; dg.fillRect(x - r, y - r, r * 2, r * 2); };
    blob(64, 64, 56, 0.12);
    for (let i = 0; i < 90; i++) {
      const a = rn() * Math.PI * 2, R = 44 + rn() * 14 - (rn() < 0.3 ? 10 : 0);
      blob(64 + Math.cos(a) * R, 64 + Math.sin(a) * R, 3 + rn() * 7, 0.25 + rn() * 0.5);
    }
    const dust = new THREE.CanvasTexture(dc);
    const slash = new THREE.PlaneGeometry(0.3, 1);
    const glint = softTexture(false);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshLambertMaterial({ color: 0xb8a284, alphaMap: dust, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })  ;
      const r = new THREE.Mesh(ring, mat);
      r.visible = false;
      scene.add(r);
      const fm = hdrAdd(new THREE.MeshBasicMaterial({ color: 0xffc27a, map: glint, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
      const f = new THREE.Mesh(slash, fm);
      f.visible = false;
      scene.add(f);
      this.items.push({ ring: r, flash: f, t: 1, life: 0.4, size: 1 });
    }
    this.next = 0;
  }
  spawn(pos, size = 1, color = 0xffc27a, life = 0.4) {
    const it = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    it.t = 0; it.size = size; it.life = life;
    it.ring.position.set(pos.x, (this.floor ? this.floor(pos.x, pos.z) : 0) + 0.06, pos.z);
    it.ring.rotation.y = Math.random() * Math.PI * 2;
    it.flash.position.copy(pos);
    it.flash.material.color.set(color);
    it.ring.visible = it.flash.visible = true;
  }
  update(dt, camera) {
    for (const it of this.items) {
      if (!it.ring.visible) continue;
      it.t += dt;
      const k = it.t / it.life;
      if (k >= 1) { it.ring.visible = it.flash.visible = false; continue; }
      const e = 1 - Math.pow(1 - k, 3);
      it.ring.scale.setScalar(0.3 + e * 2.6 * it.size);
      it.ring.material.opacity = (1 - k) * 0.8;
      it.flash.quaternion.copy(camera.quaternion);
      it.flash.scale.set(1 + e * 0.6, (0.8 + e * 0.8) * it.size, 1);
      it.flash.material.opacity = Math.max(0, 1 - k * 3) * 0.7;
    }
  }
}
export function dustRing(particles, shock, pos, { size = 1.8, n = 24, speed = 4.2 } = {}) {
  const g = pos.clone();
  if (particles.floor) g.y = particles.floor(g.x, g.z) + 0.15;
  shock.spawn(g, size, 0xb89a72, 0.75);
  shock.spawn(g, size * 0.55, 0xb89a72, 0.5);
  const dir = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.2;
    dir.set(Math.cos(a), 0.12, Math.sin(a));
    particles.burst('dust', g, 1, { speed, up: 0.35, spread: 0.15, size: 1.2, dir });
  }
  particles.burst('slump', g, Math.ceil(n / 4), { speed: 1.4, up: 0.3, spread: 1.4, size: 1 });
}
export const HIT_FLASH = { life: 0.07, size: 1.9, opacity: 0.9 };
const _burstQ = new THREE.Quaternion(), _burstZ = new THREE.Vector3(0, 0, 1);
function burstTexture() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'); g.translate(S / 2, S / 2); g.globalCompositeOperation = 'lighter';
  const core = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.16);
  core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.4, 'rgba(255,255,255,0.45)'); core.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = core; g.fillRect(-S / 2, -S / 2, S, S);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996 + (i % 3) * 0.3, len = S * (0.24 + 0.22 * ((i * 7) % 5) / 4), w = 1.2 + (i % 3) * 0.8;
    g.save(); g.rotate(a);
    const ray = g.createLinearGradient(0, 0, len, 0);
    ray.addColorStop(0, 'rgba(255,255,255,0.85)'); ray.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = ray; g.beginPath(); g.moveTo(0, -w); g.lineTo(len, 0); g.lineTo(0, w); g.closePath(); g.fill();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class HitFlash {
  constructor(scene, count = 3) {
    const tex = burstTexture(), geo = new THREE.PlaneGeometry(1, 1);
    this.items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, hdrAdd(new THREE.MeshBasicMaterial({ color: 0xffd8a8, map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
      m.visible = false; m.frustumCulled = false; m.renderOrder = 2;
      scene.add(m);
      this.items.push({ mesh: m, t: 1, size: 1 });
    }
    this.next = 0;
  }
  spawn(pos, charge, color = 0xffd8a8) {
    const it = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    it.t = 0; it.size = HIT_FLASH.size * (0.55 + 0.45 * charge); it.k = 0.6 + 0.4 * charge; it.spin = Math.random() * Math.PI * 2;
    it.mesh.position.copy(pos);
    it.mesh.material.color.set(color);
    it.mesh.visible = true;
  }
  update(realDt, camera) {
    for (const it of this.items) {
      if (!it.mesh.visible) continue;
      it.t += realDt;
      const k = it.t / HIT_FLASH.life;
      if (k >= 1) { it.mesh.visible = false; continue; }
      it.mesh.quaternion.copy(camera.quaternion).multiply(_burstQ.setFromAxisAngle(_burstZ, it.spin));
      it.mesh.scale.setScalar(it.size * (0.7 + 0.3 * k));
      it.mesh.material.opacity = HIT_FLASH.opacity * it.k * (1 - k) * (1 - k);
    }
  }
}
function stainTexture() {
  const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  let sd = 5; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const blob = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.7, `rgba(255,255,255,${a * 0.8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); };
  blob(32, 32, 14, 0.95);
  for (let i = 0; i < 9; i++) { const a = rn() * 6.283, d = 10 + rn() * 16; blob(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 2 + rn() * 4, 0.6 + rn() * 0.35); }
  return new THREE.CanvasTexture(c);
}
function smearTexture() {
  const W = 64, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let sd = 11; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const blob = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.65, `rgba(255,255,255,${a * 0.8})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  for (let i = 0; i < 14; i++) { const u = i / 13; blob(32 + (rn() - 0.5) * 6, 14 + u * 70, 15 * (1 - u * 0.75), 0.9 - u * 0.35); }
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x0 = 22 + rn() * 20, len = 40 + rn() * 55;
    g.strokeStyle = `rgba(255,255,255,${0.5 + rn() * 0.35})`; g.lineWidth = 1.5 + rn() * 2.5;
    g.beginPath(); g.moveTo(x0, 30); g.lineTo(x0 + (rn() - 0.5) * 10, 30 + len); g.stroke();
  }
  for (let i = 0; i < 6; i++) blob(18 + rn() * 28, 96 + rn() * 28, 1.5 + rn() * 3, 0.7 + rn() * 0.25);
  return new THREE.CanvasTexture(c);
}
export class BloodDecals {
  constructor(scene, count = 28) {
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const base = new THREE.MeshLambertMaterial({ color: 0x3a0806, alphaMap: stainTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, base.clone());
      m.visible = false; m.renderOrder = 0;
      scene.add(m);
      this.items.push({ mesh: m, t: 0 });
    }
    this.next = 0;
    this.floor = () => 0;
    this.budget = 0;
    const smearMat = base.clone(); smearMat.alphaMap = smearTexture(); smearMat.color.set(0x420907);
    this.smears = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(geo, smearMat.clone());
      m.visible = false; m.renderOrder = 0;
      scene.add(m);
      this.smears.push({ mesh: m, t: 0, start: new THREE.Vector3(), dir: new THREE.Vector3(), len: 1 });
    }
    this.nextSmear = 0;
  }
  smear(pos, dir, len, w) {
    const it = this.smears[this.nextSmear];
    this.nextSmear = (this.nextSmear + 1) % this.smears.length;
    it.dir.set(dir.x, 0, dir.z);
    if (it.dir.lengthSq() < 1e-6) it.dir.set(0, 0, 1);
    it.dir.normalize();
    it.start.set(pos.x, 0, pos.z);
    it.len = len; it.t = 0;
    it.mesh.rotation.set(0, Math.atan2(it.dir.x, it.dir.z), 0);
    it.mesh.scale.set(w, 1, 0.001);
    it.mesh.material.opacity = IMPACT.smear.opacity;
    it.mesh.visible = true;
    this.placeSmear(it, 0);
  }
  placeSmear(it, k) {
    const L = it.len * Math.max(0.02, k);
    const x = it.start.x + it.dir.x * L * 0.5, z = it.start.z + it.dir.z * L * 0.5;
    const y = Math.max(this.floor(it.start.x, it.start.z), this.floor(x, z), this.floor(it.start.x + it.dir.x * L, it.start.z + it.dir.z * L));
    it.mesh.position.set(x, y + 0.025, z);
    it.mesh.scale.z = L;
  }
  spawn(pos) {
    if (this.budget <= 0 || Math.random() > SLASH.gore.decalChance) return;
    this.budget--;
    const it = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    it.t = 0;
    it.mesh.position.set(pos.x, this.floor(pos.x, pos.z) + 0.02, pos.z);
    it.mesh.rotation.y = Math.random() * Math.PI * 2;
    const s = 0.12 + Math.random() * 0.22;
    it.mesh.scale.set(s, 1, s * (0.7 + Math.random() * 0.6));
    it.mesh.material.opacity = 0.85;
    it.mesh.visible = true;
  }
  drip(pos, s) {
    const it = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    it.t = 0;
    it.mesh.position.set(pos.x, this.floor(pos.x, pos.z) + 0.02, pos.z);
    it.mesh.rotation.y = Math.random() * Math.PI * 2;
    it.mesh.scale.set(s, 1, s * (0.8 + Math.random() * 0.4));
    it.mesh.material.opacity = 0.85;
    it.mesh.visible = true;
  }
  update(dt) {
    const L = SLASH.gore.decalLife;
    for (const it of this.items) {
      if (!it.mesh.visible) continue;
      it.t += dt;
      if (it.t >= L) { it.mesh.visible = false; continue; }
      it.mesh.material.opacity = 0.85 * Math.min(1, (L - it.t) / (L * 0.3));
    }
    const M = IMPACT.smear;
    for (const it of this.smears) {
      if (!it.mesh.visible) continue;
      const was = it.t;
      it.t += dt;
      if (it.t >= M.life) { it.mesh.visible = false; continue; }
      if (was < M.grow) { const u = Math.min(1, it.t / Math.max(1e-3, M.grow)); this.placeSmear(it, 1 - (1 - u) * (1 - u) * (1 - u)); }
      it.mesh.material.opacity = M.opacity * Math.min(1, (M.life - it.t) / (M.life * 0.3));
    }
  }
}
export const BLOOD_TRAIL = { count: 150, life: 240, color: 0x5a0a07, opacity: 0.9 };
export class BloodTrail {
  constructor(scene, count = BLOOD_TRAIL.count) {
    this.flat = new THREE.PlaneGeometry(1, 1); this.flat.rotateX(-Math.PI / 2);
    this.frond = new THREE.BufferGeometry();
    for (const key of ['position', 'normal', 'uv']) {
      const a = this.flat.getAttribute(key);
      const pair = new THREE.Float32BufferAttribute([...a.array, ...a.array], a.itemSize);
      for (let i = 4; i < 8; i++) {
        if (key === 'position') pair.setY(i, -0.024);
        if (key === 'normal') pair.setY(i, -1);
      }
      this.frond.setAttribute(key, pair);
    }
    const front = Array.from(this.flat.index.array);
    this.frond.setIndex([...front, ...front.reverse().map(i => i + 4)]);
    this.wall = new THREE.PlaneGeometry(1, 1);
    const base = new THREE.MeshLambertMaterial({ color: BLOOD_TRAIL.color, alphaMap: stainTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.flat, base.clone());
      m.visible = false; m.renderOrder = 0;
      scene.add(m);
      this.items.push({ mesh: m, t: 0 });
    }
    this.next = 0;
    this.floor = () => 0;
  }
  take(geo) {
    const it = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    it.t = 0;
    it.mesh.geometry = geo;
    it.mesh.rotation.set(0, 0, 0);
    it.mesh.material.opacity = BLOOD_TRAIL.opacity;
    if (it.mesh.userData.b276) { it.mesh.userData.b276 = 0; it.mesh.material.color.setHex(BLOOD_TRAIL.color); it.mesh.material.emissive.setHex(0); }
    it.mesh.visible = true;
    return it.mesh;
  }
  drop(pos, s, y) {
    const m = this.take(this.flat);
    m.position.set(pos.x, Number.isFinite(y) ? y : this.floor(pos.x, pos.z) + 0.025, pos.z);
    m.rotation.y = Math.random() * Math.PI * 2;
    m.scale.set(s, 1, s * (0.8 + Math.random() * 0.4));
    return m;
  }
  splash(pos, yaw, len, width) {
    const m = this.take(this.flat);
    m.position.set(pos.x, this.floor(pos.x, pos.z) + 0.025, pos.z);
    m.rotation.y = yaw;
    m.scale.set(width, 1, len);
    return m;
  }
  smear(x, y, z, nx, nz, w, h) {
    const m = this.take(this.wall);
    m.position.set(x + nx * 0.02, y, z + nz * 0.02);
    m.rotation.set(0, Math.atan2(nx, nz), (Math.random() - 0.5) * 0.5);
    m.scale.set(w, h, 1);
    return m;
  }
  clear(keep) {
    let kept = false;
    for (const it of this.items) { if (keep && it.mesh.visible && keep(it.mesh)) { kept = true; continue; } it.mesh.visible = false; }
    if (!kept) this.next = 0;
  }
  update(dt) {
    const L = BLOOD_TRAIL.life;
    for (const it of this.items) {
      if (!it.mesh.visible) continue;
      it.t += dt;
      if (it.t >= L) { it.mesh.visible = false; continue; }
      it.mesh.material.opacity = BLOOD_TRAIL.opacity * Math.min(1, (L - it.t) / (L * 0.25));
    }
  }
}
function furrowTexture() {
  const W = 32, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  let sd = 23; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const blob = (x, y, r, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 70; i++) {
    const y = 6 + rn() * (H - 12), side = rn() < 0.5 ? -1 : 1, taper = Math.sin(Math.PI * y / H);
    blob(W / 2 + side * (7 + rn() * 5) * taper, y, 2 + rn() * 4, '112,88,60', 0.5 + rn() * 0.4);
  }
  for (let i = 0; i < 60; i++) {
    const y = 4 + rn() * (H - 8), taper = Math.sin(Math.PI * y / H);
    blob(W / 2 + (rn() - 0.5) * 6 * taper, y, (3 + rn() * 3) * (0.4 + 0.6 * taper), '34,24,15', 0.7 + rn() * 0.3);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export class GroundScars {
  constructor(scene, count = 32) {
    const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const base = new THREE.MeshLambertMaterial({ map: furrowTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.items = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, base.clone());
      m.visible = false; m.renderOrder = 0; m.rotation.order = 'YXZ';
      scene.add(m);
      this.items.push({ mesh: m, t: 0, life: 1 });
    }
    this.next = 0;
    this.floor = () => 0;
  }
  spawn(pos, yaw, len, width, life) {
    const it = this.items[this.next];
    this.next = (this.next + 1) % this.items.length;
    it.t = 0; it.life = life;
    const fx = Math.sin(yaw) * len * 0.5, fz = Math.cos(yaw) * len * 0.5;
    const hf = this.floor(pos.x + fx, pos.z + fz), hb = this.floor(pos.x - fx, pos.z - fz);
    it.mesh.position.set(pos.x, (hf + hb) * 0.5 + 0.03, pos.z);
    it.mesh.rotation.set(-Math.atan2(hf - hb, len), yaw, 0);
    it.mesh.scale.set(width * (0.85 + Math.random() * 0.3), 1, len);
    it.mesh.material.opacity = 0.9;
    it.mesh.visible = true;
  }
  update(dt) {
    for (const it of this.items) {
      if (!it.mesh.visible) continue;
      it.t += dt;
      if (it.t >= it.life) { it.mesh.visible = false; continue; }
      it.mesh.material.opacity = 0.9 * Math.min(1, (it.life - it.t) / (it.life * 0.4));
    }
  }
}
export function floatText(layer, text, cls) {
  const el = document.createElement('div');
  el.className = 'float ' + (cls || '');
  el.textContent = text;
  layer.appendChild(el);
  return { el, t: 0 };
}
const glowTex = (profile) => {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const r = Math.hypot(i + 0.5 - S / 2, j + 0.5 - S / 2) / (S / 2);
    const v = Math.max(0, Math.min(1, profile(r, i, j))) * 255;
    const k = (j * S + i) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const grain = (i, j) => 0.75 + 0.25 * Math.sin(i * 1.7 + Math.sin(j * 0.9) * 3) * Math.sin(j * 1.3 + Math.sin(i * 0.7) * 2);
export function makeChargeRing(scene) {
  const group = new THREE.Group();
  const disc = new THREE.PlaneGeometry(2, 2); disc.rotateX(-Math.PI / 2);
  const mk = (tex, color, size) => {
    const m = new THREE.Mesh(disc, hdrAdd(new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), 1.0));
    m.scale.setScalar(size);
    group.add(m);
    return m;
  };
  const band = (r0, w) => glowTex((r) => Math.exp(-((r - r0) / w) * ((r - r0) / w)));
  const fill = mk(glowTex((r, i, j) => (1 - r) * (1 - r) * 1.4 * grain(i, j)), 0xff6a1c, 1.0);
  const half = mk(band(0.65, 0.05), 0xff7a2a, 1.0);
  const full = mk(band(0.93, 0.05), 0xff8836, 1.08);
  group.position.y = 0.05;
  scene.add(group);
  return {
    group,
    update(pos, charge, t, active, heightFn) {
      group.position.set(pos.x, pos.y + 0.06, pos.z);
      if (heightFn) {
        const dx = heightFn(pos.x + 0.8, pos.z) - heightFn(pos.x - 0.8, pos.z);
        const dz = heightFn(pos.x, pos.z + 0.8) - heightFn(pos.x, pos.z - 0.8);
        group.rotation.set(-Math.atan2(dz, 1.6), 0, Math.atan2(dx, 1.6));
      }
      const a = active ? 1 : 0;
      fill.scale.setScalar(Math.max(0.01, charge * 1.0));
      fill.material.opacity = a * (0.12 + charge * 0.18);
      half.material.opacity = a * (charge >= 0.5 ? 0.55 : 0.18);
      full.material.opacity = a * (charge >= 1 ? 0.6 + Math.sin(t * 30) * 0.3 : 0.18);
    },
  };
}
