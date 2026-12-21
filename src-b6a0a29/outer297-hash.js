export function hash4(seed, stream, i, j) {
  let h = (seed ^ Math.imul(stream | 0, 0x9E3779B1)) | 0;
  h = Math.imul(h ^ (i | 0), 0x85EBCA6B); h ^= h >>> 13;
  h = Math.imul(h ^ (j | 0), 0xC2B2AE35); h ^= h >>> 16;
  h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 15;
  h = Math.imul(h, 0x165667B1); h ^= h >>> 16;
  return h >>> 0;
}
const INV32 = 2.3283064365386963e-10;
export const rnd = (seed, stream, i, j) => hash4(seed, stream, i, j) * INV32;
export const srnd = (seed, stream, i, j) => hash4(seed, stream, i, j) * INV32 * 2 - 1;
export const TAU = 6.283185307179586;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { const u = t < 0 ? 0 : t > 1 ? 1 : t; return u * u * (3 - 2 * u); };
export const sstep = (a, b, v) => smooth((v - a) / (b - a));
export const ramp = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.2 ? 3.125 * t * t : t > 0.8 ? 1 - 3.125 * (1 - t) * (1 - t) : 1.25 * t - 0.125);
export function smax(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }
export function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
const C1 = 0.9238795325112867, S1 = 0.3826834323650898, C2 = 0.7071067811865476;
export const DIRX = new Float64Array([1, C1, C2, S1, 0, -S1, -C2, -C1, -1, -C1, -C2, -S1, 0, S1, C2, C1]);
export const DIRZ = new Float64Array([0, S1, C2, C1, 1, C1, C2, S1, 0, -S1, -C2, -C1, -1, -C1, -C2, -S1]);
export function gnoise(seed, stream, x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
  const a = hash4(seed, stream, xi, zi) & 15, b = hash4(seed, stream, xi + 1, zi) & 15;
  const c = hash4(seed, stream, xi, zi + 1) & 15, d = hash4(seed, stream, xi + 1, zi + 1) & 15;
  const n00 = DIRX[a] * fx + DIRZ[a] * fz, n10 = DIRX[b] * (fx - 1) + DIRZ[b] * fz;
  const n01 = DIRX[c] * fx + DIRZ[c] * (fz - 1), n11 = DIRX[d] * (fx - 1) + DIRZ[d] * (fz - 1);
  const p = n00 + (n10 - n00) * u, q = n01 + (n11 - n01) * u;
  return (p + (q - p) * v) * 1.5;
}
export function vnoise(seed, stream, x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash4(seed, stream, xi, zi) * INV32, b = hash4(seed, stream, xi + 1, zi) * INV32;
  const c = hash4(seed, stream, xi, zi + 1) * INV32, d = hash4(seed, stream, xi + 1, zi + 1) * INV32;
  const p = a + (b - a) * u, q = c + (d - c) * u;
  return p + (q - p) * v;
}
export function vnoise1(seed, stream, t) {
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  const a = srnd(seed, stream, i, 0), b = srnd(seed, stream, i + 1, 0);
  return a + (b - a) * u;
}
export function segDist(px, pz, ax, az, bx, bz, out) {
  const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz;
  let t = l2 > 0 ? ((px - ax) * vx + (pz - az) * vz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - ax - vx * t, dz = pz - az - vz * t;
  out[0] = Math.sqrt(dx * dx + dz * dz); out[1] = t;
  return out[0];
}
export function fnv(u8, h = 0x811C9DC5) {
  for (let i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
export const fnvOf = (typed, h) => fnv(new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), h);
export class Heap {
  constructor(cap = 256) { this.k = new Float64Array(cap); this.v = new Int32Array(cap); this.n = 0; }
  push(key, val) {
    if (this.n === this.k.length) {
      const k2 = new Float64Array(this.n * 2), v2 = new Int32Array(this.n * 2);
      k2.set(this.k); v2.set(this.v); this.k = k2; this.v = v2;
    }
    let i = this.n++;
    const K = this.k, V = this.v;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (K[p] <= key) break;
      K[i] = K[p]; V[i] = V[p]; i = p;
    }
    K[i] = key; V[i] = val;
  }
  pop() {
    const K = this.k, V = this.v, out = V[0];
    this.top = K[0];
    const n = --this.n;
    if (n > 0) {
      const key = K[n], val = V[n];
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= n) break;
        if (c + 1 < n && K[c + 1] < K[c]) c++;
        if (K[c] >= key) break;
        K[i] = K[c]; V[i] = V[c]; i = c;
      }
      K[i] = key; V[i] = val;
    }
    return out;
  }
}
