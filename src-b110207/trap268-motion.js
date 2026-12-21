import * as THREE from 'three';
import { Beast, GAIT, GAIT95, WOUNDS, DEATH, DEATH53, BEAST139, BEAST150, MANE66, FUR70 } from './beast.js';
import { heightAt } from './world.js';
import { TRAP268, legW268 } from './trap268-data.js';
const LEGS = ['LegFL', 'LegFR', 'LegBL', 'LegBR'];
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth01 = (v) => { const u = clamp01(v); return u * u * (3 - 2 * u); };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const sm = (a, b, x) => smooth01((x - a) / (b - a));
export function youngMotion268(young, beast, d) {
  if (!young || !beast || !beast.gaitGeo) return null;
  const p = young.parts;
  for (const n of ['Body', 'Head', 'LegFL', 'LegFR', 'LegBL', 'LegBR', 'Tail']) {
    const r = beast.p[n] && beast.p[n].userData.rest;
    if (!p[n] || !r) return null;
    p[n].userData.rest = { pos: r.pos.clone(), rot: r.rot.clone() };
  }
  const V4 = () => new THREE.Vector4();
  const WU = { uWoundN: { value: 0 }, uWP: { value: Array.from({ length: WOUNDS.max }, V4) }, uWD: { value: Array.from({ length: WOUNDS.max }, V4) }, uWN: { value: Array.from({ length: WOUNDS.max }, V4) } };
  const FU = { uFl64P: { value: new THREE.Vector4(0, -100, 0, 9) }, uFl64A: { value: V4() } };
  const face = new THREE.Vector4(1, 1, 0, 0), M66 = new THREE.Vector4(1, 0, 0, 1);
  const OWN = { ...WU, ...FU, uFace59: { value: face }, uM66: { value: M66 }, uS106N: { value: 0 } };
  const furMesh = new Map();
  for (const [, c] of young.fur) furMesh.set(c.material, { mesh: c, u: { value: V4() } });
  let swapped = 0;
  for (const c of young.mats) {
    const ob = c.onBeforeCompile, k0 = c.customProgramCacheKey;
    if (typeof ob !== 'function') continue;
    const fm = furMesh.get(c);
    if (k0 === THREE.Material.prototype.customProgramCacheKey) { const s = ob.toString(); c.customProgramCacheKey = () => s; }
    c.onBeforeCompile = function (shader, r) {
      ob.call(this, shader, r);
      for (const k in OWN) if (k in shader.uniforms) { shader.uniforms[k] = OWN[k]; swapped++; }
      if (fm && 'uW66' in shader.uniforms) shader.uniforms.uW66 = fm.u;
    };
  }
  const k = young.root.scale.x / beast.root.scale.x;
  const G0 = beast.gaitGeo, legs = {};
  for (const n of LEGS) { const L = G0.legs[n]; legs[n] = { h: L.h.clone(), s0: L.s0.clone(), len: L.len * k, side: L.side, fore: L.fore }; }
  const srcOf = new Map(young.pairs.map(([s, c]) => [s, c]));
  const woundMeshes = [], woundOff = new Map();
  for (const s of beast.woundMeshes || []) { const c = srcOf.get(s); if (c) { woundMeshes.push(c); woundOff.set(c, (beast.woundOff.get(s) || new THREE.Vector3()).clone()); } }
  const matCopy = (arr) => (arr || []).map((m) => young.matOf.get(m)).filter(Boolean);
  const spines = matCopy(beast.spines), eyes = matCopy(beast.eyes);
  const hideMats = [];
  for (const c of woundMeshes) for (const m of [c.material].flat()) if (m && !spines.includes(m) && !eyes.includes(m) && !hideMats.includes(m)) hideMats.push(m);
  for (const m of hideMats) if (!m.emissive) m.emissive = new THREE.Color();
  const m = Object.create(Beast.prototype);
  Object.assign(m, {
    root: young.root, p, gaitGeo: { legs, L: G0.L * k, hindZ: G0.hindZ * k }, pos: new THREE.Vector3(), facing: 0, t: 0, state: 'walk', alive: true,
    fx: { particles: d.particles || { burst() {} }, scars: null }, warn: { visible: false }, feet: null, gVel: new THREE.Vector3(), gPrev: null, gPrevF: null,
    gPhase: 0, gHz: 0, gYawV: 0, gSpeedT: 0, standT: 0, bobV: 0, bobY: 0, gRoll: 0, gRollV: 0, gStepT: 0, gFurrowT: 0, g95Drop: 0, g95VaultY: 0, g95VaultP: 0, g95VM: undefined,
    t54Slack: 0, t110Sp: 0, gaitDbg: null, fl64: null, fl64Last: null, flinchDir: 1, d53: null, react: null,
    wounds: [], woundMeshes, woundOff, spines, eyes, ray: new THREE.Raycaster(), limpLeg: null, hp: 1, maxHp: 1,
    fl64U: FU, woundU: WU, h150: null, tk150: null,
  });
  const S = { flash: 0, eyeShut: 0, life: 1, raise: 0, furT: 0, hurtK: 0, deadT: 0, kind: 'side', fell: false, headHit: false, twitchN: 0, breaths: 0, fallK: 0, lurch: new THREE.Vector3(), rage: 0, legsOn: 0, slide: 0 };
  const ev = [], snd = { hoofStep: (v) => d.sfx?.at(m.pos.x, m.pos.z).hoofStep?.(v * TRAP268.step.sound), hoofPound: (v) => d.sfx?.at(m.pos.x, m.pos.z).hoofPound?.(v * TRAP268.step.sound) };
  const ctx = { sfx: snd, colliders: [] };
  const legW = { LegFL: 1, LegFR: 1, LegBL: 1, LegBR: 1 }, offs = { LegFL: 0, LegFR: 0, LegBL: 0, LegBR: 0 };
  const P = { duty: 0, reach: 0, gw: 0, ww: 0, tw: 0, moving: false, Tst: 1, offs, lift: 0, heavy: 0, dust: 0, sound: 0, lk: 0, limpLeg: null };
  const furW = new THREE.Vector3(), inv = new THREE.Matrix4(), dl = new THREE.Vector3(), fvel = new THREE.Vector3(), fprev = new THREE.Vector3(), facc = new THREE.Vector3(), fv = new THREE.Vector3(), fa = new THREE.Vector3();
  let fFirst = true;
  const is70 = young.fur.map(([s]) => /^Fur70_/.test(s.name)), has70 = is70.some(Boolean);
  const rest = (o) => o.userData.rest;
  function pre() {
    for (const n of ['Head', 'Tail', ...LEGS]) { const o = p[n], r = rest(o); o.rotation.copy(r.rot); }
  }
  function update(dt, Bo, hpK, rage) {
    if (!(dt > 0)) return;
    const st = Bo.state, dead = st === 'dead';
    m.pos.set(Bo.x, Bo.y, Bo.z); m.facing = Bo.facing; m.t += dt;
    m.state = st === 'charge' ? 'charging' : st === 'gore' ? 'gore' : st;
    m.alive = !dead;
    if (m.gPrev) {
      const dx = m.pos.x - m.gPrev.x, dz = m.pos.z - m.gPrev.z;
      if (Math.hypot(dx, dz) > 3) m.feet = null;
      else { const kk = 1 - Math.exp(-14 * dt); m.gVel.x += (dx / dt - m.gVel.x) * kk; m.gVel.z += (dz / dt - m.gVel.z) * kk; }
    } else m.gPrev = new THREE.Vector3();
    m.gPrev.copy(m.pos);
    if (dead) m.gVel.set(0, 0, 0);
    if (m.gPrevF !== null && m.alive) { const dp = wrap(m.facing - m.gPrevF); if (Math.abs(dp) < 1) m.gYawV += (dp / dt - m.gYawV) * (1 - Math.exp(-GAIT95.yawRate * dt)); } else m.gYawV = 0;
    m.gPrevF = m.facing;
    const GA = GAIT, gs = m.alive ? Math.hypot(m.gVel.x, m.gVel.z) : 0, Lw = m.gaitGeo.L;
    const ww = 1 - smooth01((gs - GA.walkTo[0]) / (GA.walkTo[1] - GA.walkTo[0])), gw = smooth01((gs - GA.gallopFrom[0]) / (GA.gallopFrom[1] - GA.gallopFrom[0])), tw = Math.max(0, 1 - ww - gw);
    const gmix = (key) => GA.walk[key] * ww + GA.trot[key] * tw + GA.gallop[key] * gw, gArr = (a) => a[0] * ww + a[1] * tw + a[2] * gw;
    let gsT = gs;
    if (GAIT95.on && m.feet && m.alive && Math.abs(m.gYawV) > 1e-3) {
      let mx = 0;
      for (const n of LEGS) { const F = m.feet[n]; if (F.w <= 0 || F.fresh) continue; const ox = F.neutral.x - m.pos.x, oz = F.neutral.z - m.pos.z; mx = Math.max(mx, Math.hypot(m.gVel.x + oz * m.gYawV, m.gVel.z - ox * m.gYawV)); }
      gsT = Math.max(gs, mx * GAIT95.turnFoot);
    }
    m.gSpeedT = gsT;
    const duty = gmix('duty'), reach = gmix('reach'), moving = gsT > GA.moveMin;
    m.gHz = moving ? Math.min(gmix('fMax'), Math.max(gmix('fMin') * clamp01(gsT / 0.6), gsT * duty / (2 * Lw * Math.sin(reach)))) : 0;
    m.gPhase = (m.gPhase + m.gHz * dt) % 1000;
    for (const n of LEGS) offs[n] = GA.walk.off[n] * ww + GA.trot.off[n] * tw + GA.gallop.off[n] * gw;
    m.hp = fin(hpK, 1);
    S.hurtK += ((m.hurt ? 1 : 0) - S.hurtK) * (1 - Math.exp(-2 * dt));
    P.duty = duty; P.reach = reach; P.gw = gw; P.ww = ww; P.tw = tw; P.moving = moving; P.Tst = m.gHz > 0 ? duty / m.gHz : 1;
    P.lift = gmix('lift'); P.heavy = gmix('heavy'); P.dust = gArr(GA.dust); P.sound = gArr(GA.sound); P.lk = S.hurtK * WOUNDS.limp; P.limpLeg = m.limpLeg || 'LegBL';
    for (const n of LEGS) legW[n] = legW268(st, n);
    if (!m.feet) {
      m.feet = {};
      for (const n of LEGS) m.feet[n] = { w: legW[n], planted: true, fresh: true, anchor: new THREE.Vector3(), from: new THREE.Vector3(), target: new THREE.Vector3(), hoof: new THREE.Vector3(), neutral: new THREE.Vector3(), t: 0, T: 0.3, stanceT: 0, shuffle: false, th: 0, sy: 1, cyc: -1 };
    }
    let wm = 0;
    for (const n of LEGS) {
      const F = m.feet[n];
      F.w += (legW[n] - F.w) * (1 - Math.exp(-GA.wRate * dt));
      if (legW[n] === 0 && F.w < 0.03) F.w = 0;
      const o = p[n], r = rest(o);
      o.rotation.x = r.rot.x + (o.rotation.x - r.rot.x) * (1 - F.w);
      wm += F.w / 4;
    }
    S.legsOn = wm;
    if (!m.fl64) m.fl64 = m.fl64Fresh();
    m.stepFlinch64(dt);
    const FC = m.fl64.ch;
    let rHY = 0, rHR = 0, rHP = 0, rRoll = 0, rShift = 0, rYaw = 0, rLift = 0;
    const RX = m.react;
    if (RX && m.alive) {
      RX.t += dt;
      const e = RX.t < 0.04 ? RX.t / 0.04 : Math.pow(Math.max(0, 1 - (RX.t - 0.04) / Math.max(RX.len - 0.04, 1e-3)), 2), R = WOUNDS.react[RX.kind] || {};
      if (RX.kind === 'head') { rHY = RX.hs * R.yaw * e; rHR = RX.hs * R.roll * e; rHP = RX.down * R.pitch * e; }
      else if (RX.kind === 'flank') { rRoll = R.roll * m.flinchDir * e; rShift = -R.shift * m.flinchDir * e; rYaw = -R.yaw * m.flinchDir * RX.along * e; rLift = -R.sink * e; rHY = -0.4 * R.yaw * m.flinchDir * e; }
      else if (RX.kind === 'rear') { const hop = Math.sin(Math.PI * clamp01(RX.t / RX.len)); rHP = R.pitch * hop * 0.5; rLift = R.hop * hop; rYaw = R.yaw * m.flinchDir * e; }
      if (RX.t >= RX.len) m.react = null;
    }
    let gRollT = 0, nStance = 0;
    for (const n of LEGS) { const F = m.feet[n], GL = m.gaitGeo.legs[n]; if (F.planted || F.w <= 0) nStance++; else gRollT -= GL.side * (GL.fore ? 1 : 0.5) * Math.sin(Math.PI * clamp01(F.t / F.T)) * F.w; }
    gRollT *= gmix('roll');
    { const sdt = Math.min(dt, 0.05), bobT = GA.flight * gw * (nStance === 0 ? 1 : 0);
      m.bobV += (-GA.bobW * GA.bobW * (m.bobY - bobT) - 2 * GA.bobZeta * GA.bobW * m.bobV) * sdt; m.bobY += m.bobV * sdt;
      m.gRollV += (-GA.rollW * GA.rollW * (m.gRoll - gRollT) - 2 * GA.rollZeta * GA.rollW * m.gRollV) * sdt; m.gRoll += m.gRollV * sdt;
      if (!m.alive) { m.bobY = m.bobV = m.gRoll = m.gRollV = 0; } }
    const B = p.Body, Br = rest(B), H = p.Head;
    if (!dead) {
      B.position.set(Br.pos.x + FC.sx.x + rShift + wm * m.gRoll * GA.swayShift, Br.pos.y + wm * m.bobY - FC.sink.x + rLift - wm * m.g95Drop / Math.max(1e-3, young.root.scale.y), Br.pos.z);
      B.rotation.set(Br.rot.x + wm * m.g95VaultP, Br.rot.y + FC.yaw.x + rYaw, Br.rot.z + FC.roll.x + rRoll + wm * m.gRoll);
      H.rotation.x += FC.hp.x + rHP; H.rotation.y += FC.hy.x + rHY; H.rotation.z += FC.hr.x + rHR;
    } else death(dt);
    young.root.updateMatrixWorld(true);
    ev.length = 0;
    m.solveGait(dt, st === 'charge' ? 'charge268' : m.state, ctx, ev, P);
    if (BEAST139.on) m.ground150(m.state, dead && !!m.d53);
    if (m.wounds.length) { for (const w of m.wounds) w.age += dt; m.writeWounds(); }
    S.flash = Math.max(0, S.flash - dt * TRAP268.flash.fade);
    if (S.flash > 0 || S.flashOn) { S.flashOn = S.flash > 0; for (const h of hideMats) { h.emissive.setRGB(S.flash, S.flash * 0.7, S.flash * 0.5); h.emissiveIntensity = S.flash * TRAP268.flash.gain; } }
    S.rage += ((rage && !dead ? 1 : 0) - S.rage) * (1 - Math.exp(-3 * dt));
    face.set(1, dead ? 1 - S.eyeShut : 1, S.rage, 0);
    fur(dt, dead);
  }
  function fur(dt, dead) {
    const T = MANE66;
    S.furT += dt;
    S.raise += ((dead ? -T.deadLie : S.rage * T.rageRaise) - S.raise) * (1 - Math.exp(-(dead ? 1.5 : T.raiseRate) * dt));
    S.life += ((dead ? 0 : 1) - S.life) * (1 - Math.exp(-(dead ? 0.8 : 4) * dt));
    M66.set(S.life, S.raise, S.furT, 1);
    const use70 = !!FUR70.on && has70;
    for (let i = 0; i < young.fur.length; i++) { const c = young.fur[i][1], on = !!MANE66.on && S.furOn !== false && (is70[i] ? use70 : !use70); if (c.visible !== on) c.visible = on; }
    const pp = young.root.getWorldPosition(fv);
    if (fFirst) { fprev.copy(pp); fFirst = false; }
    const v = dl.subVectors(pp, fprev).divideScalar(dt); if (v.lengthSq() > 400) v.set(0, 0, 0);
    fprev.copy(pp);
    const kk = 1 - Math.exp(-8 * dt);
    facc.lerp(fa.copy(v).sub(fvel).divideScalar(dt).clampLength(0, 40), kk); fvel.lerp(v, kk);
    let gust = 0;
    try { const W = typeof window !== 'undefined' && window.__wind56; if (W && W.at) gust = W.at(pp.x, pp.z) || 0; else if (W) gust = W.gust || 0; } catch { gust = 0; }
    const wd = T.windDir, wl = Math.hypot(wd[0], wd[1]) || 1;
    furW.set(wd[0] / wl, 0, wd[1] / wl).multiplyScalar(gust * T.wind * S.life).addScaledVector(fvel, -T.trail).addScaledVector(facc, -T.accel);
    furW.y = Math.min(furW.y, 0.1); furW.clampLength(0, T.swayMax);
    const len = furW.length();
    for (const fm of furMesh.values()) {
      const par = fm.mesh.parent; if (!par || !fm.mesh.visible) continue;
      if (len < 1e-5) { fm.u.value.set(0, 0, 0, 0); continue; }
      inv.copy(par.matrixWorld).invert();
      dl.copy(furW).transformDirection(inv).multiplyScalar(len);
      fm.u.value.set(dl.x, dl.y, dl.z, 0);
    }
  }
  function death(dt) {
    const D = DEATH, P5 = DEATH53, t = (S.deadT += dt), fd = m.flinchDir || 1;
    if (t < D.stumble) {
      const s = 1 - t / D.stumble;
      S.slide += s * s * dt;
    }
    const fW = S.kind === 'front' ? [0.12, 0.45] : S.kind === 'rear' ? [0.4, 0.75] : D.buckle, hW = S.kind === 'rear' ? [0.15, 0.5] : P5.hindDrop;
    const frontK = sm(fW[0], fW[1], t), hindK = sm(hW[0], hW[1], t), from = 1 - sm(0, 0.18, t);
    const staggerK = Math.sin(Math.PI * clamp01(t / (D.fall[0] + 0.1))), ft = clamp01((t - D.fall[0]) / (D.fall[1] - D.fall[0])), fallK = ft * ft;
    S.fallK = fallK; if (m.d53) m.d53.fallK = fallK;
    const after = t - D.fall[1], bounce = after > 0 ? D.bounce * Math.exp(-7 * after) * Math.sin(after * 16) : 0;
    let heave = 0;
    for (let i = 0; i < P5.breaths.length; i++) { const a = after - P5.breaths[i], len = P5.breathLen[i] || 1; if (a <= 0 || a >= len) continue; const u = a / len; heave = P5.breathLift * (1 - 0.22 * i) * (u < 0.35 ? smooth01(u / 0.35) : 1 - smooth01((u - 0.35) / 0.65)); }
    if (S.breaths < P5.breaths.length && after >= P5.breaths[S.breaths] + 0.35 * (P5.breathLen[S.breaths] || 1)) { S.breaths++; d.sfx?.at(m.pos.x, m.pos.z).deathBreath?.(1 - (S.breaths - 1) / P5.breaths.length); }
    const legAdd = [0, 0, 0, 0];
    P5.twitches.forEach((w, i) => {
      const a = after - w[0]; if (a <= 0 || a >= w[3]) return;
      const u = a / w[3]; legAdd[w[1]] += w[2] * Math.sin(Math.PI * Math.sqrt(u)) * Math.exp(-1.5 * u);
      if (i >= S.twitchN) { S.twitchN = i + 1; if (i === 0) d.sfx?.at(m.pos.x, m.pos.z).hoofScrape?.(); }
    });
    const B = p.Body, Br = rest(B), d0 = S.d0 || { roll: 0, pitch: 0 };
    const fp = P5.frontPitch * (S.kind === 'front' ? 1.4 : 1), hm = S.kind === 'rear' ? 0.7 : 0.9;
    const N150 = BEAST139.on, rollD = N150 ? BEAST150.roll : D.roll, dropD = N150 ? BEAST150.drop : D.drop;
    B.position.set(Br.pos.x, Br.pos.y - (D.kneelDrop * frontK + P5.hindSink * hindK) * (1 - fallK) - dropD * fallK + Math.abs(bounce) * 0.25 + heave, Br.pos.z);
    B.rotation.set(Br.rot.x + d0.pitch * from + (fp * frontK - fp * hm * hindK) * (1 - 0.65 * fallK), Br.rot.y, Br.rot.z + d0.roll * from + (D.lean * staggerK * (1 - fallK) + rollD * fallK - bounce - heave * 0.8) * fd);
    const fold = D.kneel * frontK * (1 - 0.45 * fallK), hind = -D.brace * staggerK * (1 - hindK) * (1 - fallK) - P5.hindFold * hindK * (1 - 0.5 * fallK);
    const dl4 = [fold + legAdd[0], fold * 0.85 + legAdd[1], hind + legAdd[2], hind * 0.9 + legAdd[3]];
    LEGS.forEach((n, i) => { const o = p[n]; o.rotation.x = rest(o).rot.x + dl4[i]; });
    const hk0 = clamp01((t - (D.fall[1] - 0.06)) / (P5.headHit + 0.06)), hk = hk0 * hk0, ah = after - P5.headHit, hb = ah > 0 ? Math.exp(-8 * ah) * Math.sin(ah * 20) : 0;
    const H = p.Head, Hr = rest(H);
    H.rotation.set(Hr.rot.x + (N150 ? BEAST150.headTuck : 0.3) * fallK + 0.5 * frontK * (1 - fallK), Hr.rot.y + (-(N150 ? BEAST150.headDown : P5.headDown) * hk + P5.headLag * Math.sin(Math.PI * ft) * (1 - hk) + P5.headBounce * hb) * fd, Hr.rot.z);
    const T = p.Tail, lk = smooth01(t / 0.6);
    T.rotation.x = rest(T).rot.x * (1 - lk) + P5.tailDroop * lk;
    if (!S.fell && t >= D.fall[1]) { S.fell = true; d.sfx?.at(m.pos.x, m.pos.z).bodyFall?.(0.8); const sd = Math.cos(m.facing), cd = -Math.sin(m.facing); d.particles?.burst('dust', fv.set(m.pos.x - sd * 0.45 * fd, m.pos.y + 0.1, m.pos.z - cd * 0.45 * fd), 12, { speed: 2.2, up: 1.1, spread: 1 }); }
    if (ah >= 0 && !S.headHit) { S.headHit = true; d.sfx?.at(m.pos.x, m.pos.z).bodyFall?.(0.3); }
    S.eyeShut = sm(P5.eyeClose[0], P5.eyeClose[1], after);
  }
  const at = new THREE.Vector3(), fromV = new THREE.Vector3(), blade = new THREE.Vector3();
  function hit(dmg, charge, killed, from, facing, weapon) {
    if (!m.alive) return null;
    const cy = m.pos.y + TRAP268.cut.y;
    at.set(m.pos.x, cy, m.pos.z); fromV.set(fin(from.x), cy, fin(from.z));
    blade.set(Math.cos(facing), 0, -Math.sin(facing));
    S.flash = 1;
    m.flinchDir = Math.sign(wrap(Math.atan2(fromV.x - m.pos.x, fromV.z - m.pos.z) - m.facing)) || 1;
    young.root.updateMatrixWorld(true);
    const h = { at: at.clone(), blade: blade.clone(), charge: clamp01(charge), weapon: WOUNDS.size[weapon] ? weapon : 'hunter' };
    let zone = null;
    for (const c of woundMeshes) delete c.raycast;
    const J = WOUNDS.jitter, j0 = J[0], j1 = J[1];
    J[0] = j0 * k; J[1] = j1 * k;
    try { zone = m.addWound({ ...h, from: fromV.clone() }); } catch (e) { console.warn('[trap268] wound', e); }
    finally { J[0] = j0; J[1] = j1; for (const c of woundMeshes) c.raycast = noRay; }
    zone = zone || 'flank';
    if (!killed) {
      try { m.startReact(zone, h.blade); m.startFlinch64(dmg, fromV, h, zone); } catch (e) { console.warn('[trap268] flinch', e); }
    } else {
      m.killFlinch64(h);
      const rel = wrap(Math.atan2(fromV.x - m.pos.x, fromV.z - m.pos.z) - m.facing);
      S.kind = Math.abs(rel) < DEATH53.frontArc ? 'front' : Math.abs(rel) > Math.PI - DEATH53.rearArc ? 'rear' : 'side';
      S.d0 = { roll: p.Body.rotation.z - rest(p.Body).rot.z, pitch: p.Body.rotation.x - rest(p.Body).rot.x };
      S.lurch.set(m.pos.x - fromV.x, 0, m.pos.z - fromV.z); if (S.lurch.lengthSq() < 1e-6) S.lurch.set(Math.sin(m.facing), 0, Math.cos(m.facing));
      S.lurch.normalize().multiplyScalar(DEATH.carry * 1.3 * k);
      S.deadT = 0; S.fell = false; S.headHit = false; S.twitchN = 0; S.breaths = 0; S.slide = 0;
      m.d53 = { fallK: 0 }; m.t = 0; m.alive = false;
    }
    return zone;
  }
  const noRay = () => {};
  function lurch(dt, out) {
    out.x = 0; out.z = 0;
    if (m.alive || !(S.deadT < DEATH.stumble)) return out;
    const s = 1 - S.deadT / DEATH.stumble; out.x = S.lurch.x * s * s * dt; out.z = S.lurch.z * s * s * dt;
    return out;
  }
  function reset() {
    m.wounds.length = 0; m.writeWounds(); m.limpLeg = null; m.hp = 1; m.fl64 = null; m.react = null; m.d53 = null; m.alive = true; m.feet = null; m.gPrev = null; m.gPrevF = null;
    FU.uFl64A.value.x = 0; FU.uFl64P.value.w = 9; S.flash = 0; S.flashOn = true; S.eyeShut = 0; S.life = 1; S.raise = 0; S.rage = 0; S.deadT = 0; S.hurtK = 0; fFirst = true;
    face.set(1, 1, 0, 0);
  }
  const info = () => ({ swapped, wounds: m.wounds.length, own: WU.uWoundN.value, limp: m.limpLeg, legs: +S.legsOn.toFixed(2), gHz: +m.gHz.toFixed(2), speed: +m.gSpeedT.toFixed(2),
    feet: m.feet ? LEGS.map((n) => (m.feet[n].planted ? 1 : 0)).join('') : '', fl64: m.fl64Last ? { amp: m.fl64Last.amp, heavy: m.fl64Last.heavy } : null, ripple: +FU.uFl64A.value.x.toFixed(4),
    dead: m.alive ? null : { t: +S.deadT.toFixed(2), kind: S.kind, fallK: +S.fallK.toFixed(2), eyes: +S.eyeShut.toFixed(2) }, life: +S.life.toFixed(2), slide: +S.slide.toFixed(3) });
  return { pre, update, hit, reset, info, lurch, m, S, set furOn(v) { S.furOn = v; }, get furOn() { return S.furOn !== false; } };
}
