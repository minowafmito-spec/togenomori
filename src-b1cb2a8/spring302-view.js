import * as THREE from 'three';
import { SPRING302, springDepth302, drinkAt302 } from './spring302.js';
import { waterMaterial297 } from './land297-view.js';
import { SFX286 } from './cook286.js';
export function createSpring302(d) {
  if (!SPRING302.on) return null;
  const T = SPRING302, D = T.drink, R = T.r + 1, N = 64, st = R * 2 / (N - 1);
  const data = new Uint16Array(N * N), toH = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = T.x - R + i * st, z = T.z - R + j * st, g = d.heightAt(x, z);
    data[j * N + i] = toH(Math.hypot(x - T.x, z - T.z) < T.r ? g : Math.max(g, T.y + 1));
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat, THREE.HalfFloatType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  const U = { tH297: { value: tex }, uB297: { value: new THREE.Vector4(T.x - R - st / 2, T.z - R - st / 2, 1 / (N * st), 1 / (N * st)) }, uT297: { value: 0 }, uSky297: { value: new THREE.Color(0x9fb4c4) } };
  const mat = waterMaterial297(U);
  const g = new THREE.BufferGeometry(), SEG = 40, pos = [T.x, T.y, T.z], idx = [];
  for (let k = 0; k < SEG; k++) { const a = k / SEG * Math.PI * 2; pos.push(T.x + Math.cos(a) * T.r, T.y, T.z + Math.sin(a) * T.r); idx.push(0, 1 + (k + 1) % SEG, 1 + k); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  const nr = new Float32Array(pos.length); for (let i = 1; i < nr.length; i += 3) nr[i] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(nr, 3));
  g.setAttribute('aF297', new THREE.BufferAttribute(new Float32Array(pos.length / 3).fill(1), 1));
  g.setIndex(idx); g.computeBoundingSphere();
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'spring302-water'; mesh.renderOrder = 3; mesh.matrixAutoUpdate = false; mesh.updateMatrix(); mesh.receiveShadow = true;
  d.scene.add(mesh);
  const AT = { x: 0, z: 0, d: 0 }, V = new THREE.Vector3();
  const F = { x: 0, z: 0, prompt: '<kbd>F</kbd> 水を飲む', name: '泉', use: '飲む', ref: 'spring302' };
  const K = { on: false, t: 0, n: 0, x: 0, z: 0 };
  const stat = { drinks: 0, sips: 0, broken: 0 };
  let clock = 0;
  const depth = (x, z) => springDepth302(x, z, d.heightAt(x, z));
  function fCand() {
    const H = d.hunter();
    if (!H || K.on || H.state !== 'move' || (d.riding && d.riding()) || (d.busy && d.busy())) return null;
    if (!drinkAt302(d.heightAt, H.pos.x, H.pos.z, AT)) return null;
    F.x = AT.x; F.z = AT.z;
    return F;
  }
  function interact() {
    const H = d.hunter();
    if (!fCand() || !H.startFish223(Math.atan2(AT.x - H.pos.x, AT.z - H.pos.z), 'drink302')) return false;
    K.on = true; K.t = 0; K.n = 0; K.x = AT.x; K.z = AT.z; stat.drinks++;
    return true;
  }
  function sip() {
    const H = d.hunter(), C = d.cook && d.cook();
    stat.sips++;
    V.set(H.pos.x + (K.x - H.pos.x) * 0.7, T.y + 0.04, H.pos.z + (K.z - H.pos.z) * 0.7);
    d.particles?.burst('spray', V, 4, { speed: 0.7, up: 1.1, spread: 0.2 });
    d.sfx?.at?.(V.x, V.z)?.critSplash219?.(0.4, false);
    SFX286.cool();
    if (K.n === 1) {
      const was = C && C.drink ? C.drink(D.cool) : false;
      H.st = H.maxSt;
      d.toast?.('泉の水を飲んだ', was ? '渇きが引き、息が戻った。しばらくは渇かない' : '息が戻った。しばらくは渇かない');
    }
  }
  function update(dt) {
    if (!K.on) return;
    const H = d.hunter();
    if (!H || H.state !== 'fish223' || !H.f223 || H.f223.phase !== 'drink302') { if (K.n < 1) stat.broken++; K.on = false; return; }
    K.t += dt; H.f223.pt = K.t;
    while (K.n < D.sips.length && K.t >= D.sips[K.n]) { K.n++; sip(); }
    if (K.t >= D.dur) { K.on = false; H.endFish223(); }
  }
  function frame(dt, focus, sc) {
    const near = !!focus && (focus.x - T.x) ** 2 + (focus.z - T.z) ** 2 < 260 * 260;
    mesh.visible = near;
    if (!near) return;
    clock += dt > 0 ? dt : 0.016; U.uT297.value = clock % 3600;
    if (sc && sc.fog) { const c = sc.fog.color; U.uSky297.value.setRGB(c.r * 0.6, c.g * 0.72, c.b * 0.88); }
  }
  const api = { mesh, fCand, interact, update, frame, depth, info: () => ({ on: true, drinking: K.on, t: +K.t.toFixed(2), ...stat, visible: mesh.visible }) };
  if (typeof window !== 'undefined') window.__spring302 = api;
  return api;
}
