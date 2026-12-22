const QS = typeof location !== 'undefined' ? location.search : '';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const WAY386 = {
  on: !/[?&](way386|join385|ridge373|edge362|bug340|far340|head348|sea329|look297|outer297|climb294|vert238|reach240|free218|wide281|desert291|desert287|desert285|desert283|valley164)=0\b/.test(QS),
  x0: 52,
  open: 48,
  z: [108, 150, 154],
  run: { brow: 2.6, way: 13, lip: 4.2, z: [112.5, 119, 140, 149], vary: 0.14 },
  soft: [52, 56], blur: 2,
  sand: { edge: [53.7, 60.5], lip: [55.6, 59.6], z: [139, 147], lift: 0.05, liftX: [61, 65] },
  sheet: { cols: [51.2, 51.9, 52, 52.7, 53.4, 54.2, 55, 56, 57, 58.2, 59.5, 61, 62.8, 65, 67.6, 70.4], st: 0.5, bare: 0.05, under: 0.3, tuck: 0.3 },
  dust: { far: 0.34, grain: [0.16, 0.12], brow: [51.4, 57.4, 113.5, 120], tone: { sand: 0xc4996a, warm: 0xbb8152, pale: 0xd6b88e }, k: { gorge: [1.01, 1.07, 1.18], forest: [1.12, 1.2, 1.32], phone: [1, 1, 1] } },
  turf: { out: 8.4, z: [116, 120, 141, 147], x1: 60.5, sand: [51.4, 57.4] },
  trail: [[38, 122], [43.5, 121.6], [49, 122.2], [54.5, 122.6]],
  lane: 40.6,
  gap: [116.8, 137.2],
  body: [[49.3, 117.5, 1, 12.05]],
  see: { x: 150, z: 78, grass: 92 },
  far: { x: 46, z: [101, 160] },
  seed: 38601,
  step: 1,
  place: { id: 'way386', name: '砂の乗越', at: [61, 118.5], text: '風に吹き上げられた砂が、渓谷の上の台地に寄りかかった幅二十歩ほどの乗越。砂漠と台地を歩いて行き来できる。台地の縁には焚き火の跡がある。' },
  rest: { id: 'way386', name: '台地の縁', at: [47.2, 126.2], spot: [48.6, 125.6], face: [70, 121] },
  trod: 1.2,
};
let HOST = null, TAB = null;
export function wayHost386(land, edge) { HOST = WAY386.on && typeof land === 'function' && typeof edge === 'function' ? { land, edge } : null; TAB = null; }
export const inWay386 = (x, z) => HOST !== null && x > WAY386.x0 && x < WAY386.x0 + 16 && z > WAY386.z[0] && z < WAY386.z[2];
const Z0 = 104, ZS = 0.25, ZN = 217;
const sx = (x, z) => (x < 54 ? x + (54 - x) * sstep(108, 112, z) : x);
function tab() {
  const e = new Float64Array(ZN), s = new Float64Array(ZN), b = new Float64Array(ZN), W = WAY386, z8 = W.z[0] + 0.01, R = Math.round(3 * W.blur / ZS);
  for (let i = 0; i < ZN; i++) { const z = Math.max(z8, Z0 + i * ZS); e[i] = HOST.edge(z); b[i] = HOST.land(sx(W.x0, z), z); }
  for (let i = 0; i < ZN; i++) {
    let v = 0, w = 0;
    for (let k = -R; k <= R; k++) { const j = clamp(i + k, 0, ZN - 1), g = Math.exp(-0.5 * (k * ZS / W.blur) ** 2); v += e[j] * g; w += g; }
    s[i] = v / w;
  }
  return { e, s, b };
}
const at = (A, z) => { const f = clamp((z - Z0) / ZS, 0, ZN - 1.0001), i = Math.floor(f), u = f - i; return A[i] * (1 - u) + A[i + 1] * u; };
export function run386(z) {
  const R = WAY386.run;
  let d = R.brow + (R.way - R.brow) * sstep(R.z[0], R.z[1], z) * (1 + R.vary * (0.62 * Math.sin(z * 0.43 + 1.1) + 0.38 * Math.sin(z * 0.97 + 0.3)));
  d += (R.lip - d) * sstep(R.z[2], R.z[3], z);
  return d;
}
export function wayH386(x, z) {
  const W = WAY386, T = TAB || (TAB = tab()), land = HOST.land(sx(x, z), z), k = 1 - sstep(0, run386(z), x - W.x0);
  let h = land;
  if (k > 0) { const e = at(T.e, z), b = at(T.b, z); h += (e + (at(T.s, z) - e) * sstep(W.soft[0], W.soft[1], x) - b) * k; }
  if (z > W.z[1]) { const was = x > 54 ? land : HOST.edge(z); h = was + (h - was) * (1 - sstep(W.z[1], W.z[2], z)); }
  return Number.isFinite(h) ? h : land;
}
export function cover386(x, z, drift = 1) {
  const S = WAY386.sand, k = sstep(S.z[0], S.z[1], z), a = S.edge[0] + (S.lip[0] - S.edge[0]) * k, b = S.edge[1] + (S.lip[1] - S.edge[1]) * k;
  return Math.min(drift, sstep(a, b, x));
}
const f = (v) => { const s = String(+(+v).toFixed(4)); return /[.e]/.test(s) ? s : s + '.0'; };
const edgeGL = (seam, drift, n) => { const S = WAY386.sand; return `float k6 = smoothstep(${f(S.z[0])}, ${f(S.z[1])}, p.y);
    float cv5 = min(smoothstep(${f(seam - 11.5)}, ${f(seam - 0.5)}, p.x + (p.y - 108.0) * ${f(drift)}), smoothstep(mix(${f(S.edge[0])}, ${f(S.lip[0])}, k6), mix(${f(S.edge[1])}, ${f(S.lip[1])}, k6), p.x));
    float pt6 = ${n}(p * 0.3 + 4.0) * 0.55 + ${n}(p * 1.1) * 0.3 + ${n}(p * 4.0) * 0.15; // (the turf's own gaps, head348.js: the drifts begin in them)
    pt6 = mix(pt6, 1.0 - pt6, smoothstep(110.5, 115.0, p.y));`; };
