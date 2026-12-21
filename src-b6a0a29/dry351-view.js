import * as THREE from 'three';
import { DRY351, heap351 } from './dry351.js';
import { rnd } from './outer297-hash.js';
import { SUN357_GL } from './sun357.js';
export function lite351(g, cells) {
  const P = g.attributes.position, I = g.index, n = P.count; g.computeBoundingBox();
  const b = g.boundingBox, w = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], k = 1 / Math.max(w[0], w[2]), id = new Int32Array(n), at = new Map(), sum = [];
  for (let i = 0; i < n; i++) {
    const v = [P.getX(i) - b.min.x, P.getY(i) - b.min.y, P.getZ(i) - b.min.z], c = v.map((q, a) => Math.min(cells[a] - 1, Math.floor(q / w[a] * cells[a]))), key = c[0] + cells[0] * (c[1] + cells[1] * c[2]);
    if (!at.has(key)) { at.set(key, sum.length / 4); sum.push(0, 0, 0, 0); }
    const o = id[i] = at.get(key); for (let a = 0; a < 3; a++) sum[o * 4 + a] += v[a]; sum[o * 4 + 3]++;
  }
  const pos = new Float32Array(sum.length / 4 * 3), idx = [], seen = new Set();
  for (let o = 0; o < sum.length / 4; o++) { const q = sum[o * 4 + 3]; pos[o * 3] = (sum[o * 4] / q - w[0] / 2) * k; pos[o * 3 + 1] = sum[o * 4 + 1] / q * k; pos[o * 3 + 2] = (sum[o * 4 + 2] / q - w[2] / 2) * k; }
  const T = (I ? I.count : n) / 3, v = (t) => id[I ? I.getX(t) : t], mid = w[1] * k * 0.5, a0 = (t) => v(t * 3); let i0 = 0;
  for (let t = 0; t < T; t++) {
    const a = v(t * 3), c = v(t * 3 + 1), d = v(t * 3 + 2); if (a === c || c === d || a === d) continue;
    const s = [a, c, d].sort((p, q) => p - q).join(','); if (seen.has(s)) continue;
    seen.add(s);
    const p = (i, a) => pos[i * 3 + a] - (a === 1 ? mid : 0), u = [0, 1, 2].map((a) => p(c, a) - p(i0 = a0(t), a)), e = [0, 1, 2].map((a) => p(d, a) - p(i0, a));
    const nx = u[1] * e[2] - u[2] * e[1], ny = u[2] * e[0] - u[0] * e[2], nz = u[0] * e[1] - u[1] * e[0], out = nx * (p(a, 0) + p(c, 0) + p(d, 0)) + ny * (p(a, 1) + p(c, 1) + p(d, 1)) + nz * (p(a, 2) + p(c, 2) + p(d, 2));
    if (out < 0) idx.push(a, d, c); else idx.push(a, c, d);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals();
  return o;
}
function material(U) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0 }); m.name = 'Stones351';
  const R = DRY351.stone.r;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uG351 = U.uG351; sh.uniforms.uMG351 = U.uMG351;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW5; varying vec3 vN5; varying vec2 vH5;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vec3 i5 = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz; float s5 = length(instanceMatrix[0].xyz), r5 = min(${R.toFixed(1)}, 8.0 + 75.0 * s5);
  vH5 = vec2(transformed.y, s5);
  transformed *= 1.0 - smoothstep(r5 - 3.5, r5, distance(i5, cameraPosition));`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n  vW5 = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vN5 = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uG351; uniform vec3 uMG351; varying vec3 vW5; varying vec3 vN5; varying vec2 vH5;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    // (the worn slab's photo from three sides, finer on a smaller stone; dark where it meets the ground)
    vec3 w5 = abs(normalize(vN5)); w5 *= w5; w5 *= w5; w5 /= w5.x + w5.y + w5.z; float q5 = 0.9 + 0.12 / max(0.05, vH5.y);
    vec3 a5 = (texture2D(uG351, vW5.zy * q5).rgb * w5.x + texture2D(uG351, vW5.xz * q5 + 0.3).rgb * w5.y + texture2D(uG351, vW5.xy * q5 + 0.6).rgb * w5.z) / uMG351;
    float l5 = dot(a5, vec3(0.2126, 0.7152, 0.0722));
    diffuseColor.rgb *= mix(vec3(l5), a5, 0.35) * mix(0.42, 1.0, smoothstep(${DRY351.stone.sink.toFixed(2)} * 0.7, 0.62, vH5.x + 0.12));
  }`)
      .replace('#include <aomap_fragment>', SUN357_GL + 'reflectedLight.indirectDiffuse *= 1.0 + 4.2 * sun357 * (1.0 - smoothstep(0.35, 0.9, normalize(vN5).y));\n#include <aomap_fragment>');
  };
  m.customProgramCacheKey = () => 'stones351-4';
  return m;
}
export function stones351({ group, src, U, place, heightAt, low, live = null }) {
  const T = DRY351.stone, geos = [[6, 4, 6], [4, 3, 4]].map((c) => src.map((g) => lite351(g, c))), K = src.length, mat = material(U);
  if (!K) return null;
  const meshes = geos.map((l, lv) => l.map((g, i) => {
    const cap = Math.ceil(T.cap[lv] * (low ? 0.5 : 1) / K), m = new THREE.InstancedMesh(g, mat, cap);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = !low && lv === 0; m.name = 'dry351-stone' + lv + i; m.userData.cap5 = cap;
    group.add(m); return m;
  }));
  const C = T.cell, cells = new Map(), key = (i, j) => (i + 4096) * 8192 + j + 4096, out = new Float32Array(9), stat = { cells: 0, stones: 0, lists: 0, worst: 0, tris: meshes.map((l) => l.map((m) => m.geometry.index.count / 3)) };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), t4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), nv = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  function make(i, j) {
    const L = src.map(() => ({ M: [], C: [], n: 0 })), n = Math.round(T.per * C * C * (low ? 0.6 : 1));
    for (let k = 0; k < n; k++) {
      const r = (s) => rnd(351, s, i * 64 + k, j), x = (i + r(1)) * C, z = (j + r(2)) * C;
      place(x, z, out); if (!(r(3) < out[0] * heap351(x, z))) continue;
      const a = r(4), sz = out[1] + (out[2] - out[1]) * a * a * a, y = heightAt(x, z); if (!Number.isFinite(y)) continue;
      const o = L[Math.floor(r(5) * K) % K], flat = 0.62 + 0.5 * r(6);
      t4.setFromUnitVectors(up, nv.set(out[7], Math.sqrt(Math.max(0.01, 1 - out[7] * out[7] - out[8] * out[8])), out[8]));
      q4.setFromEuler(e4.set((r(7) - 0.5) * 0.7, r(8) * 6.283, (r(9) - 0.5) * 0.7, 'YXZ')).premultiply(t4);
      m4.compose(p4.set(x, y - sz * flat * T.sink * 0.5, z), q4, s4.set(sz, sz * flat, sz * (0.75 + 0.45 * r(10))));
      for (let q = 0; q < 16; q++) o.M.push(m4.elements[q]);
      const v = 0.72 + 0.6 * r(11), w = 0.94 + 0.12 * r(12); o.C.push(out[4] * v * w, out[5] * v, out[6] * v / w); o.n++;
    }
    return { L: L.map((o) => ({ M: new Float32Array(o.M), C: new Float32Array(o.C), n: o.n })), n: L.reduce((a, o) => a + o.n, 0), x: (i + 0.5) * C, z: (j + 0.5) * C };
  }
  let lx = 1e9, lz = 1e9, ly = 9, todo = false;
  function list(fx, fz, dx, dz) {
    const n = meshes.map((l) => l.map(() => 0)), I = Math.floor(fx / C), J = Math.floor(fz / C), N = Math.ceil(T.r / C), t0 = performance.now(), ch = Math.cos(T.half); todo = false;
    for (let ring = 0; ring <= N; ring++) for (let j = -ring; j <= ring; j++) for (let i = -ring; i <= ring; i++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
      const cx = (I + i + 0.5) * C - fx, cz = (J + j + 0.5) * C - fz, d = Math.hypot(cx, cz); if (d > T.r + C * 0.7) continue;
      const k = key(I + i, J + j); let c = cells.get(k);
      if (!c) { if (performance.now() - t0 > T.ms) { todo = true; continue; } c = make(I + i, J + j); cells.set(k, c); }
      if (!c.n || (d > 9 && cx * dx + cz * dz < d * ch - 4)) continue;
      const lv = d < T.near ? 0 : 1;
      for (let q = 0; q < K; q++) { const s = c.L[q], mesh = meshes[lv][q], m = Math.min(s.n, mesh.userData.cap5 - n[lv][q]); if (m <= 0) continue; mesh.instanceMatrix.array.set(m === s.n ? s.M : s.M.subarray(0, m * 16), n[lv][q] * 16); mesh.instanceColor.array.set(m === s.n ? s.C : s.C.subarray(0, m * 3), n[lv][q] * 3); n[lv][q] += m; }
    }
    stat.stones = 0;
    meshes.forEach((l, lv) => l.forEach((mesh, q) => { mesh.count = n[lv][q]; mesh.visible = mesh.count > 0; stat.stones += mesh.count; for (const a of [mesh.instanceMatrix, mesh.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, mesh.count * a.itemSize); a.needsUpdate = true; } }));
    if (cells.size > 900) for (const [k, c] of cells) if (Math.hypot(c.x - fx, c.z - fz) > T.r * 2.5) cells.delete(k);
    stat.cells = cells.size; stat.lists++; const ms = performance.now() - t0; if (ms > stat.worst) stat.worst = ms;
  }
  const dir = new THREE.Vector3(), all = meshes.flat();
  function frame(camera) {
    if (!camera) return; const { x, y, z } = camera.position;
    if (live && !live(x, z, y)) { if (lx < 1e8) { for (const m of all) m.visible = false; lx = 1e9; } return; }
    camera.getWorldDirection(dir); const yaw = Math.atan2(dir.x, dir.z), l = Math.hypot(dir.x, dir.z) || 1; let dy = Math.abs(yaw - ly); if (dy > Math.PI) dy = 2 * Math.PI - dy;
    if (!todo && Math.hypot(x - lx, z - lz) < T.moved && dy < T.yaw) return;
    lx = x; lz = z; ly = yaw; list(x, z, dir.x / l, dir.z / l);
  }
  return { frame, stat, meshes: all, clear: () => { cells.clear(); lx = 1e9; } };
}
