import * as THREE from 'three';
export const RIPPLE358 = {
  on: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('ripple358') === '0'),
  n: [1024, 512],
  waves: 80,
  spread: [0.045, 0.1],
  parts: 60,
  even: 0.55,
  skew: 0.19, peak: 0.1,
  slope: 1.75,
  seed: 35811,
  near: { l: 0.17, h: 1 / 13, tone: 0.075 },
  far: { l: 0.82, h: 1 / 19, tone: 0.06, turn: 0.15, on: [0.46, 0.72] },
  climb: 1.1,
};
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
export function waves358(T = RIPPLE358) {
  const r = rng(T.seed), out = [], gauss = () => { const a = Math.max(1e-6, r()), b = r(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b); };
  for (let i = 0; i < 12; i++) r();
  for (let i = 0; i < T.parts; i++) {
    const m = Math.round(Math.max(-2.6, Math.min(2.6, gauss())) * T.spread[0] * T.waves), n = Math.round(Math.max(-2.6, Math.min(2.6, gauss())) * T.spread[1] * T.waves);
    out.push([m, n, r() * 2 * Math.PI]);
  }
  return out;
}
export function grain358(N, seed = RIPPLE358.seed + 1) {
  const r = rng(seed), W = [2.2, 2.0, 1.8, 1.5, 1.0]; let n = N >> 4, F = new Float32Array(n * n); for (let i = 0; i < F.length; i++) F[i] = (r() - 0.5) * W[0];
  for (let l = 1; l < 5; l++) {
    const M = n * 2, A = new Float32Array(n * M), G = new Float32Array(M * M), w = W[l];
    for (let y = 0; y < n; y++) for (let x = 0, o = y * n; x < n; x++) { const a = F[o + (x + n - 1) % n], b = F[o + x], c = F[o + (x + 1) % n]; A[y * M + x * 2] = (a + 6 * b + c) / 8; A[y * M + x * 2 + 1] = (b + c) / 2; }
    for (let y = 0; y < n; y++) { const a = ((y + n - 1) % n) * M, b = y * M, c = ((y + 1) % n) * M, o = y * 2 * M; for (let x = 0; x < M; x++) { G[o + x] = (A[a + x] + 6 * A[b + x] + A[c + x]) / 8 + (r() - 0.5) * w; G[o + M + x] = (A[b + x] + A[c + x]) / 2 + (r() - 0.5) * w; } }
    F = G; n = M;
  }
  let q = 0; for (let i = 0; i < F.length; i++) q += F[i] * F[i]; q = 1 / Math.sqrt(q / F.length); for (let i = 0; i < F.length; i++) F[i] *= q;
  return F;
}
export function rippleField358(N, T = RIPPLE358) {
  const C = N >> 2, re = new Float32Array(C * C), im = new Float32Array(C * C), W = waves358(T), TAU = 2 * Math.PI;
  for (const [m, n, ph] of W) {
    const cm = Math.cos(TAU * m / C), sm = Math.sin(TAU * m / C);
    for (let j = 0; j < C; j++) {
      const a = ph + TAU * n * j / C; let c = Math.cos(a), s = Math.sin(a);
      for (let i = 0, o = j * C; i < C; i++, o++) { re[o] += c; im[o] += s; const t = c * cm - s * sm; s = s * cm + c * sm; c = t; }
    }
  }
  const mean = Math.sqrt(W.length), K = [0, 1, 2, 3].map((q) => { const f = q / 4, f2 = f * f, f3 = f2 * f; return [-0.5 * f3 + f2 - 0.5 * f, 1.5 * f3 - 2.5 * f2 + 1, -1.5 * f3 + 2 * f2 + 0.5 * f, 0.5 * f3 - 0.5 * f2]; });
  const h = new Float32Array(N * N), am = grain358(N), rr = new Float32Array(C), ri = new Float32Array(C);
  const cu = new Float32Array(N), su = new Float32Array(N); for (let i = 0; i < N; i++) { const a = TAU * ((T.waves * i) % N) / N; cu[i] = Math.cos(a); su[i] = Math.sin(a); }
  for (let y = 0, o = 0; y < N; y++) {
    const k = K[y & 3], j = y >> 2, j0 = ((j + C - 1) % C) * C, j1 = j * C, j2 = ((j + 1) % C) * C, j3 = ((j + 2) % C) * C;
    for (let i = 0; i < C; i++) { rr[i] = k[0] * re[j0 + i] + k[1] * re[j1 + i] + k[2] * re[j2 + i] + k[3] * re[j3 + i]; ri[i] = k[0] * im[j0 + i] + k[1] * im[j1 + i] + k[2] * im[j2 + i] + k[3] * im[j3 + i]; }
    for (let i = 0; i < C; i++) {
      const i0 = (i + C - 1) % C, i2 = (i + 1) % C, i3 = (i + 2) % C;
      for (let q = 0; q < 4; q++, o++) {
        const w = K[q], a = w[0] * rr[i0] + w[1] * rr[i] + w[2] * rr[i2] + w[3] * rr[i3], b = w[0] * ri[i0] + w[1] * ri[i] + w[2] * ri[i2] + w[3] * ri[i3], x = i * 4 + q;
        const g = Math.sqrt(a * a + b * b) + 1e-6, c = (a * cu[x] - b * su[x]) / g, s = (b * cu[x] + a * su[x]) / g, A = g * (1 + T.even) / (g + T.even * mean), A1 = A > 1.25 ? 1.25 : A;
        h[o] = A1 * (c + 2 * T.skew * s * c + T.peak * (2 * c * c - 1));
      }
    }
  }
  const out = new Uint8Array(N * N * 4), gk = N / (2 * TAU * T.waves) / T.slope * 127, by = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
  for (let y = 0, o = 0; y < N; y++) {
    const up = ((y + 1) % N) * N, dn = ((y + N - 1) % N) * N, row = y * N;
    for (let x = 0; x < N; x++, o += 4) {
      out[o] = by(128 + (h[row + (x + 1) % N] - h[row + (x + N - 1) % N]) * gk); out[o + 1] = by(128 + (h[up + x] - h[dn + x]) * gk);
      out[o + 2] = by(127.5 + h[row + x] * 85); out[o + 3] = by(127.5 + am[row + x] * 46);
    }
  }
  return out;
}
const made = { tex: null, n: 0, ms: 0 };
export const U358 = { uRip358: { value: null } };
export function ripples358(low = false, T = RIPPLE358) {
  const N = T.n[low ? 1 : 0]; if (made.tex && made.n === N) return made;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const t = new THREE.DataTexture(rippleField358(N, T), N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.name = 'Ripples358'; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = low ? 4 : 8; t.needsUpdate = true;
  made.tex = t; made.n = N; made.ms = Math.round((typeof performance !== 'undefined' ? performance.now() : 0) - t0); U358.uRip358.value = t;
  return made;
}
const f = (v, n = 4) => Number(v).toFixed(n);
export function grain358GLSL(amp) {
  return `float gr358; { vec2 pg = p + vWp281.y * vec2(0.71, 0.63);
    gr358 = texture2D(uRip358, pg / 2.9).a + 0.8 * texture2D(uRip358, pg.yx / 10.7 + 0.4).a - 0.9; col *= 1.0 + ${f(amp * 2.6)} * gr358; }`;
}
export function ripple358GLSL(S, T = RIPPLE358) {
  const a = T.near, b = T.far, one = (q) => f(2 * T.slope * Math.PI * q.h);
  return `
  // RIPPLE358 the ripples from one tile of them: they wander, fork and die out
  float wp285 = ${f(S.warp[0])} * ((n281(p * ${f(S.warp[1])}) - 0.5) * 2.0 + 0.45 * (n281(p * ${f(S.warp[1] * 3.1)} + 7.0) - 0.5));
  float u358 = u + wp285;
  vec4 a358 = texture2D(uRip358, vec2(u358, v) / ${f(a.l * T.waves, 3)});
  vec4 b358 = texture2D(uRip358, vec2(u358 + v * ${f(b.turn)}, v - u358 * ${f(b.turn)}) / ${f(b.l * T.waves, 3)} + 0.37);
  float on358 = rk * (0.55 + 0.45 * smoothstep(0.25, 0.6, n281(p * 0.13 + 3.0)));
  float far358 = rk * smoothstep(${f(b.on[0])}, ${f(b.on[1])}, n281(p * 0.027 + 11.0) * 0.7 + n281(p * 0.11 + 5.0) * 0.3) * (1.0 - smoothstep(0.012, 0.05, slope));
  g2 += (wd * (a358.x - 0.502) + cw * (a358.y - 0.502)) * ${one(a)} * on358;
  g2 += (wd * (b358.x - 0.502) + cw * (b358.y - 0.502)) * ${one(b)} * far358 + gp358;
  diffuseColor.rgb *= 1.0 + (a358.z - 0.5) * ${f(a.tone * 1.5)} * on358 + (b358.z - 0.5) * ${f(b.tone * 1.5)} * far358;`;
}
