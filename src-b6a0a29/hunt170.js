import * as THREE from 'three';
import { part345 } from './set345.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft, rollNushiDrops } from './rules.js';
import { traitOf, tallyKill, dryScaleDrops } from './rules.js';
import { questTaken } from './quests.js';
import { NUSHI_BREAK_TELLS, breaksTell, dryAdd, TEMPER203 } from './branch203.js';
import { DRY217 } from './branch203.js';
import { isActive } from './quests.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { float234 } from './fx234.js';
import { WILD165, capsulePush, capsuleClear } from './beast.js';
import { aloft249 } from './limb249.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { ARENA, BOAR_HOMES, valleyDepth, valleyReachNear } from './valley-data.js';
import { NUSHI176 } from './nushi.js';
import { fight223, hudClaim223, hudRelease223 } from './boss223.js';
import { atHome299 } from './home299.js';
export const HUNT170 = {
  roadAhead: 45,
  roadBehind: 20,
  roadUnseen: 58,
  barFar: 45,
  camR: 30,
  boarText: 20,
  boarTextOut: 27,
  roadMove: false,
  roadOff: typeof location !== 'undefined' && new URLSearchParams(location.search).get('road177') === '0',
  beatLetGo: 0.35, beatRate: 2.6,
  beatGrace: 1.2,
  fix190: !(typeof location !== 'undefined' && new URLSearchParams(location.search).get('fix190') === '0'),
  breachGrace: 0.35, walkSpeed: 1.0, walkHold: 0.9, breachLife: 4.5, breachBeat: 2.2, walkMem: 1.0,
  strokeGap: 0.25, breachRate: 3.6,
};
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function createHunt170(d) {
  const { G, cam, camera, hunter, beast, nushi, sfx, particles, LAYOUT, $ } = d;
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), contact = new THREE.Vector3(), sweep = new THREE.Vector3(), ndc = new THREE.Vector3();
  const tally = { fights: 0, t: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, deaths: 0, kills: [], tells: {}, last: null };
  const st = { lastZ: null, dirZ: 0, good: { x: 0, z: 0, ok: false }, killT: -99, clock: 0, wasDead: false, bar: '', lag: 1, stgDisp: null, tiredSaid: false, beat: 0 };
  const campZ = LAYOUT.gateZ - 3;
  WILD165.blockedAt = (x, z) => z > 109 && (valleyDepth(x, z) > 0.22 || !valleyReachNear(x, z, 0));
  const ori = hunter.weapons?.ori;
  if (ori?.mesh && !ori.mesh.getObjectByName('OriBlade') && ori.mesh.name !== 'OriBlade') ori.mesh.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m.map && m.color) m.color.multiply(new THREE.Color(0.55, 0.68, 0.6)); });
  const seen = (p, far) => {
    const dd = camera.position.distanceTo(p);
    if (dd > far) return false;
    ndc.copy(p).project(camera);
    return ndc.z < 1 && Math.abs(ndc.x) < 1.15 && Math.abs(ndc.y) < 1.15;
  };
  function swing(charge, reach, opt = {}) {
    if (!nushi || !nushi.alive || !nushi.root.visible || !nushi.fighting && nushi.state.state !== 'asleep') return false;
    const H = hunter;
    let best = null, bs = 0;
    for (const s of nushi.hurtSpheres()) {
      if (Math.abs(s.c.y - (H.pos.y + 0.9)) > 2.4) continue;
      const dx = s.c.x - H.pos.x, dz = s.c.z - H.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - H.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.35 : 0) + (s.tail ? 0.15 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    if (beast.alive && beast.root.visible && beast.pos.distanceTo(H.pos) + 1 < Math.hypot(nushi.x - H.pos.x, nushi.z - H.pos.z) - 2) return false;
    const w = H.weaponId, lv = d.levelOf(w);
    const tr = traitOf(w);
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head, level: lv }) * nushi.hitMul(best, tr.toughFloor) * (opt.dmgMul ?? 1)));
    const tell203 = nushi.telling;
    const res = nushi.takeHit(dmg, H.pos, best);
    st.dryGot = 0;
    if (!res.killed) {
      const dry = dryAdd(tr, charge), got = dry > 0 ? nushi.addDry(dry) : 0;
      if (got > 0) st.dry203 = (st.dry203 || 0) + got;
      st.dryGot = got > 0 ? got : 0;
      if (breaksTell(tr, charge, tell203, NUSHI_BREAK_TELLS)) { if (!res.staggered) nushi.breakTell(H.pos); res.broke = true; tally.breaks = (tally.breaks || 0) + 1; }
    }
    contact.copy(H.pos).setY(best.c.y).sub(best.c).setY(0);
    if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
    contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    const fwd = H.forward(tmp2);
    sweep.set(-fwd.z, 0, fwd.x);
    if (NUSHI176.on && bladeContact176(best)) {
      if (d.trail?.tip?.length) { H.bladePoints(bA, bB); sweep.copy(bB).sub(d.trail.tip[0]).setY(0); if (sweep.lengthSq() < 1e-6) sweep.set(-fwd.z, 0, fwd.x); sweep.normalize(); }
    }
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0);
    if (NUSHI176.on) { impact176(best, charge, w, res, opt); finishHit(best, dmg, charge, res); return true; }
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) * (best.tail ? 0.7 : 1));
    cam.fovPunch = C.fov + C.fovCharge * charge;
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweep.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed);
    const P = particles, wet = nushi.state.wet > 0.5;
    if (best.tail) {
      sfx.at(contact.x, contact.z).clank?.();
      P.burst('grit', contact, 5 + Math.round(charge * 5), { speed: 3, up: 2.4, spread: 0.6 });
      P.burst('spark', contact, 4 + Math.round(charge * 6), { speed: 3.5, up: 2.5, spread: 0.5 });
      if (charge > 0.3 || Math.random() < 0.3) d.addFloat('硬い', contact.clone().setY(contact.y + 1.1), '');
    } else {
      P.burst('blood', contact, 5 + Math.round(charge * 9), { speed: 4.5 + charge * 2, up: 2.2, spread: 0.45, dir: tmp.copy(sweep).setY(0.5) });
      P.burst('mist', contact, 2 + Math.round(charge * 3), { speed: 1, up: 0.4, spread: 0.4, size: 0.7 });
      P.burst('fleck', contact, 3 + Math.round(charge * 4), { speed: 2.5, up: 2.2, spread: 0.5 });
      if (wet) P.burst('foam', contact, 6 + Math.round(charge * 8), { speed: 3, up: 2.5, spread: 0.7 });
      P.burst('spark', contact, 3 + Math.round(charge * 8), { speed: 3 + charge * 4, up: 2.5, spread: 0.45 });
    }
    if (charge >= 0.5 || res.killed) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, 0xffe2c0);
    }
    H.addBlood?.('hit', 1, { charge, weapon: w });
    finishHit(best, dmg, charge, res);
    return true;
  }
  function finishHit(best, dmg, charge, res) {
    d.addFloat(String(dmg), contact.clone().setY(contact.y + 0.6), float234(charge, best.head));
    if (DRY217.on && st.dryGot > 0 && !res.killed) dryHit217(charge, res.staggered || res.broke);
    if (res.broke && d.broke203) d.broke203(contact, charge, nushi.x, nushi.pos.y + 2.4, nushi.z);
    else if (res.staggered) d.addFloat('怯んだ！', tmp.set(nushi.x, nushi.pos.y + 2.4, nushi.z), 'head');
    tally.hits++; tally.dmg += dmg;
    d.log(`nushi170 hit ${dmg} c=${charge.toFixed(2)} ${best.head ? 'head' : best.tail ? 'tail' : 'body'} hp=${Math.round(nushi.hp)} ${nushi.state.state}`);
    if (res.killed) onKill(res);
  }
  function dryHit217(charge, low) {
    const c = Math.max(0, Math.min(1, Number(charge) || 0)), share = nushi.dryShare;
    particles.burst('steam', contact, 3 + Math.round(c * 4), { speed: 0.7, up: 1.1, spread: 0.45, size: 0.8 + 0.5 * c });
    particles.burst('vapour', contact, 2 + Math.round(c * 2), { speed: 0.5, up: 0.6, spread: 0.6, size: 1.4 });
    sfx.at(contact.x, contact.z).quench?.();
    if (low && share < 0.7) return;
    d.addFloat(share >= 1 ? '乾ききった' : share >= 0.7 ? '乾ききる寸前' : '乾いていく', contact.clone().setY(contact.y + (low ? 1.0 : 1.5)), share >= 1 ? 'head' : '');
  }
  const N176 = { spray: [8, 14], ichor: [6, 10], spark: [6, 12], headK: 1.45, tailStop: 0.75, size: 1.5, rel: { ichor: [5, 9], spray: [4, 8] } };
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3(), right = new THREE.Vector3(), dirV = new THREE.Vector3();
  const rel = { on: false, at: new THREE.Vector3(), dir: new THREE.Vector3(), right: new THREE.Vector3(), side: 1, charge: 0, killed: false, tail: false, wet: true };
  function bladeContact176(best) {
    hunter.bladePoints(bA, bB);
    bA.lerp(bB, 0.35);
    bS.subVectors(bB, bA);
    const l2 = bS.lengthSq();
    if (!(l2 > 1e-8)) return false;
    const u = Math.max(0, Math.min(1, bP.subVectors(best.c, bA).dot(bS) / l2));
    bP.copy(bA).addScaledVector(bS, u).sub(best.c);
    const dl = bP.length();
    if (!(dl > 1e-4) || dl - best.r > 1.2) return false;
    contact.copy(best.c).addScaledVector(bP, Math.min(dl, best.r * 0.85) / dl);
    return Number.isFinite(contact.x + contact.y + contact.z);
  }
  function impact176(best, charge, w, res, opt) {
    const P = particles, c = charge, tail = !!best.tail, head = !!best.head, wet = nushi.state.wet > 0.45;
    if (tail) G.hitstop *= N176.tailStop;
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * c;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + c * C.traumaCharge) * (opt.shake ?? 1) * (tail ? 0.7 : 1));
    cam.fovPunch = C.fov + C.fovCharge * c;
    cam.impact = { k: 1, t: 0, push: C.push * ck * (tail ? 0.7 : 1), kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * c, at: contact.clone(), dir: sweep.clone() };
    G.impact = { k: 1, t: 0, charge: c, kill: !!res.killed };
    sfx.hit(c, c >= 1 || res.killed);
    right.set(Math.cos(cam.yaw + (cam.occSwing || 0)), 0, -Math.sin(cam.yaw + (cam.occSwing || 0)));
    hunter.bladePoints(bA, bB);
    const side = Math.sign(bS.copy(bB).sub(hunter.pos).dot(right)) || 1;
    const fan = (s, u, f) => dirV.copy(right).multiplyScalar(side * s).addScaledVector(sweep, f).setY(u);
    const along = (u, s) => dirV.copy(sweep).multiplyScalar(0.9).addScaledVector(right, side * s).setY(u);
    const n = (r, k = 1) => Math.round((r[0] + r[1] * c) * k);
    if (tail) {
      sfx.at(contact.x, contact.z).clank?.();
      P.burst('spark', contact, n(N176.spark, 1.2), { speed: 4.5 + c * 4, up: 3, spread: 0.4, dir: fan(1, 0.7, 0.2) });
      P.burst('spark', contact, n(N176.spark, 0.5), { speed: 3.5, up: 2.5, spread: 0.45, dir: fan(-0.7, 0.6, 0.1) });
      P.burst('grit', contact, 5 + Math.round(c * 5), { speed: 3, up: 2.4, spread: 0.6, dir: fan(0.6, 0.4, 0.2) });
      if (wet) P.burst('spray', contact, 3 + Math.round(c * 3), { speed: 2.5, up: 2, spread: 0.5 });
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), 0.35 + 0.5 * c, 0xf4f2ff);
      if (traitOf(w).toughFloor > 0) d.addFloat('貫いた', contact.clone().setY(contact.y + 1.1), 'head');
      else if (c > 0.3 || Math.random() < 0.3) d.addFloat('硬い', contact.clone().setY(contact.y + 1.1), '');
    } else {
      const hk = head ? N176.headK : 1;
      if (wet) {
        P.burst('spray', contact, n(N176.spray, hk * 0.65), { speed: 4.5 + c * 2.5, up: 2.8 + c, spread: 0.35, size: N176.size, dir: along(0.6, 0.5) });
        P.burst('spray', contact, n(N176.spray, hk * 0.35), { speed: 3, up: 2.4, spread: 0.6, size: N176.size, dir: fan(0.9, 0.5, 0.2) });
        P.burst('vapour', contact, 1 + Math.round(c * 2), { speed: 0.8, up: 0.4, spread: 0.4, size: 1 + c });
        sfx.at(contact.x, contact.z).splash170?.(0.3 + 0.35 * c * hk);
      } else {
        P.burst('dust', contact, 2 + Math.round(c * 3), { speed: 1.2, up: 0.6, spread: 0.4, size: 0.6 + 0.6 * c, dir: fan(0.6, 0.2, 0.2) });
      }
      P.burst('ichor', contact, n(N176.ichor, hk), { speed: 4 + c * 2, up: 2.2 + c, spread: 0.4, size: N176.size, dir: along(0.55, 0.45) });
      P.burst('fleck', contact, 4 + Math.round(c * 6), { speed: 2.5 + c * 2, up: 2.5, spread: 0.5, dir: fan(1, 0.5, 0.3) });
      if (w !== 'hunter') P.burst('ember', contact, 3, { speed: 1.6, up: 1.6, dir: fan(0.5, 0.3, 0) });
    }
    if (c >= 0.5 || res.killed || (head && c >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + c * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      if (!tail) d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), c, head ? 0xfff0dc : 0xffe2c0);
    }
    if (res.killed) {
      G.hitstop += 0.05; cam.trauma = Math.min(1, cam.trauma + 0.25); cam.fovPunch += 2;
      P.burst('ichor', contact, 14, { speed: 5, up: 3.5, spread: 0.35, dir: along(0.8, 0.35) });
    }
    rel.on = true; rel.at.copy(contact); rel.dir.copy(sweep); rel.right.copy(right); rel.side = side; rel.charge = c; rel.killed = !!res.killed; rel.tail = tail; rel.wet = wet;
  }
  function release176() {
    rel.on = false;
    const c = rel.charge, P = particles;
    sfx.hitRelease?.(c, c >= 1 || rel.killed, IMPACT.sound.release);
    if (!rel.tail) {
      const along = (u, s) => dirV.copy(rel.dir).multiplyScalar(0.9).addScaledVector(rel.right, rel.side * s).setY(u);
      P.burst('ichor', rel.at, Math.round(N176.rel.ichor[0] + N176.rel.ichor[1] * c), { speed: 5 + 3 * c, up: 1.2 + c, spread: 0.22, size: N176.size, dir: along(0.35, 0.15) });
      if (rel.wet) P.burst('spray', rel.at, Math.round(N176.rel.spray[0] + N176.rel.spray[1] * c), { speed: 4 + 2 * c, up: 1.6, spread: 0.3, size: N176.size, dir: along(0.45, 0.2) });
    }
    G.hitRelease = rel.killed ? 0 : IMPACT.stop.release;
  }
  function onKill(res) {
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    st.killT = st.clock;
    tally.kills.push({ t: +tally.t.toFixed(1), hits: tally.hits, dmg: tally.dmg, taken: tally.taken, hitsTaken: tally.hitsTaken, deaths: tally.deaths, weapon: hunter.weaponId, tired: !!(res && res.tired), wentTired: !!nushi.wentTired, dry203: +(st.dry203 || 0).toFixed(1), breaks: tally.breaks || 0 });
    tally.last = tally.kills[tally.kills.length - 1];
    st.dry203 = 0;
    setTimeout(() => { d.banner('討伐', '淵ヌシを仕留めた', 1.9); $('banner').classList.add('kill'); }, 700);
    d.log('nushi170 killed ' + JSON.stringify(tally.last));
    const info = { tired: !!(res && res.tired) };
    st.dryScale203 = dryScaleDrops({ tired: !!nushi.wentTired, tiredKill: info.tired, taken: questTaken(G.quests, 'rv.elder.dry') });
    tallyKill(G.tally, 'nushi', info);
    d.onKill?.('nushi', info);
  }
  const DROP176 = { clear: 2.0, front: 3.0, back: 4.4 };
  function clearOfBody(to, e) {
    const fx = Math.sin(e.facing), fz = Math.cos(e.facing);
    if (!Number.isFinite(fx + fz)) return;
    const ax = e.x + fx * DROP176.front, az = e.z + fz * DROP176.front, bx = e.x - fx * DROP176.back, bz = e.z - fz * DROP176.back;
    const sx = bx - ax, sz = bz - az, l2 = sx * sx + sz * sz;
    const u = Math.max(0, Math.min(1, ((to.x - ax) * sx + (to.z - az) * sz) / l2));
    const px = ax + sx * u, pz = az + sz * u;
    let ox = to.x - px, oz = to.z - pz, ol = Math.hypot(ox, oz);
    if (ol >= DROP176.clear) return;
    if (ol < 1e-3) { ox = fz; oz = -fx; ol = 1; }
    to.x = px + ox / ol * DROP176.clear; to.z = pz + oz / ol * DROP176.clear;
    if (valleyDepth(to.x, to.z) > 0.03 && valleyDepth(px - ox / ol * DROP176.clear, pz - oz / ol * DROP176.clear) <= 0.03) { to.x = px - ox / ol * DROP176.clear; to.z = pz - oz / ol * DROP176.clear; }
  }
  function placeDrops(e) {
    const first = !G.owned.includes('ori') && !(G.inv.nushiFang > 0) && !G.loot.some((l) => l.id === 'nushiFang');
    const ids = rollNushiDrops(first ? 1 : 2);
    for (let i = 0, n = st.dryScale203 | 0; i < n; i++) ids.push('dryScale');
    st.dryScale203 = 0;
    const base = Math.atan2(hunter.pos.x - e.x, hunter.pos.z - e.z);
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * 0.55 + (Math.random() - 0.5) * 0.2, r = 3.1 + Math.random() * 0.8;
      const to = new THREE.Vector3(e.x + Math.sin(a) * r, 0, e.z + Math.cos(a) * r);
      const gx = (i - (ids.length - 1) / 2) * 1.7, gz = 258 + (i % 2) * 1.2;
      for (let k = 0; k < 60 && valleyDepth(to.x, to.z) > 0.03; k++) { const dx = gx - to.x, dz = gz - to.z, dl = Math.hypot(dx, dz) || 1; if (dl < 0.3) break; to.x += dx / dl * 0.5; to.z += dz / dl * 0.5; }
      if (NUSHI176.on) clearOfBody(to, e);
      d.resolveLootSpot(to);
      if (NUSHI176.on) clearOfBody(to, e);
      to.y = heightAt(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(e.x, nushi.pos.y + 1.4, e.z), to, -i * 0.12, false);
    });
    d.saveGame('nushi170 drops');
    d.log('nushi170 drops ' + ids.join(','));
  }
  function update(dt) {
    st.clock += dt;
    if (rel.on && !(G.hitstop > 0)) release176();
    if (nushi) {
      if (st.beat > 0) {
        st.beat -= dt;
        let turned, yield190 = false, rate190 = HUNT170.beatRate;
        if (HUNT170.fix190) {
          const acc = cam.turnAcc || 0, dAcc = acc - (Number.isFinite(st.lastAcc190) ? st.lastAcc190 : acc);
          st.lastAcc190 = acc;
          const walking = hunter.state === 'move' && hunter.speed >= HUNT170.walkSpeed;
          if (walking) st.walkAt190 = st.clock;
          const steering = walking || (Number.isFinite(st.walkAt190) && st.clock - st.walkAt190 < HUNT170.walkMem);
          const ref = Number.isFinite(st.breachAt190) ? st.breachAt190 : NUSHI176.on ? NaN : (Number.isFinite(st.beatAt) ? st.beatAt + HUNT170.beatGrace - HUNT170.breachGrace : NaN);
          const sinceB = Number.isFinite(ref) ? st.clock - ref : -1;
          const turning = dAcc > 0 && dAcc < 1;
          if (turning) {
            if (!(st.clock - (Number.isFinite(st.turnAt190) ? st.turnAt190 : -99) < HUNT170.strokeGap)) st.strokeSteer190 = steering;
            st.turnAt190 = st.clock;
          }
          const inStroke = st.clock - (Number.isFinite(st.turnAt190) ? st.turnAt190 : -99) < HUNT170.strokeGap;
          yield190 = inStroke && !!st.strokeSteer190;
          if (sinceB >= HUNT170.breachGrace && turning && !yield190) st.turn190 = (st.turn190 || 0) + dAcc;
          if ((walking || yield190) && sinceB < HUNT170.breachLife) st.beat = Math.max(st.beat, HUNT170.walkHold);
          rate190 = sinceB >= 0 ? HUNT170.breachRate : HUNT170.beatRate;
          turned = Number.isFinite(st.turn190) ? st.turn190 : 0;
        } else {
          if (st.clock - (Number.isFinite(st.beatAt) ? st.beatAt : -99) < HUNT170.beatGrace) st.beatAcc = cam.turnAcc || 0;
          turned = (cam.turnAcc || 0) - (Number.isFinite(st.beatAcc) ? st.beatAcc : (cam.turnAcc || 0));
        }
        if (turned > HUNT170.beatLetGo) { st.beat = 0; st.beatOk = false; d.log('nushi185 beat let go: the player turned ' + turned.toFixed(2)); }
        else if (dt > 0 && !cam.lock && !yield190) {
          const want = Math.atan2(hunter.pos.x - nushi.x, hunter.pos.z - nushi.z), e = wrap(want - cam.yaw - (cam.occSwing || 0));
          const r = rate190 * dt;
          if (Number.isFinite(e)) { cam.yaw += Math.max(-r, Math.min(r, e * Math.min(1, dt * 4))); }
        }
      }
      const was = nushi.fighting;
      const evs = nushi.update(dt, hunter);
      if (nushi.fighting) { tally.t += dt; if (!was) tally.fights++; }
      for (const e of evs) {
        if (e.type === 'hitPlayer') {
          sfx.chargeStop?.(); sfx.hurt();
          G.hitstop = 0.09; G.hitShake = 0.001;
          cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.8 : 0.5));
          $('vignette').style.opacity = 1;
          d.addFloat('-' + e.dmg, hunter.pos.clone().setY(hunter.pos.y + 2), 'ouch');
          particles.burst(e.kind === 'spit' ? 'foam' : 'dust', tmp.copy(hunter.pos).setY(hunter.pos.y + (e.kind === 'spit' ? 1.2 : 0.3)), 10, { speed: 3, up: 2 });
          if (e.heavy && hunter.knock) { hunter.knock.multiplyScalar(1.3); hunter.knock.x += e.dx * 2.5; hunter.knock.z += e.dz * 2.5; d.shock?.spawn(tmp.set(hunter.pos.x, heightAt(hunter.pos.x, hunter.pos.z) + 0.15, hunter.pos.z), 1, 0x9a9488); }
          tally.taken += e.dmg; tally.hitsTaken++; tally.tells['hit_' + e.kind] = (tally.tells['hit_' + e.kind] || 0) + 1;
          d.log(`nushi170 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
        } else if (e.type === 'tell') { tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1; }
        else if (e.type === 'roar') { cam.trauma = Math.max(cam.trauma, 0.4); cam.fovPunch = 2; }
        else if (e.type === 'breach') { cam.trauma = Math.max(cam.trauma, 0.45); cam.fovPunch = 3; if (st.beatOk !== false) { if (!(st.beat > 0)) st.beatAcc = cam.turnAcc || 0; st.beat = Math.max(st.beat, HUNT170.fix190 ? HUNT170.breachBeat : 1.6); } st.breachAt190 = st.clock; st.turn190 = 0; d.log('nushi176 breach ' + e.x.toFixed(1) + ',' + e.z.toFixed(1)); }
        else if (e.type === 'wake') { d.banner('淵ヌシ', '淵の主が水から上がってくる', 2.4); st.beat = 3.4; st.beatOk = true; st.beatAcc = cam.turnAcc || 0; st.beatAt = st.clock; st.breachAt190 = NaN; st.turn190 = 0; st.walkAt190 = NaN; st.turnAt190 = NaN; st.strokeSteer190 = false; st.lastAcc190 = cam.turnAcc || 0; d.log('nushi170 wakes'); }
        else if (e.type === 'tired') { d.addFloat('乾いて動きが鈍った！', tmp.set(nushi.x, nushi.pos.y + 2.4, nushi.z), 'head'); }
        else if (e.type === 'retreat') { d.addFloat('淵へ逃げた', tmp.set(nushi.x, nushi.pos.y + 2.4, nushi.z), ''); }
        else if (e.type === 'fell') { cam.trauma = Math.min(1, cam.trauma + 0.35); const cr = d.critters?.(); if (cr && cr.calmYoung) cr.calmYoung(); }
        else if (e.type === 'drops') placeDrops(e);
      }
      if (hunter.state === 'dead' && !st.wasDead && nushi.fighting) tally.deaths++;
      st.wasDead = hunter.state === 'dead';
      const crB = d.critters?.();
      if (crB && crB.boss) crB.boss(nushi.fighting, nushi.x, nushi.z, nushi.state.state);
      const cp = nushi.capsule();
      if (cp) {
        if (capsuleClear(hunter.pos, 0.38, cp) < 0 && hunter.state !== 'dead' && !aloft249(hunter.pos)) {
          const ox = hunter.pos.x, oz = hunter.pos.z;
          capsulePush(hunter.pos, 0.38, cp, { maxStep: 7 * dt });
          for (const c of d.colliders) {
            if (Math.abs(c.x - hunter.pos.x) > 3 || Math.abs(c.z - hunter.pos.z) > 3) continue;
            const cx = hunter.pos.x - c.x, cz = hunter.pos.z - c.z, cd = Math.hypot(cx, cz), m = c.r + 0.38;
            if (cd < m && cd > 1e-4) { hunter.pos.x = c.x + cx / cd * m; hunter.pos.z = c.z + cz / cd * m; }
          }
          if (!Number.isFinite(hunter.pos.x + hunter.pos.z)) { hunter.pos.x = ox; hunter.pos.z = oz; }
          if (hunter.state !== 'swim' && !airHold239(hunter)) hunter.pos.y = heightAt(hunter.pos.x, hunter.pos.z);
        }
        const cr = d.critters?.();
        if (cr && cr.list) for (const c of cr.list) if (c.alive && Math.abs(c.x - nushi.x) < 5 && Math.abs(c.z - nushi.z) < 5 && capsuleClear(c, 0.45, cp) < 0) capsulePush(c, 0.45, cp, {});
      }
      if (hunter.state === 'dead') st.died = true;
      else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
        if (st.died) { st.died = false; st.keepCamp = true; if (nushi.dead || nushi.state.state !== 'asleep') nushi.reset(true); d.log('nushi170 back asleep, wounds kept: hp ' + Math.round(nushi.hp)); }
        else if (!st.keepCamp && (nushi.dead || nushi.state.state !== 'asleep' || nushi.state.keep > 0)) { nushi.reset(true, true); d.log('nushi170 reset for the next outing'); }
      } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.keepCamp = false;
    }
    brawl190();
    roadBoar(dt);
  }
  const BUSY190 = new Set(['charging', 'skid', 'gore', 'sweep', 'kick', 'scoop', 'feint98', 'rage', 'sweepRecover']);
  function brawl190() {
    const cr = d.critters?.();
    if (!cr || !cr.brawl) return;
    const bs = beast.state || '';
    const on = !!(beast.alive && beast.root.visible && hunter.state !== 'dead' && (beast.noticed || beast.awareness === 'engaged') && Math.hypot(beast.pos.x - hunter.pos.x, beast.pos.z - hunter.pos.z) < 18);
    cr.brawl(on, beast.pos.x, beast.pos.z, on && (bs.endsWith('Tell') || BUSY190.has(bs)));
  }
  function roadBoar(dt) {
    const H = hunter.pos;
    if (st.lastZ != null && dt > 0) st.dirZ += ((H.z - st.lastZ) / dt - st.dirZ) * Math.min(1, dt * 0.8);
    st.lastZ = H.z;
    if (!Number.isFinite(st.dirZ)) st.dirZ = 0;
    if (atHome299(H.x, H.z, campZ) && beast.home) beast.home.custom = false;
    if (!beast.alive || !beast.root.visible) { st.good.ok = false; return; }
    const bp = beast.pos;
    if (bp.z > 110) {
      if (st.good.ok && (!valleyReachNear(bp.x, bp.z, 0.6) || valleyDepth(bp.x, bp.z) > 0.55)) { bp.x = st.good.x; bp.z = st.good.z; bp.y = heightAt(bp.x, bp.z); }
      else { st.good.x = bp.x; st.good.z = bp.z; st.good.ok = true; }
    } else { st.good.x = bp.x; st.good.z = bp.z; st.good.ok = true; }
    if (!HUNT170.roadMove) return;
    if (!WILD165.on || beast.noticed || beast.hp < beast.maxHp || beast.state === 'flee' || !beast.home) return;
    if (beast.awareness !== 'calm' || Math.abs(st.dirZ) < 0.4) return;
    const dir = Math.sign(st.dirZ), hm = beast.home;
    if ((hm.z - H.z) * dir > -HUNT170.roadBehind || (bp.z - H.z) * dir > -HUNT170.roadBehind) return;
    let pick = null, pa = 1e9;
    for (const h of BOAR_HOMES) {
      const ahead = (h.centre[1] - H.z) * dir;
      if (ahead >= HUNT170.roadAhead && ahead < pa) { pick = h; pa = ahead; }
    }
    if (!pick || Math.hypot(pick.centre[0] - hm.x, pick.centre[1] - hm.z) < 1) return;
    tmp.set(pick.centre[0], heightAt(pick.centre[0], pick.centre[1]) + 0.6, pick.centre[1]);
    if (seen(bp, HUNT170.roadUnseen) || seen(tmp, HUNT170.roadUnseen)) return;
    beast.setHome(pick.centre[0], pick.centre[1], pick.radius, { place: true, heading: Math.random() * 6.283 });
    st.good.ok = false;
    d.log(`hunt170 boar moved ahead to (${pick.centre[0]}, ${pick.centre[1]}) r ${pick.radius}`);
  }
  function startOuting(wantTrunks) {
    st.road = false;
    if (!WILD165.on || !beast.alive || G.kills < 1 || wantTrunks || HUNT170.roadOff) return null;
    const h = BOAR_HOMES.find((b) => b.road);
    if (!h) return null;
    beast.setHome(h.centre[0], h.centre[1], h.radius, { place: true, heading: Math.PI * (0.6 + Math.random() * 0.8) });
    st.road = true; st.good.ok = false;
    d.log(`road177 outing boar in the vale (${h.centre[0]}, ${h.centre[1]}) r ${h.radius}`);
    return 'road';
  }
  const homeV = new THREE.Vector3();
  function boarHome() { return beast.home && beast.home.custom ? homeV.set(beast.home.x, 0, beast.home.z) : null; }
  function bossHud(dt) {
    const el = $('boss'), nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const nd = nushi ? Math.hypot(nushi.x - hunter.pos.x, nushi.z - hunter.pos.z) : 1e9;
    const own = nushi && nd < HUNT170.barFar && (nushi.fighting || (nushi.dead && st.clock - st.killT < 3));
    fight223('nushi', !!(nushi && nushi.fighting));
    if (st.bar === 'nushi' && !own) { st.bar = ''; if (hudRelease223('nushi', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } }
    if (own && hudClaim223('nushi', el)) {
      if (st.bar !== 'nushi') { st.bar = 'nushi'; nameEl.textContent = nushi.name; st.lag = nushi.hp / nushi.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
      const b = nushi.alive ? nushi.hp / nushi.maxHp : 0;
      st.lag = b >= st.lag ? b : Math.max(b, st.lag - dt * 0.3);
      el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`;
      el.querySelector('.lag').style.transform = `scaleX(${st.lag.toFixed(4)})`;
      el.style.display = 'block';
      return;
    }
    if (WILD165.on && beast.alive && beast.awareness !== 'engaged') el.style.display = 'none';
  }
  const objNushi = { text: '', target: null };
  const homeAt = new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ - 4);
  function objective(lootLeft) {
    const H = hunter.pos;
    if (nushi && nushi.fighting && Math.hypot(nushi.x - H.x, nushi.z - H.z) < 40) {
      const s = nushi.state.state;
      objNushi.text = nushi.tired ? '淵ヌシを倒す<br><small style="letter-spacing:0">肌が乾いて動けない。今のうちに頭を斬れ</small>'
        : nushi.inPool ? '淵ヌシを倒す<br><small style="letter-spacing:0">淵に戻って傷を癒している。水鉄砲をかわし、浜へ上がるのを待つ</small>'
          : s === 'surface' || s === 'emerge' ? '淵ヌシを倒す<br><small style="letter-spacing:0">砂利浜で迎え撃つ。乾いた砂利の上に長くいると弱る</small>'
            : DRY217.on && nushi.alive && nushi.hp < nushi.maxHp * DRY217.hintBelow && G.quests && isActive(G.quests, 'rv.elder.dry')
              ? (hunter.weaponId === 'gouka' ? '淵ヌシを倒す<br><small style="letter-spacing:0">劫火で乾かし、倒れて動けなくなってからとどめを</small>'
                : '淵ヌシを倒す<br><small style="letter-spacing:0">水から離して乾かし、倒れて動けなくなってからとどめを</small>')
            : '淵ヌシを倒す<br><small style="letter-spacing:0">大口＝噛みつき、尾が上がる＝尾払い、喉が膨らむ＝呑み込み。頭が弱点</small>';
      return objNushi;
    }
    if (lootLeft && nushi && nushi.dead) {
      for (const l of G.loot) if (!l.picked && (l.id === 'nushiHide' || l.id === 'nushiFang' || l.id === 'dryScale') && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 30) return { text: '淵ヌシの素材を拾う<br><small style="letter-spacing:0">アイコンをクリックで剥ぎ取り／ F。淵ノ子が噛みついてきたら先に斬る</small>', target: null, label: '素材' };
    }
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 14) { lootNear = true; break; }
    if (!lootNear && canCraft(G.inv, 'ori', G.owned) && atHome299(H.x, H.z, campZ)) return { text: '拠点の鍛冶台で淵牙鉈「澱」を打つ<br><small style="letter-spacing:0">淵ヌシの牙と皮、蒼鉄鉱がそろった</small>', target: LAYOUT.anvil, label: '鍛冶台' };
    if (!lootNear && nushi && nushi.dead && H.z > campZ) return { text: '拠点へ持ち帰る<br><small style="letter-spacing:0">淵ヌシの素材を背負って、来た道を拠点へ</small>', target: homeAt, label: '拠点' };
    st.boarNear = WILD165.on && G.huntActive && beast.alive && beast.root.visible && hunter.state !== 'dead' && beast.pos.distanceTo(H) < (st.boarNear ? HUNT170.boarTextOut : HUNT170.boarText) && Math.abs(beast.pos.y - H.y) < 4;
    if (st.boarNear && !beast.noticed) {
      const a = beast.awareness;
      const bn = beast.tempered ? TEMPER203.name : BEAST.name;
      if (a === 'alert') return { text: `${bn}が警戒している<br><small style="letter-spacing:0">止まるか下がれば落ち着く。さらに近づけば襲ってくる</small>`, target: null };
      if (a === 'returning') return { text: `${bn}は縄張りへ戻っていく<br><small style="letter-spacing:0">このまま先へ進んでもよい</small>`, target: null };
      return { text: `${bn}の縄張り<br><small style="letter-spacing:0">距離を取れば通り過ぎられる。狩るなら気づかれる前に近づいて斬る</small>`, target: null };
    }
    return null;
  }
  function mood(m) {
    if (!nushi || hunter.state === 'dead') return m;
    if (nushi.fighting && Math.hypot(nushi.x - hunter.pos.x, nushi.z - hunter.pos.z) < HUNT170.barFar) return nushi.telling ? 'tell' : 'combat';
    if (nushi.dead && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!nushi || !nushi.fighting || hunter.state === 'dead') return null;
    return Math.hypot(nushi.x - hunter.pos.x, nushi.z - hunter.pos.z) < HUNT170.camR ? nushi.pos : null;
  }
  const aimP = new THREE.Vector3();
  function aim() {
    if (!nushi || !nushi.fighting || nushi.inPool) return null;
    const s = nushi.hurtSpheres(), hd = s[2];
    if (!hd) return null;
    const far = Math.hypot(hd.c.x - hunter.pos.x, hd.c.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3;
    return part345(far ? null : aimP.copy(hd.c), s, hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
  }
  const api = { T: HUNT170, swing, update, bossHud, objective, mood, camTarget, aim, tally, startOuting, boarHome, boarNear: () => !!st.boarNear,
    info: () => ({ nushi: nushi ? nushi.info() : null, tally, road: { dirZ: +st.dirZ.toFixed(2), home: beast.home ? [beast.home.x, beast.home.z, beast.home.r] : null, awareness: beast.awareness, outing: !!st.road } }) };
  if (typeof window !== 'undefined') window.__hunt170 = api;
  return api;
}
