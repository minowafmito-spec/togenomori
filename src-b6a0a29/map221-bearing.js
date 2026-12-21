const compass = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];
export function bearing221(here, target) {
  if (!here || !target || target.kind === 'here') return '';
  const east = here.x - target.x, north = target.z - here.z;
  const distance = Math.hypot(east, north);
  if (!Number.isFinite(distance)) return '';
  if (distance < 1) return '足元';
  const sector = Math.round(Math.atan2(east, north) * 4 / Math.PI);
  return `${compass[(sector + 8) % 8]}へ直線で${Math.round(distance)}m`;
}
