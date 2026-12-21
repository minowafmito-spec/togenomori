const Q = typeof location !== 'undefined' ? location.search : '';
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SEAFIN333 = {
  on: !/[?&]seafin333=0\b/.test(Q),
  ring: { spurt: [0.09, 0.045], rim: [0.96, 1.04], sink: 0.4 },
  burrow: { near: 70, pops: [1.4, 3.2], group: [0, 2.99], gap: [0.12, 0.32], spread: 0.45, life: 7.5, drift: 0.06,
    spit: [3.0, 6.0], spitNear: 36, mound: [0.16, 0.13, 0.095], rough: 0.38, H: 0.56, breath: 0.36 },
};
const NB = 6;
export const BOIL333_U = { uBb333: { value: new Float32Array(NB * 4) }, uBc333: { value: new Float32Array(4) } };
const BB = BOIL333_U.uBb333.value, BC = BOIL333_U.uBc333.value;
let nextB = 0;
export function boilAdd333(x, z, k = 1) {
  if (!Number.isFinite(x + z + k)) return;
  const o = nextB * 4; nextB = (nextB + 1) % NB;
  BB[o] = x; BB[o + 1] = z; BB[o + 2] = 0; BB[o + 3] = Math.min(1, Math.max(0, k));
}
export function boilStep333(dt, cx, cz, dx = 0, dz = 0) {
  let n = 0;
  const L = SEAFIN333.burrow.life, d = dt > 0 ? Math.min(dt, 1) : 0;
  for (let i = 0; i < NB; i++) {
    const o = i * 4;
    if (!(BB[o + 3] > 0)) continue;
    BB[o + 2] += d;
    if (BB[o + 2] > L) { BB[o + 3] = 0; continue; }
    BB[o] += dx * d; BB[o + 1] += dz * d; n++;
  }
  BC[0] = Number.isFinite(cx) ? cx : 0; BC[1] = Number.isFinite(cz) ? cz : 0; BC[3] = n;
  return n;
}
export function boilClear333() { BB.fill(0); BC.fill(0); nextB = 0; }
export const BOIL333_GL = `
uniform vec4 uBb333[${NB}]; uniform vec4 uBc333;
// SEAFIN333 the burrow's breath under the flood: where a bubble breaks, a white boil; its ring of foam goes out from it, thins
// and drifts; rings of ripples run out over the surface in the light. -> the foam's share; g += the ripples' slope (x, z)
float boil333(vec2 p, inout vec2 g) {
  if (uBc333.w < 0.5) return 0.0;
  vec2 o = p - uBc333.xy;
  if (dot(o, o) > 64.0) return 0.0;
  float c = 0.0;
  for (int i = 0; i < ${NB}; i++) {
    vec4 b = uBb333[i];
    if (b.w <= 0.0) continue;
    vec2 d = p - b.xy; float r = length(d), a = b.z;
    float core = (1.0 - smoothstep(0.1, 0.22 + 0.45 * min(a, 0.7), r)) * exp(-a * 2.2);
    float R = 0.18 + 1.7 * (1.0 - exp(-a * 0.5)), w = 0.07 + 0.09 * sqrt(a), q = (r - R) / w;
    float ring = exp(-q * q) * exp(-a * 0.38);
    c = max(c, b.w * max(core, 0.55 * ring));
    float e = r - a * 1.6, rip = sin(r * 11.0 - a * 17.6) * exp(-e * e * 3.0) * exp(-a * 0.8);
    g += d / max(r, 0.001) * rip * 0.22 * b.w;
  }
  return c;
}
`;
export const BOIL333_USE = {
  foam: '    vec2 gB333 = vec2(0.0); c9 = max(c9, boil333(p, gB333)); // SEAFIN333 the burrow\'s boils: their foam\n',
  normal: '    nW297 = normalize(nW297 - vec3(gB333.x, 0.0, gB333.y)); // SEAFIN333 their ripples\n',
};
const RING_GL = `
  { // SEAFIN333 the sand over it darkens, its cracks run out to the ring, the ring breaks open and its lip is pushed up; it sinks
    vec2 q3 = vMapUv * 2.0 - 1.0; float r3 = length(q3) * 1.12, k3 = clamp(uK333, 0.0, 1.0);
    float g3 = mix(0.42, 1.0, smoothstep(0.0, 0.6, k3)), in3 = 1.0 - smoothstep(g3 - 0.08, g3, r3);
    float a3 = 0.0;
    #ifdef USE_MAP
      a3 = sampledDiffuseColor.a;
    #endif
    float f3 = 0.12 + 0.98 * k3, cr3 = a3 * (1.0 - smoothstep(f3 - 0.1, f3, r3)) * (1.0 - smoothstep(0.86, 0.92, r3));
    float e3 = (r3 - 1.0) / 0.03, rim3 = exp(-e3 * e3) * (0.4 + 0.6 * smoothstep(0.05, 0.45, k3));
    float l3 = (r3 - 1.07) / 0.045, lip3 = exp(-l3 * l3) * smoothstep(0.15, 0.6, k3);
    wet333 = in3 * smoothstep(0.0, 0.3, k3);
    vec3 c3 = mix(vec3(0.12, 0.098, 0.074), vec3(0.045, 0.036, 0.027), clamp(1.0 - r3, 0.0, 1.0) * k3);
    c3 = mix(c3, vec3(0.016, 0.012, 0.009), clamp(max(cr3 * in3, rim3), 0.0, 1.0));
    c3 = mix(c3, vec3(0.3, 0.255, 0.2), lip3 * (1.0 - rim3));
    diffuseColor.rgb = c3;
    diffuseColor.a = clamp(max(max(wet333 * 0.94, rim3), lip3 * 0.75), 0.0, 1.0) * opacity;
    bowl333 = 0.35 * k3 * (1.0 - smoothstep(0.9, 1.0, r3));
  }`;
