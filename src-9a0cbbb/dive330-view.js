import * as THREE from 'three';
import { DIVE330, LIVE330 } from './dive330.js';
import { SUN330, WATER330 } from './dive330-glsl.js';
import { SEA329, TIDE329, inSea329 } from './sea329.js';
import { WAVE_GL329, RIP_GL329 } from './sea329-view.js';
import { SKY49_UNIFORMS } from './sky.js';
export const LOOK330 = {
  tint: [0.1, 0.66, 0.72], tintLow: [0.07, 0.6, 0.74], bright: 0.62, night: 0.05,
  night: 0.1, R: 64,
  sheet: { high: [64, 26], low: [40, 16], r: 46 },
  shafts: { high: 46, low: 22, cell: 3.8, len: 11, w: [0.07, 0.46], a: 0.07 },
  specks: { high: 420, low: 200, box: 13, size: 0.016 },
  bubbles: 72,
};
const VS_FOG = '#include <common>\n#include <fog_pars_vertex>\n', FS_FOG = '#include <common>\n#include <fog_pars_fragment>\n';
export function createDive330({ scene, camera, sea, low = false, sun = null }) {
  if (!DIVE330.on || !sea) return null;
  const U = { uT: { value: 0 }, uW: { value: 0 }, uBay: { value: 1 }, uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uSunK: { value: 1 }, uSunD: { value: new THREE.Vector3(0.637, 0.69, 0.345) }, uSunW: { value: new THREE.Vector3(...SUN330) }, uBody: { value: new THREE.Color() } };
  const group = new THREE.Group(); group.name = 'dive330'; group.visible = false; scene.add(group);
  const fogU = () => THREE.UniformsUtils.clone(THREE.UniformsLib.fog);
  const mat = (o) => new THREE.ShaderMaterial({ fog: true, defines: { NO_NET330: 1 }, ...o, uniforms: { ...fogU(), ...U, ...(o.uniforms || {}) } });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(LOOK330.R, 20, 14), mat({ side: THREE.BackSide, vertexShader: `${VS_FOG}void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`, fragmentShader: `${FS_FOG}void main() { gl_FragColor = vec4(fogColor, 1.0);\n#include <fog_fragment>\n}` }));
  shell.frustumCulled = false; shell.renderOrder = 2; group.add(shell);
  const [NA, NR] = LOOK330.sheet[low ? 'low' : 'high'], pos = [], idx = [];
  for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const r = LOOK330.sheet.r * Math.pow(j / NR, 1.7), a = (i + (j % 2) * 0.5) / NA * 2 * Math.PI; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA, c = a + NA, d = b + NA; if (j % 2) idx.push(a, c, d, a, d, b); else idx.push(a, c, b, b, c, d); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx);
  const roof = new THREE.Mesh(sg, mat({
    side: THREE.DoubleSide, uniforms: { tS329: sea.US.tS329, uS329: sea.US.uS329, tW329: sea.US.tW329, uB297: sea.view.uniforms.uB297, uT297: sea.view.uniforms.uT297 },
    vertexShader: `${VS_FOG}uniform vec4 uB297; uniform float uT297, uW, uBay;${WAVE_GL329}
varying vec3 vP;
void main() {
  vec3 w = (modelMatrix * vec4(position, 1.0)).xyz; w.y = uW;
  if (uBay > 0.5) { vec2 uv = (w.xz - uB297.xy) * uB297.zw; float k = in329(uv), f, b; if (k > 0.0) w.y += wave329(w.xz, shore329(uv).x, uT297, f, b) * k; }
  vP = w; vec4 mvPosition = viewMatrix * vec4(w, 1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `${FS_FOG}uniform sampler2D tW329; uniform float uT297, uSunK; uniform vec3 uZen, uHor, uSun, uSunD; varying vec3 vP;
void main() {
  vec2 p = vP.xz, g9r = vec2(0.0); float t = uT297;
${RIP_GL329}
  vec3 nG = normalize(cross(dFdx(vP), dFdy(vP))); nG *= nG.y < 0.0 ? -1.0 : 1.0;
  vec3 v = normalize(vP - cameraPosition), n = normalize(vec3(nG.x - 1.5 * g9r.x, nG.y, nG.z - 1.5 * g9r.y));
  float c = max(dot(v, n), 0.0), k = 1.0 - 1.777 * (1.0 - c * c);
  // under the surface again: the water it mirrors
  vec3 d = reflect(v, n), low = light330(d, uSunK) * 0.82, col = low;
  if (k > 0.0) {
    float q = sqrt(k), F = 0.02 + 0.98 * pow(1.0 - q, 4.0);
    vec3 r = normalize(1.333 * v + (q - 1.333 * c) * n);
    vec3 sky = mix(uHor, uZen, pow(clamp(r.y, 0.0, 1.0), 0.6));
    float s = max(dot(r, uSunD), 0.0);
    sky += uSun * uSunK * (6.0 * smoothstep(0.9965, 0.9995, s) + 0.7 * pow(s, 60.0) + 0.16 * pow(s, 8.0));
    col = mix(sky * vec3(0.8, 0.97, 0.96), low, F);
  }
  gl_FragColor = vec4(col, 1.0);
#include <fog_fragment>
}` }));
  roof.frustumCulled = false; roof.renderOrder = 1; group.add(roof);
  const S = LOOK330.shafts, nS = S[low ? 'low' : 'high'];
  const bg = new THREE.InstancedBufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]);
  bg.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: nS * 4 }, (_, i) => { const h = Math.sin((i + 1) * 78.233) * 43758.5453; return h - Math.floor(h); })), 4)); bg.instanceCount = nS;
  const shafts = new THREE.Mesh(bg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
    vertexShader: `attribute vec4 aS; uniform float uT, uW; uniform vec3 uSunW; varying vec2 vQ; varying float vA;
void main() {
  float R = ${(S.cell * 2.6).toFixed(2)}; vec3 ax = uSunW;
  // each keeps its own place in the water, the pattern of places repeats round the lens
  vec2 home = (aS.xy - 0.5) * 2.0 * R, at = cameraPosition.xz + mod(home - cameraPosition.xz + R, 2.0 * R) - R;
  vec3 top = vec3(at.x, uW, at.y), P = top - ax * position.y * ${S.len.toFixed(1)};
  vec3 side = normalize(cross(ax, P - cameraPosition));
  float w = mix(${S.w[0]}, ${S.w[1]}, aS.z * aS.z);
  P += side * position.x * w;
  vec4 mv = viewMatrix * vec4(P, 1.0); float d = length(mv.xyz);
  vQ = position.xy;
  float live = 0.5 + 0.5 * sin(uT * (0.35 + 0.5 * aS.w) + aS.z * 40.0);
  vA = live * live * smoothstep(1.4, 4.6, d) * exp(-d / 9.0) * (1.0 - smoothstep(0.75, 1.0, length(at - cameraPosition.xz) / R));
  gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform vec3 uBody, uSun; uniform float uSunK; varying vec2 vQ; varying float vA;
void main() {
  float x = 1.0 - vQ.x * vQ.x, a = x * x * vA * smoothstep(0.0, 0.05, vQ.y) * pow(1.0 - vQ.y, 1.6);
  gl_FragColor = vec4((uBody * 0.8 + uSun * vec3(0.10, 0.2, 0.2)) * uSunK * a * ${S.a.toFixed(3)} * 8.0, 1.0);
}` }));
  shafts.frustumCulled = false; shafts.renderOrder = 40; group.add(shafts);
  const C = LOOK330.specks, nP = C[low ? 'low' : 'high'], pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: nP * 3 }, () => Math.random() * C.box), 3));
  const specks = new THREE.Points(pg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uPx: { value: 700 } },
    vertexShader: `uniform float uT, uW, uPx; varying float vA;
void main() {
  float B = ${C.box.toFixed(1)}; vec3 q = position + vec3(sin(uT * 0.21 + position.y * 3.0) * 0.3 + uT * 0.05, sin(uT * 0.17 + position.x) * 0.25 - uT * 0.012, cos(uT * 0.19 + position.z * 2.0) * 0.3);
  vec3 P = cameraPosition + mod(q - cameraPosition + B * 0.5, B) - B * 0.5;
  vec4 mv = viewMatrix * vec4(P, 1.0); float d = length(mv.xyz), z = fract(position.x * 7.3);
  vA = smoothstep(0.5, 1.4, d) * (1.0 - smoothstep(B * 0.3, B * 0.5, d)) * (0.25 + 0.75 * z) * step(P.y, uW - 0.05);
  gl_PointSize = max(1.0, ${C.size} * (0.5 + z) * uPx / max(d, 0.4)); gl_Position = projectionMatrix * mv;
}`,
    fragmentShader: `uniform vec3 uBody; varying float vA; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float a = vA * max(0.0, 1.0 - dot(q, q)); gl_FragColor = vec4(uBody * 2.4, a * 0.55); }` }));
  specks.frustumCulled = false; specks.renderOrder = 41; group.add(specks);
  const nB = LOOK330.bubbles, bp = new Float32Array(nB * 3), bt = new Float32Array(nB * 2).fill(-99), bb = new THREE.BufferGeometry();
  bb.setAttribute('position', new THREE.BufferAttribute(bp, 3).setUsage(THREE.DynamicDrawUsage)); bb.setAttribute('aB', new THREE.BufferAttribute(bt, 2).setUsage(THREE.DynamicDrawUsage));
  const bubbles = new THREE.Points(bb, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: specks.material.uniforms,
    vertexShader: `attribute vec2 aB; uniform float uT, uW, uPx; varying float vA;
void main() {
  float a = uT - aB.x, s = aB.y; vec3 P = position; // (it comes free, runs up in a wavering line, grows a little)
  P += vec3(sin(a * 5.0 + s * 90.0), 0.0, cos(a * 4.3 + s * 70.0)) * 0.05 * min(1.0, a * 2.0); P.y += a * (0.55 + 9.0 * s);
  vec4 mv = viewMatrix * vec4(P, 1.0); float d = length(mv.xyz);
  vA = step(0.0, a) * step(P.y, uW - 0.02) * smoothstep(0.25, 0.8, d) * exp(-d / 9.0);
  gl_PointSize = min(60.0, (s * (1.0 + 0.12 * a)) * 2.0 * uPx / max(d, 0.3)); gl_Position = vA > 0.0 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}`,
    fragmentShader: `uniform vec3 uBody, uZen; varying float vA; void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;
  float rim = smoothstep(0.35, 0.95, r), hi = smoothstep(0.3, 0.0, length(q - vec2(-0.3, -0.42))); gl_FragColor = vec4(uBody * 1.6 + vec3(1.2) * hi, vA * (0.12 + 0.6 * rim + hi)); }` }));
  bubbles.frustumCulled = false; bubbles.renderOrder = 42; group.add(bubbles);
  let iB = 0;
  const bubble = (x, y, z, n = 5, spread = 0.12, size = 0.008, late = 0.5) => { for (let i = 0; i < n; i++) { const o = iB++ % nB; bp[o * 3] = x + (Math.random() - 0.5) * spread * 2; bp[o * 3 + 1] = y + (Math.random() - 0.5) * spread; bp[o * 3 + 2] = z + (Math.random() - 0.5) * spread * 2; bt[o * 2] = U.uT.value + Math.random() * late; bt[o * 2 + 1] = size * (0.4 + 1.2 * Math.random() ** 2); } bb.attributes.position.needsUpdate = true; bb.attributes.aB.needsUpdate = true; };
  const pu = { uQ: { value: new THREE.Vector4(0, 0, 0, 9) } }, puff = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ...pu },
    vertexShader: 'uniform vec4 uQ; varying vec2 vQ; void main() { vQ = position.xy; vec4 mv = viewMatrix * vec4(uQ.xyz, 1.0); mv.xy += position.xy * (0.16 + 0.75 * (1.0 - exp(-uQ.w * 1.1))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec4 uQ; uniform vec3 uBody; varying vec2 vQ; void main() { float r = length(vQ), a = atan(vQ.y, vQ.x), w = 0.7 + 0.16 * sin(a * 3.0 + uQ.w) + 0.1 * sin(a * 7.0 - uQ.w * 1.7 + 2.0); float k = smoothstep(w, w * 0.15, r) * exp(-uQ.w * 1.25); gl_FragColor = vec4(mix(vec3(0.16, 0.012, 0.01), uBody * 0.5, 0.35), 0.75 * k); }' }));
  puff.frustumCulled = false; puff.renderOrder = 41; puff.visible = false; group.add(puff);
  const stain = (x, y, z) => { pu.uQ.value.set(x, y, z, 0); puff.visible = true; };
  let air = null; const hid = [];
  const keep = { near: 0, far: 0, c: new THREE.Color(), bg: new THREE.Color(), on: false, camFar: 0 }, stat = { frames: 0 };
  const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  function frame(dt, W, still, sunK, gl = null) {
    const on = LIVE330.lens && camera.position.y < W + 0.02;
    U.uT.value = (U.uT.value + Math.max(0, dt)) % 4096;
    if (puff.visible) { pu.uQ.value.w += Math.max(0, dt); if (pu.uQ.value.w > 4) puff.visible = false; }
    if (group.visible !== on) group.visible = on;
    if (!on) return false;
    const f = scene.fog, l = lum(f.color), z = SKY49_UNIFORMS.uS49Zen.value, h = SKY49_UNIFORMS.uS49Hor.value, hl = Math.max(1e-4, 0.2126 * h.x + 0.7152 * h.y + 0.0722 * h.z), q = l / hl;
    keep.near = f.near; keep.far = f.far; keep.c.copy(f.color); if (scene.background && scene.background.isColor) keep.bg.copy(scene.background); keep.on = true;
    U.uHor.value.copy(f.color).multiplyScalar(1.15); U.uZen.value.setRGB(z.x * q, z.y * q, z.z * q); if (sun) U.uSun.value.copy(sun.color).multiplyScalar(l * 2.2); U.uSunK.value = sunK; U.uW.value = still;
    if (sun) { const d = U.uSunD.value.copy(sun.position).sub(sun.target.position).normalize(); U.uSunW.value.set(d.x / 1.333, Math.sqrt(1 - (d.x * d.x + d.z * d.z) / 1.777), d.z / 1.333); } U.uBay.value = inSea329(camera.position.x, camera.position.z) ? 1 : 0;
    const t = low ? LOOK330.tintLow : LOOK330.tint, b = LOOK330.bright * (low ? 1.5 : 1) * Math.max(l, LOOK330.night);
    U.uBody.value.setRGB(t[0] * b, t[1] * b, t[2] * b); f.color.copy(U.uBody.value); if (scene.background && scene.background.isColor) scene.background.copy(f.color);
    f.near = -1000 * (1 + Math.round(Math.max(0, Math.min(1, sunK)) * 10)) + still; f.far = U.uT.value;
    group.position.copy(camera.position); group.updateMatrixWorld();
    if (gl) specks.material.uniforms.uPx.value = gl.domElement.height * camera.projectionMatrix.elements[5] * 0.5;
    keep.camFar = camera.far; camera.far = LOOK330.R + 8; camera.updateProjectionMatrix();
    if (!air) air = scene.children.filter((o) => o.userData.air330); for (const o of air) if (o.visible) { o.visible = false; hid.push(o); }
    stat.frames++;
    return true;
  }
  function after() { if (!keep.on) return; keep.on = false; while (hid.length) hid.pop().visible = true; const f = scene.fog; f.near = keep.near; f.far = keep.far; f.color.copy(keep.c); if (scene.background && scene.background.isColor) scene.background.copy(keep.bg); camera.far = keep.camFar; camera.updateProjectionMatrix(); }
  return { frame, after, bubble, stain, group, U, stat, get under() { return group.visible; } };
}
