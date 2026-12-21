const Q = typeof location !== 'undefined' ? location.search : '';
export const FX233 = {
  on: !/[?&]fx233=0\b/.test(Q),
  W: 1, K: 2, B: 4, H: 8, X: 128,
  weak: { stop: 0.035, trauma: 0.14, fov: -1.2, parts: 1.5, flash: 0.3 },
  kill: { stop: 0.045, trauma: 0.22, fov: -2.2, push: 1.45, gush: 1.8, smear: 1.5 },
  hard: { rel: 0.7 },
  maxStop: 0.42,
  smear: { len: 0.55, lenCharge: 0.95, width: 0.22, widthCharge: 0.2, minCharge: 0.5 },
  release: 0.07,
  critter: { small: 50, hitGain: 0.72, killStop: 0.03, killBlow: 0.4 },
};
export const FX233_KINDS = {
  oni: { snd: 'fur', rel: 1.25, blood: true, up: 0.55,
    contact: [['bearHair', 5, 9], ['dust', 2, 3]],
    weak: [['blood', 4, 6], ['mist', 2, 2]],
    release: [['blood', 6, 12], ['bearHair', 3, 7], ['dust', 2, 3]],
    kill: [['blood', 16, 0], ['mist', 5, 0], ['bearHair', 10, 0]] },
  apex: { snd: 'wolf', rel: 1.0, blood: true, up: 0.5, yelp: true,
    contact: [['whiteFur', 6, 9], ['snort', 1, 1]],
    weak: [['blood', 4, 6], ['whiteFur', 3, 4]],
    release: [['blood', 5, 10], ['whiteFur', 4, 7]],
    kill: [['blood', 14, 0], ['mist', 4, 0], ['whiteFur', 12, 0]] },
  serpent: { snd: 'scale', rel: 0.85, blood: true, up: 0.45,
    contact: [['scale', 4, 6], ['fleck', 2, 3]],
    weak: [['blood', 6, 8], ['mist', 2, 2], ['scale', 2, 3]],
    release: [['blood', 4, 8], ['scale', 3, 5]],
    kill: [['blood', 14, 0], ['mist', 4, 0], ['scale', 12, 0]] },
  eagle: { snd: 'feather', rel: 0.7, blood: false, up: 0.65,
    contact: [['feather', 5, 8], ['down', 6, 10]],
    weak: [['blood', 3, 5], ['feather', 4, 6], ['down', 6, 8]],
    release: [['feather', 3, 6], ['down', 6, 10], ['blood', 2, 4]],
    kill: [['feather', 16, 0], ['down', 22, 0], ['blood', 8, 0]] },
  gama: { snd: 'toad', rel: 1.1, blood: false, up: 0.5,
    contact: [['slime', 6, 10], ['wart', 3, 5]],
    weak: [['slime', 8, 10], ['ichor', 4, 6], ['drool', 4, 4]],
    release: [['slime', 6, 10], ['ichor', 3, 6], ['wart', 2, 3]],
    kill: [['slime', 16, 0], ['ichor', 10, 0], ['wart', 8, 0]] },
  hihi: { snd: 'ape', rel: 1.1, blood: true, up: 0.55,
    contact: [['hair', 4, 6], ['dust', 1, 2]],
    weak: [['blood', 4, 6], ['mist', 2, 2]],
    release: [['blood', 6, 10], ['hair', 3, 6], ['dust', 1, 2]],
    kill: [['blood', 14, 0], ['mist', 4, 0], ['hair', 10, 0]] },
  stag: { snd: 'hide', rel: 1.15, blood: true, up: 0.55, yelp: true,
    contact: [['deerHair', 5, 8], ['dust', 1, 2]],
    weak: [['blood', 5, 7], ['mist', 2, 3], ['deerHair', 2, 3]],
    release: [['blood', 6, 11], ['deerHair', 3, 6], ['dust', 1, 2]],
    kill: [['blood', 16, 0], ['mist', 5, 0], ['deerHair', 12, 0]],
    alt: { snd: 'antler',
      contact: [['antlerChip', 4, 6], ['moss', 3, 5]],
      weak: [['antlerChip', 6, 6], ['moss', 6, 4]],
      release: [['antlerChip', 2, 3], ['moss', 3, 5]],
      brk: [['antlerChunk', 1, 0], ['antlerChip', 6, 4], ['moss', 6, 4]] } },
  crab: { snd: 'antler', rel: 1.2, blood: false, up: 0.5,
    contact: [['chip', 4, 6], ['spray', 2, 3]],
    weak: [['ichor', 4, 6], ['chip', 3, 4]],
    release: [['chip', 2, 4], ['ichor', 2, 4], ['spray', 2, 3]],
    kill: [['ichor', 10, 0], ['chip', 8, 0], ['spray', 6, 0]] },
};
export const FX233_CRITTER = {
  wolf: { snd: 'wolf', yelp: true, parts: [['hair', 2, 3]] },
  bear: { snd: 'fur', parts: [['bearHair', 3, 5], ['dust', 1, 1]] },
  serow: { snd: 'lightFur', parts: [['hair', 2, 3]] },
  deer: { snd: 'lightFur', parts: [['hair', 2, 3]] },
  pheasant: { snd: 'feather', parts: [['feather', 3, 4], ['down', 4, 5]] },
  mamushi: { snd: 'scale', parts: [['scale', 2, 3]] },
  shell: { snd: 'shell', parts: [] },
  slime: { snd: 'toad', parts: [['slime', 3, 4]] },
  fur: { snd: 'lightFur', parts: [] },
};
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
const clamp01 = (v) => Math.max(0, Math.min(1, fin(v)));
export function count233(e, c, k = 1) { return Math.max(0, Math.round((fin(e[1]) + fin(e[2]) * clamp01(c)) * fin(k, 1))); }
const PLAN = { stop: 0, trauma: 0, fov: 0, push: 1, rel: 1, parts: 1, gush: 1, smear: 1 };
export function plan233(kind, charge, flags) {
  const P = PLAN, K = FX233_KINDS[kind], f = flags | 0;
  P.stop = 0; P.trauma = 0; P.fov = 0; P.push = 1; P.rel = K ? K.rel : 1; P.parts = 1; P.gush = 1; P.smear = 1;
  if (!K) return P;
  const c = clamp01(charge);
  if (f & FX233.W) P.parts = FX233.weak.parts;
  if (f & FX233.K) { const L = FX233.kill; P.stop = L.stop; P.trauma = L.trauma; P.fov = L.fov; P.push = L.push; P.gush = L.gush; P.smear = L.smear; }
  else if (f & FX233.W) { P.stop = FX233.weak.stop * (0.6 + 0.4 * c); P.trauma = FX233.weak.trauma; P.fov = FX233.weak.fov; }
  if (f & FX233.H) P.rel *= FX233.hard.rel;
  return P;
}
const D = { G: null, cam: null, camera: null, sfx: null, particles: null, stains: null, hitFlash: null, impact: null, gain: null, hunter: null };
export function fx233Init(deps) {
  Object.assign(D, deps || {});
  if (typeof window !== 'undefined') window.__fx233 = { FX233, FX233_KINDS, FX233_CRITTER, plan233, deps: D, probe: PROBE, last: () => LAST };
}
const PROBE = { on: false, hits: [] };
const LAST = { kind: '', charge: 0, flags: 0, stop: 0, trauma: 0, fov: 0, released: 0, critter: '' };
function probe(kind, charge, flags) {
  const G = D.G, cam = D.cam;
  LAST.kind = kind; LAST.charge = fin(charge); LAST.flags = flags | 0;
  LAST.stop = G ? fin(G.hitstop) : 0; LAST.trauma = cam ? fin(cam.trauma) : 0; LAST.fov = cam ? fin(cam.fovPunch) : 0;
  if (PROBE.on) { PROBE.hits.push({ kind, charge: +fin(charge).toFixed(2), flags: flags | 0, on: FX233.on ? 1 : 0, stop: +LAST.stop.toFixed(3), trauma: +LAST.trauma.toFixed(2), fov: +LAST.fov.toFixed(2) }); if (PROBE.hits.length > 64) PROBE.hits.shift(); }
}
const V = { x: 0, y: 0, z: 0 }, DIR = { x: 0, y: 0, z: 0 };
function along(dx, dz, u) {
  const l = Math.hypot(dx, dz) || 1;
  DIR.x = dx / l * 0.9; DIR.z = dz / l * 0.9; DIR.y = u;
  return DIR;
}
function sprayAll(list, at, c, k, dx, dz, up, speed) {
  const P = D.particles;
  if (!P || !list) return;
  for (let i = 0; i < list.length; i++) {
    const e = list[i], n = count233(e, c, k);
    if (n <= 0) continue;
    const light = e[0] === 'feather' || e[0] === 'down' || e[0] === 'snort' || e[0] === 'dust' || e[0] === 'mist' || e[0] === 'moss';
    const heavy = e[0] === 'antlerChunk';
    P.burst(e[0], at, n, { speed: light ? speed * 0.45 : heavy ? speed * 0.8 : speed, up: light ? 1.2 : heavy ? 4.5 : 2 + c, spread: light ? 0.9 : heavy ? 0.3 : 0.5, dir: along(dx, dz, up) });
  }
}
const R = { fx233: true, kind: '', x: 0, y: 0, z: 0, dx: 0, dz: 0, ox: 0, oz: 0, charge: 0, flags: 0 };
const OUT = { x: 0, y: 0, z: 0, ox: 1, oz: 0 };
function outward(at, dx, dz) {
  let tx = 0, tz = 0;
  const cp = D.camera && D.camera.position;
  if (cp && Number.isFinite(cp.x + cp.z)) { const l = Math.hypot(cp.x - at.x, cp.z - at.z); if (l > 1e-3) { tx = (cp.x - at.x) / l; tz = (cp.z - at.z) / l; } }
  const sl = Math.hypot(dx, dz) || 1;
  OUT.ox = dx / sl * 0.55 + tx * 0.75; OUT.oz = dz / sl * 0.55 + tz * 0.75;
  if (!(Math.abs(OUT.ox) + Math.abs(OUT.oz) > 1e-3)) { OUT.ox = 1; OUT.oz = 0; }
  OUT.x = at.x + tx * 0.3; OUT.y = at.y + 0.05; OUT.z = at.z + tz * 0.3;
  V.x = OUT.x; V.y = OUT.y; V.z = OUT.z;
}
export function fx233Hit(kind, at, dir, charge, flags) {
  if (!FX233.on) { probe(kind, charge, flags); return false; }
  const K = FX233_KINDS[kind], G = D.G, cam = D.cam;
  if (!K || !G || !at || !Number.isFinite(at.x + at.y + at.z)) { probe(kind, charge, flags); return false; }
  const c = clamp01(charge), f = flags | 0, P = plan233(kind, c, f);
  const dx = dir && Number.isFinite(dir.x + dir.z) ? dir.x : 1, dz = dir && Number.isFinite(dir.x + dir.z) ? dir.z : 0;
  G.hitstop = Math.min(FX233.maxStop, fin(G.hitstop) + P.stop);
  if (cam) {
    cam.trauma = Math.min(1, fin(cam.trauma) + P.trauma);
    cam.fovPunch = fin(cam.fovPunch) + P.fov;
    if (cam.impact && P.push !== 1) { cam.impact.push *= P.push; cam.impact.kick *= 1.25; cam.impact.drop *= 1.4; }
  }
  outward(at, dx, dz);
  const ox = OUT.ox, oz = OUT.oz;
  const A = (f & FX233.H) && K.alt ? K.alt : null;
  sprayAll(A ? A.contact : K.contact, V, c, P.parts, ox, oz, K.up, 3 + 2 * c);
  if (f & FX233.W) sprayAll(A ? A.weak : K.weak, V, c, 1, ox, oz, K.up + 0.15, 4 + 2 * c);
  if (A && (f & FX233.X)) sprayAll(A.brk, V, c, 1, ox, oz, K.up + 0.35, 4 + 2 * c);
  if (f & FX233.K) sprayAll(K.kill, V, 1, 1, ox, oz, K.up + 0.25, 5.5);
  if ((f & FX233.W) && c < 0.3 && D.hitFlash && D.camera) {
    const cp = D.camera.position, l = Math.hypot(cp.x - at.x, cp.y - at.y, cp.z - at.z) || 1;
    V.x = at.x + (cp.x - at.x) / l * 0.35; V.y = at.y + (cp.y - at.y) / l * 0.35; V.z = at.z + (cp.z - at.z) / l * 0.35;
    D.hitFlash.spawn(V, FX233.weak.flash + c, 0xfff0dc);
  }
  const s = D.sfx && D.sfx.at ? D.sfx.at(at.x, at.z) : null;
  if (s && s.mat233) s.mat233(A ? A.snd : K.snd, c, f | (K.yelp && !A ? 32 : 0));
  R.kind = kind; R.x = OUT.x; R.y = OUT.y; R.z = OUT.z; R.dx = dx; R.dz = dz; R.ox = ox; R.oz = oz; R.charge = c; R.flags = f;
  G.hitRelease = 0; G.release = R;
  probe(kind, c, f);
  return true;
}
export function fx233Release(r) {
  if (!r || !r.fx233) return false;
  const K = FX233_KINDS[r.kind], G = D.G;
  if (!K || !G) return true;
  const c = clamp01(r.charge), f = r.flags | 0, P = plan233(r.kind, c, f);
  const A = (f & FX233.H) && K.alt ? K.alt : null;
  const s = D.sfx && D.sfx.at ? D.sfx.at(r.x, r.z) : null;
  if (s) {
    if (s.hitRelease) s.hitRelease(c, c >= 1 || !!(f & FX233.K), fin(D.impact ? D.impact.sound.release : 1, 1) * P.rel);
    if (s.mat233) s.mat233(A ? A.snd : K.snd, c, f | 16);
    if ((f & FX233.K) && s.killGive) s.killGive(1);
  }
  V.x = r.x; V.y = r.y; V.z = r.z;
  sprayAll(A ? A.release : K.release, V, c, P.gush * ((f & FX233.W) ? 1.25 : 1), fin(r.ox, r.dx), fin(r.oz, r.dz), 0.35, 5 + 3 * c);
  const M = FX233.smear;
  if (K.blood && (!A || (f & FX233.K)) && D.stains && D.stains.smear && (c >= M.minCharge || (f & FX233.K))) {
    DIR.x = r.dx; DIR.y = 0; DIR.z = r.dz;
    D.stains.smear(V, DIR, (M.len + M.lenCharge * c) * P.smear, (M.width + M.widthCharge * c) * P.smear);
  }
  G.hitRelease = (f & FX233.K) ? 0 : fin(D.impact ? D.impact.stop.release : FX233.release, FX233.release);
  LAST.released++;
  return true;
}
const CR = { gain: 1, kill: false, kind: '' };
export function fx233Critter(kind, gore, x, y, z, charge, killed, deflected, hp) {
  CR.kind = String(kind || ''); CR.kill = !!killed;
  CR.gain = fin(hp, 100) < FX233.critter.small ? FX233.critter.hitGain : 1;
  if (!FX233.on) { probe('critter:' + CR.kind, charge, killed ? FX233.K : 0); return false; }
  if (!Number.isFinite(x + y + z) || deflected) return false;
  const M = FX233_CRITTER[kind] || FX233_CRITTER[gore] || FX233_CRITTER.fur, c = clamp01(charge);
  V.x = x; V.y = y; V.z = z;
  const h = typeof D.hunter === 'function' ? D.hunter() : null, hp0 = h && h.pos ? h.pos : null;
  const dx = hp0 ? x - fin(hp0.x) : 1, dz = hp0 ? z - fin(hp0.z) : 0;
  outward(V, -dz, dx || 1);
  sprayAll(M.parts, V, c, killed ? 2 : 1, OUT.ox, OUT.oz, 0.5, 2.5 + c);
  const s = D.sfx && D.sfx.at ? D.sfx.at(x, z) : null;
  if (s && s.mat233) s.mat233(M.snd, c * 0.7, (killed ? FX233.K : 0) | (M.yelp ? 32 : 0) | 64);
  probe('critter:' + CR.kind, c, killed ? FX233.K : 0);
  return true;
}
export function fx233CritterHit(charge, killed) {
  if (!FX233.on || !D.sfx) return false;
  const sfx = D.sfx, gain = D.gain;
  const g0 = gain ? gain.hit : 1;
  if (gain) gain.hit = g0 * CR.gain;
  try { sfx.hit(charge, killed); } finally { if (gain) gain.hit = g0; }
  if (killed) {
    if (D.G) D.G.hitstop = Math.min(FX233.maxStop, fin(D.G.hitstop) + FX233.critter.killStop);
    if (sfx.killBlow) sfx.killBlow(FX233.critter.killBlow * (CR.gain < 1 ? 0.8 : 1));
  }
  return true;
}
