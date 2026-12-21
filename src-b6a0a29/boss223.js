const Q223 = typeof location !== 'undefined' ? location.search : '';
export const BOSS223 = {
  on: !/[?&]bossfix223=0\b/.test(Q223),
  grace: { min: 4, move: 4 },
};
const FIGHT = { nushi: false, hihi: false, oni: false, apex: false, serpent: false, eagle: false, gama: false, stag: false, lord: false, shiomane: false };
export function fight223(id, on) {
  if (Object.hasOwn(FIGHT, id)) FIGHT[id] = !!on;
}
export function busy223(id) {
  if (!BOSS223.on) return false;
  for (const k in FIGHT) if (k !== id && FIGHT[k]) return true;
  return false;
}
export function fighter223() {
  for (const k in FIGHT) if (FIGHT[k]) return k;
  return '';
}
export function clearFights223() { for (const k in FIGHT) FIGHT[k] = false; }
export const SIGN225 = { wait: 25 };
const SIGNH = { hold: false };
export function setSignHold225(on) { SIGNH.hold = !!on; }
export function signHeld225() { return SIGNH.hold || fighter223() !== ''; }
export function signTick225(s, dt) {
  if (!s) return false;
  const d = Number.isFinite(dt) && dt > 0 ? dt : 0;
  if (!(s.lineT > 0)) { s.lineW = 0; return false; }
  if (signHeld225()) {
    s.lineW = (Number.isFinite(s.lineW) ? s.lineW : 0) + d;
    if (s.lineW > SIGN225.wait) { s.lineT = 0; s.lineW = 0; }
    return false;
  }
  s.lineT -= d;
  return s.lineT > 0;
}
const HUD = { owner: '' };
export function hudClaim223(id, el) {
  if (HUD.owner && HUD.owner !== id) return false;
  if (HUD.owner !== id) { HUD.owner = id; if (el && el.dataset) el.dataset.owner = id; }
  return true;
}
export function hudRelease223(id, el) {
  if (HUD.owner !== id) return false;
  HUD.owner = '';
  if (el && el.dataset) el.dataset.owner = '';
  return true;
}
export const hudOwner223 = () => HUD.owner;
export function hudReset223(el) { HUD.owner = ''; if (el && el.dataset) el.dataset.owner = ''; }
export function camPick223(id, prev, own) {
  if (own && HUD.owner === id) return own;
  return prev || own || null;
}
export function graceState223() { return { on: false, t: 0, x: 0, z: 0 }; }
export function graceStart223(g, x, z) {
  if (!g) return g;
  g.on = BOSS223.on && Number.isFinite(x) && Number.isFinite(z);
  g.t = 0; g.x = Number.isFinite(x) ? x : 0; g.z = Number.isFinite(z) ? z : 0;
  return g;
}
export function graceHolds223(g, dt, x, z) {
  if (!g || !g.on) return false;
  if (Number.isFinite(dt) && dt > 0) g.t += dt;
  const moved = Number.isFinite(x) && Number.isFinite(z) ? Math.hypot(x - g.x, z - g.z) : 0;
  if (g.t >= BOSS223.grace.min && moved >= BOSS223.grace.move) g.on = false;
  return g.on;
}
