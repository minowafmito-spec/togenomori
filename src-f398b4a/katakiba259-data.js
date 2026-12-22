const Q259 = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
export const KATAKIBA259 = {
  on: !/[?&]katakiba259=0\b/.test(Q259),
  file: 'katakiba259w',
  model: 'KatakibaBlade',
  tip: 1.32, base: 0.15,
};
export const MAT259 = { lift: 1.35, metal: 1.0, rough: 0.85, normal: 1.2, env: 1.9, hiltRough: 1.0, hiltLift: 1.35 };
export const katakibaFile259 = (old, on = KATAKIBA259.on) => (on ? KATAKIBA259.file : old);
export const katakibaModel259 = (def, on = KATAKIBA259.on) => (on ? { tip: KATAKIBA259.tip, base: KATAKIBA259.base } : def);
export function mat259(M = MAT259) {
  const c = (v, d, a, b) => Math.min(b, Math.max(a, fin(v, d)));
  return { lift: c(M.lift, 1, 0.2, 3), metal: c(M.metal, 1, 0, 1), rough: c(M.rough, 1, 0.05, 2), normal: c(M.normal, 1, 0, 4),
    env: c(M.env, 1, 0, 3), hiltRough: c(M.hiltRough, 1, 0.05, 2), hiltLift: c(M.hiltLift, 1, 0.2, 3) };
}
export const oldSteel259 = (on = KATAKIBA259.on) => !on;
