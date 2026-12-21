import { PHONE362 } from './phone362.js';
const flag = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('shed363') : null;
export const SHED363 = { on: flag !== '0', log: flag === 'log', keep: 4000, idle: 25000 };
const PACKED = new WeakMap();
const isBitmap = (v) => typeof ImageBitmap !== 'undefined' && v instanceof ImageBitmap;
if (SHED363.on && PHONE362.on && typeof window !== 'undefined' && typeof window.createImageBitmap === 'function') {
  const make = window.createImageBitmap.bind(window);
  window.createImageBitmap = async (what, ...how) => {
    const bm = await make(what, ...how);
    if (typeof Blob !== 'undefined' && what instanceof Blob) PACKED.set(bm, { blob: what, how: how.map((v) => (v && typeof v === 'object' ? { ...v } : v)) });
    return bm;
  };
}
export const width363 = (t) => (t ? (t.source && t.source.w363) || (t.image && t.image.width) || 0 : 0);
export function textures363(m, f) { for (const k in m) { const v = m[k]; if (v && v.isTexture === true) f(v); } }
const mats = (o) => (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []);
export function createShed363(R) {
  const n = { shed: 0, bytes: 0, slept: 0, woken: 0, backs: 0, peeks: 0, fail: 0, left: 0, leftBytes: 0, who: [] };
  const up = new WeakMap(), known = new WeakMap();
  const recs = new WeakMap(), warm = new Map();
  const onGpu = (t) => { const p = R.properties.get(t); return !!p.__webglTexture && p.__version === t.version; };
  const here = (s, v) => Object.defineProperty(s, 'data', { configurable: true, enumerable: true, writable: true, value: v });
  const away = (s, get, w) => { s.w363 = w; Object.defineProperty(s, 'data', { configurable: true, enumerable: true, get, set(v) { recs.delete(s); warm.delete(s); here(s, v); } }); };
  function bitmapOf(t) {
    if (!t || !t.source || t.isRenderTargetTexture || t.isCompressedTexture || t.isDataTexture) return null;
    const d = Object.getOwnPropertyDescriptor(t.source, 'data');
    return d && !d.get && isBitmap(d.value) && d.value.width > 0 ? d.value : null;
  }
  function note(what) {
    if (!SHED363.log || n.who.length > 80) return;
    const k = Error.stackTraceLimit; Error.stackTraceLimit = 40; const L = (new Error().stack || '').split('\n').slice(3).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//g, '').replace(/\?[^:)]*/g, '')); Error.stackTraceLimit = k;
    n.who.push(what + ' : ' + L.filter((l) => /src\//.test(l)).slice(0, 5).join(' < ') + ' | ' + L.filter((l) => /vendor/.test(l)).map((l) => l.split(' ')[0] + (/\[as (\w+)/.exec(l) || ['', ''])[1]).join('<'));
  }
  function readBack(t, w, h) {
    const gl = R.getContext(), tex = R.properties.get(t).__webglTexture;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const px = new Uint8ClampedArray(w * h * 4), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex || null, 0);
    if (tex && gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); else n.fail++;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); gl.deleteFramebuffer(fb);
    if (t.flipY) { const row = w * 4, half = new Uint8ClampedArray(row); for (let y = 0; y < h >> 1; y++) { const a = y * row, b = (h - 1 - y) * row; half.set(px.subarray(a, a + row)); px.copyWithin(a, b, b + row); px.set(half, b); } }
    cv.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0);
    n.backs++; note('read back ' + (t.name || w));
    return cv;
  }
  function shed(t) {
    const bm = SHED363.on ? bitmapOf(t) : null;
    if (bm === null || !onGpu(t)) return false;
    const s = t.source, w = bm.width, h = bm.height;
    let held = null;
    warm.delete(s);
    if (PACKED.has(bm)) up.set(s, { from: PACKED.get(bm), w, h, name: t.name || '' });
    away(s, () => {
      if (held === null) held = readBack(t, w, h);
      warm.set(s, { at: performance.now(), ms: SHED363.keep, drop() { if (held) held.width = held.height = 0; held = null; } });
      return held;
    }, w);
    bm.close();
    n.shed++; n.bytes += w * h * 4;
    return true;
  }
  function rest(t) {
    const bm = SHED363.on ? bitmapOf(t) : null, from = bm && PACKED.get(bm);
    if (!from || onGpu(t)) return false;
    sleep(t, { from, w: bm.width, h: bm.height, name: t.name || '' });
    bm.close();
    n.slept++;
    return true;
  }
  function sleep(t, u) {
    const s = t.source, r = { from: u.from, p: null, w: u.w, h: u.h, tries: 0, blank: null, name: u.name };
    recs.set(s, r); warm.delete(s); up.delete(s);
    away(s, () => {
      n.peeks++; note('asleep ' + r.name); wake(t);
      if (r.blank === null) { r.blank = document.createElement('canvas'); r.blank.width = r.w; r.blank.height = r.h; r.blank.complete = false; }
      return r.blank;
    }, r.w);
  }
  function note363(t, m) { const k = known.get(t.source) || known.set(t.source, { tex: new Set(), mats: new Set() }).get(t.source); k.tex.add(t); k.mats.add(m); }
  const mine = (t, m) => { const k = known.get(t.source); return !!k && k.mats.has(m) && k.tex.has(t); };
  function leave(s) {
    const u = up.get(s), k = known.get(s);
    if (!u || !k) return null;
    const w = warm.get(s);
    if (w) { warm.delete(s); w.drop(); }
    let t0 = null;
    for (const t of k.tex) { t0 = t; t.dispose(); }
    sleep(t0, u);
    n.left++; n.leftBytes += u.w * u.h * 4;
    known.delete(s);
    return k.mats;
  }
  const asleep = (t) => !!t && !!t.source && recs.has(t.source);
  function wake(t) {
    const s = t && t.source, r = s && recs.get(s);
    if (!r) return null;
    if (r.p === null) r.p = window.createImageBitmap(r.from.blob, ...r.from.how).then((bm) => {
      if (recs.get(s) !== r) { bm.close(); return; }
      recs.delete(s); here(s, bm); n.woken++;
      warm.set(s, { at: performance.now(), ms: SHED363.idle, drop() { if (!shed(t)) rest(t); } });
    }, (e) => {
      r.p = null;
      if (++r.tries < 3) return;
      recs.delete(s); n.fail++; console.warn('[shed363] a picture not unpacked: ' + r.name + ' ' + (e && e.message));
      const c = document.createElement('canvas'); c.width = c.height = 1; here(s, c);
    });
    return r.p;
  }
  function restAll(root, keep) {
    const seen = new Set(), L = [];
    root.traverse((o) => { for (const m of mats(o)) if (!seen.has(m)) { seen.add(m); textures363(m, (t) => { if (onGpu(t)) shed(t); else if (!keep(t)) L.push(t); }); } });
    let k = 0;
    for (const t of L) if (rest(t)) k++;
    return k;
  }
  function wakeAll(root) {
    const L = [];
    if (root) root.traverse((o) => { for (const m of mats(o)) textures363(m, (t) => { const p = wake(t); if (p) L.push(p); }); });
    return L.length ? Promise.all(L) : null;
  }
  function tick(now) { for (const [s, e] of warm) if (now - e.at > e.ms) { warm.delete(s); e.drop(); } }
  return { shed, rest, restAll, note: note363, mine, leave, asleep, wake, wakeAll, tick, onGpu, read: () => ({ ...n, who: SHED363.log ? n.who.slice() : undefined, mb: +(n.bytes / 1048576).toFixed(1), leftBytes: +(n.leftBytes / 1048576).toFixed(1), warm: warm.size }) };
}
