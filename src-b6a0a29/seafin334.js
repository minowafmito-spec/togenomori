import { SEA } from './outer297.js';
import { gnoise, vnoise, rnd, clamp, lerp, sstep } from './outer297-hash.js';
import { NORTH349 } from './north349.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const SEED = 334;
const F4 = (v) => { const s = String(+v.toFixed(4)); return /[.e]/.test(s) ? s : s + '.0'; };
export const SEAFIN334 = {
  on: !/[?&]seafin334=0\b/.test(Q),
  head: {
    E: [129, 177], fe: [12, 11],
    zf: [86, 95], zt: [124, 132],
    foot: 103.6,
    bay: { cell: 17, m: 3.0, turn: 0.3 }, jag: [0.8, 0.21],
    cleft: { cell: 13.5, p: 0.85, m: [3.4, 5.4], hw: [2.3, 3.6], cone: 2.6 },
    talus: [2.1, 6.2, 0.74, 1.6],
    ledge: [[0.31, 0.1, 5.0, 0.045, 0.56], [0.66, 0.12, 3.8, 0.05, 0.44]],
    riser: [2.1, 3.3],
    rough: [0.45, 0.3],
    brink: [1.3, 3.4],
    top: 130, base: 95,
    keep: [[123, 100, 5, 11], [163, 124.5, 5, 10]],
    way: [7.5, 13],
    fall: { gap: 2.4, p: 0.9, out: 1.5, kinds: [['RockC', 0.22, 1.05, 1.75], ['Boulder', 0.26, 1.1, 2.1], ['Outcrop', 0.12, 0.9, 1.35], ['Slab', 0.16, 0.95, 1.5], ['RockA', 0.24, 0.75, 1.3]],
      small: [['RockB', 0.5, 0.55, 0.95], ['Rock', 0.5, 0.45, 0.8]] },
  },
};
const H9 = SEAFIN334.head;
const PL = new Float64Array(8);
function clefts334(E) {
  const C = H9.cleft, c = Math.floor(E / C.cell);
  let back = 0, cone = 0;
  for (let i = c - 1; i <= c + 1; i++) {
    if (rnd(SEED, 21, i, 0) > C.p) continue;
    const at = (i + 0.5 + (rnd(SEED, 22, i, 0) - 0.5) * 0.55) * C.cell, hw = lerp(C.hw[0], C.hw[1], rnd(SEED, 23, i, 0)), d = Math.abs(E - at);
    const v = sstep(0, 1, 1 - d / hw), k = sstep(0, 1, 1 - d / (hw * C.cone));
    back = Math.max(back, lerp(C.m[0], C.m[1], rnd(SEED, 24, i, 0)) * Math.pow(v, 0.7)); cone = Math.max(cone, k);
  }
  PL[6] = back; PL[7] = cone;
}
export function plan334(E) {
  const B = H9.bay, t = E / B.cell, i = Math.floor(t), f = t - i;
  const front = lerp(rnd(SEED, 1, i, 0), rnd(SEED, 1, i + 1, 0), sstep(1 - B.turn, 1, f)) * 2 - 1;
  clefts334(E);
  const back = PL[6], cone = PL[7], cl = back / H9.cleft.m[1];
  PL[0] = H9.foot + B.m * front + back + H9.jag[0] * gnoise(SEED, 4, E * H9.jag[1], 3.3);
  PL[1] = lerp(H9.talus[0], H9.talus[1], clamp(cone * (0.75 + 0.25 * vnoise(SEED, 3, E * 0.08, 1.5)), 0, 1)) + 0.5 * vnoise(SEED, 2, E * 0.13, 0.5);
  PL[2] = cl;
  const L1 = H9.ledge[0], L2 = H9.ledge[1];
  PL[3] = L1[0] + L1[1] * gnoise(SEED, 5, E * 0.04, 1.1) + 0.07 * gnoise(SEED, 15, E * 0.13, 1.3);
  PL[4] = L1[2] * sstep(1 - L1[4], 1.12 - L1[4], vnoise(SEED, 7, E * L1[3], 0.5)) * (0.65 + 0.35 * vnoise(SEED, 17, E * 0.11, 0.5)) * (1 - sstep(0.1, 0.5, cl));
  PL[5] = L2[0] + L2[1] * gnoise(SEED, 6, E * 0.04, 4.4) + 0.06 * gnoise(SEED, 16, E * 0.13, 4.7);
  PL[6] = L2[2] * sstep(1 - L2[4], 1.12 - L2[4], vnoise(SEED, 8, E * L2[3], 2.5)) * (0.65 + 0.35 * vnoise(SEED, 18, E * 0.11, 2.5)) * (1 - sstep(0.1, 0.5, cl));
  return PL;
}
function zone334(E, z, wayD) {
  const A = H9.E, F = H9.fe;
  let w = sstep(A[0], A[0] + F[0], E) * (1 - sstep(A[1] - F[1], A[1], E)) * sstep(H9.zf[0], H9.zf[1], z) * (1 - sstep(H9.zt[0], H9.zt[1], z));
  if (!(w > 0)) return 0;
  for (let i = 0; i < H9.keep.length; i++) { const k = H9.keep[i]; w *= sstep(k[2], k[3], Math.hypot(E - k[0], z - k[1])); }
  if (w > 0 && wayD) w *= sstep(H9.way[0], H9.way[1], wayD(E, z));
  return w;
}
const talusL = (hF, hB) => H9.talus[3] * Math.max(0.5, hF - hB) / H9.talus[2];
const footH = (hB) => Math.max(hB + 0.6, SEA + PL[1]);
function face334(E, z, hB, hT, out) {
  const hF = footH(hB), u = z - PL[0];
  if (u < 0) {
    const k = Math.max(0, 1 + u / talusL(hF, hB));
    if (out) { out[0] = u; out[1] = k; out[2] = 0; }
    return hB + (hF - hB) * Math.pow(k, H9.talus[3]);
  }
  if (out) { out[0] = u; out[1] = 1; out[2] = H9.brink[1]; }
  const w1 = PL[4], w2 = PL[6], k1 = 0.09 * w1, k2 = 0.09 * w2, Hf = hT - hF - H9.brink[0] - k1 - k2;
  if (!(Hf > 1)) return Math.max(hF, hT - H9.brink[0] * Math.max(0, 1 - u / H9.brink[1]) ** 2);
  const R = H9.riser, g1 = lerp(R[0], R[1], vnoise(SEED, 9, E * 0.09, 0.5)), g2 = lerp(R[0], R[1], vnoise(SEED, 10, E * 0.09, 1.5)), g3 = lerp(R[0], R[1], vnoise(SEED, 11, E * 0.09, 2.5));
  const knob = H9.rough[0] * gnoise(SEED, 12, E * H9.rough[1], z * H9.rough[1]);
  const a1 = PL[3] * Hf, a2 = (PL[5] - PL[3]) * Hf, a3 = (1 - PL[5]) * Hf;
  if (out) out[2] = a1 / g1 + w1 + a2 / g2 + w2 + a3 / g3 + H9.brink[1];
  let x = a1 / g1;
  if (u < x) return hF + u * g1 + knob * u / x;
  let h = hF + a1;
  if (u < x + w1) return h + k1 * (u - x) / w1;
  x += w1; h += k1;
  if (u < x + a2 / g2) return h + (u - x) * g2 + knob;
  x += a2 / g2; h += a2;
  if (u < x + w2) return h + k2 * (u - x) / w2;
  x += w2; h += k2;
  if (u < x + a3 / g3) return h + (u - x) * g3 + knob;
  x += a3 / g3;
  const s = Math.min(1, (u - x) / H9.brink[1]);
  return hT - H9.brink[0] * (1 - s) * (1 - s);
}
const FO = [0, 0, 0];
export function head334(E, z, bare0, wayD) {
  const h0 = bare0(E, z);
  if (!SEAFIN334.on) return h0;
  const w = zone334(E, z, wayD);
  if (!(w > 0)) return h0;
  plan334(E);
  return lerp(h0, face334(E, z, bare0(E, H9.base), bare0(E, H9.top), null), w);
}
export function headMat334(E, z, bare0, wayD, n = 0) {
  if (!SEAFIN334.on) return 0;
  const w = zone334(E, z, wayD);
  if (!(w > 0.05)) return 0;
  plan334(E);
  face334(E, z, bare0(E, H9.base), bare0(E, H9.top), FO);
  const j = 0.12 * gnoise(SEED, 13, E * 0.4, z * 0.4), s = w * sstep(0.02, 0.3, FO[1] + j) * (1 - sstep(0.4, 1.4, FO[0] + 4 * j));
  if (s > 0.5 + 0.2 * n) return 1;
  return w > 0.15 && FO[0] > 0 && FO[0] < FO[2] + 1 ? 2 : 0;
}
let FALL = null;
export function fall334(hAt, bare0, wayD) {
  if (!SEAFIN334.on) return [];
  if (FALL) return FALL;
  const F = H9.fall, out = [];
  const pick = (L, v) => { let s = v * L.reduce((a, k) => a + k[1], 0); for (const k of L) { if (s < k[1]) return k; s -= k[1]; } return L[L.length - 1]; };
  for (let i = 0, E = H9.E[0] + 5; E < H9.E[1] - 4; i++, E += F.gap) {
    const r = (k) => rnd(SEED, 40 + k, i, 0);
    const e = E + (r(1) - 0.5) * F.gap;
    plan334(e);
    const cone = PL[7];
    if (r(0) > F.p * (0.4 + 0.75 * cone)) continue;
    const hB = bare0(e, H9.base), Lt = talusL(footH(hB), hB), far = 0.05 + F.out * Math.pow(r(2), 1.6);
    const z = PL[0] - Lt * far - 0.5, x = -e;
    if (zone334(e, z, wayD) < 0.6 || !(hAt(x, z) > SEA - 0.5)) continue;
    const kind = pick(F.kinds, r(3)), big = clamp(0.25 + 0.45 * cone + 0.5 * (1 - Math.min(1, far)) * r(4), 0, 1), sc = lerp(kind[2], kind[3], big);
    out.push({ kind: kind[0], x, z, scale: sc });
    for (let k = 0; k < 2; k++) {
      if (r(5 + k) > big * 0.8) continue;
      const a = 3.6 + 2.2 * r(7 + k) + k * 1.4, d = sc * (1.5 + 0.9 * r(9 + k)), q = pick(F.small, r(11 + k));
      const sx = x - Math.cos(a) * d, sz = z + Math.sin(a) * d;
      if (zone334(-sx, sz, wayD) < 0.6 || !(hAt(sx, sz) > SEA - 0.5)) continue;
      out.push({ kind: q[0], x: sx, z: sz, scale: lerp(q[2], q[3], r(13 + k)) });
    }
  }
  FALL = out;
  return out;
}
export function fallReset334() { FALL = null; }
export const STONE334_GL = `
vec3 tap334(vec2 uv, float l, vec2 dx, vec2 dy, float m) {
  float ia = floor(l), f = fract(l), ra = 0.2 + ia * 1.9635, rb = ra + 1.9635, ca = cos(ra), sa = sin(ra), cb = cos(rb), sb = sin(rb);
  vec2 oa = fract(sin(vec2(3.1, 7.7) * ia + vec2(0.37, 0.81)) * 173.1), ob = fract(sin(vec2(3.1, 7.7) * (ia + 1.0) + vec2(0.37, 0.81)) * 173.1);
  mat2 Ra = mat2(ca, sa, -sa, ca), Rb = mat2(cb, sb, -sb, cb);
  vec3 a = textureGrad(uS297, Ra * uv + oa, Ra * dx, Ra * dy).rgb, b = textureGrad(uS297, Rb * uv + ob, Rb * dx, Rb * dy).rgb;
  return mix(a, b, smoothstep(0.38, 0.62, f - 0.3 * dot(a - b, vec3(0.2126, 0.7152, 0.0722)) / m));
}
vec3 stone334(vec2 p, vec2 pr, float sel, vec2 dpx, vec2 dpy, vec2 drx, vec2 dry) {
  float m = max(dot(uMS297, vec3(0.2126, 0.7152, 0.0722)), 1e-3);
  float k1 = n281(p * 0.45 + 41.0), k2 = n281(pr * 1.1 + 17.0);
  vec3 t = mix(tap334(p * 0.52, k1 * 4.0, dpx * 0.52, dpy * 0.52, m), tap334(pr * 1.03 + 0.37, k2 * 5.0 + 3.5, drx * 1.03, dry * 1.03, m), sel);
  // (warmer and cooler, lighter and darker stones in drifts of some metres)
  return t * mix(vec3(0.93, 0.98, 1.05), vec3(1.07, 1.01, 0.93), n281(p * 0.045 + 3.3)) * (0.9 + 0.2 * n281(p * 0.19 + 9.1));
}
`;
export const STONE334_USE = `    vec2 dP334 = dFdx(p), dQ334 = dFdy(p), dR334 = dFdx(pr), dS334 = dFdy(pr); vec3 tS = vec3(1.0);
    if (stK > 0.002) tS = stone334(p, pr, smoothstep(0.4, 0.6, n9 * 0.65 + n2 * 0.35), dP334, dQ334, dR334, dS334) / uMS297;`;
