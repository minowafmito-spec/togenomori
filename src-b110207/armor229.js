import * as THREE from 'three';
import { ITEMS } from './rules.js';
import { part } from './assets.js';
import { SOURCE } from './craft.js';
import { ARMOR229, ARMOR, ARMOR_IDS, SLOTS229, SLOT_NAME229, FX229, fxOf, lack229, make229, toggleWear229, fxLine229, createArmor229 } from './armor229-data.js';
import { look228Fur } from './look228.js';
export const FIT229 = {
  oniHaori: { part: 'Torso', pos: [0, 0.52, -0.035], rot: [0.05, 0, 0], s: [1.04, 1, 1.0],
    sway: { hz: 2.0, zeta: 0.32, trail: 0.03, side: 0.025, max: 0.2, maxSide: 0.07 } },
  washiKata: { part: 'Torso', pos: [0, 0.53, -0.035], rot: [0.05, 0, 0], s: [1.0, 1, 1.14],
    sway: { hz: 2.4, zeta: 0.3, trail: 0.035, side: 0.03, max: 0.24, maxSide: 0.08 } },
  makamiMen: { part: 'Head', pos: [0, 0.457, -0.03], rot: [0, 0, 0], s: [0.86, 0.86, 0.86] },
  orochiGote: { arm: true, at: 0.7, twist: 0, s: [1, 1, 1], push: 0 },
  boarGote: { arm: true, at: 0.7, twist: 0, s: [1, 1, 1], push: 0 },
  shiomaneGote: { arm: true, at: 0.7, twist: 0, s: [1.03, 1, 1.03], push: 0 },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nm = (it) => (ITEMS[it] ? ITEMS[it].name : it);
const sh = (it) => (ITEMS[it] ? ITEMS[it].short : it);
const UP = new THREE.Vector3(0, 1, 0);
function tint229(m, a) {
  if (!m || !a || !Array.isArray(a.tint)) return m;
  m.traverse((o) => { if (!o.isMesh) return; for (const x of [o.material].flat()) { if (x.color) x.color.setRGB(x.color.r * a.tint[0], x.color.g * a.tint[1], x.color.b * a.tint[2]); if (Number.isFinite(a.rough) && 'roughness' in x) x.roughness = a.rough; } });
  return m;
}
const Z = { P: new THREE.Vector3(), v: new THREE.Vector3() };
export function createArmor229UI(d) {
  const S = () => { const s = d.state(); if (!Array.isArray(s.own)) s.own = []; if (!Array.isArray(s.wear)) s.wear = []; return s; };
  const hidden = (id) => {
    const a = ARMOR[id];
    if (!a || !d.hide) return false;
    return (a.kin && d.hide(a.kin)) || Object.keys(a.recipe).some((it) => d.hide(it));
  };
  const ids = () => ARMOR_IDS.filter((id) => !hidden(id)).sort((a, b) => SLOTS229.indexOf(ARMOR[a].slot) - SLOTS229.indexOf(ARMOR[b].slot));
  const worn = () => S().wear.filter((id) => Object.hasOwn(ARMOR, id) && !hidden(id));
  const H = { hunter: null, assets: null, pieces: {}, roll: null, built: false };
  function build(hunter, assets) {
    H.hunter = hunter; H.assets = assets;
    const rollG = (hunter.g79 || []).find((g) => g.key === 'roll');
    H.roll = rollG ? rollG.mesh : null;
    if (!assets || !assets[ARMOR229.file]) { d.log?.('armor229: no model file, the effects only'); H.built = true; return; }
    for (const id of ARMOR_IDS) {
      const a = ARMOR[id], F = FIT229[id];
      const P = { id, parts: [] };
      const node = a.nodes[0];
      if (!assets[ARMOR229.file].getObjectByName(node)) { d.log?.('armor229: no ' + node + ' in the file, its effect only'); continue; }
      if (F.arm) {
        for (const side of ['L', 'R']) {
          const arm = hunter.p['Arm' + side], hand = hunter.p['Hand' + side];
          if (!arm || !hand) continue;
          const g = new THREE.Group(); g.name = 'Armor229_' + id + side;
          const m = tint229(part(assets, ARMOR229.file, node, { cloneMaterials: !!a.tint }), a);
          g.add(m); arm.add(g); g.visible = false;
          P.parts.push({ g, m, arm, hand, side });
        }
      } else {
        const par = hunter.p[F.part];
        if (!par) continue;
        const anchor = new THREE.Group(), sway = new THREE.Group();
        anchor.name = 'Armor229_' + id;
        const m = tint229(part(assets, ARMOR229.file, node, { cloneMaterials: !!a.tint }), a);
        sway.add(m); anchor.add(sway); par.add(anchor); anchor.visible = false;
        P.parts.push({ g: anchor, sway, m, sp: { ax: 0, az: 0, vx: 0, vz: 0, init: false, P0: new THREE.Vector3() } });
      }
      for (const p of P.parts) p.m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
      for (const p of P.parts) look228Fur(THREE, p.m);
      H.pieces[id] = P;
    }
    H.built = true;
    fit();
  }
  function fit() {
    for (const id of Object.keys(H.pieces)) {
      const F = FIT229[id];
      for (const p of H.pieces[id].parts) {
        const s = F.s || [1, 1, 1];
        if (F.arm) {
          const h = p.hand.userData.rest ? p.hand.userData.rest.pos : p.hand.position;
          const dir = new THREE.Vector3(h.x, h.y, h.z);
          const len = dir.length();
          if (!(len > 1e-4)) continue;
          dir.divideScalar(len);
          const mir = p.side === 'R' ? -1 : 1;
          p.g.position.set(h.x * F.at + mir * (F.push || 0), h.y * F.at, h.z * F.at);
          const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().negate());
          const tw = new THREE.Quaternion().setFromAxisAngle(UP, (F.twist || 0) * mir);
          p.g.quaternion.copy(q).multiply(tw);
          p.m.scale.set(s[0] * mir, s[1], s[2]);
        } else {
          p.g.position.set(F.pos[0], F.pos[1], F.pos[2]);
          p.m.rotation.set(F.rot[0], F.rot[1], F.rot[2]);
          p.m.scale.set(s[0], s[1], s[2]);
          p.sp.init = false;
        }
      }
    }
    apply();
  }
  function apply() {
    const w = worn();
    fxOf(w, FX229);
    for (const id of Object.keys(H.pieces)) {
      const on = w.includes(id);
      for (const p of H.pieces[id].parts) { if (p.g.visible !== on) { p.g.visible = on; if (p.sp) p.sp.init = false; } }
    }
    const cape = w.some((id) => ARMOR[id].slot === 'body');
    if (H.roll && H.roll.visible === cape) H.roll.visible = !cape;
  }
  function step(dt) {
    if (!H.hunter || !(dt > 0)) return;
    dt = Math.min(dt, 0.05);
    const f = H.hunter.facing, sf = Math.sin(f), cf = Math.cos(f);
    for (const id of Object.keys(H.pieces)) {
      const F = FIT229[id];
      if (!F.sway) continue;
      for (const p of H.pieces[id].parts) {
        if (!p.g.visible) continue;
        const sp = p.sp, W = F.sway;
        p.g.updateWorldMatrix(true, false);
        const P = Z.P.setFromMatrixPosition(p.g.matrixWorld);
        if (!sp.init || !Number.isFinite(P.x + P.y + P.z + sp.ax + sp.az + sp.vx + sp.vz)) {
          sp.P0.copy(P); sp.ax = 0; sp.az = 0; sp.vx = 0; sp.vz = 0; sp.init = Number.isFinite(P.x + P.y + P.z);
          p.sway.rotation.set(0, 0, 0);
          continue;
        }
        const v = Z.v.subVectors(P, sp.P0).divideScalar(dt);
        sp.P0.copy(P);
        const fwd = v.x * sf + v.z * cf, side = v.x * cf - v.z * sf;
        const tx = Math.max(0, Math.min(W.max, W.trail * Math.max(0, fwd) + 0.02 * Math.max(0, -v.y)));
        const tz = Math.max(-W.maxSide, Math.min(W.maxSide, W.side * side));
        const w = 2 * Math.PI * W.hz, K = w * w, C = 2 * W.zeta * w;
        sp.vx += (K * (tx - sp.ax) - C * sp.vx) * dt; sp.ax += sp.vx * dt;
        sp.vz += (K * (tz - sp.az) - C * sp.vz) * dt; sp.az += sp.vz * dt;
        sp.ax = Math.max(-0.02, Math.min(W.max, sp.ax)); sp.az = Math.max(-W.maxSide, Math.min(W.maxSide, sp.az));
        if (!Number.isFinite(sp.ax + sp.az)) { sp.init = false; continue; }
        p.sway.rotation.set(sp.ax, 0, sp.az);
      }
    }
  }
  const tagOf = (id) => {
    const s = S();
    if (s.wear.includes(id)) return ['身につけている', 'eq'];
    if (s.own.includes(id)) return ['所持', ''];
    return lack229(d.inv(), id).length ? ['未作成', 'lack'] : ['仕立てられる', 'ready'];
  };
  function recipeHtml(id, cls) {
    const inv = d.inv(), a = ARMOR[id];
    let h = `<div class="mats">`;
    const lack = [];
    for (const [it, n] of Object.entries(a.recipe)) {
      const have = Math.max(0, Math.floor(Number(inv[it]) || 0)), ok = have >= n, src = d.thumb ? d.thumb(it) : '';
      if (!ok) lack.push(`${esc(nm(it))}が${n - have}つ足りない<span>${esc(SOURCE[it] || '')}</span>`);
      h += `<div class="mat ${ok ? 'ok' : 'lack'}${cls || ''}" title="${esc(nm(it))}">${src ? `<img src="${src}" alt="">` : '<i></i>'}`
        + `<span class="n">${esc(sh(it))}</span><span class="c"><b>${have}</b> / ${n}</span></div>`;
    }
    h += '</div>';
    if (lack.length) h += `<div class="flack">${lack.map((s) => `<div>${s}</div>`).join('')}</div>`;
    return h;
  }
  const fxNow = () => {
    const w = worn();
    return w.length ? w.map((id) => `${esc(ARMOR[id].short)}：${esc(fxLine229(id))}`).join('<br>') : 'なし';
  };
  function detailHtml(id, where) {
    const a = ARMOR[id], s = S(), own = s.own.includes(id);
    return `<div class="fsec"><small>${SLOT_NAME229[a.slot]}の防具　${own ? (s.wear.includes(id) ? '身につけている' : '所持') : '未作成'}</small>`
      + `<div class="fnote">${esc(a.look)}</div></div>`
      + `<div class="ftrait"><b>【${esc(fxLine229(id))}】</b><span class="nt">${esc(a.note)}</span></div>`
      + (own ? '' : `<div class="fsec"><small>仕立てる素材${where === 'inv' ? '（鍛冶台・野鍛冶で仕立てる）' : ''}</small>${recipeHtml(id)}</div>`)
      + `<div class="fsec"><small>いま身につけている防具の効果</small><div class="fnote">${fxNow()}</div></div>`;
  }
  const T = { i0: 0, list: null };
  function wear(id, why) {
    const s = S();
    const no = d.canWear ? d.canWear() : '';
    if (no) { d.log?.('armor229 wear refused: ' + no); return false; }
    if (!toggleWear229(s, id)) return false;
    apply();
    d.onChange?.(why || 'armor229 wear');
    return true;
  }
  const tab = {
    id: 'a', label: '防具',
    keys: '↑↓ 選ぶ　←→ 切り替え　Enter 身につける／外す　I／Esc 閉じる',
    count: () => ids().length,
    render(i0, listEl, detEl) {
      const L = ids(); T.i0 = i0; T.list = L;
      const s = S();
      listEl.innerHTML = L.map((id, i) => {
        const [tg, cls] = tagOf(id);
        return `<button class="frow${i === i0 ? ' sel' : ''}${s.own.includes(id) ? '' : ' none'}" data-i="${i}" role="option" aria-selected="${i === i0}">`
          + `<span class="nm">${SLOT_NAME229[ARMOR[id].slot]}　${esc(ARMOR[id].name)}</span><span class="tag ${cls}">${tg}</span></button>`;
      }).join('');
      const id = L[i0];
      if (!id) { detEl.innerHTML = '<div class="fnote">防具はまだない。</div>'; return; }
      const own = s.own.includes(id), on = s.wear.includes(id), no = d.canWear ? d.canWear() : '';
      detEl.innerHTML = `<div class="ihead"><h3>${esc(ARMOR[id].name)}</h3><div class="ist">${own ? (on ? '身につけている' : 'クリック／Enter で身につける') : '鍛冶台・野鍛冶で仕立てる'}</div></div>`
        + detailHtml(id, 'inv')
        + (own ? `<div class="facts"><button class="act ghost" id="a229Wear"${no ? ' disabled' : ''}>${on ? '外す' : '身につける'}</button></div>` : '')
        + (own && no ? `<div class="fnote">${esc(no)}</div>` : '');
      const sel = listEl.querySelector('.sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    },
    onKey(c, e) {
      if (c !== 'Enter' && c !== 'NumpadEnter' && c !== 'Space') return false;
      if (!e.repeat) { const id = (T.list || [])[T.i0]; if (id && S().own.includes(id)) { wear(id, 'armor229 wear (inv218)'); d.inv218?.()?.render(); } }
      return true;
    },
  };
  const invRoot = typeof document !== 'undefined' ? document.getElementById('inv218') : null;
  if (invRoot) invRoot.addEventListener('click', (e) => {
    if (!e.target.closest('#a229Wear')) return;
    const id = (T.list || [])[T.i0];
    if (id) { wear(id, 'armor229 wear (inv218)'); d.inv218?.()?.render(); }
  });
  const FG = { on: false, sel: null, chips: null, built: '', holder: null };
  const $ = (id) => (typeof document !== 'undefined' ? document.getElementById(id) : null);
  function chips() {
    if (FG.chips || typeof document === 'undefined') return;
    const head = document.querySelector('#craft .fhead');
    if (!head) return;
    const el = document.createElement('div');
    el.className = 'a229tabs';
    el.style.cssText = 'display:flex;gap:6px;margin:0 0 10px';
    el.innerHTML = '<button class="fchip" data-m="w">刃<kbd>Q</kbd></button><button class="fchip" data-m="a">防具<kbd>E</kbd></button>';
    head.insertBefore(el, head.firstChild);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) mode(b.dataset.m === 'a'); });
    FG.chips = el;
    const acts = document.querySelector('#craft .facts');
    if (acts) {
      const go = document.createElement('button'); go.className = 'act'; go.id = 'a229Go'; go.style.display = 'none';
      go.style.cssText += ';letter-spacing:.24em;background:linear-gradient(#c4622a,#94421a)';
      const wr = document.createElement('button'); wr.className = 'act ghost'; wr.id = 'a229Wr'; wr.style.display = 'none';
      acts.insertBefore(wr, acts.firstChild); acts.insertBefore(go, acts.firstChild);
      go.addEventListener('click', () => forgeAct());
      wr.addEventListener('click', () => { if (FG.sel && S().own.includes(FG.sel)) { wear(FG.sel, 'armor229 wear (forge)'); d.craft?.()?.render(); } });
    }
  }
  function mode(on) {
    if (FG.on === !!on) return;
    FG.on = !!on;
    if (FG.on && (!FG.sel || !ids().includes(FG.sel))) FG.sel = ids().find((id) => tagOf(id)[1] === 'ready') || ids()[0] || null;
    FG.built = '';
    d.craft?.()?.render();
  }
  function forgeAct() {
    const id = FG.sel, s = S();
    if (!id) return false;
    if (!s.own.includes(id)) {
      if (!make229(d.inv(), s, id)) return false;
      apply();
      d.onMade?.(id);
      d.craft?.()?.render();
      return true;
    }
    wear(id, 'armor229 wear (forge)'); d.craft?.()?.render();
    return true;
  }
  function previewObj() {
    const id = FG.sel;
    if (!id || !H.assets || !H.assets[ARMOR229.file] || !H.pieces[id]) return null;
    if (FG.built !== id) {
      if (FG.holder && FG.holder.userData.own331) FG.holder.traverse((o) => { if (o.isMesh) for (const x of [o.material].flat()) x.dispose(); });
      FG.built = id;
      FG.holder = new THREE.Group();
      const a = ARMOR[id], m = tint229(part(H.assets, ARMOR229.file, a.nodes[0], { cloneMaterials: !!a.tint }), a);
      FG.holder.userData.own331 = !!a.tint;
      m.traverse((o) => { o.visible = true; });
      FG.holder.add(m);
    }
    return { id: 'a229:' + id, mesh: FG.holder };
  }
  const forge = {
    active: () => FG.on,
    preview: previewObj,
    render() {
      chips();
      if (FG.chips) for (const b of FG.chips.querySelectorAll('[data-m]')) b.classList.toggle('on', (b.dataset.m === 'a') === FG.on);
      const go = $('a229Go'), wr = $('a229Wr');
      for (const id of ['craftGo', 'craftEquip', 'craftCompare']) { const el = $(id); if (el) el.style.visibility = FG.on ? 'hidden' : ''; }
      const hs = typeof document !== 'undefined' ? document.querySelector('#craft .fhead > small') : null, hd = typeof document !== 'undefined' ? document.querySelector('#craft .fhead .sub') : null;
      const fk = typeof document !== 'undefined' ? document.querySelector('#craft .fkeys') : null;
      if (!FG.text && hs && hd && fk) FG.text = [hs.textContent, hd.textContent, fk.textContent];
      if (FG.text) {
        const t = FG.on ? ['防具を選ぶ', '獣の皮や羽を仕立てて、身につける防具を作る。', '↑↓ 選ぶ　Enter 仕立てる／着る　←→ 回す　Q/E 刃・防具　Esc 閉じる'] : FG.text;
        if (hs.textContent !== t[0]) hs.textContent = t[0];
        if (hd.textContent !== t[1]) hd.textContent = t[1];
        if (fk.textContent !== t[2]) fk.textContent = t[2];
      }
      if (!FG.on) { if (go) go.style.display = 'none'; if (wr) wr.style.display = 'none'; return false; }
      const L = ids();
      if (!FG.sel || !L.includes(FG.sel)) FG.sel = L[0] || null;
      const s = S();
      const list = $('craftList');
      if (list) list.innerHTML = L.map((id) => {
        const [tg, cls] = tagOf(id);
        return `<button class="frow${id === FG.sel ? ' sel' : ''}" data-a229="${id}" role="option" aria-selected="${id === FG.sel}">`
          + `<span class="nm">${SLOT_NAME229[ARMOR[id].slot]}　${esc(ARMOR[id].name)}</span><span class="tag ${cls}">${tg}</span></button>`;
      }).join('');
      const id = FG.sel;
      if (!id) return true;
      const own = s.own.includes(id), can = !own && lack229(d.inv(), id).length === 0;
      if ($('craftName')) $('craftName').textContent = ARMOR[id].name;
      if ($('craftState')) $('craftState').textContent = own ? (s.wear.includes(id) ? '身につけている' : '所持') : `未作成　${can ? '仕立てられる' : '素材不足'}`;
      if ($('craftLegend')) $('craftLegend').textContent = 'ドラッグで回す';
      if ($('craftDetail')) $('craftDetail').innerHTML = detailHtml(id, 'forge');
      if (go) { go.style.display = own ? 'none' : ''; go.textContent = '仕立てる'; go.disabled = !can; go.style.opacity = can ? '' : '0.45'; }
      if (wr) { wr.style.display = own ? '' : 'none'; wr.textContent = s.wear.includes(id) ? '外す' : '身につける'; }
      return true;
    },
    key(c, e) {
      if (c === 'KeyQ' || c === 'KeyE') { if (!e.repeat) mode(c === 'KeyE'); return true; }
      if (!FG.on) return false;
      const L = ids();
      if (c === 'ArrowUp' || c === 'KeyW' || c === 'ArrowDown' || c === 'KeyS') {
        if (L.length) { const i = Math.max(0, L.indexOf(FG.sel)), dd = c === 'ArrowUp' || c === 'KeyW' ? -1 : 1; FG.sel = L[(i + dd + L.length) % L.length]; }
        d.craft?.()?.render(); return true;
      }
      if (c === 'Enter' || c === 'NumpadEnter') { if (!e.repeat) forgeAct(); return true; }
      if (c === 'KeyC') return true;
      return false;
    },
  };
  const cl = $('craftList');
  if (cl) cl.addEventListener('click', (e) => { const b = e.target.closest('[data-a229]'); if (b && FG.on) { FG.sel = b.dataset.a229; d.craft?.()?.render(); } });
  const api = {
    tab, forge, step, apply, refit: fit, FIT229,
    attach: build,
    mode, select(id) { if (ids().includes(id)) { FG.sel = id; d.craft?.()?.render(); } }, make: (id) => { FG.sel = id; return forgeAct(); }, wear,
    readout() {
      const out = { state: JSON.parse(JSON.stringify(S())), worn: worn(), fx: { ...FX229 }, forge: { on: FG.on, sel: FG.sel }, shown: {}, sway: {} };
      for (const id of Object.keys(H.pieces)) {
        out.shown[id] = H.pieces[id].parts.map((p) => p.g.visible);
        const sp = H.pieces[id].parts[0] && H.pieces[id].parts[0].sp;
        if (sp) out.sway[id] = [+(sp.ax * 180 / Math.PI).toFixed(1), +(sp.az * 180 / Math.PI).toFixed(1)];
      }
      out.roll = H.roll ? H.roll.visible : null;
      return out;
    },
    reset() { const s = S(); const c = createArmor229(); s.own = c.own; s.wear = c.wear; apply(); },
  };
  return api;
}
