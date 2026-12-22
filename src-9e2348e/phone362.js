const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const said = Q ? Q.get('phone') : null;
function finger() { try { return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; } catch { return false; } }
import { LITE378 } from './lite378.js';
const able = !!Q && Q.get('phone362') !== '0' && said !== '0', hand = said === '1' || finger();
export const PHONE362 = {
  on: able && (hand || LITE378.on),
  lite: able && !hand && LITE378.on,
  models: 'assets/phone/',
  quality: { maxPixelRatio: 1.5, shadowMap: 1024, softShadows: false, coverDensity: 0.3, motes: 50 },
  ratio: { first: 1.25, least: 0.6, slow: 0.09 },
  sun: { box: 26, mapK: 1 }, sunEvery: 2, caster: { k: 0.07, near: 7, scan: 30 },
  grass: { keep: [0.2, 0.1, 0.05], dLow: [2.5, 9, 18], nearLow: [3, 9] },
  crown: { dLow: 8, bushLow: 5, keep: 0.28 }, shadow: { lowK: 5 }, farLow: { fern: 20, under: 20, wood: 26 },
  cover: 30,
  haze: [0.86, 0.68],
  lod: 15,
  shade: 3,
  walk: true, size: 46, near: 12, past: 3, hyst: 1.5, rounds: 14, look: 24, jump: 12,
  cell: 40, cardD: 42, cardOf: ['Pine', 'Broadleaf', 'Birch', 'Sapling'],
  split: 30, splitTris: 6000,
  group: 6, groups: /^(Area\d|desert291|Far340|Valley|outer297|sea329|south361|north349|Trap|Sasa|Hihi|Lord|keep|Grove|Wild\d|rope\d|Owl|story\d|forge\d|rest\d|Boat|River|Serpent|Oni|Nushi|Rockfall|Yuno|Mine)/i,
  always: /^(Hunter|Thornback|Sky|sky|Range|Mount)/, forGood: /^(Hunter|Sky|sky|Range)/,
  stand: /^(Apex\d|Oni\d|Mujina|Crab\d|Gama|Hihi|Nushi)/, standR: 7,
  lights: 0,
  ahead: 90,
  hold: 50, leave: 20,
  drawn: { gravel: 512, clay: 512 },
  tint: { 'Valley Rock Ground': 0x4a3d2a, 'Area228 Ground': 0x453826, Ground297: 0x4c5432, Sand291: 0xa87a4c, Bone283: 0xc9bd9f },
  prog: { ms: 4, loadMs: 45, busy: 3, looks: 3, late: 10, last: 6, patience: 1500 },
  land: { far: [40, 130, 300], pool: [14, 46], reach: { stack: [60, 1e9], tree: [16, 1e9], rock: [14, 130], bush: [12, 44], reed: [12, 44], log: [16, 80] }, card: 46, thick: [10, 46], thorn: 46 },
};
export const LIVE362 = { end: 90, gate: null, ask: null };
export const reach362 = (r, end) => Math.min(end, Math.max(PHONE362.near, r * PHONE362.size));
export function models362(url) {
  const m = /^(.*?)assets\/models\/([\w-]+)\.glb(?:\?.*)?$/.exec(url);
  return m ? m[1] + PHONE362.models + m[2] + '.glb' : null;
}
export async function unpack362(r) {
  const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, Math.min(2, b.byteLength));
  if (h[0] !== 0x1f || h[1] !== 0x8b) return new Response(b, { status: 200 });
  return new Response(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), { status: 200 });
}
if (PHONE362.on && typeof window !== 'undefined' && typeof window.fetch === 'function' && typeof DecompressionStream === 'function') {
  const ask = window.fetch.bind(window);
  window.fetch = async (what, how) => {
    const to = models362(typeof what === 'string' ? what : what && what.url ? what.url : String(what));
    if (to) { try { const r = await ask(to); if (r.ok) return await unpack362(r); } catch {   } }
    return ask(what, how);
  };
}
export const photo362 = (url) => url.replace(/assets\/textures\/([\w-]+\.jpg)$/, PHONE362.models + '$1');
