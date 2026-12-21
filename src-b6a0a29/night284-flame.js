import * as THREE from 'three';
import { NIGHT284 } from './night284-data.js';
export const FLAME284 = {
  file: 'night284',
  nodes: { shut: 'Shutter284', open: 'ShutterUp284' },
  quad: { w: 0.44, h: 0.74, y0: -0.09, fwd: 0.046 },
  body: { w: 0.076, h: 0.3 },
  licks: 3,
  gain: 1.25,
  size: { k0: 0.64, k1: 0.36, flick: 0.5 },
  bend: { k: 0.3, max: 1.1, ease: 6 },
  stand: { scale: 1.08, seed: 0.37 },
  held: { seed: 0.11 },
  ember: { hot: 2.5, held0: 0.12, heldK: 3.1, breathe: 0.16 },
  sparks: {
    rise: [0.14, 0.4],
    risen: { speed: 0.5, up: 1.25, spread: 0.05, size: 0.62 },
    pop: { n: [2, 4], speed: 1.5, up: 1.1, spread: 0.12, size: 0.6 },
    smoke: [0.35, 0.7],
    puff: { speed: 0.1, up: 0.5, spread: 0.03, size: 0.3, alpha: 0.1 },
    stand: [0.7, 1.6], standNear: 16,
  },
};
export const FLAME284_VS = `precision highp float;
in vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
out vec2 vP;
void main() {
  vP = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
export const FLAME284_FS = `precision highp float;
precision highp sampler2D;
uniform sampler2D uNoise;
uniform float uTime;   // s
uniform float uK;      // 0 out .. 1 full light
uniform float uSeed;   // each flame its own
uniform float uBend;   // the tip trailing sideways, in body half-widths
uniform float uGain;
uniform float uSrgb;   // 1: drawn straight to the screen (low quality has no post) - encode here
in vec2 vP;            // m in the quad: x across, y up from the flame's base
out vec4 fragColor;
const float W = ${FLAME284.body.w.toFixed(4)};
const float H0 = ${FLAME284.body.h.toFixed(4)};

// a teardrop: 1 on its axis .. 0 on its outline (below 0 outside). y: 0 its base .. 1 its tip
float tear(float x, float y, float w) {
  float prof = smoothstep(-0.24, 0.2, y) * pow(clamp(1.0 - y, 0.0, 1.0), 0.7);
  return 1.0 - abs(x) / (w * max(prof, 0.002));
}
// the same with an open foot (it stands on the head: broad there, not a point)
float body(float x, float y, float w) {
  float prof = mix(0.74, 1.0, smoothstep(-0.1, 0.22, y)) * pow(clamp(1.0 - y, 0.0, 1.0), 0.7);
  return 1.0 - abs(x) / (w * max(prof, 0.002));
}

