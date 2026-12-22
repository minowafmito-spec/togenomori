const Q = typeof location !== 'undefined' ? location.search : '';
import { PHONE362 } from './phone362.js';
import { VIEW381 } from './load381.js';
export const flag345 = (search) => !/[?&]set345=0\b/.test(search || '');
export const SET345 = { on: flag345(Q) };
export const EASE345 = { hurt: 1, deal: 1, dodge: 0, aim: 1, st: 1, view: 1 };
export const AIM345 = { far: [4, 6.5], arc: [1.2, Math.PI], side: [0.9, 1.5], big: 1.5, step: 1.1, at: 0.85, turn: 14, snap: 1.2, head: 1.0 };
export const DODGE345 = { std: 0, long: 0.08, full: 0.16 };
export const VIEW345 = { near: 0.6, std: 1, far: 1.35 };
export const GROUP345 = ['dmg', 'deal', 'dodgeW', 'aimK', 'stK', 'lockRange', 'lockAim'];
export const PRESET345 = {
  easy: { dmg: 0.5, deal: 1.5, dodgeW: 'long', aimK: 'strong', stK: 0.5, lockRange: 1.5, lockAim: 1 },
  std: { dmg: 1, deal: 1, dodgeW: 'std', aimK: 'std', stK: 1, lockRange: 1, lockAim: 1 },
  hard: { dmg: 1.5, deal: 1, dodgeW: 'std', aimK: 'off', stK: 1, lockRange: 1, lockAim: 0 },
};
export function presetOf345(C) {
  for (const k in PRESET345) if (GROUP345.every((n) => String(C && C[n]) === String(PRESET345[k][n]))) return k;
  return '';
}
const num = (v, d) => (v === null || v === undefined || v === '' || typeof v === 'boolean' || !Number.isFinite(Number(v)) ? d : Number(v));
export function setEase345(C, E = EASE345) {
  if (!SET345.on || !C) { E.hurt = 1; E.deal = 1; E.dodge = 0; E.aim = 1; E.st = 1; E.view = 1; return E; }
  E.hurt = Math.max(0, num(C.dmg, 1)); E.deal = Math.max(0.1, num(C.deal, 1));
  E.dodge = DODGE345[C.dodgeW] || 0;
  E.aim = C.aimK === 'off' ? 0 : C.aimK === 'strong' ? 2 : 1;
  E.st = Math.max(0, Math.min(1, num(C.stK, 1)));
  E.view = VIEW345[C.view] || 1;
  return E;
}
export function loss345(n, hp, k = EASE345.hurt) {
  const v = k === 1 || !(n > 0) ? n : k === 0 ? 0 : Math.max(1, Math.round(n * k));
  return Math.max(0, Math.min(v, Math.max(0, hp - 1)));
}
export function keep345(h, st0, k = EASE345.st) {
  if (k === 1 || !Number.isFinite(st0) || !(h.st < st0)) return;
  h.st = st0 - (st0 - h.st) * k;
}
export const PREY345 = [];
export function prey345(id, list, o) {
  const p = { id, list, ok: () => true, r: 0.5, h: 0.6, close: 1.8, lockR: 30, ...o };
  if (!p.can) p.can = p.ok;
  const i = PREY345.findIndex((q) => q.id === id);
  if (i >= 0) PREY345[i] = p; else PREY345.push(p);
  return p;
}
export function holder345(b) {
  for (const p of PREY345) for (const q of p.list) if (q === b) return p.ok(b) ? p : null;
  return null;
}
export const lockR345 = (p, b) => (typeof p.lockR === 'function' ? p.lockR(b) : p.lockR);
export function off345(h, x, z) {
  const a = Math.atan2(x - h.pos.x, z - h.pos.z) - h.facing;
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
}
const P5 = { x: 0, z: 0 };
export function aimPrey345(h, cur, reach, out, big = false) {
  const S = EASE345.aim > 1 ? 1 : 0, far = reach + AIM345.far[S], arc = AIM345.arc[S], side = AIM345.side[S], hx = h.pos.x, hz = h.pos.z;
  let bs = Infinity, hit = false;
  if (cur) { const d = Math.hypot(cur.x - hx, cur.z - hz), a = off345(h, cur.x, cur.z); if (d < far && a < arc) bs = d + a * side - (big ? AIM345.big : 0); }
  for (let i = 0; i < PREY345.length; i++) {
    const p = PREY345[i];
    for (let k = 0; k < p.list.length; k++) {
      const b = p.list[k];
      if (!p.can(b)) continue;
      P5.x = b.x; P5.z = b.z;
      if (p.point) p.point(b, hx, hz, P5, h.facing);
      const d = Math.hypot(P5.x - hx, P5.z - hz), a = off345(h, P5.x, P5.z);
      if (!(d < far) || !(a < arc) || !(d + a * side < bs)) continue;
      bs = d + a * side; hit = true;
      out.set(P5.x, Number.isFinite(b.y) ? b.y : h.pos.y, P5.z);
    }
  }
  return hit ? out : cur;
}
export function part345(head, parts, h, reach, out) {
  const hx = h.pos.x, hz = h.pos.z;
  if (!SET345.on || head && Math.hypot(head.x - hx, head.z - hz) < reach + AIM345.head) return head;
  const S = EASE345.aim > 1 ? 1 : 0, arc = AIM345.arc[S], side = AIM345.side[S];
  let best = null, bs = Infinity;
  for (let i = 0; i < parts.length; i++) {
    const s = parts[i];
    if (!s || !s.c || 'on' in s && !s.on || !(Math.abs(s.c.y - (h.pos.y + 0.9)) < 2.2 + s.r * 0.5)) continue;
    const d = Math.hypot(s.c.x - hx, s.c.z - hz) - s.r, a = off345(h, s.c.x, s.c.z);
    if (d < reach + 1.5 && a < arc && d + a * side < bs) { bs = d + a * side; best = s; }
  }
  return best ? out.copy(best.c) : head;
}
export function lockRank345(d, a, front, game = false) { return d + a * 2 + (a > front ? (d < 9 ? 18 : 100) : 0) + (game ? 60 : 0); }
const K5 = { far: 4, arc: 1.2, side: 0.9, big: 0 };
export function aimK345() {
  if (!SET345.on) return null;
  const S = EASE345.aim > 1 ? 1 : 0;
  K5.far = AIM345.far[S]; K5.arc = AIM345.arc[S]; K5.side = AIM345.side[S]; K5.big = AIM345.big;
  return K5;
}
export function stepIn345(L, d, reach) {
  const more = d - L - reach * AIM345.at;
  return Number.isFinite(more) ? L + Math.max(0, Math.min(AIM345.step, more)) : L;
}
const FOG5 = { color: null, near: 0, far: 0 };
export function fogFor345(fog, k = EASE345.view) {
  if (PHONE362.on) { FOG5.color = fog.color; FOG5.near = fog.near * k * PHONE362.haze[0]; FOG5.far = fog.far * k * PHONE362.haze[1] * VIEW381.k; return FOG5; }
  if (k === 1) return fog;
  FOG5.color = fog.color; FOG5.near = fog.near * k; FOG5.far = fog.far * k;
  return FOG5;
}
export function fogSet345(fog, far, k = EASE345.view) {
  if (PHONE362.on) { fog.near *= PHONE362.haze[0]; fog.far *= PHONE362.haze[1] * VIEW381.k; }
  if (k === 1) return;
  fog.near *= k;
  fog.far = k < 1 ? fog.far * k : Math.min(fog.far * k, Math.max(fog.far, far * 0.97));
}
