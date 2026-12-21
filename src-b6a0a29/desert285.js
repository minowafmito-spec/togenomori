import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { heightAt } from './world.js';
import { SLASH, IMPACT, impactStop } from './fx.js';
import { hitstopFor } from './rules.js';
import { DESERT283 } from './desert283-data.js';
import { sandMaterial281 } from './wide281-view.js';
import { flashPrep235, flashSet235 } from './look235.js';
import { DESERT285, rad285, lift285, ik285, gait285, mayStep285, tail285, rearRush285, throat285, stop285, count285 } from './desert285-data.js';
import { SUNA_SFX } from './desert285-audio.js';
import { makeLife285 } from './desert285-view.js';
import { AO } from './post.js';
import { setAmbienceLevel } from './audio.js';
import { wetMaterials } from './weather.js';
import { DESERT287, APPLIED, overReach287, mendTeeth287 } from './desert287-data.js';
import { createDesert287 } from './desert287.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rnd = (a, b) => a + Math.random() * (b - a);
async function loadGlb(file) {
  const res = await fetch(`assets/models/${file}.glb?optional=1`);
  if (!res.ok) return null;
  const buf = await res.arrayBuffer();
  if (!buf || buf.byteLength < 1000) return null;
  return new GLTFLoader().parseAsync(buf, 'assets/models/');
}
function makeBody(gltf, c, d) {
  const D = DESERT285, B = D.body, P = D.pose, BB = DESERT283.beast;
  const { px, pz, ox, oz, py, Bz, SEG } = c;
  const { hunter, G } = d;
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const KS = APPLIED.k, D287 = DESERT287.on;
  let mesh = null;
  gltf.scene.traverse((o) => { if (o.isSkinnedMesh && !mesh) mesh = o; });
  if (!mesh || !mesh.skeleton) return null;
  let teeth287 = 0; if (D287) { try { teeth287 = mendTeeth287(mesh); } catch (e) { console.warn('[desert287] teeth: ' + (e && e.message)); } }
  gltf.scene.updateMatrixWorld(true);
  const skel = mesh.skeleton, bones = skel.bones;
  const id = {}; bones.forEach((b, i) => { id[b.name] = i; });
  const sId = []; for (let i = 0; i < SEG; i++) { if (id['S' + i] == null) return null; sId.push(id['S' + i]); }
  for (const n of ['Head', 'Jaw', 'Throat']) if (id[n] == null) return null;
  const rest = skel.boneInverses.map((m) => m.clone().invert());
  const J = rest.map((m) => new THREE.Vector3().setFromMatrixPosition(m));
  const root = new THREE.Group(); root.name = 'Suna285';
  bones.forEach((b, i) => { root.add(b); b.matrixAutoUpdate = false; b.matrix.copy(rest[i]); b.matrixWorldNeedsUpdate = true; });
  root.add(mesh);
  mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1); mesh.updateMatrix();
  mesh.name = 'suna285-body'; mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const mat = mesh.material; mat.name = 'Suna285 Hide'; mat.roughness = B.rough; mat.metalness = 0;
  if (mat.normalScale) mat.normalScale.setScalar(B.normal);
  if (mat.color && B.tint) mat.color.setRGB(B.tint[0], B.tint[1], B.tint[2]);
  for (const k of ['map', 'normalMap']) if (mat[k]) { mat[k].anisotropy = B.aniso; mat[k].needsUpdate = true; }
  if (mat.emissive) flashPrep235(mat);
  d.scene.add(root); root.visible = false;
  const M = new THREE.Matrix4(), Tm = new THREE.Matrix4(), Rm = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), Sc = new THREE.Vector3();
  const T = new THREE.Vector3(), Up = new THREE.Vector3(), Sd = new THREE.Vector3(), Bm = new THREE.Matrix4();
  const ONE = new THREE.Vector3(KS, KS, KS), Km = new THREE.Matrix4().makeScale(KS, KS, KS), YA = new THREE.Vector3(0, 1, 0), XA = new THREE.Vector3(1, 0, 0);
  function basis(tx, ty, tz, roll) {
    T.set(tx, ty, tz); if (T.lengthSq() < 1e-10) T.set(0, 0, 1); T.normalize();
    Sd.set(T.z, 0, -T.x); if (Sd.lengthSq() < 1e-10) Sd.set(1, 0, 0); Sd.normalize();
    Up.crossVectors(T, Sd).normalize(); if (Up.y < 0) { Up.negate(); Sd.negate(); }
    if (roll) { const co = Math.cos(roll), si = Math.sin(roll); const ux = Up.x * co + Sd.x * si, uy = Up.y * co + Sd.y * si, uz = Up.z * co + Sd.z * si; Sd.set(Sd.x * co - Up.x * si, Sd.y * co - Up.y * si, Sd.z * co - Up.z * si); Up.set(ux, uy, uz); }
    Bm.makeBasis(Sd, Up, T); Q.setFromRotationMatrix(Bm);
  }
  const setBone = (i, F) => { const b = bones[i]; b.matrix.multiplyMatrices(F, rest[i]); b.matrixWorldNeedsUpdate = true; };
  const F = []; for (let i = 0; i < SEG; i++) F.push(new THREE.Matrix4());
  const Fh = new THREE.Matrix4(), Fx = new THREE.Matrix4();
  const fx_ = new THREE.Vector3(), fy_ = new THREE.Vector3(), fz_ = new THREE.Vector3();
  function frameOf(out, dx, dy, dz, rx, ry, rz) {
    fx_.set(dx, dy, dz).normalize();
    fy_.set(rx, ry, rz); fy_.addScaledVector(fx_, -fy_.dot(fx_));
    if (fy_.lengthSq() < 1e-10) { fy_.set(0, 1, 0).addScaledVector(fx_, -fx_.y); if (fy_.lengthSq() < 1e-10) fy_.set(1, 0, 0); }
    fy_.normalize(); fz_.crossVectors(fx_, fy_);
    return out.makeBasis(fx_, fy_, fz_);
  }
  const legs = [], feet = [];
  for (let k = 0; k < 4; k++) {
    const iU = id['Leg' + k + 'U'], iL = id['Leg' + k + 'L'], iF = id['Leg' + k + 'F'];
    if (iU == null || iL == null || iF == null) return null;
    const gi = k < 2 ? B.girdle[0] : B.girdle[1], Jg = J[sId[gi]], S0 = J[iU], K0 = J[iL], A0 = J[iF];
    const pole = K0.clone().sub(S0.clone().add(A0).multiplyScalar(0.5));
    const rU = frameOf(new THREE.Matrix4(), K0.x - S0.x, K0.y - S0.y, K0.z - S0.z, pole.x, pole.y, pole.z).clone().transpose();
    const rL = frameOf(new THREE.Matrix4(), A0.x - K0.x, A0.y - K0.y, A0.z - K0.z, pole.x, pole.y, pole.z).clone().transpose();
    legs.push({ iU, iL, iF, gi, S0, K0, A0, pole, rU, rL, lU: K0.distanceTo(S0) * KS, lL: A0.distanceTo(K0) * KS, ax: (A0.x - Jg.x) * KS, az: (A0.z - Jg.z) * KS, lhx: 0, lhz: 0, curl: S0.clone().sub(A0).multiplyScalar(0.3).add(A0) });
    feet.push({ x: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, dur: 0.15, yaw: 0, yaw0: 0, wx: 0, wy: 0, wz: 0 });
  }
  const gq = [new THREE.Quaternion(), new THREE.Quaternion()], gT = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)], gS = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(1, 0, 0)];
  const air = [false, false, false, false];
  const ik = [0, 0, 0, 0, 0, 0], sA = [0, 0, 0], aA = [0, 0, 0], pA = [0, 0, 0], tl = [0, 0], th = [1, 1, 1];
  function homeOf(k, out) {
    const Lg = legs[k], g = k < 2 ? 0 : 1, i = Lg.gi;
    const tk = 1 - clamp(rearG[g] / (0.3 * KS), 0, 0.62);
    out.x = ox[i] + gS[g].x * Lg.ax * tk + gT[g].x * Lg.az; out.z = oz[i] + gS[g].z * Lg.ax * tk + gT[g].z * Lg.az;
    return out;
  }
  const hm = { x: 0, z: 0 }, rearG = [0, 0];
  const S = { rear: 0, look: 0, flash: 0, fl: null, lastFacing: 0, turning: false, patT: 0, rel: null, thumped: false, lastState: '', humpK: 0, roared: false };
  const q = { steps: 0, slideMax: 0, impacts: 0, lastStop: 0, staggers: 0, reachMax: 0, reachPlant: 0, overSteps: 0 };
  function lay() {
    for (let g = 0; g < 2; g++) {
      const i = B.girdle[g], tx = px[i - 1] - px[i + 1], tz = pz[i - 1] - pz[i + 1], l = Math.hypot(tx, tz) || 1;
      gT[g].set(tx / l, 0, tz / l); gS[g].set(tz / l, 0, -tx / l);
    }
    for (let i = 0; i < SEG; i++) { ox[i] = px[i]; oz[i] = pz[i]; }
    for (let k = 0; k < 4; k++) { const f = feet[k]; homeOf(k, hm); f.x = f.tx = f.fx = hm.x; f.z = f.tz = f.fz = hm.z; f.t = 1; f.yaw = f.yaw0 = Math.atan2(gT[k < 2 ? 0 : 1].x, gT[k < 2 ? 0 : 1].z); legs[k].lhx = hm.x; legs[k].lhz = hm.z; }
    S.fl = null; S.look = 0;
  }
  function turn(s) {
    const on = s === 'tellT' || s === 'whip';
    if (on && S.turning) {
      const da = wrap(Bz.facing - S.lastFacing);
      if (da) {
        const cx = px[B.pivot], cz = pz[B.pivot], co = Math.cos(da), si = Math.sin(da);
        for (let i = 0; i < SEG; i++) { const x = px[i] - cx, z = pz[i] - cz; px[i] = cx + x * co + z * si; pz[i] = cz - x * si + z * co; }
        Bz.x = px[0]; Bz.z = pz[0];
      }
    }
    S.turning = on; S.lastFacing = Bz.facing;
  }
  function draw(dt, now, s) {
    const dead = s === 'dying' || s === 'dead', sp = Bz.speed, H = hunter.pos;
    if (s !== S.lastState) {
      if (s === 'tellT') SUNA_SFX.rattle(Bz.x, Bz.z, BB.whip.tell);
      else if (s === 'tellR') SUNA_SFX.gulp(Bz.x, Bz.z, BB.rush.tell);
      else if (s === 'burst') SUNA_SFX.roar(Bz.x, Bz.z, 1);
      else if (s === 'dying') { S.thumped = false; }
      S.lastState = s;
    }
    const u = s === 'tellT' ? clamp(Bz.t / BB.whip.tell, 0, 1) : s === 'whip' ? clamp(Bz.t / BB.whip.t, 0, 1) : s === 'wrec' ? Bz.t : s === 'tellR' ? clamp(Bz.t / BB.rush.tell, 0, 1) : s === 'rush' ? clamp(Bz.t / BB.rush.t, 0, 1) : 0;
    const rearWant = s === 'tellR' || s === 'rush' ? rearRush285(s, u) : Math.max(0, Bz.rear) * P.rear;
    S.rear += (rearWant - S.rear) * (1 - Math.exp(-dt * 26));
    const amp = (P.wave[0] + (P.wave[1] - P.wave[0]) * Math.min(1, sp / 3)) * (s === 'bask' || s === 'dead' ? 0.3 : s === 'dying' ? 0.2 : 1);
    const walkK = !dead && Bz.sink > -0.2 ? Math.min(1, sp / 1.2) : 0;
    let fl = S.fl; if (fl) { fl.age += dt; if (fl.age > P.flinch.t) fl = S.fl = null; }
    const thrash = s === 'dying' ? P.death.thrash * Math.exp(-Bz.deadT * 3.2) : 0;
    for (let i = 0; i < SEG; i++) {
      const t = i / (SEG - 1), i0 = Math.max(0, i - 1), i1 = Math.min(SEG - 1, i + 1);
      const tx = px[i0] - px[i1], tz = pz[i0] - pz[i1], l = Math.hypot(tx, tz) || 1;
      let w = amp * Math.sin(Bz.phase * 2.2 - i * 0.55) * (0.3 + 0.9 * t);
      tail285(s, u, t, now, tl);
      w += Bz.spin * tl[0];
      if (fl) w += fl.dir * P.flinch.side * fl.k * Math.exp(-(((i - fl.i) / 3.2) ** 2)) * Math.cos(fl.age * P.flinch.hz) * (1 - fl.age / P.flinch.t) ** 2;
      if (thrash) w += thrash * Math.sin(now * 21 - i * 0.6) * t;
      ox[i] = px[i] + (tz / l) * w; oz[i] = pz[i] - (tx / l) * w;
      const g = ground(ox[i], oz[i]);
      const rearL = S.rear * Math.pow(Math.max(0, 1 - i / 6), 1.6);
      if (i === B.girdle[0]) rearG[0] = rearL; else if (i === B.girdle[1]) rearG[1] = rearL;
      const sinkI = s === 'dive' ? Math.min(0, Bz.sink * (1.6 - t * 1.2)) : s === 'rise' ? Math.min(0, Bz.sink * (0.4 + t * 1.2)) : Bz.sink;
      py[i] = g + lift285(t, Bz.roll, B) + P.walkLift * walkK * (1 - t * 0.6) + rearL + sinkI + tl[1] - (s === 'dead' ? P.death.sink : 0);
    }
    const br = P.breathe[0] * Math.sin(now * P.breathe[1] * (dead ? 0 : 1 + 1.4 * Math.min(1, sp / 2)));
    for (let i = 0; i < SEG; i++) {
      const a = Math.max(0, i - 1), b = Math.min(SEG - 1, i + 1), Ji = J[sId[i]];
      basis(ox[a] - ox[b], py[a] - py[b], oz[a] - oz[b], Bz.roll);
      const bk = dead ? 0 : br * Math.exp(-(((i - 6) / 3) ** 2));
      F[i].compose(V.set(ox[i], py[i], oz[i]), Q, Sc.set((1 + bk) * KS, (1 + bk * 0.6) * KS, KS)).multiply(Tm.makeTranslation(-Ji.x, -Ji.y, -Ji.z));
      setBone(sId[i], F[i]);
      for (let g = 0; g < 2; g++) if (i === B.girdle[g]) { gq[g].copy(Q); gT[g].set(T.x, 0, T.z).normalize(); gS[g].set(gT[g].z, 0, -gT[g].x); }
    }
    basis(ox[0] - ox[2], (py[0] - py[2]) * 0.4, oz[0] - oz[2], Bz.roll);
    const watch = !dead && Bz.noticed && Bz.sink > -0.3 && (s === 'alert' || s === 'stalk' || s === 'tellT' || s === 'tellR' || s === 'brec' || s === 'wrec' || s === 'rrec');
    const lookTo = watch ? clamp(wrap(Math.atan2(H.x - ox[0], H.z - oz[0]) - Math.atan2(T.x, T.z)), -P.look, P.look) : 0;
    S.look += (lookTo - S.look) * (1 - Math.exp(-dt * 7));
    Q.multiply(Q2.setFromAxisAngle(YA, S.look));
    if (s === 'brec') Q.multiply(Q2.setFromAxisAngle(XA, 0.22 + 0.06 * Math.sin(now * 9)));
    const Jh = J[id.Head];
    Fh.compose(V.set(ox[0], py[0], oz[0]), Q, ONE).multiply(Tm.makeTranslation(-Jh.x, -Jh.y, -Jh.z));
    setBone(id.Head, Fh);
    const Jj = J[id.Jaw];
    Fx.copy(Fh).multiply(Tm.makeTranslation(Jj.x, Jj.y, Jj.z)).multiply(Rm.makeRotationX(0.62 * clamp(Bz.jaw, 0, 1))).multiply(Tm.makeTranslation(-Jj.x, -Jj.y, -Jj.z));
    setBone(id.Jaw, Fx);
    const telling = s === 'tellR' || s === 'alert' || s === 'tellT';
    throat285(dead ? 0 : Bz.puff, now, telling, th);
    const room = clamp((py[1] - ground(ox[1], oz[1]) - J[sId[1]].y * KS) / (0.14 * KS), 0.25, 1);
    const Jt = J[id.Throat];
    Fx.copy(F[1]).multiply(Tm.makeTranslation(Jt.x, Jt.y, Jt.z)).multiply(Rm.makeScale(th[0], 1 + (th[1] - 1) * room, th[2])).multiply(Tm.makeTranslation(-Jt.x, -Jt.y, -Jt.z));
    setBone(id.Throat, Fx);
    S.patT -= dt;
    for (let k = 0; k < 4; k++) air[k] = feet[k].t < 1;
    for (let k = 0; k < 4; k++) {
      const Lg = legs[k], f = feet[k], g = k < 2 ? 0 : 1, Fg = F[Lg.gi];
      V.copy(Lg.S0).applyMatrix4(Fg); sA[0] = V.x; sA[1] = V.y; sA[2] = V.z;
      homeOf(k, hm);
      const gh = ground(hm.x, hm.z);
      const loose = dead || Math.abs(Bz.roll) > 0.5 || Bz.sink < -0.3 || s === 'whip' || s === 'rush' || s === 'burst' || sA[1] - gh > (Lg.lU + Lg.lL) * 1.05;
      const yawB = Math.atan2(gT[g].x, gT[g].z);
      let footQ = null;
      if (loose) {
        const scr = (s === 'whip' || s === 'rush') && Bz.sink > -0.3;
        if (scr) {
          const ph = now * 34 + k * 2.1 + (k & 1 ? Math.PI : 0);
          const sw = 0.07 * KS; aA[0] = hm.x - gT[g].x * sw + gT[g].x * sw * Math.sin(ph); aA[2] = hm.z - gT[g].z * sw + gT[g].z * sw * Math.sin(ph);
          aA[1] = gh + B.sole + 0.05 * KS * Math.max(0, Math.cos(ph));
          pA[0] = gS[g].x * Lg.pole.x + gT[g].x * Lg.pole.z; pA[1] = Lg.pole.y; pA[2] = gS[g].z * Lg.pole.x + gT[g].z * Lg.pole.z;
          f.yaw = yawB;
        } else {
          V.copy(Lg.curl).applyMatrix4(Fg); aA[0] = V.x; aA[1] = V.y + (s === 'dying' ? 0.03 * Math.sin(now * 13 + k * 1.7) * Math.exp(-Bz.deadT * 2.5) : 0); aA[2] = V.z;
          V.copy(Lg.pole).applyQuaternion(gq[g]); pA[0] = V.x; pA[1] = V.y; pA[2] = V.z;
          footQ = gq[g];
        }
        f.x = f.tx = f.fx = hm.x; f.z = f.tz = f.fz = hm.z; f.t = 1; f.yaw0 = f.yaw;
      } else {
        const G2 = gait285(sp);
        const mvx = hm.x - Lg.lhx, mvz = hm.z - Lg.lhz, mv = Math.hypot(mvx, mvz);
        if (f.t >= 1) {
          const far = Math.hypot(hm.x - f.x, hm.z - f.z);
          let over = false;
          if (D287) {
            const Ln = Lg.lU + Lg.lL, rc = Math.hypot(f.x - sA[0], ground(f.x, f.z) + B.sole - sA[1], f.z - sA[2]) / Ln;
            over = overReach287(rc, Math.hypot(hm.x - sA[0], gh + B.sole - sA[1], hm.z - sA[2]) / Ln);
            if (!over && rc > q.reachPlant) q.reachPlant = rc;
          }
          const farMax = 0.27 * KS;
          if (((far > G2.far || (sp < 0.05 && far > 0.07 * KS)) && mayStep285(k, air)) || far > farMax || over) {
            const ld = mv > 1e-4 ? G2.lead / mv : 0;
            f.fx = f.x; f.fz = f.z; f.tx = hm.x + mvx * ld; f.tz = hm.z + mvz * ld; f.t = 0; f.dur = far > farMax || over ? G2.t * 0.6 : G2.t; f.yaw0 = f.yaw; air[k] = true; q.steps++; if (over) q.overSteps++;
          }
        } else {
          f.t = Math.min(1, f.t + dt / f.dur);
          const e = f.t * f.t * (3 - 2 * f.t);
          const ld = mv > 1e-4 ? G2.lead / mv : 0; f.tx = hm.x + mvx * ld; f.tz = hm.z + mvz * ld;
          f.x = f.fx + (f.tx - f.fx) * e; f.z = f.fz + (f.tz - f.fz) * e; f.yaw = f.yaw0 + wrap(yawB - f.yaw0) * e;
          if (f.t >= 1) {
            air[k] = false;
            if (S.patT <= 0 && Bz.dist < 26) { S.patT = 0.09; SUNA_SFX.pat(f.x, f.z, 0.6 + Math.min(1, sp / 2.4)); }
            if (sp > 1 && Math.random() < 0.5) d.particles?.burst('sand283', V.set(f.x, ground(f.x, f.z) + 0.03, f.z), 1, { speed: 0.4, up: 0.3, spread: 0.5, alpha: 0.5, size: 0.3 });
          }
        }
        aA[0] = f.x; aA[2] = f.z; aA[1] = ground(f.x, f.z) + B.sole + (f.t < 1 ? B.step.lift * Math.sin(Math.PI * f.t) : 0);
        pA[0] = gS[g].x * Lg.pole.x + gT[g].x * Lg.pole.z; pA[1] = Lg.pole.y; pA[2] = gS[g].z * Lg.pole.x + gT[g].z * Lg.pole.z;
      }
      Lg.lhx = hm.x; Lg.lhz = hm.z;
      ik285(sA, aA, Lg.lU, Lg.lL, pA, ik, B.reach);
      const kx = ik[0], ky = ik[1], kz = ik[2], ax = ik[3], ay = ik[4], az = ik[5];
      const rx = kx - (sA[0] + ax) / 2, ry = ky - (sA[1] + ay) / 2, rz = kz - (sA[2] + az) / 2;
      frameOf(Rm, kx - sA[0], ky - sA[1], kz - sA[2], rx, ry, rz).multiply(Lg.rU);
      Fx.makeTranslation(sA[0], sA[1], sA[2]).multiply(Rm).multiply(Km).multiply(Tm.makeTranslation(-Lg.S0.x, -Lg.S0.y, -Lg.S0.z));
      setBone(Lg.iU, Fx);
      frameOf(Rm, ax - kx, ay - ky, az - kz, rx, ry, rz).multiply(Lg.rL);
      Fx.makeTranslation(kx, ky, kz).multiply(Rm).multiply(Km).multiply(Tm.makeTranslation(-Lg.K0.x, -Lg.K0.y, -Lg.K0.z));
      setBone(Lg.iL, Fx);
      if (footQ) Rm.makeRotationFromQuaternion(footQ); else Rm.makeRotationY(f.yaw);
      Fx.makeTranslation(ax, ay, az).multiply(Rm).multiply(Km).multiply(Tm.makeTranslation(-Lg.A0.x, -Lg.A0.y, -Lg.A0.z));
      setBone(Lg.iF, Fx);
      if (!loose && f.t >= 1) { const sl = Math.hypot(ax - f.wx, az - f.wz); if (f.wy === 1 && sl > q.slideMax) q.slideMax = sl; f.wx = ax; f.wz = az; f.wy = 1; } else f.wy = 0;
      const rc = Math.hypot(aA[0] - sA[0], aA[1] - sA[1], aA[2] - sA[2]) / (Lg.lU + Lg.lL); if (!loose && rc > q.reachMax) q.reachMax = rc;
    }
    mesh.visible = Bz.sink > -1.05;
    if (S.flash > 0) { S.flash = Math.max(0, S.flash - dt * 7); if (mat.emissive) flashSet235(mat, S.flash * SLASH.beast.flash * 1.6, 1, 0.84, 0.66); }
    if (s === 'dead' && !S.thumped) {
      S.thumped = true; SUNA_SFX.thump(px[6], pz[6], 1);
      d.particles?.burst('sand283', V.set(ox[6], ground(ox[6], oz[6]) + 0.08, oz[6]), 7, { speed: 1.6, up: 0.5, spread: 1.0, size: 0.8 });
      d.particles?.burst('grain283', V, 10, { speed: 2.2, up: 1.6, spread: 0.9 });
      if (d.cam) d.cam.trauma = Math.min(1, fin(d.cam.trauma) + 0.18);
    }
    if (S.rel) { S.rel.wait -= dt; if (S.rel.wait <= 0) release(); }
    hump(dt, now, s);
  }
  const HP = D.hump, NR = HP.rings + 1, NA = HP.arc;
  const hPos = new Float32Array(NR * NA * 3), hSand = new Float32Array(NR * NA * 3), hIdx = [];
  for (let i = 0; i < NR * NA; i++) { hSand[i * 3] = 0; hSand[i * 3 + 1] = 1; hSand[i * 3 + 2] = 0; }
  for (let r = 0; r < NR - 1; r++) for (let a = 0; a < NA - 1; a++) { const p = r * NA + a; hIdx.push(p, p + 1, p + NA, p + 1, p + NA + 1, p + NA); }
  const hGeo = new THREE.BufferGeometry();
  hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3).setUsage(THREE.DynamicDrawUsage));
  hGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NR * NA * 3), 3).setUsage(THREE.DynamicDrawUsage));
  hGeo.setAttribute('aSand', new THREE.BufferAttribute(hSand, 3));
  hGeo.setIndex(hIdx);
  const hMat = sandMaterial281(!!d.low); hMat.name = 'Suna285 Hump'; hMat.color.setRGB(0.86, 0.8, 0.74);
  const humpMesh = new THREE.Mesh(hGeo, hMat); humpMesh.name = 'suna285-hump'; humpMesh.frustumCulled = false; humpMesh.castShadow = true; humpMesh.receiveShadow = true; humpMesh.visible = false; wetMaterials(humpMesh);
  const lump = new Float32Array(NR * NA); { let sd = 28501; for (let i = 0; i < lump.length; i++) { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; lump[i] = sd / 4294967296; } }
  const finGeo = new THREE.BufferGeometry();
  { const v = [0, 0, -0.5, 0, 0, 0.5, 0, 1, -0.12, 0.09, 0, 0, -0.09, 0, 0];
    finGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); finGeo.setIndex([0, 2, 3, 3, 2, 1, 1, 2, 4, 4, 2, 0]); finGeo.computeVertexNormals(); }
  const finMat = new THREE.MeshStandardMaterial({ color: 0x2b1e16, roughness: 0.55, metalness: 0, side: THREE.DoubleSide }); finMat.name = 'Suna285 Fin';
  const fins = new THREE.InstancedMesh(finGeo, finMat, HP.fins); fins.name = 'suna285-fins'; fins.frustumCulled = false; fins.castShadow = true; fins.visible = false;
  root.add(humpMesh, fins);
  function hump(dt, now, s) {
    const under = s === 'under' || s === 'hunt' || s === 'tellB' || (s === 'dive' && Bz.t > 0.45) || (s === 'rise' && Bz.t < 0.5);
    const T2 = BB.burst.tell, deep = s === 'tellB' ? 1 - sstep(0.35, 0.8, Bz.t / T2) : 1;
    S.humpK += ((under ? deep : 0) - S.humpK) * (1 - Math.exp(-dt * (under ? 5 : 9)));
    const k = S.humpK, vis = k > 0.03;
    humpMesh.visible = fins.visible = vis;
    const spK = Math.min(1, Bz.speed / BB.hunt);
    SUNA_SFX_K = under ? (0.35 + 0.65 * spK) * deep : 0;
    if (!vis) return;
    const hh = (HP.h[0] + (HP.h[1] - HP.h[0]) * spK) * k * (1 + 0.05 * Math.sin(now * 9));
    for (let r = 0; r < NR; r++) {
      const i = Math.max(0, r - 1), t = i / (SEG - 1), i0 = Math.max(0, i - 1), i1 = Math.min(SEG - 1, i + 1);
      let tx = px[i0] - px[i1], tz = pz[i0] - pz[i1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const cx = (r === 0 ? px[0] + tx * 0.75 * KS : px[i]), cz = (r === 0 ? pz[0] + tz * 0.75 * KS : pz[i]);
      const along = r === 0 ? 0 : r === 1 ? 0.62 : r === 2 ? 0.92 : r >= NR - 5 ? Math.max(0, (NR - 1 - r) / 5) ** 1.3 : 1;
      const w = (rad285(t, B) * HP.w[1] + HP.w[0]) * (0.55 + 0.45 * along) * (0.8 + 0.2 * k);
      for (let a = 0; a < NA; a++) {
        const uu = (a / (NA - 1)) * 2 - 1, n = lump[r * NA + a];
        const x = cx + tz * uu * w, z = cz - tx * uu * w, bell = Math.cos(uu * Math.PI / 2) ** 2;
        const p = (r * NA + a) * 3;
        hPos[p] = x; hPos[p + 2] = z;
        hPos[p + 1] = ground(x, z) - 0.03 + hh * along * bell * (0.86 + 0.28 * n) + 0.012 * bell * Math.sin(now * 7 + n * 40);
      }
    }
    hGeo.attributes.position.needsUpdate = true; hGeo.computeVertexNormals();
    for (let j = 0; j < HP.fins; j++) {
      const i = 1 + Math.round(j * 9 / (HP.fins - 1)), t = i / (SEG - 1), i0 = Math.max(0, i - 1), i1 = Math.min(SEG - 1, i + 1);
      const sz = HP.fin[0] + (HP.fin[1] - HP.fin[0]) * Math.sin(Math.PI * (j + 0.6) / (HP.fins + 0.2));
      basis(px[i0] - px[i1], 0, pz[i0] - pz[i1], 0.16 * Math.sin(now * 6.5 + j * 1.3));
      const up = hh * 0.86 - 0.05 + sz * 0.62 * k * (0.75 + 0.25 * Math.sin(now * 5 + j * 0.9));
      M.compose(V.set(px[i], ground(px[i], pz[i]) + up - sz, pz[i]), Q, Sc.set(1, sz * 1.9, sz * 1.25));
      fins.setMatrixAt(j, M);
    }
    fins.instanceMatrix.needsUpdate = true;
    if (under && s !== 'tellB' && Math.random() < dt * (HP.spray[0] + spK * (HP.spray[1] - HP.spray[0]))) {
      const i = 2 + Math.floor(Math.random() * 5);
      V.set(px[i] + rnd(-0.2, 0.2), ground(px[i], pz[i]) + hh * 0.8, pz[i] + rnd(-0.2, 0.2));
      d.particles?.burst('grain283', V, 2, { speed: 1.2 + spK * 1.6, up: 1.5 + spK, spread: 0.5 });
      d.particles?.burst('sand283', V, 1, { speed: 0.6 + spK, up: 0.5, spread: 0.6, alpha: 0.7 });
    }
  }
  let SUNA_SFX_K = 0;
  const contact = new THREE.Vector3(), sweep = new THREE.Vector3(), right = new THREE.Vector3(), dirV = new THREE.Vector3(), tmp = new THREE.Vector3();
  function impact(charge, killed, open, bi) {
    const ch = clamp(fin(charge), 0, 1), w = hunter.weaponId, cam = d.cam, Pp = d.particles, HT = D.hit;
    const t = bi / (SEG - 1), r = rad285(t, B);
    const dx = hunter.pos.x - ox[bi], dz = hunter.pos.z - oz[bi], l = Math.max(0.1, Math.hypot(dx, dz));
    contact.set(ox[bi] + dx / l * r * 0.8, py[bi] + 0.1, oz[bi] + dz / l * r * 0.8);
    const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing);
    sweep.set(-fz, 0, fx);
    if (G) {
      G.hitstop = stop285(impactStop(ch), hitstopFor(ch, w) - hitstopFor(ch, 'hunter'), SLASH.hitstop.killAdd, killed, open);
      G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
      G.impact = { k: 1, t: 0, charge: ch, kill: !!killed };
      q.lastStop = +G.hitstop.toFixed(3);
    }
    if (cam) {
      const K = SLASH.cam, ck = 0.45 + 0.55 * ch;
      cam.trauma = Math.min(1, fin(cam.trauma) + K.trauma + ch * K.traumaCharge + (killed ? 0.15 : 0));
      cam.fovPunch = K.fov + K.fovCharge * ch;
      cam.impact = { k: 1, t: 0, push: K.push * ck, kick: K.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * ch, at: contact.clone(), dir: sweep.clone() };
      right.set(Math.cos(fin(cam.yaw)), 0, -Math.sin(fin(cam.yaw)));
    } else right.set(fz, 0, -fx);
    d.sfx?.hit?.(ch, ch >= 1 || killed);
    SUNA_SFX.plate(contact.x, contact.z, 0.7 + 0.5 * ch);
    if (Pp) {
      const fan = (s2, u2, f2) => dirV.copy(right).multiplyScalar(s2).addScaledVector(sweep, f2).setY(u2);
      const along = (u2, s2) => dirV.copy(sweep).multiplyScalar(0.9).addScaledVector(right, s2).setY(u2);
      Pp.burst('blood', contact, count285(HT.blood, ch), { speed: 4 + ch * 2, up: 2.2, spread: 0.4, dir: along(0.55, 0.4) });
      Pp.burst('fleck', contact, count285(HT.fleck, ch), { speed: 2.4 + ch * 2, up: 2.3, spread: 0.5, dir: fan(0.9, 0.5, 0.3) });
      Pp.burst('chip', contact, 2 + Math.round(ch * 3), { speed: 3, up: 3, spread: 0.6, dir: fan(0.8, 0.4, 0.4) });
      Pp.burst('spark', contact, count285(HT.spark, ch, 0.7), { speed: 4 + ch * 5, up: 3 + ch * 2, spread: 0.45, dir: fan(1, 0.7, 0.25) });
      Pp.burst('spark', contact, count285(HT.spark, ch, 0.3), { speed: 3 + ch * 3, up: 3, spread: 0.45, dir: fan(-0.7, 0.7, 0.2) });
      tmp.set(contact.x, ground(contact.x, contact.z) + 0.06, contact.z);
      Pp.burst('grain283', tmp, count285(HT.grain, ch), { speed: 2.6 + ch * 2, up: 2.4 + ch * 1.6, spread: 0.7, dir: along(0.7, 0.3) });
      Pp.burst('sand283', tmp, count285(HT.sand, ch), { speed: 1.2 + ch, up: 0.7, spread: 0.7, size: 0.5 + 0.5 * ch });
      if (w !== 'hunter') Pp.burst('ember', contact, 6, { speed: 2, up: 2, dir: fan(0.5, 0.3, 0) });
    }
    if (ch >= 0.5 || killed) {
      d.shock?.spawn?.(contact, 0.4 + ch * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      if (d.hitFlash && d.camera) d.hitFlash.spawn(tmp.copy(d.camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), ch, w !== 'hunter' ? 0xffb070 : 0xffe2c0);
    }
    hunter.addBlood?.('hit', 1, { charge: ch, weapon: w });
    const i0 = Math.max(0, bi - 1), i1 = Math.min(SEG - 1, bi + 1), tx = px[i0] - px[i1], tz = pz[i0] - pz[i1];
    const sideOfHim = Math.sign(dx * tz - dz * tx) || 1;
    S.fl = { i: bi, age: 0, dir: -sideOfHim, k: 0.55 + 0.45 * ch };
    S.flash = 1; q.impacts++;
    S.rel = { at: contact.clone(), dir: sweep.clone(), ch, wait: G ? G.hitstop : 0.08, killed: !!killed };
  }
  function release() {
    const r = S.rel; S.rel = null;
    d.particles?.burst('blood', r.at, 3 + Math.round(r.ch * 6), { speed: 4.5, up: 1.4, spread: 0.4, dir: dirV.copy(r.dir).setY(0.3) });
    d.particles?.burst('grain283', r.at, 4 + Math.round(r.ch * 5), { speed: 2.4, up: 1.2, spread: 0.6, dir: dirV.copy(r.dir).setY(0.4) });
    d.sfx?.hitRelease?.(r.ch, r.ch >= 1 || r.killed, 0.8);
  }
  const api = {
    root, mesh, mat, humpMesh, fins, lay, turn, draw, impact, q, feet, legs, bones, id,
    get rumbleK() { return SUNA_SFX_K; },
    show(on) { root.visible = !!on; if (!on) { SUNA_SFX_K = 0; S.humpK = 0; humpMesh.visible = fins.visible = false; } },
    info() {
      root.updateMatrixWorld(true);
      const out = { feet: [], belly: [], slideMax: +q.slideMax.toFixed(4), reachMax: +q.reachMax.toFixed(3), reachPlant: +q.reachPlant.toFixed(3), overSteps: q.overSteps, steps: q.steps, k: KS, teeth: teeth287, leg: legs.map((l) => +(l.lU + l.lL).toFixed(3)) };
      for (let k = 0; k < 4; k++) { const b = bones[legs[k].iF]; V.setFromMatrixPosition(b.matrixWorld); out.feet.push({ k, x: +V.x.toFixed(3), y: +V.y.toFixed(3), z: +V.z.toFixed(3), ground: +ground(V.x, V.z).toFixed(3), over: +(V.y - ground(V.x, V.z) - B.sole).toFixed(3), planted: feet[k].t >= 1 }); }
      for (let i = 0; i < SEG; i += 3) out.belly.push(+(py[i] - ground(ox[i], oz[i]) - lift285(i / (SEG - 1), Bz.roll, B)).toFixed(3));
      return out;
    },
  };
  return api;
}
function openPass285(d) {
  const N = DESERT285.snag, cs = d.colliders, V = new THREE.Vector3();
  if (!cs || !cs.length) return null;
  const by = (c) => Math.hypot(c.x - N.x, c.z - N.z);
  const fire = cs.find((c) => c.f218 && c.r > 0.42 && by(c) < N.r);
  const st = fire && cs.find((c) => c.f218 && c !== fire && Math.abs(c.r - N.stores) < 0.02 && by(c) < N.r && c.z > fire.z);
  if (!fire || !st) return null;
  const y0 = heightAt(fire.x, fire.z), others = cs.filter((c) => c !== st && c !== fire);
  const cand = [];
  const log = others.filter((c) => c.f218 && Math.abs(c.r - 0.32) < 0.02 && Math.hypot(c.x - fire.x, c.z - fire.z) < 2);
  if (log.length === 2) {
    const cx = (log[0].x + log[1].x) / 2, cz = (log[0].z + log[1].z) / 2, l = Math.hypot(cx - fire.x, cz - fire.z) || 1;
    cand.push([fire.x + (cx - fire.x) / l * (l + N.behind), fire.z + (cz - fire.z) / l * (l + N.behind), 0.02]);
  }
  for (const a of N.turns) cand.push([fire.x + Math.sin(a) * N.dist, fire.z + Math.cos(a) * N.dist, 0.5]);
  let to = null;
  for (const [px, pz, room] of cand) {
    if (Math.abs(heightAt(px, pz) - y0) > 0.25) continue;
    if (others.some((c) => Math.hypot(c.x - px, c.z - pz) < c.r + N.stores + (c.f218 ? room : 0.1))) continue;
    if (N.keep.some(([kx, kz, kr]) => Math.hypot(kx - px, kz - pz) < kr)) continue;
    to = [px, pz]; break;
  }
  if (!to) { st.r = 0.14; fire.r = Math.min(fire.r, 0.36); return { moved: false, gap: +(Math.hypot(st.x - fire.x, st.z - fire.z) - st.r - fire.r).toFixed(2) }; }
  const from = [st.x, st.z];
  let piece = null;
  d.scene?.traverse((o) => { if (!piece && /^Supplies/.test(o.name || '') && o.parent && /^rest218:/.test(o.parent.name || '')) { o.getWorldPosition(V); if (Math.hypot(V.x - from[0], V.z - from[1]) < 0.6) piece = o; } });
  st.x = to[0]; st.z = to[1];
  if (piece) { piece.position.set(to[0], heightAt(to[0], to[1]) - 0.06, to[1]); piece.rotation.y = Math.atan2(fire.x - to[0], fire.z - to[1]); piece.updateMatrixWorld(true); }
  return { moved: true, piece: !!piece, from: from.map((v) => +v.toFixed(2)), to: to.map((v) => +v.toFixed(2)) };
}
export async function createDesert285(d) {
  if (!DESERT285.on || !d || !d.desert283 || typeof d.desert283.attach285 !== 'function') return null;
  const D = DESERT285;
  let X = null, gltf = null;
  try { gltf = await loadGlb(D.body.file); } catch (e) { console.warn('[desert285] body not loaded: ' + (e && e.message)); }
  if (gltf) {
    try { d.desert283.attach285((c) => (X = makeBody(gltf, c, d))); } catch (e) { X = null; console.warn('[desert285] body not built: ' + (e && e.message)); }
  }
  if (!X) console.warn('[desert285] the remade body is missing: DESERT283 primitives drawn');
  let life = null;
  try { life = await makeLife285(d); } catch (e) { console.warn('[desert285] life not made: ' + (e && e.message)); }
  let d287 = null;
  if (DESERT287.on) { try { d287 = createDesert287({ ...d, body: X }); } catch (e) { console.warn('[desert287] not made: ' + (e && e.message)); } }
  let passTry = 240;
  const Bz = d.desert283.beast, ao0 = AO.bias; let aoOn = false, bedOn = false;
  function frame(realDt, time, k, { camera, cam } = {}) {
    if (X) X.show(d.desert283.group.visible);
    if (passTry > 0 && !api.pass) { passTry--; try { api.pass = openPass285(d); } catch (e) { passTry = 0; console.warn('[desert285] the pass not opened: ' + (e && e.message)); } }
    const aoK = clamp(fin(k), 0, 1);
    if (aoK > 0.002) { AO.bias = ao0 + (D.ao.bias - ao0) * aoK; aoOn = true; }
    else if (aoOn) { AO.bias = ao0; aoOn = false; }
    const quiet = d.quiet ? d.quiet() : false;
    if (!quiet) {
      if (aoK > 0.002) { setAmbienceLevel(1 - (1 - D.audio.bed) * aoK); bedOn = true; }
      else if (bedOn) { setAmbienceLevel(1); bedOn = false; }
    }
    SUNA_SFX.frame(realDt, { lx: camera ? camera.position.x : 0, lz: camera ? camera.position.z : 0, yaw: cam ? cam.yaw : 0, k: X && d.desert283.group.visible ? X.rumbleK : 0, x: Bz.x, z: Bz.z, quiet });
    if (life) life.frame(realDt, time, k, { camera, cam });
    if (d287) d287.frame(realDt, time, k, { camera, cam });
  }
  d.desert283.frame285 = frame;
  const api = { body: X, life, pass: null, frame, D, sfx: SUNA_SFX, info: () => (X ? X.info() : null), d287 };
  if (typeof window !== 'undefined') window.__desert285 = api;
  d.log?.('desert285: body ' + (X ? 'in' : 'missing') + ', life ' + (life ? JSON.stringify(life.n) : 'none'));
  return api;
}
