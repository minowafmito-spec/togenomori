import * as THREE from 'three';
import { KAWASEMI237, flap237, twigTexel237, stem237 } from './wild237-data.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const BUF237 = new Map();
export function fetchBuf237(url) {
  if (!BUF237.has(url)) {
    BUF237.set(url, (async () => {
      try {
        const res = await fetch(url + '?optional=1');
        if (res.status !== 200) return null;
        const buf = await res.arrayBuffer();
        return buf.byteLength < 20 ? null : buf;
      } catch (e) {
        console.info('[wild237] ' + url + ' not fetched: ' + (e && e.message));
        return null;
      }
    })());
  }
  return BUF237.get(url);
}
export const fetched237 = () => [...BUF237.keys()];
function texels(map) {
  const img = map && map.image;
  const w = img && (img.width || img.naturalWidth), h = img && (img.height || img.naturalHeight);
  if (!(w > 0 && h > 0) || typeof document === 'undefined') return null;
  try {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    return { w, h, px: g.getImageData(0, 0, w, h).data, flipY: !!map.flipY };
  } catch (e) {
    console.info('[wild237] the plumage not readable: ' + (e && e.message));
    return null;
  }
}
export function splitTwig237(mesh, isTwig, T = KAWASEMI237) {
  const geo = mesh && mesh.geometry, pos = geo && geo.attributes.position, uv = geo && geo.attributes.uv;
  const tx = texels(mesh && mesh.material && mesh.material.map);
  if (!pos || !uv || !tx) return null;
  const n = geo.index ? geo.index.count : pos.count;
  const at = (k) => (geo.index ? geo.index.getX(k) : k);
  const bi = [], ti = [];
  let cr = 0, cg = 0, cb = 0, cn = 0;
  const sample = (u, v) => {
    const x = Math.min(tx.w - 1, Math.max(0, Math.floor(fin(u) * tx.w))), vv = tx.flipY ? 1 - fin(v) : fin(v);
    const y = Math.min(tx.h - 1, Math.max(0, Math.floor(vv * tx.h))), o = (y * tx.w + x) * 4;
    return o;
  };
  for (let k = 0; k + 2 < n; k += 3) {
    const a = at(k), b = at(k + 1), c = at(k + 2);
    const ym = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3, zm = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;
    let twig = false;
    if (ym < T.twigY) {
      let r = 0, g = 0, bl = 0, votes = 0;
      const um = (uv.getX(a) + uv.getX(b) + uv.getX(c)) / 3, vm = (uv.getY(a) + uv.getY(b) + uv.getY(c)) / 3;
      for (let s = 0; s < 4; s++) {
        const q = s === 0 ? -1 : s === 1 ? a : s === 2 ? b : c;
        const u = q < 0 ? um : um + (uv.getX(q) - um) * 0.66, v = q < 0 ? vm : vm + (uv.getY(q) - vm) * 0.66;
        const o = sample(u, v);
        if (isTwig(tx.px[o], tx.px[o + 1], tx.px[o + 2], T, zm)) { votes++; r += tx.px[o]; g += tx.px[o + 1]; bl += tx.px[o + 2]; }
      }
      if (votes >= 3) { twig = true; cr += r / votes; cg += g / votes; cb += bl / votes; cn++; }
    }
    (twig ? ti : bi).push(a, b, c);
  }
  if (ti.length < 30 || bi.length < 300) return null;
  const sub = (idx) => {
    const g = new THREE.BufferGeometry();
    for (const k of Object.keys(geo.attributes)) g.setAttribute(k, geo.attributes[k]);
    g.setIndex(idx);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  };
  const col = new THREE.Color(cr / cn / 255, cg / cn / 255, cb / cn / 255).convertSRGBToLinear();
  return { bird: sub(bi), twig: sub(ti), col, tris: [bi.length / 3, ti.length / 3] };
}
export function branch237(s, mat, T = KAWASEMI237) {
  const seg = 5, geo = new THREE.CylinderGeometry(T.rTwig, T.rBank, 1, 6, seg, false);
  geo.translate(0, 0.5, 0);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i));
    p.setZ(i, p.getZ(i) - T.sag * 4 * u * (1 - u) / Math.max(s.len, 0.2));
    const furrow = 0.82 + 0.18 * Math.sin(a * 3 + u * 9), knot = 1 - 0.3 * Math.exp(-(((u - 0.42) * 14) ** 2));
    const k = furrow * knot * (0.7 + 0.3 * u);
    col[i * 3] = k * (1 - 0.18 * (1 - u)); col[i * 3 + 1] = k; col[i * 3 + 2] = k * (1 - 0.12 * (1 - u));
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.scale(1, s.len, 1);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.name = 'Wild237 Branch';
  m.position.set(s.bx, s.by, s.bz);
  const dir = new THREE.Vector3(s.ax - s.bx, s.ay - s.by, s.az - s.bz).normalize();
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function perchTwigs237(gl, perches, ground, root, T = KAWASEMI237) {
  let src = null;
  gl?.scene?.getObjectByName('Kawasemi236')?.traverse((o) => { if (o.isMesh && !src) src = o; });
  let split = null;
  try { split = splitTwig237(src, twigTexel237, T); } catch (e) { split = null; console.info('[wild237] the twig not cut: ' + (e && e.message)); }
  if (!split) return null;
  const barkMat = new THREE.MeshStandardMaterial({ color: split.col.clone().multiplyScalar(0.65), vertexColors: true, roughness: 0.95, metalness: 0 });
  barkMat.name = 'Wild237 Branch Bark';
  const S = {}, stems = [];
  for (const q of perches) {
    const tw = new THREE.Mesh(split.twig, src.material);
    tw.name = 'Wild237 Twig'; tw.castShadow = true; tw.receiveShadow = true;
    tw.position.set(q.x, q.y, q.z); tw.rotation.y = q.face;
    root.add(tw);
    const s = stem237(q.x, q.y, q.z, q.face, ground, q.W, T, S);
    if (s && s.len > 0.05) { root.add(branch237(s, barkMat, T)); stems.push(+s.len.toFixed(2)); }
  }
  return { split, stems };
}
let wingMat237 = null, wingGeo237 = null;
function wingParts(T) {
  if (wingMat237) return;
  const W = 64, H = 32, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / (W - 1), v = y / (H - 1);
    const back = 0.95 - 0.55 * u * u;
    const edge = Math.min(1, v * 9) * Math.max(0, Math.min(1, (back - v) * 6));
    const tip = Math.max(0, Math.min(1, (1 - u) * 5));
    const streak = 0.88 + 0.12 * Math.sin(v * 30 + u * 5);
    const a = Math.max(0, Math.min(1, edge * tip * streak));
    const flash = Math.max(0, 1 - v * 4) * (1 - u) * 0.7;
    const o = (y * W + x) * 4;
    im.data[o] = Math.round(26 + 34 * flash - 8 * u);
    im.data[o + 1] = Math.round(104 + 64 * flash - 34 * u);
    im.data[o + 2] = Math.round(130 + 72 * flash - 34 * u);
    im.data[o + 3] = Math.round(a * 255);
  }
  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  wingMat237 = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.5 });
  wingMat237.name = 'Wild237 Wing Blur';
  wingGeo237 = new THREE.PlaneGeometry(T.span, T.chord);
  wingGeo237.rotateX(Math.PI / 2);
  wingGeo237.translate(T.span / 2, 0, -T.chord * 0.25);
}
export function wing237(body, T = KAWASEMI237) {
  wingParts(T);
  const planes = [];
  const rig = new THREE.Group(); rig.name = 'Wild237 Wings';
  for (const side of [1, -1]) {
    const sh = new THREE.Group();
    sh.position.set(side * T.shoulder[0], T.shoulder[1], T.shoulder[2]);
    sh.scale.set(side, 1, 1);
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(wingGeo237, wingMat237.clone());
      m.renderOrder = 2; m.castShadow = false; m.receiveShadow = false;
      sh.add(m); planes.push(m);
    }
    rig.add(sh);
  }
  rig.visible = false;
  body.add(rig);
  const ang = [0, 0];
  return {
    rig,
    set(phase, open) {
      const o = Math.max(0, Math.min(1, fin(open)));
      rig.visible = o > 0.02;
      if (!rig.visible) return;
      flap237(phase, T, ang);
      for (let i = 0; i < planes.length; i++) {
        const k = i & 1, a = ang[k];
        planes[i].rotation.set(0, 0.25 * Math.sin(fin(phase) - k * T.lag), a);
        const s = Math.abs(Math.cos(fin(phase) - k * T.lag));
        planes[i].material.opacity = o * (T.alpha[0] + (T.alpha[1] - T.alpha[0]) * s) * (k ? 0.75 : 1);
        planes[i].scale.set(1, 1, 0.8 + 0.35 * (1 - s));
      }
    },
  };
}
