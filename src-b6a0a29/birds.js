import * as THREE from 'three';
import { part } from './assets.js';
import { heightAt } from './world.js';
const POOL = 14;
const LIFE = 6.5;
const FADE = 0.5;
const ROOST_COOLDOWN = 12;
export class Birds {
  constructor(assets, scene, trees) {
    this.trees = trees;
    this.flock = [];
    for (let i = 0; i < POOL; i++) {
      const root = part(assets, 'forest', 'Bird');
      root.visible = false;
      root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
      scene.add(root);
      this.flock.push({
        root, wl: root.getObjectByName('BirdWingL'), wr: root.getObjectByName('BirdWingR'),
        pos: new THREE.Vector3(), vel: new THREE.Vector3(), t: 0, phase: Math.random() * 6,
        size: 1, wing: 0, alive: false,
      });
    }
    this.clock = 0;
    this.roostReady = new Float64Array(trees.length);
    this.ambient = 10 + Math.random() * 10;
    this.last = { x: 0, z: 0 };
  }
  free() {
    for (const b of this.flock) if (!b.alive) return b;
    return null;
  }
  launch(x, y, z, vx, vy, vz) {
    const b = this.free();
    if (!b) return false;
    b.alive = true; b.t = 0; b.wing = 0;
    b.pos.set(x, y, z);
    b.vel.set(vx, vy, vz);
    b.cruise = vy > 0.5 ? 0.5 : 0.1;
    b.size = 1.25 + Math.random() * 0.4;
    b.root.scale.setScalar(b.size);
    b.root.visible = true;
    return true;
  }
  flush(x, z, range = 14, count = 5, view = null, dir = null) {
    let best = -1, bs = Infinity;
    const fl = dir ? Math.hypot(dir.x, dir.z) || 1 : 1;
    for (let i = 0; i < this.trees.length; i++) {
      if (this.roostReady[i] > this.clock) continue;
      const d = Math.hypot(this.trees[i].x - x, this.trees[i].z - z);
      if (d >= range) continue;
      let score = d;
      if (view && dir) {
        const vx = this.trees[i].x - view.x, vz = this.trees[i].z - view.z, vd = Math.hypot(vx, vz) || 1;
        const facing = (vx * dir.x + vz * dir.z) / (vd * fl);
        if (facing < 0.75 || vd < 8) score += 100;
      }
      if (score < bs) { bs = score; best = i; }
    }
    if (best < 0) return 0;
    const tr = this.trees[best];
    const away = Math.atan2(tr.x - x, tr.z - z) || Math.random() * Math.PI * 2;
    const base = heightAt(tr.x, tr.z);
    let n = 0;
    for (let i = 0; i < count; i++) {
      const a = away + (Math.random() - 0.5) * 2.2;
      const sp = 5 + Math.random() * 2.5;
      const ox = (Math.random() - 0.5) * 1.6, oz = (Math.random() - 0.5) * 1.6;
      if (this.launch(tr.x + ox, base + 2.6 + Math.random() * 1.0, tr.z + oz,
        Math.sin(a) * sp, 1 + Math.random(), Math.cos(a) * sp)) n++;
    }
    if (n) { this.roostReady[best] = this.clock + ROOST_COOLDOWN; this.last.x = tr.x; this.last.z = tr.z; }
    return n;
  }
  update(dt, view, dir) {
    this.clock += dt;
    this.ambient -= dt;
    if (this.ambient <= 0 && view && dir) {
      this.ambient = 18 + Math.random() * 22;
      const fl = Math.hypot(dir.x, dir.z) || 1, fx = dir.x / fl, fz = dir.z / fl;
      const ahead = 20 + Math.random() * 10, side = Math.random() < 0.5 ? -1 : 1;
      const cx = view.x + fx * ahead, cz = view.z + fz * ahead;
      const sx = -fz * side, sz = fx * side;
      this.launch(cx - sx * 22, heightAt(cx, cz) + 3.5 + Math.random() * 1.5, cz - sz * 22, sx * 7, 0, sz * 7);
    }
    for (const b of this.flock) {
      if (!b.alive) continue;
      b.t += dt;
      const burst = b.t < 1.1 && b.cruise > 0.3;
      b.vel.y += ((burst ? 1.4 : b.cruise) - b.vel.y) * (1 - Math.exp(-2 * dt));
      b.pos.addScaledVector(b.vel, dt);
      b.root.position.copy(b.pos);
      b.root.rotation.set(-Math.atan2(b.vel.y, Math.hypot(b.vel.x, b.vel.z)) * 0.6, Math.atan2(b.vel.x, b.vel.z), 0, 'YXZ');
      const rate = burst ? 26 : 13;
      const glide = !burst && Math.sin(b.t * 0.9 + b.phase) > 0.55;
      const target = glide ? 0.15 : Math.sin(b.t * rate + b.phase) * 0.95;
      b.wing += (target - b.wing) * (glide ? 1 - Math.exp(-10 * dt) : 1);
      if (b.wl) b.wl.rotation.z = -b.wing;
      if (b.wr) b.wr.rotation.z = b.wing;
      const left = LIFE - b.t;
      if (left < FADE) b.root.scale.setScalar(b.size * Math.max(0, left / FADE));
      if (left <= 0) { b.alive = false; b.root.visible = false; }
    }
  }
  get active() { let n = 0; for (const b of this.flock) if (b.alive) n++; return n; }
}
