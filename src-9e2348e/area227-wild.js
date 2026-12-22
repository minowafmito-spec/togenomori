import * as THREE from 'three';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { impactStop } from './fx.js';
import { heightAt } from './world.js';
import { AREA227, WILD227, poolAt227, area227ReachAt } from './area227-data.js';
import { A228, TEN228, tenFast228 } from './area228-data.js';
import { fx233Critter, fx233CritterHit } from './fx233.js';
import { FX234 } from './fx234.js';
import { atHome299 } from './home299.js';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function createWild227(d) {
  const W = WILD227, ground = (x, z) => fin(heightAt(x, z), AREA227.bowl.floor);
  const waterY = AREA227.bowl.floor + AREA227.water;
  const pond = AREA227.pools.find((p) => p.id === W.oshidori.pond);
  const part = (name) => {
    const s = d.src && d.src.getObjectByName(name);
    if (!s) return null;
    const c = s.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return c;
  };
  const root = new THREE.Group(); root.name = 'Area227 Wild';
  d.scene.add(root);
  const list = [];
  const walkOk = (x, z) => area227ReachAt(x, z) === 1 && !poolAt227(x, z);
  function add(kind, home, i) {
    const g = new THREE.Group(); g.name = 'Area227 ' + kind + i;
    const body = new THREE.Group(); g.add(body);
    const m = part(kind === 'ten' ? 'Marten227' : kind === 'mamushi' ? 'Viper227' : 'Oshidori227');
    if (!m) return null;
    body.add(m);
    let fly = null;
    if (kind === 'oshidori') { fly = part('Oshidori227Fly'); if (fly) { fly.visible = false; body.add(fly); } }
    root.add(g);
    const c = { kind, i, root: g, body, model: m, fly, home, x: home[0], z: home[1], y: 0, facing: Math.random() * TAU, state: 'idle', t: 0, hp: W[kind].hp || 1, alive: true,
      tx: home[0], tz: home[1], look: 1, phase: Math.random() * 10, speed: 0, pitch: 0, raise: 0, lunge: 0, cool: 0, calm: 0, flees: 0, gone: false, hiss: 0, seen: false, deadT: 0, dist: 99, ldx: 0, ldz: 1, vy: 0, said: false };
    list.push(c);
    return c;
  }
  W.ten.homes.forEach((h, i) => add('ten', h, i));
  W.mamushi.homes.forEach((h, i) => add('mamushi', h, i));
  for (let i = 0; i < W.oshidori.n; i++) { const a = i * 2.4 + 0.6; add('oshidori', [pond.x + Math.cos(a) * pond.r * 0.4, pond.z + Math.sin(a) * pond.r * 0.4], i); }
  const tally = { tenSeen: 0, tenFlee: 0, tenKills: 0, viperWarn: 0, viperStrikes: 0, viperBites: 0, viperKills: 0, duckFlights: 0 };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const H = { x: 0, z: 0, lx: NaN, lz: NaN, v: 0 };
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) d.particles?.burst(type, tmp.set(x, y, z), n, o); };
  const say = (c, text) => d.addFloat?.(text, tmp2.set(c.x, c.y + 0.9, c.z), '');
  const set = (c, s) => { c.state = s; c.t = 0; };
  function reset() {
    for (const c of list) {
      c.x = c.home[0]; c.z = c.home[1]; c.alive = true; c.hp = W[c.kind].hp || 1; c.gone = false; c.flees = 0; c.deadT = 0; c.raise = 0; c.lunge = 0; c.cool = 0; c.root.visible = true; c.root.scale.setScalar(1);
      c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0);
      if (c.fly) { c.fly.visible = false; c.model.visible = true; }
      c.y = ground(c.x, c.z); c.root.position.set(c.x, c.y, c.z);
      set(c, c.kind === 'mamushi' ? 'coil' : c.kind === 'oshidori' ? 'swim' : 'idle');
    }
  }
  reset();
  function tenStep(c, dt) {
    const T = W.ten, hunterNear = c.dist < T.notice, fast = tenFast228(H.v);
    switch (c.state) {
      case 'idle': {
        c.look -= dt;
        if (c.look <= 0) { c.look = rnd(1.5, 3.5); const a = Math.random() * TAU, r = Math.random() * 2.5; c.tx = c.home[0] + Math.cos(a) * r; c.tz = c.home[1] + Math.sin(a) * r; }
        move(c, c.tx, c.tz, T.walk, dt);
        if (hunterNear && hunterLive()) { set(c, 'stand'); c.look = rnd(T.look[0], T.look[1]); d.sfx?.at(c.x, c.z).ten227?.(0.9); if (!c.seen) { c.seen = true; tally.tenSeen++; } }
        break;
      }
      case 'stand': case 'lookBack': {
        turn(c, H.x, H.z, dt, 5);
        const flee = c.state === 'lookBack' ? (fast ? T.flee : 3.2) : (fast ? T.flee : T.flee * 0.62);
        if (A228.on) {
          const still = H.v < TEN228.still, swinging = d.hunter.state === 'swing' || d.hunter.state === 'dodge';
          if ((c.dist < flee && !still) || (swinging && c.dist < T.flee) || (fast && c.dist < T.flee)) { set(c, 'startle'); break; }
          c.calm = still ? c.calm + dt : 0;
          if (c.calm > TEN228.curious && c.dist > TEN228.near + 0.3 && c.state === 'stand') { set(c, 'curious'); break; }
        } else if (c.dist < flee) { startFlee(c); break; }
        if (c.t > c.look) { if (c.dist > T.notice + 2) set(c, c.state === 'lookBack' ? 'return' : 'idle'); else c.t = 0; }
        break;
      }
      case 'flee': {
        const dx = c.x - H.x, dz = c.z - H.z, dl = Math.hypot(dx, dz) || 1;
        let best = NaN;
        for (let k = 0; k < 9; k++) {
          const a = Math.atan2(dx / dl, dz / dl) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.42 + c.ldx * 0.2;
          if (walkOk(c.x + Math.sin(a) * 1.4, c.z + Math.cos(a) * 1.4)) { best = a; break; }
        }
        if (!Number.isFinite(best)) { set(c, 'cornered'); d.sfx?.at(c.x, c.z).ten227?.(1.2); break; }
        c.facing = wrap(c.facing + clamp(wrap(best - c.facing), -9 * dt, 9 * dt));
        step(c, T.speed, dt);
        if (c.t > 2.6 && c.dist > 12) { set(c, 'lookBack'); c.look = rnd(0.9, 1.6); d.sfx?.at(c.x, c.z).ten227?.(0.6); }
        break;
      }
      case 'curious': {
        move(c, H.x, H.z, TEN228.creep, dt);
        if (H.v > TEN228.still + 0.6 || d.hunter.state === 'swing' || d.hunter.state === 'dodge') { set(c, 'startle'); break; }
        if (c.dist < TEN228.near || c.t > 6) { set(c, 'stand'); c.look = rnd(T.look[0], T.look[1]) + 1.5; c.calm = -2; }
        break;
      }
      case 'startle': {
        turn(c, H.x, H.z, dt, 8);
        if (c.t > TEN228.startle) startFlee(c);
        break;
      }
      case 'cornered': {
        turn(c, H.x, H.z, dt, 6);
        if (c.dist > 6 || c.t > 2.5) startFlee(c);
        break;
      }
      case 'return': {
        move(c, c.home[0], c.home[1], T.walk * 1.4, dt);
        if (Math.hypot(c.x - c.home[0], c.z - c.home[1]) < 0.8) set(c, 'idle');
        if (hunterNear && hunterLive()) { set(c, 'stand'); c.look = rnd(T.look[0], T.look[1]); }
        break;
      }
      case 'gone': {
        if (c.t > T.hide && c.dist > 22) {
          let h = c.home;
          for (const q of T.homes) if (Math.hypot(q[0] - H.x, q[1] - H.z) > 22) { h = q; break; }
          c.x = h[0]; c.z = h[1]; c.gone = false; c.root.visible = true; c.flees = 0; set(c, 'idle');
        }
        break;
      }
    }
    const run = c.state === 'flee' ? 1 : 0, walk = c.speed > 0.2 && !run ? 1 : 0;
    c.phase += dt * (run ? 13 : walk ? 7 : 0);
    const up = c.state === 'stand' || c.state === 'lookBack' || c.state === 'cornered' || c.state === 'startle' ? 1 : 0;
    c.raise += (up - c.raise) * Math.min(1, dt * 9);
    c.pitch = -1.05 * c.raise + (run ? 0.28 * Math.sin(c.phase) : walk ? 0.06 * Math.sin(c.phase) : 0);
    c.body.position.y = (run ? 0.13 * Math.abs(Math.sin(c.phase)) : walk ? 0.02 * Math.abs(Math.sin(c.phase)) : 0) + 0.04 * c.raise;
    c.body.position.z = -0.28 * c.raise;
    c.body.rotation.set(c.pitch, 0, 0);
    c.speed *= 0.8;
  }
  function startFlee(c) {
    set(c, 'flee'); c.flees++; tally.tenFlee++;
    c.ldx = Math.random() < 0.5 ? -1 : 1;
    d.sfx?.at(c.x, c.z).ten227?.(1.1);
    burst('dust', c.x, c.y + 0.1, c.z, 4, { speed: 2, up: 0.6, spread: 0.4 });
    if (c.flees > 4 && c.dist > 9) { set(c, 'gone'); c.gone = true; c.root.visible = false; }
  }
  function viperStep(c, dt) {
    const T = W.mamushi;
    c.cool = Math.max(0, c.cool - dt);
    switch (c.state) {
      case 'coil':
        c.raise += (0 - c.raise) * Math.min(1, dt * 3);
        if (c.dist < T.warn && hunterLive()) { set(c, 'warn'); c.hiss = 0; tally.viperWarn++; if (!c.said) { c.said = true; say(c, '鎌首をもたげた'); } }
        break;
      case 'warn': {
        turn(c, H.x, H.z, dt, 4);
        c.raise += (1 - c.raise) * Math.min(1, dt * 7);
        c.hiss -= dt; if (c.hiss <= 0) { c.hiss = 1.3; d.sfx?.at(c.x, c.z).mamushi227?.(0.9, 0.7); }
        if (c.dist < T.strike && c.cool <= 0 && hunterLive()) { set(c, 'tell'); c.ldx = (H.x - c.x) / (c.dist || 1); c.ldz = (H.z - c.z) / (c.dist || 1); d.sfx?.at(c.x, c.z).mamushi227?.(1.2, 0.9); }
        if (c.dist > T.warn + 1.5) { c.calm += dt; if (c.calm > T.calm) { c.calm = 0; set(c, 'coil'); } } else c.calm = 0;
        break;
      }
      case 'tell': {
        c.lunge = -0.18 * Math.min(1, c.t / 0.25);
        c.facing = wrap(c.facing + clamp(wrap(Math.atan2(c.ldx, c.ldz) - c.facing), -6 * dt, 6 * dt));
        if (c.t >= T.tell) { set(c, 'strike'); tally.viperStrikes++; d.sfx?.at(c.x, c.z).mamushi227?.(1.4, 0.25); }
        break;
      }
      case 'strike': {
        const u = clamp(c.t / 0.16, 0, 1);
        c.lunge = -0.18 + (T.reach * 0.85 + 0.18) * Math.sin(u * Math.PI * 0.5);
        if (!c.hit && u > 0.5) {
          const hx = c.x + c.ldx * (T.reach * 0.85), hz = c.z + c.ldz * (T.reach * 0.85);
          if (Math.hypot(H.x - hx, H.z - hz) < 0.75 && hunterLive()) {
            c.hit = true;
            tmp.set(c.x, d.hunter.pos.y, c.z);
            if (d.hunter.hurt(T.dmg, tmp, false)) { tally.viperBites++; d.sfx?.hurt?.(); d.addFloat?.('-' + T.dmg, tmp2.copy(d.hunter.pos).setY(d.hunter.pos.y + 2), 'ouch'); d.log?.('area227 a viper bit the hunter'); }
          }
        }
        if (c.t >= 0.24) { set(c, 'rec'); c.hit = false; }
        break;
      }
      case 'rec':
        c.raise += (0.15 - c.raise) * Math.min(1, dt * 6);
        c.lunge += (T.reach * 0.6 - c.lunge) * Math.min(1, dt * 4);
        if (c.t >= T.rec) { set(c, 'warn'); c.cool = 1.6; }
        break;
    }
    if (c.state !== 'tell' && c.state !== 'strike' && c.state !== 'rec') c.lunge += (0 - c.lunge) * Math.min(1, dt * 5);
    const s = c.state === 'strike' || c.state === 'rec' ? Math.max(0, c.lunge) : 0;
    c.body.scale.set(1, 1 + 0.45 * c.raise - 0.25 * (c.state === 'rec' ? 1 : 0), 1 + s * 0.8);
    c.body.position.set(0, 0, Math.max(-0.2, c.lunge * 0.35));
    c.body.rotation.set(-0.1 * c.raise + (c.state === 'tell' ? 0.12 : 0), 0, 0);
  }
  function duckStep(c, dt) {
    const T = W.oshidori;
    switch (c.state) {
      case 'swim': {
        c.look -= dt;
        if (c.look <= 0) { c.look = rnd(3, 7); const a = Math.random() * TAU, r = Math.random() * pond.r * 0.6; c.tx = pond.x + Math.cos(a) * r; c.tz = pond.z + Math.sin(a) * r; }
        swim(c, c.tx, c.tz, 0.28, dt);
        if (c.dist < T.wary && hunterLive()) set(c, 'wary');
        c.hiss -= dt; if (c.hiss <= 0) { c.hiss = rnd(6, 14); if (c.dist < 30) d.sfx?.at(c.x, c.z).oshidori227?.(0.6, false); }
        break;
      }
      case 'wary': {
        const ax = pond.x - H.x, az = pond.z - H.z, al = Math.hypot(ax, az) || 1;
        swim(c, pond.x + ax / al * pond.r * 0.65 + (c.i ? 0.8 : -0.8), pond.z + az / al * pond.r * 0.65, 0.9, dt);
        if (c.dist < T.fly && hunterLive()) startFly(c);
        else if (c.dist > T.wary + 3) set(c, 'swim');
        break;
      }
      case 'run': {
        const fx = Math.sin(c.facing), fz = Math.cos(c.facing);
        c.x += fx * 3.2 * dt; c.z += fz * 3.2 * dt;
        if (Math.random() < 0.5) burst('spray', c.x, waterY + 0.05, c.z, 1, { speed: 1.5, up: 1.2, spread: 0.3 });
        if (c.t > 0.5) { set(c, 'fly'); c.vy = 2.6; }
        break;
      }
      case 'fly': {
        const fx = Math.sin(c.facing), fz = Math.cos(c.facing);
        c.x += fx * 8 * dt; c.z += fz * 8 * dt; c.y += c.vy * dt; c.vy = Math.min(4, c.vy + dt * 1.2);
        c.facing = wrap(c.facing + (c.i ? 0.25 : -0.25) * dt);
        if (c.t > 9 || c.dist > 70) { set(c, 'away'); c.gone = true; c.root.visible = false; }
        break;
      }
      case 'away':
        if (c.t > T.back && Math.hypot(H.x - pond.x, H.z - pond.z) > 20) {
          const a = Math.random() * TAU; c.x = pond.x + Math.cos(a) * pond.r * 0.5; c.z = pond.z + Math.sin(a) * pond.r * 0.5; c.y = waterY;
          c.gone = false; c.root.visible = true; c.model.visible = true; if (c.fly) c.fly.visible = false; set(c, 'swim');
          burst('spray', c.x, waterY + 0.05, c.z, 6, { speed: 1.5, up: 1, spread: 0.6 });
        }
        break;
    }
    const air = c.state === 'fly' || c.state === 'run';
    if (c.fly) { c.fly.visible = air; c.model.visible = !air; }
    if (!air) c.y = waterY + 0.012 * Math.sin(c.phase * 1.7);
    c.phase += dt * (air ? 22 : 2);
    if (air && c.fly) { c.fly.scale.set(1, 1 + 0.35 * Math.sin(c.phase), 1); c.body.rotation.set(-0.12, 0, (c.i ? 0.18 : -0.18) * Math.min(1, c.t)); }
    else c.body.rotation.set(0, 0, 0.04 * Math.sin(c.phase));
  }
  function startFly(c) {
    set(c, 'run'); tally.duckFlights++;
    const ax = c.x - H.x, az = c.z - H.z;
    c.facing = Math.atan2(ax, az);
    d.sfx?.at(c.x, c.z).oshidori227?.(1.1, true);
    burst('spray', c.x, waterY + 0.05, c.z, 10, { speed: 2.5, up: 1.6, spread: 0.6 });
    for (const o of list) if (o !== c && o.kind === 'oshidori' && (o.state === 'swim' || o.state === 'wary')) { set(o, 'run'); o.facing = c.facing + 0.2; }
  }
  function turn(c, tx, tz, dt, rate) { const e = wrap(Math.atan2(tx - c.x, tz - c.z) - c.facing); c.facing = wrap(c.facing + clamp(e, -rate * dt, rate * dt)); }
  function move(c, tx, tz, speed, dt) {
    const dx = tx - c.x, dz = tz - c.z, dl = Math.hypot(dx, dz);
    if (dl < 0.15) return;
    turn(c, tx, tz, dt, 5);
    if (Math.abs(wrap(Math.atan2(dx, dz) - c.facing)) < 0.9) step(c, Math.min(speed, dl / Math.max(dt, 1e-3)), dt);
  }
  function step(c, speed, dt) {
    const nx = c.x + Math.sin(c.facing) * speed * dt, nz = c.z + Math.cos(c.facing) * speed * dt;
    if (c.kind !== 'ten' || walkOk(nx, nz)) { c.x = nx; c.z = nz; c.speed = speed; }
  }
  function swim(c, tx, tz, speed, dt) {
    const dx = tx - c.x, dz = tz - c.z, dl = Math.hypot(dx, dz);
    if (dl < 0.2) return;
    turn(c, tx, tz, dt, 2.2);
    let nx = c.x + Math.sin(c.facing) * speed * dt, nz = c.z + Math.cos(c.facing) * speed * dt;
    const px = nx - pond.x, pz = nz - pond.z, pl = Math.hypot(px, pz), lim = pond.r * 0.8;
    if (pl > lim) { nx = pond.x + px / pl * lim; nz = pond.z + pz / pl * lim; }
    c.x = nx; c.z = nz;
  }
  const hunterLive = () => d.hunter && d.hunter.state !== 'dead';
  prey345('wild227', list, { r: 0.3, h: 0.3, lockR: 0, ok: (c) => c.alive && !c.gone && c.kind !== 'oshidori' && c.root.visible });
  function swing(charge, reach) {
    const h = d.hunter;
    let best = null, bd = 1e9;
    for (const c of list) {
      if (!c.alive || c.gone || c.kind === 'oshidori' || !c.root.visible) continue;
      const dx = c.x - h.pos.x, dz = c.z - h.pos.z, dd = Math.hypot(dx, dz) - 0.3;
      if (dd > reach + 0.2) continue;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - h.facing));
      if (ang > 1.1 && dd > 0.5) continue;
      if (dd < bd) { bd = dd; best = c; }
    }
    if (!best) return false;
    const c = best, w = h.weaponId, dmg = Math.max(1, Math.round(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 })));
    c.hp -= dmg;
    const G = d.G;
    G.hitstop = Math.max(G.hitstop || 0, impactStop(charge) * 0.7);
    const routed = FX234.on;
    if (!routed) d.sfx?.hit?.(charge, c.hp <= 0);
    tmp.set(c.x, c.y + 0.2, c.z);
    d.particles?.burst('blood', tmp, 3 + Math.round(charge * 3), { speed: 3, up: 2, spread: 0.5 });
    d.particles?.burst(c.kind === 'ten' ? 'hair' : 'fleck', tmp, 5, { speed: 2.5, up: 2, spread: 0.6 });
    d.addFloat?.(String(dmg), tmp2.set(c.x, c.y + 0.8, c.z), charge >= 1 ? 'big' : '');
    fx233Critter(c.kind === 'ten' ? 'ten' : 'mamushi', 'fur', tmp.x, tmp.y, tmp.z, charge, c.hp <= 0, false, 30);
    c.chop234 = routed && fx233CritterHit(charge, c.hp <= 0);
    if (routed && !c.chop234) d.sfx?.hit?.(charge, c.hp <= 0);
    if (c.hp <= 0) kill(c);
    else if (c.kind === 'ten') startFlee(c);
    else { set(c, 'rec'); c.cool = 0.5; }
    return true;
  }
  function kill(c) {
    c.alive = false; set(c, 'dead'); c.deadT = 0;
    if (c.kind === 'ten') tally.tenKills++; else tally.viperKills++;
    if (!c.chop234) d.sfx?.killBlow?.(0.5);
    c.body.rotation.set(0, 0, c.kind === 'ten' ? 1.45 : 0); c.body.position.set(0, c.kind === 'ten' ? 0.08 : 0, 0); c.body.scale.set(1, c.kind === 'ten' ? 1 : 0.55, c.kind === 'ten' ? 1 : 1.3);
    for (const id of W[c.kind].drops) {
      const a = Math.atan2(d.hunter.pos.x - c.x, d.hunter.pos.z - c.z) + rnd(-0.6, 0.6);
      let x = c.x + Math.sin(a) * 0.9, z = c.z + Math.cos(a) * 0.9;
      const p = poolAt227(x, z);
      if (p) { const px = x - p.x, pz = z - p.z, pl = Math.hypot(px, pz) || 1; x = p.x + px / pl * (p.r + 0.7); z = p.z + pz / pl * (p.r + 0.7); }
      const to = new THREE.Vector3(x, 0, z);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(c.x, c.y + 0.4, c.z), to, 0, false);
    }
    d.saveGame?.('area227 ' + c.kind + ' drop');
    try { d.onKill?.(c.kind, {}); } catch (e) { console.warn('[area227] onKill', e); }
    d.log?.('area227 killed a ' + c.kind);
  }
  let camp = true, mapT = 0;
  function update(dt) {
    if (!(dt > 0)) return;
    const h = d.hunter;
    if (!h || !h.pos) return;
    H.x = h.pos.x; H.z = h.pos.z;
    if (Number.isFinite(H.lx)) { const v = Math.hypot(H.x - H.lx, H.z - H.lz) / dt; H.v += ((Number.isFinite(v) ? Math.min(v, 20) : 0) - H.v) * Math.min(1, dt * 6); }
    H.lx = H.x; H.lz = H.z;
    if (atHome299(H.x, H.z, d.campZ)) { if (!camp) { camp = true; reset(); } } else if (!atHome299(H.x, H.z, d.campZ + 3)) camp = false;
    const far = H.z < AREA227.carveZ + 10;
    mapT -= dt;
    const m = mapT <= 0 && d.map ? d.map() : null;
    if (mapT <= 0) mapT = 0.3;
    for (const c of list) {
      c.dist = Math.hypot(c.x - H.x, c.z - H.z);
      if (far && c.state !== 'fly') { c.root.visible = false; continue; }
      c.t += dt;
      if (!c.alive) {
        c.deadT += dt;
        if (c.deadT > 8) { const k = Math.max(0, 1 - (c.deadT - 8) / 1.5); c.root.scale.setScalar(k); if (k <= 0) c.root.visible = false; }
        continue;
      }
      if (c.gone && c.state !== 'gone' && c.state !== 'away') c.gone = false;
      if (c.kind === 'ten') tenStep(c, dt); else if (c.kind === 'mamushi') viperStep(c, dt); else duckStep(c, dt);
      if (!c.gone) c.root.visible = c.dist < 90;
      if (c.kind !== 'oshidori') c.y = ground(c.x, c.z);
      c.root.position.set(c.x, c.y, c.z);
      c.root.rotation.y = c.facing;
      if (m && !c.gone && c.dist < (c.kind === 'oshidori' ? 20 : 13)) m.see?.(c.kind);
    }
  }
  const info = () => ({ tally: { ...tally }, list: list.map((c) => ({ kind: c.kind, state: c.state, alive: c.alive, x: +c.x.toFixed(1), z: +c.z.toFixed(1), y: +c.y.toFixed(2), dist: +c.dist.toFixed(1), hp: c.hp, gone: c.gone })) });
  function force(kind, state, i = 0) {
    const c = list.filter((q) => q.kind === kind)[i];
    if (!c) return null;
    if (state === 'flee' && c.kind === 'ten') startFlee(c);
    else if (state === 'fly' && c.kind === 'oshidori') startFly(c);
    else set(c, state);
    return c.state;
  }
  const api = { list, update, swing, reset, info, force, tally, root };
  return api;
}
