const Q = typeof location !== 'undefined' ? location.search : '';
export const UX232 = {
  on: !/[?&]ux232=0\b/.test(Q),
  refuge: { roamR: 13, liveR: 20, pen: 3 },
};
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const BEAR = { alive: false, x: 0, z: 0, pts: null };
export function setBear232(alive, x, z, pts) {
  BEAR.alive = !!alive && Number.isFinite(x) && Number.isFinite(z);
  BEAR.x = fin(x); BEAR.z = fin(z);
  if (pts) BEAR.pts = pts;
}
export function clearBear232() { BEAR.alive = false; BEAR.pts = null; }
export function refugePenalty232(x, z) {
  if (!UX232.on || !BEAR.alive || !Number.isFinite(x) || !Number.isFinite(z)) return 0;
  const R = UX232.refuge;
  if (Math.hypot(x - BEAR.x, z - BEAR.z) < R.liveR) return R.pen;
  const P = BEAR.pts;
  if (P) for (let i = 0; i < P.length; i++) if (Math.hypot(x - P[i][0], z - P[i][1]) < R.roamR) return R.pen;
  return 0;
}
export function firstHuntHold232(kills, awaitReturn) {
  if (!UX232.on) return false;
  const k = fin(kills, 0);
  return k <= 0 || (k === 1 && !!awaitReturn);
}
const SPOTS = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [0, -2]];
const hit = (a, b, pad) => a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.y0 < b.y1 + pad && a.y1 > b.y0 - pad;
export function layoutLabels232(labels, obstacles, pad = 1) {
  const placed = [], order = labels.map((l, i) => i).sort((a, b) => (fin(labels[b].pri) - fin(labels[a].pri)) || a - b);
  const obs = obstacles || [];
  for (const i of order) {
    const L = labels[i], w = fin(L.w, 10), h = fin(L.h, 12), dy = fin(L.dy, h), ady = Math.abs(dy) || h, sg = dy < 0 ? -1 : 1;
    L.show = false; L.px = fin(L.x); L.py = fin(L.y) + dy;
    if (!Number.isFinite(L.x + L.y)) continue;
    let done = false;
    for (let s = 0; s < SPOTS.length && !done; s++) {
      const [sx, sy] = SPOTS[s];
      const cx = L.x + sx * (w / 2 + 9), cy = L.y + (!sy ? 0 : sg * Math.sign(sy) * (ady + (Math.abs(sy) > 1 ? h : 0)));
      const r = { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
      let ok = true;
      for (let k = 0; k < obs.length && ok; k++) if (k !== L.own && hit(r, obs[k], pad)) ok = false;
      for (let k = 0; k < placed.length && ok; k++) if (hit(r, placed[k], pad)) ok = false;
      if (ok) { L.px = cx; L.py = cy; L.show = true; placed.push(r); done = true; }
    }
    if (!done && L.keep) { L.show = true; placed.push({ x0: L.px - w / 2, y0: L.py - h / 2, x1: L.px + w / 2, y1: L.py + h / 2 }); }
  }
  return labels;
}
export function labelsOverlap232(a, b) {
  return hit({ x0: a.px - a.w / 2, y0: a.py - a.h / 2, x1: a.px + a.w / 2, y1: a.py + a.h / 2 }, { x0: b.px - b.w / 2, y0: b.py - b.h / 2, x1: b.px + b.w / 2, y1: b.py + b.h / 2 }, 0);
}
export function lensInCrown232(trees, x, y, z, shrink = 0.95, pad = 0.3) {
  if (!trees || !Number.isFinite(x + y + z)) return false;
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    if (!t || (!t.bridge && !(t.leaves && t.leaves.length)) || !(t.r > 0)) continue;
    if (y > fin(t.y) + fin(t.bottom) - pad && Math.hypot(x - t.x, z - t.z) < t.r * shrink) return true;
  }
  return false;
}
export const TRUNK232 = { in: 1.3, out: 1.45 };
export function bareTrunkFade232(t, lensD, faded) {
  if (!UX232.on || !t || t.solid || !t.hidden || !(t.r > 0) || !Number.isFinite(lensD)) return false;
  return lensD < t.r * (faded ? TRUNK232.out : TRUNK232.in);
}
export const FOOT_END232 = '<kbd>F</kbd> <button type="button" class="end232">閉じる</button>';
export function footFor232(i, n, next, end) {
  return fin(i, 0) >= fin(n, 1) - 1 ? end : next;
}
