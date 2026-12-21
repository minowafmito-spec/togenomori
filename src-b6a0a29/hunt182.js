import * as THREE from 'three';
import { part345 } from './set345.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft, rollHihiDrops, silverManeDrops, tallyKill, traitOf } from './rules.js';
import { variantDue } from './quests.js';
import { SLASH, IMPACT, KILL, impactStop } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { ALOFT249 } from './limb249.js';
import { FIX252, ROPE252 } from './fix252.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { valleyDepth, valleyReachNear } from './valley-data.js';
import { HIHI214 } from './hihi.js';
import { REVISIT234, RAIN234, rainManes234 } from './revisit234-data.js';
import { REVISIT235 } from './revisit235-data.js';
import { REVISIT257 } from './revisit257-data.js';
import { bladeMul258 } from './revisit258-data.js';
import { fight223, hudClaim223, hudRelease223, camPick223 } from './boss223.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { atHome299 } from './home299.js';
const GLANCE214 = { weak: '浅い！溜めが足りない', early: 'まだ岩が上がっていない', side: '正面から斬れ', part: '胸を狙え' };
const CAM214 = { beatRate: 5.5, onScreen: 0.8 };
export const LIFT216 = { on: typeof location === 'undefined' || !/[?&]lift216=0/.test(location.search), near: 3.2, far: 4.4 };
export const HUNT182 = {
  barFar: 40,
  camR: 28,
  objR: 40,
  watchR: 22,
  beatLetGo: 0.35, beatRate: 2.6, beatGrace: 1.2, beatLen: 2.2,
  lens: { pad: 0.5, top: 2.7 },
  push: { rate: 6, maxDy: 0.45 },
  drop: { r: [2.5, 3.3], spread: 0.6, clear: 2.0, front: 1.3, back: 1.4, shelfDy: 0.45 },
  silver: { pick: 0.5, pickR: 32, bannerS: 2.6 },
};
const nn = (x) => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const HIHI_ICONS = {
  hihiPelt: '<svg viewBox="0 0 40 40"><path d="M6 21 Q9 9 20 11 Q32 9 35 20 Q32 31 20 30 Q8 32 6 21 Z" fill="#8a8478" stroke="#2a2722" stroke-width="2"/><path d="M11 15 L13 24 M16 12 L17 27 M21 12 L21 28 M26 12 L25 27 M30 15 L28 25" stroke="#c9c2b4" stroke-width="1.3" fill="none"/><path d="M9 20 L6 23 M34 19 L37 22 M20 30 L19 34" stroke="#5f594f" stroke-width="1.6"/></svg>',
  hihiFang: '<svg viewBox="0 0 40 40"><path d="M14 6 Q22 5 26 7 Q27 22 19 35 Q17 36 17 33 Q20 20 14 6 Z" fill="#e8dcc0" stroke="#4a4232" stroke-width="2"/><path d="M15 7 Q23 9 25 8" stroke="#9a8a6a" stroke-width="1.4" fill="none"/></svg>',
  hihiBrow: '<svg viewBox="0 0 40 40"><path d="M5 22 Q8 10 20 9 Q32 10 35 22 Q31 27 26 25 Q20 23 14 25 Q9 27 5 22 Z" fill="#cfc3a8" stroke="#3e3626" stroke-width="2"/><path d="M19 10 L21 15 L17 19 L21 24" stroke="#3e3626" stroke-width="1.6" fill="none"/><circle cx="12" cy="18" r="2" fill="#8a7d62"/><circle cx="28" cy="18" r="2" fill="#8a7d62"/></svg>',
};
export function createHunt182(d) {
  const { G, cam, camera, hunter, beast, hihi, sfx, particles, LAYOUT, $ } = d;
  if (!hihi) return null;
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), contact = new THREE.Vector3(), sweep = new THREE.Vector3();
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), scrP = new THREE.Vector3();
  const tally = { fights: 0, t: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, deaths: 0, interrupts: 0, wobbles: 0, totters: 0, liftCuts: 0, backHits: 0, swats: 0, kills: [], tells: {}, hitsBy: {}, giveUps: 0, ford: { throws: 0, harmless: 0, hits: 0 }, last: null };
  const KILL_KEYS = ['fightT', 'hits', 'dmg', 'taken', 'hitsTaken', 'deaths', 'liftCuts', 'wobbles', 'totters', 'backHits'];
  const killBase = {};
  for (const n of KILL_KEYS) killBase[n] = 0;
  const st = { clock: 0, killT: -99, bar: '', lag: 1, stgDisp: null, beat: 0, beatAcc: 0, beatAt: -99, beatOk: false, wasDead: false, died: false, keepCamp: false, campDone: true, push: null, fightAt: 0, lastWatch: false,
    pickT: 0, silverShown: false };
  tally.breaks = 0; tally.pierces = 0; tally.silverKills = 0;
  tally.muds = 0; tally.mudHits = 0; tally.mudDowns = 0;
  const mud257 = { el: null, t: 0, op: 0 };
  if (REVISIT257.on && typeof document !== 'undefined') {
    const el = document.createElement('div');
    el.id = 'mud257';
    el.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;z-index:5;'
      + 'background:radial-gradient(ellipse 22% 18% at 18% 30%,rgba(52,36,20,0.92),rgba(52,36,20,0.6) 55%,rgba(52,36,20,0) 72%),'
      + 'radial-gradient(ellipse 15% 20% at 74% 22%,rgba(60,42,24,0.9),rgba(60,42,24,0.5) 50%,rgba(60,42,24,0) 70%),'
      + 'radial-gradient(ellipse 26% 14% at 62% 78%,rgba(46,32,18,0.9),rgba(46,32,18,0.55) 55%,rgba(46,32,18,0) 74%),'
      + 'radial-gradient(ellipse 10% 9% at 40% 58%,rgba(58,40,22,0.85),rgba(58,40,22,0) 70%),'
      + 'radial-gradient(ellipse 8% 11% at 88% 60%,rgba(50,35,20,0.85),rgba(50,35,20,0) 70%),'
      + 'radial-gradient(ellipse 60% 55% at 50% 50%,rgba(40,28,16,0) 55%,rgba(40,28,16,0.55) 100%);';
    document.body.appendChild(el);
    mud257.el = el;
  }
  const campZ = LAYOUT.gateZ - 3;
  const lensCap = { opt: { lateral: true, side: 1 }, pushes: 0 };
  const sepOpt = { maxStep: 0.2 };
  function bladeContact(best) {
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
  function swing(charge, reach, opt = {}) {
    if (!hihi.alive || !hihi.root.visible) return false;
    const H = hunter;
    if (Math.hypot(hihi.x - H.pos.x, hihi.z - H.pos.z) > reach + 4) return false;
    const lifting = hihi.state.state === 'liftTell';
    let best = null, bs = 0;
    for (const s of hihi.hurtSpheres()) {
      if (Math.abs(s.c.y - (H.pos.y + 0.9)) > 2.4) continue;
      const dx = s.c.x - H.pos.x, dz = s.c.z - H.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - H.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) {
        const score = dd - (s.head ? 0.35 : 0) - (lifting && (s.chest || s.head) ? 0.5 : 0) + (s.arm ? 0.2 : 0);
        if (!best || score < bs) { best = s; bs = score; }
      }
    }
    if (!best) return false;
    if (beast.alive && beast.root.visible && beast.pos.distanceTo(H.pos) + 1 < Math.hypot(hihi.x - H.pos.x, hihi.z - H.pos.z) - 2) return false;
    const w = H.weaponId, lv = d.levelOf(w);
    const back = hihi.isBack(H.pos) && !best.head;
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: best.head, level: lv }) * hihi.hitMul(best, H.pos) * (opt.dmgMul ?? 1)
      * bladeMul258(w, false, !!hihi.open258, REVISIT234.rainNow)));
    const res = hihi.takeHit(dmg, H.pos, best, charge, w);
    const dealt = Number.isFinite(res.dmg) ? res.dmg : dmg;
    if (!bladeContact(best)) {
      contact.copy(H.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const fwd = H.forward(tmp2);
    sweep.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (res.killed ? SLASH.hitstop.killAdd : 0) + (res.interrupted ? 0.07 : 0);
    if (back) G.hitstop *= 0.8;
    if (res.swat && !res.pierced) G.hitstop *= 0.6;
    if (res.broke) G.hitstop += 0.06;
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) * (back ? 0.75 : 1) + (res.interrupted ? 0.35 : res.broke ? 0.3 : 0));
    cam.fovPunch = C.fov + C.fovCharge * charge + (res.interrupted ? 2 : res.broke ? 1.6 : 0);
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweep.clone() };
    G.impact = { k: 1, t: 0, charge, kill: !!res.killed };
    sfx.hit(charge, charge >= 1 || res.killed || !!res.interrupted || !!res.broke);
    const P = particles;
    if (back) {
      P.burst('hair', contact, 6 + Math.round(charge * 8), { speed: 2.6, up: 2.2, spread: 0.6, dir: tmp.copy(sweep).setY(0.6) });
      P.burst('dust', contact, 1 + Math.round(charge * 2), { speed: 1, up: 0.5, spread: 0.4, size: 0.6 + 0.5 * charge });
      P.burst('blood', contact, 2 + Math.round(charge * 3), { speed: 3.5, up: 2, spread: 0.4, dir: tmp.copy(sweep).setY(0.5) });
      if (charge > 0.3 || Math.random() < 0.3) d.addFloat('毛が厚い', tmp.copy(contact).setY(contact.y + 1.0), '');
      tally.backHits++;
    } else {
      P.burst('blood', contact, 5 + Math.round(charge * 9), { speed: 4.5 + charge * 2, up: 2.2, spread: 0.45, dir: tmp.copy(sweep).setY(0.5) });
      P.burst('mist', contact, 2 + Math.round(charge * 3), { speed: 1, up: 0.4, spread: 0.4, size: 0.7 });
      P.burst('hair', contact, 3 + Math.round(charge * 5), { speed: 2.5, up: 2.2, spread: 0.5 });
      P.burst('fleck', contact, 2 + Math.round(charge * 3), { speed: 2.5, up: 2.2, spread: 0.5 });
    }
    if (charge >= 0.5 || res.killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    H.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dealt), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head));
    if (res.swat) { tally.swats++; d.addFloat(res.pierced ? '腕ごと貫いた' : '腕で払われた', tmp.set(hihi.x, hihi.pos.y + 2.5, hihi.z), res.pierced ? 'head' : ''); }
    if (res.pierced) tally.pierces++;
    if (res.liftCut) tally.liftCuts++;
    if (res.interrupted) {
      tally.interrupts++;
      hihi.headPoint(tmp);
      d.addFloat(String(hihi.T.lift.selfDmg), tmp2.copy(tmp).setY(tmp.y + 0.9), 'big');
      d.addFloat('岩を頭に落とした！', tmp2.copy(tmp).setY(tmp.y + 1.6), 'head');
      d.shock?.spawn(tmp, 1.1, 0xffd9a0);
    } else if (res.liftMiss && GLANCE214[res.liftMiss]) {
      tally.glances = (tally.glances || 0) + 1;
      P.burst('fleck', contact, 8, { speed: 4, up: 2.5, spread: 0.7 });
      sfx.clank?.();
      d.addFloat(GLANCE214[res.liftMiss], tmp.set(hihi.x, hihi.pos.y + 3.1, hihi.z), '');
      if (res.wobbled) tally.wobbles++;
    } else if (res.wobbled) { tally.wobbles++; d.addFloat('ぐらついた', tmp.set(hihi.x, hihi.pos.y + 2.9, hihi.z), ''); }
    else if (res.tottered) d.addFloat('よろめいた', tmp.set(hihi.x, hihi.pos.y + 2.9, hihi.z), '');
    if (res.tottered) tally.totters++;
    if (res.broke) {
      tally.breaks++;
      d.addFloat('予兆を砕いた！', tmp.set(hihi.x, hihi.pos.y + 2.6, hihi.z), 'head');
      d.shock?.spawn(contact, 0.9 + charge * 0.4, 0xff8a3a);
    } else if (res.staggered) d.addFloat('怯んだ！', tmp.set(hihi.x, hihi.pos.y + 2.4, hihi.z), 'head');
    fx233Hit('hihi', contact, sweep, charge, (best.head || res.interrupted ? 1 : 0) | (res.killed ? 2 : 0) | (res.interrupted || res.broke || res.staggered ? 4 : 0) | (back || (res.swat && !res.pierced) ? 8 : 0));
    tally.hits++; tally.dmg += dealt + (res.interrupted ? hihi.T.lift.selfDmg : 0);
    d.log(`hihi180 hit ${dealt} c=${charge.toFixed(2)} ${best.part}${back ? ' back' : ''} hp=${Math.round(hihi.hp)} ${hihi.state.state}${res.interrupted ? ' INTERRUPTED' : res.broke ? ' BROKE' : res.wobbled ? ' wobble' : res.liftCut ? ' liftcut' : res.liftMiss ? ' glance:' + res.liftMiss : res.swat ? (res.pierced ? ' pierced' : ' swat') : ''}`);
    if (res.killed) onKill();
    return true;
  }
  function onKill() {
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    st.killT = st.clock;
    const k = {};
    for (const n of KILL_KEYS) { k[n] = +(tally[n] - killBase[n]).toFixed(1); killBase[n] = tally[n]; }
    const silver = !!hihi.silver, interrupts = nn(hihi.state.interrupts);
    tally.kills.push({ ...k, t: k.fightT, interrupts, weapon: hunter.weaponId, silver });
    tally.last = tally.kills[tally.kills.length - 1];
    if (silver) tally.silverKills++;
    const name = hihi.name;
    setTimeout(() => { d.banner('討伐', name + 'を仕留めた', 1.9); $('banner').classList.add('kill'); }, 700);
    const info = { silver, interrupts };
    if (REVISIT234.on && REVISIT234.rainNow === 1) info.rain234 = true;
    try { d.onKill?.('hihi', info); } catch (e) { console.warn('[hunt182] onKill', e); }
    try { if (G.tally) tallyKill(G.tally, 'hihi', info); } catch (e) { console.warn('[hunt182] tally', e); }
    d.log('hihi180 killed ' + JSON.stringify(tally.last));
  }
  const D = HUNT182.drop;
  const onShelf = (x, z) => Math.abs(heightAt(x, z) - hihi.shelfY) < D.shelfDy && valleyReachNear(x, z, 0) && valleyDepth(x, z) <= 0.02;
  function clearOfBody(to, e) {
    const fx = Math.sin(e.facing), fz = Math.cos(e.facing);
    if (!Number.isFinite(fx + fz)) return;
    const ax = e.x + fx * D.front, az = e.z + fz * D.front, bx = e.x - fx * D.back, bz = e.z - fz * D.back;
    const sx = bx - ax, sz = bz - az, l2 = sx * sx + sz * sz;
    const u = Math.max(0, Math.min(1, ((to.x - ax) * sx + (to.z - az) * sz) / l2));
    const px = ax + sx * u, pz = az + sz * u;
    let ox = to.x - px, oz = to.z - pz, ol = Math.hypot(ox, oz);
    if (ol >= D.clear) return;
    if (ol < 1e-3) { ox = fz; oz = -fx; ol = 1; }
    to.x = px + ox / ol * D.clear; to.z = pz + oz / ol * D.clear;
  }
  function toShelf(to) {
    const [cx, cz] = hihi.T.lair.c;
    for (let k = 0; k < 30 && !onShelf(to.x, to.z); k++) { to.x += (cx - to.x) * 0.12; to.z += (cz - to.z) * 0.12; }
  }
  function placeDrops(e) {
    const first = !G.owned.includes('tsubute') && !(G.inv.hihiFang > 0) && !G.loot.some((l) => l.id === 'hihiFang');
    const ids = rollHihiDrops(first, e.interrupts || 0);
    for (let i = silverManeDrops({ silver: !!e.silver, interrupts: e.interrupts }); i > 0; i--) ids.push('silverMane');
    if (REVISIT234.on) for (let i = rainManes234({ rain234: REVISIT234.rainNow === 1 }); i > 0; i--) ids.push('rainMane234');
    const base = Math.atan2(hunter.pos.x - e.x, hunter.pos.z - e.z);
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2, r = D.r[0] + Math.random() * (D.r[1] - D.r[0]);
      const to = new THREE.Vector3(e.x + Math.sin(a) * r, 0, e.z + Math.cos(a) * r);
      clearOfBody(to, e); toShelf(to);
      d.resolveLootSpot(to);
      toShelf(to); clearOfBody(to, e);
      if (!onShelf(to.x, to.z)) toShelf(to);
      to.y = heightAt(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(e.x, hihi.pos.y + 1.3, e.z), to, -i * 0.12, false);
    });
    d.saveGame('hihi180 drops');
    d.log('hihi180 drops ' + ids.join(','));
  }
  function pickVariant() {
    if (!hihi.setSilver || !hihi.alive || hihi.fighting || hihi.state.mode !== 'calm' || !(hihi.hp >= hihi.maxHp)) return;
    if (Math.hypot(hihi.x - hunter.pos.x, hihi.z - hunter.pos.z) < HUNT182.silver.pickR) return;
    const want = variantDue(G.quests, 'silver', nn(G.tally && G.tally.hihi) + 1);
    if (want !== hihi.silver && hihi.setSilver(want)) {
      st.silverShown = false;
      d.log('hihi180 ' + (want ? '銀鬣の大狒々 this outing (hp ' + hihi.maxHp + ')' : 'the plain 大狒々 this outing'));
    }
  }
  function update(dt) {
    st.clock += dt;
    if (!(st.pickT > 0)) { st.pickT = HUNT182.silver.pick; pickVariant(); } else st.pickT -= dt;
    if (st.beat > 0) {
      st.beat -= dt;
      if (st.clock - st.beatAt < HUNT182.beatGrace) st.beatAcc = cam.turnAcc || 0;
      const turned = (cam.turnAcc || 0) - (Number.isFinite(st.beatAcc) ? st.beatAcc : (cam.turnAcc || 0));
      if (turned > HUNT182.beatLetGo) { st.beat = 0; d.log('hihi180 beat let go: the player turned ' + turned.toFixed(2)); }
      else if (dt > 0 && !cam.lock) {
        const want = Math.atan2(hunter.pos.x - hihi.x, hunter.pos.z - hihi.z), e = wrap(want - cam.yaw - (cam.occSwing || 0));
        const r = (HIHI214.on ? CAM214.beatRate : HUNT182.beatRate) * dt;
        if (Number.isFinite(e)) cam.yaw += Math.max(-r, Math.min(r, e * Math.min(1, dt * 4)));
      }
    }
    if (HIHI214.on && hihi.state.state === 'threat' && hihi.lockPoint(scrP)) {
      scrP.project(camera);
      hihi.offScreen = !(scrP.z < 1 && Math.abs(scrP.x) < CAM214.onScreen && Math.abs(scrP.y) < CAM214.onScreen);
    }
    const was = hihi.fighting;
    const evs = hihi.update(dt, hunter);
    if (hihi.fighting) { tally.fightT += dt; if (!was) { tally.fights++; st.fightAt = st.clock; } }
    for (const e of evs) {
      if (e.type === 'hitPlayer') {
        sfx.chargeStop?.(); sfx.hurt();
        G.hitstop = 0.09; G.hitShake = 0.001;
        cam.trauma = Math.min(1, cam.trauma + (e.heavy ? 0.8 : 0.5));
        $('vignette').style.opacity = 1;
        d.addFloat('-' + e.dmg, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
        particles.burst(e.kind === 'rock' ? 'grit' : e.kind === 'mud' ? 'mud' : 'dust', tmp.copy(hunter.pos).setY(hunter.pos.y + (e.kind === 'mud' ? 1.4 : 0.4)), e.kind === 'mud' ? 18 : 10, { speed: 3, up: 2 });
        if (e.heavy && hunter.knock) { hunter.knock.multiplyScalar(1.15); d.shock?.spawn(tmp.set(hunter.pos.x, heightAt(hunter.pos.x, hunter.pos.z) + 0.15, hunter.pos.z), 1, 0x9a9488); }
        tally.taken += e.dmg; tally.hitsTaken++; tally.hitsBy[e.kind] = (tally.hitsBy[e.kind] || 0) + 1;
        if (hihi.state.mode === 'ford') tally.ford.hits++;
        d.log(`hihi180 ${e.kind} hit the hunter ${e.dmg} hp=${hunter.hp}`);
      } else if (e.type === 'tell') tally.tells[e.kind] = (tally.tells[e.kind] || 0) + 1;
      else if (e.type === 'engage') {
        if (hihi.silver) { d.banner(hihi.name, '銀の鬣を逆立て、はじめから怒っている。予兆は短い', 2.6); st.silverShown = true; }
        else if (REVISIT234.on && REVISIT234.rainNow === 1) d.banner(RAIN234.name, REVISIT257.on ? '雨の岩棚で泥をかき寄せて投げつけてくる。投げた後と、かわした跳びかかりの後は濡れ岩に倒れる' : REVISIT235.on ? '濡れた岩で足元が危うい。跳びかかりをかわせば滑って倒れる' : '濡れた鬣が重く垂れている。雨のうちに倒せば雨鬣が取れる', 2.6);
        else d.banner('大狒々', e.why === 'struck' ? '岩棚の主が怒って立ち上がる' : '岩棚の主が胸を叩く', 2.4);
        st.beat = HUNT182.beatLen; st.beatAt = st.clock; st.beatAcc = cam.turnAcc || 0;
        d.log('hihi180 engages (' + e.why + ')');
      } else if (e.type === 'roar') { cam.trauma = Math.max(cam.trauma, 0.35); cam.fovPunch = Math.max(cam.fovPunch || 0, 2); }
      else if (e.type === 'slam' || e.type === 'landing') { cam.trauma = Math.min(1, cam.trauma + (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 8 ? 0.35 : 0.12)); d.shock?.spawn(tmp.set(e.x, heightAt(e.x, e.z) + 0.1, e.z), e.type === 'landing' ? 1.6 : 1.3, 0x9a9488); }
      else if (e.type === 'land') { if (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 6) cam.trauma = Math.min(1, cam.trauma + 0.15); }
      else if (e.type === 'throw') { if (hihi.state.mode === 'ford') { if (e.harmless) tally.ford.harmless++; else tally.ford.throws++; } d.log(`hihi180 throw to ${e.x.toFixed(1)},${e.z.toFixed(1)}${e.harmless ? ' (warning)' : ''}`); }
      else if (e.type === 'push') st.push = { dx: e.dx, dz: e.dz, left: e.m };
      else if (e.type === 'giveup') { tally.giveUps++; d.addFloat('大狒々は岩棚へ戻った', tmp.set(hihi.x, hihi.pos.y + 2.6, hihi.z), ''); d.log('hihi180 gives up, hp kept ' + Math.round(hihi.hp)); }
      else if (e.type === 'half') d.log('hihi180 half');
      else if (e.type === 'ford' || e.type === 'warn') {
        d.log(e.type === 'ford' ? 'hihi180 to the rim over the ford' : 'hihi180 watches the walker');
        if (hihi.silver && !st.silverShown) {
          st.silverShown = true;
          d.banner(hihi.name, e.type === 'ford' ? '背の毛が銀に光る。浅瀬に石が続けざまに降る' : '背の毛が銀に光る。はじめから怒っている', HUNT182.silver.bannerS);
        }
      }
      else if (e.type === 'fell') { cam.trauma = Math.min(1, cam.trauma + 0.3); }
      else if (e.type === 'slip') { tally.slips = (tally.slips || 0) + 1; d.log(`hihi rev235 slip at ${e.x.toFixed(1)},${e.z.toFixed(1)}`); } 
      else if (e.type === 'slipped') { cam.trauma = Math.min(1, cam.trauma + 0.2); d.addFloat('濡れ岩で滑って倒れた　今だ', tmp.set(e.x, hihi.pos.y + 2.2, e.z), ''); }
      else if (e.type === 'mud') { tally.muds++; if (Math.hypot(e.x - hunter.pos.x, e.z - hunter.pos.z) < 9) cam.trauma = Math.min(1, cam.trauma + 0.12); d.log(`hihi rev257 mud fling at ${e.x.toFixed(1)},${e.z.toFixed(1)}`); } 
      else if (e.type === 'mudHit') { tally.mudHits++; mud257.t = Number.isFinite(e.blind) ? e.blind : 1.4; }
      else if (e.type === 'mudDown') { tally.mudDowns++; cam.trauma = Math.min(1, cam.trauma + 0.15); d.addFloat('泥で滑って腹ばいに　今だ', tmp.set(e.x, hihi.pos.y + 2.0, e.z), ''); }
      else if (e.type === 'drops') placeDrops(e);
    }
    if (mud257.el && (mud257.t > 0 || mud257.op > 0)) {
      mud257.t = Math.max(0, (Number.isFinite(mud257.t) ? mud257.t : 0) - dt);
      const op = Math.min(1, mud257.t / 0.9) * 0.95;
      if (Math.abs(op - mud257.op) > 0.02 || (op === 0 && mud257.op !== 0)) { mud257.op = op; mud257.el.style.opacity = op.toFixed(2); }
    }
    if (hunter.state === 'dead' && !st.wasDead && hihi.fighting) tally.deaths++;
    st.wasDead = hunter.state === 'dead';
    const up252 = FIX252.on && (ALOFT249.pos === hunter.pos || ROPE252.pos === hunter.pos);
    if (up252) st.push = null;
    if (st.push && hunter.state !== 'dead') {
      const P = HUNT182.push, m = Math.min(st.push.left, P.rate * dt);
      const ox = hunter.pos.x, oz = hunter.pos.z, oy = heightAt(ox, oz), nx = ox + st.push.dx * m, nz = oz + st.push.dz * m, ny = heightAt(nx, nz);
      if (Number.isFinite(nx + nz + ny) && Math.abs(ny - oy) < P.maxDy) { hunter.pos.x = nx; hunter.pos.z = nz; if (!airHold239(hunter)) hunter.pos.y = ny; st.push.left -= m; } else st.push = null;
      if (st.push && !(st.push.left > 0.01)) st.push = null;
    }
    const cp = hihi.capsule();
    if (cp) {
      if (!up252 && capsuleClear(hunter.pos, 0.38, cp) < 0 && hunter.state !== 'dead') {
        const ox = hunter.pos.x, oz = hunter.pos.z, oy = heightAt(ox, oz);
        sepOpt.maxStep = 7 * dt;
        capsulePush(hunter.pos, 0.38, cp, sepOpt);
        const ny = heightAt(hunter.pos.x, hunter.pos.z);
        if (!Number.isFinite(hunter.pos.x + hunter.pos.z + ny) || Math.abs(ny - oy) > HUNT182.push.maxDy) { hunter.pos.x = ox; hunter.pos.z = oz; }
        else if (!airHold239(hunter)) hunter.pos.y = ny;
      }
      const cr = d.critters?.();
      if (cr && cr.list) for (const c of cr.list) if (c.alive && Math.abs(c.x - hihi.x) < 4 && Math.abs(c.z - hihi.z) < 4 && capsuleClear(c, 0.45, cp) < 0) capsulePush(c, 0.45, cp, {});
    }
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        if (st.died) { st.died = false; st.keepCamp = true; hihi.reset(false); d.log('hihi180 back in his den, wounds kept: hp ' + Math.round(hihi.hp)); }
        else { hihi.reset(true); st.silverShown = false; d.log('hihi180 healed in his den for the next outing'); }
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) { st.campDone = false; st.keepCamp = false; }
  }
  function bossHud(dt) {
    const el = $('boss'), nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const hd = Math.hypot(hihi.x - hunter.pos.x, hihi.z - hunter.pos.z);
    const own = hd < HUNT182.barFar && (hihi.fighting || (hihi.dead && st.clock - st.killT < 3));
    fight223('hihi', !!hihi.fighting);
    if (st.bar === 'hihi' && !own) { st.bar = ''; if (hudRelease223('hihi', el)) { nameEl.textContent = BEAST.name; if (stg && st.stgDisp != null) stg.style.display = st.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('hihi', el)) {
      if (st.bar !== 'hihi') { st.bar = 'hihi'; nameEl.textContent = hihi.name; st.lag = hihi.hp / hihi.maxHp; if (stg) { st.stgDisp = stg.style.display; stg.style.display = 'none'; } }
      const b = hihi.alive ? hihi.hp / hihi.maxHp : 0;
      st.lag = b >= st.lag ? b : Math.max(b, st.lag - dt * 0.3);
      if (!Number.isFinite(st.lag)) st.lag = b;
      el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`;
      el.querySelector('.lag').style.transform = `scaleX(${st.lag.toFixed(4)})`;
      el.style.display = 'block';
    }
  }
  const objF = { text: '', target: null };
  const homeAt = new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ - 4);
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  const FIGHT_TIP = '岩を掲げたら正面で胸を溜め斬り。胸を叩いたら跳びかかり、片腕を引いたら薙ぎ払い。頭が弱点';
  const FIGHT_LINES = {
    plain: { plain: '大狒々を倒す' + sm(FIGHT_TIP), silver: '銀鬣の大狒々を倒す' + sm(FIGHT_TIP) },
    breakTell: { plain: '大狒々を倒す' + sm('轟：片腕を引いた・胸を叩いた瞬間に満溜めで当てれば、その動きが止まる。頭が弱点'),
      silver: '銀鬣の大狒々を倒す' + sm('轟：片腕を引いた・胸を叩いた瞬間に満溜めで当てれば、その動きが止まる。予兆は短い') },
    guard: { plain: '大狒々を倒す' + sm('穿：にらみ合う大狒々の腕払いにも刃が通る。岩を掲げたら正面で胸を溜め斬り'),
      silver: '銀鬣の大狒々を倒す' + sm('穿：にらみ合う大狒々の腕払いにも刃が通る。予兆は短い') },
  };
  function fightLine() {
    const tr = traitOf(hunter.weaponId), L = tr.breakTell ? FIGHT_LINES.breakTell : Array.isArray(tr.guard) ? FIGHT_LINES.guard : FIGHT_LINES.plain;
    return hihi.silver ? L.silver : L.plain;
  }
  function objectiveFirst(lootLeft) {
    const H = hunter.pos, hd = Math.hypot(hihi.x - H.x, hihi.z - H.z);
    if (hihi.fighting && hd < HUNT182.objR) {
      const s = hihi.state.state;
      objF.target = null;
      objF.text = s === 'slip' ? '大狒々を倒す' + sm('濡れ岩で滑って倒れた。起き上がる前に頭を斬れ')
        : s === 'mudTell' || s === 'mud' ? '泥をかき寄せた！' + sm('両手の泥を正面へ扇に投げつけてくる。横へ回り込むか転がってかわせ。投げた後は濡れ岩に腹ばいになる')
        : s === 'mudRec' ? '大狒々を倒す' + sm('泥を投げた勢いで濡れ岩に腹ばいになった。起き上がる前に頭を斬れ')
        : hihi.down ? '大狒々を倒す' + sm('岩を頭に落として目を回している。今のうちに頭を斬れ')
        : s === 'liftTell' ? '岩を掲げた！' + sm('正面から胸を溜めて斬れば岩を落とす。離れていれば投げてくる。地面の輪の外へ')
          : fightLine();
      return objF;
    }
    if (hihi.alive && hihi.state.mode === 'ford' && hd < 45) { objF.target = null; objF.text = '岩棚の' + hihi.name + 'が石を投げてくる' + sm('落ちる場所に輪が出る。輪の外へ歩けば当たらない'); return objF; }
    if (hihi.alive && hihi.watching && hd < HUNT182.watchR) { objF.target = null; objF.text = hihi.name + 'の縄張り' + sm('高台の道をそのまま進めば通り過ぎられる。岩棚に踏み込めば襲ってくる'); return objF; }
    if (lootLeft && hihi.dead) {
      for (const l of G.loot) if (!l.picked && (/^hihi/.test(l.id) || l.id === 'silverMane' || l.id === 'rainMane234') && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 30) return { text: hihi.name + 'の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const H = hunter.pos;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 14) { lootNear = true; break; }
    if (!lootNear && canCraft(G.inv, 'tsubute', G.owned) && atHome299(H.x, H.z, campZ)) return { text: '拠点の鍛冶台で狒牙鉈「礫」を打つ' + sm('大狒々の犬歯と剛毛、蒼鉄鉱がそろった'), target: LAYOUT.anvil, label: '鍛冶台' };
    if (!lootNear && hihi.dead && H.z > campZ && ((G.inv.hihiFang || 0) + (G.inv.hihiPelt || 0) + (G.inv.hihiBrow || 0) + (G.inv.silverMane || 0) + (G.inv.rainMane234 || 0)) > 0) return { text: '拠点へ持ち帰る' + sm(hihi.name + 'の素材を背負って、来た道を拠点へ'), target: homeAt, label: '拠点' };
    return null;
  }
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (hihi.fighting && Math.hypot(hihi.x - hunter.pos.x, hihi.z - hunter.pos.z) < HUNT182.barFar) return hihi.telling ? 'tell' : 'combat';
    if (hihi.dead && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (!hihi.fighting || hunter.state === 'dead') return null;
    return Math.hypot(hihi.x - hunter.pos.x, hihi.z - hunter.pos.z) < HUNT182.camR ? hihi.pos : null;
  }
  function aim() {
    if (!hihi.fighting) return null;
    let p = hihi.state.state === 'liftTell' ? hihi.lockPoint(aimP) : hihi.headPoint(aimP);
    if (!p || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3) p = null;
    return part345(p, hihi.hurtSpheres(), hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
  }
  function lockPoint(F) {
    if (!hihi.fighting || !hihi.root.visible) return null;
    const p = hihi.lockPoint(lockP);
    if (!p || !Number.isFinite(p.x + p.y + p.z) || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > F) return null;
    return p;
  }
  function liftFrame() {
    if (!LIFT216.on || !hihi.fighting || !hihi.alive || !hihi.root.visible || hunter.state === 'dead') return 0;
    const s = hihi.state, k = s.state;
    if (!(k === 'liftTell' || ((k === 'slam' || k === 'throw') && s.rock))) return 0;
    const dd = Math.hypot(hihi.x - hunter.pos.x, hihi.z - hunter.pos.z);
    if (!Number.isFinite(dd)) return 0;
    return 1 - THREE.MathUtils.smoothstep(dd, LIFT216.near, LIFT216.far);
  }
  function lensOff(p) {
    if (!hihi.alive || !hihi.root.visible || !(p.y < hihi.pos.y + HUNT182.lens.top)) return;
    const c = hihi.capsule();
    if (!c || !Number.isFinite(c.ax + c.az + c.bx + c.bz) || capsuleClear(p, HUNT182.lens.pad, c) >= 0) return;
    const f = hihi.state.facing, sx = Math.sin(f), sz = Math.cos(f);
    lensCap.opt.side = ((hunter.pos.x - hihi.x) * sz - (hunter.pos.z - hihi.z) * sx) >= 0 ? 1 : -1;
    const ox = p.x, oz = p.z;
    capsulePush(p, HUNT182.lens.pad, c, lensCap.opt);
    if (!Number.isFinite(p.x + p.z)) { p.x = ox; p.z = oz; } else lensCap.pushes++;
  }
  function chain(base) {
    if (!base || base.__hihi182) return;
    base.__hihi182 = true;
    const b = { swing: base.swing, update: base.update, bossHud: base.bossHud, objective: base.objective, mood: base.mood, camTarget: base.camTarget, aim: base.aim };
    base.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt);
    base.update = (dt) => { b.update(dt); update(dt); };
    base.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    base.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    base.mood = (m) => mood(b.mood(m));
    base.camTarget = () => camPick223('hihi', b.camTarget(), camTarget());
    base.aim = () => b.aim() || aim();
  }
  const api = { T: HUNT182, hihi, swing, update, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, liftFrame, chain, tally,
    info: () => ({ hihi: hihi.info(), tally, lensPushes: lensCap.pushes }) };
  if (typeof window !== 'undefined') window.__hunt182 = api;
  return api;
}
