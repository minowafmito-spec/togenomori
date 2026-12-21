const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
export const PERF226 = { on: !q || q.get('perf226') !== '0', installed: false, warm: 0, warmHidden: 0 };
function hideAfterDraw226() {
  if (this.visible) { this.visible = false; PERF226.warmHidden++; }
}
export function warmMesh226(mesh) {
  if (!PERF226.on || !mesh) return mesh;
  mesh.onAfterRender = hideAfterDraw226;
  PERF226.warm++;
  return mesh;
}
export function drawState226(object, geometry) {
  let k = 0;
  if (object) {
    if (object.isInstancedMesh) { k = 1; if (object.instanceColor) k |= 2; if (object.morphTexture) k |= 4; }
    if (object.isSkinnedMesh) k |= 8;
    if (object.isBatchedMesh) k |= 16;
  }
  if (geometry) {
    const a = geometry.attributes, m = geometry.morphAttributes;
    if (a) {
      if (a.tangent) k |= 32;
      if (a.color && a.color.itemSize === 4) k |= 64;
    }
    if (m && (m.position || m.normal || m.color)) k |= 128;
  }
  return k;
}
export function opaqueSort226(a, b) {
  if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
  if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
  if (a.material.id !== b.material.id) return a.material.id - b.material.id;
  const sa = drawState226(a.object, a.geometry), sb = drawState226(b.object, b.geometry);
  if (sa !== sb) return sa - sb;
  const d = a.z - b.z;
  if (d < 0 || d > 0) return d;
  return a.id - b.id;
}
export function install226(renderer) {
  if (!PERF226.on || !renderer || typeof renderer.setOpaqueSort !== 'function') return false;
  renderer.setOpaqueSort(function (a, b) { return opaqueSort226(a, b); });
  PERF226.installed = true;
  return true;
}
export function squareKey226(list) {
  let h1 = 0x811c9dc5 | 0, h2 = 0x01000193 | 0;
  const n = list.length;
  for (let k = 0; k < n; k++) {
    const r = list[k], i = r[0] | 0, j = r[1] | 0;
    h1 = Math.imul(h1 ^ i, 0x01000193); h1 = Math.imul(h1 ^ j, 0x01000193);
    h2 = Math.imul(h2 ^ (j + 0x9e37), 0x85ebca6b); h2 = Math.imul(h2 ^ (i - 0x79b9), 0xc2b2ae35); h2 ^= h2 >>> 13;
  }
  return (h1 >>> 0) + (((h2 ^ Math.imul(n, 0x9e3779b1)) >>> 11) * 4294967296);
}
if (typeof window !== 'undefined') window.__perf226 = PERF226;
