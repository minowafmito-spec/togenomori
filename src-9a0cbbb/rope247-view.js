import * as THREE from 'three';
import { ROPE247, limbPick247 } from './rope247.js';
const fin = Number.isFinite;
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export function buildLimbs247(o) {
  const out = [];
  if (!ROPE247.on || !o || !o.scene || !o.world || !o.heightAt) return out;
  const L = ROPE247.limb, cols = o.world.colliders || [], H = o.heightAt;
  const trunks = [];
  const colAt = (x, z) => { for (const c of cols) if (Math.abs(c.x - x) < 0.06 && Math.abs(c.z - z) < 0.06 && !c.low && !c.rock) return c; return null; };
  for (const t of o.world.trees || []) {
    if (!t || t.bridge || !fin(t.x + t.z)) continue;
    const c = colAt(t.x, t.z);
    if (c) c.tree247 = true;
    if (!(t.trunkR >= 0.2) || t.sp === 'Sapling' || t.sp === 'DeadSnag' || !(t.z > 24)) continue;
    if (c) trunks.push({ x: t.x, z: t.z, r: Math.max(L.trunkR, Math.min(0.6, t.trunkR)), c, zone: 'forest', bottom: fin(t.bottom) ? t.bottom : NaN });
  }
  const c0 = fin(o.cols0) ? o.cols0 : cols.length;
  for (let i = c0; i < cols.length; i++) {
    const c = cols[i];
    if (!c || c.low || c.rock || c.npc || c.line || c.post243 || c.place243 || c.crag245 || c.q231 || c.fill236 || fin(c.top) || !fin(c.x + c.z + c.r)) continue;
    if (c.z > 300) { if (Math.abs(c.r - 0.42) < 1e-6 || Math.abs(c.r - 0.4) < 1e-6) c.tree247 = true; if (Math.abs(c.r - 0.42) < 1e-6) trunks.push({ x: c.x, z: c.z, r: 0.34, c, zone: 'yunosawa', bottom: NaN }); continue; }
    if (c.thin || c.m240 === 1) c.tree247 = true;
    if (c.m240 === 1 && c.r >= 0.3 && c.r <= 0.62) trunks.push({ x: c.x, z: c.z, r: Math.max(L.trunkR, c.r * 0.8), c, zone: 'valley', bottom: NaN });
  }
  const free = (x, z, self) => { for (const c of cols) { if (c === self) continue; const R = c.r + L.r + 0.25; if ((c.x - x) * (c.x - x) + (c.z - z) * (c.z - z) < R * R) return false; } return true; };
  const level = (x, z, gs) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? 3 : 0.8, h = H(x + Math.cos(a) * d, z + Math.sin(a) * d); if (!fin(h) || Math.abs(h - gs) > (k % 2 ? 1.1 : 0.35)) return false; } return true; };
  const cands = [];
  for (const t of trunks) {
    const g = H(t.x, t.z);
    if (!fin(g)) continue;
    let near = Infinity, na = NaN;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, x = t.x + Math.cos(a) * 6, z = t.z + Math.sin(a) * 6, w = o.waterAt ? o.waterAt(x, z) : null, h = H(x, z);
      if ((w && w.depth > 0.3) || (fin(h) && h - g >= 2.5)) { near = 6; na = a; break; }
    }
    const a0 = fin(na) ? na : hash(t.x, t.z) * Math.PI * 2, d = t.r + L.out[0] + 0.3;
    let best = null;
    for (let k = 0; k < 8 && !best; k++) {
      const a = a0 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * Math.PI / 4, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, gs = H(x, z);
      if (!fin(gs) || Math.abs(gs - g) > 0.8 || !free(x, z, t.c) || !level(x, z, gs)) continue;
      const w = o.waterAt ? o.waterAt(x, z) : null;
      if (w && w.depth > 0.3) continue;
      best = { a, x, z, gs };
    }
    if (!best) continue;
    const up = 4.05 + hash(t.z, t.x) * 0.9, y = Math.max(g, best.gs) + up;
    cands.push({ x: best.x, z: best.z, y, g: best.gs, tx: t.x, tz: t.z, tr: t.r, a: best.a, tg: g, score: Math.min(1, t.r / 0.5), near, zone: t.zone, c: t.c });
  }
  const pick = limbPick247(cands);
  if (!pick.length) return out;
  const bark = new THREE.MeshStandardMaterial({ color: 0x4b3d2e, roughness: 1, metalness: 0 });
  const band = new THREE.MeshStandardMaterial({ color: 0xb59a68, roughness: 0.95, metalness: 0 });
  const gB = new THREE.CylinderGeometry(0.12, 0.2, 1, 9, 3);
  gB.rotateZ(-Math.PI / 2);
  gB.translate(0.5, 0, 0);
  const pos = gB.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setY(i, pos.getY(i) * (1 + 0.18 * Math.sin(x * 9.4)) - 0.06 * Math.sin(x * Math.PI)); }
  gB.computeVertexNormals();
  const gR = new THREE.TorusGeometry(0.19, 0.035, 5, 12);
  gR.rotateY(Math.PI / 2);
  const mB = new THREE.InstancedMesh(gB, bark, pick.length), mR = new THREE.InstancedMesh(gR, band, pick.length * 2);
  mB.name = 'rope247 limbs'; mR.name = 'rope247 limb bands';
  mB.castShadow = true; mB.receiveShadow = true;
  const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
  for (let i = 0; i < pick.length; i++) {
    const p = pick[i], len = Math.hypot(p.x - p.tx, p.z - p.tz) + L.r + 0.25, cy = p.y - 0.17;
    E.set(0, -p.a, 0.03);
    Qn.setFromEuler(E);
    P.set(p.tx, cy, p.tz); S.set(len, 1, 1);
    M.compose(P, Qn, S);
    mB.setMatrixAt(i, M);
    S.set(1, 1, 1);
    for (let k = 0; k < 2; k++) {
      const d = Math.hypot(p.x - p.tx, p.z - p.tz) + (k ? 0.14 : -0.02);
      P.set(p.tx + Math.cos(p.a) * d, cy + 0.02, p.tz + Math.sin(p.a) * d);
      M.compose(P, Qn, S);
      mR.setMatrixAt(i * 2 + k, M);
    }
    p.c.limbTree247 = true;
    out.push({ x: +p.x.toFixed(3), z: +p.z.toFixed(3), r: L.r, top: +p.y.toFixed(3), g: +p.g.toFixed(3), tx: p.tx, tz: p.tz, zone: p.zone, limb247: true });
  }
  mB.instanceMatrix.needsUpdate = true; mR.instanceMatrix.needsUpdate = true;
  mB.frustumCulled = false; mR.frustumCulled = false;
  o.scene.add(mB, mR);
  ROPE247.n.limbs = out.length;
  return out;
}
