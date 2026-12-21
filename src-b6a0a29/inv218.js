import { ITEMS, WEAPONS, weaponName, CRITTER_ITEMS, HIHI_ITEMS, BRANCH_ITEMS, clampLevel } from './rules.js';
import { STATS, STAT_MAX, SOURCE, traitLine } from './craft.js';
import { ONI_ITEMS } from './rules.js';
import { SERPENT_ITEMS } from './rules.js';
import { EAGLE_ITEMS } from './rules.js';
import { AREA227_ITEMS } from './area227-data.js';
import { BEAST233_ITEMS } from './beast233-data.js';
import { WILD236_IDS } from './wild236-data.js';
import { TRAP264, TRAP264_IDS } from './trap264-data.js';
import { NIGHT279, NIGHT279_IDS } from './night279-data.js';
import { DESERT283, DESERT283_IDS } from './desert283-data.js';
import { LORD326_IDS } from './lord326-data.js';
import { CRAB331_IDS } from './crab331-data.js';
import { QUEST231, QUEST231_IDS } from './quest231-data.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (v, dp) => String(Number((Number.isFinite(v) ? v : 0).toFixed(dp)));
const KAN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export const KEYS225 = {
  w: '↑↓ 選ぶ　←→ 切り替え　Enter 装備　PgUp/PgDn 詳細　I／Esc 閉じる',
  m: '↑↓←→ 選ぶ　Q/E 切り替え　PgUp/PgDn 詳細　I／Esc 閉じる',
  q: '↑↓ 選ぶ　←→ 切り替え　PgUp/PgDn 詳細　I／Esc 閉じる',
  r: '↑↓ 選ぶ　←→ 切り替え　PgUp/PgDn 詳細　I／Esc 閉じる',
};
function usedBy(item) {
  const out = [];
  for (const [id, w] of Object.entries(WEAPONS)) {
    const rs = [w.recipe, ...((w.reforge && w.reforge.recipes) || [])];
    if (rs.some((r) => r && Object.hasOwn(r, item))) out.push(w.short || w.name);
  }
  return out;
}
export function createInv218(d) {
  const $ = d.$;
  const root = $('inv218');
  const ui = { open: false, tab: 'w', sel: { w: 0, m: 0, q: 0, r: 0 } };
  const TABS = d.story ? ['w', 'm', 'q', 'r'] : ['w', 'm', 'q'];
  const rTab = root.querySelector('.itab[data-tab="r"]');
  if (rTab && !d.story) rTab.style.display = 'none';
  const EXTRA = Array.isArray(d.extraTabs) ? d.extraTabs.filter((X) => X && typeof X.id === 'string' && !TABS.includes(X.id)) : [];
  const extraOf = (t) => EXTRA.find((X) => X.id === t) || null;
  const FK = { el: root.querySelector('.fkeys'), text: '' }; FK.text = FK.el ? FK.el.textContent : '';
  const tabsEl = root.querySelector('.itabs');
  for (const X of EXTRA) {
    TABS.push(X.id); ui.sel[X.id] = 0;
    if (tabsEl && !tabsEl.querySelector(`.itab[data-tab="${X.id}"]`)) {
      const b = document.createElement('button');
      b.className = 'itab fchip'; b.dataset.tab = X.id;
      b.innerHTML = `${esc(X.label)}<kbd>${esc(X.keyLabel || String(TABS.length))}</kbd>`;
      tabsEl.appendChild(b);
    }
  }
  const jrows = () => {
    const J = d.story && d.story();
    if (!J) return [];
    const rows = Array.isArray(J.top) ? J.top.slice() : J.gift ? [{ gift: J.gift, end: J.end }] : [];
    return rows.concat(J.items);
  };
  function nextClue(rows) {
    for (let step = 1; step < rows.length; step++) {
      const i = (ui.sel.r + step) % rows.length;
      if (!rows[i].gift && !rows[i].found) return i;
    }
    return -1;
  }
  function showNextClue() {
    if (!ui.open || ui.tab !== 'r') return;
    const i = nextClue(jrows());
    if (i < 0) return;
    ui.sel.r = i;
    $('inv218Detail').scrollTop = 0;
    render();
  }
  const lv = (S, id) => (S.owned.includes(id) ? clampLevel(id, S.levels[id]) : 0);
  const weaponIds = (S) => Object.keys(WEAPONS).filter((id) => S.owned.includes(id) && !(d.hide && d.hide(id)));
  const matIds = (S) => Object.keys(ITEMS)
    .concat(Object.keys(CRITTER_ITEMS).filter((id) => S.inv[id] > 0), Object.keys(HIHI_ITEMS).filter((id) => S.inv[id] > 0), Object.keys(BRANCH_ITEMS).filter((id) => S.inv[id] > 0),
      Object.keys(ONI_ITEMS).filter((id) => S.inv[id] > 0), Object.keys(SERPENT_ITEMS).filter((id) => S.inv[id] > 0), Object.keys(EAGLE_ITEMS).filter((id) => S.inv[id] > 0), Object.keys(AREA227_ITEMS).filter((id) => S.inv[id] > 0), Object.keys(BEAST233_ITEMS).filter((id) => S.inv[id] > 0), WILD236_IDS.filter((id) => S.inv[id] > 0), QUEST231.on ? QUEST231_IDS.filter((id) => S.inv[id] > 0) : [], TRAP264.on ? TRAP264_IDS.filter((id) => S.inv[id] > 0) : [], NIGHT279.on ? NIGHT279_IDS.filter((id) => S.inv[id] > 0) : [], DESERT283.on ? DESERT283_IDS.filter((id) => S.inv[id] > 0) : [], LORD326_IDS.filter((id) => S.inv[id] > 0), CRAB331_IDS.filter((id) => S.inv[id] > 0));
  const count = (S) => (extraOf(ui.tab) ? extraOf(ui.tab).count() : ui.tab === 'w' ? weaponIds(S).length : ui.tab === 'm' ? matIds(S).length : ui.tab === 'r' ? jrows().length : d.rows().length);
  function statsHtml(S, id) {
    const eq = S.equipped, l = lv(S, id), eqLv = lv(S, eq), same = eq === id;
    let html = `<div class="fsec"><small>性能　${same ? '手にしている刃' : `今の刃（${esc(weaponName(eq, eqLv))}）と比べて`}</small>`;
    STATS.forEach((s, i) => {
      const v = s.get(id, l), b = s.get(eq, eqLv), dd = v - b;
      const good = Math.abs(dd) < 1e-6 ? 'same' : (dd > 0) !== !!s.lowerBetter ? 'up' : 'down';
      const dtxt = Math.abs(dd) < 1e-6 ? '±0' : (dd > 0 ? '+' : '−') + num(Math.abs(dd), s.dp);
      const pct = (x) => Math.max(0, Math.min(100, (x / STAT_MAX[i]) * 100)).toFixed(1);
      html += `<div class="fstat"><span class="lb">${s.label}</span><span class="track"><i class="fill ${good}" style="width:${pct(v)}%"></i>`
        + `${same ? '' : `<i class="cur" style="left:${pct(b)}%"></i>`}</span><span class="v">${num(v, s.dp)}<small>${s.unit}</small></span>`
        + `<span class="d ${good}">${same ? '' : dtxt}</span></div>`;
    });
    return html + traitLine(id) + '</div>';
  }
  let lastDetail;
  function revealDetail(key) {
    if (lastDetail !== key) $('inv218Detail').scrollTop = 0;
    lastDetail = key;
  }
  function render() {
    if (!ui.open) return;
    const S = d.state();
    for (const b of root.querySelectorAll('.itab')) b.classList.toggle('on', b.dataset.tab === ui.tab);
    const n = count(S);
    ui.sel[ui.tab] = n ? Math.max(0, Math.min(n - 1, ui.sel[ui.tab])) : 0;
    const i0 = ui.sel[ui.tab];
    const X = extraOf(ui.tab);
    if (root.dataset.tab !== ui.tab) $('inv218Detail').scrollTop = 0;
    root.dataset.tab = ui.tab;
    if (FK.el) { const want = X && X.keys ? X.keys : KEYS225[ui.tab] || FK.text; if (FK.el.textContent !== want) FK.el.textContent = want; }
    if (X) { X.render(i0, $('inv218List'), $('inv218Detail'), root); recordLine(); return; }
    let list = '', det = '';
    if (ui.tab === 'w') {
      const ids = weaponIds(S);
      list = ids.map((id, i) => `<button class="frow${i === i0 ? ' sel' : ''}" data-i="${i}" role="option" aria-selected="${i === i0}">`
        + `<span class="nm">${esc(weaponName(id, lv(S, id)))}</span><span class="tag ${S.equipped === id ? 'eq' : ''}">${S.equipped === id ? '装備中' : ''}</span></button>`).join('');
      const id = ids[i0];
      if (id) {
        const why = d.canEquip();
        det = `<div class="ihead"><h3>${esc(weaponName(id, lv(S, id)))}</h3><div class="ist">${S.equipped === id ? '手にしている刃' : 'クリック／Enter で持ち替える'}</div></div>`
          + statsHtml(S, id)
          + `<div class="facts"><button class="act ghost" id="inv218Equip"${S.equipped === id || why ? ' disabled' : ''}>${S.equipped === id ? '装備中' : '装備する'}</button></div>`
          + (why && S.equipped !== id ? `<div class="fnote">${esc(why)}</div>` : '');
      }
    } else if (ui.tab === 'm') {
      const ids = matIds(S);
      list = `<div class="mats">${ids.map((it, i) => {
        const src = d.thumb(it), c = S.inv[it] || 0;
        return `<button class="mat${c ? '' : ' none'}${i === i0 ? ' sel' : ''}" data-i="${i}" title="${esc(ITEMS[it].name)}">${src ? `<img src="${src}" alt="">` : '<i></i>'}`
          + `<span class="n">${esc(ITEMS[it].short)}</span><span class="c"><b>${c}</b></span></button>`;
      }).join('')}</div>`;
      const it = ids[i0];
      revealDetail('m:' + it);
      if (it) {
        const src = d.thumb(it), used = usedBy(it);
        det = `<div class="ihead"><h3>${esc(ITEMS[it].name)}</h3><div class="ist">所持 ${S.inv[it] || 0}</div></div>`
          + (src ? `<img class="ibig" src="${src}" alt="">` : '')
          + `<div class="fsec"><small>入手</small><div class="fnote">${esc(SOURCE[it] || '狩りや採掘で手に入る')}</div></div>`
          + (used.length ? `<div class="fsec"><small>使う刃</small><div class="fnote">${used.map(esc).join('・')}</div></div>` : '');
      }
    } else if (ui.tab === 'r') {
      const rows = jrows();
      list = rows.map((r, i) => {
        const cls = `frow j${r.found || r.gift ? '' : ' none'}${i === i0 ? ' sel' : ''}`;
        if (r.gift) return `<button class="${cls}" data-i="${i}"><span class="nm">${esc(r.gift.name)}</span><span class="tag eq">形見</span></button>`;
        return `<button class="${cls}" data-i="${i}"><span class="nm">${r.mark ? esc(r.mark) : KAN[r.n - 1] || r.n}　${r.found ? esc(r.title) : '――'}</span><span class="tag">${r.found ? esc(r.where) : 'まだ見つけていない'}</span></button>`; 
      }).join('');
      const r = rows[i0];
      revealDetail('r:' + i0 + ':' + (r?.gift?.name || r?.title || ''));
      if (r && r.gift) {
        det = `<div class="ihead"><h3>${esc(r.gift.name)}</h3><div class="ist">形見</div></div>`
          + `<div class="fsec"><small>由来</small><div class="fnote">${esc(r.gift.text)}</div></div>`
          + (r.end ? `<div class="fsec"><small>${esc(r.end.who)}</small>${r.end.lines.map((l) => `<p class="jline">${esc(l)}</p>`).join('')}</div>` : '');
      } else if (r && r.found) {
        det = `<div class="ihead"><h3>${esc(r.title)}</h3><div class="ist">${r.mark ? esc(r.mark) : KAN[r.n - 1] || r.n}　${esc(r.where)}</div></div>`
          + `<div class="fsec"><small>記されていたこと</small>${r.lines.map((l) => `<p class="jline">${esc(l)}</p>`).join('')}</div>`;
      } else if (r) {
        det = `<div class="ihead"><h3>――</h3><div class="ist">${r.mark ? esc(r.mark) + '　' : ''}まだ見つけていない</div></div>`
          + `<div class="fsec"><small>手がかり</small><div class="fnote">${esc(r.hint || '道を外れた森や谷のどこかに、色あせた赤い布が結んである。')}</div></div>`; 
      }
      if (nextClue(rows) >= 0) {
        det = '<div><button class="act ghost" id="inv218NextClue">次の手がかり <kbd>Enter</kbd></button></div>' + det;
      }
    } else {
      const rows = d.rows();
      list = rows.length ? rows.map((r, i) => `<div class="frow q${r.ready ? ' ready' : ''}${i === i0 ? ' sel' : ''}" data-i="${i}">`
        + `<span class="nm">${esc(r.title)}</span><span class="tag ${r.ready ? 'ready' : ''}">${r.ready ? '報告できる' : `${r.have}/${r.need}`}</span></div>`).join('')
        : '<div class="fnote">受けている依頼はない。道沿いの人と話すと、頼まれごとがある。</div>';
      const r = rows[i0];
      det = r ? `<div class="ihead"><h3>${esc(r.title)}</h3><div class="ist">${esc(r.giverName)}の依頼</div></div>`
        + `<div class="fsec"><small>${r.ready ? '品がそろった' : '集めるもの'}</small><div class="fnote">${r.ready ? `${esc(r.giverName)}に届けて報告する` : `${esc(r.label)}　${r.have} / ${r.need}`}</div></div>` : '';
      det += `<div class="fsec"><small>終えた依頼</small><div class="fnote">${d.done()} 件</div></div>`;
    }
    $('inv218List').innerHTML = list;
    $('inv218Detail').innerHTML = det;
    recordLine();
    revealSelection();
  }
  function revealSelection() {
    const sel = $('inv218List').querySelector('.sel');
    if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
  }
  addEventListener('resize', () => {
    if (ui.open && ui.tab === 'm') revealSelection();
  });
  function recordLine() {
    const R = d.record();
    const J = d.story ? d.story() : null;
    const seg = [`記録　${R.rest ? `休み処「${R.rest}」` : '拠点'}　／`, `見つけた休み処 ${R.rests}/${R.restsAll}`, `野鍛冶 ${R.forges}/${R.forgesAll}`];
    if (J && J.total) seg.push(`赤い布の跡 ${J.found}/${J.total}`);
    if (J && J.pages) seg.push(`書付 ${J.pages.found}/${J.pages.total}`); 
    if (Array.isArray(R.extra)) seg.push(...R.extra);
    const html = `<span>${esc(seg[0])}</span> ` + seg.slice(1).map((s) => `<span>${esc(s)}</span>`).join('<i>・</i>');
    const el = $('inv218Rec');
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
  }
  function equipSel() {
    if (ui.tab !== 'w') return false;
    const S = d.state(), id = weaponIds(S)[ui.sel.w];
    if (!id || S.equipped === id) return false;
    const why = d.canEquip();
    if (why) { d.log?.('inv218 equip refused: ' + why); render(); return false; }
    d.onEquip(id);
    render();
    return true;
  }
  function step(dd) { const n = count(d.state()); if (!n) return; ui.sel[ui.tab] = (ui.sel[ui.tab] + dd + n) % n; render(); }
  function stepRow(dir) {
    if (ui.tab !== 'm') return step(dir);
    const cells = $('inv218List').querySelector('.mats').children;
    if (!cells.length) return;
    let cols = 1;
    while (cols < cells.length && cells[cols].offsetTop === cells[0].offsetTop) cols++;
    const first = ui.sel.m % cols;
    const last = first + Math.floor((cells.length - 1 - first) / cols) * cols;
    const next = ui.sel.m + dir * cols;
    ui.sel.m = next < first ? last : next > last ? first : next;
    render();
  }
  function tab(t) {
    const i = typeof t === 'number' ? (TABS.indexOf(ui.tab) + t + TABS.length) % TABS.length : TABS.indexOf(t);
    if (i < 0) return;
    ui.tab = TABS[i]; render();
  }
  root.addEventListener('click', (e) => {
    const t = e.target.closest('.itab');
    if (t) { tab(t.dataset.tab); return; }
    if (e.target.closest('#inv218Close')) { d.onClose(); return; }
    if (e.target.closest('#inv218Equip')) { equipSel(); return; }
    if (e.target.closest('#inv218NextClue')) { showNextClue(); return; }
    const row = e.target.closest('[data-i]');
    if (row && root.contains(row)) {
      ui.sel[ui.tab] = Number(row.dataset.i) || 0;
      if (ui.tab === 'w') equipSel();
      render();
    }
  });
  root.addEventListener('pointerdown', (e) => { if (e.target === root) d.onClose(); });
  addEventListener('keydown', (e) => {
    if (!ui.open) return;
    const c = e.code;
    let used = true;
    const XK = EXTRA.find((X) => X.key === c), X = extraOf(ui.tab);
    if (XK) { if (!e.repeat) { if (ui.tab === XK.id) d.onClose(); else tab(XK.id); } e.preventDefault(); e.stopPropagation(); return; }
    if (X && X.onKey && X.onKey(c, e)) { e.preventDefault(); e.stopPropagation(); return; }
    if (!X && (c === 'PageUp' || c === 'PageDown')) {
      const detail = $('inv218Detail');
      const page = Math.floor(detail.clientHeight * 0.8);
      const next = detail.scrollTop + (c === 'PageDown' ? page : -page);
      detail.scrollTop = Math.max(0, Math.min(next, detail.scrollHeight - detail.clientHeight));
      e.preventDefault(); e.stopPropagation(); return;
    }
    const ix = c.startsWith('Digit') ? Number(c.slice(5)) - 1 : -1;
    if (ix >= 3 && ix < TABS.length && TABS[ix] !== 'r') { tab(TABS[ix]); e.preventDefault(); e.stopPropagation(); return; }
    if (c === 'Escape' || c === 'KeyI') { if (!e.repeat) d.onClose(); }
    else if (c === 'ArrowUp' || c === 'KeyW') stepRow(-1);
    else if (c === 'ArrowDown' || c === 'KeyS') stepRow(1);
    else if (c === 'ArrowLeft' || c === 'KeyA') { if (ui.tab === 'm') step(-1); else tab(-1); }
    else if (c === 'ArrowRight' || c === 'KeyD') { if (ui.tab === 'm') step(1); else tab(1); }
    else if (c === 'KeyQ') tab(-1);
    else if (c === 'KeyE') tab(1);
    else if (c === 'Digit1') tab('w');
    else if (c === 'Digit2') tab('m');
    else if (c === 'Digit3') tab('q');
    else if (c === 'Digit4' && TABS.includes('r')) tab('r');
    else if (c === 'Enter' || c === 'NumpadEnter' || c === 'Space') {
      if (!e.repeat) {
        if (ui.tab === 'r') showNextClue();
        else equipSel();
      }
    }
    else if (c === 'Tab') used = false;
    if (used) e.preventDefault();
    e.stopPropagation();
  }, true);
  const api = {
    get isOpen() { return ui.open; },
    open(t) {
      ui.open = true;
      if (t && TABS.includes(t)) ui.tab = t;
      for (const X of EXTRA) if (X.onOpen) X.onOpen();
      const S = d.state();
      if (ui.tab === 'w') ui.sel.w = Math.max(0, weaponIds(S).indexOf(S.equipped));
      root.style.display = 'grid';
      render();
    },
    close() { ui.open = false; root.style.display = 'none'; },
    render, tab, step, equipSel,
    select(t, i) { if (!TABS.includes(t)) return; ui.tab = t; ui.sel[t] = Number(i) || 0; render(); },
    readout() { return { open: ui.open, tab: ui.tab, sel: { ...ui.sel }, text: ui.open ? root.innerText.replace(/\s+/g, ' ').slice(0, 400) : '' }; },
  };
  if (typeof window !== 'undefined') window.__inv218 = api;
  return api;
}