export function wayGL386(seam, drift) {
  return `  // WAY386 >>> the sand past the forest ground's north end, up against the gorge's tops: drifts, thinning out toward them
  if (p.x > 53.0 && p.x < ${f(seam)} && p.y >= 108.0 && p.y < 160.0) {
    ${edgeGL(seam, drift, 'n281')}
    if (pt6 > cv5 * 1.15 - 0.08) discard;
  }
  // <<< WAY386
`;
}
export function dustGL386(seam, drift) {
  const D = WAY386.dust, lin = (h) => [16, 8, 0].map((s) => { const c = ((h >> s) & 255) / 255; return f(c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); }).join(', '), T = D.tone;
  return `
float h386(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n386(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h386(i), h386(i + vec2(1.0, 0.0)), u.x), mix(h386(i + vec2(0.0, 1.0)), h386(i + vec2(1.0, 1.0)), u.x), u.y); }
float dust386(vec2 p) {
  vec2 w6 = fwidth(p); float px6 = max(w6.x, w6.y);
  if (p.x < ${f(D.brow[0])} || p.x > ${f(seam + 0.5)} || p.y < -32.0 || p.y > 160.0) return 0.0;
  float e6 = 1.0;
  if (p.x < 53.0) {}
  else if (p.y < 108.0) e6 = n386(p * 0.3 + 4.0) * 0.55 + n386(p * 1.1) * 0.3 + n386(p * 4.0) * 0.15 - smoothstep(${f(seam - 11.5)}, ${f(seam - 0.5)}, p.x) * 1.15 + 0.08;
  else {
    ${edgeGL(seam, drift, 'n386')}
    e6 = pt6 - cv5 * 1.15 + 0.08;
  }
  if (p.y > ${f(D.brow[2])}) e6 = min(e6, ${f(D.far * 1.15)} * (1.0 - smoothstep(${f(D.brow[0])}, ${f(D.brow[1])}, p.x) * smoothstep(${f(D.brow[2])}, ${f(D.brow[3])}, p.y) * (1.0 - smoothstep(${f(WAY386.turf.z[2])}, ${f(WAY386.turf.z[3])}, p.y))) + 0.14 * (n386(p * 1.1) - 0.5));
  // (the grains lie in the ground's own small hollows: a scatter, not an even veil)
  float g6 = smoothstep(0.0, 0.1, e6);
  e6 += g6 * (${f(D.grain[0])} * (n386(p * 9.0) - 0.5) * (1.0 - smoothstep(0.035, 0.09, px6)) + ${f(D.grain[1])} * (n386(p * 27.0) - 0.5) * (1.0 - smoothstep(0.012, 0.03, px6)));
  return 1.0 - smoothstep(0.0, ${f(D.far)}, e6);
}
vec3 sand386(vec2 p) {
  vec3 c = mix(vec3(${lin(T.sand)}), vec3(${lin(T.warm)}), smoothstep(0.35, 0.8, n386(p * 0.011 + 3.1) * 0.65 + n386(p * 0.037) * 0.35));
  return mix(c, vec3(${lin(T.pale)}), 0.45 * smoothstep(0.55, 0.85, n386(p * 0.019 + 7.7)));
}
`;
}
export const sandy386 = (x, z, drift = 1) => inWay386(x, z) && (cover386(x, z, drift) > 0.42 || sand386(x, z) > 0.5);
export const gain386 = (ground) => `vec3(${WAY386.dust.k[ground].map(f).join(', ')})`;
export const notGL386 = (fs) => fs.replace(/ *\/\/ WAY386 >>>[\s\S]*?\/\/ <<< WAY386\n/, '');
export const lift386 = (x, z) => (WAY386.on && z >= WAY386.z[0] && z < WAY386.z[1] ? WAY386.sand.lift * (1 - sstep(WAY386.sand.liftX[0], WAY386.sand.liftX[1], x)) : 0);
export function sheet386(x, z, heightAt, drift) {
  const S = WAY386.sheet;
  if (x < WAY386.x0) return heightAt(WAY386.x0 - 0.1, z) - (x < WAY386.x0 - 0.4 ? S.tuck : 0.04);
  const h = heightAt(x, z);
  return x < WAY386.x0 + 0.01 ? h + 0.008 : h - S.bare - S.under * sstep(0.85, 1, cover386(x, z, drift));
}
const G2 = [0, 0];
export function slope386(x, z, heightAt) {
  const x0 = WAY386.x0, z0 = WAY386.z[0], e = 0.35, xc = Math.max(x, x0 + 0.02), za = Math.max(z0 + 0.02, z - 0.5);
  G2[0] = x < x0 + 0.01 ? (heightAt(x0, z) - heightAt(x0 - 0.5, z)) / 0.5 : (heightAt(xc + e, z) - heightAt(Math.max(x0 + 0.01, xc - e), z)) / (xc + e - Math.max(x0 + 0.01, xc - e));
  G2[1] = (heightAt(xc, z + 0.5) - heightAt(xc, za)) / (z + 0.5 - za);
  return G2;
}
export const lip386 = (z) => (WAY386.on ? sstep(WAY386.run.z[2], WAY386.run.z[3], z) : 1);
export function turf386(z) { const T = WAY386.turf; return WAY386.on && z > T.z[0] && z < T.z[3] ? T.out * sstep(T.z[0], T.z[1], z) * (1 - sstep(T.z[2], T.z[3], z)) : 0; }
export const sand386 = (x, z) => (x > 50 && WAY386.on ? sstep(WAY386.turf.sand[0], WAY386.turf.sand[1], x) * turf386(z) / WAY386.turf.out : 0);
export const dry386 = (x, z) => (x > 47 && WAY386.on ? sstep(47, 57, x) * turf386(z) / WAY386.turf.out : 0);
export function bandOut386(name, x, z, u) {
  const G = WAY386.gap;
  if (!WAY386.on || !(z < G[1])) return false;
  if (!(z > G[0])) return /^(Rock|BoulderSlab)$/.test(name);
  const side = Math.min(z - G[0], G[1] - z);
  return !(/^(Bush|Fern)$/.test(name) && Math.abs(z - 122.3) > 3 && u < 0.5 * (1 - sstep(1, 7, side)) + 0.1);
}
export const farOut386 = (x, z) => WAY386.on && x > WAY386.far.x && z > WAY386.far.z[0] && z < WAY386.far.z[1];
export function wayBounds386(out, x, z, north, maxX) {
  const W = WAY386;
  if (!W.on || !Number.isFinite(x + z)) return out;
  const n = north(Math.max(x, W.open + 0.001));
  if (z > n + W.step) return out;
  out.maxX = maxX;
  if (x > W.open) out.maxZ = Math.min(out.maxZ, n);
  return out;
}
export const bank386 = (x, z) => WAY386.on && x > 43 && x <= WAY386.x0 + 0.01 && z > 95 && z <= 108.001;
export const lane386 = (x, z) => WAY386.on && x > 36 && x <= WAY386.x0 + 0.01 && z > 104 && z < 117;
export const reach386 = (x, z) => WAY386.on && x > 43 && x < 56 && z > 95 && z < 138;
