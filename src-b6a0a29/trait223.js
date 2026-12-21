import { traitOf } from './rules.js';
import { chainState, chainTick, chainSwing, chainMul } from './apex220-data.js';
import { drainHeal221 } from './serpent221-data.js';
import { windReach222 } from './eagle222-data.js';
import { keenMul226 } from './genzo226.js';
import { counterState233, counterTick233, counterMul233 } from './beast233-data.js';
import { oilState227, oilTick227 } from './area227-data.js';
import { REVISIT234, scarMul234, rainMul234 } from './revisit234-data.js';
import { recCut258 } from './revisit258-data.js';
import { OIKAKU260, dismountState260, dismountTick260 } from './oikaku260-data.js';
const fin = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function createTraits223(d) {
  const { hunter, G } = d;
  const chain = chainState();
  const tally = { chainMax: 1, drained: 0, wind: 0, gusts: 0, keen: 0, oil: 0, counter: 0, scar: 0, rain: 0 };
  const counter = counterState233();
  const oil = oilState227();
  const dis = dismountState260();
  let oilShown = 0;
  const rec = { on: false, hs: 0, dm: 1, k: 1, chain: false, drain: null, charge: 0, reach: 0, add: 0, keen: 1, counter: 1, rv: 1, rvName: '' };
  const leafOpt = { speed: 3, up: 0.6, spread: 0.5, dir: null };
  const emberOpt = { speed: 1.2, up: 1.6, spread: 0.3 };
  function tick(dt) {
    chainTick(chain, dt, hunter.hp);
    counterTick233(counter, dt, hunter.state === 'dodge', traitOf(hunter.weaponId).counter);
    if (OIKAKU260.on) { const m = d.mount ? d.mount() : null; dismountTick260(dis, dt, !!(m && m.riding), m ? m.speed : 0, hunter.state === 'swing' || hunter.state === 'charge', traitOf(hunter.weaponId).dismount); }
    const oq = traitOf(hunter.weaponId).oil;
    if (!oq || hunter.state === 'dead') { oil.last = NaN; oil.since = 0; oil.acc = 0; oilShown = 0; return; }
    const n = oilTick227(oil, dt, hunter.hp, hunter.maxHp, oq);
    if (n > 0 && Number.isFinite(hunter.hp)) {
      hunter.hp = Math.min(hunter.maxHp, hunter.hp + n);
      tally.oil += n; oilShown += n;
      if (oilShown >= 4 || hunter.hp >= hunter.maxHp) {
        const p = handPoint(d.v1);
        d.addFloat?.('油 +' + Math.max(1, Math.round(oilShown)), d.v2.copy(p).setY(p.y + 0.9), '');
        d.particles?.burst('ember', p, 2, emberOpt);
        oilShown = 0;
      }
    }
  }
  function handPoint(out) {
    if (hunter.socket && hunter.socket.getWorldPosition) return hunter.socket.getWorldPosition(out);
    return out.copy(hunter.pos).setY(hunter.pos.y + 1.4);
  }
  function pre(e) {
    rec.on = false;
    if (!e) return false;
    const tr = traitOf(hunter.weaponId);
    if (!tr || !(tr.chain || tr.drain || tr.wind || tr.keen || tr.counter || (REVISIT234.on && (tr.scar || tr.rain)) || (OIKAKU260.on && tr.dismount))) return false;
    rec.on = true; rec.hs = G.hitstop; rec.dm = e.dmgMul; rec.k = 1; rec.chain = !!tr.chain; rec.drain = tr.drain || null;
    rec.dis = false;
    if (OIKAKU260.on && tr.dismount && dis.armed) { e.charge = 1; rec.dis = true; dis.armed = false; dis.n++; tally.dis = (tally.dis || 0) + 1; }
    rec.charge = fin(e.charge); rec.reach = e.reach; rec.add = 0;
    if (rec.chain) { rec.k = chainMul(chain); e.dmgMul = fin(e.dmgMul, 1) * rec.k; }
    rec.keen = tr.keen ? keenMul226(rec.charge, tr.keen) : 1;
    if (rec.keen !== 1) e.dmgMul = fin(e.dmgMul, 1) * rec.keen;
    rec.counter = tr.counter ? counterMul233(counter, tr.counter) : 1;
    if (rec.counter !== 1) e.dmgMul = fin(e.dmgMul, 1) * rec.counter;
    rec.rv = 1; rec.rvName = '';
    if (REVISIT234.on && tr.scar) { rec.rv = scarMul234(tr, hunter.hp, hunter.maxHp); rec.rvName = '古'; }
    else if (REVISIT234.on && tr.rain) { rec.rv = rainMul234(tr, REVISIT234.rainNow); rec.rvName = '雨'; }
    if (rec.rv !== 1) e.dmgMul = fin(e.dmgMul, 1) * rec.rv;
    if (tr.wind && Number.isFinite(e.reach)) {
      const add = windReach222(rec.charge, tr.wind);
      if (add > 0) {
        rec.add = add; e.reach += add; tally.gusts++;
        const f = hunter.facing, p = hunter.pos, r0 = rec.reach, dir = d.v2.set(Math.sin(f), 0.2, Math.cos(f));
        leafOpt.dir = dir;
        for (let i = 0; i < 3; i++) {
          const dd = r0 + add * (i + 1) / 3, x = p.x + Math.sin(f) * dd, y = p.y + 0.9, z = p.z + Math.cos(f) * dd;
          if (Number.isFinite(x + y + z)) d.particles?.burst('leaf', d.v1.set(x, y, z), 2, leafOpt);
        }
        d.sfx?.eagleGust222?.(0.35 + 0.4 * rec.charge);
      }
    }
    return true;
  }
  function post(e) {
    if (!rec.on) return;
    rec.on = false;
    if (e) { e.dmgMul = rec.dm; if (rec.add > 0) e.reach = rec.reach; }
    const landed = G.hitstop !== rec.hs && G.hitstop > 0;
    if (rec.chain) {
      chainSwing(chain, landed);
      if (landed && rec.k > 1.001) {
        tally.chainMax = Math.max(tally.chainMax, rec.k);
        const p = handPoint(d.v1);
        d.addFloat?.('連 x' + rec.k.toFixed(1), d.v2.copy(p).setY(p.y + 1.1), rec.k >= 1.3 ? 'head' : '');
      }
    }
    if (rec.add > 0 && landed) tally.wind++;
    if (rec.dis && landed) {
      tally.disHit = (tally.disHit || 0) + 1;
      const p = handPoint(d.v1);
      d.addFloat?.('追 満溜め', d.v2.copy(p).setY(p.y + 1.2), 'head');
      d.particles?.burst('spark', p, 10, emberOpt);
      d.shock?.spawn(d.v2.copy(hunter.pos).setY(hunter.pos.y + 0.1), 1.4, 0xffc070);
      d.sfx?.chargeFull?.();
    }
    if (landed) { const cut = recCut258(hunter.weaponId, rec.charge); if (cut > 0) { hunter.cut258 = cut; tally.rec258 = (tally.rec258 || 0) + 1; } }
    if (rec.keen > 1 && landed) tally.keen++;
    if (rec.rv > 1 && landed) {
      if (rec.rvName === '古') tally.scar++; else tally.rain++;
      const p = handPoint(d.v1);
      d.addFloat?.(rec.rvName + ' x' + rec.rv.toFixed(2), d.v2.copy(p).setY(p.y + 1.1), 'head');
    }
    if (rec.counter > 1 && landed) {
      counter.left = 0; counter.n++; tally.counter++;
      const p = handPoint(d.v1);
      d.addFloat?.('角 x' + rec.counter.toFixed(2), d.v2.copy(p).setY(p.y + 1.1), 'head');
    }
    if (rec.drain && landed && hunter.state !== 'dead') {
      const n = drainHeal221(rec.charge, hunter.hp, hunter.maxHp, rec.drain);
      if (n > 0) {
        hunter.hp = Math.min(hunter.maxHp, hunter.hp + n);
        tally.drained += n;
        const p = handPoint(d.v1);
        d.addFloat?.('呑 +' + n, d.v2.copy(p).setY(p.y + 1.0), n >= 6 ? 'head' : '');
        d.particles?.burst('ember', p, 3 + Math.round(n / 2), emberOpt);
      }
    }
  }
  const api = { tick, pre, post, chain, counter, tally, dis, get chainK() { return chainMul(chain); } };
  if (typeof window !== 'undefined') window.__trait223 = api;
  return api;
}
