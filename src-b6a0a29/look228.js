const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const off = !!Q && Q.get('look228') === '0';
export const LOOK228 = {
  on: off ? 0 : 1,
  brook: { wet: [0.62, 0.58, 0.5], absorb: [2.4, 1.6, 2.1], scat: [0.009, 0.012, 0.007], scatK: 2.5,
    fill: 0.25, sheen: 0.3, mirror: 0.75, crown: [0.07, 0.09, 0.045], crownK: 0.85 },
  gorge: { absorb: [1.5, 0.95, 1.45], scat: [0.016, 0.021, 0.014], fill: 0.4, veil: 0.3, wall: 0.3, rock: 0.75, sky: 0.75 },
  fur: { mats: ['A229 Wolf Pelt', 'A229 Bear Pelt'], radius: 0.09, shell: 0.75, nmap: 0.45,
    strand: 0.32, strandA: 70, strandL: 9, fade: [0.25, 0.7], spec: 0.25, sheen: 0.55, fill: 0.25,
    under: 0.55, underK: 0.85, inset: 0.02, underTone: 0.6, aniso: 8 },
};
if (Q && Q.get('l228') && LOOK228.on) {
  for (const part of Q.get('l228').split('|')) {
    const [path, val] = part.split(':');
    const keys = (path || '').split('.'), nums = (val || '').split(',').map(Number);
    if (keys.length !== 2 || !LOOK228[keys[0]] || typeof LOOK228[keys[0]] !== 'object' || !(keys[1] in LOOK228[keys[0]]) || !nums.every(Number.isFinite)) continue;
    const cur = LOOK228[keys[0]][keys[1]];
    if (Array.isArray(cur) && typeof cur[0] === 'string') continue;
    LOOK228[keys[0]][keys[1]] = Array.isArray(cur) ? nums : nums[0];
  }
}
const num = (v, d) => (Number.isFinite(+v) ? +v : d);
const arr = (a, i, d) => num(Array.isArray(a) ? a[i] : NaN, d);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const f3 = (v) => num(v, 0).toFixed(4);
const vec4 = () => ({ x: 0, y: 0, z: 0, w: 0, isVector4: true, set(a, b, c, d) { this.x = a; this.y = b; this.z = c; this.w = d; return this; } });
const live = (fn) => { const v = vec4(); return { get value() { return fn(v); }, set value(x) {   } }; };
const pos3 = (a, i, d) => Math.max(0, arr(a, i, d));
export const LOOK228_U = {
  uL228a: live((v) => { const B = LOOK228.brook; return v.set(pos3(B.absorb, 0, 3), pos3(B.absorb, 1, 2), pos3(B.absorb, 2, 3), clamp(num(B.scatK, 2.5), 0, 20)); }),
  uL228b: live((v) => { const B = LOOK228.brook; return v.set(pos3(B.scat, 0, 0), pos3(B.scat, 1, 0), pos3(B.scat, 2, 0), clamp(num(B.mirror, 1), 0, 2)); }),
  uL228c: live((v) => { const B = LOOK228.brook; return v.set(clamp(arr(B.wet, 0, 1), 0, 2), clamp(arr(B.wet, 1, 1), 0, 2), clamp(arr(B.wet, 2, 1), 0, 2), clamp(num(B.fill, 1), 0, 2)); }),
  uL228d: live((v) => { const B = LOOK228.brook; return v.set(pos3(B.crown, 0, 0.1), pos3(B.crown, 1, 0.1), pos3(B.crown, 2, 0.1), clamp(num(B.crownK, 0), 0, 1)); }),
  uL228e: live((v) => v.set(clamp(num(LOOK228.brook.sheen, 1), 0, 2), 0, 0, 0)),
  uL228g: live((v) => { const G = LOOK228.gorge; return v.set(pos3(G.absorb, 0, 0.75), pos3(G.absorb, 1, 0.34), pos3(G.absorb, 2, 0.45), clamp(num(G.fill, 1), 0, 2)); }),
  uL228h: live((v) => { const G = LOOK228.gorge; return v.set(pos3(G.scat, 0, 0.02), pos3(G.scat, 1, 0.05), pos3(G.scat, 2, 0.046), clamp(num(G.veil, 1), 0, 2)); }),
  uL228i: live((v) => { const G = LOOK228.gorge; return v.set(clamp(num(G.wall, 0), 0, 0.6), clamp(num(G.rock, 1), 0, 2), clamp(num(G.sky, 1), 0, 2), 0); }),
  uF228a: live((v) => { const F = LOOK228.fur; return v.set(clamp(num(F.shell, 0), 0, 1), clamp(num(F.strand, 0), 0, 1), clamp(num(F.spec, 1), 0, 2), clamp(num(F.sheen, 0), 0, 3)); }),
  uF228b: live((v) => { const F = LOOK228.fur, a = Math.max(1e-3, arr(F.fade, 0, 0.25)); return v.set(Math.max(1, num(F.strandA, 70)), Math.max(0.1, num(F.strandL, 9)), a, Math.max(a + 1e-3, arr(F.fade, 1, 0.7))); }),
  uF228u: live((v) => { const F = LOOK228.fur; return v.set(clamp(num(F.inset, 0), 0, 0.1), clamp(num(F.underTone, 0.6), 0, 2), 0, 0); }),
  uF228c: live((v) => { const F = LOOK228.fur; return v.set(clamp(num(F.fill, 0), 0, 2), clamp(num(F.under, 0.5), 0, 2), clamp(num(F.underK, 0), 0, 1), 0); }),
};
export const look228Key = () => (LOOK228.on ? '-l228' : '');
function insertAt(src, marker, text, after = false) {
  const i = typeof marker === 'string' ? src.indexOf(marker) : -1;
  if (i < 0) return null;
  const j = after ? i + marker.length : i;
  return src.slice(0, j) + text + src.slice(j);
}
export const L228_BROOK_BODY = `
            if (uB133 > 0.5) { // LOOK228 a wet bed under clear olive water: the light taken out along its path down and back up
              float p8 = dd2 * (1.0 + 1.0 / max(-rf69.y, 0.3));
              seen = bed * uL228c.xyz * exp(-uL228a.xyz * p8) + uL228b.xyz * (1.0 - exp(-p8 * uL228a.w));
            }
            `;
