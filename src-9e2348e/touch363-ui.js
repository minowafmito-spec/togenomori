import { TOUCH363, say363, word363, kit363, HELP363 } from './touch363.js';
export const touched363 = () => TOUCH363.on && typeof document !== 'undefined' && document.body.classList.contains('touch');
const BENCH363 = ['bench275', 'mat283', 'bench279', 'rest280', 'trap264bench'];
const BOX363 = ['inv', 'cook286c', 'trap264wind', 'bow275panel', 'hound269panel', 'light279', 'des283', 'noise282'];
const SKIP363 = 'script, style, #prompt, #cook286p, #touch, #debug, #fps338';
const KEYS363 = /[A-Z]|クリック|ドラッグ|数字キー/;
const CSS363 = `
#tMenu, #tMap, #tKit, #kit363, #hud363, #turn363, .t363b, #pause338 .full363 { display: none; }
body.t363 { touch-action: pan-x pan-y; overscroll-behavior: none; --l363: calc(env(safe-area-inset-left) + 14px); }
body.t363 #tMenu, body.t363 #tMap, body.t363 #tKit { display: block; }
body.t363 #touch button.s363 { width: 46px; height: 46px; min-width: 46px; min-height: 46px; font-size: 12px; font-weight: 600; border-width: 1px; background: rgba(20, 16, 12, .5); top: var(--y363, 62px); }
body.t363 #touch #tMenu { left: var(--l363); font-size: 22px; }
body.t363 #touch #tMap { left: calc(var(--l363) + 53px); }
body.t363 #touch #tKit { left: calc(var(--l363) + 106px); }
body.t363 #touch #tKit.open { border-color: #d9b878; background: rgba(60, 42, 24, .72); }
body.t363 #kit363 { position: absolute; left: var(--l363); top: calc(var(--y363, 62px) + 53px); grid-template-columns: repeat(3, 46px); gap: 7px; pointer-events: none; }
body.t363 #kit363.open { display: grid; }
body.t363 #touch #kit363 button { position: static; width: 46px; height: 46px; min-width: 46px; min-height: 46px; font-size: 12px; font-weight: 600; border-width: 1px; background: rgba(20, 16, 12, .5); }
body.t363 #touch #kit363 button.act { border-color: #ffd9a0; background: rgba(126, 66, 28, .78); }
body.t363 #touch #kit363 button.on, body.t363 #touch button.s363.on { background: rgba(184, 80, 28, .8); border-color: #ffd9a0; }
body.t363 #touch #kit363 button.new { animation: new363 .7s ease-in-out infinite alternate; }
@keyframes new363 { to { border-color: #ffd98a; box-shadow: 0 0 14px rgba(255, 190, 90, .85); } }
body.t363 #hud363 { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; position: absolute; left: calc(var(--l363) + var(--k363, 0px)); top: calc(var(--y363, 62px) + 53px); width: 176px; }
body.t363 #hud363 > * { position: static !important; transform: none !important; margin: 0 !important; box-sizing: border-box; width: auto !important; max-width: 176px; font-size: 11px !important; }
body.t363 #hud363 > #inv:not(.show) { display: none; } body.t363 #hud363 > #inv { opacity: 1; }
/* (a headline or a note up: the panels beside it give way, one lay over the other) */
body.t363 #hud363 { transition: opacity .25s ease; } body.t363:has(#toast218.on) #hud363, body.t363:has(#banner[style*="opacity: 1"]) #hud363 { opacity: .08; }
body.t363 #toast218 { white-space: normal; width: max-content; max-width: min(580px, 90vw); } body.t363 #toast218 b { font-size: 16px; letter-spacing: .16em; text-indent: .16em; }
/* the lines in the middle: between the left thumb and the buttons */
body.t363.hud108 #weapon { font-size: 12px; letter-spacing: .14em; opacity: 1; color: #f0e6d2; text-shadow: 0 1px 2px #000, 0 0 5px rgba(0, 0, 0, .9); }
body.t363 #prompt { font-size: 14px; letter-spacing: .06em; text-align: center; white-space: normal; line-height: 1.7; width: max-content; }
body.t363 :is(#prompt, #cook286p) button { pointer-events: auto; touch-action: none; min-height: 42px; max-width: none; margin: 2px 5px; padding: 6px 16px; border: 1px solid #d6b582; border-radius: 21px; background: rgba(34, 24, 16, .86); color: #fff0ce; font: inherit; letter-spacing: .06em; }
body.t363 :is(#prompt, #cook286p) button:active { background: rgba(184, 80, 28, .85); }
body.t363 #cook286p { white-space: normal; text-align: center; width: max-content; }
body.t363.hud108 #hint108 { white-space: normal; text-align: center; line-height: 1.5; width: max-content; }
body.t363 #inv218 :is(.fnote, .fsec) kbd { display: inline; }
body.t363 kbd:empty { display: none !important; }
@media (orientation: landscape) {
  body.t363 :is(#prompt, #cook286p, #hint108, #hide314) { left: calc(50% - 56px) !important; max-width: min(430px, calc(100vw - 420px)); }
  body.t363.hud108 #prompt { bottom: calc(env(safe-area-inset-bottom) + 44px); }
  body.t363.hud108 #hint108 { bottom: calc(env(safe-area-inset-bottom) + 12px); }
  body.t363 #cook286p { bottom: calc(env(safe-area-inset-bottom) + 92px); }
  body.t363 #hide314 { bottom: calc(env(safe-area-inset-bottom) + 92px) !important; }
  body.t363 #inv { left: calc(var(--l363) + 166px); top: var(--y363, 62px); }
}
@media (orientation: portrait) {
  /* (under his feet, left of the buttons' upper row) */
  body.t363 :is(#prompt, #cook286p, #hint108, #hide314) { left: 38% !important; max-width: 62vw; }
  body.t363.hud108 #prompt { bottom: calc(env(safe-area-inset-bottom) + 208px); }
  body.t363.hud108 #hint108 { bottom: calc(env(safe-area-inset-bottom) + 182px); }
  body.t363 #cook286p { bottom: calc(env(safe-area-inset-bottom) + 262px); }
  body.t363 #hide314 { bottom: calc(env(safe-area-inset-bottom) + 262px) !important; }
  body.t363.hud108 #boss { top: calc(var(--y363, 62px) + 58px + var(--r363, 0px)); }
  body.t363 #settings .p338 label { grid-template-columns: 8.6em 1fr; } body.t363 .rg338 { gap: 6px; } body.t363 .rg338 output { min-width: 2.9em; }
  body.t363 #titleHelp table { max-height: 32vh !important; }
  body.t363 #inv { left: calc(var(--l363) + var(--k363, 0px)); top: calc(var(--y363, 62px) + 60px); }
}
/* a talk: the box at the foot, the fighting buttons away while it is open */
body.t363.talk363 #touch > button, body.t363.talk363 #kit363, body.t363.talk363 #hud363 { display: none !important; }
body.t363.touch #dlg164 { bottom: calc(env(safe-area-inset-bottom) + 10px); }
body.t363.talk363 #first363, body.t363.talk363 #prompt, body.t363.talk363 #hint108 { display: none !important; } body.t363.talk363 #toast218 { bottom: 236px; }
body.t363 #dlg164 .foot button { min-height: 42px; padding: 6px 20px; font-size: 13px; }
/* the forging scene: nothing over the picture */
body.t363.scene363 :is(#touch, #first363, #hud363, #prompt, #hint108) { display: none !important; }
/* the smithing screen: rows for a finger, what it takes before the branches; on a low, wide glass the blade, the list and
   what it takes stand side by side (the list had two rows) */
body.t363 #craft .frow { min-height: 42px; align-items: center; }
body.t363 #craftDetail { display: flex; flex-direction: column; } body.t363 #craftDetail > * { flex: none; } body.t363 #craftDetail > .ffork { order: 3; margin-top: 12px; }
body.t363 #craft .facts button { min-height: 44px; }
@media (orientation: landscape) and (max-height: 520px) {
  body.t363 #craft .forge { grid-template-columns: minmax(0, 1fr) minmax(0, 2.15fr); width: 97vw; height: 97vh; height: 97dvh; }
  body.t363 #craft .fside { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr); grid-template-rows: auto minmax(0, 1fr) auto; column-gap: 16px; padding: 8px 14px 8px 8px; }
  body.t363 #craft .fhead { grid-column: 1; grid-row: 1; display: flex; align-items: center; gap: 12px; padding-bottom: 6px; } body.t363 #craft .fhead .a229tabs { margin: 0; }
  body.t363 #craftList { grid-column: 1; grid-row: 2 / span 2; min-height: 0; }
  body.t363 #craftDetail { grid-column: 2; grid-row: 1 / span 2; } body.t363 #craftDetail > .fsec:first-child > small, body.t363 #craftDetail > .ffork + .fsec > small { margin-top: 2px; padding-top: 0; border-top: 0; }
  body.t363 #craft .facts { grid-column: 2; grid-row: 3; margin: 0; padding: 8px 0 0; }
  body.t363 #craft .ftitle { left: 16px; top: 12px; right: 8px; } body.t363 #craftName { font-size: 18px; letter-spacing: .1em; }
  body.t363 #craft .fviewbar { left: 12px; right: 12px; bottom: 10px; flex-direction: column; align-items: flex-start; gap: 6px; }
  body.t363 #cta113.f129 { bottom: calc(env(safe-area-inset-bottom) + 62px); }
}
/* the benches: a row or its button is pressed, a 閉じる in the corner */
body.t363 :is(#bench275, #mat283, #bench279, #rest280, #trap264bench) { max-height: 94vh; max-height: 94dvh; overflow-y: auto; box-sizing: border-box; }
body.t363 :is(#bench275, #mat283, #bench279, #rest280) button[data-r] { min-height: 40px; }
body.t363 button.x363 { position: absolute !important; right: 8px !important; top: 6px !important; transform: none !important; min-width: 74px; min-height: 40px; font: inherit; font-size: 13px; color: #f3ead8; background: rgba(30, 24, 18, .9); border: 1px solid rgba(232, 220, 196, .45); border-radius: 3px; }
body.t363 #trap264bench { top: 12% !important; width: min(440px, 92vw); padding-top: 14px !important; }
body.t363 #trap264bench [data-k363]:not(.x363) { display: flex; align-items: center; flex-wrap: wrap; min-height: 44px; margin: 6px 0; padding: 4px 12px; background: rgba(226, 197, 138, .1); border: 1px solid rgba(226, 197, 138, .5); border-radius: 3px; }
/* 設定: what a phone has no use for away, the list as tall as the glass */
body.t363 .pc363 { display: none !important; }
body.t363 #settings .panel.p338 { position: relative; max-height: 96vh; max-height: 96dvh; }
body.t363 :is(.tabs338 button, #settings .act, .pre345 button, #pause338 button) { min-height: 42px; }
body.t363 #settings .p338 label { margin: 9px 0; } body.t363 #settings .p338 select { min-height: 38px; font-size: 14px; }
body.t363 .rg338 input { height: 34px; }
body.t363 #settings .p338 :is(.note, #setNote) { flex: none; }
@media (max-height: 480px) {
  body.t363 #settings .panel.p338 { width: min(780px, 94vw); padding: 6px 14px 8px; }
  body.t363 #settings .p338 h2 { display: none; }
  body.t363 #settings .p338 .row { position: absolute; right: 12px; top: 5px; margin: 0; }
  body.t363 .tabs338 { padding-right: 118px; } body.t363 .tabs338 button { padding: 5px 9px 4px; }
  body.t363 .body338 { height: calc(96vh - 94px); height: calc(96dvh - 94px); } body.t363 #settings .p338 #setNote { margin: 4px 0 0; }
  body.t363 #pause338 .box338 { padding: 12px 26px 12px; gap: 6px; } body.t363 #pause338 h2 { display: none; }
}
/* the controls, in a phone's words; the title's table scrolls on a low glass */
body.t363 :is(#titleHelp, #settings .keys108) tbody:not(.t363b) { display: none; }
body.t363 tbody.t363b { display: table-row-group; } .t363b td { vertical-align: top; line-height: 1.6; }
body.t363 #titleHelp table { display: block; max-height: 44vh; max-height: 44dvh; overflow-y: auto; -webkit-overflow-scrolling: touch; }
@media (orientation: portrait) { body.t363 #turn363 { display: block; margin: 0 0 10px; font-size: 12px; letter-spacing: .08em; color: #ffd9a6; } }
#first363 { display: none; }
body.t363 #first363.on { display: block; animation: new363in 1s ease; } @keyframes new363in { from { opacity: 0; } }
#first363 > div { position: absolute; padding: 10px 16px; border: 1px dashed rgba(243, 234, 216, .55); border-radius: 14px; background: rgba(14, 12, 9, .5); color: #f3ead8; font-size: 13px; line-height: 1.6; text-align: center; pointer-events: none; }
#first363 b { display: block; font-size: 16px; letter-spacing: .2em; color: #ffd9a6; }
#first363 .mv { left: calc(env(safe-area-inset-left) + 7vw); bottom: calc(env(safe-area-inset-bottom) + 70px); } #first363 .lk { right: calc(env(safe-area-inset-right) + 110px); top: 34%; }
@media (orientation: portrait) { #first363 .lk { right: 20px; top: 46%; } #first363 .mv { bottom: calc(env(safe-area-inset-bottom) + 300px); } }
#lost363 { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; background: rgba(8, 7, 5, .9); color: #e8dcc4; text-align: center; font-size: 14px; line-height: 1.9; }
#lost363 button { display: block; margin: 14px auto 0; min-height: 48px; padding: 8px 26px; font: inherit; font-size: 16px; color: #fff; background: #b8501c; border: 0; }
`;
export function createTouch363(d) {
  const doc = document, body = doc.body, $ = d.$, root = doc.documentElement;
  const X = { on: false, said: 0, taps: 0, keys: {}, kits: 0, lost: 0, full: '' };
  const css = doc.createElement('style'); css.id = 'css363'; css.textContent = CSS363; doc.head.appendChild(css);
  function key(code, down) {
    const e = new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: /^Key[A-Z]$/.test(code) ? code[3].toLowerCase() : /^Digit/.test(code) ? code[5] : code, bubbles: true, cancelable: true });
    e.t363 = true;
    body.dispatchEvent(e);
    if (down) X.keys[code] = (X.keys[code] | 0) + 1;
  }
  function tap(code) { X.taps++; key(code, true); setTimeout(() => key(code, false), 60); look = 0.06; }
  let held = 0;
  function hold(b, code) {
    let id = null;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); d.sound();
      if (id !== null) return;
      id = e.pointerId; held++;
      try { b.setPointerCapture(id); } catch {   }
      b.classList.add('on'); X.taps++; key(code, true); look = 0.06;
    });
    const up = (e) => { if (e.pointerId !== id) return; id = null; held--; b.classList.remove('on'); key(code, false); look = 0.06; };
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  doc.addEventListener('pointerdown', (e) => {
    const b = X.on && e.target.closest ? e.target.closest('[data-k363]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); d.sound(); tap(b.dataset.k363);
  }, true);
  const kitEl = $('kit363'), kitB = $('tKit');
  if ($('tMenu')) hold($('tMenu'), 'Escape');
  if ($('tMap')) hold($('tMap'), 'KeyM');
  const MEM = 'toge-kit363';
  let mem = { o: 1, s: [], f: 0 };
  try { const m = JSON.parse(localStorage.getItem(MEM) || 'null'); if (m && Array.isArray(m.s)) mem = { o: m.o ? 1 : 0, s: m.s.map(String).slice(0, 30), f: m.f ? 1 : 0 }; } catch {   }
  const keep = () => { try { localStorage.setItem(MEM, JSON.stringify(mem)); } catch {   } };
  const seen = new Set(mem.s), fresh = new Map();
  let sig = '', look = 0, atk = '', talk = false, scene = false, yv = '', kv = '';
  if (kitB) {
    kitB.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); d.sound(); mem.o = mem.o ? 0 : 1; keep(); sig = ''; look = 0; kits(0); });
    kitB.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  function kits(dt) {
    look -= dt;
    if (look > 0 || !kitEl) return;
    look = TOUCH363.kitEvery;
    const s = d.state(), list = kit363(s), now = performance.now();
    const add = list.filter((k) => !seen.has(k.id));
    if (add.length) {
      const first = seen.size === 0;
      for (const k of add) { seen.add(k.id); if (!first) fresh.set(k.id, now + 9000); }
      if (!first) mem.o = 1;
      mem.s = [...seen]; keep(); sig = '';
    }
    for (const [id, t] of fresh) if (t < now) { fresh.delete(id); sig = ''; }
    const open = !!mem.o, next = (open ? '+' : '-') + list.map((k) => k.id + k.label + (k.on ? 1 : 0) + (fresh.has(k.id) ? 'n' : '')).join();
    if (next !== sig && !held) {
      sig = next; X.kits++;
      kitB.classList.toggle('open', open); kitB.setAttribute('aria-expanded', String(open)); kitEl.classList.toggle('open', open);
      kitEl.textContent = '';
      if (open) for (const k of list) {
        const b = doc.createElement('button'); b.type = 'button'; b.textContent = k.label; b.dataset.id = k.id;
        if (k.on) b.classList.add('act'); if (fresh.has(k.id)) b.classList.add('new');
        hold(b, k.code); kitEl.appendChild(b);
      }
      const w = open && list.length ? (Math.min(3, list.length) * 53 + 8) + 'px' : '0px';
      if (w !== kv) { kv = w; body.style.setProperty('--k363', w); }
      body.style.setProperty('--r363', (open ? Math.ceil(list.length / 3) * 53 : 0) + 'px');
    }
    const a = s.bowHeld ? '射' : '斬';
    if (a !== atk && $('tAtk')) { atk = a; $('tAtk').textContent = a; }
    const bars = doc.querySelector('#hud .bars');
    if (bars) { const y = Math.round(bars.getBoundingClientRect().bottom + 8); if (y > 20 && y < 260 && y + 'px' !== yv) { yv = y + 'px'; body.style.setProperty('--y363', yv); } }
    boxes();
  }
  const firstEl = doc.createElement('div'); firstEl.id = 'first363'; let firstT = mem.f ? 0 : 11;
  firstEl.innerHTML = '<div class="mv"><b>移動</b>指を置いて倒す<br>端まで倒すと走る</div><div class="lk"><b>見回す</b>なぞる</div>';
  if ($('hud')) $('hud').appendChild(firstEl);
  function first(dt) {
    if (firstT <= 0) return;
    if (!firstEl.classList.contains('on')) firstEl.classList.add('on');
    firstT -= dt;
    if (firstT <= 0) { firstEl.remove(); mem.f = 1; keep(); }
  }
  const stack = doc.createElement('div'); stack.id = 'hud363'; if ($('hud')) $('hud').appendChild(stack);
  const homes = new Map();
  function boxes() {
    for (const id of BOX363) {
      const el = $(id);
      if (!el || el.parentNode === stack) continue;
      homes.set(el, el.parentNode); stack.appendChild(el);
    }
  }
  const orig = new WeakMap();
  function say(n) {
    const v = n.nodeValue, p = n.parentElement;
    if (!v || !p) return;
    const cap = p.tagName === 'KBD';
    if ((!cap && !KEYS363.test(v)) || p.closest(SKIP363)) return;
    let to = cap ? word363(v, p.parentElement ? p.parentElement.textContent : '') : say363(v);
    if (cap && to && p.nextSibling && p.nextSibling.nodeType === 3 && p.nextSibling.nodeValue.trim().startsWith(to)) to = '';
    if (to !== v) { orig.set(n, v); n.nodeValue = to; X.said++; }
  }
  function walk(el, back) {
    if (el.nodeType === 3) { if (!back) say(el); return; }
    const w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (!back) say(n); else if (orig.has(n)) { n.nodeValue = orig.get(n); orig.delete(n); }
  }
  function benches() {
    for (const id of BENCH363) {
      const b = $(id);
      if (b && b.firstChild && b.style.display !== 'none' && !b.querySelector('.x363')) b.insertAdjacentHTML('beforeend', '<button type="button" class="x363" data-k363="Escape">閉じる</button>');
    }
  }
  const obs = typeof MutationObserver === 'undefined' ? null : new MutationObserver((recs) => {
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 3) say(n); else if (n.nodeType === 1) walk(n, false);
    benches();
  });
  for (const tb of doc.querySelectorAll('#titleHelp table, #settings .keys108 table')) {
    const b = doc.createElement('tbody'); b.className = 't363b';
    for (const [a, t] of HELP363) { const r = b.insertRow(); r.insertCell().textContent = a; r.insertCell().textContent = t; }
    tb.appendChild(b);
  }
  function apply(on) {
    if (on === X.on) return;
    X.on = on;
    body.classList.toggle('t363', on);
    if (on) {
      walk(body, false);
      if (obs) obs.observe(body, { childList: true, subtree: true });
      benches(); look = 0; sig = '';
    } else {
      if (obs) obs.disconnect();
      walk(body, true);
      for (const x of doc.querySelectorAll('.x363')) x.remove();
      for (const [el, p] of homes) if (el.parentNode === stack && p) p.appendChild(el);
      homes.clear();
      body.classList.remove('talk363', 'scene363'); talk = scene = false;
      if ($('tAtk')) { $('tAtk').textContent = '斬'; atk = ''; }
      d.relabel();
    }
  }
  function tick(dt) {
    if (!X.on) return;
    const t = d.talk();
    if (t !== talk) { talk = t; body.classList.toggle('talk363', t); }
    const sc = d.scene(); if (sc !== scene) { scene = sc; body.classList.toggle('scene363', sc); }
    if (d.play()) { kits(dt); first(dt); }
  }
  for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, () => { if (X.on) d.sound(); }, { capture: true, passive: true });
  let hushed = false;
  doc.addEventListener('visibilitychange', () => {
    if (doc.hidden) { if (X.on) { hushed = true; d.hush(true); } return; }
    if (hushed) { hushed = false; d.hush(false); }
    awake();
  });
  for (const t of ['gesturestart', 'dblclick']) doc.addEventListener(t, (e) => { if (X.on) e.preventDefault(); }, { passive: false });
  addEventListener('contextmenu', (e) => { if (X.on) e.preventDefault(); });
  addEventListener('orientationchange', () => { for (const ms of [120, 450]) setTimeout(() => dispatchEvent(new Event('resize')), ms); });
  const coarse = () => matchMedia('(pointer: coarse)').matches;
  const ownWindow = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || !!navigator.standalone;
  const asks = root.requestFullscreen || root.webkitRequestFullscreen;
  const isFull = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  async function full(on) {
    try {
      if (on && asks && !isFull()) { await asks.call(root, { navigationUI: 'hide' }); X.full = 'on'; if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); }
      else if (!on && isFull()) { await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); X.full = 'off'; }
    } catch (e) { X.full = String((e && e.name) || e); }
  }
  let lamp = null;
  async function awake() { try { if (X.on && coarse() && navigator.wakeLock && !doc.hidden && (!lamp || lamp.released)) lamp = await navigator.wakeLock.request('screen'); } catch {   } }
  if ($('startBtn')) $('startBtn').addEventListener('click', () => { if (X.on && coarse()) { if (!ownWindow()) full(true); awake(); } });
  const pauseBox = doc.querySelector('#pause338 .box338');
  if (pauseBox && asks) {
    const b = doc.createElement('button'); b.type = 'button'; b.className = 'full363'; pauseBox.insertBefore(b, pauseBox.querySelector('.k338'));
    const name = () => { b.textContent = isFull() ? '全画面をやめる' : '全画面にする'; };
    name(); doc.addEventListener('fullscreenchange', name); doc.addEventListener('webkitfullscreenchange', name);
    b.addEventListener('click', () => full(!isFull()));
    css.textContent += 'body.t363 #pause338 .full363 { display: block; }';
  }
  const menu = doc.querySelector('#start .tmenu');
  if (menu) { const t = doc.createElement('div'); t.id = 'turn363'; t.textContent = 'スマホは横向きにすると広く遊べます'; menu.before(t);
    if (!asks && !ownWindow()) { const h = doc.createElement('div'); h.id = 'home363'; h.textContent = '共有ボタンから「ホーム画面に追加」すると、全画面で遊べます'; menu.after(h); css.textContent += '#home363 { display: none; color: #b9ad97; font-size: 11px; line-height: 1.6; letter-spacing: .04em; margin-top: 10px; } body.t363 #home363 { display: block; }'; }
  }
  if (d.canvas) d.canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault(); X.lost++;
    if ($('lost363')) return;
    const el = doc.createElement('div'); el.id = 'lost363';
    el.innerHTML = '<div>スマホやパソコンの都合で、画面の描画が止まりました。<br>記録は残っています。<button type="button">もう一度読み込む</button></div>';
    el.querySelector('button').addEventListener('click', () => location.reload());
    body.appendChild(el); d.log('touch363 the picture was lost');
  });
  apply(body.classList.contains('touch'));
  const api = { apply, tick, tap, get on() { return X.on; } };
  window.__touch363 = { api, X, tap, kit: (o) => { mem.o = o ? 1 : 0; sig = ''; look = 0; },
    info: () => ({ on: X.on, said: X.said, taps: X.taps, keys: { ...X.keys }, kits: X.kits, open: !!mem.o, row: kitEl ? [...kitEl.children].map((b) => b.dataset.id + (b.classList.contains('act') ? '*' : '')) : [], talk, boxes: [...stack.children].map((b) => b.id), full: X.full, lost: X.lost, y: yv, k: kv }) };
  return api;
}
