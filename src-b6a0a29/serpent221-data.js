const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const SERPENT221 = {
  on: !(Q && Q.get('serpent221') === '0'),
  name: '大蛇',
  len: 16, bones: 33, ringsHi: 150, ringsLo: 96, radialHi: 16, radialLo: 10,
  girth: 1.35,
  radius: [[0, 0.25], [0.12, 0.275], [0.35, 0.3], [0.6, 0.275], [0.8, 0.18], [0.93, 0.085], [1, 0.025]],
  bulge: { at: 0.42, w: 0.07, k: 0.42 },
  hp: 2400,
  rageAt: 0.4,
  rage: { tell: 0.75, rec: 0.8, dmg: 1.15, speed: 1.2 },
  lair: 1.15, uMax: 1.8, uBask: 1.28, uLurk: [0.25, 0.6],
  wakeR: 10,
  noticeR: 20, engageR: 11,
  giveUp: { r: 30, t: 7 },
  keepHurt: 0.15,
  speed: { slither: 2.3, swim: 3.0, under: 5.2, lurk: 1.1, turn: 1.7, turnFight: 2.6, ease: 5 },
  wave: { len: 4.6, amp: 0.32 },
  near: 6.2,
  think: [1.0, 1.8],
  staggerAt: 360, flinch: 1.0,
  mul: { head: 1, neck: 0.9, body: 0.7, tail: 0.6 },
  strike: { tell: 1.0, reach: 7.0, lunge: 2.6, dur: 0.34, hitR: 1.35, dmg: 30, rec: 1.7, cd: [0.5, 1.2] },
  sweep: { tell: 0.9, wind: 1.0, arc: 2.5, dur: 0.5, r0: 1.4, dmg: 22, rec: 1.25, cd: [6, 9], pivot: 0.45 },
  grab: { whiffR: 4.2, tell: 0.5, rageTell: 0.38, lunge: 0.32, reach: 1.25, bites: [0.7, 1.4], bite: 8, crush: 2.2, crushDmg: 22, miss: 1.4, escape: 1.5, turns: 2.0, coil: 16 },
  dive: { dive: 1.1, maxT: 3.4, tell: 0.9, lock: 0.3, reach: 4.5, r: 2.3, dmg: 28, rec: 1.6, cd: [14, 20], nearWater: 9 },
  choose: { close: 3.0, far: 9.0 },
  threat: { dur: 2.2 },
  death: { drops: 2.4 },
  drop: { r: [1.8, 2.8], spread: 0.6 },
  bar: 45, camR: 30, lockR: 40,
  signs: { shed: [0.62, 1.22, 2.3, 5.2], swath: { u0: 0.82, u1: 1.55, w: 0.85 }, seeR: { shed: 4.5, swath: 5 }, lineT: 7 },
};
export const SERPENT_IDS = ['orochiScale', 'orochiFang', 'orochiShed'];
export const SERPENT_BLADE = 'uwabami';
export const hiddenSerpent221 = (id) => !SERPENT221.on && (id === SERPENT_BLADE || SERPENT_IDS.includes(id));
export const SERPENT_ICONS = {
  orochiScale: '<svg viewBox="0 0 40 40"><path d="M20 4 Q33 12 31 25 Q27 35 20 37 Q13 35 9 25 Q7 12 20 4 Z" fill="#6f6a3c" stroke="#24210f" stroke-width="2"/><path d="M20 7 L20 34" stroke="#a49b5c" stroke-width="1.6"/><path d="M13 22 Q20 18 27 22 M12 28 Q20 24 28 28" fill="none" stroke="#3e3a1c" stroke-width="1.2"/></svg>',
  orochiFang: '<svg viewBox="0 0 40 40"><path d="M11 6 Q22 3 27 6 Q31 22 21 36 Q18 37 18 34 Q22 20 11 6 Z" fill="#efe6cc" stroke="#4a4232" stroke-width="2"/><path d="M14 8 Q23 9 26 8" stroke="#a8977a" stroke-width="1.4" fill="none"/><path d="M22 28 Q25 21 24 14" stroke="#c9b894" stroke-width="1.1" fill="none"/></svg>',
  orochiShed: '<svg viewBox="0 0 40 40"><path d="M6 28 Q6 14 18 13 Q31 12 31 21 Q31 28 22 28 Q15 28 16 22 Q17 18 22 19" fill="none" stroke="#d9d3bd" stroke-width="6" stroke-linecap="round"/><path d="M6 28 Q6 14 18 13 Q31 12 31 21 Q31 28 22 28 Q15 28 16 22 Q17 18 22 19" fill="none" stroke="#7d7660" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M6 28 L4 34" stroke="#d9d3bd" stroke-width="4" stroke-linecap="round"/></svg>',
};
export const SERPENT_SOURCE = {
  orochiScale: '森の湖に棲む大蛇を倒すと落とす',
  orochiFang: '森の湖の大蛇を倒すと落とす（頭へのとどめでもう一本）',
  orochiShed: '湖の北西の岸に落ちている大蛇の抜け殻から剥がせる。はじめて大蛇を倒したときにも',
};
export function radiusAt221(t, R = SERPENT221.radius) {
  if (!Number.isFinite(t)) return R[0][1];
  if (t <= R[0][0]) return R[0][1];
  for (let i = 1; i < R.length; i++) {
    if (t <= R[i][0]) {
      const [t0, r0] = R[i - 1], [t1, r1] = R[i], u = (t - t0) / (t1 - t0), s = u * u * (3 - 2 * u);
      return r0 + (r1 - r0) * s;
    }
  }
  return R[R.length - 1][1];
}
export function bulgeAt221(t, on = true, B = SERPENT221.bulge) {
  if (!on || !Number.isFinite(t)) return 1;
  const x = (t - B.at) / B.w;
  return 1 + B.k * Math.exp(-x * x);
}
export function rollSerpentDrops(first, opt = {}, rand = Math.random) {
  const out = first ? ['orochiFang', 'orochiFang', 'orochiScale', 'orochiScale', 'orochiScale', 'orochiShed'] : ['orochiFang', 'orochiScale', 'orochiScale'];
  if (!first && rand() < 0.5) out.push('orochiScale');
  if (!first && rand() < 0.3) out.push('orochiShed');
  if (opt && opt.head) out.push('orochiFang');
  return out;
}
export function drainHeal221(charge, hp, maxHp, drain = { min: 2, max: 8 }) {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || !(maxHp > 0) || !(hp > 0) || !drain) return 0;
  const c = Number.isFinite(charge) ? Math.max(0, Math.min(1, charge)) : 0;
  const want = Math.round(drain.min + (drain.max - drain.min) * c);
  return Math.max(0, Math.min(want, maxHp - hp));
}
export function neckCurve221(n, coil, raise, out = []) {
  const c = Number.isFinite(coil) ? Math.max(0, Math.min(1, coil)) : 0, r = Number.isFinite(raise) ? Math.max(0, Math.min(1.4, raise)) : 0;
  for (let i = 0; i <= n; i++) {
    const u = n > 0 ? (n - i) / n : 1;
    const yaw = c * 1.25 * Math.sin(u * Math.PI * 1.6) * (1 - 0.35 * u);
    const pitch = r * (0.15 + 0.95 * u * u * (3 - 2 * u)) - c * 0.35 * u * (1 - u);
    out[i * 2] = yaw; out[i * 2 + 1] = pitch;
  }
  return out;
}
export const HINT221 = {
  angler: {
    before: ['森の湖には近づかんほうがええ。夕暮れに、岸の葦が一筋なぎ倒されとった',
      '水の中を、丸太みたいなもんが泳いどった。鹿を一頭、丸呑みにしたやつの腹がふくれとるのを見たんじゃ',
      '鎌首を引いてS字に構えたら飛んでくる。尾を鳴らしたら薙ぎ払いじゃ。水面が泡立ったら、そこから出てくる'],
    after: ['湖の大蛇を……おぬしが？ 抜け殻の鱗で鉈を打てば、斬るたびに力を呑むと聞く'],
  },
  gatherer: {
    before: ['この先の踏み跡を東へ行くと森の湖じゃ。北西の岸に、人の背丈の何倍もある抜け殻が落ちとった。大蛇じゃよ、湖の主の'],
    after: ['湖の主が倒れたとな？ 今夜は葦がざわつかんじゃろう'],
  },
};
