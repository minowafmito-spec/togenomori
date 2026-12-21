const KEY = 'toge-settings';
import { norm338 } from './set338.js';
export const RES_OPTIONS = [
  ['auto', '自動（端末に合わせて調整）'],
  ['x0.75', '0.75倍'], ['x1', '1倍'], ['x1.5', '1.5倍'], ['x2', '2倍'],
  ['w1280', '横 1280'], ['w1920', '横 1920'], ['w2048', '横 2048'], ['w2560', '横 2560'], ['w3840', '横 3840'],
];
export const SHADOW_OPTIONS = [['auto', '自動'], ['1024', '1024 × 1024'], ['2048', '2048 × 2048'], ['4096', '4096 × 4096']];
export const TEX_OPTIONS = [['2048', '2048 × 2048（最高）'], ['1024', '1024 × 1024'], ['512', '512 × 512（軽量）']];
export const HELP_OPTIONS = [['auto', '最初の狩りだけ'], ['on', '常に表示'], ['off', '表示しない']];
const DEFAULTS = { res: 'auto', shadow: 'auto', tex: '2048', vol: 80, help: 'auto' };
export function volume01() {
  const v = Number(SETTINGS.vol);
  return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) / 100 : DEFAULTS.vol / 100;
}
function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    return norm338({ ...DEFAULTS, ...s });
  } catch { return norm338({ ...DEFAULTS }); }
}
export const SETTINGS = read();
export function saveSettings(next) {
  Object.assign(SETTINGS, next);
  try { localStorage.setItem(KEY, JSON.stringify(SETTINGS)); } catch {   }
}
export function fixedPixelRatio(res = SETTINGS.res) {
  if (!res || res === 'auto') return null;
  if (res[0] === 'x') return (devicePixelRatio || 1) * parseFloat(res.slice(1));
  if (res[0] === 'w') return parseFloat(res.slice(1)) / Math.max(1, innerWidth);
  return null;
}
export function shadowSize(fallback) {
  const n = parseInt(SETTINGS.shadow, 10);
  return [1024, 2048, 4096].includes(n) ? n : fallback;
}
export function textureCap() {
  const n = parseInt(SETTINGS.tex, 10);
  return [512, 1024, 2048].includes(n) ? n : 2048;
}
