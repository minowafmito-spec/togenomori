const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const DOOR321 = { on: !(Q && Q.get('door321') === '0') };
export const SPIRE316 = {
  on: !(Q && Q.get('spire316') === '0'),
  rocks: [
    { id: 'sail316', name: '帆掛け岩', x: 343, z: -2, foot: 5.0, r: 7.6, h: 9, lobes: [[2, 0.3, 0.9], [3, 0.07, 1.2]],
      top: { x: 343.4, z: -2.4, r: 3.8, h: 8.5, lobes: [[2, 0.24, 0.9], [3, 0.06, 2.2]] } },
    { id: 'pairA316', name: '二つ立ち', x: 391, z: -7, foot: 4.8, r: 5.4, h: 12.5, lobes: [[2, 0.14, 2.6], [3, 0.08, 0.4]] },
    { id: 'pairB316', name: '二つ立ち', x: 405, z: 5.5, foot: 4.8, r: 3.9, h: 8,   lobes: [[2, 0.1, 0.7], [3, 0.08, 2.5]] },
    { id: 'ship316', name: '舟岩', x: 521, z: -7, foot: 4.8, r: 10.5, h: 7.5, lobes: [[2, 0.36, 2.2], [3, 0.06, 0.6]],
      top: { x: 514.6, z: -2, r: 3.9, h: 6, lobes: [[2, 0.16, 2.2], [3, 0.07, 1.0]] } },
    { id: 'mast316', name: '一の柱', x: 640, z: 0, foot: 5.8, r: 7.2, h: 12, lobes: [[2, 0.1, 1.5], [3, 0.1, 0.2]],
      top: { x: 639.4, z: 0.6, r: 4.1, h: 9.5, lobes: [[2, 0.12, 0.3], [3, 0.08, 1.9]] } },
    { id: 'gateS316', name: '門の岩', x: 684, z: 3, foot: 5.2, r: 5.0, h: 12, lobes: [[2, 0.12, 0.2], [3, 0.09, 2.0]] },
    { id: 'gateN316', name: '門の岩', x: 684, z: 37, foot: 5.0, r: 4.5, h: 10, lobes: [[2, 0.14, 1.7], [3, 0.08, 0.5]] },
    ...(DOOR321.on ? [
      { id: 'watch321', name: '見張り岩', x: 140, z: -18, foot: 2.6, r: 6.4, h: 8, lobes: [[2, 0.2, 0.5], [3, 0.08, 1.7]],
        top: { x: 140.6, z: -18.4, r: 3.2, h: 6.5, lobes: [[2, 0.16, 0.5], [3, 0.07, 2.4]] } },
      { id: 'half321', name: '番の岩', x: 206, z: -7, foot: 3.1, r: 5.2, h: 9.5, lobes: [[2, 0.26, 1.9], [3, 0.07, 0.2]] },
    ] : []),
  ],
};
export const NEAR316 = { x0: 318, x1: 702, z0: -40, z1: 60 };
export const NEAR321 = { x0: 112, x1: 232, z0: -41, z1: 18 };
export const near321 = (x, z) => SPIRE316.on && DOOR321.on && x > NEAR321.x0 && x < NEAR321.x1 && z > NEAR321.z0 && z < NEAR321.z1;
export const near316 = (x, z) => SPIRE316.on && ((x > NEAR316.x0 && x < NEAR316.x1 && z > NEAR316.z0 && z < NEAR316.z1) || near321(x, z));
const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const CROWN316 = { cell: 3.1, jit: 0.72, step: 2.9, share: 0.62, reach: 4.6, lean: 0.2 };
export function crown316(x, z, cx, cz, r, H, dOf) {
  const C = CROWN316, gx = x / C.cell, gz = z / C.cell, ix = Math.floor(gx), iz = Math.floor(gz);
  let bd = 1e9, bx = 0, bz = 0, bh = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const a = ix + i, b = iz + j, px = a + 0.5 + (h2(a, b) - 0.5) * C.jit, pz = b + 0.5 + (h2(a + 37, b + 11) - 0.5) * C.jit, d = (px - gx) * (px - gx) + (pz - gz) * (pz - gz);
    if (d < bd) { bd = d; bx = px * C.cell; bz = pz * C.cell; bh = h2(a + 5, b + 71); }
  }
  const d = dOf(bx, bz), reach = Math.min(C.reach, r * 0.62), k = 1 - Math.min(1, Math.max(0, d / reach));
  const L = Math.max(1, Math.floor(H * C.share / C.step));
  return C.step * Math.min(L, Math.floor(k * (0.3 + bh) * (L + 0.35))) + k * C.lean * ((x - bx) * (bx - cx) + (z - bz) * (bz - cz)) / Math.max(1, Math.hypot(bx - cx, bz - cz));
}
export const TIES316 = [
  { id: 'dune', name: '砂丘の頂', at: [258, 45], see: 110, items: { ore: 1 }, way: '砂丘の入口の西、いちばん高い砂の頂' },
  { id: 'sail', name: '帆掛け岩', at: [343.4, -2.4], see: 130, items: { ore: 2 }, way: '砂の海の東の端、帆のような二段の岩' },
  { id: 'pair', name: '二つ立ち', at: [391, -7], see: 130, items: { hide: 2 }, way: '帆掛け岩の西、並んだ二本の高い方' },
  { id: 'ship', name: '舟岩', at: [514.6, -2], see: 130, items: { ore: 2 }, way: '双子の大砂丘のあいだ、舟の形の岩の艫' },
  { id: 'mast', name: '一の柱', at: [639.4, 0.6], see: 150, items: { ore: 2, chippedTusk: 1 }, way: '砂の海でいちばん高い、二段の岩の柱' },
  { id: 'gate', name: '門の岩', at: [684, 3], see: 130, items: { ore: 2, hide: 1 }, way: '西の尾根の切れ目に立つ、南の岩' },
];
export const IDS316 = TIES316.map((t) => t.id);
export const RUN316 = 0.5;
export const FEET316 = { k: 1, v: 1, s: 1 };
export function clean316(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const f = []; for (const id of Array.isArray(src.f) ? src.f : []) if (IDS316.includes(id) && !f.includes(id)) f.push(id);
  return f.length || src.told ? { f, told: src.told ? 1 : 0, said: src.said && f.length === IDS316.length ? 1 : 0 } : null;
}
export const all316 = (c) => !!c && c.f.length === IDS316.length;
export function next316(c, x, z) {
  let b = null, bd = Infinity;
  for (const t of TIES316) { if (c && c.f.includes(t.id)) continue; const d = Math.hypot(t.at[0] - x, t.at[1] - z); if (d < bd) { bd = d; b = t; } }
  return b;
}
const DIR = ['西', '北西', '北', '北東', '東', '南東', '南', '南西'];
export const dir316 = (dx, dz) => DIR[((Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) % 8) + 8) % 8];
export function talk316(c, kind) {
  if (!SPIRE316.on || kind === 'ask' || kind === 'report') return null;
  if (all316(c)) return c.said ? null : { end: true, lines: ['六つとも結んだのか。……ここからでも見えたぞ。砂の上に、朱い点が西へ並んでおった。', '砂は、道を覚えた足には軽い。おまえの足は、もう砂渡りの足だ。'] };
  if (c && (c.told || c.f.length)) return null;
  return { lines: ['砂の海の岩の頂には、砂渡りが朱い布を結んでおいた。岩から岩へ、西まで道が読めるようにな。', '結び直す者がおらんようになって久しい。岩は手で登れる。頂に立てば、地図に描ける分もぐっと増えるだろうよ。'] };
}
