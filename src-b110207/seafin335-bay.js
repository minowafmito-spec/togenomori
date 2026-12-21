import * as THREE from 'three';
import { SEAFIN335, step335, breath335 } from './seafin335-data.js';
import { makeFlames284 } from './night284-flame.js';
import { LIVE286, fxKind286 } from './cook286-data.js';
import { LIVE330 } from './dive330.js';
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function createBay335(d) {
  if (!SEAFIN335.on) return null;
  const F = SEAFIN335.fire, PP = SEAFIN335.people, CL = SEAFIN335.call;
  const root = new THREE.Group(); root.name = 'Bay335 Fire'; d.scene.add(root);
  const fl = new THREE.Group(); fl.name = 'Bay335 Flames'; fl.visible = false; root.add(fl);
  const fx = F.at[0], fz = F.at[1], fy = d.heightAt(fx, fz);
  let ring = null;
  try { ring = d.part(d.assets, 'camp', 'Campfire'); } catch (e) { ring = null; }
  if (ring) {
    ring.name = 'Bay335 Campfire';
    ring.position.set(fx, fy - 0.06, fz); ring.rotation.y = F.yaw; ring.scale.setScalar(F.scale);
    ring.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    root.add(ring);
  }
  if (d.colliders) d.colliders.push({ x: fx, z: fz, r: F.r, low: true, f335: true });
  let flames = null;
  try { flames = makeFlames284({ particles: d.particles, sfx: d.sfx, camera: d.camera }); } catch (e) { flames = null; }
  const tongues = [];
  if (flames) for (const t of F.tongues) { const g = flames.make(t[3]); g.name = 'Bay335 Flame'; g.position.set(fx + t[0], fy + F.y, fz + t[1]); g.scale.setScalar(t[2]); fl.add(g); tongues.push(g); }
  const fire = { x: fx, z: fz, r: F.r, on: true, drawn: false };
  const FIRES = [fire];
  let crackT = 0.6;
  function fireStep(dt, H) {
    const dd = Math.hypot(H.pos.x - fx, H.pos.z - fz), on = dd < F.near && tongues.length > 0;
    if (on !== fire.drawn) { fire.drawn = on; fl.visible = on; }
    if (!on) return;
    const now = performance.now() / 1000, cam = d.camera.position;
    for (let i = 0; i < tongues.length; i++) { const g = tongues[i], u = g.userData.u284; u.uTime.value = now % 4096; u.uK.value = 1; g.lookAt(cam.x, g.position.y, cam.z); }
    let crackled = false;
    crackT -= dt;
    if (crackT <= 0) { crackT = 0.5 + Math.random() * 1.3; if (dd < F.sound) { crackled = true; d.sfx?.at?.(fx, fz)?.crackle?.(0.5 + 0.35 * Math.random()); } }
    if (flames && tongues.length) flames.sparks(dt, tongues[0], 1, crackled, null, null);
  }
  let bon = 0;
  function breathStep() {
    const b = breath335(fxKind286(LIVE286.s));
    if (b === bon) return;
    const dv = d.dive ? d.dive() : null;
    if (!dv || !dv.refresh) { bon = b; return; }
    if (b < bon && LIVE330.under) return;
    bon = b; dv.refresh();
    d.log?.('seafin335 breath ' + (b > 0 ? '+' + b + ' s (潮招きの浜焼き)' : 'as before'));
  }
  const people = ['ama332', 'iso332', 'mi332'].map((id) => ({ id, n: null, y0: 0, home: [0, 0], at: [0, 0], safe: PP.safe[id], s: { mode: 'home', calm: 0, head: 0 }, phase: 0, turned: false, walk: false }));
  const MI = people.find((p) => p.id === CL.who);
  let found = false, findT = 0;
  function find() {
    const N = d.npcs ? d.npcs() : null;
    if (!N || !N.list) return false;
    let k = 0;
    for (const p of people) {
      const n = N.list.find((m) => m.id === p.id) || null;
      p.n = n;
      if (n) { k++; p.y0 = n.yaw0; p.home[0] = p.at[0] = n.x; p.home[1] = p.at[1] = n.z; }
    }
    if (k) d.log?.('seafin335 the bay\'s people found: ' + k);
    return k > 0;
  }
  const crabPt = { on: false, x: 0, z: 0 };
  const fake = { t: 0, x: 0, z: 0 };
  let called = false, calls = 0, downT = 0, forceReact = false;
  const HEAD = new THREE.Vector3();
  function callOut() {
    called = true; calls++;
    d.toast?.(`岬の見張り「${CL.line}」`, CL.sub, CL.ms);
    if (MI && MI.n && d.addFloat) d.addFloat(CL.line, HEAD.set(MI.n.x, MI.n.root.position.y + 2.3, MI.n.z), 'head');
    d.sfx?.talk164?.();
    d.log?.('seafin335 the lookout called 大潮招き out (' + calls + ')');
  }
  const footY = (x, z) => { let y = d.heightAt(x, z); for (let a = 0; a < 4; a++) y = Math.min(y, d.heightAt(x + Math.cos(a * 1.571) * 0.25, z + Math.sin(a * 1.571) * 0.25)); return y - 0.01; };
  function moveTo(p, walking) {
    const n = p.n, x = p.at[0], z = p.at[1], moved = Math.hypot(x - n.x, z - n.z), px = x + (n.ox || 0), pz = z + (n.oz || 0);
    n.x = x; n.z = z;
    if (n.col) { n.col.x = px; n.col.z = pz; }
    p.phase += moved * PP.stride;
    n.root.position.set(px, footY(px, pz) + (walking ? PP.bob * Math.abs(Math.sin(p.phase)) : 0), pz);
    n.root.rotation.z = walking ? PP.sway * Math.sin(p.phase) : 0;
  }
  function settle(p) {
    p.s.mode = 'home'; p.s.calm = 0; p.walk = false;
    if (p.at[0] !== p.home[0] || p.at[1] !== p.home[1]) { p.at[0] = p.home[0]; p.at[1] = p.home[1]; moveTo(p, false); }
    if (p.turned) { p.n.yaw0 = p.y0; p.turned = false; }
  }
  function personStep(p, dt, inBay, up, fight) {
    const n = p.n;
    if (!n) return;
    if (!inBay || !n.root.parent?.visible) { if (p.s.mode !== 'home' || p.turned) settle(p); return; }
    if (p.s.mode === 'home') { p.home[0] = p.at[0] = n.x; p.home[1] = p.at[1] = n.z; }
    const walking = !n.seated && step335(p.s, p.at, p.home, p.safe, crabPt, dt);
    if (walking || p.walk) moveTo(p, walking);
    p.walk = walking;
    let goal = p.y0, turned = false;
    if (walking) { goal = p.s.head; turned = true; }
    else if (crabPt.on && (fight || (p === MI && up) || p.s.mode === 'away')) { goal = Math.atan2(crabPt.x - n.x, crabPt.z - n.z); turned = true; }
    if (turned || p.turned) { n.yaw0 = goal; p.turned = turned; }
    if (walking) { const dy = wrap(goal - n.yaw), st = PP.turn * dt; n.yaw += Math.max(-st, Math.min(st, dy)); n.root.rotation.y = n.yaw; }
  }
  function update(dt) {
    if (!(dt > 0)) return;
    const H = d.hunter ? d.hunter() : null;
    if (!H || !H.pos) return;
    fireStep(dt, H);
    breathStep();
    if (!found) { findT -= dt; if (findT <= 0) { findT = 1; found = find(); } if (!found) return; }
    const C = d.crab ? d.crab() : null, alive = !!(C && C.alive), up = alive && !!C.out && C.move !== 'buried';
    if (fake.t > 0) { fake.t -= dt; crabPt.on = true; crabPt.x = fake.x; crabPt.z = fake.z; }
    else { crabPt.on = up || (forceReact && !!C); crabPt.x = C ? C.x : 0; crabPt.z = C ? C.z : 0; }
    const inBay = H.pos.x < CL.show;
    downT = up ? 0 : downT + dt;
    if (called && (!alive || downT > CL.reset)) called = false;
    if (!called && up && inBay && !(d.quiet && d.quiet())) callOut();
    const fight = (alive && !!C.fighting) || forceReact;
    for (let i = 0; i < people.length; i++) personStep(people[i], dt, inBay, up, fight);
  }
  const api = {
    root, fires: FIRES, update,
    get called() { return called; },
    info() {
      const H = d.hunter ? d.hunter() : null, C = d.crab ? d.crab() : null, c = d.cook ? d.cook() : null, s = c ? c.state : null;
      return {
        on: true, fire: { x: fx, z: fz, y: +fy.toFixed(2), drawn: fire.drawn, ring: !!ring, tongues: tongues.length, d: H ? +Math.hypot(H.pos.x - fx, H.pos.z - fz).toFixed(1) : null, cookHere: c ? c.info().fire : null },
        call: { called, calls, downT: +downT.toFixed(1) }, react: forceReact, fake: fake.t > 0 ? { x: fake.x, z: fake.z, t: +fake.t.toFixed(1) } : null,
        crab: C ? { alive: C.alive, out: C.out, move: C.move, fighting: C.fighting, x: +C.x.toFixed(1), z: +C.z.toFixed(1) } : null,
        people: people.map((p) => (p.n ? { id: p.id, mode: p.s.mode, x: +p.n.x.toFixed(2), z: +p.n.z.toFixed(2), home: p.home.map((v) => +v.toFixed(2)), safe: p.safe, yaw0: +p.n.yaw0.toFixed(2), yaw: +p.n.yaw.toFixed(2), own: +p.y0.toFixed(2), turned: p.turned } : { id: p.id, n: null })),
        breath: { bonus: bon, max: +LIVE330.max.toFixed(1), breath: +LIVE330.breath.toFixed(1), under: LIVE330.under, meal: fxKind286(LIVE286.s) || '' },
        meat: s ? { raw: c.info().raw[SEAFIN335.meat.id], pouch: s.pouch.filter((p) => p.id === SEAFIN335.meat.dish).length } : null,
      };
    },
    call() { called = false; callOut(); return calls; },
    react(on = true) { forceReact = !!on; return forceReact; },
    near(id = 'ama332', m = 9, sec = 10) {
      const p = people.find((q) => q.id === id);
      if (!p || !p.n) return null;
      fake.x = p.n.x - m; fake.z = p.n.z; fake.t = sec;
      return { at: [fake.x, fake.z], person: [p.n.x, p.n.z], safe: p.safe };
    },
    nearCrab(id = 'ama332', m = 9) {
      const p = people.find((q) => q.id === id), C = d.crab ? d.crab() : null;
      if (!p || !p.n || !C) return null;
      C.force('out'); C.place(p.n.x - m, p.n.z);
      return { at: [p.n.x - m, p.n.z] };
    },
    giveMeat(n = 1) { const c = d.cook ? d.cook() : null; return c ? c.give(SEAFIN335.meat.id, n) : null; },
    giveDish(n = 1) { const c = d.cook ? d.cook() : null; return c ? c.give(SEAFIN335.meat.dish, n) : null; },
    toFire() {
      const H = d.hunter ? d.hunter() : null;
      if (!H) return null;
      const x = fx + 1.7 * Math.sin(1.9), z = fz + 1.7 * Math.cos(1.9);
      H.pos.set(x, d.heightAt(x, z), z); H.vel?.set(0, 0, 0); H.facing = Math.atan2(fx - x, fz - z);
      return { x: +x.toFixed(2), z: +z.toFixed(2) };
    },
    roast() {
      const c = d.cook ? d.cook() : null;
      if (!c) return null;
      if (!(c.info().raw[SEAFIN335.meat.id] > 0)) c.give(SEAFIN335.meat.id, 1);
      api.toFire(); c.state.sel = SEAFIN335.meat.id;
      return { on: c.key(), fire: c.info().fire };
    },
    eat() {
      const c = d.cook ? d.cook() : null;
      if (!c) return null;
      const i = c.state.pouch.findIndex((p) => p.id === SEAFIN335.meat.dish);
      return i < 0 ? false : c.eat(i);
    },
  };
  if (typeof window !== 'undefined') window.__seafin335 = api;
  d.log?.(`seafin335 the beach fire at (${fx}, ${fz}): ${ring ? 'camp.glb Campfire' : 'no ring'}, ${tongues.length} tongues`);
  return api;
}
