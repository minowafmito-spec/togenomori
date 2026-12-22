import * as THREE from 'three';
import { QUALITY } from './quality.js';
import { AREA227, AREA227_RESTS, ravineAt227, ravineFloor227, bowlQ227, RAVINE_LEN227 } from './area227-data.js';
import { A229, tune229, ravineDress229, trickle229, rimDepth229, logAway229, offViper229 } from './area229-data.js';
export { A229, offViper229 };
const LOW = QUALITY.level === 'low';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const stat = { cards: {}, ravine: null, rim: null, ground: false, ms: 0, low: LOW };
export function ground229(mesh, trickle = trickle229()) {
  if (!A229.on || !mesh || !mesh.geometry) return false;
  const geo = mesh.geometry, pos = geo.attributes.position, n = pos.count;
  const a = new Float32Array(n * 4), hA = new Float32Array(n);
  const RV = AREA227.ravine, L = AREA227.lair, lp = AREA227.pools.find((p) => p.id === 'lair'), Lr = A229.lair, S = A229.ravine.seep;
  const cells = new Map();
  for (const t of trickle || []) { const k = Math.floor(t[0] / 2) + ',' + Math.floor(t[1] / 2); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(t); }
  const RQ = { d: 0, s: 0 };
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const rv = ravineAt227(x, z, RQ), d = rv.d, s = rv.s;
    const kR = (1 - sstep(RV.hw + RV.run + 0.6, RV.hw + RV.run + 2.4, d)) * (1 - sstep(RAVINE_LEN227 - 3, RAVINE_LEN227 + 1.5, s));
    const hf = y - ravineFloor227(s);
    let damp = sstep(RV.hw - 1.4, RV.hw - 0.1, d) * (1 - sstep(1.2, 4.5, hf)) * 0.75;
    let td = 9;
    const ci = Math.floor(x / 2), cj = Math.floor(z / 2);
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const c = cells.get((ci + u) + ',' + (cj + v)); if (c) for (const t of c) td = Math.min(td, Math.hypot(x - t[0], z - t[1]) - t[2]); }
    damp = Math.max(damp, 1 - sstep(0.1, A229.ravine.trickle.damp, td));
    const c0 = ravinePt(s), side = -(Math.sign((x - c0.x) * c0.tz - (z - c0.z) * c0.tx) || 1);
    if (side === S.side) damp = Math.max(damp, Math.exp(-(((s - S.s) / S.w) ** 2)) * sstep(RV.hw - 0.3, RV.hw + 0.6, d) * (1 - sstep(6, 11, hf)));
    const dl = Math.hypot(x - L.c[0], z - L.c[1]), lair = 1 - sstep(L.r * 0.85, L.r + 3, dl);
    const dp = lp ? Math.hypot(x - lp.x, z - lp.z) - lp.r : 99, kill = 1 - sstep(Lr.crust * 0.6, Lr.crust, dp);
    a[i * 4] = clamp(fin(kR), 0, 1); a[i * 4 + 1] = clamp(fin(damp * kR), 0, 1); a[i * 4 + 2] = clamp(fin(lair), 0, 1); a[i * 4 + 3] = clamp(fin(kill), 0, 1);
    hA[i] = clamp(fin(hf, 20), -5, 40);
  }
  geo.setAttribute('aR9', new THREE.BufferAttribute(a, 4));
  geo.setAttribute('aR9h', new THREE.BufferAttribute(hA, 1));
  patchGround229(mesh.material);
  stat.ground = true;
  return true;
}
const RP = { x: 0, z: 0, tx: 0, tz: 1 };
function ravinePt(s) {
  const P = AREA227.ravine.pts;
  let acc = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const ex = P[i + 1][0] - P[i][0], ez = P[i + 1][1] - P[i][1], l = Math.hypot(ex, ez);
    if (acc + l >= s || i === P.length - 2) { const u = clamp((s - acc) / l, 0, 1); RP.x = P[i][0] + ex * u; RP.z = P[i][1] + ez * u; RP.tx = ex / l; RP.tz = ez / l; return RP; }
    acc += l;
  }
  return RP;
}
const RAVINE_GLSL = `
  // AREA229 the ravine: bedded rock on the walls, cobbles and grit on the floor, damp and moss at the feet; the lair
  {
    float rv = clamp(vR9.x, 0.0, 1.0), dpm = clamp(vR9.y, 0.0, 1.0), lr = clamp(vR9.z, 0.0, 1.0);
    float hf = vR9h;
    if (rv > 0.002) {
      float wl = rkW * rv, fl = (1.0 - rkW) * rv;
      // the beds: of uneven thickness (0.3-2 m), warped and dipping a little; hard ones stand out as broken ledges, the
      // soft ones between recessed, darker, crumbling
      float al = wp.x * 0.62 + wp.z * 0.78;
      float yb = wp.y + (n228(wp.xz * 0.07 + 4.0) - 0.5) * 2.6 + (n228(wp.xz * 0.31 + 9.0) - 0.5) * 0.5 + (wp.x * 0.05 - wp.z * 0.035);
      float bed = yb * 1.25 + 0.55 * sin(yb * 0.41 + 1.0) + 0.3 * sin(yb * 1.37 + 2.0);
      float bi = floor(bed), bf = fract(bed);
      float bh = h228(vec2(bi, 3.1)), bh2 = h228(vec2(bi, 8.7)), hard = step(0.35, bh);
      vec3 tone = mix(vec3(1.0, 0.97, 0.92), vec3(0.74, 0.72, 0.7), h228(vec2(bi, 1.7)));
      tone = mix(tone, vec3(1.12, 1.0, 0.82), step(0.8, bh2) * 0.7);
      tone *= mix(0.78, 1.0, hard);
      float run = smoothstep(0.25, 0.5, n228(vec2(al * 0.22, bi * 1.7)));
      float lip = smoothstep(0.88, 0.98, bf) * hard * run;
      float under = (1.0 - smoothstep(0.0, 0.14, bf)) * h228(vec2(bi - 1.0, 3.1)) * run;
      // the joints: near vertical cracks, offset bed to bed, only some of them
      float jx = al * 0.85 + h228(vec2(bi, 5.3)) * 3.0 + (n228(wp.xz * 0.7 + bi) - 0.5) * 0.3;
      float jt = abs(fract(jx) - 0.5);
      float crack = (1.0 - smoothstep(0.012, 0.04, jt)) * step(0.4, h228(vec2(bi, floor(jx))));
      // each block between the joints its own shade (the face broken into blocks), fine laminae through the beds
      float blk = h228(vec2(bi * 1.3, floor(jx) + 0.5));
      float lam = smoothstep(0.42, 0.5, abs(fract(yb * 3.3 + n228(wp.xz * 0.5) * 0.6) - 0.5)) * smoothstep(0.3, 0.6, n228(vec2(al * 0.5, yb * 2.0)));
      vec3 wc = rk * tone * (1.0 - 0.45 * under) * (1.0 + 0.18 * lip) * (1.0 - 0.55 * crack) * (0.84 + 0.3 * blk) * (1.0 - 0.22 * lam);
      wc *= 0.82 + 0.36 * n228(vec2(al, wp.y * 2.5) * 1.3);
      // (the photo again at 3x: its grain and small fractures, where the 0.17 m^-1 projection alone read as plaster)
      vec3 rd = texture2D(uA8R, vec2(al, wp.y) * 0.53 + bi * 0.37).rgb;
      wc *= 0.55 + 0.9 * dot(rd, vec3(0.333)) / max(0.05, dot(rk, vec3(0.333)) + 0.05) * 0.5;
      // lichen high, moss low and on the ledges in the damp, wet dark streaks down from the ledges
      float lich = smoothstep(0.62, 0.85, n228(wp.xz * 1.3 + wp.y * 0.9)) * smoothstep(5.0, 9.0, hf) * 0.35;
      wc = mix(wc, vec3(0.2, 0.21, 0.17), lich);
      float mk = clamp(lip * 0.6 * (1.0 - smoothstep(2.0, 6.0, hf)) + (1.0 - smoothstep(0.2, 2.2, hf)) * 0.6 + dpm * 0.5, 0.0, 1.0) * smoothstep(0.45, 0.75, n228(wp.xz * 0.9 + wp.y * 0.6 + 2.0) + dpm * 0.25);
      wc = mix(wc, vec3(0.036, 0.046, 0.02) * (0.8 + 0.5 * n4), mk * 0.6);
      float streak = smoothstep(0.55, 0.85, n228(vec2((wp.x - wp.z) * 2.2, wp.y * 0.18 + 2.0))) * (1.0 - smoothstep(2.0, 9.0, hf));
      float wetW = clamp(streak * 0.45 + dpm, 0.0, 1.0);
      wc = mix(wc, wc * vec3(0.45, 0.44, 0.42), wetW * 0.7);
      soil = mix(soil, wc, wl);
      // the floor: cobbles in grit (a cell noise: one stone per cell, its own tone, a lit crown, a dark gap round it)
      if (fl > 0.002) {
        // (the cells warped, the stones of mixed size and shape, a little lighter than the grit, a shade round each;
        // far off they fade to their mean)
        vec2 cp = wp.xz * 4.2 + vec2(n228(wp.xz * 1.3), n228(wp.zx * 1.3 + 5.0)) * 0.9, ci = floor(cp), cf = fract(cp);
        float d1 = 9.0; vec2 idc = ci;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          vec2 g = vec2(float(i), float(j)), o = vec2(h228(ci + g), h228(ci + g + 17.3));
          vec2 dv = g + o * 0.85 + 0.075 - cf; dv.x *= 0.75 + 0.5 * h228(ci + g + 4.1); float dd = dot(dv, dv);
          if (dd < d1) { d1 = dd; idc = ci + g; }
        }
        d1 = sqrt(d1);
        float hs = h228(idc + 3.3), rr = 0.18 + 0.3 * hs * hs;
        float stone = (1.0 - smoothstep(rr * 0.6, rr, d1)) * step(0.4, h228(idc + 6.6));
        float gap = smoothstep(rr * 0.85, rr * 1.15, d1) * (1.0 - smoothstep(rr * 1.15, rr * 1.7, d1));
        float fw = 1.0 - smoothstep(0.12, 0.35, fwidth(cp.x) + fwidth(cp.y));
        vec3 stc = mix(vec3(0.125, 0.12, 0.11), vec3(0.092, 0.088, 0.08), h228(idc + 1.9)) * (0.9 + 0.2 * (1.0 - d1 / rr));
        stc *= 0.6 + 0.8 * dot(texture2D(uA8R, wp.xz * 0.9 + idc * 0.13).rgb, vec3(0.333)) / max(0.08, dot(rk, vec3(0.333)) + 0.04) * 0.5;
        stc *= mix(vec3(1.0), vec3(1.1, 1.02, 0.86), step(0.8, h228(idc + 9.1)));
        vec3 grit = vec3(0.078, 0.071, 0.06) * (0.75 + 0.5 * n4) * (0.8 + 0.4 * ph.r);
        vec3 fc = mix(grit * (1.0 - 0.3 * gap * fw), stc, stone * 0.85 * fw);
        fc = mix(fc, (grit + stc) * 0.5, (1.0 - fw) * 0.5);
        // the trodden way up its middle: the stones pressed in, earthier
        fc = mix(fc, mix(fc, soil, 0.55), smoothstep(0.2, 0.6, path) * 0.6);
        // damp at the feet and by the trickle, moss in the gaps there
        fc = mix(fc, fc * vec3(0.5, 0.49, 0.46), dpm * 0.8);
        float fm = smoothstep(0.25, 0.75, dpm + (n2 - 0.5) * 0.5) * (1.0 - stone * 0.6);
        fc = mix(fc, vec3(0.034, 0.045, 0.018) * (0.75 + 0.5 * n4), fm * 0.7);
        soil = mix(soil, fc, fl);
        r9w = max(r9w, fl); r9v = mix(0.9, 0.5, dpm) - stone * (1.0 - dpm) * 0.05;
      }
      r9w = max(r9w, wl); if (wl > fl) r9v = mix(0.9, 0.32, wetW * 0.8);
      // the bump: each bed's lip faces up, the shade under it down, the joints in
      g9 += vec3(0.0, (lip * 0.6 - under * 0.45) * wl, 0.0);
    }
    if (lr > 0.002) {
      // the lair: dark trodden peat, straw and the toad's slime-dark patches through it, matte
      vec3 peat = vec3(0.046, 0.04, 0.031) * (0.75 + 0.5 * n5) * (0.8 + 0.4 * ph.r);
      peat = mix(peat, vec3(0.062, 0.055, 0.036), smoothstep(0.6, 0.85, n2) * 0.6);
      peat = mix(peat, vec3(0.04, 0.05, 0.022), smoothstep(0.55, 0.8, n3 + (n4 - 0.5) * 0.3) * 0.5);
      float lk = lr * (1.0 - rkW) * (1.0 - smoothstep(0.3, 0.7, path) * 0.5);
      soil = mix(soil, mix(soil * ${A229.lair.dark.toFixed(3)}, peat, 0.7), lk);
      r9w = max(r9w, lk); r9v = mix(r9v, ${A229.lair.rough.toFixed(3)}, lk);
    }
  }
`;
const SUL_GLSL = `
  // AREA229 the crust by the lair's pool taken off (the pale crescent), its stain halved
  sul *= 1.0 - clamp(vR9.w, 0.0, 1.0); stain *= 1.0 - 0.5 * clamp(vR9.w, 0.0, 1.0);
`;
export function patchGround229(mat) {
  if (!mat || mat.userData.a229) return false;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev.call(mat, sh, r);
    const v0 = sh.vertexShader, f0 = sh.fragmentShader;
    sh.vertexShader = v0
      .replace('#include <common>', '#include <common>\nattribute vec4 aR9;\nattribute float aR9h;\nvarying vec4 vR9;\nvarying float vR9h;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvR9 = aR9;\nvR9h = aR9h;');
    let f = f0
      .replace('#include <common>', '#include <common>\nvarying vec4 vR9;\nvarying float vR9h;\nfloat r9w = 0.0; float r9v = 0.9; vec3 g9 = vec3(0.0);')
      .replace('  float stain = clamp(vT8.x, 0.0, 1.0), mt = clamp(vT8.y, 0.0, 1.0);', '  float stain = clamp(vT8.x, 0.0, 1.0), mt = clamp(vT8.y, 0.0, 1.0);' + SUL_GLSL)
      .replace('  diffuseColor.rgb *= soil;', RAVINE_GLSL + '  diffuseColor.rgb *= soil;')
      .replace('roughnessFactor = r228;', 'roughnessFactor = mix(r228, r9v, clamp(r9w, 0.0, 1.0));')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (dot(g9, g9) > 0.0) normal = normalize(normal + (viewMatrix * vec4(g9, 0.0)).xyz * 0.8);');
    if (!/vR9h = aR9h/.test(sh.vertexShader) || !/AREA229 the ravine/.test(f) || !/AREA229 the crust/.test(f) || !/r9v, clamp/.test(f) || !/g9, 0\.0/.test(f)) { sh.vertexShader = v0; sh.fragmentShader = f0; stat.groundPatch = false; return; }
    sh.fragmentShader = f; stat.groundPatch = true;
  };
  mat.customProgramCacheKey = () => 'area229-ground';
  mat.userData.a229 = true;
  mat.needsUpdate = true;
  return true;
}
export const CARD379 = {
  on: !(typeof location !== 'undefined' && /[?&]card379=0\b/.test(location.search)),
  gain: {
    'Pine Needles': [0.24, 0.25, 0.18, 0.13], 'Bark Pine': [0.64, 0.85, 0.95], 'Birch Leaves': [0.18, 0.18, 0.24], 'Bark Birch': [1.04, 0.86, 0.94],
    'Broad Leaves': [0.17, 0.2, 0.14], 'Bark Broadleaf': [0.84, 0.87, 0.96], 'Beech Leaves': [0.24, 0.2, 0.46], 'Bark Beech': [1.28, 1.12, 1.1],
    'Sapling Leaves': [0.79, 0.58, 1.6], 'Bark Sapling': [0.71, 0.62, 0.84], 'Snag Wood': [1.07, 0.87, 0.73],
  },
  sun: {
    PineFar: [1.5, 6.3, 0.116, 0.96], BirchFar: [1.2, 9.0, 0.164, 0.6], BroadleafFar: [1.57, 5.4, 0.237, 0.98], BeechFar: [1.7, 6.4, 0.182, 0.62],
    SaplingFar: [1.09, 3.7, 0.3, 2.5], DeadSnagFar: [1, 0, 0.44, 1], other: [1.3, 6, 0.2, 0.9],
  },
  lobe: { lit: 2.2, dark: 1.1, least: 0.15, leaf: [1.04, 1.24], split: [0.98, 1.3], rise: [0.423, 0.391], side: 0.967, most: 6, cut: [0.14, 0.42], far: [50, 160], edge: [0.06, 0.3] },
};
const f9 = (v) => Number(v).toFixed(3);
let smp9 = -1;
function samples9(renderer) {
  if (smp9 >= 0) return smp9;
  const prev = renderer.getRenderTarget();
  try { const gl = renderer.getContext(); renderer.setRenderTarget(null); smp9 = (gl.getContextAttributes() || {}).antialias === true ? gl.getParameter(gl.SAMPLES) || 0 : 0; } catch (e) { smp9 = 0; } finally { renderer.setRenderTarget(prev); }
  return smp9;
}
const GLA379 = (n, pm) => { const c = pm ? new THREE.Color(0, 0, 0) : new THREE.Color(0x1b2216), L = CARD379.lobe; return `{ // CARD379 a point's own colour, and how much of it is covered
  float a9 = diffuseColor.a;
  diffuseColor.rgb = max((diffuseColor.rgb - (1.0 - a9) * diffuse * vec3(${c.r.toFixed(5)}, ${c.g.toFixed(5)}, ${c.b.toFixed(5)})) / max(a9, 0.06), vec3(0.0));
  float lfA9 = smoothstep(${f9(L.leaf[0])}, ${f9(L.leaf[1])}, diffuseColor.g / max(diffuseColor.r, 0.0001));
  vec3 fn9 = cross(dFdx(vViewPosition), dFdy(vViewPosition)); // (the plate's own facing: its normals are the light's, straight up)
  a9 *= smoothstep(${f9(L.edge[0])}, ${f9(L.edge[1])}, abs(dot(fn9, normalize(vViewPosition))) / max(length(fn9), 1e-7));
  float n9 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float far9 = smoothstep(${f9(L.far[0])}, ${f9(L.far[1])}, length(vViewPosition)); // (far off: nothing under cut[0], whole from cut[1])
  a9 = clamp((a9 - ${f9(L.cut[0])} * far9) / (1.0 - ${f9(1 - (L.cut[1] - L.cut[0]))} * far9), 0.0, 1.0);
#ifdef ALPHA_TO_COVERAGE
  float cv9 = floor(a9 * ${Math.max(1, n).toFixed(1)} + n9) / ${Math.max(1, n).toFixed(1)}; // (the step between two counts of samples taken by the pattern: the share kept on the whole)
  if (cv9 <= 0.0) discard;
  diffuseColor.a = cv9;
#else
  if (mix(step(0.5, a9), a9, lfA9) <= n9) discard;
  diffuseColor.a = 1.0;
#endif
}
`; };
const GL379 = () => `#if NUM_DIR_LIGHTS > 0
{ // CARD379 the sun's light by the side the card is seen from
  float vl9 = dot(geometryViewDir, directionalLights[0].direction);
  float up9 = max(dot(geometryNormal, directionalLights[0].direction), 0.02);
  float lf9 = smoothstep(${f9(CARD379.lobe.leaf[0])}, ${f9(CARD379.lobe.leaf[1])}, diffuseColor.g / max(diffuseColor.r, 0.0001));
  float bk9 = uC379.z * min(${f9(CARD379.lobe.side)} * sqrt(max(1.0 - up9 * up9, 0.0)) / up9, ${f9(CARD379.lobe.most)}) * (vl9 > 0.0 ? 1.0 + ${f9(CARD379.lobe.lit)} * vl9 : max(${f9(CARD379.lobe.least)}, 1.0 + ${f9(CARD379.lobe.dark)} * vl9));
  float gl9 = uC379.x * min((${f9(CARD379.lobe.rise[0])} + ${f9(CARD379.lobe.rise[1])} * up9) / up9, ${f9(CARD379.lobe.most)}) * (1.0 + uC379.y * pow(clamp(-vl9, 0.0, 1.0), uC379.w));
  reflectedLight.directDiffuse *= mix(bk9, gl9, lf9);
}
#endif
`;
const CARDS = new Map();
function bakeCard(renderer, node, name) {
  if (!renderer || !node) return null;
  if (CARDS.has(name)) return CARDS.get(name);
  const c = node.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
  const mats = [];
  let cal9 = false;
  c.traverse((o) => {
    if (!o.isMesh) return;
    const src = [o.material].flat()[0] || {};
    const m = new THREE.MeshBasicMaterial({ map: src.map || null, color: src.color ? src.color.clone() : new THREE.Color(1, 1, 1), alphaTest: Math.max(0.3, src.alphaTest || 0), side: THREE.DoubleSide, toneMapped: false, vertexColors: !!src.vertexColors, fog: false });
    const k9 = CARD379.on ? CARD379.gain[src.name] : null; if (k9) {
      m.color.r *= k9[0]; m.color.g *= k9[1]; m.color.b *= k9[2]; cal9 = true;
      const leaf9 = /Leaves|Needles/.test(src.name), sp9 = CARD379.lobe.split, most9 = k9[3] > 0 ? k9[3] * (0.2126 * k9[0] + 0.7152 * k9[1] + 0.0722 * k9[2]) : 0;
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', (most9 ? `diffuseColor.rgb *= min(1.0, ${most9.toFixed(5)} / max(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0001));\n` : '') + (leaf9 ? `diffuseColor.g = max(diffuseColor.g, diffuseColor.r * ${f9(sp9[1])});` : `diffuseColor.g = min(diffuseColor.g, diffuseColor.r * ${f9(sp9[0])});`) + '\n#include <alphatest_fragment>'); };
      m.customProgramCacheKey = () => 'card379-' + (leaf9 ? 'leaf' : 'bark') + (most9 ? most9.toFixed(5) : '');
    }
    o.material = m; mats.push(m);
  });
  c.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(c);
  if (bb.isEmpty() || !Number.isFinite(bb.max.y - bb.min.y)) return null;
  const hw = Math.max(0.05, Math.abs(bb.min.x), Math.abs(bb.max.x), Math.abs(bb.min.z), Math.abs(bb.max.z)), h = Math.max(0.05, bb.max.y - Math.min(0, bb.min.y));
  const y0 = Math.min(0, bb.min.y), H = 256, W = Math.max(32, Math.min(256, Math.round(H * hw * 2 / h / 16) * 16));
  const rt = new THREE.WebGLRenderTarget(W, H, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  rt.texture.colorSpace = THREE.SRGBColorSpace; rt.texture.name = 'Area229 Card ' + name;
  const sc = new THREE.Scene(); sc.add(c);
  const cam = new THREE.OrthographicCamera(-hw, hw, y0 + h, y0, 0.1, hw * 6 + 10);
  cam.position.set(0, 0, hw * 3 + 2); cam.lookAt(0, 0, 0); cam.position.y = 0; cam.updateMatrixWorld(true);
  const prevRT = renderer.getRenderTarget(), prevAuto = renderer.autoClear, prevCC = renderer.getClearColor(new THREE.Color()), prevCA = renderer.getClearAlpha(), prevSM = renderer.shadowMap.autoUpdate;
  try {
    renderer.shadowMap.autoUpdate = false; renderer.autoClear = false;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x1b2216, 0); renderer.clear(true, true, false);
    renderer.render(sc, cam);
  } catch (e) { console.warn('[area229] card ' + name + ' not baked: ' + (e && e.message)); return null; }
  finally { renderer.setRenderTarget(prevRT); renderer.setClearColor(prevCC, prevCA); renderer.autoClear = prevAuto; renderer.shadowMap.autoUpdate = prevSM; }
  for (const m of mats) m.dispose();
  const w = hw, q = [];
  const pos = [], uv = [], nrm = [], idx = [];
  const quad = (ax, az) => {
    const b = pos.length / 3;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const t = u * 2 - 1; pos.push(ax * t * w, y0 + v * h, az * t * w); uv.push(u, v); nrm.push(0, 1, 0); }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2);
  };
  quad(1, 0); quad(0, 1); void q;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  const tint = /Sedge|Sasa/.test(name) ? new THREE.Color(0.46, 0.48, 0.4) : new THREE.Color(0.78, 0.8, 0.76);
  const mat = new THREE.MeshStandardMaterial({ map: rt.texture, alphaTest: 0.42, roughness: 0.92, metalness: 0, color: tint });
  mat.name = 'Area229 Card ' + name;
  const fade340 = B340.on && /Far$/.test(name) && !/Sedge|Sasa/.test(name);
  const s9 = cal9 ? CARD379.sun[name.split('#')[0]] || CARD379.sun.other : null;
  const n9 = !s9 ? 0 : QUALITY.level === 'high' && !QUALITY.mid338 ? 4 : QUALITY.phone === true ? samples9(renderer) : 0;
  if (n9 > 1) mat.alphaToCoverage = true;
  const pm9 = !s9 || (renderer.getContext().getContextAttributes() || {}).premultipliedAlpha !== false;
  mat.onBeforeCompile = (sh) => {
    const f0 = sh.fragmentShader;
    sh.fragmentShader = f0.replace('#include <alphatest_fragment>', 'diffuseColor.a = clamp(diffuseColor.a * 1.5, 0.0, 1.0);\n' + (fade340 ? B340.fadeGL : '') + '#include <alphatest_fragment>');
    if (!s9) return;
    const f = f0.replace('#include <common>', '#include <common>\nuniform vec4 uC379;').replace('#include <alphatest_fragment>', GLA379(n9, pm9) + (fade340 ? B340.fadeGL : '')).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + GL379())
      .replace('vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;', 'vec3 totalSpecular = vec3(0.0);');
    if (!/uniform vec4 uC379/.test(f) || !/uC379\.x \*/.test(f) || !/totalSpecular = vec3\(0\.0\)/.test(f) || !/float a9 = /.test(f) || !/vec3 fn9 = /.test(f) || !/float far9 = /.test(f)) { stat.card379 = false; return; }
    sh.fragmentShader = f; sh.uniforms.uC379 = { value: new THREE.Vector4(s9[0], s9[1], s9[2], s9[3] || 1) }; stat.card379 = true;
  };
  mat.customProgramCacheKey = () => 'area229-card' + (fade340 ? '-f340' : '') + (s9 ? '-c379' + (n9 > 1 ? '-' + n9 : '') : '');
  if (s9) stat.card379n = n9;
  const card = { geo: g, mat, rt, w: hw * 2, h, name };
  CARDS.set(name, card);
  stat.cards[name] = [W, H, +(hw * 2).toFixed(2), +h.toFixed(2)];
  return card;
}
const B340 = { on: !(typeof location !== 'undefined' && /[?&]bug340=0\b/.test(location.search)), cell: 24, near: [22, 34], cardD: [56, 78], r: 0.2, fade: [24, 38], n: { trees: 0, cols: 0 } };
B340.fadeGL = `{ float f340 = smoothstep(${B340.fade[0].toFixed(1)}, ${B340.fade[1].toFixed(1)}, length(vViewPosition)); if (f340 < 0.999 && f340 < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; }\n`; 
export const card340 = (renderer, node, name) => bakeCard(renderer, node, name);
export const cardMesh340 = (card, list, cx, cy, cz, name) => cardMesh(card, list, cx, cy, cz, name);
const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(), E3 = new THREE.Euler();
function cardMesh(card, list, cx = 0, cy = 0, cz = 0, name = 'Area229 Cards') {
  if (!card || !list.length) return null;
  const im = new THREE.InstancedMesh(card.geo, card.mat, list.length);
  im.name = name; im.castShadow = false; im.receiveShadow = false;
  list.forEach((p, i) => {
    E3.set(0, fin(p[3]), 0); Q4.setFromEuler(E3);
    const s = fin(p[4], 1);
    M4.compose(P3.set(fin(p[0]) - cx, fin(p[1]) - cy, fin(p[2]) - cz), Q4, S3.set(s, s * fin(p[7], 1), s));
    im.setMatrixAt(i, M4);
  });
  im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
  return im;
}
export function hooks229(d) {
  if (!A229.on) return {};
  const part = (name) => (d.src228 && d.src228.getObjectByName(name)) || (d.assets.trees && d.assets.trees.getObjectByName(name)) || (d.assets.props && d.assets.props.getObjectByName(name)) || null;
  return {
    tune: (name, list, o) => tune229(name.replace(/^Area228 /, ''), list, o, LOW),
    cardLevel: (cardName, list, cx, cy, cz, name) => {
      const card = bakeCard(d.renderer, part(cardName), cardName);
      const im = cardMesh(card, list, cx, cy, cz, 'Area229 Card ' + name);
      if (!im) return null;
      const g = new THREE.Group(); g.add(im); return g;
    },
    logAway: logAway229,
  };
}
function trickleMesh(pts, ground, timeU) {
  if (!pts || pts.length < 3) return null;
  const T = A229.ravine.trickle, pos = [], uv = [], cw = [], nrm = [], idx = [];
  let v = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const tx = q[0] - o[0], tz = q[1] - o[1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
    if (i) v += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    const gc = fin(ground(p[0], p[1]), 0);
    let w = T.damp;
    for (let k = 0; k < 6; k++) {
      const up = Math.max(fin(ground(p[0] + nx * w, p[1] + nz * w), gc), fin(ground(p[0] - nx * w, p[1] - nz * w), gc)) - gc;
      if (up <= 0.18) break;
      w *= 0.7;
    }
    for (const s of [-1, 1]) {
      const x = p[0] + nx * w * s, z = p[1] + nz * w * s;
      pos.push(x, Math.min(fin(ground(x, z), gc), gc + 0.18) + 0.035, z); uv.push(s < 0 ? 0 : 1, v); cw.push(clamp(p[2] / w, 0.05, 0.9)); nrm.push(0, 1, 0);
    }
    if (i < pts.length - 1) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aCw', new THREE.Float32BufferAttribute(cw, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  mat.name = 'Area229 Trickle';
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT9 = timeU;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aCw;\nvarying float vCw;\nvarying vec2 vUv9;\nvarying vec3 vWp9;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCw = aCw; vUv9 = uv; vWp9 = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uT9;\nvarying float vCw;\nvarying vec2 vUv9;\nvarying vec3 vWp9;\nfloat r9t = 0.5; float c9 = 0.0;' + `
float h229(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n229(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h229(i), h229(i + vec2(1.0, 0.0)), u.x), mix(h229(i + vec2(0.0, 1.0)), h229(i + vec2(1.0, 1.0)), u.x), u.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
{
  float ac = abs(vUv9.x - 0.5) * 2.0, cw = vCw * (0.8 + 0.4 * n229(vec2(vUv9.y * 0.7, 3.0)));
  c9 = 1.0 - smoothstep(cw * 0.7, cw, ac);
  float damp = (1.0 - smoothstep(cw, 1.0, ac + (n229(vWp9.xz * 1.6) - 0.5) * 0.35)) * (0.55 + 0.25 * n229(vWp9.xz * 0.6));
  vec3 mudC = vec3(0.03, 0.027, 0.02) * (0.8 + 0.4 * n229(vWp9.xz * 3.0));
  vec3 wat = vec3(0.012, 0.016, 0.014);
  diffuseColor.rgb = mix(mudC, wat, c9);
  diffuseColor.a = max(c9 * 0.9, damp * 0.6);
  r9t = mix(0.42, 0.05, c9);
}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = r9t;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  float t = uT9, v = vUv9.y;
  vec2 g = vec2(sin(v * 7.0 + t * 4.2 + sin(vUv9.x * 9.0) * 1.3), cos(v * 4.1 + t * 3.1 + vUv9.x * 5.0)) * 0.22
         + vec2(sin(v * 19.0 + t * 7.5), cos(v * 15.0 - vUv9.x * 11.0 + t * 6.0)) * 0.08;
  normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz * c9);
}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  float fr9 = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
  float gl9 = smoothstep(0.55, 0.9, n229(vec2(vUv9.x * 6.0, vUv9.y * 2.2 - uT9 * 1.6)));
#ifdef USE_FOG
  vec3 sky9 = fogColor;
#else
  vec3 sky9 = vec3(0.5, 0.55, 0.6);
#endif
  totalEmissiveRadiance += sky9 * c9 * (0.05 + 0.45 * fr9 + 0.25 * gl9);
}`);
  };
  mat.customProgramCacheKey = () => 'area229-trickle';
  const m = new THREE.Mesh(g, mat);
  m.name = 'Area229 Trickle'; m.receiveShadow = true; m.renderOrder = 1;
  return m;
}
export const FIRE229 = { n: 36, r: 0.26, h: [0.5, 1.05], size: [0.32, 0.6], glow: 1.8 };
function fire229(root, x, z, y, timeU) {
  if (!Number.isFinite(x + y + z)) return null;
  const F = FIRE229, P = [], Q = [];
  let s = 2290;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < F.n; i++) { const a = r() * 6.2832, rr = Math.sqrt(r()) * F.r; P.push(x + Math.cos(a) * rr, y + 0.08, z + Math.sin(a) * rr); Q.push(r(), 1.1 + r() * 1.3, F.h[0] + r() * (F.h[1] - F.h[0]) * (1 - rr / F.r * 0.6), F.size[0] + r() * (F.size[1] - F.size[0])); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 4));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y + 0.5, z), 1.5);
  const mat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uPx: { value: 600 } }]),
    vertexShader: `
