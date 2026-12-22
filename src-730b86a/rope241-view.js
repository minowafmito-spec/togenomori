import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { ROPE241, rstate241, ropeShape241 } from './rope241.js';
import { LEDGE387 } from './ledge387.js';
export const ROPEVIEW241 = {
  file: 'assets/models/rope241.glb',
  seg: 20, sides: 4, r: 0.02, color: 0x8f7a52,
  lay: { r: 0.016, sides: 8, lay: 0.12, deep: 0.005, near: [0.55, 1.3], color: 0xa08a60 },
  hip: { pos: [-0.2, 0.02, -0.02], rot: [Math.PI, 0.4, 0.22] },
  tint: [0.6, 0.56, 0.54],
  swing: 0.42,
  marker: { r: [0.14, 0.2], size: 0.03, min: 0.5, max: 3, on: 0xfff0c4, off: 0x9a9a9a, alpha: [0.95, 0.28], far: 8 },
};
const COS7 = [], SIN7 = [];
for (let j = 0; j <= ROPEVIEW241.lay.sides; j++) { const a = j / ROPEVIEW241.lay.sides * Math.PI * 2; COS7.push(Math.cos(a)); SIN7.push(Math.sin(a)); }
function laid387(mat, L) {
  mat.color.setHex(L.color);
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLay387;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLay387 = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vLay387;
float strand387(vec2 q) { return abs(sin(3.14159265 * (3.0 * q.x + q.y / ${(L.lay / 3).toFixed(4)}))); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float dl387 = length(vViewPosition);
if (dl387 < ${L.near[1].toFixed(2)}) { float n387 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (n387 >= (dl387 - ${L.near[0].toFixed(2)}) / ${(L.near[1] - L.near[0]).toFixed(2)}) discard; }
float seen387 = 1.0 - smoothstep(0.25, 0.8, fwidth(vLay387.y) / ${(L.lay / 3).toFixed(4)});
float h387 = strand387(vLay387);
float f387 = 0.5 + 0.5 * sin(6.2831853 * (vLay387.y * 26.0 - vLay387.x * 31.0) + 2.0 * sin(vLay387.y * 61.0));
float b387 = 0.5 + 0.5 * sin(vLay387.y * 2.7 + sin(vLay387.y * 7.1));
diffuseColor.rgb *= mix(0.86, mix(0.34, 1.06, smoothstep(0.0, 0.55, h387)) * (0.86 + 0.2 * f387 * seen387), seen387) * (0.88 + 0.18 * b387);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if (seen387 > 0.01) {
  vec3 px387 = dFdx(-vViewPosition), py387 = dFdy(-vViewPosition), r1 = cross(py387, normal), r2 = cross(normal, px387);
  float hh387 = sqrt(h387 + 0.02) * ${L.deep.toFixed(4)} * seen387, det387 = dot(px387, r1);
  vec3 g387 = sign(det387) * (dFdx(hh387) * r1 + dFdy(hh387) * r2);
  normal = normalize(abs(det387) * normal - g387);
}`);
  };
  mat.customProgramCacheKey = () => 'rope387';
}
export async function createRope241View({ scene, camera, hunter }) {
  const V = ROPEVIEW241, N = V.seg, L7 = LEDGE387.on ? V.lay : null, S = L7 ? L7.sides + 1 : V.sides, rad = L7 ? L7.r : V.r;
  const pts = new Float32Array((N + 1) * 3);
  const pos = new Float32Array((N + 1) * S * 3), nor = new Float32Array((N + 1) * S * 3);
  const idx = new Uint16Array(N * S * 6), uv7 = L7 ? new Float32Array((N + 1) * S * 2) : null;
  for (let i = 0, k = 0; i < N; i++) for (let j = 0; j < (L7 ? S - 1 : S); j++) {
    const a = i * S + j, b = i * S + (j + 1) % S, c = a + S, d = b + S;
    idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  if (L7) geo.setAttribute('uv', new THREE.BufferAttribute(uv7, 2).setUsage(THREE.DynamicDrawUsage));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  const ropeMat = new THREE.MeshStandardMaterial({ color: V.color, roughness: 1, metalness: 0 });
  ropeMat.name = 'Rope241 Hemp';
  if (L7) laid387(ropeMat, L7);
  const rope = new THREE.Mesh(geo, ropeMat);
  rope.name = 'Rope241'; rope.frustumCulled = false; rope.castShadow = false; rope.receiveShadow = false;
  scene.add(rope);
  const hookRoot = new THREE.Group();
  hookRoot.name = 'Hook241Root';
  let hook = null;
  try {
    const gltf = await new GLTFLoader().loadAsync(V.file);
    hook = gltf.scene.getObjectByName('Hook241') || gltf.scene;
    hook.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; if (o.material && o.material.color) o.material.color.setRGB(V.tint[0], V.tint[1], V.tint[2]); } });
    hookRoot.add(hook);
  } catch (e) { hook = null; console.warn('[rope241] hook model not loaded: ' + (e && e.message)); }
  const hip = new THREE.Group();
  hip.name = 'Hook241Hip';
  const ws = new THREE.Vector3(1, 1, 1);
  const hips = hunter.p && hunter.p.Hips, handL = hunter.p && hunter.p.HandL, handR = hunter.p && hunter.p.HandR;
  if (hips) {
    hips.updateWorldMatrix(true, false); hips.getWorldScale(ws);
    hips.add(hip);
    hip.position.set(V.hip.pos[0] / (ws.x || 1), V.hip.pos[1] / (ws.y || 1), V.hip.pos[2] / (ws.z || 1));
    hip.rotation.set(V.hip.rot[0], V.hip.rot[1], V.hip.rot[2]);
    hip.scale.set(1 / (ws.x || 1), 1 / (ws.y || 1), 1 / (ws.z || 1));
    hip.add(hookRoot);
  } else scene.add(hookRoot);
  let where = 'hip';
  const mk = new THREE.Mesh(new THREE.RingGeometry(V.marker.r[0], V.marker.r[1], 28),
    new THREE.MeshBasicMaterial({ color: V.marker.on, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  mk.name = 'Rope241Marker'; mk.renderOrder = 999; mk.frustumCulled = false;
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), mk.material);
  dot.renderOrder = 999; dot.frustumCulled = false;
  mk.add(dot);
  scene.add(mk); mk.position.y = -80;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(), n1 = new THREE.Vector3(), n2 = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), dir = new THREE.Vector3(), hp = new THREE.Vector3();
  const st = { warm: 2, drawn: false, shown: false, sag: 0, n: 0, hookAt: 'hip' };
  function toScene() { if (where !== 'scene') { scene.add(hookRoot); where = 'scene'; hookRoot.scale.set(1, 1, 1); } }
  function toHip() {
    if (where === 'hip') return;
    if (hips) { hip.add(hookRoot); hookRoot.position.set(0, 0, 0); hookRoot.quaternion.identity(); hookRoot.scale.set(1, 1, 1); }
    where = 'hip';
  }
  function placeHook(p, d) {
    toScene();
    if (!Number.isFinite(p.x + p.y + p.z)) return;
    hookRoot.position.copy(p);
    if (d.lengthSq() > 1e-8 && Number.isFinite(d.x + d.y + d.z)) hookRoot.quaternion.setFromUnitVectors(UP, t.copy(d).normalize());
  }
  function hands(out, both) {
    if (handL) { handL.updateWorldMatrix(true, false); handL.getWorldPosition(out); } else out.copy(hunter.pos).setY(hunter.pos.y + 1.4);
    if (both && handR) { handR.getWorldPosition(b); out.lerp(b, 0.5); }
    if (!Number.isFinite(out.x + out.y + out.z)) out.copy(hunter.pos).setY(hunter.pos.y + 1.4);
    return out;
  }
  function drawRope(ax, ay, az, bx, by, bz, sag) {
    ropeShape241(ax, ay, az, bx, by, bz, sag, N, pts);
    let m7 = 0;
    for (let i = 0; i <= N; i++) {
      const i0 = Math.max(0, i - 1) * 3, i1 = Math.min(N, i + 1) * 3, k = i * 3;
      t.set(pts[i1] - pts[i0], pts[i1 + 1] - pts[i0 + 1], pts[i1 + 2] - pts[i0 + 2]);
      if (t.lengthSq() < 1e-10) t.set(0, 1, 0);
      t.normalize();
      n1.crossVectors(t, Math.abs(t.y) > 0.95 ? X : UP).normalize();
      n2.crossVectors(t, n1).normalize();
      for (let j = 0; j < S; j++) {
        const c = L7 ? COS7[j] : j === 0 ? 1 : j === 2 ? -1 : 0, s = L7 ? SIN7[j] : j === 1 ? 1 : j === 3 ? -1 : 0, o = (i * S + j) * 3;
        const nx = n1.x * c + n2.x * s, ny = n1.y * c + n2.y * s, nz = n1.z * c + n2.z * s;
        nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
        pos[o] = pts[k] + nx * rad; pos[o + 1] = pts[k + 1] + ny * rad; pos[o + 2] = pts[k + 2] + nz * rad;
        if (L7) { uv7[(i * S + j) * 2] = j / (S - 1); uv7[(i * S + j) * 2 + 1] = m7; }
      }
      if (L7 && i < N) m7 += Math.hypot(pts[k + 3] - pts[k], pts[k + 4] - pts[k + 1], pts[k + 5] - pts[k + 2]);
    }
    if (L7) geo.attributes.uv.needsUpdate = true;
    geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
    rope.visible = true; st.drawn = true; st.sag = sag; st.n++;
  }
  function step(dt, time, yaw, el) {
    const R = rstate241(hunter), ph = R.phase, A = R.a, on = hunter.state === 'rope241';
    if (st.warm > 0) { st.warm--; if (!st.drawn) drawRope(hunter.pos.x, hunter.pos.y + 1, hunter.pos.z, hunter.pos.x, hunter.pos.y + 1.2, hunter.pos.z, 0); mk.visible = true; mk.position.copy(hunter.pos); return; }
    let shown = false;
    if (on && ph === 'windup') {
      hands(a, false);
      if (A.kind === 'rappel') {
        const u = Math.min(1, R.t / ROPE241.rappel.set);
        b.set(A.ax, A.ay, A.az); hp.copy(a).lerp(b, u * u);
        placeHook(hp, dir.set(-A.dx, -0.4, -A.dz));
        drawRope(hp.x, hp.y, hp.z, a.x, a.y, a.z, 0.05); shown = true;
      } else {
        const T = R.air ? ROPE241.windupAir : ROPE241.windup, u = Math.min(1, R.t / T), w = u * u * Math.PI * 4 + 0.6;
        const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing), c = Math.cos(w), s = Math.sin(w);
        dir.set(fx * s, -c, fz * s);
        hp.copy(a).addScaledVector(dir, V.swing);
        placeHook(hp, dir);
        drawRope(hp.x, hp.y, hp.z, a.x, a.y, a.z, 0); shown = true;
      }
    } else if (on && ph === 'fly') {
      hands(a, false);
      hp.set(R.hook[0], R.hook[1], R.hook[2]);
      dir.set(A.ax - R.hs[0], A.ay - R.hs[1] + (0.5 - Math.min(1, R.t / R.flyT)) * 0.5 * A.dist, A.az - R.hs[2]);
      placeHook(hp, dir);
      drawRope(hp.x, hp.y, hp.z, a.x, a.y, a.z, Math.min(1.2, 0.08 * a.distanceTo(hp))); shown = true;
    } else if (on && (ph === 'taut' || ph === 'travel' || ph === 'rappel')) {
      hands(a, true);
      hp.set(A.ax, A.ay, A.az);
      const rap = A.kind === 'rappel';
      placeHook(hp, rap ? dir.set(-A.dx, -0.4, -A.dz) : dir.set(R.dx, -0.4, R.dz));
      const slack = ph === 'taut' && !rap ? 0.25 * (1 - Math.min(1, R.t / ROPE241.bite)) : 0;
      drawRope(hp.x, hp.y, hp.z, a.x, a.y, a.z, slack); shown = true;
    } else if (ph === 'done' && A.ok) {
      hands(a, false);
      const u = Math.min(1, R.t / ROPE241.coilT), e = u * u * (3 - 2 * u);
      b.set(A.ax, A.ay, A.az);
      hp.copy(b).lerp(a, e);
      hp.y += Math.sin(Math.PI * e) * Math.min(1.5, 0.12 * a.distanceTo(b));
      if (u < 1) { placeHook(hp, dir.set(hp.x - a.x, hp.y - a.y + 0.3, hp.z - a.z)); drawRope(hp.x, hp.y, hp.z, a.x, a.y, a.z, 0.3 * (1 - e)); shown = true; }
    }
    if (!shown) { toHip(); rope.visible = false; }
    st.shown = shown; st.hookAt = where;
    const aim = R.aiming && (R.phase === 'idle' || R.phase === 'done');
    if (aim) {
      const M = V.marker, ok = R.aim.ok;
      if (ok) mk.position.set(R.aim.ax, R.aim.ay + 0.05, R.aim.az);
      else {
        const y0 = Number.isFinite(yaw) ? yaw : 0, e0 = Number.isFinite(el) ? el : 0, ce = Math.cos(e0);
        mk.position.set(hunter.pos.x - Math.sin(y0) * ce * M.far, hunter.pos.y + 1.5 + Math.sin(e0) * M.far, hunter.pos.z - Math.cos(y0) * ce * M.far);
      }
      const d = camera.position.distanceTo(mk.position), sc = Math.max(M.min, Math.min(M.max, d * M.size / M.r[1])) * (ok ? 1 + 0.08 * Math.sin((time || 0) * 7) : 0.8);
      mk.scale.setScalar(Number.isFinite(sc) ? sc : 1);
      mk.quaternion.copy(camera.quaternion);
      mk.material.color.setHex(ok ? M.on : M.off);
      mk.material.opacity = ok ? M.alpha[0] : M.alpha[1];
      mk.visible = Number.isFinite(mk.position.x + mk.position.y + mk.position.z);
    } else mk.visible = false;
  }
  return { step, rope, hookRoot, marker: mk, st, get hook() { return hook; }, get where() { return where; } };
}
