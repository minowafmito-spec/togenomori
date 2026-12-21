import * as THREE from 'three';
import { LIFE } from './beast.js';
import { LAYOUT, heightAt } from './world.js';
const pathX = (z) => Math.sin(z * 0.08) * 3;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function blob(g, x, y, r, rgb, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function rootTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S * 2;
  const g = c.getContext('2d'), rn = rng(71);
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * S, oy = Math.floor(cell / 2) * S, cx = ox + S / 2, cy = oy + S / 2;
    g.save(); g.beginPath(); g.rect(ox, oy, S, S); g.clip();
    const at = (d) => { const a = rn() * 6.283; return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85]; };
    for (let i = 0; i < 26; i++) { const [x, y] = at(rn() * 58); blob(g, x, y, 24 + rn() * 26, '44,31,20', 0.5 + rn() * 0.3); }
    for (let i = 0; i < 110; i++) {
      const [x, y] = at(Math.sqrt(rn()) * 84), lt = rn() < 0.42;
      blob(g, x, y, 3 + rn() * 9, lt ? '102,80,56' : '22,15,10', lt ? 0.5 + rn() * 0.2 : 0.6 + rn() * 0.25);
    }
    for (let i = 0; i < 12; i++) { const [x, y] = at(rn() * 70); blob(g, x, y, 1.5 + rn() * 2.5, '126,120,108', 0.85); }
    g.lineCap = 'round';
    for (let i = 0; i < 44; i++) {
      const [x, y] = at(50 + rn() * 50), a = rn() * 6.283, L = 5 + rn() * 12;
      g.strokeStyle = rn() < 0.5 ? `rgba(150,128,92,${0.55 + rn() * 0.3})` : `rgba(82,96,44,${0.6 + rn() * 0.3})`;
      g.lineWidth = 0.7 + rn() * 1.3;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a + 0.6) * L * 0.6, y + Math.sin(a + 0.6) * L * 0.6, x + Math.cos(a) * L, y + Math.sin(a) * L);
      g.stroke();
    }
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function smearTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S * 2;
  const g = c.getContext('2d'), rn = rng(133);
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * S, oy = Math.floor(cell / 2) * S, cx = ox + S / 2;
    g.save(); g.beginPath(); g.rect(ox, oy, S, S); g.clip();
    const top = oy + 40 + rn() * 30, bot = oy + 200;
    for (let i = 0; i < 40; i++) {
      const y = top + rn() * (bot - top), k = (y - top) / (bot - top);
      blob(g, cx + Math.sin(y * 0.05 + cell) * 8 + (rn() - 0.5) * 14 * k, y, (8 + rn() * 14) * (0.35 + 0.65 * k), '36,26,16', 0.35 + 0.4 * k);
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) blob(g, cx + s * (16 + rn() * 4), bot - 18 + i * 6 + rn() * 4, 11 + rn() * 4, '20,14,9', 0.75);
    }
    for (let i = 0; i < 8; i++) blob(g, cx + (rn() - 0.5) * 50, bot + 22 + rn() * 8, 6 + rn() * 6, '82,64,44', 0.4);
    for (let i = 0; i < 10; i++) blob(g, cx + (rn() - 0.5) * 120, top + rn() * (bot - top + 30), 2 + rn() * 4, '30,21,13', 0.6);
    g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function decalGeometry(items, segs) {
  const n = segs + 1, pos = [], uv = [], col = [], idx = [];
  for (const it of items) {
    const base = pos.length / 3;
    const fx = Math.sin(it.yaw), fz = Math.cos(it.yaw), rx = Math.cos(it.yaw), rz = -Math.sin(it.yaw);
    const u0 = (it.cell % 2) * 0.5, v0 = (1 - Math.floor(it.cell / 2)) * 0.5;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = i / segs - 0.5, b = j / segs - 0.5;
      const x = it.x + rx * a * it.w + fx * b * it.l, z = it.z + rz * a * it.w + fz * b * it.l;
      pos.push(x, heightAt(x, z) + it.lift, z);
      uv.push(u0 + (a + 0.5) * 0.5, v0 + (b + 0.5) * 0.5);
      col.push(1, 1, 1, it.alpha);
    }
    for (let j = 0; j < segs; j++) for (let i = 0; i < segs; i++) {
      const p = base + j * n + i;
      idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function decalMaterial(map, roughness) {
  return new THREE.MeshStandardMaterial({ map, roughness, metalness: 0, transparent: true, depthWrite: false, vertexColors: true,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
export function buildTrailSigns(scene) {
  const G = LIFE.signs, rn = rng(907), group = new THREE.Group();
  group.name = 'BoarSigns';
  const patches = G.root.map(([z, side, off, size], i) => ({
    x: pathX(z) + side * off, z, yaw: rn() * 6.283, w: size * (0.9 + rn() * 0.3), l: size * (0.85 + rn() * 0.45),
    cell: i % 4, alpha: 1, lift: 0.035,
  }));
  const rootMesh = new THREE.Mesh(decalGeometry(patches, 8), decalMaterial(rootTexture(), 0.95));
  rootMesh.receiveShadow = true; rootMesh.name = 'RootedEarth';
  group.add(rootMesh);
  const M = G.smear, smears = [];
  const mouthZ = LAYOUT.clearing.z - 4;
  let foot = 1;
  for (let z = M.from; z < mouthZ; z += M.step * (0.8 + rn() * 0.4)) {
    foot = -foot;
    const yaw = Math.atan2(0.24 * Math.cos(0.08 * z), 1) + (rn() - 0.5) * 0.5;
    smears.push({ x: pathX(z) + foot * M.wob * (0.5 + rn() * 0.5), z, yaw });
  }
  const W = LIFE.wallowAt, sx = pathX(mouthZ), sz = mouthZ, dx = W[0] - sx, dz = W[1] - sz, D = Math.hypot(dx, dz);
  for (let d = M.toWallow; d < D - M.stopR; d += M.toWallow * (0.8 + rn() * 0.4)) {
    foot = -foot;
    const ux = dx / D, uz = dz / D;
    smears.push({ x: sx + ux * d - uz * foot * M.wob * 0.6, z: sz + uz * d + ux * foot * M.wob * 0.6, yaw: Math.atan2(ux, uz) + (rn() - 0.5) * 0.5 });
  }
  const items = smears.map((s, i) => {
    const k = smears.length > 1 ? i / (smears.length - 1) : 1;
    const sc = 0.7 + 0.3 * k;
    return { ...s, w: (M.w[0] + rn() * (M.w[1] - M.w[0])) * sc, l: (M.len[0] + rn() * (M.len[1] - M.len[0])) * sc,
      cell: Math.floor(rn() * 4), alpha: G.fadeFrom + (1 - G.fadeFrom) * k, lift: 0.03 };
  });
  const smearMesh = new THREE.Mesh(decalGeometry(items, 3), decalMaterial(smearTexture(), 0.42));
  smearMesh.receiveShadow = true; smearMesh.name = 'MudSmears';
  group.add(smearMesh);
  const N = patches.length * G.clods;
  const clods = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }), N);
  clods.name = 'RootedClods'; clods.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
  let k = 0;
  for (const pt of patches) for (let i = 0; i < G.clods; i++, k++) {
    const a = rn() * 6.283, r = Math.sqrt(rn()) * 0.5 * Math.min(pt.w, pt.l);
    const x = pt.x + Math.cos(a) * r, z = pt.z + Math.sin(a) * r, sod = rn() < 0.25;
    const sz0 = sod ? 0.06 + rn() * 0.05 : 0.022 + rn() * 0.04;
    s.set(sz0 * (1 + rn() * 0.5), sz0 * (sod ? 0.4 : 0.6), sz0 * (1 + rn() * 0.3));
    p.set(x, heightAt(x, z) + s.y * 0.35, z);
    q.setFromEuler(e.set((rn() - 0.5) * 0.6, rn() * 6.283, (rn() - 0.5) * 0.6));
    clods.setMatrixAt(k, m.compose(p, q, s));
    col.setHex(sod ? (rn() < 0.5 ? 0x46502a : 0x3b3a22) : rn() < 0.35 ? 0x5a4632 : 0x2e2117);
    clods.setColorAt(k, col);
  }
  clods.instanceMatrix.needsUpdate = true;
  if (clods.instanceColor) clods.instanceColor.needsUpdate = true;
  group.add(clods);
  scene.add(group);
  console.info('[signs] rooted patches', patches.length, 'mud smears', items.length, 'clods', N);
  return group;
}
