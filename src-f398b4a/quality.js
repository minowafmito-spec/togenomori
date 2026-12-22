function detect() {
  const q = new URLSearchParams(location.search).get('q');
  if (q === 'low' || q === 'high') return q;
  if (PHONE362.on) return 'low';
  if (SET338.on && (SETTINGS.q === 'low' || SETTINGS.q === 'mid' || SETTINGS.q === 'high' || SETTINGS.q === 'lite')) return SETTINGS.q === 'low' || SETTINGS.q === 'lite' ? 'low' : 'high';
  const coarse = matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 8;
  return coarse || cores <= 4 || mem <= 4 ? 'low' : 'high';
}
import { SETTINGS, fixedPixelRatio, shadowSize } from './settings.js';
import { SET338 } from './set338.js';
import { PHONE362 } from './phone362.js';
import { LITE378 } from './lite378.js';
import { LOAD381, ease381, window381 } from './load381.js';
const level = detect();
export const QUALITY = level === 'low'
  ? { level, maxPixelRatio: 1.25, shadowMap: 1024, softShadows: false, coverDensity: 0.5, motes: 140 }
  : { level, maxPixelRatio: 2, shadowMap: 2048, softShadows: true, coverDensity: 1, motes: 260 };
if (SET338.on && SETTINGS.q === 'mid' && !/[?&]q=(low|high)\b/.test(location.search)) Object.assign(QUALITY, { mid338: true, maxPixelRatio: 1.5, shadowMap: 1024, softShadows: false, coverDensity: 0.75, motes: 200 });
if (PHONE362.on && level === 'low') Object.assign(QUALITY, PHONE362.quality, { phone: true, lite: PHONE362.lite });
QUALITY.shadowMap = shadowSize(QUALITY.shadowMap);
export const QUALITY_AUTO338 = (() => { if (LITE378.weak) return 'lite';   const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8; return coarse || cores <= 4 || mem <= 4 ? 'low' : 'high'; })();
export function makeResolutionGovernor(renderer) {
  const fixed = () => fixedPixelRatio(SETTINGS.res);
  const baseRatio = () => { const f = fixed(); return f ? Math.min(4, Math.max(0.25, f)) : Math.min(devicePixelRatio || 1, QUALITY.maxPixelRatio); };
  const P = PHONE362.on && level === 'low' ? PHONE362.ratio : null, low = P ? P.least : 0.75, slow = P ? P.slow : 0.028;
  let base = baseRatio(), ratio = P && !fixed() ? Math.min(base, P.first) : base, sum = 0, n = 0, cooldown = 3;
  let before = 0, noHelp = false, fast = 0;
  const V = P && LOAD381.view ? LOAD381.sight : null;
  let vs = 0, vn = 0;
  const set = (r) => { ratio = r; renderer.setPixelRatio(ratio); };
  set(ratio);
  return {
    get ratio() { return ratio; },
    reset() { base = baseRatio(); set(P && !fixed() ? Math.min(base, ratio) : base); sum = 0; n = 0; cooldown = 3; before = 0; noHelp = false; fast = 0; },
    sample(realDt, active) {
      if (V) {
        ease381(realDt);
        if (active && realDt <= 0.25 && !document.hidden) {
          vs += realDt; vn++;
          if (vs >= V.win) { const a = vs / vn; vs = 0; vn = 0; window381(a, !!fixed() || noHelp || ratio <= low || a >= slow); }
        }
      }
      if (fixed()) return;
      if (!active || realDt > 0.25 || document.hidden) return;
      if (cooldown > 0) { cooldown -= realDt; return; }
      sum += realDt; n++;
      if (sum < 2) return;
      const avg = sum / n;
      sum = 0; n = 0;
      if (before) {
        if (avg > before * 0.85) { set(Math.min(base, +(ratio + 0.25).toFixed(2))); noHelp = true; cooldown = 1.5; }
        before = 0;
        return;
      }
      if (avg < 0.014) {
        if (++fast >= 2 && ratio < base) { set(Math.min(base, +(ratio + 0.25).toFixed(2))); fast = 0; cooldown = 1.5; }
        return;
      }
      fast = 0;
      if (!noHelp && avg > 0.022 && avg < slow && ratio > low) {
        before = avg;
        set(Math.max(low, +(ratio - 0.25).toFixed(2)));
        cooldown = 1.5;
      }
    },
  };
}
