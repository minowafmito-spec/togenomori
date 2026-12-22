import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { SOURCE } from './craft.js';
import { impactStop } from './fx.js';
import { heightAt } from './world.js';
import { QUALITY } from './quality.js';
import { free218Blocked } from './free218.js';
import { WILD218 } from './wild218.js';
import { WILD219 } from './wild219.js';
import { SEA329, TIDE329, STACKS329, tideSet329, tideWord329, barDry329, seaDepth329, surface329 } from './sea329.js';
import { TRAP264, drops264 } from './trap264-data.js';
import { TRAP266, beat266 } from './trap266-data.js';
import { TRAP267, backSpot267, backs267 } from './trap267-data.js';
import { youngBoar267, furSync267 } from './trap267-view.js';
import { youngMotion268 } from './trap268-motion.js';
import { COOK286 } from './cook286-data.js';
import { PEOPLE332 } from './ura332-data.js';
import { CRAB331 } from './crab331-data.js';
import { SEAFIN336, down336, nextTurn336, crabSense336, loopLen336, loopAt336, wingTurn336 } from './seafin336-data.js';
import { SOUTH361 } from './south361.js';
import { EDGE362 } from './coast361.js';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const rndS = (a) => (Math.random() * 2 - 1) * a;
const hyp = (x, z) => Math.sqrt(x * x + z * z);
const UP = new THREE.Vector3(0, 1, 0), Z1 = new THREE.Vector3(0, 0, 1);
if (SEAFIN336.on && SEA329.on && typeof SOURCE.crabShell === 'string' && !SOURCE.crabShell.includes('潮招き')) SOURCE.crabShell += '。潮見の浦の干潟の潮招きもときどき落とす';
export function createLife336(d) {
  if (!SEAFIN336.on || !SEA329.on || !d || !d.scene || !d.hunter) return null;
  const { G, hunter, scene } = d;
  const S6 = SEAFIN336, FA = S6.family, CR = S6.crabs, GU = S6.gulls, CO = S6.cormorants, OT = S6.otter, BI = S6.bird;
  const SEA = SEA329.sea, PERIOD = SEA329.tide.period;
  const F = TRAP264.fight, B4 = TRAP264.boar, C6 = TRAP266.fight, K7 = TRAP267.back, C7 = TRAP267.charge;
  const LOW = QUALITY.level === 'low';
  const COLS = CR.colonies.concat(SOUTH361.on ? [SOUTH361.shore.colony] : [], EDGE362.on ? EDGE362.colonies : []), WHEELS = GU.wheel.concat(SOUTH361.on ? [SOUTH361.shore.wheel] : [], EDGE362.on ? EDGE362.wheels : []), SW = SOUTH361.shore.wake, EW = EDGE362.on ? EDGE362.wake : null;
  const ground = (x, z) => fin(heightAt(x, z), SEA - 0.4);
  const depth = (x, z) => fin(seaDepth329(x, z), 0);
  const tideU = () => fin(TIDE329.t) / PERIOD;
  const ebbK = () => clamp((SEA - fin(TIDE329.level, SEA)) / SEA329.tide.amp * 0.5 + 0.5, 0, 1);
  const water = (x, z) => fin(surface329(x, z, fin(TIDE329.clock)), TIDE329.level);
  const root = new THREE.Group(); root.name = 'Seafin336'; root.visible = false;
  scene.add(root);
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpF = new THREE.Vector3(), DIR = new THREE.Vector3();
  const tally = { families: 1, fights: 0, charges: 0, stuns: 0, sows: 0, crabs: 0, shells: 0, flushes: 0, dives: 0, otterDives: 0, otterEats: 0, otterFlees: 0 };
  let clk = 0, seeT = 0, errN = 0;
  const say = (x, z, name, a, b, c) => { const p = d.sfx && d.sfx.at ? d.sfx.at(x, z) : null; if (p && typeof p[name] === 'function') p[name](a, b, c); };
  const burst = (name, x, y, z, n, o) => { if (d.particles && n > 0 && Number.isFinite(x + y + z)) d.particles.burst(name, tmpA.set(x, y, z), n, o); };
  const crabLord = () => (d.crab ? d.crab() : null);
  const crit = () => (d.critters ? d.critters() : null);
  const H = { x: 0, z: 0, y: 0, v: 0, px: NaN, pz: NaN, at: false, dead: false, swim: false };
  function track(dt) {
    const p = hunter.pos;
    H.dead = hunter.state === 'dead'; H.swim = hunter.state === 'swim';
    if (Number.isFinite(H.px + H.pz)) {
      const m = hyp(p.x - H.px, p.z - H.pz), v = m > 3 ? 0 : m / Math.max(dt, 1e-3);
      H.v += (Math.min(v, 20) - H.v) * Math.min(1, dt * 6);
    }
    H.px = p.x; H.pz = p.z; H.x = p.x; H.z = p.z; H.y = p.y;
  }
  const O = {
    puff: { speed: 1.5, up: 1, spread: 0.6 }, clod: { speed: 3.2, up: 2.6, spread: 0.5, dir: DIR }, turf: { speed: 2.6, up: 2.2, spread: 0.5, dir: DIR },
    launchClod: { speed: 4, up: 2.4, spread: 0.5, dir: DIR }, splinter: { speed: 3.5, up: 2.2, spread: 0.6 }, leaf: { speed: 1.2, up: 0.3, spread: 1.4 },
    crash: { speed: 2.4, up: 1.2, spread: 1 }, trailClod: { speed: 2.6, up: 1.8, spread: 0.4, dir: DIR }, skid: { speed: 2.2, up: 0.8, spread: 0.7, dir: DIR },
    snort: { speed: 1.1, up: 0.15, spread: 0.25, dir: DIR },
    launch7: { speed: 3, up: 1.3, spread: 1.2, dir: DIR, size: C7.dustSize }, slump7: { speed: 1.6, up: 0.7, spread: 1.4, dir: DIR, size: 1 },
    trail7: { speed: 1.6, up: 0.8, spread: 0.9, dir: DIR, size: C7.dustSize }, wake7: { speed: 0.6, up: 0.5, spread: 0.8, size: C7.slumpSize },
    rake7: { speed: 2, up: 1.4, spread: 0.7, dir: DIR, size: 1.4 },
    blood: { speed: 3, up: 2, spread: 0.6 }, hair: { speed: 2.5, up: 2, spread: 0.6 }, fall: { speed: 2.5, up: 1.4, spread: 1 },
    root: { speed: 0.6, up: 0.5, spread: 0.25 }, grain: { speed: 1.4, up: 1.6, spread: 0.3 },
    chip: { speed: 2.5, up: 2.2, spread: 0.3 }, sandK: { speed: 0.8, up: 0.6, spread: 0.3 }, crabRun: { speed: 0.5, up: 0.3, spread: 0.1, size: 0.35 },
    spray: { speed: 1.8, up: 1.6, spread: 0.3 }, spraySm: { speed: 1.2, up: 1.4, spread: 0.2 }, foam: { speed: 0.6, up: 0.1, spread: 0.3 },
    wake: { speed: 0.3, up: 0.05, spread: 0.15 }, dip: { speed: 1.4, up: 1.8, spread: 0.2 }, splash: { speed: 2.5, up: 2.5, spread: 0.5 },
  };
  const DUSTK = ['dust', 'sand283', 'spray'], CLODK = ['clod', 'grain283', 'foam'], TURFK = ['turf', 'grain283', 'foam'], SLUMPK = ['slump', 'sand283', 'foam'];
  const soil = (x, z) => (depth(x, z) > 0.04 ? 2 : ground(x, z) < SEA + 2.4 ? 1 : 0);
  const Bo = { state: 'off', x: FA.beds[0][0], z: FA.beds[0][1], y: 0, facing: 0, t: 0, wait: 0, hp: FA.hp, alive: true, rage: false, calmT: 0,
    tx: 0, tz: 0, goal: 'bed', spot: 0, bed: 0, cdx: 0, cdz: 0, run: 0, hitOnce: false, gore: false, gores: 0, stuns: 0, kx: 0, kz: 0, dust: 0,
    phase: 0, dist: 99, steer: 0, steerT: 0, stuckT: 0, sniffT: 0, puffT: 0, deadT: 0, deadAt: -1e9, why: '', leadT: 0 };
  const CALM = { bed: 1, root: 1, walk: 1, alert: 1, lead: 1 }, FIGHT = { tell: 1, charge: 1, gore: 1, recover: 1, stun: 1, back267: 1 };
  const LEAD = { x0: -140, x1: -72, z0: 40, z1: 102 };
  const OFFS = [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8];
  const L8 = { x: 0, z: 0 };
  let young7 = null, M8 = null, dtNow = 0;
  const sow = new THREE.Group(); sow.name = 'Seafin336 sow'; sow.visible = false;
  const sowBody = new THREE.Group(); sow.add(sowBody);
  const parts = {};
  try {
    const bst = d.beast ? d.beast() : null;
    if (bst) {
      young7 = youngBoar267(bst, FA.rel, d.beastScale || 1.3);
      try { M8 = young7 ? youngMotion268(young7, bst, d) : null; } catch (e) { M8 = null; console.warn('[seafin336] the sow\'s motion: ' + (e && e.message)); }
    }
  } catch (e) { young7 = null; console.warn('[seafin336] no sow: ' + (e && e.message)); }
  if (young7) {
    young7.root.traverse((o) => {
      if (!o.isMesh) return;
      if (!/^Fur(66|70)_/.test(o.name)) { o.castShadow = true; o.receiveShadow = true; }
      for (const m of [o.material].flat()) if (m && m.name === 'Ember Spines') m.visible = false;
    });
    for (const n in young7.parts) { const o = young7.parts[n]; o.userData.rest336 = { x: o.rotation.x, y: o.rotation.y, z: o.rotation.z }; parts[n] = o; }
    sowBody.add(young7.root);
    root.add(sow);
    sow.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(young7.root);
    if (Number.isFinite(box.min.y) && Math.abs(box.min.y) > 0.005) { young7.root.position.y -= box.min.y / Math.max(1e-6, sowBody.scale.y); sow.updateMatrixWorld(true); }
  }
  const pose = (n, rx, ry = 0, rz = 0) => { const o = parts[n]; if (!o) return; const r = o.userData.rest336; o.rotation.set(r.x + rx, r.y + ry, r.z + rz); };
  function legs(speed, k) {
    Bo.phase += dtNow * speed * 5.2;
    const a = Math.sin(Bo.phase) * k, b = Math.sin(Bo.phase + Math.PI) * k;
    pose('LegFL', a); pose('LegBR', a); pose('LegFR', b); pose('LegBL', b);
  }
  const setState = (s) => { Bo.state = s; Bo.t = 0; };
  const turnTo = (face, rate, dt) => { Bo.facing += clamp(wrap(face - Bo.facing), -rate * dt, rate * dt); };
  const cols = (d.colliders || []).filter((c) => c && Number.isFinite(c.x + c.z + c.r) && hyp(c.x - (LEAD.x0 + LEAD.x1) / 2, c.z - (LEAD.z0 + LEAD.z1) / 2) < 80);
  function blockedCol(x, z) {
    const r0 = FA.radius * 0.8;
    for (let i = 0; i < cols.length; i++) { const c = cols[i], r = c.r + r0, dn = hyp(c.x - x, c.z - z); if (dn < r && dn < hyp(c.x - Bo.x, c.z - Bo.z)) return true; }
    return false;
  }
  function blockedSoft(ax, az, bx, bz) {
    if (free218Blocked(ax, az, bx, bz, ground)) return true;
    const wb = depth(bx, bz); if (wb > FA.giveWater && wb > depth(ax, az)) return true;
    const cb = crabLord();
    if (cb && cb.out) { const db = hyp(bx - cb.x, bz - cb.z); if (db < FA.crabR && db < hyp(ax - cb.x, az - cb.z)) return true; }
    for (let i = 0; i < PEOPLE332.length; i++) { const p = PEOPLE332[i].pos; if (!p) continue; const db = hyp(bx - p[0], bz - p[1]); if (db < FA.people && db < hyp(ax - p[0], az - p[1])) return true; }
    return false;
  }
  function stepTo(tx, tz, speed, dt, rate) {
    const dx = tx - Bo.x, dz = tz - Bo.z, dd = hyp(dx, dz);
    if (dd < 0.05) { legs(0, 0); return dd; }
    Bo.steerT -= dt;
    if (Bo.steerT <= 0) {
      Bo.steerT = 0.25;
      const a0 = Math.atan2(dx, dz); let ok = false;
      Bo.steer = a0;
      for (let i = 0; i < OFFS.length; i++) {
        const a = a0 + OFFS[i], px = Bo.x + Math.sin(a) * 1.6, pz = Bo.z + Math.cos(a) * 1.6;
        if (!blockedCol(px, pz) && !blockedSoft(Bo.x, Bo.z, px, pz)) { Bo.steer = a; ok = true; break; }
      }
      if (!ok) Bo.stuckT += 0.25;
    }
    turnTo(Bo.steer, rate, dt);
    const nx = Bo.x + Math.sin(Bo.facing) * speed * dt, nz = Bo.z + Math.cos(Bo.facing) * speed * dt;
    if (!blockedCol(nx, nz) && !blockedSoft(Bo.x, Bo.z, nx, nz)) { Bo.x = nx; Bo.z = nz; if (Bo.stuckT > 0) Bo.stuckT = Math.max(0, Bo.stuckT - dt * 0.5); }
    else Bo.stuckT += dt;
    legs(speed, 0.6);
    return dd;
  }
  const noticeR = () => (H.v > FA.run ? FA.notice[1] : FA.notice[0]) * (H.v < FA.sneakV ? FA.sneak : 1);
  const lost = () => H.dead || Bo.dist > F.giveUp || (H.swim && depth(H.x, H.z) > FA.giveWater + 0.3);
  function walkTo(x, z, goal) { Bo.tx = x; Bo.tz = z; Bo.goal = goal; Bo.stuckT = 0; Bo.steerT = 0; setState('walk'); }
  function goBed() {
    let b = 0, bd = -1;
    for (let i = 0; i < FA.beds.length; i++) { const q = hyp(FA.beds[i][0] - H.x, FA.beds[i][1] - H.z); if (q > bd) { bd = q; b = i; } }
    Bo.bed = b; walkTo(FA.beds[b][0] + rndS(1.2), FA.beds[b][1] + rndS(1.2), 'bed');
  }
  function goFeed() {
    let k = Math.floor(Math.random() * FA.feed.length);
    if (k === Bo.spot) k = (k + 1 + Math.floor(Math.random() * (FA.feed.length - 1))) % FA.feed.length;
    Bo.spot = k; walkTo(FA.feed[k][0] + rndS(1.5), FA.feed[k][1] + rndS(1.5), 'root');
  }
  const resume = (dn) => { if (dn) goFeed(); else goBed(); };
  function placeFamily() {
    const dn = down336(tideU());
    let best = -1, bd = -1;
    if (dn) for (let i = 0; i < FA.feed.length; i++) { const q = hyp(FA.feed[i][0] - H.x, FA.feed[i][1] - H.z); if (q >= 30 && q > bd) { bd = q; best = i; } }
    if (best >= 0) { Bo.spot = best; Bo.x = FA.feed[best][0]; Bo.z = FA.feed[best][1]; setState('root'); Bo.wait = rnd(FA.root); }
    else {
      let b = 0; bd = -1;
      for (let i = 0; i < FA.beds.length; i++) { const q = hyp(FA.beds[i][0] - H.x, FA.beds[i][1] - H.z); if (q > bd) { bd = q; b = i; } }
      Bo.bed = b; Bo.x = FA.beds[b][0]; Bo.z = FA.beds[b][1]; setState('bed'); Bo.wait = rnd(FA.bed);
    }
    Bo.facing = Math.random() * TAU - Math.PI; Bo.y = ground(Bo.x, Bo.z); Bo.stuckT = 0;
    sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
    d.log?.(`seafin336 the family ${Bo.state === 'root' ? 'on the beach' : 'in the grove'} at (${Bo.x.toFixed(1)}, ${Bo.z.toFixed(1)}), tide ${tideWord329()}`);
  }
  function newFamily() {
    Bo.alive = true; Bo.hp = FA.hp; Bo.rage = false; Bo.deadT = 0; Bo.calmT = 0; Bo.gores = 0; Bo.stuns = 0; Bo.state = 'off';
    fam.n = FA.young; sow.visible = false; tally.families++;
    if (M8) M8.reset();
  }
  function fightStart() {
    if (!Bo.alive) return;
    Bo.rage = true; Bo.calmT = 0; Bo.gores = 0; Bo.stuns = 0; tally.fights++;
    youngScatter(false);
    tellState(Bo.dist < F.near);
    d.log?.('seafin336 the sow turns on him at ' + Bo.dist.toFixed(1) + ' m');
  }
  function tellState(gore) {
    Bo.gore = !!gore;
    if (Bo.gore && backs267(Bo.gores, Bo.dist, F.goreR + FA.radius + 0.6)) {
      const bs = backSpot267(Bo.x, Bo.z, H.x, H.z, cols, FA.radius * 0.8);
      if (bs && !blockedSoft(Bo.x, Bo.z, bs.x, bs.z)) { Bo.gore = false; Bo.gores = 0; Bo.tx = bs.x; Bo.tz = bs.z; setState('back267'); return; }
    }
    setState('tell');
  }
  function flee() { setState('flee'); Bo.facing = Math.atan2(Bo.x - H.x, Bo.z - H.z); say(Bo.x, Bo.z, 'snort'); Bo.calmT = 0; }
  function hurt(dmg, heavy) {
    tmpF.set(Bo.x, Bo.y + 0.5, Bo.z);
    if (hunter.hurt && hunter.hurt(dmg, tmpF, heavy)) d.playerHit?.(dmg, heavy);
  }
  function calmStep(sp, dt) {
    const dn = down336(tideU());
    Bo.calmT += dt;
    if (Bo.rage && Bo.calmT > FA.cool && sp !== 'alert' && sp !== 'lead') Bo.rage = false;
    sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
    if (sp !== 'alert' && sp !== 'lead' && !H.dead && Bo.dist < noticeR()) {
      setState('alert'); say(Bo.x, Bo.z, 'snort');
      const sf = Math.sin(Bo.facing), cf = Math.cos(Bo.facing);
      DIR.set(sf, -0.3, cf); burst('snort', Bo.x + sf * 0.75, Bo.y + 0.32, Bo.z + cf * 0.75, 4, O.snort);
      legs(0, 0);
      return;
    }
    if (sp === 'bed' || sp === 'root') {
      legs(0, 0);
      const k = Math.min(1, Bo.t / 0.6);
      pose('Head', (0.3 + 0.08 * Math.sin(Bo.t * 9)) * k, Math.sin(Bo.t * 1.3) * 0.25 * k); pose('Tail', 0, Math.sin(Bo.t * 4) * 0.3);
      Bo.puffT -= dt;
      if (Bo.puffT <= 0) {
        Bo.puffT = 0.45 + Math.random() * 0.4;
        if (sow.visible && Bo.dist < 40) { const sx = Bo.x + Math.sin(Bo.facing) * 0.8, sz = Bo.z + Math.cos(Bo.facing) * 0.8, s = soil(sx, sz); burst(DUSTK[s], sx, Bo.y + 0.06, sz, 1, O.root); burst(CLODK[s], sx, Bo.y + 0.06, sz, 2, O.grain); }
      }
      Bo.sniffT -= dt;
      if (Bo.sniffT <= 0) { Bo.sniffT = 2 + Math.random() * 2; if (Bo.dist < 30) say(Bo.x, Bo.z, 'snuffle', 0.6); }
      if (Bo.t > Bo.wait) {
        if (dn) goFeed();
        else if (sp === 'root') goBed();
        else if (Math.random() < 0.4) { Bo.bed = (Bo.bed + 1) % FA.beds.length; const b = FA.beds[Bo.bed]; walkTo(b[0] + rndS(1.2), b[1] + rndS(1.2), 'bed'); }
        else { setState('bed'); Bo.wait = rnd(FA.bed); }
      }
      return;
    }
    if (sp === 'walk') {
      if (Bo.goal === 'root' && !dn) { goBed(); return; }
      const dd = stepTo(Bo.tx, Bo.tz, FA.walk, dt, FA.turn);
      pose('Head', 0.12, Math.sin(Bo.t * 1.7) * 0.12);
      if (dd < 0.7) { const g = Bo.goal === 'root' ? 'root' : 'bed'; setState(g); Bo.wait = rnd(g === 'root' ? FA.root : FA.bed); }
      else if (Bo.t > 60 || Bo.stuckT > 3) {
        if (!sow.visible) { Bo.x = Bo.tx; Bo.z = Bo.tz; }
        else if (Bo.goal === 'root') goFeed(); else goBed();
      }
      return;
    }
    if (sp === 'alert') {
      legs(0, 0);
      turnTo(Math.atan2(H.x - Bo.x, H.z - Bo.z), 3, dt);
      pose('Head', -0.22 + Math.sin(Bo.t * 2.1) * 0.04); pose('Tail', -0.3, Math.sin(Bo.t * 22) * 0.25);
      if (H.dead || Bo.dist > noticeR() * 1.6 + 2) { resume(dn); return; }
      if (Bo.dist < FA.near || (Bo.rage && Bo.t > 0.6)) { fightStart(); return; }
      if (Bo.t > FA.alert) { setState('lead'); Bo.leadT = 0; say(Bo.x, Bo.z, 'grunt'); }
      return;
    }
    if (sp === 'lead') {
      Bo.leadT -= dt;
      if (Bo.leadT <= 0) {
        Bo.leadT = 1.5 + Math.random() * 0.5;
        const a = Math.atan2(Bo.x - H.x, Bo.z - H.z) + rndS(0.5);
        Bo.tx = clamp(Bo.x + Math.sin(a) * 8, LEAD.x0, LEAD.x1); Bo.tz = clamp(Bo.z + Math.cos(a) * 8, LEAD.z0, LEAD.z1);
      }
      stepTo(Bo.tx, Bo.tz, FA.lead, dt, FA.turn * 1.4);
      pose('Head', 0.02, Math.sin(Bo.t * 6) * 0.1);
      if (!H.dead && Bo.dist < FA.near) { fightStart(); return; }
      if (H.dead || Bo.dist > FA.calm || Bo.t > FA.leadT) goBed();
    }
  }
  function fight(sp, dt) {
    const sf = Math.sin(Bo.facing), cf = Math.cos(Bo.facing), first = Bo.t <= dt * 1.01;
    if (lost() && sp !== 'charge') { Bo.why = 'lost'; flee(); return; }
    if (sp === 'back267') {
      const dx = Bo.tx - Bo.x, dz = Bo.tz - Bo.z, dd = hyp(dx, dz);
      sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
      if (first) { say(Bo.x, Bo.z, 'snort'); DIR.set(sf, 0.2, cf); burst(DUSTK[soil(Bo.x, Bo.z)], Bo.x, Bo.y + 0.08, Bo.z, 6, O.skid); }
      turnTo(Math.atan2(dx, dz), K7.turn, dt);
      const nx = Bo.x + Math.sin(Bo.facing) * K7.speed * dt, nz = Bo.z + Math.cos(Bo.facing) * K7.speed * dt;
      const stuck = blockedCol(nx, nz) || blockedSoft(Bo.x, Bo.z, nx, nz);
      if (!stuck) { Bo.x = nx; Bo.z = nz; }
      legs(K7.speed, 0.7); pose('Head', 0.05, Math.sin(Bo.t * 5) * 0.35);
      if (dd < 0.4 || Bo.t > K7.max || stuck || Bo.dist >= K7.dist) { Bo.gore = false; setState('tell'); }
      return;
    }
    if (sp === 'tell') {
      const T = Bo.gore ? F.goreTell : C6.tell * (Bo.rage ? F.rage.tell : 1), k = clamp(Bo.t / 0.3, 0, 1);
      if (Bo.t < T - C6.commit) turnTo(Math.atan2(H.x - Bo.x, H.z - Bo.z), 6, dt);
      if (first) { say(Bo.x, Bo.z, 'growl', T, 0.8); burst(DUSTK[soil(Bo.x, Bo.z)], Bo.x, Bo.y + 0.1, Bo.z, 6, O.puff); }
      let paw = 0;
      if (!Bo.gore) {
        for (let i = 0; i < C6.rakes.length; i++) {
          const u = (Bo.t - C6.rakes[i] * T) / 0.26;
          if (u > -0.6 && u < 0) paw = Math.min(paw, -0.75 * clamp((u + 0.6) / 0.6, 0, 1));
          else if (u >= 0 && u < 0.35) paw = Math.min(paw, -0.75 + 1.25 * clamp(u / 0.35, 0, 1));
          else if (u >= 0.35 && u < 0.7) paw = Math.max(paw, 0.5 * (1 - (u - 0.35) / 0.35));
        }
        if (beat266(C6.rakes, T, Bo.t, dt) >= 0) {
          say(Bo.x, Bo.z, 'hoofScrape');
          const fx = Bo.x + sf * 0.4 - cf * 0.1, fz = Bo.z + cf * 0.4 + sf * 0.1, s = soil(fx, fz);
          DIR.set(-sf, 0.35, -cf);
          burst(DUSTK[s], fx, Bo.y + 0.08, fz, 5 * C7.rake, O.rake7);
          burst(CLODK[s], fx, Bo.y + 0.08, fz, 4 * C7.rake, O.clod);
          burst(TURFK[s], fx, Bo.y + 0.08, fz, 3, O.turf);
        }
        if (beat266(C6.snorts, T, Bo.t, dt) >= 0) {
          say(Bo.x, Bo.z, 'snort');
          DIR.set(sf, -0.35, cf);
          burst('snort', Bo.x + sf * 0.75, Bo.y + 0.32, Bo.z + cf * 0.75, 4, O.snort);
        }
      }
      pose('Head', 0.28 + 0.3 * k + (paw < 0 ? 0.06 : 0)); pose('LegFR', paw - 0.1 * k); pose('LegFL', 0.12 * k);
      pose('LegBL', -0.1 * k); pose('LegBR', -0.1 * k); pose('Tail', -0.5 * k, Math.sin(Bo.t * 30) * 0.15 * k);
      sowBody.rotation.set(0.07 * k, 0, -0.03 * (paw < 0 ? 1 : 0)); sowBody.position.set(0, -0.05 * k, -0.04 * k);
      if (Bo.t > T) {
        sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
        if (Bo.gore) { setState('gore'); Bo.hitOnce = false; Bo.gores++; say(Bo.x, Bo.z, 'grunt'); }
        else {
          setState('charge'); Bo.cdx = sf; Bo.cdz = cf; Bo.run = 0; Bo.hitOnce = false; Bo.gores = 0; Bo.dust = 0; tally.charges++;
          say(Bo.x, Bo.z, 'roar', 0.45, 1.45); say(Bo.x, Bo.z, 'hoofPound', 1);
          DIR.set(-sf, 0.25, -cf);
          const lx = Bo.x - sf * 0.4, lz = Bo.z - cf * 0.4, s = soil(lx, lz);
          burst(DUSTK[s], lx, Bo.y + 0.1, lz, C7.launch, O.launch7);
          burst(CLODK[s], lx, Bo.y + 0.1, lz, C7.launchClod, O.launchClod);
          burst(SLUMPK[s], lx, Bo.y + 0.1, lz, C7.launchSlump, O.slump7);
        }
      }
      return;
    }
    if (sp === 'charge') {
      const v = F.speed * (Bo.rage ? F.rage.speed : 1), nx = Bo.x + Bo.cdx * v * dt, nz = Bo.z + Bo.cdz * v * dt;
      if (blockedCol(nx, nz)) {
        Bo.stuns++; tally.stuns++; setState('stun'); Bo.kx = -Bo.cdx; Bo.kz = -Bo.cdz;
        say(nx, nz, 'tackle'); say(nx, nz, 'impact'); say(Bo.x, Bo.z, 'squeal', 1.1);
        const ix = nx + Bo.cdx * 0.3, iz = nz + Bo.cdz * 0.3, s = soil(Bo.x, Bo.z);
        burst('splinter', ix, Bo.y + 0.55, iz, 10, O.splinter);
        if (s === 0) burst('leaf', ix, Bo.y + 2.2, iz, 10, O.leaf);
        burst(DUSTK[s], Bo.x, Bo.y + 0.15, Bo.z, 10, O.crash);
        d.addFloat?.('よろけた！', tmpB.set(Bo.x, Bo.y + 1.5, Bo.z), '');
        return;
      }
      if (blockedSoft(Bo.x, Bo.z, nx, nz)) { setState('recover'); sowBody.rotation.set(0, 0, 0); return; }
      Bo.x = nx; Bo.z = nz; Bo.run += v * dt; if (Bo.run > 2) Bo.stuns = 0;
      legs(v, 0.85); pose('Head', 0.32); sowBody.rotation.set(0.05, 0, 0);
      Bo.dust -= dt;
      if (Bo.dust <= 0) {
        Bo.dust = C7.trail;
        if (sow.visible) {
          DIR.set(-Bo.cdx, 0.3, -Bo.cdz);
          const wx = Bo.x - Bo.cdx * 0.45, wz = Bo.z - Bo.cdz * 0.45, s = soil(wx, wz);
          burst(DUSTK[s], wx, Bo.y + 0.08, wz, C7.dust, O.trail7);
          burst(SLUMPK[s], wx, Bo.y + 0.08, wz, C7.slump, O.wake7);
          burst(CLODK[s], wx, Bo.y + 0.08, wz, C7.clod, O.trailClod);
        }
      }
      if (!Bo.hitOnce && Bo.dist < F.hitR + FA.radius) { Bo.hitOnce = true; hurt(Math.round(F.dmg * (Bo.rage ? F.rage.dmg : 1)), true); }
      if (Bo.run > F.len || Bo.t > F.chargeT) { setState('recover'); sowBody.rotation.set(0, 0, 0); }
      return;
    }
    if (sp === 'gore') {
      pose('Head', -0.5 + Math.min(1, Bo.t / 0.15) * 0.9, Math.sin(Bo.t * 20) * 0.2);
      if (!Bo.hitOnce && Bo.t > 0.1) {
        Bo.hitOnce = true;
        const ahead = Bo.dist > 0.01 ? ((H.x - Bo.x) * sf + (H.z - Bo.z) * cf) / Bo.dist : 1;
        if (Bo.dist < F.goreR + FA.radius && ahead > F.goreCos) hurt(Math.round(F.goreDmg * (Bo.rage ? F.rage.dmg : 1)), false);
      }
      if (Bo.t > 0.3) setState('recover');
      return;
    }
    if (sp === 'stun') {
      const T = C6.stun, u = Bo.t / T, dec = clamp(1 - u, 0, 1);
      if (Bo.t < C6.knockT) {
        const v = C6.knock / C6.knockT * 2 * (1 - Bo.t / C6.knockT), nx = Bo.x + fin(Bo.kx) * v * dt, nz = Bo.z + fin(Bo.kz) * v * dt;
        if (!blockedCol(nx, nz) && !blockedSoft(Bo.x, Bo.z, nx, nz)) { Bo.x = nx; Bo.z = nz; }
      }
      const g = u < 0.7 ? 1 : clamp((1 - u) / 0.3, 0, 1);
      pose('Head', 0.45 * g + 0.1, Math.sin(Bo.t * 15) * 0.45 * dec, Math.sin(Bo.t * 11) * 0.2 * dec);
      pose('LegFL', -0.42 * g); pose('LegFR', -0.3 * g + Math.sin(Bo.t * 13) * 0.08 * dec); pose('LegBL', 0.22 * g); pose('LegBR', 0.18 * g);
      sowBody.rotation.set(0.12 * g, 0, Math.sin(Bo.t * 7) * 0.13 * dec); sowBody.position.set(0, -0.1 * g, 0);
      if (Bo.t > 0.5 && Bo.t - dt <= 0.5) say(Bo.x, Bo.z, 'snort');
      if (Bo.t > T) {
        sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
        if (lost() || Bo.stuns >= 3) { Bo.why = Bo.stuns >= 3 ? 'stuck' : 'lost'; Bo.stuns = 0; flee(); }
        else tellState(Bo.dist < F.near);
      }
      return;
    }
    if (sp === 'recover') {
      if (first) { DIR.set(sf, 0.3, cf); const rx = Bo.x + sf * 0.4, rz = Bo.z + cf * 0.4; burst(DUSTK[soil(rx, rz)], rx, Bo.y + 0.08, rz, 6, O.skid); say(Bo.x, Bo.z, 'hoofScrape'); }
      const rec = F.rec * (Bo.rage ? F.rage.rec : 1), k = clamp(1 - Bo.t / 0.3, 0, 1);
      if (k > 0) { const v = F.speed * 0.5 * k, nx = Bo.x + sf * v * dt, nz = Bo.z + cf * v * dt; if (!blockedCol(nx, nz) && !blockedSoft(Bo.x, Bo.z, nx, nz)) { Bo.x = nx; Bo.z = nz; } }
      legs(0, 0); pose('LegFL', -0.3 * k); pose('LegFR', -0.3 * k); pose('Head', 0.05 - 0.15 * (1 - k)); sowBody.rotation.set(-0.08 * k, 0, 0);
      if (Bo.t > rec) {
        sowBody.rotation.set(0, 0, 0);
        if (lost() || Bo.stuns >= 3) { Bo.why = Bo.stuns >= 3 ? 'stuck' : 'lost'; Bo.stuns = 0; flee(); }
        else tellState(Bo.dist < F.near);
      }
    }
  }
  function fleeStep(dt) {
    sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
    const a = Math.atan2(Bo.x - H.x, Bo.z - H.z);
    stepTo(Bo.x + Math.sin(a) * 6, Bo.z + Math.cos(a) * 6, F.flee, dt, 6);
    pose('Head', 0);
    if (Bo.t > 4) goBed();
  }
  function deadStep(dt) {
    Bo.deadT += dt;
    sowBody.rotation.set(0, 0, 0); sowBody.position.set(0, 0, 0);
    if (M8) {
      const l8 = M8.lurch(dt, L8), nx = Bo.x + l8.x, nz = Bo.z + l8.z;
      if (!blockedCol(nx, nz)) { Bo.x = nx; Bo.z = nz; }
    } else { const k = Math.min(1, Bo.deadT / 0.5); sowBody.rotation.set(0, 0, k * 1.45); sowBody.position.set(0, k * 0.12, 0); legs(0, 0); }
    if (Bo.deadT > B4.sink && Bo.dist > 30) { setState('gone'); sow.visible = false; }
  }
  function finish() {
    if (!Number.isFinite(Bo.x + Bo.z + Bo.facing)) { const b = FA.beds[0]; Bo.x = b[0]; Bo.z = b[1]; Bo.facing = 0; setState('bed'); Bo.wait = 3; d.log?.('seafin336 the sow NaN: back to her bed'); }
    Bo.y = ground(Bo.x, Bo.z);
    sow.position.set(Bo.x, Bo.y, Bo.z); sow.rotation.y = Bo.facing;
    if (Bo.alive && sow.visible && !H.dead) {
      const dx = hunter.pos.x - Bo.x, dz = hunter.pos.z - Bo.z, dd = hyp(dx, dz), m = FA.radius + 0.4;
      if (dd < m && dd > 1e-3) { hunter.pos.x = Bo.x + dx / dd * m; hunter.pos.z = Bo.z + dz / dd * m; }
    }
  }
  function sowStep(dt) {
    dtNow = dt;
    Bo.t += dt;
    Bo.dist = hyp(Bo.x - H.x, Bo.z - H.z);
    const vis = Bo.dist < FA.draw;
    if (sow.visible !== vis) sow.visible = vis;
    if (M8 && vis) M8.pre();
    const sp = Bo.state;
    if (CALM[sp] === 1) calmStep(sp, dt);
    else if (FIGHT[sp] === 1) fight(sp, dt);
    else if (sp === 'flee') fleeStep(dt);
    else if (sp === 'dead') deadStep(dt);
    if (Bo.state === 'gone') return;
    finish();
    if (sow.visible) { if (M8) M8.update(dt, Bo, Math.max(0, Bo.hp) / FA.hp, Bo.rage); else furSync267(young7.fur); }
  }
  function famTick(dt) {
    if (!young7) return;
    if (Bo.state === 'off') { if (Bo.alive) placeFamily(); else return; }
    if (Bo.state === 'gone') { famAgain(); youngTick(dt); return; }
    sowStep(dt);
    youngTick(dt);
  }
  function famIdle(dt) {
    if (Bo.state === 'dead') { Bo.deadT += dt; if (Bo.deadT > B4.sink) { Bo.state = 'gone'; sow.visible = false; } }
    if (Bo.state === 'gone') famAgain();
    if (fam.pk) youngGone();
  }
  function famAgain() {
    if (Bo.alive || clk - Bo.deadAt < FA.again) return;
    if (H.at && hyp(H.x - FA.beds[0][0], H.z - FA.beds[0][1]) < 110) return;
    newFamily();
    d.log?.('seafin336 a new family in the grove');
  }
  const fam = { pk: null, n: FA.young, homeT: 0 };
  function youngTick(dt) {
    const C = crit();
    if (!C || (C.CRITTER166 && C.CRITTER166.on === false)) return;
    if (!fam.pk) {
      if (Bo.alive && fam.n > 0 && (CALM[Bo.state] === 1 || FIGHT[Bo.state] === 1 || Bo.state === 'flee') && Bo.dist < FA.spawn && H.at && C.model233 && C.model233('piglet')) {
        const hx = Bo.x - Math.sin(Bo.facing) * FA.youngBack, hz = Bo.z - Math.cos(Bo.facing) * FA.youngBack;
        fam.pk = C.spawn('piglet', hx, hz, fam.n, FA.youngR, FA.youngR);
        if (fam.pk) { for (const c of fam.pk.members) { c.homeX = hx; c.homeZ = hz; c.homeR = FA.youngR; c.bay336 = true; c.hp336 = c.hp; } fam.homeT = 0; }
      }
      return;
    }
    fam.homeT -= dt;
    if (fam.homeT > 0) return;
    fam.homeT = 0.4;
    let hx, hz;
    if (Bo.alive) { hx = Bo.x - Math.sin(Bo.facing) * FA.youngBack; hz = Bo.z - Math.cos(Bo.facing) * FA.youngBack; }
    else { const b = FA.beds[Bo.bed % FA.beds.length]; hx = b[0]; hz = b[1]; }
    const M = fam.pk.members;
    let alive = 0;
    for (let i = 0; i < M.length; i++) {
      const c = M[i];
      if (c.gone || !c.alive) continue;
      alive++;
      c.homeX = hx; c.homeZ = hz; c.homeR = FA.youngR;
      const off = hyp(c.x - hx, c.z - hz), dh = hyp(c.x - H.x, c.z - H.z);
      if (c.state === 'idle' && off > FA.youngR + 1) c.wait = 0;
      else if (c.state === 'wander' && hyp(c.tx - hx, c.tz - hz) > FA.youngR + 1) { const a = Math.random() * TAU, r = Math.random() * FA.youngR; c.tx = hx + Math.sin(a) * r; c.tz = hz + Math.cos(a) * r; }
      if (dh > 58 && off > FA.youngR) {
        const a = Math.random() * TAU, r = Math.random() * FA.youngR;
        c.x = c.okX = c.tx = hx + Math.sin(a) * r; c.z = c.okZ = c.tz = hz + Math.cos(a) * r; c.y = ground(c.x, c.z); c.vx = 0; c.vz = 0; c.facing = Bo.facing;
        if (c.root) { c.root.position.set(c.x, c.y, c.z); c.root.rotation.y = c.facing; }
      }
      if (c.state === 'flee' && c.depth > 0.12 && dh > 9 && C.force) { C.force(c.id, 'wander'); c.tx = hx; c.tz = hz; }
    }
    if (Bo.alive) fam.n = alive;
    if (alive === 0 || Bo.dist > 110 || !H.at) youngGone();
  }
  function youngGone() {
    if (!fam.pk) return true;
    const M = fam.pk.members;
    for (let i = 0; i < M.length; i++) { const c = M[i]; if (!c.gone && !c.alive && !c.dropped) return false; }
    let alive = 0;
    for (let i = 0; i < M.length; i++) { const c = M[i]; if (c.alive && !c.gone) alive++; c.gone = true; }
    fam.n = Bo.alive ? alive : 0;
    const C = crit();
    if (C && C.packs) { const k = C.packs.indexOf(fam.pk); if (k >= 0) C.packs.splice(k, 1); }
    fam.pk = null;
    return true;
  }
  function youngScatter(all) {
    const C = crit();
    if (!fam.pk || !C || !C.force) return;
    const M = fam.pk.members;
    for (let i = 0; i < M.length; i++) { const c = M[i]; if (c.gone || !c.alive) continue; if (all || hyp(c.x - Bo.x, c.z - Bo.z) < 12) C.force(c.id, 'flee'); }
  }
  function engage() {
    if (!fam.pk) return false;
    const M = fam.pk.members;
    let mine = false;
    for (let i = 0; i < M.length; i++) { const c = M[i]; if (c.gone) continue; if (c.hp < fin(c.hp336, c.K ? c.K.hp : c.hp)) mine = true; c.hp336 = c.hp; }
    if (!mine) return false;
    if (Bo.alive && (CALM[Bo.state] === 1 || Bo.state === 'flee') && Bo.dist < 45) { Bo.rage = true; fightStart(); }
    return true;
  }
  prey345('sow336', [Bo], { r: FA.radius, h: 0.8, close: 2.2, lockR: 32, ok: (b) => !!young7 && sow.visible && b.alive && b.state !== 'dead' && b.state !== 'gone' && b.state !== 'off' });
  function swingSow(charge, reach) {
    if (!young7 || !sow.visible || !Bo.alive || Bo.state === 'dead' || Bo.state === 'gone' || Bo.state === 'off') return false;
    const hx = hunter.pos.x, hz = hunter.pos.z, dx = Bo.x - hx, dz = Bo.z - hz, dd = hyp(dx, dz) - FA.radius;
    if (!(dd <= fin(reach, 2.5) + 0.2)) return false;
    const ang = Math.abs(wrap(Math.atan2(dx, dz) - hunter.facing));
    if (ang > 1.1 && dd > 0.4) return false;
    Bo.dist = hyp(dx, dz);
    const w = hunter.weaponId;
    const dmg = Math.max(1, Math.round(fin(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 }), 10)));
    Bo.hp -= dmg;
    const killed = Bo.hp <= 0;
    if (G) G.hitstop = Math.max(G.hitstop || 0, impactStop(charge) * 0.7);
    tmpB.set(Bo.x, Bo.y + 0.55, Bo.z);
    d.particles?.burst('blood', tmpB, 3 + Math.round(fin(charge) * 4), O.blood);
    d.particles?.burst('hair', tmpB, 6, O.hair);
    d.addFloat?.(String(dmg), tmpB.set(Bo.x, Bo.y + 1.4, Bo.z), charge >= 1 ? 'big' : '');
    if (d.hitFx) d.hitFx(charge, killed); else say(Bo.x, Bo.z, 'hit', charge, killed);
    if (M8) M8.hit(dmg, charge, killed, hunter.pos, hunter.facing, w);
    if (killed) { killSow(); return true; }
    if (CALM[Bo.state] === 1 || Bo.state === 'flee') { Bo.rage = true; say(Bo.x, Bo.z, 'squeal', 0.9); fightStart(); }
    return true;
  }
  function killSow() {
    setState('dead'); Bo.alive = false; Bo.deadT = 0; Bo.deadAt = clk; tally.sows++;
    say(Bo.x, Bo.z, 'squeal', 0.6); if (!M8) say(Bo.x, Bo.z, 'bodyFall', 0.8);
    burst('dust', Bo.x, Bo.y + 0.2, Bo.z, 14, O.fall);
    const ids = drops264(false, COOK286);
    ids.forEach((id, i) => {
      const a = Math.atan2(hunter.pos.x - Bo.x, hunter.pos.z - Bo.z) + (i - (ids.length - 1) / 2) * 0.7;
      const to = new THREE.Vector3(Bo.x + Math.sin(a) * 1.1, 0, Bo.z + Math.cos(a) * 1.1);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(Bo.x, Bo.y + 0.6, Bo.z), to, 0, false);
    });
    d.saveGame?.('seafin336 sow');
    try { d.onKill?.(TRAP264.kind, { bay336: true }); } catch (e) { console.warn('[seafin336] onKill', e); }
    youngScatter(true);
    d.log?.('seafin336 the sow killed');
  }
  const crabs = [], CAPC = 16, SENSE = [0, 0];
  const CI = { body: null, claw: null }, CB = { R: null, minY: 0, maxY: 0, h: 0.6, clawS: new THREE.Vector3() };
  const CT = { p: new THREE.Vector3(), s: new THREE.Vector3(), q: new THREE.Quaternion(), q1: new THREE.Quaternion(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion(), m: new THREE.Matrix4(), m2: new THREE.Matrix4(), c: new THREE.Color() };
  function mergeParts(list, big) {
    const use = list.filter((p) => !!p.big === big && p.geo && p.geo.attributes && p.geo.attributes.position);
    let nv = 0, ni = 0, uvAll = true;
    for (const p of use) { const g = p.geo; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; if (!g.attributes.uv) uvAll = false; }
    if (!nv) return null;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    let ov = 0, oi = 0;
    for (const p of use) {
      const g = p.geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
      nm.getNormalMatrix(p.m);
      for (let i = 0; i < P.count; i++) {
        const j = ov + i;
        v.fromBufferAttribute(P, i).applyMatrix4(p.m); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z;
        if (N) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[j * 3] = v.x; nor[j * 3 + 1] = v.y; nor[j * 3 + 2] = v.z; }
        if (U) { uv[j * 2] = U.getX(i); uv[j * 2 + 1] = U.getY(i); }
      }
      if (g.index) for (let k = 0; k < g.index.count; k++) idx[oi + k] = g.index.getX(k) + ov;
      else for (let k = 0; k < P.count; k++) idx[oi + k] = ov + k;
      oi += g.index ? g.index.count : P.count; ov += P.count;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (uvAll) out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    out.computeBoundingBox(); out.computeBoundingSphere();
    return out;
  }
  try {
    const cb = crabLord(), R = cb && cb.rest336;
    if (R && R.shell && Array.isArray(R.parts) && R.parts.length) {
      const bodyG = mergeParts(R.parts, false), clawG = mergeParts(R.parts, true);
      if (bodyG && clawG) {
        const mat = R.shell.clone();
        mat.onBeforeCompile = R.shell.onBeforeCompile; mat.customProgramCacheKey = R.shell.customProgramCacheKey;
        if (mat.emissive) mat.emissive.setRGB(0, 0, 0);
        mat.name = 'Seafin336 Uca';
        CB.R = R; CB.minY = bodyG.boundingBox.min.y; CB.maxY = bodyG.boundingBox.max.y; CB.h = Math.max(0.2, CB.maxY - CB.minY);
        CB.clawS.copy(R.clawScale).multiplyScalar(CR.claw);
        for (const [k, g, nm] of [['body', bodyG, 'Seafin336 uca'], ['claw', clawG, 'Seafin336 uca claw']]) {
          const im = new THREE.InstancedMesh(g, mat, CAPC);
          im.name = nm; im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true;
          im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          for (let i = 0; i < CAPC; i++) im.setColorAt(i, CT.c.setRGB(1, 1, 1));
          im.instanceColor.setUsage(THREE.DynamicDrawUsage);
          root.add(im); CI[k] = im;
        }
        COLS.forEach((col, ci) => {
          const n = Math.max(1, col.n - (LOW ? 1 : 0)), g0 = ground(col.at[0], col.at[1]);
          for (let i = 0; i < n; i++) {
            let hx = col.at[0], hz = col.at[1];
            for (let k = 0; k < 8; k++) {
              const a = (i / n) * TAU + k * 0.77 + ci, r = col.r * (0.3 + 0.7 * (((i * 5 + k * 3) % 7) / 7));
              const x = col.at[0] + Math.sin(a) * r, z = col.at[1] + Math.cos(a) * r;
              if (Math.abs(ground(x, z) - g0) < 0.35) { hx = x; hz = z; break; }
            }
            const hy = ground(hx, hz);
            crabs.push({ ci, col: col.id, hx, hz, hy, x: hx, z: hz, y: hy, yaw: Math.random() * TAU, s: rnd(CR.size), tint: crabs.length % CR.bodyTint.length,
              state: 'in', t: 0, wait: 1 + Math.random() * 4, tx: hx, tz: hz, mv: false, ph: Math.random() * 6, waveOn: false, waveT: Math.random() * 3,
              th: 0.3, sink: 1, roll: 0, react: 0, calmT: 0, again: 0, toWater: false, puffT: 0, gx: hx, gz: hz });
          }
        });
      }
    } else d.log?.('seafin336 no 潮招き: 大潮招き\'s parts not there');
  } catch (e) { CI.body = CI.claw = null; crabs.length = 0; console.warn('[seafin336] no 潮招き: ' + (e && e.message)); }
  const setC = (c, s) => { c.state = s; c.t = 0; };
  const turnCrab = (c, want, rate, dt) => { c.yaw += clamp(wrap(want - c.yaw), -rate * dt, rate * dt); };
  function crabMove(c, tx, tz, sp, dt) {
    const dx = tx - c.x, dz = tz - c.z, dd = hyp(dx, dz);
    if (dd < 1e-3) return 0;
    const yP = Math.atan2(-dz, dx), yN = Math.atan2(dz, -dx), want = Math.abs(wrap(yP - c.yaw)) < Math.abs(wrap(yN - c.yaw)) ? yP : yN;
    turnCrab(c, want, sp > 1 ? 12 : 3, dt);
    if (Math.abs(wrap(want - c.yaw)) < 0.6) { const st = Math.min(dd, sp * dt); c.x += dx / dd * st; c.z += dz / dd * st; }
    return dd;
  }
  function crabWander(c, dt) {
    if (!c.mv) {
      c.waveT -= dt;
      if (c.waveT <= 0) { c.waveOn = !c.waveOn; c.waveT = c.waveOn ? 1.5 + Math.random() * 3 : 1 + Math.random() * 3; }
      if (c.waveOn) { c.ph += dt * 5.5; c.th = 0.25 + 0.95 * (0.5 - 0.5 * Math.cos(c.ph)); } else c.th += (0.3 - c.th) * Math.min(1, dt * 4);
      if (c.t > c.wait) {
        const a = Math.random() * TAU, r = Math.random() * CR.wander, x = c.hx + Math.sin(a) * r, z = c.hz + Math.cos(a) * r;
        if (depth(x, z) < 0.01) { c.tx = x; c.tz = z; c.mv = true; c.t = 0; } else c.wait = c.t + 0.5;
      }
    } else {
      c.th += (0.3 - c.th) * Math.min(1, dt * 4);
      const dd = crabMove(c, c.tx, c.tz, CR.walk, dt);
      if (dd < 0.08 || c.t > 12) { c.mv = false; c.t = 0; c.wait = 1.5 + Math.random() * 4; }
    }
  }
  function crabBolt(c, dh) {
    if (hyp(c.hx - H.x, c.hz - H.z) > dh + 0.3) { c.tx = c.hx; c.tz = c.hz; c.toWater = false; }
    else { const k = 6 / Math.max(dh, 0.1); c.tx = c.x + (c.x - H.x) * k; c.tz = c.z + (c.z - H.z) * k; c.toWater = true; }
    setC(c, 'bolt');
  }
  function crabTick(dt) {
    if (!CI.body) return;
    const lv = TIDE329.level, sn = crabSense336(H.v, CR, SENSE), fr = sn[0], bo = sn[1], drawR = LOW ? CR.lowDraw : CR.draw;
    let n = 0;
    for (let i = 0; i < crabs.length; i++) {
      const c = crabs[i];
      c.t += dt;
      const dh = hyp(c.x - H.x, c.z - H.z), dry = c.hy - lv > CR.dry;
      switch (c.state) {
        case 'in':
          if (dry && c.t > c.wait && (H.dead || hyp(c.hx - H.x, c.hz - H.z) > fr * 1.1)) { c.x = c.hx; c.z = c.hz; setC(c, 'out'); c.mv = false; c.wait = 1 + Math.random() * 3; }
          break;
        case 'out':
          if (!dry) { c.tx = c.hx; c.tz = c.hz; c.toWater = false; setC(c, 'home'); break; }
          if (!H.dead && dh < fr) { setC(c, 'freeze'); c.react = 0; c.calmT = 0; break; }
          crabWander(c, dt);
          break;
        case 'freeze':
          turnCrab(c, Math.atan2(H.x - c.x, H.z - c.z), 2.5, dt);
          c.th += (0.8 - c.th) * Math.min(1, dt * 6);
          if (!dry) { c.tx = c.hx; c.tz = c.hz; c.toWater = false; setC(c, 'home'); break; }
          if (!H.dead && dh < bo) { c.react += dt; if (c.react > CR.react) crabBolt(c, dh); }
          else if (H.dead || dh > fr * 1.25) { c.calmT += dt; if (c.calmT > 1.2) { setC(c, 'out'); c.mv = false; c.wait = 0.5 + Math.random(); } }
          else c.calmT = 0;
          break;
        case 'bolt': case 'home': {
          const dd = crabMove(c, c.tx, c.tz, c.state === 'bolt' ? CR.run : CR.walk * 2, dt);
          c.th += (0.12 - c.th) * Math.min(1, dt * 10);
          if (c.state === 'bolt' && dh < 15) { c.puffT -= dt; if (c.puffT <= 0) { c.puffT = 0.12; burst('sand283', c.x, c.y + 0.02, c.z, 1, O.crabRun); } }
          if (dd < 0.12 || (c.toWater && depth(c.x, c.z) > 0.05) || c.t > 6) {
            const was = c.state;
            if (c.toWater && depth(c.x, c.z) > 0.03 && dh < 30) burst('spray', c.x, lv + 0.03, c.z, 2, O.spraySm);
            setC(c, 'in'); c.wait = was === 'bolt' ? rnd(CR.under) : 2 + Math.random() * 3;
          }
          break;
        }
        case 'dead':
          c.roll += (Math.PI - c.roll) * Math.min(1, dt * 12);
          if (c.t > 7) { setC(c, 'gone'); c.again = rnd(CR.again); }
          break;
        case 'gone':
          c.again -= dt;
          if (c.again <= 0 && hyp(c.hx - H.x, c.hz - H.z) > 25) { c.roll = 0; c.x = c.hx; c.z = c.hz; c.sink = 1; setC(c, 'in'); c.wait = 0; }
          break;
      }
      const sinkT = c.state === 'in' || c.state === 'gone' || (c.state === 'dead' && c.t > 6) ? 1 : 0;
      c.sink = clamp(c.sink + clamp(sinkT - c.sink, -dt * 4, dt * (c.state === 'dead' ? 1 : 4)), 0, 1);
      if (c.sink < 0.999 && dh < drawR && n < CAPC) {
        if (c.x !== c.gx || c.z !== c.gz) { c.gx = c.x; c.gz = c.z; c.y = ground(c.x, c.z); }
        drawCrab(c, n); n++;
      }
    }
    CI.body.count = n; CI.claw.count = n;
    if (n) { CI.body.instanceMatrix.needsUpdate = true; CI.claw.instanceMatrix.needsUpdate = true; CI.body.instanceColor.needsUpdate = true; CI.claw.instanceColor.needsUpdate = true; }
  }
  function drawCrab(c, i) {
    const R = CB.R, k = c.roll / Math.PI, s = c.s;
    CT.q.setFromAxisAngle(UP, c.yaw);
    if (c.roll > 1e-3) { CT.q1.setFromAxisAngle(Z1, c.roll); CT.q.multiply(CT.q1); }
    CT.p.set(c.x, c.y + (-CB.minY * (1 - k) + CB.maxY * k) * s - c.sink * CB.h * s * 1.1, c.z);
    CT.s.setScalar(s);
    CT.m.compose(CT.p, CT.q, CT.s);
    CI.body.setMatrixAt(i, CT.m);
    CT.q1.setFromAxisAngle(UP, 0.25); CT.q2.setFromAxisAngle(R.AL, c.th * R.raise);
    CT.q3.copy(R.RL).premultiply(CT.q2).premultiply(CT.q1);
    CT.m2.compose(R.clawPos, CT.q3, CB.clawS).premultiply(R.bodyM).premultiply(CT.m);
    CI.claw.setMatrixAt(i, CT.m2);
    const bt = CR.bodyTint[c.tint], ct = CR.clawTint[c.tint];
    CI.body.setColorAt(i, CT.c.setRGB(bt[0], bt[1], bt[2])); CI.claw.setColorAt(i, CT.c.setRGB(ct[0], ct[1], ct[2]));
  }
  function swingCrab(charge, reach) {
    if (!CI.body) return false;
    const hx = hunter.pos.x, hz = hunter.pos.z, f = hunter.facing;
    let best = null, bd = Infinity;
    for (let i = 0; i < crabs.length; i++) {
      const c = crabs[i];
      if (c.state !== 'out' && c.state !== 'freeze' && c.state !== 'bolt' && c.state !== 'home') continue;
      if (c.sink > 0.5) continue;
      const dx = c.x - hx, dz = c.z - hz, dd = hyp(dx, dz) - CR.radius;
      if (!(dd <= fin(reach, 2.5) + 0.2)) continue;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - f));
      if (ang > 1.1 && dd > 0.4) continue;
      if (dd < bd) { bd = dd; best = c; }
    }
    if (!best) return false;
    killCrab(best, charge);
    return true;
  }
  function killCrab(c, charge) {
    setC(c, 'dead'); c.roll = 0.01; tally.crabs++;
    burst('chip', c.x, c.y + 0.08, c.z, 5, O.chip); burst('sand283', c.x, c.y + 0.03, c.z, 2, O.sandK);
    say(c.x, c.z, 'critClack166', 0.8, false); say(c.x, c.z, 'hit', 0.25 + 0.3 * clamp(fin(charge), 0, 1), false);
    if (G) G.hitstop = Math.max(G.hitstop || 0, 0.04 + clamp(fin(charge), 0, 1) * 0.03);
    if (Math.random() < CR.drop) {
      tally.shells++;
      const to = new THREE.Vector3(c.x, 0, c.z);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.('crabShell', new THREE.Vector3(c.x, c.y + 0.3, c.z), to, 0, false);
      d.saveGame?.('seafin336 uca');
    }
    try { d.onKill?.('uca336', { x: c.x, z: c.z }); } catch (e) { console.warn('[seafin336] onKill', e); }
    d.log?.(`seafin336 潮招き taken (${c.col})`);
  }
  function crabLeave() { if (CI.body) { CI.body.count = 0; CI.claw.count = 0; } }
  const KC = 18, DC = 12;
  const BD = { ready: false, nk: 0, nd: 0, tailZ: -0.3, alpha: BI.tilt, failed: '' };
  const IM = { kB: null, kL: null, kR: null, dk: null };
  const WG = { L: { root: new THREE.Vector3(), phi: 0, psi: 0, k: 1, len: 1 }, R: { root: new THREE.Vector3(), phi: 0, psi: 0, k: 1, len: 1 } };
  const BT = { p: new THREE.Vector3(), s: new THREE.Vector3(), s2: new THREE.Vector3(), q0: new THREE.Quaternion(), q: new THREE.Quaternion(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(),
    e: new THREE.Euler(0, 0, 0, 'YXZ'), m: new THREE.Matrix4(), m2: new THREE.Matrix4(), c: new THREE.Color() };
  const GW = CO.colour;
  const newBird = (kind, mode) => ({ kind, mode, x: 0, y: 0, z: 0, yaw: Math.random() * TAU, pitch: 0, bank: 0, yawV: 0, t: 0, wait: 0, ph: Math.random() * 6, lift: BI.dihedral,
    flapOn: false, flapT: Math.random() * 4, cx: 0, cz: 0, r: 10, a: Math.random() * TAU, dir: Math.random() < 0.5 ? -1 : 1, h: 8, base: SEA, k: Math.random() * 6,
    dip: -1, dipT: 0, dipped: false, fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0, arc: 0, fu: 0, fLen: 1, then: '', sx: 0, sz: 0, syaw: 0, bx: 0, bz: 0, onBar: false,
    hopT: 0, delay: 0, upT: 0, dist: 999, px: 0, pz: 0, py: 0, pyaw: 0, dry: true, dryT: 0, dives: 0, vis: false,
    sy: 0, by: 0, dipW: 0, dipN: 0, wy: SEA, chkT: 0, ahead: true, lx: 0, lz: 0 });
  const gulls = [];
  WHEELS.forEach((w) => {
    const n = LOW ? 1 : GU.wheelN;
    for (let k = 0; k < n; k++) {
      const g = newBird('gull', 'wheel');
      g.cx = w[0]; g.cz = w[1]; g.lx = fin(w[5], w[0]); g.lz = fin(w[6], w[1]); g.r = w[2] * (0.8 + 0.4 * Math.random()); g.h = w[3] + Math.random() * (w[4] - w[3]); g.base = Math.max(SEA, ground(w[0], w[1]));
      g.dipT = rnd(GU.dip); gulls.push(g);
    }
  });
  const nRest = LOW ? GU.lowRest : GU.rest, roostY = Math.max(SEA, ground(GU.roost[0], GU.roost[1]));
  for (let k = 0; k < nRest; k++) {
    let x = GU.roost[0], z = GU.roost[1];
    for (let tries = 0; tries < 6; tries++) {
      const a = k * 2.39996 + tries * 0.9, r = GU.roostR * Math.sqrt((k + 0.5) / nRest) * (1 - tries * 0.12);
      x = GU.roost[0] + Math.sin(a) * r; z = GU.roost[1] + Math.cos(a) * r;
      if (ground(x, z) > SEA + 0.85) break;
    }
    const g = newBird('gull', 'sit');
    g.sx = x; g.sz = z; g.syaw = -Math.PI / 2 + rndS(0.3); g.x = x; g.z = z; g.y = g.sy = ground(x, z); g.yaw = g.syaw;
    if (k < GU.bar.length) { g.bx = GU.bar[k][0]; g.bz = GU.bar[k][1]; g.by = ground(g.bx, g.bz); g.hopT = 3 + Math.random() * 6; } else { g.bx = NaN; g.by = NaN; }
    gulls.push(g);
  }
  const flock = { up: false, callT: rnd(GU.call), cx: GU.roost[0], cz: GU.roost[1] };
  const cors = [];
  const stackTop = (x, z) => { let top = -Infinity; for (let i = 0; i < STACKS329.length; i++) { const s = STACKS329[i], sx = Number.isFinite(s.x) ? s.x : -s.E; if (hyp(sx - x, s.z - z) < s.r * 0.9) top = Math.max(top, s.top); } return top; };
  for (let k = 0; k < (LOW ? Math.min(CO.lowN, CO.perches.length) : CO.perches.length); k++) {
    const p = CO.perches[k], b = newBird('u', 'perch');
    b.px = p[0]; b.pz = p[1]; b.py = Number.isFinite(p[3]) ? p[3] - CO.sink : Math.max(ground(p[0], p[1]), stackTop(p[0], p[1]));
    b.pyaw = Math.atan2(-150 - p[0], 10 - p[1]) + p[2];
    b.x = b.px; b.y = b.py; b.z = b.pz; b.yaw = b.pyaw; b.wait = rnd(CO.trip) * (0.3 + 0.7 * Math.random()); b.dry = Math.random() < 0.5; b.dryT = 10 + Math.random() * 20; b.callT = rnd(CO.call);
    cors.push(b);
  }
  function paint(geo, fn) {
    const P = geo.attributes.position, n = P.count, a = new Float32Array(n * 3), v = new THREE.Vector3(), c = [0, 0, 0];
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); fn(v, c); a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; }
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }
  const setRGB = (c, r, g, b) => { c[0] = r; c[1] = g; c[2] = b; };
  function birdMat(src, name) {
    const m = src.clone();
    if (m.map) m.map = null;
    m.vertexColors = true; m.color.setRGB(1, 1, 1); m.side = THREE.DoubleSide; m.metalness = 0; m.metalnessMap = null;
    if (m.emissive) m.emissive.setRGB(0, 0, 0);
    m.emissiveMap = null; m.aoMap = null;
    if (LOW) { m.normalMap = null; m.roughnessMap = null; }
    if (!m.roughnessMap) m.roughness = 0.8;
    m.name = name; m.needsUpdate = true;
    return m;
  }
  function mergeGeos(list) {
    let nv = 0, ni = 0;
    for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const names = ['position', 'normal', 'uv', 'color'].filter((k) => list.every((g) => g.attributes[k]));
    const out = new THREE.BufferGeometry(), idx = new Uint32Array(ni);
    for (const k of names) {
      const size = list[0].attributes[k].itemSize, arr = new Float32Array(nv * size);
      let o = 0;
      for (const g of list) { const A = g.attributes[k]; for (let i = 0; i < A.count; i++) for (let j = 0; j < size; j++) arr[(o + i) * size + j] = A.getComponent(i, j); o += A.count; }
      out.setAttribute(k, new THREE.BufferAttribute(arr, size));
    }
    let ov = 0, oi = 0;
    for (const g of list) { const P = g.attributes.position; if (g.index) for (let k = 0; k < g.index.count; k++) idx[oi + k] = g.index.getX(k) + ov; else for (let k = 0; k < P.count; k++) idx[oi + k] = ov + k; oi += g.index ? g.index.count : P.count; ov += P.count; }
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    out.computeBoundingBox(); out.computeBoundingSphere();
    return out;
  }
  async function loadBirds() {
    const L = new GLTFLoader();
    const [kg, dg] = await Promise.all([L.loadAsync('assets/models/kite.glb'), L.loadAsync('assets/models/duck.glb')]);
    const ks = kg.scene, ds = dg.scene;
    ks.updateMatrixWorld(true); ds.updateMatrixWorld(true);
    const kb = ks.getObjectByName('Body'), kl = ks.getObjectByName('WingL'), kr = ks.getObjectByName('WingR');
    if (!kb || !kl || !kr || !kb.isMesh || !kl.isMesh || !kr.isMesh) throw new Error('kite.glb: no Body / WingL / WingR');
    const db = ds.getObjectByName('Body'), dh = ds.getObjectByName('Head');
    if (!db || !db.isMesh) throw new Error('duck.glb: no Body');
    const gB = kb.geometry.clone().applyMatrix4(kb.matrixWorld);
    {
      const P = gB.attributes.position; let my = 0, mz = 0;
      for (let i = 0; i < P.count; i++) { my += P.getY(i); mz += P.getZ(i); }
      my /= P.count; mz /= P.count;
      let syy = 0, szz = 0, syz = 0;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i) - my, z = P.getZ(i) - mz; syy += y * y; szz += z * z; syz += y * z; }
      const a = 0.5 * Math.atan2(2 * syz, syy - szz);
      if (Number.isFinite(a) && Math.abs(a) < 0.8) BD.alpha = a;
    }
    const ca = Math.cos(BD.alpha), sa = Math.sin(BD.alpha);
    const FIX = new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -sa, ca), new THREE.Vector3(0, ca, sa));
    const along = (v) => v.y * ca + v.z * sa;
    let s0 = Infinity, s1 = -Infinity;
    { const P = gB.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const s = along(v); if (s < s0) s0 = s; if (s > s1) s1 = s; } }
    paint(gB, (v, c) => { const s = along(v); if (s > s1 - 0.022) setRGB(c, 0.8, 0.6, 0.05); else if (s < s0 + 0.05) setRGB(c, 0.035, 0.035, 0.035); else setRGB(c, 0.86, 0.86, 0.85); });
    gB.applyMatrix4(FIX);
    gB.computeBoundingBox(); BD.tailZ = gB.boundingBox.min.z;
    const wing = (mesh, W) => {
      const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld), rootM = new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld);
      g.translate(-rootM.x, -rootM.y, -rootM.z);
      const P = g.attributes.position, v = new THREE.Vector3();
      let len = 0; for (let i = 0; i < P.count; i++) len = Math.max(len, v.fromBufferAttribute(P, i).length());
      paint(g, (u, c) => { const r = u.length() / Math.max(len, 1e-3), k = r < 0.62 ? 0 : r > 0.8 ? 1 : (r - 0.62) / 0.18, gr = 0.3 + (0.03 - 0.3) * k * k * (3 - 2 * k); setRGB(c, gr, gr, gr * 1.02); });
      g.applyMatrix4(FIX);
      W.root.copy(rootM).applyMatrix4(FIX);
      let far = 0; const tip = new THREE.Vector3();
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(g.attributes.position, i); const q = v.length(); if (q > far) { far = q; tip.copy(v); } }
      const lh = hyp(tip.x, tip.z);
      W.phi = Math.atan2(tip.z, Math.abs(tip.x)); W.psi = Math.atan2(tip.y, lh); W.len = far;
      return g;
    };
    const gL = wing(kl, WG.L), gR = wing(kr, WG.R), lm = (WG.L.len + WG.R.len) / 2;
    WG.L.k = lm / Math.max(WG.L.len, 1e-3); WG.R.k = lm / Math.max(WG.R.len, 1e-3);
    const dParts = [];
    const gDb = db.geometry.clone().applyMatrix4(db.matrixWorld);
    paint(gDb, (v, c) => { if (v.z < -0.24 && v.y > 0.06) setRGB(c, 0.03, 0.03, 0.03); else if (v.y > 0.18 && v.z < 0.06) setRGB(c, 0.2, 0.2, 0.21); else setRGB(c, 0.86, 0.86, 0.85); });
    dParts.push(gDb);
    if (dh && dh.isMesh) { const gDh = dh.geometry.clone().applyMatrix4(dh.matrixWorld); paint(gDh, (v, c) => { if (v.z > 0.165) setRGB(c, 0.8, 0.6, 0.05); else setRGB(c, 0.86, 0.86, 0.85); }); dParts.push(gDh); }
    const gD = mergeGeos(dParts);
    const kMat = birdMat(kb.material, 'Seafin336 bird (kite)'), dMat = birdMat(db.material, 'Seafin336 bird (duck)');
    const list = [];
    for (const m of [kMat, dMat]) for (const k of ['normalMap', 'roughnessMap']) if (m[k] && m[k].isTexture && !list.includes(m[k])) { d.warm?.(m[k]); list.push(m[k]); }
    if (list.length && d.warmWait) { try { await d.warmWait(list); } catch {   } }
    const grp = new THREE.Group(); grp.name = 'Seafin336 birds';
    const mk = (g, mat, cap, name) => {
      const im = new THREE.InstancedMesh(g, mat, cap);
      im.name = name; im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for (let i = 0; i < cap; i++) im.setColorAt(i, BT.c.setRGB(1, 1, 1));
      im.instanceColor.setUsage(THREE.DynamicDrawUsage);
      grp.add(im);
      return im;
    };
    IM.kB = mk(gB, kMat, KC, 'Seafin336 bird body'); IM.kL = mk(gL, kMat, KC, 'Seafin336 bird wing L'); IM.kR = mk(gR, kMat, KC, 'Seafin336 bird wing R'); IM.dk = mk(gD, dMat, DC, 'Seafin336 bird at rest');
    root.add(grp);
    d.warmProg?.(grp);
    BD.ready = true;
    d.log?.(`seafin336 birds: kite tilt ${BD.alpha.toFixed(3)}, wings L ${WG.L.phi.toFixed(2)}/${WG.L.psi.toFixed(2)} R ${WG.R.phi.toFixed(2)}/${WG.R.psi.toFixed(2)}`);
  }
  loadBirds().catch((e) => { BD.failed = String(e && e.message || e); console.warn('[seafin336] no birds: ' + BD.failed); });
  function putKite(M, sweep, lift, kw, cr, cg, cb) {
    const i = BD.nk;
    IM.kB.setMatrixAt(i, M);
    BT.qa.setFromAxisAngle(UP, wingTurn336(WG.L.phi, sweep, true)); BT.qb.setFromAxisAngle(Z1, lift - WG.L.psi);
    BT.q.multiplyQuaternions(BT.qb, BT.qa); BT.s2.setScalar(WG.L.k * kw);
    BT.m2.compose(WG.L.root, BT.q, BT.s2).premultiply(M); IM.kL.setMatrixAt(i, BT.m2);
    BT.qa.setFromAxisAngle(UP, wingTurn336(WG.R.phi, sweep, false)); BT.qb.setFromAxisAngle(Z1, WG.R.psi - lift);
    BT.q.multiplyQuaternions(BT.qb, BT.qa); BT.s2.setScalar(WG.R.k * kw);
    BT.m2.compose(WG.R.root, BT.q, BT.s2).premultiply(M); IM.kR.setMatrixAt(i, BT.m2);
    BT.c.setRGB(cr, cg, cb); IM.kB.setColorAt(i, BT.c); IM.kL.setColorAt(i, BT.c); IM.kR.setColorAt(i, BT.c);
    BD.nk++;
  }
  function drawFly(b, s, cr, cg, cb, sweep) {
    if (BD.nk >= KC) return;
    BT.e.set(b.pitch, b.yaw, b.bank, 'YXZ'); BT.q0.setFromEuler(BT.e);
    BT.p.set(b.x, b.y, b.z); BT.s.setScalar(s); BT.m.compose(BT.p, BT.q0, BT.s);
    putKite(BT.m, sweep, b.lift, 1, cr, cg, cb);
  }
  function drawUpright(b, s, cr, cg, cb) {
    if (BD.nk >= KC) return;
    BT.e.set(-Math.PI / 2 + BI.lean, b.yaw, 0, 'YXZ'); BT.q0.setFromEuler(BT.e);
    BT.p.set(b.x, b.y - BD.tailZ * s * Math.cos(BI.lean) + 0.02, b.z); BT.s.setScalar(s); BT.m.compose(BT.p, BT.q0, BT.s);
    if (b.dry) putKite(BT.m, BI.dry, BI.dihedral * 2 + 0.05 * Math.sin(b.t * 0.8), 1, cr, cg, cb);
    else putKite(BT.m, BI.fold, 0, BI.foldLen, cr, cg, cb);
  }
  function drawSit(b, s, y, cr, cg, cb) {
    if (BD.nd >= DC) return;
    BT.q0.setFromAxisAngle(UP, b.yaw); BT.p.set(b.x, y, b.z); BT.s.setScalar(s); BT.m.compose(BT.p, BT.q0, BT.s);
    IM.dk.setMatrixAt(BD.nd, BT.m); IM.dk.setColorAt(BD.nd, BT.c.setRGB(cr, cg, cb));
    BD.nd++;
  }
  function moveBird(b, x, y, z, dt) {
    const vx = (x - b.x) / dt, vy = (y - b.y) / dt, vz = (z - b.z) / dt, hs = hyp(vx, vz);
    b.x = x; b.y = y; b.z = z;
    if (hs > 0.3 && hs < 60) {
      const yaw = Math.atan2(vx, vz), dy = wrap(yaw - b.yaw);
      b.yaw = yaw;
      b.yawV += (clamp(dy / dt, -3, 3) - b.yawV) * Math.min(1, dt * 4);
      b.bank += (clamp(-Math.atan(hs * b.yawV / 9.8), -0.7, 0.7) - b.bank) * Math.min(1, dt * 3);
      b.pitch += (clamp(Math.atan2(-vy, hs), -0.45, 0.45) + 0.04 - b.pitch) * Math.min(1, dt * 3);
    }
  }
  function flap(b, dt, force, rate) {
    b.flapT -= dt;
    if (b.flapT <= 0) { b.flapOn = !b.flapOn; b.flapT = b.flapOn ? 0.8 + Math.random() * 1.4 : 2 + Math.random() * 5; }
    if (force || b.flapOn) { b.ph += dt * rate; b.lift = BI.dihedral + 0.55 * Math.sin(b.ph); }
    else b.lift += (BI.dihedral + 0.03 * Math.sin(b.t * 1.3) - b.lift) * Math.min(1, dt * 5);
  }
  function flyStart(b, tx, ty, tz, arc, then) {
    b.fx = b.x; b.fy = b.y; b.fz = b.z; b.tx = tx; b.ty = ty; b.tz = tz; b.arc = arc; b.fu = 0; b.fLen = Math.max(1, hyp(tx - b.x, tz - b.z));
    b.then = then; b.mode = 'fly'; b.t = 0;
  }
  function flyStep(b, dt, speed) {
    b.fu = Math.min(1, b.fu + speed * dt / b.fLen);
    const u = b.fu, e = u * u * (3 - 2 * u);
    moveBird(b, b.fx + (b.tx - b.fx) * u, b.fy + (b.ty - b.fy) * e + b.arc * Math.sin(Math.PI * u), b.fz + (b.tz - b.fz) * u, dt);
    return u >= 1;
  }
  const nearLord = (x, z) => { const cb = crabLord(); return !!(cb && cb.out && hyp(x - cb.x, z - cb.z) < CRAB331.area.r + 6); };
  function flush() {
    let n = 0;
    for (let i = 0; i < gulls.length; i++) {
      const g = gulls[i];
      if (g.mode === 'wheel' || g.mode === 'circle' || g.mode === 'up') continue;
      g.mode = 'up'; g.delay = Math.random() * 0.6; g.t = 0; n++;
    }
    if (!n) return false;
    flock.up = true; tally.flushes++;
    say(flock.cx, flock.cz, 'critFlush218', 1); say(flock.cx, flock.cz, 'gull336', 1, 3, true);
    d.log?.('seafin336 the gulls go up');
    return true;
  }
  function gullStep(g, dt) {
    g.t += dt;
    if (g.mode === 'wheel' || g.mode === 'circle') {
      const sp = GU.speed * (g.mode === 'circle' ? 0.85 : 1);
      g.a += g.dir * sp / g.r * dt;
      const k = g.mode === 'wheel' ? ebbK() : 0, cx = g.cx + (g.lx - g.cx) * k, cz = g.cz + (g.lz - g.cz) * k;
      const x = cx + Math.sin(g.a) * g.r, z = cz + Math.cos(g.a) * g.r;
      let y = g.base + g.h + Math.sin(g.a * 2 + g.k) * 0.8, force = false;
      if (g.mode === 'wheel') {
        if (g.dip >= 0) {
          g.dip += dt / 3.2;
          if (g.dip >= 1) g.dip = -1;
          else {
            if (g.dip >= g.dipN) { g.dipN = g.dip + 0.08; g.dipW = water(x, z); }
            const w = g.dipW;
            y += (w + 0.35 - y) * Math.sin(Math.PI * g.dip); force = g.dip > 0.5 && g.dip < 0.8;
            if (g.dip > 0.5 && !g.dipped) { g.dipped = true; if (hyp(x - H.x, z - H.z) < 60 && depth(x, z) > 0.05) burst('spray', x, w + 0.05, z, 3, O.dip); }
          }
        } else {
          g.dipT -= dt;
          if (g.dipT <= 0) {
            g.dipT = rnd(GU.dip);
            const ab = g.a + g.dir * sp / g.r * 1.6;
            if (!nearLord(x, z) && depth(cx + Math.sin(ab) * g.r, cz + Math.cos(ab) * g.r) > 0.3) { g.dip = 0; g.dipN = 0; g.dipped = false; }
          }
        }
      } else {
        g.upT -= dt; force = g.t < 2;
        if (g.upT <= 0 && (H.dead || hyp(g.sx - H.x, g.sz - H.z) > GU.flush[0] * 1.3)) { flyStart(g, g.sx, g.sy, g.sz, 0, 'sit'); g.onBar = false; return; }
      }
      moveBird(g, x, y, z, dt);
      flap(g, dt, force, 9.5);
      return;
    }
    if (g.mode === 'up') {
      if (g.t < g.delay) return;
      g.cx = flock.cx; g.cz = flock.cz; g.r = 12 + Math.random() * 6; g.h = 6 + Math.random() * 6; g.base = roostY;
      g.a = Math.atan2(g.x - g.cx, g.z - g.cz); g.dir = Math.random() < 0.5 ? -1 : 1; g.upT = rnd(GU.up);
      flyStart(g, g.cx + Math.sin(g.a + g.dir * 0.6) * g.r, g.base + g.h, g.cz + Math.cos(g.a + g.dir * 0.6) * g.r, 0, 'circle');
      g.a += g.dir * 0.6;
      return;
    }
    if (g.mode === 'fly') {
      flap(g, dt, true, 9.5);
      if (flyStep(g, dt, g.then === 'circle' ? 6 : 7)) {
        g.mode = g.then; g.t = 0;
        if (g.mode === 'sit') { g.yaw = g.onBar ? g.yaw : g.syaw; g.pitch = 0; g.bank = 0; g.hopT = 4 + Math.random() * 8; }
      }
      return;
    }
    if (g.onBar) { g.x = g.bx; g.z = g.bz; g.y = g.by; } else { g.x = g.sx; g.z = g.sz; g.y = g.sy; }
    if (Number.isFinite(g.bx)) {
      g.hopT -= dt;
      const dry = barDry329();
      if (!dry && g.onBar) g.hopT = Math.min(g.hopT, 0.5 + Math.random());
      if (g.hopT <= 0) {
        g.hopT = 4 + Math.random() * 8;
        if (dry && !g.onBar && !flock.up) { g.onBar = true; flyStart(g, g.bx, g.by, g.bz, 2.2, 'sit'); }
        else if (!dry && g.onBar) { g.onBar = false; flyStart(g, g.sx, g.sy, g.sz, 2.2, 'sit'); }
      }
    }
  }
  function outPoint(b, far) {
    const a0 = Math.atan2(b.px + 150, b.pz - 10);
    for (let k = 0; k < 6; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.6 + rndS(0.3), r = far + rnd(CO.out);
      const x = b.px + Math.sin(a) * r, z = b.pz + Math.cos(a) * r;
      if (depth(x, z) > 0.8) { tmpF.set(x, 0, z); return true; }
    }
    return false;
  }
  function wet(b, need, dt) {
    b.chkT -= dt;
    if (b.chkT > 0) return;
    b.chkT = 0.2;
    b.ahead = depth(b.x + Math.sin(b.yaw), b.z + Math.cos(b.yaw)) > need;
    b.wy = water(b.x, b.z);
  }
  function corStep(b, dt) {
    b.t += dt;
    const dh = hyp(b.x - H.x, b.z - H.z), dp = hyp(b.px - H.x, b.pz - H.z);
    switch (b.mode) {
      case 'perch':
        b.x = b.px; b.y = b.py; b.z = b.pz; b.yaw = b.pyaw; b.pitch = 0; b.bank = 0;
        b.dryT -= dt; if (b.dryT <= 0) { b.dry = !b.dry; b.dryT = 15 + Math.random() * 25; }
        b.callT -= dt; if (b.callT <= 0) { b.callT = rnd(CO.call); if (dh < 70) say(b.x, b.z, 'u336', 0.8); }
        if (!H.dead && dh < CO.flee) { if (outPoint(b, 22)) { flyStart(b, tmpF.x, water(tmpF.x, tmpF.z) - 0.1, tmpF.z, 1.5, 'away'); say(b.x, b.z, 'u336', 1); } }
        else if (b.t > b.wait) { b.wait = rnd(CO.trip); if (outPoint(b, 4)) { b.dives = 0; flyStart(b, tmpF.x, water(tmpF.x, tmpF.z) - 0.1, tmpF.z, 1.2, 'swim'); } else b.t = 0; }
        break;
      case 'fly':
        b.ph += dt * 11; b.lift = BI.dihedral + 0.5 * Math.sin(b.ph);
        if (flyStep(b, dt, 9)) {
          b.mode = b.then; b.t = 0; b.pitch = 0; b.bank = 0;
          if (b.mode === 'swim' || b.mode === 'away') { b.wait = rnd(CO.swimT); b.chkT = 0; if (dh < 60) burst('spray', b.x, water(b.x, b.z) + 0.04, b.z, 6, O.spraySm); }
          else if (b.mode === 'perch') { b.dry = true; b.dryT = 20 + Math.random() * 20; b.wait = rnd(CO.trip); }
        }
        break;
      case 'swim': case 'away': {
        let a = b.yaw;
        if (b.mode === 'away') a = Math.atan2(b.x - H.x, b.z - H.z);
        b.yaw += clamp(wrap(a - b.yaw), -0.6 * dt, 0.6 * dt);
        const v = b.mode === 'away' ? 0.6 : 0.35;
        wet(b, 0.6, dt);
        if (b.ahead) { b.x += Math.sin(b.yaw) * v * dt; b.z += Math.cos(b.yaw) * v * dt; } else b.yaw += 1.5 * dt;
        b.y += (b.wy - b.y) * Math.min(1, dt * 5);
        if (b.mode === 'away') { if (b.t > 20 && dp > 30) flyStart(b, b.px, b.py, b.pz, 1.5, 'perch'); break; }
        if (H.swim && dh < CO.flee * 0.7) { b.mode = 'dive'; b.t = 0; b.wait = rnd(CO.dive); break; }
        if (b.t > b.wait) {
          if (b.dives < 2) { b.mode = 'dive'; b.t = 0; b.wait = rnd(CO.dive); b.dives++; tally.dives++; if (dh < 60) { say(b.x, b.z, 'critSplash219', 0.5); burst('spray', b.x, b.y + 0.04, b.z, 4, O.spraySm); } }
          else flyStart(b, b.px, b.py, b.pz, 1.5, 'perch');
        }
        break;
      }
      case 'dive': {
        b.yaw += rndS(0.6) * dt;
        wet(b, 0.8, dt);
        if (b.ahead) { b.x += Math.sin(b.yaw) * 0.8 * dt; b.z += Math.cos(b.yaw) * 0.8 * dt; } else b.yaw += 2 * dt;
        b.y = b.wy;
        if (b.t > b.wait) { b.mode = 'swim'; b.t = 0; b.wait = rnd(CO.swimT); if (dh < 60) { burst('spray', b.x, b.y + 0.03, b.z, 3, O.spraySm); burst('foam', b.x, b.y + 0.01, b.z, 2, O.foam); } }
        break;
      }
    }
  }
  function birdTick(dt) {
    if (!BD.ready) return;
    BD.nk = 0; BD.nd = 0;
    const fr = H.v > FA.run ? GU.flush[1] : GU.flush[0];
    if (!H.dead) for (let i = 0; i < gulls.length; i++) { const g = gulls[i]; if (g.mode === 'sit' && hyp(g.x - H.x, g.z - H.z) < fr) { flush(); break; } }
    let down = true;
    const gd = LOW ? GU.lowDraw : GU.draw, cd = LOW ? CO.lowDraw : CO.draw;
    for (let i = 0; i < gulls.length; i++) {
      const g = gulls[i];
      gullStep(g, dt);
      if (g.mode !== 'sit') down = down && g.mode === 'wheel';
      g.dist = hyp(g.x - H.x, g.z - H.z); g.vis = g.dist < gd;
      if (!g.vis) continue;
      if (g.mode === 'sit' || (g.mode === 'up' && g.t < g.delay)) drawSit(g, GU.sit, g.y, 1, 1, 1);
      else drawFly(g, GU.kite, 1, 1, 1, BI.glide);
    }
    if (down) flock.up = false;
    flock.callT -= dt;
    if (flock.callT <= 0) {
      flock.callT = flock.up ? 1 + Math.random() * 2 : rnd(GU.call);
      const g = gulls[Math.floor(Math.random() * gulls.length)];
      if (g && g.dist < GU.callR) say(g.x, g.z, 'gull336', 0.7, 1 + Math.floor(Math.random() * 3), false);
    }
    for (let i = 0; i < cors.length; i++) {
      const b = cors[i];
      corStep(b, dt);
      b.dist = hyp(b.x - H.x, b.z - H.z); b.vis = b.dist < cd && b.mode !== 'dive';
      if (!b.vis) continue;
      if (b.mode === 'perch') drawUpright(b, CO.kite, GW[0], GW[1], GW[2]);
      else if (b.mode === 'fly') drawFly(b, CO.kite, GW[0], GW[1], GW[2], -0.05);
      else drawSit(b, CO.swim, b.y - 0.14 * CO.swim, GW[0], GW[1], GW[2]);
    }
    IM.kB.count = IM.kL.count = IM.kR.count = BD.nk; IM.dk.count = BD.nd;
    if (BD.nk) {
      IM.kB.instanceMatrix.needsUpdate = true; IM.kL.instanceMatrix.needsUpdate = true; IM.kR.instanceMatrix.needsUpdate = true;
      IM.kB.instanceColor.needsUpdate = true; IM.kL.instanceColor.needsUpdate = true; IM.kR.instanceColor.needsUpdate = true;
    }
    if (BD.nd) { IM.dk.instanceMatrix.needsUpdate = true; IM.dk.instanceColor.needsUpdate = true; }
  }
  function birdLeave() { if (BD.ready) { IM.kB.count = IM.kL.count = IM.kR.count = 0; IM.dk.count = 0; } }
  let heron = false;
  if (WILD218.on && WILD219.on) { const C = crit(); if (C && C.loadZones) heron = C.loadZones([{ kind: 'heron', centre: S6.heron.at, radius: S6.heron.r, count: 1 }]) > 0; }
  const OTS = { on: false, root: null, body: null, fish: null, s: Math.random() * 60, L: loopLen336(OT.path), x: OT.path[0][0], z: OT.path[0][1], y: SEA, facing: 0, dirS: 1,
    state: 'swim', t: 0, wait: rnd(OT.every), sub: 0, roll: 0, wakeT: 0, voiceT: 0, eatT: 0, dist: 999, P: { x: 0, z: 0, dx: 1, dz: 0 }, wT: 0, wy: SEA, W: SEA };
  function buildOtter(src, raw) {
    const m = src.clone(true);
    m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
    let fish = null;
    m.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    for (const c of m.children) if (!c.isMesh && c.children.length) fish = c;
    if (fish) { fish.visible = false; fish.position.set(0, 0.2, 0.47); fish.rotation.set(0, 0, 0); fish.scale.setScalar(1); }
    const g = new THREE.Group(); g.name = 'Seafin336 otter'; g.visible = false;
    const body = new THREE.Group(); g.add(body); body.add(m);
    root.add(g);
    OTS.root = g; OTS.body = body; OTS.fish = fish; OTS.on = true;
    if (raw) d.warmProg?.(g);
  }
  try {
    const w = d.wild ? d.wild() : null, o = w && Array.isArray(w.list) ? w.list.find((c) => c.kind === 'otter' && c.model) : null;
    if (o) buildOtter(o.model, false);
    else {
      new GLTFLoader().loadAsync('assets/models/wild236.glb').then((g) => { const m = g.scene.getObjectByName('Otter236'); if (m) buildOtter(m, true); })
        .catch(() => { d.log?.('seafin336 no otter (wild236.glb)'); });
    }
  } catch (e) { console.warn('[seafin336] no otter: ' + (e && e.message)); }
  function otterUnder(away) {
    const o = OTS;
    o.state = away ? 'flee' : 'dive'; o.t = 0; o.wait = away ? rnd(OT.away) : rnd(OT.dive);
    if (o.fish) o.fish.visible = false;
    if (o.dist < 60) { burst('spray', o.x, o.y + 0.2, o.z, away ? 8 : 4, O.spray); say(o.x, o.z, 'otterSplash236', away ? 0.9 : 0.5); }
    if (away) {
      loopAt336(OT.path, o.s + 2, o.P, o.L); const a = hyp(o.P.x - H.x, o.P.z - H.z);
      loopAt336(OT.path, o.s - 2, o.P, o.L); const b = hyp(o.P.x - H.x, o.P.z - H.z);
      o.dirS = a >= b ? 1 : -1;
      if (o.dist < 60) say(o.x, o.z, 'otter236', 1, true);
      tally.otterFlees++;
    } else tally.otterDives++;
  }
  function otterUp() {
    const o = OTS;
    if (o.dist < 60) { burst('spray', o.x, o.y + 0.25, o.z, 5, O.spraySm); burst('foam', o.x, o.y + 0.22, o.z, 3, O.foam); }
    if (o.state === 'dive' && Math.random() < OT.fish && o.fish) { o.state = 'eat'; o.t = 0; o.wait = rnd(OT.eat); o.fish.visible = true; o.fish.scale.setScalar(1); o.voiceT = 1; tally.otterEats++; }
    else { o.state = 'swim'; o.t = 0; o.wait = rnd(OT.every); }
  }
  function otterTick(dt) {
    if (!OTS.on) return;
    const o = OTS;
    o.t += dt;
    o.dist = hyp(o.x - H.x, o.z - H.z);
    const wary = H.swim ? OT.wary[0] : OT.wary[1];
    if (!H.dead && o.dist < wary && (o.state === 'swim' || o.state === 'eat')) otterUnder(true);
    let v = OT.speed, subT = 0;
    if (o.state === 'swim') { if (o.t > o.wait) otterUnder(false); }
    else if (o.state === 'dive') { v = 1.2; subT = -0.9; if (o.t > o.wait) otterUp(); }
    else if (o.state === 'flee') { v = 2; subT = -0.9; if (o.t > o.wait && o.dist > wary + 4) otterUp(); }
    else if (o.state === 'eat') {
      v = 0.12;
      if (o.fish) o.fish.scale.setScalar(Math.max(0.25, 1 - o.t / o.wait * 0.75));
      o.voiceT -= dt; if (o.voiceT <= 0) { o.voiceT = 1.5 + Math.random() * 1.5; if (o.dist < 40) say(o.x, o.z, 'otter236', 0.5, false); }
      if (o.t > o.wait) { o.state = 'swim'; o.t = 0; o.wait = rnd(OT.every); if (o.fish) o.fish.visible = false; }
    }
    o.s += v * dt * o.dirS;
    o.sub += clamp(subT - o.sub, -dt * 2.5, dt * 2.5);
    loopAt336(OT.path, o.s, o.P, o.L);
    o.x = o.P.x; o.z = o.P.z;
    o.facing += clamp(wrap(Math.atan2(o.P.dx * o.dirS, o.P.dz * o.dirS) - o.facing), -2 * dt, 2 * dt);
    o.wT -= dt;
    if (o.wT <= 0) { o.wT = 0.1; o.wy = o.dist < OT.draw ? water(o.x, o.z) : TIDE329.level; }
    o.W += (o.wy - o.W) * Math.min(1, dt * 8);
    const W = o.W;
    o.y = W - OT.float + o.sub;
    o.roll += ((o.state === 'eat' ? Math.PI : 0) - o.roll) * Math.min(1, dt * 5);
    const rk = o.roll / Math.PI;
    o.body.rotation.set(-0.25 * rk, 0, o.roll); o.body.position.y = 0.26 * rk;
    if (o.fish && o.state === 'eat') o.fish.position.set(0, -0.02, 0.22);
    else if (o.fish) o.fish.position.set(0, 0.2, 0.47);
    o.root.position.set(o.x, o.y, o.z); o.root.rotation.y = o.facing;
    const vis = o.dist < OT.draw && o.sub > -0.5;
    if (o.root.visible !== vis) o.root.visible = vis;
    if (vis && o.state === 'swim' && o.dist < 40) { o.wakeT -= dt; if (o.wakeT <= 0) { o.wakeT = 0.35; burst('wake', o.x - Math.sin(o.facing) * 0.4, W + 0.02, o.z - Math.cos(o.facing) * 0.4, 1, O.wake); } }
  }
  function otterLeave() { if (OTS.on) OTS.root.visible = false; }
  function arrive() {
    root.visible = true;
    if (young7 && Bo.alive) placeFamily();
    d.log?.('seafin336 at the bay (tide ' + tideWord329() + ')');
  }
  function leave() {
    root.visible = false; sow.visible = false;
    if (Bo.alive) Bo.state = 'off';
    youngGone();
    crabLeave(); birdLeave(); otterLeave();
  }
  function seeTick() {
    const M = d.map ? d.map() : null;
    if (!M || typeof M.see !== 'function') return;
    if (Bo.alive && sow.visible && Bo.dist < S6.see) M.see('boar');
    for (let i = 0; i < crabs.length; i++) { const c = crabs[i]; if (c.sink < 0.5 && (c.state === 'out' || c.state === 'freeze' || c.state === 'bolt') && hyp(c.x - H.x, c.z - H.z) < S6.see) { M.see('uca336'); break; } }
    for (let i = 0; i < gulls.length; i++) if (gulls[i].vis && gulls[i].dist < S6.seeBird) { M.see('umineko336'); break; }
    for (let i = 0; i < cors.length; i++) if (cors[i].vis && cors[i].dist < S6.seeBird) { M.see('umiu336'); break; }
    if (OTS.on && OTS.root.visible && OTS.dist < S6.see) M.see('otter');
  }
  function update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    clk += dt;
    try {
      track(dt);
      const at = Number.isFinite(H.x + H.z) && (H.x < (H.at ? S6.sleep : S6.wake) || (SOUTH361.on && H.x < SW[2] && H.z < (H.at ? SW[1] : SW[0])) || (!!EW && H.x < EW[2] && H.z < (H.at ? EW[1] : EW[0])));
      if (at !== H.at) { H.at = at; if (at) arrive(); else leave(); }
      if (!at) { famIdle(dt); return; }
      famTick(dt);
      crabTick(dt);
      birdTick(dt);
      otterTick(dt);
      seeT -= dt; if (seeT <= 0) { seeT = 0.5; seeTick(); }
    } catch (e) { if (errN++ < 3) console.warn('[seafin336] frame', e); }
  }
  function swing(charge, reach) {
    if (!H.at) return false;
    return swingSow(charge, reach) || swingCrab(charge, reach);
  }
  function chain(b0) {
    if (!b0 || b0.__x336) return;
    b0.__x336 = true;
    const b = { swing: b0.swing };
    b0.swing = (charge, reach, opt) => b.swing(charge, reach, opt) || swing(charge, reach);
  }
  const r2 = (v) => Math.round(fin(v) * 100) / 100;
  function place(x, z, fx, fz) {
    hunter.pos.set(x, ground(x, z), z); hunter.vel?.set(0, 0, 0);
    hunter.facing = Math.atan2(fx - x, fz - z);
    H.px = NaN; H.v = 0;
    return { x: r2(x), z: r2(z) };
  }
  function spotNear(cx, cz, r) {
    const g0 = ground(cx, cz);
    let best = null, bs = Infinity;
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * TAU, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, g = ground(x, z);
      if (depth(x, z) > 0.05) continue;
      const s = Math.abs(g - g0);
      if (s < bs) { bs = s; best = [x, z]; }
    }
    return best || [cx + r, cz];
  }
  const api = {
    update, swing, engage, chain,
    get at() { return H.at; }, get sow() { return Bo; }, get crabs() { return crabs; }, get gulls() { return gulls; }, get cormorants() { return cors; }, get otter() { return OTS; }, tally,
    info() {
      const u = tideU(), nt = nextTurn336(u), C = crit();
      return {
        at: H.at, v: r2(H.v),
        tide: { word: tideWord329(), phase: r2(u), level: r2(TIDE329.level - SEA), familyDown: nt.down, turnIn: Math.round(nt.in * PERIOD), barDry: barDry329() },
        family: { built: !!young7, motion: !!M8, state: Bo.state, x: r2(Bo.x), z: r2(Bo.z), hp: Bo.hp, rage: Bo.rage, alive: Bo.alive, dist: r2(Bo.dist), drawn: sow.visible, young: fam.n,
          piglets: fam.pk ? fam.pk.members.map((c) => ({ id: c.id, state: c.state, alive: c.alive, x: r2(c.x), z: r2(c.z) })) : [], critters: !!C },
        crabs: { built: !!CI.body, drawn: CI.body ? CI.body.count : 0, n: crabs.length, states: crabs.map((c) => c.col + ':' + c.state) },
        gulls: { built: BD.ready, failed: BD.failed, flockUp: flock.up, modes: gulls.map((g) => g.mode + (g.onBar ? '(bar)' : '')), drawn: BD.ready ? IM.kB.count + IM.dk.count : 0 },
        cormorants: { modes: cors.map((b) => b.mode + (b.mode === 'perch' ? (b.dry ? '(dry)' : '(folded)') : '')) },
        otter: { built: OTS.on, state: OTS.state, x: r2(OTS.x), z: r2(OTS.z), dist: r2(OTS.dist), drawn: OTS.on && OTS.root.visible },
        heron, tally: { ...tally },
      };
    },
    toFamily() {
      if (!H.at) { place(-60, 66, -120, 66); track(1 / 60); H.at = true; arrive(); }
      const s = spotNear(Bo.x, Bo.z, 16); return place(s[0], s[1], Bo.x, Bo.z);
    },
    toCrabs(id) { const col = COLS.find((c) => c.id === id) || COLS[0]; const s = spotNear(col.at[0], col.at[1], 10); return place(s[0], s[1], col.at[0], col.at[1]); },
    toGulls() { return place(-182, 17.5, GU.roost[0], GU.roost[1]); },
    toCormorants(south) { return south ? place(-180, -140, -196, -166) : place(-185, 135, -212, 148); },
    toOtter() { return place(-176, -120, OTS.x, OTS.z); },
    low() { tideSet329(0.25); return tideWord329(); }, high() { tideSet329(0.75); return tideWord329(); }, tide(u) { tideSet329(fin(u)); return tideWord329(); },
    family() { if (young7) { newFamily(); if (H.at) placeFamily(); } return Bo.state; },
    fight() { if (Bo.alive && Bo.state !== 'off' && Bo.state !== 'gone') fightStart(); return Bo.state; },
    flush, otterDive() { if (OTS.on) otterUnder(false); return OTS.state; },
  };
  if (typeof window !== 'undefined') window.__seafin336 = api;
  d.log?.(`seafin336 built: sow ${young7 ? (M8 ? 'with motion' : 'plain') : 'none'}, 潮招き ${crabs.length}, gulls ${gulls.length}, cormorants ${cors.length}, heron ${heron}, otter ${OTS.on ? 'yes' : 'pending'}`);
  return api;
}
