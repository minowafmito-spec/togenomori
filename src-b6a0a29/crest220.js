import * as THREE from 'three';
import { BOAR220, crestLayout220, topGrid220, radius220 } from './boar220.js';
const RINGS = 10, SEG = 7;
function quillGeometry() {
  const pos = [], nor = [], aT = [], aA = [], ind = [];
  for (let r = 0; r <= RINGS; r++) {
    const t = r / RINGS, rr = radius220(t);
    for (let s = 0; s <= SEG; s++) {
      const a = (s / SEG) * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a);
      pos.push(cx * rr, t, sz * rr * 0.85); nor.push(cx, 0, sz); aT.push(t); aA.push(s / SEG);
    }
  }
  const row = SEG + 1;
  for (let r = 0; r < RINGS; r++) for (let s = 0; s < SEG; s++) {
    const a = r * row + s, b = a + 1, c = a + row, d = c + 1;
    ind.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1));
  g.setAttribute('aA', new THREE.Float32BufferAttribute(aA, 1));
  g.setIndex(ind);
  return g;
}
const VS_HEAD = `
  attribute float aT; attribute float aA; attribute vec4 aQ220; attribute vec2 aQ220b; uniform vec2 uQuillRaise;
  float q220R(float t) { float u = clamp(t, 0.0, 1.0); return pow(1.0 - u, 0.8) * (1.0 + 0.18 * exp(-u * 18.0)); }`;
const VS_BODY = `
  float q220t = aT;
  #ifdef USE_INSTANCING
  {
    float qCut = aQ220.y;
    if (aT > qCut) { // a snapped quill: the shaft ends in a splintered stub at the cut
      float qj = fract(sin(aA * 91.7 + aQ220.z * 137.1) * 43758.5453);
      vec2 qd = length(position.xz) > 1e-5 ? normalize(position.xz) : vec2(0.0);
      transformed.xz = qd * q220R(qCut) * (0.55 + 0.35 * qj) * vec2(1.0, 0.85);
      transformed.y = qCut + (qj - 0.5) * 0.05 * (1.0 - qCut);
      q220t = qCut;
    }
    mat3 qM = mat3(instanceMatrix);
    float qLen = length(qM[1]), qRad = max(length(qM[0]), 1e-6);
    transformed.z += aQ220.x * qLen / qRad * q220t * q220t; // the droop (unit z is the droop side)
    vec3 qRel = qM * transformed;
    vec3 qAx = qM[1] / max(qLen, 1e-6);
    qRel = qRel * (1.0 + uQuillRaise.x) + vec3(0.0, 1.0, 0.0) * max(dot(qRel, qAx), 0.0) * uQuillRaise.y;
    transformed = inverse(qM) * qRel;
  }
  #endif`;
