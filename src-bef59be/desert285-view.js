import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt } from './world.js';
import { springDepth302 } from './spring302.js';
import { DESERT283 } from './desert283-data.js';
import { WIDE281, panK281 } from './wide281.js';
import { DESERT285, bird285, tracks285, printDue285, sand285 } from './desert285-data.js';
import { DESERT291, LIFE291 } from './desert291.js';
import { EDGE362 } from './coast361.js';
import { RIDGE373 } from './ridge373.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
async function loadGlb(file) {
  const res = await fetch(`assets/models/${file}.glb?optional=1`);
  if (!res.ok) return null;
  const buf = await res.arrayBuffer();
  if (!buf || buf.byteLength < 1000) return null;
  return new GLTFLoader().parseAsync(buf, 'assets/models/');
}
function canvasTex(w, h, paint) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export async function makeLife285(d) {
  const D = DESERT285, ground = (x, z) => fin(heightAt(x, z), 0);
  const n = { trees: 0, birds: 0, track: 0, prints: 0, hares: 0 };
  const grp = new THREE.Group(); grp.name = 'Desert285'; d.scene.add(grp);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3();
  try {
    const g = await loadGlb(D.trees.file);
    if (g) {
      g.scene.updateMatrixWorld(true);
      const r = rng(28511);
      for (const [x, z, s, vi] of D.trees.at.concat(DESERT291.on ? LIFE291.trees : [], DESERT291.on && EDGE362.on ? EDGE362.trees : [], DESERT291.on && RIDGE373.on ? RIDGE373.trees : [])) {
        if (panK281(x, z) > 0.2) continue;
        const src = g.scene.getObjectByName(D.trees.names[vi % D.trees.names.length]);
        if (!src) continue;
        const o = src.clone();
        o.position.set(x, ground(x, z) - 0.12 * s, z); o.rotation.set(0, r() * 6.283, 0); o.scale.setScalar(s);
        o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.material) { m.material.roughness = 0.9; m.material.metalness = 0; if (m.material.map) m.material.map.anisotropy = 4; } } });
        o.updateMatrix(); o.matrixAutoUpdate = false;
        grp.add(o);
        if (Array.isArray(d.colliders)) d.colliders.push({ x, z, r: D.trees.collider * s, thin: true });
        n.trees++;
      }
    }
  } catch (e) { console.warn('[desert285] dead trees: ' + (e && e.message)); }
  const BD = D.birds, over291 = [];
  let birds = null;
  {
    const h = BD.span / 2, v = [], idx = [];
    const tri = (...p) => { const o = v.length / 3; v.push(...p); idx.push(o, o + 1, o + 2); };
    for (const s of [1, -1]) {
      tri(0, 0, 0.28, s * h * 0.5, 0.1, 0.2, s * h * 0.5, 0.1, -0.24); tri(0, 0, 0.28, s * h * 0.5, 0.1, -0.24, 0, 0, -0.3);
      tri(s * h * 0.5, 0.1, 0.2, s * h, 0.24, 0.02, s * h * 0.5, 0.1, -0.24); tri(s * h, 0.24, 0.02, s * h * 0.93, 0.22, -0.26, s * h * 0.5, 0.1, -0.24);
    }
    tri(-0.09, 0, 0.3, 0.09, 0, 0.3, 0, 0, 0.62);
    tri(-0.1, 0, -0.28, 0.1, 0, -0.28, 0.2, 0, -0.68); tri(-0.1, 0, -0.28, 0.2, 0, -0.68, -0.2, 0, -0.68);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const mat = new THREE.MeshBasicMaterial({ color: 0x1b1612, side: THREE.DoubleSide, fog: true }); mat.name = 'Vulture285';
    for (const c of DESERT291.on ? LIFE291.circles : []) for (let i = 0; i < c[2]; i++) over291.push(c);
    birds = new THREE.InstancedMesh(geo, mat, BD.n + over291.length); birds.name = 'desert285-vultures'; birds.frustumCulled = false; birds.castShadow = false;
    grp.add(birds); n.birds = BD.n + over291.length;
  }
  const bp = [0, 0, 0, 0, 0];
  function birdsFrame(time) {
    for (let i = 0; i < BD.n; i++) {
      bird285(i, time, DESERT283.beast.lair, BD, bp);
      const flap = BD.flap * Math.sin(time * 1.1 + i * 2.1) * Math.max(0, Math.sin(time * 0.13 + i));
      M.compose(V.set(bp[0], ground(DESERT283.beast.lair[0], DESERT283.beast.lair[1]) + bp[1], bp[2]), Q.setFromEuler(E.set(flap, bp[3], bp[4], 'YXZ')), Sc.set(1, 1 + flap * 2, 1));
      birds.setMatrixAt(i, M);
    }
    for (let i = 0; i < over291.length; i++) {
      const c = over291[i], q = i + 7;
      bird285(q, time, c, BD, bp);
      const flap = BD.flap * Math.sin(time * 1.1 + q * 2.1) * Math.max(0, Math.sin(time * 0.13 + q));
      M.compose(V.set(bp[0], ground(c[0], c[1]) + bp[1], bp[2]), Q.setFromEuler(E.set(flap, bp[3], bp[4], 'YXZ')), Sc.set(1, 1 + flap * 2, 1));
      birds.setMatrixAt(BD.n + i, M);
    }
    birds.instanceMatrix.needsUpdate = true;
  }
  birdsFrame(0);
  let printsFrame = () => {};
  {
    const T = D.tracks, pts = tracks285(T), hw = T.width / 2, pos = [], uv = [], col = [], idx = [];
    const r = rng(28521);
    let len = 0, gapT = 0, gapOn = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      gapT -= T.every; if (gapT <= 0) { gapOn = !gapOn; gapT = gapOn ? 4 + r() * 8 : 14 + r() * 26; }
      const k = clamp(len / T.fadeIn, 0, 1) * clamp((pts.length - 1 - i) / 3, 0, 1) * (gapOn ? 0.12 : 1) * (panK281(p[0], p[1]) > 0.3 ? 0.25 : 1);
      for (const s of [-1, 1]) {
        const x = p[0] + tz * s * hw, z = p[1] - tx * s * hw;
        pos.push(x, ground(x, z) + 0.03, z); uv.push(s < 0 ? 0 : 1, len / (T.width * 2.2)); col.push(k, k, k);
      }
      if (i) { const o = (i - 1) * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    geo.setIndex(idx); geo.computeBoundingSphere();
    const tex = canvasTex(128, 256, (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      const soft = (x, y, rx, ry, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); gr.addColorStop(0, `rgba(70,48,28,${a})`); gr.addColorStop(1, 'rgba(70,48,28,0)'); g.save(); g.translate(x, y); g.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); g.translate(-x, -y); g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(rx, ry), 0, 6.283); g.fill(); g.restore(); };
      for (let y = -8; y < h + 8; y += 3) soft(w / 2 + 9 * Math.sin(y / h * 6.283 * 2), y, 15, 7, 0.15);
      for (let y = -8; y < h + 8; y += 3) soft(w / 2 + 9 * Math.sin(y / h * 6.283 * 2), y, 6, 5, 0.1);
      for (let i = 0; i < 4; i++) { const y = (i + 0.25) * h / 4; for (const s of [-1, 1]) { const x = w / 2 + s * 40, yy = y + (s > 0 ? h / 8 : 0); soft(x, yy % h, 15, 17, 0.5); for (let c = -2; c <= 2; c++) soft(x + c * 6 + s * 3, (yy - 19 + Math.abs(c) * 2 + h) % h, 3.2, 8, 0.45); } }
    });
    if (tex) { tex.wrapT = THREE.RepeatWrapping; tex.wrapS = THREE.ClampToEdgeWrapping; }
    const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    mat.name = 'Tracks285';
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vD285;').replace('#include <project_vertex>', '#include <project_vertex>\nvD285 = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vD285;')
        .replace('#include <color_fragment>', 'float k285 = 1.0;\n#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n k285 = vColor.r;\n#endif\nk285 *= 1.0 - smoothstep(45.0, 95.0, vD285);\ndiffuseColor.rgb = mix(vec3(1.0), diffuseColor.rgb, k285);');
    };
    mat.customProgramCacheKey = () => 'dark285';
    const mesh = new THREE.Mesh(geo, mat); mesh.name = 'desert285-tracks'; mesh.renderOrder = 1; mesh.matrixAutoUpdate = false;
    grp.add(mesh); n.track = pts.length;
    const PR = D.sand.prints;
    const ptex = canvasTex(64, 128, (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      const blob = (x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0.15, 0, 0, 1); gr.addColorStop(0, `rgba(86,62,38,${a})`); gr.addColorStop(0.7, `rgba(86,62,38,${a * 0.75})`); gr.addColorStop(1, 'rgba(86,62,38,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 6.283); g.fill(); g.restore(); };
      blob(32, 46, 19, 36, PR.depth * 2.6); blob(32, 100, 15, 19, PR.depth * 3.0);
    });
    const pgeo = new THREE.PlaneGeometry(1, 1); pgeo.rotateX(-Math.PI / 2);
    const pmat = new THREE.MeshBasicMaterial({ map: ptex, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    pmat.name = 'Prints285'; pmat.onBeforeCompile = mat.onBeforeCompile; pmat.customProgramCacheKey = () => 'dark285';
    const prints = new THREE.InstancedMesh(pgeo, pmat, PR.n); prints.name = 'desert285-prints'; prints.frustumCulled = false; prints.renderOrder = 1; prints.count = 0;
    grp.add(prints);
    const P = { i: 0, made: 0, lx: NaN, lz: NaN, walked: 0, side: 1 };
    const up = new THREE.Vector3(), fw = new THREE.Vector3(), sd = new THREE.Vector3(), Bm = new THREE.Matrix4();
    printsFrame = function () {
      const H = d.hunter; if (!H || !H.pos) return;
      const x = H.pos.x, z = H.pos.z;
      if (!Number.isFinite(P.lx)) { P.lx = x; P.lz = z; return; }
      const step = Math.hypot(x - P.lx, z - P.lz);
      const on = sand285(x, z) && !(d.riding && d.riding()) && Math.abs(H.pos.y - ground(x, z)) < 0.12 && H.state !== 'dead' && !(springDepth302(x, z, ground(x, z)) > 0);
      if (step > 3 || !on) { P.lx = x; P.lz = z; P.walked = on ? P.walked : 0; return; }
      if (step < 1e-4) return;
      P.walked += step;
      const hx = (x - P.lx) / step, hz = (z - P.lz) / step;
      P.lx = x; P.lz = z;
      if (!printDue285(P.walked, on, PR)) return;
      P.walked = 0; P.side = -P.side;
      const fxp = x + hz * 0.1 * P.side - hx * 0.1, fzp = z - hx * 0.1 * P.side - hz * 0.1, e = 0.25;
      up.set(ground(fxp - e, fzp) - ground(fxp + e, fzp), 2 * e, ground(fxp, fzp - e) - ground(fxp, fzp + e)).normalize();
      fw.set(hx, 0, hz); sd.crossVectors(up, fw).normalize(); fw.crossVectors(sd, up).normalize();
      Bm.makeBasis(sd, up, fw); Q.setFromRotationMatrix(Bm);
      M.compose(V.set(fxp, ground(fxp, fzp) + 0.02, fzp), Q, Sc.set(PR.size[0], 1, PR.size[1]));
      prints.setMatrixAt(P.i, M); prints.instanceMatrix.needsUpdate = true;
      P.i = (P.i + 1) % PR.n; P.made++; prints.count = Math.min(PR.n, P.made);
      n.prints = P.made;
    };
    M.compose(V.set(D.tracks.from[0], -50, D.tracks.from[1]), Q.identity(), Sc.set(0.01, 0.01, 0.01)); prints.setMatrixAt(0, M); prints.count = 1;
  }
  const HR = D.hares, tint = new THREE.Color(...HR.tint), saved = new THREE.Color();
  let haresIn = false, hareT = 0;
  function haresFrame(dt) {
    const C = d.critters ? d.critters() : null;
    if (!C) return;
    if (!haresIn) { haresIn = true; try { n.hares = C.loadZones(HR.zones.concat(DESERT291.on ? LIFE291.hares : []).map((z) => ({ kind: HR.kind, ...z }))); if (DESERT291.on) n.deer291 = C.loadZones(DESERT291.deer.map((z) => ({ kind: 'deer', ...z }))); } catch (e) { n.hares = 0; } }
    hareT -= dt; if (hareT > 0) return; hareT = 0.5;
    for (const c of C.list) {
      if (c.kind !== HR.kind || !c.root || c.root.userData.sand285 || !sand285(c.x, c.z)) continue;
      c.root.userData.sand285 = true;
      c.root.traverse((m) => {
        if (!m.isMesh || !m.material || !m.material.color) return;
        const b0 = m.onBeforeRender, a0 = m.onAfterRender;
        m.onBeforeRender = function (...a) { b0.apply(this, a); const mt = this.material; if (mt && mt.color) { saved.copy(mt.color); mt.color.multiply(tint); mt.uniformsNeedUpdate = true; } };
        m.onAfterRender = function (...a) { const mt = this.material; if (mt && mt.color) mt.color.copy(saved); a0.apply(this, a); };
      });
    }
  }
  function frame(realDt, time, k, o) {
    const show = k > 0.003;
    grp.visible = show || (d.hunter && d.hunter.pos.x > WIDE281.x0 - 40);
    if (!grp.visible) return;
    birdsFrame(time);
    printsFrame();
    haresFrame(realDt);
  }
  return { n, group: grp, frame, birds };
}
