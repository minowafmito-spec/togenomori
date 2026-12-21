import { WEAPONS } from './rules.js';
import { REVISIT234, rainCharge234 } from './revisit234-data.js';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const CRAFT219 = {
  on: Q && Q.get('craft219') === '0' ? 0 : 1,
  ids: Object.freeze(['kuzure', 'shinobi', 'satsu']),
  fell: {
    minCharge: 0.95,
    boarT: 2.6,
    boarRoll: 0.95,
    boarSink: 0.12,
    boarGuard: 6,
    bearT: 2.2,
    bearGuard: 6,
  },
  sense: 0.6,
  ambush: 1.5,
  deerAmbush: 2.5,
  window: 1.5,
  quick: 0.45,
};
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : NaN);
export const hidden219 = (id) => !CRAFT219.on && CRAFT219.ids.includes(id);
export function fells(trait, charge) {
  if (!CRAFT219.on || !trait || !trait.fell) return false;
  const c = num(charge);
  return Number.isFinite(c) && c >= CRAFT219.fell.minCharge;
}
export const BOAR_NO_FELL = Object.freeze(['charging', 'gore', 'rage', 'roar', 'stagger', 'skid', 'dead']);
export function boarFells(trait, charge, state, sinceStagger) {
  if (!fells(trait, charge) || typeof state !== 'string' || BOAR_NO_FELL.includes(state)) return false;
  const s = num(sinceStagger);
  return !Number.isFinite(s) || s > CRAFT219.fell.boarGuard;
}
export function senseMul(trait) {
  if (!CRAFT219.on || !trait || !trait.quiet) return 1;
  const k = num(CRAFT219.sense);
  return k > 0 && k <= 1 ? k : 1;
}
export function ambushMul(trait, base) {
  const b = num(base);
  if (!CRAFT219.on || !trait || !trait.quiet) return b > 0 ? b : 1;
  const k = b > 0 ? num(CRAFT219.deerAmbush) : num(CRAFT219.ambush);
  return k > 0 ? Math.max(k, b > 0 ? b : 1) : b > 0 ? b : 1;
}
export function chargeTimeOf(weaponId, sinceDodge) {
  const w = typeof weaponId === 'string' && Object.hasOwn(WEAPONS, weaponId) ? WEAPONS[weaponId] : WEAPONS.hunter;
  const ct = num(w.chargeTime) > 0 ? w.chargeTime : 1;
  const ct1 = quickCharge(w.trait, sinceDodge) ? ct * CRAFT219.quick : ct;
  return REVISIT234.on && w.trait && w.trait.rain ? ct1 * rainCharge234(w.trait, REVISIT234.rainNow) : ct1;
}
export function quickCharge(trait, sinceDodge) {
  if (!CRAFT219.on || !trait || !trait.counter) return false;
  const s = num(sinceDodge);
  return Number.isFinite(s) && s >= 0 && s <= CRAFT219.window;
}
