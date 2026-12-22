import * as THREE from 'three';
import { WIDE281 } from './wide281.js';
import { DESERT291, mesaU291, hollowD291, rock291, wadiZ291, wadiHalf291, scatter291, drifts292, feet350 } from './desert291.js';
import { CUT350 } from './cut350.js';
import { DESERT292 } from './desert292.js';
import { DESERT287 } from './desert287-data.js';
import { U287 } from './wide281-view.js';
import { FACE354 } from './face354.js';
import { SUN357, SUN357_GL } from './sun357.js';
import { RIPPLE358 } from './ripple358.js';
import { chips347 } from './stack347.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
export const ROCK292 = {
  soft: 0xc2936a, hard: 0xa57450, pale: 0xd5b68e, seam: 0x6a4636, cap: 0x7a4f38, varnish: 0x553c2f, dust: 0xc9a274, crest: 0xe0c69c,
  stone: [0x94684a, 0xc0946a, 0xdcc19c], sand: 0xc8a071, ground: 0.2,
  scree: { perM: 0.42, scale: [0.22, 0.6], seed: 29201 },
};
export const ROCK300 = {
  on: !(typeof location !== 'undefined' && /[?&]rock300=0\b/.test(location.search)), bounce: 0.9,
  soft: [0.29, 0.183, 0.112], hard: [0.18, 0.103, 0.064], pale: [0.4, 0.283, 0.19], cap: [0.112, 0.068, 0.048], varnish: [0.062, 0.04, 0.031], dust: [0.4, 0.268, 0.16],
};
export const U300 = { uR300: { value: null }, uMR300: { value: new THREE.Vector3(0.2, 0.17, 0.12) }, uK300: { value: 0 } };
{ const d = new THREE.DataTexture(new Uint8Array([122, 112, 96, 255]), 1, 1); d.colorSpace = THREE.SRGBColorSpace; d.needsUpdate = true; U300.uR300.value = d; }
export const STONE305 = { on: ROCK300.on && !(typeof location !== 'undefined' && /[?&]stone305=0\b/.test(location.search)), bump: 0.18, photo: 0.8 };
const held305 = (v) => ({ src: { value: v }, get value() { return this.src.value; } });
if (STONE305.on) Object.assign(U300, { uS300: held305(U300.uR300.value), uMS300: held305(new THREE.Vector3(0.2, 0.17, 0.12)), uKS300: { value: 0 } });
export function rockPhoto300(U) {
  if (!ROCK300.on || !U || !U.found || !U.found.rock || !U.uR297 || !U.uMR297) return false;
  U300.uR300.value = U.uR297.value; U300.uMR300.value.copy(U.uMR297.value); U300.uK300.value = 1;
  if (STONE305.on && U.uS297 && U.uMS297) { U300.uS300.src = U.uS297; U300.uMS300.src = U.uMS297; U300.uKS300.value = 1; }
  return true;
}
const DECL300 = `
uniform sampler2D uR300; uniform vec3 uMR300; uniform float uK300; float face300 = 0.0;${STONE305.on ? '\nuniform sampler2D uS300; uniform vec3 uMS300; uniform float uKS300;' : ''}
vec3 rk300(vec3 w, vec2 pw, float s, vec2 o) { return texture2D(uR300, vec2(w.z, w.y * 2.0) * s + o).rgb * pw.x + texture2D(uR300, vec2(w.x, w.y * 2.0) * s + o + 0.37).rgb * pw.y; }
float rh300(vec3 w, vec2 pw, float s, vec2 o) { return dot(texture2D(uR300, vec2(w.z, w.y * 2.0) * s + o, 2.6).rgb * pw.x + texture2D(uR300, vec2(w.x, w.y * 2.0) * s + o + 0.37, 2.6).rgb * pw.y, vec3(0.2126, 0.7152, 0.0722)); }`;
const FACE300 = `
float fh300(vec3 w, vec2 pw, float dip, float o1, float fine) {
  float y = w.y + dip;
  return rh300(vec3(w.x, y, w.z), pw, 0.12, vec2(0.11 + o1, 0.07)) / dot(uMR300, vec3(0.2126, 0.7152, 0.0722)) * 0.11
    + smoothstep(0.42, 0.56, n281(vec2(y * 0.42, 3.7))) * 0.16 + n281(vec2(y * 1.9, 9.1)) * 0.08 * fine + 0.3 * n281(w.xz * 0.8 + y * 0.12) + 1.7 * n281(w.xz * 0.24 + y * 0.05 + 5.0);
}
`;
const wall300 = (R = ROCK300) => `
      // ROCK300 the face by the photo
      if (uK300 > 0.5 && fc > 0.004) {
        vec3 w = vWp281, N = normalize(vNw281);
        vec2 pw = abs(N.xz); pw *= pw; pw *= pw;
        // (WALL302 the wall's smooth normal picks the plane, but never one the face itself runs along: the photo lay in
        // long streaks on the sides of the notches)
${CUT350.on ? `        // (CUT350 where the smooth normal looks along the face - the corner of a way down - both planes fell away and each lay
        // in streaks by half: there the face's own normal picks)
        pw *= smoothstep(0.1, 0.4, abs(fN291.xz) / max(length(fN291.xz), 1e-4));
        { vec2 pf = abs(fN291.xz); pf *= pf; pf *= pf; pf += 1e-5; pf /= pf.x + pf.y; float ps = pw.x + pw.y; pw = mix(pf, pw / max(ps, 1e-4), smoothstep(0.02, 0.2, ps)); }` : `        pw = pw * smoothstep(0.1, 0.4, abs(fN291.xz) / max(length(fN291.xz), 1e-4)) + 1e-5; pw /= pw.x + pw.y;`}
${FACE354.on ? `        // (FACE354 the relief turns small pieces this way and that: the photo lies by the face as a whole)
        { vec2 pb = abs(vB354), ff = abs(fN291.xz) / max(length(fN291.xz), 1e-4); pb *= pb; pb *= pb; pb = pb * smoothstep(0.06, 0.3, ff) + 0.02 * ff * ff * ff * ff; pw = mix(pw, pb / max(pb.x + pb.y, 1e-5), clamp(vF354.w * 1.6, 0.0, 1.0)); }
