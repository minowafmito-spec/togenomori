import { BOW277 } from './bow277-data.js';
const Q278 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const BOW278 = {
  on: BOW277.on && !/[?&]bow278=0\b/.test(Q278),
  gait: {
    walk: 0.5, swap: 1.35, walkRate: [0.6, 1.5], runRate: [0.55, 2.2],
    stag: { walkV: 0.37, runV: 2.86, boundV: 2.75 },
    hind: { walkV: 0.35, runV: 2.54, boundV: 2.46 },
  },
  herd: { more: 1, hind: { file: 'deer278', scale: 0.96, drop: ['deerHide'] } },
  fern: { tall: 0.5, lane: 1.3, lean: 1.05, sy: 0.75, edge: 2.0, frond: 6, size: [0.2, 0.32], chest: [0.35, 0.7], minH: 0.25 },
};
export const isHind278 = (slot) => fin(slot, 0) > 0;
export const herdCount278 = (n, H = BOW278.herd) => Math.max(1, Math.round(fin(n, 1))) + (fin(n, 1) > 1 ? H.more : 0);
export function hindHide278(c, bounds, blocked) {
  const { x, z } = c, near = bounds.maxZ - 1.5, far = bounds.maxZ + 1.05;
  if (z <= near || z > bounds.maxZ + 1 || x < bounds.minX + 1.5 || x > bounds.maxX - 1.5) return c;
  let best = c, dist = Infinity;
  for (const edge of [near, far]) {
    const dir = edge === near ? -1 : 1;
    for (let i = 0; i <= 5; i++) {
      const pz = edge + dir * i * 0.2;
      if (Math.abs(pz - z) >= dist) break;
      for (let j = -5; j <= 5; j++) {
        const px = x + j * 0.2, d = Math.hypot(px - x, pz - z);
        if (d >= dist || px < bounds.minX + 1.5 || px > bounds.maxX - 1.5 || blocked(px, pz, 0.61)) continue;
        best = { x: px, z: pz };
        dist = d;
      }
    }
  }
  return best;
}
export function clipFor278(state, speed, scale = 1, alive = true, sex = 'stag', boundT = 0.5, G = BOW278.gait, dur = { bound: 0.667 }) {
  if (!alive) return { name: BOW277.deer.death, rate: 1 };
  const v = Math.max(0, fin(speed)), s = Math.max(0.2, fin(scale, 1)), M = G[sex] || G.stag;
  if (state === 'bound') return { name: 'bound', rate: clamp(fin(dur.bound, 0.667) / Math.max(0.2, fin(boundT, 0.5)), 0.8, 2.2) };
  if (v > G.swap) return { name: 'run', rate: clamp(v / (M.runV * s), G.runRate[0], G.runRate[1]) };
  if (v > BOW277.deer.walkAt) return { name: 'walk', rate: clamp(v / (M.walkV * s), G.walkRate[0], G.walkRate[1]) };
  if (state === 'graze') return { name: 'graze', rate: 1 };
  if (state === 'alert' || state === 'stamp') return { name: 'alert', rate: 1 };
  if (state === 'hurt') return { name: 'alert', rate: 1.4 };
  return { name: 'idle', rate: 1 };
}
export const slip278 = (v, cv, rate) => Math.abs(fin(v) - fin(cv) * fin(rate));
export const fernLane278 = (h, dd, F = BOW278.fern) => fin(h) > F.tall && fin(dd, 99) <= F.lane;
export const fernLaid278 = (F = BOW278.fern) => ({ lean: F.lean, sy: F.sy, top: F.sy * Math.cos(F.lean) });
export function frondSpots278(x, z, yaw, r, F = BOW278.fern) {
  const out = [], sx = Math.sin(fin(yaw)), cz = Math.cos(fin(yaw));
  const n = Math.min(F.frond, Math.floor((r && r.length ? r.length : 0) / 2));
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? -1 : 1, a = clamp(fin(r[i * 2], 0.5), 0, 1), b = clamp(fin(r[i * 2 + 1], 0.5), 0, 1);
    const off = F.lane * 0.7 + a * (F.edge - F.lane * 0.7), along = (b - 0.5) * 1.2;
    out.push([x + cz * off * side + sx * along, z - sx * off * side + cz * along]);
  }
  return out;
}