uniform float uT; uniform float uPx;
attribute vec4 aQ;
varying float vU; varying float vS;
#include <common>
#include <fog_pars_vertex>
void main() {
  float t = fract(aQ.x + uT * aQ.y);
  vec3 p = position;
  p.y += t * aQ.z;
  p.x += sin(uT * 7.0 + aQ.x * 31.0) * 0.04 * t; p.z += cos(uT * 6.3 + aQ.x * 17.0) * 0.04 * t;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = clamp(aQ.w * (1.0 - 0.7 * t) * uPx / max(0.3, -mvPosition.z), 1.0, 300.0);
  vU = t; vS = aQ.x * 13.0;
  #include <fog_vertex>
}`,
    fragmentShader: `
varying float vU; varying float vS;
#include <common>
#include <fog_pars_fragment>
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  c.x *= 1.35 + vU * 0.8; c.y = c.y * 0.85 - 0.1;
  float r = dot(c, c);
  if (r > 1.0) discard;
  float a = (1.0 - r) * (1.0 - r) * smoothstep(0.0, 0.12, vU) * (1.0 - smoothstep(0.45, 1.0, vU));
  vec3 col = mix(vec3(1.0, 0.82, 0.45), vec3(1.0, 0.36, 0.06), smoothstep(0.1, 0.6, vU));
  col = mix(col, vec3(0.55, 0.12, 0.03), smoothstep(0.6, 1.0, vU));
  gl_FragColor = vec4(col * a * 1.6, a);
  #include <fog_fragment>
}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
  });
  mat.name = 'Area229 Fire';
  const pts = new THREE.Points(g, mat); pts.name = 'Area229 Fire'; pts.renderOrder = 5;
  const dg = new THREE.CircleGeometry(F.glow, 24); dg.rotateX(-Math.PI / 2);
  const gm = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: timeU }]),
    vertexShader: `varying vec2 vP;\n#include <common>\n#include <fog_pars_vertex>\nvoid main() { vP = position.xz; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `uniform float uT; varying vec2 vP;\n#include <common>\n#include <fog_pars_fragment>\nvoid main() { float d = length(vP) / ${F.glow.toFixed(2)}; float f = 0.85 + 0.1 * sin(uT * 9.0) + 0.05 * sin(uT * 23.0 + 1.3); float a = pow(max(0.0, 1.0 - d), 2.0) * 0.55 * f; gl_FragColor = vec4(vec3(1.0, 0.42, 0.12) * a, a);\n#include <fog_fragment>\n}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  });
  gm.name = 'Area229 Fire Glow';
  const disc = new THREE.Mesh(dg, gm); disc.name = 'Area229 Fire Glow'; disc.position.set(x, y + 0.04, z); disc.renderOrder = 3;
  root.add(pts); root.add(disc);
  return { pts, mat, disc };
}
let FIRE = null;
export function tick229(t, pxScale) {
  if (!FIRE || !Number.isFinite(t)) return;
  FIRE.mat.uniforms.uT.value = t % 1000;
  if (Number.isFinite(pxScale) && pxScale > 0) FIRE.mat.uniforms.uPx.value = pxScale;
}
export const B342 = { on: !(typeof location !== 'undefined' && /[?&]bug342=0\b/.test(location.search)),
  slab: [-6.35, 2.8, 340.55, 2.5, 0.85, 0.1, 0.1, 0.95], rock: [-5.5, 2.22, 339.5, 0.9, 1.3, 0.08, -0.06, 1], rock2: [-7.15, 1.61, 334.95, 1.9, 1.15, 0.06, 0.1, 1], scree: [-4.75, 2.88, 340.3, 0.4, 0.95], tall: { slab: 0.76, rock: 1.06, rock2: 1.06 } };
