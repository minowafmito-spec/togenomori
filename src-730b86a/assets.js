import * as THREE from 'three';
import { OAK328 } from './oak328.js';
import { picture364 } from './ground364.js';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { textureCap } from './settings.js';
import { WEAPON220 } from './weapon220.js';
import { APEX220 } from './apex220-data.js';
import { BOAR221 } from './boar221.js';
import { SERPENT221 } from './serpent221-data.js';
import { EAGLE222 } from './eagle222-data.js';
import { LOOK224 } from './look224.js';
import { GENZO226 } from './genzo226.js';
import { ARMOR229 } from './armor229-data.js';
import { AREA227 } from './area227-data.js';
import { BEAST233 } from './beast233-data.js';
import { QUEST231 } from './quest231-data.js';
import { REVISIT234 } from './revisit234-data.js';
import { REVISIT235 } from './revisit235-data.js';
import { REVISIT257, WEDGE257, midPlane257, wedge257 } from './revisit257-data.js';
import { KATAKIBA259, oldSteel259 } from './katakiba259-data.js';
import { OIKAKU260 } from './oikaku260-data.js';
const FILES = ['hunter', 'beast', 'camp', 'forest', 'trees', 'props', 'weapons', 'drops', 'ancient'];
const OPTIONAL = new Set(['weapons219', 'weapons220', 'gou220']);
if (APEX220.on) OPTIONAL.add('apex220w');
if (SERPENT221.on) OPTIONAL.add('serpent221w');
if (EAGLE222.on) OPTIONAL.add('eagle222w');
if (AREA227.on) OPTIONAL.add('gama227w');
if (BEAST233.on) OPTIONAL.add(BEAST233.bladeFile);
if (GENZO226.on) OPTIONAL.add(GENZO226.file);
if (LOOK224.on) OPTIONAL.add(LOOK224.file);
if (ARMOR229.on) OPTIONAL.add(ARMOR229.file);
if (QUEST231.on) { OPTIONAL.add(QUEST231.file); OPTIONAL.add(QUEST231.bladeFile); }
if (REVISIT234.on) OPTIONAL.add(REVISIT234.bladeFile);
if (REVISIT234.on && REVISIT235.on && !KATAKIBA259.on) OPTIONAL.add(REVISIT235.bladeFile);
if (REVISIT234.on && KATAKIBA259.on) OPTIONAL.add(KATAKIBA259.file);
if (BEAST233.on && OIKAKU260.on) OPTIONAL.add(OIKAKU260.bladeFile);
FILES.push(...OPTIONAL);
const BEAST139_FILE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('beast139') === '0' ? 'beast' : BOAR221.on ? BOAR221.file : 'beast2';
const capped = new WeakSet();
function capTexture(t) {
  const cap = textureCap();
  const img = t.image;
  if (!img || capped.has(t)) return;
  capped.add(t);
  const w = img.width, h = img.height;
  if (!w || !h || Math.max(w, h) <= cap) return;
  const s = cap / Math.max(w, h);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, c.width, c.height);
  t.image = c;
  t.needsUpdate = true;
}
export async function loadAssets(onProgress) {
  const loader = new GLTFLoader();
  const out = {};
  let done = 0;
  const total = FILES.length + 2;
  const floor = new THREE.TextureLoader().loadAsync('assets/textures/forest-floor.jpg')
    .then((t) => { capTexture(t); out.floor = t; onProgress?.(++done / total); });
  const earth = new THREE.TextureLoader().loadAsync('assets/textures/trodden-earth.jpg')
    .then((t) => { capTexture(t); out.earth = t; }, () => {}).finally(() => onProgress?.(++done / total));
  const ground = picture364().then((t) => { out.ground364 = t; });
  const oak = OAK328.on ? Promise.all(OAK328.files.map((u) => new THREE.TextureLoader().loadAsync(u))).then(([c, n]) => {
    for (const t of [c, n]) { capTexture(t); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
    c.colorSpace = THREE.SRGBColorSpace; out.oak328 = { c, n };
  }, () => {}) : null;
  await Promise.all([floor, earth, ground, oak, ...FILES.map(async (name) => {
    let gltf;
    if (name === WEAPON220.file && !WEAPON220.on) { out[name] = null; onProgress?.(++done / total); return; }
    try {
      gltf = await loader.loadAsync(`assets/models/${name === 'beast' ? BEAST139_FILE : name}.glb`);
    } catch (e) {
      if (!OPTIONAL.has(name)) throw e;
      console.warn('[assets] optional ' + name + '.glb did not load: ' + (e && e.message));
      out[name] = null; onProgress?.(++done / total); return;
    }
    const ANISO = 8;
    gltf.scene.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = true;
        for (const m of [o.material].flat()) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[k]) { m[k].anisotropy = ANISO; capTexture(m[k]); }
      }
    });
    out[name] = gltf.scene;
    onProgress?.(++done / total);
  })]);
  const f224 = out[LOOK224.file];
  if (f224 && out.props) {
    const near = f224.getObjectByName('Fern224'), far = f224.getObjectByName('Fern224Far');
    const oldNear = out.props.getObjectByName('Fern'), oldFar = out.props.getObjectByName('FernFar');
    if (near?.isMesh && oldNear?.isMesh) {
      oldNear.geometry = near.geometry;
      if (far?.isMesh && oldFar?.isMesh) oldFar.geometry = far.geometry;
      const m = oldNear.material, nm = near.material.map;
      if (nm && nm.image) {
        const mean = (img) => {
          const c = document.createElement('canvas'); c.width = c.height = 16;
          const g = c.getContext('2d'); g.drawImage(img, 0, 0, 16, 16);
          const d = g.getImageData(0, 0, 16, 16).data, s = [0, 0, 0];
          let n = 0;
          for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { n++; for (let k = 0; k < 3; k++) s[k] += Math.pow(d[i + k] / 255, 2.2); }
          return s.map((v) => v / Math.max(n, 1));
        };
        const mNew = mean(nm.image), mOld = m.map && m.map.image ? mean(m.map.image) : mNew;
        const T = LOOK224.fernTint, S = LOOK224.fernSat;
        LOOK224.means = { meshy: mNew.map((v) => +v.toFixed(4)), old: mOld.map((v) => +v.toFixed(4)) };
        const goal = mOld.map((v, k) => v * T[k]);
        const c = document.createElement('canvas'); c.width = nm.image.width; c.height = nm.image.height;
        const g = c.getContext('2d'); g.drawImage(nm.image, 0, 0);
        const id = g.getImageData(0, 0, c.width, c.height), d = id.data, lin = new Float32Array(3);
        const lum = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
        const kL = lum(goal) / Math.max(lum(mNew), 1e-4);
        const cN = mNew.map((v) => v - lum(mNew)), cG = goal.map((v) => v - lum(goal));
        const kC = cN.map((v, k) => (Math.abs(v) > 1e-3 ? Math.max(0, Math.min(2, cG[k] / v)) : 1));
        for (let i = 0; i < d.length; i += 4) {
          for (let k = 0; k < 3; k++) lin[k] = Math.pow(d[i + k] / 255, 2.2) * kL;
          const L = lin[0] * 0.2126 + lin[1] * 0.7152 + lin[2] * 0.0722;
          for (let k = 0; k < 3; k++) d[i + k] = Math.round(255 * Math.pow(Math.min(1, Math.max(0, L + (lin[k] - L) * kC[k] * S)), 1 / 2.2));
        }
        g.putImageData(id, 0, 0);
        nm.image = c; nm.needsUpdate = true;
        nm.colorSpace = m.map ? m.map.colorSpace : nm.colorSpace; m.map = nm; m.needsUpdate = true;
      }
      LOOK224.fern = true;
    }
  }
  if (REVISIT257.on && REVISIT234.on && REVISIT235.on) {
    if (oldSteel259()) try { REVISIT257.wedge = wedgeKatakiba257(out[REVISIT235.bladeFile]); } catch (e) { console.warn('[assets] REVISIT257 wedge failed', e); }
  }
  return out;
}
function wedgeKatakiba257(scene) {
  const W = WEDGE257, root = scene && scene.getObjectByName(W.model);
  if (!root) return null;
  const parts = [];
  root.traverse((o) => { if (o.isMesh && o.geometry && W.mats.includes(o.material && o.material.name)) parts.push(o); });
  const steel = parts.find((o) => o.material.name === W.measure);
  const pa = steel && steel.geometry.attributes.position;
  if (!pa || pa.isInterleavedBufferAttribute || pa.itemSize !== 3) return null;
  const M = midPlane257(pa.array, W);
  if (!M) return null;
  let moved = 0;
  for (const o of parts) {
    const g = o.geometry, p = g.attributes.position, n = g.attributes.normal;
    if (!p || p.isInterleavedBufferAttribute || p.itemSize !== 3) continue;
    const nOk = n && !n.isInterleavedBufferAttribute && n.itemSize === 3 ? n.array : null;
    moved += wedge257(p.array, nOk, M, W);
    p.needsUpdate = true; if (nOk) n.needsUpdate = true;
    g.computeBoundingBox(); g.computeBoundingSphere();
  }
  console.info('[assets] REVISIT257 片牙 wedge: ' + moved + ' vertices in ' + parts.length + ' meshes');
  return { moved, meshes: parts.length };
}
export function part(assets, file, name, { cloneMaterials = false } = {}) {
  const src = assets[file].getObjectByName(name);
  if (!src) throw new Error(`missing ${name} in ${file}.glb`);
  const copy = src.clone(true);
  copy.position.set(0, 0, 0);
  copy.rotation.set(0, 0, 0);
  if (cloneMaterials) {
    copy.traverse((o) => {
      if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
    });
  }
  return copy;
}
export function materialsNamed(root, name) {
  const found = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (m.name === name && !found.includes(m)) found.push(m);
    }
  });
  return found;
}
export const tmp = { v: new THREE.Vector3(), v2: new THREE.Vector3(), q: new THREE.Quaternion() };
