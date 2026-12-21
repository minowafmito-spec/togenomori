const Q264 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export const TRAP264 = {
  on: !/[?&]trap264=0\b/.test(Q264),
  req: 'trap264',
  kind: 'boar',
  area: { c: [47.5, 4], r: 62, way: [46.5, -6] },
  boar: { hp: 240, walk: 1.25, scale: 0.78, radius: 0.62, eat: 5, delay: 14, wait: 6, offView: 17, sink: 25, dropAt: 0.8 },
  scent: { r: 32, cos: 0.5, rate: 1.6, base: 0.25 },
  noise: { run: 4.5, runR: 26, runRate: 3, walk: 1.0, walkR: 13, rate: 1.5, base: 0.4, swingR: 10, swingRate: 2 },
  sight: { r: 11, cos: 0.26, rate: 2.5, still: 0.35 },
  alarm: { wary: 0.35, decay: 0.15, turnR: 9 },
  catch: { pinch: 0.86, trail: 0.58, edge: 0.8, bait: 0.22, wary: 0.3, max: 0.96, lane: 0.75, core: 0.35, pad: 0.6 },
  hold: { tree: 10, stake: 6, leather: 1.3, blow: 0.8, treeR: 1.8, treeMin: 0.15, treeMax: 0.95, panic: { run: 2.5, walk: 1.25 } },
  snared: { mul: 1.5, charge: 0.8 },
  fight: { tell: 0.7, speed: 9, len: 9, chargeT: 1.3, hitR: 1.1, dmg: 18, rec: 1.0, near: 2.2, goreTell: 0.45, goreR: 1.9, goreCos: 0.34, goreDmg: 12, goreRec: 0.8, giveUp: 35, flee: 6.5,
    rage: { speed: 1.2, dmg: 1.25, rec: 0.8, tell: 0.85 } },
  place: { max: { snare: 2, bait: 2 }, ahead: 2.1, gap: 1.2 },
  bait: { ahead: [0.4, 3.0], offR: 8, detour: 2.5 },
  hideR: 1.4,
  drift: { every: 0.22, near: 7 },
  readR: 2.2,
  bench: { r: 4 },
};
export const TRAILS264 = {
  a: [[53, -18], [50.8, -12], [48.8, -6], [49.8, -1.3], [49.6, 4.5], [49.4, 10.5], [49.35, 13.6], [49.3, 16.5], [47.8, 21], [48.6, 24.5], [48.4, 27.2]],
  b: [[41.3, -18], [42.0, -12], [42.2, -3], [42.6, 5], [42.3, 10], [42.2, 15], [43.6, 21.5], [44.4, 27.4]],
};
export const PINCHES264 = [[49.8, -1.3, 1.1], [49.35, 13.6, 1.0]];
export const HIDES264 = {
  w: { name: '西の隠れ場', at: [44.9, -3.4], face: 1.35 },
  e: { name: '東の隠れ場', at: [54.2, -2.6], face: -1.75 },
};
export const HIDE_IDS264 = Object.keys(HIDES264);
export const SIGNS264 = [
  { id: 'aPrint', trail: 'a', kind: 'print', at: [49.9, -4.2], text: ['新しい蹄の跡', '縁が崩れず、湿った土が盛り上がっている。水場のほうへ下りていった'] },
  { id: 'aDung', trail: 'a', kind: 'dung', at: [50.4, -9.4], text: ['まだ湿った糞', '黒く艶がある。どんぐりと根の筋。日が暮れると通るらしい'] },
  { id: 'aRub', trail: 'a', kind: 'rub', at: [50.5, 9.9], text: ['濡れた泥の擦り跡', '幹の膝の高さに泥と剛毛。この獣道を毎晩使っている'] },
  { id: 'bPrint', trail: 'b', kind: 'print', at: [42.2, -6.5], text: ['古い蹄の跡', '落ち葉が積もって縁が丸い。何日も通っていない'] },
  { id: 'bDung', trail: 'b', kind: 'dung', at: [42.5, 0.6], text: ['乾いた古い糞', '白く崩れかけている。この道はもう使われていない'] },
  { id: 'bRub', trail: 'b', kind: 'rub', at: [43.6, 13.3], text: ['乾いた擦り跡', '泥がひび割れて白い。古い跡だ'] },
];
export const SIGN_IDS264 = SIGNS264.map((s) => s.id);
export function trailLen264(pts) {
  let s = 0;
  if (!Array.isArray(pts)) return 0;
  for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return s;
}
export function trailNear264(pts, x, z, out = { d: Infinity, s: 0, x: 0, z: 0 }) {
  out.d = Infinity; out.s = 0; out.x = 0; out.z = 0;
  if (!Array.isArray(pts) || !Number.isFinite(x + z)) return out;
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], az = pts[i - 1][1], ex = pts[i][0] - ax, ez = pts[i][1] - az, l2 = ex * ex + ez * ez, l = Math.sqrt(l2);
    const t = l2 > 0 ? clamp(((x - ax) * ex + (z - az) * ez) / l2, 0, 1) : 0;
    const px = ax + ex * t, pz = az + ez * t, d = Math.hypot(x - px, z - pz);
    if (d < out.d) { out.d = d; out.s = acc + l * t; out.x = px; out.z = pz; }
    acc += l;
  }
  return out;
}
export function trailAt264(pts, s, out = { x: 0, z: 0, dx: 0, dz: 1, end: false }) {
  let u = Math.max(0, fin(s));
  out.end = false;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], az = pts[i - 1][1], bx = pts[i][0], bz = pts[i][1], l = Math.hypot(bx - ax, bz - az);
    if (u <= l || i === pts.length - 1) {
      const k = l > 1e-6 ? clamp(u / l, 0, 1) : 1;
      out.x = ax + (bx - ax) * k; out.z = az + (bz - az) * k;
      if (l > 1e-6) { out.dx = (bx - ax) / l; out.dz = (bz - az) / l; }
      out.end = i === pts.length - 1 && u >= l;
      return out;
    }
    u -= l;
  }
  const p = pts[pts.length - 1]; out.x = p[0]; out.z = p[1]; out.end = true;
  return out;
}
export function inPinch264(x, z) {
  for (const p of PINCHES264) if (Math.hypot(x - p[0], z - p[1]) < p[2] + TRAP264.catch.pad) return true;
  return false;
}
export function anchorOf264(x, z, cols) {
  const H = TRAP264.hold;
  let best = null, bd = H.treeR;
  if (!Array.isArray(cols)) return null;
  for (const c of cols) {
    if (!c || c.rock || c.low || c.trap264 || !(c.r >= H.treeMin && c.r <= H.treeMax)) continue;
    const d = Math.hypot(c.x - x, c.z - z) - c.r;
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
const SA = { d: 0, s: 0, x: 0, z: 0 }, SB = { d: 0, s: 0, x: 0, z: 0 };
export function rateSpot264(x, z, cols = null) {
  const C = TRAP264.catch;
  trailNear264(TRAILS264.a, x, z, SA); trailNear264(TRAILS264.b, x, z, SB);
  const onA = SA.d < C.lane, onB = SB.d < C.lane;
  const trail = onA && (!onB || SA.d <= SB.d) ? 'a' : onB ? 'b' : null;
  const n = trail === 'b' ? SB : SA;
  const pinch = trail !== null && inPinch264(x, z);
  const anchor = anchorOf264(x, z, cols);
  return { trail, d: +n.d.toFixed(2), s: +n.s.toFixed(2), pinch, anchor, grade: trail ? (pinch ? 2 : 1) : 0 };
}
export function catchChance264({ lane = 0, pinch = false, bait = false, wary = false } = {}) {
  const C = TRAP264.catch, l = fin(lane, 9);
  if (!(l < C.lane)) return 0;
  let p = (pinch ? C.pinch : C.trail) * (l <= C.core ? 1 : C.edge) + (bait ? C.bait : 0);
  if (wary) p *= C.wary;
  return clamp(p, 0, C.max);
}
export function holdTime264(tree, leather = false) {
  const H = TRAP264.hold;
  return leather ? H.tree * H.leather : tree ? H.tree : H.stake;
}
export function panic264(v, d) {
  const N = TRAP264.noise, P = TRAP264.hold.panic, s = fin(v), m = fin(d, 999);
  if (s > N.run && m < N.runR) return P.run;
  if (s > N.walk && m < N.walkR) return P.walk;
  return 1;
}
export const snaredMul264 = (charge, caught) => (caught && fin(charge) >= TRAP264.snared.charge ? TRAP264.snared.mul : 1);
export function windFor264(n) {
  const k = Math.floor(fin(n)) >>> 0;
  let t = (k * 2654435761 + 0x9e3779b9) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); t = (t ^ (t >>> 14)) >>> 0;
  return (t & 1) ? 'w' : 'e';
}
export const windVec264 = (w) => (w === 'e' ? [-1, 0] : [1, 0]);
export const windName264 = (w) => (w === 'e' ? '東風（東から西へ）' : '西風（西から東へ）');
export const goodHide264 = (w) => (w === 'e' ? 'w' : 'e');
export function scentRate264(hx, hz, bx, bz, wx, wz) {
  const S = TRAP264.scent, rx = bx - hx, rz = bz - hz, d = Math.hypot(rx, rz);
  if (!Number.isFinite(d + wx + wz) || !(d < S.r)) return 0;
  if (d < 0.5) return S.rate + S.base;
  if ((rx * wx + rz * wz) / d < S.cos) return 0;
  return S.rate * (1 - d / S.r) + S.base;
}
export function noiseRate264(v, d, swinging = false) {
  const N = TRAP264.noise, s = fin(v), m = fin(d, 999);
  let r = 0;
  if (s > N.run && m < N.runR) r = N.runRate;
  else if (s > N.walk && m < N.walkR) r = N.rate * (1 - m / N.walkR) + N.base;
  if (swinging && m < N.swingR) r = Math.max(r, N.swingRate);
  return r;
}
export function sightRate264(hx, hz, bx, bz, facing, hidden, v) {
  const S = TRAP264.sight, rx = hx - bx, rz = hz - bz, d = Math.hypot(rx, rz);
  if (!Number.isFinite(d + facing) || !(d < S.r)) return 0;
  if (hidden && !(fin(v) > S.still)) return 0;
  if (d < 0.5) return S.rate;
  return (rx * Math.sin(facing) + rz * Math.cos(facing)) / d >= S.cos ? S.rate * (1.2 - d / S.r) : 0;
}
export function alarmStep264(a, rates, dt) {
  const d = fin(dt) > 0 ? Math.min(fin(dt), 0.25) : 0;
  const r = Math.max(0, fin(rates));
  const v = r > 0 ? fin(a) + r * d : fin(a) - TRAP264.alarm.decay * d;
  return clamp(v, 0, 1);
}
export function plan264(placed) {
  const out = [], B = TRAP264.bait, C = TRAP264.catch, P = { d: 0, s: 0, x: 0, z: 0 };
  if (!Array.isArray(placed)) return out;
  const baits = [];
  placed.forEach((p, i) => {
    if (!p || p.k !== 'b' || !Number.isFinite(p.x + p.z)) return;
    trailNear264(TRAILS264.a, p.x, p.z, P);
    if (P.d < C.lane) { baits.push({ s: P.s, on: true }); out.push({ type: 'eat', s: +Math.max(0, P.s - 0.6).toFixed(2), i }); }
    else if (P.d < B.offR) { baits.push({ s: P.s, on: false }); out.push({ type: 'detour', s: +P.s.toFixed(2), i, back: +(P.s + B.detour).toFixed(2) }); }
  });
  placed.forEach((p, i) => {
    if (!p || (p.k !== 's' && p.k !== 'l') || !Number.isFinite(p.x + p.z)) return;
    trailNear264(TRAILS264.a, p.x, p.z, P);
    if (!(P.d < C.lane)) return;
    const bait = baits.some((b) => b.on && b.s - P.s >= B.ahead[0] && b.s - P.s <= B.ahead[1]);
    const skip = baits.some((b) => !b.on && P.s > b.s - 0.5 && P.s < b.s + B.detour);
    if (skip) return;
    out.push({ type: 'snare', s: +P.s.toFixed(2), i, lane: +P.d.toFixed(2), pinch: inPinch264(p.x, p.z), bait });
  });
  out.sort((a, b) => a.s - b.s || (a.type === 'snare' ? -1 : 1));
  return out;
}
export const TRAP264_ITEMS = {
  snare264: { name: '括り罠', short: '罠', model: 'Spine', tint: 0x9aa0a4, scale: 0.55 },
  snareL264: { name: '革巻きの括り罠', short: '革罠', model: 'Spine', tint: 0x8a6440, scale: 0.6 },
  bait264: { name: '獣道の餌', short: '餌', model: 'Hide', tint: 0x7a3a28, scale: 0.42 },
  cleanHide264: { name: '傷のない猪皮', short: '無傷皮', model: 'Hide', tint: 0x7a5236, scale: 1.1 },
};
export const TRAP264_IDS = Object.keys(TRAP264_ITEMS);
export const TRAP264_ICONS = {
  snare264: '<svg viewBox="0 0 40 40"><ellipse cx="17" cy="24" rx="11" ry="7" fill="none" stroke="#2a2e32" stroke-width="4"/><ellipse cx="17" cy="24" rx="11" ry="7" fill="none" stroke="#a9b0b5" stroke-width="2"/><path d="M27 22 L35 8" stroke="#a9b0b5" stroke-width="2"/><rect x="32" y="6" width="4" height="26" rx="1.5" fill="#6a4c32" stroke="#2b1c10" stroke-width="1.5"/></svg>',
  snareL264: '<svg viewBox="0 0 40 40"><ellipse cx="17" cy="24" rx="11" ry="7" fill="none" stroke="#2b1a0e" stroke-width="5"/><ellipse cx="17" cy="24" rx="11" ry="7" fill="none" stroke="#9a6a40" stroke-width="3"/><path d="M8 22 L10 26 M14 18 L15 22 M22 18 L21 22 M27 23 L25 27" stroke="#5a3a20" stroke-width="1.4"/><path d="M27 22 L35 8" stroke="#a9b0b5" stroke-width="2"/></svg>',
  bait264: '<svg viewBox="0 0 40 40"><path d="M6 26 Q10 14 22 15 Q33 16 34 25 Q28 32 18 31 Q9 31 6 26 Z" fill="#8a3a2a" stroke="#3a120a" stroke-width="2"/><path d="M12 23 Q20 19 29 23" fill="none" stroke="#e0a070" stroke-width="1.6"/><circle cx="25" cy="20" r="1.6" fill="#f0c890"/></svg>',
  cleanHide264: '<svg viewBox="0 0 40 40"><rect x="5" y="12" width="30" height="16" rx="8" fill="#9a6a40" stroke="#2b170b" stroke-width="2"/><rect x="12" y="11" width="3" height="18" fill="#e8d098"/><rect x="25" y="11" width="3" height="18" fill="#e8d098"/><path d="M30 6 L32 10 L36 10 L33 13 L34 17 L30 15 L26 17 L27 13 L24 10 L28 10 Z" fill="#fff3c0" stroke="#7a6020" stroke-width="1"/></svg>',
};export const TRAP264_SOURCE = {
  snare264: '拠点の鍛冶台のそばで V（罠作り）。蒼鉄鉱1・トゲオイノシシの皮1。罠師の依頼を受けると一つもらえる',
  snareL264: '拠点の鍛冶台のそばで V（罠作り）。傷のない猪皮1・蒼鉄鉱1。木に結ばなくてもよく持つ',
  bait264: '拠点の鍛冶台のそばで V（罠作り）。焼き魚か幼獣の肉一つから二つ',
  cleanHide264: '獣道のイノシシを、括り罠に掛かっている間に仕留めると落とす。暴れて抜けた後では皮が裂ける',
};
export const RECIPES264 = [
  { id: 'snare264', any: [{ ore: 1, hide: 1 }], n: 1 },
  { id: 'bait264', any: [{ yakizakana: 1 }, { pigletMeat: 1 }, { yakizakanaL: 1 }], n: 2 },
  { id: 'snareL264', any: [{ cleanHide264: 1, ore: 1 }], n: 1 },
];
const cnt = (inv, id) => { const n = Math.floor(Number(inv && inv[id])); return Number.isFinite(n) && n > 0 ? n : 0; };
export function setFor264(inv, r) {
  if (!r) return null;
  for (const g of r.any) if (Object.entries(g).every(([it, n]) => cnt(inv, it) >= n)) return g;
  return null;
}
export const recipe264 = (id) => RECIPES264.find((r) => r.id === id) || null;
export function make264(inv, id) {
  const r = recipe264(id), g = setFor264(inv, r);
  if (!r || !g || !isObj(inv)) return { ok: false, id, n: 0, gave: null };
  for (const [it, n] of Object.entries(g)) inv[it] = cnt(inv, it) - n;
  inv[id] = cnt(inv, id) + r.n;
  return { ok: true, id, n: r.n, gave: g };
}
export function drops264(caught, cook) {
  const ids = caught ? ['hide', 'tusk', 'cleanHide264'] : ['hide', 'tusk'];
  if (cook?.on) for (let i = 0; i < cook.drop.boar; i++) ids.push('boarMeat286');
  return ids;
}
export const hidden264 = (id, on = TRAP264.on) => !on && TRAP264_IDS.includes(id);
export const REQ264 = [
  { id: 'trap264', title: '獣道の罠猟', kind: 'hunt', target: 'boar', cond: 'trap264', n: 1, gate: ['p:boar'], trust: 2, items: { ore: 2, chippedTusk: 1 },
    goal: '東の森の獣道で、罠に掛けたイノシシを仕留める',
    from: '罠師の権六', hint: '東の森の奥、水場へ下りる獣道に若いイノシシが夕暮れに通う。新しい跡のある道に罠と餌、風下に潜んで待て。' },
];
export function due264(S, on = TRAP264.on) {
  if (!on || !isObj(S) || !Array.isArray(S.board)) return false;
  return S.board.some((b) => b && b.id === TRAP264.req && b.take && !(fin(b.n) >= 1));
}
export function live264(S, st, on = TRAP264.on) {
  if (!on) return false;
  if (due264(S, on)) return true;
  return !!(isObj(S) && isObj(S.done) && S.done[TRAP264.req]) || !!(isObj(st) && st.kills > 0);
}
export const TRAP264_MARKS = {
  'trap264:trails': { page: '', place: true, seal: '罠', tag: '獣道', sub: '東の森の水場', label: '水場へ下る二本の獣道',
    text: '東の森の奥、尾根の裾から沢の終わりの水場へ下る獣道が二本並んでいる。足跡と糞と擦り跡で、今使われている道を見分ける。' },
  'trap264:fresh': { page: '', place: true, seal: '跡', tag: '新しい獣道', sub: '夕暮れに通う', label: '使われている獣道',
    text: '新しい蹄の跡、湿った糞、濡れた泥の擦り跡。若いイノシシが夕暮れに水場へ下りる道。岩と幹の間の狭い所が罠の置き場。' },
};
const K264 = { s: 1, l: 1, b: 1 };
export function trap264State(src) {
  const s = isObj(src) ? src : {};
  const n = (v, hi) => { const k = Math.floor(Number(v)); return Number.isFinite(k) ? Math.max(0, Math.min(hi, k)) : 0; };
  const placed = [];
  if (Array.isArray(s.placed)) for (const p of s.placed) {
    if (placed.length >= 4) break;
    const k = Array.isArray(p) ? p[0] : null, x = Array.isArray(p) ? Number(p[1]) : NaN, z = Array.isArray(p) ? Number(p[2]) : NaN;
    if (typeof k !== 'string' || !K264[k] || !Number.isFinite(x + z) || Math.abs(x) > 500 || Math.abs(z) > 500) continue;
    placed.push(Array.isArray(p) && p[3] === 1 && k !== 'b' ? [k, Math.round(x * 100) / 100, Math.round(z * 100) / 100, 1] : [k, Math.round(x * 100) / 100, Math.round(z * 100) / 100]);
  }
  return { told: s.told ? 1 : 0, read: n(s.read, (1 << SIGNS264.length) - 1), outing: n(s.outing, 99999), kills: n(s.kills, 9999), clean: n(s.clean, 9999),
    caught: n(s.caught, 9999), missed: n(s.missed, 9999), broke: n(s.broke, 9999), scented: n(s.scented, 9999), placed };
}
export function cleanTrap264(src) {
  if (!isObj(src)) return null;
  const s = trap264State(src);
  return s.told || s.read || s.outing || s.kills || s.caught || s.missed || s.broke || s.scented || s.placed.length ? s : null;
}
export const readOn264 = (read, trail) => SIGNS264.reduce((a, sg, i) => a + (sg.trail === trail && (fin(read) >> i) & 1 ? 1 : 0), 0);
