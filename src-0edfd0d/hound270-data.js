import { HOUND269 } from './hound269-data.js';
import { rayBlocked266 } from './trap266-data.js';
const Q270 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const HOUND270 = {
  on: HOUND269.on && !/[?&]hound270=0\b/.test(Q270),
  arrow: !/[?&]hound270ear=0\b/.test(Q270),
  gait: {
    walkV: 0.70, walkT: 0.667, runV: 1.23, runT: 0.375, sideV: 0.41, sideT: 1.167, swimV: 0.54, swimT: 1.583, turnT: 1.542,
    stride: { max: 1.75, from: 1.2, to: 5.5 }, rate: { walk: 2.4, run: 2.25, side: 2.6, swim: 2.4 },
    blend: [1.6, 3.3], side: [0.42, 0.72], turn: 0.9, turnW: 1.3, still: 0.35,
    lean: 0.055, leanMax: 0.2, pitch: 0.8, pitchMax: 0.3, run: 6.8,
  },
  life: { look: 0.85, ears: { prick: 0.35, back: -0.6 }, tail: { up: 0.5, tuck: -0.9 }, pant: 0.12 },
  water: { wade: 0.14, swim: 0.42, sink: 0.05, wadeK: 0.5, swimMax: 1.3, stroke: 0.5 },
  stuck: { want: 0.8, got: 0.3, t: 0.9, hop: 0.62, reach: 1.6, len: 1.9, s: 0.5, up: 0.42, route: 6, catch: 5, far: 30, near: 7 },
  view: { near: 28, min: 2.5, half: 0.5, vert: [-0.42, 0.38], yaws: [0.25, 0.5, 0.75, 1.0, 1.3], pitches: [0.34, 0.44, 0.55, 0.68], ease: 3.2, rate: 1.7, every: 0.25, letGo: 0.6, fern: 0.62, fernR: 1.8, pad: 0.2, crown: { r: 1.6, bot: 1.3 } },
  trample: { boar: 2.8, dog: 1.0, flat: 0.14, spread: 1.25 },
  bay: { dodge: [0.86, 0.5], tire: 50, lunge: [1.15, 0.75], come: 14, give: 80, limp: 0.55 },
  voice: { chops: [1, 4], gap: [0.17, 0.3], pause: [0.5, 1.3], bawl: 0.22, wander: 0.09, quick: 0.7 },
};
const G = HOUND270.gait;
export const strideK270 = (v) => 1 + (G.stride.max - 1) * sstep(G.stride.from, G.stride.to, fin(v));
export function gait270(v, side, w, swim, out = {}) {
  v = Math.max(0, fin(v)); side = fin(side); w = fin(w); swim = clamp(fin(swim), 0, 1);
  const k = strideK270(v);
  const sideShare = v > 1e-3 ? Math.abs(side) / v : 0;
  const kSide = sstep(G.side[0], G.side[1], sideShare) * sstep(0.15, 0.4, v);
  const kRun = sstep(G.blend[0], G.blend[1], v);
  const moving = sstep(0.08, G.still, v);
  const kTurn = (1 - moving) * sstep(G.turn * 0.6, G.turn, Math.abs(w));
  const along = moving * (1 - kSide);
  let walk = along * (1 - kRun), run = along * kRun, sl = moving * kSide * (side > 0 ? 1 : 0), sr = moving * kSide * (side > 0 ? 0 : 1);
  let tl = kTurn * (w > 0 ? 1 : 0), tr = kTurn * (w > 0 ? 0 : 1);
  let idle = Math.max(0, 1 - walk - run - sl - sr - tl - tr);
  if (swim > 0) { const d = 1 - swim; walk *= d; run *= d; sl *= d; sr *= d; tl *= d; tr *= d; idle *= d; }
  out.walk = walk; out.run = run; out.strafeL = sl; out.strafeR = sr; out.turnL = tl; out.turnR = tr; out.swim = swim; out.idle = idle;
  out.k = k;
  const fwd = Math.sqrt(Math.max(0, v * v - side * side));
  const strideW = G.walkV * G.walkT * k, strideR = G.runV * G.runT * k;
  const stride = strideW + (strideR - strideW) * kRun;
  const capW = G.rate.walk / G.walkT, capR = G.rate.run / G.runT, cap = capW + (capR - capW) * kRun;
  out.rate = Math.min(cap, (swim > 0 ? v : fwd) / Math.max(1e-3, stride));
  out.rateS = Math.min(G.rate.side / G.sideT, Math.abs(side) / (G.sideV * G.sideT));
  out.rateT = clamp(Math.abs(w) / G.turnW, 0.6, 1.8) / G.turnT;
  out.rateSw = clamp(v / G.swimV, 0.7, G.rate.swim) / G.swimT;
  return out;
}
export const lean270 = (w, v) => clamp(fin(w) * fin(v) * G.lean, -G.leanMax, G.leanMax);
export function water270(depth, out = {}) {
  const W = HOUND270.water, d = Math.max(0, fin(depth));
  out.swim = sstep(W.swim - 0.05, W.swim + 0.05, d);
  out.mode = d >= W.swim ? 'swim' : d > W.wade ? 'wade' : 'dry';
  out.k = d <= W.wade ? 1 : 1 - (1 - W.wadeK) * sstep(W.wade, W.swim, d);
  out.sink = out.mode === 'swim' ? W.sink : NaN;
  return out;
}
export const waterY270 = (ground, surface, swim) => (fin(swim) > 0 ? Math.max(fin(ground), fin(ground) + (fin(surface, ground) - HOUND270.water.sink - fin(ground)) * clamp(swim, 0, 1)) : fin(ground));
export function stuck270(S, dt, want, got, minWant = HOUND270.stuck.want) {
  const K = HOUND270.stuck;
  if (fin(want) >= minWant && fin(got) < fin(want) * K.got) S.t = fin(S.t) + fin(dt); else S.t = Math.max(0, fin(S.t) - fin(dt) * 2);
  return S.t >= K.t;
}
export function hopOver270(x, z, fx, fz, r, cols, ground) {
  const K = HOUND270.stuck;
  let best = null, bt = Infinity;
  if (!Array.isArray(cols)) return null;
  for (const c of cols) {
    if (!c || !(c.r > 0) || !Number.isFinite(c.x + c.z)) continue;
    let cx = c.x, cz = c.z;
    const ln = c.line;
    if (ln && Number.isFinite(ln.ax + ln.az + ln.ex + ln.ez + ln.il2)) { const t = clamp(((x - ln.ax) * ln.ex + (z - ln.az) * ln.ez) * ln.il2, 0, 1); cx = ln.ax + ln.ex * t; cz = ln.az + ln.ez * t; }
    const dx = cx - x, dz = cz - z, along = dx * fx + dz * fz, across = Math.abs(dx * fz - dz * fx);
    if (along < -0.1 || along > K.reach + c.r || across > c.r + r) continue;
    if (along >= bt) continue;
    const g = fin(ground ? ground(cx, cz) : 0), ct = Number.isFinite(c.top238) ? c.top238 : c.top, top = Number.isFinite(ct) ? ct - g : Infinity;
    bt = along; best = top <= K.hop && top > 0.05 ? c : null;
  }
  return best;
}
export const dodge270 = (r, limping, t) => {
  const B = HOUND270.bay, k = sstep(0, B.tire, fin(t)), p = B.dodge[0] + (B.dodge[1] - B.dodge[0]) * k;
  return fin(r, 1) < p * (limping ? B.limp : 1);
};
export const lungeK270 = (t) => { const B = HOUND270.bay; return B.lunge[0] + (B.lunge[1] - B.lunge[0]) * sstep(0, B.tire, fin(t)); };
export const tired270 = (t) => sstep(HOUND270.bay.tire * 0.35, HOUND270.bay.tire, fin(t));
export function volley270(rnd, excited = false) {
  const V = HOUND270.voice, R = typeof rnd === 'function' ? rnd : Math.random;
  const list = [];
  const q = excited ? V.quick : 1;
  let t = 0;
  const base = 1 + (R() * 2 - 1) * V.wander;
  if (R() < V.bawl && !excited) {
    list.push({ t: 0, kind: 'bawl', pitch: base * (0.9 + R() * 0.08), len: 0.42 + R() * 0.25 });
    t = list[0].len + 0.12;
    if (R() < 0.5) list.push({ t, kind: 'chop', pitch: base * (1.02 + R() * 0.06), len: 0.13 });
  } else {
    const n = V.chops[0] + Math.floor(R() * (V.chops[1] - V.chops[0] + 1));
    for (let i = 0; i < n; i++) {
      list.push({ t, kind: 'chop', pitch: base * (1.06 - i * 0.035 + (R() * 2 - 1) * 0.04), len: 0.11 + R() * 0.06 });
      t += (V.gap[0] + R() * (V.gap[1] - V.gap[0])) * q;
    }
  }
  const last = list[list.length - 1];
  list.pause = (last.t + last.len) + (V.pause[0] + R() * (V.pause[1] - V.pause[0])) * q;
  return list;
}
export function earCue270(lx, lz, yaw, x, z, out = {}) {
  const dx = x - lx, dz = z - lz, d = Math.hypot(dx, dz), s = Math.sin(yaw), c = Math.cos(yaw);
  const side = d > 1e-3 ? (dx * c - dz * s) / d : 0;
  out.d = d; out.front = d > 1e-3 ? (-dx * s - dz * c) / d : 1;
  out.pan = clamp(side * 0.85, -0.85, 0.85);
  out.cut = out.front < 0 ? Math.min(1800 * Math.pow(12000 / 1800, 1 + out.front), 900 * Math.pow(9000 / 900, 1 + out.front)) : Infinity;
  out.gain = Math.max(0.12, d <= 6 ? 1 : 1 / (1 + 0.0774 * (d - 6))) * (out.front < 0 ? 1 + 0.3 * out.front : 1);
  return out;
}
export function earTurn270(cue) {
  if (cue.front < -0.2 && Math.abs(cue.pan) < 0.6) return Math.PI * (cue.pan >= 0 ? -0.8 : 0.8);
  return -cue.pan * 1.1;
}
function seenAt(h, p, yaw, pitch, dist, cols) {
  const V = HOUND270.view;
  const cp = Math.cos(pitch), D = fin(dist, 6), hy = fin(h.y) + 1.45;
  const cx = h.x + Math.sin(yaw) * cp * D, cz = h.z + Math.cos(yaw) * cp * D, cy = hy + Math.sin(pitch) * D;
  const off = Math.abs(wrap(Math.atan2(p.x - cx, p.z - cz) - Math.atan2(h.x - cx, h.z - cz)));
  if (off > V.half) return false;
  const ex = p.x - cx, ez = p.z - cz, l2 = ex * ex + ez * ez;
  if (l2 > 1e-6) {
    const t = ((h.x - cx) * ex + (h.z - cz) * ez) / l2;
    if (t > 0 && t < 1) { const qx = cx + ex * t - h.x, qz = cz + ez * t - h.z; if (qx * qx + qz * qz < 0.42 * 0.42) return false; }
  }
  const L = Math.sqrt(l2), ty = fin(p.y) + fin(p.up, 0.35);
  const down = Math.atan2(cy - ty, Math.max(L, 1e-3)) - pitch;
  if (down < V.vert[0] || down > V.vert[1]) return false;
  if (L > V.fernR && cy - (cy - ty) * (1 - V.fernR / L) < fin(p.y) + V.fern) return false;
  return !rayBlocked266(cx, cy, cz, p.x, ty, p.z, cols, V.pad);
}
export function bayView270(h, b, g, yawNow, pitch, dist, cols, out = { yaw: 0, pitch: 0, seen: 0, need: false }) {
  const V = HOUND270.view;
  out.yaw = fin(yawNow); out.pitch = fin(pitch, 0.4); out.seen = 0; out.need = false;
  if (!h || !b || !g || !Number.isFinite(h.x + h.z + b.x + b.z + g.x + g.z)) return out;
  b.up = 0.45; g.up = 0.3;
  const both = (yaw, p) => (seenAt(h, b, yaw, p, dist, cols) ? 1 : 0) + (seenAt(h, g, yaw, p, dist, cols) ? 1 : 0);
  const p0 = clamp(out.pitch, V.pitches[0], V.pitches[V.pitches.length - 1]);
  const now = both(out.yaw, out.pitch);
  if (now === 2) { out.seen = 2; return out; }
  const mx = (b.x + g.x) / 2, mz = (b.z + g.z) / 2, base = Math.atan2(h.x - mx, h.z - mz);
  let best = -Infinity, bestSeen = now;
  const pitches = [p0, ...V.pitches.filter((p) => p > p0 + 0.02)];
  for (const p of pitches) {
    for (const o of [0, ...V.yaws]) for (const s of o ? [1, -1] : [1]) {
      const yaw = base + o * s, n = both(yaw, p);
      if (n < 2 && !(n > bestSeen)) continue;
      const sc = n * 10 - Math.abs(wrap(yaw - out.yaw)) - o * 0.3 - Math.abs(p - p0) * 3;
      if (sc > best) { best = sc; out.yaw = wrap(yaw); out.pitch = p; out.seen = n; bestSeen = n; }
    }
    if (bestSeen === 2) break;
  }
  out.need = out.seen > now;
  return out;
}
