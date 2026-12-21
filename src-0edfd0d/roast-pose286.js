import { Vector3 } from 'three';
export function roastPose286(p, t, spin) {
  const u = Math.min(1, Math.max(0, t / 0.45));
  const reach = u * u * (3 - 2 * u);
  p.torsoX = 0.32 + 0.09 * reach;
  p.torsoY = 0.06 - 0.19 * reach;
  p.headX = 0.18;
  p.armLX = -0.85 - reach * (0.70 + 0.055 * Math.sin(spin));
  p.armLZ = 0.10 + reach * (0.30 + 0.045 * Math.cos(spin));
}
const up = new Vector3(0, 1, 0);
const axis = new Vector3();
export function gripRoast286(spit, hand, hot) {
  hand.getWorldPosition(spit.position);
  axis.subVectors(hot, spit.position);
  if (axis.lengthSq() < 1e-8) axis.set(0, 0, 1);
  axis.normalize();
  spit.position.addScaledVector(axis, -0.095);
  spit.quaternion.setFromUnitVectors(up, axis);
}
