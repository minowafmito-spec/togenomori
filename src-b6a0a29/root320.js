const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const ROOT320 = { on: !(Q && Q.get('root320') === '0'), reach: { Beech: 1.25, Broadleaf: 0.9 }, any: 0.5, share: 0.9, level: 0.05, max: 0.75 };
export function rootSink320(heightAt, x, z, name, scale) {
  const R = ROOT320; if (!R.on) return 0;
  const r = (R.reach[name] || R.any) * scale, g = heightAt(x, z); let lo = g;
  for (let k = 0; k < 8; k++) { const v = heightAt(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r); if (v < lo) lo = v; }
  const d = Math.min(R.max * scale, Math.max(0, g - lo - R.level) * R.share);
  return Number.isFinite(d) ? d : 0;
}
