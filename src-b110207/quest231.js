import * as THREE from 'three';
import { ITEMS } from './rules.js';
import { SOURCE } from './craft.js';
import { FISH_ITEMS } from './fish223-data.js';
import { FIELD218_PLACES } from './field218-data.js';
import { EASE345 } from './set345.js';
import { FX229, WALK307 } from './armor229-data.js';
import { AREA227 } from './area227-data.js';
import {
  QUEST231, QUEST231_SOURCE, CHARMS231, PEDDLER231, VENTS231, reqById231, offerById231, gateOpen231, charmFx231,
  fillBoard231, newDay231, take231, drop231, onKill231, progress231, signature231, turnIn231, wear231,
  canTrade231, trade231, offersFor231, hintFor231, peddlerSite231, dig231, ventLeft231,
} from './quest231-data.js';
import { QUEST232, spot232, rest232, stopSpot232 } from './quest232-data.js';
if (QUEST231.on) Object.assign(SOURCE, QUEST231_SOURCE);
const T231 = { tagR: 30, tagY: 2.55, bright: 6, hunt: { boar: 'トゲオイノシシ', crab: '沢蟹', bear: '熊', nushi: '淵ヌシ', hihi: '大狒々', gama: '大蝦蟇', onikuma: '鬼熊' } };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nameOf = (id) => (Object.hasOwn(ITEMS, id) || id in ITEMS ? ITEMS[id].name : Object.hasOwn(FISH_ITEMS, id) ? FISH_ITEMS[id].name : id);
const goods = (o) => Object.entries(o || {}).map(([it, n]) => `${nameOf(it)}×${n}`).join('・');
const goalOf = (r) => (r.goal ? r.goal : r.kind === 'deliver' ? `${nameOf(r.item)}×${r.n}を届ける` : `${T231.hunt[r.target] || r.target}を${r.n}${r.target === 'crab' ? '匹' : '頭'}仕留める`);
const labelOf = (r) => (r.kind === 'deliver' ? nameOf(r.item) : T231.hunt[r.target] || r.target);
const CSS = `
#quest231 { display: none; margin-top: 7px; padding-top: 4px; max-width: 250px; border-top: 1px solid rgba(232, 220, 196, .35); font-size: 12px; line-height: 1.6;
  color: #efe5d0; transition: opacity .9s ease; }
#quest231.on { display: block; }
#quest231.dim { opacity: .42; }
#quest231 > small { display: block; color: #bfae8f; font-size: 10px; letter-spacing: .3em; }
#quest231 .r { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: .04em; }
#quest231 .r i { font-style: normal; color: #bfae8f; font-size: 11px; margin-left: .7em; }
#quest231 .r.ready { color: #fff4dc; text-shadow: 0 1px 2px rgba(0,0,0,.9), 0 0 9px rgba(255, 196, 120, .45); }
#quest231 .r.ready::before { content: '◆ '; color: #f3d28a; font-size: 9px; }
body.hud108 #quest231 { font-size: 11.5px; border-top-color: rgba(232, 220, 196, .22); }
body.hud108 #quest231 > small { font-size: 9px; letter-spacing: .36em; }
body.touch #quest231 > small, body.touch #quest231 .r:not(.top) { display: none; }
@media (max-width: 760px) { #quest231 .r:not(.top) { display: none; } }
#q231 { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(820px, 94vw); max-height: 88vh; overflow: auto; box-sizing: border-box;
  padding: 18px 22px 14px; background: rgba(16, 13, 10, .9); border-top: 1px solid rgba(232, 220, 196, .45); border-bottom: 1px solid rgba(232, 220, 196, .18);
  color: #f0e6d2; z-index: 40; display: none; text-shadow: 0 1px 2px rgba(0, 0, 0, .8); font-size: 13px; }
#q231.on { display: block; }
#q231 .hd { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px; }
#q231 .hd b { font-family: "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif; font-size: 19px; letter-spacing: .3em; color: #ecd9b0; font-weight: 600; }
#q231 .hd small { color: #c9b896; letter-spacing: .12em; font-size: 12px; }
#q231 .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
#q231 .card { text-align: left; font: inherit; color: inherit; background: rgba(226, 205, 160, .06); border: 1px solid rgba(232, 220, 196, .18); border-radius: 2px;
  padding: 10px 12px 9px; cursor: pointer; display: flex; flex-direction: column; gap: 4px; min-height: 128px; }
#q231 .card.sel { border-color: rgba(236, 206, 140, .85); background: rgba(226, 197, 138, .13); box-shadow: 0 0 0 1px rgba(236, 206, 140, .25) inset; }
#q231 .card h4 { margin: 0; font-family: "Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "Noto Serif JP", serif; font-size: 15px; letter-spacing: .14em; color: #f3e5c4; font-weight: 600; }
#q231 .card .who { color: #bfae8f; font-size: 11px; letter-spacing: .2em; }
#q231 .card .gl, #q231 .card .rw { font-size: 12px; line-height: 1.6; color: #e6dcc6; }
#q231 .card .rw span, #q231 .card .gl span { color: #bfae8f; margin-right: .5em; letter-spacing: .14em; }
#q231 .card .st { margin-top: auto; align-self: flex-end; font-size: 12px; letter-spacing: .2em; color: #e2c58a; }
#q231 .card.taken .st { color: #cfe0c0; }
#q231 .card.ready .st { color: #fff0cc; text-shadow: 0 0 8px rgba(255, 200, 120, .55); }
#q231 .card.ready .st::before { content: '◆ '; color: #f3d28a; font-size: 10px; }
#q231 .card.off { opacity: .55; }
#q231 .card .drop { align-self: flex-end; font: inherit; font-size: 11px; color: #bfae8f; background: none; border: 1px solid rgba(232, 220, 196, .25); padding: 0 8px; cursor: pointer; letter-spacing: .14em; }
#q231 .charms { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
#q231 .charms > small { color: #bfae8f; letter-spacing: .3em; font-size: 11px; margin-right: 6px; }
#q231 .chip { font: inherit; font-size: 12px; color: #e8dcc4; background: rgba(226, 205, 160, .05); border: 1px solid rgba(232, 220, 196, .22); padding: 3px 10px; cursor: pointer; letter-spacing: .12em; }
#q231 .chip.sel { border-color: rgba(236, 206, 140, .85); background: rgba(226, 197, 138, .14); }
#q231 .chip.worn::after { content: ' 身につけている'; color: #cfe0c0; font-size: 10px; letter-spacing: .08em; }
#q231 .note { margin-top: 10px; min-height: 1.6em; color: #d9ccb0; font-size: 12px; line-height: 1.6; }
#q231 .ft { margin-top: 8px; display: flex; justify-content: space-between; align-items: center; color: #bfae8f; font-size: 11px; letter-spacing: .12em; }
#q231 .ft kbd { background: rgba(10, 8, 6, .25); border: 1px solid rgba(232, 220, 196, .38); color: #efe5d0; border-radius: 2px; padding: 0 4px; font-family: inherit; font-size: .95em; }
#q231 .ft button { font: inherit; color: #cfc4ad; background: none; border: 1px solid rgba(232, 220, 196, .3); padding: 2px 12px; cursor: pointer; letter-spacing: .14em; }
body.touch #q231 .ft kbd { display: none; }
`;
export function createQuest231UI(d) {
  const S = () => d.G.quest231;
  const inv = () => d.inv();
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const st = {
    built: false, board: null, boardPos: new THREE.Vector3(QUEST231.board.at[0], 0, QUEST231.board.at[1]), sig: NaN, prev: null, bright: 0, dim: null, on: null,
    rows: [], html: '', inv: '', ready: -1, ob: null, obId: '', tag: null, tagShown: false, tagX: -1, tagY: -1,
    rested: false, day: -1, ped: null, pedGroup: null, pedSite: undefined, pedSpot: { x: 0, z: 0, fx: 0, fz: 0 }, pedSpots: {},
    panel: null, mode: '', sel: 0, items: [], note: '',
    hp: NaN, since: 0, acc: 0, pstate: '', fxKey: '', fx: charmFx231(''), healed: 0, guarded: 0, refunded: 0, stGiven: 0,
  };
  const ctx = {
    found: (k) => !!d.found && d.found(k), seen: (p) => !!d.seen && d.seen(p), quest: (id) => !!d.quest && d.quest(id), outer: () => !!d.outer && d.outer(), area: AREA227.on,
    hunts: () => (d.hunts ? d.hunts() : 0), fought: (p) => !!d.fought && d.fought(p), mark: (m) => !!d.mark && d.mark(m),
  };
  const ground = (x, z) => { const y = d.heightAt(x, z); return Number.isFinite(y) ? y : 0; };
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const el = document.createElement('div'); el.id = 'quest231'; el.setAttribute('aria-live', 'polite');
  (document.querySelector('#hud .bars') || document.getElementById('hud') || document.body).appendChild(el);
  function buildBoard() {
    const B = QUEST231.board, [x, z] = B.at;
    const yaw = Math.atan2(B.face[0] - x, B.face[1] - z);
    let m = null;
    try { m = d.part(d.assets, QUEST231.file, 'Board231'); } catch (e) { d.log?.('quest231: no board model (' + (e && e.message) + ')'); }
    if (m) {
      m.name = 'Board231';
      m.position.set(x, ground(x, z) - 0.05, z);
      m.rotation.y = yaw;
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      d.scene.add(m);
    }
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [lx, r] of B.col) d.colliders.push({ x: x + lx * c, z: z - lx * s, r, q231: true });
    st.board = m;
    st.boardPos.set(x, ground(x, z), z);
  }
  const restOf = (id) => FIELD218_PLACES.rests.find((r) => r.id === id) || null;
  const siteRest = (id) => restOf(QUEST232.on ? rest232(id) : id);
  function spotAt(id) {
    if (st.pedSpots[id]) return st.pedSpots[id];
    const r = siteRest(id);
    if (QUEST232.on) { const o = stopSpot232(id) || spot232(r, ground, d.colliders, st.ped ? st.ped.col : null); if (o) return (st.pedSpots[id] = o); }
    if (!r) return null;
    const [x, z] = r.at, [sx, sz] = r.spot, y0 = ground(x, z);
    let ux = sx - x, uz = sz - z; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const own = st.ped ? st.ped.col : null;
    let best = null;
    for (const a of [1.9, -1.9, 2.5, -2.5, 1.3, -1.3, 3.0, -3.0, 0.8, -0.8]) {
      const ca = Math.cos(a), sa = Math.sin(a), vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
      const px = x + vx * PEDDLER231.dist, pz = z + vz * PEDDLER231.dist;
      if (Math.abs(ground(px, pz) - y0) > 0.45 || Math.hypot(px - sx, pz - sz) < 1.6) continue;
      if (!d.colliders.every((c) => c === own || c.npc || Math.hypot(c.x - px, c.z - pz) > c.r + 0.55)) continue;
      best = { x: px, z: pz, fx: (x + sx) / 2, fz: (z + sz) / 2 };
      break;
    }
    if (!best) best = { x: x + uz * PEDDLER231.dist, z: z - ux * PEDDLER231.dist, fx: x, fz: z };
    st.pedSpots[id] = best;
    return best;
  }
  function makePeddler() {
    const h = new THREE.Group();
    let m = null;
    try { m = d.part(d.assets, QUEST231.file, 'Peddler231'); } catch (e) { d.log?.('quest231: no peddler model (' + (e && e.message) + ')'); }
    if (m) { m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); h.add(m); }
    h.userData.real = true; h.userData.seated = false;
    return h;
  }
  st.pedGroup = new THREE.Group(); st.pedGroup.name = 'Peddler231Site'; st.pedGroup.visible = false;
  d.scene.add(st.pedGroup);
  function npcDefs() {
    const site = peddlerSite231(S().day) || 'path', sp = spotAt(site) || { x: -6, z: 46, fx: -4, fz: 46 };
    return [{ id: PEDDLER231.id, node: 'Peddler231', name: PEDDLER231.name, pos: [sp.x, sp.z], face: [sp.fx, sp.fz], tint: [0.8, 0.7, 0.6],
      lines: ['山から山へ、荷を担いで歩いておる。'], make: makePeddler, group: () => st.pedGroup }];
  }
  function placePeddler() {
    const n = st.ped || (st.ped = d.npcs?.()?.list.find((m) => m.id === PEDDLER231.id) || null);
    const site = peddlerSite231(S().day);
    st.pedSite = site;
    if (!n) return;
    const sp = site ? spotAt(site) : null;
    if (!sp) { st.pedGroup.visible = false; n.col.x = 9999; n.col.z = 9999; d.log?.('quest231: the peddler is away today (day ' + S().day + ')'); return; }
    n.x = sp.x; n.z = sp.z; n.ox = 0; n.oz = 0; n.shy = 0;
    n.col.x = sp.x; n.col.z = sp.z;
    n.yaw0 = Math.atan2(sp.fx - sp.x, sp.fz - sp.z); n.yaw = n.yaw0; n.root.rotation.y = n.yaw0;
    n.root.position.set(sp.x, ground(sp.x, sp.z) - 0.01, sp.z);
    n.def.pos = [sp.x, sp.z];
    st.pedGroup.visible = true;
    d.log?.(`quest231: the peddler at r:${site} (${sp.x.toFixed(1)}, ${sp.z.toFixed(1)}) day ${S().day}`);
  }
  function talkHook(n, b) {
    if (!n || n.id !== PEDDLER231.id) return b;
    const s = S(), first = !s.met, r = hintFor231(s), rest = siteRest(st.pedSite);
    const hint = r ? `里の掲示板に「${r.title}」の貼り紙があったろう。${r.hint}` : 'このあたりの獣の話なら、また今度聞かせてやろう。';
    const lines = first
      ? ['おや、狩人さんかい。わしは弥助。山から山へ、荷を担いで歩く商いをしておる。', '山の中じゃ銭はなんの役にも立たん。獲物の皮や牙と、わしの荷を取り替えようじゃないか。', hint, '日によって休み処を移っておる。見かけたら声をかけておくれ。荷を見ていくかい。']
      : [`${rest ? rest.name + 'の火はあたたかいな。' : ''}また会ったな、狩人さん。`, hint, '荷を見ていくかい。'];
    return { lines, onClose: (done) => {
      if (!s.met) { s.met = 1; d.save('quest231 met'); d.mapTouch?.(); }
      if (done) openPanel('trade');
    } };
  }
  function ensurePanel() {
    if (st.panel) return st.panel;
    const p = document.createElement('div'); p.id = 'q231'; p.setAttribute('role', 'dialog');
    p.innerHTML = '<div class="hd"><b></b><small></small></div><div class="cards"></div><div class="charms"></div><div class="note"></div>'
      + '<div class="ft"><span class="keys"></span><button type="button" class="close">閉じる</button></div>';
    (document.getElementById('hud') || document.body).appendChild(p);
    p.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const dr = e.target.closest('.drop');
      if (dr) { e.preventDefault(); const i = Number(dr.dataset.i); if (drop231(S(), i)) { d.save('quest231 drop'); d.log?.('quest231 dropped slot ' + i); st.note = '貼り紙を板に戻した。'; render(); } return; }
      const b = e.target.closest('button');
      if (!b) return;
      e.preventDefault();
      if (b.classList.contains('close')) { closePanel(); return; }
      const i = Number(b.dataset.i);
      if (Number.isFinite(i)) { if (st.sel === i) act(); else { st.sel = i; render(); } }
    });
    addEventListener('keydown', (e) => {
      if (!st.mode) return;
      const c = e.code;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.repeat && !/Arrow/.test(c)) return;
      const n = st.items.length;
      if (c === 'Escape' || c === 'KeyI' || c === 'Tab') closePanel();
      else if (c === 'ArrowRight' || c === 'KeyD' || c === 'ArrowDown' || c === 'KeyS') { if (n) { st.sel = (st.sel + 1) % n; render(); } }
      else if (c === 'ArrowLeft' || c === 'KeyA' || c === 'ArrowUp' || c === 'KeyW') { if (n) { st.sel = (st.sel - 1 + n) % n; render(); } }
      else if (c === 'KeyF' || c === 'Enter' || c === 'NumpadEnter' || c === 'Space') act();
      else if (/^Digit[1-9]$/.test(c)) { const i = Number(c.slice(5)) - 1; if (i < n) { st.sel = i; render(); } }
    }, true);
    st.panel = p;
    return p;
  }
  function openPanel(mode) {
    if (!(d.canOpen ? d.canOpen() : true)) return false;
    ensurePanel();
    st.mode = mode; st.sel = 0; st.note = '';
    if (mode === 'board') {
      const s = S(), i0 = s.board.findIndex((b, i) => progress231(s, inv(), i).ready);
      st.sel = i0 >= 0 ? i0 : Math.max(0, s.board.findIndex((b) => !b.take));
    }
    d.ui(true);
    d.board232?.(true, false);
    const pr = d.$ ? d.$('prompt') : null; if (pr) pr.style.display = 'none';
    tag();
    st.panel.classList.add('on');
    render();
    d.sfx?.talk164?.();
    d.log?.('quest231 open ' + mode);
    return true;
  }
  function closePanel() {
    if (!st.mode) return;
    st.mode = ''; st.panel.classList.remove('on');
    d.ui(false);
  }
  const KEYS = '<kbd>←</kbd><kbd>→</kbd> 選ぶ　';
  function render() {
    const p = st.panel, s = S(), I = inv();
    if (!p || !st.mode) return;
    const hd = p.querySelector('.hd'), cards = p.querySelector('.cards'), charms = p.querySelector('.charms');
    st.items = [];
    let html = '';
    if (st.mode === 'board') {
      hd.firstChild.textContent = '依頼の掲示板';
      hd.lastChild.textContent = s.blade ? `信頼 ${s.trust}　里刃「結」を授かった` : `信頼 ${s.trust}　里刃「結」まで あと ${Math.max(0, QUEST231.bladeAt - s.trust)}`;
      s.board.forEach((b, i) => {
        const r = reqById231(b.id); if (!r) return;
        const pr = progress231(s, I, i), ch = r.charm && !s.charms.includes(r.charm) ? CHARMS231[r.charm].name : '';
        const items = ch || !r.alt ? r.items : Object.fromEntries(Object.entries({ ...r.items, ...r.alt }).map(([k]) => [k, (r.items[k] || 0) + (r.alt[k] || 0)]));
        const state = pr.ready ? '報告する' : b.take ? `受けている　${Math.min(pr.have, pr.need)} / ${pr.need}` : '受ける';
        st.items.push({ kind: 'slip', i });
        html += `<button type="button" class="card${st.sel === st.items.length - 1 ? ' sel' : ''}${b.take ? ' taken' : ''}${pr.ready ? ' ready' : ''}" data-i="${st.items.length - 1}">`
          + `<h4>${esc(r.title)}</h4><div class="who">${esc(r.from)}より</div>`
          + `<div class="gl"><span>目標</span>${esc(goalOf(r))}</div>`
          + `<div class="rw"><span>礼</span>${esc(goods(items))}${ch ? `・${esc(ch)}` : ''}・信頼+${r.trust}</div>`
          + `<div class="st">${state}</div>${b.take && !pr.ready ? `<span class="drop" data-i="${i}" role="button">取り下げる</span>` : ''}</button>`;
      });
      if (!s.board.length) html = '<div class="note">貼り紙はない。休み処で一晩明かせば、新しい頼みごとが貼り出される。</div>';
      let ch = '';
      if (s.charms.length) {
        ch = '<small>守り</small>';
        for (const c of s.charms) {
          st.items.push({ kind: 'charm', id: c });
          const k = st.items.length - 1;
          ch += `<button type="button" class="chip${st.sel === k ? ' sel' : ''}${s.wear === c ? ' worn' : ''}" data-i="${k}">${esc(CHARMS231[c].name)}</button>`;
        }
      }
      charms.innerHTML = ch;
    } else {
      const ofs = offersFor231(s.day, s.trust), rest = siteRest(st.pedSite);
      hd.firstChild.textContent = '弥助の荷';
      hd.lastChild.textContent = `${rest ? '休み処「' + rest.name + '」　' : ''}取り替えは一日一度ずつ`;
      for (const id of ofs) {
        const o = offerById231(id); if (!o) continue;
        const why = canTrade231(s, I, id);
        const have = Object.entries(o.give).map(([it, n]) => `${nameOf(it)} ${Math.min(n, I[it] || 0)}/${n}`).join('　');
        st.items.push({ kind: 'offer', id });
        html += `<button type="button" class="card${st.sel === st.items.length - 1 ? ' sel' : ''}${why ? ' off' : ''}" data-i="${st.items.length - 1}">`
          + `<h4>${esc(goods(o.get))}</h4><div class="who">${o.rare ? '奥にしまってあった品' : '弥助の荷'}</div>`
          + `<div class="gl"><span>渡す</span>${esc(goods(o.give))}</div><div class="rw"><span>手持ち</span>${esc(have)}</div>`
          + `<div class="st">${why === 'traded' ? '今日は取り替えた' : why ? '足りない' : '取り替える'}</div></button>`;
      }
      charms.innerHTML = s.trust < QUEST231.rareAt ? `<small>信頼が ${QUEST231.rareAt} になると、奥の品も見せてもらえる</small>` : '';
    }
    cards.innerHTML = html;
    const it = st.items[st.sel];
    let note = st.note;
    if (!note && it && it.kind === 'charm') note = `${CHARMS231[it.id].name}　${CHARMS231[it.id].note}${d.hunter()?.weaponId === QUEST231.blade ? '（「結」を手にして倍）' : ''}`;
    if (!note && it && it.kind === 'slip') { const r = reqById231(s.board[it.i]?.id); if (r && r.charm && !s.charms.includes(r.charm)) note = `${CHARMS231[r.charm].name}　${CHARMS231[r.charm].note}`; }
    p.querySelector('.note').textContent = note;
    const verb = !it ? '' : it.kind === 'charm' ? (s.wear === it.id ? '外す' : '身につける') : it.kind === 'offer' ? '取り替える' : progress231(s, I, it.i).ready ? '報告する' : s.board[it.i]?.take ? '' : '受ける';
    p.querySelector('.keys').innerHTML = KEYS + (verb ? '<kbd>F</kbd> ' + verb + '　' : '') + '<kbd>Esc</kbd> 閉じる';
  }
  function act() {
    const s = S(), I = inv(), it = st.items[st.sel];
    st.note = '';
    if (!it) return;
    if (it.kind === 'charm') {
      const w = wear231(s, it.id);
      st.note = w ? `${CHARMS231[w].name}を身につけた。` : '守りを外した。';
      d.sfx?.clank?.(); d.save('quest231 wear ' + (w || '-')); d.log?.('quest231 wear ' + (w || '-'));
      st.fxKey = ''; render(); return;
    }
    if (it.kind === 'offer') {
      const r = trade231(s, I, it.id);
      if (!r.ok) { st.note = r.why === 'traded' ? 'それは今日はもう取り替えた。' : '渡す品が足りない。'; render(); return; }
      st.note = `${goods(r.offer.get)}を受け取った。`;
      d.sfx?.pickup?.();
      const H = d.hunter(); if (H) for (const [k, n] of Object.entries(r.offer.get)) d.addFloat(`${ITEMS[k] ? ITEMS[k].short : k} +${n}`, tmp.set(H.pos.x, H.pos.y + 2.1, H.pos.z), 'head');
      d.save('quest231 trade ' + it.id); d.log?.('quest231 traded ' + it.id); d.onReward?.(); render(); return;
    }
    const b = s.board[it.i];
    if (!b) return;
    if (progress231(s, I, it.i).ready) { report(it.i); return; }
    if (b.take) { st.note = 'まだ品がそろっていない。'; render(); return; }
    const r = take231(s, it.i);
    if (r.ok) {
      const q = reqById231(r.id), pr = progress231(s, I, it.i);
      st.note = pr.ready ? `「${q.title}」を受けた。品はもうそろっている。` : `「${q.title}」を受けた。`;
      d.sfx?.pickup?.(); st.bright = T231.bright;
      d.save('quest231 take ' + r.id); d.log?.('quest231 took ' + r.id); d.mapTouch?.();
    }
    render();
  }
  function report(i) {
    const s = S(), I = inv();
    const r = turnIn231(s, I, i, ctx);
    if (!r.ok) { d.log?.('quest231 report refused ' + i); return false; }
    const H = d.hunter();
    if (H) for (const [k, n] of r.items) d.addFloat(`${ITEMS[k] ? ITEMS[k].short : k} +${n}`, tmp.set(H.pos.x, H.pos.y + 2.1, H.pos.z), 'head');
    st.note = `「${r.req.title}」を果たした。礼　${goods(Object.fromEntries(r.items))}${r.charm ? '・' + CHARMS231[r.charm].name : ''}　信頼+${r.trust}`;
    d.banner('依頼達成', `${r.req.title}　信頼 ${s.trust}${r.charm ? '　' + CHARMS231[r.charm].name + 'を授かった' : ''}`, 2.8);
    d.sfx?.pickup?.();
    if (r.charm) d.sfx?.rareGlint?.();
    if (r.blade) {
      d.giveBlade?.();
      setTimeout(() => { d.banner('里刃「結」を授かった', '里の者が一人ひと筋ずつ布を結んだ刃。持ち物の「武器」で手にできる', 3.6); d.sfx?.rareGlint?.(); }, 1400);
    }
    d.onReward?.();
    d.save('quest231 report ' + r.req.id);
    d.log?.(`quest231 reported ${r.req.id} -> ${JSON.stringify(r.items)} charm ${r.charm || '-'} trust ${s.trust}${r.blade ? ' blade' : ''} new ${r.added.join(',')}`);
    d.mapTouch?.();
    st.sel = Math.min(st.sel, Math.max(0, s.board.length - 1));
    st.sig = signature231(s, I); rebuild(false);
    d.board232?.(true, true);
    render();
    return true;
  }
  function rebuild(first) {
    const s = S(), I = inv(), prev = st.prev || {}, next = {};
    const rows = [];
    let changed = '', ready = -1;
    s.board.forEach((b, i) => {
      if (!b.take) return;
      const r = reqById231(b.id); if (!r) return;
      const p = progress231(s, I, i);
      rows.push({ id: r.id, title: r.title, label: labelOf(r), have: Math.min(p.have, p.need), need: p.need, ready: p.ready, giverName: '掲示板', giver: 'board231' });
      next[r.id] = { have: p.have, ready: p.ready };
      if (p.ready && ready < 0) ready = i;
      const q = prev[r.id];
      if (first || !q) return;
      const H = d.hunter();
      if (p.have > q.have && !p.ready && H) { d.addFloat(`${labelOf(r)} ${Math.min(p.have, p.need)}/${p.need}`, tmp.set(H.pos.x, H.pos.y + 2.3, H.pos.z), 'head'); d.sfx?.talk164?.(); changed = r.id; }
      if (p.ready && !q.ready) { d.banner('依頼の品がそろった', `${r.title}　拠点の掲示板に届ける`, 2.6); d.sfx?.pickup?.(); changed = r.id; }
    });
    st.prev = next; st.rows = rows; st.ready = ready;
    if (changed || (!first && rows.length !== Object.keys(prev).length)) st.bright = T231.bright;
    const top = (rows.find((r) => r.id === changed) || rows.find((r) => r.ready) || rows[0] || {}).id;
    const html = rows.length ? '<small>掲示板</small>' + rows.map((r) => `<div class="r${r.ready ? ' ready' : ''}${r.id === top ? ' top' : ''}">`
      + (r.ready ? `掲示板に報告　<i>${esc(r.title)}</i>` : `${esc(r.label)} ${r.have}/${r.need}<i>掲示板</i>`) + '</div>').join('') : '';
    if (html !== st.html) { st.html = html; el.innerHTML = html; }
    const on = rows.length > 0;
    if (on !== st.on) { st.on = on; el.classList.toggle('on', on); }
    st.inv = rows.length ? '<small>掲示板</small>' + rows.map((r) => `<div class="${r.ready ? 'got' : ''}"><span>${esc(r.label)}</span><b>${r.ready ? '報告' : r.have + '/' + r.need}</b></div>`).join('') : '';
    if (st.mode) render();
  }
  function charms(dt) {
    const H = d.hunter(), s = S();
    if (!H || !(dt > 0)) return;
    const k = H.weaponId === QUEST231.blade ? 2 : 1;
    const key = s.wear + k;
    if (key !== st.fxKey) { st.fxKey = key; st.fx = charmFx231(s.wear, k); }
    const F = st.fx, hp = H.hp, max = H.maxHp;
    if (!Number.isFinite(hp) || !Number.isFinite(max) || H.state === 'dead' || hp <= 0) { st.hp = hp; st.since = 0; st.acc = 0; st.pstate = H.state; return; }
    if (Number.isFinite(st.hp) && hp < st.hp - 1e-3) {
      st.since = 0; st.acc = 0;
      if (F.guard > 0) { const back = Math.min(max - hp, (st.hp - hp) * F.guard); if (back > 0) { H.hp = hp + back; st.guarded += back; } }
    } else st.since += Math.min(dt, 0.25);
    if (F.heal > 0 && st.since >= F.after && H.hp < max * F.cap) {
      st.acc += Math.min(dt, 0.25) * F.heal;
      const n = Math.floor(st.acc);
      if (n > 0) { st.acc -= n; const give = Math.min(n, max * F.cap - H.hp); if (give > 0) { H.hp += give; st.healed += give; } }
    }
    if (F.st > 0 && Number.isFinite(H.st) && H.stDelay <= 0 && H.st < H.maxSt) { const g = Math.min(H.maxSt - H.st, 24 * F.st * Math.min(dt, 0.25)); H.st += g; st.stGiven += g; }
    if (F.dodge > 0 && H.state === 'dodge' && st.pstate !== 'dodge' && Number.isFinite(H.st)) { const g = Math.min(H.maxSt - H.st, 22 * (FX229.st || 1) * WALK307.st * F.dodge * EASE345.st);   if (g > 0) { H.st += g; st.refunded += g; } }
    st.hp = H.hp; st.pstate = H.state;
  }
  function tag() {
    const H = d.hunter(), cam = d.camera;
    let show = st.ready >= 0 && !!H && !!cam && !d.quiet() && !!st.board;
    let x = 0, y = 0;
    if (show) {
      const dx = st.boardPos.x - H.pos.x, dz = st.boardPos.z - H.pos.z;
      show = dx * dx + dz * dz < T231.tagR * T231.tagR;
    }
    if (show) {
      tmp2.copy(st.boardPos); tmp2.y += T231.tagY; tmp2.project(cam);
      show = tmp2.z < 1 && Math.abs(tmp2.x) < 1.05 && Math.abs(tmp2.y) < 1.05 && Number.isFinite(tmp2.x + tmp2.y);
      x = (tmp2.x * 0.5 + 0.5) * innerWidth; y = (-tmp2.y * 0.5 + 0.5) * innerHeight;
    }
    if (show && !st.tag) { st.tag = document.createElement('div'); st.tag.className = 'tag181 report'; st.tag.textContent = '報告'; (d.labels || document.body).appendChild(st.tag); }
    if (!st.tag) return;
    if (show !== st.tagShown) { st.tagShown = show; st.tag.style.display = show ? 'block' : 'none'; }
    if (show && (Math.abs(x - st.tagX) > 0.5 || Math.abs(y - st.tagY) > 0.5)) { st.tagX = x; st.tagY = y; st.tag.style.left = x.toFixed(1) + 'px'; st.tag.style.top = y.toFixed(1) + 'px'; }
  }
  function nearVent() {
    const H = d.hunter();
    if (!AREA227.on || !H || H.pos.z < 330) return -1;
    const R = QUEST231.ventR;
    for (let i = 0; i < VENTS231.length; i++) { const v = VENTS231[i]; if ((H.pos.x - v[0]) ** 2 + (H.pos.z - v[1]) ** 2 < R * R) return i; }
    return -1;
  }
  const nearBoard = () => { const H = d.hunter(); return !!H && !!st.built && (H.pos.x - st.boardPos.x) ** 2 + (H.pos.z - st.boardPos.z) ** 2 < QUEST231.board.r ** 2; };
  const api = {
    get state() { return S(); },
    get open() { return !!st.mode; },
    npcDefs,
    talkHook,
    build() {
      if (st.built) return;
      buildBoard();
      st.built = true;
      const s = S();
      if (fillBoard231(s, ctx).length) d.log?.('quest231: board ' + s.board.map((b) => b.id).join(','));
      d.log?.('quest231: built, day ' + s.day + ', trust ' + s.trust);
    },
    reset() { st.sig = NaN; st.prev = null; st.day = -1; st.hp = NaN; st.fxKey = ''; if (st.built) fillBoard231(S(), ctx); },
    prompt() {
      if (!st.built || st.mode) return '';
      if (nearBoard()) return '<kbd>F</kbd> 掲示板を見る';
      const v = nearVent();
      if (v >= 0) return ventLeft231(S(), v) > 0 ? '<kbd>F</kbd> 硫黄を削る' : '';
      return '';
    },
    interact() {
      if (!st.built || st.mode) return !!st.mode;
      const H = d.hunter();
      if (!H || H.busy) return false;
      if (nearBoard()) { fillBoard231(S(), ctx); return openPanel('board'); }
      const v = nearVent();
      if (v >= 0) {
        const n = dig231(S(), inv(), v);
        if (!n) { d.banner('削りきった岩', '休み処で一晩明かせば、また硫黄がこびりつく', 2.2); return true; }
        const p = tmp.set(VENTS231[v][0], ground(VENTS231[v][0], VENTS231[v][1]) + 0.6, VENTS231[v][1]);
        d.particles?.burst?.('grit', p, 8); d.particles?.burst?.('dust', p, 4);
        d.sfx?.clank?.(); d.sfx?.pickup?.();
        d.addFloat(`硫黄 +${n}`, tmp2.set(H.pos.x, H.pos.y + 2.1, H.pos.z), 'head');
        d.save('quest231 dig ' + v); d.log?.('quest231 dug vent ' + v + ' +' + n);
        d.onReward?.();
        return true;
      }
      return false;
    },
    killed(kind, info) {
      if (!st.built) return;
      const ch = onKill231(S(), kind, info);
      if (ch.length) { d.save('quest231 kill'); d.log?.('quest231 kill ' + JSON.stringify(ch)); }
    },
    update(dt) {
      if (!st.built) return;
      if (!(dt >= 0)) dt = 0;
      const s = S();
      const F = d.field ? d.field() : null, busy = !!(F && F.busy);
      if (st.rested && !busy) {
        const added = newDay231(s, ctx);
        d.save('quest231 day ' + s.day); d.log?.(`quest231 day ${s.day}: board ${s.board.map((b) => b.id + (b.take ? '*' : '')).join(',')} (new ${added.join(',')})`);
        d.mapTouch?.();
      }
      st.rested = busy;
      if (s.day !== st.day) { st.day = s.day; placePeddler(); }
      const sig = signature231(s, inv());
      if (sig !== st.sig) { const first = !Number.isFinite(st.sig); st.sig = sig; rebuild(first); }
      st.bright = Math.max(0, st.bright - dt);
      const dim = st.bright <= 0;
      if (dim !== st.dim) { st.dim = dim; el.classList.toggle('dim', dim); }
      if (!d.quiet()) charms(dt); else { const H = d.hunter(); if (H) { st.hp = H.hp; st.pstate = H.state; } }
      tag();
    },
    objective() {
      const s = S();
      if (st.ready < 0 || !s.board[st.ready]) return null;
      const r = reqById231(s.board[st.ready].id);
      if (!r) return null;
      if (st.obId !== r.id) { st.obId = r.id; st.ob = { text: `掲示板に報告する<br><small style="letter-spacing:0">依頼「${r.title}」の品がそろった</small>`, target: st.boardPos, label: '掲示板' }; }
      return st.ob;
    },
    rows: () => st.rows,
    invHtml: () => st.inv,
    get sig() { return st.sig; },
    done: () => S().n,
    recordExtra: () => [`信頼 ${S().trust}`],
    mapMarks() {
      if (!st.built) return null;
      const s = S(), out = [{ id: 'q231:board', name: '依頼の掲示板', sub: '拠点', text: '里の頼みごとが貼り出される。F で見る。休み処で休むと貼り替わる', x: st.boardPos.x, z: st.boardPos.z, seal: '札', tag: '掲示板' }];
      const site = peddlerSite231(s.day), r = site ? siteRest(site) : null, sp = site ? spotAt(site) : null;
      if (s.met && r && sp) out.push({ id: 'q231:peddler', name: '担ぎ商人の弥助', sub: `今日は休み処「${r.name}」`, text: '獲物の皮や牙を、荷と取り替えてくれる。日によって休み処を移る', x: sp.x, z: sp.z, seal: '商', tag: '行商' });
      if (AREA227.on && s.board.some((b) => b.take && b.id === 'sulphur')) VENTS231.forEach((v, i) => out.push({ id: 'q231:vent' + i, name: '硫黄の岩', sub: '湯の沢', text: '湯気を吹く岩。F で硫黄を削る', x: v[0], z: v[1], seal: '硫', tag: '採取' }));
      return out;
    },
    info() {
      const s = S(), H = d.hunter();
      return { day: s.day, trust: s.trust, board: s.board.map((b, i) => ({ ...b, ...progress231(s, inv(), i) })), done: { ...s.done }, n: s.n, charms: s.charms.slice(), wear: s.wear, blade: s.blade, met: s.met,
        traded: s.traded.slice(), dug: s.dug.map((g) => g.slice()), site: st.pedSite, ped: st.ped ? { x: +st.ped.x.toFixed(2), z: +st.ped.z.toFixed(2), vis: st.pedGroup.visible } : null,
        board3d: st.board ? { x: +st.boardPos.x.toFixed(2), y: +st.boardPos.y.toFixed(2), z: +st.boardPos.z.toFixed(2) } : null, mode: st.mode, sel: st.sel, tracker: el.innerText, panel: st.mode ? st.panel.innerText : '',
        fx: { ...st.fx, healed: +st.healed.toFixed(1), guarded: +st.guarded.toFixed(1), refunded: +st.refunded.toFixed(1), stGiven: +st.stGiven.toFixed(1) }, prompt: api.prompt(), hunter: H ? { x: +H.pos.x.toFixed(2), z: +H.pos.z.toFixed(2) } : null,
        offers: offersFor231(s.day, s.trust), ctx: { lake: ctx.found('r:lake'), vale: ctx.found('r:vale'), yu: gateOpen231(reqById231('ten'), ctx), oni: gateOpen231(reqById231('onikuma'), ctx), plume: gateOpen231(reqById231('plume'), ctx), hunts: ctx.hunts() }, posted: (s.posted || []).slice() };
    },
    openPanel, closePanel, act, report,
    select(i) { if (st.mode && i >= 0 && i < st.items.length) { st.sel = i; render(); } return st.sel; },
    newDay() { const a = newDay231(S(), ctx); d.mapTouch?.(); return a; },
  };
  if (typeof window !== 'undefined') window.__quest231 = api;
  return api;
}
