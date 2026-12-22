const Q238 = typeof location !== 'undefined' ? location.search : '';
const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export const SWIM238 = {
  on: !/[?&]swim238=0\b/.test(Q238),
  enter: 0.9, leave: 0.78,
  speed: 1.6, fast: 2.4, tired: 1.05,
  turn: 4.2,
  accel: 2.4,
  drain: 16,
  regen: 9,
  tiredUntil: 30,
  surge: { cost: 14, speed: 1.4, cd: 0.8 },
  hz: { slow: 0.55, normal: 0.95, fast: 1.35, tired: 0.62, tread: 0.7 },
  climbMax: 1.2,
  dropMax: 1.6,
  climbT: 0.45,
  shoulder: -0.04,
  bob: 0.035,
  hitT: 0.4,
  cam: { dist: 0.84, over: 0.32, rate: 3 },
  wet: { t: 14, dark: 0.3 },
  live: false,
  mode: 'walk', depth: 0, surface: 0, speedNow: 0, stamina: 100, tired: false,
  n: { enters: 0, leaves: 0, climbs: 0, strokes: 0, surges: 0, hits: 0, drops: 0 },
};
export function swimMode238(prev, depth, on = SWIM238.on) {
  const d = fin(depth, 0);
  if (on && (d > SWIM238.enter || (prev === 'swim' && d >= SWIM238.leave))) return 'swim';
  return d > 0.04 ? 'wade' : 'walk';
}
export function swimSpeed238(fast, tired) {
  const S = SWIM238;
  return tired ? S.tired : fast ? S.fast : S.speed;
}
const ST238 = { st: 0, tired: false };
export function swimStamina238(st, max, fast, tired, dt, out = ST238) {
  const S = SWIM238;
  let s = fin(st, 0), t = !!tired;
  const d = Math.max(0, fin(dt, 0));
  if (fast && !t) s -= S.drain * d;
  if (s <= 0.5) { s = Math.max(0, s); t = true; }
  if (t && s >= S.tiredUntil) t = false;
  out.st = Math.max(0, Math.min(fin(max, 100), s)); out.tired = t;
  return out;
}
export function swimHz238(k, fast, tired) {
  const H = SWIM238.hz;
  if (tired) return H.tired;
  const kk = Math.max(0, Math.min(1.6, fin(k, 0)));
  if (kk < 0.15) return H.tread;
  return fast ? H.fast : H.slow + (H.normal - H.slow) * Math.min(1, kk);
}
export const swimPull238 = (p) => 0.5 - 0.5 * Math.cos(2 * Math.PI * fin(p, 0));
export function swimStepOk238(depthA, surfA, gB, depthB) {
  const S = SWIM238;
  if (!S.on || !Number.isFinite(depthA + surfA + gB + depthB)) return false;
  if (!(depthA > S.leave - 0.2)) return false;
  return depthB > 0.3 || gB - surfA <= S.climbMax;
}
export function swimDropOk238(gA, depthB, surfB) {
  const S = SWIM238;
  if (!S.on || !Number.isFinite(gA + depthB + surfB)) return false;
  return depthB > S.enter && gA - surfB <= S.dropMax;
}
export function swimPose238(P, p, k, depth, tired = 0, hit = 0) {
  const u = fin(p, 0) - Math.floor(fin(p, 0)), kk = Math.max(0, Math.min(1, fin(k, 0)));
  const ti = Math.max(0, Math.min(1, fin(tired, 0))), hi = Math.max(0, Math.min(1, fin(hit, 0)));
  const TAU = 2 * Math.PI, s1 = Math.sin(TAU * u), s2 = Math.sin(TAU * 2 * u + 0.6);
  const tread = 1.0 - 0.45 * sstep(0.95, 1.6, fin(depth, 1));
  const lie = 0.98 - 0.12 * ti;
  const pitch = tread + (lie - tread) * kk;
  P.hipsY = 0; P.hipsZ = 0; P.hipTwist = 0; P.heel = 0;
  P.hipsRX = pitch;
  P.hipsRY = 0.08 * s1 * kk;
  P.torsoX = 0.1 + 0.05 * s1 - 0.25 * hi;
  P.torsoY = -0.16 * s1 * kk;
  P.torsoZ = 0.12 * s1 * kk;
  P.headX = Math.max(-1.15, -(pitch + P.torsoX) + 0.3 + 0.1 * ti + 0.2 * hi);
  P.headY = 0.12 * s1 * kk;
  const pullEnd = 0.5, reach = -2.75 + 0.3 * ti, hip = -0.35;
  let ax, az;
  if (u < pullEnd) { const e = sstep(0, 1, u / pullEnd); ax = reach + (hip - reach) * e; az = -0.12 * Math.sin(Math.PI * e); }
  else { const e = sstep(0, 1, (u - pullEnd) / (1 - pullEnd)); ax = hip + (reach + 2 * Math.PI - hip) * e; az = -0.75 * Math.sin(Math.PI * e); }
  const sx = -1.1 + 0.35 * s1, sz = -0.25 - 0.2 * s1;
  const dA = Math.atan2(Math.sin(ax - sx), Math.cos(ax - sx));
  P.armLX = Math.atan2(Math.sin(sx + dA * kk), Math.cos(sx + dA * kk));
  P.armLZ = sz + (az - sz) * kk;
  P.armRX = -0.12 + 0.1 * s1 * kk - 0.3 * hi;
  P.armRZ = 0.28;
  P.handRX = 1.45;
  P.handRY = 0;
  const kick = (0.32 + 0.12 * ti) * (0.6 + 0.4 * kk);
  P.legLX = -0.12 + kick * s2;
  P.legRX = -0.12 - kick * s2;
  P.legLZ = -0.05 - 0.06 * (1 - kk);
  P.legRZ = 0.05 + 0.06 * (1 - kk);
  for (const key in P) if (!Number.isFinite(P[key])) P[key] = 0;
  return P;
}
export function swimRootY238(W, hipsRestY, shoulderY, hipsY, pitch, bob = 0) {
  const lift = fin(hipsRestY, 0.92) + fin(hipsY, 0) + (fin(shoulderY, 1.45) - fin(hipsRestY, 0.92)) * Math.cos(fin(pitch, 1.2));
  const y = W - SWIM238.shoulder - lift + fin(bob, 0);
  return Number.isFinite(y) ? y : NaN;
}
export function swimInfo238() {
  const S = SWIM238;
  return { on: S.on, mode: S.mode, depth: +fin(S.depth).toFixed(3), surface: +fin(S.surface).toFixed(3), speed: +fin(S.speedNow).toFixed(2),
    stamina: +fin(S.stamina).toFixed(1), tired: S.tired, live: S.live, n: { ...S.n } };
}
