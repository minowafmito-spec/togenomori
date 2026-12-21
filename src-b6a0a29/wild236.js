import { atHome299 } from './home299.js';
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { impactStop } from './fx.js';
import { heightAt, brook65At, BROOK65 } from './world.js';
import { LAKE218, lakeShoreR218 } from './free218.js';
import { WILD236, OTTER236, KAWASEMI236, MUSASABI236, SEE236, MARK_OF236, glide236, pickTrunks236, nextPerch236 } from './wild236-data.js';
import { FX233_CRITTER, fx233Critter, fx233CritterHit } from './fx233.js';
import { SOURCE } from './craft.js';
import { WILD236_SOURCE } from './wild236-data.js';
import { WILD237, KAWASEMI237, OTTER_HOMES237, dip237 } from './wild237-data.js';
import { fetchBuf237, perchTwigs237, wing237 } from './wild237.js';
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
if (WILD236.on) Object.assign(SOURCE, WILD236_SOURCE);
if (WILD236.on && !FX233_CRITTER.otter) FX233_CRITTER.otter = { snd: 'lightFur', parts: [['hair', 2, 3], ['spray', 1, 2]] };
async function loadGlb236(url, shared = false) {
  try {
    let buf = null;
    if (shared) buf = await fetchBuf237(url);
    else {
      const res = await fetch(url + '?optional=1');
      if (res.status !== 200) return null;
      buf = await res.arrayBuffer();
    }
    if (!buf) return null;
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) {
    console.info('[wild236] ' + url + ' not used: ' + (e && e.message));
    return null;
  }
}
export async function createWild236(d) {
  if (!WILD236.on) return null;
  const gl = await loadGlb236('assets/models/' + WILD236.file + '.glb');
  if (!gl) { console.info('[wild236] no model: none'); return null; }
  const fishGl = await loadGlb236('assets/models/fish223.glb', WILD237.on);
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const part = (src, name) => {
    const s = src && src.scene.getObjectByName(name);
    if (!s) return null;
    const c = s.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1);
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return c;
  };
  const fishPart = () => {
    const f = part(fishGl, 'Carp') || part(fishGl, 'Trout');
    if (!f) return null;
    const box = new THREE.Box3().setFromObject(f), sz = box.getSize(new THREE.Vector3());
    const len = Math.max(sz.x, sz.z, 1e-3), k = 0.2 / len;
    const g = new THREE.Group();
    f.scale.setScalar(k);
    if (sz.x < sz.z) f.rotation.y = Math.PI / 2;
    g.add(f);
    return g;
  };
  const root = new THREE.Group(); root.name = 'Wild236';
  d.scene.add(root);
  const list = [];
  const tally = { dives: 0, fish: 0, eats: 0, bolts: 0, otterKills: 0, kDives: 0, kFlights: 0, glides: 0, churrs: 0, seen: { otter: 0, kawasemi: 0, musasabi: 0 } };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const H = { x: 0, z: 0, lx: NaN, lz: NaN, v: 0 };
  const burst = (type, x, y, z, n, o) => { if (Number.isFinite(x + y + z)) d.particles?.burst(type, tmp.set(x, y, z), n, o); };
  const set = (c, s) => { c.state = s; c.t = 0; };
  const hunterLive = () => d.hunter && d.hunter.state !== 'dead';
  const lakeW = () => (Number.isFinite(LAKE218.W) ? LAKE218.W : ground(LAKE218.x, LAKE218.z));
  const say = (c, fn, ...a) => { const s = d.sfx && d.sfx.at ? d.sfx.at(c.x, c.z) : null; if (s && typeof s[fn] === 'function') s[fn](...a); };
  function make(kind, i, models) {
    const g = new THREE.Group(); g.name = 'Wild236 ' + kind + i;
    const body = new THREE.Group(); g.add(body);
    for (const m of models) if (m) body.add(m);
    root.add(g);
    const c = { kind, i, root: g, body, model: models[0], fly: models[1] || null, x: 0, z: 0, y: 0, facing: 0, state: 'idle', t: 0, alive: true, gone: false,
      seen: false, dist: 99, phase: Math.random() * 10, speed: 0, sub: 0, deadT: 0, hp: 1 };
    list.push(c);
    return c;
  }
  const OT = OTTER236, LK = LAKE218;
  const ringR = (a, u) => lakeShoreR218(a) * u;
  const otters = [];
  if (LK.on) {
    (WILD237.on ? OTTER_HOMES237 : OT.homes).forEach((h, i) => {
      const m = part(gl, 'Otter236');
      if (!m) return;
      const fish = fishPart();
      if (fish) { fish.position.set(0, 0.2, 0.47); fish.visible = false; m.add(fish); }
      const c = make('otter', i, [m]);
      c.haul = h[0]; c.a0 = h[1]; c.fish = fish; c.dir = i % 2 ? -1 : 1;
      otters.push(c);
    });
  }
  function otterReset(c) {
    c.a = c.a0; c.alive = true; c.gone = false; c.hp = OT.hp; c.deadT = 0; c.sub = 0; c.carry = false; c.flee = false; c.root.visible = true; c.root.scale.setScalar(1);
    c.nextDive = rnd(OT.diveEvery[0], OT.diveEvery[1]); c.voice = 0;
    c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0);
    if (c.fish) c.fish.visible = false;
    const R = ringR(c.a, OT.swimU);
    c.x = LK.x + Math.cos(c.a) * R; c.z = LK.z + Math.sin(c.a) * R;
    set(c, 'swim');
  }
  const onLand = (c) => c.state === 'out' || c.state === 'eat' || c.state === 'lope' || c.state === 'startle' || c.state === 'bolt';
  const P = { x: 0, z: 0 };
  function ringPoint(a, u, out = P) { const R = ringR(a, u); out.x = LK.x + Math.cos(a) * R; out.z = LK.z + Math.sin(a) * R; return out; }
  function bankPoint(a, out = P) { const R = lakeShoreR218(a) + OT.out; out.x = LK.x + Math.cos(a) * R; out.z = LK.z + Math.sin(a) * R; return out; }
  function toward(c, tx, tz, speed, dt) {
    const dx = tx - c.x, dz = tz - c.z, dl = Math.hypot(dx, dz);
    if (!(dl > 1e-4)) return 0;
    const s = Math.min(dl, speed * dt);
    c.x += dx / dl * s; c.z += dz / dl * s;
    c.facing = wrap(c.facing + clamp(wrap(Math.atan2(dx, dz) - c.facing), -8 * dt, 8 * dt));
    c.speed = speed;
    return dl - s;
  }
  function otterStep(c, dt) {
    const T = OT, run = H.v > 4.8, mov = H.v > 0.6, W = lakeW();
    switch (c.state) {
      case 'swim': case 'dive': {
        let dirA = c.dir;
        if (c.carry && c.state === 'swim') dirA = wrap(c.haul - c.a) >= 0 ? 1 : -1;
        const R = ringR(c.a, T.swimU), sp = T.swimSpeed * (c.state === 'dive' ? (c.flee ? 2.4 : 1.4) : 1);
        c.a = wrap(c.a + dirA * sp / Math.max(R, 1) * dt);
        ringPoint(c.a, T.swimU);
        const px = c.x, pz = c.z;
        c.x = P.x; c.z = P.z;
        if (Math.hypot(c.x - px, c.z - pz) > 1e-4) c.facing = Math.atan2(c.x - px, c.z - pz);
        c.speed = sp;
        if (c.state === 'swim') {
          c.sub += (0 - c.sub) * Math.min(1, dt * 5);
          if (c.carry && Math.abs(wrap(c.haul - c.a)) < 0.04) { set(c, 'out'); break; }
          if (!c.carry) { c.nextDive -= dt; if (c.nextDive <= 0) { dive(c, false); break; } }
          if (hunterLive() && c.dist < T.wary) { if (c.fish) c.fish.visible = false; c.carry = false; dive(c, true); break; }
          c.wake = (c.wake || 0) - dt;
          if (c.wake <= 0 && c.dist < 40) { c.wake = 0.35; burst('wake', c.x - Math.sin(c.facing) * 0.4, W + 0.02, c.z - Math.cos(c.facing) * 0.4, 1, { speed: 0.3, up: 0.05, spread: 0.15 }); }
        } else {
          c.sub += (-0.7 - c.sub) * Math.min(1, dt * 4);
          if (c.t > c.diveT) surface(c);
        }
        c.y = W - T.float + c.sub;
        break;
      }
      case 'out': {
        bankPoint(c.haul);
        const left = toward(c, P.x, P.z, 0.9, dt);
        c.y = Math.max(ground(c.x, c.z), W - T.float);
        if (left < 0.05) { set(c, 'eat'); c.eatT = rnd(T.eat[0], T.eat[1]); c.facing = Math.atan2(LK.x - c.x, LK.z - c.z); tally.eats++; }
        notice(c, run, mov);
        break;
      }
      case 'eat': {
        c.y = ground(c.x, c.z);
        c.voice -= dt;
        if (c.voice <= 0 && c.dist < 30) { c.voice = rnd(2, 4.5); say(c, 'otter236', 0.6, false); }
        if (c.fish) c.fish.scale.setScalar(Math.max(0.25, 1 - c.t / c.eatT));
        if (c.t > c.eatT) { if (c.fish) c.fish.visible = false; c.carry = false; set(c, 'lope'); c.lopeA = c.haul + c.dir * 0.35; }
        notice(c, run, mov);
        break;
      }
      case 'lope': {
        bankPoint(c.lopeA);
        const left = toward(c, P.x, P.z, T.lope, dt);
        c.y = ground(c.x, c.z);
        if (left < 0.1) { set(c, 'bolt'); c.calm = true; }
        notice(c, run, mov);
        break;
      }
      case 'startle': {
        c.y = ground(c.x, c.z);
        const e = wrap(Math.atan2(H.x - c.x, H.z - c.z) - c.facing);
        c.facing = wrap(c.facing + clamp(e, -5 * dt, 5 * dt));
        if (c.t > T.startle) { set(c, 'bolt'); c.calm = false; say(c, 'otter236', 1.1, true); tally.bolts++; }
        break;
      }
      case 'bolt': {
        const a = Math.atan2(c.z - LK.z, c.x - LK.x);
        ringPoint(a, 0.9);
        const left = toward(c, P.x, P.z, c.calm ? T.lope : T.run, dt);
        c.y = Math.max(ground(c.x, c.z), W - T.float);
        if (left < 0.1) {
          c.a = a;
          burst('spray', c.x, W + 0.05, c.z, c.calm ? 5 : 12, { speed: 2.5, up: 2.5, spread: 0.5 });
          burst('foam', c.x, W + 0.02, c.z, 4, { speed: 0.8, up: 0.2, spread: 0.4 });
          say(c, 'otterSplash236', c.calm ? 0.6 : 1.1);
          if (c.calm) { set(c, 'swim'); c.nextDive = rnd(OT.diveEvery[0], OT.diveEvery[1]); } else dive(c, true, true);
        }
        break;
      }
      case 'dead':
        break;
    }
    const sw = c.state === 'swim' || c.state === 'dive';
    c.phase += dt * (sw ? 3 : c.speed > 2 ? 16 : c.speed > 0.2 ? 10 : 0);
    if (sw) {
      c.body.position.set(0, 0.012 * Math.sin(c.phase), 0);
      c.body.rotation.set(c.state === 'dive' ? 0.5 : -0.16 + 0.03 * Math.sin(c.phase * 0.7), 0, 0.04 * Math.sin(c.phase * 0.5));
    } else if (c.state === 'eat') {
      const chew = Math.max(0, Math.sin(c.t * 4.2)) ** 3;
      c.body.position.set(0, 0, 0);
      c.body.rotation.set(0.12 + 0.12 * chew, 0, 0);
    } else if (c.state === 'startle') {
      c.body.position.set(0, 0.02, 0);
      c.body.rotation.set(-0.3, 0, 0);
    } else if (c.speed > 0.2) {
      c.body.position.set(0, 0.05 * Math.abs(Math.sin(c.phase)), 0);
      c.body.rotation.set(0.14 * Math.sin(c.phase), 0, 0);
    }
    c.speed *= 0.7;
  }
  function notice(c, run, mov) {
    if (!hunterLive()) return;
    const T = OT, far = c.state === 'eat' ? T.notice[1] : T.notice[0];
    if ((mov && c.dist < far) || (run && c.dist < T.runNotice)) {
      set(c, 'startle'); say(c, 'otter236', 0.9, true);
      if (!c.seen) { c.seen = true; tally.seen.otter++; }
    }
  }
  function dive(c, flee, splashed = false) {
    set(c, 'dive'); c.flee = !!flee; tally.dives++;
    c.diveT = rnd(OT.dive[0], OT.dive[1]) * (flee ? 1.3 : 1);
    if (flee) { const ha = Math.atan2(H.z - LK.z, H.x - LK.x); c.dir = wrap(c.a - ha) >= 0 ? 1 : -1; }
    if (!splashed) { burst('spray', c.x, lakeW() + 0.04, c.z, flee ? 8 : 4, { speed: 1.8, up: 1.6, spread: 0.3 }); say(c, 'otterSplash236', flee ? 0.9 : 0.5); }
  }
  function surface(c) {
    set(c, 'swim');
    c.flee = false; c.nextDive = rnd(OT.diveEvery[0], OT.diveEvery[1]);
    burst('spray', c.x, lakeW() + 0.04, c.z, 5, { speed: 1.4, up: 1.4, spread: 0.3 });
    burst('foam', c.x, lakeW() + 0.02, c.z, 3, { speed: 0.6, up: 0.1, spread: 0.3 });
    if (Math.random() < OT.fishAt && c.fish) { c.carry = true; c.fish.visible = true; c.fish.scale.setScalar(1); tally.fish++; }
  }
  const KT = KAWASEMI236;
  const perches = [];
  if (BROOK65.on) {
    for (const [px, side] of KT.perches) {
      const pts = BROOK65.pts;
      let zc = pts[0][1];
      for (let k = 1; k < pts.length; k++) if (px <= pts[k][0]) { const a = pts[k - 1], b = pts[k], u = (px - a[0]) / (b[0] - a[0] || 1); zc = a[1] + (b[1] - a[1]) * u; break; }
      const q = brook65At(px, zc), hw = Number.isFinite(q.hw) ? q.hw : 0.6, W = Number.isFinite(q.W) ? q.W : ground(px, zc);
      const z = zc + side * Math.max(0.1, hw - 0.12);
      perches.push({ x: px, z, y: Math.max(W + KT.perch, ground(px, z) + 0.35), wx: px + 0.3, wz: zc, W, face: Math.atan2(0, zc - z) });
    }
  }
  const birds = [];
  const K7 = KAWASEMI237;
  const twigs7 = WILD237.on && perches.length ? perchTwigs237(gl, perches, ground, root, K7) : null;
  const split7 = twigs7 && twigs7.split, stems7 = twigs7 ? twigs7.stems : [];
  if (perches.length) KT.homes.forEach((p, i) => {
    const m = part(gl, 'Kawasemi236'); if (!m) return;
    if (split7) m.traverse((o) => { if (o.isMesh) o.geometry = split7.bird; });
    const c = make('kawasemi', i, [m]); c.home = p; birds.push(c);
    if (WILD237.on) { c.wing = wing237(c.body, K7); c.wp = Math.random() * 6; c.wo = 0; }
  });
  function birdReset(c) {
    c.p = c.home; const q = perches[c.p];
    c.x = q.x; c.z = q.z; c.y = q.y; c.facing = q.face; c.nextDive = rnd(KT.diveEvery[0], KT.diveEvery[1]); c.root.visible = true;
    c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0); c.body.scale.set(1, 1, 1);
    if (c.wing) { c.wo = 0; c.wing.set(0, 0); }
    set(c, 'perch');
  }
  function birdStep(c, dt) {
    const run = H.v > 4.8, mov = H.v > 0.6, q = perches[c.p];
    switch (c.state) {
      case 'perch': {
        c.x = q.x; c.z = q.z; c.y = q.y;
        c.facing = wrap(c.facing + clamp(wrap(q.face - c.facing), -4 * dt, 4 * dt));
        c.nextDive -= dt;
        if (c.nextDive <= 0) { set(c, 'dive'); tally.kDives++; c.facing = Math.atan2(q.wx - q.x, q.wz - q.z); }
        if (hunterLive() && ((mov && c.dist < KT.notice) || (run && c.dist < KT.runNotice))) flee(c);
        break;
      }
      case 'dive': {
        const u1 = KT.dive * 0.35;
        if (c.t < u1) { const k = c.t / u1; c.x = q.x + (q.wx - q.x) * k; c.z = q.z + (q.wz - q.z) * k; c.y = q.y + (q.W - q.y) * k * k; }
        else if (!c.splash) { c.splash = true; burst('spray', q.wx, q.W + 0.03, q.wz, 6, { speed: 1.2, up: 1.6, spread: 0.12 }); burst('foam', q.wx, q.W + 0.01, q.wz, 3, { speed: 0.4, up: 0.05, spread: 0.15 }); say(c, 'kawasemiDive236', 0.7); }
        else if (c.t < u1 + KT.back) { const k = (c.t - u1) / KT.back; c.x = q.wx + (q.x - q.wx) * k; c.z = q.wz + (q.z - q.wz) * k; c.y = q.W + (q.y - q.W) * (1 - (1 - k) * (1 - k)); }
        else { c.splash = false; set(c, 'perch'); c.nextDive = rnd(KT.diveEvery[0], KT.diveEvery[1]); }
        break;
      }
      case 'flee': {
        const n = perches[c.to], dl = Math.hypot(n.x - c.x, n.z - c.z);
        const s = Math.min(dl, KT.flySpeed * dt);
        if (dl > 1e-4) { c.x += (n.x - c.x) / dl * s; c.z += (n.z - c.z) / dl * s; c.facing = Math.atan2(n.x - c.x, n.z - c.z); }
        const W = brook65At(c.x, c.z).W;
        const lo = Number.isFinite(W) ? W + KT.flyH : ground(c.x, c.z) + 0.8;
        const dip = WILD237.on && dl >= 2 ? dip237(c.t, K7) : 0;
        c.y += ((dl < 2 ? n.y : lo + dip) - c.y) * Math.min(1, dt * 6);
        if (dl < 0.08) { c.p = c.to; set(c, 'perch'); c.nextDive = rnd(KT.diveEvery[0], KT.diveEvery[1]); }
        break;
      }
    }
    if (c.state === 'perch') {
      const bob = Math.max(0, Math.sin(c.t * 2.6 + c.i)) ** 6;
      c.body.position.set(0, -0.006 * bob, 0);
      c.body.rotation.set(0.22 * bob, 0, 0);
      c.body.scale.set(1, 1, 1);
    } else {
      const air = c.state === 'flee' || (c.state === 'dive' && !c.splash);
      c.body.position.set(0, 0, 0);
      c.body.rotation.set(c.state === 'dive' && !c.splash ? 0.9 : 0.05, 0, air ? 0.06 * Math.sin(c.t * 40) : 0);
      c.body.scale.set(air ? 1 + (WILD237.on ? K7.pulse : 0.18) * Math.abs(Math.sin(c.t * 46)) : 1, 1, 1);
    }
    if (c.wing) {
      let open = 0;
      if (c.state === 'flee') open = 1;
      else if (c.state === 'dive') { const u1 = KT.dive * 0.35; open = c.t < K7.fold ? 1 : c.splash && c.t < u1 + KT.back * 0.92 ? 1 : 0; }
      c.wo += (open - c.wo) * Math.min(1, dt * 18);
      c.wp = (c.wp + dt * Math.PI * 2 * K7.flapHz) % (Math.PI * 2);
      if (!Number.isFinite(c.wo + c.wp)) { c.wo = 0; c.wp = 0; }
      if (c.state === 'flee' && c.wo > 0.3) c.body.rotation.x -= 0.12 * Math.cos(c.t * Math.PI * 2 * K7.dipHz);
      c.wing.set(c.wp, c.wo);
    }
  }
  function flee(c) {
    c.to = nextPerch236(c.p, KT.perches, KT.fly);
    if (Math.hypot(perches[c.to].x - H.x, perches[c.to].z - H.z) < KT.runNotice) { const k = nextPerch236(c.to, KT.perches, KT.fly); if (k !== c.p) c.to = k; }
    set(c, 'flee'); c.splash = false; tally.kFlights++;
    say(c, 'kawasemi236', 1);
    if (!c.seen) { c.seen = true; tally.seen.kawasemi++; }
  }
  const MT = MUSASABI236;
  const trees = [];
  for (const t of d.colliders || []) if (!(t.low || t.rock || t.npc || t.q231) && t.r > 0.14 && t.r < 1.2 && Number.isFinite(t.x + t.z)) trees.push(t);
  const AT = MT.at;
  const pair = pickTrunks236(trees.filter((t) => t.z >= AT.zMin && Math.abs(t.x - AT.x) >= AT.off), AT.x, AT.z, { ring: AT.ring, span: MT.span }, (a, b) => (a.x - AT.x) * (b.x - AT.x) < 0);
  const glider = [];
  if (pair) {
    const m = part(gl, 'Musasabi236'), f = part(gl, 'Musasabi236Fly');
    if (m && f) {
      f.visible = false; f.position.y = 0.1;
      const c = make('musasabi', 0, [m, f]);
      c.A = pair[0]; c.B = pair[1];
      glider.push(c);
    }
  }
  const G0 = { x: 0, y: 0, z: 0 };
  const topFor = (c) => {
    const span = Math.hypot(c.off.x - c.on.x, c.off.z - c.on.z), need = ground(c.off.x, c.off.z) - ground(c.on.x, c.on.z) + MT.land + MT.drop * span;
    return clamp(Math.max(rnd(MT.top[0], MT.top[1]), fin(need, MT.top[0])), MT.top[0], MT.topMax);
  };
  function trunkSide(c, tr, other) {
    const a = Math.atan2(other.x - tr.x, other.z - tr.z);
    c.x = tr.x + Math.sin(a) * (tr.r + 0.09); c.z = tr.z + Math.cos(a) * (tr.r + 0.09);
    c.facing = Math.atan2(tr.x - c.x, tr.z - c.z);
  }
  function musaReset(c) {
    c.on = c.A; c.off = c.B; c.h = 0.6; c.top = topFor(c); c.root.visible = false;
    c.model.visible = true; c.fly.visible = false; c.body.rotation.set(0, 0, 0); c.body.position.set(0, 0, 0);
    trunkSide(c, c.on, c.off);
    set(c, 'off');
  }
  function musaStep(c, dt) {
    const dusk = d.dusk ? !!d.dusk() : false;
    switch (c.state) {
      case 'off':
        c.root.visible = false;
        if (dusk) { set(c, 'climb'); c.h = 0.6; c.top = topFor(c); }
        return;
      case 'climb': {
        const shy = hunterLive() && Math.hypot(H.x - c.on.x, H.z - c.on.z) < MT.shy;
        c.h = Math.min(c.top, c.h + (shy ? MT.climbShy : MT.climb) * dt);
        trunkSide(c, c.on, c.off);
        if (c.h >= c.top) { set(c, 'perch'); c.perchT = rnd(MT.perch[0], MT.perch[1]); c.voice = 0.6; }
        if (!dusk && c.dist > 40) set(c, 'off');
        break;
      }
      case 'perch': {
        trunkSide(c, c.on, c.off);
        c.voice -= dt;
        if (c.voice <= 0) { c.voice = 2.6; if (c.dist < 60) { say(c, 'musasabi236', 0.9); tally.churrs++; } }
        if (!dusk && c.dist > 40) { set(c, 'off'); break; }
        if (c.t > c.perchT && dusk) {
          set(c, 'glide'); tally.glides++;
          c.ax = c.x; c.ay = c.y; c.az = c.z;
          const a = Math.atan2(c.on.x - c.off.x, c.on.z - c.off.z);
          c.bx = c.off.x + Math.sin(a) * (c.off.r + 0.09); c.bz = c.off.z + Math.cos(a) * (c.off.r + 0.09); c.by = ground(c.bx, c.bz) + MT.land;
          c.glideT = Math.max(1, Math.hypot(c.bx - c.ax, c.bz - c.az) / MT.glide);
          c.model.visible = false; c.fly.visible = true;
        }
        break;
      }
      case 'glide': {
        const u = clamp(c.t / c.glideT, 0, 1);
        glide236(c.ax, c.ay, c.az, c.bx, c.by, c.bz, u, MT.sag, G0);
        c.x = G0.x; c.z = G0.z; c.y = G0.y;
        c.facing = Math.atan2(c.bx - c.ax, c.bz - c.az);
        if (u >= 1) {
          const t = c.on; c.on = c.off; c.off = t;
          c.h = MT.land; c.top = topFor(c);
          c.model.visible = true; c.fly.visible = false;
          trunkSide(c, c.on, c.off);
          say(c, 'musasabi236', 0.5); burst('fallLeaf', c.x, ground(c.x, c.z) + c.h + 0.3, c.z, 3, { speed: 0.6, up: 0.2, spread: 0.4 });
          set(c, 'climb');
        }
        break;
      }
    }
    if (c.state !== 'glide') c.y = ground(c.x, c.z) + c.h;
    if (c.state === 'glide') {
      const u = clamp(c.t / c.glideT, 0, 1), flare = clamp((u - 0.82) / 0.18, 0, 1);
      c.body.rotation.set(0.12 - 0.75 * flare, 0, 0.22 * Math.sin(c.t * 1.4));
      c.body.position.set(0, 0, 0);
      c.fly.scale.set(1 + 0.03 * Math.sin(c.t * 5), 1, 1);
    } else {
      const climbing = c.state === 'climb';
      c.body.rotation.set(-Math.PI / 2, 0, climbing ? 0.08 * Math.sin(c.t * 14) : 0);
      c.body.position.set(0, 0, climbing ? 0.02 * Math.abs(Math.sin(c.t * 14)) : 0);
    }
    c.root.visible = c.dist < 90;
  }
  prey345('otter236', otters, { r: 0.3, h: 0.3, lockR: 0, ok: (c) => c.alive && !c.gone && onLand(c) && c.root.visible });
  function swing(charge, reach) {
    const h = d.hunter;
    if (!h || !h.pos) return false;
    let best = null, bd = 1e9;
    for (const c of otters) {
      if (!c.alive || c.gone || !onLand(c) || !c.root.visible) continue;
      const dx = c.x - h.pos.x, dz = c.z - h.pos.z, dd = Math.hypot(dx, dz) - 0.3;
      if (dd > fin(reach, 2.5) + 0.2) continue;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - h.facing));
      if (ang > 1.1 && dd > 0.5) continue;
      if (dd < bd) { bd = dd; best = c; }
    }
    if (!best) return false;
    const c = best, w = h.weaponId, dmg = Math.max(1, Math.round(fin(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 }), 10)));
    c.hp -= dmg;
    const killed = c.hp <= 0;
    if (d.G) d.G.hitstop = Math.max(d.G.hitstop || 0, impactStop(charge) * 0.7);
    tmp.set(c.x, c.y + 0.2, c.z);
    d.particles?.burst('blood', tmp, 2 + Math.round(fin(charge) * 2), { speed: 3, up: 2, spread: 0.5 });
    d.addFloat?.(String(dmg), tmp2.set(c.x, c.y + 0.7, c.z), charge >= 1 ? 'big' : '');
    const routed = fx233Critter('otter', 'fur', c.x, c.y + 0.2, c.z, charge, killed, false, OT.hp);
    if (!routed) d.particles?.burst('hair', tmp.set(c.x, c.y + 0.2, c.z), 8, { speed: 2.5, up: 2, spread: 0.6 });
    const chop = routed && fx233CritterHit(charge, killed);
    if (!chop) d.sfx?.hit?.(charge, killed);
    if (killed) kill(c, chop);
    else { if (c.fish) c.fish.visible = false; c.carry = false; set(c, 'bolt'); c.calm = false; say(c, 'otter236', 1.2, true); }
    return true;
  }
  function kill(c, chop) {
    c.alive = false; set(c, 'dead'); c.deadT = 0; tally.otterKills++;
    if (!chop) d.sfx?.killBlow?.(0.4);
    if (c.fish) c.fish.visible = false;
    c.body.rotation.set(0, 0, 1.4); c.body.position.set(0, 0.07, 0);
    for (const id of OT.drops) {
      const a = Math.atan2(d.hunter.pos.x - c.x, d.hunter.pos.z - c.z) + rnd(-0.6, 0.6);
      const to = new THREE.Vector3(c.x + Math.sin(a) * 0.8, 0, c.z + Math.cos(a) * 0.8);
      d.resolveLootSpot?.(to);
      to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(c.x, c.y + 0.35, c.z), to, 0, false);
    }
    d.saveGame?.('wild236 otter drop');
    try { d.onKill?.('otter', {}); } catch (e) { console.warn('[wild236] onKill', e); }
    d.log?.('wild236 killed an otter');
  }
  const campZ = d.LAYOUT && Number.isFinite(d.LAYOUT.gateZ) ? d.LAYOUT.gateZ - 3 : -1e9;
  function reset() {
    for (const c of otters) otterReset(c);
    for (const c of birds) birdReset(c);
    for (const c of glider) musaReset(c);
    for (const c of list) { if (!Number.isFinite(c.y)) c.y = ground(c.x, c.z); if (Number.isFinite(c.x + c.y + c.z)) c.root.position.set(c.x, c.y, c.z); }
  }
  reset();
  let camp = true, mapT = 0;
  function update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1);
    const h = d.hunter;
    if (!h || !h.pos || !Number.isFinite(h.pos.x + h.pos.z)) return;
    H.x = h.pos.x; H.z = h.pos.z;
    if (Number.isFinite(H.lx)) { const v = Math.hypot(H.x - H.lx, H.z - H.lz) / dt; H.v += ((Number.isFinite(v) ? Math.min(v, 20) : 0) - H.v) * Math.min(1, dt * 6); }
    H.lx = H.x; H.lz = H.z;
    if (atHome299(H.x, H.z, campZ)) { if (!camp) { camp = true; reset(); } } else if (!atHome299(H.x, H.z, campZ + 3)) camp = false;
    mapT -= dt;
    const m = mapT <= 0 && d.map ? d.map() : null;
    if (mapT <= 0) mapT = 0.3;
    for (const c of list) {
      c.dist = Math.hypot(c.x - H.x, c.z - H.z);
      if (c.dist > 120 && c.kind !== 'musasabi') { c.root.visible = false; continue; }
      c.t += dt;
      if (c.kind === 'otter') {
        if (!c.alive) {
          c.deadT += dt;
          if (c.deadT > 8) { const k = Math.max(0, 1 - (c.deadT - 8) / 1.5); c.root.scale.setScalar(k); if (k <= 0) c.root.visible = false; }
          if (c.deadT > OT.rest && c.dist > 40) otterReset(c);
          continue;
        }
        otterStep(c, dt);
        c.root.visible = c.dist < 95;
      } else if (c.kind === 'kawasemi') { birdStep(c, dt); c.root.visible = c.dist < 70; }
      else musaStep(c, dt);
      if (!Number.isFinite(c.x + c.y + c.z)) { if (c.kind === 'otter') otterReset(c); else if (c.kind === 'kawasemi') birdReset(c); else musaReset(c); }
      c.root.position.set(c.x, c.y, c.z);
      c.root.rotation.y = c.facing;
      if (m && c.root.visible && c.dist < SEE236[c.kind] && !(c.kind === 'otter' && c.sub < -0.3) && c.state !== 'off') {
        if (!c.seen) { c.seen = true; tally.seen[c.kind]++; }
        if (m.see?.(c.kind)) m.addMark?.(MARK_OF236[c.kind], c.x, c.z, 'wild236');
      }
    }
  }
  function chain(b0) {
    if (!b0 || b0.__wild236) return;
    b0.__wild236 = true;
    const b = { swing: b0.swing, update: b0.update };
    b0.swing = (charge, reach, opt) => b.swing(charge, reach, opt) || swing(charge, reach);
    b0.update = (dt) => { b.update(dt); update(dt); };
  }
  const info = () => ({ tally: JSON.parse(JSON.stringify(tally)), fish: !!fishGl, trunks: pair ? pair.map((t) => [+t.x.toFixed(1), +t.z.toFixed(1)]) : null, perches: perches.length,
    list: list.map((c) => ({ kind: c.kind, i: c.i, state: c.state, alive: c.alive, x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(2), dist: +c.dist.toFixed(1), hp: c.hp, visible: c.root.visible, carry: !!c.carry })),
    ...(WILD237.on ? { w237: { tris: split7 ? split7.tris : null, stems: stems7.slice(), wings: birds.map((c) => !!(c.wing && c.wing.rig.visible)), haul: otters.map((c) => c.haul) } } : {}) });
  function force(kind, state, i = 0) {
    const c = list.filter((q) => q.kind === kind)[i];
    if (!c) return null;
    if (state === 'reset') { if (kind === 'otter') otterReset(c); else if (kind === 'kawasemi') birdReset(c); else musaReset(c); return c.state; }
    if (kind === 'otter') {
      if (state === 'eat') { c.carry = true; if (c.fish) { c.fish.visible = true; c.fish.scale.setScalar(1); } c.a = c.haul; bankPoint(c.haul); c.x = P.x; c.z = P.z; c.facing = Math.atan2(LK.x - c.x, LK.z - c.z); set(c, 'eat'); c.eatT = 60; }
      else if (state === 'dive') dive(c, false);
      else if (state === 'surface') { set(c, 'dive'); c.diveT = 0; surface(c); }
      else set(c, state);
    } else if (kind === 'kawasemi') { if (state === 'flee') flee(c); else if (state === 'dive') { set(c, 'dive'); c.nextDive = 0; } else set(c, state); }
    else if (kind === 'musasabi') { if (state === 'perch') { c.h = c.top; set(c, 'perch'); c.perchT = 0.5; } else set(c, state); }
    return c.state;
  }
  const api = { list, update, swing, reset, info, force, tally, root, chain };
  if (typeof window !== 'undefined') window.__wild236 = api;
  console.info('[wild236] ready: ' + otters.length + ' otters, ' + birds.length + ' kingfishers (' + perches.length + ' perches), ' + glider.length + ' flying squirrel' + (pair ? '' : ' (no trunk pair)') + (fishGl ? ', the carp' : ''));
  return api;
}
