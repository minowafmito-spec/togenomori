import * as THREE from 'three';
import { BOW277, clipFor277, limp277, stumble277 } from './bow277-data.js';
import { BOW278, clipFor278 } from './bow278-data.js';
import { heightAt } from './world.js';
import { hindSlope278 } from './hind-slope278.js';
const seatHind = typeof location === 'undefined' || !/[?&]hindSlope278=0\b/.test(location.search);
const hoofPlane = new THREE.Vector3();
const D = BOW277.deer, L = BOW277.limp;
const CHEST = ['hips', 'spine_02', 'chest', 'neck_01', 'neck1', 'neck2', 'head'];
export async function loadDeer277(loader, file = D.file) {
  try {
    const g = await loader.loadAsync('assets/models/' + file + '.glb');
    g.scene.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
    });
    const clips = {};
    for (const c of g.animations || []) clips[c.name] = c;
    if (!clips.walk || !clips.idle) return null;
    return { scene: g.scene, clips };
  } catch (e) { console.info('[deer277] not loaded: ' + (e && e.message)); return null; }
}
function cloneSkinned(src) {
  const out = src.clone(true);
  const a = [], b = [];
  src.traverse((o) => a.push(o)); out.traverse((o) => b.push(o));
  const map = new Map(); a.forEach((o, i) => map.set(o, b[i]));
  a.forEach((o, i) => {
    if (!o.isSkinnedMesh) return;
    const m = b[i], bones = o.skeleton.bones.map((x) => map.get(x));
    m.bind(new THREE.Skeleton(bones, o.skeleton.boneInverses), o.bindMatrix);
  });
  return out;
}
export function attachDeer277(c, tpl, sex = 'stag') {
  if (!tpl || !c || !c.root) return null;
  c.root.traverse((o) => { if (o.isMesh) o.visible = false; });
  const root = cloneSkinned(tpl.scene);
  root.name = 'Deer277';
  c.root.add(root);
  const mixer = new THREE.AnimationMixer(root), acts = {};
  for (const [n, clip] of Object.entries(tpl.clips)) {
    const a = mixer.clipAction(clip);
    if (n === 'death' || n === 'death2') { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    acts[n] = a;
  }
  const bones = {};
  root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const first = acts.graze ? 'graze' : 'idle';
  acts[first].play(); acts[first].time = Math.random() * acts[first].getClip().duration;
  const S = { root, mixer, acts, bones, cur: first, rate: 1, dead: false, deadT: 0, stS: -1, shown: true, sex, boundDur: acts.bound ? acts.bound.getClip().duration : 0.667 };
  c.skin277 = S;
  return S;
}
const _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _ax = new THREE.Vector3(), _w = new THREE.Vector3(), _p = new THREE.Vector3();
function turnBone(b, axis, ang) {
  if (!b || !b.parent) return;
  b.parent.getWorldQuaternion(_pq);
  _ax.copy(axis).applyQuaternion(_pq.invert()).normalize();
  b.quaternion.premultiply(_q.setFromAxisAngle(_ax, ang));
}
function play(S, name, rate, fade = D.fade) {
  const a = S.acts[name] || S.acts.idle;
  a.timeScale = rate;
  if (S.cur === name) return a;
  const prev = S.acts[S.cur];
  a.enabled = true; a.setEffectiveWeight(1);
  if (name === 'death' || name === 'death2') a.reset();
  a.play();
  if (prev && prev !== a) a.crossFadeFrom(prev, fade, false);
  S.cur = name;
  return a;
}
export function tickDeer277(c, dt) {
  const S = c.skin277;
  if (!S || !(dt > 0)) return;
  const v = Math.hypot(c.vx || 0, c.vz || 0);
  if (!c.alive) {
    const ft = Number.isFinite(c.fall277) ? c.fall277 : 99;
    if (ft < D.dieAt) play(S, 'run', Math.max(0.6, v / (D.runV * c.scale)));
    else { if (!S.dead) { S.dead = true; play(S, D.death, 1, 0.18); } }
  } else {
    S.dead = false;
    const k = BOW278.on ? clipFor278(c.state, v, c.scale, true, S.sex, c.K && c.K.boundPeriod, undefined, { bound: S.boundDur }) : clipFor277(c.state, v, c.scale, true);
    let rate = k.rate;
    const w = c.limp277;
    if (w && (k.name === 'walk' || k.name === 'run' || k.name === 'bound')) {
      const a = S.acts[k.name];
      const u = a ? a.time / a.getClip().duration : 0;
      rate *= limp277(u, w.side > 0 ? 0.5 : 0).rate;
    }
    play(S, k.name, rate);
  }
  S.mixer.update(dt);
  S.root.rotation.set(c.alive ? (c.slope || 0) : 0, 0, 0);
  S.root.position.set(0, 0, 0);
  const w = c.alive ? c.limp277 : null;
  if (seatHind && c.alive && !w && S.sex === 'hind' && !c.air && S.cur !== 'bound' && S.cur !== 'run') {
    const a = S.acts.graze, weight = a && a.isRunning() ? a.getEffectiveWeight() : 0;
    if (hindSlope278(c, heightAt, weight, weight ? a.time / a.getClip().duration : 0, hoofPlane)) {
      S.root.rotation.set(hoofPlane.x, 0, hoofPlane.z);
      S.root.position.y = hoofPlane.y;
    }
  }
  if (w) {
    const a = S.acts[S.cur], moving = v > D.walkAt;
    if (moving) {
      const u = a ? a.time / a.getClip().duration : 0, l = limp277(u, w.side > 0 ? 0.5 : 0);
      S.root.position.y = l.dy;
      S.root.rotation.z = l.roll * (w.side || 1);
    }
    const d = S.acts[D.death];
    if (d && w.stS >= 0) {
      if (S.stS < 0) { d.reset(); d.play(); d.paused = true; }
      S.stS = w.stS;
      d.enabled = true; d.time = Math.min(d.getClip().duration * 0.35, w.stS * 0.9); d.setEffectiveWeight(stumble277(w.stS));
      S.mixer.update(0);
    } else if (S.stS >= 0) { S.stS = -1; if (d && S.cur !== D.death) { d.stop(); } }
    S.root.updateMatrixWorld(true);
    _w.set(1, 0, 0).applyQuaternion(c.root.quaternion);
    turnBone(S.bones[(w.side > 0 ? 'rearLwrR' : 'rearLwrL')], _w, -L.bend * (moving ? 1 : 0.6));
    turnBone(S.bones.neck_01, _w, L.head);
    Q277.limpF++;
  }
}
export const Q277 = { limpF: 0 };
export function boneNear277(c, pos) {
  const S = c && c.skin277;
  if (!S) return null;
  let best = null, bd = Infinity;
  for (const n of CHEST) {
    const b = S.bones[n];
    if (!b) continue;
    b.getWorldPosition(_p);
    const d = _p.distanceToSquared(pos);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