` : ''}        float px7 = length(fwidth(vWp281)), fine = 1.0 - smoothstep(0.12, 0.6, px7);
        float n1 = n281(p * 0.083 + 3.0), n2 = n281(p * 0.31 + 1.7), n3 = n281(p * 1.7 + w.y * 0.7 + 5.0);
        float dip = 2.2 * (n281(p * 0.021) - 0.5) + 0.6 * (n281(p * 0.11 + 4.0) - 0.5), yy = w.y + dip;
        vec3 wd = vec3(w.x, yy, w.z);
        vec3 fa = rk300(wd, pw, 0.12, vec2(0.11, 0.07) + 0.09 * vec2(n1, 0.0)) / uMR300, fb = rk300(wd, pw, 0.033, vec2(0.53, 0.21)) / uMR300;
        // (SOUTH361 a level ledge on a face - the brink's steps - seen from above: the upright photo lay on it drawn out in
        // combed strands. There the photo from above, in the level tops' two turns)
        float up7 = smoothstep(0.55, 0.8, fN291.y);
        { vec3 ua = texture2D(uR300, p * 0.14 + 0.05 * vec2(n281(p * 0.3), n281(p * 0.3 + 5.0))).rgb / uMR300, ub = texture2D(uR300, mat2(0.8, -0.6, 0.6, 0.8) * p * 0.052 + 0.37).rgb / uMR300; fa = mix(fa, ua, up7); fb = mix(fb, ub, up7); }
        float la = dot(fa, vec3(0.2126, 0.7152, 0.0722)), lb = dot(fb, vec3(0.2126, 0.7152, 0.0722));
        // beds: hard and soft ones 1.5 - 4 m thick, thin ones between; pale ones here and there
        float c1 = n281(vec2(yy * 0.42, 3.7)), c2 = n281(vec2(yy * 1.9, 9.1)), cu = n281(vec2((yy + 0.2) * 0.42, 3.7)), cu2 = n281(vec2((yy + 0.14) * 1.9, 9.1));
        float hd = smoothstep(0.42, 0.56, c1), hu = smoothstep(0.42, 0.56, cu);
        vec3 ro = mix(${v3x(R.soft)}, ${v3x(R.hard)}, clamp(hd * 0.75 + 0.35 * (c2 - 0.3), 0.0, 1.0));
${FACE354.on ? `        // (FACE354 the hard beds' colour on the beds that stand out)
        ro = mix(ro, mix(${v3x(R.soft)}, ${v3x(R.hard)}, clamp(0.1 + 0.62 * vF354.y + 0.3 * (c2 - 0.3), 0.0, 1.0)), 0.75 * vF354.w);
` : ''}        ro = mix(ro, ${v3x(R.pale)}, 0.6 * smoothstep(0.6, 0.78, n281(vec2(yy * 0.23, 1.3)) * 0.75 + 0.25 * n281(p * 0.13 + 7.0)));
        ro *= mix(vec3(la * la * 0.45 + la * 0.55), fa, 0.45) * (0.3 + 0.7 * lb) * (0.84 + 0.32 * n2);
        float lg = clamp((hu - hd) * 0.6 + (cu2 - c2) * 0.7 * fine, -0.35, 0.45);
        ro *= 1.0 - lg * 0.8${FACE354.on ? ' * (1.0 - 0.7 * vF354.w)' : ''};
        // joints: blocks 3 - 7 m wide, each bed's own (they stop at a bed's edge), thin and broken
        float bedId = floor(c1 * 5.0);
        vec2 qq = p * 0.19 + 1.1 * vec2(n281(p * 0.09 + 3.0 + bedId), n281(p * 0.09 + 8.0 + bedId)) + bedId * 0.37;
        vec2 qc = floor(qq), qf = fract(qq);
        float qr = h281(qc + 11.7), qd = min(min(qf.x, 1.0 - qf.x), min(qf.y, 1.0 - qf.y)) / 0.19;
        float ql = (1.0 - smoothstep(0.015, 0.015 + px7 * 1.5, qd)) * clamp(0.05 / px7, 0.0, 1.0) * smoothstep(0.42, 0.6, n281(p * 0.5 + yy * 0.4));
        ro *= (1.0 - 0.35 * ql) * (0.9 + 0.2 * qr);
        // varnish: ragged curtains down from the rim, broken by the beds; a pale wash under some ledges
        float vn = smoothstep(0.5, 0.74, n281(p * 0.55 + yy * 0.09 + 1.7) * 0.6 + n281(p * 0.17 + 6.0) * 0.4 + 0.12 * (n3 - 0.5));
        ro = mix(ro, ${v3x(R.varnish)} * (0.7 + 0.6 * la), vn * (0.12 + 0.5 * smoothstep(0.1, 0.95, tW)) * (0.55 + 0.45 * hd));
        // the cap: a hard dark bed with a ragged lower edge, in shade just under it
        float cl = 0.85 + 0.12 * (n2 - 0.5) + 0.05 * (n3 - 0.5), cp = smoothstep(cl - 0.03, cl + 0.03, tW);
        ro = mix(ro, ${v3x(R.cap)} * (0.55 + 0.75 * la), cp * 0.72);
        ro *= 1.0 - 0.3 * smoothstep(cl - 0.14, cl - 0.02, tW) * (1.0 - cp);
        // the foot: dust blown on it, shade where it meets the ground
        ro = mix(ro, ${v3x(R.dust)} * (0.8 + 0.3 * la), 0.6 * (1.0 - smoothstep(0.0, 0.2, tW + (n3 - 0.5) * 0.16)));
        rc = mix(rc, ro, fc);
        face300 = fc * rock;
        float e7 = max(0.16, px7), o7 = 0.09 * n1;
        vec3 T7 = normalize(vec3(-N.z, 0.0, N.x) + vec3(1e-4, 0.0, 0.0)), B7 = cross(N, T7);
        float h0 = fh300(w, pw, dip, o7, fine);
        vec3 g7 = ((fh300(w + T7 * e7, pw, dip, o7, fine) - h0) * T7 + (fh300(w + B7 * e7, pw, dip, o7, fine) - h0) * B7) / e7 * (1.0 - smoothstep(0.3, 1.6, px7));
        g7 *= 0.85 / max(0.85, length(g7));
        nb300 = -g7 * (1.0 - up7)${FACE354.on ? ' * (1.0 - 0.45 * vF354.w)' : ''};
      }`;