export function ring333(m, U) {
  if (!m) return m;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uK333 = U;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uK333; float wet333 = 0.0, bowl333 = 0.0;')
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + RING_GL)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.2, wet333);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  { vec2 q3n = vMapUv * 2.0 - 1.0; normal = normalize(normal + (viewMatrix * vec4(-q3n.x, 0.0, q3n.y, 0.0)).xyz * bowl333); }');
  };
  m.customProgramCacheKey = () => 'crab331-ring333';
  m.needsUpdate = true;
  return m;
}
export const GLINT333 = {
  vs: `attribute vec4 aG; uniform float uT; varying vec2 vQ; varying float vA; varying float vB;
void main() {
  vec4 mv = viewMatrix * vec4(aG.xyz, 1.0);
  float d = length(mv.xyz), h = fract(sin(dot(aG.xz, vec2(12.9898, 78.233))) * 43758.5453);
  float f = fract(uT / (2.4 + 1.4 * h) + h * 7.0), b = smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(0.07, 0.3, f));
  float ca = cos(0.5 * b + h * 3.0), sa = sin(0.5 * b + h * 3.0);
  vQ = mat2(ca, sa, -sa, ca) * position.xy; vB = b;
  float nr = mix(0.2, 1.0, smoothstep(1.0, 5.0, d));
  vA = aG.w * (0.14 + 1.5 * b * nr) * exp(-d / 16.0) * (1.0 - smoothstep(10.0, 22.0, d));
  mv.xyz += vec3(position.xy * max(0.06, min(d, 9.0) * 0.075) * (0.45 + 1.2 * b), 0.0) + normalize(-mv.xyz) * 0.12;
  gl_Position = projectionMatrix * mv;
}`,
  fs: `varying vec2 vQ; varying float vA; varying float vB;
void main() {
  vec2 q = abs(vQ); float r = length(vQ);
  float core = pow(max(0.0, 1.0 - r * 4.0), 2.0) * 0.8;
  float ray = max(pow(max(0.0, 1.0 - q.x), 3.0) * pow(max(0.0, 1.0 - 18.0 * q.y), 2.0), pow(max(0.0, 1.0 - q.y), 3.0) * pow(max(0.0, 1.0 - 18.0 * q.x), 2.0));
  vec2 e = abs(vec2(vQ.x + vQ.y, vQ.x - vQ.y)) * 0.7071;
  float ray2 = max(pow(max(0.0, 1.0 - e.x * 1.7), 3.0) * pow(max(0.0, 1.0 - 24.0 * e.y), 2.0), pow(max(0.0, 1.0 - e.y * 1.7), 3.0) * pow(max(0.0, 1.0 - 24.0 * e.x), 2.0)) * 0.5;
  float a = core + (ray + ray2) * (0.3 + 0.7 * vB) + pow(max(0.0, 1.0 - r), 4.0) * 0.12 * vB;
  gl_FragColor = vec4(vec3(1.5, 1.85, 1.75) * a * vA, 1.0);
}`,
};
const CLOTH333_GL = `
  { // SEAFIN333 under the bay the red cloth is old and wet: dulled toward brown and darker, still red
    vec3 c6 = diffuseColor.rgb, s6 = sqrt(max(c6, vec3(0.0)));
    float red6 = smoothstep(0.36, 0.52, (s6.r - max(s6.g, s6.b)) / max(s6.r, 0.001)) * smoothstep(0.12, 0.25, s6.r);
    float l6 = dot(c6, vec3(0.2126, 0.7152, 0.0722));
    diffuseColor.rgb = mix(c6, mix(vec3(l6), c6, 0.34) * vec3(0.66, 0.58, 0.5), red6);
  }`;
