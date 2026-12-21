import * as THREE from 'three';
import { makeHinge276, centreAt276 } from './bow276-rig.js';
import { BOW277 } from './bow277-data.js';
import { trunkAt295 } from './tree295-data.js';
export const HOLD295 = {
  hand: { y: [1.3, 1.74], rest: [1.66, 1.5], turn: [0.95, 0.62], lat: 0.36, off: 0.05, back: 0.055, step: 0.13, arc: 0.07 },
  foot: { y: [0.06, 0.5], rest: [0.16, 0.34], turn: [0.72, 0.5], lat: 0.25, off: 0.085, back: 0, step: 0.14, arc: 0.06 },
  spread: 0.4,
  elbow: [1, -0.55, 0.25],
  knee: [1, 0.5, 0.35],
  ankle: -0.45,
  palm: { in: 0.5, up: 1 },
  ease: 0.14,
};
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function createReach295({ hunter, torch = null }) {
  const p = hunter && hunter.p, X = new THREE.Vector3(1, 0, 0);
  if (!p || !p.ArmL || !p.ArmR || !p.LegL || !p.LegR || !p.HandL || !p.HandR) return null;
  const limbs = [];
  try {
    for (const [A, Hd] of [[p.ArmL, p.HandL], [p.ArmR, p.HandR]]) {
      const J = centreAt276(A.geometry, -0.3), r = (Hd.userData.rest && Hd.userData.rest.pos) || Hd.position;
      limbs.push({ arm: true, A, Hd, J, end: new THREE.Vector3(r.x, r.y, r.z), hinge: makeHinge276(A, [J], 0.035), sg: -1, riders: [], ridersOn: false, d: HOLD295.hand });
    }
    for (const L of [p.LegL, p.LegR]) {
      const knee = centreAt276(L.geometry, -0.43), ankle = centreAt276(L.geometry, -0.82), K = BOW277.knee;
      limbs.push({ arm: false, A: L, J: knee, end: ankle, hinge: makeHinge276(L, [new THREE.Vector3(0, 0, 0), knee, ankle], 0.035, { arc: true, splits: [K.split], blends: [K.hipBlend, K.kneeBlend, K.ankleBlend], thin: K.thin }), sg: 1, d: HOLD295.foot });
    }
  } catch (e) { console.info('[tree295] no joints: ' + (e && e.message)); return null; }
  if (limbs.some((l) => !l.hinge)) return null;
  limbs.forEach((l, i) => { l.i = i % 2; l.side = 1; l.hold = { y: 0, a: 0 }; l.from = { y: 0, a: 0 }; l.to = { y: 0, a: 0 }; l.u = 1; });
  let w = 0, tree = null, py = NaN, pa = 0, vy = 0, va = 0;
  const O = { ok: false, x: 0, z: 0, r: 0, y: 0 };
  const _S = new THREE.Vector3(), _T = new THREE.Vector3(), _n = new THREE.Vector3(), _pl = new THREE.Vector3(), _wl = new THREE.Vector3(), _c = new THREE.Vector3();
  const _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _e3 = new THREE.Vector3(), _f1 = new THREE.Vector3(), _f2 = new THREE.Vector3(), _f3 = new THREE.Vector3();
  const _Ml = new THREE.Matrix4(), _Mw = new THREE.Matrix4(), _ql = new THREE.Quaternion(), _qw = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _qx = new THREE.Quaternion();
  function endAt(l, th, out) { return out.copy(l.end).sub(l.J).applyAxisAngle(X, th).add(l.J); }
  function riders(l, on, th) {
    if (on && !l.ridersOn) {
      l.riders.length = 0;
      for (const o of l.A.children) if (!o.userData.piece276) l.riders.push({ o, p: o === l.Hd ? l.end.clone() : o.position.clone(), q: o.quaternion.clone(), hand: o === l.Hd });
      l.ridersOn = true;
    }
    if (!on) {
      if (l.ridersOn) { for (const r of l.riders) { r.o.position.copy(r.p); r.o.quaternion.copy(r.q); } l.ridersOn = false; }
      return;
    }
    const M = l.hinge.matrix(1);
    _qx.setFromAxisAngle(X, th);
    for (const r of l.riders) { r.o.position.copy(r.p).applyMatrix4(M); r.o.quaternion.copy(_qx).multiply(r.q); }
  }
  function solve(l, T, pole, k) {
    const A = l.A;
    if (!l.arm) A.scale.set(1, 1, 1);
    A.updateWorldMatrix(true, false);
    A.getWorldPosition(_S);
    _wl.copy(l.end).applyMatrix4(A.matrixWorld);
    _T.copy(T).lerp(_wl, 1 - k);
    const want = _S.distanceTo(_T);
    let m = 0;
    if (want < endAt(l, 0, _wl).length()) { let lo = 0, hi = 2.45; for (let i = 0; i < 14; i++) { m = (lo + hi) / 2; if (endAt(l, l.sg * m, _wl).length() > want) lo = m; else hi = m; } }
    const th = l.sg * m;
    endAt(l, th, _wl);
    _n.subVectors(_T, _S).normalize();
    _pl.copy(pole).addScaledVector(_n, -pole.dot(_n));
    if (_pl.lengthSq() < 1e-6) _pl.set(0, 1, 0).addScaledVector(_n, -_n.y);
    _pl.normalize();
    _e1.copy(_wl).normalize(); _e3.copy(X).addScaledVector(_e1, -_e1.x).normalize().negate(); _e2.crossVectors(_e3, _e1);
    _f1.copy(_n); _f3.crossVectors(_pl, _n).normalize().multiplyScalar(-l.sg); _f2.crossVectors(_f3, _f1);
    _Ml.makeBasis(_e1, _e2, _e3); _Mw.makeBasis(_f1, _f2, _f3);
    _ql.setFromRotationMatrix(_Ml); _qw.setFromRotationMatrix(_Mw);
    _qw.multiply(_ql.invert());
    A.parent.getWorldQuaternion(_wq);
    A.quaternion.copy(_wq.invert().multiply(_qw));
    if (l.arm) { l.hinge.set(th || 1e-3); riders(l, true, th); } else l.hinge.set(0, th || 1e-3, HOLD295.ankle * k);
    A.updateMatrixWorld(true);
    return th;
  }
  function palm(l, nx, nz, sx, sz, k) {
    const Hd = l.Hd;
    _f1.set(-sx * HOLD295.palm.in, HOLD295.palm.up, -sz * HOLD295.palm.in).normalize();
    _f3.set(-nx, 0, -nz).addScaledVector(_f1, (nx * _f1.x + nz * _f1.z)).normalize();
    _f2.crossVectors(_f3, _f1);
    _e1.set(0, -1, 0); _e3.set(l.end.x < 0 ? 1 : -1, 0, 0); _e2.crossVectors(_e3, _e1);
    _Ml.makeBasis(_e1, _e2, _e3); _Mw.makeBasis(_f1, _f2, _f3);
    _ql.setFromRotationMatrix(_Ml); _qw.setFromRotationMatrix(_Mw).multiply(_ql.invert());
    l.A.getWorldQuaternion(_wq);
    _qw.premultiply(_wq.invert());
    Hd.quaternion.slerp(_qw, k);
    Hd.updateMatrixWorld(true);
  }
  function off() {
    if (w === 0 && !tree) return;
    for (const l of limbs) { l.hinge.off(); if (l.arm) riders(l, false, 0); }
    w = 0; tree = null; py = NaN;
  }
  const ease = (u) => u * u * (3 - 2 * u);
  return {
    limbs,
    info: () => ({ w: +w.toFixed(2), holds: limbs.map((l) => [+(l.hold.y - hunter.pos.y).toFixed(2), +l.hold.a.toFixed(2)]) }),
    after(dt) {
      const V = hunter.v238, K = V && V.cl;
      const on = !!V && hunter.state === 'vert' && V.phase === 'climb' && K.kind === 'tree' && !!K.c && !!K.c.tree295;
      if (!on && !(w > 0)) return;
      const step = (dt > 0 ? dt : 0);
      if (on) w = Math.min(1, w + step / HOLD295.ease);
      else { off(); return; }
      const t = K.c.tree295, Y = hunter.pos.y, an = Math.atan2(K.nx, K.nz);
      const rx = K.nz, rz = -K.nx;
      hunter.root.updateWorldMatrix(true, false);
      if (step > 0 && fin(py)) { vy += ((Y - py) / step - vy) * 0.5; va += (wrap(an - pa) / step - va) * 0.5; }
      py = Y; pa = an;
      const fresh = tree !== t;
      if (fresh) { vy = 0; va = 0; tree = t; }
      for (let q = 0; q < 4; q++) {
        const l = limbs[q], D = l.d, other = limbs[q ^ 1];
        if (fresh) { l.A.updateWorldMatrix(true, false); l.A.getWorldPosition(_c); l.side = (_c.x - hunter.pos.x) * rx + (_c.z - hunter.pos.z) * rz > 0 ? 1 : -1; }
        trunkAt295(t, Y + (D.y[0] + D.y[1]) / 2, O);
        let turn = clamp(D.turn[0] - (O.ok ? O.r - 0.28 : 0) * 1.2, D.turn[1] * 0.7, D.turn[0] + 0.3);
        if (O.ok && O.r > 0.6) turn = Math.min(turn, Math.asin(Math.min(0.9, D.lat / (O.r + D.off))));
        const wantA = an - l.side * turn;
        if (fresh) { l.hold.y = Y + D.rest[l.side > 0 ? 1 : 0]; l.hold.a = wantA; l.u = 1; }
        const rel = l.hold.y - Y, da = wrap(l.hold.a - wantA);
        if (l.u >= 1 && (other.u >= 1 || rel < D.y[0] - 0.12 || rel > D.y[1] + 0.12)) {
          const up = rel < D.y[0], dn = rel > D.y[1];
          if (up || dn || Math.abs(da) > HOLD295.spread) {
            l.from.y = l.hold.y; l.from.a = l.hold.a; l.u = 0;
            l.relTo = up ? D.y[1] : dn ? D.y[0] : clamp(rel, D.y[0] + 0.05, D.y[1] - 0.05);
            l.aTo = -clamp(va * 0.12, -0.3, 0.3);
          }
        }
        if (l.u < 1) {
          l.u = Math.min(1, l.u + step / D.step);
          const k = ease(l.u);
          l.hold.y = l.from.y + (Y + l.relTo - l.from.y) * k;
          l.hold.a = l.from.a + wrap(wantA - l.aTo - l.from.a) * k;
        }
        const hy = clamp(l.hold.y, Y + D.y[0] - 0.2, Y + D.y[1] + 0.12);
        if (!trunkAt295(t, hy, O).ok) continue;
        const nx = Math.sin(l.hold.a), nz = Math.cos(l.hold.a), R = O.r + D.off + (l.u < 1 ? D.arc * Math.sin(Math.PI * l.u) : 0);
        _c.set(O.x + nx * R, hy - D.back, O.z + nz * R);
        const P = l.arm ? HOLD295.elbow : HOLD295.knee;
        _e1.set(rx * l.side * P[0] + K.nx * P[2], P[1], rz * l.side * P[0] + K.nz * P[2]);
        if (l.arm && torch && l.A === p.ArmL && torch()) continue;
        solve(l, _c, _pole.copy(_e1), w);
        if (l.arm) palm(l, nx, nz, rx * l.side, rz * l.side, w);
      }
    },
    off,
  };
}
const _pole = new THREE.Vector3();
