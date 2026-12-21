import { ROCK244 } from './rock244.js';
import { TEACH243, ROPE243, clear243 } from './rope243.js';
import { findRappel241 } from './rope241.js';
import { ROPE247 } from './rope247.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const CRAG245 = {
  on: !/[?&]crag245=0\b/.test(Q) && ROCK244.on,
  place: 'rimLookout',
  model: { file: 'assets/models/crag245.glb', name: 'Crag245', top: 9.0, lowTex: 1024, lowNormal: 512, midTex: 2048, tint: [0.9, 0.89, 0.87], normal: 1.25 },
  at: [36.3, 389.6], yaw: -Math.PI / 2, sink: 0.6, s: 1,
  field: { step: 0.25, pad: 0.75, min: 0.06, grad: 0.85, band: 1.25, line: 0.75, lineX: 39.2, wide: 60, fillX: 38.6 },
  body: { h: 1.2, r: 1.1, step: 1.6, under: 0.03 },
  clear: { h: 0.25, pad: 0.5, names: /^Area22[789] (?!Boulder|Rock|Cliff|Ground|Pool|Steam|Slime|Water)/, logPad: 1.0 },
  cliffs: [
    [0.2, 0.3, 4.7, -1.72, 0.36, 1.0, 1.0, 1.0, 1],
  ],
  scree: [
    [-1.2, -10.2, 0.4, 5.2, 0.8], [0.3, -10.9, 0.5, 1.9, 1.0],
    [-5.6, 4.6, 0.35, 0.3, 0.6], [-5.9, -6.8, 0.35, 4.1, 0.7],
  ],
  back: { x: 2.65, z0: -4.2, z1: 4.4, step: 1.1, r: 0.6 },
  pine: { at: [1.75, 2.9], s: 0.34, lean: [0.3, -0.16], squat: 0.72, yaw: 2.2, sink: 0.25 },
  view: {
    T: 3.0, hold: 2.2, back: 3.4, pitch: 0.5, rest: 0.3, yawRate: 1.6, out: 6, idle: 0.35,
    look: [9, 386],
    name: '湯の沢の見晴らし岩', sub: '湯気の立つ池と、大蝦蟇の湯溜まりが足もとに広がる',
  },
  nest: { at: [1.0, 1.6], reach: 1.7, items: ['washiPlume', 'pheasantFeather', 'ore'], prompt: '<kbd>F</kbd> 古巣をさぐる', name: '鷹の古巣', use: '調べる',
    took: ['鷹の古巣', '枯れ枝の底に、大きな風切羽が一枚残っていた'], r: 0.55 },
  hand: ['この岩は手がかりがなくて登れない', 'T の鉤縄を上の岩棚に掛ける'],
  foam: { n: 48, in: 0.08, out: 0.34, lift: 0.02, places: { lakeIslet: 1.9, lakeEast: 0.55, lakeWest: 0.55 }, wet: 0.03, shore: 3.4, colour: [0.84, 0.86, 0.84], alpha: 0.62, speed: 0.03, pulse: [0.75, 0.25, 0.9] },
  n: { field: 0, rock: 0, stand: 0, wide: 0, top: 0, fill: 0, bodies: 0, cleared: 0, colsOut: 0, cliffs: 0, scree: 0, pine: 0, foam: 0, lowTex: 0, onTop: 0, views: 0, cancelled: 0, nest: 0, taught: 0, missing: 0 },
};
export const CRAG245_MARK = { sub: '鉤縄で登る岩', text: '湯の沢の東の岩壁から突き出した岩の肩。手がかりがなく、鉤縄でしか上がれない。頂の鷹の古巣のわきから、湯気の立つ池と谷あいが見渡せる。' };
export function field245(x0, z0, nx, nz, step) {
  const n = Math.max(0, nx * nz);
  return { x0, z0, nx, nz, step, x1: x0 + (nx - 1) * step, z1: z0 + (nz - 1) * step, y: new Float32Array(n).fill(NaN), rise: new Float32Array(n), k: new Uint8Array(n),
    top: NaN, topMin: NaN, cx: NaN, cz: NaN, r: 0, ready: false };
}
export function raster245(F, ax, ay, az, bx, by, bz, cx, cy, cz) {
  if (!fin(ax + ay + az + bx + by + bz + cx + cy + cz)) return 0;
  const s = F.step;
  const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - F.x0) / s)), i1 = Math.min(F.nx - 1, Math.floor((Math.max(ax, bx, cx) - F.x0) / s));
  const j0 = Math.max(0, Math.ceil((Math.min(az, bz, cz) - F.z0) / s)), j1 = Math.min(F.nz - 1, Math.floor((Math.max(az, bz, cz) - F.z0) / s));
  if (i1 < i0 || j1 < j0) return 0;
  const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
  if (!(Math.abs(d) > 1e-10)) return 0;
  let n = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const px = F.x0 + i * s, pz = F.z0 + j * s;
    const w1 = ((bz - cz) * (px - cx) + (cx - bx) * (pz - cz)) / d, w2 = ((cz - az) * (px - cx) + (ax - cx) * (pz - cz)) / d, w3 = 1 - w1 - w2;
    if (w1 < -1e-6 || w2 < -1e-6 || w3 < -1e-6) continue;
    const y = w1 * ay + w2 * by + w3 * cy, k = j * F.nx + i;
    if (!(y <= F.y[k])) { F.y[k] = y; n++; }
  }
  return n;
}
export function finish245(F, ground) {
  const C = CRAG245.field, nx = F.nx, nz = F.nz, s = F.step, H = new Float32Array(nx * nz);
  let hi = -Infinity;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, g = ground(F.x0 + i * s, F.z0 + j * s), y = F.y[k];
    const rise = fin(g) && fin(y) && y - g > C.min ? y - g : 0;
    F.rise[k] = rise; F.k[k] = rise > 0 ? 1 : 0;
    H[k] = (fin(g) ? g : 0) + rise;
    if (rise > 0 && H[k] > hi) hi = H[k];
  }
  let rock = 0, stand = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i;
    if (!F.k[k]) continue;
    rock++;
    const l = i > 0 ? k - 1 : k, r = i < nx - 1 ? k + 1 : k, d = j > 0 ? k - nx : k, u = j < nz - 1 ? k + nx : k;
    const gx = (H[r] - H[l]) / ((r - l) * s || 1), gz = (H[u] - H[d]) / (((u - d) / nx) * s || 1);
    if (Math.hypot(gx, gz) <= C.grad) { F.k[k] |= 2; stand++; }
  }
  const seen = new Uint8Array(nx * nz), st = [];
  let wide = 0;
  for (let k0 = 0; k0 < nx * nz; k0++) {
    if (!(F.k[k0] & 2) || seen[k0]) continue;
    const comp = [];
    st.push(k0); seen[k0] = 1;
    while (st.length) {
      const k = st.pop(), i = k % nx;
      comp.push(k);
      if (i > 0 && (F.k[k - 1] & 2) && !seen[k - 1]) { seen[k - 1] = 1; st.push(k - 1); }
      if (i < nx - 1 && (F.k[k + 1] & 2) && !seen[k + 1]) { seen[k + 1] = 1; st.push(k + 1); }
      if (k >= nx && (F.k[k - nx] & 2) && !seen[k - nx]) { seen[k - nx] = 1; st.push(k - nx); }
      if (k < nx * (nz - 1) && (F.k[k + nx] & 2) && !seen[k + nx]) { seen[k + nx] = 1; st.push(k + nx); }
    }
    if (comp.length >= C.wide) { for (const k of comp) F.k[k] |= 8; wide += comp.length; }
  }
  CRAG245.n.wide = wide;
  let n = 0, sx = 0, sz = 0, lo = Infinity;
  const tops = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i, x = F.x0 + i * s;
    if (!(F.k[k] & 8) || !(H[k] >= hi - C.band) || !(x <= C.lineX - C.line)) continue;
    F.k[k] |= 4; n++; sx += x; sz += F.z0 + j * s; tops.push(H[k]);
    if (H[k] < lo) lo = H[k];
  }
  tops.sort((a, b) => a - b);
  F.top = n ? tops[n >> 1] : NaN; F.topMin = n ? lo : NaN; F.hi = hi;
  let fill = 0;
  for (let j = 0; j < nz; j++) {
    let e = -1;
    for (let i = nx - 1; i >= 0; i--) if (F.k[j * nx + i] & 4) { e = i; break; }
    if (e < 0) continue;
    const level = H[j * nx + e];
    for (let i = e + 1; i < nx && F.x0 + i * s <= C.fillX; i++) {
      const k = j * nx + i, g = H[k] - F.rise[k];
      if (!(level - g > F.rise[k])) continue;
      F.rise[k] = level - g; H[k] = level; F.k[k] |= 11; fill++;
    }
  }
  CRAG245.n.fill = fill;
  F.cx = n ? sx / n : NaN; F.cz = n ? sz / n : NaN;
  let r2 = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (F.k[j * nx + i] & 4) { const dx = F.x0 + i * s - F.cx, dz = F.z0 + j * s - F.cz; r2 = Math.max(r2, dx * dx + dz * dz); }
  F.r = Math.sqrt(r2);
  F.y = null; F.ready = true;
  if (CRAG245.on && ROPE247.on) ROPE247.lookoutExit = (x, z, y, h) => lookoutExit245(F, x, z, y, h);
  CRAG245.n.field = nx * nz; CRAG245.n.rock = rock; CRAG245.n.stand = stand; CRAG245.n.top = n;
  return F;
}
function lookoutExit245(F, x, z, y, h) {
  if (!h || !(Math.abs(y - h(x, z)) < 0.4)) return '';
  const probe = {}, past = ROPE247.n.rappelPast;
  for (let i = 0; i < F.nx; i++) {
    const d = i * F.step, px = x - d, level = h(px, z);
    if (!(level >= F.topMin - 0.4)) break;
    if (!(flag245(F, px, z) & 8)) {
      if (i === 0 && Math.abs(y - h(px - F.step, z)) < 0.4) continue;
      break;
    }
    if (i && !clear243(px, z, level, h)) break;
    findRappel241(px, z, level, -1, 0, h, probe);
    ROPE247.n.rappelPast = past;
    if (probe.ok) {
      const steps = Math.ceil(d * 2) / 2;
      const key = 'lookoutWest' + steps;
      ROPE243.text[key] ??= ['谷側の縁から縄で下りられる', steps ? `岩壁を背に約${steps}m進み、谷を向いて T` : 'その場で岩壁を背に、谷を向いて T'];
      return key;
    }
  }
  return '';
}
export function rise245(F, x, z) {
  if (!F || !F.ready || !(x > F.x0) || !(x < F.x1) || !(z > F.z0) || !(z < F.z1)) return 0;
  const fx = (x - F.x0) / F.step, fz = (z - F.z0) / F.step, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * F.nx + i, R = F.rise;
  const r = (R[k] * (1 - u) + R[k + 1] * u) * (1 - v) + (R[k + F.nx] * (1 - u) + R[k + F.nx + 1] * u) * v;
  return fin(r) && r > 0 ? r : 0;
}
export function flag245(F, x, z) {
  if (!F || !F.ready || !(x >= F.x0) || !(x <= F.x1) || !(z >= F.z0) || !(z <= F.z1)) return 0;
  return F.k[Math.round((z - F.z0) / F.step) * F.nx + Math.round((x - F.x0) / F.step)] || 0;
}
export function noClimb245(F, x, z) { const k = flag245(F, x, z); return (k & 1) === 1 && (k & 8) === 0; }
export function reach245(F, x, z, base, h) { return (flag245(F, x, z) & 8) && fin(h) && !(base >= h) ? h : base; }
export function onTop245(F, x, y, z, h) { return (flag245(F, x, z) & 4) === 4 && fin(y + h) && Math.abs(y - h) < 0.4; }
export function bodies245(F, ground) {
  const B = CRAG245.body, out = [];
  if (!F || !F.ready) return out;
  for (let z = F.z0 + B.r; z <= F.z1 - B.r; z += B.step) for (let x = F.x0 + B.r; x <= F.x1 - B.r; x += B.step) {
    let lo = Infinity, ok = true;
    for (let a = -1; a < 8 && ok; a++) {
      const px = a < 0 ? x : x + Math.cos(a * 0.7854) * (B.r + 0.12), pz = a < 0 ? z : z + Math.sin(a * 0.7854) * (B.r + 0.12);
      const r = rise245(F, px, pz), g = ground(px, pz);
      if (!(r >= B.h) || !fin(g)) ok = false; else if (g + r < lo) lo = g + r;
    }
    if (ok && fin(lo)) out.push({ x, z, r: B.r, top: lo - B.under });
  }
  return out;
}
export function cragState245(raw) { return { v: !!(raw && raw.v), c: !!(raw && raw.c) }; }
export function cragSave245(st) { const s = cragState245(st); return s.v || s.c ? { ...(s.v ? { v: 1 } : {}), ...(s.c ? { c: 1 } : {}) } : null; }
export function viewState245() { return { on: false, t: 0, w: 0, idle: 0, steer: false }; }
export function viewStep245(V, dt, up, input, seen) {
  const C = CRAG245.view;
  if (!V || !(dt > 0)) return '';
  let ev = '';
  if (V.on) {
    V.t += dt;
    if (input || !up) { V.on = false; V.steer = false; ev = 'end'; }
    else if (V.t >= C.T + C.hold) { V.on = false; V.steer = false; }
  } else if (up && !seen && CRAG245.on) {
    V.idle = input ? 0 : V.idle + dt;
    if (V.idle >= C.idle) { V.on = true; V.t = 0; V.idle = 0; V.steer = true; ev = 'start'; }
  } else V.idle = 0;
  if (V.on) { const u = clamp01(V.t / C.T); V.w = Math.max(V.w, u * u * (3 - 2 * u)); }
  else V.w = Math.max(0, V.w - C.out * dt);
  if (!fin(V.w)) V.w = 0;
  return ev;
}
export function viewYaw245(x, z) { const L = CRAG245.view.look, y = Math.atan2(-(L[0] - x), -(L[1] - z)); return fin(y) ? y : 0; }
export function nestItem245(has) { for (const id of CRAG245.nest.items) if (has(id)) return id; return ''; }
export function band245(x, y, z, rAt, n, P, U, I) {
  const C = CRAG245.foam;
  let t = 0;
  for (let i = 0; i <= n; i++) {
    const a = (i % n) / n * Math.PI * 2, r = rAt(a), ok = fin(r) && r > 0, c = Math.cos(a), s = Math.sin(a), ri = ok ? Math.max(0.02, r - C.in) : 0, ro = ok ? r + C.out : 0;
    P[i * 6] = x + c * ri; P[i * 6 + 1] = y; P[i * 6 + 2] = z + s * ri;
    P[i * 6 + 3] = x + c * ro; P[i * 6 + 4] = y; P[i * 6 + 5] = z + s * ro;
    U[i * 4] = i / n * 2; U[i * 4 + 1] = 0; U[i * 4 + 2] = i / n * 2; U[i * 4 + 3] = 1;
    if (i > 0 && ok && fin(rAt(((i - 1) % n) / n * Math.PI * 2))) {
      const p = (i - 1) * 2, q = i * 2;
      I[t * 3] = p; I[t * 3 + 1] = q; I[t * 3 + 2] = p + 1; t++;
      I[t * 3] = p + 1; I[t * 3 + 1] = q; I[t * 3 + 2] = q + 1; t++;
    }
  }
  return t;
}
export function foamAlpha245(t) { const C = CRAG245.foam, P = C.pulse, a = C.alpha * (P[0] + P[1] * Math.sin((fin(t) ? t : 0) * P[2])); return clamp01(a); }
export function teachNow245(free) {
  if (!CRAG245.on || !ROPE243.on || !free || TEACH243.seen.ledge) return false;
  TEACH243.seen.ledge = true; TEACH243.cool = Math.max(TEACH243.cool, ROPE243.teach.every); TEACH243.shown++; ROPE243.n.teach++; CRAG245.n.taught++;
  return true;
}
export function readout245() { return { on: CRAG245.on, n: { ...CRAG245.n } }; }
