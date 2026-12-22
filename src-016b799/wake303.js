export const WAKE303 = { n: 14, every: 1.7, life: 6.5, open: 0.354, from: [0.9, 3.4] };
const N = WAKE303.n, HX = new Float32Array(N * 3);
export const WAKE303_U = { uWk303: { value: new Float32Array(N * 4) }, uWa303: { value: new Float32Array(N * 4) }, uWkC303: { value: new Float32Array(4) } };
let used = 0;
const A = WAKE303_U.uWk303.value, W = WAKE303_U.uWa303.value, C = WAKE303_U.uWkC303.value;
export function wakeReset303() { used = 0; A.fill(0); W.fill(0); C.fill(0); HX.fill(0); }
const off = () => { used = 0; C[2] = 0; C[3] = 0; return 0; };
const sst = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function wakeStep303(x, z, v, dt, hx = 0, hz = 1) {
  if (!(dt >= 0) || !Number.isFinite(x + z + v + hx + hz)) return 0;
  const T = WAKE303;
  for (let i = 1; i < used; i++) A[i * 4 + 2] += dt;
  while (used > 1 && A[(used - 1) * 4 + 2] > T.life) used--;
  const go = v > T.from[0] * 0.6;
  if (used && Math.hypot(x - A[0], z - A[1]) > 6) off();
  if (!used) { if (!go) return off(); used = 1; }
  A[0] = x; A[1] = z; A[2] = 0; HX[0] = hx; HX[1] = hz; HX[2] = v;
  if (go && (used < 2 || Math.hypot(x - A[4], z - A[5]) > T.every)) {
    const n = Math.min(N, used + 1);
    for (let i = n - 1; i >= 1; i--) { for (let c = 0; c < 4; c++) A[i * 4 + c] = A[i * 4 - 4 + c]; for (let c = 0; c < 3; c++) HX[i * 3 + c] = HX[i * 3 - 3 + c]; }
    used = n;
  }
  if (used < 2) return go ? (C[3] = 1, C[2] = 0, used) : off();
  let r = 0;
  for (let i = 0; i < used; i++) {
    const age = A[i * 4 + 2], vi = HX[i * 3 + 2], d = 0.16 + T.open * vi * age, px = HX[i * 3 + 1] * d, pz = -HX[i * 3] * d, ax = A[i * 4], az = A[i * 4 + 1];
    A[i * 4 + 3] = sst(T.from[0], T.from[1], vi) * (1 - sst(T.life * 0.4, T.life, age));
    W[i * 4] = ax + px; W[i * 4 + 1] = az + pz; W[i * 4 + 2] = ax - px; W[i * 4 + 3] = az - pz;
    r = Math.max(r, Math.hypot(ax - x, az - z) + d);
  }
  C[0] = x; C[1] = z; C[2] = r + 2; C[3] = used;
  return used;
}
export const WAKE303_GLSL = `
uniform vec4 uWk303[${N}]; uniform vec4 uWa303[${N}]; uniform vec4 uWkC303;
// (from p to the line a - b: its nearest point's share along, then the way there)
vec3 wl303(vec2 p, vec2 a, vec2 b) { vec2 d = b - a; float t = clamp(dot(p - a, d) / max(dot(d, d), 1e-4), 0.0, 1.0); return vec3(t, p - a - d * t); }
// (the foam's share, the slope the crest lays on the surface)
vec3 wake303(vec2 p) {
  vec3 o = vec3(0.0); float best = 0.0;
  if (distance(p, uWkC303.xy) < uWkC303.z) {
    for (int i = 0; i < ${N - 1}; i++) {
      vec4 a = uWk303[i], b = uWk303[i + 1], wa = uWa303[i], wb = uWa303[i + 1];
      float live = step(float(i) + 1.5, uWkC303.w);
      vec3 m = wl303(p, a.xy, b.xy), l = wl303(p, wa.xy, wb.xy), r = wl303(p, wa.zw, wb.zw);
      vec3 q = dot(l.yz, l.yz) < dot(r.yz, r.yz) ? l : r;
      float age = mix(a.z, b.z, q.x), s = mix(a.w, b.w, q.x) * live, w = 0.1 + 0.055 * age, u = length(q.yz) / w, c = exp(-u * u) * s;
      float ma = mix(a.z, b.z, m.x), mw = 0.2 + 0.1 * ma, k = exp(-dot(m.yz, m.yz) / (mw * mw)) * mix(a.w, b.w, m.x) * live;
      o.x = max(o.x, max(0.9 * c * exp(-age * 0.5), 0.6 * k * exp(-ma * 0.75)));
      if (c > best) { best = c; o.yz = q.yz / w * c * exp(-age * 0.3) * 0.7; }
    }
  }
  return o;
}`;