export const HORIZON334 = { white: [-60, -150], sub: [1.5, 6.0], mean: 0.2, hand: [0.7, 0.93], deep: [0.58, 0.69, 0.77], under: 2, cut: 1, mark: 1 / 1024, sea: [0.45, 0.9] };
export const FAR334_U = { uFar334: { value: 620 }, uSky334: { value: { x: 0, y: SEA, z: 0, w: 0 } } };
const H3 = HORIZON334;
export const HORIZON334_GL = {
  decl: '\nuniform float uFar334;',
  cut: (B) => `  // SEAFIN334 the far sheet under the lattice's edges: cut where the lattice is drawn over it
  if (vF297 > ${F4(H3.mark * 0.4)} && vWp297.x > ${F4(B.x0 + H3.cut)}${NORTH349.on ? ` && vWp297.x < ${F4(B.x1 - H3.cut)}` : ''} && vWp297.z > ${F4(B.z0 + H3.cut)} && vWp297.z < ${F4(B.z1 - H3.cut)}) discard;
`,
  band: (dE) => `smoothstep(${F4(H3.white[1])}, ${F4(H3.white[0])}, ${dE})`,
  share: (capL, fw) => `mix(0.1 + 0.3 * smoothstep(0.45, 0.7, ${capL}), ${F4(H3.mean)}, smoothstep(${F4(H3.sub[0])}, ${F4(H3.sub[1])}, ${fw}))`,
  fog: () => `#ifdef USE_FOG
  { // SEAFIN334 the far sea handed over to the dome's own colour under the horizon by the lens's far plane
    float k334 = smoothstep(uFar334 * ${F4(H3.hand[0])}, uFar334 * ${F4(H3.hand[1])}, vFogDepth);
    if (k334 > 0.0) {
      vec3 f334 = fogColor;
#ifdef TONE_MAPPING
      f334 = sRGBTransferEOTF(vec4(f334, 1.0)).rgb; // (to the screen: the fog's colour came encoded; the dome's is linear)
#endif
      f334 = fogGrade(f334, vFogDirW) * vec3(${H3.deep.map(F4).join(', ')});
#ifdef TONE_MAPPING
      f334 = toneMapping(f334);
#endif
      gl_FragColor = vec4(mix(gl_FragColor.rgb, linearToOutputTexel(vec4(f334, 1.0)).rgb, k334), mix(gl_FragColor.a, 1.0, k334));
    }
  }
#endif
`,
};
export const SKY334_GL = `float sk334 = 0.0;
        if (uSky334.x > 0.001 && !isSky && uUnder330 < 0.5) {
          float wy334 = (uCam334 * vec4(viewPos(vUv, -dist), 1.0)).y;
          sk334 = uSky334.x * smoothstep(uFar * ${F4(H3.hand[0])}, uFar * ${F4(H3.hand[1])}, dist) * (1.0 - smoothstep(${F4(H3.sea[0])}, ${F4(H3.sea[1])}, abs(wy334 - uSky334.y)));
          skyPx = max(skyPx, sk334 * uSky49.x);
        }`;
