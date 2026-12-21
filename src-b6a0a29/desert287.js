import * as THREE from 'three';
import { heightAt } from './world.js';
import { DESERT283, DESERT283_IDS } from './desert283-data.js';
import { LORD326_IDS } from './lord326-data.js';
import { desertSky283 } from './desert283-view.js';
import { WIDE281, rimDes281, crest287 } from './wide281.js';
import { DESERT291, rimDes291 } from './desert291.js';
import { DESERT287, swirlK287, crestSites287 } from './desert287-data.js';
import { swirlVertex287, swirlFragment287, plumeVertex287, plumeFragment287 } from './desert287-glsl.js';
import { SUNA_SFX } from './desert285-audio.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const PRE = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true };
export function createDesert287(d) {
  if (!DESERT287.on || !d || !d.desert283 || !d.scene) return null;
  const D = DESERT287, BB = DESERT283.beast, Bz = d.desert283.beast;
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const grp = new THREE.Group(); grp.name = 'suna287';
  d.scene.add(grp);
  let sun = null, hemi = null;
  const lights = () => { if (!sun || !hemi) d.scene.traverse((o) => { if (o.isDirectionalLight && (!sun || o.intensity > sun.intensity)) sun = o; else if (o.isHemisphereLight) hemi = o; }); };
  const sv = new THREE.Vector3();
  let noon = 0;
  const eRgb = new THREE.Vector3(1, 1, 1);
  function light() {
    lights();
    let e = 0, sx = 0.5, sz = 0.5;
    eRgb.set(0, 0, 0);
    if (sun) { sv.copy(sun.position).sub(sun.target.position).normalize(); const w = sun.intensity * Math.max(0, sv.y); e += w; sx = sv.x; sz = sv.z; eRgb.x += sun.color.r * w; eRgb.y += sun.color.g * w; eRgb.z += sun.color.b * w; }
    if (hemi) { e += hemi.intensity * 0.55; eRgb.x += hemi.color.r * hemi.intensity; eRgb.y += hemi.color.g * hemi.intensity; eRgb.z += hemi.color.b * hemi.intensity; }
    if (e > noon) noon = e;
    const l = Math.hypot(sx, sz) || 1;
    return { k: noon > 0 ? clamp(e / Math.max(noon, 3.2), 0, 1.2) : 1, e: eRgb, sx: sx / l, sz: sz / l };
  }
  const S = D.swirl, N = S.grid, NV = N + 1;
  const sPos = new Float32Array(NV * NV * 3), sUv = new Float32Array(NV * NV * 2), sIdx = [];
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) { const k = j * NV + i; sUv[k * 2] = i / N; sUv[k * 2 + 1] = j / N; }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * NV + i, b = a + 1, c = a + NV, e = c + 1; sIdx.push(a, c, b, b, c, e); }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3).setUsage(THREE.DynamicDrawUsage));
  sGeo.setAttribute('uv', new THREE.BufferAttribute(sUv, 2));
  sGeo.setIndex(sIdx);
  const sMat = new THREE.ShaderMaterial({
    name: 'Suna287 Swirl', vertexShader: swirlVertex287, fragmentShader: swirlFragment287(S), fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...PRE,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uU: { value: 0 }, uK: { value: 0 }, uT: { value: 0 }, uLight: { value: 1 }, uDisp: { value: d.low ? 1 : 0 }, uE: { value: new THREE.Vector3(3, 3, 3) }, uSun: { value: new THREE.Vector2(0.7, 0.7) } }]),
  });
  const swirl = new THREE.Mesh(sGeo, sMat); swirl.name = 'suna287-swirl'; swirl.frustumCulled = false; swirl.renderOrder = 1; swirl.visible = false;
  grp.add(swirl);
  const sw = { on: false, k: 0, x: 0, z: 0, r: 0, t: 0, n: 0, first: 0 };
  function laySwirl(x, z) {
    const r = BB.burst.hitR * S.r;
    for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) {
      const k = (j * NV + i) * 3, px = x + (i / N * 2 - 1) * r, pz = z + (j / N * 2 - 1) * r;
      sPos[k] = px; sPos[k + 1] = ground(px, pz) + S.lift; sPos[k + 2] = pz;
    }
    sGeo.attributes.position.needsUpdate = true;
    sw.x = x; sw.z = z; sw.r = r;
  }
  laySwirl(BB.lair[0], BB.lair[1]);
  function swirlFrame(dt, time) {
    const tell = Bz.state === 'tellB' && d.desert283.group.visible;
    if (tell) {
      const T2 = BB.burst.tell + (d.G && d.G.desert283 && d.G.desert283.charm ? 0.3 : 0), u = clamp(Bz.t / T2, 0, 1);
      if (!sw.on || Math.hypot(Bz.ux - sw.x, Bz.uz - sw.z) > 0.01) {
        laySwirl(Bz.ux, Bz.uz); sw.on = true; sw.n++; sw.t = 0;
        if (!(d.quiet && d.quiet())) SUNA_SFX.swirl(Bz.ux, Bz.uz, T2 - Bz.t, S.hiss);
      }
      sw.t += dt; sw.k = swirlK287(u);
      if (sw.n === 1 && !sw.first) sw.first = sw.k;
      sMat.uniforms.uU.value = u;
    } else if (sw.on) {
      sw.k -= dt * (Bz.state === 'burst' || Bz.state === 'brec' ? 2.2 : 6);
      sMat.uniforms.uU.value = 1;
      if (sw.k <= 0) { sw.k = 0; sw.on = false; }
    }
    swirl.visible = sw.on && sw.k > 0.003;
    if (!swirl.visible) return;
    const L = light();
    sMat.uniforms.uK.value = sw.k; sMat.uniforms.uT.value = time; sMat.uniforms.uLight.value = L.k; sMat.uniforms.uE.value.copy(L.e); sMat.uniforms.uSun.value.set(L.sx, L.sz);
  }
  const P = D.plume;
  let plume = null, plumeN = 0;
  {
    const A291 = DESERT291.walk, W281 = WIDE281.walk;
    const all = DESERT291.on
      ? crestSites287(rimDes291, crest287, { x0: A291.cut.x - 30, x1: A291.x1, z0: A291.z0, z1: A291.z1 }, WIDE281.north[1], P).concat(crestSites287(rimDes291, crest287, { x0: W281.x0, x1: A291.cut.x - 12, z0: W281.z0, z1: W281.z0 }, WIDE281.north[1], P))
      : crestSites287(rimDes281, crest287, WIDE281.walk, WIDE281.north[1], P);
    const cap = Math.round(P.n[d.low ? 1 : 0] * (DESERT291.on ? 2.2 : 1));
    const keep = all.length > cap ? all.filter((_, i) => Math.floor(i * cap / all.length) !== Math.floor((i - 1) * cap / all.length)) : all;
    plumeN = keep.length;
    if (plumeN) {
      const r = rng(28701), at = new Float32Array(plumeN * 4), size = new Float32Array(plumeN * 4);
      const wind = Math.atan2(WIDE281.wind[0], WIDE281.wind[1]);
      keep.forEach(([x, z], i) => {
        const jx = x + (r() - 0.5) * 3, jz = z + (r() - 0.5) * 3;
        at[i * 4] = jx; at[i * 4 + 1] = ground(jx, jz); at[i * 4 + 2] = jz; at[i * 4 + 3] = wind + (r() - 0.5) * 0.3;
        size[i * 4] = P.len[0] + r() * (P.len[1] - P.len[0]); size[i * 4 + 1] = P.wide[0] + r() * (P.wide[1] - P.wide[0]);
        size[i * 4 + 2] = P.rise[0] + r() * (P.rise[1] - P.rise[0]); size[i * 4 + 3] = r();
      });
      const base = new THREE.PlaneGeometry(1, 1, 8, 1), g = new THREE.InstancedBufferGeometry();
      g.setIndex(base.index); g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
      g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute('aSize', new THREE.InstancedBufferAttribute(size, 4));
      g.instanceCount = plumeN;
      const m = new THREE.ShaderMaterial({
        name: 'Suna287 Plume', vertexShader: plumeVertex287, fragmentShader: plumeFragment287(P), fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...PRE,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uK: { value: 0 }, uGust: { value: 0.5 }, uTint: { value: new THREE.Vector3(1, 0.86, 0.62) }, uNear: { value: new THREE.Vector2(P.near[0], P.near[1]) } }]),
      });
      plume = new THREE.Mesh(g, m); plume.name = 'suna287-plume'; plume.frustumCulled = false; plume.renderOrder = 2; plume.visible = false;
      grp.add(plume);
    }
  }
  function plumeFrame(time, k) {
    if (!plume) return;
    plume.visible = k > 0.02;
    if (!plume.visible) return;
    const L = light(), U = plume.material.uniforms, day = clamp(fin(desertSky283.day, 1), 0, 1);
    const gust = typeof window !== 'undefined' && window.__wind56 && Number.isFinite(window.__wind56.gust) ? clamp(window.__wind56.gust, 0, 1) : 0.5;
    U.uT.value = time; U.uK.value = k; U.uGust.value = gust;
    const lv = Math.max(0.1, L.k);
    U.uTint.value.set((0.62 + 0.38 * day) * lv * 1.05, (0.66 + 0.2 * day) * lv * 1.05, (0.78 - 0.16 * day) * lv * 1.05);
  }
  const LOOT = new Set([...DESERT283_IDS, ...LORD326_IDS]),
    dressed = { n: 0, last: null };
  const hideMap = () => (d.body && d.body.mat && d.body.mat.map) || null;
  function dress(it) {
    const C = D.drops[it.id];
    it.d287 = true;
    if (!C || !it.mesh) return;
    const q = d.low ? D.drops.low : 1;
    it.mesh.scale.multiplyScalar(C.mul * q);
    it.mesh.scale.set(it.mesh.scale.x * C.squash[0], it.mesh.scale.y * C.squash[1], it.mesh.scale.z * C.squash[2]);
    it.lift287 = C.lift;
    const map = it.id === 'sunaScale283' ? hideMap() : null;
    it.mesh.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [o.material].flat()) {
        if (m.color) m.color.setRGB(C.tint[0], C.tint[1], C.tint[2]);
        if ('roughness' in m) m.roughness = C.rough;
        if (map && m.map) { m.map = map; m.needsUpdate = false; }
      }
      o.castShadow = true;
    });
    dressed.n++; dressed.last = it.id;
  }
  function dropsFrame(time) {
    const loot = d.G && d.G.loot;
    if (!Array.isArray(loot)) return;
    for (const it of loot) {
      if (!LOOT.has(it.id) || it.picked) continue;
      if (!it.d287) dress(it);
      if (it.landed && it.mesh && it.lift287 && !it.fly && !(it.flying > 0)) it.mesh.position.y = ground(it.to.x, it.to.z) + it.lift287 + 0.025 * Math.sin(time * 2.1 + it.to.x);
    }
  }
  function frame(realDt, time, k) {
    const dt = realDt > 0 ? Math.min(realDt, 0.1) : 0;
    swirlFrame(dt, fin(time));
    plumeFrame(fin(time), clamp(fin(k), 0, 1));
    dropsFrame(fin(time));
  }
  const api = {
    frame, swirl, plume, group: grp, sw, dressed,
    info: () => ({ scale: D.scale, swirl: { on: sw.on, k: +sw.k.toFixed(3), r: +sw.r.toFixed(2), n: sw.n, first: +sw.first.toFixed(3) }, plumes: plumeN, light: (() => { const L = light(); return { k: +L.k.toFixed(3), e: L.e.toArray().map((v) => +v.toFixed(3)) }; })(), dressed: dressed.n }),
  };
  if (typeof window !== 'undefined') window.__desert287 = api;
  d.log?.('desert287: swirl r ' + sw.r.toFixed(2) + ' m, plumes ' + plumeN + ', scale ' + D.scale);
  return api;
}
