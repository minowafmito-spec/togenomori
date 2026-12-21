import { FIGHT232 } from './quest232-data.js';
const Q = typeof location !== 'undefined' ? location.search : '';
export const QAFIX235 = {
  on: !/[?&]qafix235=0\b/.test(Q),
  first: { leaveR: 30, avoid: ['serpent', 'makami', 'bear0'], pen: 6, critAt: [-4, 72], critR: 42 },
  stagOcc: { front: 1.5, back: 1.4, r: 1.0, top: 2.3, pad: 0.35, lift: 0.9, minD: 2.4, idle: 0.6, steps: 8, swingMax: 2.8, swingRate: 2.4, swingEase: 4, clearMin: 3 },
  rockLift: { minClear: 1.6, pinT: 0.6, rate: 1.6, down: 0.8, maxUp: 1.6 },
  steel: { skySat: 0.25, envSat: 0.45 },
  yamadori: { flushAt: 1.0, runFlush: 9, hurry: 1.1, hemmedFlush: false },
};
const fin = (v) => Number.isFinite(v);
const FH = { hold: false, rel: false, sx: NaN, sz: NaN };
export function tickFirstHunt235(kills, awaitReturn, lootLeft, hx, hz, bx, bz, boarDead) {
  if (!QAFIX235.on) { FH.hold = false; return false; }
  const k = fin(kills) ? kills : 0;
  if (k <= 0) { FH.rel = false; FH.sx = NaN; FH.sz = NaN; FH.hold = true; return true; }
  if (k > 1 || !awaitReturn || FH.rel) { FH.hold = false; return false; }
  if (!fin(FH.sx) || !fin(FH.sz)) {
    if (boarDead && fin(bx) && fin(bz)) { FH.sx = bx; FH.sz = bz; }
    else if (fin(hx) && fin(hz)) { FH.sx = hx; FH.sz = hz; }
  }
  if (!lootLeft && fin(FH.sx) && fin(hx) && fin(hz) && Math.hypot(hx - FH.sx, hz - FH.sz) > QAFIX235.first.leaveR) FH.rel = true;
  FH.hold = !FH.rel;
  return FH.hold;
}
export function firstHeld235() { return QAFIX235.on && FH.hold; }
export function firstState235() { return { hold: FH.hold, rel: FH.rel, sx: FH.sx, sz: FH.sz }; }
export function resetFirst235() { FH.hold = false; FH.rel = false; FH.sx = NaN; FH.sz = NaN; }
export function critHold235(x, z, hurt) {
  if (!QAFIX235.on || !FH.hold || hurt || !fin(x) || !fin(z)) return false;
  const F = QAFIX235.first;
  return Math.hypot(x - F.critAt[0], z - F.critAt[1]) < F.critR;
}
const AVOID = FIGHT232.filter((f) => QAFIX235.first.avoid.includes(f.id));
export function refugePenalty235(x, z) {
  if (!QAFIX235.on || !FH.hold || !fin(x) || !fin(z)) return 0;
  for (const f of AVOID) if (Math.hypot(x - f.at[0], z - f.at[1]) < f.r) return QAFIX235.first.pen;
  return 0;
}
export function avoidAt235(x, z) {
  for (const f of AVOID) if (Math.hypot(x - f.at[0], z - f.at[1]) < f.r) return f.id;
  return '';
}
function inCap235(x, z, ax, az, ex, ez, ee, r) {
  let u = ee > 1e-8 ? ((x - ax) * ex + (z - az) * ez) / ee : 0;
  u = u < 0 ? 0 : u > 1 ? 1 : u;
  const qx = ax + ex * u - x, qz = az + ez * u - z;
  return qx * qx + qz * qz < r * r;
}
export function capsuleOnLine235(px, py, pz, dx, dz, rise, maxLen, ax, az, bx, bz, r, y0, y1, pad = 0) {
  if (!(maxLen > 0) || !(r > 0) || !fin(px + py + pz + dx + dz + rise + maxLen + ax + az + bx + bz + r + y0 + y1 + pad)) return maxLen;
  const N = 32, st = maxLen / N, rp = r + Math.max(0, pad);
  const ex = bx - ax, ez = bz - az, ee = ex * ex + ez * ez;
  const yIn0 = py > y0 && py < y1;
  if (yIn0 && inCap235(px, pz, ax, az, ex, ez, ee, r)) return maxLen;
  let wasPad = yIn0 && inCap235(px, pz, ax, az, ex, ez, ee, rp);
  for (let i = 1; i <= N; i++) {
    const t = st * i, x = px + dx * t, z = pz + dz * t, y = py + rise * t, yIn = y > y0 && y < y1;
    const inPad = yIn && inCap235(x, z, ax, az, ex, ez, ee, rp);
    if ((inPad && !wasPad) || (yIn && inCap235(x, z, ax, az, ex, ez, ee, r))) return Math.max(0, t - st * 0.5);
    wasPad = inPad;
  }
  return maxLen;
}
export function rockLift235(s, dl, dt, pinned) {
  const R = QAFIX235.rockLift;
  if (!s) return 0;
  if (!fin(s.x)) s.x = 0;
  if (!fin(s.t)) s.t = 0;
  const step = fin(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
  const low = QAFIX235.on && !!pinned && fin(dl) && dl < R.minClear;
  s.t = low ? s.t + step : 0;
  const goal = low && s.t >= R.pinT ? Math.min(R.maxUp, R.minClear - dl + 0.6) : 0;
  if (goal > s.x) s.x = Math.min(goal, s.x + R.rate * step);
  else s.x = Math.max(goal, s.x - R.down * step);
  if (!fin(s.x) || s.x < 0) s.x = 0;
  return s.x;
}
export const TRAVELLER235 = [
  'ああ、すまない。イノシシに追われて、足をくじいてな。少し休めば歩ける。',
  '峠を越えて、谷の向こうの里へ塩を運ぶところだった。荷は藪に放り出してきた。',
  'このところ森の獣は気が荒い。道を外れるなら、背中に気をつけな。',
  'そういえば、森の外れのあちこちに、色あせた赤い布が結んであった。誰が結んだんだろうな。',
  '引き止めて悪かった。暗くなる前に、こっちも里へ下りるよ。',
];
export function yamadoriFlush235(sd, run, hemmed, flushAt, runFlush) {
  if (!fin(sd)) return false;
  const Y = QAFIX235.yamadori;
  if (!QAFIX235.on) return sd < flushAt || (!!run && sd < runFlush) || !!hemmed;
  return sd < Y.flushAt || (!!run && sd < Y.runFlush) || (!!hemmed && Y.hemmedFlush);
}
export const yamadoriHurry235 = (own) => (QAFIX235.on ? QAFIX235.yamadori.hurry : own);
