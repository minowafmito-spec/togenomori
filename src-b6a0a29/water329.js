export const WATER329 = { N: 256, waves: 96, k: [5, 60], spread: 0.8, sharp: 0.2, rms: 0.15, cells: [8, 21], seed: 329 };
const rnd = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function ranks(v) {
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < v.length; i++) { if (v[i] < lo) lo = v[i]; if (v[i] > hi) hi = v[i]; }
  const M = 4096, c = new Float64Array(M), q = (M - 1) / (hi - lo || 1);
  for (let i = 0; i < v.length; i++) c[(v[i] - lo) * q | 0]++;
  let s = 0; for (let i = 0; i < M; i++) { const n = c[i]; c[i] = (s + n / 2) / v.length; s += n; }
  for (let i = 0; i < v.length; i++) v[i] = c[(v[i] - lo) * q | 0];
  return v;
}
export function waterTile329(N = WATER329.N, W = WATER329) {
  const R = rnd(W.seed), n = N * N, H = new Float32Array(n), X = new Float32Array(n), Z = new Float32Array(n), T = 2 * Math.PI;
  const ci = new Float32Array(N), si = new Float32Array(N);
  for (let w = 0; w < W.waves; w++) {
    const k = W.k[0] * (W.k[1] / W.k[0]) ** ((w + R()) / W.waves), th = (R() + R() + R() - 1.5) * 2 * W.spread, kx = Math.round(k * Math.cos(th)), kz = Math.round(k * Math.sin(th)), ph = R() * T, m = Math.hypot(kx, kz);
    if (!m) continue;
    const g = m ** -0.1, a = g / m;
    for (let i = 0; i < N; i++) { const p = T * kx * i / N; ci[i] = Math.cos(p); si[i] = Math.sin(p); }
    for (let j = 0, o = 0; j < N; j++) {
      const p = T * kz * j / N + ph, cj = Math.cos(p), sj = Math.sin(p), gx = -g * kx / m, gz = -g * kz / m;
      for (let i = 0; i < N; i++, o++) { const s = si[i] * cj + ci[i] * sj; H[o] += a * (ci[i] * cj - si[i] * sj); X[o] += gx * s; Z[o] += gz * s; }
    }
  }
  let v = 0; for (let o = 0; o < n; o++) v += H[o] * H[o];
  const sh = W.sharp / Math.sqrt(v / n || 1);
  v = 0; for (let o = 0; o < n; o++) { const e = Math.exp(sh * H[o]); X[o] *= e; Z[o] *= e; v += X[o] * X[o] + Z[o] * Z[o]; }
  const sc = W.rms / Math.sqrt(v / n / 2 || 1);
  const L = new Float32Array(n);
  W.cells.forEach((C, q) => {
    const px = new Float32Array(C * C), pz = new Float32Array(C * C); for (let i = 0; i < C * C; i++) { px[i] = R(); pz[i] = R(); }
    const amp = q ? 0.3 : 0.5;
    for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o++) {
      const a = i / N, b = j / N, u = (a + 0.018 * Math.sin(T * (3 * b + 2 * a)) + 0.009 * Math.sin(T * (7 * b - 5 * a))) * C, w = (b + 0.018 * Math.sin(T * (3 * a - 2 * b) + 1) + 0.009 * Math.sin(T * (6 * a + 7 * b) + 2)) * C, iu = Math.floor(u), iw = Math.floor(w);
      let f1 = 9, f2 = 9;
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const c = ((iw + y) % C + C) % C * C + ((iu + x) % C + C) % C, dx = iu + x + px[c] - u, dz = iw + y + pz[c] - w, d = Math.sqrt(dx * dx + dz * dz); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
      L[o] += (q ? 0.42 : 0.62) * Math.exp(-(f2 - f1) / amp * 3);
    }
  });
  for (let o = 0; o < n; o++) L[o] += 0.1 * Math.tanh(H[o] * sh / W.sharp);
  ranks(L); ranks(H);
  const D = new Uint8Array(n * 4), c8 = (q) => (q < 0 ? 0 : q > 255 ? 255 : Math.round(q));
  for (let o = 0; o < n; o++) { D[o * 4] = c8((0.5 + X[o] * sc) * 255); D[o * 4 + 1] = c8((0.5 + Z[o] * sc) * 255); D[o * 4 + 2] = c8(L[o] * 255); D[o * 4 + 3] = c8(H[o] * 255); }
  return D;
}
