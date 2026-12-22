import { ROPE247 } from './rope247.js';
const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const LIMB249 = {
  on: !/[?&]limb249=0\b/.test(Q) && ROPE247.on,
  models: {
    oak: { file: 'assets/models/limb249-oak.glb', name: 'Oak249', h: 8.96, col: 1.1, up: [0.16, 0.26, 1.2], seat: 4.25, loop: 5, lowTex: 1024,
      bough: [[2.75, 4.34, -0.2, 0.45], [3, 4.29, -0.18, 0.38], [3.25, 4.29, -0.1, 0.35], [3.5, 4.27, 0.25, 0.5], [3.75, 4.31, 0.35, 0.55], [4, 4.32, 0.35, 0.55], [4.25, 4.31, 0.35, 0.5], [4.5, 4.31, 0.35, 0.45], [4.75, 4.33, 0.38, 0.43], [5, 4.36, 0.35, 0.45], [5.25, 4.42, 0.35, 0.45]] },
    pine: { file: 'assets/models/limb249-pine.glb', name: 'Pine249', h: 11.18, col: 0.85, up: [0, 0.21, 0.5], seat: 2.25, loop: 3.3, lowTex: 1024,
      bough: [[1.25, 4.91, 0.25, 0.14], [1.5, 4.87, 0.25, 0.14], [1.75, 4.86, 0.2, 0.15], [2, 4.87, 0.17, 0.15], [2.25, 4.87, 0.17, 0.12], [2.5, 4.92, 0.16, 0.1], [2.75, 4.88, 0.14, 0.12], [3, 4.85, 0.14, 0.12], [3.25, 4.85, 0.07, 0.1], [3.5, 4.84, 0.04, 0.07], [3.75, 4.88, 0.02, 0.09], [4, 4.92, 0.01, 0.1]] },
    dead: { file: 'assets/models/limb249-dead.glb', name: 'Dead249', h: 7.31, col: 0.6, up: [0.55, -0.1, 0.95], seat: 2, loop: 3.1, lowTex: 1024,
      bough: [[1.5, 4.31, -0.4, 0.27], [1.75, 4.29, -0.31, 0.24], [2, 4.3, -0.23, 0.26], [2.25, 4.4, -0.1, 0.21], [2.5, 4.46, -0.01, 0.18], [2.75, 4.48, 0.04, 0.2], [3, 4.5, 0.07, 0.16], [3.25, 4.51, 0.1, 0.23], [3.5, 4.44, 0.2, 0.12]] },
  },
  sites: [
    { id: 'road', zone: 'forest', model: 'oak', x: -2.5, z: 37, a: 0, s: 0.96, teach: true },
    { id: 'lakeSW', zone: 'forest', model: 'dead', x: -51, z: 37, a: 1.178, s: 1 },
    { id: 'lakeNW', zone: 'forest', model: 'oak', x: -47, z: 70, a: 5.105, s: 1, find: 'nest' },
    { id: 'lakeE', zone: 'forest', model: 'dead', x: -18, z: 41, a: 2.749, s: 0.96 },
    { id: 'northWest', zone: 'forest', model: 'pine', x: -42, z: 89, a: 3.927, s: 1.14 },
    { id: 'eastRim', zone: 'forest', model: 'pine', x: 50, z: 86, a: 5.498, s: 1.2 },
    { id: 'southEast', zone: 'forest', model: 'pine', x: 27, z: 23, a: 3.927, s: 1.1, find: 'arrow' },
    { id: 'east', zone: 'forest', model: 'dead', x: 36, z: 56, a: 5.105, s: 1.04 },
    { id: 'riverEnd', zone: 'valley', model: 'pine', x: -46, z: 112, a: 2.356, s: 1.2 },
    { id: 'vale', zone: 'valley', model: 'pine', x: 7, z: 141, a: 0.393, s: 1.13 },
    { id: 'valeWater', zone: 'valley', model: 'dead', x: -12, z: 148, a: 1.963, s: 1 },
    { id: 'river', zone: 'valley', model: 'pine', x: -4, z: 174, a: 0.785, s: 1.15 },
    { id: 'shelf', zone: 'valley', model: 'dead', x: 21, z: 207, a: 3.142, s: 1.02, find: 'view' },
    { id: 'pool', zone: 'valley', model: 'pine', x: -11, z: 270, a: 0.785, s: 1.2 },
    { id: 'yuNorth', zone: 'yunosawa', model: 'pine', x: 9, z: 405, a: 1.178, s: 1.2, find: 'view' },
    { id: 'yuWest', zone: 'yunosawa', model: 'dead', x: -11, z: 366, a: 2.356, s: 1 },
    { id: 'yuSouth', zone: 'yunosawa', model: 'pine', x: 26, z: 358, a: 0, s: 1.14 },
    { id: 'yuPool', zone: 'yunosawa', model: 'pine', x: -1, z: 393, a: 0, s: 1.1 },
  ],
  min: 12,
  ground: { flat: 0.5, r: 1.6, clear: 0.95, wet: 0.3, sink: 0.12 },
  seat: { foot: 0.16, tol: 0.22, over: 0.3 },
  hook: { fan: 0.42, el: 0.75, up: 1.3, d: 0.5, side: 0.32, pad: 0.25, bonus: 0.06, sight: 0.4 },
  rappel: { lip: 0.05, foot: 0.55, tip: 0.6 },
  loop: { r: 0.17, long: 1.5, tube: 0.024, strand: 0.55, sway: 0.11, rate: 1.3, far: 130 },
  teach: { near: 11, text: ['太い枝にも T の鉤縄が掛かる', '縄の輪が下がった枝を見上げて、T を押して狙い、離す'] },
  finds: {
    nest: { prompt: '<kbd>F</kbd> 古巣をさぐる', name: '枝の古巣', use: '調べる', items: ['pheasantFeather', 'hareFur'], reach: 1.5, took: ['枝の古巣', '枯れ草の底に、尾羽が一本残っていた'] },
    arrow: { prompt: '<kbd>F</kbd> 樹皮に刺さった物を抜く', name: '古い矢じり', use: '調べる', items: ['oldArrowhead', 'ore'], reach: 1.5, took: ['古い矢じり', '誰かがこの枝から獣を狙ったらしい'] },
    view: { after: 1.2, show: 5,
      greatOak: ['古木の見晴らし', '枝葉の上に出ると、森の広場も湖も見渡せる'],
      shelf: ['高台の枯れ木', '足もとに川、向こうに谷の奥が見える'], yuNorth: ['湯の沢の松', '湯気の立つ池が枝の下に広がる'] },
  },
  aloft: { reach: 2.5 },
  up: { el: 0.3 },
  tall: { el: 0.6, h: 0.012, hmax: 0.2 },
  cam: { near: 1.1, far: 2.6, rate: 7 },
  text: {
    far: ['幹の向こう側からは掛からない', '枝の張り出した側へ回って投げる'],
    up: ['見上げた先には掛からない', '降りるなら縁を向いて、水平か下を狙う'],
  },
  n: { sites: 0, skipped: 0, parts: 0, measured: 0, authored: 0, lowTex: 0, missing: 0, hooks: 0, far: 0, side: 0, rappels: 0, tip: 0, upNo: 0, tall: 0, aloft: 0, noPush: 0, noHit: 0, teach: 0, finds: 0, views: 0, cam: 0 },
};
export const ALOFT249 = { pos: null };
export function aloft249(pos) {
  if (!LIMB249.on || !pos || ALOFT249.pos !== pos) return false;
  LIMB249.n.noPush++;
  return true;
}
export function aloftMiss249(pos, from) {
  if (!LIMB249.on || !pos || ALOFT249.pos !== pos) return false;
  if (from && fin(from.y) && from.y !== 0 && from.y > pos.y - LIMB249.aloft.reach) return false;
  LIMB249.n.noHit++;
  return true;
}
function wx(S, x, z) { return S.x + (x * S.ca - z * S.sa) * S.s; }
function wz(S, x, z) { return S.z + (x * S.sa + z * S.ca) * S.s; }
export function seat249(site, g, tops) {
  const M = site ? LIMB249.models[site.model] : null;
  if (!M || !fin(site.x + site.z + site.a + g)) return null;
  const s = fin(site.s) && site.s > 0.5 && site.s < 1.6 ? site.s : 1, C = LIMB249.seat;
  const S = { id: site.id, zone: site.zone, model: site.model, x: site.x, z: site.z, a: site.a, s, y: g - LIMB249.ground.sink, ca: Math.cos(site.a), sa: Math.sin(site.a),
    ux: Math.cos(site.a), uz: Math.sin(site.a), find: site.find || '', teach: !!site.teach, col: null, up: null, parts: [], seat: null, tip: null, top: NaN, loop: null, measured: 0 };
  S.col = { x: site.x, z: site.z, r: M.col * s };
  S.up = { x: wx(S, M.up[0], M.up[1]), z: wz(S, M.up[0], M.up[1]), r: M.up[2] * s };
  for (let k = 0; k < M.bough.length; k++) {
    const b = M.bough[k], m = tops ? tops[k] : NaN;
    const ok = fin(m) && Math.abs(m - b[1]) <= C.tol;
    if (ok) S.measured++;
    const p = { x: wx(S, b[0], b[2]), z: wz(S, b[0], b[2]), r: Math.max(C.foot, b[3] * s), top: S.y + (ok ? m : b[1]) * s, hw: b[3] * s, k, limb249: S };
    S.parts.push(p);
    if (Math.abs(b[0] - M.seat) < 1e-6) S.seat = p;
  }
  if (!S.seat) S.seat = S.parts[S.parts.length >> 1];
  S.tip = S.parts[S.parts.length - 1];
  S.top = S.seat.top;
  let lb = M.bough[M.bough.length - 1];
  for (const b of M.bough) if (Math.abs(b[0] - M.loop) < Math.abs(lb[0] - M.loop)) lb = b;
  S.loop = { x: wx(S, M.loop, lb[2]), y: S.y + lb[1] * s, z: wz(S, M.loop, lb[2]), hw: lb[3] * s };
  return S;
}
export function siteOk249(site, E) {
  const M = site ? LIMB249.models[site.model] : null, G = LIMB249.ground;
  if (!M || !E || !E.h) return 'ground';
  const g = E.h(site.x, site.z);
  if (!fin(g)) return 'ground';
  if (E.inBounds && !E.inBounds(site.x, site.z)) return 'bounds';
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, x = site.x + Math.cos(a) * G.r, z = site.z + Math.sin(a) * G.r, h = E.h(x, z);
    if (!fin(h) || Math.abs(h - g) > G.flat) return 'slope';
    if (E.water && E.water(x, z) > G.wet) return 'wet';
  }
  const R = M.col * (site.s || 1) + G.clear;
  if (E.cols) for (const c of E.cols) {
    if (!c || !fin(c.x + c.z + c.r) || c.line) continue;
    const m = c.r + R;
    if ((c.x - site.x) * (c.x - site.x) + (c.z - site.z) * (c.z - site.z) < m * m) return 'crowded';
  }
  return '';
}
export function partAt249(list, x, y, z, pad = 0.12, dy = 0.4) {
  if (!list || !fin(x + y + z)) return null;
  let best = null, bd = Infinity;
  for (let i = 0; i < list.length; i++) {
    const S = list[i], dx0 = x - S.seat.x, dz0 = z - S.seat.z;
    if (dx0 * dx0 + dz0 * dz0 > 49) continue;
    for (let k = 0; k < S.parts.length; k++) {
      const p = S.parts[k], dx = x - p.x, dz = z - p.z, d = dx * dx + dz * dz, R = p.r + pad;
      if (d > R * R || Math.abs(y - p.top) > dy) continue;
      if (d < bd) { bd = d; best = p; }
    }
  }
  return best;
}
export function far249(S, x, z, ax, az) {
  if (!S || !fin(x + z + ax + az)) return false;
  const ex = ax - x, ez = az - z, l2 = ex * ex + ez * ez, pad = LIMB249.hook.pad;
  for (let i = 0; i < 2; i++) {
    const c = i ? S.up : S.col;
    const t = l2 > 1e-9 ? Math.max(0, Math.min(1, ((c.x - x) * ex + (c.z - z) * ez) / l2)) : 0;
    const dx = x + ex * t - c.x, dz = z + ez * t - c.z, m = c.r + pad;
    if (dx * dx + dz * dz < m * m) return true;
  }
  return false;
}
export function side249(S, x, z, out) {
  const p = S.seat, lat = -(x - p.x) * S.uz + (z - p.z) * S.ux, sg = lat >= 0 ? 1 : -1, m = p.hw + LIMB249.hook.side;
  out[0] = p.x - S.uz * sg * m; out[1] = p.z + S.ux * sg * m;
  return out;
}
export function limbState249(raw) {
  const st = { t: [], v: [], s: !!(raw && raw.s) };
  const ids = [...LIMB249.sites.map((s) => s.id), 'greatOak'];
  if (raw && typeof raw === 'object') for (const k of ['t', 'v']) if (Array.isArray(raw[k])) for (const id of raw[k]) if (typeof id === 'string' && ids.includes(id) && !st[k].includes(id)) st[k].push(id);
  return st;
}
export function limbSave249(st) {
  const s = limbState249(st);
  return s.t.length || s.v.length || s.s ? { ...(s.t.length ? { t: s.t } : {}), ...(s.v.length ? { v: s.v } : {}), ...(s.s ? { s: 1 } : {}) } : null;
}
export function findOf249(S, st) {
  if (!LIMB249.on || !S || !S.find || S.find === 'view') return null;
  if (st && st.t && st.t.includes(S.id)) return null;
  return LIMB249.finds[S.find] || null;
}
export function findItem249(F, has) { if (F && F.items) for (const id of F.items) if (has(id)) return id; return ''; }
export function viewOf249(S, st, since) {
  const V = LIMB249.finds.view;
  if (!LIMB249.on || !S || S.find !== 'view' || !V[S.id] || !st || !st.v || st.v.includes(S.id) || !(since >= V.after)) return null;
  st.v.push(S.id); LIMB249.n.views++;
  return V[S.id];
}
export function camChest249(d, pw) {
  const C = LIMB249.cam;
  if (!LIMB249.on || !fin(d + pw) || !(pw > 1e-3)) return 0;
  return Math.max(0, Math.min(1, (C.far - d) / (C.far - C.near))) * Math.min(1, pw * 1.5);
}
export function readout249() { return { on: LIMB249.on, n: { ...LIMB249.n } }; }
