import * as THREE from 'three';
import { makeHinge276, centreAt276 } from './bow276-rig.js';
import { twoBone276 } from './bow276-data.js';
import { NIGHT280, flicker280, lightOf280, torchRim280, moonRim280, runW280, rate280, death280, flinchFade280, handAt280 } from './night280-data.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function makeNight280(c) {
  if (!NIGHT280.on) return null;
  const C = NIGHT280, { d, hunter, beast, Bz } = c;
  const X = { q: { flinches: 0, deathPop: 0, rate: 0, run: 0, threat: 0, hold: 0, elbow: 0, rim: 0 } };
  const U = { uRim280: { value: new THREE.Vector3() }, uRimT280: { value: new THREE.Vector3() }, uMoon280: { value: new THREE.Vector3(0, 1, 0) }, uRimK280: { value: new THREE.Vector4(C.rim.pow, 0, C.rim.sheen, 0) } };
  const coatMats = [];
  if (c.scene) c.scene.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m && m.isMeshStandardMaterial && !coatMats.includes(m)) coatMats.push(m); });
  for (const m of coatMats) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform vec3 uRim280;\nuniform vec3 uRimT280;\nuniform vec3 uMoon280;\nuniform vec4 uRimK280;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
        '{ vec3 vv280 = normalize( vViewPosition ); float e280 = 1.0 - clamp( dot( normal, vv280 ), 0.0, 1.0 );\n' +
        '  float pw280 = mix( uRimK280.x, uRimK280.x * 0.65, uRimK280.y );\n' +
        '  float rim280 = pow( e280, pw280 ) * ( 1.0 + uRimK280.y * 0.6 );\n' +
        '  float side280 = 0.45 + 0.55 * clamp( dot( normal, uMoon280 ) * 0.5 + 0.5, 0.0, 1.0 );\n' +
        '  float top280 = clamp( dot( normal, uMoon280 ), 0.0, 1.0 );\n' +
        '  vec3 alb280 = 0.35 + 0.65 * diffuseColor.rgb / max( 0.001, max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) );\n' +
        '  outgoingLight += alb280 * ( uRim280 * ( rim280 * side280 + uRimK280.z * top280 * top280 * ( 0.4 + 0.6 * e280 ) ) + uRimT280 * rim280 * 0.9 ); }\n#include <opaque_fragment>');
    };
    const key = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : null;
    m.customProgramCacheKey = () => (key ? key() : '') + '|night280rim';
    m.needsUpdate = true;
  }
  const _m = new THREE.Vector3();
  function coat(night, lightK, dist, moonDir, cam) {
    const R = C.rim;
    const k = (night ? 1 : R.day) * (night ? moonRim280(lightK, dist) : 1);
    U.uRim280.value.set(R.moon[0] * k, R.moon[1] * k, R.moon[2] * k);
    const t = night ? torchRim280(lightK, dist) : 0;
    U.uRimT280.value.set(R.torch[0] * t, R.torch[1] * t, R.torch[2] * t);
    U.uRimK280.value.y = X.puff || 0;
    if (moonDir && cam) { _m.copy(moonDir).normalize().transformDirection(cam.matrixWorldInverse); U.uMoon280.value.copy(_m); }
    X.q.rim = +(k + t).toFixed(2);
  }
  X.coat = coat;
  X.U = U;
  const B = {};
  const names = { hips: 'hips', spine2: 'spine2', spine3: 'spine_03', spine4: 'spine_04', chest: 'chest', neck: 'neck1', neck2: 'neck2', head: 'head', jaw: 'jaw', tail: 'tail3',
    fUL: 'frontUprL', fUR: 'frontUprR', fLL: 'frontLwrL', fLR: 'frontLwrR', rUL: 'rearLegL_01', rUR: 'rearUprR', rLL: 'rearLwrL', rLR: 'rearLwrR' };
  if (c.scene) for (const [k, n] of Object.entries(names)) B[k] = c.scene.getObjectByName(n) || null;
  const legs = ['fUL', 'fUR', 'fLL', 'fLR', 'rUL', 'rUR', 'rLL', 'rLR'].filter((k) => B[k]);
  const mean = {};
  if (c.mixer && c.act && c.act.walk && legs.length) {
    try {
      const a = c.act.walk, dur = a.getClip().duration, N = 24, acc = {};
      for (const k in c.act) c.act[k].stop();
      a.reset(); a.play();
      for (let i = 0; i < N; i++) {
        a.time = (i / N) * dur; c.mixer.update(0);
        for (const k of legs) {
          const q = B[k].quaternion; if (!acc[k]) acc[k] = new THREE.Vector4();
          const s = acc[k].x * q.x + acc[k].y * q.y + acc[k].z * q.z + acc[k].w * q.w < 0 ? -1 : 1;
          acc[k].x += q.x * s; acc[k].y += q.y * s; acc[k].z += q.z * s; acc[k].w += q.w * s;
        }
      }
      a.stop();
      for (const k of legs) { const v = acc[k]; mean[k] = new THREE.Quaternion(v.x, v.y, v.z, v.w).normalize(); }
    } catch (e) { console.info('[night280] no stride mean: ' + (e && e.message)); }
  }
  const _pq = new THREE.Quaternion(), _aq = new THREE.Quaternion(), _ax = new THREE.Vector3(), _bq = new THREE.Quaternion(), _iq = new THREE.Quaternion(), _dq = new THREE.Quaternion();
  const SIDE = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);
  const kept = [], keptSet = new Set();
  let nKept = 0;
  function keep(bone) {
    if (keptSet.has(bone)) return;
    keptSet.add(bone);
    if (!kept[nKept]) kept[nKept] = { bone: null, q: new THREE.Quaternion(), s: new THREE.Vector3() };
    const k = kept[nKept++]; k.bone = bone; k.q.copy(bone.quaternion); k.s.copy(bone.scale);
  }
  X.restore = () => { for (let i = nKept - 1; i >= 0; i--) { const k = kept[i]; k.bone.quaternion.copy(k.q); k.bone.scale.copy(k.s); k.bone = null; } nKept = 0; keptSet.clear(); };
  function scl(bone, s) { if (!bone) return; keep(bone); bone.scale.multiplyScalar(s); }
  function turn(bone, axis, ang) {
    if (!bone || !ang) return;
    keep(bone);
    bone.parent.getWorldQuaternion(_pq);
    _ax.copy(axis).applyQuaternion(_bq).applyQuaternion(_pq.invert()).normalize();
    _aq.setFromAxisAngle(_ax, ang);
    bone.quaternion.premultiply(_aq);
  }
  function widen(k, s) {
    const m = mean[k], b = B[k];
    if (!m || !b || !(s > 0)) return;
    keep(b);
    _iq.copy(m).invert().multiply(b.quaternion);
    _dq.identity().slerp(_iq, 1 + s);
    b.quaternion.copy(m).multiply(_dq);
  }
  const W = { run: 0, threat: 0, wind: 0, dig: 0, lunge: 0, rec: 0, fl: 0, flS: 1, deathT: -1, hipDz: 0, popPrev: null };
  X.puff = 0;
  const ease = (cur, want, dt, r) => cur + (want - cur) * (1 - Math.exp(-r * dt));
  X.hit = (hx, hz) => {
    const fx = Math.sin(Bz.facing), fz = Math.cos(Bz.facing);
    const side = (hx - Bz.x) * fz - (hz - Bz.z) * fx;
    W.fl = 1; W.flS = side >= 0 ? -1 : 1; X.q.flinches++;
  };
  X.dying = () => { W.deathT = 0; };
  X.rate = (speed) => { const r = X.forceRate != null ? X.forceRate : rate280(speed); X.q.rate = +r.toFixed(2); return r; };
  X.forceRate = null;
  X.hipDz = (dz, alive) => { if (alive) { W.hipDz = dz; return dz; } return W.hipDz; };
  X.dead = () => W.deathT >= 0;
  X.pose = (dt, now, info) => {
    if (!beast) return;
    const s = info.state;
    const dyingNow = s === 'dying' || s === 'dead';
    if (!dyingNow) W.deathT = -1;
    else if (W.deathT < 0) { W.deathT = 0; for (const k in c.act) c.act[k].timeScale = 0; }
    W.run = ease(W.run, runW280(Bz.speed), dt, 6);
    W.threat = ease(W.threat, s === 'warn' ? 1 : s === 'stalk' && Bz.dist < 6 ? 0.35 : s === 'tellC' ? 0.6 : 0, dt, 7);
    W.wind = s === 'tellL' ? clamp(info.tell, 0, 1) : ease(W.wind, 0, dt, 10);
    W.dig = ease(W.dig, info.digging ? 1 : 0, dt, 8);
    W.lunge = ease(W.lunge, s === 'lunge' || s === 'up' ? 1 : 0, dt, 18);
    W.rec = ease(W.rec, s === 'rec' || s === 'urec' ? 1 : 0, dt, 6);
    W.fl = flinchFade280(W.fl, dt);
    X.puff = clamp(W.threat + 0.6 * W.wind, 0, 1);
    X.q.run = +W.run.toFixed(2); X.q.threat = +W.threat.toFixed(2);
    beast.updateMatrixWorld(true);
    beast.getWorldQuaternion(_bq);
    if (dyingNow) {
      W.deathT += dt;
      const D = death280(W.deathT);
      Bz.roll = D.roll * (Bz.deathSide || 1);
      beast.rotation.set(Bz.pitch, Bz.facing, Bz.roll, 'YXZ');
      beast.position.y += D.lift;
      beast.updateMatrixWorld(true); beast.getWorldQuaternion(_bq);
      const f = D.fold, l = D.limp;
      turn(B.fUL, SIDE, 0.75 * f - 0.5 * l); turn(B.fUR, SIDE, 0.75 * f - 0.4 * l);
      turn(B.fLL, SIDE, -1.1 * f + 0.6 * l); turn(B.fLR, SIDE, -1.1 * f + 0.5 * l);
      turn(B.rUL, SIDE, -0.65 * f + 0.45 * l); turn(B.rUR, SIDE, -0.65 * f + 0.35 * l);
      turn(B.rLL, SIDE, 0.9 * f - 0.5 * l); turn(B.rLR, SIDE, 0.9 * f - 0.4 * l);
      turn(B.neck, SIDE, 0.35 * f); turn(B.head, SIDE, 0.2 * f); turn(B.neck, UP, -0.3 * l * (Bz.deathSide || 1));
      turn(B.jaw, SIDE, 0.25 * f);
      turn(B.tail, SIDE, -0.25 * f);
      return;
    }
    if (W.run > 0.01) {
      const k = C.gait.strideK * W.run;
      for (const n of legs) if (!X.noWiden || !X.noWiden.includes(n)) widen(n, k);
      const a = c.act.walk, ph = a ? (a.time / a.getClip().duration) * Math.PI * 2 : now * 8;
      turn(B.spine3, SIDE, -C.gait.flex * W.run * Math.sin(ph * 2));
      turn(B.chest, SIDE, C.gait.flex * 0.7 * W.run * Math.sin(ph * 2));
      turn(B.head, SIDE, -C.gait.flex * 0.5 * W.run * Math.sin(ph * 2));
      turn(B.tail, SIDE, 0.35 * W.run);
      beast.position.y += C.gait.bob * W.run * Math.abs(Math.sin(ph * 2));
    }
    if (W.threat > 0.01) {
      const T = C.threat, w = W.threat;
      turn(B.spine2, SIDE, -T.hunch * w); turn(B.chest, SIDE, T.hunch * 1.1 * w);
      turn(B.neck, SIDE, T.neck * w); turn(B.head, SIDE, -T.neck * 0.8 * w);
      turn(B.jaw, SIDE, T.jaw * w * (0.85 + 0.15 * Math.sin(now * 23)));
      turn(B.tail, SIDE, T.tail * w); scl(B.tail, 1 + T.tailPuff * w);
      turn(B.fUL, FWD, -T.splay * w); turn(B.fUR, FWD, T.splay * w);
      beast.position.y -= T.low * w;
    }
    if (W.wind > 0.01) {
      const Wd = C.windup, w = W.wind;
      turn(B.hips, UP, Wd.wiggle * w * Math.sin(now * Math.PI * 2 * Wd.wiggleHz * (1 + w)));
      turn(B.tail, UP, Wd.lash * w * Math.sin(now * Math.PI * 2 * Wd.lashHz * (1 + w)));
      turn(B.tail, SIDE, 0.3 * w);
      turn(B.neck, SIDE, 0.12 * w); turn(B.head, SIDE, -0.2 * w);
      turn(B.jaw, SIDE, 0.3 * w);
      beast.position.y -= Wd.low * w;
      if (W.threat < 0.01) scl(B.tail, 1 + C.threat.tailPuff * w);
    }
    if (W.lunge > 0.01) {
      const w = W.lunge;
      turn(B.spine2, SIDE, -0.12 * w); turn(B.fUL, SIDE, -C.windup.reach * w); turn(B.fUR, SIDE, -C.windup.reach * w);
      turn(B.rUL, SIDE, 0.45 * w); turn(B.rUR, SIDE, 0.45 * w); turn(B.jaw, SIDE, 0.4 * w); turn(B.tail, SIDE, -0.2 * w);
    }
    if (W.rec > 0.01) {
      const w = W.rec;
      turn(B.neck, SIDE, 0.25 * w); turn(B.jaw, SIDE, (0.22 + 0.12 * Math.sin(now * 14)) * w);
      scl(B.chest, 1 + 0.035 * w * Math.sin(now * 14));
    }
    if (W.dig > 0.01) {
      const Dg = C.dig, w = W.dig, p = now * Math.PI * 2 * Dg.pawHz;
      turn(B.fUL, SIDE, w * (-0.35 - Dg.paw * Math.sin(p))); turn(B.fUR, SIDE, w * (-0.35 + Dg.paw * Math.sin(p)));
      turn(B.fLL, SIDE, w * 0.5 * Math.max(0, Math.sin(p))); turn(B.fLR, SIDE, w * 0.5 * Math.max(0, -Math.sin(p)));
      turn(B.neck, SIDE, Dg.head * w); turn(B.head, SIDE, 0.15 * w);
      beast.position.y -= 0.02 * w;
    }
    if (W.fl > 0.01) {
      const F = C.flinch, w = W.fl;
      turn(B.spine3, UP, F.yaw * 0.5 * w * W.flS); turn(B.neck, UP, F.yaw * w * W.flS); turn(B.head, SIDE, -0.25 * w);
      beast.rotation.z += F.roll * w * W.flS; beast.position.y -= F.dip * w;
    }
    if (X.qaPose) X.qaPose(turn, B, SIDE, UP, FWD);
  };
  X.sett = (scene, den, groundAt) => {
    const S = C.sett, plant = /^(Grass Blades|Fern Fronds|Undergrowth Leaves)$/;
    const m4 = new THREE.Matrix4(), mw = new THREE.Matrix4(), p = new THREE.Vector3(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
    let n = 0, seen = 0;
    scene.traverse((o) => {
      if (!o.isInstancedMesh) return;
      const mn = Array.isArray(o.material) ? o.material[0] && o.material[0].name : o.material && o.material.name;
      if (!plant.test(mn || '')) return;
      o.updateWorldMatrix(true, false);
      let any = false;
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m4); mw.multiplyMatrices(o.matrixWorld, m4); p.setFromMatrixPosition(mw);
        const r = Math.hypot(p.x - den[0], p.z - den[1]);
        if (r > S.r1) continue;
        seen++;
        const h = Math.abs(Math.sin(p.x * 12.9898 + p.z * 78.233) * 43758.5453) % 1;
        if (r > S.r0 && h < (r - S.r0) / (S.r1 - S.r0)) continue;
        if (o.p253cull) o.p253cull.hide(i, true); else o.setMatrixAt(i, zero);
        any = true; n++;
      }
      if (any && !o.p253cull) o.instanceMatrix.needsUpdate = true;
    });
    let photo = null;
    scene.traverse((o) => {
      if (photo || !o.isMesh) return;
      for (const m of [o.material].flat()) { const src = m && m.map && m.map.image && (m.map.image.currentSrc || m.map.image.src); if (src && /trodden-earth|forest-floor/.test(src)) { photo = m.map; if (/trodden/.test(src)) break; } }
    });
    const mat = new THREE.MeshStandardMaterial({ color: S.soil, roughness: 1, metalness: 0 }); mat.name = 'Night280 Sett Soil';
    if (photo) { const t = photo.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.6, 1.6); t.needsUpdate = true; mat.map = t; }
    const g = new THREE.Group(); g.name = 'Sett280';
    S.heaps.forEach(([dx, dz, rx, rz, h, yaw], k) => {
      const geo = new THREE.IcosahedronGeometry(1, 3), P = geo.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i);
        const n = Math.sin(v.x * 5.3 + k * 1.7) * Math.cos(v.z * 4.7 - k) * 0.5 + Math.sin((v.x + v.z) * 9.1 + k * 3.1) * 0.25;
        const r = 1 + 0.16 * n;
        P.setXYZ(i, v.x * r, Math.max(0, v.y) * (1 + 0.3 * n) * (0.6 + 0.4 * (1 - Math.abs(v.x) * 0.5)), v.z * r);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat); const x = den[0] + dx, z = den[1] + dz;
      m.position.set(x, groundAt(x, z) - 0.05, z); m.scale.set(rx, h, rz); m.rotation.y = yaw; m.receiveShadow = true; m.castShadow = false;
      g.add(m);
    });
    scene.add(g);
    X.q.sett = { hidden: n, near: seen, heaps: S.heaps.length };
    return n;
  };
  X.light =(light, use, lit, k, now, inHand) => {
    const o = lightOf280(use, lit, 1);
    const f = use === 'torch' ? flicker280(now) : 1 + 0.03 * Math.sin(now * 3.1);
    light.distance = o.dist; light.decay = o.decay;
    light.intensity = inHand ? (lit ? o.k * k * f : use === 'lantern' ? o.k : 0) : 0;
    if (use === 'torch' && inHand) { const j = C.torch.jitter * k; light.position.x += j * Math.sin(now * 13.7); light.position.z += j * Math.sin(now * 11.3 + 1); light.position.y += j * 0.6 * Math.sin(now * 19.1); }
    return light.intensity;
  };
  X.horn = (lit) => (lit ? C.lantern.hornOpen : C.lantern.hornShut);
  const p = hunter && hunter.p;
  let RIG = null;
  try {
    if (p && p.ArmL && p.ArmL.geometry && p.ArmL.geometry.index) {
      if (!p.ArmL.geometry.boundingBox) p.ArmL.geometry.computeBoundingBox();
      const elbow = centreAt276(p.ArmL.geometry, C.hold.elbowY);
      const arm = makeHinge276(p.ArmL, [elbow], C.hold.blend);
      const Hd = p.HandL;
      const r = Hd && Hd.userData.rest && Hd.userData.rest.pos;
      const wrist = Hd ? (r ? new THREE.Vector3(r.x, r.y, r.z) : Hd.position.clone()) : new THREE.Vector3(0, -0.6, 0);
      if (arm) RIG = { arm, elbow, wrist, riders: [], ridersOn: false };
    }
  } catch (e) { console.info('[night280] no torch arm: ' + (e && e.message)); RIG = null; }
  const _S = new THREE.Vector3(), _T = new THREE.Vector3(), _E = new THREE.Vector3(), _n = new THREE.Vector3(), _pl = new THREE.Vector3(), _wl = new THREE.Vector3(), _ws = new THREE.Vector3();
  const _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _e3 = new THREE.Vector3(), _f1 = new THREE.Vector3(), _f2 = new THREE.Vector3(), _f3 = new THREE.Vector3();
  const _Ml = new THREE.Matrix4(), _Mw = new THREE.Matrix4(), _ql = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _qx = new THREE.Quaternion();
  const _X = new THREE.Vector3(1, 0, 0);
  function wristAt(th, out) { const J = RIG.elbow; out.copy(RIG.wrist).sub(J).applyAxisAngle(_X, th).add(J); return out; }
  function riders(on, th = 0) {
    const A = p.ArmL, Hd = p.HandL;
    if (on && !RIG.ridersOn) {
      RIG.riders.length = 0;
      for (const o of A.children) if (!o.userData.piece276) RIG.riders.push({ o, p: o === Hd ? RIG.wrist.clone() : o.position.clone(), q: o.quaternion.clone(), hand: o === Hd });
      RIG.ridersOn = true;
    }
    if (!on) {
      if (RIG.ridersOn) { for (const r of RIG.riders) { r.o.position.copy(r.p); r.o.quaternion.copy(r.q); } RIG.ridersOn = false; }
      return;
    }
    const M = RIG.arm.matrix(1);
    _qx.setFromAxisAngle(_X, th);
    for (const r of RIG.riders) { r.o.position.copy(r.p).applyMatrix4(M); r.o.quaternion.copy(_qx).multiply(r.q); }
  }
  X.holdArm = (use, w) => {
    if (!RIG || !p || !p.ArmL) return false;
    if (!(w > 0.01)) { RIG.arm.off(); riders(false); X.q.hold = 0; return true; }
    const A = p.ArmL;
    A.updateWorldMatrix(true, false);
    A.getWorldPosition(_S); A.getWorldScale(_ws);
    const sc = _ws.x || 1;
    const h = handAt280(_S.x, _S.y, _S.z, hunter.facing, use);
    _T.set(h.x, h.y, h.z);
    _wl.copy(RIG.wrist).applyMatrix4(A.matrixWorld);
    _T.lerp(_wl, 1 - w);
    const dWant = _S.distanceTo(_T) / sc;
    let lo = -2.5, hi = 0, th = 0;
    if (dWant >= wristAt(0, _wl).length()) th = 0;
    else if (dWant <= wristAt(lo, _wl).length()) th = lo;
    else { for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (wristAt(m, _wl).length() > dWant) hi = m; else lo = m; } th = (lo + hi) / 2; }
    wristAt(th, _wl);
    const dd = _wl.length() * sc;
    _n.subVectors(_T, _S).normalize();
    const tb = twoBone276(RIG.elbow.length() * sc, RIG.wrist.distanceTo(RIG.elbow) * sc, dd);
    const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing), P = C.hold.pole;
    _pl.set(fz * P[2] + fx * P[0], P[1], -fx * P[2] + fz * P[0]);
    _pl.addScaledVector(_n, -_pl.dot(_n));
    if (_pl.lengthSq() < 1e-6) _pl.set(0, -1, 0).addScaledVector(_n, -_n.y);
    _pl.normalize();
    _e1.copy(_wl).normalize(); _e3.copy(_X).addScaledVector(_e1, -_e1.x).normalize().negate(); _e2.crossVectors(_e3, _e1);
    _f1.copy(_n); _f3.crossVectors(_pl, _n).normalize(); _f2.crossVectors(_f3, _f1);
    _Ml.makeBasis(_e1, _e2, _e3); _Mw.makeBasis(_f1, _f2, _f3);
    _ql.setFromRotationMatrix(_Ml); _qw.setFromRotationMatrix(_Mw);
    _qw.multiply(_ql.invert());
    A.parent.getWorldQuaternion(_wq);
    A.quaternion.copy(_wq.invert().multiply(_qw));
    A.updateMatrixWorld(true);
    RIG.arm.set(th);
    riders(true, th);
    A.updateMatrixWorld(true);
    X.q.hold = +w.toFixed(2); X.q.elbow = +th.toFixed(2);
    return true;
  };
  X.handAt = (out) => { (p.HandL || p.ArmL).getWorldPosition(out); return out; };
  X.lean = C.hold.lean;
  X.rig = () => RIG;
  return X;
}
