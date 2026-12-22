const Q = typeof location !== 'undefined' ? location.search : '';
const fin = Number.isFinite;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const FIX256 = {
  on: !/[?&]fix256=0\b/.test(Q),
  small: ['crab', 'juvenile', 'badger', 'hare', 'fox', 'heron', 'deer', 'macaque', 'pheasant', 'tanuki', 'piglet', 'duck', 'otter'],
  far: 60,
  bear: { bluff: ['熊が岸から威嚇している', '流れに乗って離れれば追ってこない'], tell: ['熊が前足を振り上げた', '漕いで岸を離れる'], again: 6 },
  dodge: 0.9,
  beach: { x: -5.2, z: 247.1, r: 7.5 },
  back: { near: 9, leave: 22, far: 45, out: 8,
    text: ['舟は上げ場に置いていく', '川の衆が舟出し場へ運び上げる　帰りは川床の石積みをたどる'] },
  cairns: [[-9.6, 239.5], [-10.4, 226], [-10.6, 212], [-10.6, 198], [-10.6, 185], [-13.8, 174.5], [-5.4, 153.6], [-7.2, 146.2]],
  mark: 'fix256:path', markAt: [-10.4, 205],
  call: { up: 2.0, room: 2.6, wall: 3.0, high: 3.0, text: ['馬は崖の上で待っている', '低い岸から上がって歩いて行く'] },
  shy: { near: 12, cone: 1.75, slow: 3.5, hold: 0.7, cd: 1.5, turn: 0.55, text: ['馬がイノシシをかわした', '止まらずに駆け抜ける'] },
  after: { near: 22, t: 40, bolt: ['馬はまだ怯えている', '落ち着くまで少し待つ　それから F か B'], come: ['馬を呼び戻した', '来たら F で乗る'],
    prompt: '<kbd>F</kbd> 馬を呼び戻す' },
  shove: { wait: 0.35, v: 1.3, t: 1.6, r: 2.4, dirs: 12, turn: 0.9, slow: 0.25 },
  limb: { near: 9, text: ['太い枝にも鉤縄が掛かる', '輪の下がった枝を見上げて狙う　真下や遠すぎると掛からない'] },
  n: { limbSay: 0, smallOff: 0, bearBluff: 0, bearSwipe: 0, paddleDodge: 0, paddleSeat: 0, beachOff: 0, outSay: 0, back: 0, cairns: 0, mark: 0, callLow: 0,
    shies: 0, shyMiss: 0, afterBolt: 0, afterCome: 0, shoves: 0, nan: 0 },
};
export const small256 = (kind) => FIX256.on && FIX256.small.includes(kind);
export function beach256(x, z) {
  const B = FIX256.beach;
  if (!FIX256.on || !fin(x + z)) return false;
  return Math.hypot(x - B.x, z - B.z) < B.r;
}
export function paddleBlow256(kind, strokeAgo) {
  if (!FIX256.on) return '';
  if (small256(kind)) return 'off';
  if (fin(strokeAgo) && strokeAgo >= 0 && strokeAgo <= FIX256.dodge) return 'dodge';
  return 'seat';
}
export function bearBluff256(dist, bluffStop) {
  return FIX256.on && fin(dist) && fin(bluffStop) && dist >= bluffStop;
}
export function outBack256(aboard, dBoatOut, dHunterBoat, seen, dBoatHome) {
  const K = FIX256.back;
  if (!FIX256.on || aboard || !fin(dBoatOut + dHunterBoat + dBoatHome)) return false;
  if (dBoatOut > K.near || dBoatHome < 3) return false;
  if (dHunterBoat <= K.leave) return false;
  return !seen || dHunterBoat > K.far;
}
export function lowBank256(g, y) {
  if (!FIX256.on) return true;
  if (!fin(g) || !fin(y)) return false;
  return g <= y + FIX256.call.up;
}
export function openBank256(ground, x, z, y) {
  if (!FIX256.on) return true;
  const C = FIX256.call;
  if (!ground || !fin(x + z + y)) return false;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, g = ground(x + Math.sin(a) * C.room, z + Math.cos(a) * C.room);
    if (fin(g) && g > y + C.wall) return false;
  }
  return true;
}
export function shyCone256(hx, hz, yaw, bx, bz) {
  const S = FIX256.shy;
  if (!FIX256.on || !fin(hx + hz + yaw + bx + bz)) return false;
  const dx = bx - hx, dz = bz - hz, d = Math.hypot(dx, dz);
  if (!(d < S.near)) return false;
  if (d < 1.2) return true;
  return Math.abs(wrap(Math.atan2(dx, dz) - yaw)) <= S.cone;
}
export function shySide256(hx, hz, yaw, bx, bz) {
  const dx = bx - hx, dz = bz - hz, rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const s = dx * rx + dz * rz;
  return fin(s) && s > 0 ? -1 : 1;
}
export function shyState256() { return { t: 0, cd: 0, on: false, side: 1, turn: 0 }; }
export function shyStep256(Y, dt, attacking, front) {
  const S = FIX256.shy, d = fin(dt) && dt > 0 ? dt : 0;
  if (!Y) return false;
  Y.cd = fin(Y.cd) ? Math.max(0, Y.cd - d) : 0;
  Y.turn = fin(Y.turn) ? Math.max(0, Y.turn - d) : 0;
  if (!FIX256.on) { Y.t = 0; Y.on = false; return false; }
  if (attacking && Y.on) { Y.t = S.hold; return false; }
  if (!attacking) { Y.t = fin(Y.t) ? Math.max(0, Y.t - d) : 0; if (!(Y.t > 0)) Y.on = false; return false; }
  if (!front || Y.cd > 0) return false;
  Y.on = true; Y.t = S.hold; Y.cd = S.cd; Y.turn = 0.3;
  FIX256.n.shies++;
  return true;
}
export function shoveState256() { return { t: 0, push: 0, dx: 0, dz: 0 }; }
export function shove256(W, B, back, aground, depth, dt, flowX, flowZ) {
  const C = FIX256.shove, d = fin(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
  if (!W || !B || !FIX256.on || !(d > 0)) return false;
  if (!back) { W.t = 0; W.push = 0; return false; }
  if (W.push > 0) {
    W.push -= d;
    const k = clamp(W.push / 0.3, 0, 1) * 0.7 + 0.3;
    const nx = B.x + W.dx * C.v * k * d, nz = B.z + W.dz * C.v * k * d;
    if (!fin(nx + nz)) { FIX256.n.nan++; W.push = 0; return false; }
    if (depth(nx, nz) + 1e-3 < depth(B.x, B.z)) { W.push = 0; return false; }
    B.x = nx; B.z = nz;
    if (fin(flowX + flowZ) && Math.hypot(flowX, flowZ) > 0.05) {
      const err = wrap(Math.atan2(flowX, flowZ) - B.yaw);
      B.yaw = wrap(B.yaw + clamp(err, -C.turn * d, C.turn * d));
    }
    B.vx *= C.slow; B.vz *= C.slow;
    return true;
  }
  if (!aground) { W.t = 0; return false; }
  W.t += d;
  if (W.t < C.wait) return false;
  const d0 = depth(B.x, B.z);
  let best = -1, bd = d0 + 0.02;
  for (let i = 0; i < C.dirs; i++) {
    const a = (i / C.dirs) * Math.PI * 2, x = B.x + Math.sin(a) * C.r, z = B.z + Math.cos(a) * C.r, v = depth(x, z);
    if (fin(v) && v > bd) { bd = v; best = i; }
  }
  W.t = 0;
  if (best < 0) return false;
  const a = (best / C.dirs) * Math.PI * 2;
  W.dx = Math.sin(a); W.dz = Math.cos(a); W.push = C.t;
  FIX256.n.shoves++;
  return true;
}
export function limbNear256(list, x, z) {
  if (!FIX256.on || !list || !fin(x + z)) return false;
  const r = FIX256.limb.near;
  for (let i = 0; i < list.length; i++) {
    const c = list[i] && list[i].col;
    if (c && fin(c.x + c.z) && Math.hypot(c.x - x, c.z - z) < r) return true;
  }
  return false;
}
export const FIX256_MARKS = {
  'fix256:path': { page: '', place: true, seal: '石', tag: '川床の帰り道', sub: '石積みをたどる', label: '川床の帰り道',
    text: '舟の上げ場から川床を上流へ歩き、浅瀬を渡って舟出し場の道へ戻る。乾いた川床に石積みが続いている。' },
};
export function readout256(extra) {
  const o = { on: FIX256.on, n: { ...FIX256.n } };
  return extra ? Object.assign(o, extra) : o;
}
