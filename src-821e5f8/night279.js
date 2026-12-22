import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { swingDamage } from './rules.js';
import { prey345 } from './set345.js';
import { impactStop } from './fx.js';
import { heightAt, resolveCircle } from './world.js';
import {
  NIGHT279, RECIPES279, canMake279, make279, night279State, lightKind279, burn279, lightK279, senseDist279,
  pickAttack279, flinch279, cutMul279, drops279, eyeShine279, benchLines279,
} from './night279-data.js';
import { makeNight280 } from './night280.js';
import { NIGHT280, restOffer280 } from './night280-data.js';
import { makeNight282 } from './night282.js';
import { makeFlames284, FLAME284 } from './night284-flame.js';
import { NIGHT284, leapLocked284, leapPlan284, leapStep284, sweptHit284, opening284 } from './night284-data.js';
import { makeNight284 } from './night284.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const rnd = (a, b) => a + Math.random() * (b - a);
const sm = (t) => '<br><small style="letter-spacing:0">' + t + '</small>';
const ITEM_NAMES = { hide: '猪の皮', ore: '蒼鉄鉱', mujinaClaw279: '掘り爪', mujinaPelt279: '夜毛皮' };
async function loadGlb(url) {
  try {
    const res = await fetch(url + '?optional=1');
    if (res.status !== 200) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 20) return null;
    return await new GLTFLoader().parseAsync(buf, 'assets/models/');
  } catch (e) { console.info('[night279] ' + url + ' not used: ' + (e && e.message)); return null; }
}
function flameTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 92, 2, 32, 80, 46);
  grd.addColorStop(0, 'rgba(255,250,220,1)'); grd.addColorStop(0.25, 'rgba(255,200,90,0.95)');
  grd.addColorStop(0.6, 'rgba(255,110,20,0.55)'); grd.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = grd;
  g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(54, 50, 60, 84, 46, 108); g.quadraticCurveTo(32, 124, 18, 108); g.bezierCurveTo(4, 84, 10, 50, 32, 4); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export async function createNight279(d) {
  if (!NIGHT279.on) return null;
  const { G, hunter } = d;
  const C = NIGHT279, BB = C.beast;
  const F284 = makeFlames284(d);
  const [gl284, gb] = await Promise.all([loadGlb('assets/models/' + (F284 ? FLAME284.file : C.file) + '.glb'), loadGlb('assets/models/' + C.beastFile + '.glb')]);
  const gl = gl284 || (F284 ? await loadGlb('assets/models/' + C.file + '.glb') : null);
  const torchSrc = gl ? gl.scene.getObjectByName('Torch279') : null, lanternSrc = gl ? gl.scene.getObjectByName('Lantern279') : null;
  if (!torchSrc || !lanternSrc) { console.info('[night279] no torch model: no night hunt'); return null; }
  const st = () => { if (!G.night279) G.night279 = night279State(null); return G.night279; };
  const ground = (x, z) => fin(heightAt(x, z), 0);
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), from = new THREE.Vector3();
  for (const o of [torchSrc, lanternSrc]) o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const flameAt = (o, name, dflt) => { const e = o.getObjectByName(name); return e ? e.position.clone() : new THREE.Vector3(0, dflt, 0); };
  const torchTip = flameAt(torchSrc, 'Flame279', 0.52), lanternTip = flameAt(lanternSrc, 'Wick279', -0.2);
  const hornMats = [];
  lanternSrc.traverse((m) => { if (m.isMesh) for (const mt of [m.material].flat()) if (mt && /Horn/.test(mt.name)) { mt.emissive = new THREE.Color(0xffa040); mt.emissiveIntensity = 0; if (!hornMats.includes(mt)) hornMats.push(mt); } });
  const emberMats = [];
  torchSrc.traverse((m) => { if (m.isMesh) for (const mt of [m.material].flat()) if (mt && /Ember/.test(mt.name) && !emberMats.includes(mt)) emberMats.push(mt); });
  const fTex = F284 ? null : flameTexture();
  const flameMat = new THREE.MeshBasicMaterial({ map: fTex, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  flameMat.name = 'Night279 Flame';
  const flameGeo = new THREE.PlaneGeometry(0.16, 0.32); flameGeo.translate(0, 0.12, 0);
  function makeFlame(seed) {
    if (F284) return F284.make(seed);
    const g = new THREE.Group(); g.name = 'Flame279';
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(flameGeo, flameMat); m.rotation.y = k * Math.PI / 2; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3; g.add(m); }
    return g;
  }
  const fire = d.fireAt ? d.fireAt() : { x: 0, z: 6 };
  const benchAt = { x: fire.x + C.bench.off[0], z: fire.z + C.bench.off[1] };
  const stand = new THREE.Group(); stand.name = 'Bench279';
  {
    const t = torchSrc.clone(); t.position.set(0, 0.22, 0); t.rotation.z = 0.08; stand.add(t);
    const sf = makeFlame(FLAME284.stand.seed); sf.position.copy(torchTip); if (F284) sf.position.applyEuler(t.rotation); sf.position.add(t.position); sf.scale.setScalar(1.1); stand.add(sf); stand.userData.flame = sf;
    const l = lanternSrc.clone(); l.position.set(0.32, 0.3, 0.05); stand.add(l); stand.userData.lantern = l; l.visible = false;
    if (F284) F284.shutter(l, false);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c574f, roughness: 0.95 }); stoneMat.name = 'Night279 Stone';
    const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat); stone.scale.set(1.2, 0.6, 1); stone.position.y = 0.06; stone.castShadow = true; stone.receiveShadow = true; stand.add(stone);
    stand.position.set(benchAt.x, ground(benchAt.x, benchAt.z), benchAt.z); stand.rotation.y = C.bench.yaw;
    d.scene.add(stand);
    if (Array.isArray(d.colliders)) d.colliders.push({ x: benchAt.x, z: benchAt.z, r: 0.3, prop: true, low: true, top: stand.position.y + 0.8, night279: true });
  }
  const heldTorch = torchSrc.clone(); heldTorch.visible = false; d.scene.add(heldTorch);
  const heldLantern = lanternSrc.clone(); heldLantern.visible = false; d.scene.add(heldLantern);
  const heldFlame = makeFlame(FLAME284.held.seed); heldFlame.visible = false; d.scene.add(heldFlame);
  const heldEmber284 = F284 ? F284.ownEmber(heldTorch) : null;
  if (F284) F284.shutter(heldLantern, true);
  const light = new THREE.PointLight(C.torch.light.color, 0, C.torch.light.dist, C.torch.light.decay);
  light.name = 'Night279 Light'; light.castShadow = false;
  d.scene.add(light);
  const L = { held: false, lit: false, k: 0, flick: 0, crackT: 0.5, sparkT: 0.3, outT: 0, kind: 'dark', armW: 0 };
  const Bz = { state: 'off', t: 0, x: BB.den[0], z: BB.den[1], y: 0, facing: 0, hp: BB.hp, noticed: false, sneak: false, burrowed: false, speed: 0, tx: BB.den[0], tz: BB.den[1], digT: 0, flash: 0, ux: 0, uz: 0, lx: 0, lz: 0, lunged: 0, hitDone: false, cool: 0, night: -1, done: false, deadT: 0, sinkY: 0, roll: 0, pitch: 0, dist: 99, side: 1, lightOn: 0 };
  const tally = { notices: [], lunges: 0, claws: 0, burrows: 0, hitsOnHim: 0, dodged: 0, cuts: 0, sneaks: 0, openingCuts: 0, kills: 0, flinches: 0 };
  let beast = null, mixer = null; const act = {}; let anim = '', headBone = null, hipsBone = null;
  const eyes = [];
  if (gb) {
    beast = new THREE.Group(); beast.name = 'Mujina279';
    gb.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    beast.add(gb.scene);
    headBone = gb.scene.getObjectByName('head') || null; hipsBone = gb.scene.getObjectByName('hips') || null;
    mixer = new THREE.AnimationMixer(gb.scene);
    for (const c of gb.animations || []) { const a = mixer.clipAction(c); a.enabled = true; act[c.name] = a; }
    if (act.pounce) { act.pounce.setLoop(THREE.LoopOnce, 1); act.pounce.clampWhenFinished = true; }
    const eyeMat = new THREE.MeshBasicMaterial({ color: C.eyes.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); eyeMat.name = 'Night279 Eyes';
    const eyeGeo = new THREE.SphereGeometry(0.018, 8, 6);
    for (let i = 0; i < 2; i++) { const e = new THREE.Mesh(eyeGeo, eyeMat); e.castShadow = false; e.renderOrder = 4; d.scene.add(e); eyes.push(e); }
    eyes.mat = eyeMat;
    beast.visible = false;
    d.scene.add(beast);
  }
  function play(n, rate = 1, t0 = -1) {
    if (!mixer) return;
    if (n === 'run' && !act.run) { n = 'walk'; rate *= 2.2; }
    const a = act[n]; if (!a) return;
    if (anim !== n) {
      for (const [k, x] of Object.entries(act)) if (k !== n) x.fadeOut(0.18);
      a.reset(); a.fadeIn(0.18); a.play(); anim = n;
    }
    if (t0 >= 0) a.time = t0;
    a.timeScale = rate;
  }
  const P = { crouch: [0, 1.0], leap: [1.1, 1.45], land: [1.85, 2.6], walkV: 0.9, hop: 0.35 };
  const hipsRest = new THREE.Vector3(0, 0.4, -0.207), _hl = new THREE.Vector3();
  if (beast && hipsBone && act.walk) {
    for (const k in act) act[k].stop();
    act.walk.reset(); act.walk.play(); act.walk.time = 0; mixer.update(0);
    beast.position.set(0, 0, 0); beast.rotation.set(0, 0, 0); beast.updateMatrixWorld(true);
    hipsBone.getWorldPosition(hipsRest); act.walk.stop(); anim = '';
  }
  let X = null;
  try { X = makeNight280({ d, hunter, beast, scene: gb ? gb.scene : null, mixer, act, Bz, BB }); } catch (e) { X = null; console.warn('[night280] not built: ' + (e && e.message)); }
  if (X) { anim = ''; try { X.sett(d.scene, BB.den, ground); } catch (e) { console.warn('[night280] no sett: ' + (e && e.message)); } }
  const MOON280 = new THREE.Vector3(-14, 30, 18).normalize();
  let Y = null;
  try { Y = makeNight282({ d, hunter, beast, scene: gb ? gb.scene : null, act, Bz, BB, L, st, ground, X, settR: X ? NIGHT280.sett.r0 : 0, flame: heldFlame }); } catch (e) { Y = null; console.warn('[night282] not built: ' + (e && e.message)); }
  let Z = null;
  try { Z = makeNight284({ d, hunter, Bz, visible: () => !!beast && beast.visible }); } catch (e) { Z = null; console.warn('[night284] not built: ' + (e && e.message)); }
  const N4 = NIGHT284.on;
  const vo = (n, k, x = Bz.x, z = Bz.z) => { if (Y) Y.voice(n, k, x, z); else d.sfx?.at?.(x, z)[n]?.(k); };
  const setB = (s) => {
    if (s === 'off' || eyes.mat?.depthTest === false) {
      for (const e of eyes) e.visible = false;
      if (eyes.mat) eyes.mat.depthTest = true;
    }
    Bz.state = s; Bz.t = 0; Bz.hitDone = false; Bz.hop = 0;
  };
  const H = { x: 0, z: 0 };
  function hurtHim(dmg, heavy) {
    from.set(Bz.x, Bz.y + 0.4, Bz.z);
    const hp0 = hunter.hp;
    if (hunter.hurt && hunter.hurt(dmg, from, heavy)) { tally.hitsOnHim++; Z?.blow(Math.max(0, fin(hp0 - hunter.hp, dmg))); d.playerHit?.(dmg, heavy); return true; }
    tally.dodged++; Z?.dodged(); return false;
  }
  function stepTo(tx, tz, speed, dt) {
    const dx = tx - Bz.x, dz = tz - Bz.z, l = Math.hypot(dx, dz);
    if (l < 0.05) { Bz.speed = 0; return l; }
    const want = Math.atan2(dx, dz);
    Bz.facing += clamp(wrap(want - Bz.facing), -4.5 * dt, 4.5 * dt);
    const s = Math.min(speed * dt, l);
    tmp.set(Bz.x + Math.sin(Bz.facing) * s, 0, Bz.z + Math.cos(Bz.facing) * s);
    if (Array.isArray(d.colliders)) resolveCircle(tmp, BB.r, d.colliders);
    Bz.speed = Math.hypot(tmp.x - Bz.x, tmp.z - Bz.z) / Math.max(1e-4, dt);
    Bz.x = tmp.x; Bz.z = tmp.z;
    return l;
  }
  const face = (dt, rate = 6) => { Bz.facing += clamp(wrap(Math.atan2(H.x - Bz.x, H.z - Bz.z) - Bz.facing), -rate * dt, rate * dt); };
  function notice(why) {
    if (Bz.noticed) return;
    Bz.noticed = true; tally.notices.push({ dist: +Bz.dist.toFixed(1), light: L.kind, why });
    setB('warn');
    vo('mujinaHiss279', 1);
    d.log?.(`night279 noticed at ${Bz.dist.toFixed(1)} m (${L.kind}, ${why})`);
  }
  function spawn() {
    Bz.x = BB.den[0]; Bz.z = BB.den[1]; Bz.hp = BB.hp; Bz.noticed = false; Bz.sneak = false; Bz.burrowed = false;
    Bz.tx = Bz.x; Bz.tz = Bz.z; Bz.digT = rnd(...BB.digEvery); Bz.cool = 0; Bz.sinkY = 0; Bz.roll = 0; Bz.pitch = 0;
    setB('roam'); if (beast) beast.visible = true;
    st().seen = 1;
    d.log?.('night279 the great badger is out');
  }
  prey345('mujina279', [Bz], { r: BB.r, h: 0.5, close: 2.2, lockR: 32, ok: (b) => !!beast && beast.visible && b.state !== 'off' && b.state !== 'dying' && b.state !== 'dead', can: (b) => !!beast && beast.visible && b.state !== 'off' && b.state !== 'dying' && b.state !== 'dead' && b.state !== 'under' && !(b.state === 'dig' && b.t > 0.5) });
  function swing(charge, reach) {
    if (!beast || !beast.visible || Bz.state === 'off' || Bz.state === 'dying' || Bz.state === 'dead' || Bz.state === 'under' || (Bz.state === 'dig' && Bz.t > 0.5)) return false;
    const dx = Bz.x - hunter.pos.x, dz = Bz.z - hunter.pos.z, dist = Math.hypot(dx, dz), dd = dist - BB.r;
    const near284 = Z ? Z.near() : false;
    if (!(dd <= fin(reach, 2.5) + 0.25)) { if (near284) Z.cut(false, 0); return false; }
    const ang = Math.abs(wrap(Math.atan2(dx, dz) - hunter.facing));
    if (ang > 1.15 && dd > 0.4) { if (near284) Z.cut(false, 0); return false; }
    const opening = Bz.state === 'rec' || Bz.state === 'crec' || Bz.state === 'urec';
    const mul = cutMul279(Bz.noticed, opening);
    const w = hunter.weaponId;
    const dmg = Math.max(1, Math.round(fin(swingDamage(w, charge, { level: d.levelOf ? d.levelOf(w) : 0 }), 10) * mul));
    Bz.hp -= dmg; tally.cuts++; Z?.cut(true, dmg);
    const killed = Bz.hp <= 0;
    tmp.set(Bz.x, Bz.y + 0.35, Bz.z);
    if (Y) Y.impact(charge, killed, opening);
    else {
      if (G) G.hitstop = Math.max(G.hitstop || 0, impactStop(charge) * (mul > 1 ? 1 : 0.75));
      d.particles?.burst('blood', tmp, 3 + Math.round(fin(charge) * 4), { speed: 3, up: 2, spread: 0.5 });
      d.particles?.burst('hair', tmp, 7, { speed: 2.4, up: 1.8, spread: 0.5 });
    }
    const tag = !Bz.noticed ? ' 不意打ち' : opening ? ' 隙' : '';
    d.addFloat?.(String(dmg) + tag, tmp2.set(Bz.x, Bz.y + 1.1, Bz.z), mul > 1 || charge >= 1 ? 'big' : '');
    if (Y) {   } else if (d.hitFx) d.hitFx(charge, killed); else d.sfx?.hit?.(charge, killed);
    if (!Bz.noticed) { Bz.sneak = true; tally.sneaks++; st().sneaks++; d.toast?.('不意打ち！', '気づかれる前の一撃が深く入った'); }
    if (opening) tally.openingCuts++;
    vo('mujinaYelp279', killed ? 1.2 : 0.8);
    if (killed) { die(); return true; }
    if (X) X.hit(hunter.pos.x, hunter.pos.z);
    if (!Bz.noticed) { Bz.noticed = true; tally.notices.push({ dist: +Bz.dist.toFixed(1), light: L.kind, why: 'cut' }); setB('stalk'); Bz.cool = 0.4; }
    else if (Bz.state === 'roam' || Bz.state === 'home') setB('stalk');
    else if (Y) { const st282 = Y.stagger(charge); if (st282) { setB('crec'); Bz.t = opening284('crec', BB) - st282; Bz.speed = 0; Bz.pitch = 0; } }
    if (Bz.state !== 'lunge') { const k = 0.18 / Math.max(0.1, dist); Bz.x += dx * k; Bz.z += dz * k; }
    return true;
  }
  function die() {
    setB('dying'); Bz.deadT = 0; tally.kills++; Z?.end(true);
    if (X) { const fx = Math.sin(Bz.facing), fz = Math.cos(Bz.facing); Bz.deathSide = ((hunter.pos.x - Bz.x) * fz - (hunter.pos.z - Bz.z) * fx) >= 0 ? -1 : 1; X.dying(); for (const k in act) act[k].timeScale = 0; }
    const S = st(); S.kills++;
    vo('mujinaYelp279', 1.3);
    d.log?.(`night279 killed (sneak ${Bz.sneak})`);
  }
  function drop() {
    const ids = drops279(Bz.sneak);
    ids.forEach((id, i) => {
      const a = Math.atan2(hunter.pos.x - Bz.x, hunter.pos.z - Bz.z) + (i - (ids.length - 1) / 2) * 0.7;
      const to = new THREE.Vector3(Bz.x + Math.sin(a) * 1.1, 0, Bz.z + Math.cos(a) * 1.1);
      d.resolveLootSpot?.(to); to.y = ground(to.x, to.z);
      d.makeLoot?.(id, new THREE.Vector3(Bz.x, Bz.y + 0.5, Bz.z), to, 0, false);
    });
    d.banner?.('大ムジナを仕留めた', (Bz.sneak ? '不意打ちから仕留めた。掘り爪が三本とも欠けずに残った' : '夜毛皮と掘り爪を拾え') + '。焚き火の松明立てで狢火の提灯を打たせられる');
    d.saveGame?.('night279 kill');
    try { d.onKill?.('mujina279'); } catch (e) { console.warn('[night279] onKill', e); }
  }
  function toggleLight() {
    const S = st();
    if (!S.torch && !S.lantern) { d.toast?.('灯がない', '拠点の焚き火のそばの松明立てで松明を作る'); return true; }
    if (d.bowHeld && d.bowHeld()) { d.toast?.('弓を持っている', 'Y で鉈に持ち替えると、左手に灯を持てる'); return true; }
    if (S.use === 'torch' && S.fuel <= 0) { d.toast?.('松明が燃え尽きている', '焚き火の松明立てで巻き直す（猪の皮 1）'); return true; }
    S.lit = S.lit ? 0 : 1;
    if (S.lit) { d.sfx?.torchLight279?.(S.use === 'lantern' ? 0.6 : 1); tmp.copy(heldFlame.position); d.particles?.burst('spark', tmp, 8, { speed: 2, up: 1.6, spread: 0.1 }); }
    else d.sfx?.torchOut279?.(S.use === 'lantern' ? 0.5 : 1);
    d.toast?.(S.use === 'lantern' ? (S.lit ? '提灯の覆いを開けた' : '提灯の覆いを閉じた') : (S.lit ? '松明を灯した' : '松明を消した'),
      S.lit ? (S.use === 'lantern' ? '足元から遠くまで照らす。獣には 15 m で見つかる' : '足元と獣の予兆が見える。獣には遠く（24 m）から見つかる') : '月明かりと音、光る目だけが頼り。獣のすぐ近くまで忍び寄れる');
    d.log?.(`night279 light ${S.use} ${S.lit ? 'on' : 'off'} fuel=${S.fuel.toFixed(2)}`);
    return true;
  }
  function onKey(e) {
    if (e.repeat || !(d.canAct ? d.canAct() : true)) return;
    if (e.code === 'KeyU') toggleLight();
  }
  if (typeof addEventListener !== 'undefined') addEventListener('keydown', onKey);
  const fw = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), basisM = new THREE.Matrix4(), bx = new THREE.Vector3(), bz = new THREE.Vector3();
  function lightFrame(dt, now) {
    const S = st();
    const has = S.torch || S.lantern, bow = d.bowHeld ? d.bowHeld() : false;
    const inHand = has && !bow && hunter.state !== 'dead' && hunter.state !== 'swim' && !(d.riding && d.riding());
    if (S.use === 'torch' && S.lit) { const f0 = S.fuel; S.fuel = +burn279(S.fuel, dt, true).toFixed(4); if (f0 > 0 && S.fuel <= 0) { S.lit = 0; d.toast?.('松明が燃え尽きた', '焚き火の松明立てで巻き直す（猪の皮 1）'); d.sfx?.torchOut279?.(0.7); d.saveGame?.('night279 burnt out'); } }
    const lit = inHand && !!S.lit;
    L.kind = inHand ? lightKind279(S.use, lit, S.fuel) : 'dark';
    L.held = inHand;
    const want = lit ? lightK279(L.kind, S.fuel) : 0;
    L.k += (want - L.k) * (1 - Math.exp(-dt * (want > L.k ? 9 : 5)));
    const T = S.use === 'lantern' ? C.lantern.light : C.torch.light;
    heldTorch.visible = inHand && S.use === 'torch';
    heldLantern.visible = inHand && S.use === 'lantern';
    stand.userData.lantern.visible = !!S.lantern && !(inHand && S.use === 'lantern');
    const p = hunter.p;
    const hand = p && (p.HandL || p.ArmL);
    const free = hunter.state === 'move' || hunter.state === 'charge';
    L.armW += ((inHand && free ? 1 : 0) - L.armW) * (1 - Math.exp(-dt * 8));
    const armed280 = !!X && hunter.out && X.holdArm(S.use, L.armW);
    if (armed280 && inHand && hand && S.use === 'torch') {
      hand.getWorldPosition(tmp);
      const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing), lw = X.lean * L.armW + 0.45 * (1 - L.armW);
      bz.set(fx, 0, fz);
      fw.set(0, 1, 0).addScaledVector(bz, lw).addScaledVector(bx.set(fz, 0, -fx), 0.08).normalize();
      bx.crossVectors(fw, bz).normalize(); bz.crossVectors(bx, fw).normalize();
      basisM.makeBasis(bx, fw, bz); heldTorch.quaternion.setFromRotationMatrix(basisM);
      heldTorch.position.copy(tmp).addScaledVector(fw, -0.06);
      heldTorch.updateMatrixWorld(true);
      tmp2.copy(torchTip).applyMatrix4(heldTorch.matrixWorld);
      heldFlame.position.copy(tmp2);
    } else if (inHand && hand) {
      hand.getWorldPosition(tmp);
      const fx = Math.sin(hunter.facing), fz = Math.cos(hunter.facing);
      if (S.use === 'torch') {
        bz.set(fx, 0, fz);
        fw.set(0, 1, 0).addScaledVector(bz, 0.45).addScaledVector(bx.set(fz, 0, -fx), 0.12).normalize();
        bx.crossVectors(fw, bz).normalize(); bz.crossVectors(bx, fw).normalize();
        basisM.makeBasis(bx, fw, bz); heldTorch.quaternion.setFromRotationMatrix(basisM);
        heldTorch.position.copy(tmp).addScaledVector(fw, -0.02);
        heldTorch.updateMatrixWorld(true);
        tmp2.copy(torchTip).applyMatrix4(heldTorch.matrixWorld);
      } else {
        heldLantern.quaternion.setFromAxisAngle(up, hunter.facing);
        heldLantern.position.copy(tmp).add(tmp2.set(0, -0.02, 0));
        heldLantern.updateMatrixWorld(true);
        tmp2.copy(lanternTip).applyMatrix4(heldLantern.matrixWorld);
      }
      heldFlame.position.copy(tmp2);
    }
    const flick = 1 + T.flicker * (Math.sin(now * 17.3) * 0.5 + Math.sin(now * 7.1 + 1.3) * 0.35 + Math.sin(now * 31.7) * 0.15);
    heldFlame.visible = inHand && S.use === 'torch' && L.k > 0.03;
    if (F284) F284.held(heldFlame, heldFlame.visible, L.k, flick, now, dt);
    else if (heldFlame.visible) { const s = (0.55 + 0.45 * L.k) * (0.9 + 0.15 * flick); heldFlame.scale.set(s, s * (0.9 + 0.2 * Math.sin(now * 11)), s); heldFlame.lookAt(d.camera.position.x, heldFlame.position.y, d.camera.position.z); }
    for (const m of hornMats) m.emissiveIntensity = S.use === 'lantern' && inHand ? (X ? X.horn(!!S.lit) * Math.max(L.k, S.lit ? 0 : 1) : 2.2 * L.k) : 0;
    if (F284) { F284.embers(emberMats, heldEmber284, S.use === 'torch' && inHand ? L.k : 0, now); F284.shutter(heldLantern, !S.lit); }
    else for (const m of emberMats) m.emissiveIntensity = 0.6 + (S.use === 'torch' && inHand ? 3 * L.k : 0);
    light.position.copy(heldFlame.position).y += 0.05;
    light.color.setHex(T.color); light.distance = T.dist; light.decay = T.decay;
    light.intensity = inHand ? T.k * L.k * flick : 0;
    if (X) { if (S.use === 'lantern') { heldLantern.updateMatrixWorld(true); light.position.copy(lanternTip).applyMatrix4(heldLantern.matrixWorld); } X.light(light, S.use, !!lit, L.k, now, inHand); }
    stand.userData.flame.visible = true;
    if (F284) F284.stand(stand.userData.flame, stand, now);
    else {
      stand.userData.flame.scale.setScalar(1.05 + 0.12 * Math.sin(now * 13.1) * Math.sin(now * 5.3));
      stand.userData.flame.rotation.y = Math.atan2(d.camera.position.x - stand.position.x, d.camera.position.z - stand.position.z) - stand.rotation.y;
    }
    let crackled284 = false;
    if (inHand && S.use === 'torch' && L.k > 0.2) {
      L.crackT -= dt; L.sparkT -= dt;
      if (L.crackT <= 0) { L.crackT = rnd(...C.torch.crackle); d.sfx?.torchCrackle279?.(0.5 + 0.5 * L.k); crackled284 = true; }
      if (L.sparkT <= 0 && !F284) { L.sparkT = rnd(0.15, 0.45); d.particles?.burst('ember', heldFlame.position, 1, { speed: 0.6, up: 1.4, spread: 0.05 }); }
    }
    if (F284) F284.sparks(dt, heldFlame, L.k, crackled284, stand.userData.flame, hunter.pos);
    if (!armed280 && L.armW > 0.01 && hunter.out && hunter.applyPose) {
      const O = hunter.out;
      O.armLX = fin(O.armLX) + (-0.95 - fin(O.armLX)) * L.armW; O.armLZ = fin(O.armLZ) + (0.22 - fin(O.armLZ)) * L.armW;
      hunter.applyPose();
    }
  }
  function beastFrame(dt, now) {
    const S = st();
    const night = !!S.night;
    if (!beast) return;
    H.x = hunter.pos.x; H.z = hunter.pos.z;
    Bz.dist = Math.hypot(H.x - Bz.x, H.z - Bz.z);
    if (!night) { if (Bz.state !== 'off') { setB('off'); beast.visible = false; } Bz.done = false; return; }
    if (Bz.state === 'off') {
      if (!Bz.done && H.z > fin(d.gateZ, 17) + 3) spawn();
      else { beast.visible = false; for (const e of eyes) e.visible = false; return; }
    }
    Bz.t += dt; Bz.cool = Math.max(0, Bz.cool - dt);
    const sense = senseDist279(L.kind, fin(hunter.speed, Math.hypot(fin(hunter.vel?.x), fin(hunter.vel?.z))), d.crouch ? d.crouch() : false);
    const s = Bz.state;
    let pose = 'walk', rate = 1, digging = false, low = 0;
    if (s === 'roam' || s === 'home') {
      const ear = Y ? Y.listen(dt) : '';
      if (ear === 'alert' && s === 'roam') { Bz.speed = 0; face(dt, 2.5); }
      else if (s === 'home') { const l = stepTo(BB.den[0], BB.den[1], BB.trot, dt); rate = 1.6; if (l < 4 || Bz.t > 9) { setB('roam'); Bz.noticed = false; Bz.tx = Bz.x; Bz.tz = Bz.z; } }
      else {
        Bz.digT -= dt;
        if (Bz.digT <= 0 && Bz.digT > -rnd(...BB.dig)) { digging = true; Bz.speed = 0; }
        else {
          if (Bz.digT <= -BB.dig[0]) Bz.digT = rnd(...BB.digEvery);
          if (Math.hypot(Bz.tx - Bz.x, Bz.tz - Bz.z) < 0.6) { const a = Math.random() * Math.PI * 2, r = Math.random() * (X ? NIGHT280.sett.roam : BB.roam); Bz.tx = BB.den[0] + Math.sin(a) * r; Bz.tz = BB.den[1] + Math.cos(a) * r; }
          stepTo(Bz.tx, Bz.tz, BB.walk, dt); rate = 0.9;
        }
      }
      if (digging) {
        if (Math.random() < dt * 5) { tmp.set(Bz.x + Math.sin(Bz.facing) * 0.55, Bz.y + 0.1, Bz.z + Math.cos(Bz.facing) * 0.55); d.particles?.burst('clod', tmp, 2, { speed: 1.6, up: 2, spread: 0.2 }); }
        if (Math.random() < dt * 1.6) vo('mujinaDig279', 0.8);
      }
      if (Y) { if (ear === 'saw' || ear === 'heard') notice(ear); }
      else if (Bz.dist < sense) notice('saw');
    } else if (s === 'warn') {
      face(dt); Bz.speed = 0; low = 0.6; Bz.flash = Bz.t < 0.5 ? 1 : 0.3;
      if (Bz.t > BB.warn) { setB('stalk'); Bz.cool = 0.3; }
    } else if (s === 'stalk') {
      const hpK = Bz.hp / BB.hp;
      if (Bz.dist > BB.give && hpK > 0.99) { setB('home'); }
      else {
        const want = Math.atan2(H.x - Bz.x, H.z - Bz.z) + Bz.side * (Bz.dist < 6 ? 0.9 : 0.3);
        if (Bz.dist > 2.0) stepTo(Bz.x + Math.sin(want) * 2, Bz.z + Math.cos(want) * 2, Bz.dist > 7 ? BB.trot * 1.4 : BB.trot, dt); else face(dt);
        rate = Bz.dist > 7 ? 1.8 : 1.4;
        if (Math.random() < dt * 0.4) Bz.side = -Bz.side;
        if (Bz.cool <= 0) {
          const a = pickAttack279(Bz.dist, hpK, Bz.burrowed);
          if (a) Z?.attack(a);
          if (a === 'lunge') { setB('tellL'); Bz.locked = false; Bz.flinch = flinch279(L.kind, Bz.dist, (Math.sin(hunter.facing) * (Bz.x - H.x) + Math.cos(hunter.facing) * (Bz.z - H.z)) / Math.max(0.1, Bz.dist)); if (Bz.flinch) tally.flinches++; vo('mujinaHiss279', 1.3); tally.lunges++; }
          else if (a === 'claw') { setB('tellC'); vo('mujinaChatter279', 1); tally.claws++; }
          else if (a === 'burrow') { setB('dig'); Bz.burrowed = true; tally.burrows++; vo('mujinaHiss279', 0.9); }
        }
      }
    } else if (s === 'tellL') {
      const T = BB.lunge.tell + (Bz.flinch ? BB.lunge.flinch : 0);
      if (Bz.flinch && Bz.t < BB.lunge.flinch) { const a = Bz.facing + Bz.side * Math.PI / 2; stepTo(Bz.x + Math.sin(a), Bz.z + Math.cos(a), BB.trot * 1.6, dt); face(dt, 3); }
      else if (N4 && leapLocked284(Bz.t, T)) {
        if (!Bz.locked) { const p = leapPlan284(Bz.x, Bz.z, H.x, H.z, BB.lunge.dist); Bz.lx = p.lx; Bz.lz = p.lz; Bz.lunged = p.dist; Bz.locked = true; }
        Bz.facing += clamp(wrap(Math.atan2(Bz.lx, Bz.lz) - Bz.facing), -8 * dt, 8 * dt);
      } else face(dt, 8);
      const tt = Bz.t - (Bz.flinch ? BB.lunge.flinch : 0);
      Bz.flash = (tt > 0.05 && tt < 0.2) || (tt > 0.38 && tt < 0.55) ? 1 : 0.25;
      pose = 'pounce'; low = 0.3;
      play('pounce', 0, P.crouch[1] * clamp(tt / BB.lunge.tell, 0, 1));
      if (Bz.t >= T) {
        if (!(N4 && Bz.locked)) { const l = Math.max(0.1, Bz.dist); Bz.lx = (H.x - Bz.x) / l; Bz.lz = (H.z - Bz.z) / l; Bz.lunged = Math.min(BB.lunge.dist, l + 1.2); }
        setB('lunge'); vo('mujinaLeap279', 1);
      }
    } else if (s === 'lunge') {
      const sp = Bz.lunged / BB.lunge.t, x0 = Bz.x, z0 = Bz.z, stepT = N4 ? leapStep284(Bz.t, dt, BB.lunge.t) : dt;
      tmp.set(Bz.x + Bz.lx * sp * stepT, 0, Bz.z + Bz.lz * sp * stepT);
      if (Array.isArray(d.colliders)) resolveCircle(tmp, BB.r * 0.8, d.colliders);
      Bz.x = tmp.x; Bz.z = tmp.z; Bz.facing = Math.atan2(Bz.lx, Bz.lz);
      pose = 'pounce'; play('pounce', 0, P.leap[0] + (P.leap[1] - P.leap[0]) * clamp(Bz.t / BB.lunge.t, 0, 1)); Bz.hop = P.hop * Math.sin(Math.PI * clamp(Bz.t / BB.lunge.t, 0, 1));
      if (!Bz.hitDone && (N4 ? sweptHit284(x0, z0, Bz.x, Bz.z, H.x, H.z, BB.lunge.hitR) : Bz.dist < BB.lunge.hitR)) { Bz.hitDone = true; hurtHim(BB.lunge.dmg, true); }
      if (Bz.t >= BB.lunge.t) { if (!Bz.hitDone) { tally.dodged++; Z?.dodged(); Y?.dodged(); } setB('rec'); d.particles?.burst('dust', tmp.set(Bz.x, Bz.y + 0.1, Bz.z), 8, { speed: 2, up: 1, spread: 0.6 }); vo('mujinaPant279', 1); }
    } else if (s === 'rec') {
      pose = 'pounce'; play('pounce', 0, P.land[0] + (P.land[1] - P.land[0]) * clamp(Bz.t / opening284('rec', BB), 0, 1)); Bz.hop = 0; Bz.flash = 0.1;
      if (Bz.t > opening284('rec', BB)) { setB('stalk'); Bz.cool = rnd(0.6, 1.3); }
    } else if (s === 'tellC') {
      face(dt, 8); pose = 'pounce'; play('pounce', 0, 0.4 + 0.55 * clamp(Bz.t / BB.claw.tell, 0, 1)); Bz.flash = 0.6; low = 0.1; Bz.pitch = -0.12 * Math.min(1, Bz.t / BB.claw.tell);
      if (Bz.t >= BB.claw.tell) { setB('claw'); }
    } else if (s === 'claw') {
      const sp = 4.5; tmp.set(Bz.x + Math.sin(Bz.facing) * sp * dt, 0, Bz.z + Math.cos(Bz.facing) * sp * dt);
      if (Bz.t < 0.2) { if (Array.isArray(d.colliders)) resolveCircle(tmp, BB.r, d.colliders); Bz.x = tmp.x; Bz.z = tmp.z; }
      pose = 'pounce'; play('pounce', 0, P.leap[0] + 0.2 * clamp(Bz.t / 0.25, 0, 1)); Bz.pitch = -0.12 + 0.3 * Math.min(1, Bz.t / 0.2);
      const fx = Math.sin(Bz.facing), fz = Math.cos(Bz.facing), inFront = ((H.x - Bz.x) * fx + (H.z - Bz.z) * fz) > 0;
      if (!Bz.hitDone && Bz.t > 0.08 && Bz.dist < BB.claw.hitR && inFront) { Bz.hitDone = true; hurtHim(BB.claw.dmg, false); vo('mujinaClaw279', 1); }
      if (Bz.t > 0.25) { setB('crec'); Bz.pitch = 0; }
    } else if (s === 'crec') {
      Bz.speed = 0; rate = 0;
      if (Bz.t > opening284('crec', BB)) { setB('stalk'); Bz.cool = rnd(0.4, 1.0); }
    } else if (s === 'dig') {
      Bz.speed = 0; digging = true; Bz.sinkY = -0.9 * clamp(Bz.t / 0.9, 0, 1);
      if (Math.random() < dt * 14) { tmp.set(Bz.x, Bz.y + 0.15, Bz.z); d.particles?.burst('clod', tmp, 2, { speed: 3, up: 2.5, spread: 0.4 }); d.particles?.burst('dust', tmp, 1, { speed: 1.5, up: 0.8, spread: 0.5 }); }
      if (Math.random() < dt * 4) vo('mujinaDig279', 1.2);
      if (Bz.t > 0.9) { setB('under'); d.toast?.('大ムジナが土に潜った', '足元の土がひび割れたら、その場から跳び退け'); }
    } else if (s === 'under') {
      Bz.sinkY = -0.9; stepTo(H.x, H.z, 4.2, dt);
      if (Math.random() < dt * 6) { tmp.set(Bz.x, ground(Bz.x, Bz.z) + 0.05, Bz.z); d.particles?.burst('dust', tmp, 1, { speed: 0.8, up: 0.6, spread: 0.3 }); }
      if (Math.random() < dt * 3) vo('mujinaDig279', 0.7);
      if (Bz.dist < 1.0 || Bz.t > BB.burrow.under) { Bz.ux = H.x; Bz.uz = H.z; Bz.x = H.x; Bz.z = H.z; setB('tellU'); vo('mujinaRumble279', 1); }
    } else if (s === 'tellU') {
      Bz.sinkY = -0.9;
      if (Math.random() < dt * 16) { tmp.set(Bz.ux + rnd(-0.6, 0.6), ground(Bz.ux, Bz.uz) + 0.05, Bz.uz + rnd(-0.6, 0.6)); d.particles?.burst('clod', tmp, 2, { speed: 2.2, up: 3, spread: 0.2 }); d.particles?.burst('dust', tmp, 1, { speed: 1, up: 1, spread: 0.3 }); }
      if (Bz.t >= BB.burrow.tell) { setB('up'); vo('mujinaLeap279', 1.2); d.particles?.burst('clod', tmp.set(Bz.ux, ground(Bz.ux, Bz.uz) + 0.1, Bz.uz), 18, { speed: 4, up: 5, spread: 0.6 }); d.particles?.burst('dust', tmp, 10, { speed: 2.5, up: 2, spread: 0.8 }); }
    } else if (s === 'up') {
      Bz.sinkY = -0.9 + 0.75 * clamp(Bz.t / 0.3, 0, 1); pose = 'pounce'; play('pounce', 0, P.leap[0] + (P.leap[1] - P.leap[0]) * clamp(Bz.t / 0.35, 0, 1));
      if (!Bz.hitDone && Math.hypot(H.x - Bz.ux, H.z - Bz.uz) < BB.burrow.hitR) { Bz.hitDone = true; hurtHim(BB.burrow.dmg, true); }
      if (Bz.t > 0.35) { if (!Bz.hitDone) tally.dodged++; setB('urec'); vo('mujinaPant279', 1.2); }
    } else if (s === 'urec') {
      Bz.sinkY = -0.15 * (1 - clamp(Bz.t / opening284('urec', BB), 0, 1)); Bz.speed = 0; rate = 0; Bz.flash = 0.1;
      if (Bz.t > opening284('urec', BB)) { setB('stalk'); Bz.cool = rnd(0.5, 1.0); }
    } else if (s === 'dying') {
      Bz.deadT += dt; Bz.roll = 1.45 * clamp(Bz.deadT / 0.7, 0, 1); rate = 0; Bz.flash = 0;
      if (Bz.deadT > 0.8) { setB('dead'); drop(); }
    } else if (s === 'dead') {
      rate = 0; Bz.done = true;
      if (Bz.dist > 40) { setB('off'); beast.visible = false; }
    }
    if (X && (s === 'dying' || s === 'dead')) {   }
    else if (X && pose === 'walk') play('walk', digging ? 0 : X.rate(Bz.speed));
    else if (pose === 'walk') {
      if (digging || Bz.speed < 0.05) play('walk', 0);
      else if (Bz.speed > 3.2) play('run', Bz.speed / 3.2);
      else play('walk', Math.max(0.4, Bz.speed / P.walkV));
    }
    if (X) { Y?.restore(); X.restore(); }
    if (mixer) mixer.update(dt);
    const gy = ground(Bz.x, Bz.z);
    Bz.y = gy + Bz.sinkY;
    beast.position.set(Bz.x, Bz.y - low * 0.08 + fin(Bz.hop), Bz.z);
    beast.rotation.set(Bz.pitch, Bz.facing, Bz.roll, 'YXZ');
    if (hipsBone && Bz.state !== 'dying' && Bz.state !== 'dead') {
      beast.updateMatrixWorld(true);
      hipsBone.getWorldPosition(_hl); beast.worldToLocal(_hl);
      const dz = clamp(_hl.z - hipsRest.z, -2, 2);
      if (X) X.hipDz(dz, true);
      beast.position.x -= Math.sin(Bz.facing) * dz; beast.position.z -= Math.cos(Bz.facing) * dz;
    } else if (X && hipsBone) { const dz = X.hipDz(0, false); beast.position.x -= Math.sin(Bz.facing) * dz; beast.position.z -= Math.cos(Bz.facing) * dz; }
    beast.visible = Bz.state !== 'under' && Bz.state !== 'tellU';
    if (X) {
      X.pose(dt, now, { state: Bz.state, digging, tell: Bz.state === 'tellL' ? (Bz.t - (Bz.flinch ? BB.lunge.flinch : 0)) / BB.lunge.tell : 0 });
      X.coat(night, L.held ? L.k : 0, Bz.dist, MOON280, d.camera);
      if (Y) { Y.coat(Bz.dist, night); Y.pose(dt, { digging }); }
    } else if (headBone && digging) { headBone.rotation.x += 0.5 + 0.12 * Math.sin(now * 14); }
    Bz.flash = Math.max(0, Bz.flash - dt * 1.5);
    const vis = beast.visible && Bz.state !== 'dead' && Bz.state !== 'dying' && night;
    let shine = 0;
    if (vis && headBone) {
      beast.updateMatrixWorld(true);
      headBone.getWorldPosition(tmp);
      const fx = Math.sin(Bz.facing), fz = Math.cos(Bz.facing), rx = fz, rz = -fx;
      const toH = Math.max(0, ((H.x - Bz.x) * fx + (H.z - Bz.z) * fz) / Math.max(0.1, Bz.dist));
      shine = eyeShine279(L.k, toH, Bz.flash);
      for (let i = 0; i < 2; i++) {
        const sd = i ? 1 : -1;
        eyes[i].position.set(tmp.x + fx * EYE.fwd + rx * EYE.side * sd, tmp.y + EYE.up, tmp.z + fz * EYE.fwd + rz * EYE.side * sd);
        eyes[i].visible = true;
        eyes[i].scale.setScalar(0.7 + 0.35 * Math.min(3, shine));
      }
      eyes.mat.opacity = clamp(shine / 2.5, 0.12, 1);
      if (Y) shine = Y.eyes(eyes, shine, Bz.dist, toH);
      const landing = N4 && Bz.state === 'rec' ? Math.max(0, 1 - Bz.t / 0.5) : 0;
      eyes.mat.depthTest = !landing;
      if (landing) {
        eyes.mat.opacity = Math.max(eyes.mat.opacity, 0.95 * Math.sqrt(landing));
        for (const e of eyes) e.scale.multiplyScalar(1 + 0.65 * landing);
      }
    } else for (const e of eyes) e.visible = false;
    Q.shine = +shine.toFixed(2);
  }
  const EYE = { fwd: 0.14, up: 0.04, side: 0.045 };
  const Q = { shine: 0 };
  const amb = { cricket: 0.6, owl: 8 };
  function ambience(dt) {
    if (!st().night || (d.quiet && d.quiet())) return;
    amb.cricket -= dt; amb.owl -= dt;
    const hush = Y ? Y.q.chorus : 1;
    if (amb.cricket <= 0 && Math.random() > hush) amb.cricket = rnd(...C.amb.cricket);
    if (amb.cricket <= 0) { amb.cricket = rnd(...C.amb.cricket); const a = Math.random() * Math.PI * 2, r = rnd(4, 14); d.sfx?.at?.(hunter.pos.x + Math.sin(a) * r, hunter.pos.z + Math.cos(a) * r).cricket279?.(rnd(0.6, 1)); }
    if (amb.owl <= 0) { amb.owl = rnd(...C.amb.owl); const a = Math.random() * Math.PI * 2, r = rnd(20, 40); d.sfx?.at?.(hunter.pos.x + Math.sin(a) * r, hunter.pos.z + Math.cos(a) * r).owl279?.(1); }
  }
  const doc = typeof document !== 'undefined' ? document : null;
  let bench = null, benchOpen = false, fade = null, fading = false;
  const nearBench = () => Math.hypot(hunter.pos.x - benchAt.x, hunter.pos.z - benchAt.z) < C.bench.r;
  const waitLabel = S => S.night ? '朝まで休む' : '夜を待つ';
  function benchHtml() {
    const S = st(), inv = G.inv || {};
    const light = S.lantern ? '狢火の提灯' + (S.torch ? '・松明（燃え残り ' + Math.round(S.fuel * 100) + '%）' : '') : S.torch ? '松明（燃え残り ' + Math.round(S.fuel * 100) + '%）' : '灯はまだない';
    let h = '<div class="b279h">夜支度の松明立て</div><div class="b279s">' + light + '　' + (S.night ? '今は月夜' : '今は昼') + '</div><div class="b279t">' + benchLines279(S) + '</div>';
    RECIPES279.forEach((r, i) => {
      const why = canMake279(r.id, inv, S);
      const need = Object.entries(r.need).map(([k, n]) => `<span class="${fin(inv[k]) >= n ? 'ok' : 'no'}">${ITEM_NAMES[k] || k} ${fin(inv[k])}/${n}</span>`).join('');
      h += `<div class="b279r${why ? ' dim' : ''}"><div class="b279n"><kbd>${i + 1}</kbd> ${r.name}</div><div class="b279d">${r.note}</div><div class="b279m">${need}</div>` +
        `<button type="button" data-r="${r.id}" ${why ? 'disabled' : ''}>${why || '作る'}</button></div>`;
    });
    h += `<div class="b279r"><div class="b279n"><kbd>${RECIPES279.length + 1}</kbd> ${waitLabel(S)}</div><div class="b279d">${S.night ? '焚き火のそばで眠り、昼に戻る。' : '焚き火のそばで日が落ちるのを待つ。夜の森には大ムジナが出る。'}</div>` +
      `<button type="button" data-r="wait">${S.night ? '休む' : '待つ'}</button></div>`;
    if (S.torch && S.lantern) h += `<div class="b279r"><div class="b279n"><kbd>${RECIPES279.length + 2}</kbd> 持つ灯を替える</div><div class="b279d">今は${S.use === 'lantern' ? '提灯' : '松明'}を持つ。</div><button type="button" data-r="swap">替える</button></div>`;
    h += '<div class="b279f"><span class="k227"><kbd>Esc</kbd> 閉じる　<kbd>U</kbd> で灯す／消す（提灯は覆いを開ける／閉じる）</span><span class="t227">左上の「道具」の「灯」で灯す／消す（提灯は覆いを開ける／閉じる）</span></div>';
    return h;
  }
  function openBench() {
    if (!doc || benchOpen) return;
    if (!bench) {
      const style = doc.createElement('style');
      style.textContent = `#bench279{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(540px,92vw);padding:16px 18px 12px;background:rgba(10,12,18,.93);border:1px solid rgba(170,190,230,.4);border-radius:6px;color:#e6e9f0;font:13px/1.6 sans-serif;z-index:40;display:none}
#bench279 .b279h{font-family:"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP",serif;font-size:17px;letter-spacing:.3em;color:#f0c88a}
#bench279 .b279s{font-size:12px;color:#aab4c8;margin:2px 0 4px}#bench279 .b279t{font-size:12px;color:#d8cdb4;margin:0 0 6px}
#bench279 .b279r{position:relative;padding:8px 92px 8px 10px;margin:6px 0;border-left:2px solid rgba(240,200,138,.6);background:rgba(240,200,138,.06)}
#bench279 .b279r.dim{opacity:.62}#bench279 .b279n{font-weight:600;letter-spacing:.12em}#bench279 .b279d{font-size:12px;color:#c4c9d6}
#bench279 .b279m span{display:inline-block;margin-right:10px;font-size:12px}#bench279 .b279m .ok{color:#cfe3a8}#bench279 .b279m .no{color:#e3a08a}
#bench279 button{position:absolute;right:10px;top:50%;transform:translateY(-50%);min-width:74px;font:inherit;font-size:12px;color:#f3ead8;background:rgba(240,200,138,.16);border:1px solid rgba(240,200,138,.7);border-radius:3px;padding:4px 8px;cursor:pointer}
#bench279 button:disabled{cursor:default;color:#9aa0ac;border-color:rgba(240,200,138,.25);background:none}
#bench279 kbd{border:1px solid rgba(220,226,240,.38);border-radius:2px;padding:0 4px;font-family:inherit}#bench279 .b279f{margin-top:8px;font-size:11px;color:#aab4c8}
#fade279{position:fixed;inset:0;background:#02040a;opacity:0;pointer-events:none;z-index:39;transition:opacity .7s;display:flex;align-items:center;justify-content:center;color:#c8d0e4;font:18px/1.6 "Yu Mincho","Noto Serif JP",serif;letter-spacing:.4em}
#light279{position:fixed;right:14px;bottom:150px;padding:5px 10px;background:rgba(8,10,16,.55);border:1px solid rgba(240,200,138,.35);border-radius:4px;color:#e9e2d2;font:12px/1.5 sans-serif;z-index:12;display:none;min-width:130px}
#light279 .bar{height:4px;background:rgba(255,255,255,.15);margin-top:3px}#light279 .bar i{display:block;height:100%;background:#f0a040}`;
      doc.head.appendChild(style);
      bench = doc.createElement('div'); bench.id = 'bench279';
      bench.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-r]'); if (b) pickRow(b.getAttribute('data-r')); });
      doc.body.appendChild(bench);
      addEventListener('keydown', (e) => {
        if (!benchOpen || e.repeat) return;
        if (e.code === 'Escape' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); closeBench(); return; }
        const n = /^Digit([1-9])$/.exec(e.code);
        if (n) {
          e.preventDefault(); e.stopPropagation();
          const i = +n[1] - 1;
          if (RECIPES279[i]) pickRow(RECIPES279[i].id); else if (i === RECIPES279.length) pickRow('wait'); else if (i === RECIPES279.length + 1) pickRow('swap');
        }
      }, true);
    }
    bench.innerHTML = benchHtml(); bench.style.display = 'block'; benchOpen = true;
    d.ui?.(true);
    d.log?.('night279 bench open');
  }
  function closeBench() { if (!benchOpen) return; benchOpen = false; if (bench) bench.style.display = 'none'; d.ui?.(false); }
  function pickRow(id) {
    const S = st();
    if (id === 'wait') { closeBench(); waitNight(!S.night); return true; }
    if (id === 'swap') { if (S.torch && S.lantern) { S.use = S.use === 'lantern' ? 'torch' : 'lantern'; S.lit = 0; d.toast?.((S.use === 'lantern' ? '狢火の提灯' : '松明') + 'を持った', 'U で灯す'); d.saveGame?.('night279 swap'); } if (bench) bench.innerHTML = benchHtml(); return true; }
    if (!G.inv || !make279(id, G.inv, S)) { d.sfx?.uiNo?.(); return false; }
    d.sfx?.torchLight279?.(0.5);
    if (id === 'torch') d.banner?.('松明を作った', 'U で灯す／消す。灯せば足元が見えるが、獣に遠くから見つかる');
    else if (id === 'lantern') { d.banner?.('狢火の提灯を打たせた', '燃え尽きない。U で覆いを開ける／閉じる。閉じれば足元だけを照らして忍べる'); S.lit = 0; }
    else d.toast?.('松明を巻き直した', '燃え残りが満ちた');
    d.log?.(`night279 made ${id}`);
    d.onMade?.();
    d.saveGame?.('night279 ' + id);
    if (bench) bench.innerHTML = benchHtml();
    return true;
  }
  function waitNight(on) {
    if (fading) return;
    const S = st();
    if (doc && !fade) { fade = doc.createElement('div'); fade.id = 'fade279'; doc.body.appendChild(fade); }
    fading = true; d.ui?.(true);
    if (fade) { fade.textContent = on ? '日が落ちるのを待つ……' : '焚き火のそばで眠る……'; fade.style.opacity = '1'; }
    d.sfx?.torchCrackle279?.(0.8);
    setTimeout(() => {
      changeTime(S, on);
      d.saveGame?.(on ? 'night279 night' : 'night279 morning');
      setTimeout(() => {
        if (fade) fade.style.opacity = '0';
        fading = false; d.ui?.(false);
        announceTime(S, on);
      }, C.wait.fade * 500);
    }, C.wait.fade * 500);
    d.log?.('night279 wait -> ' + (on ? 'night' : 'day'));
  }
  function changeTime(S, on) {
    S.night = on ? 1 : 0;
    if (on) S.nights++;
    Bz.done = false; if (Bz.state !== 'off') { setB('off'); if (beast) beast.visible = false; }
    d.setNight?.(on, true);
  }
  function announceTime(S, on) {
    if (on) d.banner?.('月夜', (S.torch || S.lantern ? 'U で灯す。' : '松明立てで松明を作れる。') + '大ムジナは森の西の斜面の巣穴のあたりに出る');
    else d.banner?.('朝', '夜が明けた');
  }
  let restEl = null, restOpen = null;
  function restMenu(name, doRest) {
    const offer = X && doc ? restOffer280(st(), 'rest') : '';
    if (!offer) return null;
    if (restOpen) { closeRest(); return true; }
    if (!restEl) {
      restEl = doc.createElement('div'); restEl.id = 'rest280';
      restEl.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(420px,90vw);padding:14px 16px 10px;background:rgba(10,12,18,.93);border:1px solid rgba(170,190,230,.4);border-radius:6px;color:#e6e9f0;font:13px/1.6 sans-serif;z-index:40;display:none';
      restEl.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-r]'); if (b) pickRest(b.getAttribute('data-r')); });
      doc.body.appendChild(restEl);
      addEventListener('keydown', (e) => {
        if (!restOpen || e.repeat) return;
        if (e.code === 'Escape' || e.code === 'KeyF') { e.preventDefault(); e.stopPropagation(); closeRest(); return; }
        if (e.code === 'Digit1' || e.code === 'Digit2') { e.preventDefault(); e.stopPropagation(); pickRest(e.code === 'Digit1' ? 'rest' : 'night'); }
      }, true);
    }
    const night = offer === 'morning';
    const row = (k, id, title, note) => `<div style="position:relative;padding:7px 84px 7px 10px;margin:6px 0;border-left:2px solid rgba(240,200,138,.6);background:rgba(240,200,138,.06)"><div style="font-weight:600;letter-spacing:.12em"><kbd style="border:1px solid rgba(220,226,240,.38);border-radius:2px;padding:0 4px">${k}</kbd> ${title}</div><div style="font-size:12px;color:#c4c9d6">${note}</div><button type="button" data-r="${id}" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);min-width:64px;font:inherit;font-size:12px;color:#f3ead8;background:rgba(240,200,138,.16);border:1px solid rgba(240,200,138,.7);border-radius:3px;padding:4px 8px;cursor:pointer">選ぶ</button></div>`;
    restEl.innerHTML = `<div style="font-family:'Yu Mincho','Noto Serif JP',serif;font-size:16px;letter-spacing:.3em;color:#f0c88a">休み処「${name}」</div>`
      + row(1, 'rest', '休む', '記録して体力を戻す。')
      + row(2, 'night', night ? '朝まで休む' : '夜まで休む', night ? '記録して、焚き火のそばで朝を待つ。' : '記録して、日が落ちるのを待つ。月夜の森には大ムジナが出る。')
      + '<div class="k227" style="margin-top:6px;font-size:11px;color:#aab4c8"><kbd>Esc</kbd> 閉じる</div>';
    restEl.style.display = 'block';
    restOpen = { doRest, night };
    d.ui?.(true);
    d.log?.('night280 rest menu ' + offer);
    return true;
  }
  function closeRest() { if (!restOpen) return; restOpen = null; if (restEl) restEl.style.display = 'none'; d.ui?.(false); }
  function pickRest(id) {
    const R = restOpen; if (!R) return;
    closeRest();
    if (id !== 'night') return R.doRest();
    R.doRest(() => {
      const S = st();
      changeTime(S, !R.night);
      announceTime(S, !R.night);
      d.log?.('night280 rest -> ' + (R.night ? 'morning' : 'night'));
    });
  }
  let hudEl = null, hudText = '';
  function hud() {
    if (!doc) return;
    const S = st();
    const show = (S.torch || S.lantern) && (S.night || S.lit) && !(d.quiet && d.quiet());
    if (!hudEl) { hudEl = doc.createElement('div'); hudEl.id = 'light279'; doc.body.appendChild(hudEl); }
    hudEl.style.display = show ? 'block' : 'none';
    if (!show) return;
    const lit = L.kind === 'torch' || L.kind === 'open';
    const name = S.use === 'lantern' ? '狢火の提灯' : '松明';
    const state = S.use === 'lantern' ? (S.lit ? '覆いを開けている' : '覆いを閉じている') : (S.lit && S.fuel > 0 ? '灯している' : S.fuel <= 0 ? '燃え尽きた' : '消している');
    const sec = Math.round(S.fuel * C.torch.burn);
    const bar = S.use === 'torch' ? `<div class="bar"><i style="width:${Math.round(S.fuel * 100)}%"></i></div><small>燃え残り ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</small>` : '';
    const t = `<b>${name}</b>　${state}<br><small>${lit ? '獣に遠くから見つかる' : '闇に紛れて近づける'}　<kbd>U</kbd></small>${bar}`;
    if (t !== hudText) { hudText = t; hudEl.innerHTML = t; }
  }
  const objF = { text: '', target: null, label: '' }, denV = new THREE.Vector3(BB.den[0], 0, BB.den[1]), benchV = new THREE.Vector3(benchAt.x, 0, benchAt.z);
  let objKey = '';
  function objective() {
    const S = st();
    if (!S.night || hunter.state === 'dead') return null;
    const b = Bz.state;
    let key;
    if (!S.torch && !S.lantern && H.z < fin(d.gateZ, 17)) key = 'make';
    else if (b === 'dead' || (b === 'off' && Bz.done)) key = 'done';
    else if (b === 'tellL') key = 'tellL';
    else if (b === 'under' || b === 'tellU' || b === 'dig') key = 'under';
    else if (b === 'rec' || b === 'urec' || b === 'crec') key = 'open';
    else if (Bz.noticed && b !== 'home' && b !== 'roam') key = 'fight';
    else key = 'find';
    if (key !== objKey) {
      objKey = key; objF.target = null; objF.label = '';
      if (key === 'make') { objF.text = '夜の狩り' + sm('焚き火のそばの松明立てで松明を作る'); objF.target = benchV; objF.label = '松明立て'; }
      else if (key === 'find') { objF.text = '大ムジナを探す' + sm('森の西の斜面の巣穴のあたり。灯せば見えるが遠くから気づかれる。消せば光る目と掘る音を頼りに近づける'); objF.target = denV; objF.label = '巣穴'; }
      else if (key === 'fight') objF.text = '大ムジナがこちらに気づいた' + sm('目が二度ひらめいてシャーと鳴いたら跳んでくる。横へかわし、着地の隙に溜め斬り');
      else if (key === 'tellL') objF.text = '跳んでくる！' + sm('横へかわせ');
      else if (key === 'under') objF.text = '土に潜った' + sm('足元の土がひび割れたら、その場から離れろ');
      else if (key === 'open') objF.text = '隙！' + sm('息を荒げている。今のうちに斬れ');
      else { objF.text = '大ムジナを仕留めた' + sm('素材を拾い、焚き火の松明立てで狢火の提灯を打たせる'); objF.target = benchV; objF.label = '松明立て'; }
    }
    return objF;
  }
  const canOpenBench = () => !fading && nearBench();
  const prompt = () => canOpenBench() ? `<kbd>F</kbd> 夜支度（松明・${waitLabel(st())}）` : '';
  function fCand() {
    const line = prompt();
    return line ? { x: benchAt.x, z: benchAt.z, prompt: line } : null;
  }
  function interact() { if (!canOpenBench()) return false; openBench(); return true; }
  let nowT = 0;
  function update(dt) {
    if (!(dt > 0)) return;
    dt = Math.min(dt, 0.1); nowT += dt;
    if (!hunter || !hunter.pos || !Number.isFinite(hunter.pos.x + hunter.pos.z)) return;
    if (!placed) lightFrame(dt, nowT);
    placed = false;
    beastFrame(dt, nowT);
    if (Y) Y.frame(dt, !!st().night);
    if (Z) Z.frame(dt);
    ambience(dt);
    hud();
  }
  let placed = false;
  function after(dt) { if (!(dt > 0) || !hunter || !hunter.pos) return; lightFrame(Math.min(dt, 0.1), nowT); placed = true; }
  function chain(b0) {
    if (!b0 || b0.__night279) return;
    b0.__night279 = true;
    const b = { swing: b0.swing, objective: b0.objective };
    b0.swing = (charge, reach, opt) => b.swing(charge, reach, opt) || swing(charge, reach);
    b0.objective = (l) => objective(l) || b.objective(l);
    if (Z && typeof b0.aim === 'function') { const aim0 = b0.aim; b0.aim = () => aim0() || Z.aim(); }
  }
  function load() {
    const S = st();
    Bz.done = false; setB('off'); if (beast) beast.visible = false;
    d.setNight?.(!!S.night, true);
  }
  const api = {
    update, after, chain, load, interact, fCand, prompt, toggleLight, waitNight, openBench, closeBench, pickRow,
    restMenu, pickRest, get restOpen() { return !!restOpen; }, n280: () => X, n282: () => Y, kill: () => { if (Bz.state !== 'off' && Bz.state !== 'dying' && Bz.state !== 'dead') { Bz.hp = 0; die(); } },
    restHint: () => { const o = X ? restOffer280(st(), 'rest') : ''; return o ? (o === 'night' ? '・夜まで休む' : '・朝まで休む') : ''; },
    night: () => !!st().night, get light() { return L; }, get beast() { return Bz; }, get model() { return beast; }, tally, Q, EYE, P,
    get pointLight() { return light; }, get benchOpen() { return benchOpen; }, act: () => act, mixer: () => mixer, bones: () => ({ head: headBone, hips: hipsBone }), benchAt,
  };
  if (typeof window !== 'undefined') window.__night279 = api;
  return api;
}
