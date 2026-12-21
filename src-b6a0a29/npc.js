import * as THREE from 'three';
import { FOOT_END232, footFor232 } from './ux232.js';
const TALK_R = 2.6;
const LEAVE_R = 5.5;
const NOTICE_R = 7;
const HEAD_MAX = 0.7;
const SIT_TURN = 0.3;
function footY(heightAt, x, z, seated) {
  let y = heightAt(x, z);
  for (let a = 0; a < 4; a++) y = Math.min(y, heightAt(x + Math.cos(a * 1.571) * 0.25, z + Math.sin(a * 1.571) * 0.25));
  return y - (seated ? 0.04 : 0.01);
}
const TURN_RATE = 3.2;
const SHY185 = { shyR: 6, step: 1.1, inRate: 5, outRate: 0.8, lean: 0.12, turn: 5 };
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const CSS = `
#dlg164 { position: absolute; left: 50%; bottom: 26px; transform: translateX(-50%); width: min(600px, 88vw); box-sizing: border-box;
  padding: 12px 20px 12px; background: rgba(14, 12, 9, .78); border-top: 1px solid rgba(232, 220, 196, .4); border-bottom: 1px solid rgba(232, 220, 196, .16);
  color: #f3ead8; pointer-events: auto; cursor: pointer; z-index: 30; display: none; text-shadow: 0 1px 2px rgba(0, 0, 0, .8); }
#dlg164 .who { font-family: "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif; font-size: 12px; letter-spacing: .34em; color: #e2c58a; margin-bottom: 6px; }
#dlg164 .say { font-size: 15px; line-height: 1.75; letter-spacing: .06em; min-height: 3.5em; }
#dlg164 .foot { display: flex; justify-content: space-between; align-items: center; margin-top: 6px; font-size: 11px; letter-spacing: .14em; color: #bfae8f; }
#dlg164 .foot kbd { background: rgba(10, 8, 6, .25); border: 1px solid rgba(232, 220, 196, .38); color: #efe5d0; border-radius: 2px; padding: 0 4px; font-family: inherit; font-size: .95em; }
#dlg164 .foot button { font: inherit; color: #cfc4ad; background: none; border: 1px solid rgba(232, 220, 196, .3); border-radius: 2px; padding: 2px 10px; cursor: pointer; letter-spacing: .14em; }
#dlg164.in .say { animation: dlg164in .22s ease; }
@keyframes dlg164in { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }
body.talk187 #help, body.talk187 #hint108, body.talk187 #helpKey108 { opacity: 0 !important; transition: opacity .3s ease; }
body.touch #dlg164 { bottom: calc(env(safe-area-inset-bottom) + 200px); }
body.touch #dlg164 .foot kbd { display: none; }
@media (max-width: 700px) { #dlg164 .say { font-size: 14px; } }
#dlg164 .foot .ok181 { color: #f3ead8; border-color: rgba(226, 197, 138, .75); background: rgba(226, 197, 138, .12); margin-right: 8px; }
#dlg164 .foot .no181 { margin-left: 4px; }
#dlg164 .card181 { display: none; margin: 0 0 8px; padding: 6px 10px 7px; border-left: 2px solid rgba(226, 197, 138, .7); background: rgba(226, 197, 138, .07); font-size: 12px; line-height: 1.7; letter-spacing: .06em; color: #e8dcc4; }
#dlg164 .card181 b { font-family: "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif; font-weight: 600; color: #e2c58a; letter-spacing: .2em; margin-right: .6em; }
#dlg164 .card181 span { color: #bfae8f; margin-right: .4em; }
#dlg164.final181 .card181 { display: block; }
`;
export function createDialogue({ parent = document.body, onClose = null, onLine = null } = {}) {
  const st = { open: false, who: null, lines: [], i: 0, opts: null };
  let el = null, who, say, page, foot, card;
  const FOOT_NEXT = '<kbd>F</kbd> 次へ　<button type="button" class="no181">閉じる</button>';
  const FOOT_ASK = '<kbd>F</kbd> <button type="button" class="ok181">引き受ける</button><button type="button" class="no181">断る</button>';
  const FOOT_END = FOOT_END232;
  const asking = () => !!(st.opts && st.opts.finalFoot) && st.i >= st.lines.length - 1;
  const ensure = () => {
    if (el) return;
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    el = document.createElement('div'); el.id = 'dlg164'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div class="card181"></div><div class="who"></div><div class="say"></div><div class="foot"><span class="page"></span><span class="act181"></span></div>';
    who = el.querySelector('.who'); say = el.querySelector('.say'); page = el.querySelector('.page'); foot = el.querySelector('.act181'); card = el.querySelector('.card181');
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      const b = e.target.closest('button');
      if (b) { if (b.classList.contains('ok181') || b.classList.contains('end232')) api.close(true, 'done'); else api.close(false, 'decline'); }
      else if (!asking()) api.advance();
    });
    parent.appendChild(el);
    addEventListener('keydown', (e) => {
      if (!st.open || e.repeat) return;
      if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); api.advance(); }
      else if (e.code === 'Escape') api.close(false, 'decline');
    }, true);
  };
  const show = () => {
    who.textContent = st.who?.name || '';
    say.textContent = st.lines[st.i] || '';
    page.textContent = `${st.i + 1} / ${st.lines.length}`;
    const ask = asking(), html = ask ? FOOT_ASK : footFor232(st.i, st.lines.length, FOOT_NEXT, FOOT_END);
    if (foot.innerHTML !== html) foot.innerHTML = html;
    el.classList.toggle('final181', ask && !!st.opts.card);
    el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
    onLine?.(st.who, st.i);
  };
  const api = {
    get isOpen() { return st.open; },
    get who() { return st.who; },
    get index() { return st.i; },
    get asking() { return st.open && asking(); },
    open(npc, lines = npc.lines, opts = null) {
      ensure();
      if (st.open) api.close(false, 'leave');
      st.open = true; st.who = npc; st.lines = lines && lines.length ? lines : npc.lines; st.i = 0; st.opts = opts || null;
      card.innerHTML = opts && opts.card ? opts.card : '';
      el.style.display = 'block';
      show();
    },
    advance() {
      if (!st.open) return false;
      if (st.i >= st.lines.length - 1) { api.close(true, 'done'); return true; }
      st.i++; show();
      return true;
    },
    close(done = false, why = done ? 'done' : 'leave') {
      if (!st.open) return;
      st.open = false;
      el.style.display = 'none';
      el.classList.remove('final181');
      const w = st.who, o = st.opts, i = st.i; st.who = null; st.opts = null;
      onClose?.(w, done);
      if (o && o.onClose) { try { o.onClose(done, why, i); } catch (e) { console.warn('[npc] talk onClose: ' + (e && e.message)); } }
    },
  };
  return api;
}
export function createNpcs({ defs, model, heightAt, colliders = null, group, dialogue }) {
  const list = [];
  for (const def of defs) {
    const body = model(def);
    if (!body) continue;
    const root = new THREE.Group();
    root.name = 'Npc ' + def.id;
    root.add(body);
    const x = def.pos[0], z = def.pos[1];
    root.position.set(x, footY(heightAt, x, z, body.userData.seated), z);
    const yaw0 = Math.atan2(def.face[0] - x, def.face[1] - z);
    root.rotation.y = yaw0;
    group(def).add(root);
    const head = body.userData.head || body.getObjectByName('Head') || null;
    const rest = head && Number.isFinite(head.userData.restYaw) ? head.userData.restYaw * Math.PI / 180 : 0;
    const col = { x, z, r: body.userData.seated ? 0.55 : 0.42, npc: true };
    if (colliders) colliders.push(col);
    list.push({ def, id: def.id, name: def.name, lines: def.lines, root, body, head, headYaw0: head ? head.rotation.y : 0, rest, yaw0, yaw: yaw0, look: 0, nod: 0,
      seated: !!body.userData.seated, real: !!body.userData.real, phase: (x * 12.9898 + z * 78.233) % 6.28, x, z, col, baseScale: body.scale.y, talked: 0,
      shy: 0, ox: 0, oz: 0, awX: 0, awZ: 1, thYaw: yaw0 });
  }
  const clearOf = (n, px, pz) => {
    if (!colliders) return true;
    for (const c of colliders) {
      if (c === n.col || c.low || Math.abs(c.x - px) > 3 || Math.abs(c.z - pz) > 3) continue;
      if ((c.x - px) ** 2 + (c.z - pz) ** 2 < (c.r + n.col.r) ** 2) return false;
    }
    return true;
  };
  function shyStep(n, dt, hp) {
    let bd = SHY185.shyR, tx = 0, tz = 0, found = false;
    for (let i = 0; i < api.threatN; i++) {
      const th = api.threats[i];
      if (!th || !Number.isFinite(th.x + th.z)) continue;
      const d = Math.hypot(th.x - (n.x + n.ox), th.z - (n.z + n.oz));
      if (d < bd) { bd = d; tx = th.x; tz = th.z; found = true; }
    }
    if (found) {
      const ax = n.x + n.ox - tx, az = n.z + n.oz - tz, al = Math.hypot(ax, az);
      if (al > 1e-3) { n.awX = ax / al; n.awZ = az / al; }
      n.thYaw = Math.atan2(tx - (n.x + n.ox), tz - (n.z + n.oz));
    }
    n.shy += ((found ? 1 : 0) - n.shy) * Math.min(1, (found ? SHY185.inRate : SHY185.outRate) * dt);
    if (!Number.isFinite(n.shy)) n.shy = 0;
    if (n.shy < 1e-3 && Math.abs(n.ox) + Math.abs(n.oz) < 1e-3) { if (n.ox || n.oz) { n.ox = 0; n.oz = 0; n.col.x = n.x; n.col.z = n.z; n.root.position.set(n.x, footY(heightAt, n.x, n.z, n.seated), n.z); } return; }
    const want = n.seated ? 0 : SHY185.step * n.shy;
    let gx = n.awX * want, gz = n.awZ * want;
    if (found && !clearOf(n, n.x + gx, n.z + gz)) { gx = n.ox; gz = n.oz; }
    const k = Math.min(1, (found ? SHY185.inRate : SHY185.outRate * 2) * dt);
    n.ox += (gx - n.ox) * k; n.oz += (gz - n.oz) * k;
    if (!Number.isFinite(n.ox + n.oz)) { n.ox = 0; n.oz = 0; }
    const px = n.x + n.ox, pz = n.z + n.oz;
    n.col.x = px; n.col.z = pz;
    n.root.position.set(px, footY(heightAt, px, pz, n.seated), pz);
  }
  const api = {
    list,
    talkR: TALK_R,
    threats: [], threatN: 0, hush: false,
    nearest(pos, r = TALK_R) {
      if (api.hush) return null;
      let best = null, bd = r;
      for (const n of list) {
        if (!n.root.visible || !n.root.parent?.visible) continue;
        const d = Math.hypot(pos.x - n.x, pos.z - n.z);
        if (d < bd) { bd = d; best = n; }
      }
      return best;
    },
    talk(n, how = null) {
      if (!n) return false;
      n.talked++; n.nod = 1;
      if (how && how.lines && how.lines.length) dialogue.open(n, how.lines, how);
      else dialogue.open(n);
      return true;
    },
    update(dt, t, hp) {
      const who = dialogue.isOpen ? dialogue.who : null;
      if (who && hp && Math.hypot(hp.x - who.x, hp.z - who.z) > LEAVE_R) dialogue.close();
      else if (who && api.hush) dialogue.close();
      for (const n of list) {
        if (!n.root.parent?.visible) continue;
        if (dt > 0) shyStep(n, dt, hp);
        const dx = hp ? hp.x - n.x : 0, dz = hp ? hp.z - n.z : 0, d = hp ? Math.hypot(dx, dz) : 99;
        const to = Math.atan2(dx, dz);
        let goal = who === n ? to : n.yaw0;
        if (n.real && n.seated) goal = n.yaw0 + Math.max(-SIT_TURN, Math.min(SIT_TURN, wrap((who === n || (!n.head && d < NOTICE_R) ? to : n.yaw0) - n.yaw0)));
        else if (n.real && !n.head && who !== n && d < NOTICE_R) goal = n.yaw0 + Math.max(-HEAD_MAX, Math.min(HEAD_MAX, wrap(to - n.yaw0)));
        const shy = n.shy > 0.05;
        if (shy) goal = n.seated ? n.yaw0 + Math.max(-SIT_TURN, Math.min(SIT_TURN, wrap(n.thYaw - n.yaw0))) : n.thYaw;
        const dy = wrap(goal - n.yaw), step = (shy ? SHY185.turn * n.shy : TURN_RATE * (who === n ? 1 : 0.4)) * dt;
        n.yaw += Math.max(-step, Math.min(step, dy));
        if (!Number.isFinite(n.yaw)) n.yaw = n.yaw0;
        n.root.rotation.y = n.yaw;
        const want = d < NOTICE_R ? Math.max(-HEAD_MAX, Math.min(HEAD_MAX, wrap(to - n.yaw))) : n.rest;
        n.look += (want - n.look) * Math.min(1, 3 * dt);
        if (!Number.isFinite(n.look)) n.look = n.rest;
        n.nod = Math.max(0, n.nod - dt * 2.5);
        if (n.head) { n.head.rotation.y = n.headYaw0 + Math.max(-HEAD_MAX, Math.min(HEAD_MAX, n.look - n.rest)); n.head.rotation.x = 0.12 * Math.sin(n.nod * Math.PI) + (d < NOTICE_R ? 0.04 : 0); }
        n.body.scale.y = n.baseScale * (1 + (n.real ? 0.004 : 0.006) * Math.sin(t * 1.7 + n.phase));
        n.body.rotation.z = (n.seated ? 0.003 : 0.01) * Math.sin(t * 0.6 + n.phase * 1.7);
        n.body.rotation.x = (n.seated ? 0.004 : 0.006) * Math.sin(t * 0.45 + n.phase) - SHY185.lean * n.shy;
      }
    },
  };
  return api;
}
