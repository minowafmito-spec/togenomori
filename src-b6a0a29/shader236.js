const Q = typeof location !== 'undefined' ? location.search : '';
export const SHADER236 = {
  on: !/[?&]shader236=0\b/.test(Q),
  fbm: !/[?&]s236fbm=0\b/.test(Q),
  inst: /[?&]s236inst=1\b/.test(Q),
  stats: { sources: 0, loops: 0, ms: 0, inst: 0 },
};
const FBM_RE = /float\s+(\w+)\s*\(\s*vec2\s+(\w+)\s*\)\s*\{\s*return\s*\(\s*0\.5\s*\*\s*(\w+)\(\s*\2\s*\)\s*\+\s*0\.25\s*\*\s*\3\(\s*\2\s*\*\s*([0-9.]+)\s*\+\s*([0-9.]+)\s*\)\s*\+\s*0\.125\s*\*\s*\3\(\s*\2\s*\*\s*([0-9.]+)\s*\+\s*([0-9.]+)\s*\)\s*\+\s*0\.0625\s*\*\s*\3\(\s*\2\s*\*\s*([0-9.]+)\s*\+\s*([0-9.]+)\s*\)\s*\)\s*\/\s*0\.9375\s*;\s*\}/g;
const fl = (x) => (/[.e]/.test(x) ? x : x + '.0');
function fbms(src) {
  let n = 0;
  const out = src.replace(FBM_RE, (all, name, p, nf, s1, o1, s2, o2, s3, o3) => {
    n++;
    return `float ${name}(vec2 ${p}) { const vec4 k236[3] = vec4[3](vec4(${fl(s1)}, ${fl(o1)}, 0.25, 0.0), vec4(${fl(s2)}, ${fl(o2)}, 0.125, 0.0), vec4(${fl(s3)}, ${fl(o3)}, 0.0625, 0.0));`
      + ` float s = 0.5 * ${nf}(${p}); for (int i = 0; i < 3 + uZ236; i++) { vec4 k = k236[i]; s = s + k.z * ${nf}(${p} * k.x + k.y); } return s / 0.9375; }`;
  });
  return { src: out, n };
}
export function rewrite236(src) {
  if (!SHADER236.on || typeof src !== 'string' || src.indexOf('fbm') < 0) return src;
  let s = src, loopsN = 0;
  if (SHADER236.fbm && /fbm/.test(s)) {
    const r = fbms(s);
    if (r.n) {
      s = r.src; loopsN += r.n;
      if (!/uniform\s+highp\s+int\s+uZ236\b/.test(s)) s = declare(s, 'uniform highp int uZ236;');
    }
  }
  SHADER236.stats.loops += loopsN;
  return s;
}
function declare(s, line) {
  const lines = s.split('\n');
  let k = 0;
  while (k < lines.length && /^\s*(#version|#extension|precision\s)/.test(lines[k])) k++;
  lines.splice(k, 0, line);
  return lines.join('\n');
}
export function instance236(root, THREE) {
  if (!SHADER236.on || !SHADER236.inst || !root || !THREE) return 0;
  const mats = new Set(), plain = [];
  const list = (m) => (Array.isArray(m) ? m : m ? [m] : []);
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh) return;
    if (o.isInstancedMesh) { if (!o.instanceColor && !o.morphTexture) for (const m of list(o.material)) mats.add(m); return; }
    if (o.morphTargetInfluences || !o.geometry || !o.geometry.isBufferGeometry) return;
    if (o.geometry.morphAttributes && Object.keys(o.geometry.morphAttributes).length) return;
    plain.push(o);
  });
  let n = 0;
  const one = (o) => {
    o.isInstancedMesh = true;
    o.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), 16);
    o.instanceColor = null; o.morphTexture = null; o.count = 1; o.boundingBox = null; o.boundingSphere = null;
    Object.setPrototypeOf(o, THREE.InstancedMesh.prototype);
    o.computeBoundingSphere();
    o.userData.inst236 = true;
    n++;
  };
  const done = new Set();
  for (const o of plain) {
    const ms = list(o.material);
    if (ms.length && ms.every((m) => mats.has(m))) { one(o); for (const m of ms) done.add(m); }
  }
  for (const o of plain) if (!o.isInstancedMesh && o.userData.warmOf236 && done.has(o.userData.warmOf236)) one(o);
  if (n) {
    for (const o of plain) {
      if (o.isInstancedMesh || o.userData.warm236 !== 'both' || !o.parent) continue;
      const t = o.clone(); one(t); t.name = (o.name || 'warm') + ' 236'; o.parent.add(t);
    }
  }
  SHADER236.stats.inst = n;
  return n;
}
export function install236(gl) {
  if (!SHADER236.on || !gl || gl.__s236) return false;
  const orig = gl.shaderSource;
  gl.shaderSource = function (shader, src) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    let out = src;
    try { out = rewrite236(src); } catch (e) { out = src; }
    SHADER236.stats.sources++;
    if (t0) SHADER236.stats.ms += performance.now() - t0;
    return orig.call(this, shader, out);
  };
  gl.__s236 = true;
  return true;
}
