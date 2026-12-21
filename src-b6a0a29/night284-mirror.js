import { NIGHT284 } from './night284-data.js';
export function mirrorGuard284(on, postEnabled) { return !!on && !postEnabled; }
export function sig284(o) {
  const g = o && o.geometry, a = g && g.attributes ? g.attributes : {}, mo = g && g.morphAttributes ? g.morphAttributes : {};
  return (o && o.isInstancedMesh ? 1 : 0) | (o && o.isSkinnedMesh ? 2 : 0) | (o && o.instanceColor ? 4 : 0) | (a.tangent ? 8 : 0)
    | (a.uv1 ? 16 : 0) | (a.uv2 ? 32 : 0) | (mo.position || mo.normal || mo.color ? 64 : 0) | (a.color && a.color.itemSize === 4 ? 128 : 0)
    | (o && o.isBatchedMesh ? 256 : 0) | (a.color ? 512 : 0) | (o && o.morphTexture ? 1024 : 0);
}
export function solidOf284(material, baseOf) {
  if (!material) return null;
  if (!Array.isArray(material)) return baseOf.get(material) || null;
  let any = false;
  const out = material.map((m) => { const b = baseOf.get(m); if (b) any = true; return b || m; });
  return any ? out : null;
}
export function makeMirror284(d) {
  const on = mirrorGuard284(NIGHT284.on, !!(d.post && d.post.enabled));
  const M = { on, failed: false, ready: null, seen: new WeakSet(), baseOf: new Map(), fadeable: [], kept: -1, sw: [],
    n: { caps: 0, solid: 0, solidCaps: 0, late: 0, scans: 0, ready: 0, fadeable: 0, copies: 0 }, late: {} };
  const flat = (m) => (Array.isArray(m) ? m : m ? [m] : []);
  function learn(list, cam) {
    if (!on) return;
    M.ready = new WeakMap(); M.seen = new WeakSet(); M.fadeable.length = 0; M.baseOf.clear();
    d.scene.traverse((o) => { const b = o.userData && o.userData.warmOf236, f = o.material; if (b && f && !Array.isArray(f) && f !== b && f.transparent) M.baseOf.set(f, b); });
    const bases = new Set(M.baseOf.values());
    let n = 0;
    const add = (o) => {
      if (!o || !o.isMesh || !o.material) return;
      M.seen.add(o); n++;
      const s = sig284(o), own = o.userData && o.userData.mat ? flat(o.userData.mat) : null;
      let fade = false;
      for (const m of flat(o.material).concat(own || [])) {
        let S = M.ready.get(m); if (!S) M.ready.set(m, S = new Set());
        S.add(s);
        if (bases.has(m)) fade = true;
      }
      if (fade) M.fadeable.push(o);
    };
    if (list) for (let i = 0; i < list.length; i++) add(list[i]);
    else { const mask = cam ? cam.layers.mask : 0; d.scene.traverse((o) => { if (o.layers.mask & mask) add(o); }); }
    M.n.ready = n; M.n.fadeable = M.fadeable.length; M.n.copies = M.baseOf.size; M.kept = -1;
    d.log?.(`night284 mirror: ${n} mesh(es) built for it${list ? '' : ' (as found)'}, ${M.fadeable.length} that can wear one of ${M.baseOf.size} faded copies`);
  }
  const under = (o, roots) => { for (let p = o; p; p = p.parent) if (roots.includes(p)) return true; return false; };
  const builtFor = (o) => { const s = sig284(o), ms = flat(o.material); if (!ms.length) return false; for (const m of ms) { const S = M.ready.get(m); if (!S || !S.has(s)) return false; } return true; };
  function scan(mask) {
    M.n.scans++;
    const roots = (d.roots ? d.roots() : []).filter(Boolean);
    d.scene.traverse((o) => {
      if (!o.isMesh || (o.layers.mask & mask) === 0 || M.seen.has(o)) return;
      if (builtFor(o) || under(o, roots)) { M.seen.add(o); return; }
      o.layers.mask &= ~mask; M.n.late++;
      const nm = flat(o.material).map((m) => m.name || m.type).join('+');
      if (M.late[nm] !== undefined || Object.keys(M.late).length < 40) M.late[nm] = (M.late[nm] || 0) + 1;
    });
  }
  function pre(cam) {
    M.n.caps++;
    if (!M.ready) learn(null, cam);
    const mask = cam.layers.mask;
    if ((mask & 1) === 0) {
      const st = typeof window !== 'undefined' && window.__perf96 ? window.__perf96.stat : null;
      const k = st ? st.kept : Math.floor(M.n.caps / 120);
      if (k !== M.kept) { M.kept = k; scan(mask); }
    }
    for (let i = 0; i < M.fadeable.length; i++) {
      const m = M.fadeable[i], s = solidOf284(m.material, M.baseOf);
      if (s) { M.sw.push(m, m.material); m.material = s; M.n.solid++; }
    }
    if (M.sw.length) M.n.solidCaps++;
  }
  function post() { const sw = M.sw; for (let i = 0; i < sw.length; i += 2) sw[i].material = sw[i + 1]; sw.length = 0; }
  function render() {
    const R = d.renderer;
    if (!on || M.failed) return d.world.renderMirror(R, d.camera);
    const draw = R.render;
    R.render = function (s, c) {
      if (s !== d.scene || c === d.camera) return draw.call(this, s, c);
      try { pre(c); } catch (e) { M.failed = true; d.log?.('night284 mirror guard off: ' + (e && e.message)); }
      try { return draw.call(this, s, c); } finally { post(); }
    };
    try { return d.world.renderMirror(R, d.camera); } finally { R.render = draw; }
  }
  const api = { on, M, learn, render };
  if (typeof window !== 'undefined') window.__mirror284 = api;
  return api;
}
