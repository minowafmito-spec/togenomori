import { ITEMS, WEAPONS, createInventory, createLevels, clampLevel } from './rules.js';
import { CRITTER_ITEMS, HIHI_ITEMS } from './rules.js';
import { BRANCH_ITEMS, TALLY_KEYS, TALLY_MAX, createTally } from './rules.js';
import { ONI_ITEMS } from './rules.js';
import { SERPENT_ITEMS } from './rules.js';
import { EAGLE_ITEMS } from './rules.js';
import { createQuestState, cleanQuests } from './quests.js';
import { storyState } from './story218-data.js';
import { cleanMap221 } from './map221-data.js';
import { FISH_ITEM_IDS, FISH_IDS, FISH_SPECIES, cleanFish223 } from './fish223-data.js';
import { cleanFishDay227 } from './fish227.js';
const NUSHI_IDS227 = FISH_IDS.filter((id) => FISH_SPECIES[id].nushi);
function cleanFish227(src) {
  const fish = cleanFish223(src), day = src && typeof src === 'object' ? cleanFishDay227(src.day, NUSHI_IDS227) : null;
  if (!fish && !day) return null;
  const out = fish || { best: {} };
  if (day) out.day = day;
  return out;
}
import { cleanStory223 } from './story223-data.js';
import { saveArmor229 } from './armor229-data.js';
import { AREA227_ITEMS, cleanArea227 } from './area227-data.js';
import { QUEST231_IDS, saveQuest231 } from './quest231-data.js';
import { BEAST233_ITEMS, cleanBeast233 } from './beast233-data.js';
import { OIKAKU260_IDS, cleanOikaku260 } from './oikaku260-data.js';
import { TRAP264_IDS, cleanTrap264 } from './trap264-data.js';
import { cleanHound269 } from './hound269-data.js';
import { cleanBow275 } from './bow275-data.js';
import { NIGHT279_IDS, cleanNight279 } from './night279-data.js';
import { DESERT283_IDS, cleanDesert283 } from './desert283-data.js';
import { LORD326_IDS } from './lord326-data.js';
import { CRAB331_IDS, clean331 } from './crab331-data.js';
import { cleanUra332 } from './ura332-data.js';
import { cragSave245 } from './crag245.js';
import { limbSave249 } from './limb249.js';
import { REVISIT234_IDS } from './revisit234-data.js';
import { WILD236_IDS } from './wild236-data.js';
import { COOK286_IDS, cleanCook286 } from './cook286-data.js';
import { cleanHorse239 } from './move239.js';
import { cleanBoat248 } from './boat248.js';
import { cleanDive330 } from './dive330-data.js';
import { teachSave243 } from './rope243.js';
import { cleanOuter297 } from './land297-run.js';
import { clean298 } from './outer298.js';
export const SAVE_VERSION = 6;
export const SAVE_KEY = 'togenomori.save';
const MAX_COUNT = 9999;
const MAX_GROUND = 24;
const MAX_COORD = 2048;
const MAX_FOUND = 32;
const PLACE_ID = /^[a-z0-9][a-z0-9:._-]{0,31}$/;
export function cleanPlaceId(v) { return typeof v === 'string' && PLACE_ID.test(v) ? v : null; }
function restCoord(value) {
  return typeof value === 'string' && value.trim() ? Number(value) : value;
}
export function cleanPos(p) {
  if (!isObj(p)) return null;
  const x = restCoord(p.x), z = restCoord(p.z);
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > MAX_COORD || Math.abs(z) > MAX_COORD) return null;
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
}
export function cleanFound(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const v of list) {
    if (out.length >= MAX_FOUND) break;
    const id = cleanPlaceId(v);
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}
function restFields(src, out) {
  const rest = cleanPlaceId(src.rest), pos = rest ? cleanPos(src.pos) : null;
  if (rest && pos) { out.rest = rest; out.pos = pos; }
  const found = cleanFound(src.found);
  if (found.length) out.found = found;
  return out;
}
export function cleanStory(src) {
  const s = storyState(src);
  return s.found.length || s.heard.length || s.ev || s.gift ? s : null;
}
export function defaultState() {
  return { inv: createInventory(), owned: ['hunter'], equipped: 'hunter', kills: 0, crafted: false, ground: [], levels: createLevels(), quests: createQuestState(), tally: createTally() };
}
export function cleanTally(src) {
  const out = createTally();
  if (!isObj(src)) return out;
  for (const k of TALLY_KEYS) {
    if (!Object.hasOwn(src, k)) continue;
    const v = src[k];
    out[k] = typeof v === 'number' || typeof v === 'string' ? Math.min(TALLY_MAX, count(v)) : 0;
  }
  return out;
}
function cleanLevels(src, owned) {
  const out = createLevels();
  if (!isObj(src)) return out;
  const own = Array.isArray(owned) ? owned : [];
  for (const id of Object.keys(out)) {
    if (!own.includes(id) || !Object.hasOwn(src, id)) continue;
    const v = src[id];
    out[id] = typeof v === 'number' || typeof v === 'string' ? clampLevel(id, v) : 0;
  }
  return out;
}
function cleanGround(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const g of list) {
    if (out.length >= MAX_GROUND) break;
    if (!isObj(g) || typeof g.id !== 'string' || !Object.hasOwn(ITEMS, g.id)) continue;
    const x = Number(g.x), z = Number(g.z);
    if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > MAX_COORD || Math.abs(z) > MAX_COORD) continue;
    out.push({ id: g.id, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 });
  }
  return out;
}
function count(x) {
  const n = Math.floor(Number(x));
  return Number.isFinite(n) ? Math.min(MAX_COUNT, Math.max(0, n)) : 0;
}
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
export function serialize(state) {
  const inv = {};
  for (const id of Object.keys(ITEMS)) inv[id] = count(state.inv?.[id]);
  for (const id of Object.keys(CRITTER_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(HIHI_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(BRANCH_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(ONI_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(SERPENT_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(EAGLE_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of FISH_ITEM_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(AREA227_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of QUEST231_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of Object.keys(BEAST233_ITEMS)) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of REVISIT234_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of WILD236_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of COOK286_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of OIKAKU260_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of TRAP264_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of NIGHT279_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of DESERT283_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of LORD326_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  for (const id of CRAB331_IDS) { const n = count(state.inv?.[id]); if (n) inv[id] = n; }
  const out = restFields(state, {
    v: SAVE_VERSION,
    inv,
    owned: [...(state.owned || ['hunter'])],
    equipped: state.equipped || 'hunter',
    kills: count(state.kills),
    crafted: Boolean(state.crafted),
    ground: cleanGround(state.ground),
    levels: cleanLevels(state.levels, state.owned || ['hunter']),
    quests: cleanQuests(state.quests),
    tally: cleanTally(state.tally),
  });
  const story = cleanStory(state.story);
  if (story) out.story = story;
  const map = cleanMap221(state.map);
  if (map) out.map = map;
  const fish = cleanFish227(state.fish);
  if (fish) out.fish = fish;
  const s223 = cleanStory223(state.story223);
  if (s223) out.story223 = s223;
  const a229 = saveArmor229(state.armor229);
  if (a229) out.armor229 = a229;
  const a227 = cleanArea227(state.area227);
  if (a227) out.area227 = a227;
  const q231 = saveQuest231(state.quest231);
  if (q231) out.quest231 = q231;
  const b233 = cleanBeast233(state.beast233);
  if (b233) out.beast233 = b233;
  const o260 = cleanOikaku260(state.oikaku260);
  if (o260) out.oikaku260 = o260;
  const t264 = cleanTrap264(state.trap264);
  if (t264) out.trap264 = t264;
  const h269 = cleanHound269(state.hound269);
  if (h269) out.hound269 = h269;
  const b275 = cleanBow275(state.bow275);
  if (b275) out.bow275 = b275;
  const n279 = cleanNight279(state.night279);
  if (n279) out.night279 = n279;
  const d283 = cleanDesert283(state.desert283);
  if (d283) out.desert283 = d283;
  const m238 = cleanHorse239(state.mount238);
  if (m238) out.mount238 = m238;
  const b248 = cleanBoat248(state.boat248);
  if (b248) out.boat248 = b248;
  const d330 = cleanDive330(state.dive330);
  if (d330) out.dive330 = d330;
  const c331 = clean331(state.crab331);
  if (c331) out.crab331 = c331;
  const u332 = cleanUra332(state.ura332);
  if (u332) out.ura332 = u332;
  const c286 = cleanCook286(state.cook286);
  if (c286) out.cook286 = c286;
  const t243 = teachSave243(state.teach243 || null);
  if (t243) out.teach243 = t243;
  const c245 = cragSave245(state.crag245);
  if (c245) out.crag245 = c245;
  const l249 = limbSave249(state.limb249);
  if (l249) out.limb249 = l249;
  const o297 = cleanOuter297(state.outer297);
  if (o297) out.outer297 = o297;
  const o298 = clean298(state.outer298);
  if (o298) out.outer298 = o298;
  return out;
}
export function deserialize(raw) {
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch { raw = null; }
  }
  const s = defaultState();
  if (!isObj(raw)) return s;
  const srcInv = isObj(raw.inv) ? raw.inv : isObj(raw.items) ? raw.items : {};
  for (const id of Object.keys(ITEMS)) s.inv[id] = count(srcInv[id]);
  for (const id of Object.keys(CRITTER_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(HIHI_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(BRANCH_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(ONI_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(SERPENT_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(EAGLE_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of FISH_ITEM_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(AREA227_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of QUEST231_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of Object.keys(BEAST233_ITEMS)) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of REVISIT234_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of WILD236_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of COOK286_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of OIKAKU260_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of TRAP264_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of NIGHT279_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of DESERT283_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of LORD326_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  for (const id of CRAB331_IDS) { const n = count(srcInv[id]); if (n) s.inv[id] = n; }
  if (Array.isArray(raw.owned)) {
    for (const id of raw.owned) {
      if (typeof id === 'string' && Object.hasOwn(WEAPONS, id) && !s.owned.includes(id)) s.owned.push(id);
    }
  }
  s.equipped = typeof raw.equipped === 'string' && s.owned.includes(raw.equipped) ? raw.equipped : 'hunter';
  s.kills = count(raw.kills);
  s.crafted = Boolean(raw.crafted) || s.owned.length > 1;
  s.ground = cleanGround(raw.ground);
  s.levels = cleanLevels(raw.levels, s.owned);
  s.quests = Number(raw.v) >= 4 ? cleanQuests(raw.quests) : createQuestState();
  s.tally = Number(raw.v) >= 5 ? cleanTally(raw.tally) : createTally();
  if (Number(raw.v) >= 6) restFields(raw, s);
  if (Number(raw.v) >= 6) { const story = cleanStory(raw.story); if (story) s.story = story; }
  if (Number(raw.v) >= 6) { const map = cleanMap221(raw.map); if (map) s.map = map; }
  if (Number(raw.v) >= 6) { const fish = cleanFish227(raw.fish); if (fish) s.fish = fish; }
  if (Number(raw.v) >= 6) { const s223 = cleanStory223(raw.story223); if (s223) s.story223 = s223; }
  if (Number(raw.v) >= 6) { const a229 = saveArmor229(raw.armor229); if (a229) s.armor229 = a229; }
  if (Number(raw.v) >= 6) { const a227 = cleanArea227(raw.area227); if (a227) s.area227 = a227; }
  if (Number(raw.v) >= 6) { const q231 = saveQuest231(raw.quest231); if (q231) s.quest231 = q231; }
  if (Number(raw.v) >= 6) { const b233 = cleanBeast233(raw.beast233); if (b233) s.beast233 = b233; }
  if (Number(raw.v) >= 6) { const o260 = cleanOikaku260(raw.oikaku260); if (o260) s.oikaku260 = o260; }
  if (Number(raw.v) >= 6) { const t264 = cleanTrap264(raw.trap264); if (t264) s.trap264 = t264; }
  if (Number(raw.v) >= 6) { const h269 = cleanHound269(raw.hound269); if (h269) s.hound269 = h269; }
  if (Number(raw.v) >= 6) { const b275 = cleanBow275(raw.bow275); if (b275) s.bow275 = b275; }
  if (Number(raw.v) >= 6) { const n279 = cleanNight279(raw.night279); if (n279) s.night279 = n279; }
  if (Number(raw.v) >= 6) { const d283 = cleanDesert283(raw.desert283); if (d283) s.desert283 = d283; }
  if (Number(raw.v) >= 6) { const m238 = cleanHorse239(raw.mount238); if (m238) s.mount238 = m238; }
  if (Number(raw.v) >= 6) { const b248 = cleanBoat248(raw.boat248); if (b248) s.boat248 = b248; }
  if (Number(raw.v) >= 6) { const d330 = cleanDive330(raw.dive330); if (d330) s.dive330 = d330; }
  if (Number(raw.v) >= 6) { const c331 = clean331(raw.crab331); if (c331) s.crab331 = c331; }
  if (Number(raw.v) >= 6) { const u332 = cleanUra332(raw.ura332); if (u332) s.ura332 = u332; }
  if (Number(raw.v) >= 6) { const c286 = cleanCook286(raw.cook286); if (c286) s.cook286 = c286; }
  if (Number(raw.v) >= 6) { const t243 = teachSave243(raw.teach243 || null); if (t243) s.teach243 = t243; }
  if (Number(raw.v) >= 6) { const l249 = limbSave249(raw.limb249); if (l249) s.limb249 = l249; }
  if (Number(raw.v) >= 6) { const c245 = cragSave245(raw.crag245); if (c245) s.crag245 = c245; }
  if (Number(raw.v) >= 6) { const o297 = cleanOuter297(raw.outer297); if (o297) s.outer297 = o297; }
  if (Number(raw.v) >= 6) { const o298 = clean298(raw.outer298); if (o298) s.outer298 = o298; }
  return s;
}
