const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const STACK347 = {
  on: !(Q && Q.get('stack347') === '0'),
  chip: 0.3,
  slope: 0.55,
  own: 0.3,
  fill: 1.35,
};
export function pieces347(pos, idx) {
  const n = pos.length / 3, up = new Int32Array(n).map((_, i) => i), at = new Map();
  const root = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  for (let i = 0; i < n; i++) { const k = `${Math.round(pos[i * 3] * 5000)},${Math.round(pos[i * 3 + 1] * 5000)},${Math.round(pos[i * 3 + 2] * 5000)}`, j = at.get(k); if (j === undefined) at.set(k, i); else up[root(i)] = root(j); }
  for (let t = 0; t + 2 < idx.length; t += 3) { const a = root(idx[t]); up[root(idx[t + 1])] = a; up[root(idx[t + 2])] = root(a); }
  const box = new Map(), of = new Int32Array(Math.floor(idx.length / 3));
  for (let t = 0; t < of.length; t++) {
    const r = of[t] = root(idx[t * 3]); let b = box.get(r); if (!b) box.set(r, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
    for (let q = 0; q < 3; q++) for (let a = 0; a < 3; a++) { const v = pos[idx[t * 3 + q] * 3 + a]; if (v < b[a]) b[a] = v; if (v > b[a + 3]) b[a + 3] = v; }
  }
  return { of, box };
}
export function chipless347(pos, idx, chip = STACK347.chip) {
  const { of, box } = pieces347(pos, idx), small = new Set(); for (const [r, b] of box) if (Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) < chip) small.add(r);
  if (!small.size || small.size === box.size) return null;
  const out = []; for (let t = 0; t < of.length; t++) if (!small.has(of[t])) out.push(idx[t * 3], idx[t * 3 + 1], idx[t * 3 + 2]);
  return out;
}
export function chips347(THREE, g) {
  const p = g && g.attributes && g.attributes.position; if (!STACK347.on || !p || !g.index) return 0;
  const pos = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { pos[i * 3] = p.getX(i); pos[i * 3 + 1] = p.getY(i); pos[i * 3 + 2] = p.getZ(i); }
  const idx = Array.from({ length: g.index.count }, (_, i) => g.index.getX(i)), out = chipless347(pos, idx); if (!out) return 0;
  g.setIndex(new THREE.BufferAttribute(p.count > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1));
  return (idx.length - out.length) / 3;
}
const f = (v) => v.toFixed(3);
export const STACK347_DECL = `
float bed347(vec3 w) { return w.y + 0.55 * n297(w.xz * 0.11 + 4.0) + 0.045 * (w.x - w.z); }
float sh347(vec3 w, vec2 pw, float l7, float fine) {
  float y = bed347(w);
  return rh297(w, pw, 0.11, vec2(0.2, 0.1)) / l7 * 0.075 + smoothstep(0.42, 0.56, n297(vec2(y * 0.62, 3.7))) * 0.17 + n297(vec2(y * 2.3, 9.1)) * 0.065 * fine + 0.3 * n297(w.xz * 0.7 + y * 0.1);
}`;
export const STACK347_N = `
  if (stk > 0.5) { vec3 V = normalize(cameraPosition - w); float nv = dot(N, V); if (nv < 0.06) N = normalize(N + V * (0.06 - nv)); }`;
export const STACK347_COL = `
  if (stk > 0.5) {
    float d9 = length(cameraPosition - w), l9 = dot(uMR297, LW), nr = 1.0 - smoothstep(5.0, 20.0, d9), sea9 = w.y - SEA347;
    float g9 = dot(mix(rk297(w, pw, 0.46, vec2(0.6, 0.2)), texture2D(uR297, w.xz * vec2(0.46, 0.92)).rgb, up), LW) / l9;
    rc *= mix(1.0, 0.5 + 0.5 * clamp(g9, 0.0, 2.2), nr * 0.75);
    float b9 = n297(vec2(bed347(w) * 0.62, 3.7)), side = 1.0 - up;
    rc *= 1.0 - 0.34 * side * smoothstep(0.36, 0.42, b9) * (1.0 - smoothstep(0.43, 0.5, b9)) * smoothstep(0.25, 0.6, n297(w.xz * 0.5 + 7.0) + 0.2);
    float crust = smoothstep(0.7, 1.2, sea9 + (n2 - 0.5) * 0.9) * (1.0 - smoothstep(1.5, 2.4, sea9 + (n2 - 0.5) * 0.9));
    rc = mix(rc, rc * 1.3 + vec3(0.03, 0.03, 0.026), crust * (0.35 + 0.65 * nr) * smoothstep(0.5, 0.62, n297(w.xz * 8.0 + w.y * 5.3) * 0.6 + n297(w.zy * 17.0 + w.x * 3.0) * 0.4));
    float run = n297(vec2((w.x * N.z - w.z * N.x) * 1.9, w.y * 0.16)), white = smoothstep(3.4, 6.0, sea9) * smoothstep(0.6, 0.82, run) * (0.35 + 0.65 * n297(vec2((w.x - w.z) * 6.0, w.y * 0.7)));
    rc = mix(rc, vec3(0.46, 0.45, 0.42), white * 0.4 * side);
  }`;
export const STACK347_NOR = `
    float l7 = dot(uMR297, LW), e7 = max(0.1, px * 1.4), fine = 1.0 - smoothstep(0.06, 0.4, px);
    vec3 T7 = normalize(vec3(-N.z, 0.0, N.x) + vec3(1e-4, 0.0, 0.0)), B7 = cross(N, T7);
    float h0 = sh347(w, pw, l7, fine);
    vec3 g7 = ((sh347(w + T7 * e7, pw, l7, fine) - h0) * T7 + (sh347(w + B7 * e7, pw, l7, fine) - h0) * B7) / e7 * (1.0 - smoothstep(0.25, 1.2, px));
    g7 *= ${f(STACK347.slope)} / max(${f(STACK347.slope)}, length(g7));
    nB7 = normalize(N - g7);`;
export const STACK347_MIX = `if (uK7.x > 0.5) normal = normalize(mix((viewMatrix * vec4(nB7, 0.0)).xyz, normal, ${f(STACK347.own)}));`;
export const STACK347_FILL = `if (uK7.x > 0.5) reflectedLight.indirectDiffuse *= ${f(STACK347.fill)};\n`;
