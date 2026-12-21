import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { TRAP265 } from './trap265-data.js';
export async function loadTrap265() {
  if (!TRAP265.on) return null;
  try {
    const g = await new GLTFLoader().loadAsync('assets/models/' + TRAP265.file + '.glb');
    const out = {};
    for (const n of ['Hide265', 'Snare265', 'Bait265']) {
      const o = g.scene.getObjectByName(n);
      if (!o) continue;
      o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      out[n] = o;
    }
    return out;
  } catch (e) { console.warn('[trap265] ' + TRAP265.file + '.glb not loaded: ' + (e && e.message)); return null; }
}
function rnd(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function normals(hc, k) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const nc = canvas(w, h), g = nc.getContext('2d'), out = g.createImageData(w, h), d = out.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * k, dy = (H(x, y + 1) - H(x, y - 1)) * k;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return nc;
}
const tex = (c, color) => { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; };
function blob(g, cx, cy, rx, ry, R, style, wob = 0.18, n = 28) {
  g.fillStyle = style; g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + (R() - 0.5) * wob * 2;
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath(); g.fill();
}
function leaves(g, R, n, w, h, colors) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, a = R() * Math.PI, s = 7 + R() * 9;
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = colors[Math.floor(R() * colors.length)];
    g.beginPath(); g.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke();
    g.restore();
  }
}
export function printPatch265(fresh) {
  const W = 256, H = 640, R = rnd(fresh ? 9137 : 4021);
  const c = canvas(W, H), g = c.getContext('2d'), hc = canvas(W, H), hg = hc.getContext('2d');
  g.clearRect(0, 0, W, H);
  hg.fillStyle = 'rgb(128,128,128)'; hg.fillRect(0, 0, W, H);
  g.filter = 'blur(10px)';
  blob(g, W / 2, H / 2, W * 0.4, H * 0.44, R, fresh ? 'rgba(52,36,24,0.95)' : 'rgba(132,112,86,0.9)', 0.16);
  g.filter = 'none';
  for (let i = 0; i < 2600; i++) {
    const x = R() * W, y = R() * H, v = R();
    g.fillStyle = fresh ? `rgba(${20 + v * 50},${14 + v * 36},${10 + v * 24},0.35)` : `rgba(${150 + v * 50},${130 + v * 40},${100 + v * 30},0.28)`;
    g.globalCompositeOperation = 'source-atop'; g.fillRect(x, y, 2, 2);
    hg.fillStyle = `rgba(${100 + v * 60},0,0,0.25)`; hg.fillRect(x, y, 2, 2);
  }
  g.globalCompositeOperation = 'source-over';
  const n = 9, step = H * 0.86 / n;
  for (let i = 0; i < n; i++) {
    const cx = W / 2 + (i & 1 ? 1 : -1) * W * 0.11 + (R() - 0.5) * 6, cy = H * 0.07 + step * (i + 0.5);
    const rot = (R() - 0.5) * 0.25 + (i & 1 ? 0.08 : -0.08), s = 1 + (R() - 0.5) * 0.12;
    for (const hgo of [false, true]) {
      const q = hgo ? hg : g;
      q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(s, s);
      if (!fresh) q.filter = 'blur(3px)';
      q.fillStyle = hgo ? (fresh ? 'rgb(200,0,0)' : 'rgb(150,0,0)') : (fresh ? 'rgba(96,74,52,0.85)' : 'rgba(160,140,110,0.5)');
      for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 7.5, 0, 9.5, 17.5, sx * 0.12, 0, Math.PI * 2); q.fill(); }
      q.fillStyle = hgo ? (fresh ? 'rgb(30,0,0)' : 'rgb(96,0,0)') : (fresh ? 'rgba(14,9,6,0.97)' : 'rgba(110,92,70,0.7)');
      for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 6.5, -1, 6, 14, sx * 0.12, 0, Math.PI * 2); q.fill(); }
      for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 10, 20, 3, 4, 0, 0, Math.PI * 2); q.fill(); }
      q.restore();
    }
  }
  if (fresh) {
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(120,130,135,0.35)'; g.beginPath(); g.ellipse(W / 2 + (R() - 0.5) * 60, H * (0.15 + R() * 0.7), 4, 8, 0, 0, Math.PI * 2); g.fill(); }
  } else {
    g.globalCompositeOperation = 'source-atop';
    leaves(g, R, 70, W, H, ['rgba(140,84,36,0.95)', 'rgba(118,70,30,0.95)', 'rgba(160,110,50,0.9)', 'rgba(96,64,34,0.95)']);
    g.globalCompositeOperation = 'source-over';
  }
  return { map: tex(c, true), normal: tex(normals(hc, fresh ? 5.5 : 2.2), false) };
}
export function stain265(fresh) {
  const W = 128, R = rnd(fresh ? 771 : 313), c = canvas(W, W), g = c.getContext('2d');
  g.filter = 'blur(6px)';
  blob(g, W / 2, W / 2, W * 0.34, W * 0.3, R, fresh ? 'rgba(26,18,12,0.85)' : 'rgba(170,160,140,0.55)', 0.25);
  g.filter = 'none';
  if (!fresh) leaves(g, R, 10, W, W, ['rgba(140,84,36,0.9)', 'rgba(110,70,32,0.9)']);
  return tex(c, true);
}
export function rub265(fresh) {
  const W = 256, H = 256, R = rnd(fresh ? 5113 : 2287);
  const c = canvas(W, H), g = c.getContext('2d'), hc = canvas(W, H), hg = hc.getContext('2d');
  hg.fillStyle = 'rgb(128,128,128)'; hg.fillRect(0, 0, W, H);
  g.filter = 'blur(5px)';
  blob(g, W / 2, H * 0.55, W * 0.4, H * 0.3, R, fresh ? 'rgba(46,32,22,0.96)' : 'rgba(176,164,140,0.9)', 0.22, 40);
  g.filter = 'none';
  g.globalCompositeOperation = 'source-atop';
  if (fresh) {
    for (let i = 0; i < 40; i++) { const y = H * (0.3 + R() * 0.5); g.strokeStyle = `rgba(${12 + R() * 30},${8 + R() * 20},6,0.6)`; g.lineWidth = 2 + R() * 4; g.beginPath(); g.moveTo(W * 0.1 + R() * 30, y); g.lineTo(W * 0.9 - R() * 30, y + (R() - 0.5) * 10); g.stroke(); }
  } else {
    g.strokeStyle = 'rgba(70,60,46,0.8)'; g.lineWidth = 1.5;
    for (let i = 0; i < 46; i++) { let x = R() * W, y = H * (0.3 + R() * 0.5); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 26; y += (R() - 0.5) * 18; g.lineTo(x, y); } g.stroke(); }
  }
  for (let i = 0; i < (fresh ? 70 : 24); i++) {
    const x = W * (0.15 + R() * 0.7), y = H * (0.35 + R() * 0.4), a = (R() - 0.5) * 0.8, l = 6 + R() * 10;
    g.strokeStyle = R() < 0.3 ? 'rgba(200,180,150,0.9)' : 'rgba(20,14,10,0.95)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  if (fresh) for (let i = 0; i < 8; i++) { const x = W * (0.25 + R() * 0.5), y0 = H * 0.75; g.strokeStyle = 'rgba(30,20,14,0.85)'; g.lineWidth = 2 + R() * 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (R() - 0.5) * 4, y0 + 10 + R() * 40); g.stroke(); }
  hg.filter = 'blur(2px)'; hg.drawImage(c, 0, 0); hg.filter = 'none';
  return { map: tex(c, true), normal: tex(normals(hc, fresh ? 2.5 : 4), false) };
}
export function drape265(at, s0, s1, w, ground, lift = 0.03) {
  const nL = Math.max(2, Math.ceil((s1 - s0) / 0.2)), nW = 5;
  const pos = new Float32Array((nL + 1) * (nW + 1) * 3), uv = new Float32Array((nL + 1) * (nW + 1) * 2), idx = [];
  const P = { x: 0, z: 0, dx: 0, dz: 1, end: false };
  for (let i = 0; i <= nL; i++) {
    at(s0 + (s1 - s0) * i / nL, P);
    for (let j = 0; j <= nW; j++) {
      const o = (j / nW - 0.5) * w, x = P.x + P.dz * o, z = P.z - P.dx * o, k = i * (nW + 1) + j;
      pos[k * 3] = x; pos[k * 3 + 1] = ground(x, z) + lift; pos[k * 3 + 2] = z;
      uv[k * 2] = j / nW; uv[k * 2 + 1] = i / nL;
    }
  }
  for (let i = 0; i < nL; i++) for (let j = 0; j < nW; j++) { const a = i * (nW + 1) + j, b = a + nW + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
export function disc265(x, z, r, ground, lift = 0.025) {
  const n = 18, nv = (n + 1) * 2 + 1, pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = [];
  let k = 0;
  const put = (px, pz, u, v) => { pos[k * 3] = px; pos[k * 3 + 1] = ground(px, pz) + lift; pos[k * 3 + 2] = pz; uv[k * 2] = u; uv[k * 2 + 1] = v; k++; };
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2;
    put(x + Math.cos(a) * r * 0.45, z + Math.sin(a) * r * 0.45, 0.5 + Math.cos(a) * 0.225, 0.5 + Math.sin(a) * 0.225);
    put(x + Math.cos(a) * r, z + Math.sin(a) * r, 0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
  }
  for (let i = 0; i < n; i++) { const a = i * 2, b = a + 2; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const mid = k; put(x, z, 0.5, 0.5);
  for (let i = 0; i < n; i++) idx.push(mid, i * 2 + 2, i * 2);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, k * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv.slice(0, k * 2), 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
