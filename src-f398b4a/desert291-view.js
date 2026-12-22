import * as THREE from 'three';
import { WIDE281, RIM287, panK281 } from './wide281.js';
import { LAND306 } from './land306.js';
import { sandMaterial281, SAND281 } from './wide281-view.js';
import { OUT297 } from './land297-run.js';
import { SPRING302, springDepth302 } from './spring302.js';
import { dressSpire316 } from './spire316-view.js';
import { SPIRE316, near316 } from './spire316.js';
import { FACE354, skin354, face354Vertex } from './face354.js';
import { DESERT291, rimDes291, landK291, rock291, saltK291, hollowD291, mesaU291, mesaAt291, desertOpen291, newK291, LANDMARKS291, beacon291, panK291, scatter291, hum291, wall292, wadiZ291, wadiHalf291 } from './desert291.js';
import { CLIFF360, in360, rock360, blocks360, wall360, top360, brink360 } from './cliff360.js';
import { SOUTH361, flank361 } from './south361.js';
import { EDGE362, apron361, cornerS361 } from './coast361.js';
import { RIDGE373 } from './ridge373.js';
import { lift386 } from './way386.js';
import { DESERT292 } from './desert292.js';
import { sandPatch292, wallN292, dress292, beaconMesa292, ROCK300 } from './desert292-view.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const LK9 = [0, 0, 0, 0];
export function sandAt291(x, z, out, o = 0, lk = landK291(x, z, LK9)) {
  out[o] = Math.max(panK281(x, z), panK291(x, z), lk[1]) * (near316(x, z) ? 1 - lk[0] : 1);
  const ed = sstep(SAND281.edge[0], SAND281.edge[1], x);
  out[o + 1] = in360(x, z) ? Math.max(ed, lk[0], lk[3]) : ed;
  out[o + 2] = Math.max(sstep(0.0, 1.0, rimDes291(x, z, true) * (SOUTH361.on ? 1 - cornerS361(x, z) : 1)), lk[0], lk[3] * 0.7);
  return out;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const lin = (hex) => new THREE.Color(hex);
const v3 = (c) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
const TV = new THREE.Vector3();
export const TILE291 = {
  chunk: 36, lod: [120, 215], hyst: 0.06, skirt: 1.5,
  rock: [0x8a5a3c, 0xb98a5c, 0xd2ae84], varnish: 0x4f382a, salt: 0xe9e3d6, damp: 0x4f4030, green: 0x62753a, bed: 0xbfae93, lag: 0x54483c,
  facet: 0.3, wallUp: 0.36,
  talus: { per: [5, 8], out: [1.4, 5.5], scale: [1.7, 3.4], seed: 29101 },
  scrub: { n: 300, spring: 46, seed: 29111, scale: [0.8, 1.6] },
};
export function sandMaterial291(low, face = FACE354) {
  const T = TILE291, m = sandMaterial281(low);
  const ob = m.onBeforeCompile, ck = m.customProgramCacheKey;
  m.name = 'Sand291';
  m.onBeforeCompile = (sh, r) => {
    ob(sh, r);
    const vs0 = sh.vertexShader, fs0 = sh.fragmentShader;
    if (!vs0.includes('attribute vec3 aSand;') || !vs0.includes('vSand281 = aSand;') || !fs0.includes('/*285A*/') || !fs0.includes('/*>285B*/')) { console.warn('[desert291] the sand shader has changed: rock and salt not painted'); return; }
    sh.vertexShader = vs0
      .replace('attribute vec3 aSand;', 'attribute vec3 aSand;\nattribute vec4 aLand291;\nvarying vec4 vLand291;')
      .replace('vSand281 = aSand;', 'vSand281 = aSand;\nvLand291 = aLand291;');
    if (FACE354.on) { const [dc, nm, ps] = face354Vertex(low, face); sh.vertexShader = sh.vertexShader.replace('attribute vec4 aLand291;', 'attribute vec4 aLand291;\n' + dc).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + nm).replace('vSand281 = aSand;', ps + '\nvSand281 = aSand;'); }
    sh.fragmentShader = (CLIFF360.on ? fs0.replace('if (pt > cov * 1.15 - 0.08) discard;', 'if (pt > cov * 1.15 - 0.08 + 2.0 * vLand291.x) discard; // CLIFF360 (the rock is whole)') : fs0)
      .replace('varying vec3 vSand281;', 'varying vec3 vSand281;\nvarying vec4 vLand291;\nvec3 fN291 = vec3(0.0, 1.0, 0.0);\nfloat face291 = 0.0;')
      .replace('/*285A*/', `
  // DESERT291 the wide desert's other ground: salt, the spring's damp floor, the wadi's bed, rock
  {
    float rock = vLand291.x, salt = vLand291.y, damp = vLand291.z, bed = vLand291.w;
    fN291 = normalize(cross(dFdx(vWp281), dFdy(vWp281)));
    if (fN291.y < 0.0) fN291 = -fN291;
    if (salt > 0.01) {
      // 塩の原: the hardpan's cells (above) under a pale salt crust, the polygons' raised rims, grey damp patches
      vec3 sc = ${v3(lin(T.salt))} * (0.88 + 0.1 * n281(p * 0.5) + 0.07 * n281(p * 0.06 + 3.0));
      sc *= 1.0 - 0.1 * smoothstep(0.55, 0.85, n281(p * 0.023 + 11.0));
      float rid = crack281(p * 0.36 + 0.6 * vec2(n281(p * 0.2), n281(p * 0.2 + 7.0)));
      float rw = max(px * 0.36 * 1.2, 0.035);
      sc *= 1.0 + 0.09 * (1.0 - smoothstep(rw, rw * 3.0, rid)) * (1.0 - smoothstep(0.5, 1.5, px * 0.36));
${LAND306.on ? `      {
        // LAND306 (a blank white sheet under this sun) a duller crust; the rims stand up: lit on the sun's side, dark on the
        // other; plates of their own shade, dust blown over them, damp grey bays
        vec2 w6 = 0.6 * vec2(n281(p * 0.2), n281(p * 0.2 + 7.0)), q6 = p * 0.36 + w6; float f6 = 1.0 - smoothstep(0.35, 1.1, px * 0.36);
        float r6 = 1.0 - smoothstep(0.02, 0.14, rid), e6 = crack281(q6 + vec2(0.05, 0.02)), s6 = clamp((e6 - rid) * 9.0, -1.0, 1.0);
        sc *= vec3(0.62, 0.585, 0.545) * (0.9 + 0.2 * n281(p * 0.11 + 5.0));
        sc *= 1.0 + f6 * (0.3 * r6 * s6 + 0.1 * r6 + 0.12 * (n281(p * 2.3) - 0.5) + 0.1 * (n281(p * 7.0) - 0.5));
        sc = mix(sc, col * 0.92, 0.55 * smoothstep(0.52, 0.78, n281(p * vec2(0.05, 0.12) + 2.0) * 0.7 + n281(p * 0.37) * 0.3));
        sc *= 1.0 - 0.2 * smoothstep(0.56, 0.8, n281(p * 0.031 + 17.0));
      }
` : ''}      col = mix(col, sc, salt * 0.82);
    }
    if (bed > 0.01) {
      // 涸れ谷's bed: pale washed gravel, darker where the last water lay
      float gv = n281(p * 3.1) * 0.5 + n281(p * 9.0) * 0.5;
      vec3 bc = ${v3(lin(T.bed))} * (0.82 + 0.3 * gv * (1.0 - smoothstep(0.03, 0.12, px)) + 0.12 * n281(p * 0.3));
      bc *= 1.0 - 0.16 * smoothstep(0.5, 0.8, n281(vec2(p.x * 0.05, p.y * 0.4) + 6.0));
      // the plain's gravel lag (shares up to 0.7): dark varnished stones, sand in streaks between them
      float lag = 1.0 - smoothstep(0.72, 0.95, bed);
${SPIRE316.on ? `      // (SPIRE316) pebbles lying in grit, thinner here and thicker there, lit on the sun's side; was one dark smear, read as a
      // shadow of nothing
      vec3 lc; {
        float cv = smoothstep(0.25, 0.72, n281(p * 0.33 + 2.0) * 0.6 + n281(p * 1.3) * 0.4), kA = 1.0 - smoothstep(0.35, 1.0, px * 11.0), kB = 1.0 - smoothstep(0.35, 1.0, px * 25.0);
        vec3 gr = mix(col, ${v3(lin(T.lag))} * 2.1, 0.22 + 0.3 * cv); // the grit: greyer than the sand
        vec2 pj = p + 0.05 * vec2(n281(p * 9.0), n281(p * 9.0 + 5.0)), sl = vec2(0.016, -0.012);
        float a = n281(pj * 11.0), a2 = n281((pj + sl) * 11.0), b = n281(pj * 25.0 + 3.0), b2 = n281((pj + sl) * 25.0 + 3.0), hi = 0.7 - 0.14 * cv;
        float sA = smoothstep(hi, hi + 0.07, a) * kA, sB = smoothstep(hi - 0.03, hi + 0.07, b) * kB;
        vec3 sC = mix(${v3(lin(T.lag))} * 1.15, ${v3(lin(T.bed))} * 0.8, n281(p * 4.7 + 8.0));
        gr *= 1.0 - 0.3 * kA * smoothstep(hi - 0.02, hi + 0.06, a2) * (1.0 - sA); // each one's own small shade
        lc = mix(gr, sC * (0.95 + 1.6 * (b - b2)), sB * 0.75);
        lc = mix(lc, sC * (1.0 + 1.5 * (a - a2)), sA);
      }
` : `      vec3 lc = ${v3(lin(T.lag))} * (0.8 + 0.9 * (gv - 0.5) * (1.0 - smoothstep(0.03, 0.14, px)) + 0.25 * (n281(p * 0.4) - 0.5));
      lc = mix(lc, col, 0.3 * smoothstep(0.5, 0.78, n281(vec2(dot(p, vec2(0.93, 0.37)) * 0.05, dot(p, vec2(-0.37, 0.93)) * 0.5) + 4.0)));
`}      bc = mix(bc, lc, lag);
      col = mix(col, bc, min(1.0, bed / 0.7) * mix(0.8, 0.94, lag));
    }
    if (damp > 0.01) {
      // the spring: dark damp earth, a green film in patches
      float gp = n281(p * 0.6) * 0.6 + n281(p * 2.3) * 0.4;
      vec3 dc = mix(${v3(lin(T.damp))}, ${v3(lin(T.green))}, smoothstep(0.32, 0.66, gp));
${SPRING302.on ? `      // SPRING302 the grass short and dusty green, the bank soaked dark to the water's edge, the pan's bed mud
      dc = mix(dc, vec3(dot(dc, vec3(0.4, 0.5, 0.1))) * vec3(0.98, 1.02, 0.7), 0.45) * 0.72;
      float up302 = vWp281.y - (${SPRING302.y.toFixed(3)}) + 0.05 * (n281(p * 1.1 + 5.0) - 0.5);
      float wet302 = (1.0 - smoothstep(-0.01, 0.06, up302)) * (1.0 - smoothstep(12.0, 14.5, distance(p, vec2(${SPRING302.x.toFixed(1)}, ${SPRING302.z.toFixed(1)}))));
      dc = mix(dc, vec3(0.094, 0.072, 0.046) * (0.8 + 0.4 * gp) * mix(0.5, 1.0, smoothstep(-0.3, 0.0, up302)), wet302);
      damp = max(damp, wet302);` : ''}
      col = mix(col, dc, damp * ${SPRING302.on ? 'min(0.96, ' : '('}0.5 + 0.4 * smoothstep(0.3, 0.6, n281(p * 0.15 + 2.0))${SPRING302.on ? ' + 0.5 * wet302' : ''}));
    }
    if (rock > 0.01) {
      // rock: strata by height (their lines wander a little), stains running down the faces, sand lying on the level tops
      float fc = smoothstep(0.3, 0.62, 1.0 - fN291.y);
      float y = vWp281.y + 0.5 * n281(p * 0.11) + 0.12 * n281(p * 0.9);
      float st = n281(vec2(y * 1.7, 3.7)) * 0.62 + n281(vec2(y * 5.9, 9.1)) * 0.38;
      vec3 rc = mix(${v3(lin(T.rock[0]))}, ${v3(lin(T.rock[1]))}, smoothstep(0.3, 0.72, st));
      rc = mix(rc, ${v3(lin(T.rock[2]))}, 0.55 * smoothstep(0.55, 0.85, n281(vec2(y * 0.5, 1.3))));
      float stain = n281(p * 2.1) * 0.55 + n281(p * 0.6 + 4.0) * 0.45;
      rc = mix(rc, ${v3(lin(T.varnish))}, fc * 0.5 * smoothstep(0.5, 0.82, stain));
      rc *= 0.9 + 0.2 * n281(p * 7.0 + y * 3.0) * (1.0 - smoothstep(0.03, 0.15, px));
      // ledges cut by the strata: a darker line under each hard band
      rc *= 1.0 - 0.22 * fc * smoothstep(0.6, 0.9, n281(vec2(y * 2.6, 17.0))) * (1.0 - smoothstep(0.1, 0.5, px));
      // the level tops: a pavement of the hard cap rock (the strata's darker band: not the sand's colour), jointed,
      // sand lying on it in drifts
      float lv = 1.0 - fc;
      vec3 cap = mix(${v3(lin(T.rock[0]))}, ${v3(lin(T.rock[1]))}, 0.06 + 0.4 * n281(p * 0.21 + 3.0)) * (0.74 + 0.22 * n281(p * 1.7));
      rc = mix(rc, cap, lv * 0.85);
      float jt = crack281(p * 0.3 + 0.8 * vec2(n281(p * 0.17 + 5.0), n281(p * 0.17 + 9.0)));
      float jw = max(px * 0.3 * 1.2, 0.03);
      rc *= 1.0 - 0.4 * lv * (1.0 - smoothstep(jw, jw * 1.8, jt)) * (1.0 - smoothstep(0.4, 1.2, px * 0.3));
      float top = lv * (0.03 + 0.42 * smoothstep(0.5, 0.8, n281(p * 0.13 + 1.0) * 0.6 + n281(p * 0.55) * 0.4));
      col = mix(col, rc, rock * (1.0 - top));
      face291 = rock * fc;
    }
  }
  /*285A*/`)
      .replace('/*>285B*/', `
  // DESERT291 the rock: a wall is lit by its smooth normal (straight out from the mesa / the bank: wallN291) with a
  // share of each face's own flat one; the level rock at its top and foot by its own flat one (the wall's does not
  // run on over it)
  nW281 = normalize(mix(nW281, fN291, max(${T.facet.toFixed(2)} * face291, 0.7 * (vLand291.x - face291))));
  /*>285B*/`);
    if (DESERT292.on) sandPatch292(sh, T, v3, lin);
  };
  m.customProgramCacheKey = () => ck() + '-291' + (DESERT292.on ? '-292' + (ROCK300.on ? '-300' : '') : '') + (SPRING302.on ? '-302' : '') + (SPIRE316.on ? '-316' : '') + (FACE354.on ? '-354' + (low ? 'l' : '') : '');
  return m;
}
function wallN291(x, z, st, nrm, o) {
  const R = st * 1.45, g = 0.7, up = TILE291.wallUp;
  if (!rock291(x, z, R)) return;
  let ox = 0, oz = 0;
  const m = mesaAt291(x, z, R);
  if (m) {
    const t = m.top && Math.abs(mesaU291(m.top, x, z)) < Math.abs(mesaU291(m, x, z)) ? m.top : m;
    if (Math.abs(mesaU291(t, x, z)) > R) return;
    ox = mesaU291(t, x + g, z) - mesaU291(t, x - g, z); oz = mesaU291(t, x, z + g) - mesaU291(t, x, z - g);
  } else {
    if (Math.abs(hollowD291(x, z)) > R) return;
    ox = hollowD291(x - g, z) - hollowD291(x + g, z); oz = hollowD291(x, z - g) - hollowD291(x, z + g);
  }
  const l = Math.hypot(ox, oz);
  if (!(l > 1e-6)) return;
  const s = Math.sqrt(1 - up * up) / l;
  nrm[o] = ox * s; nrm[o + 1] = up; nrm[o + 2] = oz * s;
}
export function buildSandGround291({ scene, heightAt, low }) {
  const D = DESERT291, W = WIDE281, S = SAND281, T = TILE291, L = D.lat, st = L.st, CH = T.chunk, P = RIM287;
  const mat = sandMaterial291(low, AIR359.on ? { near: AIR359.face.near, low: { near: AIR359.faceLow.near } } : undefined);
  const group = new THREE.Group(); group.name = 'desert291-sand';
  const inForest = (x, z) => x < W.seam - 1e-6 && z > -32 + 1e-6 && z < 108 - 1e-6;
  const AP = P.apron ? 4 : 0;
  const AX340 = !/[?&](bug340|far340)=0\b/.test(typeof location !== 'undefined' ? location.search : '') ? (RIDGE373.on ? RIDGE373.apronX : [292, 322]) : P.apronX;
  const apronT = (a) => (a > AP ? -1 : (AP - a) / AP);
  const apronOut = (t) => (t < 0 ? 0 : P.apronRise + (P.apron - P.apronRise) * t);
  const lk = [0, 0, 0, 0], e = 0.5;
  const X292 = DESERT292.on, wq = [0, 0, 0, 0, 0, 0];
  const lods = [];
  const hN = new Float64Array(L.nx * L.nz).fill(NaN), nodeH = (x, z) => {
    const i = Math.round((x - L.x0) / st), j = Math.round((z - L.z0) / st); if (!(i >= 0 && j >= 0 && i < L.nx && j < L.nz)) return heightAt(x, z);
    const o = j * L.nx + i, h = hN[o]; return h === h ? h : (hN[o] = heightAt(L.x0 + i * st, L.z0 + j * st));
  };
  let tris = 0, tiles = 0, verts = 0;
  const n354 = { tiles: 0, walls: 0, tris: 0, verts: 0, ms: 0 }, t354 = typeof performance !== 'undefined' ? performance.now() : 0;
  const bank360 = (ci, cj) => CLIFF360.on && ci <= 0 && L.z0 + cj * st > CLIFF360.fine[0] && L.z0 + cj * st < CLIFF360.fine[1];
  const W8 = 8, west8 = (cj) => CLIFF360.broad && SOUTH361.on && cj >= 0 && cj < L.nz - 1 && L.z0 + cj * st < -22 && L.z0 + (cj + CH) * st > -53;
  const bare354 = (ci, cj) => {
    if (CLIFF360.on && ci === 0 && cj >= 0) return !bank360(ci, cj);
    if (ci < 0 || cj < 0 || ci >= L.nx - 1 || cj >= L.nz - 1) return true; if (L.x0 + ci * st >= W.back[1]) return false;
    for (let j = cj; j < Math.min(L.nz - 1, cj + CH); j++) for (let i = ci; i < Math.min(L.nx - 1, ci + CH); i++) { const xm = L.x0 + (i + 0.5) * st, zm = L.z0 + (j + 0.5) * st; if (xm < W.back[1] && (zm < W.z0 || zm > W.z1 || (inForest(xm, zm) && xm < W.seam - 12))) return true; }
    return false;
  };
  for (let cj = 0; cj < L.nz - 1; cj += CH) {
    for (let ci = west8(cj) ? -W8 : 0; ci < L.nx - 1; ci = ci < 0 ? 0 : ci + CH) {
      const i1 = ci < 0 ? 0 : Math.min(L.nx - 1, ci + CH), j1 = Math.min(L.nz - 1, cj + CH), cx = i1 - ci + 1, cz = j1 - cj + 1;
      const tx0 = L.x0 + ci * st, tz0 = L.z0 + cj * st, tx1 = L.x0 + i1 * st, tz1 = L.z0 + j1 * st;
      const F8 = ci < 0 ? new Float32Array(cx * cz) : null; if (F8) for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) F8[j * cx + i] = flank361(tx0 + i * st, tz0 + j * st);
      const FC8 = F8 || (ci === 0 && (west8(cj) || (CLIFF360.broad && bank360(ci, cj)))) ? new Float32Array(cx * cz) : null; if (FC8) for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) FC8[j * cx + i] = Math.max(sstep(0.0, 0.06, F8 ? F8[j * cx + i] : flank361(tx0 + i * st, tz0 + j * st)), top360(tx0 + i * st, tz0 + j * st), brink360(tx0 + i * st, tz0 + j * st));
      const cellOn = (i, j, s) => {
        if (F8) return s === 1 && Math.max(F8[j * cx + i], F8[j * cx + i + 1], F8[(j + 1) * cx + i], F8[(j + 1) * cx + i + 1]) > 0.002;
        const xm = tx0 + (i + s * 0.5) * st, zm = tz0 + (j + s * 0.5) * st;
        if (xm >= W.back[1]) return true;
        if (AIR359.on && zm < W.z0) return true;
        if (zm < W.z0 || (zm > W.z1 && !RIDGE373.on)) return false;
        if (s === 1 && rock360(xm, zm)) return true;
        return !(inForest(xm, zm) && xm < W.seam - 12);
      };
      let fringe = !!F8;
      if (tx0 < W.back[1]) for (let j = 0; j < cz - 1 && !fringe; j++) for (let i = 0; i < cx - 1; i++) if (!cellOn(i, j, 1)) { fringe = true; break; }
      const nv = cx * cz, ring = 2 * (cx + cz) - 4, tot = nv + ring;
      const pos = new Float32Array(tot * 3), nrm = new Float32Array(tot * 3), sand = new Float32Array(tot * 3), land = new Float32Array(tot * 4);
      const r292 = X292 ? new Float32Array(tot * 4) : null, q292 = X292 ? new Float32Array(tot * 2) : null;
      const bb = new THREE.Box3(), h354 = FACE354.on && X292 ? new Float64Array(nv) : null;
      for (let j = 0; j < cz; j++) for (let i = 0; i < cx; i++) {
        const gi = ci + i, gj = cj + j, x = L.x0 + gi * st, z = L.z0 + gj * st, k = j * cx + i;
        const h0 = nodeH(x, z), h = Number.isFinite(h0) ? h0 : 0; if (h354) h354[k] = h;
        const lift = F8 && gi < 0 ? -0.6 + 0.72 * sstep(0.0, 0.1, F8[k]) : x < W.seam + 3 && z > -32 && z < 108 ? 0.05 * (1 - sstep(W.seam + 0.6, W.seam + 2.6, x)) : lift386(x, z);
        const tX = AP && !OUT297.on ? apronT(L.nx - 1 - gi) : -1, tS = AP ? apronT(gj) : -1, tN = AP ? apronT(L.nz - 1 - gj) : -1;
        const kN = tN >= 0 ? sstep(AX340[0], AX340[1], x) : 0,   kS = tS >= 0 ? 1 : 0, kz = Math.max(kN, kS), up = Math.max(tX >= 0 ? 1 : 0, kz);
        pos[k * 3] = x + apronOut(tX); { const a9 = SOUTH361.on && tS >= 0 ? apron361(x, P.apronH) : P.apronH; pos[k * 3 + 1] = h + lift + up * (a9 < P.apronH ? a9 - h : Math.max(0, P.apronH - h)); }   pos[k * 3 + 2] = z + kN * apronOut(tN) - kS * apronOut(tS);
        bb.expandByPoint(TV.set(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]));
        const gx = (heightAt(x + e, z) - heightAt(x - e, z)) / (2 * e), gz = (heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
        const gl = Math.hypot(gx, 1, gz) || 1;
        nrm[k * 3] = -gx / gl; nrm[k * 3 + 1] = 1 / gl; nrm[k * 3 + 2] = -gz / gl;
        if (up > 0) { nrm[k * 3] *= 1 - up; nrm[k * 3 + 2] *= 1 - up; nrm[k * 3 + 1] += (1 - nrm[k * 3 + 1]) * up; }
        if (X292) { if (!wallN292(nodeH, x, z, st, nrm, k * 3, T.wallUp)) wallN291(x, z, st, nrm, k * 3); if (F8 && gi < 0) wall360(x, z, h, 4.2, W.rim.h, wq); else wall292(x, z, h, wq); r292[k * 4] = wq[0]; r292[k * 4 + 1] = wq[1]; r292[k * 4 + 2] = wq[2]; r292[k * 4 + 3] = wq[3]; q292[k * 2] = wq[4]; q292[k * 2 + 1] = wq[5];
          const SN = DESERT292.snap; if (SN && SN.on && !F8 && !in360(x, z)) {   const sx = wq[4] - x, sz = wq[5] - z, sd = Math.hypot(sx, sz); if (sd > 1e-3 && sd < SN.none) { const sk = Math.min(1 - SN.keep, SN.max / sd) * (1 - sstep(SN.full, SN.none, sd));   pos[k * 3] += sx * sk; pos[k * 3 + 2] += sz * sk; bb.expandByPoint(TV.set(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])); } } }
        else wallN291(x, z, st, nrm, k * 3);
        landK291(x, z, lk);
        sandAt291(x, z, sand, k * 3, lk);
        if (EDGE362.on && tS >= 0 && x > EDGE362.x[0] && x < EDGE362.x[1]) {
          const x9 = EDGE362.x[1] + st, t9 = (x - EDGE362.x[0]) / (EDGE362.x[1] - EDGE362.x[0]), s9 = (P.apronH + 14) * 6 * t9 * (1 - t9) / (EDGE362.x[1] - EDGE362.x[0]), l9 = Math.hypot(s9, 1);
          landK291(x9, z, lk); sandAt291(x9, z, sand, k * 3, lk); nrm[k * 3] = -s9 / l9; nrm[k * 3 + 1] = 1 / l9; nrm[k * 3 + 2] = 0;
          if (r292) { r292[k * 4] = 0; r292[k * 4 + 1] = 0; r292[k * 4 + 2] = -4; r292[k * 4 + 3] = -6; q292[k * 2] = x; q292[k * 2 + 1] = z; }
          pos[k * 3] = x + apronOut(tX); pos[k * 3 + 2] = z + kN * apronOut(tN) - kS * apronOut(tS);
        }
        if (F8 && gi < 0) { lk[0] = 1; lk[1] = lk[2] = lk[3] = 0; sand[k * 3] = 0; sand[k * 3 + 1] = 1; sand[k * 3 + 2] = 1; }
        land[k * 4] = lk[0]; land[k * 4 + 1] = lk[1]; land[k * 4 + 2] = lk[2]; land[k * 4 + 3] = lk[3];
      }
      const ringOf = new Int32Array(nv).fill(-1);
      let rn = 0;
      const low4 = (i, j, di, dj) => { let lo = Infinity; for (let q = -4; q <= 4; q++) { const a = clamp(i + di * q, 0, cx - 1), b = clamp(j + dj * q, 0, cz - 1); lo = Math.min(lo, pos[(b * cx + a) * 3 + 1]); } return lo; };
      const addRing = (i, j, di, dj) => {
        const k = j * cx + i;
        const yb = low4(i, j, di, dj) - T.skirt;
        if (ringOf[k] >= 0) { const q = ringOf[k]; pos[q * 3 + 1] = Math.min(pos[q * 3 + 1], yb); return; }
        const q = nv + rn++;
        ringOf[k] = q;
        pos[q * 3] = pos[k * 3]; pos[q * 3 + 1] = yb; pos[q * 3 + 2] = pos[k * 3 + 2];
        for (let c = 0; c < 3; c++) { nrm[q * 3 + c] = nrm[k * 3 + c]; sand[q * 3 + c] = sand[k * 3 + c]; }
        for (let c = 0; c < 4; c++) land[q * 4 + c] = land[k * 4 + c];
        if (r292) { for (let c = 0; c < 4; c++) r292[q * 4 + c] = r292[k * 4 + c]; q292[q * 2] = q292[k * 2]; q292[q * 2 + 1] = q292[k * 2 + 1]; }
      };
      for (let i = 0; i < cx; i++) { addRing(i, 0, 1, 0); addRing(i, cz - 1, 1, 0); }
      for (let j = 0; j < cz; j++) { addRing(0, j, 0, 1); addRing(cx - 1, j, 0, 1); }
      bb.min.y -= T.skirt + 0.5;
      const sphere = bb.getBoundingSphere(new THREE.Sphere());
      sphere.radius += 0.5;
      const aPos = new THREE.BufferAttribute(pos, 3), aNrm = new THREE.BufferAttribute(nrm, 3), aSand = new THREE.BufferAttribute(sand, 3), aLand = new THREE.BufferAttribute(land, 4);
      const aR292 = r292 ? new THREE.BufferAttribute(r292, 4) : null, aQ292 = q292 ? new THREE.BufferAttribute(q292, 2) : null;
      const aFC = FC8 ? (() => { const a = new Float32Array(tot * 4); for (let k = 0; k < nv; k++) { a[k * 4 + 1] = FC8[k]; a[k * 4 + 3] = 1; if (ringOf[k] >= 0) { a[ringOf[k] * 4 + 1] = FC8[k]; a[ringOf[k] * 4 + 3] = 1; } } return new THREE.BufferAttribute(a, 4); })() : null;
      const mcx = (tx0 + tx1) / 2, mcz = (tz0 + tz1) / 2, mcy = (bb.min.y + bb.max.y) / 2;
      const bank = bank360(ci, cj), fine = h354 && (bank || (!fringe && !(CLIFF360.on && ci === 0))) ? skin354((i, j) => { if (i >= 0 && j >= 0 && i < cx && j < cz) return h354[j * cx + i]; const q = nodeH(tx0 + i * st, tz0 + j * st); return Number.isFinite(q) ? q : 0; }, { cx, cz, pos, nrm, sand, land, r292, q292, face: FC8 }, st, bank ? (i, j) => cellOn(i, j, 1) : undefined, bank ? CLIFF360.skin : FACE354, low ? FACE354.low.cut : FACE354.cut, ci < 0 ? [1, 2, west8(cj - CH) ? 0 : 1, west8(cj + CH) ? 0 : 1] : [bank && CLIFF360.broad ? 2 : bare354(ci - CH, cj), bare354(ci + CH, cj), bare354(ci, cj - CH), bare354(ci, cj + CH)]) : null;
      const levelMesh = (s, skip = null) => {
        const idx = [];
        for (let j = 0; j + s <= cz - 1; j += s) for (let i = 0; i + s <= cx - 1; i += s) {
          if (!cellOn(i, j, s) || (skip && skip[j * (cx - 1) + i])) continue;
          const a = j * cx + i, b = a + s, c = a + s * cx, d = c + s;
          idx.push(a, c, b, b, c, d);
        }
        if (!idx.length) return null;
        const sk = (ka, kb, flip) => { const qa = ringOf[ka], qb = ringOf[kb]; if (flip) idx.push(ka, qa, kb, kb, qa, qb); else idx.push(ka, kb, qa, kb, qb, qa); };
        for (let i = 0; i + s <= cx - 1; i += s) {
          if (cellOn(i, 0, s) && !(skip && skip[i])) sk(i, i + s, false);
          if (cellOn(i, cz - 1 - s, s) && !(skip && skip[(cz - 2) * (cx - 1) + i])) sk((cz - 1) * cx + i, (cz - 1) * cx + i + s, true);
        }
        for (let j = 0; j + s <= cz - 1; j += s) {
          if (cellOn(0, j, s) && !(skip && skip[j * (cx - 1)])) sk(j * cx, (j + s) * cx, true);
          if (cellOn(cx - 1 - s, j, s) && !(skip && skip[j * (cx - 1) + cx - 2])) sk(j * cx + cx - 1, (j + s) * cx + cx - 1, false);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', aPos); g.setAttribute('normal', aNrm); g.setAttribute('aSand', aSand); g.setAttribute('aLand291', aLand);
        if (aR292) { g.setAttribute('aR292', aR292); g.setAttribute('aQ292', aQ292); }
        if (aFC && aR292) g.setAttribute('aD354', aFC);
        g.setIndex(idx);
        g.boundingSphere = sphere.clone();
        const mesh = new THREE.Mesh(g, mat);
        mesh.receiveShadow = true; mesh.castShadow = false;
        mesh.name = 'desert291-tile';
        mesh.userData.tris291 = idx.length / 3;
        return mesh;
      };
      const m0 = levelMesh(1);
      if (!m0) continue;
      tris += m0.userData.tris291; tiles++; verts += tot;
      const whole = !fringe && (cx - 1) % 4 === 0 && (cz - 1) % 4 === 0;
      const fineMesh = () => {
        const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
        g.setAttribute('position', f(fine.pos, 3)); g.setAttribute('normal', f(fine.nrm, 3)); g.setAttribute('aSand', f(fine.sand, 3)); g.setAttribute('aLand291', f(fine.land, 4)); g.setAttribute('aR292', f(fine.r292, 4)); g.setAttribute('aQ292', f(fine.q292, 2)); g.setAttribute('aD354', f(fine.dis, 4)); g.setAttribute('aN354', f(fine.dn, 4));
        g.setIndex(fine.idx); g.boundingSphere = sphere.clone(); g.boundingSphere.radius += 1;
        const w = new THREE.Mesh(g, mat); w.receiveShadow = true; w.castShadow = false; w.name = 'face354'; w.matrixAutoUpdate = false; w.updateMatrix();
        n354.tiles++; n354.walls += fine.walls; n354.tris += fine.idx.length / 3; n354.verts += fine.n; return w;
      };
      if (!whole) {
        let m1 = fine ? levelMesh(1, fine.skip) || m0 : m0; if (m1 !== m0) m1.add(fineMesh());
        else if (F8 && fine && fine.idx.length) { m1 = fineMesh(); m1.userData.tris291 = fine.idx.length / 3; }
        m1.matrixAutoUpdate = false; m1.updateMatrix();
        group.add(m1);
        lods.push({ levels: [m1], lod: null });
        continue;
      }
      const lod = new THREE.LOD();
      lod.name = 'desert291-lod';
      lod.position.set(mcx, mcy, mcz);
      const levels = fine ? [levelMesh(1, fine.skip) || m0, m0, levelMesh(2)] : [m0, levelMesh(2), levelMesh(4)];
      if (fine && levels[0] !== m0) {
        levels[0].add(fineMesh()); levels[0].userData.tris291 += fine.idx.length / 3;
      }
      const at354 = AIR359.on ? (low ? AIR359.faceLow : AIR359.face).tile : low ? FACE354.low.tile : FACE354.tile;
      levels.forEach((mesh, q) => {
        mesh.position.set(-mcx, -mcy, -mcz); mesh.matrixAutoUpdate = false; mesh.updateMatrix();
        lod.addLevel(mesh, q === 0 ? 0 : fine ? (q === 1 ? at354 : AIR359.on ? AIR359.walls : FACE354.far) : (AIR359.on ? AIR359.lod : T.lod)[q - 1], q === 0 ? 0 : T.hyst);
      });
      lod.matrixAutoUpdate = false; lod.updateMatrix();
      group.add(lod);
      lods.push({ levels, lod });
    }
  }
  scene.add(group);
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4();
  const inView = (camera) => {
    pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    let n = 0, draws = 0;
    const lv = [0, 0, 0];
    for (const t of lods) for (let q = 0; q < t.levels.length; q++) {
      const mesh = t.levels[q];
      if (!mesh.visible || !fr.intersectsSphere(mesh.geometry.boundingSphere)) continue;
      n += mesh.userData.tris291; draws++; lv[q]++;
    }
    return { tris: n, draws, levels: lv };
  };
  n354.ms = Math.round((typeof performance !== 'undefined' ? performance.now() : 0) - t354); if (typeof window !== 'undefined' && FACE354.on) window.__face354 = n354;
  return { group, tiles, tris, verts, mat, inView };
}
import { AIR359 } from './air359.js';
export const BEACON291 = { near: 150, far: 235, share: LAND306.on ? LAND306.far.share : [0.12, 0.46], shareD: [250, 340], minH: 0.011 };
export function ringBeacons291(mat) {
  const n = LANDMARKS291.length, fs = mat && mat.fragmentShader;
  if (!fs || !fs.includes('float strip = ') || !fs.includes('varying vec3 vRP;')) { console.warn('[desert291] the ring shader has changed: no far landmarks'); return false; }
  mat.uniforms.uB291 = { value: LANDMARKS291.map(() => new THREE.Vector4(0, 0.01, 0, 0)) };
  mat.uniforms.uC291 = { value: LANDMARKS291.map((L) => new THREE.Vector4(L.kind, 0, 0, 0)) };
  mat.fragmentShader = fs.replace('varying vec3 vRP;', `varying vec3 vRP; uniform vec4 uB291[${n}]; uniform vec4 uC291[${n}];`).replace('float strip = ', `
        // DESERT291 the far landmarks at their true bearings: a great dune (0), 見張り台地 in two stages (1), the spring's green (2)
        {
          float dA = (abs(dFdx(hz.x)) + abs(dFdy(hz.x)) + abs(dFdx(hz.y)) + abs(dFdy(hz.y))) * 0.19;
          float sd = hz.x * uSun.z - hz.y * uSun.x;
          for (int i = 0; i < ${n}; i++) {
            vec4 B = uB291[i], C = uC291[i];
            if (C.y < 0.004) continue;
            float s = (fract(az - B.x + 0.5) - 0.5) / B.y, da = abs(s), ax = dA / B.y;
            if (da > 1.5) continue;
            float hgt = B.z - B.w, m = 0.0;
            float lit = smoothstep(-0.35, 0.35, s * (sd < 0.0 ? -1.0 : 1.0)) * uDay;
            vec3 lc = uFog;
            if (C.x < 0.5) {
              float p = exp(-s * s * 2.6) * (1.0 + 0.1 * s) - 0.074;
              float top = B.w + hgt * max(p, 0.0) / 0.926 + 0.0012 * rN(vec2(az * 900.0, 2.0));
              m = (1.0 - smoothstep(top - aa, top + aa, e)) * step(0.0, p);
              lc = mix(vec3(0.5, 0.42, 0.38), vec3(0.93, 0.76, 0.52), lit);
              lc *= 0.95 + 0.08 * rN(vec2(az * 700.0, e * 260.0));
            } else if (C.x < 1.5) {
              float h1 = B.w + hgt * 0.5, s2 = abs(s - 0.1);
              float m1 = (1.0 - smoothstep(1.0 - ax, 1.0 + ax, da)) * (1.0 - smoothstep(h1 - aa, h1 + aa, e));
              float m2 = (1.0 - smoothstep(0.47 - ax, 0.47 + ax, s2)) * (1.0 - smoothstep(B.z - aa, B.z + aa, e));
              m = max(m1, m2);
              float y = (e - B.w) / max(hgt, 1e-4);
              // (its strata: level bands that wander a little along the face - no per-cell jitter, which read as bars)
              float st = 0.5 + 0.5 * sin(y * 30.0 + 0.7 * sin(az * 1900.0) + 0.5 * sin(az * 5300.0 + 1.3));
              lc = mix(vec3(0.34, 0.24, 0.2), vec3(0.74, 0.5, 0.33), lit * 0.8 + 0.1) * (0.88 + 0.16 * st);
            } else {
              float top = B.w + hgt * (0.5 + 0.5 * rN(vec2(az * 5200.0, 7.0))) * (1.0 - smoothstep(0.7, 1.0, da));
              m = (1.0 - smoothstep(top - aa, top + aa, e)) * (1.0 - smoothstep(0.96, 1.0, da));
              lc = vec3(0.28, 0.37, 0.19) * (0.8 + 0.3 * rN(vec2(az * 2600.0, 3.0)));
            }
${LAND306.on ? `            if (C.x < 0.5) lc *= vec3(${LAND306.far.dune.map((v) => v.toFixed(3)).join()}); else if (C.x < 1.5) lc *= vec3(${LAND306.far.mesa.map((v) => v.toFixed(3)).join()});
` : ''}            lc = mix(uFog, lc * mix(0.3, 1.0, uDay), C.z);
            col = mix(col, lc, m * C.y);
            cover = max(cover, m * C.y);
          }
        }
        float strip = `);
  if (DESERT292.on) { const s = mat.fragmentShader, i0 = s.indexOf('} else if (C.x < 1.5) {'), i1 = s.indexOf('} else {', i0); if (i0 > 0 && i1 > i0) mat.fragmentShader = s.slice(0, i0 + 23) + beaconMesa292() + '\n            ' + s.slice(i1); }
  mat.needsUpdate = true;
  return true;
}
const BO291 = { az: 0, half: 0, top: 0, foot: 0, k: 0, d: 0 };
export function ringFrame291(U, cx, cy, cz, lift = 0) {
  if (!U || !U.uB291) return;
  const P = BEACON291;
  for (let i = 0; i < LANDMARKS291.length; i++) {
    const L = LANDMARKS291[i];
    beacon291(L, cx, cy, cz, BO291, P.near, P.far);
    const foot = BO291.foot + lift, top = Math.max(BO291.top + lift, foot + (L.kind === 2 ? P.minH : 0.004));
    U.uB291.value[i].set(BO291.az, BO291.half, top, foot);
    U.uC291.value[i].set(L.kind, AIR359.on ? 0 : BO291.k, P.share[0] + (P.share[1] - P.share[0]) * sstep(P.shareD[0], P.shareD[1], BO291.d), 0);
  }
}
function partsOf(root) {
  const out = [];
  if (!root) return out;
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((m) => { if (m.isMesh) out.push({ mesh: m, rel: inv.clone().multiply(m.matrixWorld) }); });
  return out;
}
export function dressDesert291({ scene, assets, heightAt, colliders, rock, d281, ground }) {
  const D = DESERT291, T = TILE291, out = { rocks: 0, scrub: 0, green: 0 };
  const keep = (x, z) => { for (const r of D.rests) if (Math.hypot(x - r.at[0], z - r.at[1]) < 7) return false; return true; };
  if (rock) {
    const rr = rng(T.talus.seed);
    const put = (x, z, sc) => {
      if (!keep(x, z)) return false;
      try {
        const turn = rr() * Math.PI * 2;
        if (FACE354.on && [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].some(([a, b]) => Math.abs(heightAt(x + a, z + b) - heightAt(x, z)) > 1.4)) return false;
        const root = rock(x, z, turn, sc);
        if (root) { root.position.y -= 0.24 * sc; if (d281 && d281.roots) d281.roots.push(root); }
        out.rocks++;
        return true;
      } catch (err) { return false; }
    };
    for (const m of D.mesa.list) if (!m.r316) {
      const n = T.talus.per[0] + Math.floor(rr() * (T.talus.per[1] - T.talus.per[0] + 1)), a0 = rr() * 6.283;
      for (let k = 0; k < n; k++) {
        const a = a0 + (k + (rr() - 0.5) * 0.7) * 6.283 / n, c = Math.cos(a), s = Math.sin(a);
        let d = m.r;
        for (let q = 0; q < 24 && mesaU291(m, m.x + c * d, m.z + s * d) < 0; q++) d += 1;
        d += T.talus.out[0] + rr() * (T.talus.out[1] - T.talus.out[0]) + 1;
        put(m.x + c * d, m.z + s * d, T.talus.scale[0] + rr() * (T.talus.scale[1] - T.talus.scale[0]));
      }
    }
    for (const [x, z, sc] of blocks360()) put(x, z, sc);
    for (let x = 262; !DESERT292.on && x < D.wadi.x1 - 20; x += 34 + rr() * 22) {
      const side = rr() < 0.5 ? -1 : 1, zc = D.wadi.z0 - (x - D.wadi.x0) / D.wadi.fall + D.wadi.sway[0] * Math.sin((x - D.wadi.x0) * D.wadi.sway[1]);
      const inBed = rr() < 0.4, off = inBed ? (rr() - 0.5) * 6 : side * (D.wadi.half + 4.5 + rr() * 5);
      const z = zc + off;
      if (!inBed && rock291(x, z, 2.5)) continue;
      put(x, z, inBed ? 1.2 + rr() * 0.9 : 1.6 + rr() * 1.4);
    }
    for (const s of D.spots) if (s.rocks) for (const [x, z, k] of scatter291(s, s.rocks, 1)) put(x, z, s.rs[0] + (s.rs[1] - s.rs[0]) * k);
    out.spire316 = dressSpire316({ rock, d281 });
    if (DESERT292.on) { try { out.d292 = dress292({ scene, heightAt, rock, d281, put, low: !!(ground && ground.mat && ground.mat.userData.u281 && ground.mat.userData.u281.uLow281.value > 0.5) }); } catch (e) { console.warn('[desert292] not dressed: ' + (e && e.message)); } }
  }
  const under = assets && assets.props && (assets.props.getObjectByName('UndergrowthFar') || assets.props.getObjectByName('Undergrowth'));
  if (under) {
    const r = rng(T.scrub.seed), A = D.walk, dry = [], green = [];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
    const add = (list, x, z, k) => {
      const g = heightAt(x, z);
      if (!Number.isFinite(g)) return;
      const sc = (T.scrub.scale[0] + r() * (T.scrub.scale[1] - T.scrub.scale[0])) * k, yw = r() * Math.PI * 2, hy = sc * (0.7 + r() * 0.3), K6 = LAND306.heart;
      m4.compose(pv.set(x, g - 0.05, z), q.setFromEuler(eu.set(0, yw, 0)), sv.set(sc, hy, sc));
      list.push(m4.clone());
      if (LAND306.on) list.push(m4.compose(pv, q.setFromEuler(eu.set(0, yw + K6.turn, 0)), sv.set(sc * K6.scale, hy * K6.up, sc * K6.scale)).clone());
    };
    for (let i = 0; i < 9000 && dry.length < T.scrub.n * (LAND306.on ? 2 : 1); i++) {
      const x = 150 + r() * (A.x1 - 154), z = A.z0 + 4 + r() * (A.z1 - A.z0 - 8);
      if (!desertOpen291(x, z, -3) || !(newK291(x, z) >= 1) || rimDes291(x, z, true) > 0) continue;
      if (saltK291(x, z) > 0.03) continue;
      const bed = z < -240 && hollowD291(x, z) < -1.5;
      if (!bed && rock291(x, z, 2)) continue;
      if (r() > (bed ? 1 : z > D.walk.cut.z ? 0.06 : 0.3)) continue;
      add(dry, x, z, bed ? 0.9 : 0.75);
    }
    const hm = [0, 0, 0, 0], HC = D.feat.hum.cell;
    D.feat.hums.forEach((f, fi) => {
      for (let j = Math.floor((f[1] - f[3]) / HC); j <= Math.ceil((f[1] + f[3]) / HC); j++) for (let i = Math.floor((f[0] - f[2]) / HC); i <= Math.ceil((f[0] + f[2]) / HC); i++) {
        if (!hum291(i, j, hm) || ((hm[0] - f[0]) / f[2]) ** 2 + ((hm[1] - f[1]) / f[3]) ** 2 > 0.8) continue;
        add(fi === 0 ? green : dry, hm[0], hm[1], 1.15);
      }
    });
    for (const s of D.spots) if (s.scrub) for (const [x, z] of scatter291(s, s.scrub, 4, 0.4)) add(dry, x, z, 1.0);
    const S = D.spring;
    for (let i = 0; i < 2000 && green.length < (T.scrub.spring + 40) * (LAND306.on ? 2 : 1); i++) {
      const a = r() * 6.283, d = S.pool.r * 0.8 + r() * (S.r * 0.75 - S.pool.r * 0.8), x = S.x + Math.cos(a) * d, z = S.z + Math.sin(a) * d;
      if (!(hollowD291(x, z) < -2) || !keep(x, z) || springDepth302(x, z, heightAt(x, z)) > 0.06) continue;
      add(green, x, z, 1.1);
    }
    const parts = partsOf(under);
    const inst = (list, name) => {
      if (!list.length) return;
      if (AIR359.on && list.length > 24) {
        const cells = new Map(), C = AIR359.scrub; for (const im of list) { const k = Math.floor(im.elements[12] / C) + ',' + Math.floor(im.elements[14] / C); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(im); }
        for (const l of cells.values()) if (l.length < list.length) instOne(l, name); else instOne(l, name);
        return;
      }
      instOne(list, name);
    };
    const instOne = (list, name) => {
      for (const part of parts) {
        const mesh = new THREE.InstancedMesh(part.mesh.geometry, part.mesh.material, list.length);
        list.forEach((im, i) => mesh.setMatrixAt(i, im.clone().multiply(part.rel)));
        mesh.castShadow = false; mesh.receiveShadow = false;
        mesh.computeBoundingSphere();
        mesh.name = name;
        scene.add(mesh);
      }
    };
    inst(dry, 'wide281-scrub'); inst(green, 'desert291-green');
    out.scrub = dry.length; out.green = green.length;
  }
  return out;
}
