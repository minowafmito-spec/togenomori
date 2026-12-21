import { ROPE243 } from './rope243.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const ROCK244 = {
  on: !/[?&]rock244=0\b/.test(Q) && ROPE243.on,
  models: {
    islet: { file: 'assets/models/rock244-islet.glb', name: 'Islet244', top: 2.46, lowTex: 512, tint: [0.86, 0.86, 0.84] },
    pool: { file: 'assets/models/rock244-pool.glb', name: 'Pool244', top: 2.35, lowTex: 512 },
    crag: { file: 'assets/models/rock244-crag.glb', name: 'Crag244', top: 9.51, lowTex: 1024, tint: [0.56, 0.57, 0.6] },
    snag: { file: 'assets/models/rock244-snag.glb', name: 'Snag244', top: 4.8, lowTex: 512, tint: [0.82, 0.82, 0.8] },
  },
  rocks: {
    lakeIslet: { model: 'islet', s: 1.0, sink: 0.5, yaw: 0.6, r: 1.5, foam: true, skirt: { k: 1.3, under: 0.14, yaw: 2.3 } },
    poolIslet: { model: 'pool', s: 1.0, sink: 0.6, yaw: 2.4, r: 1.3, foam: true, skirt: { k: 1.25, under: 0.12, yaw: 1.7 } },
    rimLookout: { model: 'crag', s: 1.0, sink: 0.6, yaw: -0.14, r: 1.6, at: [36, 388], foot: { r: 2.8, h: 4 } },
  },
  snag: { model: 'snag', s: 0.94, sink: 0.32, hook: [0.6, 0.95] },
  topRay: { over: 0.45, tol: 0.6 },
  foamR: 0.7,
  lookout: { place: 'rimLookout', mark: 'rock244:lookout', in: 0.25, dy: 0.35, after: 3.6, text: ['見晴らし台　T で縄を掛けて降りる', '縁に立って T を押して離す'] },
  n: { rocks: 0, snags: 0, foam: 0, lowTex: 0, missing: 0, onTop: 0 },
};
export const ROCK244_MARKS = {
  'rock244:lookout': { page: '', place: true, seal: '望', tag: '見晴らし', sub: '鉤縄で登る岩', label: '湯の沢の見晴らし岩',
    text: '湯の沢の東の岩壁に寄りかかる岩塔。鉤縄でしか上がれない。頂の松のわきから、湯気の立つ池と谷あいが見渡せる。' },
};
export function modelOf244(p) {
  if (!ROCK244.on || !p) return '';
  if (p.kind === 'snag') return ROCK244.snag.model;
  const r = p.kind === 'rock' ? ROCK244.rocks[p.id] : null;
  return r ? r.model : '';
}
export function top244(model, baseY, s, measured) {
  const M = ROCK244.models[model];
  if (!M || !fin(baseY + s)) return NaN;
  const want = baseY + M.top * s;
  return fin(measured) && Math.abs(measured - want) <= ROCK244.topRay.tol ? measured : want;
}
export function hook244(stubY, s) {
  const M = ROCK244.models.snag, H = ROCK244.snag.hook;
  if (!fin(s)) return NaN;
  const f = fin(stubY) ? stubY / M.top : NaN;
  return (fin(f) && f >= H[0] && f <= H[1] ? f : (H[0] + H[1]) / 2) * M.top * s;
}
export function onLookout244(c, x, y, z) {
  if (!ROCK244.on || !c || !fin(c.x + c.z + c.r + c.top + x + y + z)) return false;
  const L = ROCK244.lookout, dx = x - c.x, dz = z - c.z, m = c.r + L.in;
  return dx * dx + dz * dz <= m * m && Math.abs(y - c.top) <= L.dy;
}
export function readout244() { return { on: ROCK244.on, n: { ...ROCK244.n } }; }
