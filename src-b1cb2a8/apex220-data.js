const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const APEX220 = {
  on: !(Q && Q.get('apex220') === '0'),
  name: '大口真神',
  hollow: { x: -44, z: 79, r: 10.5, clearR: 13.5, ringR: [14.2, 17.5], gap: 2.35, gapW: 0.5 },
  bed: [-47.5, 84.5],
  shrine: [-49.6, 87.8],
  scale: 3.25,
  hp: 2600,
  rageAt: 0.4,
  rage: { tell: 0.72, rec: 0.78, speed: 1.15, dmg: 1.12 },
  engageR: 13,
  noticeR: 22,
  giveUp: { r: 26, t: 7 },
  keepHurt: 0.15,
  speed: { walk: 1.6, stalk: 2.2, run: 7.5, turn: 2.8, turnFight: 3.6, ease: 9 },
  near: 4.2,
  think: [1.5, 2.3],
  staggerAt: 340, flinch: 0.95,
  mul: { back: 0.8, backAng: 1.9, leg: 0.85, throat: 1.2 },
  pounce: { tell: 1.05, min: 5, max: 13, air: 0.62, apex: 1.9, r: 2.3, dmg: 32, rec: 1.7, cd: [6, 9] },
  combo: { tell: 0.62, range: 3.9, arc: 1.15, hits: [
    { kind: 'clawR', wind: 0.0, at: 0.2, dur: 0.42, dmg: 18 },
    { kind: 'clawL', wind: 0.42, at: 0.2, dur: 0.42, dmg: 18 },
    { kind: 'bite', wind: 0.5, at: 0.22, dur: 0.5, dmg: 26, lunge: 2.2 },
  ], rec: 1.35 },
  howl: { tell: 0.95, dur: 2.0, r: 4.8, dmg: 10, callAt: 0.72, wolves: 2, packFor: 22, rec: 0.55, cd: [16, 22] },
  dash: { tell: 0.55, r: 6.2, sweep: 2.4, speed: 9.5, skid: 0.5, lunge: 3.6, dmg: 24, rec: 1.05, cd: [5, 8] },
  choose: { close: 4.4, far: 9.5 },
  threat: { dur: 2.3 },
  death: { drops: 2.6 },
  drop: { r: [2.6, 3.4], spread: 0.6 },
  hopBack: { dur: 0.48, dist: 4.2, up: 0.45 },
  mist: { n: 11, size: [6, 10], y: [0.15, 0.5], opacity: [0.07, 0.13], drift: 0.12, showR: 70, edge: [0.07, 0.32] },
};
export function hollowDressing220(A = APEX220) {
  const H = A.hollow, out = [];
  let sd = 22011;
  const r = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.25;
    if (Math.abs(Math.atan2(Math.sin(a - H.gap), Math.cos(a - H.gap))) < H.gapW) continue;
    const R = H.ringR[0] + r() * (H.ringR[1] - H.ringR[0]);
    out.push(['trees', 'Pine', H.x + Math.sin(a) * R, H.z + Math.cos(a) * R, r() * 6.28, 1.75 + r() * 0.45, 0]);
  }
  for (const s of [-1, 1]) {
    const a = H.gap + s * (H.gapW + 0.08), R = H.ringR[0] - 0.6;
    out.push(['trees', 'Pine', H.x + Math.sin(a) * R, H.z + Math.cos(a) * R, r() * 6.28, 2.15, 0]);
  }
  const [sx, sz] = A.shrine;
  out.push(['props', 'BoulderSlab', sx, sz, 0.35, 0.55, 0.7, { stand: true }]);
  out.push(['props', 'Stones', sx + 0.9, sz - 1.1, 1.2, 1.1, 0]);
  out.push(['props', 'Stones', sx - 1.2, sz - 0.6, 2.6, 0.9, 0]);
  out.push(['props', 'Rock', sx + 2.3, sz + 0.4, 0.8, 0.55, 0.6]);
  out.push(['props', 'Outcrop', sx - 2.6, sz + 1.6, 2.2, 0.55, 1.1]);
  out.push(['props', 'BoulderSlab', sx + 1.6, sz - 2.4, 1.9, 0.45, 0.6, { lie: true }]);
  out.push(['props', 'GiantLog', H.x + 8.6, H.z + 6.8, 2.1, 0.9, 0]);
  out.push(['props', 'DeadSnag', H.x - 9.6, H.z - 5.2, 0.4, 1.25, 0.35]);
  out.push(['props', 'DeerBones', H.x - 2.8, H.z + 2.4, 1.1, 1.0, 0]);
  out.push(['props', 'DeerBones', H.x + 3.6, H.z - 3.1, 4.0, 0.85, 0]);
  return out;
}
export const hidden220 = (id) => !APEX220.on && id === 'makami';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function inHollow220(x, z, pad = 0, A = APEX220) {
  if (!A.on || !Number.isFinite(x + z)) return false;
  return Math.hypot(x - A.hollow.x, z - A.hollow.z) < A.hollow.clearR + pad;
}
export function keepOffHollow220(x, z, pad = 0, A = APEX220) {
  if (!A.on || !Number.isFinite(x + z)) return false;
  const H = A.hollow, d = Math.hypot(x - H.x, z - H.z);
  if (d < H.ringR[0] - 1 + pad) return true;
  const a = Math.atan2(x - H.x, z - H.z);
  return d < 26 && Math.abs(wrap(a - H.gap)) < Math.atan2(3.2 + pad, Math.max(1, d));
}
export function rollApexDrops(first, opt = {}, rand = Math.random) {
  const out = first ? ['makamiFang', 'makamiFang', 'makamiMane', 'makamiMane', 'makamiClaw'] : ['makamiFang', 'makamiMane'];
  if (!first && rand() < 0.5) out.push('makamiMane');
  if (!first && rand() < 0.45) out.push('makamiClaw');
  if (opt && opt.head) out.push('makamiFang');
  return out;
}
export const CHAIN220 = { step: 0.1, max: 1.3, gap: 2.6 };
export function chainState() { return { n: 0, since: 99, hp: NaN }; }
export function chainMul(s) {
  const n = s && Number.isFinite(s.n) ? Math.max(0, s.n) : 0;
  const k = 1 + CHAIN220.step * n;
  return Math.min(CHAIN220.max, Number.isFinite(k) ? k : 1);
}
export function chainTick(s, dt, hp) {
  if (!s) return s;
  if (Number.isFinite(dt) && dt > 0) s.since += dt;
  if (Number.isFinite(hp)) { if (Number.isFinite(s.hp) && hp < s.hp) { s.n = 0; s.since = 99; } s.hp = hp; }
  if (!(s.since <= CHAIN220.gap)) s.n = 0;
  return s;
}
export function chainSwing(s, landed) {
  if (!s) return 1;
  const k = chainMul(s);
  if (landed) { s.n = Math.min(20, (s.since <= CHAIN220.gap ? s.n : 0) + 1); s.since = 0; }
  return k;
}
export const HINT220 = {
  elder: {
    before: ['湖の北東、杉の古木が輪になった窪地がある。昔の祠が苔に沈んでおる',
      'あそこには大口真神がおる。狼の主じゃ。わしの若い頃でも、背は人の倍あった',
      '低く伏せたら跳んでくる。前脚を振り上げたら三度来る。天を仰いだら、離れておれ'],
    after: ['大口真神を……そうか。あの白い鬣はおぬしのものじゃ。祠には手を合わせておけ'],
  },
  gatherer: {
    before: ['湖の向こう、北東の杉林には近づかないで。夜になると、狼じゃない大きな遠吠えが聞こえるの'],
    after: ['あの遠吠え、もう聞こえないの。……本当に、あの窪地まで行ったのね'],
  },
};
