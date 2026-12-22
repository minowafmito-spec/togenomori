const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const GENZO226 = {
  on: Q && Q.get('genzo226') === '0' ? 0 : 1,
  id: 'genzo',
  file: 'genzo226w',
  keen: Object.freeze({ below: 0.5, mul: 1.4 }),
};
export const GENZO_BLADE = GENZO226.id;
export const GENZO226_GIFT = Object.freeze({
  name: '源蔵の山刀',
  text: '源蔵が最後に古老へ託した山刀。刃は研ぎ減って薄く、柄には色の抜けた赤い紐が巻き直してある。持ち物の「武器」から手にできる。',
});
export const GENZO226_TOAST = '持ち物の「武器」で手にできる。最後の頁は「記録」に';
export function hiddenGenzo226(id, owned, on = GENZO226.on) {
  if (id !== GENZO_BLADE) return false;
  return !on || !(Array.isArray(owned) && owned.includes(id));
}
export function genzoGrant226(owned, s223, on = GENZO226.on) {
  if (!on || !Array.isArray(owned) || !s223 || !s223.end) return false;
  if (owned.includes(GENZO_BLADE)) return false;
  owned.push(GENZO_BLADE);
  return true;
}
export function keenMul226(charge, keen = GENZO226.keen) {
  if (!keen) return 1;
  const below = Number(keen.below), mul = Number(keen.mul);
  if (!Number.isFinite(below) || !Number.isFinite(mul) || mul <= 0) return 1;
  const c = Number.isFinite(charge) ? charge : 0;
  return c < below ? mul : 1;
}