export const L228_BROOK_MIRROR = `
            if (uB133 > 0.5) { // LOOK228 the mirrored canopy as dark leaves with the sky in its gaps; the sky's mirror a share less
              float k8 = clamp(crown, 0.0, 1.0) *(1.0 - clamp(max(wall * 0.85, tr), 0.0, 1.0)) * uL228d.w;
              refl = mix(refl, haze * uL228d.xyz * (0.7 + 0.6 * b65N(Q * 1.7 + 43.0)), k8 * bWater);
              refl *= mix(1.0, uL228b.w, bWater);
            }
            `;
const BROOK_BODY_MARK = 'float hA = -dep, mn = b65N(wp * 3.3 + 21.0);';
const BROOK_MIRROR_MARK = 'totalEmissiveRadiance += refl * Fr * uL65.x';
const BROOK_FILL_RE = /(totalEmissiveRadiance \+= diffuseColor\.rgb \* haze \* [0-9.]+ \* bWater)/;
const BROOK_SHEEN_MARK = 's6Sh * bWater * (1.0 - bFoam)';
export function look228Brook(shader) {
  if (!LOOK228.on || !shader || typeof shader.fragmentShader !== 'string' || !shader.uniforms) return false;
  let s = shader.fragmentShader;
  s = insertAt(s, BROOK_BODY_MARK, L228_BROOK_BODY);
  if (s) s = insertAt(s, BROOK_MIRROR_MARK, L228_BROOK_MIRROR);
  if (!s || !BROOK_FILL_RE.test(s) || s.indexOf(BROOK_SHEEN_MARK) < 0) return false;
  s = s.replace(BROOK_FILL_RE, '$1 * uL228c.w');
  s = s.replace(BROOK_SHEEN_MARK, 's6Sh * bWater * uL228e.x * (1.0 - bFoam)');
  shader.fragmentShader = 'uniform vec4 uL228a, uL228b, uL228c, uL228d, uL228e;\n' + s;
  for (const k of ['uL228a', 'uL228b', 'uL228c', 'uL228d', 'uL228e']) shader.uniforms[k] = LOOK228_U[k];
  return true;
}
export const L228_GORGE_BODY = `
  { // LOOK228 an olive body: red and blue taken out more than green, a dark in-scatter
    vec3 tr8 = exp(-uL228g.xyz * depth * 2.2);
    trM = dot(tr8, vec3(0.3, 0.45, 0.25));
    a = clamp(1.0 - trM, 0.0, 0.96);
    wc = uL228h.xyz * (0.6 + 0.4 * n1) * (1.0 - c184D * (0.55 + 0.15 * n1));
  }`;
