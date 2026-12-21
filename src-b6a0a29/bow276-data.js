const Q276 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const BOW276 = {
  on: !/[?&]bow276=0\b/.test(Q276) && !/[?&]bow275=0\b/.test(Q276),
  blood: {
    drip: 0.9, size: [0.36, 0.56], leaf: { n: [2, 4], r: 0.75, size: [0.09, 0.16], top: [0.7, 1.0] },
    trunk: { r: 1.1, y: [0.45, 0.95], size: [0.12, 0.22, 0.2, 0.42] },
    fresh: 0x9c130b, old: 0x4a0905, glow: 0x3c0402, age: 150, lit: 0x7a1408, look: 5.5, near: 7,
  },
  part: { line: 1.15, near: 2.0, past: 1.0, flat: 0.12, spread: 1.3, back: 2.0, every: 0.1, cone: 0.16, far: 70, ring: 1.3, ringFlat: 0.4, up: 0.75 },
  fletch: { len: 0.15, h: 0.034, at: 0.025, color: 0xf3efe4 },
  streak: { w: 0.016, n: 4, color: 0xfff4dc, glow: 0x6a6252 },
  pose: { anchor: [0.07, 0.035, 0.1], wristBack: 0.07, elbowY: -0.3, kneeY: -0.43, ankleY: -0.82, blend: 0.035, pole: [1, 0.35], restNock: 0.12, stance: 1.42 },
  fall: { run: 0.55, slide: 3.2, fold: 0.45, pitch: 0.5, drop: 0.22, roll: 0.55, bounce: 0.09, settle: 0.45 },
  limp: { dip: 0.055, roll: 0.07, head: 0.3, every: [3.2, 6], stumble: 0.6, pitch: 0.42, slow: 0.55 },
};
export function bloodColour276(age, lit = 0, B = BOW276.blood) {
  const k = sstep(0, B.age, fin(age));
  const mix = (a, b, t) => {
    const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t, g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t, bl = (a & 255) + ((b & 255) - (a & 255)) * t;
    return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
  };
  const glow = mix(B.glow, 0, k), l = clamp(fin(lit), 0, 1);
  return { colour: mix(B.fresh, B.old, k), glow: mix(glow, B.lit, l) };
}
export function leafSpots276(seed, B = BOW276.blood) {
  let s = (Math.floor(fin(seed) * 9301) + 49297) >>> 0;
  const rn = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const L = B.leaf, n = L.n[0] + Math.floor(rn() * (L.n[1] - L.n[0] + 1)), out = [];
  for (let i = 0; i < n; i++) {
    const a = rn() * Math.PI * 2, r = L.r * Math.sqrt(rn());
    out.push([Math.sin(a) * r, Math.cos(a) * r, L.size[0] + rn() * (L.size[1] - L.size[0])]);
  }
  return out;
}
export function trailWords276(hx, hz, drops, yaw, look = BOW276.blood.look) {
  if (!Array.isArray(drops) || drops.length < 2) return '';
  let bi = -1, bd = look;
  for (let i = 0; i < drops.length; i++) { const d = Math.hypot(drops[i][0] - hx, drops[i][1] - hz); if (d < bd) { bd = d; bi = i; } }
  if (bi < 0) return '';
  const j = Math.min(drops.length - 1, bi + 2), i0 = j === bi ? Math.max(0, bi - 1) : bi;
  const dx = drops[j][0] - drops[i0][0], dz = drops[j][1] - drops[i0][1];
  if (Math.hypot(dx, dz) < 0.2) return '';
  const rel = Math.atan2(Math.sin(Math.atan2(dx, dz) - fin(yaw)), Math.cos(Math.atan2(dx, dz) - fin(yaw)));
  const way = Math.abs(rel) < 0.6 ? '前へ' : Math.abs(rel) > 2.5 ? '後ろへ' : rel > 0 ? '左手へ' : '右手へ';
  return '血の跡 ' + Math.max(1, Math.round(bd)) + 'm 先、' + way + '続く';
}
export function onAim276(px, pz, ax, az, bx, bz, P = BOW276.part) {
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
  if (!(L > 1e-4)) return false;
  const ux = dx / L, uz = dz / L, qx = px - ax, qz = pz - az, t = qx * ux + qz * uz;
  if (t < P.near || t > L + P.past) return false;
  return Math.abs(qx * uz - qz * ux) <= P.line;
}
export function aimedDeer276(cx, cy, cz, dir, deer, P = BOW276.part) {
  let best = -1, bk = P.far;
  for (let i = 0; i < deer.length; i++) {
    const m = deer[i], rx = m[0] - cx, ry = m[1] - cy, rz = m[2] - cz, k = rx * dir[0] + ry * dir[1] + rz * dir[2];
    if (!(k > 1) || k > bk) continue;
    const off = Math.hypot(rx - dir[0] * k, ry - dir[1] * k, rz - dir[2] * k);
    if (off < Math.max(1.2, Math.tan(P.cone) * k)) { bk = k; best = i; }
  }
  return best;
}
export function twoBone276(a, b, d) {
  const lo = Math.abs(a - b) + 1e-4, hi = a + b - 1e-4, dd = clamp(fin(d), lo, hi);
  const x = (a * a - b * b + dd * dd) / (2 * dd);
  return { d: dd, x, h: Math.sqrt(Math.max(0, a * a - x * x)) };
}
export function knee276(a, b, D) {
  const t = twoBone276(a, b, D);
  const alpha = Math.acos(clamp(t.x / a, -1, 1));
  const gamma = Math.acos(clamp((a * a + b * b - t.d * t.d) / (2 * a * b), -1, 1));
  return { alpha, beta: Math.PI - gamma, foot: Math.PI - gamma - alpha, d: t.d };
}
export function fall276(t, F = BOW276.fall) {
  const tt = fin(t);
  const speed = tt < F.run ? 1 - sstep(0, F.run, tt) * 0.65 : Math.max(0, 0.35 * (1 - (tt - F.run) / F.fold));
  const f = sstep(F.run * 0.45, F.run + F.fold, tt);
  const r0 = F.run + F.fold * 0.55, u = clamp((tt - r0) / F.roll, 0, 1);
  let roll = u * u;
  const after = tt - r0 - F.roll;
  if (after > 0) roll = 1 + F.bounce * Math.exp(-after * 9) * Math.sin(after * 22) / 1.45;
  const pitch = F.pitch * f * (1 - 0.7 * clamp(u, 0, 1));
  return { pitch, dy: -F.drop * f, roll, speed, done: tt > r0 + F.roll + F.settle };
}
export const fallTime276 = (F = BOW276.fall) => F.run + F.fold * 0.55 + F.roll + F.settle;
export function limp276(g, L = BOW276.limp) {
  const p = fin(g) % 1, dip = Math.max(0, Math.sin(p * Math.PI * 2)) ** 2;
  return { dy: -L.dip * dip, roll: L.roll * dip };
}
export function stumble276(s, L = BOW276.limp) {
  const u = clamp(fin(s) / L.stumble, 0, 1), k = Math.sin(u * Math.PI) * (1 - u * 0.3);
  return { pitch: L.pitch * k, dy: -0.12 * k };
}
