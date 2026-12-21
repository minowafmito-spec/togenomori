const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const FIX252 = {
  on: !/[?&]fix252=0\b/.test(Q),
  lane: { wide: [3.2, 4, 4.8, 5.6, 6.4, 7.2, 8, 8.8, 9.6, 10.4, 11.2, 12, 12.8, 13.6, 14.4, 15.2, 16], narrow: 2.4, past: 4.5, max: 2.2, lead: 2.5, keepT: 6, every: 0.1,
    near: 2048, walkTop: 0.85, water: 0.45, more: 10 },
  thrown: { invuln: 2.8, runT: 3, calm: 1.6, mountGrace: 1.5, yaws: [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14], clear: 9, step: 0.75,
    text: ['馬が怯えて離れた', '少し待ってから口笛（B）で呼ぶ'], fight: ['馬が獣に怯えて近づかない', '獣が襲ってこない間に、もう一度口笛（B）'] },
  attack: { near: 12, states: /Tell$|^charging$|^kick$|^scoop$|^gore$|^sweep$|^feint98$|^skid$/ },
  rope: { up: 1.5, big: 30, invuln: 0.6, ranged: ['rock', 'tongue', 'leap', 'lunge', 'spit', 'dive', 'skim', 'grab', 'pebble'], small: ['crab', 'badger', 'hare', 'fox', 'heron', 'deer', 'macaque', 'pheasant'] },
  f: { fish: 2.6 },
  call: { water: 0.42, shore: 0.3, ring: 1, far: 44, dirs: 24, stop: 1.6, depth: 0.5, text: '馬は岸で待っている', none: ['馬が来られる岸がない', '岸に上がってから口笛（B）'] },
  trunk: { pad: 0.12, from: 0.06 },
  slope: { d: 1.0, t: 1.5, again: 8, far: 5, reach: 1.5, steep: 0.6, turn: 1.3, turnT: 0.8,
    text: ['この斜面は馬では登れない', '向きを変えるか、降りて歩く（F）'], wall: ['馬はここを通れない', '向きを変えるか、降りて歩く（F）'] },
  tell: { again: 4, sub: '横へ切るか、駆け抜ける' },
  cam: { edge: 0.78, rate: 2.5, steps: 5 },
  hop: { T: 0.55, H: 0.7, P: 0.22, room: 1.2, again: 6, text: ['ここでは馬は跳ばない', '倒木や低い岩は、向かっていくと跳ぶ'] },
  boat: { text: ['舟の上では跳べない・武器は振れない', 'F で降りる　W で漕ぐ'], again: 30 },
  crag: { text: ['この面は切り立っていて降りられない', '北・西・南の縁に立って T で降りる'] },
  n: { lanes: 0, laneFull: 0, walkHops: 0, thrownSafe: 0, bolts: 0, boltSay: 0, fightSay: 0, mountOk: 0, ropeMiss: 0, ropeFlinch: 0, ropeBig: 0, noPush: 0, smallOff: 0,
    fHorse: 0, fBoth: 0, shore: 0, shoreStop: 0, trunkNo: 0, slopeSay: 0, postFloor: 0, tells: 0, helpClose: 0, cam: 0, hops: 0, hopNo: 0, boatSay: 0, saddleSave: 0, cragSay: 0 },
};
export const BLOW252 = { kind: '' };
export function blow252(kind) { BLOW252.kind = typeof kind === 'string' ? kind : ''; }
export function takeBlow252() { const k = BLOW252.kind; BLOW252.kind = ''; return k; }
export const ROPE252 = { pos: null };
export function rope252(pos) {
  if (!FIX252.on || !pos || ROPE252.pos !== pos) return false;
  FIX252.n.noPush++;
  return true;
}
export function blowRule252(aloft, over, up, kind, heavy, dmg) {
  const R = FIX252.rope;
  if (!FIX252.on || !aloft || !fin(over)) return 0;
  const ranged = !!kind && R.ranged.includes(kind);
  if (!ranged && over >= R.up && fin(up) && up >= R.up) return 1;
  if (heavy && fin(dmg) && dmg >= R.big) return 0;
  return ranged || !heavy ? 2 : 0;
}
export const small252 = (kind) => FIX252.on && FIX252.rope.small.includes(kind);
export function trunkCross252(S, x, z, ax, az) {
  if (!S || !fin(x + z + ax + az)) return false;
  const T = FIX252.trunk, ex = ax - x, ez = az - z, l2 = ex * ex + ez * ez;
  if (!(l2 > 1e-6)) return false;
  for (let i = 0; i < 2; i++) {
    const c = i ? S.up : S.col;
    if (!c || !fin(c.x + c.z + c.r)) continue;
    const t = ((c.x - x) * ex + (c.z - z) * ez) / l2;
    if (!(t > T.from) || !(t < 1)) continue;
    const dx = x + ex * t - c.x, dz = z + ez * t - c.z, m = c.r + T.pad;
    if (dx * dx + dz * dz < m * m) return true;
  }
  return false;
}
export function trunkLine252(list, x, z, ax, az, skip = null) {
  if (!FIX252.on || !list) return false;
  for (let i = 0; i < list.length; i++) if (list[i] !== skip && trunkCross252(list[i], x, z, ax, az)) return true;
  return false;
}
export function shoreSpot252(hx, hz, ok, out) {
  const C = FIX252.call;
  if (!fin(hx + hz) || !ok) return false;
  for (let r = C.ring; r <= C.far; r += C.ring) {
    let best = -1, bd = Infinity;
    for (let k = 0; k < C.dirs; k++) {
      const a = (k / C.dirs) * Math.PI * 2, x = hx + Math.sin(a) * r, z = hz + Math.cos(a) * r;
      if (!ok(x, z)) continue;
      const x2 = hx + Math.sin(a) * (r + 2), z2 = hz + Math.cos(a) * (r + 2), d = ok(x2, z2) ? 0 : 1;
      if (d < bd) { bd = d; best = k; }
    }
    if (best >= 0) { const a = (best / C.dirs) * Math.PI * 2; out.x = hx + Math.sin(a) * (r + (bd === 0 ? 1 : 0)); out.z = hz + Math.cos(a) * (r + (bd === 0 ? 1 : 0)); return true; }
  }
  return false;
}
const DIRS = ['北', '北西', '西', '南西', '南', '南東', '東', '北東'];
export function dir252(dx, dz) {
  if (!fin(dx + dz) || (dx === 0 && dz === 0)) return '';
  const a = Math.atan2(dx, dz), k = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  return DIRS[k];
}
export function stallState252() { return { x: NaN, z: NaN, t: 0, saidT: 1e9, sx: NaN, sz: NaN }; }
export function stall252(W, dt, x, z, reined) {
  const C = FIX252.slope, d = fin(dt) && dt > 0 ? dt : 0;
  if (!W) return false;
  W.saidT = fin(W.saidT) ? W.saidT + d : 1e9;
  if (!FIX252.on || !reined || !fin(x + z)) { W.t = 0; W.x = x; W.z = z; return false; }
  if (!fin(W.x + W.z) || Math.hypot(x - W.x, z - W.z) > C.d) { W.x = x; W.z = z; W.t = 0; return false; }
  W.t += d;
  if (W.t < C.t) return false;
  W.t = 0;
  const far = !fin(W.sx + W.sz) || Math.hypot(x - W.sx, z - W.sz) > C.far;
  if (W.saidT < C.again && !far) return false;
  W.saidT = 0; W.sx = x; W.sz = z;
  return true;
}
export function frame252(cx, cy, cz, lx, ly, lz, px, py, pz, tanV, aspect) {
  const C = FIX252.cam;
  if (!FIX252.on || !fin(cx + cy + cz + lx + ly + lz + px + py + pz) || !(tanV > 0) || !(aspect > 0)) return 0;
  for (let i = 0; i <= C.steps; i++) {
    const w = i / C.steps;
    if (inFrame252(cx, cy, cz, lx + (px - lx) * w, ly + (py - ly) * w, lz + (pz - lz) * w, px, py, pz, tanV, aspect) <= C.edge) return w;
  }
  return 1;
}
export function inFrame252(cx, cy, cz, lx, ly, lz, px, py, pz, tanV, aspect) {
  let fx = lx - cx, fy = ly - cy, fz = lz - cz;
  const fl = Math.hypot(fx, fy, fz);
  if (!(fl > 1e-6)) return Infinity;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, rz = fx;
  const rl = Math.hypot(rx, rz);
  if (!(rl > 1e-6)) return Infinity;
  rx /= rl; rz /= rl;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const vx = px - cx, vy = py - cy, vz = pz - cz;
  const d = vx * fx + vy * fy + vz * fz;
  if (!(d > 0.05)) return Infinity;
  const nx = (vx * rx + vz * rz) / (d * tanV * aspect), ny = (vx * ux + vy * uy + vz * uz) / (d * tanV);
  return Math.max(Math.abs(nx), Math.abs(ny));
}
export function fishSpot252(hx, hz, facing, out) {
  const d = FIX252.f.fish;
  out[0] = hx + Math.sin(facing) * d; out[1] = hz + Math.cos(facing) * d;
  if (!fin(out[0] + out[1])) { out[0] = hx; out[1] = hz; }
  return out;
}
export function readout252(extra) {
  const o = { on: FIX252.on, n: { ...FIX252.n } };
  return extra ? Object.assign(o, extra) : o;
}