const TOP317 = !(typeof location !== 'undefined' && /[?&]top317=0\b/.test(location.search));
const top317 = () => `
      if (uK300 > 0.5 && lv > 0.01) {
        const vec3 L7 = vec3(0.2126, 0.7152, 0.0722); float m7 = dot(uMR300, L7), f7 = 1.0 - smoothstep(0.1, 0.5, px);
        vec2 pa = p * 0.14 + 0.05 * vec2(n281(p * 0.3), n281(p * 0.3 + 5.0)), pb = mat2(0.8, -0.6, 0.6, 0.8) * p * 0.052 + 0.37;
        vec3 ca = texture2D(uR300, pa).rgb / uMR300, cb = texture2D(uR300, pb).rgb / uMR300;
        float l7 = 0.62 * dot(ca, L7) + 0.38 * dot(cb, L7);
        vec3 s7 = mix(${v3x(ROCK300.hard)}, ${v3x(ROCK300.soft)}, 0.3 + 0.5 * n281(p * 0.21 + 3.0));
        s7 = mix(s7, ${v3x(ROCK300.cap)} * 1.3, 0.5 * smoothstep(0.55, 0.8, n281(p * 0.5 + 12.0)));
        s7 *= (0.25 + 0.75 * l7) * mix(vec3(1.0), ca / max(dot(ca, L7), 0.05), 0.35);
        capP = mix(capP, s7 * (1.0 - 0.25 * jt) * (1.0 - 0.16 * rimK), 0.92);
        float e7 = max(0.06, px), h7 = dot(texture2D(uR300, pa, 1.5).rgb, L7) / m7;
        nt300 = -vec3(dot(texture2D(uR300, pa + vec2(e7 * 0.14, 0.0), 1.5).rgb, L7) / m7 - h7, 0.0, dot(texture2D(uR300, pa + vec2(0.0, e7 * 0.14), 1.5).rgb, L7) / m7 - h7) / e7 * 0.05 * f7;
        nt300 *= 0.6 / max(0.6, length(nt300));
      }`;
