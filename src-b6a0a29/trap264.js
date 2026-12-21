import * as THREE from 'three';
import { swingDamage, ITEMS } from './rules.js';
import { prey345 } from './set345.js';
import { impactStop } from './fx.js';
import { heightAt } from './world.js';
import { SOURCE } from './craft.js';
import {
  TRAP264, TRAILS264, PINCHES264, HIDES264, HIDE_IDS264, SIGNS264, TRAP264_ITEMS, TRAP264_SOURCE, RECIPES264,
  trailLen264, trailNear264, trailAt264, rateSpot264, catchChance264, holdTime264, snaredMul264, panic264, windFor264, windVec264,
  windName264, goodHide264, scentRate264, noiseRate264, sightRate264, alarmStep264, plan264, setFor264, make264, drops264,
  due264, live264, trap264State, readOn264,
} from './trap264-data.js';
import { COOK286, scentK286 } from './cook286-data.js';
import { TRAP265, windDir265, windName265, goodHide265, sightRate265, catchYaw265, jerk265, gonrokuLines265 } from './trap265-data.js';
import { printPatch265, stain265, rub265, drape265, disc265 } from './trap265-view.js';
import {
  TRAP266, route266, trail266, pinches266, rateSpot266, HIDE_IDS266, hideOf266, downwind266, goodHide266, plan266, signFresh266, signText266,
  gonrokuLines266, catchView266, clearSpot266, beat266, fightSum266,
} from './trap266-data.js';
import { printPatch266, leadTile266, ragTex266, dressBoar266 } from './trap266-view.js';
import { TRAP267, backSpot267, backs267, blowCost267, fightView267 } from './trap267-data.js';
import { youngBoar267, furSync267 } from './trap267-view.js';
import { TRAP268, clearSpot268, trotMax268, fov268, runAt268 } from './trap268-data.js';
import { youngMotion268 } from './trap268-motion.js';
if (TRAP264.on) Object.assign(SOURCE, TRAP264_SOURCE);
const T265 = TRAP265.on;
const T266 = TRAP266.on;
const T267 = TRAP267.on;
const T268 = TRAP268.on;
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sm = (t) => '<br><small style="letter-spacing:0">' + t + '</small>';
const KNAME = { s: '括り罠', l: '革巻きの括り罠', b: '獣道の餌' };
const KITEM = { s: 'snare264', l: 'snareL264', b: 'bait264' };
export function createTrap264(d) {
  if (!TRAP264.on) return null;
  const { G, hunter } = d;
  const B = TRAP264.boar, F = TRAP264.fight, ground = (x, z) => fin(heightAt(x, z), 0);
  const root = new THREE.Group(); root.name = 'Trap264';
  d.scene.add(root);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), from = new THREE.Vector3();
  const NEAR = { d: 0, s: 0, x: 0, z: 0 }, AT = { x: 0, z: 0, dx: 0, dz: 1, end: false };
  const LEN_A = trailLen264(TRAILS264.a);
  const RT = { route: 'a', pts: TRAILS264.a, len: LEN_A, prev: '', told: false };
  const st = () => { if (!G.trap264) G.trap264 = trap264State(null); return G.trap264; };
  const WD5 = [1, 0];
  const LZ5 = { key: 0, seen: 0, on: false, t: 0, acc: 0, n: 0, read: false, rx: 0, rz: 0, rt: 0, pitch0: NaN, back: false, framed: 0 };
  const CR5 = { phase: '', t: 0, dur: 0, n: { set264: 0, read264: 0, hide264: 0 } };
  const crouched = () => CR5.phase === 'hide264' && hunter.state === 'fish223';
  function kneel(face, phase, dur) {
    if (!T265 || !hunter || !hunter.startFish223) return false;
    if (!(hunter.state === 'move' || (hunter.state === 'fish223' && CR5.phase))) return false;
    if (!hunter.startFish223(face, phase)) return false;
    CR5.phase = phase; CR5.t = 0; CR5.dur = dur; CR5.n[phase]++;
    return true;
  }
  const soil = new THREE.MeshStandardMaterial({ color: 0x3a2c20, roughness: 1, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const soilOld = soil.clone(); soilOld.opacity = 0.2; soilOld.color.setHex(0x4a3a28);
  const patch = new THREE.CircleGeometry(0.5, 10); patch.rotateX(-Math.PI / 2);
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S4 = new THREE.Vector3(), P4 = new THREE.Vector3(), E4 = new THREE.Euler();
  function strip(pts, mat, step, w) {
    const L = trailLen264(pts), n = Math.max(2, Math.floor(L / step));
    const m = new THREE.InstancedMesh(patch, mat, n);
    for (let i = 0; i < n; i++) {
      trailAt264(pts, (i + 0.5) * step, AT);
      const j = Math.sin(i * 12.9898) * 0.5;
      P4.set(AT.x + AT.dz * j * 0.25, ground(AT.x, AT.z) + 0.025, AT.z - AT.dx * j * 0.25);
      E4.set(0, Math.atan2(AT.dx, AT.dz), 0); Q4.setFromEuler(E4);
      S4.set(w * (0.85 + Math.abs(j) * 0.3), 1, 1.5);
      M4.compose(P4, Q4, S4); m.setMatrixAt(i, M4);
    }
    m.receiveShadow = true; m.frustumCulled = false; m.name = 'Trap264 trail';
    root.add(m);
    return m;
  }
  strip(TRAILS264.a, soil, 0.75, 0.75);
  strip(TRAILS264.b, soilOld, 0.9, 0.7);
  const signGlow = [], trod = [], Z0 = new THREE.Vector3(0.001, 0.001, 0.001);
  let trampled = 0;
  if (T266) signs266(); else if (T265) signs265(); else signs264();
  function signs266() {
    const S = TRAP265.sign, P6 = TRAP266.print, looks = {};
    const look = (kind, fresh) => {
      const key = kind + (fresh ? 1 : 0);
      if (!looks[key]) looks[key] = kind === 'print' ? (fresh ? printPatch266() : printPatch265(false)) : kind === 'rub' ? rub265(fresh) : kind === 'lead' ? leadTile266() : { map: stain265(fresh), normal: null };
      return looks[key];
    };
    const mat = (L, fresh, kind) => new THREE.MeshStandardMaterial({ map: L.map, normalMap: L.normal || null, normalScale: new THREE.Vector2(1, 1), roughnessMap: L.rough || null,
      roughness: L.rough ? 1 : fresh ? (kind === 'rub' ? 0.32 : 0.42) : 0.96, metalness: 0, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: kind === 'rub' ? -1 : kind === 'lead' ? -2 : -3, side: kind === 'rub' ? THREE.DoubleSide : THREE.FrontSide,
      emissive: new THREE.Color(fresh ? 0x4a3524 : 0x8a7a62), emissiveIntensity: 0 });
    const dFresh = new THREE.MeshStandardMaterial({ color: 0x1a110a, roughness: 0.2, metalness: 0.04, emissive: new THREE.Color(0x3a2816), emissiveIntensity: 0 });
    const dOld = new THREE.MeshStandardMaterial({ color: 0xa89c84, roughness: 1, emissive: new THREE.Color(0x6a604c), emissiveIntensity: 0 });
    const lump = new THREE.IcosahedronGeometry(0.075, 1); lump.scale(1, 0.72, 1.35);
    const at = (pts) => (s, out) => trailAt264(pts, s, out);
    const leadL = P6.lead.n * P6.lead.step, leadLook = look('lead', true);
    for (const t of [leadLook.map, leadLook.normal, leadLook.rough]) t.repeat.set(1, leadL / (P6.lead.step * 2));
    for (const s of SIGNS264) {
      const pts = TRAILS264[s.trail], mats = [], views = [null, null];
      trailNear264(pts, s.at[0], s.at[1], NEAR);
      for (const fresh of [true, false]) {
        const g = new THREE.Group(); g.name = 'Trap266 ' + s.id + (fresh ? ' fresh' : ' old'); g.visible = false;
        if (s.kind === 'print') {
          const w = fresh ? P6.w : S.w, len = fresh ? P6.len : S.len;
          const m = new THREE.Mesh(drape265(at(pts), NEAR.s - len / 2, NEAR.s + len / 2, w, ground, 0.035), mat(look('print', fresh), fresh, 'print'));
          m.receiveShadow = true; m.renderOrder = 1; g.add(m); mats.push(m.material);
          if (fresh) {
            const s0 = NEAR.s + len / 2 + P6.lead.from;
            const lm = new THREE.Mesh(drape265(at(pts), s0, s0 + leadL, P6.lead.w, ground, 0.03), mat(leadLook, true, 'lead'));
            lm.receiveShadow = true; lm.renderOrder = 1; lm.name = 'Trap266 lead ' + s.id; g.add(lm); mats.push(lm.material);
          }
        } else if (s.kind === 'dung') {
          const st0 = new THREE.Mesh(disc265(s.at[0], s.at[1], S.stain, ground), mat(look('stain', fresh), fresh, 'stain'));
          st0.receiveShadow = true; st0.renderOrder = 1; g.add(st0); mats.push(st0.material);
          const lm = fresh ? dFresh.clone() : dOld.clone();
          const n = fresh ? 9 : 11, im = new THREE.InstancedMesh(lump, lm, n);
          for (let i = 0; i < n; i++) {
            const a = i * 2.4, r = fresh ? 0.05 + (i % 3) * 0.06 : 0.08 + (i % 4) * 0.09, x = s.at[0] + Math.cos(a) * r, z = s.at[1] + Math.sin(a) * r;
            const k = fresh ? S.dung * (1 - i * 0.04) : S.dung * (0.75 - i * 0.03);
            P4.set(x, ground(x, z) + (fresh ? 0.05 : 0.025), z); E4.set(0.2 * i, a, fresh ? 0 : 0.5); Q4.setFromEuler(E4); S4.set(k, fresh ? k : k * 0.55, k);
            M4.compose(P4, Q4, S4); im.setMatrixAt(i, M4);
          }
          im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; g.add(im); mats.push(lm);
        } else if (s.kind === 'rub') {
          let tc = null, td = 3;
          for (const c of d.colliders || []) { if (!c || c.rock || !(c.r > 0.15 && c.r < 1.2)) continue; const dd = Math.hypot(c.x - s.at[0], c.z - s.at[1]); if (dd < td) { td = dd; tc = c; } }
          const cx = tc ? tc.x : s.at[0], cz = tc ? tc.z : s.at[1], r = tc ? tc.r + 0.03 : 0.4;
          const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, S.y1 - S.y0, 20, 1, true, -S.arc, S.arc * 2), mat(look('rub', fresh), fresh, 'rub'));
          trailNear264(pts, cx, cz, NEAR);
          m.position.set(cx, ground(cx, cz) + (S.y0 + S.y1) / 2, cz); m.scale.set(r, 1, r);
          m.rotation.y = Math.atan2(NEAR.x - cx, NEAR.z - cz);
          m.receiveShadow = true; g.add(m); mats.push(m.material);
          if (fresh) { const fx = cx + Math.sin(m.rotation.y) * (r + 0.35), fz = cz + Math.cos(m.rotation.y) * (r + 0.35); const w0 = new THREE.Mesh(disc265(fx, fz, 0.6, ground), mat(look('stain', true), true, 'stain')); w0.renderOrder = 1; g.add(w0); mats.push(w0.material); }
          trailNear264(pts, s.at[0], s.at[1], NEAR);
        }
        root.add(g); views[fresh ? 0 : 1] = g;
      }
      signGlow.push({ x: s.at[0], z: s.at[1], mats, k: 0, views });
      if (s.kind === 'print') {
        for (let u = -P6.len / 2; u <= P6.len / 2 + 0.01; u += 0.5) { trailAt264(pts, NEAR.s + u, AT); trod.push(AT.x, AT.z, 0.95); }
        for (let u = 0; u <= leadL + 0.01; u += 0.6) { trailAt264(pts, NEAR.s + P6.len / 2 + P6.lead.from + u, AT); trod.push(AT.x, AT.z, 0.45); }
      } else trod.push(s.at[0], s.at[1], s.kind === 'rub' ? 1.1 : 0.95);
    }
    trample265();
    setRoute('a');
  }
  function setRoute(r) {
    RT.route = r === 'b' ? 'b' : 'a'; RT.pts = trail266(RT.route); RT.len = trailLen264(RT.pts);
    for (let i = 0; i < signGlow.length; i++) { const v = signGlow[i].views; if (!v) continue; const f = signFresh266(i, RT.route); v[0].visible = f; v[1].visible = !f; }
  }
  function signs265() {
    const S = TRAP265.sign, looks = {};
    const look = (kind, fresh) => {
      const key = kind + (fresh ? 1 : 0);
      if (!looks[key]) looks[key] = kind === 'print' ? printPatch265(fresh) : kind === 'rub' ? rub265(fresh) : { map: stain265(fresh), normal: null };
      return looks[key];
    };
    const mat = (L, fresh, kind) => new THREE.MeshStandardMaterial({ map: L.map, normalMap: L.normal || null, normalScale: new THREE.Vector2(1, 1),
      roughness: fresh ? (kind === 'rub' ? 0.32 : 0.42) : 0.96, metalness: 0, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: kind === 'rub' ? -1 : -3, side: kind === 'rub' ? THREE.DoubleSide : THREE.FrontSide,
      emissive: new THREE.Color(fresh ? 0x4a3524 : 0x8a7a62), emissiveIntensity: 0 });
    const dFresh = new THREE.MeshStandardMaterial({ color: 0x1a110a, roughness: 0.2, metalness: 0.04, emissive: new THREE.Color(0x3a2816), emissiveIntensity: 0 });
    const dOld = new THREE.MeshStandardMaterial({ color: 0xa89c84, roughness: 1, emissive: new THREE.Color(0x6a604c), emissiveIntensity: 0 });
    const lump = new THREE.IcosahedronGeometry(0.075, 1); lump.scale(1, 0.72, 1.35);
    const at = (pts) => (s, out) => trailAt264(pts, s, out);
    for (const s of SIGNS264) {
      const fresh = s.trail === 'a', pts = TRAILS264[s.trail], mats = [];
      trailNear264(pts, s.at[0], s.at[1], NEAR);
      if (s.kind === 'print') {
        const m = new THREE.Mesh(drape265(at(pts), NEAR.s - S.len / 2, NEAR.s + S.len / 2, S.w, ground, 0.035), mat(look('print', fresh), fresh, 'print'));
        m.receiveShadow = true; m.renderOrder = 1; m.name = 'Trap265 prints ' + s.id; root.add(m); mats.push(m.material);
      } else if (s.kind === 'dung') {
        const st0 = new THREE.Mesh(disc265(s.at[0], s.at[1], S.stain, ground), mat(look('stain', fresh), fresh, 'stain'));
        st0.receiveShadow = true; st0.renderOrder = 1; root.add(st0); mats.push(st0.material);
        const lm = fresh ? dFresh.clone() : dOld.clone();
        const n = fresh ? 9 : 11, im = new THREE.InstancedMesh(lump, lm, n);
        for (let i = 0; i < n; i++) {
          const a = i * 2.4, r = fresh ? 0.05 + (i % 3) * 0.06 : 0.08 + (i % 4) * 0.09, x = s.at[0] + Math.cos(a) * r, z = s.at[1] + Math.sin(a) * r;
          const k = fresh ? S.dung * (1 - i * 0.04) : S.dung * (0.75 - i * 0.03);
          P4.set(x, ground(x, z) + (fresh ? 0.05 : 0.025), z); E4.set(0.2 * i, a, fresh ? 0 : 0.5); Q4.setFromEuler(E4); S4.set(k, fresh ? k : k * 0.55, k);
          M4.compose(P4, Q4, S4); im.setMatrixAt(i, M4);
        }
        im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.name = 'Trap265 dung ' + s.id; root.add(im); mats.push(lm);
      } else if (s.kind === 'rub') {
        let tc = null, td = 3;
        for (const c of d.colliders || []) { if (!c || c.rock || !(c.r > 0.15 && c.r < 1.2)) continue; const dd = Math.hypot(c.x - s.at[0], c.z - s.at[1]); if (dd < td) { td = dd; tc = c; } }
        const cx = tc ? tc.x : s.at[0], cz = tc ? tc.z : s.at[1], r = tc ? tc.r + 0.03 : 0.4;
        const g = new THREE.CylinderGeometry(1, 1, S.y1 - S.y0, 20, 1, true, -S.arc, S.arc * 2);
        const m = new THREE.Mesh(g, mat(look('rub', fresh), fresh, 'rub'));
        trailNear264(pts, cx, cz, NEAR);
        m.position.set(cx, ground(cx, cz) + (S.y0 + S.y1) / 2, cz); m.scale.set(r, 1, r);
        m.rotation.y = Math.atan2(NEAR.x - cx, NEAR.z - cz);
        m.name = 'Trap265 rub ' + s.id; m.receiveShadow = true; root.add(m); mats.push(m.material);
        if (fresh) { const fx = cx + Math.sin(m.rotation.y) * (r + 0.35), fz = cz + Math.cos(m.rotation.y) * (r + 0.35); const w0 = new THREE.Mesh(disc265(fx, fz, 0.6, ground), mat(look('stain', true), true, 'stain')); w0.renderOrder = 1; root.add(w0); mats.push(w0.material); }
      }
      signGlow.push({ x: s.at[0], z: s.at[1], mats, k: 0 });
      if (s.kind === 'print') for (let u = -S.len / 2; u <= S.len / 2 + 0.01; u += 0.5) { trailAt264(pts, NEAR.s + u, AT); trod.push(AT.x, AT.z, 0.85); }
      else trod.push(s.at[0], s.at[1], s.kind === 'rub' ? 1.1 : 0.95);
    }
    trample265();
  }
  function trample265() {
    const plant = /^(Grass Blades|Fern Fronds|Undergrowth Leaves)$/, m = new THREE.Matrix4(), w = new THREE.Matrix4(), p = new THREE.Vector3();
    let n = 0;
    d.scene.traverse((o) => {
      if (!o.isInstancedMesh || o.parent === root) return;
      const mn = Array.isArray(o.material) ? o.material[0] && o.material[0].name : o.material && o.material.name;
      if (!plant.test(mn || '')) return;
      o.updateWorldMatrix(true, false);
      let hit = false;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m); w.multiplyMatrices(o.matrixWorld, m); p.setFromMatrixPosition(w);
        for (let j = 0; j < trod.length; j += 3) {
          const dx = p.x - trod[j], dz = p.z - trod[j + 1];
          if (dx * dx + dz * dz < trod[j + 2] * trod[j + 2]) { m.scale(Z0); o.setMatrixAt(i, m); hit = true; n++; break; }
        }
      }
      if (hit) { o.instanceMatrix.needsUpdate = true; if (o.boundingSphere) o.computeBoundingSphere(); }
    });
    trampled = n;
  }
  function signs264() {
  const printFresh = new THREE.MeshStandardMaterial({ color: 0x1e140c, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -3 });
  const printOld = new THREE.MeshStandardMaterial({ color: 0x6a5a44, roughness: 1, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const hoof = new THREE.CircleGeometry(0.06, 7); hoof.rotateX(-Math.PI / 2); hoof.scale(0.75, 1, 1.5);
  const dungFresh = new THREE.MeshStandardMaterial({ color: 0x17100a, roughness: 0.22, metalness: 0.05 });
  const dungOld = new THREE.MeshStandardMaterial({ color: 0x9c907a, roughness: 1 });
  const lump = new THREE.IcosahedronGeometry(0.075, 1); lump.scale(1, 0.75, 1.3);
  const rubWet = new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.18, metalness: 0.05, side: THREE.DoubleSide });
  const rubDry = new THREE.MeshStandardMaterial({ color: 0x8f846e, roughness: 1, side: THREE.DoubleSide });
  const leaf = new THREE.MeshStandardMaterial({ color: 0x6b4a22, roughness: 1, side: THREE.DoubleSide });
  const leafG = new THREE.PlaneGeometry(0.09, 0.13); leafG.rotateX(-Math.PI / 2);
  const counts = { print: [0, 0], dung: [0, 0], leaf: 0 };
  for (const s of SIGNS264) { const k = s.trail === 'a' ? 0 : 1; if (s.kind === 'print') counts.print[k] += 12; if (s.kind === 'dung') counts.dung[k] += 7; if (s.trail === 'b') counts.leaf += 20; }
  const prints = [new THREE.InstancedMesh(hoof, printFresh, counts.print[0] * 2), new THREE.InstancedMesh(hoof, printOld, counts.print[1] * 2)];
  const dungs = [new THREE.InstancedMesh(lump, dungFresh, counts.dung[0]), new THREE.InstancedMesh(lump, dungOld, counts.dung[1])];
  const leaves = new THREE.InstancedMesh(leafG, leaf, Math.max(1, counts.leaf));
  const fill = { p: [0, 0], d: [0, 0], l: 0 };
  const rubs = [];
  const rubG = new THREE.CylinderGeometry(1, 1, 0.38, 14, 1, true, -0.9, 1.8);
  for (const s of SIGNS264) {
    const k = s.trail === 'a' ? 0 : 1, pts = TRAILS264[s.trail];
    trailNear264(pts, s.at[0], s.at[1], NEAR);
    if (s.kind === 'print') {
      for (let i = 0; i < 12; i++) {
        trailAt264(pts, NEAR.s - 2.4 + i * 0.4, AT);
        const side = i & 1 ? 0.11 : -0.11, yaw = Math.atan2(AT.dx, AT.dz) + Math.PI;
        for (let c = 0; c < 2; c++) {
          const cx = AT.x + AT.dz * side + (c ? 0.035 : -0.035) * AT.dz, cz = AT.z - AT.dx * side - (c ? 0.035 : -0.035) * AT.dx;
          P4.set(cx, ground(cx, cz) + 0.03, cz); E4.set(0, yaw + (c ? 0.12 : -0.12), 0); Q4.setFromEuler(E4); S4.set(1, 1, k ? 1.15 : 1);
          M4.compose(P4, Q4, S4); prints[k].setMatrixAt(fill.p[k]++, M4);
        }
        if (k) for (let c = 0; c < 1; c++) {
          const lx = AT.x + Math.sin(i * 3.1) * 0.18, lz = AT.z + Math.cos(i * 2.3) * 0.18;
          P4.set(lx, ground(lx, lz) + 0.04, lz); E4.set(0, i * 1.7, 0); Q4.setFromEuler(E4); S4.set(1, 1, 1);
          M4.compose(P4, Q4, S4); leaves.setMatrixAt(fill.l++, M4);
        }
      }
    } else if (s.kind === 'dung') {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4, r = 0.06 + (i % 3) * 0.07, x = s.at[0] + Math.cos(a) * r, z = s.at[1] + Math.sin(a) * r;
        P4.set(x, ground(x, z) + (k ? 0.02 : 0.035), z); E4.set(0.2 * i, a, 0); Q4.setFromEuler(E4); S4.setScalar(k ? 0.85 - i * 0.05 : 1 - i * 0.04);
        M4.compose(P4, Q4, S4); dungs[k].setMatrixAt(fill.d[k]++, M4);
      }
      if (k) for (let i = 0; i < 6; i++) {
        const x = s.at[0] + Math.sin(i * 1.9) * 0.3, z = s.at[1] + Math.cos(i * 1.3) * 0.3;
        P4.set(x, ground(x, z) + 0.05, z); E4.set(0, i * 2.1, 0); Q4.setFromEuler(E4); S4.set(1, 1, 1);
        M4.compose(P4, Q4, S4); leaves.setMatrixAt(fill.l++, M4);
      }
    } else if (s.kind === 'rub') {
      let tc = null, td = 3;
      for (const c of d.colliders || []) { if (!c || c.rock || !(c.r > 0.15 && c.r < 1.2)) continue; const dd = Math.hypot(c.x - s.at[0], c.z - s.at[1]); if (dd < td) { td = dd; tc = c; } }
      const cx = tc ? tc.x : s.at[0], cz = tc ? tc.z : s.at[1], r = tc ? tc.r + 0.02 : 0.4;
      const m = new THREE.Mesh(rubG, k ? rubDry : rubWet);
      trailNear264(pts, cx, cz, NEAR);
      m.position.set(cx, ground(cx, cz) + 0.42, cz); m.scale.set(r, 1, r);
      m.rotation.y = Math.atan2(NEAR.x - cx, NEAR.z - cz);
      m.name = 'Trap264 rub ' + s.id;
      root.add(m); rubs.push(m);
    }
  }
  for (const m of [...prints, ...dungs, leaves]) { m.count = m === leaves ? fill.l : m === prints[0] ? fill.p[0] : m === prints[1] ? fill.p[1] : m === dungs[0] ? fill.d[0] : fill.d[1]; m.frustumCulled = false; m.receiveShadow = true; root.add(m); }
  }
  const hideViews = {};
  const HIDE_IDS = T266 ? HIDE_IDS266 : HIDE_IDS264, hideRec = (id) => (T266 ? hideOf266(id) : HIDES264[id]);
  for (const id of HIDE_IDS) {
    const h = hideRec(id), g = new THREE.Group(); g.name = 'Trap264 hide ' + id;
    g.position.set(h.at[0], ground(h.at[0], h.at[1]), h.at[1]); g.rotation.y = h.face;
    let bush = null, fall = null;
    try { bush = d.part ? d.part('props', 'Bush') : null; } catch { bush = null; }
    try { fall = d.part ? d.part('props', 'Deadfall') : null; } catch { fall = null; }
    const blind = T265 && d.models265 && d.models265.Hide265 ? d.models265.Hide265.clone(true) : null;
    if (blind) {
      blind.position.set(0, -0.04, 1.05); blind.rotation.y = 0;
      g.add(blind);
      g.updateMatrixWorld(true);
      for (const o of [-1.15, 0, 1.15]) { tmp.set(o, 0, 1.05 + Math.abs(o) * -0.25); g.localToWorld(tmp); d.colliders?.push({ x: tmp.x, z: tmp.z, r: 0.42, trap264: true, trap265: true }); }
      fall = null;
      if (bush) {
        const box = new THREE.Box3().setFromObject(bush), hgt = Math.max(0.2, box.max.y - box.min.y), k = 1.1 / hgt;
        for (let i = 0; i < 2; i++) {
          const a = Math.PI + (i ? 1.25 : -1.25), b = i === 0 ? bush : bush.clone(true);
          b.position.set(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5); b.rotation.y = i * 2.1; b.scale.setScalar(k);
          b.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
          g.add(b);
        }
        bush = null;
      }
    }
    if (bush) {
      const box = new THREE.Box3().setFromObject(bush), hgt = Math.max(0.2, box.max.y - box.min.y), k = 1.25 / hgt;
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + (i - 2) * 0.62, b = i === 0 ? bush : bush.clone(true);
        b.position.set(Math.sin(a) * 1.35, 0, Math.cos(a) * 1.35); b.rotation.y = i * 1.3; b.scale.setScalar(k * (0.9 + (i % 2) * 0.2));
        b.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        g.add(b);
      }
    }
    if (fall) {
      const box = new THREE.Box3().setFromObject(fall), len = Math.max(0.2, box.max.x - box.min.x, box.max.z - box.min.z), k = 2.3 / len;
      for (let i = 0; i < 3; i++) {
        const a = Math.PI + (i - 1) * 0.85, b = i === 0 ? fall : fall.clone(true);
        b.position.set(Math.sin(a) * 1.1, 0.05, Math.cos(a) * 1.1); b.rotation.set(0.35, a + Math.PI / 2, 0.25 * (i - 1)); b.scale.setScalar(k);
        b.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        g.add(b);
      }
    }
    root.add(g); hideViews[id] = g;
  }
  const wire = new THREE.MeshStandardMaterial({ color: 0x8d9296, roughness: 0.35, metalness: 0.85 });
  const wireL = new THREE.MeshStandardMaterial({ color: 0x6e4a2c, roughness: 0.7, metalness: 0.1 });
  const stakeM = new THREE.MeshStandardMaterial({ color: 0x5a4430, roughness: 0.95 });
  const loopG = new THREE.TorusGeometry(0.2, 0.008, 5, 24); loopG.rotateX(-Math.PI / 2);
  const stakeG = new THREE.CylinderGeometry(0.018, 0.026, 0.42, 6); stakeG.translate(0, 0.13, 0);
  const tieG = new THREE.CylinderGeometry(0.007, 0.007, 1, 4); tieG.translate(0, 0.5, 0);
  let baitSrc = null;
  try { baitSrc = d.part ? d.part('drops', 'Hide', { cloneMaterials: true }) : null; } catch { baitSrc = null; }
  if (baitSrc) baitSrc.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) { if (m.color) m.color.multiplyScalar(0.7).lerp(new THREE.Color(0x6a2018), 0.45); } });
  const baitLump = new THREE.IcosahedronGeometry(0.075, 1);
  const M5 = T265 && d.models265 ? d.models265 : null;
  const snareSrc = M5 && M5.Snare265 ? M5.Snare265 : null, bait5 = M5 && M5.Bait265 ? M5.Bait265 : null;
  let snareLSrc = null;
  if (snareSrc) {
    snareLSrc = snareSrc.clone(true);
    snareLSrc.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiply(new THREE.Color(0.78, 0.6, 0.42)); o.material.roughness = Math.min(1, (o.material.roughness || 0.5) + 0.3); } });
  }
  let set6 = null;
  if (T266) {
    const S6 = TRAP266.snare;
    for (const src of [snareSrc, snareLSrc, bait5]) if (src) src.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.metalness > 0.4) { m.metalness = 0.3; m.roughness = Math.min(m.roughness, 0.7); m.needsUpdate = true; } });
    const loopM = new THREE.MeshStandardMaterial({ color: 0xd9dee2, roughness: 0.26, metalness: 0.35 });
    const capM = new THREE.MeshStandardMaterial({ color: 0xf0dcb4, roughness: 0.85 });
    const ragM = new THREE.MeshStandardMaterial({ map: ragTex266(), roughness: 0.95, side: THREE.DoubleSide, transparent: true, alphaTest: 0.4 });
    const loop6 = new THREE.TorusGeometry(S6.loopR, S6.loopT, 6, 32); loop6.rotateX(-Math.PI / 2 + 0.22);
    const cap6 = new THREE.CylinderGeometry(S6.cap[0], S6.stake.r, S6.cap[1], 10); cap6.translate(0, S6.cap[1] / 2, 0);
    const stake6 = new THREE.CylinderGeometry(S6.stake.r, S6.stake.r * 1.2, S6.stake.h, 7); stake6.translate(0, S6.stake.h / 2 - 0.08, 0);
    const rag6 = new THREE.PlaneGeometry(S6.rag.w, S6.rag.len, 1, 4); rag6.translate(0, -S6.rag.len / 2, 0);
    const rp = rag6.attributes.position;
    for (let i = 0; i < rp.count; i++) { const y = -rp.getY(i) / S6.rag.len; rp.setZ(i, Math.sin(y * 2.2) * 0.05 + y * 0.06); }
    rag6.computeVertexNormals();
    set6 = { loopM, capM, ragM, loop6, cap6, stake6, rag6 };
  }
  const pool = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.name = 'Trap264 set ' + i; g.visible = false;
    const loop = new THREE.Mesh(loopG, wire), stake = new THREE.Mesh(stakeG, stakeM), tie = new THREE.Mesh(tieG, wire);
    const bait = bait5 ? bait5.clone(true) : baitSrc ? baitSrc.clone(true) : new THREE.Mesh(baitLump, stakeM);
    if (!bait5) bait.scale.setScalar(baitSrc ? 0.42 : 3);
    loop.position.y = 0.06; stake.position.set(0.32, 0, 0);
    g.add(loop, stake, tie, bait);
    const sm5 = snareSrc ? snareSrc.clone(true) : null, sl5 = snareLSrc ? snareLSrc.clone(true) : null;
    if (sm5) { sm5.position.set(0, 0, -0.12); sm5.scale.setScalar(1.2); g.add(sm5); }
    if (sl5) { sl5.position.set(0, 0, -0.12); sl5.scale.setScalar(1.2); g.add(sl5); }
    let s6 = null;
    if (set6) {
      const S6 = TRAP266.snare, kit = new THREE.Group(); kit.name = 'Trap266 snare kit'; kit.visible = false;
      if (!set6.top) {
        set6.top = new THREE.Vector3(S6.stake.out, S6.stake.h - 0.08, 0);
        if (sm5) {
          sm5.updateMatrixWorld(true); g.updateMatrixWorld(true);
          const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), v = new THREE.Vector3();
          let best = -Infinity;
          sm5.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k).applyMatrix4(m); if (v.y > best) { best = v.y; set6.top.copy(v); } } });
        }
      }
      const tp = set6.top, own = !sm5;
      const l6 = new THREE.Mesh(set6.loop6, set6.loopM); l6.position.y = 0.05; l6.castShadow = true;
      const k6 = new THREE.Mesh(set6.stake6, stakeM); k6.position.set(tp.x, 0, tp.z); k6.visible = own; k6.castShadow = true;
      const c6 = new THREE.Mesh(set6.cap6, set6.capM); c6.position.set(tp.x, tp.y - 0.012, tp.z);
      const r6 = new THREE.Mesh(set6.rag6, set6.ragM); r6.position.set(tp.x, tp.y - 0.07, tp.z); r6.castShadow = true;
      kit.add(l6, k6, c6, r6); g.add(kit);
      s6 = { kit, rag: r6, ph: i * 1.7 };
    }
    root.add(g);
    pool.push({ g, loop, stake, tie, bait, sm5, sl5, s6, k: '', x: 0, z: 0, sprung: false, anchor: null, used: false });
  }
  const W7 = TRAP267.wire;
  const tieG7 = T267 ? new THREE.CylinderGeometry(W7.r, W7.r, 1, 6) : tieG; if (T267) tieG7.translate(0, 0.5, 0);
  const wire7 = T267 ? new THREE.MeshStandardMaterial({ color: W7.color, emissive: W7.emissive, roughness: W7.rough, metalness: W7.metal }) : wire;
  const pull = new THREE.Mesh(tieG7, wire7); pull.visible = false; pull.name = 'Trap264 pull'; pull.castShadow = T267; root.add(pull);
  const cw7 = new THREE.Vector3();
  function wireK7(x, y, z) { const c = d.camera; if (!c) return 1; const W = TRAP267.wire; return clamp(cw7.set(x, y, z).distanceTo(c.position) * W.px / W.r, 1, W.kMax); }
  function stretch(m, ax, ay, az, bx, by, bz) {
    tmp.set(bx - ax, by - ay, bz - az);
    const L = tmp.length();
    if (!(L > 1e-3)) { m.visible = false; return; }
    m.position.set(ax, ay, az); m.scale.set(1, L, 1);
    if (T267 && (m === pull || m.userData.w7)) { const k = wireK7(ax, ay, az); m.scale.x = k; m.scale.z = k; }
    m.quaternion.setFromUnitVectors(up, tmp.multiplyScalar(1 / L));
    m.visible = true;
  }
  function showSet(p) {
    const y = ground(p.x, p.z);
    p.g.position.set(p.x, y, p.z);
    const isBait = p.k === 'b';
    p.loop.visible = !isBait; p.stake.visible = !isBait && !p.anchor; p.bait.visible = isBait;
    p.loop.material = p.k === 'l' ? wireL : wire;
    p.loop.scale.setScalar(p.sprung ? 0.35 : 1);
    p.tie.visible = false;
    if (!isBait && p.anchor) stretch(p.tie, p.x, y + 0.05, p.z, p.anchor.x, y + 0.3, p.anchor.z);
    p.g.visible = true;
    if (p.anchor && p.tie.visible) { p.tie.position.sub(p.g.position); }
    if (p.s6) p.s6.kit.visible = !isBait && !p.sprung;
    if (p.sm5) {
      const arm = !isBait && !p.sprung;
      p.sm5.visible = arm && p.k !== 'l'; if (p.sl5) p.sl5.visible = arm && p.k === 'l';
      const tr = T266 && trailNear264(TRAILS264.b, p.x, p.z, NEAR).d < trailNear264(TRAILS264.a, p.x, p.z, NEAR).d ? TRAILS264.b : TRAILS264.a;
      if (arm) { p.loop.visible = false; p.stake.visible = false; trailNear264(tr, p.x, p.z, NEAR); trailAt264(tr, NEAR.s, AT); p.g.rotation.y = Math.atan2(AT.dz, -AT.dx); }
      else p.g.rotation.y = 0;
      if (p.tie.visible) { p.tie.position.applyAxisAngle(up, -p.g.rotation.y); p.tie.quaternion.premultiply(Q4.setFromAxisAngle(up, -p.g.rotation.y)); }
    }
    if (T265 && isBait && d.models265 && d.models265.Bait265) p.g.rotation.y = (p.x * 7.3 + p.z * 3.1) % TAU;
  }
  let shownFrom = null;
  function syncPlaced() {
    const S = st();
    shownFrom = S;
    for (const p of pool) { p.g.visible = false; p.used = false; }
    S.placed.forEach((q, i) => {
      const p = pool[i]; if (!p) return;
      p.k = q[0]; p.x = q[1]; p.z = q[2]; p.sprung = T265 && q[3] === 1 && p.k !== 'b'; p.used = true;
      p.anchor = p.k === 'b' ? null : rateSpot264(p.x, p.z, d.colliders).anchor;
      showSet(p);
    });
  }
  function savePlaced() {
    const S = st();
    S.placed.length = 0;
    for (const p of pool) if (p.used) S.placed.push(T265 && p.sprung && p.k !== 'b' ? [p.k, Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100, 1] : [p.k, Math.round(p.x * 100) / 100, Math.round(p.z * 100) / 100]);
  }
  const usedOf = (kind) => { let n = 0; for (const p of pool) if (p.used && (kind === 'b' ? p.k === 'b' : p.k !== 'b')) n++; return n; };
  const ghostM = new THREE.MeshBasicMaterial({ color: 0x66ff88, transparent: true, opacity: 0.85, depthWrite: false, depthTest: false });
  const ghost = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.5, 32), ghostM);
  ghost.rotation.x = -Math.PI / 2; ghost.visible = false; ghost.renderOrder = 3; ghost.name = 'Trap264 preview';
  root.add(ghost);
  const ghostSet = new THREE.Group(); ghostSet.visible = false; root.add(ghostSet);
  const gLoop = new THREE.Mesh(loopG, ghostM); gLoop.position.y = 0.06; ghostSet.add(gLoop);
  const C_GOOD = new THREE.Color(0x58ff7a), C_OK = new THREE.Color(0xffd24a), C_BAD = new THREE.Color(0xff4a3a);
  let model = null;
  let young7 = null;
  if (T267 && d.beast) { try { young7 = youngBoar267(d.beast(), B.scale, d.beastScale || 1.3); } catch (e) { young7 = null; console.warn('[trap264] TRAP267 young boar failed', e); } }
  if (!young7) { try { model = d.part ? d.part('beast', 'Thornback', { cloneMaterials: true }) : null; } catch { model = null; } }
  let M8 = null;
  if (T268 && young7) { try { M8 = youngMotion268(young7, d.beast(), d); } catch (e) { M8 = null; console.warn('[trap264] TRAP268 motion failed', e); } }
  const L8 = { out: { x: 0, z: 0 } };
  const boar = new THREE.Group(); boar.name = 'Trap264 boar'; boar.visible = false;
  const body = new THREE.Group(); boar.add(body);
  const parts = {};
  if (young7) {
    model = young7.root;
    model.traverse((o) => {
      if (!o.isMesh) return;
      if (!/^Fur(66|70)_/.test(o.name)) { o.castShadow = true; o.receiveShadow = true; }
      for (const m of [o.material].flat()) if (m && m.name === 'Ember Spines') m.visible = false;
    });
    for (const n in young7.parts) { const o = young7.parts[n]; o.userData.rest264 = { x: o.rotation.x, y: o.rotation.y, z: o.rotation.z, py: o.position.y }; parts[n] = o; }
    body.add(model);
  } else if (model) {
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry = o.geometry.clone();
      o.castShadow = true; o.receiveShadow = true;
      for (const m of [o.material].flat()) { if (m.name === 'Ember Spines') m.visible = false; else if (T266 && m.map) dressBoar266(m); else if (m.color) m.color.multiplyScalar(1.25); }
    });
    for (const n of ['Body', 'Head', 'LegFL', 'LegFR', 'LegBL', 'LegBR', 'Tail']) {
      const o = model.getObjectByName(n);
      if (o) { o.userData.rest264 = { x: o.rotation.x, y: o.rotation.y, z: o.rotation.z, py: o.position.y }; parts[n] = o; }
    }
    model.scale.multiplyScalar(B.scale);
    body.add(model);
  }
  root.add(boar);
  let noose7 = null;
  const hoof6 = new THREE.Vector3(0, 0, 0.3), W6 = { on: false, n: 0, px: null, py: null, pz: null, qx: null, qy: null, qz: null, links: [], drop: 0 };
  if (T266 && model) {
    boar.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    if (Number.isFinite(box.min.y) && Math.abs(box.min.y) > 0.005) { model.position.y -= box.min.y / Math.max(1e-6, body.scale.y); boar.updateMatrixWorld(true); }
    W6.drop = +box.min.y.toFixed(3);
    const leg = parts.LegFL;
    if (leg) {
      const lb = new THREE.Box3().setFromObject(leg);
      if (Number.isFinite(lb.min.y)) { hoof6.set((lb.min.x + lb.max.x) / 2, lb.min.y + 0.04, (lb.min.z + lb.max.z) / 2); leg.worldToLocal(hoof6); }
    }
    if (T267 && leg) {
      const ws = leg.getWorldScale(new THREE.Vector3()).x || 1, W = TRAP267.wire;
      noose7 = new THREE.Mesh(new THREE.TorusGeometry(W.noose, W.r * 1.1, 6, 18), wire7);
      noose7.name = 'Trap267 noose'; noose7.rotation.x = Math.PI / 2; noose7.position.copy(hoof6); noose7.position.y += W.nooseUp / ws;
      noose7.scale.setScalar(1 / ws); noose7.userData.s7 = 1 / ws; noose7.visible = false; noose7.castShadow = true; leg.add(noose7);
    }
    const N = T267 ? TRAP267.wire.n : TRAP266.wire.n;
    W6.n = N; W6.px = new Float32Array(N + 1); W6.py = new Float32Array(N + 1); W6.pz = new Float32Array(N + 1); W6.qx = new Float32Array(N + 1); W6.qy = new Float32Array(N + 1); W6.qz = new Float32Array(N + 1);
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(tieG7, wire7); m.visible = false; m.castShadow = T267; m.userData.w7 = T267; m.name = 'Trap266 wire ' + i; m.frustumCulled = false; root.add(m); W6.links.push(m); }
  }
  const pose = (n, rx, ry = 0, rz = 0) => { const o = parts[n]; if (!o) return; const r = o.userData.rest264; o.rotation.set(r.x + rx, r.y + ry, r.z + rz); };
  const Bo = { state: 'off', x: 0, z: 0, y: 0, facing: 0, s: 0, hp: B.hp, a: 0, wary: false, rage: false, ever: false, t: 0, phase: 0, plan: [], pi: 0,
    hold: 0, set: null, eatT: 0, tx: 0, tz: 0, back: 0, cdx: 0, cdz: 0, run: 0, hitOnce: false, gore: false, why: '', deadT: 0, dist: 99, pullT: 0, cry: 0, dust: 0, lunge: 0, rejoin: false, stuns: 0, gores: 0, sag: 0 };
  const O = { wind: 'w', wx: 1, wz: 0, startT: -1, done: false, waited: false, camp: true, outN: -1, readT: 0 };
  const tally = { walks: 0, caught: 0, missed: 0, broke: 0, scented: 0, heard: 0, seen: 0, kills: 0, clean: 0, eats: 0, detours: 0, rolls: [] };
  function newOuting() {
    const S = st();
    O.wind = windFor264(S.outing); const v = windVec264(O.wind); O.wx = v[0]; O.wz = v[1];
    if (T265) { const w = windDir265(typeof window !== 'undefined' && window.__wind56 ? window.__wind56.dir : null); O.wind = 'world'; O.wx = w[0]; O.wz = w[1]; }
    O.startT = -1; O.done = false; O.waited = false; O.outN = S.outing;
    if (T266) { const r = route266(S.kills); if (RT.prev && r !== RT.prev) RT.told = false; RT.prev = r; setRoute(r); }
    boarReset();
  }
  const F6 = { on: false, t: 0, taken: 0, hurt: 0, hits: 0, windows: 0, used: 0, charges: 0, stuns: 0, win: false, winHit: false, last: null };
  function f6Window() { if (!F6.on) return; F6.windows++; F6.win = true; F6.winHit = false; }
  const T7 = { gores: 0, backs: 0, checks: 0, eases: 0, easeF: 0, seenF: 0, fightF: 0, sags: 0 };
  const T8 = { lanes: 0, run: 0, runs: [], cuts: 0, zones: [] };
  const FV7 = { key: 0, seen: -1, on: false, acc: 0, t: 0, yaw: 0, need: false, out: { yaw: 0, pitch: 0, seen: 0, need: false }, pitch: 0 };
  function boarReset() {
    Bo.gores = 0; Bo.sag = 0; Bo.shiftMax = 0;
    if (M8) M8.reset();
    Bo.state = 'off'; Bo.hp = B.hp; Bo.a = 0; Bo.stuns = 0; Bo.rejoin = false; Bo.wary = false; Bo.rage = false; Bo.ever = false; Bo.t = 0; Bo.s = 0; Bo.set = null; Bo.hitOnce = false;
    boar.visible = false; pull.visible = false; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
    if (T266) { W6.on = false; for (const m of W6.links) m.visible = false; F6.on = false; }
  }
  function setState(s) { Bo.state = s; Bo.t = 0; }
  function startWalk(s0 = 0) {
    trailAt264(RT.pts, fin(s0), AT);
    Bo.x = AT.x; Bo.z = AT.z; Bo.s = Math.max(0, fin(s0)); Bo.facing = Math.atan2(AT.dx, AT.dz); Bo.y = ground(Bo.x, Bo.z);
    const sets = pool.map((p) => (p.used ? { k: p.k, x: p.x, z: p.z } : null));
    Bo.plan = T266 ? plan266(sets, RT.route) : plan264(sets); Bo.pi = 0; while (Bo.pi < Bo.plan.length && Bo.plan[Bo.pi].s < Bo.s) Bo.pi++; Bo.a = 0; Bo.wary = false; Bo.rage = false; Bo.ever = false; Bo.hp = B.hp;
    boar.visible = true; setState('walk'); tally.walks++;
    if (M8) M8.reset();
    if (T266) { W6.on = false; for (const m of W6.links) m.visible = false; F6.on = false; }
    d.log?.('trap264 walk: plan ' + JSON.stringify(Bo.plan) + ' wind ' + O.wind + (T266 ? ' trail ' + RT.route : ''));
  }
  const H = { x: 0, z: 0, lx: NaN, lz: NaN, v: 0, hide: '', dist: 99 };
  const hideAt = (x, z) => { for (const id of HIDE_IDS) { const h = hideRec(id); if (Math.hypot(x - h.at[0], z - h.at[1]) < TRAP264.hideR) return id; } return ''; };
  const swinging = () => hunter.state === 'swing' || hunter.state === 'charge' || hunter.state === 'slash';
  const inArea = (x, z) => Math.hypot(x - TRAP264.area.c[0], z - TRAP264.area.c[1]) < TRAP264.area.r;
  function snareAt(i) { const p = pool[i]; return p && p.used ? p : null; }
  function rollSnare(e) {
    const p = snareAt(e.i);
    if (!p || p.sprung || p.k === 'b') return false;
    const chance = catchChance264({ lane: e.lane, pinch: e.pinch, bait: e.bait, wary: Bo.wary });
    const r = Math.random(), hit = r < chance;
    tally.rolls.push([+chance.toFixed(2), hit ? 1 : 0]);
    if (tally.rolls.length > 64) tally.rolls.shift();
    p.sprung = true;
    const y = ground(p.x, p.z);
    if (hit) {
      Bo.set = p; Bo.ever = true; Bo.hold = holdTime264(!!p.anchor, p.k === 'l');
      Bo.x = p.x; Bo.z = p.z; setState('caught'); Bo.cry = 0; Bo.dust = 0; Bo.lunge = 2.2;
      if (T265) { showSet(p); p.loop.visible = false; Bo.jT = 0; Bo.jP = 0.5; Bo.ax = p.anchor ? p.anchor.x : p.x + 0.32; Bo.az = p.anchor ? p.anchor.z : p.z; Bo.face0 = Bo.facing; LZ5.key++; }      st().caught++; tally.caught++;
      d.sfx?.at(p.x, p.z).ropeBite241(1.2); d.sfx?.at(p.x, p.z).squeal(1);
      d.particles?.burst('clod', tmp.set(p.x, y + 0.1, p.z), 14, { speed: 3, up: 2.5, spread: 0.8 });
      d.particles?.burst('dust', tmp.set(p.x, y + 0.2, p.z), 10, { speed: 2, up: 1.2, spread: 1 });
      d.addFloat?.('掛かった！', tmp.set(p.x, y + 1.6, p.z), 'item');
      d.toast?.(p.anchor || p.k === 'l' ? '括り罠に掛かった！ 木に結んだ針金が張りつめる' : '括り罠に掛かった！ 杭だけでは長くはもたない');
      d.log?.(`trap264 caught (p ${chance.toFixed(2)}, hold ${Bo.hold}s, ${p.anchor ? 'tree' : 'stake'})`);
    } else {
      st().missed++; tally.missed++;
      showSet(p);
      if (T265) { savePlaced(); d.saveGame?.('trap264 sprung'); }
      d.sfx?.at(p.x, p.z).clank(); d.sfx?.at(Bo.x, Bo.z).snort();
      d.particles?.burst('leaf', tmp.set(p.x, y + 0.2, p.z), 6, { speed: 2, up: 2, spread: 0.6 });
      d.toast?.('罠が空を切った！ 輪が締まる音にイノシシが跳ねた');
      d.log?.(`trap264 missed (p ${chance.toFixed(2)})`);
      enrage('miss');
    }
    return true;
  }
  function enrage(why) {
    Bo.rage = true; Bo.why = why;
    if (H.dist < (why === 'alarm' ? TRAP264.alarm.turnR : 22) && hunter.state !== 'dead') { tellState(false); d.sfx?.at(Bo.x, Bo.z).hoofScrape(); }
    else flee();
  }
  function tellState(gore) {
    Bo.gore = !!gore; Bo.aim8 = false;
    if (T266) {
      if (!F6.on) { F6.on = true; F6.t = 0; F6.taken = 0; F6.hurt = 0; F6.hits = 0; F6.windows = 0; F6.used = 0; F6.charges = 0; F6.stuns = 0; F6.win = false; }
      F6.win = false;
      if (T267 && Bo.gore && backs267(Bo.gores, Bo.dist, F.goreR + B.radius + 0.6)) {
        const bs = backSpot267(Bo.x, Bo.z, H.x, H.z, near, B.radius * 0.8);
        if (bs) { Bo.gore = false; Bo.gores = 0; Bo.tx = bs.x; Bo.tz = bs.z; T7.backs++; setState('back267'); FV7.key++; return; }
      }
      Bo.shiftMax = 0; Bo.aim8 = false;
      if (T268 && !Bo.gore) {
        const s8 = clearSpot268(Bo.x, Bo.z, H.x, H.z, near, B.radius * 0.8);
        if (s8) { Bo.tx = s8.x; Bo.tz = s8.z; Bo.shiftMax = trotMax268(s8.trot); Bo.aim8 = true; Bo.aox = s8.ox; Bo.aoz = s8.oz; T8.lanes++; T8.spot = [+s8.x.toFixed(2), +s8.z.toFixed(2), +s8.run.toFixed(2), +s8.trot.toFixed(2), +s8.ox.toFixed(2), +s8.oz.toFixed(2)]; setState('shift266'); return; }
      }
      const sp = Bo.gore ? null : clearSpot266(Bo.x, Bo.z, H.x, H.z, near, B.radius * 0.8);
      if (sp) { Bo.tx = sp.x; Bo.tz = sp.z; setState('shift266'); return; }
    }
    setState('tell');
  }
  function flee() {
    if (T266 && F6.on) { F6.last = { ...fightSum266(F6), end: 'fled' }; F6.on = false; }
    setState('flee');
    Bo.facing = Math.atan2(Bo.x - H.x, Bo.z - H.z);
    d.sfx?.at(Bo.x, Bo.z).snort();
  }
  function breakLoose() {
    const p = Bo.set;
    if (p) { p.used = false; p.g.visible = false; savePlaced(); }
    Bo.set = null; pull.visible = false;
    st().broke++; tally.broke++;
    d.sfx?.at(Bo.x, Bo.z).ropeBite241(1.4); d.sfx?.at(Bo.x, Bo.z).squeal(1.2);
    d.particles?.burst('splinter', tmp.set(Bo.x, Bo.y + 0.3, Bo.z), 8, { speed: 4, up: 2.5, spread: 0.6 });
    d.toast?.('針金が切れた！ 怒り狂って向かってくる');
    d.log?.('trap264 broke loose');
    Bo.rage = true; Bo.why = 'broke';
    if (T266 && W6.n) { W6.on = true; W6.fresh = true; }
    if (hunter.state !== 'dead' && H.dist < 30) tellState(H.dist < F.near); else flee();
  }
  prey345('boar264', [Bo], { r: B.radius, h: 0.8, close: 2.2, lockR: 34, ok: (b) => boar.visible && b.state !== 'off' && b.state !== 'dead' && b.state !== 'gone' && b.state !== 'flee' });
  function swing(charge, reach) {
    if (!boar.visible || Bo.state === 'off' || Bo.state === 'dead' || Bo.state === 'gone' || Bo.state === 'flee') return false;
    const dx = Bo.x - hunter.pos.x, dz = Bo.z - hunter.pos.z, dd = Math.hypot(dx, dz) - B.radius;
    if (!(dd <= fin(reach, 2.5) + 0.2)) return false;
    const ang = Math.abs(wrap(Math.atan2(dx, dz) - hunter.facing));
    if (ang > 1.1 && dd > 0.4) return false;
    const w = hunter.weaponId, caught = Bo.state === 'caught';
    const mul = snaredMul264(charge, caught);
    const dmg = Math.max(1, Math.round(fin(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 }), 10) * mul));
    Bo.hp -= dmg;
    const killed = Bo.hp <= 0;
    if (T266 && F6.on) { F6.hits++; if (F6.win && !F6.winHit) { F6.winHit = true; F6.used++; } }
    if (G) G.hitstop = Math.max(G.hitstop || 0, impactStop(charge) * (mul > 1 ? 0.95 : 0.7));
    tmp.set(Bo.x, Bo.y + 0.55, Bo.z);
    d.particles?.burst('blood', tmp, 3 + Math.round(fin(charge) * 4), { speed: 3, up: 2, spread: 0.6 });
    d.particles?.burst('hair', tmp, 6, { speed: 2.5, up: 2, spread: 0.6 });
    d.addFloat?.(String(dmg) + (mul > 1 ? ' 罠' : ''), tmp2.set(Bo.x, Bo.y + 1.4, Bo.z), mul > 1 || charge >= 1 ? 'big' : '');
    if (d.hitFx) d.hitFx(charge, killed); else d.sfx?.hit?.(charge, killed);
    if (M8) { const z8 = M8.hit(dmg, charge, killed, hunter.pos, hunter.facing, w); if (z8) { T8.cuts++; T8.zones.push(z8); if (T8.zones.length > 16) T8.zones.shift(); } }
    if (mul > 1) { tally.snaredHits = (tally.snaredHits || 0) + 1; d.sfx?.at(Bo.x, Bo.z).squeal(1.2); }
    if (killed) { kill(caught); return true; }
    if (caught) {
      const cost = T267 ? blowCost267(charge, TRAP264.hold.blow) : TRAP264.hold.blow;
      Bo.hold -= cost; Bo.cry = 0;
      if (T267 && cost === 0) { Bo.sag = TRAP267.held.sag; T7.sags++; }
      if (Bo.hold <= 0) breakLoose();
    }
    else if (Bo.state === 'walk' || Bo.state === 'eat' || Bo.state === 'detour' || Bo.state === 'rejoin') { Bo.rage = true; tellState(H.dist < F.near); d.sfx?.at(Bo.x, Bo.z).squeal(0.9); }
    return true;
  }
  function kill(caught) {
    const S = st();
    setState('dead'); Bo.deadT = 0; pull.visible = false;
    if (T266 && F6.on) { F6.last = { ...fightSum266(F6), end: 'kill' }; F6.on = false; d.log?.('trap266 fight ' + JSON.stringify(F6.last)); }
    S.kills++; tally.kills++;
    if (caught) { S.clean++; tally.clean++; }
    if (caught && Bo.set) {
      const p = Bo.set, id = KITEM[p.k] || 'snare264';
      G.inv[id] = (G.inv[id] | 0) + 1;
      p.used = false; p.g.visible = false; savePlaced();
      d.addFloat?.(KNAME[p.k] + 'を回収', tmp.set(p.x, Bo.y + 2, p.z), 'item');
    }
    Bo.set = null;
    d.sfx?.at(Bo.x, Bo.z).squeal(0.6); if (!M8) d.sfx?.at(Bo.x, Bo.z).bodyFall(0.8);
    d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.2, Bo.z), 14, { speed: 2.5, up: 1.4, spread: 1 });
    const ids = drops264(caught, COOK286);
    ids.forEach((id, i) => {
      const a = Math.atan2(hunter.pos.x - Bo.x, hunter.pos.z - Bo.z) + (i - (ids.length - 1) / 2) * 0.7;
      const to = new THREE.Vector3(Bo.x + Math.sin(a) * 1.1, 0, Bo.z + Math.cos(a) * 1.1);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(Bo.x, Bo.y + 0.6, Bo.z), to, 0, id === 'cleanHide264');
    });
    if (caught) d.toast?.('罠に掛かったまま仕留めた。皮に傷がない');
    d.saveGame?.('trap264 kill');
    try { d.onKill?.(TRAP264.kind, { trap264: !!Bo.ever, clean264: !!caught }); } catch (e) { console.warn('[trap264] onKill', e); }
    d.log?.(`trap264 killed (${caught ? 'in the snare' : Bo.ever ? 'after the snare' : 'without'})`);
  }
  let driftT = 0, hudT = 0, kitT = 0;
  const driftOpt = { speed: 0.9, up: 0.25, spread: 0.6, dir: new THREE.Vector3(), size: 0.8, alpha: 0.9 };
  function update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    if (!hunter || !hunter.pos || !Number.isFinite(hunter.pos.x + hunter.pos.z)) return;
    const S = st();
    if (shownFrom !== S) syncPlaced();
    H.x = hunter.pos.x; H.z = hunter.pos.z;
    if (Number.isFinite(H.lx)) { const m = Math.hypot(H.x - H.lx, H.z - H.lz), v = m > 3 ? 0 : m / dt; H.v += ((Number.isFinite(v) ? Math.min(v, 20) : 0) - H.v) * Math.min(1, dt * 6); }
    H.lx = H.x; H.lz = H.z;
    H.hide = hideAt(H.x, H.z);
    const an = d.LAYOUT && d.LAYOUT.anvil, campD = an ? Math.hypot(H.x - an.x, H.z - an.z) : 99;
    if (campD < 22) { if (!O.camp) { O.camp = true; boarReset(); } }
    else if (campD > 26 && O.camp) { O.camp = false; S.outing = Math.min(99999, S.outing + 1); newOuting(); }
    if (O.outN !== S.outing) newOuting();
    kitT -= dt;
    if (kitT <= 0) {
      kitT = 0.5;
      if (due264(G.quest231) && !S.told) {
        S.told = 1;
        for (const id of ['snare264', 'bait264']) if (!(G.inv[id] > 0)) G.inv[id] = 1;
        d.banner?.('罠師の権六の札', '括り罠と餌を一つずつ受け取った。拠点の鍛冶台のそばで V を押せば罠作り');
        const m = d.map && d.map(); if (m && m.addMark) m.addMark('trap264:trails', TRAP264.area.way[0], TRAP264.area.way[1], 'trap264');
        d.saveGame?.('trap264 kit');
      }
    }
    const here = inArea(H.x, H.z), live = live264(G.quest231, S);
    hudT -= dt;
    if (hudT <= 0) { hudT = 0.1; hud(here); }
    if (here) {
      driftT -= dt;
      if (driftT <= 0) {
        driftT = TRAP264.drift.every;
        const a = Math.random() * TAU, r = Math.random() * TRAP264.drift.near;
        const x = H.x + Math.cos(a) * r - O.wx * 3, z = H.z + Math.sin(a) * r - O.wz * 3;
        driftOpt.dir.set(O.wx, 0.05, O.wz);
        d.particles?.burst('down', tmp.set(x, ground(x, z) + 0.6 + Math.random() * 1.4, z), 1, driftOpt);
      }
    }
    if (live && here && Bo.state === 'off' && !O.done && d.dusk && d.dusk()) {
      if (O.startT < 0) O.startT = O.waited ? B.wait : B.delay;
      O.startT -= dt;
      trailAt264(RT.pts, 0, AT);
      if (O.startT <= 0 && Math.hypot(AT.x - H.x, AT.z - H.z) > 12) startWalk();
    }
    if (Bo.state !== 'off') { step(dt); if (M8 && boar.visible && Bo.state !== 'off') M8.update(dt, Bo, Bo.hp / B.hp, Bo.rage); }
    placingTick();
    if (T265) tick265(dt);
    if (T266) tick266(dt, here, live);
  }
  let rag6T = 0;
  function tick266(dt, here, live) {
    rag6T += dt;
    const R6 = TRAP266.snare.rag;
    for (const p of pool) {
      if (!p.s6 || !p.s6.kit.visible || !p.g.visible) continue;
      const k = Math.sin(rag6T * R6.rate + p.s6.ph), k2 = Math.sin(rag6T * R6.rate * 1.7 + p.s6.ph * 2.3);
      p.s6.rag.rotation.set(0.18 + k * R6.sway * 0.5, p.s6.ph, k2 * R6.sway);
    }
    if (here && live && RT.route === 'b' && !RT.told && hunter.state !== 'dead') {
      RT.told = true;
      d.toast?.('獣道の様子が変わった。古い道の跡が、今日は黒く濡れている');
    }
    if (F6.on) F6.t += dt;
    if (W6.on) wire266(dt);
    if (young7 && boar.visible && !M8) furSync267(young7.fur);
    if (noose7) { const on = boar.visible && (Bo.state === 'caught' || W6.on); if (noose7.visible !== on) noose7.visible = on; if (on) noose7.scale.setScalar(noose7.userData.s7 * Math.min(1.6, wireK7(Bo.x, Bo.y + 0.1, Bo.z))); }
  }
  const v6 = new THREE.Vector3();
  function wire266(dt) {
    const leg = parts.LegFL, N = W6.n, L = (T267 ? TRAP267.wire.len : TRAP266.wire.len) / N, damp = TRAP266.wire.damp, g = TRAP266.wire.g * dt * dt;
    if (!leg || !boar.visible) { for (const m of W6.links) m.visible = false; return; }
    boar.updateMatrixWorld(true);
    v6.copy(hoof6); leg.localToWorld(v6);
    if (!Number.isFinite(v6.x + v6.y + v6.z)) return;
    if (W6.fresh) { W6.fresh = false; for (let i = 0; i <= N; i++) { W6.px[i] = W6.qx[i] = v6.x - Math.sin(Bo.facing) * L * i; W6.pz[i] = W6.qz[i] = v6.z - Math.cos(Bo.facing) * L * i; W6.py[i] = W6.qy[i] = v6.y; } }
    W6.px[0] = W6.qx[0] = v6.x; W6.py[0] = W6.qy[0] = v6.y; W6.pz[0] = W6.qz[0] = v6.z;
    for (let i = 1; i <= N; i++) {
      const x = W6.px[i], y = W6.py[i], z = W6.pz[i];
      W6.px[i] += (x - W6.qx[i]) * damp; W6.py[i] += (y - W6.qy[i]) * damp - g; W6.pz[i] += (z - W6.qz[i]) * damp;
      W6.qx[i] = x; W6.qy[i] = y; W6.qz[i] = z;
      const fl = ground(W6.px[i], W6.pz[i]) + 0.012;
      if (W6.py[i] < fl) W6.py[i] = fl;
    }
    for (let it = 0; it < 3; it++) for (let i = 1; i <= N; i++) {
      const dx = W6.px[i] - W6.px[i - 1], dy = W6.py[i] - W6.py[i - 1], dz = W6.pz[i] - W6.pz[i - 1], l = Math.hypot(dx, dy, dz);
      if (!(l > 1e-5)) continue;
      const k = (l - L) / l;
      if (i === 1) { W6.px[i] -= dx * k; W6.py[i] -= dy * k; W6.pz[i] -= dz * k; }
      else { W6.px[i] -= dx * k * 0.5; W6.py[i] -= dy * k * 0.5; W6.pz[i] -= dz * k * 0.5; W6.px[i - 1] += dx * k * 0.5; W6.py[i - 1] += dy * k * 0.5; W6.pz[i - 1] += dz * k * 0.5; }
    }
    for (let i = 0; i < N; i++) {
      if (!Number.isFinite(W6.px[i + 1] + W6.py[i + 1] + W6.pz[i + 1])) { W6.fresh = true; return; }
      stretch(W6.links[i], W6.px[i], W6.py[i], W6.pz[i], W6.px[i + 1], W6.py[i + 1], W6.pz[i + 1]);
    }
  }
  function tick265(dt) {
    if (CR5.phase) {
      CR5.t += dt;
      if (hunter.state !== 'fish223' || !hunter.f223 || hunter.f223.phase !== CR5.phase) CR5.phase = '';
      else if (CR5.dur > 0 && CR5.t >= CR5.dur) { hunter.endFish223(); CR5.phase = ''; }
      else hunter.f223.pt = CR5.t;
    }
    const S = TRAP265.sign;
    let best = -1, bd = S.near;
    for (let i = 0; i < signGlow.length; i++) { const g = signGlow[i], dd = Math.hypot(g.x - H.x, g.z - H.z); if (dd < bd) { bd = dd; best = i; } }
    for (let i = 0; i < signGlow.length; i++) {
      const g = signGlow[i], want = i === best ? 1 - bd / S.near * 0.6 : 0;
      const k = g.k + (want - g.k) * Math.min(1, dt * S.ease);
      if (Math.abs(k - g.k) > 0.004 || (want === 0 && g.k !== 0 && k < 0.004)) {
        g.k = k < 0.004 && want === 0 ? 0 : k;
        for (const m of g.mats) m.emissiveIntensity = S.glow * g.k;
      }
    }
  }
  const LV6 = { t: 0, key: -1, yaw: 0, pitch: 0.58, seen: 0, side: 0, score: 0, n: 0 }, HB6 = { x: 0, z: 0, y: 0 }, BB6 = { x: 0, z: 0, y: 0, facing: 0 }, WB6 = { x: 0, z: 0 }, LB6 = { x: 0, z: 0 };
  let lensCols = null;
  const CV6 = { dist: 6, out: { yaw: 0, pitch: 0, score: 0, seen: 0, side: 0 }, S: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]] };
  function catchView(cam) {
    if (!lensCols) {
      lensCols = [];
      for (const c of near) {
        if (!(c.r > 0.1) || c.npc) continue;
        const g0 = ground(c.x, c.z), top = Number.isFinite(c.top238) ? c.top238 : c.trap265 ? g0 + 1.35 : c.rock ? g0 + clamp(c.r * 1.55, 0.45, 2.2) : c.low ? g0 + clamp(c.r * 1.2, 0.3, 1.0) : Infinity;
        lensCols.push({ x: c.x, z: c.z, r: c.r, top });
      }
    }
    HB6.x = H.x; HB6.z = H.z; HB6.y = fin(hunter.pos.y);
    BB6.x = Bo.x; BB6.z = Bo.z; BB6.y = Bo.y; BB6.facing = Bo.facing;
    WB6.x = fin(Bo.ax, Bo.x); WB6.z = fin(Bo.az, Bo.z);
    const sf = Math.sin(Bo.facing), cf = Math.cos(Bo.facing);
    LB6.x = Bo.x + cf * 0.13 + sf * 0.32; LB6.z = Bo.z - sf * 0.13 + cf * 0.32;
    if (T268) { catchView268(cam); return; }
    CV6.dist = fin(cam.dist, 6);
    const v = catchView266(HB6, BB6, WB6, LB6, cam.yaw + fin(cam.occSwing), lensCols, CV6);
    if (Number.isFinite(v.yaw)) { LV6.yaw = v.yaw; LV6.pitch = clamp(fin(v.pitch, 0.58), 0.3, 0.9); LV6.seen = v.seen; LV6.side = v.side; LV6.score = v.score; LV6.n++; }
  }
  const BV8 = { yaw: 0, pitch: 0, seen: -1, side: 0, score: 0, dist: 0 };
  function catchView268(cam) {
    const L = TRAP268.lens;
    CV6.pitches = L.pitches; CV6.half = L.half; BV8.seen = -1;
    for (const D of L.dists) {
      CV6.dist = D;
      const v = catchView266(HB6, BB6, WB6, LB6, cam.yaw + fin(cam.occSwing), lensCols, CV6);
      if (!Number.isFinite(v.yaw) || !(v.score > -Infinity) || v.seen <= BV8.seen + 1e-6) continue;
      BV8.yaw = v.yaw; BV8.pitch = v.pitch; BV8.seen = v.seen; BV8.side = v.side; BV8.score = v.score; BV8.dist = D; (T8.lensTry ||= {})[D] = +v.seen.toFixed(2);
      if (v.seen >= L.seen) break;
    }
    if (BV8.seen < 0) return;
    LV6.yaw = BV8.yaw; LV6.pitch = clamp(fin(BV8.pitch, 0.58), 0.16, 0.9); LV6.seen = BV8.seen; LV6.side = BV8.side; LV6.score = BV8.score; LV6.n++;
    V8.dist = BV8.dist;
  }
  function lens(cam, dt) {
    if (!T265 || !cam || !(dt > 0)) return;
    const L = TRAP265.lens, R = TRAP265.read;
    if (LZ5.key !== LZ5.seen) {
      LZ5.seen = LZ5.key;
      LZ5.on = !cam.lock && hunter.state !== 'dead' && Bo.state === 'caught' && Math.hypot(Bo.x - H.x, Bo.z - H.z) < L.near;
      LZ5.t = 0; LZ5.acc = fin(cam.turnAcc);
      if (LZ5.on) LZ5.n++;
    }
    if (LZ5.on) {
      LZ5.t += dt;
      if (cam.lock || LZ5.t > L.hold || fin(cam.turnAcc) - LZ5.acc > L.letGo || Bo.state !== 'caught') LZ5.on = false;
      else {
        let want, pw = L.pitch;
        if (T266) {
          LV6.t -= dt;
          if (LV6.t <= 0 || LV6.key !== LZ5.key) { LV6.t = TRAP266.lens.every; LV6.key = LZ5.key; catchView(cam); }
          want = LV6.yaw; pw = LV6.pitch;
        } else want = catchYaw265(H.x, H.z, Bo.x, Bo.z, cam.yaw);
        const e = wrap(want - (cam.yaw + fin(cam.occSwing)));
        const k = 1 - Math.exp(-L.ease * dt), m = L.rate * dt;
        const ny = cam.yaw + clamp(e * k, -m, m);
        if (Number.isFinite(ny)) cam.yaw = ny;
        const np = cam.pitch + clamp((pw - cam.pitch) * k, -m, m);
        if (Number.isFinite(np)) cam.pitch = np;
        if (Math.abs(e) < 0.08) LZ5.framed++;
      }
    }
    if (T267) fightLens267(cam, dt);
    if (T268) {
      const on = LZ5.on && T266 && Bo.state === 'caught';
      V8.w += ((on ? 1 : 0) - V8.w) * (1 - Math.exp(-TRAP268.lens.ease * dt));
      if (V8.w < 1e-3 && !on) V8.w = 0;
      if (on) {
        const cp = Math.cos(LV6.pitch), D = V8.dist;
        const lx = H.x + Math.sin(LV6.yaw) * cp * D, lz = H.z + Math.cos(LV6.yaw) * cp * D, ly = fin(hunter.pos.y) + 1.45 + Math.sin(LV6.pitch) * D;
        V8.lensD = Math.hypot(Bo.x - lx, Bo.z - lz, Bo.y + 0.4 - ly);
        V8.fov = fov268(V8.lensD); V8.bx = Bo.x; V8.by = Bo.y + TRAP268.lens.y; V8.bz = Bo.z;
      }
    }
    if (LZ5.read) {
      LZ5.rt += dt;
      const k = 1 - Math.exp(-R.ease * dt), m = R.rate * dt;
      if (LZ5.rt < R.t && fin(cam.turnAcc) - LZ5.acc < R.letGo) {
        const want = Math.atan2(H.x - LZ5.rx, H.z - LZ5.rz), e = wrap(want - (cam.yaw + fin(cam.occSwing)));
        const ny = cam.yaw + clamp(e * k, -m, m); if (Number.isFinite(ny)) cam.yaw = ny;
        if (cam.pitch < R.pitch) { const np = cam.pitch + clamp((R.pitch - cam.pitch) * k, -m, m); if (Number.isFinite(np)) cam.pitch = np; }
      } else if (Number.isFinite(LZ5.pitch0) && LZ5.rt < R.t + 1.5) {
        const np = cam.pitch + clamp((LZ5.pitch0 - cam.pitch) * k, -m, m); if (Number.isFinite(np)) cam.pitch = np;
        if (Math.abs(cam.pitch - LZ5.pitch0) < 0.01) LZ5.read = false;
      } else LZ5.read = false;
    }
  }
  const HB7 = { x: 0, z: 0, y: 0 }, BB7 = { x: 0, z: 0, y: 0 };
  const V8 = { w: 0, dist: TRAP268.lens.dist, fov: TRAP268.lens.fov0, fov0: TRAP268.lens.fov0, lensD: 0, look: TRAP268.lens.look, bx: 0, by: 0, bz: 0 };
  function fightLens267(cam, dt) {
    const s = Bo.state, V = TRAP267.view;
    const fighting = boar.visible && (s === 'shift266' || s === 'tell' || s === 'charge' || s === 'back267') && hunter.state !== 'dead';
    if (!fighting || cam.lock || Bo.dist > V.near) { FV7.on = false; return; }
    if (FV7.key !== FV7.seen) { FV7.seen = FV7.key; FV7.on = true; FV7.acc = fin(cam.turnAcc); FV7.t = 0; }
    if (!FV7.on) return;
    if (fin(cam.turnAcc) - FV7.acc > V.letGo) { FV7.on = false; return; }
    if (!lensCols) catchView(cam);
    T7.fightF++;
    FV7.t -= dt;
    const yawNow = cam.yaw + fin(cam.occSwing);
    if (FV7.t <= 0) {
      FV7.t = V.every;
      HB7.x = H.x; HB7.z = H.z; HB7.y = fin(hunter.pos.y); BB7.x = Bo.x; BB7.z = Bo.z; BB7.y = Bo.y;
      const v = fightView267(HB7, BB7, yawNow, cam.pitch, fin(cam.dist, 6), lensCols, FV7.out);
      FV7.need = v.need && v.seen > 0; FV7.yaw = v.yaw; FV7.pitch = v.pitch;
      T7.checks++; if (FV7.need) T7.eases++; if (!v.need) T7.seenF++;
    }
    if (!FV7.need) return;
    T7.easeF++;
    const e = wrap(FV7.yaw - yawNow), k = 1 - Math.exp(-V.ease * dt), m = V.rate * dt;
    const ny = cam.yaw + clamp(e * k, -m, m);
    if (Number.isFinite(ny)) cam.yaw = ny;
    const np = cam.pitch + clamp((FV7.pitch - cam.pitch) * k, -m, m);
    if (Number.isFinite(np) && FV7.pitch > cam.pitch) cam.pitch = np;
    if (Math.abs(e) < 0.05 && !(FV7.pitch - cam.pitch > 0.03)) FV7.need = false;
  }
  function readLens(x, z, cam) { LZ5.read = true; LZ5.rx = x; LZ5.rz = z; LZ5.rt = 0; LZ5.acc = fin(cam && cam.turnAcc); LZ5.pitch0 = cam ? cam.pitch : NaN; }
  function talk() {
    const S = st();
    if (T266) { const r = RT.route; return { lines: gonrokuLines266([O.wx, O.wz], r, readOn264(S.read, r), readOn264(S.read, r === 'b' ? 'a' : 'b')) }; }
    return { lines: gonrokuLines265([O.wx, O.wz], readOn264(S.read, 'a'), readOn264(S.read, 'b')) };
  }
  function legs(speed, k) {
    Bo.phase += dt0 * speed * 5.2;
    const a = Math.sin(Bo.phase) * k, b = Math.sin(Bo.phase + Math.PI) * k;
    pose('LegFL', a); pose('LegBR', a); pose('LegFR', b); pose('LegBL', b);
  }
  let dt0 = 0;
  function moveTo(speed, dt) { Bo.x += Math.sin(Bo.facing) * speed * dt; Bo.z += Math.cos(Bo.facing) * speed * dt; }
  function turnTo(face, rate, dt) { Bo.facing += clamp(wrap(face - Bo.facing), -rate * dt, rate * dt); }
  function struggle265(dt, k) {
    const S = TRAP265.struggle;
    Bo.jT = fin(Bo.jT) + dt * k;
    if (!(Bo.jP > 0)) Bo.jP = 0.9;
    if (Bo.jT >= Bo.jP) { Bo.jT -= Bo.jP; Bo.jP = S.period[0] + Math.random() * (S.period[1] - S.period[0]); Bo.jSide = Math.random() < 0.5 ? -1 : 1; Bo.snapped = false; }
    const J = jerk265(Bo.jT / Bo.jP), side = Bo.jSide || 1, pullK = clamp(J.pull / S.lunge, -0.6, 1);
    const ax = fin(Bo.ax, Bo.x + 0.3), az = fin(Bo.az, Bo.z), away = T266 ? fin(Bo.face0, Bo.facing) : Math.hypot(Bo.x - ax, Bo.z - az) > 0.05 ? Math.atan2(Bo.x - ax, Bo.z - az) : fin(Bo.face0, Bo.facing);
    turnTo(away + side * 0.3 * Math.max(0, pullK), 2.2, dt);
    body.position.set(0, Math.max(0, pullK) * 0.03, J.pull);
    body.rotation.set(-S.pitch * Math.max(0, pullK) + 0.08 * J.bite, side * 0.22 * J.bite, side * S.roll * J.bite);
    pose('LegFL', S.leg * 0.55 + Math.max(0, J.pull) * 1.6 + Math.sin(Bo.t * 31) * 0.05);
    pose('LegFR', -0.45 * Math.max(0, pullK) + 0.2 * J.bite);
    pose('LegBL', 0.5 * Math.max(0, pullK) - 0.15 * J.bite); pose('LegBR', 0.42 * Math.max(0, pullK) - 0.1 * J.bite + 0.08);
    pose('Head', 0.2 * Math.max(0, pullK) - 0.35 * J.bite, side * 0.45 * J.bite); pose('Tail', 0, Math.sin(Bo.t * 20) * 0.6);
    const f = Bo.facing, sf = Math.sin(f), cf = Math.cos(f);
    Bo.dust -= dt;
    if (pullK > 0.2 && Bo.dust <= 0) { Bo.dust = 0.16; d.particles?.burst('clod', tmp.set(Bo.x - sf * 0.45, Bo.y + 0.06, Bo.z - cf * 0.45), 3, { speed: 2.4, up: 1.6, spread: 0.4 }); }
    if (J.bite > 0.5 && !Bo.snapped) {
      Bo.snapped = true; Bo.snaps = (Bo.snaps | 0) + 1;
      d.sfx?.at(Bo.x, Bo.z).ropeCreak241(1.1 * k);
      d.particles?.burst('dust', tmp.set(Bo.x + sf * 0.35, Bo.y + 0.12, Bo.z + cf * 0.35), 5, { speed: 1.6, up: 1.1, spread: 0.5 });
      d.particles?.burst('clod', tmp.set(Bo.x + sf * 0.35, Bo.y + 0.08, Bo.z + cf * 0.35), 4, { speed: 2.6, up: 2.2, spread: 0.4 });
    }
    const lx = 0.13, lz = 0.32;
    const fx = Bo.x + cf * lx + sf * lz, fz = Bo.z - sf * lx + cf * lz, p = Bo.set;
    if (p) stretch(pull, fx, Bo.y + 0.07, fz, ax, Bo.y + (p.anchor ? 0.35 : 0.2), az);
  }
  function step(dt) {
    dt0 = dt;
    if (M8) M8.pre();
    const S = st();
    Bo.t += dt;
    Bo.dist = Math.hypot(Bo.x - H.x, Bo.z - H.z); H.dist = Bo.dist;
    const sp = Bo.state;
    if (sp === 'walk' || sp === 'eat' || sp === 'detour' || sp === 'rejoin') {
      const sc = scentRate264(H.x, H.z, Bo.x, Bo.z, O.wx, O.wz) * scentK286('trap');
      const no = noiseRate264(H.v, Bo.dist, swinging());
      const se = T265 ? sightRate265(H.x, H.z, Bo.x, Bo.z, Bo.facing, !!H.hide, H.v, near, crouched()) : sightRate264(H.x, H.z, Bo.x, Bo.z, Bo.facing, !!H.hide, H.v);
      const before = Bo.a;
      Bo.a = alarmStep264(Bo.a, sc + no + se, dt);
      if (!Bo.wary && Bo.a >= TRAP264.alarm.wary) { Bo.wary = true; d.sfx?.at(Bo.x, Bo.z).sniff(1); d.log?.('trap264 wary'); }
      if (Bo.a >= 1 && before < 1) {
        const why = sc >= no && sc >= se ? 'scent' : no >= se ? 'noise' : 'sight';
        if (why === 'scent') { S.scented++; tally.scented++; } else if (why === 'noise') tally.heard++; else tally.seen++;
        d.toast?.(why === 'scent' ? 'イノシシが鼻を上げた。風に乗った匂いを嗅ぎつけられた' : why === 'noise' ? 'イノシシが足音を聞きつけた' : 'イノシシに姿を見られた');
        d.sfx?.at(Bo.x, Bo.z).snort();
        d.log?.('trap264 alarmed by ' + why);
        enrage('alarm');
        return finish(dt);
      }
    }
    if (sp === 'walk') {
      const speed = B.walk * (Bo.wary ? 0.75 : 1);
      Bo.s += speed * dt;
      while (Bo.pi < Bo.plan.length && Bo.s >= Bo.plan[Bo.pi].s) {
        const e = Bo.plan[Bo.pi++];
        if (e.type === 'snare') { if (rollSnare(e) && Bo.state !== 'walk') return finish(dt); }
        else if (e.type === 'eat') { const p = snareAt(e.i); if (p && p.k === 'b') { Bo.set = p; setState('eat'); tally.eats++; d.sfx?.at(Bo.x, Bo.z).snuffle(1); return finish(dt); } }
        else if (e.type === 'detour') { const p = snareAt(e.i); if (p && p.k === 'b') { Bo.set = p; Bo.tx = p.x; Bo.tz = p.z; Bo.back = e.back; setState('detour'); tally.detours++; return finish(dt); } }
      }
      trailAt264(RT.pts, Bo.s, AT);
      Bo.x = AT.x; Bo.z = AT.z;
      turnTo(Math.atan2(AT.dx, AT.dz), 4, dt);
      legs(speed, 0.45);
      if (Bo.s >= RT.len) { setState('drink'); d.log?.('trap264 reached the water'); }
    } else if (sp === 'eat') {
      legs(0, 0);
      pose('Head', 0.35 + Math.sin(Bo.t * 9) * 0.08);
      if (Bo.t > B.eat) {
        const p = Bo.set; if (p) { p.used = false; p.g.visible = false; savePlaced(); }
        Bo.set = null; pose('Head', 0);
        if (Bo.rejoin) { Bo.rejoin = false; trailAt264(RT.pts, Bo.back, AT); Bo.tx = AT.x; Bo.tz = AT.z; setState('rejoin'); } else setState('walk');
      }
    } else if (sp === 'detour' || sp === 'rejoin') {
      const dx = Bo.tx - Bo.x, dz = Bo.tz - Bo.z, dd = Math.hypot(dx, dz);
      turnTo(Math.atan2(dx, dz), 3, dt); moveTo(B.walk, dt); legs(B.walk, 0.45);
      if (dd < 0.5) {
        if (sp === 'detour') { Bo.rejoin = true; setState('eat'); }
        else { Bo.s = Bo.back; setState('walk'); }
      }
    } else if (sp === 'drink') {
      legs(0, 0); pose('Head', 0.45);
      if (Bo.t > 6) { flee(); Bo.why = 'water'; }
    } else if (sp === 'caught') {
      const pk = panic264(H.v, Bo.dist);
      if (T267 && Bo.sag > 0) Bo.sag -= dt; else Bo.hold -= dt * pk;
      const k = Bo.hold < 2 || pk > 1 ? 1.4 : 1;
      if (T265) { struggle265(dt, k); Bo.cry -= dt; if (Bo.cry <= 0) { Bo.cry = 1.1 + Math.random() * 0.7; d.sfx?.at(Bo.x, Bo.z).squeal(0.8); } }
      else {
      const th = Math.sin(Bo.t * 7.3) * 0.32 * k + Math.sin(Bo.t * 12.9) * 0.1;
      body.rotation.set(Math.sin(Bo.t * 5.1) * 0.08, th, Math.sin(Bo.t * 9.7) * 0.07 * k);
      body.position.set(0, 0, -0.12 - Math.abs(Math.sin(Bo.t * 3.4)) * 0.12 * k);
      Bo.phase += dt * 14; const a = Math.sin(Bo.phase) * 0.7, b = Math.sin(Bo.phase + 2) * 0.6;
      pose('LegFL', -0.35 + a); pose('LegFR', -0.2 + b); pose('LegBL', 0.25 - b * 0.4); pose('LegBR', 0.25 - a * 0.4);
      pose('Head', Math.sin(Bo.t * 6.1) * 0.35, Math.sin(Bo.t * 4.3) * 0.3); pose('Tail', 0, Math.sin(Bo.t * 20) * 0.6);
      Bo.cry -= dt; Bo.dust -= dt; Bo.pullT -= dt;
      if (Bo.cry <= 0) { Bo.cry = 1.1 + Math.random() * 0.7; d.sfx?.at(Bo.x, Bo.z).squeal(0.8); }
      if (Bo.pullT <= 0) { Bo.pullT = 0.45; d.sfx?.at(Bo.x, Bo.z).ropeCreak241(1.1 * k); }
      if (Bo.dust <= 0) { Bo.dust = 0.22; d.particles?.burst('clod', tmp.set(Bo.x + Math.sin(Bo.facing) * 0.5, Bo.y + 0.08, Bo.z + Math.cos(Bo.facing) * 0.5), 3, { speed: 2, up: 1.8, spread: 0.5 }); }
      const p = Bo.set;
      if (p) {
        const ax = p.anchor ? p.anchor.x : p.x + 0.32, az = p.anchor ? p.anchor.z : p.z;
        const fx = Bo.x + Math.sin(Bo.facing) * 0.45, fz = Bo.z + Math.cos(Bo.facing) * 0.45;
        stretch(pull, fx, Bo.y + 0.1, fz, ax, Bo.y + (p.anchor ? 0.35 : 0.12), az);
      }
      }
      Bo.lunge -= dt;
      const ahead = (H.x - Bo.x) * Math.sin(Bo.facing) + (H.z - Bo.z) * Math.cos(Bo.facing);
      if (Bo.lunge <= 0 && Bo.dist < 1.7 && ahead > Bo.dist * 0.6) { Bo.lunge = 2.4; hurt(Math.round(F.goreDmg * 0.6), false); d.sfx?.at(Bo.x, Bo.z).grunt(); }
      if (Bo.hold <= 0) breakLoose();
    } else if (T266 && (sp === 'shift266' || sp === 'tell' || sp === 'charge' || sp === 'stun' || sp === 'recover' || sp === 'back267')) {
      fight266(sp, dt);
    } else if (sp === 'tell') {
      body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
      turnTo(Math.atan2(H.x - Bo.x, H.z - Bo.z), 6, dt);
      const tell = Bo.gore ? F.goreTell : F.tell * (Bo.rage ? F.rage.tell : 1);
      pose('Head', 0.3); pose('LegFR', Math.sin(Bo.t * 16) * 0.5 - 0.3);
      if (Bo.t < dt * 1.5) { d.sfx?.at(Bo.x, Bo.z).hoofScrape(); d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.1, Bo.z), 6, { speed: 1.5, up: 1, spread: 0.6 }); }
      if (hunter.state === 'dead' || Bo.dist > F.giveUp) { flee(); return finish(dt); }
      if (Bo.t > tell) {
        if (Bo.gore) { setState('gore'); Bo.hitOnce = false; d.sfx?.at(Bo.x, Bo.z).grunt(); }
        else { setState('charge'); Bo.cdx = Math.sin(Bo.facing); Bo.cdz = Math.cos(Bo.facing); Bo.run = 0; Bo.hitOnce = false; d.sfx?.at(Bo.x, Bo.z).squeal(0.9); }
      }
    } else if (sp === 'charge') {
      const v = F.speed * (Bo.rage ? F.rage.speed : 1);
      const nx = Bo.x + Bo.cdx * v * dt, nz = Bo.z + Bo.cdz * v * dt;
      if (blocked(nx, nz)) { Bo.stuns++; setState('stun'); d.sfx?.at(Bo.x, Bo.z).tackle(); d.particles?.burst('splinter', tmp.set(nx, Bo.y + 0.5, nz), 8, { speed: 3, up: 2, spread: 0.5 }); return finish(dt); }
      Bo.x = nx; Bo.z = nz; Bo.run += v * dt; if (Bo.run > 2) Bo.stuns = 0;
      legs(v, 0.8);
      pose('Head', 0.25);
      if (!Bo.hitOnce && Bo.dist < F.hitR + B.radius) { Bo.hitOnce = true; hurt(Math.round(F.dmg * (Bo.rage ? F.rage.dmg : 1)), true); }
      if (Bo.run > F.len || Bo.t > F.chargeT) setState('recover');
    } else if (sp === 'gore') {
      pose('Head', -0.5 + Math.min(1, Bo.t / 0.15) * 0.9, Math.sin(Bo.t * 20) * 0.2);
      if (!Bo.hitOnce && Bo.t > 0.1) {
        Bo.hitOnce = true;
        const ahead = Bo.dist > 0.01 ? ((H.x - Bo.x) * Math.sin(Bo.facing) + (H.z - Bo.z) * Math.cos(Bo.facing)) / Bo.dist : 1;
        if (Bo.dist < F.goreR + B.radius && ahead > F.goreCos) hurt(Math.round(F.goreDmg * (Bo.rage ? F.rage.dmg : 1)), false);
      }
      if (Bo.t > 0.3) setState('recover');
    } else if (sp === 'recover' || sp === 'stun') {
      legs(0, 0); pose('Head', sp === 'stun' ? 0.5 : 0.1);
      body.rotation.z = sp === 'stun' ? Math.sin(Bo.t * 8) * 0.1 : 0;
      const rec = sp === 'stun' ? 1.6 : F.rec * (Bo.rage ? F.rage.rec : 1);
      if (Bo.t > rec) { body.rotation.z = 0; if (hunter.state === 'dead' || Bo.dist > F.giveUp || Bo.stuns >= 3) { Bo.why = Bo.stuns >= 3 ? 'stuck' : Bo.why; Bo.stuns = 0; flee(); } else { setState('tell'); Bo.gore = Bo.dist < F.near; } }
    } else if (sp === 'flee') {
      moveTo(F.flee, dt); legs(F.flee, 0.8); pose('Head', 0);
      if (Bo.t > 4) { setState('gone'); boar.visible = false; O.done = true; d.log?.('trap264 gone (' + Bo.why + ')'); }
    } else if (sp === 'dead') {
      Bo.deadT += dt;
      if (M8) {
        body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
        const l8 = M8.lurch(dt, L8.out), nx = Bo.x + l8.x, nz = Bo.z + l8.z;
        if (!blocked(nx, nz)) { Bo.x = nx; Bo.z = nz; }
      } else {
      const k = Math.min(1, Bo.deadT / 0.5);
      body.rotation.set(0, 0, k * 1.45); body.position.set(0, k * 0.12, 0);
      legs(0, 0);
      }
      if (Bo.deadT > B.sink && Bo.dist > 30) { setState('gone'); boar.visible = false; O.done = true; }
    }
    return finish(dt);
  }
  const dir6 = new THREE.Vector3(), cast6 = { speed: 1.8, up: 1.2, spread: 0.6, dir: dir6 }, snortOpt6 = { speed: 1.1, up: 0.15, spread: 0.25, dir: dir6 };
  const O6 = { puff: { speed: 1.5, up: 1, spread: 0.6 }, clod: { speed: 3.2, up: 2.6, spread: 0.5, dir: dir6 }, turf: { speed: 2.6, up: 2.2, spread: 0.5, dir: dir6 },
    launch: { speed: 2.4, up: 1, spread: 0.8, dir: dir6 }, launchClod: { speed: 4, up: 2.4, spread: 0.5, dir: dir6 }, splinter: { speed: 3.5, up: 2.2, spread: 0.6 }, leaf: { speed: 1.2, up: 0.3, spread: 1.4 },
    crash: { speed: 2.4, up: 1.2, spread: 1 }, trail: { speed: 1.4, up: 0.6, spread: 0.7, dir: dir6 }, trailClod: { speed: 2.6, up: 1.8, spread: 0.4, dir: dir6 }, skid: { speed: 2.2, up: 0.8, spread: 0.7, dir: dir6 } };
  const C7s = TRAP267.charge;
  const O7 = { launch: { speed: 3, up: 1.3, spread: 1.2, dir: dir6, size: C7s.dustSize }, slump: { speed: 1.6, up: 0.7, spread: 1.4, dir: dir6, size: 1 },
    trail: { speed: 1.6, up: 0.8, spread: 0.9, dir: dir6, size: C7s.dustSize }, wake: { speed: 0.6, up: 0.5, spread: 0.8, size: C7s.slumpSize },
    rake: { speed: 2, up: 1.4, spread: 0.7, dir: dir6, size: 1.4 } };
  function fight266(sp, dt) {
    const C6 = TRAP266.fight, sf = Math.sin(Bo.facing), cf = Math.cos(Bo.facing), first = Bo.t <= dt * 1.01;
    if (hunter.state === 'dead' || Bo.dist > F.giveUp) { if (sp !== 'charge') { flee(); return; } }
    if (sp === 'shift266') {
      body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
      const dx = Bo.tx - Bo.x, dz = Bo.tz - Bo.z, dd = Math.hypot(dx, dz);
      turnTo(Math.atan2(dx, dz), 7, dt);
      const v = C6.step.speed, nx = Bo.x + Math.sin(Bo.facing) * v * dt, nz = Bo.z + Math.cos(Bo.facing) * v * dt;
      if (!blocked(nx, nz)) { Bo.x = nx; Bo.z = nz; }
      legs(v, 0.6); pose('Head', 0.12, Math.sin(Bo.t * 9) * 0.15);
      if (first) d.sfx?.at(Bo.x, Bo.z).grunt();
      if (dd < 0.35 || Bo.t > (Bo.shiftMax > 0 ? Bo.shiftMax : C6.step.max)) setState('tell');
      return;
    }
    if (sp === 'back267') {
      const K = TRAP267.back, dx = Bo.tx - Bo.x, dz = Bo.tz - Bo.z, dd = Math.hypot(dx, dz);
      body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
      if (first) { d.sfx?.at(Bo.x, Bo.z).snort(); dir6.set(Math.sin(Bo.facing), 0.2, Math.cos(Bo.facing)); d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.08, Bo.z), 6, O6.skid); }
      turnTo(Math.atan2(dx, dz), K.turn, dt);
      const nx = Bo.x + Math.sin(Bo.facing) * K.speed * dt, nz = Bo.z + Math.cos(Bo.facing) * K.speed * dt;
      const stuck = blocked(nx, nz);
      if (!stuck) { Bo.x = nx; Bo.z = nz; }
      legs(K.speed, 0.7); pose('Head', 0.05, Math.sin(Bo.t * 5) * 0.35);
      if (dd < 0.4 || Bo.t > K.max || stuck || Bo.dist >= K.dist) { Bo.gore = false; setState('tell'); }
      return;
    }
    if (sp === 'tell') {
      const T = Bo.gore ? F.goreTell : C6.tell * (Bo.rage ? F.rage.tell : 1), k = clamp(Bo.t / 0.3, 0, 1);
      if (Bo.t < T - C6.commit) turnTo(T268 && Bo.aim8 ? Math.atan2(H.x + Bo.aox - Bo.x, H.z + Bo.aoz - Bo.z) : Math.atan2(H.x - Bo.x, H.z - Bo.z), 6, dt);
      if (first) {
        if (T267) FV7.key++;
        d.sfx?.at(Bo.x, Bo.z).growl?.(T, 0.8);
        d.particles?.burst('dust', tmp.set(Bo.x, Bo.y + 0.1, Bo.z), 6, O6.puff);
      }
      let paw = 0;
      if (!Bo.gore) {
        for (const sh of C6.rakes) {
          const u = (Bo.t - sh * T) / 0.26;
          if (u > -0.6 && u < 0) paw = Math.min(paw, -0.75 * clamp((u + 0.6) / 0.6, 0, 1));
          else if (u >= 0 && u < 0.35) paw = Math.min(paw, -0.75 + 1.25 * clamp(u / 0.35, 0, 1));
          else if (u >= 0.35 && u < 0.7) paw = Math.max(paw, 0.5 * (1 - (u - 0.35) / 0.35));
        }
        if (beat266(C6.rakes, T, Bo.t, dt) >= 0) {
          d.sfx?.at(Bo.x, Bo.z).hoofScrape();
          const fx = Bo.x + sf * 0.4 - cf * 0.1, fz = Bo.z + cf * 0.4 + sf * 0.1;
          dir6.set(-sf, 0.35, -cf);
          const rk = T267 ? TRAP267.charge.rake : 1;
          d.particles?.burst('dust', tmp.set(fx, Bo.y + 0.08, fz), 5 * rk, T267 ? O7.rake : cast6);
          d.particles?.burst('clod', tmp.set(fx, Bo.y + 0.08, fz), 4 * rk, O6.clod);
          d.particles?.burst('turf', tmp.set(fx, Bo.y + 0.08, fz), 3, O6.turf);
        }
        if (beat266(C6.snorts, T, Bo.t, dt) >= 0) {
          d.sfx?.at(Bo.x, Bo.z).snort();
          dir6.set(sf, -0.35, cf);
          d.particles?.burst('snort', tmp.set(Bo.x + sf * 0.75, Bo.y + 0.32, Bo.z + cf * 0.75), 4, snortOpt6);
        }
      }
      pose('Head', 0.28 + 0.3 * k + (paw < 0 ? 0.06 : 0)); pose('LegFR', paw - 0.1 * k); pose('LegFL', 0.12 * k);
      pose('LegBL', -0.1 * k); pose('LegBR', -0.1 * k); pose('Tail', -0.5 * k, Math.sin(Bo.t * 30) * 0.15 * k);
      body.rotation.set(0.07 * k, 0, -0.03 * (paw < 0 ? 1 : 0)); body.position.set(0, -0.05 * k, -0.04 * k);
      if (Bo.t > T) {
        body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
        if (Bo.gore) { setState('gore'); Bo.hitOnce = false; d.sfx?.at(Bo.x, Bo.z).grunt(); if (T267) { Bo.gores++; T7.gores++; } }
        else {
          setState('charge'); Bo.cdx = sf; Bo.cdz = cf; Bo.run = 0; Bo.hitOnce = false; F6.charges++; Bo.gores = 0;
          if (T268) T8.launch = [+runAt268(Bo.x, Bo.z, H.x, H.z, near, B.radius * 0.8, Bo.aim8 ? Bo.aox : 0, Bo.aim8 ? Bo.aoz : 0).toFixed(2), +Bo.dist.toFixed(2), +Bo.x.toFixed(2), +Bo.z.toFixed(2), +wrap(Math.atan2(H.x - Bo.x, H.z - Bo.z) - Bo.facing).toFixed(2)];
          d.sfx?.at(Bo.x, Bo.z).roar?.(0.45, 1.45); d.sfx?.at(Bo.x, Bo.z).hoofPound?.(1);
          dir6.set(-sf, 0.25, -cf);
          const C7 = TRAP267.charge;
          d.particles?.burst('dust', tmp.set(Bo.x - sf * 0.4, Bo.y + 0.1, Bo.z - cf * 0.4), T267 ? C7.launch : 8, T267 ? O7.launch : O6.launch);
          d.particles?.burst('clod', tmp.set(Bo.x - sf * 0.4, Bo.y + 0.1, Bo.z - cf * 0.4), T267 ? C7.launchClod : 4, O6.launchClod);
          if (T267) {
            d.particles?.burst('slump', tmp, C7.launchSlump, O7.slump);
            if (d.cam && Bo.dist < C7.traumaR) d.cam.trauma = Math.min(1, fin(d.cam.trauma) + C7.trauma * (1 - Bo.dist / C7.traumaR));
          }
        }
      }
      return;
    }
    if (sp === 'charge') {
      const v = F.speed * (Bo.rage ? F.rage.speed : 1);
      const nx = Bo.x + Bo.cdx * v * dt, nz = Bo.z + Bo.cdz * v * dt;
      if (blocked(nx, nz)) {
        Bo.stuns++; F6.stuns++; setState('stun'); Bo.kx = -Bo.cdx; Bo.kz = -Bo.cdz;
        if (T268) { T8.runs.push(['stun', +Bo.run.toFixed(2)]); if (T8.runs.length > 12) T8.runs.shift(); }
        d.sfx?.at(nx, nz).tackle(); d.sfx?.at(nx, nz).impact?.(); d.sfx?.at(Bo.x, Bo.z).squeal(1.1);
        tmp.set(nx + Bo.cdx * 0.3, Bo.y + 0.55, nz + Bo.cdz * 0.3);
        d.particles?.burst('splinter', tmp, 10, O6.splinter);
        d.particles?.burst('leaf', tmp2.set(tmp.x, Bo.y + 2.2, tmp.z), 10, O6.leaf);
        d.particles?.burst('dust', tmp2.set(Bo.x, Bo.y + 0.15, Bo.z), 10, O6.crash);
        if (d.cam && Bo.dist < C6.shakeR) d.cam.trauma = Math.min(1, fin(d.cam.trauma) + C6.shake * (1 - Bo.dist / C6.shakeR));
        d.addFloat?.('よろけた！', tmp2.set(Bo.x, Bo.y + 1.5, Bo.z), '');
        f6Window();
        return;
      }
      Bo.x = nx; Bo.z = nz; Bo.run += v * dt; if (Bo.run > 2) Bo.stuns = 0;
      legs(v, 0.85); pose('Head', 0.32); body.rotation.set(0.05, 0, 0);
      Bo.dust -= dt;
      if (Bo.dust <= 0) {
        dir6.set(-Bo.cdx, 0.3, -Bo.cdz);
        tmp.set(Bo.x - Bo.cdx * 0.45, Bo.y + 0.08, Bo.z - Bo.cdz * 0.45);
        if (T267) {
          const C7 = TRAP267.charge;
          Bo.dust = C7.trail;
          d.particles?.burst('dust', tmp, C7.dust, O7.trail);
          d.particles?.burst('slump', tmp, C7.slump, O7.wake);
          d.particles?.burst('clod', tmp, C7.clod, O6.trailClod);
        } else {
          Bo.dust = C6.dust;
          d.particles?.burst('dust', tmp, 2, O6.trail);
          if (Math.random() < 0.35) d.particles?.burst('clod', tmp, 1, O6.trailClod);
        }
      }
      if (!Bo.hitOnce && Bo.dist < F.hitR + B.radius) { Bo.hitOnce = true; hurt(Math.round(F.dmg * (Bo.rage ? F.rage.dmg : 1)), true); }
      if (Bo.run > F.len || Bo.t > F.chargeT) { if (T268) { T8.runs.push(['end', +Bo.run.toFixed(2)]); if (T8.runs.length > 12) T8.runs.shift(); } setState('recover'); body.rotation.set(0, 0, 0); }
      return;
    }
    if (sp === 'stun') {
      if (first) f6Window();
      const T = C6.stun, u = Bo.t / T, dec = clamp(1 - u, 0, 1);
      if (Bo.t < C6.knockT) {
        const v = C6.knock / C6.knockT * 2 * (1 - Bo.t / C6.knockT), nx = Bo.x + fin(Bo.kx) * v * dt, nz = Bo.z + fin(Bo.kz) * v * dt;
        if (!blocked(nx, nz)) { Bo.x = nx; Bo.z = nz; }
      }
      const g = u < 0.7 ? 1 : clamp((1 - u) / 0.3, 0, 1);
      pose('Head', 0.45 * g + 0.1, Math.sin(Bo.t * 15) * 0.45 * dec, Math.sin(Bo.t * 11) * 0.2 * dec);
      pose('LegFL', -0.42 * g); pose('LegFR', -0.3 * g + Math.sin(Bo.t * 13) * 0.08 * dec); pose('LegBL', 0.22 * g); pose('LegBR', 0.18 * g);
      body.rotation.set(0.12 * g, 0, Math.sin(Bo.t * 7) * 0.13 * dec); body.position.set(0, -0.1 * g, 0);
      if (Bo.t > 0.5 && Bo.t - dt <= 0.5) { d.sfx?.at(Bo.x, Bo.z).snort(); }
      if (Bo.t > T) {
        F6.win = false; body.rotation.set(0, 0, 0); body.position.set(0, 0, 0);
        if (hunter.state === 'dead' || Bo.dist > F.giveUp || Bo.stuns >= 3) { Bo.why = Bo.stuns >= 3 ? 'stuck' : Bo.why; Bo.stuns = 0; flee(); }
        else tellState(Bo.dist < F.near);
      }
      return;
    }
    if (sp === 'recover') {
      if (first) { f6Window(); dir6.set(Math.sin(Bo.facing), 0.3, Math.cos(Bo.facing)); d.particles?.burst('dust', tmp.set(Bo.x + sf * 0.4, Bo.y + 0.08, Bo.z + cf * 0.4), 6, O6.skid); d.sfx?.at(Bo.x, Bo.z).hoofScrape(); }
      const rec = F.rec * (Bo.rage ? F.rage.rec : 1), k = clamp(1 - Bo.t / 0.3, 0, 1);
      if (k > 0) { const v = F.speed * 0.5 * k, nx = Bo.x + sf * v * dt, nz = Bo.z + cf * v * dt; if (!blocked(nx, nz)) { Bo.x = nx; Bo.z = nz; } }
      legs(0, 0); pose('LegFL', -0.3 * k); pose('LegFR', -0.3 * k); pose('Head', 0.05 - 0.15 * (1 - k)); body.rotation.set(-0.08 * k, 0, 0);
      if (Bo.t > rec) {
        F6.win = false; body.rotation.set(0, 0, 0);
        if (hunter.state === 'dead' || Bo.dist > F.giveUp || Bo.stuns >= 3) { Bo.why = Bo.stuns >= 3 ? 'stuck' : Bo.why; Bo.stuns = 0; flee(); }
        else tellState(Bo.dist < F.near);
      }
    }
  }
  function finish() {
    if (!Number.isFinite(Bo.x + Bo.z + Bo.facing)) { d.log?.('trap264 NaN: reset'); boarReset(); O.done = true; return; }
    Bo.y = ground(Bo.x, Bo.z);
    boar.position.set(Bo.x, Bo.y, Bo.z);
    boar.rotation.y = Bo.facing;
    if (Bo.state !== 'dead' && Bo.state !== 'gone' && Bo.state !== 'off' && hunter.state !== 'dead') {
      const dx = H.x - Bo.x, dz = H.z - Bo.z, dd = Math.hypot(dx, dz), m = B.radius + 0.4;
      if (dd < m && dd > 1e-3) { hunter.pos.x = Bo.x + dx / dd * m; hunter.pos.z = Bo.z + dz / dd * m; }
    }
  }
  function hurt(dmg, heavy) {
    from.set(Bo.x, Bo.y + 0.5, Bo.z);
    if (hunter.hurt && hunter.hurt(dmg, from, heavy)) { d.playerHit?.(dmg, heavy); if (T266 && F6.on) { F6.taken++; F6.hurt += dmg; } }
  }
  const near = (d.colliders || []).filter((c) => c && Number.isFinite(c.x + c.z + c.r) && Math.hypot(c.x - TRAP264.area.c[0], c.z - TRAP264.area.c[1]) < TRAP264.area.r + 10);
  function blocked(x, z) {
    for (const c of near) { const r = c.r + B.radius * 0.8, dn = Math.hypot(c.x - x, c.z - z); if (dn < r && dn < Math.hypot(c.x - Bo.x, c.z - Bo.z)) return true; }
    return false;
  }
  const PL = { mode: '', x: 0, z: 0, spot: null };
  const modes = () => ['s', 'l', 'b'].filter((k) => (G.inv[KITEM[k]] | 0) > 0);
  function cycle() {
    const m = modes();
    if (!m.length) { PL.mode = ''; d.toast?.('罠も餌も持っていない。拠点の鍛冶台のそばで V で作る'); return; }
    const i = PL.mode ? m.indexOf(PL.mode) : -1;
    PL.mode = i + 1 < m.length ? m[i + 1] : '';
    if (PL.mode) d.toast?.(KNAME[PL.mode] + 'を置く場所を選ぶ（F で置く・V で切り替え）');
  }
  function placingTick() {
    if (!PL.mode || (G.inv[KITEM[PL.mode]] | 0) <= 0 || hunter.state === 'dead') { if (PL.mode && (G.inv[KITEM[PL.mode]] | 0) <= 0) PL.mode = ''; ghost.visible = false; ghostSet.visible = false; return; }
    const f = hunter.facing;
    const ah = T265 ? TRAP265.place.ahead : TRAP264.place.ahead;
    PL.x = H.x + Math.sin(f) * ah; PL.z = H.z + Math.cos(f) * ah;
    const r = T266 ? rateSpot266(PL.x, PL.z, d.colliders) : rateSpot264(PL.x, PL.z, d.colliders);
    PL.spot = r;
    let ok = r.grade > 0;
    for (const p of pool) if (p.used && Math.hypot(p.x - PL.x, p.z - PL.z) < TRAP264.place.gap) ok = false;
    const isBait = PL.mode === 'b';
    if (isBait) { trailNear264(TRAILS264.a, PL.x, PL.z, NEAR); const nb = trailNear264(TRAILS264.b, PL.x, PL.z, { d: 0, s: 0, x: 0, z: 0 }); ok = Math.min(NEAR.d, nb.d) < TRAP264.bait.offR; PL.spot.baitD = Math.min(NEAR.d, nb.d); }
    PL.spot.ok = ok;
    const y = ground(PL.x, PL.z);
    ghost.position.set(PL.x, y + 0.05, PL.z); ghost.scale.setScalar(isBait ? 0.75 : 1);
    ghostM.color.copy(!ok ? C_BAD : isBait ? (r.trail ? C_GOOD : C_OK) : r.grade === 2 ? C_GOOD : C_OK);
    ghost.visible = true;
    ghostSet.position.set(PL.x, y, PL.z); ghostSet.visible = !isBait;
  }
  const spotWords = () => {
    const r = PL.spot; if (!r) return '';
    if (PL.mode === 'b') return !r.ok ? '獣道から遠すぎる' : r.trail ? '獣道の上（罠の少し先なら足が止まる）' : '獣道の脇（寄り道して食べる）';
    if (!r.ok) return r.grade ? 'ほかの罠に近すぎる' : '獣道から外れている';
    return (r.grade === 2 ? '◎ 獣道の狭い所' : '○ 獣道の上') + '・' + (PL.mode === 'l' ? '革巻き（よく持つ）' : r.anchor ? '木に結べる' : '杭だけ（すぐ抜けられる）');
  };
  function place() {
    if (!PL.mode || !PL.spot || !PL.spot.ok) { if (PL.mode) d.toast?.('ここには置けない：' + spotWords()); return true; }
    const kind = PL.mode === 'b' ? 'b' : 's';
    if (usedOf(kind) >= TRAP264.place.max[kind === 'b' ? 'bait' : 'snare']) { d.toast?.(kind === 'b' ? '餌はもう二つ置いてある（F で拾い直せる）' : '罠はもう二つ仕掛けてある（F で外せる）'); return true; }
    const p = pool.find((q) => !q.used);
    if (!p) return true;
    const id = KITEM[PL.mode];
    G.inv[id] = Math.max(0, (G.inv[id] | 0) - 1);
    p.k = PL.mode; p.x = PL.x; p.z = PL.z; p.sprung = false; p.used = true;
    p.anchor = p.k === 'b' ? null : PL.spot.anchor;
    showSet(p); savePlaced();
    d.sfx?.at(p.x, p.z).tie?.();
    d.particles?.burst('clod', tmp.set(p.x, ground(p.x, p.z) + 0.05, p.z), 4, { speed: 1.2, up: 1.2, spread: 0.3 });
    d.toast?.(KNAME[p.k] + 'を置いた：' + spotWords());
    d.saveGame?.('trap264 place');
    kneel(Math.atan2(p.x - H.x, p.z - H.z), 'set264', TRAP265.place.kneel);
    if ((G.inv[id] | 0) <= 0) PL.mode = '';
    return true;
  }
  function nearSet() { let best = null, bd = 1.6; for (const p of pool) { if (!p.used || (p === Bo.set && (Bo.state === 'caught' || Bo.state === 'eat'))) continue; const dd = Math.hypot(p.x - H.x, p.z - H.z); if (dd < bd) { bd = dd; best = p; } } return best; }
  function takeUp(p) {
    if (Bo.set === p && (Bo.state === 'caught' || Bo.state === 'eat')) return false;
    const id = KITEM[p.k];
    G.inv[id] = (G.inv[id] | 0) + 1;
    p.used = false; p.g.visible = false; savePlaced();
    d.sfx?.pickup?.();
    d.toast?.(KNAME[p.k] + 'を回収した');
    d.saveGame?.('trap264 take');
    return true;
  }
  function nearSign() {
    let best = null, bd = TRAP264.readR;
    for (let i = 0; i < SIGNS264.length; i++) { const s = SIGNS264[i], dd = Math.hypot(s.at[0] - H.x, s.at[1] - H.z); if (dd < bd) { bd = dd; best = i; } }
    return best;
  }
  function read(i) {
    const S = st(), s = SIGNS264[i], first = !((S.read >> i) & 1);
    S.read |= 1 << i;
    const tx = T266 ? signText266(i, RT.route) : s.text;
    d.banner?.(tx[0], tx[1]);
    if (T265 && kneel(Math.atan2(s.at[0] - H.x, s.at[1] - H.z), 'read264', TRAP265.read.t)) readLens(s.at[0], s.at[1], d.cam);
    if (first && d.map) {
      const m = d.map();
      if (m && m.addMark) { m.addMark('trap264:trails', TRAP264.area.way[0], TRAP264.area.way[1], 'trap264'); if (T266 ? signFresh266(i, RT.route) : s.trail === 'a') m.addMark('trap264:fresh', s.at[0], s.at[1], 'trap264'); }
    }
    d.saveGame?.('trap264 read');
    return true;
  }
  const fade = typeof document !== 'undefined' ? document.createElement('div') : null;
  if (fade) { fade.style.cssText = 'position:fixed;inset:0;background:#05060a;opacity:0;pointer-events:none;transition:opacity .7s;z-index:30'; document.body.appendChild(fade); }
  function wait() {
    O.waited = true;
    if (T265) { const pc = T266 ? pinches266(RT.route)[0] : PINCHES264[0]; kneel(Math.atan2(pc[0] - H.x, pc[1] - H.z), 'hide264', 0); }
    if (d.dusk && d.dusk()) { O.startT = Math.min(O.startT < 0 ? B.wait : O.startT, B.wait); d.toast?.('息を殺して待つ…'); return true; }
    if (fade) { fade.style.opacity = '0.9'; setTimeout(() => { d.setDusk?.(); setTimeout(() => { fade.style.opacity = '0'; }, 500); }, 750); }
    else d.setDusk?.();
    O.startT = B.wait;
    d.toast?.('隠れ場で日暮れを待った');
    d.log?.('trap264 waited for dusk in hide ' + H.hide);
    return true;
  }
  function interact() {
    if (!hunter || hunter.state === 'dead') return false;
    if (PL.mode) return place();
    const p = nearSet();
    if (p) return takeUp(p);
    const i = nearSign();
    if (i !== null) return read(i);
    if (H.hide && live264(G.quest231, st()) && Bo.state === 'off' && !O.done) return wait();
    return false;
  }
  let pKey = -1, pText = '';
  function prompt() {
    if (!hunter || hunter.state === 'dead') return '';
    const r = PL.spot, sn = PL.mode ? -1 : nearSign(), sp = PL.mode ? null : nearSet();
    const k = PL.mode ? 1 + 'slb'.indexOf(PL.mode) * 100 + (r ? (r.ok ? 10 : 0) + r.grade * 20 + (r.anchor ? 1 : 0) + (r.trail ? 2 : 0) : 0) : sp ? 5000 + 'slb'.indexOf(sp.k) : sn !== null ? 6000 + sn : H.hide ? 7000 + (HIDE_IDS.indexOf(H.hide) + 1) * 10 + (d.dusk && d.dusk() ? 1 : 0) + (live264(G.quest231, st()) && Bo.state === 'off' && !O.done ? 0 : 5) : 0;
    if (k !== pKey) { pKey = k; pText = promptText(); }
    return pText;
  }
  function promptText() {
    if (PL.mode) return '<kbd>F</kbd> ' + KNAME[PL.mode] + 'を置く：' + spotWords() + '　<kbd>V</kbd> 切り替え';
    const p = nearSet();
    if (p) return '<kbd>F</kbd> ' + KNAME[p.k] + 'を回収する';
    const i = nearSign();
    if (i !== null) return '<kbd>F</kbd> 調べる（' + (SIGNS264[i].kind === 'print' ? '足跡' : SIGNS264[i].kind === 'dung' ? '糞' : '擦り跡') + '）';
    if (H.hide && live264(G.quest231, st()) && Bo.state === 'off' && !O.done) return '<kbd>F</kbd> ' + hideRec(H.hide).name + 'で' + (d.dusk && d.dusk() ? '待つ' : '日暮れまで待つ');
    return '';
  }
  const bench = typeof document !== 'undefined' ? document.createElement('div') : null;
  let benchOpen = false;
  if (bench) { bench.style.cssText = 'position:fixed;left:50%;top:22%;transform:translateX(-50%);min-width:340px;padding:12px 16px;background:rgba(14,12,10,.88);border:1px solid #6b5a40;color:#efe6d4;font:14px/1.6 sans-serif;z-index:25;display:none;border-radius:6px'; bench.id = 'trap264bench'; document.body.appendChild(bench); }
  const iname = (id) => (TRAP264_ITEMS[id] ? TRAP264_ITEMS[id].name : (ITEMS[id] && ITEMS[id].name) || MEAL264[id] || id);
  const MEAL264 = { yakizakana: '焼き魚', yakizakanaL: '大きな焼き魚' };
  function renderBench() {
    if (!bench) return;
    let h = '<b style="letter-spacing:.1em">罠作り</b><small style="opacity:.7"><span class="k227">　数字キーで作る・V / Esc で閉じる</span><span class="t227">　作る物を押す</span></small><br>';
    RECIPES264.forEach((r, i) => {
      const g = setFor264(G.inv, r), need = r.any.map((s) => Object.entries(s).map(([it, n]) => iname(it) + n).join('・')).join(' か ');
      h += `<div data-k363="Digit${i + 1}" style="opacity:${g ? 1 : 0.45}"><kbd>${i + 1}</kbd> ${TRAP264_ITEMS[r.id].name}${r.n > 1 ? ' ×' + r.n : ''}　<small>${need}　（持っている: ${G.inv[r.id] | 0}）</small></div>`;
    });
    bench.innerHTML = h;
  }
  const atBench = () => d.LAYOUT && d.LAYOUT.anvil && Math.hypot(H.x - d.LAYOUT.anvil.x, H.z - d.LAYOUT.anvil.z) < TRAP264.bench.r;
  function openBench(on) { benchOpen = !!on && !!bench; if (bench) bench.style.display = benchOpen ? 'block' : 'none'; if (benchOpen) renderBench(); }
  function make(i) {
    const r = RECIPES264[i]; if (!r) return;
    const out = make264(G.inv, r.id);
    if (!out.ok) { d.toast?.('材料が足りない'); return; }
    d.sfx?.clank?.();
    d.toast?.(TRAP264_ITEMS[r.id].name + 'を作った' + (out.n > 1 ? '（' + out.n + 'つ）' : ''));
    d.saveGame?.('trap264 make');
    renderBench();
  }
  function onKey(e) {
    if (e.repeat) return;
    if (benchOpen) {
      if (/^Digit[1-3]$/.test(e.code)) { make(Number(e.code.slice(5)) - 1); return; }
      if (e.code === 'KeyV' || e.code === 'Escape') { openBench(false); return; }
    }
    if (e.code !== 'KeyV' || !(d.canAct ? d.canAct() : true)) return;
    if (atBench()) { PL.mode = ''; openBench(true); return; }
    if (!live264(G.quest231, st()) && !modes().length) return;
    cycle();
  }
  if (typeof addEventListener !== 'undefined') addEventListener('keydown', onKey);
  const benchHint = () => (live264(G.quest231, st()) || (G.inv.snare264 | 0) > 0 ? '　<kbd>V</kbd> 罠作り' : '');
  const LINE0 = '<kbd>F</kbd> 鍛冶台を使う', LINE1 = LINE0 + '　<kbd>V</kbd> 罠作り';
  const benchLine = () => (benchHint() ? LINE1 : LINE0);
  const wind = typeof document !== 'undefined' ? document.createElement('div') : null;
  let windArrow = null, windText = null, lastDeg = 999, lastLabel = '';
  if (wind) {
    wind.style.cssText = 'position:fixed;right:18px;top:118px;width:118px;padding:6px 6px 4px;text-align:center;color:#efe6d4;font:12px/1.4 sans-serif;background:rgba(10,10,8,.42);border-radius:8px;display:none;z-index:6;pointer-events:none';
    wind.id = 'trap264wind';
    wind.innerHTML = '<svg viewBox="-24 -24 48 48" width="54" height="54"><circle r="21" fill="none" stroke="rgba(239,230,212,.35)" stroke-width="1.5"/><g id="trap264arrow"><path d="M0 -17 L8 -2 L2.6 -4 L2.6 15 L-2.6 15 L-2.6 -4 L-8 -2 Z" fill="#cfe7ff" stroke="#1a2a3a" stroke-width="1"/></g></svg><div id="trap264windt"></div>';
    document.body.appendChild(wind);
    windArrow = wind.querySelector('#trap264arrow'); windText = wind.querySelector('#trap264windt');
  }
  const camDir = new THREE.Vector3();
  function hud(here) {
    if (!wind) return;
    const show = here && (live264(G.quest231, st()) || PL.mode !== '');
    wind.style.display = show ? 'block' : 'none';
    if (!show) return;
    d.camera.getWorldDirection(camDir);
    const fl = Math.hypot(camDir.x, camDir.z) || 1, fx = camDir.x / fl, fz = camDir.z / fl;
    const sx = -O.wx * fz + O.wz * fx, sy = O.wx * fx + O.wz * fz;
    const deg = Math.round(Math.atan2(sx, sy) * 180 / Math.PI);
    if (deg !== lastDeg && windArrow) { lastDeg = deg; windArrow.setAttribute('transform', 'rotate(' + deg + ')'); }
    if (T265) { WD5[0] = O.wx; WD5[1] = O.wz; }
    const good = T265 ? goodHide265(WD5) : goodHide264(O.wind);
    const down = H.hide ? (T266 ? downwind266(H.hide, WD5, RT.route) : H.hide === good) : false;
    const label = (T265 ? windName265(WD5) : windName264(O.wind)) + (H.hide ? (down ? '<br>風下の隠れ場' : '<br><span style="color:#ff9a7a">風上：匂いが流れる</span>') : '');
    if (label !== lastLabel && windText) { lastLabel = label; windText.innerHTML = label; }
  }
  const objF = { text: '', target: null, label: '' }, wayV = new THREE.Vector3(TRAP264.area.way[0], 0, TRAP264.area.way[1]);
  let objKey = '';
  function objective() {
    const S = st();
    if (!live264(G.quest231, S) || hunter.state === 'dead') return null;
    const here = inArea(H.x, H.z);
    const s = Bo.state;
    let key = '';
    if (s === 'caught') key = 'caught';
    else if (T266 && s === 'stun') key = 'stun266';
    else if (s === 'tell' || s === 'charge' || s === 'gore' || s === 'recover' || s === 'stun' || s === 'shift266') key = 'fight';
    else if (s === 'walk' || s === 'eat' || s === 'detour' || s === 'rejoin' || s === 'drink') key = Bo.wary ? 'wary' : 'walk';
    else if (s === 'dead') return null;
    else if (!here) { if (!due264(G.quest231) || G.huntActive || Math.hypot(H.x - wayV.x, H.z - wayV.z) > 120) return null; key = 'go'; }
    else if (O.done) key = 'done';
    else if (d.dusk && d.dusk()) key = 'dusk';
    else key = 1000 + readOn264(S.read, 'a') * 10 + readOn264(S.read, 'b') + (S.placed.length ? 100 : 0);
    if (key !== objKey) {
      objKey = key;
      objF.target = null; objF.label = '';
      if (key === 'caught') objF.text = '罠に掛かった！ 溜め斬りの好機' + sm('走って近づくと激しく暴れて早く抜ける。正面は牙が届く。横か後ろから');
      else if (key === 'fight') objF.text = '怒ったイノシシ' + sm(T266 ? '前脚で三度土を掻き、頭を下げたら突進が来る。幹を背にして横へ避けろ' : '前脚で土を掻いたら突進が来る。横へ避けて、止まったところを斬れ');
      else if (key === 'stun266') objF.text = '幹にぶつかってよろけた！' + sm('今のうちに溜めて斬れ');
      else if (key === 'walk') objF.text = 'イノシシが獣道を下りてくる' + sm('動かずに待て。罠の上を通るまで');
      else if (key === 'wary') objF.text = 'イノシシが警戒している' + sm('慎重に足を運んでいる。罠を避けやすい');
      else if (key === 'go') { objF.text = '獣道の罠猟' + sm('東の森の奥、水場へ下る獣道へ'); objF.target = wayV; objF.label = '獣道'; }
      else if (key === 'done') objF.text = '今日の獣道は終わった' + sm('拠点に戻れば、次の日暮れにまた通る');
      else if (key === 'dusk') objF.text = '日が暮れた。獣道を見張る' + sm('風下の隠れ場で動かずに待て');
      else objF.text = '獣道を読む' + sm(readOn264(S.read, 'a') + readOn264(S.read, 'b') < 2 ? '足跡・糞・擦り跡を F で調べ、今使われている道を見分ける' : '罠と餌を仕掛け（V）、風下の隠れ場で F（日暮れまで待つ）');
    }
    return objF;
  }
  function chain(b0) {
    if (!b0 || b0.__trap264) return;
    b0.__trap264 = true;
    const b = { swing: b0.swing, update: b0.update, objective: b0.objective };
    b0.swing = (charge, reach, opt) => b.swing(charge, reach, opt) || swing(charge, reach);
    b0.update = (dt) => { b.update(dt); update(dt); };
    b0.objective = (l) => objective(l) || b.objective(l);
  }
  const holdsDusk = () => O.waited && inArea(H.x, H.z) && !O.camp;
  function load() { shownFrom = null; O.outN = -1; boarReset(); PL.mode = ''; }
  const info = () => ({ state: Bo.state, x: +Bo.x.toFixed(2), z: +Bo.z.toFixed(2), s: +Bo.s.toFixed(2), a: +Bo.a.toFixed(2), wary: Bo.wary, rage: Bo.rage, hp: Bo.hp, hold: +Bo.hold.toFixed(2), ever: Bo.ever,
    wind: O.wind, outing: st().outing, done: O.done, startT: +O.startT.toFixed(2), hide: H.hide, dist: +H.dist.toFixed(1), mode: PL.mode, spot: PL.spot ? { ...PL.spot, anchor: !!PL.spot.anchor } : null,
    placed: st().placed.slice(), plan: Bo.plan, tally: JSON.parse(JSON.stringify(tally)), rec: { ...st(), placed: undefined } });
  const api = {
    update, swing, chain, interact, prompt, objective, info, load, holdsDusk, benchHint, benchLine, tally, root, boar,
    get placing() { return PL.mode; },
    get kit363() { return modes().length > 0 || PL.mode !== ''; },
    get benchOpen() { return benchOpen; },
    setWind(w) {
      O.wind = w === 'e' ? 'e' : 'w'; const v = windVec264(O.wind); O.wx = v[0]; O.wz = v[1];
      if (T265) { const k = windDir265(typeof window !== 'undefined' && window.__wind56 ? window.__wind56.dir : null), s = O.wind === 'e' ? -1 : 1; O.wx = k[0] * s; O.wz = k[1] * s; }
      return O.wind;
    },
    lens, talk,
    get t265() { return { crouch: CR5.phase, kneels: { ...CR5.n }, lens: { on: LZ5.on, n: LZ5.n, framed: LZ5.framed, read: LZ5.read }, snaps: Bo.snaps | 0, wind: [+O.wx.toFixed(3), +O.wz.toFixed(3)], good: goodHide265([O.wx, O.wz]), glow: signGlow.map((g) => +g.k.toFixed(2)), trampled }; },
    get t266() { return { on: T266, route: RT.route, good: T266 ? goodHide266([O.wx, O.wz], RT.route) : '', view: { ...LV6 }, fight: F6.on ? fightSum266(F6) : null, last: F6.last, wire: W6.on, drop: W6.drop, gore: Bo.gore, state: Bo.state, t: +Bo.t.toFixed(2) }; },
    get t267() { return { on: T267, young: !!young7, fur: young7 ? young7.fur.length : 0, mats: young7 ? young7.mats.length : 0, ...T7, gores: Bo.gores, total: T7.gores, hold: +fin(Bo.hold).toFixed(2), sag: +fin(Bo.sag).toFixed(2), hp: Bo.hp, view: { on: FV7.on, need: FV7.need, yaw: +FV7.yaw.toFixed(3) } }; },
    view268: T268 ? V8 : null,
    get t268() { return { on: T268, motion: M8 ? M8.info() : null, lanes: T8.lanes, runs: T8.runs.slice(), launch: T8.launch || null, spot: T8.spot || null, cuts: T8.cuts, zones: T8.zones.slice(), lens: { w: +V8.w.toFixed(2), fov: +V8.fov.toFixed(1), d: +V8.lensD.toFixed(2), dist: V8.dist, tried: T8.lensTry || null } }; },
    fur268(v) { if (!M8) return 'off'; if (v === true || v === false) M8.furOn = v; return M8.furOn; },
    route266(r) { if (!T266) return 'off'; setRoute(r); RT.prev = RT.route; return RT.route; },
    breakNow() { if (Bo.state !== 'caught') return Bo.state; Bo.hold = 0; return 'breaking'; },
    put(k, x, z) { const p = pool.find((q) => !q.used); if (!p) return false; p.k = k; p.x = x; p.z = z; p.sprung = false; p.used = true; p.anchor = k === 'b' ? null : rateSpot264(x, z, d.colliders).anchor; showSet(p); savePlaced(); return true; },
    clear() { for (const p of pool) { p.used = false; p.g.visible = false; } savePlaced(); },
    walk(s0 = 0) { boarReset(); O.done = false; syncPlaced(); startWalk(s0); return Bo.state; },
    reset() { boarReset(); O.done = false; O.startT = -1; return Bo.state; },
    mode(m) { PL.mode = m || ''; return PL.mode; },
    bench: openBench,
  };
  if (typeof window !== 'undefined') window.__trap264 = api;
  console.info('[trap264] ready: trails ' + LEN_A.toFixed(1) + ' m, ' + SIGNS264.length + ' signs, ' + HIDE_IDS264.length + ' hides, boar ' + (model ? 'model' : 'none') + ', ' + near.length + ' colliders near');
  return api;
}
