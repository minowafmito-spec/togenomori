const off = typeof location !== 'undefined' && new URLSearchParams(location.search).get('look224') === '0';
export const LOOK224 = {
  on: off ? 0 : 1,
  file: 'fern224',
  litterSat: 0.62, litterVal: 0.92,
  fernTint: [0.6, 0.62, 0.6], fernSat: 0.8,
};
export function look224Desat(c, k, v = 1) {
  const L = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  return c.map((x) => Math.max(0, (L + (x - L) * k) * v));
}
if (typeof window !== 'undefined') window.__look224 = LOOK224;
