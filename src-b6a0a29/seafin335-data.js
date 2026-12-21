const Q = typeof location !== 'undefined' ? location.search : '';
export const SEAFIN335 = {
  on: !/[?&]seafin335=0\b/.test(Q),
  cape: {
    E: [118, 160], fe: [8, 9],
    zf: [80, 85], zt: [101, 106],
    foot: 87.2,
    bay: { cell: 11, m: 2.6, turn: 0.4 }, jag: [1.0, 0.19],
    cleft: { cell: 9.5, p: 0.88, m: [2.6, 4.6], hw: [1.7, 3.0], cone: 2.4 },
    talus: [1.5, 4.2, 0.74, 1.6],
    ledge: [[0.33, 0.1, 4.0, 0.11, 0.64], [0.68, 0.1, 3.0, 0.12, 0.54]],
    joint: { cell: 6.5, h: 0.16 },
    riser: [1.8, 3.4], rough: [0.55, 0.34], brink: [1.1, 3.0],
    top: 103, base: 80,
    way: [7.5, 13],
    keep: [[112.2, -41, 6, 12]],
    fall: { gap: 2.6, p: 0.85, out: 1.3, zMin: 80.5, space: 0.85, kinds: [['RockC', 0.22, 1.0, 1.6], ['Boulder', 0.26, 1.05, 1.9], ['Outcrop', 0.12, 0.85, 1.25], ['Slab', 0.16, 0.9, 1.4], ['RockA', 0.24, 0.7, 1.2]],
      small: [['RockB', 0.5, 0.5, 0.9], ['Rock', 0.5, 0.42, 0.75]] },
  },
  meat: { id: 'shioMeat335', dish: 'hamayaki335', n: 1, broken: 2 },
  breath: 20,
  fire: { at: [-114.6, -37.6], yaw: 0.6, scale: 1.1, r: 0.6, y: 0.1, tongues: [[0, 0, 2.1, 0.21], [0.22, 0.12, 1.6, 0.53], [-0.2, -0.12, 1.45, 0.79]],
    near: 110, sound: 18 },
  fireLine: '浜の焚き火は好きに使っていいよ。大潮招きの身は殻ごと焼くと甘くなる。食べてから潜ると、不思議と息が長く続くんだ。',
  people: { near: 12, margin: 6, calm: 3, run: 1.7, walk: 1.1, turn: 4, bob: 0.035, sway: 0.05, stride: 4.5,
    safe: { ama332: [-106.8, -47.6], iso332: [-111.5, 103.5], mi332: [-160.5, 131] } },
  call: { who: 'mi332', line: '干潟の主が出たぞ！', sub: '岬の見張りの声。引き潮の干潟に大潮招きが出てきた', ms: 3800, show: -46, reset: 120 },
  map: { crab331: [-28, 0] },
};
export const meat335 = (broken, on = SEAFIN335.on) => (on ? (broken ? SEAFIN335.meat.broken : SEAFIN335.meat.n) : 0);
export const breath335 = (kind, on = SEAFIN335.on) => (on && kind === 'breath' ? SEAFIN335.breath : 0);
export function placeName335(p, on = SEAFIN335.on) {
  const o = on && p && SEAFIN335.map[p.id];
  if (o) return [p.at[0] + o[0], p.at[1] + o[1]];
  return [p.at[0], p.at[1] + (p.id === 'camp' ? -17.5 : 5.5)];
}
export function step335(s, at, home, safe, crab, dt) {
  const C = SEAFIN335.people;
  if (!(dt > 0) || !Number.isFinite(at[0] + at[1])) return false;
  const dc = crab && crab.on && Number.isFinite(crab.x + crab.z) ? Math.hypot(crab.x - at[0], crab.z - at[1]) : Infinity;
  if (dc < C.near) { s.mode = 'away'; s.calm = 0; }
  else if (s.mode === 'away') { s.calm = dc > C.near + C.margin ? (s.calm || 0) + dt : 0; if (s.calm >= C.calm) s.mode = 'back'; }
  const to = s.mode === 'away' ? safe : s.mode === 'back' ? home : null;
  if (!to) return false;
  const dx = to[0] - at[0], dz = to[1] - at[1], l = Math.hypot(dx, dz), v = (s.mode === 'away' ? C.run : C.walk) * dt;
  if (l <= v || l < 1e-3) { at[0] = to[0]; at[1] = to[1]; if (s.mode === 'back') s.mode = 'home'; return false; }
  at[0] += dx / l * v; at[1] += dz / l * v; s.head = Math.atan2(dx, dz);
  return true;
}