function makeMaterial(opts) {
  const P = BOAR220;
  const uGlow = { value: 0 };
  const f = (x) => Number(x).toFixed(4);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 });
  m.shadowSide = THREE.BackSide;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uQuillRaise = opts.raiseU;
    shader.uniforms.uGlow220 = uGlow;
    shader.uniforms.uBWet220 = opts.wetU || { value: 0 };
    if (opts.glowU) { shader.uniforms.uM132 = opts.glowU.uM132; shader.uniforms.uM132b = opts.glowU.uM132b; }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        ${VS_HEAD}
        varying float vQ220t; varying float vQ220a; varying vec4 vQ220s;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${VS_BODY}
        vQ220t = q220t; vQ220a = aA; vQ220s = vec4(aQ220.z, aQ220.w, aQ220b.x, aQ220b.y);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying float vQ220t; varying float vQ220a; varying vec4 vQ220s;
        uniform float uGlow220; uniform float uBWet220;
        ${opts.glowU ? 'uniform vec4 uM132; uniform vec4 uM132b;' : ''}
        ${opts.glowGLSL || ''}
        float q2h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float q2n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(q2h(i), q2h(i + vec2(1.0, 0.0)), f.x), mix(q2h(i + vec2(0.0, 1.0)), q2h(i + vec2(1.0, 1.0)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float qt = clamp(vQ220t, 0.0, 1.0), qSeed = vQ220s.x * 61.0, qTone = vQ220s.y;
        float qpt = fwidth(qt);                                   // shaft share per pixel (large = far / thin)
        float qkS = 1.0 - smoothstep(0.04, 0.12, qpt);            // the streaks fade by footprint (no shimmer)
        // lengthwise striations: noise stretched along the shaft, wrapped round it (aA)
        float qSt = mix(0.5, q2n(vec2(vQ220a * 9.0 + qSeed, qt * 1.6)), qkS);
        float qSt2 = mix(0.5, q2n(vec2(vQ220a * 23.0 + qSeed * 1.7, qt * 4.0)), qkS);
        vec3 qRoot = vec3(0.020, 0.015, 0.011);                   // brown-black, fused into the mane
        vec3 qHorn = mix(vec3(0.085, 0.066, 0.048), vec3(0.20, 0.168, 0.13), qTone); // dusky horn .. greyed bone
        vec3 qTip = vec3(0.026, 0.020, 0.015);                    // the darkened tip
        float qUp = smoothstep(0.05, 0.42, qt + (qSt - 0.5) * 0.16);
        vec3 qc = mix(qRoot, qHorn, qUp);
        qc = mix(qc, qTip, smoothstep(0.58, 0.9, qt + (qSt2 - 0.5) * 0.14 - 0.08 * qTone));
        qc *= 0.78 + 0.44 * qSt;
        // a snapped one: the splintered end a little paler and dry
        float qBrk = step(vQ220s.z, 0.999) * smoothstep(vQ220s.z - 0.06, vQ220s.z, qt);
        qc = mix(qc, vec3(0.16, 0.135, 0.105) * (0.8 + 0.4 * qSt2), qBrk * 0.7);
        qc *= 1.0 - 0.22 * uBWet220;
        diffuseColor.rgb = qc;`)
      .replace('#include <color_fragment>', '// (BOAR220 quills: no vertex colour)')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.48 + 0.16 * (qSt2 - 0.5), 0.85, 1.0 - smoothstep(0.03, 0.12, qt)); // satin horn, matte root
        roughnessFactor = mix(roughnessFactor, 0.9, qBrk);
        roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.28), uBWet220);`)
      .replace('#include <emissivemap_fragment>', `
        { // the ember inside the horn (see BOAR220.gate / front / glow): cracks low on the shaft climbing with the glow,
          // a soft heat under them once it burns hard, never on the dark tips; at range (thin, few pixels) a share of
          // the heat shows even and steady so the lit crest still reads
          float qG = max(uGlow220, 0.0);
          float qGate = smoothstep(${f(P.gate[0])}, ${f(P.gate[1])}, qG);
          float qSpread = smoothstep(0.3, 3.5, qG);
          float qFront = mix(${f(P.front[0])}, ${f(P.front[1])}, qSpread) * (0.55 + 0.8 * vQ220s.w);
          float qBody = 1.0 - smoothstep(qFront - 0.18, qFront + 0.02, qt + (qSt - 0.5) * 0.1);
          float qn = q2n(vec2(vQ220a * 11.0 + qSeed * 3.1, qt * 2.6 + qSeed)); // long fissures along the shaft
          float qw = fwidth(qn);
          float qCr = (1.0 - smoothstep(0.0, 0.035 + qw, abs(qn - 0.5))) * (1.0 - 0.6 * smoothstep(0.05, 0.15, qw));
          float qFar = smoothstep(0.05, 0.16, qpt);
          float qDull = mix(0.3, 1.0, step(0.4, vQ220s.w)); // a few quills burn low
          float qTipOff = 1.0 - smoothstep(${f(P.tipDark[0])}, ${f(P.tipDark[1])}, qt);
          float qRoot0 = smoothstep(0.02, 0.08, qt);
          vec3 qHot = mix(vec3(1.0, 0.17, 0.025), vec3(1.0, 0.3, 0.06), qSpread);
          float qE = qBody * qTipOff * qRoot0 * qDull * (qCr * (0.8 + 0.6 * qSpread) + 0.14 * qSpread * qSpread + qFar * (0.15 + 0.3 * qSpread));
          totalEmissiveRadiance = qHot * qE * qGate * qG * ${f(P.glow)} * (1.0 - qBrk);
          ${opts.glowU ? 'totalEmissiveRadiance = m132Glow(totalEmissiveRadiance, uM132, uM132b);' : ''}
        }`);
  };
  m.customProgramCacheKey = () => 'boar220quill1' + (opts.glowU ? 'g' : '');
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    shader.uniforms.uQuillRaise = opts.raiseU;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        ${VS_HEAD}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${VS_BODY}`);
  };
  depth.customProgramCacheKey = () => 'boar220quillDepth1';
  return { m, depth, uGlow };
}
export function flattenSpikes220(beast, { cell = 0.04, over = 0.018, band = 0.34 } = {}) {
  const body = beast.p && beast.p.Body;
  let moved = 0;
  if (!body) return 0;
  for (const o of body.children) {
    if (!o.isMesh || Object.values(beast.p).includes(o)) continue;
    const mats = [o.material].flat();
    if (!mats[0] || !mats[0].map || mats.some((mm) => beast.spines.includes(mm))) continue;
    const pa = o.geometry.attributes.position, na = o.geometry.attributes.normal;
    if (!pa || !na) continue;
    const cells = new Map(), key = (i, j) => i + ',' + j;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i);
      if (Math.abs(x) > band || na.getY(i) < 0.55) continue;
      const k = key(Math.floor(x / cell), Math.floor(pa.getZ(i) / cell));
      (cells.get(k) || cells.set(k, []).get(k)).push(i);
    }
    const surf = new Map();
    const surfAt = (ci, cj) => {
      const k = key(ci, cj);
      if (surf.has(k)) return surf.get(k);
      const ids = [];
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = cells.get(key(ci + a, cj + b)); if (L) for (const j of L) ids.push(j); }
      let v = null;
      if (ids.length >= 6) { ids.sort((p, q) => pa.getY(p) - pa.getY(q)); const j = ids[Math.floor(ids.length * 0.5)]; v = { y: pa.getY(j), j }; }
      surf.set(k, v);
      return v;
    };
    const ua = o.geometry.attributes.uv, src = new Int32Array(pa.count).fill(-1);
    let n = 0;
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), z = pa.getZ(i);
      if (Math.abs(x) > band) continue;
      const s = surfAt(Math.floor(x / cell), Math.floor(z / cell)), y = pa.getY(i);
      if (!s || !Number.isFinite(s.y) || !(y > s.y + over)) continue;
      pa.setY(i, s.y + over * 0.4);
      const l = Math.hypot(x * 1.2, 1) || 1;
      na.setXYZ(i, x * 1.2 / l, 1 / l, 0);
      src[i] = s.j; n++;
    }
    if (n && ua && o.geometry.index) {
      const ix = o.geometry.index.array, recol = new Int32Array(pa.count).fill(-1);
      for (let t = 0; t + 2 < ix.length; t += 3) {
        if (src[ix[t]] < 0 && src[ix[t + 1]] < 0 && src[ix[t + 2]] < 0) continue;
        for (let e = 0; e < 3; e++) {
          const v = ix[t + e];
          if (recol[v] >= 0) continue;
          let j = src[v];
          if (j < 0) { const s = surfAt(Math.floor(pa.getX(v) / cell), Math.floor(pa.getZ(v) / cell)); j = s ? s.j : -1; }
          recol[v] = j;
        }
      }
      for (let v = 0; v < pa.count; v++) if (recol[v] >= 0 && recol[v] !== v) ua.setXY(v, ua.getX(recol[v]), ua.getY(recol[v]));
      ua.needsUpdate = true;
    }
    moved += n;
    if (n) { pa.needsUpdate = true; na.needsUpdate = true; o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); }
  }
  return moved;
}
export function buildCrest220(beast, opts) {
  const body = beast.p && beast.p.Body;
  if (!body) return null;
  const spineMeshes = [], hide = [];
  for (const o of body.children) {
    if (!o.isMesh || Object.values(beast.p).includes(o)) continue;
    const mats = [o.material].flat();
    if (mats.some((mm) => beast.spines.includes(mm))) spineMeshes.push(o);
    else if (mats[0] && mats[0].map && !/^(Fur|Froth|Nose)/.test(o.name)) hide.push(o);
  }
  if (!hide.length) return null;
  const pts = [];
  for (const o of hide) {
    const pa = o.geometry.attributes.position;
    for (let i = 0; i < pa.count; i++) pts.push(pa.getX(i) + o.position.x, pa.getY(i) + o.position.y, pa.getZ(i) + o.position.z);
  }
  const topAt = topGrid220(pts);
  const quills = crestLayout220(topAt);
  if (!quills.length) return null;
  const { m, depth, uGlow } = makeMaterial(opts);
  const geo = quillGeometry();
  const n = quills.length;
  const aQ = new Float32Array(n * 4), aQb = new Float32Array(n * 2);
  const mesh = new THREE.InstancedMesh(geo, m, n);
  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
  quills.forEach((q, i) => {
    Y.fromArray(q.ax); Z.fromArray(q.bend); X.crossVectors(Y, Z).normalize();
    M.makeBasis(X.multiplyScalar(q.rad), Y.multiplyScalar(q.len), Z.multiplyScalar(q.rad));
    M.setPosition(q.p[0], q.p[1], q.p[2]);
    mesh.setMatrixAt(i, M);
    aQ.set([q.curv, q.cut, q.seed, q.tone], i * 4);
    aQb.set([q.cut, q.seed], i * 2);
  });
  geo.setAttribute('aQ220', new THREE.InstancedBufferAttribute(aQ, 4));
  geo.setAttribute('aQ220b', new THREE.InstancedBufferAttribute(aQb, 2));
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  if (mesh.boundingSphere) mesh.boundingSphere.radius += 0.25;
  mesh.name = 'Crest220';
  mesh.customDepthMaterial = depth;
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.raycast = () => {};
  body.add(mesh);
  for (const o of spineMeshes) o.visible = false;
  const fill = underfill220(topAt);
  if (fill) body.add(fill);
  return { mesh, fill, uGlow, n, hidden: spineMeshes.length };
}
function underfill220(topAt) {
  const P = BOAR220, [z0, z1] = [P.z[0] - 0.08, P.z[1] + 0.06], N = 48, SEGS = 14, hw = 0.085, hh = 0.07;
  const tops = [];
  for (let i = 0; i <= N; i++) {
    const z = z0 + (z1 - z0) * i / N;
    let t = -Infinity;
    for (const x of [-0.04, -0.02, 0, 0.02, 0.04]) { const y = topAt(x, z); if (Number.isFinite(y) && y > t) t = y; }
    tops.push(Number.isFinite(t) ? t : NaN);
  }
  for (let i = 0; i <= N; i++) if (!Number.isFinite(tops[i])) { let a = i - 1, b = i + 1; while (a >= 0 && !Number.isFinite(tops[a])) a--; while (b <= N && !Number.isFinite(tops[b])) b++; tops[i] = a >= 0 && b <= N ? (tops[a] + tops[b]) / 2 : a >= 0 ? tops[a] : b <= N ? tops[b] : NaN; }
  if (tops.some((t) => !Number.isFinite(t))) return null;
  const sm = tops.map((_, i) => { let s = 0, c = 0; for (let k = -2; k <= 2; k++) { const j = i + k; if (j >= 0 && j <= N) { s += tops[j]; c++; } } return s / c; });
  const pos = [], nor = [], ind = [];
  for (let i = 0; i <= N; i++) {
    const z = z0 + (z1 - z0) * i / N, taper = Math.sin(Math.PI * Math.min(1, Math.max(0.08, i / N))) ** 0.35;
    const cy = sm[i] - 0.012 - hh * taper;
    for (let s = 0; s <= SEGS; s++) {
      const a = (s / SEGS) * Math.PI * 2, cx = Math.cos(a), cyy = Math.sin(a);
      pos.push(cx * hw * taper, cy + cyy * hh * taper, z); const l = Math.hypot(cx / hw, cyy / hh) || 1; nor.push(cx / hw / l, cyy / hh / l, 0);
    }
  }
  const row = SEGS + 1;
  for (let i = 0; i < N; i++) for (let s = 0; s < SEGS; s++) { const a = i * row + s, b = a + 1, c = a + row, d = c + 1; ind.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(ind);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(0.05, 0.032, 0.022), roughness: 1, metalness: 0, side: THREE.DoubleSide }));
  m.name = 'Underfill220';
  m.castShadow = false; m.receiveShadow = true;
  m.raycast = () => {};
  return m;
}
