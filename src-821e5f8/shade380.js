import { PHONE362 } from './phone362.js';
export const SHADE380 = {
  on: !(typeof location !== 'undefined' && /[?&]shade380=0\b/.test(location.search)),
  most: 14, least: 0.35, slack: 0.5,
  fade: 0.86, keep: 0.96, far: 1e9,
  at: [30, 600], cell: 8,
};
const LIVE = 1, STILL = 2;
export const half380 = (r) => r * 1.6 + 0.45;
export function reach380(r, off, half, P = PHONE362, S = SHADE380) {
  return Math.max(2, (Math.max(P.near, r * P.size) - P.hyst - off - half) * S.keep);
}
export function pair380(bodies, things, S = SHADE380) {
  const out = new Int32Array(bodies.length).fill(-1), grid = new Map(), C = S.cell, span = Math.ceil((S.most + S.slack) / C);
  for (let i = 0; i < things.length; i++) {
    const t = things[i];
    if (!(t.r > 0) || t.r > S.most || !Number.isFinite(t.x + t.z)) continue;
    const k = Math.floor(t.x / C) + ',' + Math.floor(t.z / C);
    const L = grid.get(k); if (L) L.push(i); else grid.set(k, [i]);
  }
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    if (b.tree === true || !Number.isFinite(b.x + b.z + b.r)) continue;
    const gx = Math.floor(b.x / C), gz = Math.floor(b.z / C), least = S.least * half380(b.r);
    let best = -1, bd = Infinity;
    for (let u = -span; u <= span; u++) for (let v = -span; v <= span; v++) {
      const L = grid.get((gx + u) + ',' + (gz + v)); if (!L) continue;
      for (let j = 0; j < L.length; j++) {
        const t = things[L[j]], d = Math.hypot(t.x - b.x, t.z - b.z);
        if (d <= t.r + S.slack && t.r >= least && d < bd) { bd = d; best = L[j]; }
      }
    }
    out[i] = best;
  }
  return out;
}
export function things380(scene) {
  const out = [];
  const one = (o) => {
    const e = o.p362; if (e === undefined || e === null) return;
    if (e.box === true) { for (let i = 0; i < o.children.length; i++) one(o.children[i]); return; }
    if ((e.kind === LIVE || e.kind === STILL) && e.r > 0 && Number.isFinite(e.x + e.z + e.r)) out.push({ x: e.x, z: e.z, r: e.r });
  };
  for (let i = 0; i < scene.children.length; i++) one(scene.children[i]);
  return out;
}
export function apply380(mesh, things, S = SHADE380) {
  const d = mesh && mesh.userData ? mesh.userData.shade380 : null, a = d && mesh.geometry ? mesh.geometry.attributes.aReach380 : null;
  if (!d || !a) return null;
  const pr = pair380(d.bodies, things, S), arr = a.array;
  let n = 0;
  for (let i = 0; i < d.bodies.length; i++) {
    const c = d.bodies[i], t = pr[i] < 0 ? null : things[pr[i]];
    if (t) n++;
    arr.fill(t ? reach380(t.r, Math.hypot(t.x - c.x, t.z - c.z), half380(c.r), PHONE362, S) : S.far, i * d.per, (i + 1) * d.per);
  }
  a.needsUpdate = true;
  return { bodies: d.bodies.length, paired: n, things: things.length };
}
const ST = { n: 0, mesh: undefined, last: null };
export function step380(scene) {
  if (!SHADE380.on || !PHONE362.on || !scene) return null;
  ST.n++;
  if (ST.n !== SHADE380.at[0] && ST.n !== SHADE380.at[1]) return null;
  if (!ST.mesh || ST.mesh.parent !== scene) ST.mesh = scene.children.find((o) => o.name === 'ContactShade') || null;
  if (!ST.mesh) return null;
  ST.last = apply380(ST.mesh, things380(scene));
  return ST.last;
}
export const read380 = () => ({ on: SHADE380.on && PHONE362.on, frames: ST.n, last: ST.last });
if (typeof window !== 'undefined') window.__shade380 = read380;
