export const HUNTER288 = {
  on: true,
  coat: 4.6,
  hood: 1.6,
  trousers: 2.8,
  leather: 4.2,
  scarf: 1.8,
  sunShare: 0.25,
  night: 0.7,
  fill: 0.15,
  fillWarm: 0.3,
  knee: [0.05, 0.14],
  sat: 1.05,
  hold: 0.75,
  wrap: 2.5,
  wrapW: 0.6,
  rim: 5.0,
  rimPow: 3.0,
  cap: 0.1,
};
const fin = (v, d) => (v !== null && v !== '' && typeof v !== 'boolean' && Number.isFinite(+v) ? +v : d);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export function hunter288On(search) {
  try { return new URLSearchParams(search || '').get('hunter288') !== '0'; } catch (e) { return true; }
}
export function pack288(T = HUNTER288, baked = true) {
  const k = Array.isArray(T.knee) ? T.knee : [];
  const k0 = Math.max(0, fin(k[0], 0.05));
  return {
    a: [T.on && baked ? 1 : 0, Math.max(0, fin(T.coat, 1)), Math.max(0, fin(T.hood, 1)), Math.max(0, fin(T.trousers, 1))],
    b: [Math.max(0, fin(T.leather, 1)), Math.max(0, fin(T.scarf, 1)), clamp(fin(T.sunShare, 0), 0, 1), Math.max(0, fin(T.fill, 0))],
    c: [k0, Math.max(k0 + 1e-4, fin(k[1], 0.14)), clamp(fin(T.sat, 1), 0, 3), clamp(fin(T.hold, 0), 0, 1)],
    d: [Math.max(0, fin(T.wrap, 0)), Math.max(0, fin(T.rim, 0)), clamp(fin(T.rimPow, 3), 0.5, 16), Math.max(0, fin(T.cap, 0))],
    e: [clamp(fin(T.fillWarm, 0), 0, 1), clamp(fin(T.night, 1), 0, 1), 0, 0],
  };
}
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function lift288(region, shade = 1, lum = 0, sun = 4, T = HUNTER288) {
  const P = pack288(T);
  if (P.a[0] < 0.5) return 1;
  const K0 = region === 'hood' ? P.a[2] : region === 'trousers' ? P.a[3] : region === 'leather' ? P.b[0] : region === 'scarf' ? P.b[1] : P.a[1];
  const day = clamp(fin(sun, 0) / 2, 0, 1);
  const K = 1 + (K0 - 1) * (P.e[1] + (1 - P.e[1]) * day);
  const sh = 1 + (clamp(fin(shade, 1), 0, 1) - 1) * day;
  const dark = 1 - smooth(P.c[0], P.c[1], Math.max(0, fin(lum, 0)));
  const share = region === 'hood' ? 0 : P.b[2];
  const w = (share + (1 - share) * sh) * dark;
  return 1 + (K - 1) * w;
}
