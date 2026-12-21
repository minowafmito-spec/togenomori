const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const HORSE247 = {
  on: !/[?&]horse247=0\b/.test(Q),
  jump: { top: 1.0, r: 1.3, campZ: 18, deep: 1.6, deepGallop: 2.6, gallopV: 8, stepTop: 0.5, from: 1.2, go: 0.5, trotV: 4.4, jumpV: 4.8, walkV: 1.8,
    body: 0.5, gap: 0.12, room: 0.6, roomK: 0.12, lead: 1.0, stepLead: 0.6, minT: 0.5, maxT: 0.95, over: 0.35, h: 1.5, stepOver: 0.12,
    pitch: 0.3, stepPitch: 0.08, more: 0.5, water: 0.45, slope: 0.6, merge: 1.6, hang: 0.3, aim: 0.4 },
  look: 3.5, lookK: 0.6, near: 160, lanes: [0.8, 1.6, 2.4, 3.2], laneMax: 0.7, laneMin: 0.18, keep: 0.8,
  nav: { cells: 3, jumpK: 1.6, jumpC: 1.5 },
  wedge: { d: 1.5, t: 1.1, pickT: 8, jumpT: 0.9 },
  shy: { again: 6, k: 0.75, min: 3.5, sayAgain: 20, title: '馬が獣に怯えている', sub: 'そのまま駆け抜けるか、F で降りて戦う' },
  refuse: { title: 'に狙われている', big: '大型の獣', sub: '離れるか倒せば馬に乗れる' },
  deep: { probes: [1.0, 2.0, 3.2], margin: 0.1, wade: 0.3, again: 12, far: 25, title: '馬は深みに入らない', sub: '降りて泳ぐ（F で降りる）' },
  call: { margin: 0.8, min: 1.7, lastT: 2.5, inside: 0.4 },
  n: { jumps: 0, steps: 0, lanes: 0, shies: 0, deepStops: 0, arrivals: 0, lastSteps: 0, refused: 0, wedges: 0 },
};
export function stop247(mountR, stop) {
  const C = HORSE247.call;
  if (!HORSE247.on || !fin(mountR)) return stop;
  const s = Math.max(C.min, mountR - C.margin);
  return fin(stop) ? Math.min(stop, s) : s;
}
export function jumpable247(c, g) {
  const J = HORSE247.jump;
  if (!c || c.thin || c.line || c.prop || c.npc || c.f218 || c.s218 || c.s223 || c.fill236 || c.keep218 || c.q231 || c.wall230) return false;
  if (!fin(c.top) || !fin(g) || !fin(c.x + c.z + c.r) || !(c.z > J.campZ || c.x > 120  ) || !(c.r <= J.r) || !(c.r > 0)) return false;
  return c.top - g <= J.top;
}
export function near247(cols, x, z, reach, idx) {
  let n = 0;
  if (!cols || !idx || !fin(x + z + reach)) return 0;
  for (let i = 0; i < cols.length && n < idx.length; i++) {
    const c = cols[i];
    if (!c || !fin(c.r)) continue;
    let cx = c.x, cz = c.z;
    const L = c.line;
    if (L && fin(L.ax + L.az + L.ex + L.ez + L.il2)) {
      const t = clamp(((x - L.ax) * L.ex + (z - L.az) * L.ez) * L.il2, 0, 1);
      cx = L.ax + L.ex * t; cz = L.az + L.ez * t;
    }
    const dx = cx - x, dz = cz - z, R = reach + c.r;
    if (dx > R || dx < -R || dz > R || dz < -R || dx * dx + dz * dz > R * R) continue;
    idx[n++] = i;
  }
  return n;
}
export function span247(c, x, z, fx, fz, pad, o) {
  const R = c.r + pad, L = c.line;
  if (!(R > 0)) return false;
  if (!L || !fin(L.ax + L.az + L.ex + L.ez)) {
    const dx = c.x - x, dz = c.z - z, t = dx * fx + dz * fz, s = dx * fz - dz * fx;
    if (!(Math.abs(s) < R)) return false;
    const hc = Math.sqrt(R * R - s * s);
    o.a = t - hc; o.b = t + hc;
    return true;
  }
  const ax = L.ax - x, az = L.az - z, bx = ax + L.ex, bz = az + L.ez;
  const tA = ax * fx + az * fz, sA = ax * fz - az * fx, tB = bx * fx + bz * fz, sB = bx * fz - bz * fx;
  let lo = Infinity, hi = -Infinity;
  if (Math.abs(sA) < R) { const hc = Math.sqrt(R * R - sA * sA); lo = Math.min(lo, tA - hc); hi = Math.max(hi, tA + hc); }
  if (Math.abs(sB) < R) { const hc = Math.sqrt(R * R - sB * sB); lo = Math.min(lo, tB - hc); hi = Math.max(hi, tB + hc); }
  const et = tB - tA, es = sB - sA, el = Math.hypot(et, es);
  if (el > 1e-6) {
    const nt = -es / el, ns = et / el;
    for (let k = -1; k <= 1; k += 2) {
      const s0 = sA + ns * R * k, s1 = sB + ns * R * k;
      if ((s0 > 0 && s1 > 0) || (s0 < 0 && s1 < 0) || s0 === s1) continue;
      const u = s0 / (s0 - s1), t = tA + nt * R * k + et * u;
      lo = Math.min(lo, t); hi = Math.max(hi, t);
    }
  }
  if (!(hi > lo) || !fin(lo + hi)) return false;
  o.a = lo; o.b = hi;
  return true;
}
const SP = { a: 0, b: 0 };
export function scan247(cols, idx, n, x, z, fx, fz, reach, out) {
  const J = HORSE247.jump, o = out;
  o.n = 0; o.d0 = Infinity; o.d1 = Infinity; o.h = 0; o.dHard = Infinity;
  if (!cols || !fin(x + z + fx + fz)) return o;
  for (let i = 0; i < n; i++) {
    const c = cols[idx[i]];
    if (!c) continue;
    if (c.j247) {
      if (!span247(c, x, z, fx, fz, J.body, SP) || !(SP.b > 0.05) || SP.a > reach) continue;
      o.n++;
      if (SP.a < o.d0) { o.d0 = SP.a; o.d1 = SP.b; o.h = c.jH247 || 0; }
    } else {
      if (!span247(c, x, z, fx, fz, J.body + J.gap, SP) || !(SP.b > 0.05) || SP.a > reach) continue;
      if (SP.a < o.dHard) o.dHard = SP.a;
    }
  }
  if (!o.n) return o;
  for (let pass = 0; pass < 6; pass++) {
    let grew = false;
    for (let i = 0; i < n; i++) {
      const c = cols[idx[i]];
      if (!c || !c.j247 || !span247(c, x, z, fx, fz, J.body, SP)) continue;
      if (SP.b > 0.05 && SP.a <= o.d1 + J.merge && SP.a >= o.d0 - 1e-6) {
        if (SP.b > o.d1 + 1e-6) { o.d1 = SP.b; grew = true; }
        if ((c.jH247 || 0) > o.h) o.h = c.jH247 || 0;
      }
    }
    if (!grew) break;
  }
  if (o.d0 < 0) o.d0 = 0;
  return o;
}
export function jumpKind247(h, deep, v, wantV) {
  const J = HORSE247.jump;
  if (!HORSE247.on || !fin(h) || !fin(deep) || !fin(v) || !(v >= J.from) || !(h >= 0)) return 0;
  const w = fin(wantV) ? wantV : v;
  if (w >= J.trotV && h <= J.top && deep <= (Math.max(v, w) >= J.gallopV && v >= J.trotV ? J.deepGallop : J.deep)) return 2;
  if (h <= J.stepTop && deep <= J.deep) return 1;
  return 0;
}
export function flight247(kind, d0, d1, h, v, out) {
  const J = HORSE247.jump, o = out, len = fin(d1 - d0) ? Math.max(0, d1 - d0) : 0;
  const step = kind === 1;
  let vv = Math.max(fin(v) ? v : 0, step ? J.walkV : J.jumpV);
  const lead0 = step ? J.stepLead : J.lead;
  const lead = step ? lead0 : Math.max(lead0, (vv * J.minT - len) * 0.5);
  o.lead = lead;
  const before = clamp(fin(d0) ? d0 : 0, 0, lead);
  o.D = before + len + Math.max(before, lead0 * 0.6);
  if (!step && o.D / vv > J.maxT) vv = o.D / J.maxT;
  o.v = vv;
  o.T = o.D / vv;
  const hh = fin(h) ? Math.max(0, h) : 0;
  o.H = step ? hh + J.stepOver : Math.min(J.h, hh + J.over);
  o.P = step ? J.stepPitch : J.pitch * clamp(o.H / 1.0, 0.5, 1);
  return o;
}
export function arcY247(u, H) {
  if (!(u > 0) || !(u < 1) || !fin(H)) return 0;
  return H * Math.sin(Math.PI * u);
}
export function arcPitch247(u, P) {
  if (!(u > 0) || !(u < 1) || !fin(P)) return 0;
  return -P * Math.sin(2 * Math.PI * u) * (u < 0.5 ? 1 : 0.8);
}
export function laneAngle247(off, d) {
  if (!fin(off) || !fin(d) || off === 0) return 0;
  const a = clamp(Math.atan2(Math.abs(off) + 0.3, Math.max(1.5, d)), HORSE247.laneMin, HORSE247.laneMax);
  return off > 0 ? a : -a;
}
export function shy247(S, near, dt) {
  const Y = HORSE247.shy, d = fin(dt) && dt > 0 ? dt : 0;
  S.shyT = fin(S.shyT) ? Math.max(0, S.shyT - d) : 0;
  S.sayT = fin(S.sayT) ? Math.max(0, S.sayT - d) : 0;
  if (!HORSE247.on || !near || S.shyT > 0) return false;
  S.shyT = Y.again;
  HORSE247.n.shies++;
  return true;
}
export function deepAhead247(water, x, z, fx, fz, limit) {
  const D = HORSE247.deep;
  if (!water || !fin(x + z + fx + fz)) return false;
  for (let i = 0; i < D.probes.length; i++) {
    const w = water(x + fx * D.probes[i], z + fz * D.probes[i]);
    if (fin(w) && w > limit - D.margin) return true;
  }
  return false;
}
export function readout247(extra) {
  const o = { on: HORSE247.on, ...HORSE247.n };
  return extra ? Object.assign(o, extra) : o;
}
