import * as THREE from 'three';
import { TRAP266 } from './trap266-data.js';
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
const tex = (c, color, rep = false) => {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8; t.needsUpdate = true; return t;
};
function blob(g, cx, cy, rx, ry, R, style, wob = 0.18, n = 32) {
  g.fillStyle = style; g.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + (R() - 0.5) * wob * 2;
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.closePath(); g.fill();
}
function hoof(g, hg, rg, cx, cy, rot, s, R) {
  for (const q of [g, hg, rg]) {
    q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(s, s);
    q.fillStyle = q === hg ? 'rgb(240,0,0)' : q === rg ? 'rgb(0,170,0)' : 'rgba(168,136,96,0.97)';
    for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 8.5, -1, 12.5, 23, sx * 0.1, 0, Math.PI * 2); q.fill(); }
    if (q === g) { q.fillStyle = 'rgba(196,166,124,0.8)'; for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 9, -15, 9, 8, sx * 0.1, 0, Math.PI * 2); q.fill(); } }
    q.fillStyle = q === hg ? 'rgb(4,0,0)' : q === rg ? 'rgb(0,30,0)' : 'rgba(9,6,4,1)';
    for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 7.5, 0, 7.4, 17.5, sx * 0.1, 0, Math.PI * 2); q.fill(); }
    for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 11.5, 25, 3.6, 4.8, 0, 0, Math.PI * 2); q.fill(); }
    if (q !== hg) {
      q.fillStyle = q === rg ? 'rgb(0,8,0)' : 'rgba(126,134,140,0.85)';
      for (const sx of [-1, 1]) { q.beginPath(); q.ellipse(sx * 7.2, 9, 4.2, 5.5, sx * 0.1, 0, Math.PI); q.fill(); }
    }
    q.restore();
  }
  for (let k = 0; k < 6; k++) {
    const a = rot - Math.PI / 2 + (R() - 0.5) * 1.4, r = (24 + R() * 22) * s;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, rr = (1.5 + R() * 3) * s;
    g.fillStyle = 'rgba(22,15,10,0.9)'; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  }
}
export function printPatch266() {
  const W = 320, H = 680, R = rnd(26626);
  const c = canvas(W, H), g = c.getContext('2d'), hc = canvas(W, H), hg = hc.getContext('2d'), rc = canvas(W, H), rg = rc.getContext('2d');
  g.clearRect(0, 0, W, H);
  hg.fillStyle = 'rgb(128,0,0)'; hg.fillRect(0, 0, W, H);
  rg.fillStyle = 'rgb(0,235,0)'; rg.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    const a = R() * Math.PI * 2, rx = W * (0.3 + R() * 0.2), ry = H * (0.36 + R() * 0.13);
    const x = W / 2 + Math.cos(a) * rx, y = H / 2 + Math.sin(a) * ry, r = 1.5 + R() * 5.5;
    g.fillStyle = `rgba(${18 + R() * 20},${12 + R() * 14},${8 + R() * 8},${0.75 + R() * 0.2})`;
    g.beginPath(); g.ellipse(x, y, r * (1 + R()), r, a, 0, Math.PI * 2); g.fill();
    rg.fillStyle = 'rgb(0,90,0)'; rg.beginPath(); rg.arc(x, y, r, 0, Math.PI * 2); rg.fill();
  }
  g.filter = 'blur(6px)';
  blob(g, W / 2, H / 2, W * 0.4, H * 0.45, R, 'rgba(38,27,17,0.98)', 0.2);
  g.filter = 'none';
  rg.filter = 'blur(6px)'; blob(rg, W / 2, H / 2, W * 0.4, H * 0.45, rnd(26626), 'rgb(0,70,0)', 0.2); rg.filter = 'none';
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 70; i++) {
    const x = W * (0.2 + R() * 0.6), y = H * (0.1 + R() * 0.8), l = 10 + R() * 30, a = (R() - 0.5) * 1.2 + Math.PI / 2;
    g.strokeStyle = `rgba(${70 + R() * 40},${52 + R() * 28},${34 + R() * 18},0.55)`; g.lineWidth = 2 + R() * 4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    hg.strokeStyle = 'rgba(190,0,0,0.6)'; hg.lineWidth = 3; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); hg.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  const n = 10, step = H * 0.84 / n;
  for (let i = 0; i < n; i++) {
    const cx = W / 2 + (i & 1 ? 1 : -1) * W * 0.1 + (R() - 0.5) * 8, cy = H * 0.08 + step * (i + 0.5);
    hoof(g, hg, rg, cx, cy, Math.PI + (R() - 0.5) * 0.22 + (i & 1 ? 0.08 : -0.08), 0.92 + (R() - 0.5) * 0.1, R);
  }
  hg.filter = 'blur(1.5px)'; hg.drawImage(hc, 0, 0); hg.filter = 'none';
  return { map: tex(c, true), normal: tex(normals(hc, 7), false), rough: tex(rc, false) };
}
export function leadTile266() {
  const W = 128, H = 256, R = rnd(5266);
  const c = canvas(W, H), g = c.getContext('2d'), hc = canvas(W, H), hg = hc.getContext('2d'), rc = canvas(W, H), rg = rc.getContext('2d');
  g.clearRect(0, 0, W, H);
  hg.fillStyle = 'rgb(128,0,0)'; hg.fillRect(0, 0, W, H);
  rg.fillStyle = 'rgb(0,235,0)'; rg.fillRect(0, 0, W, H);
  for (let i = 0; i < 2; i++) {
    const cx = W / 2 + (i ? 1 : -1) * W * 0.2, cy = H * (0.27 + i * 0.5);
    g.filter = 'blur(4px)'; blob(g, cx, cy + 6, 26, 40, R, 'rgba(30,20,13,0.9)', 0.3); g.filter = 'none';
    rg.fillStyle = 'rgb(0,80,0)'; rg.beginPath(); rg.ellipse(cx, cy + 6, 24, 38, 0, 0, Math.PI * 2); rg.fill();
    hoof(g, hg, rg, cx, cy, Math.PI + (R() - 0.5) * 0.2, 0.92, R);
  }
  hg.filter = 'blur(1px)'; hg.drawImage(hc, 0, 0); hg.filter = 'none';
  return { map: tex(c, true, true), normal: tex(normals(hc, 6), false, true), rough: tex(rc, false, true) };
}
export function ragTex266() {
  const W = 32, H = 128, R = rnd(266), c = canvas(W, H), g = c.getContext('2d');
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgb(176,58,40)'; g.fillRect(3, 0, W - 6, H - 14);
  for (let y = 0; y < H - 14; y += 3) { g.fillStyle = `rgba(${120 + R() * 60},${36 + R() * 20},${26 + R() * 12},0.35)`; g.fillRect(3, y, W - 6, 1); }
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(230,190,160,0.16)'; g.fillRect(3 + R() * (W - 10), 0, 2, H - 14); }
  for (let x = 3; x < W - 3; x += 2) { g.fillStyle = 'rgb(160,52,36)'; g.fillRect(x, H - 14, 1, 4 + R() * 10); }
  return tex(c, true);
}
export function dressBoar266(m) {
  const L = TRAP266.look;
  m.bumpMap = m.map; m.bumpScale = L.bump; m.roughness = L.rough; m.metalness = 0;
  if (m.color) m.color.setScalar(L.albedo);
  const iv = L.ivory, tr = L.tuskRough.toFixed(3), rl = L.rim.map((v) => v.toFixed(3)).join(', ');
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTusk;\nvarying float vTusk266;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTusk266 = aTusk.y;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTusk266;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n{ float tk = smoothstep(0.15, 0.6, vTusk266); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${iv[0].toFixed(3)}, ${iv[1].toFixed(3)}, ${iv[2].toFixed(3)}) * (0.75 + 0.25 * diffuseColor.r), tk); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, ${tr}, smoothstep(0.15, 0.6, vTusk266));`)
      .replace('#include <opaque_fragment>', `{ float fr266 = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0); outgoingLight += vec3(${rl}) * fr266 * (1.0 - smoothstep(0.15, 0.6, vTusk266)); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'boar266r';
  m.needsUpdate = true;
  return m;
}
