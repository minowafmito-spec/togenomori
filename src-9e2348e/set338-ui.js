import { DEF338, OPT338, RANGE338, CAM338, ACT338, look338, holdLock338, hurt338, float338, fullBinds338, bindKey338, keyLabel338, labelMap338, relabel338, norm338, K341, setKeys341, keys341 } from './set338.js';
import { createKeys338 } from './set338-keys.js';
import { SET345, EASE345, GROUP345, PRESET345, presetOf345, setEase345 } from './set345.js';
import { applyMix338, MIX } from './audio.js';
import { SETTINGS, saveSettings } from './settings.js';
import { QUALITY, QUALITY_AUTO338 } from './quality.js';
import { touched363 } from './touch363-ui.js';
const TABS338 = [['screen', '画面'], ['camera', 'カメラ'], ['controls', '操作'], ['sound', '音'], ['hud', '表示'], ['assist', '遊びやすさ']];
const KEEP338 = '#craft, #inv218, #settings, #start, #pause338, #q231, #bench275, #mat283, #bench279, #rest280, #trap264bench, #prompt';
const KBD338 = /<kbd>([^<]*)<\/kbd>/g;
const NOTE341 = '#toast218, #banner, #objText, #dlg164, #hound269panel, #hint108, .fnote, .flack';
const HELP341 = '#titleHelp table, #settings .keys108 table';
const SCREENS338 = ['trap264bench'];
const LKX338 = { hihi: 35, oni: 30, apex: 40, serpent: 40, lord: 40, shiomane: 34, eagle: 46, gama: 34, stag: 42 };
const CROUCH338 = ACT338.find((a) => a.id === 'crouch').def, LOCK338 = ACT338.find((a) => a.id === 'lock').def;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const CSS338 = `
#settings .panel.p338 { width: min(660px, 95vw); max-height: 94vh; display: flex; flex-direction: column; padding: 16px 20px 14px; }
#settings .p338 h2 { margin: 0 0 8px; }
#settings .p338 > .sub { display: none; }
.tabs338 { display: flex; flex-wrap: wrap; gap: 2px; border-bottom: 1px solid #6b4a2a; margin: 0 0 6px; flex: none; }
.tabs338 button { font: inherit; font-size: 13px; letter-spacing: .12em; padding: 6px 12px 5px; background: none; color: #bfae8f; border: 1px solid transparent; border-bottom: 0; border-radius: 3px 3px 0 0; cursor: pointer; }
.tabs338 button:hover { color: #f0e4cc; }
.tabs338 button.on { color: #f6ead2; background: #2a2018; border-color: #6b4a2a; }
.body338 { flex: none; height: min(440px, calc(94vh - 190px)); min-height: 120px; overflow-y: auto; padding: 0 8px 0 0; }
#inv218 #inv338Set { flex: none; white-space: nowrap; color: #e6dac3; border: 1px solid rgba(232, 220, 196, .3); background: transparent; font-size: 13px; padding: 7px 14px; margin-left: auto; margin-right: -4px; }
.pane338 { display: none; } .pane338.on { display: block; }
#settings .p338 label { grid-template-columns: 11em 1fr; margin: 7px 0; font-size: 13px; }
#settings .p338 label > small { grid-column: 2; margin-top: -6px; color: #9f8f72; font-size: 11px; line-height: 1.4; }
#settings .p338 select { font-size: 13px; padding: 3px 6px; min-width: 0; max-width: 100%; }
.rg338 { display: flex; align-items: center; gap: 10px; } .rg338 input { flex: 1; min-width: 0; accent-color: #c8742e; } .rg338 output { min-width: 3.4em; text-align: right; color: #f0e4cc; }
.h338 { margin: 12px 0 4px; padding-top: 8px; border-top: 1px solid rgba(107, 74, 42, .6); font-size: 12px; letter-spacing: .2em; color: #d9ceb8; }
.pane338 > .h338:first-child { margin-top: 2px; padding-top: 0; border-top: 0; }
.n338 { color: #9f8f72; font-size: 11px; line-height: 1.5; margin: 4px 0 6px; }
.kb338 { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; margin: 3px 0; font-size: 13px; }
.kb338 small { margin-left: 8px; color: #9f8f72; font-size: 11px; }
.kb338 button, .rs338 { min-width: 7.5em; font: inherit; font-size: 13px; padding: 3px 10px; background: #241c15; color: #f0e4cc; border: 1px solid #6b4a2a; cursor: pointer; }
.kb338 button.wait { border-color: #ffc878; color: #ffc878; }
.rs338 { margin-top: 6px; font-size: 12px; }
.msg338 { color: #ffd2a8; font-size: 12px; min-height: 1.4em; margin: 4px 0; }
#start .ease345 b { font-weight: 500; color: #ffd9a6; margin-left: .9em; letter-spacing: .14em; } #start .ease345 small { display: block; font-family: system-ui, sans-serif; font-size: 11px; letter-spacing: .05em; color: #cfc2a8; margin-top: 2px; }
@media (max-height: 620px) { #start .ease345 small { display: none; } }
.pre345 { display: flex; gap: 8px; margin: 2px 0 4px; } .pre345 button { flex: 1; font: inherit; font-size: 14px; letter-spacing: .12em; padding: 8px 4px; background: #241c15; color: #cdbd9c; border: 1px solid #6b4a2a; cursor: pointer; } .pre345 button:hover { border-color: #c8742e; } .pre345 button.on { background: #3a2a1a; color: #ffe2b4; border-color: #ffb060; }
#pause338 { position: fixed; inset: 0; display: none; place-items: center; background: rgba(0, 0, 0, .5); z-index: 21; }
#pause338 .box338 { min-width: 260px; padding: 22px 30px 18px; display: flex; flex-direction: column; gap: 10px; text-align: center; background: #1c1611; border: 1px solid #6b4a2a; box-shadow: 0 0 40px rgba(255, 120, 40, .25); color: #e8dcc4; }
#pause338 small { color: #bfae8f; font-size: 11px; letter-spacing: .3em; }
#pause338 h2 { margin: 0 0 6px; font-size: 20px; font-weight: 400; letter-spacing: .3em; }
#pause338 button { font: inherit; font-size: 15px; letter-spacing: .2em; padding: 9px 18px; background: #241c15; color: #f0e4cc; border: 1px solid #6b4a2a; cursor: pointer; }
#pause338 button:hover, #pause338 button:focus-visible { background: #2f241a; border-color: #c8742e; outline: none; }
#pause338 .k338 { color: #9f8f72; font-size: 11px; letter-spacing: .14em; }
#click338 { position: fixed; left: 50%; top: 60%; transform: translateX(-50%); z-index: 6; pointer-events: none; white-space: nowrap; color: #efe5d0; font-size: 13px; letter-spacing: .16em; text-shadow: 0 1px 3px #000, 0 0 8px rgba(0, 0, 0, .8); opacity: 0; transition: opacity .3s ease; }
#click338.on { opacity: .9; }
body.titling #click338, body.touch #click338 { display: none; }
#fps338 { position: fixed; left: 50%; top: 2px; transform: translateX(-50%); z-index: 30; display: none; pointer-events: none; font: 11px/1.2 monospace; color: #e8dcc4; text-shadow: 0 1px 2px #000; }
body.fps338 #fps338 { display: block; }
body.no338hint #hint108, body.no338hint #helpKey108 { display: none !important; }
body.no338obj #objective { display: none !important; }
body.no338trk #quest181, body.no338trk #quest231, body.no338trk #ura332 { display: none !important; }
body.no338tide #tide332 { display: none !important; }
body.t338l :is(#hud .bars, #boss, #objective, #inv, #prompt, #cards81, #help, #hint108, #helpKey108, #toast218, #dlg164) { zoom: 1.15; }
body.t338xl :is(#hud .bars, #boss, #objective, #inv, #prompt, #cards81, #help, #hint108, #helpKey108, #toast218, #dlg164) { zoom: 1.3; }
`;
export function createSet338(d) {
  const doc = document, $ = d.$, canvas = d.canvas;
  const S = {
    tab: 'screen', pause: false, pauseT: -1e9, fromPause: false, sim: false, locked: false, pending: false, exiting: false, relock: false,
    tries: 0, fails: 0, lastFail: -1e9, clicks: 0, lost: 0, hintOn: false, hintFail: false, dlg: false, run: false, dive: false, stillT: 0,
    crouchDown: false, crouchWas: false, fpsN: 0, fpsT: 0, fpsV: 0, layout: null, lk: { t: -1e9, acc: 0 }, map: {}, obs: null, wait: '', tookV: 0, tookT: -1e9,
    qAtLoad: SETTINGS.q, auto: false,
  };
  const R = {};
  S.auto = typeof navigator !== 'undefined' && !!navigator.webdriver && !/[?&]look338=lock\b/.test(location.search);
  const canLock = typeof canvas.requestPointerLock === 'function';
  const lockable = () => SETTINGS.look === 'lock' && !S.auto && canLock;
  const isLocked = () => doc.pointerLockElement === canvas || S.sim;
  const touch = () => doc.body.classList.contains('touch');
  const inPlay = () => d.started() && !d.uiOpen() && !d.forging();
  const screenOpen = () => { for (const id of SCREENS338) { const el = $(id); if (el && el.style.display !== 'none' && el.offsetParent !== null) return true; } return false; };
  const needCursor = () => !d.started() || d.uiOpen() || S.pause || d.dialogOpen() || d.fishBusy() || screenOpen();
  const K = createKeys338({ play: inPlay, menu: d.invOpen });
  function request() {
    if (!lockable() || S.pending || isLocked()) return;
    S.pending = true; S.pendT = performance.now(); S.tries++;
    try {
      const p = canvas.requestPointerLock();
      if (p && typeof p.then === 'function') p.then(null, () => { S.pending = false; S.fails++; S.lastFail = performance.now(); });
    } catch { S.pending = false; S.fails++; S.lastFail = performance.now(); }
  }
  function release() {
    if (S.sim) { S.sim = false; S.locked = false; }
    if (doc.pointerLockElement === canvas) { S.exiting = true; doc.exitPointerLock(); }
  }
  function lost() {
    S.lost++;
    if (d.started() && !d.uiOpen() && !S.pause && !d.forging() && !d.dialogOpen()) openPause();
  }
  doc.addEventListener('pointerlockchange', () => {
    const now = doc.pointerLockElement === canvas;
    S.pending = false;
    if (now) { S.locked = true; S.fails = 0; return; }
    const was = S.locked;
    S.locked = false;
    if (S.exiting) { S.exiting = false; return; }
    if (was) lost();
  });
  doc.addEventListener('pointerlockerror', () => { S.pending = false; S.fails++; S.lastFail = performance.now(); });
  const hintEl = doc.createElement('div'); hintEl.id = 'click338'; hintEl.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(hintEl);
  const fpsEl = doc.createElement('div'); fpsEl.id = 'fps338'; fpsEl.setAttribute('aria-hidden', 'true');
  doc.body.appendChild(fpsEl);
  function hint(on) {
    if (on) {
      const fail = S.fails >= 2;
      if (fail !== S.hintFail || !hintEl.textContent) { S.hintFail = fail; hintEl.textContent = fail ? 'クリックで視点操作（効かないときは右ドラッグで見回す）' : 'クリックで視点操作　Esc でメニュー'; }
    }
    if (on !== S.hintOn) { S.hintOn = on; hintEl.classList.toggle('on', on); }
  }
  const start = $('startBtn');
  if (start) start.addEventListener('click', () => { if (lockable() && !touch()) request(); });
  const pauseEl = doc.createElement('div'); pauseEl.id = 'pause338'; pauseEl.setAttribute('role', 'dialog'); pauseEl.setAttribute('aria-label', '一時停止');
  pauseEl.innerHTML = '<div class="box338"><small>一時停止</small><h2>メニュー</h2><button type="button" data-p="resume">再開</button><button type="button" data-p="set">設定</button><button type="button" data-p="keys">操作の確認・変更</button>' + (SET345.on ? '<button type="button" data-p="assist">遊びやすさ</button>' : '') + '<div class="k338 pc363">Esc で再開</div></div>';
  doc.body.appendChild(pauseEl);
  function openPause() {
    if (S.pause || !d.started()) return;
    S.pause = true; S.pauseT = performance.now();
    d.ui(true);
    if (isLocked()) { S.relock = false; release(); }
    pauseEl.style.display = 'grid';
    const b = pauseEl.querySelector('button');
    if (b) try { b.focus({ preventScroll: true }); } catch {   }
    d.log('set338 pause');
  }
  function closePause(resume, gesture) {
    if (!S.pause) return;
    S.pause = false; pauseEl.style.display = 'none';
    if (doc.activeElement && pauseEl.contains(doc.activeElement)) doc.activeElement.blur();
    if (resume) { d.ui(false); if (gesture && !touch()) request(); }
  }
  pauseEl.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button[data-p]');
    if (!b) return;
    const p = b.dataset.p;
    if (p === 'resume') closePause(true, true);
    else { if (p === 'keys') S.tab = 'controls'; else if (p === 'assist') S.tab = 'assist'; d.openSettings(); }
  });
  const css = doc.createElement('style'); css.id = 'css338'; css.textContent = CSS338; doc.head.appendChild(css);
  const panel = $('settings') ? $('settings').querySelector('.panel') : null;
  const pane = {}, tabBtn = {};
  const mk = (tag, cls, text) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  const pc = (el) => { el.classList.add('pc363'); return el; };
  const ctl = {};
  function rowSel(key, label, opts, note) {
    const lab = mk('label'); lab.append(label);
    const s = doc.createElement('select'); s.id = 's338_' + key;
    for (const [v, t] of opts) { const o = doc.createElement('option'); o.value = String(v); o.textContent = t; s.appendChild(o); }
    s.addEventListener('change', () => set(key, s.value));
    lab.appendChild(s); if (note) lab.appendChild(mk('small', '', note));
    ctl[key] = s; return lab;
  }
  const rowBool = (key, label, note) => rowSel(key, label, [['1', 'オン'], ['0', 'オフ']], note);
  function rowRange(key, label, unit, note) {
    const [lo, hi, step] = RANGE338[key];
    const lab = mk('label'); lab.append(label);
    const w = mk('span', 'rg338'), r = doc.createElement('input'), out = doc.createElement('output');
    r.type = 'range'; r.id = 's338_' + key; r.min = String(lo); r.max = String(hi); r.step = String(step);
    r.addEventListener('input', () => { out.textContent = r.value + unit; set(key, r.value); });
    w.append(r, out); lab.appendChild(w); if (note) lab.appendChild(mk('small', '', note));
    r.out338 = out; r.unit338 = unit;
    ctl[key] = r; return lab;
  }
  function moved(id, text) {
    const el = $(id), lab = el ? el.closest('label') : null;
    if (!lab) return mk('span');
    if (text && lab.firstChild && lab.firstChild.nodeType === 3) lab.firstChild.nodeValue = text;
    return lab;
  }
  const head = (t) => mk('div', 'h338', t), note = (t) => mk('div', 'n338', t);
  const bindBox = mk('div', 'binds338'), msgEl = mk('div', 'msg338');
  const qNote = note('');
  const preBox = mk('div', 'pre345'), preNote = note('');
  const PRE345 = [['easy', 'やさしい'], ['std', '標準'], ['hard', 'きびしい']], PRE345_NOTE = { easy: '受ける傷は半分、与える傷は1.5倍。斬る向きがまわりの獲物に合い、回避とスタミナにも余裕が出る', std: 'ふつうの手ごたえ。斬る向きは前にいる獲物に合う', hard: '受ける傷は1.5倍。攻撃は体が向いている方へ出る', '': '自分で決めた組み合わせ' };
  const ttl345 = SET345.on && $('openSettings') ? mk('button', 'tbtn ease345') : null;
  if (ttl345) {
    ttl345.type = 'button'; ttl345.id = 'ease345'; ttl345.append('遊びやすさ', mk('b'), mk('small')); $('openSettings').before(ttl345);
    ttl345.addEventListener('click', () => { const k = presetOf345(SETTINGS); preset345(k === 'std' ? 'easy' : k === 'easy' ? 'hard' : 'std'); });
  }
  if (panel) {
    panel.classList.add('p338');
    const tabs = mk('div', 'tabs338'), body = mk('div', 'body338');
    tabs.setAttribute('role', 'tablist');
    for (const [id, name] of TABS338) {
      const b = mk('button', '', name); b.type = 'button'; b.dataset.t = id; b.setAttribute('role', 'tab'); tabs.appendChild(b); tabBtn[id] = b;
      const p = mk('div', 'pane338'); p.dataset.t = id; p.setAttribute('role', 'tabpanel'); body.appendChild(p); pane[id] = p;
    }
    const h2 = panel.querySelector('h2');
    if (h2) h2.after(tabs); else panel.prepend(tabs);
    tabs.after(body);
    tabs.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-t]'); if (b) showTab(b.dataset.t); });
    const autoQ = QUALITY_AUTO338 === 'lite' ? '最軽量' : QUALITY_AUTO338 === 'low' ? '低' : '高';
    pane.screen.append(
      rowSel('q', '画質', OPT338.q.map(([v, t]) => [v, v === 'auto' ? `自動（この端末: ${autoQ}）` : t]), '高・中・低・最軽量で描画の重さをまとめて選ぶ（再読み込みで切り替わる）。最軽量はスマホと同じ描き方: 遠くの草木を大きく省き、内蔵グラフィックの PC でも動く'), qNote, 
      moved('setRes'), moved('setShadow'), moved('setTex'),
      rowRange('bright', '明るさ', '%'),
      rowBool('fps', 'フレームレート表示', '画面の上に fps を出す'),
      SET345.on ? rowSel('view', '見通し', OPT338.view, '霧の濃さ。近いほど描くものが減って軽く、遠いほど景色が開ける') : note('描画距離は場所ごとの霧と天気が決めているため、ここでは変えない。'),
    );
    pane.camera.append(
      pc(rowSel('look', '視点の操作', OPT338.look, 'マウス: 画面をクリックするとカーソルが消え、マウスを動かすだけで見回せる。Esc でカーソルが戻り一時停止。素材は F で拾う')),
      pc(rowRange('sensX', 'マウス感度（横）', '%')), pc(rowRange('sensY', 'マウス感度（縦）', '%')),
      rowRange('touchX', 'タッチ感度（横）', '%'), rowRange('touchY', 'タッチ感度（縦）', '%'),
      rowBool('invX', '左右を反転'), rowBool('invY', '上下を反転'),
      pc(rowRange('keyTurn', 'キーでの回転速度', '%', 'Q・E・矢印キー')),
      rowSel('dist', 'カメラの距離', OPT338.dist), pc(rowBool('wheel', 'ホイールで距離を変える')),
      rowSel('camH', 'カメラの高さ', OPT338.camH), rowSel('shoulder', '肩越しの視点', OPT338.shoulder),
      rowRange('fov', '視野角', '°'),
      rowSel('lockMode', 'ロックオン', OPT338.lockMode, 'Tab・中クリック'),
      rowSel('shake', '画面の揺れ', OPT338.shake, '命中・被弾の揺れとズーム'),
      note('カメラはプレイヤーの操作でだけ回る（ロックオン中は獲物を追う）。'),
    );
    const reset = mk('button', 'rs338', 'キー割り当てを初期に戻す'); reset.type = 'button';
    reset.addEventListener('click', () => { stopWait(); saveSettings({ keys: {} }); apply('keys'); fillBinds(); msg('キー割り当てを初期に戻した'); });
    for (const A of ACT338) {
      const row = mk('div', 'kb338'), name = mk('span', '', A.label), b = mk('button');
      if (A.note) name.appendChild(mk('small', '', A.note));
      b.type = 'button'; b.dataset.act = A.id; row.append(name, b); bindBox.appendChild(row);
    }
    bindBox.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-act]'); if (b) wait(b.dataset.act); });
    const keys108 = panel.querySelector('details.keys108');
    pane.controls.append(
      pc(head('キー割り当て')), pc(note('ボタンを押してから、割り当てたいキーを押す（Esc で取り消し）。使用中のキーを選ぶと入れ替わる。')), pc(msgEl), pc(bindBox), pc(reset),
      head('押し方'),
      rowSel('runMode', '走る', OPT338.runMode, '切り替え: 止まると歩きに戻る'), rowSel('crouchMode', 'かがむ', OPT338.crouchMode), rowSel('diveMode', 'もぐる（泳ぎ中）', OPT338.diveMode),
    );
    if (keys108) pane.controls.appendChild(keys108);
    pane.sound.append(
      moved('setVol', '全体の音量'),
      rowRange('volMusic', '音楽', '%'), rowRange('volSfx', '効果音', '%', '斬撃・足音・道具'), rowRange('volAmb', '環境音', '%', '風・葉・虫・波・水・焚き火'), rowRange('volVoice', '声', '%', '獣の鳴き声・人の声'),
    );
    pane.hud.append(
      moved('setHelp', '操作の一覧'),
      rowBool('hudHint', '操作のヒント', '画面下の一行（「離して斬る」「Space 回避」など）と H 操作'),
      rowBool('hudObj', '目的の表示'), rowBool('hudTrk', '依頼の表示'), rowBool('hudTide', '潮の表示'), rowBool('hudNum', 'ダメージの数字'),
      rowSel('text', '文字の大きさ', OPT338.text, '体力・目的・案内・会話の文字'),
    );
    if (SET345.on) {
      for (const [k, t] of PRE345) { const b = mk('button', '', t); b.type = 'button'; b.dataset.pre = k; preBox.appendChild(b); }
      preBox.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-pre]'); if (b) preset345(b.dataset.pre); });
      pane.assist.append(head('まとめて選ぶ'), preBox, preNote, head('ひとつずつ決める'));
    }
    pane.assist.append(
      rowSel('dmg', '受けるダメージ', SET345.on ? OPT338.dmg : OPT338.dmg.filter(([v]) => v >= 0.5 && v < 2), SET345.on ? '獣の攻撃と落下' : ''),
      ...(SET345.on ? [
        rowSel('deal', '与えるダメージ', OPT338.deal, '刃と矢'),
        rowSel('aimK', '攻撃の向きの補正', OPT338.aimK, '斬る瞬間に、体が獲物の方へ向き直る'),
        rowSel('dodgeW', '回避で無傷の時間', OPT338.dodgeW, '転がっている間のうち、攻撃が当たらない長さ'),
        rowSel('stK', 'スタミナと息の減り', OPT338.stK, '走る・転がる・泳ぐ・もぐる・舟を漕ぐ'),
      ] : []),
      rowSel('lockRange', 'ロックオンの届く距離', OPT338.lockRange),
      rowBool('lockAim', '攻撃をロックした獲物へ向ける', 'ロックオン中、斬りかかる向きをロックした獲物にそろえる'),
    );
    panel.addEventListener('pointerdown', (e) => { if (S.wait && !(e.target.closest && e.target.closest('button[data-act="' + S.wait + '"]'))) stopWait(); });
  }
  const urlQ = new URLSearchParams(location.search).get('q');
  if (ctl.q && (urlQ === 'low' || urlQ === 'high' || urlQ === 'lite')) {   ctl.q.disabled = true; qNote.textContent = `URL の ?q=${urlQ} で指定中`; }
  function showTab(t) {
    if (!pane[t]) t = 'screen';
    S.tab = t;
    if (t !== 'controls') stopWait();
    for (const [id] of TABS338) { if (tabBtn[id]) { tabBtn[id].classList.toggle('on', id === t); tabBtn[id].setAttribute('aria-selected', String(id === t)); } if (pane[id]) pane[id].classList.toggle('on', id === t); }
  }
  function msg(t) { msgEl.textContent = t; }
  function fillPre345() {
    if (!SET345.on) return;
    const k = presetOf345(SETTINGS); preNote.textContent = PRE345_NOTE[k];
    for (const b of preBox.children) { b.classList.toggle('on', b.dataset.pre === k); b.setAttribute('aria-pressed', String(b.dataset.pre === k)); }
    if (ttl345) { ttl345.children[0].textContent = (PRE345.find((p) => p[0] === k) || ['', '自分で決めた設定'])[1]; ttl345.children[1].textContent = PRE345_NOTE[k]; }
  }
  function preset345(k) { if (!PRESET345[k]) return; saveSettings({ ...PRESET345[k] }); apply('preset345'); fill(); d.log('set345 preset ' + k); }
  function fillOne(key) {
    const c = ctl[key];
    if (!c) return;
    c.value = String(SETTINGS[key]);
    if (c.out338) c.out338.textContent = c.value + c.unit338;
  }
  function fill() {
    for (const key of Object.keys(ctl)) fillOne(key);
    fillBinds(); fillPre345();
    if (!ctl.q || !ctl.q.disabled) qNote.textContent = SETTINGS.q !== S.qAtLoad ? '画質は再読み込みで切り替わる' : `いまの画質: ${QUALITY.lite ? '最軽量' : QUALITY.mid338 ? '中' : QUALITY.level === 'low' ? '低' : '高'}`; 
  }
  function fillBinds() {
    const b = fullBinds338(SETTINGS.keys);
    for (const el of bindBox.querySelectorAll('button[data-act]')) {
      const id = el.dataset.act, w = S.wait === id;
      el.classList.toggle('wait', w);
      el.textContent = w ? 'キーを押す…' : keyLabel338(b[id], S.layout);
    }
  }
  function wait(id) {
    if (S.wait === id) { stopWait(); return; }
    S.wait = id; msg('');
    K.capture = (code) => { S.wait = ''; if (code !== 'Escape') bind(id, code); fillBinds(); };
    fillBinds();
  }
  function stopWait() { if (!S.wait && !K.capture) return; S.wait = ''; K.capture = null; fillBinds(); }
  function bind(id, code) {
    const A = ACT338.find((a) => a.id === id), before = fullBinds338(SETTINGS.keys), next = bindKey338(SETTINGS.keys, id, code);
    if (!next) { msg(`${keyLabel338(code, S.layout) || code} は割り当てられない（W A S D・H・O・G・X・B・T など役目の決まったキー、Esc・Enter・矢印・Ctrl・Alt）`); return; }
    saveSettings({ keys: next }); apply('keys');
    const after = fullBinds338(next), other = ACT338.find((o) => o.id !== id && after[o.id] !== before[o.id]);
    msg(`「${A.label}」を ${keyLabel338(code, S.layout)} にした` + (other ? `（「${other.label}」は ${keyLabel338(after[other.id], S.layout)} に入れ替え）` : ''));
  }
  addEventListener('blur', () => { if (S.wait) stopWait(); });
  function set(key, raw) {
    const v = norm338({ ...SETTINGS, [key]: raw })[key];
    saveSettings({ [key]: v });
    apply(key);
    fillOne(key);
    if (GROUP345.includes(key)) fillPre345();
    if (key === 'q') { fill(); d.note(); }
  }
  const LK0 = { boar: d.lock.boar, nushi: d.lock.nushi, critter: d.lock.critter };
  function apply(key) {
    const C = SETTINGS;
    R.sensX = C.sensX; R.sensY = C.sensY; R.touchX = C.touchX; R.touchY = C.touchY; R.invX = !!C.invX; R.invY = !!C.invY;
    R.kt = C.keyTurn / 100; R.wheel = !!C.wheel; R.camH = CAM338.camH[C.camH] || 0;
    const sh = CAM338.shoulder[C.shoulder] || 0; R.shOff = Math.abs(sh); R.side = Math.sign(sh);
    R.fov = C.fov; R.shake = own(CAM338.shake, C.shake) ? CAM338.shake[C.shake] : 1; R.lockHold = C.lockMode === 'hold';
    const bright = C.bright / 100;
    if (key === 'bright' && R.bright > 0 && d.renderer) { const e = d.renderer.toneMappingExposure * bright / R.bright; if (Number.isFinite(e)) d.renderer.toneMappingExposure = e; }
    R.bright = bright;
    R.fps = !!C.fps; R.dmg = SET345.on && Number.isFinite(Number(C.dmg)) ? Number(C.dmg) : Number(C.dmg) || 1; setEase345(C);   R.lockAim = !!C.lockAim; R.hudNum = !!C.hudNum;
    R.runT = C.runMode === 'toggle'; R.crouchH = C.crouchMode === 'hold'; R.diveT = C.diveMode === 'toggle';
    if (!R.runT) S.run = false;
    if (!R.diveT) S.dive = false;
    if (!key || key === 'dist') d.cam.dist = CAM338.dist[C.dist] || 6;
    R.lockK = Number(C.lockRange) || 1;
    for (const n in LK0) d.lock[n] = LK0[n] * R.lockK;
    for (const n in LKX338) { if (R.lockK === 1) delete d.lock[n]; else d.lock[n] = LKX338[n] * R.lockK; }
    const B = doc.body.classList;
    B.toggle('no338hint', !C.hudHint); B.toggle('no338obj', !C.hudObj); B.toggle('no338trk', !C.hudTrk); B.toggle('no338tide', !C.hudTide);
    B.toggle('t338l', C.text === 'l'); B.toggle('t338xl', C.text === 'xl'); B.toggle('fps338', R.fps);
    if (!R.fps) { S.fpsN = 0; S.fpsT = 0; }
    applyMix338({ music: C.volMusic / 100, amb: C.volAmb / 100, sfx: C.volSfx / 100, voice: C.volVoice / 100 });
    if (!key || key === 'keys' || key === 'look') { K.set(C.keys); relabel(); }
    if (key === 'look' && !lockable() && isLocked()) release();
  }
  const origText = new WeakMap();
  function kbd(el) {
    if (touched363() || (el.closest(KEEP338) && !el.closest(NOTE341))) return;
    const orig = el.dataset.k338 !== undefined ? el.dataset.k338 : el.textContent;
    const want = own(S.map, orig) ? S.map[orig] : orig;
    if (el.textContent !== want) { el.dataset.k338 = orig; el.textContent = want; }
  }
  function texts(root) {
    if (!root || touched363()) return;
    const w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!origText.has(n)) origText.set(n, n.nodeValue);
      let v = relabel338(origText.get(n), S.map);
      if (lockable()) v = v.replace('右ドラッグ', 'マウス');
      if (n.nodeValue !== v) n.nodeValue = v;
    }
  }
  function key341(n) {
    if (touched363()) return;
    if (!origText.has(n)) origText.set(n, n.nodeValue);
    const p = n.parentElement;
    if (p && p.closest('kbd')) return;
    const v = relabel338(origText.get(n), K341.map);
    if (n.nodeValue !== v) n.nodeValue = v;
  }
  function note341(root) {
    if (!root) return;
    if (root.nodeType === 3) { key341(root); return; }
    const w = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) key341(n);
  }
  function relabel() {
    const map = labelMap338(SETTINGS.keys, S.layout), movedKeys = Object.keys(map).length > 0;
    setKeys341(SETTINGS.keys, S.layout);
    if (lockable()) map['右ドラッグ'] = 'マウス';
    S.map = map; S.mapN = Object.keys(map).length; S.hIn = null;
    for (const k of doc.querySelectorAll('kbd')) kbd(k);
    for (const t of doc.querySelectorAll(HELP341 + ', #settings .p338 label > small')) texts(t);
    for (const t of doc.querySelectorAll(NOTE341)) note341(t);
    if (movedKeys && !S.obs && typeof MutationObserver !== 'undefined') {
      S.obs = new MutationObserver((recs) => {
        for (const r of recs) {
          const t = r.target, el = t && t.nodeType === 1, inNote = el && !!t.closest(NOTE341), inHelp = el && !inNote && !!t.closest(HELP341);
          for (const n of r.addedNodes) {
            if (n.nodeType === 3) { if (inNote) note341(n); continue; }
            if (n.nodeType !== 1) continue;
            if (n.tagName === 'KBD') kbd(n); else for (const k of n.querySelectorAll('kbd')) kbd(k);
            if (inNote || n.matches(NOTE341)) note341(n);
            else if (inHelp) texts(n);
            else if (n.firstElementChild) for (const c of n.querySelectorAll(NOTE341)) note341(c);
          }
        }
      });
      S.obs.observe(doc.body, { childList: true, subtree: true });
    } else if (!movedKeys && S.obs) { S.obs.disconnect(); S.obs = null; }
  }
  { const o = $('help') ? Array.from($('help').querySelectorAll('kbd')).find((k) => k.textContent === 'O') : null; if (o && o.parentNode) o.parentNode.insertAdjacentHTML('beforeend', ' <kbd>Esc</kbd> メニュー'); }
  { const hk = $('helpKey108'); if (hk) hk.insertAdjacentHTML('beforeend', '　<kbd>Esc</kbd> メニュー'); }
  for (const tb of doc.querySelectorAll('#titleHelp table, #settings .keys108 table')) {
    const tr = (tb.tBodies[0] || tb).insertRow(); tr.className = 's338';
    tr.insertCell().textContent = 'メニュー'; tr.insertCell().textContent = 'Esc（一時停止・設定・操作の確認と変更）';
  }
  {
    const foot = doc.querySelector('#inv218 .ifoot'), closeB = $('inv218Close');
    if (foot && closeB) {
      const b = mk('button', 'act ghost', '設定'); b.type = 'button'; b.id = 'inv338Set';
      foot.insertBefore(b, closeB);
      b.addEventListener('click', (e) => { e.stopPropagation(); d.closeInv(); d.openSettings(); });
    }
  }
  try { if (navigator.keyboard && typeof navigator.keyboard.getLayoutMap === 'function') navigator.keyboard.getLayoutMap().then((m) => { S.layout = m; relabel(); fillBinds(); }, () => {}); } catch {   }
  addEventListener('keydown', (e) => {
    if (S.pause && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) {
      const bs = Array.from(pauseEl.querySelectorAll('button')), i = bs.indexOf(doc.activeElement);
      const n = bs[(i + (e.code === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length];
      if (n) n.focus(); e.preventDefault(); return;
    }
    if (e.repeat || !inPlay()) return;
    if (R.runT && (e.code === 'ShiftLeft' || e.code === 'ShiftRight')) { S.run = !S.run; S.stillT = 0; }
    if (e.code === CROUCH338) {
      const b = d.bow(), h = d.hunter();
      S.crouchDown = true; S.crouchWas = !!(b && b.crouch);
      if (R.diveT && h && h.state === 'swim') S.dive = !S.dive;
    }
  });
  addEventListener('keyup', (e) => {
    if (e.code === CROUCH338 && S.crouchDown) {
      S.crouchDown = false;
      const b = d.bow();
      if (R.crouchH && b && b.crouch && !S.crouchWas && typeof b.toggleCrouch === 'function') b.toggleCrouch();
    }
    if (e.code === LOCK338 && R.lockHold && d.started()) d.unlockCam();
  });
  addEventListener('mouseup', (e) => { if (e.button === 1 && R.lockHold && d.started()) d.unlockCam(); });
  { const tl = $('tLock'); if (tl) for (const t of ['pointerup', 'pointercancel']) tl.addEventListener(t, () => { if (R.lockHold && d.started()) d.unlockCam(); }); }
  apply();
  fillPre345();
  showTab('screen');
  const api = {
    looking: () => isLocked() && d.started() && !d.uiOpen(),
    locked: isLocked,
    mx: (dx, held) => look338(dx, R.sensX, R.invX, held),
    my: (dy, held) => look338(dy, R.sensY, R.invY, held),
    tx: (dx) => look338(dx, R.touchX, R.invX, false),
    ty: (dy) => look338(dy, R.touchY, R.invY, false),
    holdLock: (mx) => holdLock338(S.lk, mx, performance.now()),
    keyTurn: () => R.kt,
    wheel: () => R.wheel,
    camH: () => R.camH,
    shoulder: () => R.side,
    shoulderOff: () => R.shOff,
    fov: () => R.fov,
    shake: () => R.shake,
    bright: () => R.bright,
    lockAim: () => R.lockAim,
    hurtK: (dmg) => hurt338(dmg, R.dmg),
    took(n) { S.tookV = n; S.tookT = performance.now(); },
    float(text, cls) {
      let real = null;
      if (cls === 'ouch' && R.dmg !== 1 && performance.now() - S.tookT < 100) { real = S.tookV; S.tookT = -1e9; }
      return float338(text, cls, R.hudNum, real);
    },
    fell() { S.fells = (S.fells || 0) + 1; if (SET345.on && S.fells === 2 && !S.told345 && R.dmg >= 1 && d.toast) { S.told345 = true; d.toast('手ごわいときは', '設定 → 遊びやすさ で「やさしい」を選べる', 6500); } },
    relabel,
    needReload: () => !!(ctl.q && !ctl.q.disabled && SETTINGS.q !== S.qAtLoad),
    html(s) {
      if (!S.mapN || typeof s !== 'string') return s;
      if (s === S.hIn) return S.hOut;
      S.hIn = s; S.hOut = keys341(s).replace(KBD338, (all, k) => (own(S.map, k) ? '<kbd>' + S.map[k] + '</kbd>' : all));
      return S.hOut;
    },
    canvasDown(e) {
      if (!lockable() || e.pointerType === 'touch') return false;
      if (isLocked()) return e.button === 2;
      if (e.button !== 0 || needCursor()) return false;
      if (S.fails >= 2 && performance.now() - S.lastFail < 10000) return false;
      S.clicks++;
      request();
      return true;
    },
    esc() {
      if (!d.started()) return false;
      if (S.pause) { if (performance.now() - S.pauseT > 250) closePause(true, false); return true; }
      if (d.settingsOpen() || d.uiOpen() || d.forging() || d.titleBlend() || S.dlg || d.dialogOpen() || screenOpen()) return false;
      openPause();
      return true;
    },
    onOpen() {
      if (S.pause) { S.fromPause = true; closePause(false); }
      fill(); showTab(S.tab);
    },
    onClose() {
      stopWait();
      if (S.fromPause) { S.fromPause = false; openPause(); }
    },
    input(inp, locked, touchRun) {
      if (R.runT) {
        if (inp.move && inp.move.lengthSq() < 0.0004) { const now = performance.now(); if (!S.stillT) S.stillT = now; else if (now - S.stillT > 700) S.run = false; } else S.stillT = 0;
        inp.sprint = S.run || !!touchRun;
      }
      if (R.diveT) { const h = d.hunter(), sw = !!h && h.state === 'swim'; if (!sw) S.dive = false; inp.dive = !locked && sw && S.dive; }
    },
    frame(now) {
      if (R.fps) {
        S.fpsN++;
        if (!S.fpsT) S.fpsT = now;
        else if (now - S.fpsT >= 500) { const v = Math.round(S.fpsN * 1000 / (now - S.fpsT)); S.fpsN = 0; S.fpsT = now; if (v !== S.fpsV) { S.fpsV = v; fpsEl.textContent = v + ' fps'; } }
      }
      S.dlg = d.dialogOpen();
      if (!d.cam.lock && S.lk.acc) S.lk.acc = 0;
      if (S.pending && now - S.pendT > 2000) S.pending = false;
      if (!lockable()) { if (S.hintOn) hint(false); if (isLocked()) release(); return; }
      const locked = isLocked(), need = needCursor();
      if (locked && need) { S.relock = d.started() && !S.pause; release(); }
      else if (!locked && !need && S.relock) { S.relock = false; request(); }
      hint(!locked && !need && !S.pending && !touch());
    },
  };
  window.__set338 = {
    api, S, R, K, DEF338,
    info: () => ({
      on: true, look: SETTINGS.look, lockable: lockable(), auto: S.auto, locked: isLocked(), sim: S.sim, pending: S.pending, tries: S.tries, fails: S.fails,
      clicks: S.clicks, lost: S.lost, pause: S.pause, fromPause: S.fromPause, hint: S.hintOn, needCursor: needCursor(), relock: S.relock,
      tab: S.tab, settingsOpen: d.settingsOpen(), uiOpen: d.uiOpen(),
      cam: { dist: d.cam.dist, fov: R.fov, camH: R.camH, side: R.side, shOff: R.shOff, sens: [R.sensX, R.sensY, R.touchX, R.touchY], inv: [R.invX, R.invY], keyTurn: R.kt, wheel: R.wheel, shake: R.shake, lockHold: R.lockHold },
      binds: fullBinds338(SETTINGS.keys), table: { ...K.play }, sent: K.sent, swallowed: K.swallowed, wait: S.wait,
      toggles: { run: S.run, dive: S.dive, runT: R.runT, crouchH: R.crouchH, diveT: R.diveT },
      ease: { ...EASE345 }, preset: presetOf345(SETTINGS),
      dmg: R.dmg, lockRange: R.lockK, lock: { ...d.lock, kinds: undefined }, lockAim: R.lockAim, bright: R.bright, fps: R.fps ? S.fpsV : null,
      mix: { ...MIX.k338 }, hud: ['no338hint', 'no338obj', 'no338trk', 'no338tide', 't338l', 't338xl', 'fps338'].filter((c) => doc.body.classList.contains(c)),
      q: { set: SETTINGS.q, atLoad: S.qAtLoad, level: QUALITY.level, mid: !!QUALITY.mid338, lite: !!QUALITY.lite, auto: QUALITY_AUTO338, reload: api.needReload() },
    }),
    sim(kind) {
      if (kind === 'lock') { S.sim = true; S.locked = true; S.pending = false; }
      else if (kind === 'unlock') { if (S.sim) { S.sim = false; S.locked = false; lost(); } }
      else if (kind === 'fail') { S.pending = false; S.fails++; S.lastFail = performance.now(); }
      return window.__set338.info();
    },
    set: (key, value) => set(key, value),
    pause: (on) => (on ? openPause() : closePause(true, false)),
    tab: (t) => showTab(t),
    preset: (k) => { preset345(k); return presetOf345(SETTINGS); },
  };
  return api;
}
