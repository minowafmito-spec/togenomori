const Q = typeof location !== 'undefined' ? location.search : '';
export const OAK328 = {
  on: !/[?&]oak328=0\b/.test(Q),
  files: ['assets/textures/oak-bark.jpg', 'assets/textures/oak-bark-n.jpg'],
  tile: 1.5,
  round: [6, 13],
  out: [1.9, 2.9],
  wander: 0.3,
  second: 0.87,
  slope: 1.15,
  tint: [0.8, 0.8, 0.82], cavity: [0.5, 1.06],
  gap: { from: [2.1, 11, 0.65], back: 1.2, way: 38, dip: 9, half: [52, 33], rag: 0.3, near: 1.1, far: 11 },
  n: { cut: 0, tris: 0, bits: 0 },
};
const f = (v) => Number(v).toFixed(4);
export const oakHead328 = (O = OAK328) => `
  uniform sampler2D uOakC, uOakN; uniform mat3 uOakR;
  // w: this way's share; uv, its steps over a pixel, U / V: the surface's directions u and v run in; m: the second reading's share
  void oakAdd(float w, vec2 uv, vec2 dx, vec2 dy, vec3 U, vec3 V, float m, inout vec3 c, inout vec3 g, inout float h, inout float s) {
    if (w < 0.03) return;
    s += w;
    if (m < 0.98) { float k = w * (1.0 - m); vec3 t = textureGrad(uOakN, uv, dx, dy).xyz; vec2 n = t.xy * 2.0 - 1.0; n /= sqrt(max(0.1, 1.0 - dot(n, n)));
      c += textureGrad(uOakC, uv, dx, dy).rgb * k; g -= (U * n.x + V * n.y) * k; h += t.z * k; }
    if (m > 0.02) { float k = w * m; vec2 q = vec2(0.5 - uv.x, uv.y * ${f(O.second)} + 0.37), qx = dx * vec2(-1.0, ${f(O.second)}), qy = dy * vec2(-1.0, ${f(O.second)});
      vec3 t = textureGrad(uOakN, q, qx, qy).xyz; vec2 n = t.xy * 2.0 - 1.0; n /= sqrt(max(0.1, 1.0 - dot(n, n)));
      c += textureGrad(uOakC, q, qx, qy).rgb * k; g -= (V * n.y - U * n.x) * k; h += t.z * k; }
  }`;
export const oakMain328 = (O = OAK328) => `
  vec3 oC = vec3(0.0), oG = vec3(0.0); float oH = 0.0, oS = 0.0; vec3 oN = normalize(vWoodN);
  {
    float rl = max(length(vWoodPos.xz), 1e-3), an = atan(vWoodPos.z, vWoodPos.x), outK = smoothstep(${f(O.out[0])}, ${f(O.out[1])}, rl);
    vec3 R = vec3(vWoodPos.x / rl, 0.0, vWoodPos.z / rl), T = vec3(-R.z, 0.0, R.x), Y = vec3(0.0, 1.0, 0.0), px = dFdx(vWoodPos), py = dFdy(vWoodPos);
    vec2 dA = vec2(dot(px, T), dot(py, T)) / (rl * 6.2831853), dY = vec2(px.y, py.y) / ${f(O.tile)}, dR = vec2(dot(px, R), dot(py, R)) / ${f(O.tile)};
    float lean = (woodN(vWoodPos * vec3(0.8, 0.4, 0.8) + 19.0) - 0.5) * ${f(O.wander)}, a = an / 6.2831853, y = vWoodPos.y / ${f(O.tile)}, r = rl / ${f(O.tile)};
    float m = smoothstep(0.46, 0.54, woodN(vWoodPos * vec3(1.15, 0.6, 1.15) + 71.0));
    vec3 w = pow(abs(vec3(dot(oN, R), oN.y, dot(oN, T))), vec3(4.0)); w /= w.x + w.y + w.z;
    vec2 a0 = dA * ${f(O.round[0])}, a1 = dA * ${f(O.round[1])};
    oakAdd(w.x * (1.0 - outK), vec2(a * ${f(O.round[0])} + lean, y), vec2(a0.x, dY.x), vec2(a0.y, dY.y), T, Y, m, oC, oG, oH, oS);
    oakAdd(w.x * outK, vec2(a * ${f(O.round[1])} + lean, y), vec2(a1.x, dY.x), vec2(a1.y, dY.y), T, Y, m, oC, oG, oH, oS);
    oakAdd(w.y, vec2(a * ${f(O.round[1])} + lean, r), vec2(a1.x, dR.x), vec2(a1.y, dR.y), T, R, m, oC, oG, oH, oS);
    oakAdd(w.z * (1.0 - outK), vec2(r + lean, y), vec2(dR.x, dY.x), vec2(dR.y, dY.y), R, Y, m, oC, oG, oH, oS);
    oakAdd(w.z * outK, vec2(y + lean, r), vec2(dY.x, dR.x), vec2(dY.y, dR.y), Y, R, m, oC, oG, oH, oS);
    oS = 1.0 / max(oS, 1e-3); oC *= oS; oG *= oS; oH *= oS;
  }
  vec3 oNv = normalize(mat3(viewMatrix) * (uOakR * normalize(oN - ${f(O.slope)} * (oG - oN * dot(oG, oN)))));
  oC *= vec3(${O.tint.map(f).join(', ')}) * mix(${f(O.cavity[0])}, ${f(O.cavity[1])}, smoothstep(0.1, 0.55, oH));`;
