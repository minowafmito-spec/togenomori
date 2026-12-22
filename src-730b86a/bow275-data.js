const Q275 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const BOW275 = {
  on: !/[?&]bow275=0\b/.test(Q275),
  file: 'bow275',
  npc: { id: 'yahei275', node: 'Elder', name: '弓師の弥平', pos: [-5.8, 1.6], face: [1.5, 3] },
  stand: { at: [-6.55, 1.05], yaw: 0.6, lean: 0.16 },
  keys: { bow: 'KeyY', crouch: 'KeyC' },
  quiver: 16,
  draw: { t: [0.9, 0.7], min: 0.25, hold: 2.6, shake: [0.004, 0.03], shakeT: 3, move: 0.25 },
  crouch: { move: 0.4, hips: 0.26, lean: 0.38 },
  arrow: { v: [[26, 56], [30, 64]], g: 9.8, wind: 2.6, windBase: 0.35, life: 6, len: 0.86, far: 90 },
  deer: { body: { c: [0.02, 0.68, 0.02], r: [0.21, 0.3, 0.5] }, vital: { c: [0.02, 0.62, 0.24], r: 0.15 }, neck: { tip: [-0.1, 0.5, 0.28], r: 0.14 }, dmg: 18 },
  wound: { drip: 1.4, still: 2.2, size: [0.3, 0.5], splash: 3, bleed: 26 },
  sense: { crouch: 1.7, scentR: 38, cos: 0.75, scentMul: 0.5, scentT: 3.5, upright: 16, walk: 0.6 },
  alarm: { missR: 8, twangR: 10 },
  pick: { auto: 0.9, f: 1.9, reach: 2.4 },
  aimLook: { zero: 0.25, down: -0.9, up: 0.37, right: 0.7, eye: 1.95 },
  zoom: 16,
  follow: 0.45,
  ground: 12,
  hud: { near: 70 },
};
export const RECIPES275 = [
  { id: 'bow', name: '狩り弓', note: '竹を張り合わせた短い狩り弓に、矢を十本添えて。猪の皮は握りと弦に、牙は鏃に削る。', need: { hide: 1, tusk: 1 }, gives: { bow: 1, arrows: 10 }, req: 'nobow' },
  { id: 'arrows', name: '矢　六本', note: '竹の矢柄に鉄の鏃、雉の羽を三枚。牙を削って鏃の芯にする。', need: { tusk: 1 }, gives: { arrows: 6 }, req: 'bow' },
  { id: 'antler', name: '鹿角弓', note: '鹿の角を弓の両端に、鹿の皮を握りに。引きが速く、矢がまっすぐ遠くまで伸びる。', need: { deerAntler: 1, deerHide: 1 }, gives: { tier: 2 }, req: 'bow', once: true },
];
export const RECIPE_IDS275 = RECIPES275.map((r) => r.id);
export function recipe275(id) { return RECIPES275.find((r) => r.id === id) || null; }
export function canMake275(id, inv, st, quiver = BOW275.quiver) {
  const r = recipe275(id), S = bow275State(st);
  if (!r) return 'ない';
  if (r.req === 'nobow' && S.bow) return 'もう持っている';
  if (r.req === 'bow' && !S.bow) return '先に狩り弓を';
  if (r.once && r.gives.tier && S.tier >= r.gives.tier) return 'もう仕立てた';
  if (r.gives.arrows && !r.gives.bow && S.arrows >= quiver) return '矢筒がいっぱい';
  for (const [k, n] of Object.entries(r.need)) if (!(fin(isObj(inv) ? inv[k] : 0) >= n)) return '素材が足りない';
  return '';
}
export function make275(id, inv, st, quiver = BOW275.quiver) {
  if (canMake275(id, inv, st, quiver)) return false;
  const r = recipe275(id);
  for (const [k, n] of Object.entries(r.need)) inv[k] = fin(inv[k]) - n;
  if (r.gives.bow) st.bow = 1;
  if (r.gives.tier) st.tier = Math.max(fin(st.tier, 1), r.gives.tier);
  if (r.gives.arrows) st.arrows = Math.min(quiver, fin(st.arrows) + r.gives.arrows);
  st.made = fin(st.made) + 1;
  return true;
}
export function drawAt275(held, tier = 1) {
  const T = BOW275.draw.t[tier >= 2 ? 1 : 0];
  return clamp(fin(held) / T, 0, 1);
}
export function speed275(draw, tier = 1) {
  const V = BOW275.arrow.v[tier >= 2 ? 1 : 0], k = clamp(fin(draw), 0, 1);
  return V[0] + (V[1] - V[0]) * k;
}
export function shake275(fullFor) {
  const D = BOW275.draw, over = fin(fullFor) - D.hold;
  if (!(over > 0)) return D.shake[0];
  return D.shake[0] + (D.shake[1] - D.shake[0]) * clamp(over / D.shakeT, 0, 1);
}
export function flyStep275(p, v, dt, wind, gust) {
  const A = BOW275.arrow, h = fin(dt);
  const w = A.wind * (A.windBase + clamp(fin(gust), 0, 1) * (1 - A.windBase));
  const wx = Array.isArray(wind) ? fin(wind[0]) : 0, wz = Array.isArray(wind) ? fin(wind[1]) : 0;
  v[0] += wx * w * h; v[2] += wz * w * h; v[1] -= A.g * h;
  p[0] += v[0] * h; p[1] += v[1] * h; p[2] += v[2] * h;
  return p;
}
export function fall275(range, draw = 1, tier = 1, crossWind = 0) {
  const A = BOW275.arrow, v = speed275(draw, tier), t = fin(range) / v;
  return { t, drop: 0.5 * A.g * t * t, drift: 0.5 * A.wind * A.windBase * clamp(fin(crossWind), -1, 1) * t * t };
}
export function segEllipsoid275(a, b, c, r) {
  const ax = (a[0] - c[0]) / r[0], ay = (a[1] - c[1]) / r[1], az = (a[2] - c[2]) / r[2];
  const dx = (b[0] - a[0]) / r[0], dy = (b[1] - a[1]) / r[1], dz = (b[2] - a[2]) / r[2];
  const A = dx * dx + dy * dy + dz * dz, B = 2 * (ax * dx + ay * dy + az * dz), C = ax * ax + ay * ay + az * az - 1;
  if (C <= 0) return 0;
  if (!(A > 1e-12)) return -1;
  const D = B * B - 4 * A * C;
  if (D < 0) return -1;
  const t = (-B - Math.sqrt(D)) / (2 * A);
  return t >= 0 && t <= 1 ? t : -1;
}
export const segSphere275 = (a, b, c, r) => segEllipsoid275(a, b, c, [r, r, r]);
export function segCapsule275(a, b, p, q, r) {
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
    const ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2], l2 = ex * ex + ey * ey + ez * ez;
    const k = l2 > 0 ? clamp(((x - p[0]) * ex + (y - p[1]) * ey + (z - p[2]) * ez) / l2, 0, 1) : 0;
    const cx = p[0] + ex * k - x, cy = p[1] + ey * k - y, cz = p[2] + ez * k - z;
    if (cx * cx + cy * cy + cz * cz <= r * r) return t;
  }
  return -1;
}
export function deerHit275(a, b, n0, n1) {
  const D = BOW275.deer;
  const tv = segSphere275(a, b, D.vital.c, D.vital.r);
  const p0 = Array.isArray(n0) ? n0 : [0.07, 0.78, 0.42], p1 = Array.isArray(n1) ? n1 : [-0.03, 1.28, 0.7];
  const tn = segCapsule275(a, b, p0, p1, D.neck.r);
  const tb = segEllipsoid275(a, b, D.body.c, D.body.r);
  if (tv >= 0) return { zone: 'vital', t: tv };
  if (tn >= 0 && (tb < 0 || tn <= tb)) return { zone: 'neck', t: tn };
  if (tb >= 0) return { zone: 'body', t: tb };
  return { zone: '', t: -1 };
}
export const kills275 = (zone) => zone === 'vital' || zone === 'neck';
export function scented275(hx, hz, dx, dz, wind) {
  const S = BOW275.sense, rx = dx - hx, rz = dz - hz, d = Math.hypot(rx, rz);
  if (!Array.isArray(wind) || !(d < S.scentR)) return false;
  if (d < 1) return true;
  return (rx * fin(wind[0]) + rz * fin(wind[1])) / d >= S.cos;
}
export function senseDist275(dist, crouched, scented, scentFor = 0) {
  const S = BOW275.sense;
  let sd = fin(dist, 99);
  if (crouched) sd *= S.crouch;
  if (scented) { sd *= S.scentMul; if (fin(scentFor) > S.scentT) sd = 0; }
  return sd;
}
export function lifts275(dist, crouched, scented, speed) {
  const S = BOW275.sense;
  if (scented) return true;
  return !crouched && fin(speed) > S.walk && fin(dist, 99) < S.upright;
}
export function windSide275(hx, hz, dx, dz, wind) {
  const rx = dx - hx, rz = dz - hz, d = Math.hypot(rx, rz) || 1, c = (rx * fin(wind && wind[0]) + rz * fin(wind && wind[1])) / d;
  return c >= BOW275.sense.cos ? 'up' : c <= -0.5 ? 'down' : 'cross';
}
export const WIND_WORDS275 = { up: '風上（匂いが届く）', down: '風下', cross: '横風' };
export function yaheiLines275(st) {
  const S = bow275State(st);
  if (!S.met) return [
    '弓師の弥平だ。鉈で届かん獣は、弓で獲る。',
    '鹿は鉈では追えん。森の西の草地に群れがいる。首を下げて草を食んでいる間に近づき、首が上がったら止まれ。',
    '風を読め。お前の匂いが鹿へ流れれば、すぐ首を上げて逃げる。風下から、低くかがんで（C）だ。',
    '猪の皮と牙を一つずつ持ってくれば、狩り弓と矢を作ってやる。Y で持ち替え、長く押して引き絞り、離して射る。',
    '矢は遠くで落ちる。風でも流れる。胸の、前脚の付け根の後ろを狙え。そこなら一矢で倒れる。',
  ];
  if (!S.bow) return ['猪の皮と牙を一つずつだ。持ってきたら作業台で弓を張ってやる。'];
  const L = ['弓の具合はどうだ。' + (S.kills > 0 ? '鹿を' + S.kills + '頭か。腕が上がったな。' : 'まだ鹿を仕留めていないか。焦るな。')];
  if (S.wounds > S.kills) L.push('手負いを出したら、血の跡を追え。遠くへは行けん。近づけばまた走るから、静かにな。');
  if (S.tier < 2) L.push('鹿の角と皮を持ってくれば、鹿角弓に仕立て直してやる。引きが速くなって、矢がまっすぐ伸びる。');
  L.push('射た矢は拾っておけ。矢が尽きたら牙一本で六本作ってやる。');
  return L;
}
export function bow275State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  const ground = [];
  if (Array.isArray(s.ground)) for (const g of s.ground) {
    if (ground.length >= BOW275.ground) break;
    if (!Array.isArray(g) || g.length < 3) continue;
    const v = g.slice(0, 5).map(Number);
    if (!Number.isFinite(v[0] + v[1] + v[2]) || Math.abs(v[0]) > 2000 || Math.abs(v[2]) > 2000 || Math.abs(v[1]) > 500) continue;
    ground.push([+v[0].toFixed(2), +v[1].toFixed(2), +v[2].toFixed(2), Number.isFinite(v[3]) ? +v[3].toFixed(2) : 0, Number.isFinite(v[4]) ? +v[4].toFixed(2) : 0]);
  }
  const bow = s.bow ? 1 : 0;
  return {
    met: s.met ? 1 : 0, bow, tier: bow && n(s.tier, 2) >= 2 ? 2 : 1, arrows: n(s.arrows, BOW275.quiver), held: bow && s.held ? 1 : 0, crouch: s.crouch ? 1 : 0,
    ground, shots: n(s.shots, 99999), hits: n(s.hits, 99999), vitals: n(s.vitals, 99999), wounds: n(s.wounds, 99999), kills: n(s.kills, 99999),
    made: n(s.made, 9999), picked: n(s.picked, 99999),
  };
}
export function cleanBow275(src) {
  if (!isObj(src)) return null;
  const s = bow275State(src);
  return s.met || s.bow || s.ground.length || s.shots ? s : null;
}
