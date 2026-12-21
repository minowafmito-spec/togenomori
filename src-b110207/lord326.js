import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { BEAST, WEAPONS, swingDamage, hitstopFor } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { SOURCE } from './craft.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223, signHeld225 } from './boss223.js';
import { firstHeld235 } from './qafix235.js';
import { QUALITY } from './quality.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { atHome299 } from './home299.js';
import { sandMaterial281 } from './wide281-view.js';
import { wetMaterials, WX_UNIFORMS } from './weather.js';
import { funnelVertex326, funnelFragment326 } from './lord326-glsl.js';
import { SUNA_SFX } from './desert285-audio.js';
import { FEET316 } from './spire316.js';
import { desertOpen291 } from './desert291.js';
import { ridgeOpen373 } from './ridge373.js';
import { LORD326, LORD326_IDS, LORD326_SOURCE, drops326, clean326, radius326, arc326, pick326, pull326, onRock326, face326, dropSpots326 } from './lord326-data.js';
if (LORD326.on) Object.assign(SOURCE, LORD326_SOURCE);
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sm = (t) => `<small>${t}</small>`;
async function loadModel() {
  try {
    const res = await fetch('assets/models/serpent221.glb?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    return buf.byteLength < 20 ? null : (await new GLTFLoader().parseAsync(buf, 'assets/models/')).scene;
  } catch (e) { console.info('[lord326] model not used: ' + (e && e.message)); return null; }
}
export async function createLord326(d) {
  const T = LORD326;
  if (!T.on) return null;
  const src = await loadModel();
  const head = src && src.getObjectByName('SerpentHead'), skin0 = src && src.getObjectByName('SerpentSkin');
  if (!head || !skin0 || !skin0.material) { console.info('[lord326] no model: no lord'); return null; }
  const { G, cam, camera, hunter, sfx, particles, $ } = d;
  const low = QUALITY.level === 'low';
  const ext = (src.getObjectByName('Serpent') || src).userData || {};
  const GK = T.girth, NECK = fin(ext.neckR, 0.25) * GK, SKIN = fin(ext.skinLen, 7.2), HEAD = fin(ext.headLen, 1.29) * GK;
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const B = T.bones, LEN = T.len, SEG = LEN / (B - 1), RK = NECK / T.radius[0][1];
  const RT = new Float32Array(B); for (let i = 0; i < B; i++) RT[i] = radius326(i / (B - 1)) * RK;
  const root = new THREE.Group(); root.name = 'Lord326'; root.visible = false;
  const tube = (() => {
    const NR = T.rings[low ? 0 : 1], NA = T.radial[low ? 0 : 1], S0 = -0.3, nv = (NR + 1) * (NA + 1) + 1;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), idx = [];
    let v = 0, ps = S0;
    for (let j = 0; j <= NR; j++) {
      const s = S0 + (LEN - S0) * j / NR, r = radius326(s / LEN) * RK * (s < 0 ? 0.96 : 1);
      v += (s - ps) / Math.max(0.05, SKIN * Math.max(0.12, r)); ps = s;
      const bf = clamp(s / SEG, 0, B - 1.0001), b0 = Math.floor(bf), w1 = bf - b0;
      for (let i = 0; i <= NA; i++) {
        const a = i / NA * TAU, k = j * (NA + 1) + i, ca = Math.cos(a), sa = Math.sin(a), flat = sa < 0 ? 1 - 0.2 * sa * sa : 1;
        pos[k * 3] = r * ca * 1.06; pos[k * 3 + 1] = r * sa * flat; pos[k * 3 + 2] = -s;
        nor[k * 3] = ca; nor[k * 3 + 1] = sa; uv[k * 2] = i / NA - 0.085; uv[k * 2 + 1] = v;
        si[k * 4] = b0; si[k * 4 + 1] = Math.min(B - 1, b0 + 1); sw[k * 4] = 1 - w1; sw[k * 4 + 1] = w1;
      }
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, e = c + 1; idx.push(a, c, b, b, c, e); }
    const tip = nv - 1; pos[tip * 3 + 2] = -LEN - 0.05; nor[tip * 3 + 2] = -1; uv[tip * 2 + 1] = v; si[tip * 4] = B - 1; sw[tip * 4] = 1;
    for (let i = 0; i < NA; i++) { const a = NR * (NA + 1) + i; idx.push(a, tip, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  })();
  const skin = skin0.material.clone(); skin.name = 'Lord326 Skin'; skin.metalness = 0; skin.roughness = 0.78;
  for (const k of ['map', 'normalMap']) if (skin[k]) { skin[k] = skin[k].clone(); skin[k].wrapS = THREE.RepeatWrapping; skin[k].wrapT = THREE.MirroredRepeatWrapping; skin[k].anisotropy = 8; skin[k].needsUpdate = true; }
  skin.color?.setRGB(2.15, 1.55, 1.08); skin.normalScale?.set(1.5, 1.5);
  const bones = []; for (let i = 0; i < B; i++) { const b = new THREE.Bone(); b.name = 'L326_' + i; b.position.set(0, 0, -i * SEG); bones.push(b); }
  const body = new THREE.SkinnedMesh(tube, skin); body.name = 'Lord326 Body'; for (const b of bones) body.add(b);
  body.updateMatrixWorld(true); body.bind(new THREE.Skeleton(bones), new THREE.Matrix4());
  body.frustumCulled = false; body.castShadow = true; body.receiveShadow = true; root.add(body);
  head.parent?.remove(head); head.position.set(0, 0, 0); head.rotation.set(0, 0, 0); head.scale.setScalar(GK); bones[0].add(head);
  const jaw = head.getObjectByName('SerpentJaw'), jawRest = jaw ? jaw.rotation.x : 0, hides = [skin];
  head.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
    const dress = (m0) => {
      if (!m0) return m0;
      const m = m0.clone(); m.name = 'Lord326 ' + m0.name;
      if (/Mouth/.test(m0.name)) { m.color?.setRGB(0.26, 0.06, 0.05); m.roughness = 0.4; }
      else if (/Teeth/.test(m0.name)) m.roughness = 0.4;
      else { m.metalness = 0; m.roughness = 0.75; m.color?.setRGB(2.1, 1.54, 1.08); if (m.map) m.map.anisotropy = 8; if (m.emissive) hides.push(m); }
      return m;
    };
    o.material = Array.isArray(o.material) ? o.material.map(dress) : dress(o.material);
  });
  for (const m of hides) flashPrep235(m);
  const DUST = `
  { float up326 = inverseTransformDirection(normal, viewMatrix).y, mx326, mn326, sc326 = 0.0, n326 = 0.6;
    #if defined(USE_MAP) && defined(LORD_SKIN326)
      vec3 m326 = diffuseColor.rgb / max(diffuse, vec3(1e-3)); mx326 = max(m326.r, max(m326.g, m326.b)); mn326 = min(m326.r, min(m326.g, m326.b));
      sc326 = smoothstep(0.5, 0.3, (mx326 - mn326) / max(mx326, 1e-3)) * smoothstep(0.07, 0.17, mx326);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.105, 0.078, 0.042) * diffuse, sc326);
      vec2 q326 = vMapUv * vec2(9.0, 7.0), i326 = floor(q326), f326 = fract(q326); f326 = f326 * f326 * (3.0 - 2.0 * f326);
      #define H326(p) fract(sin(dot(mod(p, vec2(9.0, 512.0)), vec2(12.9898, 78.233))) * 43758.5453)
      n326 = mix(mix(H326(i326), H326(i326 + vec2(1.0, 0.0)), f326.x), mix(H326(i326 + vec2(0.0, 1.0)), H326(i326 + vec2(1.0, 1.0)), f326.x), f326.y);
    #endif
    float l326 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), d326b = smoothstep(-0.15, 0.9, up326) * (0.3 + 0.5 * n326) * (1.0 - 0.45 * smoothstep(0.05, 0.3, l326));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.40, 0.235), d326b); roughnessFactor = mix(roughnessFactor, 0.95, d326b); }`;
  skin.defines = { ...(skin.defines || {}), LORD_SKIN326: '' };
  const thin = new Set([skin]); head.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m) thin.add(m); });
  for (const m of thin) {
    const c0 = m.onBeforeCompile, k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
    m.onBeforeCompile = (sh, r) => { c0?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  { float d326 = length(vViewPosition); if (d326 < 5.0) { float n326 = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (n326 > 0.14 + 0.86 * smoothstep(2.6, 5.0, d326)) discard; } }'); if (/Skin|Material_0/.test(m.name)) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + DUST); };
    m.customProgramCacheKey = () => k0 + '|thin326' + (/Skin|Material_0/.test(m.name) ? 'd' : '');
  }
  d.scene.add(root);
  const FR = 34, FA = low ? 7 : 9, FS = 0.8;
  const fPos = new Float32Array(FR * FA * 3), fSand = new Float32Array(FR * FA * 3), fIdx = [], lump = new Float32Array(FR * FA);
  { let s = 32601; for (let i = 0; i < FR * FA; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; lump[i] = s / 4294967296; fSand[i * 3 + 1] = 1; } }
  for (let r = 0; r < FR - 1; r++) for (let a = 0; a < FA - 1; a++) { const p = r * FA + a; fIdx.push(p, p + 1, p + FA, p + 1, p + FA + 1, p + FA); }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3).setUsage(THREE.DynamicDrawUsage));
  fGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(FR * FA * 3), 3).setUsage(THREE.DynamicDrawUsage));
  fGeo.setAttribute('aSand', new THREE.BufferAttribute(fSand, 3)); fGeo.setIndex(fIdx);
  const fMat = sandMaterial281(low); fMat.name = 'Lord326 Furrow'; fMat.color.setRGB(0.9, 0.84, 0.78);
  const furrow = new THREE.Mesh(fGeo, fMat); furrow.name = 'lord326-furrow'; furrow.frustumCulled = false; furrow.castShadow = true; furrow.receiveShadow = true; furrow.visible = false;
  d.scene.add(furrow);
  wetMaterials(root); wetMaterials(furrow);
  const WN = 22, WV = WN + 1, wPos = new Float32Array(WV * WV * 3), wUv = new Float32Array(WV * WV * 2), wIdx = [];
  for (let j = 0; j < WV; j++) for (let i = 0; i < WV; i++) { const k = j * WV + i; wUv[k * 2] = i / WN; wUv[k * 2 + 1] = j / WN; }
  for (let j = 0; j < WN; j++) for (let i = 0; i < WN; i++) { const a = j * WV + i, b = a + 1, c = a + WV; wIdx.push(a, c, b, b, c, c + 1); }
  const wGeo = new THREE.BufferGeometry();
  wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3).setUsage(THREE.DynamicDrawUsage)); wGeo.setAttribute('uv', new THREE.BufferAttribute(wUv, 2)); wGeo.setIndex(wIdx);
  const wMat = new THREE.ShaderMaterial({
    name: 'Lord326 Funnel', vertexShader: funnelVertex326, fragmentShader: funnelFragment326, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uU: { value: 0 }, uK: { value: 0 }, uT: { value: 0 }, uR: { value: 3 }, uDisp: { value: low ? 1 : 0 }, uE: { value: new THREE.Vector3(3, 3, 3) }, uSun: { value: new THREE.Vector2(0.7, 0.7) } }]),
  });
  wMat.uniforms.uWet = WX_UNIFORMS.uWxWet;
  const whirl = new THREE.Mesh(wGeo, wMat); whirl.name = 'lord326-whirl'; whirl.frustumCulled = false; whirl.renderOrder = 1; whirl.visible = false;
  d.scene.add(whirl);
  const wh = { on: false, x: 0, z: 0, r: 1, k: 0, u: 0 };
  function layWhirl(x, z, r) {
    const c0 = ground(x, z);
    for (let j = 0; j < WV; j++) for (let i = 0; i < WV; i++) { const k = (j * WV + i) * 3, px = x + (i / WN * 2 - 1) * r, pz = z + (j / WN * 2 - 1) * r; wPos[k] = px; wPos[k + 1] = Math.min(ground(px, pz), c0 + 0.75 * Math.hypot(px - x, pz - z) + 0.3) + 0.06; wPos[k + 2] = pz; }
    wGeo.attributes.position.needsUpdate = true; wh.x = x; wh.z = z; wh.r = r; wMat.uniforms.uR.value = r;
  }
  let sun = null, hemi = null;
  function whirlFrame(dt, want, u) {
    wh.k += ((want ? 0.45 + 0.55 * ss(0, 0.35, u) : 0) - wh.k) * (1 - Math.exp(-dt * (want ? 14 : 4)));
    whirl.visible = wh.k > 0.004; if (!whirl.visible) return;
    if (!sun || !hemi) d.scene.traverse((o) => { if (o.isDirectionalLight && (!sun || o.intensity > sun.intensity)) sun = o; else if (o.isHemisphereLight) hemi = o; });
    const U = wMat.uniforms, e = U.uE.value.set(0.2, 0.2, 0.2);
    if (sun) { tmp.copy(sun.position).sub(sun.target.position).normalize(); const w = sun.intensity * Math.max(0, tmp.y), l = Math.hypot(tmp.x, tmp.z) || 1; e.x += sun.color.r * w; e.y += sun.color.g * w; e.z += sun.color.b * w; U.uSun.value.set(tmp.x / l, tmp.z / l); }
    if (hemi) { e.x += hemi.color.r * hemi.intensity; e.y += hemi.color.g * hemi.intensity; e.z += hemi.color.b * hemi.intensity; }
    U.uU.value = want ? u : 1; U.uK.value = wh.k; U.uT.value = st.clock;
  }
  const TS = 0.4, TN = 110, cx = new Float32Array(TN), cy = new Float32Array(TN), cz = new Float32Array(TN), cg = new Float32Array(TN), cv = new Float32Array(TN);
  let ch = 0;
  const at = (i) => (ch - i + TN * 2) % TN;
  function push(x, y, z) { ch = (ch + 1) % TN; cx[ch] = x; cy[ch] = y; cz[ch] = z; cg[ch] = ground(x, z); cv[ch] = 0; }
  const H = { x: T.home.x, y: 0, z: T.home.z, yaw: 0, pitch: 0 };
  function layCourse(x, z, yaw) {
    for (let i = TN - 1; i >= 0; i--) { const px = x - Math.sin(yaw) * TS * i, pz = z - Math.cos(yaw) * TS * i; push(px, ground(px, pz) - T.deep, pz); }
    H.x = x; H.z = z; H.y = ground(x, z) - T.deep; H.yaw = yaw; H.pitch = 0;
  }
  function moveTo(x, y, z) {
    if (!Number.isFinite(x + y + z)) return;
    const dx = x - H.x, dy = y - H.y, dz = z - H.z, l = Math.hypot(dx, dy, dz);
    if (l > 1e-4) { const f = Math.hypot(dx, dz); if (f > l * 0.12) H.yaw = Math.atan2(dx, dz); H.pitch = Math.atan2(dy, f); S.speed = l; }
    H.x = x; H.y = y; H.z = z;
    let i = ch; for (let n = 0; n < 12; n++) {
      const ex = x - cx[i], ey = y - cy[i], ez = z - cz[i], e = Math.hypot(ex, ey, ez);
      if (e < TS) break;
      const k = TS / e; push(cx[i] + ex * k, cy[i] + ey * k, cz[i] + ez * k); i = ch;
    }
  }
  const S = { alive: true, engaged: false, hold: false, state: 'roam', t: 0, hp: T.hp, maxHp: T.hp, rage: false, near: 99, dist: 999, speed: 0, gape: 0, flash: 0, stg: 0, dazed: false, sag: false, rest: 0,
    cd: { leap: 0, pit: 0 }, last: '', think: 0, ang: 0, spin: 1, nextShow: T.show.first, hops: 0, deadT: 0, dropped: false, awayT: 0, stayT: 0, upT: 0, lookYaw: null, outing: 0, moves: 0, wall: null, wallT: -1, horseT: 0 };
  const A = { x0: 0, y0: 0, z0: 0, x1: 0, y1: 0, z1: 0, high: 0, dur: 1, then: '', on: false };
  const M = { x: 0, z: 0, dx: 0, dz: 1, locked: false, hit: false, gone: 0 };
  const evs = [], emit = (type, o = {}) => evs.push({ type, ...o });
  const set = (s) => { S.state = s; S.t = 0; };
  const tellK = () => (S.rage ? T.rage.tell : 1), restK = () => (S.rage ? T.rage.rest : 1);
  const BX = new Float32Array(B), BY = new Float32Array(B), BZ = new Float32Array(B), BG = new Float32Array(B), BU = new Uint8Array(B);
  const homeD = (x, z) => Math.hypot(x - T.home.x, z - T.home.z);
  const deepAt = (x, z) => ground(x, z) - T.deep;
  const snd = (k, ...a) => { const f = sfx && sfx[k]; if (typeof f === 'function') try { f.apply(sfx, a); } catch (e) {   } };
  const sand = (x, y, z, n, k = 1) => {
    particles.burst('sand283', tmp.set(x, y, z), n, { speed: 2.2 * k, up: 1.2 * k, spread: 1.3 * k, size: 1.5 * k });
    particles.burst('grain283', tmp, n * 2, { speed: 3.4 * k, up: 3.0 * k, spread: 1.0 * k, size: 1.4 });
  };
  const heft = (x, z, k) => { const l = Math.hypot(x - hunter.pos.x, z - hunter.pos.z); const v = k * clamp(1 - l / 70, 0, 1); if (v > 0.02) cam.trauma = Math.min(1, Math.max(cam.trauma, v)); };
  const thump = (x, z, k) => { const l = Math.hypot(x - hunter.pos.x, z - hunter.pos.z); if (l < 120) SUNA_SFX.thump(x, z, k); };
  const ringH = new Float32Array(8);
  function hunterOnRock(h) {
    for (let i = 0; i < 8; i++) ringH[i] = ground(h.pos.x + Math.cos(i * TAU / 8) * T.rock.at, h.pos.z + Math.sin(i * TAU / 8) * T.rock.at);
    return onRock326(h.pos.y, ringH);
  }
  const boulders = (d.colliders || []).filter((c) => c && c.r >= 0.9 && homeD(c.x, c.z) < T.home.out + 20);
  function rockAhead(x, z, dx, dz, l) {
    if (face326(ground(x, z), ground(x + dx * l, z + dz * l), l)) return true;
    for (const c of boulders) if (Math.hypot(c.x - x - dx * l, c.z - z - dz * l) < c.r + 0.6) return true;
    return false;
  }
  const rockIn = (x, z, dx, dz, l) => { for (let q = 1.5; q <= l; q += 1.5) if (rockAhead(x + dx * (q - 1.5), z + dz * (q - 1.5), dx, dz, 1.5)) return true; return false; };
  function wallBy(h, l) { for (let q = 2; q <= l; q += 2) for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = Math.sin(a), z = Math.cos(a); if (rockAhead(h.pos.x + x * (q - 2), h.pos.z + z * (q - 2), x, z, 2)) return a; } return null; }
  function startArc(x1, y1, z1, high, dur, then) { Object.assign(A, { x0: H.x, y0: H.y, z0: H.z, x1, y1, z1, high, dur, then, on: true }); S.sag = false; }
  function hop(yaw, C) { const x1 = H.x + Math.sin(yaw) * C.span, z1 = H.z + Math.cos(yaw) * C.span; startArc(x1, deepAt(x1, z1), z1, C.high + T.deep, C.dur, 'hop'); thump(H.x, H.z, 0.5); }
  function runArc(dt) {
    const u = clamp(S.t / A.dur, 0, 1);
    moveTo(lerp(A.x0, A.x1, u), lerp(A.y0, A.y1, u) + arc326(u, A.high), lerp(A.z0, A.z1, u));
    if (u >= 1) A.on = false;
    return u;
  }
  function swim(tx, tz, speed, depth, dt, turn = 2.4) {
    const want = Math.atan2(tx - H.x, tz - H.z), e = wrap(want - H.yaw), r = turn * dt;
    let yaw = H.yaw + clamp(e, -r, r);
    if (rockAhead(H.x, H.z, Math.sin(yaw), Math.cos(yaw), 4)) { const L1 = rockAhead(H.x, H.z, Math.sin(yaw + 0.9), Math.cos(yaw + 0.9), 4), R1 = rockAhead(H.x, H.z, Math.sin(yaw - 0.9), Math.cos(yaw - 0.9), 4); yaw = H.yaw + (L1 && !R1 ? -1 : R1 && !L1 ? 1 : S.spin) * 5 * dt; speed *= 0.6; if (L1 && R1) S.spin = -S.spin; }
    const x = H.x + Math.sin(yaw) * speed * dt, z = H.z + Math.cos(yaw) * speed * dt, g = ground(x, z) - depth;
    moveTo(x, H.y + clamp(g - H.y, -6 * dt, 6 * dt), z); H.yaw = yaw;
  }
  function hurt(h, dmg, heavy, kind, x, z) {
    if (h.state === 'dead') return false;
    dmg = Math.max(1, Math.round(dmg * (S.rage ? T.rage.dmg : 1)));
    if (!h.hurt(dmg, tmp2.set(x, h.pos.y, z), heavy)) { emit('dodged', { kind }); return false; }
    emit('hitPlayer', { dmg, heavy, kind }); return true;
  }
  function engage(why) {
    if (!S.alive || S.engaged) return;
    S.engaged = true; S.outing++; S.cd.leap = 2; S.cd.pit = 9; S.awayT = 0; S.upT = 0;
    emit('engage', { why });
    const h = hunter.pos, a = Math.atan2(H.x - h.x, H.z - h.z), x = h.x + Math.sin(a) * 15, z = h.z + Math.cos(a) * 15;
    if (S.state !== 'rest') { layCourse(x, z, wrap(a + Math.PI)); set('rise'); snd('serpentHiss221', 1.2, 2.2); thump(x, z, 1); }
  }
  function leave(why) {
    if (!S.engaged) return;
    S.engaged = false; emit('giveup', { why });
    S.sag = false; set('dive'); S.nextShow = 12;
  }
  function choose(h, rock, must = '') {
    const dx = h.pos.x - H.x, dz = h.pos.z - H.z, l = Math.hypot(dx, dz) || 1;
    const k = must || pick326({ rock, wall: rockIn(h.pos.x, h.pos.z, dx / l, dz / l, 8), cd: S.cd, last: S.last, rage: S.rage });
    if (k === 'wait') { S.think = rnd(T.circle.think); return; }
    S.last = k;
    if (k === 'run') {
      set('runTell'); M.locked = false; M.hit = false; M.gone = 0; emit('tell', { kind: 'run' }); snd('serpentRattle221', 1, T.run.tell);
    } else if (k === 'leap') {
      set('leapTell'); S.cd.leap = rnd(T.leap.cd); M.x = h.pos.x; M.z = h.pos.z; M.locked = false; M.hit = false; layWhirl(M.x, M.z, T.leap.r * 1.25); emit('tell', { kind: 'leap' }); SUNA_SFX.swirl(M.x, M.z, T.leap.tell * tellK());
    } else {
      set('pit'); S.cd.pit = rnd(T.pit.cd); M.x = h.pos.x; M.z = h.pos.z; M.hit = false; layWhirl(M.x, M.z, T.pit.r); emit('tell', { kind: 'pit' }); SUNA_SFX.swirl(M.x, M.z, T.pit.dur);
    }
  }
  const fall = (tx, tz, high, dur) => { const g = ground(tx, tz); startArc(tx, g + NECK * 0.9, tz, high, dur, 'rest'); };
  function update(dt, h) {
    evs.length = 0;
    S.t += dt; S.cd.leap -= dt; S.cd.pit -= dt;
    S.dist = Math.hypot(H.x - h.pos.x, H.z - h.pos.z);
    const hd = homeD(h.pos.x, h.pos.z), riding = !!(d.riding && d.riding()), dead = h.state === 'dead';
    const R = T.run, L = T.leap, P = T.pit;
    let whirlOn = false, whirlU = 0;
    S.gape += (0 - S.gape) * Math.min(1, dt * 6);
    if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 6);
    S.stg = Math.max(0, S.stg - dt * 12);
    if (S.engaged && S.alive) {
      S.horseT = riding ? S.horseT + dt : 0;
      S.awayT = hd > T.home.out ? S.awayT + dt : 0;
      const idle = S.state === 'circle' || S.state === 'peek';
      if (dead) leave('dead'); else if (idle && (S.awayT > T.giveUp || S.horseT > 2.5)) leave('away');
    } else if (S.alive && !S.hold && !dead && !riding && (S.state === 'roam' || S.state === 'circle' || (S.state === 'show' && !A.on))) {
      S.stayT = hd < T.home.r && !hunterOnRock(h) ? S.stayT + dt : 0;
      if (S.stayT > T.wake.stay) { S.stayT = 0; engage('trod'); }
    }
    const rock = S.engaged && hunterOnRock(h);
    switch (S.state) {
      case 'roam': {
        S.ang += dt * 5 / 32 * S.spin;
        swim(T.home.x + Math.cos(S.ang) * 32, T.home.z + Math.sin(S.ang) * 32, 5, T.deep, dt, 1.4);
        if (S.hold || dead) break;
        S.nextShow -= dt;
        if (riding && hd < T.escort.r && fin(h.speed, Math.hypot(h.vel?.x || 0, h.vel?.z || 0)) >= 0 && S.alive) { set('escort'); S.nextShow = 1; break; }
        if (S.nextShow <= 0) { S.nextShow = rnd(T.show.gap); if (S.dist > T.show.from && S.dist < T.show.to) { S.hops = T.show.hops; set('show'); hop(H.yaw, T.show); emit('seen'); } }
        break;
      }
      case 'show':
        if (A.on) { if (runArc(dt) >= 1) { S.hops--; if (S.hops > 0) { const back = homeD(H.x, H.z) > T.home.r ? Math.atan2(T.home.x - H.x, T.home.z - H.z) : H.yaw + 0.25 * S.spin; S.t = 0; hop(back, T.show); } else set('roam'); } }
        else set('roam');
        break;
      case 'escort': {
        const E = T.escort;
        if (A.on) { if (runArc(dt) >= 1) { S.t = 0; S.nextShow = rnd(E.gap); } break; }
        if (!riding || hd > E.r || dead) { set('roam'); S.nextShow = 10; break; }
        const vx = h.pos.x - fin(S.hx, h.pos.x), vz = h.pos.z - fin(S.hz, h.pos.z), v = Math.hypot(vx, vz) / Math.max(dt, 1e-3);
        const f = v > 1 ? Math.atan2(vx, vz) : h.facing, side = ((H.x - h.pos.x) * Math.cos(f) - (H.z - h.pos.z) * Math.sin(f)) >= 0 ? 1 : -1;
        const tx = h.pos.x + Math.cos(f) * E.side * side + Math.sin(f) * E.ahead, tz = h.pos.z - Math.sin(f) * E.side * side + Math.cos(f) * E.ahead;
        const l = Math.hypot(tx - H.x, tz - H.z);
        swim(tx, tz, clamp(v + (l - 2) * 1.2, 4, 24), 1.1, dt, 3.4);
        S.nextShow -= dt;
        if (S.nextShow <= 0 && v > E.minSpeed && l < 12 && Math.abs(wrap(H.yaw - f)) < 0.6) { S.t = 0; hop(f, { ...E, span: Math.max(E.span, v * E.dur) }); emit('escort'); }
        break;
      }
      case 'rise': {
        const u = ss(0, 1, S.t / T.rise.dur), g = ground(H.x, H.z), dx = Math.sin(H.yaw), dz = Math.cos(H.yaw);
        if (S.t <= dt * 1.5) { A.x0 = H.x; A.z0 = H.z; A.y0 = H.y; M.dx = Math.sin(Math.atan2(h.pos.x - H.x, h.pos.z - H.z)); M.dz = Math.cos(Math.atan2(h.pos.x - H.x, h.pos.z - H.z)); }
        moveTo(A.x0 + M.dx * 1.6 * u * u, lerp(A.y0, ground(A.x0, A.z0) + T.rise.high, u), A.z0 + M.dz * 1.6 * u * u);
        if (Math.random() < dt * 24) sand(A.x0, ground(A.x0, A.z0) + 0.3, A.z0, 3, 1);
        heft(H.x, H.z, 0.35 * (1 - u)); S.gape = 0.5 * u;
        if (S.t >= T.rise.dur) set('hold');
        void g; void dx; void dz;
        break;
      }
      case 'hold': case 'peek': {
        S.lookYaw = Math.atan2(h.pos.x - H.x, h.pos.z - H.z); S.gape = 0.35 + 0.25 * Math.sin(S.t * 5);
        if (S.state === 'peek' && S.t < 0.8) { moveTo(A.x0, lerp(A.y0, ground(A.x0, A.z0) + T.peek.high, ss(0, 0.8, S.t)), A.z0); if (Math.random() < dt * 20) sand(A.x0, ground(A.x0, A.z0) + 0.2, A.z0, 2, 0.9); }
        if (S.t >= (S.state === 'hold' ? T.rise.hold : T.peek.hold)) {
          const a = S.lookYaw + (S.state === 'peek' ? 1.9 : 1.1) * S.spin, x1 = H.x + Math.sin(a) * 8, z1 = H.z + Math.cos(a) * 8;
          S.lookYaw = null; startArc(x1, deepAt(x1, z1), z1, 2.2, 1.0, 'circle'); set('over');
        }
        break;
      }
      case 'over': if (runArc(dt) >= 1) { S.ang = Math.atan2(H.z - h.pos.z, H.x - h.pos.x); S.think = rnd(T.circle.think); set('circle'); } break;
      case 'circle': {
        const C = T.circle, rr = lerp(C.r[0], C.r[1], 0.5 + 0.5 * Math.sin(S.ang * 1.7));
        S.ang = Math.atan2(H.z - h.pos.z, H.x - h.pos.x) + 0.5 * S.spin;
        swim(h.pos.x + Math.cos(S.ang) * rr, h.pos.z + Math.sin(S.ang) * rr, C.speed * (S.rage ? 1.15 : 1), 0.95, dt, 2.8);
        if (!S.engaged) { set('roam'); break; }
        S.upT = rock ? S.upT + dt : 0;
        if (rock && S.upT > T.peek.after && S.dist < 24 && !rockAhead(H.x, H.z, 0, 1, 1.5)) { S.upT = 0; A.x0 = H.x; A.y0 = H.y; A.z0 = H.z; set('peek'); snd('serpentHiss221', 1, 1.6); break; }
        if (S.t > S.think && hd < T.home.out) {
          if (S.wallT !== S.outing * 1000 + S.moves) { S.wallT = S.outing * 1000 + S.moves; S.wall = !rock && S.last !== 'run' ? wallBy(h, 8) : null; }
          const a = Math.atan2(h.pos.x - H.x, h.pos.z - H.z);
          if (S.wall != null && S.t < S.think + 4.5) { if (Math.abs(wrap(S.wall - a)) < 0.45 && S.dist > 9) { S.moves++; choose(h, rock, 'run'); } }
          else { S.moves++; choose(h, rock); }
        }
        break;
      }
      case 'runTell': {
        const u = S.t / (R.tell * tellK()), a = Math.atan2(h.pos.x - H.x, h.pos.z - H.z);
        const back = S.dist < R.from - 5 ? -1 : 0;
        H.yaw += clamp(wrap(a - H.yaw), -6 * dt, 6 * dt);
        moveTo(H.x + Math.sin(a) * (1.2 + back * 1.2) * dt * 3, lerp(H.y, ground(H.x, H.z) - 0.35, Math.min(1, dt * 5)), H.z + Math.cos(a) * (1.2 + back * 1.2) * dt * 3); H.yaw = a;
        if (Math.random() < dt * 40) sand(H.x, ground(H.x, H.z) + 0.6, H.z, 2, 1);
        heft(H.x, H.z, 0.22);
        if (u >= 1) { set('run'); M.dx = Math.sin(a); M.dz = Math.cos(a); M.locked = false; snd('serpentWhoosh221', 1.1); }
        break;
      }
      case 'run': {
        const v = R.speed * (S.rage ? 1.12 : 1), to = (h.pos.x - H.x) * M.dx + (h.pos.z - H.z) * M.dz;
        if (!M.locked) {
          const a = Math.atan2(M.dx, M.dz), e = wrap(Math.atan2(h.pos.x - H.x, h.pos.z - H.z) - a), n = a + clamp(e, -R.turn * dt, R.turn * dt);
          M.dx = Math.sin(n); M.dz = Math.cos(n);
          if (to < v * R.lock || S.t > 3) M.locked = true;
        } else M.gone += v * dt;
        if (rockAhead(H.x, H.z, M.dx, M.dz, R.rock)) {
          const x = H.x - M.dx * 3.5, z = H.z - M.dz * 3.5;
          S.dazed = true; S.rest = T.dazed; emit('daze', { x: H.x, z: H.z }); fall(x, z, 3.4, 0.85); set('fall'); break;
        }
        const x = H.x + M.dx * v * dt, z = H.z + M.dz * v * dt;
        moveTo(x, lerp(H.y, ground(x, z) - 0.3, Math.min(1, dt * 9)), z);
        if (Math.random() < dt * 60) sand(H.x, ground(H.x, H.z) + 0.8, H.z, 2, 1.15);
        heft(H.x, H.z, 0.3);
        if (!M.hit && !rock) {
          const s = clamp((h.pos.x - H.x) * -M.dx + (h.pos.z - H.z) * -M.dz, 0, 3), ex = h.pos.x - H.x + M.dx * s, ez = h.pos.z - H.z + M.dz * s;
          if (Math.hypot(ex, ez) < R.hitR && h.pos.y - ground(h.pos.x, h.pos.z) < 1.3) { M.hit = true; hurt(h, R.dmg, true, 'run', H.x - M.dx, H.z - M.dz); }
        }
        if (M.gone > R.past && (M.gone > 19 || !rockIn(H.x, H.z, M.dx, M.dz, 13))) { S.rest = R.rest * restK(); fall(H.x + M.dx * R.fall, H.z + M.dz * R.fall, 2.6, 0.7); set('fall'); }
        break;
      }
      case 'leapTell': {
        const t = L.tell * tellK(), u = S.t / t;
        if (!M.locked) { if (Math.hypot(h.pos.x - M.x, h.pos.z - M.z) > 0.25) { M.x = lerp(M.x, h.pos.x, Math.min(1, dt * 7)); M.z = lerp(M.z, h.pos.z, Math.min(1, dt * 7)); layWhirl(M.x, M.z, L.r * 1.25); } if (S.t > t - L.lock) { M.locked = true; layWhirl(M.x, M.z, L.r * 1.25); } }
        swim(M.x, M.z, Math.hypot(M.x - H.x, M.z - H.z) / Math.max(0.1, t - S.t), T.deep + 0.6, dt, 20);
        whirlOn = true; whirlU = u; heft(M.x, M.z, 0.15 + 0.25 * u);
        if (Math.random() < dt * 26 * u) { const a = Math.random() * TAU, r = L.r * Math.random(); sand(M.x + Math.cos(a) * r, ground(M.x, M.z) + 0.1, M.z + Math.sin(a) * r, 1, 0.8); }
        if (u >= 1) {
          let a = H.yaw; const fx = () => M.x + Math.sin(a) * L.far, fz = () => M.z + Math.cos(a) * L.far;
          for (let i = 0; i < 8 && (homeD(fx(), fz()) > T.home.out || rockAhead(fx(), fz(), Math.sin(a), Math.cos(a), 1.5) || ground(fx(), fz()) - ground(M.x, M.z) > 5); i++) a += 0.8;
          layCourse(M.x, M.z, a); H.y = deepAt(M.x, M.z);
          startArc(fx(), ground(fx(), fz()) + NECK * 0.9, fz(), L.high + T.deep * 0.5, L.dur, 'rest'); set('leap'); M.hit = false;
          sand(M.x, ground(M.x, M.z) + 0.4, M.z, 14, 2.1); thump(M.x, M.z, 1.2); heft(M.x, M.z, 0.75); snd('serpentWhoosh221', 1.2); emit('burst', { x: M.x, z: M.z });
        }
        break;
      }
      case 'leap': {
        const u = runArc(dt); S.gape = 0.7 * (1 - u);
        if (!M.hit && u < 0.2 && Math.hypot(h.pos.x - M.x, h.pos.z - M.z) < L.r * 0.82) { M.hit = true; hurt(h, L.dmg, true, 'leap', M.x, M.z); }
        if (u >= 1) { if (!M.hit && Math.hypot(h.pos.x - H.x, h.pos.z - H.z) < L.fallR) { M.hit = true; hurt(h, L.fallDmg, true, 'fall', H.x, H.z); } S.rest = L.rest * restK(); land(); }
        break;
      }
      case 'fall': if (runArc(dt) >= 1) land(); break;
      case 'pit': {
        const u = S.t / P.dur, dx = M.x - h.pos.x, dz = M.z - h.pos.z, l = Math.hypot(dx, dz);
        swim(M.x, M.z, Math.min(14, Math.hypot(M.x - H.x, M.z - H.z) * 2), T.deep + 1, dt, 12);
        whirlOn = true; whirlU = clamp(u * 1.15, 0, 1); heft(M.x, M.z, 0.2 + 0.2 * u);
        if (!rock && l > 0.05 && h.state !== 'dead' && h.state !== 'dodge' && h.pos.y - ground(h.pos.x, h.pos.z) < 0.6) {
          const v = Math.min(l, pull326(l, u) * dt), x = h.pos.x + dx / l * v, z = h.pos.z + dz / l * v, y = ground(x, z);
          if (Number.isFinite(x + z + y) && !airHold239(h)) h.pos.set(x, y, z);
        }
        if (Math.random() < dt * 30) { const a = Math.random() * TAU, r = P.r * (0.3 + 0.6 * Math.random()); particles.burst('sand283', tmp.set(M.x + Math.cos(a) * r, ground(M.x + Math.cos(a) * r, M.z + Math.sin(a) * r) + 0.15, M.z + Math.sin(a) * r), 1, { speed: 1.6, up: 0.4, spread: 0.3, size: 1.1, dir: tmp2.set(-Math.cos(a), 0.1, -Math.sin(a)) }); }
        if (u >= 1) {
          layCourse(M.x, M.z, Math.atan2(h.pos.x - M.x, h.pos.z - M.z)); A.x0 = M.x; A.z0 = M.z; A.y0 = H.y; set('bite'); M.hit = false;
          snd('serpentWhoosh221', 1.3); sand(M.x, ground(M.x, M.z) + 0.3, M.z, 12, 1.8); thump(M.x, M.z, 1.1); heft(M.x, M.z, 0.6);
        }
        break;
      }
      case 'bite': {
        const u = ss(0, 0.34, S.t); moveTo(A.x0, lerp(A.y0, ground(A.x0, A.z0) + 4.2, u), A.z0);
        S.gape = S.t < 0.3 ? 0.75 : 0;
        if (!M.hit && S.t > 0.12 && S.t < 0.4 && Math.hypot(h.pos.x - M.x, h.pos.z - M.z) < P.bite) { M.hit = true; hurt(h, P.dmg, true, 'pit', M.x, M.z); }
        if (S.t > 0.3 && !S.snapped) { S.snapped = true; snd('serpentSnap221', 1.2); }
        if (S.t > 0.75) { S.snapped = false; const a = Math.atan2(h.pos.x - M.x, h.pos.z - M.z) + 0.5 * S.spin; S.rest = P.rest * restK(); fall(M.x + Math.sin(a) * 6.5, M.z + Math.cos(a) * 6.5, 1.4, 0.75); set('fall'); }
        break;
      }
      case 'rest': {
        const k = Math.exp(-S.t * 3.2); if (S.slide > 0.02) { S.slide *= Math.exp(-dt * 3.2); const x = H.x + Math.sin(H.yaw) * S.slide * dt, z = H.z + Math.cos(H.yaw) * S.slide * dt; moveTo(x, ground(x, z) + NECK * 0.85, z); }
        H.pitch *= k; S.gape = S.dazed ? 0.4 + 0.1 * Math.sin(S.t * 6) : 0.12 + 0.08 * Math.sin(S.t * 3);
        if (S.t >= S.rest) { S.dazed = false; set('dive'); snd('serpentHiss221', 0.8, 0.8); }
        break;
      }
      case 'dive': {
        const v = lerp(3, 12, ss(0, 1.2, S.t)), depth = lerp(-NECK * 0.85, T.deep, ss(0, 1.3, S.t)), g = ground(H.x, H.z);
        if (H.y > g - T.deep * 0.5) { const a = H.yaw + 0.35 * S.spin * dt, x = H.x + Math.sin(a) * v * dt, z = H.z + Math.cos(a) * v * dt; moveTo(x, Math.max(ground(x, z) - depth, H.y - 9 * dt), z); H.yaw = a; }
        else swim(h.pos.x + Math.cos(S.ang) * 16, h.pos.z + Math.sin(S.ang) * 16, v, 1.6, dt, 2.2);
        if (S.t > 1.7) { S.spin = Math.random() < 0.5 ? -1 : 1; S.sag = false; S.ang = Math.atan2(H.z - h.pos.z, H.x - h.pos.x); S.think = rnd(T.circle.think) * (S.rage ? 0.7 : 1); set(S.engaged ? 'circle' : 'roam'); }
        break;
      }
      case 'dying':
        if (A.on) { const u = runArc(dt); S.gape = 0.75; if (u >= 1) { land(); S.state = 'dead'; S.t = 0; S.slide = 0; } }
        break;
      case 'dead': {
        S.deadT += dt; H.pitch *= Math.exp(-dt * 4); S.gape = 0.3;
        if (!S.dropped && S.deadT > T.drop.at) { S.dropped = true; emit('drops', { x: H.x, z: H.z, dazed: S.diedDazed }); }
        break;
      }
      default: set('roam');
    }
    S.hx = h.pos.x; S.hz = h.pos.z;
    if (S.state === 'dead' && S.deadT > 90 && S.dist > 70) reset(true);
    whirlFrame(dt, whirlOn, whirlU);
    pose(dt, h);
    return evs;
  }
  function land() {
    S.sag = true; S.slide = 4.5; H.yaw = Math.atan2(A.x1 - A.x0, A.z1 - A.z0); set('rest');
    sand(H.x, ground(H.x, H.z) + 0.2, H.z, 12, 1.7); thump(H.x, H.z, 1.2); heft(H.x, H.z, 0.6); snd('serpentCrush221', 0.9); emit('land', { x: H.x, z: H.z });
  }
  const bt = new THREE.Vector3(), br = new THREE.Vector3(), bu = new THREE.Vector3(), bm = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  const hq = new THREE.Quaternion(), he = new THREE.Euler(0, 0, 0, 'YXZ');
  function pose(dt, h) {
    if (S.sag || S.state === 'dead') for (let i = 0; i < TN; i++) {
      const rest = cg[i] + NECK * 0.85; if (cy[i] > rest) { cv[i] += 16 * dt; cy[i] = Math.max(rest, cy[i] - cv[i] * dt); }
    }
    let px = H.x, py = H.y, pz = H.z, n = 0, nx = cx[at(0)], ny = cy[at(0)], nz = cz[at(0)], l = Math.hypot(nx - px, ny - py, nz - pz), acc = 0;
    const sway = S.state === 'hold' || S.state === 'peek' || S.state === 'rise' ? 1 : 0;
    S.near = 99;
    for (let i = 0; i < B; i++) {
      const want = i * SEG;
      while (acc + l < want && n < TN - 2) { acc += l; px = nx; py = ny; pz = nz; n++; const j = at(n); nx = cx[j]; ny = cy[j]; nz = cz[j]; l = Math.hypot(nx - px, ny - py, nz - pz); }
      const k = l > 1e-5 ? clamp((want - acc) / l, 0, 1) : 0;
      BX[i] = lerp(px, nx, k); BY[i] = lerp(py, ny, k); BZ[i] = lerp(pz, nz, k); BG[i] = ground(BX[i], BZ[i]);
      const a = BY[i] - BG[i];
      if (sway && a > 0) { const q = Math.min(1, a / 4), s = Math.sin(st.clock * 1.7 - i * 0.35) * 0.5 * q; BX[i] += Math.cos(H.yaw) * s; BZ[i] -= Math.sin(H.yaw) * s; }
      const hd = Math.hypot(BX[i] - h.pos.x, BZ[i] - h.pos.z) - RT[i]; if (a > -RT[i] * 0.4 && hd < S.near) S.near = hd;
      const u = a > 0 ? 1 : 0; if (u !== BU[i]) { BU[i] = u; if (S.speed > 0.02 && i % 2 === 0 && S.dist < 130) sand(BX[i], BG[i] + 0.1, BZ[i], S.dist < 45 ? 3 : 2, 0.7 + RT[i] * 0.7); }
    }
    for (let i = 0; i < B; i++) {
      const a = Math.max(0, i - 1), b = Math.min(B - 1, i + 1);
      bt.set(BX[a] - BX[b], BY[a] - BY[b], BZ[a] - BZ[b]); if (bt.lengthSq() < 1e-8) bt.set(Math.sin(H.yaw), 0, Math.cos(H.yaw)); bt.normalize();
      if (i === 0) {
        const yaw = S.lookYaw != null ? S.lookYaw : H.yaw, pt = S.lookYaw != null ? -0.12 : H.pitch;
        he.set(-pt, yaw, 0); hq.setFromEuler(he); bones[0].quaternion.slerp(hq, Math.min(1, dt * 12)); bones[0].position.set(BX[0], BY[0], BZ[0]); continue;
      }
      br.crossVectors(Math.abs(bt.y) > 0.97 ? bu.set(-Math.sin(H.yaw), 0, -Math.cos(H.yaw)).multiplyScalar(bt.y > 0 ? 1 : -1) : up, bt).normalize(); bu.crossVectors(bt, br);
      bm.makeBasis(br, bu, bt); bones[i].quaternion.setFromRotationMatrix(bm); bones[i].position.set(BX[i], BY[i], BZ[i]);
    }
    if (jaw) jaw.rotation.x = jawRest + clamp(S.gape, 0, 0.75);
    for (const m of hides) flashSet235(m, S.flash, 0.05, 0.045, 0.035);
    let any = false;
    const fx = Math.sin(H.yaw), fz = Math.cos(H.yaw);
    for (let r = 0; r < FR; r++) {
      const s = (r - 2) * FS, i = clamp(s / SEG, 0, B - 1.001), i0 = Math.floor(i), k = i - i0;
      let x, y, z, tx, tz, flat = 1; if (s < 0) { x = H.x - fx * s; z = H.z - fz * s; y = H.y; tx = fx; tz = fz; } else { x = lerp(BX[i0], BX[i0 + 1], k); y = lerp(BY[i0], BY[i0 + 1], k); z = lerp(BZ[i0], BZ[i0 + 1], k); tx = BX[i0] - BX[i0 + 1]; tz = BZ[i0] - BZ[i0 + 1]; const l2 = Math.hypot(tx, tz); flat = ss(0.1, 0.55, l2 / SEG); if (l2 > SEG * 0.15) { tx /= l2; tz /= l2; } else { tx = fx; tz = fz; } }
      const g = ground(x, z), rad = s < 0 ? NECK : lerp(RT[i0], RT[i0 + 1], k), dep = g - y;
      const end = r === 0 || r === FR - 1 ? 0 : r === 1 ? 0.6 : r > FR - 6 ? (FR - 1 - r) / 5 : 1;
      const hh = dep > 0 ? rad * 1.35 * ss(T.deep - 0.3, 0.2, dep) * end : rad * 0.7 * ss(-rad * 2.2, 0, dep) * end;
      if (hh > 0.04) any = true;
      const w = rad * 2.5 + 0.5, near = ss(0.5, 2.4, Math.hypot(x - h.pos.x, z - h.pos.z) - 0.4);
      for (let a = 0; a < FA; a++) { const uu = a / (FA - 1) * 2 - 1, q = (r * FA + a) * 3, X = x + tz * uu * w, Z = z - tx * uu * w, bell = Math.cos(uu * Math.PI / 2) ** 2; fPos[q] = X; fPos[q + 2] = Z; fPos[q + 1] = Math.min(ground(X, Z), g + 0.8 * Math.abs(uu) * w + 0.2) - 0.05 + hh * near * (0.35 + 0.65 * flat) * bell * (0.82 + 0.36 * lump[r * FA + a]); }
    }
    furrow.visible = any; if (any) { fGeo.attributes.position.needsUpdate = true; fGeo.computeVertexNormals(); }
  }
  const headPoint = (out) => { const p = S.lookYaw != null ? -0.12 : H.pitch, y = S.lookYaw != null ? S.lookYaw : H.yaw, c = Math.cos(p) * HEAD * 0.5; return out.set(BX[0] + Math.sin(y) * c, BY[0] + Math.sin(p) * HEAD * 0.5, BZ[0] + Math.cos(y) * c); };
  function reset(full) {
    S.engaged = false; S.state = 'roam'; S.t = 0; S.dazed = false; S.sag = false; S.lookYaw = null; S.stayT = 0; A.on = false; S.rest = 0; S.stg = 0; wh.k = 0; whirl.visible = false;
    if (full) { S.alive = true; S.hp = S.maxHp; S.rage = false; S.deadT = 0; S.dropped = false; }
    S.nextShow = T.show.first; S.ang = Math.random() * TAU;
    layCourse(T.home.x + Math.cos(S.ang) * 32, T.home.z + Math.sin(S.ang) * 32, -S.ang); BU.fill(0);
  }
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, dodged: 0, deaths: 0, dazes: 0, shows: 0, escorts: 0, tells: {}, hitsBy: {}, giveUps: 0, kills: [] };
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, wasDead: false, fell: false, grace: graceState223(), away: true, shown: false };
  const spheres = []; for (let i = 0; i < B - 4; i++) spheres.push({ i, c: new THREE.Vector3(), r: RT[i] * 1.05, head: false, part: i < 4 ? 'neck' : 'body' }); spheres.push({ i: 0, c: new THREE.Vector3(), r: NECK * 1.15, head: true, part: 'head' });
  const contact = new THREE.Vector3(), sweepV = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), camT = new THREE.Vector3();
  const cap = { ax: 0, az: 0, bx: 0, bz: 0, r: 0.3 }, sepOpt = { maxStep: 0.2 }, lensOpt = { lateral: true, side: 1 };
  function takeHit(dmg, part, charge) {
    const r = { dmg: 0, killed: false, staggered: false };
    if (!S.alive) return r;
    if (S.dazed) dmg = Math.round(dmg * T.mul.dazed);
    S.hp = Math.max(0, S.hp - dmg); r.dmg = dmg; S.flash = 0.4 + 0.6 * charge; S.stg += dmg;
    if (!S.engaged) { S.engaged = true; S.outing++; S.cd.leap = 1; S.cd.pit = 8; emit('engage', { why: 'struck' }); }
    if (S.stg >= T.staggerAt && S.state === 'rest') { S.stg = 0; S.rest = Math.max(S.rest, S.t + 1.4); r.staggered = true; }
    if (S.hp <= 0) {
      S.alive = false; r.killed = true; S.diedDazed = S.dazed; S.dazed = false; S.lookYaw = null; S.deadT = 0; S.dropped = false;
      const g = ground(H.x, H.z); if (H.y < g) H.y = g; const a = H.yaw + 0.5 * S.spin;
      startArc(H.x + Math.sin(a) * 6, ground(H.x + Math.sin(a) * 6, H.z + Math.cos(a) * 6) + NECK * 0.85, H.z + Math.cos(a) * 6, 4.6, 1.5, 'dead'); set('dying'); snd('serpentDie221', 1.2);
    } else if (!S.rage && S.hp < S.maxHp * T.rageAt) { S.rage = true; emit('rage'); snd('serpentHiss221', 1.5, 1.3); }
    return r;
  }
  function swing(charge, reach, opt = {}) {
    if (!S.alive || !root.visible || S.near > reach + 4) return false;
    const Hh = hunter; let best = null, bs = 0;
    for (const s of spheres) {
      if (s.head) headPoint(s.c); else s.c.set(BX[s.i], BY[s.i], BZ[s.i]);
      if (s.c.y + s.r < ground(s.c.x, s.c.z) + 0.15 || Math.abs(s.c.y - (Hh.pos.y + 0.9)) > 1.9 + s.r * 0.5) continue;
      const dx = s.c.x - Hh.pos.x, dz = s.c.z - Hh.pos.z, dd = Math.hypot(dx, dz) - s.r, ang = Math.abs(wrap(Math.atan2(dx, dz) - Hh.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) { const q = dd - (s.head ? 0.6 : 0); if (!best || q < bs) { best = s; bs = q; } }
    }
    if (!best) return false;
    const w = Hh.weaponId, dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head, level: d.levelOf(w) }) * T.mul[best.part] * (opt.dmgMul ?? 1)));
    const res = takeHit(dmg, best.part, charge), hard = !best.head && best.part !== 'neck';
    contact.copy(Hh.pos).setY(Math.max(Hh.pos.y + 0.6, Math.min(best.c.y, Hh.pos.y + 1.6))).sub(best.c); if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1); contact.normalize().multiplyScalar(best.r * 0.85).add(best.c);
    const f = Hh.forward(tmp2); sweepV.set(-f.z, 0, f.x);
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (res.staggered ? 0.06 : 0);
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) * (hard ? 0.8 : 1));
    cam.fovPunch = C.fov + C.fovCharge * charge;
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweepV.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || res.staggered);
    particles.burst('blood', contact, 4 + Math.round(charge * 8), { speed: 4 + charge * 2, up: 2, spread: 0.45, dir: tmp.copy(sweepV).setY(0.5) });
    particles.burst('grain283', contact, 5 + Math.round(charge * 8), { speed: 3, up: 2, spread: 0.7 });
    particles.burst('sand283', contact, 2 + Math.round(charge * 3), { speed: 1.4, up: 0.7, spread: 0.7, size: 0.9 });
    if (charge >= 0.5 || res.killed || best.head) { d.shock?.spawn(contact, 0.45 + charge * 0.7, 0xffd9a0); d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0); }
    Hh.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(res.dmg), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head || S.dazed));
    tally.hits++; tally.dmg += res.dmg;
    d.log(`lord326 hit ${res.dmg} c=${charge.toFixed(2)} ${best.part}#${best.i} hp=${Math.round(S.hp)} ${S.state}`);
    fx233Hit('serpent', contact, sweepV, charge, (best.head ? 1 : 0) | (res.killed ? 2 : 0) | (res.staggered ? 4 : 0) | (hard ? 8 : 0));
    if (res.killed) onKill();
    return true;
  }
  const rec = () => { const R0 = d.rec ? d.rec() : null; if (!R0) return { k: 0, s: 0, n: 0 }; return R0.ld || (R0.ld = { k: 0, s: 0, n: 0 }); };
  function onKill() {
    G.slowmo = KILL.slowmo.len; sfx.killBlow?.(1); st.killT = st.clock;
    const r = rec(); st.first = !r.k; r.k++;
    tally.kills.push({ t: +tally.fightT.toFixed(1), hits: tally.hits, taken: tally.taken, weapon: hunter.weaponId });
    setTimeout(() => { d.banner('討伐', '砂海の主「' + T.name + '」を仕留めた', 2.4); $('banner')?.classList.add('kill'); }, 700);
    try { d.onKill?.('lord', { rage: S.rage }); } catch (e) { console.warn('[lord326] onKill', e); }
    d.log('lord326 killed ' + JSON.stringify(tally.kills[tally.kills.length - 1]));
  }
  function placeDrops(e) {
    const ids = drops326(st.first, { dazed: e.dazed }), lies = [];
    for (let i = 0; i < B; i++) if (BY[i] > BG[i] - RT[i] * 0.4) lies.push({ x: BX[i], z: BZ[i], r: RT[i] });
    const spots = dropSpots326(ids.length, lies, hunter.pos);
    let from = { x: e.x, z: e.z }, fd = Infinity; for (const p of lies) { const q = Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) - p.r; if (q < fd) { fd = q; from = p; } }
    ids.forEach((id, i) => {
      const to = new THREE.Vector3(spots[i][0], 0, spots[i][1]);
      d.resolveLootSpot(to); to.y = ground(to.x, to.z);
      const it = d.makeLoot(id, new THREE.Vector3(from.x, ground(from.x, from.z) + 1.2, from.z), to, -i * 0.12, false), P = T.piece[id];
      if (!it || !it.mesh || !P) return;
      it.d287 = true; it.lift287 = P.lift; it.mesh.scale.multiplyScalar(P.mul); it.mesh.scale.set(it.mesh.scale.x * P.squash[0], it.mesh.scale.y * P.squash[1], it.mesh.scale.z * P.squash[2]);
      it.mesh.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; for (const m of [o.material].flat()) { m.color?.setRGB(...P.tint); if ('roughness' in m) m.roughness = P.rough; if (P.skin && m.map && skin.map) m.map = skin.map; } });
    });
    d.saveGame('lord326 drops'); d.log('lord326 drops ' + ids.join(','));
  }
  function tick(dt) {
    st.clock += dt;
    const h = hunter, far = homeD(h.pos.x, h.pos.z);
    const shod = !!(G.desert283 && G.desert283.shoes) && (desertOpen291(h.pos.x, h.pos.z) || ridgeOpen373(h.pos.x, h.pos.z, 1)); FEET316.v = shod ? T.shoes.pace : 1; FEET316.s = shod ? T.shoes.breath : 1;
    const on = far < 260 || S.engaged;
    if (!on) { if (root.visible) { root.visible = furrow.visible = whirl.visible = false; } if (S.state !== 'roam' && S.state !== 'dead') reset(false); st.wasDead = h.state === 'dead'; fight223('lord', false); return; }
    root.visible = true;
    const was = S.engaged && S.alive;
    S.hold = busy223('lord') || graceHolds223(st.grace, dt, h.pos.x, h.pos.z) || firstHeld235() || !!(d.quiet && d.quiet());
    for (const e of [...update(dt, h)]) {
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt(); G.hitstop = 0.1; G.hitShake = 0.001; cam.trauma = Math.min(1, cam.trauma + 0.75);
        const v = $('vignette'); if (v) v.style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(h.pos).setY(h.pos.y + 2), 'ouch'); tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        d.log(`lord326 ${e.kind} hit the hunter ${e.dmg} hp=${h.hp}`);
      } else if (e.type === 'dodged') tally.dodged++;
      else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'seen') {
        tally.shows++; const r = rec();
        if (S.dist < 130 && !signHeld225()) { if (!r.s) { r.s = 1; d.banner('砂の下に何かいる', '遠くで巨大な背が砂から弧を描いた。岩の上なら潜ってこられない', 3); } }
      } else if (e.type === 'escort') tally.escorts++;
      else if (e.type === 'engage') { d.banner(T.title + '「' + T.name + '」', '砂の下を泳ぐ。岩には潜れない', 2.4); rec().s = 1; d.log('lord326 engages (' + e.why + ')'); }
      else if (e.type === 'rage') d.banner(T.name, '怒り狂う。予兆が短くなった', 2);
      else if (e.type === 'daze') { tally.dazes++; rec().n++; d.addFloat('岩に頭をぶつけた！', tmp.set(e.x, ground(e.x, e.z) + 3, e.z), 'head'); d.shock?.spawn(tmp.set(e.x, ground(e.x, e.z) + 0.8, e.z), 2.2, 0xd8b98a); sand(e.x, ground(e.x, e.z) + 0.5, e.z, 14, 1.8); thump(e.x, e.z, 1.3); heft(e.x, e.z, 0.8); particles.burst('grit', tmp.set(e.x, ground(e.x, e.z) + 1, e.z), 16, { speed: 6, up: 4, spread: 1 }); }
      else if (e.type === 'giveup') { tally.giveUps++; if (e.why === 'dead') { st.fell = true; tally.deaths++; } else d.addFloat(T.name + 'は砂の底へ戻った', tmp.set(H.x, ground(H.x, H.z) + 2, H.z), ''); d.log('lord326 gives up (' + e.why + '), hp kept ' + Math.round(S.hp)); }
      else if (e.type === 'drops') placeDrops(e);
    }
    if (S.engaged && S.alive) { tally.fightT += dt; if (!was) tally.fights++; }
    if (h.state !== 'dead' && S.near < 3 && S.state !== 'leap' && S.state !== 'bite' && S.state !== 'run') for (let i = 0; i < B - 1; i++) {
      if (Math.abs(BX[i] - h.pos.x) > 3 || Math.abs(BZ[i] - h.pos.z) > 3 || BY[i] - RT[i] > h.pos.y + 1.3 || BY[i] + RT[i] < h.pos.y + 0.35) continue;
      cap.ax = BX[i]; cap.az = BZ[i]; cap.bx = BX[i + 1]; cap.bz = BZ[i + 1]; cap.r = RT[i] * 0.8;
      if (capsuleClear(h.pos, 0.38, cap) >= 0) continue;
      const ox = h.pos.x, oz = h.pos.z; sepOpt.maxStep = 6 * dt; capsulePush(h.pos, 0.38, cap, sepOpt);
      const y = ground(h.pos.x, h.pos.z); if (!Number.isFinite(h.pos.x + h.pos.z)) { h.pos.x = ox; h.pos.z = oz; } else if (!airHold239(h)) h.pos.y = Math.max(h.pos.y, y);
    }
    if (BOSS223.on && st.wasDead && h.state !== 'dead') { if (st.fell && S.alive) { S.hp = Math.min(S.maxHp, S.hp + S.maxHp * 0.15); reset(false); } st.fell = false; graceStart223(st.grace, h.pos.x, h.pos.z); }
    st.wasDead = h.state === 'dead';
    fight223('lord', S.alive && S.engaged);
    if (atHome299(h.pos.x, h.pos.z, d.LAYOUT.gateZ - 3)) { if (!st.away) { st.away = true; reset(true); } } else st.away = false;
  }
  function bossHud(dt) {
    const el = $('boss'); if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg'), own = (S.alive && S.engaged) || (!S.alive && st.clock - st.killT < 3);
    if (st.bar && !own) { st.bar = ''; if (hudRelease223('lord', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (!own || !hudClaim223('lord', el)) return;
    if (!st.bar) { st.bar = 'lord'; nameEl.textContent = T.title + '「' + T.name + '」'; st.lag = S.hp / S.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
    const b = S.alive ? S.hp / S.maxHp : 0; st.lag = b >= st.lag ? b : Math.max(b, st.lag - dt * 0.3);
    el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`; el.querySelector('.lag').style.transform = `scaleX(${st.lag.toFixed(4)})`; el.style.display = 'block';
  }
  const objF = { text: '', target: null };
  const LINES = {
    runTell: '砂の畝がこちらを向いた！' + sm('まっすぐ突っ込んでくる。引きつけて横へ。岩を背にしてかわせば頭をぶつける'), run: '突っ込んでくる！' + sm('横へ転がれ'),
    leapTell: '足元の砂が渦を巻いた！' + sm('真下から飛び出す。渦の外へ'), pit: '砂に呑まれる！' + sm('すり鉢の縁へ走れ。真ん中で顎が閉じる'),
    peek: '鎌首が上がった' + sm('岩の上には届かない。矢なら届く'), hold: '砂海の主が鎌首をもたげた' + sm('砂の上では追いつけない。岩の場所を覚えておけ'),
  };
  function objective(loot) {
    if (S.alive && S.engaged) { objF.target = null; objF.text = LINES[S.state] || (S.state === 'rest' ? (S.dazed ? '目を回している！' + sm('頭を斬れ。今なら深く入る') : '隙だ！' + sm('頭か首を斬れ。胴の鱗は硬い')) : '砂呑みを倒す' + sm('畝の動きを見ろ。大岩を背にすると、突進をぶつけさせられる')); return objF; }
    if (loot && !S.alive) for (const l of G.loot) if (!l.picked && LORD326_IDS.includes(l.id) && Math.hypot(l.to.x - hunter.pos.x, l.to.z - hunter.pos.z) < 30) return { text: T.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    return null;
  }
  const telling = () => (S.engaged && S.alive && (S.state === 'runTell' || S.state === 'leapTell' || S.state === 'pit') ? S.state : '');
  function mood(m) { if (hunter.state === 'dead') return m; if (S.alive && S.engaged) return telling() ? 'tell' : 'combat'; return !S.alive && st.clock - st.killT < 8 ? 'kill' : m; }
  function camTarget() { if (!S.alive || !S.engaged || hunter.state === 'dead' || S.dist > T.camR) return null; camT.set(H.x, ground(H.x, H.z) + 0.8, H.z); return camT; }
  const open = () => S.state === 'rest' || S.state === 'hold' || S.state === 'peek';
  function aim() { if (!S.alive || !S.engaged || !open()) return null; const p = headPoint(aimP); return Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3.5 ? null : p; }
  function lockPoint(F) { if (!S.alive || !S.engaged) return null; lockP.set(H.x, Math.max(H.y, ground(H.x, H.z)) + 0.5, H.z); return Math.hypot(lockP.x - hunter.pos.x, lockP.z - hunter.pos.z) > F ? null : lockP; }
  function lensOff(p) {
    if (!root.visible || S.near > 14) return;
    for (let i = 0; i < B - 1; i++) {
      if (Math.abs(BX[i] - p.x) > 2.6 || Math.abs(BZ[i] - p.z) > 2.6 || p.y > BY[i] + RT[i] + 0.5 || p.y < BY[i] - RT[i] - 0.5) continue;
      cap.ax = BX[i]; cap.az = BZ[i]; cap.bx = BX[i + 1]; cap.bz = BZ[i + 1]; cap.r = RT[i] + 0.1; if (capsuleClear(p, 0.3, cap) >= 0) continue;
      lensOpt.side = ((hunter.pos.x - BX[i]) * (BZ[i] - BZ[i + 1]) - (hunter.pos.z - BZ[i]) * (BX[i] - BX[i + 1])) >= 0 ? -1 : 1;
      const ox = p.x, oz = p.z; capsulePush(p, 0.3, cap, lensOpt); if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; }
    }
  }
  function chain(b0) {
    if (!b0 || b0.__lord326) return; b0.__lord326 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, camTarget: b0.camTarget, aim: b0.aim };
    b0.swing = (c, r, o) => swing(c, r, o) || b.swing(c, r, o);
    b0.update = (dt) => { b.update(dt); tick(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (l) => objective(l) || b.objective(l);
    b0.mood = (m) => mood(b.mood(m));
    b0.camTarget = () => camPick223('lord', b.camTarget(), camTarget());
    b0.aim = () => b.aim() || aim();
  }
  reset(true);
  const api = { T, S, H, swing, update: tick, chain, objective, lockPoint, lensOff, headPoint, tally, takeHit, near: (r) => S.alive && S.engaged && Math.min(S.near, S.dist) < r,
    get alive() { return S.alive; }, get fighting() { return S.engaged; }, get spotted() { return !!rec().s; }, get move() { return S.dazed ? 'dazed' : S.state; },
    get telling() { return telling(); }, get x() { return H.x; }, get z() { return H.z; }, get open() { return open(); },
    force(k) { if (k === 'engage') engage('test'); else if (k === 'show') { S.nextShow = 0; } else if (S.engaged) { S.cd.leap = S.cd.pit = 0; S.last = ''; const r0 = Math.random; Math.random = () => (k === 'run' ? 0 : k === 'leap' ? 0.5 : 0.99); try { choose(hunter, false); } finally { Math.random = r0; } } },
    info: () => ({ state: S.state, t: +S.t.toFixed(2), hp: S.hp, engaged: S.engaged, alive: S.alive, hold: S.hold, dazed: S.dazed, at: [+H.x.toFixed(1), +(H.y - ground(H.x, H.z)).toFixed(1), +H.z.toFixed(1)], dist: +S.dist.toFixed(1), near: +S.near.toFixed(1), rock: hunterOnRock(hunter), boulders: boulders.length, rec: clean326(rec()), tally }) };
  if (typeof window !== 'undefined') window.__lord326 = api;
  console.info('[lord326] 砂呑み ready: ' + B + ' bones, tube ' + tube.index.count / 3 + ' tris, ' + boulders.length + ' boulders about its home');
  return api;
}
