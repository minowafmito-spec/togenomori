const Q235 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const REVISIT235 = {
  on: !/[?&]revisit235=0\b/.test(Q235),
  bladeFile: 'revisit235w',
};
export const KATAKIBA235 = { model: 'KatakibaBlade', tip: 1.32, base: 0.15 };
export const katakibaFile235 = (old, on = REVISIT235.on) => (on ? REVISIT235.bladeFile : old);
export const SLIP235 = { leapP: 0.75, cd: [5, 7.5], skid: 1.8, skidDur: 0.55, down: 2.0, rise: 0.55, tellAt: 0.05 };
export const slipDue235 = (rain, missed, on = REVISIT235.on) => !!on && rain === 1 && !!missed;
export function skidAt235(s) {
  const D = SLIP235.skidDur, u = Math.min(1, Math.max(0, fin(s) / D));
  return SLIP235.skid * (1 - (1 - u) * (1 - u));
}
export const leapP235 = (p, rain, on = REVISIT235.on) => (on && rain === 1 ? Math.max(fin(p), SLIP235.leapP) : p);
export const leapCd235 = (cd, rain, on = REVISIT235.on) => (on && rain === 1 ? SLIP235.cd : cd);
export const TUSK235 = { side: 1, cut: 0.45, cap: 0.92, jag: 0.13, scars: 6 };
const hash = (x, y, z) => {
  const s = Math.sin(Math.round(x * 1e4) * 12.9898 + Math.round(y * 1e4) * 78.233 + Math.round(z * 1e4) * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
function near(P, px, py, pz, out) {
  let best = Infinity, acc = 0, bs = 0, bi = 0, bf = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const l2 = Math.max(dx * dx + dy * dy + dz * dz, 1e-12), l = Math.sqrt(l2);
    const f = Math.min(1, Math.max(0, ((px - a.x) * dx + (py - a.y) * dy + (pz - a.z) * dz) / l2));
    const qx = a.x + dx * f - px, qy = a.y + dy * f - py, qz = a.z + dz * f - pz, d2 = qx * qx + qy * qy + qz * qz;
    if (d2 < best) { best = d2; bs = acc + f * l; bi = i; bf = f; }
    acc += l;
  }
  out[0] = best; out[1] = bs; out[2] = bi; out[3] = bf;
  return out;
}
const lineLen = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y, P[i].z - P[i - 1].z); return L; };
function at(P, s, o) {
  let acc = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    if (acc + l >= s || i === P.length - 1) {
      const f = l > 1e-9 ? Math.min(1, Math.max(0, (s - acc) / l)) : 0;
      o.x = a.x + (b.x - a.x) * f; o.y = a.y + (b.y - a.y) * f; o.z = a.z + (b.z - a.z) * f;
      o.dx = l > 1e-9 ? (b.x - a.x) / l : 0; o.dy = l > 1e-9 ? (b.y - a.y) / l : 0; o.dz = l > 1e-9 ? (b.z - a.z) / l : 1;
      return o;
    }
    acc += l;
  }
  return o;
}
export function snapTusk235(pos, tusk, lines, off, headCX, opt = TUSK235) {
  if (!pos || !tusk || !Array.isArray(lines) || !lines.length || pos.length % 3 || tusk.length < (pos.length / 3) * 2) return null;
  const ox = fin(off && off.x), oy = fin(off && off.y), oz = fin(off && off.z), cx = fin(headCX);
  let pick = -1, pl = 0;
  for (let k = 0; k < lines.length; k++) {
    const P = lines[k] && lines[k].P;
    if (!Array.isArray(P) || P.length < 2 || !P.every((p) => p && Number.isFinite(p.x + p.y + p.z))) continue;
    const L = lineLen(P);
    if ((P[P.length - 1].x - cx) * opt.side > 0 && L > pl) { pl = L; pick = k; }
  }
  if (pick < 0 || !(pl > 1e-3)) return null;
  const P = lines[pick].P, cutS = pl * Math.min(0.95, Math.max(0.05, fin(opt.cut, 0.5)));
  const C = at(P, cutS, {}), Q = {}, nr = [0, 0, 0, 0], nr2 = [0, 0, 0, 0];
  const out = Float32Array.from(pos);
  let n = 0;
  for (let i = 0, m = pos.length / 3; i < m; i++) {
    if (!(tusk[i * 2 + 1] > 0.5)) continue;
    const px = pos[i * 3] + ox, py = pos[i * 3 + 1] + oy, pz = pos[i * 3 + 2] + oz;
    near(P, px, py, pz, nr);
    const d2 = nr[0], s = nr[1];
    let mine = true;
    for (let k = 0; k < lines.length && mine; k++) {
      if (k === pick || !lines[k] || !Array.isArray(lines[k].P) || lines[k].P.length < 2) continue;
      if (near(lines[k].P, px, py, pz, nr2)[0] < d2) mine = false;
    }
    if (!mine || !(s > cutS)) continue;
    at(P, s, Q);
    const u = Math.min(1, (s - cutS) / Math.max(pl - cutS, 1e-6));
    const k = 1 - (1 - opt.cap) * u;
    const jag = (hash(px, py, pz) - 0.35) * opt.jag * pl * (0.4 + 0.6 * u);
    const nx = C.x + (px - Q.x) * k + C.dx * jag, ny = C.y + (py - Q.y) * k + C.dy * jag, nz = C.z + (pz - Q.z) * k + C.dz * jag;
    if (!Number.isFinite(nx + ny + nz)) continue;
    out[i * 3] = nx - ox; out[i * 3 + 1] = ny - oy; out[i * 3 + 2] = nz - oz;
    n++;
  }
  return n ? { snapped: out, n, line: pick, len: pl } : null;
}