const v3x = (a) => `vec3(${a.map((v) => v.toFixed(4)).join(', ')})`;
export function sandPatch292(sh, T, v3, lin) {
  const R = ROCK292, vs0 = sh.vertexShader, fs0 = sh.fragmentShader;
  const a = fs0.indexOf('    if (rock > 0.01) {'), endMark = 'face291 = rock * fc;\n    }', b = fs0.indexOf(endMark);
  if (a < 0 || b < a || !vs0.includes('attribute vec4 aLand291;') || !vs0.includes('vLand291 = aLand291;') || !fs0.includes('/*>285B*/')) { console.warn('[desert292] the sand shader has changed: the rock as DESERT291 drew it'); return; }
  const [wx, wz] = WIDE281.wind, slip = DESERT292.dune.slip;
  sh.vertexShader = vs0
    .replace('attribute vec4 aLand291;', 'attribute vec4 aLand291;\nattribute vec4 aR292;\nattribute vec2 aQ292;\nvarying vec4 vR292;\nvarying vec2 vQ292;')
    .replace('vLand291 = aLand291;', 'vLand291 = aLand291;\nvR292 = aR292;\nvQ292 = aQ292;');
  const rockGL = `
    // DESERT292 >>> rock: jointed sandstone
    float sl292 = smoothstep(-0.1, 0.1, vR292.z) * smoothstep(0.03, 0.11, 1.0 - vNw281.y); // (only where the ground itself falls away: no edge drawn across the flat at a face's toe)
    {
      // the dunes' slip faces: smooth slid sand a shade down, faint tongues down the slope
      col = mix(col, col * vec3(0.82, 0.78, 0.74), sl292); // (the ground casts no shadow of its own: the lee face's shade stands in for it)
      col *= 1.0 + sl292 * 0.08 * (n281(vec2(v * 0.55, u * 0.06) + 3.0) - 0.5);
      // shade on the low ground at a wall's foot
      col *= 1.0 - 0.2 * smoothstep(-4.5, -0.3, vR292.w) * (1.0 - smoothstep(-0.3, 0.4, vR292.w)) * smoothstep(0.75, 0.95, fN291.y) * (1.0 - smoothstep(0.3, 0.6, vR292.x));
    }
    float fc292 = smoothstep(0.3, 0.62, 1.0 - fN291.y);
${FACE354.on ? `    fc292 = max(fc292, smoothstep(0.8, 0.97, vF354.z)); // FACE354 a ledge on a face is the face's rock, not the level ground's pale skin
` : ''}    float sK292 = vR292.y * (1.0 - fc292);
    float near350 = ${CUT350.on ? `(1.0 - smoothstep(4.6, 5.9, abs(vR292.w))) * (1.0 - smoothstep(-3.9, -3.4, vR292.z))` : `1.0 - smoothstep(5.0, 5.9, abs(vR292.w))`}; // is a wall near
    if (sK292 > 0.01) {
      // the scree: angular stones of the wall's own beds, dust and sand between them
      // (dust first; stones of three sizes as islands of noise, each lit on its sunward edge, dark on the other)
      float nr292 = 1.0 - smoothstep(0.03, 0.14, px), md292 = 1.0 - smoothstep(0.1, 0.4, px);
      vec3 sc = mix(${v3(lin(R.dust))}, ${v3(lin(R.soft))}, 0.25 + 0.4 * n281(p * 0.4 + 5.0)) * (0.86 + 0.2 * n281(p * 1.3));
      float a1 = n281(p * 1.9 + 2.0), a2 = n281(p * 4.7 + 7.0), a3 = n281(p * 11.0);
      float s1 = smoothstep(0.56, 0.62, a1) * md292, s2 = smoothstep(0.6, 0.66, a2) * nr292, s3 = smoothstep(0.64, 0.7, a3) * nr292;
      vec3 stn = mix(${v3(lin(R.hard))}, ${v3(lin(R.cap))}, n281(p * 0.9 + 9.0)) * (0.8 + 0.3 * n281(p * 3.3));
      float e1 = n281(p * 1.9 + 2.0 + vec2(0.1, 0.04)) - a1, e2 = n281(p * 4.7 + 7.0 + vec2(0.2, 0.08)) - a2;
      sc = mix(sc, stn * (1.0 + 2.2 * e1), s1 * 0.9);
      sc = mix(sc, stn * (1.08 + 1.8 * e2), s2 * 0.85);
      sc = mix(sc, stn * 0.9, s3 * 0.6);
      sc *= 1.0 - 0.16 * (1.0 - md292) * (n281(p * 0.7) - 0.3);
${STONE305.on ? `      if (uKS300 > 0.5) {
        // STONE305 the stones by the photo, two turns of it in patches; sand fills between them and lies over some
        float nS = n281(p * 0.21 + 13.0), nT = n281(p * 0.55 + 3.0);
        vec3 tS = mix(texture2D(uS300, p * 0.34).rgb, texture2D(uS300, mat2(0.8, -0.6, 0.6, 0.8) * p * 0.71 + 0.37).rgb, smoothstep(0.42, 0.58, nS * 0.7 + nT * 0.3)) / uMS300;
        float lS = dot(tS, vec3(0.2126, 0.7152, 0.0722)), cS = smoothstep(0.34, 0.7, nT * 0.5 + n281(p * 0.16 + 21.0) * 0.5 + 0.3 * (lS - 1.0));
        vec3 sS = mix(${v3x(ROCK300.soft)}, ${v3x(ROCK300.hard)}, 0.2 + 0.6 * n281(p * 0.8 + 9.0)) * 1.25 * mix(vec3(lS), tS, 0.3);
        sc = mix(${v3x(ROCK300.dust)} * (0.84 + 0.22 * n281(p * 1.3)) * (0.9 + 0.1 * lS), sS, cS * 0.82);
      }` : ''}
      col = mix(col, sc, sK292 * 0.92);
    }
    // (a wall's face is rock from its foot to its rim, whatever lies on the ground under it)
    rock = max(rock, fc292 * near350);
    if (rock > 0.01) {
      float fc = fc292, lv = 1.0 - fc;
      float tW = clamp(vR292.x > 1.0 ? vR292.x - 1.0 : vR292.x, 0.0, 1.0);
      // the wall read along its own line (vQ292: the same point of the line from a face's foot to its rim, so all of
      // this runs straight up the face): blocks between joints 1.5 - 4.5 m apart, each with its beds offset a
      // little and a shade of its own
      vec2 q = vQ292;
      vec3 tg = normalize(vec3(-vNw281.z, 0.0, vNw281.x) + vec3(1e-4, 0.0, 0.0));
      vec2 qj = q * 0.3 + 0.8 * vec2(n281(q * 0.1 + 3.0), n281(q * 0.1 + 8.0));
      vec2 jc = floor(qj), jf = fract(qj);
      float jr = h281(jc + 5.3), jr2 = h281(jc + 11.7), jd = min(min(jf.x, 1.0 - jf.x), min(jf.y, 1.0 - jf.y)) / 0.3;
      // the beds by height, dipping and pinching along the wall: massive units 2 - 5 m thick with sharp contacts,
      // thin-bedded intervals between some of them, laminae only near
      float y = vWp281.y * (1.0 + 0.1 * (n281(q * 0.045 + 2.0) - 0.5)) + 1.4 * (n281(q * 0.033) - 0.5) + 0.35 * (jr - 0.5);
      float b1 = n281(vec2(y * 0.36, 3.7)), b2 = n281(vec2(y * 2.7, 9.1)), b3 = n281(vec2(y * 11.0, 21.0));
      float thin = smoothstep(0.5, 0.7, n281(vec2(y * 0.19, 7.0) + q * 0.015));
      float hard = smoothstep(0.47, 0.53, b1);
      float bed0 = hard * 0.55 + (b2 - 0.5) * 0.6 * thin;
      vec3 rc = mix(${v3(lin(R.soft))}, ${v3(lin(R.hard))}, hard * 0.85 + 0.15 * b2 * thin);
      rc = mix(rc, ${v3(lin(R.pale))}, 0.55 * smoothstep(0.62, 0.8, n281(vec2(y * 0.17, 1.3))));
      rc *= 1.0 + 0.13 * (b2 - 0.5) * thin;
      rc = mix(rc, ${v3(lin(R.seam))}, 0.55 * (1.0 - smoothstep(0.0, 0.05, abs(b1 - 0.5))) * smoothstep(0.3, 0.6, n281(q * 0.31 + y)));
      rc *= 0.93 + 0.14 * b3 * (1.0 - smoothstep(0.02, 0.1, px));
      // weathering over the beds: broad patches, hollows darker; a grain near
      float wth = n281(q * 0.33 + vec2(y * 0.11, 9.0));
      rc *= 0.8 + 0.34 * wth;
      rc *= 0.95 + 0.1 * n281(q * 5.0 + vec2(y * 5.0, 0.0)) * (1.0 - smoothstep(0.02, 0.08, px));
      // ledges: shade under a hard bed, light on its top edge
      float bedUp = smoothstep(0.47, 0.53, n281(vec2((y + 0.16) * 0.36, 3.7))) * 0.55 + (n281(vec2((y + 0.16) * 2.7, 9.1)) - 0.5) * 0.6 * thin;
      float led = clamp((bedUp - bed0) * 1.6, -0.2, 0.3) * (1.0 - smoothstep(0.15, 0.6, px));
      rc *= 1.0 - fc * led;
      // the cap rock: a hard dark bed along the top with a ragged lower edge, the soft bed under it cut back in shade
      float capL = 0.83 + 0.1 * (n281(q * 0.5 + 4.0) - 0.5) + 0.06 * (jr - 0.5);
      float cap = smoothstep(capL - 0.012, capL + 0.012, tW) * fc;
      rc = mix(rc, ${v3(lin(R.cap))} * (0.8 + 0.32 * n281(q * 1.9 + y)), cap * 0.9);
      rc *= 1.0 - 0.42 * fc * smoothstep(capL - 0.11, capL - 0.012, tW) * (1.0 - smoothstep(capL - 0.012, capL + 0.012, tW));
      // runnels: curtains of varnish hanging from the rim (3 - 6 m wide, narrow streaks in them), single dark
      // streaks, pale wash under the ledges
      float cur = smoothstep(0.42, 0.68, n281(q * 0.21 + 1.7));
      float run = cur * (0.4 + 0.6 * n281(q * 2.3 + vec2(0.0, y * 0.06))) * smoothstep(0.0, 0.55, tW);
      run = max(run, 0.9 * smoothstep(0.66, 0.8, n281(q * 1.3 + 6.3)) * smoothstep(0.2, 0.9, tW));
      rc = mix(rc, ${v3(lin(R.varnish))}, fc * 0.6 * run);
      rc = mix(rc, ${v3(lin(R.pale))}, fc * 0.3 * smoothstep(0.64, 0.82, n281(q * 0.9 + 12.0)) * (1.0 - smoothstep(0.2, 0.8, tW)));
      // the joints between the blocks: dark lines up the face (some open wider), each block's own shade
      float jw = 0.03 + 0.09 * step(0.72, jr2);
      float jl = (1.0 - smoothstep(jw, jw + px * 1.5, jd)) * clamp(0.12 / px, 0.0, 1.0);
      rc *= (1.0 - (0.3 + 0.3 * step(0.72, jr2)) * fc * jl) * (0.88 + 0.24 * jr2);
      // the foot: sand-blasted pale
      rc = mix(rc, ${v3(lin(R.dust))}, fc * 0.45 * (1.0 - smoothstep(0.0, 0.12, tW)) * (0.45 + 0.55 * n281(q * 0.5)));
      // (ROCK300 here: see wall300)
      // (rock away from any wall's line - the knolls, the fins: no storeys to read, a paler weathered skin)
      rc = mix(rc, ${v3(lin(R.soft))} * (0.98 + 0.2 * wth), 0.5 * ${CUT350.on ? `(1.0 - near350)` : `step(5.9, abs(vR292.w))`});
      vec3 nb300 = vec3(0.0);${ROCK300.on ? wall300() : ''}
      // the level tops: bare pavement of the cap rock - weathered in patches, two sets of fine joints (broken), pits,
      // a darker broken rim; sand lying in the hollows
      vec3 capP = mix(${v3(lin(R.hard))}, ${v3(lin(R.soft))}, 0.15 + 0.5 * n281(p * 0.21 + 3.0)) * (0.78 + 0.24 * n281(p * 1.7));
      capP = mix(capP, ${v3(lin(R.cap))}, 0.35 * smoothstep(0.55, 0.8, n281(p * 0.5 + 12.0)));
      capP *= 0.9 + 0.2 * n281(p * 6.0) * (1.0 - smoothstep(0.03, 0.12, px));
      // (joints: short, hair-thin, two sets that wander and break; a finer crazing near; pits and loose chips)
      vec2 jp = vec2(dot(p, vec2(0.83, 0.56)), dot(p, vec2(-0.56, 0.83))) + 0.7 * vec2(n281(p * 0.23), n281(p * 0.23 + 4.0));
      float j1 = abs(fract(jp.x / 1.5 + 0.45 * n281(vec2(jp.y * 0.21, 2.0))) - 0.5) * 1.5;
      float j2 = abs(fract(jp.y / 2.3 + 0.45 * n281(vec2(jp.x * 0.17, 5.0))) - 0.5) * 2.3;
      // (a hair's width whatever the distance: past a pixel's width they fade, they do not thicken)
      float jwT = 0.014;
      float jb1 = smoothstep(0.5, 0.7, n281(vec2(jp.x * 0.9, jp.y * 0.22) + 3.0)), jb2 = smoothstep(0.52, 0.72, n281(vec2(jp.x * 0.2, jp.y * 0.8) + 9.0));
      float jt = max((1.0 - smoothstep(jwT, jwT + px, j1)) * jb1, (1.0 - smoothstep(jwT, jwT + px, j2)) * jb2) * clamp(0.035 / px, 0.0, 1.0);
      capP *= 1.0 - 0.3 * jt;
      capP *= 1.0 - 0.16 * smoothstep(0.72, 0.86, n281(p * 4.3)) * (1.0 - smoothstep(0.05, 0.2, px));
      // (weathered plates: broad low steps of shade across the pavement, none of them a line)
      capP *= 0.93 + 0.14 * smoothstep(0.45, 0.55, n281(jp * vec2(0.5, 0.31) + 6.0)) * (1.0 - smoothstep(0.3, 1.0, px));
      capP *= 1.0 + 0.18 * smoothstep(0.8, 0.9, n281(p * 9.0 + 4.0)) * (1.0 - smoothstep(0.02, 0.07, px));
      float rimK = (1.0 - smoothstep(0.3, 1.8 + 1.4 * n281(p * 0.4), vR292.w)) * step(0.0, vR292.w)${CUT350.on ? ` * near350` : ``};
      capP *= 1.0 - 0.16 * rimK;
      vec3 nt300 = vec3(0.0);${ROCK300.on && TOP317 ? top317() : ''}
      rc = mix(rc, capP, lv * 0.92);
${FACE354.on ? `      rc *= 1.0 - 0.68 * vF354.x; // FACE354 the shade in the joints and under the ledges
` : ''}      float top = lv * (0.02 + 0.5 * smoothstep(0.5, 0.8, n281(p * 0.11 + 1.0) * 0.6 + n281(p * 0.5) * 0.4)) * (1.0 - 0.85 * rimK);
      // (the low ground at a wall's foot is scree, sand or the bed's gravel - not pavement)
      float lowK = lv * (1.0 - smoothstep(-0.5, 0.15, vR292.w)) * ${CUT350.on ? `near350` : `step(-5.9, vR292.w)`};
      // (the sand lying on a top is blown sand: none of the low ground's cracked pan up here)
      col = mix(col, ${v3(lin(R.sand))} * (0.94 + 0.1 * n281(p * 2.1)), lv * step(0.2, vR292.w) * rock);
      col = mix(col, rc, rock * (1.0 - top) * (1.0 - lowK));
      face291 = rock * fc;
      // the face's relief for the light: each block turned a little, flutes, the beds' ledges
      // (buttresses and recesses 3 m across by the light alone, flutes 0.8 m, each block turned a little)
      float bt = n281((q + tg.xz * 0.7) * 0.33 + vec2(y * 0.11, 9.0)) - n281((q - tg.xz * 0.7) * 0.33 + vec2(y * 0.11, 9.0));
      float fl = n281((q + tg.xz * 0.2) * 1.25) - n281((q - tg.xz * 0.2) * 1.25);
      nb292 = fc * rock * (tg * ((jr - 0.5) * 0.6 + bt * 2.4 + fl * 0.9 * (1.0 - smoothstep(0.1, 0.5, px))) + vec3(0.0, -led * 1.5, 0.0));
      ${ROCK300.on ? 'if (face300 > 0.0) nb292 = nb300 * face300;\n      nb292 += nt300 * lv * rock;' : ''}
    }
    // <<< DESERT292`;
  let fs = fs0.slice(0, a) + rockGL + fs0.slice(b + endMark.length);
  fs = fs.replace('varying vec4 vLand291;', 'varying vec4 vLand291;\n' + (SUN357.on ? '#define POROUS357\n' : '') + 'varying vec4 vR292;\nvarying vec2 vQ292;\n' + (FACE354.on ? 'varying vec4 vF354;\nvarying vec2 vB354;\n' : '') + 'vec3 nb292 = vec3(0.0);')
    .replace('/*>285B*/', `
  // DESERT292 the rock's relief; a slip face lit as one plane from the brink
  nW281 = normalize(nW281 + nb292);
  nW281 = normalize(mix(nW281, normalize(vec3(${(slip * wx).toFixed(4)}, 1.0, ${(slip * wz).toFixed(4)})), smoothstep(-0.1, 0.1, vR292.z) * smoothstep(0.03, 0.11, 1.0 - vNw281.y) * (1.0 - vLand291.x)));
  /*>285B*/`);
  fs = fs.replace('float sL = (u + wp285)', 'float sL = (u + wp285 + 1.7 * vWp281.y)').replace('float sF = (u + wp285 * 0.6', 'float sF = (u + 1.7 * vWp281.y + wp285 * 0.6')
    .replace('float u358 = u + wp285;', `float u358 = u + wp285 + ${RIPPLE358.climb.toFixed(2)} * vWp281.y;`);
  if (ROCK300.on) {
    fs = fs.replace('vec3 nW281 = vec3(0.0, 1.0, 0.0);', 'vec3 nW281 = vec3(0.0, 1.0, 0.0);' + DECL300).replace('void main() {', FACE300 + 'void main() {')
      .replace('#include <aomap_fragment>', SUN357_GL + 'reflectedLight.indirectDiffuse *= 1.0 + ' + ROCK300.bounce.toFixed(2) + ' * sun357 * face300 * vec3(1.04, 1.0, 0.92);\n' + (CUT350.on ? 'reflectedLight.directSpecular *= 1.0 - 0.9 * face291; // (CUT350 dry rock: no sheen of the sun along a face)\n' : '') + '#include <aomap_fragment>');
    for (const k of Object.keys(U300)) sh.uniforms[k] = U300[k];
  }
  sh.fragmentShader = fs;
}
export function wallN292(hFn, x, z, st, nrm, o, up) {
  const h0 = hFn(x, z);
  let lo = h0, hi = h0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const h = hFn(x + i * st, z + j * st); if (h < lo) lo = h; if (h > hi) hi = h; }
  if (!(hi - lo > 2.6) || !Number.isFinite(hi - lo)) return false;
  const hard = Math.min(1, (hi - lo - 2.6) / 2.6), mixed = hard < 1 && nrm[o + 1] > 0;
  let gx = 0, gz = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    if (!i && !j) continue;
    const w = Math.exp(-(i * i + j * j) * 0.35), h = hFn(x + i * st, z + j * st);
    gx += w * i * h; gz += w * j * h;
  }
  const l = Math.hypot(gx, gz);
  if (!(l > 1e-6)) return false;
  const s = Math.sqrt(1 - up * up) / l;
  const n0 = nrm[o], n1 = nrm[o + 1], n2 = nrm[o + 2];
  nrm[o] = -gx * s; nrm[o + 1] = up; nrm[o + 2] = -gz * s;
  if (mixed) {
    const k = hard * hard * (3 - 2 * hard), x = n0 + (nrm[o] - n0) * k, y = n1 + (nrm[o + 1] - n1) * k, zz = n2 + (nrm[o + 2] - n2) * k, q = Math.hypot(x, y, zz) || 1;
    nrm[o] = x / q; nrm[o + 1] = y / q; nrm[o + 2] = zz / q;
  }
  return true;
}
function sandstone292(mat) {
  if (!mat) return mat;
  const R = ROCK292, m = mat.clone(), ob = mat.onBeforeCompile, ck = mat.customProgramCacheKey;
  const c3 = (hex) => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  const [wx, wz] = WIDE281.wind;
  m.onBeforeCompile = (sh, r) => {
    if (ob && ob !== THREE.Material.prototype.onBeforeCompile) ob.call(mat, sh, r);
    const at = sh.fragmentShader.includes('#include <emissivemap_fragment>') ? '#include <emissivemap_fragment>' : '#include <lights_fragment_begin>';
    const geo = sh.vertexShader.includes('#include <project_vertex>') && sh.vertexShader.includes('#include <common>') && sh.fragmentShader.includes('#include <common>');
    if (geo && STONE305.on) for (const k of ['uR300', 'uMR300', 'uK300']) sh.uniforms[k] = U300[k];
    const n365 = geo && DESERT287.on && DESERT287.shade.grey > 0;
    if (n365) sh.uniforms.uDay287 = U287.uDay287;
    if (geo) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vH292;\nvarying vec3 vN292;')
        .replace('#include <project_vertex>', `{
  mat4 mm292 = modelMatrix;
  #ifdef USE_INSTANCING
    mm292 = modelMatrix * instanceMatrix;
  #endif
  vec4 wp292 = mm292 * vec4(transformed, 1.0);
  vH292 = vec4((wp292.y - mm292[3].y) / max(length(mm292[1].xyz), 1e-4), wp292.x, wp292.z, wp292.y);
  vN292 = normalize(mat3(mm292) * objectNormal);
}
#include <project_vertex>`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
${SUN357.on ? '#define POROUS357 // (weather.js: no gloss in the rain)' : ''}
varying vec4 vH292;
varying vec3 vN292;${STONE305.on ? '\nuniform sampler2D uR300; uniform vec3 uMR300; uniform float uK300;' : ''}${n365 ? '\nuniform float uDay287;' : ''}
float h292(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n292(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h292(i), h292(i + vec2(1.0, 0.0)), u.x), mix(h292(i + vec2(0.0, 1.0)), h292(i + vec2(1.0, 1.0)), u.x), u.y); }`);
    }
    sh.fragmentShader = sh.fragmentShader.replace(at, `{
  float l292 = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));${STONE305.on ? '\n  l292 = mix(0.3, l292, 0.4); // (STONE305 its moss no longer dark patches)' : ''}
  vec3 st292 = mix(${c3(R.stone[0])}, ${c3(R.stone[1])}, smoothstep(0.03, 0.3, l292));
  st292 = mix(st292, ${c3(R.stone[2])}, smoothstep(0.28, 0.75, l292));
  diffuseColor.rgb = st292 * (0.8 + 0.5 * l292);
  ${geo ? `
  // beds across it; sand on its low faces, higher on the windward side and on the ledges
  float y292 = vH292.w + 0.25 * n292(vH292.yz * 0.9);
  diffuseColor.rgb *= 0.9 + 0.2 * n292(vec2(y292 * 6.0, 2.0)) * n292(vec2(y292 * 17.0, 7.0)) * 2.0 - 0.1;
  vec3 nn292 = normalize(vN292);
${STONE305.on ? `  #ifndef FLAT_SHADED
    normal = normalize(mix(normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0), normal, ${STONE305.bump.toFixed(2)}));
  #endif
  if (uK300 > 0.5) {
    vec3 pw = abs(nn292); pw *= pw; pw *= pw; pw /= pw.x + pw.y + pw.z; vec3 w = vec3(vH292.y, vH292.w, vH292.z);
    vec3 ph = (texture2D(uR300, vec2(w.z, w.y * 2.0) * 0.21).rgb * pw.x + texture2D(uR300, vec2(w.x, w.y * 2.0) * 0.21 + 0.37).rgb * pw.z + texture2D(uR300, w.xz * vec2(0.21, 0.3) + 0.6).rgb * pw.y) / uMR300;
    float lp = dot(ph, vec3(0.2126, 0.7152, 0.0722));
    diffuseColor.rgb *= vec3(0.93, 0.83, 0.74) * mix(vec3(1.0), mix(vec3(lp), ph, 0.5), ${STONE305.photo.toFixed(2)});
  }` : ''}
  float wind292 = max(0.0, -(nn292.x * ${wx.toFixed(3)} + nn292.z * ${wz.toFixed(3)}));
  float line292 = ${R.ground.toFixed(2)} + 0.1 + 0.2 * wind292 + 0.14 * (n292(vH292.yz * 1.7) - 0.5);
  float sand292 = 1.0 - smoothstep(line292 - 0.05, line292 + 0.09, vH292.x);
  sand292 = max(sand292, 0.6 * smoothstep(0.72, 0.95, nn292.y) * (1.0 - smoothstep(line292 + 0.1, line292 + 0.55, vH292.x)) * smoothstep(0.35, 0.65, n292(vH292.yz * 3.1 + 5.0)));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${c3(R.sand)} * (0.92 + 0.14 * n292(vH292.yz * 9.0)), sand292 * ${STONE305.on ? '0.45' : '0.94'});` : ''}${n365 ? `
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), (1.0 - uDay287) * ${DESERT287.shade.grey.toFixed(2)}); // NIGHT365 under the moon grey with the dunes` : ''}
}
${at}`);
  };
  m.customProgramCacheKey = () => (ck && ck !== THREE.Material.prototype.customProgramCacheKey ? ck.call(mat) : '') + '|sand292' + (STONE305.on ? '-305' : '') + (SUN357.on ? '-357' : '') + (DESERT287.on && DESERT287.shade.grey > 0 ? '-365' : '');
  m.name = (mat.name || '') + ' sand292';
  return m;
}
const isRockMat = (mt) => !!mt && /rock|stone|boulder/i.test(mt.name || '');
export function dress292({ scene, heightAt, rock, d281, put, low }) {
  const D = DESERT291, X = DESERT292, R = ROCK292, out = { stones: 0, blocks: 0, bed: 0, scree: 0, draws: 0 };
  if (!X.on) return out;
  const rr = rng(29207);
  if (put) {
    for (const m of D.mesa.list) if (!m.r316) {
      const n = m.pillar ? 2 : 4 + Math.floor(rr() * 3);
      for (let k = 0; k < n; k++) {
        const a = rr() * 6.283, c = Math.cos(a), s = Math.sin(a);
        let d = m.r * 0.5;
        for (let q = 0; q < 80 && mesaU291(m, m.x + c * d, m.z + s * d) < 0; q++) d += 0.5;
        d += 2.2 + rr() * 3.2;
        const x = m.x + c * d, z = m.z + s * d;
        if (D.mesa.list.some((o) => mesaU291(o, x, z) < 1.6)) continue;
        if (put(x, z, 0.9 + rr() * 1.3)) out.blocks++;
      }
    }
    const B = X.wadi.boulders;
    for (let x = 250; x < D.wadi.x1 - 30; x += B.every[0] + rr() * (B.every[1] - B.every[0])) {
      const half = wadiHalf291(x), z = wadiZ291(x) + (rr() - 0.5) * 2 * Math.max(0, half - 2.5);
      if (!(hollowD291(x, z) < -1.8)) continue;
      if (put(x, z, B.scale[0] + rr() * (B.scale[1] - B.scale[0]))) out.bed++;
    }
    for (let x = 262; x < D.wadi.x1 - 20; x += 30 + rr() * 26) {
      const side = rr() < 0.5 ? -1 : 1, z = wadiZ291(x) + side * (wadiHalf291(x) + 5 + rr() * 5);
      if (rock291(x, z, 2.5)) continue;
      put(x, z, 1.4 + rr() * 1.3);
    }
    if (CUT350.on) {
      const r5 = rng(35011); let last = [1e9, 1e9];
      for (const [x, z, room, W] of feet350(1.5, 1.9)) if (room > 3 && W > 2.2 && Math.hypot(x - last[0], z - last[1]) > 5 && r5() < 0.4 && put(x, z, 0.9 + r5() * 0.9)) { out.blocks++; last = [x, z]; }
    }
  }
  const cache = new Map(), f = (mt) => { if (!isRockMat(mt)) return mt; if (!cache.has(mt)) cache.set(mt, sandstone292(mt)); return cache.get(mt); };
  let src = null;
  const bare = new Map(), strip = (g) => { if (!FACE354.on) return g; if (!bare.has(g)) { const c = g.clone(); bare.set(g, chips347(THREE, c) ? c : g); } return bare.get(g); };
  if (d281 && d281.roots) {
    for (let i = d281.roots.length - 1; i >= 0; i--) {
      const root = d281.roots[i];
      let n = 0;
      root.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const was = o.material;
        o.material = Array.isArray(was) ? was.map(f) : f(was);
        if (o.material !== was) { n++; o.geometry = strip(o.geometry); if (!src || o.geometry.attributes.position.count < src.geometry.attributes.position.count) src = o; }
      });
      if (n) { out.stones += n; d281.roots.splice(i, 1); }
    }
  }
  if (src) {
    const S = R.scree, r2 = rng(S.seed), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
    const bb = src.geometry.boundingBox || (src.geometry.computeBoundingBox(), src.geometry.boundingBox);
    const size = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z, 1e-3), gy = bb.min.y;
    const inst = (list, name) => {
      if (!list.length) return;
      const mesh = new THREE.InstancedMesh(src.geometry, src.material, list.length);
      list.forEach((im, i) => mesh.setMatrixAt(i, im));
      mesh.castShadow = false; mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.name = name;
      scene.add(mesh);
      out.scree += list.length; out.draws++;
    };
    const add = (list, x, z) => {
      const g = heightAt(x, z);
      if (!Number.isFinite(g)) return;
      if (FACE354.on && [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => Math.abs(heightAt(x + a, z + b) - g) > 0.8)) return;
      const sc = (S.scale[0] + r2() * r2() * (S.scale[1] - S.scale[0]) * 2.2) / size;
      m4.compose(pv.set(x, g - gy * sc - R.ground * (bb.max.y - bb.min.y) * sc * 0.8, z), q.setFromEuler(eu.set((r2() - 0.5) * 0.5, r2() * 6.283, (r2() - 0.5) * 0.5)), sv.set(sc, sc * (0.7 + 0.5 * r2()), sc));
      list.push(m4.clone());
    };
    const k = low ? 0.55 : 1;
    for (const m of D.mesa.list) if (!m.r316) {
      const list = [], n = Math.round(2 * Math.PI * m.r * S.perM * k * (m.pillar ? 1.6 : 1));
      for (let i = 0; i < n * 4 && list.length < n; i++) {
        const a = r2() * 6.283, c = Math.cos(a), s = Math.sin(a);
        let d = m.r * 0.6;
        for (let t = 0; t < 80 && mesaU291(m, m.x + c * d, m.z + s * d) < 0; t++) d += 0.5;
        d += 0.4 + r2() * r2() * 6.5;
        const x = m.x + c * d, z = m.z + s * d;
        if (D.mesa.list.some((o) => mesaU291(o, x, z) < 0.5)) continue;
        add(list, x, z);
      }
      inst(list, 'desert292-scree');
    }
    for (let x0 = 240; x0 < D.wadi.x1; x0 += 92) {
      const list = [];
      for (let i = 0; i < 92 * 2 * S.perM * k; i++) {
        const x = x0 + r2() * 92, side = r2() < 0.5 ? -1 : 1, half = wadiHalf291(x), z = wadiZ291(x) + side * (half - r2() * r2() * Math.min(half, 5.5));
        const e = hollowD291(x, z);
        if (!(e < -0.5) || x > D.wadi.x1 - 6) continue;
        add(list, x, z);
      }
      inst(list, 'desert292-scree');
    }
    for (const m of D.mesa.list) if (m.r316) {
      const list = [], n = Math.round(2 * Math.PI * m.r * S.perM * k * 1.3); let sd = Math.round(m.x * 31 + m.z * 7) >>> 0; const r3 = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < n * 4 && list.length < n; i++) { const a = r3() * 6.283, c = Math.cos(a), s = Math.sin(a); let d = 1; for (let t = 0; t < 80 && mesaU291(m, m.x + c * d, m.z + s * d) < 0; t++) d += 0.5; d += 0.4 + r3() * r3() * 5.5; const x = m.x + c * d, z = m.z + s * d; if (!D.mesa.list.some((o) => o.r316 && mesaU291(o, x, z) < 0.5)) add(list, x, z); }
      inst(list, 'desert292-scree');
    }
    if (CUT350.on) {
      const list = [], r6 = rng(35029);
      for (const [x, z, room, W] of feet350(0.8, 0.5)) { const s = Math.sign(x - (D.ramps.reduce((a, r) => (Math.abs(r.x - x) < Math.abs(a - x) ? r.x : a), 1e9))); if (W > 1.2 && r6() < k * (0.35 + 0.5 * Math.min(1, room / 4))) add(list, x - s * r6() * r6() * Math.min(4, room + 0.6), z + (r6() - 0.5)); }
      inst(list, 'desert292-scree');
    }
    { const list = []; for (const [x, z, sc] of drifts292()) for (let i = 0; i < 3; i++) add(list, x + (r2() - 0.3) * sc * 2.2 * WIDE281.wind[0] + (r2() - 0.5) * sc, z + (r2() - 0.3) * sc * 2.2 * WIDE281.wind[1] + (r2() - 0.5) * sc); inst(list, 'desert292-scree'); }
  }
  return out;
}
export function beaconMesa292() {
  return `
              float y = (e - B.w) / max(hgt, 1e-4);
              float rg = 0.035 * (rN(vec2(az * 2600.0, 3.0)) - 0.5) + 0.02 * (rN(vec2(az * 9000.0, 5.0)) - 0.5);
              // the first stage: a scree skirt (to 0.28 of its height), the face leaning back; the second: narrower
              float w1 = 0.86 + 0.34 * (1.0 - smoothstep(0.0, 0.14, y)) - 0.05 * smoothstep(0.14, 0.5, y) + 0.5 * rg;
              float w2 = 0.36 + 0.1 * (1.0 - smoothstep(0.5, 0.58, y)) - 0.03 * smoothstep(0.58, 1.0, y) + 0.5 * rg;
              float t1 = B.w + hgt * (0.5 + rg * 0.5), t2 = B.z + hgt * rg * 0.5, s2 = abs(s - 0.1);
              float m1 = (1.0 - smoothstep(w1 - ax, w1 + ax, da)) * (1.0 - smoothstep(t1 - aa, t1 + aa, e));
              float m2 = (1.0 - smoothstep(w2 - ax, w2 + ax, s2)) * (1.0 - smoothstep(t2 - aa, t2 + aa, e));
              m = max(m1, m2);
              float st = rN(vec2(y * 17.0 + 3.0 * rN(vec2(az * 700.0, 1.0)), 2.0)) * 0.6 + rN(vec2(y * 47.0, 9.0)) * 0.4;
              float face = step(0.14, y) * (1.0 - step(0.46, y) * step(y, 0.52));
              lc = mix(vec3(0.33, 0.24, 0.2), vec3(0.72, 0.5, 0.34), lit * 0.8 + 0.1) * (0.86 + 0.22 * st * face);
              lc *= 1.0 - 0.14 * step(0.9, y) - 0.14 * step(0.42, y) * step(y, 0.5);
              lc = mix(lc, vec3(0.74, 0.6, 0.44) * (0.6 + 0.4 * lit), (1.0 - face) * 0.6);
              lc *= 1.0 - 0.25 * smoothstep(0.2, 0.9, da / max(w1, 1e-3)) * (1.0 - lit);`;
}
