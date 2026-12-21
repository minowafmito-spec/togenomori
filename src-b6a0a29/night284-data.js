const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const flag = (k) => { try { return typeof location === 'undefined' || new URLSearchParams(location.search).get(k) !== '0'; } catch (e) { return true; } };
export const NIGHT284 = {
  on: flag('night284'),
  lunge: { lock: 0.35, past: 0.8, rec: 1.6 },
  claw: { rec: 0.8 },
  burrow: { rec: 1.7 },
  aim: { past: 3, cone: 1.2 },
};
export function leapLocked284(t, tellT, L = NIGHT284.lunge) { return fin(t) >= fin(tellT) - L.lock; }
export function leapPlan284(bx, bz, hx, hz, maxDist, past = NIGHT284.lunge.past) {
  const dx = fin(hx) - fin(bx), dz = fin(hz) - fin(bz), l = Math.max(0.1, Math.hypot(dx, dz));
  return { lx: dx / l, lz: dz / l, dist: Math.min(fin(maxDist, 6), l + past) };
}
export function leapStep284(t, dt, T) { return Math.max(0, Math.min(fin(dt), fin(T) - (fin(t) - fin(dt)))); }
export function sweptHit284(ax, az, bx, bz, px, pz, r) {
  const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez;
  const t = l2 > 1e-9 ? Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / l2)) : 0;
  return Math.hypot(px - (ax + ex * t), pz - (az + ez * t)) < r;
}
export function opening284(state, B279) {
  const N = NIGHT284;
  if (!N.on) return state === 'rec' ? B279.lunge.rec : state === 'crec' ? B279.claw.rec : B279.burrow.rec;
  return state === 'rec' ? N.lunge.rec : state === 'crec' ? N.claw.rec : N.burrow.rec;
}
export function aims284(state, dist, reach, ang = 0, A = NIGHT284.aim) {
  if (state === 'off' || state === 'dying' || state === 'dead' || state === 'under' || state === 'tellU') return false;
  return fin(dist, 99) <= fin(reach, 2.3) + A.past && Math.abs(fin(ang, 9)) <= A.cone;
}
export function fight284() { return { on: false, t: 0, tried: 0, landed: 0, dmg: 0, hits: [], taken: 0, blows: 0, leaps: 0, claws: 0, bursts: 0, dodged: 0, done: false }; }
export function fightLine284(F) {
  const avg = F.landed ? Math.round(F.dmg / F.landed) : 0;
  return `night284 fight ${fin(F.t).toFixed(1)} s cuts ${F.landed}/${F.tried} (avg ${avg}) taken ${F.taken} in ${F.blows} leaps ${F.leaps} claws ${F.claws} bursts ${F.bursts}`;
}
export const SCORE284 = [
  ['夜に出る', 90, 90], ['夜の見え方', 88, 88], ['松明を作る・持つ', 84, 89], ['灯の明かり', 86, 88], ['灯と見つかり方', 88, 88],
  ['予兆を読む', 87, 87], ['回避と隙', 72, 90], ['命中の手応え', 86, 89], ['倒れ方', 86, 86], ['素材と装備', 86, 87],
  ['夜の音', 88, 88], ['獣の見た目', 85, 85], ['保存', 86, 87], ['描画', 82, 90], ['切り替え', 87, 88],
];
