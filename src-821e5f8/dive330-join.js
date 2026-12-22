import { DIVE330, LIVE330 } from './dive330.js';
import { diveSound330, diveEvent330 } from './dive330-audio.js';
import { out330, PEARL330, breathMax330, pearls330, pearlNear330, cleanDive330 } from './dive330-data.js';
const R = 15, LEN = 2 * Math.PI * R;
export function joinDive330({ view, hunter, post, project, fx, toast, teach, G, save, speared, bonus = null }) {
  let life = null;
  const maxOf = (p) => breathMax330(p) + (bonus ? Math.max(0, +bonus() || 0) : 0);
  const own = () => (G.dive330 && typeof G.dive330 === 'object' ? G.dive330 : (G.dive330 = { p: 0, n: 0, deep: 0 }));
  const near = () => (LIVE330.under ? pearlNear330(hunter.pos.x, hunter.pos.y + 0.45, hunter.pos.z, own().p) : -1);
  const el = document.createElement('div'); el.id = 'breath330'; el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;pointer-events:none;opacity:0;transition:opacity .25s;z-index:6;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55))';
  el.innerHTML = `<svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="${R}" fill="rgba(6,26,32,.38)" stroke="rgba(230,245,245,.2)" stroke-width="4"/><circle class="b" cx="22" cy="22" r="${R}" fill="none" stroke="#d9f4f2" stroke-width="4" stroke-linecap="butt" stroke-dasharray="${LEN.toFixed(2)}" transform="rotate(-90 22 22)"/></svg>`;
  document.body.appendChild(el);
  const arc = el.querySelector('.b'), L = LIVE330; let shown = false, last = -1, red = false, air = 3;
  return {
    hud(dt, at) {
      const want = DIVE330.on && hunter.state === 'swim' && (L.under || L.breath < L.max - 0.05);
      if (want !== shown) { shown = want; el.style.opacity = want ? '1' : '0'; }
      if (!want) return;
      const k = Math.max(0, Math.min(1, L.breath / L.max)), r = L.out || L.breath < DIVE330.warn;
      if (Math.abs(k - last) > 0.002) { last = k; arc.style.strokeDashoffset = (LEN * (1 - k)).toFixed(2); }
      if (r !== red) { red = r; arc.style.stroke = r ? '#f0a06a' : '#d9f4f2'; }
      project(at, el);
    },
    set life(v) { life = v; if (life) life.layPearls(own().p); }, get life() { return life; },
    refresh() { const was = L.max; L.max = maxOf(own().p); L.breath = L.under ? Math.max(0, Math.min(L.max, L.breath + L.max - was)) : L.max; return L.max; },
    load(s) { const c = cleanDive330(s) || { p: 0, n: 0, deep: 0 }; G.dive330 = c; L.max = maxOf(c.p); L.breath = L.max; if (life) life.layPearls(c.p); },
    prompt: () => (near() >= 0 ? '<kbd>F</kbd> 真珠を拾う' : ''),
    interact() {
      if (!L.under) return false; const i = near(), o = own(); if (i < 0) return true;
      o.p |= 1 << i; L.max = maxOf(o.p); L.breath = Math.min(L.max, L.breath + 12); if (life) life.layPearls(o.p); diveEvent330('pearl');
      const n = pearls330(o.p), all = PEARL330.list.length; toast(`真珠を拾った（${n}／${all}）`, n === all ? `潮見の浦の真珠をすべて見つけた。息は${L.max}秒` : `息が長く続くようになった（${L.max}秒）`); save('dive330 pearl ' + (i + 1)); return true;
    },
    life330(dt, cam) { if (!life) return; if (L.d > 0 && hunter.state === 'swim') out330(hunter.pos, hunter.pos.y); life.frame(dt, cam, view.under, hunter); const o = own(); if (L.d > (o.deep || 0)) o.deep = Math.round(L.d * 10) / 10; },
    event(e) {
      if (e.kind === 'stab') { const f = life && life.strike(hunter); if (f) { diveEvent330('hit'); view.stain(f.x, f.y, f.z); view.bubble(f.x, f.y, f.z, 12, 0.2, 0.008, 0.2); own().n++; speared(f.id, f.cm); } return; }
      diveEvent330(e.kind, e.k || 1);
      const p = hunter.pos, f = hunter.facing, hx = p.x + Math.sin(f) * 0.75, hz = p.z + Math.cos(f) * 0.75;
      if (e.kind === 'down') { fx('in', e); view.bubble(hx, e.W - 0.6, hz, 26, 0.4, 0.011, 0.5); if (!teach.seen) teach.show(); if (!this.told) { this.told = true; toast('もぐった', '左クリックで魚を突ける。そっと寄れば逃げない。きらりと光るのは真珠'); } }
      else if (e.kind === 'up') fx('out', e);
      else if (e.kind === 'thrust') view.bubble(hx, p.y + 0.95, hz, 4, 0.1, 0.006, 0.15);
      else if (e.kind === 'stroke' && Math.random() < 0.5) view.bubble(hx, p.y + 1.1, hz, 2, 0.15, 0.006, 0.3);
      else if (e.kind === 'spent') { view.bubble(hx, p.y + 1.2, hz, 30, 0.14, 0.013, 1.1); toast('息が切れた', '体は勝手に浮いていく。水面に出れば息はすぐ戻る'); }
      else if (e.kind === 'warn') toast('息が苦しい', 'Space で水面へ');
    },
    sound(dt) {
      diveSound330(dt, !!L.lens && view.under, L.under ? L.breath : 99, L.d);
      if (L.under) { air -= dt; if (air <= 0) { air = 3.2 + 2.4 * Math.random(); const p = hunter.pos, f = hunter.facing; view.bubble(p.x + Math.sin(f) * 0.8, p.y + 1.25, p.z + Math.cos(f) * 0.8, 5, 0.05, 0.01, 0.5); diveEvent330('breath'); } } else air = 2;
    },
    frame(dt, W, still, sunK, gl) { const on = view.frame(dt, W, still, sunK, gl); post.under330 = on ? 1 : 0; if (on) post.shaftStrength = 0; return on; },
    after() { view.after(); },
  };
}
