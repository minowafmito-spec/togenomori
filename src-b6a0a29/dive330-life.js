import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { DIVE330, LIVE330 } from './dive330.js';
import { SHOAL330, GAME330, THRUST330, PEARL330, WRECK330, GATE330, at330, weed330, hash330, alarm330, struck330 } from './dive330-data.js';
import { SEA329, seaH329, TIDE329, tideAt329 } from './sea329.js';
import { FISH_SPECIES } from './fish223-data.js';
import { SEAFIN333, GLINT333, sunkCloth333 } from './seafin333.js';
const WEED = { high: { R: 17, cell: 0.92, cap: [420, 70] }, low: { R: 12, cell: 1.25, cap: [130, 26] } };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export async function createLife330({ scene, assets, low = false, fishModel = null, fadeOf = null }) {
  const U = { uT: { value: 0 } }, root = new THREE.Group(); root.name = 'dive330-life'; root.visible = false; scene.add(root);
  const load = async (f) => { try { const r = await fetch('assets/models/' + f + '?optional=1'); if (r.status !== 200) return null; return (await new GLTFLoader().parseAsync(await r.arrayBuffer(), 'assets/models/')).scene; } catch (e) { console.info('[dive330] ' + f + ' not used: ' + (e && e.message)); return null; } };
  const meshOf = (o, name) => { let hit = null; if (o) { o.updateMatrixWorld(true); const a = name ? o.getObjectByName(name) : o; if (a) a.traverse((m) => { if (!hit && m.isMesh) hit = m; }); } return hit; };
  const bake = (mesh, rel) => { const g = mesh.geometry.clone(); g.applyMatrix4(rel || new THREE.Matrix4()); return g; };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(0, 0, 0, 'YXZ'), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), c4 = new THREE.Color();
  const W = WEED[low ? 'low' : 'high'], weeds = [];
  const ebb336 = tideAt329(SEA329.tide.period / 4) - 0.14;
  const standing = (name) => { let hit = null, n = 1e9; scene.traverse((o) => { if (o.isMesh && o.name === name && o.geometry) { const t = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (t < n) { n = t; hit = o; } } }); return hit; };
  function weedPool(name, node, kind, cap, { k, tall, tint, root: foot, sway, sink }) {
    const own = standing(name), src = own || (assets.props && meshOf(assets.props, node)); if (!src) return; if (!own) tall *= 1.4;
    const sm = [src.material].flat()[0], g = src.geometry; g.computeBoundingBox(); const H = Math.max(0.05, g.boundingBox.max.y);
    const m = new THREE.MeshStandardMaterial({ map: sm.map || null, normalMap: sm.normalMap || null, alphaTest: sm.alphaTest || 0.4, side: THREE.DoubleSide, roughness: 0.62, metalness: 0 }); m.color.setRGB(...tint); m.name = 'Weed330';
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT330 = U.uT;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT330; varying float vH330;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
{ float h0 = clamp(position.y / ${H.toFixed(3)}, 0.0, 1.0), h = position.y * length(instanceMatrix[1].xyz); vec2 o = instanceMatrix[3].xz; vH330 = h0;
  float a = uT330 * 1.013 - o.x * 0.17 + o.y * 0.05, s = sin(a) * 0.75 + 0.22 * sin(2.0 * a + 0.6);
  vec2 w = vec2(1.0, 0.18) * s + 0.2 * vec2(sin(uT330 * 1.9 + o.x * 2.1 + h * 3.4), cos(uT330 * 1.6 + o.y * 2.3 + h * 2.8));
  w *= ${sway.toFixed(3)} * h * (0.35 + 0.65 * h0);
  vec2 ax = instanceMatrix[0].xz, az = instanceMatrix[2].xz;
  transformed.xz += vec2(dot(w, ax) / dot(ax, ax), dot(w, az) / dot(az, az)); transformed.y *= 1.0 - 0.28 * min(1.0, dot(w, w) / max(h * h, 1e-3)); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH330;')
        .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(${foot.join(', ')}), vec3(1.12, 1.1, 0.95), smoothstep(0.0, 0.85, vH330));`);
    };
    m.customProgramCacheKey = () => 'weed330' + kind;
    const im = new THREE.InstancedMesh(g, m, cap); im.name = 'dive330-' + kind; im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; root.add(im);
    weeds.push({ im, kind, k, tall, sink, cap, H, i: kind === 'eel' ? 0 : 1 });
  }
  weedPool('Area228 Sedge', 'MeadowTussock', 'eel', W.cap[0], { k: 1.1, tall: 1.75, tint: [0.36, 0.62, 0.3], root: [0.26, 0.34, 0.3], sway: 0.55, sink: 0.03 });
  weedPool('Area227 Reeds', 'Fern', 'kelp', W.cap[1], { k: 1.05, tall: 1.5, tint: [0.86, 0.6, 0.24], root: [0.4, 0.34, 0.26], sway: 0.34, sink: 0.05 });
  const wk = [0, 0]; let lx = 1e9, lz = 1e9;
  function relist(cx, cz) {
    lx = cx; lz = cz; for (const p of weeds) p.n = 0;
    const R = W.R, C = W.cell, i0 = Math.floor((cx - R) / C), i1 = Math.ceil((cx + R) / C), j0 = Math.floor((cz - R) / C), j1 = Math.ceil((cz + R) / C);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + hash330(i, j, 1)) * C, z = (j + hash330(i, j, 2)) * C, d = Math.hypot(x - cx, z - cz); if (d > R) continue;
      weed330(x, z, wk); const r = hash330(i, j, 3), p = r < wk[0] ? weeds[0] : r < wk[0] + wk[1] ? weeds[1] : null; if (!p || p.n >= p.cap || (p.i && hash330(i, j, 8) > 0.5)) continue;
      const edge = clamp((R - d) / 3, 0, 1), a = hash330(i, j, 4), s = p.k * (0.7 + 0.6 * hash330(i, j, 5)) * edge; let t = p.tall * (0.65 + 0.7 * a) * (0.55 + 0.45 * Math.min(1, (p.i ? wk[1] : wk[0]) * 1.4)); if (s < 0.05) continue;
      { const room = ebb336 - seaH329(x, z) + p.sink; if (room < (p.i ? 0.5 : 0.2)) continue; t = Math.min(t, room / (p.H * s)); }
      e4.set(0, a * 6.283, 0); m4.compose(p4.set(x, seaH329(x, z) - p.sink, z), q4.setFromEuler(e4), s4.set(s, s * t, s)); p.im.setMatrixAt(p.n, m4);
      const v = 0.72 + 0.5 * hash330(i, j, 6); p.im.setColorAt(p.n, c4.setRGB(v * (0.9 + 0.25 * hash330(i, j, 7)), v, v)); p.n++;
    }
    for (const p of weeds) { p.im.count = p.n; p.im.instanceMatrix.needsUpdate = true; if (p.im.instanceColor) p.im.instanceColor.needsUpdate = true; }
  }
  function fishMesh(src, cap, { long, sign = 1, shine = 0.3 }) {
    const sm = [src.material].flat()[0], g = bake(src, src.matrixWorld); g.computeBoundingBox(); const b = g.boundingBox, L = b.max.z - b.min.z; g.translate(0, -(b.max.y + b.min.y) / 2, -(b.max.z + b.min.z) / 2); g.scale(sign / L, 1 / L, sign / L);
    const m = new THREE.MeshStandardMaterial({ map: sm.map || null, normalMap: sm.normalMap || null, roughness: 0.42, metalness: shine, side: sm.side }); m.color.copy(sm.color || c4.setRGB(1, 1, 1)); m.name = 'Fish330';
    g.setAttribute('aF330', new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2));
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aF330;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n{ float q = 0.5 - position.z, b = aF330.y * q * q; transformed.x += b * sin(aF330.x - q * 4.4); }`);
    };
    m.customProgramCacheKey = () => 'fish330';
    const im = new THREE.InstancedMesh(g, m, cap); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.attributes.aF330.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < cap; i++) im.setColorAt(i, c4.setRGB(1, 1, 1)); root.add(im); return im;
  }
  const putFish = (im, i, x, y, z, yaw, pitch, len, roll, phase, bend) => { e4.set(-pitch, yaw, roll); m4.compose(p4.set(x, y, z), q4.setFromEuler(e4), s4.set(len, len, len)); im.setMatrixAt(i, m4); const a = im.geometry.attributes.aF330.array; a[i * 2] = phase; a[i * 2 + 1] = bend; };
  const little = meshOf(await load('fish.glb')), CAP = low ? 60 : 110, shoalIm = little && fishMesh(little, CAP, { shine: 0.45 });
  const shoals = SHOAL330.map(([x, z, R, up, n, len, tint, v], s) => ({ x, z, R, up, len, tint, v, a: s * 2.1, f: Array.from({ length: low ? Math.ceil(n * 0.6) : n }, (_, i) => ({ lag: 0.13 * Math.sqrt(i) + 0.05 * hash330(i, s, 1), u: (hash330(i, s, 2) - 0.5) * 2.2, w: (hash330(i, s, 3) - 0.5) * 1.4, ph: 6 * hash330(i, s, 4), k: 0.8 + 0.4 * hash330(i, s, 5), ox: 0, oy: 0, oz: 0, px: NaN, py: 0, pz: 0, yaw: 0, pit: 0 })) }));
  const path = (S, a, o) => { o.x = S.x + S.R * (Math.cos(a) + 0.3 * Math.cos(2.3 * a + S.z)); o.z = S.z + S.R * (0.8 * Math.sin(a) + 0.26 * Math.sin(1.7 * a + S.x)); return o; }, A = { x: 0, z: 0 }, B2 = { x: 0, z: 0 };
  function shoalTick(dt, cam, H) {
    let n = 0; if (!shoalIm) return;
    for (const S of shoals) {
      S.a += S.v * dt / S.R; path(S, S.a, A); if (Math.hypot(A.x - cam.x, A.z - cam.z) > 34) { for (const f of S.f) f.px = NaN; continue; }
      for (const f of S.f) {
        if (n >= CAP) break;
        const a = S.a - f.lag * 3 / S.R; path(S, a, A); path(S, a + 0.02, B2); let tx = B2.x - A.x, tz = B2.z - A.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const bx = A.x + tz * f.u + 0.25 * Math.sin(f.ph + S.a * 9), bz = A.z - tx * f.u, bed = seaH329(bx, bz), by = Math.min(bed + S.up + f.w + 0.35 * Math.sin(S.a * 4 + f.ph), TIDE329.level - 0.55);
        const dx = bx + f.ox - H.x, dy = by + f.oy - H.y - 0.9, dz = bz + f.oz - H.z, d = Math.hypot(dx, dy, dz), p = d < 3.6 ? (3.6 - d) * 1.5 : 0, e = 1 - Math.exp(-dt * (p > 0 ? 6.5 : 0.9)), q = p / Math.max(d, 0.1);
        f.ox += (dx * q - f.ox * (p > 0 ? 0 : 1)) * e; f.oz += (dz * q - f.oz * (p > 0 ? 0 : 1)) * e; f.oy += (dy * q * 0.5 - f.oy * (p > 0 ? 0 : 1)) * e;
        const r = Math.hypot(f.ox, f.oz); if (r > 6) { f.ox *= 6 / r; f.oz *= 6 / r; }
        const x = bx + f.ox, z = bz + f.oz, y = clamp(by + f.oy, seaH329(x, z) + 0.25, TIDE329.level - 0.4);
        let sp = S.v; if (dt > 0 && Number.isFinite(f.px)) { const vx = (x - f.px) / dt, vz = (z - f.pz) / dt, vy = (y - f.py) / dt; sp = Math.hypot(vx, vz); if (sp > 0.05) { const w = Math.atan2(vx, vz); f.yaw += Math.atan2(Math.sin(w - f.yaw), Math.cos(w - f.yaw)) * (1 - Math.exp(-9 * dt)); f.pit += (clamp(Math.atan2(vy, sp), -0.6, 0.6) - f.pit) * (1 - Math.exp(-6 * dt)); } } else { f.yaw = Math.atan2(tx, tz); f.pit = 0; }
        f.px = x; f.py = y; f.pz = z; f.ph += dt * (7 + 9 * Math.min(3, sp)); putFish(shoalIm, n, x, y, z, f.yaw, f.pit, S.len * f.k, 0.12 * Math.sin(f.ph * 0.13), f.ph, 0.16 + 0.1 * Math.min(1, sp / 2)); shoalIm.setColorAt(n, c4.setRGB(S.tint[0] * f.k, S.tint[1] * f.k, S.tint[2] * f.k)); n++;
      }
    }
    shoalIm.count = n; if (n) { shoalIm.instanceMatrix.needsUpdate = true; shoalIm.instanceColor.needsUpdate = true; shoalIm.geometry.attributes.aF330.needsUpdate = true; }
  }
  const big = {}, game = GAME330.map(([x, z, up, id], i) => { const S = FISH_SPECIES[id] || FISH_SPECIES.mebaru; return { id, S, hx: x, hz: z, up, x, y: seaH329(x, z) + up, z, yaw: i, pit: 0, v: 0.25, ph: i * 2, t: 0, flee: 0, rest: 0, gone: 0, cm: 30, a: i }; });
  const size = (f) => { const c = f.S.cm; f.cm = Math.round(c[0] + (c[1] - c[0]) * Math.pow(Math.random(), 1.5)); }; game.forEach(size);
  function gameTick(dt, cam, H, v, fast) {
    for (const k in big) big[k].n = 0;
    for (const f of game) {
      if (f.gone > 0) { f.gone -= dt; if (f.gone <= 0) { if (Math.hypot(f.hx - cam.x, f.hz - cam.z) < 26) { f.gone = 4; continue; } f.x = f.hx; f.z = f.hz; f.flee = f.rest = 0; size(f); } else continue; }
      if (Math.hypot(f.x - cam.x, f.z - cam.z) > 30) continue;
      const name = f.S.model, im = big[name] || (big[name] = make(name)); if (!im) continue;
      const dx = f.x - H.x, dz = f.z - H.z, dy = f.y - H.y - 0.9, d = Math.hypot(dx, dy, dz);
      if (f.flee <= 0 && d < alarm330(v, fast) && LIVE330.under) { f.t += dt; if (f.t > 0.22) { f.flee = 1.5; f.rest = 7; f.t = 0; f.want = Math.atan2(dx, dz) + (Math.random() - 0.5) * 1.1; } } else if (f.flee <= 0) f.t = Math.max(0, f.t - dt);
      let want, sp;
      if (f.flee > 0) { f.flee -= dt; want = f.want; sp = 4.2 * clamp(f.flee / 1.1, 0.12, 1); }
      else { f.rest = Math.max(0, f.rest - dt); f.a += dt * 0.11; const tx = f.hx + 3.2 * Math.cos(f.a), tz = f.hz + 3.2 * Math.sin(f.a * 1.3), far = Math.hypot(tx - f.x, tz - f.z); want = Math.atan2(tx - f.x, tz - f.z); sp = f.rest > 4 ? 0.15 : clamp(far * 0.3, 0.1, 0.55); }
      f.yaw += clamp(Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw)), -1, 1) * Math.min(1, dt * (f.flee > 0 ? 9 : 1.3)); f.v += (sp - f.v) * Math.min(1, dt * (f.flee > 0 ? 8 : 1.4));
      f.x += Math.sin(f.yaw) * f.v * dt; f.z += Math.cos(f.yaw) * f.v * dt; const bed = seaH329(f.x, f.z), y0 = f.y; if (bed > TIDE329.level - 1.3) { f.x -= Math.sin(f.yaw) * f.v * dt * 2; f.z -= Math.cos(f.yaw) * f.v * dt * 2; f.want = f.yaw + 2.4; }
      f.y += (Math.min(TIDE329.level - 0.6, bed + f.up + 0.18 * Math.sin(f.a * 5)) - f.y) * Math.min(1, dt * 2.2); f.pit += (clamp((f.y - y0) / Math.max(0.02, f.v * dt + 0.02), -0.5, 0.5) - f.pit) * Math.min(1, dt * 4);
      f.ph += dt * (2.6 + 7.5 * f.v); if (im.n < 8) { putFish(im, im.n, f.x, f.y, f.z, f.yaw, f.pit, f.cm / 100, 0, f.ph, 0.1 + 0.07 * Math.min(1, f.v)); im.setColorAt(im.n, c4.setRGB(...f.S.tint)); im.n++; }
    }
    for (const k in big) { const im = big[k]; if (!im) continue; im.count = im.n; if (im.n) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.geometry.attributes.aF330.needsUpdate = true; } }
  }
  function make(name) { const o = fishModel && fishModel(name), src = o && meshOf(o); if (!src) return null; const im = fishMesh(src, 8, { shine: 0.12 }); im.name = 'dive330-' + name; im.n = 0; return im; }
  for (const k of new Set(game.map((f) => f.S.model))) big[k] = make(k);
  const peb = meshOf(await load('pebble.glb')), nP = PEARL330.list.length; let pearls = null, glint = null; const gA = new Float32Array(nP * 4);
  if (peb) {
    const g = bake(peb, peb.matrixWorld); g.computeBoundingSphere(); const r = g.boundingSphere.radius, c = g.boundingSphere.center; g.translate(-c.x, -c.y, -c.z); g.scale(1 / r, 1 / r, 1 / r);
    pearls = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xf3ece2, roughness: 0.16, metalness: 0.05, emissive: 0x8fa3a0, emissiveIntensity: 0.35 }), nP); pearls.frustumCulled = false; pearls.name = 'dive330-pearls'; root.add(pearls);
    const qg = new THREE.InstancedBufferGeometry(); qg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); qg.setIndex([0, 1, 2, 0, 2, 3]); qg.setAttribute('aG', new THREE.InstancedBufferAttribute(gA, 4)); qg.instanceCount = nP;
    glint = new THREE.Mesh(qg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: U,
      vertexShader: SEAFIN333.on ? GLINT333.vs : `attribute vec4 aG; uniform float uT; varying vec2 vQ; varying float vA; void main() { vQ = position.xy; vec4 mv = viewMatrix * vec4(aG.xyz, 1.0); float d = length(mv.xyz), f = fract(uT * 0.36 + aG.x * 0.37), b = smoothstep(0.0, 0.1, f) * (1.0 - smoothstep(0.1, 0.42, f)); vA = aG.w * (0.22 + b) * exp(-d / 13.0); mv.xyz += vec3(position.xy * (0.16 + 0.3 * b), 0.0) + normalize(-mv.xyz) * 0.12; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: SEAFIN333.on ? GLINT333.fs : `varying vec2 vQ; varying float vA; void main() { vec2 q = abs(vQ); float r = length(q), s = max(0.0, 1.0 - r), a = s * s * s * 0.5 + pow(max(0.0, 1.0 - q.x), 3.0) * pow(max(0.0, 1.0 - 14.0 * q.y), 2.0) + pow(max(0.0, 1.0 - q.y), 3.0) * pow(max(0.0, 1.0 - 14.0 * q.x), 2.0); gl_FragColor = vec4(vec3(1.6, 1.9, 1.8) * a * vA, 1.0); }` }));
    glint.frustumCulled = false; glint.renderOrder = 43; root.add(glint);
  }
  function layPearls(mask) { if (!pearls) return; PEARL330.list.forEach(([x, z], i) => { const on = !(mask >> i & 1), y = seaH329(x, z) + (i === 5 ? 0.06 : 0.03); m4.compose(p4.set(x, y, z), q4.identity(), s4.setScalar(on ? 0.038 : 0)); pearls.setMatrixAt(i, m4); gA.set([x, y + 0.03, z, on ? 1 : 0], i * 4); }); pearls.instanceMatrix.needsUpdate = true; glint.geometry.attributes.aG.needsUpdate = true; }
  function stand(name, lx, lz, { k = 1, yaw = 0, pitch = 0, roll = 0, sink = 0 }) {
    const o = scene.getObjectByName(name), src = o && (o.isMesh ? o : meshOf(o)); if (!src) return null;
    const g = src.geometry; if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox, v = new THREE.Vector3(), at = at330(lx, lz);
    src.updateWorldMatrix(true, false); src.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), v);
    const m = new THREE.Mesh(g, src.material), h = new THREE.Group(); m.name = 'dive330-' + name; m.castShadow = m.receiveShadow = true;
    m.scale.copy(v).multiplyScalar(k); m.position.set(-(B.min.x + B.max.x) / 2 * m.scale.x, -B.min.y * m.scale.y, -(B.min.z + B.max.z) / 2 * m.scale.z);
    h.add(m); h.rotation.set(pitch, GATE330.yaw + yaw, roll, 'YXZ'); h.position.set(at[0], seaH329(at[0], at[1]) - sink, at[1]); root.add(h); return h;
  }
  const gateH = stand('CampGate', 0, 0, { k: GATE330.k, roll: 0.045, pitch: -0.03, sink: 0.3 }), gateM = gateH && gateH.children[0], gateA = gateM && (SEAFIN333.on ? sunkCloth333(gateM.material) : gateM.material), gateB = gateM && fadeOf && (SEAFIN333.on ? sunkCloth333(fadeOf(gateM.material)) : fadeOf(gateA)), gateTop = seaH329(GATE330.x, GATE330.z) + 2.94 * GATE330.k;
  if (SEAFIN333.on && gateM) { gateM.material = gateA; if (gateB) { const w = new THREE.Mesh(gateM.geometry, gateB); w.name = 'dive330-gate-warm333'; w.visible = false; w.scale.setScalar(0.001); gateH.add(w); } }
  let thin = false;
  function thinGate(cam, h) {
    const c = Math.cos(GATE330.yaw), s = Math.sin(GATE330.yaw), ax = cam.x - GATE330.x, az = cam.z - GATE330.z, bx = h.x - GATE330.x, bz = h.z - GATE330.z, lz = ax * s + az * c, dz = bx * s + bz * c - lz, pad = thin ? 0.4 : 0;
    let on = false; if (Math.abs(dz) > 1e-3) { const k = -lz / dz; if (k > -0.05 - pad * 0.1 && k < 1 + pad * 0.1) { const lx = ax * c - az * s; on = Math.abs(lx + (bx * c - bz * s - lx) * k) < 2.1 * GATE330.k + pad && cam.y + (h.y + 0.5 - cam.y) * k < gateTop + pad; } }
    if (on !== thin) { thin = on; gateM.material = on ? gateB : gateA; }
  }
  stand('Walk228', 0.25, -2.6, { k: 1.1, yaw: 1.5, roll: 0.05, sink: 0.2 });
  stand('Shrine227', GATE330.shrine[0], GATE330.shrine[1], { k: 1.45, roll: -0.07, sink: 0.14 });
  { const b = meshOf(await load('boat248.glb')); if (b) { const m = [b.material].flat()[0].clone(), w = new THREE.Mesh(b.geometry, m); m.color.setRGB(0.36, 0.42, 0.34); m.roughness = 1; m.metalness = 0; if ('emissiveIntensity' in m) m.emissiveIntensity = 0; w.name = 'dive330-wreck'; w.castShadow = w.receiveShadow = true; const h = new THREE.Group(); h.add(w); w.applyMatrix4(b.matrixWorld); h.rotation.set(WRECK330.pitch, WRECK330.yaw, WRECK330.roll, 'YXZ'); h.position.set(WRECK330.x, seaH329(WRECK330.x, WRECK330.z) - WRECK330.sink, WRECK330.z); root.add(h); } }
  const stat = { eel: 0, kelp: 0, shoal: 0, big: 0 };
  function frame(dt, cam, under, hunter) {
    const near = cam.x < -120 && hunter.state !== 'ride238' && (under || cam.y < TIDE329.level + 14); if (root.visible !== near) root.visible = near; if (!near) return;
    U.uT.value = (U.uT.value + Math.max(0, dt)) % 4096;
    if (Math.hypot(cam.x - lx, cam.z - lz) > 1.6) relist(cam.x, cam.z);
    if (shoalIm) shoalIm.visible = under; for (const k in big) if (big[k]) big[k].visible = under; if (pearls) pearls.visible = glint.visible = under;
    if (!under) return; if (gateB) thinGate(cam, hunter.pos);
    const v = Math.hypot(hunter.vel.x, hunter.vel.z); shoalTick(dt, cam, hunter.pos); gameTick(dt, cam, hunter.pos, v, v > DIVE330.speed * 1.2);
    stat.eel = weeds[0] ? weeds[0].n : 0; stat.kelp = weeds[1] ? weeds[1].n : 0; stat.shoal = shoalIm ? shoalIm.count : 0; stat.big = game.filter((f) => !(f.gone > 0)).length;
  }
  const strike = (h) => { const f = struck330(h.pos.x, h.pos.y + 0.9, h.pos.z, Math.sin(h.facing), Math.cos(h.facing), game); if (f) { f.gone = THRUST330.back; } else for (const g of game) if (!(g.gone > 0) && g.flee <= 0 && Math.hypot(g.x - h.pos.x, g.z - h.pos.z) < 5) { g.flee = 1.5; g.rest = 7; g.want = Math.atan2(g.x - h.pos.x, g.z - h.pos.z); } return f; };
  return { frame, strike, layPearls, relist, root, stat, game, shoals, pearlAt: (i) => [PEARL330.list[i][0], seaH329(...PEARL330.list[i]), PEARL330.list[i][1]] };
}
