import { OUT297, outerStore297 } from './land297-run.js';
import { MAT, SEA } from './outer297.js';
import { OUTER298, FOG298, fogHas298, fogCell298, fogCount298, dir298 } from './outer298.js';
import { layoutLabels232 } from './ux232.js';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const MIN = '"Yu Mincho", "YuMincho", "Hiragino Mincho ProN", "MS PMincho", serif';
const INK = { paper: [229, 214, 180], age: [176, 140, 92], sepia: [126, 92, 58], water: [112, 142, 146], deep: [80, 108, 118], shore: [52, 66, 72], wood: [118, 124, 86], sand: [214, 186, 132], hatch: [96, 70, 46] };
const W0 = OUT297.bounds, S = 1.5, MG = 26;
const CW = Math.round((W0.x1 - W0.x0) * S) + MG * 2, CH = Math.round((W0.z1 - W0.z0) * S) + MG * 2;
const cxOf = (x) => MG + (W0.x1 - x) * S, cyOf = (z) => MG + (W0.z1 - z) * S;
const KIND = {
  vantage: ['見', '見晴らし'], rope: ['縄', '縄の掛け場'], rest: ['火', '休み処'], find: ['拾', '拾い物'], animal: ['獣', '獣の棲み処'], water: ['水', '水場'],
  landmark: ['標', '目印'], hunt: ['狩', '狩り場'],
};
export function createMap298(d) {
  let land = null, V1 = 1, drawn = 0, rafId = 0, loop = false;
  let base = null, over = null, blank = null, mask = null, view = null, paper = null, ring = null;
  const B = { done: false, row: 0, img: null, bl: null, noise: null, ms: 0 };
  const V = { s: 0.5, k: 1, kr: 0, tx: 0, ty: 0, drag: null, sel: -1, seenOpen: -1, openN: 0 };
  const at = { x: NaN, z: NaN, f: NaN };
  const mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
  const P = () => { const o = d.play(); return o ? o.plan : null; };
  const ST = () => { const o = d.play(); return o ? o.state : null; };
  function makeNoise() {
    const N = 256, out = new Float32Array(N * N);
    const h = (i, j, p, s) => { const v = Math.sin((((i % p) + p) % p) * 127.1 + (((j % p) + p) % p) * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
    let amp = 0.5, tot = 0;
    for (let o = 0, q = 6; o < 4; o++, q *= 2, amp *= 0.55) {
      tot += amp;
      for (let y = 0; y < N; y++) {
        const fy = y / N * q, j = Math.floor(fy), v = fy - j, vv = v * v * (3 - 2 * v);
        for (let x = 0; x < N; x++) { const fx = x / N * q, i = Math.floor(fx), u = fx - i, uu = u * u * (3 - 2 * u); out[y * N + x] += amp * ((h(i, j, q, o) * (1 - uu) + h(i + 1, j, q, o) * uu) * (1 - vv) + (h(i, j + 1, q, o) * (1 - uu) + h(i + 1, j + 1, q, o) * uu) * vv); }
      }
    }
    for (let k = 0; k < out.length; k++) out[k] /= tot;
    return out;
  }
  const nz = (x, y) => B.noise[((y & 255) << 8) | (x & 255)];
  function row(py) {
    const st = outerStore297(), H = st.H, M = st.mat, NX = st.nx, NZ = st.nz, step = OUT297.step;
    const img = B.img.data, bl = B.bl.data, A = INK.age, Q = INK.paper;
    const fj = (W0.z1 - (py - MG) / S - W0.z0) / step, j = clamp(Math.floor(fj), 0, NZ - 2), v = clamp(fj - j, 0, 1);
    for (let px = 0; px < CW; px++) {
      const n1 = nz(px >> 1, py >> 1), n2 = nz(px * 3 + 91, py * 3 + 17), fib = nz((px >> 2) + 40, py * 5 + 7);
      const edge = 1 - sstep(0, 1, Math.min(Math.min(px, CW - 1 - px) / 60, Math.min(py, CH - 1 - py) / 60) + (n1 - 0.5) * 0.5);
      const age = clamp(0.18 + (n1 - 0.5) * 0.7 + edge * 0.75, 0, 1), lum = 0.96 + (n2 - 0.5) * 0.1 + (fib - 0.5) * 0.08;
      let r = (Q[0] + (A[0] - Q[0]) * age * 0.55) * lum, g = (Q[1] + (A[1] - Q[1]) * age * 0.55) * lum, b = (Q[2] + (A[2] - Q[2]) * age * 0.55) * lum;
      const o = (py * CW + px) * 4;
      bl[o] = r * 0.95; bl[o + 1] = g * 0.94; bl[o + 2] = b * 0.92; bl[o + 3] = 255;
      if (px >= MG && px < CW - MG && py >= MG && py < CH - MG) {
        const fi = (W0.x1 - (px - MG) / S - W0.x0) / step, i = clamp(Math.floor(fi), 0, NX - 2), u = clamp(fi - i, 0, 1), k = j * NX + i;
        const a0 = H[k], b0 = H[k + 1], c0 = H[k + NX], d0 = H[k + NX + 1];
        const h = (a0 * (1 - u) + b0 * u) * (1 - v) + (c0 * (1 - u) + d0 * u) * v;
        const gx = ((b0 - a0) * (1 - v) + (d0 - c0) * v) / step, gz = ((c0 - a0) * (1 - u) + (d0 - b0) * u) / step, gl = Math.hypot(gx, gz);
        const m = M[(v > 0.5 ? k + NX : k) + (u > 0.5 ? 1 : 0)], dep = SEA - h;
        const sh = 1 + clamp(-(gx * 0.7 + gz * 0.7) / Math.sqrt(1 + gl * gl) * 1.6, -1, 1) * 0.1;
        r *= sh; g *= sh; b *= sh;
        const mix = (c, q) => { r += (c[0] - r) * q; g += (c[1] - g) * q; b += (c[2] - b) * q; };
        if (dep > 0) {
          const dk = sstep(0, 5, dep);
          mix([INK.water[0] + (INK.deep[0] - INK.water[0]) * dk, INK.water[1] + (INK.deep[1] - INK.water[1]) * dk, INK.water[2] + (INK.deep[2] - INK.water[2]) * dk], 0.5 + 0.28 * dk);
          for (let q = 1; q < 4; q++) { const f = Math.abs(dep - q * 0.9) / Math.max(0.03, gl / S); if (f < 1) mix(INK.shore, (1 - f) * (0.34 - q * 0.08)); }
        } else {
          if (m === MAT.grass || m === MAT.litter) mix(INK.wood, (m === MAT.litter ? 0.36 : 0.2) * (0.7 + 0.6 * n2));
          else if (m === MAT.sand || m === MAT.dune || m === MAT.gravel || m === MAT.hardpan) mix(INK.sand, 0.3);
          const off = sstep(0.95, 1.7, gl);
          if (off > 0.01) {
            mix(A, off * 0.26);
            const hp = (px + py + (n1 - 0.5) * 6) / 5, ln = clamp(1.1 - Math.abs(hp - Math.round(hp)) * 5, 0, 1) * (0.55 + 0.45 * n2);
            mix(INK.hatch, ln * off * 0.6);
          } else {
            const c = h / 3, f = Math.abs(c - Math.round(c)) * 3 / Math.max(0.02, gl / S), mj = Math.abs(Math.round(c) % 5) === 0;
            const ln = clamp(1 - f / (mj ? 0.8 : 0.5), 0, 1) * (mj ? 0.36 : 0.17);
            mix(INK.sepia, ln);
          }
        }
        const ws = Math.abs(dep) / Math.max(0.05, gl / S);
        if (ws < 1.5) mix(INK.shore, (1 - ws / 1.5) * 0.85);
      }
      img[o] = r; img[o + 1] = g; img[o + 2] = b; img[o + 3] = 255;
    }
  }
  function ink(c, L) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.rect(MG, MG, CW - 2 * MG, CH - 2 * MG); c.clip();
    for (const r of L.rivers) for (const pass of [0, 1]) {
      c.strokeStyle = pass ? 'rgba(112, 142, 146, 0.95)' : 'rgba(52, 66, 72, 0.8)';
      for (let i = 0; i + 1 < r.pts.length; i++) {
        const a = r.pts[i], b = r.pts[i + 1];
        if (a.surface < SEA - 0.5) continue;
        c.lineWidth = Math.max(2.2, a.halfWidth * 2 * S * 0.8) + (pass ? 0 : 1.8);
        c.beginPath(); c.moveTo(cxOf(a.x), cyOf(a.z)); c.lineTo(cxOf(b.x), cyOf(b.z)); c.stroke();
      }
    }
    for (const p of L.ponds) { c.fillStyle = 'rgba(112, 142, 146, 0.95)'; c.strokeStyle = 'rgba(52, 66, 72, 0.85)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(cxOf(p.x), cyOf(p.z), p.r * S, p.r * S * 0.94, 0.3, 0, 6.2832); c.fill(); c.stroke(); }
    for (const t of L.trails) {
      if (t.pts.length < 2) continue;
      c.strokeStyle = 'rgba(124, 52, 30, 0.78)'; c.lineWidth = t.grade === 'horse' ? 1.7 : 1.3; c.setLineDash(t.grade === 'horse' ? [6, 4] : [1.5, 4]);
      c.beginPath(); c.moveTo(cxOf(t.pts[0].x), cyOf(t.pts[0].z));
      for (let i = 1; i < t.pts.length; i++) c.lineTo(cxOf(t.pts[i].x), cyOf(t.pts[i].z));
      c.stroke();
    }
    c.setLineDash([]);
    c.restore();
  }
  function step(budget) {
    const p = P();
    if (!p) return false;
    if (land !== p.land) { land = p.land; B.done = false; B.row = 0; B.ms = 0; B.img = B.bl = null; drawn = 0; if (view) view.classList.remove('ready'); }
    if (B.done) return true;
    const t0 = performance.now();
    if (!B.img) { base = base || mk(); blank = blank || mk(); B.noise = B.noise || makeNoise(); B.img = base.getContext('2d').createImageData(CW, CH); B.bl = blank.getContext('2d').createImageData(CW, CH); }
    while (B.row < CH && performance.now() - t0 < budget) row(B.row++);
    if (B.row >= CH) {
      base.getContext('2d').putImageData(B.img, 0, 0); blank.getContext('2d').putImageData(B.bl, 0, 0);
      B.img = B.bl = B.noise = null;
      ink(base.getContext('2d'), land);
      B.done = true;
    }
    B.ms += performance.now() - t0;
    if (B.done) d.log?.(`outer298 map drawn: ${CW}x${CH}, ${Math.round(B.ms)} ms in slices`);
    return B.done;
  }
  function run() {
    if (loop || B.done) return;
    loop = true;
    const go = () => {
      rafId = 0;
      const inv = d.inv && d.inv();
      if (!inv || !inv.isOpen) { loop = false; return; }
      if (step(12)) { loop = false; if (view) { view.classList.add('ready'); draw(); if (inv.readout().tab === 'p') inv.render(); } return; }
      rafId = requestAnimationFrame(go);
    };
    rafId = requestAnimationFrame(go);
  }
  const kOf = () => Math.pow(1.16, Math.round(Math.log(clamp(0.84 / V.s, 0.62, 3.9)) / Math.log(1.16)));
  function rescale() {
    if (!B.done || V.kr || Math.abs(kOf() - V.k) < 0.01) return;
    V.kr = requestAnimationFrame(() => { V.kr = 0; draw(); });
  }
  function shown() {
    const p = P(), s = ST(), out = [];
    if (!p || !s) return out;
    for (const q of p.spots) { const seen = s.seen.includes(q.id); if (seen || s.mark.includes(q.id)) out.push({ q, seen }); }
    return out;
  }
  function draw() {
    const s = ST();
    if (!B.done || !s) return;
    over = over || mk();
    const NX = FOG298.nx, NZ = FOG298.nz;
    if (!mask) { mask = document.createElement('canvas'); mask.width = NX; mask.height = NZ; }
    const mc = mask.getContext('2d'), md = mc.createImageData(NX, NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) md.data[((NZ - 1 - j) * NX + (NX - 1 - i)) * 4 + 3] = fogHas298(s.fog, j * NX + i) ? 0 : 255;
    mc.putImageData(md, 0, 0);
    const c = over.getContext('2d'), K = V.k = kOf(), KT = Math.min(K, 2.6), font = (px, b = '') => `${b}${(px * K).toFixed(1)}px ${MIN}`;
    c.save();
    c.clearRect(0, 0, CW, CH);
    c.filter = 'blur(8px)'; c.imageSmoothingEnabled = true;
    const cs = OUTER298.fog.cell * S;
    c.drawImage(mask, CW - MG - NX * cs, CH - MG - NZ * cs, NX * cs, NZ * cs);
    c.filter = 'none'; c.globalCompositeOperation = 'source-in'; c.drawImage(blank, 0, 0); c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(70, 48, 30, 0.85)'; c.lineWidth = 2; c.strokeRect(MG - 8, MG - 8, CW - 2 * MG + 16, CH - 2 * MG + 16);
    c.lineWidth = 0.8; c.strokeRect(MG - 4, MG - 4, CW - 2 * MG + 8, CH - 2 * MG + 8);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.font = `${24 * KT}px ${MIN}`; c.fillStyle = 'rgba(58, 38, 24, 0.9)'; c.fillText('外 域 の 図', MG + 14, MG + 6 + 30 * KT);
    if (K < 2.2) { c.font = `${13 * KT}px ${MIN}`; c.fillStyle = 'rgba(58, 38, 24, 0.7)'; c.fillText('歩いた所だけが記される。見晴らしから見えた所には名を書く', MG + 15, MG + 6 + 52 * KT); }
    compass(c, CW - MG - 12 - 30 * KT, MG + 8 + 46 * KT, KT); scale(c, CW - MG - 200, CH - MG - 22, KT);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const obs = [], labs = [];
    const put = (t, px, py, dy, pri, own, keep) => { c.font = font(14); labs.push({ t, x: px, y: py, dy: dy * K, w: c.measureText(t).width + 4 * K, h: 15 * K, pri, own, keep }); };
    const box = (px, py, r) => { obs.push({ x0: px - r, y0: py - r, x1: px + r, y1: py + r }); return obs.length - 1; };
    for (const g of OUT297.gates) if (fogHas298(s.fog, fogCell298(W0.x0 + 12, g.z))) {
      const px = cxOf(W0.x0) - 2, py = cyOf(g.z);
      c.fillStyle = '#a3271b'; c.beginPath(); c.moveTo(px + 6, py); c.lineTo(px + 6 - 13 * K, py - 6 * K); c.lineTo(px + 6 - 13 * K, py + 6 * K); c.closePath(); c.fill();
      put('砂漠へ', px - 30 * K, py, 0, 3, box(px, py, 8 * K), true);
    }
    for (const { q, seen } of shown()) {
      const px = cxOf(q.x), py = cyOf(q.z), e = 9 * K, col = seen ? 'rgba(74, 52, 34, 0.95)' : '#a3271b';
      if (q.kind === 'rest' && seen) { fire(c, px, py, 1.3 * K); put(q.name, px, py, 16, 2, box(px, py, e), false); continue; }
      c.fillStyle = seen ? 'rgba(236, 224, 196, 0.92)' : 'rgba(236, 224, 196, 0.75)'; c.fillRect(px - e, py - e, 2 * e, 2 * e);
      c.strokeStyle = col; c.lineWidth = 1.5 * K; if (!seen) c.setLineDash([3 * K, 2.5 * K]); c.strokeRect(px - e, py - e, 2 * e, 2 * e); c.setLineDash([]);
      c.font = font(13, 'bold '); c.fillStyle = col; c.fillText((KIND[q.kind] || KIND.landmark)[0], px, py + 0.5 * K);
      put(q.name, px, py, 18, seen ? 1 : 2, box(px, py, 10 * K), false);
    }
    for (const q of d.extra ? d.extra() : []) {
      const e = 8 * K, px = cxOf(q.x) + 19 * K, py = cyOf(q.z) - 8 * K;
      c.fillStyle = 'rgba(236, 224, 196, 0.95)'; c.fillRect(px - e, py - e, 2 * e, 2 * e); c.strokeStyle = c.fillStyle = q.seen ? '#2f4a68' : '#a3271b'; c.lineWidth = 1.5 * K; if (!q.seen) c.setLineDash([3 * K, 2.5 * K]); c.strokeRect(px - e, py - e, 2 * e, 2 * e); c.setLineDash([]);
      c.font = font(12, 'bold '); c.fillText(q.seal, px, py + 0.5 * K); const b = box(px, py, 9 * K); if (!q.seen) put(q.name, px, py, -15, 3, b, true);
    }
    layoutLabels232(labs, obs);
    for (const l of labs) if (l.show) l.px = clamp(l.px, MG + l.w / 2, CW - MG - l.w / 2);
    for (const l of labs) if (l.show) { c.font = font(14); c.lineWidth = 3.5 * K; c.strokeStyle = 'rgba(228, 212, 176, 0.92)'; c.strokeText(l.t, l.px, l.py); c.fillStyle = 'rgba(52, 34, 22, 0.97)'; c.fillText(l.t, l.px, l.py); }
    const h = d.hunter();
    if (h && h.pos && h.pos.x > W0.x0 - 46) {
      const px = Math.min(CW - 12, cxOf(h.pos.x)), py = cyOf(h.pos.z), f = Number.isFinite(h.facing) ? h.facing : 0, sx = -Math.sin(f), sy = -Math.cos(f);
      c.fillStyle = 'rgba(255, 246, 225, 0.8)'; c.strokeStyle = '#a3271b'; c.save(); c.translate(px, py); c.scale(K, K); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 14, 0, 6.2832); c.fill(); c.stroke();
      c.fillStyle = '#a3271b'; c.beginPath(); c.moveTo(sx * 13, sy * 13); c.lineTo(-sx * 8 + sy * 8, -sy * 8 - sx * 8); c.lineTo(-sx * 3, -sy * 3); c.lineTo(-sx * 8 - sy * 8, -sy * 8 + sx * 8); c.closePath(); c.fill(); c.restore();
    }
    if (h && h.pos) { at.x = h.pos.x; at.z = h.pos.z; at.f = h.facing; }
    c.restore();
    drawn = V1;
  }
  function fire(c, px, py, k) {
    c.save(); c.translate(px, py); c.scale(k, k);
    c.strokeStyle = 'rgba(60, 40, 26, 0.95)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, 4); c.lineTo(5, -1); c.moveTo(5, 4); c.lineTo(-5, -1); c.stroke();
    c.fillStyle = '#c0471d'; c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(4, -3, 2, 1); c.quadraticCurveTo(0, 3, -2, 1); c.quadraticCurveTo(-4, -3, 0, -8); c.fill();
    c.restore();
  }
  function compass(c, px, py, k) {
    c.save(); c.translate(px, py); c.scale(k, k); c.strokeStyle = 'rgba(70, 48, 30, 0.85)'; c.lineWidth = 1;
    c.beginPath(); c.arc(0, 0, 22, 0, 6.2832); c.stroke();
    for (let i = 0; i < 4; i++) { if (i) c.rotate(Math.PI / 2); c.fillStyle = i ? 'rgba(70, 48, 30, 0.85)' : '#a3271b'; c.beginPath(); c.moveTo(0, -28); c.lineTo(5, 0); c.lineTo(-5, 0); c.closePath(); c.fill(); }
    c.rotate(Math.PI / 2);
    c.font = `14px ${MIN}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(58, 38, 24, 0.95)'; c.fillText('北', 0, -37); c.restore();
  }
  function scale(c, px, py, k) {
    const w = 100 * S;
    c.save(); c.strokeStyle = c.fillStyle = 'rgba(58, 38, 24, 0.9)'; c.lineWidth = 1; c.strokeRect(px, py, w, 5);
    for (const q of [0, 2, 4]) c.fillRect(px + q * w / 5, py, w / 5, 5);
    c.font = `${12 * k}px ${MIN}`; c.textAlign = 'right'; c.fillText('100 m', px + w, py - 6); c.restore();
  }
  const size = () => [view.clientWidth || 520, view.clientHeight || 440];
  const fit = () => { const [w, h] = size(); return Math.min(w / CW, h / CH); };
  function place() {
    const [w, h] = size(), cw = CW * V.s, ch = CH * V.s;
    V.tx = cw <= w ? (w - cw) / 2 : clamp(V.tx, w - cw, 0); V.ty = ch <= h ? (h - ch) / 2 : clamp(V.ty, h - ch, 0);
    if (!Number.isFinite(V.tx + V.ty)) { V.tx = 0; V.ty = 0; }
    paper.style.transform = `translate(${V.tx.toFixed(1)}px, ${V.ty.toFixed(1)}px) scale(${V.s.toFixed(3)})`;
    rescale();
  }
  function zoom(s, ax, ay) { const s1 = clamp(s, fit(), 1.8), wx = (ax - V.tx) / V.s, wy = (ay - V.ty) / V.s; V.s = s1; V.tx = ax - wx * s1; V.ty = ay - wy * s1; place(); }
  function centre(x, z, s) { const [w, h] = size(); if (s) V.s = clamp(s, fit(), 1.8); V.tx = w / 2 - cxOf(x) * V.s; V.ty = h / 2 - cyOf(z) * V.s; place(); }
  function act(m) {
    const [w, h] = size();
    if (m === 'in') zoom(V.s * 1.3, w / 2, h / 2);
    else if (m === 'out') zoom(V.s / 1.3, w / 2, h / 2);
    else if (m === 'all') { V.s = fit(); place(); }
    else if (m === 'selected' && V.sel > 0 && rows()[V.sel]) { const r = rows()[V.sel]; centre(r.x, r.z, Math.max(V.s, 0.5)); }
    else if (m === 'here' || m === 'selected') { const H = d.hunter(); if (H && H.pos) centre(H.pos.x, H.pos.z, Math.max(V.s, 0.5)); }
  }
  function build() {
    view = document.createElement('div'); view.className = 'm221view';
    paper = document.createElement('div'); paper.className = 'm221paper'; paper.style.width = CW + 'px'; paper.style.height = CH + 'px';
    base = base || mk(); over = over || mk(); blank = blank || mk();
    ring = document.createElement('div'); ring.className = 'm221ring';
    paper.append(base, over, ring);
    const wait = document.createElement('div'); wait.className = 'm221wait'; wait.textContent = '地図を描いている…';
    const ctl = document.createElement('div'); ctl.className = 'm221ctl'; ctl.style.maxWidth = 'calc(100% - 16px)'; ctl.style.flexWrap = 'wrap';
    ctl.innerHTML = '<button data-m="in" title="拡大（Z）">＋</button><button data-m="out" title="縮小（X）">－</button><button data-m="here" title="現在地（C）">現在地</button><button data-m="selected" title="選択地に戻る（B）">選択地</button><button data-m="all" title="全体（V）">全体</button>';
    view.append(paper, wait, ctl);
    ctl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.m) act(b.dataset.m); });
    view.addEventListener('pointerdown', (e) => { if (e.target.closest('.m221ctl')) return; V.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: V.tx, ty: V.ty }; view.setPointerCapture?.(e.pointerId); view.classList.add('drag'); e.preventDefault(); });
    view.addEventListener('pointermove', (e) => { if (!V.drag || V.drag.id !== e.pointerId) return; V.tx = V.drag.tx + e.clientX - V.drag.x; V.ty = V.drag.ty + e.clientY - V.drag.y; place(); });
    const up = (e) => { if (V.drag && V.drag.id === e.pointerId) { V.drag = null; view.classList.remove('drag'); } };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', (e) => { e.preventDefault(); const r = view.getBoundingClientRect(); zoom(V.s * (e.deltaY < 0 ? 1.18 : 1 / 1.18), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  }
  let rowsC = null, rowsV = -1;
  function rows() {
    if (rowsC && rowsV === V1) return rowsC;
    const H = d.hunter(), x = H && H.pos ? H.pos.x : W0.x0, z = H && H.pos ? H.pos.z : 0, s = ST(), out = [], L = shown();
    let n = null, nd = 60;
    for (const { q } of L) { const r = Math.hypot(q.x - x, q.z - z); if (r < nd) { nd = r; n = q; } }
    out.push({ kind: 'here', name: '現在地', tag: '', x, z, sub: !(x > W0.x0 - 46) ? '外域の外' : n ? (nd < 14 ? n.name : n.name + 'の近く') : '外域', text: '赤い矢印が今いる所と向き。歩いた所の霧が晴れていく。' });
    for (const q of d.extra ? d.extra() : []) out.push({ kind: q.seen ? 'place' : 'mark', id: q.id, name: q.name, tag: q.tag, x: q.x, z: q.z, sub: `藍の布　${dir298(q.x - x, q.z - z)}へ ${Math.round(Math.hypot(q.x - x, q.z - z))} m`, text: q.text });
    if (out.length > 2) out.push(...out.splice(1).sort((a, b) => (a.kind === 'mark' ? 0 : 1) - (b.kind === 'mark' ? 0 : 1)));
    const list = L.map((e) => ({ ...e, r: Math.hypot(e.q.x - x, e.q.z - z) })).sort((a, b) => a.r - b.r);
    for (const { q, seen, r } of list) {
      const K = KIND[q.kind] || KIND.landmark;
      const extra = q.kind === 'find' && seen ? (s.took.includes(q.id) ? 'ここの物はもう拾った。' : 'まだ何か残っている。') : '';
      out.push({ kind: seen ? 'place' : 'mark', id: q.id, name: q.name, tag: seen ? K[1] : 'まだ', x: q.x, z: q.z, sub: `${K[1]}　${dir298(q.x - x, q.z - z)}へ ${Math.round(r)} m`, text: seen ? q.text + extra : '見晴らしから見えた所。まだ行っていない。' });
    }
    rowsC = out; rowsV = V1;
    return out;
  }
  const page = {
    keys: 'W/S 選択　Z/X 倍率　C 現在地　B 選択地　V 全体　N 森と砂漠の図',
    count: () => rows().length,
    onOpen() { V.openN++; rowsC = null; },
    onKey(code) {
      const m = { KeyZ: 'in', Equal: 'in', NumpadAdd: 'in', KeyX: 'out', Minus: 'out', NumpadSubtract: 'out', KeyC: 'here', KeyB: 'selected', KeyV: 'all' }[code];
      if (!m || !view) return false;
      act(m); return true;
    },
    render(i0, listEl, detEl) {
      if (!view) build();
      if (listEl.firstChild !== view || listEl.childNodes.length !== 1) listEl.replaceChildren(view);
      const p = P();
      if (!p || land !== p.land || !B.done) { if (p && land !== p.land) step(0); run(); } else {
        view.classList.add('ready');
        const H = d.hunter();
        if (drawn !== V1 || (H && H.pos && (Math.abs(H.pos.x - at.x) > 0.3 || Math.abs(H.pos.z - at.z) > 0.3 || Math.abs(H.facing - at.f) > 0.02))) draw();
      }
      const R = rows(), r = R[i0];
      if (V.seenOpen !== V.openN || V.sel !== i0) { V.seenOpen = V.openN; V.sel = i0; if (r) requestAnimationFrame(() => centre(r.x, r.z, V.s)); }
      ring.style.display = r && r.kind !== 'here' ? 'block' : 'none';
      if (r && r.kind !== 'here') { ring.style.left = cxOf(r.x) + 'px'; ring.style.top = cyOf(r.z) + 'px'; }
      const s = ST(), pct = s ? Math.round(fogCount298(s.fog) / FOG298.n * 100) : 0, all = p ? p.spots.length : 0, been = p && s ? p.spots.filter((q) => s.seen.includes(q.id)).length : 0;
      detEl.innerHTML = `<div class="m221rows">${R.map((q, i) => `<button class="frow${i === i0 ? ' sel' : ''} k-${q.kind}" data-i="${i}"><span class="nm">${esc(q.name)}</span><span class="tag">${esc(q.tag)}</span></button>`).join('')}</div>`
        + (r ? `<div class="ihead m221h"><h3>${esc(r.name)}</h3><div class="ist">${esc(r.sub)}</div></div><div class="fnote">${esc(r.text)}</div>` : '')
        + `<div class="m221leg"><span><i class="g-here"></i>現在地</span><span><i class="g-rest"></i>休み処</span><span><i class="g-road"></i>道</span><span><i class="g-hatch"></i>崖</span></div>`
        + `<div class="fnote m221pct">訪ねた所　${been} / ${all}　　歩いて記した所　${pct}%</div>`;
      const sel = detEl.querySelector('.m221rows .sel');
      if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    },
  };
  const api = {
    page, changed() { V1++; rowsC = null; },
    outside() { const h = d.hunter(); return !!(P() && h && h.pos && h.pos.x > W0.x0 - 14); },
    step, draw, canvases: () => ({ base, over }),
    info: () => ({ done: B.done, ms: Math.round(B.ms), size: [CW, CH], drawn, v: V1, rows: rows().length, s: V.s }),
  };
  if (typeof window !== 'undefined') window.__map298 = api;
  return api;
}
export function pagedTab298(t0, M, inv) {
  let side = 0;
  const cur = () => (side ? M.page : t0);
  const turn = (s) => { side = s; cur().onOpen?.(); const v = inv(); if (v) v.select('p', 0); };
  document.addEventListener('click', (e) => { if (side && e.target.closest && e.target.closest('#inv218Detail [data-mark]')) { side = 0; t0.onOpen?.(); } }, true);
  return {
    id: t0.id, label: t0.label, key: t0.key, keyLabel: t0.keyLabel,
    get keys() { return side ? M.page.keys : t0.keys + '　N 外域の図'; },
    count: () => cur().count(),
    onOpen() { side = M.outside() ? 1 : 0; t0.onOpen?.(); M.page.onOpen(); },
    onKey(code, e) { if (code === 'KeyN') { if (!(e && e.repeat)) turn(side ? 0 : 1); return true; } return cur().onKey(code, e); },
    render(i0, listEl, detEl, root) {
      cur().render(i0, listEl, detEl, root);
      const ctl = listEl.querySelector('.m221ctl');
      if (ctl && !ctl.querySelector('.p298')) {
        const b = document.createElement('button'), s = side;
        b.className = 'p298'; b.title = 'もう一枚の図（N）'; b.textContent = s ? '森と砂漠' : '外域';
        b.addEventListener('click', (e) => { e.stopPropagation(); turn(s ? 0 : 1); });
        ctl.prepend(b);
      }
    },
  };
}
