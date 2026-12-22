import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { EASE345, loss345, part345 } from './set345.js';
import { FX229 } from './armor229-data.js';
import { WEAPONS, BEAST, swingDamage, hitstopFor, canCraft, rollOniDrops, ONI_ITEMS } from './rules.js';
import { SLASH, IMPACT, KILL, impactStop, dustRing } from './fx.js';
import { capsulePush, capsuleClear } from './beast.js';
import { heightAt } from './world.js';
import { airHold239 } from './move239.js';
import { free218Blocked } from './free218.js';
import { textureCap } from './settings.js';
import { ONI220, ONI_ICONS, hidden220 } from './oni220-data.js';
import { BOSS223, fight223, busy223, hudClaim223, hudRelease223, camPick223, graceState223, graceStart223, graceHolds223, signTick225, signHeld225 } from './boss223.js';
import { firstHuntHold232, setBear232 } from './ux232.js';
import { fx233Hit } from './fx233.js';
import { float234 } from './fx234.js';
import { REVISIT234 } from './revisit234-data.js';
import { staggerMul257 } from './revisit257-data.js';
import { REVISIT258, bladeMul258, stun258 } from './revisit258-data.js';
import { atHome299 } from './home299.js';
export { ONI220, ONI_ICONS, hidden220 };
const T = ONI220;
const TAU = Math.PI * 2;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = (cur, to, rate, dt) => cur + (to - cur) * (1 - Math.exp(-rate * dt));
const sstep = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
const rnd = (r) => r[0] + Math.random() * (r[1] - r[0]);
const finite = (...v) => v.every(Number.isFinite);
export const DEAD221 = {
  roll: 1.47, dy: -0.25, hp: 0.32, hy: -0.42,
  legs: [[-0.5, 0.12], [0.22, -0.24], [0.42, 0.1], [-0.3, -0.2]],
};
function capTex(t, cap) {
  const img = t && t.image;
  if (!img || !img.width || !img.height || Math.max(img.width, img.height) <= cap || typeof document === 'undefined') return;
  const s = cap / Math.max(img.width, img.height), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
  t.image = c; t.needsUpdate = true;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let seed220 = 7;
const srnd = () => ((seed220 = (seed220 * 1664525 + 1013904223) >>> 0) / 4294967296);
function drawPrints(g, w, h) {
  g.clearRect(0, 0, w, h);
  const one = (cx, long) => {
    const pad = (x, y, rx, ry, a) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
      gr.addColorStop(0, 'rgba(14,9,6,0.96)'); gr.addColorStop(0.75, 'rgba(24,17,11,0.88)'); gr.addColorStop(1, 'rgba(40,30,20,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill();
    };
    if (long) { pad(cx, h * 0.66, w * 0.15, h * 0.26, 0); pad(cx - w * 0.02, h * 0.5, w * 0.17, h * 0.12, 0); }
    else { pad(cx, h * 0.6, w * 0.19, h * 0.15, 0); }
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) / 2, tx = cx + u * w * 0.16, ty = h * (long ? 0.3 : 0.36) - (1 - Math.abs(u)) * h * 0.05;
      pad(tx, ty, w * 0.045, h * 0.05, u * 0.3);
      g.strokeStyle = 'rgba(15,10,6,0.85)'; g.lineWidth = w * 0.012;
      g.beginPath(); g.moveTo(tx + u * w * 0.01, ty - h * 0.05); g.lineTo(tx + u * w * 0.03, ty - h * 0.13); g.stroke();
    }
    g.strokeStyle = 'rgba(120,96,70,0.35)'; g.lineWidth = w * 0.02;
    g.beginPath(); g.ellipse(cx, h * 0.55, w * 0.22, h * 0.36, 0, 0, TAU); g.stroke();
  };
  one(w * 0.25, false); one(w * 0.75, true);
}
function clawSet() {
  const n = 3 + Math.floor(srnd() * 3);
  return { n, slant: -0.24 + srnd() * 0.36, top: 0.04 + srnd() * 0.16, len: 0.5 + srnd() * 0.42, depth: 0.7 + srnd() * 0.6, gap: 0.13 + srnd() * 0.07, bow: (srnd() - 0.3) * 0.09, wipe: srnd() };
}
function drawClaws(g, w, h, P = clawSet()) {
  g.clearRect(0, 0, w, h);
  const x00 = 0.5 - (P.n - 1) * P.gap / 2 + (P.slant < 0 ? 0.08 : -0.04);
  for (let i = 0; i < P.n; i++) {
    const edge = Math.abs(i - (P.n - 1) / 2) / Math.max(1, (P.n - 1) / 2);
    const dep = P.depth * (0.75 + srnd() * 0.5) * (1 - edge * 0.35);
    const yA = P.top + edge * 0.06 + srnd() * 0.07, yB = Math.min(0.97, yA + P.len * (0.7 + srnd() * 0.3) * (1 - edge * 0.25));
    const x0 = w * (x00 + i * P.gap * (0.85 + srnd() * 0.3)), y0 = h * yA;
    const x1 = x0 + w * P.slant * (yB - yA) * 1.3 + w * (srnd() - 0.5) * 0.03, y1 = h * yB;
    const mx = (x0 + x1) / 2 + w * (P.bow + (srnd() - 0.5) * 0.03), my = (y0 + y1) / 2;
    const skip = P.wipe > 0.6 && i === 1 ? [0.42 + srnd() * 0.1, 0.56 + srnd() * 0.1] : null;
    const seg = (t0, t1) => {
      const q = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
      const ax = q(t0, x0, mx, x1), ay = q(t0, y0, my, y1), bx = q(t1, x0, mx, x1), by = q(t1, y0, my, y1);
      const cx = (1 - t0) * ((1 - t1) * x0 + t1 * mx) + t0 * ((1 - t1) * mx + t1 * x1), cy = (1 - t0) * ((1 - t1) * y0 + t1 * my) + t0 * ((1 - t1) * my + t1 * y1);
      g.lineCap = 'round';
      g.strokeStyle = `rgba(30,21,13,${(0.6 + 0.25 * dep).toFixed(2)})`; g.lineWidth = w * 0.05 * (0.7 + 0.5 * dep);
      g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, bx, by); g.stroke();
      g.strokeStyle = `rgba(${Math.round(160 + 30 * dep)},${Math.round(132 + 26 * dep)},${Math.round(96 + 20 * dep)},0.92)`; g.lineWidth = w * 0.028 * (0.6 + 0.6 * dep);
      g.beginPath(); g.moveTo(ax, ay + h * 0.015); g.quadraticCurveTo(cx, cy, bx, by - h * 0.015); g.stroke();
      if (dep > 0.8) {
        g.strokeStyle = 'rgba(96,72,46,0.8)'; g.lineWidth = w * 0.01;
        g.beginPath(); g.moveTo(ax + w * 0.006, ay + h * 0.04); g.quadraticCurveTo(cx + w * 0.006, cy, bx + w * 0.006, by - h * 0.04); g.stroke();
      }
    };
    if (skip) { seg(0, skip[0]); seg(skip[1], 1); } else seg(0, 1);
    g.strokeStyle = 'rgba(190,160,112,0.8)'; g.lineWidth = w * 0.009;
    const ns = 1 + Math.round(dep * 2);
    for (let k = 0; k < ns; k++) { const o = (k - (ns - 1) / 2) * w * 0.02; g.beginPath(); g.moveTo(x1 + o, y1 - h * 0.02); g.lineTo(x1 + o * 1.6 + w * (srnd() - 0.5) * 0.02, y1 + h * (0.025 + srnd() * 0.03)); g.stroke(); }
    g.fillStyle = 'rgba(24,17,11,0.7)';
    g.beginPath(); g.ellipse(x0, y0 - h * 0.005, w * 0.03 * dep, h * 0.012, 0.4, 0, TAU); g.fill();
  }
}
function drawGore(g, w, h) {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.48);
  gr.addColorStop(0, 'rgba(96,10,8,0.98)'); gr.addColorStop(0.65, 'rgba(110,18,12,0.92)'); gr.addColorStop(1, 'rgba(70,20,14,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.47, h * 0.4, 0, 0, TAU); g.fill();
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const x = w * (0.22 + i * 0.11);
    g.strokeStyle = 'rgba(196,160,140,0.85)'; g.lineWidth = w * 0.018;
    g.beginPath(); g.moveTo(x, h * 0.24); g.quadraticCurveTo(x + w * 0.05, h * 0.5, x - w * 0.01, h * 0.76); g.stroke();
    g.strokeStyle = 'rgba(120,40,30,0.7)'; g.lineWidth = w * 0.01;
    g.beginPath(); g.moveTo(x + w * 0.02, h * 0.26); g.quadraticCurveTo(x + w * 0.07, h * 0.5, x + w * 0.01, h * 0.74); g.stroke();
  }
}
function drawStain(g, w, h) {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) {
    const x = w * (0.2 + srnd() * 0.6), y = h * (0.2 + srnd() * 0.6), r = w * (0.08 + srnd() * 0.16);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(58,10,8,0.82)'); gr.addColorStop(1, 'rgba(50,16,10,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  g.strokeStyle = 'rgba(120,84,56,0.75)'; g.lineWidth = 1.5;
  for (let i = 0; i < 40; i++) { const x = w * srnd(), y = h * srnd(), a = srnd() * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
}
function drawRing(g, w, h) {
  g.clearRect(0, 0, w, h);
  const gr = g.createRadialGradient(w / 2, h / 2, w * 0.36, w / 2, h / 2, w * 0.5);
  gr.addColorStop(0, 'rgba(120,96,70,0)'); gr.addColorStop(0.55, 'rgba(150,118,84,0.75)'); gr.addColorStop(0.8, 'rgba(110,84,58,0.55)'); gr.addColorStop(1, 'rgba(110,84,58,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const gi = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.4);
  gi.addColorStop(0, 'rgba(90,70,50,0.18)'); gi.addColorStop(1, 'rgba(90,70,50,0.05)');
  g.fillStyle = gi; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, TAU); g.fill();
}
function drawCrack(g, w, h) {
  g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2;
  const gc = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.2);
  gc.addColorStop(0, 'rgba(30,22,14,0.85)'); gc.addColorStop(0.6, 'rgba(48,36,24,0.6)'); gc.addColorStop(1, 'rgba(60,46,30,0)');
  g.fillStyle = gc; g.beginPath(); g.arc(cx, cy, w * 0.2, 0, TAU); g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const arm = (a0, len, wd, depth) => {
    let x = cx + Math.cos(a0) * w * 0.05, y = cy + Math.sin(a0) * w * 0.05, a = a0;
    const pts = [[x, y]];
    const n = 5 + Math.floor(srnd() * 4);
    for (let i = 0; i < n; i++) {
      a += (srnd() - 0.5) * 0.7;
      const s = len / n;
      x += Math.cos(a) * s; y += Math.sin(a) * s;
      pts.push([x, y]);
      if (depth < 1 && srnd() < 0.35) arm(a + (srnd() < 0.5 ? -1 : 1) * (0.5 + srnd() * 0.6), len * (0.25 + srnd() * 0.25), wd * 0.5, depth + 1);
    }
    for (const [col, lw] of [['rgba(150,124,92,0.55)', wd * 1.9], ['rgba(12,8,5,0.92)', wd]]) {
      g.strokeStyle = col;
      for (let i = 1; i < pts.length; i++) {
        g.lineWidth = lw * (1 - (i / pts.length) * 0.75);
        g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
      }
    }
  };
  const N = 9;
  for (let i = 0; i < N; i++) arm((i / N) * TAU + srnd() * 0.5, w * (0.26 + srnd() * 0.2), w * (0.02 + srnd() * 0.014), 0);
  for (let i = 0; i < 70; i++) {
    const a = srnd() * TAU, r = w * (0.12 + Math.pow(srnd(), 0.7) * 0.34), s = w * (0.004 + srnd() * 0.012);
    g.fillStyle = srnd() < 0.5 ? 'rgba(40,30,20,0.85)' : 'rgba(120,98,70,0.75)';
    g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, 0, TAU); g.fill();
  }
}
function drawDustWall(g, w, h) {
  g.clearRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = srnd() * w, y = h * (0.35 + srnd() * 0.65), r = h * (0.12 + srnd() * 0.22);
    for (const ox of [0, -w, w]) {
      const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, r);
      gr.addColorStop(0, 'rgba(184,158,120,0.5)'); gr.addColorStop(0.6, 'rgba(176,150,112,0.22)'); gr.addColorStop(1, 'rgba(176,150,112,0)');
      g.fillStyle = gr; g.fillRect(x + ox - r, y - r, r * 2, r * 2);
    }
  }
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(0.3, 'rgba(0,0,0,0.7)'); fade.addColorStop(0.8, 'rgba(0,0,0,1)'); fade.addColorStop(1, 'rgba(0,0,0,0.4)');
  g.fillStyle = fade; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
}
export async function createOni220(d) {
  if (!T.on || !d || !d.scene) return null;
  const { G, cam, camera, hunter, beast, sfx, particles, LAYOUT, $ } = d;
  const loader = new GLTFLoader();
  let g;
  try { g = await loader.loadAsync('assets/models/oni220.glb'); } catch (e) { console.warn('[oni220] model not loaded: ' + (e && e.message)); return null; }
  let deerG = null;
  try { deerG = await loader.loadAsync('assets/models/deer.glb'); } catch { deerG = null; }
  const cap = textureCap();
  g.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    for (const m of [o.material].flat()) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (m[k]) { m[k].anisotropy = 8; capTex(m[k], cap); }
  });
  const model = g.scene.getObjectByName('Onikuma') || g.scene;
  const root = new THREE.Group();
  root.name = 'Oni220';
  model.position.set(0, 0, 0); model.rotation.set(0, 0, 0); model.scale.setScalar(T.scale);
  root.add(model);
  const node = (n) => model.getObjectByName(n);
  const N = { Body: node('Body'), Head: node('Head'), Jaw: node('Jaw') };
  if (!N.Body || !N.Head) { console.warn('[oni220] the model has no Body / Head'); return null; }
  const restOf = (o) => (o ? { x: o.position.x, y: o.position.y, z: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z } : null);
  const RB = restOf(N.Body), RH = restOf(N.Head), RJ = restOf(N.Jaw);
  const LEGS = [];
  for (const [name, fore, side, walk, gallop] of [['LegFL', true, -1, 0.25, 0], ['LegFR', true, 1, 0.75, 0.12], ['LegBL', false, -1, 0, 0.62], ['LegBR', false, 1, 0.5, 0.5]]) {
    const o = node(name);
    if (o) LEGS.push({ o, fore, side, walk, gallop, r: restOf(o), a: 0, lift: 0 });
  }
  const LEG_L = 0.3;
  const HIP = { y: -0.32, z: -0.4 };
  d.scene.add(root);
  const R = T.roam;
  const st = {
    x: R.pts[R.start][0], z: R.pts[R.start][1], y: 0, facing: Math.PI * 0.8, speed: 0, mode: 'roam', s: 'idle', t: 0, wait: 2,
    hp: T.hp, maxHp: T.hp, rage: false, poise: 0, cd: 1, last: '', last2: '', wp: R.start, stuckT: 0, ignoreT: 0, gruntT: 5,
    leaveT: 0, watchOut: 0, aim: 0, ax: 0, az: 0, hitDone: false, whiff: true, combo: 0, runD: 0, pinX: 0, pinZ: 0, bit: 0,
    caught: false, killT: -99, clock: 0, campDone: true, died: false, avoidT: 0, flinch: 0, fdx: 0, fdz: 0, phase: 0,
    shownName: false, beat: 0, beatAt: -99, beatAcc: 0, deadT: 0, dropped: false, signT: 0, side: 1, footT: 0, ringK: 0,
    hold: false, busy: false, fell: false, wasDown: false, grace: graceState223(),
  };
  const alive = () => st.mode !== 'dead';
  const tally = { fights: 0, fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, avoided: 0, escapes: 0, staggers: 0, treeHits: 0, kills: [], tells: {}, hitsBy: {}, giveUps: 0, deaths: 0, signs: {}, last: null, unavoidable: 0 };
  const killBase = { fightT: 0, hits: 0, dmg: 0, taken: 0, hitsTaken: 0, avoided: 0, escapes: 0, staggers: 0, treeHits: 0 };
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), contact = new THREE.Vector3(), sweep = new THREE.Vector3(), fromV = new THREE.Vector3();
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3();
  const pos = new THREE.Vector3(), aimP = new THREE.Vector3(), lockP = new THREE.Vector3(), scrP = new THREE.Vector3();
  const capsule = { ax: 0, az: 0, bx: 0, bz: 0, r: T.body.capR };
  const sepOpt = { maxStep: 0.2 };
  const lensCap = { opt: { lateral: true, side: 1 }, pushes: 0 };
  const critP = { x: 0, z: 0 };
  const SPH = [
    { part: 'head', head: true, n: 'Head', l: [0.03, 0.0, 0.17], r: 0.5, c: new THREE.Vector3() },
    { part: 'chest', n: 'Body', l: [0, 0.03, 0.33], r: 0.85, c: new THREE.Vector3() },
    { part: 'body', n: 'Body', l: [0, 0.06, -0.02], r: 0.95, c: new THREE.Vector3() },
    { part: 'rump', n: 'Body', l: [0, 0.0, -0.4], r: 0.85, c: new THREE.Vector3() },
  ];
  const BURST = { dust: { speed: 2.2, up: 0.8, spread: 0.6, size: 1.3 }, grit: { speed: 3, up: 2, spread: 0.6 }, paw: { speed: 1.2, up: 0.5, spread: 0.5, size: 0.9 },
    hair: { speed: 2.6, up: 2.2, spread: 0.6, dir: null }, blood: { speed: 4.5, up: 2.2, spread: 0.45, dir: null }, mist: { speed: 1, up: 0.4, spread: 0.4, size: 0.7 }, fleck: { speed: 2.5, up: 2.2, spread: 0.5 },
    bark: { speed: 4, up: 2.5, spread: 0.7 }, hurt: { speed: 3, up: 2, spread: 1 } };
  const hdist = () => Math.hypot(hunter.pos.x - st.x, hunter.pos.z - st.z);
  const hang = () => Math.atan2(hunter.pos.x - st.x, hunter.pos.z - st.z);
  const fwdX = () => Math.sin(st.facing), fwdZ = () => Math.cos(st.facing);
  const set = (s) => { st.s = s; st.t = 0; };
  const say = (text, y = 3.4, cls = '') => d.addFloat(text, tmp.set(st.x, st.y + y, st.z), cls);
  const snd = () => sfx.at(st.x, st.z);
  const rageK = () => (st.rage ? T.fight.rageTell : 1);
  let grid = null, gridN = -1, gridMax = 0;
  const CELL = 4;
  const key = (ix, iz) => (ix + 512) * 4096 + (iz + 512);
  function buildGrid() {
    const cols = d.colliders || [];
    grid = new Map(); gridN = cols.length; gridMax = 0;
    for (const c of cols) {
      if (!c || !finite(c.x, c.z, c.r) || c.r < 0.08 || c.r > 8) continue;
      if (c.r > gridMax) gridMax = c.r;
      const x0 = Math.floor((c.x - c.r) / CELL), x1 = Math.floor((c.x + c.r) / CELL), z0 = Math.floor((c.z - c.r) / CELL), z1 = Math.floor((c.z + c.r) / CELL);
      for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) { const k = key(ix, iz); let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push(c); }
    }
  }
  function blockedAt(x, z, r) {
    if (!grid || gridN !== (d.colliders || []).length) buildGrid();
    const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL);
    for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
      const a = grid.get(key(ix, iz));
      if (!a) continue;
      for (let i = 0; i < a.length; i++) { const c = a[i], m = c.r + r, dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < m * m) return c; }
    }
    return null;
  }
  function offGround(x, z) {
    if (z < R.minZ || z > R.maxZ || Math.abs(x) > R.maxAbsX) return true;
    for (const [ax, az, ar] of R.avoid) if (st.mode !== 'fight' && (x - ax) * (x - ax) + (z - az) * (z - az) < ar * ar) return true;
    return false;
  }
  let lastCol = null;
  function stepTo(nx, nz) {
    lastCol = null;
    if (!finite(nx, nz)) return false;
    if (offGround(nx, nz) && !offGround(st.x, st.z)) return false;
    if (free218Blocked(st.x, st.z, nx, nz, heightAt)) return false;
    const rad = T.body.rad;
    let c = blockedAt(nx, nz, rad);
    if (c) {
      lastCol = c;
      let dx = nx - c.x, dz = nz - c.z, l = Math.hypot(dx, dz);
      if (!(l > 1e-4)) return false;
      nx = c.x + dx / l * (c.r + rad + 0.01); nz = c.z + dz / l * (c.r + rad + 0.01);
      if (Math.hypot(nx - st.x, nz - st.z) > 0.6 || blockedAt(nx, nz, rad - 0.05) || free218Blocked(st.x, st.z, nx, nz, heightAt)) return false;
    }
    st.x = nx; st.z = nz;
    return true;
  }
  function steer(want, look) {
    const rad = T.body.rad * 0.9;
    const ok = (a) => { const px = st.x + Math.sin(a) * look, pz = st.z + Math.cos(a) * look; return !blockedAt(px, pz, rad) && !offGround(px, pz) && !free218Blocked(st.x, st.z, px, pz, heightAt); };
    if (ok(want)) return want;
    for (const k of [0.5, 1.0, 1.5, 2.1]) {
      if (ok(want + k * st.side)) return want + k * st.side;
      if (ok(want - k * st.side)) { st.side = -st.side; return want + k * st.side; }
    }
    return want;
  }
  function turnTo(a, rate, dt) { const e = wrap(a - st.facing), m = rate * dt; st.facing = wrap(st.facing + clamp(e, -m, m)); return Math.abs(e); }
  function walk(want, speed, turn, dt) {
    const h = steer(want, 2.6);
    const e = turnTo(h, turn, dt);
    const sp = speed * clamp(1.25 - e, 0.15, 1);
    st.speed = ease(st.speed, sp, 4, dt);
    const ox = st.x, oz = st.z;
    if (!stepTo(st.x + Math.sin(st.facing) * st.speed * dt, st.z + Math.cos(st.facing) * st.speed * dt)) st.speed *= 0.5;
    const moved = Math.hypot(st.x - ox, st.z - oz);
    st.stuckT = moved < st.speed * dt * 0.3 && speed > 0.3 ? st.stuckT + dt : Math.max(0, st.stuckT - dt);
  }
  function halt(dt) { st.speed = ease(st.speed, 0, 6, dt); if (st.speed > 0.05) stepTo(st.x + Math.sin(st.facing) * st.speed * dt, st.z + Math.cos(st.facing) * st.speed * dt); }
  function strike(dmg, heavy, kind) {
    if (hunter.state === 'dead') return false;
    fromV.set(st.x, hunter.pos.y, st.z);
    const hp0 = hunter.hp;
    if (!hunter.hurt(dmg, fromV, heavy)) { tally.avoided++; d.log(`oni220 ${kind} avoided (${hunter.state})`); return false; }
    const dealt = Math.max(0, Math.round(hp0 - hunter.hp));
    feltHit(dealt, heavy, kind);
    return true;
  }
  function feltHit(dealt, heavy, kind) {
    sfx.chargeStop?.(); sfx.hurt();
    G.hitstop = 0.09; G.hitShake = 0.001;
    cam.trauma = Math.min(1, cam.trauma + (heavy ? 0.8 : 0.5));
    const v = $('vignette'); if (v) v.style.opacity = 1;
    d.addFloat('-' + dealt, tmp.copy(hunter.pos).setY(hunter.pos.y + 2), 'ouch');
    particles.burst('dust', tmp.copy(hunter.pos).setY(hunter.pos.y + 0.4), 10, BURST.hurt);
    if (heavy && hunter.knock && hunter.state !== 'charge') { hunter.knock.multiplyScalar(1.2); d.shock?.spawn(tmp.set(hunter.pos.x, heightAt(hunter.pos.x, hunter.pos.z) + 0.15, hunter.pos.z), 1, 0x9a9488); }
    tally.taken += dealt; tally.hitsTaken++; tally.hitsBy[kind] = (tally.hitsBy[kind] || 0) + 1;
    st.whiff = false;
    d.log(`oni220 ${kind} hit the hunter ${dealt} hp=${hunter.hp}`);
  }
  function inArc(range, arc, fwd = 0) {
    const px = st.x + fwdX() * fwd, pz = st.z + fwdZ() * fwd, dx = hunter.pos.x - px, dz = hunter.pos.z - pz;
    const dd = Math.hypot(dx, dz);
    if (dd > range) return false;
    return dd < 0.8 || Math.abs(wrap(Math.atan2(dx, dz) - st.facing)) < arc;
  }
  const LANE = [0.5, 1.2, 2.6];
  function tell(kind) { tally.tells[kind] = (tally.tells[kind] || 0) + 1; }
  function choose() {
    const dd = hdist(), a = Math.abs(wrap(hang() - st.facing));
    const w = { swipe: 0, slam: 0, charge: 0 };
    if (dd < 3.9) { w.swipe = 0.55; w.slam = 0.3; }
    else if (dd < 8) { w.slam = 0.5; w.charge = dd > 6 ? 0.25 : 0; w.swipe = dd < 5 ? 0.25 : 0; }
    else { w.charge = 0.7; w.slam = dd < 11 ? 0.15 : 0; }
    if (a > 0.9 && dd < 7) return false;
    if (w.charge > 0) {
      const ha = hang(), rad = T.body.rad * 0.9;
      for (const k of LANE) {
        const px = st.x + Math.sin(ha) * k, pz = st.z + Math.cos(ha) * k;
        if (blockedAt(px, pz, rad) || free218Blocked(st.x, st.z, px, pz, heightAt)) { w.slam += w.charge * 0.5; w.charge = 0; break; }
      }
    }
    for (const k of Object.keys(w)) { if (k === st.last) w[k] *= 0.45; if (k === st.last && k === st.last2) w[k] = 0; }
    let sum = 0; for (const k in w) sum += w[k];
    if (!(sum > 0)) return false;
    let r = Math.random() * sum, pick = 'swipe';
    for (const k in w) { r -= w[k]; if (r <= 0) { pick = k; break; } }
    st.last2 = st.last; st.last = pick;
    if (pick === 'swipe') { set('swipeTell'); st.combo = 0; st.whiff = true; st.side = Math.random() < 0.5 ? 1 : -1; snd().growl?.(0.8, 1.3); tell('swipe'); }
    else if (pick === 'slam') { set('rearTell'); st.ringK = 0; tell('slam'); }
    else { set('chargeTell'); st.footT = 0; tell('charge'); snd().critHuff218?.(1.3, true); }
    return true;
  }
  function recover(s, len) { set(s); st.wait = len; }
  function nextCd() { st.cd = rnd(T.fight.cd) * (st.rage ? 0.7 : 1); }
  function engage(why) {
    if (st.mode === 'fight' || !alive()) return;
    st.mode = 'fight'; set('stalk'); st.cd = 0.8; st.leaveT = 0; tally.fights++;
    if (!st.shownName) { st.shownName = true; d.banner(T.name, why === 'struck' ? '肩に古い矢を残した巨熊が、怒って向き直る' : '肩に古い矢を残した巨熊が牙をむく', 2.4); }
    st.beat = T.fight.beat; st.beatAt = st.clock; st.beatAcc = cam.turnAcc || 0;
    d.log('oni220 engages (' + why + ') hp ' + Math.round(st.hp));
  }
  function leave(why) {
    if (st.mode !== 'fight' && st.mode !== 'warn' && st.mode !== 'watch') return;
    releaseHunter();
    st.mode = 'roam'; set('walk'); st.ignoreT = R.walk > 0 ? T.sense.ignore : 0; st.wp = nearestWp();
    if (why === 'giveup') { tally.giveUps++; say('鬼熊は森の奥へ去った', 3.2); }
    if (why === 'dead') st.fell = true;
    d.log('oni220 leaves (' + why + '), hp kept ' + Math.round(st.hp));
  }
  function nearestWp() {
    let b = 0, bd = 1e9;
    R.pts.forEach(([x, z], i) => { const dd = Math.hypot(x - st.x, z - st.z); if (dd < bd) { bd = dd; b = i; } });
    return b;
  }
  function releaseHunter() { st.caught = false; }
  function think(dt) {
    const F = T.fight, dd = hdist(), ha = hang(), dead = hunter.state === 'dead';
    st.t += dt;
    if (st.mode === 'dead') { st.speed = ease(st.speed, 0, 5, dt); return; }
    if (st.mode === 'roam') {
      st.ignoreT -= dt;
      const S = T.sense;
      if (!dead && !st.hold && st.ignoreT <= 0 && (dd < S.any || (dd < S.front && Math.abs(wrap(ha - st.facing)) < S.cone))) { st.mode = 'warn'; set('warn'); tell('warn'); snd().critHuff218?.(1.4, true); d.log('oni220 notices the hunter at ' + dd.toFixed(1)); return; }
      st.gruntT -= dt;
      if (st.gruntT <= 0) { st.gruntT = rnd(R.grunt); if (dd < R.gruntR) snd().critHuff218?.(0.55, false); }
      if (st.s === 'idle' || st.s === 'sniff') {
        halt(dt);
        if (st.t > st.wait) {
          const drift = Math.random() < R.drift && st.wp !== -1;
          if (drift) st.wp = -1;
          else { let n = st.wp; for (let k = 0; k < 6 && (n === st.wp || n < 0); k++) n = Math.floor(Math.random() * R.pts.length); st.wp = n; }
          set('walk');
        }
      } else {
        const [tx, tz] = st.wp < 0 ? R.driftPt : R.pts[st.wp];
        const dx = tx - st.x, dz = tz - st.z, l = Math.hypot(dx, dz);
        if (l < 1.6 || st.t > 60 || st.stuckT > 2.5) {
          st.stuckT = 0;
          if (st.t > 60 || l >= 1.6) st.wp = nearestWp();
          st.wait = st.wp < 0 ? rnd(R.driftWait) : rnd(R.idle);
          set(Math.random() < R.sniff ? 'sniff' : 'idle');
        } else walk(Math.atan2(dx, dz), R.walk, R.turn, dt);
      }
      return;
    }
    if (st.mode === 'warn') {
      halt(dt); turnTo(ha, 1.8, dt);
      if (st.t > 0.65 && st.t - dt <= 0.65) { snd().stomp?.(1); particles.burst('dust', tmp.set(st.x + fwdX() * 1.3, st.y + 0.1, st.z + fwdZ() * 1.3), 6, BURST.paw); if (dd < 12) cam.trauma = Math.min(1, cam.trauma + 0.12); }
      if (st.t > 1.3 && st.t - dt <= 1.3) { snd().roar180?.(1.3); cam.fovPunch = Math.max(cam.fovPunch || 0, 1.5); if (dd < 20) cam.trauma = Math.max(cam.trauma, 0.25); }
      if (dead) { leave('dead'); return; }
      if (st.busy) { leave('busy'); return; }
      if (st.t > T.warn.len) { if (dd < T.warn.engageR) engage('warn'); else { st.mode = 'watch'; set('watch'); st.watchOut = 0; } }
      return;
    }
    if (st.mode === 'watch') {
      turnTo(ha, 1.4, dt);
      if (dd > 18) walk(ha, 0.9, 1.4, dt); else halt(dt);
      st.watchOut = dd > T.warn.watchOut ? st.watchOut + dt : 0;
      if (dead || st.busy || st.watchOut > T.warn.watchT) leave('watch');
      else if (dd < T.warn.engageWatch) engage('near');
      return;
    }
    if (dead) { leave('dead'); return; }
    st.leaveT = dd > F.leaveR ? st.leaveT + dt : 0;
    if (st.leaveT > F.leaveT && !st.caught) { leave('giveup'); return; }
    if (!st.rage && st.hp <= st.maxHp * T.rageAt && (st.s === 'stalk' || /Rec$|^stagger$/.test(st.s))) {
      st.rage = true; set('rage'); tell('rage');
      snd().rageRoar?.(1.8, 0.62);
      dustRing(particles, d.shock, tmp.set(st.x, st.y, st.z), { size: 1.3, n: 18, speed: 4.5 });
      if (dd < 20) { cam.trauma = Math.min(1, cam.trauma + 0.45); cam.fovPunch = Math.max(cam.fovPunch || 0, 2.5); }
      say('鬼熊が猛り狂った', 3.8, 'head');
      d.log('oni220 enraged at hp ' + Math.round(st.hp));
      return;
    }
    const S = st.s, t = st.t;
    const spd = st.rage ? F.rageSpeed : 1;
    switch (S) {
      case 'stalk': {
        st.cd -= dt;
        const want = dd > 7 ? F.trot * spd : dd > F.near ? F.walk * spd : 0;
        if (want > 0) walk(ha, want, F.turn, dt); else { halt(dt); turnTo(ha, F.turn, dt); }
        if (st.cd <= 0 && !choose()) st.cd = 0.25;
        break;
      }
      case 'swipeTell': {
        halt(dt); turnTo(ha, F.turn * 1.2, dt);
        if (t >= T.swipe.tell * rageK()) { set('swipe'); st.hitDone = false; st.side = -st.side; snd().whoosh180?.(1.2); }
        break;
      }
      case 'swipe': {
        const W = T.swipe, i = st.combo, len = W.len[i];
        if (t < len * 0.4) turnTo(ha, F.turn * 0.6, dt);
        const k = W.step[i] / len;
        stepTo(st.x + fwdX() * k * dt, st.z + fwdZ() * k * dt);
        if (!st.hitDone && t >= W.hitAt[i]) {
          st.hitDone = true;
          if (inArc(W.range, W.arc)) strike(W.dmg[i], i === 2, 'swipe' + (i + 1));
          if (i === 2) { snd().slam180?.(0.8); particles.burst('dust', tmp.set(st.x + fwdX() * 2.2, st.y + 0.1, st.z + fwdZ() * 2.2), 8, BURST.dust); }
        }
        if (t >= len) {
          const more = i === 0 || (i === 1 && st.rage);
          if (more) { st.combo++; set('swipe'); st.hitDone = false; st.side = -st.side; snd().whoosh180?.(i === 1 ? 1.5 : 1.2); if (i === 1) snd().roar?.(0.5, 0.7); }
          else if (st.whiff && dd < T.grab.front && Math.abs(wrap(ha - st.facing)) < T.grab.cone && hunter.state !== 'dead') { set('grabTell'); tell('grab'); snd().growl?.(0.6, 1.6); }
          else recover('swipeRec', W.rec);
        }
        break;
      }
      case 'grabTell': {
        halt(dt); turnTo(ha, F.turn, dt);
        if (t >= (st.rage ? T.grab.rageTell : T.grab.tell)) { set('grab'); snd().roar?.(0.45, 0.8); }
        break;
      }
      case 'grab': {
        const G2 = T.grab, k = G2.step / G2.lunge;
        stepTo(st.x + fwdX() * k * dt, st.z + fwdZ() * k * dt);
        if (!st.caught && inArc(G2.reach, 0.9, 1.0) && hunter.state !== 'dead' && hunter.state !== 'down' && !(hunter.invuln > 0) && !(hunter.state === 'dodge' && hunter.t > 0.03 && hunter.t < 0.36 + FX229.dodge + EASE345.dodge)) {
          st.caught = true; st.bit = 0; set('maul'); tally.tells.caught = (tally.tells.caught || 0) + 1;
          snd().tackle?.(); cam.trauma = Math.min(1, cam.trauma + 0.4);
          d.addFloat('回避で振りほどけ！', tmp.copy(hunter.pos).setY(hunter.pos.y + 2.4), 'head');
          d.log('oni220 grabbed the hunter');
          break;
        }
        if (t >= G2.lunge) { recover('grabMiss', G2.miss); snd().bodyFall?.(1.2); particles.burst('dust', tmp.set(st.x + fwdX() * 1.6, st.y + 0.1, st.z + fwdZ() * 1.6), 8, BURST.dust); }
        break;
      }
      case 'maul': {
        const G2 = T.grab;
        halt(dt);
        if (hunter.state === 'dodge') {
          st.caught = false; tally.escapes++; recover('escape', T.escape);
          say('振りほどいた！', 3.0, 'head'); snd().grunt180?.(1.3);
          d.log('oni220 the hunter tore free');
          break;
        }
        if (st.bit < G2.bites.length && t >= G2.bites[st.bit]) {
          st.bit++;
          snd().growl?.(0.4, 1.8);
          if (hunter.state !== 'dead') {
            const n = loss345(G2.bite, hunter.hp);
            hunter.hp -= n;
            feltHit(n, false, 'maul');
            particles.burst('blood', tmp.copy(hunter.pos).setY(hunter.pos.y + 1.1), 6, BURST.hurt);
          }
        }
        if (t >= G2.toss) {
          st.caught = false;
          strike(G2.tossDmg, true, 'toss');
          snd().heave180?.(0.8);
          recover('maulRec', 0.9);
        }
        break;
      }
      case 'rearTell': {
        halt(dt);
        const L = T.slam.tell * rageK();
        if (t < T.slam.lockAt * rageK()) turnTo(ha, F.turn, dt);
        if (t > 0.22 && t - dt <= 0.22) { snd().roar?.(1.1, 0.55); if (dd < 16) cam.trauma = Math.max(cam.trauma, 0.2); }
        st.ax = st.x + fwdX() * T.slam.ahead; st.az = st.z + fwdZ() * T.slam.ahead;
        st.ringK = Math.min(1, t / (L * 0.5));
        if (t >= L) { set('crash'); snd().whoosh180?.(1.6); }
        break;
      }
      case 'crash': {
        const C = T.slam, k = C.lunge / C.crash;
        stepTo(st.x + fwdX() * k * dt, st.z + fwdZ() * k * dt);
        if (t >= C.crash) {
          st.ringK = 0;
          snd().slam180?.(1.5); snd().bodyFall?.(1.6);
          const hd = Math.hypot(hunter.pos.x - st.ax, hunter.pos.z - st.az);
          dustRing(particles, d.shock, tmp.set(st.ax, heightAt(st.ax, st.az), st.az), { size: 0.95, n: 16, speed: 4.2 });
          slamMark(st.ax, st.az);
          cam.trauma = Math.min(1, cam.trauma + (hd < C.shakeR ? 0.45 : dd < 16 ? 0.15 : 0));
          if (hd < C.r) strike(C.dmg, true, 'slam');
          recover('slamRec', C.rec * (st.rage ? 0.8 : 1));
        }
        break;
      }
      case 'chargeTell': {
        halt(dt); turnTo(ha, 3.0, dt);
        st.footT -= dt;
        if (st.footT <= 0) { st.footT = 0.24; particles.burst('dust', tmp.set(st.x + fwdX() * 1.3 + Math.cos(st.facing) * 0.4, st.y + 0.05, st.z + fwdZ() * 1.3 - Math.sin(st.facing) * 0.4), 3, BURST.paw); snd().stomp?.(0.35); }
        if (t > 0.5 && t - dt <= 0.5) snd().critHuff218?.(1.4, true);
        if (t >= T.charge.tell * rageK()) { set('charge'); st.runD = 0; st.hitDone = false; st.aim = st.facing; st.speed = 2; snd().critRoar218?.(1.5); }
        break;
      }
      case 'charge': {
        const C = T.charge;
        if (t < C.steerT) turnTo(ha, C.steer, dt);
        st.speed = Math.min(C.speed * spd, st.speed + C.accel * dt);
        const ox = st.x, oz = st.z;
        const ok = stepTo(st.x + fwdX() * st.speed * dt, st.z + fwdZ() * st.speed * dt);
        st.runD += Math.hypot(st.x - ox, st.z - oz);
        if (!st.hitDone && hunter.state !== 'dead') {
          const nx = st.x + fwdX() * C.nose, nz = st.z + fwdZ() * C.nose;
          if (Math.hypot(hunter.pos.x - nx, hunter.pos.z - nz) < C.hitR || capsuleClear(hunter.pos, 0.38, capsule) < 0.05) { st.hitDone = true; strike(C.dmg, true, 'charge'); }
        }
        st.footT -= dt;
        if (st.footT <= 0) { st.footT = 0.21; snd().hoofPound?.(0.9); particles.burst('dust', tmp.set(st.x, st.y + 0.1, st.z), 2, BURST.paw); if (dd < C.shakeR) cam.trauma = Math.min(1, cam.trauma + 0.07); }
        const along = (hunter.pos.x - st.x) * fwdX() + (hunter.pos.z - st.z) * fwdZ();
        if ((!ok || lastCol) && st.speed > 6 && lastCol && lastCol.r > 0.15) {
          tally.treeHits++;
          snd().crash?.(); snd().bodyFall?.(1.4);
          particles.burst('fleck', tmp.set(st.x + fwdX() * 1.4, st.y + 1.2, st.z + fwdZ() * 1.4), 14, BURST.bark);
          if (dd < 14) cam.trauma = Math.min(1, cam.trauma + 0.35);
          say('幹に激突した！', 3.2, 'head');
          st.speed = 0; recover('treeHit', T.charge.tree);
          d.log('oni220 ran into a trunk');
          break;
        }
        if (st.runD > C.max || t > C.maxT || (t > 0.4 && along < -C.past) || !ok) {
          if (st.runD < 1) d.log(`oni220 charge stalled at ${st.x.toFixed(1)},${st.z.toFixed(1)} ok ${ok} col ${lastCol ? lastCol.r : '-'} off ${offGround(st.x + fwdX() * 0.3, st.z + fwdZ() * 0.3)} slope ${free218Blocked(st.x, st.z, st.x + fwdX() * 0.3, st.z + fwdZ() * 0.3, heightAt)}`);
          set('skid');
        }
        break;
      }
      case 'skid': {
        st.speed = Math.max(0, st.speed - (T.charge.speed / T.charge.skid) * dt);
        stepTo(st.x + fwdX() * st.speed * dt, st.z + fwdZ() * st.speed * dt);
        if (Math.random() < dt * 14) particles.burst('dust', tmp.set(st.x + fwdX() * 1.2, st.y + 0.1, st.z + fwdZ() * 1.2), 2, BURST.dust);
        if (t >= T.charge.skid) recover('chargeRec', T.charge.rec);
        break;
      }
      case 'swipeRec': case 'slamRec': case 'chargeRec': case 'treeHit': case 'grabMiss': case 'maulRec': case 'stagger': case 'escape': {
        halt(dt);
        if (S === 'chargeRec' || S === 'swipeRec') turnTo(ha, 0.8, dt);
        if (t >= st.wait) { set('stalk'); nextCd(); }
        break;
      }
      case 'rage': {
        halt(dt);
        if (t >= T.rage) { set('stalk'); st.cd = 0.2; }
        break;
      }
      default: set('stalk');
    }
  }
  const P = { th: 0, lift: 0, dy: 0, roll: 0, twist: 0, hp: 0, hy: 0, jaw: 0, flW: 0, flA: 0, flZ: 0, frW: 0, frA: 0, frZ: 0, gait: 0, gal: 0 };
  const W = { th: 0, lift: 0, dy: 0, roll: 0, twist: 0, hp: 0, hy: 0, jaw: 0, flW: 0, flA: 0, flZ: 0, frW: 0, frA: 0, frZ: 0, rate: 8 };
  function targets() {
    for (const k in W) W[k] = 0;
    W.rate = 8;
    const s = st.s, t = st.t, sd = st.side, track = () => { W.hy = clamp(wrap(hang() - st.facing), -0.6, 0.6); };
    switch (s) {
      case 'idle': W.hp = 0.06; break;
      case 'sniff': W.hp = 0.55 + Math.sin(t * 3.1) * 0.06; W.jaw = 0.08; break;
      case 'walk': W.hp = 0.14; break;
      case 'warn':
        track();
        if (t < 0.55) { W.hp = -0.1; W.jaw = 0.2; }
        else if (t < 0.85) { W.th = -0.32; W.frW = 1; W.frA = -0.6; W.hp = 0; }
        else if (t < 1.15) { W.th = 0.04; W.frW = 1; W.frA = 0.05; W.hp = 0.25; W.rate = 14; }
        else if (t < 2.6) { W.th = -1.08; W.lift = 0.06; W.flW = W.frW = 1; W.flA = W.frA = -0.55; W.flZ = -0.15; W.frZ = 0.15; W.hp = -0.4; W.jaw = 1; W.rate = 5; }
        else { W.hp = 0.1; }
        break;
      case 'watch': track(); W.hp = 0.05; break;
      case 'stalk': track(); W.hp = 0.18; W.jaw = 0.12; break;
      case 'swipeTell': {
        track(); W.th = -0.3; W.twist = -0.32 * sd; W.hp = 0.06; W.jaw = 0.55; W.rate = 10;
        if (sd > 0) { W.frW = 1; W.frA = -1.35; W.frZ = 0.75; } else { W.flW = 1; W.flA = -1.35; W.flZ = -0.75; }
        break;
      }
      case 'swipe': {
        const L = T.swipe.len[st.combo], u = sstep(t / L), heavy = st.combo === 2;
        W.rate = 22; W.jaw = 0.8; W.hp = 0.1;
        if (heavy) { W.th = u < 0.5 ? -0.85 : 0.08; W.lift = u < 0.5 ? 0.05 : 0; W.flW = W.frW = 1; W.flA = W.frA = u < 0.5 ? -1.45 : -0.25; W.hp = u < 0.5 ? -0.25 : 0.3; }
        else {
          W.th = -0.26; W.twist = (-0.36 + 0.78 * u) * sd; W.roll = 0.08 * sd;
          if (sd > 0) { W.frW = 1; W.frA = -1.3 + 0.35 * u; W.frZ = 0.8 - 1.6 * u; } else { W.flW = 1; W.flA = -1.3 + 0.35 * u; W.flZ = -0.8 + 1.6 * u; }
        }
        break;
      }
      case 'swipeRec': W.hp = 0.38; W.dy = -0.04; W.jaw = 0.45 + Math.sin(t * 9) * 0.15; W.rate = 6; break;
      case 'grabTell': track(); W.th = -0.6; W.lift = 0.03; W.flW = W.frW = 1; W.flA = W.frA = -1.4; W.flZ = -0.35; W.frZ = 0.35; W.hp = -0.12; W.jaw = 0.9; W.rate = 12; break;
      case 'grab': W.th = -0.15; W.flW = W.frW = 1; W.flA = W.frA = -1.0; W.flZ = -0.1; W.frZ = 0.1; W.hp = 0.25; W.jaw = 1; W.rate = 18; break;
      case 'grabMiss': W.th = 0.1; W.hp = 0.5; W.dy = -0.07; W.roll = Math.sin(t * 5) * 0.05; W.jaw = 0.3; W.rate = 8; break;
      case 'maul': {
        const b = Math.max(0, Math.sin(t * 9));
        W.th = 0.12; W.flW = W.frW = 1; W.flA = W.frA = -0.55; W.flZ = -0.1; W.frZ = 0.1; W.hp = 0.42 + b * 0.18; W.jaw = 1 - b * 0.8; W.rate = 16;
        break;
      }
      case 'maulRec': W.hp = 0.2; W.jaw = 0.3; break;
      case 'rearTell': {
        track(); W.th = -1.12; W.lift = 0.07; W.flW = W.frW = 1; W.flA = W.frA = -1.0; W.flZ = -0.2; W.frZ = 0.2; W.hp = -0.35; W.jaw = t > 0.2 ? 1 : 0.3; W.rate = 4.2 / rageK();
        break;
      }
      case 'crash': W.th = 0.14; W.flW = W.frW = 1; W.flA = W.frA = -0.3; W.hp = 0.25; W.jaw = 0.7; W.rate = 26; break;
      case 'slamRec': W.th = 0.08; W.hp = 0.62; W.dy = -0.06; W.jaw = 0.35; W.rate = 7; break;
      case 'chargeTell': {
        track(); W.th = 0.06; W.dy = -0.08; W.hp = 0.38; W.jaw = 0.3; W.rate = 9;
        W.frW = 1; W.frA = -0.25 + Math.sin(t * 13) * 0.35; W.frZ = 0.05;
        break;
      }
      case 'charge': W.th = 0.07; W.hp = 0.32; W.jaw = 0.6; W.rate = 10; break;
      case 'skid': W.th = -0.18; W.hp = 0.12; W.flW = W.frW = 1; W.flA = W.frA = -0.5; W.rate = 12; break;
      case 'chargeRec': W.hp = 0.42; W.dy = -0.04; W.jaw = 0.45 + Math.sin(t * 8) * 0.15; W.rate = 6; break;
      case 'treeHit': W.hp = 0.6; W.dy = -0.1; W.roll = Math.sin(t * 4) * 0.09; W.hy = Math.sin(t * 3) * 0.3; W.jaw = 0.4; W.rate = 7; break;
      case 'stagger': case 'escape': W.hp = 0.45; W.dy = -0.06; W.roll = Math.sin(t * 7) * 0.07; W.hy = Math.sin(t * 9) * 0.35; W.jaw = 0.5; W.rate = 10; break;
      case 'rage': W.th = -1.15; W.lift = 0.07; W.flW = W.frW = 1; W.flA = W.frA = -0.7; W.flZ = -0.3; W.frZ = 0.3; W.hp = -0.45; W.jaw = 1; W.rate = 6; break;
      case 'dead': W.roll = DEAD221.roll; W.dy = DEAD221.dy; W.hp = DEAD221.hp; W.hy = DEAD221.hy; W.jaw = 0.35; W.rate = 2.6; break;
      default: W.hp = 0.1;
    }
  }
  function animate(dt) {
    targets();
    const r = W.rate;
    for (const k in P) if (k !== 'gait' && k !== 'gal' && Object.hasOwn(W, k)) P[k] = ease(P[k], W[k], k === 'jaw' ? r * 1.4 : r, dt);
    const sp = st.speed, stride = 1.1 + 0.35 * Math.max(0, sp - 1.2);
    st.phase += Math.min(sp * dt / stride, 3.2 * dt);
    P.gait = ease(P.gait, clamp(sp / 1.0, 0, 1), 6, dt);
    P.gal = ease(P.gal, sp > 5 ? 1 : 0, 5, dt);
    const fl = st.flinch * st.flinch;
    st.flinch = Math.max(0, st.flinch - dt * 4);
    st.y = heightAt(st.x, st.z);
    if (!Number.isFinite(st.y)) st.y = 0;
    root.position.set(st.x, st.y, st.z);
    root.rotation.y = st.facing;
    const th = P.th, c = Math.cos(th), s = Math.sin(th);
    const hy = HIP.y * c - HIP.z * s, hz = HIP.y * s + HIP.z * c;
    const bob = Math.sin(st.phase * TAU * 2) * 0.012 * P.gait * (1 - P.gal) + Math.abs(Math.sin(st.phase * TAU)) * 0.03 * P.gal;
    N.Body.position.set(RB.x + st.fdx * 0.04 * fl, RB.y + P.dy + P.lift + bob + HIP.y - hy - 0.015 * fl, RB.z + HIP.z - hz + st.fdz * 0.04 * fl);
    N.Body.rotation.set(RB.rx + th + 0.05 * fl + Math.sin(st.phase * TAU) * 0.05 * P.gal, RB.ry + P.twist, RB.rz + P.roll + Math.sin(st.phase * TAU) * 0.02 * P.gait);
    N.Head.rotation.set(RH.rx + P.hp + 0.35 * fl + Math.sin(st.phase * TAU * 2) * 0.03 * P.gait, RH.ry + P.hy, RH.rz);
    if (N.Jaw) N.Jaw.rotation.x = RJ.rx + clamp(P.jaw, 0, 1) * 0.45;
    const amp = 0.5 * P.gait * (1 - P.gal) + 0.75 * P.gal;
    for (const L of LEGS) {
      const off = L.walk + (L.gallop - L.walk) * P.gal;
      const u = (((st.phase + off) % 1) + 1) % 1, duty = 0.62 - 0.17 * P.gal;
      let a, lift = 0;
      if (u < duty) a = amp * (1 - 2 * u / duty);
      else { const v = (u - duty) / (1 - duty); a = -amp + 2 * amp * sstep(v); lift = Math.sin(Math.PI * v) * 0.05 * Math.min(1, P.gait + P.gal); }
      let rx = -a, rz = 0;
      if (L.fore) {
        const w = L.side < 0 ? P.flW : P.frW, A = L.side < 0 ? P.flA : P.frA, Z = L.side < 0 ? P.flZ : P.frZ;
        if (w > 0.001) { rx = rx * (1 - w) + (A - th) * w; rz = Z * w; lift *= 1 - w; }
        else rx -= th * 0.5;
      } else rx -= th;
      if (st.mode === 'dead') {
        const k = clamp(P.roll / DEAD221.roll, 0, 1), dn = L.side < 0, Lg = DEAD221.legs[(L.fore ? 0 : 2) + (dn ? 0 : 1)];
        rx = rx * (1 - k) + Lg[0] * k; rz = rz * (1 - k) + Lg[1] * k;
      }
      L.o.rotation.set(L.r.rx + rx, L.r.ry, L.r.rz + rz);
      L.o.position.set(L.r.x, L.r.y + lift + (L.fore ? 0 : -P.lift * 0.8), L.r.z);
    }
  }
  function refreshPoints() {
    root.updateMatrixWorld(true);
    for (const sp of SPH) sp.c.set(sp.l[0], sp.l[1], sp.l[2]).applyMatrix4(N[sp.n].matrixWorld);
    const f = st.facing, sx = Math.sin(f), sz = Math.cos(f), up = Math.min(1, Math.max(0, -P.th));
    const front = T.body.capF * (1 - up * 0.65), back = T.body.capB;
    capsule.ax = st.x + sx * front; capsule.az = st.z + sz * front;
    capsule.bx = st.x - sx * back; capsule.bz = st.z - sz * back;
    capsule.r = st.mode === 'dead' ? T.body.capR * 0.9 : T.body.capR;
  }
  const headPoint = (out) => out.copy(SPH[0].c);
  const chestPoint = (out) => out.copy(SPH[1].c);
  function bladeContact(best) {
    hunter.bladePoints(bA, bB);
    bA.lerp(bB, 0.35);
    bS.subVectors(bB, bA);
    const l2 = bS.lengthSq();
    if (!(l2 > 1e-8)) return false;
    const u = Math.max(0, Math.min(1, bP.subVectors(best.c, bA).dot(bS) / l2));
    bP.copy(bA).addScaledVector(bS, u).sub(best.c);
    const dl = bP.length();
    if (!(dl > 1e-4) || dl - best.r > 1.2) return false;
    contact.copy(best.c).addScaledVector(bP, Math.min(dl, best.r * 0.85) / dl);
    return Number.isFinite(contact.x + contact.y + contact.z);
  }
  const isBack = () => Math.abs(wrap(hang() - st.facing)) > 2.2;
  function swing(charge, reach, opt = {}) {
    if (!alive() || !root.visible) return false;
    const H = hunter, d0 = hdist();
    if (!(d0 < reach + 4.5)) return false;
    let best = null, bs = 0;
    for (const s of SPH) {
      if (Math.abs(s.c.y - (H.pos.y + 0.9)) > 2.7) continue;
      const dx = s.c.x - H.pos.x, dz = s.c.z - H.pos.z, dd = Math.hypot(dx, dz) - s.r;
      const ang = Math.abs(wrap(Math.atan2(dx, dz) - H.facing));
      if (dd < reach && (ang < 1.15 || dd < 0.4)) { const score = dd - (s.head ? 0.35 : 0); if (!best || score < bs) { best = s; bs = score; } }
    }
    if (!best) return false;
    if (beast && beast.alive && beast.root.visible && beast.pos.distanceTo(H.pos) + 1 < d0 - 2) return false;
    const w = H.weaponId, lv = d.levelOf(w);
    const back = isBack() && !best.head;
    const open258 = REVISIT258.on && /Rec$|^treeHit$|^grabMiss$|^stagger$|^escape$/.test(st.s);
    const dmg = Math.max(1, Math.round(swingDamage(w, charge, { weakSpot: !!best.head, level: lv }) * (back ? T.hit.back : 1) * (opt.dmgMul ?? 1)
      * bladeMul258(w, true, open258, REVISIT234.rainNow)));
    if (!Number.isFinite(dmg)) return false;
    st.hp = Math.max(0, st.hp - dmg);
    st.flinch = Math.min(1, 0.5 + charge * 0.5);
    st.fdx = 0; st.fdz = -0.6;
    if (!bladeContact(best)) {
      contact.copy(H.pos).setY(best.c.y).sub(best.c).setY(0);
      if (contact.lengthSq() < 1e-6) contact.set(0, 0, 1);
      contact.normalize().multiplyScalar(best.r * 0.8).add(best.c);
    }
    const killed = st.hp <= 0;
    const fwd = H.forward(tmp2);
    sweep.set(-fwd.z, 0, fwd.x);
    d.trail?.cut(contact);
    G.hitstop = (impactStop(charge) + Math.max(0, hitstopFor(charge, w) - hitstopFor(charge, 'hunter'))) * (opt.hitstopMul ?? 1) + (opt.hitstopAdd ?? 0) + (killed ? SLASH.hitstop.killAdd : 0);
    if (back) G.hitstop *= 0.8;
    G.hitRelease = 0; G.release = null; G.hitShake = 0.001;
    const C = SLASH.cam, ck = 0.45 + 0.55 * charge;
    cam.trauma = Math.min(1, cam.trauma + (C.trauma + charge * C.traumaCharge) * (opt.shake ?? 1) * (back ? 0.75 : 1));
    cam.fovPunch = C.fov + C.fovCharge * charge;
    cam.impact = { k: 1, t: 0, push: C.push * ck, kick: C.kick * ck, drop: IMPACT.cam.drop + IMPACT.cam.dropCharge * charge, at: contact.clone(), dir: sweep.clone() };
    G.impact = { k: 1, t: 0, charge, kill: killed };
    sfx.hit(charge, charge >= 1 || killed);
    BURST.hair.dir = tmp.copy(sweep).setY(0.6); BURST.blood.dir = BURST.hair.dir;
    if (back) {
      particles.burst('hair', contact, 6 + Math.round(charge * 8), BURST.hair);
      particles.burst('blood', contact, 2 + Math.round(charge * 3), BURST.blood);
      if (charge > 0.3 || Math.random() < 0.3) d.addFloat('毛が厚い', tmp2.copy(contact).setY(contact.y + 1.0), '');
    } else {
      particles.burst('blood', contact, 5 + Math.round(charge * 9), BURST.blood);
      particles.burst('mist', contact, 2 + Math.round(charge * 3), BURST.mist);
      particles.burst('hair', contact, 3 + Math.round(charge * 5), BURST.hair);
      particles.burst('fleck', contact, 2 + Math.round(charge * 3), BURST.fleck);
    }
    BURST.hair.dir = null; BURST.blood.dir = null;
    if (charge >= 0.5 || killed || (best.head && charge >= 0.3)) {
      d.shock?.spawn(contact, 0.45 + charge * 0.7, w !== 'hunter' ? 0xff8a3a : 0xffd9a0);
      d.hitFlash?.spawn(tmp.copy(camera.position).sub(contact).normalize().multiplyScalar(0.35).add(contact), charge, best.head ? 0xfff0dc : 0xffe2c0);
    }
    H.addBlood?.('hit', 1, { charge, weapon: w });
    d.addFloat(String(dmg), tmp.copy(contact).setY(contact.y + 0.6), float234(charge, best.head));
    tally.hits++; tally.dmg += dmg;
    if (st.mode !== 'fight' && !killed) engage('struck');
    st.poise += dmg * (best.head ? 1.5 : 1) * (REVISIT258.on ? staggerMul257(w) : 1);
    let staggered = false;
    if (!killed && st.poise > st.maxHp * T.poise && st.s !== 'charge' && st.s !== 'maul' && st.s !== 'crash' && st.s !== 'rage') {
      st.poise = 0; staggered = true; tally.staggers++;
      if (st.caught) st.caught = false;
      recover('stagger', T.stagger + stun258(w, 'oni'));
      say('怯んだ！', 3.0, 'head'); snd().grunt180?.(1.4);
    } else if (!killed && Math.random() < 0.35) snd().grunt180?.(0.9);
    d.log(`oni220 hit ${dmg} c=${charge.toFixed(2)} ${best.part}${back ? ' back' : ''} hp=${Math.round(st.hp)} ${st.s}${staggered ? ' STAGGER' : ''}`);
    fx233Hit('oni', contact, sweep, charge, (best.head ? 1 : 0) | (killed ? 2 : 0) | (staggered ? 4 : 0) | (back ? 8 : 0));
    if (killed) onKill();
    return true;
  }
  function onKill() {
    releaseHunter();
    st.mode = 'dead'; set('dead'); st.deadT = 0; st.dropped = false; st.speed = 0;
    G.slowmo = KILL.slowmo.len;
    sfx.killBlow?.(1);
    snd().groan180?.(1.6);
    st.killT = st.clock;
    const k = {};
    for (const n of Object.keys(killBase)) { k[n] = +(tally[n] - killBase[n]).toFixed(1); killBase[n] = tally[n]; }
    tally.kills.push({ ...k, weapon: hunter.weaponId, rage: st.rage });
    tally.last = tally.kills[tally.kills.length - 1];
    setTimeout(() => { d.banner('討伐', T.name + 'を仕留めた', 1.9); $('banner')?.classList.add('kill'); }, 700);
    try { d.onKill?.('onikuma', { rage: st.rage }); } catch (e) { console.warn('[oni220] onKill', e); }
    d.log('oni220 killed ' + JSON.stringify(tally.last));
  }
  function placeDrops() {
    const first = !G.owned.includes('gou') && !(G.inv.oniClaw > 0) && !G.loot.some((l) => l.id === 'oniClaw' && !l.picked);
    const ids = rollOniDrops(first);
    const base = Math.atan2(hunter.pos.x - st.x, hunter.pos.z - st.z), D = T.drop;
    ids.forEach((id, i) => {
      const a = base + (i - (ids.length - 1) / 2) * D.spread + (Math.random() - 0.5) * 0.2, r = D.r[0] + Math.random() * (D.r[1] - D.r[0]);
      const to = new THREE.Vector3(st.x + Math.sin(a) * r, 0, st.z + Math.cos(a) * r);
      if (capsuleClear(to, 0.3, capsule) < 0) capsulePush(to, 0.3, capsule, {});
      d.resolveLootSpot(to);
      to.y = heightAt(to.x, to.z);
      d.makeLoot(id, new THREE.Vector3(st.x, st.y + 1.2, st.z), to, -i * 0.12, false);
    });
    d.saveGame('oni220 drops');
    d.log('oni220 drops ' + ids.join(','));
  }
  const signs = { prints: [], claws: [], carcass: null, carcassL: [], seen: { trail: false, claw: false, carcass: false }, line: '', lineT: 0, lineAt: null };
  function groundQuat(x, z, yaw, out) {
    const e = 0.4, gx = heightAt(x + e, z) - heightAt(x - e, z), gz = heightAt(x, z + e) - heightAt(x, z - e);
    const n = new THREE.Vector3(-gx / (2 * e), 1, -gz / (2 * e)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    const qf = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    return out.copy(q).multiply(qy).multiply(qf);
  }
  function buildSigns() {
    const S = T.signs;
    seed220 = 11;
    const printTex = canvasTex(256, 160, drawPrints);
    const mat = new THREE.MeshStandardMaterial({ map: printTex, transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    mat.name = 'Oni220 Prints';
    const geoF = new THREE.PlaneGeometry(S.printF * 0.82, S.printF), geoH = new THREE.PlaneGeometry(S.printH * 0.62, S.printH);
    for (const [geo, u0] of [[geoF, 0], [geoH, 0.5]]) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * 0.5); uv.needsUpdate = true; }
    const spots = { f: [], h: [] };
    let left = true;
    for (let i = 0; i < S.trail.length - 1; i++) {
      const [ax, az] = S.trail[i], [bx, bz] = S.trail[i + 1], len = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(bx - ax, bz - az);
      for (let u = 0; u < len; u += S.step) {
        const sx = Math.cos(yaw) * (left ? -0.32 : 0.32), sz = -Math.sin(yaw) * (left ? -0.32 : 0.32);
        const x = ax + (bx - ax) * u / len + sx, z = az + (bz - az) * u / len + sz;
        spots.f.push([x + Math.sin(yaw) * 0.25, z + Math.cos(yaw) * 0.25, yaw + (srnd() - 0.5) * 0.25]);
        spots.h.push([x - Math.sin(yaw) * 0.32, z - Math.cos(yaw) * 0.32, yaw + (srnd() - 0.5) * 0.2]);
        left = !left;
      }
    }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    for (const [geo, list] of [[geoF, spots.f], [geoH, spots.h]]) {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      im.name = 'Oni220Prints'; im.receiveShadow = true; im.castShadow = false; im.frustumCulled = false;
      list.forEach(([x, z, yaw], i) => { p.set(x, heightAt(x, z) + 0.035, z); M.compose(p, groundQuat(x, z, yaw, q), one); im.setMatrixAt(i, M); signs.prints.push([x, z]); });
      im.instanceMatrix.needsUpdate = true;
      d.scene.add(im);
    }
    const cmat0 = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 0.95, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide });
    cmat0.name = 'Oni220 Claws';
    const clawMat = () => { const m = cmat0.clone(); m.map = canvasTex(128, 256, drawClaws); return m; };
    const ray = new THREE.Raycaster(), o3 = new THREE.Vector3(), dir = new THREE.Vector3();
    const cols = d.colliders || [];
    const used = new Set();
    d.scene.updateMatrixWorld(true);
    for (const [cx, cz] of S.claws) {
      let best = null, bd = 9;
      for (const c of cols) { if (!c || c.rock || c.low || used.has(c) || !(c.r > 0.18 && c.r < 0.9)) continue; const dd = Math.hypot(c.x - cx, c.z - cz); if (dd < bd) { bd = dd; best = c; } }
      if (!best) continue;
      let obj = null;
      for (const ch of d.scene.children) if (Math.abs(ch.position.x - best.x) < 0.02 && Math.abs(ch.position.z - best.z) < 0.02 && ch !== root) { obj = ch; break; }
      if (!obj) continue;
      used.add(best);
      const va = Math.atan2(best.x - S.clawView[0], best.z - S.clawView[1]) + (srnd() - 0.5) * 0.7;
      const hs = 0.8 + srnd() * 0.45, h0 = S.clawH[0] + (srnd() - 0.4) * 0.35;
      const h = h0 + (S.clawH[1] - S.clawH[0]) * hs / 2, gy = heightAt(best.x, best.z);
      o3.set(best.x - Math.sin(va) * 3, gy + h, best.z - Math.cos(va) * 3);
      dir.set(Math.sin(va), 0, Math.cos(va));
      ray.set(o3, dir); ray.far = 4;
      const hits = ray.intersectObject(obj, true);
      if (!hits.length) continue;
      const hp = hits[0].point, rr = Math.max(0.12, Math.hypot(hp.x - best.x, hp.z - best.z));
      const ht = (S.clawH[1] - S.clawH[0]) * hs;
      const arc = Math.min(2.2, (0.5 + srnd() * 0.25) / rr);
      const geo = new THREE.CylinderGeometry(rr + 0.02, rr + 0.025, ht, 10, 1, true, -arc / 2, arc);
      const m = new THREE.Mesh(geo, clawMat());
      m.name = 'Oni220Claw';
      m.position.set(best.x, gy + h0 + ht / 2, best.z);
      m.rotation.y = va + Math.PI;
      m.receiveShadow = true;
      d.scene.add(m);
      signs.claws.push([best.x, best.z]);
    }
    const [kx, kz, kyaw] = S.carcass;
    let ox = kx, oz = kz;
    for (let k = 0; k < 12 && blockedAt(ox, oz, 1.0); k++) { ox += 0.8; oz -= 0.4; }
    const gy = heightAt(ox, oz);
    const stain = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, drawStain), transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    stain.name = 'Oni220Stain'; stain.receiveShadow = true;
    stain.position.set(ox, gy + 0.03, oz); groundQuat(ox, oz, kyaw, stain.quaternion);
    d.scene.add(stain);
    if (deerG) {
      const deer = deerG.scene.clone(true);
      deer.name = 'Oni220Carcass';
      deer.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true; o.receiveShadow = true;
        o.material = [o.material].flat().map((m0) => { const m1 = m0.clone(); if (m1.color) m1.color.multiplyScalar(0.5).lerp(new THREE.Color(0x2e1610), 0.15); return m1; });
        if (o.material.length === 1) o.material = o.material[0];
      });
      const body = deer.getObjectByName('Body'), head = deer.getObjectByName('Head'), torn = deer.getObjectByName('LegBR');
      if (body) { body.position.y -= 0.52; body.rotation.z += 1.45; }
      if (head) head.rotation.x += 0.55;
      if (torn) torn.visible = false;
      deer.traverse((o) => { if (/^LegF/.test(o.name)) o.rotation.x -= 0.35; else if (/^LegB/.test(o.name)) o.rotation.x += 0.4; });
      deer.position.set(ox, gy, oz); deer.rotation.y = kyaw;
      d.scene.add(deer);
      if (body && body.isMesh && body.geometry) {
        body.geometry.computeBoundingBox();
        const bb = body.geometry.boundingBox;
        if (bb && Number.isFinite(bb.max.x)) {
          const gore = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.2), new THREE.MeshStandardMaterial({ map: canvasTex(128, 96, drawGore), transparent: true, depthWrite: false, roughness: 0.5, metalness: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
          gore.name = 'Oni220Gore';
          gore.position.set(bb.max.x - 0.012, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2 - 0.08);
          gore.rotation.set(0, Math.PI / 2, 0);
          body.add(gore);
        }
      }
    }
    signs.carcass = [ox, oz]; signs.carcassL.push(signs.carcass);
    d.log(`oni220 signs: ${signs.prints.length} prints, ${signs.claws.length} clawed trunks, the carcass at ${ox.toFixed(1)},${oz.toFixed(1)}${deerG ? '' : ' (no deer model: the stain only)'}`);
  }
  const SIGN_LINES = {
    trail: ['大きな足跡だ', '熊の二倍はある。北西へ続いている'],
    claw: ['樹皮が深く裂けている', '人の背よりはるか上だ。この辺りは鬼熊の縄張り'],
    carcass: ['食い荒らされた鹿', 'まだ新しい。持ち主は近くにいる'],
  };
  function checkSigns(dt) {
    signTick225(signs, dt);
    st.signT -= dt;
    if (st.signT > 0) return;
    st.signT = 0.25;
    const H = hunter.pos, R2 = T.signs.seeR;
    const near = (list, r) => { for (const [x, z] of list) if (Math.abs(x - H.x) < r && Math.abs(z - H.z) < r && Math.hypot(x - H.x, z - H.z) < r) return [x, z]; return null; };
    for (const kind of ['trail', 'claw', 'carcass']) {
      if (signs.seen[kind]) continue;
      const p = kind === 'trail' ? near(signs.prints, R2.trail) : kind === 'claw' ? near(signs.claws, R2.claw) : near(signs.carcassL, R2.carcass);
      if (!p) continue;
      signs.seen[kind] = true; tally.signs[kind] = st.clock;
      const [a, b] = SIGN_LINES[kind];
      d.addFloat(a, tmp.set(p[0], heightAt(p[0], p[1]) + (kind === 'claw' ? 3.3 : 1.4), p[1]), '');
      signs.line = '鬼熊の痕跡' + sm(a + '。' + b); signs.lineT = T.signs.lineT;
      if (kind === 'carcass' && alive()) snd().critHuff218?.(0.5, false);
      d.log('oni220 sign seen: ' + kind);
    }
  }
  try { buildSigns(); } catch (e) { console.warn('[oni220] signs not built: ' + (e && e.message)); }
  function keepOthersOff(dt) {
    st.avoidT -= dt;
    if (st.avoidT > 0) return;
    st.avoidT = 0.5;
    const cr = d.critters?.();
    if (cr && cr.list) for (const c of cr.list) {
      if (!c.alive || c.gone || (c.kind !== 'bear' && c.kind !== 'piglet') || !finite(c.x, c.z)) continue;
      const dx = c.x - st.x, dz = c.z - st.z, dd = Math.hypot(dx, dz);
      if (dd > 24 || !(c.state === 'idle' || c.state === 'wander')) continue;
      const l = dd > 0.1 ? dd : 1, tx = c.x + dx / l * 22, tz = c.z + dz / l * 22;
      if (!finite(tx, tz)) continue;
      c.tx = clamp(tx, -54, 54); c.tz = clamp(tz, -20, 300); c.state = 'wander'; c.t = 0; c.mood = 'calm';
      if (!c.oni220) { c.oni220 = true; d.log(`oni220 the ${c.kind}#${c.id} keeps away`); }
    }
    if (st.mode === 'roam' && beast && beast.alive && beast.root.visible && Math.hypot(beast.pos.x - st.x, beast.pos.z - st.z) < 22) {
      let b = st.wp, bd = -1;
      R.pts.forEach(([x, z], i) => { const dd = Math.hypot(x - beast.pos.x, z - beast.pos.z); if (dd > bd) { bd = dd; b = i; } });
      st.wp = b; if (st.s !== 'walk') set('walk');
    }
  }
  const ringMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, drawRing), transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  ringMesh.name = 'Oni220Ring'; ringMesh.visible = false; ringMesh.renderOrder = 2;
  d.scene.add(ringMesh);
  const SLAM221 = { crackLife: 6, crackFade: 1.8, crackR: 1.3, wallLife: 1.25, wallH: [0.6, 1.9], wallR: [0.4, 1.15], wallOp: 1 };
  seed220 = 23;
  const crackMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, drawCrack), transparent: true, depthWrite: false, roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  crackMesh.name = 'Oni220Crack'; crackMesh.visible = false; crackMesh.receiveShadow = true; crackMesh.renderOrder = 1;
  d.scene.add(crackMesh);
  const wallTex = canvasTex(256, 64, drawDustWall);
  wallTex.wrapS = THREE.RepeatWrapping; wallTex.repeat.set(3, 1);
  const wallMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.12, 1, 36, 1, true).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ map: wallTex, color: 0xeadcbc, transparent: true, depthWrite: false, opacity: 0, roughness: 1, metalness: 0, side: THREE.DoubleSide }));
  wallMesh.name = 'Oni220DustWall'; wallMesh.visible = false; wallMesh.renderOrder = 3; wallMesh.castShadow = false;
  d.scene.add(wallMesh);
  const slamFx = { crackT: -1, wallT: -1 };
  function slamMark(x, z) {
    const y = heightAt(x, z);
    if (!finite(x, z, y)) return;
    crackMesh.position.set(x, y + 0.04, z);
    groundQuat(x, z, Math.random() * TAU, crackMesh.quaternion);
    crackMesh.scale.setScalar(T.slam.r * SLAM221.crackR * (0.92 + Math.random() * 0.16));
    crackMesh.material.opacity = 1; crackMesh.visible = true; slamFx.crackT = 0;
    wallMesh.position.set(x, y - 0.05, z); wallMesh.rotation.y = Math.random() * TAU;
    wallMesh.visible = true; slamFx.wallT = 0;
    slamFxTick(0);
  }
  function slamFxTick(dt) {
    if (slamFx.crackT >= 0) {
      slamFx.crackT += dt;
      const L = SLAM221.crackLife, f = SLAM221.crackFade;
      crackMesh.material.opacity = slamFx.crackT < L - f ? 1 : Math.max(0, (L - slamFx.crackT) / f);
      if (slamFx.crackT >= L) { slamFx.crackT = -1; crackMesh.visible = false; }
    }
    if (slamFx.wallT >= 0) {
      slamFx.wallT += dt;
      const u = slamFx.wallT / SLAM221.wallLife, e = 1 - (1 - Math.min(1, u)) * (1 - Math.min(1, u)) * (1 - Math.min(1, u));
      const r = T.slam.r * (SLAM221.wallR[0] + (SLAM221.wallR[1] - SLAM221.wallR[0]) * e);
      wallMesh.scale.set(r, SLAM221.wallH[0] + (SLAM221.wallH[1] - SLAM221.wallH[0]) * e, r);
      wallMesh.material.opacity = SLAM221.wallOp * Math.min(1, u * 8) * Math.max(0, 1 - u) * Math.max(0, 1 - u * 0.6);
      wallTex.offset.x = u * 0.08;
      if (u >= 1) { slamFx.wallT = -1; wallMesh.visible = false; }
    }
  }
  function update(dt) {
    if (!(dt > 0)) return;
    if (dt > 0.05) dt = 0.05;
    st.clock += dt;
    st.busy = busy223('oni'); st.hold = st.busy || graceHolds223(st.grace, dt, hunter.pos.x, hunter.pos.z);
    if (!st.hold && st.mode === 'roam' && firstHuntHold232(G.kills, G.awaitReturn)) st.hold = true;
    setBear232(st.mode !== 'dead', st.x, st.z, R.pts);
    think(dt);
    if (!finite(st.x, st.z, st.facing)) { const [x, z] = R.pts[R.start]; st.x = x; st.z = z; st.facing = 0; st.speed = 0; d.log('oni220 NaN: back to its range'); }
    if (st.mode === 'fight') tally.fightT += dt;
    if (st.mode === 'dead') {
      st.deadT += dt;
      if (st.deadT > 0.25 && st.deadT - dt <= 0.25) snd().bodyFall?.(2);
      if (!st.dropped && st.deadT > 1.6) { st.dropped = true; placeDrops(); }
    }
    const far = hdist() > 120;
    if (!far || st.mode !== 'roam') { animate(dt); refreshPoints(); }
    if (st.ringK > 0 && st.s === 'rearTell') {
      ringMesh.visible = true;
      ringMesh.position.set(st.ax, heightAt(st.ax, st.az) + 0.05, st.az);
      ringMesh.scale.setScalar(T.slam.r * (0.85 + 0.15 * st.ringK));
      ringMesh.material.opacity = 0.75 * st.ringK;
    } else if (ringMesh.visible) { ringMesh.material.opacity -= dt * 6; if (ringMesh.material.opacity <= 0) ringMesh.visible = false; }
    slamFxTick(dt);
    if (st.caught && st.s === 'maul' && hunter.state !== 'dead' && hunter.state !== 'dodge') {
      const px = st.x + fwdX() * 1.75, pz = st.z + fwdZ() * 1.75, py = heightAt(px, pz);
      if (finite(px, pz, py)) { hunter.pos.set(px, py, pz); hunter.vel?.set(0, 0, 0); hunter.facing = wrap(st.facing + Math.PI); }
    } else if (st.caught && st.s !== 'maul') st.caught = false;
    if (st.beat > 0) {
      st.beat -= dt;
      const turned = (cam.turnAcc || 0) - (Number.isFinite(st.beatAcc) ? st.beatAcc : (cam.turnAcc || 0));
      if (turned > T.fight.beatLetGo) st.beat = 0;
      else if (!cam.lock && st.clock - st.beatAt > 0.2) {
        const want = Math.atan2(hunter.pos.x - st.x, hunter.pos.z - st.z), e = wrap(want - cam.yaw - (cam.occSwing || 0)), r = T.fight.beatRate * dt;
        if (Number.isFinite(e)) cam.yaw += Math.max(-r, Math.min(r, e * Math.min(1, dt * 4)));
      }
    }
    if (alive() || st.mode === 'dead') {
      if (!st.caught && capsuleClear(hunter.pos, 0.38, capsule) < 0 && hunter.state !== 'dead') {
        const ox = hunter.pos.x, oz = hunter.pos.z;
        sepOpt.maxStep = (st.s === 'charge' ? 12 : 7) * dt;
        capsulePush(hunter.pos, 0.38, capsule, sepOpt);
        const ny = heightAt(hunter.pos.x, hunter.pos.z);
        if (!finite(hunter.pos.x, hunter.pos.z, ny) || free218Blocked(ox, oz, hunter.pos.x, hunter.pos.z, heightAt)) { hunter.pos.x = ox; hunter.pos.z = oz; }
        else if (!airHold239(hunter)) hunter.pos.y = ny;
      }
      const cr = d.critters?.();
      if (cr && cr.list) for (const c of cr.list) if (c.alive && Math.abs(c.x - st.x) < 4 && Math.abs(c.z - st.z) < 4) { critP.x = c.x; critP.z = c.z; if (capsuleClear(critP, 0.45, capsule) < 0) { capsulePush(critP, 0.45, capsule, {}); if (finite(critP.x, critP.z)) { c.x = critP.x; c.z = critP.z; } } }
    }
    keepOthersOff(dt);
    checkSigns(dt);
    const down = hunter.state === 'dead';
    if (BOSS223.on && st.wasDown && !down) {
      if (st.fell && alive()) { reset(false); d.log('oni220 back in its range after the fall, wounds kept: hp ' + Math.round(st.hp)); }
      st.fell = false;
      graceStart223(st.grace, hunter.pos.x, hunter.pos.z);
    }
    st.wasDown = down;
    fight223('oni', st.mode === 'fight');
    const campZ = LAYOUT.gateZ - 3;
    if (hunter.state === 'dead') st.died = true;
    else if (atHome299(hunter.pos.x, hunter.pos.z, campZ)) {
      if (!st.campDone) {
        st.campDone = true;
        const keep = st.died && st.mode !== 'dead';
        st.died = false;
        reset(!keep);
        d.log(keep ? 'oni220 back in its range, wounds kept: hp ' + Math.round(st.hp) : 'oni220 healed in its range for the next outing');
      }
    } else if (!atHome299(hunter.pos.x, hunter.pos.z, campZ + 3)) st.campDone = false;
  }
  function reset(heal) {
    releaseHunter();
    const [x, z] = R.pts[Math.floor(Math.random() * R.pts.length)];
    if (heal || st.mode === 'dead') { st.hp = st.maxHp; st.rage = false; st.poise = 0; }
    st.x = x; st.z = z; st.mode = 'roam'; set('idle'); st.wait = rnd(R.idle); st.speed = 0; st.shownName = false; st.dropped = false; st.ignoreT = 0;
    st.wp = nearestWp();
  }
  const barSt = { bar: '', lag: 1, stgDisp: null };
  function bossHud(dt) {
    const el = $('boss');
    if (!el) return;
    const nameEl = el.querySelector('.name'), stg = el.querySelector('.stg');
    const own = hdist() < T.bar && (st.mode === 'fight' || (st.mode === 'dead' && st.clock - st.killT < 3));
    if (barSt.bar === 'oni' && !own) { barSt.bar = ''; if (hudRelease223('oni', el)) { nameEl.textContent = BEAST.name; if (stg && barSt.stgDisp != null) stg.style.display = barSt.stgDisp; el.style.display = 'none'; } return; }
    if (own && hudClaim223('oni', el)) {
      if (barSt.bar !== 'oni') { barSt.bar = 'oni'; nameEl.textContent = T.name; barSt.lag = st.hp / st.maxHp; if (stg) { barSt.stgDisp = stg.style.display; stg.style.display = 'none'; } }
      const b = alive() ? st.hp / st.maxHp : 0;
      barSt.lag = b >= barSt.lag ? b : Math.max(b, barSt.lag - dt * 0.3);
      if (!Number.isFinite(barSt.lag)) barSt.lag = b;
      el.querySelector('.fill').style.transform = `scaleX(${b.toFixed(4)})`;
      el.querySelector('.lag').style.transform = `scaleX(${barSt.lag.toFixed(4)})`;
      el.style.display = 'block';
    }
  }
  const sm = (s) => `<br><small style="letter-spacing:0">${s}</small>`;
  const objF = { text: '', target: null };
  const homeAt = new THREE.Vector3(LAYOUT.gateX ?? 0, 0, LAYOUT.gateZ - 4);
  const TIPS = {
    swipeTell: '前脚を振りかぶった！横か後ろへ',
    rearTell: '立ち上がった！地面の輪の外へ。横か後ろは安全',
    chargeTell: '頭を下げて地面を掻いている。突進が来る、横へ跳べ',
    charge: '突進！横へかわせ。幹にぶつければ目を回す',
    grabTell: '腕を広げた！掴みかかってくる、回避',
    maul: '組み伏せられた！回避で振りほどけ',
  };
  const FIGHT_TIP = '振りかぶり→二連の薙ぎ。立ち上がれば叩きつけ、頭を下げれば突進。大技の後は頭を斬れ';
  function objectiveFirst(lootLeft) {
    const H = hunter.pos, hd = hdist();
    if (st.mode === 'fight' && hd < T.objR) {
      objF.target = null;
      const tip = TIPS[st.s];
      const open = /Rec$|^treeHit$|^grabMiss$|^stagger$|^escape$/.test(st.s);
      objF.text = (st.rage ? '猛る鬼熊を倒す' : '鬼熊を倒す') + sm(tip || (open ? '今が好機。頭を斬れ' : FIGHT_TIP));
      return objF;
    }
    if ((st.mode === 'warn' || st.mode === 'watch') && hd < 34 && !signHeld225()) { objF.target = null; objF.text = '鬼熊がこちらを見ている' + sm('離れれば追ってこない。近づくか斬りかかれば襲ってくる'); return objF; }
    if (signs.lineT > 0 && !signHeld225()) { objF.target = null; objF.text = signs.line; return objF; }
    if (lootLeft && st.mode === 'dead') {
      for (const l of G.loot) if (!l.picked && Object.hasOwn(ONI_ITEMS, l.id) && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 30) return { text: '鬼熊の素材を拾う' + sm('アイコンをクリックで剥ぎ取り／ F'), target: null, label: '素材' };
    }
    return null;
  }
  function objectiveAfter(lootLeft) {
    const H = hunter.pos, campZ = LAYOUT.gateZ - 3;
    let lootNear = false;
    if (lootLeft) for (const l of G.loot) if (!l.picked && Math.hypot(l.to.x - H.x, l.to.z - H.z) < 14) { lootNear = true; break; }
    if (!lootNear && canCraft(G.inv, 'gou', G.owned) && atHome299(H.x, H.z, campZ)) return { text: '拠点の鍛冶台で鬼爪大鉈「剛」を打つ' + sm('鬼熊の大爪と剛毛、古い矢じり、蒼鉄鉱がそろった'), target: LAYOUT.anvil, label: '鍛冶台' };
    if (!lootNear && st.mode === 'dead' && H.z > campZ && ((G.inv.oniClaw || 0) + (G.inv.oniFur || 0) + (G.inv.oldArrowhead || 0)) > 0) return { text: '拠点へ持ち帰る' + sm('鬼熊の素材を背負って、来た道を拠点へ'), target: homeAt, label: '拠点' };
    return null;
  }
  const telling = () => (st.mode === 'fight' && /Tell$/.test(st.s) ? st.s : st.mode === 'fight' && st.s === 'charge' ? 'charge' : '');
  function mood(m) {
    if (hunter.state === 'dead') return m;
    if (st.mode === 'fight' && hdist() < T.bar) return telling() ? 'tell' : 'combat';
    if (st.mode === 'dead' && st.clock - st.killT < 8) return 'kill';
    return m;
  }
  function camTarget() {
    if (st.mode !== 'fight' || hunter.state === 'dead') return null;
    return hdist() < T.camR ? pos.set(st.x, st.y + 0.9, st.z) : null;
  }
  function aim() {
    if (st.mode !== 'fight') return null;
    let p = headPoint(aimP);
    if (!finite(p.x, p.z) || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > (WEAPONS[hunter.weaponId]?.reach || 2.5) + 3) p = null;
    return part345(p, SPH, hunter, WEAPONS[hunter.weaponId]?.reach || 2.5, aimP);
  }
  function lockPoint(F) {
    if (st.mode !== 'fight' || !root.visible) return null;
    const p = chestPoint(lockP);
    if (!finite(p.x, p.y, p.z) || Math.hypot(p.x - hunter.pos.x, p.z - hunter.pos.z) > F) return null;
    return p;
  }
  function lensOff(p) {
    if (!(p.y < st.y + T.lens.top) || hdist() > 12) return;
    const c = capsule;
    if (!finite(c.ax, c.az, c.bx, c.bz) || capsuleClear(p, T.lens.pad, c) >= 0) return;
    const sx = fwdX(), sz = fwdZ();
    lensCap.opt.side = ((hunter.pos.x - st.x) * sz - (hunter.pos.z - st.z) * sx) >= 0 ? 1 : -1;
    const ox = p.x, oz = p.z;
    capsulePush(p, T.lens.pad, c, lensCap.opt);
    if (!finite(p.x, p.z)) { p.x = ox; p.z = oz; } else lensCap.pushes++;
  }
  const RUMOUR = {
    gatherer: '……それと、森の北西には近づかないほうがいい。幹に人の背よりずっと高い爪痕があった。並の熊じゃないよ。',
    peddler: '西の林で鹿が食い荒らされてた。足跡は熊の倍。肩に古い矢を刺したまま生き延びた、鬼熊って呼ばれてる奴さ。',
  };
  const told = new Set();
  function talkHook(n, base) {
    if (!n || !RUMOUR[n.id] || told.has(n.id) || st.mode === 'dead' || G.owned.includes('gou') || (base && (base.finalFoot || base.onClose))) return base;
    told.add(n.id);
    const line = RUMOUR[n.id];
    d.log('oni220 rumour from ' + n.id);
    const own = (base && base.lines) || (n.def && n.def.lines) || [];
    return { ...(base || {}), lines: own.concat([line]) };
  }
  function chain(b0) {
    if (!b0 || b0.__oni220) return;
    b0.__oni220 = true;
    const b = { swing: b0.swing, update: b0.update, bossHud: b0.bossHud, objective: b0.objective, mood: b0.mood, camTarget: b0.camTarget, aim: b0.aim };
    b0.swing = (charge, reach, opt) => swing(charge, reach, opt) || b.swing(charge, reach, opt);
    b0.update = (dt) => { b.update(dt); update(dt); };
    b0.bossHud = (dt) => { b.bossHud(dt); bossHud(dt); };
    b0.objective = (lootLeft) => objectiveFirst(lootLeft) || b.objective(lootLeft) || objectiveAfter(lootLeft);
    b0.mood = (m) => mood(b.mood(m));
    b0.camTarget = () => camPick223('oni', b.camTarget(), camTarget());
    b0.aim = () => b.aim() || aim();
  }
  animate(0.016); refreshPoints();
  const api = {
    T, root, tally, chain, swing, update, bossHud, objective: (l) => objectiveFirst(l) || objectiveAfter(l), mood, camTarget, aim, lockPoint, lensOff, talkHook, capsule,
    get x() { return st.x; }, get z() { return st.z; }, get y() { return st.y; },
    get fighting() { return st.mode === 'fight'; }, get alive() { return alive(); }, get telling() { return telling(); },
    get hold() { return st.hold; }, grace: () => ({ ...st.grace }),
    get state() { return st.s; }, get mode() { return st.mode; }, get hp() { return st.hp; }, get maxHp() { return st.maxHp; },
    spheres: () => SPH.map((s) => ({ part: s.part, head: !!s.head, r: s.r, x: +s.c.x.toFixed(2), y: +s.c.y.toFixed(2), z: +s.c.z.toFixed(2) })),
    info: () => ({ mode: st.mode, s: st.s, t: +st.t.toFixed(2), ax: +st.ax.toFixed(2), az: +st.az.toFixed(2), combo: st.combo, x: +st.x.toFixed(2), z: +st.z.toFixed(2), facing: +st.facing.toFixed(2), hp: Math.round(st.hp), rage: st.rage, caught: st.caught, dist: +hdist().toFixed(1), wp: st.wp, signs: { ...signs.seen }, prints: signs.prints.length, claws: signs.claws.map(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]), carcass: signs.carcass, lensPushes: lensCap.pushes }),
    place(x, z, facing = st.facing) { if (finite(x, z)) { st.x = x; st.z = z; st.facing = facing; st.speed = 0; } return api.info(); },
    force(s, len = 1.2) { if (!alive()) return null; if (st.mode !== 'fight') { st.mode = 'fight'; st.shownName = true; } if (/Rec$|^stagger$|^treeHit$|^grabMiss$|^escape$/.test(s)) recover(s, len); else set(s); if (s === 'swipe' || s === 'swipeTell') { st.combo = 0; st.hitDone = false; st.whiff = true; } if (s === 'charge') { st.runD = 0; st.hitDone = false; } return st.s; },
    engage() { engage('test'); return st.mode; },
    calm() { if (alive()) { st.mode = 'roam'; set('idle'); st.wait = 999; st.ignoreT = 999; } return st.mode; },
    hurt(n) { st.hp = Math.max(1, st.hp - (Number(n) || 0)); return st.hp; },
    kill() { if (alive()) { st.hp = 0; onKill(); } return st.mode; },
    reset,
  };
  if (typeof window !== 'undefined') window.__oni220 = api;
  d.log(`oni220 built: hp ${T.hp}, at ${st.x},${st.z}`);
  return api;
}
