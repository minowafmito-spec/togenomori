import * as THREE from 'three';
import { HOUND270, gait270, lean270, water270, waterY270, bayView270 } from './hound270-data.js';
import { HOUND271, gallopMix271, toeLock271, turnRate271, step271 } from './hound271-data.js';
import { HOUND273, boneOf273, chainMax273, tuneGait273 } from './hound273-data.js';
import { HOUND272, pivot272 } from './hound272-data.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const GA = HOUND270.gait, LI = HOUND270.life;
const LOCO = ['walk', 'run', 'strafeL', 'strafeR', 'turnL', 'turnR', 'swim', 'gallop'];
export function dogBody270(o) {
  const { scene, root, mixer, act } = o;
  tuneGait273(HOUND270.gait, HOUND271.gallop);
  const B = {
    neck: o.bone('neck1'), head: o.bone('head'), jaw: o.bone('jaw'), tail: boneOf273(o.bone, HOUND273.tail),
    earL: o.bone('ear.L'), earR: o.bone('ear.R'), legL: o.bone('frontLwr.L'),
  };
  const legs = ['frontUpr.L', 'frontUpr.R', 'rearUpr.L', 'rearUpr.R'].map((n) => o.bone(n)).filter(Boolean);
  const toes = ['frontToe.L', 'frontToe.R', 'rearToe.L', 'rearToe.R'].map((n) => o.bone(n)).filter(Boolean);
  root.rotation.order = 'YXZ';
  const mean = { walk: [], run: [], gallop: [] };
  const T1 = !!o.t271 && HOUND271.on;
  const T2 = T1 && !!o.t272 && HOUND272.on;
  for (const n of ['walk', 'run', 'gallop']) {
    const a = act[n];
    if (!a) continue;
    const clip = a.getClip(), m2 = new THREE.AnimationMixer(scene), a2 = m2.clipAction(clip);
    a2.play();
    const sum = legs.map(() => new THREE.Vector4());
    const N = 24;
    for (let i = 0; i < N; i++) {
      m2.setTime((i / N) * clip.duration);
      legs.forEach((b, k) => { const q = b.quaternion, s = sum[k]; const sg = s.x * q.x + s.y * q.y + s.z * q.z + s.w * q.w < 0 ? -1 : 1; s.x += q.x * sg; s.y += q.y * sg; s.z += q.z * sg; s.w += q.w * sg; });
    }
    mean[n] = sum.map((s) => new THREE.Quaternion(s.x, s.y, s.z, s.w).normalize());
    a2.stop(); m2.uncacheClip(clip); m2.uncacheRoot(scene);
  }
  for (const n of LOCO) if (act[n]) act[n].timeScale = 0;
  const pairs = [['frontToe.L', 'frontUpr.L'], ['frontToe.R', 'frontUpr.R'], ['rearToe.L', 'rearUpr.L'], ['rearToe.R', 'rearUpr.R']]
    .map(([t, u]) => ({ toe: o.bone(t), up: o.bone(u), rest: 0, chain: [], L: { on: false, w: 0, x: 0, z: 0 } })).filter((p) => p.toe && p.up);
  const CH = chainMax273();
  for (const p of pairs) { for (let b = p.toe.parent; b && p.chain.length < CH; b = b.parent) { p.chain.push(b); if (b === p.up) break; } if (p.chain[p.chain.length - 1] !== p.up) p.chain = [p.up]; }
  const LK = { planted: 0, frames: 0, slide: 0, plants: 0, steps: 0, drags: 0, pivF: 0 };
  const SP = { k: 0, up: 0 };
  if (T1 && act.idle) {
    const m2 = new THREE.AnimationMixer(scene), a2 = m2.clipAction(act.idle.getClip());
    a2.play(); m2.setTime(0); root.updateMatrixWorld(true);
    const p = new THREE.Vector3(), r0 = root.getWorldPosition(new THREE.Vector3());
    for (const q of pairs) { q.toe.getWorldPosition(p); q.rest = p.y - r0.y; }
    a2.stop(); m2.uncacheClip(act.idle.getClip()); m2.uncacheRoot(scene);
  }
  const GM = { g: 0, k: 1, rate: 0 };
  const tp = new THREE.Vector3(), hp = new THREE.Vector3(), va = new THREE.Vector3(), vb = new THREE.Vector3(), qd = new THREE.Quaternion(), qi = new THREE.Quaternion(), qw = new THREE.Quaternion();
  const W = {}, WT = {};
  for (const n in act) { W[n] = act[n].getEffectiveWeight(); WT[n] = W[n]; }
  const S = {
    ph: 0, phS: 0, phT: 0, phW: 0, vx: 0, vz: 0, w: 0, lastYaw: NaN, lean: 0, tip: 0, look: 0, ears: 0, tail: 0, pant: 0, breath: 0,
    side: 0, v: 0, k: 1, mode: 'dry', swim: 0, sink: 0, thrust: 0, mix: {},
  };
  const qm = new THREE.Quaternion(), qa = new THREE.Quaternion(), qp = new THREE.Quaternion(), ax = new THREE.Vector3();
  function rotBone(b, wx, wy, wz, ang) {
    if (!b || !b.parent || Math.abs(ang) < 1e-4) return;
    b.parent.getWorldQuaternion(qp); qp.invert();
    ax.set(wx, wy, wz).applyQuaternion(qp).normalize();
    qa.setFromAxisAngle(ax, ang); b.quaternion.premultiply(qa); b.updateMatrixWorld(true);
  }
  const G = {};
  function pose(dt, Dg, clip, rate, look, mood, ground) {
    const ivx = Dg.vx, ivz = Dg.vz, k = Math.min(1, dt * 10);
    S.vx += (fin(ivx) - S.vx) * k; S.vz += (fin(ivz) - S.vz) * k;
    if (!Number.isFinite(S.lastYaw)) S.lastYaw = Dg.yaw;
    const wNow = wrap(Dg.yaw - S.lastYaw) / Math.max(dt, 1e-4); S.lastYaw = Dg.yaw;
    S.w += (clamp(wNow, -12, 12) - S.w) * Math.min(1, dt * 8);
    const fx = Math.sin(Dg.yaw), fz = Math.cos(Dg.yaw);
    const v = Math.hypot(S.vx, S.vz), side = S.vx * fz - S.vz * fx;
    S.v = v; S.side = side;
    const loco = clip === 'idle' || clip === 'walk' || clip === 'run';
    const swim = S.swim;
    if (loco || swim > 0) {
      gait270(v, side, S.w, swim, G);
      S.k = G.k;
      for (const n in act) WT[n] = 0;
      if (act.walk) WT.walk = G.walk; if (act.run) WT.run = G.run;
      if (act.strafeL) WT.strafeL = G.strafeL; else if (act.walk) WT.walk += G.strafeL;
      if (act.strafeR) WT.strafeR = G.strafeR; else if (act.walk) WT.walk += G.strafeR;
      if (T1 && act.walk) WT.walk = (WT.walk || 0) + G.turnL + G.turnR;
      else {
        if (act.turnL) WT.turnL = G.turnL; else WT.idle = (WT.idle || 0) + G.turnL;
        if (act.turnR) WT.turnR = G.turnR; else WT.idle = (WT.idle || 0) + G.turnR;
      }
      if (act.swim) WT.swim = G.swim; else if (act.walk) WT.walk += G.swim;
      if (T1 && act.gallop) {
        gallopMix271(v, GM);
        const gr = (WT.run || 0) * GM.g;
        WT.run -= gr; WT.gallop = gr;
        S.phG = (fin(S.phG) + GM.rate * dt * (Dg.limp ? 0.85 : 1)) % 1;
        act.gallop.time = S.phG * act.gallop.getClip().duration;
      }
      const still = loco && clip === 'idle' && v < 0.2 ? 1 : 0;
      WT.idle = (WT.idle || 0) + G.idle;
      if (swim <= 0 && !loco) {   }
      if (still && act.stand && Dg.state === 'bay') { WT.stand = WT.idle; WT.idle = 0; }
      const lim = Dg.limp ? 0.85 : 1;
      S.ph = (S.ph + (G.rate + (T1 ? (G.turnL + G.turnR) * turnRate271(S.w) : 0)) * dt * lim) % 1;
      S.phS = (S.phS + G.rateS * dt) % 1;
      S.phT = (S.phT + (T1 ? turnRate271(S.w) : G.rateT) * dt * (G.turnL + G.turnR > 0.01 ? 1 : 0)) % 1;
      S.phW = (S.phW + G.rateSw * dt) % 1;
      if (act.walk) act.walk.time = S.ph * act.walk.getClip().duration;
      if (act.run) act.run.time = S.ph * act.run.getClip().duration;
      for (const n of ['strafeL', 'strafeR']) if (act[n]) act[n].time = S.phS * act[n].getClip().duration;
      for (const n of ['turnL', 'turnR']) if (act[n]) act[n].time = S.phT * act[n].getClip().duration;
      if (act.swim) act.swim.time = S.phW * act.swim.getClip().duration;
    } else {
      for (const n in act) WT[n] = n === clip ? 1 : 0;
      if (!act[clip]) WT.idle = 1;
      S.k = 1;
    }
    for (const n in act) {
      W[n] += (WT[n] - W[n]) * Math.min(1, dt * 9);
      if (W[n] < 1e-3 && WT[n] === 0) W[n] = 0;
      act[n].setEffectiveWeight(W[n]);
      if (LOCO.indexOf(n) < 0) act[n].timeScale = n === clip ? fin(rate, 1) * (Dg.limp && (n === 'walk' || n === 'run') ? 0.85 : 1) : 1;
    }
    mixer.update(dt);
    if (S.k > 1.01 && (W.walk + W.run) > 0.05) {
      const kr = W.run / Math.max(1e-3, W.walk + W.run), share = clamp(W.walk + W.run, 0, 1);
      legs.forEach((b, i) => {
        const mw = mean.walk[i], mr = mean.run[i];
        if (!mw || !mr) return;
        qm.copy(mw).slerp(mr, kr);
        qa.copy(qm).slerp(b.quaternion, 1 + (S.k - 1) * share);
        b.quaternion.copy(qa);
      });
    }
    const tS = T1 ? clamp(fin(S.mix && S.mix.turnL) + fin(S.mix && S.mix.turnR), 0, 1) : 0;
    if (tS > 0.02 && W.walk > 0.05) legs.forEach((b, i) => { const mw = mean.walk[i]; if (mw) { qa.copy(mw).slerp(b.quaternion, 1 - (1 - HOUND271.turn.stride) * tS); b.quaternion.copy(qa); } });
    if (T1 && W.gallop > 0.05 && GM.k > 1.01) legs.forEach((b, i) => { const mg = mean.gallop[i]; if (mg) { qa.copy(mg).slerp(b.quaternion, 1 + (GM.k - 1) * clamp(W.gallop, 0, 1)); b.quaternion.copy(qa); } });
    const leanT = -lean270(S.w, v) * (swim > 0 ? 0.3 : 1);
    S.lean += (leanT - S.lean) * Math.min(1, dt * 6);
    let tipT = 0;
    if (ground && swim <= 0) {
      const a = ground(Dg.x + fx * 0.4, Dg.z + fz * 0.4), b = ground(Dg.x - fx * 0.4, Dg.z - fz * 0.4);
      if (Number.isFinite(a + b)) tipT = clamp(-Math.atan((a - b) / 0.8) * GA.pitch, -GA.pitchMax, GA.pitchMax);
    } else if (swim > 0) tipT = -0.12;
    S.tip += (tipT - S.tip) * Math.min(1, dt * 6);
    root.position.set(Dg.x, Dg.y, Dg.z);
    root.rotation.set(S.tip, Dg.yaw, S.lean);
    if (Dg.limp && v > 0.3 && swim <= 0) root.position.y -= Math.max(0, Math.sin(S.ph * Math.PI * 4 + 0.6)) * 0.03;
    if (swim > 0) root.position.y += Math.sin(S.phW * Math.PI * 2) * 0.025 * swim;
    root.updateMatrixWorld(true);
    const rx = Math.cos(Dg.yaw), rz = -Math.sin(Dg.yaw);
    const bob = Dg.state === 'trail' || Dg.state === 'cast' ? Math.sin(Dg.t * 11) * 0.06 : 0;
    const pitch = Dg.pitch + (swim > 0 ? -0.35 * swim : 0) + S.thrust * -0.25;
    rotBone(B.neck, rx, 0, rz, pitch * 0.6 + bob);
    rotBone(B.head, rx, 0, rz, pitch * 0.4);
    let lookT = 0;
    if (look && Number.isFinite(look.x + look.z)) lookT = clamp(wrap(Math.atan2(look.x - Dg.x, look.z - Dg.z) - Dg.yaw), -LI.look, LI.look);
    S.look += (lookT - S.look) * Math.min(1, dt * 5);
    rotBone(B.neck, 0, 1, 0, S.look * 0.45);
    rotBone(B.head, 0, 1, 0, S.look * 0.55);
    S.thrust = Math.max(0, S.thrust - dt * 5);
    const m = mood || {};
    S.pant += (fin(m.pant) - S.pant) * Math.min(1, dt * 1.5);
    S.breath += dt * (5 + 4 * S.pant);
    let jaw = 0;
    if (Dg.jaw > 0) jaw = -0.42 * Math.sin(Math.PI * Dg.jaw);
    else if (S.pant > 0.05) jaw = -LI.pant * S.pant * (0.6 + 0.4 * Math.sin(S.breath));
    rotBone(B.jaw, rx, 0, rz, jaw);
    const earsT = fin(m.alert) * LI.ears.prick + fin(m.hurt) * LI.ears.back;
    S.ears += (earsT - S.ears) * Math.min(1, dt * 6);
    const flop = (v > 0.4 ? Math.sin(S.ph * Math.PI * 4) * 0.08 * clamp(v / 4, 0.3, 1) : 0) + (Dg.jaw > 0 ? -0.1 * Dg.jaw : 0);
    rotBone(B.earL, rx, 0, rz, S.ears + flop);
    rotBone(B.earR, rx, 0, rz, S.ears + flop * 0.85);
    const tailT = fin(m.tailUp) * LI.tail.up + fin(m.hurt) * LI.tail.tuck;
    S.tail += (tailT - S.tail) * Math.min(1, dt * 4);
    rotBone(B.tail, rx, 0, rz, S.tail);
    rotBone(B.tail, 0, 1, 0, Math.sin(Dg.t * (11 + 5 * fin(m.wag))) * 0.45 * fin(Dg.wag) + (v > 0.5 ? Math.sin(S.ph * Math.PI * 2) * 0.08 : 0));
    if (Dg.limp && swim <= 0) rotBone(B.legL, rx, 0, rz, 0.7 + (v > 0.3 ? Math.max(0, Math.sin(S.ph * Math.PI * 4 + 1)) * 0.3 : 0));
    if (T1 && pairs.length) {
      const able = swim <= 0 && !(fin(Dg.hopT, -1) >= 0) && (loco || clip === 'stand' || clip === 'bark' || clip === 'sniff' || (T2 && clip === 'sit'));
      root.updateMatrixWorld(true);
      const K = HOUND271.lock;
      const piv = T2 && able && (pivot272(loco ? tS : 0, S.v) || (clip === 'sit' && pivot272(1, S.v))), sl = piv ? HOUND272.turn.slip : K.slip;
      if (piv) LK.pivF++;
      LK.piv = piv; LK.tS = tS;
      for (let i = 0; i < pairs.length; i++) {
        const q = pairs[i], L = q.L;
        if (Dg.limp && q.up === B.legL?.parent) { L.on = false; L.w = 0; continue; }
        q.toe.getWorldPosition(tp);
        const hr = tp.y - Dg.y; q.rest = Math.min(q.rest + dt * K.rise, hr);
        const s0 = L.on ? Math.hypot(tp.x - L.x, tp.z - L.z) : 0, h = piv && !(L.st >= 0) ? 0 : hr - q.rest, slide = s0 * (K.slip / sl);
        const mate = pairs[i ^ 1];
        const r = toeLock271(L, dt, h, slide, able, !(mate && mate.L.st >= 0 && !(piv && mate.L.st > K.stepT * HOUND272.turn.overlap)));
        if (r === 'plant') { L.x = tp.x; L.z = tp.z; LK.plants++; }
        else if (r === 'step') { L.fx = L.x; L.fz = L.z; LK.steps++; }
        else if (r === 'drag') { const f = sl / s0; L.x = tp.x + (L.x - tp.x) * f; L.z = tp.z + (L.z - tp.z) * f; LK.drags++; }
        if (r === 'hold' || r === 'drag' || r === 'plant') { LK.planted++; LK.slide += s0; }
        if (L.w <= 1e-3) continue;
        let gx, gy = tp.y, gz;
        if (L.st >= 0) { step271(L.st / K.stepT, SP); gx = L.fx + (tp.x - L.fx) * SP.k; gz = L.fz + (tp.z - L.fz) * SP.k; gy += SP.up; L.x = gx; L.z = gz; }
        else { gx = tp.x + (L.x - tp.x) * L.w; gz = tp.z + (L.z - tp.z) * L.w; }
        for (let it = 0; it < 2; it++) for (let j = 0; j < q.chain.length; j++) {
          const b = q.chain[j];
          q.toe.getWorldPosition(tp); b.getWorldPosition(hp);
          va.subVectors(tp, hp); vb.set(gx - hp.x, gy - hp.y, gz - hp.z);
          const la = va.length(), lb = vb.length();
          if (la < 1e-3 || lb < 1e-3) continue;
          va.multiplyScalar(1 / la); vb.multiplyScalar(1 / lb);
          qd.setFromUnitVectors(va, vb);
          const ang = 2 * Math.acos(clamp(qd.w, -1, 1));
          if (ang < 1e-4) continue;
          if (ang > K.rad) qd.slerp(qi.identity(), 1 - K.rad / ang);
          b.parent.getWorldQuaternion(qw);
          b.quaternion.premultiply(qw).premultiply(qd).premultiply(qw.invert());
          b.updateMatrixWorld(true);
        }
      }
      LK.frames++;
    }
    S.mix = G;
  }
  const WQ = {};
  function water(dt, Dg, W) {
    water270(W ? W.depth : 0, WQ);
    S.mode = WQ.mode;
    S.swim += (WQ.swim - S.swim) * Math.min(1, dt * 4);
    if (S.swim < 1e-3) S.swim = 0;
    Dg.y = waterY270(W ? W.ground : Dg.y, W ? W.surface : Dg.y, S.swim);
    return WQ.k;
  }
  function bark() { S.thrust = 1; }
  const info = () => ({
    v: +S.v.toFixed(2), side: +S.side.toFixed(2), w: +S.w.toFixed(2), k: +S.k.toFixed(2), lean: +S.lean.toFixed(3), tip: +S.tip.toFixed(3), look: +S.look.toFixed(2),
    ears: +S.ears.toFixed(2), tail: +S.tail.toFixed(2), pant: +S.pant.toFixed(2), mode: S.mode, swim: +S.swim.toFixed(2),
    w8: Object.fromEntries(Object.keys(W).filter((n) => W[n] > 0.02).map((n) => [n, +W[n].toFixed(2)])),
  });
  const q271 = () => ({ pivF: LK.pivF, piv: !!LK.piv, tS: +fin(LK.tS).toFixed(2), planted: LK.planted, slide: +(LK.slide / Math.max(1, LK.planted)).toFixed(4), plants: LK.plants, steps: LK.steps, drags: LK.drags, gallop: +fin(W.gallop).toFixed(2), gk: +GM.k.toFixed(2), grate: +GM.rate.toFixed(2), rest: pairs.map((q) => +q.rest.toFixed(3)) });
  return { pose, water, bark, info, toes, S, q271 };
}
export function bayLens270(cam, dt, st, h, b, g, cols, baying) {
  const V = HOUND270.view;
  if (!cam || !(dt > 0)) return;
  const dist = Math.hypot(b.x - h.x, b.z - h.z);
  if (!baying || cam.lock || dist > V.near || dist < V.min) { st.on = false; return; }
  if (st.key !== st.seen) { st.seen = st.key; st.on = true; st.acc = fin(cam.turnAcc); st.t = 0; st.n++; }
  if (!st.on) return;
  if (fin(cam.turnAcc) - st.acc > V.letGo) { st.on = false; st.letGo++; return; }
  const yawNow = cam.yaw + fin(cam.occSwing);
  st.t -= dt;
  if (st.t <= 0) {
    st.t = V.every; st.checks++;
    const v = bayView270(h, b, g, yawNow, cam.pitch, fin(cam.dist, 6), cols, st.out);
    st.need = v.need; st.yaw = v.yaw; st.pitch = v.pitch; st.seenN = v.seen;
    if (v.seen === 2 && !v.need) st.framed++;
  }
  if (!st.need) return;
  st.eased++;
  const e = wrap(st.yaw - yawNow), k = 1 - Math.exp(-V.ease * dt), m = V.rate * dt;
  const ny = cam.yaw + clamp(e * k, -m, m);
  if (Number.isFinite(ny)) cam.yaw = ny;
  const np = cam.pitch + clamp((st.pitch - cam.pitch) * k, -m, m);
  if (Number.isFinite(np)) cam.pitch = np;
  if (Math.abs(e) < 0.04 && Math.abs(st.pitch - cam.pitch) < 0.03) st.need = false;
}
