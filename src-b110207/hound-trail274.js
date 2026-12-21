export function trailPawOpacity274(distance, hasDog, dogState, camp, hunterState, quiet) {
  if (!hasDog || dogState === 'home' || camp || hunterState === 'dead' || quiet) return 0;
  if (!(distance > 7 && distance < 20)) return 0;
  return 0.9 * Math.min(1, (distance - 7) / 2, (20 - distance) / 4);
}
