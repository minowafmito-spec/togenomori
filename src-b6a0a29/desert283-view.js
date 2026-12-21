import * as THREE from 'three';
import { DESERT283, dayK283 } from './desert283-data.js';
import { WIDE281, desertK281, panK281 } from './wide281.js';
import { DOOR321 } from './spire316.js';
import { outerK297 } from './land297-run.js';
import { SKY49_UNIFORMS } from './sky.js';
import { DESERT285 } from './desert285-data.js';
import { ringFragment285, ringHaze317, RAIN322 } from './desert285-glsl.js';
import { RANGE355, RANGE355_UNIFORMS, RANGE355_REF } from './range355.js';
import { AIR359 } from './air359.js';
import { WX_UNIFORMS } from './weather.js';
import { DESERT291, LIFE291 } from './desert291.js';
import { ringBeacons291, ringFrame291 } from './desert291-view.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const v3 = (a) => `vec3(${a.map((v) => Number(v).toFixed(4)).join(', ')})`;
export const DES283_U = { uDes283: { value: 0 } };
export const HEAT283_U = { uHeat283: { value: new THREE.Vector4(0, 0, 35, 160) } };
function retint(mat, tint, sat, key) {
  if (!mat) return mat;
  const m = mat.clone();
  const ob = mat.onBeforeCompile, ck = mat.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (ob && ob !== THREE.Material.prototype.onBeforeCompile) ob.call(mat, sh, r);
    const at = sh.fragmentShader.includes('#include <emissivemap_fragment>') ? '#include <emissivemap_fragment>' : '#include <lights_fragment_begin>';
    sh.fragmentShader = sh.fragmentShader.replace(at, `{ float l283 = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
  diffuseColor.rgb = mix(vec3(l283), diffuseColor.rgb, ${sat.toFixed(3)}) * ${v3(tint)}; }
${at}`);
  };
  m.customProgramCacheKey = () => (ck && ck !== THREE.Material.prototype.customProgramCacheKey ? ck.call(mat) : '') + '|' + key;
  m.name = (mat.name || '') + ' ' + key;
  return m;
}
function retintTree(root, tint, sat, key, cache) {
  if (!root) return 0;
  let n = 0;
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const f = (mt) => { if (!mt) return mt; if (!cache.has(mt)) cache.set(mt, retint(mt, tint, sat, key)); return cache.get(mt); };
    o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material);
    n++;
  });
  return n;
}
export function dressDesert283({ scene, assets, heightAt, colliders, place, d281 }) {
  const D = DESERT283, out = { scrub: 0, bleached: 0, snags: 0, bones: 0 };
  if (!D.on) return out;
  const cache = new Map();
  scene.traverse((o) => { if (o.isMesh && o.name === 'wide281-scrub') { o.material = Array.isArray(o.material) ? o.material.map((m) => retint(m, D.dry.tint, D.dry.sat, 'dry283')) : retint(o.material, D.dry.tint, D.dry.sat, 'dry283'); out.scrub++; } });
  for (const r of (d281 && d281.roots) || []) out.bleached += retintTree(r, D.bleach.tint, D.bleach.sat, 'bleach283', cache);
  if (!DESERT285.on && place && assets.props && assets.props.getObjectByName('DeadSnag')) {
    const r = rng(28301);
    for (const [x, z, s] of D.snags) {
      if (panK281(x, z) > 0.2) continue;
      try {
        const o = place('props', 'DeadSnag', x, z, r() * 6.28, s * 1.15, 0.3);
        const root = o && o.parent && o.parent.isLOD ? o.parent : o;
        if (root) { root.position.y -= 0.35; out.bleached += retintTree(root, D.bleach.tint, D.bleach.sat, 'bleach283', cache); }
        out.snags++;
      } catch (e) {   }
    }
  }
  {
    const parts = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    const add = (g, x, y, z, rx, ry, rz, s) => { const gg = g.clone(); gg.applyMatrix4(m4.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), sc.set(s[0], s[1], s[2]))); parts.push(gg); };
    const rib = new THREE.TorusGeometry(0.42, 0.028, 5, 12, Math.PI * 0.9);
    const bone = new THREE.CylinderGeometry(0.035, 0.03, 0.7, 6); bone.translate(0, 0, 0);
    const skull = new THREE.SphereGeometry(0.18, 8, 6);
    const r = rng(28311);
    for (const [bx, bz] of D.bones.concat(DESERT291.on ? LIFE291.bones : [])) {
      const y = heightAt(bx, bz), yaw = r() * 6.28;
      for (let i = 0; i < 6; i++) { const t = (i - 2.5) * 0.17, ox = Math.sin(yaw) * t, oz = Math.cos(yaw) * t; add(rib, bx + ox, y - 0.06, bz + oz, 0, yaw + Math.PI / 2, 0.12 * (r() - 0.5), [1 - Math.abs(i - 2.5) * 0.08, 1, 1]); }
      for (let i = 0; i < 3; i++) { const a = r() * 6.28, d = 0.8 + r() * 0.9; add(bone, bx + Math.sin(a) * d, y + 0.02, bz + Math.cos(a) * d, Math.PI / 2, r() * 6.28, 0, [1, 0.8 + r() * 0.6, 1]); }
      const a = yaw, dx = Math.sin(a) * 0.75, dz = Math.cos(a) * 0.75;
      add(skull, bx + dx, y + 0.06, bz + dz, 0, a, 0, [0.8, 0.6, 1.7]);
      out.bones++;
    }
    const merged = mergeGeos(parts);
    if (merged) {
      const mat = new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.82 }); mat.name = 'Bone283';
      const mesh = new THREE.Mesh(merged, mat); mesh.name = 'desert283-bones'; mesh.castShadow = true; mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
  return out;
}
function mergeGeos(list) {
  if (!list.length) return null;
  let nv = 0, ni = 0;
  for (const g of list) { const gi = g.index ? g : g; nv += gi.attributes.position.count; ni += gi.index ? gi.index.count : gi.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    const P = g.attributes.position, N = g.attributes.normal, c = P.count;
    pos.set(P.array, ov * 3); nrm.set(N.array, ov * 3);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi++] = g.index.array[i] + ov; else for (let i = 0; i < c; i++) idx[oi++] = i + ov;
    ov += c;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  return g;
}
export function makeDesertSky283(scene) {
  const D = DESERT283, D285 = DESERT285.on, R = D.ring.R, H0 = -D.ring.down * R, H1 = (D285 ? DESERT285.far.up : D.ring.up) * R;
  const geo = new THREE.CylinderGeometry(R, R, H1 - H0, 160, 1, true); geo.translate(0, (H0 + H1) / 2, 0);
  const U = { uFog: { value: new THREE.Color(0xd9c7a8) }, uK: { value: 0 }, uT: { value: 0 }, uSun: { value: new THREE.Vector3(0.5, 0.6, 0.3) }, uDay: { value: 1 } };
  if (RAIN322.on) U.uWet = { value: 0 };
  if (RANGE355.on && D285) Object.assign(U, RANGE355_UNIFORMS);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vRP; void main() { vRP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);' + (AIR359.on ? ' gl_Position.z = gl_Position.w;' : '') + ' }',
    fragmentShader: D285 ? ringFragment285(R) : `uniform vec3 uFog, uSun; uniform float uK, uT, uDay; varying vec3 vRP;
      float rH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float rN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(rH(i), rH(i + vec2(1, 0)), f.x), mix(rH(i + vec2(0, 1)), rH(i + vec2(1, 1)), f.x), f.y); }
      float rN1(float x) { return rN(vec2(x, 0.37)); }
      void main() {
        if (uK < 0.003) discard;
        vec2 hz = normalize(vRP.xz);
        float az = atan(hz.y, hz.x) / 6.2832 + 0.5;
        float e = vRP.y / ${R.toFixed(1)};
        // the mirage at the foot: the band shivers and the far ground lifts as a pale strip
        float mir = ${D.ring.mirage.toFixed(4)} * (1.0 - smoothstep(0.0, 0.03, e)) * uDay;
        e += mir * (sin(az * 900.0 + uT * 3.1) * 0.6 + sin(az * 2300.0 - uT * 4.7) * 0.4) * 0.35;
        float aa = max(fwidth(e), 1e-5) * 1.3;
        float sunSide = max(dot(hz, normalize(uSun.xz + vec2(1e-5, 0.0))), 0.0);
        vec3 col = uFog; float cover = 0.0;
        ${D.ring.layers.map(([base, amp, cnt, val, seed], li) => `{
          float x = az * ${cnt.toFixed(1)} * 6.0 + ${seed.toFixed(1)};
          float ridge = rN1(az * ${(cnt * 2.0).toFixed(1)} + ${seed.toFixed(1)}) * 0.6 + rN1(az * ${(cnt * 7.0).toFixed(1)} + ${(seed + 3).toFixed(1)}) * 0.4;
          // mesas: flat tops with steep scarps, a few per layer
          float mz = rN1(az * ${cnt.toFixed(1)} + ${(seed + 7).toFixed(1)});
          float mesa = smoothstep(0.52, 0.6, mz) * (0.75 + 0.25 * rN1(az * ${(cnt * 3.0).toFixed(1)} + ${(seed + 11).toFixed(1)}));
          float top = ${base.toFixed(4)} + ${amp.toFixed(4)} * (0.32 * ridge + 0.68 * mesa) + 0.0015 * rN1(x * 9.0);
          float m = 1.0 - smoothstep(top - aa, top + aa, e);
          // the scarps' strata and the sun side a little lighter (day only), the shade side bluer
          float strata = 0.04 * sin(e * ${(900 + li * 300).toFixed(1)}) * mesa;
          vec3 lc = uFog * (${val.toFixed(2)} + strata) * mix(vec3(0.97, 0.99, 1.03), vec3(1.05, 1.0, 0.94), sunSide * uDay);
          col = mix(col, lc, m);
          cover = max(cover, m);
        }`).join('\n        ')}
        // the mirage strip: pale shimmer over the ground's far edge
        float strip = (1.0 - smoothstep(0.0, 0.012, abs(e - 0.002))) * uDay * 0.35;
        col = mix(col, uFog * 1.06, strip);
        cover = max(cover, strip);
        if (cover < 0.004) discard;
        gl_FragColor = vec4(col, cover * uK);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  mat.name = 'Ring283';
  if (DESERT291.on) ringBeacons291(mat);
  const ring = new THREE.Mesh(geo, mat);
  ring.name = 'desert283-ring'; ring.frustumCulled = false; ring.renderOrder = -1;
  scene.add(ring);
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let tex = null;
  if (c) {
    c.width = c.height = 128; const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.12, 'rgba(255,250,235,0.65)'); grd.addColorStop(0.4, 'rgba(255,240,210,0.16)'); grd.addColorStop(1, 'rgba(255,230,200,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  }
  const gm = new THREE.SpriteMaterial({ map: tex, color: D.glare.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });
  gm.name = 'Glare283';
  const glare = new THREE.Sprite(gm); glare.name = 'desert283-glare'; glare.scale.setScalar(D.glare.size); glare.renderOrder = 2; glare.frustumCulled = false;
  scene.add(glare);
  return { ring, glare, U };
}
const F = { k: 0, day: 1, sunV: new THREE.Vector3(), look: new THREE.Vector3(), tv: new THREE.Vector3() };
export function desertSkyFrame283(o, { focus, camera, scene, sunDir, renderer, time, dt, veil = false }) {
  const D = DESERT283;
  if (!D.on || !o || !focus) return 0;
  if (RANGE355.on) { RANGE355_REF.seen = focus.x > 56; RANGE355_REF.want = focus.x > RANGE355.from && o.ring.visible !== undefined && outerK297(focus.x) < 0.999; if (sunDir) RANGE355_REF.sun.copy(sunDir); }
  const want = desertK281(focus.x, focus.z);
  F.k += (want - F.k) * Math.min(1, (dt > 0 ? dt : 0.016) * 1.5);
  const k = F.k;
  const U = SKY49_UNIFORMS;
  const day = dayK283(U.uS49Zen.value.z);
  F.day = day;
  DES283_U.uDes283.value = k;
  const t321 = clamp((focus.x - 42) / 18, 0, 1), kr = DOOR321.on ? Math.max(k, t321 * t321 * (3 - 2 * t321) * (1 - outerK297(focus.x))) : k;
  o.ring.visible = kr > 0.003;
  o.glare.visible = k > 0.003 && day > 0.05;
  const ring321 = () => {
    o.U.uFog.value.copy(scene.fog.color); if (DESERT285.on) ringHaze317(o.U.uFog.value); o.U.uK.value = kr; o.U.uT.value = time; o.U.uDay.value = day; if (o.U.uWet) o.U.uWet.value = WX_UNIFORMS.uWxOver.value.w;
    if (sunDir) { F.sunV.copy(sunDir).normalize(); o.U.uSun.value.copy(F.sunV); }
    if (DESERT285.on && camera) o.ring.position.set(camera.position.x, camera.position.y - DESERT285.far.eye, camera.position.z);
    if (DESERT291.on && camera) ringFrame291(o.U, camera.position.x, camera.position.y, camera.position.z, DESERT285.on ? DESERT285.far.eye / D.ring.R : 0);
  };
  if (k < 0.003) { HEAT283_U.uHeat283.value.x = 0; if (kr > 0.003) ring321(); return 0; }
  const kd = k * day;
  if (kd > 0.001) {
    const S = D.sky;
    U.uS49Zen.value.lerp(F.tv.set(...S.zen), kd * 0.6);
    U.uS49Hor.value.lerp(F.tv.set(...S.hor), kd * 0.7);
    U.uS49Haze.value += (S.haze - U.uS49Haze.value) * kd;
    U.uS49Glow.value.x *= 1 + (S.glow[0] - 1) * kd; U.uS49Glow.value.y *= 1 + (S.glow[1] - 1) * kd;
    U.uS49Cloud.value.y *= 1 - (1 - S.cloud) * kd;
    if (renderer) renderer.toneMappingExposure *= 1 + (S.exposure - 1) * kd;
  }
  ring321();
  if (o.glare.visible && camera) {
    o.glare.position.copy(camera.position).addScaledVector(F.sunV, 240);
    const look = camera.getWorldDirection(F.look);
    const into = clamp(look.dot(F.sunV), 0, 1);
    o.glare.material.opacity = D.glare.k * kd * (0.35 + 0.65 * Math.pow(into, 6)) * (veil ? 0.55 : 1);
    o.glare.scale.setScalar(D.glare.size * (0.9 + 0.5 * Math.pow(into, 8)));
    if (DESERT285.on) {
      const G5 = DESERT285.glare;
      o.glare.material.opacity = D.glare.k * G5.k * kd * (0.45 + 0.55 * Math.pow(into, G5.into)) * (veil ? 0.55 : 1);
      o.glare.scale.setScalar(D.glare.size * G5.size);
    }
  }
  const H = HEAT283_U.uHeat283.value;
  H.set(D.heat.k * kd * (veil ? D.heat.veil : 1), time, D.heat.near, D.heat.far);
  if (DESERT285.on) { H.x *= DESERT285.heat.k; H.z = DESERT285.heat.near; H.w = DESERT285.heat.far; }
  return k;
}
export const desertSky283 = F;
