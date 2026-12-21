const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const MODEL228 = {
  on: Q && Q.get('model228') === '0' ? 0 : 1,
  files: Object.freeze({ macaque: 'macaque228', tanuki: 'tanuki228' }),
};
export function critterFile228(kind, file, on = MODEL228.on) {
  const f = on ? MODEL228.files[kind] : null;
  return typeof f === 'string' && f ? f : file;
}
