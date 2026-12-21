const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const REACH240 = {
  on: !/[?&]reach240=0\b/.test(Q),
  top: { inner: 0.8, pct: 0.92, pctLog: 0.8, up: 0.45, minH: 0.25, maxH: 6.5, bin: 0.05, per: 9000, minN: 6, minR: 0.3, climbH: 0.6,
    names: /rock|stone|outcrop|boulder|granite|slab|scree|log|stump|deadfall|sulphur|sinter/i, skip: /cliff|leaves|needles|hut|tree|beech|pine|birch|snag|fern|grass|wall/i },
  catch: { max: 3.6, st: 14, press: 0.3, T: [1.0, 1.3] },
  wall: { slope: 0.95, tol: 0.03, pad: 0.6, over: 0.35, line: 0.45, bowlH: 3.6, bowlGrad: 1.15, faceGrad: 1.25 },
  route: { step: 0.35, cool: 0.8 },
  bank: { press: 0.5, every: 20, ahead: 0.9, rise: 0.25, title: 'この先は険しくて進めない', sub: '森の縁の土手',
    rocks: [[-59, -36], [43, 60]], rockStep: 5.8, rockZ: 105.7 },
  lens: { min: 0.95, over: 0.25, rate: 6, rise: [[0.55, 1.25], [0.2, 1.5], [0.9, 0.9], [-0.2, 1.6], [0.0, 1.9]] },
  water: { depth: 0.9, sink: 0.95, wade: 0.4 },
  riverEnd: { at: [-59.6, 124.2], dir: [-0.61, -0.79], lift: 1.2, sink: 0.7, rK: 0.4,
    rocks: [[0, 0, 6.5, 1.5, 0.4], [0.6, 4.6, 6, 1.7, 2.1], [0.4, -4.6, 6, 1.6, 3.9], [3.2, 2.2, 7, 1.9, 5.2], [3.4, -2.6, 7, 2.0, 1.3], [1.2, 8.6, 5.5, 1.8, 0.9], [1.0, -8.6, 5.5, 1.8, 2.8]] },
  push: { near: 0.3 },
  n: { tops: 0, topsNew: 0, topsLower: 0, climbable: 0, catches: 0, wallRefused: 0, landRefused: 0, routeOk: 0, routeRefused: 0,
    hints: 0, plunges: 0, lensLifts: 0, pushes: 0, ghosts: 0, endRocks: 0 },
};
export function wantsTop240(c, campZ, closures) {
  if (!c || !fin(c.x + c.z + c.r) || !(c.r >= REACH240.top.minR)) return false;
  if (c.thin || c.npc || c.prop || c.line || c.fill236 || c.q231 || c.s218 || c.s223 || c.f218 || c.wall230 || c.tree233 || c.log || c.edge294) return false;
  if (typeof campZ === 'function' ? campZ(c.x, c.z) : !(c.z > campZ)) return false;
  if (closures) for (const [x, z0, z1] of closures) if (Math.abs(c.x - x) < 2.5 && c.z > z0 - 1 && c.z < z1 + 1) return false;
  return true;
}
export function topFromHist240(hist, n, base, ground, pct = REACH240.top.pct) {
  const T = REACH240.top;
  if (!hist || !(n >= T.minN) || !fin(base + ground)) return NaN;
  const want = n * pct;
  let acc = 0;
  for (let i = 0; i < hist.length; i++) {
    acc += hist[i];
    if (acc >= want) {
      const t = base + (i + 1) * T.bin;
      return t - ground >= T.minH ? t : NaN;
    }
  }
  return NaN;
}
const M = new Float64Array(16), MI = new Float64Array(16);
function mul4(a, b, o) {
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
function nameHit(o) {
  const T = REACH240.top;
  let s = '';
  for (let p = o, k = 0; p && k < 4; p = p.parent, k++) s += ' ' + (p.name || '');
  const m = Array.isArray(o.material) ? o.material[0] : o.material;
  s += ' ' + ((m && m.name) || '');
  return T.names.test(s) && !/Far\b/.test(o.name || '') && !T.skip.test(s);
}
function farLevel(o) {
  for (let p = o, c = null; p; c = p, p = p.parent) if (p.isLOD && p.levels && p.levels.length && c && p.levels[0].object !== c) return true;
  return false;
}
export function measureTops240(scene, colliders, hFn, campZ, closures) {
  const T = REACH240.top, N = REACH240.n;
  if (!REACH240.on || !scene || !colliders || !hFn) return 0;
  const want = [];
  for (const c of colliders) { if (c.m240) continue; if (wantsTop240(c, campZ, closures)) want.push(c); else if (c) c.m240 = 1; }
  if (!want.length) return 0;
  const S = 4, cells = new Map(), key = (i, j) => (i + 4096) * 8192 + (j + 4096);
  const nb = Math.ceil((T.maxH + 1) / T.bin);
  for (const c of want) {
    c.g240 = hFn(c.x, c.z);
    c.h240 = null; c.hn240 = 0;
    const i0 = Math.floor((c.x - c.r) / S), i1 = Math.floor((c.x + c.r) / S), j0 = Math.floor((c.z - c.r) / S), j1 = Math.floor((c.z + c.r) / S);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = key(i, j); let a = cells.get(k); if (!a) { a = []; cells.set(k, a); } a.push(c); }
  }
  const near = (x, z, R) => {
    const i0 = Math.floor((x - R) / S), i1 = Math.floor((x + R) / S), j0 = Math.floor((z - R) / S), j1 = Math.floor((z + R) / S);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (cells.has(key(i, j))) return true;
    return false;
  };
  const readMesh = (o, m) => {
    const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const bs = g.boundingSphere, c = bs.center;
    const sc = Math.cbrt(Math.abs(m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]))) || 1;
    const wx = m[0] * c.x + m[4] * c.y + m[8] * c.z + m[12], wz = m[2] * c.x + m[6] * c.y + m[10] * c.z + m[14], R = bs.radius * sc * 1.05;
    if (!fin(wx + wz + R) || R > 40 || !near(wx, wz, R)) return;
    const stride = Math.max(1, Math.ceil(pa.count / T.per));
    for (let v = 0; v < pa.count; v += stride) {
      const x = pa.getX(v), y = pa.getY(v), z = pa.getZ(v);
      if (na) {
        const nx = na.getX(v), ny = na.getY(v), nz = na.getZ(v);
        const ax = m[0] * nx + m[4] * ny + m[8] * nz, ay = m[1] * nx + m[5] * ny + m[9] * nz, az = m[2] * nx + m[6] * ny + m[10] * nz;
        if (!(ay > T.up * Math.hypot(ax, ay, az))) continue;
      }
      const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14];
      const a = cells.get(key(Math.floor(X / S), Math.floor(Z / S)));
      if (!a) continue;
      for (let i = 0; i < a.length; i++) {
        const q = a[i], dx = X - q.x, dz = Z - q.z, rr = q.r * T.inner;
        if (dx * dx + dz * dz > rr * rr) continue;
        const b = Math.floor((Y - (q.g240 - 0.5)) / T.bin);
        if (b < 0 || b >= nb) continue;
        if (!q.h240) q.h240 = new Uint16Array(nb);
        q.h240[b]++; q.hn240++;
      }
    }
  };
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position || !o.matrixWorld) return;
    if (!nameHit(o) || farLevel(o)) return;
    const mw = o.matrixWorld.elements;
    if (o.isInstancedMesh && o.instanceMatrix) {
      const arr = o.instanceMatrix.array;
      for (let i = 0; i < o.count; i++) { for (let k = 0; k < 16; k++) MI[k] = arr[i * 16 + k]; readMesh(o, mul4(mw, MI, M)); }
    } else readMesh(o, mw);
  });
  let done = 0;
  for (const c of want) {
    const t = topFromHist240(c.h240, c.hn240, c.g240 - 0.5, c.g240, c.low && !c.rock ? T.pctLog : T.pct);
    c.h240 = null; c.m240 = 1;
    if (!fin(t)) continue;
    done++; N.tops++;
    if (fin(c.top)) { c.top0 = c.top; if (t < c.top - 0.15) N.topsLower++; }
    else { N.topsNew++; if (!c.rock && t - c.g240 >= T.climbH) { c.climb240 = true; N.climbable++; } }
    c.top = t;
    c.top238 = undefined;
  }
  return done;
}
export function ledgeKind240(H, mantleMax, st) {
  if (!fin(H)) return '';
  if (H <= mantleMax) return 'mantle';
  if (!REACH240.on) return '';
  return H <= REACH240.catch.max && st >= REACH240.catch.st ? 'catch' : '';
}
export function catchT240(H, mantleMax) {
  const C = REACH240.catch, k = Math.max(0, Math.min(1, (H - mantleMax) / Math.max(1e-3, C.max - mantleMax)));
  return C.T[0] + (C.T[1] - C.T[0]) * k;
}
export function airStepRefused240(ha, hb, d, reachH) {
  if (!REACH240.on || !fin(ha + hb + d)) return false;
  if (hb <= reachH + REACH240.wall.over) return false;
  return hb - ha > REACH240.wall.slope * d + REACH240.wall.tol * Math.min(1, d / 0.08);
}
export function landOk240(top, hl, reachH) {
  if (!REACH240.on) return true;
  if (fin(top) && fin(hl) && top > hl + 0.1) return true;
  return fin(hl) && hl <= reachH + REACH240.wall.over;
}
export function flood240(g, seeds, level, inB, mask) {
  const W = REACH240.wall, n = g.nx * g.nz, r = new Uint8Array(n), stack = [];
  for (const k of seeds) if (k >= 0 && k < n && !r[k]) { r[k] = 1; stack.push(k); }
  while (stack.length) {
    const k = stack.pop(), i = k % g.nx, j = (k - i) / g.nx, ha = g.h[k];
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= g.nx || b >= g.nz) continue;
      const q = b * g.nx + a;
      if (r[q] || (mask && mask[q])) continue;
      if (inB && !inB(g.x0 + a * g.step, g.z0 + b * g.step)) continue;
      const d = g.step * (di && dj ? Math.SQRT2 : 1), hb = g.h[q];
      if (!fin(ha + hb)) continue;
      let ok = hb - ha <= W.slope * d + W.tol;
      if (!ok && level) { const w = level(g.z0 + j * g.step); ok = fin(w) && w - ha > 0.58 && hb - w <= 1.2; }
      if (!ok) continue;
      r[q] = 1; stack.push(q);
    }
  }
  return r;
}
export function maskLines240(g, cols, pick, pad) {
  const m = new Uint8Array(g.nx * g.nz);
  if (!cols) return m;
  for (const c of cols) {
    if (!c || !c.line || !pick(c)) continue;
    const L = c.line, R = c.r + pad, bx = L.ax + L.ex, bz = L.az + L.ez;
    if (!fin(L.ax + L.az + bx + bz + R)) continue;
    const i0 = Math.max(0, Math.floor((Math.min(L.ax, bx) - R - g.x0) / g.step)), i1 = Math.min(g.nx - 1, Math.ceil((Math.max(L.ax, bx) + R - g.x0) / g.step));
    const j0 = Math.max(0, Math.floor((Math.min(L.az, bz) - R - g.z0) / g.step)), j1 = Math.min(g.nz - 1, Math.ceil((Math.max(L.az, bz) + R - g.z0) / g.step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = g.x0 + i * g.step, z = g.z0 + j * g.step;
      const t = Math.max(0, Math.min(1, ((x - L.ax) * L.ex + (z - L.az) * L.ez) * L.il2));
      if (Math.hypot(x - L.ax - L.ex * t, z - L.az - L.ez * t) < R) m[j * g.nx + i] = 1;
    }
  }
  return m;
}
export function maskSteep240(g, mask, maxH, maxGrad) {
  const nx = g.nx, nz = g.nz, h = g.h;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i;
    if (!(h[k] <= maxH)) { mask[k] = 1; continue; }
    const l = i > 0 ? k - 1 : k, r = i < nx - 1 ? k + 1 : k, d = j > 0 ? k - nx : k, u = j < nz - 1 ? k + nx : k;
    const gx = (h[r] - h[l]) / ((r - l) * g.step || 1), gz = (h[u] - h[d]) / (((u - d) / nx) * g.step || 1);
    if (Math.hypot(gx, gz) > maxGrad) mask[k] = 1;
  }
  return mask;
}
export function dropSteep240(g, r, maxGrad) {
  const nx = g.nx, nz = g.nz, h = g.h;
  let n = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i;
    if (!r[k]) continue;
    const l = i > 0 ? k - 1 : k, rr = i < nx - 1 ? k + 1 : k, d = j > 0 ? k - nx : k, u = j < nz - 1 ? k + nx : k;
    const gx = (h[rr] - h[l]) / ((rr - l) * g.step || 1), gz = (h[u] - h[d]) / (((u - d) / nx) * g.step || 1);
    if (Math.hypot(gx, gz) > maxGrad) { r[k] = 2; n++; }
  }
  for (let k = 0; k < r.length; k++) if (r[k] === 2) r[k] = 0;
  return n;
}
function at240(g, r, px, pz) {
  const i = Math.round((px - g.x0) / g.step), j = Math.round((pz - g.z0) / g.step);
  return i >= 0 && j >= 0 && i < g.nx && j < g.nz && r[j * g.nx + i] === 1;
}
export function reachNear240(g, r, x, z, pad) {
  if (!g || !r || !fin(x + z)) return false;
  if (at240(g, r, x, z)) return true;
  if (pad > 0) for (let a = 0; a < 8; a++) { const c = Math.cos(a * 0.7854), s = Math.sin(a * 0.7854); if (at240(g, r, x + c * pad, z + s * pad) || at240(g, r, x + c * pad * 0.5, z + s * pad * 0.5)) return true; }
  return false;
}
function top240(g, r, px, pz, best) {
  const i = Math.round((px - g.x0) / g.step), j = Math.round((pz - g.z0) / g.step);
  if (i < 0 || j < 0 || i >= g.nx || j >= g.nz) return best;
  const k = j * g.nx + i;
  return r[k] === 1 && g.h[k] > best ? g.h[k] : best;
}
export function reachTop240(g, r, x, z, pad) {
  if (!g || !r || !fin(x + z)) return -Infinity;
  let best = top240(g, r, x, z, -Infinity);
  if (pad > 0) for (let a = 0; a < 8; a++) { const c = Math.cos(a * 0.7854), s = Math.sin(a * 0.7854); best = top240(g, r, x + c * pad, z + s * pad, best); best = top240(g, r, x + c * pad * 0.5, z + s * pad * 0.5, best); }
  return best;
}
const BANK = { t: 0, cool: 0 };
export function bankHint240(dt, pushing, riseAhead, riseHere, speed) {
  const B = REACH240.bank;
  if (!(dt > 0)) return false;
  BANK.cool = Math.max(0, BANK.cool - dt);
  if (!REACH240.on || !pushing || !(riseAhead > B.rise) || !(riseAhead > riseHere) || !(speed < 1.2)) { BANK.t = 0; return false; }
  BANK.t += dt;
  if (BANK.t < B.press || BANK.cool > 0) return false;
  BANK.t = 0; BANK.cool = B.every; REACH240.n.hints++;
  return true;
}
export function bankReset240() { BANK.t = 0; BANK.cool = 0; }
export function lensBad240(px, py, pz, hx, hy, hz, ground, bad) {
  const L = REACH240.lens;
  if (!fin(px + py + pz + hx + hy + hz)) return false;
  if (Math.hypot(px - hx, py - hy, pz - hz) < L.min) return true;
  const g = ground ? ground(px, pz) : -Infinity;
  if (fin(g) && py < g + L.over) return true;
  return !!(bad && bad(px, py, pz));
}
export function lensPick240(hx, hy, hz, bx, bz, ground, clear, prefer, out) {
  const L = REACH240.lens, R = L.rise, n = R.length;
  for (let j = -1; j < n; j++) {
    const i = j < 0 ? prefer : j;
    if (i < 0 || i >= n || (j >= 0 && i === prefer)) continue;
    const x = hx + bx * R[i][0], y = hy + R[i][1], z = hz + bz * R[i][0];
    if (!fin(x + y + z)) continue;
    const g = ground ? ground(x, z) : -Infinity;
    if (fin(g) && y < g + L.over) continue;
    if (clear && !clear(x, y, z)) continue;
    out[0] = x; out[1] = y; out[2] = z;
    return i;
  }
  return -1;
}
export function plunge240(ny, vy, depth, surface, g) {
  const W = REACH240.water;
  if (!REACH240.on || !(vy < 0) || !fin(ny + depth + surface)) return false;
  if (!(depth >= W.depth)) return false;
  return ny <= surface - W.sink || (fin(g) && ny <= g);
}
export function groundPush240(y, ground, standing) {
  return REACH240.on && standing && fin(y + ground) && Math.abs(y - ground) < REACH240.push.near;
}
export function readout240() { return { on: REACH240.on, n: { ...REACH240.n } }; }
