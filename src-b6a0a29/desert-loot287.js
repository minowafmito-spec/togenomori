import { DESERT283_ITEMS } from './desert283-data.js';
export function nearbyDrops287(loot, pos, out) {
  out.scales = out.fangs = 0;
  out.target = null;
  out.label = '';
  let best = Infinity;
  if (Array.isArray(loot)) for (const item of loot) {
    if (item.picked || (item.id !== 'sunaScale283' && item.id !== 'sunaFang283')) continue;
    const to = item.to;
    if (Math.hypot(to.x - pos.x, to.z - pos.z) >= 30) continue;
    if (item.id === 'sunaScale283') out.scales++;
    else out.fangs++;
    if (!item.landed) continue;
    const distance = pos.distanceTo(to);
    if (distance < best) {
      best = distance;
      out.target = to;
      out.label = DESERT283_ITEMS[item.id].short;
    }
  }
  return out.scales + out.fangs;
}
