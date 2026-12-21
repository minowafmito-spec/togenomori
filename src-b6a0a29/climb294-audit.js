import { heightAt, lakeDepthAt218, brook65At, LAYOUT } from './world.js';
import { FREE218, rimRise218 } from './free218.js';
import { WIDE281, rimDes281 } from './wide281.js';
import { CLIMB294, rng294, median294, reached294, thornPath294, thornD294, thornIn294 } from './climb294.js';
const SOLID = /^(Outcrop|GiantLog|BoulderGranite|BoulderSlab|Rock|FallenLog|Stump|Stones|Islet244)(Far)?$/;
const TREE = /^(Beech|Pine|Birch|Broadleaf|AncientTree|DeadSnag)(Far)?(_\d+)?$|^Snag244$|^limb249 forest/;
const fin = Number.isFinite;
const LAND = { x0: -70, x1: 70, z0: -32, z1: 108.5 };
const W294 = () => ({ on: WIDE281.on, x0: WIDE281.x0, back: WIDE281.back, north: WIDE281.north, maxZ: WIDE281.walk.z1 });
const wetAt = (x, z) => { let w = -9; const l = lakeDepthAt218(x, z); if (fin(l)) w = Math.max(w, l); const b = brook65At(x, z); if (b && fin(b.depth)) w = Math.max(w, b.depth); return w; };
const forestLand = (x, z) => x >= LAND.x0 && x <= LAND.x1 && z >= LAND.z0 && z <= LAND.z1 && rimDes281(x, z) < 0.05;
let SCAN = null;
function scan(h) {
  if (SCAN) return SCAN;
  const T = h.THREE, v = new T.Vector3(), m = new T.Matrix4(), by = new Map(), names = {};
  h.scene.updateMatrixWorld(true);
  const top = (geo, mat, name, tree) => {
    const p = geo.attributes.position, step = Math.max(1, Math.floor(p.count / 4000));
    let bx = 0, by2 = -Infinity, bz = 0, cx = 0, cz = 0, n = 0;
    for (let i = 0; i < p.count; i += step) { v.fromBufferAttribute(p, i).applyMatrix4(mat); cx += v.x; cz += v.z; n++; if (v.y > by2) { bx = v.x; by2 = v.y; bz = v.z; } }
    if (!n || !fin(bx + by2 + bz)) return;
    cx /= n; cz /= n;
    if (!forestLand(cx, cz)) return;
    const key = (tree ? 't' : 's') + Math.round(cx * 2) + ',' + Math.round(cz * 2), e = by.get(key);
    if (!e || by2 > e.y) by.set(key, { x: bx, y: by2, z: bz, cx, cz, name: name.replace(/Far/, ''), tree });
    names[name.replace(/Far/, '')] = (names[name.replace(/Far/, '')] || 0) + (e ? 0 : 1);
  };
  h.scene.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const name = o.name || '', solid = SOLID.test(name), tree = TREE.test(name);
    if (!solid && !tree) return;
    for (let q = o.parent; q; q = q.parent) if (!q.visible) return;
    if (!o.visible && !(o.parent && o.parent.isLOD)) return;
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); if (Math.abs(m.elements[0]) + Math.abs(m.elements[5]) + Math.abs(m.elements[10]) < 1e-6) continue; top(o.geometry, m, name, tree); }
    else top(o.geometry, o.matrixWorld, name, tree);
  });
  const all = [...by.values()];
  SCAN = { solids: all.filter((e) => !e.tree), trees: all.filter((e) => e.tree), names };
  return SCAN;
}
function highGround(x, z, r, ok = null) {
  let bx = x, bz = z, by = -Infinity;
  for (let dx = -r; dx <= r; dx += 1) for (let dz = -r; dz <= r; dz += 1) {
    if (dx * dx + dz * dz > r * r) continue;
    const px = x + dx, pz = z + dz;
    if (!forestLand(px, pz) || (ok && !ok(px, pz))) continue;
    const y = heightAt(px, pz);
    if (fin(y) && y > by) { by = y; bx = px; bz = pz; }
  }
  const cx = bx, cz = bz;
  for (let dx = -1; dx <= 1; dx += 0.25) for (let dz = -1; dz <= 1; dz += 0.25) {
    const px = cx + dx, pz = cz + dz;
    if (!forestLand(px, pz) || Math.hypot(px - x, pz - z) > r || (ok && !ok(px, pz))) continue;
    const y = heightAt(px, pz);
    if (fin(y) && y > by) { by = y; bx = px; bz = pz; }
  }
  return { x: bx, y: by, z: bz, name: rimRise218(bx, bz) > 0.5 ? 'bank' : 'ground', tree: false };
}
const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code.replace(/^Key/, '').toLowerCase(), bubbles: true }));
function drive(h, start, tgt, budget, path) {
  const H = h.hunter, V = () => H.v238 || {};
  H.pos.set(start[0], heightAt(start[0], start[1]), start[1]); H.vel.set(0, 0, 0); H.state = 'move'; H.t = 0; H.st = H.maxSt; H.hp = H.maxHp;
  if (H.v238) { H.v238.y = H.pos.y; H.v238.air = false; H.v238.phase = 'ground'; H.v238.vy = 0; H.v238.cool = 0; H.v238.scool = 0; }
  const aim = (x, z, off = 0) => { h.cam.yaw = Math.atan2(-(x - H.pos.x), -(z - H.pos.z)) + off; };
  const held = new Set();
  const hold = (codes) => { for (const c of [...held]) if (!codes.includes(c)) { key('keyup', c); held.delete(c); } for (const c of codes) if (!held.has(c)) { key('keydown', c); held.add(c); } };
  const TICK = 0.1;
  let t = 0, nan = false, stuckT = 0, lastD = Infinity, lastY = H.pos.y, side = 1, tries = 0, around = 0, jumps = 0, phases = {}, hit = false, swam = false, maxY = H.pos.y;
  let px = H.pos.x, pz = H.pos.z;
  aim(tgt.x, tgt.z);
  h.step(0.2);
  while (t < budget) {
    const d = Math.hypot(tgt.x - H.pos.x, tgt.z - H.pos.z);
    if (reached294(H.pos.x, H.pos.y, H.pos.z, tgt.x, tgt.y, tgt.z) && !(V().air)) { hit = true; break; }
    const ph = H.state === 'vert' ? V().phase : H.state;
    phases[ph] = (phases[ph] || 0) + 1;
    if (H.state === 'swim') swam = true;
    const moved = Math.hypot(H.pos.x - px, H.pos.z - pz), busy = ph === 'climb' || ph === 'mantle' || ph === 'vault' || ph === 'scramble' || ph === 'air' || ph === 'prep' || ph === 'land' || ph === 'slide';
    const prog = d < lastD - 0.02 || H.pos.y > lastY + 0.02 || (busy && moved > 0.01);
    px = H.pos.x; pz = H.pos.z;
    if (prog) { stuckT = 0; lastD = Math.min(lastD, d); lastY = Math.max(lastY, H.pos.y); } else stuckT += TICK;
    let off = 0, codes = ['KeyW'];
    if (around > 0) { around -= TICK; off = side * 1.25; }
    else if (stuckT >= 0.7) {
      stuckT = 0; tries++;
      if (tries % 3 === 1 && jumps < 12) { key('keydown', 'KeyR'); key('keyup', 'KeyR'); jumps++; }
      else { side = tries % 2 ? 1 : -1; around = 0.6 + 0.25 * Math.min(6, Math.floor(tries / 3)); lastD = Infinity; lastY = -Infinity; }
    }
    aim(tgt.x, tgt.z, off);
    hold(codes);
    h.step(TICK);
    t += TICK;
    H.hp = H.maxHp;
    maxY = Math.max(maxY, H.pos.y);
    if (!fin(H.pos.x + H.pos.y + H.pos.z + H.vel.x + H.vel.z + H.st)) { nan = true; break; }
  }
  hold([]);
  const end = [+H.pos.x.toFixed(2), +H.pos.y.toFixed(2), +H.pos.z.toFixed(2)];
  const rec = { from: start.map((q) => +q.toFixed(1)), to: [+tgt.x.toFixed(1), +tgt.y.toFixed(2), +tgt.z.toFixed(1)], what: tgt.name, rise: +(tgt.y - heightAt(start[0], start[1])).toFixed(2), reached: hit, t: +t.toFixed(1), end, nan };
  if (!hit && !nan) {
    const dT = thornD294(H.pos.x, H.pos.z, path), wet = Math.max(wetAt(H.pos.x, H.pos.z), wetAt(H.pos.x + (tgt.x - H.pos.x) * 0.15, H.pos.z + (tgt.z - H.pos.z) * 0.15));
    const rock = h.world.colliders.some((c) => c.edge294 && Math.hypot(c.x - H.pos.x, c.z - H.pos.z) < c.r + 0.9);
    rec.endOn = dT < 2.6 ? 'thorn' : rock ? 'granite' : (swam || H.state === 'swim' || wet > 0.25) ? 'water' : 'other';
    rec.beyondBand = !thornIn294(tgt.x, tgt.z, FREE218.clamp, FREE218.ridge, W294());
    rec.left = +Math.hypot(tgt.x - H.pos.x, tgt.z - H.pos.z).toFixed(1);
    rec.under = +(tgt.y - H.pos.y).toFixed(2);
    rec.maxY = +maxY.toFixed(2);
    rec.phases = phases;
    const ex = H.pos.x, ez = H.pos.z;
    let free = 0;
    for (let i = 0; i < 50 && free < 1.5; i++) { aim(start[0], start[1], i > 25 ? 0.9 : 0); hold(['KeyW']); h.step(TICK); H.hp = H.maxHp; free = Math.hypot(H.pos.x - ex, H.pos.z - ez) + Math.abs(H.pos.y - end[1]); if (i === 12 || i === 30) { key('keydown', 'KeyR'); key('keyup', 'KeyR'); } }
    hold([]);
    rec.stuck = !(free >= 1.5);
    if (!fin(H.pos.x + H.pos.y + H.pos.z)) rec.nan = true;
  }
  return rec;
}
export async function audit294(seed = 1, opt = {}) {
  const h = window.__hunt, H = h.hunter, B = h.beast;
  const N = opt.points || 40, radius = opt.radius || 30, budget = opt.budget || 60, doTrees = opt.trees !== false;
  const S = scan(h), rnd = rng294(seed), cols = h.world.colliders;
  const path = CLIMB294.on ? thornPath294(FREE218.clamp, FREE218.ridge, W294()) : [];
  const deaf0 = B ? B.lifeDeaf : false;
  if (B) B.lifeDeaf = true;
  const W = FREE218.walk || { minX: -56, maxX: 56, minZ: -23.5, maxZ: 92 };
  const starts = [];
  for (let g = 0; starts.length < N && g < N * 200; g++) {
    const x = W.minX + 1 + rnd() * (W.maxX - W.minX - 2), z = W.minZ + 1 + rnd() * (100 - W.minZ - 1);
    if (Math.hypot(x, z) < LAYOUT.campRadius + 6 || rimRise218(x, z) > 0.05 || rimDes281(x, z) > 0.05 || wetAt(x, z) > 0.05) continue;
    if (x > 52.5 && z > 90) continue;
    if (cols.some((c) => !c.thorn294 && Math.hypot(c.x - x, c.z - z) < c.r + 0.6)) continue;
    starts.push([x, z]);
  }
  const out = { seed, on: CLIMB294.on, points: starts.length, radius, budget, rigged: 'hp topped up, the boar deaf, placed at each start; keys: real key events (W, R), the lens aimed at the target',
    classes: S.names, runs: [], inBand: [], trees: [] };
  const inBand = (x, z) => thornIn294(x, z, FREE218.clamp, FREE218.ridge, W294()) && thornD294(x, z, path) > 1.2;
  const pick = (x, z, list, ok = null) => { let b = null; for (const e of list) if (Math.hypot(e.x - x, e.z - z) <= radius && (!b || e.y > b.y) && (!ok || ok(e.x, e.z))) b = e; return b; };
  if (opt.targets) {
    for (const [tx, tz, label] of opt.targets) {
      let s = null; for (const e of S.solids) if (Math.hypot(e.x - tx, e.z - tz) <= 3 && (!s || e.y > s.y)) s = e;
      const tgt = s ? { ...s, name: label + ' ' + s.name } : { x: tx, y: heightAt(tx, tz), z: tz, name: label + ' ground', tree: false };
      let st = null;
      for (let d = 9; d <= 20 && !st; d += 1) for (let a = 0; a < 7 && !st; a++) {
        const base = Math.atan2(0 - tgt.x, 45 - tgt.z) + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * 0.35, sx = tgt.x + Math.sin(base) * d, sz = tgt.z + Math.cos(base) * d;
        if (rimRise218(sx, sz) < 0.05 && rimDes281(sx, sz) < 0.05 && wetAt(sx, sz) < 0.05 && sz < 101 && Math.abs(sx) < 56 && sz > -23 && !cols.some((c) => Math.hypot(c.x - sx, c.z - sz) < c.r + 0.6)) st = [sx, sz];
      }
      out.runs.push(drive(h, st || [tgt.x * 0.8, tgt.z * 0.8 + 9], tgt, budget, path));
      await new Promise((r) => setTimeout(r, 0));
    }
    if (B) B.lifeDeaf = deaf0;
    out.total = sum294(out.runs);
    return out;
  }
  for (let i = 0; i < starts.length; i++) {
    if (opt.only && !opt.only.includes(i)) continue;
    const [x, z] = starts[i];
    const g = highGround(x, z, radius), s = pick(x, z, S.solids);
    const tgt = s && s.y > g.y ? s : g;
    if (!opt.treesOnly) {
      const r0 = drive(h, starts[i], tgt, budget, path);
      out.runs.push(r0);
      if (CLIMB294.on && !inBand(tgt.x, tgt.z)) {
        const g2 = highGround(x, z, radius, inBand), s2 = pick(x, z, S.solids, inBand);
        out.inBand.push(drive(h, starts[i], s2 && s2.y > g2.y ? s2 : g2, budget, path));
      } else out.inBand.push(r0);
    }
    if (doTrees) { const tr = pick(x, z, S.trees); if (tr) out.trees.push(drive(h, starts[i], tr, opt.treeBudget || 25, path)); }
    if (opt.yield !== false && i % 4 === 3) await new Promise((r) => setTimeout(r, 0));
  }
  if (B) B.lifeDeaf = deaf0;
  out.total = sum294(out.runs);
  out.inBandTotal = sum294(out.inBand);
  out.treeTotal = sum294(out.trees);
  return out;
}
function sum294(runs) {
  const hit = runs.filter((r) => r.reached), miss = runs.filter((r) => !r.reached);
  const by = {}; for (const r of miss) by[r.endOn || 'nan'] = (by[r.endOn || 'nan'] || 0) + 1;
  const kinds = {}; for (const r of runs) { const k = r.what; kinds[k] = kinds[k] || [0, 0]; kinds[k][1]++; if (r.reached) kinds[k][0]++; }
  return { n: runs.length, reached: hit.length, pct: runs.length ? +(100 * hit.length / runs.length).toFixed(1) : 0, medianS: +median294(hit.map((r) => r.t)).toFixed(1), maxS: hit.length ? Math.max(...hit.map((r) => r.t)) : 0,
    missOn: by, stuck: miss.filter((r) => r.stuck).length, nan: runs.filter((r) => r.nan).length, beyondBand: miss.filter((r) => r.beyondBand).length, kinds };
}