export const NET334 = { near: [5, 20], e: 0.14, knee: 0.3, keep: 0.15, lift: 0.12 };
export function under334(gl, low) {
  if (!SEAFIN334.on || !low || typeof gl !== 'string') return gl;
  const N = NET334, A = '    float b = min(1.0, z * 0.5);', B = ', fogFar, mix(0.2, 0.44, b), 0.1 + 0.02 * z + 0.012 * r);', C = ' * (w * 0.97 - 1.0);';
  if (gl.split(A).length !== 2 || gl.split(B).length !== 2 || gl.split(C).length !== 2) return gl;
  return gl.replace(A, `    float b = min(1.0, z * 0.5), k334 = 1.0 - smoothstep(${F4(N.near[0])}, ${F4(N.near[1])}, r); // SEAFIN334 near the lens, on low: softer`)
    .replace(B, `, fogFar, mix(0.2, 0.44, b), 0.1 + 0.02 * z + 0.012 * r + ${F4(N.e)} * k334);
    float g334 = w * 0.97 - 1.0; g334 = (g334 > 0.0 ? g334 / (1.0 + ${F4(N.knee)} * k334 * g334) : g334) * (1.0 - ${F4(N.keep)} * k334) + ${F4(N.lift)} * k334;`)
    .replace(C, ' * g334;');
}
