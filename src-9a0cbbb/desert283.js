import * as THREE from 'three';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { impactStop } from './fx.js';
import { heightAt, resolveCircle } from './world.js';
import { WIDE281 } from './wide281.js';
import { desertFog281 } from './wide281-view.js';
import {
  DESERT283, RECIPES283, desert283State, canMake283, make283, talk283, lines283, sense283, pick283, cutMul283, drops283,
  hittable283, opening283, crest283, onSand283,
} from './desert283-data.js';
import { nearbyDrops287 } from './desert-loot287.js';
import { makeDesertSky283, desertSkyFrame283, desertSky283 } from './desert283-view.js';
import { SAND_SFX, installSand283, windFrame283, wind283 } from './desert283-audio.js';
import { DESERT285, rad285 } from './desert285-data.js';
import { DESERT287, APPLIED, apply287, next287 } from './desert287-data.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (a, b) => a + Math.random() * (b - a);
const sm = (t) => '<br><small style="letter-spacing:0">' + t + '</small>';
const ITEM_NAMES = { hide: '猪の皮', sunaScale283: '砂鱗', sunaFang283: '砂牙', lordScale326: '大鱗', lordJaw326: '顎骨' };
function scaleTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#8a6c48'); grd.addColorStop(0.35, '#b08c5e'); grd.addColorStop(0.62, '#c9ad80'); grd.addColorStop(1, '#e2d2ae');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  let s = 28311; const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < 256; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 256; x += 6) {
    const k = 0.75 + r() * 0.5;
    g.fillStyle = `rgba(40,26,12,${0.22 * k})`; g.beginPath(); g.arc(x + 3, y + 3.6, 2.9, 0, 6.29); g.fill();
    g.fillStyle = `rgba(255,240,210,${0.12 * k})`; g.beginPath(); g.arc(x + 2.6, y + 2.4, 1.6, 0, 6.29); g.fill();
  }
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, y = r() * 120, rr = 5 + r() * 7;
    g.strokeStyle = `rgba(48,32,16,${0.55 - y / 300})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, rr, 0, 6.29); g.stroke();
    g.fillStyle = 'rgba(226,204,160,0.35)'; g.beginPath(); g.arc(x, y, rr * 0.45, 0, 6.29); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
function swirlTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const img = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const dx = (x - 64) / 64, dy = (y - 64) / 64, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const arm = 0.5 + 0.5 * Math.sin(a * 3 + r * 9), edge = Math.max(0, 1 - r) ** 0.6, core = Math.max(0, 1 - r / 0.22);
    const v = (0.35 + 0.65 * arm) * edge * (1 - 0.7 * core);
    const i = (y * 128 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.round(255 * Math.min(1, v));
  }
  g.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}
export function createDesert283(d) {
  if (!DESERT283.on) return null;
  const D287 = DESERT287.on; if (D287) apply287();
  const { G, hunter } = d;
  const BB = DESERT283.beast;
  const st = () => { if (!G.desert283) G.desert283 = desert283State(null); return G.desert283; };
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), from = new THREE.Vector3();
  const sky = makeDesertSky283(d.scene);
  installSand283(d.sfx, () => hunter.pos);
  const D285 = DESERT285.on; let X = null;
  const SEG = 18, SP = (D285 ? DESERT285.body.len : BB.len) / (SEG - 1), NB = SEG * 2 - 1;
  const rad = D285 ? (t) => rad285(t) : (t) => (t < 0.1 ? 0.12 + t * 0.2 : t < 0.2 ? 0.14 + (t - 0.1) * 0.3 : t < 0.5 ? 0.17 + 0.1 * Math.sin(Math.PI * (t - 0.2) / 0.3 * 0.5 + 0.2) : 0.025 + 0.23 * Math.pow(1 - (t - 0.5) / 0.5, 1.4));
  const tex = scaleTexture();
  const skin = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, bumpMap: tex, bumpScale: 1.2, roughness: 0.72, metalness: 0 }); skin.name = 'Suna283 Skin';
  const sphere = new THREE.SphereGeometry(1, 16, 12);
  const body = new THREE.InstancedMesh(sphere, skin, NB + 4); body.name = 'suna283-body';
  body.castShadow = true; body.receiveShadow = true; body.frustumCulled = false;
  for (let i = 0; i < NB + 4; i++) { const t = (i / 2) / (SEG - 1), band = i < NB && t > 0.22 && Math.floor(t * 11) % 2 ? 0.6 : 0.92; body.setColorAt(i, new THREE.Color(band * 0.95, band * 0.86, band * 0.74));   }
  const cyl = new THREE.CylinderGeometry(1, 0.8, 1, 8, 1); cyl.translate(0, 0.5, 0);
  const legs = new THREE.InstancedMesh(cyl, skin, 8); legs.name = 'suna283-legs'; legs.castShadow = true; legs.receiveShadow = true; legs.frustumCulled = false;
  const head = new THREE.Mesh(sphere, skin); head.name = 'suna283-head'; head.castShadow = true;
  const jaw = new THREE.Mesh(sphere, skin); jaw.name = 'suna283-jaw'; jaw.castShadow = true;
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: 0.15, metalness: 0.1 }); eyeMat.name = 'Suna283 Eye';
  const eyes = new THREE.InstancedMesh(sphere, eyeMat, 2); eyes.name = 'suna283-eyes'; eyes.frustumCulled = false;
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0x8a2a3a, roughness: 0.4 }); tongueMat.name = 'Suna283 Tongue';
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.006, 1), tongueMat); tongue.geometry.translate(0, 0, 0.5); tongue.name = 'suna283-tongue';
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xb8925f, roughness: 1 }); sandMat.name = 'Suna283 Mound';
  const mound = new THREE.Mesh(sphere, sandMat); mound.name = 'suna283-mound'; mound.receiveShadow = true; mound.castShadow = false;
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x6a4a2a, map: swirlTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); ringMat.name = 'Suna283 Swirl';
  const ring = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), ringMat); ring.rotation.x = -Math.PI / 2; ring.name = 'suna283-swirl'; ring.renderOrder = 1;
  const grp = new THREE.Group(); grp.name = 'Suna283';
  grp.add(body, legs, head, jaw, eyes, tongue, mound, ring);
  d.scene.add(grp);
  grp.visible = false;
  const px = new Float32Array(SEG), pz = new Float32Array(SEG);
  const LEG = [[5, 1], [5, -1], [11, 1], [11, -1]];
  const feet = LEG.map(() => ({ x: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, y: 0 }));
  function lay(x, z, facing) {
    const fx = Math.sin(facing), fz = Math.cos(facing);
    for (let i = 0; i < SEG; i++) { px[i] = x - fx * SP * i; pz[i] = z - fz * SP * i; }
    LEG.forEach(([i, s], k) => { const f = feet[k]; f.x = f.tx = px[i] + fz * 0.42 * s; f.z = f.tz = pz[i] - fx * 0.42 * s; f.t = 1; });
    if (X) X.lay();
  }
  function follow() {
    for (let i = 1; i < SEG; i++) {
      const dx = px[i] - px[i - 1], dz = pz[i] - pz[i - 1], l = Math.hypot(dx, dz) || 1;
      px[i] = px[i - 1] + dx / l * SP; pz[i] = pz[i - 1] + dz / l * SP;
    }
  }
  const Bz = { state: 'off', t: 0, x: BB.lair[0], z: BB.lair[1], facing: 0, hp: BB.hp, noticed: false, sneak: false, speed: 0, tx: 0, tz: 0, dist: 99, side: 1,
    cool: 0, ux: 0, uz: 0, lx: 0, lz: 0, hitDone: false, done: false, sink: -1.2, rear: 0, roll: 0, jaw: 0, puff: 0, phase: 0, cycle: 0, attacks: 0, surfT: 0, spin: 0, deadT: 0, tongueT: 0, mem: { last: '', phase: 0, wait: 0, back: 0 } };
  const tally = { notices: [], bursts: 0, whips: 0, rushes: 0, hitsOnHim: 0, dodged: 0, cuts: 0, sneaks: 0, openingCuts: 0, kills: 0, basks: 0, dives: 0, backs: 0 };
  const setB = (s) => { Bz.state = s; Bz.t = 0; Bz.hitDone = false; };
  const H = { x: 0, z: 0 };
  function hurtHim(dmg, heavy) {
    from.set(Bz.x, ground(Bz.x, Bz.z) + 0.4, Bz.z);
    if (hunter.hurt && hunter.hurt(dmg, from, heavy)) { tally.hitsOnHim++; d.playerHit?.(dmg, heavy); return true; }
    tally.dodged++; return false;
  }
  function stepTo(tx, tz, speed, dt, turn = 3.5) {
    const dx = tx - Bz.x, dz = tz - Bz.z, l = Math.hypot(dx, dz);
    if (l < 0.05) { Bz.speed = 0; return l; }
    Bz.facing += clamp(wrap(Math.atan2(dx, dz) - Bz.facing), -turn * dt, turn * dt);
    const s = Math.min(speed * dt, l);
    tmp.set(Bz.x + Math.sin(Bz.facing) * s, 0, Bz.z + Math.cos(Bz.facing) * s);
    if (Bz.sink > -0.3 && Array.isArray(d.colliders)) resolveCircle(tmp, BB.r, d.colliders, true);
    const A = WIDE281.walk; tmp.x = clamp(tmp.x, WIDE281.back[1], A.x1 - 2); tmp.z = clamp(tmp.z, A.z0 + 2, A.z1 - 2);
    Bz.speed = Math.hypot(tmp.x - Bz.x, tmp.z - Bz.z) / Math.max(1e-4, dt);
    Bz.x = tmp.x; Bz.z = tmp.z;
    return l;
  }
  const face = (dt, rate = 5) => { Bz.facing += clamp(wrap(Math.atan2(H.x - Bz.x, H.z - Bz.z) - Bz.facing), -rate * dt, rate * dt); };
  function backOff(dt) {
    const l = Math.max(0.1, Bz.dist), sp = DESERT287.pick.backSpeed;
    if (!(Bz.mem.back > 0)) { SAND_SFX.hiss(Bz.x, Bz.z, 0.7); tally.backs++; }
    Bz.mem.back += dt; face(dt, 6);
    tmp.set(Bz.x + (Bz.x - H.x) / l * sp * dt, 0, Bz.z + (Bz.z - H.z) / l * sp * dt);
    if (Array.isArray(d.colliders)) resolveCircle(tmp, BB.r, d.colliders, true);
    const A = WIDE281.walk; tmp.x = clamp(tmp.x, WIDE281.back[1], A.x1 - 2); tmp.z = clamp(tmp.z, A.z0 + 2, A.z1 - 2);
    Bz.speed = Math.hypot(tmp.x - Bz.x, tmp.z - Bz.z) / Math.max(1e-4, dt);
    Bz.x = tmp.x; Bz.z = tmp.z;
  }
  const S2 = () => st();
  const giveR = () => (Bz.hp >= BB.hp ? BB.give : BB.give * 1.4);
  const homeH = () => Math.hypot(H.x - BB.lair[0], H.z - BB.lair[1]);
  function notice(why) {
    if (Bz.noticed) return;
    Bz.noticed = true; tally.notices.push({ dist: +Bz.dist.toFixed(1), why, state: Bz.state });
    SAND_SFX.hiss(Bz.x, Bz.z, 1);
    d.log?.(`desert283 noticed at ${Bz.dist.toFixed(1)} m (${why}, ${Bz.state})`);
    if (Bz.state === 'bask') setB('alert'); else setB('hunt');
  }
  function spawn() {
    Bz.x = BB.lair[0] + rnd(-6, 6); Bz.z = BB.lair[1] + rnd(-6, 6); Bz.facing = rnd(0, 6.28); Bz.hp = BB.hp; Bz.noticed = false; Bz.sneak = false;
    Bz.sink = -1.2; Bz.rear = 0; Bz.roll = 0; Bz.attacks = 0; Bz.cycle = rnd(...BB.under) * 0.5; Bz.tx = Bz.x; Bz.tz = Bz.z; Bz.cool = 0;
    lay(Bz.x, Bz.z, Bz.facing); setB('under'); grp.visible = true;
    S2().met = S2().met || 0;
    d.log?.('desert283 砂潜り is out');
  }
  const pickRoam = () => { const a = Math.random() * Math.PI * 2, r = Math.random() * BB.roam; Bz.tx = BB.lair[0] + Math.sin(a) * r; Bz.tz = BB.lair[1] + Math.cos(a) * r; };
  function swing(charge, reach) {
    if (!grp.visible || !hittable283(Bz.state) || Bz.sink < -0.6) return false;
    let bi = -1, bd = 99;
    for (let i = 0; i < SEG; i += 2) {
      const dx = px[i] - hunter.pos.x, dz = pz[i] - hunter.pos.z, q = Math.hypot(dx, dz) - rad(i / (SEG - 1));
      if (q < bd && q <= fin(reach, 2.5) + 0.2 && (q <= 0.4 || Math.abs(wrap(Math.atan2(dx, dz) - hunter.facing)) <= 1.2)) { bd = q; bi = i; }
    }
    if (bi < 0) return false;
    const open = opening283(Bz.state), mul = cutMul283(Bz.noticed, open);
    const w = hunter.weaponId;
    const dmg = Math.max(1, Math.round(fin(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 }), 10) * mul));
    Bz.hp -= dmg; tally.cuts++;
    const killed = Bz.hp <= 0;
    tmp.set(px[bi], ground(px[bi], pz[bi]) + 0.3 + Bz.sink * 0.3, pz[bi]);
    if (X) X.impact(charge, killed, open, bi);
    else {
      if (G) G.hitstop = Math.max(G.hitstop || 0, impactStop(charge) * (mul > 1 ? 1 : 0.75));
      d.particles?.burst('blood', tmp, 3 + Math.round(fin(charge) * 4), { speed: 3, up: 2, spread: 0.5 });
      d.particles?.burst('grain283', tmp, 6, { speed: 2.4, up: 2, spread: 0.5 });
    }
    const tag = !Bz.noticed ? ' 不意打ち' : open ? ' 隙' : '';
    d.addFloat?.(String(dmg) + tag, tmp2.set(tmp.x, tmp.y + 0.9, tmp.z), mul > 1 || charge >= 1 ? 'big' : '');
    if (X) {   } else if (d.hitFx) d.hitFx(charge, killed); else d.sfx?.hit?.(charge, killed);
    if (!Bz.noticed) { Bz.sneak = true; tally.sneaks++; S2().sneaks++; d.toast?.('不意打ち！', '背を焼いていたところへ深く入った'); }
    if (open) tally.openingCuts++;
    SAND_SFX.croak(Bz.x, Bz.z, killed ? 1.3 : 0.8);
    if (killed) { die(); return true; }
    if (!Bz.noticed) { Bz.noticed = true; tally.notices.push({ dist: +Bz.dist.toFixed(1), why: 'cut', state: Bz.state }); setB('brec'); Bz.rear = 0; }
    else if (Bz.state === 'bask' || Bz.state === 'alert') setB('stalk');
    Bz.puff = 0.6;
    return true;
  }
  prey345('suna283', [Bz], { r: 0.45, h: 0.5, close: 2.4, lockR: 36, ok: (b) => grp.visible && b.state !== 'off' && b.state !== 'dying' && b.state !== 'dead', can: (b) => grp.visible && hittable283(b.state) && !(b.sink < -0.6),
    point: (b, hx, hz, out, hf) => { let bd = Infinity; for (let i = 0; i < SEG; i += 2) { const dx = px[i] - hx, dz = pz[i] - hz, q = Math.hypot(dx, dz) + Math.abs(wrap(Math.atan2(dx, dz) - hf)) * 0.9; if (q < bd) { bd = q; out.x = px[i]; out.z = pz[i]; } } } });
  function die() {
    setB('dying'); Bz.deadT = 0; tally.kills++;
    const S = S2(); S.kills++; if (S.req === 1) S.k2++;
    SAND_SFX.croak(Bz.x, Bz.z, 1.4);
    d.log?.(`desert283 killed (sneak ${Bz.sneak})`);
  }
  function drop() {
    const ids = drops283(Bz.sneak), cx = px[5], cz = pz[5];
    ids.forEach((id, i) => {
      const a = Math.atan2(hunter.pos.x - cx, hunter.pos.z - cz) + (i - (ids.length - 1) / 2) * 0.6;
      const to = new THREE.Vector3(cx + Math.sin(a) * APPLIED.drop, 0, cz + Math.cos(a) * APPLIED.drop);
      const ox = to.x, oz = to.z;
      d.resolveLootSpot?.(to);
      if (Math.hypot(to.x - ox, to.z - oz) > 3) { to.x = ox; to.z = oz; if (Array.isArray(d.colliders)) resolveCircle(to, 0.6, d.colliders, true); }
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(cx, ground(cx, cz) + 0.5, cz), to, 0, false);
    });
    const S = S2();
    d.banner?.('スナモグリを仕留めた', (Bz.sneak ? '不意打ちから仕留めた。牙が二本とも残った' : '砂鱗と牙を拾え') + (S.req === 1 ? '。拠点の伊佐に知らせよう' : '。伊佐に覆面や根付を縫わせられる'));
    d.saveGame?.('desert283 kill');
    try { d.onKill?.('suna283'); } catch (e) { console.warn('[desert283] onKill', e); }
  }
  function beastFrame(dt, now) {
    H.x = hunter.pos.x; H.z = hunter.pos.z;
    Bz.dist = Math.hypot(H.x - Bz.x, H.z - Bz.z);
    const S = S2();
    if (Bz.state === 'off') {
      if (H.z < fin(d.gateZ, 17)) Bz.done = false;
      if (!Bz.done && H.x > WIDE281.x0 + 24 && Math.hypot(H.x - BB.lair[0], H.z - BB.lair[1]) < 95) spawn();
      else { grp.visible = false; return; }
    }
    if (H.x < WIDE281.x0 + 8 && Bz.state !== 'dying' && Bz.state !== 'dead') { setB('off'); grp.visible = false; return; }
    Bz.t += dt; Bz.cool = Math.max(0, Bz.cool - dt);
    const horse = d.riding ? d.riding() : false, crouch = d.crouch ? d.crouch() : false;
    const speedH = fin(hunter.speed, Math.hypot(fin(hunter.vel?.x), fin(hunter.vel?.z)));
    const s = Bz.state;
    let sinkTo = 0, rearTo = 0, jawTo = 0.05, moving = false, rollTo = 0;
    const charm = !!S.charm;
    if (s === 'under') {
      sinkTo = -1.2; moving = true;
      if (Math.hypot(Bz.tx - Bz.x, Bz.tz - Bz.z) < 1) pickRoam();
      stepTo(Bz.tx, Bz.tz, BB.swim, dt, 1.5);
      Bz.cycle -= dt;
      if (Bz.cycle <= 0 && !Bz.noticed) { setB('rise'); }
      if (Bz.dist < sense283({ bask: false, speed: speedH, horse, crouch, veil: !!S.veil }) && homeH() < giveR()) notice('tremor');
    } else if (s === 'rise') {
      sinkTo = 0; Bz.speed = 0;
      if (Bz.t > 0.9) { setB('bask'); Bz.cycle = rnd(...BB.bask); tally.basks++; }
    } else if (s === 'bask') {
      sinkTo = 0; Bz.speed = 0; Bz.cycle -= dt;
      if (Bz.cycle <= 0) { setB('dive'); }
      if (Bz.dist < sense283({ bask: true, speed: speedH, horse, crouch, veil: !!S.veil }) && homeH() < giveR()) notice('saw');
    } else if (s === 'alert') {
      sinkTo = 0; rearTo = 0.45; face(dt, 6); jawTo = 0.4; Bz.puff = 1;
      if (Bz.t > 0.55) setB('dive');
    } else if (s === 'dive') {
      Bz.speed = 0; sinkTo = -1.2; moving = true;
      if (Math.random() < dt * 14) { tmp.set(px[3], ground(px[3], pz[3]) + 0.1, pz[3]); d.particles?.burst('grain283', tmp, 2, { speed: 2.5, up: 2.4, spread: 0.4 }); d.particles?.burst('sand283', tmp, 1, { speed: 1, up: 0.6, spread: 0.4 }); }
      if (Bz.t < dt * 1.5) { SAND_SFX.dig(Bz.x, Bz.z); tally.dives++; }
      if (Bz.t > BB.dive) { if (Bz.noticed) { setB('hunt'); Bz.attacks = 0; } else { setB('under'); Bz.cycle = rnd(...BB.under); } }
    } else if (s === 'hunt') {
      sinkTo = -1.2; moving = true;
      const lairD = Math.hypot(H.x - BB.lair[0], H.z - BB.lair[1]);
      if (lairD > giveR()) {   Bz.noticed = false; setB('under'); Bz.cycle = rnd(...BB.under); }
      else {
        stepTo(H.x, H.z, BB.hunt, dt, 4);
        if (Bz.cool <= 0 && (Bz.dist < BB.burst.at || Bz.t > 7)) {
          Bz.ux = H.x; Bz.uz = H.z; setB('tellB'); tally.bursts++;
          SAND_SFX.boil(Bz.ux, Bz.uz, BB.burst.tell + (charm ? 0.3 : 0));
          if (tally.bursts <= 2) d.toast?.('足元の砂が渦を巻いた', 'その場から跳び退け');
        }
      }
    } else if (s === 'tellB') {
      sinkTo = -1.2; Bz.speed = 0;
      const T = BB.burst.tell + (charm ? 0.3 : 0);
      stepTo(Bz.ux, Bz.uz, BB.hunt, dt, 6);
      if (Math.random() < dt * 22) { const rr = D287 ? BB.burst.hitR * 0.7 : 1; tmp.set(Bz.ux + rnd(-rr, rr), ground(Bz.ux, Bz.uz) + 0.04, Bz.uz + rnd(-rr, rr)); d.particles?.burst('grain283', tmp, 1, { speed: 1.2, up: 1.6 + 2 * Bz.t / T, spread: 0.2 }); }
      if (Math.random() < dt * 6) { tmp.set(Bz.ux, ground(Bz.ux, Bz.uz) + 0.05, Bz.uz); d.particles?.burst('sand283', tmp, 1, { speed: 0.8, up: 0.4, spread: 0.6 }); }
      if (Bz.t >= T) {
        Bz.x = Bz.ux; Bz.z = Bz.uz; Bz.facing = Math.atan2(H.x - Bz.x, H.z - Bz.z) + Math.PI * 0.15; lay(Bz.x, Bz.z, Bz.facing);
        setB('burst'); SAND_SFX.burst(Bz.x, Bz.z); SAND_SFX.bite(Bz.x, Bz.z);
        tmp.set(Bz.ux, ground(Bz.ux, Bz.uz) + 0.1, Bz.uz);
        d.particles?.burst('grain283', tmp, 22, { speed: 4.5, up: 6, spread: 0.7 }); d.particles?.burst('sand283', tmp, 12, { speed: 2.6, up: 2.2, spread: 0.9 });
        if (d.shake) d.shake(0.35);
      }
    } else if (s === 'burst') {
      sinkTo = 0; rearTo = 1 - clamp(Bz.t / BB.burst.t, 0, 1) * 0.4; jawTo = Bz.t < 0.2 ? 1 : 0.2;
      if (!Bz.hitDone && Math.hypot(H.x - Bz.ux, H.z - Bz.uz) < BB.burst.hitR) { Bz.hitDone = true; hurtHim(BB.burst.dmg, true); }
      if (Bz.t > BB.burst.t) { if (!Bz.hitDone) tally.dodged++; setB('brec'); }
    } else if (s === 'brec') {
      sinkTo = 0; rearTo = 0.15 * Math.max(0, Math.sin(Bz.t * 14)); Bz.speed = 0; Bz.roll = 0.18 * Math.sin(Bz.t * 17) * (1 - Bz.t / BB.burst.rec);
      if (Math.random() < dt * 8) { tmp.set(px[6], ground(px[6], pz[6]) + 0.3, pz[6]); d.particles?.burst('sand283', tmp, 1, { speed: 1.2, up: 0.8, spread: 0.6 }); }
      if (Bz.t > BB.burst.rec) { setB('stalk'); Bz.surfT = 0; Bz.cool = rnd(...BB.cool); Bz.mem.last = ''; Bz.mem.phase++; Bz.mem.wait = 0; Bz.mem.back = 0; }
    } else if (s === 'stalk') {
      sinkTo = 0; moving = true; Bz.surfT += dt;
      if (Bz.surfT > BB.surface || Bz.attacks >= 2) { setB('dive'); }
      else {
        if (D287 && Bz.cool <= 0) Bz.mem.wait += dt;
        const a = Bz.cool <= 0 ? (D287 ? next287(Bz.dist, Bz.mem) : pick283(Bz.dist)) : '';
        if (a === 'back') backOff(dt);
        else {
          const want = Math.atan2(H.x - Bz.x, H.z - Bz.z) + Bz.side * (Bz.dist < 5 ? 0.8 : 0.25);
          if (Bz.dist > APPLIED.keep) stepTo(Bz.x + Math.sin(want) * 2, Bz.z + Math.cos(want) * 2, BB.walk * (Bz.dist > 8 ? 1.6 : 1), dt); else { face(dt); Bz.speed = 0; }
        }
        if (Math.random() < dt * 0.35) Bz.side = -Bz.side;
        if (a === 'whip') { setB('tellT'); Bz.spin = Math.random() < 0.5 ? 1 : -1; SAND_SFX.hiss(Bz.x, Bz.z, 1.2); tally.whips++; Bz.attacks++; Bz.mem.last = 'whip'; Bz.mem.wait = 0; Bz.mem.back = 0; }
        else if (a === 'rush') { setB('tellR'); SAND_SFX.hiss(Bz.x, Bz.z, 0.9); tally.rushes++; Bz.attacks++; Bz.mem.last = 'rush'; Bz.mem.wait = 0; Bz.mem.back = 0; }
      }
    } else if (s === 'tellT') {
      sinkTo = 0; Bz.speed = 0; Bz.facing += Bz.spin * 1.6 * dt; jawTo = 0.5; Bz.puff = 0.8;
      if (Bz.t >= BB.whip.tell) { setB('whip'); SAND_SFX.whip(Bz.x, Bz.z); }
    } else if (s === 'whip') {
      sinkTo = 0; Bz.facing += Bz.spin * 11 * dt; moving = true;
      if (!Bz.hitDone && Bz.t > 0.08) {
        const c = Math.hypot(H.x - px[9], H.z - pz[9]);
        if (c < BB.whip.hitR) { Bz.hitDone = true; hurtHim(BB.whip.dmg, false); }
      }
      if (Bz.t > BB.whip.t) { if (!Bz.hitDone) tally.dodged++; setB('wrec'); tmp.set(px[14], ground(px[14], pz[14]) + 0.1, pz[14]); d.particles?.burst('sand283', tmp, 5, { speed: 2, up: 0.8, spread: 0.8 }); }
    } else if (s === 'wrec') {
      sinkTo = 0; Bz.speed = 0;
      if (Bz.t > BB.whip.rec) { setB('stalk'); Bz.cool = rnd(...BB.cool); }
    } else if (s === 'tellR') {
      const held = D287 && DESERT287.pick.commit > 0 && Bz.t >= BB.rush.tell - DESERT287.pick.commit;
      const aim = () => { const l = Math.max(0.1, Bz.dist); Bz.lx = (H.x - Bz.x) / l; Bz.lz = (H.z - Bz.z) / l; Bz.lunge = Math.min(BB.rush.dist, l + 1.5); };
      if (!held) { face(dt, 7); Bz.aimed = false; } else if (!Bz.aimed) { aim(); Bz.aimed = true; }
      sinkTo = 0.0; rearTo = -0.25; Bz.puff = Math.min(1, Bz.t / BB.rush.tell); jawTo = 0.35; Bz.speed = 0;
      if (Bz.t >= BB.rush.tell) { if (!Bz.aimed) aim(); Bz.aimed = false; setB('rush'); }
    } else if (s === 'rush') {
      const sp = Bz.lunge / BB.rush.t; moving = true; jawTo = 1;
      tmp.set(Bz.x + Bz.lx * sp * dt, 0, Bz.z + Bz.lz * sp * dt);
      if (Array.isArray(d.colliders)) resolveCircle(tmp, BB.r, d.colliders, true);
      Bz.speed = sp; Bz.x = tmp.x; Bz.z = tmp.z; Bz.facing = Math.atan2(Bz.lx, Bz.lz);
      if (Math.random() < dt * 20) { tmp.set(px[8], ground(px[8], pz[8]) + 0.05, pz[8]); d.particles?.burst('sand283', tmp, 1, { speed: 1.5, up: 0.5, spread: 0.5 }); }
      if (!Bz.hitDone && Bz.dist < BB.rush.hitR) { Bz.hitDone = true; SAND_SFX.bite(Bz.x, Bz.z); hurtHim(BB.rush.dmg, false); }
      if (Bz.t >= BB.rush.t) { if (!Bz.hitDone) { tally.dodged++; SAND_SFX.bite(Bz.x, Bz.z); } setB('rrec'); }
    } else if (s === 'rrec') {
      sinkTo = 0; Bz.speed = 0; jawTo = 0.2; Bz.puff = 0.5;
      if (Bz.t > BB.rush.rec) { setB('stalk'); Bz.cool = rnd(...BB.cool); }
    } else if (s === 'dying') {
      Bz.deadT += dt; sinkTo = 0; rollTo = D285 ? DESERT285.pose.death.roll : Math.PI * 0.6; jawTo = 0.6; Bz.speed = 0;
      if (Bz.deadT > 1.0) { setB('dead'); drop(); }
    } else if (s === 'dead') {
      sinkTo = 0; rollTo = Math.PI * 0.6; jawTo = 0.6; Bz.done = true;
      if (Bz.dist > 60) { setB('off'); grp.visible = false; return; }
    }
    const kS = s === 'burst' ? 1 - Math.exp(-dt * 30) : 1 - Math.exp(-dt * (s === 'dive' ? 1.8 : 3.5));
    Bz.sink += (sinkTo - Bz.sink) * kS;
    Bz.rear += (rearTo - Bz.rear) * (1 - Math.exp(-dt * 10));
    if (s === 'dying' || s === 'dead') Bz.roll += (rollTo - Bz.roll) * (1 - Math.exp(-dt * 5)); else if (s !== 'brec') Bz.roll *= Math.exp(-dt * 6);
    Bz.jaw += (jawTo - Bz.jaw) * (1 - Math.exp(-dt * 18));
    Bz.puff = Math.max(0, Bz.puff - dt * 0.8);
    Bz.phase += dt * (1.2 + Bz.speed * 2.6) * (moving || Bz.speed > 0.1 ? 1 : 0.15);
    draw(dt, now, s);
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), T = new THREE.Vector3(), Up = new THREE.Vector3(), Sd = new THREE.Vector3(), Bm = new THREE.Matrix4();
  const jq = new THREE.Quaternion();
  const py = new Float32Array(SEG), ox = new Float32Array(SEG), oz = new Float32Array(SEG);
  function basis(tx, ty, tz, roll) {
    T.set(tx, ty, tz).normalize();
    Sd.set(T.z, 0, -T.x).normalize();
    Up.crossVectors(T, Sd).normalize(); if (Up.y < 0) { Up.negate(); Sd.negate(); }
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const ux = Up.x * c + Sd.x * s, uy = Up.y * c + Sd.y * s, uz = Up.z * c + Sd.z * s; Sd.set(Sd.x * c - Up.x * s, Sd.y * c - Up.y * s, Sd.z * c - Up.z * s); Up.set(ux, uy, uz); }
    Bm.makeBasis(Sd, Up, T); Q.setFromRotationMatrix(Bm);
  }
  function draw(dt, now, s) {
    if (X) X.turn(s);
    if (s !== 'tellB' || X) { px[0] = Bz.x; pz[0] = Bz.z; follow(); }
    if (X) {
      X.draw(dt, now, s);
      body.visible = legs.visible = head.visible = jaw.visible = eyes.visible = tongue.visible = mound.visible = false;
      drawRing(now, s);
      return;
    }
    const amp = (0.05 + 0.07 * Math.min(1, Bz.speed / 3)) * (s === 'bask' || s === 'dead' ? 0.4 : 1);
    for (let i = 0; i < SEG; i++) {
      const t = i / (SEG - 1);
      const i0 = Math.max(0, i - 1), i1 = Math.min(SEG - 1, i + 1);
      const tx = px[i0] - px[i1], tz = pz[i0] - pz[i1], l = Math.hypot(tx, tz) || 1;
      const w = amp * Math.sin(Bz.phase * 2.2 - i * 0.55) * (0.3 + 0.9 * t) * (s === 'dying' || s === 'dead' ? 0.2 : 1);
      ox[i] = px[i] + (tz / l) * w; oz[i] = pz[i] - (tx / l) * w;
      const g = ground(ox[i], oz[i]), r = rad(t);
      const rearL = Bz.rear * Math.max(0, 1 - i / 7) * 0.85;
      const sinkI = s === 'dive' ? Math.min(0, Bz.sink * (1.6 - t * 1.2)) : s === 'rise' ? Math.min(0, Bz.sink * (0.4 + t * 1.2)) : Bz.sink;
      py[i] = g + r * 0.75 + 0.05 + rearL + sinkI + (s === 'whip' ? 0.12 * Math.sin(Math.PI * clamp(Bz.t / BB.whip.t, 0, 1)) * t : 0) + (s === 'tellT' ? 0.25 * t * clamp(Bz.t / BB.whip.tell, 0, 1) * Math.max(0, t - 0.5) * 4 : 0);
    }
    let n = 0;
    for (let j = 0; j < NB; j++) {
      const i = j >> 1, half = j & 1, i2 = Math.min(SEG - 1, i + half);
      const x = half ? (ox[i] + ox[i2]) / 2 : ox[i], z = half ? (oz[i] + oz[i2]) / 2 : oz[i], y = half ? (py[i] + py[i2]) / 2 : py[i];
      const t = (i + half * 0.5) / (SEG - 1), r = rad(t) * (1 + (t > 0.08 && t < 0.2 ? Bz.puff * 0.35 : 0));
      const a = Math.max(0, i - 1), b = Math.min(SEG - 1, i + 1);
      basis(ox[a] - ox[b], py[a] - py[b], oz[a] - oz[b], Bz.roll);
      M.compose(V.set(x, y, z), Q, Sc.set(r * 1.08, r * 0.74, Math.max(r, SP * 0.75)));
      body.setMatrixAt(n++, M);
    }
    basis(ox[0] - ox[2], py[0] - py[2] + Bz.rear * 0.6, oz[0] - oz[2], Bz.roll);
    const hx = ox[0] + T.x * 0.17, hy = py[0] + T.y * 0.17 + 0.02, hz = oz[0] + T.z * 0.17;
    head.position.set(hx, hy, hz); head.quaternion.copy(Q); head.scale.set(0.115, 0.075, 0.25);
    jq.setFromAxisAngle(V.set(1, 0, 0), 0.55 * Bz.jaw);
    jaw.quaternion.copy(Q).multiply(jq);
    jaw.position.set(hx - Up.x * 0.045 - T.x * 0.07, hy - Up.y * 0.045 - T.y * 0.07, hz - Up.z * 0.045 - T.z * 0.07);
    jaw.scale.set(0.095, 0.04, 0.22);
    V.set(0, 0, 0.15).applyQuaternion(jaw.quaternion); jaw.position.add(V);
    for (let e = 0; e < 2; e++) {
      const sd = e ? 1 : -1;
      M.compose(V.set(hx + T.x * 0.06 + Sd.x * 0.075 * sd + Up.x * 0.03, hy + T.y * 0.06 + Up.y * 0.03, hz + T.z * 0.06 + Sd.z * 0.075 * sd + Up.z * 0.03), Q, Sc.setScalar(0.022));
      eyes.setMatrixAt(e, M);
    }
    Bz.tongueT -= dt;
    const flick = Bz.tongueT < 0.25 && Bz.tongueT > 0 ? Math.sin(Bz.tongueT / 0.25 * Math.PI) : 0;
    if (Bz.tongueT < -rnd(1, 3) && (s === 'bask' || s === 'stalk' || s === 'alert' || s === 'brec')) Bz.tongueT = 0.25;
    tongue.visible = flick > 0.05;
    tongue.position.set(hx + T.x * 0.2, hy - Up.y * 0.03, hz + T.z * 0.2); tongue.quaternion.copy(Q); tongue.scale.set(1, 1, 0.22 * flick);
    let L = 0;
    LEG.forEach(([i, sdn], k) => {
      const f = feet[k];
      const sx = ox[i], sz = oz[i], sy = py[i] - 0.02;
      basis(ox[Math.max(0, i - 1)] - ox[i + 1], 0, oz[Math.max(0, i - 1)] - oz[i + 1], Bz.roll);
      const homeX = sx + Sd.x * 0.42 * sdn + T.x * (i < 8 ? 0.12 : -0.05), homeZ = sz + Sd.z * 0.42 * sdn + T.z * (i < 8 ? 0.12 : -0.05);
      const dead = s === 'dying' || s === 'dead';
      if (f.t >= 1) {
        const far = Math.hypot(homeX - f.x, homeZ - f.z), partner = feet[k ^ 3];
        if ((far > 0.3 + Math.min(0.35, Bz.speed * 0.08) || (Bz.speed < 0.05 && far > 0.12)) && partner.t >= 1 && !dead) { f.fx = f.x; f.fz = f.z; f.tx = homeX + T.x * Math.min(0.3, Bz.speed * 0.1); f.tz = homeZ + T.z * Math.min(0.3, Bz.speed * 0.1); f.t = 0; }
      } else {
        f.t = Math.min(1, f.t + dt / (0.16 + 0.1 / (1 + Bz.speed)));
        const e = f.t * f.t * (3 - 2 * f.t);
        f.x = f.fx + (f.tx - f.fx) * e; f.z = f.fz + (f.tz - f.fz) * e;
      }
      let fy = ground(f.x, f.z) + 0.02 + (f.t < 1 ? 0.1 * Math.sin(Math.PI * f.t) : 0) + Math.min(0, Bz.sink);
      let fx = f.x, fz = f.z;
      if (dead || Math.abs(Bz.roll) > 1) { fx = sx + Sd.x * 0.3 * sdn; fz = sz + Sd.z * 0.3 * sdn; fy = sy + 0.28 + 0.04 * Math.sin(now * 13 + k) * (s === 'dying' ? 1 : 0); }
      if (Bz.sink < -0.5) { fx = sx; fz = sz; fy = sy; }
      const kx = (sx + fx) / 2 + Sd.x * 0.14 * sdn, kz = (sz + fz) / 2 + Sd.z * 0.14 * sdn, ky = Math.max(sy, fy) + 0.1;
      seg(L++, sx, sy, sz, kx, ky, kz, 0.055);
      seg(L++, kx, ky, kz, fx, fy, fz, 0.045);
      M.compose(V.set(fx, fy, fz), Q, Sc.set(0.07, 0.025, 0.1)); body.setMatrixAt(NB + k, M);
    });
    body.instanceMatrix.needsUpdate = true; legs.instanceMatrix.needsUpdate = true; eyes.instanceMatrix.needsUpdate = true;
    const hide = Bz.sink < -0.75;
    body.visible = legs.visible = head.visible = jaw.visible = eyes.visible = !hide;
    if (hide) tongue.visible = false;
    const under = s === 'under' || s === 'hunt' || s === 'tellB' || (s === 'dive' && Bz.t > 0.6);
    mound.visible = under && s !== 'tellB';
    if (under) {
      const mx = s === 'tellB' ? Bz.ux : Bz.x, mz = s === 'tellB' ? Bz.uz : Bz.z, sp = Math.min(1, Bz.speed / BB.hunt);
      basis(Math.sin(Bz.facing), 0, Math.cos(Bz.facing), 0);
      const wob = 1 + 0.08 * Math.sin(now * 9);
      mound.position.set(mx, ground(mx, mz) - 0.08, mz); mound.quaternion.copy(Q);
      mound.scale.set(0.95 * wob, 0.3 + 0.14 * sp, (1.7 + 1.0 * sp) * wob);
      if (s !== 'tellB' && Math.random() < dt * (4 + sp * 14)) { tmp.set(mx, ground(mx, mz) + 0.05, mz); d.particles?.burst('sand283', tmp, 2, { speed: 0.6 + sp, up: 0.5, spread: 0.6, alpha: 0.75 }); }
    }
    drawRing(now, s);
  }
  function drawRing(now, s) {
    ring.visible = s === 'tellB' && !D287;
    if (ring.visible) {
      const T2 = BB.burst.tell + (S2().charm ? 0.3 : 0), k = clamp(Bz.t / T2, 0, 1);
      ring.position.set(Bz.ux, ground(Bz.ux, Bz.uz) + 0.04, Bz.uz); ring.rotation.z = now * 4;
      ring.scale.setScalar(1.1 - 0.3 * k); ringMat.opacity = 0.3 + 0.5 * k;
      if (D285) {
        const e = 0.6, gx = (ground(Bz.ux + e, Bz.uz) - ground(Bz.ux - e, Bz.uz)) / (2 * e), gz = (ground(Bz.ux, Bz.uz + e) - ground(Bz.ux, Bz.uz - e)) / (2 * e);
        dv.set(-gx, 1, -gz).normalize(); segQ.setFromUnitVectors(yAx, dv);
        ring.quaternion.copy(segQ).multiply(ringQ.setFromEuler(ringE.set(-Math.PI / 2, 0, now * 4)));
        ring.position.y += 0.03; ringMat.opacity = Math.min(0.95, 0.45 + 0.5 * k);
      }
    }
  }
  const ringQ = new THREE.Quaternion(), ringE = new THREE.Euler();
  const segM = new THREE.Matrix4(), segQ = new THREE.Quaternion(), yAx = new THREE.Vector3(0, 1, 0), dv = new THREE.Vector3();
  function seg(idx, ax, ay, az, bx, by, bz, r) {
    dv.set(bx - ax, by - ay, bz - az); const l = dv.length() || 0.01; dv.divideScalar(l);
    segQ.setFromUnitVectors(yAx, dv);
    segM.compose(V.set(ax, ay, az), segQ, Sc.set(r, l, r));
    legs.setMatrixAt(idx, segM);
  }
  lay(Bz.x, Bz.z, 0); draw(0, 0, 'bask');
  const doc = typeof document !== 'undefined' ? document : null;
  let mat = null, matOpen = false;
  function talk() {
    const S = S2(), kind = talk283(S);
    const cv = d.caravan && d.caravan() ? d.caravan().talk(kind) : null;
    const lines = cv ? (cv.only ? cv.lines : cv.lines.concat(lines283(kind, S))) : lines283(kind, S), nCv = cv ? cv.lines.length : 0;
    if (kind === 'report') { for (const [k, n] of Object.entries(DESERT283.reward)) G.inv[k] = fin(G.inv[k]) + n; }
    d.log?.('desert283 talk ' + kind);
    return { lines, onClose: (done, why, i) => {
      if (cv && (done || i >= nCv - 1)) cv.done();
      if (cv && cv.only) return;
      if (kind === 'ask') { d.banner?.('依頼：砂潜りを一頭', '森の西の土手を抜けた砂丘で、スナモグリを狩る'); d.saveGame?.('desert283 asked'); }
      else if (kind === 'report') { d.banner?.('依頼を果たした', '蒼鉄鉱 ×' + DESERT283.reward.ore + '。伊佐が覆面を縫ってくれる'); d.onMade?.(); d.saveGame?.('desert283 report'); setTimeout(openMat, 0); }
      else if (kind === 'craft') setTimeout(openMat, 0);
    } };
  }
  function matHtml() {
    const S = S2(), inv = G.inv || {};
    let h = '<div class="m283h">砂渡りの伊佐の縫い台</div><div class="m283s">' + (S.veil ? '砂除けの覆面を持っている' : '覆面はまだない') + (S.charm ? '・砂牙の根付' : '') + (S.shoes ? '・砂渡りの沓' : '') + '</div>';
    RECIPES283.forEach((r, i) => {
      const why = canMake283(r.id, inv, S);
      const need = Object.entries(r.need).map(([k, n]) => `<span class="${fin(inv[k]) >= n ? 'ok' : 'no'}">${ITEM_NAMES[k] || k} ${fin(inv[k])}/${n}</span>`).join('');
      h += `<div class="m283r${why ? ' dim' : ''}"><div class="m283n"><kbd>${i + 1}</kbd> ${r.name}</div><div class="m283d">${r.note}</div><div class="m283m">${need}</div><button type="button" data-r="${r.id}" ${why ? 'disabled' : ''}>${why || '縫ってもらう'}</button></div>`;
    });
    return h + '<div class="m283f"><span class="k227"><kbd>Esc</kbd> 閉じる　</span>覆面と根付は持っているだけで効く</div>';
  }
  function openMat() {
    if (!doc || matOpen) return;
    if (!mat) {
      const style = doc.createElement('style');
      style.textContent = `#mat283{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(540px,92vw);padding:16px 18px 12px;background:rgba(22,17,11,.93);border:1px solid rgba(226,190,130,.45);border-radius:6px;color:#f0e6d2;font:13px/1.6 sans-serif;z-index:40;display:none}
