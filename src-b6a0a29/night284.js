import * as THREE from 'three';
import { WEAPONS } from './rules.js';
import { NIGHT284, aims284, fight284, fightLine284 } from './night284-data.js';
export function makeNight284(c) {
  if (!NIGHT284.on) return null;
  const { d, hunter, Bz } = c;
  const Z = { F: fight284(), last: null, fights: 0 };
  const aimP = new THREE.Vector3();
  const reach = () => { const w = WEAPONS[hunter.weaponId]; return w && Number.isFinite(w.reach) ? w.reach : 2.3; };
  const dist = () => Math.hypot(Bz.x - hunter.pos.x, Bz.z - hunter.pos.z);
  Z.aim = () => {
    if (!c.visible()) return null;
    const a = Math.atan2(Bz.x - hunter.pos.x, Bz.z - hunter.pos.z) - hunter.facing;
    if (!aims284(Bz.state, dist(), reach(), Math.atan2(Math.sin(a), Math.cos(a)))) return null;
    return aimP.set(Bz.x, Bz.y, Bz.z);
  };
  const inFight = () => Bz.noticed && Bz.state !== 'off' && Bz.state !== 'roam' && Bz.state !== 'home' && Bz.state !== 'dead';
  Z.frame = (dt) => {
    const F = Z.F;
    if (!F.on) { if (inFight() && Bz.state !== 'dying') { Z.F = fight284(); Z.F.on = true; Z.fights++; } return; }
    if (Bz.state === 'dying') return;
    if (!inFight() || hunter.state === 'dead') { Z.end(false); return; }
    F.t += dt;
  };
  Z.cut = (landed, dmg) => {
    const F = Z.F; if (!F.on) { if (!landed) return; Z.F = fight284(); Z.F.on = true; Z.fights++; }
    const G = Z.F; G.tried++;
    if (landed) { G.landed++; G.dmg += dmg; G.hits.push(dmg); }
  };
  Z.near = () => c.visible() && dist() <= reach() + 3;
  Z.attack = (kind) => { const F = Z.F; if (!F.on) return; if (kind === 'lunge') F.leaps++; else if (kind === 'claw') F.claws++; else F.bursts++; };
  Z.blow = (dmg) => { const F = Z.F; if (!F.on) return; F.blows++; F.taken += dmg; };
  Z.dodged = () => { if (Z.F.on) Z.F.dodged++; };
  Z.end = (killed) => {
    const F = Z.F; if (!F.on) return;
    F.on = false; F.done = true; F.killed = !!killed; F.hp = hunter.hp; F.bhp = Bz.hp;
    Z.last = F;
    d.log?.(fightLine284(F) + (killed ? ' killed' : ' broken off'));
  };
  if (typeof window !== 'undefined') window.__night284 = Z;
  return Z;
}