export function sunkCloth333(base) {
  if (!base || !base.isMaterial) return base || null;
  const m = base.clone(), hook = base.onBeforeCompile, key = base.customProgramCacheKey;
  m.name = (base.name || 'Gate') + ' (sunk333)';
  m.onBeforeCompile = function (sh, r) {
    if (typeof hook === 'function') hook.call(base, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + CLOTH333_GL);
  };
  m.customProgramCacheKey = function () { return (typeof key === 'function' ? String(key.call(base)) : '') + '|sunk333'; };
  m.needsUpdate = true;
  return m;
}
export const AMA333 = { warm: [0.04, 0.12], dark: [0.12, 0.24], sat: [0.25, 0.5], ref: 0.3, gamma: 0.3, lo: 0.8, hi: 1.05, white: 0.82,
  tint: [1.0, 0.99, 0.965], hair: 0.55, flat: 0.45, hairFlat: 0.5 };
const VL = new Float32Array(256);
for (let i = 0; i < 256; i++) VL[i] = AMA333.white * Math.min(AMA333.hi, Math.max(AMA333.lo, Math.pow(Math.max(i / 255, 1e-4) / AMA333.ref, AMA333.gamma)));
export function isogi333(r, g, b, out, A = AMA333) {
  const R = r / 255, G = g / 255, B = b / 255, v = Math.max(R, G, B), mn = Math.min(R, G, B), sat = v > 1e-4 ? (v - mn) / v : 0;
  const L = Math.min(255, Math.max(0, Math.round(0.299 * r + 0.587 * g + 0.114 * b)));
  const hair = (1 - ss(A.dark[0], A.dark[1], v)) * (1 - ss(A.sat[0], A.sat[1], sat));
  const cloth = (1 - ss(A.warm[0], A.warm[1], R - B)) * (1 - hair);
  const V = A === AMA333 ? VL[L] : A.white * Math.min(A.hi, Math.max(A.lo, Math.pow(Math.max(L / 255, 1e-4) / A.ref, A.gamma)));
  const hk = 1 + (A.hair - 1) * hair;
  out[0] = Math.round(Math.min(1, (R + (A.tint[0] * V - R) * cloth) * hk) * 255);
  out[1] = Math.round(Math.min(1, (G + (A.tint[1] * V - G) * cloth) * hk) * 255);
  out[2] = Math.round(Math.min(1, (B + (A.tint[2] * V - B) * cloth) * hk) * 255);
  out[3] = cloth * A.flat + hair * A.hairFlat;
  return out;
}
const OWN_KEYS = ['mapping', 'channel', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'format', 'type', 'colorSpace', 'flipY', 'generateMipmaps', 'premultiplyAlpha', 'unpackAlignment', 'matrixAutoUpdate', 'rotation'];
function ownTex(src, img) {
  const t = new src.constructor(img);
  for (const k of OWN_KEYS) if (k in src) t[k] = src[k];
  t.offset?.copy?.(src.offset); t.repeat?.copy?.(src.repeat); t.center?.copy?.(src.center);
  t.name = (src.name || 'tex') + ' (isogi333)'; t.needsUpdate = true;
  return t;
}
const baked = new WeakMap();
const going = new WeakMap();
const swap = (m, srcMap, srcN, own) => { if (m.map === srcMap) m.map = own.map; if (own.normal && srcN && m.normalMap === srcN) m.normalMap = own.normal; };
const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
export function isogiBake333(m, later = null) {
  if (!SEAFIN333.on || !m || !m.map || !m.map.image) return false;
  const done = baked.get(m.map);
  if (done) { swap(m, m.map, m.normalMap, done); return true; }
  const wait = going.get(m.map);
  if (wait) { if (!wait.includes(m)) wait.push(m); return true; }
  const doc = globalThis.document, img = m.map.image, w = img.width | 0, h = img.height | 0;
  if (!doc || typeof doc.createElement !== 'function' || !(w > 0 && h > 0)) return false;
  const canvas = (W, H) => { const c = doc.createElement('canvas'); if (!c || typeof c.getContext !== 'function') return null; c.width = W; c.height = H; return c; };
  const cA = canvas(w, h), xA = cA && cA.getContext('2d', { willReadFrequently: true });
  if (!xA) return false;
  const srcMap = m.map, srcN = m.normalMap, ni = srcN && srcN.image;
  let dA, dN = null, cN = null, xN = null;
  try {
    xA.drawImage(img, 0, 0, w, h); dA = xA.getImageData(0, 0, w, h);
    if (ni && (ni.width | 0) === w && (ni.height | 0) === h && (cN = canvas(w, h)) && (xN = cN.getContext('2d', { willReadFrequently: true }))) { xN.drawImage(ni, 0, 0, w, h); dN = xN.getImageData(0, 0, w, h); }
  } catch (e) { return false; }
  const p = dA.data, n = dN ? dN.data : null, q = [0, 0, 0, 0], rows = 16, mats = [m];
  going.set(srcMap, mats);
  let y = 0;
  const chunk = () => {
    const y1 = Math.min(h, y + rows);
    for (let i = y * w, e = y1 * w; i < e; i++) {
      const o = i * 4;
      isogi333(p[o], p[o + 1], p[o + 2], q);
      p[o] = q[0]; p[o + 1] = q[1]; p[o + 2] = q[2];
      if (n && q[3] > 0.004) {
        const f = q[3], X = (n[o] / 127.5 - 1) * (1 - f), Y = (n[o + 1] / 127.5 - 1) * (1 - f), Z = (n[o + 2] / 127.5 - 1) * (1 - f) + f, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
        n[o] = Math.round((X / l + 1) * 127.5); n[o + 1] = Math.round((Y / l + 1) * 127.5); n[o + 2] = Math.round((Z / l + 1) * 127.5);
      }
    }
    y = y1;
  };
  const step = (dl) => {
    const s = now(), left = dl && typeof dl.timeRemaining === 'function' ? dl.timeRemaining() : NaN, budget = left > 0 ? Math.min(8, Math.max(1.5, left - 1)) : 3;
    do chunk(); while (y < h && (!later || now() - s < budget));
    if (y < h) { later(step); return; }
    xA.putImageData(dA, 0, 0);
    const own = { map: ownTex(srcMap, cA), normal: null };
    if (dN) { xN.putImageData(dN, 0, 0); own.normal = ownTex(srcN, cN); }
    baked.set(srcMap, own); going.delete(srcMap);
    for (const k of mats) swap(k, srcMap, srcN, own);
  };
  if (later) later(step); else step();
  return true;
}