void main() {
  float t = uTime;
  float k = clamp(uK, 0.0, 1.0);
  float H = H0 * (0.62 + 0.38 * k);
  float y = vP.y / H;
  float yy = max(y, 0.0);
  // the air rising through it: two scrolling layers that tear the outline, a slow one that sways the column
  vec2 q = vec2(vP.x * 3.3, vP.y * 1.4);
  float n1 = texture(uNoise, q + vec2(uSeed, -t * 0.92)).r;
  float n2 = texture(uNoise, q * 2.3 + vec2(uSeed * 1.7 + 0.31, -t * 1.8)).g;
  float n3 = texture(uNoise, vec2(t * 0.12 + uSeed * 0.7, vP.y * 0.85 - t * 0.45)).b;
  float n4 = texture(uNoise, q * 5.1 + vec2(0.63 - uSeed, -t * 3.1)).a;
  float sway = (n3 - 0.5) * 2.0;
  float x = vP.x - W * (uBend * yy * yy + sway * 0.85 * yy * (0.3 + yy) + (n1 - 0.5) * 1.5 * yy);
  // what the rising air eats out of the outline: little at the base, tongues from the middle up, shreds at the tip
  float eat = (1.0 - n2) * (0.06 + 0.85 * yy + 0.75 * yy * yy) + (1.0 - n1) * 0.4 * yy + (n4 - 0.5) * 0.3 * yy;
  // three teardrops, one inside the other, each pushed about a little differently
  float fO = body(x, y, W) - eat;
  float fM = body(x + W * 0.16 * (n2 - 0.5), y / 0.8, W * 0.66) - eat * 0.8;
  float fC = body(x + W * 0.2 * (n1 - 0.5), y / 0.55, W * 0.36) - eat * 0.55;
  float foot = smoothstep(-0.13, 0.0, y);                   // it rises out of the head's crown
  // the licks: each peels off the upper body, climbs, thins and goes out; a new one starts elsewhere
  float lick = -1.0;
  for (int i = 0; i < ${FLAME284.licks}; i++) {
    float fi = float(i);
    float ph0 = t * (0.86 + 0.29 * fi) + uSeed * 3.1 + fi * 0.41;
    float ph = fract(ph0);
    float rx = fract(sin(floor(ph0) * 12.9898 + fi * 78.233 + uSeed * 3.7) * 43758.5453) - 0.5;
    float lx = x - W * (rx * 1.15 * (1.0 - 0.35 * ph) + (n2 - 0.5) * 0.6);
    float la = tear(lx, (y - 0.44 - 0.78 * ph) / (0.5 - 0.14 * ph), W * (0.56 - 0.28 * ph));
    la -= (1.0 - n2) * 0.22 + ph * ph * 0.8 + (1.0 - smoothstep(0.0, 0.16, ph)) * 0.9;
    lick = max(lick, la);
  }
  float outer = smoothstep(0.0, 0.24, max(fO, lick)) * foot;
  float mid = smoothstep(0.0, 0.3, max(fM, lick - 0.22)) * foot;
  float core = smoothstep(0.0, 0.34, fC) * foot;
  float cool = smoothstep(0.2, 1.15, y);                     // toward the tips: deeper orange, then red
  vec3 col = mix(vec3(1.0, 0.2, 0.025), vec3(0.8, 0.09, 0.01), cool) * outer * 0.85;
  col = mix(col, mix(vec3(1.0, 0.47, 0.07), vec3(1.0, 0.3, 0.04), cool) * 1.05, mid);
  col = mix(col, vec3(1.0, 0.84, 0.48) * 1.28, core);
  // the base: thin and blue where the gas has only just caught
  float base = 1.0 - smoothstep(-0.02, 0.09, y);
  col = mix(col, col * vec3(0.06, 0.4, 1.0) + vec3(0.03, 0.17, 0.5) * outer, base * 0.8 * (1.0 - 0.85 * core));
  float alpha = clamp(outer * 0.2 + mid * 0.3 + core * 0.36, 0.0, 0.86) * (1.0 - 0.6 * base);
  // the glow of the air round it
  vec2 hv = vec2(vP.x, (vP.y - H * 0.36) * 0.55);
  col += vec3(1.0, 0.42, 0.1) * 0.075 * exp(-dot(hv, hv) / 0.011);
  // soot: a thin dark wisp wandering up from the tip (it darkens what is behind it; the flame's light warms it)
  float wy = (vP.y - H * 0.82) / 0.3;
  float wx = vP.x - W * (sway * 1.5 * (0.5 + wy) + uBend * (1.0 + wy) + (n1 - 0.5) * 1.8 * wy);
  float wisp = smoothstep(0.0, 0.25, wy) * (1.0 - smoothstep(0.4, 1.0, wy));
  wisp *= (1.0 - smoothstep(0.25, 1.0, abs(wx) / (W * (0.3 + 0.95 * wy)))) * smoothstep(0.25, 0.7, n2 + 0.35 * n4);
  float soot = wisp * 0.3 * (1.0 - outer);
  col = col * uGain * (0.3 + 0.7 * k) + vec3(0.07, 0.04, 0.025) * soot * k;
  alpha = alpha * (0.45 + 0.55 * k) + soot * k;
  // nothing at the quad's own edge
  float edge = (1.0 - smoothstep(0.17, 0.215, abs(vP.x))) * (1.0 - smoothstep(0.55, 0.64, vP.y)) * smoothstep(-0.088, -0.06, vP.y);
  col *= edge; alpha *= edge;
  if (uSrgb > 0.5) { col = col / (1.0 + 0.22 * col); col = pow(col, vec3(0.4545)); }
  fragColor = vec4(col, alpha);
}`;
function noiseTexture() {
  const N = 64, data = new Uint8Array(N * N * 4);
  let s = 284284;
  const rand = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const lattice = (c) => { const g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = rand(); return { c, g }; };
  const at = (L, u, v) => {
    const x = u * L.c, y = v * L.c, x0 = Math.floor(x), y0 = Math.floor(y);
    let fx = x - x0, fy = y - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const i = (a, b) => L.g[((b % L.c + L.c) % L.c) * L.c + ((a % L.c + L.c) % L.c)];
    return (i(x0, y0) * (1 - fx) + i(x0 + 1, y0) * fx) * (1 - fy) + (i(x0, y0 + 1) * (1 - fx) + i(x0 + 1, y0 + 1) * fx) * fy;
  };
  const ch = [[lattice(8), lattice(16)], [lattice(8), lattice(16)], [lattice(4), lattice(8)], [lattice(8), lattice(16)]];
  for (let yv = 0; yv < N; yv++) for (let xv = 0; xv < N; xv++) for (let c = 0; c < 4; c++) {
    const v = 0.66 * at(ch[c][0], (xv + 0.5) / N, (yv + 0.5) / N) + 0.34 * at(ch[c][1], (xv + 0.5) / N, (yv + 0.5) / N);
    data[(yv * N + xv) * 4 + c] = Math.max(0, Math.min(255, Math.round((0.5 + (v - 0.5) * 1.5) * 255)));
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.name = 'night284-noise'; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; tex.needsUpdate = true;
  return tex;
}
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
export function makeFlames284(d) {
  if (!NIGHT284.on) return null;
  const Fc = FLAME284, Q = Fc.quad, SP = Fc.sparks;
  const noise = noiseTexture();
  const geo = new THREE.PlaneGeometry(Q.w, Q.h); geo.translate(0, Q.y0 + Q.h / 2, Q.fwd);
  const right = new THREE.Vector3(), at = new THREE.Vector3();
  const T = { riseT: 0.3, smokeT: 0.2, standT: 1 };
  function make(seed = 0) {
    const mat = new THREE.RawShaderMaterial({
      name: 'Night284 Flame', glslVersion: THREE.GLSL3, vertexShader: FLAME284_VS, fragmentShader: FLAME284_FS,
      uniforms: { uNoise: { value: noise }, uTime: { value: 0 }, uK: { value: 1 }, uSeed: { value: seed }, uBend: { value: 0 }, uGain: { value: Fc.gain }, uSrgb: { value: 0 } },
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const m = new THREE.Mesh(geo, mat); m.name = 'Flame284'; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3; m.frustumCulled = false;
    m.onBeforeRender = (renderer) => { const v = renderer.getRenderTarget() ? 0 : 1; if (mat.uniforms.uSrgb.value !== v) { mat.uniforms.uSrgb.value = v; mat.uniformsNeedUpdate = true; } };
    const g = new THREE.Group(); g.name = 'Flame279'; g.add(m);
    g.userData.u284 = mat.uniforms; g.userData.s284 = { x: NaN, y: 0, z: 0, bend: 0 };
    return g;
  }
  function held(g, on, k, flick, now, dt) {
    const u = g.userData.u284, s = g.userData.s284;
    g.visible = on;
    u.uTime.value = now % 4096; u.uK.value = k;
    if (!on) { s.x = NaN; s.bend = 0; u.uBend.value = 0; return; }
    const sc = (Fc.size.k0 + Fc.size.k1 * k) * (1 + Fc.size.flick * (flick - 1));
    g.scale.set(sc, sc, sc);
    g.lookAt(d.camera.position.x, g.position.y, d.camera.position.z);
    let want = 0;
    if (Number.isFinite(s.x) && dt > 1e-4) {
      right.set(1, 0, 0).applyQuaternion(g.quaternion);
      want = clamp(-((g.position.x - s.x) * right.x + (g.position.z - s.z) * right.z) / dt * Fc.bend.k, -Fc.bend.max, Fc.bend.max);
    }
    s.x = g.position.x; s.y = g.position.y; s.z = g.position.z;
    s.bend += (want - s.bend) * (1 - Math.exp(-dt * Fc.bend.ease));
    u.uBend.value = s.bend;
  }
  function stand(g, standObj, now) {
    const u = g.userData.u284;
    u.uTime.value = now % 4096; u.uK.value = 1;
    g.visible = true;
    g.scale.setScalar(Fc.stand.scale);
    g.rotation.y = Math.atan2(d.camera.position.x - standObj.position.x, d.camera.position.z - standObj.position.z) - standObj.rotation.y;
  }
  function sparks(dt, g, k, crackled, standFlame, hunterPos) {
    const P = d.particles;
    if (!P) return;
    if (g && g.visible && k > 0.2) {
      const sc = g.scale.y;
      T.riseT -= dt; T.smokeT -= dt;
      if (T.riseT <= 0) { T.riseT = rnd(SP.rise[0], SP.rise[1]); at.copy(g.position); at.y += rnd(0.05, 0.2) * sc; P.burst('ember', at, 1, SP.risen); }
      if (T.smokeT <= 0) { T.smokeT = rnd(SP.smoke[0], SP.smoke[1]); at.copy(g.position); at.y += 0.3 * sc; P.burst('vapour', at, 1, SP.puff); }
      if (crackled) { at.copy(g.position); at.y += 0.06 * sc; P.burst('spark', at, Math.round(rnd(SP.pop.n[0], SP.pop.n[1])), SP.pop); }
    }
    if (standFlame && hunterPos) {
      T.standT -= dt;
      if (T.standT <= 0) {
        T.standT = rnd(SP.stand[0], SP.stand[1]);
        standFlame.getWorldPosition(at);
        const dx = at.x - hunterPos.x, dz = at.z - hunterPos.z;
        if (dx * dx + dz * dz < SP.standNear * SP.standNear) { at.y += rnd(0.06, 0.2); P.burst('ember', at, 1, SP.risen); }
      }
    }
  }
  function ownEmber(torch) {
    const mine = [];
    const map = new Map();
    torch.traverse((m) => {
      if (!m.isMesh) return;
      const swap = (mt) => { if (!mt || !/Ember/.test(mt.name)) return mt; if (!map.has(mt)) { const c = mt.clone(); c.name = mt.name; map.set(mt, c); mine.push(c); } return map.get(mt); };
      m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
    });
    return mine;
  }
  function embers(standMats, heldMats, k, now) {
    const b = 1 + Fc.ember.breathe * (Math.sin(now * 2.3) * 0.6 + Math.sin(now * 5.9 + 1.1) * 0.4);
    for (const m of standMats) m.emissiveIntensity = Fc.ember.hot * b;
    for (const m of heldMats) m.emissiveIntensity = (Fc.ember.held0 + Fc.ember.heldK * k) * (2 - b);
  }
  function shutter(lantern, shut) {
    const a = lantern.userData.shut284 ?? (lantern.userData.shut284 = lantern.getObjectByName(Fc.nodes.shut) || null);
    const b = lantern.userData.open284 ?? (lantern.userData.open284 = lantern.getObjectByName(Fc.nodes.open) || null);
    if (a) a.visible = !!shut;
    if (b) b.visible = !shut;
  }
  return { make, held, stand, sparks, ownEmber, embers, shutter, T };
}
