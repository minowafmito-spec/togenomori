import { TRAP264, TRAILS264, PINCHES264, HIDES264, HIDE_IDS264, SIGNS264, inPinch264, rateSpot264, trailNear264 } from './trap264-data.js';
import { TRAP265, windDir265, windName265, goodHide265, gonrokuLines265 } from './trap265-data.js';
const Q266 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const TRAP266 = {
  on: TRAP265.on && !/[?&]trap266=0\b/.test(Q266),
  print: { w: 1.9, len: 4.4, lead: { n: 14, step: 0.62, from: 0.2, w: 0.72 } },
  snare: { loopR: 0.22, loopT: 0.011, cap: [0.03, 0.02], rag: { w: 0.07, len: 0.36, y: 0.52, sway: 0.35, rate: 3.1 }, stake: { r: 0.024, h: 0.62, out: 0.34 } },
  lens: { yaws: [0.35, 0.6, 0.85, 1.1, 1.35, 1.6], pitches: [0.38, 0.52, 0.66, 0.8], dist: 6, head: 1.45, half: 0.62, every: 0.4, pad: 0.3,
    w: { wire: 3, leg: 2.5, body: 2, head: 1 }, side: 1.5, turn: 0.25 },
  fight: { lane: 3.4, run: 2.4, step: { speed: 3.4, max: 1.6, offs: [1.4, 2.4, 3.4] }, tell: 1.25, rakes: [0.14, 0.46, 0.78], snorts: [0.3, 0.68], commit: 0.3,
    dust: 0.07, stun: 2.3, knock: 0.5, knockT: 0.28, shake: 0.22, shakeR: 16 },
  wire: { n: 5, len: 0.9, damp: 0.9, g: 9.8 },
  look: { albedo: 2.0, rim: [0.11, 0.1, 0.09], bump: 1.25, rough: 0.88, ivory: [0.86, 0.8, 0.66], tuskRough: 0.42 },
  route: { b: { pinches: [[42.15, -5.3, 1.1]], hides: ['v', 'w'] }, a: { hides: ['w', 'e'] } },
  hides: { v: { name: '古い道の西の隠れ場', at: [37.4, -9.0], face: 0.91 } },
};
export const route266 = (kills) => ((Math.floor(fin(kills)) & 1) === 1 ? 'b' : 'a');
export const trail266 = (route) => (route === 'b' ? TRAILS264.b : TRAILS264.a);
export const pinches266 = (route) => (route === 'b' ? TRAP266.route.b.pinches : PINCHES264);
export function inPinchB266(x, z) {
  for (const p of TRAP266.route.b.pinches) if (Math.hypot(x - p[0], z - p[1]) < p[2] + TRAP264.catch.pad) return true;
  return false;
}
export const inPinch266 = (x, z) => inPinch264(x, z) || inPinchB266(x, z);
export function rateSpot266(x, z, cols = null) {
  const r = rateSpot264(x, z, cols);
  if (r.trail === 'b' && inPinchB266(x, z)) { r.pinch = true; r.grade = 2; }
  return r;
}
export const HIDE_IDS266 = [...HIDE_IDS264, ...Object.keys(TRAP266.hides)];
export const hideOf266 = (id) => HIDES264[id] || TRAP266.hides[id] || null;
export function downwind266(id, dir, route) {
  const h = hideOf266(id), p = pinches266(route)[0], d = windDir265(dir);
  if (!h || !p) return false;
  return (h.at[0] - p[0]) * d[0] + (h.at[1] - p[1]) * d[1] > 0;
}
export function goodHide266(dir, route) {
  if (route !== 'b') return goodHide265(dir);
  const d = windDir265(dir), p = pinches266('b')[0];
  let best = TRAP266.route.b.hides[0], bv = -Infinity;
  for (const id of TRAP266.route.b.hides) { const h = hideOf266(id).at, v = (h[0] - p[0]) * d[0] + (h[1] - p[1]) * d[1]; if (v > bv) { bv = v; best = id; } }
  return best;
}
export function plan266(placed, route = 'a') {
  const out = [], B = TRAP264.bait, C = TRAP264.catch, P = { d: 0, s: 0, x: 0, z: 0 }, pts = trail266(route);
  if (!Array.isArray(placed)) return out;
  const baits = [];
  placed.forEach((p, i) => {
    if (!p || p.k !== 'b' || !Number.isFinite(p.x + p.z)) return;
    trailNear264(pts, p.x, p.z, P);
    if (P.d < C.lane) { baits.push({ s: P.s, on: true }); out.push({ type: 'eat', s: +Math.max(0, P.s - 0.6).toFixed(2), i }); }
    else if (P.d < B.offR) { baits.push({ s: P.s, on: false }); out.push({ type: 'detour', s: +P.s.toFixed(2), i, back: +(P.s + B.detour).toFixed(2) }); }
  });
  placed.forEach((p, i) => {
    if (!p || (p.k !== 's' && p.k !== 'l') || !Number.isFinite(p.x + p.z)) return;
    trailNear264(pts, p.x, p.z, P);
    if (!(P.d < C.lane)) return;
    const bait = baits.some((b) => b.on && b.s - P.s >= B.ahead[0] && b.s - P.s <= B.ahead[1]);
    const skip = baits.some((b) => !b.on && P.s > b.s - 0.5 && P.s < b.s + B.detour);
    if (skip) return;
    out.push({ type: 'snare', s: +P.s.toFixed(2), i, lane: +P.d.toFixed(2), pinch: route === 'b' ? inPinchB266(p.x, p.z) : inPinch264(p.x, p.z), bait });
  });
  out.sort((a, b) => a.s - b.s || (a.type === 'snare' ? -1 : 1));
  return out;
}
export const signFresh266 = (i, route) => !!SIGNS264[i] && SIGNS264[i].trail === (route === 'b' ? 'b' : 'a');
export function signText266(i, route) {
  const s = SIGNS264[i];
  if (!s) return ['', ''];
  const fresh = signFresh266(i, route), own = s.trail === 'a';
  if (fresh === own) return s.text;
  const o = SIGNS264.find((q) => q.kind === s.kind && q.trail !== s.trail);
  return o ? o.text : s.text;
}
export function gonrokuLines266(dir, route, freshRead = 0, oldRead = 0) {
  if (route !== 'b') return gonrokuLines265(dir, freshRead, oldRead);
  const good = hideOf266(goodHide266(dir, 'b')).name;
  const L = [
    '罠師の権六だ。前の若いのは仕留めたな。だが今度は、古いほうの道に新しい跡が出とる。',
    '別の若いのが使い始めたらしい。罠に掛かった仲間の匂いが残る道は避けよる。',
    '今日は' + windName265(dir) + 'だ。古い道なら、隠れるのは' + good + '。匂いが道から離れていく側だ。',
  ];
  if (freshRead > 0) L.push('古い道の跡が濡れとるのを見たか。狭い所は二本の幹の間だ。幹に結べば長く持つ。');
  else L.push('跡を読み直せ。昨日まで乾いとった道が、今日は黒く濡れとるはずだ。');
  L.push('掛かったら走って寄るな。抜けたら、幹を背にして突っ込ませろ。ぶつかってよろけた所を斬れ。');
  return L;
}
export function rayBlocked266(ax, ay, az, bx, by, bz, cols, pad = 0) {
  if (!Array.isArray(cols) || !Number.isFinite(ax + ay + az + bx + by + bz)) return false;
  const ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez, pd = fin(pad);
  for (const c of cols) {
    if (!c || !(c.r > 0) || !Number.isFinite(c.x + c.z)) continue;
    const r2 = (c.r + pd) * (c.r + pd);
    if ((c.x - bx) ** 2 + (c.z - bz) ** 2 < r2) continue;
    let t = l2 > 1e-9 ? ((c.x - ax) * ex + (c.z - az) * ez) / l2 : 0;
    if (t <= 0 || t >= 1) continue;
    const px = ax + ex * t - c.x, pz = az + ez * t - c.z;
    if (px * px + pz * pz >= r2) continue;
    const half = Math.sqrt(Math.max(0, r2 - px * px - pz * pz) / Math.max(l2, 1e-9));
    const y = ay + (by - ay) * Math.min(1, t + half);
    if (Number.isFinite(c.bot) && y < c.bot) continue;
    if (!(Number.isFinite(c.top)) || y < c.top) return true;
  }
  return false;
}
export function catchView266(h, b, w, legAt, yawNow, cols, opt = {}) {
  const L = TRAP266.lens, dist = fin(opt.dist, L.dist), hy = fin(h && h.y) + L.head;
  const out = opt.out || { yaw: 0, pitch: 0, score: 0, seen: 0, side: 0 };
  out.yaw = fin(yawNow); out.pitch = 0.58; out.score = -Infinity; out.seen = 0; out.side = 0;
  if (!h || !b || !Number.isFinite(h.x + h.z + b.x + b.z)) { out.score = 0; return out; }
  const base = Math.atan2(h.x - b.x, h.z - b.z), by = fin(b.y), bf = fin(b.facing);
  const lx = fin(legAt && legAt.x, b.x), lz = fin(legAt && legAt.z, b.z), wx = fin(w && w.x, b.x), wz = fin(w && w.z, b.z);
  const S = opt.S || [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const put = (i, x, y, z, k) => { S[i][0] = x; S[i][1] = y; S[i][2] = z; S[i][3] = k; };
  put(0, (lx + wx) / 2, by + 0.14, (lz + wz) / 2, L.w.wire);
  put(1, lx, by + 0.18, lz, L.w.leg);
  put(2, b.x, by + 0.48, b.z, L.w.body);
  put(3, b.x + Math.sin(bf) * 0.55, by + 0.5, b.z + Math.cos(bf) * 0.55, L.w.head);
  const total = L.w.wire + L.w.leg + L.w.body + L.w.head;
  for (const sgn of [1, -1]) for (const off of L.yaws) for (const p of opt.pitches || L.pitches) {
    const yaw = base + sgn * off, cp = Math.cos(p);
    const cx = h.x + Math.sin(yaw) * cp * dist, cz = h.z + Math.cos(yaw) * cp * dist, cy = hy + Math.sin(p) * dist;
    const fx = h.x - cx, fz = h.z - cz, gx = b.x - cx, gz = b.z - cz;
    const off2 = Math.abs(wrap(Math.atan2(gx, gz) - Math.atan2(fx, fz)));
    if (off2 > fin(opt.half, L.half)) continue;
    if (rayBlocked266(cx, cy, cz, h.x, hy, h.z, cols, L.pad * 0.5)) continue;
    let seen = 0;
    for (const s of S) if (!rayBlocked266(cx, cy, cz, s[0], s[1], s[2], cols, L.pad)) seen += s[3];
    const side = Math.abs(Math.sin(Math.atan2(gx, gz) - bf));
    const score = seen / total * 3 + side * L.side - Math.abs(wrap(yaw - fin(yawNow))) * L.turn - Math.abs(p - 0.55) * 0.3;
    if (score > out.score) { out.yaw = yaw; out.pitch = p; out.score = score; out.seen = seen / total; out.side = side; }
  }
  if (!(out.score > -Infinity)) { out.yaw = fin(yawNow); out.score = 0; }
  return out;
}
export function laneClear266(x, z, dx, dz, len, cols, rad) {
  let best = fin(len);
  if (!Array.isArray(cols) || !Number.isFinite(x + z + dx + dz)) return best;
  for (const c of cols) {
    if (!c || !(c.r > 0) || !Number.isFinite(c.x + c.z)) continue;
    const r = c.r + fin(rad), ox = c.x - x, oz = c.z - z, t = ox * dx + oz * dz;
    if (t <= 0 || t - r > best) continue;
    const px = ox - dx * t, pz = oz - dz * t, q = r * r - (px * px + pz * pz);
    if (q <= 0) continue;
    const hit = Math.max(0, t - Math.sqrt(q));
    if (Math.hypot(ox, oz) < r) continue;
    if (hit < best) best = hit;
  }
  return best;
}
export function clearSpot266(bx, bz, hx, hz, cols, rad) {
  const F = TRAP266.fight, dx = hx - bx, dz = hz - bz, d = Math.hypot(dx, dz);
  if (!(d > 0.5)) return null;
  const ux = dx / d, uz = dz / d, need = Math.min(F.lane, d - 0.5);
  if (laneClear266(bx, bz, ux, uz, need, cols, rad) >= Math.min(F.run, need)) return null;
  for (const o of F.step.offs) for (const s of [1, -1]) {
    const x = bx + uz * o * s, z = bz - ux * o * s;
    const sx = x - bx, sz = z - bz, sl = Math.hypot(sx, sz);
    if (laneClear266(bx, bz, sx / sl, sz / sl, sl, cols, rad) < sl) continue;
    const ex = hx - x, ez = hz - z, el = Math.hypot(ex, ez);
    if (!(el > 0.5)) continue;
    if (laneClear266(x, z, ex / el, ez / el, Math.min(F.lane, el - 0.5), cols, rad) >= Math.min(F.run, F.lane, el - 0.5)) return { x, z };
  }
  return null;
}
export function beat266(shares, T, t, dt) {
  for (let i = 0; i < shares.length; i++) { const at = shares[i] * T; if (t - dt < at && t >= at) return i; }
  return -1;
}
export function fightSum266(f) {
  const s = f || {};
  return { ttk: +fin(s.t).toFixed(2), taken: fin(s.taken), hurt: fin(s.hurt), hits: fin(s.hits), windows: fin(s.windows), used: fin(s.used), charges: fin(s.charges), stuns: fin(s.stuns) };
}
export { clamp as clamp266 };
