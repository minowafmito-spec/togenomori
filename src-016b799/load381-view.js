import * as THREE from 'three';
import { order381 } from './load381.js';
export function puffSet381(scene, tex, cap, mid, radius) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.ShaderMaterial({
    name: 'Puffs381',
    uniforms: { map: { value: tex }, fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 1000 }, fogDensity: { value: 0 } },
    vertexShader: `attribute vec4 aPuff; attribute vec3 aTint; varying vec2 vUv381; varying float vA381; varying vec3 vTint381;
      #include <common>
      #include <fog_pars_vertex>
      void main() {
        vUv381 = uv; vTint381 = aTint;
        vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
        vA381 = aPuff.y * smoothstep(aPuff.z, aPuff.w, length(mvPosition.xyz));
        vec2 a = position.xy * instanceMatrix[0].x; float c = cos(aPuff.x), s = sin(aPuff.x);
        mvPosition.xy += vec2(c * a.x - s * a.y, s * a.x + c * a.y);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv381; varying float vA381; varying vec3 vTint381;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        vec4 t = texture2D(map, vUv381);
        gl_FragColor = vec4(vTint381 * t.rgb, vA381 * t.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, fog: true });
  const im = new THREE.InstancedMesh(geo, mat, cap);
  const M = im.instanceMatrix.array, A = new Float32Array(cap * 4), T = new Float32Array(cap * 3);
  const aP = new THREE.InstancedBufferAttribute(A, 4), aT = new THREE.InstancedBufferAttribute(T, 3);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); aP.setUsage(THREE.DynamicDrawUsage); aT.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aPuff', aP); geo.setAttribute('aTint', aT);
  M.fill(0); im.count = 0; im.name = 'Puffs381';
  im.position.set(mid[0], mid[1], mid[2]); im.matrixAutoUpdate = false; im.updateMatrix();
  im.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius);
  im.raycast = () => {};
  const cp = new THREE.Vector3(), fw = new THREE.Vector3(0, 0, -1);
  im.onBeforeRender = (r, sc, cam) => { const e = cam.matrixWorld.elements; cp.set(e[12], e[13], e[14]); fw.set(-e[8], -e[9], -e[10]).normalize(); };
  scene.add(im);
  const E = new Array(cap), Z = new Float32Array(cap), I = new Uint16Array(cap);
  return {
    im,
    puff: (col, f0, f1) => ({ position: new THREE.Vector3(), scale: new THREE.Vector3(1, 1, 1), material: { rotation: 0, opacity: 0, color: new THREE.Color(col) }, visible: true, f0, f1 }),
    fill(...lists) {
      let n = 0;
      for (const L of lists) for (const p of L) {
        const s = p.s;
        if (s.visible === false || !(p.o > 0.002) || n >= cap) continue;
        E[n] = p; Z[n] = (s.position.x - cp.x) * fw.x + (s.position.y - cp.y) * fw.y + (s.position.z - cp.z) * fw.z; n++;
      }
      order381(I, Z, n);
      for (let i = 0; i < n; i++) {
        const p = E[I[i]], s = p.s, k = i * 16, sc = s.scale.x, c = s.material.color;
        M[k] = sc; M[k + 5] = sc; M[k + 10] = sc; M[k + 12] = s.position.x - mid[0]; M[k + 13] = s.position.y - mid[1]; M[k + 14] = s.position.z - mid[2]; M[k + 15] = 1;
        A[i * 4] = s.material.rotation; A[i * 4 + 1] = p.o; A[i * 4 + 2] = s.f0; A[i * 4 + 3] = s.f1;
        T[i * 3] = c.r; T[i * 3 + 1] = c.g; T[i * 3 + 2] = c.b;
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; aP.needsUpdate = true; aT.needsUpdate = true;
    },
  };
}