export function inGap328(x, y, z, r = 0.5, G = OAK328.gap) {
  const a = G.way * Math.PI / 180, e = -G.dip * Math.PI / 180, ce = Math.cos(e), ax = Math.cos(a) * ce, ay = Math.sin(e), az = Math.sin(a) * ce;
  const nx = x - G.from[0], ny = y - G.from[1], nz = z - G.from[2];
  if (nx * nx + (ny + 0.6) * (ny + 0.6) * 0.5 + nz * nz < G.near * G.near) return true;
  const dx = nx + ax * G.back, dy = ny + ay * G.back, dz = nz + az * G.back, d = Math.hypot(dx, dy, dz), u = dx * ax + dy * ay + dz * az;
  if (!(u > 0.2) || d > G.far) return false;
  const side = Math.atan2(-dx * Math.sin(a) + dz * Math.cos(a), u), up = Math.atan2(dy * ce - (dx * Math.cos(a) + dz * Math.sin(a)) * ay, u);
  const q = (side / (G.half[0] * Math.PI / 180)) ** 2 + (up / (G.half[1] * Math.PI / 180)) ** 2;
  return q < (1 + (r - 0.5) * 2 * G.rag) ** 2;
}
export function openCrown328(g, G = OAK328.gap) {
  const p = g && g.attributes && g.attributes.position;
  if (!OAK328.on || !p || (g.userData && g.userData.oak328)) return 0;
  const ix = g.index, n = (ix ? ix.count : p.count) / 3, at = (i) => (ix ? ix.getX(i) : i);
  let cut = 0;
  const hash = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
  for (let t = 0; t < n; t++) {
    const a = at(t * 3), b = at(t * 3 + 1), c = at(t * 3 + 2);
    const x = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, y = (p.getY(a) + p.getY(b) + p.getY(c)) / 3, z = (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3;
    if (!inGap328(x, y, z, hash(Math.round(x / 0.7), Math.round(y / 0.7), Math.round(z / 0.7)), G)) continue;
    cut++;
    if (ix) { ix.setX(t * 3 + 1, a); ix.setX(t * 3 + 2, a); }
    else { const X = p.getX(a), Y = p.getY(a), Z = p.getZ(a); p.setXYZ(b, X, Y, Z); p.setXYZ(c, X, Y, Z); }
  }
  if (ix) ix.needsUpdate = true; else p.needsUpdate = true;
  g.userData = g.userData || {}; g.userData.oak328 = true;
  OAK328.n.cut += cut; OAK328.n.tris += n;
  return cut;
}
export function dropFloating328(g, eps = 0.1) {
  const p = g && g.attributes && g.attributes.position, ix = g && g.index;
  if (!OAK328.on || !p || !ix || (g.userData && g.userData.oak328)) return 0;
  const n = p.count, up = new Int32Array(n).map((_, i) => i);
  const root = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  const join = (a, b) => { a = root(a); b = root(b); if (a !== b) up[a] = b; };
  for (let i = 0; i < ix.count; i += 3) { join(ix.getX(i), ix.getX(i + 1)); join(ix.getX(i), ix.getX(i + 2)); }
  const cell = new Map(), key = (x, y, z) => x + ',' + y + ',' + z, q = (v) => Math.floor(v / eps);
  for (let i = 0; i < n; i++) { const k = key(q(p.getX(i)), q(p.getY(i)), q(p.getZ(i))), l = cell.get(k); if (l) l.push(i); else cell.set(k, [i]); }
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = q(x), b = q(y), c = q(z);
    for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (let w = -1; w <= 1; w++) {
      const l = cell.get(key(a + u, b + v, c + w));
      if (l) for (const j of l) if (j > i && (p.getX(j) - x) ** 2 + (p.getY(j) - y) ** 2 + (p.getZ(j) - z) ** 2 < eps * eps) join(i, j);
    }
  }
  const size = new Map();
  for (let i = 0; i < n; i++) { const r = root(i); size.set(r, (size.get(r) || 0) + 1); }
  let main = -1, most = 0;
  for (const [r, k] of size) if (k > most) { most = k; main = r; }
  let cut = 0;
  for (let i = 0; i < ix.count; i += 3) if (root(ix.getX(i)) !== main) { const a = ix.getX(i); ix.setX(i + 1, a); ix.setX(i + 2, a); cut++; }
  if (cut) ix.needsUpdate = true;
  g.userData = g.userData || {}; g.userData.oak328 = true;
  OAK328.n.bits = cut;
  return cut;
}
