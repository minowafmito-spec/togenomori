import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { SEA329 } from './sea329.js';
export const AMB219 = {
  wakeR: 70,
  kites: { centres: [[2, 150, 20], [6, 232, 24], [-8, 66, 26]].concat(SEA329.on ? [[-158, 34, 30], [-182, 128, 24], [-150, -96, 26]] : []),
    height: [26, 36], speed: 7.5, flap: [5, 9], flapT: 1.1, call: [14, 28], callR: 90, showR: 170 },
  butterflies: { places: [[0, 60, 12], [45, 37, 8], [7, 125, 7], [-24, 40, 6], [22, 34, 6]], per: 5, h: [0.35, 1.5], speed: 1.1, flap: 17, showR: 45 },
  dragonflies: { places: [[-40, 48, 12], [-3, 162, 7], [0, 29.5, 7]], per: 5, h: [0.25, 1.0], dart: 4.5, hover: [0.6, 2.4], showR: 40 },
  fish: { lake: [-40, 48, 8], near: 50, gap: [4, 9], T: 0.75, arc: 0.8, h: 0.5 },
};
const TAU = Math.PI * 2;
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _m = new THREE.Matrix4(), _mw = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
export function makeAmbient219(env) {
  const A = AMB219, E = env;
  const load = {}, model = {};
  const ask = (name) => {
    if (load[name]) return;
    load[name] = 'loading';
    new GLTFLoader().loadAsync(`assets/models/${name}.glb`).then(async (g) => { await warm225(g.scene); model[name] = g.scene; load[name] = 'done'; build(name); })
      .catch(() => { load[name] = 'failed'; E.log(`ambient219: ${name}.glb not loaded`); });
  };
  const warm225 = async (root) => {
    if (typeof E.warm !== 'function') return;
    const list = [];
    root.traverse((o) => {
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of ms) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap']) if (m[k] && m[k].isTexture) { E.warm(m[k]); list.push(m[k]); }
    });
    if (list.length && typeof E.warmWait === 'function') { try { await E.warmWait(list); } catch {   } }
  };
  const ground = (x, z) => { const g = E.ground(x, z); return Number.isFinite(g) ? g : 0; };
  const water = (x, z) => { const w = E.water(x, z); return Number.isFinite(w) && w > 0 ? w : 0; };
  const kites = A.kites.centres.map(([x, z, r]) => ({ cx: x, cz: z, r, o: null, wl: null, wr: null, a: Math.random() * TAU, h: rnd(A.kites.height), flapT: rnd(A.kites.flap), wing: 0, callT: rnd(A.kites.call) }));
  const swarm = (P, kind) => {
    const list = [];
    for (const [x, z, r] of P.places) for (let i = 0; i < P.per; i++) list.push({ cx: x, cz: z, r, k: i, x, y: 0, z, tx: x, ty: 1, tz: z, vx: 0, vy: 0, vz: 0, yaw: 0, ph: Math.random() * TAU, t: Math.random() * 3, init: false });
    return { kind, P, list, parts: null };
  };
  const flies = swarm(A.butterflies, 'butterfly'), drags = swarm(A.dragonflies, 'dragonfly');
  const fish = { o: null, on: false, t: 0, gap: rnd(A.fish.gap), x: 0, z: 0, w: 0, dx: 0, dz: 1 };
  function partsOf(scene, n, wingsDouble) {
    scene.updateMatrixWorld(true);
    const out = [];
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const geo = o.geometry.clone().applyMatrix4(o.matrixWorld);
      let mat = o.material;
      if (wingsDouble && /Wing/.test(o.name)) { mat = mat.clone(); mat.side = THREE.DoubleSide; }
      const im = new THREE.InstancedMesh(geo, mat, n);
      im.name = o.name; im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      out.push({ im, wing: /WingL/.test(o.name) ? -1 : /WingR/.test(o.name) ? 1 : 0 });
      E.scene.add(im);
    });
    return out;
  }
  function build(name) {
    const g = model[name];
    if (name === 'kite') {
      for (const k of kites) {
        k.o = g.clone(true); k.o.visible = false;
        k.o.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
        k.wl = k.o.getObjectByName('WingL'); k.wr = k.o.getObjectByName('WingR');
        E.scene.add(k.o);
      }
    } else if (name === 'butterfly') flies.parts = partsOf(g, flies.list.length, true);
    else if (name === 'dragonfly') drags.parts = partsOf(g, drags.list.length, true);
    else if (name === 'fish') { fish.o = g.clone(true); fish.o.visible = false; E.scene.add(fish.o); }
  }
  function kiteTick(dt, px, pz) {
    const K = A.kites;
    let near = false;
    for (let i = 0; i < kites.length; i++) if (Math.hypot(kites[i].cx - px, kites[i].cz - pz) < A.wakeR + 60) near = true;
    if (near) ask('kite');
    for (let i = 0; i < kites.length; i++) {
      const k = kites[i];
      if (!k.o) continue;
      const d = Math.hypot(k.cx - px, k.cz - pz), show = d < K.showR;
      if (k.o.visible !== show) k.o.visible = show;
      if (!show) continue;
      k.a -= (K.speed / k.r) * dt;
      const x = k.cx + Math.sin(k.a) * k.r, z = k.cz + Math.cos(k.a) * k.r, y = ground(k.cx, k.cz) + k.h + Math.sin(k.a * 2) * 1.2;
      if (!Number.isFinite(x + y + z)) continue;
      k.o.position.set(x, y, z); k.o.rotation.set(0, Math.atan2(-Math.cos(k.a), Math.sin(k.a)), 0);
      k.flapT -= dt;
      if (k.flapT < -K.flapT) k.flapT = rnd(K.flap);
      k.wing = k.flapT < 0 ? Math.sin(-k.flapT * 14) * 0.45 : k.wing + (0.04 - k.wing) * (1 - Math.exp(-4 * dt));
      if (k.wl) k.wl.rotation.z = -k.wing;
      if (k.wr) k.wr.rotation.z = k.wing;
      k.callT -= dt;
      if (k.callT <= 0) { k.callT = rnd(K.call); if (Math.hypot(x - px, z - pz) < K.callR) E.sound('critKite219', x, z, 0.8); }
    }
  }
  function swarmTick(S, dt, px, pz, t, dusk) {
    const P = S.P, bf = S.kind === 'butterfly';
    let wake = false;
    for (let i = 0; i < P.places.length; i++) if (Math.hypot(P.places[i][0] - px, P.places[i][1] - pz) < A.wakeR) wake = true;
    if (wake) ask(S.kind);
    if (!S.parts) return;
    const share = bf ? 1 - 0.85 * dusk : 1;
    let n = 0;
    for (let i = 0; i < S.list.length; i++) {
      const b = S.list[i];
      if (b.k >= Math.round(P.per * share) || Math.hypot(b.cx - px, b.cz - pz) > P.showR + b.r) { b.init = false; continue; }
      if (!b.init) { b.init = true; b.x = b.cx + (Math.random() - 0.5) * b.r; b.z = b.cz + (Math.random() - 0.5) * b.r; b.y = ground(b.x, b.z) + water(b.x, b.z) + rnd(P.h); b.t = 0; }
      b.t -= dt;
      if (b.t <= 0) {
        const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * b.r;
        b.tx = b.cx + Math.sin(a) * r; b.tz = b.cz + Math.cos(a) * r; b.ty = ground(b.tx, b.tz) + water(b.tx, b.tz) + rnd(P.h);
        b.t = bf ? 1.5 + Math.random() * 2.5 : rnd(P.hover);
      }
      const dx = b.tx - b.x, dy = b.ty - b.y, dz = b.tz - b.z, d = Math.hypot(dx, dy, dz);
      if (bf) {
        const sp = P.speed / Math.max(0.3, d), k = 1 - Math.exp(-2.5 * dt);
        b.vx += (dx * sp + Math.sin(t * 3.1 + b.ph) * 0.6 - b.vx) * k; b.vz += (dz * sp + Math.cos(t * 2.7 + b.ph) * 0.6 - b.vz) * k;
        b.vy += (dy * 1.2 + Math.sin(t * P.flap * 0.5 + b.ph) * 0.9 - b.vy) * k;
      } else {
        const k = 1 - Math.exp(-(d > 0.15 ? 9 : 14) * dt), sp = d > 0.15 ? P.dart / d : 0;
        b.vx += (dx * sp - b.vx) * k; b.vz += (dz * sp - b.vz) * k; b.vy += (dy * (sp > 0 ? sp : 2) - b.vy) * k;
      }
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      const g = ground(b.x, b.z) + water(b.x, b.z) + 0.12;
      if (b.y < g) { b.y = g; b.vy = Math.abs(b.vy); }
      if (!Number.isFinite(b.x + b.y + b.z + b.vx + b.vy + b.vz)) { b.init = false; continue; }
      const hs = Math.hypot(b.vx, b.vz);
      if (hs > 0.2) { const da = wrap(Math.atan2(b.vx, b.vz) - b.yaw), m = dt * 8; b.yaw = wrap(b.yaw + (da > m ? m : da < -m ? -m : da)); }
      _e.set(bf ? -0.25 : (d > 0.15 ? 0.12 : 0), b.yaw, 0);
      _q.setFromEuler(_e); _p.set(b.x, b.y, b.z);
      _m.compose(_p, _q, _s);
      const flap = bf ? 0.25 + Math.sin(t * P.flap + b.ph) * 0.95 : Math.sin(t * 70 + b.ph) * 0.12;
      for (let j = 0; j < S.parts.length; j++) {
        const pt = S.parts[j];
        if (pt.wing) { _mw.makeRotationZ(pt.wing * flap); _mw.premultiply(_m); pt.im.setMatrixAt(n, _mw); } else pt.im.setMatrixAt(n, _m);
      }
      n++;
    }
    for (let j = 0; j < S.parts.length; j++) { const im = S.parts[j].im; im.count = n; if (n) im.instanceMatrix.needsUpdate = true; }
  }
  function fishTick(dt, px, pz) {
    const F = A.fish, lx = F.lake[0], lz = F.lake[1], lr = F.lake[2], d = Math.hypot(lx - px, lz - pz);
    if (d < F.near + 20) ask('fish');
    if (!fish.o) return;
    if (!fish.on) {
      if (d > F.near) return;
      fish.gap -= dt;
      if (fish.gap > 0) return;
      fish.gap = rnd(F.gap);
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * lr, h = Math.random() * TAU;
      fish.x = lx + Math.sin(a) * r; fish.z = lz + Math.cos(a) * r; fish.dx = Math.sin(h); fish.dz = Math.cos(h);
      const w = water(fish.x, fish.z);
      if (!(w > 0.3)) return;
      fish.w = ground(fish.x, fish.z) + w; fish.on = true; fish.t = 0; fish.o.visible = true; fish.o.rotation.set(0, h, 0);
      E.burst('spray', fish.x, fish.w + 0.03, fish.z, 5, 1.3, 1.8, 0.1);
      E.sound('critSplash219', fish.x, fish.z, 0.3, false);
    }
    fish.t += dt;
    const u = fish.t / F.T, s = (u - 0.5) * F.arc;
    if (u >= 1) {
      fish.on = false; fish.o.visible = false;
      const ex = fish.x + fish.dx * F.arc * 0.5, ez = fish.z + fish.dz * F.arc * 0.5;
      E.burst('spray', ex, fish.w + 0.03, ez, 7, 1.6, 2.2, 0.12); E.burst('foam', ex, fish.w + 0.01, ez, 5, 0.9, 0.2, 0.2);
      E.sound('critSplash219', ex, ez, 0.45, false);
      return;
    }
    fish.o.position.set(fish.x + fish.dx * s, fish.w - 0.05 + 4 * F.h * u * (1 - u), fish.z + fish.dz * s);
    fish.o.rotation.x = -Math.atan2(4 * F.h * (1 - 2 * u), F.arc);
  }
  let time = 0;
  return {
    AMB219: A, kites, flies, drags, fish,
    update(dt, px, py, pz) {
      if (!(dt > 0) || !Number.isFinite(px + pz)) return;
      time += dt;
      const dusk = E.dusk ? E.dusk() : 0;
      kiteTick(dt, px, pz);
      swarmTick(flies, dt, px, pz, time, dusk);
      swarmTick(drags, dt, px, pz, time, dusk);
      fishTick(dt, px, pz);
    },
    count() { return { kites: kites.filter((k) => k.o && k.o.visible).length, butterflies: flies.parts ? flies.parts[0].im.count : 0, dragonflies: drags.parts ? drags.parts[0].im.count : 0, fish: fish.on }; },
  };
}