#mat283 .m283h{font-family:"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;font-size:17px;letter-spacing:.3em;color:#e8c890}#mat283 .m283s{font-size:12px;color:#c4b08c;margin:2px 0 8px}
#mat283 .m283r{position:relative;padding:8px 104px 8px 10px;margin:6px 0;border-left:2px solid rgba(232,200,144,.6);background:rgba(232,200,144,.06)}#mat283 .m283r.dim{opacity:.62}
#mat283 .m283n{font-weight:600;letter-spacing:.12em}#mat283 .m283d{font-size:12px;color:#d2c4a4}#mat283 .m283m span{display:inline-block;margin-right:10px;font-size:12px}#mat283 .ok{color:#cfe3a8}#mat283 .no{color:#e3a08a}
#mat283 button{position:absolute;right:10px;top:50%;transform:translateY(-50%);min-width:84px;font:inherit;font-size:12px;color:#f3ead8;background:rgba(232,200,144,.16);border:1px solid rgba(232,200,144,.7);border-radius:3px;padding:4px 8px;cursor:pointer}
#mat283 button:disabled{cursor:default;color:#9aa0ac;border-color:rgba(232,200,144,.25);background:none}#mat283 kbd{border:1px solid rgba(220,226,240,.38);border-radius:2px;padding:0 4px;font-family:inherit}#mat283 .m283f{margin-top:8px;font-size:11px;color:#b8a888}
#des283{position:fixed;right:14px;bottom:150px;padding:5px 10px;background:rgba(30,22,12,.5);border:1px solid rgba(232,200,144,.35);border-radius:4px;color:#f0e6d2;font:12px/1.5 sans-serif;z-index:12;display:none}`;
      doc.head.appendChild(style);
      mat = doc.createElement('div'); mat.id = 'mat283';
      mat.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-r]'); if (b) pick(b.getAttribute('data-r')); });
      doc.body.appendChild(mat);
      addEventListener('keydown', (e) => {
        if (!matOpen) return;
        if (e.code === 'Escape' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); closeMat(); return; }
        const n = /^Digit([1-9])$/.exec(e.code);
        if (n && RECIPES283[+n[1] - 1]) { e.preventDefault(); e.stopPropagation(); pick(RECIPES283[+n[1] - 1].id); }
      }, true);
    }
    mat.innerHTML = matHtml(); mat.style.display = 'block'; matOpen = true; d.ui?.(true);
    d.log?.('desert283 mat open');
  }
  function closeMat() { if (!matOpen) return; matOpen = false; if (mat) mat.style.display = 'none'; d.ui?.(false); }
  function pick(id) {
    const S = S2();
    if (!G.inv || !make283(id, G.inv, S)) { d.sfx?.uiNo?.(); return false; }
    const r = RECIPES283.find((x) => x.id === id);
    d.banner?.(r.name + 'を縫ってもらった', id === 'shoes' ? '砂の上で足が沈まない。走りが速くなり、息も長く続く' : id === 'veil' ? '砂丘で照り返しと陽炎が弱まり、スナモグリに気づかれにくくなる' : '潜った獣が飛び出す前の砂の渦が長く見える');
    d.log?.('desert283 made ' + id); d.onMade?.(); d.saveGame?.('desert283 ' + id);
    if (mat) mat.innerHTML = matHtml();
    return true;
  }
  const objF = { text: '', target: null, label: '' }, lairV = new THREE.Vector3(BB.lair[0], 0, BB.lair[1]), npcV = new THREE.Vector3(DESERT283.npc.pos[0], 0, DESERT283.npc.pos[1]);
  let objKey = '';
  const remaining = { scales: 0, fangs: 0 };
  function objective() {
    const S = S2();
    if (hunter.state === 'dead' || hunter.pos.x > 742) return null;
    const b = Bz.state, near = grp.visible && Bz.dist < 40;
    let key = '';
    if (!(near && Bz.noticed && b !== 'dead' && b !== 'dying') && nearbyDrops287(G.loot, hunter.pos, remaining)) {
      const { scales, fangs, target, label } = remaining;
      key = 'loot:' + scales + ':' + fangs + ':' + (target ? 'ready' : 'fall');
      if (key !== objKey) {
        objKey = key;
        const counts = [scales && '砂鱗×' + scales, fangs && '砂牙×' + fangs].filter(Boolean).join('・');
        objF.text = '残り ' + counts + sm(target ? '近づいて F ／ アイコンを押して拾う' : '砂に落ちたら拾える');
      }
      objF.target = target;
      objF.label = label;
      return objF;
    }
    if (near && b === 'tellB') key = 'tellB';
    else if (near && (b === 'hunt')) key = 'hunt';
    else if (near && opening283(b)) key = 'open';
    else if (near && (b === 'tellT' || b === 'tellR')) key = b;
    else if (near && Bz.noticed && (b === 'stalk' || b === 'dive')) key = 'fight';
    else if (S.req === 1 && S.k2 >= 1) key = 'report';
    else if (S.req === 1 && hunter.pos.x > WIDE281.x0 + 20) key = b === 'bask' && Bz.dist < 45 ? 'bask' : 'find';
    else if (S.req === 1 && !G.huntActive) key = 'go';
    else return null;
    if (key !== objKey) {
      objKey = key; objF.target = null; objF.label = '';
      if (key === 'go') { objF.text = '砂潜りを一頭' + sm('森の西の倒木の広場から土手の切れ目を抜け、西の砂丘へ'); objF.target = lairV; objF.label = '砂潜りの岩場'; }
      else if (key === 'find') { objF.text = 'スナモグリを探す' + sm('砂の盛り上がりが動いていたら、その下にいる。晴れた日は砂の上で背を焼いている'); objF.target = lairV; objF.label = '砂潜りの岩場'; }
      else if (key === 'bask') objF.text = '砂の上で背を焼いている' + sm('気づかれる前に近づいて斬れば深く入る。かがむ（C）と気づかれにくい');
      else if (key === 'hunt') objF.text = '砂の下から迫ってくる！' + sm('足元の砂が渦を巻いたら、その場から跳び退け');
      else if (key === 'tellB') objF.text = '足元の砂が渦を巻いた！' + sm('跳び退け');
      else if (key === 'tellT') objF.text = '体を巻いた' + sm('尾で薙いでくる。下がるか、くぐって回避');
      else if (key === 'tellR') objF.text = '喉をふくらませた' + sm('低く突っ込んでくる。横へかわせ');
      else if (key === 'open') objF.text = '隙！' + sm('砂を振るっている。今のうちに溜め斬り');
      else if (key === 'fight') objF.text = 'スナモグリと戦う' + sm('潜ったら足元に注意。地上では尾と突進のあとが隙');
      else { objF.text = '拠点の伊佐に知らせる' + sm('赤い布の門を入ってすぐ、道を挟んで馬の向かいにいる'); objF.target = npcV; objF.label = '砂渡りの伊佐'; }
    }
    return objF;
  }
  let hudEl = null, hudText = '';
  function hud(k) {
    if (!doc) return;
    if (!hudEl) { hudEl = doc.createElement('div'); hudEl.id = 'des283'; doc.body.appendChild(hudEl); }
    const S = S2(), show = k > 0.6 && !(d.quiet && d.quiet());
    hudEl.style.display = show ? 'block' : 'none';
    if (!show) return;
    const t = '<b>西の砂丘</b>　' + (S.veil ? '砂除けの覆面' : '<span style="color:#d8b890">照り返しがまぶしい</span>') + (S.charm ? '・根付' : '') + (S.shoes ? '・沓' : '');
    if (t !== hudText) { hudText = t; hudEl.innerHTML = t; }
  }
  let nowT = 0;
  function update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1); nowT += dt;
    if (!hunter || !hunter.pos || !Number.isFinite(hunter.pos.x + hunter.pos.z)) return;
    beastFrame(dt, nowT);
  }
  const ctr = { lastCrest: 0 };
  function frame(realDt, time, focus, { camera, scene, sunDir, renderer, cam }) {
    const S = S2();
    desertFog281.veil = !!S.veil;
    const k = desertSkyFrame283(sky, { focus, camera, scene, sunDir, renderer, time, dt: realDt, veil: !!S.veil });
    let crest = 0;
    if (k > 0.01) {
      const x = hunter.pos.x, z = hunter.pos.z, h0 = ground(x, z);
      let a = 0; for (let i = 0; i < 6; i++) { const an = i * 1.047; a += ground(x + Math.sin(an) * 6, z + Math.cos(an) * 6); }
      crest = crest283(h0, a / 6);
    }
    ctr.lastCrest = crest;
    const gust = typeof window !== 'undefined' && window.__wind56 && Number.isFinite(window.__wind56.gust) ? clamp(window.__wind56.gust, 0, 1) : 0.5;
    windFrame283(realDt, { k, crest, gust, veil: !!S.veil, quiet: d.quiet ? d.quiet() : false, lx: camera.position.x, lz: camera.position.z, yaw: cam ? cam.yaw : 0 });
    hud(k);
    if (api.frame285) api.frame285(realDt, time, k, { camera, cam });
    return k;
  }
  function chain(b0) {
    if (!b0 || b0.__desert283) return;
    b0.__desert283 = true;
    const b = { swing: b0.swing, objective: b0.objective };
    b0.swing = (charge, reach, opt) => b.swing(charge, reach, opt) || swing(charge, reach);
    b0.objective = (l) => objective(l) || b.objective(l);
  }
  function load() { Bz.done = false; setB('off'); grp.visible = false; }
  const api = {
    update, frame, chain, load, talk, openMat, closeMat, pick, objective,
    get matOpen() { return matOpen; }, get beast() { return Bz; }, tally, sky, group: grp, onSand: onSand283,
    crest: () => ctr.lastCrest, wind: wind283, sfxN: SAND_SFX.n, desertK: () => desertSky283.k, day: () => desertSky283.day,
    kill: () => { if (hittable283(Bz.state) && Bz.state !== 'dying') { Bz.hp = 0; die(); } },
    force: (state) => { if (Bz.state === 'off') spawn(); setB(state); if (state === 'bask' || state === 'stalk') { Bz.sink = 0; } return Bz.state; },
    place: (x, z) => { Bz.x = x; Bz.z = z; lay(x, z, Bz.facing); },
    attach285(make) { if (!D285 || X) return X; X = make({ px, pz, ox, oz, py, Bz, SEG, SP, group: grp }) || null; if (X) { lay(Bz.x, Bz.z, Bz.facing); draw(0, 0, 'bask'); } return X; },
    frame285: null, get body285() { return X; },
    get shown() { return ['alert', 'bask', 'stalk', 'rise', 'burst', 'brec', 'tellB', 'tellT', 'tellR', 'whip', 'wrec', 'rush', 'rrec'].includes(Bz.state) && Bz.dist < 45; }, get move() { return Bz.state; },
  };
  if (typeof window !== 'undefined') window.__desert283 = api;
  return api;
}
