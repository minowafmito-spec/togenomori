import { gnoise, vnoise, clamp, lerp, sstep, smin, ramp } from './outer297-hash.js';
const SEED = 3610, SEA = -9;
const QS = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const EDGE362 = { on: !(QS && QS.get('edge362') === '0'), x: [676, 700], gone: 60, thorn: 0.6, wade: 2, water: 694,
  rest: { id: 'shore362', name: '果ての浜の降り口', at: [452, -416], spot: [453.6, -415.2], face: [452, -470] },
  places: [
    { id: 'cove362', name: '砂の浦', at: [118, -444], text: '砂漠の南東の隅に海が入り込んだ入り江。二見の鼻の岩が東を塞ぎ、奥は広い干潟になる。' },
    { id: 'shore362', name: '果ての浜', at: [330, -446], along: [215, 660], text: '砂漠の南の果て。砂の斜面を下りると、浜が西へ千歩ほど続く。潮が引くと干潟に潮招きが出て、波の上をウミネコが回る。' },
    { id: 'head362', name: '茨の鼻', at: [688, -446], text: '果ての浜の西の端。西の砂尾根の根元が海へ突き出し、茨の生け垣が水の中まで下りている。生け垣の手前の斜面を登れば、尾根を越えて外域へ出られる。' },
  ],
  colonies: [{ id: 'cove362', at: [120, -440], n: 4, r: 4.5 }, { id: 'east362', at: [300, -444.25], n: 3, r: 3.5 }, { id: 'shore362', at: [452, -448.5], n: 4, r: 3.5 }, { id: 'west362', at: [600, -450], n: 3, r: 3.5 }],
  wheels: [[250, -468, 11, 7, 12, 250, -470], [452, -468, 11, 7, 12, 452, -470]],
  wake: [-330, -320, 704],
  zones: [{ kind: 'heron', centre: [640, -455.5], radius: 6, count: 1 }],
  where: [['uca336', '砂漠の南の「果ての浜」の干潟にも群れがいる。'], ['umineko336', '「果ての浜」の波の上にも舞う。'], ['heron', '「果ての浜」の西の端、茨の鼻のそばの浅瀬。']],
  swim: { at: [690, -456], r: 34, text: ['茨の鼻は海からは回りこめない', '浜に上がり、茨の手前の斜面から尾根を越えると外域に出る'], way: [[674, -447], [687.6, -436.4], [701.6, -425.5], [715.5, -414.7], [727.7, -405.2], [743.5, -392.9]] },
  sound: { x: [100, 160, 690, 720], z: [-330, -390] },
  trees: [[445.6, -418.4, 1.15, 0], [459.2, -419.6, 0.92, 2]],
};
export const COAST361 = {
  line: [[-190, -124], [-184, -152], [-160, -175], [-121, -188.5], [-97, -194.5], [-77, -199], [-66, -205], [-56, -213], [-47, -222], [-39, -230], [-27, -236], [-13, -239.5], [1, -239], [11, -236], [17, -240], [21, -249], [24, -262],
    [21, -278], [25, -296], [21, -314], [25, -332], [22, -350], [18, -366], [22, -384], [26, -402], [24, -418], [29, -432], [39, -443], [53, -449], [67, -450], [80, -452.5], [94, -457], [104, -456.5], [113, -452], [121, -446.5], [129, -441], [137, -436],
    ...(EDGE362.on ? [[144.5, -433], [152.5, -433.6], [161, -437.2], [170, -442], [181, -446.5], [194, -449.5], [210, -451], [240, -453.5], [275, -452], [310, -449], [345, -451.5], [385, -454.5], [425, -455], [465, -452], [505, -449.5], [545, -451], [585, -454], [620, -455], [650, -453], [668, -452.5], [677, -454.5], [682, -460], [684.5, -470], [685, -486], [685, -520]]
      : [[143.5, -432.6], [147.6, -433.4], [149.6, -438], [150.6, -448], [151, -462], [151, -480], [151, -520]])],
  beach: { x: [-45, 7], soft: 7, k: 0.05, run: 24, up: 0.42 },
  cliff: { lean: 0.58, w: [5, 20], bed: 12.6 },
  corner: { x: EDGE362.on ? [53.9, EDGE362.x[0], EDGE362.x[1]] : [53.9, 180, 196], z: [-402, -414], north: [66, 84, 36, 8], sand: [61, 73], scarp: { x: 143, turn: [0.26, 0.97], run: 6, up: 0.7, high: [70, 84], head: [108, 132, 10] }, strip: [40, 58], apron: EDGE362.on ? EDGE362.x : [140, 182], pool: [2.6, 10, 5] },
  edge: { z: -202, x: -128, south: -464, seam: EDGE362.on ? [670.3, -467, 698, -430, 1] : [120, -467, 147, -433.5, 1] },
  clamp: [-467, -430],
  air: { z: [-160, -206], x: [34, 46] },
};
const K = COAST361;
const SEG = [];
{
  const P = K.line, n = P.length, q = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  let px = P[0][0], pz = P[0][1];
  for (let i = 0; i < n - 1; i++) {
    const A = P[Math.max(0, i - 1)], D = P[Math.min(n - 1, i + 2)];
    for (let k = 1; k <= 4; k++) { const x = q(A[0], P[i][0], P[i + 1][0], D[0], k / 4), z = q(A[1], P[i][1], P[i + 1][1], D[1], k / 4); SEG.push([px, pz, x, z]); px = x; pz = z; }
  }
}
export function line361(x, z) {
  let d2 = 1e12, n = 0;
  for (let i = 0; i < SEG.length; i++) {
    const s = SEG[i], vx = s[2] - s[0], vz = s[3] - s[1], wx = x - s[0], wz = z - s[1];
    let t = (wx * vx + wz * vz) / (vx * vx + vz * vz); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = wx - vx * t, dz = wz - vz * t, e = dx * dx + dz * dz;
    if (e < d2) d2 = e;
    if ((s[0] > x) !== (s[2] > x) && s[1] + vz * (x - s[0]) / vx > z) n++;
  }
  return n & 1 ? -Math.sqrt(d2) : Math.sqrt(d2);
}
export function near361(x, z, out) {
  let d2 = 1e12;
  for (let i = 0; i < SEG.length; i++) {
    const s = SEG[i], vx = s[2] - s[0], vz = s[3] - s[1], wx = x - s[0], wz = z - s[1];
    let t = (wx * vx + wz * vz) / (vx * vx + vz * vz); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = wx - vx * t, dz = wz - vz * t, e = dx * dx + dz * dz;
    if (e < d2) { d2 = e; out[0] = s[0] + vx * t; out[1] = s[1] + vz * t; }
  }
  return out;
}
const NQ = [0, 0];
export function rocky361(x, z) {
  const w = 4 * gnoise(SEED, 1, x * 0.04, z * 0.05), B = K.beach, S = K.corner.sand;
  if (x > 50) return 1 - sstep(S[0], S[1], x + w);
  return Math.max(1 - sstep(B.x[0] - B.soft, B.x[0] + B.soft, x + w), sstep(B.x[1] - B.soft, B.x[1] + B.soft, x + w), sstep(-250, -262, z));
}
export function coast361(x, z, rk = rocky361(x, z)) {
  const d = line361(x, z);
  if (Math.abs(d) > 70) return d;
  return d + rk * (2.7 * gnoise(SEED, 2, x * 0.062, z * 0.062) + 1.1 * gnoise(SEED, 3, x * 0.23, z * 0.23) + 0.4 * gnoise(SEED, 4, x * 0.7, z * 0.7)) + (1 - rk) * 0.9 * gnoise(SEED, 5, x * 0.05, z * 0.05);
}
const BED = [[0, 0], [14, 0.75], [26, 1.7], [42, 3.2], [64, 5.1], [94, 6.8], [140, 7.9], [210, 8.8], [320, 9.6]];
const tab = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (v - a) / (b - a); } return T[T.length - 1][1]; };
const run361 = (x) => K.beach.run + 4 * gnoise(SEED, 11, x * 0.03, 2.2);
export const back361 = (L, x, z) => clamp(K.cliff.lean * (L - SEA), K.cliff.w[0], K.cliff.w[1]) * (0.84 + 0.32 * vnoise(SEED, 21, x * 0.045, z * 0.045));
function sand(C, L, x, z) {
  const swell = 0.5 * sstep(18, 60, -C) * gnoise(SEED, 12, x * 0.035, z * 0.035);
  if (C <= 0) {
    let v = SEA - (tab(BED, -C - 5) + 2 * tab(BED, -C) + tab(BED, -C + 5)) / 4 + swell;
    if (x > K.corner.x[0]) { const Q = K.corner.pool, e = Math.min(z - K.edge.south, seam361(x, z)); if (e < Q[1]) v -= Q[0] * sstep(0, Q[2], -C) * (1 - sstep(0, Q[1], e)); }
    return v;
  }
  const B = K.beach, P = K.corner.scarp; let sc = 0, run = run361(x);
  if (x > K.corner.x[0]) {
    if (x > P.head[0]) run = lerp(run, P.head[2], sstep(P.head[0], P.head[1], x));
    near361(x, z, NQ);
    if (NQ[0] > P.x) { const dx = x - NQ[0], d = Math.hypot(dx, z - NQ[1]); sc = d > 0.01 ? sstep(P.turn[0], P.turn[1], dx / d) : 0; run = lerp(run, P.run, sc); }
  }
  const dune = Math.max(0, 1.2 + 0.9 * gnoise(SEED, 13, x * 0.06, 3.3)) * Math.exp(-(((C - run - 13) / 7.5) ** 2));
  const t = C - run, bank = t < -6 ? 0 : t < 6 ? (t + 6) * (t + 6) / 24 : t;
  const hi = x > P.high[0] ? sstep(P.high[0], P.high[1], x) : 0, up = Math.max(sc > 0 ? lerp(B.up, P.up, sc) : B.up, hi > 0 ? hi * Math.min(P.up, (L - SEA - B.k * run - 1.9) / (60 - run)) : 0);
  return smin(L + dune, SEA + B.k * C + up * bank + 0.1 * gnoise(SEED, 14, x * 0.07, z * 0.05) * sstep(4, 14, C), 1.6);
}
function rock(C, L, x, z) {
  const w = back361(L, x, z), sw = 7.5 * sstep(0.52, 0.8, vnoise(SEED, 22, x * 0.043, z * 0.043));
  const shelf = SEA + 0.25 - 0.35 * vnoise(SEED, 23, x * 0.35, z * 0.35), bed = SEA - 3.3 - 0.9 * gnoise(SEED, 24, x * 0.06, z * 0.06) - 0.05 * clamp(-C, 0, 80);
  if (C <= 0) return lerp(sw > 1 ? shelf : SEA - 0.9, bed, ramp((-C - (sw > 1 ? sw : 0)) / (sw > 1 ? 2.2 : 3)));
  let s = C / w;
  if (s >= 1) return L;
  const n = Math.max(0.6, (L - SEA) / K.cliff.bed);
  s += 0.13 / n * Math.sin(6.2831853 * (s * n + 1.3 * vnoise(SEED, 25, x * 0.05, z * 0.05))) * sstep(0, 0.18, s) * sstep(1, 0.82, s);
  return lerp(sw > 1 ? shelf : SEA - 0.9, L, ramp(clamp(s, 0, 1)));
}
export function shape361(x, z, L, C = coast361(x, z), rk = rocky361(x, z)) {
  if (C > 66) return L;
  const v = rk <= 0 ? sand(C, L, x, z) : rk >= 1 ? rock(C, L, x, z) : lerp(sand(C, L, x, z), rock(C, L, x, z), rk);
  return Number.isFinite(v) ? v : L;
}
const cz0 = (x) => K.corner.z[0] + K.corner.north[2] * sstep(K.corner.north[0], K.corner.north[1], x);
const cz1 = (x) => K.corner.z[1] + (K.corner.north[2] - K.corner.north[3]) * sstep(K.corner.north[0], K.corner.north[1], x);
export const CORNER361_Z = K.corner.z[0] + K.corner.north[2];
export function cornerS361(x, z) {
  const C = K.corner;
  if (!(x > C.x[0] && x < C.x[2] && z < CORNER361_Z)) return 0;
  const z0 = cz0(x);
  return z < z0 ? (1 - sstep(C.x[1], C.x[2], x)) * sstep(z0, cz1(x), z) : 0;
}
export function corner361(x, z, h) {
  const k = cornerS361(x, z);
  if (!(k > 0)) return h;
  const rk = rocky361(x, z), c = coast361(x, z, rk), v = shape361(x, z, h, c, rk);
  return lerp(h, c > 54 ? lerp(v, h, sstep(54, 66, c)) : v, k);
}
export const cornerRock361 = (x, z, h) => { if (!(x > K.corner.x[0] && x < K.corner.sand[1] + 4 && z < K.corner.z[1])) return 0; const rk = rocky361(x, z); return rk * (1 - sstep(1, 4, coast361(x, z, rk) - 20)); };
export const cornerZ361 = (x) => { const E = K.edge.seam; return x <= E[0] ? K.clamp[0] : x < E[2] ? lerp(E[1], E[3], (x - E[0]) / (E[2] - E[0])) : lerp(E[3], K.clamp[1], sstep(E[2], E[2] + 3, x)); };
export function cornerK361(x, z) {
  const C = K.corner;
  if (!(x > C.x[0] && x < C.x[2] && z < CORNER361_Z)) return 0;
  const z0 = cz0(x), k = z < z0 ? (1 - sstep(C.x[1], C.x[2] - 4, x)) * sstep(z0, cz1(x), z) : 0;
  return k > 0 ? k * (1 - sstep(C.strip[0], C.strip[1], coast361(x, z))) : 0;
}
export const apron361 = (x, h) => lerp(-14, h, sstep(K.corner.apron[0], K.corner.apron[1], x));
export const SEAM361 = (() => { const [ax, az, bx, bz, off] = K.edge.seam, l = Math.hypot(bx - ax, bz - az); return { ax, az, nx: -(bz - az) / l, nz: (bx - ax) / l, off }; })();
export const seam361 = (x, z) => (x - SEAM361.ax) * SEAM361.nx + (z - SEAM361.az) * SEAM361.nz - SEAM361.off;
export const edge361 = (x, z) => Math.min(Math.max(z - K.edge.z, x - K.edge.x), z - K.edge.south, seam361(x, z));
export function hedge362() {
  if (!EDGE362.on) return null;
  const E = K.edge.seam, S = SEAM361, l = Math.hypot(E[0] - E[2], E[1] - E[3]), ux = (E[0] - E[2]) / l, uz = (E[1] - E[3]) / l, x0 = E[2] - S.nx * EDGE362.thorn, z0 = E[3] - S.nz * EDGE362.thorn;
  let d = 0;
  while (d < l && coast361(x0 + ux * d, z0 + uz * d) > -EDGE362.wade) d += 0.5;
  return [[x0, z0], [x0 + ux * d, z0 + uz * d]];
}
export const surfK362 = (x, z) => {
  const E = EDGE362.sound;
  if (!EDGE362.on || !(x > E.x[0] && x < E.x[3] && z < E.z[0])) return 0;
  return clamp((E.z[0] - z) / (E.z[0] - E.z[1]), 0, 1) * clamp((x - E.x[0]) / (E.x[1] - E.x[0]), 0, 1) * clamp((E.x[3] - x) / (E.x[3] - E.x[2]), 0, 1);
};
export const air361 = (x, z) => (z < K.air.z[0] ? sstep(K.air.z[0], K.air.z[1], z) * (1 - sstep(K.air.x[0], K.air.x[1], x)) : 0);
export const tide361 = (x, z) => (1 - rocky361(x, z)) / K.beach.k;