const GORGE_BODY_MARK = 'float a = clamp(1.0 - trM, 0.0, 0.96);';
const GORGE_FILL_MARK = 'float aB = clamp(diffuseColor.a, 0.0, 1.0);';
const GORGE_VEIL_MARK = 'vec3 glint = vec3(0.0);';
const GORGE_TOP_MARK = 'float top = 0.32 + 0.12 * v1n(vec2(az * 5.0, 1.0)) + 0.05 * v1n(vec2(az * 23.0, 3.0)) + 0.28 * c184A;';
const GORGE_REFL_MARK = 'vec3 refl = mix(rock, sky, smoothstep(top - 0.05, top + 0.08, elw));';
export function look228Gorge(sh, o = {}) {
  if (!LOOK228.on || !sh || typeof sh.fragmentShader !== 'string' || !sh.uniforms) return false;
  let s = insertAt(sh.fragmentShader, GORGE_BODY_MARK, L228_GORGE_BODY, true);
  if (!s) return false;
  const f = insertAt(s, GORGE_FILL_MARK, '  body = totalDiffuse + (body - totalDiffuse) * uL228g.w; // LOOK228 less sky fill on the body\n  ');
  if (f) s = f;
  const w = insertAt(s, GORGE_TOP_MARK, '\n  top += uL228i.x * (1.0 - 0.5 * c184A); // LOOK228 the mirrored walls as high as they stand', true);
  if (w) s = w;
  const r = insertAt(s, GORGE_REFL_MARK, '  rock *= uL228i.y; sky *= uL228i.z; // LOOK228\n  ');
  if (r) s = r;
  const bf = num(o.bedFill, 0);
  if (bf > 0) {
    const v = insertAt(s, GORGE_VEIL_MARK, `caus = max(caus - irrN * vec3(0.13, 0.12, 0.1) * ${f3(bf)} * smoothstep(0.0, 0.06, vW.x) * (1.0 - aB) * (1.0 - F) * v1Edge * (1.0 - uL228h.w), vec3(0.0)); // LOOK228 a share of the bed's veil\n  `);
    if (v) s = v;
  }
  sh.fragmentShader = s.replace('#include <common>', '#include <common>\nuniform vec4 uL228g, uL228h, uL228i;');
  for (const k of ['uL228g', 'uL228h', 'uL228i']) sh.uniforms[k] = LOOK228_U[k];
  return true;
}
export function shellNormals228(pos, nrm, radius = 0.09) {
  const n = Math.floor(Math.min(pos.length, nrm.length) / 3), out = new Float32Array(n * 3);
  if (!n) return out;
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    if (!Number.isFinite(x + y + z)) continue;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); z0 = Math.min(z0, z); x1 = Math.max(x1, x); y1 = Math.max(y1, y); z1 = Math.max(z1, z);
  }
  const diag = Number.isFinite(x0) ? Math.hypot(x1 - x0, y1 - y0, z1 - z0) : 0;
  const r = Math.max(1e-4, diag * clamp(num(radius, 0.09), 0.005, 1)), cell = r, inv = 1 / cell;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const grid = new Map();
  const key = (i, j, k) => (i * 73856093) ^ (j * 19349663) ^ (k * 83492791);
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    if (!Number.isFinite(x + y + z)) continue;
    const k = key(Math.floor(x * inv), Math.floor(y * inv), Math.floor(z * inv));
    let b = grid.get(k);
    if (!b) { b = []; grid.set(k, b); }
    b.push(i);
  }
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let ox = nrm[i * 3], oy = nrm[i * 3 + 1], oz = nrm[i * 3 + 2];
    if (!Number.isFinite(ox + oy + oz)) { ox = 0; oy = 1; oz = 0; }
    if (!Number.isFinite(x + y + z)) { out[i * 3] = ox; out[i * 3 + 1] = oy; out[i * 3 + 2] = oz; continue; }
    let sx = 0, sy = 0, sz = 0, w = 0;
    const gi = Math.floor(x * inv), gj = Math.floor(y * inv), gk = Math.floor(z * inv);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const bucket = grid.get(key(gi + a, gj + b, gk + c));
      if (!bucket) continue;
      for (const j of bucket) {
        const d = Math.hypot(pos[j * 3] - x, pos[j * 3 + 1] - y, pos[j * 3 + 2] - z);
        if (!(d < r)) continue;
        const nx = nrm[j * 3], ny = nrm[j * 3 + 1], nz = nrm[j * 3 + 2];
        if (!Number.isFinite(nx + ny + nz)) continue;
        const k = 1 - d / r;
        sx += nx * k; sy += ny * k; sz += nz * k; w += k;
      }
    }
    let rx = x - cx, rz = z - cz;
    const rl = Math.hypot(rx, rz);
    if (rl > 1e-6) { rx /= rl; rz /= rl; } else { rx = 0; rz = 0; }
    const ry = rl > 1e-6 ? 0.25 : 1, rL = Math.hypot(rx, ry, rz);
    rx /= rL; const ryN = ry / rL; rz /= rL;
    const sl = Math.hypot(sx, sy, sz);
    let ax, ay, az;
    if (w > 0 && sl > 0.35 * w) { ax = sx / sl; ay = sy / sl; az = sz / sl; } else { ax = rx; ay = ryN; az = rz; }
    const dIn = ax * rx + ay * ryN + az * rz;
    if (dIn < 0) { ax -= dIn * rx * 1.2; ay -= dIn * ryN * 1.2; az -= dIn * rz * 1.2; }
    const L = Math.hypot(ax, ay, az);
    if (L > 1e-6 && Number.isFinite(L)) { out[i * 3] = ax / L; out[i * 3 + 1] = ay / L; out[i * 3 + 2] = az / L; } else { out[i * 3] = ox; out[i * 3 + 1] = oy; out[i * 3 + 2] = oz; }
  }
  return out;
}
export const furFragGLSL = () => ({
  head: `uniform vec4 uF228a, uF228b, uF228c, uF228u; uniform vec3 uF228m; varying vec3 vSh228; varying vec3 vOp228;
      float f8h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float f8n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(f8h(i), f8h(i + vec2(1.0, 0.0)), f.x), mix(f8h(i + vec2(0.0, 1.0)), f8h(i + vec2(1.0, 1.0)), f.x), f.y); }
      `,
  map: `
      { // LOOK228 the near-black texels between the flakes (the atlas's background at the cards' edges and on their
        // hidden faces) as the pelt's own undercoat: its mean colour a step darker
        float r8 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / max(dot(uF228m, vec3(0.3, 0.59, 0.11)), 1e-3);
        diffuseColor.rgb = mix(diffuseColor.rgb, uF228m * uF228c.y, (1.0 - smoothstep(0.1, 0.45, r8)) * uF228c.z);
      }
      { // LOOK228 strands
        vec2 s8 = vec2(atan(vOp228.x, vOp228.z) * uF228b.x, vOp228.y * uF228b.y);
        float w8 = fwidth(s8.x);
        float a8 = 1.0 - smoothstep(uF228b.z, uF228b.w, w8);
        float n8 = f8n(s8 + vec2(0.0, f8n(vec2(s8.x * 0.37, 3.0)) * 2.0)) * 0.7 + f8n(s8 * vec2(2.3, 1.6) + 7.0) * 0.3;
        diffuseColor.rgb *= 1.0 + uF228a.y * (n8 - 0.5) * 2.0 * a8;
      }
      #ifdef L228_UNDER
        diffuseColor.rgb *= uF228u.y; // (the undercoat: deeper in, darker)
      #endif`,
  normal: `
      #ifdef L228_UNDER
        normal = normalize(vSh228);
      #else
        normal = normalize(mix(normal, normalize(vSh228), uF228a.x));
      #endif`,
  light: `
      { // LOOK228 fur light
        float nv8 = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float rim8 = pow(1.0 - nv8, 3.0);
        reflectedLight.directSpecular *= uF228a.z;
        reflectedLight.indirectSpecular *= uF228a.z;
        reflectedLight.directDiffuse *= 1.0 + uF228a.w * rim8;
        reflectedLight.indirectDiffuse *= 1.0 + uF228c.x;
      }`,
});
export function peltMean228(px, dark = 0.1) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  let r = 0, g = 0, b = 0, n = 0;
  const L = px ? Math.floor(px.length / 4) : 0, d = num(dark, 0.1);
  for (let i = 0; i < L; i++) {
    const R = px[i * 4] / 255, G = px[i * 4 + 1] / 255, B = px[i * 4 + 2] / 255;
    if (!Number.isFinite(R + G + B) || 0.3 * R + 0.59 * G + 0.11 * B < d) continue;
    r += lin(R); g += lin(G); b += lin(B); n++;
  }
  return n ? [r / n, g / n, b / n] : null;
}
function imageMean(img) {
  try {
    if (!img || typeof document === 'undefined') return null;
    const S = 64, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    if (!cx) return null;
    cx.drawImage(img, 0, 0, S, S);
    return peltMean228(cx.getImageData(0, 0, S, S).data, 0.1);
  } catch (e) { return null; }
}
function furMaterial(m, THREE) {
  if (!m || m.userData.look228 || !m.isMeshStandardMaterial) return null;
  const F = LOOK228.fur;
  m.userData.look228 = true;
  const mean = imageMean(m.map && m.map.image);
  m.userData.look228Mean = mean;
  const uMean = { value: new THREE.Vector3(...(mean || [0.1, 0.1, 0.1])) }, uOwn = mean ? null : { value: new THREE.Vector4(0, 0, 0, 0) };
  const under = m.clone();
  under.name = m.name + ' Under228';
  if (m.normalScale) m.normalScale.multiplyScalar(clamp(num(F.nmap, 1), 0, 2));
  for (const t of [m.map, m.normalMap]) if (t) { t.anisotropy = Math.max(t.anisotropy || 1, num(F.aniso, 8)); t.needsUpdate = true; }
  const G = furFragGLSL();
  for (const [mat, isUnder] of [[m, false], [under, true]]) {
    const orig = mat.onBeforeCompile;
    const ownKey = Object.prototype.hasOwnProperty.call(mat, 'customProgramCacheKey') ? mat.customProgramCacheKey : null;
    if (isUnder) { mat.normalMap = null; mat.defines = { ...(mat.defines || {}), L228_UNDER: '' }; }
    mat.onBeforeCompile = function (sh, r) {
      if (orig) orig.call(this, sh, r);
      if (sh.vertexShader.indexOf('#include <begin_vertex>') < 0 || sh.fragmentShader.indexOf('#include <normal_fragment_maps>') < 0) return;
      for (const k of ['uF228a', 'uF228b', 'uF228c', 'uF228u']) sh.uniforms[k] = LOOK228_U[k];
      sh.uniforms.uF228m = uMean;
      if (uOwn) sh.uniforms.uF228c = { get value() { const c = LOOK228_U.uF228c.value; return uOwn.value.set(c.x, c.y, 0, 0); } };
      sh.vertexShader = 'attribute vec3 aShell228; varying vec3 vSh228; varying vec3 vOp228; uniform vec4 uF228u;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef L228_UNDER
          transformed -= aShell228 * uF228u.x;
        #endif
        vSh228 = normalize(normalMatrix * aShell228); vOp228 = position;`);
      sh.fragmentShader = G.head + sh.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>' + G.map)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + G.normal)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + G.light);
    };
    mat.customProgramCacheKey = function () { return (ownKey ? ownKey.call(this) : String(orig)) + (isUnder ? '|fur228u' : '|fur228'); };
    mat.needsUpdate = true;
  }
  m.userData.look228Under = under;
  return m;
}
export function look228Fur(THREE, root) {
  if (!LOOK228.on || !THREE || !root || typeof root.traverse !== 'function') return 0;
  const names = Array.isArray(LOOK228.fur.mats) ? LOOK228.fur.mats : [];
  const found = [];
  root.traverse((o) => {
    if (o.isMesh && o.geometry && o.material && !Array.isArray(o.material) && names.includes(o.material.name) && !o.userData.look228) found.push(o);
  });
  let n = 0;
  for (const o of found) {
    const g = o.geometry, P = g.attributes && g.attributes.position, N = g.attributes && g.attributes.normal;
    if (!P || !N || P.count !== N.count) continue;
    if (!g.attributes.aShell228) {
      const c = P.count, p = new Float32Array(c * 3), q = new Float32Array(c * 3);
      for (let i = 0; i < c; i++) {
        p[i * 3] = P.getX(i); p[i * 3 + 1] = P.getY(i); p[i * 3 + 2] = P.getZ(i);
        q[i * 3] = N.getX(i); q[i * 3 + 1] = N.getY(i); q[i * 3 + 2] = N.getZ(i);
      }
      g.setAttribute('aShell228', new THREE.BufferAttribute(shellNormals228(p, q, LOOK228.fur.radius), 3));
    }
    furMaterial(o.material, THREE);
    o.userData.look228 = true;
    const U = o.material.userData.look228Under;
    if (U && num(LOOK228.fur.inset, 0) > 0) {
      const u = new THREE.Mesh(g, U);
      u.name = (o.name || 'pelt') + 'Under228';
      u.castShadow = false; u.receiveShadow = o.receiveShadow; u.frustumCulled = false;
      u.renderOrder = o.renderOrder;
      u.userData.look228 = true;
      o.add(u);
    }
    n++;
  }
  return n;
}
if (typeof window !== 'undefined') window.__look228 = LOOK228;
