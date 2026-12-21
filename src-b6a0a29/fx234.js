const Q = typeof location !== 'undefined' ? location.search : '';
export const FX234 = {
  on: !/[?&]fx234=0\b/.test(Q),
  rear: { rear: -0.98, fl: -1.2, flk: 0.7, fr: -1.08, frk: 0.85, splay: 0.5, strike: 0.38, strikeHz: 3.2,
    neckP: -0.58, headP: -0.5, hl: -0.3, hlk: -0.34 },
};
export function float234(charge, weak) {
  const full = charge >= 1;
  if (!FX234.on) return full ? 'big' : weak ? 'head' : '';
  if (weak) return full ? 'weak full' : 'weak';
  return full ? 'big' : '';
}
export function stagFlags234(weak, res, antler) {
  const r = res || {};
  return (weak || r.tine ? 1 : 0) | (r.killed ? 2 : 0) | (r.staggered || r.tine ? 4 : 0) | (antler ? 8 : 0) | (r.tine ? 128 : 0);
}
