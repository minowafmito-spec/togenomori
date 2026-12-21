import * as THREE from 'three';
import { FIX256 } from './fix256.js';
export function dressCairns256(d) {
  if (!FIX256.on || !d || !d.rock || !d.scene) return null;
  let src = null;
  const holder = d.rock.clone(true);
  holder.position.set(0, 0, 0); holder.rotation.set(0, 0, 0); holder.scale.set(1, 1, 1);
  holder.updateMatrixWorld(true);
  holder.traverse((m) => { if (!src && m.isMesh && m.geometry) src = m; });
  if (!src) return null;
  const base = src.matrixWorld.clone();
  const box = new THREE.Box3().setFromBufferAttribute(src.geometry.attributes.position).applyMatrix4(base);
  const size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  if (!(size.x > 1e-3 && size.y > 1e-3 && size.z > 1e-3)) return null;
  const STONES = [[0.95, 0.42], [0.72, 0.38], [0.48, 0.32]];
  const list = FIX256.cairns, mesh = new THREE.InstancedMesh(src.geometry, src.material, list.length * STONES.length);
  mesh.name = 'Fix256 cairns';
  const M = new THREE.Matrix4(), T = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const centre = new THREE.Matrix4().makeTranslation(-mid.x, -mid.y, -mid.z);
  let k = 0;
  for (let i = 0; i < list.length; i++) {
    const [x, z] = list[i];
    let g = d.ground(x, z);
    if (!Number.isFinite(g)) g = 0;
    let y = g - 0.06;
    for (let j = 0; j < STONES.length; j++) {
      const [w, h] = STONES[j];
      y += h / 2;
      e.set(0.06 * Math.sin(i * 3.1 + j), i * 1.7 + j * 2.3, 0.07 * Math.cos(i * 2.3 + j * 1.9));
      q.setFromEuler(e);
      p.set(x + 0.04 * Math.sin(i + j * 2), y, z + 0.04 * Math.cos(i * 2 + j));
      s.set(w / size.x, h / size.y, (w * 0.85) / size.z);
      M.compose(p, q, s).multiply(T.copy(centre).multiply(base));
      mesh.setMatrixAt(k++, M);
      y += h / 2 - 0.05;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.userData.keep218 = true;
  mesh.computeBoundingSphere();
  d.scene.add(mesh);
  FIX256.n.cairns = list.length;
  if (d.log) d.log('fix256 ' + list.length + ' cairns along the riverbed from the pull-out to the put-in');
  return mesh;
}
