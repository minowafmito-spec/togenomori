import * as THREE from 'three';
const qs = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const SEE299 = { on: !qs || qs.get('see299') !== '0', r: 1.5, keep: 0.16, gap: [0.7, 1.5], near: [0.45, 1.5], n: { mats: 0 } };
const U = { value: new THREE.Vector4(0, 0, -1, 0) };
const B = { value: new THREE.Vector3(1, 0, 0) };
export const CLIMB327 = { r: 0.62, gap: 0.6, rate: 7 };
export function see299(mat, own = false) {
  if (!SEE299.on || !mat || mat.userData.see299) return mat;
  mat.userData.see299 = true; SEE299.n.mats++;
  const f = (v) => v.toFixed(3), old = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
  mat.onBeforeCompile = function (sh, r) {
    if (old) old.call(this, sh, r);
    sh.uniforms.uSee299 = U; sh.uniforms.uSee299b = B;
    sh.fragmentShader = 'uniform vec4 uSee299;\nuniform vec3 uSee299b;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
	if (uSee299.w > 0.5${own ? ' && uSee299b.z > 0.01' : ''}) {
		vec3 s9 = -vViewPosition; float s9d = length(s9), s9h = max(length(uSee299.xyz), 0.5);
		float s9c = dot(s9, uSee299.xyz) / max(s9d * s9h, 1e-4), s9a = s9c > 0.0 ? sqrt(max(0.0, 1.0 - s9c * s9c)) * s9h : 9.0;
		// (the far wall of the trunk he hangs on, seen from inside it: no gap to ask of it)
		float s9k = (1.0 - smoothstep(${f(SEE299.r * 0.7)} * uSee299b.x, ${f(SEE299.r * 1.15)} * uSee299b.x, s9a)) * max(smoothstep(${f(SEE299.gap[0])}, ${f(SEE299.gap[1])}, s9h - s9d + uSee299b.y), gl_FrontFacing || s9d > s9h + 0.2 ? 0.0 : min(1.0, uSee299b.y * 2.0));
		s9k = max(s9k, 1.0 - smoothstep(${f(SEE299.near[0])}, ${f(SEE299.near[1])}, s9d));${own ? '\n\t\ts9k *= uSee299b.z;' : ''}
		if (1.0 - s9k * ${f(1 - SEE299.keep)} < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))))) discard;
	}`);
  };
  mat.customProgramCacheKey = () => key() + '|see299b' + (own ? 'o' : '');
  mat.needsUpdate = true;
  return mat;
}
const V = new THREE.Vector3();
export function seeFrame299(camera, at, up = 0, dt = 0) {
  const k = dt > 0 ? 1 - Math.exp(-CLIMB327.rate * dt) : 0, b = B.value;
  b.x += ((up === 1 ? CLIMB327.r : 1) - b.x) * k; b.y += ((up === 1 ? CLIMB327.gap : 0) - b.y) * k; b.z += ((up ? 1 : 0) - b.z) * k;
  if (!SEE299.on || !camera || !at || !Number.isFinite(at.x + at.y + at.z)) { U.value.w = 0; return; }
  camera.updateMatrixWorld();
  V.copy(at).applyMatrix4(camera.matrixWorldInverse);
  U.value.set(V.x, V.y, V.z, 1);
}
