import { flood298, bodies298, clearOf298, tilt298 } from './outer298.js';
import { KEEP319, ITEMS319 } from './keep319.js';
export function spots319(P, avoid = []) {
  if (!KEEP319.on || !P || !P.land) return [];
  const out = [], cache = new Map();
  for (const it of ITEMS319) {
    const s = P.spots.find((q) => q.land === it.id) || (it.alt && P.spots.find((q) => q.kind === 'find' && it.alt.test(q.name))); if (!s) continue;
    const bodies = bodies298(P.land, s.x, s.z, 24, cache), busy = [...avoid, ...P.finds, ...P.vantages, ...P.rests.map((r) => ({ x: r.spot[0], z: r.spot[1] })), ...(P.forge ? [{ x: P.forge.spot[0], z: P.forge.spot[1] }, { x: P.forge.forge[0], z: P.forge.forge[1] }] : [])];
    let best = null;
    for (const [R, swim] of [[14, false], [18, true]]) {
      if (best) break;
      const F = flood298(P.land, s.x, s.z, R, bodies, { swim });
      for (const [clr, tilt, apart] of [[1.2, 0.3, 4.6], [0.8, 0.45, 4], [0.45, 0.6, 3.2], [0.4, 0.8, 2.4]]) {
        let bc = Infinity;
        for (const c of F.at) {
          const k = Math.abs(c[4] - 4.2) + tilt298(c[0], c[1], 0.5) * 2; if (k >= bc || c[4] < 1.2 || c[3] > 0.02 || Math.abs(c[2] - s.y) > 4) continue;
          if (tilt298(c[0], c[1], 0.45) > tilt || !clearOf298(bodies, c[0], c[1], clr) || busy.some((b) => Math.hypot(b.x - c[0], b.z - c[1]) < apart)) continue;
          bc = k; best = c;
        }
        if (best) break;
      }
    }
    out.push({ id: it.id, name: s.name, x: best ? best[0] : s.x, z: best ? best[1] : s.z, y: best ? best[2] : s.y, sure: !!best, d: best ? best[4] : 0 });
  }
  return out;
}
