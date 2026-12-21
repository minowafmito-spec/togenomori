const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
export const ROPE247 = {
  on: !/[?&]rope247=0\b/.test(Q) && !/[?&]rope24[13]=0\b/.test(Q) && !/[?&]vert238=0\b/.test(Q),
  post: { station: 4.5, fan: 0.6, pad: 0.42, len: 1.3, in: 0.7 },
  rappelFan: [0.35, -0.35, 0.7, -0.7, 1.05, -1.05],
  push: [0.5, 1.0, 1.5], pushDy: 0.85,
  tops: [
    { id: 'riverEnd', x: -53.4, z: 118.2, r: 3.2 },
    { id: 'basinWest', x: -23.2, z: 283, r: 3.6 },
  ],
  topDy: 0.7, topIn: 0.9, topLevel: 0.4,
  swim: { slow: 0.35, wait: 0.45, fan: [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.55, -1.55], near: 0.75, say: 1.6, every: 25,
    text: ['ここからは上がれない', '岸か、水面近くの低い岩を探す'], islet: ['この岩は水からは上がれない', '岸から T の鉤縄を掛ける'], end: ['川はここで行き止まり', '水面近くの平たい岩に泳ぎ寄ると上がれる'], endAt: [-58.5, 122.5], endR: 11 },
  cam: { rise: 0.4, pitch: 0.2, lead: 0.15 },
  out: { h: 1.0, h2: 0.35, step: 0.15, max: 1.65, rate: 10, back: 4 },
  low: { up: 2.4, el: 0.12, pen: 0.6, over: 0.04, k: 1.2, max: 0.6 },
  limb: { r: 0.62, h: [2.6, 6.2], out: [0.75, 1.9], gap: 14, want: 16, min: 12, near: 9, trunkR: 0.3 },
  press: { apex: 0.9, face: 0.75 },
  text: {
    crag: ['この岩肌には掛からない', '少し離れて、上の縁を狙って投げる'],
    roof: ['屋根や門には鉤が掛からない', '鉤縄は岩の縁、杭、太い枝に掛かる'],
  },
  n: { posts: 0, side: 0, station: 0, rappelPast: 0, rappelFan: 0, pushed: 0, open: 0, lowPen: 0, lowdropNo: 0, crag: 0, roof: 0, outRock: 0, swimFan: 0, swimSay: 0, pressTake: 0, limbs: 0, limbUse: 0, camHaul: 0 },
};
export function station247(x, z, pts) {
  if (!ROPE247.on || !pts || !fin(x + z)) return false;
  const r = ROPE247.post.station;
  for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p.limb) continue; const dx = p.x - x, dz = p.z - z; if (dx * dx + dz * dz <= r * r) return true; }
  return false;
}
export function side247(x0, z0, dx, dz, sEnd, pts, ax, az, S) {
  S.s = 0; S.o = 0;
  if (!ROPE247.on || !pts || !fin(x0 + z0 + dx + dz + sEnd)) return S;
  const P = ROPE247.post;
  let best = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (!fin(p.x + p.z) || (fin(ax + az) && Math.abs(p.x - ax) < 0.05 && Math.abs(p.z - az) < 0.05)) continue;
    const ex = p.x - x0, ez = p.z - z0, al = ex * dx + ez * dz, lat = -ex * dz + ez * dx, r = (fin(p.r) ? p.r : 0.3) + P.pad;
    if (!(al > 0.15) || !(al < sEnd - 0.3) || !(Math.abs(lat) < r)) continue;
    const o = lat - (lat >= 0 ? r : -r);
    if (Math.abs(o) > Math.abs(best)) { best = o; S.s = al; S.o = o; }
  }
  if (S.o !== 0) ROPE247.n.side++;
  return S;
}
export function sideAt247(S, s) {
  if (!S || !(S.o !== 0) || !fin(s)) return 0;
  const P = ROPE247.post, k = smooth(1 - Math.abs(s - S.s) / P.len) * smooth(s / P.in);
  return fin(k) ? S.o * k : 0;
}
export function swimState247() { return { t: 0, said: 1e9, px: NaN, pz: NaN, tried: false }; }
export function swimStall247(S, dt, x, z, pushing) {
  const C = ROPE247.swim;
  if (!ROPE247.on || !S || !(dt > 0)) return '';
  S.said += dt;
  const d = fin(S.px + S.pz) ? Math.hypot(x - S.px, z - S.pz) : Infinity;
  S.px = x; S.pz = z;
  if (!pushing || !(d < C.slow * dt)) { S.t = 0; S.tried = false; return ''; }
  S.t += dt;
  if (S.t >= C.say && S.said >= C.every) { S.said = 0; ROPE247.n.swimSay++; return 'say'; }
  if (S.t >= C.wait) return 'fan';
  return '';
}
export function swimText247(x, z, islets, ends) {
  const C = ROPE247.swim;
  if (islets) for (let i = 0; i < islets.length; i++) { const p = islets[i]; if (p && p.kind === 'rock' && Math.hypot(x - p.x, z - p.z) <= (fin(p.r) ? p.r : 1.5) + 1.6) return C.islet; }
  if (ends) for (let i = 0; i < ends.length; i++) { const e = ends[i]; if (e && e.at && e.text && Math.hypot(x - e.at[0], z - e.at[1]) <= e.r) return e.text; }
  return Math.hypot(x - C.endAt[0], z - C.endAt[1]) <= C.endR ? C.end : C.text;
}
export function limbPick247(cands) {
  const L = ROPE247.limb, out = [];
  if (!Array.isArray(cands)) return out;
  const ok = cands.filter((c) => c && fin(c.x + c.z + c.y + c.g + c.tx + c.tz) && c.y - c.g >= L.h[0] && c.y - c.g <= L.h[1]);
  const val = (c) => (fin(c.score) ? c.score : 0) + (c.near <= L.near ? 0.5 : 0);
  ok.sort((a, b) => val(b) - val(a) || a.x - b.x || a.z - b.z);
  const far = (c) => out.every((o) => Math.hypot(o.x - c.x, o.z - c.z) >= L.gap);
  const zones = [];
  for (const c of ok) if (!zones.includes(c.zone)) zones.push(c.zone);
  const share = Math.max(1, Math.floor(L.want / Math.max(1, zones.length)));
  for (const zn of zones) { let n = 0; for (const c of ok) { if (n >= share) break; if (c.zone === zn && far(c)) { out.push(c); n++; } } }
  for (const c of ok) { if (out.length >= L.want) break; if (!out.includes(c) && far(c)) out.push(c); }
  return out;
}
export function readout247() { return { on: ROPE247.on, n: { ...ROPE247.n } }; }
