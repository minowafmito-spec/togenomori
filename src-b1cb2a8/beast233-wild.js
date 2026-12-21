import * as THREE from 'three';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { impactStop } from './fx.js';
import { heightAt } from './world.js';
import { valleyReachNear, valleyDepth } from './valley-data.js';
import { WILD233, STRIP233, stripX233 } from './beast233-data.js';
import { fx233Critter, fx233CritterHit } from './fx233.js';
import { FX234 } from './fx234.js';
import { yamadoriFlush235, yamadoriHurry235 } from './qafix235.js';
import { atHome299 } from './home299.js';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function createWild233(d) {
  const W = WILD233, ground = (x, z) => fin(heightAt(x, z), -3.4);
  const walkOk = (x, z) => valleyReachNear(x, z, 0) && !(valleyDepth(x, z) > 0.08);
  const part = (name) => {
    const s = d.src && d.src.getObjectByName(name);
    if (!s) return null;
    const c = s.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return c;
  };
  const root = new THREE.Group(); root.name = 'Beast233 Wild';
  d.scene.add(root);
  const list = [];
  const trunkNear = (x, z, r) => {
    let best = null, bd = r;
    for (const c of d.colliders || []) {
      if (c.low || c.rock || c.npc || c.q231 || !(c.r > 0.14) || c.r > 1.2) continue;
      const dd = Math.hypot(c.x - x, c.z - z);
      if (dd < bd) { bd = dd; best = c; }
    }
    return best;
  };
  function add(kind, home, i) {
    const g = new THREE.Group(); g.name = 'Beast233 ' + kind + i;
    const body = new THREE.Group(); g.add(body);
    const m = part(kind === 'yamadori' ? 'Yamadori233' : 'Risu233');
    if (!m) return null;
    body.add(m);
    let fly = null;
    if (kind === 'yamadori') { fly = part('Yamadori233Fly'); if (fly) { fly.visible = false; fly.position.y = 0.2; body.add(fly); } }
    root.add(g);
    let tree = null;
    if (kind === 'risu') {
      let bd = 18;
      for (const t of d.colliders || []) if (t.tree233 && !list.some((o) => o.tree === t)) { const dd = Math.hypot(t.x - home[0], t.z - home[1]); if (dd < bd) { bd = dd; tree = t; } }
      if (!tree) tree = trunkNear(home[0], home[1], 7);
      if (tree) { const a = Math.atan2(home[0] - tree.x, home[1] - tree.z); home = [tree.x + Math.sin(a) * (tree.r + 0.9), tree.z + Math.cos(a) * (tree.r + 0.9)]; }
    }
    const c = { kind, i, root: g, body, model: m, fly, home, home0: home, tree, x: home[0], z: home[1], y: 0, facing: Math.random() * TAU, state: 'idle', t: 0, hp: W[kind].hp || 1, alive: true,
      tx: home[0], tz: home[1], look: 1, phase: Math.random() * 10, speed: 0, raise: 0, h: 0, hTop: 3, gone: false, seen: false, deadT: 0, dist: 99, ax: 0, az: 0, air: 0, calm: 0, voice: 0, said: false };
    list.push(c);
    return c;
  }
  W.yamadori.homes.forEach((h, i) => add('yamadori', h, i));
  W.risu.homes.forEach((h, i) => add('risu', h, i));
  const tally = { flushes: 0, yamadoriKills: 0, climbs: 0, chatters: 0, seen: { yamadori: 0, risu: 0 } };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const H = { x: 0, z: 0, lx: NaN, lz: NaN, v: 0 };
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) d.particles?.burst(type, tmp.set(x, y, z), n, o); };
  const set = (c, s) => { c.state = s; c.t = 0; };
  const hunterLive = () => d.hunter && d.hunter.state !== 'dead';
  function reset() {
    for (const c of list) {
      c.home = c.home0; c.x = c.home[0]; c.z = c.home[1]; c.alive = true; c.hp = W[c.kind].hp || 1; c.gone = false; c.deadT = 0; c.raise = 0; c.h = 0; c.air = 0; c.root.visible = true; c.root.scale.setScalar(1);
      c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.body.scale.set(1, 1, 1);
      c.y = ground(c.x, c.z); c.root.position.set(c.x, c.y, c.z);
      if (c.fly) { c.fly.visible = false; c.model.visible = true; }
      set(c, 'idle');
    }
  }
  reset();
  function yamaStep(c, dt) {
    const T = W.yamadori, run = H.v > 4.8, mov = H.v > 0.6;
    switch (c.state) {
      case 'idle': {
        c.look -= dt;
        if (c.look <= 0) { c.look = rnd(1.2, 3); const a = Math.random() * TAU, r = Math.random() * 2; c.tx = c.home[0] + Math.cos(a) * r; c.tz = c.home[1] + Math.sin(a) * r; }
        move(c, c.tx, c.tz, T.walk, dt);
        if (hunterLive() && yamadoriFlush235(c.dist, run, false, T.flush, T.runFlush)) { flush(c); break; }
        if (hunterLive() && ((mov && c.dist < T.notice) || (run && c.dist < T.runNotice))) { set(c, 'hurry'); if (!c.seen) { c.seen = true; tally.seen.yamadori++; } d.sfx?.at(c.x, c.z).yamadori233?.(0.6, false); }
        break;
      }
      case 'hurry': {
        const dx = c.x - H.x, dz = c.z - H.z, dl = Math.hypot(dx, dz) || 1;
        let best = NaN;
        for (let k = 0; k < 7; k++) { const a = Math.atan2(dx / dl, dz / dl) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5; if (walkOk(c.x + Math.sin(a) * 1.2, c.z + Math.cos(a) * 1.2)) { best = a; break; } }
        if (Number.isFinite(best)) { c.facing = wrap(c.facing + clamp(wrap(best - c.facing), -6 * dt, 6 * dt)); step(c, yamadoriHurry235(T.hurry), dt); }
        if (hunterLive() && yamadoriFlush235(c.dist, run, !Number.isFinite(best), T.flush, T.runFlush)) { flush(c); break; }
        if (c.dist > T.notice + 6 && c.t > 2) { set(c, 'idle'); c.tx = c.x; c.tz = c.z; c.home = [c.x, c.z]; }
        break;
      }
      case 'flush': {
        const u = clamp(c.t / 0.45, 0, 1);
        c.air = T.flyH * (1 - (1 - u) * (1 - u));
        c.x += Math.sin(c.facing) * T.flySpeed * 0.45 * dt; c.z += Math.cos(c.facing) * T.flySpeed * 0.45 * dt;
        if (u >= 1) set(c, 'glide');
        break;
      }
      case 'glide': {
        const dl = Math.hypot(c.tx - c.x, c.tz - c.z);
        c.facing = wrap(c.facing + clamp(wrap(Math.atan2(c.tx - c.x, c.tz - c.z) - c.facing), -1.5 * dt, 1.5 * dt));
        const sp = T.flySpeed * clamp(dl / 6, 0.35, 1);
        c.x += Math.sin(c.facing) * sp * dt; c.z += Math.cos(c.facing) * sp * dt;
        c.air = T.flyH * clamp(dl / 10, 0, 1);
        if (dl < 0.6 || c.t > 7) { c.air = 0; set(c, 'idle'); c.home = [c.x, c.z]; c.look = rnd(1.5, 3); burst('dust', c.x, ground(c.x, c.z) + 0.05, c.z, 4, { speed: 1, up: 0.5, spread: 0.4 }); }
        break;
      }
      case 'gone':
        if (c.t > T.rest && c.dist > 25) { const h = W.yamadori.homes[c.i]; c.x = h[0]; c.z = h[1]; c.home = h; c.gone = false; c.root.visible = true; set(c, 'idle'); }
        break;
    }
    const inAir = c.state === 'flush' || c.state === 'glide';
    if (c.fly) { c.fly.visible = inAir; c.model.visible = !inAir; }
    const walking = c.speed > 0.1;
    c.phase += dt * (inAir ? 26 : walking ? (c.state === 'hurry' ? 14 : 8) : 0);
    c.raise += ((c.state === 'hurry' ? 1 : 0) - c.raise) * Math.min(1, dt * 8);
    if (inAir) {
      const beat = c.state === 'flush' ? 1 : clamp(1 - c.t * 0.8, 0.1, 1) * 0.4;
      c.body.position.set(0, c.air, 0);
      c.body.rotation.set(c.state === 'flush' ? -0.35 : 0.04, 0, 0.12 * Math.sin(c.phase * 0.25));
      if (c.fly) c.fly.scale.set(1 + 0.12 * beat * Math.sin(c.phase), 1, 1);
    } else {
      const peck = c.state === 'idle' && !walking ? Math.max(0, Math.sin(c.phase * 0.6 + c.t * 3.1)) ** 8 : 0;
      c.body.position.set(0, walking ? 0.015 * Math.abs(Math.sin(c.phase)) : 0, 0);
      c.body.rotation.set(0.35 * peck - 0.08 * c.raise + (walking ? 0.04 * Math.sin(c.phase) : 0), 0, 0);
      if (c.fly) c.fly.scale.set(1, 1, 1);
    }
    c.speed *= 0.7;
  }
  function flush(c) {
    set(c, 'flush'); tally.flushes++;
    const T = W.yamadori;
    const base = Math.atan2(c.x - H.x, c.z - H.z);
    let ok = false;
    for (let k = 0; k < 36 && !ok; k++) {
      const j = k % 18, a = base + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * 0.35, r = rnd(T.fly[0], T.fly[1]);
      const x = c.x + Math.sin(a) * r, z = c.z + Math.cos(a) * r;
      const onStrip = z > STRIP233.z0 && z < STRIP233.z1 && Math.abs(x - stripX233(z)) < STRIP233.half + 2;
      if ((onStrip || k >= 18) && walkOk(x, z)) { c.tx = x; c.tz = z; c.facing = a; ok = true; }
    }
    if (!ok) { c.tx = c.x + Math.sin(base) * 30; c.tz = c.z + Math.cos(base) * 30; c.facing = base; c.lost = true; } else c.lost = false;
    d.sfx?.at(c.x, c.z).yamadori233?.(1.2, true);
    burst('leaf', c.x, ground(c.x, c.z) + 0.3, c.z, 8, { speed: 2.5, up: 2, spread: 0.6 });
    burst('dust', c.x, ground(c.x, c.z) + 0.05, c.z, 6, { speed: 2, up: 1, spread: 0.5 });
    if (!c.seen) { c.seen = true; tally.seen.yamadori++; }
  }
  function risuStep(c, dt) {
    const T = W.risu, tr = c.tree, mov = H.v > 0.6;
    switch (c.state) {
      case 'idle': {
        c.look -= dt;
        if (c.look <= 0) {
          c.look = rnd(0.8, 2.4);
          const ox = tr ? tr.x : c.home[0], oz = tr ? tr.z : c.home[1], a = Math.random() * TAU, r = (tr ? tr.r : 0) + 0.4 + Math.random() * 1.8;
          c.tx = ox + Math.cos(a) * r; c.tz = oz + Math.sin(a) * r;
        }
        if (Math.sin(c.t * 2.2 + c.i) > -0.2) move(c, c.tx, c.tz, 1.3, dt);
        if (hunterLive() && mov && c.dist < T.notice) { set(c, 'sit'); if (!c.seen) { c.seen = true; tally.seen.risu++; } }
        if (hunterLive() && c.dist < T.dash) startDash(c);
        break;
      }
      case 'sit': {
        turn(c, H.x, H.z, dt, 6);
        if (hunterLive() && c.dist < T.dash) { startDash(c); break; }
        if (c.dist > T.notice + 3 || c.t > 5) set(c, 'idle');
        break;
      }
      case 'dash': {
        if (!tr) { const a = Math.atan2(c.x - H.x, c.z - H.z); c.facing = wrap(c.facing + clamp(wrap(a - c.facing), -9 * dt, 9 * dt)); step(c, T.run, dt); if (c.dist > T.calm) set(c, 'idle'); break; }
        const dx = tr.x - c.x, dz = tr.z - c.z, dl = Math.hypot(dx, dz);
        c.facing = Math.atan2(dx, dz);
        if (dl > tr.r + 0.1) { const s = Math.min(T.run * dt, dl - tr.r - 0.06); c.x += dx / dl * s; c.z += dz / dl * s; c.speed = T.run; }
        else { set(c, 'climb'); c.hTop = rnd(T.h[0], T.h[1]); tally.climbs++; d.sfx?.at(c.x, c.z).risu233?.(0.7); }
        break;
      }
      case 'climb': case 'down': {
        const up = c.state === 'climb';
        c.h = clamp(c.h + (up ? 1 : -1) * T.climb * dt, 0, c.hTop);
        onTrunk(c, dt);
        if (up && c.h >= c.hTop) { set(c, 'cling'); c.calm = 0; c.voice = 0; }
        if (!up && c.h <= 0) { set(c, 'idle'); c.look = 0; }
        break;
      }
      case 'cling': {
        onTrunk(c, dt);
        c.voice -= dt;
        if (c.voice <= 0 && c.dist < 30) { c.voice = rnd(1.2, 2.6); tally.chatters++; d.sfx?.at(c.x, c.z).risu233?.(0.9); }
        c.calm = c.dist > T.calm ? c.calm + dt : 0;
        if (c.calm > T.down) set(c, 'down');
        break;
      }
    }
    const onT = c.state === 'climb' || c.state === 'cling' || c.state === 'down';
    c.phase += dt * (c.speed > 0.2 || (onT && c.state !== 'cling') ? 16 : 0);
    const sit = c.state === 'sit' ? 1 : 0;
    c.raise += (sit - c.raise) * Math.min(1, dt * 10);
    if (onT) {
      const fl = c.state === 'cling' ? 0.08 * Math.sin(c.t * 17) * (Math.sin(c.t * 2.1) > 0.3 ? 1 : 0) : 0;
      c.body.rotation.set(-Math.PI / 2, 0, fl);
      c.body.position.set(0, 0, 0);
    } else {
      c.body.rotation.set(-0.95 * c.raise + (c.speed > 0.2 ? 0.12 * Math.sin(c.phase) : 0), 0, 0);
      c.body.position.set(0, c.speed > 0.2 ? 0.05 * Math.abs(Math.sin(c.phase)) : 0, -0.05 * c.raise);
    }
    c.speed *= 0.7;
  }
  function startDash(c) {
    set(c, 'dash');
    d.sfx?.at(c.x, c.z).risu233?.(1.1);
    if (!c.seen) { c.seen = true; tally.seen.risu++; }
  }
  function onTrunk(c, dt) {
    const tr = c.tree;
    if (!tr) return;
    let dx = c.x - tr.x, dz = c.z - tr.z;
    const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    const want = Math.atan2(tr.x - H.x, tr.z - H.z), cur = Math.atan2(dx, dz), e = wrap(want - cur);
    const a = cur + clamp(e, -1.2 * dt, 1.2 * dt);
    c.x = tr.x + Math.sin(a) * (tr.r + 0.07); c.z = tr.z + Math.cos(a) * (tr.r + 0.07);
    c.facing = Math.atan2(tr.x - c.x, tr.z - c.z);
  }
  function turn(c, tx, tz, dt, rate) { const e = wrap(Math.atan2(tx - c.x, tz - c.z) - c.facing); c.facing = wrap(c.facing + clamp(e, -rate * dt, rate * dt)); }
  function move(c, tx, tz, speed, dt) {
    const dx = tx - c.x, dz = tz - c.z, dl = Math.hypot(dx, dz);
    if (dl < 0.12) return;
    turn(c, tx, tz, dt, 6);
    if (Math.abs(wrap(Math.atan2(dx, dz) - c.facing)) < 0.9) step(c, Math.min(speed, dl / Math.max(dt, 1e-3)), dt);
  }
  function step(c, speed, dt) {
    const nx = c.x + Math.sin(c.facing) * speed * dt, nz = c.z + Math.cos(c.facing) * speed * dt;
    if (walkOk(nx, nz)) { c.x = nx; c.z = nz; c.speed = speed; }
  }
  prey345('wild233', list, { r: 0.25, h: 0.3, lockR: 0, ok: (c) => c.alive && !c.gone && c.kind === 'yamadori' && c.root.visible && !(c.air > 0.2) });
  function swing(charge, reach) {
    const h = d.hunter;
    let best = null, bd = 1e9;
    for (const c of list) {
      if (!c.alive || c.gone || c.kind !== 'yamadori' || !c.root.visible || c.air > 0.2) continue;
      const dx = c.x - h.pos.x, dz = c.z - h.pos.z, dd = Math.hypot(dx, dz) - 0.25;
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
    tmp.set(c.x, c.y + 0.25, c.z);
    d.particles?.burst('blood', tmp, 2 + Math.round(charge * 2), { speed: 3, up: 2, spread: 0.5 });
    d.particles?.burst('hair', tmp, 8, { speed: 2.5, up: 2, spread: 0.7 });
    d.particles?.burst('leaf', tmp, 3, { speed: 2, up: 1.5, spread: 0.5 });
    d.addFloat?.(String(dmg), tmp2.set(c.x, c.y + 0.8, c.z), charge >= 1 ? 'big' : '');
    if (routed) fx233Critter('pheasant', 'feather', tmp.x, tmp.y, tmp.z, charge, c.hp <= 0, false, W.yamadori.hp);
    c.chop234 = routed && fx233CritterHit(charge, c.hp <= 0);
    if (routed && !c.chop234) d.sfx?.hit?.(charge, c.hp <= 0);
    if (c.hp <= 0) kill(c); else flush(c);
    return true;
  }
  function kill(c) {
    c.alive = false; set(c, 'dead'); c.deadT = 0; c.air = 0;
    tally.yamadoriKills++;
    if (!c.chop234) d.sfx?.killBlow?.(0.4);
    if (c.fly) { c.fly.visible = false; c.model.visible = true; }
    c.body.rotation.set(0, 0, 1.35); c.body.position.set(0, 0.06, 0);
    for (const id of W.yamadori.drops) {
      const a = Math.atan2(d.hunter.pos.x - c.x, d.hunter.pos.z - c.z) + rnd(-0.6, 0.6);
      const to = new THREE.Vector3(c.x + Math.sin(a) * 0.8, 0, c.z + Math.cos(a) * 0.8);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(c.x, c.y + 0.4, c.z), to, 0, false);
    }
    d.saveGame?.('beast233 yamadori drop');
    try { d.onKill?.('yamadori', {}); } catch (e) { console.warn('[beast233] onKill', e); }
    d.log?.('beast233 killed a yamadori');
  }
  let camp = true, mapT = 0, swingT = 0;
  function update(dt) {
    if (!(dt > 0)) return;
    const h = d.hunter;
    if (!h || !h.pos) return;
    H.x = h.pos.x; H.z = h.pos.z;
    if (Number.isFinite(H.lx)) { const v = Math.hypot(H.x - H.lx, H.z - H.lz) / dt; H.v += ((Number.isFinite(v) ? Math.min(v, 20) : 0) - H.v) * Math.min(1, dt * 6); }
    H.lx = H.x; H.lz = H.z;
    if (atHome299(H.x, H.z, d.campZ)) { if (!camp) { camp = true; reset(); } } else if (!atHome299(H.x, H.z, d.campZ + 3)) camp = false;
    mapT -= dt;
    const m = mapT <= 0 && d.map ? d.map() : null;
    if (mapT <= 0) mapT = 0.3;
    swingT = h.state === 'swing' ? swingT + dt : 0;
    const swingNear = swingT > 0.28 && swingT - dt <= 0.28;
    for (const c of list) {
      c.dist = Math.hypot(c.x - H.x, c.z - H.z);
      if (c.dist > 110) { c.root.visible = false; continue; }
      c.t += dt;
      if (!c.alive) {
        c.deadT += dt;
        if (c.deadT > 8) { const k = Math.max(0, 1 - (c.deadT - 8) / 1.5); c.root.scale.setScalar(k); if (k <= 0) c.root.visible = false; }
        continue;
      }
      if (c.kind === 'yamadori') {
        if (swingNear && c.dist < 3.6 && (c.state === 'idle' || c.state === 'hurry') && hunterLive()) flush(c);
        yamaStep(c, dt);
        if (c.state === 'glide' && c.lost && c.t > 2.5) { set(c, 'gone'); c.gone = true; c.root.visible = false; c.air = 0; }
      } else risuStep(c, dt);
      if (!c.gone) c.root.visible = c.dist < 85;
      const gy = ground(c.x, c.z);
      c.y = c.kind === 'risu' ? gy + c.h : gy;
      c.root.position.set(c.x, c.y, c.z);
      c.root.rotation.y = c.facing;
      if (m && !c.gone && c.dist < (c.kind === 'yamadori' ? 22 : 16)) m.see?.(c.kind);
    }
  }
  const info = () => ({ tally: JSON.parse(JSON.stringify(tally)), list: list.map((c) => ({ kind: c.kind, state: c.state, alive: c.alive, x: +c.x.toFixed(1), z: +c.z.toFixed(1), y: +c.y.toFixed(2), h: +c.h.toFixed(2), dist: +c.dist.toFixed(1), hp: c.hp, gone: c.gone, tree: c.tree ? [+c.tree.x.toFixed(1), +c.tree.z.toFixed(1), +c.tree.r.toFixed(2)] : null })) });
  function force(kind, state, i = 0) {
    const c = list.filter((q) => q.kind === kind)[i];
    if (!c) return null;
    if (state === 'flush' && c.kind === 'yamadori') flush(c);
    else if (state === 'dash' && c.kind === 'risu') startDash(c);
    else set(c, state);
    return c.state;
  }
  const api = { list, update, swing, reset, info, force, tally, root };
  return api;
}
