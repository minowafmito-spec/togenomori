const Q233 = typeof location !== 'undefined' ? location.search : '';
export const QUEST233 = {
  on: !/[?&]quest233=0\b/.test(Q233),
  hunts: 1,
  maxPosted: 64,
};
export const GATE233 = {
  bear: ['k:bear', 'p:bear'],
  nushi: ['k:nushi', 'p:nushi', 'r:pool'],
  hihi: ['k:hihi', 'p:hihi', 'q:q.lookout.hihi'],
  gama: ['k:gama', 'yu'],
  plume: ['k:eagle', 'm:eagle:eyrie&m:eagle:feather|m:eagle:carcass|m:eagle:shadow'],
  orochi: ['k:serpent', 'p:serpent', 'r:lake&m:serpent:shed|m:serpent:swath'],
  onikuma: ['k:onikuma', 'm:oni:claw&m:oni:trail|m:oni:carcass'],
  stag: ['k:stag', 'p:stag'],
  oldboar234: ['k:boar'],
  rainhihi234: ['k:hihi', 'p:hihi', 'q:q.lookout.hihi'],
  hound269: ['k:boar'],
  trap264: ['k:boar'],
};
export const BIG233 = Object.keys(GATE233);
const num = (v) => { const n = Number(typeof v === 'function' ? v() : v); return Number.isFinite(n) ? n : 0; };
export const hunts233 = (ctx) => num(ctx && ctx.hunts);
const ONE = new Map();
function one(g) { let r = ONE.get(g); if (!r) { r = { gate: [g] }; ONE.set(g, r); } return r; }
function tok(g, c, legacy) {
  const k = g.slice(0, 2), v = g.slice(2);
  if (k === 'k:') return !!(c.fought && c.fought(v));
  if (k === 'm:') return !!(c.mark && c.mark(v));
  return !!legacy(one(g), c);
}
export function gate233(r, ctx, legacy) {
  if (!r || typeof r.id !== 'string' || !Object.hasOwn(GATE233, r.id)) return null;
  const c = ctx || {};
  if (hunts233(c) < QUEST233.hunts) return false;
  for (const alt of GATE233[r.id]) {
    let all = true;
    for (const part of alt.split('&')) {
      let any = false;
      for (const g of part.split('|')) if (tok(g, c, legacy)) { any = true; break; }
      if (!any) { all = false; break; }
    }
    if (all) return true;
  }
  return false;
}
export function posted233(S, id) {
  return !!S && ((Array.isArray(S.posted) && S.posted.includes(id)) || !!(S.done && S.done[id]) || (Array.isArray(S.board) && S.board.some((b) => b.id === id)));
}
const gated = (r) => r.gate.length > 0 || Object.hasOwn(GATE233, r.id);
export function pool233(S, pool) {
  const fresh = pool.filter((r) => !posted233(S, r.id));
  if (!fresh.length) return pool;
  const won = fresh.filter(gated);
  return won.length ? won : fresh;
}
export function post233(S, id) {
  if (!Array.isArray(S.posted)) S.posted = [];
  if (!S.posted.includes(id) && S.posted.length < QUEST233.maxPosted) S.posted.push(id);
}
export function prune233(S, open, byId) {
  const out = [];
  for (let i = S.board.length - 1; i >= 0; i--) {
    const b = S.board[i];
    if (b.take) continue;
    const r = byId(b.id);
    if (r && !open(r)) { S.board.splice(i, 1); out.push(b.id); }
  }
  return out;
}
export function clean233(src, out, valid) {
  if (!src || !Array.isArray(src.posted)) return out;
  const list = [];
  for (const id of src.posted) if (typeof id === 'string' && valid(id) && !list.includes(id) && list.length < QUEST233.maxPosted) list.push(id);
  if (list.length) out.posted = list;
  return out;
}
