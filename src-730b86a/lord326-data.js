const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const LORD326 = {
  on: !(Q && Q.get('lord326') === '0'),
  name: '砂呑み', title: '砂海の主',
  home: { x: 460, z: 2, r: 50, out: 62 },
  len: 25, bones: 33, rings: [96, 132], radial: [10, 16], girth: 2.5,
  radius: [[0, 0.25], [0.1, 0.3], [0.32, 0.34], [0.6, 0.29], [0.82, 0.18], [0.94, 0.08], [1, 0.02]],
  hp: 1050, rageAt: 0.4, rage: { tell: 0.82, rest: 0.85, dmg: 1.15 },
  mul: { head: 1.15, neck: 0.85, body: 0.6, dazed: 1.4 },
  staggerAt: 220,
  deep: 3.2,
  show: { gap: [38, 62], first: 6, from: 24, to: 190, hops: 3, span: 15, high: 3.4, dur: 1.7 },
  escort: { side: 15, ahead: 5, r: 58, gap: [2.2, 3.6], span: 13, high: 3.2, dur: 1.45, minSpeed: 5 },
  wake: { r: 30, stay: 2.2, horse: false },
  giveUp: 7,
  rise: { high: 4.4, dur: 1.0, hold: 1.7 },
  circle: { r: [13, 17], speed: 10, think: [0.8, 1.6] },
  run: { from: 21, tell: 0.85, speed: 15.5, turn: 2.6, lock: 0.42, past: 4, fall: 5.5, hitR: 1.75, dmg: 26, rest: 3.0, rock: 2.6 },
  dazed: 6.2,
  leap: { tell: 1.2, lock: 0.38, r: 3.1, high: 7.6, far: 9.5, dur: 1.5, dmg: 30, fallR: 2.5, fallDmg: 20, rest: 3.4, cd: [5, 8] },
  pit: { dur: 2.9, r: 7.6, pull: [1.5, 3.5], bite: 2.3, dmg: 34, rest: 4.0, cd: [15, 21] },
  peek: { after: 5, r: 10, hold: 2.6, high: 3.6 },
  rock: { drop: 5.2, at: 7 },
  drop: { r: [1.0, 2.2], fan: 0.5, clear: 0.8, at: 1.6 },
  piece: { lordScale326: { mul: 2.2, squash: [1.25, 0.42, 1.0], lift: 0.09, tint: [2.0, 1.5, 1.05], rough: 0.7, skin: true }, lordJaw326: { mul: 4.0, squash: [0.85, 0.85, 1.25], lift: 0.1, tint: [1.0, 0.94, 0.82], rough: 0.45 } },
  bar: 60, camR: 34,
  shoes: { pace: 1.15, breath: 0.7 },
};
export const LORD326_ITEMS = {
  lordScale326: { name: '砂呑みの大鱗', short: '大鱗', model: 'Hide', tint: 0xb98d55, scale: 1.25 },
  lordJaw326: { name: '砂呑みの顎骨', short: '顎骨', model: 'Tusk', tint: 0xf0e4c6, scale: 1.2 },
};
export const LORD326_IDS = Object.keys(LORD326_ITEMS);
export const LORD326_ICONS = {
  lordScale326: '<svg viewBox="0 0 40 40"><path d="M20 3 Q35 10 34 24 Q30 35 20 38 Q10 35 6 24 Q5 10 20 3 Z" fill="#b98d55" stroke="#3d2b17" stroke-width="2"/><path d="M20 7 L20 34 M12 13 Q16 22 13 31 M28 13 Q24 22 27 31" fill="none" stroke="#7d5a30" stroke-width="1.5"/></svg>',
  lordJaw326: '<svg viewBox="0 0 40 40"><path d="M4 12 Q10 32 22 33 Q33 32 36 12 L31 14 Q28 26 20 26 Q12 26 9 14 Z" fill="#f0e4c6" stroke="#4a3e2a" stroke-width="2"/><path d="M11 18 l2 -7 3 9 M19 23 l1 -9 3 9 M27 19 l2 -8 2 6" fill="#fff8e4" stroke="#8d7c58" stroke-width="1.1"/></svg>',
};
export const LORD326_SOURCE = {
  lordScale326: '大砂海の主「砂呑み」を倒すと落とす',
  lordJaw326: '砂呑みを倒すと落とす（岩にぶつけて目を回させた後のとどめでもう一つ）',
};
export const LORD326_PAGES = [
  { id: 'lord', name: '砂呑み', shape: 'snake', boss: true, kill: 'lord', home: [460, 2], hint: '西の砂漠の、いちばん砂の深いところに主がいるという。背だけなら遠くからでも見える。',
    desc: '砂海の主。丸太より太い胴で砂の下を泳ぎ、ときどき背を弧にして砂から跳ね出る。馬で駆け抜ける者の横を並んで跳ねるだけで襲わないが、歩いて踏み込む者は許さない。',
    where: '外れの砂漠の西、双子の大砂丘から赤い岩山までの砂海。',
    drops: ['lordScale326', 'lordJaw326'],
    tells: [['runTell', '砂の畝がこちらを向いて盛り上がったら、まっすぐ突っ込んでくる。引きつけて横へ。過ぎた先で頭を砂の上に落とす'],
      ['leapTell', '足元の砂が小さく渦を巻いたら、真下から飛び出す。渦の外へ走り、落ちた頭を斬る'],
      ['pit', '足元が大きなすり鉢になったら縁へ走る。真ん中で顎が閉じたあと、しばらく動けない'],
      ['dazed', '岩には潜れない。大岩を背にして突進をかわすと、頭をぶつけて目を回す。いちばん大きな隙']],
    alias: { run: 'runTell', leap: 'leapTell', bite: 'pit' } },
];
export const LORD326_MARKS = {
  'lord:back': { page: 'lord', label: '砂を割る背', text: '大砂丘の間で、丸太より太い背が砂から弧を描いて出て、また沈んだ。' },
};
export function drops326(first, { dazed = false } = {}, rand = Math.random) {
  const out = first ? ['lordJaw326', 'lordScale326', 'lordScale326', 'lordScale326'] : ['lordScale326', 'lordScale326'];
  if (!first && rand() < 0.5) out.push('lordJaw326');
  if (dazed) out.push('lordJaw326');
  return out;
}
export function clean326(src) {
  if (!src || typeof src !== 'object') return null;
  const n = (v) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? clamp(k, 0, 99999) : 0; };
  const c = { k: n(src.k), s: src.s ? 1 : 0, n: n(src.n) };
  return c.k || c.s || c.n ? c : null;
}
export function radius326(t, R = LORD326.radius) {
  t = clamp(fin(t), 0, 1);
  for (let i = 1; i < R.length; i++) if (t <= R[i][0]) { const [t0, r0] = R[i - 1], [t1, r1] = R[i]; return r0 + (r1 - r0) * sstep(0, 1, (t - t0) / (t1 - t0)); }
  return R[R.length - 1][1];
}
export const arc326 = (u, high) => 4 * high * clamp(u, 0, 1) * (1 - clamp(u, 0, 1));
export function pick326({ rock = false, wall = false, cd = {}, last = '', rage = false } = {}, rand = Math.random) {
  if (rock) return 'wait';
  const w = { run: (last === 'run' ? 0.45 : 1) * (wall ? 3 : 1), leap: fin(cd.leap) > 0 ? 0 : 0.9, pit: fin(cd.pit) > 0 ? 0 : rage ? 0.9 : 0.7 };
  let t = rand() * (w.run + w.leap + w.pit);
  for (const k of ['run', 'leap', 'pit']) { if (w[k] > 0 && t < w[k]) return k; t -= w[k]; }
  return 'run';
}
export function dropSpots326(n, pts, h, D = LORD326.drop, rand = Math.random) {
  let b = null, bd = Infinity;
  for (const p of pts || []) { const d = Math.hypot(p.x - h.x, p.z - h.z) - p.r; if (d < bd) { bd = d; b = p; } }
  if (!b) b = { x: h.x, z: h.z, r: 0 };
  const base = Math.hypot(h.x - b.x, h.z - b.z) > 0.05 ? Math.atan2(h.x - b.x, h.z - b.z) : 0, out = [];
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * D.fan, r = b.r + D.r[0] + (D.r[1] - D.r[0]) * rand();
    let x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r;
    for (let k = 0; k < 5; k++) {
      let w = null, wd = 1e-6;
      for (const p of pts || []) { const q = p.r + D.clear - Math.hypot(p.x - x, p.z - z); if (q > wd) { wd = q; w = p; } }
      if (!w) break;
      const q = Math.hypot(x - w.x, z - w.z), ux = q > 1e-4 ? (x - w.x) / q : Math.sin(a), uz = q > 1e-4 ? (z - w.z) / q : Math.cos(a);
      x = w.x + ux * (w.r + D.clear); z = w.z + uz * (w.r + D.clear);
    }
    out.push([x, z]);
  }
  return out;
}
export function pull326(d, u, P = LORD326.pit) {
  if (!(d < P.r) || !(d >= 0)) return 0;
  return (P.pull[0] + (P.pull[1] - P.pull[0]) * clamp(1 - d / P.r, 0, 1)) * sstep(0, 0.25, u);
}
export const onRock326 = (g, ring, R = LORD326.rock) => { let lo = Infinity; for (const h of ring) if (h < lo) lo = h; return Number.isFinite(lo) && g - lo >= R.drop; };
export const face326 = (h0, h1, step) => h1 - h0 > step * 1.05;
