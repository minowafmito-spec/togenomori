import * as THREE from 'three';
import { BOAT249 } from './boat248.js';
import { LAKE218 } from './free218.js';
const fin = (v) => Number.isFinite(v);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const KEEP = /tree|trunk|pine|birch|oak|beech|cedar|canopy|crown|rock|stone|boulder|log|snag|stump|ancient|boat|lake218|ground/i;
function spurD249(x, z, out = null) {
  const p = LAKE218.spur && LAKE218.spur.pts;
  let best = Infinity;
  if (!p) return best;
  for (let i = 0; i + 1 < p.length; i++) {
    const ax = p[i][0], az = p[i][1], bx = p[i + 1][0] - ax, bz = p[i + 1][1] - az;
    const t = clamp(((x - ax) * bx + (z - az) * bz) / Math.max(bx * bx + bz * bz, 1e-6), 0, 1);
    const dd = Math.hypot(x - ax - bx * t, z - az - bz * t);
    if (dd < best) { best = dd; if (out) { out.x = ax + bx * t; out.z = az + bz * t; } }
  }
  return best;
}
export function createBeach249({ scene, colliders, home, rack, low, ground, free, dress, log, pathD = null }) {
  const C9 = BOAT249, Bc = C9.beach, spurD = pathD || spurD249;
  const out = { cleared: {}, objects: [], hidden: [], rack: null, drag: false };
  if (!home || !fin(home.x + home.z + home.yaw)) return { read: () => out };
  const fx = Math.sin(home.yaw), fz = Math.cos(home.yaw);
  const px = home.x - fx * 1.2, pz = home.z - fz * 1.2;
  let rk = null;
  const sx0 = home.x - fx * C9.ends, sz0 = home.z - fz * C9.ends, near = { x: sx0, z: sz0 };
  if (rack) {
    const dS0 = spurD(sx0, sz0, near);
    if (dS0 > 0.3 && dS0 < 8) {
      const nx = (near.x - sx0) / dS0, nz = (near.z - sz0) / dS0;
      for (const back of [Bc.rack[0], Bc.rack[0] + 0.5, Bc.rack[0] - 0.4]) {
        const x = sx0 - fx * back - nx * Bc.rack[1], z = sz0 - fz * back - nz * Bc.rack[1];
        if (rk || !free(x + nx * 1.05, z + nz * 1.05) || !free(x - nx * 1.05, z - nz * 1.05) || spurD(x + nx * 1.42, z + nz * 1.42) < 1.3) continue;
        rk = { x, z, ax: nx, az: nz };
      }
    }
    let best = -Infinity;
    if (!rk) for (const side of [1, -1]) for (const back of [3.3, 4.1, 2.5]) {
      const x = home.x - fx * back + fz * 2.5 * side, z = home.z - fz * back - fx * 2.5 * side;
      const dS = spurD(x, z);
      if (!free(x, z) || !free(x + fx, z + fz) || !free(x - fx, z - fz) || dS < 1.6) continue;
      const score = -Math.abs(dS - 3) - Math.abs(back - 3.3);
      if (score > best) { best = score; rk = { x, z, ax: fx, az: fz }; }
    }
  }
  const inPatch = (x, z) => Math.hypot(x - px, z - pz) < Bc.clear || (rk && Math.hypot(x - rk.x, z - rk.z) < Bc.rackClear);
  const m4 = new THREE.Matrix4(), zm = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const o of scene.children) {
    if (o.isInstancedMesh && o.instanceMatrix.usage !== THREE.DynamicDrawUsage && !KEEP.test(o.name || '')) {
      let hit = 0;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m4);
        const e = m4.elements;
        if (e[0] === 0 && e[5] === 0) continue;
        if (inPatch(e[12], e[14])) { o.setMatrixAt(i, zm); hit++; }
      }
      if (hit) { o.instanceMatrix.needsUpdate = true; out.cleared[o.name || 'instanced'] = (out.cleared[o.name || 'instanced'] || 0) + hit; C9.n.cleared += hit; }
    } else if ((o.isMesh || o.isLOD || o.isGroup) && !o.isInstancedMesh && inPatch(o.position.x, o.position.z) && (o.position.x !== 0 || o.position.z !== 0)) {
      let nm = o.name || '';
      if (!nm) o.traverse((m) => { if (!nm && m.name) nm = m.name; });
      if (/^(Sapling|Bush|Fern|Shrub)/.test(nm) && o.visible) {
        o.visible = false; out.hidden.push(nm + '@' + o.position.x.toFixed(1) + ',' + o.position.z.toFixed(1));
        for (let i = colliders.length - 1; i >= 0; i--) { const c = colliders[i]; if (!c.keep218 && !c.line && c.r < 0.5 && Math.hypot(c.x - o.position.x, c.z - o.position.z) < 0.3) colliders.splice(i, 1); }
      } else if (out.objects.length < 24) out.objects.push((nm || o.type) + '@' + o.position.x.toFixed(1) + ',' + o.position.z.toFixed(1));
    }
  }
  {
    const N = 8, L = Bc.drag, w = 0.3, pos = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [];
    const sx = home.x - fx * (C9.ends - 0.5), sz = home.z - fz * (C9.ends - 0.5);
    for (let i = 0; i <= N; i++) {
      const t = i / N, wob = Math.sin(t * 5.1) * 0.05, cx = sx - fx * L * t + fz * wob, cz = sz - fz * L * t - fx * wob;
      for (let s = 0; s < 2; s++) {
        const k = (i * 2 + s) * 3, sg = s ? 1 : -1, x = cx + fz * w * sg, z = cz - fx * w * sg, y = ground(x, z);
        pos[k] = x; pos[k + 1] = (fin(y) ? y : 0) + 0.025; pos[k + 2] = z;
        uv[(i * 2 + s) * 2] = s; uv[(i * 2 + s) * 2 + 1] = t;
      }
      if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 64;
    const c = cv.getContext('2d'), im = c.createImageData(32, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) {
      const u = (x + 0.5) / 32 * 2 - 1, v = (y + 0.5) / 64;
      const groove = Math.exp(-u * u / 0.12), ridge = Math.exp(-Math.pow(Math.abs(u) - 0.62, 2) / 0.02);
      const fade = Math.min(1, v / 0.08) * Math.pow(1 - v, 0.8) * (0.85 + 0.15 * Math.sin(v * 37 + u * 3));
      const a = clamp((groove * 0.62 + ridge * 0.16) * fade, 0, 1), k = (y * 32 + x) * 4;
      im.data[k] = 20; im.data[k + 1] = 15; im.data[k + 2] = 9; im.data[k + 3] = Math.round(a * 255);
    }
    c.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    mat.name = 'Boat249 Drag';
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = 'Boat249 drag'; mesh.renderOrder = -0.5; mesh.castShadow = false; mesh.receiveShadow = false;
    mesh.userData.keep218 = true;
    scene.add(mesh);
    out.drag = true;
  }
  if (rack && rk) {
    const grp = new THREE.Group();
    grp.name = 'Boat249 rack';
    grp.add(rack.scene);
    dress(rack.scene, 'Boat249 Rack', low, 512);
    const y = Math.min(ground(rk.x, rk.z), ground(rk.x + rk.ax * 1.1, rk.z + rk.az * 1.1), ground(rk.x - rk.ax * 1.1, rk.z - rk.az * 1.1));
    grp.position.set(rk.x, (fin(y) ? y : 0) - 0.03, rk.z);
    grp.rotation.y = Math.atan2(-rk.az, rk.ax);
    grp.userData.keep218 = true;
    scene.add(grp);
    for (const s of [-1.05, 1.05]) colliders.push({ x: rk.x + rk.ax * s, z: rk.z + rk.az * s, r: 0.42, top: grp.position.y + 1.9, boat249: 'rack' });
    out.rack = { x: +rk.x.toFixed(2), z: +rk.z.toFixed(2), spur: +spurD(rk.x, rk.z).toFixed(1) };
  }
  if (log) log('boat249 beach: cleared ' + C9.n.cleared + ' tufts' + (out.rack ? ', rack at ' + out.rack.x + ', ' + out.rack.z : ', no rack'));
  return { read: () => out };
}
export function createStow249({ hunter, root, floorY, seatZ }) {
  const C9 = BOAT249, St = C9.stow;
  const S = { on: false, dir: 0, k: 1, p0: new THREE.Vector3(), q0: new THREE.Quaternion(), p1: new THREE.Vector3(), q1: new THREE.Quaternion(),
    s0: new THREE.Vector3(1, 1, 1), sA: new THREE.Vector3(1, 1, 1), sB: new THREE.Vector3(1, 1, 1), jump: 0, len: 0 };
  const box = new THREE.Box3(), bb = new THREE.Box3(), inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), basis = new THREE.Matrix4();
  const E = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], cen = new THREE.Vector3(), size = new THREE.Vector3(), w0 = new THREE.Vector3(), w1 = new THREE.Vector3(), wc = new THREE.Vector3();
  const HAND_P = new THREE.Vector3(0, -0.06, 0.01), HAND_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  function target(sk) {
    sk.updateWorldMatrix(true, true);
    inv.copy(sk.matrixWorld).invert();
    box.makeEmpty();
    sk.traverse((m) => {
      if (!m.isMesh || !m.geometry) return;
      for (let o = m; o && o !== sk; o = o.parent) if (!o.visible) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      bb.copy(m.geometry.boundingBox).applyMatrix4(rel.multiplyMatrices(inv, m.matrixWorld));
      box.union(bb);
    });
    if (box.isEmpty()) { box.min.set(-0.05, 0, -0.05); box.max.set(0.05, 1, 0.05); }
    box.getCenter(cen); box.getSize(size);
    const s = [size.x, size.y, size.z], a = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2;
    let c = (a + 1) % 3, b = (a + 2) % 3;
    if (s[b] < s[c]) { const t = b; b = c; c = t; }
    E[a].set(0, 0, cen.getComponent(a) >= 0 ? 1 : -1);
    E[c].set(0, 1, 0);
    E[b].crossVectors(E[(b + 1) % 3], E[(b + 2) % 3]);
    basis.makeBasis(E[0], E[1], E[2]);
    S.q1.setFromRotationMatrix(basis);
    const k = sk.scale.x;
    S.len = s[a] * k;
    wc.copy(cen).multiplyScalar(k).applyQuaternion(S.q1);
    S.p1.set(0, floorY + St.y + s[c] * k * 0.5, seatZ + 0.15 + St.z + S.len * 0.5).sub(wc);
  }
  function update(want, dt) {
    const sk = hunter && hunter.socket, hand = hunter && hunter.p && hunter.p.HandR;
    if (!sk || !hand) return;
    const d = fin(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    if (want && S.dir !== 1) {
      if (!S.on) S.s0.copy(sk.scale);
      hunter.stow249 = true;
      if (hunter.onBack239 && hunter.back239) hunter.back239(false);
      sk.getWorldPosition(w0);
      root.attach(sk);
      target(sk);
      S.p0.copy(sk.position); S.q0.copy(sk.quaternion); S.sA.copy(sk.scale); S.sB.copy(sk.scale);
      S.on = true; S.dir = 1; S.k = 0; C9.n.stows++;
      sk.getWorldPosition(w1); S.jump = Math.max(S.jump, w0.distanceTo(w1));
    } else if (!want && S.dir === 1) {
      sk.getWorldPosition(w0);
      hand.attach(sk);
      S.p0.copy(sk.position); S.q0.copy(sk.quaternion); S.sA.copy(sk.scale); S.sB.copy(S.s0);
      S.p1.copy(HAND_P); S.q1.copy(HAND_Q);
      S.dir = -1; S.k = 0; C9.n.unstows++;
      sk.getWorldPosition(w1); S.jump = Math.max(S.jump, w0.distanceTo(w1));
    }
    if (!S.on) return;
    if (sk.parent !== (S.dir === 1 ? root : hand)) { S.on = false; S.dir = 0; hunter.stow249 = false; return; }
    if (S.k < 1) {
      S.k = Math.min(1, S.k + d / St.t);
      const e = S.k * S.k * (3 - 2 * S.k);
      sk.position.lerpVectors(S.p0, S.p1, e);
      sk.quaternion.slerpQuaternions(S.q0, S.q1, e);
      sk.scale.lerpVectors(S.sA, S.sB, e);
      if (!fin(sk.position.x + sk.position.y + sk.position.z + sk.quaternion.w)) { sk.position.copy(S.p1); sk.quaternion.copy(S.q1); S.k = 1; }
    }
    if (S.dir === -1 && S.k >= 1) {
      sk.position.copy(HAND_P); sk.rotation.set(Math.PI / 2, 0, 0); sk.scale.copy(S.s0);
      S.on = false; S.dir = 0; hunter.stow249 = false;
    }
  }
  return {
    update,
    read: () => ({ on: S.on, dir: S.dir, k: +S.k.toFixed(2), len: +S.len.toFixed(2), jump: +S.jump.toFixed(3), inHull: !!(hunter && hunter.socket && hunter.socket.parent === root) }),
  };
}
