import { FACE354, skin354 } from './face354.js';
const Q356 = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const FACE356 = {
  on: FACE354.on && !(Q356 && Q356.get('face356') === '0'),
  skin: { ...FACE354, line: [1.25, 1.95, 0], amp: [1.6, 5], lean: 4, step: [0.62, 0.55, 0.3, 1.1] },
  from: 92,
  keep: 30,
  rim: 5,
  flight: 2,
};
const F1 = new Float32Array(1), I1 = new Uint32Array(F1.buffer);
export const half356 = (v) => {
  F1[0] = v; const x = I1[0], s = (x >>> 16) & 0x8000, e = (x >>> 23) & 255, m = x & 0x7fffff;
  return e < 103 ? s : e < 113 ? s | ((m | 0x800000) >>> (126 - e)) : e > 142 ? s | 0x7bff : s | ((e - 112) << 10) | (m >>> 13);
};
const bytes = (a) => { const o = new Uint8Array(a.length); for (let i = 0; i < o.length; i++) { const v = a[i] * 255 + 0.5; o[i] = v < 0 ? 0 : v > 255 ? 255 : v; } return o; };
const halves = (a) => { const o = new Uint16Array(a.length); for (let i = 0; i < o.length; i++) o[i] = half356(a[i]); return o; };
const by4 = (a) => { const n = a.length / 3, o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = a[i * 3]; o[i * 4 + 1] = a[i * 3 + 1]; o[i * 4 + 2] = a[i * 3 + 2]; } return o; };
export function pack356(J) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0, n = J.n, m = FACE356.rim, w = n + 2 * m, H = (i, j) => J.H[(j + m) * w + i + m], tu = new Set(J.turned);
  const line = new Float32Array(n * n * 2); for (let k = 0; k < n * n; k++) { line[k * 2] = J.pos[k * 3]; line[k * 2 + 1] = J.pos[k * 3 + 2]; }
  const s = skin354(H, { cx: n, cz: n, pos: J.pos, nrm: J.nrm, sand: J.sand, land: J.land, r292: J.out, q292: line, more: [[J.lk, 4]], ad: (i, j) => !tu.has(j * (n - 1) + i) }, J.st, undefined, FACE356.skin, J.cut, J.pin);
  if (!s || !s.idx.length) return { id: J.id, n: 0 };
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < s.pos.length; i++) { const v = s.pos[i], q = i % 3; if (v < lo[q]) lo[q] = v; if (v > hi[q]) hi[q] = v; }
  const nr = by4(s.nrm), ni = new Int16Array(nr.length); for (let i = 0; i < ni.length; i++) ni[i] = Math.round(nr[i] * 32767);
  return {
    id: J.id, n: s.n, skip: s.skip, pos: Float32Array.from(s.pos), nrm: ni, sand: bytes(by4(s.sand)), land: bytes(s.land), out: bytes(s.r292), lk: bytes(s.more[0]), dis: halves(s.dis), dn: halves(s.dn),
    idx: s.n < 65536 ? Uint16Array.from(s.idx) : Uint32Array.from(s.idx), ball: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 + 1.5],
    ms: (typeof performance !== 'undefined' ? performance.now() : 0) - t0,
  };
}
export const parts356 = (R) => (R.n ? [R.skip, R.pos, R.nrm, R.sand, R.land, R.out, R.lk, R.dis, R.dn, R.idx].map((a) => a.buffer) : []);
export function punch356(I, T, N, skip, sides) {
  for (let k = 0; k < N * N; k++) if (skip[k]) I.fill(0, k * 6, k * 6 + 6);
  for (let k = 0; k < N; k++) for (let e = 0; e < 4; e++) {
    const cell = e === 0 ? k : e === 1 ? (N - 1) * N + k : e === 2 ? k * N : k * N + N - 1, o = N * N * 6 + k * 24 + e * 6;
    if (skip[cell] && (sides >> e) & 1) I.fill(0, o, o + 6); else for (let q = 0; q < 6; q++) I[o + q] = T[o + q];
  }
}
export function makeFaces356(THREE, get) {
  const { group, material, topo, N, low } = get, n = N + 1, cut = low ? FACE354.low.cut : FACE354.cut;
  const stat = { on: false, asked: 0, made: 0, none: 0, kept: 0, tris: 0, verts: 0, workMs: 0, workWorst: 0, hereWorst: 0, dead: false };
  let work = null, gen = 0, flight = 0; const got = [], asked = new Map(), kept = new Set();
  try {
    work = new Worker(new URL('./face356-work.js', import.meta.url), { type: 'module' });
    work.onmessage = (e) => { flight--; got.push(e.data); };
    work.onerror = (e) => { stat.dead = true; if (typeof console !== 'undefined') console.warn('[face356] no worker: the rock walls as they were (' + (e && e.message) + ')'); };
    stat.on = true;
  } catch { stat.dead = true; }
  const sidesOf = (c) => { const z = (a, b) => { const q = get.at(a, b); return !!q && q.cur === 0; }; return (z(c.ci, c.cj - 1) ? 1 : 0) | (z(c.ci, c.cj + 1) ? 2 : 0) | (z(c.ci - 1, c.cj) ? 4 : 0) | (z(c.ci + 1, c.cj) ? 8 : 0); };
  const punch = (c) => { const f = c.f356, I = c.mesh.geometry.index; f.sides = sidesOf(c); punch356(I.array, topo, N, f.skip, f.sides); I.needsUpdate = true; };
  const free = (c) => { const f = c.f356; if (f && f.mesh) { group.remove(f.mesh); f.mesh.geometry.dispose(); stat.tris -= f.tris; stat.verts -= f.verts; } kept.delete(c); c.f356 = null; stat.kept = kept.size; };
  const ask = (c) => {
    const A = c.mesh.geometry.attributes, k = n * n, m = FACE356.rim, w = n + 2 * m, H = new Float32Array(w * w), HD = get.HD(), NX = get.NX(), NZ = get.NZ(), i0 = c.ci * N, j0 = c.cj * N;
    const X = get.ext;
    for (let j = -m; j < n + m; j++) for (let i = -m; i < n + m; i++) { const a = i0 + i, b = j0 + j, v = X && (a < 0 || b < 0 || a >= NX || b >= NZ) ? X(a, b) : NaN; H[(j + m) * w + i + m] = v === v ? v : HD[Math.min(NZ - 1, Math.max(0, b)) * NX + Math.min(NX - 1, Math.max(0, a))]; }
    let lo = Infinity, hi = -Infinity; for (const h of H) { if (h < lo) lo = h; if (h > hi) hi = h; }
    if (hi - lo < FACE354.span) { c.f356 = { st: 3 }; stat.none++; return; }
    const J = { id: ++stat.asked, n, st: get.st, H, pos: A.position.array.slice(0, k * 3), nrm: A.normal.array.slice(0, k * 3), sand: A.aSand.array.slice(0, k * 3), land: A.aLand291.array.slice(0, k * 4), out: A.aOut297.array.slice(0, k * 4), lk: A.aLk297.array.slice(0, k * 4), turned: Uint16Array.from(get.turned(c)), cut, pin: [!get.at(c.ci - 1, c.cj), !get.at(c.ci + 1, c.cj), !get.at(c.ci, c.cj - 1), !get.at(c.ci, c.cj + 1)].map((v) => (v && X ? 2 : v)) };
    c.f356 = { st: 1 }; asked.set(J.id, { c, gen }); flight++;
    work.postMessage(J, [J.H, J.pos, J.nrm, J.sand, J.land, J.out, J.lk, J.turned].map((a) => a.buffer));
  };
  const take = (R) => {
    const q = asked.get(R.id); asked.delete(R.id); if (!q || q.gen !== gen) return false;
    const c = q.c; if (!R.n) { c.f356 = { st: 3 }; stat.none++; return false; }
    const g = new THREE.BufferGeometry(), a = (name, arr, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(arr, size, norm)), hf = (name, arr) => g.setAttribute(name, new THREE.Float16BufferAttribute(arr, 4));
    a('position', R.pos, 3, false); a('normal', R.nrm, 4, true); a('aSand', R.sand, 4, true); a('aLand291', R.land, 4, true); a('aOut297', R.out, 4, true); a('aLk297', R.lk, 4, true); hf('aD354', R.dis); hf('aN354', R.dn);
    g.setIndex(new THREE.BufferAttribute(R.idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(R.ball[0], R.ball[1], R.ball[2]), R.ball[3]);
    const mesh = new THREE.Mesh(g, material); mesh.name = 'face356'; mesh.receiveShadow = true; mesh.castShadow = false; mesh.matrixAutoUpdate = false; mesh.updateMatrix(); mesh.visible = false; group.add(mesh);
    c.f356 = { st: 2, mesh, skip: R.skip, sides: -1, tris: R.idx.length / 3, verts: R.n }; kept.add(c);
    stat.made++; stat.kept = kept.size; stat.tris += c.f356.tris; stat.verts += R.n; stat.workMs += R.ms; stat.workWorst = Math.max(stat.workWorst, Math.round(R.ms));
    if (c.cur === 0 && c.mesh) { punch(c); mesh.visible = true; }
    return true;
  };
  return {
    stat,
    filled(c) { if (c.f356 && c.f356.st === 2) { punch(c); c.f356.mesh.visible = true; } },
    left(c) { if (c.f356 && c.f356.mesh) c.f356.mesh.visible = false; },
    clear(chunks) { gen++; asked.clear(); for (const c of chunks) if (c.f356) free(c); kept.clear(); got.length = 0; stat.kept = 0; },
    frame(chunks, changed) {
      if (stat.dead || !work) return;
      const t0 = performance.now();
      while (got.length) if (take(got.shift())) break;
      if (changed) for (const c of kept) if (c.cur === 0 && c.mesh && sidesOf(c) !== c.f356.sides) { const I = c.mesh.geometry.index; c.f356.sides = sidesOf(c); punch356(I.array, topo, N, c.f356.skip, c.f356.sides); I.needsUpdate = true; }
      while (flight < FACE356.flight) {
        let b = null; for (const c of chunks) if (c.cur === 0 && c.mesh && !c.f356 && c.d < FACE356.from && (!b || c.d < b.d)) b = c;
        if (!b) break; ask(b);
      }
      if (kept.size > FACE356.keep) { let f = null; for (const c of kept) if (c.cur !== 0 && (!f || c.d > f.d)) f = c; if (f) free(f); }
      stat.hereWorst = Math.max(stat.hereWorst, Math.round((performance.now() - t0) * 10) / 10);
    },
    busy: () => flight + got.length,
    missing(chunks) { let d = Infinity; for (const c of chunks) if (c.cur === 0 && c.mesh && (!c.f356 || c.f356.st === 1) && c.d < d) d = c.d; return d; },
  };
}
