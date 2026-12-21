const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
export const MOVE239 = {
  on: !/[?&]move239=0\b/.test(Q),
  cam: { pitch: 0.12, back: 0.3, dist: 0.66, off: 0.7 },
  wall: { again: 20, more: 0.25, touch: 0.9, deep: [1.6, 2.4], slow: 1.5, title: 'この岩壁は高すぎて登れない', sub: '登れるのは渓谷の中の岩や段差' },
  walkRein: 0.5,
  horse: {
    max: 2048, water: 0.72, slope: 0.95,
    arenas: [[0, 60, 12], [-47.5, 84.5, 16], [39, 70, 16], [29.5, 111.8, 17], [27, 208, 13], [-7, 210, 12], [0, 272, 23], [8, 392, 16]],
  },
  back: { pos: [0.2, 0.5, -0.2], rot: [0, 0, 2.55], after: 0.3, armR: [-0.9, -0.3] },
  fair: { window: 10, grace: 1.2, flinch: 0.45, invuln: 0.7, title: '何かに狙われている', sub: '馬が怯えた　次の一撃は当たる' },
  n: { holds: 0, wallHints: 0, walkToggles: 0, horseSaves: 0, horseLoads: 0, horseHome: 0, backs: 0, spared: 0, flinches: 0, throws: 0, warns: 0 },
  last: { blow: '', horse: '' },
};
export function airHold239(h) {
  if (!MOVE239.on || !h) return false;
  const V = h.v238;
  if (!V) return false;
  const ph = V.phase;
  const hold = !!V.air || (h.state === 'vert' && (ph === 'air' || ph === 'prep' || ph === 'mantle' || ph === 'vault' || ph === 'climb')) || h.state === 'rope241';
  if (hold) MOVE239.n.holds++;
  return hold;
}
export function wallState239() { return { t: 0, cool: 0, touch: 0, px: 0, pz: 0 }; }
export function wallTick239(W, dt) {
  if (!W) return;
  const d = fin(dt) && dt > 0 ? dt : 0;
  W.cool = fin(W.cool) ? Math.max(0, W.cool - d) : 0;
  W.touch = fin(W.touch) ? Math.max(0, W.touch - d) : 0;
}
export function wallPress239(W, pressing, dt, need) {
  if (!W) return false;
  const d = fin(dt) && dt > 0 ? dt : 0;
  if (!fin(W.t)) W.t = 0;
  if (!MOVE239.on || !pressing) { W.t = 0; return false; }
  W.t += d;
  if (W.t < (fin(need) ? need : 0.35) || W.cool > 0) return false;
  W.t = 0; W.cool = MOVE239.wall.again; W.touch = MOVE239.wall.touch;
  MOVE239.n.wallHints++;
  return true;
}
export function wallTouch239(W) {
  if (!W || !(W.touch > 0)) return 0;
  const u = 1 - W.touch / MOVE239.wall.touch;
  const k = Math.sin(Math.PI * Math.max(0, Math.min(1, u)));
  return fin(k) ? Math.max(0, k) : 0;
}
export function rideRein239(mx, my, walk, out) {
  const o = out || { x: 0, y: 0 };
  let x = fin(mx) ? mx : 0, y = fin(my) ? my : 0;
  if (MOVE239.on && walk) {
    const l = Math.hypot(x, y);
    if (l > MOVE239.walkRein) { x *= MOVE239.walkRein / l; y *= MOVE239.walkRein / l; }
  }
  o.x = x; o.y = y;
  return o;
}
export function cleanHorse239(src) {
  if (src === null || typeof src !== 'object' || Array.isArray(src)) return null;
  const x = Number(src.x), z = Number(src.z);
  let yaw = Number(src.yaw);
  const M = MOVE239.horse.max;
  if (!fin(x) || !fin(z) || Math.abs(x) > M || Math.abs(z) > M) return null;
  if (!fin(yaw)) yaw = 0;
  yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, yaw: Math.round(yaw * 1000) / 1000 };
}
export function inArena239(x, z) {
  for (const a of MOVE239.horse.arenas) if (Math.hypot(x - a[0], z - a[1]) < a[2]) return true;
  return false;
}
export function horseSpot239(saved, env) {
  const L = MOVE239.last, H = MOVE239.horse, e = env || {};
  if (!MOVE239.on) { L.horse = 'off'; return null; }
  const s = cleanHorse239(saved);
  if (!s) { L.horse = 'none'; return null; }
  let why = 'saved';
  if (inArena239(s.x, s.z)) why = 'arena';
  else if (e.inBounds && !e.inBounds(s.x, s.z)) why = 'bounds';
  else if (e.water && e.water(s.x, s.z) > H.water) why = 'water';
  else if (e.free && !e.free(s.x, s.z)) why = 'blocked';
  else if (e.ground) {
    const g = e.ground(s.x, s.z), d = 0.8;
    if (!fin(g)) why = 'slope';
    else for (let k = 0; k < 4; k++) {
      const gx = e.ground(s.x + (k === 0 ? d : k === 1 ? -d : 0), s.z + (k === 2 ? d : k === 3 ? -d : 0));
      if (!fin(gx) || Math.abs(gx - g) > H.slope * d + 0.05) { why = 'slope'; break; }
    }
  }
  L.horse = why;
  if (why !== 'saved') { MOVE239.n.horseHome++; return null; }
  MOVE239.n.horseLoads++;
  return s;
}
export function fairState239() { return { warn: 0, grace: 0, flinch: 0, ask: false }; }
export function fairTick239(F, dt) {
  if (!F) return;
  const d = fin(dt) && dt > 0 ? dt : 0;
  F.warn = fin(F.warn) ? Math.max(0, F.warn - d) : 0;
  F.grace = fin(F.grace) ? Math.max(0, F.grace - d) : 0;
  F.flinch = fin(F.flinch) ? Math.max(0, F.flinch - d) : 0;
}
export function fairWarn239(F) {
  if (!F || !MOVE239.on) return;
  if (!(F.warn > 0)) MOVE239.n.warns++;
  F.warn = MOVE239.fair.window;
}
export function rideBlow239(F, dmg, heavy, hp) {
  const N = MOVE239.n, L = MOVE239.last;
  if (!MOVE239.on || !F) { L.blow = 'old'; return 'old'; }
  if (F.grace > 0 || !(F.warn > 0)) {
    if (!(F.grace > 0)) { F.grace = MOVE239.fair.grace; F.ask = true; }
    F.warn = MOVE239.fair.window;
    N.spared++; L.blow = 'spare';
    return 'spare';
  }
  const kill = fin(dmg) && fin(hp) && hp - dmg <= 0;
  if (!heavy && !kill) { F.flinch = MOVE239.fair.flinch; N.flinches++; L.blow = 'flinch'; return 'flinch'; }
  N.throws++; L.blow = 'throw';
  return 'throw';
}
export function info239() {
  return { on: MOVE239.on, n: { ...MOVE239.n }, last: { ...MOVE239.last } };
}
