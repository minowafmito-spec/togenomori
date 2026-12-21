import * as THREE from 'three';
import { ITEMS, setProgress } from './rules.js';
import { QUESTS, questFor, questById, talkFor, accept, decline, walkAway, progress, turnIn, unlocksFrom, trackerRows, signature, rewardText, offerFor } from './quests.js';
import { questsOf } from './quests.js';
export const UI181 = { tagR: 30, bright: 6, tagY: 2.15, seatY: 1.45, tagPad: 10, rectsEvery: 0.5 };
const CSS = `
#quest181 { display: none; margin-top: 7px; padding-top: 4px; max-width: 250px; border-top: 1px solid rgba(232, 220, 196, .35); font-size: 12px; line-height: 1.6;
  color: #efe5d0; transition: opacity .9s ease; }
#quest181.on { display: block; }
#quest181.dim { opacity: .42; }
#quest181 > small { display: block; color: #bfae8f; font-size: 10px; letter-spacing: .3em; }
#quest181 .r { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: .04em; }
#quest181 .r i { font-style: normal; color: #bfae8f; font-size: 11px; margin-left: .7em; }
#quest181 .r.ready { color: #fff4dc; text-shadow: 0 1px 2px rgba(0,0,0,.9), 0 0 9px rgba(255, 196, 120, .45); }
#quest181 .r.ready::before { content: '◆ '; color: #f3d28a; font-size: 9px; }
body.hud108 #quest181 { font-size: 11.5px; border-top-color: rgba(232, 220, 196, .22); }
body.hud108 #quest181 > small { font-size: 9px; letter-spacing: .36em; }
body.hud108 #quest181.dim { opacity: .36; }
body.touch #quest181 { margin-top: 5px; padding-top: 2px; max-width: none; }
body.touch #quest181 > small, body.touch #quest181 .r:not(.top) { display: none; }
body.touch.q181on #inv { top: calc(env(safe-area-inset-top) + 102px); }
@media (max-width: 760px) { #quest181 .r:not(.top) { display: none; } }
.tag181 { position: absolute; transform: translate(-50%, -100%); white-space: nowrap; pointer-events: none; display: none;
  font-family: "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif; font-size: 12px; letter-spacing: .32em; text-indent: .32em;
  padding: 1px 7px 2px; border-bottom: 1px solid currentColor; text-shadow: 0 1px 3px #000, 0 0 8px rgba(0,0,0,.6); }
.tag181.offer { color: #e2c58a; }
.tag181.report { color: #f3ead8; border-bottom-color: #f3d28a; }
.tag181.report::before { content: '◆ '; color: #f3d28a; font-size: 9px; }
`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function createQuestUI(d) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const el = document.createElement('div'); el.id = 'quest181'; el.setAttribute('aria-live', 'polite');
  const bars = document.querySelector('#hud .bars');
  (bars || document.getElementById('hud') || document.body).appendChild(el);
  const labels = document.getElementById('labels') || document.body;
  const st = { sig: NaN, hihi: null, prev: null, bright: 0, dim: null, last: '', html: '', inv: '', rows: [], init: false, rectT: 0, rects: [], tags: {}, targets: {}, n: 0, on: null, ownN: -1 };
  const tmp = new THREE.Vector3();
  const owned = () => { const o = d.owned ? d.owned() : null; return Array.isArray(o) ? o : []; };
  const qopts = (hihi) => ({ hihi, owned: owned() });
  const normalLines = (def, hihi) => {
    const L = def.lines, H = def.hihiLine;
    if (!hihi || !H || typeof H.line !== 'string') return L;
    const out = L.slice(); out.splice(Math.max(0, Math.min(out.length, H.at | 0)), 0, H.line);
    return out;
  };
  const card = (q) => `<b>依頼</b>${esc(q.title)}<br><span>目標</span>${esc(q.goal)}<br><span>報酬</span>${esc(rewardText(q))}`;
  const giverPos = (id) => {
    if (st.targets[id]) return st.targets[id];
    const n = d.npcs()?.list.find((m) => m.id === id);
    if (!n) return null;
    return (st.targets[id] = new THREE.Vector3(n.x, 0, n.z));
  };
  function accepted(q) {
    const Q = d.Q(), inv = d.inv(), p = progress(Q, inv, q.id);
    st.last = q.id; st.bright = UI181.bright;
    d.banner('依頼を引き受けた', p.ready ? `${q.title}　品はそろっている。${q.giverName}に渡す` : `${q.title}　${q.goal}`, 2.6);
    d.sfx?.pickup?.();
    d.save('quest181 accept ' + q.id);
    d.log('quest181 accepted ' + q.id);
  }
  function report(q) {
    const Q = d.Q(), inv = d.inv();
    const r = turnIn(Q, inv, q.id);
    if (!r.ok) { d.log('quest181 report refused ' + q.id); return false; }
    setProgress(unlocksFrom(Q.done));
    st.last = ''; st.bright = UI181.bright;
    d.banner('依頼達成', `${q.title}　報酬　${rewardText(q)}`, 2.8);
    d.sfx?.pickup?.();
    const hp = d.hunterPos();
    if (hp) for (const [it, n] of r.items) d.addFloat(`${ITEMS[it].short} +${n}`, tmp.set(hp.x, hp.y + 2.1, hp.z), 'head');
    d.onReward?.(r);
    d.save('quest181 report ' + q.id);
    d.log('quest181 reported ' + q.id + ' -> ' + JSON.stringify(r.items) + (r.unlock ? ' unlock ' + r.unlock : ''));
    return true;
  }
  function talkHook(n) {
    const Q = d.Q(), inv = d.inv(), hihi = !!d.hihi();
    const normal = normalLines(n.def, hihi);
    const t = talkFor(Q, inv, n.id, { normal, hihi, owned: owned() });
    d.log(`quest181 talk ${n.id} ${t.mode}${t.quest ? ' ' + t.quest.id : ''}`);
    if (t.mode === 'plain') return normal !== n.def.lines ? { lines: normal } : null;
    const q = t.quest, id = q.id;
    if (t.mode === 'offer') {
      return { lines: t.lines, finalFoot: true, card: card(q), onClose: (done, why, i) => {
        const QQ = d.Q();
        if (done) {
          const r = accept(QQ, id, qopts(!!d.hihi()));
          if (r.ok) accepted(q); else d.log('quest181 accept refused ' + id + ' ' + r.why);
        } else if (why === 'decline' && i >= t.offerAt) {
          decline(QQ, id); d.save('quest181 decline ' + id); d.log('quest181 declined ' + id);
        } else if (walkAway(QQ, id, i >= t.offerAt)) { d.save('quest181 hold ' + id); d.log('quest181 on hold ' + id); }
      } };
    }
    if (t.mode === 'busy') {
      return { lines: t.lines, onClose: (done, why, i) => { if (i >= t.offerAt && walkAway(d.Q(), id, true)) d.save('quest181 heard ' + id); } };
    }
    if (t.mode === 'report') return { lines: t.lines, onClose: () => report(q) };
    return { lines: t.lines };
  }
  function rebuild(first) {
    const Q = d.Q(), inv = d.inv(), hihi = !!d.hihi();
    const rows = trackerRows(Q, inv), prev = st.prev || {}, next = {};
    let changed = '';
    for (const r of rows) {
      next[r.id] = { have: r.have, ready: r.ready };
      const p = prev[r.id];
      if (first || !p) continue;
      if (r.have > p.have || (r.ready && !p.ready)) changed = r.id;
      const hp = d.hunterPos();
      if (r.have > p.have && hp) { d.addFloat(`${r.label} ${r.have}/${r.need}`, tmp.set(hp.x, hp.y + 2.3, hp.z), 'head'); d.sfx?.talk164?.(); }
      if (r.ready && !p.ready) { d.banner('依頼の品がそろった', `${r.giverName}に届ける`, 2.6); d.sfx?.pickup?.(); }
    }
    st.prev = next;
    if (changed) { st.last = changed; st.bright = UI181.bright; }
    if (!first && rows.length !== Object.keys(prev).length) st.bright = UI181.bright;
    st.rows = rows;
    const topId = (rows.find((r) => r.id === st.last) || rows.find((r) => r.ready) || rows[0] || {}).id;
    const html = rows.length ? '<small>依頼</small>' + rows.map((r) => `<div class="r${r.ready ? ' ready' : ''}${r.id === topId ? ' top' : ''}">`
      + (r.ready ? `${esc(r.giverName)}に報告` : `${esc(r.label)} ${r.have}/${r.need}<i>${esc(r.giverName)}</i>`) + '</div>').join('') : '';
    if (html !== st.html) { st.html = html; el.innerHTML = html; }
    const on = rows.length > 0;
    if (on !== st.on) { st.on = on; el.classList.toggle('on', on); document.body.classList.toggle('q181on', on); }
    st.inv = rows.length ? '<small>依頼</small>' + rows.map((r) => `<div class="${r.ready ? 'got' : ''}"><span>${esc(r.title)}</span><b>${r.ready ? '報告' : r.have + '/' + r.need}</b></div>`).join('') : '';
    const opts = qopts(hihi), seen = {};
    for (const q of QUESTS) {
      if (seen[q.giver]) continue;
      seen[q.giver] = true;
      const t = st.tags[q.giver] || (st.tags[q.giver] = { el: null, kind: '', shown: false, x: -1, y: -1 });
      const ready = questsOf(q.giver).some((x) => progress(Q, inv, x.id).ready);
      t.kind = ready ? 'report' : offerFor(Q, q.giver, opts) ? 'offer' : '';
      if (t.el && t.el.dataset.kind !== t.kind) { t.el.dataset.kind = t.kind; t.el.className = 'tag181 ' + t.kind; t.el.textContent = t.kind === 'report' ? '報告' : '依頼'; }
    }
  }
  function readRects() {
    const out = st.rects; out.length = 0;
    for (const sel of ['#hud .bars', '#boss', '#objective']) {
      const e = document.querySelector(sel);
      if (!e || e.style.display === 'none' || getComputedStyle(e).display === 'none') continue;
      const r = e.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out.push(r);
    }
  }
  const blocked = (x, y) => {
    const P = UI181.tagPad;
    for (let i = 0; i < st.rects.length; i++) { const r = st.rects[i]; if (x > r.left - 40 - P && x < r.right + 40 + P && y > r.top - P && y - 20 < r.bottom + P) return true; }
    return false;
  };
  function tags(dt) {
    const N = d.npcs(), cam = d.camera, hp = d.hunterPos(), talking = d.dialogue?.()?.isOpen;
    st.rectT -= dt;
    if (st.rectT <= 0) { st.rectT = UI181.rectsEvery; readRects(); }
    if (!N || !cam || !hp) return;
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < N.list.length; i++) {
      const n = N.list[i], t = st.tags[n.id];
      if (!t) continue;
      let show = !!t.kind && !talking && n.root.visible && !!n.root.parent?.visible;
      let x = 0, y = 0;
      if (show) {
        const dx = n.root.position.x - hp.x, dz = n.root.position.z - hp.z;
        show = dx * dx + dz * dz < UI181.tagR * UI181.tagR;
      }
      if (show) {
        tmp.copy(n.root.position); tmp.y += n.seated ? UI181.seatY : UI181.tagY;
        tmp.project(cam);
        show = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05 && Number.isFinite(tmp.x + tmp.y);
        x = (tmp.x * 0.5 + 0.5) * W; y = (-tmp.y * 0.5 + 0.5) * H;
        if (show && blocked(x, y)) show = false;
      }
      if (show && !t.el) {
        t.el = document.createElement('div'); t.el.className = 'tag181 ' + t.kind; t.el.dataset.kind = t.kind;
        t.el.textContent = t.kind === 'report' ? '報告' : '依頼'; labels.appendChild(t.el);
      }
      if (!t.el) continue;
      if (show !== t.shown) { t.shown = show; t.el.style.display = show ? 'block' : 'none'; }
      if (show && (Math.abs(x - t.x) > 0.5 || Math.abs(y - t.y) > 0.5)) { t.x = x; t.y = y; t.el.style.left = x.toFixed(1) + 'px'; t.el.style.top = y.toFixed(1) + 'px'; }
    }
  }
  const api = {
    UI181, talkHook, report,
    get sig() { return st.sig; },
    get rows() { return st.rows; },
    reset() { setProgress(unlocksFrom(d.Q().done)); st.sig = NaN; st.prev = null; st.init = false; st.last = ''; st.bright = 0; },
    killed(changes) { if (changes && changes.length) { d.save('quest181 kill'); d.log('quest181 kill ' + JSON.stringify(changes)); } },
    update(dt) {
      if (!(dt >= 0)) dt = 0;
      const Q = d.Q(), inv = d.inv(), hihi = !!d.hihi();
      const s = signature(Q, inv) + (hihi ? 0.5 : 0);
      const o = d.owned ? d.owned() : null, ownN = Array.isArray(o) ? o.length : 0;
      if (s !== st.sig || hihi !== st.hihi || ownN !== st.ownN) { const first = !st.init; st.init = true; st.sig = s; st.hihi = hihi; st.ownN = ownN; rebuild(first); }
      st.bright = Math.max(0, st.bright - dt);
      const dim = st.bright <= 0;
      if (dim !== st.dim) { st.dim = dim; el.classList.toggle('dim', dim); }
      tags(dt);
    },
    invHtml() { return st.inv; },
    objective() {
      for (let i = 0; i < st.rows.length; i++) {
        const r = st.rows[i];
        if (!r.ready) continue;
        const target = giverPos(r.giver);
        return { text: `${r.giverName}に報告する<br><small style="letter-spacing:0">依頼「${r.title}」の品がそろった</small>`, target, label: r.giverName };
      }
      return null;
    },
    info() {
      const Q = d.Q();
      return { active: Q.active.map((a) => ({ ...a })), done: [...Q.done], heard: [...Q.heard], rows: st.rows.map((r) => `${r.label} ${r.have}/${r.need}${r.ready ? ' ready' : ''}`),
        tags: Object.fromEntries(Object.entries(st.tags).map(([k, t]) => [k, t.kind + (t.shown ? '*' : '')])), hihi: !!d.hihi(), tracker: el.innerText };
    },
    questById, questFor,
  };
  if (typeof window !== 'undefined') window.__quest181 = api;
  return api;
}
