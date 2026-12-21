import * as THREE from 'three';
import { ITEMS, WEAPONS, weaponPower, weaponName, swingDamage, maxLevel, clampLevel, nextReforgeRecipe, canCraft, canReforge, isUnlocked } from './rules.js';
import { traitOf, branchesOf, SOLO220 } from './rules.js';
import { questTeaching } from './quests.js';
import { REVISIT234, REVISIT234_SOURCE, PICK234 } from './revisit234-data.js';
export const CRAFT76 = {
  spin: 0.3,
  rock: { maxW: 0.16, amp: 0.75, rate: 0.55, ease: 3 },
  dragYaw: 0.012,
  dragPitch: 0.006,
  pitchMax: 0.5,
  keyTurn: 0.35,
  tilt: -0.16,
  ghostOpacity: 0.16,
  ghostColor: 0xb8a48c,
  ghostGap: 0.7,
  thumb: 128,
  maxPixelRatio: 1.75,
  exposure: 1.05,
  envIntensity: 0.55,
  rim: { color: 0xff7a2a, intensity: 4.2, flicker: 0.5 },
};
export const SOURCE = {
  hide: 'トゲオイノシシを狩ると落とす',
  tusk: 'トゲオイノシシを狩ると落とす',
  spine: 'トゲオイノシシの狩りで時々落ちる',
  ore: '渓谷の鉱脈を掘ると採れる',
  nushiHide: '渓谷の奥の淵ヌシを倒すと落とす',
  nushiFang: '渓谷の奥の淵ヌシを倒すと落とす',
  chippedTusk: '突進を木に激突させた狩りで落ちる',
  wolfPelt: '谷へ下る草地の狼を狩ると落とす',
  pigletMeat: '広場の東の藪のウリ坊を狩ると落とす',
  crabShell: '浅瀬の沢蟹を狩ると落とす',
  serowHorn: '高台の道の下り口のカモシカを狩ると落とす',
  juvenileSkin: '奥の淵の手前、浅い水の淵ノ子を狩ると落とす',
  hihiPelt: '高台の岩棚の大狒々を倒すと落とす',
  hihiFang: '高台の岩棚の大狒々を倒すと落とす',
  hihiBrow: '岩を掲げた大狒々の胸を溜めて斬り、岩を頭に落とさせて倒すと落とす',
  emberCore: '熾り立つイノシシの突進を木の幹にぶつけてから倒すと落とす（二度ぶつければ二つ）',
  dryScale: '古老の狩人の依頼「涸れ淵」を受けた後、乾いて伏せた淵ヌシを倒すと落とす（伏せている間のとどめで二枚）',
  silverMane: '銀鬣の大狒々を倒すと落とす（岩を頭に落とさせればもう一房）',
  deerHide: '森や渓谷の鹿の群れを狩ると落とす。草を食んで頭を下げている間に近づく',
  deerAntler: '森や渓谷の鹿の群れの雄鹿（角のある一頭）を狩ると落とす。草を食んで頭を下げている間に近づく',
  hareFur: '森や渓谷の野兎を狩ると落とす。伏せて動かない間に歩み寄って打つ',
  foxPelt: '後をつけてくる狐を狩ると落とす。走って詰めると逃げる',
  pheasantFeather: '森や渓谷の雉を狩ると落とす。飛び立たせる前に打つ',
  bearPelt: '森の奥と渓谷に一頭ずつの熊を倒すと落とす',
  bearClaw: '森の奥と渓谷に一頭ずつの熊を倒すと落とす',
  tanukiPelt: '森と渓谷の狸を狩ると落とす。一撃目で死んだふりをするので、もう一太刀',
  badgerPelt: '森の奥と渓谷の穴熊を狩ると落とす',
  macaqueFur: '渓谷の猿の群れを狩るとときどき落とす。小石を投げてくる',
};
Object.assign(SOURCE, {
  oniClaw: '森の北西をうろつく鬼熊を倒すと落とす。大きな足跡と幹の爪痕をたどる',
  oniFur: '森の北西をうろつく鬼熊を倒すと落とす',
  oldArrowhead: '鬼熊の肩に刺さった古い矢の先。倒すと必ず残る',
});
const teachNote = (key, reforge) => {
  const q = questTeaching(key);
  return q ? `${q.giverName}の依頼で${reforge ? '鍛え直し' : '鍛え方'}を教わる` : '鍛え方をまだ知らない';
};
const branchNote = (key) => {
  const q = questTeaching(key);
  return q ? `未習得: ${q.giverName}の依頼で教わる` : '未習得: 打ち分けをまだ知らない';
};
const branchQuest = (key) => { const q = questTeaching(key); return q ? `依頼「${q.title}」` : ''; };
const rowName = (id, lvl, last) => {
  const w = WEAPONS[id];
  if (!w.from || SOLO220.on) return esc(weaponName(id, lvl)) + (w.from && w.trait && w.trait.name ? `<em>【${esc(w.trait.name)}】</em>` : '');
  return `<i class="br">${last ? '└' : '├'}</i> ${esc(w.short || w.name)}${w.trait && w.trait.name ? `<em>【${esc(w.trait.name)}】</em>` : ''}`;
};
export const traitLine = (id) => {
  const t = traitOf(id);
  if (!t.name) return '';
  return `<div class="ftrait"><b>【${esc(t.name)}】</b><span class="bt">${esc(t.beast || '')}</span><span class="nt">${esc(t.note || '')}</span></div>`;
};
const num = (v, dp) => String(Number(v.toFixed(dp)));
export const STATS = [
  { label: '攻撃力', get: (id, lv) => weaponPower(id, lv), dp: 0, unit: '' },
  { label: '満溜めの一撃', get: (id, lv) => swingDamage(id, 1, { level: lv, shown: true }), dp: 0, unit: '' },
  { label: '間合い', get: (id) => WEAPONS[id].reach, dp: 2, unit: 'm' },
  { label: '溜め時間', get: (id) => WEAPONS[id].chargeTime + 0.1, dp: 2, unit: '秒', lowerBetter: true },
];
export const STAT_MAX = STATS.map((s) => Math.max(...Object.keys(WEAPONS).map((id) => s.get(id, maxLevel(id)))) * 1.08);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FORK234_CSS = `
#craft .ffork { margin: 12px 0 2px; }
#craft .ffork > small { display: block; font-size: 11px; color: #bfae8f; letter-spacing: .3em; margin-bottom: 6px; }
#craft .ffork .fk { display: grid; grid-template-columns: auto auto 1fr auto; gap: 2px 8px; align-items: baseline; width: 100%; box-sizing: border-box; text-align: left;
  font: inherit; color: #e8dcc4; background: rgba(226, 205, 160, .05); border: 1px solid rgba(232, 220, 196, .16); border-radius: 2px; padding: 6px 9px; margin: 0 0 5px; cursor: pointer; }
#craft .ffork .fk.sel { border-color: rgba(236, 206, 140, .8); background: rgba(226, 197, 138, .13); }
#craft .ffork .fk b { font-weight: 600; color: #f3e5c4; letter-spacing: .1em; font-size: 13px; }
#craft .ffork .fk em { font-style: normal; color: #ffc890; font-size: 12px; }
#craft .ffork .fk .pk { color: #d9ccb0; font-size: 12px; }
#craft .ffork .fk .st { color: #cfe0c0; font-size: 11px; letter-spacing: .12em; justify-self: end; }
#craft .ffork .fk .st.can { color: #ffd690; }
#craft .ffork .fk .st.lack { color: #bfae8f; }
#craft .ffork .fk .nums { grid-column: 1 / -1; color: #bfae8f; font-size: 11px; letter-spacing: .06em; }
`;
export function createCraftUI(deps) {
  const $ = (id) => document.getElementById(id);
  if (REVISIT234.on) { Object.assign(SOURCE, REVISIT234_SOURCE); const s234 = document.createElement('style'); s234.textContent = FORK234_CSS; document.head.appendChild(s234); }
  const root = $('craft'), canvas = $('craftView');
  const ui = { open: false, sel: null, compare: true, yaw: 0.6, pitch: 0.08, drag: null, lastT: 0, raf: 0, built: '', t: 0, rock: false, rockT: 0 };
  let r = null, scene, cam, spin, rim, key;
  const thumbs = {};
  let ghostMats = [];
  const lv = (S, id) => (S.owned.includes(id) ? clampLevel(id, S.levels[id]) : 0);
  function ensureRenderer() {
    if (r) return true;
    try {
      r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) { deps.log?.('craft76 renderer failed: ' + e.message); r = null; return false; }
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = CRAFT76.exposure;
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    const env = new THREE.Scene();
    const disposeList = [];
    const add = (geo, color, pos) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...color), side: THREE.DoubleSide });
      const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m); disposeList.push(geo, mat); return m;
    };
    add(new THREE.SphereGeometry(20, 16, 8), [0.05, 0.038, 0.028], [0, 0, 0]);
    add(new THREE.PlaneGeometry(5, 3), [7, 2.4, 0.6], [-7, -1.5, -4]);
    add(new THREE.PlaneGeometry(6, 6), [1.4, 1.35, 1.25], [0, 9, 1]);
    add(new THREE.PlaneGeometry(4, 6), [0.35, 0.32, 0.3], [6, 1, 6]);
    scene.environment = pm.fromScene(env, 0.04).texture;
    scene.environmentIntensity = CRAFT76.envIntensity;
    for (const d of disposeList) d.dispose();
    pm.dispose();
    scene.add(new THREE.HemisphereLight(0xcfc3ad, 0x1a120c, 0.6));
    key = new THREE.DirectionalLight(0xffe4c4, 2.2); key.position.set(2, 3, 4); scene.add(key);
    rim = new THREE.DirectionalLight(CRAFT76.rim.color, CRAFT76.rim.intensity); rim.position.set(-3, -0.6, -3); scene.add(rim);
    const cool = new THREE.DirectionalLight(0x9fb2d0, 0.7); cool.position.set(3, 1, -3); scene.add(cool);
    cam = new THREE.PerspectiveCamera(24, 1, 0.01, 100);
    const stand = new THREE.Group(); stand.rotation.z = CRAFT76.tilt; scene.add(stand);
    spin = new THREE.Group(); stand.add(spin);
    return true;
  }
  function upright(src, keep) {
    const holder = new THREE.Group();
    const m = src.clone(true);
    m.visible = true; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0);
    const a221 = src.userData ? src.userData.edge221 : null;
    if (Number.isFinite(a221)) m.rotation.y = a221 - Math.PI;
    m.traverse((o) => { o.visible = true; if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } });
    holder.add(m);
    holder.updateMatrixWorld(true);
    let s = new THREE.Box3().setFromObject(holder).getSize(new THREE.Vector3());
    if (keep) {   } else
    if (s.x > s.y && s.x >= s.z) m.rotation.z = Math.PI / 2;
    else if (s.z > s.y && s.z > s.x) m.rotation.x = Math.PI / 2;
    holder.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder);
    m.position.sub(box.getCenter(new THREE.Vector3()));
    s = box.getSize(new THREE.Vector3());
    return { holder, size: s, mesh: m };
  }
  function clearSpin() {
    while (spin.children.length) spin.remove(spin.children[0]);
    for (const m of ghostMats) m.dispose();
    ghostMats = [];
  }
  function buildPreview() {
    if (!r) return;
    const S = deps.state(), W = deps.weapons();
    const ov229 = deps.ext229 && deps.ext229.active() ? deps.ext229.preview() : null;
    const ghostId = !ov229 && ui.compare && S.equipped !== ui.sel && W[S.equipped] ? S.equipped : null;
    const tag = ov229 ? ov229.id : ui.sel + '|' + ghostId;
    if (tag === ui.built) return;
    const asleep = deps.wake ? deps.wake(ov229 ? ov229.mesh : W[ui.sel] && W[ui.sel].mesh) : null;
    if (asleep) { asleep.then(() => { if (ui.open) buildPreview(); }); return; }
    ui.built = tag;
    clearSpin();
    const items = [];
    if (ov229) items.push(upright(ov229.mesh, true));
    else if (W[ui.sel]) items.push(upright(W[ui.sel].mesh));
    ui.rock = !!items[0] && items[0].size.x < CRAFT76.rock.maxW;
    if (ghostId) {
      const g = upright(W[ghostId].mesh);
      g.mesh.traverse((o) => {
        if (!o.isMesh) return;
        const list = [o.material].flat().map((x) => {
          const c = new THREE.MeshBasicMaterial({ color: CRAFT76.ghostColor, transparent: true, opacity: CRAFT76.ghostOpacity, depthWrite: false });
          ghostMats.push(c); return c;
        });
        o.material = list.length === 1 ? list[0] : list;
        o.renderOrder = 2;
      });
      items.push(g);
    }
    if (!items.length) return;
    const wide = (it) => Math.max(it.size.x, it.size.z);
    const gap = Math.max(...items.map(wide)) * CRAFT76.ghostGap + 0.05;
    let span = 0;
    if (items.length === 2) {
      const a = items[0], b = items[1];
      span = wide(a) + gap + wide(b);
      a.holder.position.x = span / 2 - wide(a) / 2;
      b.holder.position.x = -span / 2 + wide(b) / 2;
    }
    for (const it of items) spin.add(it.holder);
    ui.fit = { h: Math.max(...items.map((it) => it.size.y)), w: Math.max(span, ...items.map(wide)) };
    fitCamera();
  }
  function fitCamera() {
    if (!r || !ui.fit) return;
    const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const d = Math.max(ui.fit.h * 0.5 / t, ui.fit.w * 0.5 / (t * cam.aspect)) * 1.18 + 0.1;
    cam.position.set(0, ui.fit.h * 0.04, d);
    cam.near = d / 50; cam.far = d * 4;
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
  }
  function resize() {
    if (!r) return;
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    r.setPixelRatio(Math.min(devicePixelRatio || 1, CRAFT76.maxPixelRatio));
    r.setSize(w, h, false);
    cam.aspect = w / h;
    fitCamera();
  }
  function draw() {
    for (const h of spin.children) h.rotation.y = ui.yaw;
    spin.parent.rotation.x = ui.pitch;
    const t = ui.t;
    rim.intensity = CRAFT76.rim.intensity + CRAFT76.rim.flicker * (Math.sin(t * 7.3) * 0.5 + Math.sin(t * 2.9 + 1.3) * 0.5);
    r.render(scene, cam);
  }
  function loop(now) {
    if (!ui.open) { ui.raf = 0; return; }
    ui.raf = requestAnimationFrame(loop);
    const dt = ui.lastT ? Math.min(0.05, (now - ui.lastT) / 1000) : 0;
    ui.lastT = now; ui.t += dt;
    if (!ui.drag) {
      if (ui.rock) {
        const R = CRAFT76.rock, face = Math.round(ui.yaw / Math.PI) * Math.PI;
        ui.rockT += dt;
        const want = face + R.amp * Math.sin(ui.rockT * R.rate);
        if (Number.isFinite(want)) ui.yaw += (want - ui.yaw) * (1 - Math.exp(-R.ease * dt));
      } else ui.yaw += CRAFT76.spin * dt;
    }
    draw();
  }
  function thumb(item) {
    if (thumbs[item] !== undefined) return thumbs[item];
    thumbs[item] = '';
    if (!r) return '';
    let obj;
    const own = [];
    try {
      obj = deps.part('drops', ITEMS[item].model);
      if (ITEMS[item].tint) obj.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); own.push(o.material); o.material.color?.set(ITEMS[item].tint); } });
      obj.traverse((o) => { o.visible = true; });
      const holder = new THREE.Group(); holder.add(obj);
      holder.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(holder);
      obj.position.sub(box.getCenter(new THREE.Vector3()));
      const rad = box.getSize(new THREE.Vector3()).length() / 2;
      const prevSpin = spin.parent.visible;
      spin.parent.visible = false;
      scene.add(holder);
      const c = new THREE.PerspectiveCamera(30, 1, rad / 20, rad * 20);
      const d = rad / Math.sin(THREE.MathUtils.degToRad(15)) * 1.02;
      c.position.set(0.55, 0.62, 0.56).normalize().multiplyScalar(d); c.lookAt(0, 0, 0);
      const pr = r.getPixelRatio(), size = r.getSize(new THREE.Vector2());
      r.setPixelRatio(1); r.setSize(CRAFT76.thumb, CRAFT76.thumb, false);
      r.render(scene, c);
      thumbs[item] = r.domElement.toDataURL('image/png');
      scene.remove(holder);
      spin.parent.visible = prevSpin;
      r.setPixelRatio(pr); r.setSize(size.x, size.y, false);
    } catch (e) { deps.log?.('craft76 thumb failed ' + item + ': ' + e.message); }
    for (const m of own) m.dispose();
    return thumbs[item];
  }
  function plan(S, id) {
    const owned = S.owned.includes(id), l = lv(S, id);
    if (!owned) return { kind: 'craft', recipe: WEAPONS[id].recipe || null, can: canCraft(S.inv, id, S.owned), toLv: 0, label: '鍛える', lock: isUnlocked(WEAPONS[id].unlock) ? '' : WEAPONS[id].unlock };
    const next = nextReforgeRecipe(id, S.levels);
    const rl = WEAPONS[id].reforge?.unlock;
    if (next) return { kind: 'reforge', recipe: next, can: canReforge(S.inv, id, S.owned, S.levels), toLv: l + 1, label: `鍛え直す +${l + 1}`, lock: isUnlocked(rl) ? '' : rl };
    return { kind: 'none', recipe: null, can: false, toLv: l, label: '', lock: '' };
  }
  function tagOf(S, id) {
    const p = plan(S, id), owned = S.owned.includes(id);
    if (S.equipped === id && !(p.kind === 'reforge' && p.can)) return ['装備中', 'eq'];
    if (p.lock) return [p.kind === 'reforge' ? '鍛え直し未習得' : '未習得', 'lack'];
    if (p.can) return [p.kind === 'reforge' ? '鍛え直せる' : '鍛えられる', 'ready'];
    if (!owned) return ['素材不足', 'lack'];
    if (p.kind === 'none' && maxLevel(id) > 0) return ['鍛え上げ済み', ''];
    return ['所持', ''];
  }
  const listIds = (S) => {
    const out = [], own = (S && S.owned) || [];
    for (const id of Object.keys(WEAPONS)) {
      if (WEAPONS[id].from || deps.hide?.(id)) continue;
      out.push(id);
      for (const b of branchesOf(id)) if ((SOLO220.on || own.includes(id) || own.includes(b)) && !deps.hide?.(b)) out.push(b);
    }
    return out;
  };
  function defaultSel(S) {
    const ids = listIds(S);
    return ids.find((id) => plan(S, id).can) || ids.find((id) => !S.owned.includes(id) && !plan(S, id).lock) || ids.find((id) => !S.owned.includes(id)) || S.equipped;
  }
  function render() {
    if (!ui.open) return;
    if (deps.ext229 && deps.ext229.render()) { buildPreview(); return; }
    const S = deps.state();
    const ids = listIds(S);
    if (!WEAPONS[ui.sel] || !ids.includes(ui.sel)) ui.sel = defaultSel(S);
    const id = ui.sel, w = WEAPONS[id], p = plan(S, id), owned = S.owned.includes(id), l = lv(S, id);
    $('craftList').innerHTML = ids.map((wid, i) => {
      const [tag, cls] = tagOf(S, wid), from = WEAPONS[wid].from;
      const last = !!from && WEAPONS[ids[i + 1]]?.from !== from;
      return `<button class="frow${from && !SOLO220.on ? ' branch' : ''}${wid === id ? ' sel' : ''}" data-id="${wid}" role="option" aria-selected="${wid === id}">`
        + `<span class="nm">${rowName(wid, lv(S, wid), last)}</span><span class="tag ${cls}">${tag}</span></button>`;
    }).join('');
    $('craftName').textContent = weaponName(id, l);
    const [tag] = tagOf(S, id);
    $('craftState').textContent = owned ? (S.equipped === id ? '手にしている刃' : '所持' + (tag !== '所持' ? '　' + tag : '')) : '未鍛造　' + tag;
    let html = fork234(S, id);
    if (p.recipe) {
      html += `<div class="fsec"><small>${p.kind === 'reforge' ? `鍛え直し +${p.toLv} に打ち込む素材` : '打ち込む素材'}</small><div class="mats">`;
      const lack = [];
      for (const [it, n] of Object.entries(p.recipe)) {
        const have = S.inv[it] || 0, ok = have >= n;
        if (!ok) lack.push(`${ITEMS[it].name}が${n - have}つ足りない<span>${SOURCE[it] || ''}</span>`);
        const src = thumb(it);
        html += `<div class="mat ${ok ? 'ok' : 'lack'}" title="${esc(ITEMS[it].name)}">${src ? `<img src="${src}" alt="">` : '<i></i>'}`
          + `<span class="n">${esc(ITEMS[it].short)}</span><span class="c"><b>${have}</b> / ${n}</span></div>`;
      }
      html += '</div>';
      if (p.lock && w.from && p.kind === 'craft') lack.unshift(`${esc(branchNote(p.lock))}<span>${esc(branchQuest(p.lock))}</span>`); 
      else if (p.lock) lack.unshift(`${p.kind === 'reforge' ? '鍛え直し未習得' : '未習得'}<span>${teachNote(p.lock, p.kind === 'reforge')}</span>`); 
      if (lack.length) html += `<div class="flack">${lack.map((s) => `<div>${s}</div>`).join('')}</div>`;
      html += '</div>';
    } else {
      html += `<div class="fsec"><small>素材</small><div class="fnote">${owned && maxLevel(id) > 0 ? `鍛え上げ済み（+${l}）。これ以上は鍛えられない。` : w.recipe ? '鍛造済み。' : w.gift ? esc(w.gift) : '初期装備。'}</div></div>`; 
    }
    const eq = S.equipped, eqLv = lv(S, eq);
    const same = eq === id && p.toLv === eqLv;
    html += `<div class="fsec"><small>性能　${same ? '' : `今の刃（${esc(weaponName(eq, eqLv))}）と比べて`}</small>`;
    STATS.forEach((s, i) => {
      const v = s.get(id, p.toLv), b = s.get(eq, eqLv), d = v - b;
      const good = Math.abs(d) < 1e-6 ? 'same' : (d > 0) !== !!s.lowerBetter ? 'up' : 'down';
      const dtxt = Math.abs(d) < 1e-6 ? '±0' : (d > 0 ? '+' : '−') + num(Math.abs(d), s.dp);
      const pct = (x) => Math.max(0, Math.min(100, (x / STAT_MAX[i]) * 100)).toFixed(1);
      html += `<div class="fstat"><span class="lb">${s.label}</span><span class="track"><i class="fill ${good}" style="width:${pct(v)}%"></i>`
        + `${same ? '' : `<i class="cur" style="left:${pct(b)}%"></i>`}</span><span class="v">${num(v, s.dp)}<small>${s.unit}</small></span>`
        + `<span class="d ${good}">${same ? '' : dtxt}</span></div>`;
    });
    html += traitLine(id);
    html += '</div>';
    $('craftDetail').innerHTML = html;
    const go = $('craftGo'), eqb = $('craftEquip');
    go.style.display = p.kind === 'none' ? 'none' : '';
    go.textContent = p.label;
    go.disabled = !p.can;
    go.title = p.can ? '' : p.lock ? (w.from && p.kind === 'craft' ? branchNote(p.lock) : teachNote(p.lock, p.kind === 'reforge')) : '素材が足りない';
    eqb.style.display = owned ? '' : 'none';
    eqb.textContent = S.equipped === id ? '装備中' : '装備する';
    eqb.disabled = S.equipped === id;
    const cmp = $('craftCompare');
    cmp.disabled = S.equipped === id;
    cmp.classList.toggle('on', ui.compare && S.equipped !== id);
    $('craftLegend').textContent = ui.compare && S.equipped !== id ? `透けている刃は今の刃（${weaponName(eq, eqLv)}）` : 'ドラッグで回す';
    buildPreview();
    listView225(true);
  }
  function listView225(follow) {
    const L = $('craftList');
    if (!L) return;
    const s = follow ? L.querySelector('.frow.sel') : null;
    if (s) {
      const top = s.offsetTop, bot = top + s.offsetHeight, pad = 18;
      if (top - pad < L.scrollTop) L.scrollTop = Math.max(0, top - pad);
      else if (bot + pad > L.scrollTop + L.clientHeight) L.scrollTop = bot + pad - L.clientHeight;
    }
    const more = L.scrollHeight - L.clientHeight > 2;
    L.classList.toggle('more-up', more && L.scrollTop > 2);
    L.classList.toggle('more-dn', more && L.scrollTop + L.clientHeight < L.scrollHeight - 2);
  }
  function fork234(S, id) {
    if (!REVISIT234.on || !WEAPONS[id]) return '';
    const w = WEAPONS[id], root = w.from || (branchesOf(id).length ? id : '');
    if (!root || !WEAPONS[root]) return '';
    const br = branchesOf(root).filter((b) => !deps.hide?.(b));
    if (br.length < 2) return '';
    const rw = WEAPONS[root];
    let h = `<div class="ffork"><small>分かれ道　${esc(rw.short || rw.name.replace(/^.*「|」.*$/g, ''))}から${br.length}つの刃</small>`;
    for (const b of br) {
      const W = WEAPONS[b], t = traitOf(b), own = S.owned.includes(b), p = plan(S, b);
      const [st, cls] = own ? [S.equipped === b ? '手にしている' : '所持', ''] : p.can ? ['鍛えられる', 'can'] : [p.lock ? '未習得' : '素材不足', 'lack'];
      h += `<button type="button" class="fk${b === id ? ' sel' : ''}" data-id="${b}"><b>${esc(W.short || W.name)}</b><em>【${esc(t.name || '')}】</em>`
        + `<span class="pk">${esc(PICK234[b] || '')}</span><span class="st ${cls}">${st}</span>`
        + `<span class="nums">満溜め ${swingDamage(b, 1, { shown: true })}　溜め ${num(W.chargeTime + 0.1, 2)}秒　間合い ${num(W.reach, 2)}m</span></button>`;
    }
    return h + '</div>';
  }
  function select(id) {
    if (!WEAPONS[id] || id === ui.sel || deps.hide?.(id) || !listIds(deps.state()).includes(id)) return;
    ui.sel = id;
    render();
  }
  function step(d) {
    const ids = listIds(deps.state());
    select(ids[(ids.indexOf(ui.sel) + d + ids.length) % ids.length]);
  }
  function activate() {
    const S = deps.state(), p = plan(S, ui.sel);
    if (p.kind !== 'none' && p.can) { deps.onForge(ui.sel, p.kind === 'reforge'); return true; }
    if (S.owned.includes(ui.sel) && S.equipped !== ui.sel) { deps.onEquip(ui.sel); return true; }
    return false;
  }
  $('craftList').addEventListener('click', (e) => { const b = e.target.closest('.frow'); if (b) select(b.dataset.id); });
  $('craftDetail').addEventListener('click', (e) => { const b = e.target.closest('.fk'); if (b) select(b.dataset.id); });
  $('craftList').addEventListener('scroll', () => listView225(false), { passive: true });
  $('craftGo').addEventListener('click', () => { const S = deps.state(), p = plan(S, ui.sel); if (p.can) deps.onForge(ui.sel, p.kind === 'reforge'); });
  $('craftEquip').addEventListener('click', () => { const S = deps.state(); if (S.owned.includes(ui.sel) && S.equipped !== ui.sel) deps.onEquip(ui.sel); });
  $('craftCompare').addEventListener('click', () => { ui.compare = !ui.compare; render(); });
  root.addEventListener('pointerdown', (e) => { if (e.target === root) deps.onClose(); });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    ui.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    try { canvas.setPointerCapture(e.pointerId); } catch {   }
    canvas.classList.add('grab');
  });
  canvas.addEventListener('pointermove', (e) => {
    const D = ui.drag;
    if (!D || D.id !== e.pointerId) return;
    ui.yaw += (e.clientX - D.x) * CRAFT76.dragYaw;
    ui.pitch = Math.max(-CRAFT76.pitchMax, Math.min(CRAFT76.pitchMax, ui.pitch + (e.clientY - D.y) * CRAFT76.dragPitch));
    D.x = e.clientX; D.y = e.clientY;
  });
  const endDrag = (e) => { if (ui.drag && ui.drag.id === e.pointerId) { ui.drag = null; canvas.classList.remove('grab'); } };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  addEventListener('keydown', (e) => {
    if (!ui.open) return;
    const c = e.code;
    if (deps.ext229 && deps.ext229.key(c, e)) { e.preventDefault(); e.stopPropagation(); return; }
    let used = true;
    if (c === 'Escape') deps.onClose();
    else if (c === 'ArrowUp' || c === 'KeyW') step(-1);
    else if (c === 'ArrowDown' || c === 'KeyS') step(1);
    else if (c === 'ArrowLeft' || c === 'KeyA') ui.yaw -= CRAFT76.keyTurn;
    else if (c === 'ArrowRight' || c === 'KeyD') ui.yaw += CRAFT76.keyTurn;
    else if (c === 'Enter' || c === 'NumpadEnter') { if (!e.repeat) activate(); }
    else if (c === 'KeyC') { if (!e.repeat) { ui.compare = !ui.compare; render(); } }
    else if (c === 'Tab') used = false;
    if (used) e.preventDefault();
    e.stopPropagation();
  }, true);
  addEventListener('resize', () => { if (ui.open) resize(); });
  return {
    open() {
      const S = deps.state();
      ui.open = true;
      ui.sel = defaultSel(S);
      ui.built = '';
      ui.lastT = 0;
      ensureRenderer();
      if (r) resize();
      render();
      if (r && !ui.raf) { draw(); ui.raf = requestAnimationFrame(loop); }
    },
    close() {
      ui.open = false;
      ui.drag = null;
      if (ui.raf) cancelAnimationFrame(ui.raf);
      ui.raf = 0;
      if (r) { clearSpin(); ui.built = ''; }
    },
    render,
    thumb(item) {
      if (thumbs[item]) return thumbs[item];
      if (!ensureRenderer()) return '';
      return thumb(item);
    },
    warm(ids) {
      if (ui.open || !ensureRenderer()) return 0;
      const W = deps.weapons();
      let n = 0;
      for (const id of ids) {
        if (!W[id] || !W[id].mesh) continue;
        clearSpin();
        const it = upright(W[id].mesh);
        spin.add(it.holder);
        ui.fit = { h: it.size.y, w: Math.max(it.size.x, it.size.z) };
        fitCamera();
        try { r.render(scene, cam); n++; } catch (e) { deps.log?.('craft warm failed: ' + e.message); }
      }
      clearSpin(); ui.built = '';
      return n;
    },
    get isOpen() { return ui.open; },
    readout() {
      return { open: ui.open, sel: ui.sel, compare: ui.compare, yaw: +ui.yaw.toFixed(2), pitch: +ui.pitch.toFixed(2), renderer: !!r, rock: ui.rock,
        objects: spin ? spin.children.length : 0, thumbs: Object.keys(thumbs).filter((k) => thumbs[k]), canvas: r ? [canvas.width, canvas.height] : null };
    },
    select, activate,
  };
}
