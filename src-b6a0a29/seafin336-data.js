const Q = typeof location !== 'undefined' ? location.search : '';
export const SEAFIN336 = {
  on: !/[?&]seafin336=0\b/.test(Q),
  show: -46,
  wake: -6, sleep: 4,
  family: {
    beds: [[-86, 66], [-83.5, 71], [-89, 60.5]],
    feed: [[-118, 64], [-123, 57], [-127, 69], [-124, 79], [-130, 62], [-120, 73], [-126.5, 52.5]],
    down: [0.954, 0.454],
    young: 3, youngR: 3.2, youngBack: 1.6,
    rel: 0.88, hp: 240, radius: 0.7,
    walk: 1.05, lead: 1.6, turn: 3.2,
    root: [4, 9], bed: [6, 14],
    notice: [12, 24], sneak: 0.6, sneakV: 1.8, run: 4.5,
    near: 7.5,
    alert: 2.2, calm: 22, leadT: 14,
    spawn: 95, draw: 75,
    again: 660,
    cool: 30,
    burrow: 46, crabR: 30, people: 14,
    giveWater: 0.45,
  },
  crabs: {
    colonies: [
      { id: 'north', at: [-136, 60], n: 4, r: 4.5 },
      { id: 'south', at: [-140, -52], n: 3, r: 4 },
      { id: 'bar', at: [-198, 20.5], n: 4, r: 3.2 },
      { id: 'cape', at: [-168, -99], n: 3, r: 2.6 },
    ],
    size: [0.14, 0.18],
    claw: 1.25,
    bodyTint: [[0.72, 0.72, 0.7], [0.6, 0.62, 0.6], [0.84, 0.78, 0.7]],
    clawTint: [[1.25, 0.8, 0.6], [1.3, 0.7, 0.52], [1.22, 1.12, 1.02]],
    dry: 0.03,
    walk: 0.45, run: 3.4,
    wander: 2.2,
    freeze: [8, 14],
    bolt: [2.4, 4, 6.5],
    react: 0.25,
    under: [8, 20],
    again: [40, 90],
    radius: 0.18, drop: 0.5,
    draw: 34, lowDraw: 24,
  },
  bird: { tilt: 0.46, glide: -0.08, dry: 0.1, fold: -1.4, foldLen: 0.55, lean: 0.12, dihedral: 0.07 },
  gulls: {
    roost: [-207.5, 23.5], roostR: 2.4,
    bar: [[-197.5, 20.6], [-200.5, 21.2], [-203.5, 21.8]],
    rest: 6, lowRest: 4,
    wheel: [[-152, 72, 15, 8, 13, -184, 54], [-141, -28, 13, 7, 12, -169, -30]], wheelN: 2,
    speed: 6.5, dip: [9, 20],
    flush: [14, 26],
    up: [22, 40],
    kite: 0.72, sit: 1.05,
    call: [5, 14], callR: 70,
    draw: 140, lowDraw: 90,
  },
  cormorants: {
    perches: [[-209.68, 147.38, 0.4, 3.35], [-220.4, 160, 0, -3.57], [-198.12, -166.57, -0.2, -1.57], [-220.4, 158.6, 0.9, -3.8], [-198.64, -164.64, 0.5, -1.83]],
    sink: 0.07,
    lowN: 3,
    kite: 0.88, swim: 1.4, colour: [0.11, 0.11, 0.12],
    trip: [40, 90], swimT: [5, 10], dive: [12, 22], out: [6, 10],
    flee: 16,
    call: [10, 24],
    draw: 160, lowDraw: 100,
  },
  heron: { at: [-146, 72], r: 8 },
  otter: {
    path: [[-181, -94], [-189, -99], [-199, -108], [-197, -118], [-189, -114], [-184, -104]],
    speed: 0.8, every: [9, 18], dive: [4, 8], fish: 0.6, eat: [10, 18], float: 0.22,
    wary: [12, 9],
    away: [7, 11],
    draw: 85,
  },
  see: 26, seeBird: 45,
};
export function down336(u, w = SEAFIN336.family.down) {
  if (!Number.isFinite(u)) return false;
  const v = ((u % 1) + 1) % 1;
  return w[0] > w[1] ? v >= w[0] || v < w[1] : v >= w[0] && v < w[1];
}
export function nextTurn336(u, w = SEAFIN336.family.down) {
  const v = ((fin(u) % 1) + 1) % 1, d = down336(v, w), to = d ? w[1] : w[0];
  return { down: d, at: to, in: ((to - v) % 1 + 1) % 1 };
}
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const hyp = (x, z) => Math.sqrt(x * x + z * z);
export function nearest336(pts, x, z) {
  let b = Infinity;
  for (let i = 0; i < pts.length; i++) { const q = hyp(pts[i][0] - x, pts[i][1] - z); if (q < b) b = q; }
  return b;
}
export function crabSense336(v, C = SEAFIN336.crabs, out = [0, 0]) {
  const run = v > 4.5;
  out[0] = run ? C.freeze[1] : C.freeze[0]; out[1] = v < 1.8 ? C.bolt[0] : run ? C.bolt[2] : C.bolt[1];
  return out;
}
export function loopLen336(pts) { let L = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; L += hyp(b[0] - a[0], b[1] - a[1]); } return L; }
export function loopAt336(pts, s, out, L = loopLen336(pts)) {
  let r = ((fin(s) % L) + L) % L;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], l = hyp(b[0] - a[0], b[1] - a[1]);
    if (r <= l || i === pts.length - 1) { const k = l > 1e-6 ? Math.min(1, r / l) : 0; out.x = a[0] + (b[0] - a[0]) * k; out.z = a[1] + (b[1] - a[1]) * k; out.dx = l > 1e-6 ? (b[0] - a[0]) / l : 1; out.dz = l > 1e-6 ? (b[1] - a[1]) / l : 0; return out; }
    r -= l;
  }
  return out;
}
export function wingTurn336(ang, want, left) { return left ? ang - want : want - ang; }
export const SEAFIN336_PAGES = [
  { id: 'uca336', name: '潮招き', shape: 'crab', kill: 'uca336', drops: ['crabShell'], sea336: true,
    desc: '干潟の小さな蟹。片方だけ大きなはさみを振って潮を招く。人が寄ると止まって身構え、走り寄ると横歩きで穴へ逃げこむ。そっと寄って打てば、甲殻が取れることがある。',
    where: '潮見の浦の干潟、砂州の先、南の岬の岩場。潮が引いているあいだだけ出ている。' },
  { id: 'umineko336', name: 'ウミネコ', shape: 'bird', drops: [], sea336: true,
    desc: '白い体に灰色の翼の海鳥。波の上を鳴きながら舞い、砂州の先の島の浜に群れて休む。潮が引くと何羽かは砂州へ歩き出る。近づくと一斉に飛び立って頭の上を回る。',
    where: '潮見の浦の波の上と、砂州の先の島の浜。' },
  { id: 'umiu336', name: 'ウミウ', shape: 'bird', drops: [], sea336: true,
    desc: '黒い大きな海鳥。沖の立ち岩で翼を広げて乾かしている。ときどき海へ降りて低く泳ぎ、長く潜って魚を捕る。',
    where: '鵜の岬の沖の立ち岩と、南の岬の先の沖の岩。' },
];
export const SEAFIN336_PAGE_IDS = SEAFIN336_PAGES.map((p) => p.id);
export const WHERE336 = [
  ['boar', '潮見の浦の北の浜にも、引き潮に子を連れた母猪が下りてくる。'],
  ['piglet', '潮見の浦の北の浜（引き潮に母猪について下りてくる）。'],
  ['heron', '潮見の浦の北の干潟。'],
  ['otter', '潮見の浦の南の岬の沖。仰向けに浮いて魚を食べる。'],
];
