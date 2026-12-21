const limit = (n, cap) => Math.max(-cap, Math.min(cap, n));
const grazeFloor = [6.6,6.3,5,5.9,6.9,2,0,1.8,6.1,7.4,7.6,7.6,7.7,7.7,7.7,7.7,
  7.8,7.8,7.5,7.7,7.6,7.5,4.9,0,2.1,5.9,6,6.2,6.4,6.6,6.8];
function clearance(phase) {
  const p = (phase % 1) * grazeFloor.length, i = Math.floor(p);
  return (grazeFloor[i] * (1 - (p - i)) + grazeFloor[(i + 1) % grazeFloor.length] * (p - i)) / 100;
}
export function hindSlope278(c, ground, grazeWeight, phase, out) {
  const { x, z, y, scale, facing } = c;
  const s = Math.sin(facing), k = Math.cos(facing), f = 0.30 * scale, r = 0.10 * scale;
  const front = ground(x + s*f, z + k*f), back = ground(x - s*f, z - k*f);
  const right = ground(x + k*r, z - s*r), left = ground(x - k*r, z + s*r);
  if (!Number.isFinite(front + back + right + left + y) || !(scale > 0)) return false;
  const pitch = limit(Math.atan2(back - front, 2*f), 0.6);
  const roll = limit(Math.atan2((right - left) * Math.cos(pitch), 2*r), 0.28);
  const bank = Math.min(1, Math.hypot(pitch, roll) / 0.1);
  out.x = pitch;
  out.z = roll;
  out.y = limit(((front + back) / 2 - y) / scale, 0.055) - bank * grazeWeight * clearance(phase);
  return true;
}
