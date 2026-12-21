import * as THREE from 'three';
import { BOAT248 } from './boat248.js';
import { RIVER254, heronSet254, heronArc254 } from './river254.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const fin = (v) => Number.isFinite(v);
function streakTex() {
  const W = 64, H = 32, data = new Uint8Array(W * H * 4);
  let sd = 254; const rn = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const rows = []; for (let j = 0; j < H; j++) rows.push([rn(), rn() * 6.28, 0.4 + rn() * 0.6]);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const r = rows[j], u = i / W;
    const v = 0.35 + 0.65 * Math.max(0, Math.sin(u * 6.2832 * (1 + Math.floor(r[0] * 3)) + r[1])) * r[2];
    const k = (j * W + i) * 4;
    data[k] = data[k + 1] = data[k + 2] = Math.round(clamp(v, 0, 1) * 255); data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
export function createCurl254(root) {
  const N = 10, wy = BOAT248.draft, zb = BOAT248.len / 2 - 0.08, L = 1.6;
  const pos = [], col = [], uv = [], idx = [];
  const hw = (z) => 0.36 * Math.sqrt(Math.max(0, 1 - (z / 1.86) * (z / 1.86)));
  for (const sg of [-1, 1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const u = i / N, z = zb - u * L, w = hw(z), h = 0.05 + 0.22 * Math.exp(-u * 2.4), fade = Math.pow(1 - u, 0.7) * sstep(0, 0.08, u + 0.02);
      pos.push(sg * (w + 0.015), wy - 0.03, z, sg * (w + 0.08 + 0.22 * u), wy + h, z - 0.04, sg * (w + 0.26 + 0.5 * u), wy + h * 0.3, z - 0.12);
      col.push(1, 1, 1, 0.95 * fade, 1, 1, 1, 0.9 * fade, 1, 1, 1, 0);
      uv.push(u * 2, 0, u * 2, 0.6, u * 2, 1);
    }
    for (let i = 0; i < N; i++) for (let r = 0; r < 2; r++) {
      const a = base + i * 3 + r, b = a + 1, c = a + 3, d = a + 4;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const tex = streakTex();
  const mat = new THREE.MeshLambertMaterial({ color: 0xeef1ec, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaMap: tex, emissive: new THREE.Color(0x1c1e1c), opacity: 0 });
  mat.name = 'River254 Curl';
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'River254 curl'; mesh.renderOrder = 3; mesh.castShadow = false; mesh.receiveShadow = false; mesh.visible = false;
  root.add(mesh);
  let k = 0;
  return {
    mesh,
    update(want, vw, dt) {
      if (!(dt > 0)) return;
      const w = fin(want) ? clamp(want, 0, 1) : 0;
      k += (w - k) * (1 - Math.exp(-(w > k ? 8 : 3) * dt));
      if (!fin(k)) k = 0;
      mat.opacity = k * RIVER254.curl.max;
      mesh.visible = k > 0.02;
      if (mesh.visible) { tex.offset.x -= clamp(fin(vw) ? vw : 0, 0, 5) * dt * 0.55; if (tex.offset.x < -100) tex.offset.x += 100; }
    },
    get k() { return k; },
  };
}
export function createFlight254({ birds, gFly, rook, scene, ground, water, sfx, at, log, burst }) {
  const H = RIVER254.heron, N = RIVER254.n;
  if (!gFly || !birds.length) return null;
  const rookXZ = rook.map((b) => [b[0], b[1]]);
  const v3 = new THREE.Vector3();
  for (const b of birds) {
    const f = gFly.scene.clone(true);
    f.name = 'River254 heron flying';
    f.rotation.order = 'YXZ';
    f.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });
    f.visible = false;
    scene.add(f);
    b.f = f; b.wl = f.getObjectByName('WingL'); b.wr = f.getObjectByName('WingR');
    const body = b.o.getObjectByName('Body');
    b.o.updateMatrixWorld(true);
    b.bodyY = body ? body.getWorldPosition(v3).y - b.o.position.y : 0.7;
    if (!fin(b.bodyY) || b.bodyY < 0.2 || b.bodyY > 1.5) b.bodyY = 0.7;
    b.mode = 'stand'; b.t = 0; b.dur = 1; b.p0 = [0, 0, 0]; b.p1 = [0, 0, 0, 0]; b.wing = 0; b.wt = 0;
  }
  const st = { set: 0, flying: 0, downT: 0, upT: 0 };
  const spotY = (x, z) => { const g = ground(x, z), w = water(x, z); return Math.max(g, w - 0.18); };
  function flush(hx, hz) {
    const k = heronSet254(hx, hz, st.set, rookXZ);
    if (k < 0) return false;
    const S = H.sets[k] || rook;
    st.set = k; st.flying = birds.length; st.upT = 0;
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i], s = S[i % S.length];
      b.p0[0] = b.o.position.x; b.p0[1] = b.o.position.y; b.p0[2] = b.o.position.z;
      b.p1[0] = s[0]; b.p1[2] = s[1]; b.p1[1] = spotY(s[0], s[1]);
      b.p1[3] = fin(s[2]) ? s[2] : Math.atan2(b.p1[0] - b.p0[0], b.p1[2] - b.p0[2]) + Math.PI * (0.6 + 0.2 * i);
      const d = Math.hypot(b.p1[0] - b.p0[0], b.p1[2] - b.p0[2]);
      b.dur = Math.max(2, d / H.speed); b.t = -i * H.stagger; b.mode = 'wait'; b.wt = i * 1.3;
    }
    N.flights++;
    if (sfx && sfx.critCroak219) at(birds[0].p0[0], birds[0].p0[2]).critCroak219(1);
    if (sfx && sfx.critFlush218) at(birds[0].p0[0], birds[0].p0[2]).critFlush218(0.6);
    if (log) log('river254 the herons put up: to ' + (k === 0 ? 'the rook' : 'set ' + k));
    return true;
  }
  function step(dt) {
    if (!st.flying) { st.downT += dt; return; }
    for (const b of birds) {
      if (b.mode === 'stand') continue;
      b.t += dt;
      if (b.t < 0) continue;
      if (b.mode === 'wait') {
        b.mode = 'fly'; b.o.visible = false; b.f.visible = true;
        if (burst && b.p0[1] < water(b.p0[0], b.p0[2]) + 0.05) burst(b.p0[0], water(b.p0[0], b.p0[2]) + 0.03, b.p0[2]);
      }
      const u = clamp(b.t / b.dur, 0, 1), uh = 0.6 * u + 0.4 * u * u * (3 - 2 * u);
      const x = b.p0[0] + (b.p1[0] - b.p0[0]) * uh, z = b.p0[2] + (b.p1[2] - b.p0[2]) * uh;
      const y = heronArc254(u, b.p0[1], b.p1[1], H.up);
      const yaw = Math.atan2(b.p1[0] - b.p0[0], b.p1[2] - b.p0[2]);
      b.wt += dt;
      const beat = u < 0.6 || u > 0.9;
      const target = beat ? Math.sin(b.wt * H.flap * (u > 0.9 ? 1.3 : 1)) * 0.85 : 0.12 + Math.sin(b.wt * 2.4) * 0.05;
      b.wing += (target - b.wing) * (beat ? 1 : 1 - Math.exp(-8 * dt));
      if (b.wl) b.wl.rotation.z = -b.wing;
      if (b.wr) b.wr.rotation.z = b.wing;
      const pitch = u < 0.25 ? -0.35 * (1 - u / 0.25) : u > 0.85 ? -0.25 * sstep(0.85, 1, u) : 0;
      if (fin(x + y + z + yaw + pitch)) { b.f.position.set(x, y + b.bodyY, z); b.f.rotation.set(pitch, yaw, 0); }
      if (u >= 1) {
        b.mode = 'stand'; b.f.visible = false; b.o.visible = true;
        b.o.position.set(b.p1[0], b.p1[1], b.p1[2]); b.o.rotation.y = b.p1[3];
        st.flying--; N.landed++;
        if (!st.flying) { st.downT = 0; if (log) log('river254 the herons down again'); }
      }
    }
  }
  function home() {
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i], r = rook[i % rook.length];
      b.mode = 'stand'; b.f.visible = false; b.o.visible = true;
      b.o.position.set(r[0], spotY(r[0], r[1]), r[1]); b.o.rotation.y = r[2];
    }
    st.set = 0; st.flying = 0; st.downT = 0;
  }
  function at0() { const b = birds[Math.floor(birds.length / 2)]; return b.mode === 'stand' ? b.o.position : b.f.position; }
  return { flush, step, home, at: at0, get set() { return st.set; }, get flying() { return st.flying; }, get downT() { return st.downT; }, birds };
}
export function dressBundle254(bundle, scene) {
  const B = RIVER254.bundle;
  bundle.traverse((m) => {
    if (!m.isMesh || !m.material) return;
    m.material = m.material.clone();
    if (m.material.color) m.material.color.setRGB(B.cloth[0] * 1.9, B.cloth[1] * 1.9, B.cloth[2] * 1.9);
    if ('roughness' in m.material) m.material.roughness = Math.max(0.85, m.material.roughness || 0);
  });
  bundle.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(bundle), sz = bx.getSize(new THREE.Vector3()), c = bx.getCenter(new THREE.Vector3());
  const inv = new THREE.Matrix4().copy(bundle.matrixWorld).invert();
  const geos = [];
  const rr = Math.max(0.04, Math.min(sz.x, sz.y, sz.z) * 0.5);
  const longAxis = sz.x >= sz.y && sz.x >= sz.z ? 'x' : sz.z >= sz.y ? 'z' : 'y', L = Math.max(sz.x, sz.y, sz.z);
  for (const t of [-0.22, 0.22]) {
    const g = new THREE.TorusGeometry(rr * 1.02, Math.max(0.006, rr * 0.09), 5, 18);
    if (longAxis === 'x') g.rotateY(Math.PI / 2); else if (longAxis === 'y') g.rotateX(Math.PI / 2);
    g.translate(c.x + (longAxis === 'x' ? t * L : 0), c.y + (longAxis === 'y' ? t * L : 0), c.z + (longAxis === 'z' ? t * L : 0));
    g.applyMatrix4(inv);
    geos.push(g);
  }
  let rope = null;
  if (geos.length) {
    const pos = [], nrm = [], idx = [];
    for (const g of geos) {
      const o = pos.length / 3, P = g.attributes.position, Nn = g.attributes.normal;
      for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nrm.push(Nn.getX(i), Nn.getY(i), Nn.getZ(i)); }
      const I = g.index; for (let i = 0; i < I.count; i++) idx.push(I.getX(i) + o);
      g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
    rope = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(B.rope[0], B.rope[1], B.rope[2]), roughness: 0.95, metalness: 0 }));
    rope.name = 'River254 bundle rope'; rope.castShadow = true;
    bundle.add(rope);
  }
  const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let sprite = null;
  if (cv) {
    cv.width = cv.height = 32;
    const x = cv.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.18, 'rgba(255,245,220,0.55)'); gr.addColorStop(1, 'rgba(255,240,210,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    x.fillStyle = 'rgba(255,250,240,0.8)'; x.fillRect(15, 2, 2, 28); x.fillRect(2, 15, 28, 2);
    const tex = new THREE.CanvasTexture(cv);
    sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
    sprite.name = 'River254 bundle glint'; sprite.visible = false; sprite.renderOrder = 4;
    sprite.position.set(c.x, bx.max.y + 0.04, c.z);
    sprite.scale.setScalar(B.size);
    scene.add(sprite);
  }
  let t = 0;
  return {
    rope, sprite,
    step(dt, dist, on) {
      if (!sprite) return;
      if (!on || !(dist < B.near) || !(dt > 0)) { sprite.visible = false; t = 0; return; }
      t += dt;
      const ph = (t % B.every) / B.every, k = ph < 0.18 ? Math.sin((ph / 0.18) * Math.PI) : 0;
      sprite.visible = k > 0.01;
      sprite.material.opacity = k * 0.9;
      sprite.scale.setScalar(B.size * (0.6 + 0.6 * k));
      if (ph < 0.18 && ph + dt / B.every >= 0.18) RIVER254.n.glints++;
    },
  };
}
