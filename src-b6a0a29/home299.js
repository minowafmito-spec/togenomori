const qs = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
import { SEA329 } from './sea329.js';
export const HOME299 = { on: !qs || qs.get('home299') !== '0', r: 27, east: [120, 150], sea: [60, 78] };
export function atHome299(x, z, line) {
  if (!(z < line)) return false;
  return !HOME299.on || x * x + z * z < HOME299.r * HOME299.r;
}
export function forest299(x) {
  if (!HOME299.on) return 1;
  const sea = SEA329.on && x < 0, a = sea ? HOME299.sea[0] : HOME299.east[0], b = sea ? HOME299.sea[1] : HOME299.east[1], t = Math.max(0, Math.min(1, ((sea ? -x : x) - a) / (b - a)));
  return 1 - t * t * (3 - 2 * t);
}
