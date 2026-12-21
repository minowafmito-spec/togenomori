const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const MODEL229 = {
  on: Q && Q.get('model229') === '0' ? 0 : 1,
  files: Object.freeze({ serow: 'serow229', macaque: 'macaque229' }),
};
export function critterFile229(kind, file, on = MODEL229.on) {
  const f = on ? MODEL229.files[kind] : null;
  return typeof f === 'string' && f ? f : file;
}
