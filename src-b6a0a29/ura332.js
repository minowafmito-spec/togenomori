import * as THREE from 'three';
import { ITEMS } from './rules.js';
import { SEA329, TIDE329 } from './sea329.js';
import { CRAB331, window331 } from './crab331-data.js';
import { PEARL330, pearls330 } from './dive330-data.js';
import {
  URA332, PEOPLE332, REQ332, KEYS332, LINES332, fresh332, reqById332, personById332, offerFor332, progress332, accept332,
  count332, turnIn332, hasKey332, breath332, done332, talk332, tideRead332, tideText332, tideShort332, tideSay332, minKey332,
} from './ura332-data.js';
import { SEAFIN333, isogiBake333 } from './seafin333.js';
import { SEAFIN335 } from './seafin335-data.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nameOf = (id) => (id in ITEMS ? ITEMS[id].short || ITEMS[id].name : id);
const IDS = new Set(PEOPLE332.map((p) => p.id));
const CSS = `
#ura332 { display: none; margin-top: 7px; padding-top: 4px; max-width: 250px; border-top: 1px solid rgba(232, 220, 196, .35); font-size: 12px; line-height: 1.6;
  color: #efe5d0; transition: opacity .9s ease; }
#ura332.on { display: block; }
#ura332.dim { opacity: .42; }
#ura332 > small { display: block; color: #bfae8f; font-size: 10px; letter-spacing: .3em; }
#ura332 .r { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: .04em; }
#ura332 .r i { font-style: normal; color: #bfae8f; font-size: 11px; margin-left: .7em; }
#ura332 .r.ready { color: #fff4dc; text-shadow: 0 1px 2px rgba(0,0,0,.9), 0 0 9px rgba(255, 196, 120, .45); }
#ura332 .r.ready::before { content: '◆ '; color: #f3d28a; font-size: 9px; }
body.hud108 #ura332 { font-size: 11.5px; border-top-color: rgba(232, 220, 196, .22); }
body.hud108 #ura332 > small { font-size: 9px; letter-spacing: .36em; }
body.touch #ura332 > small, body.touch #ura332 .r:not(.top) { display: none; }
@media (max-width: 760px) { #ura332 .r:not(.top) { display: none; } }
#tide332 { display: none; margin-top: 6px; max-width: 290px; font-size: 12px; line-height: 1.5; letter-spacing: .04em; color: #e3ece8;
  text-shadow: 0 1px 2px rgba(0,0,0,.85); }
#tide332 span { white-space: nowrap; } /* (the longest line, 「満ち潮　干潟の主が出ている　あと一分足らず」, was cut to 「…」 at 290px: now it breaks between its parts) */
#tide332.on { display: block; }
#tide332 b { font-family: "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif; font-weight: 600; font-size: 11px; letter-spacing: .24em; color: #a9d2cc; margin-right: .6em; }
#tide332.out { color: #fff1d6; }
#tide332.out b { color: #f3d28a; }
body.hud108 #tide332 { font-size: 11.5px; }
`;
export function createUra332(d) {
  const S = () => (d.G.ura332 && typeof d.G.ura332 === 'object' ? d.G.ura332 : (d.G.ura332 = fresh332()));
  const tmp = new THREE.Vector3(), tmpC = new THREE.Color();
  const grp = new THREE.Group(); grp.name = 'Ura332People'; grp.visible = false;
  d.scene.add(grp);
  const on = (need) => (need === 'dive' ? !!d.mods.dive : need === 'fish' ? !!d.mods.fish : need === 'crab' ? !!d.mods.crab : false);
  const lordOn = () => { const c = d.mods.crab; return !!c && c.alive !== false; };
  const st = {
    shown: false, placed: false, sig: NaN, prev: null, rows: [], html: '', on: null, bright: 0, dim: null, ob: null, obId: '', boost: 0,
    tideT: 0, tideKey: -1, tideOn: null, tideOut: null, win: null, R: { ebb: false, open: false, left: 0, wait: NaN }, text: '', mark: null,
    people: PEOPLE332.map((def) => ({ def, n: null, kind: '', tag: null, tagKind: '', shown: false, x: -1, y: -1, target: new THREE.Vector3(def.pos[0], 0, def.pos[1]) })),
    map: PEOPLE332.map((def) => ({ id: def.id, name: def.name, pos: def.pos.slice(), sub: '潮見の浦の人', text: def.text })),
  };
  const pearls = () => { const p = d.G.dive330; return st.boost + pearls330(p && typeof p === 'object' ? p.p : 0); };
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const bars = document.querySelector('#hud .bars') || document.getElementById('hud') || document.body;
  const el = document.createElement('div'); el.id = 'ura332'; el.setAttribute('aria-live', 'polite'); bars.appendChild(el);
  const tideEl = document.createElement('div'); tideEl.id = 'tide332'; bars.appendChild(tideEl);
  function npcDefs() {
    return PEOPLE332.map((p) => ({ id: p.id, node: p.node, name: p.name, pos: p.pos.slice(), face: p.face.slice(), tint: p.tint.slice(), lines: LINES332[p.id].plain({}), group: () => grp }));
  }
  function tone(n, def) {
    const k = def.scale > 0 ? def.scale : 1;
    if (k !== 1 && n.body) { n.body.scale.x *= k; n.body.scale.z *= k; n.baseScale *= k; n.body.scale.y = n.baseScale; }
    n.root.traverse((o) => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      let m = o.material;
      if (m.userData.ura332) return;
      if (!m.userData.hd219) { if (Object.hasOwn(m, 'onBeforeCompile')) return; m = m.clone(); o.material = m; }
      m.userData.ura332 = true;
      if (def.tone && m.color) m.color.multiply(tmpC.setRGB(def.tone[0], def.tone[1], def.tone[2]));
      if (def.rough > 0 && Number.isFinite(m.roughness)) m.roughness = def.rough;
      if (SEAFIN333.on && def.isogi) isogiBake333(m, (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback((dl) => f(dl), { timeout: 400 }) : setTimeout(f, 16)));
    });
  }
  function place() {
    const N = d.npcs ? d.npcs() : null;
    if (!N) return;
    st.placed = true;
    for (const P of st.people) {
      const n = N.list.find((m) => m.id === P.def.id) || null;
      P.n = n;
      if (!n) continue;
      tone(n, P.def);
      P.target.set(n.x, n.root.position.y, n.z);
    }
    d.log?.('ura332 placed ' + st.people.map((P) => (P.n ? `${P.def.id} (${P.n.x.toFixed(1)}, ${P.n.root.position.y.toFixed(2)}, ${P.n.z.toFixed(1)})` : P.def.id + ' (no figure)')).join(' '));
  }
  const card = (r) => `<b>依頼</b>${esc(r.title)}<br><span>目標</span>${esc(r.goal)}<br><span>報酬</span>${esc(r.reward)}`;
  function win() {
    if (st.win) return st.win;
    const g = d.heightAt(CRAB331.burrow.x, CRAB331.burrow.z);
    if (!Number.isFinite(g)) return null;
    st.win = window331(g, { sea: SEA329.sea, amp: SEA329.tide.amp, period: SEA329.tide.period });
    return st.win;
  }
  function ctx(n) {
    const k = d.G.crab331, c = { pearls: pearls(), pearlsAll: PEARL330.list.length, kills: k && Number.isFinite(k.k) ? k.k : 0, tide: '', i: n.talked | 0 };
    if (n.id === 'mi332' && SEA329.on) { const w = win(); if (w) c.tide = tideSay332(tideRead332(TIDE329.t, w, SEA329.tide.period, {}), lordOn()); }
    return c;
  }
  function talk(n) {
    if (!n || !IDS.has(n.id)) return null;
    const t = talk332(S(), n.id, ctx(n), on);
    d.log?.(`ura332 talk ${n.id} ${t.mode}${t.r ? ' ' + t.r.id : ''}`);
    if (t.mode === 'offer') {
      const r = t.r, last = t.lines.length - 1;
      return { lines: t.lines, finalFoot: true, card: card(r), onClose: (done, why, i) => {
        if (done) { const a = accept332(S(), r.id, on); if (a.ok) { accepted(r); return; } d.log?.('ura332 accept refused ' + r.id + ' ' + a.why); }
        const s = S();
        if ((done || i >= last) && !s.met.includes(n.id)) { s.met.push(n.id); d.save('ura332 met ' + n.id); }
      } };
    }
    if (t.mode === 'report') return { lines: t.lines, onClose: () => { report(t.r); } };
    if (SEAFIN335.on && n.id === 'ama332') return { lines: t.lines.concat(SEAFIN335.fireLine) };
    return { lines: t.lines };
  }
  function accepted(r) {
    const p = progress332(S(), r, pearls()), P = personById332(r.who);
    st.bright = URA332.bright;
    d.banner('依頼を引き受けた', p.ready ? `${r.title}　もうそろっている。${P.name}に知らせる` : `${r.title}　${r.short}`, 2.6);
    d.sfx?.pickup?.();
    d.save('ura332 accept ' + r.id);
    d.log?.('ura332 accepted ' + r.id);
  }
  function report(r) {
    if (!r) return false;
    const res = turnIn332(S(), d.G.inv, r.id, pearls());
    if (!res.ok) { d.log?.('ura332 report refused ' + r.id); return false; }
    if (r.kind === 'pearl') st.boost = 0;
    st.bright = URA332.bright;
    d.banner('依頼達成', `${r.title}　報酬　${r.reward}`, 2.8);
    d.sfx?.pickup?.();
    const H = d.hunter();
    if (H) {
      for (const [it, n] of res.items) d.addFloat(`${nameOf(it)} +${n}`, tmp.set(H.pos.x, H.pos.y + 2.1, H.pos.z), 'head');
      if (res.key) d.addFloat(KEYS332[res.key].name, tmp.set(H.pos.x, H.pos.y + 2.1, H.pos.z), 'head');
    }
    if (res.key === 'belt') d.mods.dive?.refresh?.();
    if (res.key === 'shell') { st.tideKey = -1; st.tideT = 0; }
    d.onReward?.(res);
    d.save('ura332 report ' + r.id);
    d.log?.('ura332 reported ' + r.id + ' -> ' + JSON.stringify(res.items) + (res.key ? ' ' + res.key : ''));
    return true;
  }
  function sig() {
    const s = S(), pe = pearls();
    let h = s.met.length * 7 + s.done.length * 131 + (on('dive') ? 1 : 0) + (on('fish') ? 2 : 0) + (on('crab') ? 4 : 0);
    for (let i = 0; i < REQ332.length; i++) {
      const r = REQ332[i], k = Object.hasOwn(s.take, r.id) ? (r.kind === 'pearl' ? Math.min(r.n, pe) : s.take[r.id] | 0) : -1;
      h = (Math.imul(h, 31) + k + 2) | 0;
      h = (Math.imul(h, 7) + (s.rep[r.id] | 0)) | 0;
    }
    return h;
  }
  function rebuild(first) {
    const s = S(), pe = pearls(), prev = st.prev || {}, next = {}, rows = [];
    let changed = '';
    for (const r of REQ332) {
      if (!Object.hasOwn(s.take, r.id)) continue;
      const p = progress332(s, r, pe), P = personById332(r.who);
      rows.push({ id: r.id, title: r.title, label: r.label, have: p.have, need: p.need, ready: p.ready, giverName: P.name, giver: P.id });
      next[r.id] = { have: p.have, ready: p.ready };
      const q = prev[r.id];
      if (first || !q) continue;
      const H = d.hunter();
      if (p.have > q.have && !p.ready && H) { d.addFloat(`${r.label} ${p.have}/${p.need}`, tmp.set(H.pos.x, H.pos.y + 2.3, H.pos.z), 'head'); d.sfx?.talk164?.(); changed = r.id; }
      if (p.ready && !q.ready) { d.banner('依頼を果たした', `${r.ready}　${P.name}に知らせる`, 2.6); d.sfx?.pickup?.(); changed = r.id; }
    }
    st.prev = next; st.rows = rows; st.obId = '';
    if (changed || (!first && rows.length !== Object.keys(prev).length)) st.bright = URA332.bright;
    const top = (rows.find((r) => r.id === changed) || rows.find((r) => r.ready) || rows[0] || {}).id;
    const html = rows.length ? '<small>浦の依頼</small>' + rows.map((r) => `<div class="r${r.ready ? ' ready' : ''}${r.id === top ? ' top' : ''}">`
      + (r.ready ? `${esc(r.giverName)}に報告　<i>${esc(r.title)}</i>` : `${esc(r.label)} ${r.have}/${r.need}<i>${esc(r.giverName)}</i>`) + '</div>').join('') : '';
    if (html !== st.html) { st.html = html; el.innerHTML = html; }
    const shown = rows.length > 0;
    if (shown !== st.on) { st.on = shown; el.classList.toggle('on', shown); }
    for (const P of st.people) P.kind = rows.some((r) => r.giver === P.def.id && r.ready) ? 'report' : offerFor332(s, P.def.id, on) ? 'offer' : '';
  }
  function tags() {
    const N = d.npcs ? d.npcs() : null, cam = d.camera, H = d.hunter();
    const quiet = !st.shown || !cam || !H || (N && N.hush) || (d.dialogOpen && d.dialogOpen()) || d.quiet();
    const W = innerWidth, Ht = innerHeight, R2 = URA332.tagR * URA332.tagR;
    for (const P of st.people) {
      const n = P.n;
      let show = !quiet && !!n && !!P.kind && n.root.visible, x = 0, y = 0;
      if (show) { const dx = n.root.position.x - H.pos.x, dz = n.root.position.z - H.pos.z; show = dx * dx + dz * dz < R2; }
      if (show) {
        tmp.copy(n.root.position); tmp.y += URA332.tagY * (P.def.scale || 1);
        tmp.project(cam);
        show = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05 && Number.isFinite(tmp.x + tmp.y);
        x = (tmp.x * 0.5 + 0.5) * W; y = (-tmp.y * 0.5 + 0.5) * Ht;
      }
      if (show && !P.tag) { P.tag = document.createElement('div'); P.tag.style.display = 'none'; (d.labels || document.body).appendChild(P.tag); P.tagKind = ''; }
      if (!P.tag) continue;
      if (show && P.tagKind !== P.kind) { P.tagKind = P.kind; P.tag.className = 'tag181 ' + P.kind; P.tag.textContent = P.kind === 'report' ? '報告' : '依頼'; }
      if (show !== P.shown) { P.shown = show; P.tag.style.display = show ? 'block' : 'none'; }
      if (show && (Math.abs(x - P.x) > 0.5 || Math.abs(y - P.y) > 0.5)) { P.x = x; P.y = y; P.tag.style.left = x.toFixed(1) + 'px'; P.tag.style.top = y.toFixed(1) + 'px'; }
    }
  }
  function tide() {
    const own = SEA329.on && hasKey332(S(), 'shell');
    if (own) {
      const w = win();
      if (w) {
        const R = tideRead332(TIDE329.t, w, SEA329.tide.period, st.R), lord = lordOn();
        const key = (R.ebb ? 1 : 0) + (R.open ? 2 : 0) + (lord ? 4 : 0) + 8 * minKey332(R.open ? R.left : R.wait);
        if (key !== st.tideKey) {
          st.tideKey = key;
          st.text = tideText332(R, lord);
          tideEl.innerHTML = '<b>潮読み</b>' + st.text.split('　').map((p) => '<span>' + esc(p) + '</span>').join('　');
          const out = R.open && lord;
          if (out !== st.tideOut) { st.tideOut = out; tideEl.classList.toggle('out', out); }
          const B = CRAB331.burrow;
          st.mark = { id: 'ura332:tide', name: tideShort332(R, lord), sub: st.text, text: '潮読みの貝で聞いた潮。干潟の主は、引き潮で砂州の付け根の干潟が出ているあいだだけ巣穴から出てくる。', x: B.x, z: B.z + URA332.mark.dz, seal: '潮', tag: '潮読み' };
          d.mapTouch?.();
        }
      }
    }
    const want = own && !!st.mark && st.shown && !d.quiet();
    if (want !== st.tideOn) { st.tideOn = want; tideEl.classList.toggle('on', want); }
  }
  const api = {
    URA332, PEOPLE332, REQ332,
    get group() { return grp; },
    npcDefs,
    owns: (id) => IDS.has(id),
    talk,
    update(dt) {
      if (!(dt >= 0)) dt = 0;
      const H = d.hunter();
      if (!H) return;
      if (!st.placed) place();
      const x = H.pos.x, want = st.shown ? x < URA332.show[1] : x < URA332.show[0];
      if (want !== st.shown) { st.shown = want; grp.visible = want; }
      const g = sig();
      if (g !== st.sig) { const first = !Number.isFinite(st.sig); st.sig = g; rebuild(first); }
      st.bright = Math.max(0, st.bright - dt);
      const dim = st.bright <= 0;
      if (dim !== st.dim) { st.dim = dim; el.classList.toggle('dim', dim); }
      tags();
      st.tideT -= dt;
      if (st.tideT <= 0) { st.tideT = URA332.tideEvery; tide(); }
    },
    objective() {
      for (let i = 0; i < st.rows.length; i++) {
        const r = st.rows[i];
        if (!r.ready) continue;
        if (st.obId !== r.id) {
          const P = st.people.find((p) => p.def.id === r.giver), R = reqById332(r.id);
          st.obId = r.id;
          st.ob = { text: `${r.giverName}に報告する<br><small style="letter-spacing:0">依頼「${r.title}」　${R ? R.ready : ''}</small>`, target: P ? P.target : null, label: r.giverName };
        }
        return st.ob;
      }
      return null;
    },
    fish(id, how) {
      const ch = count332(S(), { fish: id });
      if (ch.length) d.log?.(`ura332 fish ${id} (${how || '?'}) -> ${ch.join(',')}`);
      return ch;
    },
    killed(kind) {
      const ch = count332(S(), { kill: kind });
      if (ch.length) { d.save('ura332 kill ' + kind); d.log?.('ura332 kill ' + kind + ' -> ' + ch.join(',')); }
      return ch;
    },
    breathBonus: () => breath332(S()),
    load() { st.sig = NaN; st.prev = null; st.obId = ''; st.tideKey = -1; st.tideT = 0; st.mark = null; st.boost = 0; },
    rows: () => st.rows,
    done: () => done332(S()),
    recordExtra() { const s = S(), out = []; for (const k in KEYS332) if (hasKey332(s, k)) out.push(KEYS332[k].name); return out; },
    mapPeople: () => st.map,
    mapMarks: () => (st.mark && SEA329.on && hasKey332(S(), 'shell') ? [st.mark] : []),
    info() {
      const s = S(), H = d.hunter();
      return {
        state: JSON.parse(JSON.stringify(s)), shown: st.shown, placed: st.placed, group: grp.visible,
        people: st.people.map((P) => ({ id: P.def.id, name: P.def.name, node: P.def.node, at: P.n ? { x: +P.n.x.toFixed(2), y: +P.n.root.position.y.toFixed(2), z: +P.n.z.toFixed(2) } : null,
          tag: P.kind + (P.shown ? '*' : ''), talked: P.n ? P.n.talked : 0, dist: H && P.n ? +Math.hypot(H.pos.x - P.n.x, H.pos.z - P.n.z).toFixed(1) : null })),
        rows: st.rows.map((r) => `${r.label} ${r.have}/${r.need}${r.ready ? ' ready' : ''}`),
        offers: Object.fromEntries(PEOPLE332.map((p) => [p.id, (offerFor332(s, p.id, on) || { id: '' }).id])),
        plays: { dive: on('dive'), fish: on('fish'), crab: on('crab') }, pearls: pearls(), belt: breath332(s), keys: Object.keys(KEYS332).filter((k) => hasKey332(s, k)), done: done332(s),
        tide: { t: +TIDE329.t.toFixed(1), level: +TIDE329.level.toFixed(3), win: st.win ? { from: +st.win.from.toFixed(1), len: +st.win.len.toFixed(1) } : null, words: st.text, shown: !!st.tideOn, mark: st.mark ? st.mark.name : '' },
        tracker: el.innerText, objective: api.objective() ? api.objective().text : '',
      };
    },
    accept(id) { const a = accept332(S(), id, on); if (a.ok) accepted(reqById332(id)); return a; },
    complete(id) {
      const s = S(), r = reqById332(id);
      if (!r || !Object.hasOwn(s.take, r.id)) return false;
      if (r.kind === 'pearl') st.boost = Math.max(st.boost, r.n); else s.take[r.id] = r.n;
      return true;
    },
    report: (id) => report(reqById332(id)),
    talkTo(id) {
      const N = d.npcs ? d.npcs() : null, n = N ? N.list.find((m) => m.id === id) : null;
      if (!n) return false;
      N.talk(n, talk(n));
      return true;
    },
    goto(id) {
      const P = st.people.find((p) => p.def.id === id), n = P && P.n, H = d.hunter();
      if (!n || !H) return null;
      const x = n.x + Math.sin(n.yaw0) * 2, z = n.z + Math.cos(n.yaw0) * 2;
      H.pos.set(x, d.heightAt(x, z), z); H.vel?.set(0, 0, 0); H.facing = Math.atan2(n.x - x, n.z - z);
      return { x: +x.toFixed(2), z: +z.toFixed(2) };
    },
    place(id, x, z) {
      const i = st.people.findIndex((p) => p.def.id === id), P = st.people[i], n = P && P.n;
      if (!n || !Number.isFinite(x + z)) return false;
      n.x = x; n.z = z; n.ox = 0; n.oz = 0; n.col.x = x; n.col.z = z; n.def.pos = [x, z];
      n.root.position.set(x, d.heightAt(x, z) - 0.01, z);
      P.target.set(x, n.root.position.y, z); st.map[i].pos = [x, z]; d.mapTouch?.();
      return true;
    },
    reset() { d.G.ura332 = fresh332(); api.load(); d.mods.dive?.refresh?.(); return true; },
  };
  if (typeof window !== 'undefined') window.__ura332 = api;
  return api;
}