export function dress229(d) {
  if (!A229.on) return null;
  const t0 = performance.now();
  const { root, assets, ground, addCol, keep } = d;
  const P = (name) => (assets.props && assets.props.getObjectByName(name)) || null;
  const Tr = (name) => (assets.trees && assets.trees.getObjectByName(name)) || null;
  const meshesOf = (node) => {
    if (!node) return [];
    node.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert(), out = [];
    node.traverse((o) => { if (o.isMesh) out.push({ geo: o.geometry, mat: o.material, local: new THREE.Matrix4().copy(inv).multiply(o.matrixWorld) }); });
    return out;
  };
  let meshes = 0;
  function scatter(name, near, far, list, o = {}) {
    if (!list.length || !near.length) return 0;
    const cell = o.cell || 24, cells = new Map();
    for (const p of list) { const k = Math.floor(p[0] / cell) + ',' + Math.floor(p[2] / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
    for (const L of cells.values()) {
      let cx = 0, cy = 0, cz = 0;
      for (const p of L) { cx += p[0]; cy += p[1]; cz += p[2]; }
      cx /= L.length; cy /= L.length; cz /= L.length;
      const lod = new THREE.LOD(); lod.name = 'Area229 ' + name; lod.position.set(cx, cy, cz);
      const level = (parts) => {
        const g = new THREE.Group();
        for (const m of parts) {
          const im = new THREE.InstancedMesh(m.geo, m.mat, L.length);
          im.name = 'Area229 ' + name; im.castShadow = !!o.shadow; im.receiveShadow = true;
          L.forEach((p, i) => {
            E3.set(p[5] || 0, p[3], p[6] || 0); Q4.setFromEuler(E3);
            M4.compose(P3.set(p[0] - cx, p[1] - cy, p[2] - cz), Q4, S3.set(p[4], p[4] * (p[7] || 1), p[4]));
            im.setMatrixAt(i, M4.multiply(m.local));
          });
          im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
          g.add(im); meshes++;
        }
        return g;
      };
      lod.addLevel(level(near), 0);
      if (far && far.length && o.near > 0) lod.addLevel(level(far), o.near);
      if (o.card && o.cardD > 0) { const im = cardMesh(o.card, L, cx, cy, cz, 'Area229 Card ' + name); if (im) { const g = new THREE.Group(); g.add(im); lod.addLevel(g, o.cardD); } }
      if (o.cut > 0) lod.addLevel(new THREE.Object3D(), o.cut);
      root.add(lod);
    }
    return list.length;
  }
  const rs = { scree: 0, blocks: 0, ferns: 0, logs: 0, trickle: 0, cols: 0 };
  {
    const R = ravineDress229(ground, LOW);
    const blocksA = R.blocks.filter((p, i) => i % 2 === 0), blocksB = R.blocks.filter((p, i) => i % 2 === 1);
    if (B342.on) { blocksA.push(B342.slab); blocksB.push(B342.rock, B342.rock2); R.scree.push(B342.scree); for (const k of ['slab', 'rock', 'rock2']) { const p = B342[k]; addCol(p[0], p[2], 0.75 * p[4], { rock: true, top: p[1] + B342.tall[k] * p[4] * p[7] }); rs.cols++; } }
    rs.scree = scatter('Scree', meshesOf(P('Stones')), meshesOf(P('StonesFar')), R.scree, { near: LOW ? 12 : 22, cut: LOW ? 45 : 70, cell: LOW ? 30 : 24 });
    rs.blocks = scatter('Block', meshesOf(P('BoulderSlab')), meshesOf(P('BoulderSlabFar')), blocksA, { near: LOW ? 16 : 30, cell: LOW ? 40 : 30, shadow: !LOW })
      + scatter('BlockB', meshesOf(P('Rock')), meshesOf(P('RockFar')), blocksB, { near: LOW ? 16 : 30, cell: LOW ? 40 : 30, shadow: !LOW });
    rs.ferns = scatter('Fern', meshesOf(P('Fern')), meshesOf(P('FernFar')), R.ferns, { near: LOW ? 9 : 16, cut: LOW ? 34 : 55, cell: 20 });
    rs.logs = scatter('Log', meshesOf(P('FallenLog')), meshesOf(P('FallenLogFar')), R.logs, { near: LOW ? 18 : 30, cell: 40, shadow: true });
    for (const c of R.cols) { addCol(c[0], c[1], c[2], { rock: true }); rs.cols++; }
    for (const p of R.logs) keep(p[0], p[2], 2.2);
    const tp = trickle229();
    const tm = trickleMesh(tp, ground, d.timeU);
    if (tm) { root.add(tm); rs.trickle = tp.length; }
    d.trickle = tp;
  }
  stat.ravine = rs;
  {
    const D = rimDepth229(ground, LOW);
    const pine = bakeCard(d.renderer, Tr('PineFar'), 'PineFar'), birch = bakeCard(d.renderer, Tr('BirchFar'), 'BirchFar');
    const r2p = D.row2.filter((p) => p[5] === 0), r2b = D.row2.filter((p) => p[5] === 1);
    const up340 = (L) => (B340.on ? L.map((p) => [p[0], p[1], p[2], p[3], p[4]]) : L);
    let n3 = 0;
    if (!LOW) {
      n3 = scatter('Row2Pine', meshesOf(Tr('PineFar')), [], up340(r2p), { cell: 48, card: pine, cardD: 75 })
        + scatter('Row2Birch', meshesOf(Tr('BirchFar')), [], up340(r2b), { cell: 48, card: birch, cardD: 75 });
    }
    const cp = D.cards.filter((p) => p[5] === 0).concat(LOW ? r2p : []), cb = D.cards.filter((p) => p[5] === 1).concat(LOW ? r2b : []);
    if (B340.on && (Tr('Pine') || Tr('PineFar'))) {
      const nd = LOW ? B340.near[0] : B340.near[1], cd = LOW ? B340.cardD[0] : B340.cardD[1];
      B340.n.trees = scatter('Rim340 Pine', meshesOf(Tr('Pine') || Tr('PineFar')), meshesOf(Tr('PineFar')), up340(cp), { cell: B340.cell, near: nd, card: pine, cardD: cd, shadow: !LOW })
        + scatter('Rim340 Birch', meshesOf(Tr('Birch') || Tr('BirchFar')), meshesOf(Tr('BirchFar')), up340(cb), { cell: B340.cell, near: nd, card: birch, cardD: cd, shadow: !LOW });
      for (const p of cp.concat(cb)) if (addCol(p[0], p[2], B340.r * p[4])) B340.n.cols++;
      stat.rim = { row2: n3, cards: 0, trees340: B340.n.trees, cols340: B340.n.cols };
    } else {
    const a = cardMesh(pine, cp, 0, 0, 0, 'Area229 Rim Cards Pine'), b = cardMesh(birch, cb, 0, 0, 0, 'Area229 Rim Cards Birch');
    if (a) root.add(a);
    if (b) root.add(b);
    stat.rim = { row2: n3, cards: (a ? cp.length : 0) + (b ? cb.length : 0) };
    }
  }
  { const R0 = AREA227_RESTS[0]; if (R0) { FIRE = fire229(root, R0.at[0], R0.at[1], fin(ground(R0.at[0], R0.at[1]), AREA227.bowl.floor), d.timeU); stat.fire = !!FIRE; } }
  stat.meshes = meshes;
  stat.ms = Math.round(performance.now() - t0);
  return { stat };
}
export function info229() { return { on: A229.on, low: LOW, ...stat }; }
if (typeof window !== 'undefined' && A229.on) window.__area229 = { info: info229, cards: CARDS };
export const bowlQ229 = bowlQ227;
