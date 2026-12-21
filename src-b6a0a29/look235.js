const Q = typeof location !== 'undefined' ? location.search : '';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export const LOOK235 = {
  on: !/[?&]look235=0\b/.test(Q),
  recess: { k: [1.3, 0.95, 0.7], floor: [0.035, 0.019, 0.011], sun: 0.25 },
  flash: { gain: 1.0, tint: [1.0, 0.84, 0.66], lift: 1.1, rim: 1.4, pow: 2 },
  rear: { hl: 0.22, hlk: -0.36 },
};
export function flashPrep235(mat) {
  if (!LOOK235.on || !mat || !mat.emissive || mat.userData.flash235) return false;
  if (mat.map && !mat.emissiveMap) mat.emissiveMap = mat.map;
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  const F = LOOK235.flash, lift = fin(F.lift, 1).toFixed(3), rim = fin(F.rim, 1.4).toFixed(3);
  mat.onBeforeCompile = function (sh, r) {
    if (typeof prev === 'function') prev.call(this, sh, r);
    const f0 = sh.fragmentShader;
    let f1 = f0.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float e235 = 1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0);
  totalEmissiveRadiance *= ${rim} * e235 * e235; }`);
    if (/vec3 totalDiffuse =/.test(f1)) f1 = f1.replace('#include <opaque_fragment>', `outgoingLight += totalDiffuse * emissive * ${lift};
#include <opaque_fragment>`);
    if (f1 !== f0) sh.fragmentShader = f1;
  };
  mat.customProgramCacheKey = function () { return (typeof prevKey === 'function' ? prevKey.call(this) : '') + '|flash235'; };
  mat.userData.flash235 = true;
  mat.needsUpdate = true;
  return true;
}
export function flashRGB235(f, r, g, b, out) {
  const o = out || [0, 0, 0];
  if (!LOOK235.on) { const u = fin(f); o[0] = u * fin(r); o[1] = u * fin(g); o[2] = u * fin(b); return o; }
  const v = Math.min(1, Math.max(0, fin(f)));
  const F = LOOK235.flash, k = Math.pow(v, fin(F.pow, 1)) * fin(F.gain, 1);
  o[0] = k * fin(F.tint[0], 1); o[1] = k * fin(F.tint[1], 1); o[2] = k * fin(F.tint[2], 1);
  return o;
}
const RGB = [0, 0, 0];
export function flashSet235(mat, f, r, g, b) {
  if (!mat || !mat.emissive) return;
  if (LOOK235.on && mat.userData.flash235) flashRGB235(f, r, g, b, RGB);
  else { const u = fin(f); RGB[0] = u * fin(r); RGB[1] = u * fin(g); RGB[2] = u * fin(b); }
  mat.emissive.setRGB(RGB[0], RGB[1], RGB[2]);
}
export function rearLegs235(u, hl0, hlk0, out) {
  const o = out || [0, 0];
  const w = Math.min(1, Math.max(0, fin(u)));
  if (!LOOK235.on) { o[0] = fin(hl0) * w; o[1] = fin(hlk0) * w; return o; }
  o[0] = fin(LOOK235.rear.hl) * w; o[1] = fin(LOOK235.rear.hlk) * w;
  return o;
}
if (typeof window !== 'undefined') window.__look235 = LOOK235;
