export function reverseFrond278(normal, runX, runZ, sideRay, height, tall) {
  if (height < tall || !(runX || runZ)) return false;
  const toward = normal.x * (sideRay.x * 0.25 - runX) + normal.y * 0.38
    + normal.z * (sideRay.z * 0.25 - runZ);
  return toward < -0.15;
}
