import * as THREE from 'three';
import { SEA } from './outer297.js';
import { createOuter297 } from './land297-view.js';
import { SOUTH361, inSouth361, southLand361, southStore361, behind361, wayD361, flank361 } from './south361.js';
import { cornerK361, EDGE362 } from './coast361.js';
import { vnoise } from './outer297-hash.js';
import { CLIFF360, rim360 } from './cliff360.js';
import { sandAt291 } from './desert291-view.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const VIEW361 = { wood: 96, hill: 260, shore: 430, sand: 392, front: 41, east: -230, reach: 560, dry: [-8.5, -6.9], coast: [-300, 760] };
export function createSouth361({ scene, assets, colliders, low, renderer, lens = null, outer = null, heightAt }) {
  if (!SOUTH361.on || !outer) return null;
  const S = SOUTH361, B = S.bounds, V = VIEW361, DRY = { depth: 0, y: SEA, kind: 0 };
  const ix = Math.round((S.x0 - B.x0) / S.step), jz = Math.round((S.bay - B.z0) / S.step), K = 5;
  const keep = (H, nx, nz) => { const C = Float32Array.from(H); return () => { for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (i >= nx - K || j >= nz - K || (i < ix + K && j > jz - K)) H[j * nx + i] = C[j * nx + i]; }; };
  const host = {
    tag: 'south361', on: () => S.on, bounds: B, land: southLand361, store: southStore361, build: () => {},
    h: heightAt, water: () => DRY, thorn: () => [], thornCap: 1, thornCols: 0, cols: 320,
    blend: 0, beyond: true, under: (x, z) => (x > 43 && z > -54 ? CLIFF360.sink * sstep(0.1, 0.3, flank361(x, z)) : 0), own: inSouth361, tuftK: (x, z) => sstep(0, 3, S.z1 - z) * sstep(0, 2.5, S.x1 - x), share: null, turf: null,
    live: (x, z) => z < -16 && z > B.z0 - 20 && x > -88 && x < 74,
    k: () => 0, near: (x, z) => x > V.east && (x < V.sand || (EDGE362.on && z < V.coast[0] && x < V.coast[1])) && z > B.z0 - V.reach && z < 260, far: 300, farK: () => 0,
    sight: (x, z) => (x > 64 ? 1e9 : Math.max(z > 20 ? V.wood : V.wood + (V.hill - V.wood) * sstep(18, 44, x), V.wood + (V.shore - V.wood) * sstep(-150, -200, z))),
    skip: (cls, x, z, fx) => fx > 66 && (fx >= V.sand || x < V.front || (cls === 'bush' && x < 52)),
    pool: [8, 8], cap: { tree: 900, rock: 520, bush: 1900, reed: 4, log: 70 }, nearCap: { tree: 96, rock: 90, bush: 360, reed: 4, log: 16 },
    keep, surf: null, sheet: () => {}, photos: outer.photos, ground: outer.ground,
  };
  const view = createOuter297({ scene, assets, colliders, low, renderer, lens, host });
  if (!view) return null;
  const strips = [], SQ = [0, 0, 0];
  const onSand = (x, z) => {
    const st = S.step, i = Math.floor((x - S.x1) / st + 1e-6), j = Math.floor((z + 472) / st + 1e-6), u = (x - S.x1) / st - i, v = (z + 472) / st - j, at = (a, b) => heightAt(S.x1 + a * st + (a ? 0 : 1e-4), -472 + b * st);
    const b = at(i + 1, j), c = at(i, j + 1);
    if (u + v <= 1) { const a = at(i, j); return a + u * (b - a) + v * (c - a); }
    const d = at(i + 1, j + 1); return d + (1 - u) * (c - d) + (1 - v) * (b - d);
  };
  function strip(name, x0, x1, z0, z1, st, share, ground = heightAt) {
    const nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), w = nx + 1, c = w * (nz + 1), A = { position: [3], normal: [3], aSand: [3], aLand291: [4], aOut297: [4], aLk297: [4] }, q = [0, 0, 0, 0, 0], top = name === 'brink', sea = name === 'corner';
    for (const k in A) A[k].push(new Float32Array(c * A[k][0]));
    const on = new Uint8Array(c), I = [];
    const PD = 7, w2 = nx + 1 + 2 * PD, LV = top ? new Float32Array(w2 * (nz + 1 + 2 * PD)) : null; let RW = null;
    if (LV) {
      const h2 = nz + 1 + 2 * PD, t = new Float32Array(w2 * h2), e = 0.5;
      for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) { const x = x0 + (i - PD) * st, z = z0 + (j - PD) * st; LV[j * w2 + i] = 1 - sstep(0.55, 0.95, Math.hypot(heightAt(x - e, z) - heightAt(x + e, z), heightAt(x, z - e) - heightAt(x, z + e)) / (2 * e)); }
      RW = Float32Array.from(LV);
      for (let p = 0; p < 6; p++) {
        for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) t[j * w2 + i] = (LV[j * w2 + Math.max(0, i - 1)] + 2 * LV[j * w2 + i] + LV[j * w2 + Math.min(w2 - 1, i + 1)]) / 4;
        for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) LV[j * w2 + i] = (t[Math.max(0, j - 1) * w2 + i] + 2 * t[j * w2 + i] + t[Math.min(h2 - 1, j + 1) * w2 + i]) / 4;
      }
    }
    for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
      const lip = top && i === 0, x = lip ? x0 - 0.08 : x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, e = 0.5, h = lip ? Math.max(heightAt(x, z), ground(x0, z)) + 0.018 : ground(x, z);
      const gx = (heightAt(x - e, z) - heightAt(x + e, z)) / (2 * e), gz = (heightAt(x, z - e) - heightAt(x, z + e)) / (2 * e), g = Math.hypot(gx, gz), l = 1 / Math.sqrt(g * g + 1), f0 = top ? flank361(x, z) : 0, steep = top || sea ? 0 : sstep(0.85, 1.15, g);
      const fl = f0 * (0.7 + 0.6 * vnoise(361, 77, x * 0.8, z * 0.8));
      const lv = LV ? Math.max(sstep(-0.26, 0.08, LV[(j + PD) * w2 + i + PD] - (0.82 + 0.12 * vnoise(361, 78, x * 0.45, z * 0.45))), 1 - sstep(S.x1 + 0.1, S.x1 + 1.0, x)) : 1;
      let er = 1; if (RW) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) er = Math.min(er, RW[(j + PD + b) * w2 + i + PD + a]);
      const cov = share(x, z) * (top || sea ? 1 - sstep(0.8, 1.25, g) : 1) * lv * er * (1 - sstep(0.03, 0.1, fl));
      const dry = sea ? sstep(V.dry[0], V.dry[1], h) : 0;
      if (sea) { q[0] = q[1] = q[2] = q[3] = 0; q[4] = 0.3; } else if (!view.shareAt(clamp(x, S.x0 + 0.1, S.x1 - 0.1), Math.min(z, S.z1 - 0.1), q)) { q[0] = 0.3; q[1] = 0.6; q[2] = 0; q[3] = 0; q[4] = 0.7; }
      const way = 1 - sstep(0.7, 1.8, wayD361(x, z));
      on[k] = cov > 0.03 ? 1 : 0;
      A.position[1].set([x, h + (sea ? 0.05 : top ? (x < S.x1 + 0.01 ? 0.012 : 0.07) : z < S.z1 + 1e-6 ? 0.012 : 0.075), z], k * 3); A.normal[1].set([gx * l, l, gz * l], k * 3);
      if (dry > 0) { sandAt291(x, z, SQ); A.aSand[1].set([SQ[0] * dry, 1 + (SQ[1] - 1) * dry, 1 + (SQ[2] - 1) * dry], k * 3); } else A.aSand[1].set([0, 1, 1], k * 3);
      A.aLand291[1].set([steep, dry, 0, 0], k * 4); A.aOut297[1].set([q[0] * (1 - way) * (1 - steep), q[1] * (1 - way) * (1 - steep), sea ? 1 : 0, sea ? 0 : way], k * 4); A.aLk297[1].set([cov, 0, q[4], 1], k * 4);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * w + i; if (on[a] || on[a + 1] || on[a + w] || on[a + w + 1]) I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    if (!I.length) return;
    const g = new THREE.BufferGeometry();
    for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k][1], A[k][0]));
    g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, view.ground); m.name = 'south361-' + name; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); view.group.add(m); strips.push(m);
  }
  function lay() {
    for (const m of strips.splice(0)) { view.group.remove(m); m.geometry.dispose(); }
    strip('bank', S.x0, S.x1, S.z1, -19.4, 0.7, (x, z) => (1 - sstep(S.z1 + 0.6, -20.5, z)) * (x > 42 ? 1 - sstep(0.08, 0.2, flank361(x, z)) : 1));
    const over = (x, z) => { if (x < S.x1 + 0.01) return z > -33 ? 1 - sstep(-31, -24, z) : 1; const b = behind361(x, z); return Math.max(sstep(0.3, 3.4, b), 1 - sstep(S.x1, S.x1 + 1.2, x)) * sstep(0, 0.8, b) * (z > -33 ? 1 - sstep(-31, -24, z) : 1); };
    const wetK = (x, z) => { const k = cornerK361(x, z) * sstep(0.4, 2.4, -rim360(x, z)); if (!(k > 0)) return 0; const h = onSand(x, z); return k * (1 - sstep(-6.6, -4.6, h)) * sstep(-10.1, -9.35, h); };
    strip('corner', S.x1, S.x1 + 108 * S.step, -472, -472 + 80 * S.step, S.step, wetK, onSand);
    if (EDGE362.on) for (let a = 108; a < 484; a += 96) strip('corner', S.x1 + a * S.step, S.x1 + Math.min(484, a + 96) * S.step, -472, -472 + 40 * S.step, S.step, wetK, onSand);
    for (let k = 336; k > 20; k -= 60) strip('brink', S.x1, S.x1 + 8 * S.step, -472 + Math.max(20, k - 60) * S.step, -472 + k * S.step, S.step / 2, over, onSand);
  }
  return {
    view, host, group: view.group, tall313: view.tall313, strips,
    rebuild(h) { view.rebuild(h); lay(); },
    trees: () => view.stand361(),
    frame: (dt, focus, camera, sc) => view.frame(dt, focus, camera, sc),
    readout(camera) { const r = view.readout(camera); return { buildMs: r.buildMs, level: r.level, tris: r.tris, draws: r.draws, inst: r.inst, idraws: r.idraws, solid: r.solid, ferns: r.ferns, thick: r.thick, worstMs: r.worstMs, kit: r.kit }; },
  };
}
