import * as THREE from 'three';
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function centreAt276(geo, y, band = 0.02) {
  const p = geo.attributes.position, c = new THREE.Vector3();
  let n = 0;
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - y) < band) { c.x += p.getX(i); c.z += p.getZ(i); n++; }
  if (n) { c.x /= n; c.z /= n; }
  c.y = y;
  return c;
}
export function makeHinge276(mesh, joints, blend, opts = null) {
  const g0 = mesh.geometry, P0 = g0.attributes.position, N0 = g0.attributes.normal, I0 = g0.index;
  if (!P0 || !N0 || !I0 || !joints.length) return null;
  const nJ = joints.length, nP = nJ + 1, V = P0.count;
  const arc = !!(opts && opts.arc);
  const ys = joints.map((j, k) => (opts && opts.splits && Number.isFinite(opts.splits[k]) ? opts.splits[k] : j.y));
  const bl = joints.map((j, k) => (opts && opts.blends && opts.blends[k] > 0 ? opts.blends[k] : blend));
  const pieceOf = (y) => { let k = 0; while (k < nJ && y < ys[k]) k++; return k; };
  const tris = Array.from({ length: nP }, () => []);
  const ia = I0.array;
  for (let t = 0; t < ia.length; t += 3) {
    const y = (P0.getY(ia[t]) + P0.getY(ia[t + 1]) + P0.getY(ia[t + 2])) / 3;
    tris[pieceOf(y)].push(ia[t], ia[t + 1], ia[t + 2]);
  }
  const thin = arc && opts.thin > 0 && nJ >= 2 ? opts.thin : 0;
  const thinW = (y) => (thin ? sstep(ys[0], ys[0] - bl[0] * 2, y) * sstep(ys[1] - bl[1], ys[1] + bl[1], y) : 0);
  const near = [];
  for (let i = 0; i < V; i++) { const y = P0.getY(i); if (thinW(y) > 0) { near.push(i); continue; } for (let j = 0; j < nJ; j++) if (Math.abs(y - ys[j]) < bl[j]) { near.push(i); break; } }
  const W = new Float32Array(near.length * nJ);
  near.forEach((v, k) => { const y = P0.getY(v); for (let j = 0; j < nJ; j++) W[k * nJ + j] = sstep(ys[j] + bl[j], ys[j] - bl[j], y); });
  const pieces = [];
  for (let k = 0; k < nP; k++) {
    const g = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g0.attributes)) g.setAttribute(name, a);
    const pa = new THREE.BufferAttribute(new Float32Array(P0.array), 3), na = new THREE.BufferAttribute(new Float32Array(N0.array), 3);
    pa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', pa); g.setAttribute('normal', na);
    g.setIndex(new THREE.BufferAttribute(new (ia.constructor)(tris[k]), 1));
    if (!g0.boundingSphere) g0.computeBoundingSphere();
    g.boundingSphere = g0.boundingSphere.clone(); g.boundingSphere.radius *= 1.6;
    if (!g0.boundingBox) g0.computeBoundingBox();
    g.boundingBox = g0.boundingBox.clone();
    g.name = (g0.name || mesh.name) + ' BOW276 ' + k;
    let m = mesh;
    if (k > 0) {
      m = new THREE.Mesh(g, mesh.material);
      m.name = mesh.name + 'Piece276_' + k;
      m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder;
      m.customDepthMaterial = mesh.customDepthMaterial; m.customDistanceMaterial = mesh.customDistanceMaterial;
      m.layers.mask = mesh.layers.mask; m.frustumCulled = mesh.frustumCulled;
      m.matrixAutoUpdate = false; m.visible = false; m.userData.piece276 = true;
      mesh.add(m);
    }
    pieces.push({ g, m, mat: new THREE.Matrix4(), inv: new THREE.Matrix4() });
  }
  const T = pieces.map((p) => p.mat), X = new THREE.Vector3(1, 0, 0);
  const tA = new THREE.Matrix4(), tB = new THREE.Matrix4(), tC = new THREE.Matrix4(), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n3 = new THREE.Matrix3();
  const angles = new Float32Array(nJ);
  let on = false;
  const H = {
    pieces, joints, on: () => on,
    set(...ang) {
      let any = false;
      for (let j = 0; j < nJ; j++) { angles[j] = Number.isFinite(ang[j]) ? ang[j] : 0; if (Math.abs(angles[j]) > 1e-4) any = true; }
      if (!any) { if (on) H.off(); return; }
      if (!on) { on = true; mesh.geometry = pieces[0].g; for (let k = 1; k < nP; k++) pieces[k].m.visible = true; }
      T[0].identity();
      for (let j = 0; j < nJ; j++) {
        const J = joints[j];
        tA.makeTranslation(J.x, J.y, J.z); tB.makeRotationAxis(X, angles[j]); tC.makeTranslation(-J.x, -J.y, -J.z);
        T[j + 1].copy(T[j]).multiply(tA).multiply(tB).multiply(tC);
      }
      for (let k = 0; k < nP; k++) { pieces[k].inv.copy(T[k]).invert(); if (k > 0) { pieces[k].m.matrix.copy(T[k]); pieces[k].m.matrixWorldNeedsUpdate = true; pieces[k].m.material = mesh.material; } }
      for (let q = 0; q < near.length; q++) {
        const i = near[q];
        v.fromBufferAttribute(P0, i);
        if (arc) {
          let py = v.y, pz = v.z, tot = 0;
          if (thin) {
            const tw = thinW(py);
            if (tw > 0) { const J0 = joints[0], J1 = joints[1], u = Math.min(1, Math.max(0, (py - J0.y) / ((J1.y - J0.y) || -1))), zc = J0.z + (J1.z - J0.z) * u; pz = zc + (pz - zc) * (1 - thin * tw * Math.min(1, Math.abs(angles[1]) / 1.5)); }
          }
          for (let j = nJ - 1; j >= 0; j--) {
            const w = W[q * nJ + j]; if (w <= 0) continue;
            const t = angles[j] * w, c = Math.cos(t), s = Math.sin(t), J = joints[j], ry = py - J.y, rz = pz - J.z;
            py = J.y + ry * c - rz * s; pz = J.z + ry * s + rz * c; tot += t;
          }
          a.set(v.x, py, pz);
          for (let k = 0; k < nP; k++) { b.copy(a).applyMatrix4(pieces[k].inv); pieces[k].g.attributes.position.setXYZ(i, b.x, b.y, b.z); }
          v.fromBufferAttribute(N0, i);
          const c = Math.cos(tot), s = Math.sin(tot);
          a.set(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
          for (let k = 0; k < nP; k++) { b.copy(a).applyMatrix3(n3.setFromMatrix4(pieces[k].inv)).normalize(); pieces[k].g.attributes.normal.setXYZ(i, b.x, b.y, b.z); }
          continue;
        }
        a.copy(v);
        for (let j = 0; j < nJ; j++) { const w = W[q * nJ + j]; if (w <= 0) break; b.copy(v).applyMatrix4(T[j + 1]); a.lerp(b, w); }
        for (let k = 0; k < nP; k++) { b.copy(a).applyMatrix4(pieces[k].inv); pieces[k].g.attributes.position.setXYZ(i, b.x, b.y, b.z); }
        v.fromBufferAttribute(N0, i);
        a.copy(v);
        for (let j = 0; j < nJ; j++) { const w = W[q * nJ + j]; if (w <= 0) break; b.copy(v).applyMatrix3(n3.setFromMatrix4(T[j + 1])); a.lerp(b, w); }
        a.normalize();
        for (let k = 0; k < nP; k++) { b.copy(a).applyMatrix3(n3.setFromMatrix4(pieces[k].inv)).normalize(); pieces[k].g.attributes.normal.setXYZ(i, b.x, b.y, b.z); }
      }
      for (const p of pieces) { p.g.attributes.position.needsUpdate = true; p.g.attributes.normal.needsUpdate = true; }
    },
    off() {
      if (!on) return;
      on = false; mesh.geometry = g0;
      for (let k = 1; k < nP; k++) pieces[k].m.visible = false;
    },
    carry(out, j = 0) { return out.applyMatrix4(T[Math.min(nJ, j + 1)]); },
    matrix: (k) => T[k],
    near: near.length,
  };
  return H;
}
export function turnX276(uy, uz, vy, vz) { return Math.atan2(uy * vz - uz * vy, uy * vy + uz * vz); }
